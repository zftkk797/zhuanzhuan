// 掃描：每座城看得到的文字裡，有沒有「別城字詞」和「沒加年份的時代物」
// 用法：node tests/scan.js [城市id…]　（不給就掃全部）　DIR=遊戲目錄（預設本倉庫）
const load = require('./env'); const path = require('path');
const dir = process.env.DIR || path.join(__dirname, '..');
const ctx = load(dir); const FS = ctx.FS;
const R = require('./scanrules');
const want = process.argv.slice(2);
const places = Object.keys(FS.places).filter(id => FS.places[id].ok && (!want.length || want.includes(id)));
const inL = (v, x) => v === undefined || [].concat(v).includes(x);
const water = {canal: new Set(), river: new Set()}; for (const w of FS.MAP.edges || []) if (water[w.way]) { water[w.way].add(w.a); water[w.way].add(w.b); }
for (const c of water.canal) water.river.add(c);
// 職業：req.y 或 FS.CERA 的「還沒有」規則，算出最早能當的年份
function carY(id, p) {
  const m = p.match(/^place\.car\.(\d+)/); if (!m) return 0;
  const c = FS.places[id].car[+m[1]]; if (!c) return 0; let y = (c.req && c.req.y) || 0;
  for (const r of (FS.CERA || {})[id + ':' + c.id] || (FS.CERA || {})[c.id] || []) if (r.off && r.y && r.y[0] <= 1500) y = Math.max(y, r.y[1] + 1);
  return y;
}
let leakN = 0, eraN = 0; const out = [];
function walk(o, p, f, seen = new Set()) {
  if (typeof o === 'string') return f(o, p);
  if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
  for (const k in o) { if (k === 'when' || k === 'need' || k === 'req' || k === 'moveTo') continue; walk(o[k], p + '.' + k, f, seen); }
}
for (const id of places) {
  const P = FS.places[id]; const cul = P.cul || 'east';
  const vis = c => inL(c.place, id) && inL(c.reg, P.region) && inL(c.nat, P.nat) && (!c.cul || c.cul === cul) && !(c.when && c.when.away === 1 && c.place === id);
  const items = [['place', P, 0]];
  for (const c of FS.cards) if (vis(c) && c.at !== 'road' && c.at !== 'cera') items.push(['card:' + c.id, c, (c.when && c.when.y) || 0, c]);
  for (const c of FS.VISIT || []) if (vis(c)) items.push(['visit:' + c.id, c, (c.when && c.when.y) || 0, c]);
  for (const h of FS.hist[id] || []) items.push(['hist:' + h.y + '/' + (h.id || ''), h, h.y || 0, h]);
  const flag = new Set();
  for (const [lab, o, y0, card] of items) {
    walk(o, lab, (s, p) => {
      for (const r of R.LEAK) {
        if (r.home.includes(id) || (r.reg && r.reg.includes(P.region))) continue;
        if (r.water && (water.canal.has(id) || (r.water === 'river' && water.river.has(id)))) continue;
        if (r.tpl && lab !== 'place') continue;
        if (r.skipKey && r.skipKey.test(p)) continue;
        if (r.skipHist && lab.startsWith('hist')) continue;
        const m = s.match(r.re); if (!m) continue;
        if ((r.okIf || []).some(a => s.includes(a))) continue;
        const key = 'L' + p + m[0]; if (flag.has(key)) continue; flag.add(key);
        leakN++; out.push(`[別城] ${id} ${p}：「${m[0]}」 ${s.slice(Math.max(0, m.index - 12), m.index + 20)}`);
      }
      const yr = Math.max(y0, card && card.when && card.when.era && [].concat(card.when.era).every(e => e !== 'ming') ? 1644 : 0);
      for (const r of FS.ERA_ITEMS) {
        const m = s.match(r.re); if (!m || yr >= r.y) continue;
        if (r.nat && !r.nat.includes(P.nat)) continue;
        if (R.ERA_OK.some(a => s.includes(a))) continue;
        if (lab === 'place' && P.nat === 'ming' && FS.ERA_SWAP.some(([w]) => s.includes(w) && w.includes(m[0]))) continue; // 畫面上會換字
        if (lab === 'place' && carY(id, p) >= r.y) continue;
        const key = 'E' + p + m[0]; if (flag.has(key)) continue; flag.add(key);
        eraN++; out.push(`[年代] ${id} ${p}：「${m[0]}」要 ${r.y} 年以後（${r.why}） ${s.slice(Math.max(0, m.index - 12), m.index + 20)}`);
      }
      for (const r of R.WHERE) {
        if (lab !== 'place') continue;
        const m = s.match(r.re); if (!m || !r.only.includes(id) || (r.okIf || []).some(a => s.includes(a))) continue;
        leakN++; out.push(`[地點] ${id} ${p}：「${m[0]}」${r.why} ${s.slice(Math.max(0, m.index - 12), m.index + 20)}`);
      }
    });
  }
}
if (FS.LEAK && FS.LEAK.length) { out.push(...FS.LEAK.map(x => '[工廠漏網] ' + x)); leakN += FS.LEAK.length; }
console.log(out.slice(0, +(process.env.MAX || 400)).join('\n'));
console.log(`別城字詞 ${leakN}、時代物沒加年份 ${eraN}（掃了 ${places.length} 城）`);
process.exitCode = leakN + eraN ? 1 : 0;
