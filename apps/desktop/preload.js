const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('astra', {
  platform: process.platform,
  version: '0.1.0',
});
