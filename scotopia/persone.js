// Le persone: corpi e movimenti della libreria Microsoft Rocketbox (licenza MIT), animati e illuminati qui.
import * as THREE from 'three';
import {MAX,COMUNE,RILIEVO} from './luci.js';
const bin=x=>{const a=atob(x),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u.buffer};
const VS=`#include <skinning_pars_vertex>
varying vec3 vP,vN;varying vec2 vU;void main(){vU=uv;vec3 objectNormal=normal;vec3 transformed=position;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*objectNormal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=COMUNE+RILIEVO+`uniform sampler2D tC,tN,lB,lR;uniform highp sampler2D oS0,oS1,oS2;uniform mat3 mPav;uniform vec2 sL;uniform float fuori,pelle;varying vec3 vP,vN;varying vec2 vU;
// fattore di vista della parete da un punto che la guarda in faccia
float angolo(float X,float Y){float a=sqrt(1.+X*X),b=sqrt(1.+Y*Y);return (X/a*atan(Y/a)+Y/b*atan(X/b))*.15915;}
float vista(vec3 p){float d=max(p.z+3.,.05);float a=(4.-p.x)/d,b=(4.+p.x)/d,c=(3.6-p.y)/d,e=p.y/d;return max(angolo(a,c)+angolo(b,c)+angolo(a,e)+angolo(b,e),0.);}
void main(){
 #ifdef CIUFFI
 vec4 t=texture2D(tC,vU);if(t.a<.32)discard;float al=t.a;
 #else
 vec4 t=texture2D(tC,vU);float al=1.;
 #endif
 vec3 alb=pow(t.rgb,vec3(2.2))*.95;vec3 V=normalize(cameraPosition-vP),g=normalize(vN);
 #ifdef CIUFFI
 if(!gl_FrontFacing)g=-g;vec3 n=g;float lucido=.12;
 #else
 vec3 m=texture2D(tN,vU).xyz;vec3 n=rilievo(g,vP,vU,m.xy,.9);float lucido=m.z*.5;
 #endif
 vec2 lu=(mPav*vec3(clamp(vP.x,-3.9,3.9),clamp(vP.z,-2.9,2.9),1.)).xy;float ib=texture2D(lB,lu).b,ir=texture2D(lR,lu).b;ib=ib*ib*sL.x;ir=ir*ir*sL.y;
 float su=.55+.45*n.y,giu=.62-.38*n.y;vec3 o=vec3(0.);float luce=0.;
 if(uB>.0005){float w=0.,sp=0.;for(int i=0;i<2;i++){vec3 L=fP[i]-vP;float d2=dot(L,L);L/=sqrt(d2);float nl=dot(n,L);float c=cono(i,L);if(c<=0.)continue;
   float a=clamp(nl*(1.-pelle*.25)+pelle*.25,0.,1.)*step(-.15,dot(g,L)+pelle*.2);if(a<=0.)continue;
   float s=i==0?min(pcss(oP0,0,vP,g,.030),pcss(oS0,0,vP,g,.02)):min(pcss(oP1,1,vP,g,.030),pcss(oS1,1,vP,g,.02));float e=(i==0?fI[0]:fI[1])*c*s/d2;w+=e*a;vec3 H=normalize(L+V);sp+=e*pow(max(dot(n,H),0.),mix(12.,46.,lucido))*lucido*.55*step(0.,nl);}
   float amb=ib*(.55*giu+.75*su)+.010;w*=mix(1.,.0,fuori);amb*=mix(1.,.06,fuori);o+=(alb*(w+amb)+sp*(1.-fuori))*BIANCO*uB;luce+=(w+amb)*uB;}
 if(uR>.0005){float f=vista(vP)*uLargo;float fr=dot(n,vec3(0.,0.,-1.));float e=f*pow(clamp(.5+.5*fr,0.,1.),1.5);
   vec3 L=fP[2]-vP;float d2=dot(L,L);L/=sqrt(d2);float nl=max(dot(n,L),0.)*max(-L.z,0.)*step(0.,dot(g,L)+.1);float s=nl>0.?min(pcss(oP2,2,vP,g,.030),pcss(oS2,2,vP,g,.02)):0.;e=e*PESO.x+PESO.y*fI[2]*nl*s/(d2+.15);e+=PESO.z*ir*(.5*giu+.6*su)+.006;
   // il bordo che si accende controluce
   float bo=pow(1.-max(dot(n,V),0.),3.5)*max(dot(-V,vec3(0.,0.,-1.)),0.)*f*.40;e*=mix(1.,.34,fuori);
   o+=ROSSO*uR*(e*max(alb.r,.02)+bo*.35*(1.-fuori)+parete(vP,reflect(-V,n),.55)*lucido*.10);luce+=e*uR*.5;}
 if(disegno()){float ch=dot(alb,vec3(.3,.5,.2));vec3 dis=disegna_(vP,n,luce*1.4+.05,smoothstep(.0,.25,ch));gl_FragColor=vec4(dis,1.);}
 else gl_FragColor=vec4(o,al);}`;
export const animaz={},corpi={};
const Q=new Float32Array(4);
export function prepara(J,T,U,L){
  for(const k in J.anim){const a=J.anim[k];animaz[k]={...a,q:new Int16Array(bin(a.q)),t:a.n/a.fps}}
  for(const k in J.corpi){const d=J.corpi[k],g=new THREE.BufferGeometry(),a=new Uint16Array(bin(d.v)),p=new Float32Array(a.length);for(let i=0;i<p.length;i++){const c=i%3;p[i]=d.lo[c]+a[i]/65535*(d.hi[c]-d.lo[c])}
    g.setAttribute('position',new THREE.BufferAttribute(p,3));const nn=new Int8Array(bin(d.nn)),f=new Float32Array(nn.length);for(let i=0;i<f.length;i++)f[i]=nn[i]/127;g.setAttribute('normal',new THREE.BufferAttribute(f,3));g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(bin(d.u)),2,true));
    g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(bin(d.i)),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(bin(d.w)),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin(d.f)),1));
    const M=(c,n,pelle,ciuffi)=>new THREE.ShaderMaterial({uniforms:{...U,...L,tC:{value:T[c]},tN:{value:n?T[n]:null},pelle:{value:pelle},fuori:{value:0}},vertexShader:VS,fragmentShader:FS,side:ciuffi?THREE.DoubleSide:THREE.FrontSide,defines:ciuffi?{CIUFFI:1}:{},alphaToCoverage:!!ciuffi});
    d.gr.forEach(([s,n],i)=>g.addGroup(s,n,i));
    const g2=d.opac?g.clone():null;if(d.opac){g.clearGroups();d.gr.slice(0,2).forEach(([s,n],i)=>g.addGroup(s,n,i));g2.clearGroups();g2.addGroup(...d.gr[2],0)}
    corpi[k]={g,g2,d,mk:()=>({c:[M(`p_${k}_body`,`p_${k}_body_n`,0),M(`p_${k}_head`,`p_${k}_head_n`,1)],o:d.opac?[M(`p_${k}_opac`,null,0,1)]:null})}}
}
const NO=52,I4=new THREE.Matrix4();
export function corpo(k,fuori=0){const C=corpi[k],G=new THREE.Group(),ossa=Array.from({length:NO},()=>new THREE.Bone()),sk=new THREE.Skeleton(ossa,ossa.map(()=>new THREE.Matrix4()));sk.update=function(){if(this.boneTexture)this.boneTexture.needsUpdate=true};
  const M=C.mk();if(fuori)for(const m of[...M.c,...(M.o||[])])m.uniforms.fuori={value:1};
  const m=new THREE.SkinnedMesh(C.g,M.c);m.bindMode='detached';m.frustumCulled=false;m.bind(sk,I4);G.add(m);G.pelle=m;
  if(C.g2){const o=new THREE.SkinnedMesh(C.g2,M.o);o.bindMode='detached';o.frustumCulled=false;o.bind(sk,I4);G.add(o);G.ciuffi=o}
  G.sk=sk;G.d=C.d;G.dq=new Float32Array(NO*4);G.pp=new Float32Array(NO*3);return G}
// quaternioni x y z w? qui sempre w x y z
function mul(a,ai,b,o){const aw=a[ai],ax=a[ai+1],ay=a[ai+2],az=a[ai+3],[bw,bx,by,bz]=b;o[0]=aw*bw-ax*bx-ay*by-az*bz;o[1]=aw*bx+ax*bw+ay*bz-az*by;o[2]=aw*by-ax*bz+ay*bw+az*bx;o[3]=aw*bz+ax*by-ay*bx+az*bw}
function campione(A,t,i,o){const f=((t*A.fps)%A.n+A.n)%A.n,a=f|0,b=(a+1)%A.n,k=f-a,q=A.q,x=(a*NO+i)*4,y=(b*NO+i)*4;let s=0;for(let j=0;j<4;j++)s+=q[x+j]*q[y+j];s=s<0?-1:1;for(let j=0;j<4;j++)o[j]=(q[x+j]*(1-k)+s*q[y+j]*k)/32767}
const a4=[0,0,0,0],b4=[0,0,0,0],c4=[0,0,0,0];
// a: x,z,rot,vel,fase,t0,sguardo,giu,calmo
export function posa(G,a,S){const D=G.d,gn=D.g,F=animaz[gn+(a.clip||'fermo')],W=animaz[gn+'passo'],w=Math.min(1,Math.max(0,(a.vel-.02)/.30)),ti=(S.t+(a.t0||0)*3)*(a.ritmo||.8),tp=a.fase||0,P0=D.p0,Q0=D.q0,dq=G.dq,pp=G.pp,bm=G.sk.boneMatrices;
  const pf=F.p,pw=W.p,fi=((ti*F.fps)%F.n+F.n)%F.n|0,fw=((tp*W.fps)%W.n+W.n)%W.n|0,h=P0[0][1]/ .92;
  for(let i=0;i<NO;i++){campione(F,ti,i,a4);if(w>0){campione(W,tp,i,b4);let s=0;for(let j=0;j<4;j++)s+=a4[j]*b4[j];s=s<0?-1:1;for(let j=0;j<4;j++)a4[j]=a4[j]*(1-w)+s*b4[j]*w}
    // la testa e il collo cercano qualcosa
    if(i===4||i===5){const k=i===5?1:.45,y=(a.sguardo||0)*k*.5*(1-w*.6),c=Math.cos(y),s=Math.sin(y),x=(a.giu||0)*k*.5;const r=[c*Math.cos(x),c*Math.sin(x),s*Math.cos(x),-s*Math.sin(x)];mul(r,0,a4,b4);for(let j=0;j<4;j++)a4[j]=b4[j]}
    const n=Math.hypot(...a4)||1;for(let j=0;j<4;j++)a4[j]/=n;const q=Q0[i];mul(a4,0,[q[0],-q[1],-q[2],-q[3]],c4);for(let j=0;j<4;j++)dq[i*4+j]=c4[j];
    const p=D.pad[i];let X,Y,Z;if(p<0){const A=pf[fi],B=pw[fw],r=P0[0][1];X=P0[0][0]+A[0]*(1-w)+B[0]*w;Y=A[1]*(1-w)+B[1]*w;Z=P0[0][2]+A[2]*(1-w)+B[2]*w}
    else{const v=[P0[i][0]-P0[p][0],P0[i][1]-P0[p][1],P0[i][2]-P0[p][2]],qw=dq[p*4],qx=dq[p*4+1],qy=dq[p*4+2],qz=dq[p*4+3],tx=2*(qy*v[2]-qz*v[1]),ty=2*(qz*v[0]-qx*v[2]),tz=2*(qx*v[1]-qy*v[0]);X=pp[p*3]+v[0]+qw*tx+qy*tz-qz*ty;Y=pp[p*3+1]+v[1]+qw*ty+qz*tx-qx*tz;Z=pp[p*3+2]+v[2]+qw*tz+qx*ty-qy*tx}
    pp[i*3]=X;pp[i*3+1]=Y;pp[i*3+2]=Z;
    const qw=c4[0],x=c4[1],y=c4[2],z=c4[3],m=i*16,[ox,oy,oz]=P0[i];const m0=1-2*(y*y+z*z),m1=2*(x*y+z*qw),m2=2*(x*z-y*qw),m4=2*(x*y-z*qw),m5=1-2*(x*x+z*z),m6=2*(y*z+x*qw),m8=2*(x*z+y*qw),m9=2*(y*z-x*qw),mA=1-2*(x*x+y*y);
    bm[m]=m0;bm[m+1]=m1;bm[m+2]=m2;bm[m+3]=0;bm[m+4]=m4;bm[m+5]=m5;bm[m+6]=m6;bm[m+7]=0;bm[m+8]=m8;bm[m+9]=m9;bm[m+10]=mA;bm[m+11]=0;bm[m+12]=X-(m0*ox+m4*oy+m8*oz);bm[m+13]=Y-(m1*ox+m5*oy+m9*oz);bm[m+14]=Z-(m2*ox+m6*oy+mA*oz);bm[m+15]=1}
  G.position.set(a.x,0,a.z);G.rotation.y=a.rot+Math.PI;G.scale.setScalar(a.scala||1)}
// secondi di camminata per un metro
export const ritmo=g=>1/animaz[g+'passo'].v;
