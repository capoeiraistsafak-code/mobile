/* Kritik Kazanım Takip · Personel sistemi (zincirin 2. halkası): öğrenci analizinden öğretmen ve personel analizi
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

/** Tek bir personelin bütün ölçüleri (gerektikçe hesaplanır). */
class PersonelOzeti {
  #p; #h = null; #ogr = null;
  constructor(p, tur = '') { this.#p = p; this.tur = tur; }
  get p() { return this.#p; }
  get id() { return this.#p.id; }
  get ad() { return this.#p.ad; }
  get brans() { return this.#p.brans || ''; }
  get ogretmen() { return ppOgretmenMi(this.#p); }
  get #hesap() { return this.#h ||= this.ogretmen ? ppHesap(this.#p, 'oran', this.tur) : { ogr: 0, sinavlar: [] }; }
  get sinavSayisi() { return this.#hesap.sinavlar.length; }
  get ogrenciSayisi() { return this.#ogr ??= S.ogrenciler.filter(o => (this.#p.siniflar || []).includes(o.sinifId)).length; }
  get sinifSayisi() { return (this.#p.siniflar || []).length; }
  /** Sınıflarının, aynı sınava giren herkese göre ortalama farkı (bütün sınavlar) */
  get fark() { return Istatistik.ort(this.#hesap.sinavlar.map(x => x.fark)); }
  /** Bu farkın zaman içindeki değişimi: öğretmenin KATKISINA farktan daha yakın ölçü */
  get gelisim() { return Istatistik.gidis(this.#hesap.sinavlar.map(x => x.fark)); }
  get gozlem() { return ppGozlemPuan(this.#p); }
  get saha() { return ppSahaPuan(this.#p); }
  get hedef() { return ppHedefOran(this.#p); }
  get anket() { return ppAnketPuan(this.#p); }
  get destek() { return ppDestekKatki(this.#p); }
  get toplam() { return ppToplamPuan(this.#p, this.#hesap, 'oran'); }
}
const personelSatiri = x => [x.ad, x.brans || x.p.nitelik || '—'];

class PersonelSorusu extends SoruYontemi {
  constructor(kod, soru, aciklama) { super(kod, soru, aciklama); }
  hesapla(b, p) { return b.liste.length ? this._cevap(b, new Cevap(), p) : Cevap.yetersiz('Önce personel ekleyin; öğretmenlerin branşını ve sınıflarını seçin.'); }
  _cevap() { return this._soyut('_cevap'); }
}
class GeriSinifSorusu extends PersonelSorusu {
  constructor() { super('fark', 'Bazı öğretmenlerin sınıfları neden kurum ortalamasının altında?', 'Sınıfların kuruma göre farkı; gözlem, öğrenci anketi ve gelişimle birlikte okunur.'); }
  _cevap(b, c) {
    const l = b.liste.filter(x => x.fark != null).sort((x, y) => x.fark - y.fark); if (!l.length) return Cevap.yetersiz('Branşı ve sınıfı seçili, sınav sonucu olan öğretmen yok.');
    const alt = l.filter(x => x.fark <= -3);
    c.ozetle(alt.length ? `${l.length} öğretmenin ${alt.length} tanesinin sınıfları kurum ortalamasının en az 3 puan altında.` : 'Belirgin biçimde ortalamanın altında kalan öğretmen yok.').kpi('Karşılaştırılan öğretmen', String(l.length)).kpi('Ortalamanın altında', String(alt.length)).kpi('En düşük fark', Yazi.fark(l[0].fark), l[0].ad);
    alt.slice(0, 4).forEach(x => {
      const ip = [];
      if (x.gelisim >= 2) ip.push(`ama sınıfları yükseliyor (${Yazi.fark(x.gelisim)}); sınıf zaten zayıf başlamış olabilir`); else if (x.gelisim <= -2) ip.push(`fark zamanla büyüyor (${Yazi.fark(x.gelisim)})`);
      if (x.gozlem != null && x.gozlem < 60) ip.push(`ders gözlemi düşük (${Yazi.sayi(x.gozlem)})`); if (x.anket != null && x.anket < 60) ip.push(`öğrenci anketi düşük (${Yazi.sayi(x.anket)})`); if (x.gozlem == null) ip.push('ders gözlemi yapılmamış; neden bilinmiyor');
      const iyi = x.gelisim >= 2; c.neden(`${x.ad} (${x.brans})`, `Kuruma göre ${Yazi.fark(x.fark)}; ${ip.join('; ') || 'öbür ölçüler normal'}. ${x.sinavSayisi} sınava dayanıyor.`, iyi ? '' : x.gozlem == null ? `${x.ad} için ders gözlemi yap` : `${x.ad} ile gelişim görüşmesi yap, zümresinden destek planla`, iyi ? 'iyi' : 'kotu', iyi ? 0 : 45 - x.fark);
    });
    if (!alt.length) c.neden('Denge iyi', 'Öğretmenlerin sınıfları birbirine yakın.', '', 'iyi');
    return c.grafik(new FarkGrafik('Öğretmenlerin sınıflarının kuruma göre farkı', l.map(x => ({ ad: x.ad, alt: x.brans, v: x.fark })))).tablo('Öğretmenler', ['Öğretmen', 'Branş', '#Fark', '#Gelişim', '#Gözlem', '#Anket', '#Sınav'], l.map(x => [...personelSatiri(x), Yazi.fark(x.fark), Yazi.fark(x.gelisim), Yazi.sayi(x.gozlem), Yazi.sayi(x.anket), x.sinavSayisi])).not('Fark, sınıfın başlangıç düzeyinden de etkilenir. Tek ölçüyle öğretmen hakkında karar vermeyin; gelişim, gözlem ve anketi birlikte okuyun.');
  }
}
class IlerletenSorusu extends PersonelSorusu {
  constructor() { super('gelisim', 'Hangi öğretmen sınıfını ileri taşıyor, ne yapıyor?', 'Sınıfların kuruma göre farkının ilk sınavlardan son sınavlara değişimi.'); }
  _cevap(b, c) {
    const l = b.liste.filter(x => x.gelisim != null).sort((x, y) => y.gelisim - x.gelisim); if (!l.length) return Cevap.yetersiz('Öğretmenin sınıflarının en az iki sınavı olmalı.');
    const en = l[0], yuk = l.filter(x => x.gelisim >= 1), dus = l.filter(x => x.gelisim <= -1);
    c.ozetle(en.gelisim > 0 ? `Sınıflarını en çok ilerleten ${en.ad} (${Yazi.fark(en.gelisim)}).` : 'Bu dönemde sınıfları kuruma göre ilerleyen öğretmen yok.').kpi('İlerleyen', String(yuk.length), 'öğretmen').kpi('Gerileyen', String(dus.length), 'öğretmen').kpi('Karşılaştırılan', String(l.length));
    if (yuk.length) { const kr = PP_GOZLEM_KRITER.map(([k, ad]) => ({ ad, v: Istatistik.ort(yuk.flatMap(x => (x.p.gozlemler || []).map(g => +g.puan?.[k] || NaN))) })).filter(x => x.v != null).sort((x, y) => y.v - x.v)[0]; c.neden(`${en.ad} örnek alınabilir`, kr ? `İlerleten öğretmenlerin gözlemlerinde en güçlü yan “${kr.ad}”.` : 'Ne yaptığını görmek için ders gözlemi ekleyin.', `${en.ad} zümresine örnek ders anlatsın`, 'iyi', 0); }
    dus.slice(-3).reverse().forEach(x => c.neden(`${x.ad} geriliyor`, `Sınıflarının kuruma göre farkı ${Yazi.fark(x.gelisim)} değişti.`, `${x.ad} ile son konuların işlenişini ve sınıf durumunu görüş`, 'kotu', 45 - x.gelisim));
    return c.grafik(new FarkGrafik('Sınıflardaki değişim', l.map(x => ({ ad: x.ad, alt: x.brans, v: x.gelisim })))).tablo('Öğretmenler', ['Öğretmen', 'Branş', '#Gelişim', '#Şu anki fark', '#Sınav'], l.map(x => [...personelSatiri(x), Yazi.fark(x.gelisim), Yazi.fark(x.fark), x.sinavSayisi]));
  }
}
class GorusSorusu extends PersonelSorusu {
  constructor() { super('gorus', 'Öğrencilerin öğretmen hakkındaki görüşü sonuçlarla uyuşuyor mu?', 'Kimliksiz öğrenci anketi, sınav farkı ve ders gözlemi yan yana konur.'); }
  _cevap(b, c) {
    const l = b.liste.filter(x => x.anket != null).sort((x, y) => x.anket - y.anket); if (!l.length) return Cevap.yetersiz(`“Öğrenci gözüyle öğretmen değerlendirme” anketini uygulayın; bir öğretmen için en az ${ANKET_EN_AZ} cevap gerekir.`);
    const ort = Istatistik.ort(l.map(x => x.anket)); c.ozetle(`Öğretmenlerin öğrenci anketi ortalaması 100 üzerinden ${Yazi.sayi(ort)}. En düşük puan ${l[0].ad} (${Yazi.sayi(l[0].anket)}).`).kpi('Değerlendirilen', String(l.length), 'öğretmen').kpi('Ortalama', `${Yazi.sayi(ort)} / 100`);
    l.forEach(x => {
      const zayif = AnketBilgisi.ogretmen(x.id).boyutlar[0];
      if (x.anket >= 70 && x.fark <= -3) c.neden(`${x.ad}: seviliyor ama sonuç düşük`, `Anket ${Yazi.sayi(x.anket)}, kuruma göre fark ${Yazi.fark(x.fark)}. İletişim iyi; ölçme ve soru çözümü yetersiz olabilir.`, `${x.ad} dersinde kazanım testlerini artırsın`, 'orta', 45);
      else if (x.anket < 60 && x.fark >= 3) c.neden(`${x.ad}: sonuç iyi ama öğrenci memnun değil`, `Anket ${Yazi.sayi(x.anket)}; en zayıf alan “${zayif?.ad}”. Memnuniyetsizlik kayıt yenilemeyi etkileyebilir.`, `${x.ad} ile “${zayif?.ad}” konusunda görüş`, 'orta', 45);
      else if (x.anket < 60) c.neden(`${x.ad}: anket düşük`, `Anket ${Yazi.sayi(x.anket)}; en zayıf alan “${zayif?.ad}” (${Yazi.sayi(zayif?.v)}).`, `${x.ad} için “${zayif?.ad}” gelişim hedefi belirle`, 'kotu', 60);
    });
    if (l[0].anket >= 60) c.neden('Öğrenciler genel olarak memnun', 'Bütün öğretmenlerin puanı 60’ın üzerinde.', '', 'iyi');
    return c.grafik(new YuzdeGrafik('Öğrenci anketi puanı', l.map(x => ({ ad: x.ad, alt: x.brans, v: x.anket })), { birim: v => Yazi.sayi(v) })).tablo('Üç ölçü yan yana', ['Öğretmen', 'Branş', '#Anket', '#Gözlem', '#Kuruma göre fark'], l.map(x => [...personelSatiri(x), Yazi.sayi(x.anket), Yazi.sayi(x.gozlem), Yazi.fark(x.fark)]));
  }
}
class GozlemSorusu extends PersonelSorusu {
  constructor() { super('gozlem', 'Derslerde hangi öğretmenlik becerisi zayıf?', 'Ders gözlemlerindeki ölçütlerin ortalaması; hizmet içi eğitim konusunu seçmek için.'); }
  _cevap(b, c) {
    const g = b.liste.flatMap(x => (x.p.gozlemler || []).map(z => ({ x, z }))), og = b.liste.filter(x => x.ogretmen), hic = og.filter(x => !(x.p.gozlemler || []).length); if (!g.length) return Cevap.yetersiz('Henüz ders gözlemi yok. Öğretmeni seçip “Ders gözlemi” sekmesinden ekleyin.');
    const l = PP_GOZLEM_KRITER.map(([k, ad]) => ({ ad, v: (Istatistik.ort(g.map(({ z }) => +z.puan?.[k] || NaN)) ?? NaN) * 25 })).filter(x => Number.isFinite(x.v)).sort((x, y) => x.v - y.v); if (!l.length) return Cevap.yetersiz('Gözlemlerde puan girilmemiş.');
    c.ozetle(`En zayıf beceri “${l[0].ad}” (${Yazi.sayi(l[0].v)} / 100), en güçlü beceri “${l[l.length - 1].ad}”.`).kpi('Gözlem', String(g.length)).kpi('Gözlenmeyen öğretmen', String(hic.length));
    c.neden(`${l[0].ad} güçlendirilmeli`, `${g.length} gözlemin ortalaması ${Yazi.sayi(l[0].v)} / 100.`, `“${l[0].ad}” konusunda hizmet içi eğitim düzenle`, l[0].v < 60 ? 'kotu' : 'orta', 70 - l[0].v / 2);
    if (hic.length) c.neden('Hiç gözlenmeyen öğretmen var', Yazi.liste(hic.map(x => x.ad)) + '.', 'Bu öğretmenler için gözlem takvimi çıkar', 'orta', 35);
    return c.grafik(new YuzdeGrafik('Becerilerin ortalaması', l, { birim: v => Yazi.sayi(v) })).tablo('Öğretmenler', ['Öğretmen', 'Branş', '#Gözlem sayısı', '#Puan'], og.map(x => [...personelSatiri(x), (x.p.gozlemler || []).length, Yazi.sayi(x.gozlem)])).not('Tek gözlem yanıltabilir; her öğretmeni dönemde birkaç kez, mümkünse farklı kişilerle gözleyin.');
  }
}
class YukSorusu extends PersonelSorusu {
  constructor() { super('yuk', 'Öğretmenlerin iş yükü dengeli mi?', 'Öğrenci, sınıf ve veli talebi sayıları karşılaştırılır.'); }
  _cevap(b, c) {
    const l = b.liste.filter(x => x.ogretmen && x.sinifSayisi).sort((x, y) => y.ogrenciSayisi - x.ogrenciSayisi); if (l.length < 2) return Cevap.yetersiz('En az iki öğretmenin sınıfları seçili olmalı.');
    const ort = Istatistik.ort(l.map(x => x.ogrenciSayisi)), cok = l.filter(x => x.ogrenciSayisi > ort * 1.4), il = Istatistik.iliski(l.map(x => ({ x: x.ogrenciSayisi, y: x.fark }))), an = AnketBilgisi.boyut('personel', 'İş yükü');
    c.ozetle(cok.length ? `${Yazi.liste(cok.map(x => x.ad))}: öğrenci sayısı ortalamanın en az %40 üzerinde.` : 'Öğrenci sayıları öğretmenler arasında dengeli dağılmış.').kpi('Öğretmen başına öğrenci', Yazi.sayi(ort, 1)).kpi('En yüksek yük', String(l[0].ogrenciSayisi), l[0].ad).kpi('En düşük yük', String(l[l.length - 1].ogrenciSayisi), l[l.length - 1].ad);
    if (cok.length) c.neden('Yük birkaç öğretmende toplanmış', cok.map(x => `${x.ad} ${x.ogrenciSayisi} öğrenci`).join(', ') + '.', 'Sınıf ve etüt dağılımını yeniden planla', 'orta', 45); else c.neden('Dağılım dengeli', 'Belirgin bir yığılma yok.', '', 'iyi');
    if (il.r <= -.3) c.neden('Yük arttıkça başarı düşüyor olabilir', `Öğrenci sayısı ile sınıf başarısı arasında ${il.ad}.`, 'Yükü yüksek öğretmenlere destek ver', 'orta', 40);
    if (an && an.v < 60) c.neden('Personel iş yükünden memnun değil', `Ankette ${Yazi.sayi(an.v)} / 100.`, 'Nöbet ve ek görev dağılımını gözden geçir', 'kotu', 60);
    return c.grafik(new CubukGrafik('Öğretmen başına öğrenci', l.map(x => ({ ad: x.ad, alt: x.brans, v: x.ogrenciSayisi })), { birim: v => Yazi.sayi(v) })).tablo('Yük tablosu', ['Öğretmen', 'Branş', '#Sınıf', '#Öğrenci', '#Açık talep'], l.map(x => [...personelSatiri(x), x.sinifSayisi, x.ogrenciSayisi, x.destek.acik]));
  }
}
class MufredatSorusu extends PersonelSorusu {
  constructor() { super('mufredat', 'Müfredat hangi derste neden geride?', 'İşlenen konu oranı, o dersin öğretmenleri ve başarısıyla birlikte.'); }
  _cevap(b, c) {
    const h = b.ogrenci.h, l = h.mufredat.filter(x => x.n >= 3).map(x => ({ ...x, v: x.isl / x.n * 100 })).sort((x, y) => x.v - y.v); if (!l.some(x => x.isl)) return Cevap.yetersiz('Henüz “işlendi” işaretlenen konu yok. Rehberlik → Eşleştirme sekmesinden işaretleyin.');
    const ort = Istatistik.ort(l.map(x => x.v)), geri = l.filter(x => x.v < ort - 10), dersB = new Map(b.ogrenci.b.dersler.map(x => [norm(x.ad), x])), og = d => b.liste.filter(x => norm(x.brans) === norm(d));
    c.ozetle(geri.length ? `Müfredatta en geride ${geri[0].ders}: konuların ${Yazi.yuzde(geri[0].v)} kadarı işlenmiş (ortalama ${Yazi.yuzde(ort)}).` : 'Dersler müfredatta birbirine yakın ilerliyor.').kpi('İşlenen konu', Yazi.yuzde(h.konuIsl / h.konuN * 100), `${h.konuIsl} / ${h.konuN}`).kpi('Geride kalan ders', String(geri.length));
    geri.slice(0, 4).forEach(x => { const o = og(x.ders); c.neden(`${x.ders} geride`, `${x.isl} / ${x.n} konu. ${o.length ? `Öğretmen: ${Yazi.liste(o.map(z => z.ad))}.` : 'Bu branşta kayıtlı öğretmen yok.'}`, o.length ? `${x.ders} için ek ders ya da hızlandırılmış plan yap` : `${x.ders} için öğretmen planla`, o.length ? 'orta' : 'kotu', 40 + (ort - x.v) / 2); });
    return c.grafik(new YuzdeGrafik('Derslere göre işlenen konu', l.slice(0, 15).map(x => ({ ad: x.ders, v: x.v, alt: `${x.isl} / ${x.n}` })))).tablo('Dersler', ['Ders', '#İşlenen', '#Başarı', 'Öğretmenler'], l.map(x => [x.ders, Yazi.yuzde(x.v), Yazi.yuzde(dersB.get(norm(x.ders))?.oran), og(x.ders).map(z => z.ad).join(', ') || '—'])).not('Bu tablo yalnız “işlendi” işaretlerine dayanır; işaretlenmeyen konu işlenmemiş görünür.');
  }
}
class HedefSorusu extends PersonelSorusu {
  constructor() { super('hedef', 'Gelişim hedefleri neden tamamlanmıyor?', 'Personele verilen hedeflerin durumu ve geciken tarihler.'); }
  _cevap(b, c) {
    const l = b.liste.flatMap(x => (x.p.hedefler || []).map(h => ({ x, h }))); if (!l.length) return Cevap.yetersiz('Henüz gelişim hedefi verilmemiş.');
    const tam = l.filter(z => z.h.durum === 'Tamamlandı'), gec = l.filter(z => z.h.durum === 'Devam ediyor' && z.h.termin && z.h.termin < bugun()), tarihsiz = l.filter(z => z.h.durum !== 'Tamamlandı' && !z.h.termin);
    c.ozetle(`${l.length} hedefin ${tam.length} tanesi tamamlandı, ${gec.length} tanesinin tarihi geçti.`).kpi('Tamamlanan', Yazi.yuzde(tam.length / l.length * 100), `${tam.length} / ${l.length}`).kpi('Tarihi geçen', String(gec.length)).kpi('Tarihsiz', String(tarihsiz.length));
    if (gec.length) c.neden('Tarihi geçen hedefler izlenmemiş', gec.slice(0, 3).map(z => `${z.x.ad}: ${z.h.metin}`).join('; ') + '.', 'Geciken hedefler için ayda bir kısa görüşme koy', 'kotu', 45);
    if (tarihsiz.length) c.neden('Tarihi olmayan hedef var', `${tarihsiz.length} hedefin son tarihi yok.`, 'Her hedefe son tarih yaz', 'orta', 25);
    const des = AnketBilgisi.boyut('personel', 'Gelişim desteği'); if (des && des.v < 60) c.neden('Personel yeterli destek almadığını söylüyor', `Ankette “Gelişim desteği” ${Yazi.sayi(des.v)} / 100.`, 'Hedefle birlikte eğitim ve zaman desteği ver', 'orta', 45);
    if (!gec.length && !tarihsiz.length) c.neden('Takip iyi', 'Geciken hedef yok.', '', 'iyi');
    return c.tablo('Hedefler', ['Personel', 'Hedef', 'Son tarih', 'Durum'], l.sort((x, y) => cmpTr(x.h.termin || '9', y.h.termin || '9')).map(z => [z.x.ad, z.h.metin, z.h.termin ? tarihTr(z.h.termin) : '—', gec.includes(z) ? 'Tarihi geçti' : z.h.durum]));
  }
}
class MemnunSorusu extends PersonelSorusu {
  constructor() { super('memnun', 'Personel memnun mu, bizimle kalmak istiyor mu?', 'Kimliksiz personel anketinin sonuçları. Tek tek kişiler gösterilmez.'); }
  _cevap(b, c) {
    const a = AnketBilgisi.sonlar('personel').find(x => x.kim === 'Personel' && !x.hakkinda); if (!a) return Cevap.yetersiz(`“Personel memnuniyet anketi”ni uygulayın; sonuçlar en az ${ANKET_EN_AZ} cevapla görünür.`);
    const by = a.boyutlar(), kal = by.find(x => x.ad === 'Kurumda kalma'), nps = a.nps, z = by.filter(x => x.ad !== 'Tavsiye' && x.ad !== 'Kurumda kalma'), kat = b.liste.length ? Math.min(100, a.n / b.liste.length * 100) : null;
    c.ozetle(`Personel memnuniyeti 100 üzerinden ${Yazi.sayi(a.puan())}.${kal ? ` Kurumda kalma isteği ${Yazi.sayi(kal.v)}.` : ''}${z[0] ? ` En zayıf alan “${z[0].ad}”.` : ''}`).kpi('Cevaplayan', String(a.n), kat != null ? `personelin ${Yazi.yuzde(kat)} kadarı` : '').kpi('Memnuniyet', `${Yazi.sayi(a.puan())} / 100`).kpi('Kurumda kalma isteği', kal ? `${Yazi.sayi(kal.v)} / 100` : '—');
    if (nps) c.kpi('Tavsiye skoru', Yazi.fark(nps.skor, '', 0), '−100 ile +100 arası');
    z.filter(x => x.v < 60).slice(0, 3).forEach(x => c.neden(`“${x.ad}” memnuniyeti düşük (${Yazi.sayi(x.v)})`, `“${a.ad}” sonucu.`, `“${x.ad}” için personelle toplantı yap ve bir iyileştirme duyur`, x.v < 45 ? 'kotu' : 'orta', 80 - x.v / 2));
    if (kal && kal.v < 60) c.neden('Ayrılma isteği yüksek olabilir', `Kurumda kalma isteği ${Yazi.sayi(kal.v)} / 100. Öğretmen değişikliği velinin kayıt kararını da etkiler.`, 'Sözleşme görüşmelerini erkene al', 'kotu', 75);
    if (!z.some(x => x.v < 60)) c.neden('Belirgin bir memnuniyetsizlik yok', 'Bütün alanlar 60’ın üzerinde.', '', 'iyi');
    return c.grafik(new YuzdeGrafik('Alanlara göre memnuniyet', by, { birim: v => Yazi.sayi(v) }));
  }
}
class TalepHiziSorusu extends PersonelSorusu {
  constructor() { super('talep', 'Veli taleplerini kim, ne kadar hızlı çözüyor?', 'Müşteri Destek kayıtlarının sorumlulara göre dağılımı ve çözüm süresi.'); }
  _cevap(b, c) {
    const l = b.liste.map(x => ({ x, d: x.destek })).filter(z => z.d.toplam).sort((p, q) => q.d.toplam - p.d.toplam); if (!l.length) return Cevap.yetersiz('Sorumlusu seçilmiş destek kaydı yok.');
    const ort = Istatistik.ort(l.map(z => z.d.sure)), gec = l.filter(z => z.d.gecikti), yavas = l.filter(z => ort != null && z.d.sure > ort * 1.5);
    c.ozetle(`Talepler ortalama ${Yazi.sayi(ort, 1)} günde çözülüyor. ${gec.length ? `${gec.length} kişide günü gelmiş ama kapanmamış kayıt var.` : 'Geciken kayıt yok.'}`).kpi('Sorumlu kişi', String(l.length)).kpi('Ortalama çözüm', ort == null ? '—' : `${Yazi.sayi(ort, 1)} gün`).kpi('Geciken kayıt', String(l.reduce((t, z) => t + z.d.gecikti, 0)));
    if (gec.length) c.neden('Takip günü geçen kayıtlar', gec.map(z => `${z.x.ad} (${z.d.gecikti})`).join(', ') + '.', 'Geciken talepleri bugün kapat', 'kotu', 60); else c.neden('Takip düzenli', 'Günü geçen kayıt yok.', '', 'iyi');
    if (yavas.length) c.neden('Çözüm süresi uzun', yavas.map(z => `${z.x.ad} ${Yazi.sayi(z.d.sure, 1)} gün`).join(', ') + '.', 'Bu kişilerin yükünü ve konu türünü incele', 'orta', 40);
    return c.grafik(new CubukGrafik('Çözüm süresi (gün)', l.filter(z => z.d.sure != null).map(z => ({ ad: z.x.ad, v: z.d.sure, alt: `${z.d.cozulen} kayıt` })))).tablo('Sorumlular', ['Personel', '#Toplam', '#Çözülen', '#Açık', '#Geciken', '#Ortalama gün'], l.map(z => [z.x.ad, z.d.toplam, z.d.cozulen, z.d.acik, z.d.gecikti, Yazi.sayi(z.d.sure, 1)]));
  }
}
class KadroSorusu extends PersonelSorusu {
  constructor() { super('kadro', 'Hangi branşta öğretmene ya da desteğe ihtiyaç var?', 'Dersin başarısı, öğretmen sayısı ve öğretmen başına öğrenci birlikte değerlendirilir.'); }
  _cevap(b, c) {
    const top = b.ogrenci.h.ogrenciler.length, l = b.ogrenci.b.dersler.map(d => { const o = b.liste.filter(x => norm(x.brans) === norm(d.ad)); return { d, o, yuk: o.length ? top / o.length : null }; }); if (!l.length) return Cevap.yetersiz(BOS_VERI);
    const yok = l.filter(x => !x.o.length), zayif = l.filter(x => x.o.length).slice(0, 2), ort = Istatistik.ort(l.map(x => x.d.oran));
    c.ozetle(yok.length ? `${Yazi.liste(yok.map(x => x.d.ad), 4)} derslerinde kayıtlı öğretmen yok.` : `Bütün derslerde öğretmen var; en düşük başarı ${l[0].d.ad} dersinde.`).kpi('Öğretmeni kayıtlı ders', `${l.length - yok.length} / ${l.length}`).kpi('En düşük başarı', l[0].d.ad, Yazi.yuzde(l[0].d.oran));
    if (yok.length) c.neden('Öğretmeni kayıtlı olmayan dersler', `${Yazi.liste(yok.map(x => x.d.ad), 6)}. Öğretmen varsa Personel’e ekleyin; yoksa ihtiyaç var demektir.`, 'Eksik branşları Personel’e ekle ya da kadro planla', 'orta', 40);
    zayif.filter(x => x.d.oran < ort).forEach(x => c.neden(`${x.d.ad} desteklenmeli`, `Başarı ${Yazi.yuzde(x.d.oran)} (derslerin ortalaması ${Yazi.yuzde(ort)}); ${x.o.length} öğretmen var.`, `${x.d.ad} için ek etüt öğretmeni planla`, 'kotu', 50));
    return c.tablo('Branş ihtiyacı', ['Ders', '#Başarı', '#Öğretmen', '#Öğretmen başına öğrenci', 'Öğretmenler'], l.map(x => [x.d.ad, Yazi.yuzde(x.d.oran), x.o.length, Yazi.sayi(x.yuk), x.o.map(z => z.ad).join(', ') || '—']));
  }
}

class PersonelSistemi extends AnalizSistemi {
  #onbellek = new SurumluOnbellek(20);
  constructor() { super('personel', 'Personel Performans Analizi'); }
  _yontemListesi() { return [new GeriSinifSorusu(), new IlerletenSorusu(), new GorusSorusu(), new GozlemSorusu(), new YukSorusu(), new MufredatSorusu(), new KadroSorusu(), new HedefSorusu(), new MemnunSorusu(), new TalepHiziSorusu()]; }
  get _eylemKategori() { return 'Personel'; }
  _genelCiz() { cizPersonel(); }
  baglam(genel = false) {
    const tur = genel ? '' : PP.tur, brans = genel ? '' : PP.brans, k = `${tur}|${brans}`;
    return this.#onbellek.al(k, () => ({ anahtar: k, liste: Depo.gecerliler(S.personel).filter(p => !brans || p.brans === brans).map(p => new PersonelOzeti(p, tur)), ogrenci: Sistemler.al('analiz').cikti() }));
  }
  kapsam() { return [PP.brans ? `${PP.brans} branşı` : 'Bütün personel', PP.tur || 'Bütün sınav türleri'].join(' · '); }
  get gosterge() {
    const p = v => Yazi.sayi(v), o = (k, ad, yaz = p, ek = {}) => ({ k, ad, al: x => x[k], yaz, ...ek });
    return { ornek: 'Hangi branşta öğrenci memnuniyeti neden düşük?', kayitlar: b => b.liste,
      olculer: [o('toplam', 'Toplam performans (0–100)'), o('fark', 'Sınıfların kuruma göre farkı', v => Yazi.fark(v), { oneri: false }), o('gelisim', 'Sınıflardaki gelişim', v => Yazi.fark(v), { oneri: false }), o('gozlem', 'Ders gözlemi puanı'), o('saha', 'Saha puanı'), o('anket', 'Öğrenci anketi puanı'), o('hedef', 'Hedef tamamlama yüzdesi', v => Yazi.yuzde(v)), o('ogrenciSayisi', 'Öğrenci sayısı', p, { oneri: false }), { k: 'kisi', ad: 'Personel sayısı', al: () => 1, yaz: p, toplam: true }, { k: 'acik', ad: 'Açık talep sayısı', al: x => x.destek.acik, yaz: p, toplam: true }, { k: 'sure', ad: 'Talep çözme süresi (gün)', al: x => x.destek.sure, yaz: v => Yazi.sayi(v, 1), iyi: 'dusuk' }],
      kirilimlar: [{ k: 'brans', ad: 'Branşa göre', al: x => x.brans }, { k: 'nitelik', ad: 'Göreve göre', al: x => x.p.nitelik }, { k: 'kisi', ad: 'Kişiye göre', al: x => x.ad }] };
  }
  /** Öbür sistemlere: her sınıfın öğretmenlerinin ortalama puanı */
  cikti() {
    return this.#onbellek.al('cikti', () => { const b = this.baglam(true), m = new Map(); b.liste.filter(x => x.ogretmen).forEach(x => { const t = x.toplam; if (t != null) (x.p.siniflar || []).forEach(id => { if (!m.has(id)) m.set(id, []); m.get(id).push(t); }); }); return { b, sinifOgretmen: new Map([...m].map(([id, l]) => [id, Istatistik.ort(l)])) }; });
  }
}
