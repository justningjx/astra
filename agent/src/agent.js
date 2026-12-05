import { providers, getProvider } from './providers.js';
import { runOnce, runSwarm, isAvailable } from './cli-bridge.js';
import { remember, search } from './memory.js';
import { skillFromTask } from './skills.js';

export class AstraAgent {
  constructor({ provider = 'workbuddy' } = {}) {
    this.providerId = provider;
  }

  status() {
    return providers.map((p) => ({ ...p, available: isAvailable(p.cmd) }));
  }

  use(providerId) {
    const p = getProvider(providerId);
    if (!p) throw new Error(`未知模型：${providerId}`);
    this.providerId = p.id;
    return p;
  }

  current() {
    return getProvider(this.providerId);
  }

  async chat(prompt) {
    const recalled = search(prompt, 3);
    const memoryBlock = recalled.length
      ? `相关记忆：\n${recalled.map((r) => `- ${r.text}`).join('\n')}\n\n`
      : '';
    const result = await runOnce(this.current(), `${memoryBlock}${prompt}`);
    if (result.ok) {
      remember(prompt, 'fact');
      if (prompt.length > 80) skillFromTask(prompt, result.output);
    }
    return result;
  }

  async swarm(prompt, onlyAvailable = true) {
    const list = onlyAvailable ? providers.filter((p) => isAvailable(p.cmd)) : providers;
    if (!list.length) return [];
    const results = await runSwarm(list, prompt);
    remember(prompt, 'fact');
    return results;
  }
}
