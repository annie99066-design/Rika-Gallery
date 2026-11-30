/* ============================================================
 * hero.js — hero 區塊：Loading、透視雨傘轉盤、雨、吊牌代表作、水漥
 * 傘片數與圖紋全部由 data/categories.js 計算，禁止寫死。
 * ============================================================ */
(function () {
  'use strict';
  const G = window.Gallery, { SITE, cats, paths, $ } = G;
  const N = cats.length;

  /* ── Loading：兩隻貓 0.34 秒交替彈跳 ── */
  (function loading() {
    const el = $('#loading'), sp = $('#loaderSprite');
    $('#loadingPrimary').textContent = SITE.texts.loadingPrimary;
    $('#loadingSecondary').textContent = SITE.texts.loadingSecondary;
    const sprites = SITE.artist.mascots;
    let i = 0;
    const tick = () => { sp.src = sprites[i % sprites.length]; sp.style.transform = i % 2 ? 'translateY(-13px)' : 'none'; i++; };
    tick();
    const t = setInterval(tick, 340), start = Date.now();
    const finish = () => { clearInterval(t); el.classList.add('done'); };
    window.addEventListener('load', () => setTimeout(finish, Math.max(0, 1400 - (Date.now() - start))));
    setTimeout(finish, 3500);
  })();

  /* ── 文字 ── */
  $('#heroWord').textContent = SITE.texts.wordmark;
  $('#heroSub').textContent = SITE.texts.subtitle;
  if (!N) return;

  /* ── 雨傘幾何 ── */
  const hero = $('#heroStage'), uc = $('#umbrellaCanvas'), ctx = uc.getContext('2d');   // 尺寸以舞台為準（手機版資訊面板在舞台下方）
  const rc = $('#rainCanvas'), rctx = rc.getContext('2d');
  const repeat = Math.max(1, Math.ceil(SITE.umbrella.minPanels / N));
  const P = N * repeat, STEP = Math.PI * 2 / P;
  const ELEV = 22 * Math.PI / 180, cosE = Math.cos(ELEV), sinE = Math.sin(ELEV);
  const patImg = {};
  cats.forEach((c) => { if (!patImg[c.pattern]) { const im = new Image(); im.src = paths.pattern(c.pattern); patImg[c.pattern] = im; } });

  let W = 0, H = 0, dpr = 1, geo = {};
  let rot = -0.5 * STEP, vel = 0, target = null, dragging = false, lastX = 0, downX = 0, moved = 0;
  let hitPaths = [], frontCat = -1;
  const featured = {};
  const norm = (a) => { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; };

  function layout() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = hero.clientWidth; H = hero.clientHeight;
    [uc, rc].forEach((c) => { c.width = W * dpr; c.height = H * dpr; });
    const r = Math.min(W * 0.26, H * 0.29);
    geo = { r, cx: W / 2, cy: H * 0.27, h: r * 0.42, L: r * 0.62, hook: r * 0.08 };
    const hookY = geo.cy + geo.L * cosE + geo.hook - 3;          // J 形傘柄最低點
    const pw = r * 1.9, ph = r * 0.38, pTop = H - ph - H * 0.05;
    const cardH = Math.max(120, Math.min(300, pTop - hookY - 46));
    Object.assign($('#hang').style, { left: (geo.cx + geo.hook) + 'px', top: hookY + 'px' });
    Object.assign($('#tagCard').style, { width: (cardH * 0.8) + 'px', height: cardH + 'px' });
    Object.assign($('#puddle').style, { width: pw + 'px', height: ph + 'px', left: (geo.cx - pw / 2) + 'px', top: pTop + 'px' });
    // DRAG TO SPIN：放在傘面右側；右邊空間不夠時改放在傘面右下緣
    const hint = $('#spinHint'), hw = hint.offsetWidth;
    if (geo.cx + r * 1.12 + 16 + hw <= W - 8) Object.assign(hint.style, { left: (geo.cx + r * 1.12 + 16) + 'px', top: geo.cy + 'px' });
    else Object.assign(hint.style, { left: Math.max(8, W - hw - 8) + 'px', top: (geo.cy + r * sinE * 1.12 + 22) + 'px' });
  }

  function proj(x, y, z) {
    const p = 1 + z / (geo.r * 9);
    return [geo.cx + x * p, geo.cy + (-y * cosE + z * sinE) * p];
  }

  function drawUmbrella() {
    const { r, h } = geo;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // 傘柄（固定）
    const top = proj(0, h * 0.2, 0), bot = proj(0, -geo.L, 0);
    ctx.strokeStyle = '#6B6B6B'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(bot[0], bot[1]);
    ctx.arc(bot[0] + geo.hook, bot[1], geo.hook, Math.PI, 0, true);
    ctx.stroke();
    // 傘片：由後往前畫
    const panels = [];
    for (let i = 0; i < P; i++) {
      const a0 = rot + i * STEP, a1 = a0 + STEP, am = a0 + STEP / 2;
      panels.push({ i, cat: i % N, depth: Math.cos(am), apex: proj(0, h, 0),
        p0: proj(r * Math.sin(a0), 0, r * Math.cos(a0)),
        p1: proj(r * Math.sin(a1), 0, r * Math.cos(a1)),
        c: proj(r * 0.86 * Math.sin(am), r * 0.07, r * 0.86 * Math.cos(am)) });
    }
    panels.sort((a, b) => a.depth - b.depth);
    hitPaths = [];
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
      ctx.fillStyle = pn.depth < 0 ? 'rgba(70,70,90,' + (-pn.depth * 0.18) + ')' : 'rgba(255,255,255,' + (pn.depth * 0.06) + ')';
      ctx.fill(path);
      ctx.restore();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke(path);
      ctx.strokeStyle = '#6B6B6B'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(pn.p0[0], pn.p0[1]); ctx.quadraticCurveTo(pn.c[0], pn.c[1], pn.p1[0], pn.p1[1]); ctx.stroke();
      ctx.fillStyle = '#6B6B6B'; ctx.beginPath(); ctx.arc(pn.p0[0], pn.p0[1], 3.2, 0, Math.PI * 2); ctx.fill();
      hitPaths.push({ path, i: pn.i, cat: pn.cat });
    });
    const ap = proj(0, h, 0);
    ctx.fillStyle = '#6B6B6B'; ctx.beginPath(); ctx.arc(ap[0], ap[1] - 6, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(ap[0] - 1.5, ap[1] - 6, 3, 8);
  }

  function frontPanel() {
    let best = 0, bd = 9;
    for (let i = 0; i < P; i++) { const d = Math.abs(norm(rot + (i + 0.5) * STEP)); if (d < bd) { bd = d; best = i; } }
    return best;
  }
  const snapTarget = () => rot - norm(rot + (frontPanel() + 0.5) * STEP);
  function spinToCat(ci) {
    let best = null, bd = 99;
    for (let i = ci; i < P; i += N) { const t = rot - norm(rot + (i + 0.5) * STEP); if (Math.abs(t - rot) < bd) { bd = Math.abs(t - rot); best = t; } }
    target = best; vel = 0;
  }
  const enterCategory = (id) => G.showCategory(id);   // 捲動到 works 區塊並切換分類

  /* ── 雨 ── */
  const drops = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), l: 8 + Math.random() * 10, s: 0.006 + Math.random() * 0.006 }));
  function drawRain() {
    rctx.setTransform(dpr, 0, 0, dpr, 0, 0); rctx.clearRect(0, 0, W, H);
    rctx.strokeStyle = 'rgba(140,180,200,.45)'; rctx.lineWidth = 1.3; rctx.beginPath();
    drops.forEach((d) => {
      if (!G.reducedMotion) { d.y += d.s; if (d.y > 1) { d.y = -0.05; d.x = Math.random(); } }
      const x = d.x * W, y = d.y * H; rctx.moveTo(x, y); rctx.lineTo(x - 2, y + d.l);
    });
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

  /* ── 拖曳與點擊 ── */
  uc.addEventListener('pointerdown', (e) => { dragging = true; moved = 0; downX = lastX = e.clientX; vel = 0; target = null; uc.classList.add('grabbing'); uc.setPointerCapture(e.pointerId); });
  uc.addEventListener('pointermove', (e) => { if (!dragging) return; const dx = e.clientX - lastX; rot += dx * 0.008; vel = dx * 0.008; lastX = e.clientX; moved = Math.max(moved, Math.abs(e.clientX - downX)); });
  uc.addEventListener('pointerup', (e) => {
    dragging = false; uc.classList.remove('grabbing');
    if (moved > 5) return;
    const rect = uc.getBoundingClientRect(), x = (e.clientX - rect.left) * dpr, y = (e.clientY - rect.top) * dpr;
    for (let k = hitPaths.length - 1; k >= 0; k--) {
      if (ctx.isPointInPath(hitPaths[k].path, x, y)) {
        if (hitPaths[k].i === frontPanel()) enterCategory(cats[hitPaths[k].cat].id); else spinToCat(hitPaths[k].cat);
        return;
      }
    }
    target = snapTarget();
  });
  window.addEventListener('keydown', (e) => {
    if (G.isViewerOpen() || hero.getBoundingClientRect().bottom < 100) return;   // 只在 hero 可見時生效
    if (e.key === 'ArrowRight') spinToCat((frontCat + 1) % N);
    if (e.key === 'ArrowLeft') spinToCat((frontCat - 1 + N) % N);
  });

  /* ── 分類切換 → 側欄、吊牌、水漥 ── */
  let puddleFlip = false;
  function onCategoryChange(ci) {
    const c = cats[ci], list = G.worksOf(c.id);
    $('#catNo').textContent = 'No.' + String(ci + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
    $('#catName').textContent = c.name;
    $('#catLabel').textContent = c.label;
    $('#catCount').textContent = list.length + ' WORKS';
    document.querySelectorAll('.swatch').forEach((s, i) => s.classList.toggle('active', i === ci));
    if (list.length) setTag(featured[c.id] || list[0], c);
    const a = $('#puddleA'), b = $('#puddleB');
    const show = puddleFlip ? a : b, hide = puddleFlip ? b : a; puddleFlip = !puddleFlip;
    show.style.backgroundImage = 'url(' + paths.pattern(c.pattern) + ')'; show.style.opacity = 1; hide.style.opacity = 0;
    ripple(0.5, 0.5);
  }
  function setTag(w, c) {
    const img = $('#tagImg');
    img.src = paths.thumb(w); img.alt = w.title;
    featured[c.id] = w;
  }
  G.protectImg($('#tagImg'));
  $('#reloadBtn').addEventListener('click', () => {
    const c = cats[frontCat], list = G.worksOf(c.id); if (list.length < 2) return;
    let w; do { w = list[Math.floor(Math.random() * list.length)]; } while (w === featured[c.id]);
    setTag(w, c); ripple(Math.random(), 0.5);
  });
  $('#viewMoreBtn').addEventListener('click', () => enterCategory(cats[frontCat].id));
  $('#tagCard').addEventListener('click', () => { const c = cats[frontCat], list = G.worksOf(c.id); G.openViewer(list, list.indexOf(featured[c.id])); });

  /* ── 水漥漣漪 ── */
  const puddle = $('#puddle');
  function ripple(fx, fy) { const r = document.createElement('span'); r.className = 'ring'; r.style.left = fx * 100 + '%'; r.style.top = fy * 100 + '%'; puddle.appendChild(r); setTimeout(() => r.remove(), 1400); }
  puddle.addEventListener('pointermove', (e) => { if (Math.random() < 0.12) { const b = puddle.getBoundingClientRect(); ripple((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); } });
  puddle.addEventListener('click', () => enterCategory(cats[frontCat].id));
  if (!G.reducedMotion) setInterval(() => ripple(0.15 + Math.random() * 0.7, 0.25 + Math.random() * 0.5), 1500);

  /* ── 分類圓鈕 ── */
  $('#swatchRow').innerHTML = cats.map((c, i) => '<button class="swatch" title="' + G.esc(c.name) + '" data-i="' + i + '" style="background-image:url(' + paths.pattern(c.pattern) + ')"></button>').join('');
  document.querySelectorAll('.swatch').forEach((b) => b.addEventListener('click', () => spinToCat(+b.dataset.i)));

  layout();
  window.addEventListener('resize', layout);
  loop();
})();
