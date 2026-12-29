'use strict';
/* Sonucu paylaş: oyun bitince bölüm, skor, zorluk ve sahne tek bir resimde toplanır, telefonun paylaşma menüsüyle gönderilir.
   Pınar kurtulduysa resimde kurtarma anı, kurtulmadıysa gelinen bölümün sahnesi vardır */
const CARD_W = 1080, CARD_H = 1350, CARD_TOP = 700; // CARD_TOP: sahnenin yüksekliği
const CARD_AT = [5, 3, 3, 3, 1.2, 3, 3, 3, 1.2, 3]; // her bölüm filminin en güzel anı (saniye)
let card = null; // {file, url, ...}: son oyunun resmi

function drawCard(d) { // d: {won, f: bölüm, arena, s: skor, hard, n: isim, place: genel sıralama ya da 0}
  const k = document.createElement('canvas'), g = k.getContext('2d'), mid = CARD_W / 2;
  k.width = CARD_W; k.height = CARD_H;
  const text = (t, x, y, size, color, w, weight = 800) => {
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    do g.font = `${weight} ${size}px ui-rounded, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; while (g.measureText(t).width > w && (size -= 2) > 20);
    g.fillText(t, x, y, w);
  };
  const back = g.createLinearGradient(0, CARD_TOP, 0, CARD_H);
  back.addColorStop(0, '#3b2566'); back.addColorStop(1, '#150e2c');
  g.fillStyle = back; g.fillRect(0, 0, CARD_W, CARD_H);
  // Sahne: kişiler büyük görünsün diye resmin üstünden ve altından biraz kesilir
  const film = document.createElement('canvas'), h = Math.ceil(CARD_TOP * SCENE_TALL / 7.1), [name, t] = d.won ? ['finale', 4.4] : [`stage${d.arena ? 10 : d.f}`, CARD_AT[d.arena ? 9 : d.f - 1]];
  film.width = CARD_W; film.height = h;
  scenePic(film.getContext('2d'), CARD_W, h, name, t);
  g.drawImage(film, 0, h * .7 / SCENE_TALL, CARD_W, CARD_TOP, 0, 0, CARD_W, CARD_TOP);
  g.fillStyle = '#ffb84d'; g.fillRect(0, CARD_TOP, CARD_W, 8);
  g.font = '800 46px ui-rounded, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const w = g.measureText(GAME.name).width + 56;
  box(g, 28, 28, w, 76, 38, 'rgba(18,13,38,.82)');
  text(GAME.name, 28 + w / 2, 82, 46, '#ffb84d', w);

  text(d.won ? TXT.won : d.arena ? TXT.arena[1] : TXT.stages[d.f - 1], mid, 812, 76, '#ffc65c', CARD_W - 100);
  text(d.n, mid, 880, 46, '#f4ecff', CARD_W - 160, 600);
  const tiles = [...(d.arena ? [] : [[TXT.level, `${d.f} / ${ARENA}`]]), [TXT.score, String(d.s)], [TXT.diff[1], d.hard ? TXT.hard : TXT.normal]];
  const gap = 24, tw = (CARD_W - 100 - gap * (tiles.length - 1)) / tiles.length, y = d.place ? 930 : 975;
  tiles.forEach(([title, value], i) => {
    const x = 50 + i * (tw + gap);
    box(g, x, y, tw, 210, 28, 'rgba(255,255,255,.09)');
    text(title, x + tw / 2, y + 66, 38, '#cfc2ee', tw - 32, 600);
    text(value, x + tw / 2, y + 156, 78, '#ffffff', tw - 32);
  });
  if (d.place) { // bütün oyuncuların ilk 3'ü
    box(g, 50, 1172, CARD_W - 100, 128, 28, ['#ffcf4d', '#d9dff0', '#eda56b'][d.place - 1]);
    text('🏆 ' + fill(TXT.share[3], d.place), mid, 1254, 52, '#2a1605', CARD_W - 160);
  }
  return k;
}
function dropCard() {
  if (card?.url) URL.revokeObjectURL(card.url);
  card = null; $('card').hidden = true;
}
async function makeCard(won) { // bitiş ekranı açılınca hazırlanır: paylaşma menüsü dokunuşla aynı anda açılmak zorunda
  dropCard();
  const mine = card = { d: { won, f: floor + 1, arena: inArena(), s: score, hard: tough, n: window.playerName?.() || '', place: 0 } };
  const paint = () => new Promise(done => {
    if (card !== mine) return done();
    drawCard(mine.d).toBlob(b => {
      if (card !== mine || !b) return done();
      if (mine.url) URL.revokeObjectURL(mine.url);
      mine.file = new File([b], 'ejderya-skor.jpg', { type: 'image/jpeg' }); mine.url = URL.createObjectURL(b);
      $('card-img').src = mine.url;
      cardButtons();
      done();
    }, 'image/jpeg', .92);
  });
  const rank = mine.d.arena || testing ? 0 : window.worldRank?.(score); // genel tabloda yalnızca 10 bölümlük oyunun skoru var
  await new Promise(r => setTimeout(r, 60)); // önce bitiş ekranı görünsün
  await paint();
  if (mine.d.place = await rank || 0) await paint();
}
function cardButtons() {
  let can = false;
  try { can = !!card?.file && !!navigator.canShare?.({ files: [card.file] }); } catch { /* resim paylaşamayan tarayıcı */ }
  $('card-send').hidden = !can; $('card-save').hidden = can;
  $('card-send').disabled = $('card-save').disabled = !card?.file;
}
function wireCard() { // oyun açılınca game.js çağırır
  $('share').addEventListener('click', () => {
    $('card-send').textContent = TXT.share[1]; $('card-save').textContent = TXT.share[2]; $('card-close').textContent = TXT.back;
    $('card-img').alt = $('share').textContent;
    cardButtons();
    $('card').hidden = false;
  });
  // Yazı ve link eklenmez: Instagram resmi yanında yazı varsa kabul etmeyebiliyor
  $('card-send').addEventListener('click', () => { if (card?.file) navigator.share({ files: [card.file] }).catch(() => { /* vazgeçti */ }); });
  $('card-save').addEventListener('click', () => {
    if (!card?.url) return;
    const a = document.createElement('a');
    a.href = card.url; a.download = card.file.name; a.click();
  });
  $('card-close').addEventListener('click', () => { $('card').hidden = true; $('share').focus(); });
}
