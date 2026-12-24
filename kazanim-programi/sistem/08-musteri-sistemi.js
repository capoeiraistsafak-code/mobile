/* Kritik Kazanım Takip · Müşteri sistemi (zincirin 3. halkası): kayıt yenilenecek mi, aday kayıt olacak mı?
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

/** Puanlı tahmin: her etken puanı ve açıklamasıyla durur; sonuç kapalı kutu değildir. */
class PuanliTahmin {
  #puan; #etken = [];
  constructor(baslangic) { this.#puan = baslangic; }
  ekle(kosul, puan, ad) { if (kosul) { this.#puan += puan; this.#etken.push({ ad, puan }); } return this; }
  get puan() { return Math.round(Math.max(0, Math.min(100, this.#puan))); }
  get etkenler() { return this.#etken.slice().sort((a, b) => Math.abs(b.puan) - Math.abs(a.puan)); }
  yazi(yon = 1) { return this.#etken.filter(e => e.puan * yon > 0).sort((a, b) => Math.abs(b.puan) - Math.abs(a.puan)).map(e => e.ad).join(', '); }
}
/** Kayıtlı öğrencinin kayıt yenilememe riski (0–100). Uyarı puanıdır, ölçülmüş bir olasılık DEĞİLDİR. */
class YenilemeRiski extends PuanliTahmin {
  static YUKSEK = 55; static ORTA = 30;
  constructor(ogr, talepler, anket, anketVar, ogretmenPuan) {
    super(10);
    const risk = k => ogr.risk?.nedenler.some(n => n.k === k), acik = talepler.filter(c => c.durum !== 'Çözüldü'), sik = talepler.filter(c => norm(c.konu) === norm('Şikâyet'));
    this.o = ogr.o; this.anket = anket; this.gorusme = talepler.length;
    this.ekle(anket?.niyet === 0, 45, 'veli kaydı yenilemeyeceğini belirtti').ekle(anket?.niyet > 0 && anket?.niyet < 100, 22, 'veli kararsız').ekle(anket?.niyet === 100, -15, 'veli kaydı yenilemek istiyor')
      .ekle(anket?.nps != null && anket.nps <= 6, 15, `tavsiye puanı düşük (${anket?.nps})`).ekle(anket?.nps >= 9, -8, 'kurumu tavsiye ediyor').ekle(anket?.veli != null && anket.veli < 50, 15, 'veli memnuniyeti düşük')
      .ekle(anketVar && anket?.veli == null, 6, 'veli ankete katılmadı')
      .ekle(acik.some(c => sik.includes(c)), 20, 'çözülmemiş şikâyet').ekle(!acik.some(c => sik.includes(c)) && sik.length > 0, 6, 'daha önce şikâyet').ekle(acik.some(c => norm(c.konu) === norm('Ödeme')), 14, 'açık ödeme konusu').ekle(acik.some(crmGecikti), 8, 'velinin talebi gecikti')
      .ekle(risk('katilim'), 14, 'denemelere katılmıyor').ekle(risk('dusus'), 12, 'başarısı düşüyor').ekle(risk('dusuk'), 8, 'başarısı düşük').ekle(ogretmenPuan != null && ogretmenPuan < 55, 6, 'sınıfının öğretmen puanı düşük');
  }
  get duzey() { return this.puan >= YenilemeRiski.YUKSEK ? 'Yüksek' : this.puan >= YenilemeRiski.ORTA ? 'Orta' : 'Düşük'; }
}
/** Adayın kayıt olma tahmini (%). Kurumun kendi geçmişi arttıkça başlangıç varsayımlarının etkisi azalır. */
class AdayTahmini extends PuanliTahmin {
  static VARSAYIM = Object.freeze([15, 30, 50, 80]); static AGIRLIK = 10;
  static asamaOrani(adaylar, i) { const bit = adaylar.filter(a => ['Kayıt oldu', 'Kaybedildi'].includes(a.asama) && (a.asama === 'Kayıt oldu' || adayEnIleri(a) >= i)), k = bit.filter(a => a.asama === 'Kayıt oldu').length, w = AdayTahmini.AGIRLIK; return (k * 100 + w * AdayTahmini.VARSAYIM[i]) / (bit.length + w); }
  constructor(a, oran, anket) {
    super(oran[CRM_ASAMA_ACIK.indexOf(a.asama)] ?? 0); this.a = a;
    const gun = Yazi.gunFark(a.tarih, bugun()), temas = AdayTahmini.ilkTemas(a);
    this.ekle(anket?.niyet === 100, 20, 'veli kaydettirmek istiyor').ekle(anket?.niyet === 0, -30, 'veli kaydettirmeyi düşünmüyor').ekle(anket?.boyutlar?.get('Ücret') < 40, -10, 'ücreti uygun bulmuyor').ekle(anket?.boyutlar?.get('Güven') >= 75, 5, 'görüşmeden güven duydu')
      .ekle(adayGecikti(a) && a.takip < bugun(), -10, 'takip günü geçti').ekle(temas == null && gun > 3, -10, `${gun} gündür görüşülmedi`).ekle(gun > 45, -10, 'uzun süredir karar bekliyor').ekle(['Tavsiye', 'Kardeş / mevcut veli'].includes(a.kaynak), 5, 'tavsiyeyle geldi');
  }
  get puan() { return Math.max(5, Math.min(95, super.puan)); }   // kesinlik iddia edilmez
  /** İlk görüşmeye kadar geçen gün; görüşme kaydı yoksa null */
  static ilkTemas(a) { const t = [...(a.gecmis || []).map(g => g.tarih), a.asamaTarih?.['Görüşüldü']].filter(Boolean).sort()[0]; const g = t && a.tarih ? Yazi.gunFark(a.tarih, t) : null; return g != null && g >= 0 ? g : null; }
}

class MusteriSorusu extends SoruYontemi { constructor(kod, soru, aciklama) { super(kod, soru, aciklama); } }
class YenilemeSorusu extends MusteriSorusu {
  constructor() { super('yenileme', 'Kayıt yenilenecek mi? Hangi öğrenciyi kaybedebiliriz?', 'Veli anketi, talepler, sınav gidişi ve katılım birleştirilerek her öğrenciye bir risk puanı verilir.'); }
  hesapla(b) {
    const l = b.riskler; if (!l.length) return Cevap.yetersiz('Kayıtlı öğrenci yok.');
    const y = l.filter(x => x.duzey === 'Yüksek'), o = l.filter(x => x.duzey === 'Orta'), etken = new Map(); [...y, ...o].forEach(x => x.etkenler.filter(e => e.puan > 0).forEach(e => { const k = e.ad.replace(/ \(\d+\)$/, ''); etken.set(k, (etken.get(k) || 0) + 1); })); const el = [...etken].sort((p, q) => q[1] - p[1]);
    const c = new Cevap().ozetle(y.length || o.length ? `${l.length} öğrencinin ${y.length} tanesinde kayıt yenilememe riski yüksek, ${o.length} tanesinde orta.` : 'Şu an kayıt yenilememe riski belirgin olan öğrenci yok.').kpi('Yüksek risk', String(y.length), 'önce bu velileri arayın').kpi('Orta risk', String(o.length)).kpi('Düşük risk', String(l.length - y.length - o.length)).kpi('Anketi olan veli', String(l.filter(x => x.anket?.veli != null).length), `${l.length} öğrenci içinde`);
    el.slice(0, 3).forEach(([ad, n], i) => c.neden(`${ad[0].toLocaleUpperCase('tr')}${ad.slice(1)}`, `Riskli ${y.length + o.length} öğrencinin ${n} tanesinde bu etken var.`, YenilemeSorusu.#oneri(ad), i ? 'orta' : 'kotu', Math.min(95, 45 + (y.length * 2 + o.length) / l.length * 60 - i * 10)));
    if (!el.length) c.neden('Riskli etken görünmüyor', 'Şikâyet, düşüş ya da olumsuz anket kaydı yok.', '', 'iyi');
    return c.grafik(new CubukGrafik('Riskli öğrencilerde en sık etkenler', el.slice(0, 8).map(([ad, n]) => ({ ad, v: n })), { birim: v => `${v} öğrenci` })).tablo('Aranacak aileler', ['Öğrenci', 'Sınıf', '#Risk puanı', 'Düzey', 'Neden'], [...y, ...o].map(x => [adSoyad(x.o), sinifYaz(x.o.sinifId), x.puan, x.duzey, x.yazi()])).not('Risk puanı bir uyarı puanıdır; “%60 ayrılacak” anlamına gelmez. Puanları biz belirledik, geçmiş kayıt sonuçlarıyla sınanmadı. Veli anketi uygulandıkça güvenilirliği artar.');
  }
  static #oneri(ad) { return /şikâyet|talebi/.test(ad) ? 'Açık talepleri bu hafta kapat ve veliyi ara' : /ödeme/.test(ad) ? 'Ödeme planı seçeneği sun' : /katılm/.test(ad) && !/anket/.test(ad) ? 'Denemeye gelmeyen öğrencinin velisini ara' : /başarı/.test(ad) ? 'Veliye gelişim raporu ve çalışma planı ver' : /anket/.test(ad) ? 'Ankete katılmayan velileri telefonla ara' : 'Riskli velilerle yüz yüze görüşme ayarla'; }
}
class AdaySorusu extends MusteriSorusu {
  constructor() { super('aday', 'Aday öğrenciler kayıt olacak mı?', 'Adayın aşaması, kurumun geçmiş kayıt oranı, takip durumu ve görüşme anketi birleştirilir.'); }
  hesapla(b) {
    const l = b.adayTahmin.slice().sort((x, y) => y.puan - x.puan); if (!l.length) return Cevap.yetersiz('Süreci devam eden aday yok. Müşteri Destek → Aday kayıt hunisi’nden ekleyin.');
    const bek = l.reduce((t, x) => t + x.puan, 0) / 100, bit = b.adaylar.filter(a => ['Kayıt oldu', 'Kaybedildi'].includes(a.asama)).length, gec = l.filter(x => adayGecikti(x.a)), sicak = l.filter(x => x.puan >= 50), c = new Cevap();
    c.ozetle(`Süreci devam eden ${l.length} adaydan yaklaşık ${Yazi.sayi(bek)} kayıt bekleniyor.`).kpi('Devam eden aday', String(l.length)).kpi('Beklenen kayıt', `≈ ${Yazi.sayi(bek, 1)}`, 'tahminlerin toplamı').kpi('Kayda yakın', String(sicak.length), 'tahmini %50 ve üstü').kpi('Takip günü gelen', String(gec.length));
    if (gec.length) c.neden('Takip günü gelen adaylar bekliyor', Yazi.liste(gec.map(x => x.a.ad)) + '.', 'Takip günü gelen adayları bugün ara', 'kotu', 75);
    if (sicak.length) c.neden('Kayda yakın adaylar', Yazi.liste(sicak.map(x => `${x.a.ad} (%${x.puan})`), 4) + '.', 'Kayda yakın adaylara bu hafta kayıt görüşmesi ayarla', 'orta', 55);
    return c.grafik(new YuzdeGrafik('Adayların kayıt tahmini', l.slice(0, 15).map(x => ({ ad: x.a.ad, alt: x.a.asama, v: x.puan })))).tablo('Adaylar', ['Aday', 'Aşama', '#%Tahmin', 'Artıran', 'Azaltan', 'Takip'], l.map(x => [x.a.ad, x.a.asama, `%${x.puan}`, x.yazi(1) || '—', x.yazi(-1) || '—', x.a.takip ? tarihTr(x.a.takip) : '—'])).not(bit < 20 ? `Sonuçlanmış yalnız ${bit} adayınız var; tahmin büyük ölçüde başlangıç varsayımlarına dayanıyor (aşamalara göre %15, %30, %50, %80). Aday sonuçlandıkça kendi oranlarınız ağır basar.` : `Tahmin, sonuçlanmış ${bit} adayınızın kayıt oranlarına dayanır.`);
  }
}
class HuniSorusu extends MusteriSorusu {
  constructor() { super('huni', 'Adayları en çok hangi aşamada, neden kaybediyoruz?', 'Her aşamaya ulaşan aday sayısı ve kaybedilenlerin nedenleri.'); }
  hesapla(b) {
    const l = b.adaylar; if (l.length < 3) return Cevap.yetersiz('En az üç aday kaydı gerekir.');
    const kay = l.filter(a => a.asama === 'Kaybedildi'), kayit = l.filter(a => a.asama === 'Kayıt oldu'), ulasan = CRM_ASAMALAR.slice(0, 5).map((ad, i) => ({ ad, v: l.filter(a => a.asama === 'Kayıt oldu' || adayEnIleri(a) >= i).length })), asama = [...Istatistik.grupla(kay, a => CRM_ASAMALAR[Math.min(3, adayEnIleri(a))])].map(([ad, x]) => ({ ad, v: x.length })).sort((x, y) => y.v - x.v), ned = [...Istatistik.grupla(kay, a => a.kayipNeden || 'Nedeni yazılmamış')].map(([ad, x]) => ({ ad, v: x.length })).sort((x, y) => y.v - x.v), ayr = AnketBilgisi.secim('crm', 'Ayrılma nedeni'), c = new Cevap();
    c.ozetle(kay.length ? `${kay.length} aday kaybedildi; en çok “${asama[0].ad}” aşamasında ve “${ned[0].ad}” nedeniyle.` : 'Henüz kaybedilen aday yok.').kpi('Toplam aday', String(l.length)).kpi('Kayıt olan', String(kayit.length), kay.length + kayit.length ? `sonuçlananların ${Yazi.yuzde(kayit.length / (kay.length + kayit.length) * 100)} kadarı` : '').kpi('Kaybedilen', String(kay.length));
    if (ned[0]) c.neden(`En sık neden: ${ned[0].ad}`, `${kay.length} kaybın ${ned[0].v} tanesi.`, { 'Ücret': 'Taksit ve erken kayıt seçeneklerini görüşmenin başında sun', 'Mesafe / ulaşım': 'Servis güzergâhını gözden geçir', 'Başka kuruma gitti': 'Rakiplerden farkı anlatan kısa bir tanıtım hazırla', 'Program / saat uygun değil': 'Alternatif ders saatleri planla', 'Ulaşılamadı': 'İlk gün içinde üç farklı saatte arama kuralı koy' }[ned[0].ad] || 'Kayıp nedenini her adayda yaz', 'kotu', 40 + ned[0].v / Math.max(1, l.length) * 60);
    if (ayr[0]) c.neden(`Ayrılan veliler anketi: ${ayr[0].ad}`, `${ayr[0].n} veli bu nedeni seçti.`, `“${ayr[0].ad}” nedenini azaltacak bir önlem belirle`, 'orta', 45);
    return c.grafik(new CubukGrafik('Aşamalara ulaşan aday', ulasan, { birim: v => `${v} aday` })).grafik(new CubukGrafik('Kayıp nedenleri', ned, { birim: v => `${v} aday` })).not('Az sayıda adayla çıkan sıralama kolayca değişebilir.');
  }
}
class KaynakSorusu extends MusteriSorusu {
  constructor() { super('kaynak', 'Hangi tanıtım kaynağı gerçekten kayıt getiriyor?', 'Kaynaklara göre aday, kayıt ve kayıt oranı: tanıtım emeğini nereye koyacağınızı gösterir.'); }
  hesapla(b) {
    const l = [...Istatistik.grupla(b.adaylar, a => a.kaynak || 'Yazılmamış')].map(([ad, x]) => { const k = x.filter(a => a.asama === 'Kayıt oldu').length, bit = x.filter(a => ['Kayıt oldu', 'Kaybedildi'].includes(a.asama)).length; return { ad, n: x.length, k, bit, oran: bit ? k / bit * 100 : null }; }).sort((x, y) => y.k - x.k || y.n - x.n); if (b.adaylar.length < 3) return Cevap.yetersiz('En az üç aday kaydı gerekir.');
    const en = l[0], bos = l.filter(x => x.n >= 3 && !x.k && x.bit >= 2), c = new Cevap();
    c.ozetle(en.k ? `En çok kayıt “${en.ad}” kaynağından geldi (${en.k} kayıt).` : 'Henüz hiçbir kaynaktan kayıt gelmedi.').kpi('Kaynak sayısı', String(l.length)).kpi('En çok aday', l.slice().sort((x, y) => y.n - x.n)[0].ad).kpi('En çok kayıt', en.k ? en.ad : '—');
    if (en.k) c.neden(`${en.ad} işe yarıyor`, `${en.n} adaydan ${en.k} kayıt.`, en.ad === 'Tavsiye' || en.ad === 'Kardeş / mevcut veli' ? 'Velilere tavsiye indirimi duyur' : `“${en.ad}” için ayrılan emeği artır`, 'orta', 45);
    bos.forEach(x => c.neden(`${x.ad} kayıt getirmiyor`, `${x.n} aday geldi, sonuçlanan ${x.bit} adayın hiçbiri kayıt olmadı.`, `“${x.ad}” harcamasını azalt ya da mesajını değiştir`, 'kotu', 45));
    return c.grafik(new CubukGrafik('Kaynaklara göre kayıt', l.map(x => ({ ad: x.ad, v: x.k, alt: `${x.n} aday` })), { birim: v => `${v} kayıt` })).tablo('Kaynaklar', ['Kaynak', '#Aday', '#Kayıt', '#Sonuçlanan', '#Kayıt oranı'], l.map(x => [x.ad, x.n, x.k, x.bit, Yazi.yuzde(x.oran)])).not('Oran, yalnız sonuçlanan (kayıt olan + kaybedilen) adaylardan hesaplanır.');
  }
}
class HizSorusu extends MusteriSorusu {
  constructor() { super('hiz', 'Adaylara geç dönmek kayıt kaybettiriyor mu?', 'İlk görüşmeye kadar geçen gün ile adayın sonucu karşılaştırılır.'); }
  hesapla(b) {
    const l = b.adaylar.map(a => ({ a, g: AdayTahmini.ilkTemas(a) })), olan = l.filter(x => x.g != null), bek = l.filter(x => x.g == null && CRM_ASAMA_ACIK.includes(x.a.asama)); if (!l.length) return Cevap.yetersiz('Aday kaydı yok.');
    const gr = [['Aynı gün', 0, 0], ['1–2 gün', 1, 2], ['3–7 gün', 3, 7], ['7 günden geç', 8, 1e9]].map(([ad, p, q]) => { const x = olan.filter(z => z.g >= p && z.g <= q), bit = x.filter(z => ['Kayıt oldu', 'Kaybedildi'].includes(z.a.asama)), k = bit.filter(z => z.a.asama === 'Kayıt oldu').length; return { ad, n: x.length, bit: bit.length, v: bit.length ? k / bit.length * 100 : NaN }; }), med = Istatistik.medyan(olan.map(x => x.g)), c = new Cevap();
    c.ozetle(`${olan.length ? `Adaylarla ilk görüşme genelde ${Yazi.sayi(med)} günde yapılıyor. ` : ''}${bek.length ? `${bek.length} adayla henüz görüşme kaydı yok.` : 'Görüşülmemiş aday yok.'}`).kpi('İlk görüşme (ortanca)', med == null ? '—' : `${Yazi.sayi(med)} gün`).kpi('Görüşme kaydı olmayan', String(bek.length)).kpi('Kaydı olan', String(olan.length));
    if (bek.length) c.neden('Henüz aranmamış adaylar', Yazi.liste(bek.map(x => `${x.a.ad} (${Yazi.gunFark(x.a.tarih, bugun())} gün)`), 4) + '.', 'Yeni adayı aynı gün arama kuralı koy', 'kotu', 70);
    if (med > 2) c.neden('İlk dönüş yavaş', `Ortanca ${Yazi.sayi(med)} gün. Velinin ilgisi ilk günlerde en yüksektir.`, 'İlk dönüş için tek bir sorumlu belirle', 'orta', 45); else if (med != null && !bek.length) c.neden('Dönüş hızlı', `Ortanca ${Yazi.sayi(med)} gün.`, '', 'iyi');
    return c.grafik(new YuzdeGrafik('Dönüş süresine göre kayıt oranı', gr.filter(x => Number.isFinite(x.v)).map(x => ({ ad: x.ad, v: x.v, alt: `${x.bit} sonuçlanan aday` })))).not('İlk görüşme günü, adayın notlarından ve aşama değişikliklerinden bulunur.');
  }
}
class SikayetSorusu extends MusteriSorusu {
  constructor() { super('sikayet', 'Veliler bizi en çok neden arıyor, neden şikâyet ediyor?', 'Destek kayıtlarının konulara, sınıflara ve öğrencinin durumuna göre dağılımı.'); }
  hesapla(b) {
    const l = b.talepler; if (!l.length) return Cevap.yetersiz('Destek kaydı yok.');
    const konu = [...Istatistik.grupla(l, c => c.konu || 'Yazılmamış')].map(([ad, x]) => ({ ad, v: x.length })).sort((x, y) => y.v - x.v), sik = l.filter(x => norm(x.konu) === norm('Şikâyet')), rk = new Set(b.ogrenci.h.riskler.map(r => r.o.id)), sr = sik.filter(x => rk.has(x.ogrId)), sn = [...Istatistik.grupla(l.filter(x => ogrenciBul(x.ogrId)), x => sinifYaz(ogrenciBul(x.ogrId).sinifId))].map(([ad, x]) => ({ ad, v: x.length })).sort((x, y) => y.v - x.v), c = new Cevap();
    c.ozetle(`En sık konu “${konu[0].ad}” (${konu[0].v} kayıt). ${sik.length} şikâyet var, ${sik.filter(x => x.durum !== 'Çözüldü').length} tanesi açık.`).kpi('Kayıt', String(l.length)).kpi('Şikâyet', String(sik.length), Yazi.yuzde(sik.length / l.length * 100)).kpi('Açık kayıt', String(l.filter(x => x.durum !== 'Çözüldü').length));
    if (sik.some(x => x.durum !== 'Çözüldü')) c.neden('Çözülmemiş şikâyet', Yazi.liste(sik.filter(x => x.durum !== 'Çözüldü').map(x => `${x.ad}: ${x.aciklama || x.konu}`)), 'Açık şikâyetleri 48 saat içinde yanıtla', 'kotu', 80);
    if (sr.length) c.neden('Şikâyet eden velinin çocuğu da zorlanıyor', `${sr.length} şikâyette öğrenci erken uyarı listesinde.`, 'Bu velilere öğrencinin çalışma planıyla dön', 'orta', 55);
    if (sn[0]?.v >= 3) c.neden(`Aramalar ${sn[0].ad} sınıfında yoğun`, `${sn[0].v} kayıt.`, `${sn[0].ad} velileriyle toplantı yap`, 'orta', 40);
    AnketBilgisi.zayif('crm', 60, a => a.kim === 'Veli').slice(0, 2).forEach(x => c.neden(`Veli anketinde “${x.ad}” düşük (${Yazi.sayi(x.v)})`, `“${x.anket}” sonucu.`, `“${x.ad}” konusunda velilere bir iyileştirme duyur`, 'orta', 60 - x.v / 3));
    if (!sik.length) c.neden('Şikâyet kaydı yok', 'Aramalar daha çok bilgi ve işlem amaçlı.', '', 'iyi');
    return c.grafik(new CubukGrafik('Konulara göre', konu, { birim: v => `${v} kayıt` })).grafik(new CubukGrafik('Sınıflara göre', sn.slice(0, 10), { birim: v => `${v} kayıt` }));
  }
}
class CozumSorusu extends MusteriSorusu {
  constructor() { super('cozum', 'Talepler neden geç çözülüyor?', 'Açık ve geciken kayıtlar; konuya, kanala ve sorumluya göre çözüm süresi.'); }
  hesapla(b) {
    const l = b.talepler; if (!l.length) return Cevap.yetersiz('Destek kaydı yok.');
    const sure = x => (x.durum === 'Çözüldü' && x.cozulme ? Math.max(0, Yazi.gunFark(x.tarih, x.cozulme)) : NaN), coz = l.filter(x => Number.isFinite(sure(x))), ort = Istatistik.ort(coz.map(sure)), acik = l.filter(x => x.durum !== 'Çözüldü'), gec = acik.filter(crmGecikti), sah = acik.filter(x => !x.sorumlu), tak = acik.filter(x => !x.takip), konu = [...Istatistik.grupla(coz, x => x.konu)].map(([ad, x]) => ({ ad, v: Istatistik.ort(x.map(sure)), alt: `${x.length} kayıt` })).sort((x, y) => y.v - x.v), c = new Cevap();
    c.ozetle(`${ort == null ? 'Henüz çözülmüş kayıt yok.' : `Kayıtlar ortalama ${Yazi.sayi(ort, 1)} günde çözülüyor.`} ${acik.length} açık kaydın ${gec.length} tanesinin takip günü geldi ya da geçti.`).kpi('Ortalama çözüm', ort == null ? '—' : `${Yazi.sayi(ort, 1)} gün`).kpi('Açık', String(acik.length)).kpi('Takip günü gelen', String(gec.length)).kpi('Sorumlusu olmayan', String(sah.length));
    if (gec.length) c.neden('Takip günü geçiyor', Yazi.liste(gec.map(x => x.ad)) + '.', 'Her sabah “Bugün yapılacaklar” listesini kontrol et', 'kotu', 60);
    if (sah.length) c.neden('Sahipsiz kayıt var', `${sah.length} açık kaydın sorumlusu yok.`, 'Her kayda bir sorumlu yaz', 'kotu', 50);
    if (tak.length) c.neden('Takip tarihi yazılmamış', `${tak.length} açık kayıtta takip tarihi yok; unutulabilir.`, 'Her açık kayda takip tarihi yaz', 'orta', 35);
    if (konu.length > 1 && konu[0].v > ort * 1.3) c.neden(`En yavaş konu: ${konu[0].ad}`, `Ortalama ${Yazi.sayi(konu[0].v, 1)} gün.`, `“${konu[0].ad}” için hazır çözüm adımları yaz`, 'orta', 35);
    if (!gec.length && !sah.length) c.neden('Takip düzenli', 'Geciken ya da sahipsiz kayıt yok.', '', 'iyi');
    return c.grafik(new CubukGrafik('Konuya göre çözüm süresi', konu, { birim: v => `${Yazi.sayi(v, 1)} gün` }));
  }
}
class VeliMemnunSorusu extends MusteriSorusu {
  constructor() { super('memnun', 'Veliler memnun mu, bizi tavsiye eder mi?', 'Veli anketinin sonuçları ve çocuğun başarısıyla ilişkisi.'); }
  hesapla(b) {
    const a = AnketBilgisi.sonlar('crm').find(x => x.kim === 'Veli' && x.sablon !== 'ayrilan'); if (!a) return Cevap.yetersiz('“Veli memnuniyet ve kayıt yenileme anketi”ni uygulayın (Anket sonuçları sekmesi).');
    const by = a.boyutlar().filter(x => x.ad !== NIYET), nps = a.nps, z = by.filter(x => x.v < 60 && x.ad !== 'Tavsiye'), oz = new Map(b.ogrenci.ogr.map(x => [x.o.id, x.ozet])), nok = b.riskler.filter(x => x.anket?.veli != null && oz.get(x.o.id)).map(x => ({ x: oz.get(x.o.id).fark, y: x.anket.veli, ad: adSoyad(x.o) })), il = Istatistik.iliski(nok), ny = a.sorular.find(s => s.boyut === NIYET), c = new Cevap();
    c.ozetle(`Veli memnuniyeti 100 üzerinden ${Yazi.sayi(Istatistik.ort(by.map(x => x.v)))}.${nps ? ` Tavsiye skoru ${Yazi.fark(nps.skor, '', 0)}.` : ''}${by[0] ? ` En zayıf alan “${by[0].ad}”.` : ''}`).kpi('Cevaplayan veli', String(a.n), b.riskler.length ? `ailelerin ${Yazi.yuzde(Math.min(100, a.n / b.riskler.length * 100))} kadarı` : '').kpi('Tavsiye skoru', nps ? Yazi.fark(nps.skor, '', 0) : '—', '−100 ile +100 arası');
    if (ny) { const d = a.dagilim(ny); c.kpi('Kaydı yenilerim', String(d[0]?.n ?? 0), d.slice(1).map(x => `${x.ad}: ${x.n}`).join(' · ')); }
    z.slice(0, 3).forEach(x => c.neden(`“${x.ad}” memnuniyeti düşük (${Yazi.sayi(x.v)})`, 'Velilerin en az memnun olduğu alanlardan.', { 'İletişim': 'Velilere ayda bir kısa gelişim özeti gönder', 'Ücret': 'Ücretin karşılığında sunulanları somut örneklerle anlat', 'Sorun çözme': 'Taleplere 2 iş günü içinde dönüş sözü ver ve izle' }[x.ad] || `“${x.ad}” için iyileştirme planı yap`, x.v < 45 ? 'kotu' : 'orta', 85 - x.v / 2));
    if (il.r >= .3) c.neden('Memnuniyet başarıyla birlikte değişiyor', `Çocuğun başarısı ile veli memnuniyeti arasında ${il.ad}.`, 'Gerileyen öğrencilerin velilerine önceden bilgi ver', 'orta', 45);
    if (!z.length) c.neden('Veliler genel olarak memnun', 'Bütün alanlar 60’ın üzerinde.', '', 'iyi');
    c.grafik(new YuzdeGrafik('Alanlara göre memnuniyet', by, { birim: v => Yazi.sayi(v) })); if (nok.length >= 5) c.grafik(new SacilimGrafik('Çocuğun başarısı ve veli memnuniyeti', nok, { xAd: 'Sınav ortalamasına göre fark', yAd: 'Veli memnuniyeti (0–100)' }));
    return c.not('Ankete katılmayan veliler sonuca yansımaz; katılım düşükse memnun olmayanlar eksik görünebilir.');
  }
}
class IletisimSorusu extends MusteriSorusu {
  constructor() { super('iletisim', 'Hangi ailelerle yeterince iletişim kurmadık?', 'Riskli öğrencilerin velileriyle son 60 günde görüşme kaydı olup olmadığı.'); }
  hesapla(b) {
    if (!b.riskler.length) return Cevap.yetersiz('Kayıtlı öğrenci yok.');
    const son = new Map(); b.talepler.filter(x => x.ogrId).forEach(x => [x.tarih, ...(x.gecmis || []).map(g => g.tarih)].filter(Boolean).forEach(t => { if (!(son.get(x.ogrId) > t)) son.set(x.ogrId, t); }));
    const g = x => (son.has(x.o.id) ? Yazi.gunFark(son.get(x.o.id), bugun()) : null), uyari = new Map(b.ogrenci.h.riskler.map(r => [r.o.id, r])), l = b.riskler.filter(x => uyari.has(x.o.id) || x.duzey !== 'Düşük'), yok = l.filter(x => g(x) == null || g(x) > 60).sort((x, y) => y.puan - x.puan), hic = b.riskler.filter(x => g(x) == null).length, c = new Cevap();
    c.ozetle(l.length ? `İzlenmesi gereken ${l.length} öğrencinin ${yok.length} tanesinin velisiyle son 60 günde görüşme kaydı yok.` : 'İzlenmesi gereken öğrenci yok.').kpi('İzlenecek öğrenci', String(l.length)).kpi('Görüşülmeyen', String(yok.length), 'son 60 gün').kpi('Hiç görüşme kaydı olmayan', String(hic), `${b.riskler.length} öğrenci içinde`);
    if (yok.length) c.neden('Riskli öğrencinin velisi habersiz', Yazi.liste(yok.map(x => adSoyad(x.o)), 5) + '.', 'Bu velileri ara; görüşmeyi Müşteri Destek’e kaydet', 'kotu', 50 + yok.length / l.length * 30); else c.neden('İletişim düzenli', 'Riskli öğrencilerin velileriyle görüşülmüş.', '', 'iyi');
    const an = AnketBilgisi.boyut('crm', 'İletişim'); if (an && an.v < 60) c.neden('Veliler yeterli bilgi almadığını söylüyor', `Ankette “İletişim” ${Yazi.sayi(an.v)} / 100.`, 'Aylık bilgilendirme mesajı başlat', 'orta', 55);
    return c.tablo('Aranacak veliler', ['Öğrenci', 'Sınıf', 'Son görüşme', 'Uyarı'], yok.map(x => [adSoyad(x.o), sinifYaz(x.o.sinifId), g(x) == null ? 'kayıt yok' : `${g(x)} gün önce`, uyari.get(x.o.id)?.nedenler.map(n => n.ad).join(', ') || x.yazi()]));
  }
}
class MevsimSorusu extends MusteriSorusu {
  constructor() { super('mevsim', 'Adaylar ve talepler en çok ne zaman geliyor?', 'Aylara göre dağılım: tanıtımı ve personel planını önceden hazırlamak için.'); }
  hesapla(b) {
    const ay = l => [...Istatistik.grupla(l.filter(x => x.tarih), x => String(x.tarih).slice(0, 7))].map(([k, x]) => ({ ad: `${k.slice(5)}.${k.slice(0, 4)}`, k, v: x.length })).sort((x, y) => cmpTr(x.k, y.k)), a = ay(b.adaylar), t = ay(b.talepler); if (a.length < 2 && t.length < 2) return Cevap.yetersiz('En az iki farklı aya ait aday ya da destek kaydı gerekir.');
    const en = l => l.slice().sort((x, y) => y.v - x.v)[0], c = new Cevap().ozetle([a.length ? `En çok aday ${en(a).ad} ayında (${en(a).v})` : '', t.length ? `en çok talep ${en(t).ad} ayında (${en(t).v})` : ''].filter(Boolean).join(', ') + '.');
    if (a.length) c.neden('Tanıtımı yoğun aydan önce başlat', `Aday girişi ${en(a).ad} ayında yoğunlaşmış.`, 'Yoğun aydan bir ay önce tanıtımı başlat', 'orta', 25);
    return c.grafik(new CizgiGrafik('Aylara göre aday', a.slice(-18), { birim: v => `${v} aday` })).grafik(new CizgiGrafik('Aylara göre talep', t.slice(-18), { birim: v => `${v} kayıt` })).not('Mevsim etkisini güvenle görmek için en az iki yıllık kayıt gerekir.');
  }
}

class MusteriSistemi extends AnalizSistemi {
  #onbellek = new SurumluOnbellek(10);
  constructor() { super('crm', 'Müşteri Destek'); }
  _yontemListesi() { return [new YenilemeSorusu(), new AdaySorusu(), new IletisimSorusu(), new HuniSorusu(), new KaynakSorusu(), new HizSorusu(), new SikayetSorusu(), new CozumSorusu(), new VeliMemnunSorusu(), new MevsimSorusu()]; }
  get _eylemKategori() { return 'Veli / iletişim'; }
  _genelCiz() { cizCrm(); }
  baglam() {
    return this.#onbellek.al('b', () => {
      const ogrenci = Sistemler.al('analiz').cikti(), personel = Sistemler.al('personel').cikti(), talepler = Depo.gecerliler(S.crm), adaylar = Depo.gecerliler(S.adaylar), ka = AnketBilgisi.kisiler('ogrenci'), aa = AnketBilgisi.kisiler('aday');
      const ogrT = Istatistik.grupla(talepler.filter(c => c.ogrId), c => c.ogrId), anketVar = [...ka.values()].filter(x => x.veli != null).length >= ANKET_EN_AZ, oran = CRM_ASAMA_ACIK.map((_, i) => AdayTahmini.asamaOrani(adaylar, i));
      return { anahtar: 'b', ogrenci, personel, talepler, adaylar, riskler: ogrenci.ogr.map(x => new YenilemeRiski(x, ogrT.get(x.o.id) || [], ka.get(x.o.id), anketVar, personel.sinifOgretmen.get(x.o.sinifId))).sort((x, y) => y.puan - x.puan), adayTahmin: adaylar.filter(a => CRM_ASAMA_ACIK.includes(a.asama)).map(a => new AdayTahmini(a, oran, aa.get(a.id))) };
    });
  }
  cikti() { return this.baglam(); }
  get gosterge() {
    const say = (k, ad, tur, f = () => true) => ({ k, ad, al: r => (r.tur === tur && f(r) ? 1 : NaN), yaz: v => Yazi.sayi(v), toplam: true }), kayit = r => (r.tur === 'aday' && ['Kayıt oldu', 'Kaybedildi'].includes(r.k.asama) ? (r.k.asama === 'Kayıt oldu' ? 100 : 0) : NaN);
    return { ornek: 'Hangi sınıfın velileri neden daha riskli?', kayitlar: b => [...b.talepler.map(k => ({ tur: 'talep', k, o: ogrenciBul(k.ogrId) })), ...b.adaylar.map(k => ({ tur: 'aday', k })), ...b.riskler.map(k => ({ tur: 'ogr', k, o: k.o }))],
      olculer: [{ k: 'risk', ad: 'Kayıt yenilememe risk puanı', al: r => (r.tur === 'ogr' ? r.k.puan : NaN), yaz: v => Yazi.sayi(v), iyi: 'dusuk' }, { k: 'veli', ad: 'Veli memnuniyeti (anket, 0–100)', al: r => (r.tur === 'ogr' ? r.k.anket?.veli ?? NaN : NaN), yaz: v => Yazi.sayi(v) }, { k: 'kayit', ad: 'Aday kayıt oranı', al: kayit, yaz: v => Yazi.yuzde(v) }, { k: 'sure', ad: 'Talep çözme süresi (gün)', al: r => (r.tur === 'talep' && r.k.cozulme ? Math.max(0, Yazi.gunFark(r.k.tarih, r.k.cozulme)) : NaN), yaz: v => Yazi.sayi(v, 1), iyi: 'dusuk' }, say('talep', 'Talep sayısı', 'talep'), say('sikayet', 'Şikâyet sayısı', 'talep', r => norm(r.k.konu) === norm('Şikâyet')), say('acik', 'Açık talep sayısı', 'talep', r => r.k.durum !== 'Çözüldü'), say('aday', 'Aday sayısı', 'aday')],
      kirilimlar: [{ k: 'sinif', ad: 'Sınıfa göre', al: r => (r.o ? sinifYaz(r.o.sinifId) : null) }, { k: 'konu', ad: 'Konuya göre (talep)', al: r => r.k.konu }, { k: 'kanal', ad: 'Kanala göre (talep)', al: r => r.k.kanal }, { k: 'kaynak', ad: 'Kaynağa göre (aday)', al: r => r.k.kaynak }, { k: 'seviye', ad: 'Düzeye göre', al: r => (r.o ? sinifBul(r.o.sinifId)?.seviye : r.k.seviye) }, { k: 'sorumlu', ad: 'Sorumluya göre', al: r => personelBul(r.k.sorumlu)?.ad }, { k: 'ay', ad: 'Aya göre (zaman)', al: r => String(r.k.tarih || '').slice(0, 7), sirali: true }] };
  }
}
