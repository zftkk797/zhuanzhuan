// 說話互動壓力測試：每月大量說話、相處、拜訪，隨機回答所有選項
const load = require('./env');
const dir = process.env.DIR || require('path').join(__dirname, '..'), place = process.env.PLACE || 'suzhou', N = +process.argv[2] || 3;
let tot = {errs: 0, talks: 0}; const stats = {};
const inc = k => stats[k] = (stats[k] || 0) + 1;
for (let L = 0; L < N; L++) {
  const ctx = load(dir), FS = ctx.FS, T = FS._t, TK = T.TALK, errs = [];
  const R = a => a[Math.floor(Math.random() * a.length)];
  const NG = T.NG; NG.place = place; NG.g = Math.random() < .5 ? 'm' : 'f'; NG.bm = 3; NG.bd = 1; NG.fant = 2;
  T.rollFate(); NG.picks = NG.offer.slice(0, 3); T.startGame();
  const answer = () => { let g = 0; while (T.S && T.S.pend && g++ < 60) { const S = T.S; const i = S.log.length - 1 - [...S.log].reverse().findIndex(m => m.ch && !m.done); const m = S.log[i];
      if (!m || !m.ch) { errs.push('pend without choice ' + JSON.stringify(S.pend).slice(0, 200)); S.pend = null; break; }
      if (S.pend.built === 'heir' || S.pend.built === 'over') return 'dead';
      if (S.pend.kind === 'talk') inc('pend:' + S.pend.st);
      const en = m.ch.map((c, j) => j).filter(j => !(m.dis && m.dis[j]));
      try { T.choose(i, R(en.length ? en : [0])); } catch (e) { errs.push(JSON.stringify(S.pend).slice(0, 120) + ': ' + e.message + ' ' + (e.stack.split('\n').slice(1, 3).join(' '))); T.S.pend = null; T.S.fight = null; } }
    return T.S && T.S.dead ? 'dead' : ''; };
  let steps = 0;
  while (steps++ < 30000) {
    if (answer() === 'dead') break; const S = T.S; if (S.dead || S.over) break;
    if (S.jail) { try { T.jailAct('wait'); } catch (e) {} continue; }
    const st = T.stage();
    try {
      if (st === 'baby') T.growUp();
      else if (st === 'child') { const P = T.P(); const all = P.kid._all.concat(P.kid[P.cls[S.c.cls].id] || []).filter(k => !k.need || T.meets(k.need)); T.kidAct(R(all).id); }
      else {
        if (S.ap <= 0) { T.endMonthNow(); continue; }
        const ppl = S.npcs.filter(n => n.alive && !n.hide && !n.res && T.npcAge(n) >= 6);
        const r = Math.random();
        if (ppl.length && r < .45) { const n = R(ppl); TK.talk(n.id); tot.talks++; }
        else if (ppl.length && r < .6) { const n = R(ppl); if (TK.canVisit(n)) T.hang(n.id); else T.endMonthNow(); }
        else if (ppl.length && r < .7) { const n = R(ppl); if (TK.canVisit(n)) T.visit(n.id); else T.endMonthNow(); }
        else { const P = T.P(); if (!S.c.car && Math.random() < .1) { const ok = P.car.filter(c => T.canCar(c).ok && !c.exam); if (ok.length) T.setCar(R(ok).id); }
          if (S.c.car && Math.random() < .6) T.work(); else T.endMonthNow(); }
      }
    } catch (e) { errs.push('act: ' + e.message + ' ' + (e.stack.split('\n').slice(1, 3).join(' '))); T.S.pend = null; T.S.fight = null; try { T.endMonthNow(); } catch (e2) {} }
  }
  const S = T.S;
  // 檢查 NPC 資料
  for (const n of S.npcs) { if (!n._t && n.alive) continue; if (n.mem && n.mem.length > 10) errs.push('mem>10 ' + n.n); if (n.tr && n.tr.length > 4) errs.push('tr>4'); if (n.tru < 0 || n.tru > 100) errs.push('tru range'); }
  const foes = S.npcs.filter(n => n.rel === '仇人').length, mems = S.npcs.reduce((a, n) => a + (n.mem || []).length, 0);
  const bad = S.log.filter(m => /\{[^{}]{1,4}\}|undefined|NaN/.test(m.t || '')).map(m => m.t.slice(0, 80));
  bad.slice(0, 5).forEach(b => errs.push('TEXT ' + b));
  console.log(`#${L} ${place} age ${T.age()} npcs ${S.npcs.length} foes ${foes} mems ${mems} trait ${S.c.tr.join(',')} save ${JSON.stringify(S).length} errs ${errs.length}`);
  errs.slice(0, 6).forEach(e => console.log('   ERR', e)); tot.errs += errs.length;
}
console.log('talk pends:', Object.entries(stats).sort((a, b) => b[1] - a[1]).map(x => x.join('×')).join(' '));
console.log('errors', tot.errs, 'talks', tot.talks);
