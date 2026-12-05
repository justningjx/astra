// 本地 CLI 提供者注册表。每个 provider 对应你电脑上已经登录的一个 AI CLI。
// 不读取、不保存任何密钥，只负责启动进程并传入口令。

export const providers = [
  {
    id: 'workbuddy',
    name: 'WorkBuddy',
    cmd: 'codebuddy',
    promptArgs: ['-p'],
    color: '#8b5cf6',
    note: '腾讯 WorkBuddy Code，使用本机已登录账号',
  },
  {
    id: 'qwen-office',
    name: '千问办公',
    cmd: 'qoderclicn',
    promptArgs: ['-p'],
    color: '#f59e0b',
    note: '阿里 QwenWork，使用本机已登录账号',
  },
  {
    id: 'kimi',
    name: 'Kimi',
    cmd: 'kimi',
    promptArgs: ['-p'],
    color: '#06b6d4',
    note: '月之暗面 Kimi Code，使用本机已登录账号',
  },
  {
    id: 'xiaoyi',
    name: '小艺',
    cmd: 'xiaoyi',
    promptArgs: ['-p'],
    color: '#ec4899',
    note: '华为小艺本地入口（实验性，可按你的实际命令覆盖）',
  },
];

export function getProvider(id) {
  return providers.find((p) => p.id === id || p.name === id);
}
