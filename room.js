/* ========== 小房間：時代之外屬於玩家本人的房間 ==========
   資料存在這台裝置的 localStorage（'zz-room-v1'），和遊戲存檔分開，開新人生也不會清掉。
   每一輩子結束時挑三件遺物帶回來；擺上陳列架的遺物，會給之後每一個新角色（開新局或繼承）一點起始加成。
   擺設依活過的城市解鎖。資料定義在 data/room.js（FS.ROOM）。 */
FS.roomMake = G => {
  const {sys, push, esc, clamp, careerOf, age, fmtW, E, afterDeath} = G;
  const RKEY = 'zz-room-v1', D = () => FS.ROOM;
  let R = null;
  const blank = () => ({v: 1, nid: 1, lives: [], relics: [], shelf: [], decor: {wall: 'w0', desk: 'd0', floor: 'f0', window: 'n0', corner: 'c0'}, cities: {}});
  function get() {
    if (R) return R;
    try { R = JSON.parse(localStorage.getItem(RKEY)); } catch (e) { R = null; }
    if (!R || R.v !== 1) R = blank();
    return R;
  }
  function put() { try { localStorage.setItem(RKEY, JSON.stringify(R)); } catch (e) {} }

  /* ---------- 加成 ---------- */
  const effTxt = e => {
    const out = [];
    for (const k in e.a || {}) out.push(`${FS.A[k]} +${e.a[k]}`);
    for (const k in e.sk || {}) out.push(`${FS.SK[k][0]} +${e.sk[k]}`);
    if (e.r) out.push(`名聲 +${e.r}`);
    if (e.wp) out.push(`起始家產 +${e.wp}%`);
    return out.join('、');
  };
  function total() {
    const r = get(), C = D().cap, t = {a: {}, sk: {}, r: 0, wp: 0};
    for (const id of r.shelf) {
      const x = r.relics.find(q => q.id === id); if (!x) continue; const e = x.eff || {};
      for (const k in e.a || {}) t.a[k] = Math.min(C.a, (t.a[k] || 0) + e.a[k]);
      for (const k in e.sk || {}) t.sk[k] = Math.min(C.sk, (t.sk[k] || 0) + e.sk[k]);
      t.r = Math.min(C.r, t.r + (e.r || 0)); t.wp = Math.min(C.wp, t.wp + (e.wp || 0));
    }
    return t;
  }
  // 新角色誕生（開新局、繼承）時呼叫
  function applyStart() {
    const t = total(), c = G.S.c, txt = effTxt(t); if (!txt) return;
    for (const k in t.a) c.a[k] = clamp(c.a[k] + t.a[k], 1, 100);
    for (const k in t.sk) c.sk[k] = (c.sk[k] || 0) + t.sk[k];
    if (t.r) c.r = (c.r || 0) + t.r;
    if (t.wp) c.w = Math.round(c.w * (1 + t.wp / 100) * 100) / 100;
    sys(`小房間裡的遺物護著你：${txt}。`);
  }

  /* ---------- 死亡時挑遺物 ---------- */
  function citiesOf() {
    const set = new Set([G.S.home, G.S.place].filter(Boolean));
    for (const k in G.S.f) if (k.startsWith('been_')) set.add(k.slice(5));
    return [...set].filter(k => FS.places[k]);
  }
  function cands() {
    const c = G.S.c, out = [], seen = new Set();
    const add = (key, n, d, eff) => { if (seen.has(key) || !effTxt(eff)) return; seen.add(key); out.push({key, n, d, eff}); };
    // 行囊裡的東西
    for (const id in G.S.bag) {
      const it = FS.IT[id]; if (!it || it.k === 'c') continue;
      let eff = null;
      if (it.k === 'b' && it.sk) eff = {sk: {[it.sk]: 5}};
      else if (it.k === 'q') eff = {a: {luk: 2}};
      else if (it.eq && Object.keys(it.eq).length) { const [k, v] = Object.entries(it.eq)[0]; eff = FS.A[k] ? {a: {[k]: it.k === 'h' ? 3 : 2}} : {sk: {[k]: it.k === 'h' ? 6 : 4}}; }
      if (it.k === 'h' && get().relics.some(q => q.n === it.n)) continue; // 同一件傳家寶不重複帶回
      if (eff) add('it_' + id, it.n, it.k === 'h' ? '傳家寶' : it.k === 'q' ? '奇物' : '隨身的東西', eff);
    }
    // 職業
    const car = careerOf();
    if (car && car.k) add('car', `做${car.r[c.rank]}時用的${D().carKeep[car.k] || '行頭'}`, `一輩子做${car.n}`, {sk: {[car.k]: 6}});
    // 科舉
    if (c.examRank) add('exam', ['', '秀才的襴衫', '鄉試的捷報', '進士題名錄'][c.examRank], '科場功名', {a: {int: c.examRank}, sk: {read: 2 * c.examRank}});
    // 作品
    for (const m of (G.S.made || []).slice(-2)) add('made_' + m.n, `親手做的「${m.n}」`, `${m.kind}，${m.q}`, {a: {cre: 2}});
    // 志向
    for (const k of c.aimDone || []) add('aim_' + k, `志向「${FS.AIM[k].n}」的見證`, '這輩子說到做到', {a: {wil: 2}});
    // 外號
    if (c.nick) add('nick', `「${c.nick}」這個名號`, '人們這樣叫過你', {r: 4});
    // 家產
    const w = E.worth(); if (w >= 200) add('worth', w >= 1000 ? '一匣地契和帳冊' : '一紙地契', `留下家產約 ${fmtW(w)}`, {wp: w >= 1000 ? 15 : 8});
    // 組織
    if (G.S.my) add('org', `「${G.S.my.n}」的印信`, '你一手創立的組織', {sk: {lead: 5}});
    // 伴侶
    for (const n of G.S.npcs.filter(x => ['配偶', '伴侶'].includes(x.rel)).slice(0, 2)) add('love_' + n.id, `${n.n}的信物`, n.rel, {a: {cha: 2}});
    // 活過的城市
    for (const k of citiesOf()) { const K = D().keep[k]; if (K) add('city_' + k, K.n, `${FS.places[k].n}的回憶`, K.eff); }
    // 最後總有一張畫像
    add('portrait', `${c.n}的畫像`, '留給後人看的樣子', {a: {luk: 1}});
    return out;
  }
  function atDeath(cause) {
    const r = get(), c = G.S.c, car = careerOf(), cities = citiesOf();
    for (const k of cities) r.cities[k] = (r.cities[k] || 0) + 1;
    const life = {i: r.lives.length + 1, n: c.n, nick: c.nick || '', g: c.g, y0: Math.floor(c.bT / 12), y1: G.S.y, age: age(), gen: G.S.gen, place: G.S.home || G.S.place, cities, job: car ? car.r[c.rank] : '', cause: cause || '', relics: []};
    r.lives.push(life); put();
    const list = cands(); if (!list.length) return false;
    G.S.pend = {built: 'relic', list, picked: [], life: life.i};
    ask();
    return true;
  }
  function ask() {
    const pd = G.S.pend, left = pd.list.filter(x => !pd.picked.includes(x.key)), n = pd.picked.length;
    push({k: 'ev', cls: 'lore', t: n === 0 ? '燈要熄之前，你可以帶三件東西回小房間。它們會一直陪著你，不管下一輩子生在哪裡。' : `還可以再帶 ${3 - n} 件。`, ch: left.map(x => x.n), sub: left.map(x => `${x.d}・${effTxt(x.eff)}`)});
    pd.left = left.map(x => x.key);
  }
  function pick(pd, j) {
    const r = get(), x = pd.list.find(q => q.key === pd.left[j]); if (!x) return afterDeath();
    const life = r.lives.find(l => l.i === pd.life);
    const rel = {id: 'r' + r.nid++, n: x.n, d: x.d, eff: x.eff, life: pd.life, who: life ? life.n : '', y: G.S.y, city: G.S.home || G.S.place};
    r.relics.push(rel); if (life) life.relics.push(rel.n);
    if (r.shelf.length < D().shelf(r.lives.length)) r.shelf.push(rel.id);
    // 箱子滿了就丟掉最舊、沒在架上的
    while (r.relics.length > D().keepMax) { const i = r.relics.findIndex(q => !r.shelf.includes(q.id)); if (i < 0) break; r.relics.splice(i, 1); }
    put();
    pd.picked.push(x.key);
    if (pd.picked.length < 3 && pd.list.length > pd.picked.length) { G.S.pend = pd; ask(); return; }
    sys(`帶回小房間的東西：${pd.picked.map(k => pd.list.find(q => q.key === k).n).join('、')}。可以在「史冊」走進小房間看看。`);
    afterDeath();
  }

  /* ---------- 畫面 ---------- */
  function unlocked(id) { const x = D().decor[id]; return x && (!x.city || get().cities[x.city]); }
  function describeRoom() {
    const r = get(), sl = Object.keys(D().slots);
    return sl.map(s => (D().decor[r.decor[s]] || D().decor[{wall: 'w0', desk: 'd0', floor: 'f0', window: 'n0', corner: 'c0'}[s]]).t).join('');
  }
  function html() {
    const r = get(), cap = D().shelf(r.lives.length), t = effTxt(total());
    const onShelf = r.shelf.map(id => r.relics.find(q => q.id === id)).filter(Boolean), inBox = r.relics.filter(q => !r.shelf.includes(q.id)).reverse();
    const relicCard = (q, on) => `<div class="it ${on ? 'cur' : ''}"><b>${esc(q.n)}</b><small>${esc(q.who)}・${esc(q.d)}・${q.y} 年<br>${esc(effTxt(q.eff))}</small><button class="pb alt" data-rm="${on ? 'off' : 'on'}:${q.id}" ${!on && onShelf.length >= cap ? 'disabled' : ''}>${on ? '收進箱子' : '擺上陳列架'}</button></div>`;
    let h = '<button class="close" data-rx aria-label="關閉">×</button><h2>小房間</h2>';
    h += `<p class="sub">時代之外的一間小房間，只屬於你自己。每過完一輩子，你會帶三件東西回來。</p>`;
    h += `<div class="look" style="border:1px solid var(--line);border-radius:8px;padding:10px 12px;background:var(--bg)">${esc(describeRoom())}${onShelf.length ? `靠牆的架子上擺著${esc(onShelf.map(q => q.n).join('、'))}。` : '靠牆有一座空架子。'}</div>`;
    h += `<h3>陳列架 ${onShelf.length}/${cap}</h3><p class="sub">${t ? `擺在架上的遺物，讓之後每個新角色一出生就有：${esc(t)}。` : '擺上架的遺物，會讓之後每個新角色一出生就有一點加成。'}每過三輩子，架子多一格。</p>`;
    h += onShelf.length ? `<div class="grid">${onShelf.map(q => relicCard(q, 1)).join('')}</div>` : '<p class="sub">還是空的。過完一輩子，就能帶東西回來。</p>';
    if (inBox.length) h += `<h3>箱子裡</h3>${onShelf.length >= cap ? '<p class="sub">架子擺滿了，想換的話先從架上收一件下來。</p>' : ''}<div class="grid">${inBox.map(q => relicCard(q, 0)).join('')}</div>`;
    h += '<h3>擺設</h3><p class="sub">在一座城市活過，就能把那裡的東西搬進來。</p>';
    for (const [s, sn] of Object.entries(D().slots)) {
      const opts = Object.entries(D().decor).filter(([, x]) => x.slot === s);
      h += `<p class="sub" style="margin:8px 0 4px"><b>${sn}</b></p><div class="grid">${opts.map(([id, x]) => { const ok = unlocked(id), cur = r.decor[s] === id; return `<div class="it ${cur ? 'cur' : ok ? '' : 'lock'}"><b>${esc(x.n)}</b><small>${ok ? esc(x.t) : `在${esc(FS.places[x.city].n)}活過才會解鎖`}</small>${ok && !cur ? `<button class="pb alt" data-rd="${s}:${id}">換上</button>` : ''}</div>`; }).join('')}</div>`;
    }
    h += `<h3>生平錄 ${r.lives.length} 輩子</h3>`;
    h += r.lives.length ? `<div class="grid">${r.lives.slice().reverse().map(l => `<div class="it"><b>第 ${l.i} 世・${esc(l.nick ? `「${l.nick}」` : '')}${esc(l.n)}</b><small>${l.y0}–${l.y1}，享年 ${l.age}・${esc((FS.places[l.place] || {n: ''}).n)}<br>${esc(l.job || '無固定營生')}${l.cause ? '・' + esc(l.cause) : ''}${l.relics.length ? `<br>帶回：${esc(l.relics.join('、'))}` : ''}</small></div>`).join('')}</div>` : '<p class="sub">還沒有過完任何一輩子。</p>';
    h += `<p style="margin-top:16px"><button class="pb alt" data-rclear>清空小房間</button></p>`;
    return h;
  }
  function el() {
    let o = document.getElementById('room');
    if (!o) {
      const st = document.createElement('style');
      st.textContent = '.roomov{position:fixed;inset:0;background:rgba(15,10,5,.5);display:none;align-items:flex-end;justify-content:center;z-index:30}.roomov.on{display:flex}';
      document.head.appendChild(st);
      o = document.createElement('div'); o.id = 'room'; o.className = 'roomov'; o.innerHTML = '<div class="pane" id="roompane" role="dialog" aria-label="小房間"></div>';
      document.body.appendChild(o);
      o.addEventListener('click', onClick);
    }
    return o;
  }
  function open() { const o = el(); document.getElementById('roompane').innerHTML = html(); o.classList.add('on'); }
  function close() { const o = document.getElementById('room'); if (o) o.classList.remove('on'); }
  function onClick(e) {
    const t = e.target; if (t.id === 'room' || t.closest('[data-rx]')) return close();
    const b = t.closest('button'); if (!b || b.disabled) return; const d = b.dataset, r = get();
    if (d.rm) { const [how, id] = d.rm.split(':'); if (how === 'off') r.shelf = r.shelf.filter(x => x !== id); else if (r.shelf.length < D().shelf(r.lives.length) && !r.shelf.includes(id)) r.shelf.push(id); }
    else if (d.rd) { const [s, id] = d.rd.split(':'); if (unlocked(id)) r.decor[s] = id; }
    else if (d.rclear !== undefined) { if (!d.sure) { d.sure = 1; b.textContent = '所有遺物和生平都會消失，確定嗎？再按一次'; return; } R = blank(); }
    else return;
    put(); open();
  }
  const btn = () => `<button class="go alt" data-room>走進小房間${get().lives.length ? `（${get().lives.length} 輩子的回憶）` : ''}</button>`;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-room]'); if (b) open(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  return {get, put, total, effTxt, applyStart, atDeath, pick, cands, open, close, btn, html, reset() { R = blank(); put(); }};
};
