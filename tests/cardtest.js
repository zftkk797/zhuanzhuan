// 強制跑每張卡（限本城可見的）的每個選項
const load = require('./env'); const dir = process.env.DIR || '/tmp/zz/work'; const place = process.env.PLACE || 'quanzhou';
const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const ctx = load(dir); const FS = ctx.FS, T = FS._t;
const NG = T.NG; NG.place = place; NG.g = 'm'; NG.bm = 0; NG.bd = 1; NG.fant = 2;
T.rollFate(); NG.picks = NG.offer.slice(0, 3); T.startGame();
const S0 = T.S; S0.c.bT -= 25 * 12; S0.y += 0; S0.c.w = 500; S0.c.h = 90;
// 加一個朋友當拜訪對象
const base = JSON.stringify(S0);
let n = 0, errs = [];
const answerAll = () => { let g = 0; while (T.S.pend && g++ < 30) { const S = T.S; const i = S.log.length - 1 - [...S.log].reverse().findIndex(m => m.ch && !m.done); const m = S.log[i]; if (!m || !m.ch || S.pend.built === 'heir' || S.pend.built === 'over') break; T.choose(i, Math.floor(Math.random() * m.ch.length)); } };
const vis = c => c.place === undefined ? true : [].concat(c.place).includes(place);
const all = FS.cards.map(c => ['c', c]).concat(FS.VISIT.map(c => ['v', c]), FS.baby.map(c => ['b', c])).filter(([k, c]) => vis(c) && (!only || only.test(c.id)));
for (const [k, c] of all) {
  const nopt = c.ch ? c.ch.length : 1;
  for (let j = 0; j < nopt; j++) {
    T.S = JSON.parse(base); const S = T.S; S.log = []; S.pend = null;
    if (c.when && c.when.y) S.y = Math.max(S.y, c.when.y);
    if (k === 'v') { const np = S.npcs[0]; S.k.vis = np.id; }
    try {
      T.showCard(c);
      if (c.ch && T.S.pend) { const i = T.S.log.length - 1; const map = T.S.pend.map; const jj = map.indexOf(j); if (jj >= 0) T.choose(i, jj); }
      answerAll(); n++;
    } catch (e) { errs.push(`${c.id}[${j}] ${e.message} ${(e.stack.split('\n')[1] || '').trim()}`); }
  }
}
// 歷史
for (const h of (FS.hist[place] || [])) { const nopt = h.ch ? h.ch.length : 1; for (let j = 0; j < nopt; j++) { T.S = JSON.parse(base); T.S.log = []; try { const c = Object.assign({id: 'h_test', hist: 1}, h); T.CARD['h_test'] = c; T.showCard(c); if (h.ch && T.S.pend) T.choose(T.S.log.length - 1, j); answerAll(); n++; } catch (e) { errs.push(`hist ${h.y}[${j}] ${e.message}`); } } }
console.log(`${place}: ${all.length} cards, ${n} runs, ${errs.length} errors`); errs.slice(0, 40).forEach(e => console.log('  ', e));
