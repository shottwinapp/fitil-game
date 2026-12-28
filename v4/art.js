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

const INK = '#1b1026';

function lg(g, x0, y0, x1, y1, ...cs) {
  const r = g.createLinearGradient(x0, y0, x1, y1);
  cs.forEach((c, i) => r.addColorStop(i / (cs.length - 1), c));
  return r;
}
function rg(g, x, y, r, ...cs) {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  cs.forEach((c, i) => q.addColorStop(i / (cs.length - 1), c));
  return q;
}
let PEN = null; // {ink, w}: suluboya sahnelerde kalın siyah çizgi yerine ince mor çizgi
const paths = new Map(); // aynı şekli her karede yeniden çözmemek için
function fp(g, d, fill, stroke, w = 2) {
  if (PEN && stroke === INK) { stroke = PEN.ink; w *= PEN.w; }
  let p = paths.get(d);
  if (!p) { if (paths.size > 1500) paths.clear(); paths.set(d, p = new Path2D(d)); }
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(p); }
}
function limb(g, pts, w, fill) { line(g, pts, PEN ? PEN.ink : INK, w + (PEN ? 4 * PEN.w : 4)); line(g, pts, fill, w); }
function actor(g, x, y, height, draw, opts = {}, turn = 0, flip = 1) {
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(flip * height / 200, height / 200); draw(g, opts); g.restore();
}
function lit(g, draw) { g.save(); g.globalCompositeOperation = 'lighter'; draw(); g.restore(); }

