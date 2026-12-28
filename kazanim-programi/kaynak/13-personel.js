/* Kritik Kazanım Takip · Personel Performans Analizi
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// PERSONEL PERFORMANS ANALİZİ
// Personel kaydı: ad, görev, branş (ders) ve girdiği sınıflar. Öğretmenin branş dersinde, girdiği sınıfların deneme
// sonuçları kurumun aynı sınavdaki ortalamasıyla karşılaştırılır; ilk sınavdan son sınava gelişim gösterilir.
// Sınavlar farklı zorlukta olduğu için gelişim, "kurum ortalamasına göre fark"ın değişimiyle ölçülür.
// ---------------------------------------------------------------------------
const PP_GOREVLER = ['Öğretmen', 'Rehber Öğretmen', 'Müdür / Müdür Yardımcısı', 'Koordinatör', 'Eğitim Danışmanı', 'İdari Personel', 'Diğer'];
// Personelin niteliği (unvanı): değerlendirme ekranı buna göre şekillenir (öğretmene ders performansı gösterilir).
const PP_NITELIKLER = ['Hademe', 'Öğretmen', 'Müdür', 'Müdür Yardımcısı', 'Yönetim Kurulu Başkanı', 'Yönetim Kurulu Başkan Yardımcısı'];
// Saha performansı ölçütleri: her biri 1–5 arası elle puanlanır (0 = değerlendirilmedi).
const PP_SAHA_KRITER = [
  ['devam', 'Devam ve dakiklik', 'Zamanında gelme, derse/göreve düzenli katılım'],
  ['iletisim', 'Veli ve öğrenci iletişimi', 'Geri dönüş hızı, üslup, bilgilendirme'],
  ['ekip', 'Ekip çalışması ve uyum', 'Zümreyle iş birliği, paylaşım, yardımlaşma'],
  ['nobet', 'Nöbet / etüt / görev katılımı', 'Verilen ek görevleri üstlenme ve yürütme'],
  ['etkinlik', 'Kurum etkinliklerine katkı', 'Gezi, tören, proje, tanıtım gibi çalışmalara katkı'],
  ['disiplin', 'Kurallara ve disipline uyum', 'Kurum kurallarına, kılık-kıyafet ve prosedürlere uyum'],
];
const PP = { tur: '', olcu: 'oran', sec: '', brans: '', ogretmen: '', grafik: 'cizgi', nokta: 'ogrenci', sekme: 'ders' };
/** Personel ve CRM kayıtları için boş listeler (eski yedeklerde yoktur). */
function personelYukle() {
  if (!Array.isArray(S.personel)) S.personel = [];
  if (!Array.isArray(S.crm)) S.crm = [];
  if (!Array.isArray(S.adaylar)) S.adaylar = [];   // CRM aday kayıt hunisi
  if (!Array.isArray(S.icKayitlar)) S.icKayitlar = [];   // öğrencilerin kayıt yenilemesi
  if (!Array.isArray(S.anketler)) S.anketler = [];  // anketler ve cevapları
  if (!Array.isArray(S.mssEylem)) S.mssEylem = [];  // MSS eylem planı / yönetim kararları
  // Eski kayıtlara nitelik ekle (görevden/branştan türet)
  S.personel.forEach(p => {
    if (p.nitelik) return;
    const g = p.gorev || '';
    p.nitelik = /müdür\s*yard/i.test(g) ? 'Müdür Yardımcısı' : /müdür/i.test(g) ? 'Müdür' : g === 'İdari Personel' ? 'Hademe' : p.brans || g.startsWith('Öğretmen') || g.includes('Öğretmen') ? 'Öğretmen' : 'Öğretmen';
  });
}
/** Personel öğretmen mi (ders performansı yalnızca öğretmene gösterilir). */
const ppOgretmenMi = p => (p.nitelik || '').startsWith('Öğretmen') || (!p.nitelik && !!p.brans);
/** Saha performansı puanı (0–100): puanlanmış ölçütlerin ortalaması × 20. Hiç puan yoksa null. */
function ppSahaPuan(p) {
  const v = PP_SAHA_KRITER.map(([k]) => +((p.saha || {})[k] || 0)).filter(x => x > 0);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length * 20 : null;
}
/** Ders performansı puanı (0–100): son sınavda kuruma göre farktan türetilir (50 = ortalama). */
function ppDersPuan(h, olcu = PP.olcu) {
  const son = h.sinavlar[h.sinavlar.length - 1];
  if (!son || son.fark == null) return null;
  const k = olcu === 'oran' ? 2.5 : 10;   // oran: +20 puan fark → 100; net: +5 net → 100
  return Math.max(0, Math.min(100, 50 + son.fark * k));
}
// Ders gözlemi (sınıf içi gözlem / ziyaret): 4 kademeli rubrik. Piyasadaki öğretmen değerlendirme sistemlerindeki
// (gözlem formu + güçlü yön + gelişim önerisi) yapı; ölçütler öğretmen yeterliklerinden sadeleştirildi.
const PP_GOZLEM_KRITER = [
  ['plan', 'Planlama ve hazırlık', 'Kazanıma uygun plan, materyal, süre kullanımı'],
  ['yonetim', 'Sınıf yönetimi', 'Düzen, kurallar, öğrencilerin derse katılımı'],
  ['yontem', 'Öğretim yöntemi', 'Anlatımın açıklığı, örnekler, etkinlik çeşitliliği'],
  ['olcme', 'Ölçme ve geri bildirim', 'Soru sorma, anlamayı kontrol, anında dönüt'],
  ['iletisim', 'İletişim ve rehberlik', 'Öğrenciye yaklaşım, motivasyon, bireysel ilgi'],
];
const PP_GOZLEM_SEVIYE = ['', 'Geliştirilmeli', 'Yeterli', 'İyi', 'Örnek'];
const PP_HEDEF_DURUM = ['Devam ediyor', 'Tamamlandı', 'Ertelendi'];
/** Bir gözlemin puanı (0–100): puanlanan ölçütlerin ortalaması (1–4) × 25. */
function ppGozlemTekPuan(g) {
  const v = PP_GOZLEM_KRITER.map(([k]) => +((g.puan || {})[k] || 0)).filter(x => x > 0);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length * 25 : null;
}
/** Gözlem puanı (0–100): son 3 gözlemin ortalaması (eskiler gelişimi gizlemesin). */
function ppGozlemPuan(p) {
  const l = (p.gozlemler || []).slice().sort((a, b) => cmpTr(a.tarih || '', b.tarih || '')).map(ppGozlemTekPuan).filter(v => v != null).slice(-3);
  return l.length ? l.reduce((a, b) => a + b, 0) / l.length : null;
}
/** Hedeflerin tamamlanma oranı (%); ertelenenler hariç. */
function ppHedefOran(p) {
  const l = (p.hedefler || []).filter(h => h.durum !== 'Ertelendi');
  return l.length ? l.filter(h => h.durum === 'Tamamlandı').length / l.length * 100 : null;
}
/** Personelin destek (CRM) katkısı: sorumlu olduğu kayıtlar, çözdükleri, ortalama çözüm süresi (gün). */
function ppDestekKatki(p) {
  const l = (S.crm || []).filter(c => c.sorumlu === p.id);
  const coz = l.filter(c => c.durum === 'Çözüldü' && c.cozulme && c.tarih);
  const gun = coz.map(c => Math.max(0, (new Date(c.cozulme) - new Date(c.tarih)) / 864e5));
  return { toplam: l.length, acik: l.filter(c => c.durum !== 'Çözüldü').length, cozulen: coz.length, gecikti: l.filter(crmGecikti).length,
    sure: gun.length ? gun.reduce((a, b) => a + b, 0) / gun.length : null };
}
/** Toplam performans (0–100): öğretmende ders, gözlem, saha ve öğrenci anketi puanlarının (olanların) eşit ağırlıklı ortalaması; diğer personelde saha. */
/** Öğrencilerin kimliksiz anketindeki puanı (en az 5 cevap yoksa null) */
const ppAnketPuan = p => AnketBilgisi.ogretmen(p.id)?.puan ?? null;
function ppToplamPuan(p, h, olcu = PP.olcu) {
  const ogrt = ppOgretmenMi(p);
  const l = [ogrt ? ppDersPuan(h, olcu) : null, ogrt ? ppGozlemPuan(p) : null, ppSahaPuan(p), ogrt ? ppAnketPuan(p) : null].filter(v => v != null);
  return l.length ? l.reduce((a, b) => a + b, 0) / l.length : null;
}
function ppEtiket(v) {
  if (v == null) return { ad: 'Değerlendirilmedi', k: 'yok' };
  if (v >= 85) return { ad: 'Çok iyi', k: 'cokiyi' };
  if (v >= 70) return { ad: 'İyi', k: 'iyi' };
  if (v >= 50) return { ad: 'Orta', k: 'orta' };
  return { ad: 'Geliştirilmeli', k: 'dusuk' };
}
const ppPuanFmt = v => (v == null ? '—' : Math.round(v) + ' / 100');
const personelBul = id => (S.personel || []).find(p => p.id === id);
const ppEsik = () => (PP.olcu === 'oran' ? +(S.ayarlar.ppEsikOran ?? 5) : +(S.ayarlar.ppEsikNet ?? 1));
const ppFmt = v => (v == null ? '—' : PP.olcu === 'oran' ? `%${v.toFixed(1).replace('.', ',')}` : v.toFixed(2).replace('.', ','));
const ppFarkFmt = v => (v == null ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + (PP.olcu === 'oran' ? Math.abs(v).toFixed(1).replace('.', ',') + ' puan' : Math.abs(v).toFixed(2).replace('.', ',') + ' net'));
/** Sınavlarda geçen dersler (branş seçimi için). */
function ppDersler() {
  const l = new Set(S.dersler || []);
  S.sinavlar.forEach(s => s.sorular.forEach(q => { if (q.ders) l.add(q.ders); }));
  return [...l].sort(cmpTr);
}
/** Personelin sınav sınav sonuçları: sınıflarının ortalaması ve kurumun ortalaması (branş dersinde). */
function ppHesap(p, olcu = PP.olcu, tur = PP.tur) {
  const siniflar = new Set(p.siniflar || []);
  const ogr = S.ogrenciler.filter(o => siniflar.has(o.sinifId));
  const bos = { ogr: ogr.length, sinavlar: [] };
  if (!p.brans || !ogr.length) return bos;
  const deger = (s, o) => { const x = sinavPuan(s, o)?.dersler[p.brans]; return x && x.n ? (olcu === 'oran' ? x.oran : x.net) : null; };
  const ort = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);
  const sinavlar = S.sinavlar.filter(s => (p.ornek || !s.ornek) && S.sonuclar[s.id] && (!tur || sinavTuru(s) === tur) && s.sorular.some(q => q.ders === p.brans))
    .sort((a, b) => cmpTr(a.tarih || '', b.tarih || ''));
  bos.sinavlar = sinavlar.map(s => {
    const r = S.sonuclar[s.id];
    const liste = ogr.filter(o => r[o.id]).map(o => ({ o, v: deger(s, o) })).filter(x => x.v != null);
    if (!liste.length) return null;
    const kendi = liste.map(x => x.v);
    const genel = Object.keys(r).map(ogrenciBul).filter(Boolean).map(o => deger(s, o)).filter(v => v != null);
    const k = ort(kendi), g = ort(genel);
    const sinifOrt = ppSinifOrtalamalari(liste);
    return { s, kendi: k, genel: g, fark: k - g, n: kendi.length, liste, sinifMin: Math.min(...sinifOrt), sinifMax: Math.max(...sinifOrt) };
  }).filter(Boolean);
  return bos;
}
function ppDurum(fark) {
  if (fark == null) return { k: 'yok', ad: 'Veri yok', ikon: '–' };
  const e = ppEsik();
  if (fark >= e) return { k: 'ust', ad: 'Ortalamanın üstünde', ikon: '▲' };
  if (fark <= -e) return { k: 'alt', ad: 'Ortalamanın altında', ikon: '▼' };
  return { k: 'orta', ad: 'Ortalama düzeyinde', ikon: '●' };
}
/** Küçük iki çizgili grafik: sınıflarının ortalaması ve kurum ortalaması. */
function ppGrafik(satirlar, buyuk = false) {
  if (satirlar.length < 2) return buyuk ? '<p class="muted">Grafik için bu derste en az iki sınav sonucu gerekir.</p>' : '<span class="muted small">—</span>';
  const W = buyuk ? 760 : 120, H = buyuk ? 240 : 34, pl = buyuk ? 44 : 2, pr = buyuk ? 12 : 2, pt = buyuk ? 12 : 3, pb = buyuk ? 34 : 3;
  const tum = satirlar.flatMap(x => [x.kendi, x.genel]);
  let min = Math.min(...tum), max = Math.max(...tum);
  if (PP.olcu === 'oran') { min = Math.max(0, Math.floor(min / 10) * 10); max = Math.min(100, Math.ceil(max / 10) * 10); }
  if (max - min < 1e-6) { max += 1; min -= 1; }
  const x = i => pl + (W - pl - pr) * (satirlar.length === 1 ? .5 : i / (satirlar.length - 1));
  const y = v => pt + (H - pt - pb) * (1 - (v - min) / (max - min));
  const yol = k => satirlar.map((s, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(s[k]).toFixed(1)}`).join('');
  if (!buyuk) return `<svg class="pp-mini" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Sınıflarının ortalaması ve kurum ortalaması">
    <path d="${yol('genel')}" class="pp-genel"/><path d="${yol('kendi')}" class="pp-kendi"/></svg>`;
  const izgara = [0, .25, .5, .75, 1].map(t => { const v = min + (max - min) * t; return `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" class="pp-izgara"/><text x="${pl - 6}" y="${y(v) + 4}" class="pp-eksen" text-anchor="end">${PP.olcu === 'oran' ? Math.round(v) : v.toFixed(1)}</text>`; }).join('');
  const etiket = satirlar.map((s, i) => `<text x="${x(i)}" y="${H - 12}" class="pp-eksen" text-anchor="middle">${esc(tarihTr(s.s.tarih).slice(0, 5))}</text>`).join('');
  const nokta = k => satirlar.map((s, i) => `<circle cx="${x(i)}" cy="${y(s[k])}" r="5" class="pp-n-${k}"><title>${esc(s.s.ad)} (${tarihTr(s.s.tarih)})
${k === 'kendi' ? 'Sınıflarının ortalaması' : 'Kurum ortalaması'}: ${ppFmt(s[k])}</title></circle>`).join('');
  return `<div class="pp-lejant"><span><i class="pp-k"></i>Sınıflarının ortalaması</span><span><i class="pp-g"></i>Kurum ortalaması</span></div>
    <svg class="pp-buyuk" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sınavlara göre sınıflarının ortalaması ve kurum ortalaması">${izgara}${etiket}
    <path d="${yol('genel')}" class="pp-genel"/><path d="${yol('kendi')}" class="pp-kendi"/>${nokta('genel')}${nokta('kendi')}</svg>`;
}
/** Branşın (dersin) kurum genelindeki sınav sınav ortalaması. */
function ppBransHesap(brans) {
  const deger = (s, o) => { const x = sinavPuan(s, o)?.dersler[brans]; return x && x.n ? (PP.olcu === 'oran' ? x.oran : x.net) : null; };
  return S.sinavlar.filter(s => (S.ornek || !s.ornek) && S.sonuclar[s.id] && (!PP.tur || sinavTuru(s) === PP.tur) && s.sorular.some(q => q.ders === brans))
    .sort((x, y) => cmpTr(x.tarih || '', y.tarih || ''))
    .map(s => {
      const liste = Object.keys(S.sonuclar[s.id]).map(ogrenciBul).filter(Boolean).map(o => ({ o, v: deger(s, o) })).filter(x => x.v != null);
      if (!liste.length) return null;
      const so = ppSinifOrtalamalari(liste);
      const soru = Math.max(...liste.map(x => sinavPuan(s, x.o).dersler[brans].n));
      return { s, soru, genel: liste.reduce((t, x) => t + x.v, 0) / liste.length, n: liste.length, liste, sinifMin: Math.min(...so), sinifMax: Math.max(...so) };
    })
    .filter(Boolean);
}
const PP_RENKLER = ['--g-1', '--g-2', '--g-3', '--g-4', '--g-5', '--g-6', '--g-7', '--g-8'];
/** Sınıf sınıf ortalamalar (mum grafiğin fitili için). */
function ppSinifOrtalamalari(liste) {
  const m = new Map();
  liste.forEach(({ o, v }) => { const l = m.get(o.sinifId) || []; l.push(v); m.set(o.sinifId, l); });
  return [...m.values()].map(l => l.reduce((t, v) => t + v, 0) / l.length);
}
let ppNoktaLejant = [];
const PP_GRAFIKLER = [['cizgi', 'Çizgi'], ['mum', 'Mum'], ['sutun', 'Sütun'], ['dagilim', 'Dağılım'], ['pasta', 'Pasta']];
/**
 * Personel grafiği. kurum: [{s, genel, liste, sinifMin, sinifMax}] (branşın bütün öğrencileri);
 * seriler: [{ad, renk, h}] (öğretmenler; h.sinavlar: [{s, kendi, fark, liste, sinifMin, sinifMax}]). Renk öğretmene bağlıdır.
 */
function ppSeriGrafik(kurum, seriler, kapGenislik) {
  const tip = PP.grafik;
  if (!kurum.length) return '<p class="muted">Henüz sınav sonucu yok.</p>';
  if (tip === 'pasta') return ppPasta(kurum, seriler);
  const W = Math.max(600, (kapGenislik || 800) - 44), H = 270, pl = 44, pr = 14, pt = 14, pb = 34;
  const idx = new Map(kurum.map((k, i) => [k.s.id, i]));
  const n = kurum.length, adim = (W - pl - pr) / n;
  const x = i => pl + adim * (i + .5);
  const tek = seriler.length === 1 ? seriler[0] : null;
  const noktalar = o => o.h.sinavlar.filter(z => idx.has(z.s.id)).map(z => [idx.get(z.s.id), z.kendi, z]);
  // değer aralığı
  let tum = [...kurum.map(k => k.genel), ...seriler.flatMap(o => o.h.sinavlar.map(z => z.kendi))];
  if (tip === 'mum') tum = tum.concat(tek ? tek.h.sinavlar.flatMap(z => [z.sinifMin, z.sinifMax]) : kurum.flatMap(k => [k.sinifMin, k.sinifMax]));
  if (tip === 'dagilim') tum = tum.concat(tek ? tek.h.sinavlar.flatMap(z => z.liste.map(q => q.v)) : kurum.flatMap(k => k.liste.map(q => q.v)));
  if (tip === 'sutun') tum.push(0);
  const enCokSoru = PP.olcu === 'oran' ? 0 : Math.max(0, ...kurum.map(k => k.soru));   // net: ölçek 0'dan soru sayısına kadar
  const ol = enCokSoru ? soruOlcegi(Math.min(...tum), enCokSoru) : olcek(Math.min(...tum), Math.max(...tum), 5, tip === 'sutun' && Math.min(...tum) >= 0);
  if (PP.olcu === 'oran') { ol.a = Math.max(0, ol.a); ol.b = Math.min(100, ol.b); ol.ticks = ol.ticks.filter(t => t >= ol.a && t <= ol.b); }
  const min = ol.a, max = ol.b;
  const y = v => pt + (H - pt - pb) * (1 - (v - min) / (max - min));
  const yol = pts => pts.map(([i, v], j) => `${j ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
  const baslik = (z, ad) => `${esc(ad)} · ${esc(z.s.ad)} (${tarihTr(z.s.tarih)})`;
  let s = `<div class="pp-kaydir"><svg class="pp-buyuk pp-brans-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Kurum ortalaması ve öğretmenlerin sınıflarının ortalaması">`;
  s += ol.ticks.map(v => { return `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" class="pp-izgara"/><text x="${pl - 6}" y="${y(v) + 4}" class="pp-eksen" text-anchor="end">${PP.olcu === 'oran' ? Math.round(v) : (Math.round(v * 10) / 10).toString().replace('.', ',')}</text>`; }).join('');
  const her = Math.max(1, Math.ceil(n * 52 / (W - pl - pr)));
  s += kurum.map((k, i) => i % her && i !== n - 1 ? '' : `<text x="${x(i)}" y="${H - 12}" class="pp-eksen" text-anchor="middle">${esc(tarihTr(k.s.tarih).slice(0, 5))}</text>`).join('');
  const kPts = kurum.map((k, i) => [i, k.genel]);
  const kurumCizgi = () => `<path d="${yol(kPts)}" class="pp-genel"/>` + kPts.map(([i, v]) => `<circle cx="${x(i)}" cy="${y(v)}" r="4" class="pp-n-genel"><title>${baslik(kurum[i], 'Kurum ortalaması')}: ${ppFmt(v)}</title></circle>`).join('');
  const seriCizgi = o => { const pts = noktalar(o); if (!pts.length) return '';
    return `<path d="${yol(pts)}" fill="none" stroke="var(${o.renk})" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>` +
      pts.map(([i, v, z]) => `<circle cx="${x(i)}" cy="${y(v)}" r="4.5" fill="var(${o.renk})" stroke="var(--g-surface)" stroke-width="2"><title>${baslik(z, o.p.ad)}
Sınıflarının ortalaması: ${ppFmt(v)} · Kuruma göre: ${ppFarkFmt(z.fark)}</title></circle>`).join(''); };
  if (tip === 'sutun') {
    const k = 1 + seriler.length, bw = Math.max(3, Math.min(30, (adim * .78 - (k - 1) * 2) / k)), taban = y(Math.min(Math.max(0, min), max));
    const cubuk = (xx, v, renk, ttl) => { const yy = y(v), ust = Math.min(yy, taban), h = Math.max(1, Math.abs(taban - yy)); return `<path d="${sutunYolu(xx, ust, bw, h, v >= 0)}" style="fill:${renk}"><title>${ttl}: ${ppFmt(v)}</title></path>`; };
    s += kurum.map((kk, i) => {
      const x0 = x(i) - (k * bw + (k - 1) * 2) / 2;
      let t = cubuk(x0, kk.genel, 'var(--g-axis)', baslik(kk, 'Kurum ortalaması'));
      seriler.forEach((o, j) => { const z = o.h.sinavlar.find(q => q.s.id === kk.s.id); if (z) t += cubuk(x0 + (j + 1) * (bw + 2), z.kendi, `var(${o.renk})`, baslik(z, o.p.ad)); });
      return t;
    }).join('');
  } else if (tip === 'mum') {
    // Tek öğretmen seçiliyse onun mumları, değilse kurumun: açılış önceki sınav, kapanış bu sınav; fitil sınıfların en düşük–en yüksek ortalaması.
    const kaynak = tek ? noktalar(tek).map(([i, v, z]) => ({ i, v, lo: z.sinifMin, hi: z.sinifMax, z })) : kurum.map((kk, i) => ({ i, v: kk.genel, lo: kk.sinifMin, hi: kk.sinifMax, z: kk }));
    const bw = Math.max(4, Math.min(24, adim * .45));
    s += kaynak.map((m, j) => {
      const acilis = j ? kaynak[j - 1].v : m.v, up = m.v >= acilis, renk = up ? 'var(--g-up)' : 'var(--g-down)';
      const hi = Math.max(m.hi, acilis, m.v), lo = Math.min(m.lo, acilis, m.v), y1 = y(Math.max(acilis, m.v)), y2 = y(Math.min(acilis, m.v));
      return GRAFIK.mum({ cx: x(m.i), bw, renk, yYuksek: y(hi), yDusuk: y(lo), yUst: y1, yAlt: y2,
        baslik: `${baslik(m.z, tek ? tek.p.ad : 'Kurum')}\nAçılış ${ppFmt(acilis)} · Kapanış ${ppFmt(m.v)} · Sınıfların en yükseği ${ppFmt(m.hi)} · en düşüğü ${ppFmt(m.lo)}` });
    }).join('');
    if (tek) s += kurumCizgi(); else seriler.forEach(o => { s += seriCizgi(o); });
  } else if (tip === 'dagilim') {
    // Nokta grafiği: her nokta bir öğrencinin (ya da bir sınıfın) o sınavdaki sonucu; renk sınıfa göre. Çizgiler ortalamalar, kesikli gri eğilim.
    const kaynak = tek ? tek.h.sinavlar.filter(z => idx.has(z.s.id)).map(z => [idx.get(z.s.id), z.liste, z.s]) : kurum.map((kk, i) => [i, kk.liste, kk.s]);
    const nk = [];
    kaynak.forEach(([i, l, sv]) => {
      if (PP.nokta === 'sinif') {
        const m = new Map(); l.forEach(q => { const k = q.o.sinifId; m.set(k, [...(m.get(k) || []), q.v]); });
        m.forEach((vs, cid) => nk.push({ i, v: vs.reduce((t, v) => t + v, 0) / vs.length, grup: sinifEtiket(sinifBul(cid)), kay: cid, baslik: `${sinifEtiket(sinifBul(cid))} · ${vs.length} öğrenci\n${sv.ad} · ${tarihTr(sv.tarih)}` }));
      } else l.forEach(q => nk.push({ i, v: q.v, grup: sinifEtiket(sinifBul(q.o.sinifId)), kay: q.o.id, baslik: `${adSoyad(q.o)} (${sinifEtiket(sinifBul(q.o.sinifId))})\n${sv.ad} · ${tarihTr(sv.tarih)}` }));
    });
    const { renk, lejant } = noktaRenkleri(nk);
    ppNoktaLejant = lejant;
    const yayil = Math.min(adim * .5, 30), r = PP.nokta === 'sinif' ? 6.5 : 4.5;
    s += nk.map(q => GRAFIK.nokta({ cx: (x(q.i) + (kaydirma(q.kay) - .5) * yayil).toFixed(1), cy: y(q.v).toFixed(1), r, renk: renk.get(q.grup), opacity: '.72', baslik: `${esc(q.baslik)}\n${ppFmt(q.v)}` })).join('');
    const e = egilim(nk.map(q => ({ x: q.i, y: q.v })));
    if (e && n > 1) s += GRAFIK.egilimCizgi({ x1: x(0), y1: y(e.a), x2: x(n - 1), y2: y(e.a + e.b * (n - 1)), opacity: '.8' });
    s += kurumCizgi(); seriler.forEach(o => { s += seriCizgi(o); });
  } else {
    s += kurumCizgi(); seriler.forEach(o => { s += seriCizgi(o); });
  }
  s += '</svg></div>';
  const lj = [];
  if (tip === 'mum') lj.push('<span><i class="pp-kutu" style="background:var(--g-up)"></i>Yükseliş</span><span><i class="pp-kutu lj-dus" style="background:var(--g-down)"></i>Düşüş</span>');
  if (tip === 'sutun') lj.push('<span><i class="pp-kutu" style="background:var(--g-axis)"></i>Kurum ortalaması</span>');
  else if (tip !== 'mum' || tek) lj.push('<span><i class="pp-g"></i>Kurum ortalaması</span>');
  if (tip === 'dagilim') { lj.push(`<span class="muted">${PP.nokta === 'sinif' ? 'Bir sınıfın bir sınav ortalaması' : 'Bir öğrencinin bir sınavı'} · renkler: sınıf</span>`); ppNoktaLejant.forEach(([g, rk]) => lj.push(`<span><i class="pp-nokta" style="background:${rk};opacity:.8"></i>${esc(g)}</span>`)); lj.push('<span><i class="pp-g" style="border-top-color:var(--g-ink2);opacity:.7"></i>Eğilim (genel yön)</span>'); }
  if (!(tip === 'mum' && tek)) seriler.forEach(o => lj.push(`<span><i ${tip === 'sutun' ? 'class="pp-kutu" style="background' : 'style="border-top-color'}:var(${o.renk})"></i>${esc(o.p.ad)}</span>`));
  else lj.push(`<span>Mumlar: ${esc(tek.p.ad)}</span>`);
  const aciklama = { cizgi: 'Kesikli çizgi kurum ortalaması, renkli çizgiler öğretmenlerin derse girdiği sınıfların ortalaması.',
    mum: tek ? 'Her mum bir sınav: öğretmenin sınıflarının ortalaması bir önceki sınava göre yükseldiyse yeşil, düştüyse kırmızı. Fitil, sınıflarından en düşük ve en yüksek ortalamayı gösterir.' : 'Her mum bir sınav: kurum ortalaması bir önceki sınava göre yükseldiyse yeşil, düştüyse kırmızı. Fitil, sınıfların en düşük ve en yüksek ortalamasını gösterir.',
    sutun: 'Gri sütun kurum ortalaması, renkli sütunlar öğretmenlerin sınıflarının ortalaması.',
    dagilim: `Her nokta ${PP.nokta === 'sinif' ? 'bir sınıfın o sınavdaki ortalamasıdır' : 'bir öğrencinin o sınavdaki sonucudur'} (${tek ? 'öğretmenin sınıfları' : 'branşın bütün sınıfları'}); renkler sınıfı gösterir. Çizgiler ortalamalardan geçer; kesikli gri çizgi bütün noktaların genel yönüdür.` }[tip];
  return `<div class="pp-lejant">${lj.join('')}</div>${s}<p class="muted small">${aciklama}${enCokSoru ? ` Dikey eksende net vardır, en üst çizgi soru sayısıdır (${enCokSoru}).` : ''} Noktaların ve sütunların üstüne gelince sınav ve değer yazar.</p>`;
}
/** Pasta: son sınavda başarı seviyeleri ve kuruma göre durum. */
function ppPasta(kurum, seriler) {
  const tek = seriler.length === 1 ? seriler[0] : null;
  const son = kurum[kurum.length - 1];
  const A = S.ayarlar;
  const oranlar = (s, ogrler) => ogrler.map(o => sinavPuan(s, o)?.dersler[tek?.p.brans || PP.brans]).filter(x => x && x.n).map(x => x.oran);
  const zSon = tek ? tek.h.sinavlar[tek.h.sinavlar.length - 1] : null;
  const sv = { eksik: 0, orta: 0, iyi: 0 };
  oranlar(zSon ? zSon.s : son.s, (zSon ? zSon.liste : son.liste).map(q => q.o)).forEach(v => { sv[v < A.esikEksik ? 'eksik' : v < A.esikIyi ? 'orta' : 'iyi']++; });
  const p1 = pastaHtml(`Başarı seviyeleri · ${esc((zSon || son).s.ad)}`, [
    { ad: `İyi (%${A.esikIyi} ve üstü)`, v: sv.iyi, renk: 'var(--g-up)' },
    { ad: 'Geliştirilmeli', v: sv.orta, renk: 'var(--g-4)' },
    { ad: `Eksik (%${A.esikEksik} altı)`, v: sv.eksik, renk: 'var(--g-down)' },
  ], 'adet', 'öğrenci');
  const say = { ust: 0, orta: 0, alt: 0 };
  if (tek) tek.h.sinavlar.forEach(z => { const k = ppDurum(z.fark).k; if (say[k] != null) say[k]++; });
  else seriler.forEach(o => { const z = o.h.sinavlar[o.h.sinavlar.length - 1]; if (z) { const k = ppDurum(z.fark).k; if (say[k] != null) say[k]++; } });
  const p2 = pastaHtml(tek ? 'Sınavlarda kuruma göre' : 'Öğretmenler kuruma göre (son sınavları)', [
    { ad: 'Ortalamanın üstünde', v: say.ust, renk: 'var(--g-up)' },
    { ad: 'Ortalama düzeyinde', v: say.orta, renk: 'var(--g-axis)' },
    { ad: 'Ortalamanın altında', v: say.alt, renk: 'var(--g-down)' },
  ], 'adet', tek ? 'sınav' : 'öğretmen');
  return `<div class="pasta-izgara">${p1}${seriler.length ? p2 : ''}</div><p class="muted small">Başarı seviyeleri Ayarlar’daki başarı sınırlarıyla, ${tek ? 'öğretmenin sınıflarındaki öğrencilerden' : 'branşın bütün öğrencilerinden'} hesaplanır.</p>`;
}
function ppBransCiz(veri) {
  const el = $('#ppBransKart');
  if (!PP.brans) { el.innerHTML = ''; return; }
  const kurum = ppBransHesap(PP.brans);
  const tumOgr = S.personel.filter(p => p.brans === PP.brans).sort((x, y) => cmpTr(x.ad, y.ad));
  const renk = new Map(tumOgr.map((p, i) => [p.id, PP_RENKLER[i % PP_RENKLER.length]]));
  const ogretmenler = veri.filter(v => v.p.brans === PP.brans && v.h.sinavlar.length && (!PP.ogretmen || v.p.id === PP.ogretmen)).map(v => ({ ...v, renk: renk.get(v.p.id) }));
  const ilk = kurum[0], son = kurum[kurum.length - 1];
  const deg = kurum.length > 1 ? son.genel - ilk.genel : null;
  const enIyi = veri.filter(v => v.p.brans === PP.brans && v.son).sort((x, y) => y.son.fark - x.son.fark)[0];
  const kpi = (r, ad, v, alt) => `<div class="an-kpi" style="--k:var(${r})"><div><span>${ad}</span><b>${v}</b><small>${alt}</small></div></div>`;
  el.innerHTML = `<div class="card"><div class="kaynak-baslik"><h2>${esc(PP.brans)} · branş performansı</h2></div>
    <div class="an-kpiler">
      ${kpi('--m-personel', 'Kurum ortalaması', son ? ppFmt(son.genel) : '—', son ? `son sınav: ${esc(son.s.ad)}` : 'sonuç yok')}
      ${kpi(deg == null ? '--g-1' : deg >= 0 ? '--g-up' : '--g-down', 'İlk sınavdan bu yana', deg == null ? '—' : ppFarkFmt(deg), deg == null ? 'en az iki sınav gerekir' : `${kurum.length} sınavda kurumun değişimi`)}
      ${kpi('--g-1', 'Branşın öğretmenleri', tumOgr.length, tumOgr.length ? `${veri.filter(v => v.p.brans === PP.brans && v.son).length} öğretmenin sonucu var` : '“Personel ekle” ile ekleyin')}
      ${kpi('--g-up', 'Kuruma göre en yüksek', enIyi ? esc(enIyi.p.ad) : '—', enIyi ? `son sınavda ${ppFarkFmt(enIyi.son.fark)}` : 'sonuç yok')}
    </div>
    ${ppSeriGrafik(kurum, ogretmenler, el.clientWidth)}</div>`;
}
function cizPersonel() {
  GRAFIK.goruldu();
  personelYukle();
  if (S.ayarlar.ppGrafik && PP_GRAFIKLER.some(g => g[0] === S.ayarlar.ppGrafik)) PP.grafik = S.ayarlar.ppGrafik;
  const branslar = [...new Set([...ppDersler(), ...S.personel.map(p => p.brans).filter(Boolean)])].sort(cmpTr);
  if (PP.brans && !branslar.includes(PP.brans)) PP.brans = '';
  $('#ppBrans').innerHTML = opt('', 'Bütün branşlar', !PP.brans) + branslar.map(b => opt(b, `${b}${S.personel.some(p => p.brans === b) ? ` (${S.personel.filter(p => p.brans === b).length} öğretmen)` : ''}`, PP.brans === b)).join('');
  const ogrListe = S.personel.filter(p => !PP.brans || p.brans === PP.brans).sort((x, y) => cmpTr(x.ad, y.ad));
  if (PP.ogretmen && !ogrListe.some(p => p.id === PP.ogretmen)) PP.ogretmen = '';
  $('#ppOgretmen').innerHTML = opt('', PP.brans ? `Bütün ${PP.brans} öğretmenleri` : 'Bütün öğretmenler', !PP.ogretmen) + ogrListe.map(p => opt(p.id, p.ad + (PP.brans || !p.brans ? '' : ` (${p.brans})`), PP.ogretmen === p.id)).join('');
  if (PP.ogretmen) PP.sec = PP.ogretmen;
  const turler = SINAV_TURLERI.filter(t => S.sinavlar.some(s => sinavTuru(s) === t && S.sonuclar[s.id]));
  if (PP.tur && !turler.includes(PP.tur)) PP.tur = '';
  $('#ppTur').innerHTML = opt('', 'Bütün türler', !PP.tur) + turler.map(t => opt(t, t, PP.tur === t)).join('');
  $$('#ppOlcu [data-olcu]').forEach(b => b.classList.toggle('active', b.dataset.olcu === PP.olcu));
  $$('#ppGrafik [data-pp-grafik]').forEach(b => b.classList.toggle('active', b.dataset.ppGrafik === PP.grafik));
  $('#ppNoktaKutu').hidden = PP.grafik !== 'dagilim';
  $$('#ppNokta [data-pp-nokta]').forEach(b => b.classList.toggle('active', b.dataset.ppNokta === PP.nokta));
  if (Sistemler.ciz('personel')) return;
  const veriTum = S.personel.map(p => { const h = ppHesap(p); const son = h.sinavlar[h.sinavlar.length - 1], ilk = h.sinavlar[0]; return { p, h, son, gelisim: h.sinavlar.length > 1 ? son.fark - ilk.fark : null }; });
  const veri = veriTum.filter(v => (!PP.brans || v.p.brans === PP.brans) && (!PP.ogretmen || v.p.id === PP.ogretmen));
  ppBransCiz(veriTum);
  const analizli = veri.filter(v => v.son);
  const ust = analizli.filter(v => ppDurum(v.son.fark).k === 'ust').length, alt = analizli.filter(v => ppDurum(v.son.fark).k === 'alt').length;
  const crmSay = id => S.crm.filter(c => c.sorumlu === id && c.durum !== 'Çözüldü').length;
  $('#ppKpi').innerHTML = [
    ['--m-personel', PP.brans ? `${PP.brans} öğretmeni` : 'Personel', veri.length, PP.brans || PP.ogretmen ? 'seçime uyan personel' : 'kayıtlı personel'],
    ['--g-1', 'Analize giren', analizli.length, 'branşı ve sınıfı olan, sonucu bulunan öğretmen'],
    ['--g-up', 'Ortalamanın üstünde', ust, `kurum ortalamasından en az ${ppFarkFmt(ppEsik()).replace('+', '')} yüksek`],
    ['--g-down', 'Ortalamanın altında', alt, `kurum ortalamasından en az ${ppFarkFmt(ppEsik()).replace('+', '')} düşük`],
  ].map(([r, a, v, s]) => `<div class="an-kpi" style="--k:var(${r})"><div><span>${a}</span><b>${v}</b><small>${s}</small></div></div>`).join('');
  if (S.personel.length && !veri.length) { $('#ppListe').innerHTML = `<div class="card"><p class="muted">${PP.brans ? `${esc(PP.brans)} branşında personel yok. “Personel ekle” ile ekleyebilirsiniz; branş kendiliğinden seçili gelir.` : 'Seçime uyan personel yok.'}</p></div>`; $('#ppDetay').innerHTML = ''; return; }
  if (!S.personel.length) {
    $('#ppListe').innerHTML = `<div class="card bos-durum"><h3>Henüz personel yok</h3><p class="muted">“Personel ekle” ile öğretmenlerinizi ekleyin; branşını ve girdiği sınıfları seçin. Program, deneme sonuçlarından her öğretmenin sınıflarını kurum ortalamasıyla karşılaştırır.</p></div>`;
    $('#ppDetay').innerHTML = ''; return;
  }
  const sinifYazi = p => { const l = (p.siniflar || []).map(sinifBul).filter(Boolean).sort(sinifSirala).map(c => sinifAdi(c, true).split(' · ')[0]); return l.length ? esc(l.slice(0, 4).join(', ')) + (l.length > 4 ? ` +${l.length - 4}` : '') : '<span class="muted">—</span>'; };
  siraUygula('personel', veri);
  siralaYerlestir('personel', '#ppListe');
  $('#ppListe').innerHTML = `<div class="card"><div class="tablewrap"><table class="pp-tablo">
    <tr><th>Personel</th><th>Nitelik / branş</th><th>Sınıfları</th><th class="sag">Öğrenci</th><th>Son sınav</th><th class="sag">Sınıflarının ort.</th><th class="sag">Kurum ort.</th><th>Kuruma göre</th><th>Gelişim</th><th>Seyir</th><th class="sag">Toplam</th><th class="sag">Açık talep</th><th></th></tr>
    ${veri.map(({ p, h, son, gelisim }) => {
      const d = ppDurum(son?.fark);
      const ogrt = ppOgretmenMi(p);
      const neden = !ogrt ? `${esc(p.nitelik || '')} · ders performansı yok` : !p.brans ? 'Branş seçilmemiş' : !(p.siniflar || []).length ? 'Sınıf seçilmemiş' : !h.ogr ? 'Sınıflarında öğrenci yok' : 'Bu derste sonuç yok';
      const toplam = ppToplamPuan(p, h), te = ppEtiket(toplam);
      return `<tr class="pp-satir ${PP.sec === p.id ? 'sel' : ''}" data-pp="${p.id}" tabindex="0">
      <td><b>${esc(p.ad)}</b>${p.tel ? `<br><span class="small muted">${esc(p.tel)}</span>` : ''}</td>
      <td>${esc(p.nitelik || p.gorev || '')}${p.brans ? `<br><span class="small muted">${esc(p.brans)}</span>` : ''}</td>
      <td class="small">${sinifYazi(p)}</td><td class="sag">${h.ogr || '—'}</td>
      ${son ? `<td class="small">${esc(son.s.ad)}<br><span class="muted">${tarihTr(son.s.tarih)}</span></td><td class="sag"><b>${ppFmt(son.kendi)}</b></td><td class="sag">${ppFmt(son.genel)}</td>
      <td><span class="pp-durum ${d.k}"><i aria-hidden="true">${d.ikon}</i>${ppFarkFmt(son.fark)}</span><br><span class="small muted">${d.ad}</span></td>
      <td>${gelisim == null ? '<span class="muted small">En az iki sınav gerekir</span>' : `<span class="pp-gel ${gelisim > 0 ? 'ust' : gelisim < 0 ? 'alt' : ''}">${gelisim > 0 ? '↑' : gelisim < 0 ? '↓' : '→'} ${ppFarkFmt(gelisim)}</span>`}</td>
      <td>${ppGrafik(h.sinavlar.slice(-8))}</td>`
      : `<td colspan="6" class="muted small">${neden}</td>`}
      <td class="sag">${toplam == null ? '<span class="muted">—</span>' : `<span class="pp-rozet ${te.k}">${Math.round(toplam)}</span><br><span class="small muted">${te.ad}</span>`}</td>
      <td class="sag">${crmSay(p.id) || '—'}</td>
      <td class="pp-eylem"><button type="button" class="btn small" data-pp-duz="${p.id}">Düzenle</button><button type="button" class="sil-x" data-pp-sil="${p.id}" title="Sil" aria-label="${esc(p.ad)} kaydını sil">×</button></td></tr>`;
    }).join('')}</table></div>
    <p class="muted small">Bir satıra tıklayınca öğretmenin sınavlara göre sonuçları açılır. “Kuruma göre”: öğretmenin sınıflarındaki öğrencilerin ortalaması ile aynı sınava giren bütün öğrencilerin ortalaması arasındaki fark. “Gelişim”: bu farkın ilk sınavdan son sınava değişimi (sınavların zorluğu farklı olsa da karşılaştırılabilir).</p></div>`;
  ppDetayCiz();
}
/** Küçük 0–100 puan rozeti (etikete göre renklenir). */
const ppRozetHtml = v => `<span class="pp-rozet ${ppEtiket(v).k}">${v == null ? '—' : Math.round(v)}</span>`;
/** Ders performansı sekmesinin içeriği (sınav-tabanlı). */
function ppDersSekmeHtml(p, h) {
  if (!ppOgretmenMi(p)) return '<p class="muted">Ders performansı yalnızca öğretmen niteliğindeki personele uygulanır.</p>';
  if (!p.brans) return '<p class="muted">Önce “Düzenle” ile bu öğretmenin branşını seçin.</p>';
  const dersP = ppDersPuan(h);
  const bas = `<div class="pp-sekme-ozet"><div>Ders performansı puanı ${ppRozetHtml(dersP)}</div><span class="muted small">Son sınavda sınıflarının kurum ortalamasına göre durumundan hesaplanır (50 = ortalama düzeyi).</span></div>`;
  if (!h.sinavlar.length) return bas + '<p class="muted">Bu öğretmenin branşında ve sınıflarında henüz sınav sonucu yok.</p>';
  return bas + `${PP.ogretmen === p.id ? '' : ppSeriGrafik(ppBransHesap(p.brans), [{ p, h, renk: '--m-personel' }], $('#ppDetay').clientWidth)}
    <div class="tablewrap"><table><tr><th>Sınav</th><th>Tarih</th><th class="sag">Öğrenci</th><th class="sag">Sınıflarının ort.</th><th class="sag">Kurum ort.</th><th>Kuruma göre</th></tr>
    ${h.sinavlar.slice().reverse().map(x => { const d = ppDurum(x.fark); return `<tr><td>${esc(x.s.ad)}</td><td>${tarihTr(x.s.tarih)}</td><td class="sag">${x.n}</td><td class="sag"><b>${ppFmt(x.kendi)}</b></td><td class="sag">${ppFmt(x.genel)}</td><td><span class="pp-durum ${d.k}"><i aria-hidden="true">${d.ikon}</i>${ppFarkFmt(x.fark)}</span></td></tr>`; }).join('')}</table></div>`;
}
/** Saha performansı sekmesi: ölçütleri elle 1–5 puanlama + not. */
function ppSahaSekmeHtml(p) {
  const sahaP = ppSahaPuan(p);
  return `<div class="pp-sekme-ozet"><div>Saha performansı puanı ${ppRozetHtml(sahaP)}</div><span class="muted small">Ölçütleri 1 (zayıf) – 5 (çok iyi) arasında puanlayın; puan anında kaydedilir.</span></div>
    <div class="pp-saha">${PP_SAHA_KRITER.map(([k, ad, ac]) => { const cur = +((p.saha || {})[k] || 0);
      return `<div class="pp-kriter"><div class="pp-kriter-ad"><b>${esc(ad)}</b><span class="muted small">${esc(ac)}</span></div>
        <div class="pp-puanlar" role="group" aria-label="${esc(ad)}">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="pp-pbtn ${cur >= n ? 'dolu' : ''} ${cur === n ? 'sec' : ''}" data-pp-saha="${k}" data-pp-saha-v="${n}" aria-label="${n} puan" aria-pressed="${cur === n}">${n}</button>`).join('')}
          <button type="button" class="pp-ptemiz ${cur ? '' : 'pasif'}" data-pp-saha="${k}" data-pp-saha-v="0" title="Temizle" aria-label="Puanı temizle">×</button></div></div>`;
    }).join('')}</div>
    <label class="pp-not">Değerlendirme notu (isteğe bağlı)<textarea data-pp-sahanot rows="3" maxlength="500" placeholder="Gözlemler, güçlü yönler, geliştirilecek alanlar…">${esc(p.sahaNot || '')}</textarea></label>`;
}
/** Ders gözlemi sekmesi: rubrikli gözlem kayıtları (en yenisi üstte). */
function ppGozlemSekmeHtml(p) {
  const gp = ppGozlemPuan(p);
  const l = (p.gozlemler || []).slice().sort((x, y) => cmpTr(y.tarih || '', x.tarih || ''));
  const ozet = `<div class="pp-sekme-ozet"><div>Gözlem puanı ${ppRozetHtml(gp)}</div><span class="muted small">Son 3 gözlemin ortalaması. Ölçütler: 1 Geliştirilmeli · 2 Yeterli · 3 İyi · 4 Örnek.</span>
    <button type="button" class="btn small primary" data-pp-gozlem-ekle>+ Gözlem ekle</button></div>`;
  if (!l.length) return ozet + '<p class="muted">Henüz ders gözlemi yok. Derse girip gözlem yaptığınızda “Gözlem ekle” ile kaydedin; güçlü yönleri ve gelişim önerisini yazın.</p>';
  // ölçüt bazında son gözlem ile ilk gözlem karşılaştırması
  const ilk = l[l.length - 1], son = l[0];
  return ozet + `<div class="tablewrap"><table class="pp-gozlem-tablo"><tr><th>Tarih</th><th>Gözlemci</th>${PP_GOZLEM_KRITER.map(([, ad]) => `<th class="orta">${esc(ad)}</th>`).join('')}<th class="sag">Puan</th><th></th></tr>
    ${l.map(g => `<tr><td>${tarihTr(g.tarih)}</td><td>${esc(personelBul(g.gozlemci)?.ad || g.gozlemciAd || '—')}</td>
      ${PP_GOZLEM_KRITER.map(([k]) => { const v = +((g.puan || {})[k] || 0); return `<td class="orta">${v ? `<span class="pp-seviye s${v}" title="${PP_GOZLEM_SEVIYE[v]}">${v}</span>` : '<span class="muted">—</span>'}</td>`; }).join('')}
      <td class="sag">${ppRozetHtml(ppGozlemTekPuan(g))}</td>
      <td class="pp-eylem"><button type="button" class="btn small" data-pp-gozlem-duz="${g.id}">Aç</button><button type="button" class="sil-x" data-pp-gozlem-sil="${g.id}" title="Sil" aria-label="Gözlemi sil">×</button></td></tr>
      ${g.guclu || g.gelisim ? `<tr class="pp-gozlem-not"><td colspan="${PP_GOZLEM_KRITER.length + 4}">${g.guclu ? `<span><b>Güçlü yön:</b> ${esc(g.guclu)}</span>` : ''}${g.gelisim ? `<span><b>Gelişim önerisi:</b> ${esc(g.gelisim)}</span>` : ''}</td></tr>` : ''}`).join('')}
    </table></div>
    ${l.length > 1 ? `<p class="small"><b>İlk gözlemden bu yana:</b> ${PP_GOZLEM_KRITER.map(([k, ad]) => { const d = (+(son.puan || {})[k] || 0) - (+(ilk.puan || {})[k] || 0); return (son.puan || {})[k] && (ilk.puan || {})[k] ? `<span class="pp-gel ${d > 0 ? 'ust' : d < 0 ? 'alt' : ''}">${esc(ad)} ${d > 0 ? '↑' : d < 0 ? '↓' : '→'}</span>` : ''; }).filter(Boolean).join(' · ') || '—'}</p>` : ''}`;
}
function ppGozlemDialog(p, g) {
  const yeni = !g;
  const v = g || { tarih: bugun(), gozlemci: '', puan: {}, guclu: '', gelisim: '' };
  const gozlemciler = S.personel.filter(x => x.id !== p.id).sort((a, b) => cmpTr(a.ad, b.ad));
  dialogAc(yeni ? `Ders gözlemi ekle · ${p.ad}` : `Ders gözlemi · ${p.ad}`, `<div class="form-grid">
      <label>Tarih<input type="date" id="ppgTarih" value="${esc(v.tarih || bugun())}"></label>
      <label>Gözlemci<select id="ppgGozlemci">${opt('', '— seçin —', !v.gozlemci)}${gozlemciler.map(x => opt(x.id, `${x.ad} (${x.nitelik || ''})`, x.id === v.gozlemci)).join('')}</select></label>
    </div>
    <div class="pp-saha">${PP_GOZLEM_KRITER.map(([k, ad, ac]) => { const cur = +((v.puan || {})[k] || 0);
      return `<div class="pp-kriter"><div class="pp-kriter-ad"><b>${esc(ad)}</b><span class="muted small">${esc(ac)}</span></div>
        <div class="pp-puanlar ppg-puan" role="radiogroup" aria-label="${esc(ad)}" data-k="${k}">${[1, 2, 3, 4].map(n => `<button type="button" class="pp-pbtn ppg-btn ${cur === n ? 'sec dolu' : ''}" data-v="${n}" title="${PP_GOZLEM_SEVIYE[n]}" aria-pressed="${cur === n}">${n}</button>`).join('')}</div></div>`; }).join('')}</div>
    <p class="muted small">1 Geliştirilmeli · 2 Yeterli · 3 İyi · 4 Örnek</p>
    <label class="crm-tam">Güçlü yönler<textarea id="ppgGuclu" rows="2" maxlength="500">${esc(v.guclu || '')}</textarea></label>
    <label class="crm-tam">Gelişim önerisi<textarea id="ppgGelisim" rows="2" maxlength="500">${esc(v.gelisim || '')}</textarea></label>`, [
    { ad: 'Vazgeç' },
    { ad: yeni ? 'Ekle' : 'Kaydet', primary: true, tikla: () => {
      const puan = {};
      $$('#dlg .ppg-puan').forEach(gr => { const b = gr.querySelector('.ppg-btn.sec'); if (b) puan[gr.dataset.k] = +b.dataset.v; });
      if (!Object.keys(puan).length) { toast('En az bir ölçütü puanlayın.'); return false; }
      const yv = { tarih: $('#ppgTarih').value || bugun(), gozlemci: $('#ppgGozlemci').value, puan, guclu: $('#ppgGuclu').value.trim(), gelisim: $('#ppgGelisim').value.trim() };
      if (yeni) (p.gozlemler ||= []).push({ id: uid(), ...yv }); else Object.assign(g, yv);
      kaydet(); cizPersonel(); toast(yeni ? 'Ders gözlemi eklendi.' : 'Gözlem kaydedildi.');
    } },
  ]);
  $('#dlg').querySelectorAll('.ppg-puan').forEach(gr => gr.addEventListener('click', e => {
    const b = e.target.closest('.ppg-btn'); if (!b) return;
    const ac = !b.classList.contains('sec');
    gr.querySelectorAll('.ppg-btn').forEach(x => { x.classList.remove('sec', 'dolu'); x.setAttribute('aria-pressed', 'false'); });
    if (ac) { b.classList.add('sec', 'dolu'); b.setAttribute('aria-pressed', 'true'); }
  }));
}
/** Hedefler sekmesi: gelişim planı (hedef, son tarih, durum). */
function ppHedefSekmeHtml(p) {
  const l = (p.hedefler || []).slice().sort((x, y) => (x.durum === 'Tamamlandı') - (y.durum === 'Tamamlandı') || cmpTr(x.termin || '9999', y.termin || '9999'));
  const oran = ppHedefOran(p);
  const gec = h => h.durum === 'Devam ediyor' && h.termin && h.termin < bugun();
  return `<div class="pp-sekme-ozet"><div>Tamamlanan hedef <span class="pp-rozet ${oran == null ? '' : oran >= 70 ? 'cokiyi' : oran >= 40 ? 'orta' : 'dusuk'}">${oran == null ? '—' : '%' + Math.round(oran)}</span></div>
      <span class="muted small">Değerlendirme görüşmesinde birlikte belirlenen, son tarihi olan gelişim hedefleri. Ertelenenler orana girmez.</span></div>
    <div class="pp-hedef-ekle"><input id="ppHedefMetin" maxlength="200" placeholder="Yeni hedef (ör. Her ünite sonunda kazanım testi uygulamak)"><input type="date" id="ppHedefTermin" aria-label="Son tarih"><button type="button" class="btn small primary" data-pp-hedef-ekle>+ Hedef ekle</button></div>
    ${l.length ? `<ul class="pp-hedefler">${l.map(h => `<li class="${h.durum === 'Tamamlandı' ? 'bitti' : ''} ${gec(h) ? 'gecikti' : ''}">
        <label class="cb"><input type="checkbox" data-pp-hedef-tamam="${h.id}" ${h.durum === 'Tamamlandı' ? 'checked' : ''}> <span>${esc(h.metin)}</span></label>
        <span class="small muted">${h.termin ? `Son tarih: ${tarihTr(h.termin)}${gec(h) ? ' <b class="crm-gec">(geçti)</b>' : ''}` : 'Son tarih yok'}</span>
        <select data-pp-hedef-durum="${h.id}" aria-label="Durum">${PP_HEDEF_DURUM.map(d => opt(d, d, d === h.durum)).join('')}</select>
        <button type="button" class="sil-x" data-pp-hedef-sil="${h.id}" title="Sil" aria-label="Hedefi sil">×</button></li>`).join('')}</ul>`
      : '<p class="muted">Henüz hedef yok.</p>'}`;
}
/** Toplam performans sekmesi: ders + gözlem + saha birleşimi; hedef ve destek katkısı bilgi olarak. */
function ppToplamSekmeHtml(p, h) {
  const ogrt = ppOgretmenMi(p), dersP = ogrt ? ppDersPuan(h) : null, gozP = ogrt ? ppGozlemPuan(p) : null, sahaP = ppSahaPuan(p), toplam = ppToplamPuan(p, h), te = ppEtiket(toplam);
  const hed = ppHedefOran(p), dk = ppDestekKatki(p);
  return `<div class="pp-toplam">
      <div class="pp-skor-buyuk ${te.k}"><b>${ppPuanFmt(toplam)}</b><span>${te.ad}</span></div>
      <div class="pp-skor-kalemler">
        ${ogrt ? `<div class="pp-skor-kalem"><span>Ders performansı</span>${ppRozetHtml(dersP)}</div><div class="pp-skor-kalem"><span>Ders gözlemi</span>${ppRozetHtml(gozP)}</div><div class="pp-skor-kalem"><span>Öğrenci anketi</span>${ppRozetHtml(ppAnketPuan(p))}</div>` : ''}
        <div class="pp-skor-kalem"><span>Saha performansı</span>${ppRozetHtml(sahaP)}</div>
        <div class="pp-skor-kalem bilgi"><span>Hedef tamamlama</span><b>${hed == null ? '—' : '%' + Math.round(hed)}</b></div>
        <div class="pp-skor-kalem bilgi"><span>Destek kayıtları</span><b>${dk.toplam ? `${dk.cozulen}/${dk.toplam} çözüldü` : '—'}</b>${dk.sure != null ? `<small>ort. ${fmt(dk.sure, 1)} gün</small>` : ''}${dk.gecikti ? `<small class="crm-gec">${dk.gecikti} gecikmiş takip</small>` : ''}</div>
      </div></div>
    <p class="muted small">${ogrt ? 'Toplam performans = ders performansı, ders gözlemi, saha performansı ve öğrenci anketinden puanı olanların eşit ağırlıklı ortalamasıdır.' : `${esc(p.nitelik || 'Bu nitelik')} için ders performansı ve ders gözlemi uygulanmaz; toplam performans saha performansına eşittir.`} Hedef tamamlama ve destek kayıtları puana girmez, değerlendirme görüşmesi için bilgi olarak gösterilir. Değerlendirme etiketi: 85+ Çok iyi · 70+ İyi · 50+ Orta · altı Geliştirilmeli.</p>
    ${p.sahaNot ? `<div class="pp-not-goster"><b>Değerlendirme notu</b><p>${esc(p.sahaNot)}</p></div>` : ''}`;
}
function ppDetayCiz() {
  const p = personelBul(PP.sec);
  if (!p) { $('#ppDetay').innerHTML = ''; return; }
  const h = ppHesap(p), ogrt = ppOgretmenMi(p);
  let sekme = PP.sekme || 'ders';
  if (sekme === 'ders' && !ogrt) sekme = 'saha';
  if (sekme === 'gozlem' && !ogrt) sekme = 'saha';
  const sekmeler = [['ders', 'Ders performansı', ogrt], ['gozlem', 'Ders gözlemi', ogrt], ['saha', 'Saha performansı', true], ['hedef', 'Hedefler', true], ['toplam', 'Toplam performans', true]];
  const icerik = sekme === 'saha' ? ppSahaSekmeHtml(p) : sekme === 'gozlem' ? ppGozlemSekmeHtml(p) : sekme === 'hedef' ? ppHedefSekmeHtml(p) : sekme === 'toplam' ? ppToplamSekmeHtml(p, h) : ppDersSekmeHtml(p, h);
  $('#ppDetay').innerHTML = `<div class="card"><div class="kaynak-baslik"><h2>${esc(p.ad)} · <span class="muted">${esc(p.nitelik || 'Personel')}${ogrt && p.brans ? ' · ' + esc(p.brans) : ''}</span></h2><button type="button" class="btn small" data-pp-kapat>Kapat</button></div>
    <div class="pp-sekmeler" role="tablist">${sekmeler.map(([k, ad, akt]) => `<button type="button" role="tab" class="pp-sekme ${sekme === k ? 'active' : ''}" data-pp-sekme="${k}" ${akt ? '' : 'disabled title="Yalnızca öğretmen"'} aria-selected="${sekme === k}">${ad}</button>`).join('')}</div>
    <div class="pp-sekme-icerik">${icerik}</div></div>`;
}
function personelDialog(p) {
  const yeni = !p;
  const v = p || { ad: '', nitelik: 'Öğretmen', brans: PP.brans || '', tel: '', eposta: '', siniflar: [] };
  const siniflar = S.siniflar.filter(c => !c.ornek).sort(sinifSirala);
  const nitelikler = [...new Set([...PP_NITELIKLER, v.nitelik].filter(Boolean))];
  dialogAc(yeni ? 'Personel ekle' : 'Personeli düzenle', `<div class="form-grid">
      <label>Ad soyad<input id="ppAd" value="${esc(v.ad)}" maxlength="60"></label>
      <label>Nitelik (unvan)<select id="ppNitelik">${nitelikler.map(g => opt(g, g, g === v.nitelik)).join('')}</select></label>
      <label id="ppBransSatir">Branş (ders)<select id="ppBrans">${opt('', '— (branşı yok)', !v.brans)}${ppDersler().map(d => opt(d, d, d === v.brans)).join('')}</select></label>
      <label>Telefon<input id="ppTel" value="${esc(v.tel || '')}" maxlength="30"></label>
      <label>E-posta<input id="ppEposta" value="${esc(v.eposta || '')}" maxlength="80"></label>
    </div>
    <p class="muted small" id="ppSinifBas" style="margin:12px 0 6px">Derse girdiği sınıflar (öğretmen için)</p>
    ${siniflar.length ? hepsiDugmeleri('.pp-sinif input[type=checkbox]') + `<div class="seviye-sec pp-sinif">${siniflar.map(c => `<label class="cb"><input type="checkbox" value="${c.id}" ${(v.siniflar || []).includes(c.id) ? 'checked' : ''}> ${esc(sinifAdi(c, true))}</label>`).join('')}</div>` : '<p class="muted small">Henüz sınıf yok. Önce Rehberlik → Öğrenciler’den öğrenci listesi yükleyin.</p>'}`, [
    { ad: 'Vazgeç' },
    { ad: yeni ? 'Ekle' : 'Kaydet', primary: true, tikla: () => {
      const ad = $('#ppAd').value.trim().replace(/\s+/g, ' ');
      if (!ad) { toast('Ad soyad yazın.'); return false; }
      const nitelik = $('#ppNitelik').value, ogrt = nitelik === 'Öğretmen';
      const yeniV = { ad, nitelik, brans: ogrt ? $('#ppBrans').value : '', tel: $('#ppTel').value.trim(), eposta: $('#ppEposta').value.trim(), siniflar: ogrt ? $$('.pp-sinif input:checked').map(x => x.value) : [] };
      if (yeni) S.personel.push({ id: uid(), ...yeniV }); else Object.assign(p, yeniV);
      kaydet(); cizPersonel(); toast(yeni ? `“${ad}” eklendi.` : `“${ad}” kaydedildi.`);
    } },
  ]);
  // Branş ve sınıf alanlarını yalnızca öğretmende göster
  const nitelikGuncelle = () => { const ogrt = $('#ppNitelik').value === 'Öğretmen'; $('#ppBransSatir').style.display = ogrt ? '' : 'none'; $('#ppSinifBas').style.display = ogrt ? '' : 'none'; const sl = $('.pp-sinif'); if (sl) sl.style.display = ogrt ? '' : 'none'; const hd = sl?.previousElementSibling; if (hd && hd.classList.contains('secim-tb')) hd.style.display = ogrt ? '' : 'none'; };
  $('#ppNitelik').addEventListener('change', nitelikGuncelle); nitelikGuncelle();
}
function personelExcel() {
  const wb = XLSX.utils.book_new();
  const puan = v => (v == null ? '' : Math.round(v));
  const satir = S.personel.map(p => { const h = ppHesap(p), son = h.sinavlar[h.sinavlar.length - 1], ilk = h.sinavlar[0];
    const dersP = ppOgretmenMi(p) ? ppDersPuan(h) : null, sahaP = ppSahaPuan(p), toplam = ppToplamPuan(p, h);
    return { 'Ad Soyad': p.ad, 'Nitelik': p.nitelik || p.gorev || '', 'Branş': p.brans, 'Sınıfları': (p.siniflar || []).map(sinifBul).filter(Boolean).map(c => sinifAdi(c)).join(', '), 'Öğrenci': h.ogr,
      'Son sınav': son ? son.s.ad : '', 'Tarih': son ? son.s.tarih : '', [`Sınıflarının ort. (${PP.olcu === 'oran' ? 'başarı %' : 'net'})`]: son ? +son.kendi.toFixed(2) : '', 'Kurum ort.': son ? +son.genel.toFixed(2) : '',
      'Kuruma göre fark': son ? +son.fark.toFixed(2) : '', 'Durum': son ? ppDurum(son.fark).ad : 'Veri yok', 'Gelişim': h.sinavlar.length > 1 ? +(son.fark - ilk.fark).toFixed(2) : '',
      'Ders performansı (/100)': puan(dersP), 'Ders gözlemi (/100)': puan(ppOgretmenMi(p) ? ppGozlemPuan(p) : null), 'Gözlem sayısı': (p.gozlemler || []).length,
      'Saha performansı (/100)': puan(sahaP), 'Toplam performans (/100)': puan(toplam), 'Değerlendirme': ppEtiket(toplam).ad,
      'Hedef tamamlama (%)': puan(ppHedefOran(p)), 'Destek kaydı (çözülen/toplam)': (() => { const d = ppDestekKatki(p); return d.toplam ? `${d.cozulen}/${d.toplam}` : ''; })() }; });
  const gozSatir = S.personel.flatMap(p => (p.gozlemler || []).map(g => ({ 'Personel': p.ad, 'Branş': p.brans || '', 'Tarih': g.tarih, 'Gözlemci': personelBul(g.gozlemci)?.ad || '',
    ...Object.fromEntries(PP_GOZLEM_KRITER.map(([k, ad]) => [ad, (g.puan || {})[k] || ''])), 'Puan (/100)': puan(ppGozlemTekPuan(g)), 'Güçlü yön': g.guclu || '', 'Gelişim önerisi': g.gelisim || '' })));
  const hedSatir = S.personel.flatMap(p => (p.hedefler || []).map(h => ({ 'Personel': p.ad, 'Hedef': h.metin, 'Son tarih': h.termin || '', 'Durum': h.durum, 'Tamamlanma': h.bitis || '' })));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(satir.length ? satir : [{}]), 'Personel Performans');
  if (gozSatir.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(gozSatir), 'Ders Gözlemleri');
  if (hedSatir.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(hedSatir), 'Hedefler');
  excelIndir(wb, `Personel_Performans_${bugun()}.xlsx`);
}
function personelOlaylari() {
  $('#btnPersonelEkle').onclick = () => personelDialog(null);
  $('#btnPersonelExcel').onclick = personelExcel;
  $('#ppTur').onchange = e => { PP.tur = e.target.value; cizPersonel(); };
  $('#ppBrans').onchange = e => { PP.brans = e.target.value; PP.ogretmen = ''; PP.sec = ''; cizPersonel(); };
  $('#ppOgretmen').onchange = e => { PP.ogretmen = e.target.value; PP.sec = PP.ogretmen; cizPersonel(); };
  $('#ppOlcu').addEventListener('click', e => { const b = e.target.closest('[data-olcu]'); if (b) { PP.olcu = b.dataset.olcu; cizPersonel(); } });
  $('#ppNokta').addEventListener('click', e => { const b = e.target.closest('[data-pp-nokta]'); if (b) { PP.nokta = b.dataset.ppNokta; cizPersonel(); } });
  $('#ppGrafik').addEventListener('click', e => { const b = e.target.closest('[data-pp-grafik]'); if (b) { PP.grafik = b.dataset.ppGrafik; S.ayarlar.ppGrafik = PP.grafik; kaydet(); cizPersonel(); } });
  $('#modul-personel').addEventListener('pointerover', e => { const dl = e.target.closest('[data-dilim]'); if (dl) pastaOrta(dl.ownerSVGElement, dl); });
  $('#modul-personel').addEventListener('pointerout', e => { const dl = e.target.closest('[data-dilim]'); if (dl && !e.relatedTarget?.closest?.('[data-dilim]')) pastaOrta(dl.ownerSVGElement, null); });
  const ac = id => { PP.sec = PP.sec === id ? '' : id; cizPersonel(); if (PP.sec) $('#ppDetay').scrollIntoView({ block: 'nearest', behavior: azHareket() ? 'auto' : 'smooth' }); };
  $('#modul-personel').addEventListener('change', e => {
    if (e.target.matches('[data-pp-sahanot]')) { const pp = personelBul(PP.sec); if (pp) { pp.sahaNot = e.target.value.trim(); kaydet(); } }
    const pp = personelBul(PP.sec); if (!pp) return;
    const hd = e.target.closest('[data-pp-hedef-durum]');
    if (hd) { const h = (pp.hedefler || []).find(x => x.id === hd.dataset.ppHedefDurum); if (h) { h.durum = hd.value; if (h.durum === 'Tamamlandı') h.bitis = bugun(); kaydet(); cizPersonel(); } return; }
    const ht = e.target.closest('[data-pp-hedef-tamam]');
    if (ht) { const h = (pp.hedefler || []).find(x => x.id === ht.dataset.ppHedefTamam); if (h) { h.durum = ht.checked ? 'Tamamlandı' : 'Devam ediyor'; if (ht.checked) h.bitis = bugun(); kaydet(); cizPersonel(); } }
  });
  $('#modul-personel').addEventListener('click', e => {
    const sk = e.target.closest('[data-pp-sekme]'); if (sk) { if (!sk.disabled) { PP.sekme = sk.dataset.ppSekme; ppDetayCiz(); } return; }
    const pps = personelBul(PP.sec);
    if (pps && e.target.closest('[data-pp-gozlem-ekle]')) { ppGozlemDialog(pps, null); return; }
    const gd = e.target.closest('[data-pp-gozlem-duz]'); if (pps && gd) { ppGozlemDialog(pps, (pps.gozlemler || []).find(g => g.id === gd.dataset.ppGozlemDuz)); return; }
    const gs = e.target.closest('[data-pp-gozlem-sil]'); if (pps && gs) { onayla('Bu ders gözlemi silinsin mi?', () => { pps.gozlemler = (pps.gozlemler || []).filter(g => g.id !== gs.dataset.ppGozlemSil); kaydet(); cizPersonel(); }); return; }
    if (pps && e.target.closest('[data-pp-hedef-ekle]')) {
      const metin = $('#ppHedefMetin').value.trim();
      if (!metin) { toast('Hedefi yazın.'); $('#ppHedefMetin').focus(); return; }
      (pps.hedefler ||= []).push({ id: uid(), metin, termin: $('#ppHedefTermin').value, durum: 'Devam ediyor', olusturma: bugun() });
      kaydet(); cizPersonel(); toast('Hedef eklendi.'); return;
    }
    const hs = e.target.closest('[data-pp-hedef-sil]'); if (pps && hs) { pps.hedefler = (pps.hedefler || []).filter(h => h.id !== hs.dataset.ppHedefSil); kaydet(); cizPersonel(); return; }
    const sp = e.target.closest('[data-pp-saha]'); if (sp) { const pp = personelBul(PP.sec); if (pp) { pp.saha = pp.saha || {}; const nv = +sp.dataset.ppSahaV; if (nv) pp.saha[sp.dataset.ppSaha] = nv; else delete pp.saha[sp.dataset.ppSaha]; kaydet(); cizPersonel(); } return; }
    const d = e.target.closest('[data-pp-duz]'); if (d) { personelDialog(personelBul(d.dataset.ppDuz)); return; }
    const s = e.target.closest('[data-pp-sil]');
    if (s) { const p = personelBul(s.dataset.ppSil); onayla(`“${p.ad}” silinsin mi? Destek kayıtlarındaki sorumluluğu boşalır.`, () => { S.personel = S.personel.filter(x => x !== p); S.crm.forEach(c => { if (c.sorumlu === p.id) c.sorumlu = ''; }); if (PP.sec === p.id) PP.sec = ''; kaydet(); cizPersonel(); }); return; }
    if (e.target.closest('[data-pp-kapat]')) { PP.sec = ''; PP.ogretmen = ''; ppDetayCiz(); cizPersonel(); return; }
    const r = e.target.closest('[data-pp]'); if (r) ac(r.dataset.pp);
  });
  $('#modul-personel').addEventListener('keydown', e => { const r = e.target.closest?.('[data-pp]'); if (r && (e.key === 'Enter' || e.key === ' ') && e.target === r) { e.preventDefault(); ac(r.dataset.pp); } });
}
