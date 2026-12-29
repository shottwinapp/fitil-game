'use strict';
/* Savaşçılar: savas.js ve turnuva.js kahramanları yalnızca buradan tanır.
   Emrah bu oyunun kendi çizimidir; rakipler Dragon oyununun kahramanlarıdır, çizimleri oradan kopyalanıp kapalı bir kutuda durur */
const GUESTS = (() => {
let duo = 'tr';
const DUOS = ['tr', 'it', 'en', 'de', 'fr', 'es', 'pt', 'nl', 'ru'];
const NAMES = { tr: ['Kerem', 'Aslı'], en: ['Heathcliff', 'Catherine'], de: ['Tristan', 'Isolde'], fr: ['Abélard', 'Héloïse'], es: ['Diego', 'Isabel'], pt: ['Pedro', 'Inês'], it: ['Romeo', 'Juliet'], nl: ['Floris', 'Blancheflour'], ru: ['Vronski', 'Anna'] };
const VRONSKY = { en: 'Vronsky', de: 'Wronski', pt: 'Vronsky', it: 'Vronskij' };
const NAMES_RU = { // adın halleri: yalın, belirtme, yönelme, -den önce
  he: { tr: ['Керем', 'Керема'], en: ['Хитклиф', 'Хитклифа'], de: ['Тристан', 'Тристана'], fr: ['Абеляр', 'Абеляра'], es: ['Диего'], pt: ['Педру'], it: ['Ромео'], nl: ['Флорис', 'Флориса'], ru: ['Вронский', 'Вронского'] },
  she: { tr: ['Аслы'], en: ['Кэтрин'], de: ['Изольда', 'Изольду', 'Изольде', 'Изольды'], fr: ['Элоиза', 'Элоизу', 'Элоизе', 'Элоизы'], es: ['Изабель', 'Изабель', 'Изабели', 'Изабели'], pt: ['Инес'], it: ['Джульетта', 'Джульетту', 'Джульетте', 'Джульетты'], nl: ['Бланшефлор'], ru: ['Анна', 'Анну', 'Анне', 'Анны'] },
};
const nameOf = d => tongue === 'ru' ? NAMES_RU.he[d][0] : d === 'ru' ? VRONSKY[tongue] || NAMES.ru[0] : NAMES[d][0];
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

/* ---------- Harita ve silahlar ---------- */
function chart(g, x, y, t) { // ejderhanın kulesini gösteren eski harita
  g.save(); g.translate(x, y); g.rotate(-.05 + Math.sin(t * 2) * .012);
  shape(g, 'M-29,-25 Q-14,-30 0,-26 Q16,-22 29,-28 L31,10 Q15,16 0,12 Q-15,8 -30,14Z', lg(g, -28, -26, 28, 12, '#fff0c6', '#eccf94', '#c89a62'), 1.3);
  shape(g, 'M-10,-28 L-11,9.6 M11,-24.4 L12,14', null, 1, 'rgba(140,90,60,.35)');
  shape(g, 'M-23,5 Q-16,-6 -8,-2 T6,-6 T15,-13', null, 1.9, '#c8344a'); g.save(); g.setLineDash([2.4, 2.6]); shape(g, 'M-23,5 Q-16,-6 -8,-2 T6,-6 T15,-13', null, 2.2, '#f3dba6'); g.restore();
  shape(g, 'M15,-12 L15,-21 L17,-21 L17,-19 L19,-19 L19,-21 L21,-21 L21,-19 L23,-19 L23,-21 L25,-21 L25,-12Z', '#5a3a6a', .7); shape(g, 'M-4,-18 l3,-5 l3,5Z M1,-17 l3.4,-6 l3.4,6Z', '#a87a52', .6); shape(g, 'M-24,-14 q4,-3 8,0 t8,0 M-22,-9 q3,-2 6,0', null, 1, '#4a86a8'); shape(g, 'M-26,2 l5,5 m0,-5 l-5,5', null, 1.8, '#a81f3c');
  for (const X of [-30, 30]) { line(g, [[X, X < 0 ? -26 : -29], [X, X < 0 ? 14 : 11]], LINE, 6.4); line(g, [[X, X < 0 ? -26 : -29], [X, X < 0 ? 14 : 11]], '#dcb67a', 4.2); }
  g.restore();
}
/* Silah kendi ekseninde çizilir: tutulan yer (0,0), ucu +x yönünde */
const STEEL = ['#ffffff', '#c3cede', '#7c88a4'];
const ARMS = {
  sword(g, A) {
    const L = A.len || 80, w = A.w || 4;
    shape(g, `M4,${-w} L${L - 10},${-w * .72} L${L},0 L${L - 10},${w * .72} L4,${w}Z`, lg(g, 0, -w, 0, w, ...STEEL), 1.2); line(g, [[8, 0], [L - 16, 0]], 'rgba(90,104,140,.55)', 1.1);
    line(g, [[-12, 0], [3, 0]], LINE, 6.4); line(g, [[-12, 0], [3, 0]], A.grip, 4.4); for (let i = 0; i < 4; i++) line(g, [[-10 + i * 3.4, -2], [-9 + i * 3.4, 2]], 'rgba(255,230,180,.5)', .9);
    disc(g, -14.6, 0, 4.4, 4.4, LINE); disc(g, -14.6, 0, 3.4, 3.4, A.gold); if (A.gem) disc(g, -14.6, 0, 1.6, 1.6, A.gem);
    if (A.cup) { shape(g, 'M5,-9 Q-1,-8 -1,0 Q-1,8 5,9 Q9,0 5,-9Z', lg(g, 0, -9, 0, 9, '#fff0b8', A.gold, '#8a5a24'), 1.1); shape(g, 'M2,8 Q-8,12 -14,3', null, 3.6, LINE); shape(g, 'M2,8 Q-8,12 -14,3', null, 2.2, A.gold); line(g, [[4, -13], [4, 13]], LINE, 3.8); line(g, [[4, -13], [4, 13]], A.gold, 2.2); }
    else { const h = A.guard || 13; line(g, [[4, -h], [4, h]], LINE, 6); line(g, [[4, -h], [4, h]], A.gold, 4); for (const k of [-1, 1]) { disc(g, 4, k * h, 3.2, 3.2, LINE); disc(g, 4, k * h, 2.3, 2.3, A.gold); } }
  },
  gun(g, A) { // uzun namlulu tüfek
    line(g, [[4, -2], [80, -3]], LINE, 6); line(g, [[4, -2], [80, -3]], '#8f9ab0', 3.8); line(g, [[6, -3.2], [79, -4.2]], '#e4eaf4', 1.1);
    shape(g, 'M58,1 L8,3.6 L-8,5 L-40,14 Q-46,15 -46,9 L-47,-1 Q-46,-5 -40,-4 L-14,-4.6 L4,-5 L58,-1.4Z', lg(g, 0, -5, 0, 14, A.wood[0], A.wood[1], A.wood[2]), 1.2); shape(g, 'M-46,-1 L-46,12', null, 3, A.gold);
    for (const x of [26, 48]) { line(g, [[x, -5.6], [x, 2.2]], LINE, 4.6); line(g, [[x, -5], [x, 1.6]], A.gold, 2.8); }
    shape(g, 'M-6,5 Q-5,12 3,11 Q7,9 6,4', null, 2, LINE); line(g, [[-1, 5], [0, 9]], LINE, 1.6); shape(g, 'M-4,-5 L-9,-12 L-5,-13 L2,-6Z', '#a8b2c6', 1); disc(g, 80, -3, 2, 3.4, LINE);
    if (A.bayonet) shape(g, 'M78,-5.4 L102,-3.4 L80,-.8Z', lg(g, 0, -6, 0, 0, ...STEEL), 1.1);
    if (A.sling) shape(g, 'M48,3 Q8,24 -34,13', null, 2.4, A.sling);
  },
  pistol(g, A) { // çakmaklı tabanca
    line(g, [[2, -7], [42, -8]], LINE, 7); line(g, [[2, -7], [42, -8]], '#8f9ab0', 4.8); line(g, [[4, -8.4], [41, -9.4]], '#e4eaf4', 1.3); disc(g, 43, -8, 2.4, 4.6, LINE); disc(g, 43, -8, 1.3, 3.2, A.gold);
    shape(g, 'M34,-5 L8,-3 Q6,2 1,9 Q-3,14 -8,11 Q-11,8 -7,2 Q-5,-4 -4,-9 Q0,-12 6,-11 L34,-8.6Z', lg(g, 0, -10, 0, 12, ...A.wood), 1.2); disc(g, -7, 10, 4, 3.4, LINE); disc(g, -7, 10, 3, 2.5, A.gold);
    shape(g, 'M4,-2 Q5,5 11,4 Q15,2 14,-3', null, 1.8, LINE); shape(g, 'M-1,-10 L-5,-17 L-1,-18 L5,-11Z', '#a8b2c6', 1); line(g, [[24, -11.6], [24, -4.6]], A.gold, 2.4);
  },
  bow(g, A) {
    for (const [c, w] of [[LINE, 6.4], [A.wood[0], 4.4]]) shape(g, 'M-13,-58 Q-6,-55 -3,-48 C10,-34 12,-16 3,0 C12,16 10,34 -3,48 Q-6,55 -13,58', null, w, c); shape(g, 'M-3,-46 C8,-33 10,-16 2,-2 M-3,46 C8,33 10,16 2,2', null, 1.2, 'rgba(255,230,170,.6)');
    for (const k of [-1, 1]) line(g, [[6.4, k * 26], [9.4, k * 21]], A.gold, 5);
    shape(g, 'M-12,-57 L-15,0 L-12,57', null, 1.4, '#fff6e2'); line(g, [[3, -8], [3, 8]], LINE, 8); line(g, [[3, -7], [3, 7]], '#a81f3c', 6);
  },
  arrow(g, A) { line(g, [[-15, 0], [42, 0]], LINE, 3.4); line(g, [[-15, 0], [42, 0]], '#e0b878', 1.9); shape(g, 'M41,-5 L53,0 L41,5 L44,0Z', lg(g, 0, -5, 0, 5, ...STEEL), 1); for (const k of [-1, 1]) shape(g, `M-15,0 L-20,${k * 5} L-8,${k * 5} L-4,0Z`, k < 0 ? '#e04a5a' : '#fff6e2', .9); },
};
const heldArm = (g, A, x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); ARMS[A.kind](g, A); g.restore(); };
const REST = { sword: -1.08, gun: -1.16, pistol: -.78, bow: .2 }; // eldeyken duruş açısı
function stowed(g, A, drawn) { // drawn: silah elde, yalnızca kını ya da sadağı görünür
  if (A.kind === 'sword') { if (!drawn) heldArm(g, A, -25, -90, 2.02); const a = 2.02, p = r => [-25 + Math.cos(a) * r, -90 + Math.sin(a) * r], L = (A.len || 80) - 10; line(g, [p(8), p(L)], LINE, 11); line(g, [p(8), p(L)], A.sheath, 8.6); line(g, [p(8), p(12)], A.gold, 9); line(g, [p(L - 5), p(L)], A.gold, 8.6); }
  if (A.kind === 'gun' && !drawn) heldArm(g, A, 10, -130, -1.02);
  if (A.kind === 'bow') {
    if (!drawn) heldArm(g, { ...A, kind: 'bow' }, 30, -128, .5);
    g.save(); g.translate(-33, -140); g.rotate(-.42); for (const [x, y, c] of [[-6, -35, '#e04a5a'], [0, -39, '#fff6e2'], [6, -34, '#e04a5a']]) { line(g, [[x, -18], [x, y]], '#e0b878', 2); shape(g, `M${x - 3.4},${y - 3} L${x},${y - 6} L${x + 3.4},${y - 3} L${x + 3.4},${y + 8} L${x},${y + 5} L${x - 3.4},${y + 8}Z`, c, .9); } box(g, -11, -22, 22, 60, 5, LINE); box(g, -9.8, -20.8, 19.6, 57.6, 4, lg(g, -10, 0, 10, 0, '#b06a40', '#6e3624')); box(g, -9.8, -18, 19.6, 5, 1, A.gold); g.restore();
  }
}

/* ---------- Oğlan ---------- */
const EM = {
  stand: { lb: 1, rb: -1, hip: [0, 0], lean: 0, lh: [-45, -90], rh: [46, -90], lf: [-17, -8], rf: [18, -8] },
  chart: { lb: 1, rb: -1, hip: [0, 0], lean: 0, lh: [-13, -98], rh: [20, -103], lf: [-17, -8], rf: [18, -8] },
  hail: { lb: 1, rb: .8, hip: [3, 0], lean: .06, lh: [-15, -98], rh: [78, -168], lf: [-24, -8], rf: [25, -8] },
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
function klomp(g) { // tahta ayakkabı
  shape(g, 'M-10,-6 Q-4,-8 5,-7 Q14,-4 20,-3 Q27,-6 26,1 Q25,8.6 18,8.6 L-9,8.6 Q-13,1 -10,-6Z', lg(g, 0, -7, 6, 9, '#ffe08a', '#d08c38'), 1.2); shape(g, 'M7,-5 Q11,1 19,2', null, 1.2, '#c8344a');
}
function heHead(g, K, f, t) {
  const o = f.look * 4.2, u = -f.up * 1.6, S = K.skin;
  for (const s of [-1, 1]) { const x = s * 20 - f.look * 1.6; disc(g, x, -181, 4.5, 6.6, LINE); disc(g, x, -181, 3.7, 5.8, S[1]); disc(g, x + s * .4, -181, 1.8, 3.4, 'rgba(150,80,70,.5)'); }
  const j = f.open * 2.6;
  const face = shape(g, `M-19.6,-190 C-20.6,-176 -18.4,-166 -11.5,${-158 + j * .6} Q-6,${-153.6 + j} 0,${-153.4 + j} Q6,${-153.6 + j} 11.5,${-158 + j * .6} C18.4,-166 20.6,-176 19.6,-190 C18,-208 -18,-208 -19.6,-190Z`, lg(g, -18, -198, 20, -160, ...S), 0);
  g.save(); g.clip(face);
  if (K.stubble) {
    const beard = shape(g, 'M-23,-186 C-18.6,-178 -14,-174 -9,-173 Q0,-175 9,-173 C14,-174 18.6,-178 23,-186 L23,-146 L-23,-146Z', lg(g, 0, -182, 0, -154, 'rgba(46,26,40,.04)', `rgba(46,26,40,${.3 * K.stubble})`), 0);
    g.save(); g.clip(beard); for (let i = 0; i < 70 * K.stubble; i++) disc(g, (rnd(i) - .5) * 38, -173 + rnd(i + 40) * 20, .4, .5, 'rgba(36,20,30,.28)'); g.restore();
  }
  if (K.beard) shape(g, 'M-23,-188 C-18.4,-180 -17,-172 -12,-170.6 Q-6,-172.4 0,-171 Q6,-172.4 12,-170.6 C17,-172 18.4,-180 23,-188 L23,-146 L-23,-146Z', lg(g, 0, -182, 0, -152, ...K.beard), 0);
  if (K.whiskers) for (const s of [-1, 1]) shape(g, `M${s * 22},-192 L${s * 16.6},-188 Q${s * 17},-176 ${s * 11},-167 L${s * 20},-164Z`, K.hair[1], 0);
  shape(g, 'M10,-204 C21,-190 18,-168 6,-152 L26,-148 L26,-206Z', 'rgba(110,50,70,.2)', 0);
  for (const x of [-10, 12]) disc(g, x + o * .5, -174.5, 5.4, 3.2, `rgba(232,96,86,${.16 + (K.blush || 0) + f.blush * .32})`);
  g.restore(); g.strokeStyle = LINE; g.lineWidth = 1.2; g.stroke(face);
  g.save(); g.translate(o, u);
  for (const s of [-1, 1]) {
    eye(g, s, s * 8.2, -182.6, 5.1, 4.2, f, K.iris, 1.5);
    // Kaş: endişede iç ucu kalkar, kararlılıkta iner
    const a = -190.6 - f.worry * 3 + f.fierce * 2.9 - (f.lid - 1) * 3, b = -190 + f.worry * 1.4 - f.fierce * 1, mid = -193.6 - f.worry * .3 + f.fierce * 1.2 - (f.lid - 1) * 3;
    shape(g, `M${s * 2.8},${a} Q${s * 8.6},${mid - .4} ${s * 15},${b} Q${s * 8.8},${mid + 2.8} ${s * 3},${a + 2.8}Z`, K.brow, .7, K.brow);
  }
  if (f.worry > .3 || f.fierce > .5) shape(g, 'M-1.4,-191 q-.7,2 0,4 M1.6,-191 q.7,2 0,4', null, .7, `rgba(130,66,60,${.5 * Math.max(f.worry, f.fierce)})`);
  shape(g, `M${-.4 + f.look},-182 Q${-3 + f.look * 2.6},-177 ${-2.6 + f.look * 1.4},-175.4 Q.4,-173 3.4,-175.4`, null, 1.3, '#9c5a48'); disc(g, -.4 + f.look, -178, 1, 2.4, 'rgba(255,240,215,.4)');
  const c = f.smile * 2.4, y = -165, d = f.open * 6.6;
  if (K.goatee) shape(g, `M-4.4,${-159.6 + d * .7 + c * .5} Q0,${-161 + d * .7 + c * .5} 4.4,${-159.6 + d * .7 + c * .5} L1.6,${-150 + j} Q0,${-148 + j} -1.6,${-150 + j}Z`, K.goatee, .6);
  const m = shape(g, `M-6.4,${y - c} Q0,${y + c * .9 - .4} 6.4,${y - c} Q3.6,${y + c * 1.3 + d + .8} 0,${y + c * 1.3 + d + .8} Q-3.6,${y + c * 1.3 + d + .8} -6.4,${y - c}Z`, f.open > .08 ? '#6b2430' : '#c07066', 1, '#6e3036');
  if (f.open > .15) { g.save(); g.clip(m); g.fillStyle = '#fff6e6'; g.fillRect(-7, y - c - 1, 14, 3 + c * .6); g.restore(); }
  const st = { // bıyık çeşitleri
    pala: 'M0,-171.6 C-5,-174.4 -10,-171.6 -13,-167 Q-15,-164.6 -17,-168.4 Q-16.4,-160.6 -11,-162.4 C-6.4,-164.6 -3,-167.6 0,-168 C3,-167.6 6.4,-164.6 11,-162.4 Q16.4,-160.6 17,-168.4 Q15,-164.6 13,-167 C10,-171.6 5,-174.4 0,-171.6Z',
    curl: 'M0,-171 C-4.6,-173 -8.6,-170.6 -11,-167.6 Q-13,-166 -14.4,-169 Q-14.4,-163.4 -10,-164.6 C-6,-166 -3,-168 0,-168.6 C3,-168 6,-166 10,-164.6 Q14.4,-163.4 14.4,-169 Q13,-166 11,-167.6 C8.6,-170.6 4.6,-173 0,-171Z',
    thin: 'M0,-170.6 C-4.6,-172 -8.6,-170 -12.4,-167.4 C-8.6,-168 -5,-168.2 0,-168.6 C5,-168.2 8.6,-168 12.4,-167.4 C8.6,-170 4.6,-172 0,-170.6Z',
    soft: 'M0,-170.8 C-4.8,-172.6 -9.6,-170 -11,-164.6 C-8.6,-167 -5.4,-167.8 0,-168 C5.4,-167.8 8.6,-167 11,-164.6 C9.6,-170 4.8,-172.6 0,-170.8Z' }[K.stache];
  if (st) shape(g, st, K.stacheCol, .5, K.stacheCol);
  g.restore();
  K.top(g, Math.sin(t * 3.4) * .8); K.hat?.(g, t);
}

// flow: pelerini savuran rüzgâr (+ sağa, - sola). Ayakları poz belirler
function heCel(g, { t = 0, pose = EM.stand, face = CALM, flow = 0, head = 0, prop = '', who = HE() }) { // prop: boşken silahı elinde; 'free' silahı kınında, elleri boş; 'chart' haritaya bakar; 'hail' harita bir elinde, silahını kaldırır
  const K = who, b = Math.sin(t * 2.3), P = pose, [hx, hy] = P.hip, w = k => Math.sin(t * 4.2 - k) * (2.5 + Math.abs(flow) * 7);
  const F = { ...face, lid: Math.max(.06, face.lid * (face.open > .5 ? 1 : blinkAt(t, 2.9, 1.1))) };
  const upper = draw => { g.save(); g.translate(hx, hy - 90); g.rotate(P.lean); g.translate(0, 90); draw(); g.restore(); };
  // Pelerin omuzdan savrulur; uçları gecikmeli dalgalanır
  if (K.cape) upper(() => {
    const f = flow, a = Math.abs(f), L = [-33 + 82 * f + w(.4), -12 - 34 * a + w(1.4) * .6], R = [33 + 82 * f + w(1), -14 - 30 * a + w(2) * .6], M = [(L[0] + R[0]) / 2 + w(1.6) * .5, (L[1] + R[1]) / 2 + 7];
    shape(g, `M-33,-153 C${-43 + 16 * f},-118 ${-43 + 48 * f + w(0) * .6},${-64 - 10 * a} ${L} Q${(L[0] + M[0]) / 2},${(L[1] + M[1]) / 2 + 11} ${M} Q${(M[0] + R[0]) / 2},${(M[1] + R[1]) / 2 + 10} ${R} C${42 + 50 * f + w(.3) * .6},${-64 - 10 * a} ${43 + 14 * f},-118 33,-153Z`, lg(g, -44 + 50 * f, -150, 44 + 60 * f, -10, ...K.cape), 1.3);
    for (let i = 0; i < 5; i++) { const p = (i + .7) / 5.6, x = mix(L[0], R[0], p), y = mix(L[1], R[1], p); shape(g, `M${mix(-28, 28, p)},-146 C${mix(-42, 42, p) + 14 * f},-108 ${mix(-46, 46, p) + 50 * f + w(p * 2) * .5},${-60 - 8 * a} ${x},${y}`, null, 3.4, i % 2 ? 'rgba(255,226,200,.2)' : 'rgba(40,14,44,.3)'); }
  });
  const A0 = K.arm, armed = prop === '' || prop === 'hail';
  upper(() => { if (A0.kind !== 'pistol') stowed(g, A0, armed); });
  // Bacaklar
  for (const [s, foot] of [[-1, P.lf], [1, P.rf]]) {
    const J = ik([hx + s * 11, hy - 90], foot, 42, 40.6, -1), C = K.legs(s), [x, y] = foot;
    if (K.short) { tube(g, J, 13, 11, '#fffaf0'); const E = [mix(J[1][0], J[2][0], .5), mix(J[1][1], J[2][1], .5)]; tube(g, [J[0], [mix(J[0][0], J[1][0], .8), mix(J[0][1], J[1][1], .8)], E], K.lw[0], K.lw[1], g3(g, -26, 28, C)); }
    else {
      const A = K.baggy ? tube(g, J, 15, 13, K.boot[1]) : tube(g, J, K.lw[0], K.lw[1], g3(g, -24, 26, C));
      if (K.stripe) line(g, A.slice(0, 7).map(([X, Y]) => [X + s * 5, Y]), K.stripe, 2);
      if (K.trunk) { // kabarık kısa pantolon
        const Q = [J[0], [mix(J[0][0], J[1][0], .72), mix(J[0][1], J[1][1], .72)]]; line(g, Q, LINE, 29); line(g, Q, K.trunk[0], 26.6); for (const o of [-8, 0, 8]) line(g, Q.map(([X, Y], i) => [X + o * (i ? 1 : .7), Y + (i ? 4 : 0)]), K.trunk[1], 2.6);
      }
      if (K.shaft) { const n = Math.round(9 - K.shaft * 3.2), B = A.slice(n), W = K.baggy ? 14.4 : Math.max(14.4, K.lw[1] - 1); line(g, B, LINE, W + 2); line(g, B, lg(g, x - 8, 0, x + 9, 0, ...K.boot), W); const [q, r] = B; if (K.bootTop) { g.lineCap = 'butt'; for (const [c, n] of [[LINE, W + 3.4], [K.bootTop, W + 1.4]]) { g.beginPath(); g.moveTo(q[0], q[1] - (c === LINE ? 5 : 4)); g.lineTo(q[0] + (r[0] - q[0]) * .2, q[1] + (c === LINE ? 5 : 4)); g.strokeStyle = c; g.lineWidth = n; g.stroke(); } } }
      if (K.baggy) { const E = [mix(J[1][0], J[2][0], .5), mix(J[1][1], J[2][1], .5)], M = [mix(J[0][0], J[1][0], .85) + s * 3, mix(J[0][1], J[1][1], .85)]; tube(g, [J[0], M, E], K.lw[0], K.lw[1], g3(g, -30, 30, C)); shape(g, `M${J[0][0]},${J[0][1] + 6} Q${M[0] + s * 4},${M[1]} ${E[0] + s * 3},${E[1] + 6} M${J[0][0] + s * 7},${J[0][1] + 8} Q${M[0] + s * 11},${M[1]} ${E[0] + s * 8},${E[1] + 2}`, null, 1.6, 'rgba(16,20,60,.35)'); }
    }
    line(g, [[J[1][0] - 5, J[1][1] + 3], [J[1][0] + 4, J[1][1] + 1]], 'rgba(60,40,70,.3)', 1.2);
    g.save(); g.translate(x, y); g.rotate(Math.max(-.5, Math.min(.9, (y + 8) * -.02)));
    if (K.boot === 'klomp') klomp(g);
    else { shape(g, 'M-9,-6 L7,-7 Q12,-1 21,1 Q25,3 24,8.6 L-10,8.6 Q-12,2 -9,-6Z', lg(g, -8, -5, 14, 9, ...K.boot), 1.2); line(g, [[-9, 7.8], [23, 7.8]], 'rgba(20,10,24,.6)', 1.8); }
    g.restore();
  }
  // Uzun gömlek ya da cübbe: etekleri ayaklarla birlikte açılır
  if (K.robe) {
    const R = K.robe, xs = [P.lf[0], P.rf[0]], ground = (P.lf[1] + P.rf[1]) / 2 + 8, y0 = hy - 92, y1 = mix(y0, ground, R.k), pad = 13 + R.k * 7, L = Math.min(hx - 27, mix(hx - 22, Math.min(...xs) - pad, R.k)), Q = Math.max(hx + 27, mix(hx + 22, Math.max(...xs) + pad, R.k)), v = w(1) * .5;
    shape(g, `M${hx - 27},${y0} Q${mix(hx - 30, L, .6)},${mix(y0, y1, .5)} ${L + v},${y1} Q${(L + Q) / 2 + v},${y1 + 7} ${Q + v},${y1 - 1} Q${mix(hx + 30, Q, .6)},${mix(y0, y1, .5)} ${hx + 27},${y0}Z`, g3(g, L, Q, R.c), 1.3);
    for (const p of [.2, .4, .64, .84]) shape(g, `M${mix(hx - 22, hx + 22, p)},${y0 + 8} Q${mix(hx - 26, hx + 26, p)},${mix(y0, y1, .5)} ${mix(L, Q, p) + v},${y1 - 3}`, null, 2, p < .5 ? 'rgba(255,255,255,.16)' : 'rgba(16,8,40,.28)');
    if (R.slit) shape(g, `M${hx + 1},${mix(y0, y1, .5)} L${(L + Q) / 2 - 4 + v},${y1 + 3} L${(L + Q) / 2 + 5 + v},${y1 + 3}Z`, 'rgba(20,10,40,.55)', 0);
    shape(g, `M${L + v + 1},${y1 - 3} Q${(L + Q) / 2 + v},${y1 + 4} ${Q + v - 1},${y1 - 4}`, null, 3, R.trim);
  }
  const hand = (s, H, bend) => {
    const S = [s * 33, -143 - b * 1.4], J = ik(S, H, 29, 27, bend), W = K.sw || [18, 12.5], A = tube(g, J, W[0], W[1], lg(g, S[0] - 10, -150, S[0] + 14, -96, ...K.sleeve));
    const [x, y] = J[2], a = Math.atan2(y - A[7][1], x - A[7][0]);
    if (K.mail) for (let i = 1; i < 9; i++) for (const o of [-4.4, 0, 4.4]) disc(g, A[i][0] + o * .8, A[i][1] + (o ? 1.6 : 0), 1.5, 1.1, 'rgba(40,46,74,.4)');
    if (K.stripes) for (let i = 1; i < 9; i += 1) { const n = Math.atan2(A[i][1] - A[i - 1][1], A[i][0] - A[i - 1][0]) + 1.57, r = mix(W[0], W[1], i / 9) * .42; line(g, [[A[i][0] - Math.cos(n) * r, A[i][1] - Math.sin(n) * r], [A[i][0] + Math.cos(n) * r, A[i][1] + Math.sin(n) * r]], K.stripes, 2); }
    if (K.puff) { const [px, py] = [mix(S[0], A[3][0], .5), mix(S[1], A[3][1], .5) + 1], n = Math.atan2(A[3][1] - S[1], A[3][0] - S[0]); g.save(); g.translate(px, py); g.rotate(n); disc(g, 0, 0, 15, 13, LINE); disc(g, 0, 0, 13.8, 11.8, lg(g, 0, -12, 0, 12, ...K.puff)); if (K.slash) for (const o of [-6, 0, 6]) shape(g, `M-9,${o} Q0,${o * 1.7} 9,${o}`, null, 2.8, K.slash); g.restore(); }
    line(g, [A[4], [A[4][0] + 4, A[4][1] + 3]], 'rgba(20,20,56,.35)', 1.3);
    g.save(); g.translate(x, y); g.rotate(a);
    box(g, -4.4, -W[1] / 2 - 1.4, 6, W[1] + 2.8, 1.8, LINE); box(g, -3.6, -W[1] / 2 - .6, 4.4, W[1] + 1.2, 1.4, K.cuff);
    shape(g, 'M0,-5.4 C5,-7 11,-5.6 12.4,-1.6 C13,2.6 9.6,6 4.6,6 L0,5.2Z', lg(g, 0, -6, 4, 7, K.skin[0], K.skin[1]), 1.1); shape(g, 'M4,-5.8 Q8.4,-9.6 11,-7 Q9.4,-4.6 7,-4Z', K.skin[1], .9);
    shape(g, 'M8.4,-1 L12,-.6 M8,2 L11.4,2.4', null, .7, 'rgba(150,84,74,.7)');
    g.restore();
  };
  const front = prop === 'chart' || prop === 'hail', headAt = draw => { const y = -b * 1.4; g.save(); g.translate(0, y * 1.2 - 156); g.rotate(head - P.lean * .7); g.scale(1.1, 1.1); g.translate(0, 156); draw(); g.restore(); };
  if (!front) upper(() => { if (A0.kind === 'bow' && armed) heldArm(g, { ...A0, kind: 'arrow' }, P.lh[0] - 3, P.lh[1] + 7, -2.05); hand(-1, P.lh, P.lb); }); // öteki elinde oku
  upper(() => {
    const k = 1 + b * .012, y = -b * 1.4; // göğüs nefesle genişler
    g.save(); g.scale(k, 1);
    const d = `M-37,${-150 + y} C-45,-133 -33,-112 -27.5,-84 Q0,-79 27.5,-84 C33,-112 45,-133 37,${-150 + y} Q20,${-159 + y} 0,${-160 + y} Q-20,${-159 + y} -37,${-150 + y}Z`, torso = shape(g, d, lg(g, -38, -150, 36, -96, ...K.coat), 1.3);
    K.body(g, y); g.restore();
    if (K.strap) for (const [c, n] of [[LINE, 6.4], [K.strap, 4.4]]) shape(g, `M-35,${-150 + y} Q-20,${-161 + y} -12,${-160 + y} M35,${-150 + y} Q20,${-161 + y} 12,${-160 + y}`, null, n, c);
    if (K.behind) headAt(() => K.behind(g));
    shape(g, `M-10.4,-169 L10.4,-169 L13,${-154 + y} L0,${-145 + y} L-13,${-154 + y}Z`, lg(g, 0, -168, 0, -147, K.skin[2], K.skin[1]), .9);
    K.collar?.(g, y);
    headAt(() => heHead(g, K, F, t));
    if (A0.kind === 'pistol' && !armed) heldArm(g, A0, 15, -88, 1.05); // kemerinde
    if (front) { hand(-1, P.lh, P.lb); chart(g, P.lh[0] + (prop === 'hail' ? -4 : 17), P.lh[1] - 4, t); }
    if (armed) { const [px, py] = P.rh, up = Math.max(0, Math.min(1, (-104 - py) / 70)); heldArm(g, A0, px + (A0.kind === 'bow' ? 9 : A0.kind === 'pistol' ? 7 : 1), py + 4, REST[A0.kind] - up * (A0.kind === 'bow' ? .25 : A0.kind === 'pistol' ? .5 : .3) + Math.sin(t * 2.3) * .025 + head * .3); }
    hand(1, P.rh, P.rb); K.over?.(g, y);
  });
}

/* ---------- Kız ---------- */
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
function sheHead(g, K, f) {
  const o = f.look * 3.6, u = -f.up * 1.4, j = f.open * 2;
  const face = shape(g, `M-18.4,-170 C-19,-157.6 -13.6,-147 -6.4,${-141 + j} Q0,${-136.4 + j} 6.4,${-141 + j} C13.6,-147 19,-157.6 18.4,-170 C18,-190 -18,-190 -18.4,-170Z`, lg(g, -17, -178, 19, -146, ...K.skin), 1.1);
  g.save(); g.clip(face); shape(g, 'M10,-188 C21,-172 16,-152 3,-136 L24,-134 L24,-190Z', 'rgba(130,60,90,.15)', 0);
  for (const s of [-1, 1]) disc(g, s * 11 + o, -153.4 + u, 4.8, 3, `rgba(236,96,104,${.26 + f.blush * .26})`); g.restore();
  g.save(); g.translate(o, u);
  for (const s of [-1, 1]) {
    const x = s * 8.2, y = -161.4;
    eye(g, s, x, y, 5.6, 5.6, f, K.iris, 1.5);
    if (f.lid > .3 && f.joy < .3) for (const [k, l] of [[.72, 2.2], [1, 2.8]]) line(g, [[x + s * 5.6 * k, y - 2.8 * (1.5 - k) * f.lid], [x + s * (5.6 * k + l * .8), y - 2.8 * (1.5 - k) * f.lid - l * .8]], '#23121f', .8);
    const a = -170.8 - f.worry * 3 + f.fierce * 2.4 - (f.lid - 1) * 4, b = -170.4 + f.worry * 1.4 - (f.lid - 1) * 2;
    shape(g, `M${s * 3.4},${a} Q${s * 9.4},${-174.8 - f.worry * .4 - (f.lid - 1) * 4} ${s * 15},${b}`, null, 1.5, K.brow);
  }
  shape(g, `M${-1.6 + f.look},-153.6 Q${f.look * 1.4},-151.8 ${2 + f.look},-153.6`, null, 1.1, '#b06a54'); disc(g, .2 + f.look, -156, .9, 1.4, 'rgba(255,244,224,.6)');
  const c = f.smile * 2, y = -147.6, d = f.open * 6.4, w = 5.8 - f.open * (1 - Math.max(0, f.smile)) * 1.8;
  shape(g, `M${-w},${y - c} Q-2.2,${y - 1.7 + c * .3} 0,${y - .8 + c * .3} Q2.2,${y - 1.7 + c * .3} ${w},${y - c} Q${w * .6},${y + 3.4 + c * .5 + d} 0,${y + 3.6 + c * .5 + d} Q${-w * .6},${y + 3.4 + c * .5 + d} ${-w},${y - c}Z`, K.lip, .6, '#94364e');
  if (f.open > .1) { const m = shape(g, `M${-w * .8},${y - c * .7 + .4} Q0,${y + .9 + c * .3} ${w * .8},${y - c * .7 + .4} Q${w * .5},${y + 1.6 + c * .4 + d} 0,${y + 1.8 + c * .4 + d} Q${-w * .5},${y + 1.6 + c * .4 + d} ${-w * .8},${y - c * .7 + .4}Z`, '#5e1c30', 0); g.save(); g.clip(m); g.fillStyle = '#fffaf0'; g.fillRect(-w, y - c - 1, w * 2, 2.6 + c * .6); disc(g, 0, y + 2 + d, 2.6, 1.6, '#e07880'); g.restore(); }
  else shape(g, `M${-w - .3},${y - c} Q0,${y + 1.4 + c * .7} ${w + .3},${y - c}`, null, .9, '#8c2f48');
  g.restore();
}

function sheCel(g, { t = 0, pose = PI.calm, face = CALM, flow = 0, head = 0, run = 0, ph = 0, who = SHE() }) {
  const K = who, b = Math.sin(t * 2.6 + 1), y = -b * 1.1, f = flow, a = Math.abs(f), w = k => Math.sin(t * 4.6 - k) * (1.4 + a * 4.5), P = pose;
  const F = { ...face, lid: Math.max(.06, face.lid * (face.open > .5 ? 1 : blinkAt(t, 3.3))) }, hs = 30 * f, sk = 32 * f + w(1), up = 10 * a, H = K.hair;
  g.save(); g.translate(0, -92); g.rotate(P.lean); g.translate(0, 92);
  const headAt = draw => { g.save(); g.translate(0, y * 1.2 - 138); g.rotate(head); g.scale(1.06, 1.06); g.translate(0, 138); draw(); g.restore(); };
  // Arkadaki saç ya da örtü: uçlar rüzgârla gecikmeli savrulur. n: örtü daha uzun ve geniş
  const fall = (c, n, wide) => shape(g, `M0,${-195 - wide} C${-31 - wide},${-196 - wide} ${-33 - wide},-170 ${-31 - wide * .6},-152 C${-32 - wide + hs * .3},-138 ${-36 - wide + hs * .8 + w(.6)},${-122 + n * .6 - up * .4} ${-30 - wide + hs * 1.2 + w(1.2)},${-106 + n - up} Q${-18 + hs},${-108 + n - up * .6} ${-9 + hs * .5},${-122 + n} L${9 + hs * .5},${-122 + n} Q${20 + hs},${-106 + n - up * .6} ${32 + wide + hs * 1.3 + w(1.5)},${-108 + n - up} C${38 + wide + hs * .8 + w(.8)},${-124 + n * .6 - up * .4} ${32 + wide + hs * .3},-138 ${31 + wide * .6},-152 C${33 + wide},-170 ${31 + wide},${-196 - wide} 0,${-195 - wide}Z`, lg(g, -32, -190, 30, -110 + n, ...c), 1.2);
  headAt(() => {
    if (K.back === 'veil') { fall(K.veil, 34, 3); for (const s of [-1, 1]) shape(g, `M${s * 24},-178 C${s * 31},-150 ${s * 30 + hs * .6},-120 ${s * 27 + hs * 1.1 + w(1)},${-82 - up}`, null, 1.6, 'rgba(120,90,130,.3)'); }
    if (K.back === 'mantilla') { shape(g, `M0,-219 C-26,-219 -36,-180 -35,-150 C${-38 + hs * .5},-120 ${-42 + hs + w(1)},-100 ${-36 + hs * 1.2 + w(1.2)},${-72 - up} Q${hs},${-84 - up * .5} ${36 + hs * 1.2 + w(1.5)},${-74 - up} C${42 + hs + w(.8)},-100 ${38 + hs * .5},-120 35,-150 C36,-180 26,-219 0,-219Z`, lg(g, -34, -200, 34, -80, ...K.veil), 1.2); const e = row(15, (i, p) => [mix(-35, 35, p) + hs * 1.2 + w(1.3), -76 - up - Math.sin(p * 3.14) * 5 + (i % 2 ? 2.4 : 0)]); beads(g, e, 2.6, 'rgba(24,14,30,.9)'); for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1; disc(g, s * (27 + rnd(i) * 6) + hs * rnd(i) * .8, -160 + i * 4.4, 1.1, 1.1, 'rgba(214,190,220,.45)'); } }
    if (K.back === 'long') fall(H, 8, 0);
    if (K.back === 'curls') { fall(H, -20, 0); K.behindHat?.(g); }
    if (K.updo) shape(g, 'M0,-196 C-28,-197 -31,-172 -27,-154 Q-20,-140 0,-138 Q20,-140 27,-154 C31,-172 28,-197 0,-196Z', lg(g, -28, -190, 28, -145, ...H), 1.2);
    if (K.back === 'none' && !K.updo) shape(g, 'M0,-196 C-27,-197 -29,-172 -26,-154 Q0,-142 26,-154 C29,-172 27,-197 0,-196Z', lg(g, -28, -190, 28, -145, ...H), 1.2);
  });
  // Etek: P(u, v) kumaşın üstündeki nokta, süsler de buna göre savrulur
  const Pt = (u, v) => { const e = v * v * .35 + v * .65; return [u * mix(K.high ? 16 : 14.5, K.W, Math.sin(e * 1.45) * .98 + .02 * e) + sk * Math.pow(v, 1.35), mix(-94, K.hem - up * (.5 + u * .2) + Math.sin(u * 7 + t * 2.2) * 1.4 + (1 - u * u) * 3.4, v)]; };
  const edge = [...row(9, (i, p) => Pt(-1, p)), ...row(13, (i, p) => Pt(-1 + 2 * p, 1)), ...row(9, (i, p) => Pt(1, 1 - p))], cloth = `M${edge.join('L')}Z`;
  for (const s of [-1, 1]) {
    const q = P.feet, c = Math.cos(ph + (s > 0 ? 3.1416 : 0)), k = [s * 9 + q * (w(2 + s) * 1.6 + 6 * f) + run * c * 17, -8 + q * (3 + s * 3) - run * Math.max(0, Math.sin(ph + (s > 0 ? 3.1416 : 0))) * 12];
    if (K.salvar) tube(g, [[s * 7, -46], [s * 9 + q * 3, -28], [k[0], k[1] - 3]], 19, 11, lg(g, -14, 0, 16, 0, ...K.salvar)); else tube(g, [[s * 7, -46], [s * 7.6 + q * 3, -28], k], 9, 6.8, K.stock || lg(g, -10, 0, 12, 0, K.skin[0], K.skin[2]), 1.8);
    g.save(); g.translate(...k); g.rotate(q * (.5 + s * .1)); if (K.klomp) { g.scale(s * .62, .72); g.translate(-3, 2); klomp(g); } else shape(g, 'M-6,-1 Q0,-5 6,-1 L9.4,8 L-7,8Z', lg(g, 0, -4, 0, 8, ...K.bodice.slice(0, 2)), 1.1); g.restore();
  }
  const S0 = shape(g, cloth, g3(g, -K.W, K.W, K.skirt), 0);
  g.save(); g.clip(S0);
  for (const u of [-.72, -.4, -.12, .2, .5, .78]) shape(g, `M${Pt(u * .8, .04)} Q${Pt(u * .95, .5)} ${Pt(u, 1)}`, null, 2.6, u < 0 ? 'rgba(255,255,255,.2)' : 'rgba(30,14,60,.2)');
  K.deco(g, Pt); g.restore(); shape(g, cloth, null, 1.3);
  const hand = (s, T, bend) => {
    const S = [s * 18, -126 + y], J = ik(S, T, 25, 24, bend), A = tube(g, J, K.salvar ? 14 : 13.5, 10, lg(g, S[0] - 8, 0, S[0] + 10, 0, ...K.sleeve)), [x, yy] = J[2], n = Math.atan2(yy - A[7][1], x - A[7][0]);
    if (K.wide) { // dirsekten sarkan geniş kol ağzı
      const [e, m] = [A[4], A[8]], d = 24 + w(s) * .6; shape(g, `M${e[0]},${e[1] - 4} L${m[0]},${m[1] - 5} L${m[0] + 1 - f * 6},${m[1] + 5} Q${mix(e[0], m[0], .6) + sk * .25},${Math.max(e[1], m[1]) + d + 4} ${mix(e[0], m[0], .2) + sk * .2},${Math.max(e[1], m[1]) + d * .7} Q${e[0] - s * 2},${e[1] + 10} ${e[0]},${e[1] - 4}Z`, K.wide[0], 1.1); shape(g, `M${m[0] + 1 - f * 6},${m[1] + 5} Q${mix(e[0], m[0], .6) + sk * .25},${Math.max(e[1], m[1]) + d + 3} ${mix(e[0], m[0], .2) + sk * .2},${Math.max(e[1], m[1]) + d * .7}`, null, 2.4, K.wide[1]);
    }
    if (K.puff) { const [px, py] = A[1]; disc(g, px, py, 10.6, 10, LINE); disc(g, px, py, 9.6, 9, lg(g, 0, py - 9, 0, py + 9, ...K.puff)); if (K.slash) for (const o of [-4, 0, 4]) shape(g, `M${px + o},${py - 7} Q${px + o * 1.6},${py} ${px + o},${py + 7}`, null, 1.9, K.slash); else shape(g, `M${px - 4},${py + 7} q1,-6 -1,-10 M${px + 3},${py + 7} q-1,-6 2,-10`, null, .9, 'rgba(90,90,140,.45)'); }
    if (K.frill) { const [m, h] = [A[5], A[8]]; for (let i = 0; i < 4; i++) { const p = i / 3; disc(g, mix(m[0], h[0], p) , mix(m[1], h[1], p) + 3, 6.4 + p, 6 + p, LINE); disc(g, mix(m[0], h[0], p), mix(m[1], h[1], p) + 3, 5.4 + p, 5 + p, i % 2 ? '#2a1a28' : '#e23a50'); } }
    line(g, [A[4], [A[4][0] + 3, A[4][1] + 3]], 'rgba(60,40,90,.35)', 1.1);
    g.save(); g.translate(x, yy); g.rotate(n);
    if (K.cuff === 'fur') furBand(g, [[-2, -5], [-2, 0], [-2, 5]], 3, K.fur); else if (K.cuff) { box(g, -4, -6.4, 4.8, 12.8, 1.4, LINE); box(g, -3.3, -5.7, 3.4, 11.4, 1.1, K.cuff); }
    shape(g, 'M-1,-4 C3,-5.4 8.6,-4.2 10,-1.2 C10.4,1.8 7.6,4.4 3.6,4.2 L-1,3.8Z', lg(g, 0, -5, 3, 5, K.skin[0], K.skin[1]), .9); if (P === PI.wave && s > 0) for (let i = -1; i < 2; i++) { line(g, [[7, i * 2.6], [14, i * 4.4]], LINE, 4); line(g, [[7, i * 2.6], [14, i * 4.4]], K.skin[0], 2.7); } shape(g, 'M2.6,-4.2 Q6,-7.4 8.4,-5.2 Q7,-3.4 5.2,-3Z', K.skin[1], .8); g.restore();
  };
  const up1 = P.lh[1] < -135, up2 = P.rh[1] < -135; // kalkan kol gövdenin arkasında kalır
  if (up1) hand(-1, P.lh, P.b); if (up2) hand(1, P.rh, P.c);
  shape(g, `M-5.6,-148 L5.6,-148 L8,${-127 + y} L-8,${-127 + y}Z`, lg(g, 0, -146, 0, -128, K.skin[2], K.skin[1]), .9);
  shape(g, `M-21,${-131 + y} Q-12,${-137 + y} -7,${-137 + y} Q0,${-131 + y} 7,${-137 + y} Q12,${-137 + y} 21,${-131 + y} C20,-112 14.6,-104 15,-91 Q0,-85 -15,-91 C-14.6,-104 -20,-112 -21,${-131 + y}Z`, lg(g, -17, 0, 17, 0, ...K.bodice), 1.2);
  K.body(g, y);
  K.neck?.(g, y);
  if (!up1) hand(-1, P.lh, P.b); if (!up2) hand(1, P.rh, P.c);
  headAt(() => {
    K.wimple?.(g, y);
    sheHead(g, K, F);
    const long = K.back === 'long' && !K.braids, e = long ? -114 : K.back === 'curls' || K.curls ? -140 : -156, m = long ? 1 : .3; // yüzü çerçeveleyen tutamlar
    if (!K.wimple) {
      shape(g, `M7,-191 C-10,-196 -27,-185 -26,-168 C-26,-160 ${-28 + hs * .4 * m},${e + 12} ${-26 + hs * m + w(.9) * m},${e - up * .7 * m} Q${-20 + hs * .8 * m},${e - 3} -18.8,${e - 8} C-18.4,-160 -19,-158 -18,-163 C-15,-173 -3,-179 7,-191Z`, lg(g, -28, -190, 0, e, ...H), 1.1);
      shape(g, `M5,-192 C20,-193 27,-182 26,-168 C26,-160 ${28 + hs * .4 * m},${e + 12} ${26 + hs * m + w(1.2) * m},${e - up * .7 * m} Q${21 + hs * .8 * m},${e - 3} 18.8,${e - 8} C18.4,-160 19.4,-158 18.6,-163 C16.6,-173 11,-181 5,-192Z`, lg(g, 4, -190, 30, e, H[0], H[1], H[2]), 1.1);
      shape(g, 'M-2,-187 C-14,-183 -21,-173 -22,-161 M-8,-184 C-16,-179 -19,-170 -20,-163 M12,-187 C19,-180 22,-170 22,-160', null, 1.3, 'rgba(255,236,206,.34)');
    } else shape(g, 'M0,-187 Q-14,-184 -18,-170 M0,-187 Q14,-184 18,-170', null, 3.4, H[1]);
    if (K.back === 'curls' || K.curls) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (24 + Math.sin(i * 1.6) * 1.6) + hs * i * .14 + w(i) * .3, q = -160 + i * 7.4; disc(g, x, q, 5.6 - i * .5, 5 - i * .3, LINE); disc(g, x, q, 4.6 - i * .5, 4 - i * .3, H[1]); shape(g, `M${x - 3},${q - .6} q3,-3 6,0`, null, 1.1, H[0]); }
    if (K.braids) for (const s of [-1, 1]) { const n = 10; for (let i = 0; i < n; i++) { const p = i / n, x = s * (23 - Math.sin(p * 2.6) * 4) + hs * p * p * 1.1 + w(p * 2 + s) * p, q = -158 + i * 6.6; disc(g, x, q, 6 - p * 1.6, 5, LINE); } for (let i = 0; i < n; i++) { const p = i / n, x = s * (23 - Math.sin(p * 2.6) * 4) + hs * p * p * 1.1 + w(p * 2 + s) * p, q = -158 + i * 6.6; disc(g, x, q, 5 - p * 1.6, 4.1, lg(g, x - 5, 0, x + 5, 0, H[0], H[1])); shape(g, `M${x - 3.4},${q - 2} q3.4,4.6 6.8,0`, null, 1, H[2]); if (i === n - 1) { box(g, x - 4, q + 2, 8, 4, 1, K.braids); shape(g, `M${x - 2.6},${q + 6} q2.6,8 5.2,0Z`, H[1], .9); } } }
    K.hat(g, t);
  });
  g.restore();
}
/* Oyunun kahramanları: her dilin kendi âşık çifti. Çizimin iskeleti cast.js'te, burada yüz, saç, başlık ve dönem kıyafeti var.
   Ölçüler cast.js ile aynı: ayaklar (0,0)'da, boy yaklaşık 200 birim. */
const GOLD = '#f2c14e', IVORY = '#fff6e2', LACE = '#fffdf6';
const g3 = (g, x0, x1, c) => lg(g, x0, 0, x1, 0, ...c);
const beads = (g, pts, r, c, ink = 0) => { for (const [x, y] of pts) { if (ink) disc(g, x, y, r + ink, r + ink, LINE); disc(g, x, y, r, r, c); } };
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i, n > 1 ? i / (n - 1) : 0));
const plume = (g, x, y, a, len, c, c2) => { // şapka tüyü
  g.save(); g.translate(x, y); g.rotate(a);
  shape(g, `M0,0 C${len * .2},-9 ${len * .7},-13 ${len},-3 C${len * .8},4 ${len * .3},6 0,0Z`, lg(g, 0, -8, 0, 5, c, c2), 1);
  shape(g, `M0,0 Q${len * .5},-6 ${len * .9},-3 M${len * .3},-3 l5,-4 M${len * .5},-4 l5,-4 M${len * .5},-4 l6,3`, null, .8, 'rgba(255,255,255,.5)'); g.restore();
};
const hairTop = (g, c, q) => shape(g, `M-20.6,-180 C-25.4,-198 -20,-214 -4,-217 C${4 + q},${-223 + q} 22,-216 24,-203 C25.4,-194 22.6,-186 20.6,-180 C19.8,-187 18.6,-192 15.4,-196 C8,-193.6 -4,-195.4 -11.6,-201 C-15.6,-196 -18.6,-190 -20.6,-180Z`, lg(g, -16, -216, 18, -186, ...c), 1.2);
const hairParted = (g, c, end = -152) => { for (const s of [-1, 1]) shape(g, `M${-s},-216 C${s * 15},-219 ${s * 26},-207 ${s * 25},-187 C${s * 25.4},-174 ${s * 29},-164 ${s * 26},${end} Q${s * 21},${end + 1} ${s * 19.6},${end - 8} C${s * 20.6},-178 ${s * 18},-193 ${-s},-203Z`, lg(g, -20, -216, 22, end, ...c), 1.1); };
const hairBack = (g, c, end) => shape(g, `M0,-214 C-30,-214 -30,-180 -29,${end - 8} Q-16,${end + 5} 0,${end} Q16,${end + 5} 29,${end - 8} C30,-180 30,-214 0,-214Z`, lg(g, -28, -200, 28, end, ...c), 1.2);
const crown = (g, y, w, c, gem) => {
  shape(g, `M${-w},${y} L${-w - 2},${y - 13} L${-w * .55},${y - 6} L${-w * .3},${y - 16} L0,${y - 7} L${w * .3},${y - 16} L${w * .55},${y - 6} L${w + 2},${y - 13} L${w},${y} Q0,${y + 5} ${-w},${y}Z`, lg(g, -w, 0, w, 0, '#ffe79a', GOLD, c), 1.1);
  beads(g, [[-w - 2, y - 14], [-w * .3, y - 17], [w * .3, y - 17], [w + 2, y - 14]], 1.7, '#fff6d8', .7); beads(g, [[0, y - 1.6]], 2, gem, .7); beads(g, [[-w * .55, y - 2], [w * .55, y - 2]], 1.4, '#4aa3c8', .5);
};
// Pelerinin ya da eteğin üstündeki tekrar eden süs
const fleur = (g, x, y, s, c) => { shape(g, `M${x},${y - 5 * s} q${2.4 * s},${3 * s} 0,${7 * s} q${-2.4 * s},${-4 * s} 0,${-7 * s}Z M${x - s},${y + 2 * s} q${-4.4 * s},${-.4 * s} ${-3.4 * s},${-4 * s} q${.6 * s},${-1.6 * s} ${2 * s},${-.4 * s} q${-1 * s},${2 * s} ${1.4 * s},${4.4 * s}Z M${x + s},${y + 2 * s} q${4.4 * s},${-.4 * s} ${3.4 * s},${-4 * s} q${-.6 * s},${-1.6 * s} ${-2 * s},${-.4 * s} q${s},${2 * s} ${-1.4 * s},${4.4 * s}Z`, c, 0); line(g, [[x - 2 * s, y + 2.4 * s], [x + 2 * s, y + 2.4 * s]], c, .9 * s); line(g, [[x, y + 2 * s], [x, y + 5 * s]], c, 1.1 * s); };

/* he: skin, hair, brow, iris; cape [açık, orta, koyu]; legs(s) bacak rengi, lw bacak kalınlığı; coat gövde, sleeve kol; robe uzun etek
   she: hair, back saçın boyu; skirt etek, bodice gövde, sleeve kol; P(u, v) eteğin üstünde bir nokta: u -1..1 soldan sağa, v 0..1 belden yere */
const COUPLES = {
  tr: {
    he: { arm: { kind: 'bow', wood: ['#c07a3e'], gold: GOLD }, skin: ['#f4c798', '#dda476', '#a86c4e'], hair: ['#4a3a40', '#1e1418', '#0f0a0e'], brow: '#140d12', iris: '#5a3420', stubble: 1, stache: 'pala', stacheCol: '#1c1216',
      cape: ['#a8794e', '#75492f', '#40263a'], lw: [34, 25], baggy: 1, legs: () => ['#5573b8', '#2f4a8c', '#1d2c5c'], boot: ['#a8623a', '#6b3422'], shaft: 1,
      coat: ['#fffaf0', '#f3e6cc', '#cbb594'], sleeve: ['#fffdf4', '#f1e4cb', '#bfa98c'], sw: [21, 17], cuff: '#c8344a', strap: '#8a5a38',
      body(g, y) {
        shape(g, `M-4,${-157 + y} L0,-134 L4,${-157 + y}Z`, this.skin[1], .8);
        for (const s of [-1, 1]) { // işlemeli cepken
          shape(g, `M${s * 9},${-160 + y} L${s * 40},${-152 + y} C${s * 44},-134 ${s * 34},-112 ${s * 29},-95 L${s * 13},-97 C${s * 17},-118 ${s * 15},-140 ${s * 9},${-160 + y}Z`, lg(g, s * 8, -158, s * 34, -100, '#d8405a', '#a3203f', '#5e1236'), 1.1);
          shape(g, `M${s * 12},${-157 + y} C${s * 18},-138 ${s * 19},-118 ${s * 16},-99 L${s * 28},-98`, null, 2, GOLD);
          shape(g, `M${s * 25},-142 q${s * 7},3 ${s * 3},9 q${s * -6},2 ${s * -5},-4 q${s * 2},-4 ${s * 5},-1 M${s * 24},-122 q${s * 5},3 ${s * 1},7 q${s * -4},1 ${s * -3},-3`, null, 1.3, '#ffd977');
        }
        shape(g, 'M-29,-101 Q0,-96 29,-101 L27,-79 Q0,-73 -27,-79Z', '#e8b23c', 1.2); // kuşak
        for (const [k, c] of [[0, '#c8344a'], [6.5, '#2f8a6a'], [13, '#c8344a']]) shape(g, `M-28,${-97.6 + k} Q0,${-92.6 + k} 28,${-97.6 + k}`, null, 2.6, c);
        shape(g, 'M14,-80 l7,20 l-9,2 l-4,-21Z', '#e8b23c', 1); line(g, [[12, -65], [19, -67]], '#c8344a', 2.4); for (let i = 0; i < 4; i++) line(g, [[12.6 + i * 2.6, -58.6 - i * .5], [13 + i * 2.7, -54 - i * .5]], '#c8344a', 1);
      },
      top(g, q) { hairTop(g, this.hair, q); },
      hat(g, t) { // fes ve üstüne sarılı poşu
        shape(g, 'M-17,-205 C-18,-228 -10,-235 1,-235 C12,-235 19,-227 18,-205Z', lg(g, -17, 0, 18, 0, '#e0485a', '#b0263c', '#6e1430'), 1.2);
        shape(g, `M4,-235 Q17,-238 21,-226 q${Math.sin(t * 3)},7 1,13`, null, 1.6, '#23121f'); line(g, [[22, -213], [22.6, -206]], '#23121f', 3);
        shape(g, 'M-26.5,-198 C-30,-213 -15,-219 0,-218 C15,-219 30,-213 27,-198 C17,-206 -17,-206 -26.5,-198Z', lg(g, 0, -218, 0, -198, '#fffdf2', '#eadcc0', '#b9a488'), 1.2);
        shape(g, 'M-25,-206 Q-8,-217 12,-217 M-20,-203 Q2,-214 24,-210 M-8,-204.6 Q10,-210 26,-203', null, 1.2, 'rgba(130,96,90,.55)'); beads(g, row(7, i => [-21 + i * 7, -207 - Math.sin(i / 6 * 3.14) * 4]), 1.2, '#c8344a');
        shape(g, 'M25,-203 q9,3 7,14 q-6,-3 -10,-10Z', '#eadcc0', 1); line(g, [[27, -196], [31, -191]], '#c8344a', 1.4);
      } },
    she: { skin: ['#fbd8b2', '#ecba90', '#c0805f'], hair: ['#5e4048', '#2a1820', '#140b12'], brow: '#23141a', iris: '#6a3c20', lip: '#cf4458', back: 'veil', veil: ['#ffffff', '#f6ead6', '#cdb7b8'], hem: -20, W: 40,
      skirt: ['#c23a62', '#8a1b45', '#4c0f36'], bodice: ['#c23a62', '#94204a', '#5a1238'], sleeve: ['#c23a62', '#94204a', '#5a1238'], wide: ['#f2c14e', '#fff3d6'], cuff: GOLD, salvar: ['#ffe7b8', '#d8a860'],
      deco(g, P) { // bindallı: üç etek, altın sırma dallar
        shape(g, `M${P(-.2, 0)} Q${P(-.3, .5)} ${P(-.42, 1)} L${P(.42, 1)} Q${P(.3, .5)} ${P(.2, 0)}Z`, lg(g, 0, -90, 0, -20, '#fff2cf', '#f0cf8e'), .9);
        for (const u of [-.24, -.08, .08, .24]) shape(g, `M${P(u * .7, .1)} Q${P(u, .5)} ${P(u * 1.3, .97)}`, null, 1.8, '#d8544e');
        for (const s of [-1, 1]) { shape(g, `M${P(s * .2, 0)} Q${P(s * .3, .5)} ${P(s * .42, 1)}`, null, 2.4, GOLD); shape(g, `M${P(s * .55, .2)} Q${P(s * .8, .5)} ${P(s * .62, .9)}`, null, 1.3, GOLD); beads(g, [[.62, .34], [.76, .46], [.62, .56], [.8, .66], [.62, .76], [.82, .84]].map(([u, v]) => P(s * u, v)), 1.9, '#ffd977'); }
        shape(g, `M${row(13, (i, p) => P(p * 2 - 1, .95)).join('L')}`, null, 2.6, GOLD);
      },
      body(g, y) {
        shape(g, `M-8,${-134 + y} L0,${-113 + y} L8,${-134 + y}Z`, '#fff6e2', .9);
        for (const s of [-1, 1]) { shape(g, `M${s * 9},${-133 + y} L${s * 1},${-111 + y} L${s * 1},-94`, null, 2, GOLD); shape(g, `M${s * 14},-120 q${s * -5},6 ${s * -1},11 q${s * 3},4 ${s * -2},8`, null, 1.2, '#ffd977'); }
        beads(g, row(7, (i, p) => [-9 + p * 18, -129 + y + Math.sin(p * 3.14) * 9]), 2.3, '#ffd24a', .7);
        shape(g, 'M-15,-97 Q0,-92 15,-97 L15,-89 Q0,-84 -15,-89Z', GOLD, 1); disc(g, 0, -90.6, 5, 5, LINE); disc(g, 0, -90.6, 4, 4, '#ffe79a'); disc(g, 0, -90.6, 1.9, 1.9, '#c8344a');
      },
      hat(g) { shape(g, 'M-15,-184 C-16,-200 -11,-206 0,-206 C11,-206 16,-200 15,-184 Q0,-191 -15,-184Z', lg(g, -15, 0, 15, 0, '#e0485a', '#a3203f'), 1.1); shape(g, 'M-15,-188 Q0,-195 15,-188', null, 2, GOLD); beads(g, row(9, (i, p) => [-16.4 + p * 32.8, -181.4 - Math.sin(p * 3.14) * 5.4]), 2.2, '#ffd24a', .6); beads(g, [[0, -199]], 2.2, '#ffd24a', .6); } },
  },
  en: {
    he: { arm: { kind: 'gun', wood: ['#b0703e', '#7e4628', '#4c2820'], gold: '#d8a84a' }, skin: ['#e9b98c', '#cc9268', '#94604a'], hair: ['#4c4048', '#1f171d', '#0e0a0e'], brow: '#130d12', iris: '#4a3a30', stubble: .6, whiskers: 1,
      cape: ['#5e6472', '#383d4c', '#1f2032'], lw: [19, 13.5], legs: () => ['#e2d2ae', '#bca67e', '#857054'], boot: ['#4a3630', '#231820'], shaft: 1.35, bootTop: '#a87246',
      coat: ['#5c5148', '#3a302f', '#1e181f'], sleeve: ['#645850', '#3e3432', '#201a21'], cuff: '#fff6e2', strap: '#2a2836',
      body(g, y) {
        shape(g, `M-14,${-158 + y} L14,${-158 + y} C16,-134 13,-108 11,-83 L0,-76 L-11,-83 C-13,-108 -16,-134 -14,${-158 + y}Z`, lg(g, -13, 0, 13, 0, '#9a6a4a', '#7a4632', '#4e2a2c'), .9); for (const s of [-1, 1]) beads(g, row(4, i => [s * 4.6, -130 + i * 11]), 1.4, GOLD, .5);
        for (const s of [-1, 1]) { shape(g, `M${s * 12},${-159 + y} L${s * 30},${-150 + y} L${s * 27},${-134 + y} L${s * 20},${-131 + y} L${s * 12},-92 C${s * 14},-120 ${s * 15},-140 ${s * 12},${-159 + y}Z`, lg(g, s * 8, -158, s * 28, -110, '#786a5e', '#453a3a'), 1); }
      },
      collar(g, y) { shape(g, `M-12,${-164 + y} Q0,${-158 + y} 12,${-164 + y} L13,${-152 + y} Q0,${-145 + y} -13,${-152 + y}Z`, LACE, 1); shape(g, `M-2,${-151 + y} C-9,-146 -9,-138 -6,-132 L0,-137 L6,-131 C9,-139 8,-146 2,${-151 + y}Z`, lg(g, 0, -150, 0, -132, LACE, '#d8d0dc'), 1); shape(g, `M-11,${-157 + y} Q0,${-150 + y} 11,${-157 + y}`, null, .9, 'rgba(110,96,130,.5)'); },
      behind(g) { hairBack(g, this.hair, -160); },
      top(g, q) { // kırlarda rüzgârın dağıttığı saç
        shape(g, `M-22,-172 C-30,-184 -29,-204 -20,-210 L-24,-217 L-13,-216 C-9,-224 ${2 + q},-227 7,-222 L16,-225 L16,-217 C26,-214 30,-200 26,-190 L29,-184 L23,-172 C22,-182 21,-190 17,-197 L12,-190 L7,-199 L1,-189 L-5,-200 L-11,-190 L-14,-199 C-18,-192 -21,-184 -22,-172Z`, lg(g, -18, -218, 20, -184, ...this.hair), 1.2);
        shape(g, 'M-15,-206 q6,-8 16,-8 M-4,-210 q10,-7 19,0 M10,-206 q7,0 11,7', null, 1.1, 'rgba(210,190,200,.3)');
      } },
    she: { skin: ['#ffe3c8', '#f3c9a6', '#cc9478'], hair: ['#a8704a', '#69402c', '#3c2224'], brow: '#5a3626', iris: '#5a7a4a', lip: '#d8606c', back: 'curls', hem: -13, W: 41,
      skirt: ['#dceaf6', '#a9c4e0', '#6f86b4'], bodice: ['#dceaf6', '#b4cce6', '#7f97c0'], sleeve: ['#ffe9d2', '#f3c9a6', '#cc9478'], puff: ['#e6f0fa', '#a9c4e0'], cuff: 0, high: 1,
      deco(g, P) { for (let i = 0; i < 26; i++) { const p = P(rnd(i + 5) * 1.8 - .9, .1 + rnd(i + 31) * .7); beads(g, [p], 1.2, i % 3 ? '#fffdf6' : '#e8788a'); } for (const v of [.86, .93]) shape(g, `M${row(13, (i, p) => P(p * 2 - 1, v)).join('L')}`, null, 1.6, '#fffdf6'); },
      body(g, y) {
        shape(g, `M-12,${-132 + y} Q0,-114 12,${-132 + y} L6,${-137 + y} L-6,${-137 + y}Z`, this.skin[0], 0);
        for (const s of [-1, 1]) shape(g, `M${s * 7},${-137 + y} L${s * 20},${-130 + y} C${s * 19},-120 ${s * 10},-114 ${s * 1},-111 C${s * 7},-120 ${s * 9},-128 ${s * 7},${-137 + y}Z`, lg(g, 0, -136, 0, -112, LACE, '#e2d8e4'), .9); // dantel yaka
        shape(g, 'M-17,-112 Q0,-107 17,-112 L16,-105 Q0,-100 -16,-105Z', '#c8485e', 1); shape(g, 'M-5,-104 l-5,24 l5,-2 l3,-21 M-2,-104 l4,27 l4,-3 l-4,-24', '#c8485e', .8);
      },
      behindHat(g) { shape(g, 'M-31,-160 C-37,-190 -24,-212 0,-212 C24,-212 37,-190 31,-160 C26,-176 16,-184 0,-184 C-16,-184 -26,-176 -31,-160Z', lg(g, 0, -212, 0, -165, '#ffeab0', '#e6bd6e', '#b5834a'), 1.2); shape(g, 'M-33,-172 C-32,-194 -20,-205 0,-205 C20,-205 32,-194 33,-172', null, 1, 'rgba(140,90,50,.5)'); },
      hat(g) { shape(g, 'M-25,-178 C-20,-194 -10,-199 0,-199 C10,-199 20,-194 25,-178', null, 4.6, LINE); shape(g, 'M-25,-178 C-20,-194 -10,-199 0,-199 C10,-199 20,-194 25,-178', null, 3.2, '#c8485e'); for (const [x, y, c] of [[17, -194, '#f08a9a'], [23, -188, '#fff0d0'], [11, -198, '#fff0d0']]) { disc(g, x, y, 4, 3.8, LINE); disc(g, x, y, 3.3, 3.1, c); disc(g, x, y, 1.1, 1.1, '#e0a030'); } } },
  },
  de: {
    he: { arm: { kind: 'sword', len: 86, w: 4.6, guard: 15, grip: '#8a2c3c', gold: GOLD, sheath: '#7a2438', gem: '#c8344a' }, skin: ['#ffe0c0', '#efbf98', '#bd8264'], hair: ['#ffe39a', '#dba850', '#9a6a34'], brow: '#8a5c2c', iris: '#3f78b0',
      cape: ['#e05a5a', '#a82c40', '#571a3c'], lw: [18, 13], legs: () => ['#7f8aa0', '#565f78', '#343a56'], boot: ['#8a5a3a', '#4e2c22'], shaft: .8,
      coat: ['#4f7ac8', '#2d4f9c', '#1b2c66'], sleeve: ['#c6ccd8', '#8f98ac', '#555c78'], mail: 1, cuff: '#8a5a3a', strap: '#a82c40',
      robe: { k: .42, c: ['#4f7ac8', '#2d4f9c', '#1b2c66'], trim: GOLD, slit: 1 },
      body(g, y) { // göğsünde altın arp
        shape(g, `M-13,${-160 + y} Q0,-136 13,${-160 + y}`, null, 3.6, GOLD);
        shape(g, 'M-9,-108 L-9,-134 Q-3,-139 1,-132 Q6,-128 11,-133 Q10,-116 -6,-107Z', null, 3.8, LINE); shape(g, 'M-9,-108 L-9,-134 Q-3,-139 1,-132 Q6,-128 11,-133 Q10,-116 -6,-107Z', null, 2.5, GOLD); for (const [x, a, b] of [[-5, -132, -111], [-1, -129, -113.6], [3, -127, -117.4], [7, -128, -122]]) line(g, [[x, a], [x, b]], '#ffe79a', .8);
        box(g, -28, -93, 56, 7.6, 2, LINE); box(g, -27, -92, 54, 5.6, 1.5, '#7a4630'); beads(g, row(7, i => [-21 + i * 7, -89.2]), 1.3, GOLD); box(g, -5, -94, 10, 9.6, 2, GOLD);
      },
      collar(g, y) { shape(g, `M-14,${-162 + y} Q0,${-154 + y} 14,${-162 + y} L18,${-152 + y} Q0,${-142 + y} -18,${-152 + y}Z`, lg(g, -16, 0, 16, 0, '#d8dde6', '#98a0b4'), 1); },
      behind(g) { hairBack(g, this.hair, -146); }, top(g) { hairParted(g, this.hair); shape(g, 'M-5,-211 C-16,-208 -21,-196 -22,-178 M5,-211 C16,-208 21,-196 22,-178', null, 1.1, 'rgba(255,250,220,.6)'); },
      hat(g) { shape(g, 'M-23.6,-198 Q0,-207 23.6,-198', null, 5.4, LINE); shape(g, 'M-23.6,-198 Q0,-207 23.6,-198', null, 3.8, GOLD); beads(g, [[0, -202.6]], 2.6, '#c8344a', .8); } },
    she: { skin: ['#ffe6cc', '#f5ccac', '#cf987c'], hair: ['#ffe9a8', '#e6b85c', '#a87438'], brow: '#9a6a34', iris: '#3f8a78', lip: '#d8606c', back: 'long', braids: '#c8344a', hem: -10, W: 38,
      skirt: ['#5fc0a4', '#2b8a76', '#175250'], bodice: ['#5fc0a4', '#2f9480', '#1a5c58'], sleeve: ['#fff6e2', '#ecdcc0', '#bda68e'], wide: ['#2f9480', '#fff3d6'], cuff: GOLD,
      deco(g, P) { shape(g, `M${P(-.16, 0)} Q${P(-.2, .5)} ${P(-.24, 1)} L${P(.24, 1)} Q${P(.2, .5)} ${P(.16, 0)}Z`, '#fff3d6', .9); for (const s of [-1, 1]) shape(g, `M${P(s * .16, 0)} Q${P(s * .2, .5)} ${P(s * .24, 1)}`, null, 2.4, GOLD); shape(g, `M${row(13, (i, p) => P(p * 2 - 1, .93)).join('L')}`, null, 4, GOLD); beads(g, row(11, (i, p) => P(p * 1.84 - .92, .93)), 1.3, '#c8344a'); },
      body(g, y) { shape(g, `M-17,${-132 + y} Q0,${-110 + y} 17,${-132 + y}`, null, 4.2, GOLD); beads(g, row(5, (i, p) => [-10 + p * 20, -125.6 + y + Math.sin(p * 3.14) * 4.6]), 1.2, '#c8344a'); shape(g, 'M-15,-95 Q0,-84 15,-95 M0,-89 L1,-52', null, 4.4, LINE); shape(g, 'M-15,-95 Q0,-84 15,-95 M0,-89 L1,-52', null, 3, GOLD); disc(g, 1, -50, 2.6, 3.4, GOLD); },
      hat(g) { shape(g, 'M-24,-176 Q0,-194 24,-176', null, 4.6, LINE); shape(g, 'M-24,-176 Q0,-194 24,-176', null, 3.1, GOLD); beads(g, [[0, -184.6]], 2.9, '#3aa0d0', .8); beads(g, [[-11, -182.4], [11, -182.4]], 1.6, '#c8344a', .5); } },
  },
  fr: {
    he: { arm: { kind: 'sword', len: 78, w: 3.8, guard: 12, grip: '#5a3a2c', gold: '#c0c8d6', sheath: '#4a2c30' }, skin: ['#fbd6b0', '#e6b38c', '#b27a5e'], hair: ['#a87a54', '#6a432e', '#3c241e'], brow: '#4e3022', iris: '#5a6a4a', beard: ['rgba(120,78,50,.9)', 'rgba(70,42,32,.95)'], stache: 'soft', stacheCol: '#5c3a28',
      cape: ['#7a3a4e', '#4e1f38', '#2a1230'], lw: [17, 13], legs: () => ['#6a5a50', '#463a3a', '#2c2430'], boot: ['#7a5238', '#40261f'],
      coat: ['#5a5a74', '#35344e', '#1d1b34'], sleeve: ['#5a5a74', '#35344e', '#1d1b34'], sw: [19, 17], drape: '#8a2c44', cuff: '#c8b48e', strap: '#4e1f38',
      robe: { k: .84, c: ['#5a5a74', '#35344e', '#1d1b34'], trim: '#c8a050' },
      body(g, y) { shape(g, `M-4.4,${-150 + y} L4.4,${-150 + y} L5,-80 L-5,-80Z`, '#8a2c44', .8); for (const s of [-1, 1]) line(g, [[s * 4.6, -148 + y], [s * 5, -80]], '#c8a050', 1.4); shape(g, 'M-28,-94 Q0,-86 28,-94', null, 5, LINE); shape(g, 'M-28,-94 Q0,-86 28,-94', null, 3.4, '#c8b48e'); shape(g, 'M10,-90 L13,-58 M14,-90 L19,-62', null, 2.6, '#c8b48e'); beads(g, [[13, -57], [19, -61]], 2.4, '#c8b48e', .6); },
      collar(g, y) { shape(g, `M-14,${-163 + y} Q0,${-155 + y} 14,${-163 + y} C24,${-160 + y} 34,${-152 + y} 36,-138 Q0,-120 -36,-138 C-34,${-152 + y} -24,${-160 + y} -14,${-163 + y}Z`, lg(g, -34, -156, 34, -132, '#a03a54', '#782442', '#461532'), 1.2); shape(g, 'M-33,-139 Q0,-122 33,-139', null, 1.6, '#c8a050'); shape(g, `M-12,${-162 + y} Q0,${-155 + y} 12,${-162 + y} L11,${-156 + y} Q0,${-150 + y} -11,${-156 + y}Z`, LACE, .8); },
      behind(g) { hairBack(g, this.hair, -164); },
      top(g) { hairParted(g, this.hair, -168); },
      hat(g) { shape(g, 'M-24,-197 C-27,-216 -14,-226 0,-226 C14,-226 27,-216 24,-197 Q0,-207 -24,-197Z', lg(g, -22, -224, 22, -200, '#6a5a78', '#352a4a', '#1c1430'), 1.2); shape(g, 'M-23.4,-199 Q0,-209 23.4,-199', null, 2.6, '#8a2c44'); shape(g, 'M0,-226 q1,-6 4,-7', null, 2, '#352a4a'); } },
    she: { skin: ['#ffe3c8', '#f3c8a6', '#cc9276'], hair: ['#8a5a40', '#543024', '#2e1a1c'], brow: '#4a2c22', iris: '#5a4a80', lip: '#cf5064', back: 'veil', veil: ['#fffdf8', '#f0e8f0', '#b8a8c8'], hem: -10, W: 38,
      skirt: ['#5a78d0', '#2f479c', '#1b2660'], bodice: ['#5a78d0', '#344ea8', '#1f2c6c'], sleeve: ['#5a78d0', '#344ea8', '#1f2c6c'], wide: ['#344ea8', '#e8b8c4'], cuff: GOLD,
      deco(g, P) { [[-.7, .82], [-.35, .8], [0, .84], [.35, .8], [.7, .82], [-.5, .56], [-.16, .54], [.2, .56], [.54, .55], [-.3, .3], [.06, .3], [.4, .31]].forEach(([u, v]) => fleur(g, ...P(u, v), 1.05, '#ffd977')); shape(g, `M${row(13, (i, p) => P(p * 2 - 1, .96)).join('L')}`, null, 2.8, GOLD); },
      body(g, y) { shape(g, `M-15,${-133 + y} Q0,${-119 + y} 15,${-133 + y}`, null, 3.4, GOLD); fleur(g, -9, -108, .9, '#ffd977'); fleur(g, 9, -108, .9, '#ffd977'); shape(g, 'M-15,-95 Q0,-87 15,-95', null, 4.6, LINE); shape(g, 'M-15,-95 Q0,-87 15,-95', null, 3.2, '#c8485e'); shape(g, 'M0,-91 L-3,-56', null, 3.2, '#c8485e'); },
      wimple(g, y) { shape(g, `M-21,-164 C-21,-146 -14,-133 0,-133 C14,-133 21,-146 21,-164 L23,-146 C22,-130 13,${-125 + y} 0,${-124 + y} C-13,${-125 + y} -22,-130 -23,-146Z`, lg(g, 0, -150, 0, -126, '#fffdf8', '#d8cce0'), 1); },
      hat(g) { shape(g, 'M-23,-172 C-23,-192 -12,-198 0,-198 C12,-198 23,-192 23,-172 C16,-184 8,-187 0,-187 C-8,-187 -16,-184 -23,-172Z', lg(g, -20, -196, 20, -176, '#fffdf8', '#e0d4e8'), 1.1); shape(g, 'M-22.6,-178 Q0,-199 22.6,-178', null, 3, GOLD); fleur(g, 0, -190, 1, '#c8485e'); } },
  },
  es: {
    he: { arm: { kind: 'sword', len: 90, w: 2.5, cup: 1, grip: '#2a2030', gold: GOLD, sheath: '#231a28' }, skin: ['#f5caa0', '#dda67c', '#a86e52'], hair: ['#4e3a3c', '#221619', '#100a0e'], brow: '#160e11', iris: '#5a3a24', stache: 'thin', stacheCol: '#1c1216', goatee: '#1c1216',
      cape: ['#d8344a', '#94183a', '#460f30'], lw: [15.5, 12], legs: () => ['#f5ecdc', '#cfc0b4', '#94849a'], trunk: ['#2a2432', '#d8a43c', '#6e1430'], boot: ['#453540', '#1c131f'],
      coat: ['#4c4456', '#282231', '#130f1c'], sleeve: ['#4c4456', '#282231', '#130f1c'], slash: '#e8b84c', puff: ['#4c4456', '#282231'], cuff: LACE, strap: '#94183a',
      body(g, y) { for (const s of [-1, 1]) for (const k of [8, 17, 26]) shape(g, `M${s * k},${-152 + y + k * .18} C${s * (k + 2)},-130 ${s * k * .9},-108 ${s * k * .72},-88`, null, 1.7, GOLD); beads(g, row(6, i => [0, -142 + y + i * 9.6]), 1.7, '#ffe79a', .6); box(g, -28, -90, 56, 7, 2, '#7a3a28'); box(g, -4.6, -91, 9.2, 9, 1.6, GOLD); },
      collar(g, y) { ruff(g, 0, -154 + y, 21, 7); },
      top(g, q) { hairTop(g, this.hair, q); },
      hat(g, t) { shape(g, 'M-17,-205 C-18,-226 -14,-231 0,-231 C14,-231 18,-226 17,-205Z', lg(g, -16, 0, 17, 0, '#4c4456', '#221c2a', '#110d18'), 1.2); shape(g, 'M-17.4,-207 Q0,-214 17.4,-207', null, 4, '#c8283e'); shape(g, 'M-37,-202 C-28,-215 28,-215 38,-206 C32,-196 12,-203 0,-203 C-14,-203 -28,-193 -37,-202Z', lg(g, 0, -212, 0, -197, '#4c4456', '#1c1724'), 1.2); plume(g, 13, -212, -2.5 + Math.sin(t * 3) * .05, 40, '#ff6a6a', '#b81e3a'); } },
    she: { skin: ['#fbd6b0', '#eab890', '#bc7c5e'], hair: ['#523a40', '#241519', '#110a0e'], brow: '#1e1216', iris: '#5a3420', lip: '#d02c44', back: 'mantilla', veil: ['rgba(60,44,66,.9)', 'rgba(28,18,34,.9)', 'rgba(16,10,22,.92)'], updo: 1, hem: -11, W: 46,
      skirt: ['#f0525a', '#c01e3c', '#6c1034'], bodice: ['#f0525a', '#c4223e', '#7a1236'], sleeve: ['#f0525a', '#c4223e', '#7a1236'], frill: 1, cuff: '#231823',
      deco(g, P) { for (const v of [.42, .68, .93]) { const w = row(25, (i, p) => { const q = P(p * 2 - 1, v); return [q[0], q[1] + (i % 2 ? 3.4 : -1)]; }); line(g, w, LINE, 6.6); line(g, w, '#2a1a28', 5); line(g, w.map(([x, y]) => [x, y - 3.6]), '#ff8a86', 1.2); } },
      body(g, y) { shape(g, `M-14,${-132 + y} Q0,-116 14,${-132 + y} L6,${-137 + y} L-6,${-137 + y}Z`, this.skin[0], 0); const w = row(13, (i, p) => [-17 + p * 34, -131 + y + Math.sin(p * 3.14) * 10 + (i % 2 ? 2 : 0)]); line(g, w, '#2a1a28', 3.6); shape(g, 'M-5,-114 L0,-90 L5,-114', '#2a1a28', .8); for (let i = 0; i < 4; i++) shape(g, `M-3,${-111 + i * 5} l6,3`, null, .9, GOLD); shape(g, 'M-15,-95 Q0,-86 15,-95', null, 3.6, '#2a1a28'); beads(g, [[0, -125 + y]], 2.1, GOLD, .6); },
      hat(g) { shape(g, 'M-15,-190 C-19,-212 -10,-219 0,-219 C10,-219 19,-212 15,-190 Q0,-199 -15,-190Z', lg(g, 0, -219, 0, -190, '#ffdf94', '#c98a34'), 1.1); shape(g, 'M-10,-196 L-13,-212 M-5,-198 L-6,-216 M0,-199 L0,-217 M5,-198 L6,-216 M10,-196 L13,-212 M-14,-206 Q0,-214 14,-206', null, 1.1, '#7a4a20'); rose(g, 19, -186, 6.2, '#ff4a5c', '#a8142f'); } },
  },
  pt: {
    he: { arm: { kind: 'sword', len: 82, w: 5.2, guard: 16, grip: '#1f7048', gold: GOLD, sheath: '#8a1c34', gem: '#2f9e6a' }, skin: ['#f8cea6', '#e2ac84', '#ac7458'], hair: ['#9a5a38', '#5c2f22', '#32191a'], brow: '#43241c', iris: '#4a6a3a', beard: ['rgba(134,72,44,.92)', 'rgba(76,38,28,.96)'], stache: 'soft', stacheCol: '#5c2f22',
      cape: ['#e04a50', '#a81f3c', '#561236'], ermine: 1, lw: [17.5, 13], legs: () => ['#fff3dc', '#d8c4a4', '#9a8478'], boot: ['#b0683a', '#643220'], shaft: 1,
      coat: ['#4faa6c', '#1f7048', '#0f3f38'], sleeve: ['#4faa6c', '#1f7048', '#0f3f38'], cuff: GOLD, strap: '#a81f3c',
      robe: { k: .5, c: ['#4faa6c', '#1f7048', '#0f3f38'], trim: GOLD, slit: 1 },
      body(g, y) { for (const [w, c] of [[11, LINE], [9.4, '#fffaf0']]) { line(g, [[0, -134], [0, -106]], c, w); line(g, [[-13, -120], [13, -120]], c, w); } line(g, [[0, -133], [0, -107]], '#c81e34', 5.4); line(g, [[-12, -120], [12, -120]], '#c81e34', 5.4); box(g, -28, -93, 56, 7.4, 2, LINE); box(g, -27, -92, 54, 5.4, 1.5, '#8a4a2c'); box(g, -5, -94, 10, 9.4, 2, GOLD); },
      collar(g, y) { shape(g, `M-14,${-163 + y} Q0,${-155 + y} 14,${-163 + y} C26,${-160 + y} 34,${-154 + y} 37,-141 Q18,-134 0,-137 Q-18,-134 -37,-141 C-34,${-154 + y} -26,${-160 + y} -14,${-163 + y}Z`, lg(g, 0, -162, 0, -136, '#fffdf8', '#e0d6e0'), 1.1); for (const [x, q] of [[-27, -147], [-17, -152], [-15, -143], [-5, -146], [6, -144], [16, -151], [17, -143], [27, -147]]) shape(g, `M${x},${q - 2} q1.4,2.6 0,5 q-1.4,-2.4 0,-5Z`, '#2a1c26', 0); },
      behind(g) { hairBack(g, this.hair, -154); }, top(g) { hairParted(g, this.hair, -158); },
      hat(g) { crown(g, -204, 21, '#b87a20', '#c81e34'); } },
    she: { skin: ['#ffe5ca', '#f5caa8', '#cf9678'], hair: ['#ffdf98', '#d8a04c', '#945c30'], brow: '#8a5a30', iris: '#4a7aa0', lip: '#d4566a', back: 'long', hem: -10, W: 40,
      skirt: ['#e65a62', '#b32442', '#641438'], bodice: ['#fff8e6', '#eeddbc', '#c0a68a'], sleeve: ['#fff8e6', '#eeddbc', '#c0a68a'], cuff: '#c81e34',
      deco(g, P) { shape(g, `M${row(13, (i, p) => P(p * 2 - 1, .93)).join('L')}`, null, 7, LINE); shape(g, `M${row(13, (i, p) => P(p * 2 - 1, .93)).join('L')}`, null, 5.4, '#fffdf6'); beads(g, row(12, (i, p) => P(p * 1.86 - .93, .93)), 1.1, '#2a1c26'); for (const s of [-1, 1]) shape(g, `M${P(s * .3, .06)} Q${P(s * .36, .5)} ${P(s * .42, .86)}`, null, 1.5, GOLD); shape(g, `M${P(0, .02)} Q${P(0, .5)} ${P(0, .88)}`, null, 1.5, GOLD); },
      body(g, y) { // kürklü, yanları açık üstlük
        shape(g, `M-16,${-133 + y} Q0,${-116 + y} 16,${-133 + y} C11,-116 9,-106 11,-90 Q0,-86 -11,-90 C-9,-106 -11,-116 -16,${-133 + y}Z`, lg(g, -10, 0, 12, 0, '#e65a62', '#b32442'), 0);
        for (const s of [-1, 1]) { const d = `M${s * 16},${-132 + y} C${s * 9},-118 ${s * 8},-106 ${s * 11},-89`; shape(g, d, null, 6.4, LINE); shape(g, d, null, 4.8, '#fffdf6'); beads(g, [[13, -124], [9.6, -112], [9.6, -100]].map(([x, q]) => [s * x, q]), .9, '#2a1c26'); }
        shape(g, `M-14,${-134 + y} Q0,${-117 + y} 14,${-134 + y}`, null, 2.6, GOLD); beads(g, [[0, -112], [0, -104], [0, -96]], 1.7, GOLD, .6); beads(g, [[0, -122 + y]], 2.5, '#2f9e6a', .7); },
      hat(g) { crown(g, -184, 16.5, '#c08a28', '#2f9e6a'); } },
  },
  it: {
    he: { arm: { kind: 'sword', len: 84, w: 2.7, cup: 1, grip: '#6a2438', gold: '#e8b84c', sheath: '#4a2c78' }, skin: ['#fdd6b0', '#eab48c', '#b67a5c'], hair: ['#8a5238', '#4e2a22', '#2a1618'], brow: '#3a201a', iris: '#6a4426',
      cape: ['#f0a848', '#c86a2c', '#6e2c30'], lw: [17, 12.5], legs: s => s < 0 ? ['#e8505a', '#b8263e', '#701838'] : ['#ffe39a', '#e0ac48', '#9a6c3c'], trunk: ['#6a4aa8', '#f2c14e', '#3a2468'], boot: ['#8a5a3a', '#4a2a22'],
      coat: ['#8a68c8', '#5a3c98', '#30205e'], sleeve: ['#e8505a', '#b8263e', '#701838'], puff: ['#8a68c8', '#5a3c98'], slash: '#fff3d6', cuff: '#fffaf0', strap: '#c86a2c',
      body(g, y) { for (const s of [-1, 1]) shape(g, `M${s * 26},${-150 + y} C${s * 20},-126 ${s * 12},-108 ${s * 6},-86`, null, 2, GOLD); shape(g, `M-8,${-156 + y} L0,-118 L8,${-156 + y}Z`, '#fffaf0', .9); for (let i = 0; i < 3; i++) shape(g, `M${-5.4 + i * 1.6},${-147 + i * 8} L${5.4 - i * 1.6},${-143 + i * 8}`, null, 1.1, '#8a5a3a'); box(g, -28, -92, 56, 6.4, 2, GOLD); beads(g, row(6, i => [-20 + i * 8, -88.8]), 1.3, '#b8263e'); },
      collar(g, y) { shape(g, `M-13,${-162 + y} Q0,${-155 + y} 13,${-162 + y} L15,${-153 + y} L4,${-150 + y} L0,${-154 + y} L-4,${-150 + y} L-15,${-153 + y}Z`, '#fffaf0', 1); },
      behind(g) { hairBack(g, this.hair, -158); }, top(g, q) { hairParted(g, this.hair, -164); shape(g, 'M-14,-200 Q-4,-190 6,-197 Q12,-190 17,-196 L16,-210 L-14,-210Z', this.hair[1], 0); shape(g, 'M-12,-201 Q-3,-191 6,-197 Q12,-190 17,-197', null, 1, 'rgba(255,200,160,.35)'); },
      hat(g, t) { shape(g, 'M-28,-203 C-34,-216 -20,-231 2,-229 C24,-229 34,-216 25,-202 Q0,-213 -28,-203Z', lg(g, -26, -228, 24, -204, '#f0606a', '#b8263e', '#701838'), 1.2); shape(g, 'M-24,-203 Q0,-213 24,-203', null, 3, GOLD); shape(g, 'M-18,-219 Q-6,-224 6,-222', null, 1.3, 'rgba(255,220,210,.5)'); plume(g, 17, -209, -1.1 + Math.sin(t * 3) * .06, 32, '#fffdf4', '#e0d4e8'); } },
    she: { skin: ['#ffe2c6', '#f4c6a0', '#cc9070'], hair: ['#a86a42', '#6a3a28', '#3a1e1e'], brow: '#543022', iris: '#7a4c2a', lip: '#d8586a', back: 'long', hem: -10, W: 41, high: 1,
      skirt: ['#ffc2cc', '#e88aa4', '#a0507e'], bodice: ['#d0486c', '#a02850', '#641a42'], sleeve: ['#ffc2cc', '#e88aa4', '#a0507e'], puff: ['#d0486c', '#a02850'], slash: '#fffaf0', cuff: GOLD,
      deco(g, P) { shape(g, `M${P(-.18, 0)} Q${P(-.24, .5)} ${P(-.32, 1)} L${P(.32, 1)} Q${P(.24, .5)} ${P(.18, 0)}Z`, '#fff4dc', .9); [[0, .2], [-.1, .4], [.1, .4], [0, .6], [-.16, .8], [.16, .8]].forEach(([u, v]) => { const [x, y] = P(u, v); shape(g, `M${x},${y - 3.4} l2.6,3.4 l-2.6,3.4 l-2.6,-3.4Z`, GOLD, 0); }); for (const s of [-1, 1]) shape(g, `M${P(s * .18, 0)} Q${P(s * .24, .5)} ${P(s * .32, 1)}`, null, 2.2, GOLD); shape(g, `M${row(13, (i, p) => P(p * 2 - 1, .95)).join('L')}`, null, 2.8, GOLD); },
      body(g, y) { shape(g, `M-13,${-133 + y} L-10,${-122 + y} L10,${-122 + y} L13,${-133 + y} L6,${-138 + y} L-6,${-138 + y}Z`, this.skin[0], 0); shape(g, `M-14,${-133 + y} L-10.6,${-121 + y} L10.6,${-121 + y} L14,${-133 + y}`, null, 2.8, GOLD); for (let i = 0; i < 3; i++) shape(g, `M-4,${-117 + i * 4.4} L4,${-114.6 + i * 4.4} M4,${-117 + i * 4.4} L-4,${-114.6 + i * 4.4}`, null, .9, GOLD); shape(g, 'M-17,-105 Q0,-99 17,-105', null, 3, GOLD); beads(g, row(7, (i, p) => [-7.4 + p * 14.8, -132 + y + Math.sin(p * 3.14) * 5]), 1.4, '#fffdf6', .4); },
      hat(g) { shape(g, 'M-20,-184 C-19,-199 -9,-203 0,-203 C9,-203 19,-199 20,-184 Q0,-197 -20,-184Z', lg(g, -18, 0, 18, 0, '#e0a83c', '#a86a24'), 1.1); shape(g, 'M-14,-190 L-6,-202 M-6,-194 L4,-203 M4,-194 L13,-199 M14,-190 L6,-202 M6,-194 L-4,-203 M-4,-194 L-13,-199', null, .9, '#fff0b8'); beads(g, row(9, (i, p) => [-20 + p * 40, -184 - Math.sin(p * 3.14) * 6.6]), 1.8, '#fffdf6', .5); } },
  },
  nl: {
    he: { arm: { kind: 'pistol', wood: ['#b87844', '#7e4628', '#4c2820'], gold: GOLD }, skin: ['#ffdebe', '#f2bb94', '#c07e60'], hair: ['#ffd98a', '#d49a48', '#8e5c30'], brow: '#9a6a38', iris: '#3f86c0', blush: .3,
      cape: 0, scarf: 1, lw: [33, 25], legs: () => ['#4a5478', '#28304e', '#151a34'], short: 1, boot: 'klomp',
      coat: ['#3a4468', '#222a48', '#11162e'], sleeve: ['#f06a6a', '#cc3a4a', '#7e1f3c'], stripes: '#fffaf0', cuff: '#222a48', strap: 0,
      body(g, y) {
        shape(g, `M-11,${-158 + y} L11,${-158 + y} L7,-126 L-7,-126Z`, '#cc3a4a', .8); for (let i = 0; i < 4; i++) line(g, [[-7 + i * 4.6, -156 + y], [-5.4 + i * 3.6, -127]], '#fffaf0', 1.5);
        shape(g, `M-12,${-157 + y} L0,-124 L12,${-157 + y}`, null, 1.8, '#5a6690'); for (const s of [-1, 1]) beads(g, row(4, i => [s * 9, -124 + i * 10.5]), 2.4, '#e8ecf4', .7);
        for (const s of [-1, 1]) { disc(g, s * 8, -87, 5.6, 5.6, LINE); disc(g, s * 8, -87, 4.6, 4.6, '#e8ecf4'); disc(g, s * 8, -87, 2.2, 2.2, '#a8b0c4'); }
      },
      collar(g, y) { shape(g, `M-13,${-162 + y} Q0,${-154 + y} 13,${-162 + y} L14,${-153 + y} Q0,${-143 + y} -14,${-153 + y}Z`, '#e04a50', 1); shape(g, `M-1,${-149 + y} L-9,-136 L-2,-139 L2,-133 L3,${-149 + y}Z`, '#e04a50', 1); beads(g, [[-8, -153 + y], [0, -149 + y], [8, -153 + y], [-3, -141]], 1.2, '#fffaf0'); },
      top(g, q) { hairTop(g, this.hair, q); shape(g, 'M-19,-196 L-14,-187 L-9,-195 L-4,-187 L1,-195 L7,-188 L11,-195 L17,-188 L20,-200 L-16,-206Z', this.hair[0], .9); },
      hat(g) { shape(g, 'M-24,-200 C-30,-212 -22,-228 0,-228 C22,-228 30,-212 24,-200 Q0,-208 -24,-200Z', lg(g, -22, -226, 22, -202, '#4a5478', '#222a48', '#11162e'), 1.2); shape(g, 'M-23,-201 C-14,-193 14,-193 23,-201 Q0,-209 -23,-201Z', '#151a34', 1.1); shape(g, 'M-24,-203 Q0,-211 24,-203', null, 1.8, '#8a96bc'); } },
    she: { skin: ['#ffe8d2', '#f8ccac', '#d2947a'], hair: ['#ffe39c', '#e0ae56', '#a07038'], brow: '#a87a44', iris: '#3f86c0', lip: '#dc5c6c', back: 'none', braids: '#e04a50', hem: -22, W: 44, stock: '#28304e',
      skirt: ['#fffaf0', '#f0e2d8', '#c0a8b8'], bodice: ['#4a68b0', '#2a4288', '#182656'], sleeve: ['#fffdf6', '#efe6ea', '#b8a8c0'], puff: ['#fffdf6', '#efe6ea'], cuff: 0, klomp: 1,
      deco(g, P) {
        for (let i = 0; i < 9; i++) { const u = -1 + i * .25; if (i % 2 === 0) continue; shape(g, `M${P(u - .07, 0)} Q${P(u - .07, .5)} ${P(u - .07, .98)} L${P(u + .07, .98)} Q${P(u + .07, .5)} ${P(u + .07, 0)}Z`, i % 4 === 1 ? '#d8405a' : '#3a62b0', 0); }
        shape(g, `M${P(-.6, 0)} Q${P(-.52, .5)} ${P(-.5, .86)} Q${P(0, .93)} ${P(.5, .86)} Q${P(.52, .5)} ${P(.6, 0)}Z`, lg(g, -20, -90, 20, -30, '#fffdf8', '#dfd4e4'), 1); shape(g, `M${P(-.5, .74)} Q${P(0, .81)} ${P(.5, .74)}`, null, 2, '#3a62b0'); [[-.3, .62], [0, .64], [.3, .62]].forEach(([u, v]) => { const [x, y] = P(u, v); tulip(g, x, y, 1, '#e04a50'); });
      },
      body(g, y) { shape(g, `M-8,${-134 + y} L8,${-134 + y} L5,-104 L-5,-104Z`, '#fffdf6', .9); for (const k of [0, 1, 2]) tulip(g, 0, -121 + k * 8 + y * .5, .7, k % 2 ? '#3a62b0' : '#e04a50'); for (const s of [-1, 1]) shape(g, `M${s * 9},${-134 + y} L${s * 5},-103`, null, 2, '#e04a50'); shape(g, 'M-15,-95 Q0,-89 15,-95', null, 4, '#fffdf8'); beads(g, row(7, (i, p) => [-7.6 + p * 15.2, -133 + y + Math.sin(p * 3.14) * 4]), 2, '#e0404e', .5); },
      hat(g) { // kanatlı dantel başlık
        for (const s of [-1, 1]) shape(g, `M${s * 15},-184 C${s * 25},-181 ${s * 27},-172 ${s * 25},-164 Q${s * 33},-160 ${s * 40},-170 C${s * 40},-182 ${s * 28},-192 ${s * 16},-194Z`, lg(g, 0, -194, 0, -160, '#ffffff', '#d8d0e4'), 1.1);
        shape(g, 'M-24,-177 C-22,-190 -14,-206 0,-218 C14,-206 22,-190 24,-177 C16,-187 8,-190 0,-190 C-8,-190 -16,-187 -24,-177Z', lg(g, -16, -212, 18, -180, '#ffffff', '#e4dcec'), 1.2);
        for (const s of [-1, 1]) shape(g, `M${s * 4},-207 Q${s * 15},-194 ${s * 20},-184 M${s * 4},-196 q${s * 5},1 ${s * 8},5`, null, 1, 'rgba(120,130,190,.55)'); beads(g, row(9, (i, p) => [-22 + p * 44, -180.6 - Math.sin(p * 3.14) * 8]), 1.3, '#b8c4e8');
      } },
  },
  ru: {
    he: { arm: { kind: 'gun', wood: ['#9a5a38', '#6a3824', '#40201c'], gold: '#e0b04a', bayonet: 1, sling: '#5a3a2a' }, skin: ['#fddcbc', '#eab994', '#b67e64'], hair: ['#6a4a3c', '#36221e', '#1c1114'], brow: '#2c1a18', iris: '#4a6a8a', stache: 'curl', stacheCol: '#36221e',
      cape: ['#a8b0c0', '#6e768c', '#3c405c'], lw: [19, 14], legs: () => ['#3e4a78', '#222c54', '#121736'], stripe: '#d8344a', boot: ['#4a4254', '#17121f'], shaft: 1.35,
      coat: ['#fffef8', '#eceaf0', '#a8a4c0'], sleeve: ['#fffef8', '#eceaf0', '#a8a4c0'], cuff: '#c8283e', strap: 0,
      body(g, y) {
        for (const s of [-1, 1]) { shape(g, `M${s * 14},${-155 + y} C${s * 15},-130 ${s * 12},-108 ${s * 9},-86`, null, 1.4, '#c8283e'); beads(g, row(5, i => [s * (11.4 - i * .8), -146 + y + i * 12]), 1.9, GOLD, .6); }
        shape(g, `M-34,${-151 + y} C-26,-130 -14,-122 -4,-128 M-34,${-150 + y} C-28,-120 -12,-114 -4,-126`, null, 1.8, GOLD);
        for (const [x, c] of [[17, '#3a62b0'], [23, '#c8283e']]) { box(g, x - 2, -137 + y, 4.4, 6, .6, c); disc(g, x, -128 + y, 3.2, 3.2, LINE); disc(g, x, -128 + y, 2.5, 2.5, GOLD); }
        box(g, -28, -93, 56, 7.6, 2, LINE); box(g, -27, -92, 54, 5.6, 1.4, '#e0b04a'); box(g, -5, -94, 10, 9.6, 2, '#fff0b8'); disc(g, 0, -89.2, 2, 2, '#c8283e');
      },
      over(g, y) {
        for (const s of [-1, 1]) { shape(g, `M${s * 21},${-157 + y} L${s * 39},${-151 + y} Q${s * 44},${-147 + y} ${s * 41},${-143 + y} L${s * 20},${-151 + y}Z`, lg(g, 0, -157, 0, -143, '#ffe79a', '#d09a30'), 1.1); for (let i = 0; i < 6; i++) line(g, [[s * (31 + i * 2), -146.6 + y + i * .6], [s * (32 + i * 2.1), -139 + y + i * .6]], '#d8a43c', 1.5); }
      },
      collar(g, y) { shape(g, `M-12,${-166 + y} Q0,${-160 + y} 12,${-166 + y} L13,${-152 + y} Q0,${-146 + y} -13,${-152 + y}Z`, lg(g, -12, 0, 12, 0, '#e04a5a', '#a81c36'), 1.1); shape(g, `M-12,${-164 + y} Q0,${-158 + y} 12,${-164 + y} M0,${-160 + y} L0,${-149 + y}`, null, 1.4, GOLD); },
      top(g, q) { hairTop(g, this.hair, q); },
      hat(g) { shape(g, 'M-23,-203 L-29,-217 C-22,-231 22,-231 29,-217 L23,-203Z', lg(g, -26, -228, 26, -206, '#fffef8', '#e8e6ee', '#aaa6c0'), 1.2); shape(g, 'M-23.4,-209 Q0,-216 23.4,-209 L23,-200 Q0,-208 -23,-200Z', '#c8283e', 1.1); shape(g, 'M-19,-201.6 Q0,-208 19,-201.6 Q14,-194.6 0,-194.6 Q-14,-194.6 -19,-201.6Z', '#1b1626', 1.1); disc(g, 0, -210, 3.6, 3.6, LINE); disc(g, 0, -210, 2.8, 2.8, GOLD); } },
    she: { skin: ['#ffe4cc', '#f4c8a8', '#ca8e76'], hair: ['#5e4044', '#2c191e', '#150c11'], brow: '#2a181c', iris: '#5a4a50', lip: '#cc3c54', back: 'none', curls: 1, updo: 1, hem: -9, W: 45,
      skirt: ['#8a4a86', '#54265e', '#2a1238'], bodice: ['#8a4a86', '#54265e', '#2e143c'], sleeve: ['#8a4a86', '#54265e', '#2e143c'], fur: ['#8a6a5e', '#4e3434', '#2a1a20'], cuff: 'fur',
      deco(g, P) { for (const s of [-1, 1]) shape(g, `M${P(s * .1, 0)} C${P(s * .5, .25)} ${P(s * .8, .4)} ${P(s * .96, .5)}`, null, 3, '#2a1238'); shape(g, `M${P(-.5, .08)} Q${P(0, .5)} ${P(.5, .08)} M${P(-.7, .16)} Q${P(0, .78)} ${P(.7, .16)}`, null, 1.8, 'rgba(230,180,230,.4)'); furBand(g, row(17, (i, p) => P(p * 2 - 1, .93)), 5, this.fur); },
      body(g, y) { beads(g, row(4, i => [0, -112 + i * 6]), 1.5, '#e8c8f0', .5); furBand(g, [[-17, -133 + y], [-12, -126 + y], [-6, -119 + y], [0, -116 + y], [6, -119 + y], [12, -126 + y], [17, -133 + y]], 4.6, this.fur); },
      neck(g, y) { line(g, [[-7, -136 + y], [0, -133 + y], [7, -136 + y]], '#fffdf6', 2.4); },
      hat(g) { shape(g, 'M-22,-182 C-26,-204 -14,-211 0,-211 C14,-211 26,-204 22,-182 Q0,-194 -22,-182Z', lg(g, -20, -208, 20, -186, ...this.fur), 1.2); furBand(g, row(9, (i, p) => [-21 + p * 42, -185 - Math.sin(p * 3.14) * 6.4]), 5, this.fur); beads(g, [[13, -195]], 3, '#e8c8f0', .8); } },
  },
};
function furBand(g, pts, r, c) { const all = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 3; k++) all.push([mix(pts[i][0], pts[i + 1][0], k / 3), mix(pts[i][1], pts[i + 1][1], k / 3)]); all.push(pts[pts.length - 1]); all.forEach(([x, y], i) => disc(g, x, y + (i % 2 ? .8 : -.8), r + 1, r + 1, LINE)); all.forEach(([x, y], i) => { disc(g, x, y + (i % 2 ? .8 : -.8), r, r, c[1]); disc(g, x - r * .25, y - r * .35, r * .5, r * .45, c[0]); }); }
function ruff(g, x, y, w, h) { // kolalı kırma yaka
  const n = 11; for (let i = 0; i < n; i++) { const p = i / (n - 1) * 2 - 1, X = x + p * w, Y = y + (1 - p * p) * 4 - 1; disc(g, X, Y, 4.2, h, LINE); } for (let i = 0; i < n; i++) { const p = i / (n - 1) * 2 - 1, X = x + p * w, Y = y + (1 - p * p) * 4 - 1; disc(g, X, Y, 3.4, h - .9, i % 2 ? '#fffdf8' : '#e4dcec'); disc(g, X, Y + 1.6, 1.1, h * .45, 'rgba(120,104,150,.4)'); }
}
function rose(g, x, y, r, c, c2) { disc(g, x, y, r + .9, r + .9, LINE); disc(g, x, y, r, r, c); shape(g, `M${x - r * .6},${y} a${r * .6},${r * .6} 0 1 1 ${r * .9},${r * .5} a${r * .4},${r * .4} 0 1 1 ${-r * .5},${-r * .7}`, null, 1.1, c2); }
function tulip(g, x, y, s, c) { line(g, [[x, y], [x, y + 6 * s]], '#3a8a5a', 1.2 * s); shape(g, `M${x - 3 * s},${y - 4 * s} l1.6,${2 * s} L${x},${y - 5 * s} l${1.4 * s},${3 * s} l${1.6 * s},${-2 * s} q0,${5.4 * s} ${-3 * s},${5.4 * s} q${-3 * s},0 ${-3 * s},${-5.4 * s}Z`, c, 0); }

const HE = () => COUPLES[duo].he, SHE = () => COUPLES[duo].she;

/* Oyun tahtasındaki küçük kahraman: 1x1 kutuda. mid gövdenin ortası, hat başlığı; back: arkası dönük */
const MINI = {
  tr: { coat: '#b3243f', mid: '#fff3dc', belt: '#e8b23c', hat(g) { poly(g, [[.33, .08], [.35, -.16], [.65, -.16], [.67, .08]], '#c42c44'); line(g, [[.62, -.16], [.76, -.12], [.77, .02]], '#23121f', .025); line(g, [[.29, .12], [.5, .07], [.71, .12]], '#eadcc0', .13); line(g, [[.28, .13], [.5, .06], [.72, .1]], '#c8344a', .025); } },
  en: { mid: '#8a5238', long: 1 },
  de: { mid: '#f2c14e', thin: 1, belt: '#7a4630', long: 1, hat(g) { line(g, [[.27, .15], [.5, .11], [.73, .15]], '#f2c14e', .045); disc(g, .5, .11, .03, .03, '#c8344a'); } },
  fr: { mid: '#8a2c44', thin: 1, robe: 1, long: 1, belt: '#c8b48e', hat(g) { poly(g, [[.25, .16], [.28, -.02], [.4, -.1], [.6, -.1], [.72, -.02], [.75, .16], [.5, .1]], '#43345a'); line(g, [[.26, .15], [.5, .1], [.74, .15]], '#8a2c44', .03); } },
  es: { mid: '#e8b84c', thin: 1, belt: '#7a3a28', neck: '#fffaf0', hat(g) { poly(g, [[.32, .08], [.35, -.14], [.65, -.14], [.68, .08]], '#2e2737'); line(g, [[.16, .1], [.5, .06], [.84, .1]], '#2e2737', .08); line(g, [[.34, .04], [.66, .04]], '#c8283e', .04); line(g, [[.66, .02], [.6, -.14], [.42, -.22]], '#f0505a', .06); } },
  pt: { mid: '#fffaf0', cross: 1, belt: '#8a4a2c', neck: '#fffdf8', long: 1, hat(g) { poly(g, [[.28, .12], [.25, -.07], [.38, .02], [.5, -.11], [.62, .02], [.75, -.07], [.72, .12]], '#f2c14e'); disc(g, .5, .05, .03, .03, '#c81e34'); } },
  it: { mid: '#fffaf0', belt: '#f2c14e', long: 1, hat(g) { poly(g, [[.23, .12], [.22, -.02], [.38, -.11], [.62, -.11], [.8, -.02], [.76, .12], [.5, .07]], '#c8303f'); line(g, [[.26, .11], [.5, .07], [.75, .11]], '#f2c14e', .03); line(g, [[.72, .06], [.8, -.18]], '#fffdf4', .06); } },
  nl: { mid: '#cc3a4a', neck: '#e04a50', buttons: 1, hat(g) { poly(g, [[.25, .13], [.24, 0], [.38, -.09], [.62, -.09], [.76, 0], [.75, .13]], '#2c3552'); line(g, [[.28, .14], [.5, .17], [.72, .14]], '#151a34', .05); } },
  ru: { mid: '#c8283e', thin: 1, belt: '#e0b04a', neck: '#c8283e', epaul: 1, hat(g) { poly(g, [[.27, .12], [.2, -.05], [.36, -.12], [.64, -.12], [.8, -.05], [.73, .12]], '#f2f0f6'); line(g, [[.29, .07], [.71, .07]], '#c8283e', .06); line(g, [[.32, .14], [.5, .16], [.68, .14]], '#1b1626', .05); } },
};
function gear(g, x, y, d, dil = duo) { // oyundaki küçük silah: tutulan yer (x,y), d: baktığı yan
  const A = COUPLES[dil].he.arm, P = pts => pts.map(([a, b]) => [x + d * a, y + b]), two = (pts, c, w) => { line(g, P(pts), '#3b2450', w + .035); line(g, P(pts), c, w); };
  if (A.kind === 'sword') { two([[.01, -.04], [.17, -.4]], '#e4eaf4', A.cup ? .03 : .05); two([[-.05, -.08], [.09, -.02]], A.gold, .035); two([[-.03, .06], [0, -.02]], A.grip, .035); }
  else if (A.kind === 'gun') { two([[0, 0], [.16, -.42]], '#97a2b8', .03); two([[-.08, .17], [.08, -.2]], A.wood[1], .055); if (A.bayonet) line(g, P([[.16, -.42], [.2, -.53]]), '#fff', .03); }
  else if (A.kind === 'pistol') { two([[0, -.05], [.22, -.1]], '#97a2b8', .045); two([[-.02, .05], [.02, -.04]], A.wood[1], .055); }
  else { line(g, P([[-.06, -.32], [-.08, 0], [-.06, .24]]), '#fff6e2', .014); two([[-.06, -.32], [.03, -.22], [.05, -.04], [.03, .14], [-.06, .24]], A.wood[0], .035); line(g, P([[-.1, -.04], [.2, -.04]]), '#e0b878', .025); poly(g, P([[.18, -.09], [.28, -.04], [.18, .01]]), '#e4eaf4'); }
}
function hero(g, { dx = 0, dy = 1, step = 0, t = 0, dil = duo } = {}) {
  const K = COUPLES[dil].he, M = MINI[dil], w = Math.sin(t * 6) * .04, back = dy === -1, s = -dx * .2, coat = M.coat || K.coat[1], hair = K.hair[1];
  const cape = () => {
    if (!K.cape) return;
    poly(g, [[.27, .48], [.73, .48], [.84 + s + w, .86], [.64 + s + w, .82], [.5 + s, .9 + w], [.34 + s + w, .82], [.16 + s + w, .86]], K.cape[1]);
    poly(g, [[.5, .48], [.73, .48], [.84 + s + w, .86], [.64 + s + w, .82]], K.cape[2]);
  };
  if (!back) cape();
  for (const [x, k, z] of [[.32, step, -1], [.53, -step, 1]]) { const y = .74 + Math.min(0, k * .07); box(g, x, y, .15, .15, .03, K.legs(z)[1]); box(g, x - .01, y + .12, .18, .07, .03, K.boot === 'klomp' ? '#f0bc5a' : K.boot[0]); }
  poly(g, M.robe ? [[.21, .5], [.79, .5], [.74, .86], [.26, .86]] : [[.21, .5], [.79, .5], [.67, .79], [.33, .79]], coat);
  if (!back) {
    const m = M.thin ? .035 : .09; if (M.cross) { line(g, [[.5, .57], [.5, .7]], '#c81e34', .05); line(g, [[.43, .62], [.57, .62]], '#c81e34', .05); } else poly(g, [[.5 - m, .5], [.5 + m, .5], [.5 + m * .6, .79], [.5 - m * .6, .79]], M.mid);
    if (M.buttons) for (const k of [-1, 1]) for (const y of [.6, .68]) disc(g, .5 + k * .12, y, .022, .022, '#e8ecf4');
  }
  if (M.belt) line(g, [[.34, .74], [.66, .74]], M.belt, .05);
  for (const k of [-1, 1]) { const ax = .5 + k * .3 + s * .1, ay = .66 - k * step * .05; line(g, [[.5 + k * .25, .54], [ax, ay]], K.sleeve[1], .12); disc(g, ax, ay + .05, .05, .05, K.skin[1]); if (M.epaul) line(g, [[.5 + k * .2, .51], [.5 + k * .3, .52]], '#f2c14e', .06); }
  if (back) cape();
  gear(g, .5 + (dx < 0 ? -1 : 1) * .32, .7, dx < 0 ? -1 : 1, dil);
  const o = dx * .05;
  if (M.long) box(g, .245, .1, .51, .43, .14, hair); else for (const k of [-1, 1]) disc(g, .5 + k * .225, .33, .04, .06, K.skin[1]);
  if (M.neck) line(g, [[.36, .52], [.64, .52]], M.neck, .07);
  box(g, .285, .1, .43, .42, .16, back ? hair : K.skin[0]);
  if (!back) {
    if (K.beard || K.stubble) poly(g, [[.29, .36], [.39, .39], [.61, .39], [.71, .36], [.68, .47], [.58, .52], [.42, .52], [.32, .47]], K.beard ? K.beard[1] : 'rgba(38,24,30,.28)');
    if (K.goatee) line(g, [[.5 + o, .47], [.5 + o, .51]], K.goatee, .05);
    if (K.blush) for (const k of [-1, 1]) disc(g, .5 + k * .15, .39, .04, .025, 'rgba(232,96,86,.55)');
    for (const k of [-1, 1]) { disc(g, .5 + k * .095 + o, .31, .035, .045, '#1a1014'); line(g, [[.5 + k * .045 + o, .24], [.5 + k * .15 + o, .235]], K.brow, .035); }
    if (K.stache) line(g, K.stache === 'pala' || K.stache === 'curl' ? [[.37 + o, .39], [.42 + o, .425], [.5 + o, .395], [.58 + o, .425], [.63 + o, .39]] : [[.41 + o, .43], [.44 + o, .405], [.5 + o, .395], [.56 + o, .405], [.59 + o, .43]], K.stacheCol, K.stache === 'pala' ? .05 : .032);
    else line(g, [[.46 + o, .44], [.5 + o, .45], [.54 + o, .44]], '#a05a50', .022);
  }
  poly(g, [[.27, .32], [.24, .13], [.36, .01], [.56, -.03], [.73, .04], [.77, .18], [.73, .32], [.7, .19], [.52, .18], [.36, .13], [.31, .2]], hair);
  line(g, [[.38, .08], [.52, .1], [.66, .09]], K.hair[0], .025);
  M.hat?.(g);
}

function drawSwimmer(g) { // göğsüne kadar suda, kulaç atar
  const p = player, k = clock * (p.moving ? 9 : 3), side = p.dx || 0;
  for (let i = 0; i < 2; i++) { const q = (clock * .8 + i * .5) % 1; g.strokeStyle = `rgba(235,255,250,${(1 - q) * .6})`; g.lineWidth = .04; g.beginPath(); g.ellipse(.5, .74, .3 + q * .26, .13 + q * .13, 0, 0, 6.2832); g.stroke(); }
  if (p.moving) for (let i = 1; i < 4; i++) disc(g, .5 - p.dx * i * .2 + Math.sin(k + i * 2) * .06, .74 - p.dy * i * .18, .1 - i * .018, .06 - i * .01, 'rgba(240,255,252,.6)');
  g.save(); g.beginPath(); g.rect(-.5, -1, 2, 1.76); g.clip(); g.translate(0, .15 + Math.sin(k * .5) * .02); hero(g, { dx: p.dx, dy: p.dy, step: 0, t: clock }); g.restore();
  for (const s of [-1, 1]) { // kollar
    const a = Math.sin(k + (s > 0 ? 3.14 : 0)), x = .5 + s * .31 + side * a * .13, y = .67 - Math.max(0, a) * .2 + p.dy * a * .07;
    line(g, [[.5 + s * .19, .68], [x, y]], '#33436b', .11); disc(g, x, y, .065, .065, '#e6b58c'); if (a < -.2) disc(g, x, .74, .12, .045, 'rgba(240,255,252,.7)');
  }
  gear(g, .5 + .3 * (side || 1), .58, side || 1); // suda da elinden bırakmaz
  disc(g, .5, .78, .3, .055, 'rgba(120,215,215,.85)'); disc(g, .5, .775, .24, .03, 'rgba(240,255,252,.6)');
}


return { DUOS, nameOf, mini: hero, big: (g, id, { pose, ...o }) => heCel(g, { ...o, pose: EM[pose], who: COUPLES[id].he }), swim: (g, id) => { duo = id; drawSwimmer(g); } };
})();
const FIGHTERS = ['emrah', ...GUESTS.DUOS];
const myFighter = () => 'emrah';
const fighterName = id => id === 'emrah' ? (tongue === 'ru' ? 'Эмрах' : 'Emrah') : GUESTS.nameOf(id);
const fighterMini = (g, id, o) => id === 'emrah' ? hero(g, o) : GUESTS.mini(g, { ...o, dil: id }); // tahtadaki küçük hali
const fighterBig = (g, id, { pose = 'stand', ...o }) => id === 'emrah' ? emrahCel(g, { ...o, pose: EM[pose] }) : GUESTS.big(g, id, { pose, ...o }); // ayakları (0,0)'da, boyu 215
const fighterSwim = (g, id) => id === 'emrah' ? drawSwimmer(g) : GUESTS.swim(g, id);
