import * as THREE from 'three';
import {creaSuono} from './suono.js';
import {MAX,COMUNE,VS,RILIEVO} from './luci.js';
import {prepara,corpo,posa,ritmo,corpi} from './persone.js';
import {creaAppunti} from './appunti.js';
import {T as TR} from './lingua.js';
// ———————————————————————— impostazioni dell'opera (tempi in secondi, più corti di quelli veri)
export const P={
  quiete:1.1,        // quanto deve durare la quiete prima che la parete parta
  crescita:1.05,     // ritmo della crescita esponenziale: più alto, più repentina
  discesa:3.4,       // quanto in fretta cala il rosso se qualcuno esagera
  sogliaBuio:.13,    // movimento ammesso per accendere la parete
  sogliaRosso:.62,   // movimento ammesso quando è accesa: la tolleranza
  attesa:2.2,        // tempo minimo fra un cambio di luce e l'altro: mai lampeggiare
  rosso:1, bianco:2.35, buio:.012
};
export const REGOLE={
  accumulo:['Accumulo','Conta il movimento di tutti, e basta un distratto.'],
  obbedienza:['Obbedienza','Conta soltanto chi è fermo da più tempo: il rosso dura finché non si muove.'],
  mediazione:['Mediazione','La parete cerca uno stato intermedio, che non è la richiesta di nessuno.'],
  crisi:['Crisi','Fari e parete si alternano lentamente, senza seguire più nessuno.']
};
const $=i=>document.getElementById(i),V=(x,y,z)=>new THREE.Vector3(x,y,z),lim=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ver=(a,b,k,dt)=>mix(a,b,1-Math.exp(-dt*k)),liscia=t=>t*t*(3-2*t);
let seme=11;const caso=()=>{seme=(seme*16807)%2147483647;return seme/2147483647};
export const RX=4,RZ=3,H=3.6; // 8 x 6 m: parete luminosa sul lato lungo (z=-3), specchio spia di fronte (z=3), entrata a destra, uscita a sinistra
const suono=creaSuono();
// ———————————————————————— stato
export const S={t:0,modo:'avvio',regola:'accumulo',rosso:0,bianco:1,mov:0,calma:0,acceso:false,gente:[],io:{x:5,z:-.10,rot:1.4,su:0,mov:0,vel:0,fermo:0,io:true,fase:0,dentro:false},pianta:false,voci:0,cambio:9,capo:null,dis:0,disM:0,disV:1,aperto:0,foglio:0};
const G=Math.PI/180,RETT=[{x:1.75,z:1.45,a:1.26,b:.88,r:-4*G},{x:-1.10,z:.42,a:.80,b:.47,r:20*G}];
const SOLIDI=[[-2.55,-1.0,.44],[-.32,-1.12,.36]];
const EN=[-.65,.45],US=[-.65,.45]; // entrata e uscita, in z
function spingi(p,r=.24){
  if(p.x>RX-r){if(p.x>RX-.02||(p.z>EN[0]&&p.z<EN[1])){p.z=lim(p.z,EN[0]+r,EN[1]-r);p.x=Math.min(p.x,RX+1.9-r)}else p.x=RX-r}
  else if(p.x<-RX+r){if(p.x<-RX+.02||(p.z>US[0]&&p.z<US[1])){p.z=lim(p.z,US[0]+r,US[1]-r);p.x=Math.max(p.x,-RX-1.2)}else p.x=-RX+r}
  if(Math.abs(p.x)<RX)p.z=lim(p.z,-RZ+r+.05,RZ-r);
  for(const[x,z,q]of SOLIDI){const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)||1e-3,m=q+r-.08;if(d<m){p.x=x+dx/d*m;p.z=z+dz/d*m}}
  for(const L of RETT){const c=Math.cos(L.r),s=Math.sin(L.r),dx=p.x-L.x,dz=p.z-L.z;let u=dx*c-dz*s,w=dx*s+dz*c;const A=L.a+r-.10,B=L.b+r-.10;
    if(Math.abs(u)<A&&Math.abs(w)<B){if(A-Math.abs(u)<B-Math.abs(w))u=Math.sign(u||1)*A;else w=Math.sign(w||1)*B;p.x=L.x+u*c+w*s;p.z=L.z-u*s+w*c}}
}
// ———————————————————————— scena
const cv=$('c'),rd=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:location.hash==='#prova'});
rd.outputColorSpace=THREE.LinearSRGBColorSpace;rd.autoClear=false;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(72,1,.05,60);cam.rotation.order='YXZ';cam.layers.enable(2);
const DIM=innerWidth<800?1024:2048,NV=.12,FV=14;
const U={uR:{value:0},uB:{value:1},uT:{value:0},uD:{value:0},uRes:{value:new THREE.Vector2(1,1)},uPasso:{value:4.6},fN:{value:NV},fF:{value:FV},gente:{value:Array.from({length:MAX},()=>new THREE.Vector4(0,-99,0,0))},nG:{value:0},
  fM:{value:[0,0,0].map(()=>new THREE.Matrix4())},fP:{value:[]},fD:{value:[]},fI:{value:[1,1,1]},fT:{value:[1,1,1]},fS:{value:[.13,.13,.52]},fC:{value:new THREE.Vector2(.5,.7)},uLargo:{value:1},oP0:{value:null},oP1:{value:null},oP2:{value:null},uRif:{value:0},uPx:{value:new THREE.Vector2()},tRif:{value:null},mRif:{value:new THREE.Matrix4()},uSemplice:{value:0}};
const LG={oS0:{value:null},oS1:{value:null},oS2:{value:null},lB:{value:null},lR:{value:null},mPav:{value:new THREE.Matrix3()},sL:{value:new THREE.Vector2(1,1)}};
// tre sorgenti: due fari bianchi dagli angoli accanto allo specchio, e il cuore della parete rossa, che disegna le ombre
const mappa=()=>new THREE.WebGLRenderTarget(DIM,DIM,{depthTexture:new THREE.DepthTexture(DIM,DIM,THREE.UnsignedIntType),minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
const fari=[-1,1,0].map((s,i)=>{const fov=s?118:150,c=new THREE.PerspectiveCamera(fov,1,NV,FV),p=s?V(s*3.60,3.12,2.55):V(0,1.55,-2.98),d=s?V(s*.8,0,-.75).sub(p).normalize():V(0,-.12,1).normalize();c.position.copy(p);c.lookAt(p.clone().add(d));c.updateMatrixWorld();c.layers.set(1);
  U.fP.value[i]=p;U.fD.value[i]=d;U.fT.value[i]=Math.tan(fov*G/2);U.fM.value[i].multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);const a=mappa(),b=mappa();U['oP'+i].value=a.depthTexture;LG['oS'+i].value=b.depthTexture;return{c,a,b}});
// ———————————————————————— materiali delle cose ferme
const FS=COMUNE+RILIEVO+`uniform sampler2D tC,tN,lB,lR,tRif;uniform vec3 sB,sR,tinta;uniform float lucido,rug,kN,uRif,uPiatto;uniform vec2 uPx;uniform mat4 mRif;varying vec2 vU,vL;varying vec3 vP,vN,vW;
float ggx(float nh,float a){float d=(nh*nh*(a*a-1.)+1.);return a*a/(3.1416*d*d);}
void main(){vec4 tn=texture2D(tN,vU);vec3 col=texture2D(tC,vU).rgb,alb=pow(col,vec3(2.2))*tinta;vec3 g=normalize(vN);
 #ifdef DUE
 if(!gl_FrontFacing)g=-g;
 #endif
 vec3 n=rilievo(g,vP,vU,tn.xy,kN);vec3 dn=fwidth(n);float ru=clamp(sqrt(tn.z*tn.z*rug*rug+min(dot(dn,dn)*.55,.30)),.06,1.);vec3 B=texture2D(lB,vL).rgb,R=texture2D(lR,vL).rgb;B=B*B*sB;R=R*R*sR;
 vec3 Vv=uPiatto>.0?g:normalize(cameraPosition-vW);float nv=max(dot(n,Vv),.02);vec3 o=vec3(0.);float luce=0.,pd=piedi(vP,g);
 float cielo=clamp((.62+.38*dot(n,vec3(0.,1.,0.)))/(.62+.38*dot(g,vec3(0.,1.,0.))),.6,1.5);
 if(uB>.0005){float w=0.,sp=0.;for(int i=0;i<2;i++){float e=i==0?B.r:B.g;if(e<.0004)continue;vec3 L=normalize(fP[i]-vP);float ng=max(dot(g,L),.07),nl=max(dot(n,L),0.);float s=i==0?pcss(oP0,0,vP,g,.012):pcss(oP1,1,vP,g,.012);w+=e*s*min(nl/ng,2.4);
    vec3 Hh=normalize(L+Vv);float lh=max(dot(L,Hh),.2);float a=max(ru*ru,.02);sp+=e*s/ng*nl*min(ggx(max(dot(n,Hh),0.),a)*(.04+.96*pow(1.-lh,5.))/(4.*lh*lh*(ru+.5)),12.)*3.14;}
   float i=B.b*cielo*pd+${(.002).toFixed(4)};o+=(alb*(w+i)+sp*lucido*.6)*BIANCO*uB;luce+=(w+i*.8)*uB*.95;}
 if(uR>.0005){float b=R.r*scoperta(vP,g);vec3 c=normalize(vec3(clamp(vP.x*.75,-2.4,2.4),1.7,-3.)-vP);b*=clamp((.3+max(dot(n,c),0.))/(.3+max(dot(g,c),0.)),.35,2.1);
   vec3 L=normalize(fP[2]-vP);float h=R.g<.0004?0.:R.g*pcss(oP2,2,vP,g,.014)*min(max(dot(n,L),0.)/max(dot(g,L),.08),2.4);float i=R.b*cielo*pd+.001;b*=PESO.x;h*=PESO.y;i*=PESO.z;float e=(b+h+i)*uR;
   float oc=smoothstep(.0,.55,(R.r+R.g*.4)/max(uLargo*.10,.001));
   vec3 Rv=reflect(-Vv,n);float F=.04+.80*pow(1.-nv,5.)*(1.-ru*.7);float sp=parete(vP,Rv,ru)*uLargo*F*lucido*oc*uR;
   #ifdef PAV
   sp*=1.-uRif;
   #endif
   o+=ROSSO*(alb.r*e+sp);luce+=e*.34;}
 #ifdef PAV
 if(uRif>.5&&uPiatto<=0.){vec4 qr=mRif*vec4(vW,1.);vec2 u=qr.xy/qr.w+n.xz*vec2(.05,.03);float F=.05+.55*pow(1.-nv,4.);vec3 r=vec3(0.);for(int k=0;k<5;k++){float q=float(k)-2.;r+=textureLod(tRif,u+vec2(ign(gl_FragCoord.xy)*.004,q*.011),2.2+abs(q)*.5).rgb*(1.-.22*abs(q));}o+=r/3.68*F*(.85-.30*uR)*(.75+.5*(1.-tn.z));}
 #endif
 #ifdef ROSSA
 {vec2 q=(vP.xy-vec2(0.,1.55))/vec2(.62,.95);float lum=dot(col,vec3(.33));float pr=.80+1.5*exp(-dot(q,q))+.22*exp(-dot(vP.xy-vec2(0.,1.7),vP.xy-vec2(0.,1.7))*.16);o+=ROSSO*uR*uLargo*pr*(.55+.9*lum);}
 #endif
 if(disegno()){float ch=smoothstep(.0,.16,dot(alb,vec3(.3,.5,.2)));vec3 d;
  #ifdef INV
  d=disegna_(vP,g,luce*1.55+.06,1.);
  #else
  d=disegna_(vP,n,luce*1.5+.04,ch);
  #endif
  #ifdef ROSSA
  d=vec3(1.);float ri=0.;for(int k=0;k<2;k++){float fk=float(k);vec2 m=gira(vP.xy,-.98+.10*fk);float y=m.y*(4.6+fk*1.7)+.10*sin(m.x*.9+fk*4.),r=floor(y),a=h1(r+fk*31.);float yy=fract(y)-.5+(a-.5)*.20*m.x;float on=smoothstep(a*.75,a*.75+.12,uR*1.05);float aa=max(fwidth(y),.02);float lato=.02+.16*h1(r*3.+fk);
   float bordo=step(lato,vP.y)*step(vP.y,3.58-.17*h1(r*5.+fk))*step(-3.96+.16*h1(r*7.),vP.x)*step(vP.x,3.96-.16*h1(r*9.));float w=k==0?.20+.09*a:.05+.13*a;ri=max(ri,on*bordo*(1.-smoothstep(w-aa,w+aa,abs(yy)))*(k==0?.72+.28*h1(r*2.):.95));}
  d=mix(d,vec3(.90,.40,.53),ri*.86);
  #endif
  o=d;}
 gl_FragColor=vec4(o,1.);}`;
function materiale(T,n,op={}){const d={};for(const k of['PAV','INV','ROSSA','DUE'])if(op[k])d[k]=1;return new THREE.ShaderMaterial({defines:d,side:op.DUE?THREE.DoubleSide:THREE.FrontSide,vertexShader:VS,fragmentShader:FS,uniforms:{...U,tC:{value:T['t_'+n]},tN:{value:T['t_'+n+'_n']},lB:{value:T[op.INV?'l_inv_b':'l_ogg_b']},lR:{value:T[op.INV?'l_inv_r':'l_ogg_r']},sB:{value:V(...op.sB)},sR:{value:V(...op.sR)},tinta:{value:V(...(op.tinta||[1,1,1]))},lucido:{value:op.lucido??1},rug:{value:op.rug??1},kN:{value:op.kN??1},uUV:{value:op.uv||new THREE.Vector4(0,0,1,1)},uPiatto:PIATTO}})}
const PIATTO={value:0};
// lo specchio spia: da dentro riflette, da fuori lascia passare
const VS_P=`varying vec3 vP,vN;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const giunti=`float x=mod(vP.x+4.,2.);x=min(x,2.-x);float fx=max(fwidth(vP.x),.0004);float gi=(1.-smoothstep(.003,.003+fx,x))*min(1.,.006/fx+.25)*step(abs(vP.x),3.95);`;
const M_specchio=new THREE.ShaderMaterial({uniforms:{...U,tS:{value:null},mS:{value:new THREE.Matrix4()}},vertexShader:`uniform mat4 mS;varying vec4 q;varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;q=mS*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:COMUNE+`uniform sampler2D tS;uniform float uSemplice;varying vec4 q;varying vec3 vP;void main(){${giunti}if(uSemplice>.5){vec3 R=reflect(normalize(vP-cameraPosition),vec3(0.,0.,-1.));gl_FragColor=vec4(ROSSO*uR*uLargo*parete(vP,R,.03)*.5+BIANCO*uB*.02,1.);return;}
 vec4 c=texture2D(tS,q.xy/q.w);if(disegno()){gl_FragColor=vec4(mix(c.rgb,vec3(1.),.22)*(1.-.8*gi),1.);return;}c.rgb*=vec3(.60,.625,.62)*(1.-.8*gi);gl_FragColor=vec4(c.rgb,1.);}`});
const M_vetro=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.ZeroFactor,vertexShader:VS_P,fragmentShader:COMUNE+`varying vec3 vP;void main(){${giunti}gl_FragColor=vec4(disegno()?vec3(1.-.7*gi):vec3(.62,.68,.67)*(1.-.85*gi),1.);}`});
const M_fuori=new THREE.ShaderMaterial({uniforms:U,vertexShader:VS_P,fragmentShader:COMUNE+`varying vec3 vP,vN;void main(){float d=max(vP.z-3.,0.);float k=vN.y>.5?.030*exp(-d*.75)*(.9+.2*vn(vP.xz*9.)):.012*exp(-d*.6);vec3 o=k*(ROSSO*uR*4.+BIANCO*uB*.45);if(disegno())o=vec3(1.);gl_FragColor=vec4(o,1.);}`});
const M_fari=new THREE.ShaderMaterial({uniforms:U,vertexShader:VS_P,side:THREE.DoubleSide,fragmentShader:COMUNE+`varying vec3 vP,vN;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float l=max(dot(n,vec3(0.,1.,0.)),0.);int i=vP.x<0.?0:1;vec3 a=i==0?fP[0]:fP[1],D=i==0?fD[0]:fD[1];vec3 q=vP-a;float s=dot(q,D);float r=length(q-D*s);float dentro=smoothstep(.13,.06,r)*step(-.10,s)*step(s,.06);float ne=max(dot(n,normalize(vec3(0.,1.6,-3.)-vP)),0.);
 vec3 o=vec3(.010)*(.4+l)*uB+ROSSO*uR*(.035*ne+.006)+BIANCO*uB*dentro*9.*max(dot(n,-normalize(q+D*.3)),.25);if(disegno())o=vec3(.10);gl_FragColor=vec4(o,1.);}`});
// il percorso a S, tracciato a penna sul pavimento quando ci sono le indicazioni
const M_esse=new THREE.ShaderMaterial({uniforms:{...U,uE:{value:0}},transparent:true,depthWrite:false,vertexShader:VS_P,fragmentShader:COMUNE+`uniform float uE;varying vec2 vU;void main(){float l=vU.x;if(l>uE)discard;float q=fract(l*17.);float w=.32+.10*sin(l*90.);float a=(1.-smoothstep(w-.12,w,abs(vU.y-.5)))*smoothstep(0.,.05,q)*(1.-smoothstep(.70,.76,q));bool d=disegno();gl_FragColor=vec4(d?PENNA:mix(vec3(1.),vec3(1.,.82,.78),uR)*(.8+.6*uR),a*(d?.95:.85));if(a<.01)discard;}`});
const M_prof=new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide}),M_norm=new THREE.MeshNormalMaterial({side:THREE.DoubleSide});
// ———————————————————————— passata finale: la pellicola, oppure il foglio
const RT=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,samples:4});
const RN=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)});
const F={...U,t:{value:RT.texture},tNo:{value:RN.texture},tZ:{value:RN.depthTexture},eC:{value:1},px:{value:new THREE.Vector2()},nero:{value:0},cN:{value:.05},cF:{value:60},riga:{value:34},uBuio:{value:0}};
const scF=new THREE.Scene(),camF=new THREE.OrthographicCamera(-1,1,1,-1,0,1);scF.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:F,depthTest:false,depthWrite:false,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:COMUNE+`uniform sampler2D t,tNo;uniform highp sampler2D tZ;uniform float eC,nero,cN,cF,riga,uBuio;uniform vec2 px;varying vec2 u;
vec3 bl(float l){vec2 q=px*exp2(l)*.6;return (textureLod(t,u,l).rgb*2.+textureLod(t,u+q,l).rgb+textureLod(t,u-q,l).rgb+textureLod(t,u+vec2(q.x,-q.y),l).rgb+textureLod(t,u-vec2(q.x,-q.y),l).rgb)/6.;}
float zz(vec2 q){float d=textureLod(tZ,q,0.).r*2.-1.;return 2.*cN*cF/(cF+cN-d*(cF-cN));}
float bordo(vec2 q,float w){vec2 e=px*w;vec3 a=textureLod(tNo,q+vec2(e.x,0.),0.).xyz,b=textureLod(tNo,q-vec2(e.x,0.),0.).xyz,c=textureLod(tNo,q+vec2(0.,e.y),0.).xyz,d=textureLod(tNo,q-vec2(0.,e.y),0.).xyz;float dn=length(a-b)+length(c-d);
 float z=zz(q),z1=zz(q+vec2(e.x,0.)),z2=zz(q-vec2(e.x,0.)),z3=zz(q+vec2(0.,e.y)),z4=zz(q-vec2(0.,e.y));float dz=(abs(z1+z2-2.*z)+abs(z3+z4-2.*z))/z;return clamp(smoothstep(.42,.95,dn)*.85+smoothstep(.012,.04,dz),0.,1.);}
vec3 foglio(vec2 f,vec3 c){vec2 p=f/riga;float ti=floor(uT*5.);vec2 tr=vec2(vn(p*.9+ti*3.1),vn(p*.9+40.+ti*1.7))-.5;float s=riga/34.;
 float e=max(bordo(u+tr*px*5.*s,1.05*s),.75*bordo(u+(vec2(vn(p*.5+9.),vn(p*.5+77.))-.5)*px*9.*s,.8*s));float fibra=vn(f*.7)*.5+vn(f*vec2(.09,.5))*.5;
 vec3 carta=vec3(.956,.950,.930)*(1.-.030*fibra);float y=fract(p.y+.04*sin(p.x*.03));float ri=smoothstep(.045,.018,abs(y-.5))*.42;carta=mix(carta,vec3(.60,.63,.68),ri);
 vec3 o=carta*c;return mix(o,vec3(.055,.05,.06),e*(.80+.2*vn(p*3.)));}
void main(){vec2 c=(u-.5)*vec2(px.y/px.x,1.);vec2 f=u/px;vec3 col=textureLod(t,u,0.).rgb;bool d=uD>=1.||(uD>0.&&velo(f)<uD);
 if(d){vec3 o=foglio(f,col);gl_FragColor=vec4(o*(1.-nero),1.);return;}
 if(uD<=0.||true){vec3 al=(bl(3.)*.10+bl(4.)*.09+bl(5.)*.08+bl(6.)*.07+bl(7.)*.05)*mix(.50,.20,uR)*(uD>0.?.0:1.);col=(col*.93+al)*eC;}
 float sat=max(col.r-1.6,0.);col.g+=sat*.0022;col.b+=sat*.0015;
 vec3 o=1.-exp(-col*1.18);o=mix(o,o*o*(3.-2.*o),.22);
 o*=1.-.20*smoothstep(.45,1.15,length(c));o*=1.-nero;
 o=mix(o*12.92,1.055*pow(max(o,0.),vec3(1./2.4))-.055,step(.0031308,o));o+=(h2(f+fract(uT)*61.)-.5)*(1./255.*1.6);
 // l'orlo bagnato dell'inchiostro mentre il foglio diventa stanza
 if(uD>0.){float v=velo(f)-uD;o*=1.-.75*smoothstep(.022,.0,v);}
 gl_FragColor=vec4(o,1.);}`})));
// ———————————————————————— persone
// percorso a S, dall'entrata all'uscita, e i punti dove ci si ferma
export const ESSE=[[4.0,-.10],[3.35,-.55],[2.75,-1.35],[1.95,-1.80],[1.15,-1.65],[.60,-1.00],[.25,-.10],[.00,.75],[-.45,1.42],[-1.20,1.70],[-2.05,1.50],[-2.65,.95],[-3.20,.25],[-4.0,-.10]];
const POSTI=[[1.70,-1.75],[.70,-1.05],[2.80,-1.05],[.12,.55],[-1.35,1.75],[-2.85,.70],[-1.45,-1.55],[.45,-2.15],[2.35,-2.20],[-.10,1.95],[-3.20,-2.05]];
const vic=p=>{let k=0,d=99;ESSE.forEach((q,i)=>{const e=Math.hypot(q[0]-p[0],q[1]-p[1]);if(e<d){d=e;k=i}});return k};
function lungo(a,m){const i=vic(a),j=vic(m),v=[];if(i<=j)for(let k=i;k<=j;k++)v.push(ESSE[k]);else for(let k=i;k>=j;k--)v.push(ESSE[k]);return[...v,m]}
let quanti=0;const CHI='abcdef';
export function entra(op={}){if(S.gente.length>=MAX-1){const v=S.gente.find(g=>g.stato==='fermo');if(v)v.stato='esce';return null}
  const liberi=POSTI.filter(p=>S.gente.every(g=>Math.hypot(g.meta[0]-p[0],g.meta[1]-p[1])>.8)&&Math.hypot(S.io.x-p[0],S.io.z-p[1])>1.1);const m=op.meta||liberi[caso()*liberi.length|0]||POSTI[0];
  let ch=op.chi;if(!ch){const usati=S.gente.map(g=>g.chi);ch=[...CHI].map((c,i)=>CHI[(i+quanti)%6]).find(c=>!usati.includes(c))||CHI[quanti%6];quanti++}
  const g={chi:ch,x:5.7,z:-.10,rot:Math.PI/2,vel:0,mov:0,fermo:0,fase:caso()*2,t0:caso()*9,ritmo:.7+caso()*.3,clip:caso()<.4?'guarda':'fermo',scala:.975+caso()*.05,passo:op.passo||.95+caso()*.25,via:[],meta:m,stato:'entra',attesa:0,agita:18+caso()*26,corpo:corpo(ch),giu:0,sguardo:0,v0:caso()*6};strati(g.corpo);
  if(op.da){[g.x,g.z]=op.da;g.via=lungo(op.da,m)}else g.via=lungo([4.0,-.10],m);sc.add(g.corpo);S.gente.push(g);if(!op.muto)S.voci=0;return g}
function strati(c,l=0){c.traverse(o=>{if(o.isMesh)o.layers.set(l)});c.pelle.layers.enable(1)}
function guida(g,dt){
  if(g.stato==='fermo'){g.vel=ver(g.vel,0,7,dt);g.attesa+=dt;const v=g.verso||[g.x*.4,-3];const d=Math.atan2(-(v[0]-g.x),-(v[1]-g.z));g.sguardo=ver(g.sguardo,S.rosso>.5?Math.sin(S.t*.23+g.v0)*.55:Math.sin(S.t*.3+g.v0)*.3,.7,dt);g.rot+=Math.atan2(Math.sin(d-g.rot),Math.cos(d-g.rot))*(1-Math.exp(-dt*1.1));
    // ogni tanto qualcuno non resiste e cambia posto
    if(S.modo!=='visita'&&!g.fisso&&g.attesa>g.agita){g.attesa=0;g.agita=20+caso()*34;const l=POSTI.filter(p=>S.gente.every(o=>o===g||Math.hypot(o.meta[0]-p[0],o.meta[1]-p[1])>.8));g.meta=l[caso()*l.length|0]||g.meta;g.via=lungo([g.x,g.z],g.meta);g.stato='va';g.passo=caso()<.45?.40:1.0;if(caso()<.22){g.stato='esce'}}}
  else{if(g.stato==='esce'&&!g.esce){g.esce=1;g.via=[...lungo([g.x,g.z],[-3.9,-.10]),[-5.7,-.10]];g.passo=1.0}
    const m=g.via[0];if(!m){if(g.esce){sc.remove(g.corpo);S.gente.splice(S.gente.indexOf(g),1);return}g.stato='fermo';g.attesa=0;return}
    const dx=m[0]-g.x,dz=m[1]-g.z,d=Math.hypot(dx,dz);if(d<(g.via.length>1?.32:.12)){g.via.shift();return}
    const a=Math.atan2(-dx,-dz),e=Math.atan2(Math.sin(a-g.rot),Math.cos(a-g.rot));g.rot+=e*(1-Math.exp(-dt*4));g.sguardo=ver(g.sguardo,lim(e,-.6,.6),3,dt);const freno=g.via.length===1?Math.min(1,.25+d*1.1):1;g.vel=ver(g.vel,g.passo*freno*(1-.6*Math.min(1,Math.abs(e))),4,dt);
    const p={x:g.x-Math.sin(g.rot)*g.vel*dt,z:g.z-Math.cos(g.rot)*g.vel*dt};for(const o of S.gente)if(o!==g){const q=Math.hypot(p.x-o.x,p.z-o.z);if(q<.6){p.x+=(p.x-o.x)/q*.02;p.z+=(p.z-o.z)/q*.02}}
    spingi(p,.2);g.x=p.x;g.z=p.z}
  const k=ritmo(g.corpo.d.g),f0=g.fase;g.fase+=dt*g.vel*k;const T=.6;if(g.vel>.2&&Math.floor(f0/T)!==Math.floor(g.fase/T)){const q=rel(g);suono.passo(q.d,q.pan)}}
const rel=o=>{const dx=o.x-cam.position.x,dz=o.z-cam.position.z,d=Math.hypot(dx,dz);return{d,pan:lim((dx*Math.cos(S.io.rot)-dz*Math.sin(S.io.rot))/(d+.4),-1,1)}};
// ———————————————————————— la regola: che cosa fa la stanza con il movimento di tutti
const dentro=o=>Math.abs(o.x)<RX+.05&&o.z<RZ&&!(o.io&&S.modo!=='libero'&&S.modo!=='visita');
let disturbo=0,versoCrisi=1;
function regola(dt){
  const T=[S.io,...S.gente];for(const o of T){o.mov=ver(o.mov||0,lim(o.vel/1.1,0,1.3)+(o.gira||0),o.vel>.05?7:3.2,dt);o.fermo=dentro(o)&&o.mov<.2?(o.fermo||0)+dt:0}
  const D=T.filter(dentro);let m=D.reduce((a,o)=>a+o.mov,0),tetto=1;if(S.regola!=='obbedienza')S.capo=null;
  if(S.regola==='obbedienza'&&D.length){if(!D.includes(S.capo)||(!S.acceso&&S.capo.mov>P.sogliaBuio))S.capo=D.reduce((a,o)=>o.fermo>a.fermo?o:a,D[0]);m=S.capo.mov}
  if(S.regola==='mediazione'&&D.length){tetto=.10+.9*Math.pow(D.filter(o=>o.fermo>.6).length/D.length,1.5);m=Math.min(...D.map(o=>o.mov))}
  if(S.regola==='crisi'){disturbo-=dt;if(disturbo<0){disturbo=6.5+caso()*4.5;versoCrisi=1-versoCrisi}m=versoCrisi?0:1.2}
  if(!D.length)m=0; S.mov=m; S.presenti=D.length;if(S.forza!==undefined&&S.forza!==null){m=S.forza?0:1.2}
  const soglia=S.acceso?P.sogliaRosso:P.sogliaBuio;
  S.calma=(D.length||S.forza)&&m<soglia?S.calma+dt:0;
  S.cambio+=dt;const vuole=S.calma>(S.acceso?0:P.quiete);if(vuole!==S.parte&&S.cambio>(vuole?P.attesa:.5)){S.parte=vuole;S.cambio=0}const parte=S.parte,lenta=S.regola==='crisi'?.35:1;
  if(parte){if(!S.acceso){S.acceso=true;suono.scatto()}S.bianco=ver(S.bianco,0,5.5*lenta,dt);S.rosso=S.rosso<tetto?Math.min(tetto,S.rosso+(S.rosso*P.crescita+.0045)*dt):ver(S.rosso,tetto,1.5,dt)}
  else{S.rosso=Math.max(0,S.rosso-(S.rosso*P.discesa*lenta+.01)*dt);if(S.rosso<.10){if(S.acceso){S.acceso=false;suono.scatto()}}
    // i fari si accendono solo quando la parete non è attiva
    if(!S.acceso)S.bianco=ver(S.bianco,1,9*lenta*lenta,dt)}
  // le voci: solo di sintesi, vengono da dietro e dai lati, più fitte se la quiete dura
  S.voci-=dt*(S.acceso?.35+S.rosso:.0);if(S.acceso&&S.voci<=0&&S.modo!=='avvio'){S.voci=1.8+caso()*3.6;const l=caso()<.5?-1:1;suono.voce(l*(.45+caso()*.55),.05+.12*S.rosso*Math.min(1,S.calma/12),1+caso()*1.6)}
  const Q=D.filter(o=>o.fermo>1.5);const toni=Q.slice(0,6).map(o=>{let d=9;for(const q of Q)if(q!==o)d=Math.min(d,Math.hypot(q.x-o.x,q.z-o.z));const i=Q.indexOf(o),r=i===0?1:d>2.6?1.5:d>.8?1.055+(d-.8)/1.8*.14:1;const q=o.io?{d:0,pan:0}:rel(o);return{f:98*r,g:(o.io?.55:1/(1+q.d*.35))*Math.min(1,(o.fermo-1.5)/3)*(S.regola==='crisi'?.6+.4*Math.sin(S.t*9+i):1),pan:q.pan}});
  suono.aggiorna({bianco:S.bianco,rosso:S.rosso,toni})}
// ———————————————————————— io
const tasti=new Set();let leva=null,trascina=null;
function muovi(dt){
  const I=S.io;let f=0,l=0;if(S.modo==='libero'){f=(tasti.has('w')||tasti.has('arrowup'))-(tasti.has('s')||tasti.has('arrowdown'));l=tasti.has('d')-tasti.has('a');I.rot-=((tasti.has('arrowright')||tasti.has('e'))-(tasti.has('arrowleft')||tasti.has('q')))*dt*1.5;if(leva){f=-leva.y;l=leva.x}}
  const n=Math.hypot(f,l),v=n>.08?(tasti.has('shift')?.46:leva?mix(.2,1.25,Math.min(1,n)):1.25):0;I.vel=ver(I.vel,v,v?6:9,dt);
  if(n>.08){I.dx=(l*Math.cos(I.rot)-f*Math.sin(I.rot))/n;I.dz=(-l*Math.sin(I.rot)-f*Math.cos(I.rot))/n}
  if(I.vel>.01&&I.dx!==undefined&&S.modo==='libero'){const p={x:I.x+I.dx*I.vel*dt,z:I.z+I.dz*I.vel*dt};spingi(p);I.x=p.x;I.z=p.z;const a=I.fase;I.fase+=dt*I.vel*.75;if(Math.floor(a/.6)!==Math.floor(I.fase/.6))suono.passo(.6,0)}
  if(Math.abs(I.x)<RX-.3)I.dentro=true;
  // chi esce passa dietro lo specchio, e scopre da dove lo guardavano
  if(S.modo==='libero'&&I.dentro&&I.x<-RX-.75&&!S.esco){S.esco=.001;suono.voce(caso()<.5?-.7:.7,.16,1.5)}
  if(S.esco){S.esco+=dt;F.nero.value=S.esco<1.1?S.esco/1.1:lim(1-(S.esco-1.5)/1.2,0,1);if(S.esco>1.3&&S.modo==='libero')fuori(true);if(S.esco>2.8)S.esco=0}
  if(S.modo==='fuori'){const k=Math.sin(S.t*.11)*.35;cam.position.set(.35+k,1.64+Math.sin(S.t*1.1)*.004,RZ+2.55);cam.rotation.set(I.su,I.rot,0)}
  else if(S.modo==='libero'){cam.position.set(I.x,1.64+Math.abs(Math.sin(I.fase*5.2))*.016*Math.min(1,I.vel)+Math.sin(S.t*1.1)*.004,I.z);cam.rotation.set(I.su,I.rot,0)}}
// ———————————————————————— visita guidata: camera e persone seguono una partitura
const VIA=[ // t, x,y,z, guarda x,y,z
 [0,1.2,4.5,9.4,-.2,1.0,-.2],[4.2,1.2,4.5,9.4,-.2,1.0,-.2],[4.21,5.3,1.64,-.10,1,1.45,-.2],[9,3.4,1.64,-.45,-1.0,1.15,-.35],[13.2,2.2,1.64,-1.55,-1.6,1.05,-.1],[16.8,1.0,1.63,-1.10,-1.4,1.0,1.4],[20.2,.55,1.62,.55,-.55,1.15,-1.7],[21.5,.55,1.62,.72,-.60,1.18,-1.8],[30,.50,1.62,.85,-.65,1.22,-1.9],[34.5,.25,1.61,.95,-2.3,1.05,-1.2],[39,.10,1.61,1.00,-2.6,.95,.2],[44,-.05,1.61,.95,-.60,1.35,3.2],[50,-.05,1.61,.95,1.1,1.20,3.2],[55,.05,1.62,.95,1.9,.85,-.6],[58,.12,1.62,.95,3.2,1.30,-.9],[62,.16,1.62,.98,-.10,1.15,-1.6],[67,.16,1.62,1.00,-.35,1.25,-1.9],[76,.10,1.62,1.05,-.45,1.28,-1.9],[78.5,-.30,1.62,1.45,-2.0,1.1,1.4],[82.5,-1.8,1.62,1.75,-3.5,1.2,.6],[86.5,-3.05,1.62,.65,-4.6,1.35,-.3],[90.5,-4.6,1.62,-.10,-6.2,1.4,-.1]];
const FRASI=[[6,10.5,'Entrate. È una stanza qualunque.'],[20.6,24.2,'Vi fermate, tutti.'],[26.5,31.5,'Nessuno sapeva che quella parete facesse luce.'],[35,40,'Nel rosso ci si muove, ma con cautela.'],[57.6,61.4,'Entra qualcuno che non sa, e lo perdete tutti.'],[62.4,66.4,'Bisogna dirgli di stare fermo.'],[70,75.5,'Era un cappotto. Saperlo non basta.'],[83,89,'Uscite, e non sapete se sono rimaste lì.'],[93.6,100,'Dietro lo specchio, qualcuno vi guardava.']];
let copione=[];
function segnaRegola(){for(const b of $('regole').children)b.setAttribute('aria-pressed',b.dataset.r===S.regola)}
export function visita(){pulisci();S.modo='visita';S.tv=0;S.esco=0;S.regola='accumulo';segnaRegola();spettatori(false);taglia(true);S.dis=S.disM=1;S.disV=.42;Object.assign(S,{rosso:0,bianco:1,acceso:false,parte:false,cambio:9,calma:0,forza:null});
  const a=entra({da:[-1.6,1.75],meta:[-1.45,-1.75],passo:.8,chi:'b'}),b=entra({da:[2.2,-1.9],meta:[1.85,-1.70],passo:.8,chi:'a'});a.via=[[-2.6,1.0],[-3.1,.1],[-3.3,-1.2],[-2.9,-2.0],[-1.45,-1.85]];b.via=[[1.2,-1.7],[.9,-1.4],[1.6,-1.6],[1.85,-1.8]];a.verso=[-1.0,-3];b.verso=[.6,-3];
  copione=[[2.2,()=>{S.dis=0}],[4.2,()=>{S.disM=S.dis=0;taglia(false)}],[18.4,()=>{for(const g of[a,b]){g.via=[];g.stato='fermo'}}],[55.6,()=>{S.arr=entra({meta:[2.15,-.95],passo:1.35,chi:'d'});S.arr.verso=[.4,-3]}],[91.6,()=>{spettatori(true)}]];giu()}
// curva morbida: tangenti dai punti vicini, ferma dove i punti coincidono
function curva(t){let i=0;while(i<VIA.length-2&&t>VIA[i+1][0])i++;const A=VIA[i],B=VIA[i+1],Z=VIA[i-1]||A,C=VIA[i+2]||B,h=B[0]-A[0],k=lim((t-A[0])/h,0,1),k2=k*k,k3=k2*k,ta=B[0]-A[0]<.1,sa=i&&A[0]-Z[0]<.1,sc_=C[0]-B[0]<.1;
  return A.map((x,j)=>{if(!j)return t;if(ta)return B[j];const m0=i&&!sa?(B[j]-Z[j])/(B[0]-Z[0]):0,m1=C!==B&&!sc_?(C[j]-x)/(C[0]-A[0]):0;return(2*k3-3*k2+1)*x+(k3-2*k2+k)*h*m0+(-2*k3+3*k2)*B[j]+(k3-k2)*h*m1})}
const guardaA=V(0,1,0);
function copioneVisita(dt){S.tv+=dt;const t=S.tv;while(copione.length&&t>copione[0][0])copione.shift()[1]();const I=S.io;
  if(t<91.6){const[,x,y,z,gx,gy,gz]=curva(t);const v=t<4.4?0:Math.hypot(x-I.x,z-I.z)/Math.max(dt,1e-3);I.vel=ver(I.vel,Math.min(v,1.3),6,dt);I.x=t<4.2?9:x;I.z=z;I.fase+=dt*I.vel*.75;cam.position.set(x,y+Math.sin(I.fase*10.4)*.007*Math.min(1,I.vel),z);cam.lookAt(guardaA.set(gx,gy,gz));I.rot=cam.rotation.y;I.su=cam.rotation.x}
  else{I.vel=0;I.x=-9;I.z=0;const k=(t-91.6)*.035;cam.position.set(.55-k,1.64,RZ+2.55-k*.4);cam.lookAt(guardaA.set(.05-k*.6,1.30,-1.2))}
  if(t<4.2)S.bianco=1;
  const f=FRASI.find(q=>t>q[0]&&t<q[1]);const d=$('did');if(f){const x=TR(f[2]);if(d.textContent!==x)d.textContent=x;d.classList.add('on')}else d.classList.remove('on');
  F.nero.value=t<3.4?0:t<4.25?lim((t-3.4)/.75,0,1):t<5.4?lim(1-(t-4.35)/1.0,0,1):t<91.7&&t>90.2?lim((t-90.2)/1.2,0,1):t>=91.7&&t<93.4?lim(1-(t-92)/1.3,0,1):t>103?lim((t-103)/1.8,0,1):0;if(t>105&&!S.film)inizio()}
function pulisci(){for(const g of S.gente)sc.remove(g.corpo);S.gente.length=0;S.capo=null;$('did').classList.remove('on')}
function spettatori(si){for(const o of pubblico)o.visible=si}
const daCapo=()=>Object.assign(S,{rosso:0,bianco:1,acceso:false,parte:false,cambio:9,calma:0,esco:0,forza:null});
// la stanza vista da fuori, senza soffitto e senza specchio, come nei disegni
function taglia(si){S.taglio=si;if(pezzi.soffitto){pezzi.soffitto.visible=!si}}
export function libero(){const daFoglio=S.dis>.5||S.modo==='foglio';pulisci();S.modo='libero';taglia(false);S.aperto=0;spettatori(false);daCapo();Object.assign(S.io,{x:3.55,z:-.30,rot:1.42,su:-.06,vel:0,dentro:false});F.nero.value=0;if(daFoglio)S.disM=1;S.disV=.62;S.dis=appunti?.disegno?1:0;entra({da:[-1.2,1.7],meta:[-2.85,.70],muto:1});entra({da:[2.0,-1.8],meta:[1.15,-1.75],muto:1});entra({da:[.1,.4],meta:[-1.45,-1.55],muto:1,passo:.8});giu();hud()}
// chi resta a guardare: vede tutto, ma non può più entrare
export function fuori(uscito){const daFoglio=S.dis>.5;S.modo='fuori';taglia(false);S.aperto=0;spettatori(true);S.io.x=-9;S.io.vel=0;S.io.mov=0;S.io.rot=.05;S.io.su=-.05;S.forza=null;
  if(!uscito){pulisci();daCapo();F.nero.value=0;if(daFoglio)S.disM=1;S.disV=.62;S.dis=appunti?.disegno?1:0;entra({da:[-1.2,1.7],meta:[-2.85,.70],muto:1});entra({da:[2.0,-1.8],meta:[.70,-1.05],muto:1});giu()}
  while(S.gente.length<3)entra({muto:1});hud();frase(uscito?'Da qui vi guardavano.':'Chi sceglie di guardare non può più entrare.',uscito?1700:900,5200)}
export function inizio(){pulisci();daCapo();S.modo='avvio';S.aperto=0;taglia(true);spettatori(false);F.nero.value=0;S.dis=1;S.disM=1;S.disV=.5;S.tA=0;$('hud').hidden=true;$('pianta').hidden=true;nota('');appunti?.chiudi();const a=$('avvio');a.hidden=false;requestAnimationFrame(()=>a.classList.remove('via'));entra({da:[4.6,-.1],meta:[.70,-1.05],muto:1,chi:'c',passo:.8});entra({da:[-1.8,1.6],meta:[-1.45,-1.55],muto:1,chi:'f',passo:.7})}
let fT;function frase(t,dopo,dura){const d=$('did');clearTimeout(fT);fT=setTimeout(()=>{d.textContent=TR(t);d.classList.add('on');fT=setTimeout(()=>d.classList.remove('on'),dura)},dopo)}
// ———————————————————————— i quattro fogli: la stessa inquadratura dello schizzo
export const FOGLI=[
 {p:[.95,5.0,10.2],g:[-.05,1.25,-.4],fov:42,gente:2},
 {p:[-2.62,1.42,1.42],g:[-1.98,.72,-3],fov:50,forza:1,ombre:1},
 {p:[0,30,.35],g:[0,0,.34],fov:17,su:[0,0,-1],gente:3,esse:1},
 {p:[0,40,.0],g:[0,0,-.01],fov:23,su:[0,0,-1],apri:1,forza:1}];
export function vaiFoglio(i){const f=FOGLI[i];pulisci();daCapo();S.modo='foglio';S.foglio=i;S.aperto=0;S.tA=0;taglia(!f.ombre);spettatori(false);F.nero.value=0;S.io.x=-9;S.io.vel=0;S.forza=f.forza??null;S.dis=S.disM=1;S.disV=.36;
  if(f.ombre){S.rosso=.9;S.bianco=0;S.acceso=S.parte=true;S.calma=9;const g=entra({da:[-1.50,-1.15],meta:[-1.50,-1.15],muto:1,chi:'f'});g.stato='fermo';g.via=[];g.fisso=1;g.verso=[-2.6,-1.5];g.rot=1.2;g.clip='fermo'}
  if(f.apri){S.rosso=.9;S.bianco=0;S.acceso=S.parte=true;S.calma=9}
  if(f.gente){entra({da:[4.6,-.1],meta:[.70,-1.05],muto:1,chi:'c',passo:.9});if(f.gente>1)entra({da:[.1,.4],meta:[-1.45,-1.55],muto:1,chi:'b',passo:.8});if(f.gente>2)entra({da:[-1.2,1.7],meta:[-2.85,.70],muto:1,chi:'d',passo:.8})}
  giu();$('hud').hidden=true;$('pianta').hidden=true;nota('')}
// ———————————————————————— fotogramma
let mio=null,pubblico=[],appunti=null;const pezzi={};
const RS=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}),RP=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
const vc=new THREE.PerspectiveCamera(70,1,.05,60),pc_=new THREE.PerspectiveCamera(70,1,.05,60),dir=V(0,0,0),su_=V(0,0,0),guardaB=V(0,0,0);vc.layers.enable(3);pc_.layers.enable(3);M_specchio.uniforms.tS.value=RS.texture;U.tRif.value=RP.texture;
const vetroIn=new THREE.Mesh(new THREE.PlaneGeometry(2*RX,H),M_specchio);vetroIn.position.set(0,H/2,RZ);vetroIn.rotation.y=Math.PI;const vetroOut=new THREE.Mesh(new THREE.PlaneGeometry(2*RX,H),M_vetro);vetroOut.position.set(0,H/2,RZ);vetroOut.renderOrder=9;const pavFuori=new THREE.Mesh(new THREE.PlaneGeometry(14,6),M_fuori);pavFuori.rotation.x=-Math.PI/2;pavFuori.position.set(0,-.002,RZ+3);const murFuori=new THREE.Mesh(new THREE.PlaneGeometry(3,H),M_fuori);sc.add(vetroIn,vetroOut,pavFuori);
// la S sul pavimento
const esse=(()=>{const c=new THREE.CatmullRomCurve3([[4.9,-.1],...ESSE.slice(1,-1),[-4.9,-.1]].map(p=>V(p[0],.006,p[1])),false,'centripetal'),N=180,p=[],u=[],ix=[];for(let i=0;i<=N;i++){const q=c.getPointAt(i/N),t=c.getTangentAt(i/N),w=.045+.008*Math.sin(i*1.3);p.push(q.x-t.z*w,q.y,q.z+t.x*w,q.x+t.z*w,q.y,q.z-t.x*w);u.push(i/N,0,i/N,1);if(i<N){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setIndex(ix);M_esse.side=THREE.DoubleSide;const m=new THREE.Mesh(g,M_esse);m.renderOrder=5;m.visible=false;sc.add(m);return m})();
const tronco=new THREE.Frustum(),mt_=new THREE.Matrix4(),vista=c=>{vetroIn.updateMatrixWorld();return tronco.setFromProjectionMatrix(mt_.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)).intersectsObject(vetroIn)};
const fovBase=()=>{const a=cam.aspect;return a<.8?86:a<1.2?78:68};let fovA=0;
export function passo(dt){S.t+=dt;U.uT.value=S.t%600;
  for(const g of[...S.gente])guida(g,dt);
  if(S.modo==='visita')copioneVisita(dt);else muovi(dt);
  cam.up.set(0,1,0);let fv=fovBase();
  if(S.modo==='avvio'||S.modo==='foglio'){S.tA=(S.tA||0)+dt;const f=S.modo==='avvio'?{p:[2.4,4.3,9.6],g:[cam.aspect<.8?.15:-1.15,.9,-.3],fov:42}:FOGLI[S.foglio];const w=Math.sin(S.tA*.18)*.10;if(f.su)cam.up.set(...f.su);const k=cam.aspect<1.25?1.25/cam.aspect:1;fv=2*Math.atan(Math.tan(f.fov*G/2)*Math.min(k,2.6))/G;cam.position.set(f.p[0]+(f.su?0:w),f.p[1],f.p[2]);cam.lookAt(guardaA.set(...f.g));if(S.modo==='avvio'&&cam.aspect<.8)cam.rotateX(-Math.atan(.56*Math.tan(fv*G/2)));
    if(f.apri){const a=lim((S.tA-3.2)/3.4,0,1);S.aperto=liscia(a)}
    if(S.modo==='avvio'&&S.gente.length&&S.tA>16&&S.gente.every(g=>g.stato==='fermo')&&caso()<dt*.05){const g=S.gente[0];g.stato='esce';entra({muto:1,passo:.8})}}
  if(S.modo==='visita'&&S.tv<4.2)fv=2*Math.atan(Math.tan(21*G)*Math.min(cam.aspect<1.25?1.25/cam.aspect:1,2.6))/G;
  if(Math.abs(fv-cam.fov)>.01){cam.fov=fv;cam.updateProjectionMatrix()}
  regola(dt);
  // il velo fra foglio e stanza
  if(S.disM!==S.dis){const v=S.disV*dt;S.disM=S.disM<S.dis?Math.min(S.dis,S.disM+v):Math.max(S.dis,S.disM-v)}
  const L=[];for(const g of S.gente){posa(g.corpo,g,S);if(Math.abs(g.x)<RX+.9)L.push([g.x,g.z,1.74*g.scala])}
  const I=S.io;if(mio){mio.visible=dentro(I)&&Math.abs(I.x)<RX+1.5;if(mio.visible)posa(mio,{...I,t0:0,scala:1,clip:'fermo',giu:lim(-I.su,-.5,.5)*.8,sguardo:0},S)}if(dentro(I)&&Math.abs(I.x)<RX+.9)L.push([I.x,I.z,1.76]);
  for(let i=0;i<MAX;i++){const p=L[i];p?U.gente.value[i].set(p[0],p[1],p[2],0):U.gente.value[i].set(0,-99,0,0)}U.nG.value=Math.min(MAX,L.length);
  U.uR.value=S.rosso;U.uB.value=S.bianco*P.bianco+P.buio*(1-S.rosso);
  const luce=S.bianco*1.0+S.rosso*.85;S.eC=ver(S.eC??1,lim(1/(.16+luce*.95),.85,2.4),luce>.4?5:1.0,dt);F.eC.value=S.eC;
  // pareti che si aprono sul foglio
  const a=S.aperto*Math.PI/2;PIATTO.value=S.aperto>.001?1:0;for(const k of['dx','dx_pav'])if(pezzi[k])pezzi[k].userData.gira.rotation.z=-a;for(const k of['sx','sx_pav'])if(pezzi[k])pezzi[k].userData.gira.rotation.z=a;if(pezzi.rossa)pezzi.rossa.userData.gira.rotation.x=-a;
  if(pezzi.fari)pezzi.fari.visible=S.aperto<.02;if(pezzi.specchioP){pezzi.specchioP.visible=S.modo==='foglio'&&S.foglio===3;pezzi.specchioP.userData.gira.rotation.x=a}
  esse.visible=!!(appunti?.attivo&&S.aperto<.01&&(S.modo!=='foglio'||S.foglio===2));if(esse.visible){S.uE=Math.min(1,(S.uE||0)+dt*.42);M_esse.uniforms.uE.value=S.uE}else S.uE=0}
let statiche=false;
function ferme(){const vis=[];for(const k in pezzi)if(k.startsWith('o_')){pezzi[k].layers.enable(4)}sc.overrideMaterial=M_prof;for(const f of fari){f.c.layers.set(4);rd.setRenderTarget(f.b);rd.clear();rd.render(sc,f.c);f.c.layers.set(1)}sc.overrideMaterial=null;statiche=true}
export function disegna(){if(!statiche)ferme();const luce=[U.uB.value,U.uB.value,U.uR.value];
  sc.overrideMaterial=M_prof;fari.forEach((f,i)=>{if(luce[i]<.002&&U.uD.value<=0)return;rd.setRenderTarget(f.a);rd.clear();rd.render(sc,f.c)});sc.overrideMaterial=null;
  const den=cam.position.z<RZ&&!S.taglio,alto=!!S.taglio,D=S.disM;U.uD.value=D;
  vetroIn.visible=false;vetroOut.visible=!den&&!alto;pavFuori.visible=!den&&!alto;if(pezzi.specchioP&&alto&&S.foglio!==3)pezzi.specchioP.visible=false;
  const carta=D>=.5;cam.updateMatrixWorld();
  if(den&&vista(cam)){ // la stanza vista dal suo riflesso
    dir.set(0,0,-1).applyQuaternion(cam.quaternion);su_.set(0,1,0).applyQuaternion(cam.quaternion);vc.position.set(cam.position.x,cam.position.y,2*RZ-cam.position.z);vc.up.set(su_.x,su_.y,-su_.z);vc.lookAt(guardaB.set(vc.position.x+dir.x,vc.position.y+dir.y,vc.position.z-dir.z));vc.fov=cam.fov;vc.aspect=cam.aspect;vc.updateProjectionMatrix();vc.updateMatrixWorld();
    M_specchio.uniforms.mS.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    U.uD.value=carta?1:0;U.uRif.value=0;rd.setRenderTarget(RS);rd.setClearColor(carta?0xffffff:0,1);rd.clear();rd.render(sc,vc);U.uD.value=D}
  // il cemento lisciato del pavimento riflette la stanza
  const rif=!alto&&D<1&&pezzi.pav;if(rif){dir.set(0,0,-1).applyQuaternion(cam.quaternion);su_.set(0,1,0).applyQuaternion(cam.quaternion);pc_.position.set(cam.position.x,-cam.position.y,cam.position.z);pc_.up.set(su_.x,-su_.y,su_.z);pc_.lookAt(guardaB.set(pc_.position.x+dir.x,pc_.position.y-dir.y,pc_.position.z+dir.z));pc_.fov=cam.fov;pc_.aspect=cam.aspect;pc_.updateProjectionMatrix();
    pc_.updateMatrixWorld();U.mRif.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(pc_.projectionMatrix).multiply(pc_.matrixWorldInverse);U.uD.value=0;U.uRif.value=0;M_specchio.uniforms.uSemplice.value=1;vetroIn.visible=den;const n=['pav','dx_pav','sx_pav'];for(const k of n)pezzi[k].visible=false;const e=esse.visible;esse.visible=false;rd.setRenderTarget(RP);rd.setClearColor(0,1);rd.clear();rd.render(sc,pc_);esse.visible=e;for(const k of n)pezzi[k].visible=true;M_specchio.uniforms.uSemplice.value=0;U.uD.value=D}
  U.uRif.value=rif?1:0;vetroIn.visible=den;
  if(D>0){const m=[vetroIn.visible,vetroOut.visible,esse.visible];vetroIn.visible=vetroOut.visible=esse.visible=false;sc.overrideMaterial=M_norm;rd.setRenderTarget(RN);rd.setClearColor(0,1);rd.clear();rd.render(sc,cam);sc.overrideMaterial=null;[vetroIn.visible,vetroOut.visible,esse.visible]=m}
  rd.setRenderTarget(RT);rd.setClearColor(carta?0xffffff:0,1);rd.clear();rd.render(sc,cam);rd.setRenderTarget(null);rd.render(scF,camF);appunti?.aggiorna()}
let scala=1;function misura(){const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,1.6)*scala,x=Math.round(w*d),y=Math.round(h*d);rd.setPixelRatio(d);rd.setSize(w,h,false);RT.setSize(x,y);RN.setSize(x,y);RS.setSize(Math.round(x*.75),Math.round(y*.75));RP.setSize(x>>1,y>>1);F.px.value.set(1/x,1/y);U.uPx.value.set(1/x,1/y);U.uRes.value.set(x,y);U.uPasso.value=4.3*d;F.riga.value=Math.max(24,h/24)*d;cam.aspect=w/h;cam.fov=fovBase();cam.updateProjectionMatrix()}
addEventListener('resize',misura);
// ———————————————————————— pianta: quello che i sensori sanno
const pc=$('pianta').querySelector('canvas'),px=pc.getContext('2d');
function pianta(){const W=pc.width,k=W/8.9,X=x=>W/2+x*k,Z=z=>(z+3.28)*k;px.clearRect(0,0,W,pc.height);px.lineWidth=2;const Q=[S.io,...S.gente].filter(dentro);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){const lx=2,lz=2,x=-4+i*lx,z=-3+j*lz,q=Q.filter(o=>o.x>=x&&o.x<x+lx&&o.z>=z&&o.z<z+lz);const m=q.reduce((a,o)=>a+o.mov,0),f=q.length&&m<.2;px.fillStyle=q.length?(f?'rgba(255,36,22,.30)':`rgba(241,236,230,${.12+.5*Math.min(1,m)})`):'rgba(255,255,255,.04)';px.fillRect(X(x)+2,Z(z)+2,lx*k-4,lz*k-4)}
  px.strokeStyle='#ffffff40';px.setLineDash([5,6]);px.beginPath();px.moveTo(X(4.2),Z(-.10));for(let i=0;i<ESSE.length-1;i++){const a=ESSE[i],b=ESSE[i+1];px.quadraticCurveTo(X(a[0]),Z(a[1]),X((a[0]+b[0])/2),Z((a[1]+b[1])/2))}px.lineTo(X(-4.2),Z(-.10));px.stroke();px.setLineDash([]);
  px.strokeStyle='#8d857d';for(const L of RETT){px.save();px.translate(X(L.x),Z(L.z));px.rotate(-L.r);px.strokeRect(-L.a*k*.95,-L.b*k*.95,L.a*k*1.9,L.b*k*1.9);px.restore()}for(const[x,z,q]of SOLIDI){px.beginPath();px.arc(X(x),Z(z),q*k*.72,0,7);px.stroke()}
  px.strokeStyle='#f1ece6';px.strokeRect(X(-4),Z(-3),8*k,6*k);px.strokeStyle='#8fb0b8';px.setLineDash([3,4]);px.beginPath();px.moveTo(X(-4),Z(3)+6);px.lineTo(X(4),Z(3)+6);px.stroke();px.setLineDash([]);px.fillStyle=`rgba(255,36,22,${.12+.88*S.rosso})`;px.fillRect(X(-4),Z(-3)-9,8*k,9);
  px.fillStyle='#0a0808';px.fillRect(X(4)-3,Z(EN[0]),6,1.1*k);px.fillRect(X(-4)-3,Z(US[0]),6,1.1*k);
  for(const s of[-1,1]){px.fillStyle=`rgba(255,250,240,${.15+.85*S.bianco})`;px.beginPath();px.arc(X(s*3.66),Z(2.68),8,0,7);px.fill()}
  for(const o of Q){px.beginPath();px.arc(X(o.x),Z(o.z),o.io?10:8,0,7);px.fillStyle=o.io?'#ff2416':'#f1ece6';px.fill();if(o===S.capo){px.strokeStyle='#ff2416';px.lineWidth=3;px.beginPath();px.arc(X(o.x),Z(o.z),17,0,7);px.stroke();px.lineWidth=2}}
  $('pianta').querySelector('p').textContent=TR(!S.presenti?'Stanza vuota':S.acceso?(S.rosso>.95?'Parete al massimo':'Quiete: la parete sale'):S.calma>0?'Quiete rilevata':'Movimento: fari accesi')}
// ———————————————————————— comandi
const giu=()=>{const a=$('avvio');a.classList.add('via');setTimeout(()=>{if(S.modo!=='avvio')a.hidden=true},900)};
let nT;function nota(t,s=7){const n=$('nota');n.textContent=TR(t);n.style.opacity=t?1:0;clearTimeout(nT);if(t)nT=setTimeout(()=>n.style.opacity=0,s*1000)}
const tocco=matchMedia('(pointer:coarse)').matches;
function hud(){$('hud').hidden=false;$('pianta').hidden=!S.pianta;$('aiuto').textContent=TR(REGOLE[S.regola][1]);appunti?.stato();nota(S.modo==='fuori'?'Trascina per guardare. Da qui i sensori non ti vedono.':tocco?'Pollice a sinistra per camminare, a destra per guardare. Poi prova a stare fermo.':'W A S D per camminare, trascina per guardare, Maiusc per muoverti con cautela. Poi prova a stare fermo.',12)}
$('regole').innerHTML=Object.entries(REGOLE).map(([k,[n]])=>`<button data-r="${k}" aria-pressed="${k===S.regola}">${TR(n)}</button>`).join('');
$('regole').onclick=e=>{const r=e.target.dataset.r;if(!r)return;S.regola=r;segnaRegola();$('aiuto').textContent=TR(REGOLE[r][1])};
$('visita').onclick=()=>entra();
$('capo').onclick=()=>inizio();
$('bpianta').onclick=()=>{S.pianta=!S.pianta;$('pianta').hidden=!S.pianta;$('bpianta').setAttribute('aria-pressed',S.pianta)};
let son=true;$('audio').onclick=()=>{son=!son;suono.muto(!son);$('audio').setAttribute('aria-pressed',son)};
const MISURA=location.hash==='#misura'; // prova muta, con i fotogrammi al secondo in alto
if(MISURA)$('audio').click();
$('entra').onclick=()=>{suono.avvia();appunti.chiudi();libero()};$('resta').onclick=()=>{suono.avvia();appunti.chiudi();fuori(false)};$('guarda').onclick=()=>{suono.avvia();appunti.chiudi();$('hud').hidden=true;$('nota').textContent='';visita()};$('fogli').onclick=()=>{suono.avvia();appunti.foglio(0)};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='shift'||k.startsWith('arrow')||'wasdqe'.includes(k)){tasti.add(k);if(k.startsWith('arrow')&&S.modo!=='foglio')e.preventDefault()}if(k==='escape'&&S.modo!=='avvio')appunti.nota?appunti.nota=null:inizio();if(k==='h')$('hud').hidden=!$('hud').hidden;if(S.modo==='foglio'&&(k==='arrowright'||k==='arrowleft'))appunti.foglio((S.foglio+(k==='arrowright'?1:3))%4)});
addEventListener('keyup',e=>{tasti.delete(e.key.toLowerCase());if(e.key==='Shift')tasti.delete('shift')});addEventListener('blur',()=>tasti.clear());
const lev=$('leva');
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);if(e.pointerType==='touch'&&e.clientX<innerWidth*.45&&!leva){leva={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:0,y:0};lev.hidden=false;lev.style.left=e.clientX+'px';lev.style.top=e.clientY+'px'}else if(!trascina)trascina={id:e.pointerId,x:e.clientX,y:e.clientY}});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons)trascina=null;if(leva&&e.pointerId===leva.id){let x=(e.clientX-leva.x0)/50,y=(e.clientY-leva.y0)/50;const n=Math.hypot(x,y);if(n>1){x/=n;y/=n}leva.x=x;leva.y=y;lev.firstElementChild.style.transform=`translate(${x*40}px,${y*40}px)`}else if(trascina&&e.pointerId===trascina.id){const k=e.pointerType==='touch'?.0052:.0036;S.io.rot+=(e.clientX-trascina.x)*k;S.io.su=lim(S.io.su+(e.clientY-trascina.y)*k,-1.2,1.1);if(S.modo==='fuori'){S.io.rot=lim(S.io.rot,-.75,.75);S.io.su=lim(S.io.su,-.4,.3)};trascina.x=e.clientX;trascina.y=e.clientY}});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>{if(leva?.id===e.pointerId){leva=null;lev.hidden=true}if(trascina?.id===e.pointerId)trascina=null});
// ———————————————————————— caricamento
const TX=['muro','pav','GothicBed_01','ClassicConsole_01','GreenChair_01','round_wooden_table_01','tweed','caban','lino'].flatMap(n=>['t_'+n,'t_'+n+'_n']),PX=[...'abcdef'].flatMap(k=>[`p_${k}_body`,`p_${k}_body_n`,`p_${k}_head`,`p_${k}_head_n`,...(k==='d'?[]:[`p_${k}_opac`])]),LX=['l_inv_b','l_inv_r','l_ogg_b','l_ogg_r'];
const MAT={round_wooden_table_01:{tinta:[.78,1.05,1.25],lucido:.9,rug:.75},lino:{lucido:.25,DUE:1,uv:new THREE.Vector4(0,0,2,2),kN:.5,tinta:[.55,.54,.515]},GothicBed_01:{tinta:[1.55,1.35,1.2],lucido:1,rug:.72},cima:{tx:'ClassicConsole_01',tinta:[3.6,1.9,1.1],rug:.75,lucido:1},ClassicConsole_01:{tinta:[2.1,1.45,1.05],rug:.70,lucido:1.1},GreenChair_01:{lucido:.8,tinta:[1.25,1.25,1.2]},tweed:{lucido:.15,DUE:1,kN:.8},caban:{lucido:.15,DUE:1,kN:.9}};
const qui=f=>window.DATI?.[f]||f; // nella copia in un solo file i dati stanno dentro la pagina
async function carica(){
  let n=0;const tot=TX.length+PX.length+LX.length+3,av=()=>{$('barra').firstElementChild.style.width=(++n/tot*100)+'%'};const T={},J=async f=>{const r=await fetch(qui(f)),z=window.DATI?.[f]?.startsWith('data:application/gzip'),j=await(z?new Response(r.body.pipeThrough(new DecompressionStream('gzip'))):r).json();av();return j};
  const tex=async(f,e)=>{const t=await new THREE.TextureLoader().loadAsync(qui(f+'.'+e));t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=f[0]==='t'?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;T[f]=t;av()};
  const[K,Q,E]=await Promise.all([J('scala.json'),J('stanza.json'),J('persone.json'),...TX.map(f=>tex(f,'jpg')),...PX.map(f=>tex(f,f.endsWith('opac')?'webp':'jpg')),...LX.map(f=>tex(f,'jpg'))]);
  const bin=x=>{const a=atob(x),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u.buffer};
  LG.lB.value=T.l_inv_b;LG.lR.value=T.l_inv_r;LG.sL.value.set(K.inv_b[2],K.inv_r[2]);const m=Q.pav;LG.mPav.value.set(m[0][0],m[0][1],m[0][2],m[1][0],m[1][1],m[1][2],0,0,1);
  U.fI.value=[K.faro,K.faro,K.cuore];U.fC.value.set(...K.cono);U.uLargo.value=K.largo;
  for(const k in Q.parti){const d=Q.parti[k],q=new THREE.BufferGeometry(),a=new Uint16Array(bin(d.v)),p=new Float32Array(a.length);for(let i=0;i<p.length;i++){const c=i%3;p[i]=d.lo[c]+a[i]/65535*(d.hi[c]-d.lo[c])}
    q.setAttribute('position',new THREE.BufferAttribute(p,3));const nn=new Int8Array(bin(d.nn)),f=new Float32Array(nn.length);for(let i=0;i<f.length;i++)f[i]=nn[i]/127;q.setAttribute('normal',new THREE.BufferAttribute(f,3));
    const u=new Uint16Array(bin(d.u)),w=new Float32Array(u.length);for(let i=0;i<w.length;i++){const c=i%2;w[i]=d.ul[c]+u[i]/65535*(d.uh[c]-d.ul[c])}q.setAttribute('uv',new THREE.BufferAttribute(w,2));q.setAttribute('uv1',new THREE.BufferAttribute(new Uint16Array(bin(d.l)),2,true));q.setIndex(new THREE.BufferAttribute(new Uint32Array(bin(d.f)),1));
    let M;if(k==='fari')M=M_fari;else if(k.startsWith('o_'))M=materiale(T,MAT[d.mat].tx||d.mat,{sB:K.ogg_b,sR:K.ogg_r,...MAT[d.mat]});else M=materiale(T,d.mat==='pav'?'pav':'muro',{INV:1,PAV:d.mat==='pav',ROSSA:k==='rossa',sB:K.inv_b,sR:K.inv_r,lucido:d.mat==='pav'?.9:.12,rug:1,kN:d.mat==='pav'?.8:1});
    const o=new THREE.Mesh(q,M);pezzi[k]=o;
    // ogni parete ha la sua cerniera sul bordo del pavimento
    const g=new THREE.Group(),c={dx:[RX,0,0],dx_pav:[RX,0,0],sx:[-RX,0,0],sx_pav:[-RX,0,0],rossa:[0,0,-RZ]}[k];if(c){g.position.set(...c);o.position.set(-c[0],-c[1],-c[2])}o.userData.gira=g;g.add(o);sc.add(g)}
  {const g=new THREE.Group(),q=new THREE.PlaneGeometry(2*RX,H);q.translate(0,H/2,0);const o=new THREE.Mesh(q,new THREE.ShaderMaterial({uniforms:U,vertexShader:VS_P,side:THREE.DoubleSide,fragmentShader:COMUNE+`varying vec3 vP;varying vec2 vU;void main(){vec2 p=vU*vec2(8.,3.6);float t=tratti(gira(p,-1.05),1.7,.055,5.)*step(.06,vU.x)*step(vU.x,.94)*step(.07,vU.y)*step(vU.y,.93);gl_FragColor=vec4(disegno()?mix(vec3(1.),PENNA,t*.9):vec3(.20,.215,.22)+.10*vU.y,1.);}`}));g.position.set(0,0,RZ);g.add(o);o.userData.gira=g;o.visible=false;sc.add(g);pezzi.specchioP=o}
  prepara(E,T,U,LG);mio=corpo('f');mio.traverse(o=>{if(o.isMesh)o.layers.set(3)});mio.pelle.layers.enable(1);sc.add(mio);
  for(const[c,x,z,rr]of[['a',-1.25,RZ+1.25,.12],['d',1.9,RZ+1.05,-.30],['e',2.75,RZ+1.5,-.2]]){const o=corpo(c,1);strati(o);o.pelle.layers.disable(1);posa(o,{x,z,rot:rr,vel:0,fase:0,t0:x*7,scala:1},S);o.visible=false;o.userData={x,z,rr};sc.add(o);pubblico.push(o)}
  appunti=creaAppunti({S,P,cam,THREE,ESSE,RX,RZ,H,vaiFoglio,libero,inizio,FOGLI,nota,cv});
  misura();inizio();$('entra').textContent=TR('Preparo le luci…');await new Promise(r=>setTimeout(r,60));try{await rd.compileAsync(sc,cam)}catch(e){}for(const b of['resta','guarda','fogli','entra'])$(b).disabled=false;$('barra').hidden=true;$('entra').textContent=TR('Entra');window.pronto=true}
let ut=0,lenti=0,fT_=0,fT0=0;function giro(t){requestAnimationFrame(giro);if(window.fermo)return;const dt=Math.min(.05,(t-ut)/1000||.016);ut=t;if(!mio)return;
  if(dt>.034){if(++lenti>50&&scala>.5){scala*=.8;lenti=0;misura()}}else lenti=Math.max(0,lenti-1);
  passo(dt);disegna();if(S.pianta)pianta();if(MISURA){fT_+=1;if(t-fT0>1000){const n=$('nota');n.style.opacity=1;n.textContent=`${Math.round(fT_*1000/(t-fT0))} al secondo, scala ${scala.toFixed(2)}, ${RT.width}x${RT.height}`;clearTimeout(nT);fT_=0;fT0=t}}}
window.SC={S,P,F,U,cam,passo,disegna,visita,libero,fuori,inizio,entra,misura,pianta,suono,POSTI,pezzi,vaiFoglio,get appunti(){return appunti},rd,RT,RP,RS,fari};
carica().then(()=>requestAnimationFrame(giro)).catch(e=>{$('entra').textContent=TR('Non riesco a caricare la stanza');console.error(e)});
