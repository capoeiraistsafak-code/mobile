/* ===== 1. ENSTRÜMANLAR =====
 t: pluck (mızrap/parmak) bow (yay) zither (kanun) wind (nefesli) key (tuşlu) perc (vurmalı)
 ak: [düzen adı, teller, wr]  teller soldan sağa üstten alta; "+" aynı sıradaki eş teller
 Notalar enstrümanın kendi nota adıyla yazılır; wr = duyulan ses eksi yazılan ses (yarım ses) */
const G={h:'Türk halk müziği',s:'Türk sanat müziği',g:'Gitar ailesi ve telliler',y:'Yaylılar',n:'Nefesliler',k:'Tuşlular',v:'Yerel vurmalılar',b:'Diğer vurmalılar'};
const BAG=[['Bağlama düzeni (La Re Mi)','E3+E2 D3+D3 A3+A3+A2'],['Bozuk düzen (La Re Sol)','G3+G2 D3+D3 A3+A3+A2'],['Misket düzeni (La Re Fa♯)','F#3+F#2 D3+D3 A3+A3+A2'],['Müstezat düzeni (La Re Fa)','F3+F2 D3+D3 A3+A3+A2'],['Abdal düzeni (La La Sol)','G3+G2 A3+A3 A3+A3+A2']];
const bag=(wr,first)=>{const b=BAG.map(a=>[...a,wr]);if(first)b.unshift(b.splice(first,1)[0]);return b};
const GIT=[['Standart (Mi La Re Sol Si Mi)','E2 A2 D3 G3 B3 E4'],['Drop D (Re La Re Sol Si Mi)','D2 A2 D3 G3 B3 E4'],['Yarım ses pes','D#2 G#2 C#3 F#3 A#3 D#4'],['Tam ses pes','D2 G2 C3 F3 A3 D4'],['DADGAD','D2 A2 D3 G3 A3 D4'],['Açık Sol','D2 G2 D3 G3 B3 D4'],['Açık Re','D2 A2 D3 F#3 A3 D4']];
const UD=[['Türk akordu','F#2 B2+B2 E3+E3 A3+A3 D4+D4 G4+G4',-5],['Arap akordu','C2 F2+F2 A2+A2 D3+D3 G3+G3 C4+C4',0]];
const di=(a,n,alt={})=>{const s=[0,2,4,5,7,9,11],N=['C','D','E','F','G','A','B'];let o=[],i=5,oc=a;while(o.length<n){const k=N[i%7];o.push((alt[k]||k)+oc);i++;if(i%7===0)oc++}return o.join(' ')};
const I=[
{id:'kisa',n:'Bağlama (kısa sap)',g:'h',t:'pluck',tim:'saz',i:'saz',ord:1,fr:19,pd:1,ak:bag(5)},
{id:'uzun',n:'Bağlama (uzun sap)',g:'h',t:'pluck',tim:'saz',i:'saz',ord:1,fr:23,pd:1,ak:bag(0,1)},
{id:'cura',n:'Cura',g:'h',t:'pluck',tim:'cura',i:'saz',ord:1,fr:17,pd:1,ak:bag(12,1)},
{id:'divan',n:'Divan sazı',g:'h',t:'pluck',tim:'saz',i:'saz',ord:1,fr:23,pd:1,ak:bag(-7,1)},
{id:'tanbura',n:'Tambura (halk)',g:'h',t:'pluck',tim:'saz',i:'saz',ord:1,fr:23,pd:1,ak:bag(0,1)},
{id:'kabak',n:'Kabak kemane',g:'h',t:'bow',tim:'kabak',i:'kem',ak:[['La Re La Re','A3 D4 A4 D5'],['Re Sol Re La','D3 G3 D4 A4'],['Sol Re La Mi (keman gibi)','G3 D4 A4 E5']],es:1},
{id:'kkem',n:'Karadeniz kemençesi',g:'h',t:'bow',tim:'kkem',i:'kem',ak:[['Re Sol Do','D4 G4 C5'],['Mi La Re','E4 A4 D5'],['Si Mi La','B3 E4 A4']],es:1},
{id:'tar',n:'Tar',g:'h',t:'pluck',tim:'tar',i:'saz',ord:1,fr:22,ak:[['Do Sol Do','C4+C4 G3+G3 C4+C4']],es:1},
{id:'kaval',n:'Kaval',g:'h',t:'wind',tim:'kaval',i:'nef',r:[62,86],ak:[['Kaval','D4 E4 G4 A4 D5 A5',0]]},
{id:'zurna',n:'Zurna',g:'h',t:'wind',tim:'zurna',i:'kla',r:[58,82],ak:[['Orta kaba zurna','A3 D4 E4 A4 D5',0]]},
{id:'mey',n:'Mey / Duduk',g:'h',t:'wind',tim:'mey',i:'nef',r:[55,74],ak:[['La','G3 A3 D4 E4 A4',0],['Sol','G3 A3 D4 E4 A4',-2]]},
{id:'sipsi',n:'Sipsi',g:'h',t:'wind',tim:'sipsi',i:'nef',r:[67,86],ak:[['Sipsi','A4 D5 E5 A5',0]]},
{id:'tulum',n:'Tulum',g:'h',t:'wind',tim:'tulum',i:'kla',r:[65,81],ak:[['Tulum','A4 B4 E5',0]]},
{id:'ud',n:'Ud',g:'s',t:'pluck',tim:'ud',i:'ud',ord:1,fl:1,ak:UD},
{id:'kanun',n:'Kanun',g:'s',t:'zither',tim:'kanun',i:'kan',ak:[['Doğal (Do majör)',di(2,26)],['Hicaz (Re)',di(2,26,{E:'D#',F:'F#'})],['Nihavent (Sol)',di(2,26,{B:'A#',E:'D#'})],['Buselik (La)',di(2,26,{G:'G#'})]],es:1},
{id:'tanbur',n:'Tanbur',g:'s',t:'pluck',tim:'tanbur',i:'saz',ord:1,fl:1,ak:[['Yegâh düzeni','D2 D3+D3 A2+A2 D3+D3',-5],['Kaba rast düzeni','D2 D3+D3 G2+G2 D3+D3',-5]],es:1},
{id:'lavta',n:'Lavta',g:'s',t:'pluck',tim:'ud',i:'ud',ord:1,fl:1,ak:[['La Re La Re','A2 D3+D3 A3+A3 D4+D4',-5],['Sol Re La Re','G2 D3+D3 A3+A3 D4+D4',-5]],es:1},
{id:'cumbus',n:'Cümbüş',g:'s',t:'pluck',tim:'cumbus',i:'ban',ord:1,fl:1,ak:[['Cümbüş akordu','A2+A2 B2+B2 E3+E3 A3+A3 D4+D4 G4+G4'],['Ud gibi (Türk akordu)','F#2+F#2 B2+B2 E3+E3 A3+A3 D4+D4 G4+G4',-5]]},
{id:'klkem',n:'Klasik kemençe',g:'s',t:'bow',tim:'kabak',i:'kem',ak:[['Neva Rast Yegâh','D4 G4 D5',-5],['Dört telli','D4 G4 D5 A5',-5]],es:1},
{id:'rebab',n:'Rebap',g:'s',t:'bow',tim:'kabak',i:'kem',ak:[['Re La Re','D3 A3 D4']],es:1},
{id:'ney',n:'Ney',g:'s',t:'wind',tim:'ney',i:'nef',r:[62,86],ak:[['Kız neyi (La perdesi Si duyulur)','D4 G4 A4 D5 A5',2],['Mansur ney (La duyulur)','D4 G4 A4 D5 A5',0],['Şah ney (Sol duyulur)','D4 G4 A4 D5 A5',-2],['Bolahenk ney (Mi duyulur)','D4 G4 A4 D5 A5',-5]]},
{id:'akustik',n:'Akustik gitar',g:'g',t:'pluck',tim:'celik',i:'git',ord:1,ch:1,fr:14,ak:GIT},
{id:'klasik',n:'Klasik gitar',g:'g',t:'pluck',tim:'naylon',i:'git',ord:1,ch:1,fr:12,ak:GIT},
{id:'elektro',n:'Elektro gitar',g:'g',t:'pluck',tim:'elektro',i:'git',ord:1,ch:1,fr:15,ak:GIT},
{id:'on2',n:'12 telli gitar',g:'g',t:'pluck',tim:'celik',i:'git',ord:1,ch:1,fr:12,ak:[['Standart','E3+E2 A3+A2 D4+D3 G4+G3 B3+B3 E4+E4']]},
{id:'bas',n:'Bas gitar (4 telli)',g:'g',t:'pluck',tim:'bas',i:'git',ord:1,fr:14,ak:[['Standart (Mi La Re Sol)','E1 A1 D2 G2'],['Drop D','D1 A1 D2 G2']]},
{id:'bas5',n:'Bas gitar (5 telli)',g:'g',t:'pluck',tim:'bas',i:'git',ord:1,fr:14,ak:[['Standart (Si Mi La Re Sol)','B0 E1 A1 D2 G2']]},
{id:'uke',n:'Ukulele',g:'g',t:'pluck',tim:'uke',i:'git',ord:1,ch:1,fr:12,ak:[['Standart (Sol Do Mi La)','G4 C4 E4 A4'],['Kalın Sol','G3 C4 E4 A4'],['Bariton','D3 G3 B3 E4']]},
{id:'mando',n:'Mandolin',g:'g',t:'pluck',tim:'cura',i:'ud',ord:1,ch:1,fr:12,ak:[['Standart (Sol Re La Mi)','G3+G3 D4+D4 A4+A4 E5+E5']]},
{id:'banjo',n:'Banjo',g:'g',t:'pluck',tim:'cumbus',i:'ban',ord:1,ch:1,fr:12,ak:[['Açık Sol','G4 D3 G3 B3 D4'],['Do düzeni','G4 C3 G3 B3 D4']]},
{id:'buzuki',n:'Buzuki',g:'g',t:'pluck',tim:'cura',i:'saz',ord:1,ch:1,fr:14,ak:[['Do Fa La Re','C4+C3 F4+F3 A3+A3 D4+D4'],['Üç sıra (Re La Re)','D4+D3 A3+A3 D4+D4']]},
{id:'keman',n:'Keman',g:'y',t:'bow',tim:'keman',i:'kem',ak:[['Standart (Sol Re La Mi)','G3 D4 A4 E5'],['Türk müziği (Sol Re La Re)','G3 D4 A4 D5']]},
{id:'viyola',n:'Viyola',g:'y',t:'bow',tim:'keman',i:'kem',ak:[['Standart (Do Sol Re La)','C3 G3 D4 A4']]},
{id:'cello',n:'Viyolonsel (çello)',g:'y',t:'bow',tim:'cello',i:'kem',ak:[['Standart (Do Sol Re La)','C2 G2 D3 A3']]},
{id:'kbas',n:'Kontrbas',g:'y',t:'bow',tim:'cello',i:'kem',ak:[['Standart (Mi La Re Sol)','E1 A1 D2 G2']]},
{id:'klarnet',n:'Klarnet',g:'n',t:'wind',tim:'klarnet',i:'kla',r:[52,86],ak:[['Sol klarnet','G3 D4 G4 A4 D5 G5',-5],['Si♭ klarnet','G3 C4 G4 B4 C5 G5',-2],['La klarnet','G3 C4 G4 C5 G5',-3],['Do klarnet','G3 C4 G4 A4 C5',0],['Mi♭ klarnet','G3 C4 G4 C5 G5',3]]},
{id:'flut',n:'Yan flüt',g:'n',t:'wind',tim:'flut',i:'nef',r:[60,96],ak:[['Do flüt','A4 D5 A5',0]]},
{id:'blok',n:'Blok flüt',g:'n',t:'wind',tim:'flut',i:'nef',r:[60,86],ak:[['Soprano (bir oktav tiz duyulur)','G4 A4 B4 D5',12],['Alto','F4 A4 C5 F5',0]]},
{id:'saks',n:'Saksafon',g:'n',t:'wind',tim:'saks',i:'kla',r:[58,89],ak:[['Alto (Mi♭)','F#4 B4 F#5 G4',-9],['Tenor (Si♭)','B4 F#4 G4 B3',-14],['Soprano (Si♭)','B4 F#4 G4',-2]]},
{id:'tromp',n:'Trompet',g:'n',t:'wind',tim:'tromp',i:'kla',r:[54,84],ak:[['Si♭ trompet','G4 C5 B4 G5',-2]]},
{id:'obua',n:'Obua',g:'n',t:'wind',tim:'zurna',i:'kla',r:[58,89],ak:[['Do','A4 D5 A5',0]]},
{id:'agiz',n:'Ağız mızıkası',g:'n',t:'wind',tim:'akord',i:'akr',r:[60,96],ak:[['Do','C4 E4 G4 A4 C5',0]]},
{id:'akordeon',n:'Akordeon',g:'k',t:'key',tim:'akord',i:'akr',r:[53,93],bas:1,ak:[['La = 440 kontrolü','A3 C4 D4 E4 F4 G4 A4 B4 C5',0]]},
{id:'piyano',n:'Piyano',g:'k',t:'key',tim:'piyano',i:'tus',r:[21,108],ak:[['Orta oktav','C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4 A4 A#4 B4',0]]},
{id:'org',n:'Org',g:'k',t:'key',tim:'org',i:'tus',r:[36,96],ak:[['Orta oktav','C4 D4 E4 F4 G4 A4 B4',0]]},
{id:'melod',n:'Melodika',g:'k',t:'key',tim:'akord',i:'tus',r:[53,89],ak:[['Orta oktav','C4 D4 E4 F4 G4 A4 B4',0]]},
{id:'bateri',n:'Bateri',g:'b',t:'perc',i:'dav'},
{id:'darbuka',n:'Darbuka',g:'v',t:'perc',i:'dav'},
{id:'davul',n:'Davul (asma)',g:'v',t:'perc',i:'dav'},
{id:'koltuk',n:'Koltuk davulu',g:'v',t:'perc',i:'dav'},
{id:'bendir',n:'Bendir',g:'v',t:'perc',i:'dav'},
{id:'def',n:'Tef (zilli def)',g:'v',t:'perc',i:'dav'},
{id:'kudum',n:'Kudüm',g:'v',t:'perc',i:'dav'},
{id:'kasik',n:'Kaşık',g:'v',t:'perc',i:'dav'},
{id:'zil',n:'Parmak zili',g:'v',t:'perc',i:'dav'},
{id:'cajon',n:'Cajon',g:'b',t:'perc',i:'dav'},
{id:'bongo',n:'Bongo',g:'b',t:'perc',i:'dav'}];
const PCAK=[['Bütün notalar','C3 D3 E3 F3 G3 A3 B3 C4',0]];
for(const x of I)if(x.t==='perc'){x.ak=PCAK}
const byId=Object.fromEntries(I.map(x=>[x.id,x]));

/* perde aralıkları (sent), bir oktavda 17 perde */
const PD=[90,145,204,294,355,408,498,588,650,702,792,855,906,996,1060,1100,1200];

/* ===== 2. SES RENKLERİ ===== */
/* s: tiz kaybı, w: vuruş yumuşaklığı, T: çınlama (sn), p: mızrap yeri, b: gövde [frekans, dB, Q], lp */
const PL={
 naylon:{s:.42,w:4,T:3,p:.24,b:[[105,5,1.4],[215,4,1.2]],lp:4200},
 celik:{s:.16,w:1,T:4.2,p:.14,b:[[100,4,1.2],[200,3,1],[3200,3,.8]],lp:8500},
 elektro:{s:.2,w:1,T:5,p:.2,b:[[700,4,.7],[2600,5,1]],lp:4800},
 saz:{s:.09,w:0,T:3.2,p:.07,b:[[330,5,1.2],[1500,4,1],[3400,4,1]],lp:9000,v:.8},
 cura:{s:.08,w:0,T:2.2,p:.08,b:[[600,5,1.2],[2600,4,1]],lp:10000,v:.75},
 tar:{s:.1,w:0,T:1.7,p:.1,b:[[450,7,1.8],[2000,4,1]],lp:8000},
 tanbur:{s:.13,w:1,T:4.2,p:.06,b:[[260,6,1.4],[1100,4,1]],lp:6500},
 ud:{s:.4,w:2,T:1.8,p:.13,b:[[130,6,1.3],[300,4,1.2]],lp:4600},
 cumbus:{s:.12,w:0,T:1.1,p:.11,b:[[480,9,2.2],[1300,6,1.6]],lp:7500,v:.8},
 kanun:{s:.14,w:0,T:2.8,p:.09,b:[[420,4,1.2],[1900,4,1]],lp:9000},
 uke:{s:.4,w:3,T:1.5,p:.22,b:[[280,6,1.4],[560,4,1.2]],lp:5200},
 bas:{s:.35,w:5,T:4.5,p:.2,b:[[90,5,1],[750,2,1]],lp:2600,v:1.15}};
/* h: harmonikler, a: başlangıç, vb: titreşim (sent), n: nefes, lp, det: dil farkı (sent) */
const saw=(n,k=1)=>Array.from({length:n},(_,i)=>1/Math.pow(i+1,k));
const SU={
 keman:{h:saw(22,1),a:.07,vb:14,lp:5200,b:[[480,5,2],[1100,4,2],[2700,5,1.6]],v:.5},
 cello:{h:saw(24,1.05),a:.09,vb:11,lp:3200,b:[[220,5,1.6],[600,3,1.5]],v:.62},
 kabak:{h:saw(16,1.05),a:.08,vb:16,lp:3000,b:[[420,8,2.4],[950,5,2]],n:.012,v:.5},
 kkem:{h:saw(24,.8),a:.03,vb:7,lp:7000,b:[[900,7,2],[2300,6,2]],v:.38},
 klarnet:{h:[1,.04,.62,.05,.36,.06,.2,.06,.12,.04,.07],a:.035,vb:5,lp:3800,n:.008,b:[[1300,3,1.2]],v:.55},
 saks:{h:[.8,1,.8,.6,.45,.4,.3,.2,.16,.12,.08],a:.045,vb:14,lp:3600,n:.012,b:[[700,4,1.2]],v:.4},
 tromp:{h:[.6,.9,1,.9,.7,.55,.4,.3,.2,.14,.1],a:.04,vb:6,lp:4800,b:[[1200,4,1]],v:.36},
 flut:{h:[1,.34,.1,.04,.02],a:.06,vb:12,lp:5000,n:.03,v:.6},
 ney:{h:[1,.55,.3,.09,.05,.02],a:.11,vb:10,lp:2800,n:.075,v:.6},
 kaval:{h:[.7,1,.34,.16,.06],a:.08,vb:8,lp:3400,n:.05,v:.5},
 mey:{h:[1,.3,.7,.3,.34,.14,.1,.05],a:.07,vb:14,lp:2300,n:.015,b:[[520,5,1.6]],v:.55},
 zurna:{h:[.45,.7,1,.95,.8,.7,.6,.5,.35,.3,.22,.16],a:.02,vb:9,lp:7000,b:[[1500,6,1.6],[2900,5,1.6]],v:.26},
 sipsi:{h:[.8,.3,1,.3,.7,.25,.5,.2,.3],a:.015,vb:10,lp:6000,v:.34},
 tulum:{h:[.8,.6,1,.6,.7,.4,.4,.3,.2],a:.03,vb:0,lp:5000,det:9,v:.24},
 akord:{h:[1,.8,.7,.5,.45,.3,.28,.2,.16,.12,.1,.08],a:.035,vb:0,lp:4600,det:8,v:.24},
 org:{h:[1,.7,.45,.35,0,.22,0,.18],a:.012,vb:3,lp:5200,v:.36}};

/* vurmalı ses tarifleri: t=[başlangıç Hz, bitiş Hz, kayma sn, güç, sönme sn], n=[güç, sönme, alt Hz, üst Hz] */
const DR={
 K:{t:[[150,48,.035,1,.16]],n:[[.25,.006,800,6000]],v:1.05},S:{t:[[240,185,.02,.5,.07]],n:[[.8,.09,1200,9000]],v:.8},
 X:{t:[[820,800,.01,.8,.02],[1720,1700,.01,.5,.014]],n:[[.2,.01,1500,8000]],v:.6},
 H:{m:.022,v:.34},O:{m:.17,v:.34},R:{m:.36,ping:1,v:.34},C:{m:.62,v:.5},
 T1:{t:[[230,165,.05,1,.17]],n:[[.15,.02,500,5000]],v:.85},T2:{t:[[175,120,.05,1,.2]],n:[[.15,.02,400,4500]],v:.9},T3:{t:[[130,82,.06,1,.26]],n:[[.15,.02,300,4000]],v:1},
 dD:{t:[[118,88,.03,1,.17],[196,176,.03,.3,.07]],n:[[.12,.006,600,5000]],v:1},dT:{t:[[430,415,.01,.7,.035],[910,900,.01,.55,.03],[1480,1470,.01,.3,.02]],n:[[.55,.016,1500,10000]],v:.7},dK:{t:[[390,380,.01,.6,.028],[820,810,.01,.4,.022]],n:[[.35,.012,1200,8000]],v:.5},dS:{t:[[300,285,.01,.5,.03]],n:[[1,.03,700,7000]],v:.7},
 aD:{t:[[92,58,.05,1,.3],[150,112,.04,.35,.13]],n:[[.2,.01,200,3000]],v:1.15},aT:{t:[[330,300,.01,.55,.045],[690,670,.01,.3,.03]],n:[[.9,.03,900,9000]],v:.6},aK:{t:[[330,300,.01,.4,.03]],n:[[.6,.02,900,9000]],v:.42},
 kD:{t:[[122,92,.03,1,.15]],n:[[.15,.008,500,5000]],v:1},kT:{t:[[285,265,.02,.8,.07]],n:[[.4,.015,900,8000]],v:.65},kK:{t:[[255,240,.02,.6,.05]],n:[[.3,.012,900,8000]],v:.45},
 bD:{t:[[105,82,.03,1,.32],[172,160,.03,.35,.2]],n:[[.13,.16,900,4200]],v:1},bT:{t:[[330,320,.01,.6,.08],[540,530,.01,.4,.06]],n:[[.35,.05,900,6000]],v:.6},bK:{t:[[300,290,.01,.5,.05]],n:[[.22,.03,900,6000]],v:.42},
 fD:{t:[[205,170,.02,1,.12]],n:[[.14,.12,5200,14000]],v:.8},fT:{t:[[470,460,.01,.5,.04]],n:[[.55,.09,5200,14000]],v:.62},fK:{n:[[.8,.12,6000,15000]],v:.4},
 uD:{t:[[150,128,.03,1,.2],[262,248,.02,.4,.1]],n:[[.1,.008,600,5000]],v:.95},uT:{t:[[250,222,.02,1,.14],[430,410,.02,.35,.07]],n:[[.1,.008,900,6000]],v:.8},uK:{t:[[250,222,.02,.7,.08]],v:.55},
 wD:{t:[[980,960,.01,1,.03],[2150,2120,.01,.5,.016]],n:[[.25,.006,1500,9000]],v:.6},wT:{t:[[1420,1400,.01,1,.024],[2900,2880,.01,.4,.012]],n:[[.25,.005,2000,9000]],v:.55},wK:{t:[[1250,1240,.01,.7,.018]],v:.4},
 zD:{t:[[2350,2350,.01,1,.4],[5170,5170,.01,.5,.25],[8100,8100,.01,.25,.12]],v:.32},zT:{t:[[2700,2700,.01,1,.1],[5900,5900,.01,.5,.06]],v:.32},zK:{t:[[2700,2700,.01,.8,.05]],v:.22},
 cD:{t:[[108,72,.03,1,.13]],n:[[.2,.012,300,3500]],v:1},cT:{t:[[210,195,.01,.5,.04]],n:[[.8,.045,1000,9000]],v:.7},cK:{t:[[260,240,.01,.4,.03]],n:[[.5,.025,1200,9000]],v:.45},
 oD:{t:[[215,200,.02,1,.11]],n:[[.15,.006,800,6000]],v:.85},oT:{t:[[340,322,.02,1,.08]],n:[[.2,.006,900,8000]],v:.75},oK:{t:[[340,330,.01,.7,.03]],n:[[.4,.012,1500,9000]],v:.5},
 /* yumuşak bipler */
 b1:{t:[[700,700,.01,1,.05],[1400,1400,.01,.14,.03]],at:.006,v:.55},
 b2:{t:[[1047,1047,.01,1,.2],[2890,2890,.01,.16,.06]],at:.004,v:.38},
 b3:{t:[[523,523,.01,1,.09],[2050,2050,.01,.2,.018]],at:.003,v:.6}};
const BIP=[['b1','Yumuşak bip'],['b2','Cam çanı'],['b3','Ahşap damla']];
const LBL={K:'Bas davul',S:'Trampet',X:'Kenar',H:'Kapalı zil',O:'Açık zil',R:'Ride zili',C:'Crash zili',T1:'Tiz tom',T2:'Orta tom',T3:'Yer tomu'};
const kit3=(p,a='Düm',b='Tek',c='Ka')=>({D:[p+'D',a],T:[p+'T',b],K:[p+'K',c]});
const KIT={bateri:Object.fromEntries(['C','R','O','H','X','S','T1','T3','K'].map(k=>[k,[k,LBL[k]]])),
 darbuka:kit3('d'),davul:kit3('a','Tokmak','Çubuk','Hafif çubuk'),koltuk:kit3('k'),bendir:kit3('b'),def:kit3('f','Düm','Tek','Zil'),kudum:kit3('u','Düm (sağ)','Tek (sol)','Hafif'),kasik:kit3('w','Kalın','İnce','Hafif'),zil:kit3('z','Açık','Kapalı','Hafif'),cajon:kit3('c','Bas','Tiz','Hafif'),bongo:kit3('o','Kalın','İnce','Kenar')};
const PADS={
 bateri:[['C','Crash',.2,.17,.15,'m'],['R','Ride',.81,.18,.16,'m'],['T1','Tiz tom',.4,.3,.12,'s'],['T2','Orta tom',.62,.3,.12,'s'],['H','Kapalı zil',.13,.46,.115,'m'],['O','Açık zil',.12,.7,.1,'m'],['S','Trampet',.35,.57,.14,'s'],['X','Kenar',.32,.82,.09,'w'],['K','Bas davul',.58,.76,.17,'s'],['T3','Yer tomu',.84,.57,.14,'s']],
 darbuka:[['dD','Düm',.5,.5,.2,'z'],['dS','Tokat',.5,.5,.32,'z'],['dT','Tek (kenar)',.5,.5,.44,'s']],
 davul:[['aD','Tokmak',.5,.33,.27,'s'],['aT','Çubuk',.28,.8,.16,'w'],['aK','Hafif çubuk',.72,.8,.16,'w']],
 koltuk:[['kD','Düm',.5,.36,.27,'s'],['kT','Tek',.28,.82,.15,'w'],['kK','Ka',.72,.82,.15,'w']],
 bendir:[['bD','Düm',.5,.5,.24,'z'],['bT','Tek (kenar)',.5,.5,.44,'s']],
 def:[['fD','Düm',.5,.5,.2,'z'],['fT','Tek',.5,.5,.34,'z'],['fK','Ziller (kasnak)',.5,.5,.45,'m']],
 kudum:[['uD','Düm (kalın)',.7,.5,.25,'s'],['uT','Tek (ince)',.25,.5,.2,'s']],
 kasik:[['wD','Kalın',.3,.5,.2,'w'],['wT','İnce',.72,.5,.2,'w']],
 zil:[['zD','Açık',.3,.5,.2,'m'],['zT','Kapalı',.72,.5,.2,'m']],
 cajon:[['cD','Bas (orta)',.5,.62,.2,'w'],['cT','Tiz (üst kenar)',.32,.22,.16,'w'],['cK','Hafif',.7,.22,.16,'w']],
 bongo:[['oD','Kalın',.7,.5,.24,'s'],['oT','İnce',.25,.5,.19,'s'],['oK','Kenar',.48,.86,.1,'w']]};

/* ===== 3. RİTİMLER ===== [ad, pay, payda, birim başına adım, hız, desen] */
const RH=[
['Sofyan',4,4,1,100,'D.TK'],['Nim sofyan',2,4,1,100,'DT'],['Düyek',8,8,1,190,'DT.TD.T.'],['Maksum',4,4,2,100,'DT.TD.T.'],['Beledi',4,4,2,95,'DD.TD.T.'],['Saidi',4,4,2,100,'DT.DD.T.'],['Halay',4,4,2,110,'D.TKD.T.'],
['Malfuf',2,4,4,95,'D..T..T.'],['Çiftetelli',8,4,2,110,'D.TT.TT.D.D.T...'],['Semai',3,4,1,110,'DTT'],['Yürük semai',6,8,1,200,'DTTDT.'],['Türk aksağı',5,8,1,190,'D.T.T'],
['Devr-i hindi',7,8,1,210,'DTTD.T.'],['Devr-i turan',7,8,1,210,'D.T.T..'],['Horon',7,16,1,300,'D.T.T.K'],['Müsemmen',8,8,1,190,'D..T.T..'],['Aksak',9,8,1,230,'D.TKD.T.T'],['Roman havası',9,8,1,230,'D.T.D.TTT'],['Ağır zeybek',9,4,2,66,'D...T.K.D...T.T.T.'],['Teke zortlatması',9,16,1,290,'D.T.DKT.T'],['Aksak semai',10,8,1,170,'D..T.DDT..'],['Curcuna',10,16,1,280,'D.TT.D.T.T']];
const RB=[
['Rock',4,4,2,110,{K:'x...x...',S:'..x...x.',H:'xxxxxxxx'}],['Pop',4,4,2,104,{K:'x..xx...',S:'..x...x.',H:'xxxxxxxx'}],['Disko',4,4,2,120,{K:'x.x.x.x.',S:'..x...x.',O:'.x.x.x.x'}],
['Funk',4,4,4,96,{K:'x..x..x...x.....',S:'....x..x.x..x...',H:'x.x.x.x.x.x.x.x.'}],['Yarım tempo',4,4,2,90,{K:'x....x..',S:'....x...',H:'xxxxxxxx'}],['Shuffle',4,4,3,108,{K:'x.....x.....',S:'...x.....x..',H:'x.xx.xx.xx.x'}],['Swing',4,4,3,130,{R:'x..x.xx..x.x',H:'...x.....x..',K:'x...........'}],
['Reggae',4,4,2,76,{K:'....x...',X:'....x...',H:'xxxxxxxx'}],['Bossa nova',4,4,4,70,{K:'x..xx..xx..xx..x',X:'x..x..x...x..x..',H:'x.x.x.x.x.x.x.x.'}],['Marş',2,4,2,112,{K:'x...',S:'..xx',H:'x.x.'}],['Vals',3,4,2,130,{K:'x.....',S:'..x.x.',H:'xxxxxx'}],
['6/8 balad',6,8,1,170,{K:'x.....',S:'...x..',H:'xxxxxx'}],['12/8 blues',12,8,1,190,{K:'x.....x....x',S:'...x.....x..',H:'xxxxxxxxxxxx'}],['Beş dörtlük',5,4,2,140,{K:'x..x..x...',S:'....x...x.',R:'x.xxx.x.x.'}],['7/8',7,8,1,220,{K:'x...x..',S:'..x...x',H:'xxxxxxx'}],['Aksak 9/8',9,8,1,230,{K:'x...x....',S:'..x...x.x',H:'xxxxxxxxx'}]];
const ICO={git:'M14.5 9.5 21 3M19 3l2 2M9 9.5c1.8-1.8 3.6-.8 4.8.4s2.200 3-.3 4.700c-1.200.8-.6 2-1.600 3.600-1.500 2.400-5.200 2.600-7.200.6s-1.800-5.700.6-7.200c1.600-1 2.800-.4 3.700-2.100ZM9.700 14.300h.01',saz:'M11 13 21.500 2.500M18 3.500l2.500 2.500M11 13c1 3-1 6-4 7.500S2.500 20 3 17s4-5 8-4Z',ud:'M12.500 11.500 18 6l3 1M12.500 11.500c2.500 3 1 7-2 8.500s-7 .5-8-3 1-7 4-8 4.500.5 6 2.500ZM8 16h.01',kem:'M12 2v9M9.500 4h5M12 9c4 0 3.500 3 2.500 4.500S16.500 21 12 21s-3.500-6-2.500-7.500S8 9 12 9ZM20 4 17 21',kan:'M3 18h18L14 6H3ZM5 9h10M5 12h12M5 15h14',nef:'M4 20 20 4M9 13.500l1.500 1.500M12 10.500l1.500 1.500M15 7.500l1.500 1.500',kla:'M20 3 8 15l-5 3 3 3 3-5L21 4M11 10l2 2M14 7l2 2',ban:'M14 10 21 3M14 15a5.500 5.500 0 1 1-11 0 5.500 5.500 0 0 1 11 0ZM8.500 15h.01',tus:'M3 5h18v14H3ZM9 5v14M15 5v14M7.500 5v8h3V5M13.500 5v8h3V5',akr:'M3 5h5v14H3ZM16 5h5v14h-5ZM8 7l2 1.500L12 7l2 1.500L16 7M8 17l2-1.500 2 1.500 2-1.500 2 1.500M10 8.500v7M12 7v10M14 8.500v7',dav:'M4 8c0-4 16-4 16 0s-16 4-16 0ZM4 8v8c0 4 16 4 16 0V8M8 11v8M16 11v8'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[k]}"/></svg>`;
