# 寫城市加深內容的備忘
- 選項的條件用 `need`（不是 when）。卡片的條件用 `when`。
- 錢：`fx.wa` 正負是絕對值（兩），會隨年景縮放；`fx.w` 小於 1 是身上錢的比例。
- 故事線：第一張是普通卡；選項用 `next: {id, mo}` 接下一張，後面的卡加 `chain: 1`。人不在那座城時，下一段會延後到回來再出現。
- 專屬玩法：地點行動 `run: 'deck', deck: 'xx'`，牌用 deck: {xx: [...]}，自動 at: 'dk_xx'。
- 名產：data/cn_goods.js。`risk: 1` 的貨（私鹽）路上會被查（rd_x_saltcheck）。遭劫的選項可加 `glose: 比例`。
