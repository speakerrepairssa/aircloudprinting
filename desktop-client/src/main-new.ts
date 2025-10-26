import { app, BrowserWindow, Tray, Menu, ipcMain, shell, nativeImage } from 'electron';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// Add custom property to app
declare global {
  namespace Electron {
    interface App {
      isQuitting?: boolean;
    }
  }
}

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
  app.quit();
}

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let isAuthenticated = false;
let currentUser: any = null;

const createWindow = (): void => {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    height: 700,
    width: 1000,
    webPreferences: {
      preload: path.join(__dirname, 'preload-new.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    icon: path.join(__dirname, '../assets/icon.png'),
    show: false, // Don't show initially
    skipTaskbar: true, // Don't show in taskbar initially
    title: 'WebCloudPrint Connector v2.0',
  });

  // Load the app.
  mainWindow.loadFile(path.join(__dirname, 'renderer.html'));

  // Hide window instead of closing
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });

  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }
};

const createTray = (): void => {
  const iconPath = path.join(__dirname, '../assets/tray-icon.png');
  const trayIcon = nativeImage.createFromPath(iconPath);
  tray = new Tray(trayIcon.resize({ width: 16, height: 16 }));

  const updateTrayMenu = () => {
    const contextMenu = Menu.buildFromTemplate([
      {
        label: isAuthenticated ? `Connected: ${currentUser?.email || 'User'}` : 'Not Connected',
        enabled: false,
      },
      { type: 'separator' },
      {
        label: 'Show Connector',
        click: () => {
          if (mainWindow) {
            mainWindow.show();
            mainWindow.focus();
          }
        },
      },
      {
        label: 'Open Web App',
        click: () => {
          shell.openExternal('https://aicloudprinting.web.app');
        },
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => {
          app.isQuitting = true;
          app.quit();
        },
      },
    ]);

    tray?.setContextMenu(contextMenu);
    tray?.setToolTip(isAuthenticated ? 'WebCloudPrint - Connected' : 'WebCloudPrint - Disconnected');
  };

  updateTrayMenu();

  // Show window on tray click
  tray.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    }
  });

  // Update tray when auth status changes
  ipcMain.on('auth-status-changed', (event, { isAuth, user }) => {
    isAuthenticated = isAuth;
    currentUser = user;
    updateTrayMenu();
  });
};

// This method will be called when Electron has finished initialization
app.whenReady().then(() => {
  createWindow();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  // On OS X it is common for applications and their menu bar
  // to stay active until the user quits explicitly with Cmd + Q
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Enhanced printer detection
ipcMain.handle('get-system-printers', async () => {
  try {
    let command: string;
    
    if (process.platform === 'win32') {
      command = 'wmic printer get name,status,portname /format:csv';
    } else if (process.platform === 'darwin') {
      command = 'lpstat -p -d';
    } else {
      command = 'lpstat -p -d';
    }

    console.log('Getting system printers with command:', command);
    const { stdout } = await execAsync(command);
    
    if (process.platform === 'win32') {
      const lines = stdout.split('\n').filter(line => line.trim() && !line.startsWith('Node,Name,'));
      const printers = lines.map(line => {
        const parts = line.split(',');
        const name = parts[1]?.trim();
        const status = parts[2]?.trim();
        const port = parts[3]?.trim();
        
        if (!name || name === 'Name') return null;
        
        return {
          id: name,
          name: name,
          status: status === 'OK' ? 'online' : 'offline',
          port: port || 'unknown',
          type: 'system',
          lastSeen: new Date().toISOString(),
        };
      }).filter(printer => printer !== null);
      
      console.log('Windows printers found:', printers);
      return printers;
    } else {
      const lines = stdout.split('\n');
      const printers = [];
      
      for (const line of lines) {
        if (line.startsWith('printer ')) {
          const match = line.match(/printer (\S+) (.*)/);
          if (match) {
            const name = match[1];
            const statusText = match[2];
            
            printers.push({
              id: name,
              name: name,
              status: statusText.includes('disabled') || statusText.includes('stopped') ? 'offline' : 'online',
              port: 'system',
              type: 'system',
              lastSeen: new Date().toISOString(),
            });
          }
        }
      }
      
      console.log('Unix printers found:', printers);
      return printers;
    }
  } catch (error) {
    console.error('Error getting system printers:', error);
    return [];
  }
});

ipcMain.handle('print-file', async (event, filePath: string, printerName: string) => {
  try {
    console.log(`Printing file ${filePath} to printer ${printerName}`);
    let command: string;
    
    if (process.platform === 'win32') {
      command = `powershell -Command "Start-Process -FilePath '${filePath}' -ArgumentList '/p /h \"${printerName}\"' -Wait"`;
    } else {
      command = `lp -d "${printerName}" "${filePath}"`;
    }

    await execAsync(command);
    console.log('Print job sent successfully');
    return { success: true };
  } catch (error: any) {
    console.error('Error printing file:', error);
    return { success: false, error: error.message };
  }
});

// Window management
ipcMain.handle('show-window', () => {
  if (mainWindow) {
    mainWindow.show();
    mainWindow.focus();
  }
});

ipcMain.handle('hide-window', () => {
  if (mainWindow) {
    mainWindow.hide();
  }
});

// App info
ipcMain.handle('get-app-info', () => {
  return {
    version: app.getVersion(),
    platform: process.platform,
    arch: process.arch,
  };
});

// In some APIs, the lack of a return statement also functions as return undefined.
export {};