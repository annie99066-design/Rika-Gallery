/* ============================================================
 * commission.js — commission 區塊：四格漫畫流程
 * 文字全部來自 data/site.js 的 commission。
 * ============================================================ */
(function () {
  'use strict';
  const G = window.Gallery, { SITE, paths, $, esc } = G, C = SITE.commission;
  if (!$('#commission')) return;

  $('#commissionNote').textContent = C.note;
  $('#yonkoma').innerHTML = C.steps.map((s, i) =>
    '<div class="koma"><span class="no">' + (i + 1) + '</span><div class="art" style="background-image:url(' + paths.pattern(s.pattern) + ')"></div>' +
    '<h4>' + esc(s.title) + '</h4><p>' + esc(s.text) + '</p></div>').join('');
})();
