// 載入 index.html 列出的所有 script，模擬 DOM、localStorage
const fs = require('fs'), vm = require('vm');
function el() {
  const t = function () {};
  return new Proxy(t, {get(o, k) {
    if (k === 'value') return ''; if (k === 'innerHTML' || k === 'textContent') return '';
    if (k === 'style' || k === 'dataset') return {}; if (k === 'classList') return {add() {}, remove() {}, toggle() {}, contains: () => false};
    if (k === 'querySelectorAll' || k === 'getElementsByClassName') return () => [];
    if (k === 'querySelector' || k === 'closest') return () => el();
    if (k === 'children' || k === 'childNodes') return [];
    if (k === Symbol.toPrimitive) return () => ''; if (k === 'length') return 0; if (k === 'checked') return false;
    return el();
  }, set() { return true; }, apply() { return el(); }});
}
module.exports = function load(dir) {
  const html = fs.readFileSync(dir + '/index.html', 'utf8');
  const srcs = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
  const store = {};
  const ctx = {console, Math, Date, JSON, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, alert() {}, confirm: () => true, prompt: () => '',
    navigator: {userAgent: 'node', clipboard: {writeText() {}}}, location: {reload() {}, hash: '', search: ''},
    localStorage: {getItem: k => store[k] ?? null, setItem(k, v) { store[k] = String(v); }, removeItem(k) { delete store[k]; }},
    document: new Proxy({}, {get(o, k) { if (k === 'getElementById' || k === 'querySelector' || k === 'createElement') return () => el(); if (k === 'querySelectorAll') return () => []; if (k === 'addEventListener') return () => {}; return el(); }}),
    addEventListener() {}, removeEventListener() {}, scrollTo() {}, matchMedia: () => ({matches: false, addEventListener() {}}), innerWidth: 400, innerHeight: 800};
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const s of srcs) vm.runInContext(fs.readFileSync(dir + '/' + s, 'utf8'), ctx, {filename: s});
  return ctx;
};
