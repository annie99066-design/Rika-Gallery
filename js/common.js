/* ============================================================
 * common.js — 全站共用：頁首、頁尾、區塊標題、作品彈窗、防盜、工具函式
 * 載入順序：data/*.js 之後、各區塊 js 之前。
 * 對外提供 window.Gallery，各區塊程式只透過它取得資料與工具。
 * ============================================================ */
(function () {
  'use strict';
  const SITE = window.SITE, CATS = window.CATEGORIES, ALL = window.WORKS;
  const $ = (s, root) => (root || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ── 資料存取 ── */
  const works = ALL.filter((w) => !w.hidden);                       // 已排除下架作品
  const catById = Object.fromEntries(CATS.map((c) => [c.id, c]));
  const workById = Object.fromEntries(works.map((w) => [w.id, w]));
  const paths = {
    full: (w) => './assets/works/' + w.file,
    thumb: (w) => './assets/thumbs/' + w.id + '.jpg',      // 縮圖一律是 JPG（check.ps1 產生）
    pattern: (name) => './assets/patterns/' + name + '.png'
  };

  /* Fisher–Yates 洗牌（回傳新陣列） */
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  /* 某分類的作品：代表作固定第一；shuffleRest=true 時其餘隨機 */
  function worksOf(catId, shuffleRest) {
    const list = works.filter((w) => w.category === catId);
    const coverId = catById[catId] && catById[catId].cover;
    const cover = list.find((w) => w.id === coverId);
    const rest = list.filter((w) => w !== cover);
    return (cover ? [cover] : []).concat(shuffleRest ? shuffle(rest) : rest);
  }
  /* 所有出現過的標籤（依出現次數排序） */
  function allTags() {
    const count = {};
    works.forEach((w) => (w.tags || []).forEach((t) => { count[t] = (count[t] || 0) + 1; }));
    return Object.keys(count).sort((a, b) => count[b] - count[a]);
  }

  /* ── 防盜 ── */
  function protectImg(img) { img.draggable = false; img.addEventListener('contextmenu', (e) => e.preventDefault()); return img; }
  document.addEventListener('contextmenu', (e) => { if (e.target.tagName === 'IMG' || e.target.classList.contains('guard')) e.preventDefault(); });
  document.addEventListener('dragstart', (e) => { if (e.target.tagName === 'IMG') e.preventDefault(); });

  /* ── 頁首（依 SITE.nav 產生，連結到首頁上的各區塊） ── */
  /* 社群帳號：有 url 才加超連結，url 留空時只顯示文字 */
  const socialHtml = (s, cls) => s.url
    ? '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(s.url) + '" target="_blank" rel="noopener">𝕏 ' + esc(s.label) + '</a>'
    : '<span' + (cls ? ' class="' + cls + ' no-link"' : ' class="no-link"') + '>𝕏 ' + esc(s.label) + '</span>';
  const socialLinks = SITE.artist.socials.map((s) => socialHtml(s)).join('');
  const header = $('#siteHeader');
  if (header) {
    header.outerHTML =
      '<header class="topbar">' +
      '<a class="cell logo" href="#hero">' + esc(SITE.texts.wordmark) + '</a>' +
      '<nav class="cell nav">' + SITE.nav.map((n) => '<a href="#' + esc(n.id) + '">' + esc(n.label) + '</a>').join('') + '</nav>' +
      '<div class="cell socials">' + socialLinks + '</div></header>';
  }
  document.title = SITE.texts.wordmark + ' — ' + SITE.texts.subtitle;

  /* ── 每次開啟都從 hero 開始 ──
   * 瀏覽器預設會記住上次的捲動位置，網址若帶著 #commission 也會直接跳過去；
   * 這裡關掉捲動記憶、清掉網址上的 #，並讓導覽連結只捲動、不改網址。 */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const target = document.querySelector(a.getAttribute('href')); if (!target) return;
    e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' });
  });

  /* ── 區塊標題：<section id="x"> 內的 [data-title] 填入 SITE.nav 對應的 title ── */
  SITE.nav.forEach((n) => { const t = $('#' + n.id + ' [data-title]'); if (t) t.textContent = n.title; });

  /* ── 介面短標籤：任何元素加 data-ui="key" 就會填入 SITE.texts.ui[key] ── */
  document.querySelectorAll('[data-ui]').forEach((el) => { const v = SITE.texts.ui[el.dataset.ui]; if (v) el.textContent = v; });

  /* ── 頁尾（巨型字標＋社群） ── */
  const footer = $('#siteFooter');
  if (footer) {
    footer.outerHTML =
      '<footer class="site-footer">' +
      '<div class="foot-word">' + esc(SITE.texts.wordmark) + '</div>' +
      '<div class="foot-row mono"><span>© 2026 ' + esc(SITE.artist.handle) + ' · ' + esc(SITE.texts.subtitle) + '</span><span>' + socialLinks + '</span></div></footer>';
  }

  /* ── 分類切換事件：hero 點擊分類時通知 works 區塊（區塊之間只透過事件溝通） ── */
  function showCategory(catId) {
    document.dispatchEvent(new CustomEvent('gallery:category', { detail: catId }));
    const w = $('#works'); if (w) w.scrollIntoView({ behavior: 'smooth' });
  }

  /* ── 作品彈窗（自動插入，任何頁面都可呼叫 Gallery.openViewer） ── */
  document.body.insertAdjacentHTML('beforeend',
    '<div id="viewer" hidden><div class="viewer-panel">' +
    '<button class="v-close" data-close aria-label="關閉">✕</button>' +
    '<div class="v-img"><img id="vImg" alt=""><div class="guard"></div></div>' +
    '<div class="v-info"><span class="chip" id="vChip"></span><h3 id="vTitle"></h3><p class="mono dim" id="vMeta"></p><p id="vDesc"></p><div class="v-tags" id="vTags"></div>' +
    '<div class="v-nav"><button class="pill ghost" id="vPrev">← PREV</button><span class="mono" id="vCount"></span><button class="pill ghost" id="vNext">NEXT →</button></div>' +
    '</div></div></div>');
  const viewer = $('#viewer');
  protectImg($('#vImg'));
  let vList = [], vIdx = 0;
  function renderViewer() {
    const w = vList[vIdx], c = catById[w.category];
    $('#vImg').src = paths.full(w); $('#vImg').alt = w.title;
    $('#vChip').innerHTML = '<i style="background-image:url(' + paths.pattern(c.pattern) + ')"></i>' + esc(c.name);
    $('#vTitle').textContent = w.title;
    $('#vMeta').textContent = w.medium;
    $('#vDesc').textContent = w.desc || '';
    $('#vDesc').hidden = !w.desc;                       // 描述留空時不顯示
    $('#vTags').innerHTML = (w.tags || []).map((t) => '<span class="tag-chip">#' + esc(t) + '</span>').join('');
    $('#vCount').textContent = String(vIdx + 1).padStart(2, '0') + ' / ' + String(vList.length).padStart(2, '0');
  }
  function openViewer(list, index) { if (!list.length) return; vList = list; vIdx = Math.max(0, index); renderViewer(); viewer.hidden = false; }
  const step = (d) => { vIdx = (vIdx + d + vList.length) % vList.length; renderViewer(); };
  $('#vPrev').addEventListener('click', () => step(-1));
  $('#vNext').addEventListener('click', () => step(1));
  viewer.addEventListener('click', (e) => { if (e.target === viewer || e.target.hasAttribute('data-close')) viewer.hidden = true; });
  window.addEventListener('keydown', (e) => {
    if (viewer.hidden) return;
    if (e.key === 'Escape') viewer.hidden = true;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });

  window.Gallery = {
    SITE, cats: CATS, works, catById, workById, paths,
    worksOf, shuffle, allTags, protectImg, openViewer, showCategory, socialHtml,
    isViewerOpen: () => !viewer.hidden,
    $, esc,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
  };
})();
