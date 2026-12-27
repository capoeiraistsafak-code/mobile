/* Kritik Kazanım Takip · K12 sınav dosyaları, karneler ve yayınlar
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// K12 SINAV DOSYALARI: "Sınav Ayrıntı Raporu" (Excel: cevap anahtarı + kazanımlar) ve
// "Sınav Karnesi" (PDF: her sayfa bir öğrenci; konu tablosunda her soru için doğru/yanlış).
// Sınav, öğrenciler ve sınıflar bulunur; yoksa açılır. Sonuçlar girilir.
// Sonuç değerleri: 'Y' yanlış, 'B' boş, 'X' bu soruya girmedi (seçmeli blok), yazılmayan = doğru.
// ---------------------------------------------------------------------------
const trBas = w => trUpper(w.charAt(0)) + trLower(w.slice(1));
const adDuzelt = s => String(s || '').trim().split(/\s+/).filter(Boolean).map(w => w.split('-').map(trBas).join('-')).join(' ');
/** "HİRANUR DOĞAN" → { ad: 'Hiranur', soyad: 'Doğan' } (son kelime soyad). */
function adSoyadAyir(tam) {
  const p = adDuzelt(tam).split(' ');
  return p.length < 2 ? { ad: p[0] || '', soyad: '' } : { ad: p.slice(0, -1).join(' '), soyad: p[p.length - 1] };
}
/** İki ad aynı kişi olabilir mi? Soyad aynı ve adlardan biri diğerinin içinde ("Ayşe Nur" ~ "Ayşe", "Ayşenur" ~ "Ayşe Nur"). */
function adUyumlu(a1, s1, a2, s2) {
  if (!norm(s1) || norm(s1) !== norm(s2)) return false;
  const k1 = String(a1).split(/\s+/).map(norm).filter(Boolean), k2 = String(a2).split(/\s+/).map(norm).filter(Boolean);
  if (!k1.length || !k2.length) return false;
  if (k1.join('') === k2.join('')) return true;
  return k1.every(x => k2.includes(x)) || k2.every(x => k1.includes(x));
}
const noNormal = v => String(v ?? '').replace(/\s+/g, '').replace(/^0+(?=\d)/, '');
/** Öğrenciyi bulur: önce TC, sonra numara + uyumlu ad, sonra (numara yoksa) aynı sınıfta/seviyede uyumlu ad. */
function ogrenciBulEslestir({ ad, soyad, no, tc, sinifId, seviye }, ornek = false) {
  const havuz = S.ogrenciler.filter(o => !!o.ornek === !!ornek);
  if (tc) { const o = havuz.find(o => o.tc && o.tc === tc); if (o) return o; }
  if (no) {
    const ayniNo = havuz.filter(o => o.no && noNormal(o.no) === noNormal(no));
    const o = ayniNo.find(o => adUyumlu(o.ad, o.soyad, ad, soyad));
    if (o) return o;
  }
  const uyumlu = havuz.filter(o => adUyumlu(o.ad, o.soyad, ad, soyad) && (!no || !o.no || noNormal(o.no) === noNormal(no)) && (!tc || !o.tc));
  return (sinifId && uyumlu.find(o => o.sinifId === sinifId))
    || (seviye && uyumlu.find(o => sinifBul(o.sinifId)?.seviye === seviye))
    || (uyumlu.length === 1 && !sinifId && !seviye ? uyumlu[0] : null);
}
/** Öğrencinin sonucu olan en son sınavın tarihi (haric: hesaba katılmayan sınav). */
function ogrSonSinavTarihi(oid, haric = null) {
  let t = '';
  for (const s of S.sinavlar) if (s.id !== haric && S.sonuclar[s.id]?.[oid] && String(s.tarih || '') > t) t = String(s.tarih || '');
  return t;
}
/** Sınav, öğrencinin en son tarihli sınavıysa öğrenciyi sınavdaki şubesine aktarır (şube yoksa açılır). */
function sinifDegistir(o, sb, s) {
  if (!o || !sb || !sb.seviye) return null;
  const son = ogrSonSinavTarihi(o.id, s.id);
  if (son && String(s.tarih || '') < son) return null;     // daha yeni bir sınavda başka sınıftaydı
  let hedef = sinifAra(sb), yeni = '';
  if (hedef?.id === o.sinifId) return null;
  if (!hedef) { const r = sinifBulAc(sb); hedef = r.c; if (r.yeni) yeni = sinifAdi(r.c); }
  if (hedef.id === o.sinifId) return null;
  const eski = sinifBul(o.sinifId);
  o.sinifId = hedef.id;
  return { yazi: `${adSoyad(o)} (${eski ? sinifAdi(eski, true) : '?'} → ${sinifAdi(hedef, true)})`, yeni };
}
/** Aynı öğrenci iki kez kayıtlıysa (aynı TC ya da aynı numara + aynı ad soyad) tek kayıtta birleştirir.
 *  Kalan kayıt, en son tarihli sınavdaki kayıttır; öğrenci o sınavdaki sınıfında görünür. */
function ogrenciCiftleriniBirlestir() {
  const l = S.ogrenciler.filter(o => !o.ornek);
  const gitti = new Set(), birlesen = [];
  const ayni = (a, b) => (a.tc && b.tc) ? a.tc === b.tc
    : !!(a.no && b.no && noNormal(a.no) === noNormal(b.no) && adUyumlu(a.ad, a.soyad, b.ad, b.soyad));
  for (let i = 0; i < l.length; i++) {
    let a = l[i];
    if (gitti.has(a.id)) continue;
    for (let j = i + 1; j < l.length; j++) {
      const b = l[j];
      if (gitti.has(b.id) || !ayni(a, b)) continue;
      const [kal, git] = ogrSonSinavTarihi(b.id) > ogrSonSinavTarihi(a.id) ? [b, a] : [a, b];
      ogrenciBirlestir(kal, git);
      gitti.add(git.id);
      birlesen.push(adSoyad(kal));
      if (git === a) a = kal;
    }
  }
  if (gitti.size) S.ogrenciler = S.ogrenciler.filter(o => !gitti.has(o.id));
  return birlesen;
}
function ogrenciBirlestir(kal, git) {
  for (const sid of Object.keys(S.sonuclar)) {
    const r = S.sonuclar[sid];
    if (!r[git.id]) continue;
    if (!r[kal.id]) r[kal.id] = r[git.id];
    delete r[git.id];
  }
  S.planlar.forEach(p => { if (p.ogrenciId === git.id) p.ogrenciId = kal.id; });
  if (S.icKayitlar) { const var_ = new Set(S.icKayitlar.filter(k => k.ogrId === kal.id).map(k => k.donem)); S.icKayitlar = S.icKayitlar.filter(k => k.ogrId !== git.id || !var_.has(k.donem)); S.icKayitlar.forEach(k => { if (k.ogrId === git.id) k.ogrId = kal.id; }); }
  if (S.haftalik?.[git.id]) { if (!S.haftalik[kal.id]) S.haftalik[kal.id] = S.haftalik[git.id]; delete S.haftalik[git.id]; }
  const degis = l => [...new Set((l || []).map(id => id === git.id ? kal.id : id))];
  Object.values(S.etutDuzen || {}).forEach(dz => { dz.ekle = degis(dz.ekle); dz.cikar = degis(dz.cikar); });
  (S.etutler || []).forEach(v => { v.ogrenciler = degis(v.ogrenciler); });
  (S.anketler || []).forEach(k => { const var_ = k.cevaplar.some(c => c.kisi === kal.id); k.cevaplar = k.cevaplar.filter(c => c.kisi !== git.id || !var_); k.cevaplar.forEach(c => { if (c.kisi === git.id) c.kisi = kal.id; }); });
  if (!kal.no && git.no) kal.no = git.no;
  if (!kal.tc && git.tc) kal.tc = git.tc;
  if (String(git.ad || '').length > String(kal.ad || '').length && adUyumlu(kal.ad, kal.soyad, git.ad, git.soyad)) kal.ad = git.ad;   // ikinci adı da yazılı olan
}
/** Karnedeki şube yazısı: "12/MF-A OKUL", "12/MF/A KURS", "12/12/DK" → { seviye, sube, tip }. */
function karneSubeCoz(metin) {
  let t = String(metin || '').trim();
  if (!t) return null;
  let tip = null;
  const son = /\s+(OKUL|KURS|DERSHANE|ETÜT|DENEME\s+KUL[ÜU]B[ÜU])$/i.exec(t);
  if (son) { tip = /okul/i.test(son[1]) ? 'okul' : /deneme/i.test(son[1]) ? dkTip() : 'kurs'; t = t.slice(0, son.index).trim(); }
  let parca = t.split(/[\/\s]+/).filter(Boolean);
  if (parca.some(x => /^DK$/i.test(x))) { tip = dkTip(); parca = parca.filter(x => !/^DK$/i.test(x)); t = parca.join('/'); }
  const seviye = seviyeCoz(parca[0]);
  if (!seviye || !S.seviyeler.includes(seviye)) { const c = sinifCoz(t); return c ? { ...c, tip } : null; }
  const sube = trUpper(parca.slice(1).filter(x => norm(x) !== norm(parca[0])).join('-')) || '';
  return { seviye, sube, tip };
}
/** Sınıfı bulur (açmaz). */
function sinifAra({ seviye, sube, tip }) {
  const kurum = seviyeliKurum(seviye, tip || varsayilanTip());
  return S.siniflar.find(x => !x.ornek && x.kurum === kurum && x.seviye === seviye && trUpper(x.sube) === trUpper(sube))
    || (!tip ? S.siniflar.find(x => !x.ornek && x.seviye === seviye && trUpper(x.sube) === trUpper(sube)) : null) || null;
}
/** Sınıfı bulur, yoksa açar. */
function sinifBulAc({ seviye, sube, tip }) {
  let c = sinifAra({ seviye, sube, tip });
  if (c) return { c, yeni: false };
  const kurum = seviyeliKurum(seviye, tip || varsayilanTip());
  c = { id: uid(), kurum, seviye, sube: trUpper(sube) };
  S.siniflar.push(c);
  return { c, yeni: true };
}
const sinavAdlari = ad => S.sinavlar.filter(s => !s.ornek && (norm(s.ad) === norm(ad) || norm(s.kaynakAd || '') === norm(ad)));
/** Aynı adlı sınavlardan en son tarihlisi (rapor Excel'inde tarih yoktur). */
const sinavAdBul = ad => sinavAdlari(ad).sort((a, b) => cmpTr(b.tarih || '', a.tarih || ''))[0];
// Sınav türleri Ayarlar'dan eklenir, adı değiştirilir ya da silinir (S.sinavTurleri). "Diğer" her zaman vardır ve sondadır.
// Tür, sınavın adından tahmin edilir (adında türün adı geçiyorsa o tür; yoksa soru sayısından); Sınavlar sekmesinden elle de seçilebilir.
const DIGER_TUR = 'Diğer';
const VARSAYILAN_SINAV_TURLERI = ['TYT', 'AYT', 'LGS', DIGER_TUR];
let SINAV_TURLERI = VARSAYILAN_SINAV_TURLERI.slice();
/** S.sinavTurleri'ni doğrular. LGS'nin olmadığı eski kayıtlarda LGS eklenir ve "Diğer" sınavlar yeniden tahmin edilir. */
function sinavTurleriYukle() {
  let yeniLgs = false;
  if (!Array.isArray(S.sinavTurleri) || !S.sinavTurleri.length) { S.sinavTurleri = VARSAYILAN_SINAV_TURLERI.slice(); yeniLgs = true; }
  S.sinavTurleri = [...new Set(S.sinavTurleri.map(t => String(t).trim()).filter(t => t && t !== DIGER_TUR)), DIGER_TUR];
  SINAV_TURLERI = S.sinavTurleri;
  if (yeniLgs) {
    if (Array.isArray(S.ayarlar?.sinavTurleri) && !S.ayarlar.sinavTurleri.includes('LGS')) S.ayarlar.sinavTurleri.push('LGS');
    (S.sinavlar || []).forEach(x => { if (x.tur === DIGER_TUR && !x.turElle) delete x.tur; });
  }
}
function sinavTuruTahmin(ad, n = 0) {
  const t = ' ' + trUpper(ad).replace(/[^A-ZÇĞİÖŞÜ0-9]+/g, ' ') + ' ';
  const gecer = tur => { const k = trUpper(tur).replace(/[^A-ZÇĞİÖŞÜ0-9]+/g, ' ').trim(); return !!k && (t.includes(' ' + k + ' ') || new RegExp(' ' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\d').test(t)); };
  const tyt = SINAV_TURLERI.includes('TYT') && gecer('TYT'), ayt = SINAV_TURLERI.includes('AYT') && gecer('AYT');
  if (tyt && ayt) return n > 125 ? 'AYT' : 'TYT';
  const bulunan = SINAV_TURLERI.find(x => x !== DIGER_TUR && gecer(x));
  if (bulunan) return bulunan;
  // Adında tür yoksa soru sayısından: TYT 120/125, AYT 160/166, LGS 90 soru
  const sayidan = { 120: 'TYT', 125: 'TYT', 160: 'AYT', 166: 'AYT', 90: 'LGS' }[n];
  if (sayidan && SINAV_TURLERI.includes(sayidan)) return sayidan;
  return DIGER_TUR;
}
// ---------------------------------------------------------------------------
// YAYINLAR: sınavın hangi yayına ait olduğu, sınav adındaki yayın adından bulunur.
// Karşılaştırma büyük/küçük harf ve Türkçe karakter (ı/i, ş/s …) farkı gözetmez. Ad, sınav adındaki aynı uzunluktaki
// kelime öbekleriyle karşılaştırılır; en az %80 benzerse (ör. "Bilgi Sarmalı" ~ "Bilgi Sarmal", "Apotemı" ~ "Apotemi")
// sınav o yayına sayılır. 4 harf ve kısa adlar (3D, 345, Çap) yanlış eşleşmesin diye ancak birebir kelime olarak geçerse sayılır.
// ---------------------------------------------------------------------------
const YAYIN_BENZERLIK = 0.8;
const VARSAYILAN_YAYINLAR = ['3D', '345', 'Apotemi', 'Bilgi Sarmal', 'Limit', 'Karekök', 'Endemik', 'Paraf', 'Özdebir', 'Töder', 'Hız ve Renk', 'Yayın Denizi', 'Orijinal', 'Palme', 'Çap', 'Okyanus', 'Kafa Dengi', 'Tonguç', 'Nartest', 'Kurmay', 'Acil', 'Bilfen', 'Hiper Zeka', 'Miray', 'Toprak', 'Benim Hocam', 'Doktrin'];
const yayinKelimeler = s => trLower(String(s || '')).replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
  .replace(/[âàá]/g, 'a').replace(/[îí]/g, 'i').replace(/[ûú]/g, 'u').split(/[^a-z0-9]+/).filter(Boolean);
function benzerlik(a, b) {
  if (a === b) return 1;
  const m = a.length, n = b.length;
  if (!m || !n) return 0;
  let onceki = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const su = [i];
    for (let j = 1; j <= n; j++) su[j] = Math.min(onceki[j] + 1, su[j - 1] + 1, onceki[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    onceki = su;
  }
  return 1 - onceki[n] / Math.max(m, n);
}
function yayinlariYukle() {
  if (!Array.isArray(S.yayinlar)) S.yayinlar = VARSAYILAN_YAYINLAR.slice();
  S.yayinlar = [...new Set(S.yayinlar.map(x => String(x).trim().replace(/\s+/g, ' ')).filter(Boolean))];
  yayinOnbellek.clear();
}
const yayinOnbellek = new Map();
/** Sınav adına en çok benzeyen yayın (yoksa ''). */
function yayinTahmin(ad) {
  const key = String(ad || '');
  if (yayinOnbellek.has(key)) return yayinOnbellek.get(key);
  const k = yayinKelimeler(key);
  let en = '', enPuan = 0;
  for (const y of S.yayinlar || []) {
    const yk = yayinKelimeler(y), yt = yk.join('');
    if (!yt) continue;
    let puan = 0;
    if (yt.length <= 4) puan = (k.includes(yt) || (yk.length > 1 && k.join(' ').includes(yk.join(' ')))) ? 1 : 0;
    else for (let w = Math.max(1, yk.length - 1); w <= yk.length + 1; w++)
      for (let i = 0; i + w <= k.length; i++) { const p = benzerlik(yt, k.slice(i, i + w).join('')); if (p > puan) puan = p; }
    if (puan >= YAYIN_BENZERLIK && (puan > enPuan || (puan === enPuan && yt.length > yayinKelimeler(en).join('').length))) { en = y; enPuan = puan; }
  }
  yayinOnbellek.set(key, en);
  return en;
}
/** Sınavın yayını: elle seçildiyse o ('-' = yayın yok), yoksa addan bulunan. */
function sinavYayini(s) {
  if (s.yayin === '-') return '';
  if (s.yayin && (S.yayinlar || []).includes(s.yayin)) return s.yayin;
  return yayinTahmin(s.ad);
}
/** Grafik etiketi: önce tür (TYT/AYT/LGS…), sonra yayın; yayın bulunamazsa sınavın adı. */
function sinavKisaAd(s) {
  const tur = sinavTuru(s), y = sinavYayini(s);
  const ad = String(s.ad || '').replace(/\s+/g, ' ').trim();
  if (y) return tur && tur !== DIGER_TUR ? `${tur} · ${y}` : y;
  return tur && tur !== DIGER_TUR && !trUpper(ad).includes(trUpper(tur)) ? `${tur} · ${ad}` : ad;
}
function yayinEkle() {
  const inp = $('#yeniYayin'), ad = inp.value.trim().replace(/\s+/g, ' ');
  if (!ad) { toast('Yayın adını yazın (ör. Apotemi).'); return; }
  if (S.yayinlar.some(y => yayinKelimeler(y).join('') === yayinKelimeler(ad).join(''))) { toast('Bu yayın zaten var.'); return; }
  S.yayinlar.push(ad); yayinOnbellek.clear();
  const n = S.sinavlar.filter(s => !s.ornek && sinavYayini(s) === ad).length;
  inp.value = ''; kaydet(); kurumAyarCiz();
  toast(`“${ad}” eklendi.${n ? ` Adı bu yayına benzeyen ${n} sınav bu yayına sayıldı.` : ''}`, 4000);
}
function yayinDuzenle(eski) {
  dialogAc('Yayının adı', `<label>Yeni ad<input id="yayinAd" value="${esc(eski)}" maxlength="40"></label>`, [
    { ad: 'Vazgeç' },
    { ad: 'Kaydet', primary: true, tikla: () => {
      const ad = $('#yayinAd').value.trim().replace(/\s+/g, ' ');
      if (!ad) { toast('Ad boş olamaz.'); return false; }
      if (S.yayinlar.some(y => y !== eski && yayinKelimeler(y).join('') === yayinKelimeler(ad).join(''))) { toast('Bu adda bir yayın zaten var.'); return false; }
      S.yayinlar = S.yayinlar.map(y => (y === eski ? ad : y));
      S.sinavlar.forEach(s => { if (s.yayin === eski) s.yayin = ad; });
      yayinOnbellek.clear(); kaydet(); kurumAyarCiz(); toast('Yayının adı değiştirildi.');
    } },
  ]);
}
function yayinSil(ad) {
  onayla(`“${ad}” yayını listeden silinsin mi? Sınavlar silinmez.`, () => {
    S.yayinlar = S.yayinlar.filter(y => y !== ad);
    S.sinavlar.forEach(s => { if (s.yayin === ad) delete s.yayin; });
    yayinOnbellek.clear(); kaydet(); kurumAyarCiz(); toast('Yayın silindi.');
  });
}
function yayinListesiCiz() {
  const el = $('#yayinListe');
  if (!el) return;
  el.innerHTML = S.yayinlar.map(y => {
    const n = S.sinavlar.filter(s => !s.ornek && sinavYayini(s) === y).length;
    return `<span class="seviye-chip">${esc(y)} <span class="muted small">(${n} sınav)</span>
      <button type="button" class="sk-kapat" data-yayin-duz="${esc(y)}" aria-label="${esc(y)} adını değiştir" title="Adını değiştir">Düzenle</button>
      <button type="button" class="sk-kapat" data-yayin-sil="${esc(y)}" aria-label="${esc(y)} yayınını sil" title="Sil">×</button></span>`;
  }).join('') || '<span class="muted small">Henüz yayın yok.</span>';
}
function sinavTuru(s) {
  if (!SINAV_TURLERI.includes(s.tur)) s.tur = sinavTuruTahmin(s.ad, s.sorular?.length || 0);
  return s.tur;
}
const seciliTipler = () => { const kapali = Array.isArray(S.ayarlar.kurumTipKapali) ? S.ayarlar.kurumTipKapali : []; return tumTipler().filter(t => !kapali.includes(t)); };
const tipUygun = c => !!c && seciliTipler().includes(kurumTipi(c.kurum));
function kurumTipTikleri() {
  const sec = seciliTipler();
  return `<span class="muted small">Kurum:</span>${S.kurumTurleri.map(({ key: t, ad }) => `<label class="tur-tik"><input type="checkbox" data-kurum-tip="${esc(t)}" ${sec.includes(t) ? 'checked' : ''}> ${esc(ad)}
    <span class="muted small">(${S.siniflar.filter(c => !c.ornek && kurumTipi(c.kurum) === t).length} sınıf)</span></label>`).join('')}`;
}
const seciliTurler = () => Array.isArray(S.ayarlar.sinavTurleri) ? S.ayarlar.sinavTurleri.filter(t => SINAV_TURLERI.includes(t)) : SINAV_TURLERI.slice();
const turUygun = s => seciliTurler().includes(sinavTuru(s));
function sinavTurTikleri() {
  const sec = seciliTurler();
  return `<span class="muted small">Sınav türü:</span>${SINAV_TURLERI.map(t => `<label class="tur-tik"><input type="checkbox" data-sinav-tur="${t}" ${sec.includes(t) ? 'checked' : ''}> ${t}
    <span class="muted small">(${S.sinavlar.filter(s => sinavTuru(s) === t).length})</span></label>`).join('')}`;
}
/** YKS düzeni (soru sayısına ve sınav adına göre). */
function yksDuzeni(ad, n) {
  const t = trUpper(ad);
  if (/\bAYT\b/.test(t) || n === 166 || n === 160) return n <= 160 ? 'AYT160' : 'AYT166';
  if (/\bTYT\b/.test(t) || n === 125 || n === 120) return n <= 120 ? 'TYT120' : 'TYT125';
  return null;
}
/** Din ve onun yerine seçilen Felsefe soruları (öğrenci yalnızca birini çözer). */
function secmeliBloklar(s) {
  const din = s.sorular.filter(q => q.blok === 'din').map(q => String(q.no)), sec = s.sorular.filter(q => q.blok === 'secmeli').map(q => String(q.no));
  if (din.length && sec.length) return { din, sec };
  const n = s.sorular.length, ar = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
  if (n === 125) return { din: ar(56, 60), sec: ar(61, 65) };
  if (n === 166) return { din: ar(75, 80), sec: ar(81, 86) };
  return null;
}
/** Seçmeli kural: hiç dokunulmayan blok "girmedi" (X) olur; ikisi de boşsa seçmeli Felsefe girmedi sayılır. */
function secmeliUygula(s, r) {
  const bl = secmeliBloklar(s);
  if (!bl) return;
  const dokunuldu = l => l.some(no => r[no] !== 'B');
  const dinD = dokunuldu(bl.din), secD = dokunuldu(bl.sec);
  const girmedi = !secD ? bl.sec : !dinD ? bl.din : [];
  girmedi.forEach(no => { r[no] = 'X'; });
}

// --- Sınav Ayrıntı Raporu (Excel) ---
const ayrintiRaporuMu = satirlar => {
  const bi = satirlar.slice(0, 10).findIndex(r => r.map(norm).includes('alttest') && r.map(norm).some(c => c === 'dogrucevap'));
  return bi;
};
function altTestDers(t) {
  const d = String(t || '').replace(/\([^)]*\)\s*$/, '').trim();
  if (/matematik|geometri/i.test(d)) return 'Matematik';
  if (/felsefe_?\s*se[cç]meli/i.test(d)) return 'Felsefe';
  if (/^din/i.test(d)) return DIN;
  return d.replace(/_/g, ' ');
}
/** Raporu sınava uygular: sorular, dersler, cevaplar, kazanımlar (yoksa eklenir), B kitapçığı karşılığı. */
function ayrintiRaporuUygula(satirlar, dosya, hedefSinav = null) {
  const bi = ayrintiRaporuMu(satirlar);
  const b = satirlar[bi].map(norm);
  const c = ad => b.indexOf(ad);
  const iNo = c('') >= 0 ? c('') : c('sira'), iAlt = c('alttest'), iSoru = c('soru'), iCevap = c('dogrucevap'), iB = b.findIndex(h => h.startsWith('bformu')),
    iKod = c('kazanimkodu'), iKz = c('kazanim');
  const baslik = satirlar.slice(0, bi).flat().filter(Boolean).join(' ');
  const ad = (/-\s*(.+?)\s+Ayrıntı Raporu/i.exec(baslik) || [])[1] || dosyaAdiTemiz(dosya);
  const veri = satirlar.slice(bi + 1).filter(r => r[iCevap] || r[iKod]);
  let s = hedefSinav || sinavAdBul(ad), yeni = false;
  if (!s) { s = { id: uid(), ad: ad.trim(), tarih: bugun(), tarihBelirsiz: true, kurum: varsayilanKurum(), seviye: '', sorular: [] }; S.sinavlar.push(s); yeni = true; }
  // Alt testlerin ilk soru numarası (B formu dönüşümü alt test içindedir)
  const ilk = {};
  veri.forEach((r, i) => { const no = parseInt(r[iNo], 10) || i + 1; if (!(r[iAlt] in ilk)) ilk[r[iAlt]] = no; });
  let kzYeni = 0, bagli = 0;
  veri.forEach((r, i) => {
    const no = String(parseInt(r[iNo], 10) || i + 1);
    let q = s.sorular.find(x => String(x.no) === no);
    if (!q) { q = { no, ders: '', kazanimId: '', cevap: '' }; s.sorular.push(q); }
    q.ders = altTestDers(r[iAlt]) || q.ders;
    if (r[iCevap]) q.cevap = trUpper(r[iCevap]).trim();
    if (/felsefe_?\s*se[cç]meli/i.test(r[iAlt])) q.blok = 'secmeli'; else if (/^din/i.test(String(r[iAlt]))) q.blok = 'din';
    if (iB >= 0 && r[iB]) q.bNo = String(ilk[r[iAlt]] - 1 + parseInt(r[iB], 10));
    const kod = String(r[iKod] || '').trim(), metin = String(r[iKz] || '').trim();
    if (kod || metin) {
      let k = kod ? kazanimBulKodVeyaMetin(kod, q.ders) : null;
      if (!k && kod) { k = { id: uid(), kod, ders: q.ders, seviye: '', unite: '', konu: metin.replace(/\.$/, ''), metin: metin || kod }; S.kazanimlar.push(k); kzYeni++; if (!S.dersler.some(d => norm(d) === norm(q.ders))) S.dersler.push(q.ders); }
      if (k) { q.kazanimId = k.id; delete q.kazanimKod; bagli++; }
    }
  });
  s.sorular.sort((a, b) => cmpTr(a.no, b.no));
  return { s, yeni, soru: veri.length, kzYeni, bagli };
}

/** PDF'i açar, fn(doc) ile okur ve sonunda kapatır (açık kalan PDF'ler belleği doldurup bilgisayarı yavaşlatır). */
async function pdfIle(file, fn) {
  const lib = await pdfKutuphanesi();
  const gorev = lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false });
  try { return await fn(await gorev.promise); }
  finally { gorev.destroy().catch(() => {}); }
}
// --- Sınav Karnesi (PDF) ---
/** Karne PDF'ini okur. Karne değilse null döner. */
const karneOku = file => pdfIle(file, doc => karneBelgeOku(doc, file));
async function karneBelgeOku(doc, file) {
  const ogrenciler = [];
  const meta = { sinavAdi: '', tarih: '', anahtar: null };
  for (let n = 1; n <= doc.numPages; n++) {
    if (n % 4 === 0) await bekle();   // uzun karnelerde ekran donmasın
    const sayfa = await doc.getPage(n);
    const tum = (await sayfa.getTextContent()).items.filter(i => i.str && i.str.trim())
      .map(i => ({ x: i.transform[4], y: i.transform[5], w: i.width, s: i.str.replace(/\s+/g, ' ').trim(), r: i.str }));
    sayfa.cleanup();
    // Bir sayfada birden çok öğrenci olabilir: her "Öğrenci Adı" etiketi bir öğrencinin başlangıcıdır
    const adlar = tum.filter(o => o.s === 'Öğrenci Adı').sort((a, b) => b.y - a.y);
    if (!adlar.length) { if (n === 1) return null; continue; }
    adlar.forEach((e, i) => {
      const alt = adlar[i + 1] ? adlar[i + 1].y + 15 : -Infinity;
      const og = karneBlokOku(tum.filter(o => o.y <= e.y + 15 && o.y > alt), meta);
      if (og) ogrenciler.push({ sayfa: n, ...og });
    });
  }
  if (!ogrenciler.length) return null;
  // Konu tablosu bir öğrencide bile soru sırasını tutmuyorsa konu adları hiçbir soruya bağlanmaz (yanlış konu yazılmasın)
  if (ogrenciler.some(o => o.konular.length && !o.konuSirali)) ogrenciler.forEach(o => { o.konular = []; });
  ogrenciler.forEach(o => { delete o.konuSirali; });
  return { sinavAdi: meta.sinavAdi || dosyaAdiTemiz(file.name), tarih: meta.tarih, anahtar: meta.anahtar, ogrenciler, ozet: ogrenciler.some(o => o.ozet), dersler: meta.dersler || null };
}
/** Karnedeki bir öğrencinin bloğunu okur. Sonuçlar sırasıyla: konu tablosu (soru soru) → cevap satırları → ders toplamları. */
function karneBlokOku(it, meta) {
  const sat = [];
  it.slice().sort((a, b) => b.y - a.y).forEach(o => { const s = sat.find(s => Math.abs(s.y - o.y) <= 2); if (s) s.l.push(o); else sat.push({ y: o.y, l: [o] }); });
  sat.forEach(s => s.l.sort((a, b) => a.x - b.x));
  const bul = re => { for (const s of sat) { const o = s.l.find(o => re.test(o.s)); if (o) return { s, o }; } return null; };
  // Etiketin sağındaki değer; uzun değerler (ad, şube) etiketin üstüne ve altına iki satır olarak bölünebilir
  const sonra = (e, maxX) => {
    if (!e) return '';
    const l = sat.filter(s => Math.abs(s.y - e.s.y) <= 6).flatMap(s => s.l.filter(o => o.x > e.o.x + 1 && o.x < maxX));
    return l.sort((a, b) => b.y - a.y || a.x - b.x).reduce((m, o) => !m ? o.s : /[\/-]$/.test(m) || /^[\/-]/.test(o.s) ? m + o.s : m + ' ' + o.s, '').trim();
  };
  const ayniSatir = (e, re) => { if (!e) return null; for (const s of sat) if (Math.abs(s.y - e.s.y) <= 6) { const o = s.l.find(o => o.x > e.o.x && re.test(o.s)); if (o) return o; } return null; };
  const adE = bul(/^Öğrenci Adı$/), noE = bul(/^Numara\b/), subeE = bul(/^Şube$/), sAdE = bul(/^(Sınav )?Adı$/), tarE = bul(/^(Sınav )?Tarihi$/), kitE = bul(/^Kitapçık$/), konuE = bul(/^Konu Adı$/), dersE = bul(/^DERSLER$/);
  if (!adE || (!konuE && !dersE)) return null;
  const ad = sonra(adE, noE && noE.s === adE.s ? noE.o.x : adE.o.x + 200);
  if (!ad) return null;
  const no = noE ? (noE.o.s.replace(/^Numara\s*/, '') || sonra(noE, subeE && subeE.s === noE.s ? subeE.o.x : noE.o.x + 50)) : '';
  const sube = subeE ? sonra(subeE, subeE.o.x + 95) : '';
  if (sAdE && !meta.sinavAdi) {
    const alanE = ayniSatir(sAdE, /^Alan$/);   // sınav adı iki satıra bölünürse "Alan" etiketi araya girmesin
    meta.sinavAdi = sonra(sAdE, alanE ? alanE.x - 1 : sAdE.o.x + 230).replace(/\s*Alan$/, '');
  }
  if (tarE && !meta.tarih) { const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(sonra(tarE, tarE.o.x + 100)); if (m) meta.tarih = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
  const kit = kitE ? sonra(kitE, kitE.o.x + 40).charAt(0) : '';
  const tcE = it.find(o => /^\d{11}$/.test(o.s));

  // Ders tablosu: DERSLER | Soru Sayısı | Doğru | Yanlış | Net | Başarı %
  const dersler = [];
  if (dersE) {
    const sayiX = (bul(/^Soru$/) || bul(/^Sayısı$/))?.o.x ?? dersE.o.x + 130, dogX = bul(/^Doğru$/)?.o.x ?? sayiX + 25, yanX = bul(/^Yanlış$/)?.o.x ?? dogX + 27, netX = bul(/^Net$/)?.o.x ?? yanX + 30;
    const sut = x => x < sayiX - 10 ? null : x < dogX - 4 ? 'n' : x < yanX - 4 ? 'd' : x < netX - 4 ? 'y' : null;
    for (const s of sat.filter(s => s.y < dersE.s.y - 6 && s.y > dersE.s.y - 260)) {
      const adP = s.l.filter(o => o.x < dersE.o.x + 120 && Math.abs(o.x - dersE.o.x) < 6).map(o => o.s).join(' ');
      if (!adP) continue;
      if (/^Toplam$/i.test(adP)) break;
      const v = {}; s.l.forEach(o => { const k = sut(o.x); if (k && /^\d+$/.test(o.s)) v[k] = +o.s; });
      // sayılar adın satırından biraz aşağıda olabilir
      if (v.n == null) sat.filter(t => t !== s && t.y < s.y && t.y > s.y - 5).forEach(t => t.l.forEach(o => { const k = sut(o.x); if (k && /^\d+$/.test(o.s) && v[k] == null) v[k] = +o.s; }));
      if (v.n > 0) dersler.push({ ad: adP.replace(/\s*\([^)]*\)\s*$/, '').trim(), n: v.n, d: v.d || 0, y: v.y || 0 });
    }
  }
  const N = dersler.reduce((t, x) => t + x.n, 0);

  // Cevap satırları: "Cevap Anahtarı" / "Öğrenci Cevabı" (büyük harf doğru, küçük harf yanlış, boşluk boş)
  const cevapSatirlari = sat.filter(s => s.l.some(o => o.s === 'Cevap Anahtarı')).map(s => {
    const et = s.l.find(o => o.s === 'Cevap Anahtarı');
    const anahtarParca = s.l.filter(o => o.x > et.x + 20 && /^[A-E]+$/i.test(o.s.replace(/\s/g, '')));
    const ogrSat = sat.find(t => t.y < s.y && t.y > s.y - 13 && t.l.some(o => o.s === 'Öğrenci Cevabı'));
    const ogrParca = ogrSat ? ogrSat.l.filter(o => o.x > et.x + 20) : [];
    return { anahtarParca, ogrParca };
  });
  const anahtarHarf = cevapSatirlari.map(c => c.anahtarParca.map(o => o.s.replace(/[^A-E]/gi, '')).join('')).join('');
  if (!meta.anahtar && trUpper(kit) !== 'B' && anahtarHarf) meta.anahtar = trUpper(anahtarHarf);

  let sonuc = null, konular = [], ozet = false, konuSonuc = null;
  // Konu tablosu (her soru ayrı satırsa). Dikkat: tablo konuya göre sıralı olabilir, soru sırasına göre değil.
  if (konuE) {
    const k = konuTablosuOku(sat, konuE);
    if (k.length && (!N || k.length === N)) { konuSonuc = k.map(g => g.u[1] ? 'D' : g.u[2] ? 'Y' : 'B'); konular = k.map(g => g.ad.trim()); }
  }
  // 1) Cevap satırları: soru numarası sırasıyla dizilidir, önce bunlar kullanılır
  if (anahtarHarf && (!N || anahtarHarf.length >= N)) {   // YKS: seçmeli sorular anahtarda var, ders tablosunda sayılmaz
    const l = [];
    let tamam = true;
    const cwl = cevapSatirlari.flatMap(c => c.anahtarParca).filter(k => !/\s/.test(k.r.trim())).map(k => k.w / k.r.trim().length).sort((a, b) => a - b);
    const cw0 = cwl.length ? cwl[Math.floor(cwl.length / 2)] : 0;
    cevapSatirlari.forEach((c, i) => {
      const r = cevapSatiriOku(c.anahtarParca, c.ogrParca, cw0);
      const dr = dersler[i];
      if (dr && r.length >= dr.n) {
        const uyar = l => l.filter(x => x === 'D').length === dr.d && l.filter(x => x === 'Y').length === dr.y;
        const fazla = r.length - dr.n;   // YKS: Din ya da onun yerine seçmeli Felsefe; öğrencinin sayılmayan bloğu "girmedi" (X) olur
        const girmedi = (a, b) => r.map((x, j) => (j >= a && j < b ? 'X' : x));
        if (!uyar(r)) {
          if (fazla && uyar(r.slice(0, dr.n))) r.splice(0, r.length, ...girmedi(dr.n, r.length));
          else if (fazla && uyar(girmedi(dr.n - fazla, dr.n))) r.splice(0, r.length, ...girmedi(dr.n - fazla, dr.n));
          else { l.push(...dersOzetSonuc(dr)); tamam = false; return; }   // okunamadıysa sayılardan
        }
      }
      l.push(...r);
    });
    if (l.length && (!N || l.length === N || l.length === anahtarHarf.length) && tamam) sonuc = l;
  }
  // 2) Cevap satırı yoksa konu tablosu
  if (!sonuc && konuSonuc) sonuc = konuSonuc;
  // 3) Yalnızca ders toplamları (soru soru bilgi yok)
  if (!sonuc && dersler.length) { sonuc = dersler.flatMap(dersOzetSonuc); ozet = true; }
  if (!sonuc) return null;
  if (dersler.length && !meta.dersler) meta.dersler = dersler.map(x => ({ ad: x.ad, n: x.n }));
  // Konu adları ancak tablo soru sırasıyla aynıysa sorulara bağlanabilir
  const konuSirali = !!konuSonuc && konuSonuc.join('') === sonuc.join('');
  return { ad, no: no.trim(), tc: tcE ? tcE.s : '', sube, kitapcik: kit, konular, konuSirali, sonuc, ozet };
}
/** Soru soru bilgi yoksa: dersin doğruları, sonra yanlışları, kalanı boş sayılır (net ve ders başarısı doğru çıkar). */
const dersOzetSonuc = dr => Array.from({ length: dr.n }, (_, i) => i < dr.d ? 'D' : i < dr.d + dr.y ? 'Y' : 'B');
/** Bir ders satırındaki öğrenci cevaplarını, cevap anahtarındaki harflerin yerine göre sorulara dağıtır.
 *  Harfler eşit genişlikte yazılır; boşluk karakterleri yer kaplamaz, boş bırakılan soru harf grupları arasındaki açıklıktır. */
function cevapSatiriOku(anahtarParca, ogrParca, cw0 = 0) {
  const yuvalar = [];
  anahtarParca.slice().sort((a, b) => a.x - b.x).forEach(k => {
    const bloklar = k.r.trim().split(/\s+/).filter(Boolean);
    const harf = bloklar.join('').length;
    const cw = cw0 || k.w / Math.max(1, harf);
    // bloklar arasındaki açıklık (10'arlı sütunlar)
    const ara = bloklar.length > 1 ? Math.max(0, (k.w - harf * cw) / (bloklar.length - 1)) : 0;
    let x = k.x;
    bloklar.forEach(bl => { for (const h of bl) { yuvalar.push({ bas: x, x: x + cw / 2, cw, h: trUpper(h), c: '' }); x += cw; } x += ara; });
  });
  if (!yuvalar.length) return [];
  const buyuk = c => c !== trLower(c);
  for (const o of ogrParca.slice().sort((a, b) => a.x - b.x)) {
    const harfler = [...o.r].filter(c => c.trim());
    let x = o.x;
    for (const c of harfler) {
      const orta = x + yuvalar[0].cw / 2;
      const en = yuvalar.filter(y => !y.c).sort((a, b) => Math.abs(a.x - orta) - Math.abs(b.x - orta))[0];
      if (!en) break;
      en.c = c;
      x = en.bas + en.cw;   // sonraki harf bu sorunun hemen sağından başlar
    }
  }
  return yuvalar.map(y => !y.c ? 'B' : buyuk(y.c) ? 'D' : 'Y');
}
/** Konu Analizi tablosu: iki sütun; her sütunda Konu Adı | Sayı | Doğ | Yan | %. Yalnızca tek soruluk satırlar döner. */
function konuTablosuOku(sat, konuE) {
  const basSat = konuE.s;
  const basliklar = basSat.l.filter(o => /^(Konu Adı|Sayı|Doğ|Yan|%)$/.test(o.s));
  const sutunlar = [];
  const konuBas = basliklar.filter(o => o.s === 'Konu Adı');
  konuBas.forEach((k, i) => {
    const sinir = konuBas[i + 1] ? konuBas[i + 1].x - 10 : Infinity;
    const al = ad => basliklar.find(o => o.s === ad && o.x > k.x && o.x < sinir);
    const say = al('Sayı'), dog = al('Doğ'), yan = al('Yan'), yuz = al('%');
    if (say && dog && yan) sutunlar.push({ sayX: say.x, yuzX: yuz ? yuz.x : yan.x + 16 });
  });
  // Sütun sınırları: bir sütun, öncekinin "%" sütunundan hemen sonra başlar
  sutunlar.forEach((c, i) => { c.bas = i ? sutunlar[i - 1].yuzX + 8 : 0; c.bitis = sutunlar[i + 1] ? c.yuzX + 8 : Infinity; });
  const girisler = [];
  for (const c of sutunlar) {
    let cur = null;
    for (const s of sat.filter(s => s.y < basSat.y - 2)) {
      const l = s.l.filter(o => o.x >= c.bas && o.x < c.bitis);
      if (!l.length) continue;
      const adParca = l.filter(o => o.x < c.sayX - 6).map(o => o.s).join(' ').trim();
      const sayilar = l.filter(o => o.x >= c.sayX - 6).flatMap(o => o.s.split(' ').map(t => ({ x: o.x, t })));
      if (adParca) {
        if (adParca.startsWith('- ') || !cur) { cur = { ad: adParca.replace(/^-\s*/, ''), baslik: !adParca.startsWith('- '), u: null }; girisler.push(cur); }
        else cur.ad += ' ' + adParca;
      }
      if (sayilar.length >= 3 && cur && !cur.u) {
        const say = +sayilar[0].t, dog = +sayilar[1].t, yan = +sayilar[2].t;
        if (Number.isFinite(say) && Number.isFinite(dog) && Number.isFinite(yan)) cur.u = [say, dog, yan];
      }
    }
  }
  return girisler.filter(g => g.u && g.u[0] === 1);
}
/** Karneyi programa işler: sınav, sınıflar, öğrenciler ve sonuçlar. */
function karneUygula(k, hedef = null) {
  const n = Math.max(...k.ogrenciler.map(o => o.sonuc.length));
  const rapor = { sinavYeni: false, soruEklendi: 0, sinifYeni: [], sinifDegisen: [], ogrYeni: 0, ogrBulundu: 0, sonuc: 0, subesiz: 0, uyari: [] };
  // Sınıflar ve öğrenciler
  const seviyeler = k.ogrenciler.map(o => karneSubeCoz(o.sube)?.seviye).filter(Boolean);
  const cokSeviye = seviyeler.sort((a, b) => seviyeler.filter(x => x === b).length - seviyeler.filter(x => x === a).length)[0] || '';
  const eslesen = k.ogrenciler.map(ko => {
    const { ad, soyad } = adSoyadAyir(ko.ad);
    if (!ad) return null;
    const sb = karneSubeCoz(ko.sube);
    let sinif = sb ? sinifAra(sb) : null;            // sınıf yalnızca yeni öğrenci için açılır
    let o = ogrenciBulEslestir({ ad, soyad, no: ko.no, tc: ko.tc, sinifId: sinif?.id, seviye: sb?.seviye || cokSeviye });
    if (o) {
      rapor.ogrBulundu++;
      if (sb) return { ko, o, sb, vardi: true };
      if (!o.no && ko.no) o.no = ko.no;
      if (!o.tc && ko.tc) o.tc = ko.tc;
    } else {
      if (!sinif && sb) { const r = sinifBulAc(sb); sinif = r.c; if (r.yeni) rapor.sinifYeni.push(sinifAdi(r.c)); }
      if (!sinif) {   // şubesi yazılmamış yeni öğrenci: aynı karnedeki en yaygın sınıf seviyesinde "Şubesiz" sınıfa
        const sv = cokSeviye || S.seviyeler[S.seviyeler.length - 1];
        const r = sinifBulAc({ seviye: sv, sube: 'ŞUBESİZ', tip: null }); sinif = r.c; if (r.yeni) rapor.sinifYeni.push(sinifAdi(r.c));
        rapor.subesiz++;
      }
      o = { id: uid(), no: ko.no || '', ad, soyad, sinifId: sinif.id };
      if (ko.tc) o.tc = ko.tc;
      S.ogrenciler.push(o); rapor.ogrYeni++;
    }
    return { ko, o };
  }).filter(Boolean);
  // Sınav: adıyla bulunur, yoksa açılır (dersler YKS sırasından, konular karnedeki konu tablosundan)
  let s = hedef || sinavAdBul(k.sinavAdi);
  const konular = (k.ogrenciler.find(o => o.konular.length === n) || k.ogrenciler[0]).konular;
  const duzen = yksDuzeni(k.sinavAdi, n);
  if (!s) {
    const sinif0 = eslesen[0] && sinifBul(eslesen[0].o.sinifId);
    s = { id: uid(), ad: k.sinavAdi, tarih: k.tarih || bugun(), kurum: sinif0?.kurum || varsayilanKurum(), seviye: cokSeviye || '', sorular: [] };
    S.sinavlar.push(s); rapor.sinavYeni = true;
  } else {
    if (k.tarih && (!s.tarih || s.tarihBelirsiz || s.tarih === bugun())) s.tarih = k.tarih;
    if (s.yeniAcildi) { rapor.sinavYeni = true; delete s.yeniAcildi; }
    if (!s.kurum) { const sinif0 = eslesen[0] && sinifBul(eslesen[0].o.sinifId); s.kurum = sinif0?.kurum || varsayilanKurum(); }
    if (!s.seviye) s.seviye = cokSeviye || '';
  }
  if (k.tarih) delete s.tarihBelirsiz;
  // Karnedeki ders tablosuna göre soru → ders (özet karnede alt dersler bilinmediği için tablo esas alınır)
  const karneDers = i => { let t = 0; for (const d of k.dersler || []) { t += d.n; if (i <= t) return altTestDers(d.ad) || d.ad; } return ''; };
  // LGS (90 soru): karnenin ders tablosu sözel önce yazılır; asıl sıra (sözel önce / sayısal önce) soruların konularından bulunur
  const lgsDers = !duzen && n === 90 && konular && konular.length >= 90 && /^[5-8]?$/.test(cokSeviye || '')
    ? (o => /^LGS_/.test(o.duzen) ? o.dersler : null)(ortaokulDersleri(konular.slice(0, 90).map(m => ({ metin: m || '' })), konular.slice(0, 90).map((_, i) => i + 1), cokSeviye || '8')) : null;
  const dersBul = i => lgsDers?.[i - 1] || ((k.ozet || !duzen) && k.dersler ? karneDers(i) : duzen ? duzenDers(duzen, i) : '');
  if (k.ozet) { s.ozetKarne = true; rapor.ozet = true; }
  for (let i = 1; i <= n; i++) {
    let q = s.sorular.find(x => String(x.no) === String(i));
    if (!q) { q = { no: String(i), ders: dersBul(i), kazanimId: '', cevap: '' }; s.sorular.push(q); rapor.soruEklendi++; }
    if (!q.ders) q.ders = dersBul(i);
    if (!q.kazanimId && !q.konu && konular[i - 1]) q.konu = konular[i - 1].replace(/\.$/, '');
    if (!q.cevap && k.anahtar && k.anahtar.length === n) q.cevap = k.anahtar[i - 1];
  }
  s.sorular.sort((a, b) => cmpTr(a.no, b.no));
  k12SinavlaraBagla();
  // Sınıf değişikliği: öğrenci bu (en son tarihli) sınavda başka bir şubedeyse o şubeye aktarılır
  for (const x of eslesen) {
    if (!x.vardi) continue;
    const d = sinifDegistir(x.o, x.sb, s);
    if (d) { rapor.sinifDegisen.push(d.yazi); if (d.yeni) rapor.sinifYeni.push(d.yeni); }
  }
  // Sonuçlar
  S.sonuclar[s.id] = S.sonuclar[s.id] || {};
  for (const { ko, o } of eslesen) {
    if (ko.sonuc.length !== n) { rapor.uyari.push(`${adSoyad(o)}: karnesi okunamadı`); continue; }
    const r = {};
    ko.sonuc.forEach((d, i) => { if (d !== 'D') r[String(i + 1)] = d; });
    secmeliUygula(s, r);
    S.sonuclar[s.id][o.id] = r;
    rapor.sonuc++;
  }
  return { s, ...rapor };
}

// --- Aynı sınav kontrolü: karne ikinci kez (ya da başka adla) yüklenirse yeni sınav açılmaz ---
/** Karnedeki öğrencinin programdaki kaydı (yalnızca arar, bir şey eklemez). */
function karneOgrencisi(ko) {
  const { ad, soyad } = adSoyadAyir(ko.ad);
  if (!ad) return null;
  const sb = karneSubeCoz(ko.sube);
  return ogrenciBulEslestir({ ad, soyad, no: ko.no, tc: ko.tc, sinifId: sb ? sinifAra(sb)?.id : undefined, seviye: sb?.seviye });
}
/** İki cevap dizisi (D/Y/B) aynı mı? Girmediği seçmeli sorular (X) karşılaştırılmaz. */
function cevaplarAyni(a, b) {
  let esit = 0, top = 0;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] === 'X' || b[i] === 'X') continue;
    top++; if ((a[i] || 'D') === (b[i] || 'D')) esit++;
  }
  return top > 0 && esit / top >= .95;
}
/** Öğrenci cevaplarına göre benzerlik: ortak öğrencilerin çoğunun cevapları birebir aynıysa aynı sınavdır. */
function cevapBenzerligi(ciftler) {
  // Hepsi doğru / hepsi boş gibi tek tip cevaplar ayırt edici değildir, sayılmaz
  const cesitli = l => new Set(l.filter(x => x !== 'X').map(x => x || 'D')).size > 1;
  const l = ciftler.filter(([a, b]) => cesitli(a) && cesitli(b));
  if (!l.length) return false;
  const ayni = l.filter(([a, b]) => cevaplarAyni(a, b)).length;
  return ayni / l.length >= .8 && ayni >= Math.min(2, l.length);
}
/** Karne programdaki bir sınavla aynı mı? Döner: { s, neden } ya da null. */
function karneIcerikEslesmesi(k) {
  const n = Math.max(...k.ogrenciler.map(o => o.sonuc.length));
  const ogr = k.ogrenciler.map(ko => ({ ko, o: karneOgrencisi(ko) })).filter(x => x.o && x.ko.sonuc.length === n);
  for (const s of S.sinavlar) {
    if (s.ornek || s.sorular.length !== n) continue;
    // 1) Cevap anahtarı birebir aynı
    if (k.anahtar && k.anahtar.length === n && s.sorular.every(q => q.cevap)) {
      const sir = s.sorular.slice().sort((a, b) => (+a.no || 0) - (+b.no || 0));
      if (sir.every((q, i) => trUpper(q.cevap) === trUpper(k.anahtar[i] || ''))) return { s, neden: 'cevap anahtarı aynı' };
    }
    // 2) Öğrencilerin cevapları birebir aynı
    const r = S.sonuclar[s.id];
    if (r) {
      const ciftler = ogr.filter(x => r[x.o.id]).map(x => [x.ko.sonuc, Array.from({ length: n }, (_, i) => r[x.o.id][String(i + 1)] || 'D')]);
      if (ciftler.length && cevapBenzerligi(ciftler)) return { s, neden: 'öğrenci cevapları aynı' };
    }
  }
  return null;
}
/** Aynı yüklemedeki iki karne aynı sınavın mı? (öğrenci adı + cevaplar) */
function karnelerAyni(k1, k2) {
  const m = new Map(k2.ogrenciler.map(o => [norm(o.ad), o.sonuc]));
  const ciftler = k1.ogrenciler.filter(o => m.has(norm(o.ad))).map(o => [o.sonuc, m.get(norm(o.ad))]);
  if (k1.anahtar && k2.anahtar && k1.anahtar.length === k2.anahtar.length && [...k1.anahtar].join('') === [...k2.anahtar].join('')) return true;
  return cevapBenzerligi(ciftler);
}
/** Seçenekli soru penceresi; seçilen değerle döner (kapatılırsa null). */
function secimSor(baslik, html, secenekler) {
  return new Promise(coz => {
    let secildi = false;
    const dlg = $('#dlg');
    const kapaninca = () => { dlg.removeEventListener('close', kapaninca); if (!secildi) coz(null); };
    dlg.addEventListener('close', kapaninca);
    dialogAc(baslik, html, secenekler.map(x => ({ ad: x.ad, primary: x.primary, tikla: () => { secildi = true; coz(x.deger); } })));
  });
}
/** Karnenin hangi sınava yazılacağına karar verir. Döner: { s, not } ya da null (kullanıcı vazgeçti). */
async function karneSinaviBul(k, oncekiler) {
  // Aynı yüklemede daha önce işlenen aynı karne
  const once = oncekiler.find(x => x.hedef && (karnelerAyni(k, x.k) || (norm(k.sinavAdi) === norm(x.k.sinavAdi) && (k.tarih || '') === (x.k.tarih || ''))));
  if (once) return { s: once.hedef, not: `Aynı yüklemedeki ${once.f.name} ile aynı sınav olduğu anlaşıldı.` };
  // İçerikten (cevap anahtarı / öğrenci cevapları) — ad farklı olsa da
  const ic = karneIcerikEslesmesi(k);
  if (ic) return { s: ic.s, not: norm(ic.s.ad) === norm(k.sinavAdi) ? '' : `Karnedeki ad “${k.sinavAdi}” farklı ama ${ic.neden}; “${ic.s.ad}” sınavına yazıldı, yeni sınav açılmadı.` };
  // Ad ve tarih
  const adaylar = sinavAdlari(k.sinavAdi);
  const ayniTarih = adaylar.find(s => !k.tarih || s.tarihBelirsiz || !s.tarih || s.tarih === k.tarih);
  if (ayniTarih) return { s: ayniTarih, not: '' };
  if (adaylar.length) {
    const sec = await secimSor('Bu sınav daha önce girilmiş olabilir',
      `<p><b>${esc(k.sinavAdi)}</b> adlı bir sınav programda zaten var, ama tarihi farklı:</p>
       <ul>${adaylar.map(s => `<li>Programdaki: <b>${esc(s.ad)}</b> — ${esc(tarihTr(s.tarih))}</li>`).join('')}<li>Yüklenen karne: <b>${esc(tarihTr(k.tarih))}</b></li></ul>
       <p>Aynı sınav mı, yoksa aynı adlı yeni bir sınav mı?</p>`,
      [{ ad: 'Vazgeç (bu karneyi atla)', deger: 'atla' },
       ...adaylar.map(s => ({ ad: `Aynı sınav (${tarihTr(s.tarih)})`, deger: s.id })),
       { ad: 'Yeni sınav olarak ekle', deger: 'yeni', primary: true }]);
    if (!sec || sec === 'atla') return null;
    if (sec !== 'yeni') return { s: sinavBul(sec), not: 'Seçiminize göre var olan sınava yazıldı.' };
    const s = { id: uid(), ad: `${k.sinavAdi} (${tarihTr(k.tarih)})`, kaynakAd: k.sinavAdi, tarih: k.tarih, kurum: '', seviye: '', sorular: [], yeniAcildi: true };
    S.sinavlar.push(s);
    return { s, not: `Aynı adlı eski sınavdan ayırmak için adının sonuna tarih eklendi.` };
  }
  // Hiç yok: yeni sınav (aynı yüklemedeki rapor Excel'i de buna bağlanabilsin diye şimdi açılır)
  const s = { id: uid(), ad: k.sinavAdi, tarih: k.tarih || bugun(), kurum: '', seviye: '', sorular: [], yeniAcildi: true };
  if (!k.tarih) s.tarihBelirsiz = true;
  S.sinavlar.push(s);
  return { s, not: '' };
}

/** "K12 sınav dosyası yükle": dosyanın türünü kendisi tanır (karne PDF'i ya da ayrıntı raporu Excel'i). */
/** PDF bir sınav karnesi mi? (ilk sayfada "Öğrenci Adı" ve ders ya da konu tablosu) */
async function karneMi(file) {
  if (!PDF_UZANTI.test(file.name)) return false;
  try {
    const l = await pdfIle(file, async doc => (await (await doc.getPage(1)).getTextContent()).items.map(i => String(i.str || '').trim()));
    return l.includes('Öğrenci Adı') && (l.includes('DERSLER') || l.includes('Konu Adı'));
  } catch (e) { return false; }
}
/** Hangi düğmeyle ya da nereye bırakılırsa bırakılsın sınav karneleri karne okuyucuya gider. Kalan dosyalar döner. */
async function karneleriAyir(girdiler) {
  const karne = [], diger = [], l = girdiListesi(girdiler);
  const pdfVar = l.some(g => PDF_UZANTI.test(g.file.name));
  if (pdfVar) await YK.ac('Dosyalar inceleniyor', l.length, 'Hangi dosyanın sınav karnesi olduğuna bakılıyor, lütfen bekleyiniz…');
  for (const [i, g] of l.entries()) {
    if (pdfVar) { await YK.dosya(g.file.name); YK.el.querySelector('.yk-sayi').textContent = `${i + 1} / ${l.length}`; YK.el.querySelector('.yk-dolu').style.transform = `scaleX(${i / l.length})`; }
    (await karneMi(g.file) ? karne : diger).push(g);
    if (pdfVar) YK.birak(g.file.name);
  }
  if (pdfVar) YK.kapat();
  if (karne.length) {
    const kartlar = await k12SinavDosyasiYukleIc(karne.map(g => g.file), !diger.length);
    if (diger.length) bekleyenKartlar.push(...kartlar);   // diğer dosyaların raporuyla tek raporda gösterilir
  }
  return diger;
}
const k12SinavDosyasiYukle = tekIslem(fileList => k12SinavDosyasiYukleIc(fileList));
async function k12SinavDosyasiYukleIc(fileList, goster = true) {
  const kartlar = izliKartlar();
  const ciftKontrol = () => { const b = ogrenciCiftleriniBirlestir(); if (b.length) kartlar.push({ ok: true, baslik: 'Çift kayıtlar birleştirildi', detay: `${b.length} öğrenci iki ayrı kayıt olarak görünüyordu; en son sınavdaki sınıfında tek kayıt yapıldı: ${b.slice(0, 5).join(', ')}${b.length > 5 ? '…' : ''}.` }); };
  const hata = f => kartlar.push({ ok: false, baslik: `${f.name} okunamadı`, detay: 'Dosya bozuk, şifreli ya da taranmış (resim) olabilir.' });
  // 1) Karneler okunur ve her biri için aynı sınav var mı bakılır (ad, tarih, cevap anahtarı, öğrenci cevapları)
  const karneler = [];
  await YK.ac(fileList.length > 1 ? `${fileList.length} dosya yükleniyor` : 'Dosya yükleniyor', fileList.length);
  for (const f of [...fileList].filter(f => PDF_UZANTI.test(f.name))) {
    try {
      await YK.dosya(f.name);
      const k = await karneOku(f);
      if (!k) { kartlar.push({ ok: false, baslik: `${f.name} tanınmadı`, detay: 'Bu PDF bir K12 sınav karnesine benzemiyor (öğrenci adı ve konu analizi tablosu bulunamadı).' }); continue; }
      const x = { f, k };
      const e = await karneSinaviBul(k, karneler);
      if (!e) { kartlar.push({ ok: false, baslik: `${f.name} atlandı`, detay: 'Seçiminize göre bu karne programa işlenmedi.' }); continue; }
      x.hedef = e.s; x.not = e.not;
      karneler.push(x);
      YK.sonuc(f.name, true);
    } catch (e) { console.error(e); hata(f); }
  }
  // 2) Raporlar (cevap anahtarı, kazanımlar) önce işlenir; aynı adlı karne bu yüklemedeyse onun sınavına bağlanır
  for (const f of [...fileList].filter(f => !PDF_UZANTI.test(f.name))) {
    try {
      await YK.dosya(f.name);
      const sayfalar = await excelOku(f);
      const sy = sayfalar.find(x => ayrintiRaporuMu(x.satirlar) >= 0);
      if (!sy) { kartlar.push({ ok: false, baslik: `${f.name} tanınmadı`, detay: 'Bu Excel bir K12 Sınav Ayrıntı Raporu değil. Öğrenci, kazanım, cevap anahtarı ve sonuç Excel\'leri için ilgili sekmedeki düğmeyi kullan.' }); continue; }
      const bas = sy.satirlar.slice(0, ayrintiRaporuMu(sy.satirlar)).flat().filter(Boolean).join(' ');
      const rAd = (/-\s*(.+?)\s+Ayrıntı Raporu/i.exec(bas) || [])[1] || dosyaAdiTemiz(f.name);
      const ayniKarne = karneler.find(x => norm(x.k.sinavAdi) === norm(rAd) || norm(x.hedef.ad) === norm(rAd));
      const r = ayrintiRaporuUygula(sy.satirlar, f.name, ayniKarne?.hedef || null);
      kartlar.push({ ok: true, baslik: `${f.name} aktarıldı`, detay: `${r.s.ad}: ${r.soru} sorunun dersi, doğru cevabı ve kazanımı yüklendi.${r.yeni ? ' Sınav açıldı.' : ''}`, not: r.kzYeni ? `${r.kzYeni} kazanım programda yoktu, eklendi.` : '' });
      filtre.seciliSinav = r.s.id; filtre.snSinav = r.s.id;
    } catch (e) { console.error(e); hata(f); }
  }
  // 3) Karneler işlenir
  if (karneler.length) await YK.isleme(karneler.length);
  for (const { f, k, hedef, not: eNot } of karneler) {
    try {
      await YK.dosya(f.name);
      const r = karneUygula(k, hedef);
      const not = [];
      if (eNot) not.push(eNot);
      if (r.sinifYeni.length) not.push(`Açılan sınıf: ${[...new Set(r.sinifYeni)].join(', ')}.`);
      if (r.sinifDegisen.length) not.push(`Sınıfı değişen ${r.sinifDegisen.length} öğrenci en son sınavdaki şubesine aktarıldı: ${r.sinifDegisen.slice(0, 5).join(', ')}${r.sinifDegisen.length > 5 ? '…' : ''}.`);
      if (r.subesiz) not.push(`${r.subesiz} öğrencinin karnesinde şube yazmadığı için “Şubesiz” sınıfa kondu; Öğrenciler sekmesinden sınıfını değiştirebilirsin.`);
      if (r.uyari.length) not.push(r.uyari.slice(0, 5).join(' · '));
      if (r.ozet) not.push('Bu karnede soru soru cevaplar yok, yalnızca derslerin doğru ve yanlış sayıları var. Net, ders başarısı ve gelişim grafikleri doğru çalışır; kazanım ve konu analizi bu sınav için yapılamaz.');
      kartlar.push({ ok: true, baslik: `${f.name} aktarıldı`, detay: `${r.s.ad}: ${r.sonuc} öğrencinin sonucu girildi. ${r.ogrYeni} öğrenci eklendi, ${r.ogrBulundu} öğrenci zaten vardı.${r.sinavYeni ? ' Sınav açıldı.' : ' Bu sınav programda zaten vardı; yeni sınav açılmadı, sonuçlar güncellendi.'}`, not: not.join(' ') });
      filtre.snSinav = r.s.id; filtre.seciliSinav = r.s.id;
    } catch (e) { console.error(e); hata(f); }
  }
  for (let i = S.sinavlar.length - 1; i >= 0; i--) if (S.sinavlar[i].yeniAcildi && !S.sinavlar[i].sorular.length) S.sinavlar.splice(i, 1);   // yarıda kalan
  S.sinavlar.forEach(x => { delete x.yeniAcildi; if (!x.kurum) x.kurum = varsayilanKurum(); });
  ciftKontrol();
  kaydet(); ciz();
  if (goster) sonucGoster(kartlar);
  return kartlar;
}
