/* Kritik Kazanım Takip · Sekmeler; Excel / PDF okuma ve bütün içe aktarmalar
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// Sekmeler
// ---------------------------------------------------------------------------
let aktifSekme = 'panel';
function sekmeAc(ad) {
  if (aktifModul !== 'rehberlik') modulAc('rehberlik', false);
  aktifSekme = ad;
  if (ad === 'etut') etutUygula();     // sekmeye girince etüt listesi bir kez hesaplanır
  $$('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === ad));
  $$('.tab').forEach(t => t.classList.toggle('active', t.id === 'tab-' + ad));
  ciz();
  yerKaydet();
}
function ciz() {
  temaUygula();
  $$('[data-tur-yer]').forEach(el => { el.innerHTML = sinavTurTikleri(); });
  $$('[data-tip-yer]').forEach(el => { el.innerHTML = kurumTipTikleri(); });
  if (S.kazanimlar.length) bekleyenKazanimlariBagla();
  if (aktifModul === 'analiz') { cizAnalizModul(); return; }
  if (aktifModul === 'ayar') { cizAyar(); return; }
  if (aktifModul === 'personel') { cizPersonel(); return; }
  if (aktifModul === 'crm') { cizCrm(); return; }
  if (aktifModul === 'yonetim') { cizMss(); return; }
  ({
    panel: cizPanel, ogrenci: cizOgrenci, kazanim: cizKazanim, sinav: cizSinav,
    sonuc: cizSonuc, analiz: cizAnaliz, sinifanaliz: cizSinifAnaliz, eslestirme: cizEslestirme, etut: cizEtut, ayar: cizAyar,
  })[aktifSekme]();
}

// ---------------------------------------------------------------------------
// Excel okuma ve sütun eşleştirme
// ---------------------------------------------------------------------------
const ALANLAR_OGRENCI = {
  no: { ad: 'Öğrenci / okul no', alias: ['ogrencino', 'okulno', 'no', 'numara', 'ogrnumara', 'ogrno', 'ogrencinumarasi', 'okulnumarasi', 'numarasi', 'ogrencinumara'] },
  adsoyad: { ad: 'Ad Soyad (tek sütun)', alias: ['adsoyad', 'adisoyadi', 'adsoyadi', 'ogrenciadisoyadi', 'ogrenciadsoyad', 'ogrenci', 'ogrenciadi', 'isimsoyisim', 'adivesoyadi'] },
  ad: { ad: 'Ad', alias: ['ad', 'adi', 'isim', 'ogrenciad'] },
  soyad: { ad: 'Soyad', alias: ['soyad', 'soyadi', 'soyisim', 'ogrencisoyad', 'ogrencisoyadi'] },
  sinif: { ad: 'Sınıf / Şube (ör. 10-A)', alias: ['sinifsube', 'sinif', 'sinifi', 'sinifsubesi', 'sinifvesube', 'subeadi', 'grup', 'ogrencisube', 'ogrencisubesi', 'ogrencisinifi', 'ogrencisinif'] },
  seviye: { ad: 'Sınıf seviyesi', alias: ['seviye', 'sinifseviyesi', 'duzey'] },
  sube: { ad: 'Şube', alias: ['sube', 'subesi'] },
  kurum: { ad: 'Kurum türü', alias: ['kurum', 'kurumturu', 'okulturu', 'tur'] },
};
const ALANLAR_KAZANIM = {
  kod: { ad: 'Kazanım kodu', alias: ['kod', 'kazanimkodu', 'kazanimkod', 'kodu', 'ciktikodu', 'ogrenmeciktisikodu'] },
  metin: { ad: 'Kazanım metni', alias: ['kazanim', 'kazanimadi', 'kazanimmetni', 'kazanimlar', 'kazanimaciklamasi', 'aciklama', 'ogrenmeciktisi', 'ogrenmeciktilari', 'cikti'] },
  ders: { ad: 'Ders', alias: ['ders', 'dersadi', 'brans', 'dersler'] },
  seviye: { ad: 'Sınıf seviyesi', alias: ['sinif', 'seviye', 'sinifseviyesi', 'sinifi', 'duzey'] },
  unite: { ad: 'Ünite / Tema', alias: ['unite', 'uniteadi', 'tema', 'temaadi', 'ogrenmealani', 'alan'] },
  konu: { ad: 'Konu', alias: ['konu', 'konuadi', 'altogrenmealani', 'altkonu'] },
};
const ALANLAR_ANAHTAR = {
  no: { ad: 'Soru no', alias: ['soruno', 'soru', 'no', 'sira', 'sorunumarasi'] },
  ders: { ad: 'Ders', alias: ['ders', 'dersadi', 'brans', 'test'] },
  konu: { ad: 'Konu', alias: ['konu', 'konuadi', 'altkonu', 'unite', 'uniteadi'] },
  kazanim: { ad: 'Kazanım (kod veya metin)', alias: ['kazanimkodu', 'kazanim', 'kod', 'kazanimadi', 'kazanimmetni', 'ogrenmeciktisi'] },
  cevap: { ad: 'Doğru cevap', alias: ['cevap', 'dogrucevap', 'cevapanahtari', 'anahtar', 'dogru'] },
};

// ---------------------------------------------------------------------------
// K12 "Kazanım Listesi" (sınav soru listesi) biçimi:
//   Başlık: "Kazanım Listesi - <SINAV ADI>"; sütunlar: Sıra | Derinlik | Kazanım Kodu | Sınıf Seviyeleri | Kazanım
//   Kazanım kodu "<SINAV ADI>.<soru no>" biçimindedir ve ders sütunu yoktur.
// Ders, YKS'nin standart soru sırasından bulunur; bulunamazsa kazanımın kelimelerinden tahmin edilir.
// ---------------------------------------------------------------------------
const DIN = 'Din Kültürü ve Ahlak Bilgisi';
const YKS_DUZEN = {
  TYT125: [[1, 40, 'Türkçe'], [41, 45, 'Tarih'], [46, 50, 'Coğrafya'], [51, 55, 'Felsefe'], [56, 60, DIN], [61, 65, 'Felsefe'],
    [66, 105, 'Matematik'], [106, 112, 'Fizik'], [113, 119, 'Kimya'], [120, 125, 'Biyoloji']],
  TYT120: [[1, 40, 'Türkçe'], [41, 45, 'Tarih'], [46, 50, 'Coğrafya'], [51, 55, 'Felsefe'], [56, 60, DIN],
    [61, 100, 'Matematik'], [101, 107, 'Fizik'], [108, 114, 'Kimya'], [115, 120, 'Biyoloji']],
  AYT166: [[1, 24, 'Türk Dili ve Edebiyatı'], [25, 34, 'Tarih'], [35, 40, 'Coğrafya'], [41, 51, 'Tarih'], [52, 62, 'Coğrafya'],
    [63, 74, 'Felsefe Grubu'], [75, 80, DIN], [81, 86, 'Felsefe Grubu'], [87, 126, 'Matematik'], [127, 140, 'Fizik'], [141, 153, 'Kimya'], [154, 166, 'Biyoloji']],
  AYT160: [[1, 24, 'Türk Dili ve Edebiyatı'], [25, 34, 'Tarih'], [35, 40, 'Coğrafya'], [41, 51, 'Tarih'], [52, 62, 'Coğrafya'],
    [63, 74, 'Felsefe Grubu'], [75, 80, DIN], [81, 120, 'Matematik'], [121, 134, 'Fizik'], [135, 147, 'Kimya'], [148, 160, 'Biyoloji']],
};
const duzenDers = (duzen, n) => (YKS_DUZEN[duzen].find(([a, b]) => n >= a && n <= b) || [])[2] || '';
// Ders sırası bilinmiyorsa kelimelerden tahmin (yalnızca yedek yol)
const DERS_KELIMELERI = [
  ['Türk Dili ve Edebiyatı', /edebiyat|şiir|nazım|divan|roman|hikâye|hikaye|tiyatro|edebî|anonim halk|tanzimat|servetifünun|millî edebiyat/],
  ['Türkçe', /sözcük|cümle|paragraf|yazım|noktalama|fiil|ekler|ek çeşit|ses bilgisi|anlatım|deyim|söz öbe|tamlama|sıfat|zamir|zarf|edat|bağlaç|ünlem|metne|diyalo/],
  ['Matematik', /sayı|problem|denklem|eşitsizlik|üçgen|dörtgen|çokgen|çember|daire|fonksiyon|olasılık|permütasyon|kombinasyon|küme|oran|orantı|kesir|polinom|türev|integral|logaritma|üslü|köklü|mutlak değer|bölme|bölünebilme|asal|ebob|ekok|prizma|piramit|koni|silindir|küre|analitik|trigonometri|dizi|limit|mantık|veri|grafik|alan|açı|deltoid|kare|yamuk|paralelkenar|eşkenar/],
  ['Fizik', /kuvvet|hareket|enerji|güç|elektrik|manyetizma|basınç|kaldırma|dalga|ayna|mercek|optik|ısı ve sıcaklık|genleşme|newton|momentum|tork|denge|sarkaç|atış|indüktans|kapasitans|fiziksel|madde ve özellikleri|akışkan|ışık|gölge/],
  ['Kimya', /atom|mol|asit|baz|çözelti|tepkime|element|bileşik|kimya|periyodik|gaz|derişim|hâl değişimi|hal değişimi|karışım|iyon|elektrokimya|pil|organik|hidrokarbon|tampon|ph/],
  ['Biyoloji', /hücre|enzim|kalıtım|canlı|ekosistem|mitoz|mayoz|protein|dna|rna|genetik|sindirim|dolaşım|solunum|boşaltım|bitki|hayvan|fotosentez|komünite|popülasyon|biyolog|madde döngü|vitamin|hormon|sinir sistemi|duyu/],
  ['Tarih', /devlet|osmanlı|selçuklu|inkılap|savaş|cumhuriyet|millî mücadele|kuvayımilliye|medeniyet|beylik|uygarlık|islamiyet öncesi|tarih|atatürk|antlaşma|ihtilal|meşrutiyet/],
  ['Coğrafya', /iklim|nüfus|harita|bölge|yer şekil|dünya'n|dünyanın|afet|tektonik|toprak|bitki örtüsü|göç|yerleşme|ekonomik faaliyet|ulaşım|biyoçeşitlilik|çevre sorun|doğal sistem|coğraf/],
  [DIN, /allah|islam|hz\.|ibadet|ayet|hadis|peygamber|kur'an|kuran|din |dinî|inanç|ahiret|melek|zekât|oruç|namaz/],
  ['Felsefe Grubu', /psikoloji|sosyoloji|kültür|toplum|önerme|mantık|akıl yürütme/],
  ['Felsefe', /felsefe|filozof|düşünce|ahlak|varlık|bilgi kuram|epistemoloji|sanat felsefesi/],
];
function dersKelimedenTahmin(metin) {
  const t = trLower(metin);
  const bulunan = DERS_KELIMELERI.find(([, re]) => re.test(t));
  return bulunan ? bulunan[0] : '';
}
const K12_KOD = /^(.+?)\s*\.\s*(\d{1,3})\s*$/;
// --- Ortaokul (LGS, 5–8. sınıf) denemeleri ---
// 90 soruluk denemelerde iki sıra kullanılıyor:
//   SOZEL_ONCE: Türkçe 20, İnkılap/Sosyal 10, Din 10, İngilizce 10, Matematik 20, Fen 20 (LGS'nin kendi sırası)
//   SAYISAL_ONCE: Türkçe 20, Matematik 20, Fen 20, İnkılap/Sosyal 10, Din 10, İngilizce 10
// Hangisi olduğu kazanımların kelimelerinden anlaşılır; ikisi de tutmazsa her soru kendi kelimelerinden tahmin edilir.
const ORTA_INK = 'T.C. İnkılap Tarihi ve Atatürkçülük', ORTA_SOS = 'Sosyal Bilgiler';
const ORTA_DUZEN = {
  SOZEL_ONCE: [[1, 20, 'Türkçe'], [21, 30, 'SOS'], [31, 40, DIN], [41, 50, 'İngilizce'], [51, 70, 'Matematik'], [71, 90, 'Fen Bilimleri']],
  SAYISAL_ONCE: [[1, 20, 'Türkçe'], [21, 40, 'Matematik'], [41, 60, 'Fen Bilimleri'], [61, 70, 'SOS'], [71, 80, DIN], [81, 90, 'İngilizce']],
};
const ORTA_KELIME = [   // sıra önemli: önce en belirgin olanlar
  ['İngilizce', /students will be able|\b(the|and|about|someone|daily|routines?|invitation|friendship|people|simple|texts?|sports?|talking|describ\w*|express\w*|accept\w*|refus\w*)\b/],
  [DIN, /allah|ayet|hadis|kader|kaza inanc|kaza ve kader|hz\.|peygamber|kur.an|sure(si)?\b|ibadet|namaz|oruç|zek[aâ]t|sadaka|hac\b|umre|ahiret|melek|islam|din\b|dinî|dini/],
  ['SOS', /osmanlı|kuv[aâ].?y?ı.?mill|mustafa kemal|atatürk|savaş|mondros|cemiyet|kongre|inkılap|cumhuriyet|tbmm|misak|lozan|mudanya|sevr|cephe|işgal|millî mücadele|milli mücadele|sosyal hayat|toplum|iletişim|özel gereksinim|fırsat eşitliğ|demokra|vatandaş|kültürel miras|ekonomik faaliyet|harita/],
  ['Fen Bilimleri', /dna|nükleotid|kalıtım|gen\b|genetik|mutasyon|modifikasyon|adaptasyon|çaprazlama|mevsim|iklim|hava olay|rüzgar|basınç|madde|asit|baz\b|periyodik|element|kimyasal|enerji|kuvvet(?!ler)|elektrik|güneş|dünya.n|dolanım|canlı|hücre|fotosentez|uzay|ışık|ses\b|besin|ekosistem|basit makine|sürtünme|yoğunluk|ısı|sıcaklık farkı|gelme açısı|biyoteknoloji|solunum|kas\b|iskelet|sindirim|dolaşım|üreme|mıknatıs/],
  ['Matematik', /sayı|çarpan|kare|kök|üslü|kuvvet(ler)?ini|ebob|ekok|asal|denklem|eşitsizlik|olasılık|üçgen|eğim|cebirsel|özdeşlik|prizma|silindir|koni|piramit|ondalık|rasyonel|kesir|oran|yüzde|doğrusal|veri analiz|tam sayı|çokgen|dönüşüm geometri|öteleme|yansıma|alan\b|hacim|çember/],
  ['Türkçe', /sözcük|kelime|cümle|metin|paragraf|anlam|yazım|noktalama|fiilimsi|fiil|deyim|atasöz|özdeyiş|söz sanat|görsel|grafik|tablo|okudu|ana fikir|ana duygu|anlatım|yazdık|söz varlığı|dil bilgisi|ek\b|ekler|cümlenin öge|fiil çatı|söz öbe/],
];
function ortaKelime(metin) {
  const t = trLower(metin || '');
  return (ORTA_KELIME.find(([, re]) => re.test(t)) || [])[0] || '';
}
/** 5–8. sınıf deneme listesinin derslerini bulur: { duzen, dersler[] } (satır sırasıyla). */
function ortaokulDersleri(kayitlar, nolar, seviye) {
  const sos = seviye === '8' || !seviye ? ORTA_INK : ORTA_SOS;
  const ad = d => d === 'SOS' ? sos : d;
  const tahmin = kayitlar.map(r => ortaKelime(r.metin));
  const enBuyuk = Math.max(0, ...nolar.filter(Boolean));
  let duzen = null;
  if (enBuyuk === 90) {
    const puan = Object.fromEntries(Object.entries(ORTA_DUZEN).map(([k, l]) => [k,
      kayitlar.reduce((a, r, i) => { const n = nolar[i]; if (!n || !tahmin[i]) return a; const d = (l.find(([x, y]) => n >= x && n <= y) || [])[2]; return a + (d === tahmin[i] ? 1 : 0); }, 0)]));
    const bilinen = tahmin.filter(Boolean).length;
    const [en, p] = Object.entries(puan).sort((a, b) => b[1] - a[1])[0];
    if (bilinen && p >= bilinen * 0.6) duzen = en;
  }
  let onceki = '';
  const dersler = kayitlar.map((r, i) => {
    const n = nolar[i];
    let d = duzen && n ? (ORTA_DUZEN[duzen].find(([x, y]) => n >= x && n <= y) || [])[2] : tahmin[i];
    if (!d) d = onceki;   // bir dersin soruları art arda gelir
    onceki = d || onceki;
    return d ? ad(d) : '';
  });
  return { duzen: duzen ? 'LGS_' + duzen : 'ortaokul', dersler };
}
/** Satırlar K12 sınav kazanım listesiyse {ad, duzen, dersler[]} döndürür; değilse null. */
function k12SinavListesi(kayitlar, ekMetin = '') {
  const kodlu = kayitlar.filter(r => (r.kod || '').trim());
  if (kodlu.length < 3) return null;
  const parca = kodlu.map(r => K12_KOD.exec(r.kod.trim()));
  const govdeler = new Map();
  parca.forEach(m => { if (m) govdeler.set(norm(m[1]), (govdeler.get(norm(m[1])) || 0) + 1); });
  const [enGovde, adet] = [...govdeler.entries()].sort((a, b) => b[1] - a[1])[0] || [];
  if (!enGovde || adet < kodlu.length * 0.8) return null;      // kodların çoğu aynı "<sınav adı>.<no>" biçiminde olmalı
  const ad = parca.find(m => m && norm(m[1]) === enGovde)[1].trim();
  const nolar = parca.filter(m => m && norm(m[1]) === enGovde).map(m => +m[2]);
  const enBuyuk = Math.max(...nolar);
  const metin = trUpper(ad + ' ' + ekMetin);
  const tyt = /\bTYT\b/.test(metin), ayt = /\bAYT\b/.test(metin);
  // Ortaokul / LGS: dersler (Fen Bilimleri, İnkılap, İngilizce…) lisedekinden farklı
  // Sınıf: önce sınavın adı ("7.SINIF", "LGS"), yoksa satırlarda en çok yazan seviye
  const sevSay = new Map(); kodlu.forEach(r => { const v = seviyeCoz(r.seviye || ''); if (v) sevSay.set(v, (sevSay.get(v) || 0) + 1); });
  const sev = seviyeCoz((/(?:^|[^\d])([5-9]|1[0-2])\s*\.?\s*S[Iİ]N[Iİ]F/.exec(metin) || [])[1] || '') || (/\bLGS\b/.test(metin) ? '8' : '')
    || ([...sevSay.entries()].sort((x, y) => y[1] - x[1])[0] || [''])[0];
  if (!tyt && !ayt && (/^[5-8]$/.test(sev) || /\bLGS\b/.test(metin))) {
    const nolarHepsi = kayitlar.map(r => { const m = K12_KOD.exec((r.kod || '').trim()); return m && norm(m[1]) === enGovde ? +m[2] : null; });
    const o = ortaokulDersleri(kayitlar, nolarHepsi, /^[5-8]$/.test(sev) ? sev : '8');
    return { ad, duzen: o.duzen, dersler: o.dersler, enBuyuk };
  }
  let duzen = null, kayma = 0;
  if (tyt && ayt && enBuyuk > 125 && enBuyuk <= 291) duzen = 'birlesik';
  else if (ayt || (!tyt && enBuyuk > 125 && enBuyuk <= 166)) duzen = enBuyuk <= 160 ? 'AYT160' : 'AYT166';
  else if (tyt || (enBuyuk >= 100 && enBuyuk <= 125)) duzen = enBuyuk <= 120 ? 'TYT120' : 'TYT125';
  const dersler = kayitlar.map(r => {
    const m = K12_KOD.exec((r.kod || '').trim());
    const n = m && norm(m[1]) === enGovde ? +m[2] : null;
    let d = '';
    if (n && duzen === 'birlesik') d = n <= 125 ? duzenDers('TYT125', n) : duzenDers('AYT166', n - 125);
    else if (n && duzen) d = duzenDers(duzen, n + kayma);
    return d || dersKelimedenTahmin(r.metin || '') || '';
  });
  return { ad, duzen, dersler, enBuyuk };
}
/** K12 listesinde ders sütunu yoksa her satırın dersini doldurur, konuyu kazanımdan alır. Bilgiyi döndürür. */
function k12DersDoldur(kayitlar, ekMetin = '') {
  if (kayitlar.some(r => (r.ders || '').trim())) return null;   // Excel'de ders varsa ona dokunulmaz
  const bilgi = k12SinavListesi(kayitlar, ekMetin);
  if (!bilgi) return null;
  // Sınav adı sınıfı açıkça söylüyorsa ("7.SINIF …", "… LGS") o esas alınır: Excel'deki seviye sütunu bazen yanlış ("05")
  const adSev = (/(?:^|[^\d])([5-9]|1[0-2])\s*\.?\s*S[Iİ]N[Iİ]F/.exec(trUpper(bilgi.ad + ' ' + ekMetin)) || [])[1] || (/\bLGS\b/.test(trUpper(bilgi.ad)) ? '8' : '');
  kayitlar.forEach((r, i) => {
    if (adSev && S.seviyeler.includes(adSev) && seviyeCoz(r.seviye || '') !== adSev) r.seviye = adSev;
    if (bilgi.dersler[i]) r.ders = bilgi.dersler[i];
    if (!r.konu && r.metin) r.konu = r.metin.trim().replace(/\.$/, '');
  });
  return bilgi;
}
/** Daha önce yüklenmiş 5–8. sınıf / LGS K12 listelerinin derslerini (bir kez) yeniden bulur; bağlı soruların dersini de düzeltir. */
function k12OrtaokulDuzelt() {
  const gruplar = new Map();
  S.kazanimlar.forEach(k => { const m = K12_KOD.exec((k.kod || '').trim()); if (!m) return; const g = norm(m[1]) + '|' + (k.ornek ? 1 : 0); if (!gruplar.has(g)) gruplar.set(g, []); gruplar.get(g).push(k); });
  let n = 0;
  const eski = new Map();
  for (const l of gruplar.values()) {
    if (l.length < 3) continue;
    const kayitlar = l.map(k => ({ kod: k.kod, metin: k.metin, seviye: k.seviye }));
    const bilgi = k12SinavListesi(kayitlar);
    if (!bilgi || !/^(LGS_|ortaokul)/.test(bilgi.duzen || '')) continue;
    const adSev = (/(?:^|[^\d])([5-9])\s*\.?\s*S[Iİ]N[Iİ]F/.exec(trUpper(bilgi.ad)) || [])[1] || (/\bLGS\b/.test(trUpper(bilgi.ad)) ? '8' : '');
    l.forEach((k, i) => {
      const d = bilgi.dersler[i];
      if (d && d !== k.ders) { eski.set(k.id, k.ders); k.ders = d; n++; }
      if (adSev && S.seviyeler.includes(adSev) && k.seviye !== adSev) { k.seviye = adSev; n++; }
    });
  }
  if (eski.size) S.sinavlar.forEach(s => s.sorular.forEach(q => { if (q.kazanimId && eski.has(q.kazanimId) && (!q.ders || q.ders === eski.get(q.kazanimId))) q.ders = kazanimBul(q.kazanimId).ders; }));
  return n;
}
/** Adı K12 listesinin sınav adıyla aynı olan sınavların sorularını, aynı numaralı kazanıma bağlar. */
function k12SinavlaraBagla() {
  let n = 0;
  for (const s of S.sinavlar) {
    const bos = s.sorular.filter(q => !q.kazanimId && !q.kazanimKod);
    if (!bos.length) continue;
    const ad = norm(s.ad), bAd = s.birlesik ? norm(s.birlesik.ad) : '', kay = s.birlesik?.kay || 0;   // birleşik listede AYT soruları TYT'den sonra numaralanır
    for (const q of bos) {
      const no = parseInt(q.no, 10);
      const k = S.kazanimlar.find(k => !!k.ornek === !!s.ornek && k.kod && (m => m && ((+m[2] === no && norm(m[1]) === ad) || (bAd && +m[2] === no + kay && norm(m[1]) === bAd)))(K12_KOD.exec(k.kod)));
      if (k) { q.kazanimId = k.id; if (!q.ders) q.ders = k.ders; n++; }
    }
  }
  n += k12SoruDersUyumla();
  if (n) kaydet();
  return n;
}
/** Sınav sorusu, adı sınavla aynı K12 listesindeki kazanıma bağlıysa sorunun dersi kazanımın dersi olur.
 *  (Karnenin ders tablosu LGS'de hep "sözel önce" sırasındadır; ATA, Okyanus gibi yayınlarda sorular "sayısal önce" gelir.
 *  Ders yanlış kalınca Sözel'de Fen konusu, Sayısal'da Din konusu görünüyordu.) Düzeltilen soru sayısını döndürür. */
function k12SoruDersUyumla() {
  let n = 0;
  for (const s of S.sinavlar) {
    const ad = norm(s.ad);
    for (const q of s.sorular) {
      if (!q.kazanimId) continue;
      const k = kazanimBul(q.kazanimId);
      if (!k || !k.ders || norm(q.ders || '') === norm(k.ders)) continue;
      const m = K12_KOD.exec((k.kod || '').trim());
      if (!m || norm(m[1]) !== ad) continue;               // yalnız bu sınavın kendi K12 listesi
      q.ders = k.ders; n++;
    }
  }
  return n;
}

// ---------------------------------------------------------------------------
// PDF okuma (pdf.js). Tablo satırları, başlık satırındaki sütun yerlerine göre hücrelere ayrılır.
// ---------------------------------------------------------------------------
let pdfYukleniyor = null;
/** pdf.js'i arka planda (Web Worker) çalıştırır; çalışmazsa false döner. */
async function pdfIsciKur(lib, kod) {
  try {
    const w = new Worker(URL.createObjectURL(new Blob([kod], { type: 'text/javascript' })));
    const hazir = await new Promise(res => {   // işçi açılınca "ready" mesajı gönderir (bazı ortamlarda engellenir)
      const t = setTimeout(() => res(false), 4000);
      w.addEventListener('error', () => { clearTimeout(t); res(false); }, { once: true });
      w.addEventListener('message', () => { clearTimeout(t); res(true); }, { once: true });
    });
    if (!hazir) { w.terminate(); return false; }
    lib.GlobalWorkerOptions.workerPort = w;
    return true;
  } catch (e) { return false; }
}
function pdfKutuphanesi() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (pdfYukleniyor) return pdfYukleniyor;
  const ekle = (src, kod) => new Promise((res, rej) => {
    const s = document.createElement('script');
    if (kod != null) { s.textContent = kod; document.head.appendChild(s); res(); return; }
    if (PDFJS_SRI[src]) { s.integrity = PDFJS_SRI[src]; s.crossOrigin = 'anonymous'; }   // internetten gelen dosya değiştirilmişse çalıştırılmaz
    s.src = src; s.onload = res; s.onerror = () => rej(new Error('PDF okuyucu yüklenemedi'));
    document.head.appendChild(s);
  });
  pdfYukleniyor = (async () => {
    const gw = document.getElementById('pdfjsWorkerGom'), gl = document.getElementById('pdfjsGom');
    // PDF'ler ayrı bir iş parçacığında (Web Worker) okunur: tarayıcı donmaz. Olmazsa sayfanın içinde okunur.
    let isci = null;
    if (gw && gl) { isci = await gomOku('pdfjsWorkerGom'); await ekle(null, await gomOku('pdfjsGom')); }   // tek dosya sürüm: program içinde
    else {
      const kok = ARTIFACT ? 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/' : 'vendor/';
      try { const u = kok + 'pdf.worker.min.js'; const r = await fetch(u, PDFJS_SRI[u] ? { integrity: PDFJS_SRI[u] } : {}); if (r.ok) isci = await r.text(); } catch (e) { /* dosyadan açılınca fetch olmaz */ }
      if (!isci) await ekle(kok + 'pdf.worker.min.js');
      await ekle(kok + 'pdf.min.js');
    }
    if (!window.pdfjsLib) throw new Error('PDF okuyucu yüklenemedi');
    if (isci && !(await pdfIsciKur(window.pdfjsLib, isci))) await ekle(null, isci);
    return window.pdfjsLib;
  })().catch(e => { pdfYukleniyor = null; throw e; });
  return pdfYukleniyor;
}
/** İnternetten (önizleme sürümü) yüklenen PDF okuyucunun bütünlük özetleri: npm'deki pdfjs-dist 3.11.174 ile aynı dosyalar. */
const PDFJS_SRI = {
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js': 'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e',
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js': 'sha384-SnzOobpRMLXZ52iJvZm/C0fYw0OQemTXzTjIsdsfMcrCtCEe9qgzxTd3RSklO5x2',
};
const ANAHTAR_SUTUN = new Set(['sira', 'sirano', 'no', 'ogrencino', 'okulno', 'numara', 'soruno', 'soru', 'ogrnumara']);
const KOD_SUTUN = new Set(['kazanimkodu', 'kod', 'kazanimkod']);
const pdfOku = file => pdfIle(file, pdfBelgeOku);
async function pdfBelgeOku(doc) {
  const sayfalar = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const tc = await (await doc.getPage(i)).getTextContent();
    const ogeler = tc.items.filter(it => it.str && it.str.trim())
      .map(it => ({ x: it.transform[4], y: it.transform[5], son: it.transform[4] + it.width, h: Math.abs(it.transform[3]) || 8, s: it.str }));
    // Aynı yükseklikteki parçalar bir satırdır
    ogeler.sort((a, b) => b.y - a.y || a.x - b.x);
    const satirlar = [];
    for (const o of ogeler) {
      const s = satirlar.find(s => Math.abs(s.y - o.y) <= Math.max(2, o.h * 0.45));
      if (s) s.l.push(o); else satirlar.push({ y: o.y, l: [o] });
    }
    satirlar.sort((a, b) => b.y - a.y);
    sayfalar.push(satirlar.map(s => s.l.sort((a, b) => a.x - b.x)));
  }
  return [{ sayfa: 'PDF', satirlar: pdfTablo(sayfalar) }];
}
/** Parçaları birleştirir: aralarında boşluk varsa boşlukla, yoksa bitişik. */
function parcaBirlestir(l) {
  let m = '', son = null;
  for (const o of l) { m += son && o.x - son.son > o.h * 0.12 && !m.endsWith(' ') && !o.s.startsWith(' ') ? ' ' + o.s : o.s; son = o; }
  return m.replace(/\s+/g, ' ').trim();
}
/** Satırdaki parçaları kelime gruplarına (hücre adaylarına) ayırır: büyük boşluk yeni hücre demektir. */
function kelimeGruplari(sat) {
  const g = [];
  for (const o of sat) {
    const son = g[g.length - 1];
    if (son && o.x - son.son < o.h * 0.6) { son.l.push(o); son.son = Math.max(son.son, o.son); }
    else g.push({ x: o.x, son: o.son, l: [o] });
  }
  return g.map(x => ({ x: x.x, son: x.son, s: parcaBirlestir(x.l) }));
}
/** PDF satırlarını tabloya çevirir: başlığı bulur (iki satıra bölünmüşse birleştirir), her parçayı
 *  başlıktaki sütun yerine göre hücreye koyar, satıra sığmayıp alta kayan metni bir önceki satıra ekler. */
function pdfTablo(sayfalar) {
  const tumAlias = new Set([ALANLAR_OGRENCI, ALANLAR_KAZANIM, ALANLAR_ANAHTAR].flatMap(a => Object.values(a).flatMap(x => x.alias)));
  const skor = g => g.filter(h => tumAlias.has(norm(h.s))).length;
  let bas = null;                                   // { si, ri, hucreler }
  sayfalar.forEach((sayfa, si) => sayfa.slice(0, 30).forEach((sat, ri) => {
    const g = kelimeGruplari(sat);
    if (g.length >= 2 && skor(g) >= 2 && (!bas || skor(g) > skor(bas.hucreler))) bas = { si, ri, hucreler: g };
  }));
  if (!bas) return sayfalar.flat().map(sat => kelimeGruplari(sat).map(h => h.s));   // tablo başlığı yok: olduğu gibi
  const baslik = bas.hucreler.map(h => ({ ...h }));
  const sutun = o => Math.min(baslik.length - 1, baslik.filter(b => b.son <= o.x + 1).length);
  // Başlığın alt satıra kayan kısmı ("Sınıf" / "Seviyeleri"): rakam içermeyen ve hemen alttaki satır
  const basSayfa = sayfalar[bas.si];
  let basBitis = bas.ri;
  for (let r = bas.ri + 1; r < Math.min(basSayfa.length, bas.ri + 3); r++) {
    const sat = basSayfa[r];
    if (!sat.length || sat.some(o => /\d/.test(o.s)) || kelimeGruplari(sat).length > baslik.length) break;
    sat.forEach(o => { const h = baslik[sutun(o)]; h.s += ' ' + o.s; h.son = Math.max(h.son, o.son); });
    basBitis = r;
  }
  const basliklar = baslik.map(h => h.s.replace(/\s+/g, ' ').trim());
  const nb = basliklar.map(norm);
  // Satır devamını anlamak için: sıra/numara sütunu, yoksa kod sütunu
  let anahtar = nb.findIndex(h => ANAHTAR_SUTUN.has(h));
  if (anahtar < 0) anahtar = nb.findIndex(h => KOD_SUTUN.has(h));
  const ilkSatirMetni = basSayfa[bas.ri].map(o => norm(o.s)).join('');
  const cikti = [];
  sayfalar.forEach((sayfa, si) => {
    // Sonraki sayfalarda tekrar eden başlık ve üstündeki yazılar atlanır
    const tekrar = si === bas.si ? bas.ri : sayfa.findIndex(sat => sat.map(o => norm(o.s)).join('') === ilkSatirMetni);
    const basla = si === bas.si ? basBitis + 1 : tekrar >= 0 ? tekrar + 1 + (basBitis - bas.ri) : 0;
    if (si === bas.si) { sayfa.slice(0, bas.ri).forEach(sat => cikti.push([parcaBirlestir(sat)])); cikti.push(basliklar); }
    if (si < bas.si) return;
    let onceki = cikti.length > 0 && si > bas.si ? cikti[cikti.length - 1] : null;
    sayfa.slice(basla).forEach(sat => {
      const metin = parcaBirlestir(sat);
      if (/^(sayfa\s*)?\d+\s*(\/|of)\s*\d+$/i.test(metin) || /^sayfa\s*\d+/i.test(metin)) return;   // sayfa numarası
      const satir = new Array(basliklar.length).fill('');
      const gruplar = new Array(basliklar.length).fill(null).map(() => []);
      sat.forEach(o => gruplar[sutun(o)].push(o));
      gruplar.forEach((l, i) => { satir[i] = parcaBirlestir(l); });
      if (onceki && anahtar >= 0 && !satir[anahtar] && onceki !== basliklar) {
        // Satır sonunda tireyle bölünen sözcük ("YARIÇAP-" + "1.01") boşluksuz birleşir
        satir.forEach((v, i) => { if (v) onceki[i] = !onceki[i] ? v : /\p{L}-$/u.test(onceki[i]) ? onceki[i] + v : onceki[i] + ' ' + v; });
        return;
      }
      cikti.push(satir);
      onceki = satir;
    });
  });
  return cikti;
}

/** Excel / CSV / PDF dosyasını [{sayfa, satirlar}] olarak okur. Büyük Excel arka çekirdekte okunur, ekran donmaz. */
async function excelOku(file) {
  if (PDF_UZANTI.test(file.name)) return pdfOku(file);
  const veri = await file.arrayBuffer();
  const arka = file.size >= EXCEL_ARKA_EN_AZ ? await ExcelIscisi.calistir(veri) : null;
  return arka ? arka.sonuc : excelCoz(veri, XLSX);
}
/** Başlık satırını bul (K12 dosyalarında üstte başlık/logo satırları olabilir). */
function baslikSatiriBul(satirlar, alanlar) {
  const tum = new Set(Object.values(alanlar).flatMap(a => a.alias));
  let enIyi = 0, enIyiSkor = -1;
  for (let i = 0; i < Math.min(20, satirlar.length); i++) {
    const skor = satirlar[i].filter(c => tum.has(norm(c))).length;
    if (skor > enIyiSkor) { enIyi = i; enIyiSkor = skor; }
  }
  return enIyi;
}
function otomatikEsle(basliklar, alanlar) {
  const eslesme = {};
  const kullanildi = new Set();
  const nb = basliklar.map(norm);
  // Önce tam eşleşme (alias sırası öncelik)
  for (const [alan, tanim] of Object.entries(alanlar)) {
    for (const a of tanim.alias) {
      const i = nb.findIndex((h, idx) => h === a && !kullanildi.has(idx));
      if (i >= 0) { eslesme[alan] = i; kullanildi.add(i); break; }
    }
  }
  // Sonra "içerir" eşleşmesi
  for (const [alan, tanim] of Object.entries(alanlar)) {
    if (eslesme[alan] !== undefined) continue;
    for (const a of tanim.alias) {
      if (a.length < 4) continue;
      const i = nb.findIndex((h, idx) => h && h.includes(a) && !kullanildi.has(idx));
      if (i >= 0) { eslesme[alan] = i; kullanildi.add(i); break; }
    }
  }
  // Ad Soyad tek sütun bulunduysa ve ayrıca "ad" yanlışlıkla aynı değilse sorun yok.
  return eslesme;
}
/** Dosya yolundan kurum türü tahmini: "Ogrenci/Kurs Lise/11-A.xlsx" gibi. */
function kurumTahmin(metin) {
  const n = norm(metin);
  if (!n) return null;
  if (dkMi(metin)) {   // "DK" / "Deneme Kulübü"
    const tip = dkTip(), l = KURUMLAR.filter(k => k.tip === tip);
    if (l.length) {
      const kademe = n.includes('mezun') ? 'Mezun' : n.includes('ortaokul') ? '5' : n.includes('lise') ? '9' : null;
      return (kademe && l.find(k => k.seviyeler.includes(kademe)) || l[0]).key;
    }
  }
  // 1) Ayarlardaki kurum adlarıyla eşleştir (en uzun ad önce): "Kurs Lise", "Etüt Merkezi"...
  const adlar = KURUMLAR.slice().sort((a, b) => norm(b.ad).length - norm(a.ad).length);
  const tam = adlar.find(k => norm(k.ad) && n.includes(norm(k.ad)));
  if (tam) return tam.key;
  // 2) Serbest yazım: tür (okul/kurs) + kademe (ortaokul/lise/mezun)
  const tip = (n.includes('kurs') || n.includes('dershane') || n.includes('etut')) ? 'kurs' : (n.replace(/ortaokul/g, '').includes('okul') ? 'okul' : null);
  const kademe = n.includes('mezun') ? ['Mezun'] : n.includes('ortaokul') ? ['5', '6', '7', '8'] : n.includes('lise') ? ['9', '10', '11', '12'] : null;
  if (!kademe || (!tip && kademe[0] !== 'Mezun')) return null;
  const aday = KURUMLAR.find(k => (!tip || k.tip === tip) && kademe.some(v => k.seviyeler.includes(v)));
  return aday ? aday.key : null;
}
/** "10-A", "10/A", "10 A", "11. Sınıf / B Şubesi", "Mezun", "8A" ... */
/** "10-A", "10/A", "11. Sınıf / B", "Mezun", "Hazırlık-A"... (seviyeler Ayarlar'daki listeden) */
function sinifCoz(metin) {
  const m0 = String(metin || '').trim();
  if (!m0) return null;
  const n = norm(m0);
  // Adlı seviyeler (Mezun, Hazırlık...): en uzun ad önce
  const adli = (S?.seviyeler || VARSAYILAN_SEVIYELER).filter(v => !/^\d+$/.test(v)).sort((a, b) => norm(b).length - norm(a).length);
  for (const v of adli) {
    if (norm(v) && n.includes(norm(v))) {
      const parca = m0.split(/[\s\-\/_.]+/).filter(Boolean);
      const son = parca[parca.length - 1] || '';
      // Şube: seviye adının kendi kelimesi olmayan son kısa parça (ör. "Hazırlık-A" → A)
      const adKelimeleri = v.split(/\s+/).map(norm);
      const sube = parca.length > 1 && son.length <= 4 && !adKelimeleri.includes(norm(son)) ? trUpper(son) : '';
      return { seviye: v, sube };
    }
  }
  const m = m0.match(/(\d{1,2})\s*\.?\s*(?:s[ıi]n[ıi]f[ıi]?)?\s*[-\/\s_.]*\s*([A-Za-zÇĞİÖŞÜçğıöşü0-9]{0,6})/i);
  if (!m) return null;
  const sev = String(parseInt(m[1], 10));
  if (!(S?.seviyeler || VARSAYILAN_SEVIYELER).includes(sev)) return null;
  let sube = (m[2] || '').replace(/^(?:şube|sube)/i, '');
  if (/^s[ıi]n[ıi]f/i.test(sube)) sube = '';
  return { seviye: sev, sube: trUpper(sube) };
}
function seviyeCoz(v) {
  const n = norm(v);
  if (!n) return '';
  const adli = (S?.seviyeler || VARSAYILAN_SEVIYELER).filter(x => !/^\d+$/.test(x)).find(x => norm(x) && n.includes(norm(x)));
  if (adli) return adli;
  const m = String(v).match(/\d{1,2}/);
  return m ? String(parseInt(m[0], 10)) : '';
}
function dosyaAdiTemiz(ad) {
  // K12 dosya adının sonundaki saat ("…_12_44_25") sınıf sanılmasın
  return ad.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim().replace(/\s+\d{1,2}[\s.:]\d{2}[\s.:]\d{2}(\s*\(\d+\))?$/, '').trim();
}

/** Ortak içe aktarma penceresi. kaynaklar: [{dosya, yol, sayfa, satirlar}] */
function iceAktarPenceresi({ baslik, alanlar, kaynaklar, ekAlanlarHtml, kaynakVarsayilan, uygula, onizleme }) {
  const parcalar = kaynaklar.map((k, i) => {
    const bi = baslikSatiriBul(k.satirlar, alanlar);
    const basliklar = k.satirlar[bi] || [];
    const eslesme = otomatikEsle(basliklar, alanlar);
    return { ...k, i, bi, basliklar, eslesme };
  });
  const html = `
    ${ekAlanlarHtml || ''}
    <p class="muted small">${parcalar.length} sayfa okundu. Sütun eşleştirmelerini kontrol edin; yanlış olanları düzeltin.</p>
    ${parcalar.length > 1 ? hepsiDugmeleri('[data-p-aktif]') : ''}
    ${parcalar.map(p => {
      const veri = p.satirlar.slice(p.bi + 1).filter(r => r.some(c => c));
      const sutunSec = (alan) => `<select data-p="${p.i}" data-alan="${alan}">
          ${opt('', '— yok —')}
          ${p.basliklar.map((h, idx) => opt(idx, h || `Sütun ${idx + 1}`, p.eslesme[alan] === idx)).join('')}
        </select>`;
      return `<div class="import-file">
        <label class="cb"><input type="checkbox" data-p-aktif="${p.i}" checked>
          <b>${esc(p.yol || p.dosya)}</b> <span class="muted">· ${esc(p.sayfa)} · ${veri.length} satır</span></label>
        ${kaynakVarsayilan ? kaynakVarsayilan(p) : ''}
        <div class="map">${Object.entries(alanlar).map(([a, t]) => `<label>${esc(t.ad)}${sutunSec(a)}</label>`).join('')}</div>
        ${onizleme ? `<div class="onizleme" data-onizleme="${p.i}"></div>` : ''}
        <details><summary class="small muted">Önizleme</summary>
          <div class="tablewrap"><table class="preview">
            <tr>${p.basliklar.map(h => `<th>${esc(h)}</th>`).join('')}</tr>
            ${veri.slice(0, 5).map(r => `<tr>${p.basliklar.map((_, ci) => `<td>${esc(r[ci])}</td>`).join('')}</tr>`).join('')}
          </table></div>
        </details>
      </div>`;
    }).join('')}`;
  const oku = p => {
    const es = {};
    $$(`select[data-p="${p.i}"]`).forEach(s => { if (s.value !== '') es[s.dataset.alan] = parseInt(s.value, 10); });
    const veri = p.satirlar.slice(p.bi + 1).filter(r => r.some(c => c));
    const kayitlar = veri.map(r => Object.fromEntries(Object.entries(es).map(([a, ci]) => [a, (r[ci] || '').trim()])));
    const esIsim = Object.fromEntries(Object.entries(es).map(([a, ci]) => [a, p.basliklar[ci] || '']));
    return { ...p, es, esIsim, kayitlar };
  };
  dialogAc(baslik, html, [
    { ad: 'Vazgeç' },
    {
      ad: 'İçe aktar', primary: true, tikla: () => uygula(parcalar.filter(p => $(`[data-p-aktif="${p.i}"]`).checked).map(oku)),
    },
  ]);
  if (onizleme) {
    // Seçimler değiştikçe "ne oluşturulacak" önizlemesini yenile
    const yenile = () => parcalar.forEach(p => {
      const el = $(`[data-onizleme="${p.i}"]`);
      if (el) el.innerHTML = onizleme(oku(p));
    });
    yenile();
    $('#dlgIcerik').oninput = $('#dlgIcerik').onchange = yenile;
  }
}

// ---------------------------------------------------------------------------
// Dosya seçimi ve kayıtlı dosya yolları
// Chrome / Edge'de dosyanın "tanıtıcısı" saklanır; "Güncelle" aynı dosyayı aynı yerden
// yeniden okur. Desteklenmeyen tarayıcılarda güncellerken dosya yeniden seçilir.
// ---------------------------------------------------------------------------
const EXCEL_UZANTI = /\.(xlsx|xls|xlsm|csv)$/i, PDF_UZANTI = /\.pdf$/i;
const DOSYA_TIPLERI = [{
  description: 'Excel dosyası',
  accept: {
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx', '.xlsm'],
    'application/vnd.ms-excel': ['.xls'],
    'text/csv': ['.csv'],
  },
}, { description: 'PDF dosyası', accept: { 'application/pdf': ['.pdf'] } }];
const taniticiDestek = () => !ARTIFACT && typeof window.showOpenFilePicker === 'function';
const klasorTaniticiDestek = () => !ARTIFACT && typeof window.showDirectoryPicker === 'function';
/** FileList / File[] / girdi listesini {file, yol, handle} listesine çevirir. */
function girdiListesi(x) {
  return [...x].map(f => (f instanceof File ? { file: f, yol: f.webkitRelativePath || f.name, handle: null } : f));
}
async function dosyaSecTanitici(coklu) {
  const hs = await window.showOpenFilePicker({ multiple: coklu, types: DOSYA_TIPLERI });
  return Promise.all(hs.map(async h => ({ file: await h.getFile(), yol: h.name, handle: h })));
}
async function klasorSecTanitici() {
  const kok = await window.showDirectoryPicker({ mode: 'read' });
  const out = [];
  async function gez(d, yol, derinlik) {
    for await (const [ad, h] of d.entries()) {
      if (h.kind === 'file') {
        if ((EXCEL_UZANTI.test(ad) || PDF_UZANTI.test(ad)) && !ad.startsWith('~$')) out.push({ file: await h.getFile(), yol: yol + ad, handle: h });
      } else if (derinlik < 4) await gez(h, yol + ad + '/', derinlik + 1);
    }
  }
  await gez(kok, kok.name + '/', 0);
  return out;
}
/** Tek dosya seç (güncelleme için). İptal edilirse null. */
async function tekDosyaSec() {
  if (taniticiDestek()) {
    try { return (await dosyaSecTanitici(false))[0] || null; }
    catch (e) { if (e && e.name === 'AbortError') return null; }
  }
  return new Promise(res => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.xlsx,.xls,.xlsm,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv';
    inp.className = 'dosya-input';
    inp.onchange = () => { res(inp.files[0] ? { file: inp.files[0], yol: inp.files[0].name, handle: null } : null); inp.remove(); };
    (document.querySelector('dialog[open]') || document.body).appendChild(inp);
    inp.click();
  });
}
async function idbIslem(mod, fn) {
  const db = await idbAc();
  return new Promise((res, rej) => {
    const tx = db.transaction(STORE, mod);
    const r = fn(tx.objectStore(STORE));
    tx.oncomplete = () => res(r && 'result' in r ? r.result : undefined);
    tx.onerror = () => rej(tx.error);
  });
}
async function taniticiKaydet(id, handle) { try { await idbIslem('readwrite', st => st.put(handle, 'h:' + id)); return true; } catch (e) { return false; } }
async function taniticiOku(id) { try { return await idbIslem('readonly', st => st.get('h:' + id)); } catch (e) { return null; } }
async function taniticiSil(id) { try { await idbIslem('readwrite', st => st.delete('h:' + id)); } catch (e) { /* yok say */ } }

async function dosyalariOku(girdiler, filtreKlasor) {
  // PDF: tek tek seçilince her yerde, klasörden yüklemede yalnızca kazanım klasöründe okunur
  const dosyalar = girdiListesi(girdiler).filter(g => (EXCEL_UZANTI.test(g.file.name) || (PDF_UZANTI.test(g.file.name) && (!filtreKlasor || filtreKlasor === 'kazanim'))) && !g.file.name.startsWith('~$'));
  let secili = dosyalar;
  if (filtreKlasor) {
    // Öğretici (örnek) dosyalar kendi verin değildir; klasörden yüklerken atlanır
    const ogreticisiz = secili.filter(g => !g.yol.split('/').slice(0, -1).some(p => norm(p) === 'ogretici'));
    if (ogreticisiz.length) secili = ogreticisiz;
    // Seçilen klasörün içinde Ogrenci/Kazanim alt klasörü varsa yalnızca onu al
    const alt = dosyalar.filter(g => g.yol.split('/').slice(0, -1).some(p => norm(p) === filtreKlasor));
    if (alt.length) secili = alt;
  }
  if (!secili.length) { toast('Seçilen yerde Excel ya da PDF dosyası bulunamadı.'); return []; }
  const kaynaklar = [];
  const kendi = !YK.el;   // gösterge burada açıldıysa okuma bitince kapanır (ardından elle eşleştirme penceresi açılabilir)
  if (kendi) await YK.ac(secili.length > 1 ? `${secili.length} dosya yükleniyor` : 'Dosya yükleniyor', secili.length);
  else YK.toplam += secili.length;
  for (const g of secili) {
    try {
      await YK.dosya(g.file.name);
      const sayfalar = await excelOku(g.file);
      sayfalar.forEach(s => kaynaklar.push({ dosya: g.file.name, yol: g.yol, sayfa: s.sayfa, satirlar: s.satirlar, handle: g.handle, girdi: g }));
      YK.sonuc(g.file.name, true);
    } catch (e) {
      console.error(e);
      YK.sonuc(g.file.name, false);
      bekleyenKartlar.push({ ok: false, baslik: `${g.file.name} açılamadı`, detay: PDF_UZANTI.test(g.file.name) ? 'PDF okunamadı. Dosya bozuk olabilir, şifreli olabilir ya da taranmış (resim) bir PDF olabilir; bu durumda K12\'den Excel olarak indirip yükleyin.' : 'Dosya bozuk olabilir ya da Excel dosyası değil.' });
    }
  }
  if (kendi) YK.kapat();
  if (!kaynaklar.length && bekleyenKartlar.length) sonucGoster([]);   // açılamayan dosyalar raporda görünsün
  return kaynaklar;
}

// ---------------------------------------------------------------------------
// İçe aktarılan listeler (kaynaklar): kalıcı kayıt, güncelleme ve silme
// ---------------------------------------------------------------------------
const kaynakBul = id => S.kaynaklar.find(k => k.id === id);
/** Aynı dosya + sayfa daha önce aktarıldıysa onun kaydını kullan (yeniden aktarma = güncelleme). */
function kaynakKaydiAl(tur, p, ayar) {
  let k = S.kaynaklar.find(x => x.tur === tur && x.yol === p.yol && x.sayfa === p.sayfa);
  if (!k) { k = { id: uid(), tur, eklenme: new Date().toISOString() }; S.kaynaklar.push(k); }
  Object.assign(k, { dosya: p.dosya, yol: p.yol, sayfa: p.sayfa, esIsim: p.esIsim, ayar, guncelleme: new Date().toISOString() });
  return k;
}
async function kaynakTaniticisiniSakla(k, handle) {
  if (handle && await taniticiKaydet(k.id, handle)) k.yolKayitli = true;
}
/** Kayıtlı sütun adlarına göre satırları yeniden okur (sütun yeri değişse de bulur). */
function kaynakSatirlari(k, satirlar) {
  const alanlar = k.tur === 'ogrenci' ? ALANLAR_OGRENCI : ALANLAR_KAZANIM;
  const bi = baslikSatiriBul(satirlar, alanlar);
  const basliklar = satirlar[bi] || [];
  const oto = otomatikEsle(basliklar, alanlar);
  const es = {};
  Object.keys(alanlar).forEach(alan => {
    const isim = k.esIsim?.[alan];
    if (isim !== undefined) {
      const idx = basliklar.findIndex(h => norm(h) === norm(isim));
      if (idx >= 0) { es[alan] = idx; return; }
    }
    if (oto[alan] !== undefined && (isim !== undefined || !k.esIsim)) es[alan] = oto[alan];
  });
  return satirlar.slice(bi + 1).filter(r => r.some(c => c))
    .map(r => Object.fromEntries(Object.entries(es).map(([a, ci]) => [a, (r[ci] || '').trim()])));
}
/** Sınıf Excel'i yeniden yüklendi: eski liste gider, yenisi gelir.
 *  Bu Excel'de geçen sınıflarda, yeni Excel'de olmayan öğrenciler (ve bu listeden gelip artık yer almayanlar) çıkarılır. */
function sinifListesiniYenile(dokunulan, kaynakId) {
  const siniflar = new Set(S.ogrenciler.filter(o => dokunulan.has(o.id)).map(o => o.sinifId));
  const hepsi = S.ogrenciler.filter(o => !o.ornek && !dokunulan.has(o.id) && (siniflar.has(o.sinifId) || o.kaynakId === kaynakId));
  // Sınav sonucu ya da ödev planı olan öğrenci sessizce silinmez: sorulur
  const emekli = o => Object.values(S.sonuclar).some(r => r[o.id]) || S.planlar.some(p => p.ogrenciId === o.id);
  const sor = hepsi.filter(emekli), cikan = hepsi.filter(o => !emekli(o));
  if (cikan.length) ogrencileriSil(cikan.map(o => o.id));
  if (sor.length) cikanlariSor('ogrenci', sor, 'Yeni öğrenci listesinde olmayan, ama sınav sonucu ya da ödev planı olan öğrenciler var. Silinsinler mi?');
  // Öğrencisi kalmayan eski liste kayıtlarını temizle
  S.kaynaklar.filter(k => k.tur === 'ogrenci' && !S.ogrenciler.some(o => o.kaynakId === k.id)).forEach(k => { taniticiSil(k.id); });
  S.kaynaklar = S.kaynaklar.filter(k => k.tur !== 'ogrenci' || S.ogrenciler.some(o => o.kaynakId === k.id));
  return cikan.length;
}
function ogrencileriSil(ids) {
  const set = new Set(ids);
  const etkilenenSinif = new Set(S.ogrenciler.filter(o => set.has(o.id)).map(o => o.sinifId));
  S.ogrenciler = S.ogrenciler.filter(o => !set.has(o.id));
  Object.values(S.sonuclar).forEach(x => ids.forEach(id => delete x[id]));
  S.planlar = S.planlar.filter(p => !set.has(p.ogrenciId));
  S.icKayitlar = (S.icKayitlar || []).filter(k => !set.has(k.ogrId));
  if (S.haftalik) ids.forEach(id => delete S.haftalik[id]);
  (S.anketler || []).forEach(a => { a.cevaplar = a.cevaplar.filter(c => !set.has(c.kisi)); });   // silinen öğrencinin adıyla eşleşen anket cevabı kalmaz
  // Boş kalan sınıfları kaldır
  S.siniflar = S.siniflar.filter(c => !etkilenenSinif.has(c.id) || S.ogrenciler.some(o => o.sinifId === c.id));
}
function kazanimlariSil(ids) {
  const set = new Set(ids);
  S.kazanimlar = S.kazanimlar.filter(k => !set.has(k.id));
  S.sinavlar.forEach(s => s.sorular.forEach(q => { if (set.has(q.kazanimId)) q.kazanimId = ''; }));
}
/** Dosyada artık olmayan kayıtları sor. */
function cikanlariSor(tur, liste, ozet, ekHtml = '') {
  if (!liste.length) { sonucGoster([{ ok: true, baslik: ozet, html: ekHtml }]); return; }
  const ogr = tur === 'ogrenci';
  const adlar = liste.slice(0, 30).map(x => ogr ? `${x.no ? x.no + ' ' : ''}${adSoyad(x)}` : kazanimEtiket(x));
  setTimeout(() => dialogAc(ogr ? 'Listeden çıkan öğrenciler' : 'Listeden çıkan kazanımlar', `
    <p>${esc(ozet)}</p>${ekHtml}
    <p><b>Excel dosyasında artık olmayan ${liste.length} ${ogr ? 'öğrenci' : 'kazanım'} var:</b></p>
    <ul class="small">${adlar.map(a => `<li>${esc(a)}</li>`).join('')}${liste.length > 30 ? `<li>… ve ${liste.length - 30} tane daha</li>` : ''}</ul>
    <p class="muted small">${ogr ? 'Silinirse bu öğrencilerin sınav sonuçları ve ödev planları da silinir.' : 'Silinirse sınav sorularındaki bu kazanım eşleşmeleri boşalır.'}</p>`, [
    { ad: 'Silme, programda kalsın' },
    { ad: 'Programdan sil', danger: true, tikla: () => { ogr ? ogrencileriSil(liste.map(x => x.id)) : kazanimlariSil(liste.map(x => x.id)); kaydet(); ciz(); toast(`${liste.length} kayıt silindi.`); } },
  ]), 0);
}

// ---------------------------------------------------------------------------
// Öğrenci içe aktarma
// ---------------------------------------------------------------------------
/** Bir öğrenci satırının hangi sınıfa gideceğini bulur (Excel sütunları → dosya adı → pencerede seçilen). */
function sinifCozumle(r, ayar) {
  // K12 öğrenci listesi / karne yazımı: "12/MF-A OKUL", "8/B KURS", "Mezun/MEZUN TM/B", "12/12/DK".
  // Karnedeki gibi çözülür: aynı sınıf iki kez açılmaz, okul/kurs şubenin sonundaki yazıdan anlaşılır.
  if (r.sinif && !r.seviye && !r.sube && (/\//.test(r.sinif) || /\s(OKUL|KURS)\s*$/i.test(r.sinif) || dkMi(r.sinif))) {
    const sb = karneSubeCoz(r.sinif);
    if (sb && sb.seviye && S.seviyeler.includes(sb.seviye)) {
      const tip = sb.tip || (r.kurum && kurumTahmin(r.kurum) ? kurumTipi(kurumTahmin(r.kurum)) : null);
      const c = sinifAra({ ...sb, tip });
      if (c) return { kurum: c.kurum, seviye: String(c.seviye), sube: trUpper(c.sube) };
      return { kurum: seviyeliKurum(sb.seviye, tip || varsayilanTip()), seviye: String(sb.seviye), sube: trUpper(sb.sube || '') };
    }
  }
  let kurum = (r.kurum && kurumTahmin(r.kurum)) || (KURUM[ayar.vk] ? ayar.vk : '');
  const acikKurum = !!kurum;
  if (!kurum) kurum = KURUM[ayar.genelKurum] ? ayar.genelKurum : varsayilanKurum();
  let seviye = '', sube = '';
  if (r.sinif) { const c = sinifCoz(r.sinif); if (c) { seviye = c.seviye; sube = c.sube; } }
  if (r.seviye) seviye = seviyeCoz(r.seviye) || seviye;
  if (r.sube) sube = trUpper(r.sube.replace(/şube(si)?/i, '').trim());
  if (!S.seviyeler.includes(seviye)) seviye = '';
  if (!seviye && S.seviyeler.includes(ayar.vs)) seviye = ayar.vs;
  if (!sube) sube = ayar.vsb || '';
  if (!seviye) seviye = kurumAl(kurum).seviyeler[0] || S.seviyeler[0];
  sube = trUpper(String(sube || '').trim());
  // Kurum bu seviyeyi kapsamıyorsa (ör. 10. sınıf + ortaokul, Mezun + okul) aynı türde kapsayan kuruma geç
  if (!kurumAl(kurum).seviyeler.includes(seviye)) kurum = seviyeliKurum(seviye, kurumTipi(kurum));
  // Kurum yazılmamışsa ve aynı seviye-şubede tek bir sınıf varsa o sınıf kullanılır (yeni sınıf açılmaz)
  if (!acikKurum) {
    const ayni = S.siniflar.filter(c => !c.ornek && String(c.seviye) === String(seviye) && trUpper(c.sube) === sube);
    if (ayni.length === 1) kurum = ayni[0].kurum;
  }
  return { kurum, seviye: String(seviye), sube };
}
const sinifVarMi = c => S.siniflar.find(x => !x.ornek && x.kurum === c.kurum && x.seviye === c.seviye && trUpper(x.sube) === c.sube);
/** İki yazı arasındaki harf farkı (en çok sinir + 1 döner). */
function harfFarki(a, b, sinir = 2) {
  if (Math.abs(a.length - b.length) > sinir) return sinir + 1;
  let on = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const su = [i];
    for (let j = 1; j <= b.length; j++) su[j] = Math.min(on[j] + 1, su[j - 1] + 1, on[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    on = su;
  }
  return Math.min(on[b.length], sinir + 1);
}
const duzeyGrubu = v => (String(v) === 'Mezun' ? '12' : String(v || ''));
/** Aynı kişinin yanlış yazılmış adı mı? Uzun adlarda en çok iki harf fark; iki kısa ad karışmasın diye en az 8 harf. */
const adBenzer = (x, y) => Math.min(x.tam.length, y.tam.length) >= 8 && harfFarki(x.tam, y.tam) <= 2;
/** Liste bütün kurumu mu kapsıyor (tek sınıfın listesi değil)? */
const tamListeMi = n => n > 20 && n >= S.ogrenciler.filter(o => !o.ornek).length / 2;
/** Yeni listedeki satırları programdaki öğrencilerle eşleştirir. Numaralar yenilenmiş olabileceği için ÖNCE ADA bakılır;
 *  numara tek başına yetmez (eski numara artık başka öğrencinin olabilir). satirlar: [{ad, soyad, no, c:{kurum,seviye,sube}|null}] → Map(satır → öğrenci) */
function listeEslestir(satirlar) {
  const tamListe = tamListeMi(satirlar.length), yakin = (a, b) => Math.abs((+a || 0) - (+b || 0)) <= 1;
  const es = new Map(), sinifAnahtar = c => `${c.kurum}|${c.seviye}|${trUpper(c.sube || '')}`;
  const sonT = new Map();
  for (const s of S.sinavlar) for (const id in S.sonuclar[s.id] || {}) { const t = String(s.tarih || ''); if (t >= (sonT.get(id) || '')) sonT.set(id, t); }
  let bos = S.ogrenciler.filter(o => !o.ornek).map(o => { const c = sinifBul(o.sinifId); return { o, ad: o.ad, soyad: o.soyad, tam: norm(`${o.ad} ${o.soyad}`), no: noNormal(o.no), sinif: c ? sinifAnahtar(c) : '', duzey: duzeyGrubu(c?.seviye), t: sonT.get(o.id) || '' }; });
  let kalan = satirlar.map(r => ({ r, ad: r.ad, soyad: r.soyad, tam: norm(`${r.ad} ${r.soyad}`), no: noNormal(r.no), sinif: r.c ? sinifAnahtar(r.c) : '', duzey: duzeyGrubu(r.c?.seviye) }));
  const tur = (uyar, tek = true) => {
    for (const x of kalan) {
      const l = bos.filter(y => uyar(x, y));
      if (!l.length || (tek && (l.length > 1 || kalan.filter(z => !es.has(z.r) && uyar(z, l[0])).length > 1))) continue;
      const y = l.sort((a, b) => (b.no === x.no) - (a.no === x.no) || b.t.localeCompare(a.t))[0];
      es.set(x.r, y.o); bos = bos.filter(z => z !== y);
    }
    kalan = kalan.filter(x => !es.has(x.r));
  };
  const ayniAd = (x, y) => x.tam === y.tam, uyumlu = (x, y) => adUyumlu(x.ad, x.soyad, y.ad, y.soyad);
  tur((x, y) => ayniAd(x, y) && x.sinif && x.sinif === y.sinif, false);
  tur((x, y) => x.no && x.no === y.no && uyumlu(x, y), false);
  tur((x, y) => ayniAd(x, y) && x.duzey && x.duzey === y.duzey);
  tur((x, y) => ayniAd(x, y) && (!x.duzey || !y.duzey || yakin(x.duzey, y.duzey)));   // sınıf atlamış olabilir; uzak sınıftaki aynı ad başka kişidir
  tur((x, y) => uyumlu(x, y) && x.sinif && x.sinif === y.sinif);
  tur((x, y) => x.duzey && x.duzey === y.duzey && (uyumlu(x, y) || ((tamListe || x.sinif === y.sinif) && adBenzer(x, y))));
  return es;
}
/** Listede olmayan kayıt, listedeki bir öğrencinin yanlış yazılmış ikinci kaydıysa birleştirilir. Aynı sınava ikisi de girmişse ayrı kişidir. */
function yanlisYazilaniBirlestir(listede) {
  const bilgi = o => ({ o, ad: o.ad, soyad: o.soyad, tam: norm(`${o.ad} ${o.soyad}`), duzey: duzeyGrubu(sinifBul(o.sinifId)?.seviye) });
  const A = S.ogrenciler.filter(o => listede.has(o.id)).map(bilgi), birlesen = [], giden = new Set();
  for (const x of S.ogrenciler.filter(o => !o.ornek && !listede.has(o.id)).map(bilgi)) {
    const l = A.filter(y => y.duzey === x.duzey && (y.tam === x.tam || adUyumlu(y.ad, y.soyad, x.ad, x.soyad) || adBenzer(x, y)));
    if (l.length !== 1 || Object.values(S.sonuclar).some(r => r[x.o.id] && r[l[0].o.id])) continue;
    const { ad, soyad } = l[0].o;
    birlesen.push(`${adSoyad(x.o)} → ${adSoyad(l[0].o)}`);
    ogrenciBirlestir(l[0].o, x.o); Object.assign(l[0].o, { ad, soyad }); giden.add(x.o.id);
  }
  if (giden.size) S.ogrenciler = S.ogrenciler.filter(o => !giden.has(o.id));
  return birlesen;
}
/** Öğrenci satırlarını uygular. ayar: {vk, genelKurum, vs, vsb, cakisma} */
function ogrenciSatirlariUygula(kayitlar, ayar, kaynakId) {
  const sonuc = { eklendi: 0, guncellendi: 0, atlandi: 0, hatali: 0, subesiz: 0, noDegisen: 0, birlesen: [], dokunulan: new Set() };
  // K12 öğrenci listesi (şubeler "12/MF-A OKUL" gibi): şubesi boş öğrenci, en kalabalık seviyedeki "ŞUBESİZ" sınıfa gider
  const k12Sube = kayitlar.filter(r => r.sinif && /\//.test(r.sinif));
  let subesizSinif = null;
  if (k12Sube.length > kayitlar.length / 2 && !ayar.vs) {
    const say = {};
    k12Sube.forEach(r => { const sv = karneSubeCoz(r.sinif)?.seviye; if (sv) say[sv] = (say[sv] || 0) + 1; });
    const cok = Object.entries(say).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (cok) subesizSinif = { kurum: seviyeliKurum(cok, varsayilanTip()), seviye: cok, sube: 'ŞUBESİZ' };
  }
  const satirlar = [];
  for (const r of kayitlar) {
    let ad = r.ad || '', soyad = r.soyad || '';
    if (r.adsoyad && !ad && !soyad) {
      const parca = r.adsoyad.trim().split(/\s+/);
      soyad = parca.length > 1 ? parca.pop() : '';
      ad = parca.join(' ');
    } else if (r.adsoyad && !ad) ad = r.adsoyad;
    if (!ad && !soyad) { sonuc.hatali++; continue; }
    const bosSube = !!subesizSinif && !r.sinif && !r.seviye && !r.sube;
    satirlar.push({ ad: ad.trim(), soyad: soyad.trim(), no: (r.no || '').trim(), c: bosSube ? null : sinifCozumle(r, ayar) });
  }
  const es = listeEslestir(satirlar);
  for (const r of satirlar) {
    const { ad, soyad, no } = r, mevcut = es.get(r);
    if (mevcut && ayar.cakisma === 'atla') { sonuc.dokunulan.add(mevcut.id); sonuc.atlandi++; continue; }
    if (!r.c) sonuc.subesiz++;
    const c = r.c || (mevcut ? null : subesizSinif);   // şubesi yazılmamış, tanınan öğrenci kendi sınıfında kalır
    const sinifId = c ? sinifGetirVeyaOlustur(c.kurum, c.seviye, c.sube).id : mevcut.sinifId;
    if (mevcut) {
      sonuc.dokunulan.add(mevcut.id);
      // Adın biri yazılmamışsa (ör. "Ayşe Nur" yerine "Ayşe") daha uzun olan ad korunur
      const uzunAd = adUyumlu(mevcut.ad, mevcut.soyad, ad, soyad) && mevcut.ad.trim().split(/\s+/).length > ad.split(/\s+/).length ? mevcut.ad : ad;
      if (no && noNormal(mevcut.no) !== noNormal(no)) { if (mevcut.no) sonuc.noDegisen++; mevcut.no = no; }
      Object.assign(mevcut, { ad: uzunAd, soyad, sinifId, kaynakId });
      sonuc.guncellendi++;
    } else {
      const o = { id: uid(), no, ad, soyad, sinifId, kaynakId };
      S.ogrenciler.push(o);
      sonuc.dokunulan.add(o.id);
      sonuc.eklendi++;
    }
  }
  if (ayar.cakisma !== 'atla' && tamListeMi(sonuc.dokunulan.size)) sonuc.birlesen = yanlisYazilaniBirlestir(sonuc.dokunulan);
  // Yer değiştiren öğrencilerin eski sınıfları boş kaldıysa kaldır
  S.siniflar = S.siniflar.filter(c => S.ogrenciler.some(o => o.sinifId === c.id) || c.elle);
  return sonuc;
}
/** Numarası değişen ve birleştirilen öğrencilerin açıklaması. */
const listeNotu = r => [r.noDegisen && `${r.noDegisen} öğrencinin numarası yeni listedeki numarayla güncellendi; öğrenciler adından bulundu, sınav sonuçları korundu.`,
  r.birlesen?.length && `Adı farklı yazılmış ${r.birlesen.length} ikinci kayıt birleştirildi: ${r.birlesen.join(', ')}.`].filter(Boolean).join(' ');
const ozetMetni = (r, birim) => `${r.eklendi} ${birim} eklendi, ${r.guncellendi} güncellendi${r.atlandi ? `, ${r.atlandi} atlandı` : ''}${r.hatali ? `, ${r.hatali} satır boş/hatalı` : ''}.`;

async function ogrenciIceAktarElle(girdiler, klasor) {
  const kaynaklar = await dosyalariOku(girdiler, klasor ? 'ogrenci' : null);
  if (!kaynaklar.length) return;
  const kurumSec = (ad, sec) => `<select name="${ad}">${KURUMLAR.map(k => opt(k.key, k.ad, k.key === sec)).join('')}</select>`;
  iceAktarPenceresi({
    baslik: 'Öğrenci listesi içe aktar',
    alanlar: ALANLAR_OGRENCI,
    kaynaklar,
    kaynakVarsayilan: p => {
      const eski = S.kaynaklar.find(x => x.tur === 'ogrenci' && x.yol === p.yol && x.sayfa === p.sayfa);
      const kTahmin = eski?.ayar.vk ?? (kurumTahmin(p.yol + ' ' + p.sayfa) || '');
      const sTahmin = eski ? { seviye: eski.ayar.vs, sube: eski.ayar.vsb } : (sinifCoz(dosyaAdiTemiz(p.dosya)) || sinifCoz(p.sayfa) || {});
      const seviyeler = [...new Set(KURUMLAR.flatMap(k => k.seviyeler))];
      return `${eski ? '<p class="small"><span class="chip">Bu dosya daha önce aktarılmış; liste güncellenecek.</span></p>' : ''}<div class="map">
        <label>Kurum türü (Excel'de yoksa)
          <select data-vk="${p.i}">${opt('', '— üstteki genel seçim —')}${KURUMLAR.map(k => opt(k.key, k.ad, k.key === kTahmin)).join('')}</select></label>
        <label>Sınıf seviyesi (Excel'de yoksa)
          <select data-vs="${p.i}">${opt('', '— Excel\'den oku —')}${seviyeler.map(s => opt(s, seviyeAdi(s), s === sTahmin.seviye)).join('')}</select></label>
        <label>Şube (Excel'de yoksa)
          <input data-vsb="${p.i}" value="${esc(sTahmin.sube || '')}" placeholder="ör. A"></label>
      </div>`;
    },
    ekAlanlarHtml: `<div class="form-grid" style="margin-bottom:10px">
        <label>Genel kurum türü (dosyada belirtilmemişse)${kurumSec('genelKurum', varsayilanKurum())}</label>
        <label>Aynı numaralı öğrenci varsa
          <select name="cakisma">${opt('guncelle', 'Bilgilerini ve sınıfını güncelle', true)}${opt('atla', 'Atla (dokunma)')}</select></label>
      </div>`,
    onizleme: p => {
      const ayar = { vk: $(`[data-vk="${p.i}"]`).value, genelKurum: $('[name=genelKurum]').value, vs: $(`[data-vs="${p.i}"]`).value, vsb: $(`[data-vsb="${p.i}"]`).value.trim() };
      const sayac = new Map();
      for (const r of p.kayitlar) {
        if (!r.ad && !r.soyad && !r.adsoyad) continue;
        const c = sinifCozumle(r, ayar);
        const key = `${c.kurum}|${c.seviye}|${c.sube}`;
        if (!sayac.has(key)) sayac.set(key, { ...c, n: 0 });
        sayac.get(key).n++;
      }
      if (!sayac.size) return '<span class="chip orange">Ad veya ad soyad sütunu seçilmedi</span>';
      return `<b class="small">Öğrencilerin gideceği sınıflar:</b> ` + [...sayac.values()].sort(sinifSirala).map(c =>
        `<span class="chip ${sinifVarMi(c) ? '' : 'green'}">${esc(sinifAdi(c))} · ${c.n} öğrenci${sinifVarMi(c) ? '' : ' · <b>yeni sınıf oluşturulacak</b>'}</span>`).join(' ');
    },
    uygula: secilenler => {
      const genelKurum = $('[name=genelKurum]').value;
      const cakisma = $('[name=cakisma]').value;
      const oncekiSiniflar = new Set(S.siniflar.map(c => c.id));
      const toplam = { eklendi: 0, guncellendi: 0, atlandi: 0, hatali: 0, noDegisen: 0, birlesen: [] };
      const cikanlar = [];
      for (const p of secilenler) {
        const ayar = { vk: $(`[data-vk="${p.i}"]`).value, genelKurum, vs: $(`[data-vs="${p.i}"]`).value, vsb: $(`[data-vsb="${p.i}"]`).value.trim(), cakisma };
        const k = kaynakKaydiAl('ogrenci', p, ayar);
        const r = ogrenciSatirlariUygula(p.kayitlar, ayar, k.id);
        ['eklendi', 'guncellendi', 'atlandi', 'hatali', 'noDegisen'].forEach(x => { toplam[x] += r[x]; }); toplam.birlesen.push(...r.birlesen);
        toplam.cikarildi = (toplam.cikarildi || 0) + sinifListesiniYenile(r.dokunulan, k.id);
        kaynakTaniticisiniSakla(k, p.handle).then(() => { kaydet(); ciz(); });
      }
      kaydet(); ciz();
      const yeniSiniflar = S.siniflar.filter(c => !oncekiSiniflar.has(c.id)).sort(sinifSirala);
      cikanlariSor('ogrenci', cikanlar, ozetMetni(toplam, 'öğrenci') + (toplam.cikarildi ? ` ${toplam.cikarildi} öğrenci yeni listede olmadığı için çıkarıldı.` : '') + (listeNotu(toplam) ? ' ' + listeNotu(toplam) : '') + ' Liste kaydedildi; “İçe aktarılan listeler” bölümünden güncelleyebilir veya silebilirsiniz.',
        yeniSiniflar.length ? `<p><b>Sistemde olmayan ${yeniSiniflar.length} sınıf otomatik oluşturuldu:</b></p><ul>${yeniSiniflar.map(c => `<li>${esc(sinifAdi(c))} · ${S.ogrenciler.filter(o => o.sinifId === c.id).length} öğrenci</li>`).join('')}</ul>` : '');
    },
  });
}

// ---------------------------------------------------------------------------
// Kazanım içe aktarma
// ---------------------------------------------------------------------------
function dersTahmin(metin) {
  const n = norm(metin);
  const dersler = [...new Set([...S.dersler, ...S.kazanimlar.map(k => k.ders)])].filter(Boolean)
    .sort((a, b) => norm(b).length - norm(a).length);
  const d = dersler.find(d => n.includes(norm(d)));
  if (d) return d;
  const kisalt = { mat: 'Matematik', turkce: 'Türkçe', fen: 'Fen Bilimleri', sosyal: 'Sosyal Bilgiler', ingilizce: 'İngilizce', inkilap: 'T.C. İnkılap Tarihi ve Atatürkçülük', din: 'Din Kültürü ve Ahlak Bilgisi', edebiyat: 'Türk Dili ve Edebiyatı', cografya: 'Coğrafya', biyoloji: 'Biyoloji', kimya: 'Kimya', fizik: 'Fizik', tarih: 'Tarih', felsefe: 'Felsefe', geometri: 'Geometri' };
  const k = Object.keys(kisalt).find(k => n.includes(k));
  return k ? kisalt[k] : '';
}
/** Kazanım satırlarını uygular. ayar: {vd, vs} */
function kazanimSatirlariUygula(kayitlar, ayar, kaynakId) {
  const sonuc = { eklendi: 0, guncellendi: 0, atlandi: 0, hatali: 0, dokunulan: new Set() };
  if (!ayar.vd) sonuc.k12 = k12DersDoldur(kayitlar, ayar.baslik || '');
  let sonUnite = '', sonKonu = '';
  for (const r of kayitlar) {
    let kod = (r.kod || '').trim(), metin = (r.metin || '').trim();
    // Birleştirilmiş hücreler için ünite/konu bir önceki satırdan devam eder
    if (r.unite) sonUnite = r.unite;
    if (r.konu) sonKonu = r.konu;
    if (!metin && !kod) continue;
    if (!kod) {
      // "M.8.1.1.1. Metin" şeklinde birleşik olabilir
      const m = metin.match(/^([A-ZÇĞİÖŞÜ]{1,6}\.?\s?(?:\d+\.)+\d*\.?)\s+(.+)$/);
      if (m) { kod = m[1].replace(/\.$/, ''); metin = m[2]; }
    }
    if (!metin) { metin = kod; }
    if (/^kazan[ıi]m/i.test(metin) && !kod) { sonuc.hatali++; continue; }
    const ders = (r.ders || ayar.vd || 'Belirtilmemiş').trim();
    const seviye = seviyeCoz(r.seviye) || ayar.vs || '';
    const veri = { kod, ders, seviye, unite: (r.unite || sonUnite).trim(), konu: (r.konu || sonKonu).trim(), metin, kaynakId };
    const mevcut = kod
      ? S.kazanimlar.find(k => !k.ornek && k.kod && norm(k.kod) === norm(kod) && norm(k.ders) === norm(ders))
      : S.kazanimlar.find(k => !k.ornek && norm(k.metin) === norm(metin) && norm(k.ders) === norm(ders) && k.seviye === seviye);
    if (mevcut) { Object.assign(mevcut, veri); sonuc.guncellendi++; sonuc.dokunulan.add(mevcut.id); }
    else { const k = { id: uid(), ...veri }; S.kazanimlar.push(k); sonuc.eklendi++; sonuc.dokunulan.add(k.id); }
    if (ders && !S.dersler.some(d => norm(d) === norm(ders))) S.dersler.push(ders);
  }
  return sonuc;
}
async function kazanimIceAktarElle(girdiler, klasor) {
  const kaynaklar = await dosyalariOku(girdiler, klasor ? 'kazanim' : null);
  if (!kaynaklar.length) return;
  const seviyeler = S.seviyeler;
  iceAktarPenceresi({
    baslik: 'Kazanım listesi içe aktar',
    alanlar: ALANLAR_KAZANIM,
    kaynaklar,
    kaynakVarsayilan: p => {
      const eski = S.kaynaklar.find(x => x.tur === 'kazanim' && x.yol === p.yol && x.sayfa === p.sayfa);
      const metin = p.yol + ' ' + (/^(sheet|sayfa)\d*$/i.test(norm(p.sayfa)) ? '' : p.sayfa);
      const d = eski ? eski.ayar.vd : dersTahmin(metin);
      const sv = eski ? eski.ayar.vs : ((dosyaAdiTemiz(p.dosya).match(/(?:^|\D)(1[0-2]|[5-9])(?:\D|$)/) || [])[1] || '');
      return `${eski ? '<p class="small"><span class="chip">Bu dosya daha önce aktarılmış; liste güncellenecek.</span></p>' : ''}<div class="map">
        <label>Ders (Excel'de yoksa)<input data-vd="${p.i}" value="${esc(d)}" list="dersDL"></label>
        <label>Sınıf seviyesi (Excel'de yoksa)
          <select data-vs="${p.i}">${opt('', '—')}${seviyeler.map(s => opt(s, seviyeAdi(s), s === sv)).join('')}</select></label>
      </div>`;
    },
    ekAlanlarHtml: `<datalist id="dersDL">${S.dersler.map(d => opt(d, d)).join('')}</datalist>`,
    onizleme: p => {
      const vd = $(`[data-vd="${p.i}"]`).value.trim(), vs = $(`[data-vs="${p.i}"]`).value;
      const grup = new Map();
      const kayitlar = p.kayitlar.map(r => ({ ...r }));
      if (!vd) k12DersDoldur(kayitlar, ustBaslik(p));
      for (const r of kayitlar) {
        if (!r.metin && !r.kod) continue;
        const ders = (r.ders || vd || 'Belirtilmemiş').trim(), seviye = seviyeCoz(r.seviye) || vs || '';
        const key = ders + '|' + seviye;
        if (!grup.has(key)) grup.set(key, { ders, seviye, n: 0 });
        grup.get(key).n++;
      }
      if (!grup.size) return '<span class="chip orange">Kazanım metni veya kodu sütunu seçilmedi</span>';
      return `<b class="small">Kazanımların gideceği ders ve sınıflar:</b> ` + [...grup.values()].sort((a, b) => cmpTr(a.ders, b.ders) || cmpTr(a.seviye, b.seviye)).map(g => {
        const dersVar = S.kazanimlar.some(k => norm(k.ders) === norm(g.ders));
        const grupVar = S.kazanimlar.some(k => norm(k.ders) === norm(g.ders) && k.seviye === g.seviye);
        const not = !dersVar ? ' · <b>yeni ders oluşturulacak</b>' : !grupVar ? ' · <b>yeni sınıf seviyesi</b>' : '';
        return `<span class="chip ${not ? 'green' : ''}">${esc(g.ders)}${g.seviye ? ' · ' + esc(seviyeAdi(g.seviye)) : ''} · ${g.n} kazanım${not}</span>`;
      }).join(' ');
    },
    uygula: secilenler => {
      const toplam = { eklendi: 0, guncellendi: 0, atlandi: 0, hatali: 0 };
      const oncekiDersler = new Set(S.kazanimlar.map(k => norm(k.ders)));
      const oncekiGruplar = new Set(S.kazanimlar.map(k => norm(k.ders) + '|' + k.seviye));
      const cikanlar = [];
      for (const p of secilenler) {
        const ayar = { vd: $(`[data-vd="${p.i}"]`).value.trim(), vs: $(`[data-vs="${p.i}"]`).value, baslik: ustBaslik(p) };
        const k = kaynakKaydiAl('kazanim', p, ayar);
        const r = kazanimSatirlariUygula(p.kayitlar, ayar, k.id);
        Object.keys(toplam).forEach(x => { toplam[x] += r[x]; });
        cikanlar.push(...S.kazanimlar.filter(z => z.kaynakId === k.id && !r.dokunulan.has(z.id)));
        kaynakTaniticisiniSakla(k, p.handle).then(() => { kaydet(); ciz(); });
      }
      k12SinavlaraBagla();
      kaydet(); ciz();
      const yeniDersler = [...new Set(S.kazanimlar.filter(k => !oncekiDersler.has(norm(k.ders))).map(k => k.ders))].sort(cmpTr);
      const yeniGruplar = [...new Set(S.kazanimlar.filter(k => oncekiDersler.has(norm(k.ders)) && k.seviye && !oncekiGruplar.has(norm(k.ders) + '|' + k.seviye)).map(k => `${k.ders} · ${seviyeAdi(k.seviye)}`))].sort(cmpTr);
      cikanlariSor('kazanim', cikanlar, ozetMetni(toplam, 'kazanım') + ' Liste kaydedildi; “İçe aktarılan listeler” bölümünden güncelleyebilir veya silebilirsiniz.',
        (yeniDersler.length ? `<p><b>Sistemde olmayan ${yeniDersler.length} ders otomatik oluşturuldu:</b> ${yeniDersler.map(esc).join(', ')}</p>` : '')
        + (yeniGruplar.length ? `<p><b>Mevcut derslere yeni sınıf seviyesi eklendi:</b> ${yeniGruplar.map(esc).join(', ')}</p>` : ''));
    },
  });
}

// ---------------------------------------------------------------------------
// TEK TIKLA İÇE AKTARMA
// Excel seçilince sütunlar otomatik tanınır ve hemen aktarılır; sonuç yeşil ✓ / kırmızı ✗
// kartla gösterilir. Tanınamayan dosyada kart "Sütunları elle eşleştir" seçeneği sunar.
// ---------------------------------------------------------------------------
const genelSayfa = ad => /^(sheet|sayfa)\d*$/i.test(norm(ad));
function otomatikParca(k, alanlar) {
  const bi = baslikSatiriBul(k.satirlar, alanlar);
  const basliklar = k.satirlar[bi] || [];
  const es = otomatikEsle(basliklar, alanlar);
  const veri = k.satirlar.slice(bi + 1).filter(r => r.some(c => c));
  const kayitlar = veri.map(r => Object.fromEntries(Object.entries(es).map(([a, ci]) => [a, (r[ci] || '').trim()])));
  const esIsim = Object.fromEntries(Object.entries(es).map(([a, ci]) => [a, basliklar[ci] || '']));
  return { ...k, bi, basliklar, es, esIsim, kayitlar };
}
/** Okul mu kurs mu belirtilmemişse: mevcut sınıfların çoğu hangisiyse o, hiç yoksa okul. */
function varsayilanTip() {
  const kendi = S.siniflar.filter(c => !c.ornek);
  const kurs = kendi.filter(c => kurumTipi(c.kurum) === 'kurs').length;
  return kurs > kendi.length - kurs ? 'kurs' : 'okul';
}
/** Tablonun üstündeki başlık satırları (ör. "Kazanım Listesi - TYT DENEME 1"). */
const ustBaslik = p => (p.satirlar || []).slice(0, p.bi || 0).flat().filter(Boolean).join(' ');
function otoAyar(tur, p) {
  const eski = S.kaynaklar.find(x => x.tur === tur && x.yol === p.yol && x.sayfa === p.sayfa);
  if (eski) return { ...eski.ayar };
  if (tur === 'ogrenci') {
    const sT = sinifCoz(dosyaAdiTemiz(p.dosya)) || (!genelSayfa(p.sayfa) && sinifCoz(p.sayfa)) || {};
    return { vk: kurumTahmin(p.yol + ' ' + p.sayfa) || '', genelKurum: varsayilanKurum(), vs: sT.seviye || '', vsb: sT.sube || '', cakisma: 'guncelle' };
  }
  const svAday = (dosyaAdiTemiz(p.dosya).match(/(?:^|\D)(\d{1,2})(?:\D|$)/) || [])[1] || '';
  const sv = S.seviyeler.includes(svAday) ? svAday : '';
  return { vd: dersTahmin(p.yol + ' ' + (genelSayfa(p.sayfa) ? '' : p.sayfa)), vs: sv, baslik: ustBaslik(p) };
}
/** Otomatik aktarmaya engel bir sorun varsa açıklamasını döndürür. */
function otoHata(tur, p, ayar) {
  if (tur === 'ogrenci') {
    if (p.es.ad === undefined && p.es.adsoyad === undefined) return 'Öğrenci adlarının olduğu sütun bulunamadı. Başlık satırında “Adı” ve “Soyadı” (ya da “Ad Soyad”) yazmalı.';
    if (!p.kayitlar.some(r => r.ad || r.soyad || r.adsoyad)) return 'Dosyada öğrenci satırı yok.';
    if (p.es.sinif === undefined && p.es.seviye === undefined && !ayar.vs) return 'Sınıf bilgisi bulunamadı. “Sınıf/Şube” sütunu ekleyin (ör. 9-A) ya da dosyanın adını sınıf yapın (ör. 9-A.xlsx).';
    return '';
  }
  if (p.es.metin === undefined && p.es.kod === undefined) return 'Kazanım sütunu bulunamadı. Başlık satırında “Kazanım” (ve isterseniz “Kazanım Kodu”) yazmalı.';
  if (!p.kayitlar.some(r => r.metin || r.kod)) return 'Dosyada kazanım satırı yok.';
  if (p.es.ders === undefined && !ayar.vd && !k12SinavListesi(p.kayitlar, ustBaslik(p))) return 'Ders bulunamadı. “Ders” sütunu ekleyin ya da dosyanın adına dersi yazın (ör. Matematik_9.xlsx).';
  return '';
}
// Dosya yükleme göstergesi: çubuk ve son 3 dosya (yükleniyor: mavi + dönen daire, yüklendi: yeşil ✓, yüklenemedi: kırmızı ✕)
const YK = {
  el: null, toplam: 0, satirlar: new Map(),
  ac(baslik, toplam, alt = 'Dosyalar yükleniyor, lütfen bekleyiniz…', yeniAsama = false) {
    if (this.el && yeniAsama) { this.el.querySelector('.yk-liste').innerHTML = ''; this.satirlar = new Map(); }
    if (!this.el) {
      this.el = document.createElement('div');
      this.el.className = 'yukle-panel'; this.el.setAttribute('role', 'status'); this.el.setAttribute('aria-live', 'polite');
      this.el.innerHTML = '<div class="yukle-kart"><div class="yk-bas"><h3></h3><span class="yk-sayi"></span></div><p class="yk-alt">Dosyalar yükleniyor, lütfen bekleyiniz…</p><div class="yk-cubuk"><div class="yk-dolu"></div></div><ul class="yk-liste"></ul></div>';
      document.body.appendChild(this.el);
      this.satirlar = new Map();
      this.el.querySelector('.yk-liste').innerHTML = '';
    }
    this.toplam = toplam;
    this.el.querySelector('h3').textContent = baslik;
    this.el.querySelector('.yk-alt').textContent = alt;
    this.ciz();
    return bekle();
  },
  /** İkinci aşama: okunan dosyalar programa işlenir (aynı pencerede, liste baştan). */
  isleme(toplam) { return this.ac(toplam > 1 ? `${toplam} dosya programa işleniyor` : 'Dosya programa işleniyor', toplam, 'Yüklenen dosyalar programa işleniyor, lütfen bekleyiniz…', true); },
  dosya(ad) {   // şu an yüklenen (uzun adlarda ayırt edici son kısım görünür)
    if (!this.el) return bekle();
    let li = this.satirlar.get(ad);
    if (!li) { li = document.createElement('li'); li.innerHTML = '<span class="yk-ikon" aria-hidden="true"></span><span class="ad"></span>'; li.querySelector('.ad').textContent = ad.length > 54 ? ad.slice(0, 14) + '…' + ad.slice(-39) : ad; this.el.querySelector('.yk-liste').appendChild(li); this.satirlar.set(ad, li); }
    li.className = 'suruyor'; li.title = ad + ' yükleniyor';
    li.querySelector('.yk-ikon').textContent = '';
    this.ciz();
    return bekle();
  },
  sonuc(ad, ok) {   // yüklendi / yüklenemedi
    if (!this.el) return;
    if (!this.satirlar.has(ad)) this.dosya(ad);
    const li = this.satirlar.get(ad);
    li.className = ok ? 'ok' : 'hata'; li.title = ad + (ok ? ' yüklendi' : ' yüklenemedi');
    li.querySelector('.yk-ikon').textContent = ok ? '✓' : '✕';
    this.ciz();
  },
  ciz() {
    const l = [...this.satirlar.values()];
    l.forEach((li, i) => { li.hidden = i < l.length - 3; });   // yalnızca son 3 satır
    const biten = l.filter(li => li.className !== 'suruyor').length, top = Math.max(this.toplam, l.length);
    this.el.querySelector('.yk-sayi').textContent = top ? `${Math.min(biten, top)} / ${top}` : '';
    this.el.querySelector('.yk-dolu').style.transform = `scaleX(${top ? Math.min(biten, top) / top : 0})`;
  },
  birak(ad) { const li = this.satirlar.get(ad); if (li) { li.remove(); this.satirlar.delete(ad); if (this.el) this.ciz(); } },   // satırı listeden çıkar
  kapat() { if (this.el) { this.el.remove(); this.el = null; this.satirlar = new Map(); } },
};
/** Rapor kartları eklendikçe göstergede dosyanın satırı yeşil ✓ ya da kırmızı ✕ olur. */
function izliKartlar() {
  const l = [];
  l.push = (...a) => { a.forEach(k => { const d = kartDosyasi(k); if (d) YK.sonuc(d[0], d[1]); }); return Array.prototype.push.apply(l, a); };
  return l;
}
/** Ekranın yenilenmesine fırsat verir (uzun işlerde sayfa donmuş görünmesin). */
const bekle = () => new Promise(r => setTimeout(r, 0));
/** Rapor kartından dosya adı ve sonucu: "dosya.pdf aktarıldı" → ['dosya.pdf', true] */
function kartDosyasi(k) { const m = /^(.*) (aktarıldı|aktarılamadı|tanınmadı|okunamadı|açılamadı|atlandı)$/.exec(k.baslik || ''); return m ? [m[1].replace(/ · .*$/, ''), m[2] === 'aktarıldı'] : null; }

async function hizliAktar(tur, girdiler, klasor) {
  const ogr = tur === 'ogrenci';
  const alanlar = ogr ? ALANLAR_OGRENCI : ALANLAR_KAZANIM;
  const elle = ogr ? ogrenciIceAktarElle : kazanimIceAktarElle;
  const kaynaklar = await dosyalariOku(girdiler, klasor ? tur : null);
  if (!kaynaklar.length) { sonucGoster([{ ok: false, baslik: 'Excel dosyası bulunamadı', detay: 'Seçtiğiniz yerde .xlsx uzantılı bir dosya yok.', ornek: tur }]); return; }
  const oncekiSiniflar = new Set(S.siniflar.map(c => c.id));
  const onceOgr = new Map(S.ogrenciler.map(o => [o.id, { sinifId: o.sinifId, kaynakId: o.kaynakId }]));   // sınıf değişikliklerini görmek için
  const oncekiDersler = new Set(S.kazanimlar.map(k => norm(k.ders)));
  const dosyalar = new Map();
  kaynaklar.forEach(k => { if (!dosyalar.has(k.yol)) dosyalar.set(k.yol, []); dosyalar.get(k.yol).push(k); });
  const kartlar = izliKartlar(), cikanlar = [];
  await YK.isleme(dosyalar.size);
  for (const [yol, sayfalar] of dosyalar) {
    await YK.dosya(sayfalar[0].dosya);
    const denemeler = sayfalar.map(k => { const p = otomatikParca(k, alanlar); const ayar = otoAyar(tur, p); return { p, ayar, hata: otoHata(tur, p, ayar) }; });
    const iyiler = denemeler.filter(d => !d.hata);
    const girdi = sayfalar[0].girdi;
    if (!iyiler.length) {
      kartlar.push({ ok: false, baslik: `${sayfalar[0].dosya} aktarılamadı`, detay: denemeler[0].hata, ornek: tur, elle: girdi ? () => elle([girdi], false) : null });
      continue;
    }
    const top = { eklendi: 0, guncellendi: 0, cikarildi: 0, subesiz: 0, noDegisen: 0, birlesen: [] };
    let k12 = null;
    for (const { p, ayar } of iyiler) {
      const k = kaynakKaydiAl(tur, p, ayar);
      const r = ogr ? ogrenciSatirlariUygula(p.kayitlar, ayar, k.id) : kazanimSatirlariUygula(p.kayitlar, ayar, k.id);
      if (r.k12) k12 = r.k12;
      top.eklendi += r.eklendi; top.guncellendi += r.guncellendi; top.subesiz += r.subesiz || 0;
      top.noDegisen += r.noDegisen || 0; top.birlesen.push(...(r.birlesen || []));
      if (ogr) top.cikarildi += sinifListesiniYenile(r.dokunulan, k.id);   // eski liste gider, yenisi gelir
      else cikanlar.push(...S.kazanimlar.filter(z => z.kaynakId === k.id && !r.dokunulan.has(z.id)));
      kaynakTaniticisiniSakla(k, p.handle).then(() => { kaydet(); ciz(); });
    }
    const birim = ogr ? 'öğrenci' : 'kazanım';
    const ozet = [top.eklendi && `${top.eklendi} ${birim} eklendi`, top.guncellendi && `${top.guncellendi} ${birim} güncellendi`, top.cikarildi && `${top.cikarildi} ${birim} yeni listede olmadığı için çıkarıldı`].filter(Boolean).join(', ') || 'Değişiklik yok';
    let hedef = '';
    if (ogr) {
      const ids = new Set(S.ogrenciler.filter(o => iyiler.some(d => kaynakBul(o.kaynakId)?.yol === d.p.yol)).map(o => o.sinifId));
      hedef = [...ids].map(sinifBul).filter(Boolean).sort(sinifSirala).map(c => sinifAdi(c)).join(', ');
      if (top.guncellendi || top.cikarildi) hedef += ' (liste yenilendi)';
    } else {
      hedef = [...new Set(S.kazanimlar.filter(z => iyiler.some(d => kaynakBul(z.kaynakId)?.yol === d.p.yol)).map(z => z.ders))].sort(cmpTr).join(', ');
    }
    const kart = { ok: true, baslik: `${sayfalar[0].dosya} aktarıldı`, detay: `${ozet}.${hedef ? ` ${ogr ? 'Sınıf' : 'Ders'}: ${hedef}.` : ''}` };
    const notlar = [];
    if (ogr) {
      if (listeNotu(top)) notlar.push(listeNotu(top));
      // Yeni listede şubesi değişen öğrenciler yeni sınıfına taşındı
      const yeniK = new Set(iyiler.map(d => S.kaynaklar.find(x => x.tur === 'ogrenci' && x.yol === d.p.yol && x.sayfa === d.p.sayfa)?.id).filter(Boolean));
      const tasinan = S.ogrenciler.filter(o => yeniK.has(o.kaynakId) && onceOgr.has(o.id) && onceOgr.get(o.id).sinifId !== o.sinifId);
      if (tasinan.length) notlar.push(`${tasinan.length} öğrencinin sınıfı değişmiş; yeni sınıfına taşındı (sınav sonuçları ve ödevleri korundu).`);
      // Önceki listelerde kalıp yeni listede olmayanlar
      const eskiK = new Set(S.ogrenciler.filter(o => yeniK.has(o.kaynakId) && onceOgr.get(o.id)?.kaynakId && !yeniK.has(onceOgr.get(o.id).kaynakId)).map(o => onceOgr.get(o.id).kaynakId));
      eskiK.forEach(id => {
        const k = kaynakBul(id), kalan = S.ogrenciler.filter(o => o.kaynakId === id).length;
        if (k && kalan) notlar.push(`Önceki liste “${k.dosya}” içinde yeni listede olmayan ${kalan} öğrenci kaldı. Artık kurumda değillerse Öğrenciler → Kayıtlı listeler'den o listeyi “Öğrencileri de sil” ile silebilirsin.`);
      });
    }
    if (top.subesiz) notlar.push(`${top.subesiz} öğrencinin şubesi yazmadığı için “Şubesiz” sınıfa kondu; Öğrenciler sekmesinden sınıfını değiştirebilirsin.`);
    if (notlar.length) kart.not = notlar.join(' ');
    if (k12) {
      const bagli = k12SinavlaraBagla();
      kart.not = `K12 sınav kazanım listesi tanındı: “${k12.ad}” (${k12.enBuyuk} soru). Dersler ${/^LGS_/.test(k12.duzen || '') ? 'LGS soru sırasından' : k12.duzen === 'ortaokul' ? 'kazanımların kelimelerinden (ortaokul dersleri)' : k12.duzen ? 'YKS soru sırasından' : 'kazanımların kelimelerinden'} bulundu.`
        + (bagli ? ` Adı “${k12.ad}” olan sınavın ${bagli} sorusu bu kazanımlara bağlandı.` : ` Sınavlar sekmesinde sınavın adını “${k12.ad}” yaparsan soruları bu kazanımlara kendiliğinden bağlanır.`);
    }
    kartlar.push(kart);
  }
  kaydet(); ciz();
  const yeniSiniflar = S.siniflar.filter(c => !oncekiSiniflar.has(c.id)).sort(sinifSirala);
  const yeniDersler = [...new Set(S.kazanimlar.filter(z => !oncekiDersler.has(norm(z.ders))).map(z => z.ders))].sort(cmpTr);
  const ek = ogr ? (yeniSiniflar.length ? `Yeni sınıf oluşturuldu: ${yeniSiniflar.map(c => sinifAdi(c)).join(', ')}` : '')
    : (yeniDersler.length ? `Yeni ders oluşturuldu: ${yeniDersler.join(', ')}` : '');
  if (ek) { const ilkIyi = kartlar.find(k => k.ok); if (ilkIyi) ilkIyi.not = ilkIyi.not ? ilkIyi.not + ' ' + ek + '.' : ek; }
  sonucGoster(kartlar);
  if (cikanlar.length) cikanlariSor(tur, cikanlar, 'Excel dosyası güncellendi.');
}
const ogrenciIceAktar = tekIslem(async (girdiler, klasor) => { const d = await karneleriAyir(girdiler); if (d.length) return hizliAktar('ogrenci', d, klasor); });
const kazanimIceAktar = tekIslem(async (girdiler, klasor) => { const d = await karneleriAyir(girdiler); if (d.length) return hizliAktar('kazanim', d, klasor); });

const anahtarIceAktar = tekIslem(anahtarIceAktarIc);
async function anahtarIceAktarIc(s, file) {
  let sayfalar;
  try { sayfalar = await excelOku(file); } catch (e) { sonucGoster([{ ok: false, baslik: `${file.name} açılamadı`, detay: 'Dosya bozuk olabilir ya da Excel dosyası değil.', ornek: 'anahtar' }]); return; }
  const rs = sayfalar.find(x => ayrintiRaporuMu(x.satirlar) >= 0);
  if (rs) {   // K12 Sınav Ayrıntı Raporu: seçili sınava uygulanır
    const r = ayrintiRaporuUygula(rs.satirlar, file.name, s);
    kaydet(); cizSinav();
    sonucGoster([{ ok: true, baslik: `${file.name} aktarıldı`, detay: `${r.soru} sorunun dersi, doğru cevabı ve kazanımı yüklendi: ${s.ad}.`, not: r.kzYeni ? `${r.kzYeni} kazanım programda yoktu, eklendi.` : '' }]);
    return;
  }
  const parcalar = sayfalar.map(x => otomatikParca({ dosya: file.name, yol: file.name, sayfa: x.sayfa, satirlar: x.satirlar }, ALANLAR_ANAHTAR));
  const p = parcalar.find(x => x.es.no !== undefined && (x.es.konu !== undefined || x.es.kazanim !== undefined || x.es.cevap !== undefined));
  if (!p) {
    sonucGoster([{ ok: false, baslik: `${file.name} aktarılamadı`, detay: 'Soru No sütunu ya da Konu / Kazanım Kodu / Cevap sütunlarından hiçbiri bulunamadı. Örnek cevap anahtarındaki başlıkları kullanın.', ornek: 'anahtar', elle: () => anahtarIceAktarElle(s, file) }]);
    return;
  }
  const r = anahtarUygula(s, p.kayitlar);
  kaydet(); cizSinav();
  const kart = { ok: true, baslik: `${file.name} aktarıldı`, detay: `${r.n} soru yüklendi: ${s.ad}.` };
  if (r.bulunamadi) kart.not = `${r.bulunamadi} sorunun kazanım kodu Kazanımlar listesinde yok. Kodlar saklandı: o kazanımları yüklediğinde sorulara kendiliğinden bağlanır.`;
  sonucGoster([kart]);
}
const sonucIceAktar = tekIslem(async fileList => { const d = await karneleriAyir(fileList); if (d.length) return sonucIceAktarIc(d.map(g => g.file)); });
async function sonucIceAktarIc(fileList) {
  const s = sinavBul(filtre.snSinav);
  if (!s) { sonucGoster([{ ok: false, baslik: 'Önce sınav seçin', detay: 'Sonuçlar hangi sınava ait? Yukarıdan sınavı seçip tekrar deneyin.' }]); return; }
  const kaynaklar = await dosyalariOku(fileList);
  if (!kaynaklar.length) return;
  const kartlar = izliKartlar();
  let toplam = 0;
  await YK.isleme(new Set(kaynaklar.map(k => k.dosya)).size);
  for (const k of kaynaklar) {
    await YK.dosya(k.dosya);
    const p = otomatikParca(k, ALANLAR_SONUC);
    if (p.es.no === undefined && p.es.adsoyad === undefined) {
      if (kaynaklar.length === 1) kartlar.push({ ok: false, baslik: `${k.dosya} aktarılamadı`, detay: '“Öğrenci No” ya da “Ad Soyad” sütunu bulunamadı.', ornek: 'sonuc', elle: () => sonucIceAktarElle([k.girdi]) });
      continue;
    }
    const r = sonucParcaUygula(s, p);
    if (!r.n) {
      kartlar.push({ ok: false, baslik: `${k.dosya} aktarılamadı`, detay: !r.soruSutunu && p.es.cevaplar === undefined ? 'Soru numarası sütunları (1, 2, 3…) bulunamadı ya da bu sınavın soru numaralarıyla uyuşmuyor.' : 'Dosyadaki öğrenciler programdaki öğrencilerle eşleşmedi. Öğrenci numaraları aynı olmalı.', ornek: 'sonuc', elle: () => sonucIceAktarElle([k.girdi]) });
      continue;
    }
    toplam += r.n;
    // Sonuçları girilen sınıfı ekranda aç
    const sayac = {};
    Object.keys(S.sonuclar[s.id] || {}).forEach(id => { const c = ogrenciBul(id)?.sinifId; if (c) sayac[c] = (sayac[c] || 0) + 1; });
    const enCok = Object.entries(sayac).sort((a, b) => b[1] - a[1])[0];
    if (enCok) filtre.snSinif = enCok[0];
    const kart = { ok: true, baslik: `${k.dosya} aktarıldı`, detay: `${r.n} öğrencinin sonucu girildi: ${s.ad}.` };
    const notlar = [];
    if (r.bulunamadi.length) notlar.push(`Programda bulunamayan ${r.bulunamadi.length} öğrenci atlandı: ${r.bulunamadi.slice(0, 5).join(', ')}${r.bulunamadi.length > 5 ? '…' : ''}`);
    if (r.anahtarsiz) notlar.push(`Dikkat: bazı soruların cevap anahtarı yok; bu sorulardaki şıklar yanlış sayıldı. Önce Sınavlar sekmesinden cevap anahtarını yükleyip sonuçları yeniden yükleyin.`);
    if (notlar.length) kart.not = notlar.join(' ');
    kartlar.push(kart);
  }
  kaydet(); ciz();
  sonucGoster(kartlar);
}

// ---------------------------------------------------------------------------
// Sonuç kartları (yeşil ✓ / kırmızı ✗) ve kutlama
// ---------------------------------------------------------------------------
let kartSayac = 0;
/** Dosya yüklemelerinin tek sayfalık raporu: önce okunanlar (yeşil), sonra okunamayanlar (kırmızı). PDF olarak kaydedilebilir. */
const DOSYA_KARTI = /(aktarıldı|aktarılamadı|tanınmadı|okunamadı|açılamadı|atlandı)$/;
function raporGoster(kartlar) {
  document.getElementById('raporPanel')?.remove();
  const okunan = kartlar.filter(k => k.ok), okunamayan = kartlar.filter(k => !k.ok);
  const dosyaSay = l => l.filter(k => DOSYA_KARTI.test(k.baslik)).length;
  const yuklenen = dosyaSay(okunan), yuklenemeyen = dosyaSay(okunamayan) || (yuklenen ? 0 : okunamayan.length);
  const zaman = new Date().toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const kutu = (k, i) => `<div class="rp-kutu ${k.ok ? 'rp-ok' : 'rp-hata'}">
      <div class="rp-ikon" aria-hidden="true">${k.ok ? '✓' : '✕'}</div>
      <div class="rp-govde"><b>${esc(k.baslik)}</b>
        ${k.detay ? `<div>${esc(k.detay)}</div>` : ''}${k.html || ''}
        ${k.not ? `<div class="rp-not">${esc(k.not)}</div>` : ''}
        ${!k.ok && (k.ornek || k.elle) ? `<div class="rp-eylem no-print">
          ${k.ornek ? `<button type="button" class="btn small" data-rp-ornek="${i}">Örnek Excel indir</button>` : ''}
          ${k.elle ? `<button type="button" class="btn small" data-rp-elle="${i}">Sütunları elle eşleştir</button>` : ''}</div>` : ''}
      </div></div>`;
  const icerik = `
    <div class="rp-bas"><div><h2>Dosya yükleme raporu</h2><p class="rp-zaman">${zaman}</p></div></div>
    <div class="rp-ozet" aria-label="Dosya sayıları">
      <div class="rp-say toplam"><span class="rp-say-ikon" aria-hidden="true">≡</span><span><b>${yuklenen + yuklenemeyen}</b>Toplam</span></div>
      <div class="rp-say ok"><span class="rp-say-ikon" aria-hidden="true">✓</span><span><b>${yuklenen}</b>Yüklenen</span></div>
      <div class="rp-say hata"><span class="rp-say-ikon" aria-hidden="true">✕</span><span><b>${yuklenemeyen}</b>Yüklenemeyen</span></div>
    </div>
    ${okunamayan.length ? `<h3 class="rp-bolum hata">Yüklenemeyen dosyalar</h3>${okunamayan.map(k => kutu(k, kartlar.indexOf(k))).join('')}` : ''}
    ${okunan.length ? `<h3 class="rp-bolum ok">Yüklenen dosyalar</h3>${okunan.map(k => kutu(k, kartlar.indexOf(k))).join('')}` : ''}`;
  const p = document.createElement('div');
  p.id = 'raporPanel';
  p.className = 'rapor-panel no-print';
  p.setAttribute('role', 'dialog');
  p.setAttribute('aria-modal', 'true');
  p.setAttribute('aria-label', 'Dosya yükleme raporu');
  p.innerHTML = `<div class="rapor-kart">${icerik}
    <div class="rp-dugmeler"><button type="button" class="btn" data-rp-pdf>PDF olarak kaydet</button><button type="button" class="btn primary" data-rp-kapat>Kapat</button></div></div>`;
  const kapat = () => { p.remove(); document.removeEventListener('keydown', esc_); };
  const esc_ = e => { if (e.key === 'Escape') kapat(); };
  document.addEventListener('keydown', esc_);
  p.addEventListener('click', e => {
    if (e.target === p || e.target.closest('[data-rp-kapat]')) return kapat();
    if (e.target.closest('[data-rp-pdf]')) return yazdir(`<div class="rapor-yazdir">${icerik}</div>`, `Dosya Yükleme Raporu - ${tarihTr(bugun())}`);
    const o = e.target.closest('[data-rp-ornek]'); if (o) return ornekExcelIndir(kartlar[+o.dataset.rpOrnek].ornek);
    const el = e.target.closest('[data-rp-elle]'); if (el) { kapat(); kartlar[+el.dataset.rpElle].elle(); }
  });
  document.body.appendChild(p);
  p.querySelector('[data-rp-kapat]').focus();
  if (okunan.length && !okunamayan.length) kutla();
}
const bekleyenKartlar = [];
function sonucGoster(kartlar) {
  if (bekleyenKartlar.length) kartlar = [...bekleyenKartlar.splice(0), ...kartlar];
  YK.kapat();
  if (!kartlar.length) return;
  if (kartlar.some(k => DOSYA_KARTI.test(k.baslik))) { raporGoster(kartlar); return; }
  const alan = $('#sonucKartlar');
  kartlar.forEach(k => {
    const id = 'sk' + (++kartSayac);
    const el = document.createElement('div');
    el.className = 'sk ' + (k.ok ? 'sk-ok' : 'sk-hata');
    el.id = id;
    el.setAttribute('role', k.ok ? 'status' : 'alert');
    el.innerHTML = `<div class="sk-ikon" aria-hidden="true">${k.ok ? '✓' : '✕'}</div>
      <div class="sk-govde"><b>${esc(k.baslik)}</b>
        ${k.detay ? `<div>${esc(k.detay)}</div>` : ''}${k.html || ''}
        ${k.not ? `<div class="sk-not">${esc(k.not)}</div>` : ''}
        <div class="sk-eylem">
          ${!k.ok && k.ornek ? `<button type="button" class="btn small" data-sk-ornek="${k.ornek}">Örnek Excel indir</button>` : ''}
          ${k.elle ? '<button type="button" class="btn small" data-sk-elle>Sütunları elle eşleştir</button>' : ''}
        </div></div>
      <button type="button" class="sk-kapat" aria-label="Kapat">×</button>`;
    el.querySelector('.sk-kapat').onclick = () => el.remove();
    const ornek = el.querySelector('[data-sk-ornek]');
    if (ornek) ornek.onclick = () => ornekExcelIndir(k.ornek);
    const elleBtn = el.querySelector('[data-sk-elle]');
    if (elleBtn) elleBtn.onclick = () => { el.remove(); k.elle(); };
    alan.appendChild(el);
    if (k.ok) setTimeout(() => el.remove(), 7000);
  });
  if (kartlar.some(k => k.ok) && !kartlar.some(k => !k.ok)) kutla();
}
function kutla() {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const renkler = ["#1f4fb6", "#5b8def", "#0f1f3d", "#c9a227", "#9aa6bb", "#12805c"];
  const kap = document.createElement('div');
  kap.className = 'konfeti';
  for (let i = 0; i < 28; i++) {
    const c = document.createElement('i');
    c.style.left = (10 + Math.random() * 80) + '%';
    c.style.background = renkler[i % renkler.length];
    c.style.animationDelay = (Math.random() * 0.25) + 's';
    c.style.setProperty('--x', (Math.random() * 160 - 80) + 'px');
    c.style.setProperty('--r', (Math.random() * 540 - 270) + 'deg');
    kap.appendChild(c);
  }
  document.body.appendChild(kap);
  setTimeout(() => kap.remove(), 1800);
}

// ---------------------------------------------------------------------------
// Kayıtlı listeyi güncelle / sil
// ---------------------------------------------------------------------------
async function kaynakGuncelle(id, sessiz = false) {
  const k = kaynakBul(id);
  if (!k) return null;
  let girdi = null;
  const h = await taniticiOku(k.id);
  if (h) {
    try {
      let izin = await h.queryPermission({ mode: 'read' });
      if (izin !== 'granted') izin = await h.requestPermission({ mode: 'read' });
      if (izin === 'granted') girdi = { file: await h.getFile(), yol: k.yol, handle: h };
    } catch (e) {
      // Dosya taşınmış veya silinmiş olabilir
      if (!sessiz) toast(`“${k.dosya}” kayıtlı yerinde bulunamadı. Dosyayı yeniden seçin.`, 4000);
    }
  }
  if (!girdi) {
    if (sessiz) return { atlandi: true };
    if (!h) toast(`Güncel “${k.dosya}” dosyasını seçin.`, 4000);
    girdi = await tekDosyaSec();
    if (!girdi) return null;
  }
  let sayfalar;
  try { sayfalar = await excelOku(girdi.file); } catch (e) { toast(`${girdi.file.name} okunamadı.`); return null; }
  const sayfa = sayfalar.find(x => x.sayfa === k.sayfa) || sayfalar[0];
  if (!sayfa) { toast('Dosyada veri bulunamadı.'); return null; }
  const kayitlar = kaynakSatirlari(k, sayfa.satirlar);
  const oncekiSiniflar = new Set(S.siniflar.map(c => c.id));
  const oncekiDersler = new Set(S.kazanimlar.map(z => norm(z.ders)));
  const r = k.tur === 'ogrenci' ? ogrenciSatirlariUygula(kayitlar, k.ayar, k.id) : kazanimSatirlariUygula(kayitlar, k.ayar, k.id);
  k.guncelleme = new Date().toISOString();
  if (girdi.handle && girdi.handle !== h) { await kaynakTaniticisiniSakla(k, girdi.handle); k.dosya = girdi.file.name; }
  if (k.tur === 'ogrenci') r.cikarildi = sinifListesiniYenile(r.dokunulan, k.id);   // eski liste gider, yenisi gelir
  const cikanlar = k.tur === 'ogrenci' ? [] : S.kazanimlar.filter(z => z.kaynakId === k.id && !r.dokunulan.has(z.id));
  kaydet(); ciz();
  const yeniSiniflar = S.siniflar.filter(c => !oncekiSiniflar.has(c.id)).sort(sinifSirala);
  const yeniDersler = [...new Set(S.kazanimlar.filter(z => !oncekiDersler.has(norm(z.ders))).map(z => z.ders))].sort(cmpTr);
  const ekHtml = (yeniSiniflar.length ? `<p><b>Sistemde olmayan ${yeniSiniflar.length} sınıf otomatik oluşturuldu:</b> ${yeniSiniflar.map(c => esc(sinifAdi(c))).join(', ')}</p>` : '')
    + (yeniDersler.length ? `<p><b>Sistemde olmayan ${yeniDersler.length} ders otomatik oluşturuldu:</b> ${yeniDersler.map(esc).join(', ')}</p>` : '');
  if (!sessiz) cikanlariSor(k.tur, cikanlar, `“${k.dosya}” güncellendi: ` + ozetMetni(r, k.tur === 'ogrenci' ? 'öğrenci' : 'kazanım') + (r.cikarildi ? ` ${r.cikarildi} öğrenci yeni listede olmadığı için çıkarıldı.` : '') + (k.tur === 'ogrenci' && listeNotu(r) ? ' ' + listeNotu(r) : ''), ekHtml);
  return { ...r, cikanlar };
}
const tumunuGuncelle = tekIslem(tumunuGuncelleIc);
async function tumunuGuncelleIc(tur) {
  const liste = S.kaynaklar.filter(k => k.tur === tur);
  let n = 0, atlanan = 0;
  const cikanlar = [];
  for (const k of liste) {
    const r = await kaynakGuncelle(k.id, true);
    if (!r || r.atlandi) { atlanan++; continue; }
    n++;
    cikanlar.push(...r.cikanlar);
  }
  cikanlariSor(tur, cikanlar, `${n} liste güncellendi.${atlanan ? ` ${atlanan} liste kayıtlı yerinden okunamadı; onları tek tek “Güncelle” ile dosya seçerek güncelleyin.` : ''}`);
}
function kaynakSilDialog(id) {
  const k = kaynakBul(id);
  if (!k) return;
  const ogr = k.tur === 'ogrenci';
  const kayitlar = ogr ? S.ogrenciler.filter(o => o.kaynakId === id) : S.kazanimlar.filter(z => z.kaynakId === id);
  dialogAc('Listeyi sil', `<p><b>${esc(k.dosya)}</b> <span class="muted">· ${esc(k.sayfa)}</span></p>
    <p>Bu listeden gelen <b>${kayitlar.length} ${ogr ? 'öğrenci' : 'kazanım'}</b> var.</p>
    <p class="muted small">${ogr ? 'Öğrencilerle birlikte sınav sonuçları ve ödev planları da silinir; boş kalan sınıflar kaldırılır.' : 'Kazanımlarla birlikte sınav sorularındaki bu kazanım eşleşmeleri boşalır.'} Excel dosyanız bilgisayarınızda olduğu gibi kalır.</p>`, [
    { ad: 'Vazgeç' },
    { ad: 'Yalnız listeyi unut, kayıtlar kalsın', tikla: () => { kaynakKaydiniKaldir(id); toast('Liste kaydı kaldırıldı; kayıtlar programda kaldı.'); } },
    { ad: `${ogr ? 'Öğrencileri' : 'Kazanımları'} de sil`, danger: true, tikla: () => {
      ogr ? ogrencileriSil(kayitlar.map(x => x.id)) : kazanimlariSil(kayitlar.map(x => x.id));
      kaynakKaydiniKaldir(id);
      toast(`${kayitlar.length} ${ogr ? 'öğrenci' : 'kazanım'} silindi.`);
    } },
  ]);
}
function kaynakKaydiniKaldir(id) {
  S.kaynaklar = S.kaynaklar.filter(k => k.id !== id);
  S.ogrenciler.forEach(o => { if (o.kaynakId === id) delete o.kaynakId; });
  S.kazanimlar.forEach(z => { if (z.kaynakId === id) delete z.kaynakId; });
  taniticiSil(id);
  kaydet(); ciz();
}
function kaynakListesiHtml(tur) {
  const liste = S.kaynaklar.filter(k => k.tur === tur).sort((a, b) => cmpTr(a.yol, b.yol));
  if (!liste.length) return '';
  const ogr = tur === 'ogrenci';
  const zaman = iso => new Date(iso).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  return `<div class="card">
    <div class="kaynak-baslik"><h2>Yüklenen Excel listeleri <span class="muted small">(${liste.length})</span></h2>
      <button class="btn small" data-kaynak-tumu="${tur}">Tümünü güncelle</button></div>
    <p class="muted small">Excel dosyasında değişiklik yaptıysanız <b>Güncelle</b>'ye basın: ${ogr ? 'yeni öğrenciler eklenir, değişenler düzeltilir, listeden çıkanlar size sorularak silinir' : 'yeni kazanımlar eklenir, değişenler düzeltilir'}.</p>
    <div class="tablewrap"><table>
      <tr><th>Dosya</th><th>${ogr ? 'Sınıf' : 'Ders / sınıf'}</th><th class="sag">${ogr ? 'Öğrenci' : 'Kazanım'}</th><th>Son güncelleme</th><th></th></tr>
      ${liste.map(k => {
        const kayit = ogr ? S.ogrenciler.filter(o => o.kaynakId === k.id) : S.kazanimlar.filter(z => z.kaynakId === k.id);
        const hedef = ogr
          ? [...new Set(kayit.map(o => o.sinifId))].map(sinifBul).filter(Boolean).sort(sinifSirala).map(c => sinifAdi(c)).join(', ')
          : [...new Set(kayit.map(z => `${z.ders}${z.seviye ? ' ' + z.seviye : ''}`))].sort(cmpTr).join(', ');
        return `<tr>
          <td><b>${esc(k.dosya)}</b>${k.sayfa ? ` <span class="muted small">· ${esc(k.sayfa)}</span>` : ''}
            <div class="kz-meta">${esc(k.yol)} · ${k.yolKayitli ? '<span class="chip green">dosya yolu kayıtlı</span>' : '<span class="chip">güncellerken dosya seçilir</span>'}</div></td>
          <td class="small">${esc(hedef || '—')}</td>
          <td class="sag">${kayit.length}</td>
          <td class="small" style="white-space:nowrap">${zaman(k.guncelleme)}</td>
          <td style="white-space:nowrap"><button class="btn small" data-kaynak-guncelle="${k.id}">Güncelle</button>
            <button class="btn small danger" data-kaynak-sil="${k.id}">Sil</button></td></tr>`;
      }).join('')}
    </table></div></div>`;
}
