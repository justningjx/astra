import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const DIR = path.join(os.homedir(), '.astra-agent');
const FILE = path.join(DIR, 'memory.json');

function ensure() {
  fs.mkdirSync(DIR, { recursive: true });
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, JSON.stringify({ facts: [], preferences: [], sessions: [] }, null, 2));
}

export function loadMemory() {
  ensure();
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); }
  catch { return { facts: [], preferences: [], sessions: [] }; }
}

export function saveMemory(memory) {
  ensure();
  fs.writeFileSync(FILE, JSON.stringify(memory, null, 2));
}

export function remember(text, type = 'fact') {
  const memory = loadMemory();
  const key = type === 'preference' ? 'preferences' : 'facts';
  if (!memory[key].includes(text)) memory[key].push(text);
  memory.sessions.push({ at: new Date().toISOString(), text: text.slice(0, 240) });
  saveMemory(memory);
  return memory;
}

/** 轻量全文检索：按词命中，够用且零依赖。 */
export function search(query, limit = 8) {
  const memory = loadMemory();
  const q = query.toLowerCase().split(/\s+/).filter(Boolean);
  const all = [
    ...memory.facts.map((t) => ({ type: 'fact', text: t })),
    ...memory.preferences.map((t) => ({ type: 'preference', text: t })),
    ...memory.sessions.map((s) => ({ type: 'session', text: s.text, at: s.at })),
  ];
  return all
    .filter((item) => q.some((word) => item.text.toLowerCase().includes(word)))
    .slice(-limit)
    .reverse();
}
