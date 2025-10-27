import { app, BrowserWindow, ipcMain, Menu, Tray, nativeImage, shell, dialog } from 'electron';
import * as path from 'path';
import * as os from 'os';
import { FirebaseManager } from './firebase/FirebaseManager';
import { PrinterManager } from './printer/PrinterManager';
import { AuthManager } from './auth/AuthManager';
import Store from 'electron-store';
import AutoLaunch from 'auto-launch';

// Initialize store for persistent data
const store = new Store();

class WebCloudPrintApp {
  private mainWindow: BrowserWindow | null = null;
  private tray: Tray | null = null;
  private firebaseManager: FirebaseManager;
  private printerManager: PrinterManager;
  private authManager: AuthManager;
  private autoLauncher: AutoLaunch;
  private printerStatusInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.firebaseManager = new FirebaseManager();
    this.printerManager = new PrinterManager();
    this.authManager = new AuthManager(this.firebaseManager); // Pass the same instance
    
    // Auto-launch on system startup
    this.autoLauncher = new AutoLaunch({
      name: 'WebCloudPrint Client',
      path: app.getPath('exe')
    });
  }

  async initialize() {
    await app.whenReady();
    
    // Create main window
    this.createWindow();
    
    // Create system tray
    this.createTray();
    
    // Setup IPC handlers
    this.setupIPC();
    
    // Initialize Firebase connection
    await this.firebaseManager.initialize();
    
    // Check if user is logged in and wait for auth state
    const savedAuth = store.get('auth');
    if (savedAuth) {
      console.log('📱 Found saved auth, waiting for Firebase auth state...');
      
      // Wait a moment for Firebase to restore auth state automatically
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      if (this.firebaseManager.isAuthenticated()) {
        console.log('✅ Firebase auth state restored, starting printing service');
        await this.authManager.restoreSession(savedAuth as any);
        this.startPrintingService();
      } else {
        console.log('❌ Firebase auth state not restored, user needs to sign in again');
        store.delete('auth'); // Clear invalid stored auth
      }
    } else {
      console.log('ℹ️ No saved auth found, user needs to sign in');
    }

    // Handle app events
    this.setupAppEvents();
  }

  private createWindow() {
    this.mainWindow = new BrowserWindow({
      width: 1000,
      height: 700,
      icon: this.getIconPath(),
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, 'preload.js')
      },
      titleBarStyle: 'default',
      show: false
    });

    // Load the renderer HTML
    this.mainWindow.loadFile(path.join(__dirname, 'renderer.html'));

    // Show window when ready
    this.mainWindow.once('ready-to-show', () => {
      this.mainWindow?.show();
    });

    // Open DevTools in development (comment out for production)
    this.mainWindow.webContents.openDevTools();

    // Handle window close
    this.mainWindow.on('close', (event) => {
      if (process.platform === 'darwin') {
        event.preventDefault();
        this.mainWindow?.hide();
      } else {
        // Minimize to tray on Windows/Linux
        event.preventDefault();
        this.mainWindow?.hide();
      }
    });
  }

  private createTray() {
    const icon = this.getIconPath();
    this.tray = new Tray(nativeImage.createFromPath(icon));
    
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Show WebCloudPrint',
        click: () => {
          this.mainWindow?.show();
        }
      },
      {
        label: 'Print Status',
        click: () => {
          this.showPrinterStatus();
        }
      },
      { type: 'separator' },
      {
        label: 'Start on Login',
        type: 'checkbox',
        checked: store.get('autoLaunch', false) as boolean,
        click: (menuItem) => {
          this.toggleAutoLaunch(menuItem.checked);
        }
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => {
          app.quit();
        }
      }
    ]);

    this.tray.setContextMenu(contextMenu);
    this.tray.setToolTip('WebCloudPrint Client');
    
    this.tray.on('click', () => {
      this.mainWindow?.show();
    });
  }

  private setupIPC() {
    // Authentication
    ipcMain.handle('auth:login', async (_, email: string, password: string) => {
      try {
        const result = await this.authManager.login(email, password);
        store.set('auth', result);
        this.startPrintingService();
        return { success: true, user: result };
      } catch (error: any) {
        return { success: false, error: error.message };
      }
    });

    ipcMain.handle('auth:logout', async () => {
      await this.authManager.logout();
      store.delete('auth');
      this.stopPrintingService();
      return { success: true };
    });

    ipcMain.handle('auth:getUser', () => {
      return store.get('auth', null);
    });

    // Printer management
    ipcMain.handle('printer:list', async () => {
      return await this.printerManager.getAvailablePrinters();
    });

    ipcMain.handle('printer:status', async () => {
      return await this.printerManager.getPrinterStatus();
    });

    ipcMain.handle('printer:test', async (_, printerName: string) => {
      return await this.printerManager.printTestPage(printerName);
    });

    // App settings
    ipcMain.handle('app:getSettings', () => {
      return {
        autoLaunch: store.get('autoLaunch', false),
        notifications: store.get('notifications', true),
        theme: store.get('theme', 'system')
      };
    });

    ipcMain.handle('app:updateSettings', (_, settings) => {
      Object.keys(settings).forEach(key => {
        store.set(key, settings[key]);
      });
      return { success: true };
    });

    // External links
    ipcMain.handle('app:openExternal', (_, url: string) => {
      shell.openExternal(url);
    });

    // Window management
    ipcMain.on('app:minimize', () => {
      if (this.mainWindow) {
        this.mainWindow.hide();
      }
    });
  }

  private async startPrintingService() {
    const user = store.get('auth');
    if (!user) return;

    try {
      // Start listening for print jobs
      await this.firebaseManager.startListening(user as any);
      
      // Register printers with Firebase
      const printers = await this.printerManager.getAvailablePrinters();
      await this.firebaseManager.registerPrinters(printers);
      
      // Start periodic printer status updates (every 30 seconds)
      this.startPrinterStatusUpdates();
      
      this.updateTrayStatus('🟢 Online');
    } catch (error) {
      console.error('Failed to start printing service:', error);
      this.updateTrayStatus('🔴 Offline');
    }
  }

  private startPrinterStatusUpdates() {
    // Clear any existing interval
    if (this.printerStatusInterval) {
      clearInterval(this.printerStatusInterval);
    }

    // Update printer status every 30 seconds
    this.printerStatusInterval = setInterval(async () => {
      try {
        const printers = await this.printerManager.getAvailablePrinters();
        console.log('🔄 Periodic printer status update:', printers.map(p => `${p.name}: ${p.status}`));
        
        // Update each printer's status in Firebase
        for (const printer of printers) {
          await this.firebaseManager.updatePrinterStatus(printer.name, printer.status);
        }
      } catch (error) {
        console.error('Failed to update printer status:', error);
      }
    }, 30000); // 30 seconds

    console.log('⏰ Started periodic printer status updates (30s intervals)');
  }

  private stopPrintingService() {
    this.firebaseManager.stopListening();
    
    // Stop printer status updates
    if (this.printerStatusInterval) {
      clearInterval(this.printerStatusInterval);
      this.printerStatusInterval = null;
    }
    
    this.updateTrayStatus('⚪ Offline');
  }



  private updateTrayStatus(status: string) {
    if (this.tray) {
      this.tray.setToolTip(`WebCloudPrint Client - ${status}`);
    }
  }

  private async showPrinterStatus() {
    const printers = await this.printerManager.getAvailablePrinters();
    const status = printers.map((p: any) => `${p.name}: ${p.status}`).join('\n');
    
    dialog.showMessageBox({
      type: 'info',
      title: 'Printer Status',
      message: 'Connected Printers:',
      detail: status || 'No printers found'
    });
  }

  private async toggleAutoLaunch(enabled: boolean) {
    store.set('autoLaunch', enabled);
    
    if (enabled) {
      await this.autoLauncher.enable();
    } else {
      await this.autoLauncher.disable();
    }
  }

  private getIconPath(): string {
    const iconName = process.platform === 'win32' ? 'icon.ico' : 'icon.png';
    return path.join(__dirname, '../assets', iconName);
  }

  private setupAppEvents() {
    app.on('window-all-closed', () => {
      // Keep app running in background on macOS, quit on other platforms
      if (process.platform !== 'darwin') {
        app.quit();
      }
    });

    app.on('activate', () => {
      if (this.mainWindow === null) {
        this.createWindow();
      } else {
        this.mainWindow.show();
      }
    });

    app.on('before-quit', () => {
      this.stopPrintingService();
    });

    // Allow Cmd+Q on Mac to quit
    if (process.platform === 'darwin') {
      app.on('will-quit', () => {
        this.stopPrintingService();
      });
    }
  }
}

// Create and initialize the app
const webCloudPrintApp = new WebCloudPrintApp();

// Handle app startup
app.whenReady().then(() => {
  webCloudPrintApp.initialize();
});

// Security: Prevent new window creation
app.on('web-contents-created', (_, contents) => {
  contents.setWindowOpenHandler(() => {
    return { action: 'deny' };
  });
});