// 浮生錄・北京：出身、地點、童年行動、家業、職業、組織、物品（部分行當沿用江南的設定）
(() => {
const G = (a, s, d, ok, no, okfx, nofx, more) => ({run: 'gen', gen: Object.assign({a, s, d, ok, no, okfx, nofx}, more || {})});
const T_ = (t, fx) => ({run: 'gen', gen: {t, fx}});
const cp = o => typeof o === 'function' || o === null || typeof o !== 'object' ? o : Array.isArray(o) ? o.map(cp) : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, cp(v)]));
const SZ = FS.places.suzhou;
const pickCar = ids => ids.map(id => cp(SZ.car.find(c => c.id === id))).filter(Boolean);
const edit = (arr, id, o) => { const x = arr.find(a => a.id === id); if (x) Object.assign(x, o); return arr; };

const car = pickCar(['farm', 'embroid', 'clerk', 'merchant', 'exam', 'tutor', 'doctor', 'midwife', 'painter', 'runner', 'advisor', 'inn', 'actor', 'courtesan', 'matchmaker', 'guard', 'thief', 'monk', 'taoist', 'official', 'yuegong', 'songshi', 'yaren', 'shuoshu', 'suanming', 'silver', 'printer', 'tailor', 'butcher', 'wuzuo', 'beggar', 'daxing', 'zhuangjia', 'bandit']);
edit(car, 'farm', {d: '在京郊種麥子、高粱和菜，地是勳戚莊田的居多'});
edit(car, 'clerk', {d: '前門外、大柵欄的鋪子裡當夥計'});
edit(car, 'merchant', {d: '從張家口販皮貨、從通州運南貨，京城什麼都缺'});
edit(car, 'exam', {d: '天下讀書人都要進京會試。順天府的鄉試、貢院的會試、紫禁城的殿試，都在這座城裡'});
edit(car, 'official', {r: ['主事', '郎中', '侍郎'], d: '在六部當京官，離皇上近，離禍事也近'});
edit(car, 'songshi', {d: '替人寫狀子、打官司。京城的官司打到最後，往往要打到刑部和都察院'});
edit(car, 'silver', {d: '打金銀首飾。王府和勳戚家的女眷最捨得花錢'});
edit(car, 'printer', {d: '琉璃廠和隆福寺一帶的書坊刻書賣書，舉子們進京都要來逛'});
edit(car, 'daxing', {d: '受雇替人打架、討債、出頭。京城的地痞，背後常有大人物撐腰'});
edit(car, 'painter', {d: '在琉璃廠賣字畫，也替人畫喜神、畫門神'});
edit(car, 'actor', {n: '戲班', d: '唱弋陽腔、崑腔，替王府和會館唱堂會'});
edit(car, 'courtesan', {n: '教坊名伎', d: '本司胡同、勾欄胡同的教坊樂籍，往來的是翰林和勳戚'});
edit(car, 'runner', {n: '五城兵馬司的番役', d: '巡街、抓賊、收規費。京城的捕役，什麼大人物都見過'});
edit(car, 'guard', {n: '鏢局鏢師', d: '押鏢走口外、走保定，靠的是一身武藝和江湖上的面子'});
car.push(
  {id: 'camel', n: '駱駝客', r: ['跟幫的', '駱駝客', '駝隊把頭'], k: 'wild', pay: .9, fem: 'no', d: '趕著駱駝從門頭溝馱煤、從口外馱皮貨，叮噹的駝鈴響徹京西', req: {sk: {wild: 15}}, hint: '野外 15'},
  {id: 'coal', n: '煤窯工', r: ['背煤的', '窯工', '窯頭'], k: 'labor', pay: .8, fem: 'no', d: '西山的煤窯，京城家家戶戶燒的煤都從這裡來。窯裡一塌，人就沒了', req: {sk: {labor: 15}}, hint: '勞作 15'},
  {id: 'chefu', n: '車夫', r: ['拉腳的', '車夫', '車行掌櫃'], k: 'labor', pay: .7, fem: 'no', d: '趕騾車拉客、拉貨，九門之內沒有不認得的路', req: {sk: {labor: 10}}, hint: '勞作 10'},
  {id: 'soldier', n: '京營兵', r: ['軍丁', '把總', '參將'], k: 'blade', pay: 1, fem: 'disguise', d: '三大營的兵，守九門、操練、出征。軍戶子弟世代當兵', req: {any: [{cls: ['b_junhu']}, {sk: {blade: 20}}]}, hint: '軍戶出身，或刀劍 20'},
  {id: 'jinyiwei', n: '錦衣衛', r: ['校尉', '百戶', '千戶'], k: 'fist', pay: 1.8, fem: 'no', d: '天子親軍，偵緝、詔獄、廷杖。滿朝文武沒有不怕的', req: {sk: {fist: 30}, r: 10}, hint: '拳腳 30、名聲 10'},
  {id: 'eunuch', n: '內官', r: ['小火者', '奉御', '司禮監太監'], k: 'etiq', pay: 2, fem: 'no', hidden: 1, d: '京畿窮人家的孩子，為了一條活路淨身入宮。熬得出頭的，權勢比閣老還大', req: {flag: 'eunuch_path'}, hint: '要有入宮的門路'},
  {id: 'gongnv', n: '宮女', r: ['宮女', '女官', '尚宮'], k: 'etiq', pay: 1.5, fem: 'only', d: '選進宮裡當差，十年八年才能放出宮來', req: {sk: {etiq: 20}, age: [13, 30]}, hint: '禮儀 20；13–30 歲的女子'},
  {id: 'jiangren', n: '工部匠人', r: ['輪班匠', '住坐匠', '匠頭'], k: 'craft', pay: 1.1, fem: 'no', d: '匠戶世代替朝廷造宮殿、鑄錢、燒琉璃瓦', req: {any: [{cls: ['b_jianghu']}, {sk: {craft: 30}}]}, hint: '匠戶出身，或工藝 30'},
  {id: 'tongshi', n: '四夷館通事', r: ['譯字生', '通事', '序班'], k: 'lang', pay: 1.3, fem: 'no', d: '替朝廷翻譯蒙古、女真、回回、緬甸的文書，接待各國貢使', req: {sk: {lang: 30, read: 25}}, hint: '外語 30、讀寫 25'}
);

const sp = {};
for (const k of ['merchant', 'doctor', 'midwife', 'painter', 'courtesan', 'thief', 'matchmaker', 'runner', 'taoist', 'songshi', 'daxing', 'zhuangjia', 'yaren', 'shuoshu', 'suanming', 'silver', 'printer', 'beggar', 'bandit']) if (SZ.sp[k]) sp[k] = cp(SZ.sp[k]);
Object.assign(sp, {
  camel: {n: '趕一趟駝隊', d: '野外檢定', ...G('wil', 'wild', 8, ['駝隊平安回到京城，一路上的皮貨賣了好價錢。'], ['口外颳起了白毛風，駝隊困了半個月。'], {wa: 1.2}, {h: -6}, {rk: 1})},
  coal: {n: '下窯挖煤', d: '勞作檢定；窯裡危險', ...G('str', 'labor', 8, ['挖到了一層好煤，窯頭多給了工錢。'], ['窯頂掉下一塊石頭，砸傷了你的腳。'], {wa: .8}, {h: -10}, {rk: 1})},
  chefu: {n: '拉一趟遠腳', d: '勞作', ...G('str', 'labor', 7, ['你拉一位官老爺從前門到西山，賞錢比車錢還多。'], ['騾子在路上鬧脾氣，耽誤了一天。'], {wa: .6}, {s: 4}, {rk: 1})},
  soldier: {n: '隨軍出征', d: '交手；戰功升得快', run: 'pWar'},
  jinyiwei: {n: '奉命緝拿', d: '交手；惡名、名聲都會漲', ...G('str', 'fist', 10, ['你帶人抄了一個官員的家，搜出了他私通外藩的書信。'], ['那人早就跑了，上頭罵你辦事不力。'], {wa: 2.5, r: 1}, {s: 6}, {rk: 1, inf: 3, heat: -10})},
  eunuch: {n: '在宮裡辦差', d: '禮儀檢定', ...G('cha', 'etiq', 10, ['你伺候得妥妥帖帖，上頭的公公誇了你一句。'], ['你說錯了一句話，挨了二十板子。'], {wa: 2, r: 1}, {h: -8}, {rk: 1})},
  gongnv: {n: '在宮裡當差', d: '禮儀檢定', ...G('cha', 'etiq', 9, ['娘娘誇你手巧，賞了一對銀鐲子。'], ['你打翻了一盞茶，被罰跪了一夜。'], {wa: 1.5}, {s: 8}, {rk: 1})},
  jiangren: {n: '趕一件官差', d: '工藝檢定', ...G('cre', 'craft', 9, ['你燒的琉璃瓦金黃透亮，工部的郎中看了點頭。'], ['燒裂了一窯，上頭扣了你的工錢。'], {wa: 1.5, r: 1}, {wa: -.3}, {rk: 1})},
  tongshi: {n: '接待貢使', d: '外語檢定', ...G('int', 'lang', 10, ['你替朝鮮使臣把話譯得妥帖，鴻臚寺的官員記了你一功。'], ['你譯錯了一句，蒙古使臣當場拍桌子。'], {wa: 2, r: 2}, {s: 6}, {rk: 1})}
});

const kid = {_all: cp(SZ.kid._all).map(a => a.id === 'k_foreign' ? {id: 'k_camel', n: '去城門口看駱駝隊', d: '外語、野外', at: 'street', sk: {lang: 2, wild: 2}, fx: {s: -4}} : a.id === 'k_rich' ? Object.assign(a, {n: '去胡同口的大宅門玩'}) : a)};
Object.assign(kid, {
  b_junhu: [
    {id: 'k_bow', n: '跟爹學射箭', d: '射術', at: 'field', sk: {bow: 5}, fx: {str: 1}},
    {id: 'k_drill', n: '在校場邊看操練', d: '刀劍', at: 'street', sk: {blade: 3, lead: 1}, fx: {s: -2}}],
  b_jianghu: [
    {id: 'k_kiln', n: '在窯邊幫忙', d: '工藝', at: 'home', sk: {craft: 5}, fx: {s: 2}, tg: 'work'},
    {id: 'k_errand', n: '替匠頭跑腿', d: '口才', at: 'market', sk: {talk: 4}, fx: {cha: 1}}],
  b_puhu: [
    {id: 'k_counter', n: '看店算帳', d: '算學、經商', at: 'market', sk: {math: 5, trade: 4}, tg: 'work'},
    {id: 'k_hawk', n: '跟著吆喝叫賣', d: '口才', at: 'street', sk: {talk: 4}, fx: {cha: 1}}],
  b_jiaonong: [
    {id: 'k_field', n: '下地幫忙', d: '勞作、毅力', at: 'field', sk: {labor: 6}, fx: {wil: 1, s: 2}, tg: 'work'},
    {id: 'k_sheep', n: '放羊撿柴', d: '野外', at: 'field', sk: {wild: 5, labor: 2}, fx: {s: -2}}],
  b_guanhuan: [
    {id: 'k_calli', n: '臨帖習字', d: '書畫、讀寫', at: 'home', sk: {art: 4, read: 3}, fx: {s: 3}},
    {id: 'k_qin', n: '學琴學棋', d: '音律、算學', at: 'home', sk: {music: 3, math: 2}},
    {id: 'k_visit', n: '隨長輩拜客', d: '禮儀', at: 'home', sk: {etiq: 5}, fx: {s: 3}}]
});

FS.places.beijing = {
  n: '北京', reg: '亞洲・大明・順天府', cur: '兩', zodiac: 'cn', ok: true, region: 'north', nat: 'ming',
  d: '天子腳下，九門之內。紫禁城、六部、國子監和貢院，天下的讀書人、商人、太監和兵丁都往這裡擠',
  sur: SZ.sur.slice(), m: SZ.m.slice(), f: SZ.f.slice(), name: SZ.name,
  look: {skinT: ['膚色黝黑', '皮膚白淨', '臉頰被風吹得通紅', '曬得黝黑']},
  cls: [
    {id: 'b_jiaonong', n: '京郊農戶', w: 5, wl: 2, life: .8, edu: {m: .1, f: 0}, d: '在京郊種地，田是勳戚的莊田，年年交租'},
    {id: 'b_junhu', n: '軍戶之家', w: 3, wl: 4, life: .9, edu: {m: .2, f: .02}, d: '祖上隨永樂爺北遷，世代在京營當兵，籍貫改不了'},
    {id: 'b_jianghu', n: '匠戶之家', w: 3, wl: 5, life: 1, edu: {m: .3, f: .05}, d: '世代替工部當差，燒琉璃、鑄銅、蓋宮殿'},
    {id: 'b_puhu', n: '前門鋪戶', w: 2, wl: 15, life: 1.2, edu: {m: .65, f: .2}, d: '前門外大柵欄開著一間小鋪子，朝廷的雜差也輪得到你家'},
    {id: 'b_guanhuan', n: '京官之家', w: 1, wl: 220, life: 3, edu: {m: 1, f: .7}, heir: 'h_ink', rep: 22, rent: 3, d: '父親在六部當官，家住在西城的胡同裡，大門口有兩尊石獅子'}
  ],
  shop: ['herb', 'wine', 'sweet', 'ginseng', 'book_classic', 'book_math', 'book_med', 'book_law', 'book_war', 'knife', 'sword', 'staff', 'silk', 'abacus', 'needle', 'brush', 'bj_hulu', 'bj_fur'],
  props: [
    {id: 'land1', n: '京郊薄田十畝', d: '每月收租約 0.5 兩', p: 50, inc: .5},
    {id: 'land2', n: '京郊上田十畝', d: '每月收租約 1.1 兩', p: 110, inc: 1.1},
    {id: 'shop1', n: '大柵欄的鋪面', d: '每月租金約 2 兩', p: 200, inc: 2},
    {id: 'house', n: '西城的四合院', d: '名聲 +10，家用開銷減兩成', p: 320, inc: 0, rep: 10}
  ],
  loc: {
    home: {n: '家中', d: '休息、讀書、陪伴家人', acts: cp(SZ.loc.home.acts)},
    market: {n: '前門大柵欄', d: '綢緞莊、藥鋪、醬園、戲園子，南來北往的貨都在這裡', acts: [
      {id: 'shop', n: '逛市集', d: '買東西，不花行動力', ap: 0, run: 'openShop'},
      {id: 'news', n: '打聽消息', d: '口才，常遇到事', sk: {talk: 3}, p: .75},
      {id: 'stall', n: '擺攤叫賣', d: '經商，賺點小錢', sk: {trade: 4}, run: 'stall', p: .35},
      {id: 'broker', n: '牙行置產', d: '買賣田地房產，不花行動力', ap: 0, run: 'openProps'},
      {id: 'pawn', n: '去當鋪典當', d: '換點現錢', run: 'pawn', p: 0},
      {id: 'resell', n: '收皮貨轉賣', d: '經商 20：低買高賣', need: {sk: {trade: 20}}, sk: {trade: 4}, ...G('cha', 'trade', 9, ['你從口外來的駝隊手裡收了一批狐皮，轉手賣給了王府。'], ['皮子生了蟲，只能壓價賣掉。'], {wa: .9}, {wa: -.3}), p: .3}]},
    dock: {n: '通惠河・通州碼頭', d: '漕船從江南運來四百萬石糧食，都在這裡卸下', acts: [
      {id: 'haul', n: '扛漕糧打零工', d: '勞作，賺工錢', sk: {labor: 4}, fx: {h: -4, s: 3}, run: 'haul', p: .3},
      {id: 'watch', n: '看船看人', d: '常遇到事', p: .8},
      {id: 'fish', n: '在積水潭釣魚', d: '勞作、野外', sk: {labor: 2, wild: 3}, ...G('wil', 'wild', 8, ['你釣了一簍鯽魚，拿去市上賣了。'], ['魚都不上鉤。'], {wa: .3}, {wa: .05}), p: .3},
      {id: 'cart', n: '幫車行拉貨', d: '勞作', sk: {labor: 3}, fx: {wa: .2, h: -3}, p: .4},
      {id: 'dockgang', n: '找腳行頭子喝酒', d: '碼頭的人脈', need: {flag: 'dock_friend'}, sk: {talk: 3}, fx: {s: -5, wa: -.1}, p: .5}]},
    temple: {n: '隆福寺・白雲觀', d: '廟會的時候人山人海；平日裡香火不斷，喇嘛、和尚、道士都有', acts: cp(SZ.loc.temple.acts)},
    yamen: {n: '順天府衙・五城兵馬司', d: '京城的官司、告示、刑場；西市口時常有人掉腦袋', acts: cp(SZ.loc.yamen.acts).filter(a => ['notice', 'lawsuit', 'petition', 'yamenpal'].includes(a.id))},
    teahouse: {n: '茶館・會館', d: '各省的會館裡住著進京趕考的舉子和做生意的同鄉，茶館裡什麼消息都有', acts: cp(SZ.loc.teahouse.acts).filter(a => ['tea', 'friends', 'opera', 'dice', 'tell', 'rehearse'].includes(a.id)).map(a => a.id === 'opera' ? Object.assign(a, {n: '聽戲', d: '音律；弋陽腔、崑腔都有'}) : a)},
    school: {n: '國子監・私塾', d: '國子監裡是天下的監生，胡同裡是教蒙學的私塾', acts: [
      {id: 'read', n: '讀書', d: '讀寫、算學（需識字或交束脩）', run: 'school', p: .3},
      {id: 'ask', n: '請教先生', d: '讀寫、律法', sk: {read: 3, law: 2}, need: {sk: {read: 10}}, p: .4},
      {id: 'mathclass', n: '學算學', d: '算學', need: {sk: {read: 5}}, sk: {math: 5}, p: .2},
      {id: 'medclass', n: '跟太醫院的老醫生學醫', d: '醫術', need: {sk: {read: 10}}, sk: {med: 5}, fx: {wa: -.2}, p: .2},
      {id: 'jian', n: '去國子監聽講', d: '讀寫 25：讀寫、名聲', need: {sk: {read: 25}}, sk: {read: 5}, fx: {r: 1}, p: .3}]},
    garden: {n: '王府・勳戚花園', d: '什剎海邊的園子裡，翰林、勳戚、內官和名士宴飲唱和', need: {any: [{flag: 'garden'}, {cls: ['b_guanhuan', 'b_puhu']}, {r: 45}]}, acts: cp(SZ.loc.garden.acts)},
    outside: {n: '西山・長城腳下', d: '城外的西山、香山、潭柘寺，再往北是居庸關和長城', acts: cp(SZ.loc.outside.acts).filter(a => a.id !== 'burgle').map(a => a.id === 'temple_far' ? Object.assign(a, {n: '去潭柘寺進香'}) : a.id === 'trip' ? Object.assign(a, {n: '去西山踏青'}) : a)}
  },
  kid,
  clsAct: {
    b_jiaonong: cp(SZ.clsAct.tenant),
    b_junhu: [
      {id: 'c_bj_drill', n: '去校場操練', d: '刀劍、射術', sk: {blade: 3, bow: 2}, fx: {h: -3}, p: .3},
      {id: 'c_bj_watch', n: '輪值守城門', d: '有一點餉銀，常遇到事', sk: {fist: 2}, fx: {wa: .3}, p: .5},
      {id: 'c_bj_mutual', n: '和衛所的軍戶們聚在一起', d: '人脈', sk: {talk: 3, lead: 2}, fx: {s: -4}, p: .55, at: 'tenantmeet'},
      {id: 'c_bj_borrow', n: '向百戶借餉', d: '應急，但要還利息', need: {w: [0, 3]}, run: 'borrowGrain', p: .2}],
    b_jianghu: [
      {id: 'c_bjh_order', n: '接一件工部的大活', d: '工藝檢定，做成了收入翻倍', run: 'bigOrder', p: .25},
      {id: 'c_bjh_mind', n: '在作坊做私活', d: '穩定的小收入', sk: {craft: 2, trade: 2}, run: 'mindShop', p: .4, at: 'shopfront'},
      {id: 'c_bjh_guild', n: '去匠人的行會', d: '同業的人脈', sk: {trade: 2, talk: 2}, p: .55, at: 'guildhall'},
      {id: 'c_bjh_skill', n: '琢磨新手藝', d: '工藝', sk: {craft: 4}, p: .2}],
    b_puhu: cp(SZ.clsAct.shop),
    b_guanhuan: cp(SZ.clsAct.gentry)
  },
  car, sp,
  orgs: {clan: {n: '同鄉會館', d: '同省的人互相扶持'}, poets: {n: '京師詩社', d: '翰林與名士的雅集'}, guild: {n: '行會', d: '同業的互助組織'}, troupe: {n: '戲班', d: '學戲、唱戲、唱堂會'}, smugglers: {n: '口外的走私幫', d: '長城內外的地下網絡'}},
  kidDad: {
    b_jiaonong: ['labor', '跟著爹下地，學會了怎麼看天、怎麼看墒情。'],
    b_junhu: ['bow', '爹教你拉弓，說軍戶的孩子，弓都拉不開會被人笑話。'],
    b_jianghu: ['craft', '爹讓你在窯邊看火，說火候差一點，一窯琉璃就廢了。'],
    b_puhu: ['trade', '爹讓你在櫃台後面看他跟客人周旋，教你怎麼看人、怎麼算帳。'],
    b_guanhuan: ['etiq', '爹教你見了上官怎麼行禮、怎麼稱呼，說京城裡一句話說錯，一家人都要遭殃。']
  },
  zid: {arrest: 'bz_arrest', wanted: 'bz_wanted', caught: 'bz_caught', bounty: ['bz_bounty_thief', 'bz_bounty_bandit', 'bz_bounty_cult']},
  txt: {hideT: '老和尚把你藏進了西山古寺的後院。你剃了頭髮，換上僧衣，每天跟著敲木魚。', tradeOk: ['這一趟貨在京城賣得很好。', '你趕在南方的貨船之前把貨運到了。'], bigOrder: '你帶著作坊的人日夜趕工，工部的活準時交了差。', borrow: '你借了一筆應急的錢，說好秋收時加利息還。', leaseOk: '你把今年的旱情、蝗蟲一樁樁說清楚，莊頭終於答應減兩成。', leaseNo: '莊頭冷笑：「嫌重？多的是人等著種這塊地。」', clothOk: '你把一批貨平安送到，貨款一文不少地收了回來，掌櫃給了你一份辛苦錢。', wantedT: '順天府的海捕文書上畫著你的像。九門都有人盯著，總有一天會有人認出你來。', outlawCar: '綠林', gate: '德勝門外', gov: '順天府衙', cops: '番役', shopN: '大柵欄', date: ['你約{n}去什剎海邊看荷花，{ta}笑得很開心。', '你送了{n}一串冰糖葫蘆，{ta}咬了一口，臉有點紅。', '元宵燈會上，你們在燈下走散又找到了彼此。'], wed: '婚事談成了。花轎抬進了胡同，你和{n}成了親。', meet: ['你在廟會上和{n}撞了個滿懷，{ta}手裡的糖人掉在了地上。你賠了一個，{ta}笑了。', '下起雨來，你和{n}擠在同一個門洞裡躲雨，聊著聊著，雨停了也沒人想走。', '你在琉璃廠的書攤前和{n}同時伸手拿同一本書，兩個人都愣了一下。', '一場堂會上，你和{n}坐在一起聽戲，散場時都記住了對方。', '你在胡同口替{n}趕走了一條惡狗，{ta}說要請你喝碗豆汁兒答謝。', '元宵燈會上人擠人，{n}的燈籠被擠破了，你把自己的那盞給了{ta}。']},
  locT: Object.assign(cp(SZ.locT || {}), {
    pray: ['香煙繚繞，你在佛前站了很久。', '你點了三炷香，心裡靜了不少。', '白塔寺的鈴鐺在風裡叮噹響，一群鴿子從屋簷飛起。', '喇嘛們在大殿裡念經，聲音低沉得像打雷。'],
    news: ['大柵欄人聲鼎沸，你聽了一肚子的消息。', '有人說朝廷又要對北邊用兵，有人說宮裡又出了大事，誰也說不準。', '綢緞莊的掌櫃說，今年南方的漕船晚了一個月。'],
    watch: ['通惠河上漕船一條接一條，糧袋堆得像小山。', '腳夫們扛著糧袋，喊著號子往倉裡運。', '夕陽照在河面上，遠處是京城灰色的城牆。'],
    notice: ['城門口的告示前圍了一群人，識字的人念給不識字的人聽。', '新貼的告示說，嚴禁私自出城去口外買賣。', '告示說某某大人因罪下了詔獄。'],
    trip: ['西山的楓葉紅了，滿山像著了火。', '你站在居庸關下，看著長城像一條灰龍在山脊上爬。', '香山的寺裡，老和尚請你喝了一碗泉水泡的茶。', '你在玉泉山下坐了很久，泉水清得能看見魚。']
  })
};

/* ---------- 北京的物品 ---------- */
Object.assign(FS.IT, {
  bj_hulu: {n: '一串冰糖葫蘆', k: 'c', d: '壓力 -5', use: {s: -5}, p: .03},
  bj_fur: {n: '狐皮襖', k: 'e', d: '冬天不怕冷。健康 +1、魅力 +1', eq: {cha: 1}, p: 5},
  bj_glaze: {n: '一片琉璃瓦', k: 'e', d: '宮裡的瓦，不知怎麼流出來的。運氣 +1', eq: {luk: 1}, p: 1},
});
})();
