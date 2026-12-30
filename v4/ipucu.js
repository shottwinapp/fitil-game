'use strict';
/* Kurtarma oyununda aynı bölümde elenen oyuncuya ipucu: kenarda konuşma balonu gibi duran tuşlar ve açılan açıklama.
   ask: birinci tuş, more: Zor seviyede iki kez üst üste elenince çıkan ikinci tuş, hard: onun açıklaması ({h}: Zor, {n}: Normal), swap: seviyeyi değiştiren tuş, done: değişince yazan */
const TIPS = {
  tr: { ask: 'İpucu ister misin?', more: 'Bir ipucu daha ister misin?', hard: 'Oyunu “{h}” seviyede oynuyorsun. Bir dahaki denemende “{n}” zorluk seviyesinde oynayabilirsin.', swap: '“{n}” seviyeye geç', done: 'Tamam! Bir dahaki denemen “{n}” seviyede olacak.', stages: [
    'Yılan tıslayınca hemen ardından üstüne atılır. Tıslamayı duyar duymaz önünden çekil. Kapı çalılardan birinin altında, çalıları patlat.',
    'Kartal havada uçar, sonra yere konar. Konacağı yeri sana önceden gösterir: orada durma, bombanı bırak ve kaç. Kartal yerdeyken patlamadan etkilenir.',
    'Balık ağzını açınca dümdüz üstüne gelir, yolundan yana çekil. Kum adacıklarında balıklar sana dokunamaz: orada bekle, bombanı oradan bırak.',
    'Büyük ayı, yanında bomba patlatmazsan sana dokunmaz; bombalarını ondan uzakta bırak. Genç ayı kükreyince koşmaya başlar, önünden yana kaç.',
    'Kral kükreyince bütün aslanlar o anda durduğun yere koşar. Oraya bomba bırak ve uzaklaş. Yüksek otların içinde seni göremezler. Dişi aslan yere sinince atlayacak demektir, önünden çekil.',
    'Reis kurt uluyunca bütün sürü olduğu yerde durur. Bomba bırakmak için en doğru zaman budur. Uluma bitince hepsi peşine düşer, o yüzden hemen uzaklaş. Et tabakları kurtları oyalar.',
    'Muhafız seni yalnızca fenerinin ışığında görür. Işığın önüne çıkma, arkasından yaklaşıp bombanı bırak. Seni görürse köşeyi dön, izini kaybeder.',
    'Şövalyenin kalkanı önden gelen patlamayı durdurur, arkadan ya da yandan vur. Hücum edince kenara çekil: duvara çarpar ve sersemler. Bombanı tam o sırada bırak.',
    'Kızaran baca birazdan alev püskürtür, ondan uzaklaş. Yavru ejderha nefes alınca ateş üfleyecek demektir, önünden yana çekil. Anne kükreyince bütün bacalar birden taşar.',
    'Baba Ejderha nefes alınca önünden kaç. Havalanınca yerde kızaran karelerden uzaklaş. Yere konunca yorulur: yanına bomba bırakmak için en doğru zaman budur.'] },
  en: { ask: 'Want a hint?', more: 'Want another hint?', hard: 'You are playing on “{h}”. On your next try you can play on “{n}”.', swap: 'Switch to “{n}”', done: 'Done! Your next try will be on “{n}”.', stages: [
    'Right after a snake hisses, it lunges at you. Step out of its way as soon as you hear it. The door is under one of the bushes, so blast them.',
    'The eagle flies, then lands. It shows you beforehand where it will land: don’t stay there, drop your bomb and run. Blasts hurt it while it is on the ground.',
    'When a fish opens its mouth, it charges straight at you. Step aside. Fish can’t touch you on the sand islands: wait there and drop your bombs from there.',
    'The big bear leaves you alone unless a bomb goes off near him, so drop your bombs away from him. When the young bear roars, it starts running: step aside.',
    'When the king roars, all the lions run to where you are standing. Drop a bomb there and get away. They can’t see you in the tall grass. When a lioness crouches, she is about to leap: step aside.',
    'When the leader howls, the whole pack stands still. That is the best time to drop a bomb. When the howl ends they all chase you, so get away at once. Plates of meat keep them busy.',
    'A guard only sees you in the light of his lantern. Stay out of the light, come up from behind and drop your bomb. If he sees you, turn a corner and he loses you.',
    'A knight’s shield stops blasts from the front, so strike from behind or the side. When he charges, step aside: he hits the wall and gets dizzy. Drop your bomb right then.',
    'A glowing chimney is about to spit fire, so keep away. When a young dragon breathes in, it is about to blow fire: step aside. When the mother roars, all the chimneys erupt at once.',
    'When Papa Dragon breathes in, get out of his way. When he takes off, keep away from the glowing squares. After he lands he is tired: that is the best time to drop a bomb next to him.'] },
  de: { ask: 'Möchtest du einen Tipp?', more: 'Noch einen Tipp?', hard: 'Du spielst auf „{h}“. Beim nächsten Versuch kannst du auf „{n}“ spielen.', swap: 'Zu „{n}“ wechseln', done: 'Gut! Dein nächster Versuch ist auf „{n}“.', stages: [
    'Gleich nach dem Zischen schnellt die Schlange auf dich zu. Weich aus, sobald du es hörst. Die Tür ist unter einem der Büsche, spreng sie weg.',
    'Der Adler fliegt und landet dann. Er zeigt dir vorher, wo er landet: bleib nicht dort, leg deine Bombe und lauf. Am Boden treffen ihn Explosionen.',
    'Reißt ein Fisch das Maul auf, schießt er geradeaus auf dich zu. Weich zur Seite aus. Auf den Sandinseln bist du sicher: warte dort und leg deine Bomben von dort.',
    'Der große Bär lässt dich in Ruhe, solange neben ihm nichts explodiert. Leg deine Bomben weit weg von ihm. Brüllt der junge Bär, rennt er los: weich zur Seite aus.',
    'Brüllt der König, rennen alle Löwen dorthin, wo du gerade stehst. Leg dort eine Bombe und lauf weg. Im hohen Gras sehen sie dich nicht. Duckt sich eine Löwin, springt sie gleich: weich aus.',
    'Heult der Anführer, bleibt das ganze Rudel stehen. Das ist der beste Moment für eine Bombe. Danach jagen dich alle, also lauf sofort weg. Fleischteller lenken die Wölfe ab.',
    'Eine Wache sieht dich nur im Licht ihrer Laterne. Bleib aus dem Licht, komm von hinten und leg deine Bombe. Sieht sie dich, lauf um die Ecke, dann verliert sie dich.',
    'Der Schild hält Explosionen von vorn ab, triff von hinten oder von der Seite. Stürmt der Ritter los, weich aus: er prallt gegen die Wand und taumelt. Leg genau dann deine Bombe.',
    'Ein glühender Kamin spuckt gleich Feuer, geh weg davon. Atmet ein junger Drache ein, speit er gleich Feuer: weich zur Seite aus. Brüllt die Mutter, brechen alle Kamine auf einmal aus.',
    'Atmet Papa Drache ein, lauf aus seiner Richtung. Hebt er ab, meide die glühenden Felder. Nach der Landung ist er müde: das ist der beste Moment für eine Bombe neben ihm.'] },
  fr: { ask: 'Tu veux un indice ?', more: 'Encore un indice ?', hard: 'Tu joues en « {h} ». Au prochain essai, tu peux jouer en « {n} ».', swap: 'Passer en « {n} »', done: 'C’est fait ! Ton prochain essai sera en « {n} ».', stages: [
    'Juste après avoir sifflé, le serpent se jette sur toi. Écarte-toi dès que tu l’entends. La porte est sous un des buissons, fais-les sauter.',
    'L’aigle vole, puis se pose. Il te montre d’avance où il va se poser : ne reste pas là, lâche ta bombe et fuis. Au sol, les explosions le touchent.',
    'Quand un poisson ouvre la gueule, il fonce droit sur toi. Écarte-toi. Sur les îlots de sable, les poissons ne peuvent pas te toucher : attends là et lâche tes bombes de là.',
    'Le grand ours te laisse tranquille si rien n’explose près de lui, alors lâche tes bombes loin de lui. Quand le jeune ours rugit, il se met à courir : écarte-toi.',
    'Quand le roi rugit, tous les lions courent là où tu te trouves. Lâche une bombe à cet endroit et éloigne-toi. Dans les hautes herbes, ils ne te voient pas. Une lionne qui se tapit va bondir : écarte-toi.',
    'Quand le chef hurle, toute la meute s’arrête. C’est le meilleur moment pour lâcher une bombe. Ensuite, ils te poursuivent tous, alors éloigne-toi vite. Les plats de viande les occupent.',
    'Un garde ne te voit que dans la lumière de sa lanterne. Reste hors de la lumière, approche par-derrière et lâche ta bombe. S’il te voit, tourne au coin et il perd ta trace.',
    'Le bouclier arrête les explosions de face : frappe par-derrière ou de côté. Quand le chevalier charge, écarte-toi : il heurte le mur et reste sonné. Lâche ta bombe à ce moment-là.',
    'Une cheminée rougie va cracher du feu, éloigne-toi. Quand un jeune dragon inspire, il va souffler des flammes : écarte-toi. Quand la mère rugit, toutes les cheminées débordent d’un coup.',
    'Quand Papa Dragon inspire, fuis sa trajectoire. Quand il s’envole, évite les cases rougies. Une fois posé, il est fatigué : c’est le meilleur moment pour lâcher une bombe près de lui.'] },
  es: { ask: '¿Quieres una pista?', more: '¿Quieres otra pista?', hard: 'Estás jugando en «{h}». En tu próximo intento puedes jugar en «{n}».', swap: 'Cambiar a «{n}»', done: '¡Listo! Tu próximo intento será en «{n}».', stages: [
    'Justo después de silbar, la serpiente se lanza sobre ti. Apártate en cuanto la oigas. La puerta está bajo uno de los arbustos: hazlos explotar.',
    'El águila vuela y luego se posa. Te muestra antes dónde va a posarse: no te quedes ahí, suelta tu bomba y corre. En el suelo, las explosiones le hacen daño.',
    'Cuando un pez abre la boca, va directo hacia ti. Apártate a un lado. En las islas de arena los peces no pueden tocarte: espera ahí y suelta tus bombas desde ahí.',
    'El oso grande te deja en paz si nada explota cerca de él, así que suelta tus bombas lejos. Cuando el oso joven ruge, echa a correr: apártate a un lado.',
    'Cuando el rey ruge, todos los leones corren hacia donde estás. Suelta ahí una bomba y aléjate. Entre las hierbas altas no te ven. Si una leona se agacha, va a saltar: apártate.',
    'Cuando el jefe aúlla, toda la manada se queda quieta. Es el mejor momento para soltar una bomba. Después todos te persiguen, así que aléjate enseguida. Los platos de carne los distraen.',
    'Un guardia solo te ve con la luz de su farol. No entres en la luz, acércate por detrás y suelta tu bomba. Si te ve, dobla una esquina y te perderá.',
    'El escudo detiene las explosiones de frente: golpea por detrás o de lado. Cuando el caballero embiste, apártate: choca con la pared y queda aturdido. Suelta tu bomba justo entonces.',
    'Una chimenea al rojo va a escupir fuego, aléjate. Cuando un dragón joven toma aire, va a echar fuego: apártate a un lado. Cuando la madre ruge, todas las chimeneas estallan a la vez.',
    'Cuando Papá Dragón toma aire, quítate de delante. Cuando alza el vuelo, aléjate de las casillas al rojo. Al posarse está cansado: es el mejor momento para soltar una bomba a su lado.'] },
  pt: { ask: 'Queres uma dica?', more: 'Queres mais uma dica?', hard: 'Estás a jogar em “{h}”. Na próxima tentativa podes jogar em “{n}”.', swap: 'Mudar para “{n}”', done: 'Pronto! A tua próxima tentativa será em “{n}”.', stages: [
    'Logo depois de silvar, a cobra atira-se a ti. Afasta-te assim que a ouvires. A porta está debaixo de um dos arbustos: rebenta-os.',
    'A águia voa e depois pousa. Mostra-te antes onde vai pousar: não fiques aí, larga a bomba e foge. No chão, as explosões atingem-na.',
    'Quando um peixe abre a boca, vem direito a ti. Desvia-te para o lado. Nas ilhas de areia os peixes não te tocam: espera aí e larga as bombas a partir daí.',
    'O urso grande deixa-te em paz se nada explodir perto dele, por isso larga as bombas longe. Quando o urso jovem ruge, começa a correr: desvia-te para o lado.',
    'Quando o rei ruge, todos os leões correm para onde estás. Larga aí uma bomba e afasta-te. Nas ervas altas não te veem. Quando uma leoa se agacha, vai saltar: desvia-te.',
    'Quando o chefe uiva, toda a alcateia fica parada. É a melhor altura para largar uma bomba. Depois todos te perseguem, por isso afasta-te logo. Os pratos de carne distraem-nos.',
    'Um guarda só te vê à luz da lanterna. Fica fora da luz, aproxima-te por trás e larga a bomba. Se te vir, vira uma esquina e ele perde-te.',
    'O escudo trava as explosões de frente: ataca por trás ou de lado. Quando o cavaleiro investe, desvia-te: bate na parede e fica tonto. Larga a bomba nesse momento.',
    'Uma chaminé em brasa vai cuspir fogo, afasta-te. Quando um dragão jovem inspira, vai soprar fogo: desvia-te para o lado. Quando a mãe ruge, todas as chaminés rebentam ao mesmo tempo.',
    'Quando o Papá Dragão inspira, sai da frente dele. Quando levanta voo, afasta-te das casas em brasa. Depois de pousar fica cansado: é a melhor altura para largar uma bomba ao lado dele.'] },
  it: { ask: 'Vuoi un indizio?', more: 'Vuoi un altro indizio?', hard: 'Stai giocando in “{h}”. Al prossimo tentativo puoi giocare in “{n}”.', swap: 'Passa a “{n}”', done: 'Fatto! Il prossimo tentativo sarà in “{n}”.', stages: [
    'Subito dopo il sibilo, il serpente ti si lancia addosso. Spostati appena lo senti. La porta è sotto uno dei cespugli: falli saltare.',
    'L’aquila vola e poi si posa. Ti mostra prima dove si poserà: non restare lì, lascia la bomba e scappa. A terra le esplosioni la colpiscono.',
    'Quando un pesce apre la bocca, viene dritto verso di te. Spostati di lato. Sulle isole di sabbia i pesci non ti toccano: aspetta lì e lascia le bombe da lì.',
    'L’orso grande ti lascia in pace se nulla esplode vicino a lui, quindi lascia le bombe lontano. Quando l’orso giovane ruggisce, comincia a correre: spostati di lato.',
    'Quando il re ruggisce, tutti i leoni corrono dove ti trovi. Lascia lì una bomba e allontanati. Nell’erba alta non ti vedono. Se una leonessa si acquatta, sta per saltare: spostati.',
    'Quando il capo ulula, tutto il branco si ferma. È il momento migliore per lasciare una bomba. Poi ti inseguono tutti, quindi allontanati subito. I piatti di carne li distraggono.',
    'Una guardia ti vede solo alla luce della lanterna. Resta fuori dalla luce, avvicinati da dietro e lascia la bomba. Se ti vede, gira l’angolo e ti perderà.',
    'Lo scudo ferma le esplosioni frontali: colpisci da dietro o di lato. Quando il cavaliere carica, spostati: sbatte contro il muro e resta stordito. Lascia la bomba proprio allora.',
    'Un camino rovente sta per sputare fuoco, allontanati. Quando un giovane drago inspira, sta per soffiare fiamme: spostati di lato. Quando la madre ruggisce, tutti i camini esplodono insieme.',
    'Quando Papà Drago inspira, togliti dalla sua traiettoria. Quando si alza in volo, allontanati dalle caselle roventi. Dopo l’atterraggio è stanco: è il momento migliore per lasciargli accanto una bomba.'] },
  nl: { ask: 'Wil je een hint?', more: 'Wil je nog een hint?', hard: 'Je speelt op “{h}”. Bij je volgende poging kun je op “{n}” spelen.', swap: 'Naar “{n}”', done: 'Klaar! Je volgende poging is op “{n}”.', stages: [
    'Meteen na het sissen schiet de slang op je af. Ga opzij zodra je het hoort. De deur zit onder een van de struiken: blaas ze op.',
    'De arend vliegt en landt daarna. Hij laat je vooraf zien waar hij landt: blijf daar niet staan, leg je bom en ren weg. Op de grond raken ontploffingen hem.',
    'Als een vis zijn bek opent, komt hij recht op je af. Ga opzij. Op de zandeilandjes kunnen vissen je niet raken: wacht daar en leg je bommen vanaf daar.',
    'De grote beer laat je met rust zolang er niets naast hem ontploft, dus leg je bommen ver van hem. Als de jonge beer brult, begint hij te rennen: ga opzij.',
    'Als de koning brult, rennen alle leeuwen naar waar jij staat. Leg daar een bom en ga weg. In het hoge gras zien ze je niet. Duikt een leeuwin ineen, dan springt ze zo: ga opzij.',
    'Als de leider huilt, staat de hele roedel stil. Dat is het beste moment voor een bom. Daarna jagen ze allemaal op je, dus ga meteen weg. Borden met vlees leiden ze af.',
    'Een wachter ziet je alleen in het licht van zijn lantaarn. Blijf uit het licht, kom van achteren en leg je bom. Ziet hij je, ga dan een hoek om en hij raakt je kwijt.',
    'Het schild houdt ontploffingen van voren tegen: raak hem van achteren of opzij. Stormt de ridder op je af, ga opzij: hij botst tegen de muur en wordt duizelig. Leg juist dan je bom.',
    'Een gloeiende schoorsteen spuwt zo vuur, ga er weg. Als een jonge draak inademt, gaat hij vuur blazen: ga opzij. Als de moeder brult, barsten alle schoorstenen tegelijk uit.',
    'Als Papa Draak inademt, ga dan voor hem weg. Stijgt hij op, blijf dan weg van de gloeiende vakken. Na de landing is hij moe: dat is het beste moment voor een bom naast hem.'] },
  ru: { ask: 'Дать совет?', more: 'Ещё один совет?', hard: 'Ты играешь на уровне «{h}». В следующий раз можно сыграть на уровне «{n}».', swap: 'Включить «{n}»', done: 'Готово! Следующая попытка будет на уровне «{n}».', stages: [
    'Сразу после шипения змея бросается на тебя. Уходи с её пути, как только услышишь. Дверь под одним из кустов: взрывай их.',
    'Орёл летает, а потом садится. Он заранее показывает, куда сядет: не стой там, оставь бомбу и беги. На земле взрыв его достаёт.',
    'Когда рыба открывает пасть, она несётся прямо на тебя. Отойди в сторону. На песчаных островках рыбы тебя не тронут: жди там и оттуда ставь бомбы.',
    'Большой медведь не тронет тебя, если рядом с ним ничего не взрывать, поэтому ставь бомбы подальше. Когда молодой медведь рычит, он сейчас побежит: отойди в сторону.',
    'Когда царь рычит, все львы бегут туда, где ты стоишь. Оставь там бомбу и уходи. В высокой траве тебя не видно. Если львица припала к земле, она сейчас прыгнет: отойди.',
    'Когда вожак воет, вся стая замирает. Это лучший момент для бомбы. Потом все бросятся за тобой, поэтому сразу уходи. Тарелки с мясом отвлекают волков.',
    'Стражник видит тебя только в свете фонаря. Не выходи на свет, подойди сзади и оставь бомбу. Если тебя заметили, сверни за угол, и он потеряет след.',
    'Щит останавливает взрыв спереди: бей сзади или сбоку. Когда рыцарь бросается вперёд, отойди: он врежется в стену и растеряется. Ставь бомбу именно тогда.',
    'Раскалённая труба сейчас выбросит огонь, отойди от неё. Когда дракончик вдыхает, он сейчас дохнёт огнём: отойди в сторону. Когда мать рычит, вспыхивают сразу все трубы.',
    'Когда Папа Дракон вдыхает, уходи с его пути. Когда он взлетает, держись подальше от раскалённых клеток. После посадки он устаёт: это лучший момент, чтобы оставить бомбу рядом с ним.'] },
};
const tipWords = s => s.replaceAll('{h}', TXT.hard).replaceAll('{n}', TXT.normal);

const NO_FAILS = { f: -1, n: 0 };
let fails = NO_FAILS; // f: son elenilen bölüm, n: orada üst üste kaç kez elendi. Kayıtla birlikte saklanır
function noteFail() {
  if (inArena() || duel) return;
  fails = { f: floor, n: (fails.f === floor ? fails.n : 0) + 1 };
}
function noteSlip() { // köprüden düşen oraya geri dönemez, bu yüzden köprüde ipucu ilk can gidince çıkar
  if (level.land === 'bridge' && fails.f !== floor) { fails = { f: floor, n: 1 }; showTips(); }
}

const tipBar = byId('tips'), tipBox = byId('tip');
const tipKind = () => { // görünen tuş sayısı
  if (duel || demo || inArena() || fails.f !== floor || !['play', 'over'].includes(mode)) return 0;
  return fails.n > 1 && conf.hard && level.land !== 'bridge' ? 2 : 1;
};
function showTips() { // her ekran değişiminde çağrılır
  const n = tipKind(), T = TIPS[tongue];
  tipBox.hidden = true;
  tipBar.hidden = !n; tipBar.dataset.mode = mode;
  tipBar.style.setProperty('--side', Math.max(74, view.ox - Math.max(12, view.l) - 6) + 'px'); // tahtanın solunda kalan yer
  [T.ask, T.more].forEach((text, i) => { const b = tipBar.children[i]; b.textContent = text; b.hidden = i >= n; });
}
function openTip(second) {
  const T = TIPS[tongue], playing = mode === 'play';
  if (playing) { setMode('pause'); byId('screen').hidden = true; } // okurken oyun durur
  tipBox.dataset.back = playing ? 'play' : '';
  byId('tip-name').textContent = second ? TXT.diff[0] : TXT.levels[floor][0];
  byId('tip-text').textContent = second ? tipWords(T.hard) : T.stages[floor];
  byId('tip-swap').hidden = !second; byId('tip-swap').textContent = tipWords(T.swap);
  byId('tip-ok').textContent = TXT.ok;
  tipBar.hidden = true; tipBox.hidden = false;
}
function closeTip() {
  tipBox.hidden = true;
  if (tipBox.dataset.back) resume(); else showTips();
}
[...tipBar.children].forEach((b, i) => {
  let from = null;
  b.addEventListener('pointerdown', e => { // parmak tuşun üstünden sürüklenirse yürüme yarıda kalmasın
    from = [e.clientX, e.clientY];
    if (mode === 'play' && !stick) stick = { id: e.pointerId, bx: e.clientX, by: e.clientY, x: e.clientX, y: e.clientY, dir: null };
  });
  b.addEventListener('click', e => {
    b.blur();
    if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 14) return;
    openTip(!!i);
  });
});
byId('tip-ok').addEventListener('click', closeTip);
byId('tip-swap').addEventListener('click', () => { // yeni seviye bölüm yeniden başlayınca geçerli olur
  conf.hard = false; store.set('conf', conf);
  byId('tip-text').textContent = tipWords(TIPS[tongue].done); byId('tip-swap').hidden = true;
});
