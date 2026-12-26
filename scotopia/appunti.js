// Le indicazioni: i nomi scritti a mano da Evro, presi dai suoi schizzi, attaccati alle cose. E i quattro fogli da cui è nata la stanza.
import {T,lingua} from './lingua.js';
const $=i=>document.getElementById(i),lim=(x,a,b)=>Math.min(b,Math.max(a,x));
const DIM={sedia:[160,78],appendiabiti:[238,99],tavolo:[192,94],letto:[180,71],parete:[312,136],entrata:[351,69],uscita:[243,61],luci:[478,186],percorso:[357,216],spettatore:[552,225],ombre:[385,102],pavimento:[604,103],specchio:[420,191]};
const LARGO={sedia:78,appendiabiti:116,tavolo:94,letto:88,parete:150,entrata:138,uscita:104,luci:158,percorso:140,spettatore:168,ombre:122,pavimento:158,specchio:150};
const NOMI={sedia:'Sedia',appendiabiti:'Appendiabiti',tavolo:'Tavolo',letto:'Letto',parete:'Parete luminosa',entrata:'Entrata',uscita:'Uscita',luci:'Luci bianche',percorso:'Percorso ad S',spettatore:'Ipotetico spettatore',ombre:'Ombre',pavimento:'Pavimento',specchio:'Specchio spia'};
// testi: le parole degli schizzi; per gli oggetti, quelle del progetto. f = foglio, r = ritaglio sul foglio
const NOTE={
 parete:['Parete-muro LED. Forte luce rossa, prodotta quando non viene rilevato movimento. Illuminazione esponenziale (ma repentina). Lo spettatore non sa che quel muro produce luce.',1,[58,626,872,748]],
 luci:['Agli angoli opposti, forti luci bianche con luce verso il basso. Si attivano quando la luce/parete non è attiva.',1,[512,862,972,1338]],
 specchio:['Parete fatta in specchio spia. Lo spettatore (chi entra) vede uno specchio. Da fuori, chi assiste vede cosa succede. Ci sono quindi due tipi di spettatori: chi entra e chi resta a guardare.',4,[356,652,940,990]],
 entrata:['Chi ha scelto di rimanere fuori non può entrare in seguito.',4,[72,698,364,866]],
 uscita:['Chi è entrato ed uscito può successivamente fare parte del pubblico.',4,[72,870,378,1052]],
 spettatore:['Ci si può muovere nella stanza, ma con cautela. Questo spinge lo spettatore a comunicare con sconosciuti.',1,[600,372,972,606]],
 ombre:['Una volta che non viene rilevato il movimento la parete si illumina. In questo modo parte il potenziale pareidolico degli oggetti.',2,[150,420,1000,1310]],
 percorso:['Percorso ad S, dall’entrata all’uscita, fra gli oggetti.',3,[92,800,972,1236]],
 letto:['Il letto sfatto viene da «My Bed» di Tracey Emin (1998), dove chi manca si vede lo stesso.',3,[430,800,860,1090]],
 tavolo:['Un tavolo, di sbieco: il percorso gli gira attorno.',3,[300,800,730,1090]],
 sedia:['Vestiti su una sedia. Nel rosso, qualcuno di spalle.',2,[120,220,520,940]],
 appendiabiti:['Un cappotto su un appendiabiti. Nel rosso, qualcuno in piedi.',3,[300,470,740,730]],
 pavimento:['Le pareti aperte attorno al pavimento, come una scatola.',4,[112,226,968,640]]
};
const RIT={1:[28,118,972,1372],2:[56,40,1084,1406],3:[74,56,972,1316],4:[68,126,1004,1366]};
// due punti dello schizzo e dove cadono nella stanza: servono a far combaciare il foglio e la vista
const FOTO=[{a:[180,745],A:[-4,3.6,-3],b:[636,1040],B:[4,0,-3]},{a:[290,600],A:[-2.55,.12,-1.0],b:[690,600],B:[-1.50,.12,-1.15]},{a:[328,830],A:[-4,0,-3],b:[752,1064],B:[4,0,3]},{a:[357,392],A:[-4,0,-3],b:[665,522],B:[4,0,3]}];
const TITOLI=['La stanza e le luci','Le ombre','Il percorso','Le pareti e lo specchio'];
export function creaAppunti(X){
  const{S,cam,THREE,FOGLI}=X,V=new THREE.Vector3(),box=$('etichette'),svg=$('linee'),A={attivo:false,disegno:false,nota:null};let visibili='';
  const persona=()=>{let b=null,d=99;for(const g of S.gente){const e=Math.hypot(g.x-cam.position.x,g.z-cam.position.z);if(Math.abs(g.x)<3.9&&e<d&&e>.9){d=e;b=g}}return b};
  const P={
   parete:()=>[.9,2.75,-3],specchio:()=>[-1.4,2.3,3],luci:()=>[-3.66,3.1,2.62],luci2:()=>[3.66,3.1,2.62],entrata:()=>[4,2.15,-.1],uscita:()=>[-4,2.15,-.1],sedia:()=>[-2.55,1.12,-1.0],appendiabiti:()=>[-.32,1.80,-1.12],tavolo:()=>[-1.10,.86,.42],letto:()=>[1.65,.78,1.45],percorso:()=>[.30,.01,-.25],
   spettatore:()=>{const g=persona();return g?[g.x,1.80*g.scala,g.z]:null},
   ombre:()=>{const g=persona();if(!g)return null;if(S.rosso>.25){const dx=g.x,dz=g.z+3,l=Math.hypot(dx,dz)||1;return[lim(g.x+dx/l*1.0,-3.8,3.8),.01,Math.min(g.z+dz/l*1.0,2.8)]}const q=g.x>0?-1:1,dx=g.x-q*3.6,dz=g.z-2.55,l=Math.hypot(dx,dz)||1;return[lim(g.x+dx/l*.8,-3.8,3.8),.01,Math.max(-2.8,g.z+dz/l*.8)]},
   pavimento:()=>[0,.01,2.2]};
  // scostamenti dell'etichetta, in parti dello schermo, per ogni foglio
  const VISTE=[
   {parete:[.30,-.10],luci:[0,-.17],entrata:[.15,.02],uscita:[-.13,.05],letto:[.20,.20],sedia:[-.13,-.16],appendiabiti:[.02,-.15],tavolo:[-.10,.22]},
   {sedia:[-.13,-.20],spettatore:[.20,-.06],ombre:[-.19,.02],parete:[-.10,-.06]},
   {parete:[.20,-.07],luci:[.06,.12],entrata:[.14,-.05],uscita:[-.14,-.05],letto:[.22,.04],sedia:[-.05,-.16],appendiabiti:[.07,-.15],tavolo:[-.13,.17],percorso:[.13,-.10]},
   {parete:[.17,-.05],entrata:[.12,-.17],uscita:[-.12,-.17],pavimento:[.0,.0],specchio:[.16,.08]}];
  const el={},ln={};
  for(const k in NOMI){const b=document.createElement('button');b.className='et';b.id='et-'+k;b.style.setProperty('--m',`url(e_${k}.webp)`);if(window.DATI)b.style.setProperty('--m',`url(${window.DATI['e_'+k+'.webp']})`);b.innerHTML='<i></i>';b.hidden=true;b.onclick=()=>{A.nota=A.nota===k?null:k;scheda()};box.append(b);el[k]={b,x:0,y:0,on:0,w:DIM[k][0],h:DIM[k][1]}}
  const nomi_=()=>{for(const k in NOMI){el[k].b.setAttribute('aria-label',T(NOMI[k])+': '+T('leggi l’appunto'));el[k].b.dataset.en=lingua()==='en'?T(NOMI[k]):''}};nomi_();document.addEventListener('lingua',nomi_);
  const NS='http://www.w3.org/2000/svg';for(const k of[...Object.keys(NOMI),'luci2']){const p=document.createElementNS(NS,'path');p.setAttribute('pathLength','1');svg.append(p);ln[k]=p}
  const src=i=>window.DATI?window.DATI[`foglio${i}.webp`]:`foglio${i}.webp`;
  function scheda(){const n=$('scheda');if(!A.nota){n.hidden=true;return}const[t,f,r]=NOTE[A.nota],R=RIT[f],W=R[2]-R[0],Hh=R[3]-R[1],w=r[2]-r[0],h=r[3]-r[1];const l=Math.min(320,innerWidth-64),alt=Math.min(l*h/w,innerHeight*.36),la=alt*w/h;
    n.hidden=false;$('sch-t').textContent=T(NOMI[A.nota]);$('sch-p').textContent=T(t);const c=$('sch-r');c.style.width=la+'px';c.style.height=alt+'px';c.style.backgroundImage=`url(${src(f)})`;const k=la/w;c.style.backgroundSize=`${W*k}px ${Hh*k}px`;c.style.backgroundPosition=`${-(r[0]-R[0])*k}px ${-(r[1]-R[1])*k}px`}
  $('sch-x').onclick=()=>{A.nota=null;scheda()};
  const pro=(p)=>{V.set(...p).applyMatrix4(cam.matrixWorldInverse);const z=-V.z;V.applyMatrix4(cam.projectionMatrix);return{x:(V.x*.5+.5)*innerWidth,y:(.5-V.y*.5)*innerHeight,z}};
  // punti che seguono le pareti quando la scatola si apre
  function aperto(k,p){const a=S.aperto*Math.PI/2;if(!a)return p;const c=Math.cos(a),s=Math.sin(a),[x,y,z]=p;if(k==='parete'){return[x,y*c,-3-y*s]}if(k==='entrata')return[4+y*s,y*c,z];if(k==='uscita')return[-4-y*s,y*c,z];if(k==='specchio')return[x,y*c,3+y*s];return p}
  let cT=[];const poi=(f,t)=>cT.push(setTimeout(f,t));
  A.foglio=i=>{cT.forEach(clearTimeout);cT=[];A.nota=null;scheda();X.vaiFoglio(i);A.attivo=false;const im=$('foto');im.style.transition='none';im.src=src(i+1);im.hidden=false;im.style.opacity=1;$('barraF').hidden=false;$('fTit').textContent=`${T('Foglio')} ${i+1} ${T('di')} 4: ${T(TITOLI[i])}`;for(const b of $('barraF').querySelectorAll('[data-f]'))b.setAttribute('aria-pressed',+b.dataset.f===i);A.fT=performance.now();A.luce(false);
    poi(()=>{im.style.transition='opacity 1.5s ease';im.style.opacity=0;A.attivo=true;S.uE=0},i===3?1500:1700);poi(()=>{im.hidden=true},3400);if(i!==3)poi(()=>A.luce(true),i===1?6500:8200)};
  A.luce=si=>{A.accesa=si;S.dis=si?0:1;$('fLuce').setAttribute('aria-pressed',si);$('fLuce').textContent=T(si?'Torna al disegno':'Accendi la stanza');$('fLuce').hidden=S.foglio===3};
  $('fLuce').onclick=()=>{cT.slice(2).forEach(clearTimeout);A.luce(!A.accesa)};for(const b of $('barraF').querySelectorAll('[data-f]'))b.onclick=()=>A.foglio(+b.dataset.f);
  $('fEntra').onclick=()=>{const t=A.attivo;A.chiudi();A.attivo=true;X.libero();A.stato()};$('fEsci').onclick=()=>{A.chiudi();X.inizio()};
  A.chiudi=()=>{cT.forEach(clearTimeout);cT=[];$('barraF').hidden=true;$('foto').hidden=true;A.attivo=false;A.nota=null;A.disegno=false;scheda();A.stato()};
  A.stato=()=>{$('bindic').setAttribute('aria-pressed',A.attivo);$('bdis').setAttribute('aria-pressed',A.disegno)};
  $('bindic').onclick=()=>{A.attivo=!A.attivo;S.uE=0;if(!A.attivo){A.nota=null;scheda()}A.stato()};$('bdis').onclick=()=>{A.disegno=!A.disegno;S.disV=.62;S.dis=A.disegno?1:0;A.stato()};$('bfogli').onclick=()=>A.foglio(0);
  // la fotografia del foglio, sovrapposta alla vista
  function foto(){const im=$('foto');if(im.hidden||!im.naturalWidth)return;const f=FOTO[S.foglio],R=RIT[S.foglio+1],k=im.naturalWidth/(R[2]-R[0]);cam.updateMatrixWorld();const a=pro(f.A),b=pro(f.B),ax=(f.a[0]-R[0])*k,ay=(f.a[1]-R[1])*k,bx=(f.b[0]-R[0])*k,by=(f.b[1]-R[1])*k;const s=Math.hypot(b.x-a.x,b.y-a.y)/Math.hypot(bx-ax,by-ay),t=Math.max(0,Math.min(1,(performance.now()-A.fT-250)/1400)),q=t*t*(3-2*t);
    // parte come foglio intero e si avvicina finché combacia
    const s0=Math.min(innerHeight*.94/im.naturalHeight,innerWidth*.94/im.naturalWidth),x0=(innerWidth-im.naturalWidth*s0)/2,y0=(innerHeight-im.naturalHeight*s0)/2,x1=(a.x+b.x)/2-(ax+bx)/2*s,y1=(a.y+b.y)/2-(ay+by)/2*s,m=(u,v)=>u+(v-u)*q;im.style.transform=`translate(${m(x0,x1)}px,${m(y0,y1)}px) scale(${m(s0,s)})`}
  A.aggiorna=()=>{foto();const inF=S.modo==='foglio',si=A.attivo&&S.modo!=='avvio'&&S.modo!=='visita';document.body.classList.toggle('carta',S.disM>.5);if(!si&&!visibili)return;const W=innerWidth,Hh=innerHeight,kk=lim(Math.min(W/1150,Hh/720),.62,1.2),L=[];
    const vs=inF?VISTE[S.foglio]:null,nomi=inF?Object.keys(vs):Object.keys(P).filter(k=>k!=='luci2'&&k!=='pavimento');const mostra=si&&!(inF&&S.foglio===3&&S.aperto<.97);
    if(mostra)for(const k of nomi){let p=P[k]();if(!p)continue;p=aperto(k,p);const q=pro(p);let v=q.z>.25&&q.x>-20&&q.x<W+20&&q.y>-20&&q.y<Hh+20;let q2=null;if(k==='luci'){const r=pro(P.luci2());const v2=r.z>.25&&r.x>-10&&r.x<W+10&&r.y>-10&&r.y<Hh+10;if(!v&&v2){Object.assign(q,r);v=true}else if(v&&v2)q2=r}
      if(!inF&&k==='specchio'&&cam.position.z>3)v=false;if(!inF&&v){const d=Math.hypot(p[0]-cam.position.x,p[2]-cam.position.z);if(d<.7&&k!=='parete')v=false}if(!v)continue;
      const e=el[k],w=LARGO[k]*kk,h=w*e.h/e.w;let ox,oy;if(inF){const u=Math.min(W,Hh*1.45);ox=vs[k][0]*u;oy=vs[k][1]*u*.72}else{const piano=k==='percorso'||k==='ombre';ox=(q.x<W/2?-1:1)*(piano?-w*.45:16);oy=piano?-(30+h*.5):-(44+h*.5)}
      let cx=q.x+ox,cy=q.y+oy;if(q2){cx=(q.x+q2.x)/2;cy=inF?q.y+oy:Math.max(q.y,q2.y)+70}L.push({k,q,q2,w,h,cx,cy})}
    if(!inF){L.sort((a,b)=>a.q.z-b.q.z);const max=W<700?5:9;if(L.length>max){const via=['ombre','luci','specchio','uscita','entrata'];for(const k of via){if(L.length<=max)break;const i=L.findIndex(a=>a.k===k);if(i>=0)L.splice(i,1)}}}
    const bas=inF?96:92;for(let it=0;it<60;it++){for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.cx-a.cx,dy=b.cy-a.cy,px=(a.w+b.w)/2+14-Math.abs(dx),py=(a.h+b.h)/2+(lingua()==='en'?28:10)-Math.abs(dy);if(px>0&&py>0){if(px<py){const s=Math.sign(dx||1)*px*.5;a.cx-=s;b.cx+=s}else{const s=Math.sign(dy||1)*py*.5;a.cy-=s;b.cy+=s}}}
      for(const a of L){a.cx=lim(a.cx,a.w/2+14,W-a.w/2-14);a.cy=lim(a.cy,a.h/2+(inF?14:52),Hh-a.h/2-bas)}}
    // se due nomi si toccano ancora, resta il più vicino
    for(let i=0;i<L.length;i++)for(let j=L.length-1;j>i;j--){const a=L[i],b=L[j];if(Math.abs(a.cx-b.cx)<(a.w+b.w)/2-3&&Math.abs(a.cy-b.cy)<(a.h+b.h)/2-3)L.splice(j,1)}
    const on=new Set(L.map(a=>a.k));for(const k in el){const e=el[k];if(!on.has(k)){if(!e.b.hidden){e.b.hidden=true;e.on=0;ln[k].style.display='none';if(k==='luci')ln.luci2.style.display='none'}}}
    for(const a of L){const e=el[a.k],b=e.b;if(!e.on){e.x=a.cx;e.y=a.cy;e.on=1;b.hidden=false;b.style.animation='none';b.offsetWidth;b.style.animation='';b.style.animationDelay=(inF?.25+.16*nomi.indexOf(a.k):.05)+'s';for(const k of a.k==='luci'?['luci','luci2']:[a.k]){const p=ln[k];p.style.display='';p.style.animation='none';p.getBoundingClientRect();p.style.animation='';p.style.animationDelay=(inF?.55+.16*nomi.indexOf(a.k):.2)+'s'}}
      e.x+=(a.cx-e.x)*(inF?1:.30);e.y+=(a.cy-e.y)*(inF?1:.30);b.style.width=a.w+'px';b.style.height=a.h+'px';b.style.transform=`translate(${e.x-a.w/2}px,${e.y-a.h/2}px)`;
      const riga=(p,q,s)=>{const dx=q.x-e.x,dy=q.y-e.y,t=Math.min((a.w/2+7)/Math.max(Math.abs(dx),1e-3),(a.h/2+6)/Math.max(Math.abs(dy),1e-3));if(t>=.92||(inF&&a.k==='pavimento')){p.setAttribute('d','');return}const x=e.x+dx*t,y=e.y+dy*t,l=Math.hypot(q.x-x,q.y-y),n=l*.07*s;p.setAttribute('d',`M${x.toFixed(1)} ${y.toFixed(1)}Q${((x+q.x)/2-dy/l*n).toFixed(1)} ${((y+q.y)/2+dx/l*n).toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`)};
      riga(ln[a.k],a.q,1);if(a.k==='luci')a.q2?(ln.luci2.style.display='',riga(ln.luci2,a.q2,-1)):ln.luci2.setAttribute('d','')}
    visibili=L.length?'1':''};
  A.stato();return A}
