'use strict';
/* Süper Lig: herkes herkesle bir maç yapar, oyuncunun rakipleri her ligde rastgele sıradadır. Lig ve turnuva sonundaki kürsü de burada */
const LIG = { // cols: oynanan, galibiyet, beraberlik, yenilgi, puan
  tr: { name: 'Süper Lig', match: 'Maç', fresh: 'Yeni lig', points: 'Galibiyet 3, berabere 1 puan', cols: ['O', 'G', 'B', 'M', 'P'], place: ['Şampiyon oldun!', 'İkinci oldun!', 'Üçüncü oldun!'] },
  en: { name: 'Premier League', match: 'Match', fresh: 'New league', points: 'Win 3 points, draw 1', cols: ['P', 'W', 'D', 'L', 'Pts'], place: ['You are the champion!', 'You came second!', 'You came third!'] },
  de: { name: 'Bundesliga', match: 'Spiel', fresh: 'Neue Liga', points: 'Sieg 3 Punkte, Remis 1', cols: ['Sp', 'S', 'U', 'N', 'Pkt'], place: ['Du bist Meister!', 'Du bist Zweiter!', 'Du bist Dritter!'] },
  fr: { name: 'Ligue 1', match: 'Match', fresh: 'Nouvelle ligue', points: 'Victoire 3 points, nul 1', cols: ['J', 'G', 'N', 'P', 'Pts'], place: ['Tu es champion !', 'Tu finis deuxième !', 'Tu finis troisième !'] },
  es: { name: 'LaLiga', match: 'Partido', fresh: 'Nueva liga', points: 'Victoria 3 puntos, empate 1', cols: ['PJ', 'G', 'E', 'P', 'Pts'], place: ['¡Eres el campeón!', '¡Has quedado segundo!', '¡Has quedado tercero!'] },
  pt: { name: 'Primeira Liga', match: 'Jogo', fresh: 'Nova liga', points: 'Vitória 3 pontos, empate 1', cols: ['J', 'V', 'E', 'D', 'Pts'], place: ['És o campeão!', 'Ficaste em segundo!', 'Ficaste em terceiro!'] },
  it: { name: 'Serie A', match: 'Partita', fresh: 'Nuova lega', points: 'Vittoria 3 punti, pareggio 1', cols: ['G', 'V', 'N', 'P', 'Pt'], place: ['Sei il campione!', 'Sei arrivato secondo!', 'Sei arrivato terzo!'] },
  nl: { name: 'Eredivisie', match: 'Duel', fresh: 'Nieuwe competitie', points: 'Winst 3 punten, gelijk 1', cols: ['G', 'W', 'G', 'V', 'Ptn'], place: ['Je bent kampioen!', 'Je bent tweede!', 'Je bent derde!'] },
  ru: { name: 'Премьер-лига', match: 'Матч', fresh: 'Новая лига', points: 'Победа 3 очка, ничья 1', cols: ['И', 'В', 'Н', 'П', 'О'], place: ['Ты чемпион!', 'Ты второй!', 'Ты третий!'] },
};
const LIGA = () => LIG[tongue] || LIG.en;
let league = null; // {me, rounds, round, rows, place, over}: uygulama kapanınca biter, her açılışta yeni sıra

/* ---------- Kurallar ---------- */
function newLeague() {
  const me = myFighter(), ring = shuffle(rivals()); if (!(ring.length % 2)) ring.push(null); // tek kalan o hafta dinlenir
  const rounds = ring.map((_, r) => { const a = [me, ...ring.map((_, i) => ring[(i + r) % ring.length])]; return Array.from({ length: a.length / 2 }, (_, i) => [a[i], a[a.length - 1 - i]]); });
  const rest = rounds.findIndex(r => !r[0][1]); if (rest >= 0) rounds.push(...rounds.splice(rest, 1)); // oyuncunun dinlendiği hafta sona kalır
  const power = {}; for (const id of FIGHTERS) power[id] = .6 + Math.random();
  league = { me, rounds, power, round: 0, over: false, place: Math.floor(Math.random() * ARENA), rows: shuffle([...FIGHTERS]).map(id => ({ id, n: 0, w: 0, d: 0, l: 0 })) };
}
const leagueGames = () => league.rounds.filter(r => r[0][1]).length;
const leagueRival = () => league.rounds[league.round][0][1];
const leaguePoints = r => r.w * 3 + r.d;
const leagueTable = () => [...league.rows].sort((a, b) => leaguePoints(b) - leaguePoints(a) || b.w - a.w); // eşitlikte galibiyeti çok olan üstte
function leagueNote(a, b, winner) {
  for (const id of [a, b]) { const r = league.rows.find(x => x.id === id); r.n++; winner === null ? r.d++ : winner === id ? r.w++ : r.l++; }
}
function leagueAuto(pairs) { // ötekilerin maçları: her ligde güçleri başka
  for (const [a, b] of pairs) if (a && b) leagueNote(a, b, Math.random() < .2 ? null : Math.random() * (league.power[a] + league.power[b]) < league.power[a] ? a : b);
}
function leagueNext(winner) { // oyuncunun maçı bitti, haftanın öteki maçları da oynanır
  const L = league, week = L.rounds[L.round];
  leagueNote(...week[0], winner); leagueAuto(week.slice(1));
  if (++L.round === leagueGames()) { for (const r of L.rounds.slice(L.round)) leagueAuto(r); L.over = true; }
  const was = L.place; L.place = pickOne([...Array(ARENA).keys()].filter(n => n !== was));
  const top = leagueTable().slice(0, 3).map(r => [r.id]);
  if (L.over && top.flat().includes(L.me)) openWar('podium', { top, next: 'league' }); else openWar('league');
}
function openLeague() { cup = null; if (!league || league.over || league.me !== myFighter()) newLeague(); openWar('league'); }

/* ---------- Puan durumu ---------- */
CARDS.league = (g, w, h) => {
  const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#2f8a78'); k.addColorStop(1, '#1b2f58'); g.fillStyle = k; g.fillRect(0, 0, w, h);
  const ids = [myFighter(), ...rivals()].slice(0, 4), t = h * .2;
  ids.forEach((id, i) => { const y = h * .07 + i * h * .225; box(g, w * .1, y, w * .8, t, 7, i ? 'rgba(255,255,255,.14)' : '#ffb84d'); g.save(); g.translate(w * .13, y + t * .16); drawFlag(g, t, t * .68, id); g.restore(); g.save(); g.translate(w * .13 + t * 1.25, y); g.beginPath(); g.rect(0, 0, t * 1.1, t); g.clip(); bust(g, t * 1.1, t, id); g.restore(); box(g, w * .13 + t * 2.6, y + t * .36, w * .24 - i * 4, t * .28, 3, i ? 'rgba(255,255,255,.55)' : '#6a3a12'); g.fillStyle = i ? '#fff' : '#2a1605'; g.font = `800 ${t * .66}px system-ui, sans-serif`; g.textAlign = 'right'; g.fillText(String(21 - i * 4), w * .87, y + t * .74); });
};
WAR_PAGES.league = (W, box, title, head) => {
  const L = league, T = LIGA(), me = L.me;
  title.textContent = L.over ? fill(W.champ, fighterName(leagueTable()[0].id)) : T.name;
  if (L.over) add(head, 'button', 'war-go', T.fresh, () => { newLeague(); openWar('league'); });
  if (L.over) warShare(head, leagueCard);
  else {
    add(head, 'button', 'war-go', W.fight, () => { cup = null; startWar([me, leagueRival()], L.place, null, true); });
    const next = add(box, 'div', 'next'), pair = add(next, 'div', 'versus');
    add(next, 'b', '', `${T.match} ${L.round + 1}/${leagueGames()}`); next.prepend(next.lastChild);
    for (const id of [me, leagueRival()]) { const s = add(pair, 'div', 'slot' + (id === me ? ' me' : '')); art(s, 84, 84, '', (g, w, h) => bust(g, w, h, id, { ...CALM, fierce: .8 })); addFlag(s, id, 21); add(s, 'span', '', fighterName(id)); }
    add(next, 'small', '', TXT.stages[L.place]); add(next, 'small', 'rule', T.points);
  }
  const table = add(add(box, 'div', 'ladder'), 'table'), first = table.insertRow();
  ['', '', ...T.cols].forEach(x => add(first, 'th', '', x));
  leagueTable().forEach((r, i) => {
    const row = table.insertRow(); if (r.id === me) row.className = 'mine';
    add(row, 'td', '', String(i + 1)); const n = add(add(row, 'td', 'who'), 'div');
    art(n, 26, 26, '', (g, w, h) => bust(g, w, h, r.id)); addFlag(n, r.id, 21); add(n, 'span', '', fighterName(r.id));
    for (const v of [r.n, r.w, r.d, r.l]) add(row, 'td', '', String(v)); add(row, 'td', 'sum', String(leaguePoints(r)));
  });
};

/* ---------- Kürsü: ilk üçe giren oyuncu için ---------- */
const METAL = [['#fff0b0', '#f6be3c', '#a8641c'], ['#ffffff', '#c3cbd9', '#6f7a90'], ['#ffd9b0', '#cf8246', '#7a3f1c']];
function cupPodium() { // turnuvanın ilk üçü; üçüncülüğü yarı finalde (4'lüde ilk turda ikinci kalarak) elenen iki kişi paylaşır
  const T = cup.tree, last = T.length - 1, two = T[last - 1], win = T[last][0];
  return [[win], two.filter(id => id !== win), cup.size === 4 ? cup.second : T[last - 2].filter(id => !two.includes(id))];
}
function paintPodium(g, w, h, top, t) { // top: [[şampiyon], [ikinci], [üçüncüler]]
  const wide = Math.min(w * .25, h * .78), third = wide * (top[2].length > 1 ? 1.35 : 1), mid = w / 2 + (wide - third) / 2; // kürsü ortada dursun
  const steps = [[mid, .3, wide], [mid - wide, .23, wide], [mid + wide / 2 + third / 2, .17, third]];
  const floor = h * .985;
  const k = g.createRadialGradient(w / 2, h * .45, 0, w / 2, h * .45, w * .6); k.addColorStop(0, '#ffcf7a'); k.addColorStop(.4, '#c4597a'); k.addColorStop(1, '#2f1f58'); g.fillStyle = k; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) { g.save(); g.translate(w / 2, h * .5); g.rotate(i * .4488 + t * .12); g.fillStyle = 'rgba(255,244,200,.12)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, -w * .09); g.lineTo(w, w * .09); g.fill(); g.restore(); }
  for (const n of [2, 1, 0]) { // sırayla çıkarlar: önce üçüncü, en son şampiyon
    const [x, tall, a] = steps[n], up = Math.min(1, Math.max(0, (t - (2 - n) * .55) / .5)), y = floor - h * tall, ids = top[n], hop = Math.abs(Math.sin(t * (4 - n * .5) + n)) * h * (n ? .014 : .03), u = h * (n ? .43 : .47) / 215;
    const m = g.createLinearGradient(x - a / 2, 0, x + a / 2, 0); METAL[n].forEach((col, i) => m.addColorStop(i / 2, col)); g.fillStyle = m; g.fillRect(x - a / 2 + 1, y, a - 2, h * tall); g.fillStyle = 'rgba(40,16,50,.62)'; g.fillRect(x - a / 2 + 5, y + 6, a - 10, h * tall - 6);
    g.textAlign = 'center'; const each = a / ids.length, size = Math.min(h * .055, wide * .15), under = y + h * .036; // under: sayının altı
    ids.forEach((id, i) => {
      const cx = x - a / 2 + each * (i + .5), fall = (1 - up) * h * .5;
      g.save(); g.globalAlpha = up; disc(g, cx, y, u * 50, u * 8, 'rgba(24,10,40,.45)'); g.save(); g.translate(cx, y - hop - fall); g.scale(u, u); fighterBig(g, id, { t: t + i, pose: 'cheer', face: JOY(), flow: Math.sin(t * 2) * .12, head: Math.sin(t * 4 + i) * .05 }); g.restore();
      trophy(g, cx - u * 78, y - u * 128 - hop - fall, h * (n ? .062 : .085), METAL[n]); g.restore();
      g.font = `700 ${size}px system-ui, sans-serif`; g.fillStyle = id === myFighter() ? '#ffd34f' : '#fff'; g.fillText(fighterName(id), cx, under + size, each - 10);
      const f = Math.min(h * .085, floor - under - size * 1.3 - 5); if (f > 7) { g.save(); g.translate(cx - f * .75, under + size * 1.3); drawFlag(g, f * 1.5, f, id); g.restore(); }
    });
    disc(g, x, y - 1, h * .042, h * .042, METAL[n][1]); g.fillStyle = '#2a1605'; g.font = `800 ${h * .055}px system-ui, sans-serif`; g.fillText(String(n + 1), x, y + h * .019);
  }
  for (let i = 0; i < 70; i++) { const y = (rnd(i) + t * (.12 + rnd(i + 90) * .16)) % 1.1; g.save(); g.translate(rnd(i + 9) * w + Math.sin(t * 2 + i) * 8, y * h - 6); g.rotate(t * 3 + i); g.fillStyle = ['#ffd34f', '#7fe6d8', '#ff7a8c', '#b9a2ff', '#fff'][i % 5]; g.fillRect(-3, -1.8, 6, 3.6); g.restore(); }
}
WAR_PAGES.podium = (W, box, title, head, { top, next }) => {
  const rank = top.findIndex(ids => ids.includes(myFighter())); title.textContent = LIGA().place[rank];
  head.firstChild.hidden = true; add(head, 'button', 'war-go', W.next, () => openWar(next)); warShare(head, next === 'cup' ? cupCard : leagueCard);
  sfx.item(); if (!rank) setTimeout(sfx.door, 350);
  const c = add(box, 'canvas', 'podium'), w = Math.max(420, box.clientWidth), h = Math.max(200, box.clientHeight), g = c.getContext('2d'), turn = warTurn, t0 = performance.now(), still = matchMedia('(prefers-reduced-motion: reduce)').matches; c.width = w * 2; c.height = h * 2;
  const draw = now => { if (turn !== warTurn) return; g.setTransform(2, 0, 0, 2, 0, 0); paintPodium(g, w, h, top, still ? 9 : (now - t0) / 1000); if (!still) requestAnimationFrame(draw); };
  draw(t0);
};
