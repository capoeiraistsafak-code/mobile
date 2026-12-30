import test from 'node:test'; import assert from 'node:assert/strict';
import * as C from '../oyun/js/core.js'; import { CITIES, UNITS, REGIONS, RACES } from '../oyun/js/data.js';
const G=(o)=>C.newGame(o); const rand=v=>C.setRandom(()=>v); test.afterEach(()=>C.setRandom(Math.random));
test('oyun zayıf başlar: paçavra zırh, 1 level, bir şehir',()=>{ const S=G(); assert.equal(S.lvl,1); assert.equal(S.gear.body.t,0); assert.equal(Object.keys(S.cities).length,1); assert.ok(S.army.length<=C.armyCap(S)); });
test('bütün ırklar başlar',()=>{ for(const race in RACES) assert.ok(C.heroStats(G({race})).dmg>0,race); });
test('level atlayınca ordu sınırı ve puan artar',()=>{ const S=G(),c=C.armyCap(S); assert.equal(C.gainXp(S,C.xpNeed(1)),1); assert.equal(S.pts,2); assert.ok(C.armyCap(S)>c); });
test('gruba katma yalnız can %25 altındayken olur',()=>{ const S=G(); rand(0); assert.equal(C.recruitChance(S,'ari',1,.25),0); assert.equal(C.tryRecruit(S,'ari',1,.5).ok,false); assert.equal(C.tryRecruit(S,'ari',1,.1).ok,true); });
test('güçlü yaratık daha zor katılır, level şansı artırır',()=>{ const S=G(); assert.ok(C.recruitChance(S,'ari',1,.1)>C.recruitChance(S,'ejderha',1,.1)); const a=C.recruitChance(S,'mantis',1,.1); S.lvl=10; assert.ok(C.recruitChance(S,'mantis',1,.1)>a); });
test('ordu doluyken katma olmaz',()=>{ const S=G(); while(C.addUnit(S,'koylu')); rand(0); const r=C.tryRecruit(S,'ari',1,.1); assert.equal(r.full,true); assert.equal(C.addUnit(S,'ari'),null); });
test('kraliçe: yalnız dişi arı + arı sütü + kovan',()=>{ const S=G(); S.gold=1e5; const m=C.addUnit(S,'ari_erkek'),f=C.addUnit(S,'ari'); assert.equal(C.makeQueen(S,0,f.id).ok,false); C.build(S,0,'kovan'); assert.equal(C.makeQueen(S,0,m.id).ok,false); S.jelly=0; assert.equal(C.makeQueen(S,0,f.id).ok,false); S.jelly=1; assert.equal(C.makeQueen(S,0,f.id).ok,true); assert.equal(S.jelly,0); assert.ok(!S.army.includes(f)); });
test('koloni zamanla bal ve arı üretir, sınırı aşmaz',()=>{ const S=G(); S.gold=1e6; C.build(S,0,'kovan'); C.makeQueen(S,0,C.addUnit(S,'ari').id); for(let i=0;i<200;i++) C.nextDay(S); const c=S.cities[0]; assert.ok(c.hive.honey>0); assert.equal(c.gar.length,C.garCap(c)); assert.ok(c.gar.every(u=>/^ari/.test(u.u))); });
test('para yetmeden hiçbir şey alınmaz',()=>{ const S=G(); S.gold=0; const b=JSON.stringify(S.army); assert.equal(C.buyCity(S,3).ok,false); assert.equal(C.build(S,0,'sur').ok,false); assert.equal(C.buyGood(S,0,'tahil').ok,false); assert.equal(C.hire(S,0,'koylu').ok,false); assert.equal(C.buyItem(S,0,0).ok,false); assert.equal(S.gold,0); assert.equal(JSON.stringify(S.army),b); });
test('istediğin kadar şehir alınır',()=>{ const S=G(); S.gold=1e9; for(const c of CITIES) if(c.id) assert.ok(C.buyCity(S,c.id).ok); assert.equal(Object.keys(S.cities).length,CITIES.length); assert.ok(CITIES.length>=30); });
test('aynı şehirde al-sat kâr ettirmez, bölgeler arası ettirir',()=>{ const S=G({race:'hobbit'}); const g=S.gold; C.buyGood(S,0,'tahil',5); C.sellGood(S,0,'tahil',5); assert.ok(S.gold<g); assert.ok(CITIES.some(c=>C.sellPrice(S,c.id,'tahil')>C.price(S,0,'tahil')*1.3)); });
test('asker şehre saklanır ve geri alınır',()=>{ const S=G(),id=S.army[0].id,n=S.army.length; assert.ok(C.store(S,0,id).ok); assert.equal(S.army.length,n-1); assert.ok(C.take(S,0,id).ok); assert.equal(S.army.length,n); });
test('eşya: level gerekir, kuşanınca zırh artar',()=>{ const S=G(); S.bag=[]; S.bag.push({s:'body',t:4,q:0}); assert.equal(C.equip(S,0).ok,false); S.lvl=12; const a=C.heroStats(S).arm; assert.ok(C.equip(S,0).ok); assert.ok(C.heroStats(S).arm>a); assert.equal(S.bag.length,1); });
test('bozuk veya eski kayıt oyunu çökertmez',()=>{ assert.equal(C.load('{bozuk'),null); assert.equal(C.load('null'),null); assert.equal(C.load('{}'),null); const S=G(); delete S.jelly; S.gold=null; S.army.push({u:'yokboyle'}); const L=C.load(C.save(S)); assert.equal(L.jelly,1); assert.ok(Number.isFinite(L.gold)); assert.equal(L.army.length,3); });
test('kayıt gidip gelir',()=>{ const S=G({name:'Ay',race:'wolf'}); assert.deepEqual(C.load(C.save(S)),JSON.parse(C.save(S))); });
test('maaş ödenmezse altın eksiye düşmez',()=>{ const S=G(); S.gold=0; S.cities={}; C.nextDay(S); assert.equal(S.gold,0); assert.equal(S.army.length,2); });
test('her bölge geçerli grup üretir',()=>{ for(const lvl of [1,10,30]) REGIONS.forEach((_,i)=>{ const S=G(); S.lvl=lvl; for(const b of [0,1]){ const p=C.genParty(S,i,b); assert.ok(p.length>=1&&p.length<=45); assert.ok(p.every(u=>UNITS[u.u]&&u.lv>=1)); } }); });
test('yenilgi en yakın şehre götürür',()=>{ const S=G(); S.gold=100; C.defeat(S); assert.equal(S.gold,75); assert.ok(S.hp>0); });

test('kaynak yetmeyince parça kurulmaz, yetince malzeme düşer', () => {
  const S = C.newGame({ race: 'human' });
  S.res = { odun: 3, tas: 0, demir: 0 };
  assert.equal(C.placeBuild(S, 'duvar', { x: 0, y: 0, z: 0, r: 0 }).ok, false);
  S.res.odun = 9;
  assert.equal(C.placeBuild(S, 'duvar', { x: 0, y: 0, z: 0, r: 0 }).ok, true);
  assert.equal(S.res.odun, 4); assert.equal(S.build.length, 1);
  assert.equal(C.removeBuild(S, S.build[0].id).ok, true); assert.equal(S.res.odun, 7);
});
test('boş araziye şehir kurulur, kaydedilir ve geri yüklenir', () => {
  const S = C.newGame({ race: 'orc' }); S.gold = 9999; S.res = { odun: 999, tas: 999, demir: 99 };
  const n = CITIES.length;
  assert.equal(C.placeBuild(S, 'kisla', { x: 900, y: 5, z: 900, r: 0 }).ok, false);
  const r = C.placeBuild(S, 'merkez', { x: 900, y: 5, z: 900, r: 0, reg: 1 }, 'Deneme'); assert.equal(r.ok, true); assert.equal(r.city, n);
  assert.equal(C.placeBuild(S, 'merkez', { x: 950, y: 5, z: 900, r: 0 }).ok, false);
  assert.equal(C.placeBuild(S, 'kisla', { x: 920, y: 5, z: 900, r: 0 }).ok, true); assert.equal(S.cities[n].b.kisla, 1);
  C.placeBuild(S, 'ev', { x: 930, y: 5, z: 900, r: 0 }); C.placeBuild(S, 'oduncu', { x: 940, y: 5, z: 900, r: 0 });
  const o = S.res.odun; C.nextDay(S); assert.equal(S.res.odun, o + 14);
  const L = C.load(C.save(S)); assert.ok(L); assert.equal(CITIES.length, n + 1); assert.equal(CITIES[n].n, 'Deneme'); assert.equal(L.cities[n].ev, 1);
  C.newGame({}); assert.equal(CITIES.length, n);
});

test('yıpranmış ganimet ucuza gider, işe yarayan satılmaz',()=>{ const S=G(); const iyi={s:'body',t:4,q:0,y:1},kotu={s:'weapon',k:'sword',t:0,q:0,y:1}; S.gear.weapon={s:'weapon',k:'sword',t:3,q:0}; delete S.gear.body; S.bag=[iyi,kotu]; assert.ok(C.itemPrice(iyi)<C.itemPrice({...iyi,y:0})*.3); const g=S.gold; assert.ok(C.sellWorn(S).ok); assert.deepEqual(S.bag,[iyi]); assert.ok(S.gold>g); assert.ok(!C.sellWorn(S).ok) });
test('kanat iksiri bir kere içilir, kanat kalıcıdır; melek cehennem, şeytan cennet iksirini içemez', ()=>{ for(const race of ['human','elf','orc','goblin','hobbit','wolf','tiger','angel','demon']) for(const tip of ['melek','seytan']){ const S=G({race}), yasak=race==='angel'&&tip==='seytan'||race==='demon'&&tip==='melek'; assert.deepEqual(S.iksirler,{melek:1,seytan:1,can:3}); assert.equal(C.drinkWing(S,tip).ok,!yasak,race+tip); assert.equal(S.kanat,yasak?null:tip); assert.equal(S.iksirler[tip],yasak?1:0); S.gold=1500; assert.equal(C.buyWing(S,tip).ok,!yasak); if(!yasak){ assert.ok(!C.drinkWing(S,tip).ok); assert.equal(C.load(C.save(S)).kanat,tip) } } const S=G(); S.iksirler.melek=0; assert.ok(!C.drinkWing(S,'melek').ok); S.gold=10; assert.ok(!C.buyWing(S,'melek').ok) });
test('eski kayıttaki kanat iksirleri yeni düzene geçer', ()=>{ const S=G({race:'angel'}); delete S.iksirler; delete S.kanat; S.iksir=2; S.kanT=40; const L=C.load(JSON.stringify(S)); assert.deepEqual(L.iksirler,{melek:3,seytan:1,can:3}); assert.equal(L.kanat,'melek'); assert.equal(L.kanT,undefined); const I=G(); delete I.iksirler; delete I.kanat; assert.deepEqual(C.load(JSON.stringify(I)).iksirler,{melek:1,seytan:1,can:3}) });
test('eski kayıtta kurulan şehir numarası korunur', ()=>{ const S=G(); S.v=2; S.founded=[{n:'Yeni',reg:0,x:100,y:3,z:100}]; S.cities[37]={...S.cities[0],b:{...S.cities[0].b,sur:4}}; const L=C.load(JSON.stringify(S)); assert.ok(L.cities[40]); assert.equal(L.cities[40].b.sur,4); assert.ok(!L.cities[37]) });
