// Saf oyun kuralları: çizim yok, tarayıcı yok. S = kayda giren düz JSON durum.
import { RACES, UNITS, MATS, SLOTS, WEAPONS, QUAL, REGIONS, GOODS, CITIES, BUILD, KIT, RES, BASE_CITIES, IKSIR, KANAT, CAN_IKSIR, CANAVAR_BINEK, BASTA_IKSIR, YEMEK, BIRLIK, DIZILIS, PELERIN } from './data.js';
export const VERSION = 3; const ESKI_SEHIR=37; // 2. sürümde hazır şehir sayısı
let rnd = Math.random;
export const setRandom = f => { rnd = f; };
export const R = (a=1,b) => b===undefined ? rnd()*a : a+rnd()*(b-a);
export const pick = a => a[Math.floor(rnd()*a.length)];
export const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const ok = (msg,x) => ({ ok:true, msg, ...x }), no = msg => ({ ok:false, msg });

// omuz kutusu için başlangıç eşyaları: takılı gelmez, çantada durur
const omuzBas=()=>['pelerin','omuzluk'].map(k=>({s:'omuz',k,t:0,q:0}));
export function newGame({ name='Kahraman', race='human', gender='m', skin=0, hair=0, look={} }={}) {
  CITIES.length=BASE_CITIES;
  if (!RACES[race]) race='human';
  const r=RACES[race];
  const S={ v:VERSION, name:String(name).trim().slice(0,18)||'Kahraman', race, gender, skin, hair,
    lvl:1, xp:0, pts:0, attr:{str:r.str,agi:r.agi,vit:r.vit,lead:r.lead}, hp:1,
    gold:150, jelly:1, day:1, t:0, x:CITIES[0].x, y:CITIES[0].y+.012,
    gear:{ body:{s:'body',t:0,q:0}, weapon:{s:'weapon',t:0,q:0,k:race==='orc'?'axe':'sword'}, bow:{s:'bow',t:0,q:0} },
    bag:omuzBas(), omuzV:1, goods:{}, army:[], nid:1, cities:{}, prices:{}, stats:{kill:0,recruit:0,win:0}, look, res:{odun:20,tas:10,demir:0}, build:[], bid:1, founded:[], cut:[], px:null, pz:null, tod:.36, lair:{}, konvoy:{a:[],g:[]}, birlik:{}, dizi:{} };
  addUnit(S,'koylu'); addUnit(S,'koylu'); addUnit(S,'okcu');
  S.cities[0]=newCity(); S.cities[0].b.kisla=1;
  for (const c of CITIES) S.prices[c.id]=rollPrices(c);
  kanatHazirla(S); S.shops={}; return S;
}
export const newCity = () => ({ b:{kisla:0,pazar:0,sur:0,demirci:0,kovan:0}, gar:[], pool:3, hive:null });

/* ---- Level ---- */
export const xpNeed = l => Math.round(60*Math.pow(l,1.55));
export function gainXp(S,x) { S.xp+=Math.round(x); let n=0; while(S.xp>=xpNeed(S.lvl)){ S.xp-=xpNeed(S.lvl); S.lvl++; S.pts+=2; n++; } return n; }
export function spend(S,a) { if(S.pts<1||!(a in S.attr)) return false; S.pts--; S.attr[a]++; return true; }
export const armyCap = S => 4+S.lvl*2+S.attr.lead;
export function heroStats(S) {
  const g=S.gear, a=S.attr, w=g.weapon, W=WEAPONS[w?.k||'claw'];
  let arm=0; for(const s of ['head','omuz','body','hands','feet']) if(g[s]) arm+=itemVal(g[s]);
  const w2=w&&g.weapon2,W2=w2&&WEAPONS[w2.k],vur=i=>((i?itemVal(i):5)+a.str*1.6)*(S.race==='demon'?1.1:1);
  return { cift:!!w2, dmg2:w2?vur(w2):0, hp:RACES[S.race].hp+a.vit*8+(S.lvl-1)*6, arm, dmg:vur(w), cd:.62*(w2?(W[2]+W2[2])/2*.82:W[2])*(1-Math.min(.35,a.agi*.012)),
    rng:w2?Math.max(W[3],W2[3]):W[3], spd:4.8+a.agi*.09, bow:(g.bow?itemVal(g.bow):4)+a.agi*(S.race==='elf'?2.2:1.4), crit:.05+(S.race==='tiger'?.15:0)+a.agi*.004,
    block:g.shield?Math.min(.95,.7+g.shield.t*.04):w2?.55:.45 };
}
/* ---- Eşya ---- */
const BASE={ head:[2,2],omuz:[1,1.2],body:[4,3.6],hands:[1,1.3],feet:[1,1.4],weapon:[9,5.2],bow:[9,5],shield:[3,2] };
export const itemVal = i => { const b=BASE[i.s]; return Math.round((b[0]+b[1]*i.t)*(1+i.q*.14)*(i.s==='weapon'?WEAPONS[i.k][1]:i.k==='pelerin'?.7:1)); };
export const CANTA=60; // çantaya sığan eşya
export const itemName = i => { const k=i.s==='omuz'?i.k:i.s==='weapon'?WEAPONS[i.k][0]:SLOTS[i.s].toLocaleLowerCase('tr'); return [i.y&&!i.q?'Yıpranmış':QUAL[i.q],i.k==='pelerin'?PELERIN[i.t][0]:MATS[i.t].n,k].filter(Boolean).join(' '); };
export const itemPrice = i => Math.round((18+i.t*i.t*42+i.t*45)*(1+i.q*.6)*({body:1.7,weapon:1.5,bow:1.3,shield:1.1}[i.s]||1)*(i.y?.28:1));
export const itemLvl = i => i.t*3||1;
export function makeItem(t,s) {
  s=s||pick(Object.keys(SLOTS)); t=clamp(Math.round(t),0,7);
  const x=rnd(), i={ s,t,q:x>.985?3:x>.9?2:x>.68?1:0 };
  if(s==='omuz') i.k=pick(['pelerin','omuzluk']); if(s==='weapon') i.k=pick(['sword','sword','axe','spear','club']); return i;
}
// Eller: gear.weapon ana silah, gear.weapon2 ikinci silah, gear.shield kalkan. S.ters doğruysa ana silah sol eldedir.
const ELLI=i=>i.s==='weapon'||i.s==='shield';
export const elde=S=>{ const G=S.gear,a=G.weapon||null,b=G.weapon2||G.shield||null; return S.ters?{sag:b,sol:a}:{sag:a,sol:b} };
export const ciftMi=S=>!!(S.gear.weapon&&S.gear.weapon2);
function eleYaz(S,H){ const G=S.gear,w=i=>i?.s==='weapon',cift=w(H.sag)&&w(H.sol),a=w(H.sag)?H.sag:w(H.sol)?H.sol:null,k=[H.sag,H.sol].find(i=>i?.s==='shield'); for(const s of ['weapon','weapon2','shield'])delete G[s]; if(a)G.weapon=a;if(cift)G.weapon2=H.sol;if(k)G.shield=k; if(!cift&&(a?H.sol===a:!!k&&H.sag===k))S.ters=1;else delete S.ters }
export function elDegis(S){ const H=elde(S);if(!H.sag&&!H.sol)return no('İki elin de boş.'); eleYaz(S,{sag:H.sol,sol:H.sag});return ok('Ellerindekiler yer değiştirdi.') }
export function equip(S,idx,el) { const i=S.bag[idx]; if(!i) return no('Eşya yok.'); if(S.lvl<itemLvl(i)) return no(`Bunu giymek için ${itemLvl(i)}. level gerekir.`);
  if(ELLI(i)){ const H=elde(S),ana=S.ters?'sol':'sag',obur=e=>e==='sag'?'sol':'sag'; el=el==='sag'||el==='sol'?el:i.s==='weapon'?ana:obur(ana); const o=obur(el); S.bag.splice(idx,1); let cik=H[el]; if(i.s==='shield'&&H[o]?.s==='shield'){const t=H[o];H[o]=cik;cik=t} H[el]=i;eleYaz(S,H);if(cik)S.bag.push(cik); return ok(`${itemName(i)} ${el==='sag'?'sağ':'sol'} eline alındı.`) }
  const old=S.gear[i.s]; S.bag.splice(idx,1); if(old) S.bag.push(old); S.gear[i.s]=i; return ok(itemName(i)+' kuşanıldı.'); }
export function unequip(S,s) { if(s==='sag'||s==='sol'){ const H=elde(S),i=H[s]; if(!i)return no('Bu elin boş.'); if(S.bag.length>=CANTA)return no('Çantan dolu.'); H[s]=null;eleYaz(S,H);S.bag.push(i);return ok(itemName(i)+' çantaya kondu.') }
  const i=S.gear[s]; if(!i) return no('Yuva boş.'); if(S.bag.length>=CANTA) return no('Çantan dolu.'); S.gear[s]=null; delete S.gear[s]; S.bag.push(i); return ok(itemName(i)+' çantaya kondu.'); }
export function sellItem(S,idx) { const i=S.bag[idx]; if(!i) return no('Eşya yok.'); const p=Math.round(itemPrice(i)*.35); S.bag.splice(idx,1); S.gold+=p; return ok(`${p} altın kazandın.`,{p}); }
// ganimeti topluca elden çıkar: üstündekinden iyi olmayan yıpranmış eşyalar
export const fazlalik = S => S.bag.filter(i=>i.y&&!(itemVal(i)>(S.gear[i.s]?itemVal(S.gear[i.s]):0)));
export function sellWorn(S) { const L=fazlalik(S); if(!L.length) return no('Satılacak yıpranmış eşya yok.'); let p=0; for(const i of L){ p+=Math.max(1,Math.round(itemPrice(i)*.35)); S.bag.splice(S.bag.indexOf(i),1); } S.gold+=p; return ok(`${L.length} eşya satıldı, ${p} altın kazandın.`,{p}); }
export function shopOf(S,cid) { const c=CITIES[cid], s=S.shops[cid];
  if(s&&S.day-s.d<4) return s.i; const t=clamp(c.tier*.8+(S.cities[cid]?.b.demirci||0)*1.1+S.lvl*.12,0,7);
  const i=Array.from({length:8},(_,k)=>makeItem(R(Math.max(0,t-1.5),t+.8),Object.keys(SLOTS)[k%8])); S.shops[cid]={d:S.day,i}; return i; }
export function buyItem(S,cid,idx) { const l=shopOf(S,cid), i=l[idx]; if(!i) return no('Eşya yok.'); if(S.bag.length>=CANTA) return no('Çantan dolu.'); const p=itemPrice(i);
  if(S.gold<p) return no('Altının yetmiyor.'); S.gold-=p; l.splice(idx,1); S.bag.push(i); return ok(itemName(i)+' alındı.'); }
/* ---- Ordu ---- */
const temelStat = u => { const d=UNITS[u.u], k=1+(u.lv-1)*.09; return { hp:Math.round(d.hp*k), dmg:d.dmg*k, arm:d.arm+(u.lv-1)*.6 }; };
export const unitStats = u => u.kah?kahStats(u):temelStat(u);
/* ---- Kahraman: belli bir leveli geçen asker. Kendi eşyası (kah.gear), özellikleri (kah.attr) ve dağıtılacak puanı vardır ---- */
export const KAHRAMAN_LV = 10, KAHRAMAN_PUAN = 6;
const KAH_AD=['Toprak','Deniz','Evren','Yağmur','Umut','Bulut','Doruk','Ateş','Rüzgar','Poyraz','Güneş','Çağrı','Uğur','Yurt','Işık','Yıldız'], ZIRHLAR=['head','body','hands','feet'];
export const kahOlur = u => !!u&&!u.kah&&u.lv>=KAHRAMAN_LV&&!!RACES[UNITS[u.u].b];
// askerin üstünde zaten olan takım: kahraman olunca bunlarla başlar, daha iyisi takılınca güçlenir
const eskiTakim = u => { const d=UNITS[u.u],t=Math.max(0,d.gear||0),e=(s,k)=>({s,t,q:0,y:1,...(k?{k}:{})}),G={}; for(const s of ZIRHLAR) if(s==='body'||t>=2) G[s]=e(s); if(d.w==='bow') G.bow=e('bow'); else if(d.w&&d.w!=='claw') G.weapon=e('weapon',d.w); if(d.sh) G.shield=e('shield'); return G; };
export function kahramanYap(S,id) { const u=S.army.find(q=>q.id===id); if(!u) return no('Asker bulunamadı.'); if(u.kah) return no('Bu asker zaten kahraman.'); if(!RACES[UNITS[u.u].b]) return no('Yaratıklar kahraman olamaz.'); if(u.lv<KAHRAMAN_LV) return no(`Kahraman olmak için ${KAHRAMAN_LV}. level gerekir.`);
  const var0=new Set(S.army.filter(q=>q.kah).map(q=>q.kah.ad)),n=KAH_AD.length; let ad=''; for(let i=0;i<n&&!ad;i++){ const a=KAH_AD[(u.id*7+i)%n]; if(!var0.has(a)) ad=a; } u.kah={ad:ad||`${KAH_AD[u.id%n]} ${u.id}`,gear:{...eskiTakim(u),...(UNITS[u.u].gear>=2?{omuz:{s:'omuz',k:'omuzluk',t:UNITS[u.u].gear,q:0,y:1}}:{})},attr:{str:0,agi:0,vit:0,lead:0},pts:KAHRAMAN_PUAN+(u.lv-KAHRAMAN_LV)*2}; return ok(`${UNITS[u.u].n} artık bir kahraman: ${u.kah.ad}!`); }
export const kahOkcu = u => !!u.kah?.gear.bow;
function kahStats(u) { const d=UNITS[u.u],t=temelStat(u),{gear:G,attr:a}=u.kah,E=eskiTakim(u),v=i=>i?itemVal(i):5,zr=Q=>[...ZIRHLAR,'omuz'].reduce((n,s)=>n+(Q[s]?itemVal(Q[s]):0),0),W=WEAPONS[G.weapon?.k||'claw'],W0=WEAPONS[d.w]||WEAPONS.sword,w2=G.weapon&&G.weapon2,ok=kahOkcu(u),t0=Math.max(0,d.gear||0);
  const sil=ok?itemVal(G.bow)-itemVal({s:'bow',t:t0,q:0})+a.agi*1.4:v(G.weapon)-(d.w==='bow'?itemVal({s:'weapon',k:'sword',t:t0,q:0}):v(E.weapon))+a.str*1.6+(w2?itemVal(w2)*.35:0);
  return { hp:Math.round(t.hp*1.2)+a.vit*8, dmg:Math.max(t.dmg*.35,t.dmg+sil), arm:Math.max(0,t.arm+zr(G)-zr(E)), okcu:ok, cift:!!w2, spd:d.spd+a.agi*.06, blk:G.shield?Math.min(.95,.7+G.shield.t*.04):.55,
    rng:ok?(d.w==='bow'?d.rng:28):d.w==='bow'?W[3]:d.rng+W[3]-W0[3], cd:(ok?(d.w==='bow'?d.cd:2.1):(d.w==='bow'?1.1:d.cd)*W[2]/(d.w==='bow'?1:W0[2]))*(1-Math.min(.35,a.agi*.012)) }; }
// eşya ekranı kahramana da oyuncuymuş gibi davranır: çanta ortak, takım kahramanın
export const kahKisi = (S,u) => ({ kah:u, bag:S.bag, gear:u.kah.gear, lvl:u.lv, race:UNITS[u.u].b, attr:u.kah.attr, pts:u.kah.pts, ters:u.kah.ters });
export function kahEsya(S,u,f) { const k=kahKisi(S,u),r=f(k); if(k.ters) u.kah.ters=1; else delete u.kah.ters; return r; }
export function kahPuan(u,a) { const k=u?.kah; if(!k||k.pts<1||!(a in k.attr)) return false; k.pts--; k.attr[a]++; return true; }
export const anah = u => u.kah?'k'+u.id:u.u;
export const unitAd = u => u.kah?u.kah.ad:UNITS[u.u].n;
export function ayril(S,id) { const u=S.army.find(q=>q.id===id); if(!u) return no('Asker bulunamadı.'); if(u.kah){ const L=Object.values(u.kah.gear); if(S.bag.length+L.length>CANTA) return no('Çantanda kahramanın eşyalarına yer yok.'); S.bag.push(...L); } S.army=S.army.filter(q=>q!==u); return ok(`${unitAd(u)} gruptan ayrıldı.`); }
export const unitPower = u => UNITS[u.u].pow*(1+(u.lv-1)*.12);
export const armyPower = a => a.reduce((s,u)=>s+unitPower(u)*(u.hp??1),0);
export const heroPower = S => 2+S.lvl*1.1+heroStats(S).arm*.08;
export function addUnit(S,u,lv=1,hp=1) { if(!UNITS[u]||S.army.length>=armyCap(S)) return null; const x={id:S.nid++,u,lv,xp:0,hp}; S.army.push(x); return x; }
export const ASKER_EN = 40, unitNeed = u => 30*u.lv*Math.sqrt(UNITS[u.u].pow);
// yaratıklar level atladıkça irileşir (insan soyundan askerler irileşmez)
export const boy = u => RACES[UNITS[u.u].b]?1:1+Math.min(u.lv-1,24)*(UNITS[u.u].pow>=12?.01:.022);
export const binekOlur = u => !!u&&u.lv>=CANAVAR_BINEK[u.u];
export const binekAsker = S => { const u=S.binek!=null&&S.army.find(q=>q.id===S.binek); return binekOlur(u)?u:null; };
export function binekSec(S,id) { if(id==null) { S.binek=null; return ok('Yaratığın yeniden orduna katıldı.'); } const u=S.army.find(q=>q.id===id); if(!u||!CANAVAR_BINEK[u.u]) return no('Buna binilmez.'); if(!binekOlur(u)) return no(`${UNITS[u.u].n} ${CANAVAR_BINEK[u.u]}. levelde binek olur.`); S.binek=id; return ok(`${UNITS[u.u].n} artık bineğin.`); }
// at arabasının sürücüsü: S.konvoy.sur asker numarası; yoksa araba bırakıldığı yerde durur
export const surucuOlur = S => S.army.filter(u=>RACES[UNITS[u.u].b]&&(u.hp??1)>=YARALI&&u.id!==S.binek);
export const surucu = S => S.konvoy.a.length&&S.konvoy.sur!=null&&S.army.find(u=>u.id===S.konvoy.sur)||null;
export function surucuYap(S,id) { if(id==null) { S.konvoy.sur=null; return ok('Araba burada bekleyecek.'); } const u=surucuOlur(S).find(q=>q.id===id); if(!u) return no('Bu asker araba süremez.'); S.konvoy.sur=id; return ok(`${UNITS[u.u].n} arabayı sürüyor, konvoy seni izleyecek.`); }
export function unitXp(u,x) { u.xp+=x; let n=0; while(u.lv<ASKER_EN&&u.xp>=30*u.lv*Math.sqrt(UNITS[u.u].pow)){ u.xp-=30*u.lv*Math.sqrt(UNITS[u.u].pow); u.lv++; n++; if(u.kah) u.kah.pts+=2; } return n; }
export const upCost = u => Math.round(60*UNITS[UNITS[u.u].up].pow);
export function promote(S,id) { const u=S.army.find(q=>q.id===id); const up=u&&UNITS[u.u].up; if(!up||u.kah) return no('Bu asker terfi edemez.'); if(u.lv<4) return no('Terfi için asker 4. level olmalı.');
  const c=upCost(u); if(S.gold<c) return no('Altının yetmiyor.'); S.gold-=c; u.u=up; u.lv=Math.max(1,u.lv-3); u.xp=0; return ok(UNITS[up].n+' oldu!'); }
export const WEAK=.25;
export function recruitChance(S,type,lv,frac) { if(frac>=WEAK||frac<=0) return 0; const d=UNITS[type];
  return clamp(.62+(WEAK-frac)*1.1+S.lvl*.022+S.attr.lead*.018-d.pow*.05-lv*.012,.04,.95); }
export function tryRecruit(S,type,lv,frac,taken=0) { if(S.army.length+taken>=armyCap(S)) return {ok:false,full:true,msg:'Ordun dolu. Level atla ya da askerlerini şehre bırak.'};
  return rnd()<recruitChance(S,type,lv,frac) ? ok(UNITS[type].n+' grubuna katıldı!') : no(UNITS[type].n+' teklifini reddetti!'); }
/* ---- Savaş sonu ---- */
export function battleReward(S,kills,win) { let xp=0,gold=0; const items=[],goods={}; let jelly=0; const iksir=[];
  for(const k of kills){ const p=UNITS[k.u].pow*(1+(k.lv-1)*.1); xp+=p*13; gold+=p*R(5,11);
    if(/^(ari|kralice)/.test(k.u)){ if(rnd()<(k.u==='kralice'?1:.16)) jelly++; if(rnd()<.4) goods.bal=(goods.bal||0)+1; }
    if(/^orumcek/.test(k.u)&&rnd()<.35) goods.ipek=(goods.ipek||0)+1;
    const ki=IKSIR[UNITS[k.u].b]; if(ki&&rnd()<(UNITS[k.u].kanat?.5:.05)){ kanatHazirla(S).iksirler[ki.tip]++; iksir.push(ki.n); }
    if(rnd()<.06){ kanatHazirla(S).iksirler.can++; iksir.push(CAN_IKSIR.n); }
    if(win&&!RACES[UNITS[k.u].b]&&rnd()<.1+Math.min(.6,p*.03)) items.push(makeItem(clamp(Math.sqrt(p)*1.25+R(-1,.6),0,Math.min(7,S.lvl/3+1.5)))); }
  if(!win) gold=0; if(S.race==='goblin') gold*=1.3;
  gold=Math.round(gold); xp=Math.round(xp); S.gold+=gold; S.jelly+=jelly; for(const g in goods) S.goods[g]=(S.goods[g]||0)+goods[g];
  for(const i of items) if(S.bag.length<CANTA) S.bag.push(i);
  S.stats.kill+=kills.length; if(win) S.stats.win++; const levels=gainXp(S,xp); return {xp,gold,items,goods,jelly,iksir,levels}; }
export function defeat(S) { const lost=Math.round(S.gold*.25); S.gold-=lost; S.hp=.35; let yag=0; if(S.konvoy.a.length) for(const g in S.goods){ const m=Math.ceil(S.goods[g]*.3); S.goods[g]-=m; yag+=m; if(!S.goods[g]) delete S.goods[g]; } const own=Object.keys(S.cities).map(Number);
  let b=null,bd=1e9; for(const id of (own.length?own:[0])){ const c=CITIES[id],d=(c.x-S.x)**2+(c.y-S.y)**2; if(d<bd){bd=d;b=c;} }
  S.x=b.x; S.y=b.y+.012; return {lost,yag,city:b.n,id:b.id}; }
/* ---- Ticaret ---- */
export function rollPrices(c) { const o={}, g=REGIONS[c.reg].good; let h=c.id*7.13; for(const k in GOODS){ h=(h*1.7+3.1)%10; o[k]=k===g?.55:.8+h/10*.75; } return o; }
export const price = (S,cid,g) => Math.max(1,Math.round(GOODS[g][1]*S.prices[cid][g]));
export const sellPrice = (S,cid,g) => Math.max(1,Math.floor(price(S,cid,g)*(S.race==='hobbit'?.97:.88)));
export const cargo = S => Object.values(S.goods).reduce((a,b)=>a+b,0);
export const cargoCap = S => 20+S.lvl*4+(S.konvoy?.a.length||0)*ARABA_YUK;
export function buyGood(S,cid,g,n=1) { let k=0; while(k<n&&cargo(S)<cargoCap(S)&&S.gold>=price(S,cid,g)){ S.gold-=price(S,cid,g); S.goods[g]=(S.goods[g]||0)+1; S.prices[cid][g]*=1.01; k++; }
  return k?ok(`${k} ${GOODS[g][0]} aldın.`):no(cargo(S)>=cargoCap(S)?'Yükün dolu.':'Altının yetmiyor.'); }
export function sellGood(S,cid,g,n=1) { let k=0,t=0; while(k<n&&(S.goods[g]||0)>0){ const p=sellPrice(S,cid,g); S.gold+=p; t+=p; S.goods[g]--; S.prices[cid][g]*=.99; k++; }
  if(!S.goods[g]) delete S.goods[g]; return k?ok(`${t} altın kazandın.`):no('Satacak malın yok.'); }
// gezdiğin şehirler arasında bu malın en pahalı alındığı yer
export function enIyiSatis(S,g,cid) { let b=null,bp=0; for(const id of new Set([...(S.seen||[]),...Object.keys(S.cities).map(Number)])){ if(id===cid||!CITIES[id]||!S.prices[id]) continue; const p=sellPrice(S,id,g); if(p>bp){bp=p;b=id;} } return b===null?null:{id:b,p:bp}; }
/* ---- Yemek: 1 porsiyon can çubuğunun yarısını doldurur ---- */
export const PORSIYON=.5, YEMEK_FIYAT=10;
export const yemek = S => YEMEK.reduce((a,k)=>a+(S.goods[k]||0),0);
export const yemekPlan = (S,n) => { const v=Math.min(n,yemek(S)); return {n,v,al:n-v,altin:(n-v)*YEMEK_FIYAT}; };
const acik = u => Math.max(0,Math.ceil((1-(u.hp??1))/PORSIYON-.02));
function ye(S,n) { const p=yemekPlan(S,n); if(S.gold<p.altin) return no(`Çantandaki yemek yetmiyor. Eksik ${p.al} porsiyon ${p.altin} altın tutuyor, sende ${Math.floor(S.gold)} altın var.`);
  let k=p.v; for(const g of YEMEK){ const m=Math.min(k,S.goods[g]||0); if(m){ S.goods[g]-=m; k-=m; if(!S.goods[g]) delete S.goods[g]; } } S.gold-=p.altin; return ok(p.al?`${p.v} porsiyon çantandan yendi, ${p.al} porsiyon ${p.altin} altına alındı.`:`${p.n} porsiyon yemek yendi.`,p); }
const besi = S => [...S.army,...(S.konvoy?.g||[])];
export const yemekIhtiyac = L => L.reduce((a,u)=>a+acik(u),0);
export function besle(S,ids) { const L=besi(S).filter(u=>ids.includes(u.id)&&acik(u)); if(!L.length) return no('Bu askerlerin canı zaten dolu.'); const r=ye(S,yemekIhtiyac(L)); if(r.ok) for(const u of L) u.hp=1; return r; }
export const ziyafetPorsiyon = S => 1+besi(S).reduce((a,u)=>a+Math.max(1,acik(u)),0);
export function ziyafet(S) { if(!besi(S).length) return no('Ziyafet verecek askerin yok.'); const r=ye(S,ziyafetPorsiyon(S)); if(!r.ok) return r; for(const u of besi(S)) u.hp=1; S.hp=1; return {...r,msg:'Ziyafet verildi, herkesin canı doldu! '+r.msg}; }
// zamanla azar azar iyileşme. k: saniyede dolan oran. Savaşa dönebilecek hâle gelen varsa true
export const YARALI=.2;
export function iyiles(L,k) { let d=false; for(const u of L) if(u.hp<1){ const o=u.hp; u.hp=Math.min(1,u.hp+k); if(o<YARALI&&u.hp>=YARALI) d=true; } return d; }
/* ---- Konvoy ---- */
export const ARABA_EN=10, ARABA_YUK=30, GARDIYAN_FIYAT=70;
export const arabaFiyat = S => 220+S.konvoy.a.length*60;
export const gardiyanEn = S => S.konvoy.a.length*2;
export function arabaAl(S) { if(S.konvoy.a.length>=ARABA_EN) return no(`Konvoyda en çok ${ARABA_EN} araba olur.`); const p=arabaFiyat(S); if(S.gold<p) return no('Altının yetmiyor.'); S.gold-=p; S.konvoy.a.push({id:S.nid++,can:1}); return ok(`At arabası konvoya katıldı (${S.konvoy.a.length}/${ARABA_EN}). Yanına gidip kendin sürebilir ya da bir adamını sürücü yapabilirsin. Yük sınırın ${cargoCap(S)} oldu.`); }
export function arabaSat(S) { const a=S.konvoy.a; if(!a.length) return no('Araban yok.'); if(cargo(S)>cargoCap(S)-ARABA_YUK) return no('Önce yükünü azalt, mallar kalan arabalara sığmıyor.'); const q=a.pop(), p=Math.round((220+a.length*60)*.5*q.can); S.gold+=p; return ok(`At arabası ${p} altına satıldı.`); }
export const onarFiyat = S => Math.round(S.konvoy.a.reduce((t,a)=>t+(1-a.can),0)*90);
export function onar(S) { const p=onarFiyat(S); if(!p) return no('Arabalar sağlam.'); if(S.gold<p) return no('Altının yetmiyor.'); S.gold-=p; for(const a of S.konvoy.a) a.can=1; return ok('Bütün arabalar onarıldı.'); }
export function gardiyanAl(S) { if(!S.konvoy.a.length) return no('Önce bir at arabası almalısın.'); if(S.konvoy.g.length>=gardiyanEn(S)) return no('Her arabaya en çok 2 gardiyan düşer.'); if(S.gold<GARDIYAN_FIYAT) return no('Altının yetmiyor.'); S.gold-=GARDIYAN_FIYAT; S.konvoy.g.push({id:S.nid++,u:'gardiyan',lv:Math.max(1,Math.round(S.lvl*.6)),xp:0,hp:1}); return ok(`Gardiyan konvoya katıldı (${S.konvoy.g.length}/${gardiyanEn(S)}).`); }
// parçalanan araba: sığmayan mallar yağmalanır
export function arabaKaybi(S,id) { const a=S.konvoy.a,i=a.findIndex(q=>q.id===id); if(i<0) return null; a.splice(i,1); const kayip={}; let f=cargo(S)-cargoCap(S); while(f-->0){ const k=Object.keys(S.goods).sort((x,y)=>S.goods[y]-S.goods[x])[0]; S.goods[k]--; if(!S.goods[k]) delete S.goods[k]; kayip[k]=(kayip[k]||0)+1; } return kayip; }
export function haydutlar(S) { const n=clamp(Math.round((2.5+S.lvl*.6+cargo(S)/35)*R(.8,1.25)),3,24); return Array.from({length:n},(_,i)=>({u:i%3===2?'haydut_okcu':'haydut',lv:Math.max(1,Math.round(S.lvl*R(.4,.9))),hp:1})); }
export const konvoyDeger = S => Object.entries(S.goods).reduce((a,[g,n])=>a+GOODS[g][1]*n,0);
/* ---- Grup ekranı: aynı türden askerler tek satır ---- */
export const birlikOf = (S,u) => BIRLIK[S.birlik?.[u]]?S.birlik[u]:UNITS[u].w==='bow'?'okcu':RACES[UNITS[u].b]||UNITS[u].w?'piyade':'yaratik';
export const kahBirlik = (S,u) => Object.keys(BIRLIK).find(k=>S.yuzbasi?.[k]==='h'+u.id)||(kahOkcu(u)?'okcu':'piyade');
export const dizilis = (S,b) => DIZILIS[S.dizi?.[b]]?S.dizi[b]:'sira';
export function yiginlar(L) { const m=new Map(); for(const u of L){ const k=anah(u); let y=m.get(k); if(!y) m.set(k,y={k,kah:u.kah?u:null,u:u.u,L:[],n:0,yar:0,haz:0,lv:0,hp:0}); y.L.push(u); y.n++; y.hp+=u.hp; y.lv+=u.lv; if(u.hp<YARALI) y.yar++; if(!u.kah&&UNITS[u.u].up&&u.lv>=4) y.haz++; } return [...m.values()].map(y=>({...y,hp:y.hp/y.n,lv:Math.round(y.lv/y.n)})); }
export function tasi(S,u,d) { const y=yiginlar(S.army),i=y.findIndex(q=>q.k===u),j=i+d; if(i<0||j<0||j>=y.length) return false; const [q]=y.splice(i,1); y.splice(j,0,q); S.army=y.flatMap(q=>q.L); return true; }
export function terfiHepsi(S,u,n=99) { const L=S.army.filter(q=>q.u===u&&!q.kah&&q.lv>=4).sort((a,b)=>b.lv-a.lv); if(!UNITS[u]?.up) return no('Bu asker terfi edemez.'); if(!L.length) return no('Terfi için asker 4. level olmalı.'); let k=0; for(const q of L){ if(k>=n||!promote(S,q.id).ok) break; k++; } return k?ok(`${k} asker ${UNITS[UNITS[u].up].n} oldu!`):no('Altının yetmiyor.'); }
const zayif = (L,u,n) => L.filter(q=>q.u===u&&!q.kah).sort((a,b)=>unitPower(a)*(.5+a.hp)-unitPower(b)*(.5+b.hp)).slice(0,n);
export function birak(S,u,n=1) { const L=zayif(S.army,u,n); if(!L.length) return no('Asker yok.'); S.army=S.army.filter(q=>!L.includes(q)); return ok(`${L.length} ${UNITS[u].n} gruptan ayrıldı.`); }
const aktar = (L,f,s) => { let k=0,r; for(const q of L){ r=f(q.id); if(!r.ok) break; k++; } return k?ok(`${k} asker ${s}`):r||no('Asker yok.'); };
export const storeN = (S,cid,u,n) => aktar(S.army.filter(q=>q.u===u&&!q.kah).sort((a,b)=>a.hp-b.hp).slice(0,n),id=>store(S,cid,id),'şehre yerleşti.');
export const takeN = (S,cid,u,n) => aktar((S.cities[cid]?.gar||[]).filter(q=>q.u===u&&!q.kah).sort((a,b)=>b.hp-a.hp||b.lv-a.lv).slice(0,n),id=>take(S,cid,id),'orduna katıldı.');
/* ---- Şehir ---- */
export const cityPrice = (S,cid) => { const c=CITIES[cid]; return Math.round((900+c.tier*900)*(c.big?1.6:1)*(1+Object.keys(S.cities).length*.12)/50)*50; };
export function buyCity(S,cid) { if(S.cities[cid]) return no('Bu şehir zaten senin.'); const p=cityPrice(S,cid); if(S.gold<p) return no('Altının yetmiyor.'); S.gold-=p; S.cities[cid]=newCity(); return ok(`${CITIES[cid].n} artık senin!`); }
export function conquer(S,cid) { if(!S.cities[cid]) S.cities[cid]=newCity(); }
export function cityGuard(cid) { const c=CITIES[cid], f=REGIONS[c.reg].foes.filter(u=>!UNITS[u].boss), n=8+c.tier*3+(c.big?5:0);
  return Array.from({length:n},(_,i)=>({u:f[i%f.length],lv:1+Math.round(c.tier*1.3)+(i%3),hp:1})); }
export const garCap = c => 20+c.b.sur*20+(c.ev||0)*5;
export function buildCost(S,cid,b) { return Math.round(BUILD[b][3]*Math.pow(S.cities[cid].b[b]+1,1.6)); }
export function build(S,cid,b) { const c=S.cities[cid]; if(!c) return no('Bu şehir senin değil.'); if(c.b[b]>=BUILD[b][2]) return no('Bina en üst seviyede.'); const p=buildCost(S,cid,b);
  if(S.gold<p) return no('Altının yetmiyor.'); S.gold-=p; c.b[b]++; if(b==='kovan'&&!c.hive) c.hive={queen:null,drones:0,honey:0,prog:0,born:0}; return ok(`${BUILD[b][0]} ${c.b[b]}. seviyeye çıktı.`); }
export function store(S,cid,id) { const c=S.cities[cid],i=S.army.findIndex(u=>u.id===id); if(!c||i<0) return no('Asker yok.'); if(c.gar.length>=garCap(c)) return no('Şehir dolu. Suru yükselt.'); c.gar.push(S.army.splice(i,1)[0]); return ok('Asker şehre yerleşti.'); }
export function take(S,cid,id) { const c=S.cities[cid],i=c?c.gar.findIndex(u=>u.id===id):-1; if(i<0) return no('Asker yok.'); if(S.army.length>=armyCap(S)) return no('Ordun dolu.'); S.army.push(c.gar.splice(i,1)[0]); return ok('Asker orduna katıldı.'); }
const HIRE={human:['koylu','okcu'],elf:['elf_okcu'],orc:['ork'],goblin:['goblin'],hobbit:['hobbit'],demon:['iblis'],angel:['melek'],wolf:['kurt'],tiger:['kaplan']};
export const hireType = (cid) => HIRE[REGIONS[CITIES[cid].reg].race];
export const hireCost = u => 18+UNITS[u].pow*22;
export function hire(S,cid,u) { const c=S.cities[cid], p=hireCost(u); if(!hireType(cid).includes(u)) return no('Burada bu asker yok.');
  S.hn??={}; if(c?c.pool<1:hireLeft(S,cid)<1) return no('Bugün başka asker kalmadı.'); if(S.army.length>=armyCap(S)) return no('Ordun dolu.'); if(S.gold<p) return no('Altının yetmiyor.');
  S.gold-=p; if(c) c.pool--; else { const h=S.hn[cid]; S.hn[cid]=h&&h[0]===S.day?[S.day,h[1]+1]:[S.day,1]; } addUnit(S,u,1); return ok(UNITS[u].n+' orduna katıldı.'); }
export const hireLeft = (S,cid) => { const c=S.cities[cid]; if(c) return Math.floor(c.pool); const h=S.hn?.[cid]; return 3-(h&&h[0]===S.day?h[1]:0); };
/* ---- Arı kolonisi ---- */
export const JELLY_PRICE=140;
export function buyJelly(S) { if(S.gold<JELLY_PRICE) return no('Altının yetmiyor.'); S.gold-=JELLY_PRICE; S.jelly++; return ok('Arı sütü aldın.'); }
export function makeQueen(S,cid,id) { const c=S.cities[cid]; if(!c?.hive) return no('Önce şehirde Kovan kurmalısın.'); if(c.hive.queen) return no('Bu kovanın zaten bir kraliçesi var.');
  let a=S.army,i=a.findIndex(u=>u.id===id); if(i<0){a=c.gar;i=a.findIndex(u=>u.id===id);} const u=a[i]; if(!u||u.u!=='ari') return no('Yalnızca dişi arı kraliçe olabilir.'); if(S.jelly<1) return no('Arı sütün yok.');
  S.jelly--; a.splice(i,1); c.hive.queen={lv:u.lv}; return ok('Dişi arı, arı sütüyle KRALİÇE oldu!'); }
// kanat iksiri: bir kere içilir, kanat kalıcıdır (S.kanat: 'melek' | 'seytan')
export function kanatHazirla(S) { if(!S.iksirler) { S.iksirler={melek:BASTA_IKSIR,seytan:BASTA_IKSIR}; const I=IKSIR[S.race]; if(I){ S.iksirler[I.tip]+=S.iksir|0; if(S.kanT>0) S.kanat=I.tip; } delete S.iksir; delete S.kanT; } S.kanat??=null; S.iksirler.can??=3; S.iksirY??='can'; return S; }
export const iksirOlur = (S,tip) => tip==='can'||kanatOlur(S,tip);
export const kanatOlur = (S,tip) => !!KANAT[tip]&&KANAT[tip].yasak!==S.race;
export const kanatYok = (S,tip) => (S.race==='angel'?'Melekler ':'Şeytanlar ')+KANAT[tip].n+' içemez.';
export function buyWing(S,tip) { if(tip==='can') { if(S.gold<CAN_IKSIR.p) return no('Altının yetmiyor.'); S.gold-=CAN_IKSIR.p; kanatHazirla(S).iksirler.can++; return ok('Can İksiri aldın.'); } const I=KANAT[tip]; if(!I) return no('Böyle bir iksir yok.'); if(!kanatOlur(S,tip)) return no(kanatYok(S,tip)); if(S.gold<I.p) return no('Altının yetmiyor.'); S.gold-=I.p; kanatHazirla(S).iksirler[tip]++; return ok(I.n+' aldın.'); }
export function drinkWing(S,tip) { const I=KANAT[tip]; if(!I) return no('Böyle bir iksir yok.'); kanatHazirla(S); if(!kanatOlur(S,tip)) return no(kanatYok(S,tip)); if(S.kanat===tip) return no(I.kisa+' zaten açık.'); if(!(S.iksirler[tip]>0)) return no(I.n+' kalmadı. Şehir pazarından alabilirsin.'); S.iksirler[tip]--; S.kanat=tip; return ok(I.n+' içtin. Kanatların artık hep açık.'); }
export function feedQueen(S,cid) { const h=S.cities[cid]?.hive; if(!h?.queen) return no('Kovanda kraliçe yok.'); if(S.jelly<1) return no('Arı sütün yok.'); S.jelly--; h.queen.lv++; return ok(`Kraliçe ${h.queen.lv}. level oldu.`); }
export function addDrone(S,cid,id) { const h=S.cities[cid]?.hive; if(!h) return no('Önce şehirde Kovan kurmalısın.'); const i=S.army.findIndex(u=>u.id===id&&u.u==='ari_erkek'); if(i<0) return no('Erkek arı seç.'); if(h.drones>=5) return no('Kovan en çok 5 erkek arı alır.'); S.army.splice(i,1); h.drones++; return ok('Erkek arı kovana yerleşti.'); }
export function collectHoney(S,cid) { const h=S.cities[cid]?.hive, room=cargoCap(S)-cargo(S); const n=Math.min(Math.floor(h?.honey||0),room); if(n<1) return no(room<1?'Yükün dolu.':'Toplanacak bal yok.'); h.honey-=n; S.goods.bal=(S.goods.bal||0)+n; return ok(`${n} bal topladın.`); }
export const hiveRate = c => c.hive?.queen ? { honey:1+c.b.kovan+c.hive.queen.lv*.3, bee:.3+c.b.kovan*.1+c.hive.drones*.1+c.hive.queen.lv*.03 } : {honey:0,bee:0};
/* ---- Kaynak ve inşa ---- */
export const costText = k => Object.entries(KIT[k][2]).map(([r,n])=>`${n} ${RES[r].toLocaleLowerCase('tr')}`).join(', ');
const has = (S,r) => r==='altin'?S.gold:S.res[r]||0;
export const missing = (S,k) => Object.entries(KIT[k][2]).filter(([r,n])=>has(S,r)<n).map(([r,n])=>`${n-has(S,r)} ${RES[r].toLocaleLowerCase('tr')}`);
export const nearCity = (S,x,z,max=170) => { let b=null,bd=max; for(const id in S.cities){ const c=CITIES[id]; if(!c||c.wx===undefined) continue; const d=Math.hypot(c.wx-x,c.wz-z); if(d<bd){bd=d;b=+id;} } return b; };
const LEVELED=['kisla','pazar','demirci','kovan'], TOWN=[...LEVELED,'ev'];
export function canPlace(S,k,x,z) { const m=missing(S,k); if(m.length) return no('Eksik: '+m.join(', '));
  if(S.build.length>=1500) return no('En çok 1500 parça kurabilirsin.');
  if(k==='merkez'){ const c=CITIES.find(c=>c.wx!==undefined&&Math.hypot(c.wx-x,c.wz-z)<240); return c?no(`Burası ${c.n} şehrine çok yakın.`):ok(''); }
  if(TOWN.includes(k)){ const c=nearCity(S,x,z); if(c===null) return no('Bunu kendi şehrinin yakınına kurmalısın.'); if(LEVELED.includes(k)&&S.cities[c].b[k]>=5) return no(KIT[k][0]+' bu şehirde en üst seviyede.'); }
  return ok(''); }
function restoreCity(f) { const id=CITIES.length, r=REGIONS[f.reg]; CITIES.push({ id,n:f.n,reg:f.reg,x:f.x/2650,y:f.z/2650,tier:r.tier,big:false,own:true,wx:f.x,wz:f.z,wy:f.y,r:60 }); return id; }
export function placeBuild(S,k,p,name) { const q=canPlace(S,k,p.x,p.z); if(!q.ok) return q; for(const [r,n] of Object.entries(KIT[k][2])) r==='altin'?S.gold-=n:S.res[r]-=n;
  const b={id:S.bid++,k,x:+p.x.toFixed(2),y:+p.y.toFixed(2),z:+p.z.toFixed(2),r:+p.r.toFixed(3)}; let msg=KIT[k][0]+' kuruldu.', city;
  if(k==='merkez'){ const f={n:String(name||'Yeni Şehir').slice(0,18),x:b.x,y:b.y,z:b.z,reg:p.reg||0}; S.founded.push(f); city=restoreCity(f); S.cities[city]=newCity(); S.prices[city]=rollPrices(CITIES[city]); b.c=city; msg=`${f.n} kuruldu! Artık yeni bir şehrin var.`; }
  else if(TOWN.includes(k)){ const c=nearCity(S,b.x,b.z), C=S.cities[c]; b.c=c; if(k==='ev') C.ev=(C.ev||0)+1; else { C.b[k]++; if(k==='kovan'&&!C.hive) C.hive={queen:null,drones:0,honey:0,prog:0,born:0}; msg=`${KIT[k][0]} kuruldu: ${CITIES[c].n} ${C.b[k]}. seviye.`; } }
  S.build.push(b); return ok(msg,{b,city}); }
export function removeBuild(S,id) { const i=S.build.findIndex(b=>b.id===id), b=S.build[i]; if(!b) return no('Yapı yok.'); if(b.k==='merkez') return no('Şehir kalesi yıkılamaz.'); S.build.splice(i,1);
  const C=S.cities[b.c]; if(C){ if(b.k==='ev') C.ev=Math.max(0,(C.ev||0)-1); else if(C.b[b.k]>0) C.b[b.k]--; }
  for(const [r,n] of Object.entries(KIT[b.k][2])){ const g=Math.floor(n*.6); r==='altin'?S.gold+=g:S.res[r]+=g; } return ok(KIT[b.k][0]+' yıkıldı, malzemenin çoğu geri alındı.'); }
export function production(S) { const o={odun:0,tas:0,demir:0,tahil:0}; for(const b of S.build){ if(b.k==='oduncu') o.odun+=14; else if(b.k==='tasocagi'){ o.tas+=12; o.demir+=2; } else if(b.k==='ciftlik') o.tahil+=6; } return o; }
/* ---- Gün geçişi ---- */
export const wages = S => Math.round([...S.army,...(S.konvoy?.g||[])].reduce((a,u)=>a+.6+UNITS[u.u].pow*.45,0)+Object.values(S.cities).reduce((a,c)=>a+c.gar.reduce((q,u)=>q+UNITS[u.u].pow*.1,0),0));
export const income = S => Object.entries(S.cities).reduce((a,[id,c])=>a+22+CITIES[id].tier*8+c.b.pazar*26+(c.ev||0)*9,0);
export function nextDay(S) { S.day++; const log=[]; const pr=production(S); for(const k in pr){ if(k==='tahil') S.goods.tahil=(S.goods.tahil||0)+Math.min(pr[k],Math.max(0,cargoCap(S)-cargo(S))); else S.res[k]+=pr[k]; } if(S.day%6===0) S.cut=S.cut.slice(Math.floor(S.cut.length/2)); const i=income(S),w=wages(S); S.gold+=i-w;
  if(S.gold<0){ S.gold=0; const u=S.army.length?S.army.splice(S.army.reduce((m,x,k,a)=>unitPower(x)<unitPower(a[m])?k:m,0),1)[0]:null; log.push(u?`Maaş ödenemedi: ${UNITS[u.u].n} ordudan ayrıldı.`:'Altının bitti.'); }
  S.hp=Math.min(1,S.hp+.3); iyiles([...S.army,...S.konvoy.g],.25);
  for(const id in S.cities){ const c=S.cities[id]; for(const u of c.gar) u.hp=Math.min(1,u.hp+.5); c.pool=Math.min(3+c.b.kisla*3,c.pool+.5+c.b.kisla);
    if(c.hive?.queen){ const r=hiveRate(c),h=c.hive; h.honey=Math.min(60,h.honey+r.honey); if(c.gar.length<garCap(c)) h.prog+=r.bee;
      while(h.prog>=1&&c.gar.length<garCap(c)){ h.prog--; h.born++; const f=rnd()<.8; c.gar.push({id:S.nid++,u:f?'ari':'ari_erkek',lv:Math.max(1,Math.floor(h.queen.lv*.7)),xp:0,hp:1}); log.push(`${CITIES[id].n}: kovandan yeni ${f?'dişi':'erkek'} arı çıktı!`); } } }
  for(const c of CITIES){ const b=rollPrices(c), p=S.prices[c.id]; for(const g in b) p[g]=clamp(p[g]+(b[g]-p[g])*.25+R(-.05,.05),.35,2.2); }
  return {income:i,wages:w,log}; }
/* ---- Dünya grupları ---- */
export function genParty(S,reg,boss,bl=0) { const r=REGIONS[reg], bosses=r.foes.filter(u=>UNITS[u].boss), com=r.foes.filter(u=>!UNITS[u].boss);
  const lvK=bl||Math.max(0,Math.round(S.lvl*.45+r.tier-1)), gl=bl||S.lvl; 
  if(boss&&bosses.length){ const b=pick(bosses), n=Math.round(R(0,2+r.tier*.5)); return [{u:b,lv:1+Math.floor(lvK*.5),hp:1},...Array.from({length:com.length?n:0},()=>({u:pick(com),lv:1+Math.floor(R(lvK)),hp:1}))]; }
  const lead=pick(com), n=Math.max(2,Math.round((2+r.tier*(bl?.6:1.2)+gl*(bl?.25:.55))*R(.6,1.45)/Math.sqrt(UNITS[lead].pow)*1.35));
  return Array.from({length:Math.min(n,45)},(_,i)=>({u:i===0||rnd()<.6?lead:pick(com.filter(u=>UNITS[u].pow<=UNITS[lead].pow+1)),lv:bl?Math.max(1,bl-1+Math.floor(R(3))):1+Math.floor(R(lvK+1)),hp:1})); }
/* ---- Kayıt ---- */
export const save = S => JSON.stringify(S);
export function load(txt) { try{ const S=typeof txt==='string'?JSON.parse(txt):structuredClone(txt); if(!S||typeof S!=='object'||!RACES[S.race]||!(S.lvl>=1)||!Array.isArray(S.army)||!S.cities) return null;
  // eski kayıt: sonradan eklenen hazır şehirler, oyuncunun kurduğu şehirlerin numarasını kaydırır
  if(!(S.v>=3)){ const k=BASE_CITIES-ESKI_SEHIR,kay=o=>{ if(!o||typeof o!=='object')return o; const r=Array.isArray(o)?[]:{}; for(const i in o) r[+i>=ESKI_SEHIR?+i+k:i]=o[i]; return r }; S.cities=kay(S.cities); S.prices=kay(S.prices); S.shops=kay(S.shops); if(Array.isArray(S.seen)) S.seen=S.seen.map(i=>i>=ESKI_SEHIR?i+k:i); }
  const f=Array.isArray(S.founded)?S.founded.filter(q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.z)&&REGIONS[q.reg]):[]; kanatHazirla(S); if(!S.omuzV&&Array.isArray(S.bag)&&S.bag.length<=CANTA-2) S.bag.push(...omuzBas()); const d=newGame({race:S.race}); S.founded=f; f.forEach(restoreCity); for(const k in d) if(S[k]===undefined||S[k]===null) S[k]=d[k];
  S.army=S.army.filter(u=>u&&UNITS[u.u]); { const k=S.konvoy; S.konvoy={a:(Array.isArray(k.a)?k.a:[]).filter(a=>a&&a.can>0).slice(0,ARABA_EN),g:(Array.isArray(k.g)?k.g:[]).filter(u=>u&&UNITS[u.u]),...(k.sur!=null?{sur:k.sur}:{}),...(Array.isArray(k.yer)&&k.yer.length===3&&k.yer.every(Number.isFinite)?{yer:k.yer}:{})}; } for(const n of ['gold','x','y','hp','day','xp','jelly','pts']) if(!Number.isFinite(S[n])) S[n]=d[n];
  for(const id in S.cities){ if(!CITIES[id]){delete S.cities[id];continue;} const c=S.cities[id],e=newCity(); c.b={...e.b,...c.b}; c.gar=(c.gar||[]).filter(u=>UNITS[u.u]); c.pool??=3; }
  const kahDuz=u=>{ const k=u.kah; if(!k) return; if(typeof k!=='object'||!RACES[UNITS[u.u].b]){delete u.kah;return;} const G=k.gear&&typeof k.gear==='object'?k.gear:{}; for(const s in G) if(!G[s]||!(G[s].t>=0)) delete G[s]; k.gear=G; k.ad=String(k.ad||UNITS[u.u].n); k.attr={str:0,agi:0,vit:0,lead:0,...k.attr}; k.pts=k.pts>0?Math.floor(k.pts):0; }; S.army.forEach(kahDuz); for(const id in S.cities) S.cities[id].gar.forEach(kahDuz);
  for(const c of CITIES) S.prices[c.id]={...rollPrices(c),...S.prices[c.id]}; for(const g in S.goods) if(!GOODS[g]) delete S.goods[g]; S.build=S.build.filter(b=>b&&KIT[b.k]&&Number.isFinite(b.x)&&Number.isFinite(b.z)); for(const r of ['odun','tas','demir']) if(!Number.isFinite(S.res[r])) S.res[r]=0; S.v=VERSION; return S; }catch{ return null; } }
