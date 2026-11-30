# CLAUDE.md — Rika-Gallery 個人插畫作品集：AI 協作規則

> 這份文件寫給 AI（以及未來的自己）。在這個專案做任何修改之前，先讀完本文件。
> 目標：讀完之後，你知道**這個專案應該怎麼繼續做下去**，新增的內容會跟舊的一致，而且做完會自己檢查。

---

## 0. 快速指引（先看這裡）

| 你被要求做的事 | 只需要動的地方 | 詳細步驟 |
| :--- | :--- | :--- |
| 新增一幅作品 | `assets/works/` 放圖 ＋ `data/works.js` 加一行 | §8.1 |
| 下架一幅作品 | `data/works.js` 該行加 `hidden: true` | §8.2 |
| 新增／刪除／改名分類 | `data/categories.js`（＋相關作品的 `category`） | §8.3 |
| 幫作品加角色標籤 | `data/works.js` 該行的 `tags` | §8.4 |
| 修改任何文字 | `data/site.js` | §8.5 |
| 新增一個內容區塊 | 用 `templates/section.html` ＋ `data/site.js` 的 `nav` ＋ `js/<區塊id>.js` | §8.6 |
| 做完任何改動 | 執行 `tools/check.ps1`，並跑完 §10 檢查清單 | §10 |

**黃金規則**：內容（文字、作品、分類）只改 `data/`；外觀只改 `css/style.css`；行為只改 `js/`。HTML 只放骨架，不寫死任何內容。

---

## 1. 專案目的

- 作者 **Rika** 的個人插畫作品集，展示二創（Fanart）與插畫作品、作者簡介、社群連結與委託流程。
- 主題是「**雨天的畫廊**」：延伸作者的作品 `rain.png`（幾何圖紋雨傘＋圓形水漥）。訪客轉動雨傘選擇分類，往下捲動到漫畫分格裡瀏覽作品。
- 作者會**經常增減作品、調整分類、修改文字**，所以架構以「改資料檔就能更新」為最高原則。

---

## 2. 技術與部署規範

- 純靜態網站：HTML5 ＋ 原生 CSS ＋ Vanilla JavaScript。**不使用**框架、打包工具、npm、Tailwind。
- **一頁式網站**：所有內容都在 `index.html`，由上到下分成數個 `<section>` 區塊，可以一路捲動經過所有區塊，頁首導覽是錨點連結（`#works`…）。
- 資料用 `<script>` 載入的全域常數（`window.SITE`、`window.CATEGORIES`、`window.WORKS`），**不使用 `fetch()`**，雙擊 HTML 也能開。
- 部署在 GitHub Pages：<https://annie99066-design.github.io/Rika-Gallery/>（repo：`annie99066-design/Rika-Gallery`，分支 `main`、根目錄）。
- 所有路徑一律用 **`./` 開頭的相對路徑**（例：`./assets/works/rain.png`），**禁止** `/assets/...` 這類根目錄絕對路徑（在 Pages 的子路徑下會失效）。
- GitHub Pages 跑在 Linux 上，**檔名大小寫必須和程式碼完全一致**。
- 外部依賴只有 Google Fonts（Gaegu、Zen Maru Gothic、Space Mono）。圖示用文字符號或內嵌 SVG。
- 本地預覽：`powershell -ExecutionPolicy Bypass -File tools/serve.ps1`，開 `http://localhost:8080/`。

---

## 3. 目錄結構與命名規則

```text
/
├── index.html            唯一的頁面：Loading ＋ hero ＋ works ＋ about ＋ commission 四個區塊
├── CLAUDE.md             本文件
├── README.md             專案簡介與作業說明
├── data/                 ★ 內容資料（最常改）
│   ├── site.js           全站文字、作者、導覽列（區塊清單）、雨傘設定、委託流程
│   ├── categories.js     分類（順序＝顯示順序＝傘片順序）
│   └── works.js          作品清單（一行一幅）
├── css/style.css         全站唯一樣式表
├── js/
│   ├── common.js         共用：頁首、頁尾、區塊標題、作品彈窗、防盜、工具函式（window.Gallery）
│   ├── hero.js           hero 區塊（Loading、雨傘、雨、吊牌、水漥）
│   ├── works.js          works 區塊（分類／標籤篩選、漫畫分格）
│   ├── about.js          about 區塊
│   └── commission.js     commission 區塊
├── templates/section.html   新區塊範本（HTML ＋ JS）
├── tools/
│   ├── serve.ps1         本地預覽伺服器
│   ├── check.ps1         完成檢查＋自動產生縮圖
│   └── layout-editor.html  （本機專用，不上傳）作品區排版調整器：作者拖拉調整後匯出 JSON 給 AI 參考
└── assets/
    ├── works/            作品原圖
    ├── thumbs/           縮圖 <id>.jpg（check.ps1 自動產生：最長邊 640px、JPG 品質 82、透明處填白；禁止手動修改）
    ├── patterns/         傘面圖紋（取自 rain.png）
    ├── site/             介面素材（貓咪 gigi_cat.png、hana_cat.png、分頁小圖示 favicon.png 等）
    └── bg/               背景圖
```

### 命名規則（全部適用）

| 對象 | 規則 | 範例 |
| :--- | :--- | :--- |
| 所有素材檔名 | 全小寫英文、數字、底線；副檔名小寫 `.png` / `.jpg` / `.webp` | `sunset_rafel.png` ✅　`Sunset Rafel.PNG` ❌ |
| 作品 id | ＝作品檔名去掉副檔名 | `sunset_rafel.png` → `sunset_rafel` |
| 分類 id | 小寫英文＋底線，描述畫風 | `full_scale`、`mini_profile` |
| 標籤 | 小寫英文＋底線，描述角色或團體 | `luxiem`、`plave` |
| 區塊 id | 小寫英文＋底線；`<section id>`＝`nav` 的 `id`＝`js/<id>.js` | `faq` ↔ `<section id="faq">` ↔ `js/faq.js` |
| 圖紋 | `assets/patterns/<名稱>.png`，名稱為小寫英文 | `zigzag.png` |

- 去背圖一定存成 **PNG**（JPG 沒有透明背景）。
- 檔名不要有空白、括號、中文、連字號。

---

## 4. 視覺風格（設計系統）

### 4.1 主題與調性
- 「雨天的畫廊」：米白紙張底、暖灰手繪線條、粉彩水彩圖紋（取自 `rain.png` 的傘面與水漥）、漫畫分格。
- 輕快、手作感、留白多；作品永遠是主角，裝飾不搶色。

### 4.2 色彩（定義在 `css/style.css` 的 `:root`，新增元件只能用這些變數）
| 變數 | 色碼 | 用途 |
| :--- | :--- | :--- |
| `--paper` | `#FBFAF7` | 頁面底色 |
| `--line` | `#6B6B6B` | 線條、邊框、主要按鈕、字標 |
| `--ink` | `#5E5E5E` | 內文 |
| `--ink-soft` | `#8A8A8A` | 次要文字 |
| `--panel-ink` | `#4D4D4D` | 漫畫格框線 |
| `--lemon` / `--sky` / `--pink` / `--lilac` | 粉彩 | 只用於小面積點綴 |

粉彩色主要由**圖紋圖片**提供，不要在 CSS 新增大面積彩色背景。

### 4.3 字體
| 變數 | 字體 | 用途 |
| :--- | :--- | :--- |
| `--hand` | Gaegu 700 | 字標「Gallery」與各區塊大標題（暫代作者手寫字） |
| `--body` | Zen Maru Gothic | 中英文內文 |
| `--mono` | Space Mono | 小標籤、編號、按鈕文字（英文大寫、字距加寬） |

### 4.4 固定元件（新區塊直接沿用 class，不要重新發明）
| class | 外觀 | 用途 |
| :--- | :--- | :--- |
| `section.block` | 上下 72px、左右 5vw 的區塊留白 | 每個內容區塊的外框 |
| `.section-title` | Gaegu 大標題 | 每個區塊的標題（加 `data-title` 自動填字） |
| `.pill` / `.pill.ghost` | 圓角膠囊按鈕（實心灰／白底） | 所有按鈕與外連 |
| `.tab` | 帶圖紋圓點的膠囊標籤 | 分類篩選 |
| `.tag-chip` | `#標籤` 小膠囊 | 角色標籤篩選 |
| `.panel` | 3px 深灰框的漫畫格，滑過出現白網點＋圓角對話框標題 | 作品縮圖 |
| `.title-banner` | 滿版寬橫幅：兩種圖紋的正方形小格交錯拼成棋盤（格間留白線）＋中央圓形對話框 | 分類標題（每個分類作品的上方） |
| `.bubble` | 圓角對話框（帶尖角） | 說明文字區塊 |
| `.koma` | 四格漫畫格（左上編號圓章） | 流程、步驟 |
| `.mono` / `.dim` / `.center` | 等寬小字／淡色／置中 | 輔助資訊 |

### 4.5 品牌用語
- 全站**禁止**出現宣稱原創版權的英文字樣（全大寫的 O-R-I-G-I-N-A-L，以及加上 ARTWORK 的寫法），因為作品多為二創。check.ps1 會自動掃描。
- 改用 `ILLUSTRATION`、`FANART`、`VISUAL ARCHIVE`、`STUDIO` 等中性詞彙。
- 介面短標籤用英文大寫（WORKS、VIEW MORE）；說明文字用中文。

### 4.6 版權紅線
- **嚴禁**使用 AI 生成圖片、圖庫佔位圖（Unsplash 等）或程式繪製的插畫替代作者作品。
- 圖片還沒準備好時，只能用純色框加上檔案路徑文字佔位。

---

## 5. 頁面結構（一頁式）

### 5.1 `index.html` 的固定骨架
```html
<body>
  <div id="loading">…</div>                 <!-- Loading 遮罩 -->
  <div id="siteHeader"></div>               <!-- common.js 依 SITE.nav 產生頁首（錨點導覽） -->
  <main id="main">
    <section id="hero">…</section>          <!-- 第一個區塊固定是 hero，不放進 nav -->
    <section id="works" class="block">
      <h2 class="section-title" data-title></h2>   <!-- 標題自動取 SITE.nav 的 title -->
      …
    </section>
    …其他區塊，順序＝SITE.nav 的順序…
  </main>
  <div id="siteFooter"></div>               <!-- common.js 產生頁尾（巨型字標＋社群） -->
  <!-- 載入順序固定：資料 → 共用 → 各區塊（和區塊由上到下的順序相同） -->
  <script src="./data/site.js"></script>
  <script src="./data/categories.js"></script>
  <script src="./data/works.js"></script>
  <script src="./js/common.js"></script>
  <script src="./js/hero.js"></script>
  <script src="./js/works.js"></script>
  …
</body>
```
- 每個區塊（hero 除外）都以 `<h2 class="section-title" data-title></h2>` 開頭。
- 作品彈窗由 `common.js` 自動插入，任何區塊都能呼叫 `Gallery.openViewer(list, index)`。
- 區塊之間不直接呼叫彼此的程式：hero 要切換作品分類時呼叫 `Gallery.showCategory(id)`，它會送出 `gallery:category` 事件並捲動到 works。

### 5.2 各區塊內容（由上到下）
| 區塊 | 內容 |
| :--- | :--- |
| `hero` | 分成兩層：`.hero-stage`（巨型字標、副標、雨、透視雨傘、傘面右側「DRAG TO SPIN」提示、吊牌代表作、水漥；`hero.js` 以這一層計算尺寸）與 `.hero-panel`（分類資訊：編號、名稱、代號、作品數、VIEW MORE、RELOAD；分類圓鈕）。電腦版面板疊在舞台上（資訊在右、圓鈕在左下）；手機版（820px 以下）面板移到舞台下方，網點背景延伸到面板。 |
| `works` | `Works` 標題 → 分類標籤列 → #標籤列（有標籤才顯示）→ 每個分類：分類橫幅＋漫畫分格 |
| `about` | `About` 標題 → 彈跳貓咪＋水漥 ／ 自介對話框＋社群 |
| `commission` | `Commission` 標題 → 不開放時的提示（紅燈小點＋【委託未開放】）→ 說明小字 → 四格流程 |

---

## 6. 資料格式

### 6.1 `data/works.js`（一行一幅）
```js
{ id: "rain", file: "rain.png", category: "other", title: "Rain",
  medium: "Digital Illustration", desc: "", tags: ["luxiem"], hidden: false }
```
| 欄位 | 必填 | 說明 |
| :--- | :--- | :--- |
| `id` | ✅ | ＝檔名去掉副檔名，唯一 |
| `file` | ✅ | `assets/works/` 內的檔名，大小寫完全一致 |
| `category` | ✅ | 必須是 `categories.js` 裡存在的 id |
| `title` / `medium` / `desc` | ✅ | 文字資訊；標題用英文；`desc` 可以是空字串 `""`，留空時彈窗不顯示描述。作品資料**不記錄年份** |
| `tags` | 選填 | 角色／團體標籤陣列 |
| `hidden` | 選填 | `true` 時不顯示（下架但保留資料） |

### 6.2 `data/categories.js`（陣列順序＝顯示順序＝傘片順序）
```js
{ id: "full_scale", name: "正比人物", label: "_love.OvO_", pattern: "lattice", bannerPattern: "violet", cover: "k_chann" }
```
| 欄位 | 說明 |
| :--- | :--- |
| `id` | 分類代號 |
| `name` | 中文名（標籤、hero 側欄、分類橫幅） |
| `label` | 英文小代號 |
| `pattern` | 主圖紋，用在傘面、水漥、標籤圓點，對應 `assets/patterns/<pattern>.png`；**每類不重複**。可用：zigzag lattice triangle cross harlequin lime violet diamond |
| `bannerPattern` | 選填。分類橫幅的第二個圖紋，和 `pattern` 交錯拼成棋盤格；可以和其他分類重複；省略時橫幅只用 `pattern` |
| `cover` | 代表作的作品 id，必須屬於本分類 |

### 6.3 分類與標籤的分工
- **分類＝畫風**（Q 版、正比、場景…），數量少而穩定，建議 **3～8 類、每類 4～12 幅**。
- **標籤＝角色或團體**，可以自由增加。**新角色只加標籤，不新增分類。**

### 6.4 `data/site.js`
| 欄位 | 內容 |
| :--- | :--- |
| `texts` | Loading 文字、字標、副標；`texts.ui` 是介面短標籤，HTML 用 `data-ui="key"` 取用 |
| `artist` | 作者名稱、頭銜、自介（英文）、吉祥物圖（`mascots`）、about 水漥圖紋、社群帳號（`url` 留空字串時只顯示文字、不加超連結） |
| `nav` | 區塊清單 `{ id, label, title }`，順序＝頁首導覽順序＝區塊在頁面上的順序 |
| `umbrella.minPanels` | 傘片下限 |
| `commission` | `open`（是否開放委託；`false` 時在流程上方顯示 `notice` 提示）、說明小字與四格流程步驟 |

---

## 7. 互動規則（修改行為時不可破壞）

1. **Loading**：純白遮罩，`SITE.artist.mascots` 兩隻貓以 0.34 秒間隔交替彈跳（`translateY(-13px)`），下方兩行文字。載入完成或最多 3.5 秒後淡出。
2. **雨傘**：有透視感、角度固定、**傘柄固定不轉**，只有傘面可以拖曳轉動（有慣性，放手後停在某一片）。
   - 傘片數＝分類數 × 重複次數，至少 `SITE.umbrella.minPanels` 片，由程式自動計算，**不可寫死**。
   - 傘片圖紋＝該分類的 `pattern`。點旁邊的傘片會轉過去，點正面那片會捲動到 works 並切換到該分類。hero 在畫面上時，鍵盤左右鍵也可以轉。
   - 「DRAG TO SPIN」提示放在傘面右側；右邊空間不夠時改放在傘面右下方。
3. **水漥**：圖紋＝正面傘片的分類圖紋，點擊或滑過會有漣漪；點擊同樣捲動到 works 並切換分類。
4. **吊牌**：掛在傘柄 J 形彎鉤下方，位於傘面和水漥之間，左右輕微擺動；顯示正面分類的代表作，切換時直接換圖（不翻轉）。點擊開啟作品彈窗；RELOAD 會在同分類隨機換一張。吊牌上**不放**分類文字標籤。
5. **作品排序**：每個分類的**代表作固定第一**，其餘作品**每次載入頁面用 Fisher–Yates 隨機洗牌**。ALL 依分類順序串接。
6. **漫畫分格**：每個分類由上到下是「分類橫幅 `.title-banner`（滿版寬，電腦版高 220px、手機版 130px）」＋「作品列」。作品依圖片比例自動排成等高的列，不裁切、不手動排版；每個分類都從新的一列開始。橫幅底圖用正方形小格拼成，不可把單張圖紋拉大當底圖（會模糊）。
7. **作品彈窗**：大圖＋資訊（分類、標題、媒材、描述、標籤），可切換上一張／下一張，按 ESC 或點背景關閉。
8. **捲動**：整頁可以從 hero 一路捲動到頁尾；頁首錨點連結以平滑捲動跳到各區塊（不改變網址），區塊頂端會留出頁首的高度。**每次開啟或重新整理都從 hero 開始**：`common.js` 關閉瀏覽器的捲動記憶（`history.scrollRestoration = 'manual'`），並清掉網址上的 `#區塊`。
9. **防盜**：所有作品 `<img>` 都要 `draggable="false"` 並阻止右鍵選單（用 `Gallery.protectImg(img)`），彈窗大圖上方要有透明防護層。
10. **減少動態**：系統設定為減少動態（`prefers-reduced-motion`）時，停止雨和吊牌擺動。

---

## 8. 新增內容 SOP

### 8.1 新增作品
1. 圖片改成符合 §3 規則的檔名，放進 `assets/works/`。
2. 在 `data/works.js` 對應分類的區塊加一行（欄位見 §6.1），`id` ＝ 檔名去掉副檔名。
3. 執行 `tools/check.ps1`，它會自動產生縮圖並檢查資料。

### 8.2 下架作品
- **暫時下架**：該行加 `hidden: true`（推薦，之後隨時能放回來）。
- **永久移除**：刪掉該行。圖檔可以留著，check 會列為「未列入資料的圖」提醒。
- 如果下架的是某分類的 `cover`，要同時換掉 `categories.js` 的 `cover`。

### 8.3 新增／刪除／調整分類
1. 在 `data/categories.js` 新增或刪除一行；陣列順序就是顯示順序。
2. 新分類要選一個**還沒被使用**的 `pattern`，`cover` 要指向屬於這個分類的作品。
3. 把相關作品的 `category` 改成新 id；刪除分類時，原本的作品要全部移到其他分類。
4. 傘片會自動重新計算，**不要**改 `js/hero.js`。

### 8.4 加角色標籤
- 在作品那一行加 `tags: ["角色名"]`。works 區塊會自動出現 `#角色名` 篩選，不需要改程式。

### 8.5 修改文字
- 所有文案都在 `data/site.js`；作品文字在 `data/works.js`；分類名稱在 `data/categories.js`。
- **禁止**到 HTML 或 JS 裡直接改文案。

### 8.6 新增內容區塊（例如 FAQ、News）
1. 打開 `templates/section.html`，把其中的 `<section>` 貼進 `index.html` 的 `<main>`，放在想要的位置。
2. 把 `sectionname` 全部改成區塊 id（小寫英文＋底線）。
3. 在 `index.html` 最下方的區塊 script 之間，依區塊順序加上 `<script src="./js/<id>.js"></script>`。
4. 照範本裡的 JS 建立 `js/<id>.js`，開頭先判斷 `if (!$('#<id>')) return;`，內容用 `window.Gallery` 的工具產生；文字放進 `data/site.js` 新增的欄位。
5. 在 `data/site.js` 的 `nav` 依位置插入 `{ id, label, title }`，頁首就會出現連結，標題也會自動填入。
6. 版面只用 §4.4 的既有元件；真的需要新樣式時，加在 `css/style.css` 最後面，並以區塊 id 當註解標題。

---

## 9. 禁止事項

- ❌ 在 HTML 寫死文案、作品清單或分類（一律從 `data/` 產生）。
- ❌ 新增獨立的 `.html` 頁面（網站是一頁式，新內容一律做成 `index.html` 裡的區塊）。
- ❌ 使用 `/` 開頭的絕對路徑、大小寫不一致的檔名、含空白或括號的檔名。
- ❌ 手動修改 `assets/thumbs/`（由 check.ps1 產生）。
- ❌ 出現宣稱原創的英文字樣；使用 AI 生成或圖庫圖片。
- ❌ 加入框架、打包工具或 `fetch()` 讀本地檔。
- ❌ 在 `js/hero.js` 寫死傘片數或分類名稱。
- ❌ 為了單一區塊另外建立 CSS 檔，或在區塊裡複製頁首頁尾。
- ❌ 修改作者沒有要求修改的視覺或互動；有疑慮時先詢問作者。

---

## 10. 完成檢查清單（每次改完都要跑）

1. 執行：`powershell -ExecutionPolicy Bypass -File tools/check.ps1`，結果必須是 **PASS**（WARN 可以接受，但要回報給作者）。
   check.ps1 會自動檢查：
   - 每個 `file` 都存在，大小寫完全一致；檔名符合命名規則；`id` ＝ 檔名、沒有重複。
   - 每個 `category` 都存在；每個分類的 `cover` 存在且屬於該分類；`pattern` 圖檔存在且不重複。
   - 補產生或更新 JPG 縮圖、刪除已無原圖的舊縮圖；列出 `assets/works/` 裡沒有列入資料的圖（WARN）。
   - 效能原則：作品區與吊牌一律用縮圖（`Gallery.paths.thumb`），只有彈窗才載入原圖（`Gallery.paths.full`）。
   - `SITE.nav` 的每個 id 在 `index.html` 都有 `<section>`、以 `data-title` 標題開頭、有對應的 `js/<id>.js`，而且 script 順序正確。
   - 沒有 `/` 開頭的絕對路徑，沒有禁用字樣。
2. 用 `tools/serve.ps1` 開本地預覽，至少確認：整頁可以從頭捲到尾、雨傘能轉、點分類會跳到 works 並篩選、彈窗能開、新增的內容有出現；也要把視窗縮窄看一次。
3. 新增區塊時，確認頁首導覽有新連結，點下去會捲到正確位置。
4. 回報給作者：改了哪些檔案、check 的結果、還沒完成的地方。
5. 作者用 GitHub Desktop 執行 Commit → Push，約一分鐘後到 GitHub Pages 網址確認。

---

## 11. 目前狀態與待辦（每次完成或新增待辦時更新本節）

**已確認的內容**：5 個分類與名稱、39 幅作品的英文標題、About 英文自介、委託流程四步驟文字、委託狀態為未開放（`commission.open: false`）。作品資料不記錄年份。

**尚未完成**：
- 「Gallery」字標暫時用 Gaegu 字型，之後換成作者的手寫字 PNG（放在 `assets/site/`，例：`wordmark.png`）。
- 角色標籤：結構已就緒，尚未替作品加 `tags`（作者決定暫不加）。
- 作品描述：目前全部留空（`desc: ""`），作者想補時再填。
