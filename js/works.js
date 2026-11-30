/* ============================================================
 * works.js — works 區塊：分類標籤、#標籤篩選、漫畫分格、彈窗
 * hero 點擊分類時會送出 'gallery:category' 事件，這裡接收後切換分類。
 * 排序：代表作固定第一，其餘每次進入頁面隨機洗牌（Fisher–Yates）。
 * ============================================================ */
(function () {
  'use strict';
  const G = window.Gallery, { cats, catById, paths, $, esc } = G;
  if (!$('#works')) return;
  let currentCat = 'all', currentTag = '';

  /* 進入頁面時洗牌一次，切換篩選時沿用同一個順序 */
  const order = {};
  cats.forEach((c) => { order[c.id] = G.worksOf(c.id, true); });

  /* 圖片比例快取（漫畫分格排版用） */
  const ratio = {};
  function loadRatios(list) {
    return Promise.all(list.map((w) => ratio[w.id] ? null : new Promise((res) => {
      const im = new Image();
      im.onload = () => { ratio[w.id] = im.naturalWidth / im.naturalHeight; res(); };
      im.onerror = () => { ratio[w.id] = 1; res(); };
      im.src = paths.thumb(w);
    })));
  }

  function groups() {
    const pick = currentCat === 'all' ? cats : [catById[currentCat]];
    return pick.map((c) => ({ c, list: order[c.id].filter((w) => !currentTag || (w.tags || []).includes(currentTag)) }))
      .filter((g) => g.list.length);
  }

  function renderFilters() {
    const total = G.works.length;
    $('#tabs').innerHTML = '<button class="tab' + (currentCat === 'all' ? ' active' : '') + '" data-c="all"><i style="background:#ddd"></i>ALL <small>' + total + '</small></button>' +
      cats.map((c) => '<button class="tab' + (currentCat === c.id ? ' active' : '') + '" data-c="' + c.id + '"><i style="background-image:url(' + paths.pattern(c.pattern) + ')"></i>' + esc(c.name) + ' <small>' + order[c.id].length + '</small></button>').join('');
    document.querySelectorAll('#tabs .tab').forEach((t) => t.addEventListener('click', () => { currentCat = t.dataset.c; render(); }));
    const tags = G.allTags(), row = $('#tagRow');
    row.hidden = !tags.length;
    row.innerHTML = tags.length ? '<button class="tag-chip' + (!currentTag ? ' active' : '') + '" data-t="">#all</button>' +
      tags.map((t) => '<button class="tag-chip' + (currentTag === t ? ' active' : '') + '" data-t="' + esc(t) + '">#' + esc(t) + '</button>').join('') : '';
    row.querySelectorAll('.tag-chip').forEach((b) => b.addEventListener('click', () => { currentTag = b.dataset.t; render(); }));
  }

  /* 分類橫幅：滿版寬，底圖由 pattern 與 bannerPattern 兩種正方形圖紋交錯拼成棋盤格（每格小，不會模糊） */
  function bannerEl(c, Wc) {
    const h = Wc < 700 ? 130 : 220, rowsN = 2, gapPx = 5;
    const tile = (h - 6 - gapPx * (rowsN - 1)) / rowsN;               // 6 = 上下框線
    const cols = Math.ceil((Wc - 6 + gapPx) / (tile + gapPx));
    const a = paths.pattern(c.pattern), b = paths.pattern(c.bannerPattern || c.pattern);
    let cells = '';
    for (let r = 0; r < rowsN; r++) for (let k = 0; k < cols; k++) cells += '<i style="background-image:url(' + ((r + k) % 2 ? b : a) + ')"></i>';
    const el = document.createElement('div');
    el.className = 'title-banner';
    el.style.height = h + 'px';
    el.innerHTML = '<div class="banner-tiles" style="grid-template-columns:repeat(' + cols + ',' + tile + 'px);grid-auto-rows:' + tile + 'px;gap:' + gapPx + 'px">' + cells + '</div>' +
      '<div class="bubble-title"><b>' + esc(c.name) + '</b><span>' + esc(c.label) + '</span></div>';
    return el;
  }

  /* 漫畫分格：每個分類＝橫幅＋依比例排成的等高列（每類都從新的一列開始） */
  function renderComic() {
    const box = $('#comicView'), Wc = box.clientWidth, gap = 14, targetH = Wc < 700 ? 170 : 250;
    const gs = groups(), flat = gs.flatMap((g) => g.list);
    box.innerHTML = '';
    if (!flat.length) { box.innerHTML = '<p class="empty mono">' + esc(G.SITE.texts.ui.empty) + '</p>'; return; }
    gs.forEach((g) => {
      const grp = document.createElement('div'); grp.className = 'cat-group';
      grp.appendChild(bannerEl(g.c, Wc));
      const rows = []; let row = [], sum = 0;
      g.list.forEach((w) => { const a = ratio[w.id] || 1; row.push({ w, a }); sum += a; if (sum * targetH + gap * (row.length - 1) >= Wc) { rows.push({ row, h: (Wc - gap * (row.length - 1)) / sum }); row = []; sum = 0; } });
      if (row.length) rows.push({ row, h: Math.min(targetH, (Wc - gap * (row.length - 1)) / sum) });
      rows.forEach((r) => {
        const rowEl = document.createElement('div'); rowEl.className = 'row';
        r.row.forEach((it) => {
          const el = document.createElement('button'); el.className = 'panel';
          el.style.width = (it.a * r.h) + 'px'; el.style.height = r.h + 'px';
          const img = G.protectImg(new Image()); img.src = paths.thumb(it.w); img.alt = it.w.title; img.loading = 'lazy';
          el.appendChild(img);
          el.insertAdjacentHTML('beforeend', '<span class="say">' + esc(it.w.title) + '</span>');
          el.addEventListener('click', () => G.openViewer(flat, flat.indexOf(it.w)));
          rowEl.appendChild(el);
        });
        grp.appendChild(rowEl);
      });
      box.appendChild(grp);
    });
  }

  async function render() {
    renderFilters();
    await loadRatios(groups().flatMap((g) => g.list));
    renderComic();
  }

  document.addEventListener('gallery:category', (e) => { if (catById[e.detail]) { currentCat = e.detail; currentTag = ''; render(); } });
  /* 容器寬度改變時重新排版（比 window resize 可靠） */
  let rt, lastW = 0;
  new ResizeObserver(() => { const w = $('#comicView').clientWidth; if (w === lastW) return; lastW = w; clearTimeout(rt); rt = setTimeout(renderComic, 150); }).observe($('#comicView'));
  render();
})();
