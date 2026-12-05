const models = [
  { name: 'WorkBuddy', desc: '腾讯 · 已登录 CLI', cmd: 'codebuddy', color: 'linear-gradient(135deg,#6366f1,#8b5cf6)' },
  { name: '千问办公', desc: '阿里 · QwenWork', cmd: 'qoderclicn', color: 'linear-gradient(135deg,#f59e0b,#ef4444)' },
  { name: 'Kimi', desc: '月之暗面 · Kimi Code', cmd: 'kimi', color: 'linear-gradient(135deg,#06b6d4,#3b82f6)' },
  { name: '小艺', desc: '华为 · 本地模型', cmd: 'xiaoyi', color: 'linear-gradient(135deg,#ec4899,#8b5cf6)' },
];

const grid = document.getElementById('model-grid');
grid.innerHTML = models.map((m, i) => `
  <div class="card model-card">
    <div class="model-logo" style="background:${m.color}">${m.name.slice(0, 1)}</div>
    <div><h3>${m.name}</h3><p>${m.desc}</p></div>
    <span class="status ${i === 0 ? 'on' : ''}">${i === 0 ? '已探测' : '待探测'}</span>
  </div>
`).join('');

// 根据当前系统高亮推荐下载项
const ua = navigator.userAgent;
const os = /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'macOS' : /Android/i.test(ua) ? 'Android' : '';
if (os) {
  document.querySelectorAll('.download').forEach(card => {
    if (card.querySelector('.os')?.textContent.trim() === os) {
      card.style.borderColor = 'rgba(139,92,246,.5)';
      card.style.boxShadow = '0 12px 36px rgba(99,102,241,.14)';
    }
  });
}
