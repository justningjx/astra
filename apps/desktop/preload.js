const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('astra', {
  platform: process.platform,
  version: '0.5.1',
  rpc: (method, params = {}) => ipcRenderer.invoke('astra:rpc', method, params),
});
