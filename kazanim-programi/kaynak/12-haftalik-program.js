/* Kritik Kazanım Takip · Haftalık çalışma programı
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// HAFTALIK PROGRAM (Öğrenci Analizi'nin başında; tıklayınca açılır)
// Etkinlikler sürükle-bırak ile haftaya yerleştirilir. "Çalışma" blokları belirlenen oranlara göre
// soru çözümü / konu çalışması / tekrar oturumlarına bölünür ve öğrencinin analizinden otomatik doldurulur.
// ---------------------------------------------------------------------------
const HAFTA_GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const ETKINLIKLER = [
  { tur: 'okul', ad: 'Ders', ikon: '📘', renk: '#9DBDEB', sure: 390 },
  { tur: 'kurs', ad: 'Etüt', ikon: '📌', renk: '#B7AEEA', sure: 120 },
  { tur: 'calisma', ad: 'Çalışma (otomatik)', ikon: '📚', renk: '#F6B3C9', sure: 120, calisma: true, grup: 'oto' },
  { tur: 'soru', ad: 'Soru çözümü (otomatik)', kisa: 'Soru çözümü', ikon: '✏️', renk: '#F5A891', sure: 60, calisma: true, grup: 'oto' },
  { tur: 'konu', ad: 'Konu çalışması (otomatik)', kisa: 'Konu çalışması', ikon: '📖', renk: '#CDB0EE', sure: 60, calisma: true, grup: 'oto' },
  { tur: 'tekrar', ad: 'Tekrar (otomatik)', kisa: 'Tekrar', ikon: '🔁', renk: '#F2CD84', sure: 40, calisma: true, grup: 'oto' },
  { tur: 'calisma_bos', ad: 'Çalışma (boş)', ikon: '📚', renk: '#FAD3E0', sure: 120, bos: 'calisma', grup: 'bos' },
  { tur: 'soru_bos', ad: 'Soru çözümü (boş)', ikon: '✏️', renk: '#F9CBBD', sure: 60, bos: 'soru', grup: 'bos' },
  { tur: 'konu_bos', ad: 'Konu çalışması (boş)', ikon: '📖', renk: '#E2D0F5', sure: 60, bos: 'konu', grup: 'bos' },
  { tur: 'tekrar_bos', ad: 'Tekrar (boş)', ikon: '🔁', renk: '#F8E2B4', sure: 40, bos: 'tekrar', grup: 'bos' },
  { tur: 'deneme', ad: 'Deneme sınavı', ikon: '📝', renk: '#EFA3AE', sure: 165 },
  { tur: 'uyku', ad: 'Uyku', ikon: '😴', renk: '#B4BAD6', sure: 480 },
  { tur: 'yemek', ad: 'Yemek', ikon: '🍽️', renk: '#F7D3A0', sure: 45 },
  { tur: 'dinlenme', ad: 'Dinlenme', ikon: '🛋️', renk: '#ADDCBF', sure: 30 },
  { tur: 'eglence', ad: 'Eğlence', ikon: '🎮', renk: '#F8E08E', sure: 60 },
  { tur: 'spor', ad: 'Spor', ikon: '⚽', renk: '#9ADBD0', sure: 60 },
  { tur: 'ozel', ad: 'Diğer', ikon: '📌', renk: '#DCCFC3', sure: 60 },
];
const ETK = Object.fromEntries(ETKINLIKLER.map(e => [e.tur, e]));
const etkKisa = t => ETK[t]?.kisa || ETK[t]?.ad || '';
let haftaSecili = 0;   // ekranda gösterilen hafta (0 = 1. hafta)
const otH = (b, w) => (b.otH && b.otH[w]) || [];   // bloğun w. haftadaki oturumları
const CALISMA_TURLERI = [['soru', 'Soru çözümü'], ['konu', 'Konu çalışması'], ['tekrar', 'Tekrar']];
let haftaAcik = false;
let haftaSecim = new Set();   // seçili blokların kimlikleri (Ctrl + tıklama)
let haftaPano = null;         // kopyalanan bloklar [{gun,bas,bit,tur,not}]
let haftaSecMod = false;      // tablet için: tıklayınca seç
let haftaSonGun = 0;          // Ctrl+V'nin yapıştıracağı gün (en son üstüne gelinen / tıklanan)
const dkYazi = dk => { dk = ((dk % 1440) + 1440) % 1440; return `${String(Math.floor(dk / 60)).padStart(2, '0')}:${String(dk % 60).padStart(2, '0')}`; };
const yaziDk = t => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? Math.min(1440, +m[1] * 60 + +m[2]) : null; };
const sureYazi = dk => { const s = Math.floor(dk / 60), d = Math.round(dk % 60); return s ? `${s} sa${d ? ' ' + d + ' dk' : ''}` : `${d} dk`; };
function haftaVeri(oid) {
  S.haftalik = S.haftalik || {};
  const v = S.haftalik[oid] = S.haftalik[oid] || {};
  v.bloklar = v.bloklar || [];
  v.oran = v.oran || { soru: 50, konu: 30, tekrar: 20 };
  if (!v.soruSaat) v.soruSaat = 30;
  if (!v.soruDk) v.soruDk = 2;      // genel ayar: her kaç dakikada 1 soru
  if (!v.soruKonu) v.soruKonu = 30;
  if (v.dersAdi === 'yok') { v.dersAdi = 'kisa'; v.kutuIcerik = 'konu'; }   // eski "Yazılmasın" seçimi
  if (!DERS_ADI_SECENEK.some(([k]) => k === v.dersAdi)) v.dersAdi = 'kisa';
  if (!KUTU_ICERIK_SECENEK.some(([k]) => k === v.kutuIcerik)) v.kutuIcerik = 'ikisi';   // tabloda ders adı: kısaltma / tam adı / yok // genel ayar: soru çözümünde her konudan kaç soru (1 konu = soruKonu × soruDk dakika)
  if (!v.oturum) v.oturum = 40;
  if (v.bas === undefined) v.bas = 6;
  if (v.bit === undefined) v.bit = 24;
  if (!v.haftaSayisi) v.haftaSayisi = 1;
  return v;
}
/** Öğrencinin analizine göre konular (Öğrenci Analizi'nde seçili sınavlar). */
function haftaKonulari(o) {
  const girilmis = S.sinavlar.filter(s => S.sonuclar[s.id]?.[o.id] && turUygun(s)).sort((a, b) => cmpTr(b.tarih, a.tarih));
  const ids = analizSecim.ogrId === o.id && analizSecim.sinavlar ? [...analizSecim.sinavlar] : sonSinavlar(girilmis, analizSinavSayisi()).map(s => s.id);
  return konuAnalizi(o.id, ids).filter(k => k.konu && k.konu !== KONU_YOK && k.toplam);
}
/** Öğrencinin sınıf seviyesi (MEB konu listesinden konu seçmek için). */
const haftaSeviye = o => String(sinifBul(o.sinifId)?.seviye || '');
/** Bir dersin konu havuzu: önce analizdeki eksik, geliştirilmeli, iyi konular; analiz yoksa MEB konu listesi. */
function haftaDersHavuzu(o, ders, konular) {
  const sirala = l => l.sort((a, b) => a.basari - b.basari || cmpTr(a.konu, b.konu));
  const l = konular.filter(k => norm(k.ders) === norm(ders));
  const ana = [...sirala(l.filter(k => k.durum.kod === 'eksik')), ...sirala(l.filter(k => k.durum.kod === 'orta')), ...sirala(l.filter(k => k.durum.kod === 'iyi'))]
    .map(k => ({ ders: k.ders, konu: k.konu, key: k.key, oneri: k.durum.kod === 'iyi' ? 5 : (k.durum.soru || S.ayarlar.soruOrta || 20), kod: k.durum.kod }));
  if (ana.length) return ana;
  const sv = haftaSeviye(o);
  let meb = S.konular.filter(t => norm(t.ders) === norm(ders) && !t.ornek && String(t.seviye) === sv);
  if (!meb.length) meb = S.konular.filter(t => norm(t.ders) === norm(ders) && !t.ornek);
  return meb.sort((a, b) => cmpTr(a.seviye, b.seviye) || (a.sira ?? 0) - (b.sira ?? 0))
    .map(t => ({ ders: t.ders, konu: t.ad, key: `meb|${t.id}`, oneri: 10, kod: 'meb' }));
}
/** Oturumdaki soru sayısı: süre ÷ (kaç dakikada 1 soru). */
const dkSoru = (dk, birim) => Math.max(1, Math.round(dk / Math.max(0.5, birim || 2)));
/** Haftalık soru (tahmini): soru çözümüne ayrılan dakika ÷ (kaç dakikada 1 soru). */
function haftaSoruKapasite(v) {
  const calismaDk = v.bloklar.filter(b => b.tur === 'calisma').reduce((a, b) => a + b.bit - b.bas, 0);
  const soruDk = v.bloklar.filter(b => b.tur === 'soru').reduce((a, b) => a + b.bit - b.bas, 0);
  const oranT = Math.max(1, v.oran.soru + v.oran.konu + v.oran.tekrar);
  return Math.round((soruDk + calismaDk * v.oran.soru / oranT) / v.soruDk);
}
/** Derslere göre haftalık soru: otomatikse analizden (eksiği çok olan derse daha çok), değilse öğretmenin yazdığı. */
function haftaDersHedef(o, v, konular = haftaKonulari(o)) {
  if (v.dersOto === false && v.dersHedef) return v.dersHedef;
  const C = Math.max(0, haftaSoruKapasite(v)) || 100;
  const agirlik = {};
  konular.forEach(k => { agirlik[k.ders] = (agirlik[k.ders] || 0) + (k.durum.kod === 'eksik' ? 3 : k.durum.kod === 'orta' ? 2 : 0.5); });
  const T = Object.values(agirlik).reduce((a, x) => a + x, 0);
  const h = {};
  Object.entries(agirlik).sort((a, b) => b[1] - a[1] || cmpTr(a[0], b[0])).forEach(([d, w]) => { h[d] = Math.max(5, Math.round(C * w / T / 5) * 5); });
  v.dersHedef = h; v.dersOto = true;
  return h;
}
/** Çalışma bloklarını oturumlara böler, oranlara göre türünü seçer, derslere göre dağıtır ve içeriği doldurur. */
function haftaDoldur(o) {
  const v = haftaVeri(o.id);
  const konular = haftaKonulari(o);
  const hedefDers = haftaDersHedef(o, v, konular);
  const dersler = Object.keys(hedefDers).filter(d => hedefDers[d] > 0);
  const havuz = Object.fromEntries(dersler.map(d => [d, haftaDersHavuzu(o, d, konular)]));
  const etkinDers = dersler.filter(d => havuz[d].length);
  const H = etkinDers.reduce((a, d) => a + hedefDers[d], 0);
  const bloklar = v.bloklar.filter(b => ETK[b.tur]?.calisma).sort((a, b) => a.gun - b.gun || a.bas - b.bas);
  v.bloklar.forEach(b => { delete b.oturumlar; b.otH = ETK[b.tur]?.calisma ? [] : undefined; if (!b.otH) delete b.otH; });
  const isaretci = { soru: {}, konu: {} };     // ders → sıradaki konu (haftadan haftaya ilerler)
  const sayac = { konu: {}, tekrar: 0 };
  const calisilan = [];                          // { k, gun } konu çalışması yapılanlar
  const tekrarlanan = new Set();
  const etiket = k => ({ ders: k.ders, konu: k.konu, key: k.key });
  const oranT = Math.max(1, v.oran.soru + v.oran.konu + v.oran.tekrar);
  // Bir dersin sıradaki konusu (aynı oturumda tekrar etmez)
  const sonraki = (tur, d, haric = new Set()) => {
    const l = havuz[d]; if (!l?.length) return null;
    for (let i = 0; i < l.length; i++) {
      const p = (isaretci[tur][d] || 0) % l.length;
      isaretci[tur][d] = p + 1;
      if (!haric.has(l[p].key)) return l[p];
    }
    return null;
  };
  for (let w = 0; w < v.haftaSayisi; w++) {
    // 1) Oturumlar
    const oturumlar = [];
    bloklar.forEach(b => {
      const dk = Math.max(0, b.bit - b.bas), l = [];
      b.otH[w] = l;
      if (b.tur !== 'calisma') { const ot = { tur: b.tur, dk, icerik: [] }; l.push(ot); oturumlar.push({ b, ot }); return; }
      const n = Math.max(1, Math.round(dk / Math.max(15, v.oturum)));
      for (let i = 0; i < n; i++) { const p = Math.round(dk * (i + 1) / n) - Math.round(dk * i / n); const ot = { tur: '', dk: p, icerik: [] }; l.push(ot); oturumlar.push({ b, ot }); }
    });
    // 2) Oranlara göre tür seçimi (en çok eksik kalan türe)
    const toplam = oturumlar.reduce((a, x) => a + x.ot.dk, 0);
    const hedef = Object.fromEntries(CALISMA_TURLERI.map(([t]) => [t, toplam * (v.oran[t] || 0) / oranT]));
    const kullanilan = { soru: 0, konu: 0, tekrar: 0 };
    oturumlar.filter(x => x.ot.tur).forEach(x => { kullanilan[x.ot.tur] += x.ot.dk; });
    let onceki = '';
    oturumlar.filter(x => !x.ot.tur).forEach(x => {
      const aday = CALISMA_TURLERI.map(([t]) => t).filter(t => (v.oran[t] || 0) > 0);
      if (!aday.length) aday.push('soru');
      aday.sort((a, b) => (hedef[b] - kullanilan[b]) - (hedef[a] - kullanilan[a]) || (a === onceki) - (b === onceki));
      x.ot.tur = aday[0]; kullanilan[aday[0]] += x.ot.dk; onceki = aday[0];
    });
    // 2b) Soru çözümü tek sütunda konulara dilimlenir: her konuya soruKonu soru × soruDk dakika
    //     (art arda gelen soru oturumları birleşir; dilim içinden soru sayısı / dakika özel ayarlanabilir)
    bloklar.forEach(b => {
      const eski = b.otH[w], yeni = [];
      for (let i = 0; i < eski.length; i++) {
        if (eski[i].tur !== 'soru') { yeni.push(eski[i]); continue; }
        let kalan = eski[i].dk;
        while (eski[i + 1]?.tur === 'soru') kalan += eski[++i].dk;
        while (kalan > 0) {
          const a = `${w}|${yeni.length}`, elleN = b.elleSoru?.[a], elleB = b.elleDk?.[a];
          const birim = elleB || v.soruDk, n = elleN || v.soruKonu;
          let p = Math.min(kalan, Math.max(1, Math.round(n * birim)));
          if (elleN == null && kalan - p > 0 && kalan - p < Math.min(20, n * birim / 3)) p = kalan;   // küçük artık son konuya eklenir
          const ot = { tur: 'soru', dk: p, icerik: [], birim };
          if (elleN != null || elleB != null) { ot.elle = true; ot.elleN = elleN; ot.elleB = elleB; }
          yeni.push(ot); kalan -= p;
        }
      }
      b.otH[w] = yeni;
    });
    oturumlar.length = 0;
    bloklar.forEach(b => b.otH[w].forEach(ot => oturumlar.push({ b, ot })));
    // 3) Soru: haftanın soru kapasitesi derslere hedefleri oranında paylaştırılır
    const soruOt = oturumlar.filter(x => x.ot.tur === 'soru').map(x => ({ ...x, kap: dkSoru(x.ot.dk, x.ot.birim) }));
    const C = soruOt.reduce((a, x) => a + x.kap, 0);
    const kota = Object.fromEntries(etkinDers.map(d => [d, H ? C * hedefDers[d] / H : 0])), verilen = Object.fromEntries(etkinDers.map(d => [d, 0]));
    let oncekiDers = '', oncekiBlok = null;
    // Konu çalışması ve tekrar: dersler hedef oranında dönüşümlü
    const konuOt = oturumlar.filter(x => x.ot.tur === 'konu').length;
    const konuKota = Object.fromEntries(etkinDers.map(d => [d, H ? konuOt * hedefDers[d] / H : 0])), konuVerilen = Object.fromEntries(etkinDers.map(d => [d, 0]));
    oturumlar.forEach(({ b, ot }) => {
      const gunM = w * 7 + b.gun;
      if (ot.tur === 'soru') {
        // Her dilim: tek ders, tek konu; aynı sütunda art arda farklı dersler (gökkuşağı)
        const kap = dkSoru(ot.dk, ot.birim);
        if (!etkinDers.length) { ot.icerik = [{ konu: 'Karışık soru / deneme', soru: kap }]; return; }
        const ayni = oncekiBlok === b ? oncekiDers : '';
        const d = etkinDers.slice().sort((a, c) => (a === ayni) - (c === ayni) || (kota[c] - verilen[c]) - (kota[a] - verilen[a]))[0];
        oncekiDers = d; oncekiBlok = b; verilen[d] += kap;
        const k = sonraki('soru', d);
        ot.icerik = [k ? { ...etiket(k), soru: kap } : { ders: d, konu: 'Karışık soru', soru: kap }];
      } else if (ot.tur === 'konu') {
        if (!etkinDers.length) { ot.icerik = [{ konu: 'Konu eksiklerini tamamla' }]; return; }
        const d = etkinDers.slice().sort((a, c) => (konuKota[c] - konuVerilen[c]) - (konuKota[a] - konuVerilen[a]))[0];
        konuVerilen[d]++;
        const k = sonraki('konu', d);
        ot.icerik = k ? [etiket(k)] : [{ ders: d, konu: 'Konu tekrarı' }];
        if (k) calisilan.push({ k, gun: gunM });
      } else if (ot.tur === 'tekrar') {
        const once = calisilan.filter(x => x.gun < gunM && !tekrarlanan.has(x.k.key + '|' + w));
        let k = once.length ? once[sayac.tekrar++ % once.length].k : null;
        if (!k && etkinDers.length) { const d = etkinDers[sayac.tekrar++ % etkinDers.length]; k = havuz[d].find(x => x.kod === 'orta') || havuz[d][0]; }
        if (k) { tekrarlanan.add(k.key + '|' + w); ot.icerik = [etiket(k)]; } else ot.icerik = [{ konu: 'Haftanın konularını tekrar et' }];
      }
    });
  }
  haftaElleUygula(v);
  v.doldurma = new Date().toISOString();
}
/** Öğretmenin oturumun içinden değiştirdiği soru sayıları (her doldurmada korunur). Anahtar: "hafta|oturum sırası". */
function haftaElleUygula() { /* özel ayarlar artık dilimleme sırasında uygulanıyor (haftaDoldur 2b) */ }
const otIcerikYazi = ot => (ot.icerik || []).map(c => `${c.ders ? c.ders + ' – ' : ''}${c.konu}${c.soru ? ` (${c.soru} soru)` : ''}`).join(' · ');
/** Oturumun rengi: içindeki dersin rengi (açık tonu); ders yoksa türün rengi. */
const otRenk = (ot, yedek) => { const d = (ot.icerik || []).find(c => c.ders)?.ders; return d ? renkKaris(dersRengi(d), '#ffffff', 0.55) : (ETK[ot.tur]?.renk || yedek); };
/** Dersin 3 harfli kısaltması (Fizik → FİZ, Matematik → MAT). */
const DERS_KISA = { 'Fen Bilimleri': 'FEN', 'Sosyal Bilgiler': 'SOS', 'T.C. İnkılap Tarihi ve Atatürkçülük': 'İNK', 'İngilizce': 'İNG', 'Türkçe': 'TÜR',
  'Türk Dili ve Edebiyatı': 'EDB', 'Matematik': 'MAT', 'Geometri': 'GEO', 'Fizik': 'FİZ', 'Kimya': 'KİM', 'Biyoloji': 'BİY', 'Tarih': 'TAR', 'Coğrafya': 'COĞ',
  'Felsefe': 'FEL', 'Felsefe Grubu': 'FLG', 'Din Kültürü ve Ahlak Bilgisi': 'DİN', 'Almanca': 'ALM', 'Psikoloji': 'PSİ', 'Sosyoloji': 'SOY', 'Mantık': 'MNT' };
const dersKisa = d => DERS_KISA[d] || String(d || '').replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, '').slice(0, 3).toLocaleUpperCase('tr');
/** Blok içindeki oturum: önce dersin kısaltması ve konu, altında süre ve soru sayısı. Sığmazsa konu gizlenir; kısaltma ve soru sayısı kalır. */
const DERS_ADI_SECENEK = [['kisa', 'Kısaltma (MAT)'], ['tam', 'Tam adı (Matematik)']];
const KUTU_ICERIK_SECENEK = [['ikisi', 'Ders adı + konu'], ['ders', 'Yalnız ders adı'], ['konu', 'Yalnız konu']];
const otSegIc = (ot, v = {}) => {
  const ic = ot.icerik || [], soru = ic.reduce((a, c) => a + (c.soru || 0), 0), icerik = v.kutuIcerik || 'ikisi';
  const ders = icerik === 'konu' ? '' : [...new Set(ic.map(c => c.ders).filter(Boolean))].map(d => v.dersAdi === 'tam' ? d : dersKisa(d)).join('/');
  const konu = icerik === 'ders' ? '' : ic.map(c => c.konu).filter(Boolean).join(' · ');
  // "MAT 20 Soru" | "Önermeler" (konu çalışması: "MAT Konu", tekrar: "MAT Tekrar")
  const ne = soru ? `${soru} Soru` : ot.tur === 'konu' ? 'Konu' : ot.tur === 'tekrar' ? 'Tekrar' : '';
  const bas = [ders && `<b class="ot-ders">${esc(ders)}</b>`, ne && `<b class="ot-ne">${ne}</b>`].filter(Boolean).join(' ');
  // Kutunun sol yarısı: "MAT 20 Soru" (büyük), sağ yarısı: konu
  return `<span class="ot-metin${konu ? '' : ' tek-sutun'}"><span class="ot-bas">${bas || esc(etkKisa(ot.tur))}</span>${konu ? `<span class="ot-konu">${esc(konu)}</span>` : ''}</span>`;
};
/** Yazıyı kutusuna sığdırır: taşıyorsa yazı küçülür; en küçük boyda da sığmazsa konu satırı gizlenir (soru sayısı kalır). */
function yaziSigdir(kok, min = 7) {
  if (!kok) return;
  kok.querySelectorAll('.sigdir').forEach(el => {
    el.style.fontSize = ''; el.classList.remove('kirp', 'tek');
    const konu = el.querySelector('.ot-konu'); if (konu) konu.style.webkitLineClamp = '';
    if (!el.clientHeight) return;
    const tasar = () => el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
    const fs0 = parseFloat(getComputedStyle(el).fontSize) || 11;
    const kucult = alt => { let fs = parseFloat(el.style.fontSize) || fs0; while (tasar() && fs > alt) { fs -= 0.5; el.style.fontSize = fs + 'px'; } };
    kucult(Math.max(min, fs0 - 2.5));                 // önce biraz küçül (okunur kalsın)
    if (tasar() && konu) {                            // konu sığdığı kadar yazılsın: satır sayısı azalır, sonu "…"
      el.classList.add('kirp');
      for (let n = 4; n >= 1 && tasar(); n--) konu.style.webkitLineClamp = String(n);
    }
    kucult(min);
    if (tasar()) { el.classList.add('tek'); kucult(min); }   // çok dar: tek satır, konu "…" ile kesilir
  });
}
const haftaSigdir = () => requestAnimationFrame(() => { if ($('#haftaKart')?.open) yaziSigdir($('#haftaKart .hafta-izgara')); });
/** Bir günün bloklarını üst üste binmeyecek şeritlere yerleştirir. */
function haftaSeritler(l) {
  const sirali = l.slice().sort((a, b) => a.bas - b.bas || b.bit - a.bit);
  const sonuc = new Map();
  let kume = [], kumeSon = -1;
  const kapat = () => { const n = Math.max(...kume.map(x => x.serit)) + 1; kume.forEach(x => sonuc.set(x.b.id, { serit: x.serit, n })); kume = []; };
  sirali.forEach(b => {
    if (kume.length && b.bas >= kumeSon) kapat();
    const dolu = new Set(kume.filter(x => x.b.bit > b.bas).map(x => x.serit));
    let s = 0; while (dolu.has(s)) s++;
    kume.push({ b, serit: s }); kumeSon = Math.max(kumeSon, b.bit);
  });
  if (kume.length) kapat();
  return sonuc;
}
function cizHaftalik(o) {
  const alan = $('#haftalikAlan');
  if (!alan) return;
  if (!o) { alan.innerHTML = ''; return; }
  const v = haftaVeri(o.id);
  if (haftaSecili >= v.haftaSayisi) haftaSecili = 0;
  const hs = haftaSecili;
  const px = 36 / 60, bas = v.bas * 60, bit = v.bit * 60, yuk = (bit - bas) * px;
  const calismaDk = gun => v.bloklar.filter(b => b.gun === gun && ETK[b.tur]?.calisma).reduce((a, b) => a + b.bit - b.bas, 0);
  // Özet
  const tur = { soru: 0, konu: 0, tekrar: 0 };
  let soruToplam = 0;
  v.bloklar.forEach(b => otH(b, hs).forEach(ot => { if (tur[ot.tur] !== undefined) tur[ot.tur] += ot.dk; (ot.icerik || []).forEach(c => { soruToplam += c.soru || 0; }); }));
  const calismaT = tur.soru + tur.konu + tur.tekrar;
  const yuzde = t => calismaT ? Math.round(100 * tur[t] / calismaT) : 0;
  const bosDk = v.bloklar.filter(b => ETK[b.tur]?.bos).reduce((a, b) => a + b.bit - b.bas, 0);
  const paletGrup = (g, baslik) => `<div class="hafta-palet-grup"><span class="muted small">${baslik}</span>${ETKINLIKLER.filter(e => (e.grup || 'hayat') === g).map(e => `<button type="button" class="hp-chip${e.bos ? ' bos' : ''}" data-hp-tur="${e.tur}" style="--r:${e.renk}" title="Sürükleyip güne bırak ya da tıkla">${e.ikon} ${esc(e.ad)}</button>`).join('')}</div>`;
  const oranT = Math.max(1, v.oran.soru + v.oran.konu + v.oran.tekrar);
  alan.innerHTML = `<details class="card haftalik" id="haftaKart" ${haftaAcik ? 'open' : ''}>
    <summary><span class="hafta-baslik">Haftalık program</span>
      <span class="muted small">${v.bloklar.length ? `${v.haftaSayisi} haftalık · ${v.bloklar.length} etkinlik · haftalık çalışma ${sureYazi(calismaT + bosDk)}${soruToplam ? ` · ${hs + 1}. hafta ${soruToplam} soru` : ''}` : 'Henüz program yok — açmak için tıkla'}</span></summary>
    <div class="hafta-ayar">
      <div class="hafta-oranlar"><b class="small">Çalışma oranları</b>
        ${CALISMA_TURLERI.map(([t, ad]) => `<label class="hafta-oran"><span>${ETK[t].ikon} ${ad}</span>
          <input type="range" min="0" max="100" step="5" value="${Math.round(100 * (v.oran[t] || 0) / oranT)}" data-hp-oran="${t}" aria-label="${ad} oranı">
          <b data-hp-oran-yazi="${t}">%${Math.round(100 * (v.oran[t] || 0) / oranT)}</b>
          <span class="muted small">gerçekleşen %${yuzde(t)} · ${sureYazi(tur[t])}</span></label>`).join('')}
      </div>
      <div class="hafta-dersler"><b class="small">Derslere göre haftalık soru</b>
        ${(() => {
          const h = haftaDersHedef(o, v), gercek = {};
          v.bloklar.forEach(b => otH(b, hs).forEach(ot => (ot.icerik || []).forEach(c => { if (c.ders && c.soru) gercek[c.ders] = (gercek[c.ders] || 0) + c.soru; })));
          const tumDers = [...new Set([...S.dersler, ...S.konular.filter(t => !t.ornek).map(t => t.ders), ...S.kazanimlar.map(k => k.ders)].filter(Boolean))].filter(d => !(d in h)).sort(cmpTr);
          const top = Object.values(h).reduce((a, x) => a + (+x || 0), 0), kap = haftaSoruKapasite(v);
          return `${Object.keys(h).length ? Object.entries(h).map(([d, n]) => `<div class="hafta-ders"><span>${esc(d)}</span>
              <input type="number" min="0" max="2000" step="5" data-hp-ders="${esc(d)}" value="${n}" aria-label="${esc(d)} haftalık soru"> <span class="muted small">soru · ${hs + 1}. haftada ${gercek[d] || 0}</span>
              <button type="button" class="sk-kapat" data-hp-ders-sil="${esc(d)}" aria-label="${esc(d)} dersini çıkar" title="Çıkar">×</button></div>`).join('')
            : '<p class="muted small">Bu öğrencinin analizinde ders yok. Aşağıdan ders ekle.</p>'}
          <div class="hafta-ders-arac"><select id="hpDersEkle" aria-label="Ders ekle">${opt('', 'Ders ekle…')}${tumDers.map(d => opt(d, d)).join('')}</select>
            <button type="button" class="btn small" id="hpDersOto" title="Eksiği çok olan derse daha çok soru">Analize göre dağıt</button></div>
          <p class="muted small">${v.dersOto !== false ? 'Şu an analize göre otomatik. Bir sayıyı değiştirirsen senin yazdığın kullanılır.' : 'Senin yazdığın sayılar kullanılıyor.'} Toplam ${top} soru · soru oturumlarının kapasitesi yaklaşık ${kap} soru${top && kap && top !== kap ? ' (fark derslere oranına göre paylaştırılır)' : ''}.</p>`;
        })()}
      </div>
      <div class="hafta-sayilar">
        <label>Soru çözümünde her konudan <input type="number" min="1" max="300" step="5" id="hpSoruKonu" value="${v.soruKonu}"> soru</label>
        <label>Her <input type="number" min="0.5" max="15" step="0.5" id="hpSoruDk" value="${v.soruDk}"> dakikada 1 soru</label>
        <span class="muted small">Bir konu = ${v.soruKonu} soru × ${String(v.soruDk).replace('.', ',')} dakika = <b>${sureYazi(Math.round(v.soruKonu * v.soruDk))}</b>. Sürükleyip bıraktığın soru çözümü tek sütunda ders ders renkli konulara bölünür (ör. 3 saat → ${Math.max(1, Math.round(180 / Math.max(1, v.soruKonu * v.soruDk)))} konu). Bir konunun soru sayısını değiştirmek için kutusuna tıkla.</span>
        <label>Bir oturum <input type="number" min="15" max="120" step="5" id="hpOturum" value="${v.oturum}"> dakika olsun</label>
        <label>Tablo <input type="number" min="0" max="23" id="hpBas" value="${v.bas}"> ile <input type="number" min="1" max="24" id="hpBit" value="${v.bit}"> saatleri arası görünsün</label>
        <label>Kutuda yazsın <select id="hpKutuIcerik">${KUTU_ICERIK_SECENEK.map(([k, ad]) => opt(k, ad, k === v.kutuIcerik)).join('')}</select></label>
        <label>Ders adı <select id="hpDersAdi">${DERS_ADI_SECENEK.map(([k, ad]) => opt(k, ad, k === v.dersAdi)).join('')}</select></label>
        <label>Program <select id="hpHaftaSayi">${Array.from({ length: 10 }, (_, i) => opt(String(i + 1), String(i + 1), i + 1 === v.haftaSayisi)).join('')}</select> haftalık olsun</label>
      </div>
    </div>
    ${v.haftaSayisi > 1 ? `<div class="hafta-sekmeler" role="tablist" aria-label="Haftalar">${Array.from({ length: v.haftaSayisi }, (_, i) => `<button type="button" role="tab" class="btn small${i === hs ? ' primary' : ''}" aria-selected="${i === hs}" data-hp-hafta="${i}">${i + 1}. hafta</button>`).join('')}</div>` : ''}
    <p class="muted small">Etkinliği sürükleyip istediğin güne ve saate bırak (tablette parmakla da olur) ya da üstüne tıklayıp saatini yaz. Bloğu tutup taşıyabilir, alt kenarından çekip uzatıp kısaltabilirsin; tıklayınca düzenlenir. <b>Otomatik</b> çalışmalar öğrencinin konu analizinden dolar (Çalışma blokları aşağıdaki oranlara göre soru çözümü, konu çalışması ve tekrara bölünür). <b>Boş</b> çalışmaların içi boş kalır; öğrenci kendisi yazar. Saat düzeni her hafta aynıdır; otomatik içerik haftadan haftaya ilerler.</p>
    ${haftaSecimCubugu(v)}
    <div class="hafta-palet" aria-label="Etkinlikler">
      ${paletGrup('hayat', 'Günlük hayat')}
      ${paletGrup('oto', 'Otomatik dolan çalışma (analize göre ders, konu, soru sayısı yazılır)')}
      ${paletGrup('bos', 'Boş çalışma (öğrenci kendisi yazar)')}
    </div>
    <div class="hafta-kap"><div class="hafta-izgara">
      <div class="hafta-saat-sutun"><div class="hg-baslik">&nbsp;</div><div class="hafta-saatler" style="height:${yuk}px">${Array.from({ length: v.bit - v.bas + 1 }, (_, i) => `<span style="top:${i * 36}px">${String(v.bas + i).padStart(2, '0')}:00</span>`).join('')}</div></div>
      ${HAFTA_GUNLER.map((g, gi) => {
        const l = v.bloklar.filter(b => b.gun === gi && b.bit > bas && b.bas < bit);
        const ser = haftaSeritler(l);
        const cdk = calismaDk(gi);
        return `<div class="hafta-gun"><div class="hg-baslik" data-hg-gun="${gi}" title="Ctrl ile tıkla: bu günün bütün etkinliklerini seç"><b>${g}</b>${cdk ? `<span class="muted small">${sureYazi(cdk)}</span>` : ''}</div>
          <div class="hg-alan" data-gun="${gi}" style="height:${yuk}px;--saat-px:36px">
          ${l.map(b => {
            const e = ETK[b.tur] || ETK.ozel, s = ser.get(b.id) || { serit: 0, n: 1 };
            const ust = (Math.max(b.bas, bas) - bas) * px, h = Math.max(14, (Math.min(b.bit, bit) - Math.max(b.bas, bas)) * px);
            const ots = otH(b, hs).filter(ot => ot.dk > 0);
            const baslik = `${e.ikon} ${dkYazi(b.bas)}–${dkYazi(b.bit)} ${b.not || e.ad}`;
            return `<div class="hp-blok${ots.length ? ' oturumlu' : ''}${e.bos ? ' bos' : ''}${haftaSecim.has(b.id) ? ' secili' : ''}" data-blok="${b.id}" tabindex="0" role="button" aria-label="${esc(baslik)}"
              title="${esc(baslik + (ots.length ? '\n' + ots.map(ot => `${ETK[ot.tur]?.ikon || ''} ${ot.dk} dk ${etkKisa(ot.tur)}: ${otIcerikYazi(ot)}`).join('\n') : ''))}"
              style="top:${ust}px;height:${h}px;left:calc(${100 * s.serit / s.n}% + 2px);width:calc(${100 / s.n}% - 4px);--r:${e.renk}">
              <div class="hb-ust sigdir">${e.ikon} <b>${dkYazi(b.bas)}–${dkYazi(b.bit)}</b> ${esc(b.not || etkKisa(b.tur))}</div>
              ${e.bos ? '<div class="hb-bos">Ders: ………… Konu: …………</div>' : ''}
              ${ots.length ? `<div class="hb-oturumlar">${ots.map(ot => `<div class="hb-oturum sigdir${ot.elle ? ' elle' : ''}" style="flex:${ot.dk} 1 0;--r:${otRenk(ot, e.renk)}">${otSegIc(ot, v)}</div>`).join('')}</div>` : ''}
              <div class="hb-boyut" data-boyut="${b.id}" aria-hidden="true"></div></div>`;
          }).join('')}</div></div>`;
      }).join('')}
    </div></div>
    <div class="toolbar hafta-arac">
      <button type="button" class="btn" id="hpAralik">Zaman aralığı ekle</button>
      <button type="button" class="btn primary" id="hpDoldur">Yeniden doldur</button>
      <button type="button" class="btn" id="hpSablon">Şablonlar${(S.haftaSablonlar || []).length ? ` (${S.haftaSablonlar.length})` : ''}</button>
      <button type="button" class="btn" id="hpKopyala">Başka öğrencilere kopyala</button>
      ${ARTIFACT ? '' : '<button type="button" class="btn" id="hpYazdir">Yazdır</button>'}
      <button type="button" class="btn" id="hpExcel">Excel</button>
      <button type="button" class="btn danger" id="hpTemizle">Programı temizle</button>
    </div>
  </details>`;
  haftaSigdir();
}
/** Tablonun üstündeki seçim / kopyala / yapıştır çubuğu. */
function haftaSecimCubugu(v) {
  const varOlan = new Set(v.bloklar.map(b => b.id));
  haftaSecim.forEach(id => { if (!varOlan.has(id)) haftaSecim.delete(id); });
  const n = haftaSecim.size;
  const gunBtn = HAFTA_GUNLER.map((g, i) => `<button type="button" class="btn small" data-hp-yapistir="${i}">${g}</button>`).join('');
  return `<div class="hafta-secim${n || haftaPano ? ' dolu' : ''}">
      <button type="button" class="btn small${haftaSecMod ? ' primary' : ''}" data-hp-sec="mod" aria-pressed="${haftaSecMod}">Seçme modu${haftaSecMod ? ' açık' : ''}</button>
      ${n ? `<b>${n} etkinlik seçildi</b>
        <button type="button" class="btn small primary" data-hp-sec="kopyala">Kopyala</button>
        <button type="button" class="btn small danger" data-hp-sec="sil">Sil</button>
        <button type="button" class="btn small" data-hp-sec="kaldir">✖ Seçimi kaldır</button>`
        : `<span class="muted small">Ctrl'ye basılı tutup etkinliklere tıklayarak seç (tablette "Seçme modu"). Gün adına Ctrl ile tıklarsan o günün hepsi seçilir; Ctrl+A hepsini seçer.</span>`}
      ${haftaPano ? `<span class="hafta-pano"><b>Panoda ${haftaPano.length} etkinlik</b> → yapıştır: ${gunBtn}
        <button type="button" class="btn small" data-hp-yapistir="0,1,2,3,4">Hafta içi</button>
        <button type="button" class="btn small" data-hp-yapistir="5,6">Hafta sonu</button>
        <button type="button" class="btn small" data-hp-sec="pano-bosalt" title="Panoyu boşalt">✖</button></span>` : ''}
    </div>`;
}
/** Seçili blokları panoya alır (yalnız düzen: gün, saat, etkinlik, not). */
function haftaSecimKopyala(v) {
  const l = v.bloklar.filter(b => haftaSecim.has(b.id));
  if (!l.length) { toast('Önce etkinlik seç (Ctrl + tıklama).'); return false; }
  haftaPano = l.map(b => ({ gun: b.gun, bas: b.bas, bit: b.bit, tur: b.tur, not: b.not || '' }));
  toast(`${l.length} etkinlik kopyalandı. Yapıştırmak için günü seç.`);
  return true;
}
/** Panodakileri hedef gün(ler)e yapıştırır. Birden çok günden kopyalandıysa günler arasındaki fark korunur
 *  (ör. Pazartesi + Salı → Çarşamba'ya yapıştırınca Çarşamba + Perşembe). Haftayı aşan gün atlanır. */
function haftaYapistir(o, hedefler) {
  if (!haftaPano?.length) { toast('Pano boş: önce etkinlik seçip kopyala.'); return; }
  const v = haftaVeri(o.id), ilk = Math.min(...haftaPano.map(b => b.gun));
  let n = 0, atla = 0;
  hedefler.forEach(h => haftaPano.forEach(b => {
    const gun = b.gun - ilk + h;
    if (gun < 0 || gun > 6) { atla++; return; }
    if (v.bloklar.some(x => x.gun === gun && x.bas === b.bas && x.bit === b.bit && x.tur === b.tur)) { atla++; return; }   // aynısı zaten var
    haftaBlokEkle(v, gun, b.bas, b.bit, b.tur, b.not); n++;
  }));
  haftaSecim.clear();
  haftaKaydet(o);
  toast(`${n} etkinlik yapıştırıldı${atla ? ` (${atla} tanesi zaten vardı ya da haftanın dışına taşıyordu)` : ''}.`);
}
function haftaSecimDegis(id) { if (haftaSecim.has(id)) haftaSecim.delete(id); else haftaSecim.add(id); }
const haftaSecimCiz = o => cizHaftalikYerinde(o);
function haftaKaydet(o, doldur = true) {
  if (doldur) haftaDoldur(o);
  kaydet();
  const y = window.scrollY; cizHaftalik(o); window.scrollTo(0, y);
}
const haftaOgr = () => ogrenciBul(filtre.anOgrenci);
/** Bir bloğu ekler; gece yarısını geçerse ertesi güne bölünür. */
function haftaBlokEkle(v, gun, bas, bit, tur, not = '') {
  if (bit <= bas) { haftaBlokEkle(v, gun, bas, 1440, tur, not); if (bit > 0) haftaBlokEkle(v, (gun + 1) % 7, 0, bit, tur, not); return; }
  v.bloklar.push({ id: uid(), gun, bas, bit: Math.min(1440, bit), tur, not });
}
function haftaGunSecimi(sec = []) {
  return `<div class="hafta-gun-sec">${HAFTA_GUNLER.map((g, i) => `<label class="cb"><input type="checkbox" value="${i}" ${sec.includes(i) ? 'checked' : ''}> ${g}</label>`).join('')}</div>
    <div class="toolbar"><button type="button" class="btn small" data-hg-hizli="0,1,2,3,4">Hafta içi</button><button type="button" class="btn small" data-hg-hizli="5,6">Hafta sonu</button><button type="button" class="btn small" data-hg-hizli="0,1,2,3,4,5,6">Her gün</button><button type="button" class="btn small" data-hg-hizli="">Hiçbiri</button></div>`;
}
function haftaGunHizli() {
  $$('#dlgIcerik [data-hg-hizli]').forEach(b => { b.onclick = () => { const l = b.dataset.hgHizli.split(',').filter(Boolean).map(Number); $$('#dlgIcerik .hafta-gun-sec input').forEach(x => { x.checked = l.includes(+x.value); }); }; });
}
/** Zaman aralığı ekle: etkinlik, saatler, günler. */
function haftaAralikDialog(tur = 'okul', gunler = [0, 1, 2, 3, 4], basT = null) {
  const o = haftaOgr(); if (!o) return;
  const e = ETK[tur] || ETK.okul;
  const b0 = basT ?? (tur === 'uyku' ? 23 * 60 : tur === 'okul' ? 9 * 60 : 18 * 60);
  dialogAc('Zaman aralığı ekle', `<div class="form-grid">
      <label>Etkinlik<select id="haEtk">${ETKINLIKLER.map(x => opt(x.tur, `${x.ikon} ${x.ad}`, x.tur === tur)).join('')}</select></label>
      <label>Başlangıç<input type="time" id="haBas" step="300" value="${dkYazi(b0)}"></label>
      <label>Bitiş<input type="time" id="haBit" step="300" value="${dkYazi(b0 + e.sure)}"></label>
      <label>Not (isteğe bağlı)<input id="haNot" maxlength="60" placeholder="ör. Matematik dersi"></label>
    </div><p class="muted small" style="margin:10px 0 4px">Hangi günler?</p>${haftaGunSecimi(gunler)}
    <p class="muted small">Bitiş başlangıçtan önceyse (ör. uyku 23:00–07:00) ertesi güne bölünür.</p>`, [
    { ad: 'Vazgeç' },
    { ad: 'Ekle', primary: true, tikla: () => {
      const bs = yaziDk($('#haBas').value), bt = yaziDk($('#haBit').value), gl = $$('#dlgIcerik .hafta-gun-sec input:checked').map(x => +x.value);
      if (bs === null || bt === null) { toast('Saatleri yaz.'); return false; }
      if (!gl.length) { toast('En az bir gün seç.'); return false; }
      const v = haftaVeri(o.id);
      gl.forEach(g => haftaBlokEkle(v, g, bs, bt === bs ? bs + 60 : bt, $('#haEtk').value, $('#haNot').value.trim()));
      haftaAcik = true; haftaKaydet(o);
    } },
  ]);
  $('#haEtk').onchange = () => { const x = ETK[$('#haEtk').value]; const bs = yaziDk($('#haBas').value) ?? 0; $('#haBit').value = dkYazi(bs + x.sure); };
  haftaGunHizli();
}
function haftaBlokDialog(id) {
  const o = haftaOgr(); if (!o) return;
  const v = haftaVeri(o.id), b = v.bloklar.find(x => x.id === id);
  if (!b) return;
  const ots = otH(b, haftaSecili).filter(ot => ot.dk > 0);
  dialogAc('Etkinliği düzenle', `<div class="form-grid">
      <label>Etkinlik<select id="hbEtk">${ETKINLIKLER.map(x => opt(x.tur, `${x.ikon} ${x.ad}`, x.tur === b.tur)).join('')}</select></label>
      <label>Gün<select id="hbGun">${HAFTA_GUNLER.map((g, i) => opt(String(i), g, i === b.gun)).join('')}</select></label>
      <label>Başlangıç<input type="time" id="hbBas" step="300" value="${dkYazi(b.bas)}"></label>
      <label>Bitiş<input type="time" id="hbBit" step="300" value="${dkYazi(b.bit)}"></label>
      <label>Not<input id="hbNot" maxlength="60" value="${esc(b.not || '')}"></label>
    </div>
    ${ots.length ? `<p class="small" style="margin:10px 0 4px"><b>Otomatik içerik (${haftaSecili + 1}. hafta)</b> <span class="muted">— soru çözümündeki her konunun soru sayısını ve kaç dakikada 1 soru çözüleceğini değiştirebilirsin; boş kutu genel ayarı (${v.soruKonu} soru, ${String(v.soruDk).replace('.', ',')} dakikada 1) kullanır. Süresi değişen konudan sonrakiler kendiliğinden kayar.</span></p>
      <ul class="small hafta-ot-liste">${otH(b, haftaSecili).map((ot, i) => ot.dk > 0 ? `<li class="ot-satir" style="--r:${otRenk(ot, '#ddd')}">${ETK[ot.tur]?.ikon || ''} <b>${ot.dk} dk ${esc(etkKisa(ot.tur))}</b>: ${esc((ot.icerik || []).map(c => `${c.ders ? c.ders + ' – ' : ''}${c.konu}`).join(' · '))}${ot.tur === 'soru' && ot.icerik?.[0]
        ? ` <span class="ot-soru" data-ot-grup><input type="number" min="1" max="300" data-ot-soru="${i}" value="${ot.elleN ?? ''}" placeholder="${ot.icerik[0].soru}" aria-label="Bu konudan kaç soru"> soru · her <input type="number" min="0.5" max="15" step="0.5" data-ot-dk="${i}" value="${ot.elleB ?? ''}" placeholder="${ot.birim || v.soruDk}" aria-label="Kaç dakikada 1 soru"> dakikada 1 → <b data-ot-sonuc>${ot.dk} dk</b>${ot.elle ? ' <span class="chip">özel</span>' : ''}</span>`
        : (ot.icerik || []).some(c => c.soru) ? ` (${(ot.icerik || []).reduce((a, c) => a + (c.soru || 0), 0)} soru)` : ''}</li>` : '').join('')}</ul>` : ''}
    <p class="muted small" style="margin:10px 0 4px">Bu etkinliği şu günlere de ekle:</p>${haftaGunSecimi([])}`, [
    { ad: 'Sil', danger: true, tikla: () => { v.bloklar = v.bloklar.filter(x => x !== b); haftaKaydet(o); } },
    { ad: 'Vazgeç' },
    { ad: 'Kaydet', primary: true, tikla: () => {
      const bs = yaziDk($('#hbBas').value), bt = yaziDk($('#hbBit').value);
      if (bs === null || bt === null) { toast('Saatleri yaz.'); return false; }
      const tur = $('#hbEtk').value, not = $('#hbNot').value.trim(), gun = +$('#hbGun').value, bit = bt === bs ? bs + 60 : bt;
      const ekGun = $$('#dlgIcerik .hafta-gun-sec input:checked').map(x => +x.value).filter(g => g !== gun);
      // Soru çözümündeki konulara özel soru sayısı / dakika
      $$('#dlgIcerik [data-ot-soru]').forEach(inp => {
        const a = `${haftaSecili}|${inp.dataset.otSoru}`, x = parseInt(inp.value, 10);
        b.elleSoru = b.elleSoru || {};
        if (!(x > 0)) delete b.elleSoru[a]; else b.elleSoru[a] = Math.min(300, x);
      });
      $$('#dlgIcerik [data-ot-dk]').forEach(inp => {
        const a = `${haftaSecili}|${inp.dataset.otDk}`, x = parseFloat(String(inp.value).replace(',', '.'));
        b.elleDk = b.elleDk || {};
        if (!(x > 0)) delete b.elleDk[a]; else b.elleDk[a] = Math.max(0.5, Math.min(15, x));
      });
      if (gun === b.gun && bs === b.bas && bit === b.bit && tur === b.tur) {   // saat/gün aynı: blok yerinde kalır
        b.not = not;
        haftaElleUygula(v);
      } else {
        v.bloklar = v.bloklar.filter(x => x !== b);
        haftaBlokEkle(v, gun, bs, bit, tur, not);
      }
      ekGun.forEach(g => haftaBlokEkle(v, g, bs, bit, tur, not));
      haftaKaydet(o);
    } },
  ]);
  $$('#dlgIcerik [data-ot-grup]').forEach(g => g.addEventListener('input', () => {
    const [ni, bi] = g.querySelectorAll('input'), n = parseInt(ni.value || ni.placeholder, 10) || v.soruKonu;
    const birim = parseFloat(String(bi.value || bi.placeholder).replace(',', '.')) || v.soruDk;
    g.querySelector('[data-ot-sonuc]').textContent = `${Math.round(n * birim)} dk`;
  }));
  haftaGunHizli();
}
/** Öğrenci seçici (pencere içinde): kurum türü tikleri, arama, sınıflar (tüm sınıfı seç) ve öğrenciler.
 *  liste: öğrenciler; secili: baştan işaretli kimlikler; acik: baştan açık sınıf; not: öğrencinin yanına yazılacak kısa bilgi. */
function ogrSeciciHtml(liste, { secili = new Set(), acik = '', not = () => '' } = {}) {
  const gruplar = new Map();
  liste.forEach(x => { const k = x.sinifId && sinifBul(x.sinifId) ? x.sinifId : ''; if (!gruplar.has(k)) gruplar.set(k, []); gruplar.get(k).push(x); });
  const siniflar = [...gruplar.keys()].sort((a, b) => (a === '') - (b === '') || sinifSirala(sinifBul(a) || {}, sinifBul(b) || {}));
  const tipler = S.kurumTurleri.filter(t => siniflar.some(c => c && kurumTipi(sinifBul(c).kurum) === t.key));
  return `<div class="ogr-secici">
    <div class="os-ust">
      ${tipler.length > 1 ? `<span class="os-tipler"><span class="muted small">Kurum:</span>${tipler.map(t => `<label class="tur-tik"><input type="checkbox" data-os-tip="${esc(t.key)}" checked> ${esc(t.ad)}</label>`).join('')}</span>` : ''}
      <input type="search" class="os-ara" placeholder="Öğrenci adı ya da numarası…" aria-label="Öğrenci ara">
    </div>
    <div class="os-ust">
      <button type="button" class="btn small" data-os-hepsi="1">Görünenlerin hepsini seç</button>
      <button type="button" class="btn small" data-os-hepsi="0">⬜ Hepsini boşalt</button>
      <b class="os-sayi small"></b>
    </div>
    <div class="os-liste">${siniflar.map(cid => {
      const c = sinifBul(cid), l = gruplar.get(cid).sort((a, b) => cmpTr(adSoyad(a), adSoyad(b)));
      return `<div class="os-sinif${cid === acik ? ' acik' : ''}" data-os-tipi="${esc(c ? kurumTipi(c.kurum) : '')}">
        <div class="os-sinif-bas"><label class="cb"><input type="checkbox" data-os-sinif> <b>${esc(c ? sinifAdi(c, true) : 'Sınıfı olmayanlar')}</b></label>
          <button type="button" class="btn small os-ac" data-os-ac aria-expanded="${cid === acik}"><span class="os-sinif-sayi"></span> ▾</button></div>
        <div class="os-ogrenciler">${l.map(x => `<label class="cb os-ogr" data-ara="${esc(norm(adSoyad(x) + ' ' + (x.no || '')))}"><input type="checkbox" value="${x.id}" ${secili.has(x.id) ? 'checked' : ''}> ${x.no ? `<span class="muted small">${esc(x.no)}</span> ` : ''}${esc(adSoyad(x))}${not(x) ? ` <span class="muted small">${esc(not(x))}</span>` : ''}</label>`).join('')}</div>
      </div>`;
    }).join('') || '<p class="muted">Öğrenci yok.</p>'}</div>
  </div>`;
}
/** Seçicinin olaylarını bağlar; görünür ve işaretli öğrencilerin kimliklerini döndüren fonksiyon verir. */
function ogrSeciciKur(kok) {
  if (!kok) return () => [];
  const ogrGorunur = el => !el.hidden && !el.closest('.os-sinif').hidden;
  const guncelle = () => {
    const ara = norm(kok.querySelector('.os-ara').value.trim());
    const kapali = new Set([...kok.querySelectorAll('[data-os-tip]')].filter(x => !x.checked).map(x => x.dataset.osTip));
    let toplam = 0;
    kok.querySelectorAll('.os-sinif').forEach(d => {
      let gor = 0, sec = 0;
      d.querySelectorAll('.os-ogr').forEach(l => { l.hidden = !!ara && !l.dataset.ara.includes(ara); if (!l.hidden) { gor++; if (l.querySelector('input').checked) sec++; } });
      d.hidden = kapali.has(d.dataset.osTipi) || !gor;
      if (ara && gor) d.classList.add('acik');
      const cb = d.querySelector('[data-os-sinif]');
      cb.checked = gor > 0 && sec === gor; cb.indeterminate = sec > 0 && sec < gor;
      d.querySelector('.os-sinif-sayi').textContent = `${sec ? sec + ' / ' : ''}${gor} öğrenci`;
      if (!d.hidden) toplam += sec;
    });
    kok.querySelector('.os-sayi').textContent = toplam ? `${toplam} öğrenci seçildi` : 'Öğrenci seçilmedi';
  };
  kok.addEventListener('input', e => { if (e.target.matches('.os-ara')) guncelle(); });   // tikler 'change' ile işlenir
  kok.addEventListener('change', e => {
    if (e.target.matches('[data-os-sinif]')) {
      const d = e.target.closest('.os-sinif');
      d.querySelectorAll('.os-ogr').forEach(l => { if (!l.hidden) l.querySelector('input').checked = e.target.checked; });
    }
    guncelle();
  });
  kok.addEventListener('click', e => {
    const ac = e.target.closest('[data-os-ac]');
    if (ac) { const d = ac.closest('.os-sinif'); d.classList.toggle('acik'); ac.setAttribute('aria-expanded', d.classList.contains('acik')); return; }
    const h = e.target.closest('[data-os-hepsi]'); if (!h) return;
    kok.querySelectorAll('.os-ogr').forEach(l => { if (h.dataset.osHepsi === '0' || ogrGorunur(l)) l.querySelector('input').checked = h.dataset.osHepsi === '1'; });
    guncelle();
  });
  guncelle();
  return () => [...kok.querySelectorAll('.os-ogr')].filter(ogrGorunur).map(l => l.querySelector('input')).filter(i => i.checked).map(i => i.value);
}
function haftaKopyalaDialog() {
  const o = haftaOgr(); if (!o) return;
  const digerleri = S.ogrenciler.filter(x => x.id !== o.id && !!x.ornek === !!o.ornek);
  let secilen = () => [];
  dialogAc('Programı başka öğrencilere kopyala', `<p class="small">${esc(adSoyad(o))} öğrencisinin haftalık programındaki saatler ve oranlar seçtiğin öğrencilere kopyalanır. Çalışma içerikleri her öğrencinin kendi konu analizine göre dolar. Seçilen öğrencilerin eski programı değişir.</p>
    ${ogrSeciciHtml(digerleri, { acik: o.sinifId, not: x => S.haftalik?.[x.id]?.bloklar?.length ? '· programı var' : '' })}`, [
    { ad: 'Vazgeç' },
    { ad: 'Kopyala', primary: true, tikla: () => {
      const ids = secilen();
      if (!ids.length) { toast('Öğrenci seç.'); return false; }
      const v = haftaVeri(o.id);
      ids.forEach(id => {
        S.haftalik[id] = { oran: { ...v.oran }, soruSaat: v.soruSaat, soruDk: v.soruDk, soruKonu: v.soruKonu, dersAdi: v.dersAdi, kutuIcerik: v.kutuIcerik, oturum: v.oturum, bas: v.bas, bit: v.bit, haftaSayisi: v.haftaSayisi, dersOto: v.dersOto, dersHedef: v.dersOto === false ? { ...v.dersHedef } : undefined, bloklar: v.bloklar.map(b => ({ id: uid(), gun: b.gun, bas: b.bas, bit: b.bit, tur: b.tur, not: b.not || '' })) };
        const x = ogrenciBul(id); if (x) haftaDoldur(x);
      });
      kaydet(); toast(`${ids.length} öğrenciye kopyalandı.`);
    } },
  ]);
  secilen = ogrSeciciKur($('#dlgIcerik .ogr-secici'));
}
// ---------------------------------------------------------------------------
// Haftalık program şablonları: yalnız düzen (gün, saat, etkinlik, not) ve ayarlar saklanır.
// Öğrenciye ait içerik (konular, soru sayıları, özel ayarlar) şablona girmez; uygulanınca
// şablon o öğrencinin kendi konu analizine göre yeniden doldurulur.
// ---------------------------------------------------------------------------
const haftaSablonlari = () => (Array.isArray(S.haftaSablonlar) ? S.haftaSablonlar : (S.haftaSablonlar = []));
const sablonSayi = (x, min, max, vars) => { const n = Number(x); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : vars; };
/** Öğrencinin programından şablon çıkarır (içerik değil, yalnız düzen). */
function haftaSablonOlustur(v, ad) {
  return {
    id: uid(), ad, tarih: bugun(),
    bloklar: v.bloklar.filter(b => ETK[b.tur]).map(b => ({ gun: b.gun, bas: b.bas, bit: b.bit, tur: b.tur, not: b.not || '' })),
    ayar: { oran: { ...v.oran }, soruDk: v.soruDk, soruKonu: v.soruKonu, dersAdi: v.dersAdi, kutuIcerik: v.kutuIcerik, oturum: v.oturum, bas: v.bas, bit: v.bit, haftaSayisi: v.haftaSayisi },
  };
}
/** Şablonu öğrenciye uygular: eski program değişir, içerik öğrencinin analizine göre dolar. Bozuk / eksik değerler düzeltilir. */
function haftaSablonUygula(sb, oid) {
  const o = ogrenciBul(oid); if (!o || !sb) return false;
  const a = sb.ayar || {}, or = a.oran || {};
  const bloklar = (Array.isArray(sb.bloklar) ? sb.bloklar : []).map(b => {
    const gun = Math.round(sablonSayi(b.gun, 0, 6, -1)), bas = Math.round(sablonSayi(b.bas, 0, 1440, -1)), bit = Math.round(sablonSayi(b.bit, 0, 1440, -1));
    if (gun < 0 || bas < 0 || bit <= bas) return null;
    return { id: uid(), gun, bas, bit, tur: ETK[b.tur] ? b.tur : 'ozel', not: String(b.not || '').slice(0, 60) };
  }).filter(Boolean);
  S.haftalik = S.haftalik || {};
  S.haftalik[oid] = {
    bloklar,
    oran: { soru: sablonSayi(or.soru, 0, 100, 50), konu: sablonSayi(or.konu, 0, 100, 30), tekrar: sablonSayi(or.tekrar, 0, 100, 20) },
    soruDk: sablonSayi(a.soruDk, 0.5, 15, 2), soruKonu: Math.round(sablonSayi(a.soruKonu, 1, 300, 30)),
    oturum: Math.round(sablonSayi(a.oturum, 15, 120, 40)), bas: Math.round(sablonSayi(a.bas, 0, 23, 6)), bit: Math.round(sablonSayi(a.bit, 1, 24, 24)),
    haftaSayisi: Math.round(sablonSayi(a.haftaSayisi, 1, 10, 1)), dersAdi: DERS_ADI_SECENEK.some(([k]) => k === a.dersAdi) ? a.dersAdi : 'kisa', kutuIcerik: KUTU_ICERIK_SECENEK.some(([k]) => k === a.kutuIcerik) ? a.kutuIcerik : (a.dersAdi === 'yok' ? 'konu' : 'ikisi'), dersOto: true,
  };
  if (S.haftalik[oid].bit <= S.haftalik[oid].bas) { S.haftalik[oid].bas = 6; S.haftalik[oid].bit = 24; }
  try { haftaDoldur(o); } catch (e) { console.error(e); }   // doldurulamasa bile düzen yerinde kalır
  return true;
}
const sablonOzet = sb => {
  const l = Array.isArray(sb.bloklar) ? sb.bloklar : [];
  const cal = l.filter(b => ETK[b.tur]?.calisma).reduce((a, b) => a + Math.max(0, b.bit - b.bas), 0);
  return `${l.length} etkinlik · haftada ${sureYazi(cal)} otomatik çalışma · ${sb.ayar?.haftaSayisi || 1} haftalık${sb.tarih ? ' · ' + tarihTr(sb.tarih) : ''}`;
};
function haftaSablonDialog() {
  const o = haftaOgr(); if (!o) return;
  const v = haftaVeri(o.id), l = haftaSablonlari();
  const varsAd = `Şablon ${l.length + 1}`;
  dialogAc('Haftalık program şablonları', `
    <p class="small">Şablon yalnız <b>düzeni</b> saklar: günler, saatler, etkinlikler ve ayarlar. Konular ve soru sayıları şablona girmez; şablonu bir öğrenciye uyguladığında soru çözümü, konu çalışması ve tekrar <b>o öğrencinin kendi analizine göre</b> kendiliğinden dolar.</p>
    <div class="hafta-sablon-kaydet">
      <label>Bu programı şablon olarak kaydet<input id="hsAd" maxlength="60" value="${esc(varsAd)}"></label>
      <button type="button" class="btn primary" data-hs="kaydet" ${v.bloklar.length ? '' : 'disabled title="Program boş"'}>Şablon olarak kaydet</button>
    </div>
    <div class="hafta-sablonlar">${l.length ? l.map(sb => `<div class="hafta-sablon" data-hs-id="${esc(sb.id)}">
        <div><b>${esc(sb.ad || 'Adsız şablon')}</b><br><span class="muted small">${esc(sablonOzet(sb))}</span></div>
        <div class="hafta-sablon-btn">
          <button type="button" class="btn primary" data-hs="uygula">${esc(o.ad)} için uygula</button>
          <button type="button" class="btn" data-hs="cok">Öğrencilere uygula</button>
          <button type="button" class="btn" data-hs="kopya">Kopyala</button>
          <button type="button" class="btn" data-hs="ad">Adı</button>
          <button type="button" class="btn danger" data-hs="sil">Sil</button>
        </div></div>`).join('') : '<p class="muted">Henüz şablon yok. Yukarıdan bu öğrencinin programını şablon olarak kaydedebilirsin.</p>'}</div>`, [{ ad: 'Kapat' }]);
  $('#dlgIcerik').onclick = e => {
    const btn = e.target.closest('[data-hs]'); if (!btn) return;
    const is = btn.dataset.hs, sb = l.find(x => x.id === btn.closest('[data-hs-id]')?.dataset.hsId);
    if (is === 'kaydet') {
      const ad = $('#hsAd').value.trim() || varsAd;
      if (!v.bloklar.length) { toast('Program boş; önce etkinlik ekle.'); return; }
      const ayni = l.find(x => norm(x.ad) === norm(ad));
      if (ayni) { onayla(`"${ad}" adında bir şablon zaten var. Yerine bu program kaydedilsin mi?`, () => { Object.assign(ayni, haftaSablonOlustur(v, ad), { id: ayni.id }); kaydet(); toast('Şablon güncellendi.'); setTimeout(haftaSablonDialog); }); return; }
      l.push(haftaSablonOlustur(v, ad)); kaydet(); toast('Şablon kaydedildi.'); haftaSablonDialog(); cizHaftalikYerinde(o);
    } else if (!sb) return;
    else if (is === 'uygula') {
      const yap = () => { haftaSablonUygula(sb, o.id); kaydet(); cizHaftalikYerinde(o); toast(`"${sb.ad}" şablonu uygulandı; içerik ${o.ad} öğrencisinin analizine göre doldu.`); };
      if (v.bloklar.length) onayla(`${adSoyad(o)} öğrencisinin şu anki haftalık programı "${sb.ad}" şablonuyla değişsin mi?`, yap); else { yap(); $('#dlg').close?.(); }
    } else if (is === 'cok') haftaSablonOgrencilerDialog(sb);
    else if (is === 'kopya') {
      const kopya = JSON.parse(JSON.stringify(sb)); kopya.id = uid(); kopya.ad = `${sb.ad} (kopya)`; kopya.tarih = bugun();
      l.splice(l.indexOf(sb) + 1, 0, kopya); kaydet(); toast('Şablonun kopyası oluşturuldu.'); haftaSablonDialog(); cizHaftalikYerinde(o);
    } else if (is === 'ad') {
      dialogAc('Şablonun adı', `<label>Ad<input id="hsYeniAd" maxlength="60" value="${esc(sb.ad || '')}"></label>`, [
        { ad: 'Vazgeç', tikla: () => { setTimeout(haftaSablonDialog); } },
        { ad: 'Kaydet', primary: true, tikla: () => { const ad = $('#hsYeniAd').value.trim(); if (!ad) { toast('Ad yaz.'); return false; } sb.ad = ad; kaydet(); setTimeout(haftaSablonDialog); } },
      ]);
    } else if (is === 'sil') {
      onayla(`"${sb.ad}" şablonu silinsin mi? (Öğrencilerin programları değişmez.)`, () => { l.splice(l.indexOf(sb), 1); kaydet(); cizHaftalikYerinde(o); toast('Şablon silindi.'); setTimeout(haftaSablonDialog); });
    }
  };
}
const cizHaftalikYerinde = o => { const y = window.scrollY; cizHaftalik(o); window.scrollTo(0, y); };
function haftaSablonOgrencilerDialog(sb) {
  const o = haftaOgr(); if (!o) return;
  const liste = S.ogrenciler.filter(x => !!x.ornek === !!o.ornek);
  let secilen = () => [];
  dialogAc(`"${sb.ad}" şablonunu öğrencilere uygula`, `<p class="small">Seçtiğin öğrencilerin haftalık programı bu şablonla değişir; her öğrencinin soru çözümü, konu çalışması ve tekrarı kendi analizine göre dolar.</p>
    ${ogrSeciciHtml(liste, { secili: new Set([o.id]), acik: o.sinifId, not: x => S.haftalik?.[x.id]?.bloklar?.length ? '· programı var' : '' })}`, [
    { ad: 'Geri', tikla: () => { setTimeout(haftaSablonDialog); } },
    { ad: 'Uygula', primary: true, tikla: () => {
      const ids = secilen();
      if (!ids.length) { toast('Öğrenci seç.'); return false; }
      let n = 0; ids.forEach(id => { if (haftaSablonUygula(sb, id)) n++; });
      kaydet(); cizHaftalikYerinde(o); toast(`Şablon ${n} öğrenciye uygulandı.`);
    } },
  ]);
  secilen = ogrSeciciKur($('#dlgIcerik .ogr-secici'));
}
function haftaSatirlari(o) {
  const v = haftaVeri(o.id), satir = [];
  for (let w = 0; w < v.haftaSayisi; w++) {
    v.bloklar.slice().sort((a, b) => a.gun - b.gun || a.bas - b.bas).forEach(b => {
      const e = ETK[b.tur] || ETK.ozel, ots = otH(b, w).filter(ot => ot.dk > 0), ad = `${e.ad}${b.not ? ' – ' + b.not : ''}`;
      if (!ots.length) { satir.push([`${w + 1}. hafta`, HAFTA_GUNLER[b.gun], dkYazi(b.bas), dkYazi(b.bit), ad, e.bos ? (ETK[e.bos]?.kisa || ETK[e.bos]?.ad || '') : '', String(b.bit - b.bas), e.bos ? 'Ders: …………  Konu: …………  Soru: ……' : '']); return; }
      let t = b.bas;
      ots.forEach(ot => { satir.push([`${w + 1}. hafta`, HAFTA_GUNLER[b.gun], dkYazi(t), dkYazi(t + ot.dk), ad, etkKisa(ot.tur), String(ot.dk), otIcerikYazi(ot)]); t += ot.dk; });
    });
  }
  return satir;
}
function haftaExcel() {
  const o = haftaOgr(); if (!o) return;
  const v = haftaVeri(o.id);
  renkliExcelIndir([{ ad: 'Haftalık Program', renk: '#E07A8B', baslik: `${v.haftaSayisi > 1 ? v.haftaSayisi + ' HAFTALIK' : 'HAFTALIK'} PROGRAM – ${trUpper(adSoyad(o))} (${sinifAdi(sinifBul(o.sinifId), true)})`,
    aciklama: [`Çalışma oranları: soru çözümü %${v.oran.soru}, konu çalışması %${v.oran.konu}, tekrar %${v.oran.tekrar} · Soru çözümünde her konudan ${v.soruKonu} soru, her ${v.soruDk} dakikada 1 soru · Oturum ${v.oturum} dk`],
    basliklar: ['Hafta', 'Gün', 'Başlangıç', 'Bitiş', 'Etkinlik', 'Çalışma türü', 'Süre (dk)', 'İçerik'], satirlar: haftaSatirlari(o), genislik: [9, 12, 10, 10, 26, 18, 10, 70] }],
    `Haftalik_Program_${dosyaAdi(adSoyad(o))}.xlsx`);
}
/** Yazdır: tablo (saat çizelgesi) mı, yazı (liste) mı — kullanıcı seçer. */
function haftaYazdir() {
  const o = haftaOgr(); if (!o) return;
  const v = haftaVeri(o.id);
  dialogAc('Haftalık programı yazdır', `<p>Nasıl yazdırılsın?</p>
    <div class="hafta-yazdir-sec">
      <label class="cb"><input type="radio" name="hyTur" value="tablo" checked> <b>Tablo olarak</b> <span class="muted small">— ekrandaki gibi saat çizelgesi (günler sütunlarda, renkli bloklar)</span></label>
      <label class="cb"><input type="radio" name="hyTur" value="yazi"> <b>Yazı olarak</b> <span class="muted small">— her günün etkinlikleri ve çalışma içeriği alt alta</span></label>
      <label class="cb"><input type="radio" name="hyTur" value="ikisi"> <b>+İkisi birden</b></label>
    </div>
    ${v.haftaSayisi > 1 ? `<p class="small" style="margin-top:10px">Hangi haftalar? <select id="hyHafta">${opt('hepsi', `Bütün haftalar (${v.haftaSayisi})`)}${Array.from({ length: v.haftaSayisi }, (_, i) => opt(String(i), `Yalnız ${i + 1}. hafta`, false)).join('')}</select></p>` : ''}`, [
    { ad: 'Vazgeç' },
    { ad: 'Yazdır', primary: true, tikla: () => {
      const tur = $('#dlgIcerik input[name=hyTur]:checked')?.value || 'tablo';
      const hs = $('#hyHafta')?.value ?? 'hepsi';
      const haftalar = hs === 'hepsi' ? Array.from({ length: v.haftaSayisi }, (_, i) => i) : [+hs];
      setTimeout(() => haftaYazdirYap(o, tur, haftalar), 0);
    } },
  ]);
}
function haftaYazdirYap(o, tur, haftalar) {
  const v = haftaVeri(o.id);
  const baslik = w => `<h2>${v.haftaSayisi > 1 ? `${w + 1}. hafta – ` : ''}Haftalık program – ${esc(adSoyad(o))} <small>(${esc(sinifAdi(sinifBul(o.sinifId), true))})</small></h2>
    <p class="small">Çalışma oranları: soru çözümü %${v.oran.soru} · konu çalışması %${v.oran.konu} · tekrar %${v.oran.tekrar} · soru çözümünde her konudan ${v.soruKonu} soru, her ${v.soruDk} dakikada 1 soru</p>`;
  // Yazı (liste)
  const yazi = w => `<table class="hafta-yazdir"><tr>${HAFTA_GUNLER.map(g => `<th>${g}</th>`).join('')}</tr><tr>${HAFTA_GUNLER.map((g, gi) => `<td>${v.bloklar.filter(b => b.gun === gi).sort((a, b) => a.bas - b.bas).map(b => {
      const e = ETK[b.tur] || ETK.ozel, ots = otH(b, w).filter(ot => ot.dk > 0);
      return `<div class="hy-blok"><b>${dkYazi(b.bas)}–${dkYazi(b.bit)}</b> ${e.ikon} ${esc(b.not || etkKisa(b.tur))}${ots.length ? `<ul>${ots.map(ot => `<li>${ETK[ot.tur]?.ikon || ''} ${ot.dk} dk: ${esc(otIcerikYazi(ot))}</li>`).join('')}</ul>` : ''}${e.bos ? '<div class="hy-bos">Ders: ……………<br>Konu: ……………<br>Soru: ………</div>' : ''}</div>`;
    }).join('')}</td>`).join('')}</tr></table>`;
  // Tablo (saat çizelgesi): yatay A4'e sığacak ölçek
  const tablo = w => {
    const bas = v.bas * 60, bit = v.bit * 60, saatPx = Math.max(22, Math.min(36, Math.floor(560 / Math.max(1, v.bit - v.bas)))), px = saatPx / 60, yuk = (bit - bas) * px;
    return `<div class="hy-cizelge" style="--saat-px:${saatPx}px">
      <div class="hy-saatler"><div class="hy-gun-ad">&nbsp;</div><div class="hy-saat-alan" style="height:${yuk}px">${Array.from({ length: v.bit - v.bas + 1 }, (_, i) => `<span style="top:${i * saatPx}px">${String(v.bas + i).padStart(2, '0')}:00</span>`).join('')}</div></div>
      ${HAFTA_GUNLER.map((g, gi) => {
        const l = v.bloklar.filter(b => b.gun === gi && b.bit > bas && b.bas < bit), ser = haftaSeritler(l);
        return `<div class="hy-gun"><div class="hy-gun-ad">${g}</div><div class="hy-gun-alan" style="height:${yuk}px">${l.map(b => {
          const e = ETK[b.tur] || ETK.ozel, s = ser.get(b.id) || { serit: 0, n: 1 }, ots = otH(b, w).filter(ot => ot.dk > 0);
          const ust = (Math.max(b.bas, bas) - bas) * px, h = Math.max(10, (Math.min(b.bit, bit) - Math.max(b.bas, bas)) * px);
          return `<div class="hy-c-blok${ots.length ? '' : ' tekil'}" style="top:${ust}px;height:${h}px;left:${100 * s.serit / s.n}%;width:${100 / s.n}%;background:${e.renk}">
            <div class="hy-c-ust sigdir"><b>${dkYazi(b.bas)}–${dkYazi(b.bit)}</b> ${e.ikon} ${esc(b.not || etkKisa(b.tur))}</div>
            ${ots.length ? ots.map(ot => `<div class="hy-c-ot sigdir" style="flex:${ot.dk} 1 0;background:${otRenk(ot, e.renk)}">${otSegIc(ot, v)}</div>`).join('') : ''}
            ${e.bos ? '<div class="hy-c-bos">Ders: ………… Konu: …………</div>' : ''}</div>`;
        }).join('')}</div></div>`;
      }).join('')}
    </div>`;
  };
  const parca = w => [tur !== 'yazi' && `<section class="hy-hafta">${baslik(w)}${tablo(w)}</section>`, tur !== 'tablo' && `<section class="hy-hafta">${baslik(w)}${yazi(w)}</section>`].filter(Boolean).join('');
  yazdir(`<style>@page { size: A4 landscape; margin: 8mm; }</style>${haftalar.map(parca).join('')}`,
    `Haftalık Program - ${adSoyad(o)} - ${tarihTr(bugun())}`);
  const pa = $('#printArea'), eski = pa.getAttribute('style');
  pa.style.cssText = 'display:block;position:fixed;left:-20000px;top:0;width:1060px;visibility:hidden';
  try { yaziSigdir(pa, 5); } finally { if (eski === null) pa.removeAttribute('style'); else pa.setAttribute('style', eski); }
}
// --- Sürükle-bırak (fare ve dokunmatik) ---
let hpSur = null;
function haftaNoktaDk(alanEl, clientY, ofsDk = 0) {
  const o = haftaOgr(); const v = haftaVeri(o.id);
  const r = alanEl.getBoundingClientRect();
  const dk = v.bas * 60 + (clientY - r.top) / (36 / 60) - ofsDk;
  return Math.max(0, Math.min(1440, Math.round(dk / 15) * 15));
}
function haftaOlaylari() {
  const alan = $('#haftalikAlan');
  if (!alan) return;
  alan.addEventListener('toggle', e => { if (e.target.id === 'haftaKart') { haftaAcik = e.target.open; haftaSigdir(); } }, true);
  let sigZaman = 0; window.addEventListener('resize', () => { clearTimeout(sigZaman); sigZaman = setTimeout(haftaSigdir, 200); });
  alan.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    const boy = e.target.closest('[data-boyut]'), chip = e.target.closest('[data-hp-tur]'), blok = e.target.closest('[data-blok]');
    if (!boy && !chip && !blok) return;
    const o = haftaOgr(); if (!o) return;
    const v = haftaVeri(o.id);
    if (blok && !boy && (e.ctrlKey || e.metaKey || haftaSecMod)) {   // seç / seçimi kaldır (sürükleme yok)
      e.preventDefault(); haftaSecimDegis(blok.dataset.blok); haftaSonGun = +blok.closest('.hg-alan')?.dataset.gun || 0; haftaSecimCiz(o); return;
    }
    if (boy) { e.preventDefault(); const bb = v.bloklar.find(x => x.id === boy.dataset.boyut); hpSur = { mod: 'boyut', id: boy.dataset.boyut, el: boy.closest('.hp-blok'), basladi: true, x0: e.clientX, y0: e.clientY, bit0: bb?.bit }; return; }
    const b = blok ? v.bloklar.find(x => x.id === blok.dataset.blok) : null;
    hpSur = { mod: chip ? 'yeni' : 'tasi', tur: chip ? chip.dataset.hpTur : b?.tur, id: b?.id, x0: e.clientX, y0: e.clientY, basladi: false, kaynak: chip || blok,
      ofsDk: b && blok ? Math.max(0, (e.clientY - blok.getBoundingClientRect().top) / (36 / 60)) : 0 };
  });
  document.addEventListener('pointermove', e => {
    if (!hpSur) return;
    const o = haftaOgr(); if (!o) { hpSur = null; return; }
    const v = haftaVeri(o.id);
    if (hpSur.mod === 'boyut') {
      const b = v.bloklar.find(x => x.id === hpSur.id), alanEl = hpSur.el?.parentElement;
      if (!b || !alanEl) return;
      const bt = Math.min(1440, Math.max(b.bas + 15, (hpSur.bit0 ?? b.bit) + Math.round((e.clientY - hpSur.y0) / (36 / 60) / 15) * 15));
      hpSur.yeniBit = bt;
      hpSur.el.style.height = Math.max(14, (bt - Math.max(b.bas, v.bas * 60)) * 36 / 60) + 'px';
      hpSur.el.querySelector('.hb-ust b').textContent = `${dkYazi(b.bas)}–${dkYazi(bt)}`;
      return;
    }
    if (!hpSur.basladi) {
      if (Math.hypot(e.clientX - hpSur.x0, e.clientY - hpSur.y0) < 6) return;
      hpSur.basladi = true;
      const g = document.createElement('div');
      g.className = 'hp-hayalet';
      const etk = ETK[hpSur.tur] || ETK.ozel;
      g.style.setProperty('--r', etk.renk);
      g.textContent = `${etk.ikon} ${etk.ad}`;
      document.body.appendChild(g);
      hpSur.g = g;
      if (hpSur.mod === 'tasi') hpSur.kaynak.classList.add('tasiniyor');
    }
    e.preventDefault();
    hpSur.sonX = e.clientX; hpSur.sonY = e.clientY;
    if (!hpSur.kaydir) hpSur.kaydir = requestAnimationFrame(haftaOtoKaydir);
    haftaHedefGoster(e.clientX, e.clientY);
  }, { passive: false });
  // Sürüklerken ekranın kenarına gelince sayfa (ve tablo) kendiliğinden kayar
  function haftaOtoKaydir() {
    if (!hpSur || !hpSur.basladi) return;
    const x = hpSur.sonX, y = hpSur.sonY, kenar = 70;
    let dy = 0;
    if (y > innerHeight - kenar) dy = Math.ceil((y - (innerHeight - kenar)) / 4);
    else if (y < kenar) dy = -Math.ceil((kenar - y) / 4);
    if (dy) window.scrollBy(0, dy);
    const kap = $('#haftaKart .hafta-kap');
    if (kap) {
      const r = kap.getBoundingClientRect();
      if (y > r.top && y < r.bottom) { if (x > r.right - 50) kap.scrollLeft += 10; else if (x < r.left + 50) kap.scrollLeft -= 10; }
    }
    if (dy) haftaHedefGoster(x, y);
    hpSur.kaydir = requestAnimationFrame(haftaOtoKaydir);
  }
  function haftaHedefGoster(x, y) {
    const o = haftaOgr(); if (!o || !hpSur?.g) return;
    const v = haftaVeri(o.id);
    hpSur.g.style.left = (x + 12) + 'px'; hpSur.g.style.top = (y + 8) + 'px';
    const hedef = document.elementFromPoint(x, y)?.closest('.hg-alan');
    $$('.hg-alan.uzerinde').forEach(x => { if (x !== hedef) x.classList.remove('uzerinde'); });
    if (hedef) {
      hedef.classList.add('uzerinde');
      const b = hpSur.mod === 'tasi' ? v.bloklar.find(x => x.id === hpSur.id) : null;
      const sure = b ? b.bit - b.bas : (ETK[hpSur.tur]?.sure || 60);
      const bs = haftaNoktaDk(hedef, y, hpSur.ofsDk);
      const etk = ETK[hpSur.tur] || ETK.ozel;
      hpSur.g.textContent = `${etk.ikon} ${HAFTA_GUNLER[+hedef.dataset.gun]} ${dkYazi(bs)}–${dkYazi(Math.min(1440, bs + sure))}`;
    }
  }
  const bitir = e => {
    if (!hpSur) return;
    const s = hpSur; hpSur = null;
    if (s.kaydir) cancelAnimationFrame(s.kaydir);
    s.g?.remove(); s.kaynak?.classList.remove('tasiniyor'); $$('.hg-alan.uzerinde').forEach(x => x.classList.remove('uzerinde'));
    const o = haftaOgr(); if (!o) return;
    const v = haftaVeri(o.id);
    if (s.mod === 'boyut') { const b = v.bloklar.find(x => x.id === s.id); if (b && s.yeniBit) { b.bit = s.yeniBit; haftaKaydet(o); } return; }
    if (!s.basladi) {           // tıklama
      if (e.type === 'pointercancel') return;
      if (s.mod === 'yeni') haftaAralikDialog(s.tur); else haftaBlokDialog(s.id);
      return;
    }
    const hedef = document.elementFromPoint(e.clientX, e.clientY)?.closest('.hg-alan');
    if (!hedef) return;
    const gun = +hedef.dataset.gun;
    if (s.mod === 'yeni') {
      const bs = haftaNoktaDk(hedef, e.clientY);
      haftaBlokEkle(v, gun, bs, Math.min(1440, bs + (ETK[s.tur]?.sure || 60)), s.tur);
    } else {
      const b = v.bloklar.find(x => x.id === s.id); if (!b) return;
      const sure = b.bit - b.bas, bs = Math.min(1440 - 15, haftaNoktaDk(hedef, e.clientY, s.ofsDk));
      b.gun = gun; b.bas = bs; b.bit = Math.min(1440, bs + sure);
    }
    haftaKaydet(o);
  };
  document.addEventListener('pointerup', bitir);
  // Ctrl+V'nin gideceği gün: farenin üstünde olduğu gün
  alan.addEventListener('pointerover', e => { const g = e.target.closest('.hg-alan, [data-hg-gun]'); if (g) haftaSonGun = +(g.dataset.gun ?? g.dataset.hgGun) || 0; });
  // Klavye: Ctrl+C kopyala, Ctrl+V yapıştır, Ctrl+A hepsini seç, Delete sil, Esc seçimi kaldır
  document.addEventListener('keydown', e => {
    if (!haftaAcik || $('#dlg')?.open || !$('#haftaKart')?.open) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    if (!$('#haftalikAlan')?.offsetParent) return;   // sekme görünmüyor
    const o = haftaOgr(); if (!o) return;
    const v = haftaVeri(o.id), ctrl = e.ctrlKey || e.metaKey, t = e.key.toLowerCase();
    if (ctrl && t === 'c' && haftaSecim.size) { e.preventDefault(); haftaSecimKopyala(v); haftaSecimCiz(o); }
    else if (ctrl && t === 'v' && haftaPano) { e.preventDefault(); haftaYapistir(o, [haftaSonGun]); }
    else if (ctrl && t === 'a') { e.preventDefault(); v.bloklar.forEach(b => haftaSecim.add(b.id)); haftaSecimCiz(o); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && haftaSecim.size) { e.preventDefault(); onayla(`Seçili ${haftaSecim.size} etkinlik silinsin mi?`, () => { v.bloklar = v.bloklar.filter(b => !haftaSecim.has(b.id)); haftaSecim.clear(); haftaKaydet(o); }); }
    else if (e.key === 'Escape' && haftaSecim.size) { haftaSecim.clear(); haftaSecimCiz(o); }
  });
  document.addEventListener('pointercancel', bitir);
  alan.addEventListener('keydown', e => { const b = e.target.closest('[data-blok]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); haftaBlokDialog(b.dataset.blok); } });
  alan.addEventListener('click', e => {
    const o = haftaOgr(); if (!o) return;
    const ds = e.target.closest('[data-hp-ders-sil]');
    if (ds) { const v = haftaVeri(o.id); v.dersHedef = { ...haftaDersHedef(o, v) }; delete v.dersHedef[ds.dataset.hpDersSil]; v.dersOto = false; haftaKaydet(o); return; }
    const gb = e.target.closest('[data-hg-gun]');
    if (gb) {
      const gun = +gb.dataset.hgGun; haftaSonGun = gun;
      if (e.ctrlKey || e.metaKey || haftaSecMod) {
        const l = haftaVeri(o.id).bloklar.filter(b => b.gun === gun);
        const hepsi = l.length && l.every(b => haftaSecim.has(b.id));
        l.forEach(b => hepsi ? haftaSecim.delete(b.id) : haftaSecim.add(b.id));
        haftaSecimCiz(o);
      }
      return;
    }
    const sc = e.target.closest('[data-hp-sec]');
    if (sc) {
      const v = haftaVeri(o.id), is = sc.dataset.hpSec;
      if (is === 'mod') haftaSecMod = !haftaSecMod;
      else if (is === 'kopyala') haftaSecimKopyala(v);
      else if (is === 'kaldir') haftaSecim.clear();
      else if (is === 'pano-bosalt') haftaPano = null;
      else if (is === 'sil') {
        const n = haftaSecim.size;
        onayla(`Seçili ${n} etkinlik silinsin mi?`, () => { v.bloklar = v.bloklar.filter(b => !haftaSecim.has(b.id)); haftaSecim.clear(); haftaKaydet(o); });
        return;
      }
      haftaSecimCiz(o); return;
    }
    const yp = e.target.closest('[data-hp-yapistir]');
    if (yp) { haftaYapistir(o, yp.dataset.hpYapistir.split(',').map(Number)); return; }
    const hb = e.target.closest('[data-hp-hafta]');
    if (hb) { haftaSecili = +hb.dataset.hpHafta; const y = window.scrollY; cizHaftalik(o); window.scrollTo(0, y); return; }
    const id = e.target.closest('button')?.id;
    if (id === 'hpAralik') haftaAralikDialog();
    else if (id === 'hpDoldur') { haftaKaydet(o); toast('Program yeniden dolduruldu.'); }
    else if (id === 'hpKopyala') haftaKopyalaDialog();
    else if (id === 'hpSablon') haftaSablonDialog();
    else if (id === 'hpDersOto') { const v = haftaVeri(o.id); v.dersOto = true; haftaKaydet(o); toast('Sorular analize göre derslere dağıtıldı.'); }
    else if (id === 'hpYazdir') haftaYazdir();
    else if (id === 'hpExcel') haftaExcel();
    else if (id === 'hpTemizle') onayla('Bu öğrencinin haftalık programı silinsin mi?', () => { haftaVeri(o.id).bloklar = []; haftaKaydet(o, false); });
  });
  // Oran çubukları: biri değişince diğer ikisi orantılı ayarlanır (toplam %100)
  alan.addEventListener('input', e => {
    const t = e.target.dataset.hpOran;
    if (!t) return;
    const o = haftaOgr(); if (!o) return;
    const v = haftaVeri(o.id), yeni = +e.target.value;
    const digerleri = CALISMA_TURLERI.map(([x]) => x).filter(x => x !== t);
    const eskiT = digerleri.reduce((a, x) => a + (v.oran[x] || 0), 0), kalan = 100 - yeni;
    v.oran[t] = yeni;
    digerleri.forEach((x, i) => { v.oran[x] = eskiT ? Math.round(kalan * (v.oran[x] || 0) / eskiT / 5) * 5 : Math.round(kalan / 2 / 5) * 5; });
    const fark = 100 - (v.oran.soru + v.oran.konu + v.oran.tekrar);
    v.oran[digerleri[0]] = Math.max(0, v.oran[digerleri[0]] + fark);
    CALISMA_TURLERI.forEach(([x]) => { const r = alan.querySelector(`[data-hp-oran="${x}"]`), y = alan.querySelector(`[data-hp-oran-yazi="${x}"]`); if (r && x !== t) r.value = v.oran[x]; if (y) y.textContent = '%' + v.oran[x]; });
  });
  alan.addEventListener('change', e => {
    const o = haftaOgr(); if (!o) return;
    const v = haftaVeri(o.id);
    if (e.target.dataset.hpOran) { haftaKaydet(o); return; }
    if (e.target.dataset.hpDers !== undefined) {
      v.dersHedef = { ...haftaDersHedef(o, v) }; v.dersHedef[e.target.dataset.hpDers] = Math.max(0, Math.min(2000, parseInt(e.target.value, 10) || 0)); v.dersOto = false;
      haftaKaydet(o); return;
    }
    if (e.target.id === 'hpDersEkle') {
      if (!e.target.value) return;
      v.dersHedef = { ...haftaDersHedef(o, v), [e.target.value]: 20 }; v.dersOto = false;
      haftaKaydet(o); return;
    }
    const sayi = (el, min, max) => Math.max(min, Math.min(max, parseInt(el.value, 10) || min));
    if (e.target.id === 'hpSoruKonu') v.soruKonu = sayi(e.target, 1, 300);
    else if (e.target.id === 'hpSoruDk') v.soruDk = Math.max(0.5, Math.min(15, Math.round((parseFloat(String(e.target.value).replace(',', '.')) || 2) * 2) / 2));
    else if (e.target.id === 'hpOturum') v.oturum = sayi(e.target, 15, 120);
    else if (e.target.id === 'hpBas') v.bas = Math.min(sayi(e.target, 0, 23), v.bit - 1);
    else if (e.target.id === 'hpBit') v.bit = Math.max(sayi(e.target, 1, 24), v.bas + 1);
    else if (e.target.id === 'hpDersAdi') { v.dersAdi = e.target.value; haftaKaydet(o, false); return; }
    else if (e.target.id === 'hpKutuIcerik') { v.kutuIcerik = e.target.value; haftaKaydet(o, false); return; }
    else if (e.target.id === 'hpHaftaSayi') { v.haftaSayisi = sayi(e.target, 1, 10); if (haftaSecili >= v.haftaSayisi) haftaSecili = 0; }
    else return;
    haftaKaydet(o);
  });
}
