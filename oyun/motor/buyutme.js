// Boz Motor · Görüntü büyütme: AMD FidelityFX Super Resolution'ın (FSR) WebGL 2 uyarlaması.
// FSR 3.1: zamansal büyütme (hareket + açığa çıkma, ışık değişimi, ince ayrıntı kilidi, Lanczos birikim, RCAS). FSR 1: EASU + RCAS.
// FSR telif: (c) 2021-2023 Advanced Micro Devices, Inc., MIT. Zamansal düzen @pmndrs/upscaler'dan (c) 2026 Dennis Smolek, MIT. Bkz. lib/fsr-lisans.txt
import * as T from 'three';
export const YONTEM = { fsr3: 'AMD FSR 3.1', fsr1: 'AMD FSR 1', boz: 'Boz Motor' };
/* AMD'nin yayımladığı büyütme oranları */
export const ORAN = { native: 1, q: 1 / 1.5, b: 1 / 1.7, p: 1 / 2, u: 1 / 3 };
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b) } return r };
/* Seğirtme: oran büyüdükçe daha çok adım gerekir (8 x oran²) */
export const adimSay = oran => Math.max(8, Math.round(8 / (oran * oran))); export const segir = (kare, oran) => { const i = kare % adimSay(oran) + 1; return [halton(i, 2) - .5, halton(i, 3) - .5] };
const U = v => ({ value: v }), V2 = () => U(new T.Vector2()), VS = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
const M = (fs, un) => new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VS, fragmentShader: 'precision highp float;varying vec2 u;\n' + fs, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false });
const RENK = `vec3 t1(vec3 c){return c/(1.+max(max(c.r,c.g),max(c.b,0.)));}vec3 t2(vec3 c){return c/(1.-min(max(max(c.r,c.g),max(c.b,0.)),.996));}
 vec3 yc(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 rg(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}\n`;
let S = null;
function kur() { S = {};
  // 1 · en yakın derinliği yayar, hareketi ve daha önce örtülü kalan yerleri bulur
  S.har = M(`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform sampler2D tC,tP;uniform vec2 lo,j,pj;uniform mat4 iP,iV,pPV;uniform vec3 cp,pcp;uniform float rst;
   void main(){ivec2 p=ivec2(gl_FragCoord.xy),mx=ivec2(lo)-1;vec4 c0=texelFetch(tC,p,0);float d=1e9,uz=0.;ivec2 b=p;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 q=clamp(p+ivec2(x,y),ivec2(0),mx);float z=texelFetch(tC,q,0).a;if(z<d){d=z;b=q;}uz=max(uz,z);}
    vec2 un=(vec2(b)+.5+j)/lo;vec4 v=iP*vec4(un*2.-1.,1.,1.);vec3 w=cp+normalize((iV*vec4(v.xyz/v.w,0.)).xyz)*d;vec4 q=pPV*vec4(w,1.);vec2 m=q.w>0.?un-(q.xy/q.w*.5+.5):vec2(9.);float re=min(uz-d,d*.25);
    vec2 pu=(vec2(p)+.5+j)/lo-m;float ac=1.,oy=1.;
    if(rst<.5&&all(greaterThan(pu,vec2(0.)))&&all(lessThan(pu,vec2(1.)))){float e=length(w-pcp),gv=0.,ya=9.;vec2 s=pu*lo-.5-pj;ivec2 t=ivec2(floor(s));for(int y=0;y<2;y++)for(int x=0;x<2;x++){float z=texelFetch(tP,clamp(t+ivec2(x,y),ivec2(0),mx),0).b;float f=e-z,ge=max(e*.012+.01,re);gv=max(gv,f>0.?clamp(ge/f,0.,1.):1.);ya=min(ya,max(0.,abs(f)-re)/max(e,.1));}ac=1.-gv;oy=smoothstep(.0012,.005,ya);}
    vec3 c=min(max(c0.rgb,0.),vec3(60.));c=c/(1.+max(c.r,max(c.g,c.b)));o0=vec4(m,d,re);o1=vec4(ac,oy,dot(c,vec3(.2126,.7152,.0722)),1.);}`, { tC: U(null), tP: U(null), lo: V2(), j: V2(), pj: V2(), iP: U(new T.Matrix4()), iV: U(new T.Matrix4()), pPV: U(new T.Matrix4()), cp: U(new T.Vector3()), pcp: U(new T.Vector3()), rst: U(1) });
  // 2 · geçmişle birleştirir
  S.bir = M(RENK + `layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform sampler2D tC,tM,tK,tKp,tH,tL;uniform vec2 lo,hi,j;uniform float rst;const float EN=10.;
   float lz(float x){x=abs(x);if(x<1e-4)return 1.;if(x>=2.)return 0.;float p=3.14159265*x;return 2.*sin(p)*sin(p*.5)/(p*p);}
   vec4 gec(vec2 q){vec2 p=q*hi,c=floor(p-.5)+.5,f=p-c;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),wa=w1+w2;vec2 a=(c-1.)/hi,b=(c+w2/wa)/hi,d=(c+2.)/hi;
    vec4 r=texture(tH,vec2(a.x,b.y))*w0.x*wa.y+texture(tH,vec2(b.x,a.y))*wa.x*w0.y+texture(tH,b)*wa.x*wa.y+texture(tH,vec2(d.x,b.y))*w3.x*wa.y+texture(tH,vec2(b.x,d.y))*wa.x*w3.y;r/=w0.x*wa.y+wa.x*w0.y+wa.x*wa.y+w3.x*wa.y+wa.x*w3.y;
    ivec2 t=ivec2(c-.5),mx=ivec2(hi)-1;vec3 A=texelFetch(tH,clamp(t,ivec2(0),mx),0).rgb,B=texelFetch(tH,clamp(t+ivec2(1,0),ivec2(0),mx),0).rgb,C=texelFetch(tH,clamp(t+ivec2(0,1),ivec2(0),mx),0).rgb,D=texelFetch(tH,clamp(t+1,ivec2(0),mx),0).rgb;return vec4(clamp(r.rgb,min(min(A,B),min(C,D)),max(max(A,B),max(C,D))),max(r.a,0.));}
   void main(){ivec2 mx=ivec2(lo)-1;vec2 s=u*lo-.5-j;ivec2 b=ivec2(floor(s+.5)),rc=clamp(b,ivec2(0),mx);vec4 mo=texelFetch(tM,rc,0);vec4 k=texelFetch(tK,rc,0);
    vec3 cs=vec3(0.),m1=vec3(0.),m2=vec3(0.),mn=vec3(9.),mxx=vec3(-9.);float ws=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 q=b+ivec2(x,y);vec2 d=s-vec2(q);float w=lz(d.x)*lz(d.y);vec3 c=yc(t1(max(texelFetch(tC,clamp(q,ivec2(0),mx),0).rgb,0.)));cs+=c*w;ws+=w;m1+=c;m2+=c*c;mn=min(mn,c);mxx=max(mxx,c);}
    vec3 cy=clamp(cs/max(ws,1e-4),mn,mxx),cur=rg(cy);vec2 dh=(s-vec2(b))*hi/lo;float gv=max(exp(-1.5*dot(dh,dh)),.06);vec2 pu=u-mo.xy;
    if(rst>.5||any(lessThan(pu,vec2(0.)))||any(greaterThan(pu,vec2(1.)))){o0=vec4(cur,gv/EN);o1=vec4(0.);return;}
    vec4 h=gec(pu);float n=h.a*EN,ac=k.r;vec3 mean=m1/9.,va=max(m2/9.-mean*mean,vec3(0.));float ko=mxx.x-mn.x;
    // ışık değişimi: 8x8 blokların ortalama parlaklığı geçmişle karşılaştırılır
    float la=textureLod(tK,u,3.).b,lb=textureLod(tKp,pu,3.).b,is=smoothstep(.0,.35,abs(la-lb)/max(max(la,lb),.02)-.1)*(1.-ac);
    // kilit: tel, dal, çit gibi ince ve kararlı ayrıntı kırpılmaktan korunur
    vec4 L=texture(tL,pu);float gu=smoothstep(.6,2.,abs(cy.x-mean.x)/max(sqrt(va.x),1e-3))*smoothstep(.02,.12,ko),kl=L.r<.05?cy.x:L.g,li=L.r+(gu>.1?.5*gu:-.08);li=clamp(li*(1.-ac)*(1.-smoothstep(max(ko,1e-3),max(ko,1e-3)*2.,abs(cy.x-kl))),0.,1.)*(1.-k.g*.8);
    float mv=length(mo.xy*lo),du=8.*(1.-smoothstep(.05,.5,mv))*clamp(h.a,0.,1.)*(1.-ac)*(1.-is)*(1.-k.g)*smoothstep(2.,9.,mo.z);
    vec3 ex=sqrt(va)*(1.+li*12.+du),hy=yc(h.rgb),dr=hy-mean,q=(ex+1e-6)/max(abs(dr),vec3(1e-6));vec3 hr=rg(mean+dr*min(1.,min(q.x,min(q.y,q.z))));
    n*=(1.-ac)*(1.-.75*is*(1.-li));n=min(n,mix(EN,2.5,k.g));float yn=min(n+gv,EN),a=clamp(gv/(n+gv)*(1.-.5*li),.004,1.);o0=vec4(clamp(mix(hr,cur,a),0.,.996),yn/EN);o1=vec4(li,kl,is,ac);}`, { tC: U(null), tM: U(null), tK: U(null), tKp: U(null), tH: U(null), tL: U(null), lo: V2(), hi: V2(), j: V2(), rst: U(1) });
  // EASU: kenar yönüne göre uzayan 12 örnekli Lanczos
  S.easu = M(RENK + `layout(location=0) out vec4 o0;uniform sampler2D tC;uniform vec2 lo;float lm(vec3 c){return c.b*.5+c.r*.5+c.g;}
   void es(inout vec2 dir,inout float len,float w,float a,float b,float c,float d,float e){float x=d-b,lx=clamp(abs(x)/max(max(abs(d-c),abs(c-b)),1.5e-5),0.,1.),y=e-a,ly=clamp(abs(y)/max(max(abs(e-c),abs(c-a)),1.5e-5),0.,1.);dir+=vec2(x,y)*w;len+=(lx*lx+ly*ly)*w;}
   void tp(inout vec3 aC,inout float aW,vec2 of,vec2 dir,vec2 l2,float lob,float clp,vec3 c){vec2 v=vec2(of.x*dir.x+of.y*dir.y,-of.x*dir.y+of.y*dir.x)*l2;float d2=min(dot(v,v),clp),wB=.4*d2-1.,wA=lob*d2-1.;float w=(1.5625*wB*wB-.5625)*wA*wA;aC+=c*w;aW+=w;}
   vec3 t(ivec2 p){return t1(max(texelFetch(tC,clamp(p,ivec2(0),ivec2(lo)-1),0).rgb,0.));}
   void main(){vec2 pp=u*lo-.5,fp=floor(pp),f=pp-fp;ivec2 i=ivec2(fp);vec3 B=t(i+ivec2(0,-1)),C=t(i+ivec2(1,-1)),E=t(i+ivec2(-1,0)),F=t(i),G=t(i+ivec2(1,0)),H=t(i+ivec2(2,0)),I=t(i+ivec2(-1,1)),J=t(i+ivec2(0,1)),K=t(i+ivec2(1,1)),L=t(i+ivec2(2,1)),N=t(i+ivec2(0,2)),O=t(i+ivec2(1,2));
    float b=lm(B),c=lm(C),e=lm(E),ff=lm(F),g=lm(G),h=lm(H),ii=lm(I),j=lm(J),k=lm(K),l=lm(L),n=lm(N),o=lm(O);vec2 dir=vec2(0.);float len=0.;es(dir,len,(1.-f.x)*(1.-f.y),b,e,ff,g,j);es(dir,len,f.x*(1.-f.y),c,ff,g,h,k);es(dir,len,(1.-f.x)*f.y,ff,ii,j,k,n);es(dir,len,f.x*f.y,g,j,k,l,o);
    float r=dot(dir,dir);dir=r<1./32768.?vec2(1.,0.):dir/sqrt(r);len*=.5;len*=len;float st=dot(dir,dir)/max(abs(dir.x),abs(dir.y));vec2 l2=vec2(1.+(st-1.)*len,1.-.5*len);float lob=.5-.29*len,clp=1./lob;vec3 aC=vec3(0.);float aW=0.;
    tp(aC,aW,vec2(0,-1)-f,dir,l2,lob,clp,B);tp(aC,aW,vec2(1,-1)-f,dir,l2,lob,clp,C);tp(aC,aW,vec2(-1,0)-f,dir,l2,lob,clp,E);tp(aC,aW,-f,dir,l2,lob,clp,F);tp(aC,aW,vec2(1,0)-f,dir,l2,lob,clp,G);tp(aC,aW,vec2(2,0)-f,dir,l2,lob,clp,H);tp(aC,aW,vec2(-1,1)-f,dir,l2,lob,clp,I);tp(aC,aW,vec2(0,1)-f,dir,l2,lob,clp,J);tp(aC,aW,vec2(1,1)-f,dir,l2,lob,clp,K);tp(aC,aW,vec2(2,1)-f,dir,l2,lob,clp,L);tp(aC,aW,vec2(0,2)-f,dir,l2,lob,clp,N);tp(aC,aW,vec2(1,2)-f,dir,l2,lob,clp,O);
    o0=vec4(clamp(aC/aW,min(min(F,G),min(J,K)),max(max(F,G),max(J,K))),1.);}`, { tC: U(null), lo: V2() });
  // RCAS: yerel karşıtlığın kaldıracağı kadar netleştirir; sonra HDR'ye geri açar
  S.rcas = M(RENK + `layout(location=0) out vec4 o0;uniform sampler2D tC;uniform vec2 hi;uniform float con;float lm(vec3 c){return c.b*.5+c.r*.5+c.g;}vec3 t(ivec2 p){return texelFetch(tC,clamp(p,ivec2(0),ivec2(hi)-1),0).rgb;}
   void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec3 b=t(p+ivec2(0,-1)),d=t(p+ivec2(-1,0)),e=t(p),f=t(p+ivec2(1,0)),h=t(p+ivec2(0,1));vec3 mn=min(min(b,d),min(f,h)),mx=max(max(b,d),max(f,h));vec3 a=min(mn,e)/max(4.*mx,vec3(1e-5)),c=(1.-max(mx,e))/min(4.*mn-4.,vec3(-1e-5)),lb=max(-a,c);float l=max(-.1875,min(max(lb.r,max(lb.g,lb.b)),0.))*con;
    float bl=lm(b),dl=lm(d),el=lm(e),fl=lm(f),hl=lm(h),nz=abs(.25*(bl+dl+fl+hl)-el)/max(max(max(bl,dl),max(el,max(fl,hl)))-min(min(bl,dl),min(el,min(fl,hl))),1.5e-5);l*=1.-.5*clamp(nz,0.,1.);
    o0=vec4(t2(max((l*(b+d+f+h)+e)/(4.*l+1.),0.)),1.);}`, { tC: U(null), hi: V2(), con: U(.5) }) }
let R3 = null, w, h, W, H, no = 0; const pj = new T.Vector2(), pcp = new T.Vector3();
export function birak() { if (R3) for (const k in R3) for (const t of [R3[k]].flat()) t.dispose(); R3 = null }
export function boyut(yontem, w0, h0, W0, H0) { birak(); [w, h, W, H] = [w0, h0, W0, H0]; if (yontem === 'boz') return; if (!S) kur(); const rt = (a, b, o = {}) => new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, ...o }); R3 = { son: rt(W, H) }; if (yontem === 'fsr1') { R3.ara = rt(W, H); return }
  R3.har = [0, 1].map(() => { const t = rt(w, h, { count: 2 }); t.textures[0].minFilter = t.textures[0].magFilter = T.NearestFilter; t.textures[0].generateMipmaps = false; t.textures[1].generateMipmaps = true; t.textures[1].minFilter = T.LinearMipmapLinearFilter; return t }); R3.gec = [0, 1].map(() => rt(W, H, { count: 2 })); no = 0 }
const netlik = s => s > 0 ? 2 ** (-(1 - s) * 2) : 0;
/* FSR 1: köşesi yumuşatılmış küçük kareyi tek karede büyütür */
export function fsr1(pass, girdi, keskin) { const e = S.easu.uniforms, r = S.rcas.uniforms; e.tC.value = girdi; e.lo.value.set(w, h); pass(S.easu, R3.ara); r.tC.value = R3.ara.texture; r.hi.value.set(W, H); r.con.value = netlik(keskin); pass(S.rcas, R3.son); return R3.son }
/* FSR 3.1: girdi seğirtilmiş HDR kare, a kanalında uzaklık */
export function fsr3(pass, girdi, { jx, jy, cam, pPV, taze, keskin }) { const a = S.har.uniforms, b = S.bir.uniforms, r = S.rcas.uniforms, yeni = R3.har[no], eski = R3.har[no ^ 1], g = R3.gec[no], ge = R3.gec[no ^ 1]; a.tC.value = girdi; a.tP.value = eski.textures[0]; a.lo.value.set(w, h); a.j.value.set(jx, jy); a.pj.value.copy(pj); a.iP.value.copy(cam.projectionMatrixInverse); a.iV.value.copy(cam.matrixWorld); a.pPV.value.copy(pPV); a.cp.value.copy(cam.position); a.pcp.value.copy(pcp); a.rst.value = taze ? 1 : 0; pass(S.har, yeni);
  b.tC.value = girdi; b.tM.value = yeni.textures[0]; b.tK.value = yeni.textures[1]; b.tKp.value = eski.textures[1]; b.tH.value = ge.textures[0]; b.tL.value = ge.textures[1]; b.lo.value.set(w, h); b.hi.value.set(W, H); b.j.value.set(jx, jy); b.rst.value = taze ? 1 : 0; pass(S.bir, g); r.tC.value = g.textures[0]; r.hi.value.set(W, H); r.con.value = netlik(keskin); pass(S.rcas, R3.son); pj.set(jx, jy); pcp.copy(cam.position); no ^= 1; return R3.son }
