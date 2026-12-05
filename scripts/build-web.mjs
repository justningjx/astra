import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const src = path.join(root, 'website');
const out = path.join(root, 'dist');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const entry of fs.readdirSync(src)) {
  fs.cpSync(path.join(src, entry), path.join(out, entry), { recursive: true });
}
const consoleSrc = path.join(root, 'console');
const consoleOut = path.join(out, 'app');
fs.mkdirSync(consoleOut, { recursive: true });
for (const entry of fs.readdirSync(consoleSrc)) {
  fs.cpSync(path.join(consoleSrc, entry), path.join(consoleOut, entry), { recursive: true });
}
console.log(`web built -> ${out}`);
console.log(`console built -> ${consoleOut}`);
