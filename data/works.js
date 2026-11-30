/* ============================================================
 * data/works.js — 作品清單（一行一幅）
 *
 * 欄位：
 *   id        作品代號 = 檔名去掉副檔名（小寫英文、數字、底線），唯一
 *   file      檔名，原圖放在 assets/works/，縮圖由 tools/check.ps1 自動產生到 assets/thumbs/
 *   category  分類 id（見 data/categories.js）
 *   title     作品標題
 *   medium    媒材（例："Digital Fanart"；禁止宣稱原創的字樣，見 CLAUDE.md §4.5）
 *   desc      一句話描述（可留空字串 ""，留空時彈窗不顯示）
 *   tags      （選填）角色／團體標籤陣列，小寫英文＋底線，例：tags: ["luxiem", "vox"]
 *             作品牆會自動列出所有出現過的標籤供第二層篩選；新角色只加標籤，不新增分類
 *   hidden    （選填）true = 暫時下架，資料保留但不顯示
 *
 * 排序：代表作（categories.js 的 cover）固定排第一，其餘每次進入頁面隨機洗牌。
 * ============================================================ */
window.WORKS = [
  /* ── 標準Q（chibi） ── */
  { id: "wilson",   file: "wilson.png",   category: "chibi", title: "Wilson",     medium: "Digital Fanart", desc: "" },
  { id: "vanta",    file: "vanta.png",    category: "chibi", title: "Vanta",      medium: "Digital Fanart", desc: "" },
  { id: "zali",     file: "zali.png",     category: "chibi", title: "Zali",       medium: "Digital Fanart", desc: "" },
  { id: "purple",   file: "purple.png",   category: "chibi", title: "purple boiz",     medium: "Digital Fanart", desc: "" },
  { id: "newyear",  file: "newyear.png",  category: "chibi", title: "New Year",   medium: "Digital Fanart", desc: "" },
  { id: "ness",     file: "ness.png",     category: "chibi", title: "Ness",       medium: "Digital Fanart", desc: "" },
  { id: "luxiem",   file: "luxiem.png",   category: "chibi", title: "Luxiem",     medium: "Digital Fanart", desc: "" },
  { id: "kitami",   file: "kitami.png",   category: "chibi", title: "Kitami",     medium: "Digital Fanart", desc: "" },
  { id: "kaisei",   file: "kaisei.png",   category: "chibi", title: "Kaisei",     medium: "Digital Fanart", desc: "" },
  { id: "img_2096", file: "img_2096.png", category: "chibi", title: "dopiluca", medium: "Digital Fanart", desc: "" },
  { id: "alban",    file: "alban.png",    category: "chibi", title: "Alban",      medium: "Digital Fanart", desc: "" },
  { id: "claud",    file: "claud.png",    category: "chibi", title: "Claud",      medium: "Digital Fanart", desc: "" },

  /* ── 正比人物（full_scale） ── */
  { id: "vox",       file: "vox.png",       category: "full_scale", title: "Vox",           medium: "Digital Fanart", desc: "" },
  { id: "shu",       file: "shu.png",       category: "full_scale", title: "Shu",           medium: "Digital Fanart", desc: "" },
  { id: "ren_choco", file: "ren_choco.png", category: "full_scale", title: "Ren Chocolate", medium: "Digital Fanart", desc: "" },
  { id: "naruse",    file: "naruse.png",    category: "full_scale", title: "nqrse",        medium: "Digital Fanart", desc: "" },
  { id: "k_chann",   file: "k_chann.png",   category: "full_scale", title: "kaelix",     medium: "Digital Fanart", desc: "" },
  { id: "fly_yel",   file: "fly_yel.png",   category: "full_scale", title: "break free _Sonny",    medium: "Digital Fanart", desc: "" },
  { id: "fly_oran",  file: "fly_oran.png",  category: "full_scale", title: "break free_Alban",    medium: "Digital Fanart", desc: "" },
  { id: "freo",      file: "freo.png",      category: "full_scale", title: "Freo",          medium: "Digital Fanart", desc: "" },

  /* ── 高挑/場景QQ人（tall_scene） ── */
  { id: "sunset_rafel",     file: "sunset_rafel.png",     category: "tall_scene", title: "sunset &rafel",     medium: "Digital Fanart", desc: "" },
  { id: "ren",              file: "ren.png",              category: "tall_scene", title: "Ren",              medium: "Digital Fanart", desc: "" },
  { id: "noah_line",        file: "noah_line.png",        category: "tall_scene", title: "Noah Lineart",     medium: "Line Art",       desc: "" },
  { id: "bamby_line",       file: "bamby_line.png",       category: "tall_scene", title: "Bamby Lineart",    medium: "Line Art",       desc: "" },
  { id: "chronoir",         file: "chronoir.png",         category: "tall_scene", title: "Chronoir",         medium: "Digital Fanart", desc: "" },
  { id: "1st_rafel",        file: "1st_rafel.png",        category: "tall_scene", title: "1st Rafel",        medium: "Digital Fanart", desc: "" },
  { id: "naruse_christmas", file: "naruse_christmas.png", category: "tall_scene", title: "nqrse christmas", medium: "Digital Fanart", desc: "" },
  { id: "murakumo",         file: "murakumo.png",         category: "tall_scene", title: "YKY",         medium: "Digital Fanart", desc: "" },
  { id: "goodnight_boys",   file: "goodnight_boys.png",   category: "tall_scene", title: "Goodnight Boys",   medium: "Digital Fanart", desc: "" },
  { id: "rafel_shark",      file: "rafel_shark.png",      category: "tall_scene", title: "Rafel Shark",      medium: "Digital Fanart", desc: "" },

  /* ── 迷你立繪（mini_profile） ── */
  { id: "plave_red",  file: "plave_red.png",  category: "mini_profile", title: "racing plave_red",  medium: "Digital Fanart", desc: "" },
  { id: "plave_blue", file: "plave_blue.png", category: "mini_profile", title: "racing plave_blue", medium: "Digital Fanart", desc: "" },
  { id: "2boys",      file: "2boys.png",      category: "mini_profile", title: "longhair boys",   medium: "Digital Fanart", desc: "" },
  { id: "3skm",       file: "3skm.png",       category: "mini_profile", title: "3SKM",       medium: "Digital Fanart", desc: "" },
  { id: "hamin_2",    file: "hamin_2.png",    category: "mini_profile", title: "hamin",    medium: "Digital Fanart", desc: "" },

  /* ── 幾何與塗鴉（other） ── */
  { id: "rain",         file: "rain.png",         category: "other", title: "Rain",         medium: "Digital Illustration", desc: "" },
  { id: "peek",         file: "peek.png",         category: "other", title: "Peek",         medium: "Digital Illustration", desc: "" },
  { id: "eyes",         file: "eyes.png",         category: "other", title: "Eyes Study",   medium: "Digital Study",        desc: "" },
  { id: "cats_genshin", file: "cats_genshin.png", category: "other", title: "Cats Genshin", medium: "Digital Fanart",       desc: "" }
];
