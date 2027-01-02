// Oyunun bütün sabit verileri: ırklar, birimler, eşyalar, bölgeler, şehirler.
export const RACES = {
  human:  { n:'İnsan', d:'Dengeli savaşçı. Orduya daha çok asker alır.', hp:100, str:5, agi:5, vit:5, lead:7, pow:'nara', skins:[0xc99a78,0x8d5a3c,0xe3bb98,0x5b3a28] },
  elf:    { n:'Elf', d:'Hızlı ve keskin gözlü. Yayla çok güçlüdür.', hp:85, str:4, agi:9, vit:4, lead:5, pow:'uclu', skins:[0xe6c9b0,0xb9a3a0,0x9c7f8f,0xcfd3c0] },
  orc:    { n:'Ork', d:'Dayanıklı ve güçlü, ama yavaştır.', hp:130, str:9, agi:3, vit:8, lead:4, pow:'ofke', skins:[0x5d7440,0x47603a,0x6e6a45,0x4a5550] },
  goblin: { n:'Goblin', d:'Küçük, çevik ve kurnaz. Daha çok altın bulur.', hp:75, str:4, agi:8, vit:4, lead:6, pow:'bomba', skins:[0x7d9a3f,0x9a8f3c,0x5f8a57,0x8a6f45] },
  hobbit: { n:'Hobbit', d:'Ufak ama şanslı. Ticarette daha çok kazanır.', hp:80, str:3, agi:7, vit:6, lead:7, pow:'gizlen', skins:[0xd9a985,0xb98560,0xecc8a8,0x7c5038] },
  demon:  { n:'Şeytan', d:'Ateşe hükmeder. Cehennem Kanadı İksiri içince kanatları hep açık kalır.', hp:105, str:8, agi:5, vit:5, lead:4, pow:'alev', skins:[0x8e2a26,0x5a2340,0x3a3040,0xa8553a] },
  angel:  { n:'Melek', d:'Işığın savaşçısı. Cennet Kanadı İksiri içince kanatları hep açık kalır.', hp:95, str:6, agi:7, vit:5, lead:5, pow:'isik', skins:[0xf0d6c2,0xd9b096,0x9a6c50,0xf4e4dc] },
  wolf:   { n:'Kurt insan', d:'Sürüyle güçlenir, düşmana atılır.', hp:105, str:7, agi:7, vit:5, lead:5, pow:'atil', skins:[0x6e6a66,0x3b3836,0xb8b2a8,0x7a5a40] },
  tiger:  { n:'Kaplan insan', d:'En hızlı pençe. Kritik vuruşu yüksektir.', hp:100, str:8, agi:8, vit:4, lead:4, pow:'pence', skins:[0xc9762e,0xe2ddd2,0x9a5a2a,0x3a3634] },
};
export const POWERS = {
  nara:  { n:'Savaş narası', d:'Ordun 10 saniye %40 daha sert vurur.', cd:28 },
  uclu:  { n:'Ok yağmuru', d:'Aynı anda beş ok atarsın.', cd:14 },
  ofke:  { n:'Ork öfkesi', d:'8 saniye iki kat hasar verirsin.', cd:26 },
  bomba: { n:'Goblin bombası', d:'Önündeki alanı patlatırsın.', cd:16 },
  gizlen:{ n:'Görünmezlik', d:'6 saniye düşmanlar seni göremez.', cd:24 },
  alev:  { n:'Alev halkası', d:'Çevrendeki düşmanları yakarsın.', cd:18 },
  isik:  { n:'Kutsal ışık', d:'Seni ve ordunu iyileştirir, yakındaki düşmanları ışıkla sarsar.', cd:22 },
  atil:  { n:'Kurt atılışı', d:'İleri atılır, önündekileri savurursun.', cd:10 },
  pence: { n:'Pençe fırtınası', d:'Çevrene art arda pençe vurursun.', cd:14 },
};
// kanat iksirleri: bir kere içilince kanat kalıcıdır. Her ırk içer; yalnız karşıt ırk (yasak) içemez
export const KANAT = { melek:{ n:'Cennet Kanadı İksiri', kisa:'Cennet kanadı', tip:'melek', yasak:'demon', p:1500 }, seytan:{ n:'Cehennem Kanadı İksiri', kisa:'Cehennem kanadı', tip:'seytan', yasak:'angel', p:1500 } };
export const IKSIR = { angel:KANAT.melek, demon:KANAT.seytan }; // kanatlı ırkın kendi iksiri (askerler)
export const CAN_IKSIR = { n:'Can İksiri', kisa:'Can iksiri', tip:'can', p:60 }; // canın yarısını doldurur, istediğin kadar içilir
export const BASTA_IKSIR = 1; // şimdilik her kahramanın çantasında ikisinden de bulunur; kaldırmak için 0
export const ATTRS = { str:['Güç','Yakın dövüş hasarı artar'], agi:['Çeviklik','Hız ve yay hasarı artar'], vit:['Dayanıklılık','Can artar'], lead:['Liderlik','Ordu sınırı ve gruba katma şansı artar'] };

// b: beden planı. pow: yaratık gücü (gruba katma zorluğu ve ödül)
const U = (n,b,hp,dmg,arm,spd,rng,cd,pow,o={}) => ({ n,b,hp,dmg,arm,spd,rng,cd,pow,size:1,...o });
export const UNITS = {
  koylu:   U('Köylü asker','human',55,8,0,4.0,1.9,1.3,1,{gear:0,w:'axe',up:'mizrakci'}),
  mizrakci:U('Mızraklı asker','human',85,13,4,4.0,2.7,1.4,2,{gear:2,w:'spear',sh:1,up:'sovalye'}),
  sovalye: U('Şövalye','human',150,22,11,3.8,2.1,1.2,5,{gear:4,w:'sword',sh:1}),
  okcu:    U('İnsan okçu','human',55,12,1,4.0,30,2.2,2,{gear:1,w:'bow'}),
  elf_okcu:U('Elf okçu','elf',65,17,2,5.0,36,1.9,3,{gear:1,w:'bow',up:'elf_muhafiz'}),
  elf_muhafiz:U('Elf muhafızı','elf',120,24,7,5.3,2.1,0.95,5,{gear:5,w:'sword',sh:1}),
  ork:     U('Ork savaşçı','orc',120,17,4,3.8,2.2,1.5,3,{gear:1,w:'axe',up:'ork_ofkeli'}),
  ork_ofkeli:U('Öfkeli ork','orc',200,32,8,4.2,2.5,1.4,6,{gear:3,w:'axe',size:1.1}),
  goblin:  U('Goblin yağmacı','goblin',45,8,0,4.9,1.7,1.0,1,{gear:0,w:'sword',up:'goblin_okcu'}),
  goblin_okcu:U('Goblin okçu','goblin',50,11,1,4.9,28,2.0,2,{gear:1,w:'bow'}),
  hobbit:  U('Hobbit avcı','hobbit',50,10,1,4.6,28,1.8,1,{gear:1,w:'bow',up:'hobbit_muhafiz'}),
  hobbit_muhafiz:U('Hobbit muhafız','hobbit',105,16,7,4.6,1.8,1.0,3,{gear:3,w:'sword',sh:1}),
  melek:   U('Melek savaşçı','angel',90,16,5,5.0,2.1,1.1,3,{gear:3,w:'sword',sh:1,up:'bas_melek'}),
  bas_melek:U('Baş melek','angel',255,36,13,4.8,2.9,1.2,9,{gear:5,w:'spear',size:1.18,kanat:1}),
  iblis:   U('İblis','demon',95,17,3,4.8,2.0,1.1,3,{gear:0,w:'sword',up:'seytan_lord'}),
  seytan_lord:U('Şeytan lordu','demon',270,38,12,4.6,2.8,1.2,9,{gear:7,w:'sword',size:1.25,kanat:1}),
  kurt:    U('Kurt insan','wolf',110,19,3,5.8,1.9,1.0,3,{gear:1,w:'claw',up:'alfa_kurt'}),
  alfa_kurt:U('Alfa kurt','wolf',210,31,7,6.2,2.2,0.95,6,{gear:3,w:'claw',size:1.18}),
  kaplan:  U('Kaplan savaşçı','tiger',105,21,3,5.8,2.0,0.95,4,{gear:1,w:'sword',up:'kaplan_golge'}),
  kaplan_golge:U('Gölge kaplan','tiger',190,34,7,6.4,2.1,0.85,7,{gear:3,w:'sword',size:1.1}),
  gardiyan:U('Konvoy gardiyanı','human',105,15,7,4.4,2.1,1.2,3,{gear:3,w:'sword',sh:1}),
  haydut:  U('Haydut','human',62,10,2,4.4,1.9,1.2,2,{gear:1,w:'axe',up:'mizrakci'}),
  haydut_okcu:U('Haydut okçu','human',50,10,1,4.4,28,2.3,2,{gear:1,w:'bow',up:'okcu'}),
  iskelet: U('İskelet savaşçı','skeleton',55,12,2,3.8,2.0,1.3,2,{gear:0,w:'sword',sh:1}),
  trol:    U('Mağara trolü','troll',340,42,6,3.0,3.2,2.1,7,{gear:0,w:'club',size:1.6}),
  minotor: U('Minotor','minotaur',260,36,7,4.4,3.0,1.6,7,{gear:2,w:'axe',size:1.35}),
  ari:     U('Dişi savaşçı arı','bee',70,14,2,6.4,2.2,1.2,2,{fly:1.5,poison:4}),
  ari_erkek:U('Erkek arı','drone',90,10,3,5.8,2.2,1.3,2,{fly:1.5}),
  kralice: U('Kraliçe arı','queen',320,30,8,5.4,3,1.2,9,{fly:1.8,poison:8,size:1.6}),
  mantis:  U('Dev peygamber devesi','mantis',150,30,5,5.2,2.9,1.25,5,{size:1.1}),
  mantis_kral:U('Orkide peygamber devesi','mantis2',280,46,8,5.6,3.4,1.1,9,{size:1.45}),
  orumcek: U('Dev örümcek','spider',95,16,3,5.6,2.3,1.2,2,{poison:4}),
  orumcek_kadin:U('Örümcek kadın','arachne',190,26,6,5.4,2.9,1.1,6,{poison:5,web:1}),
  akrep:   U('Dev akrep','scorpion',160,24,10,4.4,3.0,1.6,5,{poison:8}),
  wyvern:  U('Wyvern','wyvern',420,44,9,6.2,4.4,1.8,12,{fly:1.2,boss:1,size:1.25}),
  ejderha: U('Kızıl ejderha','dragon',1100,75,18,5.0,6,2.0,25,{boss:1,fire:1,size:1.7}),
  ejder_buz:U('Buz ejderhası','dragon2',950,66,16,5.2,6,2.0,22,{boss:1,fire:1,size:1.55}),
};
// binek olabilen yaratıklar: kaçıncı levelde binilir
export const CANAVAR_BINEK = { ari:8, ari_erkek:8, kralice:10, orumcek:8, akrep:8, mantis:8, mantis_kral:12, wyvern:15, ejderha:20, ejder_buz:20 };
export const MATS = [
  { n:'Paslı', c:0x6b5a48, m:.35, r:.9 }, { n:'Deri', c:0x5a3a24, m:0, r:.75 }, { n:'Perçinli', c:0x4a3a30, m:.3, r:.6 },
  { n:'Zincir', c:0x7c8288, m:.85, r:.5 }, { n:'Çelik', c:0xaab0b8, m:1, r:.32 }, { n:'Elf gümüşü', c:0xc4d8d4, m:1, r:.2 },
  { n:'Ejder pulu', c:0x7a2420, m:.55, r:.35 }, { n:'Şeytan demiri', c:0x2c2430, m:.95, r:.28 },
];
export const SLOTS = { head:'Miğfer', omuz:'Omuz', body:'Zırh', hands:'Eldiven', feet:'Çizme', weapon:'Silah', bow:'Yay', shield:'Kalkan' };
export const WEAPONS = { sword:['kılıç',1,1,2.3], axe:['balta',1.3,1.25,2.2], spear:['mızrak',1.1,1.1,3.1], club:['topuz',1.45,1.4,2.2], claw:['pençe',.9,.8,1.9] };
// Omuz kutusuna giren pelerinin adı ve rengi, eşya seviyesine göre
export const PELERIN = [['Keten',0x6a5a44],['Yün',0x3c3a3a],['Avcı',0x2c4024],['Kadife',0x5e1218],['Soylu',0x1a2a50],['Elf ipeği',0x8fa89e],['Ejder işlemeli',0x7a2614],['Gece',0x19161f]];
export const QUAL = ['','Sağlam','Usta işi','Efsanevi'];

// x,y: -1..1 dünya konumu. En yakın bölge merkezi (gürültüyle kaydırılmış) araziyi belirler.
export const REGIONS = [
  { id:'ova', n:'Altın Ova', x:0,y:.08, g:0x71803f,g2:0x9a9148, tree:.25, h:3, fog:0xb9c4c2, race:'human', foes:['koylu','okcu','mizrakci','iskelet','goblin'], tier:0, good:'tahil' },
  { id:'tepe', n:'Yeşil Tepeler', x:-.26,y:.4, g:0x5f8a3c,g2:0x7fa04a, tree:.4, h:8, fog:0xb6cbb8, race:'hobbit', foes:['goblin','goblin_okcu','ari','ari_erkek'], tier:0, good:'sarap' },
  { id:'elf', n:'Gümüş Orman', x:-.6,y:.02, g:0x3d6b45,g2:0x55805a, tree:1, h:7, fog:0x9fc0b4, race:'elf', foes:['elf_okcu','elf_muhafiz','orumcek'], tier:2, good:'iksir' },
  { id:'bozkir', n:'Kızıl Bozkır', x:.55,y:.02, g:0x9a6a3c,g2:0xb08048, tree:.12, h:6, fog:0xd0b090, race:'orc', foes:['ork','ork_ofkeli','goblin','minotor'], tier:2, good:'demir' },
  { id:'batak', n:'Çürük Bataklık', x:-.5,y:.72, g:0x47502f,g2:0x3a4530, tree:.6, h:1.5, fog:0x7d8a6c, race:'goblin', foes:['goblin','goblin_okcu','trol','orumcek'], tier:1, good:'mantar' },
  { id:'kul', n:'Kül Diyarı', x:.68,y:.7, g:0x3a302e,g2:0x5a2c20, tree:.1, h:16, fog:0x6a3a30, race:'demon', foes:['iblis','seytan_lord','iskelet','ejderha'], tier:5, good:'kukurt' },
  { id:'ayaz', n:'Ayaz Tepeler', x:-.28,y:-.62, g:0xd4dce2,g2:0xaebac4, tree:.5, h:16, fog:0xc8d6e0, race:'wolf', foes:['kurt','alfa_kurt','trol','ejder_buz'], tier:3, good:'kurk' },
  { id:'kaplan', n:'Kaplan Ormanı', x:.12,y:.68, g:0x3f7030,g2:0x5c8230, tree:1.1, h:8, fog:0xa0bf98, race:'tiger', foes:['kaplan','kaplan_golge','mantis'], tier:3, good:'baharat' },
  { id:'kovan', n:'Dev Kovan Vadisi', x:.24,y:-.36, g:0x86963a,g2:0xb0a040, tree:.35, h:5, fog:0xd6c890, race:'human', foes:['ari','ari','ari_erkek','mantis','mantis_kral'], tier:1, good:'bal' },
  { id:'ag', n:'Ağ Ormanı', x:-.78,y:-.45, g:0x38402f,g2:0x4a4838, tree:1.1, h:8, fog:0x6f7a78, race:'elf', foes:['orumcek','orumcek_kadin','iskelet'], tier:3, good:'ipek' },
  { id:'ejder', n:'Ejder Dağları', x:.72,y:-.62, g:0x6a625c,g2:0x857a70, tree:.2, h:34, fog:0xa8a4a8, race:'orc', foes:['wyvern','trol','ejderha','minotor'], tier:5, good:'mucevher' },
  { id:'col', n:'Güneş Çölü', x:.4,y:.36, g:0xc7a266,g2:0xd8b87a, tree:.04, h:7, fog:0xe0caa0, race:'human', foes:['akrep','iskelet','minotor'], tier:2, good:'tuz' },
  { id:'gok', n:'Işık Yaylası', x:.22,y:-.82, g:0x9aa87a,g2:0xc4c09a, tree:.3, h:15, fog:0xe6e2d2, race:'angel', foes:['melek','bas_melek','iblis','wyvern'], tier:4, good:'nur' },
];
// yenebilen mallar: ucuzdan pahalıya, askerler bu sırayla yer
export const YEMEK = ['tahil','mantar','et','sarap','bal','ekmek'];
// savaşta ayrı emir alan birlikler
export const BIRLIK = { piyade:'Piyade', okcu:'Okçu', yaratik:'Yaratık' };
export const DIZILIS = { sira:['Sıra','Yan yana düzenli dururlar.'], duvar:['Kalkan duvarı','Omuz omuza verip kalkan kaldırırlar, yerlerini bırakmazlar.'], daginik:['Dağınık','Aralıklı dururlar, alan hasarından az etkilenirler.'], kare:['Kare','İçi boş kare kurup dört yana bakarlar, çevrilince dayanırlar.'], daire:['Daire','Halka olup dışarı bakarlar, arkaları açık kalmaz.'], kama:['Kama','Üçgen olup düşman sırasını yarmaya giderler.'], kol:['Yürüyüş kolu','İkişerli dizilirler, dar yollardan geçerler.'] };
export const GOODS = {
  tahil:['Tahıl',8], sarap:['Şarap',22], iksir:['İksir otu',48], demir:['Demir',30], mantar:['Mantar',12], kukurt:['Kükürt',55],
  kurk:['Kürk',40], baharat:['Baharat',52], bal:['Bal',26], ipek:['Örümcek ipeği',60], mucevher:['Mücevher',120], tuz:['Tuz',16], nur:['Nur taşı',90], et:['Kurutulmuş et',18], ekmek:['Ekmek',14],
};
const NAMES = {
  ova:['Yurtkale','Altınbaşak','Taşköprü','Güneyhisar'], tepe:['Fındıkoyuk','Ballıtepe','Derindere'], elf:['Gümüşdal','Ayışığı','Yaprakhan'],
  bozkir:['Kızılkaya','Kemikkıran','Demirdiş'], batak:['Çamurdere','Kurbağalı','Pasçukur'], kul:['Korhisar','Lavkapı','Karaboynuz'],
  ayaz:['Uluma','Buzdişi','Akzirve'], kaplan:['Çizgilipençe','Sarmaşık','Pusudere'], kovan:['Petekhan','Çiçekova','Kanatlı'],
  ag:['Örüntü','Gecedal','İpekpınar'], ejder:['Pulkaya','Ejdergöz','Kartalyuva'], col:['Kumsaray','Vaha','Tuzhan'], gok:['Nurkale','Akkanat','Seherhan'],
};
export const CITIES = [];
REGIONS.forEach((r,ri)=>NAMES[r.id].forEach((n,i)=>{
  const a=ri*1.7+i*(6.283/NAMES[r.id].length), d=i===0&&r.id!=='ova'?.03:.13;
  CITIES.push({ id:CITIES.length, n, reg:ri, x:r.x+Math.cos(a)*d, y:r.y+Math.sin(a)*d*.9, tier:r.tier, big:i===0 });
}));
export const BUILD = {
  kisla:['Kışla','Her gün şehirde yeni askerler hazır olur.',5,220],
  pazar:['Pazar','Günlük altın gelirini artırır.',5,180],
  sur:['Sur','Şehirde saklayabildiğin asker sayısını artırır.',5,200],
  demirci:['Demirci','Daha iyi zırh ve silah satılır.',5,260],
  kovan:['Kovan','Arı kolonisi kurmanı sağlar.',5,240],
};

/* ---- Oyuncunun kurabildikleri ---- */
// [ad, açıklama, {maliyet}, grup, yarıçap, yükseklik eki]
export const KIT={
  temel:['Taş temel','Evin tabanı. Önce bunu koy.',{odun:2,tas:6},'Ev',2], duvar:['Ahşap duvar','Temelin kenarına oturur.',{odun:5},'Ev',2], duvar_tas:['Taş duvar','Ahşaptan daha sağlamdır.',{tas:8},'Ev',2], pencere:['Pencereli duvar','Işık alan duvar.',{odun:6},'Ev',2], kapi:['Kapılı duvar','İçeri buradan girilir.',{odun:6,demir:1},'Ev',2], doseme:['Döşeme','Üst kat zemini ya da düz tavan.',{odun:6},'Ev',2], cati:['Kiremit çatı','Eğimli çatı parçası.',{odun:5,tas:3},'Ev',2], cati_ucu:['Çatı üçgeni','Çatının yan boşluğunu kapatır.',{odun:4},'Ev',2], merdiven:['Merdiven','Üst kata çıkarır.',{odun:6},'Ev',2], direk:['Direk','Taşıyıcı direk.',{odun:2},'Ev',.3],
  kazik:['Kazık duvar','Ucuz ve hızlı savunma.',{odun:8},'Sur',2], sur:['Taş sur','Kalın sur duvarı.',{tas:26},'Sur',3], sur_kapi:['Sur kapısı','Surun büyük kapısı.',{tas:36,odun:12,demir:4},'Sur',3.7], kule:['Sur kulesi','Köşelere yakışır.',{tas:45,odun:8},'Sur',3], cit:['Çit','Bahçe ve tarla çevirir.',{odun:3},'Sur',2], mesale:['Meşale','Gece çevreyi aydınlatır.',{odun:1},'Sur',.2],
  merkez:['Şehir kalesi','Boş araziye YENİ ŞEHİR kurar.',{odun:60,tas:80,demir:8,altin:500},'Şehir',8], ev:['Köy evi','Günlük geliri ve şehirde saklanan asker sınırını artırır.',{odun:30,tas:14},'Şehir',4.5], kisla:['Kışla','Her gün yeni askerler hazırlar.',{odun:45,tas:30,demir:4},'Şehir',7.5], pazar:['Pazar','Günlük altın gelirini artırır.',{odun:30,altin:80},'Şehir',5.5], demirci:['Demirci','Daha iyi zırh ve silah satılır.',{odun:25,tas:35,demir:8},'Şehir',4], kovan:['Dev kovan','Arı kolonisi kurmanı sağlar.',{odun:20,tas:10,altin:120},'Şehir',3.4],
  oduncu:['Oduncu kulübesi','Her gün 14 odun üretir.',{odun:25,tas:6},'Üretim',5], tasocagi:['Taş ocağı','Her gün 12 taş ve 2 demir üretir.',{odun:20,tas:10},'Üretim',4], ciftlik:['Çiftlik','Her gün 6 tahıl üretir.',{odun:25},'Üretim',8], sandik:['Sandık','Yakınında çantana erişirsin.',{odun:6,demir:1},'Üretim',.6],
};
export const RES={ odun:'Odun', tas:'Taş', demir:'Demir', altin:'Altın' };
export const BASE_CITIES=CITIES.length;
export const SURUM = '1.5.0'; // masaustu/package.json ile aynı
