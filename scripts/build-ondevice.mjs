import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'dist', 'app');
fs.mkdirSync(path.join(out, 'vendor'), { recursive: true });
fs.mkdirSync(path.join(out, 'ort'), { recursive: true });

await build({
  entryPoints: [path.join(root, 'console', 'ondevice.js')],
  bundle: true,
  format: 'iife',
  globalName: 'AstraOnDeviceBundle',
  outfile: path.join(out, 'vendor', 'ondevice.js'),
  platform: 'browser',
  target: ['es2020'],
  minify: true,
  logLevel: 'info',
});

const transformersDist = path.join(root, 'node_modules', '@huggingface', 'transformers', 'dist');
for (const name of ['ort-wasm-simd-threaded.jsep.wasm', 'ort-wasm-simd-threaded.jsep.mjs']) {
  const src = path.join(transformersDist, name);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(out, 'ort', name));
  else console.warn('missing wasm asset:', src);
}
console.log('on-device runtime built ->', out);
