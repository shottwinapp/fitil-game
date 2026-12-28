'use strict';
/* Çizgi film oyuncuları: eklemler ters kinematikle bükülür, yüz ifadeleri sayılarla ayarlanır.
   Ayaklar (0,0)'da, boy yaklaşık 200 birim. */
const LINE = '#3b2450'; // ince, koyu mor çizgi

const blend = (a, b, p) => typeof a === 'number' ? mix(a, b, p) : Array.isArray(a) ? a.map((v, i) => blend(v, b[i], p)) : Object.fromEntries(Object.keys(a).map(k => [k, blend(a[k], b[k] ?? a[k], p)]));
// Yavaş başlar, hedefi hafifçe aşıp yerine oturur
const settle = (t, a, b) => { const p = Math.max(0, Math.min(1, (t - a) / (b - a))), e = p * p * (3 - 2 * p); return e + Math.sin(p * 3.1416) * p * .16; };
// Zaman çizelgesi: [[an, değer], ...] arasında yumuşak geçer
function track(t, keys, how = ease) {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t > keys[i - 1][0]) v = blend(v, keys[i][1], how(t, keys[i - 1][0], keys[i][0]));
  return v;
}
function ik(a, b, l1, l2, dir) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(.01, Math.hypot(dx, dy)), k = Math.max(1, d / (l1 + l2) * 1.002); // uzanınca hafif esner
  l1 *= k; l2 *= k;
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * dir;
  return [a, [a[0] + dx / d * m - dy / d * h, a[1] + dy / d * m + dx / d * h], b];
}
// Omuzdan bileğe incelen, dirseği yumuşak kol ya da bacak
function tube(g, [a, b, c], w0, w1, fill, pen = 2) {
  const P = [], N = 9, k = [b[0] + (b[0] - (a[0] + c[0]) / 2) * .34, b[1] + (b[1] - (a[1] + c[1]) / 2) * .34];
  for (let i = 0; i <= N; i++) { const p = i / N, q = 1 - p; P.push([q * q * a[0] + 2 * p * q * k[0] + p * p * c[0], q * q * a[1] + 2 * p * q * k[1] + p * p * c[1]]); }
  for (const [col, e] of [[LINE, pen], [fill, 0]]) for (let i = 0; i < N; i++) line(g, [P[i], P[i + 1]], col, mix(w0, w1, i / N) + e);
  return P;
}
function shape(g, d, fill, w = 1.1, ink = LINE) {
  const p = new Path2D(d);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (w) { g.strokeStyle = ink; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(p); }
  return p;
}

const CALM = { smile: 0, open: 0, worry: 0, fierce: 0, lid: 1, look: 0, up: 0, joy: 0, blush: 0 }; // yüz ifadesi
const blinkAt = (t, every, off = 0) => { const p = (t + off) % every; return p < .16 ? 1 - Math.sin(p / .16 * 3.1416) * .92 : 1; };

function eye(g, s, x, y, w, h, f, iris, lash) {
  if (f.joy > .55) return void shape(g, `M${x - w},${y + 1.4} Q${x},${y - h * 1.15} ${x + w},${y + 1.4}`, null, lash * 1.35, '#23121f'); // gülerken kısılan göz
  const L = f.lid * (1 - f.joy), o = h * L, c = y + (1 - L) * h * .3, near = 1 - Math.max(0, s * f.look) * .14;
  const d = `M${x - w * near},${c + s * .5} C${x - w * .6 * near},${c - o * 1.25} ${x + w * .6 * near},${c - o * 1.25} ${x + w * near},${c - s * .5} C${x + w * .5 * near},${c + o * .85} ${x - w * .5 * near},${c + o * .85} ${x - w * near},${c + s * .5}Z`;
  g.save(); const p = shape(g, d, '#fffaf0', 0); g.clip(p);
  const ix = x + f.look * w * .3, iy = c - f.up * h * .4;
  disc(g, ix, iy, h * .78, h * .84, '#2c1518'); disc(g, ix, iy + h * .14, h * .6, h * .6, iris); disc(g, ix, iy, h * .34, h * .36, '#12080e');
  disc(g, ix - h * .26, iy - h * .3, h * .24, h * .24, '#fff'); disc(g, ix + h * .28, iy + h * .3, h * .11, h * .11, 'rgba(255,255,255,.8)');
  g.fillStyle = 'rgba(70,30,60,.2)'; g.fillRect(x - w, c - o * 1.2, w * 2, h * .42); g.restore();
  shape(g, `M${x - w * near},${c + s * .5} C${x - w * .6 * near},${c - o * 1.28} ${x + w * .6 * near},${c - o * 1.28} ${x + w * near},${c - s * .5}`, null, lash, '#23121f');
}

/* ---------- Aletler ---------- */
function laptop(g, x, y, t) {
  g.save(); g.translate(x, y);
  fp(g, 'M-26,-28 L20,-33 L26,-3 L-22,3Z', lg(g, 0, -32, 0, 3, '#1d2b3e', '#0c1420'), INK, 3);
  fp(g, 'M-22.5,-25 L17.5,-29.4 L22.4,-5.6 L-19,-.6Z', lg(g, 0, -29, 0, 0, '#0d4d58', '#062a38'));
  for (let i = 1; i < 4; i++) line(g, [[-22 + i, -25 + i * 6], [18 + i * 1.2, -29 + i * 6]], 'rgba(120,255,235,.16)', .7);
  const wave = [];
  for (let i = 0; i <= 26; i++) { const p = i / 26; wave.push([-19 + p * 37, -13.6 - p * 4 - Math.sin(p * 13 - t * 9) * 5.6 * (.4 + .6 * Math.sin(p * 3.14))]); }
  line(g, wave, '#7dffe4', 1.7);
  disc(g, 13, -23, 1.7, 1.7, Math.sin(t * 8) > 0 ? '#ff6a5a' : '#6b2a30');
  fp(g, 'M-22,3 L26,-3 L35,6 L-13,13Z', lg(g, 0, -3, 0, 13, '#dfe6ee', '#8494a6'), INK, 2.4);
  for (let i = 0; i < 3; i++) line(g, [[-15 + i * 2.6, 4.6 + i * 2.1], [24 + i * 2.6, -.4 + i * 2.1]], 'rgba(40,52,70,.55)', 1.1);
  g.restore();
}

function meter(g, x, y, t) {
  // Problu multimetre
  g.save(); g.translate(x, y); g.rotate(.12);
  fp(g, 'M3,8 C16,22 26,6 22,-14 M-2,8 C10,30 34,16 31,-10', null, '#d8323f', 1.9); fp(g, 'M-2,8 C10,30 34,16 31,-10', null, '#20242c', 1.9);
  line(g, [[22, -14], [21, -29]], '#d8323f', 3.4); line(g, [[21, -29], [20.6, -36]], '#e8edf2', 1.4);
  line(g, [[31, -10], [32, -25]], '#20242c', 3.4); line(g, [[32, -25], [32.4, -32]], '#e8edf2', 1.4);
  box(g, -12.5, -25, 25, 38, 5, INK); box(g, -10.5, -23, 21, 34, 4, lg(g, -10, 0, 10, 0, '#ffd34f', '#e49a1c'));
  box(g, -7.5, -20, 15, 10, 1.6, '#12323a');
  g.font = '700 7.4px ui-monospace, Consolas, monospace'; g.textAlign = 'center'; g.fillStyle = '#8dffd8'; g.fillText((228 + Math.floor(t * 5) % 4) + 'V', 0, -12.4);
  disc(g, 0, 1, 6, 6, '#23272f'); line(g, [[0, 1], [Math.sin(t) * 3.6, -3]], '#fff', 1.4);
  g.restore();
  // Kıvılcım
  if (Math.sin(t * 17) > .2) lit(g, () => line(g, [[x + 25, y - 34], [x + 28, y - 39], [x + 30, y - 32], [x + 35, y - 33]], '#c9fbff', 1.6));
}

// Emrah'ın yanından ayırmadığı multimetre: gövde, akım geçen kablolar ve kıvılcımlı uçlar
function meterBody(g, x, y, t, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-.1);
  box(g, -13.5, -22, 27, 40, 5.5, LINE); box(g, -11.5, -20, 23, 36, 4.5, lg(g, -11, 0, 11, 0, '#ffd34f', '#e49a1c')); box(g, -8.5, -17, 17, 11, 1.6, '#12323a');
  g.font = '700 8px ui-monospace, Consolas, monospace'; g.textAlign = 'center'; g.fillStyle = '#8dffd8'; g.fillText((228 + Math.floor(t * 5) % 4) + 'V', 0, -8.7);
  disc(g, 0, 3.4, 6.4, 6.4, '#23272f'); line(g, [[0, 3.4], [Math.sin(t) * 3.8, -.8]], '#fff', 1.5); disc(g, -5, 13, 1.8, 1.8, '#d8323f'); disc(g, 5, 13, 1.8, 1.8, '#20242c'); g.restore();
}
function meterLeads(g, from, to, a, t, sag) { // from: gövdenin altı, to: uçları tutan yer, a: uçların yönü
  const tips = [];
  for (const [k, c] of [[0, '#d8323f'], [1, '#20242c']]) {
    const A = [from[0] - 5 + k * 10, from[1]], B = to, M = [(A[0] + B[0]) / 2, Math.max(A[1], B[1]) + sag + k * 9], at = p => [0, 1].map(j => (1 - p) ** 2 * A[j] + 2 * p * (1 - p) * M[j] + p * p * B[j]), P = Array.from({ length: 15 }, (_, i) => at(i / 14));
    line(g, P, LINE, 4); line(g, P, c, 2.5);
    const n = a + (k ? .34 : -.34), q = (r, d = 0) => [B[0] + Math.cos(n) * r - Math.sin(n) * d, B[1] + Math.sin(n) * r + Math.cos(n) * d];
    line(g, [q(-2), q(15)], LINE, 6.6); line(g, [q(-2), q(14)], c, 4.4); line(g, [q(15), q(23)], '#eef2f6', 2); tips.push(q(24));
    lit(g, () => { for (let i = 0; i < 3; i++) { const [x, y] = at((t * 1.1 + i / 3 + k * .16) % 1); disc(g, x, y, 4.4, 4.4, 'rgba(110,240,255,.4)'); disc(g, x, y, 1.9, 1.9, '#eaffff'); } });
  }
  const [p, q] = tips, z = Math.floor(t * 20), bolt = s => Array.from({ length: 6 }, (_, i) => { const u = i / 5, w = i % 5 ? (rnd(z + i * 7 + s * 31) - .5) * 13 : 0, o = Math.sin(u * 3.14) * (6 + s * 4); return [mix(p[0], q[0], u) + Math.cos(a) * (o + w), mix(p[1], q[1], u) + Math.sin(a) * (o + w)]; });
  const cx = (p[0] + q[0]) / 2 + Math.cos(a) * 5, cy = (p[1] + q[1]) / 2 + Math.sin(a) * 5; halo(g, cx, cy, 25, '60,170,255', .4 + Math.sin(t * 31) * .2);
  const rays = Array.from({ length: 5 }, (_, i) => { const b = a + (rnd(z + i * 3) - .5) * 2.4, r = 14 + rnd(z + i) * 15; return [[cx + Math.cos(b) * 5, cy + Math.sin(b) * 5], [cx + Math.cos(b + .3) * r * .7, cy + Math.sin(b + .3) * r * .7], [cx + Math.cos(b) * r, cy + Math.sin(b) * r]]; });
  for (const P of [bolt(0), bolt(1), ...rays]) { line(g, P, '#1b46d0', 5); line(g, P, '#35c8ff', 2.8); line(g, P, '#e8fdff', .9); } // açık gökte de seçilsin diye mavi kenarlı
}

/* ---------- Emrah ---------- */
const EM = {
  stand: { lb: 1, rb: -1, hip: [0, 0], lean: 0, lh: [-45, -90], rh: [46, -90], lf: [-17, -8], rf: [18, -8] },
  laptop: { lb: 1, rb: -1, hip: [0, 0], lean: 0, lh: [-13, -98], rh: [20, -103], lf: [-17, -8], rf: [18, -8] },
  scan: { lb: 1, rb: .8, hip: [3, 0], lean: .06, lh: [-15, -98], rh: [78, -168], lf: [-24, -8], rf: [25, -8] },
  crouch: { lb: 1, rb: -1, hip: [-7, 30], lean: .42, lh: [-58, -96], rh: [22, -84], lf: [-26, -8], rf: [22, -8] },
  leap: { lb: 1, rb: .7, hip: [0, -6], lean: .46, lh: [-56, -100], rh: [44, -212], lf: [-66, -26], rf: [-6, -14] },
  open: { lb: 1, rb: -1, hip: [0, 0], lean: .04, lh: [-50, -96], rh: [58, -104], lf: [-17, -8], rf: [18, -8] },
  cheer: { lb: 1, rb: .7, hip: [0, 0], lean: 0, lh: [-47, -92], rh: [54, -194], lf: [-19, -8], rf: [20, -8] },
  fall: { lb: -.6, rb: .7, hip: [0, 4], lean: .2, lh: [-62, -130], rh: [60, -170], lf: [-26, -12], rf: [30, -20] },
};
// Adım döngüsü: slope merdivende öndeki ayağı yükseltir
function stride(ph, len, lift, lean, slope = 0) {
  const c = Math.cos(ph), s = Math.sin(ph), foot = (x, up) => [x, -8 - x * slope - lift * Math.max(0, up)];
  return { lb: 1, rb: -1, hip: [0, Math.abs(c) * 4 - (slope ? 2 : 0)], lean, lh: [-33 - c * 7, -98 - Math.abs(c) * 4], rh: [62 + c * 9, -110 - Math.abs(c) * 6], lf: foot(len * c, -s), rf: foot(-len * c, s) };
}
const NAVY = '#33436b', SKIN = ['#fad7b2', '#e6b58c', '#b87a5c'];

function emHead(g, f, t) {
  const o = f.look * 4.2, u = -f.up * 1.6;
  for (const s of [-1, 1]) { const x = s * 20 - f.look * 1.6; disc(g, x, -181, 4.5, 6.6, LINE); disc(g, x, -181, 3.7, 5.8, SKIN[1]); disc(g, x + s * .4, -181, 1.8, 3.4, 'rgba(150,80,70,.5)'); }
  const j = f.open * 2.6;
  const face = shape(g, `M-19.6,-190 C-20.6,-176 -18.4,-166 -11.5,${-158 + j * .6} Q-6,${-153.6 + j} 0,${-153.4 + j} Q6,${-153.6 + j} 11.5,${-158 + j * .6} C18.4,-166 20.6,-176 19.6,-190 C18,-208 -18,-208 -19.6,-190Z`, lg(g, -18, -198, 20, -160, ...SKIN), 0);
  g.save(); g.clip(face);
  // Kirli sakal: suluboya gibi yumuşak bir gölge
  const beard = shape(g, 'M-23,-186 C-18.6,-178 -14,-174 -9,-173 Q0,-175 9,-173 C14,-174 18.6,-178 23,-186 L23,-146 L-23,-146Z', lg(g, 0, -182, 0, -154, 'rgba(66,40,56,.05)', 'rgba(66,40,56,.34)'), 0);
  g.save(); g.clip(beard); for (let i = 0; i < 70; i++) disc(g, (rnd(i) - .5) * 38, -173 + rnd(i + 40) * 20, .4, .5, 'rgba(46,26,40,.28)'); g.restore();
  shape(g, 'M10,-204 C21,-190 18,-168 6,-152 L26,-148 L26,-206Z', 'rgba(110,50,70,.2)', 0);
  for (const x of [-10, 12]) disc(g, x + o * .5, -174.5, 5.4, 3.2, `rgba(232,96,86,${.16 + f.blush * .32})`);
  g.restore(); g.strokeStyle = LINE; g.lineWidth = 1.2; g.stroke(face);
  g.save(); g.translate(o, u);
  for (const s of [-1, 1]) {
    const x = s * 8.2;
    eye(g, s, x, -182.6, 5.1, 4.2, f, '#6b4028', 1.5);
    // Kaş: endişede iç ucu kalkar, kararlılıkta iner
    const a = -190.6 - f.worry * 3 + f.fierce * 2.9 - (f.lid - 1) * 3, b = -190 + f.worry * 1.4 - f.fierce * 1, mid = -193.6 - f.worry * .3 + f.fierce * 1.2 - (f.lid - 1) * 3;
    shape(g, `M${s * 2.8},${a} Q${s * 8.6},${mid - .4} ${s * 15},${b} Q${s * 8.8},${mid + 2.8} ${s * 3},${a + 2.8}Z`, '#1e1420', .7, '#1e1420');
  }
  if (f.worry > .3 || f.fierce > .5) shape(g, 'M-1.4,-191 q-.7,2 0,4 M1.6,-191 q.7,2 0,4', null, .7, `rgba(130,66,60,${.5 * Math.max(f.worry, f.fierce)})`);
  shape(g, `M${-.4 + f.look},-182 Q${-3 + f.look * 2.6},-177 ${-2.6 + f.look * 1.4},-175.4 Q.4,-173 3.4,-175.4`, null, 1.3, '#9c5a48'); disc(g, -.4 + f.look, -178, 1, 2.4, 'rgba(255,240,215,.4)');
  // Ağız, sonra hafif hilal bıyık
  const c = f.smile * 2.4, y = -165, d = f.open * 6.6;
  const m = shape(g, `M-6.4,${y - c} Q0,${y + c * .9 - .4} 6.4,${y - c} Q3.6,${y + c * 1.3 + d + .8} 0,${y + c * 1.3 + d + .8} Q-3.6,${y + c * 1.3 + d + .8} -6.4,${y - c}Z`, f.open > .08 ? '#6b2430' : '#b8665a', 1, '#6e3036');
  if (f.open > .15) { g.save(); g.clip(m); g.fillStyle = '#fff6e6'; g.fillRect(-7, y - c - 1, 14, 3 + c * .6); g.restore(); }
  shape(g, 'M0,-170.8 C-4.8,-172.4 -9.4,-170.4 -11.2,-163.6 C-8.8,-167 -5.4,-168.6 0,-168.8 C5.4,-168.6 8.8,-167 11.2,-163.6 C9.4,-170.4 4.8,-172.4 0,-170.8Z', 'rgba(40,24,34,.56)', 0);
  g.restore();
  // Saç: rüzgârda kıpırdayan üst tutam
  const q = Math.sin(t * 3.4) * .8;
  shape(g, `M-20.6,-180 C-25.4,-198 -20,-214 -4,-217 C${4 + q},${-223 + q} 22,-216 24,-203 C25.4,-194 22.6,-186 20.6,-180 C19.8,-187 18.6,-192 15.4,-196 C8,-193.6 -4,-195.4 -11.6,-201 C-15.6,-196 -18.6,-190 -20.6,-180Z`, lg(g, -16, -216, 18, -186, '#6a5058', '#2a1c26', '#150d18'), 1.2);
  shape(g, 'M-11,-204 C-3,-199.6 9,-198.6 18,-200.6 M-8,-209 C1,-204.6 11,-204.6 20,-206.6 M-2,-213 C6,-211 12,-211 18,-212', null, 1.1, 'rgba(236,190,160,.34)');
}

// flow: pelerini savuran rüzgâr (+ sağa, - sola). step: yürüyüş yok, ayakları poz belirler
function emrahCel(g, { t = 0, pose = EM.stand, face = CALM, flow = 0, head = 0, prop = '', twist = 0 }) { // prop: boşken ölçüm yapar, 'tek' multimetre ve uçları tek elinde
  const b = Math.sin(t * 2.3), P = pose, [hx, hy] = P.hip, w = k => Math.sin(t * 4.2 - k) * (2.5 + Math.abs(flow) * 7);
  const F = { ...face, lid: Math.max(.06, face.lid * (face.open > .5 ? 1 : blinkAt(t, 2.9, 1.1))) };
  const upper = draw => { g.save(); g.translate(hx, hy - 90); g.rotate(P.lean); g.translate(0, 90); draw(); g.restore(); };
  // Pelerin omuzdan savrulur; uçları gecikmeli dalgalanır
  upper(() => {
    const f = flow, a = Math.abs(f), L = [-33 + 82 * f + w(.4), -12 - 34 * a + w(1.4) * .6], R = [33 + 82 * f + w(1), -14 - 30 * a + w(2) * .6], M = [(L[0] + R[0]) / 2 + w(1.6) * .5, (L[1] + R[1]) / 2 + 7];
    shape(g, `M-33,-153 C${-43 + 16 * f},-118 ${-43 + 48 * f + w(0) * .6},${-64 - 10 * a} ${L} Q${(L[0] + M[0]) / 2},${(L[1] + M[1]) / 2 + 11} ${M} Q${(M[0] + R[0]) / 2},${(M[1] + R[1]) / 2 + 10} ${R} C${42 + 50 * f + w(.3) * .6},${-64 - 10 * a} ${43 + 14 * f},-118 33,-153Z`, lg(g, -44 + 50 * f, -150, 44 + 60 * f, -10, '#e8646a', '#b23a50', '#5e2146'), 1.3);
    for (let i = 0; i < 5; i++) { const p = (i + .7) / 5.6, x = mix(L[0], R[0], p), y = mix(L[1], R[1], p); shape(g, `M${mix(-28, 28, p)},-146 C${mix(-42, 42, p) + 14 * f},-108 ${mix(-46, 46, p) + 50 * f + w(p * 2) * .5},${-60 - 8 * a} ${x},${y}`, null, 3.4, i % 2 ? 'rgba(255,186,160,.26)' : 'rgba(66,20,62,.34)'); }
  });
  // Bacaklar
  for (const [s, foot] of [[-1, P.lf], [1, P.rf]]) {
    const J = ik([hx + s * 11, hy - 90], foot, 42, 40.6, -1);
    tube(g, J, 21, 13.5, lg(g, -24, 0, 26, 0, '#ecd0a0', '#b4946e', '#7a6058'));
    line(g, [[J[1][0] - 5, J[1][1] + 3], [J[1][0] + 4, J[1][1] + 1]], 'rgba(96,66,70,.4)', 1.2);
    const [x, y] = foot, tip = Math.max(-.5, Math.min(.9, (y + 8) * -.02));
    g.save(); g.translate(x, y); g.rotate(tip);
    shape(g, 'M-9,-5 L7,-6 Q12,-1 21,1 Q25,3 24,8.6 L-10,8.6 Q-12,2 -9,-5Z', lg(g, -8, -5, 14, 9, '#fffaf0', '#cdb9c8'), 1.2); line(g, [[-9, 7.4], [23, 7.4]], '#c0586a', 1.8); line(g, [[4, -3], [10, 0]], '#8a7490', 1); g.restore();
  }
  const hand = (s, H, bend, watch) => {
    const S = [s * 33, -143 - b * 1.4], J = ik(S, H, 29, 27, bend), A = tube(g, J, 18, 12.5, lg(g, S[0] - 10, -150, S[0] + 14, -96, '#6b7ba6', NAVY, '#212a50'));
    const [x, y] = J[2], a = Math.atan2(y - A[7][1], x - A[7][0]);
    line(g, [A[4], [A[4][0] + 4, A[4][1] + 3]], 'rgba(20,20,56,.45)', 1.3);
    g.save(); g.translate(x, y); g.rotate(a);
    box(g, -3.4, -6.4, 4.6, 12.8, 1.6, '#a9ccf0');
    shape(g, 'M0,-5.4 C5,-7 11,-5.6 12.4,-1.6 C13,2.6 9.6,6 4.6,6 L0,5.2Z', lg(g, 0, -6, 4, 7, SKIN[0], SKIN[1]), 1.1); shape(g, 'M4,-5.8 Q8.4,-9.6 11,-7 Q9.4,-4.6 7,-4Z', SKIN[1], .9);
    shape(g, 'M8.4,-1 L12,-.6 M8,2 L11.4,2.4', null, .7, 'rgba(150,84,74,.7)');
    if (watch) { box(g, -2, -7, 3.6, 14, 1, '#e9e2ee'); disc(g, -.2, 0, 3.4, 3.8, '#2B2145'); }
    g.restore();
  };
  const front = prop === 'laptop' || prop === 'scan';
  if (!front) upper(() => hand(-1, P.lh, P.lb, 1));
  upper(() => {
    const k = 1 + b * .012, y = -b * 1.4; // göğüs nefesle genişler
    g.save(); g.scale(k, 1);
    shape(g, `M-37,${-150 + y} C-45,-133 -33,-112 -27.5,-84 Q0,-79 27.5,-84 C33,-112 45,-133 37,${-150 + y} Q20,${-159 + y} 0,${-160 + y} Q-20,${-159 + y} -37,${-150 + y}Z`, lg(g, -38, -150, 36, -96, '#6b7ba6', NAVY, '#1f274b'), 1.3);
    shape(g, `M-13,${-158 + y} L13,${-158 + y} C15,-136 12,-110 10,-83.6 L-10,-83.6 C-12,-110 -15,-136 -13,${-158 + y}Z`, lg(g, -14, 0, 14, 0, '#d3e6f6', '#93b8e4', '#5f80ba'), .9);
    shape(g, `M-11,${-133 + y} Q-6,${-127 + y} -1,${-131 + y} M11,${-133 + y} Q6,${-127 + y} 1,${-131 + y} M-8,-112 Q-3,-109 -1,-111 M8,-104 Q4,-101 1,-103`, null, 1.1, 'rgba(66,84,150,.4)');
    line(g, [[0, -146 + y], [0, -88]], 'rgba(66,84,150,.4)', 1); for (let i = 0; i < 4; i++) disc(g, 0, -139 + y + i * 13.6, 1.1, 1.1, '#fffaf0');
    box(g, -10.6, -90, 21.2, 6.6, 1.5, '#6a4038'); box(g, -3.4, -90.4, 6.8, 7.2, 1.4, TONE.honey);
    for (const s of [-1, 1]) {
      shape(g, `M${s * 13},${-158 + y} L${s * 26},${-142 + y} L${s * 18},${-135 + y} L${s * 21},${-129 + y} L${s * 10},-102 C${s * 13},-126 ${s * 14},-142 ${s * 13},${-158 + y}Z`, lg(g, s * 10, -158, s * 24, -110, s < 0 ? '#8a98be' : '#54638f', NAVY), 1);
      shape(g, `M${s * 31},-126 C${s * 29},-112 ${s * 26},-102 ${s * 24},-88 M${s * 16},-100 L${s * 27},-102`, null, 1.3, s < 0 ? 'rgba(220,226,255,.35)' : 'rgba(18,16,50,.45)');
    }
    disc(g, 25.4, -126 + y, 5.4, 5.4, LINE); disc(g, 25.4, -126 + y, 4.5, 4.5, TONE.honey); shape(g, `M26.8,${-130 + y} l-3.8,4.6 l2.4,0 l-1.4,3.6 l4,-4.8 l-2.4,0Z`, '#4a2a50', 0);
    g.restore();
    shape(g, `M-35,${-150 + y} Q-20,${-161 + y} -12,${-160 + y} M35,${-150 + y} Q20,${-161 + y} 12,${-160 + y}`, null, 6.4, LINE); shape(g, `M-35,${-150 + y} Q-20,${-161 + y} -12,${-160 + y} M35,${-150 + y} Q20,${-161 + y} 12,${-160 + y}`, null, 4.4, '#cf4a5a');
    shape(g, `M-10.4,-169 L10.4,-169 L13,${-154 + y} L0,${-145 + y} L-13,${-154 + y}Z`, lg(g, 0, -168, 0, -147, '#a86a54', SKIN[1]), .9);
    for (const s of [-1, 1]) shape(g, `M${s * 12},${-161 + y} L${s * 1.5},${-145 + y} L${s * 13},${-141 + y} L${s * 17},${-157 + y}Z`, lg(g, 0, -160, 0, -141, '#eaf4fb', '#9fc0ea'), .9);
    g.save(); g.translate(0, y * 1.2 - 156); g.rotate(head - P.lean * .7); g.scale(1.1, 1.1); g.translate(0, 156); emHead(g, F, t); g.restore();
    if (front) { hand(-1, P.lh, P.lb, 1); laptop(g, P.lh[0] + 15, P.lh[1] - 8, t); }
    const [mx, my] = P.lh, [px, py] = P.rh, aim = Math.atan2(py + 128, px - 20);
    if (prop === 'laptop') { meterLeads(g, [-27, -66], [-40, -64], 2.2, t, 10); meterBody(g, -27, -80, t, .72); } // kemerinde asılı
    if (!prop) { meterLeads(g, [mx - 2, my + 18], [px + Math.cos(aim) * 9, py + Math.sin(aim) * 9], aim, t, 22); }
    if (prop === 'tek') meterLeads(g, [mx - 2, my + 18], [mx - 21, my - 12], -1.85, t, 24);
    if (!prop || prop === 'tek') { meterBody(g, mx - 3, my + 2, t); for (let i = 0; i < 4; i++) shape(g, `M${mx - 18.6},${my - 4.6 + i * 5} q-1.6,2.6 .6,4.6 l7,.2 q3.4,-.6 3.2,-2.6 q-.4,-2.2 -3.4,-2.2Z`, SKIN[i % 2], .8); shape(g, `M${mx + 13},${my + 10} C${mx + 16},${my + 3} ${mx + 13},${my - 5} ${mx + 9},${my - 7} C${mx + 5},${my - 7} ${mx + 5.4},${my - 3} ${mx + 7},${my} L${mx + 8},${my + 8}Z`, SKIN[0], .8); } // dört parmak solda, başparmak sağda
    hand(1, P.rh, P.rb); if (prop === 'scan') meter(g, P.rh[0] + 7, P.rh[1] - 9, t);
  });
}

/* ---------- Pınar ---------- */
const PI = {
  calm: { b: 1, c: -1, lean: 0, lh: [-5, -96], rh: [8, -99], feet: 0 },
  brace: { b: 1, c: -1, lean: -.05, lh: [-9, -118], rh: [12, -114], feet: 0 },
  scared: { b: -.8, c: .8, lean: .04, lh: [-46, -142], rh: [47, -146], feet: 0 },
  wave: { b: 1, c: .5, lean: -.03, lh: [-30, -84], rh: [50, -168], feet: 0 },
  hold: { b: 1, c: -1, lean: -.03, lh: [-47, -104], rh: [27, -84], feet: 0 },
  reach: { b: 1, c: -1, lean: -.14, lh: [-54, -132], rh: [-34, -120], feet: 0 },
  listen: { b: 1, c: -1, lean: -.08, lh: [-62, -122], rh: [8, -100], feet: 0 },
  hang: { b: -.6, c: .6, lean: .1, lh: [-44, -168], rh: [56, -150], feet: 1 },
};
const PSKIN = ['#fcdcb8', '#efc198', '#c98a6c'];

function piHead(g, f) {
  const o = f.look * 3.6, u = -f.up * 1.4, j = f.open * 2;
  const face = shape(g, `M-18.4,-170 C-19,-157.6 -13.6,-147 -6.4,${-141 + j} Q0,${-136.4 + j} 6.4,${-141 + j} C13.6,-147 19,-157.6 18.4,-170 C18,-190 -18,-190 -18.4,-170Z`, lg(g, -17, -178, 19, -146, ...PSKIN), 1.1);
  g.save(); g.clip(face); shape(g, 'M10,-188 C21,-172 16,-152 3,-136 L24,-134 L24,-190Z', 'rgba(130,60,90,.15)', 0);
  for (const s of [-1, 1]) disc(g, s * 11 + o, -153.4 + u, 4.8, 3, `rgba(236,96,104,${.26 + f.blush * .26})`); g.restore();
  g.save(); g.translate(o, u);
  for (const s of [-1, 1]) {
    const x = s * 8.2, y = -161.4;
    eye(g, s, x, y, 5.6, 5.6, f, '#8a5430', 1.5);
    if (f.lid > .3 && f.joy < .3) for (const [k, l] of [[.72, 2.2], [1, 2.8]]) line(g, [[x + s * 5.6 * k, y - 2.8 * (1.5 - k) * f.lid], [x + s * (5.6 * k + l * .8), y - 2.8 * (1.5 - k) * f.lid - l * .8]], '#23121f', .8);
    const a = -170.8 - f.worry * 3 + f.fierce * 2.4 - (f.lid - 1) * 4, b = -170.4 + f.worry * 1.4 - (f.lid - 1) * 2;
    shape(g, `M${s * 3.4},${a} Q${s * 9.4},${-174.8 - f.worry * .4 - (f.lid - 1) * 4} ${s * 15},${b}`, null, 1.5, '#3a2430');
  }
  shape(g, `M${-1.6 + f.look},-153.6 Q${f.look * 1.4},-151.8 ${2 + f.look},-153.6`, null, 1.1, '#b06a54'); disc(g, .2 + f.look, -156, .9, 1.4, 'rgba(255,244,224,.6)');
  const c = f.smile * 2, y = -147.6, d = f.open * 6.4, w = 5.8 - f.open * (1 - Math.max(0, f.smile)) * 1.8;
  shape(g, `M${-w},${y - c} Q-2.2,${y - 1.7 + c * .3} 0,${y - .8 + c * .3} Q2.2,${y - 1.7 + c * .3} ${w},${y - c} Q${w * .6},${y + 3.4 + c * .5 + d} 0,${y + 3.6 + c * .5 + d} Q${-w * .6},${y + 3.4 + c * .5 + d} ${-w},${y - c}Z`, '#d25a6c', .6, '#94364e');
  if (f.open > .1) { const m = shape(g, `M${-w * .8},${y - c * .7 + .4} Q0,${y + .9 + c * .3} ${w * .8},${y - c * .7 + .4} Q${w * .5},${y + 1.6 + c * .4 + d} 0,${y + 1.8 + c * .4 + d} Q${-w * .5},${y + 1.6 + c * .4 + d} ${-w * .8},${y - c * .7 + .4}Z`, '#5e1c30', 0); g.save(); g.clip(m); g.fillStyle = '#fffaf0'; g.fillRect(-w, y - c - 1, w * 2, 2.6 + c * .6); disc(g, 0, y + 2 + d, 2.6, 1.6, '#e07880'); g.restore(); }
  else shape(g, `M${-w - .3},${y - c} Q0,${y + 1.4 + c * .7} ${w + .3},${y - c}`, null, .9, '#8c2f48');
  g.restore();
}

function pinarCel(g, { t = 0, pose = PI.calm, face = CALM, flow = 0, head = 0, run = 0, ph = 0, listen = false }) {
  const b = Math.sin(t * 2.6 + 1), y = -b * 1.1, f = flow, a = Math.abs(f), w = k => Math.sin(t * 4.6 - k) * (1.4 + a * 4.5), P = pose;
  const F = { ...face, lid: Math.max(.06, face.lid * (face.open > .5 ? 1 : blinkAt(t, 3.3))) }, hs = 30 * f, sk = 32 * f + w(1), up = 10 * a;
  const coat = lg(g, -40, -130, 44, -40, '#fffaf0', '#f3ecf0', '#b7a6c8');
  g.save(); g.translate(0, -92); g.rotate(P.lean); g.translate(0, 92);
  const headAt = draw => { g.save(); g.translate(0, y * 1.2 - 138); g.rotate(head); g.scale(1.06, 1.06); g.translate(0, 138); draw(); g.restore(); };
  // Arkadaki uzun saç: uçlar rüzgârla gecikmeli savrulur
  headAt(() => {
    shape(g, `M0,-195 C-31,-196 -33,-170 -31,-152 C${-32 + hs * .3},-138 ${-36 + hs * .8 + w(.6)},${-122 - up * .4} ${-30 + hs * 1.2 + w(1.2)},${-106 - up} Q${-18 + hs},${-108 - up * .6} ${-9 + hs * .5},-122 L${9 + hs * .5},-122 Q${20 + hs},${-106 - up * .6} ${32 + hs * 1.3 + w(1.5)},${-108 - up} C${38 + hs * .8 + w(.8)},${-124 - up * .4} ${32 + hs * .3},-138 31,-152 C33,-170 31,-196 0,-195Z`, lg(g, -32, -190, 30, -110, '#6e5060', '#2f1f2c', '#170e1a'), 1.2);
  });
  // Etek, bacaklar, önlüğün arkası
  shape(g, `M-16,-94 C-25,-66 ${-40 + sk * .5},-42 ${-44 + sk},${-19 - up * .5} Q${sk},${-12 - up * .4} ${44 + sk},${-20 - up * .7} C${40 + sk * .5},-42 25,-66 16,-94Z`, '#a596bc', 1.1);
  for (const s of [-1, 1]) {
    const q = P.feet, c = Math.cos(ph + (s > 0 ? 3.1416 : 0)), k = [s * 8 + q * (w(2 + s) * 1.6 + 6 * f) + run * c * 17, -8 + q * (3 + s * 3) - run * Math.max(0, Math.sin(ph + (s > 0 ? 3.1416 : 0))) * 12];
    tube(g, [[s * 7, -46], [s * 7.6 + q * 3, -28], k], 9, 6.4, lg(g, -10, 0, 12, 0, PSKIN[0], PSKIN[2]), 1.8);
    g.save(); g.translate(...k); g.rotate(q * (.5 + s * .1)); shape(g, 'M-6,-1 Q0,-5 6,-1 L9.4,8 L-7,8Z', '#fffaf0', 1.1); g.restore();
  }
  shape(g, `M-14,-94 C-19,-72 ${-28 + sk * .4},-52 ${-31 + sk * .75},${-31 - up * .3} Q${-14 + sk * .8},${-24 + w(.5)} ${sk * .8},-29 Q${16 + sk * .8},${-23 + w(1.5)} ${31 + sk * .75},${-32 - up * .5} C${28 + sk * .4},-52 19,-72 14,-94Z`, lg(g, -28, -80, 30, -40, '#7fa8f2', '#3f69cc', '#2b3a8c'), 1.2);
  for (const [p, q] of [[-7, -18], [-1, -4], [5, 9], [9, 21]]) shape(g, `M${p},-90 C${p * 1.3},-68 ${q * .8 + sk * .4},-50 ${q + sk * .75},-31`, null, 2.2, p < 0 ? 'rgba(226,236,255,.32)' : 'rgba(36,26,100,.32)');
  const hand = (s, H, bend) => {
    const S = [s * 18, -126 + y], J = ik(S, H, 25, 24, bend), A = tube(g, J, 14, 10.5, coat), [x, yy] = J[2], n = Math.atan2(yy - A[7][1], x - A[7][0]);
    line(g, [A[4], [A[4][0] + 3, A[4][1] + 3]], 'rgba(130,108,160,.6)', 1.1);
    g.save(); g.translate(x, yy); g.rotate(n); shape(g, 'M-1,-4 C3,-5.4 8.6,-4.2 10,-1.2 C10.4,1.8 7.6,4.4 3.6,4.2 L-1,3.8Z', lg(g, 0, -5, 3, 5, PSKIN[0], PSKIN[1]), .9); if (P === PI.wave && s > 0) for (let i = -1; i < 2; i++) { line(g, [[7, i * 2.6], [14, i * 4.4]], LINE, 4); line(g, [[7, i * 2.6], [14, i * 4.4]], PSKIN[0], 2.7); } shape(g, 'M2.6,-4.2 Q6,-7.4 8.4,-5.2 Q7,-3.4 5.2,-3Z', PSKIN[1], .8); g.restore();
  };
  const up1 = P.lh[1] < -135, up2 = P.rh[1] < -135; // kalkan kol gövdenin arkasında kalır
  if (up1) hand(-1, P.lh, P.b); if (up2) hand(1, P.rh, P.c);
  shape(g, `M-5.6,-148 L5.6,-148 L8,${-127 + y} L-8,${-127 + y}Z`, lg(g, 0, -146, 0, -128, '#bd7c62', PSKIN[1]), .9);
  shape(g, `M-19,${-131 + y} L-8,${-134 + y} L0,${-120 + y} L8,${-134 + y} L19,${-131 + y} C19,-112 14,-104 14.5,-92 Q0,-86 -14.5,-92 C-14,-104 -19,-112 -19,${-131 + y}Z`, lg(g, -16, 0, 16, 0, '#7fa8f2', '#4a74d6', '#2f459c'), 1.1);
  shape(g, `M-8,${-134 + y} L0,${-120 + y} L8,${-134 + y}`, null, 1.5, '#cfe0ff');
  for (const s of [-1, 1]) {
    shape(g, `M${s * 9},${-137 + y} C${s * 20},${-136 + y} ${s * 24.6},${-127 + y} ${s * 23.4},-112 C${s * 20},-102 ${s * 18.6},-97 ${s * 20},-88 C${s * 27 + sk * .3},-62 ${s * 39 + sk * .65},-44 ${s * 43 + sk},${-19 - up * (s > 0 ? .8 : .5)} Q${s * 30 + sk * .95},${-13 - up * .5} ${s * 18 + sk * .85},${-17 - up * .3} C${s * 16 + sk * .4},-46 ${s * 10},-72 ${s * 8.6},-92 L${s * 9.5},-116Z`, coat, 1.2);
    shape(g, `M${s * 9},${-138 + y} L${s * 19},${-125 + y} L${s * 13},${-120 + y} L${s * 16},${-116 + y} L${s * 9},-98 C${s * 11},-114 ${s * 10},-126 ${s * 9},${-138 + y}Z`, lg(g, 0, -137, 0, -98, '#fffdf6', '#dccfe0'), .9);
    shape(g, `M${s * 25 + sk * .3},-70 C${s * 29 + sk * .5},-52 ${s * 33 + sk * .7},-38 ${s * 34 + sk * .9},-23 M${s * 17},-84 Q${s * 19 + sk * .1},-72 ${s * 21 + sk * .3},-62`, null, 1.5, 'rgba(130,108,160,.42)');
    box(g, s > 0 ? 14.4 : -25.4, -79, 11, 11, 2, 'rgba(206,192,220,.75)');
  }
  line(g, [[17, -81], [17, -74]], '#e0606a', 1.7); line(g, [[21, -82], [21, -74]], '#4a74d6', 1.7);
  shape(g, `M-8,${-135 + y} Q-9,-116 -3,-104 M8,${-135 + y} Q9,-116 -3,-104`, null, 2.2, TONE.jade);
  box(g, -9, -104, 12, 14, 2, '#8a7494'); box(g, -8.3, -103.3, 10.6, 12.6, 1.6, '#fffaf0'); heart(g, -3, -97.4, 3, '#e8606e');
  const tip = listen ? [P.lh[0] - 8, P.lh[1] + 1] : [13, -101 + w(1) * .3];
  const S = `M-12,${-140 + y} C-18,-122 -10,-112 3,-111 C14,-112 18,-124 12,${-140 + y} M3,-111 ${listen ? `C0,-86 ${tip[0] + 22},-88 ${tip[0] + 4},${tip[1] + 3}` : `Q12,-111 ${tip}`}`; shape(g, S, null, 3.8, LINE); shape(g, S, null, 2.4, '#5c5a80');
  const bell = () => { disc(g, ...tip, 5.2, 5.2, LINE); disc(g, ...tip, 4.4, 4.4, lg(g, tip[0] - 4, 0, tip[0] + 4, 0, '#fffaf0', '#a596b4')); };
  bell();
  if (!up1) hand(-1, P.lh, P.b); if (!up2) hand(1, P.rh, P.c);
  headAt(() => {
    piHead(g, F);
    // Öndeki tutamlar yüzü çerçeveler
    shape(g, `M7,-191 C-10,-196 -27,-185 -27,-164 C-27.4,-150 ${-31 + hs * .4},-136 ${-28 + hs + w(.9)},${-114 - up * .7} Q${-20 + hs * .8},${-118 - up * .3} ${-18.6 + hs * .3},-130 C-17.6,-142 -20,-150 -18,-160 C-15,-172 -3,-178 7,-191Z`, lg(g, -28, -190, 0, -124, '#86626c', '#3a2634', '#1d121f'), 1.1);
    shape(g, `M5,-192 C20,-193 27.6,-181 27.4,-164 C27.4,-150 ${31 + hs * .4},-136 ${30 + hs + w(1.2)},${-114 - up * .7} Q${22 + hs * .8},${-118 - up * .3} ${19 + hs * .3},-130 C17.6,-142 20.6,-150 18.8,-160 C16.6,-172 11,-181 5,-192Z`, lg(g, 4, -190, 30, -124, '#5a4050', '#2a1a28', '#170e1a'), 1.1);
    shape(g, `M-2,-187 C-14,-183 -22,-172 -23,-157 C-23.4,-145 ${-26 + hs * .4},-134 ${-24.6 + hs * .8 + w(.9) * .6},-122 M-8,-183 C-17,-178 -20,-168 -20.4,-158 M12,-187 C20,-179 23,-168 23,-156 C23.4,-146 ${26 + hs * .4},-136 ${26 + hs * .8 + w(1.2) * .6},-122`, null, 1.3, 'rgba(255,206,186,.34)');
    for (let i = -2; i <= 2; i++) { const n = i * .3, x = Math.sin(n) * 23, q = -168 - Math.cos(n) * 23, l = 11 - Math.abs(i) * 2; shape(g, `M${x - 3},${q} L${x + Math.sin(n) * l},${q - Math.cos(n) * l} L${x + 3},${q}Z`, TONE.honey, .8, '#94562e'); disc(g, x + Math.sin(n) * l, q - Math.cos(n) * l, 1.4, 1.4, '#fff1d6'); }
    shape(g, 'M-17,-183 Q0,-198.6 17,-183', null, 4.2, '#94562e'); shape(g, 'M-17,-183 Q0,-198.6 17,-183', null, 2.7, '#ffe2a0'); disc(g, 0, -191, 2.7, 2.7, '#5a8ae8'); disc(g, -.8, -191.8, .9, .9, '#fff');
  });
  g.restore();
}
