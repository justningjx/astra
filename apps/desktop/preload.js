const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('astra', {
  platform: process.platform,
  version: '0.5.0',
  rpc: (method, params = {}) => ipcRenderer.invoke('astra:rpc', method, params),
});
