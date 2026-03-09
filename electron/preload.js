const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Wi-Fi scanning
  scanNetworks: () => ipcRenderer.invoke('scan-networks'),
  
  // System information
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  
  // Platform info
  platform: process.platform
});

console.log('Preload script loaded successfully');

