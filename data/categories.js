/* ============================================================
 * data/categories.js — 作品分類（陣列順序 = 顯示順序 = 傘片順序）
 *
 * 欄位：
 *   id       分類代號，小寫英文＋底線，唯一；works.js 的 category 對應這裡
 *   name     中文分類名（分類標籤、首頁側欄、章節格）
 *   label    英文小代號（顯示在名稱下方）
 *   pattern  傘面圖紋，對應 assets/patterns/<pattern>.png；每類不重複
 *            可用圖紋：zigzag lattice triangle cross harlequin lime violet diamond
 *   cover    代表作的作品 id（必須屬於本分類；首頁吊牌與分類第一張）
 *
 * 建議：3～8 類，每類 4～12 幅。
 * ============================================================ */
window.CATEGORIES = [
  { id: "chibi",        name: "標準Q",         label: "_quities.1000", pattern: "zigzag",    cover: "wilson" },
  { id: "full_scale",   name: "正比人物",      label: "_love.OvO_",    pattern: "lattice",   cover: "k_chann" },
  { id: "tall_scene",   name: "高挑/場景QQ人", label: "q.q.tall",      pattern: "triangle",  cover: "sunset_rafel" },
  { id: "mini_profile", name: "迷你立繪",      label: "mini_prof_",    pattern: "cross",     cover: "2boys" },
  { id: "other",        name: "其他",          label: "graff/c_deco",  pattern: "harlequin", cover: "rain" }
];
