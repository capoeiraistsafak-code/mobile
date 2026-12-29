// Giydirme: yarısı eksik kalıp aynayla tamamlanır, dikişte açıklık kalmaz
import test from 'node:test'; import assert from 'node:assert/strict'; import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:'${new URL('../oyun/lib/three.module.min.js', import.meta.url)}',shortCircuit:true}:n(s,c)}`));
const T = await import('../oyun/lib/three.module.min.js'), G = await import('../oyun/motor/giydir.js');
test('eksik yarı sağlam yarıdan tamamlanır ve ortada delik kalmaz', () => {
  const kure = new T.IcosahedronGeometry(1, 3), p = kure.attributes.position, id = new Map(), P = [], I = [];
  for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(x => x.toFixed(4)).join(); if (!id.has(k)) { id.set(k, P.length / 3); P.push(p.getX(i) + .013, p.getY(i), p.getZ(i)) } I.push(id.get(k)) }
  // sol (x>0) yarının altı eksik
  const J = []; for (let i = 0; i < I.length; i += 3) { const u = I.slice(i, i + 3); if (!u.every(q => P[q * 3] > .1 && P[q * 3 + 1] < -.2)) J.push(...u) }
  const n = P.length / 3, S = new Uint16Array(n * 4), W = new Float32Array(n * 4); for (let i = 0; i < n; i++) { S[i * 4] = P[i * 3] > 0 ? 0 : 1; W[i * 4] = 1 }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('skinIndex', new T.BufferAttribute(S, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4)); g.setIndex(J);
  const o = G.yariTamamla(g, new T.Matrix4(), ['LeftFoot', 'RightFoot'], -1);
  assert.strictEqual(G.koseSay(o, 0), G.koseSay(o, 1));
  const say = new Map(), x = o.index.array; for (let i = 0; i < x.length; i += 3) for (let q = 0; q < 3; q++) { const a = x[i + q], b = x[i + (q + 1) % 3], k = Math.min(a, b) + '_' + Math.max(a, b); say.set(k, (say.get(k) || 0) + 1) }
  assert.ok([...say.values()].every(v => v === 2), 'açık kenar kaldı');
  const A = o.attributes.position, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(); let hacim = 0; for (let i = 0; i < x.length; i += 3) { a.fromBufferAttribute(A, x[i]); b.fromBufferAttribute(A, x[i + 1]); c.fromBufferAttribute(A, x[i + 2]); hacim += a.dot(b.cross(c)) / 6 }
  assert.ok(hacim > 3.7 && hacim < 4.2, 'yüzler içe dönük ya da eksik: ' + hacim);
});
