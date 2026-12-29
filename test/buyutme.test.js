// Görüntü büyütme: AMD'nin oranları ve seğirtme düzeni
import test from 'node:test'; import assert from 'node:assert/strict'; import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:'${new URL('../oyun/lib/three.module.min.js', import.meta.url)}',shortCircuit:true}:n(s,c)}`));
const B = await import('../oyun/motor/buyutme.js');
test('oranlar AMD değerleridir', () => { assert.equal(1 / B.ORAN.q, 1.5); assert.equal(1 / B.ORAN.p, 2); assert.equal(1 / B.ORAN.u, 3) });
test('seğirtme küçük kareler büyüdükçe daha çok adım atar ve pikselin içinde dengeli kalır', () => { for (const k of ['q', 'b', 'p', 'u']) { const r = B.ORAN[k], n = B.adimSay(r); assert.ok(n >= 8 / r / r - 1); const s = new Set(); let x = 0, y = 0; for (let i = 0; i < n; i++) { const [a, b] = B.segir(i, r); assert.ok(Math.abs(a) <= .5 && Math.abs(b) <= .5); s.add(a + '_' + b); x += a; y += b } assert.equal(s.size, n); assert.ok(Math.abs(x / n) < .06 && Math.abs(y / n) < .06); assert.deepEqual(B.segir(0, r), B.segir(n, r)) } });
