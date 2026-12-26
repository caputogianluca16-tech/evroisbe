// Le luci, scritte una volta e usate da tutti i materiali.
// Il cotto (calcolato in Blender con Cycles) dà luce diretta e rimbalzata sulle cose ferme; le persone aggiungono e ricevono ombre in tempo reale.
export const MAX=8;
export const COMUNE=`
uniform float uR,uB,uT,uD,uAmb,fN,fF,uGrana;uniform vec4 gente[${MAX}];uniform int nG;
uniform mat4 fM[3];uniform vec3 fP[3],fD[3];uniform float fI[3],fT[3],fS[3];uniform vec2 fC;uniform float uLargo;
uniform highp sampler2D oP0,oP1,oP2;
const vec3 PESO=vec3(1.15,4.3,1.35); // quanto pesano parete larga, cuore e rimbalzi: il cuore disegna le ombre
const vec3 ROSSO=vec3(1.,.0016,.0014),BIANCO=vec3(1.,.968,.915);
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
uniform vec2 uRes;uniform float uPasso;
// il velo: dove il foglio lascia il posto alla stanza
float velo(vec2 f){vec2 u=f/uRes;float a=uRes.x/uRes.y;float n=vn(u*vec2(a,1.)*5.)*.6+vn(u*vec2(a,1.)*17.)*.28+vn(u*vec2(a,1.)*60.)*.12;return clamp(u.x*.42+(1.-u.y)*.12+n*.46,.001,.999);}
bool disegno(){return uD>=1.||(uD>0.&&velo(gl_FragCoord.xy)<uD);}
float lin(float d){float z=d*2.-1.;return 2.*fN*fF/(fF+fN-z*(fF-fN));}
// ombre che si ammorbidiscono con la distanza: prima cerca chi copre, poi sfuma quanto serve
float pcss(highp sampler2D t,int i,vec3 p,vec3 n,float bias){
  mat4 M=i==0?fM[0]:i==1?fM[1]:fM[2];float S=i==0?fS[0]:i==1?fS[1]:fS[2],T=i==0?fT[0]:i==1?fT[1]:fT[2];
  vec4 q=M*vec4(p+n*bias,1.);if(q.w<.08)return 1.;vec3 s=q.xyz/q.w*.5+.5;if(abs(s.x-.5)>.497||abs(s.y-.5)>.497)return 1.;
  float z=q.w,a=ign(gl_FragCoord.xy)*6.2832,k=S*.5/(2.*T);float ru=clamp(k*1.6/z,.0015,.06);float zb=0.,c=0.;
  for(int j=0;j<10;j++){float an=a+float(j)*2.39996,r=sqrt((float(j)+.5)/10.)*ru;float d=lin(textureLod(t,s.xy+vec2(cos(an),sin(an))*r,0.).r);if(d<z-bias*1.5){zb+=d;c+=1.;}}
  if(c<.5)return 1.;zb/=c;float rp=clamp(k*(z-zb)/(z*zb),.0009,.07);float o=0.;
  for(int j=0;j<18;j++){float an=a+float(j)*2.39996,r=sqrt((float(j)+.5)/18.)*rp;o+=step(z-bias*1.5,lin(textureLod(t,s.xy+vec2(cos(an),sin(an))*r,0.).r));}
  return o/18.;}
float cono(int i,vec3 L){vec3 D=i==0?fD[0]:fD[1];return smoothstep(fC.x,fC.y,dot(-L,D));}
// quanto le persone coprono la parete luminosa vista da qui: calcolo esatto su sagome semplici, senza rumore
float fi(float t){return .5*t/sqrt(1.+t*t);}
float scoperta(vec3 p,vec3 n){float v=1.,dz=p.z+3.;if(dz<.03)return 1.;float tot=max(fi((4.-p.x)/dz)-fi((-4.-p.x)/dz),.05);float yw=max(3.6-p.y,.05)/dz;float pav=step(.6,n.y);float Vw=mix(fi(yw)+fi(p.y/dz),yw*yw/(1.+yw*yw),pav);
  for(int i=0;i<${MAX};i++){if(i>=nG)break;vec4 g=gente[i];float d=p.z-g.y;if(d<-.12)continue;float e=max(d,.10),x=g.x-p.x;float a=fi((x+.19)/e)-fi((x-.19)/e);float yt=max(g.z-p.y,0.)/e;float V=mix(fi(yt)+fi(p.y/e),yt*yt/(1.+yt*yt),pav);
    v*=1.-clamp(a/tot,0.,1.)*clamp(V/max(Vw,.02),0.,1.)*smoothstep(-.12,.10,d);}
  return v;}
// ombra morbida dei corpi vicino ai piedi
float piedi(vec3 p,vec3 n){float v=1.;if(n.y<.6)return 1.;for(int i=0;i<${MAX};i++){if(i>=nG)break;vec2 d=p.xz-gente[i].xy;float r=dot(d,d);v*=1.-.55*exp(-r/.045)-.22*exp(-r/.22);}return v;}
// la parete come la vede una superficie lucida: profilo luminoso nel punto colpito dal riflesso
float parete(vec3 p,vec3 R,float r){float o=0.;
  if(R.z<-.02){float t=(p.z+3.)/(-R.z);vec2 h=p.xy+R.xy*t;float w=.03+r*t*.9;o=smoothstep(4.+w,4.-w,abs(h.x))*smoothstep(-w,w,h.y)*smoothstep(3.6+w,3.6-w,h.y);vec2 c=(h-vec2(0.,1.55))/(vec2(.5,.8)+w*1.2);o*=1.+1.6*exp(-dot(c,c));}
  else if(R.z>.02){float t0=(3.-p.z)/R.z;vec2 q=p.xy+R.xy*t0;if(abs(q.x)<4.&&q.y>0.&&q.y<3.6){float t=(9.-p.z)/R.z;vec2 h=p.xy+R.xy*t;float w=.03+r*t*.9;o=.5*smoothstep(4.+w,4.-w,abs(h.x))*smoothstep(-w,w,h.y)*smoothstep(3.6+w,3.6-w,h.y);}}
  return o;}
// ———— il disegno: tratti di penna e di evidenziatore attaccati alle superfici
float tratti(vec2 p,float f,float w,float s){float y=p.y*f+.10*sin(p.x*f*.35+s)+.07*sin(p.x*f*.9+s*2.3);float r=floor(y),a=h1(r+s*17.);float g=p.x*f*(.040+.03*a)+a*9.;float st=fract(g);float k=h1(floor(g)*3.1+r*7.7+s);
  float fine=smoothstep(0.,.03,st)*(1.-smoothstep(.80+.18*k,.86+.14*k,st));float d=abs(fract(y)-.5-(a-.5)*.42-.10*(st-.5)*(k-.5)*5.);float aa=max(fwidth(y),.02);return (1.-smoothstep(w-aa*.6,w+aa*.6,d))*fine;}
vec2 gira(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
float inchiostro(vec3 p,vec3 n,float s){vec3 a=abs(n);vec2 q=a.y>max(a.x,a.z)?p.xz:a.x>a.z?p.zy:p.xy;float px=1./max(length(fwidth(q)),1e-5);float l=log2(max(px/uPasso,.5)),l0=floor(l),m=smoothstep(.25,.75,fract(l));float f0=exp2(l0),f1=f0*2.;
  float o=0.,w1=.25*smoothstep(.70,.12,s),w2=.24*smoothstep(.40,.04,s);
  if(w1>.015){vec2 g=gira(q,.62);o=max(o,mix(tratti(g,f0,w1,1.),tratti(g,f1,w1,2.),m));}
  if(w2>.015){vec2 g=gira(q,.98);o=max(o,mix(tratti(g,f0,w2,3.),tratti(g,f1,w2,4.),m));}
  o=max(o,smoothstep(.055,.012,s)*.92);return o;}
const vec3 PENNA=vec3(.035,.032,.04);
vec3 disegna_(vec3 p,vec3 n,float luce,float chiaro){float s=1.-exp(-luce*2.6);s=clamp(s*1.12,0.,1.)*mix(.42,1.,chiaro);return mix(vec3(1.),PENNA,inchiostro(p,n,s)*.94);}
`;
export const VS=`attribute vec2 uv1;uniform vec4 uUV;varying vec2 vU,vL;varying vec3 vP,vN,vW;void main(){vU=uv*uUV.zw+uUV.xy;vL=uv1;vP=position;vN=normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
// normale fine dalla texture, senza tangenti
export const RILIEVO=`vec3 rilievo(vec3 n,vec3 p,vec2 u,vec2 m,float k){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(u),d=dFdy(u);vec3 e=cross(b,n),f=cross(n,a);vec3 T=e*c.x+f*d.x,B=e*c.y+f*d.y;float q=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));vec2 x=(m*2.-1.)*k;float z=sqrt(max(1.-dot(x,x),.05));return normalize(T*q*x.x+B*q*x.y+n*z);}`;
