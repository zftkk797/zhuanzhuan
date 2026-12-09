// 轉轉・城市加深工具：FS.cnDeep(城, 內容) 一次把一座城的歷史、各地點事件、傳說、童年、故事線、
// 職業工作事件、出城路線、自創組織、專屬玩法（deck）加進去。所有卡片自動標上 place。
// 內容格式：
//   hist: [{y, m, t, fx|ch}]                      接在原有歷史後面
//   at: {market: [卡], dock: [卡], ..., any: [卡]}  any = 不限地點（每月隨機）
//   lore: [卡]（要自己寫 at）                        一生一次的傳說
//   kid: [卡]                                       童年（6–15 歲）
//   chain: [卡]                                     故事線：第一張不加 chain，後面的加 chain: 1，用 next 串起來
//   work: {職業id: [卡]}                             上工時抽
//   routes: [{id, n, d, risk, cost, len, go, back, cards: [卡]}]
//   orgt: [{…自創組織設定, cards: [卡]}]
//   acts: {地點: [行動]}                             加到地點的行動清單；專屬玩法用 run: 'deck', deck: 'xx'
//   deck: {xx: [卡]}                                 專屬玩法的牌
FS.cnDeep = (id, D) => {
  const P = FS.places[id]; if (!P) return;
  const tag = (c, more) => Object.assign({place: id}, more || {}, c);
  const push = a => FS.cards.push(...a);
  if (D.hist) { FS.hist[id] = FS.hist[id] || []; FS.hist[id].push(...D.hist); }
  for (const k in D.at || {}) push(D.at[k].map(c => tag(c, k === 'any' ? {} : {at: k})));
  if (D.lore) push(D.lore.map(c => tag(c, {lore: 1, w: 2})));
  if (D.kid) push(D.kid.map(c => tag(c, {when: Object.assign({stage: 'child'}, c.when || {})})));
  if (D.chain) push(D.chain.map(c => tag(c)));
  for (const car in D.work || {}) push(D.work[car].map(c => tag(c, {at: 'work', when: Object.assign({car}, c.when || {})})));
  for (const r of D.routes || []) { const {cards, ...def} = r; P.routes.push(def); push((cards || []).map(c => tag(c, {at: 'r_' + r.id, cd: c.cd ?? 3}))); }
  for (const o of D.orgt || []) { const {cards, ...def} = o; P.orgt = P.orgt.filter(x => x.id !== def.id); P.orgt.push(def); push((cards || []).map(c => tag(c, {at: 'o_' + o.id, cd: c.cd ?? 2, when: Object.assign({myorg: o.id}, c.when || {})}))); }
  for (const k in D.acts || {}) { if (!P.loc[k]) continue; P.loc[k].acts.push(...D.acts[k]); }
  for (const k in D.deck || {}) push(D.deck[k].map(c => tag(c, {at: 'dk_' + k})));
};
