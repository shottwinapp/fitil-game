'use strict';
/* ---------- 1. Kaçırılma: suluboya açılış, 14 saniye ---------- */

const KIDNAP = [
  // Saray: günbatımı, bulutların ardından geçen gölge
  (g, W, t) => {
    const p = ease(t, -.6, 2.6), cam = { z: 1 + p * .2, fx: 1, fy: 5.2, x: p * .7 };
    deep(g, cam, .05, () => plate(g, W, 'duskSky'));
    deep(g, cam, .15, () => {
      g.save(); g.globalAlpha = .8 * ease(t, .15, .5); // ejderhanın bulutlardaki silueti
      g.translate(-7.5 + t * 7.6, 2.9 - Math.sin(t * 1.5) * .5);
      cel(g, 'shadow', [-2.6, -2.2, 5.2, 4], q => { q.save(); q.rotate(-.08); q.scale(-.0104, .0104); drake(q, { t, speed: 7 }); q.restore(); q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#5a3468'; q.fillRect(-5, -5, 10, 10); }, { ...SUN, r: .3 }); g.restore();
      g.translate(t * .12, 0); plate(g, W, 'duskClouds');
    });
    deep(g, cam, .28, () => plate(g, W, 'hillsFar'));
    deep(g, cam, .42, () => { plate(g, W, 'hillsMid'); g.translate(t * .3, 5.4); plate(g, W, 'mist'); });
    deep(g, cam, .7, () => {
      plate(g, W, 'castle');
      for (let i = 0; i < 9; i++) halo(g, -1.3 + (i % 5) * 1.05, 4.6 + (i % 3) * .7, .5, '255,196,110', .3 + Math.sin(t * 3 + i * 2) * .1);
      disc(g, -11 + t * 9, 7, 3.2, .5, rg(g, -11 + t * 9, 7, 3.2, 'rgba(43,33,69,.5)', 'rgba(43,33,69,0)')); // yere düşen gölge
    });
    deep(g, cam, 1, () => { g.save(); g.translate(-t * .4, 6.4); g.globalAlpha = .8; plate(g, W, 'mist'); g.restore(); });
    deep(g, cam, 1.35, () => plate(g, W, 'pinesNear'));
    deep(g, cam, 2.1, () => { g.rotate(Math.sin(t * 1.2) * .006); plate(g, W, 'leaves'); });
    halo(g, -6.4, 5.2, 7, '255,190,100', .3); motes(g, W, t, 22, '255,226,150', 2);
  },
  // Teras: sakin bir an, sonra rüzgâr ve ilk korku
  (g, W, t) => {
    const p = ease(t, 1.6, 4.3), fear = ease(t, 3.05, 3.5), gust = settle(t, 2.85, 3.5), cam = { z: 1 + p * .13, fx: 0, fy: 5.2, x: -.5 + p * .6 };
    deep(g, cam, .05, () => plate(g, W, 'duskSky')); deep(g, cam, .15, () => { g.translate(t * .15 - .6, 0); plate(g, W, 'duskClouds'); });
    deep(g, cam, .3, () => plate(g, W, 'hillsFar')); deep(g, cam, .45, () => { plate(g, W, 'hillsMid'); g.translate(t * .3, 5.1); plate(g, W, 'mist'); });
    deep(g, cam, .65, () => plate(g, W, 'garden'));
    deep(g, cam, .9, () => { plate(g, W, 'balustrade'); for (const x of [-4.4, 4.4]) halo(g, x, 4.5, 1.2, '255,205,120', .5 + Math.sin(t * 9 + x) * .06); });
    deep(g, cam, 1, () => {
      plate(g, W, 'terraceFloor');
      const L = { ...SUN, a: SUN.a * (1 - fear * .3) };
      const eFace = track(t, [[2, { ...CALM, smile: .8, look: .8, lid: 1 }], [3.02, { ...CALM, smile: .7, look: .8, up: -.2 }], [3.45, { ...CALM, smile: -.5, worry: .7, look: -.7, up: .9, lid: 1.25 }]]);
      const pFace = track(t, [[2, { ...CALM, smile: 1, open: .25, look: -.7, up: -.3 }], [2.7, { ...CALM, smile: 1, look: -.8, up: .3 }], [3.12, { ...CALM, smile: .5, look: -.6 }], [3.55, { ...CALM, smile: -.5, open: .45, worry: 1, look: -.8, up: .9, lid: 1.25 }]]);
      actorCel(g, 'emrah', -1.75, 7.55, 4.55, emrahCel, { t, prop: 'laptop', pose: blend(EM.laptop, { ...EM.laptop, lean: -.05, hip: [-3, 3] }, gust), face: eFace, flow: .06 + gust * .62, head: track(t, [[2, .05], [2.5, .09], [3, .04], [3.5, -.13]]) }, L, 7.6);
      actorCel(g, 'pinar', 1.5, 7.55, 4.1, pinarCel, { t, pose: track(t, [[2, PI.calm], [3.15, PI.calm], [3.65, PI.brace]], settle), face: pFace, flow: .04 + gust * .7, head: track(t, [[2, -.03], [2.6, -.1], [3.1, -.04], [3.55, .08]]) }, L, 7.6);
      halo(g, -1.6, 5.3, 1.3, '130,255,225', .2);
    });
    drift(g, W, t, 26, 1 + gust * 9, ['#e98c92', '#F6C667', '#8fb07a']);
    halo(g, -6.4, 5, 7, '255,196,110', .34 * (1 - fear * .6));
    deep(g, cam, 1.7, () => plate(g, W, 'pillars'));
    g.save(); g.fillStyle = lg(g, -W / 2, 0, W * .1, 0, `rgba(43,33,69,${fear * .5})`, `rgba(43,33,69,${fear * .25})`); g.fillRect(-W, -2, W * 2, 14); g.restore();
  },
  // Ejderha: önce göz açılır, sonra kükreyip alev püskürtür
  (g, W, t) => {
    const p = t - 4, lid = track(p, [[0, 0], [.08, 0], [.3, 1]]), out = ease(p, .38, .8), roar = track(p, [[0, 0], [.5, 0], [.62, -.12], [.86, 1]], settle), z = mix(3.1, 1, out) + ease(p, .8, 1.4) * .08;
    g.translate(Math.sin(t * 41) * .05 * Math.max(0, roar), Math.cos(t * 37) * .04 * Math.max(0, roar));
    const cam = { z, fx: -1.5, fy: 3.6, x: 0 };
    deep(g, cam, .06, () => plate(g, W, 'stormSky')); deep(g, cam, .2, () => { g.translate(p * .9, .6); plate(g, W, 'stormClouds'); });
    halo(g, 5, 5, 6, '255,140,60', Math.max(0, roar) * .5);
    deep(g, cam, 1, () => {
      cel(g, 'head', [-13, -1, 21, 12], q => {
        q.translate(-2.3 + p * .4, 4.6); q.scale(-.056, .056); q.rotate(roar * .1 - .04);
        fp(q, 'M4,-18 C40,-30 90,-6 176,70 L90,150 C60,80 24,40 -6,20Z', lg(q, 60, -20, 40, 80, '#8fdcae', '#2F7F73', '#1f4f58', '#241f45'), INK, 3.2);
        fp(q, 'M-6,20 C24,40 60,80 90,150 L40,150 C28,84 8,48 -22,24Z', lg(q, 0, 20, 50, 110, '#ffd58c', '#d97c4a', '#7a3a58'), INK, 2);
        for (let i = 0; i < 7; i++) fp(q, `M${-10 + i * 11},${30 + i * 15} q${15 + i},2 ${22 + i * 1.5},${-8 - i}`, null, 'rgba(120,52,60,.45)', 1.8);
        for (let i = 0; i < 30; i++) fp(q, `M${26 + (i % 6) * 19 + Math.floor(i / 6) * 4},${-2 + Math.floor(i / 6) * 15 + (i % 6) * 12} q5,8 11,1`, null, i % 3 ? 'rgba(20,40,60,.35)' : 'rgba(255,236,190,.35)', 1.7);
        for (let i = 0; i < 6; i++) fp(q, `M${36 + i * 19},${-20 + i * i * 1.9 + i * 3} l9,-20 l11,25Z`, '#F6C667', INK, 1.8);
        drakeHead(q, { t, open: .1 + Math.max(0, roar) * .95 });
        for (let i = 0; i < 46; i++) { const c = i % 12, k = Math.floor(i / 12), X = -60 + c * 6.4 + k % 2 * 3.2, Y = -20 + k * 7 - Math.sin(c / 11 * 3.1) * 9 + 5; if (X > -39 && X < -4 && Y > -27 && Y < -7) continue; fp(q, `M${X.toFixed(1)},${Y.toFixed(1)} q2.6,3.4 5.2,0`, null, i % 3 ? 'rgba(20,46,66,.34)' : 'rgba(255,232,180,.4)', .9); }
        fp(q, 'M-38,-8 Q-24,-2 -9,-10 M-35,-5 Q-24,1 -11,-6', null, 'rgba(20,46,66,.45)', 1.1);
        // Göz kapağı
        if (lid < .98) { q.save(); q.clip(new Path2D('M-35,-14 Q-24,-26 -10,-17 Q-20,-7 -35,-14Z')); q.translate(0, -17 * lid); fp(q, 'M-40,-34 L0,-34 L0,-8 Q-20,-2 -40,-12Z', '#2a6a64', INK, 3); q.restore(); }
      }, { ...DUSK, a: .3 + Math.max(0, roar) * .12, c: .5, mid: .4 });
      if (roar > .25) { g.save(); g.translate(-2.3 + p * .4 + 3.5, 4.9); g.scale(-.056, .056); flameBreath(g, 0, 6, 200 * roar, t, .34); g.restore(); }
    });
    halo(g, -1, 3.7, 1.4 * z, '255,190,70', lid * (1 - out) * .5);
    deep(g, cam, .5, () => { g.save(); g.translate(p * 1.6, 6.2); g.globalAlpha = .5; plate(g, W, 'mist'); g.restore(); });
    motes(g, W, t, 40, '255,160,80', -4);
  },
  // Kaçırma: süzülür, kavrar, yükselir
  (g, W, t) => {
    const swoop = ease(t, 5.1, 5.85), lift = Math.max(0, (t - 5.92) / 1.15) ** 1.7, grab = t > 5.85, hop = Math.max(0, Math.min(1, (t - 6.12) / .72));
    const px = 1.5 + lift * 5.4, py = 7.5 - lift * 1.5, sway = Math.sin((t - 5.9) * 5) * .12 * Math.min(1, lift * 5), size = 5 - lift * .5, H = 3.15;
    const cam = { z: 1.02 + lift * .03, fx: 0, fy: 4, x: -.6 + ease(t, 5.4, 7.2) * 1.5 };
    g.translate(Math.sin(t * 43) * .05 * (grab ? Math.max(0, 1 - lift * 2) : .3), Math.cos(t * 39) * .05 * (grab ? Math.max(0, 1 - lift * 2) : .3));
    deep(g, cam, .06, () => plate(g, W, 'stormSky')); deep(g, cam, .18, () => { g.translate((t - 5) * .5, 0); plate(g, W, 'stormClouds'); });
    deep(g, cam, .35, () => plate(g, W, 'cragsFar')); deep(g, cam, .65, () => plate(g, W, 'garden')); deep(g, cam, .9, () => plate(g, W, 'balustrade'));
    deep(g, cam, 1, () => plate(g, W, 'terraceFloor'));
    g.save(); g.fillStyle = lg(g, -W / 2, 6, W / 2, 0, 'rgba(150,60,60,.24)', 'rgba(43,33,69,.5)'); g.fillRect(-W, -2, W * 2, 14); g.restore();
    deep(g, cam, .9, () => { for (const x of [-4.4, 4.4]) halo(g, x, 4.5, 1.6, '255,190,100', .7 + Math.sin(t * 12 + x) * .1); });
    deep(g, cam, 1, () => {
      const dx = mix(-13, 1.35, swoop) + lift * 5.4, dy = mix(1.2, 3.72, Math.sin(swoop * 1.5708)) - lift * 1.25 + (grab ? 0 : Math.sin(swoop * 3.14) * .3);
      disc(g, dx + .8, 7.6, 3 - lift, .42, `rgba(33,24,58,${.4 * swoop * Math.max(0, 1 - lift)})`);
      const pinarNow = () => actorCel(g, 'pinar', px, py, H, pinarCel, {
        t, flow: track(t, [[5.2, .5], [5.8, .9], [6.2, -.2], [6.8, -.75]]), head: track(t, [[5.2, -.05], [5.7, -.12], [6.1, .12], [6.8, -.1]]),
        pose: track(t, [[5.15, PI.brace], [5.5, PI.scared], [5.85, PI.scared], [6.15, PI.hang]], settle), face: { ...CALM, worry: 1, open: track(t, [[5.2, .4], [5.6, 1], [6.4, .75], [7, 1]]), smile: -.7, lid: 1.3, look: grab ? -.8 : -.6, up: grab ? -.5 : .8 },
      }, DUSK, grab ? undefined : 7.55, sway);
      const drakeNow = () => drakeCel(g, 'drake', dx, dy, size, { t, speed: grab ? 11 : 8, open: track(t, [[5.2, .9], [5.8, .5], [6.1, .15], [6.5, .8]]) }, DUSK, -1, track(t, [[5.1, .26], [5.7, .06], [5.95, .04], [6.5, -.16]]));
      drakeNow(); pinarNow();
      // Emrah eğilir, yaylanıp atlar, parmak ucuyla kaçırır
      const ex = -2.1 + ease(t, 6.05, 6.9) * 3.5, ey = 7.55 - Math.sin(hop * 3.1416) * .95;
      actorCel(g, 'emrah', ex, ey, 3.5, emrahCel, {
        t, flow: track(t, [[5.2, .55], [5.7, .85], [6.1, .2], [6.5, -.8], [7, -.3]]), head: track(t, [[5.3, -.1], [5.7, .12], [6.1, -.1], [6.6, -.22]]),
        pose: track(t, [[5.2, EM.stand], [5.62, EM.crouch], [6.06, EM.crouch], [6.34, EM.leap], [6.62, EM.leap], [6.98, EM.fall]], settle),
        face: track(t, [[5.2, { ...CALM, worry: .8, smile: -.6, look: -.7, up: .8, lid: 1.25 }], [5.65, { ...CALM, worry: .5, smile: -.6, look: .3, lid: .7 }], [6.15, { ...CALM, fierce: 1, smile: -.6, open: .9, look: .9, up: .8, lid: 1.15 }], [6.75, { ...CALM, worry: 1, smile: -.8, open: 1, look: .9, up: .9, lid: 1.3 }]]),
      }, DUSK, 7.6);
    });
    drift(g, W, t, 34, 9, ['#e98c92', '#d97c4a', '#6b5a78'], 1.3);
    motes(g, W, t, 26, '255,160,90', -5);
    deep(g, cam, 1.7, () => plate(g, W, 'pillars'));
  },
  // Sisli vadi, ejderhanın şatosu ve bekçileri
  (g, W, t) => {
    const p = ease(t, 6.7, 9), land = t > 8.9, cam = { z: 1.02 + ease(t, 7, 9.9) * .12, fx: 3, fy: 4.8, x: -1 + ease(t, 6.7, 9.6) };
    const cx = 3, cy = 4.13, k = 1 - p * .5, x = mix(-10, cx + .1, p), y = mix(5, 2.9, p) - Math.sin(p * 3.14) * .2;
    deep(g, cam, .05, () => plate(g, W, 'stormSky')); deep(g, cam, .15, () => { g.translate((t - 8) * .35, .2); plate(g, W, 'stormClouds'); });
    deep(g, cam, .3, () => plate(g, W, 'cragsFar')); deep(g, cam, .42, () => { g.save(); g.translate((t - 8) * .4, 4.8); g.globalAlpha = .75; plate(g, W, 'mist'); g.restore(); });
    deep(g, cam, .55, () => plate(g, W, 'cragsMid')); deep(g, cam, .7, () => { g.save(); g.translate((8 - t) * .5, 5.7); g.globalAlpha = .8; plate(g, W, 'mist'); g.restore(); });
    deep(g, cam, 1, () => {
      g.save(); g.translate(cx, 1.1); g.scale(.8, .8); plate(g, W, 'tower'); g.restore();
      const fly = (key, X, Y, s, flip, turn, o) => drakeCel(g, key, X, Y, s, { t, ...o }, DUSK, flip, turn);
      if (!land) {
        fly('drake', x, y - .55 * k, 4.4 * k, -1, -.05, { speed: 9 });
        if (p < .985) actorCel(g, 'pinar', x, y + 2.55 * k, 2.4 * k, pinarCel, { t, pose: PI.hang, flow: -.8, face: { ...CALM, worry: 1, open: .8, lid: 1.3 } }, DUSK, undefined, .1 + Math.sin(t * 5) * .1);
      } else fly('drake', cx + .12, cy - 1.32, 2.4, -1, 0, { speed: 3, open: .5 + Math.sin(t * 3) * .4 });
      const lamp = ease(t, 8.75, 9.2);
      if (lamp) {
        g.save(); g.globalAlpha = lamp; g.beginPath(); g.moveTo(cx - .4, cy + .22); g.lineTo(cx - .4, cy - .56); g.quadraticCurveTo(cx, cy - 1.1, cx + .4, cy - .56); g.lineTo(cx + .4, cy + .22); g.clip(); g.fillStyle = lg(g, 0, cy - .85, 0, cy + .2, '#ffe2a0', '#e8894a'); g.fillRect(cx - 1, cy - 1, 2, 2);
        g.translate(cx, cy + .22); g.scale(.0044, .0044); pinarCel(g, { t, pose: PI.brace, face: { ...CALM, worry: 1, smile: -.7, lid: 1.2 } }); g.restore();
        for (let i = -2; i <= 2; i++) line(g, [[cx + i * .15, cy - .84 + Math.abs(i) * .09], [cx + i * .15, cy + .22]], '#2B2145', .03);
        halo(g, cx, cy - .4, 1.7, '255,205,120', lamp * (.55 + Math.sin(t * 7) * .06));
      }
      for (let i = 0; i < 3; i++) halo(g, cx - .35, 7.2 - i * 1.104, 1.5, ['255,205,120', '150,195,255', '255,130,60'][i], .16 + Math.sin(t * 2.4 + i * 2) * .06);
      cel(g, 'eagles', [-6, 1, 15, 4.6], q => { small(q, -3.6 + Math.cos(t) * .7, 2.7 + Math.sin(t * 1.6) * .4, 1.15, eagle, { t, angry: true }); small(q, 7 + Math.sin(t) * .7, 4.8, .95, eagle, { t: t + 1 }); }, DUSK, undefined, 0, 12);
    });
    g.save(); g.translate((t - 8) * .7, 6.5); g.globalAlpha = .22; plate(g, W, 'mist'); g.restore();
    deep(g, cam, 1.12, () => {
      g.translate(0, -.32); plate(g, W, 'cragsNear'); const br = k => 1 + Math.sin(t * 2.6 + k) * .012;
      cel(g, 'beasts', [-9.5, 4.6, 19, 3.8], q => { small(q, -7.2 + (t - 7) * .16, 7.75, 1.7 * br(0), wolf, { t, angry: true }, -1); small(q, -5.3 + (t - 7) * .12, 7.8, 1.35 * br(1), wolf, { t: t + 1 }, -1); small(q, -2.8, 7.95, 2 * br(2), lion, { t, angry: true }); small(q, 7.4, 7.85, 1.7 * br(3), lion, { t: t + 2 }, -1); }, { ...DUSK, c: .66 }, 7.8, .5, 10);
    });
    deep(g, cam, 1.7, () => { g.rotate(Math.sin(t * 1.1) * .004); plate(g, W, 'twigs'); });
    halo(g, -8, 5.6, 6, '255,150,80', .28); motes(g, W, t, 34, '255,160,100', -4);
  },
  // Emrah: endişe kararlılığa döner, sinyali bulur
  (g, W, t) => {
    const p = ease(t, 9.2, 14.2), rise = settle(t, 10.9, 11.7), on = ease(t, 11.6, 12.1), cam = { z: 1 + p * .14, fx: -2.6, fy: 3.4, x: .7 - p * .9 };
    deep(g, cam, .05, () => plate(g, W, 'duskSky')); deep(g, cam, .15, () => { g.translate((t - 11) * .14, 0); plate(g, W, 'duskClouds'); });
    g.save(); g.fillStyle = lg(g, -W / 2, 6, W / 2, 0, `rgba(120,50,84,${.26 - on * .16})`, `rgba(43,33,69,${.6 - on * .24})`); g.fillRect(-W, -2, W * 2, 14); g.restore();
    deep(g, cam, .3, () => plate(g, W, 'cragsFar'));
    const bx = 5.3, by = 4.35;
    deep(g, cam, .42, () => {
      g.save(); g.translate(bx, 2.53); g.scale(.5, .5); plate(g, W, 'tower'); g.restore();
      halo(g, bx, by - .15, 1, '255,212,130', .75 + Math.sin(t * 6) * .12 + on * .15);
      const a = t * .8; drakeCel(g, 'drake', bx + Math.cos(a) * 1.9, 3 + Math.sin(t * 1.6) * .25, 1.7, { t, speed: 7 }, DUSK, Math.sin(a) > 0 ? 1 : -1);
    });
    deep(g, cam, .55, () => { plate(g, W, 'cragsMid'); g.save(); g.translate((t - 11) * .35, 5.9); plate(g, W, 'mist'); g.restore(); });
    deep(g, cam, 1, () => {
      // Aletten kuleye giden sinyal
      if (on) lit(g, () => { for (let i = 0; i < 4; i++) { const q = (t * .5 + i / 4) % 1; g.globalAlpha = on * Math.sin(q * 3.14) * .75; g.beginPath(); g.arc(mix(.5, bx - 1.6, q), mix(3, by - .1, q), .3 + q * .7, -.8, .9); g.strokeStyle = '#ffe2a0'; g.lineWidth = .07 * (1 - q * .5); g.lineCap = 'round'; g.stroke(); } });
      const face = track(t, [[9.6, { ...CALM, worry: 1, smile: -.45, look: .5, up: -.7, lid: .85 }], [10.35, { ...CALM, worry: 1, smile: -.4, look: .8, up: .5, lid: 1.1 }], [10.9, { ...CALM, worry: .2, fierce: .4, smile: -.3, look: .8, up: .2, lid: .8 }], [11.7, { ...CALM, fierce: .8, smile: 0, look: .9, up: .5, lid: 1.05 }], [12.4, { ...CALM, fierce: .32, smile: .9, open: .26, look: .9, up: .4, lid: 1.02 }]]);
      g.save(); g.translate(-3.3, 9.85);
      cel(g, 'emrah', [-5, -9.3, 9.6, 8.6], q => { q.scale(.0375, .0375); emrahCel(q, { t, face, prop: rise > .02 ? 'scan' : 'laptop', flow: -.62 - Math.sin(t * 1.3) * .1 - rise * .12, pose: blend(EM.laptop, EM.scan, rise), head: track(t, [[9.6, .12], [10.4, .02], [10.9, .07], [11.7, -.05], [12.4, .03]]) }); }, { ...SUN, c: .5, mid: .5 });
      g.restore();
      halo(g, -3, 5.6, 1.8, '130,255,225', .16); halo(g, .1, 3.2, 1.3, '255,226,140', on * .5);
    });
    deep(g, cam, 1.25, () => plate(g, W, 'crag'));
    halo(g, -8, 4.6, 6.5, '255,170,90', .24 + on * .14); drift(g, W, t, 14, -3, ['#d97c4a', '#F6C667', '#8d5a78']); motes(g, W, t, 24, '255,205,130', 3);
  },
];

const cineKidnap = film('kacirilma', 14, [2, 4, 5.3, 7, 9.6], [.3, .22, .14, .3, .35], KIDNAP, ['duskSky', 'duskClouds', 'hillsFar', 'hillsMid', 'castle', 'pinesNear', 'leaves', 'mist', 'garden', 'terraceFloor', 'balustrade', 'pillars', 'stormSky', 'stormClouds', 'cragsFar', 'cragsMid', 'tower', 'cragsNear', 'twigs', 'crag']);
