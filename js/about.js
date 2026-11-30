/* ============================================================
 * about.js — about 區塊：彈跳貓咪＋自介對話框＋社群連結
 * 文字全部來自 data/site.js 的 artist。
 * ============================================================ */
(function () {
  'use strict';
  const G = window.Gallery, { SITE, paths, $, esc } = G, A = SITE.artist;
  if (!$('#about')) return;

  $('#aboutCats').innerHTML = '<div class="about-puddle" style="background-image:url(' + paths.pattern(A.puddlePattern) + ')"></div>' +
    A.mascots.map((src) => '<img src="' + esc(src) + '" alt="">').join('');
  const cats = Array.from(document.querySelectorAll('#aboutCats img')).map(G.protectImg);

  $('#aboutName').textContent = A.displayName;
  $('#aboutRole').textContent = A.role;
  $('#aboutBio').textContent = A.bio;
  $('#aboutSocials').innerHTML = A.socials.map((s) => '<a class="pill ghost" href="' + esc(s.url) + '" target="_blank" rel="noopener">𝕏 ' + esc(s.label) + '</a>').join('');

  let hop = 0;
  setInterval(() => { hop++; cats.forEach((c, i) => { c.style.transform = (hop + i) % 2 ? 'translateY(-13px)' : 'none'; }); }, 340);
})();
