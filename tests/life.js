// 跑一輩子（或多輩子），回報錯誤、事件數、重複
const load = require('./env');
module.exports = function run(dir, place, opt = {}) {
  const ctx = load(dir); const FS = ctx.FS, T = FS._t;
  const errs = [];
  const R = a => a[Math.floor(Math.random() * a.length)];
  const NG = T.NG; NG.place = place; NG.g = Math.random() < .5 ? 'm' : 'f'; NG.bm = Math.floor(Math.random() * 12); NG.bd = 1; NG.fant = 2;
  T.rollFate(); NG.picks = NG.offer.slice(0, 3); T.startGame();
  const answer = () => {
    let guard = 0;
    while (T.S && T.S.pend && guard++ < 50) {
      const S = T.S; const i = S.log.length - 1 - [...S.log].reverse().findIndex(m => m.ch && !m.done);
      const m = S.log[i]; if (!m || !m.ch) { errs.push('pend without choice ' + JSON.stringify(S.pend)); S.pend = null; break; }
      if (S.pend.built === 'heir' || S.pend.built === 'over') return 'dead';
      const card = S.pend.card;
      try { T.choose(i, Math.floor(Math.random() * m.ch.length)); } catch (e) { errs.push((card || JSON.stringify(S.pend)) + ': ' + e.message + ' ' + (e.stack.split('\n')[1] || '')); T.S.pend = null; T.S.fight = null; }
    }
    return T.S && T.S.dead ? 'dead' : '';
  };
  const months0 = () => T.S.y * 12 + T.S.m;
  let steps = 0;
  while (steps++ < 20000) {
    if (answer() === 'dead') break;
    const S = T.S; if (S.dead || S.over) break;
    const st = T.stage();
    try {
      if (st === 'baby') T.growUp();
      else if (st === 'child') { const P = T.P(); const all = P.kid._all.concat(P.kid[P.cls[S.c.cls].id] || []).filter(k => !k.need || T.meets(k.need)); T.kidAct(R(all).id); }
      else {
        if (S.ap <= 0) { T.endMonthNow(); continue; }
        const P = T.P(); const r = Math.random();
        if (opt.careful && (S.c.h < 60 || S.c.s > 60)) { T.locAct('home', 'rest'); continue; }
        if (!S.c.car && Math.random() < .05) { const ok = P.car.filter(c => T.canCar(c).ok && !c.exam); if (ok.length) T.setCar(R(ok).id); }
        if (S.c.car && r < .35) T.work();
        else if (S.c.car && r < .42 && P.sp[S.c.car]) T.spAct();
        else {
          const lks = Object.keys(P.loc).filter(k => !P.loc[k].need || T.meets(P.loc[k].need));
          const lk = R(lks); const acts = P.loc[lk].acts.filter(a => (!a.need || T.meets(a.need)) && a.ap !== 0);
          if (acts.length) T.locAct(lk, R(acts).id); else T.endMonthNow();
        }
      }
    } catch (e) { errs.push('act: ' + e.message + ' ' + (e.stack.split('\n')[1] || '')); T.S.pend = null; T.S.fight = null; try { T.endMonthNow(); } catch (e2) {} }
  }
  const S = T.S; const seen = S.seenN || {};
  const ids = Object.keys(seen); const tot = ids.reduce((a, k) => a + seen[k], 0);
  const top = ids.sort((a, b) => seen[b] - seen[a]).slice(0, 8).map(k => k + '×' + seen[k]);
  return {errs, events: tot, distinct: ids.length, top, age: T.age(), ctx, seen};
};
