/* 朝代層：各城在各自淪陷的那一個月改朝換代（明→後金／清）。
   年月是約略值（月份從 0 起算，0 = 正月），依據見 notes/dynasty.md。
   引擎用 eraOf(place) 判斷當地朝代；卡片可寫 when:{era:'ming'} 或 era:['qing']。 */
FS.ERA = {
  beijing: [1644, 4], tianjin: [1644, 5], linqing: [1644, 6], jinan: [1644, 6],
  taiyuan: [1644, 9], datong: [1644, 9], xian: [1645, 1], kaifeng: [1645, 2],
  nanjing: [1645, 4], yangzhou: [1645, 4], suzhou: [1645, 5], hangzhou: [1645, 6],
  songjiang: [1645, 7], huizhou: [1645, 8], hankou: [1645, 5], nanchang: [1645, 6],
  jingdezhen: [1645, 6], ningbo: [1646, 5], fuzhou: [1646, 8], quanzhou: [1646, 9],
  zhangzhou: [1646, 10], guangzhou: [1647, 1], chengdu: [1647, 1], chongqing: [1647, 2],
  guilin: [1650, 10], guiyang: [1658, 4], kunming: [1659, 1],
  liaoyang: [1621, 3]
};
FS.ERA_NAME = {ming: '大明', houjin: '後金', qing: '大清'};
/* 清代的省府名（只換第三段；沒列的照舊） */
FS.ERA_REG = {
  nanjing: '江南江寧府', suzhou: '江南蘇州府', yangzhou: '江南揚州府', songjiang: '江南松江府', huizhou: '江南徽州府',
  tianjin: '直隸天津衛', liaoyang: '遼東遼陽', datong: '山西大同府', guiyang: '貴州貴陽府'
};

/* 只屬於明朝的卡：淪陷後不再出現（衛所、軍戶、宦官稅監、藩王、明代官署等） */
FS.MING_ONLY = [
  'w_weave_tax', 'wk_battle', 'wk_after', 'x_w_imperial', 's2_w_weave', 's3_ro_wall',
  'bj_k_junhu', 'bj_k_puhu', 'bj_m_tax', 'bj_y_tingzhang', 'bj_y_zhaoyu', 'bj_y_petition', 'bj_y_spy', 'bj_g_eunuch', 'bj_w_eunuch', 'bj_w_runner', 'bj_c_junhu', 'bj_c_junhu2', 'bj_c_puhu', 'bj_c_jiaonong',
  'br_v_huangzhuang', 'br_y_bandit', 'boc_shi2', 'boc_bl1', 'bob_eunuch', 'bzb_eunuch', 'bzb_tax', 'bze_border',
  'bj2_w_songshi', 'bj2_w_printer', 'bj2_w_daxing', 'bj2_w_yaren', 'bj2_y_tax_riot', 'bj2_y_memorial', 'bj2_y_case', 'bj2_s_dongling', 'bj2_h_eunuch2', 'bj2_h_eunuch3', 'bj3_m_eunuch_fight',
  'qr_v_weisuo', 'qoc_tax', 'qoc_drill', 'qzb_tax', 'qz_y_gaocai', 'qz_w_haishang2',
  'nbr_z_island', 'nboc_drill', 'nb_k_junhu', 'nb_w_shuishi', 'nb_c_junhu',
  'jn_y_prince', 'dt_x_prince', 'gz_y_eunuch', 'cd_y_prince',
  'njd_d_tribute', 'njd_y_warden', 'njd_w_dragon', 'hzd_y_zhizao', 'hzdo_c_eunuch',
  'tjd_h_junhu', 'tjd_y_officer', 'tjd_g_officer', 'tjd_x_newyear', 'tjd_k_soldier', 'tjd_w_tun', 'tjd_w_drill', 'tjdo_j_fight',
  'lqdo_a_tax', 'jnd_y_de', 'jnd_w_wangfu',
  'kfd_m_zongshi', 'kfd_g_wangfu', 'kfd_w_poor', 'lyd_h_soldier', 'lyd_y_gou', 'tyd_y_prince',
  'dtd_h_muster', 'dtd_o_tun', 'dtd_w_kongxiang', 'xad_y_qin',
  'gld_h_wangfu', 'cdd_y_shuwang', 'cdd_w_tribute', 'cdk_j_bully'
];

/* 太平天國佔領期間（起年, 起月, 迄年, 迄月）。期間 eraOf 回傳 'taiping'。 */
FS.ERA_OCC = {
  nanjing: [[1853, 2, 1864, 6]], suzhou: [[1860, 5, 1863, 11]], hangzhou: [[1861, 11, 1864, 2]],
  ningbo: [[1861, 11, 1862, 4]], yangzhou: [[1853, 3, 1853, 11]],
  hankou: [[1852, 11, 1853, 1], [1854, 5, 1854, 9], [1855, 3, 1856, 11]]
};
FS.ERA_REG_TP = {nanjing: '天京', suzhou: '蘇福省', hangzhou: '浙江天省'};
/* 辛亥光復（約略月份，月份 0 起算）；沒列的城在清帝退位（1912 年 2 月）時改民國 */
FS.ERA_END = {
  hankou: [1911, 9], xian: [1911, 9], taiyuan: [1911, 9], kunming: [1911, 9], nanchang: [1911, 9], jingdezhen: [1911, 9],
  songjiang: [1911, 10], guiyang: [1911, 10], hangzhou: [1911, 10], suzhou: [1911, 10], ningbo: [1911, 10], guilin: [1911, 10],
  fuzhou: [1911, 10], guangzhou: [1911, 10], quanzhou: [1911, 10], zhangzhou: [1911, 10], yangzhou: [1911, 10], huizhou: [1911, 10],
  chongqing: [1911, 10], chengdu: [1911, 10], nanjing: [1911, 11],
  datong: [1912, 1], beijing: [1912, 1], tianjin: [1912, 1], jinan: [1912, 1], linqing: [1912, 1], kaifeng: [1912, 1], liaoyang: [1912, 1]
};
FS.ERA_NAME.taiping = '太平天國'; FS.ERA_NAME.minguo = '中華民國';
FS.ERA_REG.hankou = '湖北漢陽府';
FS.ERA_REG_MG = {
  beijing: '京兆', tianjin: '直隸天津', linqing: '山東臨清', jinan: '山東濟南', taiyuan: '山西太原', datong: '山西大同',
  xian: '陝西西安', kaifeng: '河南開封', nanjing: '江蘇南京', yangzhou: '江蘇江都', suzhou: '江蘇吳縣', hangzhou: '浙江杭縣',
  songjiang: '江蘇松江', huizhou: '安徽歙縣', hankou: '湖北漢口', nanchang: '江西南昌', jingdezhen: '江西浮梁', ningbo: '浙江鄞縣',
  fuzhou: '福建閩侯', quanzhou: '福建晉江', zhangzhou: '福建龍溪', guangzhou: '廣東廣州', chengdu: '四川成都', chongqing: '四川重慶',
  guilin: '廣西桂林', guiyang: '貴州貴陽', kunming: '雲南昆明', liaoyang: '奉天遼陽'
};
