// 改寫後的歷史（正德沒有死）：1521 年以後出現的文字，不能再提到史實那條路上的皇帝、年號和人物
// 用法：node tests/alttest.js
const load = require('./env');
const ctx = load(require('path').join(__dirname, '..'));
const FS = ctx.FS, F = 'w_zd_live';
const BAN = /青詞|鄭貴妃|嘉靖|隆慶|萬曆|泰昌|天啟|崇禎|弘光|大禮議|魏忠賢|世宗|穆宗|神宗|光宗|熹宗|思宗|湖廣迎來|堂弟即位/;
const errs = [];
const hidden = c => [].concat((c.when || {}).not || []).includes(F);
const text = c => { const a = (c.alt || []).find(x => x.when && [].concat(x.when.flag || []).includes(F)); return a ? a.t : c.t; };
const chk = (c, where, yr) => {
  if (hidden(c)) return;
  if (yr !== undefined && yr < 1521) return;
  const s = text(c) + ' ' + JSON.stringify(c.ch || []);
  const m = s.match(BAN); if (m) errs.push(`${where} ${c.id} (${yr ?? '無年份'})：「${m[0]}」… ${text(c).slice(0, 40)}`);
};
for (const k in FS.hist) FS.hist[k].forEach((c, i) => chk(Object.assign({id: c.id || `h_${k}_${i}`}, c), 'hist:' + k, c.y));
for (const c of FS.cards) { const w = c.when || {}; if (w.y2 !== undefined && w.y2 < 1521) continue; chk(c, 'card', w.y); }
for (const c of FS.VISIT || []) chk(c, 'visit');
// 改寫後的世界自己的事件，要有 id、年份，而且只在旗標存在時出現
let add = 0;
for (const k in FS.hist) for (const c of FS.hist[k]) if (c.when && [].concat(c.when.flag || []).includes(F)) { add++; if (!c.id || !c.y) errs.push('改寫事件缺 id 或年份：' + k); }
console.log(`改寫後的世界：新增事件 ${add} 則`);
// 實際玩：正德活下來的世界裡過到 1580 年，看實際出現的文字
const R = a => a[Math.floor(Math.random() * a.length)];
let shown = 0;
for (const place of ['suzhou', 'beijing', 'nanjing']) {
  const c2 = load(require('path').join(__dirname, '..')); const T = c2.FS._t, NG = T.NG;
  NG.place = place; NG.start = 'adult'; NG.dir = 'study'; NG.era = 1503; T.rollFate(); NG.picks = NG.offer.slice(0, 3); T.startGame();
  T.S.f[F] = T.S.y * 12 + T.S.m; T.S.pv = Object.assign(T.S.pv || {}, {zd: 'win'});
  let g = 0;
  while (g++ < 4000 && T.S.y < 1580) {
    const S = T.S; if (S.dead || S.over) break;
    if (S.pend) { const i = S.log.length - 1 - [...S.log].reverse().findIndex(m => m.ch && !m.done); const m = S.log[i]; if (!m || !m.ch) { S.pend = null; continue; } if (S.pend.built === 'heir' || S.pend.built === 'over') break; try { T.choose(i, S.pend.kind === 'fight' ? m.ch.length - 1 : Math.floor(Math.random() * m.ch.length)); } catch (e) { S.pend = null; } continue; }
    try { T.endMonthNow(); } catch (e) { errs.push('play: ' + e.message); break; }
  }
  if (!T.S.log.some(m => /昭寧|景和/.test(m.t || '')) && !T.S.dead) errs.push(`實際玩（${place}）：一直到 ${T.S.y} 年都沒看到改寫後的年號`);
  for (const m of T.S.log) { if (!m.t) continue; shown++; const hit = m.t.match(BAN); if (hit && !/1[45]\d\d/.test(m.when || '')) errs.push(`實際出現（${place}）：「${hit[0]}」… ${m.t.slice(0, 50)}`); }
}
console.log(`實際玩了三座城到 1580 年，讀了 ${shown} 段文字`);
if (errs.length) { console.log(errs.join('\n')); console.log(`改寫歷史測試：${errs.length} 處還提到舊的皇帝或年號`); process.exit(1); }
console.log('改寫歷史測試全部通過');
