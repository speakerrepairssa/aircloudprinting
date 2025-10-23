import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';
import { PrintJob, PrinterCapabilities } from '../types';

const execAsync = promisify(exec);

interface LocalPrinter {
  name: string;
  status: 'idle' | 'busy' | 'offline';
  description?: string;
}

export class PrinterManager {
  constructor() {}

  async getLocalPrinters(): Promise<LocalPrinter[]> {
    try {
      const platform = os.platform();
      
      switch (platform) {
        case 'win32':
          return await this.getWindowsPrinters();
        case 'darwin':
          return await this.getMacPrinters();
        case 'linux':
          return await this.getLinuxPrinters();
        default:
          throw new Error(`Unsupported platform: ${platform}`);
      }
    } catch (error: any) {
      console.error('Failed to get local printers:', error.message);
      return [];
    }
  }

  private async getWindowsPrinters(): Promise<LocalPrinter[]> {
    try {
      const { stdout } = await execAsync('wmic printer get name,status,description /format:csv');
      const lines = stdout.split('\n').filter(line => line.trim() && line.includes(','));
      
      return lines.slice(1).map(line => {
        const parts = line.split(',');
        return {
          name: parts[2] || 'Unknown',
          status: parts[3]?.toLowerCase().includes('ready') ? 'idle' : 'offline',
          description: parts[1] || undefined
        };
      }).filter(printer => printer.name !== 'Unknown');
    } catch (error) {
      return [];
    }
  }

  private async getMacPrinters(): Promise<LocalPrinter[]> {
    try {
      const { stdout } = await execAsync('lpstat -p');
      const lines = stdout.split('\n').filter(line => line.startsWith('printer'));
      
      return lines.map(line => {
        const parts = line.split(' ');
        const name = parts[1];
        const status = line.includes('idle') ? 'idle' : 'offline';
        
        return {
          name,
          status,
          description: `Printer on ${os.hostname()}`
        };
      });
    } catch (error) {
      return [];
    }
  }

  private async getLinuxPrinters(): Promise<LocalPrinter[]> {
    try {
      const { stdout } = await execAsync('lpstat -p');
      const lines = stdout.split('\n').filter(line => line.startsWith('printer'));
      
      return lines.map(line => {
        const parts = line.split(' ');
        const name = parts[1];
        const status = line.includes('idle') ? 'idle' : 'offline';
        
        return {
          name,
          status,
          description: `Printer on ${os.hostname()}`
        };
      });
    } catch (error) {
      return [];
    }
  }

  async getPrinterCapabilities(printerName: string): Promise<PrinterCapabilities> {
    // Default capabilities - in a real implementation, you'd query the actual printer
    return {
      paperSizes: ['A4', 'Letter', 'Legal'],
      colorSupport: true,
      duplexSupport: true,
      maxWidth: 210,
      maxHeight: 297,
      dpi: [300, 600, 1200],
      mediaTypes: ['plain', 'photo', 'cardstock']
    };
  }

  async printJob(job: PrintJob, progressCallback: (progress: number) => void): Promise<void> {
    try {
      console.log(`Starting print job: ${job.fileName}`);
      progressCallback(10);

      // Download the file
      const filePath = await this.downloadFile(job.fileUrl, job.fileName);
      progressCallback(30);

      // Convert PDF if necessary
      const printFilePath = await this.preparePrintFile(filePath);
      progressCallback(50);

      // Send to printer
      await this.sendToPrinter(printFilePath, job);
      progressCallback(100);

      // Cleanup
      this.cleanup(filePath, printFilePath);
      
    } catch (error: any) {
      throw new Error(`Print job failed: ${error.message}`);
    }
  }

  private async downloadFile(url: string, fileName: string): Promise<string> {
    // In a real implementation, you'd download the file from Firebase Storage
    // For now, we'll simulate this by creating a temp file path
    const tempDir = os.tmpdir();
    const filePath = path.join(tempDir, fileName);
    
    // Simulate file download
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return filePath;
  }

  private async preparePrintFile(filePath: string): Promise<string> {
    // In a real implementation, you might need to convert PDFs to PostScript
    // or handle different file formats
    return filePath;
  }

  private async sendToPrinter(filePath: string, job: PrintJob): Promise<void> {
    const platform = os.platform();
    let command = '';

    switch (platform) {
      case 'win32':
        // Windows printing command
        command = `print /D:"${job.printerId}" "${filePath}"`;
        break;
      case 'darwin':
      case 'linux':
        // macOS/Linux printing command
        command = `lp -d "${job.printerId}" -n ${job.options.copies} "${filePath}"`;
        break;
      default:
        throw new Error(`Unsupported platform: ${platform}`);
    }

    try {
      await execAsync(command);
    } catch (error: any) {
      throw new Error(`Failed to send to printer: ${error.message}`);
    }
  }

  private cleanup(filePath: string, printFilePath?: string): void {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      if (printFilePath && printFilePath !== filePath && fs.existsSync(printFilePath)) {
        fs.unlinkSync(printFilePath);
      }
    } catch (error) {
      console.error('Cleanup failed:', error);
    }
  }
}