/* 時代物（2026-12-09）
   「大事要準、小東西不追究」：番薯、番銀、菸草這類東西有明確的傳入年份。
   1. FS.ERA_ITEMS：時代物和最早年份。載入時掃過所有事件卡，文字裡提到的就自動把 when.y 提到那一年（卡本來就更晚的不動）。
   2. FS.ERA_SWAP：城市骨架裡（地點、職業說明、閒話）常駐的文字，年代未到時在畫面上換成當時的說法。
   tests/scan.js 會用同一份清單檢查有沒有漏網的。依據見 notes/spec.md 4.3。 */
FS.ERA_ITEMS = [
  {re: /番薯|甘薯|朱薯|地瓜|紅薯/, y: 1593, why: '番薯 1593 年陳振龍從呂宋帶回福建'},
  {re: /番銀|洋銀|洋錢|佛銀|花邊銀|本洋/, y: 1571, why: '西班牙銀元經馬尼拉大量流入，1571 年以後'},
  {re: /鷹洋/, y: 1824, why: '墨西哥鷹洋 1824 年後才鑄'},
  {re: /煙草|菸草|旱菸|水菸|淡巴菰|抽菸|吃菸|菸葉|煙葉|煙斗|菸斗|煙袋|菸袋/, y: 1600, why: '菸草萬曆年間才從呂宋傳入閩粵'},
  {re: /玉米|玉蜀黍|番麥|苞穀|包穀|苞谷/, y: 1550, why: '玉米約嘉靖年間傳入'},
  {re: /辣椒|番椒|海椒/, y: 1600, why: '辣椒萬曆年間才見於記載'},
  {re: /洋芋|馬鈴薯/, y: 1700, why: '馬鈴薯清初以後'},
  {re: /落花生|花生/, y: 1530, why: '花生約明中葉傳入'},
  {re: /鴉片煙|大煙|抽鴉片|吸鴉片|煙槍|煙館/, y: 1720, why: '吸食鴉片清雍正前後才流行'},
  {re: /自鳴鐘|西洋鐘|千里鏡|望遠鏡/, y: 1583, why: '利瑪竇 1583 年把自鳴鐘帶進中國'},
  {re: /紅毛番|紅毛人|紅夷|荷蘭/, y: 1601, why: '荷蘭人 1601 年後才到中國沿海', nat: ['ming']},
  {re: /佛郎機|葡萄牙|蒲麗都家/, y: 1517, why: '葡萄牙人 1517 年到廣州', nat: ['ming']},
  {re: /澳門/, y: 1557, why: '葡人 1557 年入居澳門'},
  {re: /天主堂|天主教|耶穌會|傳教士/, y: 1583, why: '耶穌會士 1583 年入肇慶', nat: ['ming']},
  {re: /馬吊/, y: 1600, why: '馬吊牌萬曆末年才流行'},
  {re: /麻將|麻雀牌/, y: 1850, why: '麻將清末才成形'},
  {re: /戚家軍|戚繼光/, y: 1555, why: '戚繼光 1555 年調浙江'},
  {re: /鄭成功|國姓爺/, y: 1646, why: '鄭成功 1646 年起兵'},
  {re: /十三行|洋行/, y: 1686, why: '廣州十三行 1686 年'},
  {re: /票號/, y: 1823, why: '日昇昌票號 1823 年'},
  {re: /輪船|火輪|洋槍|洋炮/, y: 1840, why: '鴉片戰爭以後'},
  {re: /火車|鐵路|電報|報館|申報/, y: 1870, why: '同光年間以後'},
  {re: /西遊記/, y: 1592, why: '世德堂本 1592 年刊行'},
  {re: /牡丹亭/, y: 1598, why: '湯顯祖 1598 年寫成'},
  {re: /金瓶梅/, y: 1617, why: '詞話本萬曆末年刊行'},
  {re: /封神演義|喻世明言|警世通言|醒世恆言|拍案驚奇/, y: 1620, why: '明末才刊行'},
  {re: /紅樓夢|石頭記/, y: 1791, why: '程甲本 1791 年'},
  {re: /聊齋/, y: 1766, why: '聊齋誌異 1766 年刊行'},
  {re: /儒林外史/, y: 1803, why: '1803 年刊行'},
  {re: /大清(?!真)|清廷|清軍|清兵/, y: 1636, why: '皇太極 1636 年才改國號大清'}
];
// 常駐文字的換字：年份未到就換成當時的說法（長的先換）
FS.ERA_SWAP = [
  ['假番銀', 1571, '假銀子'], ['番銀', 1571, '銀子'],
  ['烤番薯', 1593, '烤芋頭'], ['番薯', 1593, '芋頭'],
  ['種稻、種玉米', 1550, '種稻、種小米'], ['玉米', 1550, '小米'],
  ['煙草', 1600, '鹽巴'], ['剝花生', 1530, '嗑瓜子'], ['花生', 1530, '瓜子'],
  ['票號', 1823, '錢莊'], ['洋行買辦', 1686, '番貨牙人'], ['洋行', 1686, '牙行'],
  ['佛郎機人', 1517, '番商'], ['佛郎機話', 1517, '番話'], ['佛郎機', 1517, '番人'], ['葡萄牙人', 1517, '番商'],
  ['澳門', 1557, '濠鏡澳'], ['自鳴鐘', 1583, '銅漏'], ['紅毛人', 1601, '番人'], ['紅毛番', 1601, '番人'],
  ['牡丹亭', 1598, '西廂記'], ['封神演義', 1620, '武王伐紂平話'], ['西遊記', 1592, '唐三藏取經詩話']
];
(() => {
  const textOf = o => { const out = []; (function w(x, k) { if (typeof x === 'string') out.push(x); else if (x && typeof x === 'object') for (const kk in x) if (!['when', 'need', 'req', 'id'].includes(kk)) w(x[kk], kk); })(o); return out.join('\n'); };
  const natOf = c => c.nat || (c.place ? [].concat(c.place).map(p => (FS.places[p] || {}).nat) : null);
  const okNat = (r, c) => { const n = natOf(c); return !r.nat || !n || [].concat(n).some(x => r.nat.includes(x)); };
  FS.ERA_RAISED = [];
  for (const c of FS.cards.concat(FS.VISIT || [], FS.baby || [])) {
    const t = textOf(c); let y = 0, why = '';
    for (const r of FS.ERA_ITEMS) if (okNat(r, c) && r.re.test(t) && r.y > y) { y = r.y; why = r.why; }
    if (!y) continue;
    const w = c.when || {};
    if (w.era && [].concat(w.era).every(e => e !== 'ming')) continue; // 只在清代以後出現的卡
    if ((w.y || 0) >= y) continue;
    c.when = Object.assign({}, w, {y}); FS.ERA_RAISED.push(c.id + '→' + y + '（' + why + '）');
  }
})();
/* 地域字詞（2026-12-09）：大明共用卡裡寫到運河、漕船、過閘的，只在運河邊的城出現；寫到縴夫的，只在運河或江船路線上的城出現。
   城市清單在 cn_factory.js（FS.CN_CANAL、FS.CN_RIVER）。 */
(() => {
  const CANAL = FS.CN_CANAL || [], RIVER = (FS.CN_RIVER || []).concat(CANAL, ['chongqing', 'chengdu']);
  const rules = [[/運河|漕船|漕運|過閘|閘口|閘官/, CANAL], [/縴夫|拉縴/, RIVER]];
  const textOf = o => JSON.stringify(o, (k, v) => ['when', 'need', 'req', 'id'].includes(k) ? undefined : v);
  FS.WATER_LIMITED = [];
  for (const c of FS.cards.concat(FS.VISIT || [])) {
    if (c.place || c.at === 'road' || c.at === 'cera' || !c.nat || [].concat(c.nat).every(n => n !== 'ming')) continue;
    const t = textOf(c);
    for (const [re, list] of rules) if (re.test(t)) {
      const ok = list.filter(id => FS.places[id] && (!c.reg || [].concat(c.reg).includes(FS.places[id].region)));
      c.place = ok.length ? ok : ['__none__']; FS.WATER_LIMITED.push(c.id); break;
    }
  }
})();
/* 說親的卡（2026-12-09）：文字裡有說親、提親、媒人上門的，標上 marry，引擎依身分決定能不能出現（data/ident.js）。 */
(() => {
  const re = /說親|提親|說媒|媒人上門|議親|相親|親事|婚約/;
  for (const c of FS.cards.concat(FS.VISIT || [])) if (!c.marry && c.at !== 'work' && re.test(c.t || '')) c.marry = 1;
})();
