'use strict';
/* Savaş Zamanı'nın paylaşılan resimleri: bire birde kazanan ve istatistik, ligde kupa töreni ve puan durumu, turnuvada kupa töreni ve tablo.
   Ölçüler ve paylaşma penceresi paylas.js'ten */
const CARD_FONT = 'ui-rounded, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
function warCanvas(title, under, top, paint) { // üstte tören, altında başlık ve tablo
  const k = document.createElement('canvas'), g = k.getContext('2d'); k.width = CARD_W; k.height = CARD_H;
  const text = (t, x, y, size, color, w, align = 'center', weight = 800) => { g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic'; do g.font = `${weight} ${size}px ${CARD_FONT}`; while (g.measureText(t).width > w && (size -= 1) > 16); g.fillText(t, x, y, w); };
  const back = g.createLinearGradient(0, top, 0, CARD_H); back.addColorStop(0, '#3b2566'); back.addColorStop(1, '#150e2c'); g.fillStyle = back; g.fillRect(0, 0, CARD_W, CARD_H);
  g.save(); g.beginPath(); g.rect(0, 0, CARD_W, top); g.clip(); paint(g, CARD_W, top); g.restore();
  g.fillStyle = '#ffb84d'; g.fillRect(0, top, CARD_W, 8);
  const chip = (t, right) => { if (!t) return; g.font = `800 38px ${CARD_FONT}`; const w = Math.min(460, g.measureText(t).width + 48), x = right ? CARD_W - 24 - w : 24; box(g, x, 24, w, 64, 32, right ? 'rgba(255,250,240,.92)' : 'rgba(18,13,38,.82)'); text(t, x + w / 2, 69, 38, right ? '#5a1f4a' : '#ffb84d', w - 36); };
  chip(GAME.name); chip(window.playerName?.(), true);
  text(title, CARD_W / 2, top + 76, 60, '#ffc65c', CARD_W - 80); if (under) text(under, CARD_W / 2, top + 120, 32, '#cfc2ee', CARD_W - 120, 'center', 600);
  return { k, g, text };
}
function face(g, x, y, w, h, id, mood, r = 12) { // çerçeveli küçük resim
  g.save(); g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.clip(); g.translate(x, y); bust(g, w, h, id, mood); g.restore();
}
function flagAt(g, x, y, w, id) { g.save(); g.translate(x, y); drawFlag(g, w, w * 2 / 3, id); g.restore(); g.strokeStyle = 'rgba(20,10,40,.55)'; g.lineWidth = 2; g.strokeRect(x, y, w, w * 2 / 3); }
function duelCard({ winner, stats, place }) {
  const W = WAR(), { k, g, text } = warCanvas(winner ? fill(W.win, fighterName(winner)) : W.draw, placeName(place), 700, (q, w, h) => {
    if (winner) return cheer(q, w, h, winner, 2.2);
    stats.slice(0, 2).forEach((s, i) => { q.save(); q.beginPath(); q.rect(i * w / 2, 0, w / 2, h); q.clip(); q.translate(i * w / 2, 0); bust(q, w / 2, h, s.id, { ...CALM, worry: .8 }); q.restore(); });
  });
  const cols = [545, 655, 765, 868, 968], y0 = 880; W.cols.forEach((c, i) => text(c, cols[i], y0, 28, '#cfc2ee', 108, 'center', 600));
  stats.forEach((s, i) => {
    const y = y0 + 24 + i * 180, on = s.id === winner, ink = on ? '#2a1605' : '#fff', sec = Math.max(0, Math.round(s.time)); box(g, 36, y, CARD_W - 72, 164, 26, on ? '#ffb84d' : 'rgba(255,255,255,.09)');
    face(g, 54, y + 18, 128, 128, s.id, on ? JOY() : { ...CALM, worry: .9 }, 20); flagAt(g, 204, y + 34, 60, s.id); text(fighterName(s.id), 278, y + 70, 42, ink, 224, 'left');
    const why = s.cause && (typeof s.cause === 'string' ? W.why[s.cause] : s.cause.by === s.n ? W.why.self : fill(W.why.bomb, fighterName(stats.find(o => o.n === s.cause.by).id))); if (why) text(why, 204, y + 122, 28, ink, 296, 'left', 600);
    [s.bombs, s.boxes, s.beasts, s.items, `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`].forEach((v, j) => text(String(v), cols[j], y + 98, 44, ink, 108));
  });
  return k;
}
function leagueCard() {
  const T = LIGA(), rows = leagueTable(), at = rows.findIndex(r => r.id === league.me), { k, g, text } = warCanvas(at < 3 ? `${T.name} · ${T.place[at]}` : `${T.name} · ${at + 1}. ${fighterName(league.me)}`, '', 540, (q, w, h) => paintPodium(q, w, h, rows.slice(0, 3).map(r => [r.id]), 9));
  const cols = [650, 740, 830, 920, 1010], y0 = 672, tall = Math.min(64, (CARD_H - 24 - y0 - 12) / rows.length); T.cols.forEach((c, i) => text(c, cols[i], y0, 28, '#cfc2ee', 84, 'center', 600));
  rows.forEach((r, i) => {
    const y = y0 + 12 + i * tall, on = r.id === league.me, ink = on ? '#2a1605' : '#fff', base = y + tall * .68; box(g, 36, y + 2, CARD_W - 72, tall - 5, 14, on ? '#ffb84d' : i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.1)');
    text(String(i + 1), 78, base, 34, ink, 50); face(g, 114, y + 5, tall - 11, tall - 11, r.id); flagAt(g, 190, y + tall * .5 - 17, 51, r.id); text(fighterName(r.id), 262, base, 36, ink, 330, 'left');
    [r.n, r.w, r.d, r.l].forEach((v, j) => text(String(v), cols[j], base, 32, ink, 84, 'center', 600)); text(String(leaguePoints(r)), cols[4], base, 38, on ? ink : '#ffd98a', 84);
  });
  return k;
}
function cupCard() {
  const W = WAR(), T = cup.tree, last = T.length - 1, me = myFighter(), top = cupPodium(), rank = top.findIndex(ids => ids.includes(me));
  const { k, g, text } = warCanvas(`${W.cup} · ${rank < 0 ? fill(W.champ, fighterName(T[last][0])) : LIGA().place[rank]}`, '', 600, (q, w, h) => paintPodium(q, w, h, top, 9));
  const y0 = 716, H = CARD_H - 24 - y0, n = last * 2 + 1, gap = 22, cw = (CARD_W - 60 - gap * (n - 1)) / n;
  const slot = (col, cy, r, i, big = 1) => {
    const id = T[r][i], next = T[r + 1], out = next && next[Math.floor(i / cupGroup(r))] !== id, w = cw * big, h = Math.min(cw * .82, H / 4 - 54) * big, x = 30 + col * (cw + gap) + (cw - w) / 2, y = cy - (h + 34) / 2;
    g.globalAlpha = out ? .45 : 1; box(g, x - 3, y - 3, w + 6, h + 40, 14, id === me ? '#ffb84d' : r === last ? '#ffd34f' : '#5a4a86'); face(g, x, y, w, h, id, r === last ? JOY() : undefined, 11); flagAt(g, x + 6, y + 6, 36, id); text(fighterName(id), x + w / 2, y + h + 26, 25, id === me || r === last ? '#2a1605' : '#fff', w - 8); g.globalAlpha = 1;
  };
  for (let r = 0; r < last; r++) { const half = T[r].length / 2; for (let i = 0; i < T[r].length; i++) slot(i < half ? r : n - 1 - r, y0 + H * ((i % half) + .5) / half, r, i); }
  slot(last, y0 + H * .56, last, 0, 1.12); trophy(g, CARD_W / 2, y0 + H * .56 - cw * .82 - 20, 52);
  return k;
}
/* Paylaş tuşu: resim sayfa açılınca hazırlanır, çünkü telefonun paylaşma menüsü dokunuşla aynı anda açılmak zorunda */
async function warShare(head, make, short) {
  dropCard(); const mine = card = { d: {} }, b = add(head, 'button', 'war-share'); b.innerHTML = NODES; b.setAttribute('aria-label', TXT.share[0]); if (!short) add(b, 'span', '', TXT.share[1]);
  b.addEventListener('click', () => { byId('share').textContent = TXT.share[0]; byId('share').click(); }); head.insertBefore(b, head.querySelector('.war-go'));
  await new Promise(r => setTimeout(r, 80)); if (card !== mine) return; // önce sayfa görünsün
  make().toBlob(x => { if (card !== mine || !x) return; mine.file = new File([x], `${GAME.name.toLowerCase()}-savas.jpg`, { type: 'image/jpeg' }); mine.url = URL.createObjectURL(x); byId('card-img').src = mine.url; cardButtons(); }, 'image/jpeg', .92);
}
