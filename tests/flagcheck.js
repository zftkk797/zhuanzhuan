// 劇本靜態檢查：不用跑遊戲，一秒找出旗標和接續的漏洞
//   node tests/flagcheck.js
// 檢查（只看劇本檔 data/sc_*.js 和 data/alt_zd.js 用到的東西）：
//   1. 要讀的旗標，整個遊戲都沒有地方會設 → 那個條件永遠不成立
//   2. 劇本裡設了、可是整個遊戲都沒有地方讀的旗標 → 列出來給人看（有些是故意留給以後的劇本，不算錯）
//   3. next / EV 指到不存在的卡片、it 指到不存在的道具、sc.id 指到不存在的劇本
//   4. 只能靠接續出現（chain）的劇本卡，卻沒有任何 next 或 EV 指到它 → 永遠不會出現
//   5. 選項或卡片的條件裡，any 和其他條件寫在同一層 → meets() 會略過其他條件
const load = require('./env'); const path = require('path'); const fs = require('fs');
const dir = path.join(__dirname, '..');
const ctx = load(dir); const FS = ctx.FS;
const errs = [], notes = [];
const isScr = c => c && (c.scr || /^sz19/.test(c.id || '') || /_zd$/.test(c.id || ''));

// ---- 走訪所有卡片、選項、結果 ----
const SET = new Set(), READ = new Map(); // READ: flag → [where]
const addR = (f, w) => { if (!READ.has(f)) READ.set(f, []); READ.get(f).push(w); };
const cond = (w, where, scr) => {
  if (!w || typeof w !== 'object') return;
  if (w.any && Object.keys(w).some(k => k !== 'any')) errs.push(`${where}：any 和 ${Object.keys(w).filter(k => k !== 'any').join('、')} 寫在同一層，meets() 會略過後者`);
  [].concat(w.flag || [], w.not || []).forEach(f => scr && addR(f, where));
  (w.any || []).forEach((x, i) => cond(x, where + '.any' + i, scr));
};
const CARD = {}; for (const c of FS.cards) CARD[c.id] = c;
for (const k in FS.hist) FS.hist[k].forEach((c, i) => { CARD[c.id || `h_${k}_${i}`] = c; });
const nextTo = new Set();
function out(o, where, scr) {
  if (!o || typeof o !== 'object') return;
  [].concat(o.set || []).forEach(f => SET.add(f));
  const p = o.sc || {};
  if (o.run === 'sc') {
    [].concat(p.flag || []).forEach(f => SET.add(f));
    if (p.end && p.id) SET.add('sc_' + p.id + '_end');
    if (p.kill) SET.add('sc_' + p.kill + '_dead');
    if (p.id && !FS.SCRIPTS[p.id]) errs.push(`${where}：劇本 ${p.id} 不存在`);
  }
  if (o.next) { const id = o.next.id || o.next; nextTo.add(id); if (!CARD[id]) errs.push(`${where}：next 指到不存在的卡片 ${id}`); }
  if (o.it && !FS.IT[o.it]) errs.push(`${where}：道具 ${o.it} 不存在`);
  cond(o.need, where + '.need', scr); cond(o.when, where + '.when', scr);
  (o.alt || []).forEach((a, i) => cond(a.when, `${where}.alt${i}`, scr));
  if (o.fight) { out(o.fight.win, where + '.win', scr); out(o.fight.lose, where + '.lose', scr); }
  out(o.ok, where + '.ok', scr); out(o.no, where + '.no', scr);
  (o.ch || []).forEach((x, i) => out(x, `${where}.ch${i}`, scr));
}
for (const id in CARD) out(CARD[id], id, isScr(CARD[id]));
for (const c of FS.VISIT || []) out(c, c.id, false);
for (const e of FS.SCEV) {
  if (!CARD[e.card]) errs.push(`EV ${e.id}：卡片 ${e.card} 不存在`); else nextTo.add(e.card);
  if (!FS.SCRIPTS[e.sc]) errs.push(`EV ${e.id}：劇本 ${e.sc} 不存在`);
  cond(e.when, 'EV ' + e.id, true);
}
for (const v of FS.PIVOTS) { v.keys.forEach(f => addR(f, '轉折點 ' + v.id)); [v.win.set, v.lose.set].flat().filter(Boolean).forEach(f => SET.add(f)); }
for (const id in FS.SCRIPTS) SET.add('sc_' + id + '_end');

// ---- 原始碼裡用字串寫的旗標（劇本收場函式、SCAUTO、引擎、其他資料檔） ----
const files = fs.readdirSync(path.join(dir, 'data')).filter(f => f.endsWith('.js')).map(f => 'data/' + f).concat(['engine.js', 'scripts.js']);
const SRC = {}; for (const f of files) SRC[f] = fs.readFileSync(path.join(dir, f), 'utf8');
for (const [f, s] of Object.entries(SRC)) {
  for (const m of s.matchAll(/S\.f\[['"]([\w]+)['"]\]\s*=|S\.f\.(\w+)\s*=(?!=)|f\[['"](\w+)['"]\]\s*=(?!=)/g)) SET.add(m[1] || m[2] || m[3]);
  for (const m of s.matchAll(/set:\s*'(\w+)'/g)) SET.add(m[1]);
  for (const m of s.matchAll(/set:\s*\[([^\]]*)\]/g)) for (const x of m[1].matchAll(/'(\w+)'/g)) SET.add(x[1]);
  for (const m of s.matchAll(/kill\(\s*'(\w+)'\s*\)/g)) SET.add('sc_' + m[1] + '_dead');
  if (/^data\/sc_|alt_zd/.test(f)) for (const m of s.matchAll(/\bf\.(\w+)\s*!==\s*undefined/g)) addR(m[1], f + '（收場函式）');
}
const ALLR = new Set(); // 整個遊戲任何地方讀的旗標
for (const s of Object.values(SRC)) {
  for (const m of s.matchAll(/(?:flag|not):\s*'(\w+)'/g)) ALLR.add(m[1]);
  for (const m of s.matchAll(/(?:flag|not):\s*\[([^\]]*)\]/g)) for (const x of m[1].matchAll(/'(\w+)'/g)) ALLR.add(x[1]);
  for (const m of s.matchAll(/\bf\.(\w+)\s*!==\s*undefined|S\.f\.(\w+)\b|S\.f\[['"](\w+)['"]\]/g)) ALLR.add(m[1] || m[2] || m[3]);
  for (const m of s.matchAll(/keys:\s*\[([^\]]*)\]/g)) for (const x of m[1].matchAll(/'(\w+)'/g)) ALLR.add(x[1]);
}
// 1. 讀了卻沒人設
for (const [f, ws] of READ) if (!SET.has(f) && !/^(been|moved)_/.test(f)) errs.push(`旗標 ${f} 被讀（${ws.slice(0, 2).join('；')}${ws.length > 2 ? '…' : ''}），可是整個遊戲都沒有地方設它`);
// 2. 劇本設了卻沒人讀
const scSet = new Set();
for (const id in CARD) if (isScr(CARD[id])) { const s = JSON.stringify(CARD[id]); for (const m of s.matchAll(/"set":"(\w+)"|"set":\[([^\]]*)\]/g)) { if (m[1]) scSet.add(m[1]); else for (const x of m[2].matchAll(/"(\w+)"/g)) scSet.add(x[1]); } }
const unread = [...scSet].filter(f => !ALLR.has(f) && !READ.has(f)).sort();
if (unread.length) notes.push(`劇本設了、目前沒有地方讀的旗標（${unread.length} 個；有些是留給以後的劇本）：${unread.join('、')}`);
// 4. 接續卡沒人指到
for (const c of FS.cards) if (isScr(c) && c.chain && !nextTo.has(c.id) && !/_zd$/.test(c.id)) errs.push(`卡片 ${c.id} 只能靠接續出現，可是沒有任何 next 或 EV 指到它`);

console.log(notes.join('\n'));
if (errs.length) { console.log(errs.join('\n')); console.log(`旗標檢查：${errs.length} 個問題`); process.exitCode = 1; }
else console.log('旗標檢查全部通過');
