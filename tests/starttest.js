// 創角：出生場景、容貌段落、十六歲開始
const load = require('./env'); const path = require('path'); const dir = process.env.DIR || path.join(__dirname, '..');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  ✗ ' + m); } else console.log('  ✓ ' + m); };
for (const [place, dirk] of [['quanzhou', 'study'], ['suzhou', 'craft'], ['kyoto', 'martial'], ['florence', 'street'], ['chengdu', 'labor'], ['beijing', 'art']]) {
  const ctx = load(dir); const FS = ctx.FS, T = FS._t; const NG = T.NG;
  NG.place = place; NG.g = Math.random() < .5 ? 'm' : 'f'; NG.bm = 3; NG.bd = 1; NG.fant = 3; NG.start = 'adult'; NG.dir = dirk;
  T.rollFate(); NG.picks = NG.offer.slice(0, 3); T.startGame();
  const S = T.S, txt = S.log.map(m => m.t).join('\n');
  ok(T.age() === 16 && T.stage() === 'adult', `${place}／${FS.KIDDIR[dirk].n}：開局就是 16 歲成年（${T.age()} 歲）`);
  ok(/十六年一晃/.test(txt) && Object.keys(S.c.sk).length >= 3, `${place}：有童年回顧，學到 ${Object.entries(S.c.sk).map(([k, v]) => FS.SK[k][0] + Math.floor(v)).join('、')}`);
  ok(S.log.filter(m => m.k === 'ev').length >= 3, `${place}：出生寫成場景`);
  if (place === 'quanzhou') console.log('\n' + txt + '\n\n' + T.lookPara(S.c.look, S.c.born) + '\n');
  // 往後跑幾個月不出錯
  try { for (let i = 0; i < 6; i++) { if (S.pend) { const m = S.log.filter(x => x.ch && !x.done).pop(); if (m) T.choose(S.log.indexOf(m), 0); } T.endMonthNow(); } ok(true, `${place}：成年後能正常過日子`); } catch (e) { ok(false, place + ' ' + e.message); }
}
console.log(bad ? `開局測試：${bad} 項失敗` : '開局測試全部通過'); process.exitCode = bad ? 1 : 0;
