/* Kritik Kazanım Takip · Sınav puanı: ÖSYM ve MEB verileriyle TYT, SAY, EA, SÖZ ve LGS puanı tahmini
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// Yöntem (ÖSYM 2026-YKS Kılavuzu, 3.10.1): her testin ham puanı ortalaması 50, standart sapması 10 olan standart puana çevrilir;
// standart puanlar testin ağırlığıyla toplanır; toplam, en küçüğü 100, en büyüğü 500 olacak şekilde puana dönüştürülür.
// Bu dönüşüm doğrusaldır: puan = taban + her testin neti × o testin katsayısı.
//   ort, ss : ÖSYM 2026-YKS Sayısal Bilgiler, son sınıf adaylarının DOĞRU cevap ortalaması ve standart sapması
//   agirlik : ÖSYM kılavuzu Tablo 1C ve 1E (%)
//   katsayi : ÖSYM yayımlamaz; 2026 sonuçlarından çözülmüş, ÖSYM'nin puan dağılımıyla karşılaştırılmış yaklaşık değerler
// LGS (MEB 2026 Merkezî Sınav Raporu ve Kılavuzu): aynı yöntem; 3 yanlış 1 doğruyu götürür; ağırlıklar Türkçe, Matematik, Fen 4, diğerleri 1.
//   ort, ss : raporun Tablo 8'indeki madde güçlüğü ve güvenirlik (KR-20) katsayısından: ort = n·p, ss² = n·p·(1−p) / (1 − KR20·(n−1)/n)
//   katsayi : MEB yayımlamaz; 2026 sonuç belgelerinden (7 örnekte en çok 1 puan fark). taban: 90 net = 500 olacak biçimde.
// Yeni yılın verisi açıklanınca yalnız bu tablo güncellenir.
// ---------------------------------------------------------------------------
const YKS = {
  yil: 2026,
  bolum: {
    tur: { ad: 'Türkçe', oturum: 'TYT', soru: 40, ort: 20.5, ss: 8.4 },
    sos: { ad: 'Sosyal Bilimler', oturum: 'TYT', soru: 20, ort: 10.2, ss: 3.9 },
    tm: { ad: 'Temel Matematik', oturum: 'TYT', soru: 40, ort: 6.8, ss: 8.0 },
    fen: { ad: 'Fen Bilimleri', oturum: 'TYT', soru: 20, ort: 4.3, ss: 5.3 },
    mat: { ad: 'Matematik', oturum: 'AYT', soru: 40, ort: 7.0, ss: 9.1 },
    fiz: { ad: 'Fizik', oturum: 'AYT', soru: 14, ort: 2.7, ss: 3.7 },
    kim: { ad: 'Kimya', oturum: 'AYT', soru: 13, ort: 2.2, ss: 3.7 },
    biy: { ad: 'Biyoloji', oturum: 'AYT', soru: 13, ort: 3.0, ss: 3.6 },
    edb: { ad: 'Türk Dili ve Edebiyatı', oturum: 'AYT', soru: 24, ort: 6.1, ss: 5.2 },
    tar1: { ad: 'Tarih-1', oturum: 'AYT', soru: 10, ort: 2.6, ss: 2.7 },
    cog1: { ad: 'Coğrafya-1', oturum: 'AYT', soru: 6, ort: 1.7, ss: 1.8 },
    tar2: { ad: 'Tarih-2', oturum: 'AYT', soru: 11, ort: 1.7, ss: 2.3 },
    cog2: { ad: 'Coğrafya-2', oturum: 'AYT', soru: 11, ort: 2.1, ss: 2.5 },
    fel: { ad: 'Felsefe Grubu', oturum: 'AYT', soru: 12, ort: 1.6, ss: 2.1 },
    din: { ad: 'Din Kültürü ve Ahlak Bilgisi', oturum: 'AYT', soru: 6, ort: 1.9, ss: 2.2 },
    ltur: { ad: 'Türkçe', oturum: 'LGS', soru: 20, ort: 9.4, ss: 4.7 },
    lmat: { ad: 'Matematik', oturum: 'LGS', soru: 20, ort: 5.6, ss: 4.7 },
    lfen: { ad: 'Fen Bilimleri', oturum: 'LGS', soru: 20, ort: 9.0, ss: 5.3 },
    link: { ad: 'T.C. İnkılap Tarihi ve Atatürkçülük', oturum: 'LGS', soru: 10, ort: 5.3, ss: 3.0 },
    ldin: { ad: 'Din Kültürü ve Ahlak Bilgisi', oturum: 'LGS', soru: 10, ort: 6.3, ss: 2.6 },
    ldil: { ad: 'Yabancı Dil', oturum: 'LGS', soru: 10, ort: 4.4, ss: 3.4 },
  },
  puan: {
    TYT: { ad: 'TYT', taban: 150.77, agirlik: { tur: 33, sos: 17, tm: 33, fen: 17 }, katsayi: { tur: 2.71, sos: 3.13, tm: 3.25, fen: 2.58 } },
    SAY: { ad: 'Sayısal', taban: 121.77, agirlik: { TYT: 40, mat: 30, fiz: 10, kim: 10, biy: 10 }, katsayi: { tur: 1.23, sos: 1.42, tm: 1.47, fen: 1.17, mat: 3.02, fiz: 2.53, kim: 2.52, biy: 2.61 } },
    EA: { ad: 'Eşit Ağırlık', taban: 123.59, agirlik: { TYT: 40, mat: 30, edb: 18, tar1: 7, cog1: 5 }, katsayi: { tur: 1.20, sos: 1.38, tm: 1.43, fen: 1.14, mat: 2.94, edb: 3.28, tar1: 2.37, cog1: 2.55 } },
    SÖZ: { ad: 'Sözel', taban: 122.83, agirlik: { TYT: 40, edb: 18, tar1: 7, cog1: 5, tar2: 8, cog2: 8, fel: 9, din: 5 }, katsayi: { tur: 1.14, sos: 1.32, tm: 1.37, fen: 1.09, edb: 3.13, tar1: 2.26, cog1: 2.43, tar2: 3.24, cog2: 2.93, fel: 4.20, din: 1.99 } },
    LGS: { ad: 'LGS', taban: 189.1, agirlik: { ltur: 4, lmat: 4, lfen: 4, link: 1, ldin: 1, ldil: 1 }, katsayi: { ltur: 4.16, lmat: 4.98, lfen: 3.87, link: 1.56, ldin: 1.90, ldil: 1.61 } },
  },
  // ÖSYM 2026 "sınav puanlarının yığınsal dağılımı": 500, 480, 460 … 100 ve üstünde puan alan aday sayısı
  dagilim: {
    TYT: [5, 822, 5524, 17050, 37770, 67394, 106404, 155008, 218156, 302758, 417935, 577094, 787244, 1045340, 1332391, 1630698, 1914717, 2125244, 2184873, 2187723, 2187743],
    SAY: [1, 1453, 8786, 22370, 39624, 58728, 78806, 100553, 125045, 153304, 187034, 228643, 279885, 344536, 430074, 549793, 721488, 923753, 1078515, 1134006, 1135718],
    EA: [1, 52, 307, 874, 2097, 4545, 9486, 23452, 50608, 89520, 140784, 210499, 308127, 440752, 615366, 832251, 1069239, 1272506, 1391240, 1420558, 1421290],
    SÖZ: [1, 10, 74, 214, 560, 1418, 3936, 10259, 23653, 47292, 86560, 148959, 238848, 360487, 515916, 699304, 873860, 998826, 1065157, 1084720, 1085698],
  },
};
const AYT_TURLERI = ['SAY', 'EA', 'SÖZ'];
// 2026 LGS puanı → yüzdelik dilim (500: MEB raporu, diğerleri yayımlanan sonuç örnekleri). Arası doğrusal bulunur.
const LGS_DILIM = [[500, 0.05], [482, 0.57], [476, 0.9], [453, 2.71], [435, 4.76], [402, 9.62], [357, 18.98], [300, 35]];
const PUAN_TURLERI = ['TYT', 'AYT', 'LGS'], LGS_TEST = ['ltur', 'lmat', 'lfen', 'link', 'ldin', 'ldil'];
/** Kaç yanlış bir doğruyu götürür: LGS'de 3, TYT ve AYT'de 4. */
const puanYanlis = s => (sinavTuru(s) === 'LGS' ? 3 : 4);
const yksOnb = { v: -1, m: new Map(), b: new Map() };
function yksOnbellek(tur, key, kur) {
  if (yksOnb.v !== veriSurum) { yksOnb.v = veriSurum; yksOnb.m.clear(); yksOnb.b.clear(); }
  const m = yksOnb[tur];
  if (!m.has(key)) m.set(key, kur());
  return m.get(key);
}
/** Sorunun dersi hangi testte? AYT'de Tarih ve Coğrafya iki testtir: ilk 10 Tarih ve ilk 6 Coğrafya sorusu birinci test. */
function yksBolumAdi(oturum, ders, sira) {
  const d = norm(ders);   // Türkçe harfler sadeleşmiş, boşluksuz
  const mat = /matematik|geometri/.test(d), fen = /fizik/.test(d) ? 'fiz' : /kimya/.test(d) ? 'kim' : /biyoloji/.test(d) ? 'biy' : '';
  if (oturum === 'LGS') return mat ? 'lmat' : fen || /^fen/.test(d) ? 'lfen' : /turkce/.test(d) ? 'ltur' : /inkilap|sosyal|tarih/.test(d) ? 'link' : /^din/.test(d) ? 'ldin' : /ingilizce|almanca|fransizca|arapca|yabancidil/.test(d) ? 'ldil' : '';
  if (oturum === 'TYT') return mat ? 'tm' : fen || /^fen/.test(d) ? 'fen' : /turkce|edebiyat/.test(d) ? 'tur' : /tarih|cografya|felsefe|^din|sosyal|sosyoloji|psikoloji|mantik|inkilap/.test(d) ? 'sos' : '';
  if (mat) return 'mat';
  if (fen) return fen;
  if (/edebiyat|turkce/.test(d)) return 'edb';
  if (/tarih/.test(d)) return /1$/.test(d) ? 'tar1' : /2$/.test(d) ? 'tar2' : sira < 10 ? 'tar1' : 'tar2';
  if (/cografya/.test(d)) return /1$/.test(d) ? 'cog1' : /2$/.test(d) ? 'cog2' : sira < 6 ? 'cog1' : 'cog2';
  if (/^din/.test(d)) return 'din';
  return /felsefe|psikoloji|sosyoloji|mantik/.test(d) ? 'fel' : '';
}
/** Sınavın sorularının testlere dağılımı: soru no → test. Sınav başına bir kez hesaplanır. */
function yksSoruBolumleri(s) {
  return yksOnbellek('b', s.id, () => {
    const oturum = sinavTuru(s), m = new Map(), say = {};
    if (!PUAN_TURLERI.includes(oturum)) return m;
    s.sorular.slice().sort((a, b) => a.no - b.no).forEach(q => { const d = q.ders || ''; m.set(q.no, yksBolumAdi(oturum, d, say[d] = (say[d] ?? -1) + 1)); });
    return m;
  });
}
/** Öğrencinin sınavdaki testleri: doğru, yanlış, boş, net ve ÖSYM'deki soru sayısına göre net. */
function yksTestler(s, o) {
  const r = S.sonuclar[s.id]?.[o.id], bol = yksSoruBolumleri(s), t = {}, bolen = puanYanlis(s);
  if (!r) return t;
  for (const q of s.sorular) {
    const v = r[q.no], b = bol.get(q.no);
    if (v === 'X' || !b) continue;
    const x = t[b] ||= { d: 0, y: 0, b: 0 };
    if (v === 'Y') x.y++; else if (v === 'B') x.b++; else x.d++;
  }
  for (const [k, x] of Object.entries(t)) {
    const B = YKS.bolum[k];
    x.n = x.d + x.y + x.b; x.net = x.d - x.y / bolen; x.olcek = B.soru / x.n;
    x.standart = 50 + 10 * (x.d * x.olcek - B.ort) / B.ss;
  }
  return t;
}
const yksKirp = v => Math.max(100, Math.min(500, v));
const yksPuanla = (tur, t) => yksKirp(Object.entries(YKS.puan[tur].katsayi).reduce((a, [k, c]) => a + (t[k] ? t[k].net * t[k].olcek * c : 0), YKS.puan[tur].taban));
const yksBaraj = (t, l) => l.some(k => t[k] && t[k].net * t[k].olcek >= 0.5);
/** AYT puanı TYT'yi de ister: öğrencinin tarihi bu AYT'ye en yakın TYT denemesi alınır. */
function yksYakinTyt(s, o) {
  const g = x => Date.parse(x.tarih || '') || 0;
  let en = null, fark = Infinity;
  for (const x of S.sinavlar) {
    if (!S.sonuclar[x.id]?.[o.id] || sinavTuru(x) !== 'TYT') continue;
    const f = Math.abs(g(x) - g(s));
    if (f < fark && ['tur', 'sos', 'tm', 'fen'].every(k => yksTestler(x, o)[k])) { en = x; fark = f; }
  }
  return en;
}
/** Sınavın verdiği bütün puanlar: TYT'de { TYT }, AYT'de { SAY, EA, SÖZ } içinden hesaplanabilenler. Hesaplanamazsa puanlar boştur ve neden yazar. */
function yksSonuc(s, o) {
  return yksOnbellek('m', s.id + '|' + o.id, () => {
    const oturum = sinavTuru(s), t = yksTestler(s, o), c = { oturum, testler: t, puanlar: {}, neden: '' };
    if (oturum === 'TYT') {
      if (!['tur', 'sos', 'tm', 'fen'].every(k => t[k])) c.neden = 'Sınavda dört TYT testinin hepsi yok.';
      else if (!yksBaraj(t, ['tur', 'tm'])) c.neden = 'Türkçe ya da Temel Matematik’te en az 0,5 net gerekir.';
      else c.puanlar.TYT = yksPuanla('TYT', t);
    } else if (oturum === 'AYT') {
      const tyt = yksYakinTyt(s, o);
      if (!tyt) { c.neden = 'AYT puanı için öğrencinin bir TYT sonucu da gerekir.'; return c; }
      c.tyt = tyt;
      const hepsi = { ...yksTestler(tyt, o), ...t };
      if (!yksSonuc(tyt, o).puanlar.TYT) { c.neden = 'Öğrencinin TYT puanı hesaplanamadı.'; return c; }
      const test = { SAY: [['mat', 'fiz', 'kim', 'biy'], ['mat', 'fiz', 'kim', 'biy']], EA: [['mat', 'edb', 'tar1', 'cog1'], ['mat', 'edb', 'tar1', 'cog1']], SÖZ: [['edb', 'tar1', 'cog1', 'tar2', 'cog2', 'fel'], ['edb', 'tar1', 'cog1', 'tar2', 'cog2', 'fel']] };
      for (const p of AYT_TURLERI) if (test[p][0].every(k => t[k]) && yksBaraj(t, test[p][1])) c.puanlar[p] = yksPuanla(p, hepsi);
      // Hiçbir türün bütün testlerine girmemişse: gerçek sınavdaki gibi girilmeyen test 0 net sayılır (türün en az bir testinde 0,5 net gerekir)
      if (!Object.keys(c.puanlar).length) for (const p of AYT_TURLERI) if (yksBaraj(t, test[p][1])) {
        c.puanlar[p] = yksPuanla(p, hepsi); (c.eksik ||= {})[p] = test[p][0].filter(k => !t[k]).map(k => YKS.bolum[k].ad);
      }
      if (!Object.keys(c.puanlar).length) c.neden = 'AYT testlerinin en az birinde 0,5 net gerekir.';
    } else if (oturum === 'LGS') {
      if (LGS_TEST.every(k => t[k])) c.puanlar.LGS = yksPuanla('LGS', t); else c.neden = 'LGS puanı için altı testin hepsi gerekir.';
    } else c.neden = 'Puan yalnız TYT, AYT ve LGS denemelerinde hesaplanır.';
    return c;
  });
}
/** Öğrencinin AYT puan türü: seçilen tür; "Otomatik"te AYT denemelerinde ortalaması en yüksek olan. */
function yksOgrTuru(o) {
  if (AYT_TURLERI.includes(AN.puanTuru)) return AN.puanTuru;
  return yksOnbellek('m', 'tur|' + o.id, () => {
    const top = {};
    for (const s of S.sinavlar) if (S.sonuclar[s.id]?.[o.id] && sinavTuru(s) === 'AYT') for (const [k, v] of Object.entries(yksSonuc(s, o).puanlar)) (top[k] ||= []).push(v);
    return Object.entries(top).sort((a, b) => b[1].length - a[1].length || ortalama(b[1]) - ortalama(a[1]))[0]?.[0] || 'SAY';
  });
}
/** Bu sınavda öğrencinin puan türü: TYT, LGS ya da AYT'deki SAY / EA / SÖZ. */
function puanTuruBul(s, o) {
  const t = sinavTuru(s);
  if (t !== 'AYT') return t === 'LGS' ? 'LGS' : 'TYT';
  const tur = yksOgrTuru(o), p = yksSonuc(s, o).puanlar;
  // Otomatikte: öğrencinin türü bu sınavda hesaplanamıyorsa hesaplananların en yükseği
  return p[tur] != null || AYT_TURLERI.includes(AN.puanTuru) ? tur : Object.entries(p).sort((a, b) => b[1] - a[1])[0]?.[0] || tur;
}
/** Sınavın puanı ve türü; hesaplanamazsa null. */
function yksPuan(s, o) {
  const tur = puanTuruBul(s, o), c = yksSonuc(s, o), v = c.puanlar[tur];
  return v == null ? null : { tur, v, c };
}
/** Bir sorunun puan değeri: doğru cevabın kazandırdığı puan (yanlış, bunun dörtte birini, LGS'de üçte birini ayrıca götürür). */
function yksSoruDegeri(s, o, no) {
  const b = yksSoruBolumleri(s).get(no), x = b && yksSonuc(s, o).testler[b];
  return x ? (YKS.puan[puanTuruBul(s, o)].katsayi[b] || 0) * x.olcek : 0;
}
/** Derslerin kazandırdığı puan ve en çok kazandırabileceği puan. ders: '' toplam puan, '@sozel' / '@sayisal' ya da ders adı. */
function yksDeger(s, o, ders) {
  if (!ders) { const p = yksPuan(s, o); return p && { v: p.v, tam: 500 }; }
  const x = yksOnbellek('m', `d|${s.id}|${o.id}|${puanTuruBul(s, o)}`, () => {   // bütün dersler bir kerede
    const r = S.sonuclar[s.id]?.[o.id], bol = yksSoruBolumleri(s), c = {}, deger = {}, ekle = (ad, v, tam) => { const y = c[ad] ||= { v: 0, tam: 0 }; y.v += v; y.tam += tam; };
    if (!r || !bol.size) return c;
    for (const q of s.sorular) {
      const a = r[q.no], b = bol.get(q.no), ad = q.ders || 'Diğer';
      if (a === 'X') continue;
      const k = deger[b] ??= yksSoruDegeri(s, o, q.no); ekle(ad, a === 'Y' ? -k / puanYanlis(s) : a === 'B' ? 0 : k, k);
    }
    for (const [ad, y] of Object.entries(c)) ekle('@' + dersAlani(ad), y.v, y.tam);
    for (const y of Object.values(c)) y.tam = Math.ceil(y.tam - 1e-6);
    return c;
  })[ders];
  return x?.tam ? x : null;
}
/** Puanın ÖSYM 2026 dağılımındaki yaklaşık sırası (okul puanı eklenmemiş sınav puanı). */
function yksSira(tur, v) {
  const l = YKS.dagilim[tur], i = Math.min(19, Math.max(0, Math.floor((500 - v) / 20))), ust = 500 - i * 20, p = (ust - v) / 20;
  const n = Math.exp(Math.log(l[i]) + (Math.log(l[i + 1]) - Math.log(l[i])) * p), b = n < 1000 ? 10 : n < 10000 ? 100 : 1000;
  return Math.max(1, Math.round(n / b) * b);
}
/** LGS puanının 2026'daki yaklaşık yüzdelik dilimi. */
function lgsDilim(v) {
  const i = LGS_DILIM.findIndex(([p]) => v >= p);
  if (i < 0) return 'yüzdelik dilim: %35’ten sonra';
  const [p1, d1] = LGS_DILIM[i], [p0, d0] = LGS_DILIM[Math.max(0, i - 1)], d = p0 === p1 ? d1 : d1 + (d0 - d1) * (v - p1) / (p0 - p1);
  return `yüzdelik dilim: yaklaşık %${fmt(d, d < 1 ? 2 : d < 10 ? 1 : 0)}`;
}
const yksSiraYazi = (tur, v) => tur === 'LGS' ? lgsDilim(v) : 'yaklaşık ' + yksSira(tur, v).toLocaleString('tr-TR') + '. sıra';
/** Puan ölçeği: toplamda 100–500; derste 0'dan dersin en çok kazandırabileceği puana kadar. */
function puanOlcegi(min, tam) {
  return AN.ders ? soruOlcegi(min, tam) : { a: 100, b: 500, ticks: [100, 150, 200, 250, 300, 350, 400, 450, 500] };
}

// ---- Gösterim ----
/** Bir sınavın ders ders puan tablosu. */
function yksTabloHtml(s, o) {
  const c = yksSonuc(s, o), ayt = c.oturum === 'AYT', tur = puanTuruBul(s, o), P = YKS.puan[tur], p = yksPuan(s, o);
  const satir = Object.keys(YKS.bolum).filter(k => c.testler[k] && P.katsayi[k]).map(k => {
    const x = c.testler[k], B = YKS.bolum[k], kat = P.katsayi[k] * x.olcek;
    return `<tr><td>${esc(B.ad)}</td><td class="sag"><b>${fmt(x.net * kat, 1)}</b></td><td class="sag">${fmt(x.net, 2)}</td><td class="sag">${fmt(kat, 2)}</td><td class="sag ${x.standart >= 50 ? 'yks-ust' : 'yks-alt'}">${fmt(x.standart, 1)}</td><td class="sag tek-satir">${fmt(B.ort, 1)} ± ${fmt(B.ss, 1)}</td><td class="sag tek-satir">${x.d} / ${x.y} / ${x.b}</td></tr>`;
  });
  if (!satir.length) return '';
  let ek = '';
  if (ayt && c.tyt) {
    const t = yksTestler(c.tyt, o), v = Object.entries(t).reduce((a, [k, x]) => a + x.net * x.olcek * (P.katsayi[k] || 0), 0);
    ek = `<tr><td>TYT’den gelen puan <small class="muted">(${esc(c.tyt.ad)})</small></td><td class="sag"><b>${fmt(v, 1)}</b></td><td colspan="5"></td></tr>`;
  }
  return `<div class="tablewrap"><table class="nd-tablo yks-tablo"><thead><tr><th>Ders</th><th class="sag">Kazandırdığı puan</th><th class="sag">Net</th><th class="sag">1 netin puanı</th><th class="sag">Standart puan</th><th class="sag">Türkiye doğru ortalaması ± standart sapma</th><th class="sag">Doğru / Yanlış / Boş</th></tr></thead><tbody>
    ${satir.join('')}${ek}<tr><td>Başlangıç puanı</td><td class="sag"><b>${fmt(P.taban, 1)}</b></td><td colspan="5"></td></tr>${p ? `<tr class="yks-toplam"><td>Tahmini ${tur} puanı</td><td class="sag"><b>${fmt(p.v, 1)}</b></td><td colspan="5">${yksSiraYazi(tur, p.v)}</td></tr>` : ''}</tbody></table></div>`;
}
/** Nokta ayrıntısında netin yanındaki puan: sınavın bütününden hesaplanan TYT, AYT (SAY / EA / SÖZ) ya da LGS puanı. */
function yksKpi(s, o) {
  if (!PUAN_TURLERI.includes(sinavTuru(s))) return null;
  const c = yksSonuc(s, o), p = yksPuan(s, o);
  return p ? { ad: `Tahmini ${p.tur} puanı`, deger: fmt(p.v, 1), alt: yksSiraYazi(p.tur, p.v) + (c.eksik?.[p.tur]?.length ? ` · <span title="${esc(c.eksik[p.tur].join(', '))}">girilmeyen ${c.eksik[p.tur].length} test 0 net sayıldı</span>` : '') }
    : { ad: `Tahmini ${sinavTuru(s)} puanı`, deger: '—', alt: esc(c.neden || 'Bu puan türünün bütün testleri çözülmemiş.') };
}
/** Öğrencinin öbür AYT puan türleri ve istenirse ders ders puan tablosu. */
function yksKutuHtml(s, o, tablo) {
  const c = yksSonuc(s, o), p = yksPuan(s, o);
  const diger = Object.entries(c.puanlar).filter(([k]) => k !== p?.tur).map(([k, v]) => `${k} ${fmt(v, 1)}`).join(' · '), t = tablo ? yksTabloHtml(s, o) : '';
  return diger || t ? `<div class="yks-kutu">${diger ? `<p class="yks-diger">Diğer puan türleri: ${diger}</p>` : ''}${t}</div>` : '';
}
const yksAciklama = () => `<details class="yks-nasil"><summary>Puan nasıl hesaplanıyor?</summary>
  <p>TYT ve AYT’de ÖSYM’nin, LGS’de MEB’in ${YKS.yil} verileri kullanılır; 2027 için hesap değişikliği duyurulmadı. Her dersin ortalaması ve standart sapması farklı olduğu için 1 netin puanı da derse göre değişir. <b>Standart puan</b> 50 ise öğrenci Türkiye ortalamasındadır; her 10 puan bir standart sapma demektir.</p>
  <p>Puan = başlangıç puanı + her dersin neti × 1 netin puanı. Yanlış cevap, doğrunun dörtte biri (LGS’de üçte biri) kadar puan götürür. AYT puanına, tarihi en yakın TYT denemesi de katılır (%40 TYT, %60 AYT).</p>
  <p>Bu bir tahmindir: ÖSYM ve MEB net katsayılarını yayımlamaz; ÖSYM yalnız ağırlıkları, ortalamaları ve sapmaları yayımlar. Okul başarı puanı eklenmemiştir. ÖSYM konu ve soru için ayrı standart sapma da yayımlamaz; konu ve sorunun değeri, dersinin katsayısından hesaplanır.</p></details>`;
/** Öğrenci Analizi: seçili sınavların puanları ve son sınavın ders ders tablosu. */
function yksOgrenciKart(o, sinavlar) {
  const l = sinavlar.filter(s => PUAN_TURLERI.includes(sinavTuru(s)));
  if (!l.length) return '';
  const son = PUAN_TURLERI.map(t => l.find(s => sinavTuru(s) === t && yksPuan(s, o))).filter(Boolean);
  return `<div class="card yks-kart"><h2>Tahmini sınav puanı</h2>
    <div class="tablewrap"><table class="nd-tablo"><thead><tr><th>Sınav</th><th class="sag">Net</th><th>Puan türü</th><th class="sag">Tahmini puan</th><th class="sag">Yaklaşık sıra / dilim</th></tr></thead><tbody>
    ${l.map(s => { const p = yksPuan(s, o), n = sinavPuan(s, o); return `<tr><td>${esc(s.ad)} <small class="muted">${tarihTr(s.tarih)}</small></td><td class="sag">${n ? fmt(n.net, 2) : '—'}</td>${p ? `<td>${p.tur}</td><td class="sag"><b>${fmt(p.v, 1)}</b></td><td class="sag">${yksSiraYazi(p.tur, p.v).replace('yaklaşık ', '')}</td>` : `<td colspan="3" class="muted small">${esc(yksSonuc(s, o).neden || 'Bu puan türünün bütün testleri çözülmemiş.')}</td>`}</tr>`; }).join('')}</tbody></table></div>
    ${son.map(s => `<h3>${esc(s.ad)} · ders ders puan</h3>${yksTabloHtml(s, o)}`).join('')}${yksAciklama()}</div>`;
}
