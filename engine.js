// 轉轉・引擎（原名浮生錄）
{
const KEY = 'fusheng-v2';
const SEA = ['春', '春', '春', '夏', '夏', '夏', '秋', '秋', '秋', '冬', '冬', '冬'];
const MON = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '臘月'];
const AK = Object.keys(FS.A), SKK = Object.keys(FS.SK);
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// 時代物換字（data/era_items.js 的 FS.ERA_SWAP）：大明城市裡，年份還沒到的東西在畫面上換成當時的說法
const ERA_RE = FS.ERA_SWAP && FS.ERA_SWAP.length ? new RegExp(FS.ERA_SWAP.map(x => x[0]).join('|'), 'g') : null;
const eraTx = t => !ERA_RE || typeof S === 'undefined' || !S || !S.y || !S.place || (FS.places[S.place] || {}).nat !== 'ming' ? t : t.replace(ERA_RE, w => { const x = FS.ERA_SWAP.find(z => z[0] === w); return x && S.y < x[1] ? x[2] : w; });
const esc = v => eraTx(String(v)).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const $ = id => document.getElementById(id);
const fmtW = v => { v = Math.round(v * 100) / 100; return Math.abs(v) >= 10 ? Math.round(v).toLocaleString() : v.toFixed(v % 1 ? 2 : 0).replace(/\.?0+$/, '') || '0'; };

let S = null;
let TALK = null; // 人物個性與說話互動（talk.js），引擎最後才接上
let SCR = null; // 劇本系統（scripts.js），引擎最後才接上
const E = FS.E = {};
const P = () => FS.places[S.place];
// 出身所在的城：c.cls 是這座城 cls 陣列的索引，客居或定居他城後仍以出生地為準
const CP = () => FS.places[(S.c && S.c.bp) || S.home || S.place];
const atBirth = () => S.place === ((S.c && S.c.bp) || S.home || S.place) && !S.trav;
const T = () => S.y * 12 + S.m;
const age = () => Math.floor((T() - S.c.bT) / 12);
const stage = () => { const a = age(); return a < 6 ? 'baby' : a < 16 ? 'child' : 'adult'; };
const has = t => S.c.tr.includes(t);
const tal = t => (S.c.tal || []).includes(t);
const curN = () => P().cur;
// 各地的曆法、星象與相貌
const monOf = pl => (pl && pl.mon) || MON;
const MN = i => monOf(S && S.place ? P() : null)[i];
const zodFor = (pl, by, bm) => pl.zodiac === 'west' ? FS.ZODW[bm] : FS.ZOD[(by - 4) % 12];
const zbFor = (pl, z) => (pl.zodiac === 'west' ? FS.ZODWB : FS.ZODB)[z] || {};
const zodLab = (pl, z) => pl.zodiac === 'west' ? `${z}座` : `屬${z}`;
const LK = () => Object.assign({}, FS.LOOK, (S && S.place ? P().look : FS.places[NG.place].look) || {});
FS.VOCD = FS.VOCD || {};
const culOK = c => !c.cul || c.cul === ((S && S.place ? P().cul : null) || 'east');
// 分層：城市 place → 地區 reg → 國家 nat → 文化圈 cul；沒標的層就不限
const inL = (v, x) => v === undefined || [].concat(v).includes(x);
const placeOK = c => inL(c.place, S.place) && inL(c.reg, P().region) && inL(c.nat, P().nat) && culOK(c);
// 詞庫：文字裡的 {市集}{官府} 這類詞依所在地替換
const VOC = t => typeof t !== 'string' || t.indexOf('{') < 0 || !S || !S.place ? t : t.replace(/\{([^{}a-z]{1,6})\}/g, (m, k) => { const v = (P().voc || {})[k] ?? FS.VOCD[k]; return v === undefined ? m : typeof v === 'function' ? v(S) : Array.isArray(v) ? pick(v) : v; });
// 依玩家性別換字：{爹娘} → 爹／娘（孩子對你的稱呼）
FS.VOCD = FS.VOCD || {}; if (!FS.VOCD['爹娘']) FS.VOCD['爹娘'] = s => s.c && s.c.g === 'f' ? '娘' : '爹';
const TXD = {intro: ['事後打聽，才知道{ta}叫{n}。', '臨別時，{ta}說自己叫{n}。', '你記住了{ta}的名字：{n}。'], meetF: ['你在路上和{n}撞了個滿懷，{ta}手裡的東西撒了一地。你們蹲下來一起撿，順口聊了幾句，倒挺投緣。', '下起雨來，你和{n}擠在同一個屋簷下躲雨，從天氣聊到米價，雨停時已經像老相識了。', '{n}的錢袋掉了，你追了兩條街才還給{ta}。{ta}拱手道謝，硬拉你去吃了一碗麵。', '你在書攤上和{n}同時伸手拿同一本書，兩個人笑了起來，乾脆站在攤子前聊了半天。', '你在市集上替{n}跟一個奸商殺價，殺掉了一半。{ta}說往後有事儘管開口。', '一場酒席上，你和{n}坐在一起，越聊越投機，散席時約好改天再喝。', '{n}在街口跟人起了口角，你上前打了個圓場。事後{ta}特地來道謝，一來二去就熟了。', '你在渡船上和{n}並肩站著，一路聊到下船，才知道兩家住得不遠。'], mmMeet: ['對方叫{n}。兩邊家裡的人說著場面話，你們只偷偷互看了幾眼。', '那一位叫{n}。隔著人群，{ta}也朝你這邊望了一眼，又很快把頭轉開了。', '那人叫{n}，話不多，倒是規規矩矩的。臨走時，{ta}回頭看了你一眼。', '你記住了對方的名字：{n}。'], meet: ['你在路上和{n}撞了個滿懷，{ta}手裡的東西撒了一地。你們蹲下來一起撿，相視一笑。', '下起雨來，你和{n}擠在同一個屋簷下躲雨，聊著聊著，雨停了也沒人想走。', '{n}的錢袋掉了，你追了兩條街才還給{ta}。{ta}喘著氣道謝，笑得很好看。', '你在書攤上和{n}同時伸手拿同一本書，兩個人都愣了一下。', '{n}在河邊洗衣裳，一件衣服被水沖走，你跳下去撈了上來，渾身濕透。{ta}笑得直不起腰。', '一場酒席上，你和{n}被安排坐在一起。整晚你們只說了幾句話，卻都記住了對方。', '{n}在廟前替人寫信，字寫得極好。你站在旁邊看了很久，{ta}抬頭問：「你也要寫嗎？」', '你在渡船上和{n}並肩站著，看了一路的風景。下船時，{ta}問了你的名字。', '{n}的孩子走丟了……不，是{ta}的小外甥。你幫忙找了一個下午，找到時天都黑了。', '你在市集上替{n}跟一個奸商殺價，殺掉了一半。{ta}說要請你喝茶答謝。', '燈會上人擠人，{n}的燈籠被擠破了，你把自己的那盞給了{ta}。'], leaseOk: '你把今年的旱情、蟲害一樁樁說清楚，對方終於答應減兩成。往後幾年，日子鬆了一點。', leaseNo: '對方冷笑：「嫌重？多的是人等著種這塊地。」', clothOk: '你把一批貨平安送到，貨款一文不少地收了回來，掌櫃給了你一份辛苦錢。', wantedT: '你成了通緝的人。城門口貼著你的畫像，畫得不太像，但總有一天會有人認出來。', outlawCar: '綠林', tradeOk: '這一趟貨賣得很好。', bigOrder: '你帶著家裡的織機日夜趕工，訂單準時交貨，買主很滿意。', borrow: '你借了一筆應急的錢，說好秋收時加利息還。', schoolNo: '先生要收束脩，你付不起。', schoolIn: '你繳了束脩，第一次坐進學堂。', gate: '城門外', gov: '衙門', cops: '捕快', shopN: '市集', arr: '媒人上門了。家裡替你說了一門親事', date: ['你約{n}出去走走，{ta}笑得很開心。', '你送了{n}一件小禮物，{ta}收下了，臉有點紅。'], wed: '婚事談成了。你和{n}成了親。', hideT: '住持把你藏進了後山的禪房。你剃了頭髮，換上僧衣，每天跟著敲木魚。', same: '你們決定在一起。這份感情只能藏在心裡，不能讓外人知道。'};
const TX = k => { const t = (P().txt || {})[k]; return t !== undefined ? t : TXD[k]; };
const fmtN = (t, n) => String(t).replace(/\{n\}/g, n ? n.n : '').replace(/\{ta\}/g, n && n.g === 'f' ? '她' : '他').replace(/\{place\}/g, P().n);
E.age = age;
E.say = (t, o) => say(t, o);

/* ---------- 存檔 ---------- */
const save = () => { try { const p = S.prev; S.prev = null; const j = JSON.stringify(S); S.prev = p; localStorage.setItem(KEY, j); if (p) localStorage.setItem(KEY + '-prev', p); } catch (e) {} };
function load() { try { S = JSON.parse(localStorage.getItem(KEY)); if (S) S.prev = localStorage.getItem(KEY + '-prev'); } catch (e) { S = null; } fixSave(); }
function fixSave() { if (!S) return; S.f = S.f || {}; S.k = S.k || {}; S.q = S.q || []; S.sc = S.sc || {}; S.pv = S.pv || {}; S.scev = S.scev || {}; } /* 舊存檔讀進來時補上後來才加的欄位 */
// 存檔碼：把遊戲進度、小房間、轉生紀錄包成一段文字，貼到別的瀏覽器或手機就能接著玩（2026-12-09）
const SAVE_KEYS = [KEY, 'zz-room-v1', 'zz-reborn-v1', 'zz-sc-meta'];
function exportCode() {
  const o = {zz: 1, at: Date.now()}; for (const k of SAVE_KEYS) { try { const v = localStorage.getItem(k); if (v !== null) o[k] = v; } catch (e) {} }
  if (S) { const p = S.prev; S.prev = null; o[KEY] = JSON.stringify(S); S.prev = p; }
  const b = new TextEncoder().encode(JSON.stringify(o)); let bin = ''; for (let i = 0; i < b.length; i += 8192) bin += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
  return 'ZZ1:' + btoa(bin);
}
function importCode(code) {
  try {
    code = String(code || '').replace(/\s+/g, ''); if (!code.startsWith('ZZ1:')) return '這不是轉轉的存檔碼（開頭應該是 ZZ1:）。';
    const bin = atob(code.slice(4)), b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
    const o = JSON.parse(new TextDecoder().decode(b)); if (!o || o.zz !== 1) return '存檔碼讀不出來。';
    const g = o[KEY] && JSON.parse(o[KEY]); if (g && (!g.c || g.v !== 2)) return '這份存檔的版本太舊，讀不進來。';
    for (const k of SAVE_KEYS) { if (o[k] !== undefined) localStorage.setItem(k, o[k]); else if (k === KEY) localStorage.removeItem(k); }
    localStorage.removeItem(KEY + '-prev'); return '';
  } catch (e) { return '存檔碼不完整或抄錯了，請整段重新複製。'; }
}
const saveBox = () => `<h3>存檔碼</h3><p class="sub">進度只存在這個瀏覽器裡，換手機、清掉瀏覽紀錄就會不見。把存檔碼複製起來，貼到別的瀏覽器就能接著玩（小房間的陳列架、轉生紀錄也一起帶走）。</p>
  <button class="pb alt" data-exp>產生存檔碼</button> <button class="pb alt" data-expf>下載成檔案</button>
  <textarea id="saveIO" rows="4" style="width:100%;margin-top:8px;font:12px monospace;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:6px" placeholder="按「產生存檔碼」，或把別處複製來的存檔碼貼在這裡" aria-label="存檔碼"></textarea>
  <button class="pb" data-imp>讀入這段存檔碼</button> <label class="pb alt" style="display:inline-block;cursor:pointer">從檔案讀入<input type="file" id="saveFile" accept=".txt,text/plain" hidden></label>
  <p class="sub" id="saveMsg" role="status"></p>`;
function saveIO(d, b) {
  const box = $('saveIO'), msg = $('saveMsg');
  if (d.exp !== undefined) { box.value = exportCode(); box.select(); msg.textContent = '請長按上面的文字，全選複製。'; try { navigator.clipboard.writeText(box.value).then(() => { msg.textContent = '已複製到剪貼簿。也可以自己長按複製。'; }, () => {}); } catch (e) {} return true; }
  if (d.expf !== undefined) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportCode()], {type: 'text/plain'})); a.download = `轉轉存檔-${S && S.c ? S.c.n + '-' + S.y : 'new'}.txt`; document.body.appendChild(a); a.click(); a.remove(); msg.textContent = '已下載。'; return true; }
  if (d.imp !== undefined) { const err = importCode(box.value); if (err) { msg.textContent = err; return true; } if (d.sure === undefined && S && S.c) { d.sure = 1; b.textContent = '會蓋掉目前的進度，確定嗎？再按一次'; return true; } location.reload(); return true; }
  return false;
}
function bindSaveFile() { const f = $('saveFile'); if (!f || f.dataset.on) return; f.dataset.on = 1; f.addEventListener('change', () => { const x = f.files[0]; if (!x) return; x.text().then(t => { $('saveIO').value = t.trim(); $('saveMsg').textContent = '讀好了，按「讀入這段存檔碼」。'; }); }); }

/* ---------- 屬性與技能 ---------- */
function eqBonus(k) { let v = 0; for (const id in S.bag) { const e = FS.IT[id] && FS.IT[id].eq; if (e && e[k]) v += e[k]; } return v; }
const attr = k => clamp(Math.round(S.c.a[k] + eqBonus(k) + (S.c.zb[k] || 0)), 0, 120);
const skl = k => Math.floor(S.c.sk[k] || 0);
const tier = k => Math.min(4, Math.floor(skl(k) / 25));
E.skl = skl;
function gainSk(k, base) {
  if (!FS.SK[k] || !base) return 0;
  const a = attr(FS.SK[k][1]);
  let mul = (1 + a / 120) * (has('dili') ? 1.3 : has('lazy') ? .8 : 1);
  for (const t of S.c.tal || []) { const x = FS.TAL[t] && FS.TAL[t].xp; if (x) mul *= (x[k] || 1) * (x.all || 1); }
  if (tal('t_early') && age() < 16) mul *= 1.3;
  const pk = S.perks || {};
  if (pk.books && (k === 'read' || k === 'math')) mul *= 1.3;
  if (pk.trade && k === 'trade') mul *= 1.3;
  if (pk.arms && (k === 'blade' || k === 'fist')) mul *= 1.3;
  // 同一個月反覆練同一樣本事，效果遞減
  S.mSk = S.mSk || {}; const rep = S.mSk[k] = (S.mSk[k] || 0) + 1;
  if (stage() === 'adult') mul *= [1, .6, .35][Math.min(2, rep - 1)];
  const cur = S.c.sk[k] || 0;
  const g = base * .5 * mul * Math.max(.08, 1 - cur / 100);
  const before = Math.floor(cur / 25), cap = (before + 1) * 25;
  if (before < 4 && cur + g >= cap) return neck(k, g, cur, cap);
  S.c.sk[k] = Math.min(100, cur + g);
  return g;
}
// 瓶頸：每跨一個程度都要過一次檢定。自己摸索最多到「熟練」，再往上得有人指點或在工作裡磨
let skCtx = '';
function neck(k, g, cur, cap, extra) {
  const nm = FS.SK[k][0], lv = cap / 25; S.c.neckT = S.c.neckT || {};
  if (skCtx === 'self' && lv >= 2 && !extra) { S.c.sk[k] = cap - .01; if (!S.c.neckT[k]) { S.c.neckT[k] = 1; sys(`${nm}自己摸索到這裡，已經到頭了。要再往上，得找人指點，或在差事裡磨練。`); } return 0; }
  const b = (skCtx === 'teach' ? 2 : skCtx === 'work' ? 1 : 0) + Math.min(3, S.c.neckT[k] || 0) + (extra || 0);
  const r = roll(FS.SK[k][1], null, 7 + lv * 2, b);
  if (r.ok) { S.c.sk[k] = Math.min(100, Math.max(cap, cur + g)); delete S.c.neckT[k]; say(`${nm}突破了瓶頸，到了「${FS.TIER[lv]}」的程度。`, {dice: r.txt}); return g; }
  S.c.sk[k] = cap - .01; const n = S.c.neckT[k] = (S.c.neckT[k] || 0) + 1;
  if (n === 1) say(`${nm}卡住了，怎麼練都差一口氣。（之後每次嘗試都會累積一點加成；有人指點或在差事裡磨，更容易突破）`, {dice: r.txt});
  else if (n % 3 === 0) sys(`${nm}還卡在瓶頸上。`);
  return 0;
}
// 例行活動帶來的屬性成長：每項每年最多 +4，60 以上越來越難長
function capA(fx) {
  if (!fx) return fx; const o = Object.assign({}, fx), c = S.c; c.aY = c.aY || {};
  for (const k of AK) if (o[k] > 0) { const used = c.aY[k] || 0; let v = Math.min(o[k], Math.max(0, 4 - used)); if (c.a[k] >= 60 && Math.random() > (100 - c.a[k]) / 50) v = 0; c.aY[k] = used + v; if (v) o[k] = v; else delete o[k]; }
  return o;
}

/* ---------- 擲骰檢定 ---------- */
let fightCtx = 0;
const trB = k => { if (!k) return 0; let v = 0; for (const t of S.c.tr.concat(S.c.born)) { const m = FS.TRB[t]; if (m && m[k]) v += m[k]; } for (const t of S.c.tal || []) { const m = FS.TAL[t] && FS.TAL[t].tb; if (m && m[k]) v += m[k]; } return v; };
function roll(a, s, d, bonus) {
  const d1 = 1 + rnd(6), d2 = 1 + rnd(6);
  const ma = a ? Math.round(attr(a) / 25) : 0;
  const ms = s ? tier(s) + eqBonus(s) : 0;
  const tb = trB(a) + trB(s) + (fightCtx ? trB('fight') : 0);
  const tot = d1 + d2 + ma + ms + tb + (bonus || 0);
  const crit = d1 + d2 === 12 ? 1 : d1 + d2 === 2 ? -1 : 0;
  let ok = crit === 1 || (crit !== -1 && tot >= d), fate = 0;
  if (!ok && tal('t_destiny') && !S.c.destUsed && d >= 9) { ok = true; fate = 1; S.c.destUsed = 1; }
  const parts = [`擲骰 ${d1}＋${d2}`];
  if (a) parts.push(`${FS.A[a]}＋${ma}`);
  if (s) parts.push(`${FS.SK[s][0]}＋${ms}`);
  if (tb) parts.push(`特質${tb > 0 ? '＋' : '－'}${Math.abs(tb)}`);
  if (bonus) parts.push(bonus > 0 ? `加成＋${bonus}` : `加成－${-bonus}`);
  const txt = `${parts.join('，')} ＝ ${tot}（難度 ${d}）${fate ? '失敗……但天命在你，這次成功了' : crit === 1 ? '大成功' : crit === -1 ? '大失敗' : ok ? '成功' : '失敗'}`;
  return {ok, crit, txt};
}

/* ---------- 紀錄 ---------- */
function logQ(m) { if (m.q === undefined) m.q = S.lq = (S.lq || 0) + 1; return m.q; }
let QUIET = 0; // 成年直接開始時，十年的童年在背景裡過，不把瑣碎的訊息寫進記錄
function push(m) { if (QUIET) return; logQ(m); S.log.push(m); if (S.log.length > 220) S.log.splice(0, S.log.length - 220); draw(m); }
const say = (t, o) => push(Object.assign({k: 'ev', t: VOC(t)}, o || {}));
const sys = t => push({k: 'sys', t});
const me = t => push({k: 'me', t});
function fxHtml(fx) {
  if (!fx) return '';
  const name = Object.assign({w: curN(), h: '健康', s: '壓力', r: '名聲'}, FS.A);
  const out = Object.entries(fx).filter(([k, v]) => v && name[k]).map(([k, v]) => { const good = k === 's' ? v < 0 : v > 0; return `<i class="${good ? 'up' : 'dn'}">${name[k]} ${v > 0 ? '+' : ''}${k === 'w' ? fmtW(v) : Math.round(v)}</i>`; });
  return out.length ? `<div class="fx">${out.join('')}</div>` : '';
}
function bubble(m, i) {
  if (m.k === 'yr') return `<div class="yr">${esc(m.t)}</div>`;
  if (m.k === 'sys') return `<div class="sys">${esc(m.t)}</div>`;
  if (m.k === 'me') return `<div class="msg me"><div class="bub">${esc(m.t)}</div></div>`;
  const ch = m.ch ? `<div class="choices">${m.ch.map((c, j) => `<button data-c="${logQ(m)}:${j}" ${m.done || (m.dis && m.dis[j]) ? 'disabled' : ''}>${esc(c)}${m.sub && m.sub[j] ? `<small>${esc(m.sub[j])}</small>` : ''}</button>`).join('')}</div>` : '';
  const it = m.it ? `<div class="fx"><i class="up">獲得：${esc((FS.IT[m.it] || {n: m.it}).n)}</i></div>` : '';
  const tag = m.tag ? `<span class="tag">${esc(m.tag)}</span>` : '';
  const dice = m.dice ? `<span class="dice">${esc(m.dice)}</span>` : '';
  return `<div class="msg ${m.cls || ''}"><div class="av">命</div><div class="bub">${tag}${esc(m.t)}${dice}${fxHtml(m.fx)}${it}${ch}</div></div>`;
}
function draw(m) { const L = $('log'); if (!L) return; if (m) L.insertAdjacentHTML('beforeend', bubble(m, S.log.length - 1)); else L.innerHTML = S.log.map(bubble).join(''); L.scrollTop = L.scrollHeight; }

/* ---------- 效果 ---------- */
function realFx(fx) {
  if (!fx) return null; const o = {};
  for (const k in fx) { let v = fx[k]; if (k === 'wa') { o.w = Math.round(((o.w || 0) + v) * 100) / 100; continue; } if (k === 'w' && v && Math.abs(v) < 1) v = Math.round((v > 0 ? clamp(S.c.w, 4, 30) : Math.max(S.c.w, 4)) * v * 100) / 100; o[k] = v; }
  return o;
}
function apply(fx) {
  if (!fx) return; const c = S.c;
  let dw = fx.w || 0, ds = fx.s || 0;
  if (dw > 0 && tal('t_poor')) dw *= .8;
  if (ds > 0 && tal('t_calm')) ds *= .7;
  c.w = Math.max(0, c.w + dw); c.h = clamp(c.h + (fx.h || 0), 0, 100); c.s = clamp(c.s + ds, 0, 100); c.r = clamp(c.r + (fx.r || 0), -100, 100);
  for (const k of AK) if (fx[k]) c.a[k] = clamp(c.a[k] + fx[k], 0, 100);
}
function tagStress(tg) { if (!tg) return 0; let s = 0; for (const t of S.c.tr) if (FS.TR[t] && FS.TR[t].tg[tg]) s += FS.TR[t].tg[tg]; return s; }
function gain(id, n) { S.bag[id] = (S.bag[id] || 0) + (n || 1); }
function take(id) { if (!S.bag[id]) return; S.bag[id]--; if (!S.bag[id]) delete S.bag[id]; }
function addTrait(t) { if (!S.c.tr.includes(t)) { S.c.tr.push(t); sys(`獲得特質「${FS.EARN[t].n}」：${FS.EARN[t].d}`); } }
E.npcBy = rels => S.npcs.find(n => n.alive && (Array.isArray(rels) ? rels : [rels]).includes(n.rel));

// 解析一個結果物件
function outcome(o, ctx) {
  ctx = ctx || {};
  let fx = realFx(o.fx) || {};
  const ts = tagStress(o.tg); if (ts) fx.s = (fx.s || 0) + ts;
  if (!Object.keys(fx).length) fx = null;
  apply(fx);
  if (o.sk) for (const k in o.sk) gainSk(k, o.sk[k]);
  if (o.it) gain(o.it);
  if (o.take) take(o.take);
  if (o.set) [].concat(o.set).forEach(f => S.f[f] = T());
  if (o.unset) [].concat(o.unset).forEach(f => delete S.f[f]);
  if (o.love) { const n = o.love.key ? S.npcs.find(x => x.id === S.k[o.love.key]) : E.npcBy(o.love.rel); if (n) n.love = clamp(n.love + o.love.d, -100, 100); }
  let t = typeof o.t === 'function' ? o.t(S, ctx) : Array.isArray(o.t) ? pick(o.t) : o.t;
  if (t) say(t, {fx, it: o.it, dice: ctx.dice, cls: ctx.cls, tag: ctx.tag});
  else if (fx || ctx.dice) say('', {fx, dice: ctx.dice});
  if (o.my) myFx(o.my);
  if (o.inf) S.c.inf = clamp((S.c.inf || 0) + o.inf, 0, 100);
  if (o.heat) S.heat = clamp((S.heat || 0) + o.heat, 0, 100);
  if (o.glose) { const gt = gLose(o.glose); if (gt) sys(gt); }
  if (o.gseize && S.goods) { const n = []; for (const id in S.goods) if (GD()[id] && GD()[id].risk) { n.push(GD()[id].n); delete S.goods[id]; } if (n.length) sys(`${n.join('、')}全被沒收了。`); }
  if (o.trait) addTrait(o.trait);
  if (o.nick) { S.c.nick = typeof o.nick === 'function' ? o.nick(S) : o.nick; sys(`從此人們叫你「${S.c.nick}」。`); }
  if (o.npc) makeNpcFrom(o.npc);
  if (o.org) joinOrg(o.org.id, o.org.d || 0);
  if (o.opp) addOpp(o.opp);
  if (o.next) S.q.push({id: o.next.id, at: T() + (o.next.mo || 1)});
  if (o.look) S.c.look.extra.push(o.look);
  if (o.stf) staffFx(o.stf);
  if (o.job) jobTo(o.job);
  if (o.run) RUN[o.run](o, ctx);
  if (o.fight) startFight(o.fight);
}
function resolve(o, ctx) {
  ctx = ctx || {};
  if (o.chk && o.chk.immune && (has(o.chk.immune) || tal('t_iron'))) { outcome(Object.assign({}, o.ok, {t: (o.ok.t || '') + '（你熬過大疫，這次也沒事）'}), ctx); return; }
  if (o.chk) {
    const r = roll(o.chk.a, o.chk.s, o.chk.d, (o.chk.b || 0) + (ctx.cls === 'lore' && tal('t_ghosteye') ? 3 : 0) + (ctx.cls === 'hist' && tal('t_past') ? 2 : 0));
    const res = Object.assign({}, r.ok ? o.ok : o.no);
    if (o.tg && !res.tg) res.tg = o.tg;
    outcome(res, Object.assign({}, ctx, {dice: r.txt}));
  } else outcome(o, ctx);
}

/* ---------- 條件判斷 ---------- */
/* 朝代：各城依 FS.ERA 的淪陷年月換代 */
function eraAt(k, t) { const e = (FS.ERA || {})[k]; if (!e) return null; if (t < e[0] * 12 + e[1]) return 'ming'; const end = (FS.ERA_END || {})[k]; if (end && t >= end[0] * 12 + end[1]) return 'minguo'; for (const o of (FS.ERA_OCC || {})[k] || []) if (t >= o[0] * 12 + o[1] && t <= o[2] * 12 + o[3]) return 'taiping'; if (k === 'liaoyang' && t < 1636 * 12 + 3) return 'houjin'; return 'qing'; }
function eraOf(k) { k = k || (S && S.place); return eraAt(k, S ? S.y * 12 + S.m : 0); }
function regOf(p, k) { const r = p.reg || ''; if (!S || !k || !FS.ERA || !FS.ERA[k]) return r; const e = eraOf(k); if (e === 'ming') return r; const a = r.split('・'); a[1] = FS.ERA_NAME[e]; if (e === 'taiping' && (FS.ERA_REG_TP || {})[k]) a[2] = FS.ERA_REG_TP[k]; else if (e === 'minguo' && (FS.ERA_REG_MG || {})[k]) a[2] = FS.ERA_REG_MG[k]; else if (FS.ERA_REG[k]) a[2] = FS.ERA_REG[k]; return a.join('・'); }
function meets(w) {
  if (!w) return true;
  if (w.era && ![].concat(w.era).includes(eraOf())) return false;
  const c = S.c, a = age();
  if (w.any) return w.any.some(meets);
  if (w.stage && w.stage !== stage()) return false;
  if (w.age && (a < w.age[0] || a > w.age[1])) return false;
  if (w.g && w.g !== c.g) return false;
  if (w.cls && !w.cls.includes(CP().cls[c.cls].id)) return false;
  if (w.edu !== undefined && !!c.edu !== !!w.edu) return false;
  if (w.y && S.y < w.y) return false;
  if (w.y2 && S.y > w.y2) return false;
  if (w.m && (w.m[0] <= w.m[1] ? (S.m < w.m[0] || S.m > w.m[1]) : (S.m < w.m[0] && S.m > w.m[1]))) return false;
  if (w.flag && ![].concat(w.flag).every(f => S.f[f] !== undefined)) return false;
  if (w.not && [].concat(w.not).some(f => S.f[f] !== undefined)) return false;
  if (w.sk) for (const k in w.sk) if (skl(k) < w.sk[k]) return false;
  if (w.a) for (const k in w.a) if (attr(k) < w.a[k]) return false;
  if (w.r !== undefined && c.r < w.r) return false;
  if (w.w !== undefined && !Array.isArray(w.w) && c.w < w.w) return false;
  if (w.car && ![].concat(w.car).includes(c.car)) return false;
  if (w.nocar && c.car) return false;
  if (w.fl && S.fant < w.fl) return false;
  if (w.single && !single()) return false;
  if (w.married && !S.npcs.some(n => n.alive && n.rel === '配偶')) return false;
  if (w.npc && !E.npcBy(w.npc)) return false;
  if (w.npcAll && !w.npcAll.every(r => E.npcBy(r))) return false;
  if (w.npcLove && !S.npcs.some(n => n.alive && !n.child && n.love >= w.npcLove)) return false;
  if (w.rel && !S.npcs.some(n => n.alive && [].concat(w.rel).includes(n.rel))) return false;
  if (w.alone && E.npcBy(['父親', '母親'])) return false;
  if (w.land && !S.assets.length) return false;
  if (w.tal && !tal(w.tal)) return false;
  if (w.looms && S.assets.filter(a => a.id.startsWith('loom')).length >= w.looms) return false;
  if (Array.isArray(w.w) && (c.w < w.w[0] || c.w > w.w[1])) return false;
  if (w.tr && !c.tr.includes(w.tr)) return false;
  if (w.org && !S.org[w.org]) return false;
  if (w.it && !S.bag[w.it]) return false;
  if (w.place && w.place !== S.place) return false;
  if (w.idt && ![].concat(w.idt).some(hasId)) return false;
  if (w.noidt && [].concat(w.noidt).some(hasId)) return false;
  if (w.staff && !(S.staff || []).some(x => x.type === w.staff)) return false;
  if (w.nostaff && (S.staff || []).some(x => x.type === w.nostaff)) return false;
  if (w.biz && !(S.biz || []).length) return false;
  if (w.inf !== undefined && (S.c.inf || 0) < w.inf) return false;
  if (w.heat !== undefined && (S.heat || 0) < w.heat) return false;
  if (w.gd && !Object.keys(S.goods || {}).some(id => FS.GOODS && FS.GOODS[id] && FS.GOODS[id].risk)) return false;
  if (w.myorg && !(S.my && (w.myorg === true || S.my.t === w.myorg))) return false;
  if (w.nomyorg && S.my) return false;
  if (w.orgpw && !(S.my && S.my.pw >= w.orgpw)) return false;
  if (w.res) for (const k in w.res) if (resLove(k) < w.res[k]) return false;
  if (w.moves && S.moves.length < w.moves) return false;
  if (w.away && S.place === (S.home || S.place) && !S.trav) return false;
  if (w.home && (S.place !== (S.home || S.place) || S.trav)) return false;
  if (w.tier && ![].concat(w.tier).includes(tierOf())) return false;
  if (w.vlo !== undefined || w.vhi !== undefined || w.vg || w.vnot) { const n = S.npcs.find(x => x.id === S.k.vis); if (!n) return false; if (w.vlo !== undefined && n.love < w.vlo) return false; if (w.vhi !== undefined && n.love > w.vhi) return false; if (w.vg && !w.vg.includes(visGroup(n))) return false; if (w.vnot && w.vnot.includes(visGroup(n))) return false; }
  return true;
}
E.meets = meets;
// 家世分四等：窮苦（佃農、漁戶）、小戶（匠戶、軍戶、機戶）、商家、富貴（士紳、官宦）
function tierOf() { const wl = (P().cls[S.c.cls] || {}).wl || 5; return wl <= 2 ? 'poor' : wl <= 8 ? 'mid' : wl <= 40 ? 'shop' : 'rich'; }

/* ---------- 事件卡 ---------- */
const CARD = {}; function indexCards() { for (const c of FS.cards) CARD[c.id] = c; for (const k in FS.hist) FS.hist[k].forEach((c, i) => { c.id = c.id || `h_${k}_${i}`; CARD[c.id] = c; }); FS.baby.forEach(c => CARD[c.id] = c); (FS.VISIT || []).forEach(c => CARD[c.id] = c); (FS.CALL || []).forEach(c => CARD[c.id] = c); (FS.STAFFEV || []).forEach(c => CARD[c.id] = c); }
/* 避免重複：這輩子看過越多次，冷卻越長、權重越低，而且有次數上限 */
const lifeN = id => (S.lifeN || {})[id] || 0;
const REP_MAX = 4;                                            // 一般事件一輩子最多出現幾次（卡片可用 max 覆寫）
const capOK = (c, dflt) => lifeN(c.id) < (c.max ?? dflt ?? REP_MAX);
const cdGrow = (id, mo) => mo * (1 + lifeN(id));              // 第二次要等兩倍冷卻，第三次三倍
const repW = id => { const n = lifeN(id); return 1 / (1 + 5 * n * n); }; // 看過一次剩 1/6，兩次剩 1/21
// 冷卻年數：卡片自己的 cd，沒寫就用預設；隨機抽的日常卡（節慶、季節）最少隔 5 年。路上、組織、產業、牢裡的卡不設下限
const CTX_AT = /^(r_|o_|biz$|jail$|exile$|work$)/;
const cdOf = c => { const d = c.cd ?? (c.ch || c.chk || c.fight ? 25 : 12); return CTX_AT.test(c.at || '') ? d : Math.max(5, d); };
const pickW = (pool, wt) => { let tw = pool.reduce((a, c) => a + wt(c), 0) * Math.random(); for (const c of pool) { tw -= wt(c); if (tw <= 0) return c; } return pool[pool.length - 1]; };
E.rep = {lifeN, capOK, cdGrow, repW};
function eligible(c, at) {
  if (!placeOK(c)) return false;
  if (at !== undefined && (c.at || null) !== at) return false;
  if ((c.once || (c.lore && c.cd === undefined)) && S.seen[c.id] !== undefined) return false; // 奇遇與傳說一生一次
  // 冷卻：有選項或檢定的事件預設 25 年不重複，單純的情境 12 年
  if (S.seen[c.id] !== undefined && T() - S.seen[c.id] < cdGrow(c.id, cdOf(c) * 12)) return false;
  if (c.chain) return false;
  if (c.marry && idWed() && idWed() !== 'jian') return false; // 身分不能說親：卡換成身分的版本（idwed）
  if (!capOK(c)) return false;
  return meets(c.when);
}
function drawCard(at) {
  const pool = FS.cards.filter(c => eligible(c, at));
  if (!pool.length) return false;
  const wt = c => (c.w || 3) * repW(c.id) * (c.id === 'g_lovers_glance' && tal('t_peach') ? 3 : 1) * (c.trouble && tal('t_beauty') ? 2.5 : 1);
  let tw = pool.reduce((a, c) => a + wt(c), 0) * Math.random();
  for (const c of pool) { tw -= wt(c); if (tw <= 0) { showCard(c); return true; } }
  showCard(pool[0]); return true;
}
function showCard(c, extra) {
  S.evN = (S.evN || 0) + 1; if (S.seen[c.id] !== undefined && T() - S.seen[c.id] < 120) S.evRep = (S.evRep || 0) + 1; S.seenN = S.seenN || {}; S.seenN[c.id] = (S.seenN[c.id] || 0) + 1;
  S.lifeN = S.lifeN || {}; S.lifeN[c.id] = (S.lifeN[c.id] || 0) + 1;
  S.seen[c.id] = T();
  const ctx = {cls: c.cls || (c.hist ? 'hist' : c.lore ? 'lore' : ''), tag: c.tag || (c.hist ? '歷史' : c.lore ? '傳聞' : '')};
  let t = typeof c.t === 'function' ? c.t(S) : Array.isArray(c.t) ? pick(c.t) : c.t;
  if (c.alt) for (const a of c.alt) if (meets(a.when)) { t = a.t; break; }
  if (c.ch) {
    const opts = c.ch.map((o, j) => ({o, j})).filter(x => !x.o.need || meets(x.o.need));
    S.pend = {card: c.id, map: opts.map(x => x.j)};
    // 要花錢的選項，錢不夠就不能選（全部都不夠時就不擋，免得卡住）
    const poor = opts.map(x => { const f = !x.o.chk && x.o.fx ? realFx(x.o.fx) : null; return !!(f && f.w < 0 && -f.w > S.c.w + 1e-6); });
    const dis = poor.every(Boolean) ? null : poor;
    push({k: 'ev', t: VOC(t), ch: opts.map(x => VOC(typeof x.o.l === 'function' ? x.o.l(S) : x.o.l)), sub: opts.map((x, j) => [dis && dis[j] ? '錢不夠' : '', x.o.chk ? chkHint(x.o.chk) : x.o.sub || '', tgHint(x.o.tg)].filter(Boolean).join('・')), dis, cls: ctx.cls, tag: ctx.tag});
    return;
  }
  if (t) say(t, {cls: ctx.cls, tag: ctx.tag});
  const r = Object.assign({}, c); delete r.t;
  if (c.chk || c.fx || c.run || c.sk || c.it || c.set || c.npc || c.love || c.next || c.opp || c.fight || c.org || c.trait || c.nick) resolve(r, {cls: ctx.cls});
}
function tgHint(tg) { const v = tagStress(tg); if (!v) return ''; const who = S.c.tr.filter(t => FS.TR[t] && FS.TR[t].tg[tg]).map(t => FS.TR[t].n).join('、'); return v > 0 ? `違背你的個性（${who}），壓力 +${v}` : `合你的個性（${who}），壓力 ${v}`; }
function chkHint(k) { const n = []; if (k.a) n.push(FS.A[k.a]); if (k.s) n.push(FS.SK[k.s][0]); const lv = k.d <= 7 ? '容易' : k.d <= 9 ? '普通' : k.d <= 11 ? '困難' : '極難'; return `檢定：${n.join('、')}・${lv}`; }

/* ---------- 機會欄 ---------- */
function addOpp(o) { if (S.opps.some(x => x.card === o.card)) return; S.opps.push({card: o.card, t: o.t, exp: T() + (o.mo || 4)}); sys(`新的機會：${o.t}（${o.mo || 4} 個月內有效，在「機會」查看）`); S.ffStop = 1; }
function takeOpp(i) {
  const o = S.opps[i]; if (!o || S.pend || !canAct()) return; closeP();
  if (o.exam) { S.opps.splice(i, 1); takeExam(); return; }
  S.opps.splice(i, 1); act(() => { me(`前去處理：${o.t}`); const c = CARD[o.card]; if (c) showCard(c); });
}

/* ---------- 人物生成 ---------- */
function rollTraits(fixed) { const keys = Object.keys(FS.TR), out = fixed ? [fixed] : []; let guard = 0; while (out.length < 3 && guard++ < 200) { const k = pick(keys); if (!out.includes(k) && !out.includes(FS.TR[k].o)) out.push(k); } return out; }
function rollOri() { const r = Math.random(); return r < .86 ? 'het' : r < .93 ? 'homo' : 'bi'; }
function newBorn(parent) { const b = []; if (parent) for (const t of parent) if (FS.BORN[t] && Math.random() < .45) b.push(t); for (const t of Object.keys(FS.BORN)) if (!b.includes(t) && Math.random() < .06) b.push(t); if (b.includes('strong') && b.includes('frail')) b.splice(b.indexOf('frail'), 1); return b; }
function newAttrs(born, base) { const a = {}; for (const k of AK) a[k] = 10 + rnd(16) + (base ? Math.round((base[k] || 0) * .2) : 0); for (const t of born) for (const k in FS.BORN[t].a) a[k] += FS.BORN[t].a[k]; if (S && S.perks && S.perks.charm) a.cha += 6; for (const k of AK) a[k] = clamp(a[k], 1, 100); return a; }
function newLook(parent) {
  const L = LK(), inh = k => parent && Math.random() < .5 ? parent[k] : pick(L[k]);
  const L2 = FS.LOOK2 || {}, p2 = k => (L2[k] && L2[k].length ? pick(L2[k]) : '');
  return {face: inh('face'), brow: inh('brow'), eye: inh('eye'), nose: inh('nose'), build: pick(L.build), mark: inh('mark'), voice: pick(L.voice), habit: pick(L.habit), height: inh('height'), hairT: inh('hairT'), skinT: inh('skinT'), hand: inh('hand'), leg: pick(L.leg), extra: [],
    impr: p2('impr'), charm: p2('charm'), flaw: p2('flaw'), resem: parent ? '' : p2('resem'), gaze: p2('gaze')};
}
// 容貌段落（2026-12-09）：第一眼的印象 → 五官身形 → 最好看的地方、美中不足 → 像誰、眼神。天生特質會改寫第一眼
function lookPara(L, born, kid) {
  if (!L) return '';
  const L2 = FS.LOOK2 || {}, b = (born || []).find(t => L2[t]);
  const first = b ? pick(L2[b]) : L.impr;
  const parts = [];
  if (first) parts.push(`第一眼看上去，${first}。`);
  parts.push(`${L.height ? L.height + '，' : ''}${L.build}；${L.face}，${L.brow}，${L.eye}，${L.nose}。`);
  if (L.charm || L.flaw) parts.push(`${L.charm ? `最好看的是${L.charm}` : ''}${L.charm && L.flaw ? '；' : ''}${L.flaw ? `美中不足的是${L.flaw}` : ''}。`);
  const tail = [L.mark, L.resem ? (kid ? '大人都說' : '街坊都說') + L.resem : '', L.gaze].filter(Boolean);
  if (tail.length) parts.push(tail.join('，') + '。');
  return parts.join('');
}
function describe(c, a) {
  const L = c.look, sk = k => (c.sk[k] || 0), tr = t => c.tr.includes(t) || (c.born || []).includes(t), car = c.car;
  const ht = L.height || '中等身量', hair = L.hairT || '頭髮烏黑', skin = L.skinT || '膚色偏黃', hand = L.hand || '一雙普通的手', leg = L.leg || '腳步平穩';
  const p1 = L.impr !== undefined ? lookPara(L, c.born, a < 16) : `${ht}，${L.build}。${L.face}，${L.brow}，${L.eye}，${L.nose}${tr('fair') ? '，五官生得極好看，走在街上常有人回頭' : ''}。${L.mark ? L.mark + '。' : ''}`;
  let hairLine = a >= 60 ? '頭髮已經全白，稀稀疏疏地挽著' : a >= 45 ? `${hair.replace('烏黑', '花白')}，兩鬢斑白` : a >= 35 ? `${hair}，鬢邊冒出幾根白髮` : hair;
  let skinLine = sk('labor') >= 30 || ['farm', 'boatman'].includes(car) ? '皮膚曬得黝黑，脖子後頭有一道曬痕' : sk('read') >= 40 && sk('labor') < 15 ? '皮膚白淨，少見日頭' : skin;
  const p2 = `${hairLine}，${skinLine}。${a >= 45 ? '眼角和額頭都有了深深的紋路。' : a < 12 ? '還是一臉稚氣。' : ''}`;
  const hands = [hand];
  if (sk('labor') >= 30) hands.push('掌心結滿厚繭');
  if (sk('read') >= 40 || sk('art') >= 40) hands.push('中指側面磨出了握筆的繭，指節常沾著洗不掉的墨痕');
  if (sk('craft') >= 40) hands.push('指腹有細細的針痕，手指極靈巧');
  if (sk('blade') >= 40 || sk('fist') >= 40) hands.push('虎口有繭，肩背結實');
  if (sk('med') >= 40) hands.push('身上總帶著一股淡淡的藥味');
  const legs = tr('lame') ? '一條腿不太靈便，走路一跛一跛' : leg;
  const p3 = `${hands.join('，')}。${legs}。`;
  let mood = c.h < 35 ? '面色蠟黃，看起來很虛弱。' : c.s > 70 ? '眉頭總是皺著，眼下一片青黑。' : c.s < 20 && c.h > 70 ? '神色舒展，氣色很好。' : '';
  if (tr('frail')) mood += '身子比旁人單薄些。';
  if (tr('strong')) mood += '骨架寬大，一看就有力氣。';
  const p4 = `${L.voice}，${L.habit}。${mood}`;
  const p5 = L.extra.length ? L.extra.join('，') + '。' : '';
  return [p1, p2, p3, p4, p5].filter(Boolean).join('\n');
}
function npcName(g) { const pl = P(); const sur = pick(pl.sur); return {n: pl.name(sur, pick(g === 'm' ? pl.m : pl.f)), sur}; }
function mkNpc(o) { const g = o.g || (Math.random() < .5 ? 'm' : 'f'); const nm = o.n ? {n: o.n, sur: o.sur} : npcName(g); return Object.assign({id: S.nid++, alive: true, love: 30, ori: rollOri(), tr: [pick(Object.keys(FS.TR))], g, n: nm.n, sur: nm.sur, look: pick(LK().mark) || pick(LK().eye)}, o, {g, n: nm.n, sur: nm.sur}); }
function makeNpcFrom(tp) {
  const g = (tp.g === 'any' || !tp.g) && tp.romance ? loveG() : tp.g === 'any' || !tp.g ? (Math.random() < .5 ? 'm' : 'f') : tp.g === 'opp' ? (S.c.g === 'm' ? 'f' : 'm') : tp.g === 'same' ? S.c.g : tp.g;
  const a = tp.age ? tp.age[0] + rnd(tp.age[1] - tp.age[0] + 1) : age() + rnd(7) - 3;
  const n = mkNpc({g, bT: T() - Math.max(0, a) * 12 - rnd(12), rel: tp.rel || '朋友', love: tp.love ?? 30, role: tp.role || '', n: tp.n, sur: tp.sur}); if (tp.child) n.child = 1;
  S.npcs.push(n); if (tp.as) S.k[tp.as] = n.id;
  if (tp.romance) checkHeart(n);
  return n;
}
E.checkHeartPub = n => checkHeart(n);
// 玩家會心動的性別（依性向；雙性戀隨機）
function loveG() { const o = S.c.ori, g = S.c.g; return o === 'homo' ? g : o === 'bi' ? (Math.random() < .5 ? 'm' : 'f') : (g === 'm' ? 'f' : 'm'); }
const npcAge = n => Math.floor((T() - n.bT) / 12);
function single() { return !S.npcs.some(n => n.alive && (n.rel === '配偶' || n.rel === '伴侶')); }
function attracted(n) {
  const pg = S.c.g, po = S.c.ori;
  const pOk = () => true; // 玩家的感情不鎖死，由選擇決定
  const nOk = g => n.ori === 'bi' || (n.ori === 'het' ? g !== n.g : g === n.g);
  return pOk(n.g) && nOk(pg);
}
// 心動：遇到合適的人時浮現
function checkHeart(n) {
  if (!n || !single() || age() < 15 || npcAge(n) < 16 || Math.abs(npcAge(n) - age()) > 12) return; /* 對方也要年滿十六 */
  if (!n.alive || n.wed || ['配偶', '伴侶', '婚約對象', '心儀對象'].includes(n.rel)) return; /* 對方已經成親（或已經是心上人）就不會再「心動」一次 */
  const car = careerOf(); if (car && car.cel) return;
  if (!attracted(n)) return;
  S.q.unshift({built: 'heart', id: n.id, at: T()});
}

/* ---------- 開局：命盤 ---------- */
let NG = {place: 'suzhou', g: 'm', bm: 2, bd: 15, trait: 'dili', fant: 3, ori: 'rand', fate: null, era: 1500};
/* 轉生：一個家族的故事結束後，可以選擇投生的年代 */
const ERAS = [{y: 1500, n: '明中葉', d: '世界正在劇烈變動'}, {y: 1600, n: '晚明', d: '繁華裡藏著亂世的影子'}, {y: 1644, n: '明清之際', d: '天崩地解，改朝換代'}, {y: 1700, n: '康雍乾', d: '人口倍增的盛世'}, {y: 1800, n: '嘉道', d: '盛世的餘暉，鴉片與洋船'}, {y: 1850, n: '晚清', d: '太平天國到辛亥革命'}];
const REBORN_KEY = 'zz-reborn-v1';
const reborn = () => { try { return !!localStorage.getItem(REBORN_KEY); } catch (e) { return false; } };
const setReborn = () => { try { localStorage.setItem(REBORN_KEY, '1'); } catch (e) {} };
const eraOK = k => NG.era <= 1500 || !!(FS.ERA || {})[k]; // 1500 以後只開放中國城市（其他地方的歷史只寫到 1600 左右）
function rollFate() {
  const pl = FS.places[NG.place];
  if (!reborn()) NG.era = 1500;
  const late = NG.era >= 1644, wOf = c => late && /軍戶/.test(c.n) ? 0 : c.w; // 清代沒有明朝的軍戶
  const tw = pl.cls.reduce((a, c) => a + wOf(c), 0); let x = Math.random() * tw, ci = 0;
  for (let i = 0; i < pl.cls.length; i++) { x -= wOf(pl.cls[i]); if (wOf(pl.cls[i]) && x <= 0) { ci = i; break; } }
  if (!wOf(pl.cls[ci])) ci = pl.cls.findIndex(c => wOf(c) > 0);
  const cl = pl.cls[ci], born = newBorn(null);
  const by = NG.era + rnd(3);
  const sur = pick(pl.sur);
  NG.fate = {ci, born, by, sur, n: pl.name(sur, pick(NG.g === 'm' ? pl.m : pl.f)), tr: rollTraits(NG.trait), a: null, look: newLook(null), edu: Math.random() < cl.edu[NG.g], heir: cl.heir || (Math.random() < .3 ? 'h_charm' : null), sib: Math.random() < .75};
  const tmpS = S; S = {perks: {}}; NG.fate.a = newAttrs(born, null); S = tmpS;
  NG.picks = []; NG.offer = talentOffer([]); NG.alloc = {}; NG.pts = 12;
}
function talentOffer(taken) {
  const keys = Object.keys(FS.TAL).filter(k => !taken.includes(k)), out = [];
  let guard = 0;
  while (out.length < 3 && guard++ < 200) { const r = Math.random(), want = r < .07 ? 3 : r < .35 ? 2 : 1; const pool = keys.filter(k => FS.TAL[k].rar === want && !out.includes(k)); if (pool.length) out.push(pick(pool)); }
  return out;
}
const realmOf = p => { const k = Object.keys(FS.places).find(x => FS.places[x] === p), e = k && eraAt(k, NG.era * 12 + 6); return e ? FS.ERA_NAME[e] : ((p.reg || '').split('・')[1] || p.n); };
const REGN = {north: '北方', northwest: '山陝邊鎮', jiangnan: '江南', minyue: '閩浙沿海', lingnan: '嶺南', central: '江西・湖廣', southwest: '西南'};
function placePick(card) {
  /* 出生地分兩層：先選國家，再選城市。只列做好的城市。 */
  const ok = Object.entries(FS.places).filter(([k, p]) => p.ok && eraOK(k));
  const realms = []; for (const [, p] of ok) { const r = realmOf(p); if (!realms.includes(r)) realms.push(r); }
  const cur = realmOf(FS.places[NG.place]);
  if (!NG.realm || !realms.includes(NG.realm)) NG.realm = cur;
  const rb = realms.map(r => { const n = ok.filter(([, p]) => realmOf(p) === r).length; return `<button class="card" data-realm="${esc(r)}" aria-pressed="${NG.realm === r}"><b>${esc(r)}</b><small>${n > 1 ? n + ' 座城' : esc(ok.find(([, p]) => realmOf(p) === r)[1].n)}</small></button>`; }).join('');
  const inR = ok.filter(([, p]) => realmOf(p) === NG.realm);
  const short = (p, k) => { const e = k && eraAt(k, NG.era * 12 + 6); if (e && e !== 'ming' && FS.ERA_REG[k]) return FS.ERA_REG[k]; return (p.reg || '').split('・').slice(2).join('・') || p.reg; };
  let cities;
  if (inR.length > 1) {
    const grp = []; for (const [k, p] of inR) { const g = REGN[p.region] || ''; let e = grp.find(x => x.g === g); if (!e) grp.push(e = {g, a: []}); e.a.push([k, p]); }
    cities = grp.map(e => `${e.g ? `<p class="sub" style="margin:8px 0 4px">${e.g}</p>` : ''}<div class="opt">${e.a.map(([k, p]) => card('place', k, p.n, short(p, k))).join('')}</div>`).join('');
  } else cities = '';
  return `<div class="opt">${rb}</div>${cities}`;
}
function renderNew() {
  if (!reborn()) NG.era = 1500;
  if (!eraOK(NG.place)) { NG.place = 'suzhou'; NG.realm = null; NG.fate = null; }
  const pl = FS.places[NG.place];
  if (!NG.fate) rollFate();
  const F = NG.fate, cl = pl.cls[F.ci];
  const card = (k, v, b, s, dis) => `<button class="card" data-ng="${k}:${v}" aria-pressed="${String(NG[k]) === String(v)}" ${dis ? 'disabled' : ''}><b>${b}</b>${s ? `<small>${s}</small>` : ''}</button>`;
  const zod = zodFor(pl, F.by, NG.bm);
  const L = F.look;
  const ER = ERAS.find(e => e.y === NG.era) || ERAS[0];
  $('newin').innerHTML = `<h1>轉轉<span>・</span>${NG.era}</h1><p class="lede">西元 ${NG.era} 年，${ER.d}。先定下命盤，再一個月一個月地過完一生，把家族交給下一代。</p>
  ${ROOM ? ROOM.btn() : ''}
  ${reborn() ? `<h3>轉生到哪個年代</h3><div class="opt">${ERAS.map(e => `<button class="card" data-era="${e.y}" aria-pressed="${NG.era === e.y}"><b>${e.y}・${e.n}</b><small>${e.d}</small></button>`).join('')}</div>${NG.era > 1500 ? '<p class="sub" style="margin-top:6px">京都、佛羅倫斯、伊斯坦堡目前只能從 1500 年開始。</p>' : ''}` : ''}
  <h3>出生地</h3>${placePick(card)}
  <p class="sub" style="margin-top:6px">${esc(pl.d)}。</p>
  <h3>性別</h3><div class="seg">${card('g', 'm', '男')}${card('g', 'f', '女')}</div>
  <p class="sub" style="margin-top:6px">歷史寫實：時代對性別的限制都在，但可以付出代價突破。</p>
  <h3>生日</h3><div class="field"><select id="bm" aria-label="出生月份">${monOf(pl).map((m, i) => `<option value="${i}" ${NG.bm === i ? 'selected' : ''}>${m}</option>`).join('')}</select><select id="bd" aria-label="出生日">${Array.from({length: 30}, (_, i) => `<option value="${i + 1}" ${NG.bd === i + 1 ? 'selected' : ''}>${i + 1} 日</option>`).join('')}</select></div>
  <h3>選一個你想要的個性</h3><div class="opt">${Object.entries(FS.TR).map(([k, t]) => card('trait', k, t.n, t.d)).join('')}</div>
  <div class="fate"><h4>命盤</h4>
   <p style="margin:0 0 6px">${esc(F.n)}，${F.by} 年${monOf(pl)[NG.bm]}${NG.bd}日生，${zodLab(pl, zod)}。生於${esc(cl.n)}：${esc(cl.d)}。</p>
   <p class="sub" style="margin:0 0 6px">個性：${F.tr.map(t => FS.TR[t].n).join('、')}${F.born.length ? '・天生：' + F.born.map(t => FS.BORN[t].n).join('、') : ''}${F.edu ? '・家裡會讓你讀書' : '・家裡沒有餘力讓你讀書'}${F.heir ? '・家中有一件' + FS.IT[F.heir].n : ''}</p>
   <p class="sub" style="margin:0 0 6px"><b>長大以後的樣子：</b>${esc(lookPara(L, F.born))}${L.voice ? esc(L.voice) + '，' + esc(L.habit) + '。' : ''} <button class="mini" data-relook style="width:auto;padding:0 8px">換個長相</button></p>
   <h4 style="margin-top:12px">天賦 ${NG.picks.length}/3</h4>
   ${NG.picks.length ? `<div class="traits" style="margin-bottom:8px">${NG.picks.map(k => `<span class="trait">${FS.TAL[k].n} <small>${FS.TAL[k].d}</small></span>`).join('')}</div>` : ''}
   ${NG.picks.length < 3 ? `<p class="sub" style="margin:0 0 6px">第 ${NG.picks.length + 1} 次：從三張裡挑一張</p><div class="opt">${NG.offer.map(k => { const t = FS.TAL[k]; return `<button class="card" data-tal="${k}" style="border-color:${t.rar === 3 ? 'var(--gold)' : t.rar === 2 ? '#6b5ca5' : 'var(--line)'}"><b>${t.n}</b><small>${['', '普通', '稀有', '傳說'][t.rar]}${t.cost ? '・有代價' : ''}</small><small>${t.d}</small></button>`; }).join('')}</div>` : ''}
   <h4 style="margin-top:12px">屬性　剩餘點數 ${NG.pts}</h4>
   <div class="attrs">${AK.map(k => { const tb = NG.picks.reduce((v, t) => v + ((FS.TAL[t].a || {})[k] || 0), 0); const v = clamp(F.a[k] + (NG.alloc[k] || 0) + tb, 1, 100); return `<div style="align-items:center"><span>${FS.A[k]}</span><span style="display:flex;gap:4px;align-items:center"><button class="mini" data-al="${k}:-1" ${NG.alloc[k] ? '' : 'disabled'} aria-label="減少${FS.A[k]}">−</button><b style="min-width:28px;text-align:center">${v}</b><button class="mini" data-al="${k}:1" ${NG.pts > 0 && (NG.alloc[k] || 0) < 8 ? '' : 'disabled'} aria-label="增加${FS.A[k]}">＋</button></span></div>`; }).join('')}</div>
   <p class="sub" style="margin:4px 0 0">每項最多加 8 點。</p>
   <h4 style="margin-top:12px">從哪裡開始</h4>
   <div class="seg"><button class="card" data-start0="birth" aria-pressed="${NG.start !== 'adult'}"><b>從出生開始</b><small>童年一季一季地過</small></button><button class="card" data-start0="adult" aria-pressed="${NG.start === 'adult'}"><b>十六歲成年開始</b><small>選一個童年方向，直接長大</small></button></div>
   ${NG.start === 'adult' ? `<p class="sub" style="margin:6px 0 4px">童年大多在做什麼？</p><div class="opt">${Object.entries(FS.KIDDIR).map(([k, d]) => `<button class="card" data-kdir="${k}" aria-pressed="${NG.dir === k}"><b>${d.n}</b><small>${d.d}${k === 'study' && !F.edu ? '（家裡沒餘力供你讀書，只能偷學）' : ''}</small></button>`).join('')}</div>` : ''}
   <div class="field"><input id="ngName" value="${esc(F.n)}" maxlength="12" aria-label="名字"></div>
   <button class="go alt" data-reroll>重抽命盤</button>
   <button class="go" data-start ${NG.picks.length < 3 || (NG.start === 'adult' && !NG.dir) ? 'disabled style="opacity:.4"' : ''}>${NG.picks.length < 3 ? '先選完三個天賦' : NG.start === 'adult' && !NG.dir ? '先選童年方向' : '就這樣開始這一生'}</button>
  </div>
  <details style="margin-top:14px"><summary class="sub">在別的裝置玩過？從存檔碼接著玩</summary>${saveBox()}</details>`;
  bindSaveFile();
}
// 出生的場景：時令、時辰、經過、在場的人、家人的反應、取名
function birthScene(pl, cl, fa, mo) {
  const B = FS.BIRTH; if (!B) return `父親${fa.n}，母親${mo.n}。他們給你取名${S.c.n}。`;
  const cn = !!(FS.ERA && FS.ERA[S.place]) || pl.nat === 'ming', tier = cl.life <= .9 ? 'poor' : cl.life <= 1.2 ? 'mid' : 'rich';
  const sub = t => t.replace(/\{fa\}/g, '爹').replace(/\{mo\}/g, '娘').replace(/\{n\}/g, S.c.n);
  const g = cn ? (B.gender['cn_' + S.c.g] || ['']) : [''];
  const sib = S.npcs.find(n => n.rel === '兄弟' || n.rel === '姊妹');
  const lines = [
    `${(cn ? B.season.cn : B.season.gen)[S.m]}。${pick(B.time)}，${sub(pick(B.how))}`,
    sub(pick(B.who[tier])) + (pick(g) ? sub(pick(g)) : ''),
    sub(pick(B.react[tier])) + (S.fant >= 2 ? pick(B.omen) : ''),
    `父親${fa.n}，${npcAge(fa)} 歲；母親${mo.n}，${npcAge(mo)} 歲。` + (sib ? pick(B.sib).replace('{s}', sib.g === 'm' ? '哥哥' + sib.n : '姊姊' + sib.n).replace('{sa}', npcAge(sib)) : ''),
    cn ? sub(pick(B.name[tier])) : `他們給你取名${S.c.n}。`
  ];
  return lines.filter(Boolean).join('\n');
}
// 十六歲成年開始：依童年方向一次把十年過完（2026-12-09，使用者選的做法：先選方向，再跳到 16 歲）
function skipChildhood(dir) {
  const D = FS.KIDDIR[dir], c = S.c, P0 = P(), clsId = P0.cls[c.cls].id;
  const acts = P0.kid._all.concat(P0.kid[clsId] || []).filter(k => k.sk && (!k.need || (k.need.edu === undefined || !!c.edu === !!k.need.edu)) && !(k.need && (k.need.flag || k.need.rel || k.need.sk || k.need.alone)));
  const own = D.cls ? (P0.kid[clsId] || []).filter(k => k.sk) : [];
  const dad = (P0.kidDad || {})[clsId];
  const learn = dir !== 'study' || c.edu ? 1 : .5;
  QUIET = 1; try { for (let i = 0; i < 40; i++) {
    const r = Math.random();
    if (r < .6) { for (const k in D.sk) gainSk(k, D.sk[k] * learn * (.6 + Math.random() * .6)); }
    else if (r < .8 && (own.length || dad)) { if (own.length) { const k = pick(own); for (const x in k.sk) gainSk(x, k.sk[x]); } if (dad && FS.SK[dad[0]]) gainSk(dad[0], 4); }
    else if (acts.length) { const k = pick(acts); for (const x in k.sk) gainSk(x, k.sk[x]); }
  } } finally { QUIET = 0; }
  for (const k in D.a || {}) c.a[k] = clamp(c.a[k] + D.a[k], 1, 100);
  S.mSk = {};
  const mem = [];
  if (dir === 'study' && !c.edu) mem.push(pick(D.nomem)); else mem.push(...[...D.mem].sort(() => Math.random() - .5).slice(0, 2));
  if (dad && dir === 'craft') mem.push(dad[1]);
  const big = pick(FS.KIDBIG); mem.push(big.t);
  // 兒時玩伴
  let fr = null; if (Math.random() < .7) { S.y = Math.floor((c.bT + 16 * 12) / 12); S.m = (c.bT + 16 * 12) % 12; fr = makeNpcFrom({g: 'any', age: [15, 17], rel: '朋友', love: 45}); fr.role = '兒時玩伴'; mem.push(`${fr.n}是你從小一起長大的玩伴，${fr.g === 'f' ? '她' : '他'}${pick(['跟你一起挨過先生的打', '分過你半個饅頭', '跟你在河邊結拜過', '替你擔過一回罪'])}。`); }
  // 時間跳到十六歲生日那個月；這段時間的史事算已經發生過
  const t16 = c.bT + 16 * 12; S.y = Math.floor(t16 / 12); S.m = t16 % 12;
  for (const h of FS.hist[S.place] || []) if (S.y > h.y || (S.y === h.y && S.m > (h.m || 0))) S.hist[h.id] = 1;
  push({k: 'yr', t: `${S.y} 年・16 歲`});
  say(`十六年一晃就過去了。這些年，你大多${D.life}。\n` + mem.join('\n'), {fx: big.fx && Object.keys(big.fx).length ? big.fx : null});
  apply(big.fx);
  const top = Object.entries(c.sk).sort((a, b) => b[1] - a[1]).slice(0, 3).filter(([, v]) => v >= 3).map(([k, v]) => `${FS.SK[k][0]} ${Math.floor(v)}`);
  if (top.length) sys(`童年學會的本事：${top.join('、')}。`);
  S.ap = 3; S.meDone = 0; S.adv = 0;
  yearly();
}
function startGame() {
  const pl = FS.places[NG.place], F = NG.fate, cl = pl.cls[F.ci];
  const nm = ($('ngName').value || '').trim() || F.n;
  const sur = pl.sur.find(s => nm.startsWith(s)) || F.sur;
  const zod = zodFor(pl, F.by, NG.bm);
  S = {v: 2, place: NG.place, home: NG.place, y: F.by, m: NG.bm, gen: 1, nid: 1, npcs: [], bag: {}, f: {}, k: {}, seen: {}, q: [], opps: [], log: [], ach: {}, dyn: [], pend: null, org: {}, assets: [], perks: {}, renown: 0, fant: NG.fant, ap: 3, routine: null, made: [], moves: [], hist: {}, prev: null, c: null};
  S.c = {bp: NG.place, n: nm, sur, g: NG.g, bT: F.by * 12 + NG.bm, bd: NG.bd, zod, zb: zbFor(pl, zod), cls: F.ci, born: F.born, tr: F.tr.slice(), a: F.a, sk: {}, h: 90, s: 10, r: cl.rep || 0, w: cl.wl, car: null, rank: 0, cxp: 0, edu: F.edu, ori: NG.ori && NG.ori !== 'rand' ? NG.ori : rollOri(), oriK: NG.ori && NG.ori !== 'rand' ? 1 : 0, look: F.look, nick: '', aim: null, aimDone: [], br: null, brY: 0, widow: 0, lifeMod: 0, alone: 0};
  S.c.tal = NG.picks.slice();
  for (const k of AK) S.c.a[k] = clamp(S.c.a[k] + (NG.alloc[k] || 0) + S.c.tal.reduce((v, t) => v + ((FS.TAL[t].a || {})[k] || 0), 0), 1, 100);
  applyTalStart();
  if (F.heir) gain(F.heir);
  const fa = mkNpc({n: pl.name(sur, pick(pl.m)), sur, g: 'm', bT: S.c.bT - (22 + rnd(12)) * 12, rel: '父親', love: 55, ori: 'het'});
  let moNm = npcName('f'); const given = (n, sr) => n.includes('・') ? n.split('・')[0] : n.slice((sr || '').length); for (let k = 0; k < 12 && given(moNm.n, moNm.sur) === given(nm, sur); k++) moNm = npcName('f'); // 母親別和孩子同名
  const mo = mkNpc({n: moNm.n, sur: moNm.sur, g: 'f', bT: S.c.bT - (18 + rnd(9)) * 12, rel: '母親', love: 65, ori: 'het'});
  S.npcs.push(fa, mo);
  if (F.sib) { const g = Math.random() < .5 ? 'm' : 'f'; S.npcs.push(mkNpc({n: pl.name(sur, pick(g === 'm' ? pl.m : pl.f)), sur, g, bT: S.c.bT - (1 + rnd(5)) * 12, rel: g === 'm' ? '兄弟' : '姊妹', love: 45})); }
  $('new').classList.remove('on');
  for (const c of FS.hist[S.place] || []) if (S.y > c.y || (S.y === c.y && S.m > (c.m || 0))) S.hist[c.id] = 1; // 轉生到後來的年代：之前的史事算已經發生過
  push({k: 'yr', t: `${S.y} 年・${regOf(pl, S.place)}`});
  say(`${S.y} 年${MN(S.m)}${S.c.bd}日，你生在${pl.n}的${cl.n}。${cl.d}。`);
  say(birthScene(pl, cl, fa, mo));
  if (NG.start === 'adult' && FS.KIDDIR[NG.dir]) { skipChildhood(NG.dir); if (ROOM) ROOM.applyStart(); finish(); return; }
  say('幼年會一年一年地過，遇到重要的事時由你決定。六歲以後一季做一件事；十六歲成年後，每個月有三點行動力。');
  if (ROOM) ROOM.applyStart();
  finish();
}

function applyTalStart() {
  if (tal('t_past')) { const ks = SKK.slice().sort(() => Math.random() - .5).slice(0, 3); for (const k of ks) S.c.sk[k] = Math.max(S.c.sk[k] || 0, 15); }
  if (tal('t_patron')) S.q.push({built: 'patron', at: S.c.bT + (20 + rnd(15)) * 12});
}

function monthChecks() {
  const e = examInfo(); if (!e) return;
  if (e.ok) { if (!S.opps.some(o => o.exam)) { const ends = e.n === '院試' && S.m === 2 ? 2 : 1; S.opps.push({exam: 1, t: `赴考${e.n}`, exp: T() + ends - 1}); /* 考期最後一個月月底就收掉，免得留下按了沒反應的機會 */ sys(`${e.n}開考了！到「機會」或「職涯」赴考，考期只有 ${ends} 個月。`); S.ffStop = 1; } return; }
  const nm = (S.m + 1) % 12, ny = S.y + (S.m === 11 ? 1 : 0); const nx = examInfo(ny, nm);
  if (nx && nx.ok) { sys(`下個月就是${nx.n}了。這個月多讀點書，好好準備。`); S.ffStop = 1; }
}

/* ---------- 時間推進 ---------- */
function canAct() { return S && !S.pend && !S.dead && !S.over && !S.fight; }
function snapshot() { const p = S.prev; S.prev = null; S._snap = JSON.stringify(S); S.prev = p; }
const blocked = () => !S || S.pend || S.fight || S.dead || S.over;
// 推進流程：成年人在行動力用完時結束本月；童年與幼年依 S.adv 走完應走的月份
function flow() {
  let guard = 0;
  while (!blocked() && guard++ < 60) {
    if (S.exp) { tripStep(); continue; }
    if (S.trav && !S.meDone) { S.meDone = 1; S.prev = S._snap || S.prev; S._snap = null; monthly(); continue; }
    if (stage() === 'adult' && !S.meDone && S.ap > 0 && !S.adv) break;
    if (stage() !== 'adult' && !S.adv && !S.meDone) break;
    if (!S.meDone) { S.meDone = 1; S.prev = S._snap || S.prev; S._snap = null; monthly(); continue; }
    if (SCR && SCR.extra()) continue; /* 同一個月還有別的劇本到期，接著出 */
    S.meDone = 0; S.m++; if (S.m > 11) { S.m = 0; S.y++; }
    S.ap = 3; S.mw = 0; S.mSk = {}; if (S.adv) S.adv--; jailTick();
    if (S.m === 0) push({k: 'yr', t: `${S.y} 年・${S.y - Math.floor(S.c.bT / 12)} 歲`}); // 這一年會滿幾歲（過年那天還沒過生日，用實歲會少一歲）
    if (S.m === S.c.bT % 12) yearly();
    if (!S.dead) monthChecks();
    if (stage() === 'adult' && S.adv) S.adv = 0;
  }
}
function monthly() {
  const c = S.c; idTags(); // 記下會跟著人走的身分（樂籍、賤役、宦官）
  // 家用開銷
  if (stage() === 'adult' && (!E.npcBy(['父親', '母親']) || c.alone || S.npcs.some(n => n.alive && n.rel === '配偶'))) {
    const kids = S.npcs.filter(n => n.alive && n.child).length, sp = S.npcs.some(n => n.alive && (n.rel === '配偶')) ? 1 : 0;
    let cost = .28 * (1 + sp + kids * .4) * CP().cls[c.cls].life * (S.assets.some(a => a.id === 'house') ? .8 : 1);
    if (c.w >= cost) c.w -= cost; else { c.w = 0; apply({h: -6, s: 6}); if (Math.random() < .3) sys('家裡揭不開鍋了，你餓著肚子過了幾天。'); }
  }
  // 收入：田租、資產
  let inc = 0; for (const a of S.assets) inc += a.inc || 0;
  const cl = CP().cls[c.cls]; if (cl.rent && stage() === 'adult') inc += cl.rent;
  if (S.f.lowRent !== undefined && T() - S.f.lowRent < 36 && CP().cls[c.cls].id === 'tenant') inc += .12;
  if (S.debt && S.m === 9) { const pay = Math.min(c.w, S.debt); c.w -= pay; S.debt -= pay; sys(pay ? `秋收了，你還給地主 ${fmtW(pay)} ${curN()}。` : '秋收了，你還不起地主的債。'); if (S.debt > 0) { apply({s: 8, r: -2}); S.debt = Math.round(S.debt * 1.3 * 100) / 100; } }
  c.w += inc;
  // 自然變化
  const a = age();
  if (a < 40 && c.h < 92) apply({h: 2}); else if (a >= 40) apply({h: (S.perks.healthy ? -.5 : a >= 55 ? -1.2 : -.7) * (tal('t_long') ? .5 : 1)});
  if (has('cont')) apply({s: -1});
  if (has('drunk')) apply({h: -.5, s: -1});
  if (tal('t_iron') && c.h < 90) apply({h: .6});
  if (tal('t_sickly')) apply({h: -.6});
  if (has('amb') && c.car && c.rank < 1 && a > 25) apply({s: 1});
  if (S.bag.cat || S.f.cat !== undefined) apply({s: -.5});
  if (c.s >= 100) { apply({h: -20, s: -50, r: -4}); say('壓力終於壓垮了你。你大病一場，整個人消沉了好一陣子。', {fx: {h: -20, s: -50}}); if (Math.random() < .3) addTrait('drunk'); }
  if (c.h <= 0) { die(a < 16 ? '夭折' : '積勞成疾，病逝'); return; }
  // 機會過期
  const before = S.opps.length; S.opps = S.opps.filter(o => o.exp > T()); if (S.opps.length < before) sys('有機會過期了。');
  awayMonth(); if (S.trav) { roadMonth(); return; }
  worldMonth(); if (S.pend || S.fight || S.dead) return;
  if (SCR && SCR.month(true)) return; /* 劇本：轉折點、世界版本收場、要緊的劇本事件（排在連續劇情之前） */
  // 月底事件
  ceraCheck();
  if (S.q.some(q => q.at <= T())) { runQ(); return; }
  const h = histDue(); if (h) { showCard(h); return; }
  if (SCR && SCR.month(false)) return; /* 其餘的劇本事件 */
  if (!S.ended && T() >= 1912 * 12 + 1) { endQing(); return; }
  if (FS.GAMBLE && gbMonth()) return;
  if (TALK && TALK.month()) return;
  if (stage() === 'adult' && (S.staff || []).length && Math.random() < Math.min(.1, .03 + .015 * S.staff.length) && staffEv()) return;
  if (stage() !== 'baby' && Math.random() < (stage() === 'adult' ? .12 : .05) && npcCall()) return;
  if (stage() !== 'baby' && Math.random() < (stage() === 'adult' ? .2 : .08)) drawCard(null);
}
function histDue() { const list = FS.hist[S.place] || []; for (const c of list) { if (S.hist[c.id]) continue; if (S.y > c.y || (S.y === c.y && S.m >= (c.m || 0))) { S.hist[c.id] = 1; if (c.when && !meets(c.when)) continue; c.hist = 1; return c; } } return null; }
function runQ() {
  const i = S.q.findIndex(q => q.at <= T()); if (i < 0) return; const q = S.q.splice(i, 1)[0];
  if (q.built) return BUILT[q.built](q);
  const c = CARD[q.id]; if (c && c.place && c.place !== S.place) { S.q.push({id: q.id, at: T() + 3}); return; } /* 在地故事：人不在那座城就先擱著，回去再接下去 */
  if (c && (!c.when || meets(c.when))) showCard(c);
}
function yearly() {
  const c = S.c, a = age();
  c.aY = {};
  { const e = S.econ = Math.round((.8 + Math.random() * .4) * 100) / 100; if (a >= 16) { if (e < .88) sys('今年年景不好，各行各業的生意都清淡。'); else if (e > 1.12) sys('今年年景好，市面上銀錢流通，生意興旺。'); } }
  if (a === 6) sys('你六歲了。從現在起一季做一件事，童年的選擇會決定你以後能走哪些路。');
  if (a === 16) { sys('你成年了。每個月有三點行動力，可以外出、工作、結交朋友。到「角色」可以選一個人生志向。'); S.ffStop = 1; if (!c.aim) S.q.push({built: 'aim', at: T()}); }
  if ([30, 45, 60].includes(a)) S.q.push({built: 'aim', at: T(), change: 1});
  // 離開的雇工：不再算雇工，變回朋友或舊識
  for (const n of S.npcs) if (n.stf && n.alive && !(S.staff || []).some(s => s.id === n.stf) && !Object.values(S.cities || {}).some(k => (k.staff || []).some(s => s.id === n.stf))) { n.stf = 0; n.rel = n.love >= 40 ? '朋友' : '舊識'; }
  // NPC
  for (const n of S.npcs) {
    if (!n.alive) continue; const na = npcAge(n);
    const p = (na < 6 ? .05 : na < 40 ? .006 : .006 + (na - 40) * .0065) * (tal('t_lonely') && !['朋友', '舊識', '心儀對象', '婚約對象', '舊情人', '恩客', '棋友'].includes(n.rel) ? 2.5 : 1);
    if (Math.random() < p) { n.alive = false; if (n.hide) continue; /* 還沒結識的常駐人物，悄悄換人，不必通知 */ sys(`${n.rel}${n.n}過世了，享年 ${na} 歲。`); apply({s: n.love > 40 ? 14 : n.res && n.love < 20 ? 0 : 4}); if (n.rel === '配偶') { c.widow = 1; sys('你成了寡居之人。'); } if (n.rel === '伴侶') sys('你只能把這份悲傷藏在心裡。'); }
    else if (n.rel === '心儀對象' && na > 18 && Math.random() < .15) { n.rel = '舊識'; sys(`${n.n}嫁娶了別人。`.replace('嫁娶', n.g === 'f' ? '嫁給' : '娶了')); }
  }
  // 生育
  const sp = S.npcs.find(n => n.alive && n.rel === '配偶' && n.g !== c.g);
  if (sp) { const mom = c.g === 'f' ? a : npcAge(sp); if (mom >= 16 && mom <= 42 && Math.random() < .3 * (c.g === 'f' ? c.h / 100 : 1)) birth(sp); }
  if (S.dead) return;
  // 突破限制
  const car = careerOf();
  if (car && c.br) {
    c.brY++;
    if (c.br === 'disguise') { const p = Math.max(.03, .12 - (attr('cha') + attr('luk')) / 1000 - skl('guile') / 800); if (Math.random() < p) S.q.push({built: 'exposed', at: T()}); }
    if (c.br === 'gossip' && !has('pioneer')) apply({r: -3, s: 3});
    if (c.brY >= 10) addTrait('pioneer');
  }
  const sec = S.npcs.find(n => n.alive && n.rel === '伴侶'); if (sec && Math.random() < .07) S.q.push({built: 'outed', id: sec.id, at: T()});
  // 婚事安排
  const iw = idWed();
  if (iw && iw !== 'jian') { if (idWedDue(iw, a)) S.q.push({built: 'idwed', at: T()}); }
  else if (a >= 16 && a <= 24 && single() && S.place === S.home && !S.trav && !(car && car.cel) && !S.f.noArr && E.npcBy(['父親', '母親']) && Math.random() < (c.g === 'f' ? .38 : .22)) S.q.push({built: 'arr', at: T()});
  idYearly(a);
  // 志向
  if (c.aim && FS.AIM[c.aim].check(S)) { const A = FS.AIM[c.aim]; S.renown += A.rn; c.aimDone.push(c.aim); sys(`志向「${A.n}」達成！家族聲望 +${A.rn}。`); c.aim = null; apply({s: -15}); S.q.push({built: 'aim', at: T() + 1}); }
  // 壽命
  const p = ((a < 16 ? .002 : .004) + (a > 40 ? (a - 40) * .0055 : 0) + (c.h < 30 ? .06 : 0) + (c.lifeMod || 0) * .01) * (tal('t_long') ? .65 : 1);
  if (Math.random() < p) { die(a > 55 ? '壽終正寢' : '急病離世'); return; }
  checkAch();
}
function birth(sp) {
  const c = S.c, g = Math.random() < .5 ? 'm' : 'f';
  const sur = c.g === 'm' ? c.sur : (sp.sur || c.sur);
  const kid = mkNpc({n: P().name(sur, pick(g === 'm' ? P().m : P().f)), sur, g, bT: T(), rel: g === 'm' ? '兒子' : '女兒', child: 1, love: 60, born: newBorn(c.born), plook: c.look});
  S.npcs.push(kid);
  say(`${kid.rel}${kid.n}出生了。`, {fx: {s: -6}}); apply({s: -6});
  if (c.g === 'f') { if (Math.random() < .015) { die('難產'); return; } apply({h: -10}); }
}

/* ---------- 特殊排程事件 ---------- */
const BUILT = {
  arrest() { if (S.jail) return; const z = P().zid || {}; showCard(CARD[S.f.wanted !== undefined ? (z.wanted || 'z_wanted') : (z.arrest || 'z_arrest')]); },
  repay(q) {
    const n = S.npcs.find(x => x.id === q.id); if (!n) return;
    const p = !n.alive ? 0 : (n.tr || []).includes('hon') ? .92 : (n.tr || []).includes('dec') || (n.tr || []).includes('greed') ? .35 : .7;
    if (Math.random() < p) { const back = Math.round(q.amt * (1 + Math.random() * .2) * 100) / 100; apply({w: back}); n.love = clamp(n.love + 6, -100, 100); say(`${n.n}把借的錢還來了，還多帶了兩包點心。`, {fx: {w: back}}); }
    else { n.love = clamp(n.love - 4, -100, 100); apply({s: 4}); say(n.alive ? `當初借給${n.n}的錢，${n.g === 'f' ? '她' : '他'}一直沒提。看來是要不回來了。` : `${n.n}已經不在了，借出去的錢也就算了。`, {fx: {s: 4}}); }
  },
  venture(q) {
    const n = S.npcs.find(x => x.id === q.id), x = Math.random(), nm = n ? n.n : '合夥人';
    const m = x < .3 ? 0 : x < .55 ? .6 : x < .85 ? 1.6 : 2.6, back = Math.round(q.amt * m * (S.econ || 1) * 100) / 100;
    if (back) apply({w: back}); if (n && m >= 1.6) n.love = clamp(n.love + 8, -100, 100);
    say(m === 0 ? `和${nm}合夥的買賣賠光了。${nm}躲了你好幾天，最後才來低頭賠不是。` : m < 1 ? `和${nm}合夥的買賣勉強撐住，拿回了一部分本錢。` : m < 2 ? `和${nm}合夥的買賣賺了！分到的錢比本錢多出一大截。` : `和${nm}合夥的買賣大賺了一筆，連你自己都沒想到。`, {fx: back ? {w: back} : {s: 6}}); if (!back) apply({s: 6});
  },
  heart(q) {
    const n = S.npcs.find(x => x.id === q.id); if (!n || !n.alive || !single() || n.wed) return;
    const same = n.g === S.c.g;
    let t = `每次見到${n.n}，你的心跳都快了一拍。${n.look ? `你總會不自覺地看${n.g === 'f' ? '她' : '他'}${n.look.includes('眼') ? '的眼睛' : '笑的樣子'}。` : ''}`;
    if (same && !S.c.sameK) t += `\n你從沒想過自己會對${S.c.g === 'm' ? '男子' : '女子'}動心。這件事，你還不知道該對誰說。`;
    if (same) S.c.sameK = 1;
    S.pend = {built: 'heart', id: n.id};
    push({k: 'ev', t, ch: ['試著接近', '把這份心思壓下去'], sub: ['之後可以在「人際」追求', '']});
  },
  arr() {
    if (!single()) return;
    const g = S.c.g === 'm' ? 'f' : 'm';
    const n = mkNpc({g, bT: T() - (age() + (g === 'm' ? rnd(8) : -rnd(4))) * 12, rel: '婚約對象', love: 15, ori: 'het'});
    if (npcAge(n) < 16) n.bT = T() - 16 * 12;
    S.npcs.push(n);
    S.pend = {built: 'arr', id: n.id};
    push({k: 'ev', t: `${idWed() === 'jian' ? pick(IDT().jianArr) + '\n' : ''}${TX('arr')}，對方是${n.n}，${npcAge(n)} 歲，${n.look}。${S.npcs.some(x => x.alive && x.g === S.c.g && ['心儀對象', '伴侶'].includes(x.rel)) ? '\n你心裡清楚，這不是你想要的人生。' : ''}`, ch: ['聽從家裡的安排', '拒絕這門親事'], sub: ['', '父母會很生氣']});
  },
  exposed() {
    const c = careerOf(); const f = {r: -40, s: 30, w: -Math.round(S.c.w * .3)}; apply(f);
    say(`你的真實身分被識破了。${c ? c.n + '這條路' : '一切'}從此斷絕，家族也跟著蒙羞。`, {fx: f}); S.c.car = null; S.c.rank = 0; S.c.br = null;
  },
  outed(q) {
    const n = S.npcs.find(x => x.id === q.id); if (!n || !n.alive) return;
    const f = {r: -25, s: 22}; apply(f);
    say(`你和${n.n}的關係被人撞見了。流言傳遍了街坊，族裡的長輩也找上門來。`, {fx: f});
    S.pend = {built: 'outed', id: n.id}; push({k: 'ev', t: '接下來怎麼辦？', ch: ['不管別人怎麼說，繼續在一起', '為了彼此，忍痛分開']});
  },
  aim(q) {
    const opts = Object.keys(FS.AIM).filter(k => !S.c.aimDone.includes(k));
    const cand = []; while (cand.length < 3 && opts.length) cand.push(opts.splice(rnd(opts.length), 1)[0]);
    S.pend = {built: 'aim', cand};
    push({k: 'ev', t: q.change ? `${age()} 歲了。回頭看看這些年，你想為接下來的日子換個方向嗎？` : '你開始想，這輩子究竟要成為什麼樣的人。', ch: cand.map(k => FS.AIM[k].n).concat(q.change && S.c.aim ? ['維持原本的志向'] : []), sub: cand.map(k => FS.AIM[k].d).concat([''])});
  },
  buyRare(q) {
    S.pend = {built: 'buyRare', id: q.id, price: q.price};
    push({k: 'ev', t: `「這是${FS.IT[q.id].n}。」他壓低聲音，「${FS.IT[q.id].d.replace('奇物：', '')}。只要 ${fmtW(q.price)} ${curN()}。」`, ch: [`買下（${fmtW(q.price)} ${curN()}）`, '轉身離開'], cls: 'lore'});
  },
  patron() {
    if (S.dead) return; const n = makeNpcFrom({g: 'any', age: [40, 65], rel: '恩人', love: 60});
    const car = careerOf();
    say(`一位素不相識的${n.g === 'm' ? '老先生' : '老夫人'}${n.n}派人請你過府。${n.g === 'm' ? '他' : '她'}說年輕時受過你祖上的恩惠，一直想報答。${car ? `聽說你在做${car.n}，${n.g === 'm' ? '他' : '她'}替你引薦了好幾位行家。` : ''}臨走時，又塞給你一包銀子。`, {fx: {w: 15, r: 6}, tag: '貴人'});
    apply({w: 15, r: 6}); if (car && S.c.rank < car.r.length - 1) { S.c.cxp += 8; }
    for (const k of ['talk', 'trade', 'read']) gainSk(k, 3);
  },
  fightEnd() {}
};
/* ---------- 賭坊（第一批，資料在 data/gamble.js；只在中國各城啟用） ---------- */
const GB = () => FS.GAMBLE;
function gbC() { const c = S.c; c.gb = c.gb || {n: 0, net: 0, best: 0, worst: 0, sess: 0, v: {}, a: 0}; return c.gb; }
const gbT = id => GB().tiers.find(t => t.id === id);
const gbU = () => { const t = gbT(S.gbs.tier); return t.bets[1]; };
function gbBanker() { try { const n = resNpc('banker'); return n && !n.hide ? n : null; } catch (e) { return null; } }
function gbTierOK(t) {
  if (age() < t.age) return false;
  if (t.id === 'hall') return (gbC().v[S.place] || 0) >= 10 || S.c.w >= 20;
  if (t.id === 'vip') { const b = gbBanker(); return (b && b.love >= 40) || S.c.w >= 200; }
  return true;
}
const gbGames = tid => GB().games.filter(g => g.tiers.includes(tid) && (!g.y || (S.y >= g.y[0] && S.y <= g.y[1])) && (!g.place || g.place.includes(S.place)) && (!g.mo || g.mo.includes(S.m)) && (!g.av || g.av.some(([y0, pl]) => S.y >= y0 && (!pl || pl.includes(S.place)))));
function gbAsk(t, opts, o) { S.pend = {built: 'gb', a: opts.map(x => x[1])}; push(Object.assign({k: 'ev', t, ch: opts.map(x => x[0]), sub: opts.map(x => x[2] || ''), dis: opts.map(x => !!x[3]), tag: '賭坊'}, o || {})); }
function gbOpen() {
  S.gbs = {r: 0, net: 0, mult: 1, sit: {}}; const g = gbC(); g.sess++; g.v[S.place] = (g.v[S.place] || 0) + 1; g.a += 2; g.last = T();
  gbTiers();
}
function gbTiers() {
  const opts = GB().tiers.map(t => { const ok = gbTierOK(t); const b = t.bets; return [t.n, 'tier:' + t.id, ok ? `押注 ${fmtW(b[0])}–${b[3] === 'all' ? '不設上限' : fmtW(b[3]) + ' ' + curN()}` : (age() < t.age ? '年紀太小，進不去' : t.why), !ok]; });
  opts.push(['交給角色', 'quick', '隨手押一把，輸贏就看這一下'], ['離開', 'leave']);
  gbAsk(`身上有 ${fmtW(S.c.w)} ${curN()}。你要往哪裡坐？`, opts);
}
function gbGameMenu() {
  const t = gbT(S.gbs.tier), gs = gbGames(t.id);
  if (gs.length === 1 && !S.gbs.game) { S.gbs.game = gs[0].id; return gbKind(); }
  gbAsk(`${t.n}：${t.d}。`, gs.map(g => [g.n, 'game:' + g.id, g.d]).concat([['換一桌', 'tiers'], ['離開', 'leave']]));
}
function gbBets(kind) {
  const t = gbT(S.gbs.tier), m = S.gbs.mult, mj = S.gbs.game === 'mj', need = mj ? 8 : 1;
  const opts = t.bets.filter(b => !(mj && b === 'all')).map(b => b === 'all' ? [`全押（${fmtW(S.c.w)} ${curN()}）`, 'bet:all', '', S.c.w < t.bets[0]] : [mj ? `底注 ${fmtW(b * m)} ${curN()}` : `押 ${fmtW(b * m)} ${curN()}`, 'bet:' + b, mj ? `要帶 ${fmtW(b * m * need)} ${curN()}上桌；和得大或放炮，一把能輸贏十幾注` : m > 1 ? '加倍' : '', S.c.w < b * m * need]);
  if (opts.every(o => o[3])) return gbBroke();
  gbAsk(`${mj ? '打多大的底？' : '押多少？'}${m > 1 ? '（說好了這把加倍）' : ''}`, opts.concat([['不押了', 'menu']]));
}
function gbBroke() {
  const t = gbT(S.gbs.tier), opts = [['離開', 'leave']];
  if (S.gbs.tier !== 'street') opts.unshift(['跟放印子錢的借', 'loan', `借 ${fmtW(gbLoanAmt())} ${curN()}，每月一成利`], ['換到小一點的桌子', 'tiers']);
  gbAsk(`你摸摸口袋，連${t.n}最小的一注都押不起了。`, opts);
}
function gbKind() {
  const g = S.gbs.game;
  if (g === 'dx') {
    const d = [1 + rnd(6), 1 + rnd(6), 1 + rnd(6)]; S.gbs.pre = d;
    let hint = '';
    if ((S.c.leg || []).includes('tingtou') && Math.random() < .7) { const tri = d[0] === d[1] && d[1] === d[2], sum = d[0] + d[1] + d[2]; hint = `\n你側耳一聽，${tri ? '三顆骰子撞得齊整整的——當心是圍骰' : sum >= 11 ? '骰子滾得發沉——這把多半是大' : '有一顆骰子發飄——這把多半是小'}。`; }
    return gbAsk(`莊家搖了搖骰盅，往桌上一扣：「買定離手！」${hint}`, [['押大', 'kind:big', '十一到十七點，賠一倍'], ['押小', 'kind:small', '四到十點，賠一倍'], ['押圍骰', 'kind:tri', '三顆同點，賠三十倍'], ['不押了', 'menu']]);
  }
  if (g === 'fan') return gbAsk('攤官抓了一把銅錢扣在碗底：「開攤了，請下注！」', [1, 2, 3, 4].map(i => [`押${GB().num[i]}番`, 'kind:f' + i, '中了賠三倍，抽頭另計']).concat([['押一二角', 'kind:j12', '一或二都算贏，賠一倍'], ['押三四角', 'kind:j34', '三或四都算贏，賠一倍'], ['不押了', 'menu']]));
  if (g === 'cri') return gbCri();
  if (g === 'pg' || g === 'mj') { S.gbs.kind = g; return gbBets(); }
}
const gbDiceTxt = d => d.map(x => GB().num[x]).join('、');
function gbReveal(bet) {
  const s = S.gbs, t = gbT(s.tier); let win = 0, txt = '';
  if (s.game === 'pg') return pgDeal(bet);
  if (s.game === 'mj') return mjStart(bet);
  if (s.game === 'dx') {
    const d = s.pre || [1 + rnd(6), 1 + rnd(6), 1 + rnd(6)], sum = d[0] + d[1] + d[2], tri = d[0] === d[1] && d[1] === d[2]; s.pre = null;
    const res = tri ? '圍骰' : sum >= 11 ? '大' : '小';
    if (s.kind === 'tri') win = tri ? bet * 30 : -bet; else win = !tri && ((s.kind === 'big') === (sum >= 11)) ? bet : -bet;
    txt = `骰盅一掀：${gbDiceTxt(d)}，${sum} 點，${res}！${tri && s.kind !== 'tri' ? '莊家通殺。' : ''}`;
  } else if (s.game === 'fan') {
    const n = 20 + rnd(60), rem = n % 4 || 4, com = GB().fanCom[s.tier] || .1;
    let hit = false, pay = 0;
    if (s.kind[0] === 'f') { hit = +s.kind[1] === rem; pay = 3; } else { hit = s.kind.slice(1).includes(String(rem)); pay = 1; }
    win = hit ? Math.round(bet * pay * (1 - com) * 1000) / 1000 : -bet;
    txt = `開碗！攤官用竹籤四個一數，${n} 枚錢，最後剩下${GB().num[rem]}枚——${GB().num[rem]}番。${hit ? `你贏了，攤館抽了${Math.round(com * 100)}%的頭。` : ''}`;
  }
  gbSettle(win, txt);
}
function gbSettle(win, txt) {
  const s = S.gbs, g = gbC();
  win = Math.round(win * 1000) / 1000; s.r++; s.net += win; s.mult = 1; g.n++; g.net += win; g.a += .6;
  if (win > g.best) g.best = win; if (win < g.worst) g.worst = win;
  apply({w: win}); say(txt, {fx: {w: win}, tag: '賭坊'});
  gbAfter();
}
function gbAfter() {
  const s = S.gbs; if (!s) return;
  if (s.r >= 10) { say('雞叫了，賭坊要收攤了。夥計把你們一個個請出門。'); return gbEnd(); }
  if (Math.random() < .2 && gbSit()) return;
  gbMenu();
}
function gbMenu() {
  const s = S.gbs, opts = [];
  if (s.game === 'cri') return gbCri();
  if (s.bet && s.kind) { const b = s.bet === 'all' ? S.c.w : s.bet * s.mult; opts.push([`照樣再來（${gbKindN()}・${fmtW(b)}）`, 'again', '', S.c.w < b * (s.game === 'mj' ? 8 : 1) || S.c.w <= 0]); }
  opts.push(['換個押法', 'game:' + s.game], ['換一桌', 'tiers'], ['離開', 'leave']);
  gbAsk(`這一趟${s.net > 0 ? `贏了 ${fmtW(s.net)}` : s.net < 0 ? `輸了 ${fmtW(-s.net)}` : '不輸不贏'}，身上還有 ${fmtW(S.c.w)} ${curN()}。（第 ${s.r} 把，最多 10 把）`, opts);
}
function gbKindN() { const k = S.gbs.kind; return {big: '押大', small: '押小', tri: '押圍骰', j12: '一二角', j34: '三四角', pg: '牌九', mj: '再打一把'}[k] || (k && k[0] === 'f' ? `${GB().num[+k[1]]}番` : ''); }
function gbSit() {
  const s = S.gbs, x = {S, tier: s.tier, game: s.game, net: s.net, r: s.r, u: gbU(), tal};
  const pool = GB().sit.filter(c => !s.sit[c.id] && (!c.need || c.need(x)));
  if (!pool.length) return false;
  const c = pickW(pool, c => (c.w || 1) * (c.good && tal('t_gamble') ? 2 : 1)); s.sit[c.id] = 1;
  const chs = c.ch.filter(o => !o.need || o.need(x));
  S.pend = {built: 'gbsit', id: c.id, map: chs.map(o => c.ch.indexOf(o))};
  push({k: 'ev', t: c.t, ch: chs.map(o => o.l), tag: '賭坊'});
  return true;
}
function gbWu(o, u) { if (!o) return o; o = Object.assign({}, o); if (o.fx && o.fx.wu) { o.fx = Object.assign({}, o.fx); o.fx.wa = Math.round(o.fx.wu * u * 1000) / 1000; if (o.fx.wa < 0) o.fx.wa = -Math.min(S.c.w, -o.fx.wa); delete o.fx.wu; } if (o.ok) o.ok = gbWu(o.ok, u); if (o.no) o.no = gbWu(o.no, u); return o; }
function gbLoanAmt() { const t = gbT(S.gbs ? S.gbs.tier : 'house'); return t.bets[2] === 'all' ? 100 : t.bets[2] * 2; }
function gbLoan() { const a = gbLoanAmt(), c = S.c; c.gbD = c.gbD || {amt: 0, miss: 0}; c.gbD.amt = Math.round((c.gbD.amt + a) * 100) / 100; S.f.gb_debt = S.f.gb_debt ?? T(); apply({w: a}); sys(`你借了 ${fmtW(a)} ${curN()} 的印子錢。現在共欠 ${fmtW(c.gbD.amt)} ${curN()}，每月一成利。`); }
function gbEnd() {
  const s = S.gbs; if (!s) return; S.gbs = null; const g = gbC();
  if (s.r) {
    if (s.net > (g.bestS || 0)) g.bestS = s.net; if (s.net < (g.worstS || 0)) g.worstS = s.net;
    const w0 = S.c.w - s.net;
    if (s.net < 0 && w0 > 0 && -s.net >= w0 * .3) { for (const n of S.npcs) if (n.alive && ['配偶', '父親', '母親'].includes(n.rel)) n.love = clamp(n.love - 8, -100, 100); sys('這一趟輸掉了三成以上的家當。家裡人知道了，好些天沒給你好臉色。'); }
    if (s.net < 0 && S.f.gb_addict !== undefined) apply({s: 4});
  }
  me(s.r ? (s.net > 0 ? `揣著贏來的 ${fmtW(s.net)} ${curN()}離開賭坊。` : s.net < 0 ? `輸了 ${fmtW(-s.net)} ${curN()}，悶著頭走出賭坊。` : '不輸不贏，拍拍衣服走出賭坊。') : '在賭坊裡轉了一圈，沒有下注就走了。');
  if (!S.f.gb_addict && g.a >= 20) { S.f.gb_addict = T(); sys('你發覺自己一閒下來就想往賭坊跑。你染上賭癮了。'); }
}
function gbDo(a) {
  const s = S.gbs; if (!s || !a) return;
  const [k, v] = a.split(':');
  if (k === 'leave') return gbEnd();
  if (k === 'quick') { S.gbs = null; return gambleQuick(); }
  if (k === 'tiers') { s.game = null; s.kind = null; s.bet = null; return gbTiers(); }
  if (k === 'tier') { s.tier = v; s.game = null; s.kind = null; s.bet = null; s.cri = null; return gbGameMenu(); }
  if (k === 'game') { s.game = v; s.kind = null; s.bet = null; return gbKind(); }
  if (k === 'menu') return gbMenu();
  if (k === 'kind') { s.kind = v; return gbBets(); }
  if (k === 'bet') { s.bet = v === 'all' ? 'all' : +v; const b = v === 'all' ? S.c.w : +v * s.mult; return gbReveal(b); }
  if (k === 'again') { if (s.game === 'dx' && (S.c.leg || []).includes('tingtou')) return gbKind(); if (s.game === 'dx') { const d = [1 + rnd(6), 1 + rnd(6), 1 + rnd(6)]; s.pre = d; } const b = s.bet === 'all' ? S.c.w : s.bet * s.mult; return gbReveal(b); }
  if (k === 'loan') { gbLoan(); return gbBets(); }
  if (k === 'cri') return gbCriDo(v, a.split(':')[2]);
  if (k === 'pgs') return pgSettle(v);
  if (k === 'mj') return mjDo(v, a.split(':')[2]);
}
/* 牌九（三十二張骨牌，配前後兩道，與莊家比） */
const PGT = [['天牌', 6, 6, 1, '天'], ['天牌', 6, 6, 1, '天'], ['地牌', 1, 1, 2, '地'], ['地牌', 1, 1, 2, '地'], ['人牌', 4, 4, 3, '人'], ['人牌', 4, 4, 3, '人'], ['和牌', 1, 3, 4, '和'], ['和牌', 1, 3, 4, '和'], ['梅花', 5, 5, 5, '梅'], ['梅花', 5, 5, 5, '梅'], ['長三', 3, 3, 6, '長'], ['長三', 3, 3, 6, '長'], ['板凳', 2, 2, 7, '板凳'], ['板凳', 2, 2, 7, '板凳'], ['斧頭', 5, 6, 8, '斧頭'], ['斧頭', 5, 6, 8, '斧頭'], ['紅頭十', 4, 6, 9, '紅頭'], ['紅頭十', 4, 6, 9, '紅頭'], ['高腳七', 1, 6, 10, '高腳'], ['高腳七', 1, 6, 10, '高腳'], ['零霖六', 1, 5, 11, '零霖'], ['零霖六', 1, 5, 11, '零霖'], ['雜九', 4, 5, 12, '雜九'], ['雜九', 3, 6, 12, '雜九'], ['雜八', 3, 5, 13, '雜八'], ['雜八', 2, 6, 13, '雜八'], ['雜七', 3, 4, 14, '雜七'], ['雜七', 2, 5, 14, '雜七'], ['雜五', 2, 3, 16, '雜五'], ['雜五', 1, 4, 16, '雜五'], ['二四', 2, 4, 15, '至尊'], ['丁三', 1, 2, 17, '至尊']];
const PG_PAIR = ['至尊', '天', '地', '人', '和', '梅', '長', '板凳', '斧頭', '紅頭', '高腳', '零霖', '雜九', '雜八', '雜七', '雜五'];
const PG_PN = {至尊: '至尊寶', 天: '雙天', 地: '雙地', 人: '雙人', 和: '雙和', 梅: '雙梅', 長: '雙長三', 板凳: '雙板凳', 斧頭: '雙斧頭', 紅頭: '雙紅頭', 高腳: '雙高腳', 零霖: '雙零霖', 雜九: '雜九對', 雜八: '雜八對', 雜七: '雜七對', 雜五: '雜五對'};
const pgN = i => { const t = PGT[i]; return t[4].startsWith('雜') ? `${t[0]}（${GB().num[t[1]]}${GB().num[t[2]]}）` : t[0]; };
function pgVal(i, j) {
  const a = PGT[i], b = PGT[j];
  if (a[4] === b[4]) return {c: 4, s: 16 - PG_PAIR.indexOf(a[4]), hi: 0, n: PG_PN[a[4]]};
  const big = [a, b].find(t => t[4] === '天') || [a, b].find(t => t[4] === '地'), oth = big && (big === a ? b : a);
  if (big && oth[4] === '雜九') return {c: 3, s: big[4] === '天' ? 2 : 1, hi: 0, n: big[4] + '王'};
  if (big && (oth[4] === '人' || oth[4] === '雜八')) return {c: 2, s: big[4] === '天' ? 2 : 1, hi: 0, n: big[4] + '槓'};
  const va = a[4] === '至尊' ? [3, 6] : [a[1] + a[2]], vb = b[4] === '至尊' ? [3, 6] : [b[1] + b[2]];
  let p = 0; for (const x of va) for (const y of vb) p = Math.max(p, (x + y) % 10);
  return {c: 1, s: p, hi: 20 - Math.min(a[3], b[3]), n: p ? `${'〇一二三四五六七八九'[p]}點` : '癟十'};
}
const pgKey = v => v.c * 10000 + v.s * 100 + v.hi;
// 玩家（a）勝莊家（b）才算贏；同點同大牌、王槓相同、癟十相同，一律算莊家贏
const pgBeat = (a, b) => a.c !== b.c ? a.c > b.c : a.s !== b.s ? a.s > b.s : a.c === 1 && a.s > 0 && a.hi > b.hi;
function pgSplits(h) {
  const out = [], seen = {};
  for (const [x, y, z, w] of [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]]) {
    let f = [h[x], h[y]], r = [h[z], h[w]], fv = pgVal(...f), rv = pgVal(...r);
    if (pgKey(fv) > pgKey(rv)) { [f, r] = [r, f]; [fv, rv] = [rv, fv]; }
    const k = f.map(pgN).sort().join() + '|' + r.map(pgN).sort().join(); if (seen[k]) continue; seen[k] = 1;
    out.push({f, r, fv, rv});
  }
  return out;
}
const pgHouse = h => pgSplits(h).sort((p, q) => pgKey(q.fv) - pgKey(p.fv) || pgKey(q.rv) - pgKey(p.rv))[0];
const pgTxt = sp => `前道 ${sp.f.map(pgN).join('＋')}＝${sp.fv.n}｜後道 ${sp.r.map(pgN).join('＋')}＝${sp.rv.n}`;
function pgDeal(bet) {
  const s = S.gbs, d = [...Array(32).keys()]; for (let i = 31; i > 0; i--) { const j = rnd(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  s.pg = {me: d.slice(0, 4), bk: d.slice(4, 8), bet};
  const sps = pgSplits(s.pg.me);
  let hint = ''; if ((S.c.leg || []).includes('kanpai')) hint = `\n你瞄了莊家一眼，他手上是：${s.pg.bk.map(pgN).join('、')}。`;
  gbAsk(`莊家把骨牌碼成一排，分給你四張：${s.pg.me.map(pgN).join('、')}。\n兩張配一道，小的放前、大的放後，各和莊家的前後道比。兩道都贏才贏，一贏一輸打和；點數相同，莊家贏。${hint}`, sps.map((sp, i) => [pgTxt(sp), 'pgs:' + i]).concat([['照莊家的配法配', 'pgs:h']]));
}
function pgSettle(v) {
  const s = S.gbs, pg = s.pg; if (!pg) return gbMenu(); s.pg = null;
  const sps = pgSplits(pg.me), me = v === 'h' ? pgHouse(pg.me) : sps[+v] || sps[0], bk = pgHouse(pg.bk);
  const wf = pgBeat(me.fv, bk.fv), wr = pgBeat(me.rv, bk.rv), win = wf && wr ? pg.bet : !wf && !wr ? -pg.bet : 0;
  gbSettle(win, `莊家開牌：${pgTxt(bk)}。\n前道${wf ? '贏' : '輸'}，後道${wr ? '贏' : '輸'}——${win > 0 ? '兩道全贏！' : win < 0 ? '兩道都輸，莊家收走了你的錢。' : '一贏一輸，打和。'}`);
}
/* 叉麻雀（一百三十六張，四人摸打；這時還叫麻雀，民國以後才叫麻將） */
const MJN = (() => { const n = ['一', '二', '三', '四', '五', '六', '七', '八', '九'], a = []; for (const s of ['萬', '筒', '索']) for (let i = 0; i < 9; i++) a.push(n[i] + s); return a.concat(['東風', '南風', '西風', '北風', '紅中', '發財', '白板']); })();
const MJS = ['你', '下家', '對家', '上家'];
const mjCnt = h => { const c = new Array(34).fill(0); for (const t of h) c[t]++; return c; };
function mjSets(c, need) {
  const i = c.findIndex(x => x > 0); if (i < 0) return need === 0; if (need <= 0) return false;
  if (c[i] >= 3) { c[i] -= 3; const ok = mjSets(c, need - 1); c[i] += 3; if (ok) return true; }
  if (i < 27 && i % 9 <= 6 && c[i + 1] && c[i + 2]) { c[i]--; c[i + 1]--; c[i + 2]--; const ok = mjSets(c, need - 1); c[i]++; c[i + 1]++; c[i + 2]++; if (ok) return true; }
  return false;
}
function mjWin(h, m) { const need = 4 - m.length; if (h.length !== need * 3 + 2) return false; const c = mjCnt(h); for (let i = 0; i < 34; i++) if (c[i] >= 2) { c[i] -= 2; const ok = mjSets(c, need); c[i] += 2; if (ok) return true; } return false; }
function mjFan(h, m) {
  let f = 1; const nm = [], all = h.concat(...m.map(x => x.t)), su = new Set(all.filter(t => t < 27).map(t => Math.floor(t / 9))), hon = all.some(t => t >= 27), c = mjCnt(h);
  if (!su.size) { f += 6; nm.push('字一色'); } else if (su.size === 1 && !hon) { f += 4; nm.push('清一色'); } else if (su.size === 1) { f += 2; nm.push('混一色'); }
  if (m.every(x => x.k === 'pong') && c.every(x => !x || x === 2 || x === 3) && c.filter(x => x === 2).length === 1) { f += 2; nm.push('碰碰和'); }
  if (!m.length) { f += 1; nm.push('門前清'); }
  for (let t = 31; t < 34; t++) if (c[t] >= 3 || m.some(x => x.k === 'pong' && x.t[0] === t)) { f += 1; nm.push(MJN[t] + '刻'); }
  return {f: Math.min(f, 8), nm};
}
function mjKeep(h, t) { const c = mjCnt(h); let v = (c[t] - 1) * 3; if (t < 27) { const r = t % 9; for (const d of [-2, -1, 1, 2]) if (r + d >= 0 && r + d <= 8) v += c[t + d] * (Math.abs(d) === 1 ? 2 : 1); if (r >= 2 && r <= 6) v += .5; } else if (t >= 31) v += .3; return v; }
const mjRank = h => [...new Set(h)].sort((a, b) => mjKeep(h, a) - mjKeep(h, b) || b - a);
const mjAiPong = (h, t) => true;
function mjChows(h, t) { if (t >= 27) return []; const c = mjCnt(h), r = t % 9, out = []; for (const s of [t - 2, t - 1, t]) { const sr = r - (t - s); if (sr < 0 || sr > 6) continue; const need = [s, s + 1, s + 2].filter(x => x !== t); if (need.every(x => c[x] > 0)) out.push(s); } return out; }
function mjHand(h) { const s = [...h].sort((a, b) => a - b), g = []; for (const [n, lo, hi] of [['萬', 0, 9], ['筒', 9, 18], ['索', 18, 27]]) { const x = s.filter(t => t >= lo && t < hi); if (x.length) g.push(x.map(t => MJN[t][0]).join('') + n); } const hn = s.filter(t => t >= 27); if (hn.length) g.push(hn.map(t => MJN[t]).join(' ')); return g.join('｜'); }
function mjStart(bet) {
  const w = []; for (let t = 0; t < 34; t++) for (let k = 0; k < 4; k++) w.push(t);
  for (let i = w.length - 1; i > 0; i--) { const j = rnd(i + 1); [w[i], w[j]] = [w[j], w[i]]; }
  const mj = S.gbs.mj = {w, h: [[], [], [], []], m: [[], [], [], []], d: [[], [], [], []], cur: rnd(4), bet, msg: [], auto: 0};
  for (let k = 0; k < 13; k++) for (let p = 0; p < 4; p++) mj.h[p].push(w.pop());
  mj.msg.push(`四人坐定，擲骰定莊，${mj.cur ? MJS[mj.cur] + '坐莊' : '你坐莊'}。`);
  mjRun();
}
function mjRun() {
  const mj = S.gbs && S.gbs.mj; if (!mj) return; let g = 0;
  while (g++ < 500) {
    const p = mj.cur, nd = mj.nd; mj.nd = 0;
    if (!nd) { if (!mj.w.length) return mjEnd(-1, -1, 0); mj.drawn = mj.w.pop(); mj.h[p].push(mj.drawn); }
    if (!nd && mjWin(mj.h[p], mj.m[p])) { if (p || mj.auto) return mjEnd(p, -1, 1); return mjAsk('tsumo'); }
    if (p === 0 && !mj.auto) return mjAsk('disc');
    if (mjDisc(p, mjRank(mj.h[p])[0])) return;
  }
}
function mjDisc(p, t) {
  const mj = S.gbs.mj, h = mj.h[p]; mj.nd = 0; h.splice(h.indexOf(t), 1); mj.d[p].push(t); if (p) mj.msg.push(`${MJS[p]}打出${MJN[t]}`);
  for (let k = 1; k < 4; k++) { const q = (p + k) % 4; if (mjWin(mj.h[q].concat([t]), mj.m[q])) { if (q === 0 && !mj.auto) { mj.rx = {p, t, ron: 1}; mjAsk('react'); return true; } mj.h[q].push(t); mjEnd(q, p, 0); return true; } }
  return mjClaims(p, t, 1);
}
function mjClaims(p, t, askMe) {
  const mj = S.gbs.mj;
  if (askMe && p !== 0) { const canP = mjCnt(mj.h[0])[t] >= 2, ch = p === 3 ? mjChows(mj.h[0], t) : [];
    if (mj.auto) { if (canP && mjAiPong(mj.h[0], t)) { mjPong(0, p, t); return false; } if (ch.length) { mjChow(0, p, t, ch[0]); return false; } }
    else if (canP || ch.length) { mj.rx = {p, t}; mjAsk('react'); return true; } }
  for (let k = 1; k < 4; k++) { const q = (p + k) % 4; if (q && mjCnt(mj.h[q])[t] >= 2 && mjAiPong(mj.h[q], t)) { mjPong(q, p, t); return false; } }
  const nx = (p + 1) % 4; if (nx) { const ch = mjChows(mj.h[nx], t); if (ch.length) { mjChow(nx, p, t, ch[0]); return false; } }
  mj.cur = nx; return false;
}
function mjChow(q, p, t, st) { const mj = S.gbs.mj; for (const y of [st, st + 1, st + 2]) if (y !== t) mj.h[q].splice(mj.h[q].indexOf(y), 1); mj.m[q].push({k: 'chow', t: [st, st + 1, st + 2]}); mj.d[p].pop(); if (q) mj.msg.push(`${MJS[q]}吃了${MJN[t]}`); mj.cur = q; mj.nd = 1; }
function mjPong(q, p, t) { const mj = S.gbs.mj; for (let i = 0; i < 2; i++) mj.h[q].splice(mj.h[q].indexOf(t), 1); mj.m[q].push({k: 'pong', t: [t, t, t]}); mj.d[p].pop(); mj.msg.push(`${MJS[q]}碰了${MJN[t]}`); mj.cur = q; mj.nd = 1; }
function mjAsk(kind) {
  const mj = S.gbs.mj, h = mj.h[0], mel = mj.m[0].length ? `\n亮出的牌：${mj.m[0].map(x => mjHand(x.t)).join('、')}` : '';
  const head = mj.msg.length ? mj.msg.slice(-9).join('，') + '。\n' : ''; mj.msg = [];
  const hand = `你的牌：${mjHand(h)}${mel}\n牌牆還剩 ${mj.w.length} 張。`;
  if (kind === 'tsumo') return gbAsk(`${head}你摸到一張${MJN[mj.drawn]}——${hand}\n這手牌可以和了！`, [['自摸，和了！', 'mj:tsumo'], ['不和，繼續打', 'mj:skip']]);
  if (kind === 'react') { const {p, t, ron} = mj.rx, o = [];
    if (ron) o.push([`和！（${MJS[p]}放炮）`, 'mj:ron']);
    if (p && mjCnt(h)[t] >= 2) o.push([`碰${MJN[t]}`, 'mj:pong']);
    if (p === 3) for (const s of mjChows(h, t)) o.push([`吃（${[s, s + 1, s + 2].map(x => MJN[x][0]).join('')}${MJN[t].slice(1)}）`, 'mj:chi:' + s]);
    o.push(['不要', 'mj:pass']);
    return gbAsk(`${head}${hand}`, o); }
  const sug = mjRank(h).slice(0, 4);
  gbAsk(`${head}${mj.drawn !== undefined && !mj.nd ? '' : ''}${hand}\n該你打牌了。`, sug.map(t => [`打${MJN[t]}`, 'mj:d:' + t]).concat([['看全部的牌…', 'mj:all'], ['這把交給角色打完', 'mj:auto']]));
}
function mjDo(v, x) {
  const mj = S.gbs && S.gbs.mj; if (!mj) return gbMenu();
  if (v === 'all') { const ds = [...new Set(mj.h[0])].sort((a, b) => a - b); return gbAsk(`你的牌：${mjHand(mj.h[0])}。要打哪一張？`, ds.map(t => [`打${MJN[t]}`, 'mj:d:' + t]).concat([['返回', 'mj:back']])); }
  if (v === 'back') return mjAsk('disc');
  if (v === 'auto') { mj.auto = 1; me('交給角色去打。'); if (mjDisc(0, mjRank(mj.h[0])[0])) return; return mjRun(); }
  if (v === 'd') { const t = +x; if (!mj.h[0].includes(t)) return mjAsk('disc'); if (mjDisc(0, t)) return; return mjRun(); }
  if (v === 'tsumo') return mjEnd(0, -1, 1);
  if (v === 'skip') return mjAsk('disc');
  const {p, t} = mj.rx || {}; mj.rx = null; if (t === undefined) return mjRun();
  if (v === 'ron') { mj.h[0].push(t); return mjEnd(0, p, 0); }
  if (v === 'pong') { mjPong(0, p, t); return mjAsk('disc'); }
  if (v === 'chi') { mjChow(0, p, t, +x); return mjAsk('disc'); }
  if (v === 'pass') { for (let k = 1; k < 4; k++) { const q = (p + k) % 4; if (q && mjWin(mj.h[q].concat([t]), mj.m[q])) { mj.h[q].push(t); return mjEnd(q, p, 0); } } if (mjClaims(p, t, 0)) return; return mjRun(); }
}
function mjEnd(w, from, self) {
  const mj = S.gbs.mj, u = mj.bet, head = mj.msg.length ? mj.msg.slice(-6).join('，') + '。\n' : ''; S.gbs.mj = null;
  if (w < 0) return gbSettle(0, `${head}牌摸完了，誰也沒和——荒牌，這把不算。`);
  const {f, nm} = mjFan(mj.h[w], mj.m[w]), full = mjHand(mj.h[w].concat(...mj.m[w].map(x => x.t))), com = GB().mjCom || .05;
  let win;
  if (w === 0) win = Math.round((self ? 6 : 4) * u * f * (1 - com) * 1000) / 1000;
  else win = -u * f * (self || from === 0 ? 2 : 1);
  const who = w === 0 ? '你' : MJS[w];
  gbSettle(win, `${head}${who}${self ? '自摸' : '和了'}${from >= 0 ? `（${from === 0 ? '你' : MJS[from]}放炮）` : ''}！${full}，${nm.join('、') || '平和'}，${f} 番。${w === 0 ? `館裡抽了${Math.round(com * 100)}%的頭錢。` : from === 0 ? '這一炮是你放的，你得賠雙份。' : ''}`);
}
/* 鬥蟋蟀 */
function gbCri() {
  const s = S.gbs, c = S.c.cri, G = GB();
  if (!c) return gbAsk('蟲館裡擺滿了瓦盆，滿屋子都是蟲叫。你手上還沒有蟲。', G.criBuy.map((b, i) => [`買一隻${b.n}（${fmtW(b.p)} ${curN()}）`, 'cri:buy:' + i, b.d, S.c.w < b.p]).concat([['到牆根草叢自己捉', 'cri:catch', '不花錢，捉不捉得到、捉到什麼看運氣'], ['換一桌', 'tiers'], ['離開', 'leave']]));
  if (!s.opp) { const r = G.criOpp[s.tier]; s.opp = r[0] + rnd(r[1] - r[0] + 1); }
  const look = G.criLook(clamp(s.opp + rnd(3) - 1, 1, 10)), t = gbT(s.tier);
  const opts = t.bets.filter(b => b !== 'all').map(b => [`上盆鬥（押 ${fmtW(b)}）`, 'cri:fight:' + b, '', S.c.w < b]);
  gbAsk(`你的「${c.n}」${c.w || c.l ? `（${c.w} 勝 ${c.l} 敗）` : ''}：${G.criLook(c.s)}。\n對手的蟲：${look}。${s.r ? `（第 ${s.r} 把，最多 10 把）` : ''}`, opts.concat([['不鬥，換個對手', 'cri:pass'], ['離開', 'leave']]));
}
function gbCriDo(v, x) {
  const s = S.gbs, G = GB(), c = S.c;
  const mk = st => { c.cri = {n: `${pick(G.criName)}「${pick(G.criNick)}」`, s: st, w: 0, l: 0}; };
  if (v === 'buy') { const b = G.criBuy[+x]; if (c.w < b.p) return gbCri(); apply({w: -b.p}); mk(b.s[0] + rnd(b.s[1] - b.s[0] + 1)); say(`你挑了半天，買下一隻${b.n}，取名${c.cri.n}。`, {fx: {w: -b.p}}); return gbCri(); }
  if (v === 'catch') { s.r++; if (Math.random() < .35) { say('你在牆根下趴了半夜，只捉到一身蚊子包。'); return s.r >= 10 ? gbEnd() : gbCri(); } mk(1 + Math.floor(Math.random() * Math.random() * 8)); say(`你循著叫聲翻開一塊磚，扣住了一隻，取名${c.cri.n}。`); return gbCri(); }
  if (v === 'pass') { s.opp = null; s.r++; say('你看了看，搖搖頭，等下一個。'); return s.r >= 10 ? gbEnd() : gbCri(); }
  if (v === 'fight') {
    const bet = +x, my = c.cri, p = my.s / (my.s + s.opp), won = Math.random() < p; s.opp = null;
    let txt = pick(won ? G.criFight.win : G.criFight.lose), win;
    if (won) { win = Math.round(bet * (1 - G.criCom) * 1000) / 1000; my.w++; if (rnd(3) === 0 && my.s < 10) my.s++; txt += '蟲館抽了一成頭錢。'; }
    else { win = -bet; my.l++; if (Math.random() < .35) { txt += `${my.n}再也沒爬起來。`; c.cri = null; } else { my.s = Math.max(1, my.s - 2); txt += `${my.n}被咬怕了，縮在罐子裡不肯出來。`; } }
    S.gbs.kind = 'cri'; return gbSettle(win, txt);
  }
}
/* 「交給角色」與外國城市：舊的一把定輸贏 */
function gambleQuick() { const bet = Math.max(.2, Math.min(4, Math.round(S.c.w * .15 * 100) / 100)), dice = S.bag.q_dice; if (dice && Math.random() < .15) { take('q_dice'); const f = {w: -bet * 2, r: -15, h: -12}; apply(f); say('你的骰子被人識破了！你被痛打一頓，骰子也被搶走。', {fx: f}); return; } const r = roll('luk', 'guile', dice ? 6 : 9, trB('gamble')); const f = {w: r.ok ? bet : -bet}; apply(f); say(r.ok ? '手氣正旺，你贏了一把。' : '你輸了，悻悻然回家。', {fx: f, dice: r.txt}); }
/* 傳說技能：一輩子最多三門，各種活動共用 */
function legGain(id) {
  const c = S.c; c.leg = c.leg || []; if (!FS.LEG[id] || c.leg.includes(id)) return false;
  if (c.leg.length >= (FS.LEG_MAX || 3)) { sys(`你已經學會三門絕技，心裡再也裝不下第四門了。「${FS.LEG[id].n}」與你無緣。`); return false; }
  c.leg.push(id); sys(`學會傳說技能「${FS.LEG[id].n}」：${FS.LEG[id].d}（${c.leg.length}/${FS.LEG_MAX || 3}）`); return true;
}
/* 每月：賭癮、印子錢、蟋蟀過冬 */
function gbMonth() {
  const c = S.c; if (!c) return false; const g = c.gb;
  if (c.cri && Math.random() < .05) { sys(`你的蟋蟀${c.cri.n}${c.cri.w ? `（一生 ${c.cri.w} 勝）` : ''}老了，有天早上你掀開罐子，牠已經不動了。`); c.cri = null; }
  if (g) {
    if (g.last === undefined || T() - g.last >= 1) g.a = Math.max(0, g.a - 3);
    if (S.f.gb_addict !== undefined) { apply({s: 1}); if (g.a <= 0) { delete S.f.gb_addict; sys('好久沒進賭坊了。你發覺自己不再想著骰子——賭癮總算戒掉了。'); } }
  }
  if (c.gbD && c.gbD.amt > 0 && stage() === 'adult') {
    const d = c.gbD, it = Math.round(d.amt * .1 * 100) / 100;
    S.pend = {built: 'gbdebt', it};
    push({k: 'ev', tag: '印子錢', t: `放印子錢的又上門了，翻著小本子：「本錢 ${fmtW(d.amt)} ${curN()}，這個月的利錢 ${fmtW(it)}。」${d.miss ? `（已經拖了 ${d.miss} 回）` : ''}`, ch: [`全部還清（${fmtW(d.amt)}）`, `只付利錢（${fmtW(it)}）`, '躲起來'], dis: [c.w < d.amt, c.w < it, false]});
    return true;
  }
  if (S.f.gb_addict !== undefined && stage() === 'adult' && !S.trav && FS.ERA && FS.ERA[S.place] && Math.random() < .3) {
    S.pend = {built: 'gburge'}; push({k: 'ev', tag: '賭癮', t: pick(GB().urge), ch: ['去賭坊坐坐', '咬牙忍住']}); return true;
  }
  return false;
}
const PEND = {
  heart(pd, j) { const n = S.npcs.find(x => x.id === pd.id); if (!n) return; if (j === 0) { n.rel = '心儀對象'; n.love = Math.max(n.love, 35); say(`你開始找機會和${n.n}說話。`); } else { apply({s: 4}); say('你把那份心思收了起來。'); } },
  arr(pd, j) { const n = S.npcs.find(x => x.id === pd.id); if (!n) return;
    if (j === 0) { n.rel = '配偶'; S.f.noArr = T(); const f = {s: S.c.ori === 'homo' ? 22 : 4, r: 3}; apply(f); say(`吹吹打打，你和${n.n}成親了。`, {fx: f}); }
    else { n.alive = false; n.gone = 1; const f = {r: -6, s: 12}; apply(f); for (const p of S.npcs) if (p.alive && (p.rel === '父親' || p.rel === '母親')) p.love -= 22; say('父母氣得好幾天不跟你說話。', {fx: f}); } },
  outed(pd, j) { const n = S.npcs.find(x => x.id === pd.id); if (!n) return; if (j === 0) { apply({s: 6}); say('你們決定不再躲了。有人從此疏遠你，也有人悄悄站在你們這邊。'); } else { n.rel = '舊情人'; apply({s: 18}); say(`你們分開了。有些夜裡，你還是會想起${n.g === 'f' ? '她' : '他'}。`); } },
  aim(pd, j) { const k = pd.cand[j]; if (k) { S.c.aim = k; say(`你立下志向：${FS.AIM[k].n}。（${FS.AIM[k].d}）`); } },
  buyRare(pd, j) { if (j === 0) { if (S.c.w < pd.price) { say('你湊不出那麼多錢。貨郎搖搖頭，轉眼就消失在人群裡。'); return; } apply({w: -pd.price}); gain(pd.id); say('你收下了它。回頭再看，那個攤子已經不見了。', {it: pd.id}); } else say('你走了幾步回頭，那個攤子已經不見了。'); },
  heir(pd, j) { const kids = heirs(); if (j < kids.length) succeed(kids[j]); else endDynasty(); },
  over() { newGame(); },
  fight(pd, j) { fightRound(pd.opts[j]); }
};
PEND.gb = (pd, j) => gbDo(pd.a[j]);
/* ---------- 身分標籤（2026-12-09，資料在 data/ident.js） ---------- */
const IDT = () => FS.IDENT || {tags: {}, car: {}, wed: {}};
function idTags() {
  const c = S.c, out = new Set();
  for (const t of (c.car && IDT().car[c.car]) || []) { out.add(t); if ((IDT().tags[t] || {}).sticky) { c.tags = c.tags || {}; if (!c.tags[t]) c.tags[t] = S.y; } }
  for (const t in c.tags || {}) out.add(t);
  return out;
}
const hasId = t => !!(S && S.c) && idTags().has(t);
E.idTags = () => [...idTags()];
const idEast = () => (P().cul || 'east') === 'east';
// 這個身分要怎麼說親：null 表示照一般的來
function idWed() { if (!S.c || !idEast()) return null; const t = idTags(); for (const k of ['huan', 'gong', 'chu', 'chang', 'jian']) if (t.has(k)) return k; return null; }
function idWedDue(k, a) {
  if (!single() || S.trav || (S.f.idNo !== undefined && T() - S.f.idNo < 48)) return false;
  if (k === 'chang') return S.c.car && (IDT().car[S.c.car] || []).includes('chang') && a >= 16 && a <= 36 && Math.random() < .3;
  if (k === 'chu') return a >= 16 && a <= 40 && E.npcBy(['父親', '母親']) && Math.random() < .25;
  if (k === 'huan') return a >= 28 && !S.npcs.some(n => n.alive && ['養子', '乾兒子'].includes(n.rel)) && Math.random() < .3;
  if (k === 'gong') return a >= 25 && Math.random() < .25;
  return false;
}
const idChina = () => !!(FS.ERA && FS.ERA[S.place]) || P().nat === 'ming';
function idExamBlock() { return idChina() && !S.c.mao && (hasId('chang') || hasId('jian')); }
function idMao() {
  const tag = hasId('chang') ? '樂戶' : '賤役', M = IDT().mao, p = 12;
  S.pend = {built: 'idmao', p};
  push({k: 'ev', tag: '身分', t: M.t.replace('{tag}', tag).replace('{p}', p), ch: M.ch, sub: M.sub, dis: [S.c.w < p, false]});
}
function idYearly(a) {
  const c = S.c;
  if (idChina() && S.y >= 1723 && !S.f.kaihuo && (hasId('chang') || hasId('jian'))) { S.f.kaihuo = T(); sys(IDT().kaihuo); }
  for (const t of ['chang', 'jian']) {
    if (!(c.tags || {})[t] || !idEast()) continue;
    const cost = S.f.kaihuo !== undefined ? 2 : IDT().free[t];
    if (c.w >= cost && (S.f.idFreeAsk === undefined || T() - S.f.idFreeAsk >= 36) && (S.f.idWant !== undefined || !(IDT().car[c.car] || []).includes(t) || Math.random() < .3)) { S.f.idFreeAsk = T(); S.q.push({built: 'idfree', t, cost, at: T()}); }
  }
}
Object.assign(BUILT, {
  idwed() {
    const k = idWed(); if (!k || !single()) return; const W = IDT().wed, c = S.c;
    let key = k, n = null, p = 0, t;
    if (k === 'chang') {
      key = c.g === 'f' ? 'chang_f' : 'chang_m';
      if (key === 'chang_f') { n = mkNpc({g: 'm', bT: T() - (30 + rnd(20)) * 12, rel: '婚約對象', love: 25, ori: 'het'}); p = Math.round(IDT().free.chang * (1 + attr('cha') / 100)); }
      else n = mkNpc({g: 'f', bT: T() - (age() - 2 - rnd(4)) * 12, rel: '婚約對象', love: 15, ori: 'het'});
      S.npcs.push(n);
    }
    const who = E.npcBy(['母親', '父親']);
    t = W[key].t.replace('{n}', n ? n.n : '').replace('{a}', n ? npcAge(n) : '').replace('{s}', n ? n.sur || '' : '').replace('{p}', p).replace('{job}', pick(IDT().merchantJob))
      .replace('{who}', who ? who.rel === '母親' ? '娘' : '爹' : '家裡人').replace('{pr}', who ? (who.rel === '母親' ? '娘' : '爹') : '他們').replace('{place}', P().loc.temple ? P().loc.temple.n.split('・')[0] : '寺裡');
    S.pend = {built: 'idwed', key, id: n && n.id, p};
    push({k: 'ev', tag: '身分', t, ch: W[key].ch, sub: W[key].sub});
  },
  idfree(q) {
    const T2 = IDT().tags[q.t]; if (!T2 || !(S.c.tags || {})[q.t]) return;
    S.pend = {built: 'idfree', t: q.t, cost: q.cost};
    push({k: 'ev', tag: '身分', t: (S.f.kaihuo !== undefined ? IDT().kaihuo + '\n' : IDT().freeT[q.t] + '\n') + `辦下來要 ${fmtW(q.cost)} ${curN()}。`, ch: [`脫籍（${fmtW(q.cost)} ${curN()}）`, '再等等'], dis: [S.c.w < q.cost, false]});
  },
  idcaught() {
    const f = {r: -25, s: 22}; apply(f); S.c.rank = 0; S.c.examRank = 0; delete S.c.mao; S.heat = (S.heat || 0) + 20; S.f.maoCaught = T();
    say(IDT().caught, {fx: f, tag: '身分'});
  }
});
const idLeave = () => { S.c.car = null; S.c.rank = 0; S.c.cxp = 0; S.c.br = null; S.c.ceraK = ''; };
Object.assign(PEND, {
  idwed(pd, j) {
    const n = pd.id && S.npcs.find(x => x.id === pd.id), gone = () => { if (n) { n.alive = false; n.gone = 1; } };
    if (pd.key === 'chang_f') {
      const take = more => { n.rel = '配偶'; n.concub = 1; S.f.noArr = T(); idLeave(); delete S.c.tags.chang; const f = {w: more ? 12 : 4, s: -6, r: -2}; apply(f); say(`${n.n}付了贖身銀子。你的名字從樂籍上勾掉了，一頂小轎把你抬進了他置下的宅子。${more ? '字據收在你的妝匣裡，每月的家用一文不少。' : ''}`, {fx: f}); };
      if (j === 0) take(0);
      else if (j === 1) { const r = roll('cha', 'talk', 9); if (r.ok) take(1); else { gone(); S.f.idNo = T(); const f = {s: 6}; apply(f); say(`${n.n}的臉色沉了下來：「到底是風塵裡的人，算得這麼精。」這門事就此作罷。`, {fx: f, dice: r.txt}); } }
      else { gone(); S.f.idNo = T(); const f = {s: -2, r: 2}; apply(f); say('你把話說得很漂亮，禮也收下了，人卻沒跟他走。往後的日子，靠自己。', {fx: f}); }
    } else if (pd.key === 'chang_m') {
      if (j === 0) { n.rel = '配偶'; S.f.noArr = T(); const f = {s: -4}; apply(f); say(`戲班裡的人湊了份子，吹吹打打，你和${n.n}成了親。`, {fx: f}); }
      else if (j === 1) { gone(); S.f.idWant = T(); S.f.idNo = T(); apply({s: 4}); say('班主嘆了口氣：「要娶良家的姑娘，先得把籍脫了。攢錢吧。」'); }
      else { gone(); S.f.idNo = T(); say('你推說還年輕，這事以後再說。'); }
    } else if (pd.key === 'chu') {
      const ps = S.npcs.filter(p => p.alive && ['父親', '母親'].includes(p.rel));
      if (j === 0) { idLeave(); for (const p of ps) p.love += 12; S.f.idNo = undefined; delete S.f.idNo; apply({s: -4}); say('你脫下僧衣，跟著家人下了山。頭髮還短，走在街上，有人回頭看你。'); }
      else if (j === 1) { for (const p of ps) p.love -= 12; gainSk('faith', 3); S.f.idNo = T(); const f = {s: 6}; apply(f); say('你在佛前跪了一夜。天亮時，家人哭著走了，沒有再回頭。', {fx: f}); }
      else { S.f.idNo = T(); apply({s: 2}); say('你嘴上說會想想。他們走了，這件事卻一直壓在你心上。'); }
    } else if (pd.key === 'huan') {
      if (j === 0) { const k = makeNpcFrom({g: 'm', age: [3, 8], rel: '養子', love: 40, child: true, sur: S.c.sur}); k.n = S.c.sur + k.n.slice((k.sur || '').length); k.sur = S.c.sur; apply({w: -2, s: -6}); say(`你托人給了那戶人家一點銀子，把孩子接了過來，改姓${S.c.sur}，取名${k.n}。他怯生生地叫了你一聲。`, {fx: {w: -2, s: -6}}); }
      else if (j === 1) { const k = makeNpcFrom({g: 'm', age: [14, 20], rel: '乾兒子', love: 45}); apply({r: 3}); say(`${k.n}給你磕了頭，從此在宮裡、在外頭，都喊你一聲乾爹。`, {fx: {r: 3}}); }
      else { S.f.idNo = T(); say('你搖搖頭。這件事，以後再說。'); }
    } else if (pd.key === 'gong') {
      if (j === 0) { idLeave(); apply({s: -10}); say('你收拾了幾件衣裳，跟著同一批的姊妹出了宮門。外頭的天，好像比宮裡大一點。', {fx: {s: -10}}); }
      else { S.f.idNo = T(); apply({s: 4}); say('你留了下來。宮牆裡的日子，你已經習慣了。'); }
    }
  },
  idfree(pd, j) {
    if (j === 0 && S.c.w >= pd.cost) { apply({w: -pd.cost}); delete S.c.tags[pd.t]; if ((IDT().car[S.c.car] || []).includes(pd.t)) idLeave(); delete S.f.idWant; const f = {s: -12, r: 4}; apply(f); say(`文書蓋了印。從今天起，你是良人了。${pd.t === 'chang' ? '從前的行當，你不再做了。' : '子孫可以讀書，也能進考場了。'}`, {fx: Object.assign({w: -pd.cost}, f)}); }
    else say('你把錢收了起來。再等等。');
  },
  idmao(pd, j) {
    if (j === 0 && S.c.w >= pd.p) { apply({w: -pd.p}); S.c.mao = 1; say('廩生收了銀子，替你在別人家的戶下報了名。往後每一場考試，你都要頂著別人的身分走進考場。下次赴考就能應試了。', {fx: {w: -pd.p}}); }
    else say('你把考引收了起來。要應考，得先脫籍。');
  }
});

PEND.gbsit = (pd, j) => { const c = GB().sit.find(x => x.id === pd.id); if (!c || !S.gbs) return; resolve(gbWu(c.ch[pd.map[j]], gbU()), {tag: '賭坊'}); if (S.gbs && !S.pend) gbMenu(); };
PEND.gbdebt = (pd, j) => { const d = S.c.gbD; if (!d) return;
  if (j === 0 && S.c.w >= d.amt) { apply({w: -d.amt}); say(`你把 ${fmtW(d.amt)} ${curN()} 一文不少地點給他。他在本子上一筆勾銷：「痛快。」`, {fx: {w: -d.amt}}); delete S.c.gbD; delete S.f.gb_debt; return; }
  if (j === 1 && S.c.w >= pd.it) { apply({w: -pd.it}); d.miss = 0; say('你付了利錢。他把錢掂了掂，揣進懷裡：「下個月再來。」本錢一文也沒少。', {fx: {w: -pd.it}}); return; }
  d.amt = Math.round(d.amt * 1.1 * 100) / 100;
  const r = roll('str', 'guile', 8 + d.miss);
  if (r.ok) { say(`你從後門溜了，躲到天黑才回家。可是利滾利，現在欠 ${fmtW(d.amt)} ${curN()} 了。`, {dice: r.txt, fx: {s: 5}}); apply({s: 5}); return; }
  d.miss++; const f = {h: -7, s: 8, r: -3}; apply(f); for (const n of S.npcs) if (n.alive && ['配偶', '父親', '母親', '兒子', '女兒'].includes(n.rel)) n.love = clamp(n.love - 5, -100, 100);
  say(`他們在家門口堵到了你，當著街坊的面一頓拳腳，家裡人嚇得不敢出聲。現在欠 ${fmtW(d.amt)} ${curN()}。`, {dice: r.txt, fx: f});
  if (d.miss >= 3) { const take = Math.min(S.c.w, d.amt); S.c.w -= take; d.amt = Math.round((d.amt - take) * 100) / 100; let lost = '';
    const ai = S.assets.findIndex(a => a.id !== 'house'); const k = ai >= 0 ? ai : S.assets.length - 1;
    if (d.amt > 0 && k >= 0) { lost = S.assets[k].n || '田宅'; S.assets.splice(k, 1); d.amt = Math.round(d.amt * .5 * 100) / 100; }
    sys(`拖了三回，債主帶人上門抄家：拿走了 ${fmtW(take)} ${curN()}${lost ? `，連${lost}也押去抵債` : ''}。${d.amt > 0 ? `還欠 ${fmtW(d.amt)} ${curN()}。` : '這筆債總算了了。'}`); d.miss = 0;
    if (d.amt > 0 && !lost && S.c.w <= 0) { const f2 = {h: -8, s: 15, r: -6}; apply(f2); say('家裡已經榨不出油水。債主把你押到他的碼頭貨棧，做了三個月的苦工抵債，才放你回家。', {fx: f2}); d.amt = 0; }
    if (d.amt <= 0) { delete S.c.gbD; delete S.f.gb_debt; } }
};
PEND.gburge = (pd, j) => { if (j === 0) { me('去賭坊坐坐。'); gbOpen(); } else { apply({s: 6}); if (S.c.gb) S.c.gb.a = Math.max(0, S.c.gb.a - 2); say('你在屋裡來回走了半夜，總算沒有出門。', {fx: {s: 6}}); } };
function choose(i, j) {
  const m = S.log[i]; if (!m || m.done || !m.ch || !S.pend || (m.dis && m.dis[j])) return;
  if (S.log.lastIndexOf(m) !== S.log.length - 1 && !S.log.slice(i + 1).every(x => !x.ch)) { /* 只允許回答最新的問題 */ }
  m.done = 1; document.querySelectorAll(`[data-c^="${logQ(m)}:"]`).forEach(b => b.disabled = true);
  me(m.ch[j]);
  const pd = S.pend; S.pend = null;
  if (pd.card) { const c = CARD[pd.card]; const o = c.ch[pd.map[j]]; resolve(o, {cls: c.hist ? 'hist' : c.lore ? 'lore' : ''}); }
  else if (pd.built) PEND[pd.built](pd, j);
  else if (pd.kind) PEND[pd.kind](pd, j);
  if (!S || !S.c) return;
  flow(); finish();
}

/* ---------- 行動 ---------- */
function act(fn) {
  if (!canAct()) return; if (S.jail && !S._jok) return; const st = stage();
  if (st === 'adult' && S.ap <= 0) return;
  snapshot(); fn();
  if (st === 'adult') S.ap = Math.max(0, S.ap - 1); else S.adv = st === 'baby' ? 12 : 3;
  flow(); finish();
}
function endMonthNow() { if (!canAct()) return; snapshot(); S.ap = 0; flow(); finish(); }
// 幼年：長大一歲
function growUp() {
  act(() => {
    me('又長大了一歲。');
    const a = age(), pool = babyPool(a);
    if (pool.length) {
      const c1 = pickW(pool, c => c.w || 3); showCard(c1);
      // 一年有時不只一件事：第二件排在這一年稍後
      const rest = babyPool(a, c1);
      if (rest.length && Math.random() < .6) S.q.push({id: pickW(rest, c => c.w || 3).id, at: T() + 3 + rnd(6)});
    } else say(pick(['你學會了更多的字詞，整天跟在大人身後問東問西。', '這一年平平安安地過去了。', '你長高了一截，衣服又短了。']));
  });
}
// 幼年卡：這輩子沒看過、同一類（grp）只出一張；同類有在地版就用在地版
function babyPool(a, also) {
  const used = new Set(), qd = new Set(S.q.map(q => q.id));
  for (const id in (S.lifeN || {})) { const c = CARD[id]; if (c && c.grp) used.add(c.grp); }
  for (const id of qd) { const c = CARD[id]; if (c && c.grp) used.add(c.grp); }
  if (also && also.grp) used.add(also.grp);
  const pool = FS.baby.filter(c => c !== also && placeOK(c) && !lifeN(c.id) && !qd.has(c.id) && a >= c.age[0] && a <= c.age[1] && meets(c.when) && !(c.grp && used.has(c.grp)));
  const spec = c => c.place ? 3 : c.reg ? 2 : c.nat ? 1 : 0, best = {};
  for (const c of pool) if (c.grp && (!best[c.grp] || spec(c) > spec(best[c.grp]))) best[c.grp] = c;
  return pool.filter(c => !c.grp || best[c.grp] === c);
}
// 童年行動
function kidAct(id) {
  const all = P().kid._all.concat(CP().kid[CP().cls[S.c.cls].id] || []);
  const k = all.find(x => x.id === id); if (!k) return;
  act(() => {
    me(`這一季，${k.n}。`);
    outcome({fx: capA(k.fx), sk: k.sk, tg: k.tg, love: k.love, run: k.run, t: k.run ? null : kidText(k)});
    if (Math.random() < .45) drawCard(k.at);
  });
}
function kidText(k) { const T2 = {k_read: ['先生講了一整季的書，你背得滾瓜爛熟。', '你在書上畫了隻烏龜，被先生打了手心。', '你終於讀懂了一整段文章。'], k_sneak: ['你蹲在窗下，偷偷記住了幾個字。', '先生好像發現你了，卻沒有趕你走。'], k_play: ['你們在巷子裡追來跑去，玩到天黑才回家。', '你學會了打水漂，一次能跳七下。']}; if (T2[k.id]) return pickFresh(T2[k.id]); const sk = Object.keys(k.sk || {}).filter(x => FS.SK[x]), sn = sk.length ? FS.SK[sk[0]][0] : '';
  const SEA2 = SEA[S.m]; return pickFresh([`${SEA2}天裡，你${k.n}，${sn ? sn + '漸漸有了模樣' : '一季很快就過去了'}。`, `大人忙，你就自己${k.n}。${sn ? '一季下來，' + sn + '長進了一些。' : ''}`, `${k.n}的日子裡，你${SEA2 === '冬' ? '手凍得通紅' : SEA2 === '夏' ? '曬脫了一層皮' : '每天都有新鮮事'}，${sn ? '可' + sn + '確實學會了些' : '過得倒也開心'}。`, '日子一天天過去，你學到了不少。', '累是累，但你覺得自己長大了一點。']); }
// 成年：地點活動
function locAct(lk, aid) {
  const L = lk === 'cls' ? {n: '家業', acts: atBirth() ? (CP().clsAct || {})[CP().cls[S.c.cls].id] || [] : []} : P().loc[lk]; let a = L.acts.find(x => x.id === aid);
  if (!a && aid.startsWith('prac_')) { const k = aid.slice(5); a = {id: aid, n: `練習${FS.SK[k][0]}`, sk: {[k]: 2.4}, fx: {s: 2}, p: 0}; }
  if (!a) return;
  if (a.need && !meets(a.need)) return;
  if (a.ap === 0) { if (a.run) RUN[a.run](a); return; }
  closeP(); S.routine = {t: 'loc', lk, aid};
  act(() => {
    me(`${L.n}：${a.n}。`);
    let afx = a.fx; if (aid === 'rest') afx = Object.assign({}, a.fx, {s: a.fx.s * (tal('t_wander') ? .5 : 1) - (tal('t_sleep') ? 6 : 0), h: a.fx.h * (tal('t_wander') ? .5 : 1)});
    skCtx = aid.startsWith('prac_') ? 'self' : lk === 'school' || a.teach || ['sermon', 'club', 'drill', 'rehearse'].includes(aid) ? 'teach' : '';
    // 同一件事三個月內一做再做，減壓的效果遞減（2026-12-09：一點行動力減壓 10 的進香被一直刷）
    const rep = actRep(aid);
    if (rep > 0 && afx && afx.s < 0) { afx = Object.assign({}, afx, {s: Math.round(afx.s * [1, .6, .35, .2][Math.min(3, rep)])}); }
    let sk = a.sk, t = a.run ? null : locText(lk, a);
    if (rep > 0 && a.fx && a.fx.s < 0 && !a.run) t += pick(['不過這陣子來得太勤，新鮮勁過去了，心裡沒有頭一回那麼鬆快。', '同樣的事做多了，效果大不如前。', '只是來得太頻，已經不太能讓你放鬆了。']);
    if (aid.startsWith('prac_') && Math.random() < .2) { sk = {[aid.slice(5)]: a.sk[aid.slice(5)] * .3}; t = pick(['練了半天，總覺得哪裡不對，沒什麼長進。', '心浮氣躁，怎麼也靜不下來。', '同一個地方反覆出錯，練得一肚子氣。']); afx = {s: 4}; }
    else if (aid.startsWith('prac_')) t = pick([`你把${FS.SK[aid.slice(5)][0]}的功夫從頭磨了一遍。`, '一遍又一遍，手上漸漸有了感覺。', '練到後來，有些地方忽然通了。']);
    outcome({fx: capA(afx), sk, tg: a.tg, love: a.love, t});
    if (a.run) RUN[a.run](a, {lk});
    skCtx = '';
    // 只為了「遇到事」而去的地方（看船看人、看告示）：一定會有點什麼，抽不到事件就給一則消息或小收穫
    const bare = !a.run && !(a.sk && Object.keys(a.sk).length) && !(a.fx && Object.keys(a.fx).length) && !a.love;
    if (!S.pend && !S.fight && (bare || Math.random() < (a.p ?? .3) * .65)) { if (!drawCard(a.at || lk) && bare) bareGain(lk, a); }
  });
}
// 三個月內做過幾次同一件事（不含這次）
function actRep(aid) { S.actLog = S.actLog || {}; const now = T(), L = (S.actLog[aid] || []).filter(t => now - t < 3); S.actLog[aid] = L.concat(now); for (const k in S.actLog) if (k !== aid && !S.actLog[k].some(t => now - t < 3)) delete S.actLog[k]; return L.length; }
function bareGain(lk, a) {
  const news = (P().locT || {}).news || [];
  const r = Math.random();
  if (r < .4 && news.length) { say('你在人群裡聽到一則消息：' + pick(news), {fx: {s: -2}}); apply({s: -2}); gainSk('talk', 1); }
  else if (r < .7) { const k = a.id === 'notice' ? 'read' : 'talk'; gainSk(k, 1.5); say(a.id === 'notice' ? pick(['你把告示從頭念到尾，順便認了幾個生字。', '旁邊有人不識字，你念給他聽，他謝了你半天。']) : pick(['你留心看了一下午，記住了幾張常出沒的面孔、幾家常來的船號。', '看久了，你漸漸摸清這一帶誰管事、誰在混日子。']) ); }
  else { apply({s: -3}); say(pick(['什麼事也沒碰上，倒是難得清閒了一回。', '你找了個陰涼處坐著，看人來人往，心裡靜了下來。']), {fx: {s: -3}}); }
}
// 地點行動的文字：先用城市寫好的；沒寫的，依這件事的效果組一句，不再出現「沒什麼特別的事」
function locText(lk, a) {
  const own = (P().locT || {})[a.id]; if (own && own.length) return pickFresh(own);
  const sk = Object.keys(a.sk || {}).filter(k => FS.SK[k]), f = a.fx || {};
  const head = pickFresh([`你${a.n.replace(/^去/, '去了')}。`, `這一趟${a.n.replace(/^去/, '')}，花了大半天。`, `你抽空${a.n.replace(/^去/, '去了')}。`]);
  const body = sk.length ? pick([`${sk.map(k => FS.SK[k][0]).join('、')}上，多了點心得。`, `一面做，一面琢磨，${FS.SK[sk[0]][0]}的門道又摸熟了一些。`, `做得不算出色，但${FS.SK[sk[0]][0]}比上回順手。`]) : '';
  const tail = f.s < 0 ? pick(['回來時，心裡鬆快了許多。', '一身的疲憊散了大半。']) : f.s > 0 ? pick(['累得不輕。', '回來時腰酸背痛。']) : f.h > 0 ? '身子養好了些。' : '';
  return head + body + tail;
}
// 從一組文字裡挑一句，避開最近用過的
function pickFresh(arr) { S.recentT = S.recentT || []; const fresh = arr.filter(t => !S.recentT.includes(t)); const t = pick(fresh.length ? fresh : arr); S.recentT = S.recentT.concat(t).slice(-24); return t; }
// 工作
function work() {
  const c = careerOf();
  S.routine = {t: 'work'};
  act(() => {
    S.mw = (S.mw || 0) + 1; const fat = [1, .7, .4][Math.min(2, S.mw - 1)], ot = S.mw >= 3;
    if (!c) { me('四處打零工。'); const luck = Math.random(); outcome({t: luck < .3 ? pick(['一連幾天都沒找到活，只能在街口乾等。', '好不容易接了趟活，主家卻賴了一半的工錢。']) : pick(['替人搬了幾天貨。', '幫人跑腿送信，賺了幾個錢。', '碼頭缺人手，你扛了幾天米包。', '替人修了半個月的牆。']), fx: {wa: Math.round((luck < .3 ? .08 : .25) * fat * 100) / 100, h: ot ? -6 : -3, s: ot ? 6 : 3}, sk: {labor: 2}, tg: 'work'}); if (Math.random() < .2) drawCard(null); return; }
    const pay = c.pay * (1 + S.c.rank * .6) * (1 + skl(c.k) / 150) / 2 * (tal('t_merchant') ? 1.15 : 1) * (S.f.openSea !== undefined && c.id === 'sea' ? 1.5 : 1) * (S.econ || 1);
    me(`${c.exam ? '埋頭讀書，順便替人抄寫、代筆，賺點筆墨錢。' : `做${c.r[S.c.rank]}的活。`}${ot ? '（這個月第三趟，硬撐著加班）' : ''}`);
    skCtx = 'work';
    const r = roll(FS.SK[c.k][1], c.k, 6 + S.c.rank * 2);
    const res = r.crit === 1 ? {m: 1.6, xp: 2, t: workGood(c), fx: {r: 1}} : r.ok ? {m: 1, xp: 1, t: workText(c)} : r.crit === -1 ? {m: .1, xp: 0, t: workBad(c, 1), fx: {h: -5, s: 5}} : {m: .55, xp: 0, t: workBad(c), fx: {s: 3}};
    S.c.cxp += res.xp;
    const fx = Object.assign({wa: Math.round(pay * res.m * fat * 100) / 100, h: ot ? -6 : -3, s: ot ? 6 : 3}, res.fx); if (res.fx && res.fx.h) fx.h += res.fx.h; if (res.fx && res.fx.s) fx.s += res.fx.s;
    outcome({t: res.t, fx, sk: {[c.k]: r.ok ? 1.6 : .8}, tg: 'work'}, {dice: r.txt});
    skCtx = '';
    promo();
    if (!S.pend && Math.random() < .25) { const pool = FS.cards.filter(x => x.at === 'work' && x.when && x.when.car && [].concat(x.when.car).includes(c.id) && eligible(x, 'work')); if (pool.length) showCard(pickW(pool, x => (x.w || 3) * repW(x.id))); }
  });
}
const STUDY = {ok: ['一部《孟子》又溫了一遍，有幾處從前不懂的地方忽然通了。', '白天替人寫家書、抄契約，晚上點燈讀書，日子過得緊，倒也踏實。', '先生出的題目，你連作了三篇八股，自覺一篇比一篇有樣子。', '書坊的掌櫃找你抄了一部書，抄完手痠，倒也賺了幾個錢。', '和同窗互相出題考校，你答得比上回順。'], good: ['一篇文章被先生拿去給同窗傳看，說是今年最好的一篇。', '書坊請你替新刻的選本寫序，給了一筆潤筆。', '你忽然想通了破題的竅門，下筆如有神助。'], bad: ['讀了一個月，腦子裡卻一團漿糊，越讀越心慌。', '替人代筆寫錯了一個字，主家不肯付錢。', '油燈點到半夜，眼睛熬得通紅，文章還是寫不出來。'], worse: ['大病一場，書也讀不下，代筆的活也丟了。', '寫給主家的狀子出了紕漏，被人找上門來理論。']};
// 各職業專屬的工作文字：FS.WT[職業id] = {ok, good, bad, worse}；每則可寫成字串，或 [最低官階, 最高官階, 文字]
function wtPool(c, k) { const W = FS.WT || {}, w = (c.wk && W[c.wk]) || W[S.place + ':' + c.id] || W[c.id]; if (!w || !w[k]) return null; const r = S.c.rank || 0; const l = w[k].filter(x => typeof x === 'string' || (r >= x[0] && r <= x[1])).map(x => typeof x === 'string' ? x : x[2]); return l.length ? l.map(x => fmtN(x)) : null; }
function workText(c) { if (c.exam) return pick(STUDY.ok); const w = wtPool(c, 'ok'); if (w) return pick(w); return pick([`做了十來天${c.n}的活，手上的功夫又熟了些。`, `${c.n}這一行，你越來越摸得著門道。`, '忙忙碌碌，總算把這陣子的活做完了。', '一天天照規矩做下來，沒出錯，也沒什麼新鮮事。', '活不算多，做完還能早點收工。', `有位老主顧特地指名找你，說上回${c.n}的活做得好。`]); }
function workGood(c) { if (c.exam) return pick(STUDY.good); const w = wtPool(c, 'good'); if (w) return pick(w); return pick([`這陣子手順得出奇，${c.n}的活一件接一件，件件漂亮。`, '你想出一個省工的法子，旁人都來跟你學。', '一位大主顧對你的活讚不絕口，額外多給了賞錢。', `同行裡有人開始打聽你的名字了。`]); }
function workBad(c, bad) { if (c.exam) return pick(bad ? STUDY.worse : STUDY.bad); const w = wtPool(c, bad ? 'worse' : 'bad'); if (w) return pick(w); return bad ? pick(['出了大紕漏，賠錢不說，還得低聲下氣去賠罪。', '幹活時一個不留神傷了手，好幾天動彈不得。', '你和主顧當面吵了起來，這單生意算是砸了。', '交出去的活被退了回來，全部重做。']) : pick(['一時分心出了差錯，扣了工錢，還挨了一頓罵。', '這陣子諸事不順，忙了半天沒落下什麼。', '該有的家什不湊手，事情拖了好些天。', '上頭的人看你不順眼，好差事都輪不到你。', '天公不作美，活做得斷斷續續。']); }
function promo() {
  const c = careerOf(); if (!c || c.exam || S.c.rank >= c.r.length - 1) return;
  const need = 10 * (S.c.rank + 1);
  if (S.c.cxp >= need) {
    const r = roll('cha', c.k, 8 + S.c.rank * 2, has('amb') ? 1 : 0);
    if (r.ok) { S.c.rank++; S.c.cxp = 0; S.f[`rk_${c.id}${S.c.rank}`] = T(); say(`你升為「${c.r[S.c.rank]}」了。`, {fx: {r: 4}, dice: r.txt}); apply({r: 4}); }
    else { S.c.cxp = Math.floor(need * .6); say('這次的機會落到了別人頭上。', {fx: {s: 5}, dice: r.txt}); apply({s: has('amb') ? 9 : 5}); }
  }
}
// 職涯差事：舊有的專長（P().sp）＋ FS.CX[職業id] 的多個選項；FS.CXOFF[id] 關掉舊專長
// 選項 {n, d, a, s, dc（難度）, ok, no, of, nf（of/nf 的 wa 是「一趟工作工錢」的倍數）, rk（最低官階）, y（[[起,迄],…] 只在這些年份）, need, run, cx（成功給的職涯經驗）, set, npc}
function spList(c) {
  if (!c || c.eraOff) return []; const L = []; const old = !c.wk && P().sp[c.id];
  if (old && !(FS.CXOFF || {})[c.id] && !(FS.CXOFF || {})[S.place + ':' + c.id]) L.push(Object.assign({key: 'old'}, old));
  ((c.wk && (FS.CX || {})[c.wk]) || (FS.CX || {})[S.place + ':' + c.id] || (FS.CX || {})[c.id] || []).forEach((o, i) => L.push(Object.assign({key: 'x' + i}, o)));
  return L;
}
function spOk(o) { if (o.rk && (S.c.rank || 0) < o.rk) return {ok: 0, why: `要升到「${careerOf().r[o.rk]}」`}; if (o.y && !o.y.some(([a, b]) => S.y >= a && S.y <= b)) return {ok: 0, why: o.yw || '眼下沒有這種差事'}; if (o.need && !meets(o.need)) return {ok: 0, why: o.hint || '條件不足'}; return {ok: 1}; }
function spAct(key) {
  const c = careerOf(); const L = spList(c); if (!L.length) return;
  const o = L.find(x => x.key === key) || (S.routine && S.routine.t === 'sp' && L.find(x => x.key === S.routine.key)) || L[0];
  if (!spOk(o).ok) return; closeP(); S.routine = {t: 'sp', key: o.key};
  act(() => { me(o.n + '。'); if (o.run) RUN[o.run](o); else cxRun(c, o); });
}
function cxRun(c, o) {
  const base = c.pay * (1 + (S.c.rank || 0) * .6) * (1 + skl(c.k) / 150) / 2 * (S.econ || 1);
  const sc = f => { if (!f) return null; const x = Object.assign({}, f); if (x.wa) x.wa = Math.round(x.wa * base * 100) / 100; return realFx(x); };
  skCtx = 'work';
  const r = roll(o.a || FS.SK[o.s || c.k][1], o.s || c.k, (o.dc || 8) + (S.c.rank || 0));
  const f = sc(r.ok ? (o.of || {wa: 1.2}) : (o.nf || {s: 4}));
  if (f) apply(f); say(fmtN(pick(r.ok ? o.ok : o.no)), {fx: f, dice: r.txt});
  gainSk(o.s || c.k, r.ok ? 1.6 : .8); skCtx = '';
  if (r.ok) { S.c.cxp += o.cx ?? 1; if (o.set) S.f[o.set] = T(); if (o.npc && Math.random() < (o.npcP ?? .25)) { const n = makeNpcFrom(o.npc); sys(`你結識了${n.n}。`); } }
  if (o.heat) S.heat = clamp((S.heat || 0) + o.heat * (r.ok ? 1 : 2), 0, 100);
  if (!r.ok && o.fight && Math.random() < .5) startFight(o.fight);
  promo();
}
// 照常過日子
function routine() {
  if (!canAct() || !S.routine) return;
  S.ffStop = 0; const startW = S.c.w, startT = T(), startSk = Object.assign({}, S.c.sk); let n = 0;
  const lim = stage() === 'adult' ? 36 : 12;
  while (n < lim && canAct() && !S.ffStop) {
    n++;
    const r = S.routine;
    if (stage() === 'adult') { if (r.t === 'work') work(); else if (r.t === 'sub') subWork(); else if (r.t === 'loc') locAct(r.lk, r.aid); else if (r.t === 'sp') spAct(r.key); else if (r.t === 'insp') inspect(); else if (r.t === 'org') orgRun(); else break; }
    else if (stage() === 'child') { if (r.t === 'kid') kidAct(r.id); else break; }
    else growUp();
    if (S.c.h < 35 || S.c.s > 80) { sys('身體或心情亮起了警訊，先停下來。'); break; }
  }
  const mo = T() - startT; if (mo > 0) { const gains = SKK.map(k => [k, Math.floor(S.c.sk[k] || 0) - Math.floor(startSk[k] || 0)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${FS.SK[k][0]} +${v}`); sys(`照常過了 ${mo} 個月。財產 ${S.c.w - startW >= 0 ? '+' : ''}${fmtW(S.c.w - startW)} ${curN()}${gains.length ? '；' + gains.join('、') : ''}。`); }
  finish();
}

/* ---------- 職業 ---------- */
/* 職業跟著朝代：FS.CERA['城:id'] || FS.CERA[id] = [{e: 朝代或陣列, y: [起, 迄], n, r, d, wk, off: '停用原因', tr: 換代卡 id}]，取第一條符合的 */
function ceraRule(c) { const C = FS.CERA || {}, L = C[S.place + ':' + c.id] || C[c.id]; if (!L) return null; const e = eraOf(), y = S.y; const i = L.findIndex(o => (!o.e || [].concat(o.e).includes(e)) && (!o.y || (y >= o.y[0] && y <= o.y[1]))); return i < 0 ? null : {o: L[i], i}; }
const _ceraC = {};
function carE(c) { if (!c || !S) return c; const x = ceraRule(c); if (!x) return c; const k = S.place + '|' + c.id + '|' + x.i, o = x.o; return _ceraC[k] || (_ceraC[k] = Object.assign({}, c, o.n ? {n: o.n} : {}, o.r ? {r: o.r} : {}, o.d ? {d: o.d} : {}, o.wk ? {wk: o.wk} : {}, {eraOff: o.off || null, eraK: k})); }
function carList() { return P().car.map(carE); }
function ceraKey() { const c = S.c.car && P().car.find(x => x.id === S.c.car); if (!c) return ''; const x = ceraRule(c); return S.place + '|' + c.id + '|' + (x ? x.i : '-'); }
/* 每月檢查：在職中碰上改朝換代（或走進另一個朝代的地方），換名、停用或跳換代卡 */
function ceraCheck() {
  if (!S.c.car) { S.c.ceraK = ''; return; }
  const k = ceraKey(), old = S.c.ceraK; S.c.ceraK = k; if (!old || old === k || old.split('|')[1] !== S.c.car) return;
  const c = careerOf(), x = ceraRule(P().car.find(z => z.id === S.c.car)), o = x ? x.o : {};
  const tr = o.tr && CARD[o.tr];
  if (tr) { S.q.push({id: o.tr, at: T()}); return; }
  if (c.eraOff) { sys(`${c.eraOff}你只好另謀出路。`); S.c.car = null; S.c.rank = 0; S.c.cxp = 0; S.c.ceraK = ''; return; }
  if (S.c.rank >= c.r.length) S.c.rank = c.r.length - 1;
  const base = P().car.find(z => z.id === S.c.car); sys(c.n !== base.n ? `世道變了，你這一行如今叫「${c.n}」，你是${c.r[S.c.rank]}。${c.d}。` : `世道變了：${c.d}。你如今是${c.r[S.c.rank]}。`);
}
/* 換代卡的選項：job: {to: 職業id 或 null, rank: 數字或 'keep'} */
function jobTo(j) {
  if (j.to === null) { if (S.c.car) { S.c.car = null; S.c.rank = 0; S.c.cxp = 0; S.c.ceraK = ''; } return; }
  const id = j.to === 'same' ? S.c.car : j.to; const c = id && P().car.find(x => x.id === id); if (!c) return; const cc = carE(c);
  const r = j.rank === 'keep' || j.rank === undefined ? S.c.rank : j.rank;
  S.c.car = id; S.c.rank = Math.max(0, Math.min(cc.r.length - 1, r)); S.c.cxp = 0; S.c.carT = T(); S.c.ceraK = ceraKey();
}
function careerOf() { return S.c.car ? carE(P().car.find(c => c.id === S.c.car)) : null; }
E.carTop = () => { const c = careerOf(); return c && S.c.rank >= c.r.length - 1; };
function canCar(c) {
  if (age() < 16) return {ok: false, why: '未成年'};
  if (c.req.y && S.y < c.req.y) return {ok: false, why: '這一行還沒興起', lock: 1};
  if (c.req.fl && S.fant < c.req.fl) return {ok: false, why: '需要更高的奇幻程度', hide: 1};
  if (c.eraOff) return {ok: false, why: c.eraOff, hide: 1};
  const r = Object.assign({}, c.req); delete r.y; delete r.fl;
  if (!meets(r)) return {ok: false, why: '條件：' + (c.hint || ''), lock: 1};
  if (c.fem === 'only' && S.c.g === 'm') return {ok: false, why: '這一行只有女子'};
  if (S.c.g === 'f') {
    if (c.fem === 'no') return {ok: false, why: '這個時代不容許女子擔任'};
    if (c.fem === 'widow') return S.c.widow && single() ? {ok: true, br: null, why: '以亡夫的名義經營'} : {ok: false, why: '女子難以自立門戶。突破：守寡後以亡夫名義經營'};
    if (c.fem === 'disguise') return {ok: true, br: 'disguise', why: '突破：女扮男裝，每年都可能被識破'};
    if (c.fem === 'gossip') return {ok: true, br: 'gossip', why: '突破：頂著閒言閒語，名聲會慢慢下降'};
  }
  if (c.cel && !single()) return {ok: false, why: '須獨身'};
  return {ok: true};
}
function subOk(c) { const r = canCar(c); return r.ok && !c.exam && c.id !== 'official' && !c.cel && c.id !== S.c.car; }
function setSub(id) { const c = carE(P().car.find(x => x.id === id)); if (!c || !subOk(c)) return; S.c.sub = id; S.c.subRank = 0; S.c.subXp = 0; S.c.subBr = canCar(c).br || null; sys(`你兼做起「${c.n}」當副業。`); closeP(); finish(); }
function dropSub() { if (!S.c.sub) return; const c = carE(P().car.find(x => x.id === S.c.sub)); S.c.sub = null; sys(`你放下了${c ? c.n : ''}這份副業。`); closeP(); finish(); }
function subWork() {
  const c = S.c.sub && carE(P().car.find(x => x.id === S.c.sub)); if (!c) return; closeP(); S.routine = {t: 'sub'};
  act(() => {
    S.mw = (S.mw || 0) + 1; const fat = [1, .7, .4][Math.min(2, S.mw - 1)];
    const pay = c.pay * .5 * (1 + (S.c.subRank || 0) * .5) * (1 + skl(c.k) / 150) / 2 * (tal('t_merchant') ? 1.15 : 1) * (S.econ || 1) * fat;
    skCtx = 'work'; const r = roll(FS.SK[c.k][1], c.k, 7);
    if (r.ok) S.c.subXp = (S.c.subXp || 0) + 1; me(`抽空做${c.n}的副業。`);
    outcome({t: r.ok ? pick([`忙完正事之後，你又做了幾天${c.n}的活。`, `副業雖然賺得不多，${FS.SK[c.k][0]}倒是越練越熟。`, '兩頭跑雖然累，多一份進項總是好的。']) : pick(['兩頭忙，兩頭都沒顧好。', '副業的主顧嫌你不夠上心，換了別人。', '累得打瞌睡，活做得馬馬虎虎。']), fx: {wa: Math.round(pay * (r.ok ? 1 : .4) * 100) / 100, h: -3, s: 4}, sk: {[c.k]: r.ok ? 1.2 : .6}, tg: 'work'}, {dice: r.txt}); skCtx = '';
    if ((S.c.subRank || 0) < 1 && S.c.subXp >= 15) { const r = roll('cha', c.k, 9); if (r.ok) { S.c.subRank = 1; say(`你的副業做出了名堂，成了「${c.r[1]}」。`, {dice: r.txt}); } else S.c.subXp = 8; }
  });
}
function carLock() { return S.c.car && S.c.carT !== undefined ? Math.max(0, 12 - (T() - S.c.carT)) : 0; }
function setCar(id) {
  const c = carE(P().car.find(x => x.id === id)), r = canCar(c); if (!r.ok || carLock()) return;
  const old = careerOf();
  if (old) { if (old.exam) S.c.examRank = Math.max(S.c.examRank || 0, S.c.rank); if (S.c.rank >= 1) { apply({s: 6}); sys(`你辭去了${old.n}的位子。${old.r[S.c.rank]}的身分，就這樣放下了。`); } }
  S.c.car = id; S.c.rank = c.exam ? (S.c.examRank || 0) : 0; S.c.cxp = 0; S.c.ceraK = ceraKey(); S.c.br = r.br || null; S.c.brY = 0; S.c.carT = T();
  sys(`你開始走「${c.n}」這條路。` + (S.c.br === 'disguise' ? '你束起胸、換上男裝，連聲音都刻意壓低。' : ''));
  if (S.c.br) apply({s: 8});
  closeP(); finish();
}
function examInfo(y, m) {
  const c = careerOf(); if (!c || !c.exam || c.eraOff) return null;
  y = y ?? S.y; m = m ?? S.m; const r = S.c.rank;
  const nx = (mod, mon) => { for (let k = 0; k < 4; k++) { const yy = y + k; if (yy % 3 === mod && (k > 0 || m <= mon)) return yy; } return y; };
  if (r === 0) return {n: '院試', ok: (m === 2 || m === 3) && y % 3 !== 1, when: '每三年兩次，三、四月', d: 15};
  if (r === 1) return {n: '鄉試', ok: m === 7 && y % 3 === 1, when: `三年一次，八月在${xiangOf()}。下一次在 ${nx(1, 7)} 年`, d: 19};
  if (r === 2) return {n: '會試', ok: m === 1 && y % 3 === 2, when: `鄉試隔年二月，要上北京。下一次在 ${nx(2, 1)} 年`, d: 23};
  return null;
}
function takeExam() {
  const e = examInfo(); if (!e || !e.ok || !canAct()) return; closeP();
  if (idExamBlock()) { idMao(); return; }
  act(() => {
    me(`赴考${e.n}。`);
    const r = roll('int', 'read', e.d, Math.floor(skl('read') / 20) + (has('dili') ? 1 : 0) + trB('exam'));
    if (r.ok && S.c.mao && Math.random() < .15) { S.q.unshift({built: 'idcaught', at: T()}); }
    if (r.ok) { S.c.rank++; S.c.examRank = S.c.rank; const f = {r: e.n === '會試' ? 40 : e.n === '鄉試' ? 20 : 8, s: -10}; apply(f); say(e.n === '會試' ? '金榜題名！你考中了進士。報喜的人敲鑼打鼓到了家門口。到「職涯」可以改走為官之路。' : `放榜了，你考中了${['', '秀才', '舉人'][S.c.rank]}。`, {fx: f, dice: r.txt}); if (S.c.rank >= 3) { S.f.jinshi = T(); S.c.nick = S.c.nick || '進士公'; } }
    else { const f = {s: 12}; apply(f); say(pick(['榜上沒有你的名字。', '名落孫山。回程的船上，你一句話也沒說。']), {fx: f, dice: r.txt}); }
    if (S.c.br === 'disguise' && Math.random() < .08) S.q.push({built: 'exposed', at: T()});
  });
}

/* ---------- 組織 ---------- */
function joinOrg(id, d) { if (!S.org[id]) { S.org[id] = {rep: 10, rank: 0}; sys(`你成了「${P().orgs[id].n}」的一員。`); } S.org[id].rep = clamp(S.org[id].rep + d, -100, 100); }

/* ---------- 戰鬥 ---------- */
function startFight(f) {
  const foe = Object.assign({hp: 3, atk: 9, n: '對手'}, f);
  S.fight = {foe, hp: 3 + Math.floor(attr('str') / 30) + (tier('fist') > 1 ? 1 : 0) + (has('veteran') ? 1 : 0) + (tal('t_leader') ? 1 : 0) + (S.bag.armor ? 1 : 0) + Math.min(1, (roleOf('guard').length + roleOf('thug').length) && f.ally !== 0 ? 1 : 0), def: 0, win: f.win, lose: f.lose, flee: f.flee};
  fightPrompt(`${foe.n}擋在你面前。`);
}
function fightPrompt(t) {
  const F = S.fight; const opts = ['attack', 'defend']; S.moves.slice(0, 3).forEach((m, i) => { if (skl(m.sk || 'fist') >= 25) opts.push('m' + i); }); opts.push('flee'); if (!F.foe.noTalk) opts.push('talk');
  const ws = WPN.slice(0, 3).sort((a, b) => skl(b) - skl(a))[0];
  const lab = {attack: `進攻（${FS.SK[ws][0]}）`, defend: '防守', flee: '逃跑', talk: '開口談判'};
  S.moves.slice(0, 3).forEach((m, i) => lab['m' + i] = `使出「${m.n}」`);
  S.pend = {kind: 'fight', opts};
  push({k: 'ev', t: `${t}\n你的氣力 ${'●'.repeat(Math.max(0, F.hp))}・${F.foe.n} ${'●'.repeat(Math.max(0, F.foe.hp))}`, ch: opts.map(o => lab[o]), sub: opts.map(o => o[0] === 'm' && o !== 'move' ? `${S.moves[+o.slice(1)].parts}・熟練 ${S.moves[+o.slice(1)].lv}` : ''), tag: '交手'});
}
function fightRound(o) {
  const F = S.fight; const ws = skl('blade') >= skl('fist') ? 'blade' : 'fist';
  if (o === 'flee') { const r = roll('str', 'wild', has('lame') ? 11 : 9); if (r.ok) { say('你找到空隙，轉身就跑，總算脫身。', {dice: r.txt}); endFight(F.flee || {t: '', fx: {s: 5}}); return; } say('你沒跑掉，反而挨了一下。', {dice: r.txt}); F.hp--; }
  else if (o === 'talk') { const r = roll('cha', 'talk', 11); if (r.ok) { say(`你一番話說得${F.foe.n}停了手。`, {dice: r.txt}); endFight(F.flee || {t: '', fx: {r: 2}}); return; } say('對方根本不聽，一拳就揮了過來。', {dice: r.txt}); F.hp--; }
  else {
    // 招式：第一個部件決定用什麼兵器，第二個影響命中與傷害，第三個是附帶效果
    const mv = o[0] === 'm' ? S.moves[+o.slice(1)] : null, pt = mv ? mv.parts.split('・') : [];
    const wsk = mv ? (mv.sk || ws) : (WPN.slice(0, 3).sort((a, b) => skl(b) - skl(a))[0]);
    let bonus = o === 'defend' ? -2 : 0, dmg = 1;
    if (mv) { bonus += 1 + (mv.lv || 0); if (pt[1] === '快') bonus += 1; if (pt[1] === '重') { bonus -= 1; dmg = 2; } if (pt[1] === '巧') bonus += F.foe.armor ? 2 : 1; }
    if (F.foe.shaken) bonus += 1;
    fightCtx = 1; const r = roll('str', wsk, F.foe.atk, bonus + (S.bag.armor ? 0 : 0)); fightCtx = 0;
    if (r.ok) {
      if (r.crit === 1) dmg++; if (o === 'defend') dmg = 0; if (mv && pt[2] === '破防' && F.foe.armor) dmg++;
      F.foe.hp -= dmg; let extra = '';
      if (mv && pt[2] === '連擊' && Math.random() < .4) { F.foe.hp--; extra = '緊接著又補上一擊！'; }
      if (mv && pt[2] === '震懾' && !F.foe.shaken) { F.foe.shaken = 1; F.foe.atk = Math.max(5, F.foe.atk - 1); extra = `${F.foe.n}被你的氣勢壓住，動作慢了下來。`; }
      say(dmg ? `你${mv ? `一招「${mv.n}」` : ''}擊中了${F.foe.n}。${extra}` : '你穩穩守住，抓到了對方的破綻。', {dice: r.txt});
      if (mv) { mv.xp = (mv.xp || 0) + 1; if (mv.xp >= 4 * ((mv.lv || 0) + 1) && (mv.lv || 0) < 3) { mv.lv = (mv.lv || 0) + 1; mv.xp = 0; sys(`「${mv.n}」更純熟了（熟練 ${mv.lv}）。`); } }
    } else {
      let hit = o === 'defend' ? (Math.random() < .4 ? 1 : 0) : 1;
      if (mv && pt[1] === '詐' && Math.random() < .5) hit = 0;
      if (mv && pt[2] === '反擊' && Math.random() < .5) { F.foe.hp--; say(`你吃了一記，卻順勢反手還了一招。`, {dice: r.txt}); F.hp -= hit; }
      else { F.hp -= hit; say(hit ? `${F.foe.n}打中了你。` : mv && pt[1] === '詐' ? '你虛晃一招，讓對方撲了個空。' : '你擋住了這一下。', {dice: r.txt}); }
    }
    gainSk(wsk, 1.5);
  }
  if (F.foe.hp <= 0) { endFight(Object.assign({}, F.win || {t: '你贏了。'}, {won: 1})); return; }
  if (F.hp <= 0) { const inj = Math.random(); const lose = Object.assign({}, F.lose || {t: '你被打倒在地。'}); lose.fx = Object.assign({h: -22}, lose.fx || {}); endFight(lose); if (inj < .25) { addTrait('scarred'); S.c.look.extra.push(pick(['額角留了一道疤', '左臂上有一道長長的刀疤', '鼻樑被打歪了一點'])); } else if (inj < .32) addTrait('lame'); return; }
  fightPrompt('');
}
function endFight(res) { const F = S.fight; S.fight = null; S.pend = null; if (res.won) { S.wins = (S.wins || 0) + 1; if (S.wins >= 3) addTrait('swordsman'); } outcome(res); }

/* ---------- 具名效果 ---------- */
const RUN = FS.RUN = Object.assign(FS.RUN || {}, {
  visArr() { if (single() && !S.f.noArr) S.q.push({built: 'arr', at: T() + 1}); },
  visHeal() { const n = S.npcs.find(x => x.id === S.k.vis); if (n) n.bT += 24; },
  visLend() { const n = S.npcs.find(x => x.id === S.k.vis); const amt = Math.max(1, Math.round(S.c.w * .12 * 100) / 100); apply({w: -amt}); say('', {fx: {w: -amt}}); if (n) S.q.push({built: 'repay', id: n.id, amt, at: T() + 6 + rnd(12)}); },
  visVenture() { const amt = Math.max(2, Math.round(S.c.w * .2 * 100) / 100); apply({w: -amt}); say('', {fx: {w: -amt}}); S.q.push({built: 'venture', id: S.k.vis, amt, at: T() + 8 + rnd(10)}); },
  visCarSk() { const c = careerOf(); if (c) { skCtx = 'teach'; gainSk(c.k, 4); skCtx = ''; } },
  visNeck() { const nk = Object.keys(S.c.neckT || {}).filter(k => (S.c.sk[k] || 0) % 25 > 24.9); if (nk.length) { const k = pick(nk), cap = Math.ceil(S.c.sk[k]); skCtx = 'teach'; neck(k, .5, S.c.sk[k], cap, 3); skCtx = ''; } else { const ks = SKK.filter(k => skl(k) >= 10).sort((a, b) => skl(b) - skl(a)); if (ks.length) { skCtx = 'teach'; gainSk(ks[0], 4); skCtx = ''; } } },
  visLegacy() { const ks = SKK.filter(k => skl(k) >= 10).sort((a, b) => skl(b) - skl(a)).slice(0, 2); skCtx = 'teach'; for (const k of ks) { gainSk(k, 8); const cur = S.c.sk[k]; if (cur % 25 > 24.9) neck(k, 1, cur, Math.ceil(cur), 4); } skCtx = ''; },
  visGift() { const it = pick(['herb', 'wine', 'sweet', 'book_classic', 'book_med', 'brush', 'needle', 'abacus'].filter(k => FS.IT[k])); gain(it); say('', {it}); },
  visRumor() { if (!drawCard(pick(['market', 'teahouse', 'dock', null]))) say('不過說到底，也就是些捕風捉影的閒話。'); },
  // 相處（人際頁的「相處」）
  sc(o) { if (SCR) SCR.run(o); },
  hang(o) {
    const n = S.npcs.find(x => x.id === S.k.vis); if (!n) return;
    const ta = n.g === 'f' ? '她' : '他', L = d => { n.love = clamp(n.love + d, -100, 100); };
    const often = n.lastH !== undefined && T() - n.lastH < 3; n.lastH = T(); const m = (often ? .3 : 1) * (n.love >= 80 ? .5 : 1);
    const cost = f => Math.max(.05, Math.round(S.c.w * f * 100) / 100), se = Math.floor(S.m / 3);
    if (o.k === 'meal') { const c = cost(.02), f = {w: -c, s: -4}; apply(f); L(Math.round((6 + (has('soc') ? 2 : 0)) * m));
      say(pick([`你請${n.n}吃了一頓，兩人邊吃邊聊，從天南聊到地北。`, `你們找了間小館子，點了幾樣菜、溫了一壺酒。${n.n}喝得臉都紅了，話也多了起來。`, `${n.n}嘴上說不用破費，筷子卻沒停過。吃完拍拍肚子說：「下回我請。」`]) + (often ? `\n不過才剛聚過，${ta}興致沒那麼高。` : ''), {fx: f});
      if (Math.random() < .25) { say(`席間${n.n}說起一件事——`); RUN.visRumor(); } return; }
    if (o.k === 'gift') { const c = cost(.05), f = {w: -c}; apply(f); const greed = (n.tr || []).includes('greed'); L(Math.round((greed ? 14 : 10) * m));
      say(pick([`你挑了一份禮送給${n.n}。${ta}推辭了兩次，最後還是收下了，眼睛笑得彎彎的。`, `${n.n}拆開你送的東西，愣了一下：「你怎麼知道我正缺這個？」`, `禮不算重，但${n.n}看得出你用了心。`]) + (greed ? `\n${n.n}掂了掂份量，臉上的笑又深了幾分。` : ''), {fx: f}); return; }
    if (o.k === 'out') { const f = {s: -6}; apply(f); L(Math.round(5 * m));
      say(pick([[`春光正好，你和${n.n}出城踏青，在河邊坐了一下午。`, `你們去看了一場戲，散場時天都黑了。`], [`天熱，你和${n.n}去水邊乘涼，脫了鞋把腳泡在水裡。`, `你們去逛了夜市，${n.n}在每個攤子前都要停一下。`], [`秋高氣爽，你和${n.n}去登高，看了一整片紅了的山。`, `你們去廟會湊熱鬧，擠得滿身大汗，回來時兩手都是吃的。`], [`下雪了，你和${n.n}圍著火盆煮茶，看外面的雪越下越大。`, `年節前，你陪${n.n}去辦年貨，一路上討價還價，笑個不停。`]][se]), {fx: f});
      if (n.love >= 45 && !NOROM.includes(n.rel) && !n.child) checkHeart(n); return; }
    if (o.k === 'help') { L(-3);
      if (n.love < 55 && Math.random() < .3) { say(`${n.n}面有難色：「這事……我恐怕幫不上。」你也不好再開口。`, {fx: {s: 3}}); apply({s: 3}); return; }
      const x = Math.random();
      if (x < .3) { const amt = Math.max(.3, Math.round(S.c.w * .08 * 100) / 100 + .3); apply({w: amt}); say(`${n.n}二話不說，拿了一筆錢給你：「先拿去用，不急著還。」`, {fx: {w: amt}}); S.f['owe_' + n.id] = T(); }
      else if (x < .6) { say(`${n.n}想了想，替你出了個主意，又把${ta}會的那一手仔仔細細教給你。`); RUN.visNeck(); }
      else if (x < .85) { say(`${n.n}說：「我倒認識一個人……」替你牽了條線。`); if (!drawCard(pick(['market', 'teahouse', null]))) RUN.socialize(); }
      else { const f = {s: -8}; apply(f); say(`${n.n}沒幫上什麼實際的忙，卻陪你把難處從頭說了一遍。說完，心裡輕鬆多了。`, {fx: f}); }
      return; }
    if (o.k === 'learn') { const ks = SKK.filter(k => skl(k) >= 5).sort(() => Math.random() - .5).slice(0, 1); L(Math.round(4 * m));
      say(pick([`你和${n.n}下了一下午的棋，輸多贏少，倒也學了幾招。`, `你們互相比劃各自的本事，${n.n}看得連連點頭。`, `你們爭了一晚上，誰也說服不了誰，卻都覺得痛快。`]));
      skCtx = 'teach'; for (const k of ks) gainSk(k, 1.5); gainSk('talk', .6); skCtx = ''; return; }
    if (o.k === 'mend') { const r = roll('cha', 'talk', 9); if (r.ok) { L(15); say(`你把話說開了。${n.n}沉默了好久，最後嘆口氣：「算了，都過去了。」`, {dice: r.txt}); } else { L(-5); apply({s: 4}); say(`話沒說兩句又吵了起來。${n.n}甩下一句「你根本不懂」，扭頭就走。`, {dice: r.txt, fx: {s: 4}}); } return; }
    if (o.k === 'cut') { n.rel = '舊識'; n.love = Math.min(n.love, -30); apply({s: -3}); say(`你跟${n.n}把話說絕了。從此以後，路上碰見也只當沒看見。`, {fx: {s: -3}}); return; }
  },
  vHeart() { const n = S.npcs.find(x => x.id === S.k.vis); if (n && !NOROM.includes(n.rel) && !n.child) checkHeart(n); },
  vWed() { const n = S.npcs.find(x => x.id === S.k.vis); if (n) n.wed = 1; },
  vFeud() { const n = S.npcs.find(x => x.id === S.k.vis); if (n) { n.love = Math.min(n.love, -25); if (!NOROM.includes(n.rel)) n.rel = '舊識'; } },
  stfHeart() { const s = stfNow(); const n = s && s.np && S.npcs.find(x => x.id === s.np); if (n) checkHeart(n); },
  stfRumor() { RUN.visRumor(); },
  stfPay(o) { const s = stfNow(); if (!s) return; const v = Math.round(s.wage * o.m * 100) / 100; if (v > 0) { const p = Math.min(S.c.w, v); apply({w: -p}); say('', {fx: {w: -p}}); } else { apply({w: -v}); say('', {fx: {w: -v}}); } },
  visDismiss() { const n = S.npcs.find(x => x.id === S.k.vis); if (n) { n.rel = '舊識'; n.love = -20; } },
  gamble() { if (FS.GAMBLE && FS.ERA && FS.ERA[S.place]) gbOpen(); else gambleQuick(); },
  gbEnd() { gbEnd(); }, gbDouble() { if (S.gbs) S.gbs.mult = 2; }, gbLoan() { gbLoan(); }, gbLeg(o) { legGain(o.leg); },
  oddMerchant() { const id = pick(['q_dice', 'q_glass', 'q_thread', 'q_mirror']); S.q.unshift({built: 'buyRare', id, price: Math.max(8, Math.round(S.c.w * .3)), at: T()}); },
  dreamItem() { if (Math.random() < .3) { const id = pick(['q_dice', 'q_glass', 'q_thread', 'q_mirror']); gain(id); say(`那是一件奇物：${FS.IT[id].n}。`, {it: id, cls: 'lore'}); } else { gain('herb'); say('只是一把帶著露水的草藥。', {it: 'herb'}); } },
  // 結識一個人：性別依玩家性向（媒妁 mm:1 一律異性；卡片寫死「她／他」的用 g）；年紀相近、至少 15；不會心動的對象改用交友的文字
  meetRomance(o) {
    o = o || {}; const a0 = age(), lo = Math.max(15, a0 - 3), hi = Math.max(lo + 2, a0 + 4);
    const g = o.g || (o.mm === 1 ? (S.c.g === 'm' ? 'f' : 'm') : loveG());
    const n = makeNpcFrom({g, age: [lo, hi], rel: '朋友', love: 25});
    const car = careerOf(), lv = single() && a0 >= 15 && attracted(n) && !(car && car.cel) && (S.c.ori === 'bi' || (S.c.ori === 'homo' ? n.g === S.c.g : n.g !== S.c.g));
    const pool = o.mm ? TXD.mmMeet : o.g ? TXD.intro : lv ? TX('meet') : TXD.meetF;
    say(fmtN(pick(pool), n) + `（${npcAge(n)} 歲，${n.look}）`); checkHeart(n);
  },
  parentHeal() {},
  family() { const fam = S.npcs.filter(n => n.alive && !n.hide && !n.res && !['朋友', '舊識', '心儀對象', '婚約對象', '舊情人'].includes(n.rel)); if (!fam.length) { say('家裡冷冷清清的，只有你一個人。', {fx: {s: 4}}); apply({s: 4}); return; } for (const n of fam) n.love = clamp(n.love + 6, -100, 100); say(pick(['一家人圍著桌子吃飯，說說笑笑。', '你陪家人去河邊走了走。', '你替家裡修好了漏雨的屋頂。']), {fx: {s: -6}}); apply({s: -6}); },
  studyBook() { const bks = Object.keys(S.bag).filter(k => FS.IT[k].k === 'b'); if (!bks.length) { say('你翻遍了屋子，一本書也沒有。可以去市集買。'); return; } if (!S.c.edu && skl('read') < 10) { say('你翻開書，滿紙的字一個也不認得。得先識字才行。'); return; } const b = FS.IT[pick(bks)]; gainSk(b.sk, 6); gainSk('read', 1.5); say(`你讀了一陣子《${b.n}》，${FS.SK[b.sk][0]}有了長進。`); },
  craftNamed() {
    const best = ['craft', 'art', 'cook', 'med', 'music'].sort((a, b) => skl(b) - skl(a))[0];
    if (skl(best) < 50) { gainSk(best, 3); say(`你試著做一件好東西，可惜手藝還不到家（${FS.SK[best][0]}要到精通才能做出傳世之作）。`); return; }
    const r = roll('cre', best, 10); const q = r.crit === 1 ? 3 : r.ok ? (Math.random() < .35 ? 2 : 1) : 0;
    const kind = {craft: '一匹錦緞', art: '一幅畫', cook: '一桌宴席', med: '一帖秘方', music: '一支新曲'}[best];
    const ql = ['粗製', '良品', '精品', '傳世之作'][q];
    say(`你花了整月心力，做出${kind}，品質：${ql}。`, {dice: r.txt});
    if (q >= 2) { S.pendName = {kind, q: ql, sk: best}; openP('name'); }
    gainSk(best, 3);
  },
  openShop() { openP('shop'); },
  openProps() { openP('props'); },
  stall() { const r = roll('cha', 'trade', 8); const w = r.ok ? .3 + Math.random() * .6 : .05; apply({w}); say(r.ok ? '今天的生意不錯，帶來的貨賣了大半。' : '吆喝了一整天，沒幾個人停下來看。', {fx: {w}, dice: r.txt}); },
  haul() { const w = .25 + skl('labor') / 200; apply({w}); const cu = P().cul || 'east'; say(pick({east: ['扛了幾天的米包，肩膀磨破了皮，但工錢實在。', '碼頭上的麻袋一包接一包，扛到天黑，腰都直不起來，工錢倒是當場結清。'], west: ['扛了幾天的羊毛包和酒桶，肩膀磨破了皮，但工錢實在。', '從河邊的貨船把一捆捆布料扛進倉庫，扛到天黑，工頭當場付了錢。'], ottoman: ['從船上把一袋袋香料和布匹扛進貨棧，肩膀磨破了皮，但工錢實在。', '跟著腳伕在碼頭扛了幾天貨，背上的皮都磨紅了，工錢當場結清。']}[cu] || ['扛了幾天的貨，肩膀磨破了皮，但工錢實在。']), {fx: {w}}); },
  fish() { const r = roll('wil', 'wild', 8); const w = r.ok ? .2 + Math.random() * .3 : .05; apply({w}); say(r.ok ? '網子沉甸甸的，拉上來一尾大鯉魚，拿去市集賣了好價錢。' : '一整天只網到幾條小魚。', {fx: {w}, dice: r.txt}); },
  lot() { const r = rnd(10); const t = r < 2 ? ['上上籤。解籤的老道說，你近日必有貴人相助。', {luk: 1, s: -6}] : r < 6 ? ['中平籤。老道說，凡事守中，不急不躁。', {s: -3}] : r < 9 ? ['下籤。老道皺著眉，叫你這陣子別出遠門。', {s: 5}] : ['下下籤。你捏著籤紙，心裡怎麼也不踏實。', {s: 9}]; apply(t[1]); say(t[0], {fx: t[1]}); },
  socialize() { const away = S.place !== S.home || S.trav; const alive = S.npcs.filter(n => n.alive && !n.child && !n.hide && n.rel !== '婚約對象' && (!away || ['朋友', '舊識', '心儀對象', '生意夥伴'].includes(n.rel))); if (alive.length && Math.random() < .55) { const n = pick(alive); n.love = clamp(n.love + (has('soc') ? 12 : has('shy') ? 4 : 8), -100, 100); say(`你和${n.rel}${n.n}聊了很久，感情更好了。`); } else { const n = makeNpcFrom({g: 'any', rel: '朋友', love: 25 + rnd(15)}); say(`你結識了${n.n}（${n.g === 'm' ? '男' : '女'}，${npcAge(n)} 歲），${n.look}，聊得很投機。`); checkHeart(n); } },
  school() { if (!S.c.edu && skl('read') < 10) { if (S.c.w < .5) { say(TX('schoolNo')); return; } apply({w: -.5}); S.c.edu = 1; say(TX('schoolIn'), {fx: {w: -.5}}); } gainSk('read', 5); gainSk('math', 2); say(pick(['你讀了一陣子書。', '先生講的道理，你越聽越有味道。'])); },
  herbs() { if (Math.random() < .5) { gain('herb'); say('你採到一把好草藥。', {it: 'herb'}); } else if (Math.random() < .05) { gain('ginseng'); say('在一處石縫裡，你竟挖到一支老山參！', {it: 'ginseng'}); } else say('轉了一整天，只認得出幾種常見的野草。'); },
  hunt() { const r = roll('str', 'bow', 9); const w = r.ok ? .3 + Math.random() * .4 : 0; apply({w}); say(r.ok ? '你射中了一頭麂子，扛下山賣了。' : '野兔一溜煙鑽進了草叢。', {fx: {w}, dice: r.txt}); },
  tradeRun() { const cap = Math.max(2, Math.min(Math.round(S.c.w * .3), 8 * (1 + S.c.rank))); const r = roll('cha', 'trade', 9); const back = r.crit === 1 ? cap * 2.2 : r.ok ? cap * 1.4 : r.crit === -1 ? 0 : cap * .8; const f = {w: Math.round((back - cap) * 100) / 100}; apply(f); say(r.ok ? pick([].concat(TX('tradeOk'))) : '貨到了地方，價錢卻跌了。', {fx: f, dice: r.txt}); },
  seaRun() { const r = roll('wil', 'trade', 10); const legal = S.f.openSea !== undefined; if (!legal && Math.random() < .12) { const f = {w: -Math.round(S.c.w * .4), r: -20, h: -15}; apply(f); say('官兵查船！你跳海逃走，貨全沒了。', {fx: f}); return; } const f = {w: r.ok ? 8 + Math.random() * 12 : -3, h: -5}; apply(f); say(r.ok ? '船從呂宋回來，艙裡的白銀晃得人眼花。' : '遇上風浪，丟了半船貨。', {fx: f, dice: r.txt}); },
  visitPatient() { const r = roll('int', 'med', 9); const f = r.ok ? {w: .4, r: 4} : {r: -3, s: 5}; apply(f); say(r.ok ? '病人服了你開的藥，三天就能下床了。家屬硬塞了謝禮給你。' : '病情沒有起色，家屬看你的眼神變了。', {fx: f, dice: r.txt}); },
  deliverBaby() { const r = roll('wil', 'med', 9); const f = r.ok ? {w: .5, r: 3} : {s: 10, r: -2}; apply(f); say(r.ok ? '折騰了一整夜，孩子哇的一聲哭出來，母子平安。' : '難產。你用盡了法子，總算保住了大人。', {fx: f, dice: r.txt}); },
  sellPainting() { const r = roll('cre', 'art', 10); const f = r.ok ? {w: .8 + skl('art') / 50, r: 2} : {w: .1}; apply(f); say(r.ok ? '一位鹽商看中了你的山水，出了好價錢。' : '畫掛在店裡好些天，沒人問。', {fx: f, dice: r.txt}); },
  salon() { const r = roll('cha', 'music', 10); const f = r.ok ? {w: 2 + Math.random() * 3, r: -1} : {w: .5, s: 4}; apply(f); say(r.ok ? '你一曲彈罷，滿座叫好，席間一位官員多看了你好幾眼。' : '客人喝醉了鬧事，一晚上不得安寧。', {fx: f, dice: r.txt}); if (r.ok && Math.random() < .4) makeNpcFrom({g: 'm', rel: '恩客', love: 40, age: [30, 55], romance: false}); },
  steal() { const r = roll('wil', 'stealth', 10); if (r.ok) { const f = {w: 1 + Math.random() * 3}; apply(f); say('你翻牆進了一戶大宅，摸走了幾件值錢的東西，神不知鬼不覺。', {fx: f, dice: r.txt}); } else { const f = {r: -20, h: -15, s: 15}; apply(f); say('你被巡夜的家丁逮個正著，送到衙門挨了二十板子。', {fx: f, dice: r.txt}); } },
  match() { const r = roll('cha', 'talk', 9); const f = r.ok ? {w: .8, r: 2} : {s: 4}; apply(f); say(r.ok ? '兩家人一拍即合，謝媒的紅包很厚。' : '說了半天，女家嫌男家窮，這門親沒成。', {fx: f, dice: r.txt}); },
  catchThief() { startFight({n: '竊賊', hp: 2, atk: 8, win: {t: '你把竊賊押回了衙門，知縣賞了你幾錢銀子。', fx: {w: .5, r: 3}}, lose: {t: '竊賊掙脫了，你還挨了一頓打。', fx: {s: 6}}}); },
  kidDad() { const id = CP().cls[S.c.cls].id; const m = (CP().kidDad || {})[id] || ['labor', '你幫著爹做事。']; gainSk(m[0], 5); say(m[1]); },
  pawn() { take('silk'); apply({w: 2.5}); say('當鋪的朝奉翻來覆去看了半天，給了你二兩半銀子。', {fx: {w: 2.5}}); },
  resell() { const r = roll('cha', 'trade', 9); const f = {w: r.ok ? .5 + Math.random() * .8 : -.3}; apply(f); say(r.ok ? '你從鄉下收來的生絲，轉手賣給機戶，賺了一點差價。' : '收來的絲成色不好，壓價賣了出去。', {fx: f, dice: r.txt}); },
  smuggleJob() { const r = roll('wil', 'stealth', 10); if (r.ok) { const f = {w: 3 + Math.random() * 4}; apply(f); say('你連夜把一批絲綢送上了停在海灣裡的船，船主當場付了銀子。', {fx: f, dice: r.txt}); if (S.org.smugglers) S.org.smugglers.rep += 4; } else { const f = {s: 12, w: -1}; apply(f); say('巡檢司的船在附近打轉，你只好把貨沉進河裡。', {fx: f, dice: r.txt}); } },
  petition() { const r = roll('int', 'law', 9); const f = {w: r.ok ? .4 : .1, r: r.ok ? 1 : 0}; apply(f); say(r.ok ? '你寫的狀子條理分明，主家贏了官司，多給了你一份謝禮。' : '狀子遞上去，被駁了回來。', {fx: f, dice: r.txt}); },
  tellStory() { const r = roll('cha', 'talk', 9); const f = {w: r.ok ? .4 + Math.random() * .3 : .05}; apply(f); say(r.ok ? '你講到武松打虎，滿堂的茶客都站了起來，賞錢扔了一桌。' : '你講得乾巴巴的，茶客們紛紛低頭喝茶。', {fx: f, dice: r.txt}); },
  drill() { const k = ['blade', 'fist', 'pole'].sort((a, b) => skl(b) - skl(a))[0]; gainSk(k, 6); say(`你在山裡找了塊空地，一練就是一整天。${FS.SK[k][0]}越來越純熟。`); },
  estate() { const base = (CP().cls[S.c.cls].rent || 0) + S.assets.reduce((a, x) => a + (x.inc || 0), 0); const r = roll('cha', 'math', 9); const f = {w: Math.round(base * (r.ok ? .6 : .2) * 100) / 100}; apply(f); say(r.ok ? '你親自下鄉查帳，發現莊頭瞞報了收成，追回了一筆租子。' : '莊頭說今年收成不好，你也查不出什麼。', {fx: f, dice: r.txt}); },
  leaseTalk() { const r = roll('cha', 'talk', 10); if (r.ok) { S.f.lowRent = T(); const f = {r: 2}; say(TX('leaseOk'), {fx: f, dice: r.txt}); apply(f); } else { const f = {s: 6}; apply(f); say(TX('leaseNo'), {fx: f, dice: r.txt}); } },
  borrowGrain() { apply({w: 2}); S.debt = (S.debt || 0) + 3; say(TX('borrow'), {fx: {w: 2}}); },
  bigOrder() { const r = roll('cre', 'craft', 10); const f = {w: r.ok ? 1.5 + skl('craft') / 40 : .2, r: r.ok ? 2 : 0}; apply(f); say(r.ok ? TX('bigOrder') : '趕工趕得太急，有幾匹布被挑出了毛病，壓了價錢。', {fx: f, dice: r.txt}); },
  newLoom() { apply({w: -25}); S.assets.push({id: 'loom' + T(), n: '新添的織機', inc: .7, val: 25}); say('新織機抬進了屋，咿咿呀呀地響了起來。家裡多雇了一個織工。', {fx: {w: -25}}); },
  restock() { const r = roll('int', 'trade', 9); const f = {w: r.ok ? .6 + Math.random() * .6 : -.2}; apply(f); say(r.ok ? '你在鄉下收到一批便宜的好貨，回城一擺上架就賣掉大半。' : '進來的貨不好賣，堆在店裡占地方。', {fx: f, dice: r.txt}); },
  mindShop() { const w = .25 + skl('trade') / 200 + (S.f.bigShop !== undefined ? .3 : 0); apply({w}); say(pick(['你守著店，客人一個一個來。', '午後生意清淡，你趴在櫃台上打算盤。', '一個老主顧來買東西，順便跟你聊了半天家常。']), {fx: {w}}); },
  collectDebt() { const r = roll('cha', 'talk', 9); const f = {w: r.ok ? .8 : 0, s: r.ok ? 0 : 5}; apply(f); say(r.ok ? '你上門好說歹說，欠帳的王二總算把拖了半年的帳還了。' : '欠帳的人家裡只剩一張破床，你空手而回。', {fx: f, dice: r.txt}); },
  expandShop() { apply({w: -60}); S.f.bigShop = T(); S.assets.push({id: 'shopx', n: '擴建的店面', inc: 1.2, val: 60}); say('你把隔壁的鋪子也盤了下來，打通了牆，店面大了一倍。', {fx: {w: -60}}); },
  ferry() { const w = .3 + skl('labor') / 250; apply({w}); say(pick(['載了一船去虎丘燒香的婦人，一路聽她們說笑。', '一個書生包了你的船遊石湖，邊喝酒邊吟詩。', '兩個商人在船上談了一路生意。']), {fx: {w}}); },
  nightCargo() { const r = roll('wil', 'stealth', 10); if (r.ok) { const f = {w: 2 + Math.random() * 2}; apply(f); say('半夜，幾個人把幾口沉甸甸的木箱搬上船。你什麼也沒問，天亮前送到了地方。', {fx: f, dice: r.txt}); if (Math.random() < .3) S.f.smuggle_contact = T(); } else { const f = {w: -1, r: -8, h: -8}; apply(f); say('巡河的官船攔住了你。箱子裡是私鹽，你挨了一頓板子。', {fx: f, dice: r.txt}); } },
  banquet() { apply({w: -3}); gainSk('etiq', 4); const n = makeNpcFrom({g: 'any', age: [30, 60], rel: '朋友', love: 35}); const f = {r: 4, s: -4}; apply(f); say(`你在家中擺了一桌宴席。席間結識了${n.n}，${npcAge(n)} 歲，${n.look}。`, {fx: {w: -3, r: 4}}); },
  bribeYamen() { apply({w: -5}); S.f.yamen_known = T(); say('你托人給知縣送了一份「節禮」。往後衙門裡辦事，處處方便了。', {fx: {w: -5}}); },
  charity() { apply({w: -4, r: 12}); say('災年裡，你在城門口開了粥廠，一連施了半個月的粥。街坊都在說你家的好話。', {fx: {w: -4, r: 12}}); },
  ritual() { const r = roll('wil', 'ritual', 10); const f = r.ok ? {w: .7, r: 2} : {s: 4}; apply(f); say(r.ok ? (S.fant >= 3 ? '符紙無火自燃，屋裡那股陰冷的氣息散了。' : '法事做完，主家說夜裡睡得安穩多了。') : '鈴鐺搖了半夜，主家的孩子還是哭個不停。', {fx: f, dice: r.txt, cls: 'lore'}); }
});

/* ---------- 物品 ---------- */
function useIt(id) {
  const it = FS.IT[id]; if (!S.bag[id] || !it.use) return;
  if (it.use === 'glass') { if (!S.prev) { sys('沙漏一動也不動。只有在一個月剛過去時才能使用。'); return; } const pv = JSON.parse(S.prev); pv.c.lifeMod = (S.c.lifeMod || 0) + 1; pv.bag = Object.assign({}, S.bag); pv.bag.q_glass--; if (!pv.bag.q_glass) delete pv.bag.q_glass; pv.prev = null; S = pv; sys('沙漏倒轉，上個月重新來過。你覺得自己老了一點。'); draw(); closeP(); finish(); return; }
  if (it.use === 'thread') { const n = S.npcs.filter(x => x.alive && (x.rel === '心儀對象' || x.rel === '朋友') && attracted(x)).sort((a, b) => b.love - a.love)[0]; if (!n) { sys('紅線找不到可以牽的人。'); return; } n.love = clamp(n.love + 40, -100, 100); n.rel = '心儀對象'; take(id); sys(`紅線輕輕一顫。${n.n}看你的眼神不一樣了。`); finish(); openP('bag'); return; }
  if (it.use === 'mirror') { take(id); S.c.g = S.c.g === 'm' ? 'f' : 'm'; const nm = npcName(S.c.g); S.c.n = nm.n; S.c.look = newLook(null); for (const n of S.npcs) if (n.alive) { n.love = 0; if (['配偶', '伴侶', '心儀對象'].includes(n.rel)) n.rel = '舊識'; } apply({s: 30}); S.c.car = null; S.c.rank = 0; S.c.br = null; sys(`鏡中的人變了。你成了「${S.c.n}」。走在街上，再也沒有人認得你。`); finish(); openP('bag'); return; }
  take(id); apply(it.use); say(`用了${it.n}。`, {fx: it.use}); finish(); openP('bag');
}
function buy(id) { const it = FS.IT[id], p = priceOf(id); if (S.c.w < p) return; apply({w: -p}); gain(id); sys(`買了${it.n}。`); finish(); openP('shop'); }
function buyProp(id) { const p = P().props.find(x => x.id === id); if (!p || S.c.w < p.p || S.assets.some(a => a.id === id)) return; apply({w: -p.p, r: p.rep || 0}); S.assets.push({id, n: p.n, inc: p.inc, val: p.p}); sys(`在牙行立了契，買下${p.n}。`); finish(); openP('props'); }
function sellProp(id) { const i = S.assets.findIndex(a => a.id === id); if (i < 0) return; const a = S.assets.splice(i, 1)[0]; apply({w: Math.round(a.val * .85)}); sys(`賣掉了${a.n}，拿回 ${fmtW(a.val * .85)} ${curN()}。`); finish(); openP('props'); }
E.worth = () => S.c.w + S.assets.reduce((a, x) => a + x.val, 0) + (S.biz || []).reduce((a, b) => a + ((P().biz || []).find(x => x.id === b.id) || {p: 0}).p * .7, 0);

/* ---------- 人際操作 ---------- */
function court(id) {
  const n = S.npcs.find(x => x.id === id); if (!n || !canAct()) return; closeP(); S.routine = null;
  act(() => { me(`花心思接近${n.n}。`); const r = roll('cha', 'talk', 9); n.love = clamp(n.love + (r.ok ? 14 : 4), -100, 100); outcome({t: r.ok ? fmtN(pick(TX('date')), n) : `${n.n}今天心事重重，沒說幾句話就走了。`, tg: 'social'}, {dice: r.txt}); });
}
function visit(id) {
  const n = S.npcs.find(x => x.id === id); if (!n || !canAct()) return; closeP(); S.routine = null;
  act(() => {
    me(`去看看${n.rel}${n.n}。`); if (TALK) TALK.recall(n);
    S.k.vis = n.id; n.vs = n.vs || {};
    // 來得太勤，效果打折
    const often = n.lastV !== undefined && T() - n.lastV < 3; n.lastV = T();
    const d = Math.round(((has('soc') ? 6 : has('shy') ? 2 : 4) + (has('beloved') ? 2 : 0)) * (often ? .4 : 1));
    n.love = clamp(n.love + d, -100, 100);
    const pool = often && Math.random() < .5 ? [] : FS.VISIT.filter(v => visOk(v, n));
    if (pool.length && Math.random() < .8) {
      const v = pickW(pool, v => (v.w || 3) * repW(v.id));
      n.vs[v.id] = T(); showCard(v);
    } else outcome({t: often && Math.random() < .5 ? pick([`${n.n}笑著說：「你怎麼又來了？」語氣裡有一點不耐煩。`, `才隔沒多久又上門，${n.n}有點不知道該跟你聊什麼。`]) : visLine(n), fx: {s: -4}, tg: 'social', sk: {talk: 1}});
    if (!S.pend && n.alive && (n.rel === '朋友' || n.rel === '青梅竹馬')) checkHeart(n);
    if (n.res) resCheck();
  });
}
// 門路解鎖後，若那些去處還差技能，提示還缺什麼、在哪裡
function unlockHint(flag) {
  const out = [];
  for (const k in P().loc) for (const x of P().loc[k].acts || []) {
    const nd = x.need; if (!nd || nd.flag !== flag) continue;
    const lack = Object.entries(nd.sk || {}).filter(([s, v]) => skl(s) < v).map(([s, v]) => `${FS.SK[s][0]} ${v}`);
    out.push(`「${x.n.replace(/（暗）$/, '')}」在${P().loc[k].n}${lack.length ? `，還要${lack.join('、')}` : ''}`);
  }
  return out.length ? `\n（${out.join('；')}）` : '';
}
function visGroup(n) { if (n.res) return 'res'; if (n.child) return 'kid'; for (const g in FS.VG) if (FS.VG[g].includes(n.rel)) return g; return 'friend'; }
function visOk(v, n) {
  if (v.g && !v.g.includes(visGroup(n))) return false;
  if (v.role && !v.role.includes(n.res)) return false;
  if (!placeOK(v)) return false;
  if (v.lo !== undefined && n.love < v.lo) return false; if (v.hi !== undefined && n.love > v.hi) return false;
  if (v.once && n.vs[v.id] !== undefined) return false;
  if (n.vs[v.id] !== undefined && T() - n.vs[v.id] < (v.cd || 24)) return false;
  // 同一張拜訪卡換個人也不會馬上再來：全家共用冷卻，看越多次隔越久；一輩子最多 4 次
  if (S.seen[v.id] !== undefined && T() - S.seen[v.id] < cdGrow(v.id, Math.max(36, v.cd || 24))) return false;
  if (!capOK(v, 4)) return false;
  if (v.need && !meets(v.need)) return false;
  return !v.when || v.when(n, S);
}
function visLine(n) {
  const ta = n.g === 'f' ? '她' : '他', g = visGroup(n), se = Math.floor(S.m / 3);
  const seaL = [[`院子裡的桃花開了，你和${n.n}坐在樹下說話。`, `春雨綿綿，${n.n}留你喝了一壺新茶。`], [`天熱，${n.n}切了一盤瓜，你們搖著扇子閒聊。`, `蟬叫得震天響，${n.n}和你在簷下乘涼。`], [`${n.n}家門口曬滿了新收的穀子，${ta}招呼你進屋坐。`, `秋風起了，${n.n}給你添了件衣裳，嘮叨你穿得太少。`], [`屋裡生著火盆，你和${n.n}剝著花生，有一搭沒一搭地聊。`, `年關近了，${n.n}正忙著醃臘肉，硬塞了一條給你。`]][se];
  const byG = {parent: [`${n.n}問你吃得好不好、睡得好不好，問了三遍。`, `${n.n}的頭髮又白了些。你陪${ta}坐了一下午。`], sib: [`你和${n.n}聊起各自的日子，誰也沒比誰輕鬆。`, `${n.n}抱怨家裡那口子，你聽著聽著就笑了。`], friend: [`你和${n.n}喝茶聊天，說了不少近況。`, `${n.n}說起街上新開的鋪子、誰家的閒話，你聽得津津有味。`, `你們下了兩盤棋，各贏一盤。`], mentor: [`${n.n}問了問你最近的長進，點點頭沒多說。`, `${n.n}說起年輕時走南闖北的事，你聽得入神。`], spouse: [`你和${n.n}難得清閒，一起把家裡收拾了一遍。`, `${n.n}靠在你身邊縫補衣裳，屋裡很安靜。`], junior: [`${n.n}恭恭敬敬地給你倒茶，問了幾個問題。`], kid: [`${n.n}纏著你講故事，聽到一半就睡著了。`, `${n.n}又長高了，站在門邊比了比，得意得很。`]};
  const cold = [`${n.n}對你不冷不熱，說了幾句就推說有事。`, `你們坐著，半天找不到話說。`];
  return pick(n.love < 15 ? cold : (byG[g] || byG.friend).concat(seaL));
}
/* ---------- 人物主動找上門、相處 ---------- */
// 每月有機會：親友、熟人自己找上門。人在外地時只有寫信來的（far）才會到
function npcCall() {
  if (S.trav || S.jail) return false;
  const away = S.place !== (S.home || S.place);
  const ppl = S.npcs.filter(n => n.alive && !n.gone && !n.hide && npcAge(n) >= 5 && !(n.res && n.love < 25));
  for (let i = ppl.length - 1; i > 0; i--) { const j = rnd(i + 1); [ppl[i], ppl[j]] = [ppl[j], ppl[i]]; }
  for (const n of ppl.slice(0, 6)) {
    n.vs = n.vs || {}; S.k.vis = n.id;
    const pool = (FS.CALL || []).filter(v => (!away || v.far) && (v.kid ? stage() === 'child' : stage() === 'adult') && visOk(v, n));
    if (!pool.length) continue;
    const v = pickW(pool, v => (v.w || 3) * repW(v.id)); n.vs[v.id] = T(); showCard(v); return true;
  }
  return false;
}
// 相處：花 1 點行動力，挑一種方式跟對方相處
function hang(id) {
  const n = S.npcs.find(x => x.id === id); if (!n || !canAct() || S.ap <= 0 || !CARD.p_hang) return; closeP(); S.routine = null;
  act(() => { me(`去找${n.rel}${n.n}。`); S.k.vis = n.id; n.vs = n.vs || {}; showCard(CARD.p_hang); });
}
/* ---------- 雇工的私事與交情 ---------- */
const stfNow = () => (S.staff || []).find(x => x.id === S.k.stf);
function staffEv(only) {
  const list = only ? [only] : (S.staff || []).slice().sort(() => Math.random() - .5);
  for (const s of list) {
    s.ev = s.ev || {}; S.k.stf = s.id; const mo = T() - (s.since || T()), role = (STF()[s.type] || {}).role || '';
    const pool = (FS.STAFFEV || []).filter(v => placeOK(v) && (!v.role || v.role.includes(role)) && (!v.tr || v.tr.includes(s.tr)) && (v.mo === undefined || mo >= v.mo) && (v.lo === undefined || (s.fam || 0) >= v.lo) && (v.hi === undefined || (s.fam || 0) <= v.hi) && (v.g === undefined || v.g === s.g) && !(s.ev[v.id] !== undefined && T() - s.ev[v.id] < (v.cd || 36)) && capOK(v, v.max || 3) && (!v.need || meets(v.need)) && (!v.when || v.when(s, S)));
    if (!pool.length) continue;
    const v = pickW(pool, v => (v.w || 3) * repW(v.id)); s.ev[v.id] = T(); showCard(v); return true;
  }
  return false;
}
function staffFx(f) {
  const s = stfNow(); if (!s) return;
  if (f.loy) s.loy = clamp((s.loy || 50) + f.loy, 0, 100);
  if (f.fam) { s.fam = clamp((s.fam || 0) + f.fam, -50, 100); const n = s.np && S.npcs.find(x => x.id === s.np); if (n) n.love = clamp(n.love + f.fam, -100, 100); }
  if (!s.np && (s.fam || 0) >= 30) befriend(s);
  if (f.wage) s.wage = Math.round(s.wage * (1 + f.wage) * 100) / 100;
  if (f.sk) s.sk = Math.max(1, Math.min(5, s.sk + f.sk));
  if (f.tr) s.tr = f.tr;
  if (f.go) { S.staff.splice(S.staff.indexOf(s), 1); staffGone(s); }
}
// 雇工跟你熟了：成為人際裡的人，牙契到期也還在
function befriend(s) {
  const n = mkNpc({n: s.n, g: s.g, bT: T() - (s.age || 25) * 12 - rnd(12), rel: s.type, love: 30 + Math.round((s.fam || 0) / 3), stf: s.id});
  S.npcs.push(n); s.np = n.id;
  sys(`${s.type}${s.n}跟你漸漸熟了起來，不只是主僱。可以在「人際」找到${s.g === 'f' ? '她' : '他'}。`);
}
function staffGone(s) {
  const n = s.np && S.npcs.find(x => x.id === s.np); if (!n || !n.alive) return;
  n.stf = 0; n.rel = n.love >= 40 ? '朋友' : '舊識';
  if (n.love >= 40) sys(`${s.n}雖然不在你家做事了，你們還是常來往。`);
}
function chatStaff(sid) {
  const s = (S.staff || []).find(x => x.id === sid); if (!s || !canAct() || S.ap <= 0) return; closeP(); S.routine = null;
  act(() => {
    me(`和${s.type}${s.n}閒話家常。`); S.k.stf = s.id;
  setReborn();
  if (S.ended) { S.over = 1; S.pend = {built: 'over'}; push({k: 'ev', t: '這一家人的故事，停在了 1912 年。下一輩子，你想生在哪個年代？', ch: ['轉生']}); return; }
    const often = s.lastC !== undefined && T() - s.lastC < 3; s.lastC = T();
    const d = Math.round((has('soc') ? 9 : has('shy') ? 4 : 7) * (often ? .4 : 1));
    if (Math.random() < .35 && staffEv(s)) { staffFx({fam: d}); return; }
    staffFx({fam: d, loy: often ? 1 : 4});
    const ta = s.g === 'f' ? '她' : '他';
    outcome({t: pick(often ? [`${s.n}手上的活還沒做完，陪你說了兩句就告退了。`, `才聊過沒多久，${s.n}一時也想不出什麼新鮮事。`] : [`${s.n}說起老家的事：家裡幾口人、田裡收成如何、娘的眼睛越來越不好。`, `你問${s.n}這陣子過得慣不慣。${ta}愣了一下，說從來沒有東家問過這個。`, `${s.n}講了幾件街坊的閒話，說得繪聲繪影，你笑得前仰後合。`, `你和${s.n}一起把院子裡的東西收拾好，順口聊起各自小時候的事。`, `${s.n}說起${ta}以前待過的那戶人家，東家多刻薄、伙食多差。說完又補一句：「這裡好多了。」`, `${s.n}平常話不多，今天卻跟你說了好一陣子。`]), tg: 'social', sk: {talk: .6}});
  });
}
function propose(id) {
  const n = S.npcs.find(x => x.id === id); if (!n || !canAct() || n.love < 60) return; closeP();
  act(() => {
    const same = n.g === S.c.g; me(same ? `向${n.n}表明心意。` : `請媒人到${n.n}家提親。`);
    if (same) { n.rel = '伴侶'; outcome({t: '你們決定在一起。這份感情只能藏在心裡，不能讓外人知道。', fx: {s: -10}}); }
    else { n.rel = '配偶'; S.f.noArr = T(); outcome({t: fmtN(TX('wed'), n), fx: {s: -10, r: 3}}); }
  });
}
function adopt() {
  const cost = Math.max(2, Math.round(S.c.w * .1)); if (S.c.w < cost || !canAct()) return; closeP();
  act(() => { const g = Math.random() < .5 ? 'm' : 'f'; const kid = mkNpc({n: P().name(S.c.sur, pick(g === 'm' ? P().m : P().f)), sur: S.c.sur, g, bT: T() - (1 + rnd(4)) * 12, rel: g === 'm' ? '養子' : '養女', child: 1, love: 50, born: []}); S.npcs.push(kid); me('從族裡過繼一個孩子。'); outcome({t: `${kid.n}成了你的孩子。`, fx: {w: -cost, s: -5}}); });
}

/* ---------- 死亡與傳承 ---------- */
function heirs() { return S.npcs.filter(n => n.alive && n.child); }
function die(cause) {
  const c = S.c; S.pend = null; S.fight = null; S.dead = 1; S.q = [];
  const car = careerOf(), a = age();
  S.dyn.push({n: c.n, nick: c.nick, g: c.g, y0: Math.floor(c.bT / 12), y1: S.y, age: a, job: car ? car.r[c.rank] : '', w: Math.round(E.worth()), aims: c.aimDone.slice()});
  push({k: 'yr', t: '一生落幕'});
  say(`${c.nick ? `「${c.nick}」` : ''}${c.n}，${S.y} 年${MN(S.m)}，${cause}，享年 ${a} 歲。${car ? `一生以${car.r[c.rank]}為業。` : ''}${c.aimDone.length ? `完成了志向：${c.aimDone.map(k => FS.AIM[k].n).join('、')}。` : ''}留下家產約 ${fmtW(E.worth())} ${curN()}。`);
  checkAch();
  if (ROOM && ROOM.atDeath(cause)) { finish(); return; } // 小房間：先挑三件遺物，挑完再選繼承人
  afterDeath(); finish();
}
function afterDeath() {
  const kids = heirs();
  if (kids.length) { S.pend = {built: 'heir'}; push({k: 'ev', t: `家族聲望 ${S.renown}。請選擇繼承人，以他的身分繼續這個家族：`, ch: kids.map(n => `${n.n}（${n.g === 'm' ? '男' : '女'}，${npcAge(n)} 歲）`).concat(['闔上這本史冊'])}); }
  else { S.over = 1; S.pend = {built: 'over'}; push({k: 'ev', t: '沒有留下子嗣，這個家族的故事到此為止。', ch: ['開始新的人生']}); }
}
PEND.over = () => newGame();
PEND.relic = (pd, j) => ROOM.pick(pd, j);
PEND.talk = (pd, j) => TALK && TALK.pick(pd, j);
function succeed(n) {
  const old = S.c, a = npcAge(n), born = n.born || [];
  const c = {n: n.n, sur: n.sur || old.sur, g: n.g, bT: n.bT, bd: 1 + rnd(28), zod: zodFor(P(), Math.floor(n.bT / 12), n.bT % 12), zb: {}, cls: old.cls, bp: old.bp, born, tr: rollTraits(), a: newAttrs(born, old.a), sk: {}, h: 88, s: 15, r: Math.round(old.r * .5), w: Math.round(old.w * .85 * 100) / 100 * (S.perks.trade ? 1.1 : 1), car: null, rank: 0, cxp: 0, edu: Math.random() < P().cls[old.cls].edu[n.g] + .25 || !!S.perks.books, ori: n.ori, oriK: 0, look: newLook(old.look), nick: '', aim: null, aimDone: [], br: null, brY: 0, widow: 0, lifeMod: 0, alone: 0};
  c.zb = zbFor(P(), c.zod);
  { const pool = Object.keys(FS.TAL).filter(k => FS.TAL[k].rar < 3); c.tal = []; while (c.tal.length < 2) { const k = pick(pool); if (!c.tal.includes(k)) c.tal.push(k); } for (const k of AK) c.a[k] = clamp(c.a[k] + c.tal.reduce((v, t) => v + ((FS.TAL[t].a || {})[k] || 0), 0), 1, 100); }
  // 依年齡補上一些技能
  if (a >= 6) { for (const k of ['read', 'labor', 'talk', 'craft']) c.sk[k] = Math.min(40, (a - 5) * (k === 'read' ? (c.edu ? 2.5 : .3) : 1.2)); }
  const sp = S.npcs.find(x => x.alive && (x.rel === '配偶' || x.rel === '伴侶'));
  const sibs = heirs().filter(x => x.id !== n.id);
  S.npcs = [mkNpc({n: old.n, sur: old.sur, g: old.g, bT: old.bT, rel: old.g === 'm' ? '先父' : '先母', alive: false, love: 60})];
  if (sp) S.npcs.push(Object.assign(sp, {rel: sp.g === 'm' ? '父親' : '母親', love: 60}));
  for (const s of sibs) S.npcs.push(Object.assign(s, {child: 0, rel: s.g === 'm' ? '兄弟' : '姊妹', love: 40}));
  S.lifeN = {}; // 新的一代：重複次數重新算（冷卻時間照舊）
  S.heat = Math.round((S.heat || 0) * .3); S.jail = 0; S.jailK = null; delete S.f.wanted; delete S.exp; if (S.trav) { S.trav = null; restoreCity(S.place); } if (S.my) S.my.pw = Math.round(S.my.pw * .8);
  S.c = c; applyTalStart(); S.gen++; delete S.f.noArr; S.dead = 0; S.meDone = 0; S.adv = 0; S.q = []; S.opps = []; S.ap = 3; S.routine = null;
  for (const id in S.bag) if (FS.IT[id].k === 'c' && Math.random() < .5) delete S.bag[id];
  push({k: 'yr', t: `第 ${S.gen} 代`});
  say(`你是${c.n}，${a} 歲。你繼承了家產 ${fmtW(c.w)} ${curN()}${S.assets.length ? '，還有' + S.assets.map(x => x.n).join('、') : ''}。\n個性：${c.tr.map(t => FS.TR[t].n).join('、')}${born.length ? '；天生：' + born.map(t => FS.BORN[t].n).join('、') : ''}\n天賦：${c.tal.map(t => FS.TAL[t].n).join('、')}\n${describe(c, a)}`);
  if (ROOM) ROOM.applyStart();
  S.pend = null;
}
/* 1912：清朝結束，遊戲收尾 */
function endQing() {
  const c = S.c, car = careerOf(), a = age();
  S.ended = 1; S.dead = 1; S.q = []; S.routine = null;
  S.dyn.push({n: c.n, nick: c.nick, g: c.g, y0: Math.floor(c.bT / 12), y1: S.y, age: a, job: car ? car.r[c.rank] : '', w: Math.round(E.worth()), aims: c.aimDone.slice(), alive: 1});
  const y0 = S.dyn[0].y0, home = S.home || S.place, seen = [];
  for (let y = y0; y <= 1912; y++) { const e = eraAt(home, y * 12 + 6); const n = e ? FS.ERA_NAME[e] : realmOf(P()); if (n && !seen.includes(n)) seen.push(n); }
  push({k: 'yr', t: '1912・一個時代結束了'});
  say(`宣統三年十二月，清帝退位。從 ${y0} 年到今天，${S.dyn.length} 代人走過了${seen.join('、')}。\n${S.dyn.map((d, i) => `第 ${i + 1} 代　${d.nick ? `「${d.nick}」` : ''}${d.n}（${d.y0}–${d.alive ? '' : d.y1}${d.alive ? '今' : ''}）${d.job ? '・' + d.job : ''}`).join('\n')}\n家族聲望 ${S.renown}。`, {cls: 'hist', tag: '終章'});
  checkAch();
  S.pend = {built: 'qingend'};
  push({k: 'ev', cls: 'hist', t: `${c.n}今年 ${a} 歲。窗外有人在剪辮子，有人在放鞭炮，也有人關起門來哭。這一家人的故事，就說到這裡。`, ch: ['闔上史冊']});
  finish();
}
PEND.qingend = () => { if (ROOM && ROOM.atDeath('清朝結束')) { finish(); return; } afterDeath(); finish(); };
function endDynasty() { setReborn(); S.over = 1; S.pend = {built: 'over'}; push({k: 'ev', t: `${S.dyn.length} 代人的故事，到此為止。`, ch: ['開始新的人生']}); }

/* ========== 擴充系統：常駐人物、牙行雇工、產業、遠行、壞事、組織、表白、商店 ========== */

/* ---------- 地點常駐人物 ---------- */
const RES = id => (P().res || []).find(x => x.id === id);
function resNpc(rid) {
  const R = RES(rid); if (!R) return null; S.res = S.res || {};
  let n = S.res[rid] !== undefined && S.npcs.find(x => x.id === S.res[rid]);
  if (n && n.alive) return n;
  const g = R.g === 'any' ? (Math.random() < .5 ? 'm' : 'f') : R.g;
  const old = n; n = mkNpc({g, bT: T() - (R.age[0] + rnd(R.age[1] - R.age[0] + 1)) * 12 - rnd(12), rel: R.rel, love: 0, res: rid, hide: 1});
  S.npcs.push(n); S.res[rid] = n.id;
  if (old && !old.hide) sys(`${R.rel}換了人，現在是${n.n}。`);
  return n;
}
function meetRes(rid) {
  const R = RES(rid), n = resNpc(rid); if (!n || !canAct() || S.ap <= 0) return; closeP(); S.routine = null;
  act(() => {
    me(`去結識${R.rel}。`);
    const r = roll('cha', 'talk', 7 + (R.hard || 0));
    n.hide = 0; n.love = r.ok ? 20 + rnd(10) : 6;
    outcome({t: (typeof R.meet === 'function' ? R.meet(n) : R.meet).replace(/\{n\}/g, n.n).replace(/\{ta\}/g, n.g === 'f' ? '她' : '他') + (r.ok ? '' : `\n不過${n.n}對你沒什麼印象，得多來走動幾趟。`), tg: 'social', sk: {talk: 1}}, {dice: r.txt});
    resCheck();
  });
}
function resCheck() {
  for (const R of P().res || []) {
    const n = S.res && S.npcs.find(x => x.id === S.res[R.id]); if (!n || !n.alive || n.hide) continue;
    for (const u of R.un || []) if (n.love >= u.lv && S.f[u.flag] === undefined) { S.f[u.flag] = T(); say(u.t.replace(/\{n\}/g, n.n).replace(/\{ta\}/g, n.g === 'f' ? '她' : '他') + unlockHint(u.flag), {tag: '門路'}); }
  }
}

/* ---------- 牙行：雇工 ---------- */
const STF = () => P().staff || {};
const staffOf = t => (S.staff || []).filter(x => x.type === t);
const roleOf = r => (S.staff || []).filter(x => (STF()[x.type] || {}).role === r);
function candGen() {
  if (S.cand && S.cand.t === T()) return S.cand.list;
  const types = Object.keys(STF()); const list = [];
  for (let i = 0; i < 4; i++) {
    const type = pick(types), D = STF()[type], g = D.g === 'any' ? (Math.random() < .5 ? 'm' : 'f') : D.g, nm = npcName(g);
    const sk = 1 + rnd(5), tr = pick(['勤快', '老實', '能幹', '懶散', '手腳不乾淨', '嘴碎', '老實']);
    list.push({id: S.nid++, n: nm.n, g, type, sk, tr, loy: 50 + rnd(20) - (tr === '手腳不乾淨' ? 15 : 0), wage: Math.round(D.wage * (.8 + sk * .1) * 100) / 100, age: D.age[0] + rnd(D.age[1] - D.age[0])});
  }
  S.cand = {t: T(), list}; return list;
}
function hire(cid, yrs) {
  const list = candGen(), i = list.findIndex(x => x.id === cid); if (i < 0) return;
  const c = list[i], fee = Math.round(c.wage * (yrs >= 5 ? 1 : yrs >= 3 ? 1.5 : 2) * 100) / 100;
  if (S.c.w < fee) return;
  apply({w: -fee}); S.staff = S.staff || []; S.staff.push(Object.assign({}, c, {until: T() + yrs * 12, since: T()})); list.splice(i, 1);
  sys(`立了牙契：雇${c.n}當${c.type}，${yrs} 年，月錢 ${fmtW(c.wage)} ${curN()}（牙錢 ${fmtW(fee)}）。`); finish(); openP('yah');
}
function fire(sid) { const i = (S.staff || []).findIndex(x => x.id === sid); if (i < 0) return; const s = S.staff.splice(i, 1)[0]; sys(`你辭退了${s.type}${s.n}。`); staffGone(s); finish(); openP('yah'); }
function renew(sid) { const s = (S.staff || []).find(x => x.id === sid); if (!s) return; const fee = Math.round(s.wage * 1.5 * 100) / 100; if (S.c.w < fee) return; apply({w: -fee}); s.until = T() + 36; s.loy = clamp(s.loy + 10, 0, 100); sys(`和${s.n}續了三年牙契。`); finish(); openP('yah'); }

/* ---------- 產業 ---------- */
const BIZ = id => (P().biz || []).find(x => x.id === id);
const myBiz = () => (S.biz || []).filter(b => BIZ(b.id));
function buyBiz(id) {
  const B = BIZ(id); if (!B || S.c.w < B.p || (S.biz || []).some(x => x.id === id) || (B.need && !meets(B.need))) return;
  apply({w: -B.p}); S.biz = S.biz || []; S.biz.push({id, since: T(), lv: 1});
  sys(`你盤下了${B.n}。記得到牙行雇齊人手：${Object.entries(B.st).map(([t, n]) => `${t} ${n} 名`).join('、')}。`);
  if (B.heat) S.heat = clamp((S.heat || 0) + B.heat, 0, 100);
  finish(); openP('yah');
}
function sellBiz(id) { const i = (S.biz || []).findIndex(x => x.id === id); if (i < 0) return; const B = BIZ(id); S.biz.splice(i, 1); const v = Math.round(B.p * .7); apply({w: v}); sys(`你把${B.n}頂讓了出去，拿回 ${v} ${curN()}。`); finish(); openP('yah'); }
// 依需求分配人手，算出每個產業的人手比例
function staffing() {
  const pool = {}; for (const s of S.staff || []) (pool[s.type] = pool[s.type] || []).push(s);
  const out = {};
  for (const b of myBiz()) {
    const B = BIZ(b.id); let need = 0, got = 0, q = 0;
    for (const [t, n] of Object.entries(B.st)) { need += n; const take = (pool[t] || []).splice(0, n); got += take.length; q += take.reduce((a, s) => a + s.sk, 0); }
    out[b.id] = {ratio: need ? got / need : 1, q: got ? q / got : 0};
  }
  return out;
}
function bizMonth() {
  const st = S.staff || []; if (!st.length && !(S.biz || []).length) return;
  // 工錢
  const wages = st.reduce((a, s) => a + s.wage, 0);
  if (S.c.w >= wages) { S.c.w -= wages; for (const s of st) { s.loy = clamp(s.loy + (s.tr === '老實' ? 1.5 : .8), 0, 100); if (s.loy >= 60) s.fam = Math.min(100, (s.fam || 0) + .4); } }
  else { S.c.w = 0; for (const s of st) s.loy = clamp(s.loy - 15, 0, 100); if (Math.random() < .5) sys('這個月發不出工錢，雇工們怨聲載道。'); }
  // 走人、到期
  for (const s of st.slice()) {
    if (s.until <= T()) { S.staff.splice(S.staff.indexOf(s), 1); sys(`${s.type}${s.n}的牙契到期，收拾東西走了。`); staffGone(s); continue; }
    if (s.until - T() === 2) sys(`${s.type}${s.n}的牙契再兩個月就到期了，要續約可到牙行。`);
    if (s.loy < 20 && Math.random() < .3) { S.staff.splice(S.staff.indexOf(s), 1); sys(`${s.type}${s.n}不辭而別。`); if (s.np) { const n = S.npcs.find(x => x.id === s.np); if (n) { n.love -= 15; } } staffGone(s); }
  }
  // 家中雇工
  const maid = Math.min(2, roleOf('maid').length); if (maid) apply({s: -1.2 * maid});
  // 產業收入
  const sf = staffing(); let inc = 0;
  const mgr = roleOf('mgr')[0], acct = roleOf('acct').length;
  for (const b of myBiz()) {
    const B = BIZ(b.id), x = sf[b.id];
    let v = B.inc * x.ratio * (.7 + x.q * .1) * (S.econ || 1) * (1 + (b.lv - 1) * .3) * (mgr ? 1.1 : 1) * (acct ? 1.15 : 1);
    for (const s of st) if (s.tr === '手腳不乾淨' && Math.random() < .08) v *= .8;
    if (x.ratio < 1 && Math.random() < .2) sys(`${B.n}人手不夠，生意做不起來。`);
    inc += v;
  }
  inc = Math.round(inc * 100) / 100; S.c.w += inc; S.bizAcc = (S.bizAcc || 0) + inc - wages;
  if (S.m % 3 === 2 && (S.biz || []).length) { sys(`這一季產業結算：進帳扣掉工錢，${S.bizAcc >= 0 ? '淨賺' : '虧了'} ${fmtW(Math.abs(S.bizAcc))} ${curN()}。`); S.bizAcc = 0; }
  // 產業事件
  if ((S.biz || []).length && Math.random() < .07 + S.biz.length * .02) drawCard('biz');
}
function inspect() {
  if (!(S.biz || []).length) return; closeP(); S.routine = {t: 'insp'};
  act(() => {
    me('親自去巡視產業。');
    const r = roll('int', 'math', 8 + Math.floor(S.biz.length / 2));
    const thief = (S.staff || []).find(s => s.tr === '手腳不乾淨' || ((STF()[s.type] || {}).role === 'mgr' && s.loy < 40));
    if (r.ok && thief) { outcome({t: `你翻帳翻出了破綻：${thief.type}${thief.n}這些日子一直在中飽私囊。`, fx: {r: 1}}, {dice: r.txt}); S.k.thief = thief.id; showCard(CARD[(P().zid || {}).caught || 'z_caught']); return; }
    for (const s of S.staff || []) s.loy = clamp(s.loy + (r.ok ? 5 : 1), 0, 100);
    const bonus = r.ok ? Math.round(myBiz().reduce((a, b) => a + BIZ(b.id).inc, 0) * .4 * 100) / 100 : 0;
    outcome({t: r.ok ? pick(['你把每一處都看過一遍，指點了幾件該改的事，夥計們做事也勤快了。', '你在鋪子裡坐了一整天，看清楚了哪些貨好賣、哪些該撤。']) : pick(['走了一圈，看起來都還過得去。', '帳本厚得像磚頭，你看得頭昏眼花。']), fx: {wa: bonus, s: 2}, sk: {trade: 1.5, math: 1}}, {dice: r.txt});
  });
}
function bizUp(id) { const b = (S.biz || []).find(x => x.id === id), B = BIZ(id); if (!b || b.lv >= 3) return; const cost = Math.round(B.p * .6 * b.lv); if (S.c.w < cost) return; apply({w: -cost}); b.lv++; sys(`${B.n}擴充了，現在是第 ${b.lv} 級。`); finish(); openP('yah'); }

/* ---------- 花錢的大事 ---------- */
function bigSpend(id) {
  const X = (P().spend || []).find(x => x.id === id); if (!X || S.c.w < X.p || (X.once && S.f['sp_' + id] !== undefined) || (X.need && !meets(X.need))) return;
  closeP(); act(() => { me(X.n + '。'); S.f['sp_' + id] = T(); outcome(Object.assign({}, X.out, {fx: Object.assign({w: -X.p}, X.out.fx || {})})); if (X.run) RUN[X.run](X); });
}

/* ---------- 遠行 ---------- */
const ROUTE = id => (P().routes || []).find(x => x.id === id);
/* ---------- 遷居：離開家鄉，到別處重新開始 ---------- */
const LOCAL_FLAGS = ['broker_ok', 'dock_friend', 'underworld', 'salt_contact', 'gamble_in', 'brothel_intro', 'yamen_known', 'bounty_ok', 'temple_refuge', 'teacher_ok', 'hanlin_rec', 'hunter_ok', 'madam_ok', 'fence_ok', 'cloth_ok', 'garden', 'teller_ok', 'sakai_contact', 'wanted', 'outlaw'];
function moveOk(M) { const D = FS.places[M.to]; return D && D.ok && stage() === 'adult' && !S.jail && (!M.need || meets(M.need)) && S.c.w >= (M.cost || 0); }
function relocate(to) {
  const M = (P().moveTo || []).find(x => x.to === to); if (!M || !moveOk(M) || !canAct()) return;
  if (S.mvAsk !== to) { S.mvAsk = to; openP('trip'); return; }
  S.mvAsk = null; const old = P(), D = FS.places[to]; closeP();
  let cash = -(M.cost || 0), lost = [];
  for (const b of (S.biz || [])) { const B = (old.biz || []).find(x => x.id === b.id); if (B) cash += B.p * .4; lost.push(B ? B.n : '產業'); }
  for (const a of S.assets) cash += a.val * .7;
  if (S.staff && S.staff.length) lost.push(`${S.staff.length} 個雇工`);
  if (S.my) lost.push(`「${S.my.n}」`);
  S.biz = []; S.assets = []; S.staff = []; S.my = null; S.org = {}; S.cand = null; S.ped = null; S.exp = null; S.routine = null; S.opps = [];
  for (const n of S.npcs) if (n.res) { n.res = null; n.hide = 1; }
  S.res = {}; LOCAL_FLAGS.forEach(f => delete S.f[f]);
  S.heat = 0; S.c.r = Math.round((S.c.r || 0) * .4);
  const keepCar = id => id && D.car.some(c => c.id === id);
  if (!keepCar(S.c.car)) { if (S.c.car) lost.push('原來的差事'); S.c.car = null; S.c.rank = 0; S.c.br = null; }
  if (!keepCar(S.c.sub)) S.c.sub = null;
  S.place = to; S.moved = (S.moved || 0) + 1; S.f['moved_' + to] = T();
  apply({w: Math.round(cash * 100) / 100});
  const fam = S.npcs.filter(n => n.alive && (['配偶', '伴侶'].includes(n.rel) || (n.child && !n.wed))).length;
  say(`${M.go || `你收拾了行李，離開了${old.n}。`}${fam ? '家人跟著你一起上路。' : ''}${lost.length ? `留在${old.n}的有：${lost.join('、')}。` : ''}到了${D.n}，這裡沒有人認得你，一切都要重新開始。`, {tag: '遷居', fx: {w: Math.round(cash * 100) / 100}});
  S.ffStop = 1; finish();
}
E.relocate = relocate;
/* ========== 地圖與旅行：在城與城之間走動（周遊） ========== */
// S.home 是家所在的城，S.place 是人現在所在的城。離開一座城時，把那座城的在地狀態收進 S.cities[城]，
// 回來時再拿出來：產業、雇工、組織、常駐人物、惡名、在地門路都跟著城走，人走了也還記得你。
const MAPD = () => FS.MAP || {nodes: {}, edges: []};
const mapOK = id => !!(MAPD().nodes[id] && FS.places[id] && FS.places[id].ok);
const homeOf = () => S.home || S.place;
const SLOT = ['biz', 'staff', 'my', 'org', 'res', 'heat', 'opps', 'cand', 'ped', 'bizAcc'];
const CAR_K = ['car', 'rank', 'cxp', 'br', 'brY', 'carT'], SUB_K = ['sub', 'subRank', 'subXp', 'subBr'];
function stashCity(id, dest) {
  const k = {t: T()}; SLOT.forEach(x => { k[x] = S[x]; });
  k.f = {}; LOCAL_FLAGS.forEach(f => { if (S.f[f] !== undefined) { k.f[f] = S.f[f]; delete S.f[f]; } });
  k.shown = []; for (const n of S.npcs) if (n.res && !n.hide && n.alive) { k.shown.push(n.id); n.hide = 1; }
  const D = FS.places[dest], has = cid => cid && D && D.car.some(c => c.id === cid);
  if (S.c.car && !has(S.c.car)) { k.car = {}; CAR_K.forEach(x => { k.car[x] = S.c[x]; }); S.c.car = null; S.c.rank = 0; S.c.br = null; }
  if (S.c.sub && !has(S.c.sub)) { k.sub = {}; SUB_K.forEach(x => { k.sub[x] = S.c[x]; }); S.c.sub = null; }
  S.biz = []; S.staff = []; S.my = null; S.org = {}; S.res = {}; S.heat = 0; S.opps = []; S.cand = null; S.ped = null; S.bizAcc = 0;
  S.routine = null; S.exp = null;
  S.cities = S.cities || {}; S.cities[id] = k;
}
function restoreCity(id) {
  const k = (S.cities || {})[id]; if (!k) return 0;
  const gone = T() - (k.t || T());
  SLOT.forEach(x => { if (k[x] !== undefined) S[x] = k[x]; });
  S.heat = Math.round((S.heat || 0) * Math.pow(.5, gone / 12)); // 人不在，風聲慢慢淡了
  S.opps = (S.opps || []).filter(o => o.exp > T());
  Object.assign(S.f, k.f || {});
  for (const n of S.npcs) if ((k.shown || []).includes(n.id) && n.alive) n.hide = 0;
  for (const s of S.staff || []) if (s.until <= T()) sys(`${s.type}${s.n}的牙契在你不在時到期了。`);
  S.staff = (S.staff || []).filter(s => s.until > T());
  if (k.car && !S.c.car) Object.assign(S.c, k.car);
  if (k.sub && !S.c.sub) Object.assign(S.c, k.sub);
  delete S.cities[id]; return gone;
}
// 人不在家時，家裡的產業由雇工照看：照常發工錢，收入打折
function awayMonth() {
  if (!S.cities) return; const hm = homeOf(); if (hm === S.place && !S.trav) return;
  const k = S.cities[hm]; if (!k || !(k.biz || []).length && !(k.staff || []).length) return;
  const H = FS.places[hm]; const mgr = (k.staff || []).some(s => ((H.staff || {})[s.type] || {}).role === 'mgr');
  let inc = 0; for (const b of k.biz || []) { const B = (H.biz || []).find(x => x.id === b.id); if (B) inc += B.inc * (1 + (b.lv - 1) * .3) * (S.econ || 1) * (mgr ? .75 : .5); }
  const wages = (k.staff || []).filter(s => s.until > T()).reduce((a, s) => a + s.wage, 0);
  const net = Math.round((inc - wages) * 100) / 100; S.c.w = Math.max(0, S.c.w + net); S.awayAcc = (S.awayAcc || 0) + net;
  if (S.m % 3 === 2) { sys(`${H.n}家裡捎來消息：這一季產業${S.awayAcc >= 0 ? '淨賺' : '虧了'} ${fmtW(Math.abs(S.awayAcc))} ${curN()}${mgr ? '' : '（沒有掌櫃照看，生意只做得一半）'}。`); S.awayAcc = 0; }
}
// 找路：最少天數
function xiangOf() { const x = (FS.MAP && FS.MAP.nodes[S.home || S.place] || {}).xiang; return typeof x === 'function' ? x(S.y) : x || '南京貢院'; }
function routeTo(to) {
  const M = MAPD(), from = S.place; if (!mapOK(to) || to === from) return null;
  const dist = {[from]: 0}, prev = {}, todo = new Set([from]);
  while (todo.size) {
    let u = null; for (const x of todo) if (u === null || dist[x] < dist[u]) u = x; todo.delete(u);
    if (u === to) break;
    for (const e of M.edges) { const v = e.a === u ? e.b : e.b === u ? e.a : null; if (!v || !mapOK(v)) continue; const d = dist[u] + e.days; if (dist[v] === undefined || d < dist[v]) { dist[v] = d; prev[v] = {u, e}; todo.add(v); } }
  }
  if (dist[to] === undefined) return null;
  const legs = []; for (let v = to; v !== from; v = prev[v].u) legs.unshift({from: prev[v].u, to: v, e: prev[v].e});
  const days = legs.reduce((a, l) => a + l.e.days, 0), cost = Math.round(legs.reduce((a, l) => a + l.e.cost, 0) * 100) / 100;
  return {to, legs, days, cost, risk: Math.max(...legs.map(l => l.e.risk || 1)), mo: Math.max(1, Math.round(days / 30))};
}
const travOk = R => R && stage() === 'adult' && canAct() && S.ap > 0 && !S.jail && !S.exp && !S.trav && S.c.w >= R.cost;
function travelTo(to) {
  const R = routeTo(to); if (!travOk(R)) return;
  if (S.tvAsk !== to) { S.tvAsk = to; openP('trip'); return; }
  S.tvAsk = null; closeP();
  act(() => {
    const from = S.place, D = FS.places[to], L0 = R.legs[0];
    me(`動身前往${D.n}。`); apply({w: -R.cost});
    const fam = S.npcs.filter(n => n.alive && !n.res && (['配偶', '伴侶'].includes(n.rel) || (n.child && !n.wed))).length;
    const leaveHome = from === homeOf();
    say(`${(L0.e.go || {})[from] || `你收拾行李，離開了${P().n}。`}${leaveHome ? (fam ? '家人送你到城外，說家裡的事會照看好。' : '家裡的事交代好了，你上了路。') : ''}${R.legs.length > 1 ? `\n這一趟要經過${R.legs.slice(0, -1).map(l => FS.places[l.to].n).join('、')}，` : '\n'}路上約 ${R.days} 天。`, {tag: '上路', fx: {w: -R.cost}});
    stashCity(from, to);
    S.trav = {to, from, legs: R.legs.map(l => ({to: l.to, way: l.e.way, days: l.e.days, k: [l.e.a, l.e.b].sort().join('-')})), i: 0, d: 0, mo: R.mo, t0: T()};
    S.ap = 1;
  });
}
// 路上的一個月：抽一張路上的事件，走完就到站
function roadMonth() {
  const V = S.trav; if (!V) return;
  V.d += 30;
  let leg = V.legs[V.i];
  while (leg && V.d >= leg.days) { V.d -= leg.days; V.i++; if (V.i < V.legs.length) { sys(`你經過了${FS.places[leg.to].n}，歇了幾天，又繼續上路。`); } leg = V.legs[V.i]; }
  const way = (leg || V.legs[V.legs.length - 1]).way;
  if (!leg) { arrive(V.to); return; }
  if (Math.random() < .7) {
    const lk = (leg || {}).k, pool = FS.cards.filter(c => c.at === 'road' && [].concat(c.way || []).includes(way) && (!c.on || c.on.includes(lk)) && placeOK(c) && (c.once ? S.seen[c.id] === undefined : true) && (S.seen[c.id] === undefined || T() - S.seen[c.id] >= cdGrow(c.id, (c.cd ?? 6) * 12)) && capOK(c, 3) && meets(c.when));
    if (pool.length) { showCard(pickW(pool, c => (c.w || 3) * repW(c.id))); return; }
  }
  if (S.trav) say(pick(['一路上平平安安，沒什麼可說的。', '日子在路上一天一天過去。', '你數著路邊的里程碑，離目的地越來越近了。']));
}
function arrive(to) {
  const V = S.trav, from = S.place; S.trav = null; S.place = to;
  const gone = restoreCity(to), D = P(), hm = homeOf(), first = S.f['been_' + to] === undefined && to !== hm;
  S.f['been_' + to] = S.f['been_' + to] ?? T(); S.f.lastArrive = T();
  // 剛到的城：之前的歷史事件當作已經發生過，不一次湧上來
  for (const c of FS.hist[to] || []) if (!S.hist[c.id] && (S.y > c.y || (S.y === c.y && S.m > (c.m || 0)))) S.hist[c.id] = 1;
  S.visits = S.visits || {}; S.visits[to] = (S.visits[to] || 0) + 1;
  const nd = MAPD().nodes[to] || {};
  let t = to === hm ? `你回到了${D.n}。${gone >= 12 ? '離家這麼久，巷口的老樹還在，家裡的人一眼就認出了你。' : '家裡的人迎了出來。'}`
    : first ? `你到了${D.n}。${nd.d ? nd.d + '。' : ''}這裡沒有人認得你，一切都是新鮮的。` : `你又來到了${D.n}。${gone ? '上回認識的人，不知道還記不記得你。' : ''}`;
  if (to !== hm) t += `\n家還在${FS.places[hm].n}。想在這裡久住，可以在「遠行」裡選擇在此定居。`;
  const hot = Object.keys(S.goods || {}).filter(id => GD()[id] && gMult(id, to) >= 1.8).map(id => GD()[id].n);
  if (hot.length) t += `\n你帶來的${hot.join('、')}，在這裡很搶手。可以到市集上賣。`;
  say(t, {tag: to === hm ? '回家' : '到了'});
  S.ffStop = 1;
}
// 定居：把家搬到現在這座城。原來家裡的產業頂讓出去、雇工遣散，田宅照樣收租
function settle() {
  const hm = homeOf(); if (S.place === hm || S.trav || !canAct() || stage() !== 'adult') return;
  if (S.stAsk !== S.place) { S.stAsk = S.place; openP('trip'); return; }
  S.stAsk = null; closeP();
  const k = (S.cities || {})[hm] || {}, H = FS.places[hm]; let cash = 0; const lost = [];
  for (const b of k.biz || []) { const B = (H.biz || []).find(x => x.id === b.id); if (B) { cash += B.p * .4; lost.push(B.n); } }
  if ((k.staff || []).length) lost.push(`${k.staff.length} 個雇工`);
  if (k.my) lost.push(`「${k.my.n}」`);
  for (const s of k.staff || []) staffGone(s);
  delete S.cities[hm]; S.home = S.place; S.moved = (S.moved || 0) + 1; S.f['moved_' + S.place] = T();
  cash = Math.round(cash * 100) / 100; if (cash) apply({w: cash});
  const fam = S.npcs.filter(n => n.alive && !n.res && (['配偶', '伴侶'].includes(n.rel) || (n.child && !n.wed))).length;
  say(`你決定在${P().n}住下來。${fam ? '你寫信回去，把家人也接了過來。' : ''}${lost.length ? `${H.n}的${lost.join('、')}，託人處理掉了${cash ? `，換回 ${fmtW(cash)} ${curN()}` : ''}。` : ''}從今以後，這裡就是你的家。`, {tag: '定居', fx: cash ? {w: cash} : null});
  finish();
}
// 地圖：把經緯度畫成一張簡圖
function mapSvg() {
  /* 經緯度 → 畫布：東經 101.5–126.5、北緯 43–20.5，每度 24 點。城多了，手機上可以左右上下拖著看 */
  const M = MAPD(), K = 24, X = x => (x - 101.5) * K, Y = y => (43 - y) * K, W = 25 * K, Hh = 22.5 * K;
  const sea = [[126.5, 37], [125.5, 37.8], [125.1, 38.7], [124.4, 39.9], [123.4, 39.8], [122.3, 39.4], [121.2, 38.8], [121.6, 39.5], [121.9, 40], [122.2, 40.5], [122, 40.9], [121.1, 40.9], [120.4, 40.3], [119.6, 39.9], [118.9, 39.4], [118, 39.1], [117.7, 38.4], [118.9, 37.5], [119.3, 37.1], [120.7, 37.8], [122.5, 37.4], [120.3, 36], [119.4, 35.1], [120.3, 34.3], [120.9, 32.6], [121.9, 31.7], [121.9, 30.9], [121, 30.3], [122, 29.9], [121.6, 28.6], [120.7, 27.9], [120, 26.6], [119.6, 25.6], [118.6, 24.6], [117.2, 23.6], [116, 22.9], [114.2, 22.3], [113.5, 22.2], [112, 21.8], [110.5, 21.2], [109.7, 21.5], [108.5, 21.6], [107.9, 21.5], [107.9, 20.5], [126.5, 20.5]];
  const taiwan = [[121, 25.3], [121.9, 25], [121.5, 23.5], [120.9, 22], [120.2, 22.7], [120.1, 23.6], [120.7, 24.6]];
  const P2 = pts => pts.map(([x, y]) => `${X(x).toFixed(0)},${Y(y).toFixed(0)}`).join(' ');
  const yangtze = [[121.6, 31.4], [120.3, 31.9], [118.8, 32.1], [117, 30.5], [116, 29.8], [114.3, 30.6], [112.5, 30.2], [111, 30.7], [109, 30.6], [106.5, 29.6], [104.6, 28.8], [104, 27.5], [102.5, 26.2]];
  const huang = [[118.9, 37.6], [117, 36.7], [115.5, 35.8], [114.3, 34.9], [112.5, 34.8], [110.3, 34.6], [110.5, 36.5], [111, 39.5], [109.5, 40.6], [107, 40.8], [106, 39], [105, 37.5], [103.8, 36.1]];
  const pearl = [[113.5, 22.4], [113.3, 23.1], [112.5, 23.1], [111.3, 23.5], [110.2, 23.5]];
  const wall = [[119.8, 40], [118, 40.3], [116.2, 40.4], [115, 40.6], [113.8, 40.4], [112.4, 39.8], [111.2, 39.5], [110.5, 38.3], [108.5, 37.6], [106.5, 37.5], [105.5, 37], [103.6, 37.2], [102.5, 38]];
  let s = `<div class="mapbox" style="overflow:auto;max-height:70vh;border:1px solid var(--line);border-radius:8px;-webkit-overflow-scrolling:touch"><svg viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}" class="map" style="max-width:none;display:block" role="img" aria-label="${S ? FS.ERA_NAME[eraOf('beijing')] || '大明' : '大明'}地圖">`;
  s += `<rect width="${W}" height="${Hh}" fill="#f3ead8"/><polygon points="${P2(sea)}" fill="#dfe9ec" stroke="#9fb6bf" stroke-width="1.2"/><polygon points="${P2(taiwan)}" fill="#f3ead8" stroke="#9fb6bf" stroke-width="1.2"/>`;
  s += `<polyline points="${P2(yangtze)}" fill="none" stroke="#a9c3cc" stroke-width="2.4"/><polyline points="${P2(huang)}" fill="none" stroke="#d6c08a" stroke-width="2"/><polyline points="${P2(pearl)}" fill="none" stroke="#a9c3cc" stroke-width="2"/><polyline points="${P2(wall)}" fill="none" stroke="#b49a7a" stroke-width="2" stroke-dasharray="1 4"/>`;
  s += `<text x="${X(111.6)}" y="${Y(31.1)}" font-size="12" fill="#8aa5ae">長江</text><text x="${X(111.7)}" y="${Y(35.2)}" font-size="12" fill="#b49a6a">黃河</text><text x="${X(108.2)}" y="${Y(38.3)}" font-size="11" fill="#a08a6a">長城</text><text x="${X(123.4)}" y="${Y(28)}" font-size="13" fill="#7f9ca6">東海</text><text x="${X(115.2)}" y="${Y(21.3)}" font-size="13" fill="#7f9ca6">南海</text><text x="${X(120.6)}" y="${Y(38.5)}" font-size="12" fill="#7f9ca6">渤海</text>`;
  const dash = {sea: '5 4', hill: '2 3', canal: '', river: '', road: '8 3'}, col = {sea: '#4f86a0', hill: '#8a6d3b', canal: '#3d7a5a', river: '#5b8fb0', road: '#7a5a3d'};
  for (const e of M.edges) { if (!mapOK(e.a) || !mapOK(e.b)) continue; const A = M.nodes[e.a], B = M.nodes[e.b]; let path; if (e.way === 'sea') { const mx = (X(A.x) + X(B.x)) / 2 + 30, my = (Y(A.y) + Y(B.y)) / 2; path = `M${X(A.x)},${Y(A.y)} Q${mx},${my} ${X(B.x)},${Y(B.y)}`; } else path = `M${X(A.x)},${Y(A.y)} L${X(B.x)},${Y(B.y)}`; s += `<path d="${path}" fill="none" stroke="${col[e.way] || '#7a5a3d'}" stroke-width="2.4" stroke-dasharray="${dash[e.way] || ''}"/>`; }
  const LB = {r: [9, 4, 'start'], l: [-9, 4, 'end'], t: [0, -10, 'middle'], b: [0, 17, 'middle']};
  for (const id in M.nodes) { if (!mapOK(id)) continue; const N = M.nodes[id], here = id === S.place, home = id === homeOf(), [dx, dy, an] = LB[N.lab] || LB.r; s += `<g data-go="${id}" style="cursor:pointer"><circle cx="${X(N.x)}" cy="${Y(N.y)}" r="${here ? 8 : N.tier === 1 ? 6 : 5}" fill="${here ? '#c0392b' : home ? '#d9a441' : '#fff'}" stroke="#5a3e2b" stroke-width="1.6"/><text x="${X(N.x) + dx}" y="${Y(N.y) + dy}" font-size="${N.tier === 1 ? 13 : 12}" text-anchor="${an}" fill="#3b2a1e" font-weight="${here || N.tier === 1 ? 700 : 400}" paint-order="stroke" stroke="#f3ead8" stroke-width="3">${esc(FS.places[id].n)}${home ? '・家' : ''}</text></g>`; }
  return s + `</svg></div><p class="sub" style="margin-top:4px"><span style="color:#3d7a5a">━ 運河</span>　<span style="color:#5b8fb0">━ 江船</span>　<span style="color:#7a5a3d">╍ 官道</span>　<span style="color:#8a6d3b">┅ 山路</span>　<span style="color:#4f86a0">╍ 海路</span>　紅點是你現在的位置，金點是家。地圖可以拖著看。</p>`;
}
function mapPanel() {
  const c = S.c, hm = homeOf(); let h = `<h2>周遊</h2><p class="sub">選一座城出發。家和產業都留在${esc(FS.places[hm].n)}，由雇工照看；路上會遇到各種事。到了以後想久住，可以在那裡定居。</p>`;
  h += mapSvg();
  const dests = Object.keys(MAPD().nodes).filter(id => mapOK(id) && id !== S.place).map(routeTo).filter(Boolean).sort((a, b) => a.days - b.days);
  h += `<div class="grid">${dests.map(R => { const D = FS.places[R.to], ok = travOk(R), ask = S.tvAsk === R.to, via = R.legs.length > 1 ? `經${R.legs.slice(0, -1).map(l => FS.places[l.to].n).join('、')}・` : ''; const ways = [...new Set(R.legs.map(l => MAPD().ways[l.e.way]))].join('、'); return `<div class="it ${R.to === hm ? 'cur' : ''}"><b>${esc(D.n)}${R.to === hm ? '・回家' : ''}</b><small>${esc((MAPD().nodes[R.to] || {}).d || '')}<br>${via}${ways}・約 ${R.days} 天（${R.mo} 個月）・${'險'.repeat(R.risk)}・盤纏 ${fmtW(R.cost)} ${curN()}${S.visits && S.visits[R.to] ? `・去過 ${S.visits[R.to]} 次` : ''}${ask ? '<br><span class="dn">再按一次就出發</span>' : ''}</small><button class="pb ${ask ? '' : 'alt'}" data-go="${R.to}" ${ok ? '' : 'disabled'}>${ask ? '確定出發' : '出發'}</button></div>`; }).join('')}</div>`;
  if (S.place !== hm) { const ask = S.stAsk === S.place; h += `<h3>在${esc(P().n)}定居</h3><p class="sub">把家搬到這裡。${esc(FS.places[hm].n)}的產業會頂讓出去、雇工遣散，田宅照樣收租；家人會接過來。</p><button class="pb ${ask ? '' : 'alt'}" data-settle ${canAct() ? '' : 'disabled'}>${ask ? '確定定居' : '在此定居'}</button>`; }
  return h;
}
function startTrip(id) {
  const R = ROUTE(id); if (!R || !canAct() || S.ap <= 0 || (R.need && !meets(R.need))) return;
  const cost = R.cost || 0; if (S.c.w < cost) return; closeP(); S.routine = null;
  act(() => { me(`動身：${R.n}。`); apply({w: -cost}); say(R.go, {fx: cost ? {w: -cost} : null}); S.exp = {r: id, left: R.len || 2}; S.ap = 1; });
}
function tripStep() {
  const R = ROUTE(S.exp.r);
  if (S.exp.left <= 0) { const r = S.exp.r; delete S.exp; if (R.pay) { const pv = Math.round((2 + Math.random() * 2 + skl('blade') / 25) * 100) / 100; apply({w: pv}); say('東家結清了鏢銀。', {fx: {w: pv}}); } say(pick(R.back || ['你風塵僕僕地回到了家。']), {fx: {s: -4}}); apply({s: -4}); S.trips = S.trips || {}; S.trips[r] = (S.trips[r] || 0) + 1; S.ap = 0; return; }
  S.exp.left--;
  const pool = FS.cards.filter(c => c.at === 'r_' + S.exp.r && (!c.place || c.place === S.place) && (S.seen[c.id] === undefined || T() - S.seen[c.id] >= cdGrow(c.id, (c.cd ?? 3) * 12)) && capOK(c, 3) && meets(c.when));
  if (!pool.length) { say(pick(R.idle || ['一路上平平安安，沒什麼可說的。'])); return; }
  showCard(pickW(pool, c => (c.w || 3) * repW(c.id)));
}

/* ---------- 壞事：惡名與官府 ---------- */
function crimeAct(a) {
  const C = a.crime; const r = roll(C.a, C.s, C.d, (C.it && S.bag[C.it] ? 2 : 0) + (S.f.underworld !== undefined && C.uw ? 1 : 0));
  S.c.inf = clamp((S.c.inf || 0) + (C.inf || 2), 0, 100);
  if (r.ok) {
    const g = Math.round((C.g[0] + Math.random() * (C.g[1] - C.g[0])) * (S.econ || 1) * (r.crit === 1 ? 1.8 : 1) * (C.fence && S.f.fence_ok !== undefined ? 1.25 : 1) * 100) / 100;
    S.heat = clamp((S.heat || 0) + (C.heat || 3), 0, 100);
    say(typeof C.ok === 'function' ? C.ok() : pick([].concat(C.ok)), {fx: {w: g}, dice: r.txt, tag: '暗路'}); apply({w: g});
    if (C.sk) gainSk(C.s, 1.5);
  } else {
    S.heat = clamp((S.heat || 0) + (C.heat || 3) * 2.5, 0, 100);
    const f = Object.assign({}, C.nofx || {s: 6}); apply(f); say(pick([].concat(C.no)), {fx: f, dice: r.txt, tag: '暗路'});
    if (Math.random() < (C.arrest ?? .25) || r.crit === -1) S.q.unshift({built: 'arrest', at: T()});
  }
}
function heatMonth() {
  if (S.jail) return;
  const prot = (S.f.yamen_known !== undefined ? 1.5 : 0) + (resLove('catcher') >= 40 ? 1.5 : 0);
  if (S.heat) S.heat = clamp(S.heat - 1.5 - prot, 0, 100);
  if (S.f.wanted !== undefined) { if (Math.random() < .2) S.q.unshift({built: 'arrest', at: T()}); return; }
  if ((S.heat || 0) >= 35 && Math.random() < ((S.heat - 25) / 260)) S.q.unshift({built: 'arrest', at: T()});
}
const resLove = rid => { const n = S.res && S.npcs.find(x => x.id === S.res[rid]); return n && n.alive && !n.hide ? n.love : -999; };
function jailAct(kind) {
  if (!S.jail || !canAct()) return; S._jok = 1;
  act(() => {
    if (kind === 'bribe') { const cost = Math.max(2, Math.round(S.c.w * .15 * 100) / 100); apply({w: -cost}); const cut = 1 + rnd(3); S.jail = Math.max(0, S.jail - cut); me(S.jailK === 'exile' ? '托人打聽家鄉的風聲。' : '托人給獄卒塞錢。'); say(S.jailK === 'exile' ? '捎回來的消息說，風聲漸漸鬆了。' : '牢頭收了錢，說會在上頭替你說幾句話。', {fx: {w: -cost}}); }
    else if (S.jailK === 'exile') { me('在外地討生活。'); outcome({t: pick(['你在碼頭替人扛貨，換一口飯吃。', '你在一戶人家當短工，主人家不問你從哪裡來。', '你換了個名字，在小鎮上擺攤。']), fx: {wa: .3, h: -2, s: 2}, sk: {labor: 1}}); if (Math.random() < .3) drawCard('exile'); }
    else { me('在牢裡熬日子。'); outcome({t: pick(['牢裡又冷又濕，一天只有一碗稀粥。', '你數著牆上的刻痕過日子。', '隔壁的犯人整夜咳嗽，你也睡不著。']), fx: {h: -3, s: 4}}); if (Math.random() < .35) drawCard('jail'); }
    S.ap = 0;
  });
  S._jok = 0;
}
function jailTick() {
  if (!S.jail) return; S.jail--;
  if (S.jail <= 0) { const ex = S.jailK === 'exile'; S.jail = 0; S.jailK = null; if (ex) { delete S.f.wanted; S.heat = 15; say(`避了這幾年風頭，${TX('gov')}早就換了一批人。你悄悄回到了${P().n}。`, {fx: {r: -5}}); apply({r: -5}); } else { S.heat = 10; say('牢門打開了。外頭的陽光刺得你睜不開眼。', {fx: {r: -6, s: -10}}); apply({r: -6, s: -10}); } S.ffStop = 1; }
}

/* ---------- 自創組織 ---------- */
const ORGT = id => (P().orgt || []).find(x => x.id === id);
function orgCands() { return S.npcs.filter(n => n.alive && !n.child && !n.hide && n.love >= 40 && !['父親', '母親', '配偶', '伴侶'].includes(n.rel) && npcAge(n) >= 14 && !(S.my && S.my.mem.includes(n.id))); }
function canFound(O) {
  if (S.my) return {ok: false, why: '你已經有自己的組織了'};
  if (O.req && !meets(O.req)) return {ok: false, why: '條件：' + O.hint};
  if (S.c.w < O.p) return {ok: false, why: `需要 ${O.p} ${curN()}`};
  if (orgCands().length < O.mem) return {ok: false, why: `需要 ${O.mem} 位好感 40 以上的朋友一起起頭`};
  return {ok: true};
}
function foundOrg(id, name) {
  const O = ORGT(id); if (!O || !canFound(O).ok || !canAct() || S.ap <= 0) return;
  const mem = orgCands().sort((a, b) => b.love - a.love).slice(0, O.mem);
  closeP(); act(() => {
    apply({w: -O.p}); S.my = {t: id, n: name, mem: mem.map(n => n.id), pw: 10, fund: 0, rep: 0, since: T()};
    for (const n of mem) n.love = clamp(n.love + 5, -100, 100);
    me(`創立${O.n}「${name}」。`);
    say(`${O.found.replace('{n}', name)}\n起頭的人：${mem.map(n => n.n).join('、')}。`, {fx: {w: -O.p}, tag: '組織'});
    if (O.heat) S.heat = clamp((S.heat || 0) + O.heat, 0, 100);
  });
}
function myFx(o) {
  const M = S.my; if (!M) return; const parts = [];
  if (o.pw) { M.pw = clamp(M.pw + o.pw, 0, 100); parts.push(`勢力 ${o.pw > 0 ? '+' : ''}${o.pw}`); }
  if (o.fund) { M.fund = Math.max(0, Math.round((M.fund + o.fund) * 100) / 100); parts.push(`財庫 ${o.fund > 0 ? '+' : ''}${fmtW(o.fund)}`); }
  if (o.mem > 0) for (let i = 0; i < o.mem; i++) { const n = makeNpcFrom({g: 'any', age: [18, 45], rel: ORGT(M.t).mrel, love: 42}); M.mem.push(n.id); parts.push(`新成員${n.n}`); }
  if (o.mem < 0 && M.mem.length > 1) { const id = M.mem.splice(rnd(M.mem.length), 1)[0]; const n = S.npcs.find(x => x.id === id); if (n) parts.push(`${n.n}離開了`); }
  if (parts.length) sys(`「${M.n}」：${parts.join('，')}。`);
}
function orgRun() {
  const M = S.my; if (!M || !canAct() || S.ap <= 0) return; const O = ORGT(M.t); closeP(); S.routine = {t: 'org'};
  act(() => { me(`主持「${M.n}」的事。`); if (!drawCard('o_' + M.t)) { const r = roll(O.a, O.s, 8); outcome({t: r.ok ? O.ok : O.no, sk: {[O.s]: 1.5, lead: 1}}, {dice: r.txt}); myFx(r.ok ? {pw: 2, fund: O.inc} : {pw: -1}); } gainSk('lead', 1.5); });
}
function orgRecruit() {
  const M = S.my; if (!M || !canAct() || S.ap <= 0) return; const O = ORGT(M.t); closeP();
  act(() => { me(`替「${M.n}」招人。`); const r = roll('cha', 'lead', 7 + Math.floor(M.mem.length / 3)); if (r.ok) { say(pick([`你四處打聽，找到一個合適的人。`, `有人慕名而來，想加入${M.n}。`]), {dice: r.txt}); myFx({mem: 1, pw: 2}); } else say('問了一圈，沒有人願意來。', {dice: r.txt, fx: {s: 3}}); });
}
function orgInvite(id) { const M = S.my, n = S.npcs.find(x => x.id === id); if (!M || !n) return; M.mem.push(id); n.love = clamp(n.love + 3, -100, 100); sys(`${n.n}加入了「${M.n}」。`); myFx({pw: 2}); finish(); openP('org'); }
function orgKick(id) { const M = S.my; if (!M) return; M.mem = M.mem.filter(x => x !== id); const n = S.npcs.find(x => x.id === id); if (n) { n.love = clamp(n.love - 25, -100, 100); sys(`${n.n}被請出了「${M.n}」。`); } finish(); openP('org'); }
function orgInvest() { const M = S.my; if (!M) return; const amt = Math.max(5, Math.round(S.c.w * .15)); if (S.c.w < amt) return; apply({w: -amt}); M.fund += amt * .5; myFx({pw: 4}); sys(`你撥了 ${amt} ${curN()}給「${M.n}」。`); finish(); openP('org'); }
function orgDraw() { const M = S.my; if (!M || M.fund < 1) return; const amt = Math.round(M.fund * 100) / 100; M.fund = 0; apply({w: amt}); M.pw = clamp(M.pw - 2, 0, 100); sys(`你從「${M.n}」的財庫取出 ${fmtW(amt)} ${curN()}。`); finish(); openP('org'); }
function orgDisband() { const M = S.my; if (!M) return; sys(`「${M.n}」解散了。`); for (const id of M.mem) { const n = S.npcs.find(x => x.id === id); if (n) n.love = clamp(n.love - 10, -100, 100); } S.my = null; finish(); closeP(); }
function orgMonth() {
  const M = S.my; if (!M) return; const O = ORGT(M.t);
  M.mem = M.mem.filter(id => { const n = S.npcs.find(x => x.id === id); if (!n || !n.alive) return false; if (n.love < 15) { sys(`${n.n}對你心生不滿，離開了「${M.n}」。`); return false; } return true; });
  const inc = O.inc * (1 + M.pw / 50) * (.6 + Math.min(M.mem.length, 12) * .08) * (S.econ || 1);
  M.fund = Math.round((M.fund + inc - O.up) * 100) / 100; if (M.fund < 0) { M.fund = 0; M.pw = clamp(M.pw - 2, 0, 100); }
  if (O.rn && S.m === 0) { apply({r: Math.round(M.pw / 25)}); }
  if (O.heat) S.heat = clamp((S.heat || 0) + O.heat * M.pw / 100, 0, 100);
  if (Math.random() < .06) { const pool = FS.cards.filter(c => c.at === 'o_' + M.t && c.mon && eligible(c, 'o_' + M.t)); if (pool.length) showCard(pick(pool)); }
}

/* ---------- 招式 ---------- */
const WPN = ['blade', 'fist', 'pole', 'bow'];
const maxMoves = () => { const b = Math.max(...WPN.map(skl)); return b >= 100 ? 3 : b >= 75 ? 2 : b >= 50 ? 1 : 0; };
function makeMove(nm, parts) {
  if (!canAct() || S.ap <= 0 || S.moves.length >= maxMoves()) return; closeP();
  act(() => {
    const best = WPN.slice().sort((a, b) => skl(b) - skl(a))[0];
    me(`閉門苦思一招新的${FS.SK[best][0]}。`);
    const r = roll('cre', best, 9);
    if (r.ok) { S.moves.push({n: nm, parts, lv: 0, xp: 0, sk: best}); outcome({t: `你反覆推演，終於創出一招「${nm}」（${parts}）。`, sk: {[best]: 2}}, {dice: r.txt}); }
    else outcome({t: '想了一個月，總覺得哪裡不對，這一招始終沒有成形。', fx: {s: 5}}, {dice: r.txt});
  });
}
function forgetMove(i) { const m = S.moves.splice(i, 1)[0]; if (m) sys(`你不再練「${m.n}」了。`); finish(); openP('me'); }

/* ---------- 表露心意 ---------- */
const NOROM = ['父親', '母親', '兄弟', '姊妹', '養子', '養女', '乾兒子', '外甥', '族侄', '先父', '先母'];
function canConfess(n) { return stage() === 'adult' && single() && !(careerOf() && careerOf().cel) && !n.child && !n.hide && n.alive && !NOROM.includes(n.rel) && !['心儀對象', '配偶', '伴侶', '婚約對象'].includes(n.rel) && npcAge(n) >= 16 && Math.abs(npcAge(n) - age()) <= 18 && n.love >= 50; }
function confess(id) {
  const n = S.npcs.find(x => x.id === id); if (!n || !canConfess(n) || !canAct() || S.ap <= 0) return; closeP(); S.routine = null;
  act(() => {
    me(`向${n.n}表露心意。`);
    const pg = S.c.g, pOk = S.c.ori === 'bi' || (S.c.ori === 'het' ? n.g !== pg : n.g === pg);
    const nOk = n.ori === 'bi' || (n.ori === 'het' ? pg !== n.g : pg === n.g);
    const r = roll('cha', 'talk', 8, n.love >= 70 ? 2 : 0);
    if (nOk && r.ok) { n.rel = '心儀對象'; n.love = clamp(n.love + 8, -100, 100); outcome({t: `${n.n}愣了很久，然後低下頭，輕輕地說：「我也是。」${n.g === pg ? '\n這份感情不能讓外人知道，但此刻你什麼都不怕。' : ''}`, fx: {s: -10}}, {dice: r.txt}); }
    else if (nOk) { n.love = clamp(n.love - 3, -100, 100); outcome({t: `${n.n}紅了臉，說要想一想。這件事暫時沒有下文。（好感再高一點，可以再試一次）`, fx: {s: 4}}, {dice: r.txt}); }
    else { n.love = clamp(n.love - 6, -100, 100); outcome({t: `${n.n}沉默了一會兒，溫和地說：「你是很好的人，可我心裡沒有這個意思。」`, fx: {s: 8}}); }
  });
}

/* ---------- 商店輪替與行腳商 ---------- */
function shopList() {
  const core = P().shop.slice(0, 8), pool = P().shopPool || P().shop.slice(8);
  let seed = S.y * 4 + Math.floor(S.m / 3); const pr = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const extra = pool.filter(k => FS.IT[k] && (!FS.IT[k].y || S.y >= FS.IT[k].y)).map(k => [k, pr()]).sort((a, b) => a[1] - b[1]).slice(0, 6).map(x => x[0]);
  return core.concat(extra).filter(k => FS.IT[k]);
}
function priceOf(k) { const it = FS.IT[k]; let m = S.econ ? 2 - S.econ : 1; if (it.sea !== undefined) m *= it.sea === Math.floor(S.m / 3) ? .7 : 1.15; return Math.round(it.p * m * 100) / 100; }
/* ---------- 名產買賣：這裡便宜的，帶到別城去賣 ---------- */
const GD = () => FS.GOODS || {};
function gHash(a) { let h = 7; for (const ch of a) h = (h * 31 + ch.charCodeAt(0)) % 100003; return h / 100003; }
function gCap() { return 8 + Math.floor(skl('trade') / 8); }
function gLoad() { return Object.values(S.goods || {}).reduce((a, n) => a + n, 0); }
function gMult(id, city) {
  const g = GD()[id], pl = FS.places[city] || {}; if (!g) return 1;
  if (g.from.includes(city)) return .8;
  if (g.want && g.want[city] !== undefined) return g.want[city];
  if (g.want && g.want[pl.region] !== undefined) return g.want[pl.region];
  if (g.want && g.want[pl.nat] !== undefined) return g.want[pl.nat];
  return g.base ?? 1.3;
}
// 價錢每季浮動 ±15%；同一季在同一城賣太多，價錢會掉
function gPrice(id, city, sell) {
  const g = GD()[id]; if (!g) return 0; const q = Math.floor(T() / 3);
  let m = gMult(id, city) * (.85 + .3 * gHash(id + city + q));
  if (sell) { const k = city + ':' + id; const sold = (S.gsold && S.gsold.q === q && S.gsold[k]) || 0; m *= Math.max(.55, 1 - sold * .04) * (1 + Math.min(.15, skl('trade') / 400)); }
  else m *= 1.05;
  if (g.y && S.y < g.y) return 0;
  return Math.round(g.p * m * (S.econ ? 2 - S.econ : 1) * 100) / 100;
}
function gHere() { return Object.keys(GD()).filter(id => GD()[id].from.includes(S.place) && (!GD()[id].y || S.y >= GD()[id].y)); }
function gBuy(id, n) {
  n = Math.min(n || 1, gCap() - gLoad()); const pr = gPrice(id, S.place, false); if (n <= 0 || !gHere().includes(id)) return;
  n = Math.min(n, Math.floor(S.c.w / pr)); if (n <= 0) return;
  apply({w: -pr * n}); S.goods = S.goods || {}; S.goods[id] = (S.goods[id] || 0) + n;
  sys(`買進${GD()[id].n} ${n} ${GD()[id].u || '件'}，花了 ${fmtW(pr * n)} ${curN()}。`); finish(); openP('shop');
}
function gSell(id, all) {
  if (!S.goods || !S.goods[id]) return; const q = Math.floor(T() / 3); if (!S.gsold || S.gsold.q !== q) S.gsold = {q};
  let n = all ? S.goods[id] : 1, got = 0; const k = S.place + ':' + id;
  for (let i = 0; i < n; i++) { got += gPrice(id, S.place, true); S.gsold[k] = (S.gsold[k] || 0) + 1; }
  got = Math.round(got * 100) / 100; S.goods[id] -= n; if (!S.goods[id]) delete S.goods[id];
  apply({w: got}); gainSk('trade', Math.min(2, .3 * n));
  const g = GD()[id]; S.gprof = (S.gprof || 0) + got;
  sys(`賣出${g.n} ${n} ${g.u || '件'}，得 ${fmtW(got)} ${curN()}。`); finish(); openP('shop');
}
// 丟掉一部分貨（路上遭劫、翻船、被查）
function gLose(frac) { if (!S.goods) return ''; const lost = []; for (const id in S.goods) { const n = Math.ceil(S.goods[id] * frac); if (n > 0) { S.goods[id] -= n; lost.push(GD()[id].n); if (!S.goods[id]) delete S.goods[id]; } } return lost.length ? `帶著的${lost.join('、')}也丟了一些。` : ''; }
function gPanel() {
  const c = S.c, here = gHere(), mine = Object.keys(S.goods || {}).filter(id => GD()[id]);
  if (!here.length && !mine.length) return '';
  let h = `<h3>名產買賣</h3><p class="sub">本地名產在這裡便宜，帶到想要它的地方就值錢。行囊 ${gLoad()}/${gCap()}（經商越好帶得越多）。同一季在同一城賣太多，價錢會往下掉。</p>`;
  if (here.length) h += `<div class="grid">${here.map(id => { const g = GD()[id], pr = gPrice(id, S.place, false), room = gCap() - gLoad(); const best = Object.keys(FS.places).filter(k => FS.places[k].ok && MAPD().nodes[k] && !g.from.includes(k)).sort((a, b) => gMult(id, b) - gMult(id, a)).slice(0, 2).map(k => FS.places[k].n).join('、'); return `<div class="it"><b>${esc(g.n)}</b><small>${esc(g.d)}<br>每${g.u || '件'} ${fmtW(pr)} ${curN()}${best ? `・聽說在${best}最搶手` : ''}</small><button class="pb alt" data-gbuy="${id}" ${room > 0 && c.w >= pr ? '' : 'disabled'}>買 1</button><button class="pb alt" data-gbuy5="${id}" ${room > 0 && c.w >= pr ? '' : 'disabled'}>買 5</button></div>`; }).join('')}</div>`;
  if (mine.length) h += `<p class="sub" style="margin-top:8px">你帶著的貨：</p><div class="grid">${mine.map(id => { const g = GD()[id], pr = gPrice(id, S.place, true); return `<div class="it cur"><b>${esc(g.n)} ×${S.goods[id]}</b><small>這裡收每${g.u || '件'} ${fmtW(pr)} ${curN()}</small><button class="pb alt" data-gsell="${id}">賣 1</button><button class="pb" data-gsellall="${id}">全賣</button></div>`; }).join('')}</div>`;
  return h;
}
function pedMonth() {
  if (S.ped && S.ped.exp <= T()) S.ped = null;
  if (!S.ped && Math.random() < .15) { const pool = (P().pedPool || []).filter(k => FS.IT[k] && (!FS.IT[k].y || S.y >= FS.IT[k].y)); if (pool.length >= 2) { const a = pool.sort(() => Math.random() - .5).slice(0, 2); S.ped = {items: a, exp: T() + 2}; sys(`有個行腳商在${TX('gate')}擺了攤，帶著些少見的貨（到市集看看，兩個月內有效）。`); } }
}
function buyPed(k) { if (!S.ped || !S.ped.items.includes(k)) return; const p = Math.round(FS.IT[k].p * 1.2 * 100) / 100; if (S.c.w < p) return; apply({w: -p}); gain(k); S.ped.items = S.ped.items.filter(x => x !== k); sys(`買下了${FS.IT[k].n}。`); finish(); openP('shop'); }

/* ---------- 每月掛鉤 ---------- */
function worldMonth() { if (stage() !== 'adult') return; resCheck(); bizMonth(); heatMonth(); orgMonth(); pedMonth(); }

/* ---------- 新增的具名效果 ---------- */
Object.assign(RUN, {
  crime(a) { crimeAct(a); },
  kWar() {
    const foes = S.y < 1568 ? ['三好家的足輕', '細川家的武士', '一向一揆的門徒'] : S.y < 1582 ? ['淺井家的武士', '本願寺的僧兵', '武田家的騎馬武者'] : ['敗軍的殘兵', '關東的武士', '對面陣中的槍足輕'];
    startFight({n: pick(foes), hp: 3 + rnd(2), atk: 9 + rnd(3), noTalk: 1, win: {t: pick(['你在亂軍中取了一顆首級，戰後論功行賞，名字被記在了軍忠狀上。', '你衝在最前頭，敵陣被打開了一個缺口。']), fx: {wa: 2 + rnd(3), r: 3}, run: 'kWarWin'}, lose: {t: '你被打倒在泥水裡，同伴把你拖回了陣中。', fx: {s: 6}}, flee: {t: '你跟著潰兵一起撤了下來。', fx: {r: -3, s: 5}}});
  },
  fWar() {
    const foes = S.y < 1513 ? ['比薩的叛軍', '西班牙的步兵', '法國的騎士'] : S.y < 1531 ? ['帝國的德意志傭兵', '教宗的軍隊', '西班牙的火繩槍手'] : ['西恩納的士兵', '法國的騎兵', '流亡貴族的傭兵'];
    startFight({n: pick(foes), hp: 3 + rnd(2), atk: 9 + rnd(3), noTalk: 1, win: {t: pick(['你在亂軍中奪下了一面敵旗，隊長當著全隊的面拍你的肩。', '你守住了陣線，敵人退走了。戰後分戰利品，你分到了一大份。']), fx: {wa: 2 + rnd(3), r: 3}, run: 'kWarWin'}, lose: {t: '你被打倒在泥地裡，同伴把你拖回了營地。', fx: {s: 6}}, flee: {t: '你跟著潰兵一起逃了。', fx: {r: -3, s: 5}}});
  },
  pWar() {
    const foes = (P().foes && P().foes(S.y)) || ['敵軍的士兵'];
    startFight({n: pick(foes), hp: 3 + rnd(2), atk: 9 + rnd(3), noTalk: 1, win: {t: pick(P().warWin || ['你在亂軍中奪下了一面敵旗，長官當著全隊的面誇你。', '你守住了陣線，敵人退走了。戰後分戰利品，你分到了一大份。']), fx: {wa: 2 + rnd(3), r: 3}, run: 'kWarWin'}, lose: {t: '你被打倒在泥地裡，同伴把你拖回了營地。', fx: {s: 6}}, flee: {t: '你跟著潰兵一起逃了。', fx: {r: -3, s: 5}}});
  },
  kWarWin() { S.c.cxp += 3; if (Math.random() < .25) addTrait('veteran'); },
  kSumo() { startFight({n: pick(['近江來的大漢', '寺裡的力士', '去年的大關']), hp: 2, atk: 8 + rnd(4), noTalk: 1, win: {t: '你把對手摔出了土俵，滿場的人喝采，賞錢和米包堆了一地。', fx: {wa: 1.5, r: 3}}, lose: {t: '你被摔了個四腳朝天，只拿到一點出場錢。', fx: {wa: .3}}, flee: {t: '你認輸下了土俵。'}}); },
  // 資料自訂的一般行動：gen = {a, s, d, ok: [...], no: [...], okfx, nofx, rk, set, npc, npcP} 或 {t: [...], fx}
  deck(o) { /* 專屬玩法：從這副牌裡抽一張；抽不到就給一句閒話 */ const pool = FS.cards.filter(c => c.at === 'dk_' + o.deck && !c.chain && placeOK(c) && (c.once ? S.seen[c.id] === undefined : true) && (S.seen[c.id] === undefined || T() - S.seen[c.id] >= cdGrow(c.id, (c.cd ?? 2) * 12)) && meets(c.when)); if (pool.length) showCard(pickW(pool, c => (c.w || 3) * repW(c.id))); else { const f = realFx(o.idlefx); if (f) apply(f); say(pick(o.idle || ['今天沒什麼特別的事。']), {fx: f}); } },
  gen(o) {
    const g = o.gen || {}, rk = g.rk ? 1 + (S.c.rank || 0) * .35 : 1;
    const scale = f => { if (!f) return f; const x = Object.assign({}, f); if (x.wa > 0) x.wa = Math.round(x.wa * rk * (S.econ || 1) * 100) / 100; return x; };
    if (g.d) {
      const r = roll(g.a, g.s, g.d); const f = realFx(scale(r.ok ? g.okfx : g.nofx));
      if (f) apply(f); say(pick(r.ok ? g.ok : g.no), {fx: f, dice: r.txt});
      if (r.ok && g.set) S.f[g.set] = T(); if (g.inf) S.c.inf = clamp((S.c.inf || 0) + g.inf, 0, 100); if (g.heat) S.heat = clamp((S.heat || 0) + g.heat * (r.ok ? 1 : 2), 0, 100);
      if (r.ok && g.npc && Math.random() < (g.npcP ?? .3)) { const n = makeNpcFrom(g.npc); sys(`你結識了${n.n}。`); }
      if (g.sk) gainSk(g.s, r.ok ? g.sk : g.sk / 2);
      if (!r.ok && g.fight && Math.random() < .5) startFight(g.fight);
    } else { const f = realFx(scale(g.fx)); if (f) apply(f); say(pick(g.t || ['你忙了一陣子。']), {fx: f}); }
  },
  clothRun() { const r = roll('cha', 'trade', 8); const f = {wa: r.ok ? 1.2 + skl('trade') / 50 : .2}; apply(realFx(f)); say(r.ok ? TX('clothOk') : '貨在路上受了潮，掌櫃雖然沒說什麼，臉色卻不好看。', {fx: realFx(f), dice: r.txt}); const n = S.res && S.npcs.find(x => x.id === S.res.cloth); if (n) n.love = clamp(n.love + (r.ok ? 3 : -2), -100, 100); },
  bribe2() { const cost = Math.max(2, Math.round(Math.max(S.c.w * .08, (S.heat || 0) / 8) * 100) / 100); if (S.c.w < cost) { say('你身上的錢不夠打點。'); return; } apply({w: -cost}); S.heat = clamp((S.heat || 0) - 30, 0, 100); const n = S.res && S.npcs.find(x => x.id === S.res.clerk); if (n) n.love = clamp(n.love + 4, -100, 100); say(`你把銀子包在一卷字畫裡送了過去。往後一陣子，${TX('gov')}裡沒人找你麻煩。`, {fx: {w: -cost}}); },
  brothelMeet() { if (Math.random() < .5) { const n = makeNpcFrom({g: 'f', age: [16, 26], rel: '朋友', love: 25, role: '歌妓'}); say(`席間唱曲的是${n.n}，${n.look}。曲子唱完，${S.c.g === 'f' ? '她拉著你說了好一會兒的體己話' : '她替你斟了一杯酒，眼波一轉'}。`); checkHeart(n); } else say(pick(['琵琶聲裡，你喝得半醉，什麼煩惱都忘了。', '鄰座的鹽商一擲千金，你在一旁看得咋舌。', '一個清倌唱了一支〈掛枝兒〉，唱得滿座的人都靜了。'])); },
  jian() { S.c.examRank = Math.max(S.c.examRank || 0, 1); S.c.jian = 1; const c = careerOf(); if (c && c.exam && S.c.rank < 1) S.c.rank = 1; },
  renown5() { S.renown += 5; sys('家族聲望 +5。'); },
  renown3() { S.renown += 3; sys('家族聲望 +3。'); },
  garden() { S.assets.push({id: 'yuan', n: '自家園林', inc: 0, val: 400}); S.renown += 5; sys('家族聲望 +5。'); },
  cheapLand() { S.assets.push({id: 'land_c' + T(), n: '便宜買下的十畝田', inc: 1.1, val: 100}); },
  pawnOdd() { const id = pick(['h_ink', 'h_charm', 'h_jade', 'q_mirror', 'book_war', 'inkstone'].filter(k => FS.IT[k])); gain(id); say(`打開一看，是${FS.IT[id].n}。`, {it: id}); },
  moveUp() { const m = S.moves[rnd(S.moves.length)]; if (m && (m.lv || 0) < 3) { m.lv = (m.lv || 0) + 1; sys(`「${m.n}」更純熟了（熟練 ${m.lv}）。`); } },
  trips() { openP('trip'); },
  openYah() { openP('yah'); },
  bounty() { if (Math.random() < .5 && (skl('fist') >= 15 || skl('blade') >= 15 || skl('pole') >= 15)) { const b = pick(((P().zid || {}).bounty || ['z_bounty_thief', 'z_bounty_bandit', 'z_bounty_pirate']).filter(id => CARD[id] && meets(CARD[id].when))); if (b) addOpp({card: b, t: CARD[b].opp, mo: 3}); } },
  spar() { const lv = 7 + rnd(4); startFight({n: pick(['一個走江湖的拳師', '鏢局的趟子手', '一位年輕的武舉人', '城西武館的大弟子']), hp: 3, atk: lv, noTalk: 1, win: {t: '你收了手，對方抱拳說了聲佩服。圍觀的人哄然叫好。', fx: {r: 3, s: -4}}, lose: {t: '你被打得退了好幾步，只好認輸。對方倒也客氣，指點了你兩句。', fx: {s: 4}, sk: {fist: 2}}, flee: {t: '你擺擺手說今天到此為止。', fx: {s: 2}}}); },
  jail(o) { S.jail = clamp(Math.round((S.heat || 20) / 8), 2, 14); S.jailK = 'jail'; S.heat = 10; const fine = Math.round(S.c.w * .2 * 100) / 100; apply({w: -fine}); say(`你被判了 ${S.jail} 個月的牢，罰銀 ${fmtW(fine)} ${curN()}。`, {fx: {w: -fine}}); S.routine = null; if (S.my && Math.random() < .5) myFx({pw: -10}); },
  bribeOut() { const cost = Math.max(3, Math.round(S.c.w * (resLove('catcher') >= 40 ? .1 : .25) * 100) / 100); apply({w: -cost}); S.heat = clamp((S.heat || 0) - 30, 0, 100); say(`你塞了 ${fmtW(cost)} ${curN()}，${TX('cops')}們互看一眼，說這次就當沒看見。`, {fx: {w: -cost}}); },
  goWanted() { S.f.wanted = T(); S.heat = 100; say(TX('wantedT'), {tag: '通緝'}); S.ffStop = 1; },
  exile() { S.jail = 24 + rnd(24); S.jailK = 'exile'; S.routine = null; delete S.f.wanted; if ((S.staff || []).length) { S.staff = S.staff.filter(() => Math.random() < .5); } say(`你連夜離開了${P().n}，打算在外地躲上 ${Math.round(S.jail / 12)} 年左右。`); },
  hideTemple() { S.heat = clamp(S.heat - 40, 0, 100); delete S.f.wanted; S.jail = 3; S.jailK = 'exile'; say(TX('hideT')); },
  loseWanted() { delete S.f.wanted; delete S.f.outlaw; S.heat = 20; if (S.c.car === 'bandito' || S.c.car === 'outlaw') S.c.car = null; say('赦令蓋上了大印。你不再是通緝犯了。', {tag: '赦免'}); },
  hireMaid() { const T_ = STF(), type = Object.keys(T_).find(k => T_[k].role === 'maid' && T_[k].g !== 'm') || Object.keys(T_).find(k => T_[k].role === 'maid'); if (!type) return; const D = T_[type], g = D.g === 'any' ? 'f' : D.g, nm = npcName(g); S.staff = S.staff || []; S.staff.push({id: S.nid++, n: nm.n, g, type, sk: 2, tr: '勤快', loy: 70, wage: D.wage, age: D.age[0] + 2, until: T() + 36, since: T()}); apply({w: -Math.min(S.c.w, D.wage)}); sys(`${nm.n}成了你家的${type}，說好三年。`); },
  outlaw() { S.f.outlaw = T(); delete S.f.wanted; S.heat = 60; say(`你上了山，入了夥。從今以後，你就是官府口中的「賊」。（到「職涯」可以改走${TX('outlawCar')}這條路）`, {tag: '亡命'}); },
  caughtFire() { const s = (S.staff || []).find(x => x.id === S.k.thief); if (s) { S.staff.splice(S.staff.indexOf(s), 1); if (s.np) { const n = S.npcs.find(x => x.id === s.np); if (n) n.love -= 30; } staffGone(s); } },
  caughtKeep() { const s = (S.staff || []).find(x => x.id === S.k.thief); if (s) { s.loy = 70; s.tr = '老實'; } },
  bizBoom() { const b = pick(myBiz()); if (b) { const v = Math.round(BIZ(b.id).inc * 2 * 100) / 100; apply({w: v}); say('', {fx: {w: v}}); } },
  bizLoss() { const v = Math.round(Math.min(S.c.w, myBiz().reduce((a, b) => a + BIZ(b.id).inc, 0) * 1.5) * 100) / 100; apply({w: -v}); say('', {fx: {w: -v}}); },
  bizStaffQuit() { if ((S.staff || []).length) { const s = S.staff.splice(rnd(S.staff.length), 1)[0]; sys(`${s.type}${s.n}走了。`); staffGone(s); } },
  bizFire() { const b = pick(myBiz()); if (b) { b.lv = Math.max(1, b.lv - 1); const v = Math.round(BIZ(b.id).p * .2); apply({w: -Math.min(S.c.w, v)}); } },
  myPw(o) { myFx(o.myx || {}); },
  geji() { const r = roll('cha', 'music', 9); const f = r.ok ? {wa: 1.5 + skl('music') / 30, r: -1} : {wa: .4, s: 5}; apply(realFx(f)); say(r.ok ? pick(['你抱著琵琶唱了一套〈山坡羊〉，滿座的客人聽得出神，賞錢堆了一盤。', '一位徽州鹽商點了你三回，臨走時多塞了一錠銀子。']) : pick(['客人喝醉了動手動腳，你忍著陪笑到天亮。', '今晚的客人只顧著划拳，沒人在聽你唱。']), {fx: realFx(f), dice: r.txt}); if (r.ok && Math.random() < .3) makeNpcFrom({g: 'm', rel: '恩客', love: 35, age: [25, 55]}); },
  lawsuit() { const r = roll('int', 'law', 9, skl('guile') >= 25 ? 1 : 0); const f = r.ok ? {wa: 2 + Math.random() * 3, r: -1} : {s: 6, r: -2}; apply(realFx(f)); S.c.inf = clamp((S.c.inf || 0) + 1, 0, 100); say(r.ok ? pick(['你替人寫的狀子把黑的說成了白的，官司打贏了，謝禮豐厚。', '你教原告在堂上該怎麼哭、怎麼說，知縣果然判了他贏。']) : '對方也請了個厲害的訟師，你這邊輸了，主家把你罵了個狗血淋頭。', {fx: realFx(f), dice: r.txt}); },
  thug() { startFight({n: pick(['對頭請來的打手', '一群碼頭上的地痞', '鄉下來的莽漢']), hp: 3, atk: 8 + rnd(3), noTalk: 1, win: {t: '你們把對方打散了，雇主當場付了酬勞。', fx: {wa: 2, r: -1}, set: 'underworld'}, lose: {t: '你們吃了虧，酬勞只拿到一半。', fx: {wa: .8}}}); S.heat = clamp((S.heat || 0) + 4, 0, 100); S.c.inf = clamp((S.c.inf || 0) + 2, 0, 100); },
  saltRun() { crimeAct({crime: {a: 'wil', s: 'stealth', d: 10, g: [5, 10], heat: 6, inf: 2, ok: ['一船私鹽連夜過了關卡，鹽販子當場把銀子點給你。', '你們繞開巡檢司，從小河汊子把鹽送到了買家手上。'], no: ['巡檢司的快船追了上來，你們把鹽包推下河才脫身。'], nofx: {s: 8, h: -4}, arrest: .3}}); },
  house() { const r = roll('cha', 'guile', 9); const f = r.ok ? {wa: 2 + Math.random() * 4} : {wa: -1, s: 5}; apply(realFx(f)); S.heat = clamp((S.heat || 0) + 2, 0, 100); say(r.ok ? '今晚賭客多，抽頭抽得手軟。' : '有個賭客連贏十幾把，莊家這邊賠了不少。你懷疑他出千，卻抓不到把柄。', {fx: realFx(f), dice: r.txt}); },
  broker() { const r = roll('cha', 'trade', 8); const f = {wa: r.ok ? 1 + Math.random() * 2 : .2}; apply(realFx(f)); say(r.ok ? pick(['你撮合了一樁田產買賣，兩邊都抽了一份牙錢。', '一戶人家要賣宅子，你牽線找到了買主。']) : '跑了半個月，買賣兩邊誰也不肯讓步。', {fx: realFx(f), dice: r.txt}); },
  storyteller() { const r = roll('cha', 'talk', 8); const f = {wa: r.ok ? .8 + skl('talk') / 60 : .2, r: r.ok ? 1 : 0}; apply(realFx(f)); say(r.ok ? pick(['你說到〈水滸〉裡林沖夜奔，滿堂鴉雀無聲，說完賞錢雨點似地落下來。', '你新編了一段本城的奇案，茶客們聽得意猶未盡，約好明天再來。']) : '今天茶客不多，說到一半就散了。', {fx: realFx(f), dice: r.txt}); },
  fortune() { const r = roll('cha', 'guile', 8); const f = {wa: r.ok ? .6 + Math.random() * .8 : .1}; apply(realFx(f)); say(r.ok ? pick(['你看了看那婦人的手相，說她兒子今年必中。她千恩萬謝地多給了錢。', '一個商人來問財運。你察言觀色，說得他連連點頭。']) : '來問卦的人不信你那一套，扔下兩文錢就走了。', {fx: realFx(f), dice: r.txt}); },
  beg() { const f = {wa: .05 + Math.random() * .2}; apply(realFx(f)); say(pick(['你在寺門口坐了一天，討到幾文錢和半個饅頭。', '有個好心的婦人給了你一碗熱粥。', '巡街的差役把你趕到了別處。']), {fx: realFx(f)}); if (S.c.rank >= 1) { const g = {wa: .5 + S.c.rank * .5}; apply(realFx(g)); say('底下的叫化子按例孝敬了你一份。', {fx: realFx(g)}); } },
  raid() { startFight({n: pick(['押貨的鏢師', '大戶家的護院', '過路商隊的夥計']), hp: 3, atk: 9, noTalk: 1, win: {t: '你們劫下了貨，回山寨分了贓。', fx: {wa: 4 + Math.random() * 6, r: -3}}, lose: {t: '對方有備而來，你們折了兩個兄弟，空手而回。', fx: {s: 8}}, flee: {t: '見勢不妙，你們撤回了山裡。', fx: {s: 4}}}); S.heat = clamp((S.heat || 0) + 6, 0, 100); S.c.inf = clamp((S.c.inf || 0) + 3, 0, 100); },
  silver() { const r = roll('cre', 'craft', 9); const f = {wa: r.ok ? 1 + skl('craft') / 40 : .3}; apply(realFx(f)); say(r.ok ? '你打了一對鳳頭金簪，大戶人家的小姐愛不釋手。' : '一只鐲子打壞了，只好熔了重來。', {fx: realFx(f), dice: r.txt}); },
  print() { const r = roll('int', 'craft', 9); const f = {wa: r.ok ? 1.2 + skl('read') / 50 : .3, r: r.ok ? 1 : 0}; apply(realFx(f)); say(r.ok ? pick(['你刻印的一部時文選本賣得很好，考生們搶著買。', '一部插圖本的小說剛印出來就被書商訂光了。']) : '雕版刻錯了幾個字，整批書只能折價賣。', {fx: realFx(f), dice: r.txt}); }
});

/* ---------- 成就 ---------- */
const ACH = [
  ['life1', '第一段人生', '走完一生', s => s.dyn.length >= 1], ['gen3', '三代同堂', '傳承到第三代', s => s.gen >= 3], ['old70', '古稀之年', '活到 70 歲', s => age() >= 70],
  ['jinshi', '金榜題名', '考中進士', s => s.f.jinshi !== undefined], ['master', '一代宗師', '任一技能到宗師（100）', s => Object.values(s.c.sk).some(v => v >= 100)],
  ['rich', '富甲一方', '家產超過 1000 兩', s => E.worth() >= 1000], ['love', '有情人', '和某人結為配偶或伴侶', s => s.npcs.some(n => n.alive && (n.rel === '配偶' || n.rel === '伴侶'))],
  ['pioneer', '時代先驅', '突破時代限制十年', s => s.c.tr.includes('pioneer')], ['rare', '奇物收藏', '擁有一件奇物', s => Object.keys(s.bag).some(k => FS.IT[k] && FS.IT[k].k === 'q')],
  ['named', '傳世之作', '做出一件自己命名的作品', s => s.made.length > 0], ['nick', '人稱', '得到一個外號', s => !!s.c.nick], ['century', '跨越世紀', '家族延續到 1600 年', s => s.y >= 1600]
];
function checkAch() { for (const [id, n, d, f] of ACH) if (!S.ach[id] && f(S)) { S.ach[id] = 1; sys(`成就「${n}」：${d}`); } }

/* ---------- 畫面 ---------- */
function hud() {
  const c = S.c, car = careerOf(), a = age();
  $('nm').innerHTML = `${esc(c.nick ? `「${c.nick}」` : '')}${esc(c.n)}<small>${c.g === 'm' ? '男' : '女'}・${a} 歲</small>`;
  $('when').textContent = `${S.y} 年${MN(S.m)}・${S.trav ? `往${FS.places[S.trav.to].n}的路上` : P().n + (S.place !== (S.home || S.place) ? '（客居）' : '')}`;
  const title = c.examRank && !(car && car.exam) ? `（${['', '秀才', '舉人', '進士'][c.examRank]}）` : '';
  const subc = c.sub && carE(P().car.find(x => x.id === c.sub));
  $('job').textContent = (car ? `${car.n}・${car.r[c.rank]}` : a < 16 ? CP().cls[c.cls].n : '無固定營生') + title + (subc ? `／副業：${subc.n}` : '');
  $('money').textContent = fmtW(c.w); $('cur').textContent = curN();
  const bars = [['健康', c.h, '#6fbf8a'], ['壓力', c.s, '#e0705f'], ['名聲', c.r, '#d9a441', (c.r + 100) / 2]];
  $('bars').innerHTML = bars.map(([n, v, col, p]) => `<div class="bar"><b><span>${n}</span><span>${Math.round(v)}</span></b><div class="track"><div class="fill" style="width:${p ?? v}%;background:${col}"></div></div></div>`).join('');
  const st = stage(), dis = !canAct();
  let ap = '', h = '';
  if (st === 'baby') { h = `<button class="act wide" data-a="grow" ${dis ? 'disabled' : ''}>長大一歲<small style="color:#fbeee0">${a} 歲</small></button>`; ap = `<span>幼年：一年一年地過</span>`; }
  else if (st === 'child') {
    const all = P().kid._all.concat(CP().kid[CP().cls[c.cls].id] || []).filter(k => meets(k.need));
    h = all.map(k => `<button class="act" data-kid="${k.id}" ${dis ? 'disabled' : ''}>${esc(k.n)}<small>${esc(k.d)}</small></button>`).join('');
    ap = `<span>童年：每件事用掉一季</span>${S.routine ? `<button class="mini" data-ff ${dis ? 'disabled' : ''}>照常過日子</button>` : ''}`;
  } else {
    ap = `<span class="dots">${[0, 1, 2].map(i => `<span class="dot ${i < S.ap ? 'on' : ''}"></span>`).join('')}<span style="margin-left:4px">行動力</span></span><span style="display:flex;gap:6px">${S.routine ? `<button class="mini" data-ff ${dis ? 'disabled' : ''}>照常過日子</button>` : ''}<button class="mini" data-end ${dis ? 'disabled' : ''}>結束這個月</button></span>`;
    const spl = spList(car), sp = spl.length ? (spl.length > 1 ? {n: `${spl.length} 種差事`} : spl[0]) : null;
    if (S.jail) { const ex = S.jailK === 'exile'; ap = `<span>${ex ? '在外地避風頭' : '在牢裡'}・還有約 ${S.jail} 個月</span>`; h = `<button class="act wide" data-jail="wait" ${dis ? 'disabled' : ''}>${ex ? '在外地討生活' : '熬日子'}<small style="color:#fbeee0">過一個月</small></button><button class="act" data-jail="bribe" ${dis || S.c.w < 2 ? 'disabled' : ''}>${ex ? '托人打聽' : '托人打點'}<small>花錢，提早幾個月</small></button><button class="act" data-p="ppl">人際<small>看看身邊的人</small></button><button class="act" data-p="me">角色<small>你的狀況</small></button>`; $('aprow').innerHTML = ap; $('acts').innerHTML = h; const on0 = S.opps.length; $('oppN').hidden = !on0; $('oppN').textContent = on0; return; }
    h = `<button class="act" data-a="work" ${dis ? 'disabled' : ''}>工作<small>${car ? esc(car.n) : '打零工'}</small></button>`
      + `<button class="act" data-p="go" ${dis ? 'disabled' : ''}>外出<small>城裡的去處</small></button>`
      + `<button class="act" data-p="trip" ${dis ? 'disabled' : ''}>遠行<small>出城、周遊各地</small></button>`
      + `<button class="act" data-a="rest" ${dis ? 'disabled' : ''}>休養<small>健康、減壓</small></button>`
      + `<button class="act" data-p="car" ${dis ? 'disabled' : ''}>職涯<small>${sp ? esc(sp.n) : '營生、應試'}</small></button>`
      + `<button class="act" data-p="org" ${dis ? 'disabled' : ''}>組織<small>${S.my ? esc(S.my.n) : '自立門戶'}</small></button>`
      + `<button class="act" data-p="ppl">人際<small>${S.npcs.filter(n => n.alive && !n.hide).length} 人</small></button>`
      + `<button class="act" data-p="home" ${dis ? 'disabled' : ''}>家業<small>${esc(CP().cls[c.cls].n.replace('之家', ''))}・${atBirth() ? '在家' : '客居'}</small></button>`
      + `<button class="act" data-p="yah" ${dis ? 'disabled' : ''}>產業<small>${(S.biz || []).length ? `${S.biz.length} 處・${(S.staff || []).length} 人` : '牙行、雇人'}</small></button>`;
  }
  $('aprow').innerHTML = ap; $('acts').innerHTML = h;
  const on = S.opps.length; $('oppN').hidden = !on; $('oppN').textContent = on;
}
function finish() { if (!S || !S.c) return; hud(); checkAch(); save(); }

function openP(p) {
  const c = S.c, a = age(); let h = '<button class="close" data-x aria-label="關閉">×</button>';
  if (p === 'me') {
    const lv = S.npcs.filter(x => ['心儀對象', '伴侶', '配偶', '舊情人'].includes(x.rel)), ori = lv.length ? `動過心的人：${[...new Set(lv.map(x => x.g === c.g ? '同性' : '異性'))].join('、')}` : '感情的事，順其自然';
    h += `<h2>${esc(c.nick ? `「${c.nick}」` : '')}${esc(c.n)}</h2><p class="sub">${c.g === 'm' ? '男' : '女'}・${a} 歲・${zodLab(P(), c.zod)}・生於${CP().cls[c.cls].n}・${ori}</p>`;
    { const it = [...idTags()].map(t => IDT().tags[t]).filter(Boolean); if (it.length) h += `<h3>身分</h3><p class="sub">${it.map(x => `<b>${esc(x.n)}</b>：${esc(x.d)}`).join('<br>')}${S.c.mao ? '<br>你是冒籍應考的，被揭穿就是大禍。' : ''}</p>`; }
    h += `<h3>樣貌</h3><div class="look" style="white-space:pre-line">${esc(describe(c, a))}</div>`;
    h += `<h3>屬性</h3><div class="attrs">${AK.map(k => `<div><span>${FS.A[k]}</span><b>${attr(k)}</b></div>`).join('')}</div>`;
    if ((c.tal || []).length) h += `<h3>天賦</h3><div class="traits">${c.tal.map(t => `<span class="trait">${FS.TAL[t].n} <small>${FS.TAL[t].d}${t === 't_destiny' && c.destUsed ? '（已用過）' : ''}</small></span>`).join('')}</div>`;
    h += `<h3>個性</h3><div class="traits">${c.tr.filter(t => FS.TR[t]).map(t => `<span class="trait">${FS.TR[t].n} <small>${FS.TR[t].d}</small></span>`).join('')}</div>`;
    const ex = c.born.map(t => FS.BORN[t]).concat(c.tr.filter(t => FS.EARN[t]).map(t => FS.EARN[t]));
    if (ex.length) h += `<h3>天生與經歷</h3><div class="traits">${ex.map(t => `<span class="trait">${t.n} <small>${t.d}</small></span>`).join('')}</div>`;
    h += `<p class="sub" style="margin-top:6px">遇到選擇時，合不合你的個性會直接標在選項下方；特質加減會顯示在擲骰算式裡。</p>`;
    const sks = SKK.filter(k => skl(k) > 0).sort((x, y) => skl(y) - skl(x));
    h += `<h3>技能</h3>${sks.length ? `<div class="sk">${sks.map(k => `<div><span>${FS.SK[k][0]} <i>${FS.TIER[tier(k)]}</i></span><b>${skl(k)}</b></div>`).join('')}</div>` : '<p class="sub">還沒學會什麼本事。</p>'}`;
    h += `<h3>志向</h3><p class="sub">${c.aim ? `${FS.AIM[c.aim].n}：${FS.AIM[c.aim].d}` : a < 16 ? '成年後再立志向。' : '目前沒有志向。'}${c.aimDone.length ? `<br>已完成：${c.aimDone.map(k => FS.AIM[k].n).join('、')}` : ''}</p>`;
    h += `<h3>江湖</h3><p class="sub">惡名 ${Math.round(c.inf || 0)}・官府注意 ${Math.round(S.heat || 0)}${S.f.wanted !== undefined ? '・<span class="dn">通緝中</span>' : ''}${S.f.outlaw !== undefined ? '・綠林中人' : ''}<br>惡名讓正派的人疏遠你，卻讓黑道看得起你。官府注意太高會被抓。</p>`;
    if (S.moves.length || maxMoves()) h += `<h3>招式（${S.moves.length}/${maxMoves()}）</h3><p class="sub">武藝精通（50）可以創一招，75 兩招，100 三招。交手時用得越多越純熟；家傳招式要該項武藝入門（25）才使得出來。</p><div class="grid">${S.moves.map((m, i) => `<div class="it"><b>「${esc(m.n)}」</b><small>${esc(m.parts)}・${FS.SK[m.sk || 'fist'][0]}・熟練 ${m.lv || 0}</small><button class="pb alt" data-mvforget="${i}">不再練這招</button></div>`).join('')}</div>${S.moves.length < maxMoves() ? `<button class="pb alt" data-p2="move">自創招式</button>` : ''}`;
    if (S.made.length) h += `<h3>作品</h3><p class="sub">${S.made.map(m => `「${esc(m.n)}」：${esc(m.kind)}，${esc(m.q)}`).join('<br>')}</p>`;
  }
  if (p === 'go') {
    h += `<h2>外出</h2><p class="sub">每項活動花 1 點行動力，標「免費」的不花。不同地方會遇到不同的事。</p>`;
    for (const [k, L] of Object.entries(P().loc)) { if (k === 'home') continue; const ok = !L.need || meets(L.need); if (!ok && L.hideLock) continue; h += `<h3>${esc(L.n)}</h3><p class="sub" style="margin:0 0 6px">${esc(L.d)}${ok ? '' : '・需要身分、引薦或名聲'}</p>`;
      const rs = ok ? (P().res || []).filter(R => R.at === k && (!R.need || meets(R.need))) : [];
      if (rs.length) h += `<div class="ppl">${rs.map(R => { const n = resNpc(R.id); const can = canAct() && S.ap > 0; return n.hide ? `<div class="pp"><b>${esc(R.rel)}</b><small>${esc(R.d)}</small><button class="mini" data-meet="${R.id}" ${can ? '' : 'disabled'}>結識</button></div>` : `<div class="pp"><b>${esc(R.rel)}・${esc(n.n)}</b><small>好感 ${n.love}${(R.un || []).filter(u => S.f[u.flag] === undefined).slice(0, 1).map(u => `・好感 ${u.lv} 時：${u.hint}`).join('')}</small><button class="mini" data-visit="${n.id}" ${can ? '' : 'disabled'}>拜訪</button></div>`; }).join('')}</div>`;
      h += `<div class="grid">${L.acts.filter(x => !x.need || meets(x.need)).map(x => { const can = ok && (x.ap === 0 || S.ap > 0) && canAct(); return `<div class="it ${can ? '' : 'lock'}"><b>${esc(x.n)}</b><small>${esc(x.d)}${x.ap === 0 ? '・免費' : ''}</small><button class="pb alt" data-loc="${k}:${x.id}" ${can ? '' : 'disabled'}>去</button></div>`; }).join('')}</div>`; }
  }
  if (p === 'home') { const L = P().loc.home; const prac = SKK.filter(k => skl(k) >= 5).sort((x, y) => skl(y) - skl(x)).slice(0, 6).map(k => ({id: 'prac_' + k, n: `練習${FS.SK[k][0]}`, d: `目前 ${skl(k)}，${FS.TIER[tier(k)]}`})); const ca = (atBirth() ? (CP().clsAct || {})[CP().cls[c.cls].id] || [] : []).filter(x => !x.need || meets(x.need)); if (ca.length) h += `<h2>家業</h2><p class="sub">${esc(CP().cls[c.cls].n)}出身的人才有的門路。</p><div class="grid">${ca.map(x => `<div class="it"><b>${esc(x.n)}</b><small>${esc(x.d)}</small><button class="pb alt" data-loc="cls:${x.id}" ${canAct() && S.ap > 0 ? '' : 'disabled'}>做</button></div>`).join('')}</div>`; h += `<h2 style="margin-top:14px">在家</h2><p class="sub">會的本事可以在家自己練，比外出學得慢一點，但不花錢。</p><div class="grid">${L.acts.filter(x => x.id !== 'family' || (S.place === S.home && !S.trav)).concat(prac).map(x => `<div class="it"><b>${esc(x.n)}</b><small>${esc(x.d)}</small><button class="pb alt" data-loc="home:${x.id}" ${canAct() && S.ap > 0 ? '' : 'disabled'}>做</button></div>`).join('')}</div>`; }
  if (p === 'car') {
    const cur = careerOf(), ex = examInfo(), sps = spList(cur);
    h += `<h2>職涯</h2><p class="sub">${cur ? `目前：${cur.n}・${cur.r[c.rank]}${cur.exam ? '' : `（經驗 ${c.cxp}/${10 * (c.rank + 1)}）`}` : '目前沒有固定營生，工作只能打零工。'}</p>`;
    if (sps.length) h += `<h3>差事</h3><p class="sub">這一行才有的事，各花 1 點行動力。</p><div class="grid">${sps.map(o => { const k = spOk(o); return `<div class="it ${k.ok ? 'cur' : 'lock'}"><b>${esc(o.n)}</b><small>${esc(o.d || '')}${k.ok ? '' : '<br><span class="dn">' + esc(k.why) + '</span>'}</small><button class="pb" data-sp="${o.key}" ${k.ok && canAct() && S.ap > 0 ? '' : 'disabled'}>去做</button></div>`; }).join('')}</div>`;
    if (ex) h += `<div class="it cur" style="margin-top:8px"><b>${ex.n}</b><small>${ex.ok ? '考期到了，現在就能赴考。' : '考期：' + ex.when}</small><button class="pb" data-exam ${ex.ok && canAct() && S.ap > 0 ? '' : 'disabled'}>赴考</button></div>`;
    const list = carList().map(x => ({x, r: canCar(x)})).filter(({r}) => !r.hide);
    const open = list.filter(({x, r}) => r.ok || c.car === x.id), lock = list.filter(({x, r}) => !r.ok && c.car !== x.id);
    const subc = c.sub && carE(P().car.find(x => x.id === c.sub));
    h += `<h3>副業</h3>${subc ? `<div class="it cur"><b>${esc(subc.n)}・${esc(subc.r[c.subRank || 0])}</b><small>收入約主業的一半，技能長得慢一點；最多升到第二階。花 1 點行動力。</small><button class="pb" data-subwork ${canAct() && S.ap > 0 ? '' : 'disabled'}>做副業</button><button class="pb alt" data-dropsub>放下副業</button></div>` : '<p class="sub">在下面走得通的路裡，可以選一條「設為副業」，和主業同時進行。</p>'}`;
    const carLk = carLock(); if (carLk) h += `<p class="sub" style="margin-top:8px">剛換過營生，要做滿一年才能再換（還剩 ${carLk} 個月）。辭去有位階的職業會增加壓力。</p>`; else if (cur) h += `<p class="sub" style="margin-top:8px">換職業後位階從頭算起，但功名（秀才、舉人）會保留；換了之後一年內不能再換。</p>`;
    h += `<h3>走得通的路</h3><div class="grid">${open.map(({x, r}) => `<div class="it ${c.car === x.id ? 'cur' : ''}"><b>${esc(x.n)}</b><small>${esc(x.d)}<br>位階：${x.r.join('→')}${r.why ? '<br><span class="dn">' + esc(r.why) + '</span>' : ''}</small><button class="pb" data-car="${x.id}" ${c.car === x.id || carLk ? 'disabled' : ''}>${c.car === x.id ? '目前職業' : x.exam && c.examRank ? `回去讀書（${['', '秀才', '舉人', '進士'][c.examRank]}）` : '走這條路'}</button>${subOk(x) && c.car && c.sub !== x.id ? `<button class="pb alt" data-sub="${x.id}">設為副業</button>` : ''}</div>`).join('') || '<p class="sub">還沒有。多學些本事、多認識些人，路就會出現。</p>'}</div>`;
    h += `<h3>還走不了的路</h3><div class="grid">${lock.map(({x, r}) => x.hidden && r.lock ? `<div class="it lock"><b>？？？</b><small>${esc(x.hint || '需要特別的機緣')}</small></div>` : `<div class="it lock"><b>${esc(x.n)}</b><small>${esc(x.d)}<br><span class="dn">${esc(r.why)}</span></small></div>`).join('')}</div>`;
    if (Object.keys(S.org).length) h += `<h3>所屬組織</h3><p class="sub">${Object.entries(S.org).map(([k, o]) => `${P().orgs[k].n}（聲望 ${o.rep}）`).join('、')}</p>`;
  }
  if (p === 'ppl') {
    const alive = S.npcs.filter(n => n.alive && !n.gone && !n.hide), dead = S.npcs.filter(n => !n.alive && !n.gone && !n.hide);
    const ok = single() && !(careerOf() && careerOf().cel) && a >= 15;
    h += `<h2>人際</h2><p class="sub">「說話」可以誇讚、開玩笑、調情、訴苦、吵架、道歉，對方的個性、喜好和記憶都會影響結果；熟了才看得出對方喜歡什麼、有什麼心事。「相處」可以請客、送禮、一起出遊、找對方幫忙。好感 50 以上、沒有血緣的人，可以向對方表露心意；成了心儀對象、好感 60 以上就能提親或表明心意。各花 1 點行動力。</p><div class="grid">${alive.map(n => { let btn = ''; if (n.rel === '心儀對象' && ok && stage() === 'adult') btn = n.love >= 60 ? `<button class="pb" data-prop="${n.id}" ${canAct() ? '' : 'disabled'}>${n.g === c.g ? '表明心意' : '提親'}</button>` : `<button class="pb alt" data-court="${n.id}" ${canAct() && S.ap > 0 ? '' : 'disabled'}>追求</button>`; const tv = !TALK || TALK.canVisit(n); if (!btn && stage() === 'adult' && npcAge(n) >= 6 && tv) btn = `<button class="pb alt" data-visit="${n.id}" ${canAct() && S.ap > 0 ? '' : 'disabled'}>拜訪</button>`; if (TALK && stage() === 'adult' && npcAge(n) >= 6 && !n.res) btn += `<button class="pb alt" data-talk="${n.id}" ${canAct() && S.ap > 0 ? '' : 'disabled'}>說話</button>`; if (stage() === 'adult' && npcAge(n) >= 6 && !n.res && tv) btn += `<button class="pb alt" data-hang="${n.id}" ${canAct() && S.ap > 0 ? '' : 'disabled'}>相處</button>`; if (canConfess(n)) btn += `<button class="pb alt" data-confess="${n.id}" ${canAct() && S.ap > 0 ? '' : 'disabled'}>表露心意</button>`; return `<div class="it"><b>${esc(n.n)}</b><small>${esc(n.rel)}・${n.g === 'm' ? '男' : '女'}・${npcAge(n)} 歲<br>${esc(n.look || '')}<br>好感 ${n.love}${n.rel === '伴侶' ? '・秘密關係' : ''}${TALK ? '<br>' + TALK.info(n) : ''}</small>${btn}</div>`; }).join('') || '<p class="sub">身邊還沒有什麼人。</p>'}</div>`;
    const partner = S.npcs.find(n => n.alive && (n.rel === '伴侶' || n.rel === '配偶'));
    if (stage() === 'adult' && a >= 25 && ((partner && partner.rel === '伴侶') || (partner && heirs().length === 0 && a >= 32) || (!partner && a >= 35))) h += `<h3>過繼</h3><div class="it"><b>從族裡過繼一個孩子</b><small>讓家族有人傳承，花一成家產。</small><button class="pb" data-adopt ${canAct() && S.ap > 0 ? '' : 'disabled'}>過繼</button></div>`;
    if (dead.length) h += `<h3>故人</h3><p class="sub">${dead.map(n => esc(n.rel + ' ' + n.n)).join('、')}</p>`;
  }
  if (p === 'bag') { const ks = Object.keys(S.bag); h += `<h2>行囊</h2><p class="sub">裝備與傳家寶放著就有加成，書要在家「研讀藏書」。</p>` + (ks.length ? `<div class="grid">${ks.map(k => `<div class="it"><b>${esc(FS.IT[k].n)} ×${S.bag[k]}</b><small>${esc(FS.IT[k].d)}</small>${FS.IT[k].use ? `<button class="pb" data-use="${k}">使用</button>` : ''}</div>`).join('')}</div>` : '<p class="sub">行囊空空的。</p>') + (S.assets.length ? `<h3>田宅產業</h3><p class="sub">${S.assets.map(x => x.n).join('、')}</p>` : ''); }
  if (p === 'shop') { h += `<h2>${esc(TX('shopN'))}</h2><p class="sub">身上有 ${fmtW(c.w)} ${curN()}。逛市集不花行動力。貨色每季更換，價錢隨年景和季節起落。</p><div class="grid">${shopList().map(k => { const it = FS.IT[k], pr = priceOf(k); return `<div class="it"><b>${esc(it.n)}</b><small>${esc(it.d)}<br>${fmtW(pr)} ${curN()}</small><button class="pb alt" data-buy="${k}" ${c.w >= pr ? '' : 'disabled'}>買</button></div>`; }).join('')}</div>` + gPanel();
    if (S.ped && S.ped.items.length) h += `<h3>行腳商</h3><p class="sub">這個人走南闖北，下個月就要離開了。</p><div class="grid">${S.ped.items.map(k => { const it = FS.IT[k], pr = Math.round(it.p * 1.2 * 100) / 100; return `<div class="it cur"><b>${esc(it.n)}</b><small>${esc(it.d)}<br>${fmtW(pr)} ${curN()}</small><button class="pb" data-ped="${k}" ${c.w >= pr ? '' : 'disabled'}>買</button></div>`; }).join('')}</div>`; }
  if (p === 'props') h += `<h2>牙行</h2><p class="sub">買下的田宅每月有收入；賣出只拿回八成五。</p><div class="grid">${P().props.map(x => { const own = S.assets.some(a => a.id === x.id); return `<div class="it ${own ? 'cur' : ''}"><b>${esc(x.n)}</b><small>${esc(x.d)}<br>${fmtW(x.p)} ${curN()}</small>${own ? `<button class="pb alt" data-sell="${x.id}">賣掉</button>` : `<button class="pb" data-bp="${x.id}" ${c.w >= x.p ? '' : 'disabled'}>買下</button>`}</div>`; }).join('')}</div>`;
  if (p === 'jr' && SCR) h += SCR.panel();
  if (p === 'opp') h += `<h2>機會</h2><p class="sub">機會會保留一段時間，過期就消失。前往處理花 1 點行動力。</p>` + (S.opps.length ? `<div class="grid">${S.opps.map((o, i) => `<div class="it cur"><b>${esc(o.t)}</b><small>${o.exam ? `考期還剩 ${o.exp - T() + 1} 個月` : `還剩 ${o.exp - T()} 個月`}</small><button class="pb" data-opp="${i}" ${canAct() && (stage() !== 'adult' || S.ap > 0) ? '' : 'disabled'}>前往</button></div>`).join('')}</div>` : '<p class="sub">目前沒有。四處走走，機會就會出現。</p>');
  if (p === 'book') {
    h += `<h2>史冊</h2><p class="sub">${esc(regOf(P(), S.place))}・第 ${S.gen} 代・家族聲望 ${S.renown}</p>`;
    if (ROOM) h += ROOM.btn();
    h += S.dyn.length ? `<div class="grid">${S.dyn.map((d, i) => `<div class="it"><b>第 ${i + 1} 代・${esc(d.nick ? `「${d.nick}」` : '')}${esc(d.n)}</b><small>${d.y0}–${d.y1}，享年 ${d.age}<br>${esc(d.job || '無固定營生')}・家產 ${fmtW(d.w)}</small></div>`).join('')}</div>` : '<p class="sub">第一代的故事還在書寫中。</p>';
    h += `<h3>家族特長</h3><div class="grid">${Object.entries(FS.PERK).map(([k, x]) => `<div class="it ${S.perks[k] ? 'cur' : ''}"><b>${x.n}</b><small>${x.d}<br>聲望 ${x.cost}</small>${S.perks[k] ? '' : `<button class="pb alt" data-perk="${k}" ${S.renown >= x.cost ? '' : 'disabled'}>解鎖</button>`}</div>`).join('')}</div>`;
    { const gx = c.gb; if (gx && gx.n) h += `<h3>賭坊</h3><div class="grid"><div class="it"><b>這輩子押了 ${gx.n} 把</b><small>總輸贏 ${gx.net >= 0 ? '贏' : '輸'} ${fmtW(Math.abs(gx.net))} ${curN()}<br>單把最多贏 ${fmtW(gx.best)}、最多輸 ${fmtW(-gx.worst)}<br>一趟最多贏 ${fmtW(gx.bestS || 0)}、最多輸 ${fmtW(-(gx.worstS || 0))}${S.f.gb_addict !== undefined ? '<br>染上了賭癮' : ''}${c.gbD && c.gbD.amt > 0 ? `<br>欠印子錢 ${fmtW(c.gbD.amt)} ${curN()}` : ''}${c.cri ? `<br>養著蟋蟀${esc(c.cri.n)}（${c.cri.w} 勝 ${c.cri.l} 敗）` : ''}</small></div></div>`; }
    if ((c.leg || []).length) h += `<h3>傳說技能 ${c.leg.length}/${FS.LEG_MAX || 3}</h3><p class="sub">一輩子最多學三門，各種活動共用，不會傳給下一代。</p><div class="grid">${c.leg.map(k => `<div class="it cur"><b>${esc(FS.LEG[k].n)}</b><small>${esc(FS.LEG[k].d)}</small></div>`).join('')}</div>`;
    h += `<h3>成就 ${Object.keys(S.ach).length}/${ACH.length}</h3><div class="grid">${ACH.map(([id, n, d]) => `<div class="it ${S.ach[id] ? 'cur' : 'lock'}"><b>${n}</b><small>${d}</small></div>`).join('')}</div>`;
  }
  if (p === 'trip' && Object.keys(MAPD().nodes).length) h += mapPanel();
  if (p === 'trip') {
    h += `<h3>出城走走</h3><p class="sub">出一趟遠門要花掉這個月剩下的行動力，路上會遇到兩三件事。越遠越險，也越有收穫。</p><div class="grid">${(P().routes || []).map(R => { const ok = !R.need || meets(R.need), can = ok && canAct() && S.ap > 0 && c.w >= (R.cost || 0); return `<div class="it ${ok ? '' : 'lock'}"><b>${esc(R.n)}</b><small>${esc(R.d)}<br>${'險'.repeat(R.risk || 1)}・盤纏 ${fmtW(R.cost || 0)} ${curN()}${ok ? '' : '<br><span class="dn">' + esc(R.hint || '') + '</span>'}${S.trips && S.trips[R.id] ? `・去過 ${S.trips[R.id]} 次` : ''}</small><button class="pb alt" data-trip="${R.id}" ${can ? '' : 'disabled'}>出發</button></div>`; }).join('')}</div>`;
  }
  if (p === 'yah') {
    const know = S.f.broker_ok !== undefined;
    h += `<h2>產業與雇工</h2><p class="sub">身上有 ${fmtW(c.w)} ${curN()}。雇人、開業都要透過牙行的牙人${know ? '' : '——你還不認識牙人，先到「外出・市集」結識他'}。</p>`;
    if ((S.biz || []).length) { const sf = staffing(); h += `<h3>你的產業</h3><div class="grid">${myBiz().map(b => { const B = BIZ(b.id), x = sf[b.id]; return `<div class="it cur"><b>${esc(B.n)}・${b.lv} 級</b><small>${esc(B.d)}<br>人手 ${Math.round(x.ratio * 100)}%（需要 ${Object.entries(B.st).map(([t, n]) => `${t}${n}`).join('、')}）・每月約 ${fmtW(B.inc * x.ratio * (1 + (b.lv - 1) * .3))} ${curN()}</small>${b.lv < 3 ? `<button class="pb alt" data-bup="${b.id}" ${c.w >= B.p * .6 * b.lv ? '' : 'disabled'}>擴充（${Math.round(B.p * .6 * b.lv)}）</button>` : ''}<button class="pb alt" data-bsell="${b.id}">頂讓</button></div>`; }).join('')}</div><button class="pb" data-insp ${canAct() && S.ap > 0 ? '' : 'disabled'}>親自巡視產業（1 行動力）</button>`; }
    if ((S.staff || []).length) h += `<p class="sub" style="margin-top:10px">常跟雇工閒話家常，交情到 30 就會成為熟人，出現在「人際」，牙契到期也還能來往。</p><h3>雇工（每月工錢 ${fmtW(S.staff.reduce((a, s) => a + s.wage, 0))} ${curN()}）</h3><div class="grid">${S.staff.map(s => `<div class="it"><b>${esc(s.type)}・${esc(s.n)}</b><small>${'★'.repeat(s.sk)}・${esc(s.tr)}・忠心 ${Math.round(s.loy)}・交情 ${Math.round(s.fam || 0)}${s.np ? '・熟人' : ''}<br>月錢 ${fmtW(s.wage)}・牙契還剩 ${s.until - T()} 個月</small><button class="pb alt" data-chat="${s.id}" ${canAct() && S.ap > 0 ? '' : 'disabled'}>閒話家常</button>${s.until - T() <= 6 ? `<button class="pb alt" data-renew="${s.id}">續約三年</button>` : ''}<button class="pb alt" data-fire="${s.id}">辭退</button></div>`).join('')}</div>`;
    if (know) {
      h += `<h3>牙人手上的人（每月換一批）</h3><p class="sub">立牙契先付牙錢：一年契兩個月工錢、三年契一個半月、五年契一個月。技藝★越高越能幹，個性會影響忠心。</p><div class="grid">${candGen().map(x => `<div class="it"><b>${esc(x.type)}・${esc(x.n)}</b><small>${x.g === 'm' ? '男' : '女'} ${x.age} 歲・${'★'.repeat(x.sk)}・${esc(x.tr)}<br>月錢 ${fmtW(x.wage)}・${esc(STF()[x.type].d)}</small><button class="pb alt" data-hire="${x.id}:1">一年</button><button class="pb alt" data-hire="${x.id}:3">三年</button><button class="pb" data-hire="${x.id}:5">五年</button></div>`).join('')}</div>`;
      h += `<h3>可以盤下的產業</h3><div class="grid">${(P().biz || []).filter(B => !(S.biz || []).some(b => b.id === B.id)).map(B => { const ok = !B.need || meets(B.need); return `<div class="it ${ok ? '' : 'lock'}"><b>${esc(B.n)}</b><small>${esc(B.d)}<br>${fmtW(B.p)} ${curN()}・人手：${Object.entries(B.st).map(([t, n]) => `${t}${n}`).join('、')}${ok ? '' : '<br><span class="dn">' + esc(B.hint || '') + '</span>'}</small><button class="pb" data-bbuy="${B.id}" ${ok && c.w >= B.p ? '' : 'disabled'}>盤下</button></div>`; }).join('')}</div>`;
      h += `<h3>田宅</h3><button class="pb alt" data-p2="props">買賣田宅</button>`;
    }
    const sp = (P().spend || []).filter(X => !(X.once && S.f['sp_' + X.id] !== undefined));
    if (sp.length) h += `<h3>大事</h3><p class="sub">花一大筆錢辦的事，各花 1 點行動力。</p><div class="grid">${sp.map(X => { const ok = !X.need || meets(X.need); return `<div class="it ${ok ? '' : 'lock'}"><b>${esc(X.n)}</b><small>${esc(X.d)}<br>${fmtW(X.p)} ${curN()}${ok ? '' : '<br><span class="dn">' + esc(X.hint || '') + '</span>'}</small><button class="pb" data-spend="${X.id}" ${ok && c.w >= X.p && canAct() && S.ap > 0 ? '' : 'disabled'}>辦</button></div>`; }).join('')}</div>`;
  }
  if (p === 'org') {
    const M = S.my;
    if (!M) { h += `<h2>自立門戶</h2><p class="sub">找幾個信得過的朋友（好感 40 以上），湊一筆錢，就能創立自己的組織，取個名字。每個人一生只能主持一個。</p><div class="grid">${(P().orgt || []).map(O => { const r = canFound(O); return `<div class="it ${r.ok ? '' : 'lock'}"><b>${esc(O.n)}</b><small>${esc(O.d)}<br>${fmtW(O.p)} ${curN()}・起頭 ${O.mem} 人${r.ok ? '' : '<br><span class="dn">' + esc(r.why) + '</span>'}</small><button class="pb" data-found="${O.id}" ${r.ok && canAct() && S.ap > 0 ? '' : 'disabled'}>創立</button></div>`; }).join('')}</div>`; }
    else { const O = ORGT(M.t); h += `<h2>${esc(O.n)}「${esc(M.n)}」</h2><p class="sub">${esc(O.d)}<br>勢力 ${M.pw}・財庫 ${fmtW(M.fund)} ${curN()}・成員 ${M.mem.length} 人・每月開銷 ${fmtW(O.up)}</p>
      <div class="grid"><div class="it cur"><b>主持事務</b><small>${esc(O.run)}</small><button class="pb" data-orun ${canAct() && S.ap > 0 ? '' : 'disabled'}>去辦</button></div><div class="it"><b>招人</b><small>口才與統御檢定，招進一個新人</small><button class="pb alt" data-orec ${canAct() && S.ap > 0 ? '' : 'disabled'}>招人</button></div><div class="it"><b>撥款</b><small>拿出一成五的錢，壯大勢力</small><button class="pb alt" data-oinvest>撥款</button></div><div class="it"><b>取用財庫</b><small>把財庫的錢拿回來，勢力會小降</small><button class="pb alt" data-odraw ${M.fund >= 1 ? '' : 'disabled'}>取出</button></div></div>
      <h3>成員</h3><div class="grid">${M.mem.map(id => S.npcs.find(x => x.id === id)).filter(Boolean).map(n => `<div class="it"><b>${esc(n.n)}</b><small>${esc(n.rel)}・好感 ${n.love}</small><button class="pb alt" data-okick="${n.id}">請他離開</button></div>`).join('')}</div>`;
      const cand = orgCands(); if (cand.length) h += `<h3>可以邀請的朋友</h3><div class="grid">${cand.map(n => `<div class="it"><b>${esc(n.n)}</b><small>${esc(n.rel)}・好感 ${n.love}</small><button class="pb alt" data-oinv="${n.id}">邀請</button></div>`).join('')}</div>`;
      h += `<p style="margin-top:12px"><button class="pb alt" data-odis>解散組織</button></p>`; }
    if (Object.keys(S.org).length) h += `<h3>你加入的組織</h3><p class="sub">${Object.entries(S.org).map(([k, o]) => `${P().orgs[k].n}（聲望 ${o.rep}）`).join('、')}</p>`;
  }
  if (p === 'orgname') { const O = ORGT(S.pendOrg); h += `<h2>創立${esc(O.n)}</h2><p class="sub">${esc(O.d)}<br>花費 ${fmtW(O.p)} ${curN()}，好感最高的 ${O.mem} 位朋友會一起起頭。</p><div class="field"><input id="orgIn" maxlength="10" placeholder="${esc(O.ex)}"></div><button class="pb" data-foundgo>就叫這個名字</button>`; }
  if (p === 'set') h += `<h2>設定</h2><p class="sub">進度存在這台裝置的瀏覽器裡。奇幻程度：${['', '寫實＋都市傳說', '民間傳說', '神怪'][S.fant]}。</p>${saveBox()}<h3>重新開始</h3><button class="pb" data-reset style="background:var(--seal);color:#fbeee0">放棄這個家族，重新開始</button>`;
  if (p === 'name') { const pn = S.pendName; h += `<h2>為作品命名</h2><p class="sub">${esc(pn.kind)}，${esc(pn.q)}。取個名字，它就會跟著你的名字流傳下去。</p><div class="field"><input id="nameIn" maxlength="10" placeholder="例如：秋水、回春"></div><button class="pb" data-named>就叫這個名字</button>`; }
  if (p === 'move') { h += `<h2>自創招式</h2><p class="sub">選三個部件，再替它取個名字。招式在交手時能用，越用越熟。</p><div class="field"><select id="mv1">${['刺', '劈', '掃', '擒拿', '連環'].map(x => `<option>${x}</option>`).join('')}</select><select id="mv2">${['快', '重', '巧', '詐'].map(x => `<option>${x}</option>`).join('')}</select><select id="mv3">${['破防', '連擊', '震懾', '反擊'].map(x => `<option>${x}</option>`).join('')}</select></div><div class="field"><input id="mvName" maxlength="8" placeholder="例如：寒江獨釣"></div><button class="pb" data-mvsave>創出這一招</button>`; }
  $('pane').innerHTML = h; $('sheet').classList.add('on'); if (p === 'set') bindSaveFile();
}
const closeP = () => $('sheet').classList.remove('on');

/* ---------- 綁定 ---------- */
function bind() {
  $('acts').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.jail) jailAct(d.jail); else if (d.a === 'grow') growUp(); else if (d.a === 'work') work(); else if (d.a === 'rest') locAct('home', 'rest'); else if (d.kid) { S.routine = {t: 'kid', id: d.kid}; kidAct(d.kid); } else if (d.p) openP(d.p); });
  $('aprow').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.end !== undefined) endMonthNow(); if (b.dataset.ff !== undefined) routine(); });
  $('tabs').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b && S && S.c) openP(b.dataset.p); });
  $('log').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b && !b.disabled) { const [q, j] = b.dataset.c.split(':').map(Number); const i = S.log.findIndex(x => x.q === q); if (i >= 0) choose(i, j); } });
  $('sheet').addEventListener('click', e => {
    const t = e.target; if (t.id === 'sheet' || t.closest('[data-x]')) return closeP();
    const g = t.closest('g[data-go]'); if (g) { travelTo(g.dataset.go); return; }
    const b = t.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (saveIO(d, b)) return;
    if (d.loc) { const [lk, aid] = d.loc.split(':'); locAct(lk, aid); }
    else if (d.car) setCar(d.car); else if (d.sub) setSub(d.sub); else if (d.subwork !== undefined) subWork(); else if (d.dropsub !== undefined) dropSub(); else if (d.exam !== undefined) takeExam(); else if (d.sp !== undefined) spAct(d.sp);
    else if (d.visit) visit(+d.visit);
    else if (d.hang) hang(+d.hang); else if (d.chat) chatStaff(+d.chat);
    else if (d.meet) meetRes(d.meet); else if (d.trip) startTrip(d.trip); else if (d.go) travelTo(d.go); else if (d.settle !== undefined) settle(); else if (d.move) relocate(d.move); else if (d.confess) confess(+d.confess); else if (d.talk && TALK) TALK.talk(+d.talk); else if (d.mvforget !== undefined) forgetMove(+d.mvforget);
    else if (d.hire) { const [cid, y] = d.hire.split(':').map(Number); hire(cid, y); } else if (d.fire) fire(+d.fire); else if (d.renew) renew(+d.renew);
    else if (d.bbuy) buyBiz(d.bbuy); else if (d.bsell) sellBiz(d.bsell); else if (d.bup) bizUp(d.bup); else if (d.insp !== undefined) inspect(); else if (d.spend) bigSpend(d.spend); else if (d.ped) buyPed(d.ped);
    else if (d.found) { S.pendOrg = d.found; openP('orgname'); } else if (d.foundgo !== undefined) { const nm = ($('orgIn').value || '').trim(); if (nm) foundOrg(S.pendOrg, nm); }
    else if (d.orun !== undefined) orgRun(); else if (d.orec !== undefined) orgRecruit(); else if (d.oinv) orgInvite(+d.oinv); else if (d.okick) orgKick(+d.okick); else if (d.oinvest !== undefined) orgInvest(); else if (d.odraw !== undefined) orgDraw(); else if (d.odis !== undefined) { if (d.sure) orgDisband(); else { d.sure = 1; b.textContent = '確定嗎？再按一次'; } }
    else if (d.court) court(+d.court); else if (d.prop) propose(+d.prop); else if (d.adopt !== undefined) adopt();
    else if (d.use) useIt(d.use); else if (d.buy) buy(d.buy); else if (d.gbuy) gBuy(d.gbuy, 1); else if (d.gbuy5) gBuy(d.gbuy5, 5); else if (d.gsell) gSell(d.gsell); else if (d.gsellall) gSell(d.gsellall, 1); else if (d.bp) buyProp(d.bp); else if (d.sell) sellProp(d.sell);
    else if (d.opp !== undefined) takeOpp(+d.opp);
    else if (d.perk) { const x = FS.PERK[d.perk]; if (S.renown >= x.cost) { S.renown -= x.cost; S.perks[d.perk] = 1; sys(`家族特長「${x.n}」：${x.d}`); finish(); openP('book'); } }
    else if (d.p2) openP(d.p2);
    else if (d.named !== undefined) { const nm = ($('nameIn').value || '').trim(); if (!nm) return; S.made.push({n: nm, kind: S.pendName.kind, q: S.pendName.q, y: S.y}); apply({r: S.pendName.q === '傳世之作' ? 10 : 4}); sys(`你把它取名為「${nm}」。`); S.pendName = null; closeP(); finish(); }
    else if (d.mvsave !== undefined) { const nm = ($('mvName').value || '').trim(); if (!nm) return; makeMove(nm, [$('mv1').value, $('mv2').value, $('mv3').value].join('・')); }
    else if (d.reset !== undefined) { if (d.sure) { closeP(); newGame(); } else { d.sure = 1; b.textContent = '確定嗎？再按一次'; } }
  });
  $('newin').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (saveIO(b.dataset, b)) return;
    if (b.dataset.relook !== undefined) { NG.bm = +$('bm').value; NG.bd = +$('bd').value; NG.fate.n = $('ngName').value || NG.fate.n; NG.fate.look = newLook(null); renderNew(); return; }
    if (b.dataset.start0 !== undefined) { NG.bm = +$('bm').value; NG.bd = +$('bd').value; NG.fate.n = $('ngName').value || NG.fate.n; NG.start = b.dataset.start0; renderNew(); return; }
    if (b.dataset.kdir !== undefined) { NG.bm = +$('bm').value; NG.bd = +$('bd').value; NG.fate.n = $('ngName').value || NG.fate.n; NG.dir = b.dataset.kdir; renderNew(); return; }
    if (b.dataset.era !== undefined) { NG.bm = +$('bm').value; NG.bd = +$('bd').value; NG.era = +b.dataset.era; if (!eraOK(NG.place)) NG.place = 'suzhou'; NG.realm = null; NG.fate = null; renderNew(); return; }
    if (b.dataset.realm !== undefined) { NG.bm = +$('bm').value; NG.bd = +$('bd').value; NG.realm = b.dataset.realm; const first = Object.entries(FS.places).find(([, p]) => p.ok && realmOf(p) === NG.realm); if (first && realmOf(FS.places[NG.place]) !== NG.realm) { NG.place = first[0]; NG.fate = null; } renderNew(); }
    else if (b.dataset.ng) { const [k, v] = b.dataset.ng.split(':'); NG.bm = +$('bm').value; NG.bd = +$('bd').value; const was = NG[k]; NG[k] = k === 'fant' ? +v : v; if (k === 'trait' && NG.fate) { /* 只換個性，命盤其他部分（名字、出身、已選天賦）保留 */ const keep = NG.fate.tr.filter(t => t !== was && t !== v && FS.TR[t].o !== v && FS.TR[v].o !== t); const tr = [v].concat(keep).slice(0, 3); let g = 0; const keys = Object.keys(FS.TR); while (tr.length < 3 && g++ < 200) { const t = pick(keys); if (!tr.includes(t) && !tr.some(x => FS.TR[x].o === t || FS.TR[t].o === x)) tr.push(t); } NG.fate.tr = tr; } else if (!['fant', 'ori'].includes(k)) NG.fate = null; renderNew(); }
    else if (b.dataset.reroll !== undefined) { NG.bm = +$('bm').value; NG.bd = +$('bd').value; NG.fate = null; renderNew(); }
    else if (b.dataset.start !== undefined) { if (NG.picks.length < 3 || (NG.start === 'adult' && !FS.KIDDIR[NG.dir])) return; NG.bm = +$('bm').value; NG.bd = +$('bd').value; startGame(); }
    else if (b.dataset.tal) { NG.bm = +$('bm').value; NG.bd = +$('bd').value; NG.fate.n = $('ngName').value || NG.fate.n; NG.picks.push(b.dataset.tal); NG.offer = NG.picks.length < 3 ? talentOffer(NG.picks) : []; renderNew(); }
    else if (b.dataset.al) { const [k, d] = b.dataset.al.split(':'); NG.fate.n = $('ngName').value || NG.fate.n; NG.bm = +$('bm').value; NG.bd = +$('bd').value; const v = +d; if (v > 0 && NG.pts > 0) { NG.alloc[k] = (NG.alloc[k] || 0) + 1; NG.pts--; } else if (v < 0 && NG.alloc[k]) { NG.alloc[k]--; NG.pts++; } renderNew(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeP(); });
}
function newGame() { S = null; try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '-prev'); } catch (e) {} NG.fate = null; renderNew(); $('new').classList.add('on'); $('log').innerHTML = ''; }

// 小房間（room.js）：把引擎的工具交給它
const ROOM = FS.roomMake ? FS.roomMake({get S() { return S; }, sys, push, esc, clamp, careerOf, age, fmtW, E, afterDeath}) : null;

// 人物個性與說話互動（talk.js）
TALK = FS.talkMake ? FS.talkMake({get S() { return S; }, T, P, pick, rnd, clamp, esc, push, say, sys, me, roll, outcome, resolve, apply, realFx, act, canAct, closeP, stage, age, npcAge, has, skl, single, attracted, checkHeart, mkNpc, npcName, rollOri, visGroup, NOROM, eraOf, curN, chkHint, tgHint, tagStress, RUN}) : null;

// 劇本系統（scripts.js）
// 劇本把人帶到另一座城（例如隨駕到南京），'home' 是回家：不走路程，直接到
function scGo(to) { if (to === 'home' && S) to = homeOf(); if (!S || S.place === to || !FS.places[to] || S.trav) return; const from = S.place; stashCity(from, to); S.trav = {to, from, legs: [], i: 0, d: 0, mo: 0, t0: T()}; arrive(to); }
SCR = FS.scMake ? FS.scMake({get S() { return S; }, T, rnd, mkNpc, die, stage, meets, showCard, CARD, sys, esc, RUN, go: scGo}) : null;

// 給測試用
FS._t = {SCR: () => SCR, fixSave, scGo, npcAge, visit, socialize: () => RUN.socialize(), pgVal, pgSplits, pgHouse, pgBeat, mjWin, mjFan, mjStart, TALK, lookPara, skipChildhood, birthScene, BUILT, PEND, eligible, idWed, idTags, idExamBlock, idMao, exportCode, importCode, actRep, locText, gbDo, gbOpen, gbSit, gbMonth, legGain, RUN, carE, carList, ceraCheck, ceraKey, jobTo, spList, spOk, cxRun, gBuy, gSell, gPrice, gMult, gLose, gPanel, gCap, gLoad, get S() { return S; }, set S(v) { S = v; }, npcCall, staffEv, hang, chatStaff, babyPool, tierOf, befriend, relocate, placeOK, single: () => single(), showCard, resNpc, meetRes, candGen, hire, buyBiz, inspect, startTrip, foundOrg, canFound, orgRun, orgRecruit, confess, canConfess, makeMove, maxMoves, jailAct, visit, npcAge, gainSk, neck, talentOffer, subOk, setSub, subWork, act, growUp, kidAct, locAct, work, choose, routine, setCar, canCar, takeExam, examInfo, court, propose, adopt, useIt, buy, buyProp, startGame, rollFate, renderNew, openP, endMonthNow, snapshot, flow, finish, stage, age, P, NG, CARD, takeOpp, spAct, meets, eraOf, regOf, travelTo, settle, routeTo, arrive, stashCity, restoreCity, mapPanel};

indexCards(); bind();
load();
if (S && S.c && S.v === 2) { S.home = S.home || S.place; if (!S.c.bp && !S.moved) S.c.bp = S.home; S.fant = 3; if (TALK) TALK.boot(); draw(); finish(); } else newGame();
}
