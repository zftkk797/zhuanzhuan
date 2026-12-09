# 人物個性與說話互動（2026-12-09）

設計文件（Claude Doc）：https://claude.ai/artifact/NC4NfWiMsQf2osU23wtNrF

## 檔案
- `data/talk.js`：FS.TALK 文字與資料。FS.TR 新增 6 種特質：急躁、沉穩、虔誠、風流、記仇、好面子（玩家開局也抽得到）。
  包含 8 種口吻約 300 句回話、10 種說法、17 種記憶與翻舊帳台詞、15 種心事（含幫忙、利用、幾個月後的下文）、5 種仇人報復、25 種陌生人、7 種個性改變、20 種特質的內心話。
- `talk.js`：FS.talkMake(G)。引擎最後呼叫並交入工具。載入順序：data/talk.js → talk.js → data/room.js（都在 engine.js 前）。
- 引擎的掛勾：`let TALK`、monthly() 在 staffEv 前呼叫 TALK.month()、visit() 翻舊帳、人際頁顯示 TALK.info 與「說話」按鈕（鬧僵或仇人時不能拜訪、相處）、PEND.talk、RUN.hang 的送禮改成挑禮物。

## 規則摘要
- NPC 資料在用到時才補齊（舊存檔可直接用）：特質 2–3 個、口吻、喜好 1–2、忌諱 1–2、信任、記憶最多 10 筆、心事（45%）、往來的人。
- 記憶分量隨年數變淡（每年剩 85%；記仇的人負面剩 95%；知足的人剩 75%）。滿 10 筆丟掉最輕的。分量 6 以上的大事會傳給家人與往來的人（聽說，分量三分之一）。
- 說話判定 = 2d6＋屬性＋技能＋你的特質，加上：對方特質、對方忌諱 -2、好感 60 以上 +1／15 以下 -1、記憶 ±3、信任（訴苦、問心事、撒謊）、鬧僵或仇人 -2。
- 調情：對方沒有那個意思（取向）就不會成；成功兩次且好感 45 以上、你單身，會變心儀對象。你有伴侶時有 35% 會被知道而吃醋。
- 爭吵失敗：急躁／冷酷／勇敢的人可能動手；記仇或好感太低的外人結仇（rel 變「仇人」）；其他鬧僵幾個月。家人不會變仇人。
- 仇人每月約 6% 報復（同一人至少隔 12 個月；被你威脅住的 36 個月內不會）。恩怨淡到總和 -4 以上就解仇。
- 個性改變：撒謊、威脅、調情累積 4 次，吵架挖苦 6 次，說好話 10 次，幫人、道歉 4 次，就跳出事件讓你選擇接受或收斂。每輩子最多改 2 次。
- 陌生人：成年後約每 20 個月一次（冷卻 8 個月、每月 5%）。

## 各地風俗依據
- 清代：語言調戲致婦女羞忿自盡，雍正十一年（1733）定例擬絞監候，嘉慶以後多減為流刑。只有大清（含太平天國佔領期）在大失敗時會觸發。來源：https://leghist.project.sinica.edu.tw/word/14lai.pdf
- 佛羅倫斯：街頭與名譽、嘲弄羞辱（敲鍋鬧窗、編歌）是常見的報復方式；男子之間的事 1432–1502 年歸巡夜官（Ufficiali di Notte），之後由八人治安委員會管。參考：https://www.cambridge.org/core/journals/urban-history/article/abs/scampanata-at-the-widows-windows-a-casestudy-of-sound-and-ritual-insult-in-cinquecento-florence/9F3976F54A8B110EE3C32BC202FC1341 、https://warwick.ac.uk/fac/arts/history/students/modules/hi274/syllabus/literarysources/dcs-41065.pdf
- 伊斯坦堡：街坊（mahalle）會集體向法官（kadı）告發品行不端的人，甚至要求逐出街區；處罰多為責打、罰款。參考：Emre Koç〈Osmanlı Mahallesinde Cemaat İçi Ahlaki Oto-Kontrol Sistemi〉（2019）https://dergipark.org.tr/tr/pub/abuhsbd/article/541896
- 京都：男女往來比中國寬鬆，嚴重的是「密通」（江戶時代多處死刑或追放，但多數私下和解）；冒犯武士有被拔刀的危險。參考：https://bunshun.jp/articles/-/43528
- 鄂圖曼的咖啡館場景只在 1555 年以後出現。

## 測試
`/mnt/project-files/zhuanzhuan/talk/talktest.js`（放進 simtest 資料夾跑，DIR=遊戲資料夾 PLACE=城市）：每月大量說話、相處、拜訪並隨機回答。
