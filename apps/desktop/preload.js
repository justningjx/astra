const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('nomad', {
  platform: process.platform,
  version: '0.1.0',
});
