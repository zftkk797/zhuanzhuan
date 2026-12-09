// 浮生錄・蘇州：出身、地點、童年行動、職業、組織、物品、名字
FS.places.suzhou = {
  n: '蘇州', reg: '亞洲・大明・南直隸', cur: '兩', zodiac: 'cn', ok: true, region: 'jiangnan', nat: 'ming',
  d: '運河與太湖之間的江南大城，絲綢、書畫、園林與科舉的中心',
  sur: ['沈', '陸', '顧', '張', '周', '吳', '徐', '文', '唐', '錢', '王', '李', '朱', '陳', '范', '申', '潘', '蔣', '袁', '許', '葉', '姚', '汪', '劉', '黃', '楊', '毛', '曹', '嚴', '歸'],
  m: ['承恩', '景和', '文遠', '子安', '明德', '世昌', '汝寧', '仲謙', '元吉', '伯言', '允明', '士衡', '廷玉', '子固', '叔平', '敬之', '季常', '懋德', '守中', '思齊', '大有', '一鳴', '永年', '如松', '茂才', '德甫', '文卿', '孟堅', '仲山', '天錫', '應龍', '時中', '克勤', '紹先', '維楨', '良玉', '少游', '鶴年', '春生', '阿福'],
  f: ['婉清', '素娥', '秀英', '月華', '玉蓮', '淑貞', '惠娘', '采薇', '若蘭', '碧雲', '靜姝', '翠屏', '蕙芳', '湘雲', '巧雲', '雪梅', '瑞芝', '綺霞', '桂英', '寶珠', '小蠻', '阿秀', '春桃', '冬梅', '蓉娘', '錦屏', '素心', '玉簪', '映雪', '銀鈴', '妙常', '紫綃', '珍珠', '香君', '月娥', '綠萍', '杏兒', '金鳳', '畹芳', '靜宜'],
  name: (s, g) => s + g,
  cls: [
    {id: 'tenant', n: '佃農之家', w: 5, wl: 2, life: .8, edu: {m: .12, f: 0}, d: '租種地主的田，一年到頭看天吃飯'},
    {id: 'weaver', n: '機戶之家', w: 3, wl: 6, life: 1, edu: {m: .35, f: .08}, d: '家裡有兩張織機，全家靠絲綢過活'},
    {id: 'shop', n: '市井店家', w: 3, wl: 15, life: 1.2, edu: {m: .7, f: .25}, d: '閶門外開著一間小雜貨鋪'},
    {id: 'boat', n: '船戶之家', w: 2, wl: 4, life: .9, edu: {m: .1, f: .02}, d: '一家人住在船上，在運河上討生活'},
    {id: 'gentry', n: '士紳之家', w: 1, wl: 260, life: 3, edu: {m: 1, f: .7}, heir: 'h_ink', rep: 20, rent: 4, d: '祖上出過舉人，城外有幾百畝田'}
  ],
  shop: ['herb', 'wine', 'sweet', 'ginseng', 'book_classic', 'book_math', 'book_med', 'book_law', 'book_war', 'knife', 'sword', 'staff', 'silk', 'abacus', 'needle', 'brush', 'sz_fan', 'sz_tea'],
  props: [
    {id: 'land1', n: '薄田十畝', d: '每月收租約 0.5 兩', p: 50, inc: .5},
    {id: 'land2', n: '上田十畝', d: '每月收租約 1.1 兩', p: 110, inc: 1.1},
    {id: 'shop1', n: '閶門外店面', d: '每月租金約 2 兩', p: 200, inc: 2},
    {id: 'house', n: '城中宅院', d: '名聲 +10，家用開銷減兩成', p: 320, inc: 0, rep: 10}
  ],
  // 地點與活動：ap = 花費行動力；p = 觸發該地事件卡的機率
  loc: {
    home: {n: '家中', d: '休息、讀書、陪伴家人', acts: [
      {id: 'rest', n: '休養', d: '健康、減壓', fx: {h: 14, s: -12}, tg: 'rest', p: .15},
      {id: 'study', n: '研讀藏書', d: '用行囊裡的書練技能', run: 'studyBook', p: 0},
      {id: 'family', n: '陪伴家人', d: '家人好感上升', run: 'family', p: .35},
      {id: 'make', n: '精心製作', d: '技能到精通可做出可命名的作品', run: 'craftNamed', p: 0}]},
    market: {n: '閶門市集', d: '天下貨物匯聚之地', acts: [
      {id: 'shop', n: '逛市集', d: '買東西，不花行動力', ap: 0, run: 'openShop'},
      {id: 'news', n: '打聽消息', d: '口才，常遇到事', sk: {talk: 3}, p: .75},
      {id: 'stall', n: '擺攤叫賣', d: '經商，賺點小錢', sk: {trade: 4}, run: 'stall', p: .35},
      {id: 'broker', n: '牙行置產', d: '買賣田宅，不花行動力', ap: 0, run: 'openProps'},
      {id: 'pawn', n: '去當鋪典當', d: '缺錢時換點現銀', need: {it: 'silk'}, run: 'pawn'},
      {id: 'resell', n: '收絲轉賣', d: '經商 20：低買高賣', need: {sk: {trade: 20}}, sk: {trade: 4}, run: 'resell', p: .3}]},
    dock: {n: '運河碼頭', d: '漕船、商船、苦力與南來北往的人', acts: [
      {id: 'haul', n: '扛貨打零工', d: '勞作，賺工錢', sk: {labor: 4}, fx: {h: -4, s: 3}, run: 'haul', p: .3},
      {id: 'watch', n: '看船看人', d: '常遇到事', p: .8},
      {id: 'fish', n: '撐船捕魚', d: '勞作、野外', sk: {labor: 2, wild: 3}, run: 'fish', p: .3},
      {id: 'contact', n: '和海上的人接頭', d: '走私集團的人在等你', need: {org: 'smugglers'}, run: 'smuggleJob', p: .2},
      {id: 'dockgang', n: '找腳夫頭子喝酒', d: '碼頭的人脈', need: {flag: 'dock_friend'}, sk: {talk: 3}, fx: {s: -5, w: -.03}, p: .5}]},
    temple: {n: '寒山寺・玄妙觀', d: '香火鼎盛的寺廟與道觀', acts: [
      {id: 'pray', n: '上香祈福', d: '減壓', fx: {s: -8}, sk: {faith: 2}, p: .45},
      {id: 'sermon', n: '聽講經', d: '修行', sk: {faith: 5}, fx: {s: -3}, p: .3},
      {id: 'lot', n: '求一支籤', d: '看看運勢', run: 'lot', p: .2},
      {id: 'sutra', n: '替寺裡抄經', d: '讀寫 20：書畫、修行，有一點香油錢', need: {sk: {read: 20}}, sk: {art: 3, faith: 3}, fx: {w: .15, s: -4}, p: .2},
      {id: 'exorcise', n: '學做法事', d: '儀式（奇幻程度：民間傳說以上）', need: {fl: 2}, sk: {ritual: 5}, p: .4}]},
    yamen: {n: '吳縣縣衙', d: '告示、官司、差役與師爺', acts: [
      {id: 'notice', n: '看告示', d: '常遇到官府的事', p: .8},
      {id: 'lawsuit', n: '旁聽審案', d: '律法', sk: {law: 4}, p: .45},
      {id: 'petition', n: '替人寫狀子', d: '律法 20：賺代書錢', need: {sk: {law: 20, read: 20}}, sk: {law: 3}, run: 'petition', p: .35},
      {id: 'yamenpal', n: '找衙門裡的熟人', d: '打聽官府動向', need: {flag: 'yamen_known'}, sk: {talk: 2, law: 2}, p: .6}]},
    teahouse: {n: '茶樓酒肆', d: '說書、聽曲、談生意', acts: [
      {id: 'tea', n: '喝茶聽書', d: '減壓，常遇到人', fx: {s: -6, w: -.02}, p: .6},
      {id: 'friends', n: '結交朋友', d: '口才、人脈', sk: {talk: 3}, tg: 'social', run: 'socialize', p: .3},
      {id: 'opera', n: '聽崑腔', d: '音律', sk: {music: 4}, fx: {s: -5, w: -.02}, p: .35},
      {id: 'dice', n: '去賭坊', d: '輸贏看運氣', need: {age: [16, 90]}, tg: 'risk', run: 'gamble', p: .2},
      {id: 'tell', n: '說書', d: '口才 30：替茶樓說一段書', need: {sk: {talk: 30}}, sk: {talk: 4}, run: 'tellStory', p: .3},
      {id: 'rehearse', n: '跟戲班排戲', d: '音律', need: {org: 'troupe'}, sk: {music: 6}, fx: {h: -2}, p: .3}]},
    school: {n: '私塾書院', d: '讀書人的地方', acts: [
      {id: 'read', n: '讀書', d: '讀寫、算學（需識字或繳束脩）', run: 'school', p: .3},
      {id: 'ask', n: '請教先生', d: '讀寫、律法', sk: {read: 3, law: 2}, need: {sk: {read: 10}}, p: .4},
      {id: 'mathclass', n: '學算學', d: '算學', need: {sk: {read: 10}}, sk: {math: 5}, p: .2},
      {id: 'medclass', n: '跟老郎中學醫', d: '醫術', need: {sk: {read: 10}}, sk: {med: 5}, fx: {w: -.05}, p: .2}]},
    garden: {n: '園林雅集', d: '文人名士吟詩作畫之處', need: {any: [{flag: 'garden'}, {cls: ['gentry']}, {r: 45}]}, acts: [
      {id: 'poem', n: '吟詩作畫', d: '書畫、名聲', sk: {art: 5, read: 2}, fx: {r: 2}, p: .45},
      {id: 'meet', n: '結交名士', d: '禮儀、人脈', sk: {etiq: 4}, tg: 'social', p: .6},
      {id: 'club', n: '詩社雅集', d: '詩社成員：書畫、名聲', need: {org: 'poets'}, sk: {art: 4, read: 3}, fx: {r: 3, s: -4}, p: .4},
      {id: 'qin', n: '撫琴品茗', d: '音律、減壓', need: {sk: {music: 15}}, sk: {music: 4}, fx: {s: -8}, p: .3}]},
    outside: {n: '虎丘・太湖', d: '城外的山水、荒野與村落', acts: [
      {id: 'trip', n: '踏青遊覽', d: '減壓，常遇到事', fx: {s: -10}, p: .55},
      {id: 'herb', n: '上山採藥', d: '醫術、野外', sk: {med: 2, wild: 4}, run: 'herbs', p: .3},
      {id: 'hunt', n: '打獵', d: '射術、野外', sk: {bow: 4, wild: 3}, fx: {h: -3}, run: 'hunt', p: .35},
      {id: 'drill', n: '在山裡練武', d: '刀劍、長兵、拳腳擇一', need: {any: [{sk: {blade: 10}}, {sk: {fist: 10}}, {sk: {pole: 10}}]}, run: 'drill', fx: {h: -3}, p: .25},
      {id: 'estate', n: '巡視田莊', d: '有田產的人：多收一點租', need: {any: [{cls: ['gentry']}, {land: 1}]}, run: 'estate', p: .35},
      {id: 'temple_far', n: '去靈巖山進香', d: '修行、減壓', sk: {faith: 3}, fx: {s: -10, w: -.05}, p: .4}]}
  },
  // 童年行動（一季一件），依出身不同
  kid: {
    _all: [
      {id: 'k_read', n: '上私塾讀書', d: '讀寫、算學', at: 'school', need: {edu: 1}, sk: {read: 6, math: 3}, fx: {s: 3}},
      {id: 'k_sneak', n: '在學堂窗外偷聽', d: '偷學讀寫', at: 'school', need: {edu: 0}, sk: {read: 3}, fx: {s: 4}, tg: 'risk'},
      {id: 'k_play', n: '和街坊孩子玩', d: '魅力、拳腳、減壓', at: 'street', sk: {fist: 2, talk: 2}, fx: {s: -10, cha: 1}, tg: 'social'},
      {id: 'k_friend', n: '找青梅竹馬玩', d: '感情、減壓', at: 'street', need: {rel: '青梅竹馬'}, fx: {s: -8}, sk: {talk: 2}, love: {key: 'friend0', d: 8}, tg: 'social'},
      {id: 'k_mom', n: '跟娘學針線家務', d: '工藝、烹飪', at: 'home', need: {npc: '母親'}, sk: {craft: 3, cook: 3}, love: {rel: '母親', d: 4}},
      {id: 'k_dad', n: '跟在爹身邊幫忙', d: '學爹的本事', at: 'home', need: {npc: '父親'}, run: 'kidDad', love: {rel: '父親', d: 4}},
      {id: 'k_wushi', n: '跟武師練拳', d: '拳腳、體能', at: 'street', need: {flag: 'wushi_student'}, sk: {fist: 7}, fx: {str: 1, h: -2}},
      {id: 'k_rich', n: '去大宅找小姐玩', d: '禮儀、見識', at: 'garden', need: {flag: 'garden'}, sk: {etiq: 4, read: 2}, fx: {s: -4}},
      {id: 'k_music', n: '跟瞎眼老伯學二胡', d: '音律', at: 'street', need: {sk: {music: 3}}, sk: {music: 5}},
      {id: 'k_gang', n: '跟巷子裡的大孩子混', d: '潛行、詐術，名聲會變差', at: 'street', need: {flag: 'street_gang'}, sk: {stealth: 5, guile: 4}, fx: {r: -2, s: -4}, tg: 'take'},
      {id: 'k_teach', n: '教弟妹認字', d: '讀寫、口才', at: 'home', need: {rel: ['兄弟', '姊妹'], sk: {read: 12}}, sk: {read: 2, talk: 3}, love: {rel: ['兄弟', '姊妹'], d: 6}},
      {id: 'k_herb', n: '上山採藥草', d: '醫術、野外', at: 'field', need: {age: [10, 15]}, sk: {med: 3, wild: 4}},
      {id: 'k_foreign', n: '去碼頭找番船水手', d: '外語', at: 'river', need: {flag: 'saw_foreigner'}, sk: {lang: 5}},
      {id: 'k_orphan', n: '在親戚家做雜活', d: '寄人籬下，勞作、毅力', at: 'home', need: {alone: 1}, sk: {labor: 4}, fx: {wil: 2, s: 5}, tg: 'work'}],
    tenant: [
      {id: 'k_field', n: '下田幫忙', d: '勞作、毅力', at: 'field', sk: {labor: 6}, fx: {wil: 1, s: 2}, tg: 'work'},
      {id: 'k_cow', n: '放牛撿柴', d: '野外', at: 'field', sk: {wild: 5, labor: 2}, fx: {s: -2}}],
    weaver: [
      {id: 'k_loom', n: '學繅絲織布', d: '工藝', at: 'home', sk: {craft: 6}, fx: {s: 2}, tg: 'work'},
      {id: 'k_deliver', n: '跟大人送貨', d: '口才、經商', at: 'market', sk: {talk: 3, trade: 3}}],
    shop: [
      {id: 'k_counter', n: '看店算帳', d: '算學、經商', at: 'market', sk: {math: 5, trade: 4}, tg: 'work'},
      {id: 'k_errand', n: '跑腿送東西', d: '口才', at: 'market', sk: {talk: 4}, fx: {cha: 1}}],
    boat: [
      {id: 'k_pole', n: '撐船捕魚', d: '勞作、野外', at: 'river', sk: {labor: 4, wild: 4}, tg: 'work'},
      {id: 'k_stories', n: '在碼頭聽船工講故事', d: '口才、外語', at: 'river', sk: {talk: 3, lang: 2}, fx: {s: -4}}],
    gentry: [
      {id: 'k_calli', n: '臨帖習字', d: '書畫、讀寫', at: 'home', sk: {art: 5, read: 3}, fx: {s: 3}},
      {id: 'k_qin', n: '學琴學棋', d: '音律', at: 'home', sk: {music: 5}, fx: {s: -2}},
      {id: 'k_visit', n: '隨長輩拜客', d: '禮儀', at: 'garden', sk: {etiq: 6}, fx: {s: 3}}]
  },
  // 出身專屬的成年行動（家業）
  clsAct: {
    tenant: [
      {id: 'c_t_lease', n: '跟地主談租約', d: '口才：爭取減租', run: 'leaseTalk', p: .3},
      {id: 'c_t_odd', n: '農閒進城打短工', d: '勞作，多賺一點', sk: {labor: 3}, fx: {w: .35, h: -4}, tg: 'work', p: .3},
      {id: 'c_t_mutual', n: '和佃戶們聚在一起', d: '人脈；可能一起抗租', sk: {talk: 3, lead: 2}, fx: {s: -4}, p: .55, at: 'tenantmeet'},
      {id: 'c_t_borrow', n: '向地主借糧', d: '應急，但要還利息', need: {w: [0, 3]}, run: 'borrowGrain', p: .2}],
    weaver: [
      {id: 'c_w_order', n: '接綢緞莊的大單', d: '工藝檢定，做成了收入翻倍', run: 'bigOrder', p: .25},
      {id: 'c_w_loom', n: '添一張織機', d: '花 25 兩，之後每月多一份收入（最多三張）', need: {w: 25, looms: 3}, run: 'newLoom', p: 0},
      {id: 'c_w_guild', n: '去機房公所', d: '機戶同業的人脈', sk: {trade: 2, talk: 2}, p: .55, at: 'guildhall'},
      {id: 'c_w_pattern', n: '琢磨新花樣', d: '工藝、書畫', sk: {craft: 4, art: 3}, p: .2}],
    shop: [
      {id: 'c_s_stock', n: '去鄉下進貨', d: '經商檢定，進得好賣得好', run: 'restock', p: .3},
      {id: 'c_s_mind', n: '顧店', d: '穩定的小收入', sk: {trade: 2, math: 2}, run: 'mindShop', p: .4, at: 'shopfront'},
      {id: 'c_s_debt', n: '上門收賒帳', d: '口才檢定', run: 'collectDebt', p: .25},
      {id: 'c_s_expand', n: '擴充店面', d: '花 60 兩，之後每月多收一份利潤', need: {w: 60, not: 'bigShop'}, run: 'expandShop', p: 0}],
    boat: [
      {id: 'c_b_ferry', n: '跑船載客', d: '穩定的船錢', sk: {labor: 2, wild: 2}, run: 'ferry', p: .4, at: 'boatlife'},
      {id: 'c_b_night', n: '夜裡替人運貨', d: '不問貨是什麼，錢多但有風險', tg: 'risk', run: 'nightCargo', p: .25},
      {id: 'c_b_gang', n: '和船家們聚在河灣', d: '水上的人脈與消息', sk: {talk: 3}, fx: {s: -5}, p: .55, at: 'boatlife'}],
    gentry: [
      {id: 'c_g_banquet', n: '宴請賓客', d: '花 3 兩，禮儀、名聲、人脈', need: {w: 3}, run: 'banquet', p: .45, at: 'gentrylife'},
      {id: 'c_g_official', n: '打點官府', d: '花 5 兩，換來衙門的交情', need: {w: 5}, run: 'bribeYamen', p: .3},
      {id: 'c_g_clan', n: '主持族中事務', d: '統御、名聲；族人會來求助', sk: {lead: 4, etiq: 2}, fx: {r: 2}, p: .55, at: 'gentrylife'},
      {id: 'c_g_charity', n: '開粥廠濟貧', d: '花 4 兩，大幅提高名聲', need: {w: 4}, tg: 'give', run: 'charity', p: .2}]
  },
  // 職業：req = 解鎖條件；fem = 女性的處境（ok 可走、only 只限女性、no 不容、disguise 女扮男裝、widow 守寡經營、gossip 頂著閒話）
  car: [
    {id: 'farm', n: '種田', r: ['佃農', '自耕農', '小地主'], k: 'labor', pay: .7, fem: 'ok', d: '種稻養蠶，靠天吃飯', req: {}},
    {id: 'weave', n: '織造', r: ['學徒', '織工', '機戶'], k: 'craft', pay: 1, fem: 'ok', d: '蘇州絲綢名滿天下', req: {sk: {craft: 15}}, hint: '工藝 15'},
    {id: 'embroid', n: '刺繡', r: ['繡娘', '巧手', '名繡'], k: 'art', pay: 1.1, fem: 'only', d: '蘇繡細如髮絲，名繡一幅抵得上一畝田', req: {sk: {craft: 10, art: 10}}, hint: '工藝 10、書畫 10'},
    {id: 'clerk', n: '店舖夥計', r: ['學徒', '夥計', '掌櫃'], k: 'trade', pay: 1, fem: 'gossip', d: '從學徒熬起，有天也許能當掌櫃', req: {sk: {math: 10}}, hint: '算學 10'},
    {id: 'merchant', n: '行商', r: ['小販', '行商', '坐賈', '大商人'], k: 'trade', pay: 1.8, fem: 'widow', d: '南北貨物，往來運河', req: {sk: {trade: 25}, w: 20}, hint: '經商 25、本錢 20 兩'},
    {id: 'sea', n: '海上走私', r: ['水手', '船頭', '海商'], k: 'trade', pay: 3.5, fem: 'disguise', hidden: 1, d: '海禁之下，出海就是殺頭的買賣；開海之後才成正經生意', req: {flag: 'smuggler'}, hint: '要有人引路'},
    {id: 'exam', n: '讀書應舉', r: ['童生', '秀才', '舉人', '進士'], k: 'read', pay: .3, fem: 'disguise', exam: 1, d: '十年寒窗，一舉成名。三年一試，靠「應試」晉級', req: {sk: {read: 30}}, hint: '讀寫 30'},
    {id: 'tutor', n: '教書', r: ['蒙師', '塾師', '西席'], k: 'read', pay: .9, fem: 'gossip', d: '教孩子識字。女子可當閨塾師，教大戶人家的小姐', req: {sk: {read: 45}}, hint: '讀寫 45'},
    {id: 'doctor', n: '行醫', r: ['藥童', '郎中', '名醫'], k: 'med', pay: 1.3, fem: 'ok', d: '懸壺濟世。無錫的談允賢就是一位女醫', req: {sk: {med: 25}}, hint: '醫術 25'},
    {id: 'midwife', n: '穩婆', r: ['幫手', '穩婆', '老娘'], k: 'med', pay: 1, fem: 'only', d: '接生、照料產婦，誰家都少不了', req: {sk: {med: 15}, age: [25, 90]}, hint: '醫術 15、25 歲以上'},
    {id: 'painter', n: '賣畫', r: ['畫匠', '畫師', '名家'], k: 'art', pay: 1, fem: 'gossip', d: '吳門畫派的故鄉。仇英出身漆工，也成了名家', req: {sk: {art: 30}}, hint: '書畫 30'},
    {id: 'runner', n: '衙役', r: ['白役', '捕快', '捕頭'], k: 'fist', pay: .9, fem: 'no', d: '在縣衙當差，抓賊、押送、跑腿，也能撈點油水', req: {sk: {fist: 20}}, hint: '拳腳 20'},
    {id: 'advisor', n: '幕友', r: ['書辦', '刑名幕友', '大幕賓'], k: 'law', pay: 2, fem: 'disguise', hidden: 1, d: '官老爺背後真正懂律例的人', req: {sk: {law: 40, read: 40}}, hint: '律法與讀寫都要高'},
    {id: 'boatman', n: '船家', r: ['船夫', '船老大'], k: 'labor', pay: .8, fem: 'ok', d: '在運河和太湖上載客運貨。蘇州的船娘也很有名', req: {sk: {labor: 15}}, hint: '勞作 15'},
    {id: 'inn', n: '茶樓酒肆', r: ['跑堂', '掌灶', '老闆'], k: 'cook', pay: 1.1, fem: 'ok', d: '迎來送往，消息最靈通', req: {sk: {cook: 15}}, hint: '烹飪 15'},
    {id: 'actor', n: '崑腔戲班', r: ['學戲', '角兒', '名伶'], k: 'music', pay: 1.2, fem: 'ok', d: '水磨調正在蘇州一帶興起', req: {sk: {music: 25}, y: 1550}, hint: '音律 25，崑腔興起之後'},
    {id: 'courtesan', n: '青樓名妓', r: ['清倌', '紅牌', '名妓'], k: 'music', pay: 3, fem: 'only', hidden: 1, d: '才藝雙全，往來皆是文人雅士；名聲卻永遠洗不乾淨', req: {a: {cha: 55}, sk: {music: 25, read: 15}}, hint: '要有出眾的容貌與才藝'},
    {id: 'matchmaker', n: '媒婆', r: ['跑腿', '媒婆', '官媒'], k: 'talk', pay: .9, fem: 'only', d: '一張嘴說成千門親', req: {sk: {talk: 30}, age: [28, 90]}, hint: '口才 30、28 歲以上'},
    {id: 'guard', n: '護院武師', r: ['護院', '教頭', '鏢頭'], k: 'blade', pay: 1.2, fem: 'disguise', d: '替大戶看家護院，押送貨物', req: {sk: {blade: 25}}, hint: '刀劍 25'},
    {id: 'thief', n: '偷兒', r: ['小賊', '飛賊', '賊王'], k: 'stealth', pay: 1.4, fem: 'ok', hidden: 1, d: '來無影去無蹤；被抓到就是一頓板子，或更糟', req: {sk: {stealth: 25}}, hint: '身手要夠靈巧'},
    {id: 'monk', n: '出家', r: ['沙彌', '比丘', '住持'], k: 'faith', pay: .4, fem: 'ok', cel: 1, d: '剃度出家，青燈古佛。女子可為尼', req: {sk: {faith: 20}}, hint: '修行 20'},
    {id: 'taoist', n: '道士', r: ['道童', '法師', '高功'], k: 'ritual', pay: 1, fem: 'gossip', d: '畫符驅邪、做法事。真有沒有用，就看你信不信', req: {sk: {ritual: 20}, fl: 2}, hint: '儀式 20（奇幻程度：民間傳說以上）'},
    {id: 'official', n: '為官', r: ['知縣', '知府', '布政使'], k: 'law', pay: 8, fem: 'disguise', d: '食君之祿，擔君之憂', req: {flag: 'jinshi'}, hint: '考中進士'}
  ],
  // 職業專長行動
  sp: {
    merchant: {n: '跑一趟貨', d: '花一點本錢，結果看運氣與經商', run: 'tradeRun'},
    sea: {n: '出一趟海', d: '高風險、高報酬', run: 'seaRun'},
    doctor: {n: '出診', d: '醫術檢定，救人得名聲', run: 'visitPatient'},
    midwife: {n: '接生', d: '醫術檢定，母子平安就有謝禮', run: 'deliverBaby'},
    painter: {n: '作畫求售', d: '書畫檢定', run: 'sellPainting'},
    courtesan: {n: '設宴待客', d: '音律、口才檢定，會結識權貴', run: 'salon'},
    thief: {n: '夜裡行竊', d: '潛行檢定，失手會被抓', run: 'steal'},
    matchmaker: {n: '說一門親', d: '口才檢定，成了有謝媒錢', run: 'match'},
    runner: {n: '捉拿盜賊', d: '拳腳檢定，會打起來', run: 'catchThief'},
    taoist: {n: '開壇作法', d: '儀式檢定', run: 'ritual'}
  },
  orgs: {
    clan: {n: '宗族祠堂', d: '同姓族人互相扶持，也互相約束'},
    poets: {n: '吳中詩社', d: '文人雅集，出入園林'},
    guild: {n: '織造同業', d: '機戶與織工的互助組織'},
    troupe: {n: '崑腔戲班', d: '學戲、唱戲、跑碼頭'},
    smugglers: {n: '海上走私集團', d: '海禁之下的地下網絡'}
  }
};


// 地點活動的描述文字、童年跟著爹學的本事、各處用語
FS.places.suzhou.locT = {
  rest: ['好好睡了幾天，身子輕快多了。', '在家喝茶、曬太陽，什麼也不想。', '你把院子裡的花草整理了一遍，心也跟著靜了。', '下了幾天雨，你窩在家裡聽雨聲。'],
  pray: ['香煙繚繞，你在佛前站了很久。', '你點了三炷香，心裡靜了不少。', '寒山寺的鐘聲響起，一群鴿子從屋簷飛起。', '你在觀音殿前許了個願，沒告訴任何人。'],
  sermon: ['老和尚講的道理，你似懂非懂，卻記住了幾句。', '講經的和尚聲音很輕，滿堂的人都屏著氣聽。', '今天講的是《金剛經》，「凡所有相，皆是虛妄」。'],
  news: ['市集裡人聲鼎沸，你聽了一肚子的消息。', '布莊老闆說，松江的棉布今年又漲價了。', '有人說北邊又在打仗，有人說南邊來了番船，誰也說不準。', '你在牙行門口聽人議論誰家的田又賣了。'],
  watch: ['一艘艘漕船從北邊下來，碼頭上忙成一片。', '一群腳夫喊著號子，把米包扛上岸。', '一艘官船靠岸，差役們吆喝著把閒人趕開。', '夕陽照在運河上，船帆一片金黃。'],
  notice: ['告示牆前圍了一群人，識字的人唸給不識字的人聽。', '新貼的告示說，嚴禁私鑄銅錢。', '告示說今年要清丈田畝，鄉下人都在發愁。'],
  lawsuit: ['堂上的知縣拍了驚堂木，兩造吵得面紅耳赤。', '今天審的是一樁偷牛案，審了一上午才弄清楚牛是自己跑掉的。', '師爺在知縣耳邊低聲說了幾句，案子就判了。'],
  tea: ['說書先生講到精采處，滿堂喝采。', '鄰桌的商人在抱怨稅卡太多。', '茶博士提著長嘴銅壺，一道水線穩穩落進碗裡。'],
  opera: ['台上的旦角一開口，滿座都安靜了。', '今天唱的是《琵琶記》，台下有人抹眼淚。', '笛聲一起，你跟著輕輕打起了拍子。'],
  poem: ['你寫了一首詩，有人點頭，有人沉吟。', '大家以荷花為題，你寫了半天只得兩句。', '你畫了一幅小景，主人說要裱起來。'],
  meet: ['園子裡的名士談詩論畫，你在一旁仔細聽著。', '你和一位老翰林聊了半天書法。', '席上有人說起朝中的事，大家都放低了聲音。'],
  trip: ['山上的風很涼，你在虎丘塔下坐了一下午。', '太湖上煙波浩渺，幾隻白鷺掠過水面。', '你走過幾個村子，田裡的稻子正黃。', '石湖邊的楓葉紅了。'],
  ask: ['先生替你講解了幾處疑難。', '先生說你的文章太浮，要多讀古文。']
};
FS.places.suzhou.kidDad = {tenant: ['labor', '跟著爹下田，學會了怎麼插秧、怎麼看天色。'], weaver: ['craft', '爹教你怎麼調絲、怎麼看經緯。'], shop: ['trade', '爹讓你站在櫃台後面，看他怎麼招呼客人、怎麼殺價。'], boat: ['wild', '爹教你看水流、辨風向。'], gentry: ['etiq', '爹帶你去拜見族中長輩，教你怎麼行禮應對。']};
FS.places.suzhou.txt = {leaseOk: '你把今年的旱情、蟲害一樁樁說給管事聽，地主終於答應減兩成租。往後幾年，日子鬆了一點。', leaseNo: '管事冷笑：「嫌租重？多的是人等著佃這塊地。」', clothOk: '你替布莊把一批貨送到了常熟，貨款一文不少地收了回來，掌櫃給了你一份辛苦錢。', wantedT: '你成了海捕文書上的人。城門口貼著你的畫像，畫得不太像，但總有一天會有人認出來。',tradeOk: '這一趟貨在杭州賣得很好。', bigOrder: '你帶著家裡的織機日夜趕工，二十匹綢緞準時交貨，綢緞莊老闆很滿意。', borrow: '地主借了你兩石米，說好秋收時還三石。', gate: '閶門外', gov: '衙門', cops: '捕快', shopN: '閶門市集', date: ['你約{n}去虎丘看燈，{ta}笑得很開心。', '你送了{n}一把扇子，{ta}收下了，臉有點紅。', '你們在山塘街上走了一個下午，誰也沒提要回家。'], wed: '婚事談成了。花轎抬過了閶門，你和{n}成親。'};
FS._mark = {cards: FS.cards.length, baby: FS.baby.length};

FS.IT.sz_fan = {n: '蘇扇', k: 'e', d: '裝備：魅力 +2', eq: {cha: 2}, p: .6};
FS.IT.sz_tea = {n: '虎丘茶', k: 'c', d: '壓力 -10', use: {s: -10}, p: .5};
