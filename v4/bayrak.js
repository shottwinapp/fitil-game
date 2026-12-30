'use strict';
/* Ülke bayrakları: her kahramanın ülkesi. Bazı telefon ve bilgisayarlar bayrak harflerini göstermediği için çizilir */
const FLAG_OF = { emrah: 'tr' }; // ötekilerin adı zaten ülkelerinin kodu; en: İngiltere
function drawFlag(g, w, h, id) {
  const code = FLAG_OF[id] || id, bar = (c, x, y, a, b) => { g.fillStyle = c; g.fillRect(x * w, y * h, a * w, b * h); }, spot = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x * w, y * h, r * h, 0, 6.2832); g.fill(); };
  const rows = (...c) => c.forEach((k, i) => bar(k, 0, i / c.length, 1, 1 / c.length + .01)), cols = (...c) => c.forEach((k, i) => bar(k, i / c.length, 0, 1 / c.length + .01, 1));
  if (code === 'tr') {
    bar('#e30a17', 0, 0, 1, 1); spot('#fff', .36, .5, .27); spot('#e30a17', .405, .5, .215);
    g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI + i * .62832, r = (i % 2 ? .052 : .135) * h; g.lineTo(.585 * w + Math.cos(a) * r, .5 * h + Math.sin(a) * r); } g.fill();
  } else if (code === 'en') { bar('#fff', 0, 0, 1, 1); bar('#ce1124', 0, .4, 1, .2); bar('#ce1124', .433, 0, .134, 1); }
  else if (code === 'de') rows('#111', '#dd0000', '#ffce00');
  else if (code === 'fr') cols('#0055a4', '#fff', '#ef4135');
  else if (code === 'it') cols('#009246', '#fff', '#ce2b37');
  else if (code === 'nl') rows('#ae1c28', '#fff', '#21468b');
  else if (code === 'ru') rows('#fff', '#0039a6', '#d52b1e');
  else if (code === 'es') { bar('#aa151b', 0, 0, 1, 1); bar('#f1bf00', 0, .25, 1, .5); bar('#aa151b', .24, .38, .13, .24); bar('#fff', .265, .42, .05, .08); bar('#7a4a1c', .2, .4, .025, .22); bar('#7a4a1c', .385, .4, .025, .22); bar('#c99a1c', .25, .33, .11, .05); }
  else if (code === 'pt') { bar('#046a38', 0, 0, .4, 1); bar('#da291c', .4, 0, .6, 1); spot('#ffe900', .4, .5, .25); spot('#046a38', .4, .5, .19); bar('#fff', .345, .36, .11, .26); bar('#da291c', .345, .36, .11, .05); bar('#003da5', .38, .45, .04, .12); }
}
function addFlag(parent, id, w = 24) { // 3'e 2 oranında, kenarı ince çizgili
  const h = w * 2 / 3, c = add(parent, 'canvas', 'flag'), g = c.getContext('2d'); c.width = w * 3; c.height = h * 3; c.style.width = w + 'px'; c.style.height = h + 'px';
  drawFlag(g, c.width, c.height, id); return c;
}
