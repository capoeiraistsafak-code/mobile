/* Kritik Kazanım Takip · karneyi düzene koyma: TYT ve AYT'yi ayırma, kitapçık sırası, konular
 * index.html'deki sıraya göre ortak kapsamda yüklenir. */
'use strict';

// ---------------------------------------------------------------------------
// Birleşik (TYT + AYT) karnede her öğrencinin soru sayısı farklıdır: kimi yalnız TYT'ye, kimi TYT + iki AYT testine girer.
// Bu yüzden sonuçlar "en uzun karne"ye göre değil, TEST TEST okunur ve sınavın kendi soru numarasına yerleştirilir:
//   TYT 125 soru, AYT 166 soru. Girilmeyen testin soruları 'X' (girmedi) olur; net ve başarı hesabına katılmaz.
// Hangi testin TYT, hangisinin AYT olduğu kendiliğinden bulunur: dersin yanındaki (T)/(A), yoksa ders adı ve soru sayısı.
//
// B kitapçığında soruların sırası farklıdır. Karnedeki konu tablosu her kitapçıkta aynı sıradadır; öğrencilerin cevapları
// ile konu tablosu karşılaştırılarak hangi sorunun hangi satır olduğu bulunur ve hepsi A kitapçığının numarasına çevrilir.
// ---------------------------------------------------------------------------
const KARNE_YERI = {   // [ders adı, ilk sorudan önceki soru sayısı, soru sayısı]
  TYT: [[/türkçe/, 0, 40], [/sosyal/, 40, 25], [/matematik/, 65, 40], [/^fen/, 105, 20], [/^fizik/, 105, 7], [/^kimya/, 112, 7], [/^biyoloji/, 119, 6]],
  AYT: [[/edeb/, 0, 40], [/sosyal.*2/, 40, 46], [/matematik/, 86, 40], [/^fen/, 126, 40], [/^fizik/, 126, 14], [/^kimya/, 140, 13], [/^biyoloji/, 153, 13]],
};
const KARNE_SORU = { TYT: 125, AYT: 166 };
/** Din ve onun yerine çözülen Felsefe soruları (test içindeki yerleri). */
const KARNE_SECMELI = { TYT40: [15, 20, 25], AYT40: [34, 40, 46] };
const TUR_11 = '11. Sınıf';

/** Test TYT'nin mi, AYT'nin mi? Dersin yanındaki (T)/(A), yoksa ders adı ve soru sayısı. Bilinemezse ''. */
function testOturumu(t) {
  const ek = /\(\s*(T|A|TYT|AYT)\s*\)\s*$/i.exec(t.ham || '');
  if (ek) return /^T/i.test(ek[1]) ? 'TYT' : 'AYT';
  const a = trLower(t.ad || '');
  if (/temel matematik/.test(a) || (/türkçe/.test(a) && t.n === 40)) return 'TYT';
  if (/ileri matematik|edeb|sosyal.*2\s*$/.test(a)) return 'AYT';
  return '';
}
/** Öğrencinin testlerine oturum (TYT/AYT) ve sınavdaki yerini yazar. Hepsi yerleşmezse false. */
function testleriYerlestir(testler, sinavAdi) {
  testler.forEach(t => { t.ot = testOturumu(t); });
  if (!testler.some(t => t.ot)) return false;      // LGS, okul denemesi …
  const adU = trUpper(sinavAdi), tekAd = /\bTYT\b/.test(adU) !== /\bAYT\b/.test(adU) ? (/\bTYT\b/.test(adU) ? 'TYT' : 'AYT') : '';
  const sayidan = { fen: { 20: 'TYT', 40: 'AYT' }, sosyal: { 20: 'TYT', 25: 'TYT' }, fizik: { 7: 'TYT', 14: 'AYT' }, kimya: { 7: 'TYT', 13: 'AYT' }, biyoloji: { 6: 'TYT', 13: 'AYT' } };
  let onceki = '';
  testler.forEach((t, i) => {
    if (!t.ot) {
      const k = Object.keys(sayidan).find(x => trLower(t.ad).startsWith(x));
      t.ot = (k && sayidan[k][t.n]) || tekAd || onceki || testler.slice(i).find(x => x.ot)?.ot || '';
    }
    onceki = t.ot;
  });
  return testler.every(t => {
    const y = KARNE_YERI[t.ot]?.find(([re]) => re.test(trLower(t.ad)));
    if (!y) return false;
    t.bas = y[1]; t.uz = y[2];
    return (t.anahtar || '').length <= t.uz && t.n <= t.uz;
  });
}
/** Birleşik sınavın adından tek oturumun adı: "TYT-AYT ORİJİNAL" → "TYT ORİJİNAL" / "AYT ORİJİNAL". */
function oturumAdi(ad, ot) {
  const ikisi = /\b(?:TYT\s*(?:[-–+\/&,]|VE)?\s*AYT|AYT\s*(?:[-–+\/&,]|VE)?\s*TYT)\b/i;
  const a = String(ad || '').trim(), u = trUpper(a);
  if (ikisi.test(a)) return a.replace(ikisi, ot);
  if (new RegExp('\\b' + ot + '\\b').test(u)) return a;
  const diger = ot === 'TYT' ? /\bAYT\b/i : /\bTYT\b/i;
  if (diger.test(a)) return a.replace(diger, ot);
  return /\bYKS\b/i.test(a) ? a.replace(/\bYKS\b/i, ot) : `${ot} ${a}`;
}

/** En küçük toplam farkla birebir eşleme (Macar yöntemi). maliyet[satır][sütun] → her satırın sütunu. */
function enIyiEsleme(maliyet) {
  const n = maliyet.length, u = new Float64Array(n + 1), v = new Float64Array(n + 1), p = new Int32Array(n + 1), yol = new Int32Array(n + 1);
  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const enAz = new Float64Array(n + 1).fill(Infinity), bitti = new Uint8Array(n + 1);
    do {
      bitti[j0] = 1;
      const i0 = p[j0];
      let fark = Infinity, j1 = 0;
      for (let j = 1; j <= n; j++) if (!bitti[j]) {
        const c = maliyet[i0 - 1][j - 1] - u[i0] - v[j];
        if (c < enAz[j]) { enAz[j] = c; yol[j] = j0; }
        if (enAz[j] < fark) { fark = enAz[j]; j1 = j; }
      }
      for (let j = 0; j <= n; j++) if (bitti[j]) { u[p[j]] += fark; v[j] -= fark; } else enAz[j] -= fark;
      j0 = j1;
    } while (p[j0]);
    do { const j1 = yol[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const s = new Array(n);
  for (let j = 1; j <= n; j++) s[p[j] - 1] = j - 1;
  return s;
}
const siraliHarf = s => [...s].sort().join('');

/** Bir testin bütün öğrencilerdeki kayıtlarından: kitapçıkların soru sırası, cevap anahtarı ve soruların konuları.
 *  kayitlar: [{ kit, anahtar, res, satir }] (satir: konu tablosundaki [konu, D/Y/B] satırları ya da null). */
function testiCoz(kayitlar) {
  const gruplar = new Map();
  for (const t of kayitlar) {
    if (!t.anahtar) continue;
    if (!gruplar.has(t.anahtar)) gruplar.set(t.anahtar, { anahtar: t.anahtar, kit: {}, liste: [], yer: null, kanit: 0 });
    const g = gruplar.get(t.anahtar), h = trUpper(t.kit || '');
    g.liste.push(t); if (/^[A-D]$/.test(h)) g.kit[h] = (g.kit[h] || 0) + 1;
  }
  const g = [...gruplar.values()];
  if (!g.length) return { gruplar, ana: null, konu: [], belirsiz: 0 };
  // A kitapçığı: karnesinde en çok "A" yazan (oranı en yüksek) anahtar
  const oran = x => (x.kit.A || 0) / (Object.values(x.kit).reduce((a, b) => a + b, 0) || Infinity);
  const ana = g.slice().sort((a, b) => oran(b) - oran(a) || b.liste.length - a.liste.length)[0];
  const n = ana.anahtar.length;
  let harf = null, satirAdi = null;
  const coz = g.filter(x => x.anahtar.length === n).map(x => {
    const ev = x.liste.filter(t => t.satir && t.satir.length >= n && t.res.length === n && siraliHarf(t.satir.slice(0, n).map(s => s[1]).join('')) === siraliHarf(t.res));
    if (!satirAdi && ev.length) satirAdi = ev[0].satir.map(s => s[0]);
    const fark = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, p) => ev.reduce((a, t) => a + (t.satir[r][1] !== t.res[p] ? 1 : 0), 0)));
    return { g: x, ev, fark, yer: null };
  }).filter(x => x.ev.length).sort((a, b) => b.ev.length - a.ev.length);
  // Cevapları aynı olan soruların hangisinin hangisi olduğu, iki kitapçığın cevap anahtarı karşılaştırılarak ayrılır
  for (let tur = 0; tur < (coz.length > 1 ? 4 : 1); tur++) {
    for (const x of coz) {
      x.yer = enIyiEsleme(x.fark.map((l, r) => l.map((f, p) => f * 10 + (harf && harf[r] !== x.g.anahtar[p] ? 5 : 0) + Math.abs(r - p) * 0.001)));
      harf = x.yer.map(p => x.g.anahtar[p]);
    }
    if (coz.every(x => x.yer.every((p, r) => x.g.anahtar[p] === harf[r]))) break;
  }
  const anaC = coz.find(x => x.g === ana);
  const guvenli = x => x.yer.reduce((a, p, r) => a + x.fark[r][p], 0) <= 0.05 * n * x.ev.length;
  const konu = [];
  let belirsiz = 0;
  if (anaC && guvenli(anaC)) {
    // Tablo A kitapçığının sırasındaysa (neredeyse hep öyle) birkaç okuma sapması yok sayılır
    if (anaC.yer.filter((p, r) => p === r).length >= n * 0.75) anaC.yer = anaC.yer.map((_, r) => r);
    ana.satirYeri = anaC.yer;
    for (const x of coz) {
      if (x === anaC || !guvenli(x)) continue;
      x.g.yer = []; x.yer.forEach((p, r) => { x.g.yer[p] = anaC.yer[r]; });
      x.g.satirVar = true;
    }
    const kanit = coz.reduce((a, x) => a + x.ev.length, 0);
    anaC.yer.forEach((p, r) => {
      // Az öğrencide aynı cevaplı sorular ayırt edilemez: adları farklıysa konu yazılmaz
      if (kanit < 5 && anaC.fark[r].some((f, q) => !f && q !== p && satirAdi[anaC.yer.indexOf(q)] !== satirAdi[r])) return;
      konu[p] = satirAdi[r];
    });
    for (let r = n; r < satirAdi.length; r++) konu[r] = satirAdi[r];   // cevap satırında yazmayan seçmeli sorular
  }
  g.forEach(x => { if (x !== ana && !x.yer && x.anahtar.length === n) belirsiz += x.liste.filter(t => !(t.satir && ana.satirYeri)).length; });
  return { gruplar, ana, konu, belirsiz };
}
/** Öğrencinin bir testteki cevapları, A kitapçığının soru sırasıyla (uz: testin soru sayısı). */
function testSonucu(t, coz, uz) {
  const g = coz.gruplar.get(t.anahtar), n = (t.anahtar || '').length, c = new Array(uz).fill('B');
  const ayni = t.satir && t.satir.length >= n;
  const sayi = (l, h) => l.filter(x => x === h).length;
  let tamam = true;
  const resGuvenli = n && (ayni ? siraliHarf(t.satir.slice(0, n).map(s => s[1]).join('')) === siraliHarf(t.res) : n > t.n || (sayi([...t.res], 'D') === t.d && sayi([...t.res], 'Y') === t.y));
  // Konu tablosu soru soru doğru / yanlış sayısıdır, en kesin bilgidir; yoksa cevap satırı kullanılır
  if (ayni && resGuvenli && coz.ana?.satirYeri) t.satir.slice(0, n).forEach((s, r) => { c[coz.ana.satirYeri[r]] = s[1]; });
  else if (resGuvenli) [...t.res].forEach((x, p) => { c[g?.yer ? g.yer[p] : p] = x; });
  else tamam = false;
  if (t.satir) t.satir.slice(n, uz).forEach((s, i) => { c[n + i] = s[1]; });
  // Din ya da yerine Felsefe: karnede sayılmayan blok "girmedi" olur
  const sb = KARNE_SECMELI[t.ot + t.bas];
  if (tamam && sb && uz === sb[2]) {
    const [d0, s0, s1] = sb, uyar = l => sayi(l, 'D') === t.d && sayi(l, 'Y') === t.y;
    const din = c.slice(0, s0), sec = [...c.slice(0, d0), ...c.slice(s0, s1)];
    if (uyar(din)) for (let i = s0; i < s1; i++) c[i] = 'X';
    else if (uyar(sec)) for (let i = d0; i < s0; i++) c[i] = 'X';
    else if (!t.satir && n < uz) {   // seçmeli soruların cevabı karnede yok, yalnız sayısı belli
      const D = t.d - sayi(c.slice(0, d0), 'D'), Y = t.y - sayi(c.slice(0, d0), 'Y');
      if (D >= 0 && Y >= 0 && D + Y <= s1 - s0) { for (let i = d0; i < s0; i++) c[i] = 'X'; for (let i = s0; i < s1; i++) c[i] = i - s0 < D ? 'D' : i - s0 < D + Y ? 'Y' : 'B'; }
      else tamam = false;
    } else tamam = false;
  } else if (tamam && n <= t.n && !(sayi(c, 'D') === t.d && sayi(c, 'Y') === t.y)) tamam = false;
  if (tamam) return { c, tamam };
  // Soru soru okunamadı: dersin doğru, yanlış ve boş sayıları korunur
  return { c: [...dersOzetSonuc(t), ...new Array(uz - t.n).fill('X')], tamam };
}

const SINIF_11 = /(?:^|\D)11\s*[.\-]?\s*S[Iİ]N[Iİ]F/;
/** Karnedeki öğrencilerin hepsi 11. sınıf mı? (adında yazıyorsa da) */
function karne11mi(k) {
  if (SINIF_11.test(trUpper(k.sinavAdi))) return true;
  const sv = k.ogrenciler.map(o => karneSubeCoz(o.sube)?.seviye).filter(Boolean);
  return sv.length > 0 && sv.every(x => x === '11');
}
/** Okunan karneyi sınavlara ayırır. secim: '' (otomatik) ya da okunacak tür ('TYT', 'AYT', 'TYT+AYT', 'LGS', '11. Sınıf' …).
 *  Döner: { liste: [karne…], neden } — liste boşsa dosya seçilen türde değildir. */
function karneAyir(k, secim = '') {
  const t11 = SINAV_TURLERI.includes(TUR_11) && (secim === TUR_11 || karne11mi(k));
  const yks = k.ogrenciler.every(o => o.testler?.length && testleriYerlestir(o.testler, k.sinavAdi));
  if (!yks) {
    karneGenelDuzenle(k);
    const bulunan = t11 ? TUR_11 : sinavTuruTahmin(k.sinavAdi, k.ogrenciler[0].sonuc.length);
    const istenen = secim === 'TYT+AYT' ? 'TYT' : secim;
    if (istenen && istenen !== bulunan && istenen !== TUR_11 && bulunan !== DIGER_TUR) return { liste: [], neden: bulunan };
    k.tur = istenen || (t11 ? TUR_11 : '');
    return { liste: [k] };
  }
  const oturumlar = ['TYT', 'AYT'].filter(ot => k.ogrenciler.some(o => o.testler.some(t => t.ot === ot)));
  const birlesik = oturumlar.length === 2;
  if (secim && !['TYT', 'AYT', 'TYT+AYT', TUR_11].includes(secim)) return { liste: [], neden: birlesik ? 'TYT + AYT' : oturumlar[0] };
  const oku = ['TYT', 'AYT'].includes(secim) ? oturumlar.filter(x => x === secim) : oturumlar;
  if (!oku.length) return { liste: [], neden: oturumlar[0] };
  // Konu tablosu testlere bölünür (sırası karnedeki ders sırasıdır). Sayfaya sığmayan tablo yarım kalır: eksik testin konusu yok sayılır.
  const sos2 = t => t.ot === 'AYT' && t.bas === 40;
  const uzun = k.ogrenciler.filter(o => { const top = o.testler.reduce((a, t) => a + t.anahtar.length, 0); return o.testler.some(t => sos2(t) && t.anahtar.length < t.uz) && o.konuHam.length === top + 6; }).length;
  for (const o of k.ogrenciler) {
    const boy = o.testler.map(t => sos2(t) && uzun ? t.uz : t.anahtar.length), top = boy.reduce((a, b) => a + b, 0);
    let i = 0;
    o.testler.forEach((t, j) => {
      const par = o.konuHam.slice(i, i += boy[j]);
      t.satir = boy[j] && o.konuHam.length <= top && par.length === boy[j] && siraliHarf(par.slice(0, t.res.length).map(s => s[1]).join('')) === siraliHarf(t.res) ? par : null;
      t.kit = o.kitapcik;
    });
  }
  const liste = oku.map(ot => {
    const testler = KARNE_YERI[ot].map(([, bas, uz]) => ({ bas, uz, kay: k.ogrenciler.flatMap(o => o.testler.filter(t => t.ot === ot && t.bas === bas && t.uz === uz)) })).filter(x => x.kay.length);
    const n = KARNE_SORU[ot], anahtar = new Array(n).fill(''), konular = new Array(n).fill('');
    let belirsiz = 0, eksik = 0;
    const cozum = new Map();
    for (const x of testler) {
      const c = testiCoz(x.kay); cozum.set(x.bas + '|' + x.uz, c);
      [...(c.ana?.anahtar || '')].forEach((h, i) => { anahtar[x.bas + i] = h; });
      c.konu.forEach((m, i) => { if (m && i < x.uz) konular[x.bas + i] = m; });
      belirsiz += c.belirsiz;
    }
    const ogrenciler = [], ayni = new Map();
    for (const o of k.ogrenciler) {
      const l = o.testler.filter(t => t.ot === ot);
      if (!l.length) continue;
      const sonuc = new Array(n).fill('X');
      l.forEach(t => { const r = testSonucu(t, cozum.get(t.bas + '|' + t.uz), t.uz); if (!r.tamam) eksik++; r.c.forEach((v, i) => { sonuc[t.bas + i] = v; }); });
      // Aynı öğrencinin iki sayfası varsa (testleri ayrı ayrı basılmış) birleştirilir
      const key = norm(o.ad) + '|' + norm(o.sube) + '|' + (o.no || ''), once = ayni.get(key);
      if (once) { sonuc.forEach((v, i) => { if (v !== 'X' && once.sonuc[i] === 'X') once.sonuc[i] = v; }); continue; }
      const y = { ad: o.ad, no: o.no, tc: o.tc, sube: o.sube, kitapcik: o.kitapcik, sayfa: o.sayfa, konular: [], sonuc };
      ayni.set(key, y); ogrenciler.push(y);
    }
    const cakisan = birlesik || (/\bTYT\b/.test(trUpper(k.sinavAdi)) && /\bAYT\b/.test(trUpper(k.sinavAdi)));
    return {
      sinavAdi: cakisan ? oturumAdi(k.sinavAdi, ot) : k.sinavAdi, birlesik: cakisan ? { ad: k.sinavAdi, kay: ot === 'AYT' ? 125 : 0 } : null,
      tarih: k.tarih, anahtar, konuListesi: konular, ogrenciler, ozet: false, dersler: null, oturum: ot, duzen: ot === 'TYT' ? 'TYT125' : 'AYT166',
      tur: t11 ? TUR_11 : SINAV_TURLERI.includes(ot) ? ot : '', belirsiz, eksik, bos: k.bos || 0,
    };
  });
  return { liste, birlesik };
}
/** LGS ve diğer denemeler: B kitapçığını A'nın sırasına çevirir, konuları sorulara bağlar. Kanıt yetmezse karneye dokunmaz. */
function karneGenelDuzenle(k) {
  const uygun = o => !o.ozet && o.testler?.length && o.testler.reduce((a, t) => a + t.anahtar.length, 0) === o.sonuc.length && !o.sonuc.includes('X');
  const l = k.ogrenciler.filter(uygun);
  if (!l.length || l.length < k.ogrenciler.length * 0.8) return;
  const n = l[0].sonuc.length, sig = o => o.testler.map(t => t.anahtar.length).join();
  if (l.some(o => sig(o) !== sig(l[0]))) return;
  // Konu tablosu testlerle aynı sıradaysa test test, değilse (LGS'de sayısal önce) bütün sınav birlikte eşlenir
  const tam = l.filter(o => o.konuHam.length === n);
  const bol = (o, dizi) => { let i = 0; return o.testler.map(t => dizi.slice(i, i += t.anahtar.length)); };
  const testli = tam.length && tam.every(o => { const s = bol(o, o.konuHam), r = bol(o, o.sonuc); return s.every((x, i) => siraliHarf(x.map(y => y[1]).join('')) === siraliHarf(r[i].join(''))); });
  const parca = o => {
    const r = testli ? bol(o, o.sonuc) : [o.sonuc], s = o.konuHam.length === n ? (testli ? bol(o, o.konuHam) : [o.konuHam]) : null;
    const a = testli ? o.testler.map(t => t.anahtar) : [o.testler.map(t => t.anahtar).join('')];
    return r.map((x, i) => ({ kit: o.kitapcik, anahtar: a[i], res: x.join(''), satir: s ? s[i] : null }));
  };
  const P = new Map(l.map(o => [o, parca(o)])), m = P.get(l[0]).length;
  const coz = Array.from({ length: m }, (_, i) => testiCoz([...P.values()].map(p => p[i])));
  if (coz.some(c => !c.ana)) return;
  for (const [o, p] of P) o.sonuc = p.flatMap((t, i) => { const g = coz[i].gruplar.get(t.anahtar), c = [], sy = coz[i].ana.satirYeri; if (t.satir && sy && siraliHarf(t.satir.map(s => s[1]).join('')) === siraliHarf(t.res)) { t.satir.forEach((s, r) => { c[sy[r]] = s[1]; }); return c; } [...t.res].forEach((x, j) => { c[g.yer ? g.yer[j] : j] = x; }); return c; });
  k.anahtar = coz.map(c => c.ana.anahtar).join('');
  const konu = coz.flatMap(c => Array.from({ length: c.ana.anahtar.length }, (_, i) => c.konu[i] || ''));
  if (konu.some(Boolean)) k.konuListesi = konu;
  k.belirsiz = coz.reduce((a, c) => a + c.belirsiz, 0);
}

// ---------------------------------------------------------------------------
// Programda zaten bulunan birleşik sınavlar: TYT ve AYT olarak iki sınava ayrılır (açılışta ve yüklemeden sonra)
// ---------------------------------------------------------------------------
/** Seçmeli Felsefe soruları olmadan kaydedilmiş sınavı tam düzene getirir: TYT 120 → 125, AYT 160 → 166. */
function secmeliYerAc(s, sorularDogru = false) {
  const n = s.sorular.length, kes = n === 160 ? 80 : n === 120 ? 60 : 0, ek = n === 160 ? 6 : 5;
  if (!kes) return false;
  const kaydir = no => +no > kes ? String(+no + ek) : String(no), yeniN = n + ek;
  if (!sorularDogru) s.sorular.forEach(q => { q.no = kaydir(q.no); });
  const var_ = new Set(s.sorular.map(q => String(q.no)));
  for (let i = 1; i <= yeniN; i++) if (!var_.has(String(i))) s.sorular.push({ no: String(i), ders: duzenDers(n === 160 ? 'AYT166' : 'TYT125', i), kazanimId: '', cevap: '' });
  s.sorular.sort((a, b) => cmpTr(a.no, b.no));
  for (const [oid, r] of Object.entries(S.sonuclar[s.id] || {})) {
    const y = {};
    for (const [no, v] of Object.entries(r)) y[kaydir(no)] = v;
    for (let i = 1; i <= ek; i++) y[String(kes + i)] = 'X';
    S.sonuclar[s.id][oid] = y;
  }
  return true;
}
const BIRLESIK_SORU = { 280: 120, 285: 125, 286: 120, 291: 125 };   // toplam soru → TYT'nin soru sayısı
/** Birleşik kayıtlı sınavı ikiye ayırır: s AYT olarak kalır, TYT için yeni sınav açılır. Yeni sınavı döndürür. */
function birlesikSinaviAyir(s) {
  const t = BIRLESIK_SORU[s.sorular.length];
  if (!t || !s.sorular.every((q, i) => +q.no === i + 1)) return null;
  const ad = s.ad, sonuclar = S.sonuclar[s.id] || {}, a = s.sorular.length - t;
  const tyt = { ...s, id: uid(), ad: oturumAdi(ad, 'TYT'), tur: 'TYT', birlesik: { ad, kay: 0 }, sorular: s.sorular.slice(0, t) };
  Object.assign(s, { ad: oturumAdi(ad, 'AYT'), tur: 'AYT', birlesik: { ad, kay: t }, sorular: s.sorular.slice(t).map(q => ({ ...q, no: String(+q.no - t) })) });
  delete tyt.turElle; delete s.turElle;
  const OZ = { TYT: [[40, 'Türkçe'], [60, 'Sosyal Bilimler'], [100, 'Matematik'], [120, 'Fen Bilimleri']], AYT: [[40, 'Türk Dili ve Edeb.-Sos.Bil.1'], [80, 'Sosyal Bilimler-2'], [120, 'Matematik'], [160, 'Fen Bilimleri']] };
  const dersYaz = (x, d, oz) => x.sorular.forEach(q => { if (!q.kazanimId) q.ders = s.ozetKarne && oz ? (oz.find(([b]) => +q.no <= b) || [])[1] || '' : duzenDers(d, +q.no); });
  dersYaz(tyt, t === 125 ? 'TYT125' : 'TYT120', t === 120 ? OZ.TYT : null);
  dersYaz(s, a === 160 ? 'AYT160' : 'AYT166', a === 160 ? OZ.AYT : null);
  S.sonuclar[tyt.id] = {}; S.sonuclar[s.id] = {};
  for (const [oid, r] of Object.entries(sonuclar)) {
    const rt = {}, ra = {};
    for (const [no, v] of Object.entries(r)) (+no <= t ? rt : ra)[String(+no <= t ? +no : +no - t)] = v;
    const girdi = (x, n) => { let b = 0; for (let i = 1; i <= n; i++) if (x[i] === 'B' || x[i] === 'X') b++; return b < n; };   // bütün oturum boşsa o sınava girmemiştir
    if (girdi(rt, t)) S.sonuclar[tyt.id][oid] = rt;
    if (girdi(ra, a)) S.sonuclar[s.id][oid] = ra;
  }
  if (a === 160) secmeliYerAc(s);
  S.sinavlar.splice(S.sinavlar.indexOf(s), 0, tyt);
  return tyt;
}
/** Bütün birleşik kayıtları ayırır, soruları kaymış AYT kayıtlarını düzeltir. Değişen sınavların adlarını döndürür. */
function sinavlariDuzene() {
  for (const o of S.ogrenciler) {   // soyadına "Numara 199" karışmış eski kayıtlar
    const tam = `${o.ad} ${o.soyad}`, m = YAPISIK_NO.exec(tam);
    if (m) { Object.assign(o, adSoyadAyir(tam.replace(YAPISIK_NO, ''))); if (!o.no && m[1]) o.no = m[1]; }
  }
  const ad = [];
  for (const s of S.sinavlar.slice()) {
    if (!Array.isArray(s.sorular)) continue;
    const eski = s.ad;
    if (BIRLESIK_SORU[s.sorular.length] && birlesikSinaviAyir(s)) { ad.push(eski); continue; }
    // Sorular 166'lık kazanım listesine bağlı, sonuçlar 160 soruya göre: 80. sorudan sonrası 6 soru kaymış
    if (s.sorular.length === 160 && sinavTuru(s) === 'AYT' && s.sorular.every((q, i) => +q.no === i + 1)
      && S.kazanimlar.some(k => { const m = K12_KOD.exec(k.kod || ''); return m && +m[2] === 166 && norm(m[1]) === norm(s.ad); })
      && s.sorular.filter(q => q.kazanimId).length > 80) { secmeliYerAc(s, true); ad.push(eski); }
  }
  if (ad.length) { k12SinavlaraBagla(); S.sinavlar.forEach(s => { if (s.birlesik) for (const r of Object.values(S.sonuclar[s.id] || {})) secmeliUygula(s, r); }); }
  return ad;
}
/** Birleşik "Ayrıntı Raporu" Excel'ini TYT ve AYT satırlarına ayırır. Birleşik değilse null. */
function ayrintiRaporuAyir(satirlar, bi, ad) {
  const b = satirlar[bi].map(norm), iAlt = b.indexOf('alttest'), iNo = b.indexOf('') >= 0 ? b.indexOf('') : b.indexOf('sira');
  const veri = satirlar.slice(bi + 1).filter(r => String(r[iAlt] || '').trim());
  const ek = r => (/\(\s*(T|A|TYT|AYT)\s*\)\s*$/i.exec(String(r[iAlt])) || [])[1];
  let t = 0;
  if (veri.length && veri.every(ek)) { t = veri.filter(r => /^T/i.test(ek(r))).length; if (!t || t === veri.length) return null; }
  else t = BIRLESIK_SORU[veri.length] || 0;
  if (!t) return null;
  const bas = satirlar.slice(0, bi + 1);
  return [['TYT', veri.slice(0, t)], ['AYT', veri.slice(t)]].map(([ot, l]) => ({ ad: oturumAdi(ad, ot), satirlar: [...bas, ...l.map((r, i) => { const y = r.slice(); if (iNo >= 0) y[iNo] = String(i + 1); return y; })] }));
}

// --- Hangi tür okunsun? (Sınavlar ve Sonuçlar sekmesindeki seçim; yükleme bitince "Otomatik"e döner) ---
let karneTuru = '';
function karneTurCiz() {
  const l = [['', 'Otomatik (kendisi ayırır)'], ['TYT', 'Yalnız TYT'], ['AYT', 'Yalnız AYT'], ['TYT+AYT', 'TYT ve AYT birlikte (ikiye ayırır)'],
    ...SINAV_TURLERI.filter(t => !['TYT', 'AYT', DIGER_TUR].includes(t)).map(t => [t, `Yalnız ${t}`])];
  $$('[data-karne-tur]').forEach(x => { x.innerHTML = l.map(([d, a]) => opt(d, a, d === karneTuru)).join(''); });
}
document.addEventListener('change', e => { if (e.target.matches?.('[data-karne-tur]')) { karneTuru = e.target.value; karneTurCiz(); } });
