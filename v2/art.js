'use strict';
/* Karakter çizimleri. Her biri 1x1'lik kutuya çizilir, ayaklar y≈0.93'te. */

function poly(g, pts, fill) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath(); g.fillStyle = fill; g.fill();
}
function disc(g, x, y, rx, ry, fill) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.2832); g.fillStyle = fill; g.fill();
}
function box(g, x, y, w, h, r, fill) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath(); g.fillStyle = fill; g.fill();
}
function line(g, pts, color, width) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.strokeStyle = color; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.stroke();
}

// Fitil: pelerinli fener şövalyesi. dx/dy baktığı yön, step adım (-1..1), t zaman
function hero(g, { dx = 0, dy = 1, step = 0, t = 0, fire = 1 } = {}) {
  const w = Math.sin(t * 6) * .04, back = dy === -1, s = -dx * .2;
  const cape = () => {
    poly(g, [[.28, .48], [.72, .48], [.84 + s + w, .86], [.64 + s + w, .82], [.5 + s, .9 + w], [.34 + s + w, .82], [.16 + s + w, .86]], '#b3263f');
    poly(g, [[.5, .48], [.72, .48], [.84 + s + w, .86], [.64 + s + w, .82]], '#8a1a35');
  };
  if (!back) cape();
  box(g, .31, .76 + Math.min(0, step * .07), .15, .17, .04, '#141c38');
  box(g, .54, .76 - Math.max(0, step * .07), .15, .17, .04, '#141c38');
  poly(g, [[.24, .5], [.76, .5], [.66, .82], [.34, .82]], '#2b3c70');
  poly(g, [[.36, .5], [.64, .5], [.5, .7]], '#d98f4e');
  disc(g, .5, .57, .045, .055, '#7df5e6');
  g.fillStyle = '#e8b04a'; g.fillRect(.35, .75, .3, .045);
  disc(g, .23, .55, .1, .085, '#d98f4e'); disc(g, .77, .55, .1, .085, '#d98f4e');
  disc(g, .2 + s * .1, .68 - step * .04, .055, .06, '#8c5128'); disc(g, .8 + s * .1, .68 + step * .04, .055, .06, '#8c5128');
  if (back) cape();
  // Tepedeki alev
  const f = (.24 + Math.sin(t * 13) * .03) * fire, tip = .5 + s * .8 + w;
  poly(g, [[.38, .1], [.43 + s * .3, .02 - f * .4], [tip, .06 - f], [.56 + s * .3, 0 - f * .25], [.62, .1]], '#ff8a2b');
  poly(g, [[.44, .1], [tip * .7 + .15, .08 - f * .55], [.56, .1]], '#ffe08a');
  // Fener miğfer
  poly(g, [[.31, .08], [.69, .08], [.8, .27], [.7, .5], [.3, .5], [.2, .27]], '#8c5128');
  poly(g, [[.35, .13], [.65, .13], [.74, .28], [.66, .45], [.34, .45], [.26, .28]], back ? '#6d3d1f' : '#ffc65c');
  if (!back) {
    const o = dx * .06;
    poly(g, [[.38, .16], [.62, .16], [.68, .28], [.62, .41], [.38, .41], [.32, .28]], '#fff0bd');
    poly(g, [[.33 + o, .24], [.47 + o, .3], [.45 + o, .36], [.36 + o, .34]], '#3a1230');
    poly(g, [[.67 + o, .24], [.53 + o, .3], [.55 + o, .36], [.64 + o, .34]], '#3a1230');
    line(g, [[.47 + o, .41], [.52 + o, .415], [.56 + o, .4]], '#3a1230', .018);
  }
  // Atkı
  line(g, [[.33, .505], [.5, .53], [.67, .505]], '#f0465f', .07);
  line(g, [[.62, .52], [.76 + s * 1.4, .54 + w], [.86 + s * 2, .5 - w]], '#f0465f', .055);
}

// Prenses Şafak
function princess(g, { t = 0, arms = 0, scared = false } = {}) {
  const w = Math.sin(t * 5) * .02;
  for (const [x, y, r] of [[.33, .2, .13], [.67, .2, .13], [.28, .36, .12], [.72, .36, .12], [.3, .5, .09], [.7, .5, .09], [.5, .12, .17]])
    disc(g, x + w * (y > .3 ? 1 : 0), y, r, r, '#7d2f1c');
  poly(g, [[.42, .46], [.58, .46], [.64, .64], [.86 + w, .93], [.14 + w, .93], [.36, .64]], '#1f8f78');
  poly(g, [[.5, .6], [.62, .93], [.38, .93]], '#48c9a2');
  poly(g, [[.15 + w, .9], [.85 + w, .9], [.87 + w, .94], [.13 + w, .94]], '#f2c14e');
  g.fillStyle = '#f2c14e'; g.fillRect(.37, .61, .26, .035);
  const hy = .7 - arms * .42;
  line(g, [[.42, .5], [.29, .6 - arms * .1], [.22, hy]], '#c98a5e', .055);
  line(g, [[.58, .5], [.71, .6 - arms * .1], [.78, hy]], '#c98a5e', .055);
  box(g, .46, .38, .08, .1, .03, '#b0744b');
  disc(g, .5, .28, .135, .15, '#c98a5e');
  poly(g, [[.36, .24], [.42, .12], [.6, .12], [.64, .25], [.52, .17]], '#7d2f1c');
  disc(g, .445, .29, .02, scared ? .034 : .026, '#2a1210'); disc(g, .555, .29, .02, scared ? .034 : .026, '#2a1210');
  if (scared) disc(g, .5, .375, .025, .032, '#6b2320');
  else { g.beginPath(); g.arc(.5, .345, .04, .3, 2.84); g.strokeStyle = '#8c2f2a'; g.lineWidth = .016; g.stroke(); }
  // Güneş ışınlı taç
  for (let i = -2; i <= 2; i++) line(g, [[.5 + i * .05, .13], [.5 + i * .085, .02 + Math.abs(i) * .025]], '#ffd766', .025);
  disc(g, .5, .125, .035, .035, '#fff3c4');
}

// Güve Lordu: ışığa aç, isli dev güve. Kanatları kutudan taşar
function moth(g, { t = 0, hurt = false } = {}) {
  const f = .72 + Math.sin(t * 9) * .28;
  for (const s of [-1, 1]) {
    const X = v => .5 + s * v * f;
    poly(g, [[X(.05), .4], [X(.45), .02], [X(.92), .06], [X(.84), .34], [X(.6), .52], [X(.08), .58]], hurt ? '#f4d9ff' : '#51406b');
    poly(g, [[X(.05), .52], [X(.6), .54], [X(.66), .8], [X(.4), .98], [X(.22), .8]], hurt ? '#f4d9ff' : '#3a2c50');
    disc(g, X(.6), .24, .12 * f, .11, '#e0662f'); disc(g, X(.6), .24, .055 * f, .06, '#1a1026');
    disc(g, X(.42), .72, .07 * f, .07, '#a8433a');
    line(g, [[.5 + s * .06, .2], [.5 + s * .17, .06], [.5 + s * .3, .02]], '#c9b3dd', .025);
    for (let i = 1; i < 4; i++) line(g, [[.5 + s * (.05 + i * .06), .17 - i * .04], [.5 + s * (.09 + i * .07), .2 - i * .04]], '#c9b3dd', .015);
  }
  disc(g, .5, .62, .12, .3, '#2a1f3b');
  for (const y of [.58, .7, .81]) line(g, [[.41, y], [.5, y + .03], [.59, y]], '#7a6491', .025);
  disc(g, .5, .42, .17, .11, '#a38fb8');
  disc(g, .5, .28, .13, .12, '#2a1f3b');
  poly(g, [[.38, .23], [.48, .29], [.42, .34]], '#ff5a3c'); poly(g, [[.62, .23], [.52, .29], [.58, .34]], '#ff5a3c');
}

// Buz yarasası
function bat(g, { t = 0, angry = false } = {}) {
  const f = Math.sin(t * (angry ? 22 : 12)) * .14;
  for (const s of [-1, 1])
    poly(g, [[.5, .42], [.5 + s * .24, .3 - f], [.5 + s * .5, .36 - f], [.5 + s * .42, .62], [.5 + s * .3, .54], [.5 + s * .18, .68], [.5, .62]], '#8f7be0');
  poly(g, [[.36, .34], [.36, .12], [.48, .28]], '#c9bcff'); poly(g, [[.64, .34], [.64, .12], [.52, .28]], '#c9bcff');
  disc(g, .5, .47, .19, .21, '#c9bcff');
  disc(g, .43, .43, .045, .05, angry ? '#ff3d5a' : '#2a1b55'); disc(g, .57, .43, .045, .05, angry ? '#ff3d5a' : '#2a1b55');
  poly(g, [[.45, .55], [.49, .55], [.47, .62]], '#fff'); poly(g, [[.51, .55], [.55, .55], [.53, .62]], '#fff');
}
