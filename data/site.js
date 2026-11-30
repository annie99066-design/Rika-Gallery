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
    bio:         "An illustrator who loves virtual streamers, virtual idols, and different kinds of anime games.",
    mascots:     ["./assets/site/gigi_cat.png", "./assets/site/hana_cat.png"],  // Loading 與 about 的彈跳貓咪（去背 PNG）
    puddlePattern: "cross",                                                    // about 區塊水漥圖紋（assets/patterns/ 內的名稱）
    socials: [                                       // url 留空字串 = 只顯示文字、不加超連結
      { label: "@rika_7sec",     url: "" },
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
    open:   false,                                   // true = 開放委託；false = 顯示下方 notice
    notice: "【委託未開放】",                          // 前面會自動加紅燈小點
    note:   "FLOW · 委託流程",
    steps: [
      { title: "詢問與需求", text: "透過郵件或私訊聯繫，說明用途、角色資料與期望交期等需求。",         pattern: "zigzag" },
      { title: "報價與排程", text: "確認需求後提供報價與交付期限，並視委託內容支付訂金。",             pattern: "lattice" },
      { title: "草稿確認",   text: "提供草稿確認無設定錯誤，細節修改程序依詢問階段商定之範圍進行。", pattern: "triangle" },
      { title: "完稿交付",   text: "交付成圖檔案並完成訂單。",                                         pattern: "cross" }
    ]
  }
};
