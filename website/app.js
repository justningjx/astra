const i18n = {
  zh: {
    nav_features: '能力', nav_models: '模型', nav_loop: '学习闭环', nav_download: '下载',
    badge: '本地优先 · 零密钥 · 用你自己的额度',
    hero_title_1: '一个智能体，', hero_title_2: '调用你已经拥有的 AI',
    hero_sub: '不用再复制 API Key，不用再切换账号。Astra 星舟直接接管你电脑上已登录的 WorkBuddy、千问办公、Kimi、小艺，把它们的模型变成一个可编排、可记忆、会成长的统一智能体。',
    btn_download: '立即下载', btn_loop: '了解学习闭环',
    meta_windows: 'Windows', meta_macos: 'macOS', meta_android: 'Android', meta_oss: '开源 MIT',
    features_eyebrow: '为什么是 Astra', features_title: '把散落的 AI，收进同一个身体',
    features_desc: '仿照 Hermes Agent 的学习闭环设计，但模型来自你本机已经配置好的服务。',
    f1_title: '本地 CLI 桥接', f1_desc: '启动你已登录的 codebuddy、qoderclicn、kimi、小艺进程，复用现有订阅，不读取也不保存密钥。',
    f2_title: '统一模型路由', f2_desc: '同一套对话界面、同一份历史记录，随时切换模型；也可以把一个问题并行发给多家再汇总。',
    f3_title: '会成长的记忆', f3_desc: '跨会话记住你的偏好，沉淀技能，自动从复杂任务里生成可复用工作流。',
    f4_title: '技能系统', f4_desc: '兼容 SKILL.md 开放格式，技能在使用中被迭代，越用越顺手。',
    f5_title: '三端一致', f5_desc: 'Windows、macOS、Android 共用一套核心与界面，数据留在你的设备上。',
    f6_title: '零账号零上传', f6_desc: '没有登录系统，没有中转服务器。对话、技能、记忆都在本地。',
    models_eyebrow: '已接通的模型', models_title: '你登录过，它就能用', models_desc: '安装后自动探测本机已配置的 CLI，按可用状态点亮。',
    model_wb_name: 'WorkBuddy', model_wb_desc: '腾讯 · 已登录 CLI',
    model_qwen_name: '千问办公', model_qwen_desc: '阿里 · QwenWork',
    model_kimi_name: 'Kimi', model_kimi_desc: '月之暗面 · Kimi Code',
    model_xy_name: '小艺', model_xy_desc: '华为 · 本地模型',
    status_detected: '已探测', status_pending: '待探测',
    loop_eyebrow: 'Learning loop', loop_title: '不是一次性工具，是长期搭档',
    s1: '感知任务', s2: '编排模型', s3: '沉淀记忆', s4: '生成技能',
    download_eyebrow: 'Downloads', download_title: '选一个平台开始',
    download_desc: '安装包直接存放在本站，点击即可下载；未签名，首次运行按系统提示放行即可。',
    dl_win_title: '.exe 安装包', dl_win_desc: 'Windows 10 / 11 · x64',
    dl_mac_title: '.dmg 镜像', dl_mac_desc: 'Apple Silicon · arm64',
    dl_macx64_title: '.dmg 镜像', dl_macx64_desc: 'Intel · x64',
    dl_and_title: '.apk 安装包', dl_and_desc: 'Android 10+ · 允许未知来源',
    dl_btn: '下载 →',
    download_note: '安装后打开即为完整控制台（非官网页面）；安卓在同一 Wi-Fi 下连接桌面网关即可调用本地模型。Windows 与 Android 包已镜像到本站，macOS 包托管在 GitHub Releases。',
    footer_desc: '本地优先的智能体 · MIT 协议 · 由 justningjx 构建', footer_github: 'GitHub', footer_top: '回到顶部',
  },
  en: {
    nav_features: 'Features', nav_models: 'Models', nav_loop: 'Learning loop', nav_download: 'Download',
    badge: 'Local-first · No keys · Your own quota',
    hero_title_1: 'One agent,', hero_title_2: 'all the AI you already own',
    hero_sub: 'No more copying API keys, no more switching accounts. Astra takes over the CLIs you have already signed in on your machine — WorkBuddy, Qwen Office, Kimi and XiaoYi — and turns them into one orchestratable, memory-backed, growing agent.',
    btn_download: 'Download now', btn_loop: 'See the learning loop',
    meta_windows: 'Windows', meta_macos: 'macOS', meta_android: 'Android', meta_oss: 'Open source MIT',
    features_eyebrow: 'Why Astra', features_title: 'Bring your scattered AIs into one body',
    features_desc: 'Inspired by the Hermes Agent learning loop, with models coming from services already configured on your machine.',
    f1_title: 'Local CLI bridge', f1_desc: 'Launches your signed-in codebuddy, qoderclicn, kimi and xiaoyi processes, reusing your existing subscription without reading or storing keys.',
    f2_title: 'Unified model routing', f2_desc: 'One chat UI, one history. Switch models anytime, or fan out one question to several models and merge the answers.',
    f3_title: 'Memory that grows', f3_desc: 'Remembers your preferences across sessions, distills skills, and turns complex tasks into reusable workflows.',
    f4_title: 'Skills system', f4_desc: 'Compatible with the open SKILL.md format. Skills improve as you use them.',
    f5_title: 'Consistent on three platforms', f5_desc: 'Windows, macOS and Android share the same core and UI. Your data stays on your device.',
    f6_title: 'No account, no uploads', f6_desc: 'No login system, no relay server. Conversations, skills and memory all live locally.',
    models_eyebrow: 'Connected models', models_title: 'If you are signed in, it works', models_desc: 'Detects configured CLIs after installation and lights up the available ones.',
    model_wb_name: 'WorkBuddy', model_wb_desc: 'Tencent · signed-in CLI',
    model_qwen_name: 'Qwen Office', model_qwen_desc: 'Alibaba · QwenWork',
    model_kimi_name: 'Kimi', model_kimi_desc: 'Moonshot · Kimi Code',
    model_xy_name: 'XiaoYi', model_xy_desc: 'Huawei · local model',
    status_detected: 'Detected', status_pending: 'Pending',
    loop_eyebrow: 'Learning loop', loop_title: 'Not a one-off tool, a long-term partner',
    s1: 'Sense task', s2: 'Route models', s3: 'Persist memory', s4: 'Create skill',
    download_eyebrow: 'Downloads', download_title: 'Pick your platform',
    download_desc: 'Installers are hosted right here. Unsigned builds — follow your OS prompts on first run.',
    dl_win_title: '.exe installer', dl_win_desc: 'Windows 10 / 11 · x64',
    dl_mac_title: '.dmg image', dl_mac_desc: 'Apple Silicon · arm64',
    dl_macx64_title: '.dmg image', dl_macx64_desc: 'Intel · x64',
    dl_and_title: '.apk installer', dl_and_desc: 'Android 10+ · allow unknown sources',
    dl_btn: 'Download →',
    download_note: 'Installers open the full Astra console, not the website. On Android, connect to the desktop gateway on the same Wi-Fi to use local models. Windows and Android are mirrored here; macOS installers are hosted on GitHub Releases.',
    footer_desc: 'Local-first agent · MIT license · built by justningjx', footer_github: 'GitHub', footer_top: 'Back to top',
  },
};

const models = [
  { nameKey: 'model_wb_name', descKey: 'model_wb_desc', short: 'W', color: 'linear-gradient(135deg,#6366f1,#8b5cf6)', detected: true },
  { nameKey: 'model_qwen_name', descKey: 'model_qwen_desc', short: 'Q', color: 'linear-gradient(135deg,#f59e0b,#ef4444)', detected: false },
  { nameKey: 'model_kimi_name', descKey: 'model_kimi_desc', short: 'K', color: 'linear-gradient(135deg,#06b6d4,#3b82f6)', detected: false },
  { nameKey: 'model_xy_name', descKey: 'model_xy_desc', short: 'X', color: 'linear-gradient(135deg,#ec4899,#8b5cf6)', detected: false },
];

let lang = localStorage.getItem('astra-lang') === 'en' ? 'en' : 'zh';

const t = (key) => (i18n[lang] && i18n[lang][key]) || i18n.zh[key] || key;

function renderModels() {
  const grid = document.getElementById('model-grid');
  grid.innerHTML = models.map((m) => `
    <div class="card model-card">
      <div class="model-logo" style="background:${m.color}">${m.short}</div>
      <div><h3>${t(m.nameKey)}</h3><p>${t(m.descKey)}</p></div>
      <span class="status ${m.detected ? 'on' : ''}">${m.detected ? t('status_detected') : t('status_pending')}</span>
    </div>
  `).join('');
}

function highlightOS() {
  const ua = navigator.userAgent;
  const os = /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'macOS' : /Android/i.test(ua) ? 'Android' : '';
  if (!os) return;
  document.querySelectorAll('.download').forEach((card) => {
    if (card.querySelector('.os')?.textContent.trim() === os) {
      card.style.borderColor = 'rgba(139,92,246,.5)';
      card.style.boxShadow = '0 12px 36px rgba(99,102,241,.14)';
    }
  });
}

function applyLang() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  const btn = document.getElementById('lang-toggle');
  if (btn) btn.textContent = lang === 'zh' ? '中文 / EN' : 'EN / 中文';
  renderModels();
  highlightOS();
}

document.getElementById('lang-toggle').addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  localStorage.setItem('astra-lang', lang);
  applyLang();
});

applyLang();
