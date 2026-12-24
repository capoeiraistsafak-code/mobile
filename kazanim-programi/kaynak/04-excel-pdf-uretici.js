/* Kritik Kazanım Takip · Örnek dosyalar, renkli Excel ve PDF üreticisi
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// Öğretici örnek Excel dosyaları
// Hepsi birbirine uyumludur: 9-A öğrencileri, 9. sınıf kazanımları, bu kazanımlara bağlı
// 6 soruluk cevap anahtarı ve aynı öğrencilerin sonuçları. Üstteki açıklama satırlarını
// program okumaz; başlık satırı otomatik bulunur.
// ---------------------------------------------------------------------------
const ORNEK_EXCELLER = {
  ogrenci: {
    dosya: 'Ornek_Ogrenci_Listesi_9-A.xlsx',
    sayfa: 'Öğrenciler',
    baslik: 'ÖĞRENCİ LİSTESİ – ÖRNEK DOSYA',
    aciklama: [
      'Nasıl doldurulur: Aşağıdaki örnek öğrencileri silip kendi öğrencilerinizi aynı sütunlara yazın. Her satır bir öğrencidir.',
      'Sınıf/Şube sütununa 9-A, 10-B, 11-C gibi yazın (9A da olur). Mezun öğrenciler için “Mezun” yazın.',
      'Kurum sütununa şunlardan birini yazın: Okul Ortaokul, Okul Lise, Kurs Ortaokul, Kurs Lise, Kurs Mezun.',
      'Başlık satırını (Öğrenci No, Adı, Soyadı…) değiştirmeyin. Yüklemek için: Öğrenciler → Excel\'den öğrenci yükle.',
    ],
    basliklar: ['Öğrenci No', 'Adı', 'Soyadı', 'Sınıf/Şube', 'Kurum'],
    satirlar: [
      ['901', 'Elif', 'Yılmaz', '9-A', 'Okul Lise'],
      ['902', 'Mehmet Ali', 'Kaya', '9-A', 'Okul Lise'],
      ['903', 'Zeynep', 'Demir', '9-A', 'Okul Lise'],
    ],
    genislik: [12, 14, 14, 12, 16],
  },
  kazanim: {
    dosya: 'Ornek_Kazanim_Listesi_9.xlsx',
    sayfa: 'Kazanımlar',
    baslik: 'KAZANIM LİSTESİ – ÖRNEK DOSYA',
    aciklama: [
      'Nasıl doldurulur: Her satır bir kazanımdır. K12\'den aldığınız kazanım listesini aynı sütunlara koyabilirsiniz; sütun adları biraz farklıysa program aktarırken eşleştirmeyi gösterir.',
      'Kazanım Kodu, cevap anahtarında soruyu kazanıma bağlamak için kullanılır. Konu sütunu, konu analizinde ve “hangi konudan soru çözmeli” önerisinde görünür.',
      'Sınıf sütununa yalnızca sayı yazın (5–12) veya “Mezun”. Aşağıdaki satırlar örnektir; resmî kazanım metinleri için K12 listenizi kullanın.',
      'Yüklemek için: Kazanımlar → Excel\'den kazanım yükle.',
    ],
    basliklar: ['Kazanım Kodu', 'Ders', 'Sınıf', 'Ünite', 'Konu', 'Kazanım'],
    satirlar: [
      ['T.9.3.1', 'Türkçe', '9', 'Okuma', 'Paragraf', 'Metnin konusunu ve ana fikrini belirler.'],
      ['T.9.3.2', 'Türkçe', '9', 'Okuma', 'Sözcükte Anlam', 'Sözcüklerin metindeki anlamlarını belirler.'],
      ['T.9.4.1', 'Türkçe', '9', 'Dil Bilgisi', 'Ses Bilgisi', 'Metindeki ses olaylarını belirler.'],
      ['M.9.1.1.1', 'Matematik', '9', 'Mantık', 'Önermeler', 'Önermeyi ve önermenin doğruluk değerini açıklar.'],
      ['M.9.1.2.1', 'Matematik', '9', 'Kümeler', 'Kümelerde Temel Kavramlar', 'Kümelerle ilgili temel kavramları açıklar.'],
      ['M.9.2.1.1', 'Matematik', '9', 'Denklemler ve Eşitsizlikler', 'Sayı Kümeleri', 'Sayı kümelerini birbiriyle ilişkilendirir.'],
    ],
    genislik: [13, 12, 7, 26, 26, 60],
  },
  anahtar: {
    dosya: 'Ornek_Cevap_Anahtari.xlsx',
    sayfa: 'Cevap Anahtarı',
    baslik: 'CEVAP ANAHTARI VE SORU–KONU EŞLEŞMESİ – ÖRNEK DOSYA',
    aciklama: [
      'Nasıl doldurulur: Her satır sınavdaki bir sorudur. Soru No 1\'den başlayarak sırayla yazılır.',
      'Konu yazmanız konu analizi için yeterlidir. Kazanım Kodu isteğe bağlıdır; yazarsanız Kazanımlar listesindeki kodla aynı olmalıdır.',
      'Cevap sütununa doğru şıkkı yazın (A, B, C, D veya E). Sonuçlarda öğrencinin şıkkı bu cevapla karşılaştırılır.',
      'Yüklemek için: Sınavlar → sınavı seçin (yoksa Yeni sınav) → Excel\'den cevap anahtarı yükle.',
    ],
    basliklar: ['Soru No', 'Ders', 'Konu', 'Kazanım Kodu', 'Cevap'],
    satirlar: [
      ['1', 'Türkçe', 'Paragraf', 'T.9.3.1', 'B'],
      ['2', 'Türkçe', 'Paragraf', 'T.9.3.1', 'D'],
      ['3', 'Türkçe', 'Sözcükte Anlam', 'T.9.3.2', 'A'],
      ['4', 'Matematik', 'Önermeler', 'M.9.1.1.1', 'C'],
      ['5', 'Matematik', 'Kümelerde Temel Kavramlar', 'M.9.1.2.1', 'E'],
      ['6', 'Matematik', 'Sayı Kümeleri', 'M.9.2.1.1', 'A'],
    ],
    genislik: [9, 12, 26, 14, 8],
  },
  konu: {
    dosya: 'Ornek_Konu_Listesi_9.xlsx',
    sayfa: 'Konular',
    baslik: 'KONU LİSTESİ (MEB DERS KİTAPLARINA GÖRE) – ÖRNEK DOSYA',
    aciklama: [
      'Nasıl doldurulur: Her satır bir konudur. MEB ders kitabındaki konuları kitaptaki sırayla yazın.',
      'Ders ve Sınıf sütunlarını her satıra yazın (sayfanın adı “Matematik 9” gibiyse boş da bırakabilirsiniz). Ünite boş bırakılırsa bir üstteki ünite kullanılır.',
      'Program kazanımları bu konularla kendiliğinden eşleştirir; eşleşmeyenleri Etüt sekmesinden elle seçebilirsiniz.',
      'Yüklemek için: Etüt → Excel\'den konu listesi yükle. Aynı ders ve sınıfı yeniden yüklerseniz eski liste yenisiyle değişir.',
    ],
    basliklar: ['Ders', 'Sınıf', 'Ünite', 'Konu'],
    satirlar: [
      ['Türkçe', '9', 'Sözcük Bilgisi', 'Sözcükte Anlam'],
      ['Türkçe', '9', 'Okuma', 'Metni Anlama ve Ana Fikir'],
      ['Türkçe', '9', 'Okuma', 'Söz Sanatları'],
      ['Matematik', '9', 'Mantık', 'Mantık ve Önermeler'],
      ['Matematik', '9', 'Kümeler', 'Kümeler'],
      ['Matematik', '9', 'Sayılar', 'Bölünebilme Kuralları'],
      ['Matematik', '9', 'Problemler', 'Problemler'],
      ['Fizik', '9', 'Fizik Bilimine Giriş', 'Fizik Bilimine Giriş'],
      ['Fizik', '9', 'Madde ve Özellikleri', 'Madde ve Özellikleri'],
      ['Fizik', '9', 'Hareket ve Kuvvet', 'Hareket ve Kuvvet'],
    ],
    genislik: [14, 8, 24, 34],
  },
  sonuc: {
    dosya: 'Ornek_Sinav_Sonuclari.xlsx',
    sayfa: 'Sonuçlar',
    baslik: 'SINAV SONUÇLARI – ÖRNEK DOSYA',
    aciklama: [
      'Nasıl doldurulur: Her satır bir öğrencidir. 1, 2, 3… sütunları soru numaralarıdır; öğrencinin işaretlediği şıkkı yazın (A–E).',
      'Boş bıraktığı soruyu boş bırakın. Şık yerine D (doğru), Y (yanlış) veya B (boş) da yazabilirsiniz.',
      'Öğrenci No, programdaki öğrenci numarasıyla aynı olmalıdır; numara yoksa Ad Soyad ile eşleştirilir.',
      'Yüklemek için: Sonuç Girişi → sınavı seçin → Excel\'den sonuç yükle.',
    ],
    basliklar: ['Öğrenci No', 'Ad Soyad', '1', '2', '3', '4', '5', '6'],
    satirlar: [
      ['901', 'Elif Yılmaz', 'B', 'D', 'A', 'C', 'E', 'A'],
      ['902', 'Mehmet Ali Kaya', 'B', 'A', 'A', '', 'E', 'C'],
      ['903', 'Zeynep Demir', 'C', 'D', 'B', 'C', 'A', ''],
    ],
    genislik: [12, 20, 5, 5, 5, 5, 5, 5],
  },
};
// --- Renkli Excel: başlıklar renkli, satırlar çizgili ve kenarlıklı (kütüphanesiz, küçük bir xlsx yazıcı) ---
const CRC_TABLO = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC_TABLO[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
/** Sıkıştırmasız zip: [{ad, veri}] → Uint8Array */
function zipYap(dosyalar) {
  const enc = new TextEncoder(), parca = [], merkez = [];
  let ofs = 0;
  for (const f of dosyalar) {
    const ad = enc.encode(f.ad), v = enc.encode(f.veri), crc = crc32(v);
    const h = new DataView(new ArrayBuffer(30));
    [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [12, 0x21, 2], [14, crc, 4], [18, v.length, 4], [22, v.length, 4], [26, ad.length, 2]]
      .forEach(([o, x, n]) => n === 4 ? h.setUint32(o, x, true) : h.setUint16(o, x, true));
    parca.push(new Uint8Array(h.buffer), ad, v);
    const m = new DataView(new ArrayBuffer(46));
    [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [14, 0x21, 2], [16, crc, 4], [20, v.length, 4], [24, v.length, 4], [28, ad.length, 2], [42, ofs, 4]]
      .forEach(([o, x, n]) => n === 4 ? m.setUint32(o, x, true) : m.setUint16(o, x, true));
    merkez.push(new Uint8Array(m.buffer), ad);
    ofs += 30 + ad.length + v.length;
  }
  const mb = merkez.reduce((a, x) => a + x.length, 0);
  const son = new DataView(new ArrayBuffer(22));
  son.setUint32(0, 0x06054b50, true); son.setUint16(8, dosyalar.length, true); son.setUint16(10, dosyalar.length, true); son.setUint32(12, mb, true); son.setUint32(16, ofs, true);
  const hepsi = [...parca, ...merkez, new Uint8Array(son.buffer)];
  const out = new Uint8Array(hepsi.reduce((a, x) => a + x.length, 0));
  let p = 0; hepsi.forEach(x => { out.set(x, p); p += x.length; });
  return out;
}
const xmlEsc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
/** İki rengi karıştırır (#rrggbb, oran 0–1: ikinci renkten ne kadar). */
function renkKaris(a, b, oran) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * oran).toString(16).padStart(2, '0')).join('');
}
const sutunHarf = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
/** sayfalar: [{ad, baslik, aciklama:[], basliklar:[], satirlar:[[...] | {bant:'…'}], genislik:[], renk:'#rrggbb'}] → xlsx baytları */
function renkliExcel(sayfalar) {
  const fontlar = ['<font><sz val="11"/><name val="Calibri"/><family val="2"/></font>'], dolgular = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'];
  const kenarlar = ['<border><left/><right/><top/><bottom/><diagonal/></border>'], xfler = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'];
  const bul = (l, x) => { let i = l.indexOf(x); if (i < 0) { l.push(x); i = l.length - 1; } return i; };
  const argb = h => 'FF' + h.slice(1).toUpperCase();
  let onayVar = false; // en az bir onay kutusu (Excel 2024 hücre checkbox'ı) var mı?
  const ONAY_EXT = '<extLst><ext uri="{C7286773-470A-42A8-94C5-96B5CB345126}" xmlns:xfpb="http://schemas.microsoft.com/office/spreadsheetml/2022/featurepropertybag"><xfpb:xfComplement i="0"/></ext></extLst>';
  const stil = ({ kalin, italik, boy = 11, renk = '#333333', dolgu, kenar, kaydir, yatay, dikey = 'center', onay }) => {
    const f = bul(fontlar, `<font>${kalin ? '<b/>' : ''}${italik ? '<i/>' : ''}<sz val="${boy}"/><color rgb="${argb(renk)}"/><name val="Calibri"/><family val="2"/></font>`);
    const d = dolgu ? bul(dolgular, `<fill><patternFill patternType="solid"><fgColor rgb="${argb(dolgu)}"/><bgColor indexed="64"/></patternFill></fill>`) : 0;
    const k = kenar ? bul(kenarlar, `<border>${['left', 'right', 'top', 'bottom'].map(y => `<${y} style="thin"><color rgb="${argb(kenar)}"/></${y}>`).join('')}<diagonal/></border>`) : 0;
    if (onay) onayVar = true;
    return bul(xfler, `<xf numFmtId="0" fontId="${f}" fillId="${d}" borderId="${k}" xfId="0" applyFont="1"${d ? ' applyFill="1"' : ''}${k ? ' applyBorder="1"' : ''} applyAlignment="1"><alignment vertical="${dikey}"${yatay ? ` horizontal="${yatay}"` : ''}${kaydir ? ' wrapText="1"' : ''}/>${onay ? ONAY_EXT : ''}</xf>`);
  };
  const adlar = new Set();
  const sayfaXml = sayfalar.map(sy => {
    const n = Math.max(sy.basliklar.length, 1), son = sutunHarf(n - 1), renk = sy.renk || '#E07A8B';
    const koyu = renkKaris(renk, '#000000', 0.18), acik = renkKaris(renk, '#ffffff', 0.9), cizgi = renkKaris(renk, '#ffffff', 0.95), bantR = renkKaris(renk, '#ffffff', 0.72), kenar = renkKaris(renk, '#ffffff', 0.55);
    const sBaslik = stil({ kalin: true, boy: 16, renk: '#ffffff', dolgu: renk, dikey: 'center' });
    const sAcik = stil({ italik: true, boy: 10, renk: '#4a4a4a', dolgu: acik, kaydir: true });
    const sSutun = stil({ kalin: true, renk: '#ffffff', dolgu: koyu, kenar: koyu, yatay: 'center', kaydir: true });
    const sBant = stil({ kalin: true, boy: 12, renk: koyu, dolgu: bantR, kenar });
    // Her sütun için (çift/tek bant) hizalamalı hücre stilleri; sy.hizala ile sütun bazında yatay hizalama.
    const hiz = sy.hizala || [];
    const sHucreC = Array.from({ length: n }, (_, c) => [stil({ kenar, kaydir: true, yatay: hiz[c] || '' }), stil({ kenar, kaydir: true, dolgu: cizgi, yatay: hiz[c] || '' })]);
    // Onay kutusu stilleri yalnızca gerçekten bir {onay} hücresi varsa üretilir (yoksa boşuna FeaturePropertyBag eklenmesin).
    let sTikCache = null;
    const sTik = b => { if (!sTikCache) sTikCache = [stil({ kenar, yatay: 'center', onay: true }), stil({ kenar, dolgu: cizgi, yatay: 'center', onay: true })]; return sTikCache[b]; };
    const toplamGen = (sy.genislik || []).reduce((a, x) => a + x, 0) || n * 14;
    const satirlar = [], birlestir = [];
    let r = 0;
    const hucre = (c, v, st) => `<c r="${sutunHarf(c)}${r}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${xmlEsc(v)}</t></is></c>`;
    const onayHucre = (c, on, st) => `<c r="${sutunHarf(c)}${r}" s="${st}" t="b"><v>${on ? 1 : 0}</v></c>`;
    // Veri hücresi: değer {onay:bool} ise checkbox, değilse metin.
    const veriHucre = (c, v, b) => (v && typeof v === 'object' && 'onay' in v) ? onayHucre(c, !!v.onay, sTik(b)) : hucre(c, v == null ? '' : v, sHucreC[c][b]);
    const satir = (icerik, ht) => satirlar.push(`<row r="${r}"${ht ? ` ht="${ht}" customHeight="1"` : ''}>${icerik}</row>`);
    const tumSatir = (v, st, ht) => { r++; satir(hucre(0, v, st) + Array.from({ length: n - 1 }, (_, i) => `<c r="${sutunHarf(i + 1)}${r}" s="${st}"/>`).join(''), ht); if (n > 1) birlestir.push(`A${r}:${son}${r}`); };
    tumSatir(sy.baslik, sBaslik, 30);
    (sy.aciklama || []).forEach(a => tumSatir(a, sAcik, Math.max(18, 14 * Math.ceil(String(a).length / Math.max(30, toplamGen * 1.05)) + 4)));
    r++; satir('', 8);
    r++; satir(sy.basliklar.map((b, c) => hucre(c, b, sSutun)).join(''), 24);
    const donmaSatiri = r;
    let z = 0;
    (sy.satirlar || []).forEach(x => {
      if (x && !Array.isArray(x) && x.bant !== undefined) { tumSatir(x.bant, sBant, 22); z = 0; return; }
      if (Array.isArray(x)) { r++; satir(Array.from({ length: n }, (_, c) => veriHucre(c, x[c], z % 2)).join('')); z++; return; }
      // Konu bloğu: üst satır konu + ilk kazanım; alt satırlar yalnız kazanım; sol sütunlar dikey birleşir.
      const b = z % 2, alt = x.alt || [], kazSut = n - 1;
      r++; satir(x.h.map((v, c) => veriHucre(c, v, b)).join(''));
      const ustSatir = r;
      alt.forEach(txt => { r++; satir(Array.from({ length: n }, (_, c) => hucre(c, c === kazSut ? txt : '', sHucreC[c][b])).join('')); });
      if (r > ustSatir) (x.dikSut || []).forEach(c => birlestir.push(`${sutunHarf(c)}${ustSatir}:${sutunHarf(c)}${r}`));
      z++;
    });
    let ad = String(sy.ad || 'Sayfa').replace(/[\[\]:*?\/\\]/g, ' ').slice(0, 31).trim() || 'Sayfa';
    for (let i = 2; adlar.has(ad); i++) ad = ad.slice(0, 28) + ' ' + i;
    adlar.add(ad);
    const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheetPr><tabColor rgb="${argb(renk)}"/></sheetPr>
<sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="${donmaSatiri}" topLeftCell="A${donmaSatiri + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="15"/>
<cols>${(sy.genislik || []).map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>
<sheetData>${satirlar.join('')}</sheetData>
${birlestir.length ? `<mergeCells count="${birlestir.length}">${birlestir.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}
${(sy.dogrulama && r > donmaSatiri) ? `<dataValidations count="1"><dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="0" promptTitle="İşlendi" prompt="Listeden seçin ya da elle Evet / Hayır yazın" sqref="${sutunHarf(sy.dogrulama.sut)}${donmaSatiri + 1}:${sutunHarf(sy.dogrulama.sut)}${r}"><formula1>&quot;${sy.dogrulama.secenekler.join(',')}&quot;</formula1></dataValidation></dataValidations>` : ''}
<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>
</worksheet>`;
    return { ad, xml };
  });
  const stiller = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="${fontlar.length}">${fontlar.join('')}</fonts><fills count="${dolgular.length}">${dolgular.join('')}</fills>
<borders count="${kenarlar.length}">${kenarlar.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="${xfler.length}">${xfler.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const fpbRid = `rId${sayfaXml.length + 2}`;
  const dosyalar = [
    { ad: '[Content_Types].xml', veri: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
${sayfaXml.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}${onayVar ? '<Override PartName="/xl/featurePropertyBag/featurePropertyBag.xml" ContentType="application/vnd.ms-excel.featurepropertybag+xml"/>' : ''}</Types>` },
    { ad: '_rels/.rels', veri: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
    { ad: 'xl/workbook.xml', veri: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>${sayfaXml.map((x, i) => `<sheet name="${xmlEsc(x.ad)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>` },
    { ad: 'xl/_rels/workbook.xml.rels', veri: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sayfaXml.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sayfaXml.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${onayVar ? `<Relationship Id="${fpbRid}" Type="http://schemas.microsoft.com/office/2022/11/relationships/FeaturePropertyBag" Target="featurePropertyBag/featurePropertyBag.xml"/>` : ''}</Relationships>` },
    { ad: 'xl/styles.xml', veri: stiller },
    ...sayfaXml.map((x, i) => ({ ad: `xl/worksheets/sheet${i + 1}.xml`, veri: x.xml })),
  ];
  if (onayVar) dosyalar.push({ ad: 'xl/featurePropertyBag/featurePropertyBag.xml', veri: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<FeaturePropertyBags xmlns="http://schemas.microsoft.com/office/spreadsheetml/2022/featurepropertybag"><bag type="Checkbox"/><bag type="XFControls"><bagId k="CellControl">0</bagId></bag><bag type="XFComplement"><bagId k="XFControls">1</bagId></bag><bag type="XFComplements" extRef="XFComplementsMapperExtRef"><a k="MappedFeaturePropertyBags"><bagId>2</bagId></a></bag></FeaturePropertyBags>` });
  return zipYap(dosyalar);
}
function renkliExcelIndir(sayfalar, ad) {
  indir(new Blob([renkliExcel(sayfalar)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), ad);
}
// ---------------------------------------------------------------------------
// Basit PDF üreteci (Türkçe destekli; gömülü yazı tipi gerektirmez: Helvetica + WinAnsi/Differences)
// renkliExcel ile aynı "sayfalar" yapısını kullanır.
// ---------------------------------------------------------------------------
const PDF_KOD = (() => {
  const m = {};
  for (let c = 32; c <= 126; c++) m[String.fromCharCode(c)] = c;
  Object.assign(m, { 'ç': 231, 'Ç': 199, 'ö': 246, 'Ö': 214, 'ü': 252, 'Ü': 220, 'â': 226, 'î': 238, 'û': 251, 'Â': 194, 'Î': 206, 'Û': 219, 'é': 233, 'è': 232, 'á': 225, 'à': 224, 'ñ': 241,
    '–': 150, '—': 151, '“': 147, '”': 148, '‘': 145, '’': 146, '…': 133, '•': 149, '·': 183, '°': 176, '«': 171, '»': 187, '€': 128 });
  Object.assign(m, { 'ı': 129, 'ğ': 130, 'Ğ': 141, 'ş': 143, 'Ş': 144, 'İ': 157 });
  return m;
})();
function pdfStr(s) {
  let o = '(';
  for (const ch of String(s)) {
    let b = PDF_KOD[ch];
    if (b == null) { const c = ch.charCodeAt(0); b = (c >= 32 && c <= 126) ? c : 63; }
    if (b === 40 || b === 41 || b === 92) o += '\\' + String.fromCharCode(b);
    else if (b < 32 || b > 126) o += '\\' + ('00' + b.toString(8)).slice(-3);
    else o += String.fromCharCode(b);
  }
  return o + ')';
}
function pdfGen(ch, bold) {
  if (' iIljt.,:;\'’|!()[]'.includes(ch)) return 0.29;
  if ('fr-'.includes(ch)) return 0.36;
  if ('mMwW@%'.includes(ch)) return 0.87;
  return bold ? 0.60 : 0.53;
}
function pdfOlc(s, size, bold) { let w = 0; for (const ch of String(s)) w += pdfGen(ch, bold) * size; return w; }
function pdfSar(metin, gen, size, bold) {
  const sonuc = [];
  String(metin == null ? '' : metin).split('\n').forEach(blok => {
    const kel = blok.split(/\s+/).filter(Boolean);
    if (!kel.length) { sonuc.push(''); return; }
    let cur = '';
    for (let k of kel) {
      while (pdfOlc(k, size, bold) > gen && k.length > 1) {
        let p = '';
        for (const ch of k) { if (p && pdfOlc(p + ch, size, bold) > gen) break; p += ch; }
        if (cur) { sonuc.push(cur); cur = ''; }
        sonuc.push(p); k = k.slice(p.length);
      }
      const dene = cur ? cur + ' ' + k : k;
      if (!cur || pdfOlc(dene, size, bold) <= gen) cur = dene;
      else { sonuc.push(cur); cur = k; }
    }
    if (cur) sonuc.push(cur);
  });
  return sonuc.length ? sonuc : [''];
}
/** sayfalar: konuSayfalari çıktısı → PDF baytları (Uint8Array). */
function pdfYap(sayfalar) {
  const W = 595.28, H = 841.89, M = 34, CW = W - 2 * M;
  const sayfaOps = [];
  let ops = null, y = 0;
  const rgb = hex => { const p = i => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3); return `${p(1)} ${p(3)} ${p(5)}`; };
  const yeniSayfa = () => { ops = []; sayfaOps.push(ops); y = H - M; };
  const dik = (x, yy, w, h, renk) => ops.push(`${rgb(renk)} rg ${x.toFixed(2)} ${yy.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  const ciz = (x1, y1, x2, y2, renk, kaln = 0.5) => ops.push(`${kaln} w ${rgb(renk)} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  const satirYaz = (x, baseY, s, size, bold, renk, orta, gen) => {
    let tx = x; if (orta && gen != null) tx = x + Math.max(0, (gen - pdfOlc(s, size, bold)) / 2);
    ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${rgb(renk)} rg ${tx.toFixed(2)} ${baseY.toFixed(2)} Td ${pdfStr(s)} Tj ET`);
  };
  const S1 = 8.3, LH = S1 * 1.28, PAD = 3, BAS = '#333333';
  sayfalar.forEach(sy => {
    const n = sy.basliklar.length;
    const topG = (sy.genislik || []).reduce((a, b) => a + b, 0) || n;
    const kolW = (sy.genislik || sy.basliklar.map(() => 1)).map(g => g / topG * CW);
    const kolX = []; let xx = M; kolW.forEach(w => { kolX.push(xx); xx += w; });
    const hiz = sy.hizala || [];
    const renk = sy.renk || '#E07A8B';
    const koyu = renkKaris(renk, '#000000', 0.2), bant = renkKaris(renk, '#ffffff', 0.74), serit = renkKaris(renk, '#ffffff', 0.95), kenar = renkKaris(renk, '#ffffff', 0.55);
    yeniSayfa();
    // Başlık şeridi
    dik(M, y - 22, CW, 22, renk); satirYaz(M + 6, y - 15, sy.baslik, 12, true, '#ffffff'); y -= 26;
    // Açıklama (küçük, gri)
    (sy.aciklama || []).forEach(a => { pdfSar(a, CW, 7, false).forEach(ln => { satirYaz(M, y - 7, ln, 7, false, '#777777'); y -= 9.2; }); });
    y -= 4;
    const baslikCiz = () => {
      dik(M, y - 16, CW, 16, koyu);
      sy.basliklar.forEach((b, c) => satirYaz(kolX[c] + PAD, y - 11.5, b, 8, true, '#ffffff', hiz[c] === 'center', kolW[c] - 2 * PAD));
      y -= 16;
    };
    baslikCiz();
    const sayfaKontrol = yuk => { if (y - yuk < M + 6) { yeniSayfa(); baslikCiz(); } };
    let z = 0;
    const hucreCiz = (c, deger, baseTop, satirY, orta) => {
      const lines = pdfSar(deger, kolW[c] - 2 * PAD, S1, false);
      lines.forEach((ln, i) => satirYaz(kolX[c] + PAD, baseTop - S1 * 0.82 - i * LH, ln, S1, false, BAS, orta, kolW[c] - 2 * PAD));
      return lines.length;
    };
    (sy.satirlar || []).forEach(x => {
      if (x && !Array.isArray(x) && x.bant !== undefined) {
        sayfaKontrol(18); dik(M, y - 16, CW, 16, bant); satirYaz(M + PAD, y - 11.5, x.bant, 9, true, koyu); y -= 16; z = 0; return;
      }
      if (Array.isArray(x)) {
        const hh = Math.max(1, ...x.map((v, c) => pdfSar(v, kolW[c] - 2 * PAD, S1, false).length));
        const rh = hh * LH + 2 * PAD; sayfaKontrol(rh);
        if (z % 2) dik(M, y - rh, CW, rh, serit);
        x.forEach((v, c) => hucreCiz(c, v == null ? '' : v, y - PAD, y, hiz[c] === 'center'));
        ciz(M, y - rh, M + CW, y - rh, kenar, 0.4); y -= rh; z++; return;
      }
      // Konu bloğu (kazanım modunda): sol sütunlar birleşik/ortalı, kazanımlar ayrı satırlarda
      const kazSut = n - 1;
      const kazlar = [x.h[kazSut], ...(x.alt || [])].filter((t, i) => i === 0 || (t != null && t !== ''));
      const kazYuk = kazlar.map(t => pdfSar(t, kolW[kazSut] - 2 * PAD, S1, false).length);
      const solYuk = Math.max(1, ...[0, 1, 2, 3].filter(c => c < n).map(c => pdfSar(x.h[c], kolW[c] - 2 * PAD, S1, false).length));
      const kazTop = kazYuk.reduce((a, b) => a + b, 0) + (kazlar.length - 1) * 0.5;
      const rh = Math.max(solYuk, kazTop) * LH + 2 * PAD; sayfaKontrol(rh);
      if (z % 2) dik(M, y - rh, CW, rh, serit);
      // sol sütunlar dikey ortalı
      [0, 1, 2, 3].filter(c => c < n).forEach(c => {
        const ln = pdfSar(x.h[c], kolW[c] - 2 * PAD, S1, false);
        const blokYuk = ln.length * LH, ust = y - (rh - blokYuk) / 2;
        ln.forEach((t, i) => satirYaz(kolX[c] + PAD, ust - S1 * 0.82 - i * LH, t, S1, false, BAS, hiz[c] === 'center', kolW[c] - 2 * PAD));
      });
      // kazanımlar
      let ky = y - PAD;
      kazlar.forEach((t, i) => { const nn = hucreCiz(kazSut, t, ky, ky, false); ky -= nn * LH + 0.5 * LH * 0; if (i < kazlar.length - 1) { ciz(kolX[kazSut], ky, M + CW, ky, serit === renk ? kenar : renkKaris(renk, '#ffffff', 0.8), 0.3); } });
      // sütun ayraç çizgileri
      [1, 2, 3, kazSut].filter(c => c < n).forEach(c => ciz(kolX[c], y, kolX[c], y - rh, kenar, 0.3));
      ciz(M, y - rh, M + CW, y - rh, kenar, 0.4); y -= rh; z++;
    });
  });
  if (!sayfaOps.length) yeniSayfa();
  // ---- PDF nesnelerini birleştir ----
  const enc = `<< /Type /Encoding /BaseEncoding /WinAnsiEncoding /Differences [129 /dotlessi /gbreve 141 /Gbreve 143 /scedilla /Scedilla 157 /Idotaccent] >>`;
  const toplam = 5 + 2 * sayfaOps.length;
  const off = [];
  let pdf = '%PDF-1.4\n%âãÏÓ\n';
  const yaz = (num, body) => { off[num] = pdf.length; pdf += `${num} 0 obj\n${body}\nendobj\n`; };
  const kids = sayfaOps.map((_, i) => `${7 + 2 * i} 0 R`).join(' ');
  yaz(1, `<< /Type /Catalog /Pages 2 0 R >>`);
  yaz(2, `<< /Type /Pages /Kids [${kids}] /Count ${sayfaOps.length} >>`);
  yaz(3, `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding 5 0 R >>`);
  yaz(4, `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding 5 0 R >>`);
  yaz(5, enc);
  sayfaOps.forEach((o, i) => {
    const akis = o.join('\n');
    yaz(6 + 2 * i, `<< /Length ${akis.length} >>\nstream\n${akis}\nendstream`);
    yaz(7 + 2 * i, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + 2 * i} 0 R >>`);
  });
  const xrefOff = pdf.length;
  pdf += `xref\n0 ${toplam + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= toplam; i++) pdf += ('0000000000' + off[i]).slice(-10) + ' 00000 n \n';
  pdf += `trailer\n<< /Size ${toplam + 1} /Root 1 0 R >>\nstartxref\n${xrefOff}\n%%EOF`;
  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xff;
  return bytes;
}
// Her dersin kendi rengi (Excel sekmeleri ve başlıkları)
const DERS_RENK = { 'Fen Bilimleri': '#2E9E6B', 'Sosyal Bilgiler': '#C98A2E', 'T.C. İnkılap Tarihi ve Atatürkçülük': '#B04A4A', 'İngilizce': '#4A6FD8', 'Türkçe': '#E0607E', 'Türk Dili ve Edebiyatı': '#C2477A', 'Matematik': '#3F7DD8', 'Fizik': '#7B5CD6', 'Kimya': '#1F9E8F',
  'Biyoloji': '#3E9E4F', 'Tarih': '#B5793B', 'Coğrafya': '#2B8CB0', 'Felsefe': '#8E6C8A', 'Felsefe Grubu': '#A0607E', 'Din Kültürü ve Ahlak Bilgisi': '#5B8A72' };
const dersRengi = d => DERS_RENK[d] || ['#E07A8B', '#7B5CD6', '#3F7DD8', '#1F9E8F', '#B5793B'][[...String(d)].reduce((a, c) => a + c.charCodeAt(0), 0) % 5];
const ORNEK_RENK = { ogrenci: '#E07A8B', kazanim: '#7B5CD6', anahtar: '#3F7DD8', sonuc: '#1F9E8F' };
/** Konu bandı (sınav/sınıf) sırası: önce sınıflar (5→12), sonra Mezun, sonra TYT/AYT, en son diğerleri. */
function konuSeviyeSira(sv) {
  const s = String(sv);
  if (/^\d+$/.test(s)) return 10 + (+s);
  if (norm(s) === 'mezun') return 90;
  const yi = (typeof YKS_SEVIYELER !== 'undefined') ? YKS_SEVIYELER.indexOf(s) : -1;
  if (yi >= 0) return 100 + yi;
  return 200;
}
/** Her konunun eşleştiği (kendi, örnek olmayan) kazanımlar: konu.id → [kazanım]. */
function konuKazanimHaritasi() {
  eslesmeTazele();
  const m = new Map();
  S.kazanimlar.forEach(k => {
    if (k.ornek) return;
    const t = kazanimKonusu(k);
    if (!t) return;
    if (!m.has(t.id)) m.set(t.id, []);
    m.get(t.id).push(k);
  });
  m.forEach(arr => arr.sort((a, b) => cmpTr(kazanimKodu(a) || a.metin || '', kazanimKodu(b) || b.metin || '')));
  return m;
}
/** Sistemdeki öğretim yılı (konu Excel'lerinde taşınır; Excel düzenlenip yüklenince güncellenir). */
function ogretimYili() { return (S.ayarlar && S.ayarlar.ogretimYili) || '2026-2027'; }
/**
 * Konu listelerini ders ders sayfalara ayırır (her sınıf/sınav renkli bant; PDF/MEB sırasıyla).
 * Sütunlar: Öğretim Yılı, Ders, Sınıf, Konu, İşlendi (dokunmalı onay kutusu). opt.kazanimYaz ise her konunun
 * eşleştiği kazanımlar ek sütunda ayrı satırlarda listelenir; konunun sol hücreleri birleştirilip ortalanır.
 */
function konuSayfalari(konular, aciklama, opt = {}) {
  const kazanimYaz = !!opt.kazanimYaz;
  const islendiListe = opt.islendiListe !== false; // true: Evet/Hayır açılır liste; false: boş (işlenmiş → 1)
  const yil = opt.yil !== undefined ? opt.yil : ogretimYili();
  const islendiDeger = t => islendiListe ? (konuIslendiMi(t) ? 'Evet' : 'Hayır') : (konuIslendiMi(t) ? '1' : '');
  const dersler = [...new Set(konular.map(t => t.ders))];
  const sira = Object.keys(MEB_KONU_2026);
  dersler.sort((a, b) => ((sira.indexOf(a) + 1) || 99) - ((sira.indexOf(b) + 1) || 99) || cmpTr(a, b));
  const kazMap = kazanimYaz ? konuKazanimHaritasi() : null;
  const basliklar = kazanimYaz ? ['Öğretim Yılı', 'Ders', 'Sınıf', 'Konu', 'İşlendi', 'Kazanımlar'] : ['Öğretim Yılı', 'Ders', 'Sınıf', 'Konu', 'İşlendi'];
  const genislik = kazanimYaz ? [13, 16, 8, 44, 10, 60] : [13, 16, 8, 56, 12];
  const hizala = kazanimYaz ? ['center', 'center', 'center', 'center', 'center', ''] : ['center', 'center', 'center', '', 'center'];
  const dogrulama = islendiListe ? { sut: 4, secenekler: ['Evet', 'Hayır'] } : null;
  return dersler.map(d => {
    const l = konular.filter(t => t.ders === d)
      .sort((a, b) => konuSeviyeSira(a.seviye) - konuSeviyeSira(b.seviye) || cmpTr(a.seviye, b.seviye) || (a.sira ?? 0) - (b.sira ?? 0));
    const satirlar = [];
    let sv = null;
    l.forEach(t => {
      if (t.seviye !== sv) { sv = t.seviye; satirlar.push({ bant: `${seviyeAdi(sv)} – ${d}` }); }
      if (kazanimYaz) {
        const ks = (kazMap.get(t.id) || []).map(k => kazanimEtiket(k));
        satirlar.push({ h: [yil, d, t.seviye, t.ad, islendiDeger(t), ks[0] || ''], alt: ks.slice(1), dikSut: [0, 1, 2, 3, 4] });
      } else {
        satirlar.push([yil, d, t.seviye, t.ad, islendiDeger(t)]);
      }
    });
    return { ad: d, renk: dersRengi(d), baslik: `${trUpper(d)} – KONU LİSTESİ (${yil} öğretim yılı)`, aciklama,
      basliklar, satirlar, genislik, hizala, dogrulama };
  });
}
const KONU_ACIKLAMA = [
  'Nasıl doldurulur: Her satır bir konudur. Her ders ayrı sayfadadır; sınıflar/sınavlar renkli bantlarla ayrılır. Konu ekleyip çıkarabilir, adını değiştirebilirsiniz.',
  'Öğretim Yılı sütunu: Bu dosyadaki yıl (ör. 2026-2027). Değiştirip yüklerseniz sistemdeki öğretim yılı da değişir. Tüm satırlarda aynı yılı yazın.',
  'İşlendi sütunu: İşlenen konu için hücreye “Evet”, işlenmeyen için “Hayır” yazın (hücre zaten dolu gelir; değiştirmek istediğinizi silip yeniden yazın). Bilgisayarda ve Google E-Tablolar’da hücreye tıklayınca bir açılır liste de çıkar, oradan seçebilirsiniz; iPhone/iPad ve Android’de liste çıkmayabilir, orada sadece hücreye dokunup Evet/Hayır yazmanız yeterli. Büyük/küçük harf fark etmez; “Evet” yerine e, x, ✓, var, 1 de kabul edilir. Program bilgisayar (Chrome, Edge, Firefox), iPhone ve Android’de aynı şekilde çalışır. Dosyayı geri yüklediğinizde “Evet” (veya işaretli) olan konular işlendi sayılır.',
  'Yüklemek için: Etüt → Excel\'den konu listesi yükle. Aynı ders ve sınıfı yeniden yüklerseniz eski liste yenisiyle değişir. MEB dosyası ile TYT/AYT dosyası ayrıdır, birbirine karışmaz.',
];
/** Örnek Excel'in renkli sayfaları ve dosya adı. Konu örneği: seçili sisteme göre MEB (sınıf sınıf) ya da TYT/AYT. */
function ornekExcelSayfalari(tur, sistem) {
  if (tur === 'konu') {
    if (!sistem) sistem = (($('#konuSistem .sis-sec.aktif') || {}).dataset || {}).konuSis || 'meb';
    const yil = ogretimYili();
    if (sistem === 'yks') return { dosya: `Ornek_Konu_Listesi_TYT-AYT_${yil}.xlsx`, sayfalar: konuSayfalari(yksKonuListesi(), KONU_ACIKLAMA, { yil }) };
    return { dosya: `Ornek_Konu_Listesi_MEB_${yil}.xlsx`, sayfalar: konuSayfalari(mebKonuListesi(), KONU_ACIKLAMA, { yil }) };
  }
  const o = ORNEK_EXCELLER[tur];
  return { dosya: o.dosya, sayfalar: [{ ad: o.sayfa, baslik: o.baslik, aciklama: o.aciklama, basliklar: o.basliklar, satirlar: o.satirlar, genislik: o.genislik, renk: ORNEK_RENK[tur] }] };
}
function ornekExcelIndir(tur, sistem) {
  const v = ornekExcelSayfalari(tur, sistem);
  renkliExcelIndir(v.sayfalar, v.dosya);
}
/** Konu kartındaki dışa aktarma seçenekleri (tikler + seçili seviyeler). */
function konuSecimAyarlari() {
  return {
    kazanimYaz: !!($('#konuKazanimYaz') && $('#konuKazanimYaz').checked),
    islendiListe: !!($('#konuIslendiListe') && $('#konuIslendiListe').checked),
    ayri: !!($('#konuAyri') && $('#konuAyri').checked),
    sistem: (($('#konuSistem .sis-sec.aktif') || {}).dataset || {}).konuSis || '',
    seviyeler: $$('#konuSevSec input[type=checkbox]:checked').map(c => c.dataset.sev),
  };
}
/**
 * Programdaki konu listelerini Excel veya PDF olarak aktarır.
 * Seçeneklere göre: seçili seviyeler, kazanım sütunu, İşlendi (boş/Evet-Hayır), tek dosya ya da ders+sınıf ayrı dosyalar.
 */
async function konuDisaAktar(tur, sistem) {
  let l = S.konular.filter(t => !t.ornek);
  if (!l.length) { toast('Aktarılacak konu listesi yok.'); return; }
  const a = konuSecimAyarlari();
  if (!sistem) sistem = a.sistem;
  const yksSet = new Set(typeof YKS_SEVIYELER !== 'undefined' ? YKS_SEVIYELER : []);
  if (sistem === 'yks') {
    l = l.filter(t => yksSet.has(String(t.seviye)));
    if (!l.length) { toast('TYT/AYT listesi yok. Önce “TYT/AYT konu listelerini yükle”ye basın.', 5000); return; }
  } else if (sistem === 'meb') {
    l = l.filter(t => !yksSet.has(String(t.seviye)));
    if (!l.length) { toast('MEB listesi yok. Önce “MEB 2026–2027 listesini yükle”ye basın.', 5000); return; }
  } else if (a.seviyeler.length) { const set = new Set(a.seviyeler); l = l.filter(t => set.has(String(t.seviye))); }
  if (!l.length) { toast('Seçtiğiniz listelerde konu yok.'); return; }
  const opt = { kazanimYaz: a.kazanimYaz, islendiListe: a.islendiListe };
  const aciklama = a.kazanimYaz
    ? [...KONU_ACIKLAMA, 'Kazanımlar sütunu: Her konunun eşleştiği kazanımlar ayrı satırlarda listelenir; konunun sol hücreleri tek büyük hücrede birleştirilip ortalanır.']
    : KONU_ACIKLAMA;
  const pdf = tur === 'pdf';
  const uzanti = pdf ? '.pdf' : '.xlsx';
  const mime = pdf ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const uret = sayfalar => pdf ? pdfYap(sayfalar) : renkliExcel(sayfalar);
  if (a.ayri) {
    const g = new Map();
    l.forEach(t => { const key = `${t.ders}\u0000${t.seviye || ''}`; if (!g.has(key)) g.set(key, []); g.get(key).push(t); });
    const dsira = Object.keys(MEB_KONU_2026);
    const gruplar = [...g.values()].sort((A, B) =>
      ((dsira.indexOf(A[0].ders) + 1) || 99) - ((dsira.indexOf(B[0].ders) + 1) || 99) || cmpTr(A[0].ders, B[0].ders) ||
      konuSeviyeSira(A[0].seviye) - konuSeviyeSira(B[0].seviye));
    const dosyalar = gruplar.map(gl => {
      const d = gl[0].ders, svAd = seviyeAdi(gl[0].seviye || '') || 'Sınıfsız';
      return { ad: pdfAdi(`${d} ${svAd} ${bugun()}`) + uzanti, veri: uret(konuSayfalari(gl, aciklama, opt)) };
    });
    if (klasorTaniticiDestek()) {
      let dir = null;
      try { dir = await window.showDirectoryPicker({ mode: 'readwrite' }); }
      catch (e) { if (e && e.name === 'AbortError') return; dir = null; }
      if (dir) {
        let n = 0, hata = 0;
        for (const f of dosyalar) {
          try { const fh = await dir.getFileHandle(f.ad, { create: true }); const w = await fh.createWritable(); await w.write(new Blob([f.veri])); await w.close(); n++; }
          catch (e) { hata++; }
        }
        toast(`${n} dosya “${dir.name}” klasörüne kaydedildi${hata ? `, ${hata} yazılamadı` : ''}.`, 5000); return;
      }
    }
    for (const f of dosyalar) { await indir(new Blob([f.veri], { type: mime }), f.ad); await new Promise(r => setTimeout(r, 400)); }
    toast(`${dosyalar.length} dosya ayrı ayrı indirildi.`, 5000); return;
  }
  const sisAd = sistem === 'yks' ? 'TYT-AYT_Sistemi_' : sistem === 'meb' ? 'MEB_Sistemi_' : '';
  await indir(new Blob([uret(konuSayfalari(l, aciklama, opt))], { type: mime }), `Konu_Listeleri_${sisAd}${bugun()}${uzanti}`);
}
/** Dışa aktarma için seviye (liste) seçim kutularını doldurur; önceki seçim korunur, varsayılan hepsi işaretli. */
function konuSevSecDoldur() {
  const kutu = $('#konuSevSec'); if (!kutu) return;
  const onceki = {}; $$('#konuSevSec input[type=checkbox]').forEach(c => onceki[c.dataset.sev] = c.checked);
  const sistem = (($('#konuSistem .sis-sec.aktif') || {}).dataset || {}).konuSis || '';
  const yksSet = new Set(typeof YKS_SEVIYELER !== 'undefined' ? YKS_SEVIYELER : []);
  const sevler = [...new Set(S.konular.filter(t => !t.ornek).map(t => String(t.seviye)))]
    .filter(sv => sistem === 'yks' ? yksSet.has(sv) : sistem === 'meb' ? !yksSet.has(sv) : true)
    .sort((a, b) => konuSeviyeSira(a) - konuSeviyeSira(b) || cmpTr(a, b));
  kutu.innerHTML = sevler.length
    ? sevler.map(sv => `<label class="tur-tik"><input type="checkbox" data-sev="${esc(sv)}"${onceki[sv] === false ? '' : ' checked'}> ${esc(seviyeAdi(sv))}</label>`).join('')
    : '<span class="muted small">Önce konu listesi yükleyin.</span>';
}
