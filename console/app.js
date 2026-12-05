const i18n = {
  zh: {
    side_models: '本地模型', nav_chat: '对话', nav_skills: '技能', nav_memory: '记忆', nav_settings: '设置',
    view_chat: '对话', view_chat_sub: '调用你电脑上已登录的模型',
    view_skills: '技能', view_skills_sub: '复杂任务沉淀出的可复用工作流',
    view_memory: '记忆', view_memory_sub: '跨会话检索你说过的话与偏好',
    view_settings: '设置', view_settings_sub: '连接桌面网关与界面语言',
    new_chat: '新建对话', composer_ph: '输入你的问题……', composer_hint: 'Enter 发送 · Shift+Enter 换行 · /help 查看命令', send: '发送',
    skills_title: '技能库', refresh: '刷新', memory_title: '记忆检索', memory_ph: '搜索关键词', search: '搜索',
    settings_title: '设置', gateway_label: '桌面网关地址（安卓端使用）', save: '保存', test: '测试',
    gateway_tip: '在同一 Wi-Fi 下打开桌面版，它会自动开启网关；把桌面版显示的地址填到这里。', about_label: '关于',
    welcome: '你好，我是 Astra 星舟。输入 /help 查看可用命令，或直接开始提问。',
    help_text: '可用命令：\n/models  列出本机模型\n/model <id>  切换模型\n/swarm <问题>  并行询问多个模型\n/skills  打开技能库\n/memory <关键词>  搜索记忆\n/gateway <地址>  设置桌面网关\n/new  新建对话',
    cmd_models: '本机模型：', cmd_model_done: '已切换模型到', cmd_swarm_title: '并行回答',
    no_skills: '还没有沉淀技能。完成一次复杂任务后会自动生成。', no_memory: '没有命中记忆。', no_models: '暂未探测到模型',
    err_gateway: '无法连接桌面网关 {url}。请在桌面版开启后确认地址，或在「设置」中修改。',
    err_generic: '调用失败：', gateway_local: '桌面版 · 本地运行', gateway_remote: '桌面网关 · 已连接', gateway_off: '未连接桌面网关',
    gateway_ok: '连接正常：', gateway_fail: '连接失败：', about_text: 'Astra 星舟 · 控制台 v0.4.0 · MIT',
    thinking: '正在思考……', provider_hint: '点击左侧模型可切换',
  },
  en: {
    side_models: 'Local models', nav_chat: 'Chat', nav_skills: 'Skills', nav_memory: 'Memory', nav_settings: 'Settings',
    view_chat: 'Chat', view_chat_sub: 'Use the models you are already signed in to',
    view_skills: 'Skills', view_skills_sub: 'Reusable workflows distilled from complex tasks',
    view_memory: 'Memory', view_memory_sub: 'Search things you said across sessions',
    view_settings: 'Settings', view_settings_sub: 'Desktop gateway and interface language',
    new_chat: 'New chat', composer_ph: 'Ask anything……', composer_hint: 'Enter to send · Shift+Enter for newline · /help for commands', send: 'Send',
    skills_title: 'Skill library', refresh: 'Refresh', memory_title: 'Memory search', memory_ph: 'Search keyword', search: 'Search',
    settings_title: 'Settings', gateway_label: 'Desktop gateway URL (for Android)', save: 'Save', test: 'Test',
    gateway_tip: 'Open Astra on your desktop on the same Wi-Fi; it starts a gateway automatically. Paste the address it shows here.', about_label: 'About',
    welcome: 'Hi, I am Astra. Type /help for commands, or just start asking.',
    help_text: 'Commands:\n/models  list local models\n/model <id>  switch model\n/swarm <question>  ask several models in parallel\n/skills  open skills\n/memory <keyword>  search memory\n/gateway <url>  set desktop gateway\n/new  start a new chat',
    cmd_models: 'Local models:', cmd_model_done: 'Switched to', cmd_swarm_title: 'Parallel answers',
    no_skills: 'No skills yet. They are generated after complex tasks.', no_memory: 'No memory matched.', no_models: 'No models detected',
    err_gateway: 'Cannot reach the desktop gateway at {url}. Start Astra on your desktop or fix the address in Settings.',
    err_generic: 'Request failed: ', gateway_local: 'Desktop app · local runtime', gateway_remote: 'Desktop gateway · connected', gateway_off: 'Desktop gateway offline',
    gateway_ok: 'Connected: ', gateway_fail: 'Failed: ', about_text: 'Astra · Console v0.4.0 · MIT',
    thinking: 'Thinking……', provider_hint: 'Click a model on the left to switch',
  },
};

let lang = localStorage.getItem('astra-lang') === 'en' ? 'en' : 'zh';
let models = [];
let currentProvider = localStorage.getItem('astra-provider') || 'workbuddy';
let history = [];
const $ = (id) => document.getElementById(id);
const t = (key) => (i18n[lang] && i18n[lang][key]) || i18n.zh[key] || key;
const gatewayUrl = () => (localStorage.getItem('astra-gateway') || 'http://10.0.2.2:8787').replace(/\/$/, '');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function isDesktop() {
  return !!(window.astra && typeof window.astra.rpc === 'function');
}

async function rpc(method, params = {}) {
  if (isDesktop()) return window.astra.rpc(method, params);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 180000);
  try {
    const res = await fetch(`${gatewayUrl()}/api/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    throw new Error(t('err_gateway').replace('{url}', gatewayUrl()) + ` (${e.message})`);
  } finally {
    clearTimeout(timer);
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
    localStorage.setItem('astra-history', JSON.stringify(history));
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
    b.addEventListener('click', async () => {
      try {
        await rpc('use', { id: m.id });
        currentProvider = m.id;
        localStorage.setItem('astra-provider', m.id);
        renderModels();
        $('provider-chip').textContent = m.name;
        pushMessage('assistant', `${t('cmd_model_done')} ${m.name}`, { system: true });
      } catch (e) {
        pushMessage('assistant', t('err_generic') + e.message, { error: true });
      }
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
  if (view === 'settings') updateAbout();
}

function applyLang() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  $('lang-toggle').textContent = lang === 'zh' ? '中文 / EN' : 'EN / 中文';
  const active = document.querySelector('.side-link.active')?.dataset.view || 'chat';
  $('view-title').textContent = t(`view_${active}`);
  $('view-sub').textContent = t(`view_${active}_sub`);
  updateAbout();
  renderModels();
  renderHistory();
}

function updateAbout() {
  const info = window.astraInfo || {};
  $('about-text').textContent = `${t('about_text')} · ${info.platform || (isDesktop() ? 'desktop' : 'android')}`;
}

async function loadStatus() {
  try {
    models = await rpc('status');
    const found = models.find((m) => m.id === currentProvider);
    if (found) $('provider-chip').textContent = found.name;
    renderModels();
  } catch (e) {
    $('provider-chip').textContent = '—';
    renderModels();
  }
}

async function loadInfo() {
  try {
    const info = await rpc('info');
    window.astraInfo = info;
    const badge = $('gateway-badge');
    badge.classList.add('on');
    badge.textContent = isDesktop() ? t('gateway_local') : `${t('gateway_remote')} · ${info.platform || ''}`;
    updateAbout();
  } catch (e) {
    const badge = $('gateway-badge');
    badge.classList.remove('on');
    badge.textContent = t('gateway_off');
  }
}

async function loadSkills() {
  const box = $('skills-list');
  box.innerHTML = `<div class="list-empty">${esc(t('thinking'))}</div>`;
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
  box.innerHTML = `<div class="list-empty">${esc(t('thinking'))}</div>`;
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
    if (!m) { pushMessage('assistant', t('err_generic') + `unknown model: ${id}`, { error: true }); return true; }
    try {
      await rpc('use', { id });
      currentProvider = id;
      localStorage.setItem('astra-provider', id);
      $('provider-chip').textContent = m.name;
      renderModels();
      pushMessage('assistant', `${t('cmd_model_done')} ${m.name}`, { system: true });
    } catch (e) { pushMessage('assistant', t('err_generic') + e.message, { error: true }); }
    return true;
  }
  if (text === '/skills') { switchView('skills'); return true; }
  if (text.startsWith('/memory ')) {
    $('memory-query').value = text.slice(8).trim();
    switchView('memory');
    return true;
  }
  if (text.startsWith('/swarm ')) {
    const question = text.slice(7).trim();
    const pending = pushMessage('assistant', t('thinking'), { system: true, skipSave: true });
    try {
      const results = await rpc('swarm', { prompt: question });
      const out = results.length
        ? results.map((r) => `===== ${r.provider} (${r.durationMs}ms, ${r.ok ? 'ok' : 'fail'}) =====\n${r.output}`).join('\n\n')
        : t('no_models');
      pending.textContent = `${t('cmd_swarm_title')}\n${out}`;
      history.push({ role: 'assistant', text: pending.textContent });
      localStorage.setItem('astra-history', JSON.stringify(history));
    } catch (e) { pending.textContent = t('err_generic') + e.message; pending.classList.add('error'); }
    return true;
  }
  if (text.startsWith('/gateway ')) {
    const url = text.slice(9).trim().replace(/\/$/, '');
    localStorage.setItem('astra-gateway', url);
    $('gateway-input').value = url;
    pushMessage('assistant', `${url} ${t('save')}`, { system: true });
    loadInfo();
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
  localStorage.setItem('astra-history', JSON.stringify(history));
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
  $('gateway-input').value = localStorage.getItem('astra-gateway') || '';
  $('gateway-save').addEventListener('click', () => {
    const url = $('gateway-input').value.trim().replace(/\/$/, '');
    localStorage.setItem('astra-gateway', url);
    loadInfo();
  });
  $('gateway-test').addEventListener('click', async () => {
    const url = $('gateway-input').value.trim().replace(/\/$/, '') || gatewayUrl();
    localStorage.setItem('astra-gateway', url);
    const out = $('gateway-result');
    try {
      const info = await rpc('info');
      out.textContent = `${t('gateway_ok')}${info.platform || ''} · ${info.version || ''}`;
      out.style.color = '#4ade80';
    } catch (e) {
      out.textContent = `${t('gateway_fail')}${e.message}`;
      out.style.color = '#f87171';
    }
    loadInfo();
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

function init() {
  $('gateway-test').insertAdjacentHTML('afterend', '<p class="tip" id="gateway-result"></p>');
  bind();
  applyLang();
  try { history = JSON.parse(localStorage.getItem('astra-history') || '[]'); } catch { history = []; }
  if (!history.length) pushMessage('assistant', t('welcome'), { system: true, skipSave: true });
  else renderHistory();
  loadStatus();
  loadInfo();
}

init();
