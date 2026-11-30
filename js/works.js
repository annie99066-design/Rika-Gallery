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

  /* 漫畫分格：依比例排成等高列，每個分類開頭插入章節格 */
  function renderComic() {
    const box = $('#comicView'), Wc = box.clientWidth, gap = 14, targetH = Wc < 700 ? 170 : 250;
    const gs = groups(), flat = gs.flatMap((g) => g.list);
    box.innerHTML = '';
    if (!flat.length) { box.innerHTML = '<p class="empty mono">' + esc(G.SITE.texts.ui.empty) + '</p>'; return; }
    const items = [];
    gs.forEach((g) => { items.push({ title: g.c, a: 1 }); g.list.forEach((w) => items.push({ w, a: ratio[w.id] || 1 })); });
    const rows = []; let row = [], sum = 0;
    items.forEach((it) => { row.push(it); sum += it.a; if (sum * targetH + gap * (row.length - 1) >= Wc) { rows.push({ row, h: (Wc - gap * (row.length - 1)) / sum }); row = []; sum = 0; } });
    if (row.length) rows.push({ row, h: Math.min(targetH, (Wc - gap * (row.length - 1)) / sum) });
    rows.forEach((r) => {
      const rowEl = document.createElement('div'); rowEl.className = 'row';
      r.row.forEach((it) => {
        const el = document.createElement(it.title ? 'div' : 'button');
        el.className = 'panel' + (it.title ? ' title-panel' : '');
        el.style.width = (it.a * r.h) + 'px'; el.style.height = r.h + 'px';
        if (it.title) {
          el.style.backgroundImage = 'url(' + paths.pattern(it.title.pattern) + ')';
          el.innerHTML = '<div class="bubble-title"><b>' + esc(it.title.name) + '</b><span>' + esc(it.title.label) + '</span></div>';
        } else {
          const img = G.protectImg(new Image()); img.src = paths.thumb(it.w); img.alt = it.w.title; img.loading = 'lazy';
          el.appendChild(img);
          el.insertAdjacentHTML('beforeend', '<span class="say">' + esc(it.w.title) + '</span>');
          el.addEventListener('click', () => G.openViewer(flat, flat.indexOf(it.w)));
        }
        rowEl.appendChild(el);
      });
      box.appendChild(rowEl);
    });
  }

  async function render() {
    renderFilters();
    await loadRatios(groups().flatMap((g) => g.list));
    renderComic();
  }

  document.addEventListener('gallery:category', (e) => { if (catById[e.detail]) { currentCat = e.detail; currentTag = ''; render(); } });
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(renderComic, 150); });
  render();
})();
