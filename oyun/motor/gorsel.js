// Boz Motor görüntü ayarları: her özellik burada tanımlanır, hem motorun atölyesi hem de
// motorla yapılan oyun ayar ekranını bu listeden kendiliğinden kurar. Saf modül (three yok).
export const DUZEY = ['Kapalı', 'Düşük', 'Orta', 'Yüksek', 'Ultra'];
// Sıra önemlidir: ekranda 1'den başlayan numarayla bu sırada yazılır.
// en: en küçük düzey (0 kapatılabilir demek), hazir: Düşük, Orta, Yüksek, Ultra seçeneklerindeki düzeyler
export const BOLUM = { ana: 'Gerçekçi görüntünün 12 özelliği', yuzey: 'Yüzeyler', isik: 'Işık ve gölge', gok: 'Gökyüzü, hava ve su', dunya: 'Dünya', etki: 'Efektler ve film' };
export const OZELLIK = [
  // kullanıcının verdiği 12 terim, verdiği sırayla
  { b: 'ana', id: 'yukselti', ad: 'Gerçek yükselti', terim: 'Displacement', en: 0, hazir: [1, 2, 3, 4], ne: 'Düz yamaç gerçek dağa döner: kaya sırtları ve yarıklar yüzeyden dışarı çıkar, dağın kenarı girintili görünür.' },
  { b: 'ana', id: 'model', ad: 'Ayrıntılı modeller', terim: 'High Poly', en: 1, hazir: [1, 2, 3, 4], ne: 'Kutu gibi duran şekiller gerçek modele dönüşür. Ağaç, kaya, insan ve arazi ne kadar uzağa kadar tam ayrıntılı kalsın.' },
  { b: 'ana', id: 'kabartma', ad: 'Yüzey kabartması', terim: 'Normal Map', en: 0, hazir: [1, 2, 3, 4], ne: 'Taş, toprak ve kumaşın girinti çıkıntısı görünür. Yüksekte derinliği de olur.' },
  { b: 'ana', id: 'malzeme', ad: 'Gerçekçi malzeme', terim: 'PBR', en: 0, hazir: [1, 2, 3, 4], ne: 'Metal parlar, taş mat kalır, ıslak yüzey ışığı yansıtır.' },
  { b: 'ana', id: 'golge', ad: 'Gölge', terim: 'Shadow Map', en: 1, hazir: [1, 2, 3, 4], ne: 'Gölgenin keskinliği, uzaklığı ve ayağın yere bastığı yerdeki ince gölge.' },
  { b: 'ana', id: 'ortu', ad: 'Köşe karartması', terim: 'Ambient Occlusion', en: 0, hazir: [0, 2, 3, 4], ne: 'Işığın zor girdiği köşe ve aralıklar koyulaşır.' },
  { b: 'ana', id: 'bulut', ad: 'Hacimli bulutlar', terim: 'Volumetric Clouds', en: 0, hazir: [1, 2, 3, 4], ne: 'Bulutların kalınlığı, gölgesi ve güneş gören yüzü olur.' },
  { b: 'ana', id: 'ufuk', ad: 'Hava perspektifi', terim: 'Aerial Perspective', en: 0, hazir: [1, 2, 3, 4], ne: 'Uzaktaki dağlar sise gömülür, maviye döner ve solar. Vadiler tepelerden daha sisli olur.' },
  { b: 'ana', id: 'duman', ad: 'Hacimli duman', terim: 'Volumetric Smoke', en: 0, hazir: [0, 2, 3, 4], ne: 'Bacadan ve kamp ateşinden gerçek duman tüter: kalınlığı ve kendi gölgesi vardır, rüzgârla yatar.' },
  { b: 'ana', id: 'parcacik', ad: 'Yağış ve uçuşan parçacıklar', terim: 'Particle System', en: 0, hazir: [1, 2, 3, 4], ne: 'Yağmur, kar, toz, polen ve ateş böcekleri.' },
  { b: 'ana', id: 'parlama', ad: 'Işık taşması', terim: 'Bloom', en: 0, hazir: [1, 2, 3, 4], ne: 'Çok parlak yerlerin ışığı çevresine yumuşakça taşar.' },
  { b: 'ana', id: 'renk', ad: 'Film rengi', terim: 'Color Grading', en: 0, hazir: [1, 2, 3, 4], ne: 'Görüntü film gibi renklendirilir. Renk; gündüz, akşam, gece, fırtına ve bölgeye göre değişir.' },
  // daha önce eklenenler
  { b: 'yuzey', id: 'doku', ad: 'Yüzey eskimesi ve lekeler', terim: 'Procedural Texture', en: 0, hazir: [1, 2, 3, 4], ne: 'Motor yüzeylere kendisi leke, yosun ve toz ekler; aynı desen tekrar etmez.' },
  { b: 'isik', id: 'seken', ad: 'Seken ışık', terim: 'Global Illumination', en: 0, hazir: [0, 2, 3, 4], ne: 'Işık yüzeylerden yansıyıp yanındaki yüzeyi kendi rengiyle aydınlatır.' },
  { b: 'isik', id: 'isik', ad: 'Işık saçan yüzeyler', terim: 'Emissive', en: 0, hazir: [1, 2, 3, 4], ne: 'Meşale, pencere ve büyü çevresini gerçekten aydınlatır.' },
  { b: 'isik', id: 'huzme', ad: 'Güneş huzmeleri', terim: 'God Rays', en: 0, hazir: [1, 2, 3, 4], ne: 'Güneş ışınları ağaçların ve bulutların arasından süzülür.' },
  { b: 'isik', id: 'kenar', ad: 'Kenar ışığı', terim: 'Rim Light', en: 0, hazir: [0, 2, 3, 4], ne: 'Güneşe karşı duran kişinin, atın ve ağacın kenarı ince bir ışıkla parlar, arkadan ayrılır.' },
  { b: 'isik', id: 'gecirgen', ad: 'Işık geçiren yüzeyler', terim: 'Subsurface Scattering', en: 0, hazir: [1, 2, 3, 4], ne: 'Güneş arkadan vurunca yaprak, tüy ve kanat zarı içinden aydınlanır.' },
  { b: 'gok', id: 'sis', ad: 'Hacimli sis', terim: 'Volumetric Fog', en: 0, hazir: [0, 2, 3, 4], ne: 'Güneş ve meşale ışığı sisin içinden huzme huzme geçer.' },
  { b: 'gok', id: 'yansima', ad: 'Yansıma', terim: 'Screen Space Reflections', en: 0, hazir: [0, 2, 3, 4], ne: 'Su, ıslak yol ve su birikintileri çevreyi yansıtır.' },
  { b: 'gok', id: 'dalga', ad: 'Deniz dalgaları', terim: 'Ocean Wave Spectrum', en: 0, hazir: [1, 2, 3, 4], ne: 'Denizde üst üste binen gerçek dalgalar. Ultra düzeyde 32 ayrı dalga.' },
  { b: 'gok', id: 'sicrama', ad: 'Su sıçraması', terim: 'Water Splash', en: 0, hazir: [1, 2, 3, 4], ne: 'Suda yürüyenin ayağından damlalar sıçrar, suda halkalar açılır.' },
  { b: 'dunya', id: 'iz', ad: 'Yerdeki izler', terim: 'Decals', en: 0, hazir: [1, 2, 3, 4], ne: 'Yürüyenin ayak izi, vurulanın kanı yerde kalır ve zamanla silinir. Karda izler daha derindir.' },
  { b: 'dunya', id: 'cogaltma', ad: 'Çimen ve orman sıklığı', terim: 'Instancing', en: 1, hazir: [1, 2, 3, 4], ne: 'Tek model binlerce kez çizilir; çimen ve orman sıklaşır.' },
  { b: 'dunya', id: 'orman', ad: 'Orman altı bitkileri', terim: 'Procedural Foliage', en: 0, hazir: [1, 2, 3, 4], ne: 'Çiçek, ot, çalı ve çakıl, bölgenin kurallarına göre kendiliğinden yetişir.' },
  { b: 'dunya', id: 'sarp', ad: 'Sarp kaya ayrıntısı', terim: 'Ridged Fractal Terrain', en: 0, hazir: [1, 2, 3, 4], ne: 'Dağ ve yamaçlarda sırt, yarık ve kaya katmanları belirir.' },
  { b: 'dunya', id: 'oda', ad: 'Camların arkasındaki odalar', terim: 'Procedural City', en: 0, hazir: [0, 2, 3, 4], ne: 'Evlerin penceresinden içerideki oda, eşya ve ışık görünür.' },
  { b: 'dunya', id: 'kumas', ad: 'Dalgalanan kumaşlar', terim: 'Cloth Simulation', en: 0, hazir: [1, 2, 3, 4], ne: 'Sancaklar ve yelkendeki flama rüzgârda gerçek kumaş gibi kıvrılır.' },
  { b: 'etki', id: 'ates', ad: 'Ateş ve duman', terim: 'Particle Simulation', en: 0, hazir: [1, 2, 3, 4], ne: 'Alev dil dil yanar, duman kıvrılarak yükselir.' },
  { b: 'etki', id: 'buhar', ad: 'Büyü ve ejderha buharı', terim: 'Ray-marched Vapor', en: 0, hazir: [0, 2, 3, 4], ne: 'Nara, büyü, kanat ve ejderha nefesi çevresinde hacimli buhar oluşur.' },
  { b: 'etki', id: 'sicak', ad: 'Sıcak hava titremesi', terim: 'Heat Haze', en: 0, hazir: [0, 2, 3, 4], ne: 'Ateşin üstünde ve öğlen çölde hava titrer, arkası dalgalı görünür.' },
  { b: 'etki', id: 'derinlik', ad: 'Alan derinliği', terim: 'Depth of Field', en: 0, hazir: [1, 2, 3, 4], ne: 'Fotoğraf makinesi gibi: odaktaki kişi net, arka plan bulanık. Sinema kamerasında, karakter yaratmada ve yay gererken.' },
  { b: 'etki', id: 'film', ad: 'Film görüntüsü', terim: 'Blender', en: 0, hazir: [1, 2, 3, 4], ne: 'Blender programındaki film renkleri ve göz alışması. Ultra düzeyde hareket bulanıklığı.' },
  { b: 'etki', id: 'mercek', ad: 'Film kamerası merceği', terim: 'Anamorphic Lens', en: 0, hazir: [0, 1, 2, 3], ne: 'Güneş ve ateşte film kameralarındaki yatay ışık çizgileri.' },
];
export const HAZIR = { low: 'Düşük', mid: 'Orta', high: 'Yüksek', ultra: 'Ultra' };
const HZ = Object.keys(HAZIR), OZ = Object.fromEntries(OZELLIK.map(o => [o.id, o]));
const sinir = (id, v) => { const o = OZ[id], n = Math.round(+v); return Number.isFinite(n) ? Math.min(4, Math.max(o.en, n)) : o.hazir[1] };
export const hazir = ad => { const i = Math.max(0, HZ.indexOf(ad)); return Object.fromEntries(OZELLIK.map(o => [o.id, o.hazir[i]])) };
/** Hazır seçenek + kullanıcının tek tek değiştirdikleri */
export const birlestir = (ad, ozel = {}) => { const s = hazir(ad); for (const k in ozel || {}) if (OZ[k]) s[k] = sinir(k, ozel[k]); return s };
/** Bu düzeyler hazır seçeneklerden birine tam uyuyor mu? */
export const hangisi = s => HZ.find(h => { const q = hazir(h); return OZELLIK.every(o => q[o.id] === s[o.id]) }) || null;
/** Bir özelliği bir düzey düşürür ya da yükseltir */
export const kaydir = (s, id, yon) => ({ ...s, [id]: sinir(id, s[id] + yon) });
const T = (v, ...a) => a[v];
/** Düzeyleri çizim değerlerine çevirir; motorun her parçası bu değerleri okur */
export function cevir(s) {
  return {
    s, pr: T(s.model, 1.25, 1.25, 1.6, 2, 2),
    tree0: T(s.model, 18, 18, 28, 42, 60), tree1: T(s.model, 75, 75, 100, 140, 190), split: T(s.model, 1.05, 1.05, 1.35, 1.7, 2.1), act: T(s.model, 16, 16, 22, 34, 44),
    treeF: T(s.cogaltma, 520, 520, 800, 1250, 1800), grass: T(s.cogaltma, 22, 22, 34, 56, 72), gden: T(s.cogaltma, .5, .5, .9, 1.5, 2.2),
    shadow: T(s.golge, 1024, 1024, 1536, 2048, 4096), sr: T(s.golge, 32, 32, 42, 60, 78), temas: T(s.golge, 0, 0, 0, 8, 12),
    ao: T(s.ortu, 0, 5, 9, 12, 16), nor: s.kabartma > 0 ? 1 : 0, kab: T(s.kabartma, 0, .6, .9, 1.15, 1.35), derin: T(s.kabartma, 0, 0, 0, 8, 16),
    doku: T(s.doku, 0, .4, .7, 1, 1), dokuI: s.doku, pbr: s.malzeme, aniso: T(s.doku, 1, 2, 4, 8, 16),
    isikN: T(s.isik, 0, 1, 3, 5, 7), bloom: T(s.parlama, 0, 1, 1, 2, 2), parla: T(s.parlama, 0, .7, 1, 1.2, 1.5),
    gi: T(s.seken, 0, .5, .8, 1, 1.25), rays: T(s.huzme, 0, 6, 10, 14, 24), bulut: T(s.bulut, 0, 0, 10, 16, 28), dalga: T(s.dalga, 0, 4, 10, 18, 32),
    orman: T(s.orman, 0, .35, .7, 1, 1.6), sarp: T(s.sarp, 0, .35, .65, 1, 1.25), oda: s.oda, ates: T(s.ates, .4, .7, 1, 1.5, 2.2), alev: s.ates > 1 ? 1 : 0, buhar: T(s.buhar, 0, 4, 6, 9, 14), mercek: T(s.mercek, 0, .3, .55, .8, 1.15),
    ssr: s.yansima > 0 ? 1 : 0, islak: T(s.yansima, 0, 8, 12, 18, 28),
    par: T(s.parcacik, 0, .25, .5, 1, 1.6), sis: T(s.sis, 0, 4, 7, 11, 18),
    kenar: T(s.kenar, 0, .35, .6, .85, 1.1), gec: T(s.gecirgen, 0, .5, .8, 1, 1.3), sicrama: T(s.sicrama, 0, .5, 1, 1.5, 2.2), izU: T(s.iz, 0, 14, 22, 32, 44), sicak: T(s.sicak, 0, .5, .8, 1, 1.25),
    yuk: T(s.yukselti, 0, 1.3, 2.4, 3.4, 4.6), ufuk: T(s.ufuk, 0, 2, 2.9, 3.5, 4.1), dumN: T(s.duman, 0, 2, 4, 6, 8), dumA: T(s.duman, 0, 10, 14, 20, 30), renk: T(s.renk, 0, .45, .75, 1, 1.25),
    film: s.film, bulanik: s.film > 3 ? 7 : 0, derinlik: T(s.derinlik, 0, 12, 20, 32, 48),
  };
}
/** Ayar ekranı: düğmelerde data-g="özellik:düzey". Motor ve oyun aynı işlevi kullanır. */
const satir = (s, o) => { const v = s[o.id], a = Math.max(o.en, v - 1), y = Math.min(4, v + 1); return `<div class="gs" data-oz="${o.id}"><div class="gsa"><b>${OZELLIK.indexOf(o) + 1}. ${o.ad}</b><small>${o.terim}</small><p>${o.ne}</p></div><div class="gsd"><button data-g="${o.id}:${a}" aria-label="${o.ad}: düşür" ${v <= o.en ? 'disabled' : ''}>−</button><span class="gsb" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i class="${i <= v ? 'd' : ''}"></i>`).join('')}</span><output>${DUZEY[v]}</output><button data-g="${o.id}:${y}" aria-label="${o.ad}: yükselt" ${v >= 4 ? 'disabled' : ''}>+</button></div></div>` };
export const ekran = s => Object.entries(BOLUM).map(([b, n]) => `<h4 class="gsh">${n}</h4><div class="gsl">${OZELLIK.filter(o => o.b === b).map(o => satir(s, o)).join('')}</div>`).join('');
