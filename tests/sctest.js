// 劇本測試（1519 蘇州・寧王這一串）
//   node tests/sctest.js [每種玩法跑幾世，預設 60]
// 1. 隨便玩：寧王勢不能被動翻盤；沒有錯誤；各劇本都有收場。
// 2. 刻意玩（親寧王／反寧王／全力追劇情）：每個關鍵選擇都走得到，寧王翻盤機率落在設計範圍，每個結局至少出現一次。
// 3. 年齡：劇本人物都年滿 16；checkHeart 不會讓人對未滿 16 歲的人心動。
const load = require('./env'); const path = require('path'); const dir = process.env.DIR || path.join(__dirname, '..');
const N = +process.argv[2] || 60;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  ✗ ' + m); } else console.log('  ✓ ' + m); };
const R = a => a[Math.floor(Math.random() * a.length)];

// 玩法：選項怎麼挑、行動怎麼做
const PRO = /接下|照送|偷看|琢磨|替季先生|替錢阿四|幫他出城|上前|攀談|賠個不是|論論藥性|把他扶回家|替他治傷|替他縫傷|上前搭話|去應徵|答應去幫忙|撬開|幫她|查帳房|找捕頭|問漁民|說服他收錢|交還季先生|交出陳|拔刀護鏢|跟他學|叫他去/;
const ANTI = /接下|照送|偷看|琢磨|告密|攀談|賠個不是|論論藥性|上前|把他扶回家|替他治傷|替他縫傷|上前搭話|去應徵|答應去幫忙|連夜上山示警|上山和劍廬|讓她躲|送她去|轉到更隱密|陪她|重建|帶他從後門|讓宗次當面|勸他留|陪他去|查帳房|找捕頭|問漁民|報官|擒住他|勸他別去|拔刀護鏢|跟他學/;
const WIDE = /.*/;
function play(mode) {
  const ctx = load(dir); const FS = ctx.FS, T = FS._t, NG = T.NG;
  NG.place = 'suzhou'; NG.g = Math.random() < .5 ? 'm' : 'f'; NG.bm = Math.floor(Math.random() * 12); NG.bd = 1; NG.fant = 3; NG.start = 'adult'; NG.dir = R(['study', 'craft', 'street', 'martial', 'labor', 'art']); NG.era = 1500 + Math.floor(Math.random() * 4);
  T.rollFate(); NG.picks = NG.offer.slice(0, 3); T.startGame();
  const errs = [], pref = mode === 'pro' ? PRO : mode === 'anti' ? ANTI : null;
  const answer = () => {
    let g = 0;
    while (T.S && T.S.pend && g++ < 60) {
      const S = T.S; const i = S.log.length - 1 - [...S.log].reverse().findIndex(m => m.ch && !m.done);
      const m = S.log[i]; if (!m || !m.ch) { S.pend = null; break; }
      if (S.pend.built === 'heir' || S.pend.built === 'over') return 'dead';
      let j = Math.floor(Math.random() * m.ch.length);
      if (S.pend.kind === 'fight') j = Math.random() < .85 ? 0 : j; /* 打就打到底 */
      else if (pref) { const good = m.ch.map((l, k) => [l, k]).filter(([l, k]) => pref.test(l) && !(m.dis && m.dis[k])); if (good.length) j = R(good)[1]; else if (mode !== 'rand') { const k = m.ch.findIndex(l => !/當作沒看見|只當沒看見|看看就走|笑著推掉|看熱鬧|趕緊走開|繞著走|不關我的事|推說|遠遠望著|管不了/.test(l)); if (k >= 0) j = k; } }
      try { T.choose(i, j); } catch (e) { errs.push((S.pend && S.pend.card) + ': ' + e.message + ' ' + (e.stack.split('\n')[1] || '')); T.S.pend = null; }
    }
    return T.S && T.S.dead ? 'dead' : '';
  };
  let steps = 0;
  while (steps++ < 4000) {
    if (answer() === 'dead') break;
    const S = T.S; if (S.dead || S.over || S.y >= 1525) break;
    try {
      if (S.ap <= 0) { T.endMonthNow(); continue; }
      const P = T.P();
      // 刻意玩：常去茶樓、市集、碼頭、太湖找事；隨便玩：照一般玩家的機率
      const lks = Object.keys(P.loc).filter(k => !P.loc[k].need || T.meets(P.loc[k].need));
      const lk = mode !== 'rand' && Math.random() < .7 ? R(['teahouse', 'market', 'dock', 'outside'].filter(k => lks.includes(k))) : R(lks);
      if (mode === 'rand' && S.c.car && Math.random() < .35) { T.work(); continue; }
      const acts = P.loc[lk].acts.filter(a => (!a.need || T.meets(a.need)) && a.ap !== 0);
      if (acts.length) T.locAct(lk, R(acts).id); else T.endMonthNow();
    } catch (e) { errs.push('act: ' + e.message + ' ' + (e.stack.split('\n')[1] || '')); T.S.pend = null; T.S.fight = null; try { T.endMonthNow(); } catch (e2) {} }
  }
  return {S: T.S, errs, FS, T};
}

const causes = {}, ends = {}, enter = {}, nk = {nk_b: 0, nk_c: 0, nk_d: 0, nk_e: 0};
let errN = 0, winN = {rand: 0, pro: 0, anti: 0, wide: 0}, passiveFlip = 0, deaths = 0, lives = {rand: 0, pro: 0, anti: 0, wide: 0};
for (const mode of ['rand', 'pro', 'anti', 'wide']) {
  for (let i = 0; i < N; i++) {
    const r = play(mode === 'wide' ? 'wide' : mode); const S = r.S; lives[mode]++;
    errN += r.errs.length; r.errs.slice(0, 3).forEach(e => console.log('    ERR', mode, e));
    const keys = Object.keys(nk).filter(k => S.f[k] !== undefined); keys.forEach(k => nk[k]++);
    if ((S.pv || {}).ning === 'win') { winN[mode]++; if (keys.length < 3) passiveFlip++; }
    if (S.dead && S.y <= 1524) { deaths++; const m = [...S.log].reverse().find(x => /享年/.test(x.t || '')); const cz = m ? (m.t.match(/，([^，]*)，享年/) || [])[1] : '?'; causes[mode + '：' + cz] = (causes[mode + '：' + cz] || 0) + 1; }
    for (const [id, x] of Object.entries(S.sc || {})) {
      if (x.st && !x.miss) enter[id] = (enter[id] || 0) + 1;
      if (x.end) { const k = id + '：' + x.end + (x.miss ? '（世界版本）' : ''); ends[k] = (ends[k] || 0) + 1; }
    }
  }
}
console.log('\n各劇本有參與（風聞以上）的世數：', JSON.stringify(enter));
console.log('寧王翻盤：', JSON.stringify(winN), '／每種玩法', N, '世');
console.log('四個關鍵選擇被做到的次數：', JSON.stringify(nk));
console.log('1519–1524 年間死亡的世數：', deaths, JSON.stringify(causes));
console.log('\n結局分布：'); Object.entries(ends).sort().forEach(([k, v]) => console.log('   ', k, v));

ok(errN === 0, `所有玩法 0 錯誤（${errN}）`);
ok(passiveFlip === 0, '寧王沒有在關鍵選擇不足 3 個時翻盤');
ok(winN.rand / N < .05, `隨便玩的寧王翻盤率低於 5%（${(winN.rand / N * 100).toFixed(1)}%）`);
ok(winN.anti === 0, '反寧王玩法不會讓寧王贏');
ok(Object.values(nk).every(v => v > 0), '四個關鍵選擇都有人做到');
const need = {A: ['置身事外', '告發有功', '名冊在手', '附逆被抄', '亡命在外'], B: ['劍廬未焚', '劍廬重建', '青梧成了刺客', '隱姓埋名', '青梧下落不明'], C: ['陳死、帳冊毀', '帳冊送達', '隱姓埋名', '帳冊在你手'], D: ['和青梧和解', '同赴寧波', '斬首示眾', '留在蘇州開道場'], E: ['鏢局清白保住', '附逆被抄', '另立鏢局', '私吞致富', '振遠倒了']};
for (const [id, L] of Object.entries(need)) { const miss = L.filter(e => !Object.keys(ends).some(k => k.startsWith(id + '：' + e))); ok(!miss.length, `${id} 的主要結局都出現過${miss.length ? '（沒出現：' + miss.join('、') + '）' : ''}`); }

// 年齡
{ const ctx = load(dir); const FS = ctx.FS; const src = require('fs').readFileSync(path.join(dir, 'data/sc_suzhou1519.js'), 'utf8');
  const bys = [...src.matchAll(/by: (\d{4})/g)].map(m => +m[1]); ok(bys.every(b => 1519 - b >= 16), `劇本人物在 1519 年都年滿 16（最年輕 ${1519 - Math.max(...bys)} 歲）`);
  const eng = require('fs').readFileSync(path.join(dir, 'engine.js'), 'utf8'); ok(/npcAge\(n\) < 16/.test(eng), 'checkHeart 會擋掉未滿 16 歲的對象'); }
// 舊存檔
{ const ctx = load(dir); const T = ctx.FS._t; const NG = T.NG; NG.place = 'suzhou'; NG.start = 'adult'; NG.dir = 'study'; T.rollFate(); NG.picks = NG.offer.slice(0, 3); T.startGame();
  const S = T.S; delete S.sc; delete S.pv; delete S.scev; T.fixSave(); ok(S.sc && S.pv && S.scev, '舊存檔讀進來會補上劇本欄位');
  try { for (let i = 0; i < 40; i++) { if (S.pend) { const m = S.log.filter(x => x.ch && !x.done).pop(); if (m) T.choose(S.log.indexOf(m), 0); else S.pend = null; } T.endMonthNow(); } ok(true, '補完欄位後能繼續過 40 個月'); } catch (e) { ok(false, '舊存檔 ' + e.message); } }
console.log(bad ? `劇本測試：${bad} 項失敗` : '劇本測試全部通過'); process.exitCode = bad ? 1 : 0;
