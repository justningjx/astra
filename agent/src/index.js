#!/usr/bin/env node
import readline from 'node:readline';
import { AstraAgent } from './agent.js';
import { providers } from './providers.js';
import { listSkills } from './skills.js';
import { search } from './memory.js';

const agent = new AstraAgent();

function banner() {
  console.log('\n  Astra 星舟  ·  Astra Agent');
  console.log('  输入 /help 查看命令，/exit 退出\n');
  console.log('  当前模型：' + agent.current().name);
  console.log('  已探测：' + agent.status().filter((p) => p.available).map((p) => p.name).join('、') || '无');
  console.log('');
}

function help() {
  console.log([
    '  /models              列出本机可用模型',
    '  /model <id>          切换模型（workbuddy|qwen-office|kimi|xiaoyi）',
    '  /swarm <问题>        并行询问所有可用模型',
    '  /skills              查看已沉淀技能',
    '  /memory <关键词>      搜索记忆',
    '  /exit                退出',
  ].join('\n'));
}

async function handle(line) {
  const text = line.trim();
  if (!text) return;
  if (text === '/exit' || text === '.exit') return 'exit';
  if (text === '/help') return help();
  if (text === '/models') {
    console.log(agent.status().map((p) => `${p.available ? '●' : '○'} ${p.name.padEnd(10)} ${p.cmd}`).join('\n'));
    return;
  }
  if (text.startsWith('/model ')) {
    const p = agent.use(text.slice(7).trim());
    console.log(`已切换到 ${p.name}`);
    return;
  }
  if (text === '/skills') {
    const skills = listSkills();
    console.log(skills.length ? skills.map((s) => `- ${s.name}: ${s.description}`).join('\n') : '暂无技能');
    return;
  }
  if (text.startsWith('/memory ')) {
    const hits = search(text.slice(8).trim());
    console.log(hits.length ? hits.map((h) => `- [${h.type}] ${h.text}`).join('\n') : '没有命中');
    return;
  }
  if (text.startsWith('/swarm ')) {
    const results = await agent.swarm(text.slice(7).trim());
    results.forEach((r) => console.log(`\n===== ${r.provider} (${r.durationMs}ms, ${r.ok ? 'ok' : 'fail'}) =====\n${r.output}`));
    return;
  }

  const result = await agent.chat(text);
  console.log(`\n${result.output}\n`);
  if (!result.ok) console.log('（调用失败，检查 CLI 是否已登录或用 /model 换一个模型）');
}

const [, , ...argv] = process.argv;
if (argv.length) {
  await handle(argv.join(' '));
} else {
  banner();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: 'astra> ' });
  rl.on('line', async (line) => {
    const out = await handle(line);
    if (out === 'exit') rl.close();
    else rl.prompt();
  });
  rl.on('close', () => console.log('\n再见。'));
  rl.prompt();
}
