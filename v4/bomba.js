'use strict';
/* Bombalar: herkes kendi döneminin bombasını koyar. Çizimler 1 birimlik karede; left: kalan süre (1 yeni kondu, 0 patlıyor), fitil o kadar uzundur */
const BOMBS = (() => {
const T = 6.2832, path=(g,p,f,s,w)=>{g.beginPath();p(g);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w||.03;g.lineJoin=g.lineCap='round';g.stroke()}};
const rad=(g,x,y,r,a)=>{const k=g.createRadialGradient(x,y,0,x,y,r);a.forEach((c,i)=>k.addColorStop(i/(a.length-1),c));return k}, lin=(g,x0,y0,x1,y1,a)=>{const k=g.createLinearGradient(x0,y0,x1,y1);a.forEach((c,i)=>k.addColorStop(i/(a.length-1),c));return k};
const INK='#1c1420';
// fitil: kalan süre kadar uzun, ucunda kıvılcım
function wick(g,p0,p1,p2,left,t,col='#d8b98a'){const n=14,e=Math.max(.08,left);const at=u=>[(1-u)*(1-u)*p0[0]+2*u*(1-u)*p1[0]+u*u*p2[0],(1-u)*(1-u)*p0[1]+2*u*(1-u)*p1[1]+u*u*p2[1]];
 const line=(c,w)=>path(g,q=>{for(let i=0;i<=n;i++){const[x,y]=at(e*i/n);i?q.lineTo(x,y):q.moveTo(x,y)}},0,c,w);line(INK,.075);line(col,.045);
 const[x,y]=at(e),r=.1+.02*Math.sin(t*31);g.fillStyle=rad(g,x,y,r*1.9,['rgba(255,190,70,.85)','rgba(255,120,30,0)']);g.fillRect(x-.25,y-.25,.5,.5);
 path(g,q=>{for(let i=0;i<16;i++){const a=i*T/16+t*5,k=i%2?r*.38:r*(i%4?1:.75);q.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}q.closePath()},'#ffd23e');disc(g,x,y,r*.36,r*.36,'#fffbe6')}
const iron=(g,l,t)=>{path(g,q=>q.arc(.48,.58,.3,0,T),rad(g,.38,.46,.42,['#8b93a8','#474c5e','#1f212c']),INK,.035);path(g,q=>q.ellipse(.36,.45,.085,.05,-.7,0,T),'rgba(255,255,255,.6)');path(g,q=>q.arc(.48,.58,.235,.5,1.9),0,'rgba(150,165,200,.35)',.03);
 g.save();g.translate(.655,.355);g.rotate(.66);path(g,q=>q.rect(-.09,-.055,.18,.11),lin(g,-.09,0,.09,0,['#7d8496','#3a3e4c']),INK,.03);g.restore();wick(g,[.69,.31],[.76,.12],[.93,.2],l,t)};
const clay=(g,l,t)=>{path(g,q=>{q.moveTo(.37,.36);q.bezierCurveTo(.1,.46,.14,.86,.36,.89);q.lineTo(.62,.89);q.bezierCurveTo(.84,.86,.88,.46,.61,.36);q.closePath()},rad(g,.38,.52,.5,['#eaa36a','#c26a3a','#7c3a20']),INK,.035);
 path(g,q=>q.rect(.355,.27,.27,.1),lin(g,.35,0,.63,0,['#d98a55','#8d4526']),INK,.03);path(g,q=>q.ellipse(.49,.27,.17,.05,0,0,T),'#e8a873',INK,.03);path(g,q=>q.ellipse(.49,.27,.1,.028,0,0,T),'#f1e3c4');
 for(const y of[.56,.62])path(g,q=>{q.moveTo(.175,y);q.quadraticCurveTo(.49,y+.09,.805,y)},0,'#5d2a16',.028);path(g,q=>{for(let i=0;i<7;i++){const x=.25+i*.08;q.moveTo(x,.75+(i%2?0:.04));q.lineTo(x+.08,.75+(i%2?.04:0))}},0,'#f0c08c',.022);path(g,q=>q.ellipse(.31,.5,.045,.075,.5,0,T),'rgba(255,240,215,.5)');wick(g,[.5,.26],[.52,.06],[.8,.1],l,t,'#efe2c6')};
const tnt=(g,l,t)=>{const st=(x,y,c)=>{path(g,q=>{q.moveTo(x-.1,y+.05);q.lineTo(x-.1,.87);q.quadraticCurveTo(x,.92,x+.1,.87);q.lineTo(x+.1,y+.05);q.closePath()},lin(g,x-.1,0,x+.1,0,c),INK,.03);path(g,q=>q.ellipse(x,y+.05,.1,.04,0,0,T),'#f0dcb4',INK,.025);disc(g,x,y+.05,.03,.013,INK)};
 st(.49,.2,['#c23a2c','#8a2018']);st(.3,.3,['#f0644c','#a92c20']);st(.68,.3,['#e4523c','#8f2119']);st(.49,.36,['#ff7a5e','#e04632','#a52a1e']);
 for(const y of[.55,.61,.67]){path(g,q=>{q.moveTo(.2,y);q.quadraticCurveTo(.49,y+.07,.78,y)},0,INK,.06);path(g,q=>{q.moveTo(.2,y);q.quadraticCurveTo(.49,y+.07,.78,y)},0,'#e2c48e',.036)}
 wick(g,[.49,.24],[.54,.02],[.84,.13],l,t)};
return { clay, iron, tnt };
})();
const BOMB_OF = { de: 'clay', fr: 'clay', pt: 'clay', nl: 'clay', tr: 'iron', en: 'iron', es: 'iron', it: 'iron', ru: 'tnt', emrah: 'iron' }; // Orta Çağ çömlek, barutlu dönem demir, 1870 ve sonrası dinamit
const heroBomb = () => typeof duo === 'undefined' ? 'emrah' : duo; // Ejderya'da Emrah, Dragon'da seçili karakter
const drawBomb = (g, id, left = .95, t = 0) => BOMBS[BOMB_OF[id] || 'iron'](g, left, t);
