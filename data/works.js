/* ============================================================
 * data/works.js — 作品清單（一行一幅）
 *
 * 欄位：
 *   id        作品代號 = 檔名去掉副檔名（小寫英文、數字、底線），唯一
 *   file      檔名，原圖放在 assets/works/，縮圖由 tools/check.ps1 自動產生到 assets/thumbs/
 *   category  分類 id（見 data/categories.js）
 *   title     作品標題
 *   year      年份（字串）
 *   medium    媒材（例："Digital Fanart"；禁止宣稱原創的字樣，見 CLAUDE.md §4.5）
 *   desc      一句話描述
 *   tags      （選填）角色／團體標籤陣列，小寫英文＋底線，例：tags: ["luxiem", "vox"]
 *             作品牆會自動列出所有出現過的標籤供第二層篩選；新角色只加標籤，不新增分類
 *   hidden    （選填）true = 暫時下架，資料保留但不顯示
 *
 * 排序：代表作（categories.js 的 cover）固定排第一，其餘每次進入頁面隨機洗牌。
 * ============================================================ */
window.WORKS = [
  /* ── 標準Q（chibi） ── */
  { id: "wilson",   file: "wilson.png",   category: "chibi", title: "Wilson",     year: "2026", medium: "Digital Fanart", desc: "Chibi character illustration of Wilson." },
  { id: "vanta",    file: "vanta.png",    category: "chibi", title: "Vanta",      year: "2026", medium: "Digital Fanart", desc: "Chibi character study of Vanta." },
  { id: "zali",     file: "zali.png",     category: "chibi", title: "Zali",       year: "2026", medium: "Digital Fanart", desc: "Chibi character portrait of Zali." },
  { id: "purple",   file: "purple.png",   category: "chibi", title: "Purple",     year: "2026", medium: "Digital Fanart", desc: "Purple palette stylized chibi portrait." },
  { id: "newyear",  file: "newyear.png",  category: "chibi", title: "New Year",   year: "2026", medium: "Digital Fanart", desc: "New year themed celebratory chibi artwork." },
  { id: "ness",     file: "ness.png",     category: "chibi", title: "Ness",       year: "2026", medium: "Digital Fanart", desc: "Chibi illustration of Ness." },
  { id: "luxiem",   file: "luxiem.png",   category: "chibi", title: "Luxiem",     year: "2026", medium: "Digital Fanart", desc: "Luxiem group members chibi composition." },
  { id: "kitami",   file: "kitami.png",   category: "chibi", title: "Kitami",     year: "2026", medium: "Digital Fanart", desc: "Character portrait study of Kitami." },
  { id: "kaisei",   file: "kaisei.png",   category: "chibi", title: "Kaisei",     year: "2026", medium: "Digital Fanart", desc: "Stylized chibi illustration of Kaisei." },
  { id: "img_2096", file: "img_2096.png", category: "chibi", title: "Study 2096", year: "2026", medium: "Digital Fanart", desc: "Detailed expressive character sketch." },
  { id: "alban",    file: "alban.png",    category: "chibi", title: "Alban",      year: "2026", medium: "Digital Fanart", desc: "Chibi character portrait of Alban Knox." },
  { id: "claud",    file: "claud.png",    category: "chibi", title: "Claud",      year: "2026", medium: "Digital Fanart", desc: "Chibi character illustration of Claud." },

  /* ── 正比人物（full_scale） ── */
  { id: "vox",       file: "vox.png",       category: "full_scale", title: "Vox",           year: "2026", medium: "Digital Fanart", desc: "Full-scale character portrait of Vox Akuma." },
  { id: "shu",       file: "shu.png",       category: "full_scale", title: "Shu",           year: "2026", medium: "Digital Fanart", desc: "Full-scale illustration study of Shu Yamino." },
  { id: "ren_choco", file: "ren_choco.png", category: "full_scale", title: "Ren Chocolate", year: "2026", medium: "Digital Fanart", desc: "Valentine chocolate themed portrait of Ren Zotto." },
  { id: "naruse",    file: "naruse.png",    category: "full_scale", title: "Naruse",        year: "2026", medium: "Digital Fanart", desc: "Full-scale character portrait of Naruse." },
  { id: "k_chann",   file: "k_chann.png",   category: "full_scale", title: "K Channel",     year: "2026", medium: "Digital Fanart", desc: "Featured portrait study for K Channel." },
  { id: "fly_yel",   file: "fly_yel.png",   category: "full_scale", title: "Fly Yellow",    year: "2026", medium: "Digital Fanart", desc: "Yellow-palette dynamic floating character illustration." },
  { id: "fly_oran",  file: "fly_oran.png",  category: "full_scale", title: "Fly Orange",    year: "2026", medium: "Digital Fanart", desc: "Orange-palette dynamic floating character illustration." },
  { id: "freo",      file: "freo.png",      category: "full_scale", title: "Freo",          year: "2026", medium: "Digital Fanart", desc: "Full-scale character portrait study of Freo." },

  /* ── 高挑/場景QQ人（tall_scene） ── */
  { id: "sunset_rafel",     file: "sunset_rafel.png",     category: "tall_scene", title: "Sunset Rafel",     year: "2026", medium: "Digital Fanart", desc: "Rafel character portrait bathed in warm sunset hues." },
  { id: "ren",              file: "ren.png",              category: "tall_scene", title: "Ren",              year: "2026", medium: "Digital Fanart", desc: "Elongated silhouette composition of Ren." },
  { id: "noah_line",        file: "noah_line.png",        category: "tall_scene", title: "Noah Lineart",     year: "2026", medium: "Line Art",       desc: "Crisp lineart silhouette study of Noah." },
  { id: "bamby_line",       file: "bamby_line.png",       category: "tall_scene", title: "Bamby Lineart",    year: "2026", medium: "Line Art",       desc: "Detailed lineart study of Bamby." },
  { id: "chronoir",         file: "chronoir.png",         category: "tall_scene", title: "Chronoir",         year: "2026", medium: "Digital Fanart", desc: "Stage performance dual character illustration of Chronoir." },
  { id: "1st_rafel",        file: "1st_rafel.png",        category: "tall_scene", title: "1st Rafel",        year: "2026", medium: "Digital Fanart", desc: "First edition character composition of Rafel." },
  { id: "naruse_christmas", file: "naruse_christmas.png", category: "tall_scene", title: "Naruse Christmas", year: "2026", medium: "Digital Fanart", desc: "Christmas holiday edition illustration of Naruse." },
  { id: "murakumo",         file: "murakumo.png",         category: "tall_scene", title: "Murakumo",         year: "2026", medium: "Digital Fanart", desc: "Stylized character silhouette study of Murakumo." },
  { id: "goodnight_boys",   file: "goodnight_boys.png",   category: "tall_scene", title: "Goodnight Boys",   year: "2026", medium: "Digital Fanart", desc: "Night atmosphere scenic dual character illustration." },
  { id: "rafel_shark",      file: "rafel_shark.png",      category: "tall_scene", title: "Rafel Shark",      year: "2026", medium: "Digital Fanart", desc: "Playful shark hoodie themed character artwork of Rafel." },

  /* ── 迷你立繪（mini_profile） ── */
  { id: "plave_red",  file: "plave_red.png",  category: "mini_profile", title: "Plave Red",  year: "2026", medium: "Digital Fanart", desc: "Warm red palette Plave mini profile sticker illustration." },
  { id: "plave_blue", file: "plave_blue.png", category: "mini_profile", title: "Plave Blue", year: "2026", medium: "Digital Fanart", desc: "Cool blue palette Plave mini profile sticker illustration." },
  { id: "2boys",      file: "2boys.png",      category: "mini_profile", title: "Two Boys",   year: "2026", medium: "Digital Fanart", desc: "Dual character chibi duo standing profile artwork." },
  { id: "3skm",       file: "3skm.png",       category: "mini_profile", title: "3SKM",       year: "2026", medium: "Digital Fanart", desc: "Trio standing mini profile character illustration." },
  { id: "hamin_2",    file: "hamin_2.png",    category: "mini_profile", title: "Hamin 2",    year: "2026", medium: "Digital Fanart", desc: "Standing mini profile character illustration of Hamin." },

  /* ── 其他（other） ── */
  { id: "rain",         file: "rain.png",         category: "other", title: "Rain",         year: "2026", medium: "Digital Illustration", desc: "Rainy mood atmosphere graphic deco artwork." },
  { id: "peek",         file: "peek.png",         category: "other", title: "Peek",         year: "2026", medium: "Digital Illustration", desc: "Peeking character graphic deco study." },
  { id: "eyes",         file: "eyes.png",         category: "other", title: "Eyes Study",   year: "2026", medium: "Digital Study",        desc: "Expressive anime eye rendering graphic study." },
  { id: "cats_genshin", file: "cats_genshin.png", category: "other", title: "Cats Genshin", year: "2026", medium: "Digital Fanart",       desc: "Genshin Impact cat-themed playful illustration." }
];
