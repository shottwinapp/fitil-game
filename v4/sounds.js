'use strict';
/* Hayvan ve muhafız sesleri: kükreme, uluma ve "dur" bağırışı. Hazır kayıt yok; gırtlak titreşimi ve ağız yankıları burada hesaplanır, bir kez üretilip saklanır */
const VOX = 24000, VOX_STEP = 48; // örnek hızı; kaç örnekte bir ayar yenilenir
function resonator() { // ağız boşluğunun tek yankısı
  let a = 0, b = 0, c = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return {
    set(f, w) { const r = Math.exp(-Math.PI * w / VOX); b = 2 * r * Math.cos(2 * Math.PI * f / VOX); c = r * r; a = (1 - c) / 2; },
    run(x) { const y = a * (x - x2) + b * y1 - c * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; },
  };
}
const along = (points, t) => { // [saniye, değer] noktaları arasında düz geçiş
  const i = points.findIndex(p => p[0] > t);
  if (i < 0) return points[points.length - 1][1];
  if (!i) return points[0][1];
  const [t0, v0] = points[i - 1], [t1, v1] = points[i];
  return v0 + (v1 - v0) * (t - t0) / (t1 - t0);
};
const hush = () => Math.random() * 2 - 1;
function evened(d, drive = 1) { // en yüksek yeri hep aynı olsun
  let top = 0;
  for (const v of d) top = Math.max(top, Math.abs(v));
  for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] / top * drive) / Math.tanh(drive) * .95;
  return d;
}

function makeRoar() { // kral: kısa bir inilti kükremeye açılır, uzun uzun hırlar, ardından iki derin homurtu
  const d = new Float32Array(VOX * 3.3), F = Array.from({ length: 6 }, resonator);
  const pitch = [[0, 72], [.18, 118], [.42, 205], [.85, 188], [1.3, 128], [1.75, 74], [1.98, 62], [2.07, 118], [2.25, 84], [2.45, 60], [2.56, 104], [2.8, 70], [3.1, 52]];
  const loud = [[0, 0], [.14, .3], [.36, 1], [.95, .95], [1.35, .6], [1.8, .12], [1.98, .02], [2.07, .6], [2.25, .3], [2.47, .02], [2.56, .45], [2.8, .16], [3.05, 0]];
  const mouth = [[0, 300], [.2, 420], [.42, 680], [.95, 620], [1.4, 450], [1.8, 320], [2.08, 470], [2.4, 320], [2.58, 440], [3, 300]]; // ağız açılır ve kapanır
  const wild = [[0, .2], [.3, .35], [.46, .9], [1.2, .75], [1.8, .5], [3, .6]]; // ses tellerinin düzensizliği: gerçek kükreme hiç temiz titreşmez
  let p = 0, odd = 0, slip = 1, power = 1, open = .5, was = 0, f0 = 0, v = 0, c = 0, rattle = 0, pace = 27;
  for (let i = 0; i < d.length; i++) {
    const t = i / VOX;
    if (i % VOX_STEP === 0) {
      const m = along(mouth, t);
      f0 = along(pitch, t); v = along(loud, t); c = along(wild, t); pace += (27 - pace) * .02 + hush() * 1.1;
      F[0].set(m, 150); F[1].set(m * 1.75 + 120, 240); F[2].set(m * 1.6 + 950, 380); F[3].set(2750, 550); F[4].set(3900, 900); F[5].set(130, 110);
    }
    p += f0 * slip / VOX; rattle += pace / VOX;
    if (p >= 1) { p -= 1; odd ^= 1; slip = 1 + hush() * .2 * c; power = (1 - Math.random() * .55 * c) * (odd ? 1 - .5 * c : 1); open = .4 + Math.random() * .22; } // her titreşim başka uzunlukta ve güçte
    const q = p / open, flow = q < 1 ? q * q * (1 - q) * 6.75 * power : 0, s = (flow - was) * 9 + hush() * (.05 + flow * .8) * (.35 + c * .55); // tellerin sert kapanışı ve arasından kaçan soluk
    was = flow;
    const throat = 1 - .45 * c * (.5 + .5 * Math.sin(rattle * 6.2832)); // boğazın hırıltısı
    d[i] = (F[0].run(s) * 1.6 + F[1].run(s) * 1.3 + F[2].run(s) * .9 + F[3].run(s) * .55 + F[4].run(s) * .3 + F[5].run(s) * .9) * v * throat;
  }
  evened(d, 2.6);
  for (const [s, k] of [[.09, .2], [.21, .14], [.38, .08]]) for (let n = Math.floor(s * VOX), i = d.length - 1; i >= n; i--) d[i] += d[i - n] * k; // açık alanda yankı
  return evened(d);
}

function makeHowl() { // reis başlar, iki kurt ona katılır; bahçede yankılanır
  const d = new Float32Array(VOX * 4.1);
  const wolf = (at, k, len, vol) => {
    const pitch = [[0, 330], [.14, 430], [.42, 640], [.62, 655], [1.5, 610], [1.85, 520], [2.3, 330]], loud = [[0, 0], [.12, .5], [.45, 1], [1.5, .85], [2, .35], [2.3, 0]], air = resonator(), n = Math.floor(2.3 * len * VOX), from = Math.floor(at * VOX);
    let p = 0, f = 0, v = 0, drift = 0;
    for (let i = 0; i < n && from + i < d.length; i++) {
      const t = i / VOX / len;
      if (i % VOX_STEP === 0) { drift = drift * .97 + hush() * .0025; f = along(pitch, t) * k * (1 + drift + Math.sin(i / VOX * 33) * .011 * Math.min(1, t)); v = along(loud, t) * vol; air.set(f * 2, 500); }
      p += f / VOX * 6.2832;
      d[from + i] += (Math.sin(p) + Math.sin(p * 2) * .5 * v + Math.sin(p * 3) * .2 * v + Math.sin(p * 4) * .07 + air.run(hush()) * .45) * v;
    }
  };
  wolf(0, 1, 1.1, 1); wolf(.7, 1.19, .95, .5); wolf(1.15, .84, 1, .45);
  for (const [s, k] of [[.19, .3], [.37, .18]]) for (let n = Math.floor(s * VOX), i = d.length - 1; i >= n; i--) d[i] += d[i - n] * k;
  for (let i = 0, n = VOX * .3; i < n; i++) d[d.length - 1 - i] *= i / n;
  return evened(d);
}

function makeEagle() { // yırtıcı çığlık: bir anda tizleşir, çatallanarak iner, sonunda boğazda hırlar
  const d = new Float32Array(VOX * 1.35), body = resonator(), edge = resonator(), air = resonator();
  const pitch = [[0, 1500], [.05, 2900], [.16, 3150], [.5, 2750], [.9, 2150], [1.2, 1500], [1.3, 1250]], loud = [[0, 0], [.03, .7], [.12, 1], [.6, .9], [1, .5], [1.28, .06], [1.35, 0]];
  let p = 0, f = 0, v = 0, wild = 0;
  body.set(2700, 1900); edge.set(4600, 1500);
  for (let i = 0; i < d.length; i++) {
    const t = i / VOX;
    if (i % 12 === 0) { wild = wild * .86 + hush() * .018; f = along(pitch, t) * (1 + wild + Math.sin(t * 6.2832 * 74) * (.018 + t * .035)); v = along(loud, t); air.set(f * 1.05, 700); }
    p += f / VOX * 6.2832;
    const rasp = .6 + .4 * Math.sin(t * 6.2832 * 74 + 1) * Math.min(1, .5 + t), s = Math.tanh((Math.sin(p) + Math.sin(p * .5) * (.25 + t * .45) + Math.sin(p * 1.5) * .25 + Math.sin(p * 2) * .3) * 1.8) * rasp;
    d[i] = (s * .6 + body.run(s) * .7 + edge.run(s) * .6 + air.run(hush()) * .9) * v;
  }
  return evened(d, 1.3);
}

/* Bağırış: harf harf. F ağzın üç yankısı; v gırtlak, h soluk, n hışırtı [yer, genişlik, şiddet], tril r'nin titremesi */
const PHONES = {
  a: { F: [780, 1280, 2600], v: 1 }, o: { F: [520, 900, 2500], v: 1 }, O: { F: [710, 1120, 2550], v: 1 }, u: { F: [340, 800, 2350], v: 1 }, e: { F: [500, 1500, 2500], v: .6 }, i: { F: [300, 2250, 3000], v: .7 },
  l: { F: [380, 1050, 2700], v: .55 }, r: { F: [430, 1350, 1850], v: .8, tril: 1 }, R: { F: [430, 1500, 2300], v: .06, n: [3000, 1100, .3] },
  h: { F: [780, 1280, 2600], v: 0, h: .9 }, s: { F: [500, 1000, 2500], v: 0, n: [6300, 1500, .7] }, _: { v: 0 },
  t: { v: 0, n: [4300, 1700, 1.2] }, p: { v: 0, n: [900, 700, .5] }, D: { F: [250, 1500, 2600], v: .22 }, d: { v: .3, n: [3700, 1600, .7] },
};
const SHOUTS = { // o dilin "dur"u: [harf, saniye]
  tr: [['D', .06], ['d', .015], ['u', .85], ['r', .2], ['R', .13]],
  en: [['s', .16], ['_', .06], ['t', .018], ['O', .6], ['_', .09], ['p', .03]],
  de: [['h', .09], ['a', .6], ['l', .16], ['_', .06], ['t', .06]],
  fr: [['a', .65], ['l', .16], ['_', .06], ['t', .04], ['e', .14]],
  es: [['a', .5], ['l', .12], ['_', .05], ['t', .02], ['o', .45]],
  it: [['a', .7], ['l', .17], ['_', .06], ['t', .06]],
  ru: [['s', .15], ['_', .05], ['t', .02], ['o', .65], ['i', .22]],
};
SHOUTS.pt = SHOUTS.es; SHOUTS.nl = SHOUTS.de;
function makeShout(lang) {
  const word = SHOUTS[lang] || SHOUTS.en, all = word.reduce((s, w) => s + w[1], 0), d = new Float32Array(Math.ceil(VOX * (all + .12))), F = [resonator(), resonator(), resonator()], air = resonator(), air2 = resonator(), high = resonator();
  const first = word.map(w => PHONES[w[0]]).find(q => q.F && q.v > .5);
  let k = -1, end = 0, now = null, f = [...first.F], v = 0, h = 0, n = 0, last = 0, p = 0, f0 = 0, shake = 0, V = 0, H = 0, N = 0;
  high.set(3500, 350);
  for (let i = 0; i < d.length; i++) {
    const t = i / VOX;
    if (i % VOX_STEP === 0) {
      while (t >= end && k < word.length) { k++; now = word[k] ? PHONES[word[k][0]] : { v: 0 }; end += word[k]?.[1] ?? 9; if (now.n) { air.set(now.n[0], now.n[1]); air2.set(now.n[0] * 1.15, now.n[1]); } }
      const to = now.F || word.slice(k).map(w => PHONES[w[0]].F).find(Boolean) || f; // kapanışta ağız sonraki harfe hazırlanır
      f = f.map((x, j) => x + (to[j] - x) * .09); f.forEach((x, j) => F[j].set(x, [95, 120, 190][j]));
      shake = shake * .9 + hush() * .006; f0 = along([[0, 185], [all * .3, 255], [all * .7, 235], [all, 165]], t) * (1 + shake + Math.sin(t * 38) * .008);
      v = now.v * (now.tril ? .55 + .45 * Math.sin(t * 165) : 1); h = now.h || 0; n = now.n ? now.n[2] : 0;
    }
    V += (v - V) * .006; H += (h - H) * .004; N += (n - N) * .02;
    p += f0 / VOX;
    const q = p % 1, s = (q < .55 ? 1 - 3.64 * q : 2.2 * (q - 1)) * V + hush() * (.07 * V + .5 * H); // boğazdan, zorlanmış ses
    const x = s - last * .86; last = s; // bağırınca tizler öne çıkar
    d[i] = F[0].run(x) + F[1].run(x) + F[2].run(x) * .6 + high.run(x) * .45 + air2.run(air.run(hush())) * N * 1.1;
  }
  return evened(d, 1.6);
}

const MAKERS = { lion: makeRoar, wolf: makeHowl, eagle: makeEagle, halt: () => makeShout(tongue) }, made = {};
const voxOf = name => made[name === 'halt' ? name + tongue : name] ||= MAKERS[name]();
function voxAt(dest, t, name, vol, rate = 1) {
  const d = voxOf(name), n = audio.createBufferSource(), g = audio.createGain();
  n.buffer = audio.createBuffer(1, d.length, VOX); n.buffer.getChannelData(0).set(d);
  n.playbackRate.value = rate; g.gain.value = vol;
  n.connect(g).connect(dest); n.start(t);
}
function voxNow(name, vol, side = 0, rate = 1) { // side: sesin geldiği yan
  if (!conf.sound || !audio || audio.state !== 'running') return;
  let out = audio.destination;
  if (audio.createStereoPanner) { const p = audio.createStereoPanner(); p.pan.value = Math.max(-.7, Math.min(.7, side / 7)); p.connect(out); out = p; }
  voxAt(out, audio.currentTime, name, vol, rate);
}

/* Muhafız "dur"u telefonun kendi sesiyle, o dilin gerçek kelimesiyle bağırır; ses yoksa ya da geç kalırsa üretilen bağırış çalar */
let talks = true, primed = false, shouting = null; // shouting: tarayıcı konuşma bitmeden nesneyi silmesin
addEventListener('click', () => { // iPhone ilk konuşmayı ancak bir dokunuşla açar
  if (primed || !talk || !conf.sound) return;
  primed = true;
  const u = new SpeechSynthesisUtterance(' '); u.volume = 0; talk.speak(u);
}, true);
function shoutNow(vol, side, deep) {
  if (!conf.sound) return;
  const own = () => voxNow('halt', vol, side, deep), mine = talks && talk ? talk.getVoices().filter(v => v.lang.toLowerCase().startsWith(tongue)) : [];
  if (!mine.length) return own();
  const u = shouting = new SpeechSynthesisUtterance(TXT.shout);
  u.voice = mine.find(v => v.localService) || mine[0]; u.lang = u.voice.lang;
  u.rate = .7; u.pitch = deep * .75; u.volume = 1;
  let begun = false;
  u.onstart = () => { begun = true; };
  talk.cancel(); talk.speak(u);
  setTimeout(() => { if (begun || shouting !== u || mode !== 'play') return; talks = false; talk.cancel(); own(); }, 700);
}
