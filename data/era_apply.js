/* 朝代層套用：放在所有朝代內容檔之後載入。標記明朝專屬卡、產生剃髮令、補改朝換代史事、排序。 */
(function () {
  for (const k in FS.hist) FS.hist[k].forEach((c, i) => { c.id = c.id || `h_${k}_${i}`; }); // 先固定舊 id，排序後存檔仍對得上
  const ids = new Set(FS.MING_ONLY), miss = [];
  const tag = c => { if (!ids.has(c.id)) return; ids.delete(c.id); c.when = Object.assign({}, c.when, {era: 'ming'}); };
  FS.cards.forEach(tag); for (const k in FS.hist) FS.hist[k].forEach(tag);
  ids.forEach(i => miss.push(i)); FS.ERA_MISS = miss; // 測試用：找不到的 id

  /* 剃髮令：順治二年（1645）六月下令「留頭不留髮」。已淪陷的城隨即奉行，之後淪陷的城在入城後一兩個月內執行。 */
  const at = (y, m) => y * 12 + m;
  const order = at(1645, 6);
  for (const k in FS.ERA) {
    if (k === 'liaoyang') continue;
    const [fy, fm] = FS.ERA[k];
    let t = Math.max(order, at(fy, fm) + 2);
    const y = Math.floor(t / 12), m = t % 12;
    const L = FS.hist[k] = FS.hist[k] || [];
    L.push({id: `era_shave_m_${k}`, y, m, when: {g: 'm', age: [6, 99]},
      t: '衙門貼出告示：「留頭不留髮，留髮不留頭。」限十日之內，男子一律剃去前額頭髮，腦後結成辮子。剃頭匠挑著擔子在街口等著，擔子旁邊豎著一根杆子。',
      ch: [
        {l: '低頭去剃了', tg: 'flee', t: '剃刀刮過額頭，涼颼颼的。回家照鏡子，你差點認不出自己。母親看了一眼，轉過身去。', fx: {s: 8}, set: 'era_shaved'},
        {l: '把頭髮藏進帽子，能拖一天是一天', tg: 'risk', chk: {a: 'wil', s: 'stealth', d: 10},
          ok: {t: '你拖了兩個多月。風頭稍過，街上剃了頭的人越來越多，你終究還是去剃了，但沒被抓到。', fx: {s: 5}, set: 'era_shaved'},
          no: {t: '巡街的兵丁一把掀了你的帽子。你被押到街口，當眾剃了頭，還被打了二十板子。', fx: {h: -15, s: 12, r: -2}, set: 'era_shaved'}},
        {l: '寧可剃光，去寺裡當和尚', tg: 'risk', need: {single: 1}, t: '和尚不在剃髮令之內。你剃光了頭，在寺裡掛了單。往後幾年，你吃齋念佛，也算保住了「不剃髮」的那一點念想。', fx: {s: 3}, sk: {faith: 10}, set: ['era_shaved', 'era_monk']}
      ]});
    L.push({id: `era_shave_f_${k}`, y, m, when: {g: 'f'},
      t: '衙門貼出告示：「留頭不留髮，留髮不留頭。」城裡的男人限期剃頭結辮，女人倒不在令內。你看著家裡的男人一個個從剃頭擔子前回來，前額青青的一片。',
      ch: [
        {l: '替他們把辮子編好', tg: 'give', t: '你學著把那條辮子編得整整齊齊。他摸著後腦勺，半天沒說話。', fx: {s: 4}},
        {l: '把剪下來的頭髮收起來', t: '你把剪下的頭髮用紅布包好，藏在箱底。這一包頭髮，後來在家裡傳了好幾代。', fx: {s: 2, cre: 1}}
      ]});
  }

  /* 太平天國進城／退出：蓄髮與再剃髮 */
  const tpIn = {id: '', when: {g: 'm', age: [6, 99]}, t: '太平軍進城了。他們頭上包著紅巾，頭髮披散著，不剃也不結辮，城裡的人叫他們「長毛」。告示上說，從今天起男子一律蓄髮，剃頭的斬。「留頭不留髮」的日子，過去了。',
    ch: [
      {l: '把辮子拆了，開始留頭髮', tg: 'flee', t: '你拆了辮子。前額的頭髮慢慢長出來，扎得人發癢。', fx: {s: 6}, set: 'era_longhair'},
      {l: '剪了辮子，偷偷逃出城', tg: 'risk', chk: {a: 'wil', s: 'stealth', d: 11}, ok: {t: '你趁夜翻出城牆，往鄉下親戚家去了。', fx: {s: 8, w: -0.1}}, no: {t: '你在城門口被攔下，押去了「館」裡做苦工。', fx: {h: -12, s: 12}}}
    ]};
  const tpOut = {id: '', when: {g: 'm', age: [6, 99]}, t: '清兵打回來了。街上又擺起了剃頭擔子，留了長頭髮的人一個個被拉去剃。有人說，凡是頭髮長的都算長毛，抓到就殺。',
    ch: [
      {l: '趕快去剃頭', tg: 'flee', t: '剃頭匠一刀下去，你的長頭髮落了一地。總算保住了命。', fx: {s: 6}, unset: 'era_longhair'},
      {l: '先躲起來，等頭髮剃了再出門', tg: 'risk', chk: {a: 'luk', s: 'stealth', d: 9}, ok: {t: '你在地窖裡請熟人替你剃了頭，才敢出門。', fx: {s: 5}, unset: 'era_longhair'}, no: {t: '你被搜出來，挨了一頓打，才被放了。', fx: {h: -12, s: 10}, unset: 'era_longhair'}}
    ]};
  for (const k in FS.ERA_OCC || {}) FS.ERA_OCC[k].forEach((o, i) => {
    const L = FS.hist[k] = FS.hist[k] || [];
    L.push(Object.assign({}, tpIn, {id: `era_tpin_${k}_${i}`, y: o[0], m: o[1]}));
    const e = o[2] * 12 + o[3] + 1; L.push(Object.assign({}, tpOut, {id: `era_tpout_${k}_${i}`, y: Math.floor(e / 12), m: e % 12}));
  });

  /* 辛亥光復：剪辮 */
  for (const k in FS.ERA_END || {}) {
    const [y, m] = FS.ERA_END[k], L = FS.hist[k] = FS.hist[k] || [];
    L.push({id: `era_cut_${k}`, y, m, when: {g: 'm', age: [6, 99]}, t: y === 1912 ? '宣統皇帝退位了。城裡貼出告示：從今以後是中華民國，男子一律剪去辮子。街口站著拿剪刀的人，見了辮子就剪。' : '城裡光復了！衙門口掛起了新的旗子，告示上寫著「中華民國」。街口站著拿剪刀的學生，見了辮子就剪。',
      ch: [
        {l: '自己把辮子剪了', tg: 'risk', t: '剪刀「喀嚓」一聲，留了一輩子的辮子落在地上。你摸摸後腦勺，空蕩蕩的，有點涼，也有點輕。', fx: {s: -4}, set: 'era_cut'},
        {l: '捨不得，先盤在帽子裡', tg: 'flee', t: '你把辮子盤起來藏在帽子裡。家裡的老人說得對：誰知道會不會又變回去？', fx: {s: 3}},
        {l: '被學生追著剪了', t: '你還沒想好，辮子就被一個學生追上來剪了。他還給了你一張傳單。', fx: {s: 5}, set: 'era_cut'}
      ]});
  }

  /* 沒有現成「改朝換代」史事的城，補一則簡短的。 */
  const LINE = {
    suzhou: '清兵到了蘇州。城裡的官員出城迎降，閶門外的商船停了好幾天，誰也不知道新朝的規矩是什麼。',
    ningbo: '魯王的人馬退出了寧波。清兵進城，貼出安民告示，城裡換了旗號，從此是大清的天下。',
    quanzhou: '清兵攻下了泉州。鄭芝龍已經投降北上，他的兒子鄭森卻帶著人馬出了海，在海上另起旗號。',
    beijing: '闖王兵敗西走。滿洲的八旗兵進了北京城，攝政王多爾袞住進了紫禁城。城裡的人這才知道，換的不是皇帝，是朝代。'
  };
  for (const k in FS.ERA) {
    if (k === 'liaoyang') continue;
    const [fy, fm] = FS.ERA[k], L = FS.hist[k];
    const near = L.some(c => !String(c.id || '').startsWith('era_') && Math.abs((c.y * 12 + (c.m || 0)) - (fy * 12 + fm)) <= 12);
    if (!near) L.push({id: `era_fall_${k}`, y: fy, m: fm, t: LINE[k] || `清兵到了${FS.places[k] ? FS.places[k].n : k}。城頭換了旗號，衙門貼出安民告示，從今天起是大清的天下了。`, fx: {s: 8}});
  }
  for (const k in FS.hist) FS.hist[k].sort((a, b) => (a.y * 12 + (a.m || 0)) - (b.y * 12 + (b.m || 0)));
})();
