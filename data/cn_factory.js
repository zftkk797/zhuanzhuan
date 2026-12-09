// 轉轉・中國城市工廠：用蘇州當骨架，快速做出大明各地的中小城
// 每座城只要給：名字、地區、出身、地名、特色職業、在地事件、歷史；其餘沿用蘇州的系統（工作、市集、牙行、組織……）
// 蘇州專屬的地名會先換成中性的說法，再換成各城自己的。做完會掃一遍，確定沒有「閶門」「虎丘」之類的字漏出去。
(() => {
const SZ = FS.places.suzhou;
const cp = o => typeof o === 'function' || o === null || typeof o !== 'object' ? o : Array.isArray(o) ? o.map(cp) : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, cp(v)]));
const G = (a, s, d, ok, no, okfx, nofx, more) => ({run: 'gen', gen: Object.assign({a, s, d, ok, no, okfx, nofx}, more || {})});
const DROP = ['cloth', 'pick', 'con', 'extort', 'usury', 'learnstory', 'spar', 'cheat', 'board', 'bribe', 'frame', 'burgle', 'saltrun', 'fake', 'contact', 'resell'];
// 蘇州的地名 → 中性說法（長的先換）
const NEUTRAL = [
  ['閶門最大的布莊，貨走南北', '城裡最大的布莊，貨走南北'], ['閶門市集', '{市集}'], ['閶門外', '城門外'], ['閶門', '城門'],
  ['山塘河兩岸的青樓', '花街兩旁的青樓'], ['山塘河房', '花街'], ['山塘那邊的河房', '花街那邊的樓子'], ['山塘街', '街'], ['山塘', '花街'], ['河房', '樓子'],
  ['寒山寺的鐘聲響起', '寺裡的鐘聲響起'], ['寒山寺的老和尚', '城裡古寺的老和尚'], ['寒山寺', '古寺'], ['玄妙觀', '道觀'],
  ['虎丘塔下', '城外的塔下'], ['去虎丘看燈', '去看燈'], ['虎丘', '城外'], ['太湖上煙波浩渺', '城外的水面上煙波浩渺'], ['太湖拳社', '鐵拳社'], ['太湖', '湖'],
  ['吳縣縣衙', '{官府}'], ['吳中詩社', '詩社'], ['吳中的文人圈子', '城裡的文人圈子'], ['吳門畫派的故鄉。仇英出身漆工，也成了名家', '替人畫像、畫扇面，名氣大了，士紳也來求畫'], ['吳江會館', '同鄉會館'], ['洞庭商幫', '同鄉商幫'],
  ['桃李滿蘇州', '桃李滿城'], ['蘇州人最大的排場', '士紳最大的排場'], ['蘇州絲綢名滿天下', '織布、織綢，養活一家人'], ['蘇繡細如髮絲，名繡一幅抵得上一畝田', '替人繡衣裳、繡被面，手巧的繡娘到處有人請'],
  ['蘇州的船娘也很有名', '撐船載客，也替人運貨'], ['水磨調正在蘇州一帶興起', '跑碼頭、唱堂會，學戲苦，出名難'], ['蘇州的訟師天下聞名。', ''], ['蘇州的首飾，連京城的貴婦都愛', '嫁娶人家都要打一套'], ['蘇州的書坊刻得精，賣得遠', '刻時文、刻小說，考生和閒人都買'], ['萬曆年間蘇州打行橫行', '城裡的打行，有錢就能請'],
  ['從南京回來，你覺得蘇州小了一點', '從外頭回來，你覺得家鄉小了一點'], ['蘇州', '{城}'], ['在運河和湖上載客運貨。', '在河上載客運貨。'],
  ['滄浪社、聽雨詩社', '聽雨詩社、晚香社'], ['天平山腳下', '城外山腳下'], ['花轎抬過了城門', '花轎抬過了大街'], ['常熟', '鄰縣'], ['無錫、常州', '鄰近的州縣'],
  ['無錫的談允賢就是一位女醫', '頭疼腦熱、跌打損傷，都要找你'], ['崑腔戲班', '戲班'], ['聽崑腔', '聽戲'], ['崑腔', '戲'],
  ['一匹宋錦', '一匹上好的錦緞'], ['跑無錫、常州', '跑鄰近的州縣']
];
// 不在運河邊的城：運河、漕船換成一般的河和貨船（2026-12-09 試玩：泉州冒出運河、過閘）
const CANAL = ['beijing', 'tianjin', 'linqing', 'yangzhou', 'suzhou', 'hangzhou', 'ningbo', 'songjiang', 'nanjing'];
const RIVER = ['nanjing', 'yangzhou', 'hankou', 'chongqing', 'nanchang', 'jingdezhen', 'huizhou', 'hangzhou', 'guangzhou', 'guilin', 'chengdu'];
const NOCANAL = [
  ['一艘艘漕船從北邊下來，碼頭上忙成一片', '一艘艘貨船靠了岸，碼頭上忙成一片'], ['夕陽照在運河上', '夕陽照在河面上'], ['在運河上載貨', '在河上載貨'],
  ['往來運河', '往來水陸'], ['運河上一半的船', '河上一半的船'], ['北上的漕船', '北上的船'], ['南下的漕船', '南下的船'], ['跟漕船北上', '跟船出了遠門'],
  ['漕船', '貨船'], ['運河', '河'], ['過閘', '過關卡'], ['閘口', '關卡'], ['閘官', '巡檢']
];
const NORIVER = [['撐船、拉縴、看水路', '撐船、搖櫓、看水路'], ['拉縴', '搖櫓'], ['縴夫', '船工']];
// 茶博士是江南、北方的叫法，別處叫跑堂的、茶房
const NOTEA = [['茶博士', '跑堂的']];
FS.CN_CANAL = CANAL; FS.CN_RIVER = RIVER;
FS.cnMaps = (id, reg) => [].concat(CANAL.includes(id) ? [] : NOCANAL, CANAL.includes(id) || RIVER.includes(id) ? [] : NORIVER, ['jiangnan', 'north'].includes(reg) ? [] : NOTEA);
const BAD = /蘇州|閶門|虎丘|太湖|寒山|姑蘇|山塘|玄妙觀|吳縣|吳中|胥口|滄浪|天平山|洞庭|常熟|無錫|崑腔|仇英/;
function neutral(o, map) {
  if (typeof o === 'string') { let s = o; for (const [a, b] of map) if (s.includes(a)) s = s.split(a).join(b); return s; }
  if (Array.isArray(o)) return o.map(x => neutral(x, map));
  if (o && typeof o === 'object' && typeof o !== 'function') { const r = {}; for (const k in o) r[k] = neutral(o[k], map); return r; }
  return o;
}
const acts = lk => cp(SZ.loc[lk].acts).filter(a => !DROP.includes(a.id));
// 通用的出城路線（各城共用，事件放在 cn_routes 裡）
const ROUTES = {
  village: {id: 'cv_village', n: '城外鄉野', d: '走走田埂、看看村子，也許遇到些什麼', risk: 1, cost: .1, len: 2, go: '你出了城，沿著田埂往鄉下走。', back: ['天黑前，你踩著一腳泥回到了城裡。']},
  hills: {id: 'cv_hills', n: '名山古寺', d: '爬山、進香，在山寺裡住幾天', risk: 1, cost: .2, len: 2, go: '你帶著乾糧上山，山路一層一層往上。', back: ['下山時你覺得心裡清淨了些。']},
  deep: {id: 'cv_deep', n: '深山', d: '跟獵戶進山，有野獸，也有說不清的東西', risk: 3, cost: .1, len: 3, need: {flag: 'hunter_ok'}, hint: '要結識山裡的獵戶', go: '天還沒亮，你跟著獵戶進了山。', back: ['你們扛著獵物下山，獵戶說你是塊好料子。']},
  escort: {id: 'cv_escort', n: '護鏢', d: '替商家押貨，跑一趟鄰省', risk: 3, cost: 0, len: 3, need: {any: [{car: 'guard'}, {myorg: 'biaoju'}]}, hint: '要當護院武師，或有自己的鏢局', go: '鏢車出了城門，你騎馬走在最前頭。', back: ['貨平安送到，酬勞也到手了。'], pay: 1}
};
FS.CN_ROUTES = ROUTES;

FS.cnCity = function (id, c) {
  const map = NEUTRAL.concat(FS.cnMaps(id, c.region), [['{城}', c.n]]);
  const N = o => neutral(cp(o), map);
  // 職業
  const drop = ['weave', 'sea', 'yuegong', 'geji'].filter(x => !(c.keep || []).includes(x)).concat(c.drop || []);
  const car = N(SZ.car).filter(x => !drop.includes(x.id));
  for (const [k, o] of Object.entries(c.carEdit || {})) { const x = car.find(a => a.id === k); if (x) Object.assign(x, typeof o === 'string' ? {d: o} : o); }
  car.push(...(c.carAdd || []));
  const sp = {}; for (const x of car) if (SZ.sp[x.id]) sp[x.id] = N(SZ.sp[x.id]);
  Object.assign(sp, c.sp || {});
  // 出身：沿用蘇州的五個 id（童年行動、家業行動都掛在 id 上），名稱與說明換成本地的
  const cls = N(SZ.cls).map(x => Object.assign(x, (c.cls || {})[x.id] || {}));
  const kid = Object.assign(N(SZ.kid), c.kid || {});
  const clsAct = Object.assign(N(SZ.clsAct), c.clsAct || {});
  // 地點
  const loc = {};
  for (const k in SZ.loc) {
    const L = N(SZ.loc[k]); const o = (c.loc || {})[k] || {};
    L.acts = N(acts(k)).concat(o.add || []);
    if (o.n) L.n = o.n; if (o.d) L.d = o.d;
    loc[k] = L;
  }
  const DEF = {market: '市集', yamen: c.n + '衙門', temple: '城隍廟・古寺', outside: '城外山水', brothel: '花街', dock: '碼頭', teahouse: '茶樓酒肆', school: '私塾書院', garden: '園林雅集'};
  for (const k in DEF) if (loc[k] && !((c.loc || {})[k] || {}).n) loc[k].n = DEF[k];
  const res = N(SZ.res); for (const r of res) { const o = (c.res || {})[r.id]; if (o) Object.assign(r, typeof o === 'string' ? {d: o} : o); }
  const P = FS.places[id] = {
    n: c.n, reg: c.reg, cur: '兩', zodiac: 'cn', ok: true, region: c.region, nat: 'ming', tier: c.tier || 2, light: 1,
    d: c.d, sur: c.sur || SZ.sur.slice(), m: SZ.m.slice(), f: SZ.f.slice(), name: SZ.name,
    look: c.look, foes: c.foes, warWin: c.warWin,
    cls, shop: c.shop || cp(SZ.shop), props: N(SZ.props).map(x => Object.assign(x, (c.props || {})[x.id] || {})),
    loc, kid, clsAct, car, sp,
    orgs: Object.assign(N(SZ.orgs), c.orgs || {}), kidDad: Object.assign(N(SZ.kidDad || {}), c.kidDad || {}),
    voc: Object.assign({城: c.n, 市集: loc.market.n, 官府: loc.yamen.n}, c.voc || {}),
    txt: Object.assign(N(SZ.txt), {gate: '城門外', shopN: loc.market.n}, c.txt || {}),
    locT: Object.assign(N(SZ.locT || {}), c.locT || {}),
    res, staff: Object.assign(N(SZ.staff), c.staff || {}),
    biz: N(SZ.biz).map(x => Object.assign(x, (c.biz || {})[x.id] || {})).filter(x => !(c.bizDrop || []).includes(x.id)),
    spend: N(SZ.spend).map(x => Object.assign(x, (c.spend || {})[x.id] || {})),
    routes: (c.routes || []).concat(['village', 'hills', 'deep', 'escort'].map(k => cp(ROUTES[k]))),
    orgt: N(SZ.orgt), shopPool: cp(SZ.shopPool), pedPool: cp(SZ.pedPool)
  };
  if (c.hist) FS.hist[id] = c.hist;
  const scope = {place: id};
  if (c.cards) FS.cards.push(...c.cards.map(x => Object.assign({}, scope, x)));
  // 防漏：蘇州的地名不能出現在別的城
  const leak = []; (function walk(o, p) { if (typeof o === 'string') { if (BAD.test(o) && !(c.allow || []).some(a => o.includes(a))) leak.push(p + '：' + o.slice(0, 40)); } else if (o && typeof o === 'object') for (const k in o) walk(o[k], p + '.' + k); })(P, id);
  if (leak.length) (FS.LEAK = FS.LEAK || []).push(...leak);
  return P;
};
// 早期手做的三城（北京、泉州、寧波）也是從蘇州複製出來的，沒經過上面的替換。這裡補一次：
// 只換蘇州的地名與運河字詞，各城自己寫的文字不受影響（自己的字本來就不含這些詞）。
FS.cnNeutralize = function (id) {
  const P = FS.places[id]; if (!P) return;
  const map = NEUTRAL.concat(FS.cnMaps(id, P.region)).filter(([a]) => a !== '蘇州' || true);
  const keep = ['moveTo', 'routes', 'name', 'look', 'foes'];
  for (const k in P) if (!keep.includes(k)) P[k] = neutral(P[k], map);
  P.voc = Object.assign({城: P.n}, P.voc || {});
};
['beijing', 'quanzhou', 'ningbo'].forEach(FS.cnNeutralize);
// 工具：讓城市檔寫得短一點
FS.cnG = G;
FS.cnCar = (id, n, r, k, pay, d, req, more) => Object.assign({id, n, r, k, pay, fem: 'ok', d, req: req || {}, hint: Object.entries((req || {}).sk || {}).map(([s, v]) => `${FS.SK[s][0]} ${v}`).join('、')}, more || {});
})();
// 出身的「手藝人家」（佔蘇州機戶的位子）：給名稱、說明、手藝技能、童年的兩件事、家業的一件事
FS.cnCraft = (n, d, o) => ({
  cls: {weaver: {n, d}},
  kid: {weaver: [
    {id: 'k_cr_' + o.k, n: o.kid1 || '學家裡的手藝', d: FS.SK[o.sk][0], at: 'home', sk: {[o.sk]: 6}, fx: {s: 2}, tg: 'work'},
    {id: 'k_cr2_' + o.k, n: o.kid2 || '跟大人去送貨', d: '口才、經商', at: 'market', sk: {talk: 3, trade: 3}}]},
  clsAct: {weaver: [
    {id: 'c_cr_order', n: o.order || '接一筆大活', d: '工藝檢定，做成了收入翻倍', run: 'bigOrder', p: .25},
    {id: 'c_cr_guild', n: o.guild || '去同業的公所', d: '同業的人脈', sk: {trade: 2, talk: 2}, p: .55, at: 'guildhall'},
    {id: 'c_cr_skill', n: o.skill || '琢磨手藝', d: FS.SK[o.sk][0], sk: {[o.sk]: 4, cre: 0}, p: .2}]},
  txt: {bigOrder: o.big || '你帶著家裡人日夜趕工，活準時交了，主顧很滿意。'},
  kidDad: {weaver: [o.sk, o.dad || '爹手把手教你家裡的手藝，說這是吃飯的本事。']}
});
// 不靠水的城：船戶的位子換成車戶、腳夫
FS.cnCarter = (n, d) => ({
  cls: {boat: {n: n || '車戶腳夫之家', d: d || '父親趕著騾車替人運貨，一年到頭在路上'}},
  kid: {boat: [
    {id: 'k_ca_mule', n: '幫大人餵騾子', d: '勞作、野外', at: 'street', sk: {labor: 4, wild: 3}, tg: 'work'},
    {id: 'k_ca_story', n: '在車馬店聽趕腳的講故事', d: '口才、外語', at: 'street', sk: {talk: 3, lang: 2}, fx: {s: -4}}]},
  clsAct: {boat: [
    {id: 'c_ca_haul', n: '趕車替人運貨', d: '穩定的腳錢', sk: {labor: 2, wild: 2}, ...FS.cnG('wil', 'wild', 7, ['一趟貨平平安安送到，腳錢一文不少。', '路上遇到大戶人家搬家，多給了一份賞錢。'], ['騾子半路病了，貨晚了兩天，被扣了腳錢。'], {wa: .3}, {wa: .05}), p: .4},
    {id: 'c_ca_night', n: '替人運說不清的貨', d: '不問貨是什麼，錢多但有風險', tg: 'risk', ...FS.cnG('luk', 'stealth', 9, ['你趁夜把幾口木箱送出了城，什麼也沒問，錢比平常多三倍。'], ['關卡的巡檢掀開了箱子。你挨了一頓板子，騾車也被扣了。'], {wa: 1}, {wa: -.4, h: -8, r: -5}), p: .25},
    {id: 'c_ca_inn', n: '在車馬店和腳夫們喝酒', d: '路上的人脈與消息', sk: {talk: 3}, fx: {s: -5}, p: .55}]},
  kidDad: {boat: ['wild', '爹教你怎麼套車、怎麼看路，說騾子比人老實。']}
});
// 把幾個 patch 合在一起
FS.cnMix = (...ps) => { const o = {}; for (const p of ps) for (const k in p) o[k] = (typeof p[k] === 'object' && !Array.isArray(p[k]) && o[k]) ? Object.assign({}, o[k], p[k]) : p[k]; return o; };
