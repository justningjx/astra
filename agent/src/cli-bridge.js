import { spawn, spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';

const IS_WIN = os.platform() === 'win32';

export function isAvailable(cmd) {
  const checker = IS_WIN ? 'where' : 'which';
  const result = spawnSync(checker, [cmd], { encoding: 'utf8' });
  return result.status === 0 && result.stdout.trim().length > 0;
}

/**
 * 单次调用本地 CLI。优先使用 -p/--prompt 参数；若 CLI 只接受 stdin，则回退。
 * 返回 { provider, output, ok, durationMs }
 */
export function runOnce(provider, prompt, { timeout = 120000, cwd = process.cwd() } = {}) {
  return new Promise((resolve) => {
    const started = Date.now();
    const args = [...(provider.promptArgs || []), prompt];
    let child;
    try {
      child = spawn(provider.cmd, args, {
        cwd,
        env: process.env,
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: IS_WIN,
      });
    } catch (error) {
      resolve({ provider: provider.id, output: `启动失败：${error.message}`, ok: false, durationMs: 0 });
      return;
    }

    let stdout = '';
    let stderr = '';
    let done = false;
    const finish = (ok, output) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve({ provider: provider.id, output, ok, durationMs: Date.now() - started });
    };

    const timer = setTimeout(() => {
      child.kill('SIGTERM');
      finish(false, `${stdout}\n[超时：${timeout}ms]`);
    }, timeout);

    child.stdout.on('data', (chunk) => { stdout += chunk.toString(); });
    child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
    child.on('error', (error) => finish(false, `调用失败：${error.message}`));
    child.on('close', (code) => {
      const text = (stdout || stderr).trim();
      finish(code === 0, text || `进程退出，code=${code}`);
    });

    // 有些 CLI 不接受参数式 prompt，把内容也写入 stdin。
    try { child.stdin.write(prompt); child.stdin.end(); } catch { /* 忽略 */ }
  });
}

/** 并行蜂群调用 */
export async function runSwarm(providerList, prompt, options) {
  return Promise.all(providerList.map((p) => runOnce(p, prompt, options)));
}

export function defaultConfigPath() {
  return path.join(os.homedir(), '.astra-agent', 'config.json');
}
