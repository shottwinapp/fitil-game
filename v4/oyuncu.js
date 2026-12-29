'use strict';
/* Oyuncu adı: ilk açılışta sorulur, telefon hatırlar. Ad, giriş sayısı ve en yüksek skor Google E-Tablo'ya gider; internet yoksa sonra gönderilir.
   Aynı telefonda her oyuncunun (isim + şehir) kaydı ayrı durur. Başka telefonda alınmış isim + şehir ile girilemez */
{
  const TABLO = 'https://script.google.com/macros/s/AKfycbwMkoc5zA82YO_EPVuXLgJh6IYL0qlveOKelhDmF7mUbHqS1uNUKAi-nOXuPSIgFi4xAQ/exec'; // Apps Script'in web uygulaması linki
  const SURUM = document.currentScript.dataset.surum, AWAY = 30 * 60000; // bu kadar uzak kalan dönünce yeniden girmiş sayılır
  const WORDING = {
    tr: ['Kullanıcı adını yaz', 'Adın', 'Oyuna gir', 'Kullanıcı adı olarak ismini girebilirsin. Eğer doluysa isim-soyisim şeklinde de girebilirsin.', 'Şu an bulunduğun şehir', 'Bu isim ve şehirle başka biri oynuyor. Yeni bir kullanıcı adı dene.', 'Şehrini doğru girmeni tavsiye ederim, çünkü bu şehirde seçtiğin kullanıcı adı sana ayrılacak ve başkası kullanamayacak.'], en: ['Enter your username', 'Your name', 'Enter the game', 'You can use your first name as your username. If it is taken, use your name and surname.', 'The city you are in now', 'Someone else is playing with this name and city. Try a new username.', 'Please enter your real city: the username you choose is reserved for you in that city and nobody else can use it.'], de: ['Gib deinen Benutzernamen ein', 'Dein Name', 'Zum Spiel', 'Du kannst deinen Vornamen als Benutzernamen nehmen. Ist er vergeben, nimm Vor- und Nachnamen.', 'Stadt, in der du gerade bist', 'Mit diesem Namen und dieser Stadt spielt schon jemand. Probiere einen neuen Benutzernamen.', 'Gib am besten deine richtige Stadt ein: Dein Benutzername wird in dieser Stadt für dich reserviert, niemand sonst kann ihn nutzen.'],
    fr: ['Écris ton nom de joueur', 'Ton nom', 'Entrer dans le jeu', 'Tu peux utiliser ton prénom comme nom de joueur. S’il est pris, mets ton prénom et ton nom.', 'La ville où tu es maintenant', 'Quelqu’un joue déjà avec ce nom et cette ville. Essaie un nouveau nom de joueur.', 'Indique bien ta vraie ville : le nom choisi t’y sera réservé et personne d’autre ne pourra l’utiliser.'], es: ['Escribe tu nombre de usuario', 'Tu nombre', 'Entrar al juego', 'Puedes usar tu nombre como nombre de usuario. Si está ocupado, pon nombre y apellido.', 'Ciudad donde estás ahora', 'Alguien ya juega con este nombre y esta ciudad. Prueba otro nombre de usuario.', 'Te recomiendo poner tu ciudad real: el nombre que elijas quedará reservado para ti en esa ciudad y nadie más podrá usarlo.'], pt: ['Escreve o teu nome de utilizador', 'O teu nome', 'Entrar no jogo', 'Podes usar o teu nome como nome de utilizador. Se estiver ocupado, usa nome e apelido.', 'Cidade onde estás agora', 'Alguém já joga com este nome e esta cidade. Tenta um novo nome de utilizador.', 'Recomendo que escrevas a tua cidade certa: o nome escolhido fica reservado para ti nessa cidade e mais ninguém o pode usar.'],
    it: ['Scrivi il tuo nome utente', 'Il tuo nome', 'Entra nel gioco', 'Puoi usare il tuo nome come nome utente. Se è occupato, usa nome e cognome.', 'La città in cui sei ora', 'Qualcuno gioca già con questo nome e questa città. Prova un nuovo nome utente.', 'Ti consiglio di scrivere la tua vera città: il nome scelto sarà riservato a te in quella città e nessun altro potrà usarlo.'], nl: ['Vul je gebruikersnaam in', 'Je naam', 'Naar het spel', 'Je kunt je voornaam als gebruikersnaam nemen. Is die bezet, gebruik dan je voor- en achternaam.', 'De stad waar je nu bent', 'Iemand speelt al met deze naam en stad. Probeer een nieuwe gebruikersnaam.', 'Vul liefst je echte stad in: de gekozen naam wordt in die stad voor jou gereserveerd en niemand anders kan hem gebruiken.'], ru: ['Введи имя игрока', 'Твоё имя', 'Войти в игру', 'Можно взять своё имя. Если оно занято, введи имя и фамилию.', 'Город, где ты сейчас', 'С таким именем и городом уже кто-то играет. Попробуй новое имя игрока.', 'Советую указать свой настоящий город: выбранное имя будет закреплено за тобой в этом городе, и никто другой не сможет его взять.'],
  };
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* kayıt kapalı olabilir */ } };
  const NAME = 'oyuncu', CITY = 'oyuncu-sehir', MINE = 'oyuncu-' + SURUM; // ad V3 ile V4 arasında ortak
  let name = read(NAME) || '', city = read(CITY) || '', busy = false, leftAt = 0;
  // Oyuncunun kimliği: büyük küçük harf ve ı/i farkı sayılmaz. Tablodaki kod da aynı kuralı kullanır
  const same = s => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i'), idOf = (n, c) => same(n) + '|' + same(c);
  const OWN = ['ejder4-save', 'ejder4-top', 'ejder4-top1', 'ejder4-best', 'ejder4-intro', 'ejder-save', 'ejder-best', 'oyuncu-V3', 'oyuncu-V4', 'oyuncu-onay']; // oyuncuya ait kayıtlar; dil ve ses ortaktır
  const SHELF = 'oyuncu-kayitlar', OK = 'oyuncu-onay'; // SHELF: bu telefonun öteki oyuncuları; OK: tabloda bu telefona ayrılmış kimlik
  let phone = read('oyuncu-telefon');
  if (!phone) write('oyuncu-telefon', phone = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('')); // rastgele numara, telefonun kendisi hakkında bilgi taşımaz
  let left = false; // oyuncu değişti, sayfa yenileniyor
  const wait = { giris: 0, skor: 0, arena: 0, sentSkor: 0, sentArena: 0, sentDil: '', ...read(MINE) }; // giris: tabloya henüz yazılmamış girişler

  // Bu ekrandan önce yapılmış rekorlar da sayılır
  const keep = (score, e = {}) => { if (score > wait.skor) Object.assign(wait, { skor: score, bolum: e.f || 0, zor: !!e.hard, tarih: e.d || 0 }); };
  if (SURUM === 'V3') keep(Number(read('ejder-best')) || 0);
  else {
    for (const e of read('ejder4-top') || []) keep(Number(e.s) || 0, e);
    for (const e of read('ejder4-top1') || []) wait.arena = Math.max(wait.arena, Number(e.s) || 0);
  }

  // İsim + şehir bu telefona ayrılır: 'tamam', 'alinmis' ya da bilinmiyorsa '' (internet yok, tablo yanıt vermedi)
  async function claim(n, c) {
    const stop = new AbortController(), late = setTimeout(() => stop.abort(), 10000);
    try {
      const r = await fetch(TABLO, { method: 'POST', signal: stop.signal, body: JSON.stringify({ is: 'isim', ad: n, sehir: c, tel: phone }) }), t = (await r.text()).trim();
      return t === 'tamam' || t === 'alinmis' ? t : '';
    } catch { return ''; } finally { clearTimeout(late); }
  }
  let checking = false, taken = false;
  async function confirmName() { // internetsiz girilen ve bu kuraldan önceki isimler sonradan denetlenir
    if (checking || taken || !name || !city || read(OK) === idOf(name, city)) return;
    checking = true;
    const n = name, c = city, r = await claim(n, c);
    checking = false;
    if (left || n !== name || c !== city) return;
    if (r === 'tamam') write(OK, idOf(n, c));
    if (r === 'alinmis') { taken = true; rename(); } else send();
  }
  function rename() { // oyunun ortasında değil, ana menüde sorulur
    if (document.body.dataset.mode !== 'menu' || document.getElementById('oyuncu')) return setTimeout(rename, 1500);
    ask('rename');
  }

  function send() {
    if (left || taken || checking) return;
    if (!TABLO || !name || !city || busy || !(wait.giris || wait.skor > wait.sentSkor || wait.arena > wait.sentArena || document.documentElement.lang !== wait.sentDil)) return;
    busy = true;
    const stop = new AbortController(), late = setTimeout(() => stop.abort(), 20000); // yanıt gelmezse sonra yeniden denenir
    const { giris, skor, arena, bolum, zor, tarih } = wait, dil = document.documentElement.lang;
    fetch(TABLO, { method: 'POST', mode: 'no-cors', keepalive: true, signal: stop.signal, body: JSON.stringify({ ad: name, sehir: city, tel: phone, surum: SURUM, giris, skor, arena, bolum, zor, tarih, dil }) }).then(() => {
      clearTimeout(late);
      if (left) return;
      wait.giris -= giris; wait.sentSkor = skor; wait.sentArena = arena; wait.sentDil = dil; write(MINE, wait);
      busy = false; send(); // bu arada yenisi geldiyse
    }, () => { clearTimeout(late); busy = false; });
  }
  function enter() { wait.giris++; write(MINE, wait); check(); }
  function check() { confirmName(); send(); } // denetim sürerken göndermez, bitince gönderir
  window.sendScore = (score, arena, entry) => { // oyun bitince çağrılır
    if (arena) wait.arena = Math.max(wait.arena, score); else keep(score, entry);
    write(MINE, wait); send();
  };
  window.sendLang = send; // ayarlardan dil değişince çağrılır
  window.worldTop = () => TABLO ? fetch(TABLO + '?ilk3=1', { cache: 'no-store' }).then(r => r.json()).then(l => Array.isArray(l) ? l.slice(0, 3) : []).catch(() => []) : Promise.resolve([]); // bütün oyuncuların ilk 3'ü
  window.worldRank = async s => { // bu skor bütün oyuncuların ilk 3'ünde mi: 1-3 ya da 0. Tablo skoru henüz yazmamış olabilir, o yüzden sıra burada hesaplanır
    if (!s || taken || s < wait.skor) return 0; // tabloda her oyuncunun yalnızca en yüksek skoru var
    const l = await worldTop(), own = l.findIndex(e => Number(e.s) === s && same(e.n) === same(name));
    const n = own >= 0 ? own + 1 : l.length ? 1 + l.filter(e => Number(e.s) >= s).length : 0;
    return n <= 3 ? n : 0;
  };
  addEventListener('online', check);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) leftAt = Date.now();
    else if (leftAt && Date.now() - leftAt > AWAY) enter(); else check();
  });

  const home = () => { if (document.body.dataset.mode === 'menu' && page === 'menu') showPage('menu'); }; // ana ekranda ismi görünsün
  window.playerName = () => name;
  window.switchPlayer = () => { if (!document.getElementById('oyuncu')) ask('switch'); };
  function become(n, c) { // şimdiki oyuncunun kayıtları rafa kalkar, geleninki raftan iner; oyun onunla yeniden açılır
    const shelf = read(SHELF) || {}, next = idOf(n, c), box = {};
    left = true;
    for (const k of OWN) { const v = localStorage.getItem(k); if (v !== null) box[k] = v; }
    shelf[idOf(name, city)] = { ad: name, sehir: city, veri: box };
    const back = shelf[next];
    delete shelf[next];
    try { localStorage.setItem(SHELF, JSON.stringify(shelf)); } catch { left = false; return; } // yer yoksa hiçbir şey silinmez
    for (const k of OWN) localStorage.removeItem(k);
    for (const k in back?.veri) localStorage.setItem(k, back.veri[k]);
    write(NAME, back?.ad || n); write(CITY, back?.sehir || c);
    location.reload();
  }

  // Yüklenebilen telefonda isimden önce yükleme sorulur: iPhone'da ana ekrandaki uygulama tarayıcının kayıtlarını görmez, burada alınan isim orada "alınmış" çıkar
  const FIRST = { // [başlık, açıklama, yüklemeden devam]
    tr: ['Önce oyunu telefonuna yükle', 'Kullanıcı adını yüklediğin uygulamada bir kez girersin. Tarayıcıda girdiğin ad uygulamaya geçmeyebilir.', 'Yüklemeden tarayıcıda oyna'],
    en: ['First, install the game', 'You enter your username once, in the installed app. A name entered in the browser may not carry over to the app.', 'Play in the browser instead'],
    de: ['Installiere zuerst das Spiel', 'Deinen Benutzernamen gibst du einmal in der installierten App ein. Ein Name aus dem Browser wird eventuell nicht übernommen.', 'Ohne Installation im Browser spielen'],
    fr: ['Installe d’abord le jeu', 'Tu écris ton nom de joueur une seule fois, dans l’application installée. Un nom saisi dans le navigateur peut ne pas y être repris.', 'Jouer dans le navigateur'],
    es: ['Primero instala el juego', 'Escribes tu nombre de usuario una sola vez, en la aplicación instalada. Un nombre puesto en el navegador puede no pasar a la aplicación.', 'Jugar en el navegador'],
    pt: ['Primeiro instala o jogo', 'Escreves o teu nome de utilizador uma só vez, na aplicação instalada. Um nome escrito no navegador pode não passar para a aplicação.', 'Jogar no navegador'],
    it: ['Prima installa il gioco', 'Scrivi il tuo nome utente una sola volta, nell’app installata. Un nome scritto nel browser potrebbe non passare all’app.', 'Gioca nel browser'],
    nl: ['Installeer eerst het spel', 'Je vult je gebruikersnaam één keer in, in de geïnstalleerde app. Een naam uit de browser gaat misschien niet mee naar de app.', 'In de browser spelen'],
    ru: ['Сначала установи игру', 'Имя игрока вводится один раз, в установленном приложении. Имя из браузера может не перейти в приложение.', 'Играть в браузере'],
  };
  function first() {
    const [title, note, stay] = FIRST[document.documentElement.lang] || FIRST.en, box = document.createElement('div'), put = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; box.append(e); return e; };
    box.id = 'oyuncu-ilk';
    put('h1', title); const p = put('p', note), go = put('button', TXT.install);
    go.addEventListener('click', () => installNow());
    const no = put('button', stay, 'vazgec'); no.addEventListener('click', () => { box.remove(); ask(); });
    for (const t of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'contextmenu', 'dblclick']) box.addEventListener(t, e => e.stopPropagation());
    addEventListener('appinstalled', () => { go.remove(); p.textContent = fill(TXT.open, GAME.name).replace(/<[^>]+>/g, ''); });
    document.body.append(box); go.focus();
  }

  // why: '' ilk giriş, 'switch' oyuncu değiştir, 'rename' ismi başkası almış: kayıtlar durur, yalnızca isim değişir
  function ask(why = '') {
    const [title, hint, go, note, where, busyName, cityNote] = WORDING[document.documentElement.lang] || WORDING.en, style = document.createElement('style'), form = document.createElement('form');
    style.textContent = `#oyuncu { position: fixed; inset: 0; z-index: 9; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: clamp(8px, 2.6vh, 14px); overflow-y: auto;
      padding: max(4vh, env(safe-area-inset-top)) 20px 12px; text-align: center; background: radial-gradient(circle at 50% 0, #6b3a6e, #2a1c4e 60%, #120d26); }
      #oyuncu h1 { font-size: clamp(24px, 8vmin, 38px); } #oyuncu input, #oyuncu button { width: min(100%, 340px); min-height: 52px; border: 0; border-radius: 14px; font: inherit; font-size: 19px; }
      #oyuncu input { padding: 0 16px; text-align: center; background: #f4ecff; color: #2a1c4e; -webkit-user-select: text; user-select: text; touch-action: auto; }
      #oyuncu div { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; width: min(100%, 640px); } #oyuncu label { display: flex; flex-direction: column; justify-content: flex-end; flex: 1 1 240px; max-width: 340px; font-size: 15px; font-weight: 700; } #oyuncu small { margin: 3px 0 6px; color: #cfc2ee; font-size: 12.5px; font-weight: 400; line-height: 1.3; }
      #oyuncu p:empty { display: none; }
      #oyuncu input:focus-visible { outline: 3px solid #5fe3d6; outline-offset: 2px; } #oyuncu button { background: #ffb84d; color: #2a1605; font-weight: 700; } #oyuncu button:disabled { background: #4a3d75; color: #a99bcb; }
      #oyuncu .vazgec { min-height: 44px; background: #2c2150; color: #f4ecff; font-size: 16px; } #oyuncu .uyari { color: #ffd37a; font-weight: 700; }`;
    form.id = 'oyuncu'; form.innerHTML = '<h1></h1><p id="oyuncu-not"></p><div><label><span></span><small id="oyuncu-ad-not"></small><input name="nickname" aria-describedby="oyuncu-ad-not" maxlength="30" autocomplete="nickname" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="next"></label><label><span></span><small id="oyuncu-sehir-not"></small><input name="city" aria-describedby="oyuncu-sehir-not" maxlength="30" autocomplete="address-level2" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go"></label></div><button disabled></button>';
    const [h, p, , button] = form.children, [input, place] = form.querySelectorAll('input'), [nameText, cityText] = form.querySelectorAll('span'), clean = (box = input) => box.value.replace(/^[\s=+\-@']+/, '').replace(/\s+/g, ' ').trim();
    h.textContent = title; p.setAttribute('aria-live', 'polite'); [note, cityNote].forEach((t, i) => { form.querySelectorAll('small')[i].textContent = t; }); button.textContent = go; nameText.textContent = hint; cityText.textContent = where;
    const missing = () => [input, place].find(box => clean(box).length < 2); // ikisi de zorunlu
    form.addEventListener('input', () => { button.disabled = !!missing(); });
    form.addEventListener('keydown', e => { if (e.key === 'Enter' && missing()) { e.preventDefault(); missing().focus(); } });
    for (const t of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'contextmenu', 'dblclick']) form.addEventListener(t, e => e.stopPropagation()); // oyunun tuşları yazıya karışmasın
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (missing()) return missing().focus();
      enterAs(clean(), clean(place));
    });
    const warn = () => { p.textContent = busyName; p.className = 'uyari'; input.focus(); input.select(); };
    const close = () => { document.activeElement?.blur(); form.remove(); style.remove(); scrollTo(0, 0); };
    async function enterAs(n, c) {
      const id = idOf(n, c), known = !!(read(SHELF) || {})[id];
      if (why === 'switch' && id === idOf(name, city)) return close(); // zaten bu oyuncu
      if (why === 'rename' && (known || id === idOf(name, city))) return warn();
      let r = '';
      if (!known) { // bu telefonun tanıdığı oyuncu sorulmadan girer
        button.disabled = input.disabled = place.disabled = true; button.textContent = '…';
        r = await claim(n, c);
        if (!form.isConnected) return;
        button.disabled = input.disabled = place.disabled = false; button.textContent = go;
        if (r === 'alinmis') return warn();
      }
      if (why === 'switch') {
        become(n, c);
        if (left && r === 'tamam') write(OK, id);
        return;
      }
      name = n; write(NAME, name); city = c; write(CITY, city);
      if (r === 'tamam') write(OK, id);
      if (why === 'rename') { taken = false; Object.assign(wait, { giris: Math.max(1, wait.giris), sentSkor: 0, sentArena: 0, sentDil: '' }); write(MINE, wait); }
      close();
      home();
      check();
    }
    document.head.append(style); document.body.append(form);
    if (why === 'switch') { // vazgeçen ana ekrana döner
      const no = document.createElement('button');
      no.type = 'button'; no.className = 'vazgec'; no.textContent = TXT.back; no.addEventListener('click', close); form.append(no);
      form.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    } else if (name) input.value = name;
    if (why === 'rename') { place.value = city; warn(); } else (missing() || input).focus();
  }
  enter();
  if (!name || !city) { if (window.installReady?.()) first(); else ask(); }
  else home();
}
