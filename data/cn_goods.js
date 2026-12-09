// 轉轉・名產買賣（FS.GOODS）
// from：產地（在這裡買，價錢打八折左右）；want：哪裡特別想要（城 id、地區代號或國家），倍數乘在 p 上；其他地方用 base（預設 1.3）。
// p 是產地的基本價（兩／單位）。價錢每季浮動 ±15%，賣多了會掉價。依據見 notes/china_cities.md「名產」一節。
FS.GOODS = {
  // 江南
  sz_xiu: {n: '蘇繡', u: '幅', p: 2.2, from: ['suzhou'], d: '蘇州繡娘的雙面繡，花鳥細得像真的', want: {beijing: 2.4, north: 2, northwest: 2.1, southwest: 2.2, ming: 1.5}},
  sj_bu: {n: '松江標布', u: '疋', p: .35, from: ['songjiang'], d: '「衣被天下」的棉布，北方和邊鎮都靠它過冬', want: {north: 2.3, northwest: 2.6, datong: 2.9, liaoyang: 2.8, beijing: 2.2, jiangnan: 1}},
  nj_yunjin: {n: '雲錦', u: '疋', p: 3.5, from: ['nanjing'], d: '金線織出來的錦，宮裡和王府都用它', want: {beijing: 2.2, kaifeng: 2.1, taiyuan: 2, xian: 2, chengdu: 1.6, guilin: 2, nanchang: 1.9}},
  hz_tea: {n: '龍井茶', u: '斤', p: .4, from: ['hangzhou'], d: '西湖邊山上採的新茶', want: {beijing: 2.3, north: 2, northwest: 2, liaoyang: 2.4}},
  hz_shan: {n: '杭扇', u: '把', p: .25, from: ['hangzhou'], d: '杭州扇匠做的摺扇，扇面能題字作畫', want: {beijing: 2.2, north: 1.9, lingnan: 1.8}},
  yz_salt: {n: '淮鹽（私鹽）', u: '包', p: .3, from: ['yangzhou'], d: '沒有鹽引的私鹽。湖廣、江西的鹽價高得嚇人，可是被查到要坐牢', want: {central: 3, hankou: 3.2, nanchang: 3, jingdezhen: 2.8, jiangnan: 1.2}, risk: 1},
  hzh_mo: {n: '徽墨', u: '錠', p: .5, from: ['huizhou'], d: '歙縣墨匠製的松煙墨，讀書人求之不得', want: {beijing: 2.6, nanjing: 2.2, xian: 2.2, kaifeng: 2.1, jinan: 2, chengdu: 2.1}},
  hzh_yan: {n: '歙硯', u: '方', p: 1.2, from: ['huizhou'], d: '婺源龍尾山的石頭琢的硯台', want: {beijing: 2.4, nanjing: 2, north: 2, northwest: 2}},
  nb_xiang: {n: '黃魚鯗', u: '擔', p: .4, from: ['ningbo'], d: '舟山漁場的黃魚曬成的魚乾', want: {hangzhou: 1.8, suzhou: 1.8, nanjing: 1.9, central: 2.2, huizhou: 2.3}},
  // 北方
  tj_salt: {n: '長蘆鹽（私鹽）', u: '包', p: .25, from: ['tianjin'], d: '長蘆鹽場的私鹽，河南、山西一帶要得很', want: {kaifeng: 2.8, taiyuan: 2.6, north: 1.8}, risk: 1},
  lq_mian: {n: '棉花', u: '擔', p: .5, from: ['linqing', 'kaifeng'], d: '山東、河南的棉花，裝船南下給江南人紡紗織布', want: {jiangnan: 2, songjiang: 2.3, suzhou: 2.1, central: 1.6}},
  jn_ejiao: {n: '東阿阿膠', u: '斤', p: 1, from: ['jinan'], d: '用東阿井水熬的驢皮膠，補血的上品', want: {jiangnan: 2.2, minyue: 2.4, lingnan: 2.5, central: 2}},
  kf_yao: {n: '懷慶藥材', u: '包', p: .6, from: ['kaifeng'], d: '懷慶府的山藥、地黃、牛膝、菊花，四大懷藥', want: {jiangnan: 2, lingnan: 2.2, minyue: 2.1, beijing: 1.6}},
  ly_shen: {n: '人參', u: '兩', p: 3, from: ['liaoyang'], d: '女真人從長白山挖來、在馬市上換到的人參', want: {beijing: 2.2, jiangnan: 2.8, suzhou: 3, yangzhou: 3, minyue: 2.6, lingnan: 2.6}},
  ly_diao: {n: '貂皮', u: '張', p: 2.5, from: ['liaoyang'], d: '關外的紫貂皮，做一件皮襖要幾十張', want: {beijing: 2.4, jiangnan: 2.3, nanjing: 2.5, yangzhou: 2.6}},
  // 山陝
  ty_fen: {n: '汾酒', u: '罈', p: .4, from: ['taiyuan'], d: '汾州杏花村一帶釀的燒酒', want: {beijing: 2, north: 1.8, datong: 2.2, liaoyang: 2.3}},
  ty_tie: {n: '山西鐵鍋', u: '口', p: .3, from: ['taiyuan'], d: '陽城、潞安的生鐵鍋。邊外的人最缺這個', want: {datong: 2.6, liaoyang: 2.4, north: 1.6}},
  dt_qi: {n: '渾源黃芪', u: '斤', p: .4, from: ['datong'], d: '恆山腳下長的黃芪，補氣的好藥', want: {jiangnan: 2.2, lingnan: 2.4, minyue: 2.2, central: 2}},
  dt_pi: {n: '馬市皮貨', u: '張', p: .8, from: ['datong'], y: 1571, d: '俺答封貢、開了馬市以後，蒙古人用來換布和鍋的羊皮、狐皮', want: {jiangnan: 2.3, beijing: 1.9, central: 2.1, minyue: 2.5}},
  xa_pi: {n: '同州羊皮', u: '張', p: .5, from: ['xian'], d: '關中的灘羊皮，又輕又暖', want: {jiangnan: 2.2, central: 2, minyue: 2.4, lingnan: 2.5, beijing: 1.6}},
  // 閩粵桂
  qz_hu: {n: '胡椒', u: '斤', p: .6, from: ['quanzhou', 'zhangzhou', 'guangzhou'], d: '南洋來的胡椒，北方人做菜、入藥都要用', want: {north: 2.4, beijing: 2.6, northwest: 2.5, central: 2, southwest: 2.2}},
  qz_ci: {n: '德化白瓷', u: '件', p: .5, from: ['quanzhou'], d: '德化窯燒的白瓷，像象牙一樣溫潤', want: {beijing: 2, north: 1.9, jiangnan: 1.6}},
  zz_fan: {n: '西洋番貨', u: '件', p: 1.2, from: ['zhangzhou'], y: 1567, d: '月港回來的船帶的玻璃、自鳴鐘零件、番布', want: {jiangnan: 2.4, suzhou: 2.6, nanjing: 2.6, beijing: 2.8, north: 2.2}},
  fz_long: {n: '龍眼乾', u: '斤', p: .3, from: ['fuzhou', 'quanzhou'], d: '福州、興化一帶曬的桂圓乾', want: {north: 2.3, jiangnan: 1.8, northwest: 2.4, beijing: 2.4}},
  fz_shoushan: {n: '壽山石', u: '方', p: .9, from: ['fuzhou'], d: '福州北邊壽山出的石頭，文人拿來刻印章', want: {jiangnan: 2.2, nanjing: 2.4, beijing: 2.5, huizhou: 2.2}},
  gz_sumu: {n: '蘇木香料', u: '擔', p: .9, from: ['guangzhou'], d: '番舶運來的蘇木、沉香、檀香', want: {jiangnan: 2.2, nanjing: 2.4, beijing: 2.5, central: 2}},
  gz_guo: {n: '佛山鐵鍋', u: '口', p: .3, from: ['guangzhou'], d: '佛山鑄的鐵鍋，薄而耐用，番商也搶著買', want: {southwest: 1.9, minyue: 1.6, jiangnan: 1.5}},
  gl_gui: {n: '肉桂', u: '斤', p: .3, from: ['guilin'], d: '廣西山裡剝的桂皮', want: {jiangnan: 2.2, north: 2.4, beijing: 2.4, central: 1.8}},
  // 江西・湖廣
  jdz_ci: {n: '青花瓷', u: '件', p: .6, from: ['jingdezhen'], d: '民窯燒的青花碗盤', want: {zhangzhou: 2.6, guangzhou: 2.5, quanzhou: 2.4, ningbo: 2.2, beijing: 2, north: 1.9, northwest: 2.1, southwest: 2}},
  nc_xiabu: {n: '夏布', u: '疋', p: .4, from: ['nanchang'], d: '苧麻織的夏布，穿在身上涼快', want: {jiangnan: 1.9, north: 2.1, beijing: 2.2}},
  hk_mi: {n: '湖廣米', u: '石', p: .5, from: ['hankou'], d: '「湖廣熟，天下足」，順江而下的米船', want: {jiangnan: 1.8, suzhou: 2, songjiang: 2, huizhou: 2.1, minyue: 1.9}},
  // 西南
  cd_jin: {n: '蜀錦', u: '疋', p: 2.5, from: ['chengdu'], d: '成都錦官城織的錦', want: {jiangnan: 1.8, beijing: 2.3, northwest: 2.2, xian: 2.3, kunming: 2.1}},
  cd_cha: {n: '川茶', u: '斤', p: .2, from: ['chengdu', 'chongqing'], d: '蜀地的茶，一部分要送到茶馬司換馬', want: {xian: 2.4, northwest: 2.2, datong: 2.5, kunming: 1.6}},
  cq_tong: {n: '桐油', u: '簍', p: .4, from: ['chongqing'], d: '油桐子榨的油，漆船、油傘少不了它', want: {jiangnan: 2.2, hankou: 1.8, minyue: 2.2, ningbo: 2.3}},
  km_yu: {n: '緬甸玉石', u: '塊', p: 3, from: ['kunming'], d: '從騰越過來的翡翠、琥珀，好壞全憑眼力', want: {beijing: 2.6, jiangnan: 2.5, suzhou: 2.8, guangzhou: 2.2}},
  km_cha: {n: '普茶', u: '餅', p: .3, from: ['kunming'], y: 1600, d: '普洱一帶的茶，壓成餅，馬幫馱出來', want: {chengdu: 1.8, guiyang: 1.9, central: 2, jiangnan: 2.1}},
  gy_sha: {n: '辰砂', u: '兩', p: .8, from: ['guiyang'], d: '貴州山裡挖的朱砂，入藥、做印泥、煉丹', want: {jiangnan: 2.3, beijing: 2.5, nanjing: 2.4, central: 2}}
};
