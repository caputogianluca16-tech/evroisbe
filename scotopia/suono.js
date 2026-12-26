// Suono tutto di sintesi: fari, drone, pannello, voci, passi, un tono per ogni zona in quiete
export function creaSuono(){
  let A=null,out,ok=true; const v={};
  const rumore=(s,f)=>{const b=A.createBuffer(1,A.sampleRate*s,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=f?l*.985+w*.12:w;d[i]=l}return b};
  const osc=(t,f,g,dst)=>{const o=A.createOscillator(),a=A.createGain();o.type=t;o.frequency.value=f;a.gain.value=g;o.connect(a).connect(dst);o.start();return{o,a}};
  const verso=(n,x,t=.08)=>n.setTargetAtTime(x,A.currentTime,t);
  function avvia(){
    if(A){A.resume();return}
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C();
    out=A.createGain();out.gain.value=.0;const lim=A.createDynamicsCompressor();lim.threshold.value=-14;out.connect(lim).connect(A.destination);verso(out.gain,ok?.9:0,.6);
    // riverbero corto della stanza
    const ir=A.createBuffer(2,A.sampleRate*1.6,A.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3.2)}
    v.riv=A.createConvolver();v.riv.buffer=ir;const rg=A.createGain();rg.gain.value=.5;v.riv.connect(rg).connect(out);
    // drone
    v.dr=A.createGain();v.dr.gain.value=.10;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=120;v.drf=lp;v.dr.connect(lp).connect(out);lp.connect(v.riv);
    [[41.2,.5],[41.55,.5],[61.9,.22],[82.1,.12]].forEach(([f,g])=>osc('sawtooth',f,g,v.dr));
    // fari: ronzio di rete
    v.fa=A.createGain();v.fa.gain.value=0;const hp=A.createBiquadFilter();hp.type='bandpass';hp.frequency.value=900;hp.Q.value=.6;v.fa.connect(out);const f1=osc('square',100,.05,hp);f1.a.disconnect();f1.a.connect(hp);hp.connect(v.fa);osc('sine',100,.35,v.fa);osc('sine',50,.2,v.fa);
    // pannello rosso: pressione bassa e un sibilo
    v.ro=A.createGain();v.ro.gain.value=0;v.ro.connect(out);v.ro.connect(v.riv);osc('sine',34.6,.9,v.ro);osc('sine',51.9,.35,v.ro);v.rt=osc('triangle',103.8,.10,v.ro);
    const n=A.createBufferSource();n.buffer=rumore(3,true);n.loop=true;v.ari=A.createGain();v.ari.gain.value=.05;n.connect(v.ari).connect(out);n.start();
    v.bia=rumore(2,false);v.bru=rumore(2,true);
    v.toni=Array.from({length:6},()=>{const p=A.createStereoPanner(),g=A.createGain();g.gain.value=0;const o=osc('sine',98,1,g),o2=osc('sine',196,.18,g);g.connect(p).connect(out);g.connect(v.riv);return{g,p,o:o.o,o2:o2.o}});
  }
  const colpo=(g,f,q,d,pan=0,buf='bru')=>{if(!A)return;const s=A.createBufferSource(),b=A.createBiquadFilter(),a=A.createGain(),p=A.createStereoPanner();s.buffer=v[buf];b.type='bandpass';b.frequency.value=f;b.Q.value=q;p.pan.value=Math.max(-1,Math.min(1,pan));const t=A.currentTime;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(a).connect(p);p.connect(out);p.connect(v.riv);s.start(t,Math.random());s.stop(t+d+.05)};
  // voce senza parole: rumore attraverso due formanti che si spostano
  function voce(pan,vol,dur=1.6){
    if(!A)return;const t=A.currentTime,s=A.createBufferSource(),p=A.createStereoPanner(),a=A.createGain();s.buffer=v.bia;s.loop=true;p.pan.value=pan;
    const F=[[320,900],[520,1250],[400,2000],[640,1700]];const x=F[Math.random()*4|0],y=F[Math.random()*4|0];
    for(let k=0;k<2;k++){const b=A.createBiquadFilter();b.type='bandpass';b.Q.value=k?11:7;b.frequency.setValueAtTime(x[k],t);b.frequency.linearRampToValueAtTime(y[k],t+dur*.6);b.frequency.linearRampToValueAtTime(x[k]*.9,t+dur);s.connect(b).connect(a)}
    a.gain.setValueAtTime(0,t);let u=0;while(u<dur-.2){const l=.09+Math.random()*.16;a.gain.linearRampToValueAtTime(vol*(.4+Math.random()*.6),t+u+l*.4);a.gain.linearRampToValueAtTime(vol*.08,t+u+l);u+=l+Math.random()*.08}
    a.gain.linearRampToValueAtTime(0,t+dur);a.connect(p);p.connect(out);p.connect(v.riv);s.start(t,Math.random());s.stop(t+dur+.05)
  }
  return{avvia,colpo,voce,get attivo(){return!!A},
    muto(x){ok=!x;if(A)verso(out.gain,ok?.9:0,.1)},
    scatto(){colpo(.9,140,1.2,.16);colpo(.35,1800,2,.05,0,'bia')},
    passo(d,pan){colpo(.30/(1+d*.55),170+Math.random()*60,1.4,.13,pan)},
    aggiorna({bianco,rosso,toni}){if(!A)return;verso(v.fa.gain,bianco*.07,.05);verso(v.ro.gain,Math.pow(rosso,.7)*.42,.12);verso(v.dr.gain,.09+.06*rosso,.4);verso(v.drf.frequency,110+260*rosso,.4);verso(v.rt.o.frequency,103.8*(1+.012*rosso),.5);
      v.toni.forEach((n,i)=>{const t=toni[i];verso(n.g.gain,t?t.g*.05:0,.5);if(t){verso(n.o.frequency,t.f,.3);verso(n.o2.frequency,t.f*2.003,.3);verso(n.p.pan,t.pan,.2)}})}}
}
