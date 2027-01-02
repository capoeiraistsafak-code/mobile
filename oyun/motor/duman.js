// Boz Motor hacimli duman (Volumetric Smoke): her duman bir kutunun içinde adım adım ölçülür; kalınlığı, kendi gölgesi ve güneş gören yüzü olur.
import * as T from 'three';
export const EN = 8;
/** Yakındaki kaynakları seçer. K: [x, y, z, boy, koyuluk]; kimlik konumdur, böylece seçim titremez */
export const sec = (K, x, z, n, uzak = 90) => K.map(k => [Math.hypot(k[0] - x, k[2] - z), k]).filter(q => q[0] < uzak).sort((a, b) => a[0] - b[0]).slice(0, Math.max(0, n)).map(q => q[1]);
const VS = 'varying vec3 vL;varying vec3 vW;void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const FS = `precision highp sampler3D;varying vec3 vL;varying vec3 vW;uniform sampler3D uC3;uniform vec3 uSun,uSunC,uSky,uHz,uBoy,uO;uniform vec2 uRz;uniform float uTime,uFr,uTo,uGuc,uKoyu,uAt;
// dumanın o noktadaki yoğunluğu: yukarı çıktıkça genişler, rüzgârla yatar, kenarı kıvrılır
float yog(vec3 p){float t=p.y+.5;if(t<0.||t>1.)return 0.;vec2 c=uRz*pow(t,1.5)+.045*t*vec2(sin(t*9.-uTime*.9+uTo),cos(t*7.-uTime*.7+uTo*2.));float r=mix(.05,.33,pow(t,.75));float d=length(p.xz-c)/r;if(d>1.7)return 0.;vec3 q=vec3((p.xz-c)*uBoy.xz,p.y*uBoy.y*.62-uTime*(.95-.35*t))*vec3(1.,1.,1.);vec3 s=q.xzy*.17*sqrt(12./uBoy.y)+uTo;float n=texture(uC3,s).r*.62+texture(uC3,s*2.7+.3).g*.38;float k=smoothstep(1.,.25,d+(n-.45)*2.1);return k*smoothstep(0.,.05,t)*pow(1.-t,.9)*(1.15-.5*t);}
void main(){vec3 v=normalize(vW-cameraPosition),d=v/uBoy,o=(cameraPosition-uO)/uBoy;vec3 a=(-.5-o)/d,b=(.5-o)/d,lo=min(a,b),hi=max(a,b);float t0=max(max(lo.x,lo.y),max(lo.z,0.)),t1=min(hi.x,min(hi.y,hi.z));if(t1<=t0)discard;
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+uFr*5.588,vec2(.06711056,.00583715)))),st=(t1-t0)/float(ADIM),Tr=1.;vec3 L=vec3(0.),sl=uSun/uBoy;float cs=max(dot(v,uSun),0.),ph=.5+1.1*pow(cs,5.);vec3 am=mix(uHz,uSky,.35)*.95,al=mix(vec3(.62,.61,.6),vec3(.17,.155,.145),uKoyu);
 for(int i=0;i<ADIM;i++){vec3 p=o+d*(t0+st*(float(i)+j));float y=yog(p)*uGuc;if(y<.004)continue;float g=yog(p+sl*.35)+yog(p+sl*.85);float is=exp(-g*1.5*uGuc);float q=1.-exp(-y*st*2.6*pow(12./uBoy.y,2.));vec3 e=al*(uSunC*is*ph+am*(.55+.45*(p.y+.5)));e+=uAt*vec3(.9,.4,.14)*exp(-(p.y+.5)*14.);L+=Tr*q*e;Tr*=1.-q;if(Tr<.03)break;}
 float A=(1.-Tr)*smoothstep(.4,2.2,t0);if(A<.004)discard;gl_FragColor=vec4(L/(1.-Tr),A);}`;
export class Duman {
  constructor(sahne, G, uC3) {
    const geo = new T.BoxGeometry(1, 1, 1), u = v => ({ value: v }); this.G = G; this.L = [];
    for (let i = 0; i < EN; i++) { const m = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, premultipliedAlpha: false, defines: { ADIM: 12 }, uniforms: { uC3, uSun: u(G.sun), uSunC: G.sunC, uSky: G.skyC, uHz: G.hzC, uTime: G.time, uFr: G.frame, uO: u(new T.Vector3()), uBoy: u(new T.Vector3(1, 1, 1)), uRz: u(new T.Vector2()), uTo: u(0), uGuc: u(0), uKoyu: u(.3), uAt: u(0) } })); m.visible = false; m.frustumCulled = true; m.renderOrder = 4; m.castShadow = m.receiveShadow = false; sahne.add(m); this.L.push({ m, k: null, g: 0 }) }
  }
  /** K: kaynaklar, n: aynı anda en çok kaç duman, adim: bir ışının duman içindeki adım sayısı */
  adim(dt, K, x, z, n, adim) {
    const S = sec(K, x, z, Math.min(EN, n)), ad = k => k[0].toFixed(1) + '_' + k[2].toFixed(1), W = new Map(S.map(k => [ad(k), k])), G = this.G;
    for (const q of this.L) { if (q.k && !W.has(q.k)) { q.g -= dt * .8; if (q.g <= 0) { q.k = null; q.m.visible = false } } else if (q.k) { q.s = W.get(q.k); W.delete(q.k); q.g = Math.min(1, q.g + dt * .5) } }
    for (const [a, s] of W) { const q = this.L.find(q => !q.k); if (!q) break; q.k = a; q.s = s; q.g = 0 }
    const rz = Math.min(1.7, G.wind.value); for (const q of this.L) { if (!q.k) continue; const [X, Y, Z, boy, koyu = .3, at = 0] = q.s, e = boy * .62, u = q.m.material.uniforms, D = q.m.material.defines; if (D.ADIM !== adim) { D.ADIM = adim; q.m.material.needsUpdate = true }
      q.m.visible = n > 0; u.uBoy.value.set(e, boy, e); q.m.scale.copy(u.uBoy.value); u.uO.value.set(X, Y + boy / 2, Z); q.m.position.copy(u.uO.value); u.uRz.value.set(.11 * rz, .065 * rz); u.uTo.value = (X * .37 + Z * .71) % 6.28; u.uGuc.value = q.g * (1 - .45 * Math.min(1, G.yagmur.value)); u.uKoyu.value = koyu; u.uAt.value = at }
  }
  sil() { for (const q of this.L) { q.m.removeFromParent(); q.m.material.dispose() } this.L[0]?.m.geometry.dispose(); this.L = [] }
}
