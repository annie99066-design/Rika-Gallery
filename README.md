# Rika-Gallery — 雨天的畫廊

插畫作者 **Rika** 的個人作品集網站。主題延伸自作者的作品 `rain.png`（幾何圖紋雨傘＋圓形水漥）：拖曳轉動首頁的雨傘選擇作品分類，再往下捲到漫畫分格的作品牆瀏覽。

---

## 1. 專案簡介

- **內容**：展示二創（Fanart）與插畫作品、作者簡介、社群連結與委託流程。
- **一頁式結構**，由上到下分成四個區塊：
  - **hero**：可以拖曳轉動的透視雨傘，傘片對應作品分類；傘柄下掛著代表作吊牌；水漥會跟著傘片換圖紋，點擊有漣漪。
  - **works**：依圖片比例自動排版的漫畫分格，可以依分類或角色標籤篩選，點擊作品開啟彈窗。
  - **about**、**commission**（四格漫畫式流程）。
- **技術**：純靜態 HTML／CSS／Vanilla JS，沒有框架，也不需要打包，部署在 GitHub Pages。
- **設計重點**：內容和畫面完全分開。作者最常做的「增減作品、調整分類、修改文字」只需要改 `data/` 資料夾裡的三個檔案。

## 2. GitHub Repository

<https://github.com/annie99066-design/Rika-Gallery>

## 3. 網頁連結

<https://annie99066-design.github.io/Rika-Gallery/>

## 4. CLAUDE.md

[CLAUDE.md](./CLAUDE.md)：寫給 AI 的專案規則，包含專案目的、視覺風格、頁面結構、資料格式、命名規則、新增內容 SOP、禁止事項與完成檢查清單。

## 5. 這套規則如何幫助 AI 繼續新增內容

| 規則 | 寫在哪裡 | 讓 AI 下次能自己做對什麼 |
| :--- | :--- | :--- |
| **命名與資料夾規則** | CLAUDE.md §3 | 新檔案一律用小寫加底線命名，作品 id 就是檔名，並規定圖片、縮圖、圖紋各放在哪個資料夾。AI 不需要猜檔名，也不會因為大小寫不一致讓 GitHub Pages 破圖。 |
| **資料與畫面分離** | CLAUDE.md §0、§6 | 內容只改 `data/`、外觀只改 `css/`、行為只改 `js/`。新增作品就是加一行資料，AI 不會去複製 HTML 結構。 |
| **區塊範本與固定段落** | `templates/section.html`、CLAUDE.md §5、§8.6 | 每個區塊的骨架固定：`<section id>`、自動填字的標題、對應的 `js/<id>.js`，script 也有固定的載入順序。頁首導覽由 `SITE.nav` 自動產生，新區塊的格式自然跟舊區塊一致。 |
| **設計系統與元件清單** | CLAUDE.md §4 | 顏色變數、字體、可沿用的元件 class（`.pill`、`.panel`、`.koma`…）都列出來了，新區塊直接沿用，不會各做各的風格。 |
| **新增內容 SOP** | CLAUDE.md §8 | 新增作品、下架、調整分類、加標籤、修改文字、新增區塊，各有步驟清單，AI 照著做就好。 |
| **完成檢查清單＋自動檢查** | CLAUDE.md §10、`tools/check.ps1` | AI 做完要跑 `check.ps1`。它會自動確認檔案存在且大小寫一致、id 和分類對得上、代表作有效、每個導覽項目都有對應的區塊和程式、載入順序正確，也會掃描絕對路徑和禁用字，並自動產生縮圖，必須 PASS 才算完成。 |

**範例：之後要新增一幅作品**
AI 讀完 CLAUDE.md §0 之後，會把圖片改成 `new_work.png` 放進 `assets/works/`，在 `data/works.js` 加一行資料，再執行 `tools/check.ps1`。縮圖自動產生，傘、作品牆、彈窗也會自動更新，不需要改任何程式。

**範例：之後要新增一個「FAQ」區塊**
AI 照 CLAUDE.md §8.6 的步驟：把 `templates/section.html` 的區塊貼進 `index.html`，改成 `faq`，建立 `js/faq.js`，在 `data/site.js` 的 `nav` 加一筆。頁首連結和區塊標題會自動出現，風格和其他區塊一致。最後用 `check.ps1` 確認區塊、程式和載入順序都正確。

---

## 本地預覽與檢查

```powershell
powershell -ExecutionPolicy Bypass -File tools/serve.ps1     # 開 http://localhost:8080/
powershell -ExecutionPolicy Bypass -File tools/check.ps1     # 完成檢查＋產生縮圖
```

> 網站作品多為二創（Fanart），版權屬於原作與各角色權利人；插畫圖檔請勿轉載或另作他用。
