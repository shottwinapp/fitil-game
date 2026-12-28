'use strict';
/* ---------- Ses ve müzik: dosya yok, hepsi burada bestelenip üretilir ---------- */
let audio, songBus = null;
function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return Promise.resolve();
  audio ||= new AC();
  return audio.state === 'running' ? Promise.resolve() : audio.resume().catch(() => {});
}

const VOICES = {
  pluck: { type: 'triangle', attack: .005, hold: 0, cut: 5000 },
  lead: { type: 'square', attack: .015, hold: .6, cut: 2200 },
  pad: { type: 'sawtooth', attack: .12, hold: .8, cut: 900 },
  bass: { type: 'sawtooth', attack: .008, hold: .4, cut: 420 },
};

// Nota: [saniye, midi, süre, ses, şiddet]; ses 'drum' ise davul
function playSong(notes) {
  stopSong();
  if (!audio || audio.state !== 'running') return;
  const bus = songBus = audio.createGain(), t0 = audio.currentTime + .05;
  bus.gain.value = .8;
  bus.connect(audio.destination);
  for (const [at, midi, dur, voice, vol] of notes) {
    const t = t0 + at, o = audio.createOscillator(), g = audio.createGain();
    if (voice === 'drum') {
      o.type = 'sine';
      o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(38, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(bus);
    } else {
      const v = VOICES[voice], lp = audio.createBiquadFilter();
      o.type = v.type; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
      lp.type = 'lowpass'; lp.frequency.value = v.cut;
      g.gain.setValueAtTime(.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + v.attack);
      if (v.hold) g.gain.setValueAtTime(vol, t + Math.max(v.attack, dur * v.hold));
      g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(lp).connect(g).connect(bus);
    }
    o.start(t); o.stop(t + dur + .02);
  }
}
function stopSong() {
  if (!songBus) return;
  const bus = songBus; songBus = null;
  bus.gain.setTargetAtTime(0, audio.currentTime, .06);
  setTimeout(() => bus.disconnect(), 400);
}

function songKidnap() {
  const n = [];
  // Sakin gece: hafif ninni
  [62, 66, 69, 74, 73, 69, 66, 69, 67, 71, 74, 78, 76, 74, 71, 69].forEach((m, i) => n.push([i * .25, m, .7, 'pluck', .16]));
  // Kaçırılma: hızlanan bas, yükselen gergin akorlar
  const run = [38, 38, 45, 38, 44, 38, 43, 42];
  for (let i = 0; i < 28; i++) {
    n.push([4 + i * .2, run[i % 8], .22, 'bass', .3]);
    if (i % 2 === 0) n.push([4 + i * .2, 0, .16, 'drum', .5]);
  }
  [[62, 65, 68], [63, 66, 69], [65, 68, 71], [66, 69, 72]].forEach((c, i) => c.forEach(m => n.push([4 + i * 1.4, m, 1.35, 'pad', .1])));
  [80, 79, 77, 74, 81, 80, 77, 75].forEach((m, i) => n.push([4.1 + i * .7, m, .34, 'lead', .06]));
  // Yemin: kararlı, yükselen ezgi
  [[62, .3], [62, .15], [65, .45], [69, .6], [67, .3], [65, .3], [64, .3], [67, .6], [69, 1.4]]
    .reduce((t, [m, d]) => { n.push([t, m, d * 1.05, 'lead', .09], [t, m - 12, d, 'pluck', .16]); return t + d; }, 9.6);
  [[38, 57, 62, 65], [34, 58, 62, 65], [36, 55, 60, 64], [38, 57, 62, 66]].forEach((c, i) =>
    c.forEach((m, j) => n.push([9.6 + i * 1.05, m, i === 3 ? 1.5 : 1.05, j ? 'pad' : 'bass', j ? .07 : .25])));
  for (let i = 0; i < 14; i++) n.push([9.6 + i * .3, 0, .18, 'drum', i % 2 ? .25 : .5]);
  return n;
}

function songClimb(up) {
  const n = [];
  [[52, 59, 64, 67], [48, 55, 60, 64], [50, 57, 62, 66], [55, 62, 67, 71]].forEach((c, b) => {
    for (let i = 0; i < 6; i++) n.push([b * 1.2 + i * .2, c[[0, 1, 2, 3, 2, 1][i]] + up, .3, 'pluck', .16]);
    n.push([b * 1.2, c[0] - 12 + up, 1.1, 'bass', .24]);
    for (let i = 0; i < (up ? 6 : 3); i++) n.push([b * 1.2 + i * (up ? .2 : .4), 0, .14, 'drum', .38]);
  });
  [[64, .4], [67, .2], [71, .6], [72, .4], [71, .2], [67, .6], [69, .4], [74, .2], [78, .6], [79, 1.3]]
    .reduce((t, [m, d]) => { n.push([t, m + up, d, 'lead', .08]); return t + d; }, 0);
  return n;
}

function songReunion() {
  const n = [], beat = .3;
  const chords = [[43, 59, 62], [48, 60, 64], [43, 59, 62], [50, 57, 66], [40, 59, 64], [48, 60, 64], [50, 57, 66], [43, 59, 62],
    [48, 60, 64], [43, 59, 62], [50, 57, 66], [40, 59, 64], [48, 60, 64], [50, 57, 66], [43, 59, 62]];
  const tune = [[71, 1], [74, 1], [79, 1], [76, 2], [72, 1], [74, 1], [71, 1], [67, 1], [69, 3], [71, 1], [76, 1], [79, 1], [84, 2], [79, 1],
    [78, 1], [76, 1], [74, 1], [79, 3], [76, 1], [79, 1], [84, 1], [83, 2], [79, 1], [81, 1], [78, 1], [74, 1], [76, 3],
    [84, 1], [83, 1], [81, 1], [78, 1], [81, 1], [86, 1], [91, 5]];
  chords.forEach(([b, x, y], i) => {
    const t = i * beat * 3;
    n.push([t, b, .8, 'bass', .22], [t, 0, .15, 'drum', .3]);
    for (const k of [1, 2]) n.push([t + k * beat, x, .25, 'pluck', .11], [t + k * beat, y, .25, 'pluck', .11]);
  });
  tune.reduce((t, [m, d]) => { n.push([t, m, d * beat * 1.1, 'pluck', .24], [t, m - 12, d * beat, 'lead', .04]); return t + d * beat; }, 0);
  return n;
}

/* ---------- Sahneler: oyun içinde canlı çizilir. Dünya 9 birim yüksek, x=0 ortada ---------- */
const mix = (a, b, p) => a + (b - a) * p;
const ease = (t, from, to) => { const p = Math.max(0, Math.min(1, (t - from) / (to - from))); return p * p * (3 - 2 * p); };
const rnd = i => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };

// Ayakları (x, y) noktasına basan karakter
function put(g, x, y, size, draw, opts) {
  g.save(); g.translate(x - size / 2, y - size * .93); g.scale(size, size); draw(g, opts); g.restore();
}
function sky(g, W, top, bottom) {
  const r = g.createLinearGradient(0, 0, 0, 9);
  r.addColorStop(0, top); r.addColorStop(1, bottom);
  g.fillStyle = r; g.fillRect(-W / 2, 0, W, 9);
}
function stars(g, W, t, alpha = 1) {
  for (let i = 0; i < 60; i++) {
    g.globalAlpha = alpha * (.35 + .4 * Math.abs(Math.sin(t * 1.5 + i)));
    g.fillStyle = '#fff'; g.fillRect((rnd(i) - .5) * W, rnd(i + 99) * 6, .04, .04);
  }
  g.globalAlpha = 1;
}
function hills(g, W, y, color, seed) {
  const pts = [[-W / 2, 9]];
  for (let x = -W / 2; x <= W / 2 + 1; x += 1) pts.push([x, y + Math.sin(x * .6 + seed) * .4 + Math.sin(x * 1.7 + seed) * .15]);
  pts.push([W / 2 + 1, 9]);
  poly(g, pts, color);
}
function glow(g, x, y, r, rgb, a = .5) {
  const c = g.createRadialGradient(x, y, 0, x, y, r);
  c.addColorStop(0, `rgba(${rgb},${a})`); c.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function heart(g, x, y, s, color) {
  g.beginPath(); g.moveTo(x, y + s);
  g.bezierCurveTo(x - s * 1.6, y - s * .1, x - s * .7, y - s * 1.1, x, y - s * .3);
  g.bezierCurveTo(x + s * .7, y - s * 1.1, x + s * 1.6, y - s * .1, x, y + s);
  g.fillStyle = color; g.fill();
}

// Üç katlı harabe; (x, y) taban ortası, h bir katın yüksekliği. done: geçilen kat sayısı
const FLOOR_TINT = ['#a8508f', '#4a93bd', '#c9562b'];
function tower(g, x, y, h, done, t) {
  g.save(); g.translate(x, y); g.scale(h, h);
  poly(g, [[-2, 0], [-1.7, -.25], [1.6, -.2], [2.1, 0]], '#1a1430');
  for (let i = 0; i < 3; i++) {
    const w = 1.35 - i * .22, b = -i, lit = i < done;
    poly(g, [[-w, b], [-w + .06, b - .86], [-w - .06, b - 1], [w + .06, b - 1], [w - .06, b - .86], [w, b]], '#3d3459');
    poly(g, [[-w + .14, b - .06], [-w + .16, b - .84], [w - .16, b - .84], [w - .14, b - .06]], '#1c1531');
    g.globalAlpha = lit ? .75 : .3;
    poly(g, [[-w + .14, b - .06], [-w + .16, b - .84], [w - .16, b - .84], [w - .14, b - .06]], FLOOR_TINT[i]);
    g.globalAlpha = 1;
    for (const c of [-.5, .5]) poly(g, [[c * w - .06, b - .06], [c * w - .05, b - .84], [c * w + .05, b - .84], [c * w + .06, b - .06]], '#3d3459');
    // Merdiven bir sağa bir sola çıkar
    const s = i % 2 ? -1 : 1;
    for (let k = 0; k < 7; k++) { g.fillStyle = '#6b5f8c'; g.fillRect(s * mix(-w + .3, w - .3, k / 6) - .1, b - .08 - k * .14, .2, .04); }
  }
  // Tepedeki hücre ve kırık çatı
  poly(g, [[-.6, -3], [-.56, -3.95], [-.3, -4.15], [-.1, -3.98], [.2, -4.35], [.56, -3.95], [.6, -3]], '#3d3459');
  poly(g, [[-.38, -3.03], [-.38, -3.65], [0, -3.88], [.38, -3.65], [.38, -3.03]], '#ffcf73');
  g.restore();
}
function towerCell(g, x, y, h, t, scared) {
  put(g, x, y - 3.03 * h, h * .72, princess, { t, arms: scared ? 0 : .6 + Math.sin(t * 7) * .4, scared });
  for (let i = -2; i <= 2; i++) line(g, [[x + i * .15 * h, y - 3.03 * h], [x + i * .15 * h, y - 3.66 * h]], '#241b3d', .035 * h);
}
// Fitil'in p (0..1) ilerledikçe i. kat merdivenindeki yeri
function stairPos(i, p) {
  const w = 1.35 - i * .22, s = i % 2 ? -1 : 1;
  return [s * mix(-w + .3, w - .3, p), -i - .08 - p * .86];
}

function sceneKidnap(g, W, t) {
  if (t < 7) {
    const dark = ease(t, 3.6, 4.6);
    if (t > 4) g.translate(Math.sin(t * 47) * .06, Math.cos(t * 53) * .05);
    sky(g, W + 1, dark > .5 ? '#0c0718' : '#2a1b56', dark > .5 ? '#3d1530' : '#c25f7d');
    stars(g, W, t, 1 - dark * .6);
    disc(g, 4.6, 2, .9, .9, dark > .5 ? '#d9604a' : '#fff0cf');
    hills(g, W, 6, '#2b1b4a', 1); hills(g, W, 6.8, '#1e1338', 4);
    // Saray terası
    g.fillStyle = '#4a3b70'; g.fillRect(-W / 2 - 1, 7.6, W + 2, 2);
    g.fillStyle = '#6b5a96'; g.fillRect(-W / 2 - 1, 7.45, W + 2, .2);
    for (let x = -10; x <= 10; x += 1.2) { g.fillStyle = '#5a4a85'; g.fillRect(x - .12, 6.7, .24, .8); }
    g.fillStyle = '#6b5a96'; g.fillRect(-W / 2 - 1, 6.55, W + 2, .2);
    const lift = ease(t, 5.2, 7), dive = ease(t, 4, 5.1);
    const px = 1.1 + lift * 5, py = 7.5 - lift * 8;
    glow(g, px, py - 1, 2.2, '255,214,120', .4);
    put(g, px, py, 2.2, princess, { t, arms: t > 4 ? .9 : .15, scared: t > 4 });
    if (t > 3.8) {
      const mx = lift ? px : mix(9, 1.1, dive), my = lift ? py - 1.4 : mix(-2, 6.1, dive);
      put(g, mx, my + .9, 3.6, moth, { t });
    }
    const chase = ease(t, 5.3, 6.4);
    put(g, -1.6 + chase * 3, 7.5 - Math.sin(chase * 3.14) * .9, 2.2, hero, { dx: t > 1 ? 1 : 0, t, step: chase % 1 ? Math.sin(t * 16) : 0 });
  } else if (t < 9.6) {
    const p = ease(t, 7, 9.2), flash = Math.sin(t * 31) > .9;
    sky(g, W, flash ? '#6a5a8f' : '#0c0718', '#3d1530');
    stars(g, W, t, .4);
    disc(g, -4.5, 2.2, 1.1, 1.1, '#d9604a');
    hills(g, W, 7, '#1e1338', 2);
    tower(g, 1, 8.6, 1.5, 0, t);
    if (p > .92) towerCell(g, 1, 8.6, 1.5, t, true);
    const x = mix(-8, 1, p), y = mix(6, 4, p) - Math.sin(p * 3.14) * 1.2;
    if (p <= .92) put(g, x, y + .6, 1.1, princess, { t, arms: .9, scared: true });
    put(g, x, p > .92 ? 3 : y + .1, 2.2, moth, { t });
  } else {
    const p = ease(t, 9.6, 14);
    sky(g, W, '#120d26', '#5b2a4f'); stars(g, W, t, .7);
    tower(g, 5, 8.2, 1.2 + p * .15, 0, t);
    hills(g, W, 7.4, '#1b1233', 3);
    glow(g, -2.4, 4, 5, '255,170,70', .25 + p * .25);
    put(g, -2.4, 8.9 + p * .2, 6 + p * .6, hero, { dx: 1, t, fire: 1 + ease(t, 10.4, 11) * 1.1 });
    for (let i = 0; i < 16; i++) {
      const a = (t * .5 + rnd(i)) % 1;
      g.globalAlpha = 1 - a; disc(g, -2.4 + (rnd(i + 7) - .5) * 5, 5 - a * 5, .06, .06, '#ffb84d');
    }
    g.globalAlpha = 1;
  }
}

function sceneClimb(from) {
  return (g, W, t) => {
    const p = ease(t, .7, 3.9), h = 1.75;
    sky(g, W, from === 1 ? '#160f33' : '#2b1030', from === 1 ? '#2f4a78' : '#a3402f');
    stars(g, W, t, .7);
    g.save();
    // Kamera Fitil'le birlikte yükselir
    const [sx, sy] = stairPos(from - 1, p), zoom = 1.25 + from * .15;
    g.translate(0, 5.2); g.scale(zoom, zoom); g.translate(0, -(8.6 + (sy - .75) * h));
    hills(g, W, 8, '#1b1233', from);
    tower(g, 0, 8.6, h, from, t);
    towerCell(g, 0, 8.6, h, t, false);
    const x = sx * h, y = 8.6 + sy * h, walking = p > 0 && p < 1;
    glow(g, x, y - .5, 1.6, '255,190,90', .5);
    put(g, x, y, 1.15, hero, { dx: walking ? (from % 2 ? 1 : -1) : 0, t, step: walking ? Math.sin(t * 16) : 0 });
    if (t > 3) heart(g, .5 * h, 8.6 - 3.7 * h - (t - 3) * .25, .13, '#ff7a94');
    g.restore();
  };
}

function sceneReunion(g, W, t) {
  if (t < 9) {
    const free = t > 2.4, meet = ease(t, 3.2, 5);
    sky(g, W, '#2b1a3f', '#6b3348');
    for (let y = 0; y < 8; y++) for (let x = -11; x < 11; x++) box(g, x + (y % 2) * .5 + .04, y + .04, .92, .92, .08, 'rgba(20,12,36,.35)');
    // Pencereden doğan güneş
    box(g, -1.3, 1, 2.6, 3.4, .5, '#f79a5b'); disc(g, 0, 4 - t * .16, .8, .8, '#fff0b8');
    glow(g, 0, 3, 6, '255,200,120', .15 + t * .03);
    g.fillStyle = '#2a1c40'; g.fillRect(-W / 2, 7.6, W, 2);
    const hx = mix(-W / 2 - 1, -3.2, ease(t, 0, 1.6)) + meet * 2.6, px = 3.2 - meet * 2.6;
    const run = (t < 1.6 || (t > 3.2 && t < 5)) ? Math.sin(t * 16) : 0, bob = t > 5 ? Math.abs(Math.sin(t * 4)) * .12 : 0;
    put(g, px, 7.8 - bob, 2.7, princess, { t, arms: t > 5 ? .35 : free ? .8 : .1 });
    put(g, hx, 7.8 - bob, 2.7, hero, { dx: 1, t, step: run });
    if (!free) {
      for (let i = -2; i <= 2; i++) line(g, [[3.2 + i * .6, 7.8], [3.2 + i * .6, 4.6]], '#8f7be0', .13);
      line(g, [[1.9, 4.6], [3.2, 3.8], [4.5, 4.6]], '#8f7be0', .16);
    } else if (t < 3.6) {
      const a = t - 2.4;
      g.globalAlpha = 1 - a / 1.2;
      for (let i = 0; i < 26; i++) {
        const x = 3.2 + (rnd(i) - .5) * (2.6 + a * 6), y = 4.6 + rnd(i + 50) * 3 + a * a * 2 - a * 2;
        poly(g, [[x, y - .16], [x + .1, y], [x, y + .16], [x - .1, y]], '#c9bcff');
      }
      g.globalAlpha = 1;
    }
    if (t > 5) for (let i = 0; i < 9; i++) {
      const a = (t * .35 + rnd(i)) % 1;
      g.globalAlpha = (1 - a) * ease(t, 5, 5.6); heart(g, (rnd(i + 20) - .5) * 5, 5.6 - a * 4.5, .16 + rnd(i) * .16, i % 2 ? '#ff7a94' : '#ffd766');
    }
    g.globalAlpha = 1;
  } else {
    const p = ease(t, 9, 14);
    sky(g, W, '#4a6fc2', '#ffc27a');
    disc(g, 0, 6.2 - p * 2, 1.7, 1.7, '#fff3c4'); glow(g, 0, 6.2 - p * 2, 7, '255,236,170', .6);
    hills(g, W, 6.4, '#8a5f9e', 1); hills(g, W, 7.1, '#5d4486', 4);
    tower(g, 5.6, 7.8, .8, 3, t);
    g.fillStyle = '#3a2c62'; g.fillRect(-W / 2, 7.9, W, 2);
    put(g, -.85, 8.1, 2.5, hero, { t }); put(g, .85, 8.1, 2.5, princess, { t, arms: .1 });
    heart(g, 0, 5.1 + Math.sin(t * 4) * .1, .3, '#ff5f80');
    for (let i = 0; i < 36; i++) {
      const y = (rnd(i) * 9 + t * (.7 + rnd(i + 5))) % 9;
      disc(g, (rnd(i + 30) - .5) * W + Math.sin(t + i) * .4, y, .07, .045, ['#ff9fb4', '#ffe08a', '#ffffff'][i % 3]);
    }
  }
}

const SCENES = {
  intro: {
    dur: 14, song: songKidnap, draw: sceneKidnap,
    text: [[0, 'Işık Ülkesi’nde sakin bir gece…'], [4, 'Güve Lordu, Prenses Şafak’ı kaçırdı!'], [7, 'Onu üç katlı harabenin tepesine hapsetti.'], [9.6, 'Fitil yemin etti: “Işığını geri getireceğim.”']],
  },
  climb1: { dur: 5, song: () => songClimb(0), draw: sceneClimb(1), text: [[0, '1. kat geçildi! Prensese 2 kat kaldı.']] },
  climb2: { dur: 5, song: () => songClimb(3), draw: sceneClimb(2), text: [[0, '2. kat geçildi! Şafak hemen yukarıda.']] },
  finale: {
    dur: 14, song: songReunion, draw: sceneReunion,
    text: [[0, 'Güve Lordu yenildi, son kapı açıldı.'], [2.4, 'Kafes kırıldı!'], [5, '“Geleceğini biliyordum, Fitil.”'], [9, 'Ve Işık Ülkesi’ne yeniden sabah oldu. SON']],
  },
};

function drawScene(g, w, h, name, t) {
  const s = SCENES[name], u = h / 9;
  g.save();
  g.beginPath(); g.rect(0, 0, w, h); g.clip();
  g.translate(w / 2, -h * .045); g.scale(u, u); // alt bant ayakları kesmesin
  s.draw(g, w / u, t);
  g.restore();
  // Sinema bantları, yazı, açılış ve kapanış kararması
  g.fillStyle = '#07040f'; g.fillRect(0, 0, w, h * .07); g.fillRect(0, h * .86, w, h * .14 + 1);
  const line = s.text.filter(([at]) => at <= t).pop()[1];
  g.font = `600 ${Math.round(Math.min(h * .058, w * .036))}px ui-rounded, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  g.textAlign = 'center'; g.fillStyle = '#fff4dc'; g.fillText(line, w / 2, h * .94);
  const fade = Math.max(1 - t / .4, (t - s.dur + .5) / .5, 0);
  if (fade) { g.globalAlpha = Math.min(1, fade); g.fillStyle = '#07040f'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
}
