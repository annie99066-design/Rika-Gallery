/* ============================================================
 * proto.js — 雨天畫廊 分區雛型
 * 資料來源：../js/portfolio-data.js（沿用舊資料，不重複寫死）
 * 雛型專用設定放在 PROTO（正式版會搬進 data/ 資料檔）
 * ============================================================ */
(function () {
  'use strict';
  const D = window.PORTFOLIO_DATA;

  /* 雛型設定：分類 → 圖紋（圖紋庫取自 rain.png 的傘面 / 水漥） */
  const PROTO = {
    patternPool: ['zigzag', 'lattice', 'triangle', 'cross', 'harlequin', 'lime', 'violet', 'diamond'],
    categoryPattern: {
      'cat-std-q': 'zigzag', 'cat-normal-scale': 'lattice', 'cat-tall-scene': 'triangle',
      'cat-mini-chibi': 'cross', 'cat-other': 'harlequin'
    },
    minPanels: 6,           // 傘片至少 6 片；分類太少時自動重複
    commission: [
      { title: '詢問與需求', text: '透過 X 私訊告知用途、角色資料與期望交期。', art: 'zigzag' },
      { title: '報價與排程', text: '確認內容後提供報價與預計完成時間。', art: 'lattice' },
      { title: '草稿確認', text: '提供草稿，可在此階段調整構圖與細節。', art: 'triangle' },
      { title: '完稿交付', text: '完成上色後交付高解析度檔案。', art: 'cross' }
    ]
  };

  const $ = (s) => document.querySelector(s);
  const patternUrl = (k) => './patterns/' + k + '.png';
  const fileOf = (p) => p.split('/').pop();
  const thumb = (w) => './thumbs/' + fileOf(w.image);
  const full = (w) => '../' + w.image.replace(/^\.\//, '');
  const protectImg = (img) => { img.draggable = false; img.addEventListener('contextmenu', (e) => e.preventDefault()); };
  document.addEventListener('contextmenu', (e) => { if (e.target.tagName === 'IMG' || e.target.classList.contains('guard')) e.preventDefault(); });

  /* ── 資料整理 ── */
  const cats = D.storyItems.filter((s) => s.type === 'category').map((s, i) => ({
    id: s.categoryId, name: s.tabLabel, label: s.label, cover: s.image,
    pattern: PROTO.categoryPattern[s.categoryId] || PROTO.patternPool[i % PROTO.patternPool.length]
  }));
  const catById = Object.fromEntries(cats.map((c) => [c.id, c]));
  function worksOf(catId) {
    const list = D.artworks.filter((w) => w.categoryId === catId);
    const c = catById[catId];
    const i = list.findIndex((w) => w.image === c.cover);
    if (i > 0) list.unshift(list.splice(i, 1)[0]);
    return list;
  }

  /* ── 圖片尺寸快取（瀑布 / 分格排版用） ── */
  const dims = {};
  function loadDims(list) {
    return Promise.all(list.map((w) => dims[w.id] ? null : new Promise((res) => {
      const im = new Image();
      im.onload = () => { dims[w.id] = im.naturalWidth / im.naturalHeight; res(); };
      im.onerror = () => { dims[w.id] = 1; res(); };
      im.src = thumb(w);
    })));
  }

  /* ════════ ① LOADING ════════ */
  (function loading() {
    const el = $('#loading'), sp = $('#loaderSprite');
    $('#loadingPrimary').textContent = D.texts.loadingPrimary;
    $('#loadingSecondary').textContent = D.texts.loadingSecondary;
    let i = 0;
    const tick = () => { sp.src = '../' + D.loaderSprites[i % D.loaderSprites.length].replace('./', ''); sp.style.transform = i % 2 ? 'translateY(-13px)' : 'none'; i++; };
    tick(); const t = setInterval(tick, 340);
    const start = Date.now();
    const finish = () => { clearInterval(t); el.classList.add('done'); };
    window.addEventListener('load', () => setTimeout(finish, Math.max(0, 1400 - (Date.now() - start))));
    setTimeout(finish, 3500); // 最多等 3.5 秒，避免大量圖片拖慢進場
  })();

  /* ════════ ② 文字填入 ════════ */
  const socialsHtml = D.artist.socials.map((s) => '<a href="' + s.url + '" target="_blank" rel="noopener">𝕏 ' + s.label.replace(/^X:\s*/, '') + '</a>').join('');
  $('#topSocials').innerHTML = socialsHtml;
  $('#footSocials').innerHTML = socialsHtml;
  $('#heroSub').textContent = D.texts.heroSubtitle;
  $('#footCopy').textContent = '© 2026 ' + D.artist.handle + ' · ' + D.texts.heroSubtitle;

  /* ════════ ③ HERO：透視雨傘 ════════ */
  const hero = $('#hero'), uc = $('#umbrellaCanvas'), ctx = uc.getContext('2d');
  const rc = $('#rainCanvas'), rctx = rc.getContext('2d');
  const N = cats.length;
  const repeat = Math.max(1, Math.ceil(PROTO.minPanels / N));
  const P = N * repeat, STEP = Math.PI * 2 / P;
  const patImg = {};
  PROTO.patternPool.forEach((k) => { const im = new Image(); im.src = patternUrl(k); patImg[k] = im; });

  let W = 0, H = 0, dpr = 1, G = {};
  let rot = -0.5 * STEP, vel = 0, target = null, dragging = false, lastX = 0, downX = 0, moved = 0;
  let paths = [], frontCat = -1, featured = {};
  const ELEV = 22 * Math.PI / 180, cosE = Math.cos(ELEV), sinE = Math.sin(ELEV);
  const norm = (a) => { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; };

  function layout() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = hero.clientWidth; H = hero.clientHeight;
    [uc, rc].forEach((c) => { c.width = W * dpr; c.height = H * dpr; });
    const r = Math.min(W * 0.26, H * 0.29);
    G = { r, cx: W / 2, cy: H * 0.27, h: r * 0.42, L: r * 0.62, hook: r * 0.08 };
    // 吊牌與水漥位置（吊牌掛在 J 形傘柄的最低點）
    const shaftBottom = G.cy + G.L * cosE;
    const hookY = shaftBottom + G.hook - 3;
    const pw = r * 1.9, ph = r * 0.38;
    const pTop = H - ph - H * 0.05;
    const cardH = Math.max(120, Math.min(300, pTop - hookY - 46));
    const hang = $('#hang');
    hang.style.left = (G.cx + G.hook) + 'px';
    hang.style.top = hookY + 'px';
    $('#tagCard').style.width = (cardH * 0.8) + 'px';
    $('#tagCard').style.height = cardH + 'px';
    Object.assign($('#puddle').style, { width: pw + 'px', height: ph + 'px', left: (G.cx - pw / 2) + 'px', top: pTop + 'px' });
  }

  function proj(x, y, z) {
    const p = 1 + z / (G.r * 9);
    return [G.cx + x * p, G.cy + (-y * cosE + z * sinE) * p];
  }

  function drawUmbrella() {
    const { r, h } = G;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    // 傘柄（固定不轉）：先畫，讓傘面蓋住上段
    const top = proj(0, h * 0.2, 0), bot = proj(0, -G.L, 0);
    ctx.strokeStyle = '#6B6B6B'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(bot[0], bot[1]);
    ctx.arc(bot[0] + G.hook, bot[1], G.hook, Math.PI, 0, true);
    ctx.stroke();

    // 傘片：由後往前畫（畫家演算法）
    const panels = [];
    for (let i = 0; i < P; i++) {
      const a0 = rot + i * STEP, a1 = a0 + STEP, am = a0 + STEP / 2;
      panels.push({ i, cat: i % N, depth: Math.cos(am),
        apex: proj(0, h, 0),
        p0: proj(r * Math.sin(a0), 0, r * Math.cos(a0)),
        p1: proj(r * Math.sin(a1), 0, r * Math.cos(a1)),
        c: proj(r * 0.86 * Math.sin(am), r * 0.07, r * 0.86 * Math.cos(am)) });
    }
    panels.sort((a, b) => a.depth - b.depth);
    paths = [];
    panels.forEach((pn) => {
      const path = new Path2D();
      path.moveTo(pn.apex[0], pn.apex[1]); path.lineTo(pn.p0[0], pn.p0[1]);
      path.quadraticCurveTo(pn.c[0], pn.c[1], pn.p1[0], pn.p1[1]); path.closePath();
      const xs = [pn.apex[0], pn.p0[0], pn.p1[0], pn.c[0]], ys = [pn.apex[1], pn.p0[1], pn.p1[1], pn.c[1]];
      const bx = Math.min(...xs), by = Math.min(...ys), bw = Math.max(...xs) - bx, bh = Math.max(...ys) - by;
      ctx.save(); ctx.clip(path);
      const im = patImg[cats[pn.cat].pattern];
      if (im && im.complete && im.naturalWidth) {
        const s = Math.max(bw / im.naturalWidth, bh / im.naturalHeight) * 1.05;
        ctx.drawImage(im, bx + bw / 2 - im.naturalWidth * s / 2, by + bh / 2 - im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s);
      } else { ctx.fillStyle = '#DDE7EE'; ctx.fill(path); }
      // 明暗：背面稍暗、正面稍亮
      ctx.fillStyle = pn.depth < 0 ? 'rgba(70,70,90,' + (-pn.depth * 0.18) + ')' : 'rgba(255,255,255,' + (pn.depth * 0.06) + ')';
      ctx.fill(path);
      ctx.restore();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke(path);
      ctx.strokeStyle = '#6B6B6B'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(pn.p0[0], pn.p0[1]); ctx.quadraticCurveTo(pn.c[0], pn.c[1], pn.p1[0], pn.p1[1]); ctx.stroke();
      ctx.fillStyle = '#6B6B6B'; ctx.beginPath(); ctx.arc(pn.p0[0], pn.p0[1], 3.2, 0, Math.PI * 2); ctx.fill();
      paths.push({ path, i: pn.i, cat: pn.cat });
    });
    // 傘頂
    const ap = proj(0, h, 0);
    ctx.fillStyle = '#6B6B6B'; ctx.beginPath(); ctx.arc(ap[0], ap[1] - 6, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(ap[0] - 1.5, ap[1] - 6, 3, 8);
  }

  function frontPanel() {
    let best = 0, bd = 9;
    for (let i = 0; i < P; i++) { const d = Math.abs(norm(rot + (i + 0.5) * STEP)); if (d < bd) { bd = d; best = i; } }
    return best;
  }
  function snapTarget() { const i = frontPanel(); return rot - norm(rot + (i + 0.5) * STEP); }
  function spinToCat(ci) {
    let bestT = null, bd = 99;
    for (let i = ci; i < P; i += N) { const t = rot - norm(rot + (i + 0.5) * STEP); if (Math.abs(t - rot) < bd) { bd = Math.abs(t - rot); bestT = t; } }
    target = bestT; vel = 0;
  }

  /* 雨 */
  const drops = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), l: 8 + Math.random() * 10, s: 0.006 + Math.random() * 0.006 }));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function drawRain() {
    rctx.setTransform(dpr, 0, 0, dpr, 0, 0); rctx.clearRect(0, 0, W, H);
    rctx.strokeStyle = 'rgba(140,180,200,.45)'; rctx.lineWidth = 1.3;
    rctx.beginPath();
    drops.forEach((d) => { if (!reduce) { d.y += d.s; if (d.y > 1) { d.y = -0.05; d.x = Math.random(); } } const x = d.x * W, y = d.y * H; rctx.moveTo(x, y); rctx.lineTo(x - 2, y + d.l); });
    rctx.stroke();
  }

  function loop() {
    if (!dragging) {
      if (target === null) { rot += vel; vel *= 0.92; if (Math.abs(vel) < 0.002) target = snapTarget(); }
      else { rot += (target - rot) * 0.14; if (Math.abs(target - rot) < 0.0005) rot = target; }
    }
    drawUmbrella(); drawRain();
    const fc = frontPanel() % N;
    if (fc !== frontCat) { frontCat = fc; onCategoryChange(fc); }
    requestAnimationFrame(loop);
  }

  /* 拖曳 / 點擊 */
  uc.addEventListener('pointerdown', (e) => { dragging = true; moved = 0; downX = lastX = e.clientX; vel = 0; target = null; uc.classList.add('grabbing'); uc.setPointerCapture(e.pointerId); });
  uc.addEventListener('pointermove', (e) => { if (!dragging) return; const dx = e.clientX - lastX; rot += dx * 0.008; vel = dx * 0.008; lastX = e.clientX; moved = Math.max(moved, Math.abs(e.clientX - downX)); });
  uc.addEventListener('pointerup', (e) => {
    dragging = false; uc.classList.remove('grabbing');
    if (moved > 5) return;
    const rect = uc.getBoundingClientRect(), x = (e.clientX - rect.left) * dpr, y = (e.clientY - rect.top) * dpr;
    for (let k = paths.length - 1; k >= 0; k--) {
      if (ctx.isPointInPath(paths[k].path, x, y)) {
        if (paths[k].i === frontPanel()) enterCategory(cats[paths[k].cat].id); else spinToCat(paths[k].cat);
        return;
      }
    }
    target = snapTarget();
  });
  window.addEventListener('keydown', (e) => {
    if (!$('#viewer').hidden) return;
    const r = hero.getBoundingClientRect(); if (r.bottom < 100) return;
    if (e.key === 'ArrowRight') spinToCat((frontCat + 1) % N);
    if (e.key === 'ArrowLeft') spinToCat((frontCat - 1 + N) % N);
  });

  /* 分類切換 → 側欄資訊、吊牌、水漥 */
  let puddleFlip = false;
  function onCategoryChange(ci) {
    const c = cats[ci], list = worksOf(c.id);
    $('#catNo').textContent = 'No.' + String(ci + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
    $('#catName').textContent = c.name;
    $('#catLabel').textContent = c.label;
    $('#catCount').textContent = list.length + ' WORKS';
    document.querySelectorAll('.swatch').forEach((s, i) => s.classList.toggle('active', i === ci));
    setTag(featured[c.id] || list[0], c);
    const a = $('#puddleA'), b = $('#puddleB');
    const show = puddleFlip ? a : b, hide = puddleFlip ? b : a; puddleFlip = !puddleFlip;
    show.style.backgroundImage = 'url(' + patternUrl(c.pattern) + ')'; show.style.opacity = 1; hide.style.opacity = 0;
    ripple(0.5, 0.5);
  }
  function setTag(w, c) {
    const card = $('#tagCard'), img = $('#tagImg');
    card.classList.add('flip');
    setTimeout(() => { img.src = thumb(w); $('#tagTape').textContent = c.name; card.classList.remove('flip'); }, 180);
    featured[c.id] = w;
  }
  $('#reloadBtn').addEventListener('click', () => {
    const c = cats[frontCat], list = worksOf(c.id); if (list.length < 2) return;
    let w; do { w = list[Math.floor(Math.random() * list.length)]; } while (w === featured[c.id]);
    setTag(w, c); ripple(Math.random(), 0.5);
  });
  $('#viewMoreBtn').addEventListener('click', () => enterCategory(cats[frontCat].id));
  $('#tagCard').addEventListener('click', () => { const c = cats[frontCat]; const list = worksOf(c.id); openViewer(list, list.indexOf(featured[c.id])); });

  /* 水漥漣漪 */
  const puddle = $('#puddle');
  function ripple(fx, fy) { const r = document.createElement('span'); r.className = 'ring'; r.style.left = fx * 100 + '%'; r.style.top = fy * 100 + '%'; puddle.appendChild(r); setTimeout(() => r.remove(), 1400); }
  puddle.addEventListener('pointermove', (e) => { if (Math.random() < 0.12) { const b = puddle.getBoundingClientRect(); ripple((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); } });
  puddle.addEventListener('click', () => enterCategory(cats[frontCat].id));
  if (!reduce) setInterval(() => ripple(0.15 + Math.random() * 0.7, 0.25 + Math.random() * 0.5), 1500);

  /* 分類圓鈕列 */
  $('#swatchRow').innerHTML = cats.map((c, i) => '<button class="swatch" title="' + c.name + '" data-i="' + i + '" style="background-image:url(' + patternUrl(c.pattern) + ')"></button>').join('');
  document.querySelectorAll('.swatch').forEach((b) => b.addEventListener('click', () => spinToCat(+b.dataset.i)));

  /* ════════ ④ WORKS ════════ */
  let currentCat = 'all', currentList = [];
  function listFor(catId) { return catId === 'all' ? cats.flatMap((c) => worksOf(c.id)) : worksOf(catId); }
  function renderTabs() {
    const all = D.artworks.length;
    $('#tabs').innerHTML = '<button class="tab' + (currentCat === 'all' ? ' active' : '') + '" data-c="all"><i style="background:#ddd"></i>ALL <small>' + all + '</small></button>' +
      cats.map((c) => '<button class="tab' + (currentCat === c.id ? ' active' : '') + '" data-c="' + c.id + '"><i style="background-image:url(' + patternUrl(c.pattern) + ')"></i>' + c.name + ' <small>' + worksOf(c.id).length + '</small></button>').join('');
    document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => { currentCat = t.dataset.c; renderWorks(); }));
  }
  function enterCategory(catId) { currentCat = catId; renderWorks(); $('#works').scrollIntoView({ behavior: 'smooth' }); }

  async function renderWorks() {
    renderTabs();
    currentList = listFor(currentCat);
    await loadDims(currentList);
    renderComic();
  }

  /* 漫畫分格：依圖片比例自動排成等高列（不裁切、不需手動排版） */
  function renderComic() {
    const box = $('#comicView'), Wc = box.clientWidth, gap = 14, targetH = Wc < 700 ? 170 : 250;
    const items = [];
    const groups = currentCat === 'all' ? cats.map((c) => ({ c, list: worksOf(c.id) })) : [{ c: catById[currentCat], list: currentList }];
    groups.forEach((g) => { items.push({ title: g.c, a: 1 }); g.list.forEach((w) => items.push({ w, a: dims[w.id] || 1 })); });
    const rows = []; let row = [], sum = 0;
    items.forEach((it) => { row.push(it); sum += it.a; if (sum * targetH + gap * (row.length - 1) >= Wc) { rows.push({ row, h: (Wc - gap * (row.length - 1)) / sum }); row = []; sum = 0; } });
    if (row.length) rows.push({ row, h: Math.min(targetH, (Wc - gap * (row.length - 1)) / sum) });
    box.innerHTML = '';
    rows.forEach((r) => {
      const rowEl = document.createElement('div'); rowEl.className = 'row';
      r.row.forEach((it) => {
        const el = document.createElement(it.title ? 'div' : 'button');
        el.className = 'panel' + (it.title ? ' title-panel' : '');
        el.style.width = (it.a * r.h) + 'px'; el.style.height = r.h + 'px';
        if (it.title) {
          el.style.backgroundImage = 'url(' + patternUrl(it.title.pattern) + ')';
          el.innerHTML = '<div class="bubble-title"><b>' + it.title.name + '</b><span>' + it.title.label + '</span></div>';
        } else {
          const img = new Image(); img.src = thumb(it.w); img.alt = it.w.title; img.loading = 'lazy'; protectImg(img);
          el.appendChild(img);
          el.insertAdjacentHTML('beforeend', '<span class="say">' + it.w.title + '</span>');
          el.addEventListener('click', () => openViewer(currentList, currentList.indexOf(it.w)));
        }
        rowEl.appendChild(el);
      });
      box.appendChild(rowEl);
    });
  }

  /* ════════ 作品檢視彈窗 ════════ */
  let vList = [], vIdx = 0;
  function openViewer(list, i) { vList = list; vIdx = Math.max(0, i); showViewer(); $('#viewer').hidden = false; }
  function showViewer() {
    const w = vList[vIdx], c = catById[w.categoryId];
    $('#vImg').src = full(w); $('#vImg').alt = w.title;
    $('#vChip').innerHTML = '<i style="background-image:url(' + patternUrl(c.pattern) + ')"></i>' + c.name;
    $('#vTitle').textContent = w.title;
    $('#vMeta').textContent = w.year + ' · ' + w.medium;
    $('#vDesc').textContent = w.desc;
    $('#vCount').textContent = String(vIdx + 1).padStart(2, '0') + ' / ' + String(vList.length).padStart(2, '0');
  }
  const step = (d) => { vIdx = (vIdx + d + vList.length) % vList.length; showViewer(); };
  $('#vPrev').addEventListener('click', () => step(-1));
  $('#vNext').addEventListener('click', () => step(1));
  $('#viewer').addEventListener('click', (e) => { if (e.target.id === 'viewer' || e.target.hasAttribute('data-close')) $('#viewer').hidden = true; });
  window.addEventListener('keydown', (e) => {
    if ($('#viewer').hidden) return;
    if (e.key === 'Escape') $('#viewer').hidden = true;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  protectImg($('#vImg')); protectImg($('#tagImg'));

  /* ════════ ⑤ ABOUT ════════ */
  $('#aboutGigi').src = '../' + D.loaderSprites[0].replace('./', '');
  $('#aboutHana').src = '../' + D.loaderSprites[1].replace('./', '');
  $('#aboutName').textContent = D.artist.displayName;
  $('#aboutRole').textContent = D.artist.role;
  $('#aboutBio').textContent = D.artist.bio;
  $('#aboutSocials').innerHTML = D.artist.socials.map((s) => '<a class="pill ghost" href="' + s.url + '" target="_blank" rel="noopener" style="text-decoration:none">𝕏 ' + s.label.replace(/^X:\s*/, '') + '</a>').join('');
  let hop = 0; setInterval(() => { hop++; $('#aboutGigi').style.transform = hop % 2 ? 'translateY(-13px)' : 'none'; $('#aboutHana').style.transform = hop % 2 ? 'none' : 'translateY(-13px)'; }, 340);

  /* ════════ ⑥ COMMISSION ════════ */
  $('#yonkoma').innerHTML = PROTO.commission.map((s, i) => '<div class="koma"><span class="no">' + (i + 1) + '</span><div class="art" style="background-image:url(' + patternUrl(s.art) + ')"></div><h4>' + s.title + '</h4><p>' + s.text + '</p></div>').join('');

  /* ── 啟動 ── */
  layout();
  window.addEventListener('resize', () => { layout(); renderComic(); });
  renderWorks();
  loop();
})();
