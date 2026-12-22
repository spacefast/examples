import ledger from './ledger.js?raw';

// The reader's code runs three walls away from this page:
//   1. an iframe with sandbox="allow-scripts", so it has its own opaque origin
//      and cannot reach this page, its storage or its cookies;
//   2. a policy of default-src 'none', so nothing in it can use the network;
//   3. a new Worker per run, which has no DOM and is stopped after LIMIT ms, so
//      an endless loop cannot freeze anything.
// What comes back is plain text, and the page only ever writes it as text.
const LIMIT = 1000;

const worker = `
${ledger.replace('export function', 'function')}
const show = (value) => {
  if (typeof value === 'function') return ['other', 'function'];
  if (value === null || typeof value !== 'object') {
    return ['value', typeof value === 'string' ? "'" + value.slice(0, 200) + "'" : String(value)];
  }
  if (value instanceof Promise) return ['other', 'Promise'];
  return ['other', String(JSON.stringify(value)).slice(0, 200)];
};
addEventListener('unhandledrejection', (event) => event.preventDefault());
const isRecord = (row) => row !== null && Object.getPrototypeOf(row) === Object.prototype;
onmessage = ({ data }) => {
  const reply = self.postMessage.bind(self);
  try {
    const db = createDb({ tasks: data.tasks });
    let out = new Function('db', '"use strict"; return (\\n' + data.code + '\\n)')(db);
    if (out && typeof out.all === 'function') out = out.all();
    const list = Array.isArray(out) ? out : [out];
    reply({
      total: list.length,
      isList: Array.isArray(out),
      rows: list.slice(0, 50).map((row) =>
        isRecord(row)
          ? Object.entries(row).slice(0, 12).map(([key, value]) => [key.slice(0, 60), ...show(value)])
          : [['', ...show(row)]]
      ),
    });
  } catch (error) {
    reply({ error: String((error && error.message) || error).slice(0, 300) });
  }
};`;

const frame = `
const url = URL.createObjectURL(new Blob([${JSON.stringify(worker)}], { type: 'text/javascript' }));
let job;
const stop = () => { if (job) { job.worker.terminate(); clearTimeout(job.timer); job = undefined; } };
addEventListener('message', ({ data, source }) => {
  if (source !== parent) return;
  stop();
  const w = new Worker(url);
  const end = (result) => { stop(); parent.postMessage({ run: data.run, ...result }, '*'); };
  job = { worker: w, timer: setTimeout(() => end({ slow: true }), ${LIMIT}) };
  w.onmessage = (e) => end(e.data);
  w.onerror = (e) => { e.preventDefault(); end({ error: e.message || 'The query could not run.' }); };
  w.postMessage(data);
});
parent.postMessage({ ready: true }, '*');`;

export const sandboxHtml = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; worker-src blob:"><script>${frame.replaceAll('</', '<\\/')}</script>`;
