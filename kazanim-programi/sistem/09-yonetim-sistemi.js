/* Kritik Kazanım Takip · Yönetim sistemi (zincirin son halkası): bütün sistemlerin sonucundan karar
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

class YonetimSorusu extends SoruYontemi { constructor(kod, soru, aciklama) { super(kod, soru, aciklama); } }
const paraYaz = v => (Number.isFinite(v) ? `${Yazi.sayi(v)} TL` : '—');

class OncelikSorusu extends YonetimSorusu {
  constructor() { super('oncelik', 'Önce neyi düzeltmeliyiz?', 'Öğrenci, personel ve müşteri sistemlerindeki bütün sorular cevaplanır; bulunan nedenler önem sırasına konur.'); }
  hesapla(b) {
    const l = ['analiz', 'personel', 'crm'].flatMap(k => { const s = Sistemler.al(k), bg = s.baglam(true); return s.yontemler.flatMap(y => { const c = y.cevapla(bg); return c.yeterli ? c.nedenler.filter(n => n.ton !== 'iyi' && n.oneri).map(n => ({ ...n, sistem: s.ad, kod: k })) : []; }); }).sort((x, y) => y.onem - x.onem);
    if (!l.length) return Cevap.yetersiz('Öbür sistemlerde henüz sorun gösteren bir bulgu yok ya da veri az.');
    const sec = [], say = {}; l.forEach(x => { if (sec.length < 8 && (say[x.kod] || 0) < 3 && !sec.some(y => y.oneri === x.oneri)) { sec.push(x); say[x.kod] = (say[x.kod] || 0) + 1; } });
    const c = new Cevap().ozetle(`İlk sırada: ${sec[0].ad} (${sec[0].sistem}).`).kpi('Bulunan sorun', String(l.length)).kpi('Kırmızı uyarı', String(l.filter(x => x.ton === 'kotu').length)).kpi('En çok sorun', [...Istatistik.grupla(l, x => x.sistem)].sort((p, q) => q[1].length - p[1].length)[0][0]);
    sec.forEach((x, i) => c.neden(`${i + 1}. ${x.ad}`, `${x.sistem}: ${x.aciklama}`, x.oneri, x.ton, x.onem));
    return c.tablo('Bütün bulgular', ['Sistem', 'Bulgu', 'Öneri', '#Önem'], l.map(x => [x.sistem, x.ad, x.oneri, Math.round(x.onem)])).not('Önem puanı, bulgunun büyüklüğüne göre programın verdiği bir sıralama puanıdır; son kararı siz verirsiniz.');
  }
}
class GelirSorusu extends YonetimSorusu {
  constructor() { super('gelir', 'Gelirimizi ne kadar artırabilir ya da kaybedebiliriz?', 'Riskli kayıtlar ve beklenen yeni kayıtlar, yazdığınız yıllık ücretle paraya çevrilir.'); }
  hesapla(b) {
    const m = b.musteri, ucret = +SoruDeposu.ayar('ucret', 0) || 0, y = m.riskler.filter(x => x.duzey === 'Yüksek').length, o = m.riskler.filter(x => x.duzey === 'Orta').length, bek = m.adayTahmin.reduce((t, x) => t + x.puan, 0) / 100, gec = m.adayTahmin.filter(x => adayGecikti(x.a)); if (!m.riskler.length && !m.adayTahmin.length) return Cevap.yetersiz('Öğrenci ya da aday kaydı yok.');
    const c = new Cevap().ayar('ucret', 'Öğrenci başına yıllık ücret (TL)', ucret || ''); const p = n => (ucret ? paraYaz(n * ucret) : `${Yazi.sayi(n, n % 1 ? 1 : 0)} öğrenci`);
    c.ozetle(`${y} öğrencide kayıt yenilememe riski yüksek; adaylardan yaklaşık ${Yazi.sayi(bek, 1)} yeni kayıt bekleniyor.${ucret ? '' : ' Tutarları görmek için yıllık ücreti yazın.'}`).kpi('Yüksek riskli kayıt', p(y), `${y} öğrenci`).kpi('Orta riskli kayıt', p(o), `${o} öğrenci`).kpi('Beklenen yeni kayıt', p(bek), `${m.adayTahmin.length} adaydan`).kpi('Kayıtlı öğrenci', p(m.riskler.length), ucret ? 'yıllık toplam ücret' : '');
    if (y) c.neden('En hızlı kazanç: var olan öğrenciyi korumak', `Yüksek riskli ${y} öğrenci için ${p(y)} tehlikede.`, 'Yüksek riskli ailelerle bu ay yüz yüze görüş', 'kotu', 90);
    if (gec.length) c.neden('Bekleyen adaylar soğuyor', `${gec.length} adayın takip günü geldi; tahmini değeri ${p(gec.reduce((t, x) => t + x.puan, 0) / 100)}.`, 'Takip günü gelen adayları bugün ara', 'kotu', 80);
    const uc = AnketBilgisi.boyut('crm', 'Ücret'); if (uc && uc.v < 60) c.neden('Veli ücretin karşılığını tam görmüyor', `Ankette “Ücret” ${Yazi.sayi(uc.v)} / 100.`, 'İndirimden önce verilen hizmeti görünür yap: gelişim raporu, etüt saati, rehberlik', 'orta', 60);
    return c.grafik(new CubukGrafik('Öğrenci sayısıyla', [{ ad: 'Yüksek riskli', v: y }, { ad: 'Orta riskli', v: o }, { ad: 'Beklenen yeni kayıt', v: bek }], { birim: v => Yazi.sayi(v, v % 1 ? 1 : 0) })).not('Bu bir muhasebe hesabı değildir: gider, indirim ve tahsilat programda yoktur; bu yüzden kâr değil, gelir tahmini gösterilir.');
  }
}
class BasariSorusu extends YonetimSorusu {
  constructor() { super('basari', 'Kurumun başarısı neden değişti?', 'Dönem başı ile son dönem karşılaştırılır; değişime en çok hangi ders ve sınıfın etki ettiği aranır.'); }
  hesapla(b) {
    const og = b.ogrenci.b, l = b.ogrenci.h.sinavOzet; if (l.length < 2) return Cevap.yetersiz('En az iki sınavın sonucu gerekir.');
    const g = Istatistik.gidis(l.map(x => x.ort)), ds = og.dersler.filter(x => x.gidis != null).sort((x, y) => y.gidis - x.gidis), sn = og.siniflar.filter(x => x.gidis != null).sort((x, y) => y.gidis - x.gidis), c = new Cevap();
    c.ozetle(Math.abs(g) < 1.5 ? 'Kurum ortalaması belirgin biçimde değişmedi.' : `Kurum ortalaması son sınavlarda ${Yazi.fark(g)} değişti.`).kpi('Değişim', Yazi.fark(g)).kpi('Son sınav', Yazi.yuzde(l[l.length - 1].ort), l[l.length - 1].s.ad).kpi('Son katılım', Yazi.yuzde(l[l.length - 1].katilim));
    if (ds.length) { const u = ds[0], a = ds[ds.length - 1]; if (u.gidis > 0) c.neden(`Yukarı çeken ders: ${u.ad}`, Yazi.fark(u.gidis) + '.', '', 'iyi'); if (a.gidis < 0) c.neden(`Aşağı çeken ders: ${a.ad}`, Yazi.fark(a.gidis) + '.', `${a.ad} zümresiyle toplantı yap`, 'kotu', 55); }
    if (sn.length > 1 && sn[sn.length - 1].gidis < -1) { const a = sn[sn.length - 1]; c.neden(`Gerileyen sınıf: ${a.ad}`, `Öbür sınıflara göre ${Yazi.fark(a.gidis)}.`, `${a.ad} için sınıf öğretmenler kurulu topla`, 'kotu', 55); }
    return c.grafik(new CizgiGrafik('Sınavlara göre kurum ortalaması', l.slice(-20).map(x => ({ ad: x.s.ad, kisa: tarihTr(x.s.tarih).slice(0, 5), v: x.ort })), { birim: v => Yazi.yuzde(v, 1) })).grafik(new FarkGrafik('Derslerin değişimi', ds.map(x => ({ ad: x.ad, v: x.gidis })))).not('Sınavların zorluğu farklıdır; ortalamadaki değişimin bir kısmı sınavın kolay ya da zor olmasından gelebilir.');
  }
}
class OgretmenEtkiSorusu extends YonetimSorusu {
  constructor() { super('kadro', 'Öğretmen kalitesi kayıt yenilemeyi etkiliyor mu?', 'Sınıfların öğretmen puanı ortalaması ile kayıt yenileme riski karşılaştırılır.'); }
  hesapla(b) {
    const l = b.siniflar.filter(x => x.ogretmen != null && x.risk != null); if (l.length < 2) return Cevap.yetersiz('Öğretmenleri seçili ve değerlendirilmiş en az iki sınıf gerekir.');
    const il = Istatistik.iliski(l.map(x => ({ x: x.ogretmen, y: x.risk }))), s = l.slice().sort((x, y) => x.ogretmen - y.ogretmen), c = new Cevap();
    c.ozetle(il.r == null ? `Yalnız ${l.length} sınıf var; ilişki kurmak için en az 5 sınıf gerekir. Aşağıda sınıflar yan yana gösteriliyor.` : `Öğretmen puanı ile kayıt riski arasında ${il.ad}.`).kpi('Sınıf', String(l.length)).kpi('En düşük öğretmen puanı', s[0].ad, `${Yazi.sayi(s[0].ogretmen)} / 100`);
    const ik = l.filter(x => x.ogretmen < 60 && x.risk >= 30); if (ik.length) c.neden('Hem öğretmen puanı düşük hem kayıt riski yüksek', ik.map(x => x.ad).join(', ') + '.', `${ik[0].ad} sınıfının öğretmen kadrosunu destekle`, 'kotu', 75); else c.neden('İki sorunun birleştiği sınıf yok', 'Öğretmen puanı düşük ve kayıt riski yüksek olan sınıf görünmüyor.', '', 'iyi');
    if (il.r != null) c.grafik(new SacilimGrafik('Öğretmen puanı ve kayıt riski', l.map(x => ({ x: x.ogretmen, y: x.risk, ad: x.ad })), { xAd: 'Öğretmen puanı ortalaması', yAd: 'Ortalama risk puanı' }));
    return c.tablo('Sınıflar', ['Sınıf', '#Öğretmen puanı', '#Risk puanı', '#Veli memnuniyeti'], s.map(x => [x.ad, Yazi.sayi(x.ogretmen), Yazi.sayi(x.risk), Yazi.sayi(x.veli)]));
  }
}
class SorunluSinifSorusu extends YonetimSorusu {
  constructor() { super('sinif', 'Hangi sınıfta sorunlar birikiyor?', 'Başarı, katılım, kayıt riski, talepler ve veli memnuniyeti sınıf sınıf birleştirilir.'); }
  hesapla(b) {
    if (!b.siniflar.length) return Cevap.yetersiz('Sınıf yok.');
    const l = b.siniflar.map(x => ({ ...x, isaret: [x.fark <= -3 && 'başarı düşük', x.gidis <= -3 && 'geriliyor', x.katilim != null && x.katilim < 80 && 'katılım düşük', x.risk >= 30 && 'kayıt riski yüksek', x.talep >= Math.max(3, x.mevcut * .3) && 'çok talep var', x.veli != null && x.veli < 60 && 'veli memnun değil', x.ogretmen != null && x.ogretmen < 60 && 'öğretmen puanı düşük'].filter(Boolean) })).sort((x, y) => y.isaret.length - x.isaret.length || (y.risk ?? 0) - (x.risk ?? 0)), z = l.filter(x => x.isaret.length >= 2), c = new Cevap();
    c.ozetle(z.length ? `Sorunların en çok biriktiği sınıf ${z[0].ad}: ${z[0].isaret.join(', ')}.` : 'Birden çok sorunun biriktiği sınıf yok.').kpi('Birden çok uyarısı olan', String(z.length), 'sınıf').kpi('Uyarısız sınıf', String(l.filter(x => !x.isaret.length).length));
    z.slice(0, 3).forEach(x => c.neden(`${x.ad}: ${x.isaret.length} uyarı`, x.isaret.join(', ') + '.', `${x.ad} için veli toplantısı ve iyileştirme planı yap`, 'kotu', 45 + x.isaret.length * 10)); if (!z.length) c.neden('Sorunlar dağınık', 'Tek bir sınıfta yığılma yok.', '', 'iyi');
    return c.grafik(new CubukGrafik('Sınıflara göre uyarı sayısı', l.filter(x => x.isaret.length).map(x => ({ ad: x.ad, v: x.isaret.length, alt: x.isaret.join(', ') })), { birim: v => `${v} uyarı` })).tablo('Sınıf karnesi', ['Sınıf', '#Öğrenci', '#Kuruma göre fark', '#Katılım', '#Kayıt riski', '#Talep', '#Veli memn.', '#Öğretmen puanı'], l.map(x => [x.ad, x.mevcut, Yazi.fark(x.fark), Yazi.yuzde(x.katilim), Yazi.sayi(x.risk), x.talep, Yazi.sayi(x.veli), Yazi.sayi(x.ogretmen)]));
  }
}
class MevcutSorusu extends YonetimSorusu {
  constructor() { super('mevcut', 'Sınıf mevcudu başarıyı ve memnuniyeti etkiliyor mu?', 'Yeni sınıf açma ya da sınıf birleştirme kararı için.'); }
  hesapla(b) {
    const l = b.siniflar.filter(x => x.fark != null); if (l.length < 2) return Cevap.yetersiz('Sonucu olan en az iki sınıf gerekir.');
    const il = Istatistik.iliski(l.map(x => ({ x: x.mevcut, y: x.fark }))), s = l.slice().sort((x, y) => y.mevcut - x.mevcut), ort = Istatistik.ort(l.map(x => x.mevcut)), kucuk = l.filter(x => x.mevcut < ort * .5), c = new Cevap();
    c.ozetle(il.r == null ? `Güvenilir bir sonuç için en az 5 sınıf gerekir (şu an ${l.length}).` : `Mevcut ile başarı arasında ${il.ad}.`).kpi('Ortalama mevcut', Yazi.sayi(ort, 1)).kpi('En kalabalık', s[0].ad, `${s[0].mevcut} öğrenci`).kpi('En az', s[s.length - 1].ad, `${s[s.length - 1].mevcut} öğrenci`);
    if (il.r <= -.3) c.neden('Kalabalık sınıflar daha zayıf', 'Mevcut arttıkça başarı farkı düşüyor.', 'En kalabalık sınıfı ikiye bölmeyi değerlendir', 'orta', 45);
    if (kucuk.length) c.neden('Mevcudu düşük sınıflar', `${kucuk.map(x => `${x.ad} (${x.mevcut})`).join(', ')}. Öğrenci başına gider yüksek olabilir.`, 'Bu sınıflara önce yeni aday yönlendir', 'orta', 35);
    return c.grafik(new SacilimGrafik('Mevcut ve başarı', l.map(x => ({ x: x.mevcut, y: x.fark, ad: x.ad })), { xAd: 'Öğrenci sayısı', yAd: 'Kuruma göre başarı farkı' })).tablo('Sınıflar', ['Sınıf', '#Mevcut', '#Başarı farkı', '#Veli memnuniyeti'], s.map(x => [x.ad, x.mevcut, Yazi.fark(x.fark), Yazi.sayi(x.veli)]));
  }
}
class KararSorusu extends YonetimSorusu {
  constructor() { super('eylem', 'Aldığımız kararlar neden sonuçlanmıyor?', 'Eylem planındaki kararların tamamlanma ve gecikme durumu.'); }
  hesapla(b) {
    const l = b.eylemler.filter(e => e.durum !== 'İptal'); if (!l.length) return Cevap.yetersiz('Eylem planında kayıt yok. Sorulardaki “+ Eylem” düğmesiyle ekleyebilirsiniz.');
    const tam = l.filter(e => e.durum === 'Tamamlandı'), gec = l.filter(mssEylemGecikti), sah = l.filter(e => e.durum !== 'Tamamlandı' && !e.sorumlu), ts = l.filter(e => e.durum !== 'Tamamlandı' && !e.termin), kis = [...Istatistik.grupla(gec, e => personelBul(e.sorumlu)?.ad || 'Sorumlusuz')].map(([ad, x]) => ({ ad, v: x.length })), an = AnketBilgisi.boyut('yonetim', 'Uygulama'), c = new Cevap();
    c.ozetle(`${l.length} kararın ${tam.length} tanesi tamamlandı, ${gec.length} tanesi gecikti.`).kpi('Tamamlanan', Yazi.yuzde(tam.length / l.length * 100), `${tam.length} / ${l.length}`).kpi('Geciken', String(gec.length)).kpi('Sorumlusuz', String(sah.length)).kpi('Tarihsiz', String(ts.length));
    if (gec.length) c.neden('Geciken kararlar', Yazi.liste(gec.map(e => e.baslik)) + '.', 'Haftalık 15 dakikalık karar takip toplantısı koy', 'kotu', 55); if (sah.length) c.neden('Sorumlusu belli değil', `${sah.length} karar.`, 'Her karara tek bir sorumlu yaz', 'kotu', 45); if (ts.length) c.neden('Son tarihi yok', `${ts.length} karar.`, 'Her karara son tarih yaz', 'orta', 35);
    if (an && an.v < 60) c.neden('Personel de kararların uygulanmadığını düşünüyor', `Ankette “Uygulama” ${Yazi.sayi(an.v)} / 100.`, 'Biten kararları personele duyur', 'orta', 50); if (!gec.length && !sah.length && !ts.length) c.neden('Karar takibi iyi', 'Geciken ya da eksik kayıt yok.', '', 'iyi');
    return c.grafik(new CubukGrafik('Geciken kararların sorumluları', kis, { birim: v => `${v} karar` })).tablo('Kararlar', ['Karar', 'Alan', 'Sorumlu', 'Son tarih', 'Durum'], l.map(e => [e.baslik, e.kategori, personelBul(e.sorumlu)?.ad || '—', e.termin ? tarihTr(e.termin) : '—', gec.includes(e) ? 'Gecikti' : e.durum]));
  }
}
class IklimSorusu extends YonetimSorusu {
  constructor() { super('iklim', 'Çalışanlar yönetimi nasıl görüyor?', 'Kimliksiz kurum iklimi anketi.'); }
  hesapla() {
    const a = AnketBilgisi.sonlar('yonetim')[0]; if (!a) return Cevap.yetersiz(`“Kurum iklimi ve yönetim anketi”ni uygulayın; sonuçlar en az ${ANKET_EN_AZ} cevapla görünür.`);
    const by = a.boyutlar(), z = by.filter(x => x.v < 60), c = new Cevap(); if (!by.length) return Cevap.yetersiz('Ankette puanlanan soru yok.');
    c.ozetle(`Kurum iklimi 100 üzerinden ${Yazi.sayi(a.puan())}. En zayıf alan “${by[0].ad}” (${Yazi.sayi(by[0].v)}).`).kpi('Cevaplayan', String(a.n)).kpi('Genel puan', `${Yazi.sayi(a.puan())} / 100`).kpi('En güçlü alan', by[by.length - 1].ad, Yazi.sayi(by[by.length - 1].v));
    z.slice(0, 3).forEach(x => c.neden(`“${x.ad}” memnuniyeti düşük (${Yazi.sayi(x.v)})`, 'Personelin en az katıldığı alanlardan.', { 'Karar iletişimi': 'Alınan kararları aynı gün yazılı duyur', 'Katılım': 'Büyük kararlardan önce zümre görüşü al', 'Uygulama': 'Karar takip listesini herkese aç' }[x.ad] || `“${x.ad}” için somut bir adım belirle`, x.v < 45 ? 'kotu' : 'orta', 75 - x.v / 2)); if (!z.length) c.neden('Belirgin bir sorun yok', 'Bütün alanlar 60’ın üzerinde.', '', 'iyi');
    return c.grafik(new YuzdeGrafik('Alanlara göre', by, { birim: v => Yazi.sayi(v) }));
  }
}
class VeriSorusu extends YonetimSorusu {
  constructor() { super('veri', 'Doğru karar için hangi bilgilerimiz eksik?', 'Eksik veri, yanlış cevap demektir: soruların güvenilirliğini artırmak için neyi tamamlamanız gerektiğini gösterir.'); }
  hesapla(b) {
    const p = b.personel.b.liste, og = p.filter(x => x.ogretmen), m = b.musteri, h = b.ogrenci.h, y = (n, t) => (t ? n / t * 100 : null), l = [
      { ad: 'Sonucu olan öğrenci', v: y(b.ogrenci.ogr.filter(x => x.ozet).length, b.ogrenci.ogr.length), oneri: 'Eksik sınav sonuçlarını yükle' }, { ad: 'Branşı ve sınıfı seçili öğretmen', v: y(og.filter(x => x.brans && x.sinifSayisi).length, og.length), oneri: 'Öğretmenlerin branş ve sınıflarını seç' },
      { ad: 'Ders gözlemi yapılan öğretmen', v: y(og.filter(x => x.gozlem != null).length, og.length), oneri: 'Eksik ders gözlemlerini tamamla' }, { ad: 'Öğrenci anketi olan öğretmen', v: y(og.filter(x => x.anket != null).length, og.length), oneri: 'Öğretmen değerlendirme anketini uygula' },
      { ad: 'Anketi cevaplayan veli', v: y(m.riskler.filter(x => x.anket?.veli != null).length, m.riskler.length), oneri: 'Veli memnuniyet anketini uygula' }, { ad: 'Kayıp nedeni yazılmış aday', v: y(m.adaylar.filter(a => a.asama === 'Kaybedildi' && a.kayipNeden).length, m.adaylar.filter(a => a.asama === 'Kaybedildi').length), oneri: 'Kaybedilen adayların nedenini yaz' },
      { ad: 'Kaynağı yazılmış aday', v: y(m.adaylar.filter(a => a.kaynak).length, m.adaylar.length), oneri: 'Adayların kaynağını yaz' }, { ad: 'Sorumlusu olan açık talep', v: y(m.talepler.filter(c => c.durum !== 'Çözüldü' && c.sorumlu).length, m.talepler.filter(c => c.durum !== 'Çözüldü').length), oneri: 'Açık taleplere sorumlu yaz' }, { ad: '“İşlendi” işaretli konu', v: y(h.konuIsl, h.konuN), oneri: 'İşlenen konuları işaretle' },
    ].filter(x => x.v != null).sort((x, z) => x.v - z.v); if (!l.length) return Cevap.yetersiz('Henüz hiç veri yok.');
    const ort = Istatistik.ort(l.map(x => x.v)), c = new Cevap().ozetle(`Verilerinizin doluluğu ${Yazi.yuzde(ort)}. En büyük eksik: ${l[0].ad.toLocaleLowerCase('tr')} (${Yazi.yuzde(l[0].v)}).`).kpi('Doluluk', Yazi.yuzde(ort)).kpi('Yarıdan az dolu', String(l.filter(x => x.v < 50).length), `${l.length} başlık içinde`);
    l.filter(x => x.v < 60).slice(0, 4).forEach(x => c.neden(`${x.ad}: ${Yazi.yuzde(x.v)}`, 'Bu bilgi eksik kaldıkça ilgili sorular eksik ya da yanıltıcı cevaplanır.', x.oneri, 'orta', 40 - x.v / 4)); if (l[0].v >= 60) c.neden('Veriler yeterince dolu', 'Bütün başlıklar %60’ın üzerinde.', '', 'iyi');
    return c.grafik(new YuzdeGrafik('Bilgi doluluğu', l));
  }
}

class YonetimSistemi extends AnalizSistemi {
  #onbellek = new SurumluOnbellek(10);
  constructor() { super('yonetim', 'Yönetim Destek'); }
  _yontemListesi() { return [new OncelikSorusu(), new GelirSorusu(), new BasariSorusu(), new SorunluSinifSorusu(), new OgretmenEtkiSorusu(), new MevcutSorusu(), new KararSorusu(), new IklimSorusu(), new VeriSorusu()]; }
  get _eylemKategori() { return 'İdari / mali'; }
  _genelCiz() { cizMss(); }
  baglam() {
    return this.#onbellek.al('b', () => {
      const ogrenci = Sistemler.al('analiz').cikti(), personel = Sistemler.al('personel').cikti(), musteri = Sistemler.al('crm').cikti(), oz = new Map(ogrenci.b.siniflar.map(x => [x.id, x])), rs = Istatistik.grupla(musteri.riskler, x => x.o.sinifId), talep = Istatistik.grupla(musteri.talepler.filter(c => ogrenciBul(c.ogrId)), c => ogrenciBul(c.ogrId).sinifId);
      const siniflar = ogrenci.h.siniflar.map(c => { const x = oz.get(c.id), r = rs.get(c.id) || []; return { id: c.id, ad: sinifKisa(c), mevcut: r.length, fark: x?.fark ?? null, oran: x?.oran ?? null, gidis: x?.gidis ?? null, katilim: x?.katilim ?? null, risk: Istatistik.ort(r.map(z => z.puan)), veli: Istatistik.ort(r.map(z => z.anket?.veli ?? NaN)), talep: (talep.get(c.id) || []).length, ogretmen: personel.sinifOgretmen.get(c.id) ?? null, kurum: KURUM[c.kurum]?.ad || '', seviye: c.seviye }; }).filter(x => x.mevcut);
      return { anahtar: 'b', ogrenci, personel, musteri, siniflar, eylemler: Depo.gecerliler(S.mssEylem) };
    });
  }
  get gosterge() {
    const o = (k, ad, yaz = v => Yazi.sayi(v), ek = {}) => ({ k, ad, al: x => x[k] ?? NaN, yaz, ...ek });
    return { ornek: 'Hangi sınıfta kayıt riski neden yüksek?', kayitlar: b => b.siniflar,
      olculer: [o('risk', 'Kayıt yenilememe risk puanı', undefined, { iyi: 'dusuk' }), o('oran', 'Başarı yüzdesi', v => Yazi.yuzde(v)), o('fark', 'Kuruma göre başarı farkı', v => Yazi.fark(v), { oneri: false }), o('katilim', 'Deneme katılımı', v => Yazi.yuzde(v)), o('veli', 'Veli memnuniyeti (0–100)'), o('ogretmen', 'Öğretmen puanı (0–100)'), o('mevcut', 'Öğrenci sayısı', undefined, { toplam: true }), o('talep', 'Talep sayısı', undefined, { toplam: true })],
      kirilimlar: [{ k: 'sinif', ad: 'Sınıfa göre', al: x => x.ad }, { k: 'seviye', ad: 'Düzeye göre', al: x => x.seviye }, { k: 'kurum', ad: 'Kuruma göre', al: x => x.kurum }] };
  }
}

// Zincirin sırası: Rehberlik verileri → öğrenci → personel → müşteri → yönetim
Sistemler.kaydol(new OgrenciSistemi());
Sistemler.kaydol(new PersonelSistemi());
Sistemler.kaydol(new MusteriSistemi());
Sistemler.kaydol(new YonetimSistemi());
