// 劇本測試（1519 蘇州：第一批寧王這一串、第二批正德這一串）
//   node tests/sctest.js [每種玩法跑幾世，預設 60]
// 1. 隨便玩：寧王勢不能被動翻盤；沒有錯誤；各劇本都有收場。
// 2. 刻意玩（親寧王／反寧王／全力追劇情）：每個關鍵選擇都走得到，寧王翻盤機率落在設計範圍，每個結局至少出現一次。
// 3. 第二批：刻意救正德的玩法（zd）要能翻盤；隨便玩不會；四個關鍵選擇都走得到。
// 4. 舊聞：1519 年以後才開始的人生，不會一開局就收到寧王、正德的消息。
// 5. 年齡：劇本人物都年滿 16；checkHeart 不會讓人對未滿 16 歲的人心動。
const load = require('./env'); const path = require('path'); const dir = process.env.DIR || path.join(__dirname, '..');
const N = +process.argv[2] || 60;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  ✗ ' + m); } else console.log('  ✓ ' + m); };
const R = a => a[Math.floor(Math.random() * a.length)];

// 玩法：選項怎麼挑、行動怎麼做
// 第一批的玩法不跟第二批去南京，留在蘇州把第一批的事做完
const PRO = /留在蘇州|接下|照送|偷看|琢磨|替季先生|替錢阿四|幫他出城|上前|攀談|賠個不是|論論藥性|把他扶回家|替他治傷|替他縫傷|上前搭話|去應徵|答應去幫忙|撬開|幫她|查帳房|找捕頭|問漁民|說服他收錢|交還季先生|交出陳|拔刀護鏢|跟他學|叫他去/;
const ANTI = /留在蘇州|接下|照送|偷看|琢磨|告密|攀談|賠個不是|論論藥性|上前|把他扶回家|替他治傷|替他縫傷|上前搭話|去應徵|答應去幫忙|連夜上山示警|上山和劍廬|讓她躲|送她去|轉到更隱密|陪她|重建|帶他從後門|讓宗次當面|勸他留|陪他去|查帳房|找捕頭|問漁民|報官|擒住他|勸他別去|拔刀護鏢|跟他學/;
const WIDE = /.*/;
// 找少見結局的玩法：其餘照 PRO，遇到通往少見結局的選項就選它
const RARE = /勸她放下劍|帶他從後門逃|出錢幫她重建劍廬|奪下那本冊子|勸他別回北京|私吞銀子|把帳冊和金丹|找機會偷一丸|把她轉到更隱密|讓她躲|留在蘇州|接下|照送|上前|攀談|賠個不是|論論藥性|把他扶回家|替他治傷|上前搭話|去應徵|答應去幫忙|查帳房|找捕頭|問漁民|跟他學|上前扶他們|問問是怎麼回事|跟巧娘輪班|一起去|衝進去搶帳冊/;
const ZD = /去應募|自己去應選|上前問問|留在蘇州|上前扶他們|跟巧娘輪班|問問是怎麼回事|替他們寫狀子|替她還這十二兩|連夜帶她走|找機會偷一丸|把看到的記下來|勸范阿木別去|混上官船|把帳冊和金丹|替他們跟牙行講價|遞給她一塊手帕|跟他討教藥性|教娜依莎|跟著上山看看|去找鄒師娘|去上方山看看|替她守夜|去問鮑七爺|跟鄒師娘學法|和鄒師娘上山|一個人上山|夜裡偷偷換|勸那位|跳下水去救人|帶哈山追上|這幾天睡在會同館|勸他們搬到城外|替敦阿里寫|托那位|陪他說笑|把銀子加倍|……/;
function play(mode) {
  const ctx = load(dir); const FS = ctx.FS, T = FS._t, NG = T.NG;
  NG.place = 'suzhou'; NG.g = Math.random() < .5 ? 'm' : 'f'; NG.bm = Math.floor(Math.random() * 12); NG.bd = 1; NG.fant = 3; NG.start = 'adult'; NG.dir = R(['study', 'craft', 'street', 'martial', 'labor', 'art']); NG.era = 1500 + Math.floor(Math.random() * 4);
  T.rollFate(); NG.picks = NG.offer.slice(0, 3); T.startGame();
  const errs = [], pref = mode === 'pro' ? PRO : mode === 'anti' ? ANTI : mode === 'zd' ? ZD : mode === 'rare' ? RARE : null;
  const answer = () => {
    let g = 0;
    while (T.S && T.S.pend && g++ < 60) {
      const S = T.S; const i = S.log.length - 1 - [...S.log].reverse().findIndex(m => m.ch && !m.done);
      const m = S.log[i]; if (!m || !m.ch) { S.pend = null; break; }
      if (S.pend.built === 'heir' || S.pend.built === 'over') return 'dead';
      let j = Math.floor(Math.random() * m.ch.length);
      if (S.pend.kind === 'fight') { j = Math.random() < .85 ? 0 : j; /* 打就打到底 */ if (mode === 'zd' && S.fight && S.fight.hp <= 1) { const k = m.ch.findIndex(l => /逃跑/.test(l)); if (k >= 0) j = k; } /* 刻意玩的人打不過會逃 */ }
      else if (pref) { const good = m.ch.map((l, k) => [l, k]).filter(([l, k]) => pref.test(l) && !(m.dis && m.dis[k])); if (good.length) j = R(good)[1]; else if (mode === 'zd') { const k = m.ch.findIndex(l => /當作沒看見|只當沒看見|看看就走|笑著推掉|趕緊走開|不關我的事|推說|遠遠望著|管不了|別惹麻煩|不去|走開/.test(l)); if (k >= 0) j = k; } else if (mode !== 'rand') { const k = m.ch.findIndex(l => !/當作沒看見|只當沒看見|看看就走|笑著推掉|看熱鬧|趕緊走開|繞著走|不關我的事|推說|遠遠望著|管不了/.test(l)); if (k >= 0) j = k; } }
      try { T.choose(i, j); } catch (e) { errs.push((S.pend && S.pend.card) + ': ' + e.message + ' ' + (e.stack.split('\n')[1] || '')); T.S.pend = null; }
    }
    return T.S && T.S.dead ? 'dead' : '';
  };
  let steps = 0;
  while (steps++ < 4000) {
    if (answer() === 'dead') break;
    const S = T.S; if (S.dead || S.over || S.y >= 1525) break;
    try {
      // 救正德的玩法：上半年留在蘇州（織造局、上方山），1520 年六月動身去南京（清江浦、哈山）
      if (mode === 'zd' && S.y === 1520 && S.m >= 5 && S.m <= 9 && S.place === 'suzhou' && !S.pend) T.scGo('nanjing');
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

const seenN = {}; // SEEN=卡片id,卡片id 可以看各卡片出現的世數（除錯用）
const causes = {}, ends = {}, enter = {}, nk = {nk_b: 0, nk_c: 0, nk_d: 0, nk_e: 0}, zk = {zk_f: 0, zk_g: 0, zk_h: 0, zk_i: 0};
let stuck = 0, errN = 0, winN = {rand: 0, pro: 0, anti: 0, wide: 0, zd: 0, rare: 0}, zdWin = {rand: 0, pro: 0, anti: 0, wide: 0, zd: 0, rare: 0}, passiveFlip = 0, zdPassive = 0, deaths = 0, lives = {rand: 0, pro: 0, anti: 0, wide: 0, zd: 0, rare: 0};
for (const mode of ['rand', 'pro', 'anti', 'wide', 'zd', 'rare']) {
  for (let i = 0; i < (mode === 'rare' ? N * 2 : N); i++) { /* 找少見結局的玩法多跑一倍 */
    const r = play(mode === 'wide' ? 'wide' : mode); const S = r.S; lives[mode]++;
    errN += r.errs.length; r.errs.slice(0, 3).forEach(e => console.log('    ERR', mode, e));
    const keys = Object.keys(nk).filter(k => S.f[k] !== undefined); keys.forEach(k => nk[k]++);
    if ((S.pv || {}).ning === 'win') { winN[mode]++; if (keys.length < 3) passiveFlip++; }
    if (mode !== 'zd' && !S.dead && S.y > 1520 && S.place === 'nanjing' && S.home !== 'nanjing' && (S.f.sc_f_in !== undefined || S.f.sc_h_in !== undefined)) stuck++;
    const zks = Object.keys(zk).filter(k => S.f[k] !== undefined); zks.forEach(k => zk[k]++);
    if ((S.pv || {}).zd === 'win') { zdWin[mode]++; if (zks.length < 3) zdPassive++; }
    if (S.dead && S.y <= 1524) { deaths++; const m = [...S.log].reverse().find(x => /享年/.test(x.t || '')); const cz = m ? (m.t.match(/，([^，]*)，享年/) || [])[1] : '?'; causes[mode + '：' + cz] = (causes[mode + '：' + cz] || 0) + 1; }
    for (const id of (process.env.SEEN || '').split(',').filter(Boolean)) if (S.seen[id] !== undefined) seenN[id] = (seenN[id] || 0) + 1;
    for (const [id, x] of Object.entries(S.sc || {})) {
      if (x.st && !x.miss) enter[id] = (enter[id] || 0) + 1;
      if (x.end) { const k = id + '：' + x.end + (x.miss ? '（世界版本）' : ''); ends[k] = (ends[k] || 0) + 1; }
    }
  }
}
console.log('\n各劇本有參與（風聞以上）的世數：', JSON.stringify(enter));
console.log('寧王翻盤：', JSON.stringify(winN), '／每種玩法', N, '世');
console.log('四個關鍵選擇被做到的次數：', JSON.stringify(nk));
console.log('正德活下來：', JSON.stringify(zdWin), '／每種玩法', N, '世');
console.log('第二批四個關鍵選擇被做到的次數：', JSON.stringify(zk));
console.log('1519–1524 年間死亡的世數：', deaths, JSON.stringify(causes));
if (process.env.SEEN) console.log('卡片出現的世數：', JSON.stringify(seenN));
console.log('\n結局分布：'); Object.entries(ends).sort().forEach(([k, v]) => console.log('   ', k, v));

ok(errN === 0, `所有玩法 0 錯誤（${errN}）`);
ok(passiveFlip === 0, '寧王沒有在關鍵選擇不足 3 個時翻盤');
ok(winN.rand / N < .05, `隨便玩的寧王翻盤率低於 5%（${(winN.rand / N * 100).toFixed(1)}%）`);
ok(winN.anti === 0, '反寧王玩法不會讓寧王贏');
ok(Object.values(nk).every(v => v > 0), '四個關鍵選擇都有人做到');
ok(stuck === 0, `跟著劇本去南京的人，事情結束後都回了家（困在南京：${stuck}）`);
ok(zdPassive === 0, '正德沒有在關鍵選擇不足 3 個時活下來');
ok(zdWin.rand / N < .05, `隨便玩的正德翻盤率低於 5%（${(zdWin.rand / N * 100).toFixed(1)}%）`);
ok(zdWin.zd > 0, `刻意救正德的玩法做得到（${zdWin.zd}／${N}）`);
ok(Object.values(zk).every(v => v > 0), '第二批四個關鍵選擇都有人做到');
const need = {A: ['置身事外', '告發有功', '名冊在手', '附逆被抄', '亡命在外'], B: ['劍廬未焚', '劍廬重建', '青梧成了刺客', '隱姓埋名', '青梧下落不明'], C: ['陳死、帳冊毀', '帳冊送達', '隱姓埋名', '帳冊在你手'], D: ['和青梧和解', '同赴寧波', '斬首示眾', '留在蘇州開館'], E: ['鏢局清白保住', '附逆被抄', '另立鏢局', '私吞致富', '振遠倒了'],
  F: ['救駕之功', '曲終人散', '御舟北返'], G: ['機戶得直', '血濺織造局', '忍氣吞聲'], H: ['天朝來了敕書', '滿剌加沒有回來'], I: ['五通伏誅', '阿寶死了', '上方山香火照舊']};
for (const [id, L] of Object.entries(need)) { const miss = L.filter(e => !Object.keys(ends).some(k => k.startsWith(id + '：' + e))); ok(!miss.length, `${id} 的主要結局都出現過${miss.length ? '（沒出現：' + miss.join('、') + '）' : ''}`); }

// 年齡
{ const ctx = load(dir); const FS = ctx.FS; const src = ['data/sc_suzhou1519.js', 'data/sc_suzhou1519b.js'].map(f => require('fs').readFileSync(path.join(dir, f), 'utf8')).join('\n');
  const bys = [...src.matchAll(/by: (\d{4})/g)].map(m => +m[1]); ok(bys.every(b => 1519 - b >= 16), `劇本人物在 1519 年都年滿 16（最年輕 ${1519 - Math.max(...bys)} 歲）`);
  const eng = require('fs').readFileSync(path.join(dir, 'engine.js'), 'utf8'); ok(/npcAge\(n\) < 16/.test(eng), 'checkHeart 會擋掉未滿 16 歲的對象'); }
// 舊聞：1519 年以後才開始的人生
{ let stale = 0;
  for (let i = 0; i < 6; i++) { const ctx = load(dir); const T = ctx.FS._t; const NG = T.NG; NG.place = i % 2 ? 'nanjing' : 'suzhou'; NG.start = 'adult'; NG.dir = 'study'; NG.era = 1540 + i * 5; T.rollFate(); NG.picks = NG.offer.slice(0, 3); T.startGame();
    const S = T.S; for (let k = 0; k < 3; k++) { if (S.pend) { const m = S.log.filter(x => x.ch && !x.done).pop(); if (m) T.choose(S.log.indexOf(m), 0); else S.pend = null; } T.endMonthNow(); }
    if (S.log.some(x => /寧王|清江浦|豹房病了|皇上在豹房駕崩/.test(x.t || ''))) stale++; }
  ok(stale === 0, `1540 年以後才開始的人生，不會一開局就收到寧王、正德的舊聞（${stale}／6）`); }
// 舊存檔
{ const ctx = load(dir); const T = ctx.FS._t; const NG = T.NG; NG.place = 'suzhou'; NG.start = 'adult'; NG.dir = 'study'; T.rollFate(); NG.picks = NG.offer.slice(0, 3); T.startGame();
  const S = T.S; delete S.sc; delete S.pv; delete S.scev; T.fixSave(); ok(S.sc && S.pv && S.scev, '舊存檔讀進來會補上劇本欄位');
  try { for (let i = 0; i < 40; i++) { if (S.pend) { const m = S.log.filter(x => x.ch && !x.done).pop(); if (m) T.choose(S.log.indexOf(m), 0); else S.pend = null; } T.endMonthNow(); } ok(true, '補完欄位後能繼續過 40 個月'); } catch (e) { ok(false, '舊存檔 ' + e.message); } }
console.log(bad ? `劇本測試：${bad} 項失敗` : '劇本測試全部通過'); process.exitCode = bad ? 1 : 0;
