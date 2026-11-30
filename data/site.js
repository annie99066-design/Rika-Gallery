/* ============================================================
 * data/site.js — 全站文字、作者資料、導覽列（區塊）、雨傘設定、委託流程
 * 修改文字只改這裡；HTML 內不寫死任何文案。
 * 規則：全站文案禁止使用宣稱「原創」的英文字樣（見 CLAUDE.md §4.5），作品多為二創 Fanart。
 * ============================================================ */
window.SITE = {

  /* 全站文字 */
  texts: {
    loadingPrimary:   "CURATING STUDIO ARCHIVE...",
    loadingSecondary: "LOADING ARTWORKS",
    wordmark:         "Gallery",
    subtitle:         "ILLUSTRATION & FANART VISUAL ARCHIVE",
    ui: {                                   // 介面短標籤（HTML 以 data-ui="key" 取用）
      viewMore:   "VIEW MORE →",
      reload:     "RELOAD ↻",
      dragToSpin: "⟲ DRAG TO SPIN",
      empty:      "NO WORKS FOUND"
    }
  },

  /* 作者資料（about 區塊、頁首與頁尾的社群連結） */
  artist: {
    handle:      "rika",
    displayName: "RIKA",
    role:        "ILLUSTRATOR & FANART CREATOR",
    bio:         "Independent illustrator focusing on crisp flat-color aesthetics, character silhouettes, and stylized visual storytelling.",
    mascots:     ["./assets/site/gigi_cat.png", "./assets/site/hana_cat.png"],  // Loading 與 about 的彈跳貓咪（去背 PNG）
    puddlePattern: "cross",                                                    // about 區塊水漥圖紋（assets/patterns/ 內的名稱）
    socials: [
      { label: "@rika_7sec",     url: "https://x.com/rika_7sec" },
      { label: "@hururu_drawww", url: "https://x.com/hururu_drawww" }
    ]
  },

  /* 導覽列＝首頁上的區塊（由上到下的順序）
   * 新增區塊時在這裡加一筆，頁首會自動出現連結。
   * id    必須等於 index.html 裡 <section id="..."> 的值，也等於 js/<id>.js 的檔名
   * label 頁首導覽文字（英文大寫）
   * title 區塊大標題 */
  nav: [
    { id: "works",      label: "WORKS",      title: "Works" },
    { id: "about",      label: "ABOUT",      title: "About" },
    { id: "commission", label: "COMMISSION", title: "Commission" }
  ],

  /* 雨傘設定 */
  umbrella: {
    minPanels: 6          // 傘片至少 6 片；分類數不足時自動重複（例：5 類 → 10 片）
  },

  /* commission 區塊 */
  commission: {
    note: "FLOW · 委託流程（文字暫定）",
    steps: [
      { title: "詢問與需求", text: "透過 X 私訊告知用途、角色資料與期望交期。", pattern: "zigzag" },
      { title: "報價與排程", text: "確認內容後提供報價與預計完成時間。",       pattern: "lattice" },
      { title: "草稿確認",   text: "提供草稿，可在此階段調整構圖與細節。",     pattern: "triangle" },
      { title: "完稿交付",   text: "完成上色後交付高解析度檔案。",             pattern: "cross" }
    ]
  }
};
