// 身分標籤：名妓不會被一般說親，換成贖身；出家人換成勸還俗；宦官收養子；樂戶不能直接應考
const load = require('./env'); const path = require('path'); const dir = process.env.DIR || path.join(__dirname, '..');
const ctx = load(dir); const FS = ctx.FS, T = FS._t;
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  ✗ ' + m); } else console.log('  ✓ ' + m); };
function life(place, g, car) {
  const NG = T.NG; NG.place = place; NG.g = g; NG.bm = 0; NG.bd = 1; NG.fant = 2; T.rollFate(); NG.picks = NG.offer.slice(0, 3); T.startGame();
  const S = T.S; S.c.bT -= 18 * 12; S.c.car = car; S.c.rank = 0; S.c.w = 100; S.log = []; S.pend = null; S.q = [];
  return S;
}
const lastEv = S => S.log.filter(m => m.ch).pop();
// 1. 名妓
let S = life('suzhou', 'f', 'courtesan');
ok(T.idWed() === 'chang', '名妓的身分是樂籍');
ok(!FS.cards.filter(c => c.marry).some(c => T.eligible(c)), '名妓不會抽到一般的說親卡');
T.BUILT.idwed({}); let m = lastEv(S); ok(m && /贖身/.test(m.t), '說親換成贖身納妾：' + (m && m.t.slice(0, 30)));
T.choose(S.log.indexOf(m), 0); ok(!S.c.car && !S.c.tags.chang && S.npcs.some(n => n.rel === '配偶' && n.concub), '答應以後脫籍、離開青樓、成了偏房');
// 2. 和尚
S = life('quanzhou', 'm', 'monk'); T.BUILT.idwed({}); m = lastEv(S); ok(m && /還俗/.test(m.t), '出家人換成家人勸還俗');
T.choose(S.log.indexOf(m), 0); ok(!S.c.car, '還俗以後離開出家');
// 3. 宦官
S = life('beijing', 'm', 'eunuch'); S.c.bT -= 12 * 12; T.BUILT.idwed({}); m = lastEv(S); ok(m && /過繼|收個孩子/.test(m.t), '宦官換成收養子');
T.choose(S.log.indexOf(m), 0); ok(S.npcs.some(n => n.rel === '養子' && n.child), '收了養子，可以當繼承人');
// 4. 戲子應考
S = life('suzhou', 'm', 'actor'); T.endMonthNow(); T.S.c.car = 'exam'; ok(T.idExamBlock(), '唱過戲（樂籍）就不能直接應考');
T.idMao(); m = lastEv(S); ok(m && /冒籍/.test(m.ch.join()), '可以選冒籍');
T.choose(S.log.indexOf(m), 0); ok(S.c.mao && !T.idExamBlock(), '冒籍以後能進考場');
// 5. 脫籍
S = life('suzhou', 'm', 'runner'); T.idTags(); S.c.car = null; S.c.w = 50; T.BUILT.idfree({t: 'jian', cost: 15}); m = lastEv(S); T.choose(S.log.indexOf(m), 0);
ok(!S.c.tags.jian && !T.idExamBlock(), '衙役脫籍以後可以應考');
console.log(bad ? `身分測試：${bad} 項失敗` : '身分測試全部通過'); process.exitCode = bad ? 1 : 0;
