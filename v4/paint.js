'use strict';
/* Suluboya araçları: kâğıt dokusu, önceden boyanan katmanlar, ışık alan karakterler, mürekkep gibi yayılan geçiş. */
const TONE = { night: '#2B2145', rose: '#B5607A', ember: '#E8793A', honey: '#F6C667', cream: '#FFF1D6', jade: '#2F7F73' };

/* ---------- Kâğıt ve pigment dokusu ---------- */
let grainTile = null;
function grain() {
  if (grainTile) return grainTile;
  const N = 256, c = document.createElement('canvas'), q = c.getContext('2d'), img = q.createImageData(N, N), v = new Float32Array(N * N);
  for (const [cells, amp] of [[4, .5], [9, .42], [22, .32], [64, .3], [128, .34]]) {
    const at = (x, y) => rnd((x % cells) + (y % cells) * cells + cells * 31) - .5, k = cells / N;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const fx = x * k, fy = y * k, ix = fx | 0, iy = fy | 0, u = fx - ix, w = fy - iy, a = u * u * (3 - 2 * u), b = w * w * (3 - 2 * w);
      v[y * N + x] += amp * mix(mix(at(ix, iy), at(ix + 1, iy), a), mix(at(ix, iy + 1), at(ix + 1, iy + 1), a), b);
    }
  }
  for (let i = 0; i < N * N; i++) {
    const up = v[i] > 0;
    img.data.set(up ? [255, 244, 220] : [52, 28, 74], i * 4); img.data[i * 4 + 3] = Math.min(255, Math.abs(v[i]) * 400);
  }
  c.width = c.height = N; q.putImageData(img, 0, 0);
  return grainTile = c;
}
function pigment(q, w, h, alpha, size) { // yalnızca boyanmış yerlere doku verir
  q.save(); q.setTransform(size, 0, 0, size, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = alpha;
  q.fillStyle = q.createPattern(grain(), 'repeat'); q.fillRect(0, 0, w / size, h / size); q.restore();
}

/* ---------- Önceden boyanan katmanlar ---------- */
const PLATES = {}; // ad: [kutu(W) -> [x, y, en, boy], çözünürlük, çizim]
function plate(g, W, name) {
  const [boxOf, res, draw] = PLATES[name], [x, y, w, h] = boxOf(W);
  if (!baked.has(name)) {
    const m = g.getTransform(), px = Math.min(80, Math.hypot(m.a, m.b)) * res, c = document.createElement('canvas');
    c.width = Math.ceil(w * px); c.height = Math.ceil(h * px);
    const q = c.getContext('2d');
    q.scale(px, px); q.translate(-x, -y); draw(q, w, W);
    pigment(q, c.width, c.height, .15, Math.max(.5, px / 26)); pigment(q, c.width, c.height, .09, Math.max(.4, px / 80));
    baked.set(name, c);
  }
  g.drawImage(baked.get(name), x, y, w, h);
}
// Derinlik kamerası: d=0 sonsuz uzak, 1 karakter düzlemi, >1 ön plan
function deep(g, cam, d, draw) {
  const z = 1 + (cam.z - 1) * d;
  g.save(); g.translate(cam.fx, cam.fy); g.scale(z, z); g.translate(-cam.fx - cam.x * d, -cam.fy - (cam.y || 0) * d); draw(); g.restore();
}

/* ---------- Işık alan karakter ---------- */
const cels = new Map();
function canvasFor(key, w, h) {
  let c = cels.get(key);
  if (!c) cels.set(key, c = document.createElement('canvas'));
  if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  const q = c.getContext('2d');
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height);
  return [c, q];
}
const SUN = { warm: '255,190,104', a: .3, cool: '52,30,92', c: .46, rim: '#ffe2a6', r: .9 };
const DUSK = { warm: '255,140,84', a: .26, cool: '34,22,70', c: .58, rim: '#ffb27a', r: .8 };
const stage = { shot: 0, baked: 0, t: 0, q: 1, last: 0, slow: 0 }; // o an çizilen plan, sahne zamanı ve çizim kalitesi
// box: karakterin dünyadaki kutusu. Işık hep soldan gelir; ground verilirse gölge sağ öne düşer.
// Karakter saniyede en çok fps kez yeniden boyanır; konumu ve kamera her karede akar.
function cel(g, name, [x, y, w, h], draw, L, ground, dark = .55, fps = 24) {
  const key = stage.shot + name, m = g.getTransform(), s = Math.min(112, Math.ceil(Math.hypot(m.a, m.b) / 16) * 16, 1300 / Math.max(w, h)), pw = Math.ceil(w * s), ph = Math.ceil(h * s);
  const stamp = pw + ':' + Math.floor(stage.t * (stage.q < 1 ? fps / 2 : fps) + rnd(name.length) ), old = cels.get(key);
  let a = old, low = cels.get(key + '~');
  if (!old || old.stamp !== stamp) {
    let q; [a, q] = canvasFor(key, pw, ph); a.stamp = stamp;
    q.setTransform(s, 0, 0, s, -x * s, -y * s); draw(q);
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-atop';
    const mid = L.mid || .45, k = q.createLinearGradient(0, ph * .1, pw, ph * .55);
    k.addColorStop(0, `rgba(${L.warm},${L.a})`); k.addColorStop(mid, `rgba(${L.warm},0)`); k.addColorStop(mid + .02, `rgba(${L.cool},0)`); k.addColorStop(1, `rgba(${L.cool},${L.c})`);
    q.fillStyle = k; q.fillRect(0, 0, pw, ph);
    // Kenar ışığı ve karşı kenarda gölge: yarım çözünürlükte, fırça gibi yumuşak
    const hw = Math.ceil(pw / 2), hh = Math.ceil(ph / 2);
    for (const [dx, dy, col, al] of [[-.13, -.02, `rgb(${L.cool})`, .3], [.05, .032, L.rim, L.r]]) {
      const [b, r] = canvasFor('rim', hw, hh);
      r.drawImage(a, 0, 0, pw, ph, 0, 0, hw, hh); r.globalCompositeOperation = 'destination-out'; r.drawImage(a, 0, 0, pw, ph, dx * s / 2, dy * s / 2, hw, hh);
      r.globalCompositeOperation = 'source-in'; r.fillStyle = col; r.fillRect(0, 0, hw, hh);
      q.globalAlpha = al; q.drawImage(b, 0, 0, hw, hh, 0, 0, pw, ph);
    }
    if (ground !== undefined) {
      const sw = Math.ceil(pw / 7), sh = Math.ceil(ph / 7); let r; [low, r] = canvasFor(key + '~', sw, sh);
      r.drawImage(a, 0, 0, pw, ph, 0, 0, sw, sh); r.globalCompositeOperation = 'source-in'; r.fillStyle = TONE.night; r.fillRect(0, 0, sw, sh);
    }
  }
  if (ground !== undefined && low) { g.save(); g.globalAlpha *= dark; g.transform(1, 0, -.62, -.13, ground * .62, ground * 1.13); g.drawImage(low, 0, 0, Math.ceil(pw / 7), Math.ceil(ph / 7), x, y, w, h); g.restore(); }
  g.drawImage(a, 0, 0, pw, ph, x, y, pw / s, ph / s);
}

/* ---------- Geçiş: yeni plan kâğıda boya gibi yayılır ---------- */
// İki plan sırayla tazelenir; böylece geçişte her karede tek plan çizilir
function bleed(g, W, p, seed, from, to) {
  const m = g.getTransform(), s = Math.min(112, Math.hypot(m.a, m.b)), pw = Math.ceil(W * s), ph = Math.ceil(9 * s), first = stage.pair !== seed || !cels.has('from') || !cels.has('to');
  if (first) { stage.pair = seed; stage.turn = 0; }
  const paint = (key, draw) => { const [, q] = canvasFor(key, pw, ph); q.setTransform(s, 0, 0, s, W / 2 * s, 0); q.save(); draw(q); q.restore(); };
  if (first || stage.turn % 2) paint('from', from);
  if (first || !(stage.turn % 2)) paint('to', to);
  stage.turn++;
  const [b, r] = canvasFor('mask', 220, 100);
  for (let i = 0; i < 30; i++) {
    const rad = Math.max(0, p * 1.5 - rnd(i + seed) * .6) * 62;
    if (rad < 1) continue;
    const x = (i % 6 + rnd(i + seed + 5)) * 37, y = (Math.floor(i / 6) + rnd(i + seed + 9)) * 20, e = r.createRadialGradient(x, y, 0, x, y, rad);
    e.addColorStop(0, '#000'); e.addColorStop(.72, 'rgba(0,0,0,.95)'); e.addColorStop(1, 'rgba(0,0,0,0)');
    r.fillStyle = e; r.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  r.fillStyle = `rgba(0,0,0,${ease(p, .65, 1)})`; r.fillRect(0, 0, 220, 100);
  const [a, q] = canvasFor('next', pw, ph);
  q.drawImage(cels.get('to'), 0, 0); q.globalCompositeOperation = 'destination-in'; q.drawImage(b, 0, 0, 220, 100, 0, 0, pw, ph);
  for (const c of [cels.get('from'), a]) g.drawImage(c, 0, 0, pw, ph, -W / 2, 0, pw / s, ph / s);
}

/* ---------- Fırçalar ---------- */
function bloom(q, x, y, r, rgb, a) {
  const e = q.createRadialGradient(x, y, 0, x, y, r);
  e.addColorStop(0, `rgba(${rgb},${a * .5})`); e.addColorStop(.75, `rgba(${rgb},${a * .7})`); e.addColorStop(.9, `rgba(${rgb},${a})`); e.addColorStop(1, `rgba(${rgb},0)`);
  disc(q, x, y, r, r * .62, e);
}
function skyWash(q, w, stops, tints) {
  q.fillStyle = lg(q, 0, -.5, 0, 8, ...stops); q.fillRect(-w / 2, -2, w, 14);
  for (let i = 0; i < 46; i++) bloom(q, (rnd(i + 3) - .5) * w, rnd(i + 70) * 8 - .5, 1 + rnd(i + 20) * 2.6, tints[i % tints.length], .1 + rnd(i) * .1);
  for (let i = 0; i < 26; i++) { const x = (rnd(i + 31) - .5) * w, y = 1 + rnd(i + 55) * 6; disc(q, x, y, 1.6 + rnd(i) * 3, .05 + rnd(i + 8) * .1, `rgba(${tints[(i + 1) % tints.length]},.16)`); }
}
// Soldan ışık alan kabarık bulut
function cumulus(q, x, y, s, seed, [hi, mid, low], a = .92) {
  const puff = (k, oy, fill) => {
    q.beginPath();
    for (let i = 0; i < 13; i++) {
      const p = i / 12 - .5, r = s * (.26 + rnd(seed + i) * .3) * (1.15 - Math.abs(p) * 1.5) * k, cx = x + p * s * 3.3, cy = y - r * .55 + oy;
      q.moveTo(cx + r, cy); q.ellipse(cx, cy, r, r * .82, 0, 0, 6.2832);
    }
    q.fillStyle = fill; q.fill();
  };
  q.save(); q.globalAlpha = a;
  puff(1.06, .05 * s, low); puff(1, 0, lg(q, x - s * 1.4, y - s * .8, x + s * 1.2, y + s * .4, hi, mid, low));
  q.globalAlpha = a * .5; puff(.62, -.16 * s, lg(q, x - s * 1.5, y - s, x + s * .7, y, hi, 'rgba(255,241,214,0)'));
  q.restore();
  disc(q, x, y + s * .16, s * 1.9, s * .16, rg(q, x, y + s * .16, s * 1.9, 'rgba(246,170,120,.25)', 'rgba(246,170,120,0)'));
}
// Üst üste saydam boyanmış dağ sırası; altı sise karışır
function washRidge(q, w, y, amp, seed, rgbLit, rgbBase, fog, rough = .12) {
  for (let k = 0; k < 3; k++) {
    let d = `M${-w / 2},13`;
    const top = [];
    for (let x = -w / 2; x <= w / 2 + .1; x += .16) {
      const v = y + k * .1 - Math.abs(Math.sin(x * .37 + seed + k * .04)) * amp - Math.abs(Math.sin(x * 1.13 + seed * 2.3)) * amp * .36 - (rnd(Math.round(x * 6) + seed * 9 + k) - .5) * rough;
      top.push([x, v]); d += ` L${x.toFixed(2)},${v.toFixed(2)}`;
    }
    q.globalAlpha = .62; fp(q, d + ` L${w / 2 + .2},13Z`, lg(q, -w * .4, y - amp, w * .3, y + 1, `rgb(${rgbLit})`, `rgb(${rgbBase})`)); q.globalAlpha = 1;
    if (!k) { // sola bakan yamaçlarda ışık
      for (let i = 3; i < top.length - 9; i += 2) if (top[i + 3][1] < top[i][1] - .05) line(q, [top[i + 3], [top[i + 3][0] - .16, top[i + 3][1] + .5 + rnd(i) * .5]], 'rgba(255,214,150,.2)', .09);
    }
  }
  q.save(); q.globalCompositeOperation = 'source-atop'; q.fillStyle = lg(q, 0, y - amp * .5, 0, y + 1.7, `rgba(${fog},0)`, `rgba(${fog},.85)`); q.fillRect(-w / 2, y - amp * .5, w, 14); q.restore();
}
function bush(q, x, y, r, seed, cols, bloomCol) {
  for (let i = 0; i < 46 * r + 14; i++) {
    const a = rnd(seed + i) * 6.28, d = Math.sqrt(rnd(seed + i * 3)) * r, X = x + Math.cos(a) * d * 1.25, Y = y - r * .55 + Math.sin(a) * d * .8, lit = X < x && Y < y - r * .5;
    q.beginPath(); q.ellipse(X, Y, .11 + rnd(i) * .07, .06, rnd(i + 4) * 3, 0, 6.29); q.fillStyle = cols[lit ? 2 : i % 2]; q.fill();
    if (bloomCol && i % 6 === 1) { disc(q, X, Y, .085, .075, bloomCol); disc(q, X - .02, Y - .02, .03, .03, '#fff1d6'); }
  }
}
function cypress(q, x, y, h, seed) {
  for (let i = 0; i < 34; i++) {
    const p = i / 34, w = h * .11 * Math.sin(Math.min(1, p * 1.25 + .1) * 2.7), k = rnd(seed + i) - .5;
    q.beginPath(); q.ellipse(x + k * w, y - h + p * h, w * .75 + .03, h * .05, .3, 0, 6.29); q.fillStyle = k < -.1 ? 'rgba(96,120,96,.8)' : 'rgba(44,58,78,.85)'; q.fill();
  }
}

/* ---------- Sahneleme ---------- */
function actorCel(g, key, x, y, H, draw, opts, L, ground, turn = 0, dark) {
  g.save(); g.translate(x, y);
  cel(g, key, [-.72 * H, -1.26 * H, 1.44 * H, 1.36 * H], q => { q.rotate(turn); q.scale(H / 200, H / 200); draw(q, opts); }, L, ground === undefined ? undefined : ground - y, dark);
  g.restore();
}
function drakeCel(g, key, x, y, size, opts, L, flip = 1, turn = 0) {
  g.save(); g.translate(x, y);
  cel(g, key, [-.62 * size, -.62 * size, 1.24 * size, 1 * size], q => { q.rotate(turn); q.scale(flip * size / 380, size / 380); drake(q, opts); }, L);
  g.restore();
}
function drift(g, W, t, n, wind, cols, size = 1) { // rüzgârda uçuşan yapraklar
  for (let i = 0; i < n; i++) {
    const v = .5 + rnd(i + 3), p = ((rnd(i) + t * wind * .09 * v) % 1 + 1) % 1, x = (p - .5) * (W + 3), y = 1.4 + rnd(i + 20) * 6 + Math.sin(t * 2 * v + i) * .5 + p * wind * .3, a = t * 3 * v + i;
    g.save(); g.translate(x, y); g.rotate(a); g.scale(1, .3 + .7 * Math.abs(Math.sin(a * 1.3))); g.beginPath(); g.ellipse(0, 0, .11 * size * v, .055 * size * v, 0, 0, 6.29); g.fillStyle = cols[i % cols.length]; g.fill(); g.restore();
  }
}
const wash = (g, W, fill) => { g.fillStyle = fill; g.fillRect(-W, -2, W * 2, 14); };
const glide = (t, v) => ((t * v + 20) % 40) - 20;

// Cihaz yetişemiyorsa çizim çözünürlüğü kademeli düşer
function pace(t) {
  const now = performance.now(), dt = now - stage.last;
  if (t > .3 && t > stage.t && t - stage.t < .6 && dt < 1500 && now - stage.baked > 1500) stage.slow = stage.slow * .8 + Math.min(dt, 100) * .2; // ilk hazırlık ve tek takılma kaliteyi düşürmez
  if (stage.slow > 40 && stage.q > .5) { stage.q = stage.q > .8 ? .7 : .5; stage.slow = 0; }
  stage.last = now; stage.t = t;
}
// Bir çizgi filmi oynatır: cuts plan değişim anları, soft yarı geçiş süreleri, plates gereken katmanlar
const film = (name, dur, cuts, soft, shots, plates) => (g, W, t) => {
  PEN = { ink: LINE, w: .46 };
  try {
    const id = name + W.toFixed(1);
    if (bakedFor !== id) { strike(); bakedFor = id; stage.baked = performance.now(); stage.q = 1; stage.slow = 0; g.save(); g.globalAlpha = 0; for (const n of [...plates, 'paper']) plate(g, W, n); g.restore(); }
    pace(t);
    let i = 0; while (i < cuts.length && t >= cuts[i] + soft[i]) i++;
    if (stage.act !== i) { stage.act = i; stage.pair = -1; for (const k of [...cels.keys()]) if (/^\d/.test(k) && +k[0] !== i) cels.delete(k); }
    const shot = n => q => { stage.shot = n; q.save(); shots[n](q, W, t); q.restore(); };
    const play = q => { if (i < cuts.length && t > cuts[i] - soft[i]) bleed(q, W, (t - cuts[i] + soft[i]) / (2 * soft[i]), i * 40, shot(i), shot(i + 1)); else shot(i)(q); };
    if (stage.q === 1) { play(g); plate(g, W, 'paper'); }
    else {
      const m = g.getTransform(), s = Math.hypot(m.a, m.b) * stage.q, pw = Math.ceil(W * s), ph = Math.ceil(9 * s), [a, q] = canvasFor('frame', pw, ph);
      q.setTransform(s, 0, 0, s, W / 2 * s, 0); play(q); plate(q, W, 'paper'); g.drawImage(a, 0, 0, pw, ph, -W / 2, 0, pw / s, ph / s);
    }
    if (t > dur - .05) cels.clear();
  } finally { PEN = null; }
};
function strike() { baked.clear(); cels.clear(); bakedFor = ''; stage.act = stage.pair = -1; } // film bitince belleği boşaltır

/* ---------- Açılış sahnesinin katmanları ---------- */
const wide = (y, h) => W => [-(W + 6) / 2, y, W + 6, h];
const MOSS = ['#2a4c55', '#2F7F73', '#8fb07a'];
Object.assign(PLATES, {
  paper: [W => [-W / 2, 0, W, 9], .5, (q, w) => { // kâğıt dokusu ve kenarlarda koyulaşan boya
    q.save(); q.globalAlpha = .07; q.scale(1 / 60, 1 / 60); q.fillStyle = q.createPattern(grain(), 'repeat'); q.fillRect(-w * 30, 0, w * 60, 540); q.restore();
    const v = q.createRadialGradient(0, 4.5, 4.5, 0, 4.5, w * .6); v.addColorStop(0, 'rgba(43,33,69,0)'); v.addColorStop(1, 'rgba(33,22,56,.45)'); q.fillStyle = v; q.fillRect(-w / 2, 0, w, 9);
  }],
  duskSky: [wide(-1, 11), .5, (q, w) => {
    skyWash(q, w, ['#463268', '#8d4f7c', '#d9776f', '#f3ad6c', '#fbdc9a'], ['255,214,150', '181,96,122', '120,70,130', '255,170,120']);
    const x = -6.4, y = 4.2;
    disc(q, x, y, 8, 6, rg(q, x, y, 8, 'rgba(255,241,214,.95)', 'rgba(246,198,103,.5)', 'rgba(240,150,90,.18)', 'rgba(240,150,90,0)')); disc(q, x, y, .95, .95, '#fff8e4');
    for (let i = 0; i < 40; i++) disc(q, rnd(i + 90) * w * .6 - 1, rnd(i + 40) * 2.4 + .2, .025, .025, 'rgba(255,241,214,.75)');
  }],
  duskClouds: [wide(0, 6), .8, (q, w) => {
    const c = ['#fff1d6', '#e59a86', '#8a5480'];
    cumulus(q, -9.6, 3.5, 1.5, 4, c); cumulus(q, -2.4, 2.4, 1.15, 30, c, .85); cumulus(q, 5.6, 3.2, 1.75, 55, c); cumulus(q, 10.6, 2.1, 1.2, 80, c, .85);
    cumulus(q, 1.6, 4.6, .8, 101, ['#ffe2b0', '#e8a087', '#a5647f'], .8); cumulus(q, -5.4, 4.7, .6, 131, ['#fff1d6', '#f0b48c', '#c0787f'], .8);
  }],
  hillsFar: [wide(3.4, 5), .6, (q, w) => washRidge(q, w, 6.2, 1.5, 1.3, '236,164,130', '150,92,132', '250,196,146')],
  hillsMid: [wide(4, 5), .7, (q, w) => { washRidge(q, w, 6.9, 1, 4.4, '196,116,112', '106,66,112', '226,146,120'); for (let i = 0; i < 24; i++) cypress(q, (rnd(i + 5) - .5) * w, 6.9 + rnd(i) * .5, .45 + rnd(i + 2) * .45, i * 9); }],
  castle: [wide(1, 9), 1, (q, w) => {
    fp(q, `M${-w / 2},12 L${-w / 2},7.7 C-8,7.5 -4.6,7.1 -2.2,6.5 L4.2,6.3 C6,6.7 8,7.5 ${w / 2},7.6 L${w / 2},12Z`, lg(q, -9, 6, 8, 9, '#c98a6c', '#7c5076', '#3d2a58'));
    // Güneşi yansıtan nehir ve küçük evler
    fp(q, 'M-9.6,7.55 C-6.4,7.45 -6.6,7.9 -3.4,7.95 C.6,8.05 -.6,8.7 3,9 L-3,9.6 C-4,8.8 -6,8.4 -7.6,8.2 C-9,8 -11,7.9 -9.6,7.55Z', lg(q, -9, 7.5, 2, 9, '#fff1d6', '#f0a977', '#9a5d84'));
    for (let i = 0; i < 16; i++) { const x = -7.4 + i * .95 + rnd(i) * .5, y = 7.45 - (Math.abs(x) < 4 ? .25 : 0) + rnd(i + 6) * .3; if (x > -2.6 && x < 4.4) continue; box(q, x, y - .22, .34, .26, .02, x % 1 > .5 ? '#f3cfa6' : '#d99f86'); poly(q, [[x - .05, y - .2], [x + .15, y - .44], [x + .39, y - .2]], '#9a4b52'); box(q, x + .12, y - .14, .07, .1, .01, '#fff1b8'); }
    q.save(); q.translate(1.5, 0);
    for (const [x, b, a, h, r] of [[-3.1, 6.6, .3, 1.7, 3], [1.9, 6.5, .32, 2, 3], [-2, 6.6, .4, 2.6, 2.4], [.95, 6.6, .42, 2.7, 2.5], [-.5, 6.7, .74, 3, 1.9]]) spire(q, x, b, a, h, r);
    fp(q, 'M-3.5,6.75 L-3.5,5.5 L2.4,5.5 L2.4,6.75Z', lg(q, -3.5, 0, 2.4, 0, '#f3c4a0', '#a87392', '#5b4078'), INK, .05);
    for (let i = 0; i < 12; i++) box(q, -3.5 + i * .5, 5.34, .26, .22, .03, i < 6 ? '#eab79c' : '#94688c');
    for (let i = 0; i < 26; i++) { const x = -3.4 + rnd(i) * 5.6; box(q, x, 5.6 + rnd(i + 5) * 1, .2, .08, .02, 'rgba(90,50,90,.16)'); }
    for (let i = 0; i < 8; i++) box(q, -3.15 + i * .7, 5.85, .19, .38, .09, '#ffe2a0'); box(q, -.78, 5.88, .5, .84, .24, '#fff1c8');
    for (const [x, y] of [[-3.1, 1.95 + 2.05], [1.9, 3.5], [-.5, 2.1]]) fp(q, `M${x},${y} q.3,-.16 .55,.04 q-.24,.1 -.55,.18Z`, '#d2505a');
    q.restore();
    for (let i = 0; i < 40; i++) { const x = (rnd(i + 60) - .5) * w; if (x > -4 && x < 1.6 && i % 3) continue; bush(q, x, 7.5 + rnd(i) * 1.1, .28 + rnd(i + 2) * .28, i * 7, ['#4b4468', '#3f5a62', '#b98f6a']); }
  }],
  pinesNear: [wide(4.5, 6), .7, (q, w) => { for (let i = 0; i < 26; i++) { const x = (i / 25 - .5) * w; pine(q, x, 10.3, 1.5 + (Math.abs(x) / 7) ** 2 * 1.1 + rnd(i + 5) * .8, i % 2 ? '#2B2145' : '#38295a'); } }],
  leaves: [W => [-(W + 6) / 2, -1, W + 6, 5], .3, (q, w) => {
    for (let i = 0; i < 120; i++) { const s = i % 2 ? 1 : -1, d = rnd(i) ** 1.5 * 6.5, x = s * (w / 2 - d), y = -1 + rnd(i + 7) * (3.8 - d * .4); q.beginPath(); q.ellipse(x, y, .55, .24, rnd(i + 3) * 3, 0, 6.29); q.fillStyle = ['rgba(43,33,69,.92)', 'rgba(38,64,78,.9)', 'rgba(74,48,88,.9)'][i % 3]; q.fill(); }
  }],
  mist: [W => [-(W + 10) / 2, 0, W + 10, 3], .25, (q, w) => { for (let i = 0; i < 34; i++) { const x = (rnd(i) - .5) * (w - 5), r = 1.4 + rnd(i + 4) * 1.6; disc(q, x, 1.5, r, .42 + rnd(i + 9) * .5, rg(q, x, 1.5, r, 'rgba(255,226,190,.4)', 'rgba(255,226,190,.16)', 'rgba(255,226,190,0)')); } }],
  garden: [wide(4, 4), .7, (q, w) => {
    for (let i = 0; i < 9; i++) cypress(q, [-11, -8.6, -5.3, -3.9, 3.7, 5, 8.2, 9.4, 12][i], 7.2, 1.5 + rnd(i) * 1.1, i * 13);
    for (let i = 0; i < 26; i++) bush(q, (i / 25 - .5) * w, 6.9, .5 + rnd(i) * .35, i * 5, ['#4d4a70', '#3d6468', '#d8a878'], i % 3 ? null : '#e98c92');
  }],
  terraceFloor: [wide(6.3, 4), 1, (q, w) => {
    q.fillStyle = lg(q, -w * .4, 6, w * .4, 9, '#e8b48c', '#a5708c', '#5c4274'); q.fillRect(-w / 2, 6.55, w, 5);
    const ys = [6.55, 6.78, 7.1, 7.55, 8.2, 9.2];
    for (let r = 0; r < 5; r++) for (let i = -14; i < 14; i++) { const k0 = .8 + r * .16, k1 = .8 + (r + 1) * .16, o = r % 2 * .5, a = rnd(r * 40 + i); poly(q, [[(i + o) * k0, ys[r]], [(i + 1 + o) * k0, ys[r]], [(i + 1 + o) * k1, ys[r + 1]], [(i + o) * k1, ys[r + 1]]], a > .5 ? `rgba(255,232,196,${(a - .5) * .3})` : `rgba(60,34,86,${(.5 - a) * .3})`); line(q, [[(i + o) * k0, ys[r]], [(i + o) * k1, ys[r + 1]]], 'rgba(70,40,90,.35)', .022); }
    for (const y of ys) line(q, [[-w / 2, y], [w / 2, y]], 'rgba(70,40,90,.35)', .022);
    // Korkuluğun sağ öne düşen gölgesi
    for (let x = -Math.ceil(w / 2) - 1; x < w / 2; x += .56) poly(q, [[x, 6.6], [x + .2, 6.6], [x + 1.15, 7.5], [x + .9, 7.5]], 'rgba(62,36,92,.2)');
    disc(q, -5, 7.3, 6, .8, rg(q, -5, 7.3, 6, 'rgba(255,241,214,.5)', 'rgba(255,214,150,0)'));
  }],
  balustrade: [wide(3.6, 3.4), 1, (q, w) => {
    for (let x = -Math.ceil(w / 2); x < w / 2; x += .56) fp(q, `M${x + .06},6.6 L${x + .1},6.46 C${x - .07},6.2 ${x + .05},5.98 ${x + .1},5.76 L${x + .24},5.76 C${x + .29},5.98 ${x + .41},6.2 ${x + .24},6.46 L${x + .28},6.6Z`, lg(q, x, 0, x + .34, 0, '#ffe6c4', '#c98d92', '#6e4c80'), INK, .035);
    box(q, -w / 2, 5.52, w, .26, .05, lg(q, 0, 5.52, 0, 5.78, '#fff1d6', '#c08a94')); box(q, -w / 2, 6.56, w, .15, .03, lg(q, 0, 6.56, 0, 6.71, '#f0c8a8', '#7c5680'));
    for (const x of [-7.4, -4.4, 4.4, 7.4]) {
      box(q, x - .32, 5.2, .64, 1.52, .05, lg(q, x - .32, 0, x + .32, 0, '#fff1d6', '#d09a94', '#6e4c80')); box(q, x - .4, 5.1, .8, .16, .04, '#ffe6c4');
      if (Math.abs(x) > 6) { fp(q, `M${x - .3},4.7 L${x + .3},4.7 L${x + .2},5.12 L${x - .2},5.12Z`, lg(q, x - .3, 0, x + .3, 0, '#e08a62', '#8c4a5c'), INK, .035); bush(q, x, 4.85, .52, x * 3 + 40, MOSS, '#f08c9a'); }
      else { line(q, [[x, 5.1], [x, 4.7]], '#5a3a5c', .08); box(q, x - .16, 4.26, .32, .46, .07, '#ffe9a8'); poly(q, [[x - .26, 4.28], [x, 4.02], [x + .26, 4.28]], '#6e4060'); line(q, [[x, 4.28], [x, 4.7]], '#6e4060', .03); }
    }
    for (let i = 0; i < 60; i++) { const x = (rnd(i + 400) - .5) * w, y = 5.6 + rnd(i) * .7; q.beginPath(); q.ellipse(x, y, .1, .055, rnd(i) * 3, 0, 6.29); q.fillStyle = MOSS[i % 3]; q.fill(); }
  }],
  pillars: [W => [-(W + 6) / 2, -1, W + 6, 11], .45, (q, w, W) => {
    for (const s of [-1, 1]) {
      const x = s * (W / 2 + .3), r = .75;
      q.fillStyle = lg(q, x - r, 0, x + r, 0, ...(s < 0 ? ['#5a3f6e', '#2B2145', '#2B2145'] : ['#c98a7c', '#5a3f6e', '#2B2145'])); q.fillRect(x - r, -1, 2 * r, 12);
      for (let i = -2; i <= 2; i++) line(q, [[x + i * .28, -1], [x + i * .28, 11]], 'rgba(28,18,50,.45)', .07);
      if (s < 0) { q.fillStyle = '#2B2145'; q.fillRect(-w / 2, -1, w / 2 + x - r, 12); } else { q.fillStyle = '#2B2145'; q.fillRect(x + r, -1, w, 12); }
      for (let i = 0; i < 12; i++) bush(q, x - s * (.6 + Math.sin(i * 1.3) * .22), i * .62 - .2, .42, i * 11 + s * 70, ['#26404e', '#2a5c5c', '#6f9478'], i % 2 ? '#e98c92' : null);
    }
  }],
  stormSky: [wide(-1, 11), .5, (q, w) => {
    skyWash(q, w, ['#1d1636', '#38264f', '#6e3a58', '#b3543f', '#e8793a'], ['232,121,58', '60,36,84', '120,50,80', '34,24,60']);
    disc(q, -7.6, 6, 8, 5, rg(q, -7.6, 6, 8, 'rgba(255,196,110,.8)', 'rgba(232,121,58,.4)', 'rgba(232,121,58,0)'));
  }],
  stormClouds: [wide(-1, 7), .6, (q, w) => {
    for (let i = 0; i < 11; i++) cumulus(q, (i / 10 - .5) * w, .7 + rnd(i) * 1.6, 1.6 + rnd(i + 2) * .8, i * 19, ['#d2705a', '#5e3a62', '#251b40'], .9);
    cumulus(q, -8, 3.9, 1.1, 300, ['#ffb06a', '#a04e58', '#4c305c'], .85); cumulus(q, 6.6, 3.7, 1.3, 330, ['#c86a5a', '#5e3a62', '#2f2248'], .8);
  }],
  cragsFar: [wide(2.6, 6), .6, (q, w) => washRidge(q, w, 6.4, 2.1, 2.2, '206,104,84', '92,50,86', '190,96,88', .5)],
  cragsMid: [wide(4, 6), .7, (q, w) => { washRidge(q, w, 7.4, 1.5, 5.3, '128,66,84', '58,38,76', '132,70,90', .5); for (let i = 0; i < 20; i++) pine(q, (rnd(i + 8) - .5) * w, 7.4 + rnd(i) * .5, .5 + rnd(i + 3) * .5, '#3f2b58'); }],
  tower: [() => [-3, 1.8, 6, 8.4], 1, q => {
    fp(q, 'M-3,11 C-2.4,9 -1.6,8.5 -1,8.35 L1,8.35 C1.8,8.6 2.5,9.2 3,11Z', lg(q, -2, 8, 2, 10, '#8a5470', '#3a2852', '#221a3a'));
    q.save(); q.translate(0, 8.5); q.scale(.0142, .0142); ruin(q);
    for (let i = 0; i < 90; i++) { const y = -rnd(i) * 300, f = Math.min(2, Math.floor(-y / 100)), ww = 66 - f * 13, x = -ww + rnd(i + 5) ** 2 * ww * .9; q.beginPath(); q.ellipse(x, y, 5, 3, rnd(i) * 3, 0, 6.29); q.fillStyle = i % 2 ? 'rgba(47,127,115,.55)' : 'rgba(72,92,84,.6)'; if (rnd(i + 9) > .45) q.fill(); }
    q.restore();
  }],
  cragsNear: [wide(6, 5), .9, (q, w) => {
    fp(q, `M${-w / 2},12 L${-w / 2},7.5 L-9,7.35 L-7,7.6 L-4.6,7.42 L-2,7.75 L.4,8.1 L4,8.15 L6,7.7 L8.4,7.45 L${w / 2},7.3 L${w / 2},12Z`, lg(q, -10, 7, 8, 9, '#9a5560', '#43294e', '#221a3a'));
    for (let i = 0; i < 90; i++) { const x = (rnd(i + 70) - .5) * w, y = 7.7 + rnd(i + 3) * .9, l = .14 + rnd(i) * .26; line(q, [[x, y], [x + .06, y - l]], x < -2 ? 'rgba(216,130,96,.5)' : 'rgba(30,20,48,.8)', .035); }
  }],
  twigs: [wide(-1, 11), .35, (q, w, W) => {
    const branch = (x, y, a, l, n) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; line(q, [[x, y], [X, Y]], '#1f1836', .06 + n * .06); if (n) for (const k of [-.5, .42]) branch(X, Y, a + k + (rnd(x * 7 + n) - .5) * .4, l * .72, n - 1); };
    branch(-W / 2 - 1.4, 9.4, -1.12, 2.1, 5); branch(W / 2 + 1.6, 9.8, -2, 1.9, 5);
  }],
  crag: [wide(6.4, 4), .9, (q, w) => {
    fp(q, `M${-w / 2},12 L${-w / 2},7.5 L-8,7.35 L-5,7.6 L-2.4,7.5 L-.4,7.85 L.6,8.6 L.2,12Z`, lg(q, -9, 7, 1, 9, '#c47a62', '#5e3a5c', '#2B2145'));
    for (let i = 0; i < 170; i++) { const x = -w / 2 + rnd(i + 70) * (w / 2 - .3), y = 7.8 + rnd(i + 3) * 1, l = .3 + rnd(i) * .5; fp(q, `M${x},${y} q${.02},${-l * .6} ${.12 + l * .2},${-l} q${-.04},${l * .6} ${-.05 - l * .1},${l}Z`, ['#3d3a5c', '#6a5a5c', '#c08a62'][i % 3]); }
  }],
});
