import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Printer management
  getSystemPrinters: () => ipcRenderer.invoke('get-system-printers'),
  printFile: (filePath: string, printerName: string) => ipcRenderer.invoke('print-file', filePath, printerName),
  
  // Window management
  showWindow: () => ipcRenderer.invoke('show-window'),
  hideWindow: () => ipcRenderer.invoke('hide-window'),
  
  // App info
  getAppInfo: () => ipcRenderer.invoke('get-app-info'),
  
  // Auth status communication
  sendAuthStatus: (isAuth: boolean, user: any) => ipcRenderer.send('auth-status-changed', { isAuth, user }),
});