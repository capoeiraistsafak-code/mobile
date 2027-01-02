/* Kritik Kazanım Takip · Bölümler arası geçiş, Öğrenci Gelişim Analizi ve grafikleri
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// BÖLÜMLER: Rehberlik (şimdiye kadarki her şey) / Analiz / Yönetim Destek
// ---------------------------------------------------------------------------
let aktifModul = 'rehberlik';
function modulAc(m, cizilsin = true) {
  aktifModul = m;
  document.body.dataset.modul = m;
  $$('#moduller [data-modul]').forEach(b => { b.classList.toggle('active', b.dataset.modul === m); b.setAttribute('aria-pressed', b.dataset.modul === m); });
  $('#btnAyarlar')?.classList.toggle('active', m === 'ayar');
  $$('.modul').forEach(x => x.classList.toggle('active', x.id === 'modul-' + m));
  window.scrollTo({ top: 0 });
  if (cizilsin) yerKaydet();
  if (!cizilsin) return;
  if (m === 'analiz') cizAnalizModul(true);
  else if (m === 'ayar') cizAyar();
  else if (m === 'personel') cizPersonel();
  else if (m === 'crm') cizCrm();
  else if (m === 'yonetim') cizMss();
  else if (m === 'rehberlik') ciz();
}

// ---------------------------------------------------------------------------
// ANALİZ: deneme sonuçlarının gelişimi (borsa grafiği gibi), ders ve öğrenci izleme
// Net = doğru − yanlış / 4 (5–8. sınıflarda yanlış / 3). "X" (girmediği seçmeli soru) sayılmaz.
// ---------------------------------------------------------------------------
const AN_VARSAYILAN = { sinifSec: [], nokta: 'ogrenci', kurumTip: '', ogretmen: '', kapsam: 'tum', tur: null, ders: '', donem: '12', grup: 'ay', grafik: 'mum', olcu: 'net', puanTuru: '', ogr: '', sira: 'degisim', altSekme: 'ogrenci', ho: true, katilim: true, pastaDonem: '', islenme: 'tum' };
/** Gelişim analizinde sınav türü süzgeci: 'TYT+AYT' ikisini birden kapsar. */
function anTurUygun(s) {
  if (!AN.tur) return true;
  if (AN.tur === 'TYT+AYT') { const t = sinavTuru(s); return t === 'TYT' || t === 'AYT'; }
  return sinavTuru(s) === AN.tur;
}
const AN = { ...AN_VARSAYILAN };
/** Ayarlar > Analiz kartı */
function anAyarCiz() {
  if (!$('#aAnGrafik')) return;
  $('#aAnGrafik').value = AN.grafik; $('#aAnGrup').value = AN.grup; $('#aAnOlcu').value = AN.olcu; $('#aAnDonem').value = AN.donem;
  $('#aAnHo').checked = AN.ho !== false; $('#aAnKatilim').checked = AN.katilim !== false;
}
function anAyarOlaylari() {
  const bag = (id, alan) => $(id).addEventListener('change', e => { AN[alan] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; anKaydet(); toast('Analiz ayarı kaydedildi.'); });
  bag('#aAnGrafik', 'grafik'); bag('#aAnGrup', 'grup'); bag('#aAnOlcu', 'olcu'); bag('#aAnDonem', 'donem'); bag('#aAnHo', 'ho'); bag('#aAnKatilim', 'katilim');
  $('#btnAnSifirla').addEventListener('click', () => { Object.assign(AN, AN_VARSAYILAN); anKaydet(); anAyarCiz(); toast('Analiz seçimleri ilk hâline döndü.'); });
  $('#btnAyarlar').addEventListener('click', () => { if (aktifModul !== 'ayar') modulAc('ayar'); });
  $$('.ayar-git a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); $(a.getAttribute('href'))?.scrollIntoView({ block: 'start', behavior: azHareket() ? 'auto' : 'smooth' }); }));
}
function anYukle() { Object.assign(AN, S.ayarlar.analiz || {}); AN.ogr = ''; }
function anKaydet() { const { ogr, ...k } = AN; S.ayarlar.analiz = k; kaydet(); }

// Sayı biçimi: her ondalık basamak sayısı için biçimlendirici bir kez kurulur.
const fmtBicim = [];
const fmt = (v, d = 1) => Number.isFinite(v) ? (fmtBicim[d] ||= new Intl.NumberFormat('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d })).format(v) : '—';
const olcuAd = () => AN.olcu === 'oran' ? 'başarı %' : AN.olcu === 'puan' ? (AN.ders ? 'puan katkısı' : 'tahmini puan') : 'net';
const olcuFmt = v => AN.olcu === 'oran' ? '%' + fmt(v, 0) : fmt(v, 1);
function degisimHtml(v, d = 1) {
  if (!Number.isFinite(v)) return '<span class="degisim flat">—</span>';
  const yuvarlak = Math.abs(v) < (d ? 0.05 : 0.5);
  const cls = yuvarlak ? 'flat' : v > 0 ? 'up' : 'down';
  const ikon = yuvarlak ? '■' : v > 0 ? '▲' : '▼';
  const ad = yuvarlak ? 'değişmedi' : v > 0 ? 'yükseldi' : 'düştü';
  return `<span class="degisim ${cls}" title="${ad}">${ikon} ${AN.olcu === 'oran' ? fmt(Math.abs(v), 0) + ' puan' : fmt(Math.abs(v), d) + (AN.olcu === 'puan' ? ' puan' : '')}</span>`;
}

const anOnbellek = { v: -1, m: new Map() };
/** Bir sınavın işlenmiş konudan gelen soruları. Cevap öğrenciye göre değişmez: sınav başına bir kez hesaplanır,
 *  veri ya da gün değişince yenilenir. */
const sinavIslenmeOnb = { v: '', m: new Map() };
function sinavIslenmisSorular(s) {
  const v = veriSurum + '|' + bugun();
  if (sinavIslenmeOnb.v !== v) { sinavIslenmeOnb.v = v; sinavIslenmeOnb.m.clear(); }
  let set = sinavIslenmeOnb.m.get(s);
  if (!set) { set = new Set(s.sorular.filter(q => soruKonuIslendiMi(s, q))); sinavIslenmeOnb.m.set(s, set); }
  return set;
}
/** Öğrencinin bir sınavdaki doğru / yanlış / boş sayıları ve neti (toplam ve ders ders). */
function sinavPuan(s, o, islenme = 'tum') {
  const anV = veriSurum + '|' + bugun();   // gün değişince de yenilenir (haftalık dağıtım bugüne göre)
  if (anOnbellek.v !== anV) { anOnbellek.v = anV; anOnbellek.m.clear(); }
  const key = s.id + '|' + o.id + (islenme !== 'tum' ? '|' + islenme : '');
  if (anOnbellek.m.has(key)) return anOnbellek.m.get(key);
  const r = S.sonuclar[s.id]?.[o.id];
  if (!r) return null;
  const sev = String(s.seviye || sinifBul(o.sinifId)?.seviye || '');
  const bolen = /^[5-8]$/.test(sev) ? 3 : 4;
  const dersler = {};
  let D = 0, Y = 0, B = 0;
  const islSet = islenme !== 'tum' ? sinavIslenmisSorular(s) : null;
  for (const q of s.sorular) {
    const v = r[q.no];
    if (v === 'X') continue;
    if (islSet) { const isl = islSet.has(q); if (islenme === 'islenmis' ? !isl : isl) continue; }
    const x = dersler[q.ders || 'Diğer'] ||= { d: 0, y: 0, b: 0 };
    if (v === 'Y') { x.y++; Y++; } else if (v === 'B') { x.b++; B++; } else { x.d++; D++; }
  }
  for (const x of Object.values(dersler)) { x.n = x.d + x.y + x.b; x.net = x.d - x.y / bolen; x.oran = x.n ? x.d / x.n * 100 : 0; }
  const p = { s, o, d: D, y: Y, b: B, n: D + Y + B, net: D - Y / bolen, oran: D + Y + B ? D / (D + Y + B) * 100 : 0, dersler };
  anOnbellek.m.set(key, p);
  return p;
}
/** Sözel ya da sayısal derslerin toplamı (net ve başarı derslerin toplamından). */
function anAlanTopla(p, alan) {
  const l = Object.entries(p.dersler || {}).filter(([d]) => dersAlani(d) === alan).map(([, x]) => x);
  if (!l.length) return null;
  const t = l.reduce((a, x) => ({ d: a.d + x.d, y: a.y + x.y, b: a.b + x.b, net: a.net + x.net }), { d: 0, y: 0, b: 0, net: 0 });
  t.n = t.d + t.y + t.b; t.oran = t.n ? t.d / t.n * 100 : 0;
  return t;
}
const anPuan = (p, ders = AN.ders) => !p ? null : ders === '@sozel' || ders === '@sayisal' ? anAlanTopla(p, ders.slice(1)) : ders ? p.dersler[ders] : p;
function anDeger(p, ders = AN.ders) {
  const x = anPuan(p, ders);
  if (!x || !x.n) return null;
  if (AN.olcu === 'puan') return yksDeger(p.s, p.o, ders)?.v ?? null;
  return AN.olcu === 'oran' ? x.oran : x.net;
}

// --- Kapsam: tüm kurumlar / kurum türü / kurum / sınıf ---
const sinifKisa = c => `${c.seviye}${c.sube ? '/' + c.sube : ''}`;
function kapsamUygun(o) {
  if (AN.siniflar) return AN.siniflar.has(o.sinifId);   // çıktı (PDF) raporunda seçilen sınıflar
  if (AN.ogretmen && !anOgretmenSiniflari().has(o.sinifId)) return false;   // öğretmen seçiliyse yalnız derse girdiği sınıflar
  if (AN.sinifSec?.length && !AN.sinifSec.includes(o.sinifId)) return false;   // "Sınıflar" satırında eklenen sınıflar
  const k = AN.kapsam;
  if (k === 'tum' && !AN.kurumTip) return true;
  const c = sinifBul(o.sinifId);
  if (!c) return false;
  if (AN.kurumTip && kurumTipi(c.kurum) !== AN.kurumTip) return false;
  if (k === 'tum') return true;
  if (k.startsWith('tip:')) return kurumTipi(c.kurum) === k.slice(4);
  if (k.startsWith('kurum:')) return c.kurum === k.slice(6);
  if (k.startsWith('sinif:')) return c.id === k.slice(6);
  return true;
}
/** Seçili öğretmenin derse girdiği sınıflar (Personel kaydından). */
function anOgretmenSiniflari(id = AN.ogretmen) {
  const p = Array.isArray(S.personel) ? S.personel.find(x => x.id === id) : null;
  return new Set(p?.siniflar || []);
}
function kapsamAd(kisa = false) {
  const k = AN.kapsam;
  if (AN.sinifSec?.length) {
    const l = AN.sinifSec.map(sinifBul).filter(Boolean).sort(sinifSirala).map(c => `${kurumTipAdi(kurumTipi(c.kurum))} ${sinifKisa(c)}`);
    if (l.length) return l.length <= 3 ? l.join(', ') : `${l.length} sınıf`;
  }
  if (AN.ogretmen && k === 'tum') { const p = S.personel?.find(x => x.id === AN.ogretmen); if (p) return `${p.ad} sınıfları`; }
  if (k === 'tum') return AN.kurumTip ? `Tüm ${kurumTipAdi(AN.kurumTip)}` : kisa ? 'Genel' : 'Tüm kurumlar';
  if (k.startsWith('tip:')) return kurumTipAdi(k.slice(4));
  if (k.startsWith('kurum:')) return KURUM[k.slice(6)]?.ad || 'Kurum';
  const c = sinifBul(k.slice(6));
  return c ? `${kurumTipAdi(kurumTipi(c.kurum))} ${sinifKisa(c)}` : 'Sınıf';
}
/** Seçilebilir sınıflar: öğrencisi olan, kurum ve öğretmen seçimine uyan sınıflar. */
/** Seçili sınav türünde bu sınıfların hiç sonucu yoksa, en çok sonucu olan türe geçer. */
function anTurUyarla(ids) {
  if (!ids.size || !AN.tur || AN.tur === 'TYT+AYT') return;
  const say = new Map();
  S.sinavlar.forEach(s => { const r = S.sonuclar[s.id]; if (r) { const n = Object.keys(r).filter(id => ids.has(ogrenciBul(id)?.sinifId)).length; if (n) say.set(sinavTuru(s), (say.get(sinavTuru(s)) || 0) + n); } });
  if (say.size && !say.has(AN.tur)) AN.tur = [...say].sort((x, y) => y[1] - x[1])[0][0];
}
function anSinifListesi() {
  const ogs = AN.ogretmen ? anOgretmenSiniflari() : null;
  return S.siniflar.filter(c => S.ogrenciler.some(o => o.sinifId === c.id) && (!AN.kurumTip || kurumTipi(c.kurum) === AN.kurumTip) && (!ogs || ogs.has(c.id))).sort(sinifSirala);
}
/** "Sınıflar" satırı: eklenen sınıflar (× ile çıkar) ve "+ Sınıf ekle" listesi. Hiç sınıf yoksa bütün sınıflar alınır. */
function anSinifSecCiz() {
  const snf = anSinifListesi(), var_ = new Set(snf.map(c => c.id));
  AN.sinifSec = (AN.sinifSec || []).filter(id => var_.has(id));   // kurum / öğretmen değişince uymayanlar çıkar
  const sec = AN.sinifSec.map(sinifBul).filter(Boolean).sort(sinifSirala);
  const ad = c => `${seviyeAdi(c.seviye)}${c.sube ? ' / ' + c.sube : ''}${AN.kurumTip ? '' : ' · ' + kurumTipAdi(kurumTipi(c.kurum))}${c.ornek ? ' (örnek)' : ''}`;
  const kalan = snf.filter(c => !AN.sinifSec.includes(c.id));
  $('#anSinifSec').innerHTML = `<span class="sinif-ad">Sınıflar:</span>
    ${sec.length ? sec.map(c => `<span class="sinif-cip">${esc(ad(c))}<button type="button" data-sinif-cikar="${c.id}" title="Sınıfı çıkar" aria-label="${esc(ad(c))} sınıfını çıkar">×</button></span>`).join('') : `<span class="sinif-cip hepsi">Bütün sınıflar (${snf.length})</span>`}
    ${snf.length ? `<select data-sinif-ekle aria-label="Sınıf ekle">${opt('', '+ Sınıf ekle…', true)}${kalan.map(c => opt(c.id, ad(c))).join('')}</select>` : ''}
    ${snf.length ? grupMenuSelect(kalan, 'data-grup-menu') : ''}
    ${sec.length ? '<button type="button" class="btn small" data-sinif-temizle>Hepsini çıkar</button>' : ''}`;
}
function kapsamSecenekleri() {
  const ogs = AN.ogretmen ? anOgretmenSiniflari() : null;
  const siniflar = S.siniflar.filter(c => S.ogrenciler.some(o => o.sinifId === c.id) && (!AN.kurumTip || kurumTipi(c.kurum) === AN.kurumTip) && (!ogs || ogs.has(c.id))).sort(sinifSirala);
  const tipler = S.kurumTurleri.filter(t => siniflar.some(c => kurumTipi(c.kurum) === t.key));
  const kurumlar = KURUMLAR.filter(k => siniflar.some(c => c.kurum === k.key));
  let h = `<optgroup label="Genel">${opt('tum', AN.ogretmen || AN.sinifSec?.length ? kapsamAd() : AN.kurumTip ? `Tüm ${kurumTipAdi(AN.kurumTip)} öğrencileri` : 'Tüm kurumlar', AN.kapsam === 'tum')}</optgroup>`;
  if (tipler.length > 1) h += `<optgroup label="Kurum türü">${tipler.map(t => opt('tip:' + t.key, 'Tüm ' + t.ad, AN.kapsam === 'tip:' + t.key)).join('')}</optgroup>`;
  if (kurumlar.length > 1) h += `<optgroup label="Kurum">${kurumlar.map(k => opt('kurum:' + k.key, k.ad, AN.kapsam === 'kurum:' + k.key)).join('')}</optgroup>`;
  tipler.forEach(t => {
    const l = siniflar.filter(c => kurumTipi(c.kurum) === t.key);
    h += `<optgroup label="Sınıflar · ${esc(t.ad)}">${l.map(c => opt('sinif:' + c.id, `${t.ad} ${sinifKisa(c)}${c.ornek ? ' (örnek)' : ''}`, AN.kapsam === 'sinif:' + c.id)).join('')}</optgroup>`;
  });
  return h;
}

// --- Dönem ve gruplama ---
function donemBaslangic() {
  const d = new Date();
  if (AN.donem === '0') return '';
  if (AN.donem === '1') { d.setDate(d.getDate() - 30); return d.toISOString().slice(0, 10); }   // son 1 ay: son 30 gün
  if (AN.donem === 'egitim') { const y = d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1; return `${y}-09-01`; }
  d.setDate(1); d.setMonth(d.getMonth() - (+AN.donem - 1));
  return d.toISOString().slice(0, 7) + '-01';
}
const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const AYLAR_UZUN = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
function egitimYili(t) { const y = +t.slice(0, 4), m = +t.slice(5, 7); return m >= 9 ? y : y - 1; }
function donemAnahtar(s) {
  const t = String(s.tarih || bugun());
  if (AN.grup === 'ay') return t.slice(0, 7);
  if (AN.grup === 'yil') return String(egitimYili(t));
  return t + '|' + s.id;
}
function donemAd(key, s, uzun = false) {
  if (AN.grup === 'ay') { const [y, m] = key.split('-'); return uzun ? `${AYLAR_UZUN[+m - 1]} ${y}` : `${AYLAR[+m - 1]} ${y.slice(2)}`; }
  if (AN.grup === 'yil') { const y = +key; return `${y}–${String(y + 1).slice(2)}${uzun ? ' eğitim yılı' : ''}`; }
  const t = String(s.tarih || '');
  return uzun ? `${s.ad} (${tarihTr(s.tarih)})` : `${+t.slice(8, 10)} ${AYLAR[+t.slice(5, 7) - 1] || ''}`;
}
const ortalama = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : NaN;
function yuzdelik(sirali, p) {
  if (!sirali.length) return NaN;
  const i = (sirali.length - 1) * p, a = Math.floor(i), b = Math.ceil(i);
  return sirali[a] + (sirali[b] - sirali[a]) * (i - a);
}

/** Seçilen kapsam, sınav türü ve dönemdeki bütün sonuçlar. */
function anVeri(ders = AN.ders) {
  const bas = donemBaslangic();
  const kayit = [];
  const sinavlar = S.sinavlar.filter(s => anTurUygun(s) && (!bas || String(s.tarih || '') >= bas) && S.sonuclar[s.id])
    .sort((a, b) => cmpTr(a.tarih, b.tarih) || cmpTr(a.ad, b.ad));
  for (const s of sinavlar) for (const oid of Object.keys(S.sonuclar[s.id])) {
    const o = ogrenciBul(oid);
    if (!o || !kapsamUygun(o)) continue;
    const p = sinavPuan(s, o, AN.islenme), v = anDeger(p, ders);
    if (v != null) kayit.push({ s, o, v, soru: AN.olcu === 'puan' ? yksDeger(s, o, ders).tam : anPuan(p, ders).n });   // soru: bu sonucun hesaplandığı soru sayısı
  }
  return kayit;
}
/** Dönemler (ay / eğitim yılı / sınav): mum değerleri, ortalama, çeyrekler ve katılım. */
function anDonemler(kayit) {
  const map = new Map();
  for (const k of kayit) {
    const key = donemAnahtar(k.s);
    let d = map.get(key);
    if (!d) map.set(key, d = { key, s0: k.s, sinavlar: new Map(), ogr: new Map(), tum: [] });
    let ss = d.sinavlar.get(k.s.id);
    if (!ss) d.sinavlar.set(k.s.id, ss = { s: k.s, l: [] });
    ss.l.push(k.v);
    let og = d.ogr.get(k.o.id);
    if (!og) d.ogr.set(k.o.id, og = []);
    og.push(k.v);
    d.tum.push(k.v); d.soru = Math.max(d.soru || 0, k.soru);
  }
  const liste = [...map.values()].sort((a, b) => cmpTr(a.key, b.key));
  liste.forEach((d, i) => {
    const so = [...d.sinavlar.values()].sort((a, b) => cmpTr(a.s.tarih, b.s.tarih)).map(x => ortalama(x.l));
    d.ad = donemAd(d.key, d.s0); d.uzunAd = donemAd(d.key, d.s0, true);
    d.ort = ortalama(d.tum);
    d.kapanis = so[so.length - 1];
    d.acilis = i ? liste[i - 1].kapanis : so[0];     // borsadaki gibi: dönem, bir önceki dönemin kapanışından açılır
    d.yuksek = Math.max(d.acilis, ...so); d.dusuk = Math.min(d.acilis, ...so);
    const og = [...d.ogr.values()].map(ortalama).sort((a, b) => a - b);
    d.q1 = yuzdelik(og, .25); d.q3 = yuzdelik(og, .75);
    d.ogrOrt = new Map([...d.ogr].map(([id, l]) => [id, ortalama(l)]));
    d.katilim = d.ogr.size; d.sinavSayisi = d.sinavlar.size;
  });
  liste.forEach((d, i) => { const l = liste.slice(Math.max(0, i - 2), i + 1); d.ho = l.length === 3 ? ortalama(l.map(x => x.kapanis)) : NaN; });
  return liste;
}
/** Öğrenci başına dönem dizisi: ilk, son, değişim. */
function anOgrenciler(donemler) {
  const m = new Map();
  donemler.forEach((d, i) => d.ogrOrt.forEach((v, id) => { let x = m.get(id); if (!x) m.set(id, x = { o: ogrenciBul(id), seri: [], sinav: 0 }); x.seri.push([i, v]); x.sinav += d.ogr.get(id).length; }));
  return [...m.values()].filter(x => x.o).map(x => ({ ...x, ilk: x.seri[0][1], son: x.seri[x.seri.length - 1][1], degisim: x.seri.length > 1 ? x.seri[x.seri.length - 1][1] - x.seri[0][1] : NaN }));
}
function anDersler() {
  const dersler = new Set();
  const bas = donemBaslangic();
  for (const s of S.sinavlar) if (anTurUygun(s) && (!bas || String(s.tarih || '') >= bas) && S.sonuclar[s.id]) s.sorular.forEach(q => q.ders && dersler.add(q.ders));
  return [...dersler].sort(cmpTr);
}

// --- Ölçek ve SVG yardımcıları ---
function guzelAdim(aralik, n = 5) {
  const ham = aralik / n, us = Math.pow(10, Math.floor(Math.log10(ham || 1))), k = ham / us;
  return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 2.5 ? 2.5 : k <= 5 ? 5 : 10) * us;
}
function olcek(min, max, n = 5, sifirdan = false) {
  if (!Number.isFinite(min) || !Number.isFinite(max)) { min = 0; max = 1; }
  if (min === max) { min -= 1; max += 1; }
  const pad = (max - min) * .08;
  const adim = guzelAdim(max - min + pad * 2, n);
  const a = sifirdan ? 0 : Math.floor((min - pad) / adim) * adim, b = Math.ceil((max + pad) / adim) * adim;
  const ticks = [];
  for (let v = a; v <= b + adim / 2; v += adim) ticks.push(+v.toFixed(6));
  return { a, b, ticks };
}
/** Başarı yüzdesi ölçeği: %0'ın altına ve %100'ün üstüne çıkmaz. */
function yuzdeOlcegi(min, max) { const o = olcek(min, max); return { a: Math.max(0, o.a), b: Math.min(100, o.b), ticks: o.ticks.filter(t => t >= 0 && t <= 100) }; }
/** Net ölçeği: 0'dan soru sayısına kadar (40 soruda 0–40). Eksi net varsa altı onu gösterecek kadar iner. */
function soruOlcegi(min, soru) {
  const adim = [1, 2, 5, 10, 20, 25, 50].find(x => soru / x <= 6) || guzelAdim(soru), a = min < 0 ? Math.floor(min / adim) * adim : 0, ticks = [];
  for (let v = a; v <= soru - adim / 2; v += adim) ticks.push(v);
  return { a, b: soru, ticks: [...ticks, soru] };
}
const yol = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
function cizgiUzunluk(pts) { let t = 0; for (let i = 1; i < pts.length; i++) t += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return Math.ceil(t) + 2; }
function spark(seri, n) {
  if (!seri.length) return '';
  const W = 110, H = 28, vs = seri.map(x => x[1]);
  let a = Math.min(...vs), b = Math.max(...vs);
  if (a === b) { a -= 1; b += 1; }
  const px = i => n > 1 ? 4 + i / (n - 1) * (W - 8) : W / 2, py = v => H - 4 - (v - a) / (b - a) * (H - 8);
  const pts = seri.map(([i, v]) => [px(i), py(v)]);
  const son = pts[pts.length - 1];
  const yon = seri.length > 1 ? (vs[vs.length - 1] >= vs[0] ? 'var(--g-up)' : 'var(--g-down)') : 'var(--g-1)';
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${yol(pts)}" fill="none" stroke="var(--g-1)" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="${son[0]}" cy="${son[1]}" r="3" fill="${yon}" stroke="var(--g-surface)" stroke-width="1.5"/></svg>`;
}
/** Öğrencinin, seçili grafik türüne göre YAZISIZ mini grafiği (turuncu = öğrenci serisi, var(--g-2)).
    çizgi/mum → mini çizgi · sütun → mini sütunlar · dağılım → mini turuncu noktalar · pasta → öğrencinin sınavlarının başarı seviyesi dağılımı (mini halka). */
function miniGrafik(x, n, tur, oranSeri) {
  const seri = x.seri; if (!seri || !seri.length) return '';
  const W = 110, H = 28, pad = 4, OR = 'var(--g-2)';
  const px = i => n > 1 ? pad + i / (n - 1) * (W - 2 * pad) : W / 2;
  if (tur === 'pasta') {
    const A = S.ayarlar, orans = (oranSeri && oranSeri.get(x.o.id)) || [];
    const sv = { iyi: 0, orta: 0, eksik: 0 };
    orans.forEach(v => sv[v < A.esikEksik ? 'eksik' : v < A.esikIyi ? 'orta' : 'iyi']++);
    const dil = [[sv.iyi, 'var(--g-up)'], [sv.orta, 'var(--g-4)'], [sv.eksik, 'var(--g-down)']].filter(d => d[0] > 0);
    const top = dil.reduce((t, d) => t + d[0], 0);
    if (!top) return '';
    const cx = 14, cy = 14, R = 12, r = 6; let a = 0, svg = '';
    dil.forEach(([v, renk]) => { const a2 = a + v / top * Math.PI * 2; svg += `<path d="${dilimYolu(cx, cy, r, R, a, a2)}" fill="${renk}"/>`; a = a2; });
    return `<svg class="mini-grafik" viewBox="0 0 ${W} ${H}" aria-hidden="true">${svg}</svg>`;
  }
  const vs = seri.map(p => p[1]); let a = Math.min(...vs), b = Math.max(...vs); if (a === b) { a -= 1; b += 1; }
  const py = v => H - pad - (v - a) / (b - a) * (H - 2 * pad);
  if (tur === 'sutun') {
    const bw = Math.max(2, Math.min(10, (W - 2 * pad) / n * 0.6)), base = H - pad;
    return `<svg class="mini-grafik" viewBox="0 0 ${W} ${H}" aria-hidden="true">${seri.map(([i, v]) => { const xx = px(i), yy = py(v); return `<rect x="${(xx - bw / 2).toFixed(1)}" y="${yy.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, base - yy).toFixed(1)}" rx="1" fill="${OR}"/>`; }).join('')}</svg>`;
  }
  const pts = seri.map(([i, v]) => [px(i), py(v)]);
  if (tur === 'dagilim') {
    return `<svg class="mini-grafik" viewBox="0 0 ${W} ${H}" aria-hidden="true">${pts.length > 1 ? `<path d="${yol(pts)}" fill="none" stroke="${OR}" stroke-width="1.1" stroke-opacity=".4" stroke-linejoin="round"/>` : ''}${pts.map(([xx, yy]) => `<circle cx="${xx.toFixed(1)}" cy="${yy.toFixed(1)}" r="2.4" fill="${OR}"/>`).join('')}</svg>`;
  }
  const son = pts[pts.length - 1];
  return `<svg class="mini-grafik" viewBox="0 0 ${W} ${H}" aria-hidden="true">${pts.length > 1 ? `<path d="${yol(pts)}" fill="none" stroke="${OR}" stroke-width="1.8" stroke-linejoin="round"/>` : ''}<circle cx="${son[0].toFixed(1)}" cy="${son[1].toFixed(1)}" r="2.6" fill="${OR}"/></svg>`;
}

/** Analizdeki sınav türüne (AN.tur) karşılık gelen konu seviyeleri. TYT/AYT dışında sınır yok (null). */
function anIslenmeSeviyeleri() {
  if (AN.tur === 'TYT') return new Set(['TYT']);
  if (AN.tur === 'AYT') return new Set(['AYT Sayısal', 'AYT Sözel', 'AYT Eşit Ağırlık']);
  if (AN.tur === 'TYT+AYT') return new Set(YKS_SEVIYELER);
  return null;
}
/** Grafik altındaki küçük kutu: seçili ders + sınav türü için işlenmiş / işlenmemiş konuları gösterir. */
function cizAnalizIslenmeOzet() {
  const el = $('#anIslenmeOzet'); if (!el) return;
  const svSet = anIslenmeSeviyeleri();
  const uygun = t => !t.ornek && (!svSet || svSet.has(String(t.seviye)));
  const tekDers = AN.ders && !AN.ders.startsWith('@') ? AN.ders : '';
  const dersler = tekDers ? [tekDers] : anDersler().filter(d => d && !d.startsWith('@'));
  if (!dersler.length) { el.hidden = true; return; }
  const kapsamAd = (tekDers ? esc(tekDers) + ' · ' : '') + esc(AN.tur || 'tüm sınav türleri');
  let govde;
  if (tekDers) {
    const l = S.konular.filter(t => uygun(t) && norm(t.ders) === norm(tekDers))
      .sort((a, b) => esSevCmp(a.seviye, b.seviye) || (a.sira ?? 0) - (b.sira ?? 0));
    if (!l.length) { el.hidden = true; return; }
    const isl = l.filter(konuIslendiMi), isz = l.filter(t => !konuIslendiMi(t));
    const liste = arr => arr.length ? arr.map(t => `<span class="aio-konu">${esc(t.ad)}</span>`).join('') : '<span class="muted">—</span>';
    govde = `<div class="aio-satir"><span class="aio-et ok">✓ İşlenmiş (${isl.length})</span><span class="aio-kon">${liste(isl)}</span></div>
      <div class="aio-satir"><span class="aio-et bos">○ İşlenmemiş (${isz.length})</span><span class="aio-kon">${liste(isz)}</span></div>`;
  } else {
    const satirlar = dersler.map(d => {
      const l = S.konular.filter(t => uygun(t) && norm(t.ders) === norm(d));
      if (!l.length) return '';
      const n = l.filter(konuIslendiMi).length, yuzde = l.length ? Math.round(n / l.length * 100) : 0;
      return `<button type="button" class="aio-ders" data-aio-ders="${esc(d)}" title="${esc(d)} konularını gör">
        <span class="aio-ders-ust"><b>${esc(d)}</b><span class="aio-ders-say">${n}/${l.length} · %${yuzde}</span></span>
        <span class="aio-cubuk"><span class="aio-dolu" style="transform:scaleX(${yuzde / 100})"></span></span></button>`;
    }).filter(Boolean).join('');
    if (!satirlar) { el.hidden = true; return; }
    govde = `<div class="aio-ozet">${satirlar}</div><p class="muted small">Bir derse tıklayınca o dersin işlenmiş/işlenmemiş konuları açılır.</p>`;
  }
  el.hidden = false;
  el.innerHTML = `<details class="aio"${anIslenmeAcik ? ' open' : ''}>
    <summary>İşlenmiş / işlenmemiş konular <span class="muted">(${kapsamAd})</span></summary>
    <div class="aio-govde">${govde}
      <p class="muted small aio-not"><b>“İşlenmiş”</b> = eşleştirmede <b>işlendi</b> işaretlenen konular. Konu konu girilen sınavlarda yalnız bu konuların soruları; <b>ders bazında (konu belirtmeden) girilen sınavlarda o dersin tamamı</b> baz alınır.</p>
    </div></details>`;
}
let anIslenmeAcik = true;
// --- Çizim ---
let anSon = null;           // son hesaplanan veri (üzerine gelince ipucu için)
let anAnimasyon = true;
function cizAnalizModul(animasyon = false) {
  anAnimasyon = animasyon && !azHareket();
  GRAFIK.goruldu();
  const varTipler = S.kurumTurleri.filter(t => S.siniflar.some(c => kurumTipi(c.kurum) === t.key && S.ogrenciler.some(o => o.sinifId === c.id)));
  if (AN.kurumTip && !varTipler.some(t => t.key === AN.kurumTip)) AN.kurumTip = '';
  // Öğretmen kutusu: Personel'de sınıfı seçili öğretmenler (kurum seçiliyse o kurumda sınıfı olanlar)
  personelYukle();
  const ogrtler = S.personel.filter(p => (p.siniflar || []).some(id => { const c = sinifBul(id); return c && (!AN.kurumTip || kurumTipi(c.kurum) === AN.kurumTip); })).sort((x, y) => cmpTr(x.ad, y.ad));
  if (AN.ogretmen && !ogrtler.some(p => p.id === AN.ogretmen)) AN.ogretmen = '';
  $('#anOgretmen').innerHTML = opt('', ogrtler.length ? 'Bütün öğretmenler' : 'Öğretmen yok (Personel’den ekleyin)', !AN.ogretmen) + ogrtler.map(p => opt(p.id, `${p.ad}${p.brans ? ' · ' + p.brans : ''}`, AN.ogretmen === p.id)).join('');
  $('#anKurum').innerHTML = opt('', 'Bütün kurumlar', !AN.kurumTip) + varTipler.map(t => opt(t.key, t.ad, AN.kurumTip === t.key)).join('');
  // "Kimin sonuçları?" kutusunda (ya da eski kayıtta) tek sınıf seçiliyse o sınıf "Sınıflar" satırına eklenir
  if (AN.kapsam.startsWith('sinif:')) { AN.sinifSec = [AN.kapsam.slice(6)]; AN.kapsam = 'tum'; anTurUyarla(new Set(AN.sinifSec)); }
  if (!Array.isArray(AN.sinifSec)) AN.sinifSec = [];
  const k = $('#anKapsam');
  k.innerHTML = kapsamSecenekleri();
  if (k.value !== AN.kapsam) { AN.kapsam = 'tum'; k.value = 'tum'; }
  anSinifSecCiz();
  const turler = SINAV_TURLERI.filter(t => S.sinavlar.some(s => sinavTuru(s) === t && S.sonuclar[s.id]));
  const tytAytVar = turler.includes('TYT') && turler.includes('AYT');
  if (AN.tur && AN.tur !== 'TYT+AYT' && !turler.includes(AN.tur)) AN.tur = null;
  if (AN.tur === 'TYT+AYT' && !tytAytVar) AN.tur = null;
  if (AN.tur == null) {   // ilk açılış: en çok sonucu olan sınav türü (farklı türlerin netleri karışmasın)
    const say = t => S.sinavlar.filter(s => sinavTuru(s) === t).reduce((n, s) => n + Object.keys(S.sonuclar[s.id] || {}).length, 0);
    AN.tur = turler.slice().sort((a, b) => say(b) - say(a))[0] || null;
  }
  $('#anTur').innerHTML = opt('', 'Tümü', !AN.tur)
    + (tytAytVar ? opt('TYT+AYT', 'TYT + AYT (birlikte)', AN.tur === 'TYT+AYT') : '')
    + turler.map(t => opt(t, t, AN.tur === t)).join('');
  const dersler = anDersler();
  if (!dersSecimGecerli(AN.ders, dersler)) AN.ders = '';
  $('#anDers').innerHTML = dersSecimOpt(dersler, AN.ders, 'Toplam (bütün dersler)');
  $('#anDonem').value = AN.donem;
  $$('#anGrup [data-grup]').forEach(b => b.classList.toggle('active', b.dataset.grup === AN.grup));
  $$('#anGrafik [data-grafik]').forEach(b => b.classList.toggle('active', b.dataset.grafik === AN.grafik));
  $('#anNokta').hidden = AN.grafik !== 'dagilim';
  $$('#anNokta [data-nokta]').forEach(b => b.classList.toggle('active', b.dataset.nokta === (AN.nokta || 'ogrenci')));
  $$('#anOlcu [data-olcu]').forEach(b => b.classList.toggle('active', b.dataset.olcu === AN.olcu));
  $('#anPuanTuru').hidden = AN.olcu !== 'puan'; $('#anPuanTuru').value = AN.puanTuru || '';
  $$('#gaIslenme [data-islenme]').forEach(b => b.classList.toggle('active', b.dataset.islenme === (AN.islenme || 'tum')));
  const gma = $('#gaModulAraclar'); if (gma) { gma.innerHTML = ''; Moduller.cagir('gelisimAracCiz', gma); }
  cizAnalizIslenmeOzet();

  if (Sistemler.ciz('analiz')) return;   // Problemler / Anket sonuçları
  const kayit = anVeri();
  const el = $('#anIcerik');
  if (!kayit.length) {
    const hicSonuc = !Object.keys(S.sonuclar).length;
    el.innerHTML = `<div class="card bos-durum"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h16M6 16l4-5 3 3 5-7"/></svg>
      <h2>${hicSonuc ? 'Henüz sınav sonucu yok' : 'Bu seçimde sonuç bulunamadı'}</h2>
      <p>${hicSonuc ? 'Rehberlik bölümünden sınav sonuçlarını yükleyince gelişim grafikleri burada oluşur.' : AN.olcu === 'puan' ? 'Puan yalnız TYT, AYT ve LGS denemelerinde hesaplanır; AYT puanı için öğrencinin bir TYT sonucu da gerekir.' : 'Kapsamı, sınav türünü ya da dönemi değiştirmeyi deneyin.'}</p>
      ${!hicSonuc && AN.olcu === 'puan' ? '<button type="button" class="btn primary" data-olcu="net">Net ölçüsüne dön</button>' : ''}
      ${hicSonuc && !S.ornek ? '<button type="button" class="btn primary" id="anOrnek">Örnek verilerle göster</button>' : ''}</div>`;
    anSon = null;
    return;
  }
  const donemler = anDonemler(kayit);
  const ogrenciler = anOgrenciler(donemler);
  if (AN.ogr && !ogrenciler.some(x => x.o.id === AN.ogr)) AN.ogr = '';
  anSon = { donemler, ogrenciler };
  const ilk = donemler[0], son = donemler[donemler.length - 1];
  const yukselen = ogrenciler.filter(x => x.degisim > (AN.olcu === 'oran' ? 0.5 : 0.05)).length;
  const dusen = ogrenciler.filter(x => x.degisim < -(AN.olcu === 'oran' ? 0.5 : 0.05)).length;
  const sinavSayisi = new Set(kayit.map(x => x.s.id)).size;
  const ikonlar = {
    ort: '<path d="M4 19h16M7 15l3-4 3 2 4-6"/>', deg: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    ogr: '<circle cx="9" cy="8" r="3"/><path d="M3 19c0-3 3-5 6-5s6 2 6 5M16 5a3 3 0 0 1 0 6M18 14c2 .5 3 2 3 5"/>', sinav: '<path d="M7 4h10v16H7zM10 8h4M10 12h4M10 16h2"/>',
  };
  const kpi = (renk, ikon, ad, deger, alt, sayi) => `<div class="an-kpi kutu-hover" style="--k:var(${renk})"><i class="kpi-ikon"><svg viewBox="0 0 24 24" aria-hidden="true">${ikonlar[ikon]}</svg></i>
    <div><span>${ad}</span><b class="sayac" ${sayi != null ? `data-sayac="${sayi}"` : ''}>${deger}</b><small>${alt}</small></div></div>`;
  const dersAdi = AN.ders ? dersSecimAdi(AN.ders) : 'Toplam';
  const alt = ['dagilim', 'bos'].includes(AN.altSekme) || !AN.altSekme ? 'ogrenci' : AN.altSekme;   // boş bırakma "Problemler" sekmesine taşındı
  const sekme = (k, ad) => `<button type="button" role="tab" data-an-alt="${k}" aria-selected="${alt === k}" class="${alt === k ? 'active' : ''}">${ad}</button>`;
  el.innerHTML = `
    <div class="an-kpiler">
      ${kpi('--g-1', 'ort', `Ortalama ${olcuAd()}`, olcuFmt(son.ort), `${esc(son.uzunAd)} · ${esc(dersAdi)}`, son.ort)}
      ${kpi('--g-3', 'deg', 'Dönem başına göre', degisimHtml(son.ort - ilk.ort), donemler.length > 1 ? `${esc(ilk.uzunAd)} ile karşılaştırma` : 'En az iki dönem gerekir')}
      ${kpi('--g-7', 'ogr', 'Yükselen / düşen', `<span class="degisim up">▲ ${yukselen}</span> <span class="degisim down">▼ ${dusen}</span>`, `${ogrenciler.length} öğrenci`)}
      ${kpi('--g-2', 'sinav', 'Sınav', String(sinavSayisi), `${donemler.length} dönemde`, sinavSayisi)}
    </div>
    ${(!AN.tur || AN.tur === 'TYT+AYT') && new Set(kayit.map(x => sinavTuru(x.s))).size > 1 ? `<p class="ornek-uyari">${AN.olcu === 'puan' ? 'TYT ve AYT birlikte gösteriliyor. Bunlar farklı puan türleridir; tek sınav türü seçmeniz önerilir.</p>' : `Farklı sınav türleri birlikte gösteriliyor. Soru sayıları farklı olduğu için netler karşılaştırılamayabilir; ${AN.olcu === 'net' ? '“Başarı %” ölçüsüne geçmeniz ya da ' : ''}tek sınav türü seçmeniz önerilir.</p>`}` : ''}
    ${AN.olcu === 'puan' && (AN.islenme || 'tum') !== 'tum' ? '<p class="ornek-uyari">Puan her zaman sınavın bütün sorularından hesaplanır; işlenmiş ve işlenmemiş konu seçimi puanı değiştirmez.</p>' : ''}
    <div class="an-ana">
      <div class="card grafik-kart" id="anAnaKart">
        <div class="grafik-bas"><h2>${esc(kapsamAd())} · ${esc(dersAdi)} ${AN.grafik === 'pasta' ? 'dağılımı' : olcuAd() + ' gelişimi'}</h2>
          <button type="button" class="btn small kutu-yazdir" data-an-yazdir="ana" title="Grafik, tablo ve istatistik raporu (ders ders)">🖨 Raporu yazdır (PDF)</button>
          ${AN.grafik === 'pasta' ? `<label class="pasta-donem">Dönem <select id="anPastaDonem">${donemler.map(d => opt(d.key, d.uzunAd, d.key === pastaDonemi(donemler).key)).join('')}</select></label>` : ''}</div>
        <div class="grafik" id="anAnaGrafik"></div>
        <div class="lejant" id="anLejant"></div>
        <p class="grafik-alt">${anKapsamOzeti(ogrenciler, sinavSayisi)}${soruSayisiHtml()}${Moduller.html('gelisimNot')} ${AN.grafik === 'pasta' ? 'Dilimlerin üzerine gelince sayısı ve yüzdesi ortada görünür. Seviyeler Ayarlar’daki başarı sınırlarına göre hesaplanır.' : AN.grafik === 'dagilim' ? 'Yatayda sınav tarihi, dikeyde başarı. Her nokta seçtiğiniz düzeyde bir sonuçtur (öğrenci, sınıf ya da sınav). Koyu çizgi her sınavın ortalamasını birleştirir; kesikli çizgi bütün noktaların genel yönüdür (yükseliyor mu, düşüyor mu). Noktaya tıklayınca (dokununca) kimin olduğu ve sonucu yazar.' : AN.grafik === 'sutun' ? 'Her sütun bir dönemin ortalamasıdır; öğrenci seçiliyse yanındaki turuncu sütun öğrencinin değeridir.' : AN.grafik === 'mum' ? 'Her mum bir dönem: yeşilse ortalama yükselmiş, kırmızıysa düşmüş. İnce çizgi (fitil) dönemdeki en yüksek ve en düşük sınav ortalamasını gösterir.' : 'Çizgi dönem ortalamasıdır; açık renkli alan öğrencilerin ortadaki yarısını (%25–%75) gösterir.'}</p>
      </div>
      <div class="an-yan">${ozetHtml(donemler, ogrenciler)}${AN.grafik === 'dagilim' ? `<aside class="card nokta-detay" id="anNoktaDetay" aria-label="Nokta ayrıntısı">${dgDetayHtml()}</aside>` : ''}</div>
    </div>
    <div class="card an-sekmeli">
      <div class="sekmeler" role="tablist">${sekme('ogrenci', `Öğrenciler <small>${ogrenciler.length}</small>`)}${AN.ders ? '' : sekme('ders', 'Dersler')}<button type="button" class="btn small kutu-yazdir" data-an-yazdir="alt" title="Bu kutudaki açık sekmenin raporunu yazdır">🖨 Bu kısmı yazdır (PDF)</button></div>
      <div class="sekme-icerik">${alt === 'ders' && !AN.ders ? `<p class="grafik-alt">Bir derse tıklayınca grafik o derse geçer.</p>${dersTablo()}`
        : `<p class="grafik-alt">Bir öğrenciye tıklayınca gelişimi yukarıdaki grafikte sınıf ortalamasıyla birlikte görünür.</p>${izlemeTablo(ogrenciler, donemler)}`}</div>
    </div>`;
  anaGrafikCiz();
  if (anAnimasyon) sayacOynat(el);
}
/** Grafik/tablo açıklamasının başına konan kapsam özeti: noktalar ve tablo kaç öğrenci, kaç sınıf, kaç sınav üzerinden. */
/** Seçili kapsamın (sınıflar, dönem) girdiği sınavlarda her dersin, sınav türüne göre bir sınavdaki soru sayısı
 *  (ör. Fizik: TYT 7, AYT 14). Sınav türü süzgecinden bağımsızdır; TYT ve AYT birlikte görünür. */
function soruSayilari(ders = AN.ders) {
  const bas = donemBaslangic();
  const sinavlar = S.sinavlar.filter(s => (!bas || String(s.tarih || '') >= bas) && S.sonuclar[s.id]
    && Object.keys(S.sonuclar[s.id]).some(id => { const o = ogrenciBul(id); return o && kapsamUygun(o); }))
    .sort((a, b) => cmpTr(a.tarih, b.tarih));
  const turler = [], dersler = [], m = new Map(), toplam = new Map();
  for (const s of sinavlar) {
    const tur = sinavTuru(s), say = new Map();
    (s.sorular || []).forEach(q => { if (q.ders && dersSecimUyar(q.ders, ders)) say.set(q.ders, (say.get(q.ders) || 0) + 1); });
    if (!say.size) continue;
    if (!turler.includes(tur)) turler.push(tur);
    let n = 0;
    say.forEach((k, d) => { n += k; let x = m.get(d); if (!x) { m.set(d, x = new Map()); dersler.push(d); } (x.get(tur) || x.set(tur, []).get(tur)).push(k); });
    (toplam.get(tur) || toplam.set(tur, []).get(tur)).push(n);
  }
  turler.sort((a, b) => SINAV_TURLERI.indexOf(a) - SINAV_TURLERI.indexOf(b));
  return { turler, dersler, m, toplam };
}
/** "7" ya da sınavdan sınava değişiyorsa "6–7". */
/** Denemelerde en çok görülen soru sayısı (çoğunluk): 9 sınavda 7, 1 sınavda 6 ise 7. Eşitlikte büyük olan. */
const soruAralik = l => {
  if (!l?.length) return '—';
  const say = new Map(); l.forEach(k => say.set(k, (say.get(k) || 0) + 1));
  let en = null, enN = 0; say.forEach((n, k) => { if (n > enN || (n === enN && k > en)) { en = k; enN = n; } });
  return String(en);
};
/** Grafiğin altındaki küçük notlara eklenen "Soru sayısı" (denemelerden sayılır, her ders için TYT / AYT).
 *  Tek derste: "Soru sayısı: TYT 7 · AYT 14". Toplamda: türlerin toplamı ve ders ders kısa liste. */
function soruSayisiHtml(ders = AN.ders) {
  const { turler, dersler, m, toplam } = soruSayilari(ders);
  if (!dersler.length) return '';
  const turYaz = x => turler.filter(tr => x.has(tr)).map(tr => `${esc(tr)} ${soruAralik(x.get(tr))}`).join(' · ');
  if (dersler.length === 1) return `<span class="soru-notu"><b>Soru sayısı:</b> ${turYaz(m.get(dersler[0]))} (bir denemede)</span>`;
  return `<span class="soru-notu"><b>Soru sayısı (bir denemede):</b> toplam ${turYaz(toplam)} — ${dersler.map(d => `${esc(d)}: ${turYaz(m.get(d))}`).join('; ')}.</span>`;
}
function anKapsamOzeti(ogrenciler, sinavSayisi) {
  const sinifSay = new Set(ogrenciler.map(x => x.o?.sinifId).filter(Boolean)).size;
  return `<b>${ogrenciler.length} öğrenci · ${sinifSay} sınıf · ${sinavSayisi} sınav</b> üzerinden. `;
}
/** Grafiğin yanındaki kısa durum özeti. */
function ozetHtml(donemler, ogrenciler) {
  const ilk = donemler[0], son = donemler[donemler.length - 1];
  const sec = AN.ogr ? ogrenciler.find(x => x.o.id === AN.ogr) : null;
  const baslik = sec ? `${adSoyad(sec.o)} durum özeti` : `${kapsamAd(true)} durum özeti`;
  const fark = v => AN.olcu === 'oran' ? fmt(Math.abs(v), 0) + ' puan' : fmt(Math.abs(v), 1) + (AN.olcu === 'puan' ? ' puan' : ' net');
  const yon = v => Math.abs(v) < (AN.olcu === 'oran' ? 0.5 : 0.05) ? 'değişmedi' : v > 0 ? `<b class="degisim up">▲ ${fark(v)}</b> yükseldi` : `<b class="degisim down">▼ ${fark(v)}</b> düştü`;
  const m = [];
  if (sec) {
    const sOrt = son.ogrOrt.get(sec.o.id);
    m.push(`Son ${olcuAd()}: <b>${olcuFmt(sec.son)}</b>${sec.seri.length > 1 ? `; ilk döneme göre ${yon(sec.degisim)}.` : '.'}`);
    if (Number.isFinite(sOrt)) m.push(`${esc(kapsamAd(true))} ortalaması ${olcuFmt(son.ort)}; öğrenci ortalamanın ${sOrt >= son.ort ? '<b>üstünde</b>' : '<b>altında</b>'}.`);
    const sira = [...son.ogrOrt.values()].filter(v => v > sOrt).length + 1;
    if (Number.isFinite(sOrt)) m.push(`Son dönemde ${son.katilim} öğrenci içinde <b>${sira}.</b> sırada.`);
  } else {
    m.push(`Ortalama ${olcuAd()} <b>${olcuFmt(son.ort)}</b>${donemler.length > 1 ? `; dönem başına göre ${yon(son.ort - ilk.ort)}.` : '.'}`);
    if (!AN.ders && donemler.length > 1) {
      const dl = dersDegisimleri().filter(x => Number.isFinite(x.degisim));
      const iyi = dl.slice().sort((a, b) => b.degisim - a.degisim)[0], kotu = dl.slice().sort((a, b) => a.degisim - b.degisim)[0];
      if (iyi && iyi.degisim > 0) m.push(`En çok yükselen ders: <b>${esc(iyi.ders)}</b> (${yon(iyi.degisim).replace(/ yükseldi$/, '')}).`);
      if (kotu && kotu.degisim < 0) m.push(`En çok düşen ders: <b>${esc(kotu.ders)}</b> (${yon(kotu.degisim).replace(/ düştü$/, '')}).`);
      else m.push('Düşüşte olan ders yok.');
    }
    const yuk = ogrenciler.filter(x => x.degisim > 0.05).length, dus = ogrenciler.filter(x => x.degisim < -0.05).length;
    if (yuk + dus) m.push(`${yuk} öğrenci yükseliyor, ${dus} öğrenci düşüyor.`);
  }
  return `<aside class="card ozet-kart" aria-label="${esc(baslik)}"><h2>${esc(baslik)}</h2><ul>${m.slice(0, 4).map(x => `<li>${x}</li>`).join('')}</ul></aside>`;
}
// --- Nokta ayrıntısı (Genel analiz · dağılım grafiği): tıklanan noktanın o sınavda yapamadığı konu ve kazanımlar, önceki sınava göre değişim ---
let dgSec = null;   // { s: sınav, o: öğrenci, c: sınıf } — öğrenci de sınıf da yoksa kapsamdaki bütün öğrenciler
function dgSoruSay(sinav, kayitlar, ders) {
  const m = new Map();
  for (const q of sinav.sorular) {
    const d = q.ders || 'Diğer';
    if (!dersSecimUyar(d, ders)) continue;
    const x = { q, ders: d, d: 0, y: 0, b: 0 };
    for (const k of kayitlar) { const v = S.sonuclar[sinav.id]?.[k.o.id]?.[q.no]; if (v === 'X') continue; if (v === 'Y') x.y++; else if (v === 'B') x.b++; else x.d++; }
    if (x.d + x.y + x.b) m.set(q.no, x);
  }
  return m;
}
function dgKonular(sorular) {
  const m = new Map();
  sorular.forEach(x => { const key = x.ders + '|' + soruKonu(x.q); let k = m.get(key); if (!k) m.set(key, k = { ders: x.ders, konu: soruKonu(x.q), d: 0, y: 0, b: 0, sorular: [] }); k.d += x.d; k.y += x.y; k.b += x.b; k.sorular.push(x); });
  m.forEach(k => { k.n = k.d + k.y + k.b; k.oran = k.n ? k.d / k.n * 100 : 0; });
  return m;
}
/** Seçili öğrencinin nokta ipucunda netin altına yazılan puan. */
function puanSatiri(sid, oid) {
  const s = AN.olcu !== 'puan' && sinavBul(sid), o = s && ogrenciBul(oid), p = o && PUAN_TURLERI.includes(sinavTuru(s)) && yksPuan(s, o);
  return p ? `\nTahmini ${p.tur} puanı: ${fmt(p.v, 1)}` : '';
}
function dgDetay(sec = dgSec) {
  if (!sec) return null;
  const s = sinavBul(sec.s);
  const kayit = anVeri();
  const uyar = k => sec.o ? k.o.id === sec.o : sec.c ? k.o.sinifId === sec.c : true;
  const grup = kayit.filter(k => k.s.id === sec.s && uyar(k));
  if (!s || !grup.length) return null;
  const tum = kayit.filter(k => k.s.id === sec.s);
  // önceki sınav: aynı öğrencinin (sınıfın) bu sınavdan önceki son sınavı
  const t = zamanMs(s);
  const once = kayit.filter(k => k.s.id !== sec.s && uyar(k) && zamanMs(k.s) <= t);
  const oSinav = once.length ? once[once.length - 1].s : null;
  const oGrup = oSinav ? once.filter(k => k.s.id === oSinav.id) : [];
  const sorular = dgSoruSay(s, grup, AN.ders), herkes = dgSoruSay(s, tum, AN.ders);
  const konular = dgKonular(sorular), oKonular = oSinav ? dgKonular(dgSoruSay(oSinav, oGrup, AN.ders)) : new Map();
  const dersler = AN.ders ? [] : [...new Set(s.sorular.map(q => q.ders || 'Diğer'))].map(d => {
    const v = ortalama(grup.map(k => anDeger(sinavPuan(s, k.o, AN.islenme), d)).filter(x => x != null));
    const ov = oSinav ? ortalama(oGrup.map(k => anDeger(sinavPuan(oSinav, k.o, AN.islenme), d)).filter(x => x != null)) : NaN;
    return { ders: d, v, ov, deg: v - ov };
  }).filter(x => Number.isFinite(x.v)).sort((a, b) => (Number.isFinite(a.deg) ? a.deg : 0) - (Number.isFinite(b.deg) ? b.deg : 0) || cmpTr(a.ders, b.ders));
  const top = [...sorular.values()].reduce((a, x) => ({ d: a.d + x.d, y: a.y + x.y, b: a.b + x.b }), { d: 0, y: 0, b: 0 });
  const ad = sec.o ? adSoyad(ogrenciBul(sec.o)) : sec.c ? sinifEtiket(sinifBul(sec.c)) : `${kapsamAd()} · bütün öğrenciler`;
  return { s, ad, tek: !!sec.o, o: sec.o ? ogrenciBul(sec.o) : null, n: grup.length, v: ortalama(grup.map(k => k.v)), ort: ortalama(tum.map(k => k.v)), oSinav, ov: oGrup.length ? ortalama(oGrup.map(k => k.v)) : NaN,
    top, sorular, herkes, konular, oKonular, dersler };
}
const ND_VARSAYILAN = { dersTablo: true, konuListe: true, soruListe: true, d: false, y: true, b: true, konu: true, kazanim: true, sira: 'no' };
const ndSecim = () => ({ ...ND_VARSAYILAN, ...(S.ayarlar.ndSecim || {}) });
/** Sorunun konusu: YKS sınavlarında Eşleştirme'deki konu, diğerlerinde sorunun / kazanımın konusu. */
function ndSoruKonu(s, q) {
  if (sinavYksDegerlendir(s)) { const t = soruEtutKonusu(s, q); if (t?.ad) return t.ad; }
  return soruKonu(q);
}
/** Nokta ayrıntısında soru soru liste: doğru / yanlış / boş seçimine göre, konusu ve kazanımıyla. */
function dgSoruListeHtml(x, o) {
  if (!(o.d || o.y || o.b)) return '<h3>Soru listesi</h3><p class="muted small">Soru listesi için Doğru, Yanlış ya da Boş tiklerinden en az birini seçin.</p>';
  const l = [...x.sorular.values()].filter(q => (o.d && q.d) || (o.y && q.y) || (o.b && q.b));
  const no = q => parseInt(q.q.no, 10) || 0;
  const durumSira = q => (q.y ? 0 : q.b ? 1 : 2);
  const sirala = {
    no: (a, b) => no(a) - no(b) || cmpTr(String(a.q.no), String(b.q.no)),
    durum: (a, b) => (x.tek ? durumSira(a) - durumSira(b) : (b.y + b.b) - (a.y + a.b)) || no(a) - no(b),
    konu: (a, b) => cmpTr(a.ders, b.ders) || cmpTr(ndSoruKonu(x.s, a.q), ndSoruKonu(x.s, b.q)) || no(a) - no(b),
  };
  l.sort(sirala[o.sira] || sirala.no);
  const dersSutun = !(AN.ders && !AN.ders.startsWith('@'));
  const puanVar = x.o && yksSoruBolumleri(x.s).size;   // ÖSYM verisiyle: sorunun puan değeri
  const secAd = [o.d && 'doğru', o.y && 'yanlış', o.b && 'boş'].filter(Boolean).join(', ');
  if (!l.length) return `<h3>Soru listesi</h3><p class="muted small">Bu sınavda ${secAd} soru yok.</p>`;
  return `<h3>Soru listesi <small>${l.length} soru · ${secAd}</small></h3><table class="nd-tablo nd-soru-tablo"><thead><tr><th class="sag">Soru</th>${dersSutun ? '<th>Ders</th>' : ''}<th>Durum</th>${o.konu ? '<th>Konu</th>' : ''}${o.kazanim ? '<th>Kazanım</th>' : ''}<th class="sag">Doğru yapan</th>${puanVar ? '<th class="sag">Sorunun puanı</th><th class="sag">Kaybedilen puan</th>' : ''}</tr></thead><tbody>
    ${l.map(q => {
      const hk = x.herkes.get(q.q.no), hn = hk ? hk.d + hk.y + hk.b : 0, kz = kazanimBul(q.q.kazanimId);
      const durum = x.tek ? (q.y ? '<span class="nd-y">Yanlış</span>' : q.b ? '<span class="nd-b">Boş</span>' : '<span class="nd-d">Doğru</span>')
        : [o.d && q.d ? `<span class="nd-d">${q.d} doğru</span>` : '', o.y && q.y ? `<span class="nd-y">${q.y} yanlış</span>` : '', o.b && q.b ? `<span class="nd-b">${q.b} boş</span>` : ''].filter(Boolean).join(' · ');
      return `<tr><td class="sag"><b>${esc(q.q.no)}</b></td>${dersSutun ? `<td>${esc(q.ders)}</td>` : ''}<td>${durum}</td>${o.konu ? `<td>${esc(ndSoruKonu(x.s, q.q))}</td>` : ''}${o.kazanim ? `<td class="nd-kz">${kz ? esc(kazanimEtiket(kz)) : '<span class="muted">—</span>'}</td>` : ''}<td class="sag">${hn ? '%' + fmt(hk.d / hn * 100, 0) : '—'}</td>${puanVar ? (k => `<td class="sag">${k ? fmt(k, 2) : '—'}</td><td class="sag">${k && (q.y || q.b) ? fmt(q.y ? k * 1.25 : k, 2) : '—'}</td>`)(yksSoruDegeri(x.s, x.o, q.q.no)) : ''}</tr>`;
    }).join('')}</tbody></table>`;
}
/** Netin yanında puan; ölçü zaten puansa puanın yanında net. Ders seçiliyken puan yine bütün sınavındır. */
function puanKpi(x, kpi) {
  const p = yksKpi(x.s, x.o);
  if (!p) return '';
  if (AN.olcu === 'puan' && !AN.ders) return kpi('Toplam net', fmt(sinavPuan(x.s, x.o)?.net, 1), p.alt);
  return kpi(p.ad, p.deger, p.alt + (AN.ders ? ' · bütün sınavdan' : ''));
}
function dgDetayHtml(rapor = false, o = ndSecim()) {
  const x = dgDetay();
  if (!x) return `<div class="nd-bas"><h2>Nokta ayrıntısı</h2></div><p class="nd-ipucu">Dağılım grafiğinde bir noktaya tıklayın. Burada o öğrencinin (ya da sınıfın, sınavın) o sınavda <b>hangi konu ve kazanımlardan soru yapamadığı</b> ve bir önceki sınava göre neyin düştüğü yazar. Üstten ders seçerseniz yalnız o dersin soruları gösterilir.</p>`;
  const dersAdi = AN.ders ? dersSecimAdi(AN.ders) : 'Bütün dersler';
  const deg = Number.isFinite(x.ov) ? x.v - x.ov : NaN;
  const kpi = (ad, deger, alt = '') => `<div class="nd-kpi"><span>${ad}</span><b>${deger}</b>${alt ? `<small>${alt}</small>` : ''}</div>`;
  let h = `<div class="nd-bas"><h2>${esc(x.ad)}</h2></div>
    <p class="nd-alt">${esc(x.s.ad)} · ${tarihTr(x.s.tarih)} · ${esc(dersAdi)}${x.tek ? '' : ` · ${x.n} öğrenci`}</p>
    <div class="nd-kpiler">${kpi(`Bu sınavda ${olcuAd()}`, olcuFmt(x.v))}
      ${x.o ? puanKpi(x, kpi) : ''}
      ${kpi('Önceki sınava göre', Number.isFinite(deg) ? degisimHtml(deg) : '—', x.oSinav ? `${esc(x.oSinav.ad)}: ${olcuFmt(x.ov)}` : 'Önceki sınav yok')}
      ${kpi('Bu sınavın ortalaması', olcuFmt(x.ort), esc(kapsamAd()))}</div>
    <p class="nd-dyb"><span class="nd-d">${x.top.d} doğru</span> · <span class="nd-y">${x.top.y} yanlış</span> · <span class="nd-b">${x.top.b} boş</span></p>${x.o && PUAN_TURLERI.includes(sinavTuru(x.s)) ? yksKutuHtml(x.s, x.o, rapor && o.dersTablo) : ''}`;
  if (!rapor) return h + dgKisaHtml(x);
  if (o.dersTablo && x.dersler.length > 1) h += `<h3>Derslere göre</h3><table class="nd-tablo"><thead><tr><th>Ders</th><th class="sag">Bu sınav</th><th class="sag">Önceki</th><th class="sag">Değişim</th></tr></thead><tbody>
    ${x.dersler.map(d => `<tr class="${d.deg < 0 ? 'nd-dusen' : ''}"><td>${esc(d.ders)}</td><td class="sag"><b>${olcuFmt(d.v)}</b></td><td class="sag">${Number.isFinite(d.ov) ? olcuFmt(d.ov) : '—'}</td><td class="sag">${Number.isFinite(d.deg) ? degisimHtml(d.deg) : '—'}</td></tr>`).join('')}</tbody></table>`;
  if (o.soruListe) h += dgSoruListeHtml(x, o);
  if (!o.konuListe) return h;
  // yapılamayan konular: yanlış + boş sayısına göre
  const kl = [...x.konular.values()].filter(k => k.y + k.b).sort((a, b) => a.oran - b.oran || (b.y + b.b) - (a.y + a.b));
  h += `<h3>${x.tek ? 'Yapamadığı konu ve kazanımlar' : 'En çok yapılamayan konu ve kazanımlar'}</h3>`;
  if (!kl.length) h += '<p class="muted small">Bu sınavda yapılamayan soru yok.</p>';
  else h += `<ul class="nd-konular">${kl.map(k => {
    const onc = x.oKonular.get(k.ders + '|' + k.konu);
    const kiyas = onc ? `Önceki sınavda %${fmt(onc.oran, 0)} doğru, bu sınavda %${fmt(k.oran, 0)}${k.oran < onc.oran ? ' → <b class="degisim down">düştü</b>' : k.oran > onc.oran ? ' → <b class="degisim up">yükseldi</b>' : ''}` : `Bu sınavda %${fmt(k.oran, 0)} doğru`;
    const sl = k.sorular.filter(q => q.y + q.b).sort((a, b) => a.q.no - b.q.no);
    return `<li><div class="nd-konu"><b>${esc(k.konu)}</b>${AN.ders && !AN.ders.startsWith('@') ? '' : ` <span class="muted small">${esc(k.ders)}</span>`}<span class="nd-say">${k.y ? `${k.y} yanlış` : ''}${k.y && k.b ? ' · ' : ''}${k.b ? `${k.b} boş` : ''}</span></div>
      <p class="nd-kiyas">${kiyas}${yksKayipYazi(x, k)}</p>
      <ul class="nd-sorular">${sl.map(q => {
        const kz = kazanimBul(q.q.kazanimId), hk = x.herkes.get(q.q.no), hn = hk ? hk.d + hk.y + hk.b : 0;
        const durum = x.tek ? (q.y ? '<span class="nd-y">Yanlış</span>' : '<span class="nd-b">Boş</span>') : [q.y ? `<span class="nd-y">${q.y} yanlış</span>` : '', q.b ? `<span class="nd-b">${q.b} boş</span>` : ''].filter(Boolean).join(', ');
        return `<li><span class="nd-no">Soru ${q.q.no}</span> ${durum}${hn ? ` · Bu soruyu doğru yapan öğrenci: %${fmt(hk.d / hn * 100, 0)}` : ''}${o.kazanim && kz ? `<span class="nd-kazanim">Kazanım: ${esc(kazanimEtiket(kz))}</span>` : ''}</li>`;
      }).join('')}</ul></li>`;
  }).join('')}</ul>`;
  return h;
}
/** Tek öğrencide: bu konudaki yanlış ve boşların götürdüğü puan. */
function yksKayipYazi(x, k) {
  const v = x.o ? k.sorular.reduce((t, q) => t + (q.y ? 1 + 1 / puanYanlis(x.s) : q.b ? 1 : 0) * yksSoruDegeri(x.s, x.o, q.q.no), 0) : 0;
  return v ? ` · ${fmt(v, 1)} puan kayıp` : '';
}
/** Kutudaki kısa görünüm: en çok düşen dersler ve yapılamayan ilk konular (soru soru ayrıntı ok düğmesiyle açılan sayfada). */
function dgKisaHtml(x) {
  const KISA = 4;
  const dl = x.dersler.filter(d => d.deg < 0).slice(0, 3);
  const kl = [...x.konular.values()].filter(k => k.y + k.b).sort((a, b) => a.oran - b.oran || (b.y + b.b) - (a.y + a.b));
  let h = '';
  if (dl.length) h += `<p class="nd-dusen-ders">Düşen dersler: ${dl.map(d => `<b>${esc(d.ders)}</b> ${degisimHtml(d.deg)}`).join(', ')}</p>`;
  h += `<h3>${x.tek ? 'Yapamadığı konular' : 'En çok yapılamayan konular'}${kl.length ? ` <small>${kl.length}</small>` : ''}</h3>`;
  if (!kl.length) h += '<p class="muted small">Bu sınavda yapılamayan soru yok.</p>';
  else h += `<ul class="nd-kisa">${kl.slice(0, KISA).map(k => {
    const o = x.oKonular.get(k.ders + '|' + k.konu);
    return `<li><span class="nd-kisa-ad">${esc(k.konu)}${AN.ders && !AN.ders.startsWith('@') ? '' : ` <span class="muted small">${esc(k.ders)}</span>`}</span>
      <span class="nd-say">${[k.y ? `${k.y} yanlış` : '', k.b ? `${k.b} boş` : ''].filter(Boolean).join(' · ')}${yksKayipYazi(x, k)}${o && k.oran < o.oran ? ' <b class="degisim down">▼</b>' : ''}</span></li>`;
  }).join('')}</ul>`;
  h += `<button type="button" class="etut-ok nd-ok" data-an-yazdir="nokta" title="Soru soru ayrıntı ve kazanımlar; buradan yazdırılır">▼ ${kl.length > KISA ? `${kl.length - KISA} konu daha · ` : ''}Ayrıntılı göster ve yazdır</button>`;
  return h;
}
function dgDetayYenile() { const k = $('#anNoktaDetay'); if (k) k.innerHTML = dgDetayHtml(); }
function dgDetayYazdir() {
  const x0 = dgDetay();
  if (!x0) return;
  const o = ndSecim();
  const altYazi = `${esc(kapsamAd())} · ${esc(AN.tur || 'Bütün sınav türleri')} · ${esc(AN.ders ? dersSecimAdi(AN.ders) : 'Bütün dersler')} · Ölçü: ${olcuAd()}`;
  const govde = () => `<article class="rapor-sayfa">${raporBas('Öğrenci Gelişim Analizi · İstatistik raporu', 'Sınav ayrıntısı: sorular, konular ve kazanımlar', altYazi)}<div class="nokta-detay rapor-nd">${dgDetayHtml(true, o)}</div></article>`;
  const tik = (k, yazi) => `<label class="tur-tik"><input type="checkbox" data-nd="${k}"${o[k] ? ' checked' : ''}> ${yazi}</label>`;
  const secim = `<div class="nd-secim" id="ndSecim">
    <div class="nd-secim-satir"><b>Raporda olsun:</b>${tik('dersTablo', 'Derslere göre tablo')}${tik('soruListe', 'Soru listesi')}${tik('konuListe', 'Yapamadığı konular')}</div>
    <div class="nd-secim-satir"><b>Soru listesinde:</b>${tik('d', 'Doğru yapılan')}${tik('y', 'Yanlış yapılan')}${tik('b', 'Boş bırakılan')}<span class="tik-ayrac" aria-hidden="true"></span>${tik('konu', 'Konusu')}${tik('kazanim', 'Kazanımı')}
      <label class="nd-sira">Sırala <select data-nd="sira">${[['no', 'Soru numarasına göre'], ['durum', 'Önce yanlış, sonra boş, sonra doğru'], ['konu', 'Konuya göre']].map(([k, a]) => opt(k, a, o.sira === k)).join('')}</select></label></div></div>`;
  const baslik = `Nokta ayrıntısı · ${x0.ad}`;
  dialogAc(baslik, `<p class="muted small">Tiklere göre rapor hemen değişir; seçimleriniz bir dahaki sefere de hatırlanır.${ARTIFACT ? ' Önizleme sürümünde yazdırma kapalıdır.' : ' Yazdırma penceresinde “PDF olarak kaydet”i seçebilirsiniz.'}</p>${secim}${sbAnahtarHtml()}<div class="rapor-onizle-alan"><div class="rapor rapor-onizle ${raporSb() ? 'sb' : ''}" id="ndOnizle">${govde()}</div></div>`, [
    ...(ARTIFACT ? [] : [{ ad: 'PDF olarak kaydet / Yazdır', primary: true, tikla: () => { const tam = `${raporYon('dikey')}<div class="rapor">${govde()}</div>`; setTimeout(() => yazdir(tam, `Nokta ayrintisi - ${x0.ad} - ${tarihTr(bugun())}`), 0); } }]),
    { ad: 'Kapat' },
  ]);
  const dlg = $('#dlg');
  dlg.classList.add('genis');
  dlg.addEventListener('close', () => dlg.classList.remove('genis'), { once: true });
  $('#ndSecim').addEventListener('change', e => {
    const k = e.target.dataset.nd; if (!k) return;
    o[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    S.ayarlar.ndSecim = { ...o }; kaydet();
    $('#ndOnizle').innerHTML = govde();
  });
  sbDesenEkle();
  sbAnahtarBagla($('#dlgIcerik'));
}
function dersDegisimleri() {
  return anDersler().map(ders => {
    const d = anDonemler(anVeri(ders));
    if (!d.length) return null;
    return { ders, d, son: d[d.length - 1].ort, degisim: d.length > 1 ? d[d.length - 1].ort - d[0].ort : NaN };
  }).filter(Boolean);
}
function dersTablo() {
  const l = dersDegisimleri();
  if (!l.length) return '<p class="muted">Ders bilgisi olan soru yok.</p>';
  const n = Math.max(...l.map(x => x.d.length));
  return `<div class="tablewrap"><table class="ders-tablo izleme"><thead><tr><th>Ders</th><th class="sag">Son ${olcuAd()}</th><th class="sag">Değişim</th><th>Gidiş</th></tr></thead><tbody>
    ${l.map(x => `<tr data-an-ders="${esc(x.ders)}" tabindex="0"><td><b>${esc(x.ders)}</b></td><td class="sag">${olcuFmt(x.son)}</td><td class="sag">${degisimHtml(x.degisim)}</td>
      <td>${spark(x.d.map((d, i) => [i + (n - x.d.length), d.ort]), n)}</td></tr>`).join('')}</tbody></table></div>`;
}
/** İzleme/gidiş sparkline'ının üstünde, sütunla aynı hizada her dönemin (sınavın) tarihini mavi yazan şerit. */
function izlemeTablo(ogrenciler, donemler) {
  const n = Array.isArray(donemler) ? donemler.length : donemler;
  const sirala = {
    degisim: (a, b) => (Number.isFinite(b.degisim) ? b.degisim : -1e9) - (Number.isFinite(a.degisim) ? a.degisim : -1e9),
    son: (a, b) => b.son - a.son,
    ad: (a, b) => cmpTr(adSoyad(a.o), adSoyad(b.o)),
  }[AN.sira] || ((a, b) => b.son - a.son);
  const l = ogrenciler.slice().sort(sirala);
  const tekSinif = AN.kapsam.startsWith('sinif:');
  // Mini grafik seçili türe göre çizilir (yazısız, turuncu). Dönem ortalaması DEĞİL, öğrencinin TÜM sınavları tarih sırasıyla — gerçek iniş çıkış.
  const tur = AN.grafik;
  const sinavSeri = new Map();   // ogrId -> [değer, ...] (sınav tarih sırasıyla, cari ölçü)
  anVeri().forEach(k => { let arr = sinavSeri.get(k.o.id); if (!arr) sinavSeri.set(k.o.id, arr = []); arr.push(k.v); });
  let oranSeri = null;           // pasta: öğrencinin her sınavının başarı % serisi
  if (tur === 'pasta') {
    const eskiOlcu = AN.olcu; AN.olcu = 'oran';
    try { oranSeri = new Map(); anVeri().forEach(k => { let arr = oranSeri.get(k.o.id); if (!arr) oranSeri.set(k.o.id, arr = []); arr.push(k.v); }); }
    finally { AN.olcu = eskiOlcu; }
  }
  const baslik = { pasta: 'Dağılım', sutun: 'Sütun', dagilim: 'Dağılım', mum: 'Gidiş' }[tur] || 'Gidiş';
  const th = (k, ad, cls = '') => `<th class="${cls}"><button type="button" class="sira-btn" data-an-sira="${k}">${ad}${AN.sira === k ? ' ↓' : ''}</button></th>`;
  return `<div class="tablewrap" style="max-height:520px;overflow:auto"><table class="izleme"><thead><tr>${th('ad', 'Öğrenci')}${tekSinif ? '' : '<th>Sınıf</th>'}${th('son', 'Son', 'sag')}${th('degisim', 'Değişim', 'sag')}<th>${baslik}</th><th></th></tr></thead><tbody>
    ${l.map(x => `<tr data-an-ogr="${x.o.id}" tabindex="0" class="${AN.ogr === x.o.id ? 'secili' : ''}"><td><b>${esc(adSoyad(x.o))}</b>${x.o.no ? ` <span class="muted small">${esc(x.o.no)}</span>` : ''}</td>
      ${tekSinif ? '' : `<td class="small muted">${esc(sinifKisa(sinifBul(x.o.sinifId) || {}))}</td>`}<td class="sag"><b>${olcuFmt(x.son)}</b></td>
      <td class="sag">${degisimHtml(x.degisim)}</td><td>${(() => { const ms = (sinavSeri.get(x.o.id) || []).map((v, i) => [i, v]); return miniGrafik({ ...x, seri: ms }, ms.length, tur, oranSeri); })()}</td>
      <td class="sag"><button type="button" class="btn small" data-an-rehber="${x.o.id}" title="Rehberlik bölümünde öğrenci analizini aç">Analiz →</button></td></tr>`).join('')}</tbody></table></div>`;
}

/** Ana grafik: mum (borsa) ya da çizgi; altında katılım çubukları. */
/** Üst köşeleri 4px yuvarlak sütun (eksi değerde alt köşeler). */
// --- Dağılım (nokta) grafiği: yatayda zaman (sınav tarihi), dikeyde başarı; noktalar öğrenci, sınıf ya da sınav; üstünden ortalama ve eğilim çizgisi ---
const NOKTA_RENK = ['--g-1', '--g-2', '--g-3', '--g-4', '--g-5', '--g-6', '--g-7', '--g-8'];
/** En çok noktası olan 8 grup kendi rengini alır (renk sıra numarasıyla değil grup adıyla sabit); gerisi gri "Diğer". */
function noktaRenkleri(noktalar) {
  const say = new Map();
  noktalar.forEach(n => say.set(n.grup, (say.get(n.grup) || 0) + 1));
  let gruplar = [...say.keys()].sort(cmpTr);
  const fazla = gruplar.length > NOKTA_RENK.length ? new Set([...say].sort((x, y) => y[1] - x[1]).slice(NOKTA_RENK.length - 1).map(x => x[0])) : new Set();
  const renk = new Map(); let i = 0;
  gruplar.forEach(g => { if (!fazla.has(g)) renk.set(g, `var(${NOKTA_RENK[i++]})`); });
  fazla.forEach(g => renk.set(g, 'var(--g-axis)'));
  return { renk, lejant: [...gruplar.filter(g => !fazla.has(g)).map(g => [g, renk.get(g)]), ...(fazla.size ? [[`Diğer (${fazla.size})`, 'var(--g-axis)']] : [])] };
}
const OGR_HO = (pts, anim = false) => pts.length > 1 ? `<path d="${yol(pts)}" class="${anim ? 'g-belir' : ''}" fill="none" stroke="var(--g-2)" stroke-width="2" stroke-dasharray="6 4" stroke-linejoin="round" opacity=".9"/>` : '';
const zamanMs = s => { const t = Date.parse(s.tarih || ''); return Number.isFinite(t) ? t : 0; };
const sinifEtiket = c => (c ? `${kurumTipAdi(kurumTipi(c.kurum))} ${sinifKisa(c)}` : 'Sınıfı yok');
/** Doğrusal eğilim (en küçük kareler): [{x, y}] → {a, b} (y = a + b·x) */
function egilim(l) {
  const n = l.length; if (n < 2) return null;
  const mx = l.reduce((t, p) => t + p.x, 0) / n, my = l.reduce((t, p) => t + p.y, 0) / n;
  let pay = 0, payda = 0; l.forEach(p => { pay += (p.x - mx) * (p.y - my); payda += (p.x - mx) ** 2; });
  if (!payda) return null;
  const b = pay / payda; return { a: my - b * mx, b };
}
function anDagilimCiz(kap) {
  const kayit = anVeri();
  const mod = ['ogrenci', 'sinif', 'sinav'].includes(AN.nokta) ? AN.nokta : 'ogrenci';
  if (!kayit.length) { kap.innerHTML = '<p class="muted">Bu seçimde gösterilecek sonuç yok.</p>'; $('#anLejant').innerHTML = ''; return; }
  // sınav sınav ortalama
  const sinavlar = new Map();
  kayit.forEach(k => { let x = sinavlar.get(k.s.id); if (!x) sinavlar.set(k.s.id, x = { s: k.s, l: [] }); x.l.push(k.v); });
  const sinavOrt = [...sinavlar.values()].map(x => ({ s: x.s, t: zamanMs(x.s), v: ortalama(x.l), n: x.l.length })).sort((x, y) => x.t - y.t || cmpTr(x.s.ad, y.s.ad));
  let noktalar;
  if (mod === 'ogrenci') noktalar = kayit.map(k => ({ t: zamanMs(k.s), v: k.v, grup: sinifEtiket(sinifBul(k.o.sinifId)), oid: k.o.id, sid: k.s.id, kay: k.o.id, baslik: `${adSoyad(k.o)} (${sinifEtiket(sinifBul(k.o.sinifId))})\n${k.s.ad} · ${tarihTr(k.s.tarih)}` }));
  else if (mod === 'sinif') {
    const m = new Map();
    kayit.forEach(k => { const key = k.s.id + '|' + k.o.sinifId; let x = m.get(key); if (!x) m.set(key, x = { s: k.s, c: sinifBul(k.o.sinifId), l: [] }); x.l.push(k.v); });
    noktalar = [...m.values()].map(x => ({ t: zamanMs(x.s), v: ortalama(x.l), sid: x.s.id, cid: x.c?.id, grup: sinifEtiket(x.c), kay: x.c?.id || '-', baslik: `${sinifEtiket(x.c)} · ${x.l.length} öğrenci\n${x.s.ad} · ${tarihTr(x.s.tarih)}` }));
  } else noktalar = sinavOrt.map(x => ({ t: x.t, v: x.v, sid: x.s.id, grup: sinavYayini(x.s) || sinavTuru(x.s), kay: x.s.id, baslik: `${sinavKisaAd(x.s)} · ${x.n} öğrenci\n${x.s.ad} · ${tarihTr(x.s.tarih)}` }));
  const { renk, lejant } = noktaRenkleri(noktalar);
  // ölçek
  const genis = kap.clientWidth || 900, W = Math.max(320, genis), H = 360, m = { l: 46, r: 16, t: 14, b: 58 };
  const pw = W - m.l - m.r, ph = H - m.t - m.b;
  let t0 = Math.min(...noktalar.map(n => n.t)), t1 = Math.max(...noktalar.map(n => n.t));
  const pay = Math.max((t1 - t0) * .04, 3 * 864e5); t0 -= pay; t1 += pay;
  const soru = new Map(); if (AN.olcu !== 'oran') kayit.forEach(k => soru.set(k.s.id, Math.max(soru.get(k.s.id) || 1, k.soru)));   // her sınavın soru sayısı
  const enCokSoru = Math.max(0, ...soru.values()), enAz = Math.min(...noktalar.map(n => n.v));
  const ol = AN.olcu === 'puan' ? puanOlcegi(enAz, enCokSoru) : enCokSoru ? soruOlcegi(enAz, enCokSoru) : yuzdeOlcegi(enAz, Math.max(...noktalar.map(n => n.v)));
  const x = t => m.l + (t - t0) / (t1 - t0) * pw, y = v => m.t + ph - (v - ol.a) / (ol.b - ol.a) * ph;
  const kay = n => mod === 'sinav' ? 0 : (kaydirma(n.kay) - .5) * Math.min(14, pw / Math.max(8, sinavOrt.length * 3));
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(kapsamAd())} ${olcuAd()} dağılım grafiği">`;
  s += ol.ticks.map(v => `<line class="g-grid" x1="${m.l}" x2="${m.l + pw}" y1="${y(v)}" y2="${y(v)}"/><text class="g-tick" x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${AN.olcu === 'oran' ? fmt(v, 0) : fmt(v, Math.abs(v) < 10 && v % 1 ? 1 : 0)}</text>`).join('');
  s += `<line class="g-axis" x1="${m.l}" x2="${m.l + pw}" y1="${m.t + ph}" y2="${m.t + ph}"/>`;
  // zaman ekseni (alt şerit): ay etiketleri (beyaz) ile sınav tarihleri (mavi) aynı hizada dikey
  const by = m.t + ph;
  const ayBas = new Date(t0); ayBas.setDate(1); ayBas.setHours(0, 0, 0, 0); if (ayBas.getTime() < t0) ayBas.setMonth(ayBas.getMonth() + 1);
  const aylar = []; for (const d = new Date(ayBas); d.getTime() <= t1; d.setMonth(d.getMonth() + 1)) aylar.push(new Date(d));
  const herAy = Math.max(1, Math.ceil(aylar.length * 48 / pw));
  s += aylar.map((d, i) => i % herAy ? '' : `<line class="g-grid" x1="${x(d.getTime())}" x2="${x(d.getTime())}" y1="${m.t}" y2="${by}" stroke-opacity=".4"/><text class="dg-zaman" x="${x(d.getTime())}" y="${by + 7}" transform="rotate(-90 ${x(d.getTime())} ${by + 7})" text-anchor="end">${AYLAR[d.getMonth()]}${d.getMonth() === 0 || i === 0 ? ' ' + String(d.getFullYear()).slice(2) : ''}</text>`).join('');
  // sınav tarihleri: aynı şeritte, aynı hizada, mavi (belirgin)
  const tarihler = sinavOrt.filter(o => o.t);
  s += tarihler.map(o => {
    const d = new Date(o.t), bx = x(o.t);
    return `<line x1="${bx}" x2="${bx}" y1="${by}" y2="${by + 4}" stroke="#2f6bff" stroke-width="1"/>`
      + `<text class="dg-tarih" x="${bx}" y="${by + 7}" transform="rotate(-90 ${bx} ${by + 7})" text-anchor="end">${d.getDate()} ${AYLAR[d.getMonth()]}</text>`;
  }).join('');
  s += `<text class="g-tick" x="${m.l + pw / 2}" y="${H - 3}" text-anchor="middle">Zaman${tarihler.length ? ' (mavi: sınav tarihleri)' : ''}</text>`;
  // noktalar (seçili öğrenci en üstte)
  const r = mod === 'ogrenci' ? 5 : mod === 'sinif' ? 6.5 : 7.5;
  const secili = mod === 'ogrenci' && AN.ogr;
  s += noktalar.filter(n => !secili || n.oid !== AN.ogr).map(n => GRAFIK.nokta({ data: `${n.sid}|${n.oid || ''}|${n.cid || ''}`, cx: (x(n.t) + kay(n)).toFixed(1), cy: y(n.v).toFixed(1), r, renk: renk.get(n.grup), opacity: secili ? .35 : .72, baslik: `${esc(n.baslik)}\n${olcuAd()}: ${olcuFmt(n.v)}` })).join('');
  // ortalama çizgisi (sınav sınav) ve eğilim
  const oPts = sinavOrt.map(o => [x(o.t), y(o.v)]);
  if (oPts.length > 1) s += `<path d="${yol(oPts)}" fill="none" stroke="var(--g-ink)" stroke-width="2" stroke-linejoin="round"/>`;
  s += sinavOrt.map(o => `<circle class="dg-nokta" data-dg="${o.s.id}||" cx="${x(o.t)}" cy="${y(o.v)}" r="3.5" fill="var(--g-ink)"><title>${esc(o.s.ad)} · ${tarihTr(o.s.tarih)}\nOrtalama: ${olcuFmt(o.v)} (${o.n} öğrenci)</title></circle>`).join('');
  const e = egilim(noktalar.map(n => ({ x: n.t, y: n.v })));
  if (e) s += GRAFIK.egilimCizgi({ x1: x(t0), y1: y(e.a + e.b * t0), x2: x(t1), y2: y(e.a + e.b * t1) });
  if (secili) {
    const l = noktalar.filter(n => n.oid === AN.ogr).sort((p, q) => p.t - q.t), pts = l.map(n => [x(n.t), y(n.v)]);
    if (pts.length > 1) s += `<path d="${yol(pts)}" fill="none" stroke="var(--g-2)" stroke-width="2.5"/>`;
    const eo = egilim(l.map(n => ({ x: n.t, y: n.v })));
    if (eo) s += OGR_HO([[x(l[0].t), y(eo.a + eo.b * l[0].t)], [x(l[l.length - 1].t), y(eo.a + eo.b * l[l.length - 1].t)]]);
    s += l.map(n => `<circle class="dg-nokta" data-dg="${n.sid}|${n.oid || ''}|${n.cid || ''}" cx="${x(n.t)}" cy="${y(n.v)}" r="6.5" fill="var(--g-2)" stroke="var(--g-surface)" stroke-width="2"><title>${esc(n.baslik)}\n${olcuAd()}: ${olcuFmt(n.v)}${puanSatiri(n.sid, n.oid)}</title></circle>`).join('');
  }
  s += '</svg>';
  kap.innerHTML = s;
  // Grafikteki noktalar isteyen modüle verilir (Milenyum: tutarlılık küresi). Hesap yalnız istenirse yapılır.
  if (kap.id === 'anAnaGrafik') document.dispatchEvent(new CustomEvent('kt-dagilim', { detail: () => {
    const ort = new Map(sinavOrt.map(o => [o.s.id, o.v]));
    const donem = new Map(sinavOrt.map(o => [o.s.id, donemAnahtar(o.s)]));
    return { W, H, secili: secili || '', adBul: kim => mod === 'ogrenci' ? adSoyad(ogrenciBul(kim) || {}) : mod === 'sinif' ? sinifEtiket(sinifBul(kim)) : 'Sınav ortalaması',
      noktalar: noktalar.map(n => ({ kim: n.oid || n.cid || '*', donem: donem.get(n.sid), t: n.t, px: x(n.t) + kay(n), py: y(n.v), dg: `${n.sid}|${n.oid || ''}|${n.cid || ''}`, sid: n.sid, v: n.v, tam: soru.get(n.sid) || 100, ort: ort.get(n.sid), renk: secili && n.oid === AN.ogr ? 'var(--g-2)' : renk.get(n.grup), soluk: !!secili && n.oid !== AN.ogr })) };
  } }));
  const ogr = secili ? ogrenciBul(AN.ogr) : null;
  const ad = { ogrenci: 'Bir öğrencinin bir sınavı', sinif: 'Bir sınıfın bir sınav ortalaması', sinav: 'Bir sınavın ortalaması' }[mod];
  $('#anLejant').innerHTML = [
    `<span class="muted small">${ad} · renkler: ${mod === 'sinav' ? 'yayın' : 'sınıf'}${AN.olcu === 'puan' ? (AN.ders ? ` · dikey: dersin kazandırdığı puan, en üst çizgi tam puanı (${enCokSoru})` : ' · dikey: tahmini puan (100–500)') : enCokSoru ? ` · dikey: net, en üst çizgi soru sayısı (${enCokSoru})` : ''}</span>`,
    ...lejant.map(([g, rk]) => `<span><i class="nokta" style="background:${rk}"></i>${esc(g)}</span>`),
    '<span><i style="background:var(--g-ink)"></i>Sınav ortalaması</span>',
    e ? '<span><i style="background:repeating-linear-gradient(90deg,var(--g-ink2) 0 6px,transparent 6px 10px)"></i>Eğilim (genel yön)</span>' : '',
    ogr ? `<span><i style="background:var(--g-2)"></i>${esc(adSoyad(ogr))}</span>` : '',
    ogr ? `<span><i style="background:repeating-linear-gradient(90deg,var(--g-2) 0 6px,transparent 6px 10px)"></i>${esc(ogr.ad)} · ortalama çizgisi (genel yön)</span>` : '',
  ].join('');
}
/** Bir kimlikten 0–1 arası sabit sayı (dağılım noktalarını yana kaydırmak için; her çizimde aynı yer). */
function kaydirma(id) { let h = 2166136261; for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; }
function sutunYolu(x, y, w, h, yukari = true) {
  const r = Math.min(4, w / 2, h);
  if (yukari) return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
  return `M${x},${y}V${y + h - r}Q${x},${y + h} ${x + r},${y + h}H${x + w - r}Q${x + w},${y + h} ${x + w},${y + h - r}V${y}Z`;
}
/* =====================================================================
   GRAFİK MODÜLÜ — arka planda çalışan dinamik grafik motoru
   Bütün modüllerin (Gelişim Analizi, Personel, Sınıf Analizi, …) grafiklerini
   tek elden yönetir. Bir modül grafiğini kaydeder (bir kap + onu çizen işlev);
   motor grafiği çizer ve ayarlanabilir aralıkta (öntanımlı: dakikada bir),
   yalnızca veri değiştiyse, kendiliğinden yeniden çizer. Böylece grafik
   mantığı her modülde ayrı ayrı yönetilmez; aralık Ayarlar'dan değiştirilir.
   Düşük düzey çizim parçaları (ızgara, mum, sütun, dağılım, çizgi, eğilim) de
   bu motorun altında toplanır; her modül kendi verisini hazırlar, çizdirir. */
const GRAFIK = {
  _canli: new Map(),   // id -> { kap, ciz, modul }
  _zaman: null,
  _sonSurum: -1,

  /** Yenileme aralığı (saniye); 0 = kapalı. Ayarlar'dan gelir. */
  araligi() { const s = S && S.ayarlar ? S.ayarlar.grafikYenileSn : 60; return Number.isFinite(s) ? s : 60; },

  /** Bir modülün grafiğini canlı kaydet. ciz(kap) grafiği (verisiyle) yeniden çizer.
   *  modul verilirse grafik yalnız o modül etkinken yenilenir. Aynı id yeniden kaydı tazeler. */
  kaydol(id, kap, ciz, modul) {
    if (!kap || typeof ciz !== 'function') return;
    this._canli.set(id, { kap, ciz, modul: modul || null });
  },
  birak(id) { this._canli.delete(id); },

  /** Aktif modülün canlı grafiklerini yeniden çiz; kabı kopmuş kayıtlar atılır. */
  yenile() {
    this._sonSurum = veriSurum;
    this._canli.forEach((c, id) => {
      if (!c.kap || !c.kap.isConnected) { this._canli.delete(id); return; }
      if (c.modul && c.modul !== aktifModul) return;
      try { c.ciz(c.kap); } catch (e) { console.warn('GRAFIK yenilenemedi:', id, e); }
    });
  },

  /** Modül kendi çizimini yaptıysa "güncel veriyi çizdim" diye işaretle (zamanlayıcı boşuna yenilemesin). */
  goruldu() { this._sonSurum = veriSurum; },

  /** Arka plan zamanlayıcısını (yeniden) kur. Aralık değişince de çağrılır. */
  zamanla() {
    clearInterval(this._zaman); this._zaman = null;
    const sn = this.araligi();
    if (sn > 0) this._zaman = setInterval(() => {
      if (document.hidden) return;                // sekme arkadaysa bekle
      if (veriSurum === this._sonSurum) return;    // veri değişmediyse dokunma (grafik titremesin)
      this.yenile();
    }, sn * 1000);
  },

  /** Uygulama açılışında bir kez. */
  baslat() {
    this._sonSurum = veriSurum;
    this.zamanla();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && veriSurum !== this._sonSurum) this.yenile();
    });
  },

  // --- Ortak düşük düzey yardımcılar: grafik mantığı tek yerde toplansın diye motorun altına da bağlı ---
  olcek, yol, cizgiUzunluk, sutunYolu, noktaRenkleri, kaydirma, egilim, pastaHtml,

  // --- Ortak çizim parçaları (bütün modüller aynı işaretleri buradan üretir) ---

  /** Dağılım noktası (saçılım). cx/cy önceden hesaplanmış piksel (metin), baslik hazır içerik,
   *  opacity verildiği gibi yazılır, data verilirse data-dg eklenir. */
  nokta(o) {
    return `<circle class="dg-nokta"${o.data != null ? ` data-dg="${o.data}"` : ''} cx="${o.cx}" cy="${o.cy}" r="${o.r}" fill="${o.renk}" fill-opacity="${o.opacity}" stroke="var(--g-surface)" stroke-width="1"><title>${o.baslik}</title></circle>`;
  },

  /** Eğilim (genel yön) çizgisi: kesikli gri. opacity isteğe bağlı. */
  egilimCizgi(o) {
    return `<line x1="${o.x1}" y1="${o.y1}" x2="${o.x2}" y2="${o.y2}" stroke="var(--g-ink2)" stroke-width="1.5" stroke-dasharray="6 4"${o.opacity ? ` opacity="${o.opacity}"` : ''}/>`;
  },

  /** Bir mum (fitil + gövde). yYuksek/yDusuk fitil uçları, yUst/yAlt gövde uçları (piksel).
   *  gAttr: <g> etiketine eklenecek öznitelikler; baslik: title içeriği (boşsa yok);
   *  ayrac: fitil ile gövde arasına konacak metin. */
  mum(o) {
    return `<g${o.gAttr || ''}>${o.baslik ? `<title>${o.baslik}</title>` : ''}<line x1="${o.cx}" x2="${o.cx}" y1="${o.yYuksek}" y2="${o.yDusuk}" stroke="${o.renk}" stroke-width="1.5"/>${o.ayrac || ''}<rect x="${o.cx - o.bw / 2}" y="${o.yUst}" width="${o.bw}" height="${Math.max(2, o.yAlt - o.yUst)}" rx="2" fill="${o.renk}" class="${String(o.renk).includes('down') ? 'mum-dus' : 'mum-yuk'}" stroke="${o.renk}"/></g>`;
  },
};
function anaGrafikCiz(kapIc) {
  const kap = kapIc || $('#anAnaGrafik');
  if (!kap || !anSon) return;
  if (AN.grafik === 'pasta') { pastaCiz(kap); return; }
  if (AN.grafik === 'dagilim') { anDagilimCiz(kap); return; }
  const { donemler, ogrenciler } = anSon;
  const genis = kap.clientWidth || 900;
  const ozetYer = 0;
  const W = Math.max(320, genis);
  // Sınav sınav gösterimde her noktanın üstüne sınavın adı dikey yazılır; adlar için üstte yer açılır.
  const adYaz = AN.grup === 'sinav';
  const adlar = adYaz ? donemler.map(d => sinavKisaAd(d.s0)) : [];
  const sec = AN.ogr ? ogrenciler.find(x => x.o.id === AN.ogr) : null;
  const mum = AN.grafik === 'mum', sutun = AN.grafik === 'sutun', dagilim = AN.grafik === 'dagilim';
  const degerler = donemler.flatMap(d => mum ? [d.yuksek, d.dusuk] : sutun ? [0, d.ort] : dagilim ? [d.ort, ...d.ogrOrt.values()] : [d.q1, d.q3, d.ort]).concat(sec ? sec.seri.map(x => x[1]) : []).filter(Number.isFinite);
  const enCokSoru = AN.olcu === 'oran' ? 0 : Math.max(0, ...donemler.map(d => d.soru));
  const ol = AN.olcu === 'puan' ? puanOlcegi(Math.min(...degerler), enCokSoru) : enCokSoru ? soruOlcegi(Math.min(...degerler), enCokSoru) : yuzdeOlcegi(Math.min(...degerler), Math.max(...degerler));
  const ph = 270, KH = 6.3;
  // noktanın grafiğin tepesine uzaklığı (px); ad bundan uzunsa üstte o kadar yer açılır
  const tepeUzak = i => { const d = donemler[i]; const l = mum ? [d.yuksek] : sutun ? [d.ort, 0] : dagilim ? [d.ort, ...d.ogrOrt.values()] : [d.q3, d.ort]; if (sec) sec.seri.forEach(([j, v]) => { if (j === i) l.push(v); }); return Math.min(...l.filter(Number.isFinite).map(v => ph - (v - ol.a) / (ol.b - ol.a) * ph)); };
  const adBant = adYaz ? Math.min(240, Math.max(0, ...adlar.map((x, i) => x.length * KH + 14 - tepeUzak(i)))) : 0;
  const m = { l: 46, r: 14 + ozetYer, t: 14 + adBant };
  const katilimVar = AN.katilim !== false, hoVar = AN.ho !== false;
  const volH = katilimVar ? 44 : 0, volTop = m.t + ph + 50, H = katilimVar ? volTop + volH + 6 : m.t + ph + 28;
  const altSinir = katilimVar ? volTop + volH : m.t + ph;
  const pw = W - m.l - m.r;
  const n = donemler.length, adim = pw / n;
  const cx = i => m.l + adim * (i + .5);
  const y = v => m.t + ph - (v - ol.a) / (ol.b - ol.a) * ph;
  const anim = anAnimasyon;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(kapsamAd())} ${olcuAd()} gelişim grafiği">`;
  // ızgara ve eksen
  s += ol.ticks.map(t => `<line class="g-grid" x1="${m.l}" x2="${m.l + pw}" y1="${y(t)}" y2="${y(t)}"/><text class="g-tick" x="${m.l - 8}" y="${y(t) + 4}" text-anchor="end">${AN.olcu === 'oran' ? fmt(t, 0) : fmt(t, Math.abs(t) < 10 && t % 1 ? 1 : 0)}</text>`).join('');
  s += `<line class="g-axis" x1="${m.l}" x2="${m.l + pw}" y1="${m.t + ph}" y2="${m.t + ph}"/>`;
  // x etiketleri (çakışmasın)
  const her = Math.max(1, Math.ceil(n * 74 / pw));
  const goster = new Set();
  for (let i = 0; i < n; i += her) goster.add(i);
  const sonEt = Math.max(...goster);
  if (sonEt !== n - 1) { if ((n - 1 - sonEt) * adim < 74 && sonEt > 0) goster.delete(sonEt); goster.add(n - 1); }
  s += donemler.map((d, i) => goster.has(i) ? `<text class="g-tick" x="${cx(i)}" y="${m.t + ph + 16}" text-anchor="middle">${esc(d.ad)}</text>` : '').join('');
  // katılım (ayrı küçük bölme)
  const kmax = Math.max(...donemler.map(d => d.katilim));
  const bw = Math.max(3, Math.min(26, adim * .5));
  if (katilimVar) s += `<text class="g-tick" x="${m.l}" y="${volTop - 4}">Katılım (öğrenci, en çok ${kmax})</text><line class="g-grid" x1="${m.l}" x2="${m.l + pw}" y1="${volTop + volH}" y2="${volTop + volH}"/>`;
  if (katilimVar) s += donemler.map((d, i) => { const h = Math.max(2, d.katilim / kmax * volH); return `<rect class="${anim ? 'g-buyu' : ''}" style="animation-delay:${(i * 0.03).toFixed(2)}s" x="${cx(i) - bw / 2}" y="${volTop + volH - h}" width="${bw}" height="${h}" rx="2" fill="var(--g-1)" fill-opacity=".3"/>`; }).join('');
  if (mum) {
    s += donemler.map((d, i) => {
      const up = d.kapanis >= d.acilis, renk = up ? 'var(--g-up)' : 'var(--g-down)';
      const y1 = y(Math.max(d.acilis, d.kapanis)), y2 = y(Math.min(d.acilis, d.kapanis));
      return GRAFIK.mum({ cx: cx(i), bw, renk, yYuksek: y(d.yuksek), yDusuk: y(d.dusuk), yUst: y1, yAlt: y2,
        gAttr: ` class="${anim ? 'g-belir' : ''}" style="animation-delay:${(i * 0.04).toFixed(2)}s"`, ayrac: '\n        ' });
    }).join('');
    const ho = donemler.map((d, i) => [cx(i), d.ho]).filter(p => Number.isFinite(p[1])).map(([x, v]) => [x, y(v)]);
    if (hoVar && ho.length > 1) s += `<path d="${yol(ho)}" class="g-line ${anim ? 'g-belir' : ''}" stroke="var(--g-ink2)" stroke-dasharray="5 4" stroke-width="1.5"/>`;
  } else if (dagilim) {
    // Dağılım: her öğrencinin dönem değeri bir nokta (aynı değerler üst üste binmesin diye yana sabit kaydırılır); çizgi ortalamadır.
    const yayil = Math.min(adim * .5, 34);
    s += donemler.map((d, i) => [...d.ogrOrt].map(([id, v]) => { const o = ogrenciBul(id); return `<circle cx="${(cx(i) + (kaydirma(id) - .5) * yayil).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3" fill="var(--g-1)" fill-opacity=".32" class="dg-nokta ${anim ? 'g-belir' : ''}"><title>${esc(o ? `${adSoyad(o)} (${sinifEtiket(sinifBul(o.sinifId))})` : 'Öğrenci')}\n${esc(d.ad)} · ${d.ogr.get(id)?.length || 0} sınav\n${olcuAd()}: ${olcuFmt(v)}</title></circle>`; }).join('')).join('');
    const pts = donemler.map((d, i) => [cx(i), y(d.ort)]);
    s += `<path d="${yol(pts)}" class="g-line ${anim ? 'g-ciz' : ''}" style="--uzun:${cizgiUzunluk(pts)}" stroke="var(--g-1)"/>`;
    s += pts.map(([x, yy], i) => `<circle class="dg-nokta" cx="${x}" cy="${yy}" r="5" fill="var(--g-1)" stroke="var(--g-surface)" stroke-width="2"><title>${esc(donemler[i].ad)} ortalaması\n${donemler[i].ogrOrt.size} öğrenci\n${olcuAd()}: ${olcuFmt(donemler[i].ort)}</title></circle>`).join('');
  } else if (sutun) {
    // Sütun: dönem ortalaması; öğrenci seçiliyse yanında öğrencinin değeri. Sütunlar sıfırdan (ya da eksenin altından) başlar.
    const taban = y(Math.min(Math.max(0, ol.a), ol.b));
    const k = sec ? 2 : 1, sw = Math.max(3, Math.min(34, (adim * .7 - (k - 1) * 2) / k));
    const cubuk = (x, v, renk, i) => { const yy = y(v), ust = Math.min(yy, taban), h = Math.max(1, Math.abs(taban - yy)); return `<path class="${anim ? 'g-buyu' : ''}" style="animation-delay:${(i * 0.03).toFixed(2)}s" d="${sutunYolu(x, ust, sw, h, v >= 0)}" fill="${renk}"/>`; };
    s += donemler.map((d, i) => {
      const x0 = cx(i) - (k * sw + (k - 1) * 2) / 2;
      let t = Number.isFinite(d.ort) ? cubuk(x0, d.ort, 'var(--g-1)', i) : '';
      if (sec) { const v = sec.seri.find(([j]) => j === i)?.[1]; if (Number.isFinite(v)) t += cubuk(x0 + sw + 2, v, 'var(--g-2)', i); }
      return t;
    }).join('');
  } else {
    const ust = donemler.map((d, i) => [cx(i), y(d.q3)]), alt = donemler.map((d, i) => [cx(i), y(d.q1)]).reverse();
    s += `<path class="${anim ? 'g-belir' : ''}" d="${yol(ust)}${yol(alt).replace(/^M/, 'L')}Z" fill="var(--g-1)" fill-opacity=".16"/>`;
    const pts = donemler.map((d, i) => [cx(i), y(d.ort)]);
    s += `<path d="${yol(pts)}" class="g-line ${anim ? 'g-ciz' : ''}" style="--uzun:${cizgiUzunluk(pts)}" stroke="var(--g-1)"/>`;
    s += pts.map(([x, yy]) => `<circle cx="${x}" cy="${yy}" r="4" fill="var(--g-1)" stroke="var(--g-surface)" stroke-width="2" class="${anim ? 'g-belir' : ''}"/>`).join('');
  }
  if (sec && sec.seri.length > 1) {   // öğrencinin ortalama çizgisi (turuncu kesikli, düz): sonuçlarının genel yönü; artış ve düşüşler bu çizgiden ne kadar uzak
    const kay = sutun ? 1 + Math.max(3, Math.min(34, (adim * .7 - 2) / 2)) / 2 : 0;   // sütunda öğrencinin sütununun ortası
    const e = egilim(sec.seri.map(([i, v]) => ({ x: i, y: v })));
    if (e) { const i0 = sec.seri[0][0], i1 = sec.seri[sec.seri.length - 1][0]; s += OGR_HO([[cx(i0) + kay, y(e.a + e.b * i0)], [cx(i1) + kay, y(e.a + e.b * i1)]], anim); }
  }
  if (sec && !sutun) {
    const pts = sec.seri.map(([i, v]) => [cx(i), y(v)]);
    if (pts.length > 1) s += `<path d="${yol(pts)}" class="g-line ${anim ? 'g-ciz' : ''}" style="--uzun:${cizgiUzunluk(pts)}" stroke="var(--g-2)"/>`;
    s += pts.map(([x, yy]) => `<circle cx="${x}" cy="${yy}" r="4" fill="var(--g-2)" stroke="var(--g-surface)" stroke-width="2"/>`).join('');
    const son = pts[pts.length - 1];
    s += `<text x="${son[0] + 7}" y="${son[1] - 7}" font-size="11.5" font-weight="600" fill="var(--g-ink)">${esc(sec.o.ad)}</text>`;
  }
  if (adYaz) {
    const hepsi = adim >= 13;
    s += donemler.map((d, i) => {
      if (!hepsi && !goster.has(i)) return '';
      const x = cx(i) + 4, yy = m.t + tepeUzak(i) - 9, sigar = Math.floor((yy - 2) / KH);
      const ad = adlar[i], kisa = ad.length > sigar ? ad.slice(0, Math.max(1, sigar - 1)).trimEnd() + '…' : ad;
      return `<text class="g-sinav-ad" x="${x}" y="${yy}" transform="rotate(-90 ${x} ${yy})"><title>${esc(ad)}</title>${esc(kisa)}</text>`;
    }).join('');
  }
  // üzerine gelme katmanı
  s += `<line class="g-hover-line" id="anHoverCizgi" x1="0" x2="0" y1="${m.t}" y2="${altSinir}" visibility="hidden"/>`;
  s += donemler.map((d, i) => `<rect data-an-i="${i}" x="${m.l + adim * i}" y="${m.t}" width="${adim}" height="${altSinir - m.t}" fill="transparent"/>`).join('');
  s += '</svg><div class="ipucu" id="anIpucu" hidden></div>';
  kap.innerHTML = s;
  kap.dataset.cx = JSON.stringify(donemler.map((_, i) => cx(i)));
  kap.dataset.w = W;
  const lj = [];
  if (mum) lj.push('<span><i class="kutu" style="background:var(--g-up)"></i>Yükseliş</span>', '<span><i class="kutu lj-dus" style="background:var(--g-down)"></i>Düşüş</span>');
  if (mum && hoVar) lj.push('<span><i style="background:repeating-linear-gradient(90deg,var(--g-ink2) 0 5px,transparent 5px 9px)"></i>3 dönemlik hareketli ortalama</span>');
  else if (sutun) lj.push('<span><i class="kutu" style="background:var(--g-1)"></i>Dönem ortalaması</span>');
  else if (dagilim) lj.push('<span><i class="nokta" style="background:var(--g-1);opacity:.4"></i>Bir öğrenci</span>', '<span><i style="background:var(--g-1)"></i>Ortalama</span>');
  else lj.push('<span><i style="background:var(--g-1)"></i>Dönem ortalaması</span>', '<span><i class="kutu" style="background:var(--g-1);opacity:.25"></i>Öğrencilerin ortadaki yarısı</span>');
  if (sec) lj.push(`<span><i ${sutun ? 'class="kutu" ' : ''}style="background:var(--g-2)"></i>${esc(adSoyad(sec.o))}</span>`);
  if (sec) lj.push(`<span><i style="background:repeating-linear-gradient(90deg,var(--g-2) 0 6px,transparent 6px 10px)"></i>${esc(sec.o.ad)} · ortalama çizgisi (genel yön)</span>`);
  if (katilimVar) lj.push('<span><i class="kutu" style="background:var(--g-1);opacity:.35"></i>Katılım</span>');
  if (AN.olcu === 'puan') lj.push(`<span class="muted small">Dikey: ${AN.ders ? `dersin kazandırdığı puan, en üst çizgi tam puanı (${enCokSoru})` : 'tahmini puan (100–500)'}</span>`);
  else if (enCokSoru) lj.push(`<span class="muted small">Dikey: net, en üst çizgi soru sayısı (${enCokSoru})</span>`);
  $('#anLejant').innerHTML = lj.join('');
}
// --- Pasta grafik: seçilen dönemde seviye dağılımı, gidiş ve derslere dağılım ---
function pastaDonemi(donemler) { return donemler.find(d => d.key === AN.pastaDonem) || donemler[donemler.length - 1]; }
function dilimYolu(cx, cy, r1, r2, a1, a2) {
  if (a2 - a1 >= Math.PI * 2 - 1e-6) a2 = a1 + Math.PI * 2 - 1e-4;
  const p = (r, a) => `${(cx + r * Math.sin(a)).toFixed(2)},${(cy - r * Math.cos(a)).toFixed(2)}`;
  const b = a2 - a1 > Math.PI ? 1 : 0;
  return `M${p(r2, a1)}A${r2},${r2} 0 ${b} 1 ${p(r2, a2)}L${p(r1, a2)}A${r1},${r1} 0 ${b} 0 ${p(r1, a1)}Z`;
}
function pastaHtml(baslik, dilimler, birim, ortaAlt) {
  const top = dilimler.reduce((t, x) => t + x.v, 0);
  if (!top) return `<div class="pasta kutu-hover"><h3>${baslik}</h3><p class="muted small">Bu dönemde gösterilecek veri yok.</p></div>`;
  const R = 92, r = 58, c = 100;
  let a = 0, svg = '';
  const gecerli = dilimler.filter(x => x.v > 0);
  gecerli.forEach((x, i) => {
    const a2 = a + x.v / top * Math.PI * 2;
    const yuzde = fmt(x.v / top * 100, 0);
    svg += `<path class="dilim" data-dilim data-ad="${esc(x.ad)}" data-deger="${esc(x.etiket || fmt(x.v, birim === 'net' ? 1 : 0))}" data-yuzde="%${yuzde}" d="${dilimYolu(c, c, r, R, a, a2)}" fill="${x.renk}" style="--gec:${(i * .08).toFixed(2)}s"><title>${esc(x.ad)}: ${esc(x.etiket || fmt(x.v, birim === 'net' ? 1 : 0))} (%${yuzde})</title></path>`;
    a = a2;
  });
  const ortaDeger = birim === 'net' ? fmt(top, 1) : String(top);
  return `<div class="pasta kutu-hover"><h3>${baslik}</h3>
    <div class="pasta-gov"><svg viewBox="0 0 200 200" role="img" aria-label="${esc(baslik)}" data-orta-deger="${ortaDeger}" data-orta-alt="${esc(ortaAlt)}">${svg}
      <text class="pasta-orta" x="100" y="98" text-anchor="middle">${ortaDeger}</text><text class="pasta-orta-alt" x="100" y="118" text-anchor="middle">${esc(ortaAlt)}</text></svg>
    <ul class="pasta-lejant">${dilimler.map(x => `<li class="${x.v ? '' : 'bos'}"><i style="background:${x.renk}"></i><span>${esc(x.ad)}</span><b>${esc(x.etiket || fmt(x.v, birim === 'net' ? 1 : 0))}</b><small>${top ? '%' + fmt(x.v / top * 100, 0) : ''}</small></li>`).join('')}</ul></div></div>`;
}
function pastaCiz(kap) {
  const { donemler, ogrenciler } = anSon;
  const d = pastaDonemi(donemler);
  // Seviyeler her zaman başarı yüzdesiyle hesaplanır (Ayarlar'daki sınırlar yüzdedir)
  const eski = AN.olcu; AN.olcu = 'oran';
  let dOran; try { dOran = anDonemler(anVeri()).find(x => x.key === d.key); } finally { AN.olcu = eski; }
  const A = S.ayarlar, sv = { eksik: 0, orta: 0, iyi: 0 };
  if (dOran) dOran.ogrOrt.forEach(v => { sv[v < A.esikEksik ? 'eksik' : v < A.esikIyi ? 'orta' : 'iyi']++; });
  const p1 = pastaHtml('Başarı seviyeleri', [
    { ad: `İyi (%${A.esikIyi} ve üstü)`, v: sv.iyi, renk: 'var(--g-up)' },
    { ad: 'Geliştirilmeli', v: sv.orta, renk: 'var(--g-4)' },
    { ad: `Eksik (%${A.esikEksik} altı)`, v: sv.eksik, renk: 'var(--g-down)' },
  ], 'adet', 'öğrenci');
  const esik = AN.olcu === 'oran' ? 0.5 : 0.05;
  const gl = ogrenciler.filter(x => Number.isFinite(x.degisim));
  const p2 = pastaHtml('Gidiş (ilk döneme göre)', [
    { ad: 'Yükselen', v: gl.filter(x => x.degisim > esik).length, renk: 'var(--g-up)' },
    { ad: 'Değişmeyen', v: gl.filter(x => Math.abs(x.degisim) <= esik).length, renk: 'var(--g-axis)' },
    { ad: 'Düşen', v: gl.filter(x => x.degisim < -esik).length, renk: 'var(--g-down)' },
  ], 'adet', 'öğrenci');
  let p3 = '';
  if (!AN.ders) {
    const eskiO = AN.olcu; AN.olcu = 'net';
    let l;
    try { l = anDersler().map(ders => ({ ders, d: anDonemler(anVeri(ders)).find(x => x.key === d.key) })).filter(x => x.d).map(x => ({ ad: x.ders, v: Math.max(0, x.d.ort) })); } finally { AN.olcu = eskiO; }
    l.sort((a, b) => cmpTr(a.ad, b.ad));
    if (l.length > 8) { const fazla = l.splice(7); l.push({ ad: 'Diğer dersler', v: fazla.reduce((t, x) => t + x.v, 0) }); }
    l.forEach((x, i) => { x.renk = `var(--g-${i + 1})`; });
    p3 = pastaHtml('Ortalama netin derslere dağılımı', l, 'net', 'toplam net');
  }
  kap.innerHTML = `<div class="pasta-izgara ${anAnimasyon ? 'anim' : ''}">${p1}${p2}${p3}</div>`;
  $('#anLejant').innerHTML = '';
}
function pastaOrta(svg, dilim) {
  const [t1, t2] = svg.querySelectorAll('text');
  if (dilim) { t1.textContent = dilim.dataset.yuzde; t2.textContent = dilim.dataset.ad.replace(/ \(.*\)$/, ''); }
  else { t1.textContent = svg.dataset.ortaDeger; t2.textContent = svg.dataset.ortaAlt; }
}
function anIpucuGoster(i, olay) {
  const kap = $('#anAnaGrafik'), ip = $('#anIpucu');
  if (!kap || !ip || !anSon) return;
  const d = anSon.donemler[i];
  if (!d) return;
  const cxs = JSON.parse(kap.dataset.cx || '[]'), W = +kap.dataset.w || kap.clientWidth;
  const olc = kap.clientWidth / W;
  const cizgi = $('#anHoverCizgi');
  cizgi.setAttribute('x1', cxs[i]); cizgi.setAttribute('x2', cxs[i]); cizgi.setAttribute('visibility', 'visible');
  const sec = AN.ogr ? anSon.ogrenciler.find(x => x.o.id === AN.ogr) : null;
  const sat = (a, b) => `<div class="sat"><span>${a}</span><span>${b}</span></div>`;
  let h = `<b>${esc(d.uzunAd)}</b>`;
  if (AN.grafik === 'mum') h += sat('Açılış', olcuFmt(d.acilis)) + sat('Kapanış', olcuFmt(d.kapanis)) + sat('En yüksek', olcuFmt(d.yuksek)) + sat('En düşük', olcuFmt(d.dusuk));
  h += sat('Ortalama', olcuFmt(d.ort));
  if (AN.grafik === 'cizgi') h += sat('%25 – %75', `${olcuFmt(d.q1)} – ${olcuFmt(d.q3)}`);
  if (sec && d.ogrOrt.has(sec.o.id)) h += sat(esc(sec.o.ad), olcuFmt(d.ogrOrt.get(sec.o.id)));
  h += AN.grup === 'sinav' ? sat('Giren öğrenci', d.katilim) : sat('Sınav / öğrenci', `${d.sinavSayisi} / ${d.katilim}`);
  ip.innerHTML = h; ip.hidden = false;
  const x = cxs[i] * olc, gen = ip.offsetWidth;
  ip.style.left = Math.max(4, Math.min(kap.clientWidth - gen - 4, x + (x > kap.clientWidth / 2 ? -gen - 14 : 14))) + 'px';
  ip.style.top = '20px';
}
function anIpucuGizle() {
  const ip = $('#anIpucu'), c = $('#anHoverCizgi');
  if (ip) ip.hidden = true;
  if (c) c.setAttribute('visibility', 'hidden');
}
/** Son dönemde öğrenci ortalamalarının dağılımı (sütun grafik). */
function dagilimCiz(d) {
  const kap = $('#anDagilim');
  if (!kap) return;
  const vs = [...d.ogrOrt.values()];
  const W = Math.max(300, kap.clientWidth || 520), H = 240, m = { l: 34, r: 10, t: 12, b: 34 };
  const pw = W - m.l - m.r, ph = H - m.t - m.b;
  const a0 = Math.min(...vs), b0 = Math.max(...vs);
  const gen = guzelAdim(Math.max(1, b0 - a0), 7);
  const a = Math.floor(a0 / gen) * gen, bins = Math.max(1, Math.ceil((b0 - a) / gen + 1e-9) || 1);
  const say = Array(bins).fill(0);
  vs.forEach(v => { say[Math.min(bins - 1, Math.floor((v - a) / gen))]++; });
  const ol = olcek(0, Math.max(...say), 4, true);
  const y = v => m.t + ph - v / ol.b * ph;
  const bw = pw / bins;
  const fx = v => AN.olcu === 'oran' ? fmt(v, 0) : fmt(v, gen < 1 ? 1 : 0);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Dağılım grafiği">`;
  s += ol.ticks.filter(t => t % 1 === 0).map(t => `<line class="g-grid" x1="${m.l}" x2="${m.l + pw}" y1="${y(t)}" y2="${y(t)}"/><text class="g-tick" x="${m.l - 6}" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join('');
  const her = Math.max(1, Math.ceil(bins * 46 / pw));
  s += say.map((c, i) => {
    const x = m.l + i * bw + 1, h = Math.max(c ? 2 : 0, y(0) - y(c));
    const ad = `${fx(a + i * gen)} – ${fx(a + (i + 1) * gen)} ${olcuAd()}: ${c} öğrenci`;
    return `<g><title>${esc(ad)}</title><rect class="${anAnimasyon ? 'g-buyu' : ''}" style="animation-delay:${(i * 0.04).toFixed(2)}s" x="${x}" y="${y(0) - h}" width="${Math.max(1, bw - 2)}" height="${h}" rx="3" fill="var(--g-1)"/>
      ${c ? `<text class="g-tick" x="${x + (bw - 2) / 2}" y="${y(0) - h - 4}" text-anchor="middle">${c}</text>` : ''}
      ${i % her === 0 ? `<text class="g-tick" x="${m.l + i * bw}" y="${H - m.b + 15}" text-anchor="middle">${fx(a + i * gen)}</text>` : ''}</g>`;
  }).join('');
  s += `<line class="g-axis" x1="${m.l}" x2="${m.l + pw}" y1="${y(0)}" y2="${y(0)}"/>`;
  s += `<text class="g-tick" x="${m.l + pw}" y="${H - 4}" text-anchor="end">${olcuAd()}</text></svg>`;
  kap.innerHTML = s;
}
/** Sayıların sıfırdan yukarı sayarak gelmesi. */
function sayacOynat(kok) {
  $$('[data-sayac]', kok).forEach(el => {
    const hedef = +el.dataset.sayac, metin = el.innerHTML;
    if (!Number.isFinite(hedef) || el.querySelector('*')) return;
    const bas = performance.now(), sure = 700;
    const adim = t => {
      const k = Math.min(1, (t - bas) / sure), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Number.isInteger(hedef) && !/[,%]/.test(metin) ? String(Math.round(hedef * e)) : (AN.olcu === 'oran' && /%/.test(metin) ? '%' + fmt(hedef * e, 0) : fmt(hedef * e, 1));
      if (k < 1) requestAnimationFrame(adim); else el.innerHTML = metin;
    };
    requestAnimationFrame(adim);
  });
}
function analizOlaylari() {
  $('#moduller').addEventListener('click', e => { const b = e.target.closest('[data-modul]'); if (b && b.dataset.modul !== aktifModul) modulAc(b.dataset.modul); });
  anAyarOlaylari();
  personelOlaylari(); crmOlaylari(); mssOlaylari(); yeniModulAyarOlaylari();
  const degis = (alan, deger) => { AN[alan] = deger; if (alan === 'kapsam') AN.ogr = ''; anKaydet(); cizAnalizModul(true); };
  $('#anKurum').addEventListener('change', e => { AN.kurumTip = e.target.value; AN.kapsam = 'tum'; degis('ogr', ''); });
  $('#anKapsam').addEventListener('change', e => { if (!e.target.value.startsWith('sinif:')) AN.sinifSec = []; degis('kapsam', e.target.value); });
  $('#anOgretmen').addEventListener('change', e => {
    AN.ogretmen = e.target.value;
    const p = S.personel.find(x => x.id === AN.ogretmen);
    if (AN.kapsam !== 'tum' && p) AN.kapsam = 'tum';
    if (p) {   // seçili sınav türünde öğretmenin sınıflarının sonucu yoksa, en çok sonucu olan türe geç
      const ids = anOgretmenSiniflari(), say = new Map();
      S.sinavlar.forEach(s => { const r = S.sonuclar[s.id]; if (r) { const n = Object.keys(r).filter(id => ids.has(ogrenciBul(id)?.sinifId)).length; if (n) say.set(sinavTuru(s), (say.get(sinavTuru(s)) || 0) + n); } });
      if (AN.tur && !say.has(AN.tur)) AN.tur = [...say].sort((x, y) => y[1] - x[1])[0]?.[0] || '';
    }
    // ders kendiliğinden öğretmenin branşına geçer (o derste sonuç varsa); öğretmen kaldırılınca bütün derslere döner
    if (p?.brans && anDersler().some(d => norm(d) === norm(p.brans))) AN.ders = anDersler().find(d => norm(d) === norm(p.brans));
    else if (!p) AN.ders = '';
    degis('ogr', '');
  });
  // Sınıflar satırı: ekle (açılır liste), çıkar (×), hepsini çıkar
  $('#anSinifSec').addEventListener('change', e => {
    const sinifSel = e.target.closest('[data-sinif-ekle]');
    if (sinifSel) { const v = sinifSel.value; if (!v) return; AN.sinifSec = [...new Set([...AN.sinifSec, v])]; AN.kapsam = 'tum'; anTurUyarla(new Set(AN.sinifSec)); degis('ogr', ''); return; }
    const grupSel = e.target.closest('[data-grup-menu]');
    if (grupSel) { const v = grupSel.value; grupSel.value = ''; grupMenuUygula(v, { seciliIds: AN.sinifSec, ekleFn: ids => { AN.sinifSec = [...new Set([...AN.sinifSec, ...ids])]; AN.kapsam = 'tum'; anTurUyarla(new Set(AN.sinifSec)); degis('ogr', ''); } }); }
  });
  $('#anSinifSec').addEventListener('click', e => {
    const c = e.target.closest('[data-sinif-cikar]'); if (c) { AN.sinifSec = AN.sinifSec.filter(x => x !== c.dataset.sinifCikar); anTurUyarla(new Set(AN.sinifSec)); degis('ogr', ''); return; }
    if (e.target.closest('[data-sinif-temizle]')) { AN.sinifSec = []; degis('ogr', ''); }
  });
  $('#anTur').addEventListener('change', e => degis('tur', e.target.value));
  $('#anDers').addEventListener('change', e => degis('ders', e.target.value));
  $('#anDonem').addEventListener('change', e => degis('donem', e.target.value));
  $('#anGrup').addEventListener('click', e => { const b = e.target.closest('[data-grup]'); if (b) degis('grup', b.dataset.grup); });
  $('#anGrafik').addEventListener('click', e => { const b = e.target.closest('[data-grafik]'); if (b) degis('grafik', b.dataset.grafik); });
  $('#anNokta').addEventListener('click', e => { const b = e.target.closest('[data-nokta]'); if (b) degis('nokta', b.dataset.nokta); });
  $('#anPuanTuru').addEventListener('change', e => degis('puanTuru', e.target.value));
  $('#anOlcu').addEventListener('click', e => { const b = e.target.closest('[data-olcu]'); if (b) degis('olcu', b.dataset.olcu); });
  $('#gaIslenme').addEventListener('click', e => { const b = e.target.closest('[data-islenme]'); if (b) degis('islenme', b.dataset.islenme); });
  $('#anIslenmeOzet')?.addEventListener('toggle', e => { const d = e.target.closest('details.aio'); if (d) anIslenmeAcik = d.open; }, true);
  $('#anIslenmeOzet')?.addEventListener('click', e => { const b = e.target.closest('[data-aio-ders]'); if (b) degis('ders', b.dataset.aioDers); });
  const ic = $('#anIcerik');
  ic.addEventListener('click', e => {
    const t = e.target;
    const olcu = t.closest('[data-olcu]'); if (olcu) return degis('olcu', olcu.dataset.olcu);
    const as = t.closest('[data-an-alt]'); if (as) { AN.altSekme = as.dataset.anAlt; anKaydet(); cizAnalizModul(false); return; }
    if (t.closest('#anOrnek')) { ornekVeriYukle(true); return; }
    const sr = t.closest('[data-an-sira]'); if (sr) { AN.sira = sr.dataset.anSira; anKaydet(); cizAnalizModul(false); return; }
    const rb = t.closest('[data-an-rehber]');
    if (rb) { const o = ogrenciBul(rb.dataset.anRehber); if (o) { filtre.anSinif = o.sinifId; filtre.anOgrenci = o.id; aktifSekme = 'analiz'; modulAc('rehberlik'); sekmeAc('analiz'); } return; }
    const yz = t.closest('[data-an-yazdir]'); if (yz) { const k = yz.dataset.anYazdir; if (k === 'ana') anRaporAc(); else if (k === 'nokta') dgDetayYazdir(); else anAltYazdir(); return; }
    const bg = t.closest('[data-bos-grafik]'); if (bg) { AN.bosGrafik = bg.dataset.bosGrafik; anKaydet(); cizAnalizModul(false); return; }
    const dr = t.closest('[data-an-ders]'); if (dr) return degis('ders', dr.dataset.anDers);
    const og = t.closest('[data-an-ogr]'); if (og) { AN.ogr = AN.ogr === og.dataset.anOgr ? '' : og.dataset.anOgr; cizAnalizModul(true); $('#anAnaKart')?.scrollIntoView({ block: 'start', behavior: azHareket() ? 'auto' : 'smooth' }); }
  });
  ic.addEventListener('change', e => { if (e.target.id === 'anPastaDonem') { AN.pastaDonem = e.target.value; anKaydet(); anAnimasyon = !azHareket(); anaGrafikCiz(); } });
  ic.addEventListener('pointerover', e => { const dl = e.target.closest('[data-dilim]'); if (dl) pastaOrta(dl.ownerSVGElement, dl); });
  ic.addEventListener('pointerout', e => { const dl = e.target.closest('[data-dilim]'); if (dl && !e.relatedTarget?.closest?.('[data-dilim]')) pastaOrta(dl.ownerSVGElement, null); });
  ic.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('tr[tabindex]')) { e.preventDefault(); e.target.click(); } });
  ic.addEventListener('pointermove', e => { const r = e.target.closest('[data-an-i]'); if (r) anIpucuGoster(+r.dataset.anI, e); else if (!e.target.closest('#anAnaGrafik')) anIpucuGizle(); });
  ic.addEventListener('pointerleave', anIpucuGizle);
  ic.addEventListener('pointerout', e => { if (e.target.closest('#anAnaGrafik') && !e.relatedTarget?.closest?.('#anAnaGrafik')) anIpucuGizle(); });
  let zaman = null;
  window.addEventListener('resize', () => { clearTimeout(zaman); zaman = setTimeout(() => { if (aktifModul === 'analiz' && anSon) { anAnimasyon = false; anaGrafikCiz(); const d = anSon.donemler; if ($('#anDagilim')) dagilimCiz(d[d.length - 1]); } }, 150); });
}
