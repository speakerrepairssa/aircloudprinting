import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Authentication
  login: (email: string, password: string) => ipcRenderer.invoke('auth:login', email, password),
  logout: () => ipcRenderer.invoke('auth:logout'),
  getUser: () => ipcRenderer.invoke('auth:getUser'),

  // Printer management
  listPrinters: () => ipcRenderer.invoke('printer:list'),
  getPrinterStatus: () => ipcRenderer.invoke('printer:status'),
  testPrinter: (printerName: string) => ipcRenderer.invoke('printer:test', printerName),

  // App settings
  getSettings: () => ipcRenderer.invoke('app:getSettings'),
  updateSettings: (settings: any) => ipcRenderer.invoke('app:updateSettings', settings),

  // External links
  openExternal: (url: string) => ipcRenderer.invoke('app:openExternal', url),

  // Window control
  minimize: () => ipcRenderer.send('app:minimize'),

  // Platform info
  platform: process.platform,
  version: process.versions.electron
});

// Types for TypeScript
declare global {
  interface Window {
    electronAPI: {
      login: (email: string, password: string) => Promise<any>;
      logout: () => Promise<any>;
      getUser: () => Promise<any>;
      listPrinters: () => Promise<any>;
      getPrinterStatus: () => Promise<any>;
      testPrinter: (printerName: string) => Promise<any>;
      getSettings: () => Promise<any>;
      updateSettings: (settings: any) => Promise<any>;
      openExternal: (url: string) => void;
      minimize: () => void;
      platform: string;
      version: string;
    };
  }
}