// Boz Motor · Kavrama: parmak eklemleri, tutulan sapın kalınlığına değene kadar sırayla kapanır.
import * as T from 'three';
const PAR = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'], V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z); let GRIP = null; export const setGrip = g => { GRIP = g };
const world = (t, i) => t.wb[i], q0 = new T.Quaternion(), qs = new T.Quaternion();
/* Eklem başına kapanma miktarı: 0 açık el, 1 kaynak yumruk. */
export function parmaklar(t, el) { return PAR.map(p => [1, 2, 3].map(i => t.ix[el + 'Hand' + p + i])).filter(a => a.every(i => i !== undefined)) }
function eklem(t, i, k, out) { const g = GRIP?.[t.names[i]]; q0.fromArray(t.rq, i * 4); if (g) { qs.set(...g); if (q0.dot(qs) < 0) qs.set(-qs.x, -qs.y, -qs.z, -qs.w); if (k <= 1) q0.slerp(qs, k); else { const d = q0.clone().invert().multiply(qs), e = new T.Quaternion().slerp(d, k - 1); q0.copy(qs).multiply(e) } } return out.copy(q0) }
/* sap: {p: el uzayında bir nokta, d: el uzayında yön, r: yarıçap}. Dönen: Map(kemik → dörtlü) */
export function tut(t, el, sap) { const F = parmaklar(t, el), H = t.ix[el + 'Hand'], R = new Map(); if (!F.length || !GRIP) return R; const f = t.hip / 1.0157, ten = .0085 * f, inv = world(t, H).clone().invert(); const loc = i => new T.Vector3().fromArray(t.rp, i * 3), q = new T.Quaternion(), a = V(), b = V(), c = V();
  F.forEach((J, n) => { const K = [0, 0, 0]; const zin = k => { let m = new T.Matrix4(), o = []; J.forEach((i, s) => { eklem(t, i, k[s], q); m = m.clone().multiply(new T.Matrix4().compose(loc(i), q, V(1, 1, 1))); o.push(m) }); const P = o.map(x => V().setFromMatrixPosition(x)); const uz = loc(J[2]).length() * .86; P.push(loc(J[2]).normalize().multiplyScalar(uz).applyMatrix4(o[2])); return P };
    const uzak = (P, s) => { let m = 9; for (let u = .25; u <= 1; u += .25) { a.lerpVectors(P[s], P[s + 1], u).sub(sap.p); b.copy(sap.d).multiplyScalar(a.dot(sap.d)); m = Math.min(m, c.copy(a).sub(b).length()) } return m }; const hedef = sap.r + ten * (n ? 1 : 1.15);
    for (let s = 0; s < 3; s++) { let son = uzak(zin(K), s); for (let k = .06; k <= 1.36; k += .06) { K[s] = k; const d = uzak(zin(K), s); if (d < hedef || d > son + .0025 && k > .5) { K[s] = k - .06; break } son = d } if (s < 2) K[s + 1] = Math.max(0, K[s] * .35) }
    J.forEach((i, s) => R.set(i, eklem(t, i, K[s], new T.Quaternion()))) }); return R }
/* Hazır el duruşları */
export function el(t, yan, k) { const R = new Map(); parmaklar(t, yan).forEach((J, n) => J.forEach((i, s) => R.set(i, eklem(t, i, (n ? k * (1 + n * .06) : k * .7) * (s ? 1 : .8), new T.Quaternion())))); return R }
