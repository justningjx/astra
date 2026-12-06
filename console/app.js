const i18n = {
  zh: {
    side_models: '本地模型', nav_chat: '对话', nav_skills: '技能', nav_memory: '记忆', nav_settings: '设置',
    view_chat: '对话', view_chat_sub: '一个入口，调用你已拥有的 AI',
    view_skills: '技能', view_skills_sub: '复杂任务沉淀出的可复用工作流',
    view_memory: '记忆', view_memory_sub: '跨会话检索你说过的话与偏好',
    view_settings: '设置', view_settings_sub: '运行模式与界面语言',
    new_chat: '新建对话', composer_ph: '输入你的问题……', composer_hint: 'Enter 发送 · Shift+Enter 换行 · /help 查看命令', send: '发送',
    skills_title: '技能库', refresh: '刷新', memory_title: '记忆检索', memory_ph: '搜索关键词', search: '搜索',
    settings_title: '设置', runtime_label: '运行模式', reload_model: '重新加载模型', about_label: '关于',
    welcome: '你好，我是 Astra 星舟。输入 /help 查看命令，或直接开始提问。',
    help_text: '可用命令：\n/models  列出可用模型\n/model <id>  切换模型\n/swarm <问题>  并行询问\n/skills  打开技能库\n/memory <关键词>  搜索记忆\n/new  新建对话',
    cmd_models: '可用模型：', cmd_model_done: '已切换模型到', cmd_swarm_title: '回答',
    no_skills: '还没有沉淀技能。完成一次复杂任务后会自动生成。', no_memory: '没有命中记忆。', no_models: '暂无可用模型',
    err_generic: '调用失败：', gateway_local: '桌面版 · 本地 CLI', gateway_offline: '端侧模型不可用',
    runtime_desktop: '桌面版：直接调用你电脑上已登录的 WorkBuddy / 千问 / Kimi / 小艺。数据全部留在本机。',
    runtime_device: '安卓端：内置离线小模型，所有推理都在设备上完成，不联网、不连桌面。',
    model_loading: '端侧模型加载中……', model_ready: '端侧模型已就绪（离线）', model_error: '端侧模型加载失败：',
    reload_hint: '正在重新加载端侧模型……', about_text: 'Astra 星舟 · 控制台 v0.5.0 · MIT',
    thinking: '正在思考……',
  },
  en: {
    side_models: 'Local models', nav_chat: 'Chat', nav_skills: 'Skills', nav_memory: 'Memory', nav_settings: 'Settings',
    view_chat: 'Chat', view_chat_sub: 'One entry for the AI you already own',
    view_skills: 'Skills', view_skills_sub: 'Reusable workflows distilled from complex tasks',
    view_memory: 'Memory', view_memory_sub: 'Search things you said across sessions',
    view_settings: 'Settings', view_settings_sub: 'Runtime mode and language',
    new_chat: 'New chat', composer_ph: 'Ask anything……', composer_hint: 'Enter to send · Shift+Enter for newline · /help for commands', send: 'Send',
    skills_title: 'Skill library', refresh: 'Refresh', memory_title: 'Memory search', memory_ph: 'Search keyword', search: 'Search',
    settings_title: 'Settings', runtime_label: 'Runtime mode', reload_model: 'Reload model', about_label: 'About',
    welcome: 'Hi, I am Astra. Type /help for commands, or just start asking.',
    help_text: 'Commands:\n/models  list models\n/model <id>  switch model\n/swarm <question>  ask models\n/skills  open skills\n/memory <keyword>  search memory\n/new  start a new chat',
    cmd_models: 'Available models:', cmd_model_done: 'Switched to', cmd_swarm_title: 'Answer',
    no_skills: 'No skills yet. They are generated after complex tasks.', no_memory: 'No memory matched.', no_models: 'No models available',
    err_generic: 'Request failed: ', gateway_local: 'Desktop app · local CLI', gateway_offline: 'On-device model unavailable',
    runtime_desktop: 'Desktop: calls the CLIs already signed in on your computer. All data stays local.',
    runtime_device: 'Android: an offline model is bundled in the app. Inference runs entirely on your device — no network, no desktop.',
    model_loading: 'Loading on-device model……', model_ready: 'On-device model ready (offline)', model_error: 'Model load failed: ',
    reload_hint: 'Reloading on-device model……', about_text: 'Astra · Console v0.5.0 · MIT',
    thinking: 'Thinking……',
  },
};

let lang = localStorage.getItem('astra-lang') === 'en' ? 'en' : 'zh';
let models = [];
let currentProvider = 'local';
let history = [];
let localMemory = [];
const $ = (id) => document.getElementById(id);
const t = (key) => (i18n[lang] && i18n[lang][key]) || i18n.zh[key] || key;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function isDesktop() {
  return !!(window.astra && typeof window.astra.rpc === 'function');
}

function loadLocal(key) {
  try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
}
function saveLocal(key, value) {
  localStorage.setItem(key, JSON.stringify(value.slice(-200)));
}

function rememberLocal(prompt, answer) {
  localMemory.push({ type: 'fact', text: `${prompt} → ${String(answer).slice(0, 200)}` });
  saveLocal('astra-local-memory', localMemory);
}

async function onDeviceInit(force = false) {
  if (!window.AstraOnDevice || !window.AstraOnDevice.init) {
    $('runtime-text').textContent = t('model_error') + 'runtime missing';
    $('gateway-badge').textContent = t('gateway_offline');
    return false;
  }
  const badge = $('gateway-badge');
  const text = $('runtime-text');
  badge.textContent = t('model_loading');
  text.textContent = t('model_loading');
  try {
    await window.AstraOnDevice.init(force, (stage, value) => {
      if (stage === 'progress') {
        badge.textContent = `${t('model_loading')} ${value}%`;
        text.textContent = `${t('model_loading')} ${value}%`;
      }
    });
    badge.textContent = t('model_ready');
    badge.classList.add('on');
    text.textContent = t('runtime_device') + ' ' + t('model_ready');
    return true;
  } catch (e) {
    badge.textContent = t('gateway_offline');
    badge.classList.remove('on');
    text.textContent = t('model_error') + String((e && e.message) || e);
    return false;
  }
}

async function rpc(method, params = {}) {
  if (isDesktop()) return window.astra.rpc(method, params);
  switch (method) {
    case 'info':
      return { platform: 'android', version: '0.5.0', local: true };
    case 'status':
      return [{ id: 'local', name: '端侧模型 · SmolLM2', cmd: 'offline', available: true }];
    case 'use':
      return { id: 'local', name: '端侧模型' };
    case 'skills':
      return loadLocal('astra-local-skills');
    case 'memory': {
      const q = String(params.query || '').toLowerCase();
      return localMemory.filter((m) => !q || m.text.toLowerCase().includes(q)).slice(-20).reverse();
    }
    case 'chat': {
      const prompt = String(params.prompt || '');
      const out = await window.AstraOnDevice.chat(prompt, lang);
      rememberLocal(prompt, out);
      if (prompt.length > 80) {
        const skills = loadLocal('astra-local-skills');
        skills.push({ name: prompt.slice(0, 24), description: String(out).slice(0, 160) });
        saveLocal('astra-local-skills', skills);
      }
      return { ok: true, output: out };
    }
    case 'swarm': {
      const out = await window.AstraOnDevice.chat(String(params.prompt || ''), lang);
      return [{ provider: '端侧模型', durationMs: 0, ok: true, output: out }];
    }
    default:
      throw new Error('unsupported method: ' + method);
  }
}

function pushMessage(role, text, opts = {}) {
  const box = document.createElement('div');
  box.className = `msg ${role}`;
  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = role === 'user' ? 'U' : 'A';
  const bubble = document.createElement('div');
  bubble.className = 'bubble' + (opts.error ? ' error' : '') + (opts.system ? ' system' : '');
  bubble.textContent = text;
  box.append(avatar, bubble);
  $('messages').appendChild(box);
  $('messages').scrollTop = $('messages').scrollHeight;
  if (!opts.skipSave) {
    history.push({ role, text, system: !!opts.system, error: !!opts.error });
    if (history.length > 100) history = history.slice(-100);
    saveLocal('astra-history', history);
  }
  return bubble;
}

function renderHistory() {
  $('messages').innerHTML = '';
  for (const m of history) pushMessage(m.role, m.text, { system: m.system, error: m.error, skipSave: true });
}

function renderModels() {
  const list = $('model-list');
  list.innerHTML = '';
  if (!models.length) {
    list.innerHTML = `<div class="list-empty">${esc(t('no_models'))}</div>`;
    return;
  }
  for (const m of models) {
    const b = document.createElement('button');
    b.className = 'model-item' + (m.id === currentProvider ? ' active' : '');
    b.innerHTML = `<span class="dot ${m.available ? 'on' : ''}"></span><span class="model-name">${esc(m.name)}</span><span class="model-cmd">${esc(m.cmd || '')}</span>`;
    b.addEventListener('click', () => {
      currentProvider = m.id;
      localStorage.setItem('astra-provider', m.id);
      renderModels();
      $('provider-chip').textContent = m.name;
      pushMessage('assistant', `${t('cmd_model_done')} ${m.name}`, { system: true });
    });
    list.appendChild(b);
  }
}

function switchView(view) {
  document.querySelectorAll('.side-link').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${view}`));
  $('view-title').textContent = t(`view_${view}`);
  $('view-sub').textContent = t(`view_${view}_sub`);
  if (view === 'skills') loadSkills();
  if (view === 'memory') loadMemory();
  if (view === 'settings') updateRuntimeText();
}

function updateRuntimeText() {
  const el = $('runtime-text');
  if (!el) return;
  const badge = $('gateway-badge').textContent;
  el.textContent = isDesktop()
    ? t('runtime_desktop')
    : `${t('runtime_device')} · ${badge}`;
}

function applyLang() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  $('lang-toggle').textContent = lang === 'zh' ? '中文 / EN' : 'EN / 中文';
  const active = document.querySelector('.side-link.active')?.dataset.view || 'chat';
  $('view-title').textContent = t(`view_${active}`);
  $('view-sub').textContent = t(`view_${active}_sub`);
  $('about-text').textContent = `${t('about_text')} · ${isDesktop() ? 'desktop' : 'android'}`;
  renderModels();
  renderHistory();
  updateRuntimeText();
}

async function loadStatus() {
  try {
    models = await rpc('status');
    const found = models.find((m) => m.id === currentProvider);
    if (found) $('provider-chip').textContent = found.name;
  } catch {
    $('provider-chip').textContent = '—';
  }
  renderModels();
}

async function loadSkills() {
  const box = $('skills-list');
  try {
    const skills = await rpc('skills');
    box.innerHTML = '';
    if (!skills.length) { box.innerHTML = `<div class="list-empty">${esc(t('no_skills'))}</div>`; return; }
    for (const s of skills) {
      const item = document.createElement('div');
      item.className = 'list-item';
      item.innerHTML = `<h3>${esc(s.name)}</h3><p>${esc(s.description || '')}</p>`;
      box.appendChild(item);
    }
  } catch (e) {
    box.innerHTML = `<div class="list-empty">${esc(t('err_generic') + e.message)}</div>`;
  }
}

async function loadMemory() {
  const box = $('memory-list');
  const query = $('memory-query').value.trim();
  try {
    const hits = await rpc('memory', { query });
    box.innerHTML = '';
    if (!hits.length) { box.innerHTML = `<div class="list-empty">${esc(t('no_memory'))}</div>`; return; }
    for (const h of hits) {
      const item = document.createElement('div');
      item.className = 'list-item';
      item.innerHTML = `<h3>${esc(h.type || 'memory')}</h3><p>${esc(h.text)}</p>`;
      box.appendChild(item);
    }
  } catch (e) {
    box.innerHTML = `<div class="list-empty">${esc(t('err_generic') + e.message)}</div>`;
  }
}

async function handleCommand(text) {
  if (text === '/help') { pushMessage('assistant', t('help_text'), { system: true }); return true; }
  if (text === '/new' || text === '/clear') { clearChat(); return true; }
  if (text === '/models') {
    pushMessage('assistant', `${t('cmd_models')}\n` + models.map((m) => `${m.available ? '●' : '○'} ${m.name}  ${m.cmd}`).join('\n'), { system: true });
    return true;
  }
  if (text.startsWith('/model ')) {
    const id = text.slice(7).trim();
    const m = models.find((x) => x.id === id);
    if (m) {
      currentProvider = id;
      localStorage.setItem('astra-provider', id);
      renderModels();
      $('provider-chip').textContent = m.name;
      pushMessage('assistant', `${t('cmd_model_done')} ${m.name}`, { system: true });
    } else {
      pushMessage('assistant', t('err_generic') + id, { error: true });
    }
    return true;
  }
  if (text === '/skills') { switchView('skills'); return true; }
  if (text.startsWith('/memory ')) {
    $('memory-query').value = text.slice(8).trim();
    switchView('memory');
    return true;
  }
  if (text.startsWith('/swarm ')) {
    const pending = pushMessage('assistant', t('thinking'), { system: true, skipSave: true });
    try {
      const results = await rpc('swarm', { prompt: text.slice(7).trim() });
      pending.textContent = `${t('cmd_swarm_title')}\n` + results.map((r) => `===== ${r.provider} =====\n${r.output}`).join('\n\n');
    } catch (e) {
      pending.textContent = t('err_generic') + e.message;
      pending.classList.add('error');
    }
    history.push({ role: 'assistant', text: pending.textContent });
    saveLocal('astra-history', history);
    return true;
  }
  return false;
}

async function sendPrompt(text) {
  if (!text) return;
  if (await handleCommand(text)) return;
  pushMessage('user', text);
  const pending = pushMessage('assistant', t('thinking'), { system: true, skipSave: true });
  try {
    const result = await rpc('chat', { prompt: text, provider: currentProvider });
    pending.textContent = result.output || t('no_models');
    if (!result.ok) pending.classList.add('error');
  } catch (e) {
    pending.textContent = t('err_generic') + e.message;
    pending.classList.add('error');
  }
  history.push({ role: 'assistant', text: pending.textContent, error: pending.classList.contains('error') });
  saveLocal('astra-history', history);
}

function clearChat() {
  history = [];
  localStorage.removeItem('astra-history');
  $('messages').innerHTML = '';
  pushMessage('assistant', t('welcome'), { system: true, skipSave: true });
}

function bind() {
  document.querySelectorAll('.side-link').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
  $('lang-toggle').addEventListener('click', () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    localStorage.setItem('astra-lang', lang);
    applyLang();
  });
  $('new-chat').addEventListener('click', clearChat);
  $('refresh-skills').addEventListener('click', loadSkills);
  $('memory-search').addEventListener('click', loadMemory);
  $('memory-query').addEventListener('keydown', (e) => { if (e.key === 'Enter') loadMemory(); });
  $('reload-model').addEventListener('click', async () => {
    $('runtime-text').textContent = t('reload_hint');
    await onDeviceInit(true);
    updateRuntimeText();
  });
  $('composer').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = $('prompt').value.trim();
    if (!text) return;
    $('prompt').value = '';
    sendPrompt(text);
  });
  $('prompt').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      $('composer').requestSubmit();
    }
  });
}

async function init() {
  bind();
  applyLang();
  history = loadLocal('astra-history');
  localMemory = loadLocal('astra-local-memory');
  if (!history.length) pushMessage('assistant', t('welcome'), { system: true, skipSave: true });
  else renderHistory();
  currentProvider = localStorage.getItem('astra-provider') || 'local';
  if (isDesktop()) {
    $('gateway-badge').textContent = t('gateway_local');
    $('gateway-badge').classList.add('on');
    $('runtime-text').textContent = t('runtime_desktop');
    await loadStatus();
  } else {
    await loadStatus();
    await onDeviceInit();
    updateRuntimeText();
  }
}

init();
