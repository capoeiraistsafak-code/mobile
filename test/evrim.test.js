import test from 'node:test'; import assert from 'node:assert/strict'; import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:'${new URL('../oyun/lib/three.module.min.js', import.meta.url)}',shortCircuit:true}:n(s,c)}`));
const E = await import('../oyun/js/evrim.js');
test('yaratık 5, 10 ve 18. levelde şekil değiştirir', () => { assert.deepEqual([1, 4, 5, 9, 10, 17, 18, 40].map(E.evreOl), [0, 0, 1, 1, 2, 2, 3, 3]); assert.equal(E.EVRE_AD.length, 4) });
