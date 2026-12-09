// 掃描規則。LEAK：只該出現在某些城的字詞（home 是允許的城，canal: 1 表示運河邊的城都可以）。
// ERA：時代物，最早年份 y；卡片沒有 when.y ≥ y（或限清代以後）就算漏標。okIf：句子裡有這些字就不算。
const SZ = ['suzhou'];
module.exports = {
  // tpl: 1 只檢查城市骨架（地點、職業、閒話…），不查事件卡（卡裡提到「蘇州的貨」「去蘇州」是正常的）
  // water: 'canal' 運河邊的城可以；'river' 江船路線上的城也可以。reg：這些地區的城都可以。okIf：句子裡有這些字就不算
  LEAK: [
    {re: /閶門|虎丘|寒山寺|姑蘇|山塘|玄妙觀|吳縣|吳中|胥口|天平山|洞庭(?!湖)|常熟|無錫|仇英|蘇繡|吳門畫派|吳門|拙政園|獅子林|楓橋|盤門|吳語|吳儂軟語|宋錦|緙絲|滄浪(?!之水)/, home: SZ, okIf: ['東林書院']},
    {re: /蘇州/, home: SZ, tpl: 1, skipKey: /routes|orgt\.\d+\.ok/, okIf: ['貨在蘇州']},
    {re: /運河|過閘|閘口|閘官|漕船|漕幫|糧船幫/, home: ['nanjing'], water: 'canal', skipHist: 1, okIf: ['貢多拉']},
    {re: /縴夫|拉縴/, home: ['chengdu'], water: 'river'},
    {re: /茶博士/, home: [], reg: ['jiangnan', 'north']},
    {re: /西山的一夥山賊|住在西山裡的獵戶/, home: ['beijing', 'suzhou', 'taiyuan', 'nanchang', 'kunming']},
    {re: /刺桐|洛陽橋|安平橋|清源山|蚶江/, home: ['quanzhou']},
    {re: /天一閣|三江口|雙嶼/, home: ['ningbo']},
    {re: /紫禁城|順天府|五城兵馬司|什剎海|潭柘寺/, home: ['beijing'], tpl: 1},
    {re: /鴨川|祇園|比叡山|室町/, home: ['kyoto'], tpl: 1},
    {re: /阿諾河|美第奇|聖母百花/, home: ['florence'], tpl: 1},
    {re: /金角灣|托普卡匹|大巴扎|加拉塔/, home: ['istanbul'], tpl: 1}
  ],

  // 時代物清單在 data/era_items.js（FS.ERA_ITEMS），這裡只放例外：句子裡有這些字就不算
  ERA_OK: ['景教', '嘉靖以後', '還沒在澳門', '在澳門住下來以後', '大清真寺'],
  // 地點錯置：只在某城檢查的字
  WHERE: [{re: /月港/, only: ['quanzhou'], why: '月港在漳州海澄，不在泉州', okIf: ['漳州', '海澄', '九龍江', '往南', '南邊', '去月港', '回到月港']}]
};
