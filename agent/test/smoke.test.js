import test from 'node:test';
import assert from 'node:assert/strict';
import { providers, getProvider } from '../src/providers.js';
import { listSkills } from '../src/skills.js';

test('四个本地模型提供者已注册', () => {
  assert.equal(providers.length, 4);
  assert.equal(getProvider('workbuddy').cmd, 'codebuddy');
  assert.equal(getProvider('kimi').name, 'Kimi');
});

test('技能目录可读取', () => {
  assert.ok(Array.isArray(listSkills()));
});
