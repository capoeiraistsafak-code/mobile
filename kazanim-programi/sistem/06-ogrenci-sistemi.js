/* Kritik Kazanım Takip · Öğrenci sistemi (zincirin 1. halkası): Rehberlik verilerinden öğrenci analizi
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

const sinifYaz = id => { const c = sinifBul(id); return c ? sinifKisa(c) : 'Sınıfsız'; };

/** Öğrenci sonuçlarından ortak hesaplar. Her biri ilk istendiğinde BİR kez yapılır, bütün sorular aynı sonucu kullanır. */
class OgrenciBaglam {
  #kayit; #ders; #islenme; #hazir = new Map();
  constructor(anahtar, kayit, ders = '', islenme = 'tum') { this.anahtar = anahtar; this.#kayit = kayit; this.#ders = ders; this.#islenme = islenme; }
  #bir(ad, fn) { if (!this.#hazir.has(ad)) this.#hazir.set(ad, fn()); return this.#hazir.get(ad); }
  get kayit() { return this.#kayit; }
  get ders() { return this.#ders; }
  /** Her satır bir öğrencinin bir sınavı: {s, o, d, y, b, n, oran, bos, yanlis, net, fark} (fark = sınav ortalamasına göre) */
  get satirlar() {
    return this.#bir('satir', () => {
      const l = [], ort = new Map();
      for (const { s, o } of this.#kayit) {
        const p = sinavPuan(s, o, this.#islenme); if (!p) continue;
        const t = { d: 0, y: 0, b: 0, net: 0 };
        for (const [ad, x] of Object.entries(p.dersler)) if (dersSecimUyar(ad, this.#ders)) { t.d += x.d; t.y += x.y; t.b += x.b; t.net += x.net; }
        const n = t.d + t.y + t.b; if (!n) continue;
        const r = { s, o, p, ...t, n, oran: t.d / n * 100, bos: t.b / n * 100, yanlis: t.y / n * 100 };
        l.push(r); if (!ort.has(s.id)) ort.set(s.id, []); ort.get(s.id).push(r.oran);
      }
      ort.forEach((v, k) => ort.set(k, Istatistik.ort(v)));
      l.forEach(r => { r.fark = r.oran - ort.get(r.s.id); });
      return l.sort((a, b) => cmpTr(a.s.tarih || '', b.s.tarih || ''));
    });
  }
  get sinavlar() { return this.#bir('sinav', () => [...Istatistik.grupla(this.satirlar, r => r.s.id).values()].map(l => ({ s: l[0].s, l, ort: Istatistik.ort(l.map(r => r.oran)), siniflar: new Set(l.map(r => r.o.sinifId)) }))); }
  /** Öğrenci öğrenci: sınavları, gidişi (sınav ortalamasına göre), dalgalanması ve katılımı */
  get ogrenciler() {
    return this.#bir('ogr', () => [...Istatistik.grupla(this.satirlar, r => r.o.id).values()].map(l => {
      const o = l[0].o, girilecek = this.sinavlar.filter(x => x.siniflar.has(o.sinifId)).length;
      return { o, l, n: l.length, oran: Istatistik.ort(l.map(r => r.oran)), son: l[l.length - 1].oran, fark: Istatistik.ort(l.map(r => r.fark)), gidis: Istatistik.gidis(l.map(r => r.fark)), sapma: Istatistik.sapma(l.map(r => r.fark)),
        bos: Istatistik.ort(l.map(r => r.bos)), bosGidis: Istatistik.gidis(l.map(r => r.bos)), yanlis: Istatistik.ort(l.map(r => r.yanlis)), katilim: girilecek ? l.length / girilecek * 100 : null, kacan: girilecek - l.length };
    }));
  }
  get siniflar() {
    return this.#bir('sinif', () => [...Istatistik.grupla(this.ogrenciler, x => x.o.sinifId)].map(([id, l]) => {
      const satir = this.satirlar.filter(r => r.o.sinifId === id), mevcut = S.ogrenciler.filter(o => o.sinifId === id).length, sinav = this.sinavlar.filter(x => x.siniflar.has(id));
      return { id, ad: sinifYaz(id), l, mevcut, oran: Istatistik.ort(satir.map(r => r.oran)), fark: Istatistik.ort(satir.map(r => r.fark)), bos: Istatistik.ort(satir.map(r => r.bos)), yanlis: Istatistik.ort(satir.map(r => r.yanlis)), katilim: sinav.length && mevcut ? satir.length / (sinav.length * mevcut) * 100 : null, gidis: Istatistik.ort(l.map(x => x.gidis)) };
    }).sort((a, b) => b.oran - a.oran));
  }
  get dersler() {
    return this.#bir('ders', () => {
      const m = new Map(), son = this.sinavlar.slice(-Math.max(1, Math.floor(this.sinavlar.length / 2))).map(x => x.s.id), sonSet = new Set(this.sinavlar.length > 1 ? son : []);
      this.satirlar.forEach(r => Object.entries(r.p.dersler).forEach(([ad, x]) => { if (!dersSecimUyar(ad, this.#ders)) return; const t = m.get(ad) || { ad, d: 0, y: 0, b: 0, ilk: [], son: [] }; t.d += x.d; t.y += x.y; t.b += x.b; if (x.n) (sonSet.has(r.s.id) ? t.son : t.ilk).push(x.oran); m.set(ad, t); }));
      return [...m.values()].map(t => ({ ...t, n: t.d + t.y + t.b, oran: t.d / (t.d + t.y + t.b) * 100, bos: t.b / (t.d + t.y + t.b) * 100, yanlis: t.y / (t.d + t.y + t.b) * 100, gidis: t.ilk.length && t.son.length ? Istatistik.ort(t.son) - Istatistik.ort(t.ilk) : null })).sort((a, b) => a.oran - b.oran);
    });
  }
  /** Konu konu doğru / yanlış / boş. kolayYanlis: herkesin çoğunlukla yaptığı soruda yapılan yanlış (dikkat). */
  get konular() {
    return this.#bir('konu', () => {
      const m = new Map(); let kolayYanlis = 0, yanlis = 0;
      for (const { s, l } of this.sinavlar) {
        const ogr = l.map(r => S.sonuclar[s.id][r.o.id]), isl = sinavIslenmisSorular(s);
        for (const q of s.sorular) {
          const ders = q.ders || 'Diğer'; if (!dersSecimUyar(ders, this.#ders)) continue;
          const islendi = isl.has(q); if (this.#islenme !== 'tum' && islendi !== (this.#islenme === 'islenmis')) continue;
          let d = 0, y = 0, b = 0; for (const r of ogr) { const v = r[q.no]; if (v === 'X') continue; if (v === 'Y') y++; else if (v === 'B') b++; else d++; }
          const n = d + y + b; if (!n) continue;
          const konu = soruKonu(q), k = ders + '|' + konu, t = m.get(k) || { ders, konu, d: 0, y: 0, b: 0, n: 0, islendi }; t.d += d; t.y += y; t.b += b; t.n += n; t.islendi ||= islendi; m.set(k, t);
          yanlis += y; if (n >= 4 && d / n >= .7) kolayYanlis += y;
        }
      }
      const liste = [...m.values()].map(t => ({ ...t, oran: t.d / t.n * 100, kayip: t.y + t.b })).sort((a, b) => b.kayip - a.kayip);
      return { liste, kolayYanlis, yanlis, kayip: liste.reduce((a, t) => a + t.kayip, 0) };
    });
  }
}

const BOS_VERI = 'Rehberlik bölümünden sınav sonuçlarını yükleyin ya da yukarıdaki süzgeçleri genişletin.';
/** Öğrenci sorularının ortak atası: veri yoksa hesap denenmez. */
class OgrenciSorusu extends SoruYontemi {
  constructor(kod, soru, aciklama) { super(kod, soru, aciklama); }
  hesapla(b, p) { return b.satirlar.length ? this._cevap(b, new Cevap(), p) : Cevap.yetersiz(BOS_VERI); }
  _cevap() { return this._soyut('_cevap'); }
  /** Anketteki bir alan düşükse cevaba neden olarak katılır. */
  _anket(c, alanlar, oneri) { alanlar.map(a => AnketBilgisi.boyut('analiz', a)).filter(x => x && x.v < 60).forEach(x => c.neden(`Ankette “${x.ad}” düşük (${Yazi.sayi(x.v)} / 100)`, `“${x.anket}” sonucuna göre öğrenciler bu alanda zorlanıyor.`, oneri, x.v < 40 ? 'kotu' : 'orta', 70 - x.v / 2)); }
}
class BosSorusu extends OgrenciSorusu {   // ayrıntılı boş bırakma analizi (kendi grafikleriyle)
  constructor() { super('bos', 'Öğrenciler soruları neden boş bırakıyor?', 'Boşların hangi derslerde, konularda, soruların hangi kısmında ve hangi öğrencilerde toplandığına bakılarak olası nedenler çıkarılır.'); }
  _cevap(b, c) {
    const a = bosAnaliz(b.kayit, b.ders); if (!a) return Cevap.yetersiz(BOS_VERI);
    c.ozetle(`Soruların ${Yazi.yuzde(bosOran(a.top))} kadarı boş bırakılmış.`);
    bosNedenler(a).forEach(x => { const [neden, oneri] = x.aciklama.split(' Öneri: '); c.neden(x.ad, neden, oneri ? oneri.replace(/^aşağıda /, '').replace(/^./, h => h.toLocaleUpperCase('tr')) : '', x.k === 'iyi' ? 'iyi' : 'orta', x.k === 'iyi' ? 0 : Math.min(80, 20 + bosOran(a.top))); });
    this._anket(c, ['Sınav kaygısı', 'Süre yönetimi'], 'Rehberlikte sınav kaygısı ve süre kullanımı çalışması yap');
    return c;
  }
  html(b, param, rapor = false) {
    if (!b.kayit.length) return Cevap.yetersiz(BOS_VERI).html();
    const ek = AnketBilgisi.secim('analiz', 'Boş nedeni'), an = ek.length ? new CubukGrafik('Öğrencilere göre boş bırakma nedeni (anket)', ek.map(x => ({ ad: x.ad, v: x.n })), { birim: v => `${v} kişi` }).html() : '';
    if (!rapor) return bosSekmeBolum(b.kayit) + an;
    const a = bosAnaliz(b.kayit); return a ? `<div class="rapor-grafik">${bosGrafikHtml(AN.bosGrafik || 'cizgi', b.kayit, a, 760)}</div>${bosSekmeHtml(b.kayit, true)}${an}` : Cevap.yetersiz(BOS_VERI).html();
  }
}
class DususSorusu extends OgrenciSorusu {
  constructor() { super('dusus', 'Bazı öğrencilerin başarısı neden düşüyor?', 'Öğrencinin ilk ve son sınavları, sınavın zorluğundan etkilenmemesi için sınav ortalamasına göre karşılaştırılır.'); }
  _cevap(b, c) {
    const l = b.ogrenciler.filter(x => x.gidis != null); if (!l.length) return Cevap.yetersiz('Her öğrencinin en az iki sınavı olmalı.');
    const dus = l.filter(x => x.gidis <= -5).sort((x, y) => x.gidis - y.gidis), oran = dus.length / l.length * 100;
    c.ozetle(dus.length ? `${l.length} öğrencinin ${dus.length} tanesi, girdiği sınavların ortalamasına göre en az 5 puan geriledi.` : 'Belirgin biçimde gerileyen öğrenci yok.')
      .kpi('Gerileyen öğrenci', String(dus.length), Yazi.yuzde(oran)).kpi('Yükselen öğrenci', String(l.filter(x => x.gidis >= 5).length), 'en az 5 puan').kpi('En büyük düşüş', dus.length ? Yazi.fark(dus[0].gidis) : '—', dus.length ? adSoyad(dus[0].o) : '');
    if (dus.length) {
      const bosArtan = dus.filter(x => x.bosGidis >= 5), katilmayan = dus.filter(x => x.kacan >= 2), digerK = Istatistik.ort(l.filter(x => !dus.includes(x)).map(x => x.katilim)), dusK = Istatistik.ort(dus.map(x => x.katilim));
      if (bosArtan.length) c.neden('Boş bırakma arttı', `Gerileyen ${dus.length} öğrencinin ${bosArtan.length} tanesinde boş oranı da en az 5 puan yükseldi: ${Yazi.liste(bosArtan.map(x => adSoyad(x.o)))}.`, 'Bu öğrencilerle birebir görüş; süre ve motivasyon durumunu sor', 'kotu', 40 + oran / 2);
      if (katilmayan.length || (digerK != null && dusK < digerK - 10)) c.neden('Denemelere katılım düzensiz', `Gerileyenlerin katılımı ${Yazi.yuzde(dusK)}, öbür öğrencilerin ${Yazi.yuzde(digerK)}.`, 'Kaçırılan denemeleri telafi ettir, veliyi bilgilendir', 'kotu', 45);
      const ders = DususSorusu.dersDususu(dus); if (ders.length) c.neden(`Düşüş en çok ${ders[0].ad} dersinde`, `Gerileyen öğrencilerin ${ders[0].ad} başarısı ilk sınavlarına göre ${Yazi.fark(ders[0].v)} değişti.`, `${ders[0].ad} için bu öğrencilere küçük grup etüdü aç`, 'orta', 45);
      const etut = dus.filter(x => !(S.etutler || []).some(e => (e.ogrenciler || []).includes(x.o.id))); if (etut.length && (S.etutler || []).length) c.neden('Gerileyenlerin bir kısmı etüde hiç alınmamış', `${etut.length} öğrencinin etüt kaydı yok: ${Yazi.liste(etut.map(x => adSoyad(x.o)))}.`, 'Bu öğrencileri etüt planına ekle', 'orta', 50);
      this._anket(c, ['Motivasyon', 'Çalışma düzeni', 'Dikkat'], 'Rehberlikte çalışma programı ve hedef görüşmesi yap');
      c.grafik(new FarkGrafik('En çok gerileyenler', dus.slice(0, 10).map(x => ({ ad: adSoyad(x.o), alt: sinifYaz(x.o.sinifId), v: x.gidis }))));
      if (ders.length > 1) c.grafik(new FarkGrafik('Gerileyen öğrencilerde derslerin değişimi', ders));
      c.tablo('Gerileyen öğrenciler', ['Öğrenci', 'Sınıf', '#Sınav', '#Değişim', '#Boş değişimi', '#Katılım'], dus.map(x => [adSoyad(x.o), sinifYaz(x.o.sinifId), x.n, Yazi.fark(x.gidis), Yazi.fark(x.bosGidis), Yazi.yuzde(x.katilim)]));
    } else c.neden('Genel gidiş dengeli', 'Öğrencilerin sınav ortalamasına göre yerleri korunuyor.', '', 'iyi');
    return c.not('Değişim: son sınavların ortalaması ile ilk sınavların ortalaması arasındaki fark. Az sınavı olan öğrencide tek bir kötü gün de düşüş gibi görünebilir.');
  }
  /** Gerileyen öğrencilerin hangi derslerde düştüğü */
  static dersDususu(l) {
    const m = new Map();
    l.forEach(x => { const y = Math.floor(x.l.length / 2), ort = (k, ad) => Istatistik.ort(k.map(r => r.p.dersler[ad]?.oran)); Object.keys(x.l[0].p.dersler).forEach(ad => { const a = ort(x.l.slice(-y), ad), b = ort(x.l.slice(0, y), ad); if (a == null || b == null) return; if (!m.has(ad)) m.set(ad, []); m.get(ad).push(a - b); }); });
    return [...m].map(([ad, v]) => ({ ad, v: Istatistik.ort(v) })).filter(x => x.v < 0).sort((a, b) => a.v - b.v).slice(0, 8);
  }
}
class YanlisSorusu extends OgrenciSorusu {
  constructor() { super('yanlis', 'Yanlışların nedeni bilgi eksiği mi, dikkatsizlik mi?', 'Çoğu öğrencinin doğru yaptığı sorudaki yanlış “dikkat”, çoğunun yapamadığı sorudaki yanlış “konu eksiği” sayılır.'); }
  _cevap(b, c) {
    const k = b.konular; if (!k.yanlis) return Cevap.yetersiz('Bu seçimde yanlış cevap yok.');
    const dik = k.kolayYanlis / k.yanlis * 100, l = k.liste.filter(x => x.n >= 4 && x.y).map(x => ({ ...x, yo: x.y / x.n * 100 })).sort((x, y) => y.yo - x.yo), islenmemis = k.liste.filter(x => !x.islendi).reduce((t, x) => t + x.y, 0) / k.yanlis * 100;
    c.ozetle(dik >= 35 ? `Yanlışların ${Yazi.yuzde(dik)} kadarı, çoğunluğun doğru yaptığı kolay sorularda: dikkat ve soru okuma önemli bir etken.` : `Yanlışların büyük bölümü (${Yazi.yuzde(100 - dik)}) çoğunluğun da zorlandığı sorularda: asıl neden konu eksiği.`)
      .kpi('Yanlış cevap', String(k.yanlis)).kpi('Kolay soruda yanlış', Yazi.yuzde(dik), 'dikkat / soru okuma').kpi('En çok yanlış yapılan konu', l[0]?.konu || '—', l[0] ? Yazi.yuzde(l[0].yo) : '');
    if (dik >= 20) c.neden('Dikkat ve soru okuma', `${k.kolayYanlis} yanlış, en az %70 doğru yapılan sorularda.`, 'Soru kökünü işaretleme ve kontrol turu alışkanlığı kazandır', dik >= 35 ? 'kotu' : 'orta', dik);
    if (l.length) c.neden(`Konu eksiği: ${l[0].konu}`, `${l[0].ders} · cevapların ${Yazi.yuzde(l[0].yo)} kadarı yanlış.`, `${l[0].ders} – ${l[0].konu} konusunu yeniden anlat, ardından kısa test uygula`, 'kotu', 30 + l[0].yo / 2);
    if (islenmemis >= 25 && k.liste.some(x => x.islendi)) c.neden('Henüz işlenmemiş konular', `Yanlışların ${Yazi.yuzde(islenmemis)} kadarı “işlendi” işaretlenmemiş konulardan.`, 'Deneme konularını işlenen müfredata göre seç ya da işlenen konuları güncelle', 'orta', 30);
    this._anket(c, ['Hata inceleme', 'Dikkat'], 'Yanlış defteri tutma çalışması başlat');
    return c.grafik(new YuzdeGrafik('En çok yanlış yapılan konular', l.slice(0, 10).map(x => ({ ad: x.konu, alt: x.ders, v: x.yo })))).tablo('Konular', ['Konu', 'Ders', '#Cevap', '#Yanlış', '#Boş', '#Başarı'], l.slice(0, 25).map(x => [x.konu, x.ders, x.n, x.y, x.b, Yazi.yuzde(x.oran)])).not('Bu ayrım bir tahmindir; öğrenciye yanlışını anlattırmak en güvenilir yoldur.');
  }
}
class KonuSorusu extends OgrenciSorusu {
  constructor() { super('konu', 'Hangi konular başarıyı en çok düşürüyor?', 'Kaybedilen (yanlış + boş) soruların hangi konularda toplandığını ve önce hangisine çalışılacağını gösterir.'); }
  _cevap(b, c) {
    const k = b.konular, l = k.liste.filter(x => x.kayip); if (!l.length) return Cevap.yetersiz('Kaybedilen soru yok.');
    let t = 0; const yari = l.findIndex(x => (t += x.kayip) >= k.kayip / 2) + 1, islenmis = l.filter(x => x.islendi);
    c.ozetle(`Kaybedilen soruların yarısı ${yari} konudan geliyor. Başta “${l[0].konu}” (${l[0].ders}) var.`).kpi('Kaybedilen soru', String(k.kayip), 'yanlış + boş').kpi('Konu sayısı', String(k.liste.length)).kpi('Kaybın yarısı', `${yari} konu`, 'önce bunlara çalışın');
    (islenmis.length ? islenmis : l).slice(0, 3).forEach((x, i) => c.neden(`${x.konu} (${x.ders})`, `Kaybın ${Yazi.yuzde(x.kayip / k.kayip * 100, 1)} kadarı bu konudan. Başarı ${Yazi.yuzde(x.oran)}.${x.islendi ? ' Konu işlenmiş; tekrar gerekiyor.' : ''}`, `${x.ders} – ${x.konu} için tekrar ve etüt planla`, i ? 'orta' : 'kotu', 55 - i * 8));
    return c.grafik(new CubukGrafik('En çok soru kaybettiren konular', l.slice(0, 12).map(x => ({ ad: x.konu, alt: x.ders, v: x.kayip })), { birim: v => `${v} soru` })).tablo('Öncelik sırası', ['Konu', 'Ders', '#Kayıp', '#Yanlış', '#Boş', '#Başarı', 'İşlendi mi?'], l.slice(0, 40).map(x => [x.konu, x.ders, x.kayip, x.y, x.b, Yazi.yuzde(x.oran), x.islendi ? 'Evet' : 'İşaretlenmemiş']));
  }
}
class KatilimSorusu extends OgrenciSorusu {
  constructor() { super('katilim', 'Öğrenciler denemelere neden katılmıyor?', 'Sınıfının girdiği denemelere girmeyen öğrenciler, sınıflara ve aylara göre incelenir.'); }
  _cevap(b, c) {
    const l = b.ogrenciler, sl = b.siniflar.filter(x => x.katilim != null), gir = new Set(l.map(x => x.o.id)), hic = S.ogrenciler.filter(o => sl.some(x => x.id === o.sinifId) && !gir.has(o.id)), toplam = sl.reduce((t, x) => t + x.mevcut, 0), genel = toplam ? sl.reduce((t, x) => t + x.katilim * x.mevcut, 0) / toplam : null;
    if (genel == null) return Cevap.yetersiz(BOS_VERI);
    const kac = l.filter(x => x.kacan >= 2).sort((x, y) => y.kacan - x.kacan), il = Istatistik.iliski(l.map(x => ({ x: x.katilim, y: x.fark }))), kotu = sl.slice().sort((x, y) => x.katilim - y.katilim)[0];
    c.ozetle(`Denemelere katılım ${Yazi.yuzde(genel)}.${kac.length + hic.length ? ` ${kac.length + hic.length} öğrenci düzenli katılmıyor.` : ' Düzenli katılmayan öğrenci yok.'}`).kpi('Katılım', Yazi.yuzde(genel)).kpi('En az 2 sınav kaçıran', String(kac.length), 'öğrenci').kpi('Hiç girmeyen', String(hic.length), 'öğrenci');
    if (sl.length > 1 && kotu.katilim < genel - 5) c.neden(`${kotu.ad} sınıfında katılım düşük`, `${Yazi.yuzde(kotu.katilim)}; genel ${Yazi.yuzde(genel)}. Sorun sınıfa özgü olabilir (saat, duyuru, başka sınavla çakışma).`, `${kotu.ad} sınıfının deneme saatini ve duyurusunu gözden geçir`, 'kotu', 55);
    if (kac.length || hic.length) c.neden('Belirli öğrenciler sürekli kaçırıyor', Yazi.liste([...hic, ...kac.map(x => x.o)].map(adSoyad), 5) + '.', 'Velileri ara; katılmama nedenini Müşteri Destek’e kaydet', 'kotu', 40 + Math.min(40, (kac.length + hic.length) / Math.max(1, toplam) * 100));
    if (il.r != null && il.r >= .2) c.neden('Katılmayanın başarısı da düşük', `Katılım ile başarı arasında ${il.ad}.`, 'Katılımı artırmayı akademik hedef olarak izle', 'orta', 35);
    const ort = AnketBilgisi.boyut('analiz', 'Sınav ortamı'); if (ort && ort.v < 60) c.neden('Sınav ortamı memnuniyeti düşük', `Ankette ${Yazi.sayi(ort.v)} / 100.`, 'Sınav salonu düzenini iyileştir', 'orta', 40);
    if (genel >= 90) c.neden('Katılım iyi', 'Öğrencilerin büyük bölümü denemelere düzenli giriyor.', '', 'iyi');
    return c.grafik(new YuzdeGrafik('Sınıflara göre katılım', sl.slice().sort((x, y) => x.katilim - y.katilim).map(x => ({ ad: x.ad, v: x.katilim, alt: `${x.mevcut} öğrenci` })))).tablo('Düzenli katılmayanlar', ['Öğrenci', 'Sınıf', '#Kaçırdığı', '#Katılım'], [...hic.map(o => [adSoyad(o), sinifYaz(o.sinifId), 'hepsi', '%0']), ...kac.map(x => [adSoyad(x.o), sinifYaz(x.o.sinifId), x.kacan, Yazi.yuzde(x.katilim)])]);
  }
}
class SinifSorusu extends OgrenciSorusu {
  constructor() { super('sinif', 'Sınıflar arasında neden fark var?', 'Sınıflar başarı, boş, yanlış ve katılım bakımından yan yana konur; farkın nereden geldiği aranır.'); }
  _cevap(b, c) {
    const l = b.siniflar; if (l.length < 2) return Cevap.yetersiz('Karşılaştırmak için en az iki sınıfın sonucu gerekir.');
    const ust = l[0], alt = l[l.length - 1], f = ust.oran - alt.oran;
    c.ozetle(`En yüksek ${ust.ad} (${Yazi.yuzde(ust.oran)}), en düşük ${alt.ad} (${Yazi.yuzde(alt.oran)}); arada ${Yazi.sayi(f)} puan var.`).kpi('Sınıf sayısı', String(l.length)).kpi('En yüksek', ust.ad, Yazi.yuzde(ust.oran)).kpi('En düşük', alt.ad, Yazi.yuzde(alt.oran));
    const ek = [['bos', 'boş bırakma', 'Süre ve soru çözme cesareti üzerine çalış'], ['yanlis', 'yanlış', 'Konu tekrarı ve yanlış analizi yap']].map(([k, ad, o]) => ({ ad, o, v: alt[k] - ust[k] })).sort((x, y) => y.v - x.v)[0];
    if (f >= 5 && ek.v > 2) c.neden(`Farkın büyük kısmı ${ek.ad} oranından`, `${alt.ad} sınıfında ${ek.ad} oranı ${ust.ad} sınıfından ${Yazi.sayi(ek.v, 1)} puan fazla.`, `${alt.ad}: ${ek.o}`, 'kotu', 40 + Math.min(30, f));
    if (alt.katilim != null && ust.katilim != null && alt.katilim < ust.katilim - 10) c.neden('Katılım farkı', `${alt.ad} ${Yazi.yuzde(alt.katilim)}, ${ust.ad} ${Yazi.yuzde(ust.katilim)}.`, `${alt.ad} sınıfında deneme katılımını artır`, 'orta', 40);
    const ger = l.filter(x => x.gidis != null && x.gidis <= -3); if (ger.length) c.neden('Geriye giden sınıflar', ger.map(x => `${x.ad} (${Yazi.fark(x.gidis)})`).join(', ') + '.', `${ger[0].ad} sınıfının öğretmenleriyle değerlendirme toplantısı yap`, 'kotu', 55);
    return c.grafik(new YuzdeGrafik('Sınıfların başarısı', l.map(x => ({ ad: x.ad, v: x.oran })))).tablo('Sınıf karşılaştırması', ['Sınıf', '#Öğrenci', '#Başarı', '#Boş', '#Yanlış', '#Katılım', '#Değişim'], l.map(x => [x.ad, x.mevcut, Yazi.yuzde(x.oran), Yazi.yuzde(x.bos), Yazi.yuzde(x.yanlis), Yazi.yuzde(x.katilim), Yazi.fark(x.gidis)])).not('Sınıflar farklı sınavlara girmişse başarı yüzdeleri doğrudan karşılaştırılamaz; yukarıdan tek sınav türü ve düzey seçin.');
  }
}
class DersSorusu extends OgrenciSorusu {
  constructor() { super('ders', 'Hangi derste, neden geride kalıyoruz?', 'Derslerin başarısı, boş ve yanlış oranlarıyla birlikte; geçmişe göre değişimi.'); }
  _cevap(b, c) {
    const l = b.dersler; if (!l.length) return Cevap.yetersiz(BOS_VERI);
    const z = l[0], g = l[l.length - 1], bosTon = z.bos > z.yanlis, dus = l.filter(x => x.gidis != null && x.gidis <= -3).sort((x, y) => x.gidis - y.gidis);
    c.ozetle(l.length === 1 ? `${z.ad} başarısı ${Yazi.yuzde(z.oran)}.` : `En zayıf ders ${z.ad} (${Yazi.yuzde(z.oran)}), en güçlü ders ${g.ad} (${Yazi.yuzde(g.oran)}).`).kpi('En zayıf ders', z.ad, Yazi.yuzde(z.oran)).kpi('Gerileyen ders', String(dus.length), dus.map(x => x.ad).join(', ')).kpi('Ders sayısı', String(l.length));
    c.neden(`${z.ad}: ${bosTon ? 'daha çok boş bırakılıyor' : 'daha çok yanlış yapılıyor'}`, `Boş ${Yazi.yuzde(z.bos)}, yanlış ${Yazi.yuzde(z.yanlis)}. ${bosTon ? 'Öğrenci soruya giremiyor: konu eksiği, güven ya da süre.' : 'Öğrenci soruyu deniyor ama yanlış yapıyor: kavram yanılgısı ya da dikkat.'}`, bosTon ? `${z.ad} için kolaydan zora soru çözme etüdü aç` : `${z.ad} dersinde yanlış yapılan soruları sınıfta çöz`, 'kotu', 60 - z.oran / 3);
    dus.slice(0, 2).forEach(x => c.neden(`${x.ad} geriliyor`, `Son sınavlarda ${Yazi.fark(x.gidis)}.`, `${x.ad} öğretmeniyle son konuların işlenişini değerlendir`, 'kotu', 45 - x.gidis));
    return c.grafik(new YuzdeGrafik('Derslerin başarısı', l.map(x => ({ ad: x.ad, v: x.oran })))).grafik(new FarkGrafik('Son sınavlardaki değişim', l.filter(x => x.gidis != null).map(x => ({ ad: x.ad, v: x.gidis })))).tablo('Dersler', ['Ders', '#Başarı', '#Yanlış', '#Boş', '#Değişim'], l.map(x => [x.ad, Yazi.yuzde(x.oran), Yazi.yuzde(x.yanlis), Yazi.yuzde(x.bos), Yazi.fark(x.gidis)]));
  }
}
class EtutSorusu extends OgrenciSorusu {
  constructor() { super('etut', 'Verilen etütler işe yarıyor mu?', 'Etüde katılan öğrencilerin o konudaki başarısı etütten önce ve sonra ölçülür; aynı konuda etüt almayanların değişimiyle karşılaştırılır.'); }
  _cevap(b, c) {
    const et = S.etutler || []; if (!et.length) return Cevap.yetersiz('Henüz verilmiş etüt kaydı yok. Rehberlik → Etüt sekmesinde “verildi” işaretledikçe burada etkisi ölçülür.');
    const konuNo = new Map(), soruAnahtar = new Map();
    b.sinavlar.forEach(({ s, l }) => { const sev = sinifBul(l[0].o.sinifId)?.seviye; s.sorular.forEach(q => { const t = soruEtutKonusu(s, q, sev), ks = new Set([`${norm(q.ders)}|${norm(soruKonu(q))}`, ...(t ? [`${norm(t.ders)}|${norm(t.ad)}`] : [])]); ks.forEach(k => { if (!konuNo.has(k)) konuNo.set(k, new Map()); const m = konuNo.get(k); if (!m.has(s)) m.set(s, []); m.get(s).push(q.no); }); }); });
    const satirSinav = new Map(b.sinavlar.map(x => [x.s, x.l]));
    const sonuc = et.map(e => {
      const m = konuNo.get(`${norm(e.ders)}|${norm(e.konu)}`); if (!m) return null; const kat = new Set(e.ogrenciler || []), t = { kat: [[0, 0], [0, 0]], dis: [[0, 0], [0, 0]] };
      m.forEach((nolar, s) => { const sonra = String(s.tarih || '') > String(e.tarih || '') ? 1 : 0; satirSinav.get(s).forEach(r => { const g = t[kat.has(r.o.id) ? 'kat' : 'dis'][sonra], v = S.sonuclar[s.id][r.o.id]; nolar.forEach(no => { if (v[no] === 'X') return; g[1]++; if (v[no] !== 'Y' && v[no] !== 'B') g[0]++; }); }); });
      const o = ([d, n]) => (n >= 3 ? d / n * 100 : null), k0 = o(t.kat[0]), k1 = o(t.kat[1]), d0 = o(t.dis[0]), d1 = o(t.dis[1]);
      return { e, once: k0, sonra: k1, deg: k0 != null && k1 != null ? k1 - k0 : null, dis: d0 != null && d1 != null ? d1 - d0 : null };
    }).filter(Boolean), olc = sonuc.filter(x => x.deg != null);
    if (!olc.length) return Cevap.yetersiz(`${et.length} etüt kaydı var ama henüz ölçülemiyor: aynı konudan hem etütten önce hem etütten sonra yapılmış sınav gerekir.`);
    const deg = Istatistik.ort(olc.map(x => x.deg)), karsi = olc.filter(x => x.dis != null), dis = Istatistik.ort(karsi.map(x => x.dis)), net = dis == null ? null : Istatistik.ort(karsi.map(x => x.deg - x.dis));
    c.ozetle(`Etütlere katılanların o konudaki başarısı ortalama ${Yazi.fark(deg)} değişti${dis == null ? '.' : `; aynı dönemde katılmayanlarda değişim ${Yazi.fark(dis)}.`}`).kpi('Ölçülebilen etüt', `${olc.length} / ${et.length}`).kpi('Katılanlarda değişim', Yazi.fark(deg)).kpi('Katılmayanlarda', Yazi.fark(dis)).kpi('Etüdün farkı', Yazi.fark(net), 'katılan − katılmayan');
    const iyi = (net ?? deg) >= 3; c.neden(iyi ? 'Etütler olumlu görünüyor' : 'Etütlerin belirgin bir etkisi görünmüyor', `${olc.length} etüt ölçüldü.`, iyi ? '' : 'Etüt gruplarını küçült, sonunda aynı konudan kısa test uygula', iyi ? 'iyi' : 'orta', iyi ? 0 : 50);
    return c.grafik(new FarkGrafik('Etüt etüt değişim', olc.slice().sort((x, y) => y.deg - x.deg).slice(0, 12).map(x => ({ ad: x.e.konu, alt: `${x.e.ders} · ${tarihTr(x.e.tarih)}`, v: x.deg })))).tablo('Etütler', ['Etüt', 'Tarih', '#Katılan', '#Önce', '#Sonra', '#Değişim', '#Katılmayanlar'], olc.map(x => [`${x.e.ders} · ${x.e.konu}`, tarihTr(x.e.tarih), (x.e.ogrenciler || []).length, Yazi.yuzde(x.once), Yazi.yuzde(x.sonra), Yazi.fark(x.deg), Yazi.fark(x.dis)])).not('Etüde genelde zorlanan öğrenciler alınır; bu öğrenciler etüt olmasa da bir miktar toparlanabilir. Sonucu kesin kanıt değil, güçlü bir ipucu sayın.');
  }
}
class DalgaSorusu extends OgrenciSorusu {
  constructor() { super('dalga', 'Bazı öğrencilerin sonuçları neden dalgalanıyor?', 'Bir sınavda yüksek, öbüründe düşük yapan öğrenciler: bilgisi var ama sonucu güvenilir değil.'); }
  _cevap(b, c) {
    const l = b.ogrenciler.filter(x => x.n >= 3 && x.sapma != null); if (!l.length) return Cevap.yetersiz('Bu soru için öğrencinin en az üç sınavı gerekir.');
    const ort = Istatistik.ort(l.map(x => x.sapma)), s = l.slice().sort((x, y) => y.sapma - x.sapma), cok = s.filter(x => x.sapma >= Math.max(8, ort * 1.4)), il = Istatistik.iliski(l.map(x => ({ x: x.bos, y: x.sapma })));
    c.ozetle(cok.length ? `${cok.length} öğrencinin sonucu sınavdan sınava belirgin biçimde değişiyor.` : 'Öğrencilerin sonuçları genel olarak tutarlı.').kpi('Dalgalanan öğrenci', String(cok.length), `${l.length} öğrenci içinde`).kpi('Ortalama oynama', `±${Yazi.sayi(ort, 1)} puan`).kpi('En çok oynayan', adSoyad(s[0].o), `±${Yazi.sayi(s[0].sapma, 1)} puan`);
    if (cok.length) c.neden('Sınav günü koşulları ve kaygı', `${Yazi.liste(cok.map(x => adSoyad(x.o)))}: iyi yaptığı sınavlar bilginin olduğunu gösteriyor.`, 'Bu öğrencilere sınav öncesi rutin ve kaygı çalışması öner', 'orta', 40); else c.neden('Tutarlı sonuçlar', 'Belirgin dalgalanan öğrenci yok.', '', 'iyi');
    if (il.r >= .3) c.neden('Boş bırakanlarda oynama fazla', `Boş oranı ile oynama arasında ${il.ad}.`, 'Soru seçme ve süre taktiği çalıştır', 'orta', 30);
    this._anket(c, ['Sınav kaygısı'], 'Rehberlikte sınav kaygısı grubu kur');
    return c.grafik(new CubukGrafik('Sınavdan sınava oynama', s.slice(0, 10).map(x => ({ ad: adSoyad(x.o), alt: sinifYaz(x.o.sinifId), v: x.sapma })), { birim: v => `±${Yazi.sayi(v, 1)}` })).grafik(new SacilimGrafik('Ortalama başarı ve oynama', l.map(x => ({ x: x.oran, y: x.sapma, ad: adSoyad(x.o) })), { xAd: 'Ortalama başarı (%)', yAd: 'Oynama (puan)' })).tablo('Öğrenciler', ['Öğrenci', 'Sınıf', '#Sınav', '#Ortalama', '#Oynama'], s.slice(0, 25).map(x => [adSoyad(x.o), sinifYaz(x.o.sinifId), x.n, Yazi.yuzde(x.oran), `±${Yazi.sayi(x.sapma, 1)}`]));
  }
}
class CalismaSorusu extends OgrenciSorusu {
  constructor() { super('calisma', 'Çalışma alışkanlığı başarıyı etkiliyor mu?', 'Ders çalışma anketindeki alanlar, aynı öğrencinin sınav başarısıyla karşılaştırılır.'); }
  _cevap(b, c) {
    const kis = AnketBilgisi.kisiler('ogrenci'), l = b.ogrenciler.filter(x => kis.has(x.o.id)), alan = ['Çalışma düzeni', 'Hata inceleme', 'Süre yönetimi', 'Sınav kaygısı', 'Motivasyon', 'Destek alma', 'Dikkat'];
    const s = alan.map(ad => ({ ad, cift: l.map(x => ({ x: kis.get(x.o.id).boyutlar.get(ad), y: x.fark, ad: adSoyad(x.o) })).filter(p => Number.isFinite(p.x)) })).map(x => ({ ...x, il: Istatistik.iliski(x.cift) })).filter(x => x.il.r != null).sort((x, y) => Math.abs(y.il.r) - Math.abs(x.il.r));
    if (!s.length) return Cevap.yetersiz('“Ders çalışma ve motivasyon anketi”ni en az 5 öğrenciye uygulayın (Anket sonuçları sekmesi).');
    const en = s[0]; c.ozetle(Math.abs(en.il.r) >= .2 ? `Başarıyla en çok birlikte değişen alan “${en.ad}”: ${en.il.ad}.` : 'Anketteki alanlar ile başarı arasında belirgin bir ilişki görünmüyor.').kpi('Eşleşen öğrenci', String(l.length)).kpi('En güçlü ilişki', en.ad, en.il.ad);
    s.filter(x => x.il.r >= .3).slice(0, 2).forEach(x => c.neden(`${x.ad} önemli görünüyor`, `Bu alanda yüksek puan veren öğrencilerin başarısı da yüksek (${x.il.n} öğrenci).`, `“${x.ad}” puanı düşük öğrencilerle birebir çalışma yap`, 'orta', 40));
    s.map(x => ({ ad: x.ad, v: Istatistik.ort(x.cift.map(p => p.x)) })).filter(x => x.v < 50).slice(0, 2).forEach(x => c.neden(`${x.ad} düşük`, `Ortalama ${Yazi.sayi(x.v)} / 100.`, `“${x.ad}” için rehberlik etkinliği planla`, 'kotu', 55));
    return c.grafik(new SacilimGrafik(`${en.ad} ve başarı`, en.cift, { xAd: `${en.ad} (0–100)`, yAd: 'Sınav ortalamasına göre başarı farkı' })).tablo('Alanlar', ['Alan', '#Öğrenci', '#Ortalama', 'Başarıyla ilişkisi'], s.map(x => [x.ad, x.il.n, Yazi.sayi(Istatistik.ort(x.cift.map(p => p.x))), x.il.ad])).not('İki şeyin birlikte değişmesi birinin öbürüne neden olduğunu kanıtlamaz; az öğrenciyle çıkan ilişki rastlantı olabilir.');
  }
}

class OgrenciSistemi extends AnalizSistemi {
  #onbellek = new SurumluOnbellek(20);
  constructor() { super('analiz', 'Öğrenci Gelişim Analizi'); }
  _yontemListesi() { return [new BosSorusu(), new DususSorusu(), new YanlisSorusu(), new KonuSorusu(), new DersSorusu(), new SinifSorusu(), new KatilimSorusu(), new EtutSorusu(), new DalgaSorusu(), new CalismaSorusu()]; }
  get _panel() { return $('#anIcerik'); }
  get _eylemKategori() { return 'Akademik'; }
  _genelCiz(animasyon = false) { cizAnalizModul(animasyon === true); }
  baglam(genel = false) {
    if (genel) return this.#onbellek.al('genel', () => new OgrenciBaglam('genel', mssHesap('', '').sinavOzet.flatMap(({ s }) => Object.keys(S.sonuclar[s.id]).map(ogrenciBul).filter(o => o && sinifBul(o.sinifId) && (!mssGercekVar() || !sinifBul(o.sinifId).ornek)).map(o => ({ s, o })))));
    const k = JSON.stringify([AN.kurumTip, AN.ogretmen, AN.kapsam, AN.sinifSec, AN.donem, AN.tur, AN.ders, AN.islenme]);
    return this.#onbellek.al(k, () => new OgrenciBaglam(k, anVeri(), AN.ders, AN.islenme || 'tum'));
  }
  kapsam() { return `${kapsamAd()} · ${AN.tur || 'Bütün sınav türleri'} · ${AN.ders ? dersSecimAdi(AN.ders) : 'Bütün dersler'}`; }
  _raporDilimleri() { return [{ k: '@toplam', ad: 'Toplam (bütün dersler)' }, { k: '@sozel', ad: 'Sözel dersler' }, { k: '@sayisal', ad: 'Sayısal dersler' }, ...anDersler().map(d => ({ k: d, ad: d }))]; }
  _dilimIle(k, fn) { const y = AN.ders; AN.ders = k === '@toplam' ? '' : k; try { return fn(); } finally { AN.ders = y; } }
  _raporDonem() { return { ad: `${RAPOR_DONEM_AD[AN.donem] || ''} istatistik raporu`, aralik: raporAralik(anVeri().map(k => k.s), donemBaslangic()) }; }
  get gosterge() {
    const y = v => Yazi.yuzde(v, 1), kis = f => r => { const k = AnketBilgisi.kisiler('ogrenci').get(r.o.id); return k ? f(k) : null; };
    return { ornek: 'Hangi sınıfta boş bırakma neden yüksek?', kayitlar: b => b.satirlar,
      olculer: [{ k: 'oran', ad: 'Başarı yüzdesi', al: r => r.oran, yaz: y }, { k: 'fark', ad: 'Sınav ortalamasına göre fark', al: r => r.fark, yaz: v => Yazi.fark(v), oneri: false }, { k: 'net', ad: 'Net', al: r => r.net, yaz: v => Yazi.sayi(v, 1), oneri: false }, { k: 'bos', ad: 'Boş yüzdesi', al: r => r.bos, yaz: y, iyi: 'dusuk' }, { k: 'yanlis', ad: 'Yanlış yüzdesi', al: r => r.yanlis, yaz: y, iyi: 'dusuk' }, { k: 'sinav', ad: 'Girilen sınav sayısı', al: () => 1, yaz: v => Yazi.sayi(v), toplam: true },
        ...['Çalışma düzeni', 'Motivasyon', 'Sınav kaygısı', 'Süre yönetimi'].map(a => ({ k: 'a:' + a, ad: `Anket: ${a} (0–100)`, al: kis(k => k.boyutlar.get(a)), yaz: v => Yazi.sayi(v), oneri: false }))],
      kirilimlar: [{ k: 'sinif', ad: 'Sınıfa göre', al: r => sinifYaz(r.o.sinifId) }, { k: 'seviye', ad: 'Düzeye göre', al: r => sinifBul(r.o.sinifId)?.seviye }, { k: 'kurum', ad: 'Kuruma göre', al: r => KURUM[sinifBul(r.o.sinifId)?.kurum]?.ad }, { k: 'ogrenci', ad: 'Öğrenciye göre', al: r => adSoyad(r.o) }, { k: 'sinav', ad: 'Sınava göre', al: r => r.s.ad, oneri: false }, { k: 'tur', ad: 'Sınav türüne göre', al: r => sinavTuru(r.s), oneri: false }, { k: 'ay', ad: 'Aya göre (zaman)', al: r => String(r.s.tarih || '').slice(0, 7), sirali: true }] };
  }
  /** Öbür sistemlere verdiği bilgi: bütün öğrencilerin özeti ve erken uyarılar */
  cikti() {
    return this.#onbellek.al('cikti', () => {
      const b = this.baglam(true), h = mssHesap('', ''), oz = new Map(b.ogrenciler.map(x => [x.o.id, x])), risk = new Map(h.riskler.map(r => [r.o.id, r]));
      return { b, h, ogr: h.ogrenciler.map(o => ({ o, ozet: oz.get(o.id) || null, risk: risk.get(o.id) || null })) };
    });
  }
}
