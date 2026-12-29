// Boz Motor · Pelerin ve atkı: kumaş simülasyonu bedenin omuzlarına bağlanır; gövdeye, bacağa ve yere girmez, rüzgârda ve koşarken uçuşur.
import * as T from 'three'; import { Kumas } from './kumas.js';
const V = () => new T.Vector3(), { sin, cos, PI, min, max, hypot } = Math;
const sag = V(), ust = V(), arka = V(), L = V(), R = V(), N = V(), H = V(), O = V(), A = V(), B = V(); let KAP = [], zemin = 0;
/** p dizisindeki q yerindeki taneciği kapsüllerin ve yerin dışına iter. Kapsül: [ax,ay,az,bx,by,bz,yarıçap] */
export function it(p, q, K, y0 = -1e9) {
  for (const k of K) { const dx = k[3] - k[0], dy = k[4] - k[1], dz = k[5] - k[2], px = p[q] - k[0], py = p[q + 1] - k[1], pz = p[q + 2] - k[2], t = max(0, min(1, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz + 1e-9))), x = px - dx * t, y = py - dy * t, z = pz - dz * t, d = hypot(x, y, z); if (d < k[6] && d > 1e-6) { const f = k[6] / d; p[q] = k[0] + dx * t + x * f; p[q + 1] = k[1] + dy * t + y * f; p[q + 2] = k[2] + dz * t + z * f } }
  if (p[q + 1] < y0) p[q + 1] = y0
}
const carp = (p, q) => it(p, q, KAP, zemin);
let kumD = null; const kumN = tex => kumD ??= tex('t/kumas_n.webp', true, false);
function ag(en, by, renk, tex, kat) {
  const g = new T.BufferGeometry(), uv = [], I = [], C = []; for (let j = 0; j < by; j++)for (let i = 0; i < en; i++) { uv.push(i / (en - 1) * kat[0], (1 - j / (by - 1)) * kat[1]); const k = 1 - .28 * (j / (by - 1)) ** 3 - (i === 0 || i === en - 1 || j === by - 1 ? .16 : 0); C.push(k, k, k); if (i && j) { const a = j * en + i; I.push(a - en - 1, a - 1, a, a - en - 1, a, a - en) } }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(en * by * 3), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I);
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: renk, vertexColors: true, side: T.DoubleSide, roughness: .9, metalness: 0, normalMap: kumN(tex), normalScale: new T.Vector2(.8, .8), envMapIntensity: .6 })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m
}
export const RENK = { bordo: [0x6e1016, 0x9a6420], lacivert: [0x16264a, 0xa8a294], yesil: [0x1f3a22, 0x8a5a24], kara: [0x17151a, 0x7a1418], boz: [0x5a5248, 0x8c2418] };
export class Pelerin {
  /** a: oyuncu bedeni (Actor), sahne: kumaşın çizileceği yer */
  constructor(a, sahne, tex, { renk = 'bordo', pelerin = true, atki = true } = {}) {
    const c = RENK[renk] || RENK.bordo, f = this.f = a.t.hip / 1.0157 * a.size; this.a = a; this.S = []; this.ilk = true; this.o = V();
    if (pelerin) this.S.push({ tip: 0, K: new Kumas({ en: 13, boy: 13, gen: 1.06 * f, yuk: 1.12 * f, surtunme: .978, tur: 5, ruzgar: .62 }), m: ag(13, 13, c[0], tex, [3, 3.4]) });
    if (atki) {
      for (const y of [0, 1]) this.S.push({ tip: 1, y, K: new Kumas({ en: 4, boy: 11, gen: .17 * f, yuk: (y ? .62 : .84) * f, surtunme: .982, tur: 5, ruzgar: .8 }), m: ag(4, 11, c[1], tex, [.6, 3]) });
      const g = new T.TorusGeometry(1, .36, 9, 26), p = g.attributes.position, k = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = Math.atan2(y, x), s = 1 + .07 * sin(t * 5 + 1) + .05 * sin(t * 11), z = p.getZ(i); p.setXYZ(i, x * s, y * s, z * 1.5 + .16 * sin(t * 2 + .7) - y * .28); const q = .82 + .18 * sin(t * 9 + z * 9); k.push(q, q, q) } g.setAttribute('color', new T.Float32BufferAttribute(k, 3)); g.computeVertexNormals();
      const b = this.bog = new T.Mesh(g, this.S.at(-1).m.material); b.castShadow = b.receiveShadow = true; b.matrixAutoUpdate = false; b.frustumCulled = false; this.sahne0 = sahne; sahne.add(b)
    }
    for (const s of this.S) sahne.add(s.m)
  }
  goster(v) { if (v !== this.acik) { this.acik = v; for (const s of this.S) s.m.visible = v && !(s.tip === 0 && this.gizP); if (this.bog) this.bog.visible = v; if (!v) this.ilk = true } }
  /** r: rüzgâr hızı, y0: ayağın bastığı yükseklik, kanat: kanatlar açıkken pelerin toplanır */
  adim(dt, r, y0, kanat = false) {
    const a = this.a, t = a.t, X = t.ix, D = a.bones; if (!a.built || !D?.length) return; if (kanat !== this.gizP) { this.gizP = kanat; for (const s of this.S) if (s.tip === 0) s.m.visible = !!this.acik && !kanat; if (!kanat) this.ilk = true }
    a.obj.updateMatrixWorld(true); const yer = (v, n) => v.setFromMatrixPosition(D[X[n]].matrixWorld); yer(L, 'LeftArm'); yer(R, 'RightArm'); yer(N, 'Neck'); yer(H, 'Hips');
    sag.copy(L).sub(R); const gen = sag.length() / 2; sag.normalize(); ust.copy(N).sub(H).normalize(); arka.crossVectors(ust, sag).normalize(); ust.crossVectors(sag, arka).normalize(); const f = this.f, zr = (a.o.arm?.body >= 2 ? .045 : .012) * f, bas = this.o; bas.copy(a.obj.position);
    KAP = []; const kap = (p, q, y) => KAP.push([p.x, p.y, p.z, q.x, q.y, q.z, y * f]); O.copy(L).add(R).multiplyScalar(.5); A.copy(O).addScaledVector(ust, -.10 * f); for (const k of [-.075, .075]) { B.copy(H).addScaledVector(sag, k * f); const C = A.clone().addScaledVector(sag, k * f * 1.2); kap(B, C, .135 + zr / f) } for (const s of ['Left', 'Right']) { yer(A, s + 'UpLeg'); yer(B, s + 'Leg'); kap(A, B, .105); yer(A, s + 'Foot'); kap(B, A, .078) } zemin = y0 + .03;
    const uz = this.son ? this.son.distanceTo(bas) : 9; (this.son ??= V()).copy(bas); if (uz > 2.5) this.ilk = true;
    for (const s of this.S) {
      if (s.tip === 0 && kanat) continue; const w = s.y ? 1 : -1;
      const tut = s.tip === 0 ? (u, v) => { const q = PI * (u * 1.16 - .08), k = sin(max(0, min(PI, q))); A.copy(O).addScaledVector(sag, cos(q) * (gen * .98 + zr)).addScaledVector(arka, k * (.115 * f + zr) - .035 * f).addScaledVector(ust, (.075 + .035 * k) * f + zr * .6); if (v) A.addScaledVector(ust, -v * 1.12 * f).addScaledVector(arka, v * .16 * f).addScaledVector(sag, (u - .5) * -v * .3 * f); return [A.x, A.y, A.z] }
        : (u, v) => { A.copy(N).addScaledVector(arka, (.095 + (u - .5) * .02) * f + zr * .5).addScaledVector(sag, (w * .045 + (u - .5) * .10) * f).addScaledVector(ust, .045 * f); if (v) A.addScaledVector(ust, -v * .7 * f).addScaledVector(arka, (.02 + v * .1) * f); return [A.x, A.y, A.z] };
      if (this.ilk) s.K.kur(tut); s.K.tut(tut); s.K.adim(dt, r, carp); const P = s.m.geometry.attributes.position, q = P.array, k = s.K.p; for (let i = 0; i < k.length; i += 3) { q[i] = k[i] - bas.x; q[i + 1] = k[i + 1] - bas.y; q[i + 2] = k[i + 2] - bas.z } P.needsUpdate = true; s.m.position.copy(bas); s.m.geometry.computeVertexNormals()
    }
    if (this.bog) { const b = this.bog, y = (.078 * f + zr * .3); b.matrix.makeBasis(sag, arka, ust); b.matrix.scale(A.set(y * 1.02, y * 1.02, y)); B.copy(N).addScaledVector(ust, .035 * f).addScaledVector(arka, -.012 * f); b.matrix.setPosition(B); b.matrixWorldNeedsUpdate = true }
    this.ilk = false
  }
  sil() { for (const s of this.S) { s.m.removeFromParent(); s.m.geometry.dispose(); s.m.material.dispose() } if (this.bog) { this.bog.removeFromParent(); this.bog.geometry.dispose() } this.S = [] }
}
