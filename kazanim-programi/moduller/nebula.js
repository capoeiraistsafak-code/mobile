/* Kritik Kazanım Takip · MODÜL: Nebula arayüzü (mavi ve altın toz)
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz.
 * Çıkarılabilir: bu dosya silinirse program öteki arayüzlerle çalışır. Renkler ve yerleşim: moduller/nebula.css. Fizik Oyunları'ndaki Nebula'dan uyarlandı.
 *   TozAdam   : açılış. Bağdaş kurmuş toz adam; başının üstündeki Dünya'ya dokununca her şey içine çekilir.
 *   TozSayfa  : Dünya'dan çıkan tozlar çerçevelerin çevresini dolanır, dolanan kutu açılır.
 *   TozKum    : bölüm geçişi. Eski sayfanın çerçeveleri altın kuma dönüşür ve yeni sayfayı kurar.
 *   TozKaplama: çerçevelerin durağan toz dokusu; bir kez boyanır, işlemciye yük bindirmez.
 * Büyük dosyalar (vendor/three.min.js, vendor/nebula-veri.js) yalnız Nebula seçiliyken yüklenir. */
'use strict';

/** Ekran kartıyla çizilen sahneler. Çizim kitaplığı (three.js) yüklendikten sonra bir kez kurulur. */
function nebulaSahneleri(THREE) {
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),yum=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const rast=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};

/** Açılış sahnesi. ciz(t, TA, TH): t geçen süre, TA Dünya'ya dokunma anı, TH Dünya'nın dağıldığı an */
class TozAdam {
static YILDIZ=5200;
/** olcu: tutarlılık göstergesi. Yalnız adam, kitap ve saat vardır (Dünya, uçan toz ve yıldız yoktur), zemin saydamdır. */
constructor(ren,olcu=false){
const R=rast(7),G=()=>Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.2832*R()),VERI=window.NEBULA_VERI;
const sc=new T.Scene,cam=new T.PerspectiveCamera(33,1,.1,200),EN={value:1};let W=1,H=1;
const DUNYA=V(0,4.98,0),RD=.66,EL=[V(-2.15,1.42,.8),V(2.15,1.42,.8)];
/* nokta deposu: yer, yön, renk, boy+parlaklık+tür+evre, doğuş */
const K={p:[],n:[],c:[],s:[],o:[]},ALTIN=[1,.6,.13],KOR=[1,.38,.05],BEYAZ=[1,.82,.42],MAVI=[.3,.72,1];
const koy=(p,n,c,boy,par,tur,dog)=>{K.p.push(p.x,p.y,p.z);K.n.push(n.x,n.y,n.z);K.c.push(...c);K.s.push(boy,par,tur,R());K.o.push(dog)};
/* ---------- kitap ---------- */
const kit=new T.Matrix4().compose(V(EL[0].x-.06,EL[0].y+.17,EL[0].z+.06),new T.Quaternion().setFromEuler(new T.Euler(.44,.24,0,'YXZ')),V(1.02,1.02,1.02)),KW=.78,KD=.56,yuz=(x)=>.055+.29*Math.pow(Math.sin(Math.min(1,Math.abs(x)/KW)*Math.PI*.62+.0),.75)*(1-.42*Math.abs(x)/KW);
const kn=new T.Matrix3().getNormalMatrix(kit),kk=(x,y,z,c,b,p,d,n=V(0,1,0))=>koy(V(x,y,z).applyMatrix4(kit),n.clone().applyMatrix3(kn).normalize(),c,b,p,1,d);
for(const s of [-1,1]){for(let i=0;i<7000;i++){const x=s*R()**1.25*KW,z=(R()*2-1)*KD;kk(x,yuz(x),z,ALTIN,.8,.2+1.1*Math.exp(-Math.abs(x)*6),2.6+R()*.6)}
 for(let r=0;r<15;r++){const z=-KD*.8+r*KD*.112;let x=.12;while(x<KW*.88){const w=.03+R()*.075;for(let q=0;q<w*210;q++)kk(s*(x+R()*w),yuz(x)+.006,z+(R()-.5)*.013,BEYAZ,.72,1.15,3+R()*.5);x+=w+.022}}
 for(let q=0;q<9;q++)for(let i=0;i<420;i++){const x=s*R()*KW,f=q/9;kk(x*(1+.02*f),yuz(x)*(1-f),KD+.012*(q%2),q%3?KOR:ALTIN,.75,.8,2.6+R()*.5,V(0,0,1))}
 for(let q=0;q<9;q++)for(let i=0;i<260;i++)kk(s*(KW+.01*(q%2)),yuz(KW)*(1-q/9),(R()*2-1)*KD,KOR,.75,.8,2.6+R()*.5,V(s,0,0));
 for(let i=0;i<2600;i++){const k=R(),x=k<.4?s*(KW+.05):s*R()*(KW+.05),z=k<.4?(R()*2-1)*(KD+.05):(R()<.75?1:-1)*(KD+.05);kk(x,-.015+R()*.02,z,ALTIN,1,1.5,2.4+R()*.4)}}
for(let i=0;i<1700;i++)kk(G()*.012,.05+R()*.03,(R()*2-1)*KD,BEYAZ,1.4,2.6,2.8+R()*.5);
/* ---------- saat ---------- */
const SR=.6,saat=new T.Matrix4().compose(V(EL[1].x+.05,EL[1].y+.09+.36+SR,EL[1].z+.04),new T.Quaternion().setFromEuler(new T.Euler(-.05,-.24,0)),V(1,1,1)),sn=new T.Matrix3().getNormalMatrix(saat),ss=(x,y,z,c,b,p,d,n=V(0,0,1),tur=1)=>koy(V(x,y,z).applyMatrix4(saat),n.clone().applyMatrix3(sn).normalize(),c,b,p,tur,d);
for(let i=0;i<11000;i++){const a=R()*6.2832,b=R()*6.2832,r=SR+.055*Math.cos(b),y=Math.round(b/6.2832*14)/14*6.2832,rr=SR+.055*Math.cos(y);ss(Math.sin(a)*rr,Math.cos(a)*rr,.09*Math.sin(y),i%4?ALTIN:BEYAZ,.85,.62,2.6+a/6.28*.9+R()*.2,V(Math.sin(a)*Math.cos(y),Math.cos(a)*Math.cos(y),Math.sin(y)))}
for(const q of [.535,.485])for(let i=0;i<1100;i++){const a=R()*6.2832;ss(Math.sin(a)*q,Math.cos(a)*q,.03,ALTIN,.6,.6,3+R()*.4)}
for(let m=0;m<60;m++)for(let i=0;i<(m%5?16:34);i++){const a=m/60*6.2832,r=.488+R()*.045;ss(Math.sin(a)*r+G()*.0015*(m%5?1:2.5),Math.cos(a)*r,.032,BEYAZ,.72,1.2,3+R()*.4)}
{const RM=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'],c=document.createElement('canvas');c.width=160;c.height=100;const x=c.getContext('2d',{willReadFrequently:true});RM.forEach((t,h)=>{x.fillStyle='#000';x.fillRect(0,0,160,100);x.fillStyle='#fff';x.font='bold 74px "Liberation Serif",serif';x.textAlign='center';x.textBaseline='middle';x.save();x.translate(80,52);x.scale(t.length>3?.72:.9,1);x.fillText(t,0,0);x.restore();const d=x.getImageData(0,0,160,100).data,L=[];for(let j=0;j<100;j++)for(let i=0;i<160;i++)if(d[(j*160+i)*4]>120)L.push([i,j]);const a=h/12*6.2832,M=Math.min(620,L.length*.35);for(let i=0;i<M;i++){const [u,v]=L[R()*L.length|0],px=(u-80+R())/74*.125,py=-(v-52+R())/74*.125+.4;ss(px*Math.cos(a)+py*Math.sin(a),-px*Math.sin(a)+py*Math.cos(a),.036,BEYAZ,.62,.8,3.1+h*.05+R()*.2)}})}
for(let i=0;i<9000;i++){const r=Math.pow(R(),.7)*.47,k=i%2,a=k*Math.PI+r*9+G()*.42;ss(r,a,.012,r<.07?ALTIN:R()<.14?MAVI:[1,.3,.07],.8,.3*(1.1-r),3+R()*.8,V(0,0,1),4)}/* dönen gökada kadranı */
const ibre=(L,w,tur)=>{for(let i=0;i<1500;i++){let y=R()*L*1.12-L*.12,h=w*(1-Math.max(0,y)/L*.75),x=(R()*2-1)*h;if(R()<.3){const a=R()*6.28,r=w*2.6;x=Math.cos(a)*r;y=L*.62+Math.sin(a)*r}ss(x,y,.06,BEYAZ,.62,.85,3.6+R()*.4,V(0,0,1),tur)}};ibre(.27,.013,5);ibre(.42,.009,6);
for(let i=0;i<900;i++){const a=R()*6.28,r=R()<.5?.055:R()*.05;ss(Math.cos(a)*r,Math.sin(a)*r,.065,BEYAZ,.6,.7,3.3+R()*.3)}
/* topuzlu ayaklar ve orta kaide */
const don=(cx,cz,y0,y1,eg,prof,N)=>{for(let i=0;i<N;i++){const f=R(),a=R()*6.2832,r=prof(f)*(1+.05*Math.cos(a*9)),y=y0+(y1-y0)*f;ss(cx+eg*(1-f)+Math.cos(a)*r,y,cz+Math.sin(a)*r,i%5?ALTIN:BEYAZ,.75,.7,2.4+f*.4+R()*.3,V(Math.cos(a),.2,Math.sin(a)))}};
const ayak=f=>.018+.055*Math.max(0,Math.sin(f*Math.PI*3))**.8*(1-.25*f)+(f>.85?.03:0),yb=-SR-.36;for(const s of [-1,1])don(s*.27,.02,yb,-SR*.86,s*.1,ayak,1900);don(0,-.02,yb,-SR-.02,0,f=>f<.12?.17:f<.2?.14:.06+.05*Math.pow(Math.abs(f-.55)*2,2),3200);
/* ---------- dünya ---------- */
if(!olcu){const c=document.createElement('canvas');c.width=1440;c.height=720;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';/* 180. boylamı geçen kıyılar açılır, haritanın iki yanına da çizilir */for(const p of NEBULA_VERI.kara)for(const o of [-360,0,360]){x.beginPath();for(const r of p){let e=0;r.forEach(([a,b],i)=>{if(i&&b>-89){const f=a-r[i-1][0];if(f>180)e-=360;if(f<-180)e+=360}const X=(a+e+o+180)*4,Y=(90-b)*4;i?x.lineTo(X,Y):x.moveTo(X,Y)})}x.fill('evenodd')}const d=x.getImageData(0,0,1440,720).data,L=(i,j)=>d[(((j+720)%720)*1440+(i+1440)%1440)*4+3]>128;
 for(let i=0;i<52000;i++){const y=1-2*(i+.5)/52000,a=i*2.3999632,lon=((a%6.2832)/6.2832)*1440|0,lat=Math.acos(y)/Math.PI*720|0,k=L(lon,lat),kiyi=k&&(!L(lon+7,lat)||!L(lon-7,lat)||!L(lon,Math.min(719,lat+7))||!L(lon,Math.max(0,lat-7)));if(!k&&R()<.45)continue;const r=Math.sqrt(1-y*y),t=lon/1440*6.2832-Math.PI,n=V(Math.sin(t)*r,y,Math.cos(t)*r);koy(n.clone().multiplyScalar(k?1.012:1),n,kiyi?BEYAZ:k?ALTIN:MAVI,k?.95:.7,kiyi?1.9:k?1.15:.33,2,8.2+R()*3.6)}}
/* ---------- tozlar (yer ekran kartında hesaplanır) ---------- */
if(!olcu)for(const el of [0,1])for(let i=0;i<44000;i++){const kol=R()<.72?R()*5|0:5,m=kol===5;koy(V(kol,R(),R()*6.2832),V(Math.abs(G())*(R()<.1?3.6:1),el,R()),m?MAVI:R()<.12?BEYAZ:R()<.35?KOR:ALTIN,R()<.02?2.6:.6+R()*.8,R()<.02?3:m?.85:1,3,el?4.4:4.0)}
/* ---------- yıldızlar + çevrede çok sönük altın halka ---------- */
if(!olcu)for(let i=0;i<5200;i++){const v=V(G(),G(),G()).normalize().multiplyScalar(38);if(v.z>0)v.z*=-1;const r=R();koy(v,V(0,0,1),r<.2?MAVI:r<.45?ALTIN:[.8,.85,1],.7+Math.pow(R(),9)*3,.25+Math.pow(R(),5)*1.6,7,-9)}

/* tek tampon: önce yıldızlar, sonra karışık sırada bütün tozlar (yavaş cihazda sondan kısılır, şekil bozulmaz) */
const nA=K.o.length,nY=olcu?0:TozAdam.YILDIZ,nB=VERI.n,N=nA+nB,geo=new T.BufferGeometry;{const D=new DataView(VERI.nokta),RK=[KOR,ALTIN,BEYAZ],p=new Float32Array(N*3),y=new Float32Array(N*3),r=new Uint8Array(N*4),s=new Float32Array(N*4),o=new Float32Array(N);
 const sira=new Uint32Array(N-nY);for(let i=0;i<sira.length;i++)sira[i]=i;for(let i=sira.length-1;i>0;i--){const j=R()*(i+1)|0,q=sira[i];sira[i]=sira[j];sira[j]=q}
 for(let i=0;i<N;i++){const k=i<nY?nA-nY+i:sira[i-nY];if(k<nA){for(let q=0;q<3;q++){p[i*3+q]=K.p[k*3+q];y[i*3+q]=K.n[k*3+q];r[i*4+q]=K.c[k*3+q]*255}for(let q=0;q<4;q++)s[i*4+q]=K.s[k*4+q];o[i]=K.o[k]}
  else{const b=(k-nA)*13,f=D.getUint8(b+9),c=RK[f&3];for(let q=0;q<3;q++){p[i*3+q]=D.getInt16(b+q*2,true)/8000;y[i*3+q]=D.getInt8(b+6+q)/127;r[i*4+q]=c[q]*255}s[i*4]=D.getUint8(b+10)/255*3.2;s[i*4+1]=D.getUint8(b+11)/255*2.4;s[i*4+2]=f>>2;s[i*4+3]=R();o[i]=D.getUint8(b+12)/255*4.5}}
 for(const [k,a,n,b] of [['position',p,3],['yon',y,3],['renk',r,4,true],['oz',s,4],['dogus',o,1]])geo.setAttribute(k,new T.BufferAttribute(a,n,!!b))}
const U={t:{value:0},px:{value:1},D:{value:new T.Vector4(DUNYA.x,DUNYA.y,DUNYA.z,RD)},E0:{value:V(0,.09,0).applyMatrix4(kit)},E1:{value:V(0,SR+.04,0).applyMatrix4(saat)},sm:{value:saat},smi:{value:saat.clone().invert()},kam:{value:cam.position},dolu:{value:0},dag:{value:0},pat:{value:0},kes:{value:1e3}};
const mat=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,vertexShader:`
attribute vec3 yon,renk;attribute vec4 oz;attribute float dogus;uniform float t,px,dolu,dag,pat,kes;uniform vec4 D;uniform vec3 E0,E1,kam;uniform mat4 sm;varying vec3 vc;varying float vb;
mat2 dn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 egri(float u,float el,float kol){vec3 b=el<.5?E0:E1;float s=el<.5?-1.:1.,f=kol*1.2566+el*2.;
 float w=smoothstep(.0,.12,u);vec3 p=b;p.y+=u*4.1;float yk=smoothstep(.2,.72,u);
 p.x=mix(b.x+s*.16*sin(u*3.),s*1.35,yk);p.z=mix(b.z,.55,yk);
 float A=w*(.52-.22*u);p.x+=A*sin(u*11.+f*.35+t*.55)*(kol>4.5?.75:1.);p.z+=A*.8*cos(u*10.+f+t*.45);
 float ay=w*(1.-.55*smoothstep(.45,.75,u));p.x+=ay*.27*sin(f+u*9.+t*.3);p.z+=ay*.27*cos(f+u*9.+t*.3);p.y+=ay*.12*cos(f*2.+u*6.);
 float k=clamp((u-.6)/.4,0.,1.),a=k*7.4+(s>0.?0.:3.14159),r=D.w*mix(2.35,1.03,k);vec3 o=D.xyz+vec3(cos(a)*r*1.,sin(a*1.)*r*.34+(.5-k)*.5*r+.13*sin(f+a*.5),-sin(a)*r*(s));
 return mix(p,o,smoothstep(.55,.76,u));}
void main(){float tur=oz.z,ev=oz.w,par=oz.y,boy=oz.x;vec3 p=position,n=yon,c=renk;float g=smoothstep(dogus,dogus+1.7,t),dg=clamp((dag-ev*.45)/.55,0.,1.);dg*=dg;
 if(tur<.5||tur<1.5||(tur>3.5&&tur<6.5)){
  if(tur>3.5){vec3 q=position; }
  vec3 q=p;float sac=1.-g;if(sac>0.){float a=ev*40.+position.y*2.;vec3 u=vec3(sin(a)*(2.+4.*ev),cos(a*1.7)*2.2,cos(a)*(1.5+3.*ev));q.xz=dn(sac*sac*2.2)*q.xz;q+=u*sac*sac;}
  if(tur<.5){q+=n*.006*sin(t*1.6+ev*60.);}p=q;}
 vec3 v0;
 if(tur>1.5&&tur<2.5){float a=t*.16-2.6;/* batıdan doğuya döner */p=vec3(p.x*cos(a)+p.z*sin(a),p.y,-p.x*sin(a)+p.z*cos(a));float e=-.409;p.xy=vec2(p.x*cos(e)-p.y*sin(e),p.x*sin(e)+p.y*cos(e));n=normalize(p);p=D.xyz+p*D.w;}
 float parl=1.;
 if(tur>2.5&&tur<3.5){float kol=position.x,el=yon.y;float hiz=.135+.02*yon.z;float yas=t-dogus;float u=fract(position.y+yas*hiz);float dogan=yas*hiz;/* ilk tozlar elden başlayıp ilerler */
   float on=min(1.,dogan*1.25);parl=yas<0.?0.:smoothstep(on,on-.05,u);if(dogan<1.&&u>on)parl=0.;
   vec3 q=egri(u,el,kol);vec3 q2=egri(u+.01,el,kol);vec3 tg=normalize(q2-q),b=normalize(cross(tg,vec3(.13,.2,1.))),nn=cross(b,tg);
   float en=(.008+.048*smoothstep(0.,.35,u))*(1.-.45*smoothstep(.75,1.,u))*yon.x*(kol>4.5?1.3:1.);float a=position.z+u*9.+t*.4;
   p=q+b*cos(a)*en*1.5+nn*sin(a)*en*.55;p+=.03*vec3(sin(t*1.1+ev*50.),cos(t*.9+ev*70.),sin(t+ev*30.))*u;
   parl*=smoothstep(0.,.02,u)*(1.-smoothstep(.93,1.,u))*(.34+.45*exp(-u*18.))*(1.-.45*smoothstep(.7,.8,u));boy*=mix(1.25,.85,u);}
 if(dg>0.&&(tur<1.5||(tur>2.5&&tur<6.5))){vec3 r=p-D.xyz;r.xz=dn(dg*4.6*(.7+.6*ev))*r.xz;r+=vec3(sin(ev*50.),cos(ev*70.),sin(ev*90.))*.5*sin(dg*3.1416);p=D.xyz+r*(1.-dg);}
 if(tur>1.5&&tur<2.5){p=D.xyz+(p-D.xyz)*(1.+pat*(3.+9.*ev));}
 /* tutarlılık göstergesi: kes yüksekliğinin üstündeki tozlar birleşmez, yükseldikçe daha çok dağılır */
 float sc=smoothstep(kes-.1,kes+.3,p.y+.12*sin(ev*77.));if(sc>0.){float h=clamp((p.y-kes)/4.,0.,1.),a=ev*91.+position.x*7.,b=fract(ev*37.7)*6.2832,m=sc*(.16+.62*h+.5*fract(ev*13.3)*sc);
  p+=m*vec3(cos(a)*cos(b),.55*sin(b)+.35,sin(a)*cos(b))+sc*.13*vec3(sin(t*.7+a),sin(t*.5+b*3.),cos(t*.6+a));}
 vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;vec3 bak=normalize(kam-p);float d=dot(n,bak);
 if(tur<.5){float kenar=pow(1.-clamp(d,0.,1.),2.6);
   vec3 i0=E0-p,i1=E1-vec3(0,.5,0)-p,i2=D.xyz-p;float is=1.5*max(0.,dot(n,normalize(i0)))/(.5+dot(i0,i0))+1.2*max(0.,dot(n,normalize(i1)))/(.5+dot(i1,i1))+dolu*2.2*max(0.,dot(n,normalize(i2)))/(1.+dot(i2,i2));
   float yan=max(0.,dot(n,normalize(vec3(-.55,.62,.5))));parl=mix(1.,.05+1.5*kenar+is*.95+.5*yan*yan*yan,g);if(d<-.05)parl*=1.-g;c=mix(c,vec3(1.,.72,.28),clamp(kenar+is*.4,0.,1.)*.7);}
 else if(tur<1.5||(tur>3.5&&tur<6.5)){parl=mix(.6,.55+.45*abs(d),g);if(d<-.1)parl*=.15;}
 else if(tur<2.5){parl=g*(.45+1.*pow(1.-clamp(d,0.,1.),1.5)+.35*max(d,0.));if(d<0.)parl=0.;float ilk=exp(-pow((t-dogus-.6)*2.2,2.));parl+=ilk*1.6*step(0.,d);}
 if(tur>7.5)parl=g*.55;if(tur>6.5&&tur<7.5)parl=smoothstep(-.4,1.2,t);
 parl*=.72+.45*sin(t*(1.5+4.*ev)+ev*90.);
 if(tur<1.5||(tur>3.5&&tur<6.5))parl*=smoothstep(-.2,1.4,t-ev*.6);
 if(tur>1.5&&tur<2.5)parl=(parl+dag*dag*1.1)*(1.-pat)*(1.-pat);else if(tur<6.5)parl*=(1.-smoothstep(.75,1.,dg))*(1.+.5*sin(dg*3.1416));if(pat>.0&&tur<6.5&&!(tur>1.5&&tur<2.5))parl=0.;vc=c;vb=par*mix(parl,.16+.3*fract(ev*53.),sc);gl_PointSize=max(1.2,boy*px*(tur>6.5&&tur<7.5?2.6:29./-mv.z*1.0));if(vb<.004)gl_Position=vec4(9.);}`,
fragmentShader:`varying vec3 vc;varying float vb;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*3.6)*(1.-smoothstep(.8,1.,r));float o=exp(-r*r*14.);gl_FragColor=vec4((vc*a+vec3(1.,.85,.5)*o*.3)*vb*.85,1.);}`});
/* kadran gökadası ve ibreler: yer kutupsal/düzlem değerinden hesaplanır */
mat.vertexShader=mat.vertexShader.replace('if(tur>3.5){vec3 q=position; }',`if(tur>3.5){vec4 h=smi*vec4(p,1.);if(tur<4.5){float r=h.x,a=h.y-t*.35*(1.4-r);h.xy=vec2(sin(a),cos(a))*r;}else{float a=tur<5.5?(t*.55+1.0)/12.+5.2:t*.55+1.0;h.xy=vec2(h.x*cos(a)+h.y*sin(a),-h.x*sin(a)+h.y*cos(a));}p=(sm*h).xyz;}`).replace('uniform mat4 sm;','uniform mat4 sm,smi;');
const nk=new T.Points(geo,mat);nk.frustumCulled=false;nk.renderOrder=5;sc.add(nk);
/* arkayı kapatan karanlık gövdeler: beden, kitap, kadran, dünya */
const BED=(()=>{const D=new DataView(VERI.kose),n=D.byteLength/9,p=new Float32Array(n*3),y=new Float32Array(n*3),g=new T.BufferGeometry;for(let i=0;i<n;i++)for(let q=0;q<3;q++){p[i*3+q]=D.getInt16(i*9+q*2,true)/8000;y[i*3+q]=D.getInt8(i*9+6+q)/127}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(y,3));g.setIndex(new T.BufferAttribute(VERI.ucgen,1));return g})();
const kesik=new T.Plane(V(0,-1,0),1e3),kar=(g,m)=>{const x=new T.Mesh(g,new T.MeshBasicMaterial({clippingPlanes:olcu?[kesik]:null,color:0x050302,transparent:true,opacity:0,side:T.DoubleSide}));if(m){x.matrixAutoUpdate=false;x.matrix.copy(m)}x.renderOrder=1;sc.add(x);return x};
const gB=kar(BED),gS=kar(new T.CylinderGeometry(SR,SR,.06,48).rotateX(Math.PI/2).translate(0,0,-.03),saat),gD=kar(new T.SphereGeometry(RD*.985,48,32).translate(DUNYA.x,DUNYA.y,DUNYA.z));
const kg=new T.PlaneGeometry(KW*2,KD*2,40,1).rotateX(-Math.PI/2);for(let i=0;i<kg.attributes.position.count;i++)kg.attributes.position.setY(i,yuz(kg.attributes.position.getX(i))-.012);const gK=kar(kg,kit);
gB.material=new T.ShaderMaterial({uniforms:{o:{value:0},kam:U.kam,kes:U.kes},transparent:true,vertexShader:'varying vec3 n,w;void main(){n=normal;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'uniform float o,kes;uniform vec3 kam;varying vec3 n,w;void main(){if(w.y>kes)discard;float k=pow(1.-clamp(dot(normalize(n),normalize(kam-w)),0.,1.),3.);gl_FragColor=vec4(vec3(.016,.007,.002)+vec3(.6,.24,.045)*k*.42,o);}'});
/* ---------- alındaki göz: dik açılır, mavi tozdan; kapağı sarı tozdan; yalnız göz bebeği boştur ---------- */
const GOZ={c:V(0,3.48,.43),g:.095,y:.095},gu={t:U.t,px:U.px,ac:{value:0},bak:{value:new T.Vector2},par:{value:1},ol:{value:1}},goz=(()=>{const g=new T.Group,ALM='float yari(float y){return .68*max(0.,1.-pow(abs(y),1.75));}',EGR='vec3 yer(vec2 p){return vec3(p.x*'+GOZ.g+',p.y*'+GOZ.y+',-.05*p.x*p.x-.022*p.y*p.y-(p.y>0.?.02*p.y:0.));}',ort={uniforms:gu,transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor};
 /* koyu zemin: alnın tozunu gözün içinde kapatır */
 const a=new T.Mesh(new T.PlaneGeometry(2.6,2.6,10,10),new T.ShaderMaterial({...ort,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:EGR+'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(yer(v),1.);}',fragmentShader:ALM+'varying vec2 v;uniform float ac,par;void main(){float d=abs(v.x)-yari(v.y)*ac;gl_FragColor=vec4(vec3(.001,.003,.009),par*max(smoothstep(.03,-.02,d)*step(abs(v.y),1.),.55*exp(-max(d,0.)*13.)*smoothstep(1.2,.95,abs(v.y))));}'}));
 /* A: x yarıçap ya da kapak boyunca yer, y açı ya da kıvrım, z tür (0 göz, 1 kapak), w evre · B: boy, parlaklık, lif */
 const A=[],B=[];/* iris: göz bebeğinden dışa uzanan, hafif dalgalı lifler; bazı liflerin arası koyu kalır */const LF=[...Array(46)].map((_,i)=>[(i+(R()-.5)*.7)/46*6.2832,.25+.75*R(),R()*6.28,R()]);for(let i=0;i<13000;i++){const l=LF[R()*46|0],r=Math.pow(R(),.75),ara=R()<.2,a=ara?R()*6.2832:l[0]+.05*Math.sin(r*7+l[2])+G()*.018*(1+r);A.push(r,a,0,R());B.push(.24+R()*.2+(R()<.02?.25:0),(ara?.28:l[1])*(.8+.5*R()),l[3])}
 for(let i=0;i<1500;i++){const k=R(),s=R()<.5?-1:1,y=(R()*2-1)*1.0;A.push(y,s*(.012+R()*.30),1,R());B.push(.42+R()*.16+(R()<.02?.5:0),.55+.3*k,0)}
 const q=new T.BufferGeometry;q.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(A.length/4*3),3));q.setAttribute('a',new T.Float32BufferAttribute(A,4));q.setAttribute('b',new T.Float32BufferAttribute(B,3));
 const n=new T.Points(q,new T.ShaderMaterial({...ort,blendDst:T.OneFactor,vertexShader:ALM+EGR+`attribute vec4 a;attribute vec3 b;uniform float t,px,ac,par,ol;uniform vec2 bak;varying vec3 vc;varying float vb;void main(){vec2 p;float g=b.y,ev=a.w;
  if(a.z<.5){float gb=.215+.014*sin(t*1.3)+.008*sin(t*3.1);float r=mix(gb,.69+.012*sin(a.y*23.),a.x);vec2 c=bak*vec2(.15,.27);p=c+vec2(cos(a.y),sin(a.y))*r*vec2(1.-.22*abs(bak.x),1.-.16*abs(bak.y));float d=abs(p.x)-yari(p.y)*ac;if(abs(p.y)>1.||d>-.004)g=0.;g*=mix(.3,1.,step(.5,fract(ev*7.3)))*(.75+.25*smoothstep(0.,-.12,d))*(1.-.45*smoothstep(.8,1.,a.x))*1.05*(1.+.5*exp(-a.x*5.));vc=mix(vec3(.10,.42,1.),vec3(.46,.80,1.),clamp(b.z*.75+.25*exp(-a.x*6.),0.,1.));}
  else{float y=a.x,w=yari(y)*ac,o=abs(a.y);p=vec2(sign(a.y)*(w+o*(.35+.65*(1.-y*y))),y*(1.+o*.55));g*=mix(.25,1.,step(.6,fract(ev*7.3)))*.8;vc=ev<.5?vec3(1.,.55,.12):ev<.9?vec3(1.,.66,.22):vec3(1.,.84,.5);}
  p+=.006*vec2(sin(t*1.5+ev*60.),cos(t*1.2+ev*80.));vb=g*par*(.72+.4*sin(t*(1.5+3.*ev)+ev*90.));vec4 m=modelViewMatrix*vec4(yer(p),1.);gl_Position=projectionMatrix*m;float bo=b.x*px*29./-m.z*ol,eb=max(1.15,bo);vb*=(bo/eb)*(bo/eb);gl_PointSize=eb;if(vb<.004)gl_Position=vec4(9.);}`,fragmentShader:'varying vec3 vc;varying float vb;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4((vc*exp(-r*r*3.2)*(1.-smoothstep(.8,1.,r))+vec3(.8,.9,1.)*exp(-r*r*14.)*.05)*vb*.40,1.);}'}));
 a.frustumCulled=n.frustumCulled=false;a.renderOrder=7;n.renderOrder=8;g.add(a,n);g.position.copy(GOZ.c);sc.add(g);return g})();
/* bakış: kısa sıçramalar ve durmalar; kitaba, saate, Dünya'ya, karşıya */
const BAKIS=[[0,0],[-.85,-.35],[-.8,-.45],[.1,.05],[.85,-.2],[.75,-.3],[0,.95],[.15,.8],[0,0],[-.6,.3],[.65,.35],[0,-.4]];
const gozKare=(t,dg)=>{const b=1.15,i=Math.floor(t/b),f=Math.min(1,(t/b-i)*b/.16),e=f*f*(3-2*f),A=BAKIS[(i+11)%12],B=BAKIS[i%12];gu.bak.value.set(A[0]+(B[0]-A[0])*e+.025*Math.sin(t*2.3),A[1]+(B[1]-A[1])*e+.025*Math.cos(t*1.9));const kp=(t+1.1)%3.7,kir=Math.exp(-(((kp-.12)/.075)**2));gu.ac.value=yum(3.3,4.3,t)*(1-.97*kir);gu.par.value=yum(2.9,3.7,t)*(1-yum(.75,1,dg));goz.visible=gu.par.value>.003&&U.kes.value>GOZ.c.y+.12;goz.position.lerpVectors(GOZ.c,DUNYA,dg*dg);gu.ol.value=Math.max(.02,1-dg*dg);goz.scale.setScalar(gu.ol.value);goz.rotation.z=dg*dg*5};
/* arka plan bulutsusu + parlama */
const tam=(fs,u)=>{const s=new T.Scene,m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+fs}));m.frustumCulled=false;s.add(m);return s},ok=new T.Camera;
const NO=`float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const arka=tam(NO+`uniform float t,en;void main(){vec2 p=(v-.5)*vec2(en,1.);float a=1.*fb(p*2.4+vec2(t*.01,3.)),b=fb(p*3.2+a*1.6+9.);vec3 c=vec3(.0025,.004,.011)+vec3(.012,.05,.13)*.6*pow(b,2.2)*smoothstep(.1,.95,length(p*vec2(.75,1.)))*1.5+vec3(.11,.045,.012)*pow(a,3.)*exp(-dot(p,p)*3.)*1.6;gl_FragColor=vec4(c*.42*smoothstep(-.4,1.5,t),1.);}`,{t:U.t,en:EN});

const tur=ren.extensions.has('EXT_color_buffer_float')||ren.extensions.has('EXT_color_buffer_half_float')?T.HalfFloatType:T.UnsignedByteType,rt=(w,h,d)=>new T.WebGLRenderTarget(Math.max(1,w),Math.max(1,h),{type:tur,depthBuffer:!!d});let A0=null,sev=[];
const bu={s:{value:null},d:{value:new T.Vector2},e:{value:0}},bul=tam('uniform sampler2D s;uniform vec2 d;uniform float e;void main(){vec3 c=vec3(0);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);vec3 q=texture2D(s,v+d*float(i)).rgb;c+=max(q-e,0.)*g;w+=g;}gl_FragColor=vec4(c/w,1.);}',bu);
const su={a:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},t:U.t},son=tam(NO+'uniform sampler2D a,b0,b1,b2,b3;uniform float t;void main(){vec3 c=texture2D(a,v).rgb+texture2D(b0,v).rgb*.32+texture2D(b1,v).rgb*.3+texture2D(b2,v).rgb*.26+texture2D(b3,v).rgb*.26;c*=1.-.45*dot(v-.5,v-.5)*2.;float en=max(c.r,max(c.g,c.b))+1e-5;float yy=1.-exp(-en*1.25);c=mix(c/en*yy,vec3(1.,.97,.86)*yy,.6*smoothstep(1.1,4.,en));c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(v*900.+t)-.5)/200.;gl_FragColor=vec4(c,'+(olcu?'clamp(max(c.r,max(c.g,c.b))*1.15,0.,1.)':'1.')+');}',su);

const isle=(hd)=>{let kay=A0.texture;for(const [a,b] of sev){bu.s.value=kay;bu.e.value=kay===A0.texture?.05:0;bu.d.value.set(1/a.width,0);ren.setRenderTarget(b);ren.render(bul,ok);bu.e.value=0;bu.s.value=b.texture;bu.d.value.set(0,1/a.height);ren.setRenderTarget(a);ren.render(bul,ok);kay=a.texture}ren.setRenderTarget(hd);ren.render(son,ok)};
const hedefSil=()=>{if(A0)A0.dispose();for(const s of sev){s[0].dispose();s[1].dispose()}};
this.dunya=()=>{const q=DUNYA.clone().project(cam);return {x:(q.x+1)/2,y:(1-q.y)/2,r:RD/(cam.position.distanceTo(DUNYA)*2*Math.tan(33*Math.PI/360))}};
this.boy=(w,h)=>{W=w;H=h;EN.value=w/h;cam.aspect=w/h;cam.updateProjectionMatrix();U.px.value=h/900*Math.min(1,Math.max(.55,(w/h)/1.2));hedefSil();A0=rt(w,h,1);sev=[2,4,8,16].map(k=>[rt(w/k|0,h/k|0),rt(w/k|0,h/k|0),k]);su.a.value=A0.texture;for(let i=0;i<4;i++)su['b'+i].value=sev[i][0].texture};
/** oran: çizilecek toz oranı (yavaş cihazda azalır) */
this.ciz=(t,TA,TH,oran)=>{U.t.value=t;const k=yum(1.6,3.2,t);gB.material.uniforms.o.value=k;gB.visible=k>.01;gB.material.depthWrite=k>.5;for(const [g,a] of [[gK,4],[gS,4.1]]){const o=yum(a-.6,a+.5,t);g.material.opacity=o*.93;g.visible=o>.01;g.material.depthWrite=o>.6}const dg=yum(TA,TA+.7,t);U.dag.value=Math.max(0,Math.min(1,(t-TA-.1)/(TH-TA-.15)))*1.001;U.pat.value=yum(TH,TH+1.1,t);gozKare(t,U.dag.value);gB.material.uniforms.o.value*=1-dg;gB.visible=gB.visible&&dg<.99;for(const g of [gK,gS]){g.material.opacity*=1-dg;g.visible=g.visible&&dg<.99}{const o=yum(8,10.5,t)*(1-yum(TH-.05,TH+.1,t));gD.material.opacity=o;gD.visible=o>.01}U.dolu.value=yum(6,10,t);
 const z=yum(0,9,t),y=yum(9,16,t),aci=-.3*(1-z)+.2*Math.sin((t-9)*.22)*y;const uz=Math.max(12.2,12.6/(W/H))-1.9*(1-yum(0,6,t)),yk=yum(2.8,4.7,t)*(1-yum(5.4,8,t)),uy=uz*(1-.52*yk);cam.position.set(Math.sin(aci)*uy,2.75+.35*Math.sin(t*.2)+.35*yk,Math.cos(aci)*uy);cam.lookAt(0,2.72-.25*(1-z)+.5*yk,0);cam.updateMatrixWorld();
 geo.setDrawRange(0,t>TH+1.2?nY:nY+Math.round((N-nY)*oran));ren.setRenderTarget(A0);ren.setClearColor(0,1);ren.clear();ren.render(arka,ok);ren.clearDepth();ren.render(sc,cam);isle(null)};
/** Gösterge karesi. can: 0–1 arası tutarlılık; adam ayağından (0) başının tepesine (1) kadar bu oranda birleşiktir. Dönen: ölçeğin ekrandaki yerleri (0–1) */
let yA=1e9,yU=-1e9;{const p=geo.attributes.position,s=geo.attributes.oz;for(let i=0;i<N;i++)if((s.getZ(i)<1.5||s.getZ(i)>7.5)&&Math.abs(p.getX(i))<.6){/* ayaktan başın tepesine */const y=p.getY(i);if(y<yA)yA=y;if(y>yU)yU=y}}
this.olcuCiz=(t,can,oran)=>{const boy=yU-yA,k=yA+can*boy,kes=can>=.995?1e3:yA-.35+can*(boy+.4);U.t.value=t+14;U.kes.value=kes;kesik.constant=kes;gozKare(t+14,0);
 gB.material.uniforms.o.value=1;gB.material.depthWrite=true;for(const g of [gK,gS]){g.material.opacity=.93;g.material.depthWrite=true}gD.visible=false;
 const uz=Math.max((boy+.8)/.5924,6.5/(.5924*W/H)),aci=.16*Math.sin(t*.35),orta=(yA+yU)/2+.1;cam.position.set(Math.sin(aci)*uz,orta+.35,Math.cos(aci)*uz);cam.lookAt(0,orta,0);cam.updateMatrixWorld();
 geo.setDrawRange(0,Math.round(N*oran));ren.setRenderTarget(A0);ren.setClearColor(0,1);ren.clear();ren.render(sc,cam);isle(null);const yer=y=>(1-V(0,y,0).project(cam).y)/2;return {ust:yer(yU),alt:yer(yA),simdi:yer(k)}};
this.birak=()=>{hedefSil();for(const s of [sc,arka,bul,son])s.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()})};
}}

/** Dağılan tozlar. L: [x, y, en, boy, köşe] (ekran noktası) · mx, my: tozun çıktığı yer · s: tozun boy ölçeği */
class TozSayfa {
static UC=.5;static DOL=.8;
constructor(L,W,H,mx,my,olcek,px,N){const R=rast(11+L.length),G=()=>Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.2832*R()),UC=TozSayfa.UC,DOL=TozSayfa.DOL,yol=Math.hypot(W,H)*.52;
const ekle={transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,side:T.DoubleSide},delik={...ekle,blendSrc:T.ZeroFactor,blendDst:T.OneMinusSrcAlphaFactor};
for(const k of L)k.g=.05+.6*Math.min(1,Math.hypot(k[0]+k[2]/2-mx,k[1]+k[3]/2-my)/yol);
const u=this.u={s:{value:0},m:{value:new T.Vector2(mx,my)},B:{value:new T.Vector2(W,H)},px:{value:px},ol:{value:olcek},yol:{value:yol},p:{value:0}},CLIP='vec4 kl(vec2 p){return vec4(p.x/B.x*2.-1.,1.-p.y/B.y*2.,0.,1.);}';
const CEV=`vec3 cvr(vec4 k,float r,float s,out vec2 n){float a=k.z-2.*r,b=k.w-2.*r,c=1.5708*r,u=s*(2.*(a+b)+4.*c);vec2 q;float f;
 if(u<a){n=vec2(0.,-1.);return vec3(k.x+r+u,k.y,0.);}u-=a;if(u<c){f=u/r;n=vec2(sin(f),-cos(f));return vec3(k.x+k.z-r+n.x*r,k.y+r+n.y*r,0.);}u-=c;
 if(u<b){n=vec2(1.,0.);return vec3(k.x+k.z,k.y+r+u,0.);}u-=b;if(u<c){f=u/r;n=vec2(cos(f),sin(f));return vec3(k.x+k.z-r+n.x*r,k.y+k.w-r+n.y*r,0.);}u-=c;
 if(u<a){n=vec2(0.,1.);return vec3(k.x+k.z-r-u,k.y+k.w,0.);}u-=a;if(u<c){f=u/r;n=vec2(-sin(f),cos(f));return vec3(k.x+r+n.x*r,k.y+k.w-r+n.y*r,0.);}u-=c;
 if(u<b){n=vec2(-1.,0.);return vec3(k.x,k.y+k.w-r-u,0.);}u-=b;f=u/r;n=vec2(-cos(f),-sin(f));return vec3(k.x+r+n.x*r,k.y+r+n.y*r,0.);}`;

this.sah=new T.Scene;const kat=(g,m,o)=>{const x=new g.C(g.g,m);x.frustumCulled=false;x.renderOrder=o;this.sah.add(x);return x},tamE={C:T.Mesh,g:new T.PlaneGeometry(2,2)},TV='varying vec2 v;uniform vec2 B;void main(){v=vec2(uv.x,1.-uv.y)*B;gl_Position=vec4(position.xy,0.,1.);}';
/* ortadan dışa açılan sayfa (çerçevesi olmayan yazılar) ve tek tek açılan çerçeveler */
kat(tamE,new T.ShaderMaterial({...delik,uniforms:u,vertexShader:TV,fragmentShader:'varying vec2 v;uniform float s,yol;uniform vec2 m;void main(){float r=max(0.,s-.55)*yol*1.15;gl_FragColor=vec4(0.,0.,0.,s>.55?1.-smoothstep(r-yol*.3,r,distance(v,m)):0.);}'}),1);
if(L.length){const P=[],Q=[],I=[];for(const k of L){const n=P.length/3,o=4*olcek;for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(k[0]+k[2]/2+i*(k[2]/2+o),k[1]+k[3]/2+j*(k[3]/2+o),k.g);Q.push(i*(k[2]/2+o),j*(k[3]/2+o),k[2]/2,k[3]/2,k[4],o)}I.push(n,n+1,n+2,n,n+2,n+3)}const g=new T.BufferGeometry,b=new T.InterleavedBuffer(new Float32Array(Q),6);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('q',new T.InterleavedBufferAttribute(b,4,0));g.setAttribute('w',new T.InterleavedBufferAttribute(b,2,4));g.setIndex(I);
kat({C:T.Mesh,g},new T.ShaderMaterial({...delik,uniforms:u,vertexShader:'attribute vec4 q;attribute vec2 w;uniform float s;uniform vec2 B;varying vec4 vq;varying vec2 vw;varying float a;'+CLIP+'void main(){vq=q;vw=w;a=smoothstep(position.z+.85,position.z+1.45,s);gl_Position=kl(position.xy);}',fragmentShader:'varying vec4 vq;varying vec2 vw;varying float a;void main(){vec2 d=abs(vq.xy)-vq.zw+vw.x;float e=length(max(d,0.))+min(max(d.x,d.y),0.)-vw.x;gl_FragColor=vec4(0.,0.,0.,a*(1.-smoothstep(0.,vw.y,e)));}'}),2);
/* uçan tozlar: Milenyum'un ışıkları gibi köşeye gelir, saat yönünde dolanır; mavi ve sarı */
const ag=L.map(k=>2*(k[2]+k[3])),S=ag.reduce((a,b)=>a+b),K4=[],RG=[],E=[];L.forEach((k,i)=>{for(let q=0,n=Math.ceil(ag[i]/S*N);q<n;q++){const w=R();K4.push(k[0],k[1],k[2],k[3]);RG.push(Math.max(1,k[4]),k.g,R());E.push(R(),R(),w<.05?3+R()*2.4:.9+R()*1.3,Math.max(-2.6,Math.min(4,G()*1.25)))}});
const g2=new T.BufferGeometry;g2.setAttribute('position',new T.Float32BufferAttribute(RG,3));g2.setAttribute('kk',new T.Float32BufferAttribute(K4,4));g2.setAttribute('dd',new T.Float32BufferAttribute(E,4));
kat({C:T.Points,g:g2},new T.ShaderMaterial({...ekle,uniforms:u,vertexShader:'attribute vec4 kk,dd;uniform float s,px,ol;uniform vec2 m,B;varying vec3 vc;varying float vb;'+CLIP+CEV+`
void main(){float r=position.x,yr=position.z,x=s-position.y-dd.x*.16;vec2 n;float ge=dd.x*dd.x*.10;/* demetin kuyruğu */
 float uc=clamp(x/${UC.toFixed(2)},0.,1.),bas=clamp((x-${UC.toFixed(2)})/${DOL.toFixed(2)},0.,1.);bas=bas*bas*(3.-2.*bas);float yer=min(yr,max(0.,bas-ge));vec3 h=cvr(kk,r,yer,n);h.xy+=n*dd.w*ol;
 float e=1.-pow(1.-uc,2.2);vec2 f=h.xy-m,dk=vec2(-f.y,f.x);float a=dd.y*6.2832,ya=sin(e*3.1416);vec2 p=mix(m,h.xy,e)+dk*ya*(.30+.16*(fract(position.y*17.)-.5))+vec2(cos(a),sin(a))*ya*(12.+70.*dd.x*dd.x)*ol;
 float par=step(0.,x)*mix(.46,.42,ya)*(.45+.55*dd.y)*(1.-smoothstep(position.y+1.15,position.y+1.65,s));/* yerine konan toz, altından açılan kaplamaya devreder */
 vc=fract(dd.y*37.)>.72?vec3(.3,.72,1.):mix(vec3(1.,.55,.12),vec3(1.,.74,.32),dd.y*dd.y);vb=par*(dd.z>3.?1.1:.8);gl_PointSize=max(1.2,dd.z*2.7*px);gl_Position=vb<.004?vec4(9.):kl(p);}`,fragmentShader:'varying vec3 vc;varying float vb;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*4.)*(1.-smoothstep(.8,1.,r));gl_FragColor=vec4((vc*a+vec3(1.,.85,.5)*exp(-r*r*14.)*.4)*vb,0.);}'}),3)}
/* dağılma parıltısı */
this.isik=kat(tamE,new T.ShaderMaterial({...ekle,uniforms:u,vertexShader:TV,fragmentShader:'varying vec2 v;uniform vec2 m,B;uniform float p;void main(){float r=distance(v,m)/B.y;vec3 c=vec3(1.,.8,.4)*p*(exp(-r*r*18.)+.25*exp(-r*2.5));c+=step(.002,c.r)*fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)/255.;/* renk basamağı görünmesin */gl_FragColor=vec4(c,0.);}'}),4);
this.sure=Math.max(1.7,...L.map(k=>k.g+1.65))}
birak(){this.sah.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()})}
}

/** Sayfa geçişi: E eski sayfanın, L yeni sayfanın çerçeveleri. Kum eski çerçevelerden kalkar, soldan sağa esen rüzgârla dağılır, yeni çerçevelere konar */
class TozKum {
static UC=.95;static SUPUR=.28;
constructor(E,L,W,H,olcek,px,N){const R=rast(29+L.length*7+E.length),u=this.u={s:{value:0},B:{value:new T.Vector2(W,H)},px:{value:px},ol:{value:olcek}},UC=TozKum.UC.toFixed(2),SU=TozKum.SUPUR.toFixed(2);
/* kumun kalktığı / konduğu yerler: çerçeve çizgisi, kutunun içi, biraz da boş alan */
const secici=(L,cizgi)=>{if(!L.length)return (o,i)=>{o[i]=R()*W;o[i+1]=R()*H};const birik=f=>{let t=0;const a=L.map(k=>t+=f(k));return ()=>{const x=R()*t;let i=0,j=a.length-1;while(i<j){const m=i+j>>1;if(a[m]<x)i=m+1;else j=m}return L[i]}},kenar=birik(k=>k[2]+k[3]),ic=birik(k=>Math.sqrt(k[2]*k[3]));
 return (o,i)=>{const z=R();if(z<cizgi){const [x,y,w,h,r]=kenar();let v=R()*2*(w+h),a,b;if(v<w){a=v;b=0}else if((v-=w)<h){a=w;b=v}else if((v-=h)<w){a=v;b=h}else{a=0;b=v-w}
   const cx=Math.max(r,Math.min(w-r,a)),cy=Math.max(r,Math.min(h-r,b)),q=Math.hypot(a-cx,b-cy);if(q>r&&r>0){a=cx+(a-cx)*r/q;b=cy+(b-cy)*r/q}o[i]=x+a+(R()+R()-1)*2.4*olcek;o[i+1]=y+b+(R()+R()-1)*2.4*olcek}
  else if(z<.93){const k=ic();o[i]=k[0]+R()*k[2];o[i+1]=k[1]+R()*k[3]}else{o[i]=R()*W;o[i+1]=R()*H}}};
const ner=secici(E,.45),var_=secici(L,.6),A=new Float32Array(N*3),C=new Float32Array(N*2),D=new Float32Array(N*3);for(let i=0;i<N;i++){ner(A,i*3);var_(C,i*2);const b=R();D[i*3]=R();D[i*3+1]=R();D[i*3+2]=b<.03?2+R()*1.2:.75+R()*.85}
const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(A,3));g.setAttribute('va',new T.BufferAttribute(C,2));g.setAttribute('dd',new T.BufferAttribute(D,3));
const ort={uniforms:u,transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor},TV='varying vec2 v;uniform vec2 B;void main(){v=vec2(uv.x,1.-uv.y)*B;gl_Position=vec4(position.xy,0.,1.);}';
this.sah=new T.Scene;const kat=(c,o)=>{c.frustumCulled=false;c.renderOrder=o;this.sah.add(c)};
/* gece göğü; kum kondukça tane tane erir, altından yeni sayfa çıkar */
kat(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({...ort,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:TV,fragmentShader:`varying vec2 v;uniform vec2 B;uniform float s;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float g(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
void main(){float n=.55*g(v/B.y*9.)+.45*h(floor(v/1.5)),x=s-${SU}*v.x/B.x-${UC}+.16-n*.3,a=1.-smoothstep(0.,.14,x);vec3 c=mix(vec3(.012,.026,.066),vec3(.030,.030,.052),v.y/B.y);gl_FragColor=vec4(c,1.)*a;}`})),0);
kat(new T.Points(g,new T.ShaderMaterial({...ort,blendDst:T.OneFactor,vertexShader:`attribute vec2 va;attribute vec3 dd;uniform float s,px,ol;uniform vec2 B;varying vec3 vc;varying float vb;
/* burgaçlı rüzgâr: yakın taneler birlikte sürüklenir */
vec2 ruz(vec2 q,float t){return vec2(sin(q.y*5.1+t*1.7)+.55*sin(q.y*11.3-q.x*4.+t*2.3),cos(q.x*4.3-t*1.4)+.55*cos(q.x*9.7+q.y*5.+t*2.));}
void main(){float x=s-${SU}*va.x/B.x-dd.x*.10,k=clamp(x/${UC},0.,1.),e=k*k*k*(k*(k*6.-15.)+10.),y=sin(3.1416*k);y*=y;
 vec2 p=mix(position.xy,va,e),q=p/B.y+(dd.xy-.5)*.16;p+=B.y*y*(ruz(q,s*1.6)*.075+vec2(.05,-.035)+(vec2(dd.y,fract(dd.x*91.7))-.5)*.16);
 vb=(.42+.5*dd.y)*(1.-smoothstep(${UC},${UC}+.34,x));vc=mix(vec3(.86,.46,.10),vec3(1.,.80,.42),dd.y*dd.y);
 gl_PointSize=max(1.3,dd.z*2.3*px);gl_Position=vb<.004?vec4(9.):vec4(p.x/B.x*2.-1.,1.-p.y/B.y*2.,0.,1.);}`,fragmentShader:'varying vec3 vc;varying float vb;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vc*vb*(1.-smoothstep(.35,1.,r)),0.);}'})),1);
this.sure=TozKum.UC+TozKum.SUPUR+.45}
birak(){this.sah.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose()})}
}

return { TozAdam, TozSayfa, TozKum, goz: new T.Camera(), THREE };
}

/** Çerçevelerin toz kaplaması: her köşe yarıçapı için bir kez boyanan küçük resim, CSS border-image ile çerçeveye geçirilir */
class TozKaplama {
static R=[9,12,14,16,18,20,22,24,28,30,36,48,60];static DIS=7;static ORTA=220;static #hazir=new Map();
static enYakin(r){return TozKaplama.R.reduce((a,b)=>Math.abs(b-r)<Math.abs(a-r)?b:a)}
/** r yarıçaplı çerçevenin CSS karşılığı */
static stil(r){const y=TozKaplama.enYakin(r),h=TozKaplama.#hazir;if(!h.has(y))h.set(y,TozKaplama.#boya(y));return h.get(y)}
static #boya(r){const k=2,D=TozKaplama.DIS,c=r+D+3,E=2*c+TozKaplama.ORTA,B=E*k,R=(s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296})(31+r),G=()=>Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.2832*R());
const say=new Float32Array(B*B),ev=new Float32Array(B*B),ic=D+1.5,w=E-2*ic,rr=Math.max(1,r-1.5),a=w-2*rr,q=Math.PI*rr/2,L=4*(a+q),tane=Math.round(L*7.5);
const yer=u=>{let i=0;while(u>a+q){u-=a+q;i++}let x,y,nx,ny;if(u<a){x=rr+u;y=0;nx=0;ny=-1}else{const f=(u-a)/rr;nx=Math.sin(f);ny=-Math.cos(f);x=w-rr+nx*rr;y=rr+ny*rr}for(;i--;){[x,y]=[w-y,x];[nx,ny]=[-ny,nx]}return [x,y,nx,ny]};
for(let i=0;i<tane;i++){const u=R()*L,[x,y,nx,ny]=yer(u),uz=Math.max(-2.4,Math.min(3.6,G()*1.1+.2)),so=Math.exp(-uz*uz/4),b=R(),t=(b<.025?1.5:.5+R()*.45)*(.75+.25*so)*k*.8,p=(b<.05?1:.25+R()*R()*.75)*(.25+.75*so),e=R(),X=(ic+x+nx*uz)*k,Y=(ic+y+ny*uz)*k,m=Math.ceil(t*2.3);
 for(let j=-m;j<=m;j++)for(let l=-m;l<=m;l++){const xx=Math.floor(X)+l,yy=Math.floor(Y)+j;if(xx<0||yy<0||xx>=B||yy>=B)continue;const v=p*Math.exp(-((xx-X+.5)**2+(yy-Y+.5)**2)/(t*t)),n=yy*B+xx;if(v>say[n])ev[n]=e;say[n]=Math.min(1,say[n]+v)}}
const tv=document.createElement('canvas');tv.width=tv.height=B;const g=tv.getContext('2d'),I=g.createImageData(B,B),h=w/2;
for(let y=0;y<B;y++)for(let x=0;x<B;x++){const px=(x+.5)/k-ic-h,py=(y+.5)/k-ic-h,dx=Math.abs(px)-h+rr,dy=Math.abs(py)-h+rr,d=Math.hypot(Math.max(dx,0),Math.max(dy,0))+Math.min(Math.max(dx,dy),0)-rr;if(Math.abs(d)>9)continue;const n=y*B+x,s=say[n],e=ev[n],par=Math.min(1,s*1.02+.3*Math.exp(-(((d-.2)/3)**2)));if(par<.01)continue;
 /* mavi, sağ üst ve sol alt köşede yoğunlaşır; kenarlarda iki renk karışıktır */
 const kb=px*py<0&&dx>-14&&dy>-14?.82:.3,mavi=e<kb,z=s*(.6+.5*e),o=(y*B+x)*4,A=mavi?[51,120,199]:[204,128,43],C=mavi?[128,201,250]:[250,194,107];for(let i=0;i<3;i++)I.data[o+i]=A[i]+(C[i]-A[i])*Math.min(1,z);I.data[o+3]=par*255}
g.putImageData(I,0,0);const css=`url(${tv.toDataURL()}) ${c*k} / ${c}px / ${D}px round`;tv.width=tv.height=1;return css}}

/** Büyük dosyaları bir kez yükler: tek dosyalı sürümde programın içinden, tablette vendor/ klasöründen. */
/** Paketli nokta verisini açar: sütun sütun ve bir öncekinin farkı olarak saklanan sayılar çizimin okuduğu düzene getirilir. */
async function nebulaVeriAc(V) {
  if (!V.paket) return;
  const u = await gzipAc(V.paket), n = V.n, m = V.kose, a = new DataView(new ArrayBuffer(n * 13)), k = new Uint8Array(m * 9), c = new Uint16Array(V.ucgen), geri = x => x & 1 ? -(x + 1) / 2 : x / 2, on = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    for (let q = 0; q < 3; q++) { on[q] += geri(u[2 * q * n + i] | u[(2 * q + 1) * n + i] << 8); a.setInt16(i * 13 + q * 2, on[q] * 8 + 4, true); }
    for (let q = 6; q < 13; q++) a.setUint8(i * 13 + q, u[q * n + i]);
  }
  let y = n * 13;
  for (let q = 0; q < 9; q++) for (let i = 0; i < m; i++) k[i * 9 + q] = u[y++];
  for (let i = 0, t = 0, L = V.ucgen; i < L; i++) c[i] = t += geri(u[y + i] | u[y + L + i] << 8 | u[y + 2 * L + i] << 16);
  V.nokta = a.buffer; V.kose = k.buffer; V.ucgen = c; V.paket = null;
}
const NebulaKitap = new class {
  #soz = null; sahne = null;
  get hazir() { return !!this.sahne; }
  yukle() {
    return this.#soz ||= (async () => {
      for (const [gom, yol] of [['threeGom', 'vendor/three.min.js'], ['nebulaGom', 'vendor/nebula-veri.js']]) await new Promise((tamam, hata) => {
        const s = document.createElement('script'), g = document.getElementById(gom);
        if (g) { gomOku(gom).then(k => { s.textContent = k; document.head.append(s); s.remove(); tamam(); }, hata); return; }
        s.onload = tamam; s.onerror = () => hata(new Error(yol + ' yüklenemedi')); s.src = yol; document.head.append(s);
      });
      await nebulaVeriAc(window.NEBULA_VERI);
      this.sahne = nebulaSahneleri(window.THREE);
    })().catch(h => { this.#soz = null; throw h; });
  }
};

/** Nebula efektlerinin yöneticisi: açılış (giris) ve bölüm geçişi (hazirla + gecis). Çizim yalnız efekt sürerken çalışır. */
const NebulaEfekt = new class {
  static #GIRIS = .3; static #HAZIR = 11.4; static #HIZ = 1.5;   // sn: sahnenin başladığı an · Dünya'nın hazır olduğu an · o ana kadar hızlandırma
  #ren = null; #kap = null; #ipucu = null; #adam = null; #sayfa = null; #onceki = []; #raf = 0; #bekci = 0; #bas = 0; #dogum = 0; #sonKare = 0;
  #son = 0; #t = 0; #TA = 1e9; #TH = 1e9; #kalite = 1; #oran = 1; #taban = 1; #yavas = 0; #hiz = 1; #px = 1; #bozuk = false;
  get oynuyor() { return !!(this.#adam || this.#sayfa || this.#bas); }
  get izin() { return !this.#bozuk && S.ayarlar.noronEfekt !== false && !azHareket(); }
  get #dokunmatik() { return matchMedia('(pointer: coarse)').matches; }
  get #ortulu() { return document.hidden || !!document.querySelector('dialog[open]'); }
  get #engel() { return this.#ortulu || !$('#kilit')?.hidden; }

  #kur() {
    if (!this.#ren) {
      const T = NebulaKitap.sahne.THREE, r = new T.WebGLRenderer({ alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
      r.autoClear = false; r.outputColorSpace = T.LinearSRGBColorSpace; r.setClearColor(0, 0); this.#ren = r;
      r.domElement.addEventListener('webglcontextlost', () => { this.#bozuk = true; this.bitir(); });   // ekran kartı bağlantısı koptuysa program açık kalır
    }
    this.#ortu().prepend(this.#ren.domElement); this.#boy();
  }
  /** Bütün ekranı kaplayan katman; kitaplık yüklenirken de karanlık olarak durur. */
  #ortu() {
    if (!this.#kap) {
      const k = this.#kap = document.createElement('div'); k.className = 'nebula-efekti no-print';
      this.#ipucu = document.createElement('div'); this.#ipucu.className = 'nebula-ipucu'; this.#ipucu.setAttribute('role', 'status'); k.append(this.#ipucu);
      k.addEventListener('pointerdown', e => this.#dokun(e.clientX, e.clientY));
      addEventListener('keydown', e => {
        if (!this.#adam && !this.#bas) return;
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.bitir(); return; }
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (!e.repeat && performance.now() - this.#dogum > 350) this.#dokun(); }   // şifredeki Enter girişi hızlandırmaz
      }, true);
      addEventListener('resize', () => { if (this.#adam) this.#boy(); else if (this.#sayfa) this.bitir(); });
    }
    if (!this.#kap.isConnected) document.body.append(this.#kap); this.#kap.style.pointerEvents = 'auto'; return this.#kap;
  }
  #boy() {
    const p = Math.min(devicePixelRatio || 1, this.#dokunmatik ? 1.25 : 1.5) * this.#kalite; this.#ren.setPixelRatio(p); this.#ren.setSize(innerWidth, innerHeight);
    this.#adam?.boy(Math.round(innerWidth * p), Math.round(innerHeight * p)); this.#px = p;
    this.#taban = Math.min(1, Math.max(.4, innerHeight * p * Math.min(1, innerWidth / innerHeight / 1.2) / 1080));   // küçük ekranda tozlar üst üste binip parlamasın
  }
  /** Ekranda görünen toz çerçeveli kutular: [x, y, en, boy, köşe] */
  #cerceve() {
    const L = [], W = innerWidth, H = innerHeight;
    for (const a of document.getAnimations?.() || []) { const h = a.effect?.target; if (h && !h.closest('.nebula-efekti') && Number.isFinite(a.effect.getComputedTiming().endTime)) try { a.finish(); } catch (_) { /* bitirilemeyen animasyon olduğu gibi kalır */ } }   // belirme animasyonu yarımken kutu yanlış ölçülürdü
    const ekle = e => {
      const r = e.getBoundingClientRect(); if (r.width < 14 || r.height < 10 || r.right < 0 || r.bottom < 0 || r.left > W || r.top > H || !e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) return;
      L.push([r.x, r.y, r.width, r.height, Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, r.width / 2, r.height / 2)]);
    };
    document.querySelectorAll(NebulaArayuzu.TOZLU).forEach(ekle);
    // Listede olmayan bir bölüm ekranı kaplıyorsa kum yalnız sayfa tuşuna gitmesin, onu da kursun
    const kok = [...document.querySelectorAll('main .modul.active, main .modul')].find(m => m.checkVisibility?.()), alan = l => l.reduce((t, [x, y, w, h]) => t + Math.max(0, Math.min(W, x + w) - Math.max(0, x)) * Math.max(0, Math.min(H, y + h) - Math.max(0, y)), 0);
    if (kok && alan(L) < W * H * .2) for (const e of kok.querySelectorAll('*')) { const r = e.getBoundingClientRect(); if (r.width > W * .3 && r.height > 44 && r.height < H * 1.5 && !e.matches(NebulaArayuzu.TOZLU) && !e.closest(NebulaArayuzu.TOZLU) && parseFloat(getComputedStyle(e).borderTopWidth) > 0) ekle(e); }
    return L.sort((a, b) => b[2] * b[3] - a[2] * a[3]).slice(0, 110);
  }
  /** Denetim için: geçişte kumun konacağı kutular */
  get kutular() { return this.#cerceve(); }
  get #toz() { return (this.#dokunmatik ? 11000 : 24000) * (this.#oran < 1 ? .6 : 1); }
  get #boyut() { return this.#px * Math.max(.55, innerHeight / 1080); }

  /** Şifreden sonra oynar. Kitaplık henüz yüklenmediyse karanlık ekranda en çok 6 sn beklenir. */
  giris() {
    if (!this.izin || this.#ortulu) return false; this.bitir();   // şifre ekranı bu çağrıdan hemen sonra kapanır
    try {
      this.#ortu().classList.add('koyu'); this.#ipucu.textContent = 'Dünya’ya dokunun'; this.#bas = 2; this.#t = this.constructor.#GIRIS; this.#TA = 1e9; this.#TH = 1e9 + 2; this.#hiz = this.constructor.#HIZ; this.#son = 0; this.#yavas = 0; this.#oran = 1; this.#dogum = performance.now();
      if (NebulaKitap.hazir) this.#kur(); else NebulaKitap.yukle().then(() => { if (this.#bas) { this.#kur(); } }).catch(h => this.#hata(h));
    } catch (h) { this.#hata(h); return false; }
    this.#don(); return true;
  }
  /** Kullanıcı ana başlığa basınca, sayfa değişmeden önce: kumun kalkacağı çerçeveler ölçülür. */
  hazirla() { this.#onceki = this.izin && NebulaKitap.hazir && !this.#adam && !this.#bas ? this.#cerceve() : []; }
  gecis() {
    if (!this.izin || !NebulaKitap.hazir || this.#adam || this.#bas || this.#engel) return;
    try {
      this.#sayfa?.birak(); this.#sayfa = null; this.#kap?.classList.remove('koyu'); this.#kur();
      this.#sayfa = new NebulaKitap.sahne.TozKum(this.#onceki, this.#cerceve(), innerWidth, innerHeight, 1, this.#boyut, this.#toz * 3); this.#son = 0; this.#TH = 0; this.#t = 0; this.#oran = 1; this.#ciz(); this.#don();
    } catch (h) { this.#hata(h); }
  }
  #hata(h) { console.warn('Nebula efekti kapatıldı:', h); this.#bozuk = true; this.bitir(); }
  #dokun(x, y) {
    if (!this.#adam || this.#TA < 1e8) return; if (this.#t < this.constructor.#HAZIR) { this.#hiz = 7; return; }
    if (x !== undefined) { const d = this.#adam.dunya(); if (Math.hypot(x - d.x * innerWidth, y - d.y * innerHeight) > Math.max(56, d.r * innerHeight * 1.5)) { this.#ipucu.classList.remove('vur'); void this.#ipucu.offsetWidth; this.#ipucu.classList.add('vur'); return; } }
    this.#ipucu.classList.remove('gor'); this.#hiz = 1; this.#TA = this.#t; this.#TH = this.#t + 2;
  }
  #ciz() {
    const t = this.#t, r = this.#ren, s = this.#sayfa; if (this.#adam) this.#adam.ciz(t, this.#TA, this.#TH, this.#oran * this.#taban);
    r.setRenderTarget(null); if (!this.#adam) { r.setClearColor(0, 0); r.clear(); }
    if (!s) return; const x = t - this.#TH; s.u.s.value = x; if (s.u.p) s.u.p.value = 1.1 * Math.exp(-((x / .22) ** 2)); r.render(s.sah, NebulaKitap.sahne.goz);
    if (x > .5) this.#kap.style.pointerEvents = 'none'; if (x > s.sure) this.bitir();
  }
  /** Çizim döngüsü ve bekçisi. Kare 5 sn gelmezse efekt atlanır: ekran hiçbir durumda kilitli kalmaz. */
  #don() {
    this.#sonKare = performance.now(); if (!this.#raf) this.#raf = requestAnimationFrame(this.#kare);
    this.#bekci ||= setInterval(() => { if (document.hidden) this.#sonKare = performance.now(); else if (performance.now() - this.#sonKare > 5000 || this.#bas && performance.now() - this.#dogum > 6000) this.bitir(); }, 400);
  }
  #kare = z => {
    this.#raf = 0; if (!this.oynuyor) return; if (this.#engel && !document.hidden) return this.bitir(); this.#raf = requestAnimationFrame(this.#kare); this.#sonKare = performance.now();
    try {
      if (this.#bas) { if (!NebulaKitap.hazir || --this.#bas) return; this.#adam = new NebulaKitap.sahne.TozAdam(this.#ren); this.#boy(); this.#ciz(); this.#kap.classList.remove('koyu'); this.#son = 0; return; }
      const gec = this.#son ? z - this.#son : 0, H = this.constructor.#HAZIR, dt = Math.min(.1, gec / 1000); if (gec) this.#olc(gec); this.#son = z;
      if (this.#adam && this.#t < H && this.#t + dt * this.#hiz >= H) { this.#hiz = 1; this.#ipucu.classList.add('gor'); }
      this.#t += dt * (this.#adam ? this.#hiz : 1);
      if (this.#adam && !this.#sayfa && this.#t >= this.#TH - .05) { const d = this.#adam.dunya(); this.#sayfa = new NebulaKitap.sahne.TozSayfa(this.#cerceve(), innerWidth, innerHeight, d.x * innerWidth, d.y * innerHeight, 1, this.#boyut, this.#toz); }
      if (this.#adam && this.#ipucu.classList.contains('gor')) { const d = this.#adam.dunya(), b = this.#ipucu.offsetHeight, u = (d.y - d.r) * innerHeight; this.#ipucu.style.top = (u < b + 14 ? (d.y + d.r) * innerHeight + 8 : u - b - 6) + 'px'; }
      this.#ciz();
    } catch (h) { this.#hata(h); }
  };
  /** Yavaş cihazda önce çözünürlük, sonra toz sayısı azalır. */
  #olc(ms) { if (ms > 400) return; this.#yavas = ms > 36 ? this.#yavas + 1 : Math.max(0, this.#yavas - .5); if (this.#yavas < 14) return; this.#yavas = 0; if (this.#kalite > .6 && this.#adam && !this.#sayfa) { this.#kalite *= .78; this.#boy(); } else this.#oran = Math.max(.4, this.#oran - .2); }
  bitir() {
    clearInterval(this.#bekci); this.#bekci = 0; cancelAnimationFrame(this.#raf); this.#raf = 0;
    for (const x of [this.#adam, this.#sayfa]) try { x?.birak(); } catch (_) { /* zaten bırakılmış */ }
    this.#adam = this.#sayfa = null; this.#bas = 0; this.#ipucu?.classList.remove('gor', 'vur'); this.#kap?.remove();
    if (this.#ren) { this.#ren.setRenderTarget(null); this.#ren.setPixelRatio(1); this.#ren.setSize(1, 1); }
  }
}();

/** Dağılım grafiğinin yanındaki gösterge: toz adam, grafik ne kadar tutarlıysa aşağıdan yukarı o kadar şekil alır; üstü dağınık tozdur.
 *  Tek sahne kurulur, grafik yeniden çizildikçe aynı tuval yeni yerine taşınır. Yalnız ekranda görünürken ve saniyede en çok 30 kare çizilir. */
const TozTutarlilik = new class {
  tuval = null; #ren = null; #adam = null; #can = 0; #simdi = 0; #raf = 0; #once = 0; #t = 0; #gorunur = false; #W = 0; #H = 0; #oran = .6; #yavas = 0; #bozuk = false;
  #goz = new IntersectionObserver(l => { this.#gorunur = l.at(-1).isIntersecting; this.uyan(); });
  /** Tuvali d içindeki yerine koyar. can: 0–1 · canli: adam sıfırdan bu düzeye doğru şekil alır */
  async kur(d, can, canli) {
    this.#can = can; if (canli || !this.#adam) this.#simdi = canli && NebulaEfekt.izin ? 0 : can;
    try {
      await NebulaKitap.yukle(); if (!this.#adam) do await new Promise(r => setTimeout(r, 80)); while (NebulaEfekt.oynuyor && d.isConnected);   // ağır kurulum sayfa geçişini takmasın
      if (!d.isConnected || this.#bozuk) { if (this.#bozuk) d.classList.add('nb-yok'); return; }
      if (!this.#adam) {
        const { THREE: T, TozAdam } = NebulaKitap.sahne; this.tuval = document.createElement('canvas'); this.tuval.setAttribute('aria-hidden', 'true');
        this.#ren = new T.WebGLRenderer({ canvas: this.tuval, alpha: true, antialias: false, premultipliedAlpha: true }); this.#ren.autoClear = false; this.#ren.localClippingEnabled = true; this.#ren.outputColorSpace = T.LinearSRGBColorSpace;
        this.tuval.addEventListener('webglcontextlost', () => { if (!this.#adam) return; this.#bozuk = true; this.tuval.closest('.nb-tutar')?.classList.add('nb-yok'); this.birak(); });
        this.#adam = new TozAdam(this.#ren, true);
      }
      d.querySelector('.nb-adam').prepend(this.tuval); this.#W = 0; this.#goz.disconnect(); this.#goz.observe(this.tuval);
    } catch (h) { console.warn('Toz adam çizilemedi:', h); this.#bozuk = true; d.classList.add('nb-yok'); this.birak(); }
  }
  uyan() { if (!this.#raf && this.#gorunur && this.#adam) this.#raf = requestAnimationFrame(this.#kare); }
  #kare = z => {
    this.#raf = 0; const v = this.tuval; if (!this.#adam || !this.#gorunur || !v.isConnected) return; const dur = !NebulaEfekt.izin;
    if (NebulaEfekt.oynuyor || document.hidden || z - this.#once < 30) { this.#raf = requestAnimationFrame(this.#kare); return; }
    const gec = z - this.#once, dt = Math.min(.1, gec / 1000), W = v.clientWidth, H = v.clientHeight; this.#once = z; if (!W || !H) return;
    if (W !== this.#W || H !== this.#H) { const p = Math.min(devicePixelRatio || 1, 1.5); this.#W = W; this.#H = H; this.#ren.setPixelRatio(p); this.#ren.setSize(W, H, false); this.#adam.boy(Math.round(W * p), Math.round(H * p)); }
    if (gec < 400) { this.#yavas = gec > 60 ? this.#yavas + 1 : Math.max(0, this.#yavas - .5); if (this.#yavas > 14) { this.#yavas = 0; this.#oran = Math.max(.2, this.#oran * .7); } }   // yavaş cihazda toz azalır, şekil bozulmaz
    this.#t += dt; this.#simdi = dur ? this.#can : this.#simdi + (this.#can - this.#simdi) * Math.min(1, dt * 2.2);
    const y = this.#adam.olcuCiz(this.#t, this.#simdi, this.#oran), k = v.parentElement; k.style.setProperty('--ust', y.ust * 100 + '%'); k.style.setProperty('--alt', y.alt * 100 + '%'); k.style.setProperty('--simdi', y.simdi * 100 + '%'); k.classList.add('hazir');
    if (!dur) this.#raf = requestAnimationFrame(this.#kare);
  };
  birak() {
    cancelAnimationFrame(this.#raf); this.#raf = 0; this.#goz.disconnect(); this.#gorunur = false; const a = this.#adam; this.#adam = null; try { a?.birak(); } catch (_) { /* zaten bırakılmış */ }
    this.#ren?.dispose(); this.#ren?.forceContextLoss(); this.#ren = null; this.tuval?.remove(); this.tuval = null;
  }
}();

class NebulaArayuzu extends ProgramArayuzu {
  /** Toz çerçevesi taşıyan kutular: [köşe yarıçapı, seçici]. Kum da yalnız bunlardan kalkar ve bunlara konar. */
  static #KUTU = [[20, 'main .card:not(.card .card), #tab-panel > .hero, .kilit-kart, .yukle-kart, main .an-filtre'], [12, 'main .sirala-cubuk:not(.card .sirala-cubuk), main .adim:not(.card .adim), main .an-kpi:not(.card .an-kpi), main .stat:not(.card .stat), .moduller button.active']];
  static get TOZLU() { return this.#KUTU.map(k => k[1]).join(', '); }
  constructor() { super('nebula', 'Nebula arayüzü', 'Gece laciverti ve altın toz. Bölümler geniş ekranda solda durur. Şifreden sonra toz adam açılır; ana başlıklar arasında sayfa altın kumla kurulur. Raporlar ve yazıcı çıktısı her zaman açık renklidir.'); }
  get koyu() { return true; }
  get efektli() { return true; }
  get efektAd() { return 'Toz efektleri'; }
  #bicim() {
    if (document.getElementById('nebulaToz')) return; const st = document.createElement('style'), kural = ([r, s]) => `${s.split(/,\s*(?![^(]*\))/).map(x => ':root[data-arayuz="nebula"] ' + x).join(', ')} { border: 2px solid transparent; border-radius: ${r}px; border-image: ${TozKaplama.stil(r)}; }`;
    st.id = 'nebulaToz'; st.textContent = `@media screen { ${NebulaArayuzu.#KUTU.map(kural).join('\n')} }`; document.head.append(st);
  }
  ac() { this.#bicim(); this.ayarDegisti(); }
  ayarDegisti() { if (NebulaEfekt.izin) NebulaKitap.yukle().catch(h => console.warn('Nebula efekti yüklenemedi:', h)); else NebulaEfekt.bitir(); TozTutarlilik.uyan(); }
  kapat() { NebulaEfekt.bitir(); TozTutarlilik.birak(); if (typeof GrafikYildizlari !== 'undefined') GrafikYildizlari.kaldir(); $$('.nb-tutar').forEach(x => x.remove()); document.getElementById('nebulaToz')?.remove(); }
  /** Dağılım grafiği her çizildiğinde üstüne yükseliş yıldızları (Milenyum modülü varsa), yanına tutarlılığı gösteren toz adam konur. */
  dagilim(veri) {
    const v = veri(); if (typeof GrafikYildizlari !== 'undefined') GrafikYildizlari.kur(v);
    const yan = $('#mod-analiz .an-yan') || $('#anAnaKart')?.parentElement.querySelector('.an-yan'); if (!yan) return;
    const k = dagilimTutarliligi(v.noktalar), yuzde = '%' + fmt(k.oran, 0), birim = AN.olcu !== 'net' ? 'puan' : 'net', d = document.createElement('section'), detay = $('#anNoktaDetay');
    yan.querySelector('.nb-tutar')?.remove(); d.className = 'nb-tutar'; d.setAttribute('aria-label', 'Dağılım tutarlılığı');
    d.innerHTML = `<h2>Dağılım tutarlılığı <b>${yuzde}</b></h2><div class="nb-adam"><span class="nb-olcek" aria-hidden="true"><i>%100</i><i>%0</i></span><span class="nb-cizgi" aria-hidden="true"></span></div><p>Grafikteki <b>${k.adet.toLocaleString('tr-TR')}</b> nokta, ${k.tek ? 'sınavların genel ortalamasından' : 'kendi sınavının ortalamasından'} ortalama <b>${fmt(k.sapma, 1)} ${birim}</b> uzakta.</p><p class="small">Toz adam, grafik ne kadar tutarlıysa aşağıdan yukarıya o kadar şekil alır. Çizginin üstünde kalan tutarsız kısımda tozlar dağınıktır. %100: bütün noktalar ortalamada.</p>`;
    yan.prepend(d); if (detay) d.after(detay); TozTutarlilik.kur(d, k.oran / 100, anAnimasyon);
  }
  giris() { return NebulaEfekt.giris(); }
  gecisOncesi() { NebulaEfekt.hazirla(); }
  gecis() { NebulaEfekt.gecis(); }
}
{ const n = new NebulaArayuzu(); Arayuzler.kaydol(n); document.addEventListener('kt-dagilim', e => { if (Arayuzler.secili === n) n.dagilim(e.detail); }); }
