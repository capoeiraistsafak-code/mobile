// Boz Motor hava durumu: bulut, yağmur, kar, toz ve ortam parçacıkları (polen, ateş böceği).
import * as T from 'three';
const ka = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }, h1 = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s) };
const dal = (x, k) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h1(i, k) * (1 - u) + h1(i + 1, k) * u };
export const ACIK = { bulut: .15, yagmur: 0, kar: 0, toz: 0, sis: 0, firtina: 0 };
/** Gün ve saate göre havayı verir; kayda gerek yoktur, aynı gün aynı saatte hep aynıdır. */
export function havaDurumu(gun, saat, tip = 'ilik', tohum = 0) {
  const t = (gun - 1) * 24 + saat * 24, bas = ka(12, 20, t), n = (dal(t / 9 + tohum * 3.7, 1 + tohum) * .72 + dal(t / 3.1, 9 + tohum) * .28) * bas;
  const y = ka(.60, .76, n), o = { bulut: .12 + .88 * ka(.34, .62, n), yagmur: 0, kar: 0, toz: 0, sis: ka(.55, .8, dal(t / 13, 40 + tohum)) * bas * .5, firtina: ka(.74, .86, n) };
  if (tip === 'soguk') { o.kar = Math.max(y, .12); o.firtina = 0 } else if (tip === 'kuru') { o.toz = y; o.bulut *= .4; o.firtina = 0 } else if (tip === 'kul') { o.toz = .25 + y * .6; o.firtina *= .6 } else o.yagmur = y; return o;
}
const VS = `attribute vec4 aR;uniform vec3 uK,uV,uBox;uniform float uTime,uS,uL,uKip,uCat;varying float vA;varying vec2 vQ;varying float vP;
void main(){vec3 b=uBox;vec3 g=aR.xyz*b+uV*uTime*(.8+aR.w*.4);if(uKip>.5)g+=vec3(sin(uTime*(.5+aR.w)+aR.x*40.),sin(uTime*(.7+aR.y)+aR.z*30.)*.5,cos(uTime*(.6+aR.z)+aR.y*50.))*(uKip>2.5?1.6:.7);
vec3 w=mod(g-uK,b)-b*.5+uK;vec3 V=w-cameraPosition;float d=length(V);vQ=position.xy;vP=aR.w;vec3 q;
if(uKip<.5){vec3 y=normalize(uV),x=normalize(cross(y,V));q=w+x*position.x*uS*(1.+d*.05)+y*position.y*uL;}else{vec4 c=viewMatrix*vec4(w,1.);c.xy+=position.xy*uS*(.5+aR.w);gl_Position=projectionMatrix*c;vA=smoothstep(b.x*.5,b.x*.3,d)*smoothstep(.4,1.2,d);if(uCat>.5&&d<7.)vA=0.;return;}
vA=smoothstep(b.x*.5,b.x*.25,d)*smoothstep(.5,2.,d);if(uCat>.5&&d<7.)vA=0.;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`;
const FS = `uniform vec3 uC;uniform float uA,uKip,uTime;varying float vA,vP;varying vec2 vQ;void main(){float a=uKip<.5?(1.-abs(vQ.x)*2.)*(1.-abs(vQ.y)*2.):smoothstep(.5,uKip>1.5?.0:.2,length(vQ));if(uKip>2.5)a*=pow(max(0.,sin(uTime*(1.2+vP*2.)+vP*60.)),3.);a*=vA*uA;if(a<.004)discard;gl_FragColor=vec4(uC,a);}`;
function katman(n, kip) { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const R = new Float32Array(n * 4); for (let i = 0; i < R.length; i++)R[i] = Math.random(); g.setAttribute('aR', new T.InstancedBufferAttribute(R, 4)); g.instanceCount = 0; const u = v => ({ value: v }); const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uK: u(new T.Vector3()), uV: u(new T.Vector3(0, -1, 0)), uBox: u(new T.Vector3(40, 24, 40)), uTime: u(0), uS: u(.02), uL: u(.5), uKip: u(kip), uCat: u(0), uC: u(new T.Color()), uA: u(0) } })); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; m.userData.n = n; return m }
export class Hava {
  constructor(sahne) { this.simdi = { ...ACIK }; this.islak = 0; this.kar = 0; this.simsek = 0; this.t = 0; this.yagis = katman(9000, 0); this.tane = katman(7000, 1); this.ortam = katman(700, 2); sahne.add(this.yagis, this.tane, this.ortam); this.ilk = true }
  /** G: motorun ortak değerleri; hedef: istenen hava; q: görüntü ayarları */
  adim(dt, G, kam, hedef, q, { gece = 0, cati = false, bocek = 0, ses } = {}) {
    const s = this.simdi, k = this.ilk ? 1 : 1 - Math.exp(-dt / 14); this.ilk = false; for (const a in s) s[a] += ((hedef[a] || 0) - s[a]) * k; this.t += dt;
    this.islak += (s.yagmur > .05 ? s.yagmur * dt / 22 : -dt / 150); this.islak = Math.min(1, Math.max(0, this.islak)); this.kar += (s.kar > .3 ? dt / 60 : -dt / 200) ; this.kar = Math.min(1, Math.max(0, this.kar));
    G.bulut.value = s.bulut; G.yagmur.value = s.yagmur; G.islak.value = this.islak; G.karU.value = this.kar; G.sisY = Math.min(1.5, s.sis + s.yagmur * .45 + s.kar * .5 + s.toz * .9); G.wind.value = 1 + s.firtina * 1.6 + s.yagmur * .5 + s.toz;
    if (s.firtina > .4 && Math.random() < dt * .11 * s.firtina) { this.simsek = 1; this.gok = .4 + Math.random() * 2.2 } if (this.gok > 0) { this.gok -= dt; if (this.gok <= 0) ses?.('gok', .5 + s.firtina * .5) } this.simsek = Math.max(0, this.simsek - dt * 3.2); G.simsek.value = this.simsek * (Math.random() < .25 ? .3 : 1);
    const L = (G.sunC.value.r + G.sunC.value.g + G.sunC.value.b) / 3, hz = G.hzC.value, kur = (m, n, a, f) => { const u = m.material.uniforms, c = Math.round(Math.min(m.userData.n, n)); m.visible = c > 0 && a > .01; m.geometry.instanceCount = c; if (!m.visible) return; u.uTime.value = this.t % 3600; u.uK.value.copy(kam.position); u.uA.value = a; u.uCat.value = cati ? 1 : 0; f(u) };
    kur(this.yagis, 6000 * q.par * s.yagmur, .5 * Math.min(1, s.yagmur * 2), u => { u.uV.value.set(2.2 * G.wind.value, -17, 1.2 * G.wind.value); u.uS.value = .02; u.uL.value = .62; u.uC.value.copy(hz).multiplyScalar(1.05).addScalar(.02 + this.simsek * .5) });
    const kr = s.kar, tz = s.toz; kur(this.tane, 4500 * q.par * Math.max(kr, tz), Math.min(.9, Math.max(kr, tz) * 1.4) * (kr > tz ? .85 : .4), u => { u.uV.value.set(kr > tz ? 1.6 * G.wind.value : 6, kr > tz ? -1.7 : -.5, .7 * G.wind.value); u.uS.value = kr > tz ? .035 : .022; if (kr > tz) u.uC.value.copy(hz).multiplyScalar(.9).addScalar(.12 * L + .03); else u.uC.value.copy(hz).multiplyScalar(.7) });
    const bc = gece > .6 && s.yagmur < .1 ? bocek : 0, po = bc ? 0 : (1 - gece) * (1 - s.yagmur) * (1 - Math.min(1, kr + tz)); this.ortam.material.uniforms.uKip.value = bc ? 3 : 2; kur(this.ortam, (bc ? 130 : 420) * q.par * (bc || po), bc ? 1 : .5 * po, u => { u.uBox.value.set(bc ? 46 : 22, bc ? 5 : 9, bc ? 46 : 22); u.uV.value.set(.18, bc ? 0 : -.05, .1); u.uS.value = bc ? .055 : .012; if (bc) u.uC.value.setRGB(3.2, 3.6, .7); else u.uC.value.copy(G.sunC.value).multiplyScalar(1.1); if (bc) u.uK.value.y = G.yer + 1.4 });
  }
}
