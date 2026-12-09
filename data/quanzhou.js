// 浮生錄・泉州（閩南）：出身、地點、職業、常駐人物、產業、路線、組織、暗路、牢獄
// 共用層：大明（nat ming）與東南（reg minyue）的事件會自動出現在這裡
(() => {
const G = (a, s, d, ok, no, okfx, nofx, more) => ({run: 'gen', gen: Object.assign({a, s, d, ok, no, okfx, nofx}, more || {})});
const T_ = (t, fx) => ({run: 'gen', gen: {t, fx}});
const cp = o => typeof o === 'function' || o === null || typeof o !== 'object' ? o : Array.isArray(o) ? o.map(cp) : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, cp(v)]));
const SZ = FS.places.suzhou;
const DROP = ['cloth', 'pick', 'con', 'extort', 'usury', 'learnstory', 'spar', 'cheat', 'board', 'bribe', 'frame', 'burgle', 'saltrun', 'fake', 'contact', 'resell'];
const acts = lk => cp(SZ.loc[lk].acts).filter(a => !DROP.includes(a.id));
const pickCar = ids => ids.map(id => cp(SZ.car.find(c => c.id === id))).filter(Boolean);
const edit = (arr, id, o) => { const x = arr.find(a => a.id === id); if (x) Object.assign(x, o); return arr; };
const S_ = () => FS._t.S;
const ta = n => n.g === 'f' ? '她' : '他';
const V = () => { const S = S_(); return S.npcs.find(x => x.id === S.k.vis) || {n: '那人', g: 'm'}; };
const L = d => ({key: 'vis', d});

const car = pickCar(['farm', 'embroid', 'clerk', 'merchant', 'sea', 'exam', 'tutor', 'doctor', 'midwife', 'painter', 'runner', 'advisor', 'boatman', 'inn', 'actor', 'courtesan', 'matchmaker', 'guard', 'thief', 'monk', 'taoist', 'official', 'songshi', 'yaren', 'shuoshu', 'suanming', 'silver', 'printer', 'tailor', 'butcher', 'wuzuo', 'beggar', 'daxing', 'yanxiao', 'zhuangjia', 'bandit']);
edit(car, 'farm', {d: '在山坡上的梯田種稻、種甘蔗。地少人多，種田養不活一家人'});
edit(car, 'merchant', {d: '把德化的瓷、安溪的鐵、漳州的糖運到月港，再賣給要出洋的船'});
edit(car, 'sea', {n: '走私出洋', d: '海禁的時候，下海通番是殺頭的罪；可是閩南人家家都有親戚在海上'});
edit(car, 'boatman', {d: '撐著小船在晉江、九龍江上載人載貨'});
edit(car, 'actor', {n: '梨園戲班', d: '唱泉腔的梨園戲、演《荔鏡記》。戲台搭在廟埕上，一唱就是一整夜'});
edit(car, 'courtesan', {n: '妓館名妓', d: '南門外的妓館裡，往來的是海商、番客和衙門的人'});
edit(car, 'guard', {n: '武館拳師', d: '開館教南拳，也替商家護院、替船隊押貨'});
edit(car, 'taoist', {d: '替人做醮、送王船、驅邪收驚。閩南人家家戶戶離不開'});
car.push(
  {id: 'haishang', n: '海商', r: ['船上的伙長', '船主', '大海商'], k: 'trade', pay: 2.5, fem: 'widow', d: '造一艘大船，裝滿絲綢瓷器，冬天乘北風下南洋，夏天乘南風回來。一趟賺十倍，也可能一趟就沉在海底', req: {sk: {trade: 30, wild: 15}, w: 30}, hint: '經商 30、野外 15、本錢 30'},
  {id: 'taohai', n: '討海人', r: ['船上的小工', '討海人', '船老大'], k: 'wild', pay: .8, fem: 'no', d: '天沒亮就出海捕魚，颱風季節出海的人，有時就回不來了', req: {sk: {wild: 10}}, hint: '野外 10'},
  {id: 'yaogong', n: '窯工', r: ['學徒', '窯工', '窯主'], k: 'craft', pay: 1, fem: 'ok', d: '在德化或漳州的窯裡燒瓷。白瓷賣給番人，番人說那是「中國的白玉」', req: {sk: {craft: 15}}, hint: '工藝 15'},
  {id: 'shuishi', n: '水師兵', r: ['兵丁', '哨官', '把總'], k: 'blade', pay: 1, fem: 'disguise', d: '守浯嶼、金門、銅山的水寨，打倭寇、抓走私，也常常跟走私的人稱兄道弟', req: {sk: {blade: 15, wild: 10}}, hint: '刀劍 15、野外 10'},
  {id: 'fantong', n: '番通事', r: ['學話的', '通事', '大通事'], k: 'lang', pay: 1.5, fem: 'no', d: '會說佛郎機話、呂宋話、暹羅話。番船一來，商人和官府都要找你', req: {sk: {lang: 25}}, hint: '外語 25'},
  {id: 'tongji', n: '童乩', r: ['小童乩', '童乩', '大童乩'], k: 'ritual', pay: .9, fem: 'ok', hidden: 1, d: '神明附身，赤著上身拿刺球打背、替人問事。廟會上最引人注目的人', req: {flag: 'tongji_call', sk: {ritual: 10}}, hint: '要被神明選中'}
);

const sp = {};
for (const k of ['merchant', 'sea', 'doctor', 'midwife', 'painter', 'courtesan', 'thief', 'matchmaker', 'runner', 'taoist', 'songshi', 'daxing', 'yanxiao', 'zhuangjia', 'yaren', 'shuoshu', 'suanming', 'silver', 'printer', 'beggar', 'bandit']) if (SZ.sp[k]) sp[k] = cp(SZ.sp[k]);
Object.assign(sp, {
  haishang: {n: '出洋一趟', d: '經商檢定，賺得多也賠得多', ...G('int', 'trade', 10, ['船從呂宋回來了，艙底壓著一箱箱的番銀。', '你的船在暹羅賣光了瓷器，載回一船蘇木和胡椒。'], ['船在澎湖外遇上颱風，貨丟了一半。', '呂宋的番官加了稅，這一趟白跑了。'], {wa: 5, r: 1}, {wa: -3}, {rk: 1})},
  taohai: {n: '出海捕魚', d: '野外檢定', ...G('wil', 'wild', 8, ['撞上了魚群，網都快拉破了。', '你捕到一條大馬鮫，魚市的人都圍過來看。'], ['颳起了北風，空船回來。'], {wa: .8}, {h: -3}, {rk: 1})},
  yaogong: {n: '燒一窯瓷', d: '工藝檢定', ...G('cre', 'craft', 9, ['這一窯白瓷出窯了，白得像羊脂玉，番商搶著要。'], ['窯溫沒控好，裂了大半窯。'], {wa: 1.5}, {wa: -.3}, {rk: 1})},
  shuishi: {n: '出海巡哨', d: '交手；戰功升得快', run: 'pWar'},
  fantong: {n: '替番商通譯', d: '外語檢定', ...G('int', 'lang', 9, ['你替一個佛郎機人談成了一筆生意，兩邊都給了你謝禮。'], ['你把一個數字翻錯了，兩邊都怪你。'], {wa: 1.5}, {s: 5}, {rk: 1})},
  tongji: {n: '起乩問事', d: '儀式檢定', ...G('wil', 'ritual', 9, ['你在神轎前跳了一夜，說中了失主丟東西的地方。全庄的人都信你。'], ['你跳了一夜，什麼也沒說出來。有人說你是假的。'], {wa: 1, r: 2}, {s: 6, r: -2}, {rk: 1})}
});

const P = FS.places.quanzhou = {
  n: '泉州', reg: '亞洲・大明・福建泉州府', cur: '兩', zodiac: 'cn', ok: true, region: 'minyue', nat: 'ming',
  d: '宋元時的刺桐港，番商雲集的東方第一大港。如今港口淤了、海禁嚴了，閩南人照樣往海上討生活：走私、下南洋、去呂宋換番銀',
  sur: ['陳', '林', '黃', '蔡', '吳', '王', '許', '鄭', '李', '張', '施', '蘇', '洪', '莊', '楊', '曾', '郭', '柯', '劉', '謝', '傅', '顏', '何', '葉', '戴', '趙', '盧', '蕭', '潘', '丁'],
  m: SZ.m.slice(), f: SZ.f.slice(), name: SZ.name,
  look: {skinT: ['曬得黝黑', '膚色偏深', '皮膚白淨', '被海風吹得粗糙']},
  foes: y => y < 1550 ? ['佛郎機的番兵', '走私的海賊'] : y < 1570 ? ['倭寇', '倭寇的頭目', '海賊'] : ['海賊', '紅毛番的水手', '倭寇的殘黨'],
  warWin: ['你們在海上追上了賊船，跳幫砍倒了兩個賊人。把總說要替你請功。', '賊船被你們燒了，海面上全是火。回營時大家喝了一整夜。'],
  cls: [
    {id: 'q_taohai', n: '討海人家', w: 5, wl: 2, life: .85, edu: {m: .1, f: 0}, d: '住在海邊的漁村，男人出海捕魚，女人在岸上補網、曬魚乾'},
    {id: 'q_shan', n: '山區佃農', w: 4, wl: 2, life: .8, edu: {m: .1, f: 0}, d: '在山坡上的梯田種稻種番薯，一年到頭吃不飽'},
    {id: 'q_yao', n: '窯戶之家', w: 3, wl: 6, life: 1, edu: {m: .3, f: .05}, d: '家裡有一座小窯，燒瓷賣給下海的商人'},
    {id: 'q_haishang', n: '海商之家', w: 2, wl: 35, life: 1.4, edu: {m: .8, f: .3}, rep: 8, d: '家裡有船，有親戚在呂宋、暹羅。父親一年有半年在海上'},
    {id: 'q_shishen', n: '士紳之家', w: 1, wl: 220, life: 3, edu: {m: 1, f: .7}, heir: 'h_ink', rep: 22, rent: 3, d: '族裡出過進士，祠堂裡掛滿了匾。私底下，族裡也有人在做海上的生意'}
  ],
  shop: ['herb', 'wine', 'sweet', 'qz_tea', 'book_classic', 'book_math', 'book_med', 'book_law', 'book_war', 'knife', 'sword', 'staff', 'silk', 'abacus', 'needle', 'brush', 'qz_porcelain', 'qz_mazu'],
  props: [
    {id: 'land1', n: '山坡上的梯田', d: '每月收租約 0.4 兩', p: 40, inc: .4},
    {id: 'land2', n: '晉江邊的水田', d: '每月收租約 1.1 兩', p: 110, inc: 1.1},
    {id: 'shop1', n: '城南的店面', d: '每月租金約 2 兩', p: 200, inc: 2},
    {id: 'house', n: '紅磚大厝', d: '燕尾脊、紅磚牆的大宅。名聲 +10，家用開銷減兩成', p: 300, inc: 0, rep: 10}
  ],
  loc: {
    home: {n: '家中', d: '休息、讀書、陪伴家人', acts: acts('home')},
    market: {n: '城南市集', d: '番薯、魚乾、糖、茶、德化瓷、還有偷偷賣的番貨', acts: acts('market').concat([
      {id: 'resell', n: '收瓷器轉賣給海商', d: '經商 20：低買高賣', need: {sk: {trade: 20}}, sk: {trade: 4}, ...G('cha', 'trade', 9, ['你從德化收了一批白瓷，轉手賣給要出洋的船主。'], ['路上顛壞了好幾件，只能壓價。'], {wa: .9}, {wa: -.3}), p: .3}])},
    dock: {n: '後渚港・安平港', d: '泉州的老港淤了，後渚港只剩漁船和小貨船；要出洋的大船，改從南邊的安平港，或是再往南到漳州的月港', acts: [
      {id: 'haul', n: '扛貨打零工', d: '勞作，賺工錢', sk: {labor: 4}, fx: {h: -4, s: 3}, run: 'haul', p: .3},
      {id: 'watch', n: '在碼頭看船', d: '常遇到事', p: .8},
      {id: 'fish', n: '跟漁船出海', d: '勞作、野外', sk: {labor: 2, wild: 3}, ...G('wil', 'wild', 8, ['你捕了一簍黃魚，拿去魚市賣了。'], ['今天沒什麼魚。'], {wa: .3}, {wa: .05}), p: .3},
      {id: 'net', n: '幫漁家補網曬魚', d: '勞作', sk: {labor: 3}, fx: {wa: .2, h: -2}, p: .4},
      {id: 'contact', n: '跟番船的人接頭', d: '外語、經商；有風險', sk: {lang: 2, trade: 2}, heat: 1, p: .5},
      {id: 'dockgang', n: '找碼頭頭人喝茶', d: '碼頭的人脈', need: {flag: 'dock_friend'}, sk: {talk: 3}, fx: {s: -5, wa: -.1}, p: .5}]},
    temple: {n: '開元寺・天后宮', d: '開元寺的雙塔立了三百年；天后宮裡供著媽祖，出海的人都要來拜', acts: acts('temple').concat([
      {id: 'mazu', n: '去天后宮拜媽祖', d: '減壓、運氣', fx: {s: -8}, sk: {faith: 2}, p: .35}])},
    yamen: {n: '泉州府衙', d: '告示、官司、刑場；海防同知管著走私和番船的事', acts: acts('yamen')},
    teahouse: {n: '茶館・廟埕戲棚', d: '泡一壺工夫茶、聽一段南管，廟埕上的梨園戲一唱就是整夜', acts: acts('teahouse').filter(a => ['tea', 'friends', 'opera', 'dice', 'tell', 'rehearse'].includes(a.id)).map(a => a.id === 'opera' ? Object.assign(a, {n: '看梨園戲', d: '音律；泉腔、南管'}) : a)},
    school: {n: '書院・私塾', d: '朱子在這裡講過學。讀書人念的是四書，心裡想的常常是海', acts: acts('school')},
    garden: {n: '士紳宅園', d: '紅磚大厝的庭院裡，士紳們喝茶、唱南管、談海上的生意', need: {any: [{flag: 'garden'}, {cls: ['q_shishen', 'q_haishang']}, {r: 45}]}, acts: acts('garden')},
    outside: {n: '清源山・山村', d: '城北的清源山上有老君岩；再往山裡走，是梯田、茶園和客家人的土樓', acts: acts('outside').map(a => a.id === 'trip' ? Object.assign(a, {n: '上清源山走走'}) : a.id === 'temple_far' ? Object.assign(a, {n: '去城南天后宮燒香', d: '修行、減壓；泉州的天后宮香火最旺，想去湄洲祖廟得走「遠行」'}) : a)}
  },
  kid: Object.assign({_all: cp(SZ.kid._all)}, {
    q_taohai: [
      {id: 'k_net', n: '幫大人補網', d: '勞作、野外', at: 'river', sk: {labor: 4, wild: 2}, fx: {wil: 1}, tg: 'work'},
      {id: 'k_swim', n: '在海邊摸螺', d: '野外、體能', at: 'river', sk: {wild: 3}, fx: {str: 1, s: -6}}],
    q_shan: [
      {id: 'k_field', n: '上山幫忙種番薯', d: '勞作、毅力', at: 'field', sk: {labor: 6}, fx: {wil: 1, s: 2}, tg: 'work'},
      {id: 'k_tea', n: '去茶園採茶', d: '勞作、野外', at: 'field', sk: {labor: 3, wild: 3}}],
    q_yao: [
      {id: 'k_clay', n: '在窯邊揉泥', d: '工藝', at: 'home', sk: {craft: 5}, fx: {s: 2}, tg: 'work'},
      {id: 'k_paint', n: '學在瓷器上畫花', d: '書畫、工藝', at: 'home', sk: {art: 3, craft: 2}}],
    q_haishang: [
      {id: 'k_ship', n: '上船看大人點貨', d: '算學、經商', at: 'river', sk: {math: 3, trade: 4}, tg: 'work'},
      {id: 'k_langs', n: '跟番客學番話', d: '外語', at: 'market', sk: {lang: 5}}],
    q_shishen: cp(SZ.kid.gentry)
  }),
  clsAct: {
    q_taohai: [
      {id: 'c_qt_catch', n: '天沒亮出海', d: '勞作、野外，看天吃飯', sk: {labor: 3, wild: 2}, ...G('wil', 'wild', 8, ['魚群游進了灣裡，你的船裝得快沉了。'], ['颳起了北風，你只好空船回來。'], {wa: .6}, {wa: .05, h: -2}), tg: 'work', p: .35},
      {id: 'c_qt_dry', n: '曬魚乾拿去賣', d: '經商', sk: {trade: 3}, fx: {wa: .2}, p: .3},
      {id: 'c_qt_meet', n: '在宮廟口和討海人聚在一起', d: '人脈；庄裡的大事都在這裡商量', sk: {talk: 3, lead: 2}, fx: {s: -4}, p: .55, at: 'tenantmeet'},
      {id: 'c_qt_borrow', n: '向船東借錢修船', d: '應急，但要還利息', need: {w: [0, 3]}, run: 'borrowGrain', p: .2}],
    q_shan: cp(SZ.clsAct.tenant),
    q_yao: [
      {id: 'c_qy_order', n: '接一筆番商的大訂單', d: '工藝檢定，做成了收入翻倍', run: 'bigOrder', p: .25},
      {id: 'c_qy_mind', n: '顧窯', d: '穩定的小收入', sk: {craft: 2, trade: 2}, run: 'mindShop', p: .4, at: 'shopfront'},
      {id: 'c_qy_guild', n: '和窯戶們聚在一起', d: '同業的人脈', sk: {trade: 2, talk: 2}, p: .55, at: 'guildhall'},
      {id: 'c_qy_new', n: '試燒新的花樣', d: '書畫、工藝', sk: {art: 3, craft: 3}, p: .2}],
    q_haishang: [
      {id: 'c_qh_share', n: '在出洋的船上入一股', d: '經商檢定', ...G('int', 'trade', 10, ['船從呂宋回來了，你那一股賺了三倍。'], ['船沉在了澎湖外的黑水溝。'], {wa: 3}, {wa: -2}), p: .3},
      {id: 'c_qh_mind', n: '在行裡算帳', d: '穩定的小收入', sk: {trade: 2, math: 2}, run: 'mindShop', p: .4, at: 'shopfront'},
      {id: 'c_qh_letter', n: '寫信給呂宋的族親', d: '讀寫、外語、經商', sk: {read: 2, lang: 2, trade: 2}, p: .3},
      {id: 'c_qh_temple', n: '捐錢修天后宮', d: '花 4 兩，名聲', need: {w: 4}, ...T_(['你捐錢替天后宮換了新的屋瓦，廟裡在功德碑上刻了你家的名字。出海的人說，媽祖會保佑你家的船。'], {wa: -4, r: 4}), p: 0}],
    q_shishen: cp(SZ.clsAct.gentry)
  },
  car, sp,
  orgs: {clan: {n: '宗族祠堂', d: '同姓族人互相扶持，也一起械鬥'}, poets: {n: '詩社', d: '士紳的雅集'}, guild: {n: '窯戶公所', d: '同業的互助組織'}, troupe: {n: '梨園戲班', d: '學戲、唱戲、跑廟會'}, smugglers: {n: '海上走私集團', d: '海禁之下的地下網絡'}},
  kidDad: {
    q_taohai: ['wild', '爹帶你出海，教你看雲看浪，認哪裡有魚。'],
    q_shan: ['labor', '爹帶你上山，教你怎麼在石頭縫裡種番薯。'],
    q_yao: ['craft', '爹讓你在窯邊看火，說火候差一點，一窯就廢了。'],
    q_haishang: ['trade', '爹帶你上船點貨，教你怎麼跟番客討價還價。'],
    q_shishen: ['etiq', '爹教你在祠堂裡怎麼行禮、在官府面前怎麼說話。']
  },
  zid: {arrest: 'qz_arrest', wanted: 'qz_wanted', caught: 'qz_caught', bounty: ['qz_bounty_thief', 'qz_bounty_pirate', 'qz_bounty_bandit']},
  voc: {市集: '城南市集', 官府: '泉州府衙', 寺廟: '開元寺', 小吃: ['土筍凍', '麵線糊', '燒肉粽', '牡蠣煎'], 茶: '工夫茶'},
  txt: {hideT: '老和尚把你藏進了開元寺後面的僧房。你剃了頭髮，換上僧衣，每天跟著敲木魚。', tradeOk: ['這一趟貨在安平賣得很好。', '你趕在颱風季之前把貨運到了。'], bigOrder: '你帶著窯工日夜趕工，番商的訂單準時交貨。', borrow: '你向船東借了一筆錢，說好下一季的魚先賣給他。', leaseOk: '你把今年的颱風、旱情一樁樁說清楚，地主終於答應減兩成。', leaseNo: '地主冷笑：「嫌重？多的是人等著種這塊地。」', clothOk: '你把一批貨平安送到，貨款一文不少地收了回來，商行給了你一份辛苦錢。', wantedT: '府衙的海捕文書上畫著你的像。總有一天會有人認出你來。', outlawCar: '海賊', gate: '城門外', gov: '泉州府衙', cops: '捕快', shopN: '城南市集', date: ['你約{n}去海邊看日落，{ta}笑得很開心。', '你送了{n}一包從呂宋帶回來的番糖，{ta}咬了一口，臉有點紅。', '元宵節的晚上，你們在開元寺前的燈海裡走散又找到了彼此。'], wed: '婚事談成了。花轎抬進了紅磚大厝，你和{n}成了親。', meet: ['你在廟會上和{n}撞了個滿懷，{ta}手裡的香掉了一地。你們蹲下來一起撿，相視一笑。', '下起西北雨，你和{n}擠在同一個騎樓下躲雨，聊著聊著，雨停了也沒人想走。', '元宵節，{n}在樓上拋下一條手帕，正好落在你腳邊。', '你在戲棚下看《荔鏡記》，旁邊的{n}看得哭了，你遞了一條手帕過去。', '你在碼頭上替{n}撿起掉進水裡的籃子，{ta}說要請你喝一杯茶答謝。']},
  locT: Object.assign(cp(SZ.locT || {}), {
    pray: ['香煙繚繞，你在佛前站了很久。', '開元寺的雙塔在夕陽裡投下長長的影子。', '你在天后宮拜了媽祖，求出海的家人平安。', '你點了三炷香，心裡靜了不少。'],
    news: ['市集上人聲鼎沸，你聽了一肚子的消息。', '有人說漳州月港又有船從呂宋回來了，帶了一船番銀。', '有人說海上又有賊船出沒，大家都壓低了聲音。'],
    watch: ['碼頭上停滿了雙桅的大船，船頭畫著一雙大眼睛。', '漁婦們在岸邊補網，一邊補一邊唱著你聽不懂的歌。', '一艘從呂宋回來的船在卸貨，箱子裡叮叮噹噹全是銀元。', '夕陽照在海上，遠處的帆一片一片地回來。'],
    trip: ['你爬上清源山，老君岩的石像笑瞇瞇地看著遠方的海。', '山裡的茶園一層一層，採茶的姑娘在唱歌。', '你走過洛陽橋，橋下是滾滾的潮水。', '你在山裡看見一座圓形的土樓，像一個巨大的碗扣在地上。']
  })
};

/* ---------- 常駐人物 ---------- */
P.res = [
  {id: 'broker', at: 'market', rel: '牙人', g: 'm', age: [35, 60], d: '城南市集的牙人，替人買賣房子、介紹工人', meet: '{n}蹲在騎樓下泡茶，一看見你就招手：「來，喝一杯。要找人，還是找厝？」', un: [{lv: 10, flag: 'broker_ok', hint: '能雇人、盤產業', t: '{n}說：「以後要雇人、盤店，來找我。」（到「產業」可以雇人、開業）'}]},
  {id: 'cloth', at: 'market', rel: '瓷器行老闆', g: 'm', age: [35, 60], d: '城裡最大的瓷器行，德化的白瓷、漳州的青花都經他的手賣上船', meet: '{n}拿起一只白瓷杯對著光看，見你也懂得看，話就多了起來。', un: [{lv: 40, flag: 'cloth_ok', hint: '替瓷器行跑貨', t: '{n}說：「我缺個信得過的人替我送貨去月港，你要不要試試？」（市集多了「替瓷器行跑貨」）'}]},
  {id: 'pawn', at: 'market', rel: '當鋪頭家', g: 'any', age: [40, 65], d: '當鋪的頭家，番銀、番貨、來路不明的東西都收', meet: '{n}坐在高高的櫃台後面，一邊撥算盤一邊打量你腰上的東西。', un: [{lv: 30, flag: 'fence_ok', hint: '來路不明的東西也收', t: '{n}壓低聲音：「有些東西，別處不收，拿到我這兒來。」（暗路的收穫增加兩成）'}]},
  {id: 'porter', at: 'dock', rel: '碼頭頭人', g: 'm', age: [28, 50], d: '安平碼頭的搬運工都聽他的', hard: 1, meet: '{n}光著上身坐在貨箱上，一身的刺青。你遞上一壺酒，{ta}咧嘴笑了。', un: [{lv: 25, flag: 'dock_friend', hint: '碼頭的人脈', t: '{n}拍拍你的肩：「碼頭的兄弟都認得你了。」'}, {lv: 45, flag: 'underworld', hint: '道上的門路', t: '{n}帶你去見了幾個「海上的朋友」。從今以後，閩南的暗路你也走得通了。'}]},
  {id: 'boatboss', at: 'dock', rel: '船主', g: 'm', age: [35, 60], d: '有兩艘大船的船主，一艘跑呂宋，一艘「跑別的地方」', meet: '{n}在船艙裡點貨，見你來，把帳本合上了。', un: [{lv: 45, flag: 'salt_contact', hint: '見不得光的買賣', t: '{n}關上艙門：「去日本的船，官府不准，可是利錢最大。有興趣嗎？」（碼頭多了「跑日本的私貨」）'}]},
  {id: 'teller', at: 'teahouse', rel: '講古仙', g: 'm', age: [40, 70], d: '在茶館裡講古講了三十年的老先生', meet: '{n}剛講完一段，端起茶杯喝了一口。你說了幾句聽後的感想，{ta}瞇起眼睛看你。', un: [{lv: 35, flag: 'teller_ok', hint: '教你講古', t: '{n}說：「你的嘴皮子不錯。想學，我教你。」（茶館多了「跟講古仙學藝」）'}]},
  {id: 'teamadam', at: 'teahouse', rel: '茶館老闆娘', g: 'f', age: [28, 50], d: '城南茶館的老闆娘，泉州什麼人她都認得', meet: '{n}一邊沖茶一邊招呼客人，眼睛把你從頭到腳看了一遍：「生面孔啊。」', un: [{lv: 40, flag: 'brothel_intro', hint: '引薦你去南門外', t: '{n}笑著說：「南門外那邊，我替你遞個話。」（「外出」多了南門外的妓館）'}]},
  {id: 'banker', at: 'teahouse', rel: '賭場頭家', g: 'any', age: [30, 55], d: '茶館後頭那間賭場的主人', hard: 1, meet: '賭場裡吆五喝六。{n}坐在最裡頭，手裡把玩著兩顆骰子。等你輸了三把，{ta}才開口：「手氣不好，還是沒門道？」', un: [{lv: 35, flag: 'gamble_in', hint: '賭場的門道', t: '{n}教了你幾手不能外傳的功夫。（暗路多了「出千」「放重利」）'}]},
  {id: 'clerk', at: 'yamen', rel: '書辦', g: 'm', age: [30, 60], d: '府衙裡管文書的書辦，海防的事他最清楚', meet: '{n}坐在一堆文書後頭，頭也不抬：「什麼事？」你遞上一包茶葉，{ta}這才抬起眼來。', un: [{lv: 40, flag: 'yamen_known', hint: '官府的門路', t: '{n}說：「以後衙門裡有什麼事，先來問我。」（官府注意消退得更快，也能找他打點）'}]},
  {id: 'catcher', at: 'yamen', rel: '捕頭', g: 'm', age: [30, 55], d: '府衙抓人、巡夜的捕頭', hard: 1, meet: '{n}腰裡插著鐵尺，正在罵一個辦事不力的手下。罵完了才轉頭看你：「找我？」', un: [{lv: 30, flag: 'bounty_ok', hint: '有懸賞先告訴你', t: '{n}說：「有懸賞的差事，我先叫人告訴你。」（府衙多了「看懸賞告示」）'}]},
  {id: 'abbot', at: 'temple', rel: '老和尚', g: 'm', age: [50, 80], d: '開元寺的老和尚，見過三代的海商來寺裡還願', meet: '{n}在東塔下掃落葉，見了你，合十微笑，好像早就認得你。', un: [{lv: 40, flag: 'temple_refuge', hint: '落難時的去處', t: '{n}說：「哪天走投無路，寺裡永遠有你一間僧房。」'}]},
  {id: 'teacher', at: 'school', rel: '書院山長', g: 'm', age: [45, 75], d: '書院的山長，學問好，脾氣也硬', meet: '{n}讓你背了一段《大學》，聽完不置可否，只說：「讀書要讀出自己的道理。」', un: [{lv: 35, flag: 'teacher_ok', hint: '替你點破瓶頸', t: '{n}說：「以後學問上卡住了，就來問我。」（拜訪他時，常能幫你突破瓶頸）'}]},
  {id: 'hanlin', at: 'garden', rel: '致仕的老進士', g: 'm', age: [55, 80], d: '在外地做了半輩子官，回鄉養老的老進士，族裡的大事都要問他', meet: '{n}在大厝的天井裡泡茶，見你站在門口，招手讓你坐下。', un: [{lv: 50, flag: 'hanlin_rec', hint: '替你寫薦書', t: '{n}說：「你若想謀個差事，我替你寫封薦書。」（求職時名聲要求降低）'}]},
  {id: 'hunter', at: 'outside', rel: '山裡的獵人', g: 'm', age: [30, 60], d: '在戴雲山裡打獵、採藥的老獵人', meet: '{n}背著一頭山豬從山上下來，看了你一眼：「迷路了？」', un: [{lv: 35, flag: 'hunter_ok', hint: '帶你進深山', t: '{n}說：「下次進山，我帶你去。」（遠行多了「戴雲山深處」）'}]},
  {id: 'madam', at: 'brothel', rel: '妓館老鴇', g: 'f', age: [35, 55], d: '南門外最大的一家，番客和海商都是常客', meet: '{n}倚在門邊，打量著你：「第一次來？別緊張。」', un: [{lv: 35, flag: 'madam_ok', hint: '能在這裡討生活', t: '{n}說：「你要是願意，這裡有你的位置。」（可以走名妓這條路）'}]}
];

P.staff = {
  '夥計': {wage: .4, g: 'm', age: [14, 40], d: '顧店、跑腿、招呼客人'},
  '水手': {wage: .5, g: 'm', age: [16, 45], d: '跑船的好手'},
  '窯工': {wage: .45, g: 'any', age: [14, 45], d: '燒窯的力氣活和手藝活'},
  '廚子': {wage: .5, g: 'any', age: [20, 55], d: '飯館、客棧少不了'},
  '帳房': {role: 'acct', wage: .7, g: 'm', age: [25, 60], d: '管帳。產業收入多一成五'},
  '管家': {role: 'mgr', wage: .9, g: 'm', age: [28, 60], d: '替你看著所有產業。收入多一成，但忠心低時會中飽私囊'},
  '護院': {role: 'guard', wage: .6, g: 'm', age: [20, 45], d: '武館出身，防賊防海賊；交手時替你擋一下（氣力 +1）'},
  '打手': {role: 'thug', wage: .5, g: 'm', age: [18, 40], d: '賭場和道上的生意要用；交手時幫你一把'},
  '伙長': {wage: .9, g: 'm', age: [25, 60], d: '船上看羅盤、認水路的人。出洋少不了'},
  '丫頭': {role: 'maid', wage: .25, g: 'f', age: [12, 25], d: '料理家務，每月減一點壓力'},
  '小廝': {role: 'maid', wage: .25, g: 'm', age: [12, 25], d: '跑腿打雜，每月減一點壓力'}
};

P.biz = [
  {id: 'qb_snack', n: '麵線糊攤', d: '早上一碗麵線糊、一根油條，碼頭工人最愛', p: 40, inc: 1.5, st: {'夥計': 1}},
  {id: 'qb_tea', n: '茶館', d: '泡工夫茶、唱南管，閒人整天坐著不走', p: 70, inc: 2.4, st: {'夥計': 1}},
  {id: 'qb_kiln', n: '瓷窯', d: '燒白瓷、青花，賣給出洋的商人', p: 100, inc: 3.4, st: {'窯工': 2}},
  {id: 'qb_fishboat', n: '漁船', d: '一艘漁船，雇幾個討海人出海', p: 80, inc: 2.6, st: {'水手': 2}},
  {id: 'qb_sugar', n: '糖廍', d: '把甘蔗榨成糖，裝簍賣給海商', p: 120, inc: 3.6, st: {'窯工': 1, '夥計': 1}},
  {id: 'qb_inn', n: '客棧', d: '安平港邊的客棧，等船出洋的人都住這裡', p: 180, inc: 4.5, st: {'夥計': 2, '廚子': 1}},
  {id: 'qb_junk', n: '出洋大船', d: '一艘雙桅大船，冬天下呂宋，夏天回來。賺得多，也可能一趟就沒了', p: 320, inc: 8, st: {'伙長': 1, '水手': 2}, need: {y: 1567, sk: {trade: 30}}, hint: '1567 年開海後；經商 30', heat: 2},
  {id: 'qb_casino', n: '賭場', d: '來錢快，惹的麻煩也多', p: 150, inc: 5.6, st: {'打手': 2, '夥計': 1}, need: {flag: 'underworld'}, hint: '要有道上的門路', heat: 10},
  {id: 'qb_hang', n: '洋行', d: '專做出洋的生意，收貨、放貸、替船主周轉', p: 450, inc: 10, st: {'帳房': 1, '護院': 1, '夥計': 1}, need: {sk: {trade: 40}}, hint: '經商 40'}
];

P.spend = [
  {id: 'feast', n: '大宴賓客', d: '擺流水席、請戲班，招待族親和頭面人物', p: 25, out: {t: '流水席從中午擺到深夜，還請了梨園戲班唱了一整晚。席間有人來敬酒，說了很多好聽的話。', fx: {r: 4, s: -8}, npc: {g: 'any', age: [25, 60], rel: '朋友', love: 35}}},
  {id: 'mazu', n: '捐建媽祖廟', d: '替海邊的庄頭蓋一座媽祖廟', p: 120, once: 1, out: {t: '媽祖廟落成那天，全庄的人都來了，鑼鼓響了三天三夜。出海的人說，你家的船以後不怕風浪了。', fx: {r: 12}}, run: 'renown5'},
  {id: 'bridge', n: '捐修石橋', d: '泉州人最重修橋鋪路，橋頭會立碑刻你的名字', p: 150, once: 1, out: {t: '石橋修好了，橋頭立了一塊碑，刻著你的名字。路過的人都說你積了大德。', fx: {r: 12}}, run: 'renown5'},
  {id: 'ancestral', n: '重修祖厝', d: '把族裡的祠堂修得氣派', p: 200, once: 1, out: {t: '祠堂修好了，燕尾脊高高翹起，門口立了兩根旗桿。族裡的人見了你都恭恭敬敬。', fx: {r: 10}}, run: 'renown3'},
  {id: 'dacuo', n: '起一座大厝', d: '紅磚、燕尾脊、五開間。閩南人最大的排場', p: 450, once: 1, need: {r: 20}, hint: '名聲 20', out: {t: '大厝蓋好了。紅磚牆在太陽底下紅得發亮，屋脊上的燕尾翹得老高。全庄的人都來看。', fx: {r: 15, s: -15}}, run: 'garden'}
];

/* ---------- 遠行路線 ---------- */
P.routes = [
  {id: 'q_village', n: '晉江沿海漁村', d: '海邊的漁村、鹽田和衛所城', risk: 1, cost: .1, len: 2, go: '你沿著海邊往南走，看見一片一片的鹽田在太陽底下發亮。', back: ['走了幾天，你回到了泉州。']},
  {id: 'q_yuegang', n: '漳州・月港', d: '九龍江口的月港，出洋的大船、番銀、番貨和各路人馬', risk: 1, cost: .3, len: 2, go: '你往南走了兩天，看見九龍江口密密麻麻的桅杆。', back: ['你帶著一包番糖回了泉州。']},
  {id: 'q_tulou', n: '漳州山區・土樓', d: '山裡的客家人和閩南人住在圓形、方形的土樓裡，一座樓住一整個家族', risk: 2, cost: .2, len: 3, go: '你往西走進了山裡，山路彎彎曲曲，遠處的山坳裡有一座圓圓的土樓。', back: ['你走出山，海的味道又撲面而來。']},
  {id: 'q_meizhou', n: '莆田・湄洲', d: '媽祖的故鄉，湄洲島上的祖廟', risk: 1, cost: .3, len: 2, go: '你往北走到莆田，搭小船渡海到了湄洲島。', back: ['你帶著一張媽祖的平安符回了泉州。']},
  {id: 'q_fuzhou', n: '福州', d: '省城，三坊七巷、閩江口和福州話', risk: 1, cost: .4, len: 2, go: '你往北走了四天，到了福州。這裡的人說話，你一半聽不懂。', back: ['你回到泉州，覺得還是家鄉話好聽。']},
  {id: 'q_penghu', n: '澎湖・東番', d: '黑水溝的那一邊，澎湖的漁民、東番的鹿皮和不受官府管的人', risk: 2, cost: .5, len: 3, go: '你上了一艘漁船，穿過黑水溝，浪大得讓你吐了一整天。', back: ['你回到泉州時，腳踩在地上還覺得在晃。']},
  {id: 'q_luzon', n: '下呂宋', d: '冬天乘北風南下馬尼拉，用絲綢瓷器換番人的白銀', risk: 2, cost: 1.5, len: 3, need: {y: 1571}, hint: '1571 年西班牙人佔據馬尼拉之後', go: '你南下漳州，在月港上了一艘出洋的大船，乘著北風走了十幾天，看見了呂宋的海岸。', back: ['你乘著南風回到月港，背囊裡多了幾枚番銀。']},
  {id: 'q_deep', n: '戴雲山深處', d: '跟著老獵人進山，有山豬、有雲豹，也有山魈', risk: 3, cost: .1, len: 3, need: {flag: 'hunter_ok'}, hint: '要結識山裡的獵人', go: '天還沒亮，你跟著老獵人進了山。', back: ['你們下山時，老獵人說你是塊好料子。']},
  {id: 'q_escort', n: '押船', d: '替海商押船、護送番銀', risk: 3, cost: 0, len: 3, need: {any: [{car: 'guard'}, {car: 'shuishi'}, {car: 'haishang'}, {myorg: 'q_chuanbang'}]}, hint: '要當拳師、水師兵、海商，或有自己的船幫', go: '你們押著船出了港。', back: ['貨平安送到，酬勞也到手了。'], pay: 1}
];

const R = (at, a) => a.map(c => Object.assign({at: 'r_' + at, cd: c.cd ?? 2, place: 'quanzhou'}, c));
FS.cards.push(...R('q_village', [
  {id: 'qr_v_salt', t: '鹽田裡，鹽工們光著腳把海水引進格子裡，太陽一曬，就結出白花花的鹽。一個鹽工說，官鹽的價錢是私鹽的三倍。', fx: {s: -3}, sk: {labor: 1}},
  {id: 'qr_v_weisuo', t: '你經過一座衛所城，城牆塌了一大半，守城的軍戶說，一半的人都跑去海上討生活了。', fx: {s: 2}},
  {id: 'qr_v_wokou', when: {y: 1550, y2: 1565}, t: '漁村被倭寇燒過，到處是焦黑的屋子。一個老婦人坐在廢墟前，說她的兩個兒子都被擄走了。', ch: [
    {l: '分她一點糧食', tg: 'give', t: '她接過糧食，什麼也沒說。', fx: {wa: -.1, s: 6}},
    {l: '問她倭寇往哪裡去了', t: '她指了指海。', fx: {s: 5}}]},
  {id: 'qr_v_wangchuan', cd: 8, t: '漁村在送王船：一艘紙紮的大船裝滿了供品，在海邊點火燒掉，說是把瘟神送走。全庄的人都在海邊跪拜。', fx: {s: -6}, sk: {ritual: 1}}
]), ...R('q_yuegang', [
  {id: 'qr_y_silver', when: {y: 1571}, t: '一艘從呂宋回來的大船在卸貨，箱子打開，裡面是一枚一枚的番銀，上面印著一個戴王冠的番人。碼頭上的人都看呆了。', ch: [
    {l: '用貨跟船員換幾枚', need: {w: 2}, chk: {a: 'cha', s: 'trade', d: 9}, ok: {t: '你換到了幾枚番銀，回泉州賣了好價錢。', fx: {wa: 1.5}}, no: {t: '船員坑了你一把。', fx: {wa: -.5}}},
    {l: '只看看', t: '你摸了摸那枚番銀，涼涼的。'}]},
  {id: 'qr_y_tax', when: {y: 1567}, t: '月港的督餉館前排著長長的隊，出洋的船要先繳引稅、水餉、陸餉，才能拿到船引。一個船主抱怨，稅比貨還貴。', fx: {s: 2}, sk: {trade: 1}},
  {id: 'qr_y_smuggle', when: {y2: 1566}, t: '海禁還沒開，可是月港的海灣裡停滿了要出洋的船。一個船主說，官府的人收了錢，晚上就看不見了。', ch: [
    {l: '上船跑一趟', tg: 'risk', chk: {a: 'luk', s: 'wild', d: 10}, ok: {t: '你跟著船去了一趟暹羅，回來分到了一大筆錢。', fx: {wa: 4}, heat: 3}, no: {t: '船被水師截住了，你跳海逃回來，什麼都沒了。', fx: {h: -10}, heat: 5}},
    {l: '不去', t: '你看著那艘船在夜裡悄悄出了港。'}]},
  {id: 'qr_y_fanke', t: '一個從呂宋回來的番客在碼頭上講他的見聞：番人信天主，番人的城有石頭牆，番人的銀子多得用不完。', fx: {s: -4}, sk: {lang: 1}}
]), ...R('q_tulou', [
  {id: 'qr_t_tulou', t: '你在一座圓形土樓裡借宿。土樓有四層，一圈一圈都是房間，住了好幾百人，全是同一個姓。樓主說，土樓的牆比城牆還厚，山賊攻不進來。', fx: {s: -6}},
  {id: 'qr_t_feud', t: '兩座土樓的人為了一條水圳打起來了，拿著鋤頭和鳥銃對峙。', ch: [
    {l: '去勸架', chk: {a: 'cha', s: 'talk', d: 11}, ok: {t: '你說動了兩邊的族長，約好輪流放水。兩邊都留你吃了一頓飯。', fx: {r: 4}}, no: {t: '你被一塊石頭砸中了頭。', fx: {h: -8}}},
    {l: '趕緊離開', t: '你走了很遠，還聽見銃聲。'}]},
  {id: 'qr_t_tea', t: '山裡的茶農請你喝新茶，茶湯金黃，香得讓你閉上了眼睛。', ch: [
    {l: '買一批帶回去', need: {w: 2}, chk: {a: 'int', s: 'trade', d: 8}, ok: {t: '茶在泉州賣得很好。', fx: {wa: 1.5}}, no: {t: '路上受了潮，香味淡了一半。', fx: {wa: -.3}}},
    {l: '只喝一杯', t: '你喝了一杯又一杯。', fx: {s: -6}}]},
  {id: 'qr_t_bandit', t: '山路上，幾個拿刀的人攔住了你，說他們是被官府逼上山的。', ch: [
    {l: '動手', fight: {n: '山賊', hp: 3, atk: 9, win: {t: '山賊被你打跑了。', fx: {r: 2}}, lose: {t: '你被搶了。', fx: {w: -.3, h: -8}}}},
    {l: '交錢', t: '他們拿了錢，還給你指了一條近路。', fx: {w: -.2}}]}
]), ...R('q_meizhou', [
  {id: 'qr_m_mazu', t: '湄洲祖廟裡香客擠得水洩不通。一個老漁夫說，他年輕時在海上遇到大風，看見桅杆頂上亮起一盞紅燈，風就停了。那是媽祖。', fx: {s: -10}, sk: {faith: 2}},
  {id: 'qr_m_birthday', when: {m: [2, 2]}, cd: 3, t: '三月廿三，媽祖生日。湄洲島上鑼鼓喧天，各地來的進香團抬著神轎在島上遶境。', fx: {s: -10}},
  {id: 'qr_m_storm', t: '回程時起了風浪，小船在海上晃得厲害。船上的人都跪下來念媽祖的名號。', ch: [
    {l: '跟著念', t: '過了一會兒，風浪真的小了。', fx: {s: 3}, sk: {faith: 1}},
    {l: '幫船夫掌舵', chk: {a: 'str', s: 'wild', d: 9}, ok: {t: '你們穩住了船。', sk: {wild: 2}}, no: {t: '一個浪打過來，你差點掉下海。', fx: {h: -6}}}]}
]), ...R('q_fuzhou', [
  {id: 'qr_f_exam', t: '福州的貢院前擠滿了來考鄉試的秀才，有的帶著書童，有的背著鋪蓋。一個老秀才說，他考了十次。', fx: {s: 2}},
  {id: 'qr_f_fuzhou', t: '福州人說話你聽不懂，福州人吃的魚丸你倒是愛吃。', fx: {s: -4}},
  {id: 'qr_f_sweet_potato', when: {y: 1594}, t: '福州的田裡種滿了一種從呂宋傳來的番薯，說是一個姓陳的商人藏在纜繩裡偷偷帶回來的。荒年的時候，番薯救了很多人的命。', ch: [
    {l: '帶一些藤苗回去種', t: '你回泉州種了一塊地，番薯長得很好。', it: 'qz_yam', sk: {labor: 1}},
    {l: '嘗一個', t: '烤番薯又甜又香。', fx: {s: -4}}]}
]), ...R('q_penghu', [
  {id: 'qr_p_fish', t: '澎湖的漁民說，這裡的魚多得撈不完，可是風也大得要命，冬天的北風能把人吹進海裡。', fx: {s: -3}, sk: {wild: 1}},
  {id: 'qr_p_deer', t: '你在東番的海邊遇到一群番社的人，他們用鹿皮換你的鐵鍋和布。', ch: [
    {l: '跟他們換', chk: {a: 'cha', s: 'trade', d: 9}, ok: {t: '你換到了一大捆鹿皮，回去賣給要去日本的船。', fx: {wa: 2}}, no: {t: '你們語言不通，比手畫腳了半天，最後不歡而散。'}},
    {l: '只看看', t: '他們身上刺著花紋，手裡拿著長長的弓。'}]},
  {id: 'qr_p_dutch', when: {y: 1604, y2: 1604}, t: '澎湖的海灣裡停著三艘紅毛番的大船，船身比月港最大的船還大一倍。漁民說，他們要跟大明做生意，官府不准。', ch: [
    {l: '划船過去看看', tg: 'risk', chk: {a: 'cha', s: 'lang', d: 10}, ok: {t: '紅毛番請你上船喝了一杯酒，問你福建的事。他們給了你一面小鏡子。', it: 'q_glass'}, no: {t: '他們用鳥銃指著你，你趕緊划走了。', fx: {s: 6}}},
    {l: '回去報官', t: '後來聽說，一個姓沈的把總帶著兵船去了澎湖，把紅毛番勸走了。', fx: {r: 1}}]},
  {id: 'qr_p_pirate', t: '黑水溝上，一艘沒有旗的船朝你們追了過來。', ch: [
    {l: '拿起刀', fight: {n: '海賊', hp: 4, atk: 10, noTalk: 1, win: {t: '海賊被打退了。船主給了你一份重賞。', fx: {wa: 2, r: 4}}, lose: {t: '貨被搶了一半，你也受了傷。', fx: {h: -12}}}},
    {l: '躲進艙底', chk: {a: 'luk', d: 9}, ok: {t: '海賊搜了一陣，沒有找到你。', fx: {s: 8}}, no: {t: '你被搜出來，被搶光了。', fx: {w: -.3, s: 10}}}]}
]), ...R('q_luzon', [
  {id: 'qr_l_parian', t: '馬尼拉城外有一片華人住的地方，番人叫它「澗內」。裡面有裁縫、鞋匠、麵包師、藥鋪，全是閩南人，說的全是閩南話。', fx: {s: -6}, sk: {lang: 1}},
  {id: 'qr_l_trade', t: '大帆船從新大陸運來了白銀，番人用銀子買你帶來的絲綢和瓷器，價錢是泉州的三倍。', ch: [
    {l: '把貨全賣了', need: {w: 5}, chk: {a: 'cha', s: 'trade', d: 9}, ok: {t: '你換到了一大袋番銀。', fx: {wa: 6}, sk: {trade: 2}}, no: {t: '番人壓價，你只賺了一點。', fx: {wa: 1}}},
    {l: '留一些等更好的價錢', t: '你等了一個月，價錢沒漲。', fx: {wa: .5}}]},
  {id: 'qr_l_church', t: '一個番人的僧侶要你受洗入教，說受了洗就能在馬尼拉住下來、做生意、娶番女。', ch: [
    {l: '受洗', t: '你受了洗，多了一個番名。生意果然好做了些。', fx: {wa: 1}, sk: {lang: 2}},
    {l: '婉拒', t: '僧侶搖搖頭走了。'}]},
  {id: 'qr_l_1603', when: {y: 1603, y2: 1603}, t: '馬尼拉的空氣不對了。番人在城牆上架起了大砲，說華人要造反。澗內的華人人心惶惶，有人在偷偷磨刀。', ch: [
    {l: '搭最早的船回家', chk: {a: 'luk', d: 9}, ok: {t: '你搭上了最後一艘回月港的船。後來聽說，澗內的兩萬多人幾乎全死了。', fx: {s: 15, wil: 2}}, no: {t: '船走了，你被困在城外的山裡，躲了一個月才逃回來。', fx: {h: -15, s: 20}}},
    {l: '留下來保護同鄉', tg: 'brave', fight: {n: '番兵', hp: 5, atk: 12, noTalk: 1, win: {t: '你帶著幾個同鄉殺出了重圍，逃上了一艘漁船。', fx: {r: 8, s: 15}}, lose: {t: '你受了重傷，被同鄉抬上了船。', fx: {h: -30, s: 20}}}}]}
]), ...R('q_deep', [
  {id: 'qr_d_boar', t: '老獵人指著泥地上的腳印：「山豬，很大的一頭。」', ch: [
    {l: '一起追', fight: {n: '山豬', hp: 4, atk: 10, noTalk: 1, win: {t: '你們扛著山豬下山，庄裡辦了一場盛宴。', fx: {wa: 1.5, r: 3}, sk: {wild: 3}}, lose: {t: '山豬的獠牙劃破了你的腿。', fx: {h: -15}}}},
    {l: '讓老獵人去', t: '老獵人一個人扛著山豬回來了，分了你一條腿。', sk: {wild: 1}}]},
  {id: 'qr_d_herbs', t: '老獵人教你認山裡的草藥：哪種能止血、哪種能退燒、哪種被蛇咬了要嚼。', sk: {med: 3, wild: 2}},
  {id: 'qr_d_shanxiao', t: '深夜，你聽見林子裡有人在笑，聲音又尖又細。老獵人說：「是山魈。別出聲。」', ch: [
    {l: '聽老獵人的', t: '笑聲響了一夜，天亮才停。', fx: {s: 6}},
    {l: '提著火把去看', tg: 'risk', chk: {a: 'wil', s: 'faith', d: 11}, ok: {t: '你看見一個矮小的黑影，一隻腳，跳著跑進了林子。地上留下了一串奇怪的腳印。', fx: {s: 4}, sk: {wild: 2}}, no: {t: '你迷了路，天亮才找到老獵人。', fx: {h: -6, s: 10}}}]}
]), ...R('q_escort', [
  {id: 'qr_e_pirate', t: '船在海上被兩艘海賊船夾住了。', ch: [
    {l: '指揮迎戰', fight: {n: '海賊頭目', hp: 5, atk: 11, noTalk: 1, win: {t: '你們打退了海賊，船上的貨一件不少。', fx: {wa: 3, r: 5}}, lose: {t: '貨被搶了一半。', fx: {h: -12}}}},
    {l: '開砲嚇他們', chk: {a: 'int', s: 'wild', d: 10}, ok: {t: '砲聲一響，海賊船掉頭跑了。', fx: {wa: 2, r: 3}}, no: {t: '砲啞了，只好拚命。', fx: {h: -8}}}]},
  {id: 'qr_e_silver', t: '你們押送一船番銀回月港。船上的水手看著那些銀箱，眼睛都紅了。', ch: [
    {l: '日夜守著銀箱', chk: {a: 'wil', d: 9}, ok: {t: '銀子一枚不少地送到了。船主多給了你一份賞錢。', fx: {wa: 2}}, no: {t: '你打了個盹，醒來少了一箱。', fx: {s: 8}}},
    {l: '先給水手們發點賞錢', t: '水手們安分了，銀子平安送到。', fx: {wa: .5}}]}
]));

/* ---------- 暗路 ---------- */
const add = (lk, ...a) => P.loc[lk].acts.push(...a);
const crime = o => Object.assign({run: 'crime', tg: o.tg || 'lie', p: .15}, o);
add('market',
  {id: 'cloth', n: '替瓷器行跑貨', d: '瓷器行老闆託付的生意', need: {flag: 'cloth_ok'}, run: 'clothRun', p: .2},
  crime({id: 'pick', n: '扒竊（暗）', d: '在廟會和市集的人群裡摸錢袋', need: {sk: {stealth: 10}}, crime: {a: 'wil', s: 'stealth', d: 8, g: [.3, 1.2], heat: 3, inf: 2, fence: 1, ok: ['你從一個胖頭家的腰間摸走了錢袋，轉身就消失在騎樓下。', '迎神遶境人擠人，你得手了兩回。'], no: ['你的手剛伸出去，就被一把抓住了。'], nofx: {h: -6, s: 6, r: -3}, arrest: .2}}),
  crime({id: 'con', n: '設局行騙（暗）', d: '假番銀、假瓷器、假船引', need: {sk: {guile: 10}}, crime: {a: 'cha', s: 'guile', d: 9, g: [1, 3.5], heat: 4, inf: 3, ok: ['你把一疊假船引賣給了一個外地來的商人。', '你把幾枚灌了鉛的番銀混進了一筆大買賣裡。'], no: ['那人比你還精，當場拆穿了你的把戲。'], nofx: {s: 6, r: -5}, arrest: .3}}),
  crime({id: 'extort', n: '收保護費（暗）', d: '帶著人去店家「收保護費」', need: {flag: 'underworld', sk: {fist: 20}}, crime: {a: 'str', s: 'fist', d: 9, g: [1, 2.5], heat: 5, inf: 4, ok: ['店家們乖乖交了錢，還給你泡了茶。'], no: ['一間店請了武館的人看門，你們被打了出來。'], nofx: {h: -10, s: 6}, arrest: .2}}),
  crime({id: 'usury', n: '放重利（暗）', d: '借錢給要出洋的人，回來時連本帶利', need: {any: [{flag: 'gamble_in', w: 30}, {flag: 'underworld', w: 30}]}, crime: {a: 'cha', s: 'trade', d: 8, g: [1.5, 4], heat: 2, inf: 4, ok: ['借錢的人從呂宋回來了，連本帶利還了你三倍。'], no: ['借錢的人的船沉了，錢也跟著沉了。'], nofx: {wa: -2, s: 5}, arrest: .1}})
);
P.loc.teahouse.acts.push(
  {id: 'learnstory', n: '跟講古仙學藝', d: '口才、音律', need: {flag: 'teller_ok'}, sk: {talk: 4, music: 2}, teach: 1, fx: {s: -2}, p: .2},
  {id: 'spar', n: '找武館的人切磋', d: '南拳見真章', need: {any: [{sk: {fist: 20}}, {sk: {blade: 20}}, {sk: {pole: 20}}]}, run: 'spar', p: .1},
  crime({id: 'cheat', n: '出千（暗）', d: '在賭場做手腳', need: {flag: 'gamble_in', sk: {guile: 15}}, crime: {a: 'luk', s: 'guile', d: 9, g: [1.5, 4], heat: 2, inf: 2, it: 'q_dice', ok: ['你換骰子的手法乾淨俐落，一晚上贏了個盆滿缽滿。'], no: ['你換骰子時被人看見，一群打手圍了上來。'], nofx: {h: -12, r: -6, s: 8}, arrest: .15}})
);
add('dock',
  crime({id: 'saltrun', n: '跑日本的私貨（暗）', d: '開海以後也不准去日本，可是生絲在日本能賣十倍', need: {flag: 'salt_contact'}, tg: 'risk', crime: {a: 'wil', s: 'stealth', d: 10, g: [5, 10], heat: 6, inf: 2, ok: ['你的船報的是去呂宋，半路轉向去了長崎。一船生絲換回了一船白銀。', '水師的人收了錢，你們的船在夜裡悄悄出了港。'], no: ['水師的船追了上來，你們只好把貨扔進海裡才脫身。'], nofx: {s: 8, h: -4}, arrest: .3}}),
  crime({id: 'fake', n: '鑄假銀（暗）', d: '鑄灌鉛的番銀', need: {flag: 'underworld', sk: {craft: 25}}, crime: {a: 'cre', s: 'craft', d: 10, g: [4, 9], heat: 10, inf: 4, ok: ['你鑄的假番銀足以亂真，一批一批地流進了市面。'], no: ['一枚假銀被錢莊的人挑了出來，風聲一下子緊了。'], nofx: {s: 10}, arrest: .35}})
);
add('yamen',
  {id: 'board', n: '看懸賞告示', d: '緝拿盜賊、海賊、山賊，賞錢豐厚', need: {any: [{flag: 'bounty_ok'}, {sk: {fist: 25}}, {sk: {blade: 25}}]}, run: 'bounty', p: .1},
  {id: 'bribe', n: '行賄打點（暗）', d: '花錢讓官府對你睜一隻眼閉一隻眼', need: {any: [{flag: 'yamen_known'}, {res: {clerk: 20}}]}, run: 'bribe2', tg: 'lie', p: 0},
  crime({id: 'frame', n: '偽造船引（暗）', d: '出洋要船引，有人肯出大錢買假的', need: {sk: {law: 20}}, crime: {a: 'int', s: 'law', d: 9, g: [1.5, 3.5], heat: 4, inf: 3, ok: ['你偽造的船引連督餉館的人都看不出來。', '你替一個船主改了船引上的目的地，他塞給你一大筆錢。'], no: ['書辦看出了印章的破綻。'], nofx: {r: -6, s: 6}, arrest: .2}})
);
add('outside',
  crime({id: 'burgle', n: '夜入大厝（暗）', d: '翻牆入戶，偷海商家的番銀', need: {sk: {stealth: 25}}, crime: {a: 'wil', s: 'stealth', d: 10, g: [3, 8], heat: 7, inf: 3, fence: 1, it: 'nightsuit', ok: ['你從一座大厝的閣樓裡摸走了一箱番銀。', '海商出洋了，你拿走了一尊象牙觀音。'], no: ['看門的狗叫了起來，你翻牆時摔傷了腿。'], nofx: {h: -12, s: 8}, arrest: .3}})
);
P.loc.brothel = {n: '南門外妓館', d: '南門外的妓館，南管的琵琶聲裡，有海商一擲千金，也有被賣來的女孩身不由己', need: {any: [{flag: 'brothel_intro'}, {flag: 'madam_ok'}]}, hideLock: 1, acts: [
  {id: 'listen', n: '聽曲飲酒', d: '花錢，減壓，也許遇見誰', fx: {wa: -1.2, s: -12}, run: 'brothelMeet', tg: 'social', p: .3},
  {id: 'perform', n: '在館裡彈唱南管', d: '女子才能做；音律', need: {g: 'f', sk: {music: 10}}, run: 'gen', gen: {a: 'cha', s: 'music', d: 9, ok: ['你抱著琵琶唱了一曲南管，滿座的海商聽得出神，賞錢堆了一盤。'], no: ['客人喝醉了動手動腳，你忍著陪笑到天亮。'], okfx: {wa: 1.5}, nofx: {wa: .3, s: 5}}, p: .3},
  {id: 'news2', n: '聽客人說閒話', d: '海上、官府、番人的消息都在酒桌上', sk: {talk: 2}, fx: {wa: -.4}, p: .4}
]};

/* ---------- 自創組織 ---------- */
P.orgt = [
  {id: 'q_chuanbang', n: '船幫', d: '幾個船主合夥，互相照應出洋、互相借錢、一起對付海賊', p: 120, mem: 3, inc: 3, up: 1, req: {sk: {trade: 35, wild: 15}}, hint: '經商 35、野外 15', mrel: '船主', a: 'cha', s: 'trade', run: '召集船主商議', ok: '這一季的船都平安回來了，大家都賺了錢。', no: '船主們吵成一團，誰也不服誰。', found: '你們在天后宮的媽祖像前發了誓，「{n}」就這樣成立了。', ex: '例如：安平船幫、晉江船幫'},
  {id: 'q_zongci', n: '宗族公產', d: '集族人的錢修祠堂、辦族學、買族田，也一起對付外姓', p: 80, mem: 3, inc: 1.2, up: .5, rn: 1, req: {r: 15}, hint: '名聲 15', mrel: '族親', a: 'cha', s: 'lead', run: '主持族中事務', ok: '族裡的事都擺平了，族親們都服你。', no: '兩房的人為了分田吵了起來。', found: '你們在祠堂裡祭了祖，立了族規，「{n}」從此有了公產。', ex: '例如：某某堂、某某祖厝'},
  {id: 'q_mazuhui', n: '媽祖會', d: '信徒結成的會，每年去湄洲進香，平日互相扶持', p: 20, mem: 3, inc: .8, up: .4, req: {sk: {faith: 20}}, hint: '修行 20', mrel: '會眾', a: 'wil', s: 'faith', run: '召集會眾', ok: '進香的隊伍排了半里路，大家都說今年最熱鬧。', no: '颳颱風了，來的人少了一半。', found: '你們從湄洲祖廟請回了一尊分身，「{n}」就這樣成立了。', ex: '例如：湄洲進香會'},
  {id: 'q_liyuan', n: '梨園戲班', d: '組一個戲班，唱泉腔、演《荔鏡記》，跑遍閩南的廟會', p: 50, mem: 3, inc: 1.5, up: .6, req: {sk: {music: 30}}, hint: '音律 30', mrel: '班子裡的人', a: 'cha', s: 'music', run: '排一齣新戲', ok: '新戲一上演，廟埕擠滿了人。', no: '新戲排得生硬，看的人走了一半。', found: '你們湊齊了生旦淨丑，在廟埕上搭起了戲台。「{n}」開台了。', ex: '例如：七子班'},
  {id: 'q_wuguan', n: '武館', d: '開館教南拳，收徒弟，也替商家護院', p: 50, mem: 2, inc: 1.2, up: .5, rn: 1, req: {sk: {fist: 45}}, hint: '拳腳 45', mrel: '徒弟', a: 'str', s: 'fist', run: '開館授徒', ok: '徒弟們一天比一天長進，來拜師的人越來越多。', no: '有個徒弟練拳時受了重傷。', found: '你在門口掛上了「{n}」的牌匾，第一批徒弟跪下來行拜師禮。', ex: '例如：五祖拳館'},
  {id: 'q_xiangyong', n: '鄉勇', d: '組織庄裡的青壯年，自己打倭寇、守庄頭', p: 30, mem: 3, inc: .5, up: .5, req: {sk: {lead: 25}}, hint: '統御 25', mrel: '鄉勇', a: 'str', s: 'lead', run: '操練鄉勇', ok: '鄉勇們越練越有樣子，連官兵都來借人。', no: '操練時有人偷懶，你費了好大勁才管住。', found: '你們在祠堂前歃血為盟，結成了「{n}」。', ex: '例如：義勇鄉團'},
  {id: 'q_haikou', n: '海上的弟兄', d: '有船、有刀、有自己的規矩。官府說你們是海賊，你們說自己是討海人', p: 100, mem: 3, inc: 2.5, up: 1, heat: .6, req: {any: [{sk: {blade: 35, wild: 20}}, {inf: 20}]}, hint: '刀劍 35、野外 20，或惡名 20', mrel: '弟兄', a: 'str', s: 'lead', run: '出海', ok: '這一趟出海收穫很好，弟兄們都很高興。', no: '海上什麼也沒遇到，弟兄們開始抱怨。', found: '你在船頭插上了自己的旗，弟兄們喝了血酒。「{n}」出海了。', ex: '例如：某某寨'},
  {id: 'q_shantang', n: '善堂', d: '施粥、施藥、收殮海上漂回來的屍體', p: 80, mem: 2, inc: .2, up: .8, rn: 2, req: {r: 20}, hint: '名聲 20', mrel: '同仁', a: 'cha', s: 'med', run: '施粥施藥', ok: '善堂門口排起長隊，有人跪下來給你磕頭。', no: '米不夠，只能少發一些。', found: '「{n}」的門口掛起了布招牌，第一天就來了上百個人。', ex: '例如：同善堂'}
];
const O = (t, a) => a.map(c => Object.assign({at: 'o_' + t, cd: c.cd ?? 1, place: 'quanzhou', when: Object.assign({myorg: t}, c.when || {})}, c));
FS.cards.push(...O('q_chuanbang', [
  {id: 'qoc_typhoon', t: '颱風季到了，有兩艘船還在海上沒回來。船主們都很緊張。', ch: [
    {l: '派船去找', chk: {a: 'wil', s: 'wild', d: 10}, ok: {t: '你們在澎湖找到了那兩艘船，桅杆斷了，人都還活著。', my: {pw: 10}, fx: {r: 4}}, no: {t: '你們找了三天，只找到一些木板。', my: {mem: -1, pw: -4}, fx: {s: 10}}},
    {l: '去天后宮祈禱', t: '一艘回來了，一艘沒有。', my: {pw: -2}}]},
  {id: 'qoc_japan', t: '一個船主說，去日本的利錢是去呂宋的三倍，大家要不要冒險。', ch: [
    {l: '冒險', tg: 'risk', chk: {a: 'luk', s: 'trade', d: 11}, ok: {t: '船從長崎回來了，載滿了白銀。', my: {fund: 20, pw: 6}, heat: 6}, no: {t: '船被水師截住了，船主下了獄。', my: {fund: -10, mem: -1}, heat: 10}},
    {l: '不冒險', t: '大家照常跑呂宋。', my: {fund: 3}}]},
  {id: 'qoc_tax', when: {y: 1596}, t: '稅監高寀派人來，說每艘船要再多繳一筆錢，不繳就扣船。', ch: [
    {l: '湊錢繳了', t: '船放行了，大家都在罵。', my: {fund: -6}},
    {l: '聯合船主去府衙請願', chk: {a: 'cha', s: 'law', d: 11}, ok: {t: '知府也恨稅監，替你們說了話。稅減了一半。', my: {pw: 8}}, no: {t: '稅監扣了你們兩艘船。', my: {fund: -10, pw: -4}}}]}
]), ...O('q_zongci', [
  {id: 'qoc_feud', t: '隔壁庄的外姓人搶了你們族的水圳，族裡的年輕人拿起了鋤頭。', ch: [
    {l: '帶族人去打', fight: {n: '外姓的人', hp: 4, atk: 9, noTalk: 1, win: {t: '水圳搶回來了。族裡的人都說你有擔當。', my: {pw: 8}, heat: 5}, lose: {t: '你們打輸了，好幾個人受了傷。', my: {pw: -4}, fx: {h: -8}}}},
    {l: '找兩族的長老談', chk: {a: 'cha', s: 'talk', d: 10}, ok: {t: '兩族約好了輪流放水，立了碑。', my: {pw: 6}}, no: {t: '談判破裂，年輕人自己去打了。', my: {pw: -2}, heat: 4}}]},
  {id: 'qoc_school', t: '族裡的長老說，要辦一間族學，讓族裡的孩子讀書考功名。', ch: [
    {l: '出錢辦', need: {w: 8}, t: '族學辦起來了。十年後，族裡出了一個舉人。', fx: {wa: -6, r: 5}, my: {pw: 8}},
    {l: '等等再說', t: '長老有點失望。', my: {pw: -1}}]},
  {id: 'qoc_overseas', t: '一個在呂宋發了財的族親寄錢回來，說要替祠堂換新的屋瓦。', fx: {r: 2}, my: {fund: 8, pw: 4}}
]), ...O('q_mazuhui', [
  {id: 'qoc_jinxiang', when: {m: [2, 2]}, t: '媽祖生日快到了，會眾要組團去湄洲進香。', ch: [
    {l: '親自帶隊', t: '你們敲鑼打鼓地去了，帶回了祖廟的香火。', my: {pw: 8}, fx: {s: -8}},
    {l: '讓別人帶', t: '會眾說你不夠虔誠。', my: {pw: -2}}]},
  {id: 'qoc_shipwreck', t: '一艘漁船在海上翻了，一個會眾的丈夫沒回來。', ch: [
    {l: '大家湊錢幫她', tg: 'give', t: '她拿著錢，在媽祖像前哭了很久。', fx: {wa: -1}, my: {pw: 4}},
    {l: '請道士來招魂', t: '道士在海邊做了一場法事。', my: {pw: 2}}]}
]), ...O('q_liyuan', [
  {id: 'qoc_lijing', t: '一個士紳說《荔鏡記》傷風敗俗，要官府禁演。', ch: [
    {l: '照演', tg: 'brave', t: '觀眾擠爆了廟埕。士紳氣得要命，但也沒辦法。', my: {pw: 8}, heat: 2},
    {l: '改演忠孝戲', t: '觀眾少了一半。', my: {fund: -3}}]},
  {id: 'qoc_temple', t: '一間大廟請你們去唱三天三夜的戲，酬神。', ch: [
    {l: '使出全力', chk: {a: 'cha', s: 'music', d: 10}, ok: {t: '戲唱得好，廟方多給了一倍的錢。', my: {fund: 10, pw: 6}}, no: {t: '唱到第三天，嗓子都啞了。', my: {pw: -2}}}]}
]), ...O('q_wuguan', [
  {id: 'qoc_challenge', t: '一個外地來的拳師上門踢館，說閩南沒有真功夫。', ch: [
    {l: '親自應戰', fight: {n: '踢館的拳師', hp: 4, atk: 10, noTalk: 1, win: {t: '你把他打倒了。武館的名聲傳遍了泉州。', my: {pw: 10}, fx: {r: 4}}, lose: {t: '你輸了，徒弟們都低著頭。', my: {pw: -6, mem: -1}}}},
    {l: '讓大徒弟上', chk: {a: 'luk', d: 9}, ok: {t: '大徒弟贏了。', my: {pw: 6}}, no: {t: '大徒弟輸了。', my: {pw: -4}}}]},
  {id: 'qoc_guard', t: '一個海商要雇你們的人護送一船番銀。', ch: [
    {l: '接', fight: {n: '劫船的海賊', hp: 4, atk: 10, noTalk: 1, win: {t: '銀子平安送到了。', my: {fund: 8, pw: 4}}, lose: {t: '銀子被劫了，你們賠了一大筆。', my: {fund: -8}}}},
    {l: '不接', t: '海商找了別人。'}]}
]), ...O('q_xiangyong', [
  {id: 'qoc_wokou', when: {y: 1550, y2: 1566}, t: '探子回報，一夥倭寇在海邊上岸了，往庄頭來。', ch: [
    {l: '帶鄉勇迎戰', fight: {n: '倭寇', hp: 5, atk: 11, noTalk: 1, win: {t: '倭寇被你們打退了。官府送來了一面錦旗。', my: {pw: 12}, fx: {r: 8}}, lose: {t: '你們擋不住，庄頭被燒了一半。', my: {pw: -6}, fx: {h: -12, s: 10}}}},
    {l: '帶庄民躲進土堡', t: '倭寇搶了一圈就走了。人保住了，東西沒了。', my: {pw: 2}, fx: {s: 6}}]},
  {id: 'qoc_drill', t: '官府說，鄉勇可以編進官兵，領餉銀，但要聽將官調遣。', ch: [
    {l: '答應', t: '鄉勇有了餉銀，也被調去打別的地方的倭寇。', my: {fund: 6, mem: -1}},
    {l: '婉拒', t: '你說鄉勇只守自己的庄。', my: {pw: 2}}]}
]), ...O('q_haikou', [
  {id: 'qoh_prize', t: '你們在海上遇到一艘滿載貨物的商船。', ch: [
    {l: '攻上去', tg: 'cruel', fight: {n: '商船的護衛', hp: 4, atk: 10, noTalk: 1, win: {t: '你們搶了一船的絲綢和瓷器。', my: {fund: 12, pw: 6}, inf: 4, heat: 6}, lose: {t: '你們被打退了，死了兩個弟兄。', my: {mem: -1, pw: -4}}}},
    {l: '只收「過路費」', t: '商船乖乖交了錢，你們放它走了。', my: {fund: 5}, inf: 2}]},
  {id: 'qoh_pardon', t: '官府派人來說，只要你們歸順，以前的事一筆勾銷，還能給你一個水師的官職。', ch: [
    {l: '歸順', t: '你們成了水師。以前追你們的人，現在跟你們一起喝酒。', run: 'loseWanted', my: {pw: -4}, fx: {r: 4}},
    {l: '不歸順', t: '你說海上比岸上自在。', my: {pw: 4}}]},
  {id: 'qoh_navy', t: '水師的兵船在海上追你們。', ch: [
    {l: '迎戰', fight: {n: '水師兵', hp: 5, atk: 11, noTalk: 1, win: {t: '你們打沉了一艘兵船，逃了。', my: {pw: 8}, heat: 15}, lose: {t: '你們損失了一艘船。', my: {mem: -1, pw: -8}}}},
    {l: '逃進島嶼之間', chk: {a: 'int', s: 'wild', d: 10}, ok: {t: '你們在島嶼之間甩掉了兵船。', my: {pw: 2}}, no: {t: '你們被追上了，損失了一些人。', my: {mem: -1}}}]}
]), ...O('q_shantang', [
  {id: 'qoc_corpse', t: '颱風過後，海邊漂來了十幾具屍體，沒人認領。', ch: [
    {l: '收殮安葬', tg: 'give', t: '你們把屍體葬在了義塚，立了一塊碑。', fx: {wa: -1, r: 4}, my: {pw: 6}},
    {l: '報官', t: '官府派人來看了看，說等家屬來認。', my: {pw: -1}}]},
  {id: 'qoc_famine', t: '今年大旱，番薯也收得少，善堂門口的隊伍排到了街尾。', ch: [
    {l: '自己掏錢加發', need: {w: 8}, tg: 'give', t: '你們多發了一倍的粥。', fx: {wa: -6, r: 8}, my: {pw: 8}},
    {l: '照常發', t: '有一些人沒領到。', my: {pw: -2}}]}
]));

/* ---------- 產業、牢獄、逃亡、被捕、懸賞 ---------- */
const Z = (at, a) => a.map(c => Object.assign({at, cd: c.cd ?? 1, place: 'quanzhou'}, c));
FS.cards.push(...Z('biz', [
  {id: 'qzb_typhoon', when: {biz: 1, m: [6, 8]}, cd: 3, t: '颱風來了，風雨打了一整夜，你的店屋頂被掀了一半。', run: 'bizLoss', fx: {s: 6}},
  {id: 'qzb_boom', when: {biz: 1}, t: '呂宋的船回來了，滿城都是番銀，你的生意好得不得了。', run: 'bizBoom', fx: {s: -4}},
  {id: 'qzb_tax', when: {biz: 1, y: 1596}, cd: 3, t: '稅監的人來了，說要加收「門攤稅」。', run: 'bizLoss', fx: {s: 6}},
  {id: 'qzb_soldier', when: {biz: 1}, t: '一群水師兵闖進店裡，說是奉命徵用，拿了東西就要走。', ch: [
    {l: '乖乖給', t: '他們拿走了一大堆東西。', run: 'bizLoss'},
    {l: '找他們的把總', chk: {a: 'cha', s: 'law', d: 9}, ok: {t: '把總罵了他們一頓，東西還回來了一半。', fx: {r: 2}}, no: {t: '把總說你誣告。', run: 'bizLoss'}}]}
]), ...Z('jail', [
  {id: 'qzj_boss', t: '牢裡關著一個滿身刺青的漢子，聽說是海上的大頭目。他盯著你看了很久：「犯了什麼事？」', ch: [
    {l: '老實說', t: '他哈哈大笑：「有種。出去以後來月港找我。」', set: 'underworld', npc: {g: 'm', age: [30, 45], rel: '朋友', love: 40}},
    {l: '不理他', t: '他哼了一聲，翻身睡了。'}]},
  {id: 'qzj_lizhi', when: {y: 1590}, t: '同牢的一個老讀書人一直在寫東西，說他寫的是一本「該燒掉的書」。他說，他的同鄉李卓吾就是因為寫書被關進了京城的詔獄。', fx: {wil: 1}, sk: {read: 2}}
]), ...Z('exile', [
  {id: 'qze_nanyang', t: '你躲到了呂宋，在澗內的同鄉家裡住了下來。這裡沒有人問你從哪裡來。', ch: [
    {l: '幫同鄉做生意', t: '你學了幾句番話，也賺了一點錢。', fx: {wa: 1}, sk: {lang: 2}},
    {l: '整天想家', t: '你每天都站在海邊，看北方的海。', fx: {s: 8}}]},
  {id: 'qze_letter', t: '家裡托一個出洋的商人捎來一封信。信上說，大家都很想你。', fx: {s: 6}}
]), ...Z(null, [
  {id: 'qz_arrest', chain: 1, t: '幾個捕快踹開了門，鐵尺指著你：「跟我們走一趟！」', ch: [
    {l: '束手就擒', t: '你被押進了府衙的大牢。', run: 'jail'},
    {l: '塞錢', need: {w: 3}, t: '你把錢塞了過去。', run: 'bribeOut'},
    {l: '拚死逃走', fight: {n: '捕快', hp: 4, atk: 10, noTalk: 1, win: {t: '你打倒了兩個捕快，翻牆逃了。', run: 'goWanted', inf: 5}, lose: {t: '你被按倒在地，罪加一等。', run: 'jail', heat: 20}}}]},
  {id: 'qz_wanted', chain: 1, t: '海捕文書上畫著你的像。今天，有人在市集上指著你喊了一聲。你得想辦法了。', ch: [
    {l: '下南洋躲幾年', t: '你搭上了一艘出洋的船。', run: 'exile'},
    {l: '躲進開元寺', need: {flag: 'temple_refuge'}, t: '老和尚什麼也沒問。', run: 'hideTemple'},
    {l: '上船當海賊', need: {any: [{sk: {blade: 25}}, {sk: {fist: 25}}]}, t: '你上了一艘沒有旗的船。', run: 'outlaw'},
    {l: '拚死一搏', fight: {n: '追捕的捕快', hp: 5, atk: 11, noTalk: 1, win: {t: '你殺出了重圍。只是泉州，你是待不下去了。', run: 'exile'}, lose: {t: '你被抓住了。', run: 'jail', heat: 40}}}]},
  {id: 'qz_caught', chain: 1, t: '人贓俱獲，對方跪在你面前求饒。', ch: [
    {l: '送交官府', t: '你把他送去了。', run: 'caughtFire', fx: {r: 1}},
    {l: '趕走了事', t: '他灰溜溜地走了。', run: 'caughtFire'},
    {l: '再給他一次機會', tg: 'give', t: '他痛哭流涕，說從此一定改過。', run: 'caughtKeep'}]},
  {id: 'qz_bounty_thief', chain: 1, opp: '懸賞：緝拿專偷海商的大盜', t: '你照著告示上的線索，在城外的一間破廟裡堵到了那個大盜。', ch: [
    {l: '動手拿人', fight: {n: '大盜', hp: 3, atk: 9, win: {t: '你把大盜押到府衙，領了賞錢。', fx: {wa: 3, r: 4}}, lose: {t: '大盜翻牆跑了。', fx: {s: 6}}}},
    {l: '帶上護院一起去', need: {staff: '護院'}, t: '人多勢眾，大盜乖乖就擒。', fx: {wa: 3, r: 3}}]},
  {id: 'qz_bounty_pirate', chain: 1, opp: '懸賞：剿滅海上的賊船', t: '你摸到海賊的藏身處。一個小島的海灣裡，三艘船靠在一起。', ch: [
    {l: '趁夜放火', fight: {n: '海賊頭目', hp: 4, atk: 10, noTalk: 1, win: {t: '賊船燒起來了，海賊跳海逃命。官府重賞了你。', fx: {wa: 6, r: 8}}, lose: {t: '你寡不敵眾，負傷逃回。', fx: {h: -15}}}},
    {l: '回去叫水師來', t: '水師把小島圍了。賞錢分了你一份。', fx: {wa: 2, r: 3}}]},
  {id: 'qz_bounty_bandit', chain: 1, opp: '懸賞：緝拿山裡的賊首', t: '你找到了那個賊首。他是個瘦小的老人，在山裡照顧一群逃荒的孩子。', ch: [
    {l: '抓他回去', tg: 'cruel', t: '老人沒有反抗。你領了賞錢，回家的路上一直想著那些孩子的眼睛。', fx: {wa: 4, s: 10}, inf: 4},
    {l: '放他走，回去說沒找到', tg: 'give', t: '老人握了握你的手。你空手回去，被捕頭罵了一頓。', fx: {s: 3, r: 1}}]}
]));

/* ---------- 拜訪常駐人物 ---------- */
const VR = (role, a) => a.map(c => Object.assign({g: ['res'], role: [].concat(role), cd: c.cd ?? 12, place: 'quanzhou'}, c));
FS.VISIT.push(...VR('broker', [
  {id: 'qvr_broker_deal', lo: 15, t: () => `${V().n}神秘兮兮地說，有一個海商的船沉了，急著賣晉江邊的田，價錢只有市價七成。`, ch: [
    {l: '請他牽線', need: {w: 40}, t: '你用七成的價錢買下了一片好田。', fx: {wa: -35}, run: 'cheapLand', love: L(5)},
    {l: '沒那麼多錢', t: () => `${V().n}聳聳肩：「那就算了，有的是人要。」`}]}
]), ...VR('cloth', [
  {id: 'qvr_cloth_eye', t: () => `${V().n}拿出兩只瓷杯讓你分辨哪只是德化窯、哪只是景德鎮的。`, ch: [
    {l: '仔細看', chk: {a: 'int', s: 'craft', d: 8}, ok: {t: () => `你一眼就看出來了。${V().n}很是佩服。`, love: L(8), sk: {trade: 1}}, no: {t: '你看錯了，被笑了一頓。', love: L(2)}}]}
]), ...VR('porter', [
  {id: 'qvr_porter_drink', t: () => `${V().n}請你在碼頭邊喝酒，說起他年輕時跟著船去暹羅，差點被大象踩死的事。`, love: L(6), fx: {s: -4, h: -1}}
]), ...VR('boatboss', [
  {id: 'qvr_boat_job', t: () => `${V().n}說有一批貨急著送去呂宋，船上缺個押貨的人。`, ch: [
    {l: '去', chk: {a: 'wil', s: 'wild', d: 9}, ok: {t: '貨平安送到，船主給了你一份豐厚的酬勞。', fx: {wa: 3, h: -3}, love: L(10)}, no: {t: '路上遇到風浪，貨晚了半個月。', love: L(2)}},
    {l: '不了', t: '他點點頭，沒說什麼。'}]}
]), ...VR('teller', [
  {id: 'qvr_teller_story', t: () => `${V().n}說他想編一段新的古，講俞大猷將軍打倭寇，先講給你聽聽。`, ch: [
    {l: '認真聽，提意見', chk: {a: 'int', s: 'talk', d: 8}, ok: {t: '你提的幾處，他都改了。第二天在茶館講，滿座的人都拍桌叫好。', love: L(10), sk: {talk: 2}}, no: {t: '你說的他不以為然。', love: L(2)}},
    {l: '只是叫好', t: '他很高興。', love: L(4)}]}
]), ...VR('teamadam', [
  {id: 'qvr_tea_gossip', t: () => `${V().n}湊過來，壓低聲音說了一件某個大海商家裡的秘辛。`, ch: [
    {l: '豎起耳朵聽', t: '這件事，以後也許用得上。', love: L(6), run: 'visRumor'},
    {l: '笑著岔開話題', t: () => `${V().n}白了你一眼：「無趣。」`, love: L(2)}]}
]), ...VR('clerk', [
  {id: 'qvr_clerk_favor', t: () => `${V().n}說最近有一樁走私的案子牽扯到你認識的人，問你要不要「關照」一下。`, ch: [
    {l: '送點禮請他幫忙', t: '案子不了了之。', fx: {wa: -1.5}, love: L(10)},
    {l: '不插手', t: '你搖搖頭。', love: L(1)}]}
]), ...VR('abbot', [
  {id: 'qvr_abbot_talk', t: () => `${V().n}和你在東塔下喝茶。塔上的石刻佛像在夕陽裡發著金光。${ta(V())}說：「這塔立了三百年，看過多少船出海、多少船沒回來。」`, fx: {s: -10}, love: L(6), sk: {faith: 1}}
]), ...VR('hanlin', [
  {id: 'qvr_hanlin_tea', t: () => `${V().n}泡了一壺好茶，說起他年輕時在京城做官，最想念的就是家鄉的海和這一杯茶。`, love: L(8), fx: {s: -6}}
]), ...VR('hunter', [
  {id: 'qvr_hunt_trap', t: () => `${V().n}教你怎麼在山裡辨方向、怎麼找水、怎麼避開毒蛇。`, love: L(5), sk: {wild: 3}}
]), ...VR('madam', [
  {id: 'qvr_madam_girl', t: () => `${V().n}說館裡新來了一個女孩，是她爹出海欠了債被賣來的，整天哭，誰也勸不住。`, ch: [
    {l: '替她贖身', need: {w: 30}, tg: 'give', t: '你掏了一大筆錢。女孩跪下給你磕頭，說這輩子都要報答你。', fx: {wa: -25, r: 4}, npc: {g: 'f', age: [15, 18], rel: '丫頭', love: 70}},
    {l: '去勸勸她', chk: {a: 'cha', s: 'talk', d: 8}, ok: {t: '她終於肯吃飯了。', love: L(5)}, no: {t: '她把你推了出去。'}},
    {l: '這種事管不了', t: '你嘆了口氣。'}]}
]));

P.shopPool = P.shop.slice(8);
P.pedPool = ['q_dice', 'q_glass', 'q_thread', 'q_mirror', 'glasses', 'clock', 'qz_porcelain', 'qz_peso', 'qz_mazu', 'nightsuit', 'drug', 'h_charm'];

Object.assign(FS.IT, {
  qz_tea: {n: '一包山茶', k: 'c', d: '泡工夫茶。壓力 -8', use: {s: -8}, p: .2},
  qz_porcelain: {n: '德化白瓷觀音', k: 'e', d: '白得像羊脂玉。魅力 +1、修行 +1', eq: {cha: 1, faith: 1}, p: 5},
  qz_mazu: {n: '媽祖平安符', k: 'e', d: '出海不怕風浪。運氣 +1、野外 +1', eq: {luk: 1, wild: 1}, p: .3},
  qz_peso: {n: '一枚番銀', k: 'c', d: '呂宋來的銀元，可以換錢', use: {w: 1}, p: 1},
  qz_yam: {n: '一袋番薯', k: 'c', d: '荒年救命的東西。健康 +3、壓力 -2', use: {h: 3, s: -2}, p: .05}
});
})();
