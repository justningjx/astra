import { pipeline, env } from '@huggingface/transformers';

// 完全本地运行：禁用远端模型与远端 WASM，全部从 APK 自带资源加载。
env.allowRemoteModels = false;
env.allowLocalModels = true;
env.useBrowserCache = false;
// Capacitor 把 dist/app 映射到 WebView 根路径，模型实际位于 /models/smol/。
// 显式设为 '/' 避免默认 '/models/' 与模型 ID 的 'models/' 前缀重复拼接。
env.localModelPath = '/';
if (env.backends && env.backends.onnx && env.backends.onnx.wasm) {
  env.backends.onnx.wasm.wasmPaths = '/ort/';
  env.backends.onnx.wasm.proxy = false;
}

const SYSTEM = {
  zh: '你是 Astra 星舟，一个运行在设备本地的简洁助手。请用中文回答，尽量简短、准确；不知道就说不知道。',
  en: 'You are Astra, a concise on-device assistant. Answer briefly and clearly; say so if you do not know.',
};

let generator = null;
let loading = null;

export function init(force = false, onProgress = () => {}) {
  if (force) {
    loading = null;
    generator = null;
  }
  if (loading) return loading;
  loading = (async () => {
    onProgress('loading');
    generator = await pipeline('text-generation', 'models/smol', {
      dtype: 'q8',
      device: 'wasm',
      progress_callback: (e) => {
        if (e && e.status === 'progress' && typeof e.progress === 'number') {
          onProgress('progress', Math.round(e.progress));
        }
      },
    });
    onProgress('ready');
    return generator;
  })().catch((e) => {
    loading = null;
    onProgress('error', String((e && e.message) || e));
    throw e;
  });
  return loading;
}

export async function chat(prompt, lang = 'zh') {
  await init();
  const messages = [
    { role: 'system', content: SYSTEM[lang] || SYSTEM.zh },
    { role: 'user', content: String(prompt) },
  ];
  const out = await generator(messages, {
    max_new_tokens: 180,
    temperature: 0.7,
    do_sample: true,
    repetition_penalty: 1.1,
  });
  const generated = out && out[0] && out[0].generated_text;
  const last = Array.isArray(generated) ? generated[generated.length - 1] : generated;
  if (typeof last === 'string') return last;
  return (last && last.content) || '';
}

window.AstraOnDevice = { init, chat };
