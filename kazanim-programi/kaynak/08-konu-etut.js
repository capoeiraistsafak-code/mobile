/* Kritik Kazanım Takip · Konu listeleri, eşleştirme ve etütler
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// YKS (TYT / AYT) konu listeleri — rehberlikservisim.com 2026 konu dağılımı
// Her sınav bölümü bir "seviye" olur: TYT, AYT Sayısal, AYT Sözel, AYT Eşit Ağırlık.
// (Ders adları programdakilerle uyumlu: AYT "Edebiyat" → "Türk Dili ve Edebiyatı", "Din Kültürü" → tam ad.)
// ---------------------------------------------------------------------------
const YKS_KONU_KAYNAK = 'YKS 2026';
const YKS_SEVIYELER = ['TYT', 'AYT Sayısal', 'AYT Sözel', 'AYT Eşit Ağırlık'];
const YKS_SEVIYE_SET = new Set(YKS_SEVIYELER.map(String));
const YKS_EDEBIYAT = ['Anlam Bilgisi (Sözcükte, Cümlede ve Paragrafta Anlam)', 'Edebi Bilgiler (Şiir Bilgisi)', 'Edebi Bilgiler (Düzyazı Türleri)', 'İslamiyet Öncesi Türk Edebiyatı', 'İslami Dönem İlk Dil ve Edebiyat Ürünleri', 'Divan Edebiyatı', 'Halk Edebiyatı', 'Edebi Akımlar', 'Tanzimat Edebiyatı', 'Servetifünun Edebiyatı', 'Fecr-i Ati Edebiyatı', 'Milli Edebiyat', 'Cumhuriyet Şiiri', 'Cumhuriyet Romanı', 'Cumhuriyet Dönemi', 'Dünya Edebiyatı', 'Çağdaş Türk Edebiyatı', 'Eser Özetleri'];
const YKS_TARIH_AYT = ['Tarih Bilimine Giriş', 'İlk Çağ Medeniyetleri', 'İslam Öncesi Türk Tarihi', 'İslam Tarihi ve Medeniyeti', 'İlk Türk İslam Devletleri', 'Türkiye Tarihi', 'Orta Çağ\'da Avrupa', 'Beylikten Devlete', 'Dünya Gücü: Osmanlı Devleti', 'Arayış Yılları', 'Yeni ve Yakın Çağ\'da Avrupa', 'Yüzyıl Değişim ve Diploması', 'En Uzun Yüzyıl', 'Osmanlı Kültür ve Medeniyeti', 'Yüzyıl Başlarında Osmanlı Devleti', 'Birinci Dünya Savaşı', 'İnkılap Tarihi Tüm Konular', 'Yüzyıl Başlarında Dünya', 'İkinci Dünya Savaşı', 'Soğuk Savaş Dönemi', 'Yumuşama Dönemi', 'Küreselleşen Dünya'];
const YKS_COGRAFYA_AYT = ['Beşeri Sistemler', 'Mekansal Bir Sentez: Türkiye', 'Türkiye\'de Tarım ve Hayvancılık', 'Türkiye\'nin Bölgeleri ve Bölgesel Kalkınma Projeleri', 'Küresel Ortam: Bölgeler ve Ülkeler', 'Ülkeler Coğrafyası', 'Ekosistem ve Madde Döngüleri', 'Çevre ve İnsan', 'Doğal Afetler'];
const YKS_MAT_AYT = ['Temel Kavramlar', 'Sayı Basamakları', 'Bölme ve Bölünebilme', 'EBOB-EKOK', 'Rasyonel Sayılar', 'Basit Eşitsizlikler', 'Mutlak Değer', 'Üslü Sayılar', 'Köklü Sayılar', 'Çarpanlara Ayırma', 'Oran Orantı', 'Denklem Çözme', 'Problemler', 'Kümeler', 'Kartezyen Çarpım', 'Mantık', 'Fonksiyonlar', 'Polinomlar', '2. Dereceden Denklemler', 'Permütasyon ve Kombinasyon', 'Binom ve Olasılık', 'İstatistik', 'Karmaşık Sayılar', '2. Dereceden Eşitsizlikler', 'Parabol', 'Trigonometri', 'Logaritma', 'Diziler', 'Limit', 'Türev', 'İntegral'];
const YKS_GEO_AYT = ['Doğruda ve Üçgende Açılar', 'Dik ve Özel Üçgenler', 'Dik Üçgende Trigonometrik Bağıntılar', 'İkizkenar ve Eşkenar Üçgen', 'Üçgende Alanlar', 'Üçgende Açıortay Bağıntıları', 'Üçgende Kenarortay Bağıntıları', 'Üçgende Eşlik ve Benzerlik', 'Üçgende Açı-Kenar Bağıntıları', 'Çokgenler', 'Dörtgenler', 'Yamuk', 'Paralelkenar', 'Eşkenar Dörtgen – Deltoid', 'Dikdörtgen', 'Çemberde Açılar', 'Çemberde Uzunluk', 'Daire', 'Prizmalar', 'Piramitler', 'Küre', 'Koordinat Düzlemi ve Noktanın Analitiği', 'Doğrunun Analitiği', 'Tekrar Eden, Dönen ve Yansıyan Şekiller', 'Dönüşümlerle Geometri', 'Trigonometri', 'Çemberin Analitiği'];
const YKS_KONU = {
  'TYT': {
    'Türkçe': ['Sözcükte Anlam', 'Cümlede Anlam', 'Paragrafta Anlam', 'Anlatım Biçimleri', 'Ses Bilgisi', 'Yazım Kuralları', 'Noktalama İşaretleri', 'Sözcükte Yapı', 'Sözcük Türleri', 'Edat-Bağlaç-Ünlem', 'Fiiller', 'Ek Fiil', 'Fiilde Çatı', 'Fiilimsi', 'Cümlenin Öğeleri', 'Cümle Türleri', 'Anlatım Bozuklukları'],
    'Matematik': ['Sayılar', 'Sayı Basamakları', 'Bölme ve Bölünebilme', 'OBEB-OKEK', 'Rasyonel Sayılar', 'Basit Eşitsizlikler', 'Mutlak Değer', 'Üslü Sayılar', 'Köklü Sayılar', 'Çarpanlara Ayırma', 'Oran Orantı', 'Denklem Çözme', 'Problemler', 'Kümeler', 'Fonksiyonlar', 'Permütasyon', 'Kombinasyon', 'Binom', 'Olasılık', 'İstatistik', '2. Dereceden Denklemler', 'Karmaşık Sayılar', 'Polinomlar'],
    'Geometri': ['Doğruda ve Üçgende Açılar', 'Üçgende Açı-Kenar Bağıntıları', 'Üçgende Benzerlik', 'Üçgende Açıortay-Kenarortay', 'Dik Üçgen', 'İkizkenar Üçgen', 'Eşkenar Üçgen', 'Üçgende Alan', 'Çokgenler', 'Dörtgenler', 'Yamuk-Paralelkenar', 'Eşkenar Dörtgen', 'Dikdörtgen', 'Kare', 'Deltoid', 'Çemberde Açı', 'Çemberde Uzunluk', 'Dairenin Çevresi ve Alanı', 'Doğrunun Analitik İncelenmesi', 'Çemberin Analitik İncelenmesi', 'Katı Cisimler'],
    'Tarih': ['Tarih Bilimine Giriş', 'Uygarlığın Doğuşu ve İlk Uygarlıklar', 'İlk Türk Devletleri', 'İslam Tarihi ve Uygarlığı', 'Türk-İslam Devletleri', 'Türkler\'in İslamiyeti Kabulü', 'Türkiye Tarihi', 'Beylikten Devlete (1300-1453)', 'Dünya Gücü: Osmanlı Devleti', 'Osmanlı Duraklama Dönemi', 'Gerileme Devri (1699-1792)', 'Arayış Yılları (17. Yüzyıl)', 'Avrupa ve Osmanlı Devleti (18. Yüzyıl)', 'En Uzun Yüzyıl (1800-1922)', '20. Yüzyıl Başlarında Osmanlı Devleti', 'XIX. Yüzyıl Osmanlı Devleti', '1. Dünya Savaşı – Milli Mücadeleye Hazırlık Dönemi', 'Kurtuluş Savaşında Cepheler', 'Türk İnkılabı', 'Atatürkçülük ve Atatürk İlkeleri', 'Türk Dış Politikası'],
    'Fizik': ['Fizik Bilimine Giriş', 'Madde ve Özellikleri', 'Sıvıların Kaldırma Kuvveti', 'Basınç', 'Isı, Sıcaklık ve Genleşme', 'Hareket ve Kuvvet', 'Dinamik', 'İş, Güç ve Enerji', 'Elektrik', 'Manyetizma', 'Dalgalar', 'Optik'],
    'Din Kültürü ve Ahlak Bilgisi': ['İnsan ve Din (İnanç)', 'İbadet', 'Hz. Muhammed\'in Hayatı', 'Vahiy ve Akıl', 'İslam Düşüncesi ve Yorumu', 'İslamda Değerler, Sanat ve Laiklik', 'Yaşayan Dinler'],
    'Biyoloji': ['Canlıların Ortak Özellikleri', 'Canlıların Temel Bileşenleri', 'Hücre ve Organelleri', 'Hücre Zarından Madde Geçişi', 'Canlıların Sınıflandırılması', 'Mitoz ve Eşeysiz Üreme', 'Mayoz ve Eşeyli Üreme', 'Kalıtım', 'Ekosistem Ekolojisi', 'Güncel Çevre Sorunları'],
    'Felsefe': ['Felsefenin Alanı', 'Bilgi Felsefesi', 'Bilim Felsefesi', 'Varlık Felsefesi', 'Ahlak Felsefesi', 'Siyaset Felsefesi', 'Sanat Felsefesi', 'Din Felsefesi'],
    'Kimya': ['Kimya Bilimi', 'Atom ve Yapısı', 'Periyodik Sistem', 'Kimyasal Tür Arası Etkileşimler', 'Asitler-Bazlar ve Tuzlar', 'Doğa ve Kimya', 'Kimyasal Tepkimeler', 'Kimyanın Temel Yasaları', 'Maddenin Halleri', 'Karışımlar', 'Endüstride ve Canlılarda Enerji', 'Kimya Her Yerde'],
    'Coğrafya': ['İnsan ve Coğrafya', 'Dünya\'nın Şekli ve Hareketleri', 'Harita Bilgisi', 'Coğrafi Konum', 'Dünya\'nın Yapısı ve Oluşum Süreci', 'Su Kaynakları-Toprak-Bitkiler', 'İklim Bilgisi', 'Nüfus-Türkiye\'de Nüfus', 'Göç', 'Ekonomik Faaliyetler', 'Ülkeler ve Bölgeler', 'Çevre ve Toplum'],
  },
  'AYT Sayısal': {
    'Matematik': YKS_MAT_AYT,
    'Geometri': YKS_GEO_AYT,
    'Fizik': ['Vektörler', 'Kuvvet, Tork ve Denge', 'Kütle Merkezi', 'Basit Makineler', 'Hareket', 'Newton\'un Hareket Yasaları', 'İş, Güç ve Enerji II', 'Atışlar', 'İtme ve Momentum', 'Elektrik Alan ve Potansiyel', 'Paralel Levhalar ve Sığa', 'Manyetik Alan ve Manyetik Kuvvet', 'İndüksiyon, Alternatif Akım ve Transformatörler', 'Çembersel Hareket', 'Kütle Çekim ve Kepler Yasaları', 'Basit Harmonik Hareket', 'Dalga Mekaniği ve Elektromanyetik Dalgalar', 'Atom Modelleri', 'Büyük Patlama ve Radyoaktivite', 'Modern Fizik', 'Modern Fiziğin Teknolojideki Uygulamaları'],
    'Kimya': ['Modern Atom Teorisi', 'Gazlar', 'Sıvı Çözeltiler ve Çözünürlük', 'Kimyasal Tepkimelerde Enerji', 'Tepkimelerde Hız ve Denge', 'Kimya ve Elektrik', 'Karbon Kimyası', 'Organik Kimya', 'Enerji Kaynakları ve Bilimsel Gelişmeler'],
    'Biyoloji': ['Sinir Sistemi', 'Endokrin Sistem', 'Duyu Organları', 'Destek ve Hareket Sistemi', 'Sindirim Sistemi', 'Dolaşım ve Bağışıklık Sistemi', 'Solunum Sistemi', 'Üriner Sistem', 'Üreme Sistemi ve Embriyonik Gelişim', 'Komünite ve Popülasyon Ekolojisi', 'Nükleik Asitler', 'Genetik Şifre ve Protein Sentezi', 'Canlılık ve Enerji', 'Fotosentez ve Kemosentez', 'Hücresel Solunum', 'Bitki Biyolojisi', 'Canlılar ve Çevre'],
  },
  'AYT Sözel': {
    'Türk Dili ve Edebiyatı': YKS_EDEBIYAT,
    'Tarih': YKS_TARIH_AYT,
    'Coğrafya': YKS_COGRAFYA_AYT,
    'Felsefe': ['Felsefenin Alanı', 'Bilgi Felsefesi', 'Bilim Felsefesi', 'Varlık Felsefesi', 'Ahlak Felsefesi', 'Siyaset Felsefesi', 'Sanat Felsefesi', 'Din Felsefesi'],
    'Mantık': ['Mantığa Giriş', 'Klasik Mantık', 'Mantık ve Dil', 'Sembolik Mantık'],
    'Psikoloji': ['Psikoloji Bilimini Tanıyalım', 'Psikolojinin Temel Süreçleri', 'Öğrenme, Bellek, Düşünme', 'Ruh Sağlığının Temelleri'],
    'Sosyoloji': ['Sosyolojiye Giriş', 'Birey ve Toplum', 'Toplumsal Yapı', 'Toplumsal Değişme ve Gelişme', 'Toplum ve Kültür', 'Toplumsal Kurumlar'],
    'Din Kültürü ve Ahlak Bilgisi': ['Dünya ve Ahiret', 'Kur\'an\'a Göre Hz. Muhammed', 'Kur\'an\'da Bazı Kavramlar', 'Kur\'an\'dan Mesajlar', 'İnançla İlgili Meseleler', 'İslam ve Bilim', 'Anadolu\'da İslam', 'İslam Düşüncesinde Tasavvufi Yorumlar ve Mezhepler', 'Güncel Dini Meseleler', 'Yaşayan Dinler'],
  },
  'AYT Eşit Ağırlık': {
    'Türk Dili ve Edebiyatı': YKS_EDEBIYAT,
    'Tarih': YKS_TARIH_AYT,
    'Coğrafya': YKS_COGRAFYA_AYT,
    'Matematik': YKS_MAT_AYT,
    'Geometri': YKS_GEO_AYT,
  },
};
/** YKS konu listelerini düz diziye çevirir: {ders, seviye, unite, ad, sira}. */
function yksKonuListesi() {
  const l = [];
  Object.entries(YKS_KONU).forEach(([seviye, g]) => Object.entries(g).forEach(([ders, konular]) => konular.forEach((ad, i) =>
    l.push({ ders, seviye, unite: '', ad, sira: i }))));
  return l;
}
/** TYT/AYT konu listelerini yükler. Her sınav bölümü bir seviye olur; dersler ve seviyeler eksikse eklenir. */
function yksKonuYukle(sadeceEksik = false) {
  YKS_SEVIYELER.forEach(s => { if (!S.seviyeler.includes(s)) S.seviyeler.push(s); });
  const l = yksKonuListesi();
  const g = t => `${norm(t.ders)}|${t.seviye}`;
  const gruplar = new Set(l.map(g)), mevcut = new Set(S.konular.filter(t => !t.ornek).map(g));
  if (!sadeceEksik) S.konular = S.konular.filter(t => t.ornek || !gruplar.has(g(t)));
  let n = 0;
  l.forEach(t => {
    if (sadeceEksik && mevcut.has(g(t))) return;
    S.konular.push({ id: uid(), ...t, kaynak: YKS_KONU_KAYNAK }); n++;
    if (!S.dersler.some(d => norm(d) === norm(t.ders))) S.dersler.push(t.ders);
  });
  seviyeleriSirala();
  eslesmeDegisti();
  return n;
}

// ---------------------------------------------------------------------------
// ETÜT: MEB kitaplarındaki konu listeleri → kazanım–konu eşleştirmesi → konu bazında etüt listesi.
// Etüt KONU bazında yazılır (kazanım değil); öğretmen adı hiç kullanılmaz.
// ---------------------------------------------------------------------------
const ALANLAR_KONU = {
  ders: { ad: 'Ders', alias: ['ders', 'dersadi', 'brans'] },
  seviye: { ad: 'Sınıf', alias: ['sinif', 'seviye', 'sinifseviyesi', 'sinifi', 'duzey'] },
  unite: { ad: 'Ünite / Tema', alias: ['unite', 'uniteadi', 'tema', 'temaadi', 'ogrenmealani', 'bolum'] },
  konu: { ad: 'Konu', alias: ['konu', 'konuadi', 'konular', 'konubasligi', 'altkonu', 'baslik'] },
  kod: { ad: 'Kazanım Kodları', alias: ['kazanimkodlari', 'kazanimkodu', 'kazanimkod', 'kodlar', 'kod', 'ogrenmeciktisikodlari', 'ogrenmeciktisikodu'] },
  anahtar: { ad: 'Anahtar Kelimeler', alias: ['anahtarkelimeler', 'anahtarkelime', 'anahtar', 'digeradlari', 'benzeradlar'] },
  islendi: { ad: 'İşlendi', alias: ['islendi', 'islendimi', 'islenen', 'islenenkonu', 'islenmis', 'isaret', 'tik', 'durum'] },
  yil: { ad: 'Öğretim Yılı', alias: ['ogretimyili', 'ogretimyil', 'ogretimyilu', 'egitimyili', 'egitimogretimyili', 'yil', 'yili', 'donem', 'ogretimdonemi'] },
};
/** Excel hücresi "işlendi" işareti mi? (✓, x, evet, 1, +, var …) */
const islendiHucresi = v => { if (v === true) return true; if (v === false || v == null) return false; const s = String(v).trim(); return /^[✓✔√xX+1✅]$/.test(s) || /^(e|evet|var|islendi|islenmis|yes|ok|tamam|dogru|dogrudur|true|isaretli|tik)$/.test(norm(s)); };
const konuAnahtari = t => `${norm(t.ders)}|${t.seviye}|${norm(t.ad)}`;
// --- İşlenen konular (bugüne kadar işlenmiş konular) ---
// Konu adına göre saklanır (konuAnahtari), böylece konu listesi yeniden yüklense de işaret korunur.
const islenenOnbellek = { v: -1, set: new Set() };
function islenenSet() {
  if (islenenOnbellek.v !== veriSurum) { islenenOnbellek.v = veriSurum; islenenOnbellek.set = new Set(S.islenen || []); }
  return islenenOnbellek.set;
}
/** Konu bugüne kadar işlendi mi? */
function konuIslendiMi(t) { return !!t && islenenSet().has(konuAnahtari(t)); }
// Ad bazlı erişim (sınıf seviyesi bilinmeyen yerler için: ders + konu adı)
const islenenAdOnbellek = { v: -1, set: new Set() };
function islenenAdSet() {
  if (islenenAdOnbellek.v !== veriSurum) {
    islenenAdOnbellek.v = veriSurum;
    islenenAdOnbellek.set = new Set((S.islenen || []).map(a => { const p = a.split('|'); return p[0] + '|' + p.slice(2).join('|'); }));
  }
  return islenenAdOnbellek.set;
}
/** Ders + konu adı işlenmiş mi? (herhangi bir sınıf seviyesinde işaretliyse) */
function konuAdiIslendiMi(ders, ad) { return islenenAdSet().has(norm(ders) + '|' + norm(ad)); }
/** Bir dersin (verilen seviyelerdeki) konularından EN AZ BİRİ işlendi mi? */
const dersIslendiOnb = { v: -1, m: new Map() };
function dersIslenmeVar(ders, svSet) {
  if (dersIslendiOnb.v !== veriSurum) { dersIslendiOnb.v = veriSurum; dersIslendiOnb.m.clear(); }
  const key = norm(ders) + '|' + (svSet ? [...svSet].sort().join(',') : '*');
  if (dersIslendiOnb.m.has(key)) return dersIslendiOnb.m.get(key);
  let l = S.konular.filter(t => !t.ornek && norm(t.ders) === norm(ders));
  if (svSet) l = l.filter(t => svSet.has(String(t.seviye)));
  const r = l.some(konuIslendiMi);
  dersIslendiOnb.m.set(key, r);
  return r;
}
/** Bir sınav sorusunun konusu işlenmiş mi? TYT/AYT sınavlarında TYT/AYT konusuna, diğerlerinde sorunun konu adına bakılır.
 *  Soru tek bir konuya bağlanamazsa (ör. sonuç ders bazında girilmiş): o derste EN AZ BİR işlenmiş konu varsa işlenmiş
 *  sayılır — böylece hocanın o derste konu işlediği hiçbir sınav "işlenmiş" grafiğinden düşmez. */
function soruKonuIslendiMi(s, q) {
  const mc = Moduller.sor('soruIslendi', s, q); if (mc !== undefined) return mc;   // takılı modül (ör. haftalık dağıtım) sınav tarihine göre cevap verebilir
  if (sinavYksDegerlendir(s)) {
    const t = soruEtutKonusu(s, q);
    if (t) return konuAdiIslendiMi(t.ders, t.ad);
    return dersIslenmeVar(soruDers(q), sinavYksSeviyeleri(s));
  }
  const ad = soruKonu(q);
  if (ad && ad !== KONU_YOK) return konuAdiIslendiMi(q.ders, ad);
  // Diğer sınavlar: konu belirtilmemişse, derste işlenmiş konu varsa işlenmiş say.
  const sev = String(s.seviye || '');
  return sev ? dersIslenmeVar(q.ders, new Set([sev])) : dersIslenmeVar(q.ders, null);
}
/** Konu durumu süzgecinden geçiyor mu? (islenen / islenmemis tikleri) */
function islenmeFiltresi(islendi, islenenAc, islenmemisAc) { return islendi ? islenenAc !== false : islenmemisAc !== false; }
/** "Tüm konular / İşlenmiş konular / İşlenmemiş konular" seçimi. Ayar: S.ayarlar[önek + 'Islenen'], S.ayarlar[önek + 'Islenmemis']. */
function islenmeSecimi(onek) {
  // Eski iki onay kutusunun ikisi de boşsa hiçbir konu kalmazdı: "Tüm konular"a dönülür
  if (S.ayarlar[onek + 'Islenen'] === false && S.ayarlar[onek + 'Islenmemis'] === false) { S.ayarlar[onek + 'Islenen'] = true; S.ayarlar[onek + 'Islenmemis'] = true; }
  const a = S.ayarlar[onek + 'Islenen'] !== false, b = S.ayarlar[onek + 'Islenmemis'] !== false;
  return a && !b ? 'islenmis' : b && !a ? 'islenmemis' : 'tum';
}
function islenmeSegGuncelle(onek) {
  const v = islenmeSecimi(onek);
  $$(`#${onek}Islenme [data-isl]`).forEach(x => { x.classList.toggle('active', x.dataset.isl === v); x.setAttribute('aria-pressed', x.dataset.isl === v); });
}
function islenmeSegBagla(onek, yenile) {
  const kap = $(`#${onek}Islenme`); if (!kap) return;
  islenmeSegGuncelle(onek);
  kap.addEventListener('click', e => {
    const x = e.target.closest('[data-isl]'); if (!x) return;
    S.ayarlar[onek + 'Islenen'] = x.dataset.isl !== 'islenmemis'; S.ayarlar[onek + 'Islenmemis'] = x.dataset.isl !== 'islenmis';
    kaydet(); islenmeSegGuncelle(onek);
    const y = window.scrollY; yenile(); window.scrollTo(0, y);
  });
}
// Eşleştirmede anlamı zayıf kelimeler
const DOLGU_KELIMELER = new Set(['ve', 'ile', 'ilgili', 'temel', 'kavram', 'kavramlar', 'kavramlari', 'bir', 'icin', 'olan', 'giris', 'genel', 'konu', 'konusu', 'ornek', 'ozellikleri']);
const kokOnbellek = new Map(), normOnbellek = new Map();
const normH = m => { let r = normOnbellek.get(m); if (r === undefined) { if (normOnbellek.size > 50000) normOnbellek.clear(); r = norm(m); normOnbellek.set(m, r); } return r; };
function kelimeKokleri(metin) {
  let r = kokOnbellek.get(metin);
  if (!r) { if (kokOnbellek.size > 50000) kokOnbellek.clear(); r = kelimeKokleriHesapla(metin); kokOnbellek.set(metin, r); }
  return r;
}
function kelimeKokleriHesapla(metin) {
  return [...new Set(trLower(metin).replace(/\([^)]*\)/g, ' ').split(/[^a-zçğıöşüâîû0-9]+/)
    .map(w => norm(w)).filter(w => w.length > 2 && !DOLGU_KELIMELER.has(w)).map(w => w.slice(0, 5)))];
}
/** İki metnin konu olarak benzerliği (0–1). */
function konuBenzerligi(a, b) {
  const na = normH(a), nb = normH(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.length >= 4 && nb.length >= 4 && (na.includes(nb) || nb.includes(na))) return 0.9;
  const A = kelimeKokleri(a), B = kelimeKokleri(b);
  if (!A.length || !B.length) return 0;
  const ortak = A.filter(x => B.includes(x)).length;
  return 0.8 * ortak / Math.min(A.length, B.length);
}
const kodNorm = k => String(k || '').trim().replace(/\.+$/, '').replace(/^[^\d]*/, '');
/** Anahtar kelime metinde bir kelimenin başında geçiyor mu? (uzun kelime daha güçlü) */
const ayirOnbellek = new Map();
const kelimeAyir = m => { let r = ayirOnbellek.get(m); if (r === undefined) { if (ayirOnbellek.size > 50000) ayirOnbellek.clear(); r = trLower(m).replace(/[^a-zçğıöşüâîû0-9]+/g, ' ').trim(); ayirOnbellek.set(m, r); } return r; };
/** Bir dersin konuları içinde en uygun konuyu bulur. metinler: [[metin, ağırlık], ...]. Önce kazanım koduna, sonra aynı sınıf seviyesine bakılır. */
const konuOnHazir = new WeakMap();
function konuHazir(t) {
  let o = konuOnHazir.get(t);
  if (!o) {
    o = { ad: normH(t.ad), adK: new Set(kelimeKokleri(t.ad)), un: t.unite ? normH(t.unite) : '', unK: t.unite ? new Set(kelimeKokleri(t.unite)) : null,
      an: (t.anahtar || []).map(kelimeAyir).filter(k => k.length >= 3) };
    konuOnHazir.set(t, o);
  }
  return o;
}
/** konuBenzerligi'nin hazırlanmış verilerle hızlı hâli (sonucu aynı). */
function benzerlikH(mN, mK, tN, tK) {
  if (!mN || !tN) return 0;
  if (mN === tN) return 1;
  if (mN.length >= 4 && tN.length >= 4 && (mN.includes(tN) || tN.includes(mN))) return 0.9;
  if (!mK.length || !tK || !tK.size) return 0;
  let o = 0;
  for (const x of mK) if (tK.has(x)) o++;
  return 0.8 * o / Math.min(mK.length, tK.size);
}
const dersHavuz = { surum: -1, n: -1, m: new Map() };
function konuBul(ders, seviye, metinler, ornek, kod = '', svSet = null) {
  // Ders → konular dizini (konu listesi değişince yenilenir)
  if (dersHavuz.surum !== veriSurum || dersHavuz.n !== S.konular.length) {
    dersHavuz.surum = veriSurum; dersHavuz.n = S.konular.length; dersHavuz.m = new Map();
    S.konular.forEach(t => { const d = norm(t.ders); if (!dersHavuz.m.has(d)) dersHavuz.m.set(d, []); dersHavuz.m.get(d).push(t); });
  }
  let havuz = dersHavuz.m.get(norm(ders)) || [];
  if (!havuz.length) return null;
  // Konu havuzunu belirli seviyelerle sınırla (ör. TYT/AYT sınavları yalnız TYT/AYT konularına eşleşir)
  if (svSet) { havuz = havuz.filter(t => svSet.has(String(t.seviye))); if (!havuz.length) return null; }
  const ayniTur = havuz.filter(t => !!t.ornek === !!ornek);
  if (ayniTur.length) havuz = ayniTur;
  const kn = kodNorm(kod);
  if (/^\d+\.\d+\.\d+/.test(kn)) {
    const t = havuz.find(t => (t.kodlar || []).some(x => kodNorm(x) === kn));
    if (t) return t;
  }
  const ayniSeviye = havuz.filter(t => String(t.seviye) === String(seviye));
  const mh = metinler.filter(([m]) => m).map(([m, w]) => ({ w, n: normH(m), k: kelimeKokleri(m), p: ' ' + kelimeAyir(m) + ' ' }));
  const ara = l => {
    let en = null, enSkor = 0;
    for (const t of l) {
      const o = konuHazir(t);
      let skor = 0;
      for (const m of mh) {
        let s1 = benzerlikH(m.n, m.k, o.ad, o.adK);
        if (o.un) s1 = Math.max(s1, 0.7 * benzerlikH(m.n, m.k, o.un, o.unK));
        for (const k of o.an) if (m.p.includes(' ' + k)) s1 = Math.max(s1, 0.82 + 0.16 * Math.min(1, k.length / 12));
        skor = Math.max(skor, m.w * s1);
      }
      if (skor > enSkor) { en = t; enSkor = skor; }
    }
    return enSkor >= 0.5 ? en : null;
  };
  return (ayniSeviye.length && ara(ayniSeviye)) || ara(havuz);
}
// --- Eşleştirme önbelleği: kazanım → konu bir kez hesaplanır ve veritabanına kaydedilir.
// Kazanımlar ya da konu listeleri değişince (özetleri farklılaşınca) yeniden hesaplanır.
const esle = { surum: -1, imza: '', harita: null, konuId: null, konuAnahtar: null, soruKonu: new Map() };
function eslesmeImzasi() {
  return metinOzeti(S.kazanimlar.map(k => `${k.id}|${k.kod}|${k.ders}|${k.seviye}|${k.konu}|${k.unite}|${k.metin}|${k.ornek ? 1 : 0}`)) + '-'
    + metinOzeti(S.konular.map(t => `${t.id}|${t.ders}|${t.seviye}|${t.unite}|${t.ad}|${(t.kodlar || []).join(' ')}|${(t.anahtar || []).join(',')}|${t.ornek ? 1 : 0}`));
}
/** Önbelleği tazeler (veri değiştiyse imzaya bakar; aynıysa kayıtlı eşleştirme kullanılır). */
function eslesmeTazele() {
  const hizli = `${veriSurum}|${S.kazanimlar.length}|${S.konular.length}|${S.kazanimlar[S.kazanimlar.length - 1]?.id}|${S.konular[S.konular.length - 1]?.id}`;
  if (esle.surum === hizli && esle.harita) return;
  esle.surum = hizli;
  const imza = eslesmeImzasi();
  if (imza === esle.imza && esle.harita) return;
  esle.imza = imza;
  esle.konuId = new Map(S.konular.map(t => [t.id, t]));
  esle.konuAnahtar = new Map();
  S.konular.forEach(t => { const a = konuAnahtari(t); if (!esle.konuAnahtar.has(a)) esle.konuAnahtar.set(a, []); esle.konuAnahtar.get(a).push(t); });
  esle.soruKonu = new Map(); esle.adKazanim = null;
  if (S.eslesmeOnbellek?.imza === imza && S.eslesmeOnbellek.harita) { esle.harita = S.eslesmeOnbellek.harita; return; }
  const h = {}, ayni = new Map();   // aynı ders/sınıf/metin bir kez hesaplanır (K12 listelerinde aynı kazanım çok kez geçer)
  S.kazanimlar.forEach(k => {
    const kn = kodNorm(k.kod);
    const a = `${k.ders}|${k.seviye}|${k.konu || ''}|${String(k.metin || '').replace(/^\S*\d\S*\s+/, '')}|${k.unite || ''}|${/^\d+\.\d+\.\d+/.test(kn) ? kn : ''}|${k.ornek ? 1 : 0}`;
    if (!ayni.has(a)) { const t = kazanimOtomatikKonuHesapla(k); ayni.set(a, t ? t.id : ''); }
    h[k.id] = ayni.get(a);
  });
  esle.harita = h;
  S.eslesmeOnbellek = { imza, harita: h };
  clearTimeout(kaydetZaman); kaydetZaman = setTimeout(kaydetHemen, 250);   // kaydet; veri sürümü değişmez
}
/** Konu listeleri ya da elle eşleştirme değişti: önbellek bir sonraki kullanımda yeniden kurulur. */
function eslesmeDegisti() { esle.surum = -1; esle.imza = ''; esle.harita = null; }
/** Kazanımın ad anahtarı: farklı sınav listelerindeki aynı kazanım aynı anahtarı alır. */
// (sınıf seviyesi anahtara girmez: aynı kazanım K12 listesinde "12", sınav raporunda sınıfsız gelebilir)
const kzAdOnbellek = new WeakMap();
const kzAdAnahtari = k => {
  let c = kzAdOnbellek.get(k);
  if (!c || c.m !== k.metin || c.d !== k.ders || c.k !== k.kod) {
    c = { m: k.metin, d: k.ders, k: k.kod, a: `${norm(k.ders)}|${norm(String(k.metin || '').replace(/^\S*\d\S*\s+/, '')) || norm(k.kod)}` };
    kzAdOnbellek.set(k, c);
  }
  return c.a;
};
const kzElle = k => S.kazanimKonuAd?.[kzAdAnahtari(k)] ?? S.kazanimKonu?.[k.id];
/** Elle eşleştirme: aynı adlı bütün kazanımlara uygulanır. deger: konu anahtarı, '-' (bağlama) ya da '' (otomatik). */
function kzElleAyarla(k, deger) {
  const a = kzAdAnahtari(k);
  S.kazanimKonuAd = S.kazanimKonuAd || {}; S.kazanimKonu = S.kazanimKonu || {};
  S.kazanimlar.forEach(x => { if (kzAdAnahtari(x) === a) delete S.kazanimKonu[x.id]; });
  if (deger) S.kazanimKonuAd[a] = deger; else delete S.kazanimKonuAd[a];
  eslesmeDegisti();
}
/** Kazanımın bağlı olduğu konu: elle seçilmişse o, değilse otomatik eşleşme. '-' = "konuya bağlama". */
function kazanimKonusu(k) {
  const elle = kzElle(k);
  if (elle === '-') return null;
  if (elle) {
    eslesmeTazele();
    const l = esle.konuAnahtar.get(elle);
    if (l) return l.find(t => !!t.ornek === !!k.ornek) || l[0];
  }
  return kazanimOtomatikKonu(k);
}
function kazanimOtomatikKonu(k) {
  eslesmeTazele();
  const id = esle.harita[k.id];
  if (id === undefined) { const t = kazanimOtomatikKonuHesapla(k); esle.harita[k.id] = t ? t.id : ''; return t; }
  return id ? esle.konuId.get(id) || null : null;
}
function kazanimOtomatikKonuHesapla(k) {
  const metin = String(k.metin || '').replace(/^\S*\d\S*\s+/, '');   // baştaki kodu at
  return konuBul(k.ders, k.seviye, [[k.konu, 1], [metin, 0.75], [k.unite, 0.65]], k.ornek, k.kod);
}
/** Sınav TYT/AYT mı? (konular TYT/AYT sisteminden eşleştirilir) */
function sinavYks(s) { const t = sinavTuru(s); return t === 'TYT' || t === 'AYT'; }
/** Bir kurum türünün son sınıf (12 ve Mezun) eğitim sistemi: 'meb' ya da 'yks' (TYT/AYT). Varsayılan TYT/AYT. */
let SISTEM_ZORLA = '';   // rapor hazırlanırken geçici olarak 'meb' ya da 'yks'; boşsa Ayarlar'daki seçim
const kurumSistemi = tip => SISTEM_ZORLA || ((S.kurumTurleri?.find(x => x.key === tip)?.sistem === 'meb') ? 'meb' : 'yks');
/** fn'i, 12. sınıf ve mezunlar geçici olarak verilen sisteme göre değerlendirilerek çalıştırır (sistem boşsa Ayarlar geçerli). */
function sistemleCalis(sistem, fn) {
  if (!sistem) return fn();
  const eski = SISTEM_ZORLA; SISTEM_ZORLA = sistem; veriSurum++;
  try { return fn(); } finally { SISTEM_ZORLA = eski; veriSurum++; }
}
/** Raporlarda MEB | TYT/AYT anahtarı (gizli alan name ile okunur). */
const raporSistemHtml = (sec = '') => `<div class="rapor-sistem"><span><b>12. sınıf ve mezunlar</b> hangi işlenen konulara göre değerlendirilsin?</span>
  <span class="sis-toggle" data-rapor-sistem role="group" aria-label="Rapor: son sınıf eğitim sistemi">${[['', 'Ayarlardaki gibi'], ['meb', 'MEB'], ['yks', 'TYT/AYT']].map(([k, a]) => `<button type="button" class="sis-sec${sec === k ? ' aktif' : ''}" data-sistem-sec="${k}" aria-pressed="${sec === k}">${a}</button>`).join('')}</span>
  <input type="hidden" name="konuSistem" value="${esc(sec)}"></div>`;
function raporSistemBagla(kok) {
  kok.querySelectorAll('[data-rapor-sistem]').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('[data-sistem-sec]'); if (!b) return;
    g.querySelectorAll('.sis-sec').forEach(x => { x.classList.toggle('aktif', x === b); x.setAttribute('aria-pressed', x === b); });
    g.parentElement.querySelector('[name="konuSistem"]').value = b.dataset.sistemSec;
  }));
}
const sonSinifMi = sv => String(sv) === '12' || norm(String(sv)) === 'mezun';
/** Bu kurumun bu seviyesi TYT/AYT işlenen konularına göre mi değerlendirilir? (12. sınıf / mezun + kurum türü TYT/AYT) */
const sonSinifYks = (seviye, kurumKey) => !!kurumKey && sonSinifMi(seviye) && kurumSistemi(kurumTipi(kurumKey)) === 'yks';
/** Bir sınıfın (seviye + kurum) işlenen konu listesi seviyeleri: TYT/AYT sistemindeki son sınıf → TYT + AYT alanları; aksi hâlde kendisi. */
function sinifKonuSeviyeleri(seviye, kurumKey) {
  return sonSinifYks(seviye, kurumKey) ? YKS_SEVIYELER.slice() : [String(seviye)];
}
/** Sınav TYT/AYT konularıyla mı değerlendirilir? TYT/AYT sınavları her zaman; diğer denemeler TYT/AYT sistemindeki son sınıfta. */
const sinavYksDegerlendir = s => sinavYks(s) || (!!s.seviye && sonSinifYks(s.seviye, s.kurum));
/** Sınavın konu havuzu seviyeleri: TYT sınavı → yalnız TYT; AYT sınavı → AYT alanları (TYT karışmaz). */
function sinavYksSeviyeleri(s) {
  const tr = sinavTuru(s);
  if (tr === 'TYT') return new Set(['TYT']);
  if (tr === 'AYT') return new Set(['AYT Sayısal', 'AYT Sözel', 'AYT Eşit Ağırlık']);
  return new Set(YKS_SEVIYELER);   // TYT/AYT sistemindeki son sınıfın diğer denemeleri: TYT + AYT konuları
}
/** Serbest konu adının MEB (sınıf) karşılığının ÜNİTESİ — kaba TYT/AYT konusuna köprü (ör. "Düzlem Aynalar" → "Optik"). */
function yksKonuKopruUnite(ders, metinler, ornek, kod) {
  const t = konuBul(ders, '', metinler, ornek, kod);   // seviye sınırı yok: MEB sınıf konusu da aday
  return t && !YKS_SEVIYE_SET.has(String(t.seviye)) && t.unite ? t.unite : '';
}
/** Sınav sorusunu yalnız o sınavın TYT/AYT konu havuzundan eşleştirir. Doğrudan eşleşmezse MEB ünitesi üzerinden köprü kurar. */
function soruYksKonu(s, q) {
  eslesmeTazele();
  const ders = soruDers(q);
  const svSet = sinavYksSeviyeleri(s);
  const k = q.kazanimId ? kazanimBul(q.kazanimId) : null;
  const konuAd = (q.konu || k?.konu || '').trim();
  const metin = k ? String(k.metin || '').replace(/^\S*\d\S*\s+/, '') : '';
  const unite = (k?.unite || '').trim();
  if (!konuAd && !metin && !unite) return null;
  const svAd = [...svSet].join(',');
  const a = `YKS|${svAd}|${ders}|${konuAd}|${metin}|${unite}|${s.ornek ? 1 : 0}`;
  if (!esle.soruKonu.has(a)) {
    const temel = [[konuAd, 1], [metin, 0.7], [unite, 0.85]];
    // Doğrudan (kaba TYT/AYT adıyla) eşleş
    let t = konuBul(ders, '', temel, s.ornek, k?.kod || '', svSet);
    if (!t) {
      // Köprü: serbest adın MEB ünitesini bul, onu TYT/AYT konusuna eşle (ör. "Düzlem Aynalar" → ünite "Optik" → TYT "Optik")
      const kopru = unite || yksKonuKopruUnite(ders, [[konuAd, 1], [metin, 0.7]], s.ornek, k?.kod || '');
      if (kopru) t = konuBul(ders, '', [[kopru, 1]], s.ornek, '', svSet);
    }
    esle.soruKonu.set(a, t || null);
  }
  return esle.soruKonu.get(a);
}
/** Sınav sorusunun etüt konusu (kazanımdan; kazanım yoksa sorunun konu adından). TYT/AYT sınavları yalnız TYT/AYT konularına bağlanır. */
function soruEtutKonusu(s, q, seviye) {
  const yks = sinavYksDegerlendir(s);
  const k = q.kazanimId ? kazanimBul(q.kazanimId) : null;
  if (k) {
    const elle = kzElle(k);
    if (elle === '-') return null;
    if (elle) return kazanimKonusu(k);        // elle eşleştirme her zaman geçerli (hangi sınav olursa olsun)
  } else {
    const ad0 = (q.konu || '').trim();
    if (ad0) {
      eslesmeTazele();
      // Karneden gelen sorularda kazanım bağlı değil, kazanımın ADI yazılı: Eşleştirme'deki ada göre elle seçim
      const adA = `${norm(soruDers(q))}|${norm(ad0.replace(/^\S*\d\S*\s+/, ''))}`;
      const elle = S.kazanimKonuAd?.[adA];
      if (elle === '-') return null;
      if (elle) { const l = esle.konuAnahtar.get(elle); if (l) return l.find(t => !!t.ornek === !!s.ornek) || l[0]; }
    }
  }
  // TYT/AYT sınavı: konu yalnız TYT/AYT havuzundan; MEB konusuna düşmez
  if (yks) return soruYksKonu(s, q);
  // Diğer sınavlar (LGS / ortaokul / MEB): kazanımın otomatik konusu, yoksa ada göre
  if (k) return kazanimOtomatikKonu(k);
  const ad = (q.konu || '').trim();
  if (!ad) return null;
  eslesmeTazele();
  const adA = `${norm(soruDers(q))}|${norm(ad.replace(/^\S*\d\S*\s+/, ''))}`;
  if (!esle.adKazanim) { esle.adKazanim = new Map(); S.kazanimlar.forEach(x => { const xa = kzAdAnahtari(x); if (!esle.adKazanim.has(xa)) esle.adKazanim.set(xa, x); }); }
  const kAyni = esle.adKazanim.get(adA);
  if (kAyni) return kazanimKonusu(kAyni);
  const a = `${soruDers(q)}|${s.seviye || seviye}|${ad}|${s.ornek ? 1 : 0}`;
  if (!esle.soruKonu.has(a)) esle.soruKonu.set(a, konuBul(soruDers(q), s.seviye || seviye, [[ad, 1]], s.ornek));
  return esle.soruKonu.get(a);
}

// --- Konu listesi yükleme ---
function dersTahmin(metin) {
  const n = norm(metin);
  const adlar = [...new Set([...S.dersler, ...S.kazanimlar.map(k => k.ders), ...S.konular.map(t => t.ders)].filter(Boolean))]
    .sort((a, b) => norm(b).length - norm(a).length);
  return adlar.find(d => norm(d) && n.includes(norm(d))) || '';
}
const etutKonuIceAktar = tekIslem(async fileList => {
  fileList = (await karneleriAyir(fileList)).map(g => g.file);
  if (!fileList.length) return;
  const kaynaklar = await dosyalariOku(fileList);
  if (!kaynaklar.length) { sonucGoster([{ ok: false, baslik: 'Excel dosyası bulunamadı', detay: 'Seçtiğiniz yerde .xlsx uzantılı bir dosya yok.', ornek: 'konu' }]); return; }
  const kartlar = [];
  let yilBulundu = '';
  for (const k of kaynaklar) {
    const p = otomatikParca(k, ALANLAR_KONU);
    if (p.es.konu === undefined) {
      kartlar.push({ ok: false, baslik: `${k.dosya} · ${k.sayfa} aktarılamadı`, detay: '“Konu” sütunu bulunamadı. Örnek konu listesindeki başlıkları kullanın (Ders, Sınıf, Ünite, Konu).', ornek: 'konu' });
      continue;
    }
    const adDers = dersTahmin(`${k.sayfa} ${k.dosya}`), adSeviye = seviyeCoz(`${k.sayfa}`) || seviyeCoz(dosyaAdiTemiz(k.dosya));
    const islendiVar = p.es.islendi !== undefined;
    const yeni = [];
    let unite = '', eksik = 0;
    p.kayitlar.forEach(r => {
      if (r.unite) unite = r.unite;                     // birleştirilmiş ünite hücreleri: önceki satırın ünitesi
      const ad = (r.konu || '').trim();
      if (!ad) return;                                   // bant/boş satır: yıl buradan okunmaz
      const ders = (r.ders || adDers || '').trim(), seviye = seviyeCoz(r.seviye) || adSeviye;
      if (!ders || !seviye || !S.seviyeler.includes(seviye)) { eksik++; return; }
      const yilH = String(r.yil || '').trim();           // Öğretim Yılı sütunu: yalnız 4 haneli yıl içeren değer geçerli
      const yilGecerli = /\d{4}/.test(yilH) ? yilH : '';
      if (yilGecerli && !yilBulundu) yilBulundu = yilGecerli;
      yeni.push({ id: uid(), ders, seviye, unite: r.unite || unite, ad,
        kodlar: String(r.kod || '').split(/[\s,;]+/).map(x => x.trim()).filter(x => /\d/.test(x)),
        anahtar: String(r.anahtar || '').split(/\s*[,;]\s*/).map(x => x.trim()).filter(Boolean),
        ...(yilGecerli ? { kaynak: yilGecerli } : {}),
        _islendi: p.es.islendi !== undefined && islendiHucresi(r.islendi) });
    });
    if (!yeni.length) {
      kartlar.push({ ok: false, baslik: `${k.dosya} · ${k.sayfa} aktarılamadı`, detay: eksik ? 'Konuların dersi ya da sınıfı bulunamadı. “Ders” ve “Sınıf” sütunlarını doldurun (ya da sayfa adını “Matematik 9” gibi yazın).' : 'Dosyada konu bulunamadı.', ornek: 'konu' });
      continue;
    }
    // Aynı ders + sınıf için önceki liste çıkarılır, yenisi gelir (elle eşleştirmeler konu adına bağlı olduğu için korunur)
    const gruplar = new Map();
    yeni.forEach(t => { const g = `${norm(t.ders)}|${t.seviye}`; if (!gruplar.has(g)) gruplar.set(g, []); gruplar.get(g).push(t); });
    let degisen = 0, isaretli = 0;
    for (const [g, l] of gruplar) {
      const once = S.konular.filter(t => !t.ornek && `${norm(t.ders)}|${t.seviye}` === g).length;
      if (once) degisen++;
      S.konular = S.konular.filter(t => t.ornek || `${norm(t.ders)}|${t.seviye}` !== g);
      // İşlendi sütunu varsa bu grubun işlenmiş konularını Excel'e göre yenile; yoksa mevcut işaretler (konu adına bağlı) korunur
      if (islendiVar) {
        const grupAnahtar = new Set(l.map(konuAnahtari));
        S.islenen = (S.islenen || []).filter(a => !grupAnahtar.has(a));
        l.forEach(t => { if (t._islendi) { S.islenen.push(konuAnahtari(t)); isaretli++; } });
      }
      l.forEach((t, i) => { t.sira = i; delete t._islendi; S.konular.push(t); });
      if (!S.dersler.some(d => norm(d) === norm(l[0].ders))) S.dersler.push(l[0].ders);
    }
    const ozet = [...gruplar.values()].map(l => `${l[0].ders} ${seviyeAdi(l[0].seviye)} (${l.length} konu)`).join(', ');
    const kart = { ok: true, baslik: `${k.dosya} aktarıldı`, detay: `${yeni.length} konu yüklendi: ${ozet}.` };
    const notlar = [];
    if (degisen) notlar.push('Aynı ders ve sınıfın önceki konu listesi yenisiyle değiştirildi.');
    if (isaretli) notlar.push(`${isaretli} konu “işlendi” olarak işaretlendi.`);
    if (eksik) notlar.push(`${eksik} satırın dersi ya da sınıfı bulunamadığı için atlandı.`);
    if (notlar.length) kart.not = notlar.join(' ');
    kartlar.push(kart);
  }
  // Öğretim yılı Excel'de yazılıysa sistemdeki yılı güncelle
  if (yilBulundu && yilBulundu !== ogretimYili()) {
    S.ayarlar = S.ayarlar || {};
    S.ayarlar.ogretimYili = yilBulundu;
    kartlar.push({ ok: true, baslik: 'Öğretim yılı güncellendi', detay: `Konu listelerinin öğretim yılı “${yilBulundu}” olarak ayarlandı.` });
  }
  eslesmeDegisti(); kaydet(); ciz();
  sonucGoster(kartlar);
});

// --- Etüt hesabı ---
// Etüt seçimleri (sınav, sınıflar, ders, yanlış sayısı, yanlış/boş, sınav türü) önce TASLAK olarak değişir;
// "Etütleri sırala"ya basınca ya da sekmeye girince uygulanır ve liste bir kez hesaplanır.
let etutUyg = null, etutTaban = null, etutSonListe = new Map();
function etutTaslak() {
  return {
    sinav: /^son:\d+$/.test(filtre.etSinav || '') || sinavBul(filtre.etSinav) ? filtre.etSinav : 'son:' + analizSinavSayisi(),
    siniflar: (Array.isArray(S.ayarlar.etutSiniflar) ? S.ayarlar.etutSiniflar : []).filter(id => sinifBul(id)),
    ders: filtre.etDers || '',
    enAz: Math.max(1, parseInt(S.ayarlar.etutEnAz, 10) || 1),
    yanlis: S.ayarlar.etutYanlis !== false,
    bos: S.ayarlar.etutBos !== false,
    islenen: S.ayarlar.etutIslenen !== false,
    islenmemis: S.ayarlar.etutIslenmemis !== false,
    turler: seciliTurler(),
    tipler: seciliTipler(),
    grup: S.ayarlar.etutGrup === 'kazanim' ? 'kazanim' : 'konu',
  };
}
/** Etüt listesi neye göre: 'konu' (aynı konudaki yanlışlar) ya da 'kazanim' (aynı kazanımdaki yanlışlar). */
const etutKz = (f = etutF()) => f.grup === 'kazanim';
const etutBirim = (f = etutF()) => etutKz(f) ? 'kazanım' : 'konu';
/** Kazanıma göre etüt kutusunun başlığı; kazanımı olmayan soru kendi konusunda kalır. */
function etutKazanimKonusu(s, q, kt) {
  const k = q.kazanimId ? kazanimBul(q.kazanimId) : null;
  if (!k) return kt && { ...kt, t: { ...kt.t, sira: 1e9 + (kt.t.sira ?? 100000), kazanimsiz: true } };   // kazanımı yazılmamış soru kendi konusunda, listenin sonunda
  const konu = kt && !kt.t.sanal ? kt.t : null;
  const sira = Math.max(0, S.kazanimlar.indexOf(k));   // kazanım listesindeki sıra (kod sırası)
  const t = { ders: soruDers(q), seviye: k.seviye || kt?.t.seviye || '', unite: konu?.ad || kt?.t.ad || k.konu || '', ad: kzKisaAd(k), sira, kazanim: true, konu };
  return { t, key: `${norm(t.ders)}|kz|${norm(t.ad)}` };
}
function etutUygula() {
  if (!/^son:\d+$/.test(filtre.etSinav || '') && !sinavBul(filtre.etSinav)) filtre.etSinav = 'son:' + analizSinavSayisi();
  etutUyg = etutTaslak(); etutTaban = null;
}
const etutF = () => etutUyg || etutTaslak();
const etutSonuclu = f => S.sinavlar.filter(s => f.turler.includes(sinavTuru(s)) && Object.keys(S.sonuclar[s.id] || {}).length).sort((a, b) => cmpTr(b.tarih, a.tarih));
function etutSinavlari(f = etutF()) {
  const set = new Set(f.siniflar);
  const sinifta = s => !set.size || Object.keys(S.sonuclar[s.id]).some(id => set.has(ogrenciBul(id)?.sinifId));
  const m = /^son:(\d+)$/.exec(f.sinav || '');
  if (m) return sonSinavlar(etutSonuclu(f).filter(sinifta), +m[1]);
  const s = sinavBul(f.sinav);
  return s ? [s] : [];
}
/** Etüde girmek için aynı konuda gereken en az yanlış/boş sayısı (en fazla sınav sayısı kadar seçilebilir). */
function etutEnAz(nSinav, f = etutF()) { return Math.min(Math.max(1, parseInt(f.enAz, 10) || 1), Math.max(1, nSinav)); }
/** Öğrenci × konu sayımları (sınav, sınıf ve ders seçimine göre). Veri değişmedikçe yeniden hesaplanmaz. */
/** Etüt kutusunun anahtarı: aynı ders ve aynı ad (konu ya da kazanım) farklı sınıf listelerinden gelse de tek kutu olur. */
const etutKutuAnahtari = kt => kt.t.kazanim ? kt.key : (([d, , ...ad]) => `${d}|*|${ad.join('|')}`)(kt.key.split('|'));
function etutTabanHesapla(f) {
  const anahtar = JSON.stringify([f.sinav, f.siniflar, f.ders, f.turler, f.tipler, f.grup]);   // veri değişirse sekmeye girişte / Sırala'da sıfırlanır
  const tipler = new Set(f.tipler || tumTipler());
  if (etutTaban && etutTaban.anahtar === anahtar) return etutTaban;
  const sinavlar = etutSinavlari(f);
  const set = new Set(f.siniflar);
  const konular = new Map(), eslesmeyen = new Map();
  for (const s of sinavlar) {
    const soruK = new Map();   // seviye → (soru no → konu); sınav başına bir kez bulunur
    const soruNo = new Map((f.ders ? s.sorular.filter(q => dersSecimUyar(soruDers(q), f.ders)) : s.sorular).map(q => [String(q.no), q]));
    if (!soruNo.size) continue;
    for (const [oid, r] of Object.entries(S.sonuclar[s.id] || {})) {
      const o = ogrenciBul(oid);
      if (!o || (set.size && !set.has(o.sinifId))) continue;
      const sn = sinifBul(o.sinifId);
      if (!set.size && (!sn || !tipler.has(kurumTipi(sn.kurum)))) continue;
      const seviye = sn?.seviye || '';
      let sk = soruK.get(seviye);
      if (!sk) { sk = new Map(); soruK.set(seviye, sk); }
      for (const no in r) {
        const d = r[no];
        if (d !== 'Y' && d !== 'B') continue;
        const q = soruNo.get(no);
        if (!q) continue;
        let t = sk.get(no);
        if (t === undefined) {
          t = soruEtutKonusu(s, q, seviye);
          // MEB konu listesinde karşılığı yok: öğrenci analizindeki gibi kazanımın (ya da sorunun) kendi konusu
          if (!t && soruKonu(q) !== KONU_YOK) t = { ders: soruDers(q), seviye: '', unite: '', ad: soruKonu(q), sira: 100000, sanal: true };
          t = t ? { t, key: konuAnahtari(t) } : null;   // anahtar soru başına bir kez
          if (etutKz(f)) t = etutKazanimKonusu(s, q, t);   // kazanıma göre: her kazanım ayrı kutu
          sk.set(no, t);
        }
        if (!t) {
          const k = kazanimBul(q.kazanimId);
          const ad = k ? `${k.kod ? k.kod + ' – ' : ''}${k.metin}` : (q.konu || 'Konusu ve kazanımı yazılmamış soru');
          const key = `${soruDers(q)}|${ad}`;
          if (!eslesmeyen.has(key)) eslesmeyen.set(key, { ders: soruDers(q), ad, n: 0 });
          eslesmeyen.get(key).n++;
          continue;
        }
        const key = etutKutuAnahtari(t);
        let e = konular.get(key);
        if (!e) { e = { t: { ...t.t, seviyeler: [], uyeler: [] }, ogr: new Map(), anahtarlar: new Set() }; konular.set(key, e); }
        if (!e.anahtarlar.has(t.key)) {   // birleşen her liste (ör. 9. sınıf ve TYT) bir kez eklenir
          e.anahtarlar.add(t.key);
          if (t.t.seviye && !e.t.seviyeler.includes(String(t.t.seviye))) e.t.seviyeler.push(String(t.t.seviye));
          const uye = t.t.kazanim ? t.t.konu : t.t;
          if (uye && !e.t.uyeler.includes(uye)) e.t.uyeler.push(uye);
          if ((t.t.sira ?? 1e12) < (e.t.sira ?? 1e12)) e.t.sira = t.t.sira;
        }
        let x = e.ogr.get(oid);
        if (!x) { x = { o, y: 0, b: 0, detay: [] }; e.ogr.set(oid, x); }
        if (d === 'Y') x.y++; else x.b++;
        x.detay.push({ s, q, d });
      }
    }
  }
  konular.forEach(e => { e.t.seviyeler.sort(esSevCmp); e.t.seviye = e.t.seviyeler[0] || e.t.seviye || ''; });
  etutTaban = { anahtar, sinavlar, konular, eslesmeyen: [...eslesmeyen.values()].sort((a, b) => cmpTr(a.ders, b.ders) || b.n - a.n) };
  return etutTaban;
}
const etutSevYazi = t => (t.seviyeler?.length ? t.seviyeler : [t.seviye].filter(Boolean)).map(seviyeAdi).join(', ');
const etutIslendi = t => t.uyeler?.length ? t.uyeler.some(konuIslendiMi) : konuIslendiMi(t.kazanim ? t.konu : t);
function etutHesapla() {
  const f = etutF();
  const taban = etutTabanHesapla(f);
  const enAz = etutEnAz(taban.sinavlar.length, f);
  const say = x => (f.yanlis ? x.y : 0) + (f.bos ? x.b : 0);
  const set = new Set(f.siniflar);
  const konular = new Map(taban.konular);
  // Elle eklenen öğrencilerin konuları da listede olsun
  Object.entries(S.etutDuzen || {}).forEach(([key, dz]) => {
    if (!(dz.ekle || []).length || !dz.t || !!dz.t.kazanim !== etutKz(f)) return;   // yalnız seçili moddaki (konu / kazanım) kutular
    const kanon = dz.t.kazanim ? `${norm(dz.t.ders)}|kz|${norm(dz.t.ad)}` : etutKutuAnahtari({ t: dz.t, key });
    const d = konular.get(kanon);
    if (d) { if (!d.anahtarlar?.has(key)) konular.set(kanon, { ...d, anahtarlar: new Set([...(d.anahtarlar || []), key]) }); return; }   // eski anahtarla kaydedilmiş: birleşik kutuya
    const [dd] = key.split('|');
    if (f.ders && !dersSecimUyar(dd, f.ders)) return;
    konular.set(kanon, { t: dz.t, ogr: new Map(), anahtarlar: new Set([key]) });
  });
  const sira = new Map(S.ogrenciler.slice().sort((a, b) => sinifSirala(sinifBul(a.sinifId) || {}, sinifBul(b.sinifId) || {}) || cmpTr(adSoyad(a), adSoyad(b))).map((o, i) => [o.id, i]));
  const liste = [...konular.entries()].map(([key, e]) => {
    const dzl = [key, ...(e.anahtarlar || [])].map(k => (S.etutDuzen || {})[k]).filter(Boolean);
    const dz = { cikar: [...new Set(dzl.flatMap(d => d.cikar || []))], ekle: [...new Set(dzl.flatMap(d => d.ekle || []))] };
    const cikar = new Set(dz.cikar || []);
    const ogr = [...e.ogr.values()].filter(x => say(x) > 0 && say(x) >= enAz && !cikar.has(x.o.id));
    (dz.ekle || []).forEach(id => { const o = ogrenciBul(id); if (o && !ogr.some(x => x.o.id === id) && (set.size ? set.has(o.sinifId) : (f.tipler || tumTipler()).includes(kurumTipi(sinifBul(o.sinifId)?.kurum)))) ogr.push({ o, y: 0, b: 0, detay: [], elle: true }); });
    return { key, t: e.t, cikarilan: [...cikar].filter(id => e.ogr.has(id)).length, duzenli: !!((dz.cikar || []).length || (dz.ekle || []).length),
      ogrenciler: ogr.sort((a, b) => (sira.get(a.o.id) ?? 1e9) - (sira.get(b.o.id) ?? 1e9)) };
  }).filter(e => e.ogrenciler.length || e.duzenli)
    .filter(e => { const on = etutIslendi(e.t); return (on ? f.islenen !== false : f.islenmemis !== false); })
;
  siraUygula('etut', liste);
  return { sinavlar: taban.sinavlar, enAz, yanlis: f.yanlis, bos: f.bos, islenen: f.islenen !== false, islenmemis: f.islenmemis !== false, liste, eslesmeyen: taban.eslesmeyen };
}

// --- Çizim: Kazanım–konu eşleştirme sekmesi ---
function cizEslestirme() {
  const gruplar = new Map();
  S.konular.forEach(t => { const g = `${t.ders}|${t.seviye}|${t.ornek ? 1 : 0}`; if (!gruplar.has(g)) gruplar.set(g, []); gruplar.get(g).push(t); });
  const gl = [...gruplar.values()].sort((a, b) => cmpTr(a[0].ders, b[0].ders) || cmpTr(a[0].seviye, b[0].seviye));
  const dersSay = new Set(gl.map(l => l[0].ders)).size;
  $('#konuListeleri').innerHTML = gl.length ? `<details class="konu-liste-detay"><summary>${gl.length} konu listesi yüklü · ${dersSay} ders · <b>${esc(ogretimYili())}</b> öğretim yılı (görmek için tıkla)</summary><div class="tablewrap"><table>
      <tr><th>Ders</th><th>Sınıf</th><th class="sag">Konu</th><th></th></tr>
      ${gl.map(l => `<tr><td><b>${esc(l[0].ders)}</b>${l[0].ornek ? ' <span class="chip">örnek</span>' : ''}${l[0].kaynak ? ` <span class="chip green">${esc(l[0].kaynak)}</span>` : ''}</td><td>${esc(seviyeAdi(l[0].seviye))}</td><td class="sag">${l.length}</td>
        <td class="sag" style="white-space:nowrap"><button type="button" class="btn small" data-konu-gor="${esc(l[0].ders)}|${esc(l[0].seviye)}|${l[0].ornek ? 1 : 0}">${l[0].ornek ? 'Konular' : 'Güncelle'}</button>
        ${l[0].ornek ? '' : `<button type="button" class="btn small danger" data-konu-sil="${esc(l[0].ders)}|${esc(l[0].seviye)}">Sil</button>`}</td></tr>`).join('')}
    </table></div></details>`
    : '<p class="muted">Henüz konu listesi yok. MEB ders kitaplarındaki konuları sınıf ve ders bazında Excel ile yükle. Örnek Excel\'i indirip doldurabilirsin.</p>';
  konuSevSecDoldur();

  // Sınıf seçimi (ör. yalnız 8. sınıf kazanımları); ders listesi o sınıfta kazanımı olan derslerdir
  const esSiniflar = [...new Set(S.kazanimlar.map(k => String(k.seviye || '')).filter(Boolean))].sort(esSevCmp);
  if (filtre.esSinif && !esSiniflar.includes(filtre.esSinif)) filtre.esSinif = '';
  $('#esSinif').innerHTML = opt('', 'Bütün sınıflar') + esSiniflar.map(v => opt(v, seviyeAdi(v), v === filtre.esSinif)).join('');
  const kzSinif = S.kazanimlar.filter(k => !filtre.esSinif || String(k.seviye || '') === filtre.esSinif);
  const dersler = [...new Set(kzSinif.map(k => k.ders).filter(Boolean))].sort(cmpTr);
  if (filtre.etEsDers && !dersler.includes(filtre.etEsDers)) filtre.etEsDers = '';
  if (!filtre.etEsDers) filtre.etEsDers = dersler.find(d => S.konular.some(t => norm(t.ders) === norm(d))) || dersler[0] || '';
  let otomatik = 0, elle = 0, yok = 0;
  S.kazanimlar.forEach(k => { const v = kzElle(k); if (v && v !== '-' && kazanimKonusu(k)) elle++; else if (kazanimKonusu(k)) otomatik++; else yok++; });
  $('#esOzet').innerHTML = S.kazanimlar.length
    ? `<span class="chip green">${otomatik} otomatik eşleşti</span> <span class="chip">${elle} elle seçildi</span> ${yok ? `<span class="chip orange">${yok} kazanım bir konuya bağlı değil</span>` : ''}`
    : '<span class="muted">Önce Kazanımlar sekmesinden kazanım listesini yükle.</span>';
  $('#esDers').innerHTML = dersler.map(d => opt(d, d, d === filtre.etEsDers)).join('') || opt('', 'Ders yok');
  $('#btnKonuDuzenle').hidden = !filtre.etEsDers;
  if (!ES_SIRALAR.some(([v]) => v === filtre.esSira)) filtre.esSira = 'kod';
  $('#esSira').innerHTML = ES_SIRALAR.map(([v, ad]) => opt(v, ad, v === filtre.esSira)).join('');
  const kzTum = kzSinif.filter(k => k.ders === filtre.etEsDers).sort((a, b) => esSevCmp(a.seviye, b.seviye) || cmpTr(kazanimKodu(a), kazanimKodu(b)));
  const kzSay = new Map();
  kzTum.forEach(k => { const a = kzAdAnahtari(k); kzSay.set(a, (kzSay.get(a) || 0) + 1); });
  const kzl = kzTum.filter((k, i, l) => l.findIndex(x => kzAdAnahtari(x) === kzAdAnahtari(k)) === i);   // aynı ad bir kez
  // Sıralama: kazanım kodu / eşleşmeyenler önce / konuya göre
  const esKonuAd = k => { const v = kzElle(k); return v === '-' ? '' : (kazanimKonusu(k)?.ad || ''); };
  const esDurum = k => { const v = kzElle(k); return v === '-' ? 2 : kazanimKonusu(k) ? 1 : 0; };   // 0: eşleşmedi
  const sira = new Map(kzl.map((k, i) => [k, i]));
  if (filtre.esSira === 'bekleyen') kzl.sort((a, b) => esDurum(a) - esDurum(b) || sira.get(a) - sira.get(b));
  else if (filtre.esSira === 'konu') {
    const konuSira = k => { const t = kazanimKonusu(k); return t ? [t.seviye, t.sira ?? 0] : null; };
    kzl.sort((a, b) => { const x = konuSira(a), y = konuSira(b);
      if (!x || !y || esKonuAd(a) === '' || esKonuAd(b) === '') return (esKonuAd(a) === '') - (esKonuAd(b) === '') || sira.get(a) - sira.get(b);
      return esSevCmp(x[0], y[0]) || x[1] - y[1] || cmpTr(esKonuAd(a), esKonuAd(b)) || sira.get(a) - sira.get(b); });
  }
  const esBekleyen = kzl.filter(k => esDurum(k) === 0).length;
  $('#esSecimOzet').innerHTML = filtre.etEsDers && kzl.length
    ? `${filtre.esSinif ? esc(seviyeAdi(filtre.esSinif)) + ' · ' : ''}${esc(filtre.etEsDers)}: <b>${kzl.length}</b> kazanım${esBekleyen ? ` · <span class="chip orange">${esBekleyen} eşleşmedi</span>` : ' · <span class="chip green">hepsi bir konuya bağlı</span>'}`
    : '';
  const dersKonulari = S.konular.some(t => norm(t.ders) === norm(filtre.etEsDers));
  // Konu kutusu: yazınca öneriler çıkar ("çem" → Çembersel Hareket). Listede olmayan ad yazılırsa yeni konu olarak eklenebilir.
  esEtiketKur(filtre.etEsDers, filtre.esSinif);
  cizEsRapor();
  cizIslenen();
  $('#esTablo').innerHTML = !kzl.length ? '' : !dersKonulari
    ? `<p class="muted">“${esc(filtre.etEsDers)}” dersi için konu listesi yüklenmemiş. Önce yukarıdan bu dersin konu listesini yükle.</p>`
    : `<datalist id="esKonuListe">${[...esEtiket.keys()].map(e => `<option value="${esc(e)}"></option>`).join('')}<option value="${ES_BAGLAMA}"></option><option value="${ES_OTO}"></option></datalist>
      <p class="muted small">Konuyu iki yoldan seçebilirsin: üstteki kutuya konunun adından birkaç harf yaz (ör. “çem”) ve çıkan öneriden seç, ya da alttaki açılır listeden seç. Kutuyu boşaltırsan program konuyu kendisi bulur (otomatik). Listede olmayan bir ad yazarsan yeni konu olarak eklemeyi sorar.</p>
      <div class="tablewrap"><table class="es-tablo"><tr><th>Kazanım</th><th style="width:340px">Konu</th></tr>
      ${kzl.map(k => {
        const v = kzElle(k) || '';
        const kac = kzSay.get(kzAdAnahtari(k)) || 1;
        const oto = kazanimOtomatikKonu(k);
        const yazi = v === '-' ? 'Bu kazanımı konuya bağlama' : v ? (kazanimKonusu(k)?.ad || v) : (oto ? `Otomatik: ${oto.ad}` : 'Otomatik: eşleşmedi — konu seç');
        return `<tr><td class="small"><b>${esc(kazanimKodu(k))}</b> ${esc(String(k.metin || '').replace(/^\S*\d\S*\s+/, ''))}<div class="kz-meta">${esc(seviyeAdi(k.seviye))}${k.konu ? ' · ' + esc(k.konu) : ''}${kac > 1 ? ` · <span class="chip">${kac} sınav listesinde</span>` : ''}</div></td>
          <td><input type="search" list="esKonuListe" data-kz-ara="${k.id}" class="kz-ara${!v && !oto ? ' kz-bekliyor' : ''}" aria-label="Konu (yazarak ara)"
            value="${esc(v === '-' ? ES_BAGLAMA : v ? esEtiketBul(kazanimKonusu(k)) : '')}" placeholder="${esc(oto ? `Otomatik: ${oto.ad}` : 'Otomatik: eşleşmedi — konu adı yaz')}" autocomplete="off">
            <select data-kz-konu="${k.id}" data-dolu="0" class="kz-liste" aria-label="Konu (listeden seç)">${opt(v, `▾ Listeden seç: ${yazi}`, true)}</select></td></tr>`;
      }).join('')}</table></div>`;
}
/** İşlenen konular panelinde seçili konuların id'leri (kalıcı değil, oturum içi). */
let inSecili = new Set();
/** Mevcut ders+sınıf seçimine göre (örnek olmayan) konu listesi. */
function inListe() {
  return S.konular.filter(t => !t.ornek && t.ders === filtre.inDers && (!filtre.inSinif || String(t.seviye) === filtre.inSinif));
}
/** Bir konuyu veri tabanından sil + bağlı eşleşmeleri temizle (toast/çizim yok). */
function inKonuSilSessiz(t) {
  const key = konuAnahtari(t);
  S.konular = S.konular.filter(x => x !== t);
  if (!S.konular.some(x => konuAnahtari(x) === key)) {
    Object.keys(S.kazanimKonu || {}).forEach(id => { if (S.kazanimKonu[id] === key) delete S.kazanimKonu[id]; });
    Object.keys(S.kazanimKonuAd || {}).forEach(a => { if (S.kazanimKonuAd[a] === key) delete S.kazanimKonuAd[a]; });
  }
}
/** Panelden tek konu sil (köşedeki ×). */
function inKonuSil(id) {
  const t = S.konular.find(x => x.id === id); if (!t) return;
  onayla(`“${t.ad}” konusu silinecek. Emin misin?`, () => {
    inSecili.delete(id); inKonuSilSessiz(t); eslesmeDegisti(); kaydet();
    toast(`“${t.ad}” silindi.`); cizIslenen();
  });
}
/** Panelden yeni konu ekle (mevcut ders + seçili sınıf/alan). */
function inKonuEkle() {
  const inp = $('#inYeniKonu'); if (!inp) return;
  if (!filtre.inSinif) { toast('Önce üstten bir sınıf/alan seç.'); return; }
  const a = (inp.value || '').trim().replace(/\s+/g, ' ');
  if (!a) { toast('Konu adını yaz.'); inp.focus(); return; }
  const ders = filtre.inDers, sv = filtre.inSinif;
  if (S.konular.some(t => !t.ornek && norm(t.ders) === norm(ders) && String(t.seviye) === String(sv) && norm(t.ad) === norm(a))) { toast('Bu konu zaten var.'); return; }
  const ayni = S.konular.filter(t => !t.ornek && norm(t.ders) === norm(ders) && String(t.seviye) === String(sv));
  const t = { id: uid(), ders, seviye: sv, unite: '', ad: a, sira: ayni.reduce((m, x) => Math.max(m, (x.sira ?? 0) + 1), 0), kodlar: [], anahtar: [], elle: true };
  if (ayni[0]?.kaynak) t.kaynak = ayni[0].kaynak;
  S.konular.push(t); eslesmeDegisti(); kaydet();
  inp.value = ''; toast(`“${a}” eklendi.`); cizIslenen();
  setTimeout(() => $('#inYeniKonu')?.focus(), 30);
}
/** Panelden öğretim yılını güncelle (tüm konu listeleri için). */
function inYilGuncelle() {
  const y = ($('#inYil')?.value || '').trim();
  if (!y) { toast('Öğretim yılını yaz.'); return; }
  if (y === ogretimYili()) { toast('Öğretim yılı zaten bu.'); return; }
  S.ayarlar = S.ayarlar || {}; S.ayarlar.ogretimYili = y; kaydet();
  toast(`Öğretim yılı “${y}” olarak güncellendi.`);
  if (typeof cizEslestirme === 'function') cizEslestirme();
  cizIslenen();
}
/** İşlenen konular paneli: ders/sınıf seçip konu kutularına dokunarak seçersin;
 *  üstteki araç çubuğundan seçilenleri işlendi yapar, siler; konu ekler, öğretim yılını güncellersin. */
/** Kurum türünün son sınıf sistemini değiştirir; bütün analiz, etüt ve işlenme hesapları yeniden yapılır. */
function kurumSistemiAyarla(key, sistem) {
  const tur = S.kurumTurleri.find(x => x.key === key);
  if (!tur || kurumSistemi(key) === sistem) return;
  tur.sistem = sistem;
  veriSurum++; if (typeof esle !== 'undefined' && esle) esle.surum = -1;
  kaydet(); ciz(); if (aktifModul === 'ayar') cizAyar();
  toast(`${tur.ad}: 12. sınıf ve mezunlar artık ${sistem === 'yks' ? 'TYT/AYT' : 'MEB'} işlenen konularına göre değerlendirilir.`, 4000);
}
/** İşlenen konular panelinin üstünde: hangi kurum türünde son sınıf hangi listeyle değerlendiriliyor (buradan da değiştirilir). */
function inSistemBilgiHtml() {
  const turler = S.kurumTurleri.filter(t => KURUMLAR.some(k => k.tip === t.key && (k.seviyeler || []).some(sonSinifMi)));
  if (!turler.length) return '';
  return `<div class="in-sistem"><span class="muted small"><b>12. sınıf ve mezunlar</b> hangi işlenen konu listesine göre değerlendirilsin?</span>
    ${turler.map(t => { const sis = kurumSistemi(t.key); return `<span class="in-sistem-tur"><b>${esc(t.ad)}</b><span class="sis-toggle" data-tur-sistem="${esc(t.key)}" role="group" aria-label="${esc(t.ad)}: son sınıf eğitim sistemi">
      <button type="button" class="sis-sec${sis === 'meb' ? ' aktif' : ''}" data-sistem="meb" aria-pressed="${sis === 'meb'}">MEB</button><button type="button" class="sis-sec${sis === 'yks' ? ' aktif' : ''}" data-sistem="yks" aria-pressed="${sis === 'yks'}">TYT/AYT</button></span></span>`; }).join('')}
    <span class="muted small">MEB: 12. sınıf konuları · TYT/AYT: TYT ve AYT konuları (TYT ve AYT türündeki sınavlar her zaman TYT/AYT konularıyla değerlendirilir).</span></div>`;
}
function cizIslenen() {
  if (!$('#islenenListe')) return;
  const konular = S.konular.filter(t => !t.ornek);
  const dersler = [...new Set(konular.map(t => t.ders))].sort(cmpTr);
  if (filtre.inDers && !dersler.includes(filtre.inDers)) filtre.inDers = '';
  if (!filtre.inDers) filtre.inDers = dersler[0] || '';
  $('#inDers').innerHTML = dersler.length ? dersler.map(d => opt(d, d, d === filtre.inDers)).join('') : opt('', 'Konu listesi yok');
  const sisUy = t => !filtre.inSis || (filtre.inSis === 'yks') === YKS_SEVIYE_SET.has(String(t.seviye));
  const dersKonu = konular.filter(t => t.ders === filtre.inDers && sisUy(t));
  const siniflar = [...new Set(dersKonu.map(t => String(t.seviye)))].sort(esSevCmp);
  $$('#inSistem [data-in-sis]').forEach(b => { const on = b.dataset.inSis === (filtre.inSis || ''); b.classList.toggle('aktif', on); b.setAttribute('aria-pressed', on); });
  const bilgi = $('#inSistemBilgi'); if (bilgi) bilgi.innerHTML = inSistemBilgiHtml();
  if (filtre.inSinif && !siniflar.includes(filtre.inSinif)) filtre.inSinif = '';
  $('#inSinif').innerHTML = opt('', 'Bütün sınıflar') + siniflar.map(v => opt(v, seviyeAdi(v), v === filtre.inSinif)).join('');
  const liste = dersKonu.filter(t => !filtre.inSinif || String(t.seviye) === filtre.inSinif)
;
  siraUygula('konu', liste);
  if (dersler.length) siralaYerlestir('konu', '#islenenListe');
  const gorunen = new Set(liste.map(t => t.id));             // seçimi görünen listeye buda
  [...inSecili].forEach(id => { if (!gorunen.has(id)) inSecili.delete(id); });
  const islenenSay = liste.filter(konuIslendiMi).length, secSay = inSecili.size;
  $('#inAraclar').innerHTML = !dersler.length ? '' : `
    <div class="in-arac">
      <button type="button" class="btn small ok-btn" data-in-islendi="1"${secSay ? '' : ' disabled'}>✓ İşlendi yap${secSay ? ` (${secSay})` : ''}</button>
      <button type="button" class="btn small" data-in-islendi="0"${secSay ? '' : ' disabled'}>İşlenmedi yap</button>
      <button type="button" class="btn small sil-btn" data-in-sil-secili${secSay ? '' : ' disabled'}>🗑 Seçilenleri sil</button>
      <button type="button" class="btn small" data-in-sec="1"${liste.length ? '' : ' disabled'}>Tümünü seç</button>
      <button type="button" class="btn small" data-in-sec="0"${secSay ? '' : ' disabled'}>Seçimi temizle</button>
    </div>
    <div class="in-arac">
      <input id="inYeniKonu" class="in-giris" maxlength="120" placeholder="${filtre.inSinif ? 'Yeni konu adı…' : 'Önce bir sınıf/alan seç'}"${filtre.inSinif ? '' : ' disabled'}>
      <button type="button" class="btn small primary" data-in-ekle${filtre.inSinif ? '' : ' disabled'}>+ Konu ekle</button>
      <label class="in-yil-lbl">Öğretim yılı <input id="inYil" class="in-giris in-giris-yil" maxlength="20" value="${esc(ogretimYili())}"></label>
      <button type="button" class="btn small" data-in-yil>Yılı güncelle</button>
    </div>`;
  $('#inOzet').innerHTML = !dersler.length ? '<span class="muted">Önce yukarıdan konu listesi yükleyin.</span>'
    : `<b>${esc(filtre.inDers)}</b>${filtre.inSinif ? ' · ' + esc(seviyeAdi(filtre.inSinif)) : ''}: <b>${liste.length}</b> konu · <span class="chip green">${islenenSay} işlendi</span> <span class="chip">${liste.length - islenenSay} işlenmedi</span>${secSay ? ` · <span class="chip mavi">${secSay} seçili</span>` : ''}`;
  let sv = null, html = '';
  const bantli = siraIlkOlcut('konu') === 'seviye';   // sınıf bantları yalnız önce sınıfa göre sıralanınca
  liste.forEach(t => {
    if (bantli && String(t.seviye) !== sv) { sv = String(t.seviye); html += `<div class="in-bant">${esc(seviyeAdi(sv))} – ${esc(filtre.inDers)}</div>`; }
    const on = konuIslendiMi(t), sec = inSecili.has(t.id);
    html += `<div class="in-satir${on ? ' islendi' : ''}${sec ? ' secili' : ''}" data-in-konu="${esc(t.id)}" role="button" tabindex="0" aria-pressed="${sec}" title="Seçmek için dokun">`
      + `<span class="in-tik" aria-hidden="true">${sec ? '✓' : ''}</span>`
      + `<span class="in-ad">${esc(t.ad)}${t.unite && t.unite !== t.ad ? `<span class="in-unite">${esc(t.unite)}</span>` : ''}</span>`
      + `${on ? '<span class="in-rozet">işlendi</span>' : ''}`
      + `<button type="button" class="in-sil" data-in-sil="${esc(t.id)}" title="“${esc(t.ad)}” konusunu sil" aria-label="${esc(t.ad)} konusunu sil">×</button>`
      + `</div>`;
  });
  $('#islenenListe').innerHTML = liste.length ? `<div class="in-liste">${html}</div>` : (dersler.length ? '<p class="muted small">Bu seçimde konu yok. Üstten “+ Konu ekle” ile ekleyebilirsin.</p>' : '');
}
// --- Eşleştirme raporu (öğretmene gönderilir, doldurulup geri yüklenir) ---
const ESR_SIRALAR = [['ders', 'Sırala: derse, sonra sınıfa göre'], ['sinif', 'Sırala: sınıfa, sonra derse göre']];
const ESR_DURUM = { oto: 'Otomatik eşleşti', elle: 'Elle seçildi', yok: 'Eşleşmedi', bagla: 'Konuya bağlanmasın denildi' };
const esrMetin = k => String(k.metin || '').replace(/^\S*\d\S*\s+/, '');
/** Rapor satırları: seçili sınıf / ders, eşleşen / eşleşmeyen; aynı adlı kazanım bir kez. */
function esRaporSatirlari() {
  const f = filtre;
  const gercek = S.kazanimlar.some(k => !k.ornek);
  const gor = new Set(), satir = [];
  for (const k of S.kazanimlar) {
    if (!k.ders || (gercek && k.ornek)) continue;
    if (f.esrSinif && String(k.seviye || '') !== f.esrSinif) continue;
    if (f.esrDers && k.ders !== f.esrDers) continue;
    const a = kzAdAnahtari(k);
    if (gor.has(a)) continue;
    gor.add(a);
    const v = kzElle(k);
    const t = v === '-' ? null : kazanimKonusu(k);
    const durum = v === '-' ? 'bagla' : !t ? 'yok' : v ? 'elle' : 'oto';
    if (t ? !f.esrEslesen : !f.esrEslesmeyen) continue;
    satir.push({ k, t, durum });
  }
  const sev = (a, b) => esSevCmp(a.k.seviye, b.k.seviye), ders = (a, b) => cmpTr(a.k.ders, b.k.ders);
  const kod = (a, b) => cmpTr(kazanimKodu(a.k), kazanimKodu(b.k));
  satir.sort(f.esrSira === 'sinif' ? (a, b) => sev(a, b) || ders(a, b) || kod(a, b) : (a, b) => ders(a, b) || sev(a, b) || kod(a, b));
  return satir;
}
const esrGrupAdi = x => filtre.esrSira === 'sinif' ? `${seviyeAdi(x.k.seviye || '') || 'Sınıfı yok'} – ${x.k.ders}` : `${x.k.ders} – ${seviyeAdi(x.k.seviye || '') || 'Sınıfı yok'}`;
const esrSecimAdi = () => [filtre.esrSinif ? seviyeAdi(filtre.esrSinif) : 'Bütün sınıflar', filtre.esrDers || 'Bütün dersler',
  filtre.esrEslesen && filtre.esrEslesmeyen ? 'eşleşen ve eşleşmeyenler' : filtre.esrEslesen ? 'yalnız eşleşenler' : 'yalnız eşleşmeyenler'].join(' · ');
function cizEsRapor() {
  if (!$('#esRaporKart')) return;
  const gercek = S.kazanimlar.some(k => !k.ornek);
  const kz = S.kazanimlar.filter(k => k.ders && !(gercek && k.ornek));
  const siniflar = [...new Set(kz.map(k => String(k.seviye || '')).filter(Boolean))].sort(esSevCmp);
  if (filtre.esrSinif && !siniflar.includes(filtre.esrSinif)) filtre.esrSinif = '';
  const dersler = [...new Set(kz.filter(k => !filtre.esrSinif || String(k.seviye || '') === filtre.esrSinif).map(k => k.ders))].sort(cmpTr);
  if (filtre.esrDers && !dersler.includes(filtre.esrDers)) filtre.esrDers = '';
  if (!ESR_SIRALAR.some(([v]) => v === filtre.esrSira)) filtre.esrSira = 'ders';
  $('#esrSinif').innerHTML = opt('', 'Bütün sınıflar') + siniflar.map(v => opt(v, seviyeAdi(v), v === filtre.esrSinif)).join('');
  $('#esrDers').innerHTML = opt('', 'Bütün dersler') + dersler.map(d => opt(d, d, d === filtre.esrDers)).join('');
  $('#esrSira').innerHTML = ESR_SIRALAR.map(([v, ad]) => opt(v, ad, v === filtre.esrSira)).join('');
  $('#esrEslesen').checked = filtre.esrEslesen; $('#esrEslesmeyen').checked = filtre.esrEslesmeyen;
  if ($('#esrAyri')) $('#esrAyri').checked = filtre.esrAyri;
  $('#btnEsrYazdir').hidden = ARTIFACT;
  const l = esRaporSatirlari();
  const yok = l.filter(x => !x.t).length;
  $('#esrOzet').innerHTML = !kz.length ? '<span class="muted">Önce Kazanımlar sekmesinden kazanım listesini yükle.</span>'
    : !filtre.esrEslesen && !filtre.esrEslesmeyen ? '<span class="chip orange">“Eşleşenler” ya da “Eşleşmeyenler” tiklerinden en az birini seç.</span>'
    : `<b>${l.length}</b> kazanım raporda · <span class="chip green">${l.length - yok} eşleşmiş</span> <span class="chip${yok ? ' orange' : ''}">${yok} eşleşmemiş</span> <span class="muted small">(${esc(esrSecimAdi())})</span>`;
  ['#btnEsrExcel', '#btnEsrYazdir'].forEach(id => { $(id).disabled = !l.length; });
  $('#btnEsrExcel').textContent = filtre.esrAyri ? 'Ayrı Excel dosyaları oluştur' : 'Raporu Excel\'e aktar';
  const on = $('#esrOnizleme');
  if (on.open) esrOnizlemeCiz(l); else $('#esrTablo').innerHTML = '';
}
const ESR_ONIZLEME = 300;
function esrOnizlemeCiz(l = esRaporSatirlari()) {
  let grup = null, i = 0;
  const g = l.slice(0, ESR_ONIZLEME);
  $('#esrTablo').innerHTML = !l.length ? '<p class="muted">Bu seçimde kazanım yok.</p>'
    : `<div class="tablewrap"><table class="esr-tablo"><tr><th>#</th><th>Kazanım</th><th>Eşleştiği konu</th></tr>
      ${g.map(x => { const ga = esrGrupAdi(x); const bas = ga !== grup ? `<tr><td colspan="3" class="group-title">${esc(ga)}</td></tr>` : ''; grup = ga; i++;
        return `${bas}<tr><td>${i}</td><td class="small"><b>${esc(kazanimKodu(x.k))}</b> ${esc(esrMetin(x.k))}</td>
          <td class="small">${x.t ? `${esc(x.t.ad)}${x.t.unite && x.t.unite !== x.t.ad ? `<div class="kz-meta">${esc(x.t.unite)} · ${esc(seviyeAdi(x.t.seviye))}</div>` : `<div class="kz-meta">${esc(seviyeAdi(x.t.seviye))}</div>`}` : '<span class="esr-bos" aria-label="Boş: konu yazılacak"></span>'}</td></tr>`; }).join('')}
      </table></div>${l.length > ESR_ONIZLEME ? `<p class="muted small">İlk ${ESR_ONIZLEME} satır gösteriliyor; tamamı Excel'de ve yazdırmada var.</p>` : ''}`;
}
/** Rapor satırlarından (tümü ya da bir ders/sınıf) Excel çalışma kitabı üretir. */
function esrWorkbookYap(l, baslik = esrSecimAdi()) {
  const satirlar = l.map((x, i) => ({
    'No': i + 1, 'Ders': x.k.ders, 'Sınıf': seviyeAdi(x.k.seviye || ''), 'Kazanım kodu': kazanimKodu(x.k), 'Kazanım': esrMetin(x.k),
    'Eşleştiği konu': x.t ? x.t.ad : '', 'Konunun sınıfı': x.t ? seviyeAdi(x.t.seviye) : '', 'Ünite / tema': x.t?.unite || '',
    'Durum': ESR_DURUM[x.durum], 'Not': '',
  }));
  const ws = XLSX.utils.aoa_to_sheet([['Kazanım – konu eşleştirme raporu: ' + baslik],
    ['Doğru konuyu “Eşleştiği konu” sütununa yazın: yanlış eşleşmişse değiştirin, boşsa doldurun. Konu adları “Konu listesi” sayfasındadır. Değiştirmeyeceğiniz satırları olduğu gibi bırakın.'], []]);
  XLSX.utils.sheet_add_json(ws, satirlar, { origin: 'A4' });
  ws['!cols'] = [{ wch: 5 }, { wch: 22 }, { wch: 9 }, { wch: 16 }, { wch: 70 }, { wch: 36 }, { wch: 10 }, { wch: 26 }, { wch: 18 }, { wch: 20 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Eşleştirme raporu');
  // Konu listesi: rapordaki derslerin konuları (öğretmen doğru adı buradan seçer)
  const dersSet = new Set(l.map(x => norm(x.k.ders)));
  const konular = S.konular.filter(t => dersSet.has(norm(t.ders)) && !t.ornek)
    .sort((a, b) => cmpTr(a.ders, b.ders) || esSevOnce(a.seviye, b.seviye, filtre.esrSinif) || (a.sira ?? 0) - (b.sira ?? 0));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(konular.length ? konular.map(t => ({ 'Ders': t.ders, 'Sınıf': seviyeAdi(t.seviye), 'Ünite / tema': t.unite || '', 'Konu': t.ad }))
    : [{ 'Ders': '', 'Sınıf': '', 'Ünite / tema': '', 'Konu': 'Bu dersler için konu listesi yüklenmemiş' }]), 'Konu listesi');
  return wb;
}
async function esRaporExcel() {
  const l = esRaporSatirlari();
  if (!l.length) { toast('Raporda kazanım yok.'); return; }
  if (filtre.esrAyri) return esRaporExcelAyri(l);
  const wb = esrWorkbookYap(l);
  const ad = [filtre.esrSinif ? seviyeAdi(filtre.esrSinif) : '', filtre.esrDers, filtre.esrEslesen && !filtre.esrEslesmeyen ? 'eslesenler' : !filtre.esrEslesen ? 'eslesmeyenler' : ''].filter(Boolean).map(dosyaAdi).join('_');
  excelIndir(wb, `Eslestirme_Raporu${ad ? '_' + ad : ''}.xlsx`);
}
/** Raporu ders+sınıf bazında ayrı Excel dosyalarına böler; destekleniyorsa seçilen klasöre yazar, yoksa tek tek indirir. */
async function esRaporExcelAyri(l) {
  const gruplar = new Map();
  l.forEach(x => { const g = `${x.k.ders}\u0000${x.k.seviye || ''}`; if (!gruplar.has(g)) gruplar.set(g, []); gruplar.get(g).push(x); });
  const durumEk = filtre.esrEslesen && !filtre.esrEslesmeyen ? ' eşleşenler' : !filtre.esrEslesen ? ' eşleşmeyenler' : '';
  const dosyalar = [...gruplar.values()].map(gl => {
    const d = gl[0].k.ders, svAd = seviyeAdi(gl[0].k.seviye || '') || 'Sınıfsız';
    return { ad: pdfAdi(`${d} ${svAd}${durumEk} ${bugun()}`) + '.xlsx', wb: esrWorkbookYap(gl, `${d} · ${svAd}${durumEk}`) };
  });
  if (klasorTaniticiDestek()) {
    let dir = null;
    try { dir = await window.showDirectoryPicker({ mode: 'readwrite' }); }
    catch (e) { if (e && e.name === 'AbortError') return; dir = null; }
    if (dir) {
      let n = 0, hata = 0;
      for (const f of dosyalar) {
        try {
          const veri = XLSX.write(f.wb, { bookType: 'xlsx', type: 'array' });
          const fh = await dir.getFileHandle(f.ad, { create: true });
          const w = await fh.createWritable(); await w.write(new Blob([veri])); await w.close(); n++;
        } catch (e) { hata++; }
      }
      toast(`${n} dosya “${dir.name}” klasörüne kaydedildi${hata ? `, ${hata} dosya yazılamadı` : ''}.`, 5000);
      return;
    }
  }
  // Yedek: klasör seçimi yoksa tek tek indir
  for (const f of dosyalar) { excelIndir(f.wb, f.ad); await new Promise(r => setTimeout(r, 400)); }
  toast(`${dosyalar.length} dosya ayrı ayrı indirildi.`, 5000);
}
function esRaporYazdir() {
  const l = esRaporSatirlari();
  if (!l.length) { toast('Raporda kazanım yok.'); return; }
  const gruplar = [];
  l.forEach(x => { const g = esrGrupAdi(x); if (!gruplar.length || gruplar[gruplar.length - 1].ad !== g) gruplar.push({ ad: g, l: [] }); gruplar[gruplar.length - 1].l.push(x); });
  let i = 0;
  yazdir(`<h2>Kazanım – konu eşleştirme raporu</h2>
    <p><b>Seçim:</b> ${esc(esrSecimAdi())} · <b>Kazanım:</b> ${l.length} · <b>Tarih:</b> ${tarihTr(bugun())}</p>
    <p class="small">Boş kutulara kazanımın konusunu yazın. Yanlış eşleşen varsa “Doğru konu” sütununa doğrusunu yazın.</p>
    ${gruplar.map(g => `<h3>${esc(g.ad)}</h3><table class="esr-yazdir"><tr><th style="width:4%">#</th><th style="width:46%">Kazanım</th><th style="width:25%">Eşleştiği konu</th><th style="width:25%">Doğru konu</th></tr>
      ${g.l.map(x => `<tr><td>${++i}</td><td><b>${esc(kazanimKodu(x.k))}</b> ${esc(esrMetin(x.k))}</td>
        <td>${x.t ? `${esc(x.t.ad)}${x.t.unite && x.t.unite !== x.t.ad ? `<br><small>${esc(x.t.unite)}</small>` : ''}` : '<span class="esr-bos"></span>'}</td><td></td></tr>`).join('')}</table>`).join('')}
    <p style="margin-top:24px">Dolduran öğretmen: ____________________ &nbsp;&nbsp; İmza: ____________</p>`,
    `Kazanım-Konu Eşleştirme Raporu - ${tarihTr(bugun())}`);
}
/** Öğretmenin doldurduğu raporu okur, "Doğru konu" (ya da boş kutuya yazılan konu) ile eşleştirmeyi günceller. */
async function esRaporYukle(file) {
  let sayfalar;
  try { sayfalar = await excelOku(file); } catch (e) { toast('Dosya okunamadı.'); return; }
  const sayfa = sayfalar.find(x => x.satirlar.some(r => r.some(c => norm(c) === 'kazanim'))) || sayfalar[0];
  if (!sayfa) { toast('Dosyada satır yok.'); return; }
  const bi = sayfa.satirlar.findIndex(r => r.some(c => norm(c) === 'kazanim') && r.some(c => norm(c) === 'ders'));
  if (bi < 0) { toast('Bu dosya eşleştirme raporuna benzemiyor: “Ders” ve “Kazanım” sütunları bulunamadı.', 5000); return; }
  const b = sayfa.satirlar[bi].map(norm);
  const sut = (...adlar) => b.findIndex(c => adlar.some(a => c === a || c.startsWith(a)));
  const cDers = sut('ders'), cKz = b.indexOf('kazanim'), cKod = sut('kazanimkodu'), cSinif = b.indexOf('sinif');
  const cEs = sut('eslestigikonu'), cDogru = sut('dogrukonu');
  const adMap = new Map(), kodMap = new Map();
  S.kazanimlar.forEach(k => { if (!adMap.has(kzAdAnahtari(k))) adMap.set(kzAdAnahtari(k), k); const kk = norm(k.ders) + '|' + norm(kazanimKodu(k)); if (!kodMap.has(kk)) kodMap.set(kk, k); });
  let degisen = 0, ayni = 0, bos = 0;
  const bulunamayan = [], kzYok = [];
  for (const r of sayfa.satirlar.slice(bi + 1)) {
    const ders = r[cDers] || '', metin = r[cKz] || '', kod = cKod >= 0 ? r[cKod] || '' : '';
    if (!ders && !metin) continue;
    const k = adMap.get(`${norm(ders)}|${norm(metin) || norm(kod)}`) || (kod && kodMap.get(norm(ders) + '|' + norm(kod)));
    const dogru = (cDogru >= 0 ? r[cDogru] : '').trim(), yazili = (cEs >= 0 ? r[cEs] : '').trim();
    if (!k) { if (dogru || yazili) kzYok.push(kod || metin.slice(0, 60)); continue; }
    const mevcut = kzElle(k) === '-' ? null : kazanimKonusu(k);
    // "Eşleştiği konu" sütunu belirleyicidir (öğretmen burada düzeltir); eski dosyalardaki "Doğru konu" sütunu da okunur
    const hedef = yazili || dogru;
    if (!hedef) { bos++; continue; }
    if (/^(-|yok|baglama|konuyabaglama|bukazanimikonuyabaglama)$/.test(norm(hedef))) { if (kzElle(k) !== '-') { kzElleAyarla(k, '-'); degisen++; } else ayni++; continue; }
    // "Konu adı · 8. Sınıf" biçimi de olur
    const m = /^(.*?)\s*[·|-]\s*(\d{1,2})\s*\.?\s*s[ıi]n[ıi]f\s*$/i.exec(hedef);
    const ad = m ? m[1] : hedef, sv = m ? m[2] : (String(r[cSinif] || '').match(/\d{1,2}/) || [])[0] || String(k.seviye || '');
    const l = S.konular.filter(t => norm(t.ders) === norm(k.ders) && norm(t.ad) === norm(ad));
    const t = l.find(x => String(x.seviye) === String(sv) && !x.ornek) || l.find(x => String(x.seviye) === String(k.seviye) && !x.ornek) || l.find(x => !x.ornek) || l[0];
    if (!t) { bulunamayan.push(`${k.ders}: “${hedef}” (${kazanimKodu(k)})`); continue; }
    if (mevcut && konuAnahtari(mevcut) === konuAnahtari(t)) { ayni++; continue; }
    kzElleAyarla(k, konuAnahtari(t)); degisen++;
  }
  if (degisen) { eslesmeDegisti(); kaydet(); ciz(); }
  dialogAc('📥 Eşleştirme raporu yüklendi', `<p><span class="chip green">${degisen} kazanımın konusu güncellendi</span> <span class="chip">${ayni} zaten doğruydu</span> <span class="chip">${bos} satır boş bırakılmış</span></p>
    ${bulunamayan.length ? `<p><b>${bulunamayan.length} konu adı listede bulunamadı</b> (adı “Konu listesi” sayfasındaki gibi yazılmalı ya da Eşleştirme tablosunda yeni konu olarak eklenmeli):</p><ul class="small">${bulunamayan.slice(0, 60).map(x => `<li>${esc(x)}</li>`).join('')}${bulunamayan.length > 60 ? `<li>… ${bulunamayan.length - 60} tane daha</li>` : ''}</ul>` : ''}
    ${kzYok.length ? `<p><b>${kzYok.length} kazanım programda bulunamadı</b> (kazanım listesi silinmiş ya da değişmiş olabilir): <span class="small">${esc(kzYok.slice(0, 20).join(', '))}${kzYok.length > 20 ? ' …' : ''}</span></p>` : ''}`,
  [{ ad: 'Tamam', primary: true }]);
}
// Konu kutusu etiketleri: "Konu adı · 9. Sınıf" → konu anahtarı
const ES_BAGLAMA = 'Bu kazanımı konuya bağlama', ES_OTO = 'Otomatik (program bulsun)';
let esEtiket = new Map();
const esEtiketBul = t => t ? `${t.ad} · ${seviyeAdi(t.seviye)}` : '';
const ES_SIRALAR = [['kod', 'Sırala: sınıf ve kazanım koduna göre'], ['bekleyen', 'Sırala: eşleşmeyenler önce'], ['konu', 'Sırala: konuya göre (kitap sırası)']];
/** Sınıfları sayıya göre sıralar (5, 6 … 12, sonra Mezun). */
const esSevSayi = v => /^\d+$/.test(String(v ?? '')) ? Number(v) : 99;
const esSevCmp = (a, b) => esSevSayi(a) - esSevSayi(b) || cmpTr(String(a ?? ''), String(b ?? ''));
/** Seçili sınıf önce, sonra öteki sınıflar. */
const esSevOnce = (a, b, once) => (String(b) === String(once || '\u0000')) - (String(a) === String(once || '\u0000')) || esSevCmp(a, b);
function esEtiketKur(ders, once = '') {
  esEtiket = new Map();
  S.konular.filter(t => norm(t.ders) === norm(ders)).sort((a, b) => esSevOnce(a.seviye, b.seviye, once) || (a.sira ?? 0) - (b.sira ?? 0))
    .forEach(t => { const e = esEtiketBul(t); if (!esEtiket.has(e)) esEtiket.set(e, konuAnahtari(t)); });
}
/** Kazanımın konusu seçildi / yazıldı. */
function esKonuSec(inp) {
  const k = kazanimBul(inp.dataset.kzAra);
  if (!k) return;
  const v = inp.value.trim();
  const bitir = () => { eslesmeDegisti(); kaydet(); const y = window.scrollY; cizEslestirme(); window.scrollTo(0, y); };
  if (!v || v === ES_OTO) { kzElleAyarla(k, ''); bitir(); return; }
  if (v === ES_BAGLAMA) { kzElleAyarla(k, '-'); bitir(); return; }
  const anahtar = esEtiket.get(v) || (() => {        // "Konu adı" (sınıfsız) yazıldıysa: önce kazanımın sınıfındaki konu
    const l = S.konular.filter(t => norm(t.ders) === norm(k.ders) && norm(t.ad) === norm(v));
    const t = l.find(x => String(x.seviye) === String(k.seviye)) || l[0];
    return t ? konuAnahtari(t) : '';
  })();
  if (anahtar) { kzElleAyarla(k, anahtar); bitir(); return; }
  // Listede yok: yeni konu olarak ekle
  konuEkleDialog(k.ders, String(k.seviye || ''), v, t => { kzElleAyarla(k, konuAnahtari(t)); bitir(); }, () => { const y = window.scrollY; cizEslestirme(); window.scrollTo(0, y); });
}
/** Yeni konu ekleme penceresi. */
function konuEkleDialog(ders, seviye, ad = '', tamam = null, vazgec = null) {
  const svler = [...new Set([...S.seviyeler])];
  const uniteler = [...new Set(S.konular.filter(t => norm(t.ders) === norm(ders) && t.unite).map(t => t.unite))];
  dialogAc(`${ders} – yeni konu`, `<p class="muted small">Müfredat değişince listede olmayan konuyu buradan ekleyebilirsin.</p><div class="form-grid">
      <label>Konu adı<input id="ykAd" value="${esc(ad)}" maxlength="120"></label>
      <label>Sınıf<select id="ykSeviye">${svler.map(v => opt(v, seviyeAdi(v), String(v) === String(seviye))).join('')}</select></label>
      <label>Ünite / tema (isteğe bağlı)<input id="ykUnite" list="ykUniteListe" maxlength="120"><datalist id="ykUniteListe">${uniteler.map(u => `<option value="${esc(u)}"></option>`).join('')}</datalist></label>
    </div>`, [
    { ad: 'Vazgeç', tikla: () => { if (vazgec) setTimeout(vazgec, 0); } },
    { ad: 'Ekle', primary: true, tikla: () => {
      const a = $('#ykAd').value.trim().replace(/\s+/g, ' '), sv = $('#ykSeviye').value, u = $('#ykUnite').value.trim();
      if (!a) { toast('Konu adını yaz.'); return false; }
      const var_ = S.konular.find(t => norm(t.ders) === norm(ders) && String(t.seviye) === String(sv) && norm(t.ad) === norm(a));
      if (var_) { toast('Bu konu zaten var; seçildi.'); if (tamam) setTimeout(() => tamam(var_), 0); return; }
      const ayni = S.konular.filter(t => norm(t.ders) === norm(ders) && String(t.seviye) === String(sv));
      const t = { id: uid(), ders, seviye: sv, unite: u, ad: a, sira: ayni.reduce((m, x) => Math.max(m, (x.sira ?? 0) + 1), 0), kodlar: [], anahtar: [], elle: true };
      if (ayni[0]?.kaynak) t.kaynak = ayni[0].kaynak;
      S.konular.push(t); eslesmeDegisti(); kaydet();
      toast(`“${a}” konusu eklendi.`);
      if (tamam) setTimeout(() => tamam(t), 0); else setTimeout(() => ciz(), 0);
    } },
  ]);
  setTimeout(() => $('#ykAd')?.focus(), 50);
}
/** Bir dersin (ve sınıfın) konularını görme, ekleme ve silme penceresi. */
function konuDuzenleDialog(ders, seviye = '') {
  const svler = [...new Set(S.konular.filter(t => norm(t.ders) === norm(ders) && !t.ornek).map(t => String(t.seviye)))].sort(cmpTr);
  if (seviye === '' || !svler.includes(String(seviye))) seviye = svler[0] || '';
  const l = S.konular.filter(t => norm(t.ders) === norm(ders) && String(t.seviye) === String(seviye) && !t.ornek).sort((a, b) => (a.sira ?? 0) - (b.sira ?? 0));
  let unite = null;
  dialogAc(`${ders} konuları`, `<div class="filters"><label>Sınıf <select id="kdSeviye">${svler.map(v => opt(v, seviyeAdi(v), v === String(seviye))).join('')}</select></label>
      <label>Öğretim yılı <input id="kdYil" value="${esc(ogretimYili())}" maxlength="20" style="width:130px" title="Tüm konu listeleri için öğretim yılı. Mevzuat değişince seneye buradan güncelleyebilirsin."></label>
      <button type="button" class="btn small primary" id="kdEkle">Konu ekle</button></div>
    <p class="muted small">Müfredat değişirse konu ekleyip silebilir, öğretim yılını güncelleyebilirsin. Silinen konuya elle bağlanan kazanımlar yeniden otomatik eşleşir.</p>
    ${l.length ? `<ul class="konu-duzen">${l.map(t => {
      const u = t.unite && t.unite !== unite ? `<li class="group-title">${esc(t.unite)}</li>` : '';
      unite = t.unite || unite;
      return `${u}<li><span>${esc(t.ad)}${t.kodlar?.length ? ` <span class="muted small">(${esc(t.kodlar.join(', '))})</span>` : ''}${t.elle ? ' <span class="chip">eklendi</span>' : ''}</span>
        <button type="button" class="sk-kapat" data-konu-kaldir="${t.id}" title="Konuyu sil" aria-label="${esc(t.ad)} konusunu sil">×</button></li>`;
    }).join('')}</ul>` : '<p class="muted">Bu sınıfta konu yok.</p>'}`, [
    { ad: 'Kapat', tikla: () => { setTimeout(() => ciz(), 0); } },
    { ad: 'Güncelle', primary: true, tikla: () => { konuYilGuncelle(); setTimeout(() => ciz(), 0); } },
  ]);
  const konuYilGuncelle = () => {
    const y = ($('#kdYil')?.value || '').trim();
    if (!y || y === ogretimYili()) return;
    S.ayarlar = S.ayarlar || {}; S.ayarlar.ogretimYili = y; kaydet();
    toast(`Öğretim yılı “${y}” olarak güncellendi.`);
  };
  $('#kdSeviye').onchange = e => { konuYilGuncelle(); konuDuzenleDialog(ders, e.target.value); };
  $('#kdYil').onchange = konuYilGuncelle;
  $('#kdEkle').onclick = () => konuEkleDialog(ders, seviye, '', () => konuDuzenleDialog(ders, seviye), () => konuDuzenleDialog(ders, seviye));
  $$('#dlgIcerik [data-konu-kaldir]').forEach(b => { b.onclick = () => {
    const t = S.konular.find(x => x.id === b.dataset.konuKaldir);
    if (!t) return;
    onayla(`“${t.ad}” konusu silinecek. Emin misin?`, () => {
      const key = konuAnahtari(t);
      S.konular = S.konular.filter(x => x !== t);
      if (!S.konular.some(x => konuAnahtari(x) === key)) {
        Object.keys(S.kazanimKonu || {}).forEach(id => { if (S.kazanimKonu[id] === key) delete S.kazanimKonu[id]; });
        Object.keys(S.kazanimKonuAd || {}).forEach(a => { if (S.kazanimKonuAd[a] === key) delete S.kazanimKonuAd[a]; });
      }
      eslesmeDegisti(); kaydet(); toast(`“${t.ad}” silindi.`);
      konuDuzenleDialog(ders, seviye);
    });
  }; });
}
/** Eşleştirme kutusunun seçenekleri (kutuya dokununca doldurulur). */
function esSecenekleri(k) {
  const v = kzElle(k) || '';
  const oto = kazanimOtomatikKonu(k);
  const dersKonulari = S.konular.filter(t => norm(t.ders) === norm(k.ders) && !!t.ornek === !!k.ornek).sort((a, b) => esSevOnce(a.seviye, b.seviye, filtre.esSinif || k.seviye) || (a.sira ?? 0) - (b.sira ?? 0));
  const seviyeler = [...new Set(dersKonulari.map(t => t.seviye))];
  return opt('', oto ? `Otomatik: ${oto.ad}` : 'Otomatik: eşleşmedi — konu seç', !v)
    + seviyeler.map(sv => `<optgroup label="${esc(seviyeAdi(sv))}">${dersKonulari.filter(t => t.seviye === sv).map(t => opt(konuAnahtari(t), t.ad, konuAnahtari(t) === v)).join('')}</optgroup>`).join('')
    + opt('-', 'Bu kazanımı konuya bağlama', v === '-');
}

// --- Çizim: Etüt sekmesi ---
function cizEtut() {
  if (!etutUyg) etutUygula();
  cizEtutFiltre();
  cizVerilenEtutler();
  cizEtutListe();
}
/** Etüt seçimleri (taslak). Değişiklikler "Etütleri sırala"ya basılınca uygulanır. */
function cizEtutFiltre() {
  const f = etutTaslak();
  if (!/^son:\d+$/.test(filtre.etSinav || '') && !sinavBul(filtre.etSinav)) filtre.etSinav = 'son:' + analizSinavSayisi();
  const sonuclu = etutSonuclu(f);
  $('#etSinav').innerHTML = `<optgroup label="Son sınavlara göre">${SINAV_SAYILARI.map(([n, ad]) => opt('son:' + n, ad, filtre.etSinav === 'son:' + n)).join('')}</optgroup>`
    + (sonuclu.length ? `<optgroup label="Tek bir sınava göre">${sonuclu.map(s => opt(s.id, `${s.ad} (${tarihTr(s.tarih)})`, s.id === filtre.etSinav)).join('')}</optgroup>` : '');
  const tumDersler = [...new Set(S.sinavlar.flatMap(s => s.sorular.map(soruDers)))].filter(d => d !== 'Ders yok').sort(cmpTr);
  if (!dersSecimGecerli(filtre.etDers, tumDersler)) filtre.etDers = '';
  $('#etDers').innerHTML = dersSecimOpt(tumDersler, filtre.etDers);
  const nSinav = Math.max(1, etutSinavlari(f).length);
  $('#etEnAz').innerHTML = Array.from({ length: nSinav }, (_, i) => opt(String(i + 1), String(i + 1), i + 1 === etutEnAz(nSinav, f))).join('');
  $('#etYanlis').checked = f.yanlis; $('#etBos').checked = f.bos;
  $$('#etGrup [data-et-grup]').forEach(b => { const on = b.dataset.etGrup === f.grup; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
  const enAzYazi = $('#etEnAzYazi'); if (enAzYazi) enAzYazi.textContent = `Aynı ${etutBirim(f)}da en az`;
  const etIsl = islenmeSecimi('etut');
  $$('#etIslenme [data-et-islenme]').forEach(b => { b.classList.toggle('active', b.dataset.etIslenme === etIsl); b.setAttribute('aria-pressed', b.dataset.etIslenme === etIsl); });
  const secili = f.siniflar.map(sinifBul).filter(Boolean).sort(sinifSirala);
  const kalan = S.siniflar.filter(c => !f.siniflar.includes(c.id) && f.tipler.includes(kurumTipi(c.kurum))).sort(sinifSirala);
  $('#etSiniflar').innerHTML = `<span class="muted small">Sınıflar:</span>
    ${secili.length ? secili.map(c => `<span class="chip sinif-chip">${esc(sinifAdi(c, true))}<button type="button" data-et-sinif-cikar="${c.id}" title="Çıkar" aria-label="${esc(sinifAdi(c, true))} sınıfını çıkar">✕</button></span>`).join('') : `<span class="chip green">Bütün sınıflar${f.tipler.length < tumTipler().length ? ` (${f.tipler.map(kurumTipAdi).join(', ')})` : ''}</span>`}
    ${(kalan.length || secili.length) ? `<select id="etSinifEkle" aria-label="Sınıf ekle">${opt('', 'Sınıf ekle…')}${kalan.map(c => opt(c.id, sinifAdi(c, true))).join('')}</select>` : ''}
    ${grupMenuSelect(kalan, 'id="etGrupMenu"')}
    ${secili.length ? '<button type="button" class="btn small" id="etSinifHepsi">Bütün sınıflar</button>' : ''}`;
  const bekliyor = !!etutUyg && JSON.stringify(f) !== JSON.stringify(etutUyg);
  const btn = $('#btnEtutSirala');
  btn.classList.toggle('bekliyor', bekliyor);
  btn.textContent = bekliyor ? 'Etütleri sırala •' : 'Etütleri sırala';
  btn.title = bekliyor ? 'Seçimleri değiştirdin; listeyi yenilemek için bas.' : 'Etüt listesini yeniden hesapla';
  const not = $('#etBekliyor');
  if (not) not.hidden = !bekliyor;
}
/** Etüt kutusundaki bir öğrenci satırı. */
const etutOgrLi = (e, x) => `<li title="${esc(x.elle ? 'Elle eklendi' : `${x.y} yanlış, ${x.b} boş`)}"><a href="#" class="ogr-link" data-ogr-analiz="${x.o.id}">${esc(adSoyad(x.o))}</a>
            <span class="etut-sinif">${esc(sinifAdi(sinifBul(x.o.sinifId), true))}</span>${x.elle ? ' <span class="chip">elle</span>' : ''}
            <button type="button" class="etut-cikar" data-etut-cikar="${esc(e.key)}|${x.o.id}" title="Listeden çıkar" aria-label="${esc(adSoyad(x.o))} listeden çıkar">✕</button></li>`;
function cizEtutListe() {
  const sonuc = etutHesapla();
  etutSonListe = new Map(sonuc.liste.map(e => [e.key, e]));
  const alan = $('#etutAlan');
  if (sonuc.liste.length > 1) siralaYerlestir('etut', alan); else alan.previousElementSibling?.matches?.('.sirala-yer') && alan.previousElementSibling.remove();
  if (!S.sinavlar.some(s => Object.keys(S.sonuclar[s.id] || {}).length)) { alan.innerHTML = '<p class="muted">Henüz sonuç girilmiş sınav yok. Önce sınav sonuçlarını gir.</p>'; return; }
  if (!sonuc.yanlis && !sonuc.bos) { alan.innerHTML = '<p class="muted">“Yanlış yapanlar” ya da “Boş bırakanlar” tiklerinden en az birini seçip “Etütleri sırala”ya bas.</p>'; return; }
  if (!sonuc.islenen && !sonuc.islenmemis) { alan.innerHTML = '<p class="muted">“İşlenen konular” ya da “İşlenmemiş konular” tiklerinden en az birini seçip “Etütleri sırala”ya bas.</p>'; return; }
  const toplamOgr = new Set(sonuc.liste.flatMap(e => e.ogrenciler.map(x => x.o.id))).size;
  const neler = sonuc.yanlis && sonuc.bos ? 'yanlış yaptıysa ya da boş bıraktıysa' : sonuc.yanlis ? 'yanlış yaptıysa' : 'boş bıraktıysa';
  const kisa = S.ayarlar.etutKisa !== false;
  alan.innerHTML = `
    <p class="muted small">${sonuc.sinavlar.length > 1 ? `${sonuc.sinavlar.length} sınava (${sonuc.sinavlar.map(s => esc(s.ad)).join(', ')})` : sonuc.sinavlar.length ? `“${esc(sonuc.sinavlar[0].ad)}” sınavına` : 'Seçili sınava'} göre
      <b>${sonuc.liste.length} ${etutBirim()}da</b> etüt gerekiyor · ${toplamOgr} öğrenci. Bir öğrenci, aynı ${etutBirim()}dan en az <b>${sonuc.enAz}</b> soruyu ${neler} (farklı sınavlarda${etutKz() ? '' : ', farklı kazanımlarda'} olabilir) o ${etutKz() ? 'kazanımın' : 'konunun'} listesine girer. Ayrıntı ve yazdırma için konunun adına tıkla.</p>
    ${sonuc.liste.length ? `<div class="toolbar"><label class="toggle etut-kisa-tik" for="etKisa"><input type="checkbox" id="etKisa" role="switch" ${kisa ? 'checked' : ''}><span class="toggle-bar" aria-hidden="true"></span><span>Listeleri kısalt</span></label>
      <button class="btn" id="btnEtutExcel">Etüt listesini Excel'e aktar</button>${ARTIFACT ? '' : '<button class="btn" id="btnEtutYazdir">Yazdır</button>'}</div>` : `<p><span class="chip green">Etüt gereken ${etutBirim()} yok</span></p>`}
    ${[...new Set(sonuc.liste.map(e => e.t.ders))].map(d => `<div class="group-title">${esc(d)}</div>
        <div class="etut-izgara">${sonuc.liste.filter(e => e.t.ders === d).map(e => `<div class="etut-konu">
          <div class="etut-baslik"><span class="etut-tur">${e.t.kazanim ? 'Kazanım' : etutKz() ? 'Konu · kazanımı yazılmamış' : 'Konu'}</span><button type="button" class="etut-ayrinti-ac" data-etut-ayrinti="${esc(e.key)}" title="Ayrıntılı bak ve yazdır"><b>${esc(e.t.ad)}</b></button><span class="muted small">${etutSevYazi(e.t) ? esc(etutSevYazi(e.t)) + ' · ' : ''}${e.t.unite && e.t.unite !== e.t.ad ? (e.t.kazanim ? 'Konu: ' : '') + esc(e.t.unite) + ' · ' : ''}${e.ogrenciler.length} öğrenci${sonuc.islenen && sonuc.islenmemis ? (etutIslendi(e.t) ? ' <span class="chip green">İşlendi</span>' : ' <span class="chip">İşlenmedi</span>') : ''}</span></div>
          <div class="etut-liste${kisa && e.ogrenciler.length > ETUT_KISA && !etutAcik.has(e.key) ? ' kisa' : ''}" data-etut-liste="${esc(e.key)}">
          <ol class="etut-ogr" data-eksik="${kisa && e.ogrenciler.length > ETUT_KISA && !etutAcik.has(e.key) ? 1 : 0}">${(kisa && !etutAcik.has(e.key) ? e.ogrenciler.slice(0, ETUT_KISA) : e.ogrenciler).map(x => etutOgrLi(e, x)).join('')}</ol>
          ${kisa && e.ogrenciler.length > ETUT_KISA ? `<button type="button" class="etut-ok" data-etut-ok="${esc(e.key)}" aria-expanded="${etutAcik.has(e.key)}">${etutOkYazi(e.key, e.ogrenciler.length)}</button>` : ''}
          </div>
          ${e.cikarilan ? `<p class="muted small">${e.cikarilan} öğrenci listeden çıkarıldı.</p>` : ''}
          <div class="etut-arac">
            <select data-etut-ekle="${esc(e.key)}" data-dolu="0" aria-label="Öğrenci ekle">${opt('', 'Öğrenci ekle…')}</select>
            <button type="button" class="btn small" data-etut-ayrinti="${esc(e.key)}">Ayrıntı / Yazdır</button>
            ${(b => b.v && !b.yeni.length ? '<button type="button" class="btn small" disabled title="Bu etüt bugün verildi">Bugün verildi ✓</button>'
              : `<button type="button" class="btn small primary" data-etut-ver="${esc(e.key)}" ${e.ogrenciler.length ? '' : 'disabled'}>${b.v ? `Etüt ver (+${b.yeni.length} yeni)` : 'Etüt ver'}</button>`)(etutBugunKaydi(e))}
            ${e.duzenli ? `<button type="button" class="btn small" data-etut-sifirla="${esc(e.key)}" title="Elle yapılan değişiklikleri geri al">↺ Otomatik liste</button>` : ''}
          </div>
        </div>`).join('')}</div>`).join('')}
    ${sonuc.eslesmeyen.length ? `<details class="etut-eslesmeyen"><summary><span class="chip orange">${sonuc.eslesmeyen.reduce((a, x) => a + x.n, 0)} yanlış/boş sorunun konusu belli değil</span></summary>
      <p class="muted small">Bu soruların kazanımı ve konusu yazılmamış. Sınavlar sekmesinden soruya kazanım ya da konu yazarsan etüt listesine girer.</p>
      <ul class="small">${sonuc.eslesmeyen.slice(0, 40).map(x => `<li><b>${esc(x.ders)}</b> – ${esc(x.ad)} <span class="muted">(${x.n})</span></li>`).join('')}</ul></details>` : ''}`;
  etutGozcuKur();
}
// Kısaltılmış listeler: her kutuda ilk 5 öğrenci; ok ile uzar. Uzun liste açıkken ok ekranın altına yapışık kalır,
// liste bitince listenin sonunda durur; ok ekranın üstünden kaybolursa liste kendiliğinden kısalır.
const ETUT_KISA = 5;
const etutAcik = new Set();
const etutOkYazi = (key, n) => etutAcik.has(key) ? '▲ Listeyi kısalt' : `▼ ${n - ETUT_KISA} öğrenci daha`;
let etutGozcu = null;
function etutGozcuKur() {
  if (etutGozcu) etutGozcu.disconnect();
  if (!('IntersectionObserver' in window)) return;
  etutGozcu = new IntersectionObserver(girdiler => girdiler.forEach(g => {
    // Liste (ve oku) tamamen ekranın üstünden çıktı: kısalt
    if (!g.isIntersecting && g.boundingClientRect.bottom <= 0 && etutAcik.has(g.target.dataset.etutListe)) etutListeKisalt(g.target, true);
  }));
  $$('#etutAlan [data-etut-liste]').forEach(el => { if (etutAcik.has(el.dataset.etutListe)) etutGozcu.observe(el); });
}
function etutListeAc(el) {
  const key = el.dataset.etutListe;
  etutAcik.add(key);
  const ol = el.querySelector('.etut-ogr'), kutu = etutSonListe.get(key);
  if (ol && ol.dataset.eksik === '1' && kutu) { ol.innerHTML = kutu.ogrenciler.map(x => etutOgrLi(kutu, x)).join(''); ol.dataset.eksik = '0'; }
  el.classList.remove('kisa');
  const ok = el.querySelector('.etut-ok');
  if (ok) { ok.textContent = etutOkYazi(key, el.querySelectorAll('.etut-ogr li').length); ok.setAttribute('aria-expanded', 'true'); }
  if (etutGozcu) etutGozcu.observe(el);
}
/** Listeyi kısaltır. Liste ekranın üstündeyse sayfa kaymasın diye kaydırma yeri korunur. */
function etutListeKisalt(el, otomatik = false) {
  const key = el.dataset.etutListe;
  const izgara = el.closest('.etut-izgara'), h0 = izgara.getBoundingClientRect().height, kutu = el.closest('.etut-konu');
  const yukarida = el.getBoundingClientRect().bottom <= 0;
  etutAcik.delete(key);
  if (etutGozcu) etutGozcu.unobserve(el);
  el.classList.add('kisa');
  const ok = el.querySelector('.etut-ok');
  if (ok) { ok.textContent = etutOkYazi(key, el.querySelectorAll('.etut-ogr li').length); ok.setAttribute('aria-expanded', 'false'); }
  const fark = h0 - izgara.getBoundingClientRect().height;
  if (yukarida && fark > 0) window.scrollBy(0, -fark);
  else if (!otomatik && kutu.getBoundingClientRect().top < 0) kutu.scrollIntoView({ block: 'start', behavior: azHareket() ? 'auto' : 'smooth' });
}
/** Kutuya eklenebilecek öğrenciler: seçili sınıftakiler (sınıf seçilmediyse hepsi), listede olmayanlar. */
function etutEklenebilir(e) {
  const var_ = new Set(e.ogrenciler.map(x => x.o.id));
  const set = new Set(etutF().siniflar);
  const tipler = etutF().tipler || tumTipler();
  return S.ogrenciler.filter(o => !var_.has(o.id) && (set.size ? set.has(o.sinifId) : tipler.includes(kurumTipi(sinifBul(o.sinifId)?.kurum))))
    .sort((a, b) => sinifSirala(sinifBul(a.sinifId), sinifBul(b.sinifId)) || cmpTr(adSoyad(a), adSoyad(b)));
}
function etutDuzenAl(key) {
  S.etutDuzen = S.etutDuzen || {};
  return (S.etutDuzen[key] = S.etutDuzen[key] || { cikar: [], ekle: [] });
}
/** Verilen etütler. */
function cizVerilenEtutler() {
  const alan = $('#verilenEtutler');
  if (!alan) return;
  etutKayitBirlestir();
  const tum = S.etutler || [], l = siraUygula('verilenEtut', verilenListe());
  if (l.length > 1) siralaYerlestir('verilenEtut', alan); else alan.previousElementSibling?.matches?.('.sirala-yer') && alan.previousElementSibling.remove();
  alan.innerHTML = !l.length ? (tum.length ? '<p class="muted">Seçili ayarlarla verilmiş etüt yok.</p>' : '<p class="muted">Henüz etüt verilmedi. Etüt listesindeki bir konu kutusunda “Etüt ver”e bas.</p>')
    : `<div class="toolbar"><button class="btn small" id="btnVerilenExcel">Excel'e aktar</button></div>
      <div class="etut-izgara">${l.map(v => `<div class="etut-konu verilen">
        <div class="etut-baslik"><b>${esc(v.konu)}</b><span class="muted small">${esc(v.ders)} · ${tarihTr(v.tarih)} · ${v.ogrenciler.length} öğrenci</span></div>
        <ol class="etut-ogr">${v.ogrenciler.map(ogrenciBul).filter(Boolean).sort((a, b) => sinifSirala(sinifBul(a.sinifId), sinifBul(b.sinifId)) || cmpTr(adSoyad(a), adSoyad(b))).map(o => `<li>${esc(adSoyad(o))} <span class="etut-sinif">${esc(sinifAdi(sinifBul(o.sinifId), true))}</span></li>`).join('')}</ol>
        <div class="etut-arac">${ARTIFACT ? '' : `<button type="button" class="btn small" data-verilen-yazdir="${v.id}">Yazdır</button>`}<button type="button" class="btn small danger" data-verilen-sil="${v.id}">Sil</button></div>
      </div>`).join('')}</div>`;
}
/** Aynı gün, aynı ders ve konu/kazanım için tek etüt kaydı tutulur. */
const etutKayitAnahtari = v => `${v.tarih}|${norm(v.ders)}|${norm(v.konu)}`;
const etutKonuYazi = t => t.kazanim ? `${t.unite ? t.unite + ' · ' : ''}${t.ad}` : t.ad;
/** Bu kutu bugün verilmiş mi: bugünkü kayıt ve henüz o kayıtta olmayan öğrenciler. */
function etutBugunKaydi(e) {
  const k = etutKayitAnahtari({ tarih: bugun(), ders: e.t.ders, konu: etutKonuYazi(e.t) });
  const v = (S.etutler || []).find(x => etutKayitAnahtari(x) === k);
  return { v, yeni: e.ogrenciler.map(x => x.o.id).filter(id => !v?.ogrenciler.includes(id)) };
}
/** Daha önce aynı gün aynı etüt birden çok kez verildiyse kayıtları tek kayıtta birleştirir. */
function etutKayitBirlestir() {
  const l = S.etutler || [], bir = new Map(); let degisti = false;
  l.forEach(v => {
    const k = etutKayitAnahtari(v), d = bir.get(k);
    if (!d) { bir.set(k, v); return; }
    degisti = true;
    d.ogrenciler = [...new Set([...d.ogrenciler, ...(v.ogrenciler || [])])];
    d.sinavlar = [...new Set([...(d.sinavlar || []), ...(v.sinavlar || [])])];
  });
  if (degisti) { S.etutler = [...bir.values()]; kaydet(); }
}
/** Verilen etütlerden yalnız seçili ayarlarla (sınav, ders, en az yanlış, işlenen konu, sınıf…) bulunan etüt listesinde yer alanlar. */
function verilenListe() {
  const var_ = new Set(etutHesapla().liste.map(e => `${norm(e.t.ders)}|${norm(etutKonuYazi(e.t))}`));
  return (S.etutler || []).filter(v => var_.has(`${norm(v.ders)}|${norm(v.konu)}`));
}
function etutVer(key) {
  const e = etutHesapla().liste.find(x => x.key === key);
  if (!e || !e.ogrenciler.length) return;
  S.etutler = S.etutler || [];
  const { v, yeni } = etutBugunKaydi(e);
  if (v && !yeni.length) { toast(`${e.t.ders} · ${e.t.ad}: bu etüt bugün zaten verildi.`); return; }
  if (v) {   // bugün verilmiş, listeye yeni öğrenci eklenmiş: aynı kayda eklenir
    v.ogrenciler.push(...yeni);
    v.sinavlar = [...new Set([...(v.sinavlar || []), ...etutSinavlari().map(s => s.ad)])];
  } else S.etutler.push({ id: uid(), tarih: bugun(), ders: e.t.ders, konu: etutKonuYazi(e.t), seviye: e.t.seviye || '', ogrenciler: e.ogrenciler.map(x => x.o.id), sinavlar: etutSinavlari().map(s => s.ad) });
  kaydet(); cizVerilenEtutler(); cizEtutListe();
  toast(v ? `${e.t.ders} · ${e.t.ad}: bugünkü etüde ${yeni.length} öğrenci eklendi.` : `${e.t.ders} · ${e.t.ad}: ${e.ogrenciler.length} öğrenciye etüt verildi.`);
}
function verilenYazdir(v) {
  const ogr = v.ogrenciler.map(ogrenciBul).filter(Boolean).sort((a, b) => sinifSirala(sinifBul(a.sinifId), sinifBul(b.sinifId)) || cmpTr(adSoyad(a), adSoyad(b)));
  yazdir(`<h2>Etüt: ${esc(v.ders)} – ${esc(v.konu)}</h2><p><b>Tarih:</b> ${tarihTr(v.tarih)}${v.sinavlar?.length ? ` · <b>Sınav:</b> ${esc(v.sinavlar.join(', '))}` : ''}</p>
    <table><tr><th>#</th><th>Adı Soyadı</th><th>Sınıfı</th></tr>${ogr.map((o, i) => `<tr><td>${i + 1}</td><td>${esc(adSoyad(o))}</td><td>${esc(sinifAdi(sinifBul(o.sinifId), true))}</td></tr>`).join('')}</table>`,
    `Etüt - ${v.ders} ${v.konu} - ${tarihTr(v.tarih)}`);
}
function verilenExcel() {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(verilenListe().flatMap(v => v.ogrenciler.map(ogrenciBul).filter(Boolean).map(o => ({
    'Tarih': tarihTr(v.tarih), 'Ders': v.ders, 'Konu': v.konu, 'Öğrenci No': o.no, 'Adı Soyadı': adSoyad(o), 'Sınıfı': sinifAdi(sinifBul(o.sinifId), true),
  })))), 'Verilen Etütler');
  excelIndir(wb, `Verilen_Etutler_${bugun()}.xlsx`);
}
function konuListesiGoster(ders, seviye, ornek) {
  const l = S.konular.filter(t => t.ders === ders && t.seviye === seviye && !!t.ornek === ornek).sort((a, b) => (a.sira ?? 0) - (b.sira ?? 0));
  let unite = null;
  dialogAc(`${ders} · ${seviyeAdi(seviye)} konuları`, `<ol class="konu-liste">${l.map(t => {
    const u = t.unite && t.unite !== unite ? `</ol><div class="group-title">${esc(t.unite)}</div><ol class="konu-liste" start="${(t.sira ?? 0) + 1}">` : '';
    unite = t.unite || unite;
    return `${u}<li>${esc(t.ad)}${t.kodlar?.length ? ` <span class="muted small">(${esc(t.kodlar.join(', '))})</span>` : ''}</li>`;
  }).join('')}</ol>`, [{ ad: 'Kapat', primary: true }]);
}
/** Kazanımın kısa adı: MEB kodu varsa "kod – metin", yayınevi kodu (uzun) ise yalnızca metin. */
function kzKisaAd(k) {
  const kod = kazanimKodu(k), metin = String(k.metin || '').replace(/^\S*\d\S*\s+/, '').trim();
  return kod && kod.length <= 14 ? `${kod} – ${metin}` : (metin || kod || '');
}
function soruKzAd(q) { const k = q.kazanimId ? kazanimBul(q.kazanimId) : null; return k ? kzKisaAd(k) : (q.konu || ''); }
function etutAyrintiVeri(key) {
  const sonuc = etutHesapla();
  const e = sonuc.liste.find(x => x.key === key);
  if (!e) return null;
  const sayilir = z => z.d === 'Y' ? sonuc.yanlis : sonuc.bos;
  const kz = new Map();
  e.ogrenciler.forEach(x => x.detay.filter(sayilir).forEach(({ q }) => { const ad = soruKzAd(q); if (ad) kz.set(ad, (kz.get(ad) || 0) + 1); }));
  const satirlar = e.ogrenciler.map(x => {
    const g = new Map();
    x.detay.filter(sayilir).forEach(({ s, q, d }) => { if (!g.has(s.id)) g.set(s.id, { s, l: [] }); g.get(s.id).l.push({ q, d }); });
    const sinavlar = [...g.values()].sort((a, b) => cmpTr(a.s.tarih || '', b.s.tarih || '')).map(({ s, l }) => ({
      ad: `${s.ad}${s.tarih ? ' (' + tarihTr(s.tarih) + ')' : ''}`,
      sorular: l.sort((a, b) => cmpTr(a.q.no, b.q.no)).map(({ q, d }) => ({ no: q.no, d, kz: kz.size > 1 ? soruKzAd(q) : '' })),   // tek kazanımsa her soruda tekrar yazılmaz
    }));
    return { x, sinavlar };
  });
  return { e, sinavlar: sonuc.sinavlar, enAz: sonuc.enAz, kazanimlar: [...kz.entries()].sort((a, b) => b[1] - a[1]), satirlar };
}
function etutAyrintiHtml(v, yazdirma = false) {
  const { e } = v;
  const bilgi = (ad, deger) => `<div><span class="muted small">${ad}</span><b>${esc(deger)}</b></div>`;
  return `<div class="etut-ay-ust">${bilgi('Ders', e.t.ders)}${etutSevYazi(e.t) ? bilgi('Sınıf seviyesi', etutSevYazi(e.t)) : ''}${e.t.unite && e.t.unite !== e.t.ad ? bilgi(e.t.kazanim ? 'Konu' : 'Ünite / Tema', e.t.unite) : ''}${bilgi(e.t.kazanim ? 'Kazanım' : 'Konu', e.t.ad)}${bilgi('Öğrenci', String(e.ogrenciler.length))}</div>
    <p class="small"><b>Değerlendirilen sınav${v.sinavlar.length > 1 ? 'lar' : ''}:</b> ${v.sinavlar.map(s => esc(s.ad) + (s.tarih ? ` (${tarihTr(s.tarih)})` : '')).join(', ') || '—'} · Listeye giriş: aynı ${e.t.kazanim ? 'kazanımda' : 'konuda'} en az ${v.enAz} yanlış/boş</p>
    ${v.kazanimlar.length && !e.t.kazanim ? `<h3>Bu konuda yanlış yapılan kazanımlar</h3><ul class="etut-ay-kz">${v.kazanimlar.map(([ad, n]) => `<li>${esc(ad)} <span class="muted small">(${n} yanlış/boş)</span></li>`).join('')}</ul>` : ''}
    <h3>Öğrenciler</h3>
    <div class="tablewrap"><table class="etut-ay-tablo"><tr><th>#</th><th>Adı Soyadı</th><th>Sınıfı</th><th>No</th><th class="sag">Yanlış</th><th class="sag">Boş</th><th>Hangi sınavda kaçıncı soru</th>${yazdirma ? '<th>Katıldı</th>' : ''}</tr>
    ${v.satirlar.map(({ x, sinavlar }, i) => `<tr><td>${i + 1}</td><td><b>${esc(adSoyad(x.o))}</b></td><td>${esc(sinifAdi(sinifBul(x.o.sinifId), true))}</td><td>${esc(x.o.no || '')}</td>
      <td class="sag">${x.y}</td><td class="sag">${x.b}</td>
      <td class="small">${x.elle ? '<i>Elle eklendi</i>' : sinavlar.map(g => `<div><b>${esc(g.ad)}:</b> ${g.sorular.map(z => `${esc(z.no)}. soru ${z.d === 'B' ? '(boş)' : '(yanlış)'}${z.kz ? ` <span class="muted">– ${esc(z.kz)}</span>` : ''}`).join('; ')}</div>`).join('')}</td>
      ${yazdirma ? '<td><span class="kutu"></span></td>' : ''}</tr>`).join('')}
    </table></div>`;
}
function etutAyrinti(key) {
  const v = etutAyrintiVeri(key);
  if (!v) { toast(`Bu ${etutBirim()}da etüt listesi yok.`); return; }
  const dlg = $('#dlg');
  dialogAc(`${v.e.t.ders} – ${v.e.t.ad}`, etutAyrintiHtml(v), [
    ...(ARTIFACT ? [] : [{ ad: 'Yazdır', tikla: () => { etutAyrintiYazdir(key); return false; } }]),
    { ad: 'Excel', tikla: () => { etutAyrintiExcel(key); return false; } },
    { ad: 'Kapat', primary: true },
  ]);
  dlg.classList.add('genis');
  dlg.addEventListener('close', () => dlg.classList.remove('genis'), { once: true });
}
function etutAyrintiYazdir(key) {
  const v = etutAyrintiVeri(key);
  if (!v) return;
  yazdir(`<h2>Etüt listesi: ${esc(v.e.t.ders)} – ${esc(v.e.t.ad)}</h2>
    <p class="small">Hazırlanma tarihi: ${esc(tarihTr(bugun()))} &nbsp; · &nbsp; Etüt tarihi: ................ &nbsp; Saati: ............</p>
    ${etutAyrintiHtml(v, true)}`,
    `Etüt Listesi - ${v.e.t.ders} ${v.e.t.ad} - ${tarihTr(bugun())}`);
}
function etutAyrintiExcel(key) {
  const v = etutAyrintiVeri(key);
  if (!v) return;
  const { e } = v;
  renkliExcelIndir([{
    ad: 'Etüt', renk: dersRengi(e.t.ders), baslik: `ETÜT LİSTESİ – ${trUpper(e.t.ders)}: ${e.t.ad}`,
    aciklama: [
      `Ders: ${e.t.ders}${etutSevYazi(e.t) ? ' · Sınıf seviyesi: ' + etutSevYazi(e.t) : ''}${e.t.unite && e.t.unite !== e.t.ad ? (e.t.kazanim ? ' · Konu: ' : ' · Ünite: ') + e.t.unite : ''} · ${e.t.kazanim ? 'Kazanım' : 'Konu'}: ${e.t.ad}`,
      `Değerlendirilen sınavlar: ${v.sinavlar.map(s => s.ad + (s.tarih ? ' (' + tarihTr(s.tarih) + ')' : '')).join(', ')} · Listeye giriş: aynı ${e.t.kazanim ? 'kazanımda' : 'konuda'} en az ${v.enAz} yanlış/boş`,
      ...(v.kazanimlar.length && !e.t.kazanim ? [`Yanlış yapılan kazanımlar: ${v.kazanimlar.map(([ad]) => ad).join(' · ')}`] : []),
    ],
    basliklar: ['#', 'Adı Soyadı', 'Sınıfı', 'No', 'Yanlış', 'Boş', 'Hangi sınavda kaçıncı soru'],
    satirlar: v.satirlar.map(({ x, sinavlar }, i) => [String(i + 1), adSoyad(x.o), sinifAdi(sinifBul(x.o.sinifId), true), x.o.no || '', String(x.y), String(x.b),
      x.elle ? 'Elle eklendi' : sinavlar.map(g => `${g.ad}: ${g.sorular.map(z => `${z.no}. soru ${z.d === 'B' ? '(boş)' : '(yanlış)'}${z.kz ? ' – ' + z.kz : ''}`).join('; ')}`).join(' | ')]),
    genislik: [5, 26, 10, 9, 8, 7, 80],
  }], `Etut_${dosyaAdi(e.t.ders)}_${dosyaAdi(e.t.ad)}.xlsx`);
}
function etutExcel() {
  const { liste, sinavlar } = etutHesapla();
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(liste.map(e => ({
    'Ders': e.t.ders, 'Sınıf': etutSevYazi(e.t), ...(e.t.kazanim ? { 'Konu': e.t.unite || '', 'Kazanım': e.t.ad } : { 'Ünite': e.t.unite || '', 'Konu': e.t.ad }), 'Öğrenci sayısı': e.ogrenciler.length,
    'Öğrenciler': e.ogrenciler.map(x => `${adSoyad(x.o)} (${sinifAdi(sinifBul(x.o.sinifId), true)})`).join(', '),
  }))), 'Etüt Listesi');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(liste.flatMap(e => e.ogrenciler.map(x => ({
    'Ders': e.t.ders, ...(e.t.kazanim ? { 'Konu': e.t.unite || '', 'Kazanım': e.t.ad } : { 'Konu': e.t.ad }), 'Öğrenci No': x.o.no, 'Ad Soyad': adSoyad(x.o), 'Sınıf': sinifAdi(sinifBul(x.o.sinifId), true),
    'Yanlış': x.y, 'Boş': x.b, 'Sorular': x.detay.map(z => `${z.s.ad} #${z.q.no}`).join(', '),
  })))), 'Konu x Öğrenci');
  const sinifAd = etutF().siniflar.map(sinifBul).filter(Boolean).map(c => sinifAdi(c, true)).join(', ');
  const ad = etutF().sinav === 'son:0' ? 'Tum_sinavlar' : sinavlar.length > 1 ? `Son_${sinavlar.length}_sinav` : dosyaAdi(sinavlar[0]?.ad || 'sinav');
  excelIndir(wb, `Etut_Listesi_${ad}${sinifAd ? '_' + dosyaAdi(sinifAd).slice(0, 40) : ''}.xlsx`);
}
function etutYazdir() {
  const { liste, sinavlar } = etutHesapla();
  const sinifAd = etutF().siniflar.map(sinifBul).filter(Boolean).map(c => sinifAdi(c, true)).join(', ');
  yazdir(`<h2>Etüt listesi</h2>
    <p><b>Sınav:</b> ${esc(sinavlar.map(s => s.ad).join(', '))}${sinifAd ? ` · <b>Sınıf:</b> ${esc(sinifAd)}` : ''}</p>
    ${liste.map(e => `<h3>${esc(e.t.ders)} – ${esc(e.t.ad)} <small>(${esc(seviyeAdi(e.t.seviye))}${e.t.unite ? ' · ' + esc(e.t.unite) : ''})</small></h3>
      <table><tr><th>#</th><th>Adı Soyadı</th><th>Sınıfı</th></tr>
      ${e.ogrenciler.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(adSoyad(x.o))}</td><td>${esc(sinifAdi(sinifBul(x.o.sinifId), true))}</td></tr>`).join('')}</table>`).join('')}`,
    `Etüt Listesi${sinifAd ? ' - ' + sinifAd : ''} - ${tarihTr(bugun())}`);
}
function etutOlaylari() {
  $('#konuDosya').addEventListener('change', e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) etutKonuIceAktar(f); });
  const etutTikla = e => {
    const grp = e.target.closest('[data-et-grup]');
    if (grp) { S.ayarlar.etutGrup = grp.dataset.etGrup; kaydet(); if (etutUyg) etutUyg = { ...etutUyg, grup: etutTaslak().grup }; etutTaban = null; const y = window.scrollY; cizEtut(); window.scrollTo(0, y); return; }
    const isl = e.target.closest('[data-et-islenme]');
    if (isl) { const v = isl.dataset.etIslenme; S.ayarlar.etutIslenen = v !== 'islenmemis'; S.ayarlar.etutIslenmemis = v !== 'islenmis'; kaydet(); cizEtutFiltre(); return; }
    const orn = e.target.closest('[data-ornek]');
    if (orn) { ornekExcelIndir(orn.dataset.ornek); return; }
    if (e.target.closest('#btnOrnekKonuMeb')) { ornekExcelIndir('konu', 'meb'); return; }
    if (e.target.closest('#btnOrnekKonuYks')) { ornekExcelIndir('konu', 'yks'); return; }
    if (e.target.closest('#btnMebKonu')) {
      onayla('MEB 2026–2027 konu listesi yüklensin mi? Aynı ders ve sınıfın şu anki listesi bununla değişir; elle yaptığın kazanım–konu seçimleri korunur.', () => {
        const n = mebKonuYukle(false); delete S.mebKonuSilindi; eslesmeDegisti(); kaydet(); ciz(); toast(`${n} konu yüklendi (${MEB_KONU_KAYNAK}).`);
      });
      return;
    }
    if (e.target.closest('#btnYksKonu')) {
      onayla('TYT ve AYT (Sayısal, Sözel, Eşit Ağırlık) konu listeleri yüklensin mi? Her sınav bölümü ayrı bir liste (seviye) olarak eklenir; aynı bölümün şu anki listesi değişir, elle yaptığın kazanım–konu seçimleri korunur.', () => {
        const n = yksKonuYukle(false); delete S.mebKonuSilindi; eslesmeDegisti(); kaydet(); ciz(); toast(`${n} konu yüklendi (TYT + AYT, ${YKS_KONU_KAYNAK}).`, 5000);
      });
      return;
    }
    if (e.target.closest('#btnKonuIkiSistem')) {
      onayla('Konu listeleri yalnız iki sisteme indirilsin mi? Senin yüklediğin diğer bütün konu listeleri silinir; yerine MEB 2026–2027 ve TYT/AYT (Sayısal, Sözel, Eşit Ağırlık) listeleri yüklenir. Kazanımlar, sınavlar ve sonuçlar silinmez; elle yaptığın kazanım–konu seçimleri korunur.', () => {
        S.konular = S.konular.filter(t => t.ornek);
        const nMeb = mebKonuYukle(false), nYks = yksKonuYukle(false);
        delete S.mebKonuSilindi; eslesmeDegisti(); kaydet(); ciz();
        toast(`Konular iki sisteme sıfırlandı: ${nMeb} MEB + ${nYks} TYT/AYT konusu.`, 5000);
      });
      return;
    }
    if (e.target.closest('#btnKonuExcel')) { konuDisaAktar('excel'); return; }
    if (e.target.closest('#btnKonuPdf')) { konuDisaAktar('pdf'); return; }
    const sevTumu = e.target.closest('[data-sev-tumu]');
    if (sevTumu) { $$('#konuSevSec input[type=checkbox]').forEach(c => c.checked = sevTumu.dataset.sevTumu === '1'); return; }
    const sisSec = e.target.closest('#konuSistem [data-konu-sis]');
    if (sisSec) { $$('#konuSistem .sis-sec').forEach(b => b.classList.toggle('aktif', b === sisSec)); konuSevSecDoldur(); return; }
    if (e.target.closest('#btnKonuHepsiSil')) {
      onayla('Bütün konu listeleri silinsin mi? Kazanımlar, sınavlar ve sonuçlar silinmez. Sonra yeni yılın listesini Excel\'den yükleyebilirsin.', () => {
        S.konular = S.konular.filter(t => t.ornek); S.mebKonuSilindi = true; eslesmeDegisti(); kaydet(); ciz(); toast('Konu listeleri silindi.');
      });
      return;
    }
    const ay = e.target.closest('[data-etut-ayrinti]');
    if (ay) { etutAyrinti(ay.dataset.etutAyrinti); return; }
    const gor = e.target.closest('[data-konu-gor]');
    if (gor) { const [d, sv, o] = gor.dataset.konuGor.split('|'); if (o === '1') konuListesiGoster(d, sv, true); else konuDuzenleDialog(d, sv); return; }
    const sil = e.target.closest('[data-konu-sil]');
    if (sil) {
      const [d, sv] = sil.dataset.konuSil.split('|');
      onayla(`${d} · ${seviyeAdi(sv)} konu listesi silinsin mi? Kazanımlar ve sınav sonuçları silinmez.`, () => {
        S.konular = S.konular.filter(t => t.ornek || !(t.ders === d && t.seviye === sv)); eslesmeDegisti(); kaydet(); ciz(); toast('Konu listesi silindi.');
      });
      return;
    }
    const okb = e.target.closest('[data-etut-ok]');
    if (okb) { const el = okb.closest('[data-etut-liste]'); if (el.classList.contains('kisa')) etutListeAc(el); else etutListeKisalt(el); return; }
    const ckr = e.target.closest('[data-etut-cikar]');
    if (ckr) {
      const i = ckr.dataset.etutCikar.lastIndexOf('|'), key = ckr.dataset.etutCikar.slice(0, i), id = ckr.dataset.etutCikar.slice(i + 1);
      const dz = etutDuzenAl(key);
      dz.ekle = dz.ekle.filter(x => x !== id);
      if (!dz.cikar.includes(id)) dz.cikar.push(id);
      kaydet(); const y = window.scrollY; cizEtut(); window.scrollTo(0, y); return;
    }
    const sf = e.target.closest('[data-etut-sifirla]');
    if (sf) { delete S.etutDuzen[sf.dataset.etutSifirla]; kaydet(); const y = window.scrollY; cizEtut(); window.scrollTo(0, y); return; }
    const ver = e.target.closest('[data-etut-ver]');
    if (ver) { etutVer(ver.dataset.etutVer); return; }
    const vy = e.target.closest('[data-verilen-yazdir]');
    if (vy) { verilenYazdir(S.etutler.find(v => v.id === vy.dataset.verilenYazdir)); return; }
    const vs = e.target.closest('[data-verilen-sil]');
    if (vs) { onayla('Bu etüt kaydı silinsin mi?', () => { S.etutler = S.etutler.filter(v => v.id !== vs.dataset.verilenSil); kaydet(); cizVerilenEtutler(); }); return; }
    if (e.target.id === 'btnVerilenExcel') { verilenExcel(); return; }
    const scik = e.target.closest('[data-et-sinif-cikar]');
    if (scik) { S.ayarlar.etutSiniflar = (S.ayarlar.etutSiniflar || []).filter(x => x !== scik.dataset.etSinifCikar); kaydet(); cizEtutFiltre(); return; }
    if (e.target.id === 'etSinifHepsi') { S.ayarlar.etutSiniflar = []; kaydet(); cizEtutFiltre(); return; }
    if (e.target.closest('#btnEtutSirala')) { etutUygula(); cizEtut(); toast('Etütler sıralandı.'); return; }
    if (e.target.id === 'btnEtutExcel') etutExcel();
    else if (e.target.id === 'btnEtutYazdir') etutYazdir();
  };
  $('#tab-etut').addEventListener('click', etutTikla);
  $('#tab-eslestirme').addEventListener('click', etutTikla);
  // Uzun açılır listeler, dokunulunca doldurulur (sayfa hızlı açılsın)
  const doldur = e => {
    const el = e.target;
    if (!el.matches || el.dataset.dolu !== '0') return;
    if (el.matches('[data-etut-ekle]')) {
      const kutu = etutSonListe.get(el.dataset.etutEkle);
      if (kutu) el.innerHTML = opt('', 'Öğrenci ekle…') + etutEklenebilir(kutu).map(o => opt(o.id, `${adSoyad(o)} · ${sinifAdi(sinifBul(o.sinifId), true)}`)).join('');
      el.dataset.dolu = '1';
    } else if (el.matches('[data-kz-konu]')) {
      const k = kazanimBul(el.dataset.kzKonu);
      if (k) el.innerHTML = esSecenekleri(k);
      el.dataset.dolu = '1';
    }
  };
  ['focusin', 'pointerdown', 'mousedown'].forEach(t => { $('#tab-etut').addEventListener(t, doldur); $('#tab-eslestirme').addEventListener(t, doldur); });
  $('#tab-etut').addEventListener('change', e => {
    if (e.target.id === 'etSinifEkle') { if (e.target.value) { S.ayarlar.etutSiniflar = [...new Set([...(S.ayarlar.etutSiniflar || []), e.target.value])]; kaydet(); } cizEtutFiltre(); return; }
    if (e.target.id === 'etGrupMenu') { const v = e.target.value; e.target.value = ''; grupMenuUygula(v, { seciliIds: S.ayarlar.etutSiniflar || [], yenile: cizEtutFiltre, ekleFn: ids => { const izin = new Set(etutTaslak().tipler); const ek = ids.filter(id => izin.has(kurumTipi(sinifBul(id)?.kurum))); S.ayarlar.etutSiniflar = [...new Set([...(S.ayarlar.etutSiniflar || []), ...ek])]; kaydet(); } }); return; }
    if (e.target.id === 'etYanlis' || e.target.id === 'etBos') { S.ayarlar[e.target.id === 'etYanlis' ? 'etutYanlis' : 'etutBos'] = e.target.checked; kaydet(); cizEtutFiltre(); return; }
    if (e.target.id === 'etKisa') { S.ayarlar.etutKisa = e.target.checked; etutAcik.clear(); kaydet(); const y = window.scrollY; cizEtut(); window.scrollTo(0, y); return; }
    const ek = e.target.closest('[data-etut-ekle]');
    if (!ek || !ek.value) return;
    const key = ek.dataset.etutEkle, id = ek.value;
    const dz = etutDuzenAl(key);
    dz.cikar = dz.cikar.filter(x => x !== id);
    if (!dz.ekle.includes(id)) dz.ekle.push(id);
    // Konu bilgisi saklanır: listede başka öğrenci kalmasa da kutu görünür
    const kutu = etutHesapla().liste.find(x => x.key === key);
    if (kutu) dz.t = { ders: kutu.t.ders, seviye: kutu.t.seviye || '', unite: kutu.t.unite || '', ad: kutu.t.ad, sira: kutu.t.sira ?? 0 };
    kaydet(); const y = window.scrollY; cizEtut(); window.scrollTo(0, y);
  });
  $('#esDers').onchange = e => { filtre.etEsDers = e.target.value; cizEslestirme(); };
  $('#esSinif').onchange = e => { filtre.esSinif = e.target.value; cizEslestirme(); };
  $('#esSira').onchange = e => { filtre.esSira = e.target.value; cizEslestirme(); };
  // İşlenen konular paneli (seç → üstten işlendi/sil/ekle)
  $('#inDers').onchange = e => { filtre.inDers = e.target.value; filtre.inSinif = ''; inSecili.clear(); cizIslenen(); };
  $('#inSinif').onchange = e => { filtre.inSinif = e.target.value; cizIslenen(); };
  $('#inSistem').addEventListener('click', e => { const b = e.target.closest('[data-in-sis]'); if (!b) return; filtre.inSis = b.dataset.inSis; filtre.inSinif = ''; inSecili.clear(); cizIslenen(); });
  $('#inSistemBilgi').addEventListener('click', e => { const b = e.target.closest('[data-tur-sistem] [data-sistem]'); if (b) kurumSistemiAyarla(b.closest('[data-tur-sistem]').dataset.turSistem, b.dataset.sistem); });
  const inSec = id => { if (inSecili.has(id)) inSecili.delete(id); else inSecili.add(id); cizIslenen(); };
  $('#islenenListe').addEventListener('click', e => {
    const sil = e.target.closest('[data-in-sil]'); if (sil) { inKonuSil(sil.dataset.inSil); return; }
    const b = e.target.closest('[data-in-konu]'); if (b) inSec(b.dataset.inKonu);
  });
  $('#islenenListe').addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const b = e.target.closest('[data-in-konu]'); if (!b) return;
    e.preventDefault(); inSec(b.dataset.inKonu);
  });
  $('#inAraclar').addEventListener('click', e => {
    const isl = e.target.closest('[data-in-islendi]');
    if (isl) {
      const deger = isl.dataset.inIslendi === '1';
      const kl = inListe().filter(t => inSecili.has(t.id));
      if (!kl.length) { toast('Önce konu seç (kutuya dokun).'); return; }
      const set = new Set(S.islenen || []);
      kl.forEach(t => { const a = konuAnahtari(t); if (deger) set.add(a); else set.delete(a); });
      S.islenen = [...set]; kaydet();
      toast(`${kl.length} konu “${deger ? 'işlendi' : 'işlenmedi'}” olarak işaretlendi.`); cizIslenen(); return;
    }
    if (e.target.closest('[data-in-sil-secili]')) {
      const kl = inListe().filter(t => inSecili.has(t.id));
      if (!kl.length) { toast('Önce silinecek konuları seç.'); return; }
      onayla(`${kl.length} konu silinecek. Emin misin?`, () => {
        kl.forEach(inKonuSilSessiz); inSecili.clear(); eslesmeDegisti(); kaydet();
        toast(`${kl.length} konu silindi.`); cizIslenen();
      }); return;
    }
    const sec = e.target.closest('[data-in-sec]');
    if (sec) { if (sec.dataset.inSec === '1') inListe().forEach(t => inSecili.add(t.id)); else inSecili.clear(); cizIslenen(); return; }
    if (e.target.closest('[data-in-ekle]')) { inKonuEkle(); return; }
    if (e.target.closest('[data-in-yil]')) { inYilGuncelle(); return; }
  });
  $('#inAraclar').addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    if (e.target.id === 'inYeniKonu') { e.preventDefault(); inKonuEkle(); }
    else if (e.target.id === 'inYil') { e.preventDefault(); inYilGuncelle(); }
  });
  // Eşleştirme raporu
  $('#esrEslesen').onchange = e => { filtre.esrEslesen = e.target.checked; cizEsRapor(); };
  $('#esrEslesmeyen').onchange = e => { filtre.esrEslesmeyen = e.target.checked; cizEsRapor(); };
  $('#esrSinif').onchange = e => { filtre.esrSinif = e.target.value; cizEsRapor(); };
  $('#esrDers').onchange = e => { filtre.esrDers = e.target.value; cizEsRapor(); };
  $('#esrSira').onchange = e => { filtre.esrSira = e.target.value; cizEsRapor(); };
  $('#esrAyri').onchange = e => { filtre.esrAyri = e.target.checked; cizEsRapor(); };
  $('#esrOnizleme').addEventListener('toggle', () => { if ($('#esrOnizleme').open) esrOnizlemeCiz(); });
  $('#btnEsrExcel').onclick = () => esRaporExcel();
  $('#btnEsrYazdir').onclick = () => esRaporYazdir();
  $('#esrDosya').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) esRaporYukle(f); });
  $('#esTablo').addEventListener('change', e => { if (e.target.matches('[data-kz-ara]')) esKonuSec(e.target); });
  $('#esTablo').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-kz-ara]')) { e.preventDefault(); e.target.blur(); } });
  $('#esTablo').addEventListener('focusin', e => { if (e.target.matches('[data-kz-ara]')) e.target.select(); });
  $('#btnKonuDuzenle').onclick = () => konuDuzenleDialog(filtre.etEsDers, filtre.esSinif);
  $('#esTablo').addEventListener('change', e => {
    const id = e.target.dataset.kzKonu;
    if (!id) return;
    const kz = kazanimBul(id);
    if (kz) kzElleAyarla(kz, e.target.value);
    eslesmeDegisti(); kaydet();
    const y = window.scrollY; cizEslestirme(); window.scrollTo(0, y);
  });
  $('#etSinav').onchange = e => {
    filtre.etSinav = e.target.value;
    const m = /^son:(\d+)$/.exec(filtre.etSinav);
    if (m) { S.ayarlar.analizSinavSayisi = +m[1]; kaydet(); }   // öğrenci ve sınıf analiziyle aynı seçim
    cizEtutFiltre();
  };
  $('#etDers').onchange = e => { filtre.etDers = e.target.value; cizEtutFiltre(); };
  $('#etEnAz').onchange = e => { S.ayarlar.etutEnAz = Math.max(1, parseInt(e.target.value, 10) || 1); kaydet(); cizEtutFiltre(); };
  // Sınav türü tikleri (her sekmede aynı seçim)
  document.addEventListener('change', e => {
    const t = e.target.closest?.('[data-sinav-tur]');
    if (!t) return;
    const sec = new Set(seciliTurler());
    if (t.checked) sec.add(t.dataset.sinavTur); else sec.delete(t.dataset.sinavTur);
    S.ayarlar.sinavTurleri = SINAV_TURLERI.filter(x => sec.has(x));
    Object.assign(analizSecim, { sinavlar: null, kazanimlar: null, konular: null });
    kaydet();
    if (aktifSekme === 'etut') { $$('[data-tur-yer]').forEach(el => { el.innerHTML = sinavTurTikleri(); }); cizEtutFiltre(); }
    else ciz();
  });
  // Okul / Kurs tikleri
  document.addEventListener('change', e => {
    const t = e.target.closest?.('[data-kurum-tip]');
    if (!t) return;
    const kapali = new Set(Array.isArray(S.ayarlar.kurumTipKapali) ? S.ayarlar.kurumTipKapali : []);
    if (t.checked) kapali.delete(t.dataset.kurumTip); else kapali.add(t.dataset.kurumTip);
    S.ayarlar.kurumTipKapali = [...kapali];
    kaydet();
    if (aktifSekme === 'etut') { $$('[data-tip-yer]').forEach(el => { el.innerHTML = kurumTipTikleri(); }); cizEtutFiltre(); }
    else ciz();
  });
}
