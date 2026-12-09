/* 人物個性與說話互動：邏輯（資料在 data/talk.js，設計見 notes/talk.md）
   引擎在最後呼叫 FS.talkMake(G)，G 帶進引擎的工具（引擎是一個區塊，外面看不到裡面的函式）。
   NPC 身上多出的欄位：
     tr 特質 2–3 個、vo 口吻、lk 喜好、ht 忌諱、kn 已知的喜好忌諱、tru 信任、mem 記憶（最多 10 筆 {t,k,w,o}）、
     wr 心事 {id, rv 已說出, h 你幫得如何, at 下文月份, done}、lnk 有往來的人、cold 鬧僵到哪個月、
     foe 結仇月份（rel 會變「仇人」，rel0 記原本的關係）、cow 被你壓住的月份、fl 調情得手次數、rvT 上次報復
   S.tq：之後會發生的事（謊話被拆穿、被告、吃醋）。S.c.tdr：說法累積次數（個性改變用），S.c.tdN：這輩子已改了幾次。 */
FS.talkMake = G => {
const T = FS.TALK;
const S_ = () => G.S;
const dl = (n, l, t) => { const a = []; if (l) a.push(`好感 ${l > 0 ? '+' : ''}${l}`); if (t) a.push(`信任 ${t > 0 ? '+' : ''}${t}`); if (a.length) G.sys(`${n.n}：${a.join('・')}`); };
const {pick, rnd, clamp} = G;
const now = () => G.T();
const ta = n => n.g === 'f' ? '她' : '他';
const cul = () => { const p = G.P(); return p.nat === 'japan' ? 'jp' : (p.nat === 'italy' || p.cul === 'west') ? 'west' : (p.nat === 'ottoman' || p.cul === 'ottoman') ? 'ot' : 'cn'; };
const FAMG = ['parent', 'sib', 'spouse', 'kid'];
const isFam = n => n.child || G.NOROM.includes(n.rel) || FAMG.includes(G.visGroup(n)) || ['配偶', '伴侶'].includes(n.rel);
const blood = n => n.child || G.NOROM.includes(n.rel) || ['parent', 'sib', 'kid'].includes(G.visGroup(n));
const nAge = n => G.npcAge(n);
const isFoe = n => n.rel === '仇人';
const isCold = n => n.cold && now() < n.cold;

function whenTxt(t) { const d = now() - t; return d < 6 ? '前些日子' : d < 12 ? '前幾個月' : d < 24 ? '去年' : `${Math.floor(d / 12)}年前`; }
function fill(t, n, ex) {
  if (typeof t === 'function') t = t(n);
  if (Array.isArray(t)) t = pick(t);
  t = String(t || ''); const W = T.CULW[cul()];
  t = t.replace(/\{([^{}]{1,4})\}/g, (m, k) => {
    if (ex && ex[k] !== undefined) return ex[k];
    if (k === 'n') return n ? n.n : '那人';
    if (k === 'ta') return n ? ta(n) : '他';
    if (k === '老子') return n && n.g === 'f' ? '老娘' : '老子';
    if (k === '錢') return G.curN();
    if (W[k] !== undefined) return Array.isArray(W[k]) ? pick(W[k]) : W[k];
    return m;
  });
  return t;
}
const quote = (n, key) => { const q = (T.Q[n.vo] || T.Q.rough)[key] || T.Q.rough[key]; return q ? `\n${n.n}：「${fill(q, n)}」` : ''; };

/* ---------- 個性生成 ---------- */
function voiceFor(n) {
  const a = nAge(n), role = (n.role || '') + (n.rel || '');
  if (a < 14) return 'kid';
  if (a >= 58) return 'elder';
  if (/僧|尼|道士|修士|神父|伊瑪目|苦行/.test(role) || (n.tr.includes('pious') && Math.random() < .5)) return 'rel';
  if (/兵|武|鏢|軍|侍/.test(role)) return 'sol';
  if (/商|掌櫃|老闆|生意|恩客|東家/.test(role) && Math.random() < .7) return 'mer';
  if (/書|塾|秀才|同窗|學生|師父|先生/.test(role) && Math.random() < .6) return 'lit';
  const w = n.g === 'f' ? {soft: 40, rough: 28, mer: 15, lit: 9, rel: 6, sol: 2} : {rough: 30, mer: 22, lit: 18, sol: 15, soft: 8, rel: 7};
  let x = Math.random() * 100; for (const k in w) { x -= w[k]; if (x <= 0) return k; } return 'rough';
}
function addTr(n, want) {
  const keys = Object.keys(FS.TR); let g = 0;
  while (n.tr.length < want && g++ < 100) { const k = pick(keys); if (!n.tr.includes(k) && !n.tr.includes(FS.TR[k].o) && !n.tr.some(t => FS.TR[t] && FS.TR[t].o === k)) n.tr.push(k); }
}
function likesFor(n) {
  const L = Object.keys(T.LIKE), H = Object.keys(T.HATE), lk = [], ht = [];
  if (n.tr.includes('pious') || n.vo === 'rel') lk.push('incense');
  if (n.vo === 'lit') lk.push(pick(['book', 'tea', 'a_learn']));
  if (n.vo === 'sol' || n.vo === 'rough') lk.push(pick(['wine', 'a_meal']));
  while (lk.length < 1 + rnd(2)) { const k = pick(L); if (!lk.includes(k)) lk.push(k); }
  if (n.tr.includes('hon')) ht.push('b_lie');
  else if (n.tr.includes('proud')) ht.push('b_mock');
  else if (n.tr.includes('steady')) ht.push('b_quarrel');
  else if (n.tr.includes('pious') || n.vo === 'rel') ht.push(cul() === 'ot' ? 'wine' : 'b_flirt');
  else { let g = 0; while (!ht.length && g++ < 20) { const k = pick(H); if (!lk.includes(k)) ht.push(k); } }
  n.lk = lk.slice(0, 2); n.ht = ht.filter(k => !n.lk.includes(k)).slice(0, 2);
}
function worryFor(n) {
  const x = {cul: cul(), age: nAge(n), vo: n.vo};
  const pool = T.WORRY.filter(w => { try { return w.when(n, x); } catch (e) { return false; } });
  return pool.length ? {id: pick(pool).id, rv: 0} : null;
}
function ensure(n) {
  if (!n || n._t) return n;
  n.tr = (n.tr || []).filter(t => FS.TR[t]);
  addTr(n, 2 + rnd(2));
  n.vo = n.vo || voiceFor(n);
  if (!n.lk) likesFor(n);
  n.kn = n.kn || [];
  if (n.tru === undefined) n.tru = isFam(n) ? 50 + rnd(15) : clamp(Math.round(25 + ((n.love || 30) - 30) / 2 + rnd(15)), 5, 90);
  n.mem = n.mem || [];
  if (n.wr === undefined) n.wr = nAge(n) >= 14 && !n.child && Math.random() < .45 ? worryFor(n) : null;
  n.lnk = n.lnk || [];
  n._t = 1;
  return n;
}
// 和身邊一兩個人有往來（傳話用）
function link(n) {
  const S = S_(); if (n.lnk.length || isFam(n)) return;
  const others = S.npcs.filter(x => x !== n && x.alive && !isFam(x) && !x.child);
  for (let i = 0; i < 2 && others.length; i++) { const o = others.splice(rnd(others.length), 1)[0]; ensure(o); if (!n.lnk.includes(o.id)) n.lnk.push(o.id); if (!o.lnk.includes(n.id)) o.lnk.push(n.id); }
}

/* ---------- 記憶 ---------- */
const eff = (n, m) => { const rate = m.w < 0 && n.tr.includes('grudge') ? .95 : n.tr.includes('cont') ? .75 : .85; return m.w * Math.pow(rate, (now() - m.t) / 12); };
const memSum = n => (n.mem || []).reduce((a, m) => a + eff(n, m), 0);
const memB = n => clamp(Math.round(memSum(n) / 10), -3, 3);
const worst = n => (n.mem || []).filter(m => m.w < 0).sort((a, b) => eff(n, a) - eff(n, b))[0];
function addMem(n, k, w, o, quiet) {
  ensure(n); const def = T.MEM[k] || {w: 0}; const m = {t: now(), k, w: w === undefined || w === null ? def.w : w}; if (o) m.o = o;
  n.mem.push(m);
  while (n.mem.length > 10) { let mi = 0; n.mem.forEach((x, i) => { if (Math.abs(eff(n, x)) < Math.abs(eff(n, n.mem[mi]))) mi = i; }); n.mem.splice(mi, 1); }
  if (quiet || k === 'heard' || Math.abs(m.w) < 6) return;
  // 傳話：家人和有往來的人會聽說
  const S = S_(); const fam = isFam(n) ? S.npcs.filter(x => x !== n && x.alive && isFam(x) && !x.child) : [];
  const ids = new Set(n.lnk.concat(fam.map(x => x.id)));
  for (const id of ids) { const x = S.npcs.find(y => y.id === id && y.alive); if (x && Math.random() < .6) addMem(x, 'heard', Math.round(m.w / 3), n.n, true); }
}
function recall(n, p) {
  const ms = (n.mem || []).filter(m => Math.abs(eff(n, m)) >= 3 && !(m.rc && now() - m.rc < 6));
  if (!ms.length || Math.random() > p) return false;
  const m = ms.sort((a, b) => Math.abs(eff(n, b)) - Math.abs(eff(n, a)))[0]; m.rc = now();
  const key = m.k === 'heard' ? (m.w > 0 ? 'heard1' : 'heard0') : m.k; const lines = T.RECALL[key]; if (!lines) return false;
  G.say(fill(lines, n, {when: whenTxt(m.t), o: m.o || '別人'}));
  return true;
}
const known = (n, k) => n.love >= 50 || n.kn.includes(k);

/* ---------- 人際頁 ---------- */
function info(n) {
  ensure(n); const out = [], esc = G.esc;
  if (n.love >= 30 || isFam(n)) out.push(n.tr.map(t => FS.TR[t].n).join('、') + `・說話${T.VOICE[n.vo] === '孩子' ? '還是孩子樣' : '像' + T.VOICE[n.vo]}`);
  const lk = n.lk.filter(k => known(n, k)).map(k => T.LIKE[k]), ht = n.ht.filter(k => known(n, k)).map(k => T.HATE[k]);
  if (lk.length) out.push(`喜歡${lk.join('、')}`); if (ht.length) out.push(`討厭${ht.join('、')}`);
  if (n.wr && n.wr.rv && !n.wr.done) out.push(`心事：${(T.WORRY.find(w => w.id === n.wr.id) || {}).n}${n.wr.h === undefined || n.wr.h === null ? '' : '（你已插手）'}`);
  out.push(`信任 ${n.tru}`);
  if (isCold(n)) out.push(`鬧僵了（還要 ${n.cold - now()} 個月）`);
  if (isFoe(n)) out.push(n.cow && now() - n.cow < 36 ? '仇人・被你壓住了' : '仇人');
  return esc(out.join('・'));
}
const canVisit = n => !isCold(n) && !isFoe(n);

/* ---------- 說話 ---------- */
function avail(n, k) {
  const S = S_(), kid = nAge(n) < 14, A = T.ACT[k];
  if (kid && !['praise', 'joke', 'confide', 'sorry', 'ask'].includes(k)) return false;
  if ((isCold(n) || isFoe(n)) && !['sorry', 'quarrel', 'mock', 'threat', 'lie'].includes(k)) return false;
  if (k === 'flirt') return G.stage() === 'adult' && nAge(n) >= 16 && !blood(n);
  if (k === 'ask') return !!(n.wr && !n.wr.done && n.wr.h == null && (n.wr.rv || n.love >= 40));
  if (k === 'lie') return G.has('dec') || G.skl('guile') >= 25;
  if (k === 'threat') return G.has('cruel') || Math.max(G.skl('fist'), G.skl('blade')) >= 30;
  if (k === 'sorry') return isCold(n) || isFoe(n) || !!worst(n);
  return !!A;
}
function bonus(n, k) {
  const A = T.ACT[k]; let b = 0;
  for (const t of n.tr) b += (A.tr || {})[t] || 0;
  if (A.hate && n.ht.includes(A.hate)) b -= 2;
  if (!['mock', 'threat'].includes(k)) b += n.love >= 60 ? 1 : n.love < 15 ? -1 : 0;
  if (['confide', 'ask', 'lie'].includes(k)) b += Math.round((n.tru - 40) / 20);
  if (['praise', 'joke', 'flirt', 'confide', 'sorry', 'ask', 'quarrel'].includes(k)) b += memB(n);
  if (k === 'lie') b -= Math.max(0, -memB(n));
  if (k === 'flirt') { if (G.has('rake')) b += 1; if (G.has('shy')) b -= 1; if (['配偶', '伴侶', '心儀對象'].includes(n.rel)) b += 3; if (Math.abs(nAge(n) - G.age()) > 15) b -= 2; if (n.vo === 'elder') b -= 2; }
  if (['praise', 'joke'].includes(k) && G.has('shy')) b -= 1;
  if (k === 'confide' && G.has('shy')) b += 1;
  if (nAge(n) < 14 && ['praise', 'joke'].includes(k)) b += 2;
  if ((isCold(n) || isFoe(n)) && !['threat', 'mock', 'quarrel'].includes(k)) b -= 2;
  return b;
}
function hint(n, k) {
  const A = T.ACT[k], out = [];
  if (A.a) out.push(G.chkHint({a: A.a, s: A.s, d: A.d}));
  if (A.hate && n.ht.includes(A.hate) && known(n, A.hate)) out.push(`${n.n}討厭${T.HATE[A.hate]}`);
  const tg = G.tgHint(A.tg); if (tg) out.push(tg);
  return out.join('・');
}
function talk(id) {
  const S = S_(); const n = S.npcs.find(x => x.id === id); if (!n || !G.canAct() || S.ap <= 0) return; G.closeP(); S.routine = null;
  G.act(() => { G.me(`找${n.rel === '仇人' ? '' : n.rel}${n.n}說說話。`); ensure(n); link(n); S.k.vis = n.id; recall(n, .45); inner(n); menu(n); });
}
function inner(n) {
  if (Math.random() > .6) return;
  const sit = isFoe(n) || isCold(n) ? 'f' : n.love >= 60 ? 'h' : 'a', S = S_(), c = [];
  for (const t of S.c.tr) { const I = T.INNER[t]; if (!I) continue; (I[sit] || (sit !== 'a' ? [] : I.a) || []).forEach(l => c.push(l)); if (sit !== 'a' && !I[sit] && I.a) I.a.forEach(l => c.push(l)); }
  if (c.length) G.sys(`（你心裡想：${fill(pick(c), n)}）`);
}
function menu(n) {
  const S = S_(); const opts = T.ORDER.filter(k => avail(n, k));
  const lab = k => k === 'ask' && n.wr && n.wr.rv ? `再談談${ta(n)}的心事` : k === 'quarrel' && worst(n) ? '把舊帳翻出來說清楚（爭吵）' : T.ACT[k].n;
  opts.push('bye');
  S.pend = {kind: 'talk', st: 'menu', id: n.id, o: opts};
  G.push({k: 'ev', t: fill(isFoe(n) ? '{n}冷冷地看著你，等你開口。' : isCold(n) ? '{n}別過臉去，不太想理你。' : '要跟{n}說些什麼？', n), ch: opts.map(k => k === 'bye' ? '隨便聊兩句就走' : lab(k)), sub: opts.map(k => k === 'bye' ? '' : (k === 'ask' && n.wr && n.wr.rv) ? '' : hint(n, k))});
}
const cnt = k => { const c = S_().c; c.tdr = c.tdr || {}; c.tdr[k] = (c.tdr[k] || 0) + 1; };
function effects(n, e, dice, text, tg) {
  if (!e) e = {};
  if (e.love) n.love = clamp(n.love + e.love, -100, 100);
  if (e.tru) n.tru = clamp(n.tru + e.tru, 0, 100);
  const fx = {}; if (e.s) fx.s = e.s; if (e.r) fx.r = e.r;
  const ts = G.tagStress(tg); if (ts) fx.s = (fx.s || 0) + ts;
  G.apply(fx);
  G.say(text, {fx: Object.keys(fx).length ? fx : null, dice});
  dl(n, e.love, e.tru);
}
function doAct(n, k) {
  const S = S_(), A = T.ACT[k];
  if (k === 'bye') { n.love = clamp(n.love + 1, -100, 100); G.say(fill(pick(['你們有一搭沒一搭地聊了一會兒。', '你和{n}聊了聊近況，沒什麼特別的。']), n), {fx: {s: -1}}); G.apply({s: -1}); return; }
  if (k === 'lie') return sub(n, 'lie', ['boast', 'borrow'], ['吹噓自己的本事和門路', '編個藉口向對方借錢'], ['', '錢拿到手，日後可能被拆穿']);
  if (k === 'threat') { const o = ['money'], l = [`逼${ta(n)}拿錢出來`]; if (isFoe(n)) { o.push('back'); l.push(`警告${ta(n)}別再找你麻煩`); } return sub(n, 'threat', o, l, o.map(() => G.chkHint({a: A.a, s: A.s, d: A.d}))); }
  if (k === 'ask' && n.wr && n.wr.rv) return worryCard(n);
  if (k === 'flirt' && !wants(n)) {
    const off = n.ht.includes('b_flirt') || n.tr.includes('pious') || n.tr.includes('proud');
    if (off) addMem(n, 'offend'); n.kn.push('b_flirt');
    effects(n, {love: off ? -5 : -2}, null, fill(T.NAR.flirtNo, n) + quote(n, 'flirt0'), A.tg); cnt('flirt'); return;
  }
  const b = bonus(n, k), r = G.roll(A.a, A.s, A.d, b);
  const res = r.crit === 1 && A.crit ? 'crit' : r.ok ? 'ok' : 'no', ok = res !== 'no';
  if (A.hate && n.ht.includes(A.hate) && !ok) n.kn.push(A.hate);
  let text = '';
  if (k === 'quarrel') { const w = worst(n); text = (w ? fill(T.NAR.qOld, n, {old: `${whenTxt(w.t)}${T.MEM[w.k] ? '「' + T.MEM[w.k].n + '」' : ''}`}) : fill(T.NAR.qStart, n)) + '\n'; }
  text += fill(T.NAR[k + (res === 'crit' && T.NAR[k + 'C'] ? 'C' : ok ? '1' : '0')], n) + quote(n, k + (ok ? '1' : '0'));
  let e = Object.assign({}, A[res] || A.ok);
  if (A.hate && n.ht.includes(A.hate) && !ok) e.love = (e.love || 0) - 3;
  effects(n, e, r.txt, text, A.tg);
  after(n, k, res);
}
function after(n, k, res) {
  const S = S_(), ok = res !== 'no';
  if (k === 'praise') { if (res === 'crit') addMem(n, 'praise'); if (ok) cnt('warm'); }
  if (k === 'joke' && ok) cnt('warm');
  if (k === 'confide') { if (ok) cnt('warm'); if (ok && (res === 'crit' || n.love >= 50)) addMem(n, 'confide');
    if (ok && (n.tr.includes('gen') || n.tr.includes('kind')) && S.c.w < 5 && Math.random() < .4) { const f = G.realFx({w: .3}); G.apply(f); G.say(fill('{n}硬是塞了一點錢給你：「拿著，先應應急。」', n), {fx: f}); addMem(n, 'help', 4, null, true); } }
  if (k === 'flirt') { cnt('flirt');
    if (ok) { n.fl = (n.fl || 0) + 1; if (n.love >= 40) addMem(n, 'flirt');
      if (n.fl >= 2 && n.love >= 45 && G.single() && !['心儀對象', '配偶', '伴侶', '婚約對象'].includes(n.rel) && !blood(n)) { n.rel0 = n.rel; n.rel = '心儀對象'; G.sys(`你和${n.n}之間，好像不只是朋友了。（${n.n}成了你的心儀對象）`); }
      jealous(n); }
    else if (res === 'no' && (n.ht.includes('b_flirt') || Math.random() < .3)) addMem(n, 'offend'); }
  if (k === 'mock') { cnt('quarrel');
    if (ok) { addMem(n, 'shame', n.tr.includes('proud') || n.tr.includes('grudge') ? -9 : -5); if (n.tr.includes('hot') && Math.random() < .4) { G.sys(`${n.n}被激怒了。`); return quarrelEnd(n); } }
    else if (n.tr.includes('hot') && ['sol', 'rough'].includes(n.vo) && Math.random() < .35) return fightNpc(n); }
  if (k === 'quarrel') { cnt('quarrel');
    if (res === 'crit') { const w = worst(n); if (w) n.mem.splice(n.mem.indexOf(w), 1); addMem(n, 'mend'); n.cold = 0; if (isFoe(n)) unfoe(n); }
    else if (!ok) { addMem(n, 'quarrel'); quarrelEnd(n); } }
  if (k === 'sorry') { cnt('sorry');
    if (ok) { const w = worst(n); if (w) { if (eff(n, w) > -9 || res === 'crit') n.mem.splice(n.mem.indexOf(w), 1); else w.w = Math.round(w.w / 2); } if (res === 'crit') addMem(n, 'mend'); n.cold = 0;
      if (isFoe(n) && memSum(n) > -6) unfoe(n); } }
  if (k === 'ask' && ok) { n.wr.rv = 1; worryCard(n); }
}
function quarrelEnd(n) {
  const fighty = n.tr.some(t => ['hot', 'cruel', 'brave'].includes(t)) && !['elder', 'kid', 'rel', 'soft'].includes(n.vo) && !['parent'].includes(G.visGroup(n));
  if (fighty && Math.random() < .45) return fightNpc(n);
  if (!isFam(n) && (n.tr.includes('grudge') || n.love < 10)) return foe(n);
  cold(n, isFam(n) ? 2 + rnd(3) : 3 + rnd(4));
}
function cold(n, mo) { n.cold = now() + mo; G.sys(`${n.n}跟你鬧僵了，這 ${mo} 個月不會理你。`); }
function foe(n) {
  if (isFam(n)) return cold(n, 8);
  if (isFoe(n)) return;
  n.rel0 = n.rel; n.rel = '仇人'; n.foe = now(); n.cold = 0; G.sys(`${n.n}和你結下了梁子。從今以後，要小心${ta(n)}。`);
}
function unfoe(n) { n.rel = n.rel0 && n.rel0 !== '仇人' ? n.rel0 : '舊識'; n.foe = 0; G.sys(`你和${n.n}之間的恩怨，總算化解了。`); }
function fightNpc(n) {
  const S = S_(); S.k.tk = n.id; G.sys(`${n.n}動手了！`);
  G.outcome({fight: {n: n.n, hp: 3, atk: n.vo === 'sol' ? 10 : 8, win: {t: `你把${n.n}按在地上，${ta(n)}終於服了軟。旁人圍了一圈看熱鬧。`, fx: {r: -1}, run: 'talkHitWin'}, lose: {t: `你被${n.n}打得鼻青臉腫。`, fx: {h: -8, s: 6}, run: 'talkHitLose'}, flee: {t: '你們被旁人拉開了。', run: 'talkHitLose'}}});
}
function sub(n, st, o, l, s) {
  const S = S_(); if (o.length === 1) return st === 'lie' ? doLie(n, o[0]) : doThreat(n, o[0]);
  S.pend = {kind: 'talk', st, id: n.id, o};
  G.push({k: 'ev', t: '你打算怎麼說？', ch: l, sub: s});
}
function doLie(n, which) {
  const S = S_(), A = T.ACT.lie; cnt('lie');
  const b = bonus(n, 'lie') + (n.vo === 'mer' || n.vo === 'elder' ? -1 : 0), r = G.roll(A.a, A.s, A.d, b);
  if (r.ok) {
    if (which === 'boast') { effects(n, {love: 2, tru: 3, r: r.crit === 1 ? 1 : 0}, r.txt, fill(T.NAR.boast1, n) + quote(n, 'lie1'), A.tg); if (Math.random() < .3) S.tq.push({k: 'expose', id: n.id, at: now() + 4 + rnd(10), ty: 'boast'}); }
    else { const f = G.realFx({w: .12}); G.apply(f); effects(n, {tru: -2}, r.txt, fill(T.NAR.borrow1, n) + quote(n, 'lie1'), A.tg); G.say('', {fx: f}); if (Math.random() < (G.has('dec') ? .4 : .55)) S.tq.push({k: 'expose', id: n.id, at: now() + 6 + rnd(12), ty: 'borrow', amt: f.w}); }
    return;
  }
  n.kn.push('b_lie'); addMem(n, 'lie');
  effects(n, {love: n.ht.includes('b_lie') ? -10 : -6, tru: -15}, r.txt, fill(T.NAR.lie0, n) + quote(n, 'lie0'), A.tg);
}
function doThreat(n, which) {
  const S = S_(), A = T.ACT.threat; cnt('threat');
  const b = bonus(n, 'threat') + (S.c.r >= 40 ? 1 : 0), r = G.roll(A.a, A.s, A.d, b);
  if (r.ok) {
    addMem(n, 'threat');
    if (which === 'money') { const f = G.realFx({w: .08}); G.apply(f); effects(n, {love: -10, tru: -10}, r.txt, fill(T.NAR.threat1, n) + quote(n, 'threat1'), A.tg); G.say('', {fx: f}); if (Math.random() < .3) S.tq.push({k: 'report', id: n.id, at: now() + 1 + rnd(4)}); if (n.tr.includes('grudge')) foe(n); }
    else { n.cow = now(); effects(n, {love: -4}, r.txt, fill(T.NAR.threat1, n) + quote(n, 'threat1'), A.tg); G.sys(`${n.n}被你壓住了，暫時不敢再找你麻煩。`); }
    return;
  }
  effects(n, {love: -8, tru: -10}, r.txt, fill(T.NAR.threat0, n) + quote(n, 'threat0'), A.tg); addMem(n, 'threat', -6);
  if (n.tr.includes('brave') || n.vo === 'sol') return fightNpc(n);
  G.resolve({chk: {a: 'int', s: 'law', d: 9}, ok: {t: fill(`${n.n}跑去{官府}告你恐嚇。你辯稱只是說說氣話，被訓斥了幾句就放回來了。`, n), fx: {r: -1}}, no: {t: fill(`${n.n}跑去{官府}告你恐嚇。你被判罰了一筆錢，還挨了板子。`, n), fx: {w: -.06, h: -8, r: -4}}});
}
function wants(n) {
  if (['配偶', '伴侶', '心儀對象', '婚約對象'].includes(n.rel)) return true;
  return G.attracted(n);
}
function jealous(n) {
  const S = S_(); const p = S.npcs.find(x => x.alive && x !== n && ['配偶', '伴侶', '心儀對象'].includes(x.rel));
  if (!p || Math.random() > (G.has('rake') ? .45 : .35)) return;
  S.tq.push({k: 'jeal', id: p.id, o: n.n, at: now() + 1 + rnd(3)});
}

/* ---------- 送禮（接手相處裡的「送一份禮」） ---------- */
function giftMenu(n) {
  const S = S_(), c = cul(), ks = Object.keys(T.GIFT);
  S.pend = {kind: 'talk', st: 'gift', id: n.id, o: ks};
  G.push({k: 'ev', t: fill('要送{n}什麼？', n), ch: ks.map(k => T.GIFT[k].n[c]), sub: ks.map(k => known(n, k) && n.lk.includes(k) ? `${n.n}喜歡${T.LIKE[k]}` : known(n, k) && n.ht.includes(k) ? `${n.n}討厭${T.HATE[k]}` : '花一筆錢')});
}
function doGift(n, k) {
  const S = S_(), cost = Math.max(.05, Math.round(S.c.w * .05 * 100) / 100), f = {w: -cost}; G.apply(f);
  const often = n.lastH !== undefined && now() - n.lastH < 3; n.lastH = now();
  const m = (often ? .3 : 1) * (n.love >= 80 ? .5 : 1), greed = n.tr.includes('greed'), nm = T.GIFT[k].n[cul()];
  let d, t;
  if (n.lk.includes(k)) { d = Math.round((greed ? 20 : 16) * m); t = pick([`你送了${nm}。{n}眼睛一亮：「你怎麼知道我最喜歡這個？」`, `{n}捧著${nm}看了又看，笑得合不攏嘴。`]); if (!n.kn.includes(k)) n.kn.push(k); addMem(n, 'gift', often ? 3 : 6, null, true); }
  else if (n.ht.includes(k)) { d = -3; t = pick([`你送了${nm}。{n}的笑容有點僵：「謝謝……你有心了。」`, `{n}收下${nm}，隨手擱在一邊。看來送錯了東西。`]); if (!n.kn.includes(k)) n.kn.push(k); }
  else { d = Math.round((greed ? 14 : 10) * m); t = pick([`你送了${nm}。{n}推辭了兩次，最後還是收下了。`, `禮不算重，但{n}看得出你用了心。`]); }
  n.love = clamp(n.love + d, -100, 100);
  G.say(fill(t, n) + (often ? `\n不過才剛送過，${ta(n)}有點不好意思。` : ''), {fx: f}); G.sys(`${n.n}：好感 ${d > 0 ? '+' : ''}${d}`);
}
function hangWrap(orig) {
  return o => {
    const S = S_(); const n = S.npcs.find(x => x.id === S.k.vis); if (!n) return orig(o); ensure(n);
    if (o.k === 'gift') { recall(n, .3); return giftMenu(n); }
    if (!['meal', 'out', 'learn'].includes(o.k)) return orig(o);
    recall(n, .3); orig(o);
    const key = 'a_' + o.k;
    if (n.lk.includes(key)) { n.love = clamp(n.love + 4, -100, 100); if (!n.kn.includes(key)) n.kn.push(key); G.sys(`${n.n}很喜歡${T.LIKE[key]}，看得出${ta(n)}特別開心。（好感 +4）`); }
  };
}

/* ---------- 心事 ---------- */
function wctx(n) {
  const S = S_();
  return {cul: cul(), age: nAge(n), vo: n.vo, guile: G.skl('guile'), med: G.skl('med'), law: G.skl('law'), love: n.love, wRich: S.c.w >= 20,
    canLove: G.stage() === 'adult' && G.single() && !blood(n) && nAge(n) >= 16 && Math.abs(nAge(n) - G.age()) <= 18 && G.attracted(n) && !['心儀對象', '配偶', '伴侶', '婚約對象'].includes(n.rel)};
}
function worryCard(n) {
  const S = S_(), w = T.WORRY.find(x => x.id === n.wr.id); if (!w) { n.wr = null; return; }
  const x = wctx(n), o = [], l = [], s = [];
  w.help.forEach((h, i) => { if (h.need && !h.need(x)) return; o.push(i); l.push(fill(h.l, n)); s.push(h.chk ? G.chkHint(h.chk) : h.fx ? '花一筆錢' : h.fight ? '要動手' : ''); });
  if (w.use && (!w.use.need || w.use.need(x))) { o.push('use'); l.push(fill(w.use.l, n)); s.push(['趁人之危', w.use.chk ? G.chkHint(w.use.chk) : ''].filter(Boolean).join('・')); }
  o.push('skip'); l.push('這事我幫不上忙'); s.push('');
  S.pend = {kind: 'talk', st: 'worry', id: n.id, o};
  G.push({k: 'ev', t: fill(`${n.n}嘆了口氣：${w.tell}`, n), ch: l, sub: s, tag: '心事'});
}
function doWorry(n, c) {
  const w = T.WORRY.find(x => x.id === n.wr.id);
  if (c === 'skip') { n.wr.h = 0; n.wr.at = now() + 4 + rnd(8); n.love = clamp(n.love - 1, -100, 100); G.say(fill('你說這事你也沒辦法。{n}點點頭：「我明白，說出來就好多了。」', n)); return; }
  const h = c === 'use' ? w.use : w.help[c];
  if (h.fx) { const f = G.realFx(h.fx); G.apply(f); G.say('', {fx: f}); }
  if (h.fight) { const S = S_(); S.k.twf = {id: n.id, c}; return G.outcome({fight: {n: h.fight.n, hp: h.fight.hp, atk: h.fight.atk, win: {t: '', run: 'talkWorryWin'}, lose: {t: '', run: 'talkWorryLose'}, flee: {t: '', run: 'talkWorryLose'}}}); }
  let res = h.ok, dice = null;
  if (h.chk) { const r = G.roll(h.chk.a, h.chk.s, h.chk.d, Math.round((n.tru - 40) / 25)); res = r.ok ? h.ok : h.no; dice = r.txt; }
  wres(n, res, dice, c === 'use');
}
function wres(n, res, dice, used) {
  G.outcome({t: fill(res.t, n), fx: res.fx, sk: res.sk}, {dice});
  if (res.love || res.tru) { n.love = clamp(n.love + (res.love || 0), -100, 100); n.tru = clamp(n.tru + (res.tru || 0), 0, 100); dl(n, res.love, res.tru); }
  if (res.mem) addMem(n, res.mem);
  if (res.heart) { n.love = Math.max(n.love, 55); G.checkHeart(n); }
  n.wr.h = res.h === undefined ? 0 : res.h; n.wr.at = now() + 4 + rnd(9);
  if (res.h === 1) cnt('help'); if (used) cnt('threat');
}
function followUp(n) {
  const w = T.WORRY.find(x => x.id === n.wr.id); n.wr.done = 1; if (!w) return false;
  let key = String(n.wr.h); let f = w.fu[key];
  if (key === '-2' && f && f.ex !== undefined && Math.random() > f.ex) f = w.fu['0'];
  if (!f) f = w.fu['0'] || w.fu['-1']; if (!f) return false;
  G.outcome({t: fill(f.t, n), fx: Object.assign({}, f.fx || {}, f.pay ? {w: f.pay} : {})}, {tag: '心事'});
  if (f.love || f.tru) { n.love = clamp(n.love + (f.love || 0), -100, 100); n.tru = clamp(n.tru + (f.tru || 0), 0, 100); }
  if (f.mem) addMem(n, f.mem);
  if (f.wed) n.wed = 1;
  if (f.gone || (n.wr.h === 1 && w.id === 'leave' && Math.random() < .5)) n.gone = 1;
  if (f.foe) foe(n);
  return true;
}

/* ---------- 仇人報復 ---------- */
function revCard(n) {
  const S = S_(), x = {vo: n.vo}, pool = T.REV.filter(r => r.who(n, x)), R = pool.length ? pick(pool) : T.REV[0];
  n.rvT = now(); const o = R.ch.map((c, i) => i);
  S.pend = {kind: 'talk', st: 'rev', id: n.id, r: R.id, o};
  G.push({k: 'ev', t: fill(R.t, n), ch: R.ch.map(c => fill(c.l, n)), sub: R.ch.map(c => [c.chk ? G.chkHint(c.chk) : c.fight ? '要動手' : c.fx ? '花一筆錢' : '', G.tgHint(c.tg)].filter(Boolean).join('・')), tag: '仇人'});
}
function doRev(n, rid, i) {
  const R = T.REV.find(r => r.id === rid), c = R.ch[i];
  if (c.tg) { const ts = G.tagStress(c.tg); if (ts) G.apply({s: ts}); }
  if (c.fx && !c.chk && !c.fight) { /* 花錢的選項 */ }
  if (c.fight) { const S = S_(); S.k.trf = {id: n.id, rid, i}; return G.outcome({fight: {n: fill(c.fight.n, n), hp: c.fight.hp, atk: c.fight.atk, win: {t: '', run: 'talkRevWin'}, lose: {t: '', run: 'talkRevLose'}, flee: {t: '你趁亂逃走了。', fx: {s: 4}}}}); }
  if (c.chk) { const r = G.roll(c.chk.a, c.chk.s, c.chk.d); const res = r.ok ? c.ok : c.no; if (!r.ok && res.fight) { const S = S_(); S.k.trf = {id: n.id, rid, i, sub: 1}; G.say(fill(res.t, n), {dice: r.txt}); return G.outcome({fight: {n: fill(res.fight.n, n), hp: res.fight.hp, atk: res.fight.atk, win: {t: '', run: 'talkRevWin'}, lose: {t: '', run: 'talkRevLose'}}}); } return rres(n, res, r.txt); }
  rres(n, Object.assign({}, c.ok, c.fx ? {fx: Object.assign({}, c.fx, c.ok.fx || {})} : {}));
}
function rres(n, res, dice) {
  G.outcome({t: fill(res.t, n), fx: res.fx}, {dice});
  if (res.love) n.love = clamp(n.love + res.love, -100, 100);
  const shrink = res.cool ? 1 - .5 * res.cool : res.sat ? .5 : 1;
  if (shrink < 1) n.mem.forEach(m => { if (m.w < 0) m.w = Math.round(m.w * shrink); });
  if (res.cow) n.cow = now();
  if (isFoe(n) && memSum(n) > -4) unfoe(n);
}

/* ---------- 陌生人 ---------- */
function strCard() {
  const S = S_(), c = cul(), pool = T.STR.filter(x => x.cul.includes(c)); if (!pool.length) return false;
  const tp = pick(pool), g = tp.g === 'any' ? (Math.random() < .5 ? 'm' : 'f') : tp.g;
  const scene = pick(T.SCENE[c].filter(s => !(c === 'ot' && s.includes('咖啡') && S.y < 1555)));
  const nm = G.npcName(g), age = tp.age[0] + rnd(tp.age[1] - tp.age[0] + 1);
  const sd = {tp: tp.id, g, age, n: nm.n, sur: nm.sur, tr: pick(Object.keys(FS.TR)), ori: G.rollOri()};
  S.c.strT = now();
  const o = ['chat', 'praise']; const l = ['上前搭話', '誇對方兩句'];
  if (G.stage() === 'adult' && age >= 16) { o.push('flirt'); l.push('調情'); }
  if (G.has('hot') || G.has('cruel') || S.c.s >= 60) { o.push('mock'); l.push('找碴，說兩句風涼話'); }
  o.push('pass'); l.push('看看就好，不去打擾');
  S.pend = {kind: 'talk', st: 'str', sd, o};
  G.push({k: 'ev', t: `${fill(scene)}${tp.d}。`, ch: l, sub: o.map(k => k === 'chat' ? G.chkHint({a: 'cha', s: 'talk', d: 8}) : k === 'praise' ? G.chkHint({a: 'cha', s: 'talk', d: 7}) : k === 'flirt' ? strRisk(tp) : k === 'mock' ? '可能惹上麻煩' : ''), tag: '街頭'});
  return true;
}
function strRisk(tp) {
  const c = cul();
  if (tp.cl === 'pro') return '要花點錢';
  if (tp.cl === 'resp' && tp.g === 'f') return c === 'cn' ? '良家婦女，風險極高' : c === 'ot' ? '街坊會告到法官那裡' : '對方家人可能找上門';
  if (tp.cl === 'elite') return '對方有隨從，小心';
  if (tp.cl === 'rel') return '冒犯修行人';
  return G.chkHint({a: 'cha', s: 'talk', d: 9});
}
function strNpc(sd, love, rel) {
  const S = S_(), tp = T.STR.find(x => x.id === sd.tp);
  const n = G.mkNpc({g: sd.g, n: sd.n, sur: sd.sur, bT: now() - sd.age * 12 - rnd(12), rel: rel || '舊識', love, role: tp.n});
  n.tr = [sd.tr]; n.ori = sd.ori; n.vo = tp.vo; n._t = 0; ensure(n); S.npcs.push(n); link(n);
  G.sys(`你認識了${tp.n}${n.n}。（在「人際」可以找到${ta(n)}）`);
  return n;
}
function doStr(sd, k) {
  const S = S_(), tp = T.STR.find(x => x.id === sd.tp), c = cul(), fake = {n: sd.n, g: sd.g, vo: tp.vo};
  if (k === 'pass') { G.say(pick(['你看了一會兒，轉身走了。', '你沒有上前，各走各的路。'])); return; }
  if (k === 'chat') { const r = G.roll('cha', 'talk', 8 + (tp.cl === 'elite' ? 2 : tp.cl === 'resp' && sd.g !== S.c.g ? 1 : 0), (G.has('soc') ? 1 : 0)); G.say(pick(T.STRT.open) + pick(r.ok ? T.STRT.chatOk : T.STRT.chatNo), {dice: r.txt}); if (r.ok) strNpc(sd, 26 + rnd(10)); return; }
  if (k === 'praise') { const r = G.roll('cha', 'talk', 7); G.say(pick(r.ok ? T.STRT.praiseOk : T.STRT.praiseNo) + (r.ok ? quote(fake, 'praise1') : ''), {dice: r.txt}); if (r.ok && Math.random() < .5) strNpc(sd, 22 + rnd(8)); return; }
  if (k === 'mock') { const r = G.roll('int', 'talk', 8); if (r.ok) { G.say(pick(T.STRT.mockOk), {dice: r.txt, fx: {s: -4}}); G.apply({s: -4}); return; } G.say(pick(T.STRT.mockNo), {dice: r.txt});
    if (['rough', 'elite'].includes(tp.cl) || tp.vo === 'sol') return G.outcome({fight: {n: tp.cl === 'elite' ? '對方的隨從' : tp.n, hp: 3, atk: tp.id === 'samurai' ? 11 : 9, win: {t: '你把對方打退了，可是旁人看你的眼神都變了。', fx: {r: -2}}, lose: {t: '你被打得滿地找牙。', fx: {h: -10, r: -2}}}});
    G.outcome({t: '旁人議論紛紛，說你無端欺負人。', fx: {r: -2}}); return; }
  if (k === 'flirt') return strFlirt(sd, tp, c, fake);
}
function strFlirt(sd, tp, c, fake) {
  const S = S_(), pf = S.c.g === 'f', att = sd.ori === 'bi' || (sd.ori === 'het' ? S.c.g !== sd.g : S.c.g === sd.g);
  cnt('flirt'); { const ts = G.tagStress('flirt'); if (ts) G.apply({s: ts}); }
  if (tp.cl === 'pro') { const f = G.realFx({w: -.02}); G.apply(f); G.say(pick(T.STRT.flirtPro), {fx: f}); if (Math.random() < .5) strNpc(sd, 30, '恩客'); if (pf && c !== 'jp' && Math.random() < .3) G.outcome({t: '這件事傳了出去，街坊都在議論你。', fx: {r: -4}}); return; }
  const b = (G.has('rake') ? 2 : 0) + (tp.cl === 'rel' ? -3 : 0) + (sd.tr === 'rake' ? 2 : sd.tr === 'pious' ? -2 : 0) - (Math.abs(sd.age - G.age()) > 15 ? 2 : 0) - (att ? 0 : 4);
  const r = G.roll('cha', 'talk', 9 + (tp.cl === 'elite' ? 1 : 0), b);
  if (r.ok) {
    G.say(pick(T.STRT.flirtOk) + quote(fake, 'flirt1'), {dice: r.txt});
    const n = strNpc(sd, 34 + rnd(8)); addMem(n, 'flirt', null, null, true); G.checkHeart(n); jealous(n);
    if ((c === 'cn' || c === 'ot') && tp.cl === 'resp' && Math.random() < .25) G.outcome({t: '可惜這一幕被街坊看見了，閒話傳得滿街都是。', fx: {r: -3}});
    else if (pf && (c === 'cn' || c === 'ot') && Math.random() < .3) G.outcome({t: '旁人對你指指點點，說女人家在街上跟男人眉來眼去，不成體統。', fx: {r: -4}});
    return;
  }
  G.say(pick(T.STRT.flirtNo) + quote(fake, 'flirt0'), {dice: r.txt, fx: {s: 3}}); G.apply({s: 3});
  return strFail(sd, tp, c, r, att);
}
function strFail(sd, tp, c, r, att) {
  const S = S_(), pf = S.c.g === 'f', x = Math.random(), qing = c === 'cn' && ['qing', 'taiping'].includes(G.eraOf());
  if (!att && sd.g === S.c.g && c === 'west' && sd.g === 'm' && Math.random() < .3) {
    const who = S.y <= 1502 ? '巡夜官（專管這類事的官署）' : '八人治安委員會';
    return G.outcome({t: `有人把這件事告到了${who}那裡。你被傳去問話，罰了一筆錢。`, fx: {w: -.06, r: -5, s: 6}});
  }
  if (tp.cl === 'rel') return G.outcome({t: '旁人看見你對修行人說輕薄話，紛紛指責你不知廉恥。', fx: {r: -4, s: 3}});
  if (tp.cl === 'elite') {
    if (tp.id === 'samurai') return G.outcome({fight: {n: '被冒犯的武士', hp: 3, atk: 11, win: {t: '你僥倖撐過了對方幾刀，趁亂逃進人群。從此在這一帶要低調些了。', fx: {r: -3, s: 8}}, lose: {t: '對方的刀背重重砸在你身上。你撿回一條命，算是對方手下留情。', fx: {h: -25, r: -4}}}});
    if (x < .5) return G.outcome({fight: {n: '對方的隨從', hp: 3, atk: 9, win: {t: '你推開了那幾個隨從，可是得罪了大戶人家，這事不會就這麼算了。', fx: {r: -3}}, lose: {t: '你被隨從推倒在地，臉上挨了好幾下。', fx: {h: -10, r: -3}}}});
    return G.outcome({t: '對方當眾把你數落了一頓，旁人哄堂大笑。', fx: {r: -3, s: 5}});
  }
  if (pf && sd.g === 'm' && (c === 'cn' || c === 'ot')) return G.outcome({t: '這件事很快傳回家裡，長輩把你狠狠數落了一頓，說你丟盡了家裡的臉。', fx: {r: -5, s: 5}});
  if (tp.cl === 'resp' && sd.g === 'f') {
    if (c === 'cn') {
      if (r.crit === -1 && qing) return suicide(sd);
      if (x < .45) return G.outcome({t: '對方又羞又怒地跑開了。路邊幾個閒人朝你指指點點。', fx: {r: -2}});
      if (x < .75) return G.outcome({fight: {n: '她的家人', hp: 3, atk: 9, win: {t: '你把追來的人打退了，可這下事情鬧大了，整條街都在議論。', fx: {r: -6}}, lose: {t: '你被打得鼻青臉腫，還被揪著衣領罵了半條街。', fx: {h: -12, r: -8}}}});
      return G.resolve({chk: {a: 'int', s: 'law', d: 10}, ok: {t: fill('對方家人把你扭送到{官府}。你一口咬定只是問路，被訓斥了一頓放了出來。'), fx: {r: -4, s: 5}}, no: {t: fill('對方家人把你扭送到{官府}，告你調戲婦女。你被當堂打了板子，還罰了錢賠罪。'), fx: {h: -15, w: -.08, r: -10, s: 10}}});
    }
    if (c === 'ot') {
      if (x < .4) return G.outcome({t: '婦人厲聲斥責，周圍的人都轉過頭來看你。', fx: {r: -2, s: 3}});
      const bad = S.c.r <= -20;
      return G.resolve({chk: {a: 'int', s: 'law', d: 10}, ok: {t: '街坊把你告到法官那裡。你辯稱是誤會，法官警告了幾句便讓你走了。', fx: {r: -4}}, no: {t: '街坊把你告到法官那裡。法官判你騷擾婦女，責打並罰款。' + (bad ? '\n街坊還聯名向法官陳情，說這一區不歡迎你這種人。' : ''), fx: {h: -10, w: -.06, r: bad ? -15 : -8, s: bad ? 12 : 6}}});
    }
    if (c === 'west') {
      if (x < .4) return G.outcome({t: '她的女伴狠狠瞪了你一眼，拉著她走了。', fx: {r: -1}});
      if (x < .75) return G.outcome({fight: {n: '她的兄弟們', hp: 3, atk: 9, win: {t: '你打退了來討說法的兄弟，可這家人的面子算是結下了，以後走路小心點。', fx: {r: -3}}, lose: {t: '她的兄弟把你揍了一頓，說這是為了家族的名譽。', fx: {h: -12, r: -3}}}});
      return G.outcome({t: '幾個年輕人在你家窗下敲鍋打盆、唱著編排你的歌謠，鬧了大半夜。', fx: {r: -4, s: 6}});
    }
    if (x < .5) return G.outcome({t: '姑娘紅著臉跑開了。你覺得有點丟臉。', fx: {s: 2}});
    if (x < .8) return G.resolve({chk: {a: 'cha', s: 'talk', d: 9}, ok: {t: '她家裡的男人出來理論，你賠了不是，對方總算沒再追究。', fx: {r: -1}}, no: {t: '她家裡的男人出來理論，話不投機，你被推出了門外。', fx: {r: -2, h: -4}}});
    return G.outcome({t: '這件事被編成了笑話，在町裡傳了好一陣子。', fx: {r: -2}});
  }
  if (tp.vo === 'sol' || tp.cl === 'rough') { if (x < .4) return G.outcome({fight: {n: tp.n, hp: 3, atk: 9, win: {t: '你們扭打了一陣，你佔了上風。', fx: {r: -1}}, lose: {t: '你挨了一頓揍。', fx: {h: -8}}}}); }
  return G.outcome({t: '', fx: {r: -1}});
}
function suicide(sd) {
  const S = S_();
  S.pend = {kind: 'talk', st: 'sui', sd, o: ['turn', 'flee', 'pay']};
  G.push({k: 'ev', t: fill(`幾天後傳來消息：那位婦人受不了街坊的閒話，懸樑自盡了。她的家人告到{官府}，說你調戲致人羞忿自盡。按律，這是要問絞罪的。`), ch: ['去{官府}投案'.replace('{官府}', T.CULW.cn.官府), '連夜逃走', '花錢求對方家屬私了'], sub: ['依律問罪', '名聲盡毀，從此被追緝', '要花一大筆錢，對方未必肯'], tag: '人命'});
}

/* ---------- 你的個性慢慢改變 ---------- */
function driftDue() {
  const S = S_(), c = S.c; if ((c.tdN || 0) >= 2 || !c.tdr) return null;
  for (const tr in T.DRIFT) { const d = T.DRIFT[tr]; if ((c.tdr[d.cnt] || 0) >= (d.cnt === 'warm' ? 10 : d.cnt === 'quarrel' ? 6 : 4) && !c.tr.includes(tr)) return tr; }
  return null;
}
function driftCard(tr) {
  const S = S_(); S.pend = {kind: 'talk', st: 'drift', tr, o: ['yes', 'no']};
  const op = FS.TR[tr].o;
  G.push({k: 'ev', t: T.DRIFT[tr].t, ch: ['就這樣吧，這就是我', '不行，得收斂一點'], sub: [`獲得特質「${FS.TR[tr].n}」${op && S.c.tr.includes(op) ? `，失去「${FS.TR[op].n}」` : ''}`, '壓力 +4'], tag: '個性'});
}
function doDrift(tr, yes) {
  const S = S_(), c = S.c, cn = T.DRIFT[tr].cnt; c.tdr[cn] = 0;
  if (!yes) { G.apply({s: 4}); G.say('你暗暗告訴自己，以後要注意。', {fx: {s: 4}}); return; }
  const op = FS.TR[tr].o; let gone = '';
  if (op && c.tr.includes(op)) { c.tr.splice(c.tr.indexOf(op), 1); gone = FS.TR[op].n; }
  else if (c.tr.filter(t => FS.TR[t]).length >= 4) { const i = c.tr.findIndex(t => FS.TR[t]); gone = FS.TR[c.tr[i]].n; c.tr.splice(i, 1); }
  c.tr.push(tr); c.tdN = (c.tdN || 0) + 1;
  G.sys(`你的個性變了：獲得「${FS.TR[tr].n}」${gone ? `，失去「${gone}」` : ''}。${FS.TR[tr].d}`);
}

/* ---------- 每月 ---------- */
function month() {
  const S = S_(); if (!S || S.trav || S.jail || G.stage() !== 'adult') return false;
  S.tq = S.tq || [];
  const ppl = S.npcs.filter(n => n.alive && !n.hide);
  ppl.forEach(ensure);
  for (const n of ppl) if (n.cold && now() >= n.cold) { n.cold = 0; if (!isFoe(n)) G.sys(`${n.n}的氣好像消了。`); }
  // 之後會發生的事
  const qi = S.tq.findIndex(q => q.at <= now());
  if (qi >= 0) { const q = S.tq.splice(qi, 1)[0], n = S.npcs.find(x => x.id === q.id && x.alive); if (n && queued(n, q)) return true; }
  // 心事的下文
  const fu = ppl.find(n => n.wr && n.wr.h !== undefined && n.wr.h !== null && !n.wr.done && n.wr.at <= now());
  if (fu && followUp(fu)) return true;
  // 仇人報復
  const foes = ppl.filter(n => isFoe(n) && !(n.cow && now() - n.cow < 36) && (n.rvT === undefined || now() - n.rvT >= 12) && !n.gone);
  if (foes.length && Math.random() < .06 * foes.length) { revCard(pick(foes)); return true; }
  // 有人心事重重
  const wr = ppl.filter(n => n.wr && !n.wr.rv && !n.wr.done && n.love >= 55 && !n.gone);
  if (wr.length && Math.random() < .025) { const n = pick(wr); S.pend = {kind: 'talk', st: 'wrv', id: n.id, o: ['ask', 'no']}; G.push({k: 'ev', t: fill('{n}最近總是心事重重，跟你說話時常常走神。', n), ch: ['找個機會問問', '別多管閒事'], sub: ['', ''], tag: '心事'}); return true; }
  // 個性改變
  const tr = driftDue(); if (tr) { driftCard(tr); return true; }
  // 街頭遇見陌生人
  if ((S.c.strT === undefined || now() - S.c.strT >= 8) && Math.random() < .05 && strCard()) return true;
  // 沒有心事的人，偶爾冒出新的心事
  for (const n of ppl) if ((!n.wr || (n.wr.done && now() - n.wr.at > 24)) && Math.random() < .008) n.wr = worryFor(n);
  return false;
}
function queued(n, q) {
  const S = S_();
  if (q.k === 'expose') {
    if (q.ty === 'boast') { S.pend = {kind: 'talk', st: 'exb', id: n.id, o: ['laugh', 'hold']}; G.push({k: 'ev', t: fill('{n}聽人說，你那天吹的牛全是假的。{ta}見了你，似笑非笑。', n), ch: ['一笑置之', '硬撐到底'], sub: ['', G.chkHint({a: 'cha', s: 'guile', d: 9})], tag: '謊言'}); return true; }
    S.pend = {kind: 'talk', st: 'exp', id: n.id, amt: q.amt, o: ['pay', 'deny', 'flip']};
    G.push({k: 'ev', t: fill('{n}找上門來，臉色鐵青：「我打聽過了，你那天說的全是假的。錢呢？」', n), ch: ['把錢還上，好好道歉', '死不認帳', '翻臉：「借了就是借了，你想怎樣？」'], sub: ['多還一點', G.chkHint({a: 'cha', s: 'guile', d: 10}), G.tgHint('quarrel')], tag: '謊言'}); return true;
  }
  if (q.k === 'report') { S.pend = {kind: 'talk', st: 'rep', id: n.id, o: ['pay', 'argue', 'scare']}; G.push({k: 'ev', t: fill('{官府}派人傳你去問話：{n}告你恐嚇勒索。', n), ch: ['認了，賠錢了事', '辯稱是誤會', `再去嚇唬${ta(n)}，逼${ta(n)}撤告`], sub: ['', G.chkHint({a: 'int', s: 'law', d: 9}), G.chkHint({a: 'str', s: 'fist', d: 10})], tag: '官司'}); return true; }
  if (q.k === 'jeal') { S.pend = {kind: 'talk', st: 'jeal', id: n.id, o: ['own', 'deny', 'hard'], who: q.o}; G.push({k: 'ev', t: fill(`{n}板著臉問你：「聽說你跟${q.o}眉來眼去的？」`, n), ch: ['老實認錯', '矢口否認', '理直氣壯：「說說話也不行？」'], sub: ['', G.chkHint({a: 'cha', s: 'guile', d: 9}), ''], tag: '吃醋'}); return true; }
  return false;
}

/* ---------- 選項 ---------- */
function pickOpt(pd, j) {
  const S = S_(), k = pd.o[j], n = pd.id !== undefined ? S.npcs.find(x => x.id === pd.id) : null;
  if (pd.id !== undefined && !n) return;
  if (n) ensure(n);
  switch (pd.st) {
    case 'menu': return doAct(n, k);
    case 'lie': return doLie(n, k);
    case 'threat': return doThreat(n, k);
    case 'gift': return doGift(n, k);
    case 'worry': return doWorry(n, k);
    case 'wrv': if (k === 'ask') { n.wr.rv = 1; G.say(fill(T.NAR.ask1, n) + quote(n, 'ask1')); return worryCard(n); } G.say('你沒有多問。'); return;
    case 'rev': return doRev(n, pd.r, k);
    case 'str': return doStr(pd.sd, k);
    case 'drift': return doDrift(pd.tr, k === 'yes');
    case 'sui':
      if (k === 'turn') return G.outcome({t: '你去{官府}投案。念你自首，免了死罪，判了杖刑和流放。等你拖著一身傷回來，家產賠去了大半，街坊見了你都繞道走。'.replace('{官府}', T.CULW.cn.官府), fx: {h: -25, w: -.5, r: -30, s: 20}});
      if (k === 'flee') return G.outcome({t: '你連夜逃出城去，躲了好幾個月才敢回來。官府的海捕文書還貼在城門口。', fx: {r: -40, s: 25}, heat: 40});
      if (Math.random() < .5) return G.outcome({t: '你託人送去一大筆錢。對方家裡哭了好幾天，最後收下了，撤了狀子。這件事，你一輩子都忘不了。', fx: {w: -.4, r: -15, s: 15}});
      return G.outcome({t: '對方家屬把你的錢扔了出來：「我們要的是公道！」案子照樣送到了堂上，你被判了杖刑，賠了錢。', fx: {w: -.4, h: -20, r: -25, s: 20}});
    case 'exb':
      if (k === 'laugh') { n.tru = clamp(n.tru - 8, 0, 100); return G.outcome({t: fill('你哈哈一笑：「吹吹牛嘛，當不得真。」{n}搖搖頭，也笑了。', n), fx: {r: -1}}); }
      { const r = G.roll('cha', 'guile', 9); if (r.ok) return G.outcome({t: fill('你又編了一套說法，{n}將信將疑，最後也不追究了。', n)}, {dice: r.txt}); addMem(n, 'lie', -6); n.tru = clamp(n.tru - 15, 0, 100); return G.outcome({t: fill('越描越黑。{n}看你的眼神，像在看一個笑話。', n), fx: {r: -2}}, {dice: r.txt}); }
    case 'exp':
      if (k === 'pay') { const a = Math.round((pd.amt || .5) * 1.2 * 100) / 100; addMem(n, 'lie', -5); n.love = clamp(n.love - 3, -100, 100); return G.outcome({t: fill('你把錢還上，還多給了一點，低聲下氣地賠了不是。{n}收下錢，嘆了口氣：「下不為例。」', n), fx: {wa: -a}}); }
      if (k === 'deny') { const r = G.roll('cha', 'guile', 10); if (r.ok) return G.outcome({t: fill('你一口咬定是誤會，說得有鼻子有眼。{n}將信將疑地走了。', n)}, {dice: r.txt}); addMem(n, 'lie'); n.love = clamp(n.love - 12, -100, 100); n.tru = clamp(n.tru - 20, 0, 100); G.say(fill('你的話漏洞百出。{n}氣得渾身發抖。', n), {dice: r.txt}); if (n.love < 10) foe(n); return; }
      addMem(n, 'betray'); n.love = clamp(n.love - 15, -100, 100); { const ts = G.tagStress('quarrel'); if (ts) G.apply({s: ts}); } G.say(fill('{n}指著你的鼻子罵了半天，最後摔門走了。', n)); return foe(n);
    case 'rep':
      if (k === 'pay') return G.outcome({t: '你認了，賠了一筆錢，還被訓斥了一頓。', fx: {w: -.1, r: -4}});
      if (k === 'argue') return G.resolve({chk: {a: 'int', s: 'law', d: 9}, ok: {t: '你說得條條有理，對方拿不出證據，案子不了了之。', fx: {r: -1}}, no: {t: '你被判恐嚇，挨了板子、罰了錢。', fx: {h: -10, w: -.08, r: -6}}});
      { const r = G.roll('str', 'fist', 10); if (r.ok) { n.cow = now(); addMem(n, 'threat'); return G.outcome({t: fill('{n}嚇得連夜撤了狀子。', n), fx: {r: -2}}, {dice: r.txt}); } return G.outcome({t: fill('{n}又跑去{官府}加告一狀。你被抓去打了一頓板子。', n), fx: {h: -15, w: -.06, r: -8}}, {dice: r.txt}); }
    case 'jeal':
      if (k === 'own') { addMem(n, 'cheat', -5); n.love = clamp(n.love - 5, -100, 100); n.tru = clamp(n.tru - 5, 0, 100); return G.outcome({t: fill('你老老實實認了錯。{n}沉默了很久，最後說：「沒有下次。」', n), fx: {s: 3}}); }
      if (k === 'deny') { const r = G.roll('cha', 'guile', 9, G.has('rake') ? 1 : 0); if (r.ok) { n.tru = clamp(n.tru - 3, 0, 100); return G.outcome({t: fill('你好說歹說，總算把{n}哄過去了。', n)}, {dice: r.txt}); } addMem(n, 'cheat'); n.love = clamp(n.love - 12, -100, 100); n.tru = clamp(n.tru - 20, 0, 100); return G.outcome({t: fill('你越解釋，{n}的臉色越難看。', n), fx: {s: 6}}, {dice: r.txt}); }
      addMem(n, 'cheat'); n.love = clamp(n.love - 10, -100, 100); G.outcome({t: fill('{n}氣得轉身就走，好幾天沒跟你說話。', n), fx: {s: -2}}); if (n.tr.includes('hot')) cold(n, 3); return;
  }
}

/* ---------- 交手結果 ---------- */
Object.assign(G.RUN, {
  talkHitWin() { const S = S_(), n = S.npcs.find(x => x.id === S.k.tk); if (!n) return; addMem(n, 'hit'); n.love = clamp(n.love - 8, -100, 100); n.cow = now(); if (!isFam(n)) foe(n); },
  talkHitLose() { const S = S_(), n = S.npcs.find(x => x.id === S.k.tk); if (!n) return; addMem(n, 'quarrel', -4, null, true); n.love = clamp(n.love - 3, -100, 100); if (!isFam(n) && n.tr.includes('grudge')) foe(n); else cold(n, 3); },
  talkWorryWin() { const S = S_(), k = S.k.twf || {}, n = S.npcs.find(x => x.id === k.id); if (!n || !n.wr) return; const w = T.WORRY.find(x => x.id === n.wr.id); if (w) wres(n, w.help[k.c].ok); },
  talkWorryLose() { const S = S_(), k = S.k.twf || {}, n = S.npcs.find(x => x.id === k.id); if (!n || !n.wr) return; const w = T.WORRY.find(x => x.id === n.wr.id); if (w) wres(n, w.help[k.c].no); },
  talkRevWin() { const S = S_(), k = S.k.trf || {}, n = S.npcs.find(x => x.id === k.id); if (!n) return; const c = T.REV.find(r => r.id === k.rid).ch[k.i]; rres(n, k.sub ? c.no.fok : c.ok); },
  talkRevLose() { const S = S_(), k = S.k.trf || {}, n = S.npcs.find(x => x.id === k.id); if (!n) return; const c = T.REV.find(r => r.id === k.rid).ch[k.i]; rres(n, k.sub ? c.no.fno : c.no); }
});
G.RUN.hang = hangWrap(G.RUN.hang);

function boot() { const S = S_(); if (S && S.npcs) { S.tq = S.tq || []; S.npcs.forEach(n => { if (n.alive) ensure(n); }); } }
return {ensure, info, canVisit, isFoe, isCold, talk, month, pick: pickOpt, recall: n => { ensure(n); return recall(n, .4); }, addMem, boot, _: {eff, memSum, worst, avail, bonus, wants, cul, fill, strCard, revCard, worryCard, driftDue, followUp, foe, unfoe}};
};
