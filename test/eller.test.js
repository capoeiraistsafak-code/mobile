import test from 'node:test'; import assert from 'node:assert/strict'; import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s,c,n){return s==='three'?{url:'${new URL('../oyun/lib/three.module.min.js', import.meta.url)}',shortCircuit:true}:n(s,c)}`));
const C = await import('../oyun/js/core.js'), { Dovus } = await import('../oyun/motor/dovus.js');
const W = (k, t = 0) => ({ s: 'weapon', k, t, q: 0 }), K = { s: 'shield', t: 0, q: 0 };
const yeni = (...b) => { const S = C.newGame({}); S.gear = {}; delete S.ters; S.bag = b; return S };
test('her el düzeni kurulabilir: kılıç-kalkan, kalkan-kılıç, çift kılıç', () => {
  const S = yeni(W('sword'), K, W('axe')), [A, k, B] = S.bag; C.equip(S, 0, 'sag'); C.equip(S, 0, 'sol'); assert.deepEqual(C.elde(S), { sag: A, sol: k }); assert.ok(!S.ters);
  C.elDegis(S); assert.deepEqual(C.elde(S), { sag: k, sol: A }); assert.equal(S.ters, 1); assert.equal(S.gear.weapon, A); assert.equal(S.gear.shield, k);
  C.equip(S, 0, 'sag'); assert.deepEqual(C.elde(S), { sag: B, sol: A }); assert.ok(C.ciftMi(S)); assert.deepEqual(S.bag, [k]); assert.ok(!S.ters) });
test('ikinci kalkan eskisinin yerine geçer, eşya kaybolmaz', () => { const K2 = { ...K, t: 0, q: 1 }, S = yeni(K, W('sword'), K2), [k, A] = S.bag; C.equip(S, 0); C.equip(S, 0); assert.equal(C.elde(S).sag, A); C.equip(S, 0, 'sag'); assert.deepEqual(C.elde(S), { sag: K2, sol: A }); assert.deepEqual(S.bag, [k]) });
test('elden çıkarınca öbür el bozulmaz', () => { const S = yeni(W('sword'), W('axe')), [A, B] = S.bag; C.equip(S, 0, 'sag'); C.equip(S, 0, 'sol'); C.unequip(S, 'sag'); assert.deepEqual(C.elde(S), { sag: null, sol: B }); assert.equal(S.gear.weapon, B); assert.deepEqual(S.bag, [A]); assert.ok(!C.unequip(S, 'sag').ok) });
test('eski kayıttaki kılıç ve kalkan sağ ve sol eldedir', () => { const S = yeni(); S.gear = { weapon: W('sword'), shield: K }; assert.equal(C.elde(S).sag, S.gear.weapon); assert.equal(C.elde(S).sol, K) });
test('çift silah daha hızlı vurur, kalkan daha iyi korur', () => { const S = yeni(W('sword'), W('sword')); C.equip(S, 0, 'sag'); const tek = C.heroStats(S); C.equip(S, 0, 'sol'); const c = C.heroStats(S); assert.ok(c.cift && c.cd < tek.cd && c.dmg2 > 0); S.gear = { weapon: W('sword'), shield: K }; assert.ok(C.heroStats(S).block > c.block) });
test('vuran el: çift silahta yöne, tek silahta tutulan ele göre', () => { const D = new Dovus(); D.yon = 'sol'; assert.equal(D.el, 0); D.ters = true; assert.equal(D.el, 1); D.ters = false; D.cift = true; assert.equal(D.el, 1); D.yon = 'sag'; assert.equal(D.el, 0) });
