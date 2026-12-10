/* 劇本系統：邏輯（劇本資料在 data/sc_*.js，設計見 notes/spec.md 4.12）
   劇本 = 一條有名有姓、有幕次、有結局的故事弧。同一時期可以有好幾條並行，玩家自己決定跟哪幾條。
   資料：
     FS.SCRIPTS[id] = {n 劇本名, place, from: [年, 月], to: [年, 月], end(S) 時間到了還沒收場時的「世界版本」結局 → {end, t?, set?}}
     FS.SCEV = [{id, sc, y, m, card, when?, late?, pri?}]   日期固定的劇本事件。pri 高的先，同級照日期；一個月最多出四件劇本的事（見 extra），
       其餘順延，順延超過 late 個月就作廢。人不在劇本的城市、條件不合，這一段就錯過。
     卡片和選項可以帶 run: 'sc'，參數放在 sc: {id, st, clue, end, mem, npc, die, news}
       st   'rum' 風聞 | 'in' 參與中
       clue 日誌上那一句模糊線索
       end  這條劇本的結局名（寫了就是已收場）
       mem  寫進本體記憶的條件（下一世的日誌會看到「前世記得」）
       npc  {key, n, sur, g, by 出生年, rel, love}：建立固定名字的劇本人物（已經有了就不再建）
       die  死因：這一世結束
       kill 劇本人物的 key：這個人死了（也會設旗標 sc_<key>_dead）
       then 接著執行一個引擎的具名效果（jail、goWanted 這類）
       flag 設旗標（和選項自己的 set 分開，不會互相蓋掉）
       go   把人帶到另一座城（例如隨駕到南京）；'home' 是回家（劇本在外地的段落結束後）
   劇本的 place 可以是一座城，也可以是陣列（跨城劇本）；日期事件以卡片自己的 place 為準。
   消息只在發生後三個月內、人在那座城時才顯示：之後才開始的人生不會一開局就收到舊聞。
   世界自己發生的事：FS.SCAUTO = [{id, place, at: [年, 月], run(S, 工具) → 傳聞文字}]，到了那個月一定執行（玩家在不在都一樣）。
   轉折點：FS.PIVOTS = [{id, at: [年, 月], keys: [旗標], need: 個數, win/lose: {set, news}}]
   存檔：S.sc[劇本id] = {st, clue, end, t}；S.pv[轉折點id] = 'win' | 'lose'。舊存檔讀進來時補上。
   本體記憶：localStorage 'zz-sc-meta' = {mem: {劇本id: [{t, who}]}}，跨存檔保留。 */
FS.SCRIPTS = FS.SCRIPTS || {};
FS.SCEV = FS.SCEV || [];
FS.PIVOTS = FS.PIVOTS || [];
FS.SCAUTO = FS.SCAUTO || [];
FS.scMake = G => {
  const META = 'zz-sc-meta';
  const S_ = () => G.S;
  const now = () => G.T();
  const tm = (y, m) => y * 12 + (m || 0);
  const sc = () => { const S = S_(); S.sc = S.sc || {}; S.pv = S.pv || {}; S.scev = S.scev || {}; return S.sc; };
  const who = () => { const c = S_().c; return `${c.n}@${c.bT}`; };
  function meta() { try { return JSON.parse(localStorage.getItem(META)) || {mem: {}}; } catch (e) { return {mem: {}}; } }
  function remember(id, t) {
    const M = meta(); M.mem = M.mem || {}; const L = M.mem[id] = M.mem[id] || [];
    if (!L.some(x => x.t === t)) { L.push({t, who: who()}); try { localStorage.setItem(META, JSON.stringify(M)); } catch (e) {} }
  }
  function mkNpc(o) {
    const S = S_(); S.k = S.k || {};
    if (o.key && S.k[o.key] !== undefined && S.npcs.some(n => n.id === S.k[o.key])) return;
    const n = G.mkNpc({n: o.n, sur: o.sur, g: o.g, bT: o.by * 12 + G.rnd(12), rel: o.rel || '朋友', love: o.love ?? 30, sc: o.key});
    S.npcs.push(n); if (o.key) S.k[o.key] = n.id;
  }
  // 劇本人物（用 key 找）
  const inP = (pl, at) => !pl || pl === at || (Array.isArray(pl) && pl.includes(at));
  const fresh = at => now() <= tm(at[0], at[1]) + 2;
  const npc = key => { const S = S_(); const id = (S.k || {})[key]; return S.npcs.find(n => n.id === id); };
  const alive = key => { const n = npc(key); return !!(n && n.alive); };
  function run(o) {
    const p = o.sc || {}; const A = sc(); const id = p.id;
    if (p.npc) [].concat(p.npc).forEach(mkNpc);
    if (p.flag) [].concat(p.flag).forEach(f => { if (S_().f[f] === undefined) S_().f[f] = now(); });
    if (id) {
      const r = A[id] = A[id] || {};
      if (p.st && !r.end && (p.st === 'in' || !r.st)) r.st = p.st;
      if (p.clue) r.clue = p.clue;
      if (p.end && !r.end) { r.end = p.end; r.st = 'end'; r.t = now(); S_().f['sc_' + id + '_end'] = now(); }
      if (p.mem) remember(id, p.mem);
      if (!r.t0) r.t0 = now();
    }
    if (p.kill) { const n = npc(p.kill); if (n) n.alive = false; S_().f['sc_' + p.kill + '_dead'] = now(); }
    if (p.then && G.RUN[p.then]) G.RUN[p.then](o);
    if (p.go && G.go) G.go(p.go);
    if (p.die) G.die(p.die);
  }
  // 每月：轉折點結算 → 時間到了還沒收場的劇本照世界版本收場 → 日期固定的劇本事件
  // 每月呼叫兩次：hi = true 在連續劇情之前（只處理 pri ≥ 2 的要緊事，順便結算轉折點、世界版本）；hi = false 在連續劇情之後（其餘的事）
  function month(hi) {
    const S = S_(); if (!S || !S.c) return false; sc();
    const t = now();
    if (hi === false) return dated(S, t, false);
    for (const v of FS.PIVOTS) {
      if (S.pv[v.id] || t < tm(v.at[0], v.at[1])) continue;
      const n = v.keys.filter(k => S.f[k] !== undefined).length, won = n >= v.need, r = won ? v.win : v.lose;
      S.pv[v.id] = won ? 'win' : 'lose';
      if (r.set) [].concat(r.set).forEach(f => S.f[f] = t);
      if (r.news && inP(v.place, S.place) && fresh(v.at) && G.stage() !== 'baby') G.sys(typeof r.news === 'function' ? r.news(S) : r.news);
    }
    for (const [id, D] of Object.entries(FS.SCRIPTS)) {
      const r = S.sc[id] || {};
      if (r.end || t < tm(D.to[0], D.to[1])) continue;
      const e = D.end(S, {npc, alive}) || {};
      if (e.set) [].concat(e.set).forEach(f => S.f[f] = t);
      S.sc[id] = Object.assign(r, {end: e.end || '世事自有它的走向', st: 'end', t, miss: !r.st || r.st === 'rum'});
      S.f['sc_' + id + '_end'] = t;
      if (e.t && inP(D.place, S.place) && fresh(D.to) && G.stage() !== 'baby') G.sys(e.t);
    }
    for (const a of FS.SCAUTO) {
      if (S.scev[a.id] || t < tm(a.at[0], a.at[1])) continue;
      S.scev[a.id] = t; const news = a.run(S, {npc, alive, kill: k => { const n = npc(k); if (n) n.alive = false; S.f['sc_' + k + '_dead'] = t; }});
      if (news && inP(a.place, S.place) && fresh(a.at) && G.stage() !== 'baby') G.sys(news);
    }
    return dated(S, t, true);
  }
  function dated(S, t, hi) {
    if (G.stage() !== 'adult' || S.trav || S.exp) return false;
    // 同一個月有好幾件到期：pri 高的先（轉折點相關的事），同級的照原定日期先後；其餘順延到下個月
    const due = FS.SCEV.filter(e => !S.scev[e.id] && t >= tm(e.y, e.m) && (hi === 'any' || ((e.pri || 1) >= 2) === hi)).sort((x, y) => (y.pri || 1) - (x.pri || 1) || tm(x.y, x.m) - tm(y.y, y.m));
    for (const e of due) {
      const D = FS.SCRIPTS[e.sc], pl = (G.CARD[e.card] || {}).place || (D && D.place); if (!inP(pl, S.place)) { S.scev[e.id] = t; continue; } /* 人不在那座城，這一段就錯過了 */
      if (D && (S.sc[e.sc] || {}).end) { S.scev[e.id] = t; continue; }
      if (e.late !== undefined && t > tm(e.y, e.m) + e.late) { S.scev[e.id] = t; continue; } /* 順延太久就作廢 */
      if (e.when && !G.meets(e.when)) { S.scev[e.id] = t; continue; }
      S.scev[e.id] = t; G.showCard(G.CARD[e.card]); return true;
    }
    return false;
  }
  // 月底：這個月已經出過一件劇本的事，還有別的劇本到期，就接著出（每月最多四件），免得好幾條劇本擠在同一段時間時互相擠掉
  // 順序：要緊的日期事件（pri ≥ 2）→ 已經接上的連續劇情 → 其他日期事件。連續劇情排在一般日期事件前面，免得前一幕一直被擠到後面、趕不上下一個期限。
  function extra() {
    const S = S_(); if (!S || !S.c || S.dead || G.stage() !== 'adult' || S.trav || S.exp) return false;
    const t = now(); if (!S.scm || S.scm.t !== t) S.scm = {t, n: 0};
    if (S.scm.n >= 3) return false;
    if (dated(S, t, true)) { S.scm.n++; return true; }
    if (chain(S, t)) { S.scm.n++; return true; }
    if (dated(S, t, false)) { S.scm.n++; return true; }
    return false;
  }
  function chain(S, t) {
    const i = S.q.findIndex(q => q.at <= t && q.id && G.CARD[q.id] && G.CARD[q.id].scr);
    if (i >= 0) { const q = S.q.splice(i, 1)[0], c = G.CARD[q.id]; if (!inP(c.place, S.place)) { S.q.push({id: q.id, at: t + 3}); return false; } if (!c.when || G.meets(c.when)) { G.showCard(c); return true; } }
    return false;
  }
  const ST = {rum: '風聞', in: '參與中', end: '已收場'};
  function panel() {
    const S = S_(), A = sc(), esc = G.esc;
    let h = `<h2>日誌</h2><p class="sub">你捲進或聽說過的事。線索只是傳聞，要自己去查；沒趕上的事，世界會照它自己的樣子走下去。</p>`;
    const rows = Object.entries(FS.SCRIPTS).filter(([id]) => A[id] && A[id].st && !A[id].miss);
    const act = rows.filter(([id]) => A[id].st !== 'end'), done = rows.filter(([id]) => A[id].st === 'end');
    const card = ([id, D]) => { const r = A[id]; const nm = r.st === 'rum' ? '風聞' : D.n; return `<div class="it ${r.st === 'in' ? 'cur' : ''}"><b>${esc(nm)}</b><small>${ST[r.st]}${r.end ? `・${esc(r.end)}` : ''}${r.clue && r.st !== 'end' ? `<br>${esc(r.clue)}` : ''}</small></div>`; };
    h += act.length ? `<h3>正在發生</h3><div class="grid">${act.map(card).join('')}</div>` : `<p class="sub">眼下沒有捲進什麼事。</p>`;
    if (done.length) h += `<h3>已經過去的事</h3><div class="grid">${done.map(card).join('')}</div>`;
    const pv = FS.PIVOTS.filter(v => S.pv[v.id]);
    if (pv.length) h += `<h3>天下大勢</h3><div class="grid">${pv.map(v => `<div class="it"><b>${esc(v.n)}</b><small>${esc(S.pv[v.id] === 'win' ? v.winN : v.loseN)}</small></div>`).join('')}</div>`;
    const M = meta().mem || {}, me = who();
    const mem = Object.entries(M).map(([id, L]) => [id, L.filter(x => x.who !== me)]).filter(([id, L]) => L.length && FS.SCRIPTS[id]);
    if (mem.length) h += `<h3>前世記得</h3><p class="sub">上一世查到的事，這一世還隱約記得。</p><div class="grid">${mem.map(([id, L]) => `<div class="it"><b>${esc(FS.SCRIPTS[id].n)}</b><small>${L.map(x => esc(x.t)).join('<br>')}</small></div>`).join('')}</div>`;
    return h;
  }
  const badge = () => { const A = sc(); return Object.keys(A).filter(id => A[id].st === 'in').length; };
  return {run, month, extra, panel, npc, alive, badge, meta};
};
