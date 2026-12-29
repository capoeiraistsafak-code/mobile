// Açık dünya motoru: arazi (dörtlü ağaç, kademeli ayrıntı), bitki örtüsü, su, gökyüzü.
// Her parça ayrı ağdır; kameranın görüş alanı dışında kalan parçalar ekran kartına hiç gönderilmez.
import * as T from 'three';
import { REGIONS, CITIES } from './data.js';
export const SIZE=6144, HALF=SIZE/2, SC=2650, N=768, CELL=SIZE/N;
const h2=(x,z)=>{let n=Math.imul(x,374761393)+Math.imul(z,668265263);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
export const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=h2(i,j),b=h2(i+1,j),c=h2(i,j+1),d=h2(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fbm=(x,z,o)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,z);x=x*2.03+17.1;z=z*2.03+9.7;a*=.5}return s};
const ridge=(x,z,o)=>{let s=0,a=.5,p=1;for(let i=0;i<o;i++){let n=1-Math.abs(vn(x,z)*2-1);n*=n;s+=a*n*p;p=n;x=x*2.1+31;z=z*2.1+7;a*=.5}return s};
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v, ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// katmanlar: 0 çimen 1 orman 2 toprak 3 kaya 4 kum 5 kar 6 yosunlu 7 kül
const LAY={ova:[.8,.1,.1,0,0,0,0,0],tepe:[.95,.05,0,0,0,0,0,0],elf:[.6,.4,0,0,0,0,0,0],bozkir:[.25,0,.6,0,.15,0,0,0],batak:[.35,.35,.1,0,0,0,.2,0],kul:[0,0,.1,.1,0,0,0,.8],ayaz:[0,0,0,.05,0,.95,0,0],kaplan:[.6,.35,0,0,0,0,.05,0],kovan:[.9,0,.1,0,0,0,0,0],ag:[.2,.6,.1,0,0,0,.1,0],ejder:[.1,0,.25,.65,0,0,0,0],col:[0,0,0,.05,.95,0,0,0]};
const HM=6; // bölge yüksekliği çarpanı
const RIVERS=[ [[.66,-.55],[.45,-.42],[.3,-.18],[.22,.02],[.3,.2],[.26,.42],[.34,.7],[.42,1.1]], [[-.3,-.5],[-.22,-.3],[-.15,-.05],[-.3,.16],[-.42,.3],[-.62,.38],[-1.1,.5]], [[-.32,-.66],[-.5,-.6],[-.62,-.3],[-.88,-.2],[-1.15,-.15]], [[.8,-.5],[.86,-.2],[.75,.12],[.92,.3],[1.15,.36]], [[-.12,.3],[-.2,.55],[-.12,.8],[-.2,1.1]] ];
const D={}; // raster katmanları
export const land=D;
export async function generate(prog=()=>{}){
  const H=new Float32Array(N*N),C=new Uint8Array(N*N*3),L=new Uint8Array(N*N*8),TR=new Uint8Array(N*N),RG=new Uint8Array(N*N),F=new Uint8Array(N*N);
  const RX=REGIONS.map(r=>[r.x*SC,r.y*SC]),c1=REGIONS.map(r=>new T.Color(r.g).toArray()),c2=REGIONS.map(r=>new T.Color(r.g2).toArray()),w=new Float32Array(REGIONS.length);
  for(let j=0;j<N;j++){ if(j%48===0){prog(j/N*.8);await new Promise(r=>setTimeout(r));}
    for(let i=0;i<N;i++){ const x=(i+.5)*CELL-HALF,z=(j+.5)*CELL-HALF,q=j*N+i;
      const wx=x+(fbm(x*.0022,z*.0022,3)-.45)*620,wz=z+(fbm(x*.0022+50,z*.0022+90,3)-.45)*620; let sw=0,mi=0,mw=0;
      for(let k=0;k<w.length;k++){const d=Math.hypot(wx-RX[k][0],wz-RX[k][1]);const v=Math.exp(-d*d/90000)+1e-9/(1+d);w[k]=Math.exp(-d/75);if(w[k]>mw){mw=w[k];mi=k}sw+=w[k]}
      const base=fbm(x*.0035,z*.0035,4),rd=ridge(x*.0019+3,z*.0019,5),sm=fbm(x*.012,z*.012,3); let amp=0,mt=0;
      for(let k=0;k<w.length;k++){w[k]/=sw;amp+=w[k]*REGIONS[k].h;if(REGIONS[k].h>=14)mt+=w[k]}
      let h=7+amp*HM*((base-.28)*.9*(1-mt)+rd*1.15*mt)+(sm-.45)*(5+mt*34);
      const e=Math.hypot(x*.96,z*1.0)/HALF+(fbm(x*.0028+9,z*.0028,4)-.47)*.36; h=h*(1-ss(.8,.93,e))-26*ss(.84,1.0,e);
      H[q]=h; RG[q]=mi; const n=ss(.3,.7,fbm(x*.01+40,z*.01,3)); let r=0,g=0,b=0,t=0; const ly=[0,0,0,0,0,0,0,0];
      for(let k=0;k<w.length;k++){const v=w[k];if(v<.004)continue;for(let m=0;m<8;m++)ly[m]+=v*LAY[REGIONS[k].id][m];r+=v*(c1[k][0]*(1-n)+c2[k][0]*n);g+=v*(c1[k][1]*(1-n)+c2[k][1]*n);b+=v*(c1[k][2]*(1-n)+c2[k][2]*n);t+=v*REGIONS[k].tree}
      C[q*3]=r*255;C[q*3+1]=g*255;C[q*3+2]=b*255; const p=fbm(x*.02,z*.02+70,3); ly[2]+=.25*ss(.56,.7,p)*(1-ly[5])*(1-ly[4]); let s=0;for(const v of ly)s+=v; for(let m=0;m<8;m++)L[q*8+m]=ly[m]/s*255;
      const cz=ss(.36,.52,fbm(x*.006+7,z*.006,3)); TR[q]=cl(t*(.15+.95*cz))*220; } }
  Object.assign(D,{H,C,L,TR,RG,F});
  const at=(x,z)=>H[cl(Math.floor((z+HALF)/CELL),0,N-1)*N+cl(Math.floor((x+HALF)/CELL),0,N-1)];
  const brush=(x,z,r,f)=>{const a=Math.floor((x-r+HALF)/CELL),b=Math.ceil((x+r+HALF)/CELL),c=Math.floor((z-r+HALF)/CELL),d=Math.ceil((z+r+HALF)/CELL);for(let j=Math.max(0,c);j<=Math.min(N-1,d);j++)for(let i=Math.max(0,a);i<=Math.min(N-1,b);i++){const q=j*N+i,dd=Math.hypot((i+.5)*CELL-HALF-x,(j+.5)*CELL-HALF-z);if(dd<=r)f(q,dd)}};
  // şehirler: yeri düzelt
  for(const c of CITIES){ let X=c.x*SC,Z=c.y*SC,best=1e9,bx=X,bz=Z; for(let k=0;k<60;k++){const a=k*2.4,r=k*9,x=X+Math.cos(a)*r,z=Z+Math.sin(a)*r,h=at(x,z);if(h<6)continue;let v=0;for(let m=0;m<8;m++)v=Math.max(v,Math.abs(at(x+Math.cos(m*.785)*60,z+Math.sin(m*.785)*60)-h));v+=k*.12;if(v<best){best=v;bx=x;bz=z}} c.wx=Math.round(bx);c.wz=Math.round(bz);c.r=c.big?78:62; }
  D.rivers=[];
  for(const R of RIVERS){ const cv=new T.CatmullRomCurve3(R.map(p=>new T.Vector3(p[0]*SC,0,p[1]*SC))),len=cv.getLength(),n=Math.floor(len/9),P=[];for(let i=0;i<=n;i++){const p=cv.getPointAt(i/n),t=cv.getTangentAt(i/n),m=(vn(i*.045,R[0][0]*50)-.5)*130*Math.min(1,i/20);P.push({x:p.x-t.z*m,z:p.z+t.x*m})}
    for(const p of P)for(const c of CITIES){const dx=p.x-c.wx,dz=p.z-c.wz,d=Math.hypot(dx,dz),r=c.r+75;if(d<r){const k=r/(d||1);p.x=c.wx+dx*k;p.z=c.wz+dz*k}}
    for(let s=0;s<4;s++)for(let i=1;i<P.length-1;i++){P[i].x=(P[i-1].x+P[i].x*2+P[i+1].x)/4;P[i].z=(P[i-1].z+P[i].z*2+P[i+1].z)/4}
    let lv=at(P[0].x,P[0].z)-2;const out=[];for(let i=0;i<P.length;i++){const p=P[i],h=at(p.x,p.z);lv=Math.min(lv,h-1.6);lv=Math.max(lv,.0);out.push({x:p.x,z:p.z,y:lv,w:5+9*Math.min(1,i/P.length*1.4)});if(h<-3)break}
    for(let s=0;s<6;s++)for(let i=1;i<out.length-1;i++)out[i].y=Math.min(out[i].y,(out[i-1].y+out[i+1].y)/2+.02);
    D.rivers.push(out); const O=H.slice(); const K=new Float32Array(N*N).fill(99);
    for(const p of out)brush(p.x,p.z,p.w+46,(q,d)=>{const k=(d-p.w)/40; if(k<K[q]){K[q]=k; const t=ss(0,1,cl(k)); H[q]=d<p.w?p.y-2.6*(1-(d/p.w)**4*.55)-.9:Math.max(p.y+.7,(p.y+1)*(1-t)+O[q]*t); if(k<.35){L[q*8+2]=Math.max(L[q*8+2],120);TR[q]=0}}}); }
  for(const c of CITIES){ let s=0,n=0;brush(c.wx,c.wz,c.r*.8,q=>{s+=H[q];n++});const y=Math.max(4,s/n);c.wy=y;const O=c.r+65; brush(c.wx,c.wz,O,(q,d)=>{const t=ss(c.r+6,O,d);H[q]=y*(1-t)+H[q]*t;F[q]=Math.max(F[q],255*(1-t));if(d<c.r+14)TR[q]=0;if(d<c.r+3){const k=ss(c.r+3,c.r-25,d)*170;L[q*8+2]=Math.max(L[q*8+2],k)}}); }
  // yollar: her şehirden en yakın 2 şehre
  D.roads=[]; const seen=new Set(); for(const a of CITIES){[...CITIES].filter(b=>b!==a).sort((p,q)=>Math.hypot(p.wx-a.wx,p.wz-a.wz)-Math.hypot(q.wx-a.wx,q.wz-a.wz)).slice(0,2).forEach(b=>{const k=[a.id,b.id].sort().join();if(seen.has(k))return;seen.add(k);const d=Math.hypot(b.wx-a.wx,b.wz-a.wz),n=Math.ceil(d/6),pts=[];const px=-(b.wz-a.wz)/d,pz=(b.wx-a.wx)/d;for(let i=0;i<=n;i++){const t=i/n,m=Math.sin(t*Math.PI)*((vn(t*d*.006,a.id*7)-.5)*160);const x=a.wx+(b.wx-a.wx)*t+px*m,z=a.wz+(b.wz-a.wz)*t+pz*m;if(at(x,z)<1.5)continue;pts.push([x,z]);brush(x,z,7,(q,dd)=>{L[q*8+2]=255;L[q*8]*=.35;L[q*8+1]*=.4;L[q*8+5]*=.5;TR[q]=0})}D.roads.push(pts)})}
  // B-spline yüksekliği bir kez pişir
  D.ready=true; prog(1);
}
export function hRaw(x,z){ // yumuşak 4x4 örnekleme
  const fx=(x+HALF)/CELL-.5,fz=(z+HALF)/CELL-.5,i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,H=D.H;
  const a0=(1-u)**3/6,a1=(3*u*u*u-6*u*u+4)/6,a2=(-3*u*u*u+3*u*u+3*u+1)/6,a3=u*u*u/6,b=[(1-v)**3/6,(3*v*v*v-6*v*v+4)/6,(-3*v*v*v+3*v*v+3*v+1)/6,v*v*v/6]; let s=0;
  for(let m=0;m<4;m++){const r=cl(j-1+m,0,N-1)*N;s+=b[m]*(a0*H[r+cl(i-1,0,N-1)]+a1*H[r+cl(i,0,N-1)]+a2*H[r+cl(i+1,0,N-1)]+a3*H[r+cl(i+2,0,N-1)])} return s; }
const idx=(x,z)=>cl(Math.floor((z+HALF)/CELL),0,N-1)*N+cl(Math.floor((x+HALF)/CELL),0,N-1);
const bil=(A,x,z,st,o)=>{const fx=(x+HALF)/CELL-.5,fz=(z+HALF)/CELL-.5,i=cl(Math.floor(fx),0,N-2),j=cl(Math.floor(fz),0,N-2),u=cl(fx-i),v=cl(fz-j),q=(j*N+i);return (A[q*st+o]*(1-u)+A[(q+1)*st+o]*u)*(1-v)+(A[(q+N)*st+o]*(1-u)+A[(q+N+1)*st+o]*u)*v};
export const height=(x,z)=>{const h=hRaw(x,z),f=1-bil(D.F,x,z,1,0)/255;return h+((vn(x*.11,z*.11)-.5)*1.1+(vn(x*.37,z*.37)-.5)*.28)*f};
export const slope=(x,z)=>{const e=1.2;return Math.hypot(height(x+e,z)-height(x-e,z),height(x,z+e)-height(x,z-e))/(2*e)};
export const regionAt=(x,z)=>D.RG[idx(x,z)];
export function waterAt(x,z){ // su yüzeyi yüksekliği ya da -99
  let w=0; for(const r of D.rivers)for(let i=0;i<r.length;i+=2){const p=r[i],d=(p.x-x)**2+(p.z-z)**2;if(d<(p.w+3)**2)w=Math.max(w,p.y)} return w; }
let rb=null; export function riverLevel(x,z){ // hızlı ızgara araması
  if(!rb){rb=new Map();for(const r of D.rivers)for(const p of r){for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=(Math.floor(p.x/24)+a)+','+(Math.floor(p.z/24)+b);(rb.get(k)||rb.set(k,[]).get(k)).push(p)}}}
  const l=rb.get(Math.floor(x/24)+','+Math.floor(z/24));let y=0;if(l)for(const p of l)if((p.x-x)**2+(p.z-z)**2<(p.w+2.5)**2)y=Math.max(y,p.y);return y; }

/* ---------------- Kalite ---------------- */
export const QUAL={ low:{pr:1,grass:22,gden:.5,tree0:18,tree1:75,treeF:520,shadow:1024,sr:32,split:1.05,act:16,nor:0}, mid:{pr:1.35,grass:34,gden:.8,tree0:28,tree1:100,treeF:800,shadow:1536,sr:42,split:1.35,act:22,nor:1}, high:{pr:1.8,grass:52,gden:1.15,tree0:42,tree1:140,treeF:1250,shadow:2048,sr:60,split:1.7,act:34,nor:1} };
export const G={ q:QUAL.mid, time:{value:0}, wind:{value:1}, sun:new T.Vector3(.5,.7,.3), fog:new T.Color(0xb9c4c2) };

/* ---------------- Arazi ---------------- */
const tl=new T.TextureLoader(); export const tex=(n,rep=true,srgb=true)=>{const t=tl.load(n);if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
async function layers(url,srgb){ const im=await new T.ImageLoader().loadAsync(url),s=512,c=document.createElement('canvas');c.width=s;c.height=s;const x=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(s*s*4*8);for(let i=0;i<8;i++){x.drawImage(im,0,i*s,s,s,0,0,s,s);d.set(x.getImageData(0,0,s,s).data,i*s*s*4)}
  const t=new T.DataArrayTexture(d,s,s,8);t.format=T.RGBAFormat;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t; }
const Q=32, terrain={g:new T.Group(),map:new Map(),queue:[]};
let tMat,tIdx;
async function initTerrain(scene){
  const [a,b]=await Promise.all([layers('t/zemin.webp',true),layers('t/zemin_n.webp',false)]);
  tMat=new T.MeshStandardMaterial({roughness:.95,metalness:0});
  tMat.onBeforeCompile=s=>{ s.uniforms.uT={value:a};s.uniforms.uN={value:b}; if(G.q.nor)s.defines={...s.defines};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 wa,wb;attribute vec3 tn;varying vec4 vA,vB;varying vec3 vT,vW;varying float vD;').replace('#include <begin_vertex>','#include <begin_vertex>\nvA=wa;vB=wb;vT=tn;vW=(modelMatrix*vec4(position,1.)).xyz;vD=distance(vW,cameraPosition);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      precision highp sampler2DArray;uniform sampler2DArray uT,uN;varying vec4 vA,vB;varying vec3 vT,vW;varying float vD;vec3 gN;float gR;
      float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float vnn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
    .replace('#include <map_fragment>',`
      vec2 u1=vW.xz*.22,u2=vec2(vW.x*.6-vW.z*.8,vW.x*.8+vW.z*.6)*.047;vec2 dx1=dFdx(u1),dy1=dFdy(u1),dx2=dFdx(u2),dy2=dFdy(u2);
      vec3 wN=inverseTransformDirection(normalize(vNormal),viewMatrix);float stp=step(wN.y,.72);vec2 us=(abs(wN.x)>abs(wN.z)?vW.zy:vW.xy)*.13;vec2 ua=vW.zy*.13,ub=vW.xy*.13;vec2 dxs=abs(wN.x)>abs(wN.z)?dFdx(ua):dFdx(ub),dys=abs(wN.x)>abs(wN.z)?dFdy(ua):dFdy(ub);float ws[8];ws[0]=vA.x;ws[1]=vA.y;ws[2]=vA.z;ws[3]=vA.w;ws[4]=vB.x;ws[5]=vB.y;ws[6]=vB.z;ws[7]=vB.w;
      float nz=vnn(vW.xz*.35)*.6+vnn(vW.xz*1.3)*.4;vec3 c=vec3(0);vec3 nn=vec3(0);float sw=0.;float fr=smoothstep(70.,240.,vD);
      for(int i=0;i<8;i++){float w=ws[i];if(w<.03)continue;float fi=float(i);vec2 U=u1,X=dx1,Y=dy1;if(stp>.0&&(i==3||i==6||i==7)){U=us;X=dxs;Y=dys;}vec3 a=textureGrad(uT,vec3(U,fi),X,Y).rgb;vec3 b=textureGrad(uT,vec3(u2,fi),dx2,dy2).rgb;vec3 k=mix(a,b,mix(.4,1.,fr));
        float l=dot(k,vec3(.33));if(i==0){k=vT*vT*(.35+l*30.)*1.5*mix(vec3(.92,1.02,.9),vec3(1.12,1.,.8),nz);}else if(i==1){k=mix(k*.62,vT*(.3+l*2.2),.45);}else if(i==2){k=mix(k*1.15,k*vT*7.,.35);}else if(i==4){k*=mix(vec3(1.15),vT*2.,.6);}else if(i==5){k=min(k*1.02,vec3(.93));}else if(i==3){k*=.82;}else if(i==7){k*=1.1;}
        w*=.35+l*1.2+nz*.7;w*=w;c+=k*w;sw+=w;
        #ifdef NRM
        if(vD<90.){nn+=(textureGrad(uN,vec3(u1,fi),dx1,dy1).rgb*2.-1.)*w;}
        #endif
      }
      c/=max(sw,1e-4);c*=.8+.4*vnn(vW.xz*.021);diffuseColor.rgb=c;gN=nn/max(sw,1e-4);gR=clamp((ws[5]*.35),0.,.4);
      float wet=smoothstep(1.4,-.2,vW.y);diffuseColor.rgb*=1.-.45*wet;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness-gR-.4*smoothstep(1.2,-.1,vW.y);')
    .replace('#include <normal_fragment_maps>',`
      #ifdef NRM
      {float k=1.1*(1.-smoothstep(40.,90.,vD));vec3 wn=inverseTransformDirection(normal,viewMatrix);wn=normalize(wn+vec3(gN.x,0.,-gN.y)*k);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}
      #endif`); };
  tMat.defines={...tMat.defines,...(G.q.nor?{NRM:1}:{})};
  const I=[];const w=Q+3;for(let j=0;j<w-1;j++)for(let i=0;i<w-1;i++){const p=j*w+i;I.push(p,p+w,p+1,p+1,p+w,p+w+1)}tIdx=new T.BufferAttribute(new Uint16Array(I),1);
  scene.add(terrain.g);
}
function buildChunk(cx,cz,s){ // cx,cz sol üst köşe
  const w=Q+3,st=s/Q,P=new Float32Array(w*w*3),NN=new Float32Array(w*w*3),A=new Uint8Array(w*w*4),B=new Uint8Array(w*w*4),C=new Uint8Array(w*w*4),e=Math.max(1,st*.6); const hs=new Float32Array((w+2)*(w+2)); const f=s>=768?hRaw:height;
  for(let j=0;j<w+2;j++)for(let i=0;i<w+2;i++)hs[j*(w+2)+i]=f(cx+(i-2)*st,cz+(j-2)*st);
  let lo=1e9,hi=-1e9;
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){ const q=j*w+i,sk=i===0||j===0||i===w-1||j===w-1,ii=cl(i,1,w-2),jj=cl(j,1,w-2),x=cx+(ii-1)*st,z=cz+(jj-1)*st,k=(jj+1)*(w+2)+ii+1; const h=hs[k];
    P[q*3]=x-cx-s/2;P[q*3+1]=h-(sk?st*1.5+1:0);P[q*3+2]=z-cz-s/2; lo=Math.min(lo,P[q*3+1]);hi=Math.max(hi,h);
    let nx=hs[k-1]-hs[k+1],nz=hs[k-w-2]-hs[k+w+2],ny=2*st;const l=Math.hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;NN[q*3]=nx;NN[q*3+1]=ny;NN[q*3+2]=nz;
    const ly=[];for(let m=0;m<8;m++)ly[m]=bil(D.L,x,z,8,m); const rk=ss(.86,.68,ny+ (vn(x*.05,z*.05)-.5)*.1);const rb=ly[7]>90?7:ly[6]>50||ly[1]>90?6:3; for(let m=0;m<8;m++)ly[m]*=1-rk;ly[rb]+=255*rk; const sn=ss(120,165,h+(vn(x*.03,z*.03)-.5)*40)*ss(.6,.8,ny);if(sn>0){for(let m=0;m<8;m++)ly[m]*=1-sn;ly[5]+=255*sn}
    const bc=ss(2.6,1.1,h+(vn(x*.08,z*.08)-.5)*1.2);if(bc>0){for(let m=0;m<8;m++)ly[m]*=1-bc;ly[4]+=255*bc}
    for(let m=0;m<4;m++){A[q*4+m]=cl(ly[m],0,255);B[q*4+m]=cl(ly[m+4],0,255)} for(let m=0;m<3;m++)C[q*4+m]=bil(D.C,x,z,3,m); }
  const g=new T.BufferGeometry();g.setIndex(tIdx);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(NN,3));g.setAttribute('wa',new T.BufferAttribute(A,4,true));g.setAttribute('wb',new T.BufferAttribute(B,4,true));g.setAttribute('tn',new T.BufferAttribute(C,4,true));
  g.boundingBox=new T.Box3(new T.Vector3(-s/2,lo,-s/2),new T.Vector3(s/2,hi,s/2));g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere());
  const m=new T.Mesh(g,tMat);m.position.set(cx+s/2,0,cz+s/2);m.receiveShadow=true;m.matrixAutoUpdate=false;m.updateMatrix();m.visible=false;terrain.g.add(m);return m; }
function updateTerrain(cam,force){ const need=new Set();let built=0;const px=cam.position.x,pz=cam.position.z,py=cam.position.y;const key=(x,z,s)=>x+','+z+','+s; const show=[];
  const vis=(x,z,s)=>{ const k=key(x,z,s); let n=terrain.map.get(k); if(!n){ if(!force&&built>=2)return null; built++; n={m:buildChunk(x,z,s)}; terrain.map.set(k,n); } n.t=performance.now(); return n; };
  const rec=(x,z,s)=>{ const dx=Math.max(x-px,0,px-x-s),dz=Math.max(z-pz,0,pz-z-s),d=Math.hypot(dx,dz,Math.max(0,py-120)); if(s>48&&d<s*G.q.split){const h=s/2,c=[[x,z],[x+h,z],[x,z+h],[x+h,z+h]];const mark=show.length;let ok=true;for(const q of c)if(!rec(q[0],q[1],h))ok=false; if(ok)return true; const self=terrain.map.get(key(x,z,s));if(self){show.length=mark;self.t=performance.now();show.push(self);return true}} const n=vis(x,z,s);if(n){show.push(n);return true}return false; };
  rec(-HALF,-HALF,SIZE); for(const n of terrain.map.values())n.m.visible=false; for(const n of show)n.m.visible=true;
  if(terrain.map.size>420){const now=performance.now();for(const [k,n] of terrain.map)if(now-n.t>8000){terrain.g.remove(n.m);n.m.geometry.dispose();terrain.map.delete(k)}} terrain.n=show.length; }

/* ---------------- Ağaçlar, kayalar ---------------- */
const TILE=192, SPEC=['oak','pine','aspen','ash','bush','dead','rock0','rock1','rock2'], HT=[12,16,12,14,1.7,7,1,1,1];
const MIX={ova:[0,3,4,2],tepe:[0,3,4,4],elf:[2,3,0,3,4],bozkir:[5,4,5],batak:[5,3,0,5,4],kul:[5],ayaz:[1,1,1,5],kaplan:[3,3,0,4,4],kovan:[4,4,2,0],ag:[5,0,3,5,1],ejder:[1,5,1],col:[5,4]};
const TINT={ova:[1,1,.9],tepe:[1.05,1.1,.9],elf:[.95,1.15,1.05],bozkir:[1.25,.9,.6],batak:[.75,.85,.65],kul:[.5,.4,.4],ayaz:[.95,1.05,1.1],kaplan:[.85,1.15,.75],kovan:[1.1,1.15,.8],ag:[.62,.7,.68],ejder:[.8,.85,.8],col:[1.15,1,.7]};
const veg={tiles:new Map(),near:{},g:new T.Group(),cut:new Set(),blocks:()=>false}; export const vegetation=veg;
export const instDepth=[];
function windy(m,amt){ m.onBeforeCompile=s=>{s.uniforms.uTime=G.time;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime;').replace('#include <begin_vertex>',`#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip=instanceMatrix[3].xyz;float sw=sin(uTime*1.3+ip.x*.13+ip.z*.17)+.5*sin(uTime*3.1+ip.x+position.x*.6);transformed.xz+=vec2(sw,sw*.6)*position.y*${amt};\n#endif`)}; return m; }
async function initVeg(scene,loader){
  const g=(await loader.loadAsync('m/doga.glb')).scene; const M={}; const leaf=n=>windy(new T.MeshStandardMaterial({map:tex('t/yaprak_'+n+'.webp'),alphaTest:.45,side:T.DoubleSide,roughness:1,envMapIntensity:.35,color:0xb8c8a0}),.0035), bark=n=>windy(new T.MeshStandardMaterial({map:tex('t/kabuk_'+n+'.webp'),normalMap:G.q.nor?tex('t/kabuk_'+n+'_n.webp',true,false):null,roughness:.95}),.0035);
  const lit=(m)=>{const o=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{o(s,r);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(normal*(gl_FrontFacing?1.:-1.)*.35+normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)*.75);').replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*diffuseColor.rgb*.18*directLight.color*0.;\n#include <opaque_fragment>').replace('directLight.color*0.','0.')};return m};
  for(const n of ['oak','pine','ash','aspen'])M['leaf_'+n]=lit(leaf(n)); for(const n of ['oak','pine','birch'])M['bark_'+n]=bark(n); M.rock=triplanar(new T.MeshStandardMaterial({map:tex('t/kaya.webp'),roughness:.92}),.55); veg.mats=M;
  g.updateMatrixWorld(true);
  SPEC.forEach((n,si)=>{ for(let l=0;l<2;l++){ const list=[]; g.traverse(o=>{ if(o.isMesh&&(o.name===n+l||o.parent.name===n+l||o.name.replace(/_\d+$/,'')===n+l)){ const ge=o.geometry.clone();const q=ge.attributes.position;const P=new Float32Array(q.count*3),v=new T.Vector3();for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i).applyMatrix4(o.matrixWorld).toArray(P,i*3)}ge.setAttribute('position',new T.BufferAttribute(P,3)); const cap=l?420:90, im=new T.InstancedMesh(ge,M[o.material.name],cap); im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.count=0; im.frustumCulled=false; im.castShadow=true; im.receiveShadow=true; im.setColorAt(0,new T.Color(1,1,1)); veg.g.add(im); list.push(im); } }); veg.near[si+'_'+l]=list; } });
  const at=tex('m/levha.webp',false,true);at.generateMipmaps=true; const fm=new T.MeshLambertMaterial({map:at,alphaTest:.4,side:T.DoubleSide}); fm.onBeforeCompile=s=>{s.uniforms.uNear=veg.uNear={value:G.q.tree1};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aS;uniform float uNear;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2((uv.x+aS)/6.,uv.y);').replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(position.x*.9,.9,position.z*.9));').replace('#include <begin_vertex>','#include <begin_vertex>\nif(distance(instanceMatrix[3].xz,cameraPosition.xz)<uNear)transformed*=0.;');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=1.25;')};
  veg.fm=fm; const fg=new T.BufferGeometry();const w=.3333; fg.setAttribute('position',new T.Float32BufferAttribute([-w,0,0,w,0,0,w,1,0,-w,1,0, 0,0,-w,0,0,w,0,1,w,0,1,-w],3));fg.setAttribute('uv',new T.Float32BufferAttribute([.01,.505,.99,.505,.99,.995,.01,.995,.01,.005,.99,.005,.99,.495,.01,.495],2));fg.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(24).fill(.57),3));fg.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);veg.fg=fg; scene.add(veg.g); }
export function triplanar(m,k){ m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTp,vTn;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvTp=(modelMatrix*q).xyz;vec3 n=objectNormal;\n#ifdef USE_INSTANCING\nn=mat3(instanceMatrix)*n;\n#endif\nvTn=normalize(mat3(modelMatrix)*n);}');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTp,vTn;').replace('#include <map_fragment>',`vec3 bw=pow(abs(vTn),vec3(4.));bw/=bw.x+bw.y+bw.z;vec3 q=vTp*${k.toFixed(3)};vec4 tx=texture2D(map,q.zy)*bw.x+texture2D(map,q.xz)*bw.y+texture2D(map,q.xy)*bw.z;diffuseColor*=tx;`)};m.customProgramCacheKey=()=>'tri'+k;return m; }
function makeTile(tx,tz){ const r=rng(tx*7349+tz*9151+5),L=[],id=tx+'_'+tz; const x0=tx*TILE,z0=tz*TILE,n=Math.floor(TILE*TILE/70);
  for(let i=0;i<n;i++){ const x=x0+r()*TILE,z=z0+r()*TILE,a=r(),b=r(),c=r(),e=r(); if(Math.abs(x)>HALF-30||Math.abs(z)>HALF-30)continue; const k=idx(x,z),R=REGIONS[D.RG[k]]; let sp; const rocky=D.L[k*8+3]+D.L[k*8+6]*.4+20; if(a<D.TR[k]/255*.9)sp=MIX[R.id][Math.floor(b*MIX[R.id].length)]; else if(a>1-.02-rocky/255*.05&&D.TR[k]+rocky>25&&D.F[k]<60)sp=6+Math.floor(b*3); else continue;
    const y=height(x,z); if(y<2.2)continue; const sl=slope(x,z); if(sp<6&&sl>.85)continue; const s=sp>=6?.5+c*c*2.6:.7+c*.65; const t=TINT[R.id],f=.8+e*.4; L.push({i,x,y:y-(sp>=6?.15*s:.12),z,sp,s,ro:e*6.28,c:sp>=6?[f*(R.id==='kul'?.4:1),f*(R.id==='kul'?.36:1),f*(R.id==='kul'?.36:1)]:[t[0]*f,t[1]*f,t[2]*f],id:id+'_'+i}); }
  const F=L.filter(t=>t.sp<6&&t.sp!==4); let im=null; if(F.length){ im=new T.InstancedMesh(veg.fg.clone(),veg.fm,F.length); const S=new Float32Array(F.length),m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),sv=new T.Vector3(),c=new T.Color(),up=new T.Vector3(0,1,0); F.forEach((t,k)=>{const h=HT[t.sp]*t.s;m.compose(v.set(t.x,t.y,t.z),q.setFromAxisAngle(up,t.ro),sv.set(h,h,h));im.setMatrixAt(k,m);im.setColorAt(k,c.setRGB(...t.c));S[k]=t.sp;t.k=k}); im.geometry.setAttribute('aS',new T.InstancedBufferAttribute(S,1)); im.computeBoundingSphere(); im.matrixAutoUpdate=false; veg.g.add(im); }
  return {L,im,far:F}; }
const _m=new T.Matrix4(),_q=new T.Quaternion(),_v=new T.Vector3(),_s=new T.Vector3(),_c=new T.Color(),_up=new T.Vector3(0,1,0),_f=new T.Frustum(),_sp=new T.Sphere();
export const nearProps=[]; let vf=0,lastTiles=0;
export function hideFar(t){ const [a,b]=t.id.split('_').map(Number),T0=veg.tiles.get(a+','+b); if(T0?.im&&t.k!==undefined){T0.im.setMatrixAt(t.k,_m.makeScale(0,0,0));T0.im.instanceMatrix.needsUpdate=true} }
function updateVeg(cam,force){ const px=cam.position.x,pz=cam.position.z,q=G.q; veg.uNear&&(veg.uNear.value=q.tree1); const R=Math.ceil(q.treeF/TILE),cx=Math.floor(px/TILE),cz=Math.floor(pz/TILE); let built=0;
  for(let r=0;r<=R;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){ if(Math.max(Math.abs(a),Math.abs(b))!==r)continue; const k=(cx+a)+','+(cz+b); if(!veg.tiles.has(k)){ if(!force&&built>=1)continue; if(Math.abs((cx+a+.5)*TILE)>HALF+TILE||Math.abs((cz+b+.5)*TILE)>HALF+TILE)continue; built++; const t=makeTile(cx+a,cz+b); t.x=cx+a;t.z=cz+b;veg.tiles.set(k,t); for(const e of t.L)if(veg.cut.has(e.id))hideFar(e); } }
  for(const [k,t] of veg.tiles){const d=Math.max(Math.abs(t.x-cx),Math.abs(t.z-cz));if(d>R+1){if(t.im){veg.g.remove(t.im);t.im.geometry.dispose();t.im.dispose()}veg.tiles.delete(k)}}
  if(!force&&vf++%5)return; _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)); const cnt={}; nearProps.length=0; const T1=q.tree1+6;
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){ const t=veg.tiles.get((cx+a)+','+(cz+b)); if(!t)continue; for(const e of t.L){ const dx=e.x-px,dz=e.z-pz,d2=dx*dx+dz*dz; if(d2>T1*T1||veg.cut.has(e.id))continue; if(d2<400)nearProps.push(e); if(veg.blocks(e.x,e.z))continue; const d=Math.sqrt(d2),h=HT[e.sp]*e.s; if(d>q.sr*.7){_sp.center.set(e.x,e.y+h*.5,e.z);_sp.radius=h*.8+3;if(!_f.intersectsSphere(_sp))continue} if(e.sp===4&&d>70)continue;
      const l=d<q.tree0*(e.sp>=6?.7:1)?0:1,key=e.sp+'_'+l,L=veg.near[key]; let n=cnt[key]||0; if(!L.length||n>=L[0].instanceMatrix.count)continue; _m.compose(_v.set(e.x,e.y,e.z),_q.setFromAxisAngle(_up,e.ro),_s.setScalar(e.s)); _c.setRGB(...e.c); for(const im of L){im.setMatrixAt(n,_m);im.setColorAt(n,_c)} cnt[key]=n+1; } }
  for(const k in veg.near)for(const im of veg.near[k]){im.count=cnt[k]||0;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.visible=im.count>0} }

/* ---------------- Çimen ---------------- */
const GC=8, grass={map:new Map(),pool:[],g:new T.Group()};
function tuft(bl,sg,sp){ const P=[],NN=[],C=[],I=[];const r=rng(bl*31+sg);for(let b=0;b<bl;b++){const a=r()*6.28,d=Math.sqrt(r())*sp,x=Math.cos(a)*d,z=Math.sin(a)*d,h=.3+r()*.42,w=.02+r()*.018,la=r()*6.28,ln=.08+r()*.2,o=P.length/3;const dx=Math.cos(la+1.57)*w,dz=Math.sin(la+1.57)*w;for(let s=0;s<=sg;s++){const t=s/sg,bx=x+Math.cos(la)*ln*t*t,bz=z+Math.sin(la)*ln*t*t,k=1-t*.9;P.push(bx-dx*k,h*t,bz-dz*k,bx+dx*k,h*t,bz+dz*k);NN.push(0,1,0,0,1,0);const g=.3+.8*t+(r()-.5)*.12;C.push(g,g,g*.85,g,g,g*.85);if(s<sg)I.push(o+s*2,o+s*2+1,o+s*2+2,o+s*2+1,o+s*2+3,o+s*2+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(NN,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}
function initGrass(scene){ grass.geo=[tuft(16,3,.42),tuft(10,1,.5)]; const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}); m.onBeforeCompile=s=>{s.uniforms.uTime=G.time;s.uniforms.uR=grass.uR={value:G.q.grass};s.uniforms.uP=grass.uP={value:new T.Vector3()};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime,uR;uniform vec3 uP;').replace('#include <begin_vertex>',`#include <begin_vertex>
    {vec3 ip=instanceMatrix[3].xyz;float d=distance(ip.xz,cameraPosition.xz);transformed.y*=1.-smoothstep(uR*.6,uR,d);float w=sin(uTime*1.7+ip.x*.35+ip.z*.22)*.5+sin(uTime*4.1+ip.x*1.3+position.x*4.)*.22;float t=position.y*position.y*1.7;transformed.xz+=vec2(w,w*.7)*t*.55;vec2 pd=ip.xz-uP.xz;float pl=length(pd);if(pl<1.1){transformed.xz+=pd/max(pl,.1)*(1.1-pl)*position.y*1.1;transformed.y*=.45+.5*pl/1.1;}}`)
    .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}; grass.m=m; scene.add(grass.g); }
function fillGrass(o,cx,cz){ const r=rng(cx*911+cz*3571+77),x0=cx*GC,z0=cz*GC,n=Math.floor(125*G.q.gden),im=o; let k=0; const c=new T.Color();
  for(let i=0;i<n;i++){ const x=x0+r()*GC,z=z0+r()*GC,a=r(),b=r(),e=r(); const w=bil(D.L,x,z,8,0)+bil(D.L,x,z,8,1)*.45,dirt=bil(D.L,x,z,8,2),reg=REGIONS[D.RG[idx(x,z)]].id; if(a*255>w-dirt*.75+30*(vn(x*.2,z*.2)-.4))continue; const y=height(x,z); if(y<2.1||y<riverLevel(x,z)+.25||veg.blocks(x,z))continue; const fl=e>.93&&(reg==='kovan'||reg==='tepe'||reg==='elf'&&e>.97); const s=(.75+b*.85)*(reg==='kaplan'||reg==='batak'?1.35:1)*(vn(x*.13,z*.13)*.7+.6);
    _m.compose(_v.set(x,y-.03,z),_q.setFromAxisAngle(_up,b*6.28),_s.set(1,s,1)); im.setMatrixAt(k,_m); let t=bil(D.C,x,z,3,0)/255,g=bil(D.C,x,z,3,1)/255,bl=bil(D.C,x,z,3,2)/255;const f=.9+e*.6;t=(t*t*1.5+t*.35);g=g*g*1.5+g*.35;bl=bl*bl*1.4+bl*.2; if(fl){const p=[[.95,.75,.12],[.85,.3,.55],[.9,.9,.85],[.5,.35,.85]][Math.floor(b*4)];c.setRGB(...p)}else c.setRGB(t*f,g*f,bl*f); im.setColorAt(k,c); k++; }
  im.count=k; im.instanceMatrix.needsUpdate=true; if(im.instanceColor)im.instanceColor.needsUpdate=true; im.boundingSphere=new T.Sphere(new T.Vector3(x0+GC/2,height(x0+GC/2,z0+GC/2),z0+GC/2),9); }
function updateGrass(p,cam){ const R=G.q.grass,cx=Math.floor(cam.position.x/GC),cz=Math.floor(cam.position.z/GC),n=Math.ceil(R/GC); grass.uR&&(grass.uR.value=R,grass.uP.value.copy(p)); let b=0;
  for(const [k,o] of grass.map){const d=Math.hypot((o.cx-cx)*GC,(o.cz-cz)*GC);if(d>R+GC*1.5){o.im.visible=false;grass.pool.push(o.im);grass.map.delete(k)}else{const g=grass.geo[d<R*.42?0:1];if(o.im.geometry!==g)o.im.geometry=g}}
  for(let r=0;r<=n;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){ if(Math.max(Math.abs(i),Math.abs(j))!==r||Math.hypot(i,j)*GC>R+4)continue; const k=(cx+i)+','+(cz+j); if(grass.map.has(k))continue; if(b>=5)return; b++; let im=grass.pool.pop(); if(!im){im=new T.InstancedMesh(grass.geo[1],grass.m,Math.floor(125*1.15)+1);im.setColorAt(0,_c.setRGB(1,1,1));im.receiveShadow=true;im.matrixAutoUpdate=false;grass.g.add(im)} im.visible=true; fillGrass(im,cx+i,cz+j); grass.map.set(k,{im,cx:cx+i,cz:cz+j}); } }
export function refreshGrass(x,z,r=12){ for(const [k,o] of grass.map)if(Math.hypot((o.cx+.5)*GC-x,(o.cz+.5)*GC-z)<r+GC){o.im.visible=false;grass.pool.push(o.im);grass.map.delete(k)} }

/* ---------------- Su ---------------- */
function waveTex(){ const s=128,d=new Uint8Array(s*s*4),h=(x,z)=>{let v=0,a=.5,f=4;for(let o=0;o<4;o++){const X=x/s*f,Z=z/s*f,i=Math.floor(X),j=Math.floor(Z);let u=X-i,w=Z-j;u=u*u*(3-2*u);w=w*w*(3-2*w);const g=(p,q)=>h2((p%f+f)%f+o*50,(q%f+f)%f);v+=a*((g(i,j)*(1-u)+g(i+1,j)*u)*(1-w)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*w);a*=.5;f*=2}return v};for(let z=0;z<s;z++)for(let x=0;x<s;x++){const q=(z*s+x)*4,a=(h(x+1,z)-h(x-1,z))*7,b=(h(x,z+1)-h(x,z-1))*7;d[q]=(a*.5+.5)*255;d[q+1]=(b*.5+.5)*255;d[q+2]=h(x,z)*255;d[q+3]=255}const t=new T.DataTexture(d,s,s);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t }
const water={};
function initWater(scene){ const hd=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){hd[i*4]=cl((D.H[i]+20)/25*255,0,255);hd[i*4+3]=255}const ht=new T.DataTexture(hd,N,N);ht.magFilter=ht.minFilter=T.LinearFilter;ht.needsUpdate=true; const un={uW:{value:waveTex()},uH:{value:ht},uTime:G.time,uSun:{value:G.sun},uSunC:G.sunC,uSky:G.skyC,uHz:G.hzC,uFd:G.fogD}; water.u=un;
  const mk=river=>new T.ShaderMaterial({uniforms:un,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`attribute vec2 fl;varying vec3 vW;varying vec2 vF;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vF=${river?'fl':'vec2(0.)'};gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`uniform sampler2D uW,uH;uniform float uTime,uFd;uniform vec3 uSun,uSunC,uSky,uHz;varying vec3 vW;varying vec2 vF;void main(){vec3 V=normalize(cameraPosition-vW);float D=distance(cameraPosition,vW);
    ${river?'vec2 a=vec2(vF.x*.9,vF.y*.055-uTime*.16),b=vec2(vF.x*1.7+.3,vF.y*.12-uTime*.27);':'vec2 a=vW.xz*.05+uTime*vec2(.012,.02),b=vW.xz*.13-uTime*vec2(.03,.013);'}
    vec4 p=texture2D(uW,a),q=texture2D(uW,b);vec2 g=(p.xy+q.xy-1.);float fd=1./(1.+D*.006);vec3 n=normalize(vec3(g.x*.55*fd,1.,g.y*.55*fd));if(!gl_FrontFacing&&false)n=-n;
    float fr=.03+.97*pow(1.-max(dot(n,V),0.),5.);vec3 R=reflect(-V,n);R.y=abs(R.y);vec3 sky=mix(uHz,uSky,smoothstep(0.,.55,R.y));float sp=pow(max(dot(R,uSun),0.),340.)*7.+pow(max(dot(R,uSun),0.),40.)*.22;
    ${river?'float dep=1.-vF.x*vF.x;float al=smoothstep(0.,.35,dep);float fo=smoothstep(.78,1.0,q.z*.7+p.z*.35+.42*(1.-dep)*(1.-dep))*.5;':'float h=texture2D(uH,(vW.xz+3072.)/6144.).r*25.-20.;float dep=clamp(-h/7.,0.,1.);float al=smoothstep(.0,.16,dep+.02);float fo=smoothstep(.55,.75,q.z+.3*sin(uTime*.9+h*2.2))*smoothstep(-2.2,-.2,h)*.7;'}
    float li=clamp(dot(uSunC,vec3(.33)),0.,1.);vec3 deep=mix(vec3(.05,.15,.14),vec3(.012,.055,.08),dep)*(.12+li);vec3 c=mix(deep,sky,fr)+uSunC*sp+vec3(.8,.86,.86)*fo*(.15+.7*li);float fg=1.-exp(-uFd*uFd*D*D);c=mix(c,uHz,fg);gl_FragColor=vec4(c,mix(mix(.68,.95,dep),1.,max(fr,fg))*al);
    #include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
  const sea=new T.Mesh(new T.PlaneGeometry(16000,16000).rotateX(-Math.PI/2),mk(false));sea.renderOrder=2;scene.add(sea);water.sea=sea; const rm=mk(true);
  for(const r of D.rivers)for(let s=0;s<r.length-1;s+=14){ const P=[],F=[],I=[];const e=Math.min(r.length-1,s+14);for(let i=s;i<=e;i++){const a=r[Math.max(0,i-1)],b=r[Math.min(r.length-1,i+1)],p=r[i];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const w=p.w+4;for(let k=0;k<=4;k++){const u=k/2-1;P.push(p.x-tz*w*u,p.y+.05,p.z+tx*w*u);F.push(u,i*9)}}const m=e-s;for(let i=0;i<m;i++)for(let k=0;k<4;k++){const q=i*5+k;I.push(q,q+5,q+1,q+1,q+5,q+6)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('fl',new T.Float32BufferAttribute(F,2));g.setIndex(I);const o=new T.Mesh(g,rm);o.renderOrder=1;scene.add(o)} }

/* ---------------- Gökyüzü ve ışık ---------------- */
Object.assign(G,{sunC:{value:new T.Color(1,1,1)},skyC:{value:new T.Color(.2,.4,.8)},hzC:{value:new T.Color(.7,.8,.9)},fogD:{value:.0009},night:{value:0}});
const sky={}; export const lights=sky;
function initSky(scene,R){ const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uSun:{value:G.sun},uSunC:G.sunC,uSky:G.skyC,uHz:G.hzC,uTime:G.time,uN:G.night},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 d;uniform vec3 uSun,uSunC,uSky,uHz;uniform float uTime,uN;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.02+13.;a*=.5;}return s;}
   void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(uHz,uSky,pow(smoothstep(-.02,.75,y),.65));float s=max(dot(v,uSun),0.);c+=uSunC*(pow(s,1400.)*28.+pow(s,60.)*.28+pow(s,7.)*.13);
   if(uN>.05&&y>.02){vec2 q=v.xz/(v.y+.35)*150.;float st=h(floor(q));c+=vec3(.8,.85,1.)*step(.996,st)*smoothstep(.45,.1,length(fract(q)-.5))*uN*smoothstep(.02,.3,y);}
   if(y>.015){vec2 p=v.xz/(v.y+.09)*1.05+uTime*.004;float f=fb(p*1.2+fb(p*2.3)*.7);float k=smoothstep(.47,.78,f);float sh=fb(p*1.2+uSun.xz*.22);vec3 cc=mix(uHz*.62+.06*uSunC,uSunC*.55+uHz*.55,smoothstep(.75,.3,sh));cc+=uSunC*pow(s,10.)*.4;c=mix(c,cc,k*.88*smoothstep(.015,.16,y));}
   gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}); const dome=new T.Mesh(new T.SphereGeometry(1,24,16),m);dome.frustumCulled=false;dome.renderOrder=-1;scene.add(dome);
  const sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;scene.add(sun,sun.target);const hemi=new T.HemisphereLight(0xffffff,0x665544,.7);scene.add(hemi); scene.fog=new T.FogExp2(0xffffff,.0009); Object.assign(sky,{dome,sun,hemi,scene,R,pm:new T.PMREMGenerator(R),es:new T.Scene(),last:-1}); sky.d2=new T.Mesh(dome.geometry,new T.ShaderMaterial({...m,side:T.BackSide,uniforms:m.uniforms,vertexShader:m.vertexShader,fragmentShader:m.fragmentShader.replace('pow(s,1400.)*28.','0.').replace('#include <tonemapping_fragment>\n#include <colorspace_fragment>','')}));sky.d2.frustumCulled=false;sky.es.add(sky.d2);shadowQ(); }
export function shadowQ(){ const s=sky.sun.shadow,q=G.q;s.mapSize.set(q.shadow,q.shadow);s.map?.dispose();s.map=null;const c=s.camera;c.left=c.bottom=-q.sr;c.right=c.top=q.sr;c.near=1;c.far=260;c.updateProjectionMatrix(); }
const col=(a,b,t)=>_c.copy(a).lerp(b,t).clone(); const K={day:new T.Color(.16,.34,.68),dusk:new T.Color(.17,.2,.4),ngt:new T.Color(.006,.011,.028),hd:new T.Color(.5,.64,.8),hs:new T.Color(.92,.48,.26),hn:new T.Color(.018,.03,.06),sd:new T.Color(1,.93,.8),ss:new T.Color(1,.5,.22),mn:new T.Color(.32,.42,.62)};
const rf=new T.Color(.62,.74,.8);
export function updateSky(tod,p,dt){ // tod: 0..1 (0.5 öğle)
  const a=(tod-.25)*Math.PI*2,alt=Math.sin(a); const day=ss(-.06,.22,alt),dusk=ss(-.18,.02,alt)*ss(.42,.08,alt); const moon=alt<-.03; const v=G.sun.set(Math.cos(a)*.8,Math.abs(alt)*.9+.06,.38+.2*Math.cos(a)).normalize();
  const r=REGIONS[regionAt(p.x,p.z)]; rf.lerp(_c.set(r.fog),Math.min(1,dt*.4)); G.skyC.value.copy(col(K.ngt,K.day,day)).lerp(K.dusk,dusk*.6); const hd=K.hd.clone().lerp(rf,.55); G.hzC.value.copy(col(K.hn,hd,day)).lerp(K.hs,dusk*.55); G.sunC.value.copy(moon?K.mn:col(K.ss,K.sd,ss(.02,.35,alt))).multiplyScalar(moon?.16:ss(-.03,.12,alt)); G.night.value=1-day;
  const thick={batak:2.1,ag:2.3,kul:1.9,kaplan:1.35}[r.id]||1; const td=.00052*thick; G.fogD.value+=(td-G.fogD.value)*Math.min(1,dt*.4); sky.scene.fog.density=G.fogD.value; sky.scene.fog.color.copy(G.hzC.value);
  sky.sun.color.copy(moon?K.mn:col(K.ss,K.sd,ss(.02,.35,alt))); sky.sun.intensity=moon?.75:4.1*ss(-.02,.14,alt)+.02; sky.hemi.intensity=.2+.25*day; sky.hemi.color.copy(G.skyC.value).lerp(_c.set(0xffffff),.45); sky.hemi.groundColor.set(0x5a4c3c);
  const s=G.q.sr/sky.sun.shadow.mapSize.x*2*4; const x=Math.round(p.x/s)*s,z=Math.round(p.z/s)*s,y=Math.round(p.y); sky.sun.target.position.set(x,y,z); sky.sun.position.set(x+v.x*130,y+v.y*130,z+v.z*130); sky.sun.target.updateMatrixWorld();
  const k=Math.floor(tod*40)+'_'+r.id; if(k!==sky.last){sky.last=k;const rt=sky.pm.fromScene(sky.es,.04);sky.env?.dispose();sky.env=rt;sky.scene.environment=rt.texture;sky.scene.environmentIntensity=.5} }
export async function init(scene,R,loader,prog){ await generate(p=>prog(p*.6)); initSky(scene,R); await initTerrain(scene); prog(.7); await initVeg(scene,loader); initGrass(scene); initWater(scene); prog(.8); }
export function update(cam,p,force){ updateTerrain(cam,force);updateVeg(cam,force);updateGrass(p,cam);water.sea.position.set(Math.round(cam.position.x/50)*50,0,Math.round(cam.position.z/50)*50); }
export const stats=()=>({chunks:terrain.n,tiles:veg.tiles.size,grass:grass.map.size});
export function setQuality(n){ G.q=QUAL[n]; if(sky.sun)shadowQ(); for(const [k,o] of grass.map){o.im.visible=false;grass.pool.push(o.im);grass.map.delete(k)} }
