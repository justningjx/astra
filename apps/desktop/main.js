const { app, BrowserWindow, shell, ipcMain } = require('electron');
const http = require('http');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const VERSION = '0.4.0';
let agentCore = null;
let agentInstance = null;
let gatewayAddress = '';

async function core() {
  if (agentCore) return agentCore;
  const base = pathToFileURL(path.join(__dirname, '..', '..', 'agent', 'src')).href.replace(/\/?$/, '/');
  const [a, s, m, p] = await Promise.all([
    import(base + 'agent.js'),
    import(base + 'skills.js'),
    import(base + 'memory.js'),
    import(base + 'providers.js'),
  ]);
  agentCore = { AstraAgent: a.AstraAgent, listSkills: s.listSkills, search: m.search, providers: p.providers };
  return agentCore;
}

async function getAgent() {
  const c = await core();
  if (!agentInstance) agentInstance = new c.AstraAgent();
  return agentInstance;
}

async function handleRpc(method, params = {}) {
  const c = await core();
  const agent = await getAgent();
  switch (method) {
    case 'info':
      return { platform: process.platform, version: VERSION, gateway: true, address: gatewayAddress };
    case 'status':
      return agent.status();
    case 'use': {
      const p = agent.use(params.id);
      return { id: p.id, name: p.name };
    }
    case 'current':
      return agent.current();
    case 'chat': {
      if (params.provider && params.provider !== agent.providerId) {
        try { agent.use(params.provider); } catch { /* keep current provider */ }
      }
      return agent.chat(String(params.prompt || ''));
    }
    case 'swarm':
      return agent.swarm(String(params.prompt || ''));
    case 'skills':
      return c.listSkills();
    case 'memory':
      return c.search(String(params.query || ''), 10);
    default:
      throw new Error('unknown method: ' + method);
  }
}

ipcMain.handle('astra:rpc', (_event, method, params) => handleRpc(method, params));

function lanAddress() {
  for (const list of Object.values(os.networkInterfaces())) {
    for (const item of list || []) {
      if (item.family === 'IPv4' && !item.internal) return item.address;
    }
  }
  return '127.0.0.1';
}

function startGateway() {
  if (process.env.ASTRA_GATEWAY === '0') return;
  const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      return res.end();
    }
    let pathname = '';
    try { pathname = new URL(req.url, 'http://localhost').pathname; } catch { /* ignore */ }
    if (!pathname.startsWith('/api/')) {
      res.writeHead(404);
      return res.end('not found');
    }
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      try {
        const method = pathname.slice(5);
        const params = body ? JSON.parse(body) : {};
        const result = await handleRpc(method, params);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(result));
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: String((e && e.message) || e) }));
      }
    });
  });
  server.on('error', (e) => console.error('Astra gateway error:', e.message));
  server.listen(8787, '0.0.0.0', () => {
    gatewayAddress = `http://${lanAddress()}:8787`;
    console.log('Astra gateway listening on', gatewayAddress);
  });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 860,
    minHeight: 600,
    title: 'Astra 星舟 · 控制台',
    backgroundColor: '#070910',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.loadFile(path.join(__dirname, '..', '..', 'dist', 'app', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  startGateway();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
