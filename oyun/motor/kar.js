// Boz Motor · Kar örtüsü ve yol izleri: karlı bölgede kar yalnızca yere değil ağaca, kayaya, sura ve çatıya da tutunur;
// yollarda araba tekerlerinin açtığı oluklar görünür. İkisi de dünya haritasından bir kez hesaplanıp küçük resimlerden okunur.
import * as T from 'three';
export const karD = { value: null }, yolD = { value: null };
/** RG: bölge haritası (n×n), kar: karlı bölgelerin numaraları. Kenarı yumuşak 256×256 örtü çıkarır */
export function ortuBul(RG, n, kar, m = 256) {
  const s = n / m, a = new Float32Array(m * m), b = new Float32Array(m * m), o = new Uint8Array(m * m), K = new Set(kar);
  for (let j = 0; j < m; j++)for (let i = 0; i < m; i++)a[j * m + i] = K.has(RG[Math.floor((j + .5) * s) * n + Math.floor((i + .5) * s)]) ? 1 : 0;
  for (let t = 0; t < 2; t++) { for (let j = 0; j < m; j++)for (let i = 0; i < m; i++) { let v = 0; for (let y = -1; y < 2; y++)for (let x = -1; x < 2; x++)v += a[Math.min(m - 1, Math.max(0, j + y)) * m + Math.min(m - 1, Math.max(0, i + x))]; b[j * m + i] = v / 9 } a.set(b) }
  for (let i = 0; i < o.length; i++)o[i] = Math.round(a[i] * 255); return o
}
export const UZAK = 90;
/** Her hücreye en yakın yolun ortasına işaretli uzaklık (metre). İşaret: yolun solu -, sağı + */
export function yolBul(yollar, n, hucre, yarim, en = 16) {
  const o = new Float32Array(n * n).fill(UZAK), h = v => Math.floor((v + yarim) / hucre);
  for (const y of yollar) for (let k = 1; k < y.length; k++) {
    const [ax, az] = y[k - 1], [bx, bz] = y[k], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); if (!(l > .01) || l > 40) continue;
    for (let j = Math.max(0, h(Math.min(az, bz) - en)); j <= Math.min(n - 1, h(Math.max(az, bz) + en)); j++)for (let i = Math.max(0, h(Math.min(ax, bx) - en)); i <= Math.min(n - 1, h(Math.max(ax, bx) + en)); i++) {
      const px = (i + .5) * hucre - yarim - ax, pz = (j + .5) * hucre - yarim - az, t = Math.min(1, Math.max(0, (px * dx + pz * dz) / (l * l))), d = Math.hypot(px - dx * t, pz - dz * t); if (d > en || d >= Math.abs(o[j * n + i])) continue; o[j * n + i] = d * (px * dz - pz * dx < 0 ? -1 : 1) || 1e-3
    }
  }
  return o
}
export function kur(D, n, hucre, yarim, kar) {
  const doku = (d, m, tip) => { const t = new T.DataTexture(d, m, m, T.RedFormat, tip); t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t };
  karD.value = doku(ortuBul(D.RG, n, kar), 256, T.UnsignedByteType); karD.oku = karD.value.image.data;
  const y = yolBul(D.roads, n, hucre, yarim), h = new Uint16Array(y.length); for (let i = 0; i < y.length; i++)h[i] = T.DataUtils.toHalfFloat(y[i]); yolD.value = doku(h, n, T.HalfFloatType)
}
/** Köşe ve yüzey programlarına eklenir: karOrt(xz) 0..1. uKar: yağan karın birikmesi */
export const KARG = 'uniform sampler2D uKm;uniform float uKar;float karOrt(vec2 p){return max(uKar,smoothstep(.3,.8,textureLod(uKm,(p+3072.)/6144.,0.).r));}\n';
export const karBag = (s, G) => { s.uniforms.uKm = karD; s.uniforms.uKar = G.karU };
/** Arazi yüzeyi: rüzgârın karda bıraktığı dalgalar, parıltı, tekerlek olukları ve buz. c, gN, gR ve ws değerleri hazırken çalışır */
export const ZEMIN = `
 {float kn=max(ws[5],kr);
  if(kn>.03){diffuseColor.rgb=min(diffuseColor.rgb,vec3(.80,.82,.86));
   if(vD<170.){vec2 p=vec2(vW.x*.82+vW.z*.57,vW.z*.82-vW.x*.57);float f=smoothstep(170.,40.,vD)*kn*smoothstep(.55,.8,wN.y);vec2 a=vec2(p.x*.95+grt(p*.3)*1.6,p.y*.24),b=vec2(p.x*3.1+grt(p*.8+5.)*1.2,p.y*.8);float e=.16;
    float h0=grt(a)*.72+grt(b)*.2,hx=grt(a+vec2(e*.95,0.))*.72+grt(b+vec2(e*3.1,0.))*.2,hy=grt(a+vec2(0.,e*.24))*.72+grt(b+vec2(0.,e*.8))*.2;vec2 g=vec2(h0-hx,h0-hy)/e*.17*f;gN+=vec3(g.x*.82-g.y*.57,0.,g.x*.57+g.y*.82);
    diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.80,.87,.97),vec3(1.03,1.02,1.),smoothstep(.25,.68,h0)),f);
    if(vD<28.){float pr=step(.985,grt(floor(vW.xz*46.)*1.37+floor(vv.xz*31.)))*smoothstep(28.,6.,vD)*kn;gR+=pr*.45;diffuseColor.rgb+=pr*.35;}}}
  float yd=texture2D(uYol,(vW.xz+3072.)/6144.).r;
  if(abs(yd)<5.&&vD<130.&&kp<.6){float f=smoothstep(130.,45.,vD)*(1.-kp),ex=5.;vec2 gd=vec2(texture2D(uYol,(vW.xz+vec2(ex,0.)+3072.)/6144.).r-yd,texture2D(uYol,(vW.xz+vec2(0.,ex)+3072.)/6144.).r-yd);float gl2=length(gd);f*=smoothstep(12.,7.,gl2);gd/=max(gl2,.01);
   float dl=(grt(vW.xz*.07)-.5)*1.5,ot=0.,yn=0.;
   for(int i=0;i<2;i++){float q=yd+dl*(i==0?1.:-1.4)+(i==0?0.:.62),t=abs(q)-.74,k=(i==0?1.:.65)*(.55+.45*smoothstep(.25,.5,grt(vW.xz*.33+float(i)*9.)));t+=(grt(vW.xz*2.3)-.5)*.07;float o=1.-smoothstep(.07,.17,abs(t));ot=max(ot,o*k);yn+=-sign(t)*sign(q)*smoothstep(.05,.11,abs(t))*smoothstep(.24,.15,abs(t))*k;}
   ot*=f;gN+=vec3(gd.x,0.,gd.y)*yn*f*.34;float ko=karOrt(vW.xz);
   float ic=smoothstep(2.9,1.4,abs(yd+dl*.6))*ko*f;float bz=ic*smoothstep(.40,.62,grt(vW.xz*.55+3.)*.6+grt(vW.xz*2.1)*.4);
   vec3 ck=mix(diffuseColor.rgb,vec3(.66,.69,.74),ko*smoothstep(.36,.6,grt(vW.xz*.9)*.6+grt(vW.xz*3.7)*.4)*f*.85);diffuseColor.rgb=mix(ck,vec3(.30,.35,.42),bz*.55);diffuseColor.rgb*=1.-ot*mix(.5,.34,ko);gR=max(gR,max(bz*.66,ot*mix(.1,.5,ko)));gN*=1.-bz*.55;}
 }`;
