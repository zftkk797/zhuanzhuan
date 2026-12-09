// 小房間：時代之外，屬於玩家本人的房間。這裡只放資料；程式在 room.js。
// 擺設依「活過的城市」解鎖；每一輩子結束時挑三件遺物帶回來，擺上陳列架的遺物會給之後的每個新角色一點起始加成。
// 年代查證（2026-12-09）：伊茲尼克青花約 1490 年起（Wikipedia: Iznik pottery）；佛羅倫斯 15 世紀末改流行雕花貼金的嫁妝箱（Wikipedia: Cassone）；
// 寧波朱金漆木雕明清以來廣用於床、轎、陳設（中國非物質文化遺產網）；德化白瓷明代起燒（Wikipedia: Blanc-de-Chine）。
FS.ROOM = {
  slots: {wall: '牆上', desk: '案上', floor: '地上', window: '窗邊', corner: '角落'},
  // 擺設：slot 位置、city 解鎖城市（沒有就是預設）、t 房間描述裡的一句話
  decor: {
    w0: {slot: 'wall', n: '素牆', t: '粉白的土牆上什麼也沒掛。'},
    d0: {slot: 'desk', n: '舊木桌', t: '一張舊木桌，桌上一盞油燈。'},
    f0: {slot: 'floor', n: '青磚地', t: '地上鋪著磨得發亮的青磚。'},
    n0: {slot: 'window', n: '木格窗', t: '一扇木格窗，窗外的天色看不出是哪個年代。'},
    c0: {slot: 'corner', n: '空角落', t: '角落空著。'},
    // 蘇州
    sz_scroll: {slot: 'wall', city: 'suzhou', n: '吳門山水立軸', t: '牆上掛著一幅吳門畫派的山水立軸，淡墨畫的是虎丘。'},
    sz_desk: {slot: 'desk', city: 'suzhou', n: '蘇作書案', t: '一張蘇州匠人做的書案，線條簡淨，案上擱著湖筆和硯台。'},
    sz_rock: {slot: 'corner', city: 'suzhou', n: '太湖石', t: '角落立著一塊太湖石，孔竅玲瓏。'},
    // 京都
    ky_shoji: {slot: 'window', city: 'kyoto', n: '障子', t: '窗換成了糊紙的障子，透進來的光柔得像水。'},
    ky_toko: {slot: 'wall', city: 'kyoto', n: '禪僧墨跡', t: '牆上掛著一幅禪僧的墨跡，底下插著一枝立花。'},
    ky_kama: {slot: 'desk', city: 'kyoto', n: '鐵茶釜', t: '案上一只鐵茶釜，旁邊擱著竹茶筅。'},
    ky_tatami: {slot: 'floor', city: 'kyoto', n: '疊蓆', t: '地上鋪了幾張疊蓆，走上去沒有聲音。'},
    // 佛羅倫斯
    fl_chest: {slot: 'corner', city: 'florence', n: '貼金嫁妝箱', t: '角落一只雕花貼金的胡桃木嫁妝箱，箱面刻著古羅馬的花環。'},
    fl_tondo: {slot: 'wall', city: 'florence', n: '聖母圓畫', t: '牆上掛著一幅圓形的聖母子畫，金框已經有點暗了。'},
    fl_jar: {slot: 'desk', city: 'florence', n: '錫釉陶罐', t: '案上一只錫釉陶罐，白底上畫著藍色的葉紋。'},
    // 伊斯坦堡
    is_rug: {slot: 'floor', city: 'istanbul', n: '安納托利亞地毯', t: '地上鋪著一張安納托利亞的羊毛地毯，紅底藍紋。'},
    is_plate: {slot: 'desk', city: 'istanbul', n: '伊茲尼克青花盤', t: '案上一只伊茲尼克的青花陶盤，捲草紋細得像頭髮。'},
    is_sedir: {slot: 'corner', city: 'istanbul', n: '靠牆長榻', t: '靠牆一張鋪了軟墊的長榻，坐下去就不想起來。'},
    // 北京
    bj_vase: {slot: 'desk', city: 'beijing', n: '景泰藍小瓶', t: '案上一只景泰藍小瓶，藍地上掐著金絲纏枝花。'},
    bj_censer: {slot: 'corner', city: 'beijing', n: '銅香爐', t: '角落的香几上一只銅爐，據說是宣德年間的爐子。'},
    bj_map: {slot: 'wall', city: 'beijing', n: '京城輿圖', t: '牆上掛著一張京城輿圖，九門的名字寫得密密麻麻。'},
    // 泉州
    qz_guanyin: {slot: 'desk', city: 'quanzhou', n: '德化白瓷觀音', t: '案上供著一尊德化白瓷的小觀音，白得像凝脂。'},
    qz_pipa: {slot: 'wall', city: 'quanzhou', n: '南音琵琶', t: '牆上掛著一把南音琵琶，是要橫抱著彈的那種。'},
    qz_compass: {slot: 'window', city: 'quanzhou', n: '航海針盤', t: '窗台上擱著一只航海用的針盤，針還指著南方。'},
    // 寧波
    nb_cabinet: {slot: 'corner', city: 'ningbo', n: '朱金漆木雕櫃', t: '角落一只朱金漆木雕的小櫃，紅底貼金，雕滿了戲文人物。'},
    nb_fish: {slot: 'window', city: 'ningbo', n: '黃魚鯗', t: '窗邊掛著一串曬乾的黃魚鯗，鹹香味淡淡的。'},
    nb_bowl: {slot: 'desk', city: 'ningbo', n: '越窯青瓷碗', t: '案上一只越窯青瓷的老碗，是好幾個朝代以前的東西了。'}
  },
  // 每座城的紀念物（活過那座城才會出現在遺物候選裡）
  keep: {
    suzhou: {n: '一柄蘇繡團扇', eff: {sk: {art: 4}}},
    kyoto: {n: '一只舊茶碗', eff: {sk: {etiq: 4}}},
    florence: {n: '一本複式記帳的帳簿', eff: {sk: {math: 4}}},
    istanbul: {n: '一塊伊茲尼克花磚', eff: {sk: {trade: 4}}},
    beijing: {n: '一本書坊刻的時文選', eff: {sk: {read: 4}}},
    quanzhou: {n: '一枚番商的銀幣', eff: {sk: {lang: 4}}},
    ningbo: {n: '一包黃魚鯗', eff: {sk: {cook: 4}}}
  },
  // 職業紀念物：依職業的主技能
  carKeep: {labor: '鋤頭', craft: '工具箱', art: '畫筆', trade: '帳簿', read: '書箱', law: '印信', med: '藥箱', music: '琴', cook: '菜刀', talk: '摺扇', etiq: '禮服', lead: '令旗', faith: '念珠', ritual: '法鈴', blade: '佩刀', pole: '長槍', fist: '護腕', bow: '弓', ride: '馬鞍', guile: '骰子', stealth: '軟底鞋', wild: '斗笠', lang: '番語冊子', math: '算盤', gun: '火銃'},
  // 加成上限（全部陳列的遺物合計）
  cap: {a: 5, sk: 10, r: 10, wp: 25},
  // 陳列架格數：3 格起，每過三輩子多一格，最多 8 格
  shelf: n => Math.min(8, 3 + Math.floor(n / 3)),
  keepMax: 60
};
