import { exec } from 'child_process';
import { promisify } from 'util';
import * as os from 'os';
import * as fs from 'fs';
import * as path from 'path';

const execAsync = promisify(exec);

export interface LocalPrinter {
  name: string;
  status: 'online' | 'offline' | 'busy';
  isDefault: boolean;
  description?: string;
}

export class PrinterManager {
  async getAvailablePrinters(): Promise<LocalPrinter[]> {
    const platform = os.platform();
    
    try {
      switch (platform) {
        case 'darwin': // macOS
          return await this.getMacPrinters();
        case 'win32': // Windows
          return await this.getWindowsPrinters();
        case 'linux': // Linux
          return await this.getLinuxPrinters();
        default:
          throw new Error(`Unsupported platform: ${platform}`);
      }
    } catch (error) {
      console.error('Failed to get printers:', error);
      return [];
    }
  }

  private async getMacPrinters(): Promise<LocalPrinter[]> {
    const printers: LocalPrinter[] = [];
    
    try {
      // Get basic printer list
      const { stdout: printerList } = await execAsync('lpstat -p');
      const lines = printerList.trim().split('\n');
      
      for (const line of lines) {
        if (line.startsWith('printer ')) {
          const parts = line.split(' ');
          const name = parts[1];
          
          // Determine status from lpstat output
          let status: 'online' | 'offline' | 'busy' = 'offline';
          
          if (line.includes('is idle')) {
            status = 'online';
          } else if (line.includes('disabled') || line.includes('not available')) {
            status = 'offline';
          } else if (line.includes('busy') || line.includes('printing')) {
            status = 'busy';
          } else if (line.includes('enabled')) {
            // Additional check for actual connectivity
            status = await this.checkPrinterConnectivity(name);
          }
          
          const description = line.substring(line.indexOf(' - ') + 3) || undefined;
          
          printers.push({
            name,
            status,
            isDefault: false,
            description
          });
        }
      }

      // Get default printer
      try {
        const { stdout: defaultPrinter } = await execAsync('lpstat -d');
        const defaultMatch = defaultPrinter.match(/destination: (.+)/);
        if (defaultMatch) {
          const defaultName = defaultMatch[1];
          const printer = printers.find(p => p.name === defaultName);
          if (printer) printer.isDefault = true;
        }
      } catch (error) {
        console.warn('Could not determine default printer:', error);
      }

      console.log('🖨️ Detected printers:', printers.map(p => `${p.name}: ${p.status}`));
      return printers;
      
    } catch (error) {
      console.error('Error getting Mac printers:', error);
      return [];
    }
  }

  private async checkPrinterConnectivity(printerName: string): Promise<'online' | 'offline'> {
    try {
      // First check basic CUPS status
      const { stdout: basicStatus } = await execAsync(`lpstat -p "${printerName}"`);
      
      // If disabled or not available, it's definitely offline
      if (basicStatus.includes('disabled') || 
          basicStatus.includes('not available') || 
          basicStatus.includes('offline')) {
        console.log(`🔴 ${printerName}: CUPS reports disabled/offline`);
        return 'offline';
      }
      
      // Get detailed status
      const { stdout: detailedStatus } = await execAsync(`lpstat -p "${printerName}" -l`);
      
      // Check for network connectivity issues
      if (detailedStatus.includes('unable to connect') ||
          detailedStatus.includes('connection failed') ||
          detailedStatus.includes('host unreachable') ||
          detailedStatus.includes('network is unreachable')) {
        console.log(`🔴 ${printerName}: Network connectivity issues detected`);
        return 'offline';
      }
      
      // Try a simple printer query to test actual connectivity
      try {
        const { stdout: printerInfo } = await execAsync(`lpoptions -p "${printerName}" -l`, { timeout: 5000 });
        
        // If we can get printer options, it's likely reachable
        if (printerInfo && printerInfo.length > 0) {
          console.log(`🟢 ${printerName}: Printer responds to queries`);
          return 'online';
        }
      } catch (queryError) {
        console.log(`🟡 ${printerName}: Cannot query printer options, assuming offline`);
        return 'offline';
      }
      
      // If printer shows as idle and enabled but we can't verify connectivity
      if (basicStatus.includes('idle') && basicStatus.includes('enabled')) {
        console.log(`🟡 ${printerName}: CUPS shows enabled but connectivity uncertain`);
        return 'online'; // Give benefit of the doubt for local printers
      }
      
      // Default to offline
      console.log(`🔴 ${printerName}: Cannot determine status, defaulting to offline`);
      return 'offline';
      
    } catch (error) {
      console.warn(`❌ Could not check connectivity for ${printerName}:`, error);
      return 'offline';
    }
  }

  private async getWindowsPrinters(): Promise<LocalPrinter[]> {
    const command = 'wmic printer get Name,PrinterStatus,Default /format:csv';
    const { stdout } = await execAsync(command);
    const lines = stdout.trim().split('\n').slice(1); // Skip header
    
    const printers: LocalPrinter[] = [];
    
    for (const line of lines) {
      if (line.trim()) {
        const parts = line.split(',');
        if (parts.length >= 4) {
          const name = parts[2]?.trim();
          const isDefault = parts[1]?.trim().toLowerCase() === 'true';
          const printerStatus = parts[3]?.trim();
          
          if (name) {
            printers.push({
              name,
              status: this.mapWindowsStatus(printerStatus),
              isDefault
            });
          }
        }
      }
    }

    return printers;
  }

  private async getLinuxPrinters(): Promise<LocalPrinter[]> {
    try {
      const { stdout } = await execAsync('lpstat -p');
      const lines = stdout.trim().split('\n');
      
      const printers: LocalPrinter[] = [];
      
      for (const line of lines) {
        if (line.startsWith('printer ')) {
          const parts = line.split(' ');
          const name = parts[1];
          const status = line.includes('disabled') ? 'offline' : 'online';
          
          printers.push({
            name,
            status,
            isDefault: false
          });
        }
      }

      return printers;
    } catch (error) {
      // Fallback to CUPS if lpstat fails
      return [];
    }
  }

  private mapWindowsStatus(status: string): 'online' | 'offline' | 'busy' {
    if (!status) return 'offline';
    
    const statusLower = status.toLowerCase();
    if (statusLower.includes('busy') || statusLower.includes('printing')) {
      return 'busy';
    } else if (statusLower.includes('offline') || statusLower.includes('error')) {
      return 'offline';
    }
    return 'online';
  }

  async getPrinterStatus(): Promise<{online: number, offline: number, total: number}> {
    const printers = await this.getAvailablePrinters();
    const online = printers.filter(p => p.status === 'online').length;
    const offline = printers.filter(p => p.status === 'offline').length;
    
    return {
      online,
      offline,
      total: printers.length
    };
  }

  async printTestPage(printerName: string): Promise<{success: boolean, error?: string}> {
    try {
      const platform = os.platform();
      let command: string;

      // Create a simple test page
      const testContent = this.createTestPageContent();
      const testFile = path.join(os.tmpdir(), 'webcloudprint-test.txt');
      fs.writeFileSync(testFile, testContent);

      switch (platform) {
        case 'darwin': // macOS
          command = `lpr -P "${printerName}" "${testFile}"`;
          break;
        case 'win32': // Windows
          command = `print /D:"${printerName}" "${testFile}"`;
          break;
        case 'linux': // Linux
          command = `lpr -P "${printerName}" "${testFile}"`;
          break;
        default:
          throw new Error(`Unsupported platform: ${platform}`);
      }

      await execAsync(command);
      
      // Clean up test file
      try {
        fs.unlinkSync(testFile);
      } catch (error) {
        // Ignore cleanup errors
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  private createTestPageContent(): string {
    const date = new Date().toLocaleString();
    return `
═══════════════════════════════════════════════
          WebCloudPrint Test Page
═══════════════════════════════════════════════

Printer Test Successful!

Date: ${date}
Platform: ${os.platform()}
Hostname: ${os.hostname()}

This test page confirms that your printer is
properly connected to WebCloudPrint.

You can now upload PDF files through the web
interface and they will print automatically
on this printer.

───────────────────────────────────────────────
         WebCloudPrint Desktop Client
───────────────────────────────────────────────
`;
  }

  async printPDF(printerName: string, pdfPath: string): Promise<{success: boolean, error?: string}> {
    try {
      const platform = os.platform();
      let command: string;

      switch (platform) {
        case 'darwin': // macOS
          command = `lpr -P "${printerName}" "${pdfPath}"`;
          break;
        case 'win32': // Windows
          // Windows requires additional PDF handling
          command = `"C:\\Program Files\\Adobe\\Acrobat Reader DC\\Reader\\AcroRd32.exe" /t "${pdfPath}" "${printerName}"`;
          break;
        case 'linux': // Linux
          command = `lpr -P "${printerName}" "${pdfPath}"`;
          break;
        default:
          throw new Error(`Unsupported platform: ${platform}`);
      }

      await execAsync(command);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }
}