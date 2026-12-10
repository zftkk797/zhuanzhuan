// 常識測試：自動玩很多輩子，每走一步就檢查「世界狀態合不合常理」
//   node tests/sensetest.js [世數，預設 40]
// 這支測試專抓「每張卡單獨看都沒錯，前後放在一起卻不合理」的錯誤。
// 每次玩到不合理的地方，就在下面 RULES 加一條規則，以後同類的錯就會被自動抓到。
const load = require('./env'); const path = require('path'); const dir = path.join(__dirname, '..');
const N = +process.argv[2] || 40;
const R = a => a[Math.floor(Math.random() * a.length)];
const CITIES = ['suzhou', 'beijing', 'nanjing', 'hangzhou', 'kyoto', 'florence', 'istanbul', 'quanzhou'];
const NOROM = ['父親', '母親', '兄長', '姊姊', '弟弟', '妹妹', '兒子', '女兒', '祖父', '祖母'];

// 規則：每條收到 (S, T, ctx)，回傳錯誤訊息字串陣列
const RULES = [
  // 1. 心動的對象：要活著、滿 16 歲、還沒成親、不是自己的家人或配偶
  (S, T) => {
    if (!S.pend || S.pend.built !== 'heart') return [];
    const n = S.npcs.find(x => x.id === S.pend.id); if (!n) return ['心動的對象不存在'];
    const e = [];
    if (!n.alive) e.push(`對已經死了的 ${n.n} 心動`);
    if (n.wed) e.push(`對已經成親的 ${n.n} 心動`);
    if (['配偶', '伴侶', '婚約對象'].includes(n.rel) || NOROM.includes(n.rel) || n.child) e.push(`對 ${n.n}（${n.rel}）心動`);
    if (T.npcAge && T.npcAge(n) < 16) e.push(`對 ${T.npcAge(n)} 歲的 ${n.n} 心動`);
    return e;
  },
  // 1b. 剛送來喜帖的人，不會接著讓你心動（就算資料沒記下「已成親」也要抓到）
  (S, T, ctx) => {
    if (!S.pend || S.pend.built !== 'heart') return [];
    const n = S.npcs.find(x => x.id === S.pend.id);
    return n && ctx.wed[n.n] ? [`${n.n} 才送來喜帖，接著就讓你心動`] : [];
  },
  // 2. 同一個人不會「要成親了」兩次
  (S, T, ctx) => {
    const e = [];
    for (let i = ctx.seenLog; i < S.log.length; i++) {
      const m = (S.log[i].t || '').match(/^(\S{2,4})要成親了！/);
      if (m) { ctx.wed[m[1]] = (ctx.wed[m[1]] || 0) + 1; if (ctx.wed[m[1]] === 2) e.push(`${m[1]} 要成親了兩次`); }
    }
    return e;
  },
  // 3. 上門拜訪的人要活著
  (S) => {
    if (!S.pend || !/^v_/.test(S.pend.card || '')) return [];
    const n = S.npcs.find(x => x.id === (S.k || {}).vis);
    return n && !n.alive ? [`已經死了的 ${n.n} 上門拜訪（${S.pend.card}）`] : [];
  }
];

let errs = {}, steps = 0, lives = 0, hearts = 0, weds = 0, visits = 0;
for (let i = 0; i < N; i++) {
  const ctx = load(dir); const FS = ctx.FS, T = FS._t, NG = T.NG;
  NG.place = R(CITIES); NG.g = Math.random() < .5 ? 'm' : 'f'; NG.bm = Math.floor(Math.random() * 12); NG.bd = 1; NG.start = 'adult'; NG.dir = R(['study', 'craft', 'street', 'martial', 'labor', 'art']);
  try { T.rollFate(); NG.picks = NG.offer.slice(0, 3); T.startGame(); } catch (e) { continue; }
  lives++;
  const c = {seenLog: 0, wed: {}};
  let g = 0;
  while (g++ < 3000) {
    const S = T.S; if (!S || S.dead || S.over) break;
    for (const rule of RULES) for (const m of rule(S, T, c)) { const k = m.replace(/\S+ 要成親|對.*?的 /, x => x); errs[k] = errs[k] || `${S.y} 年・${S.place}：${m}`; }
    for (let i = c.seenLog; i < S.log.length; i++) if (/要成親了！/.test(S.log[i].t || '')) weds++;
    if (S.pend && S.pend.built === 'heart' && c.lastH !== S.log.length) { hearts++; c.lastH = S.log.length; }
    if (S.pend && /^v_/.test(S.pend.card || '') && c.lastV !== S.log.length) { visits++; c.lastV = S.log.length; }
    c.seenLog = S.log.length;
    if (S.pend) {
      const idx = S.log.length - 1 - [...S.log].reverse().findIndex(m => m.ch && !m.done); const m = S.log[idx];
      if (!m || !m.ch) { S.pend = null; continue; }
      if (S.pend.built === 'heir' || S.pend.built === 'over') break;
      try { T.choose(idx, S.pend.kind === 'fight' ? m.ch.findIndex(l => /逃跑/.test(l)) : Math.floor(Math.random() * m.ch.length)); } catch (e) { S.pend = null; }
      continue;
    }
    steps++;
    try {
      if (S.ap <= 0) { T.endMonthNow(); continue; }
      const P = T.P(); const lks = Object.keys(P.loc).filter(k => !P.loc[k].need || T.meets(P.loc[k].need)); const lk = R(lks);
      const acts = P.loc[lk].acts.filter(a => (!a.need || T.meets(a.need)) && a.ap !== 0);
      const fr = S.npcs.filter(n => n.alive && !n.child && !n.hide && !n.gone && !NOROM.includes(n.rel));
      if (Math.random() < .3 && fr.length) T.visit(R(fr).id); /* 常去看朋友，人際的事件才會出現 */
      else if (Math.random() < .2 && T.socialize) T.socialize(); else if (acts.length) T.locAct(lk, R(acts).id); else T.endMonthNow();
    } catch (e) { S.pend = null; try { T.endMonthNow(); } catch (e2) { break; } }
  }
}
const L = Object.values(errs);
console.log(`玩了 ${lives} 輩子、${steps} 步；心動 ${hearts} 次、喜帖 ${weds} 張、上門拜訪 ${visits} 次`);
if (L.length) { console.log(L.slice(0, 30).join('\n')); console.log(`常識測試：${L.length} 種不合理的情況`); process.exitCode = 1; }
else console.log('常識測試全部通過');
