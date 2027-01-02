/* Kritik Kazanım Takip · Ortak pencere, ana sayfa, örnek veri, öğrenciler ve sıralama
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// Ortak dialog
// ---------------------------------------------------------------------------
function dialogAc(baslik, icerikHtml, butonlar) {
  const dlg = $('#dlg');
  $('#dlgBaslik').textContent = baslik;
  $('#dlgIcerik').innerHTML = icerikHtml;
  const alan = $('#dlgButonlar');
  alan.innerHTML = '';
  butonlar.forEach(b => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'btn' + (b.primary ? ' primary' : '') + (b.danger ? ' danger' : '');
    el.textContent = b.ad;
    el.onclick = () => {
      const sonuc = b.tikla ? b.tikla() : undefined;
      if (sonuc !== false) dlg.close();
    };
    alan.appendChild(el);
  });
  dlg.showModal();
}
/** "Hepsini seç / Hepsini boşalt" düğmeleri. secici: işaretlenecek kutular; bulundukları kart ya da pencere içinde aranır. */
function hepsiDugmeleri(secici, ek = '') {
  return `<div class="toolbar secim-tb"${ek}><button type="button" class="btn small" data-hepsi="${esc(secici)}" data-deger="1">Hepsini seç</button>`
    + `<button type="button" class="btn small" data-hepsi="${esc(secici)}" data-deger="0">⬜ Hepsini boşalt</button></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-hepsi]');
  if (!b) return;
  const alan = b.closest('dialog, .card, .import-alan') || document;
  const deger = b.dataset.deger === '1';
  alan.querySelectorAll(b.dataset.hepsi).forEach(k => {
    if (k.disabled || k.checked === deger) return;
    k.checked = deger;
    k.dispatchEvent(new Event('change', { bubbles: true }));   // kaydeden olaylar aynen çalışır
  });
});
function onayla(mesaj, fn) {
  dialogAc('Onay', `<p>${esc(mesaj)}</p>`, [{ ad: 'Vazgeç' }, { ad: 'Evet', danger: true, tikla: fn }]);
}

// ---------------------------------------------------------------------------
// PANEL
// ---------------------------------------------------------------------------
/** Analiz bölümü için örnek geçmiş: aylık denemeler (gelişim grafiklerinde görünsün diye). Hepsi "örnek" işaretli. */
function ornekGecmisEkle(sinif, sinif2, ilkSinav) {
  let tohum = 20261;
  const rnd = () => { tohum = (tohum * 16807) % 2147483647; return (tohum - 1) / 2147483646; };
  const sinif3 = { id: uid(), kurum: seviyeliKurum('12', 'kurs'), seviye: '12', sube: 'B', ornek: true, elle: true };
  S.siniflar.push(sinif3);
  [['1201', 'Zeynep', 'Kaya'], ['1202', 'Ahmet', 'Yılmaz'], ['1203', 'Elif', 'Demir'], ['1204', 'Burak', 'Kılıç'], ['1205', 'Merve', 'Aksoy'],
    ['1206', 'Yusuf', 'Polat'], ['1207', 'İrem', 'Güneş'], ['1208', 'Kerem', 'Doğan'], ['1209', 'Ece', 'Kurt'], ['1210', 'Ali', 'Erdem']]
    .forEach(([no, ad, soyad]) => S.ogrenciler.push({ id: uid(), no, ad, soyad, sinifId: sinif3.id, ornek: true }));
  const ayTarih = k => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - k); d.setDate(14); const t = d.toISOString().slice(0, 10); return t > bugun() ? bugun() : t; };
  // TYT düzeninde 40 soruluk örnek deneme: derslere göre konu yazılı
  const tytDers = [['Türkçe', 10, 'Paragraf', .02], ['Matematik', 10, 'Problemler', .035], ['Fizik', 5, 'Kuvvet ve Hareket', -.015], ['Kimya', 5, 'Mol Kavramı', .01], ['Tarih', 5, 'Osmanlı Kuruluş', .02], ['Coğrafya', 5, 'İklim', .005]];
  const yeteneK = new Map();
  const sonucUret = (sinav, ogrenciler, trend) => {
    const r = {};
    ogrenciler.forEach((o, oi) => {
      if (!yeteneK.has(o.id)) yeteneK.set(o.id, { taban: .35 + rnd() * .4, hiz: (rnd() - .3) * .05 });
      const y = yeteneK.get(o.id), x = {};
      sinav.sorular.forEach(q => {
        const dt = trend(q.ders);
        const p = Math.min(.95, Math.max(.08, y.taban + y.hiz * sinav._k + dt * sinav._k));
        const a = rnd();
        if (a > p) x[q.no] = a > p + (1 - p) * .65 ? 'B' : 'Y';
      });
      r[o.id] = x;
    });
    return r;
  };
  const tyt = S.ogrenciler.filter(o => o.sinifId === sinif3.id);
  for (let k = 8, i = 1; k >= 0; k--, i++) {
    const sorular = [];
    tytDers.forEach(([ders, n, konu]) => { for (let j = 0; j < n; j++) sorular.push({ no: String(sorular.length + 1), ders, konu, kazanimId: '', cevap: 'ABCDE'[sorular.length % 5] }); });
    const s = { id: uid(), ad: `ÖRNEK TYT Deneme ${i}`, tarih: ayTarih(k), kurum: sinif3.kurum, seviye: '12', sorular, ornek: true, tur: 'TYT', _k: 8 - k };
    const tr = Object.fromEntries(tytDers.map(([d, , , t]) => [d, t]));
    S.sonuclar[s.id] = sonucUret(s, tyt, d => tr[d] || 0);
    delete s._k; S.sinavlar.push(s);
    if (k === 0) {   // aynı ay ikinci deneme: ayın içinde de hareket görünsün
      const s2 = { ...s, id: uid(), ad: `ÖRNEK TYT Deneme ${i + 1}`, sorular: sorular.map(q => ({ ...q })), _k: 9 };
      S.sonuclar[s2.id] = sonucUret(s2, tyt, d => tr[d] || 0);
      delete s2._k; S.sinavlar.push(s2);
    }
  }
  // 11/A ve 8/B için ilk örnek denemenin aynısı, geçmiş aylarda
  const digerOgr = S.ogrenciler.filter(o => o.sinifId === sinif.id || o.sinifId === sinif2.id);
  for (let k = 5; k >= 1; k--) {
    const s = { ...ilkSinav, id: uid(), ad: '', tarih: ayTarih(k), sorular: ilkSinav.sorular.map(q => ({ ...q })), _k: 5 - k };
    s.ad = `ÖRNEK Ara Deneme ${6 - k}`;
    S.sonuclar[s.id] = sonucUret(s, digerOgr, d => d === 'Matematik' ? .02 : .01);
    delete s._k; S.sinavlar.push(s);
  }
}
function ornekVeriYukle(analizdeKal = false) {
  if (S.ornek) ornekVeriSil(true);
  // Örnek kayıtlar "ornek: true" ile işaretlenir; kendi verilerinle karışmaz, ayrıca silinebilir
  const sinif = { id: uid(), kurum: seviyeliKurum('11', 'kurs'), seviye: '11', sube: 'A', ornek: true, elle: true };
  const sinif2 = { id: uid(), kurum: seviyeliKurum('8', 'okul'), seviye: '8', sube: 'B', ornek: true, elle: true };
  S.siniflar.push(sinif, sinif2);
  [['1101', 'Ayşe', 'Çelik'], ['1102', 'Mustafa', 'Şahin'], ['1103', 'Fatma Nur', 'Arslan'], ['1104', 'Emre', 'Öztürk']]
    .forEach(([no, ad, soyad]) => S.ogrenciler.push({ id: uid(), no, ad, soyad, sinifId: sinif.id, ornek: true }));
  [['801', 'Can', 'Aydın'], ['802', 'Selin', 'Koç']].forEach(([no, ad, soyad]) => S.ogrenciler.push({ id: uid(), no, ad, soyad, sinifId: sinif2.id, ornek: true }));
  const kz = [
    ['T.9.3.1', 'Türkçe', 'Okuma', 'Metni Anlama', 'Metnin konusunu ve ana fikrini belirler. (örnek)'],
    ['T.9.3.2', 'Türkçe', 'Okuma', 'Metni Anlama', 'Metindeki yardımcı fikirleri belirler. (örnek)'],
    ['T.9.3.3', 'Türkçe', 'Okuma', 'Söz Sanatları', 'Metindeki söz sanatlarını tespit ederek işlevlerini açıklar. (örnek)'],
    ['M.9.1.1.1', 'Matematik', 'Mantık', 'Önermeler', 'Önermeyi ve önermenin doğruluk değerini açıklar. (örnek)'],
    ['M.9.1.2.1', 'Matematik', 'Kümeler', 'Kümelerde Temel Kavramlar', 'Kümeler ile ilgili temel kavramları açıklar. (örnek)'],
    ['M.9.2.2.1', 'Matematik', 'Denklemler ve Eşitsizlikler', 'Bölünebilme Kuralları', 'Bölünebilme kurallarıyla ilgili problemler çözer. (örnek)'],
  ].map(([kod, ders, unite, konu, metin]) => { const k = { id: uid(), kod, ders, seviye: '9', unite, konu, metin, ornek: true }; S.kazanimlar.push(k); return k; });
  // 20 soruluk örnek deneme: bazı soruların kazanımı var, bazılarına yalnızca konu yazılmış
  const plan = [[0, 4], [1, 2], [2, 2], [null, 2, 'Türkçe', 'Sözcükte Anlam'], [3, 3], [4, 3], [5, 2], [null, 2, 'Matematik', 'Problemler']];
  const sorular = [];
  plan.forEach(([ki, n, ders, konu]) => {
    for (let i = 0; i < n; i++) {
      const no = String(sorular.length + 1);
      sorular.push(ki === null ? { no, ders, konu, kazanimId: '', cevap: 'ABCDE'[sorular.length % 5] }
        : { no, ders: kz[ki].ders, konu: '', kazanimId: kz[ki].id, cevap: 'ABCDE'[sorular.length % 5] });
    }
  });
  const sinav = { id: uid(), ad: 'ÖRNEK Deneme 1', tarih: bugun(), kurum: sinif.kurum, seviye: '11', sorular, ornek: true };
  S.sinavlar.push(sinav);
  const og = sinifOgrencileri(sinif.id);
  const yb = (y, b = []) => Object.fromEntries([...y.map(n => [n, 'Y']), ...b.map(n => [n, 'B'])]);
  S.sonuclar[sinav.id] = {
    [og[0].id]: yb([3, 19], [20]),
    [og[1].id]: yb([1, 2, 7, 11, 12, 14, 19], [8, 13, 20]),
    [og[2].id]: yb([5, 9, 15, 17], [10, 16, 18]),
    [og[3].id]: yb([2, 12, 19, 20]),
  };
  ornekGecmisEkle(sinif, sinif2, sinav);
  ORNEK_EXCELLER.konu.satirlar.filter(r => r[0] !== 'Fizik').forEach(([ders, seviye, unite, ad], i) => S.konular.push({ id: uid(), ders, seviye, unite, ad, sira: i, ornek: true }));
  // Örnek 10 personel: farklı nitelikler + saha puanları; öğretmenler örnek sınıflara bağlanır
  personelYukle();
  const ornekPers = [
    { ad: 'Ahmet Yılmaz', nitelik: 'Öğretmen', brans: 'Matematik', siniflar: [sinif.id], saha: { devam: 5, iletisim: 4, ekip: 5, nobet: 4, etkinlik: 4, disiplin: 5 } },
    { ad: 'Elif Demir', nitelik: 'Öğretmen', brans: 'Türkçe', siniflar: [sinif.id], saha: { devam: 4, iletisim: 5, ekip: 4, nobet: 3, etkinlik: 5, disiplin: 4 } },
    { ad: 'Mehmet Kaya', nitelik: 'Öğretmen', brans: 'Matematik', siniflar: [sinif2.id], saha: { devam: 3, iletisim: 3, ekip: 3, nobet: 3, etkinlik: 2, disiplin: 4 } },
    { ad: 'Zeynep Şahin', nitelik: 'Öğretmen', brans: 'Türkçe', siniflar: [sinif2.id], saha: { devam: 5, iletisim: 5, ekip: 5, nobet: 5, etkinlik: 4, disiplin: 5 } },
    { ad: 'Hasan Çelik', nitelik: 'Öğretmen', brans: 'Fizik', siniflar: [sinif.id], saha: { devam: 4, iletisim: 3, ekip: 4, nobet: 4, etkinlik: 3, disiplin: 4 } },
    { ad: 'Ayla Koç', nitelik: 'Müdür', saha: { devam: 5, iletisim: 5, ekip: 5, nobet: 4, etkinlik: 5, disiplin: 5 }, sahaNot: 'Kurum genelinde güçlü liderlik.' },
    { ad: 'Burak Aydın', nitelik: 'Müdür Yardımcısı', saha: { devam: 5, iletisim: 4, ekip: 4, nobet: 5, etkinlik: 4, disiplin: 5 } },
    { ad: 'Osman Arslan', nitelik: 'Hademe', saha: { devam: 5, iletisim: 3, ekip: 4, nobet: 5, etkinlik: 3, disiplin: 5 } },
    { ad: 'Kemal Öztürk', nitelik: 'Yönetim Kurulu Başkanı', saha: { devam: 4, iletisim: 5, ekip: 4, nobet: 3, etkinlik: 5, disiplin: 4 } },
    { ad: 'Derya Yıldız', nitelik: 'Yönetim Kurulu Başkan Yardımcısı', saha: { devam: 4, iletisim: 4, ekip: 5, nobet: 4, etkinlik: 4, disiplin: 4 } },
  ];
  ornekPers.forEach(x => S.personel.push({ id: uid(), tel: '', eposta: '', siniflar: [], ...x, ornek: true }));
  ornekYeniModuller(og);
  S.ornek = true;
  kaydet();
  filtre.anSinif = sinif.id; filtre.anOgrenci = og[1].id;
  if (analizdeKal) { toast('Örnek veriler yüklendi.'); cizAnalizModul(true); return; }
  toast('Örnek veriler yüklendi. Öğrenci analizi açılıyor.');
  sekmeAc('analiz');
}
/** Personel / Müşteri Destek / Yönetim Destek modülleri için örnek kayıtlar (hepsi ornek: true). */
function ornekYeniModuller(og) {
  const gun = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const P = ad => S.personel.find(p => p.ornek && p.ad === ad)?.id || '';
  // Personel: ders gözlemleri + gelişim hedefleri
  const gz = (ad, puanlar, guclu, gelisim, once) => (S.personel.find(p => p.ornek && p.ad === ad).gozlemler = puanlar.map((pu, i) => ({
    id: uid(), tarih: gun(-(once + i * 35)), gozlemci: P('Ayla Koç'), puan: Object.fromEntries(PP_GOZLEM_KRITER.map(([k], j) => [k, pu[j]])), guclu: i ? '' : guclu, gelisim: i ? '' : gelisim })));
  gz('Ahmet Yılmaz', [[4, 4, 4, 3, 4], [3, 4, 3, 3, 4]], 'Konu anlatımı akıcı, örnekler günlük hayattan.', 'Ders sonunda kısa ölçme yapılabilir.', 12);
  gz('Elif Demir', [[4, 3, 4, 4, 4]], 'Öğrencileri derse çok iyi katıyor.', 'Zaman yönetimine dikkat.', 20);
  gz('Mehmet Kaya', [[2, 2, 3, 2, 3], [2, 2, 2, 2, 3]], 'Öğrencilerle iletişimi iyi.', 'Ders planı ve sınıf yönetimi güçlendirilmeli.', 8);
  gz('Zeynep Şahin', [[4, 4, 4, 4, 4]], 'Örnek bir ders; farklı yöntemler kullanıyor.', '', 30);
  const hd = (ad, l) => (S.personel.find(p => p.ornek && p.ad === ad).hedefler = l.map(([metin, termin, durum]) => ({ id: uid(), metin, termin: gun(termin), durum, olusturma: gun(-40), bitis: durum === 'Tamamlandı' ? gun(-5) : '' })));
  hd('Ahmet Yılmaz', [['Her ünite sonunda kazanım testi uygulamak', 20, 'Devam ediyor'], ['Konu eksikleri için etüt grubu açmak', -10, 'Tamamlandı']]);
  hd('Mehmet Kaya', [['Haftalık ders planı hazırlamak', -3, 'Devam ediyor'], ['Sınıf yönetimi eğitimine katılmak', 30, 'Devam ediyor']]);
  hd('Elif Demir', [['Paragraf soruları için ek kaynak hazırlamak', -2, 'Tamamlandı']]);
  // Müşteri Destek: veli / öğrenci talepleri
  const ogAd = i => (og[i] ? adSoyad(og[i]) : 'Öğrenci');
  [
    { kisiTur: 'Veli', ad: `${ogAd(1)} velisi`, ogrId: og[1]?.id || '', konu: 'Rehberlik görüşmesi', kanal: 'Telefon', oncelik: 'Yüksek', durum: 'Takipte', sorumlu: P('Ahmet Yılmaz'), tarih: gun(-6), takip: gun(-1), aciklama: 'Son denemede matematik neti düştü, veli bilgi istedi.' },
    { kisiTur: 'Veli', ad: `${ogAd(2)} velisi`, ogrId: og[2]?.id || '', konu: 'Ödeme', kanal: 'Yüz yüze', oncelik: 'Normal', durum: 'Açık', sorumlu: P('Burak Aydın'), tarih: gun(-2), takip: gun(3), aciklama: 'Taksit tarihini ertelemek istiyor.' },
    { kisiTur: 'Öğrenci', ad: ogAd(0), ogrId: og[0]?.id || '', konu: 'Bilgi talebi', kanal: 'WhatsApp', oncelik: 'Düşük', durum: 'Çözüldü', sorumlu: P('Elif Demir'), tarih: gun(-12), takip: '', cozulme: gun(-10), aciklama: 'Etüt saatlerini sordu.' },
    { kisiTur: 'Veli', ad: `${ogAd(3)} velisi`, ogrId: og[3]?.id || '', konu: 'Şikâyet', kanal: 'Telefon', oncelik: 'Yüksek', durum: 'Çözüldü', sorumlu: P('Ayla Koç'), tarih: gun(-20), takip: '', cozulme: gun(-17), aciklama: 'Servis saatleri hakkında şikâyet; servis firmasıyla görüşüldü.' },
    { kisiTur: 'Veli', ad: 'Aday veli', konu: 'Kayıt', kanal: 'Telefon', oncelik: 'Normal', durum: 'Açık', sorumlu: P('Burak Aydın'), tarih: gun(-1), takip: gun(1), aciklama: '11. sınıf kayıt koşullarını sordu.' },
  ].forEach(c => S.crm.push({ id: uid(), tel: '', gecmis: [], ...c, ornek: true }));
  // Müşteri Destek: aday kayıt hunisi
  const sira = ['Yeni aday', 'Görüşüldü', 'Tanıtım / deneme', 'Ön kayıt', 'Kayıt oldu'];
  [
    ['Can Arslan', 'Nur Arslan', '11', 'Tavsiye', 'Yeni aday', 0, -1], ['Ece Tunç', 'Mert Tunç', '12', 'Sosyal medya', 'Yeni aday', 2, -2],
    ['Deniz Ak', 'Sevgi Ak', '8', 'İnternet sitesi', 'Görüşüldü', -1, -8], ['Kerem Uslu', 'Aynur Uslu', '11', 'Deneme sınavı', 'Görüşüldü', 4, -5],
    ['Selin Er', 'Murat Er', '12', 'Kardeş / mevcut veli', 'Tanıtım / deneme', 3, -15], ['Ozan Bal', 'Gül Bal', '8', 'Broşür / ilan', 'Tanıtım / deneme', -2, -12],
    ['İrem Güneş', 'Ali Güneş', '11', 'Tavsiye', 'Ön kayıt', 5, -20], ['Emre Kılıç', 'Hülya Kılıç', '12', 'Tavsiye', 'Kayıt oldu', 0, -30],
    ['Ada Toprak', 'Serkan Toprak', '8', 'Sosyal medya', 'Kayıt oldu', 0, -25], ['Yiğit Çınar', 'Pınar Çınar', '11', 'Deneme sınavı', 'Kayıt oldu', 0, -40],
    ['Melis Doğan', 'Kaan Doğan', '12', 'İnternet sitesi', 'Kaybedildi', 0, -35, 'Ücret'], ['Arda Sezer', 'Filiz Sezer', '8', 'Broşür / ilan', 'Kaybedildi', 0, -28, 'Mesafe / ulaşım'],
  ].forEach(([ad, veli, seviye, kaynak, asama, takip, tarih, kayipNeden]) => {
    const i = sira.indexOf(asama), enIleri = i >= 0 ? i : 2;
    const a = { id: uid(), ad, veli, tel: '', seviye, kaynak, asama, enIleri, tarih: gun(tarih), takip: i >= 0 && i < 4 ? gun(takip) : '', sorumlu: P(i % 2 ? 'Burak Aydın' : 'Derya Yıldız'), not: '', gecmis: i > 0 ? [{ tarih: gun(tarih + 2), metin: 'Veliyle telefonda görüşüldü, kurum tanıtıldı.' }] : [], ornek: true };
    if (asama === 'Kayıt oldu') a.kayitTarih = gun(tarih + 10);
    if (kayipNeden) a.kayipNeden = kayipNeden;
    S.adaylar.push(a);
  });
  // Müşteri Destek: iç kayıtlar (öğrencilerin bir sonraki sınıfa kayıt yenilemesi)
  const icDurum = ['Yeniledi', 'Görüşüldü', 'Yeniledi', 'Kararsız', 'Yenilemeyecek'];
  S.ogrenciler.filter(o => o.ornek && kurumTipi(sinifBul(o.sinifId)?.kurum) !== 'dk').slice(0, 60).forEach((o, i) => { const durum = icDurum[i % 7]; if (durum) S.icKayitlar.push({ ogrId: o.id, donem: IcKayitlar.constructor.siradaki(), durum, takip: durum === 'Kararsız' ? gun(i % 2 ? -1 : 4) : '', not: { 'Kararsız': 'Veli ücret bilgisi istedi.', 'Yenilemeyecek': 'Başka şehre taşınıyorlar.' }[durum] || '', tarih: gun(-i % 9), ornek: true }); });
  // Yönetim Destek: eylem planı
  [
    { baslik: '11. sınıflara matematik telafi etüdü', kategori: 'Akademik', sorumlu: P('Ahmet Yılmaz'), termin: gun(10), oncelik: 'Yüksek', durum: 'Devam ediyor', not: 'Son denemede matematik başarısı kurum ortalamasının altında.' },
    { baslik: 'Erken uyarıdaki öğrencilerin velileriyle görüşme', kategori: 'Veli / iletişim', sorumlu: P('Burak Aydın'), termin: gun(-2), oncelik: 'Yüksek', durum: 'Planlandı', not: '' },
    { baslik: 'Dönem sonu deneme takvimini paylaşmak', kategori: 'Akademik', sorumlu: P('Ayla Koç'), termin: gun(-8), oncelik: 'Normal', durum: 'Tamamlandı', bitis: gun(-9), not: '' },
    { baslik: 'Sosyal medya tanıtım kampanyası', kategori: 'Kayıt / tanıtım', sorumlu: P('Derya Yıldız'), termin: gun(25), oncelik: 'Normal', durum: 'Planlandı', not: 'Aday kaynaklarında sosyal medya payı düşük.' },
  ].forEach(e => S.mssEylem.push({ id: uid(), olusturma: gun(-14), ...e, ornek: true }));
  ornekAnketler(gun);
}
/** Örnek anketler: her hazır anketten bir uygulama (sonuçlar her seferinde aynı çıkar). */
function ornekAnketler(gun) {
  let t = 77; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
  const kisiler = { ogrenci: S.ogrenciler.filter(o => o.ornek).map(o => o.id), aday: S.adaylar.filter(a => a.ornek && CRM_ASAMA_ACIK.includes(a.asama)).map(a => a.id) }, ogretmenler = S.personel.filter(p => p.ornek && ppOgretmenMi(p)).map(p => p.id);
  const cevap = (sorular, egilim) => Object.fromEntries(sorular.filter(q => q.tur !== 'metin').map(q => {
    const e = Math.max(0, Math.min(.999, egilim + (r() - .5) * .5 + (['Ücret', 'İş yükü', 'Süre yönetimi', 'Karar iletişimi', 'Geri bildirim'].includes(q.boyut) ? -.25 : 0)));
    return [q.id, q.tur === 'likert' ? (q.ters ? 5 - Math.floor(e * 5) : 1 + Math.floor(e * 5)) : q.tur === 'nps' ? Math.floor(e * 11) : q.sirali ? q.secenekler[e > .55 ? 0 : e > .3 ? 1 : 2] : q.secenekler[Math.floor(r() * q.secenekler.length)]];
  }));
  ANKET_SABLONLARI.filter(s => s.sistem !== '*').forEach((s, i) => {
    const sorular = s.sorular.map(q => ({ ...q, id: uid() })), n = s.bag ? kisiler[s.bag].map((kisi, j) => ({ kisi, e: .35 + r() * .55, atla: j % 5 === 4 })).filter(x => !x.atla) : s.hakkinda ? ogretmenler.flatMap((hakkinda, j) => Array.from({ length: 7 }, () => ({ hakkinda, e: [.8, .75, .45, .85, .6][j] ?? .6 }))) : Array.from({ length: 8 }, () => ({ e: .6 }));
    S.anketler.push({ id: uid(), sistem: s.sistem, sablon: s.k, ad: s.ad, kim: s.kim, bag: s.bag, hakkinda: !!s.hakkinda, anonim: s.anonim, tarih: gun(-(10 + i * 3)), sorular, cevaplar: n.map(({ e, atla, ...k }) => ({ id: uid(), ...k, ...(s.anonim ? {} : { tarih: gun(-9) }), v: cevap(sorular, e) })), ornek: true });
  });
}
/** Yalnızca örnek kayıtları siler; kendi verilerine dokunmaz. */
function ornekVeriSil(sessiz = false) {
  const ogrIds = S.ogrenciler.filter(o => o.ornek).map(o => o.id);
  ogrencileriSil(ogrIds);
  S.siniflar = S.siniflar.filter(c => !c.ornek);
  kazanimlariSil(S.kazanimlar.filter(k => k.ornek).map(k => k.id));
  S.sinavlar.filter(x => x.ornek).forEach(x => { delete S.sonuclar[x.id]; });
  S.sinavlar = S.sinavlar.filter(x => !x.ornek);
  S.konular = (S.konular || []).filter(t => !t.ornek);
  if (Array.isArray(S.personel)) S.personel = S.personel.filter(p => !p.ornek);
  ['crm', 'adaylar', 'icKayitlar', 'mssEylem', 'anketler'].forEach(k => { if (Array.isArray(S[k])) S[k] = S[k].filter(x => !x.ornek); });
  S.ornek = false;
  if (sessiz) return;
  kaydet(); ciz(); toast('Örnek veriler silindi. Senin verilerin yerinde duruyor.');
}

/** Örnek veri yükle/kaldır kutusu (Ayarlar → Genel'de gösterilir). */
function ornekKutuHtml() {
  return !S.ornek
    ? `<button class="btn primary" id="btnOrnekYukle">Örnek verilerle dene</button>`
    : `<div class="ornek-uyari">Örnek veriler yüklü. Kendi verileriniz yüklendiğinde örnekler ayrı tutulur. <button class="btn small" id="btnOrnekSil">Örnekleri kaldır</button></div>`;
}
function cizPanel() {
  const po = $('#panelOrnek'); if (po) po.innerHTML = '';
  const sonucSayisi = Object.values(S.sonuclar).reduce((t, x) => t + Object.keys(x).length, 0);
  $('#panelStats').innerHTML = [
    ['Sınıf', S.siniflar.length, 'ogrenci'], ['Öğrenci', S.ogrenciler.length, 'ogrenci'], ['Kazanım', S.kazanimlar.length, 'kazanim'],
    ['Sınav', S.sinavlar.length, 'sinav'], ['Girilen sonuç', sonucSayisi, 'sonuc'], ['Ödev planı', S.planlar.length, 'analiz'],
  ].map(([a, v, git]) => `<button type="button" class="stat" data-git="${git}" title="${a}: aç"><span class="muted">${a}</span><b>${v}</b></button>`).join('');
  // Veriler yüklendiyse başlangıç adımları kapanır, yerine "Bugün yapılacaklar" öne çıkar
  const hazir = !!(S.ogrenciler.length && S.sinavlar.length && sonucSayisi);
  const det = $('#panelKurulum');
  if (det && det.dataset.hazir !== String(hazir)) { det.open = !hazir; det.dataset.hazir = String(hazir); }
  $('#panelHeroYazi').textContent = hazir ? 'Bugün ilgilenmeniz gereken işler aşağıda. Bir işe tıklayınca ilgili sayfa açılır.' : 'Öğrencilerin eksik kazanımlarını sınav sonuçlarından belirleyin. Aşağıdaki dört adımı sırayla tamamlayın.';
  $('#panelBugun').innerHTML = bugunKartHtml();
  const kurumOzet = KURUMLAR.map(k => {
    const sn = S.siniflar.filter(s => s.kurum === k.key);
    const og = S.ogrenciler.filter(o => sn.some(s => s.id === o.sinifId)).length;
    return `<tr><td>${esc(k.ad)}</td><td>${sn.length}</td><td>${og}</td></tr>`;
  }).join('');
  $('#panelSon').innerHTML = `<div class="kaynak-baslik"><h2>Kurumlara göre</h2><button type="button" class="btn small" data-kurum-duzenle>Kurumları düzenle</button></div>
    <div class="tablewrap"><table><tr><th>Kurum türü</th><th>Sınıf</th><th>Öğrenci</th></tr>${kurumOzet}</table></div>`;
}

// ---------------------------------------------------------------------------
// ÖĞRENCİLER
// ---------------------------------------------------------------------------
const filtre = { anGor: 'konu', anBirim: 'konu', anDurum: '', anSoru: 'DYB', saGor: 'konu', saBirim: 'konu', saDurum: '', saSoru: 'DYB', kzGor: '', kbBirim: 'konu', kbSinav: 'son:0', kbSinif: '', kbDers: '', kbDurum: '', kbSoru: 'DYB', kbSira: 'zor', kbAra: '', kurum: '', seviye: '', sinif: '', ara: '', seciliSinav: null, kzDers: '', kzSeviye: '', kzAra: '', snSinav: '', snSinif: '', anSinif: '', anOgrenci: '', saSinav: '', saSinif: '', etSinav: '', etSinif: '', etDers: '', etEnAz: 1, etEsDers: '', esSinif: '', esSira: 'kod', esrEslesen: true, esrEslesmeyen: true, esrSinif: '', esrDers: '', esrSira: 'ders', esrAyri: false, inDers: '', inSinif: '', oaDers: '', saDers: '' };

// ---------------------------------------------------------------------------
// ÇOK AŞAMALI SIRALAMA (1, 2 ya da 3 ölçüt): "önce sınıfa göre, sonra adına göre" gibi.
// Her liste için ölçütler aşağıda tanımlıdır; seçim S.ayarlar.sirala[liste] içinde saklanır.
// ---------------------------------------------------------------------------
const SIRA_YON_AD = {
  metin: ['A’dan Z’ye', 'Z’den A’ya'],
  sayi: ['Küçükten büyüğe', 'Büyükten küçüğe'],
  tarih: ['Eskiden yeniye', 'Yeniden eskiye'],
  sinif: ['Küçük sınıftan büyüğe', 'Büyük sınıftan küçüğe'],
};
const bosMu = v => v == null || v === '' || (typeof v === 'number' && !Number.isFinite(v));
const SIRA_CMP = {
  metin: (a, b) => cmpTr(a, b),
  sayi: (a, b) => a - b,
  tarih: (a, b) => (a < b ? -1 : a > b ? 1 : 0),
  sinif: (a, b) => (typeof a === 'object' ? sinifSirala(a, b) : esSevCmp(a, b)),
};
const ogrSinif = o => sinifBul(o.sinifId) || null;
const SIRALA = {
  ogrenci: {
    ad: 'Öğrenciler', ciz: () => cizOgrenci(), varsayilan: [{ k: 'sinif', y: 1 }, { k: 'no', y: 1 }],
    olcut: {
      sinif: { ad: 'Sınıfa göre', tip: 'sinif', al: ogrSinif },
      no: { ad: 'Okul numarasına göre', tip: 'metin', al: o => o.no },
      ad: { ad: 'Adına göre', tip: 'metin', al: o => o.ad },
      soyad: { ad: 'Soyadına göre', tip: 'metin', al: o => o.soyad },
      kurum: { ad: 'Kurum türüne göre', tip: 'metin', al: o => (ogrSinif(o) ? kurumAl(ogrSinif(o).kurum).ad : '') },
    },
  },
  sinav: {
    ad: 'Sınavlar', ciz: () => cizSinav(), varsayilan: [{ k: 'tarih', y: -1 }],
    olcut: {
      tarih: { ad: 'Tarihe göre', tip: 'tarih', al: s => s.tarih },
      ad: { ad: 'Sınav adına göre', tip: 'metin', al: s => s.ad },
      tur: { ad: 'Sınav türüne göre', tip: 'metin', al: s => sinavTuru(s) },
      kurum: { ad: 'Kurum türüne göre', tip: 'metin', al: s => KURUM[s.kurum]?.ad || '' },
      seviye: { ad: 'Sınıf seviyesine göre', tip: 'sinif', al: s => s.seviye || '' },
      soru: { ad: 'Soru sayısına göre', tip: 'sayi', al: s => s.sorular.length },
      ogrenci: { ad: 'Giren öğrenci sayısına göre', tip: 'sayi', al: s => Object.keys(S.sonuclar[s.id] || {}).length },
    },
  },
  kazanim: {
    ad: 'Kazanımlar', ciz: () => cizKazanim(), varsayilan: [{ k: 'ders', y: 1 }, { k: 'seviye', y: 1 }, { k: 'kod', y: 1 }],
    olcut: {
      ders: { ad: 'Derse göre', tip: 'metin', al: k => k.ders },
      seviye: { ad: 'Sınıfa göre', tip: 'sinif', al: k => k.seviye || '' },
      kod: { ad: 'Kazanım koduna göre', tip: 'metin', al: k => k.kod },
      unite: { ad: 'Ünite / temaya göre', tip: 'metin', al: k => k.unite },
      konu: { ad: 'Konuya göre', tip: 'metin', al: k => k.konu },
      metin: { ad: 'Kazanım metnine göre', tip: 'metin', al: k => k.metin },
    },
  },
  konu: {
    ad: 'İşlenen konular', ciz: () => cizIslenen(), varsayilan: [{ k: 'seviye', y: 1 }, { k: 'sira', y: 1 }],
    olcut: {
      seviye: { ad: 'Sınıfa göre', tip: 'sinif', al: t => String(t.seviye) },
      sira: { ad: 'Müfredat sırasına göre', tip: 'sayi', al: t => t.sira ?? 0 },
      ad: { ad: 'Konu adına göre', tip: 'metin', al: t => t.ad },
      unite: { ad: 'Üniteye göre', tip: 'metin', al: t => t.unite },
      durum: { ad: 'İşlenme durumuna göre', tip: 'sayi', yonAd: ['Önce işlenenler', 'Önce işlenmeyenler'], al: t => (konuIslendiMi(t) ? 0 : 1) },
    },
  },
  etut: {
    ad: 'Etüt konuları', ciz: () => cizEtutListe(), varsayilan: [{ k: 'ders', y: 1 }, { k: 'seviye', y: 1 }, { k: 'sira', y: 1 }],
    olcut: {
      sira: { get ad() { return etutKz() ? 'Kazanım sırasına göre' : 'Müfredat sırasına göre'; }, tip: 'sayi', al: e => e.t.sira ?? 0 },
      ders: { ad: 'Derse göre', tip: 'metin', al: e => e.t.ders },
      ogrenci: { ad: 'Öğrenci sayısına göre', tip: 'sayi', al: e => e.ogrenciler.length },
      konu: { get ad() { return etutKz() ? 'Kazanım adına göre' : 'Konu adına göre'; }, tip: 'metin', al: e => e.t.ad },
      seviye: { ad: 'Sınıfa göre', tip: 'sinif', al: e => String(e.t.seviye || '') },
      unite: { get ad() { return etutKz() ? 'Konuya göre' : 'Üniteye göre'; }, tip: 'metin', al: e => e.t.unite },
    },
  },
  verilenEtut: {
    ad: 'Verilen etütler', ciz: () => cizVerilenEtutler(), varsayilan: [{ k: 'tarih', y: -1 }, { k: 'ders', y: 1 }],
    olcut: {
      tarih: { ad: 'Tarihe göre', tip: 'tarih', al: v => v.tarih },
      ders: { ad: 'Derse göre', tip: 'metin', al: v => v.ders },
      konu: { ad: 'Konuya göre', tip: 'metin', al: v => v.konu },
      ogrenci: { ad: 'Öğrenci sayısına göre', tip: 'sayi', al: v => (v.ogrenciler || []).length },
    },
  },
  personel: {
    ad: 'Personel', ciz: () => cizPersonel(), varsayilan: [{ k: 'fark', y: -1 }, { k: 'ad', y: 1 }],
    olcut: {
      ad: { ad: 'Adına göre', tip: 'metin', al: x => x.p.ad },
      brans: { ad: 'Branşa göre', tip: 'metin', al: x => x.p.brans },
      gorev: { ad: 'Görevine göre', tip: 'metin', al: x => x.p.gorev },
      fark: { ad: 'Kuruma göre farka göre', tip: 'sayi', al: x => x.son?.fark },
      gelisim: { ad: 'Gelişime göre', tip: 'sayi', al: x => x.gelisim },
      sinifOrt: { ad: 'Sınıflarının ortalamasına göre', tip: 'sayi', al: x => x.son?.ort },
    },
  },
  crm: {
    ad: 'Destek kayıtları', ciz: () => cizCrm(), varsayilan: [{ k: 'gecikme', y: 1 }, { k: 'durum', y: 1 }, { k: 'tarih', y: -1 }],
    olcut: {
      gecikme: { ad: 'Takip günü gelenler', tip: 'sayi', yonAd: ['Önce takip günü gelenler', 'Sonra takip günü gelenler'], al: c => (crmGecikti(c) ? 0 : 1) },
      durum: { ad: 'Duruma göre', tip: 'sayi', yonAd: ['Önce açık kayıtlar', 'Önce çözülenler'], al: c => (c.durum === 'Çözüldü' ? 1 : 0) },
      tarih: { ad: 'Tarihe göre', tip: 'tarih', al: c => c.tarih },
      takip: { ad: 'Takip tarihine göre', tip: 'tarih', al: c => c.takip },
      ad: { ad: 'Kişi adına göre', tip: 'metin', al: c => c.ad },
      konu: { ad: 'Konuya göre', tip: 'metin', al: c => c.konu },
      oncelik: { ad: 'Önceliğe göre', tip: 'sayi', yonAd: ['Önce yüksek öncelik', 'Önce normal öncelik'], al: c => (c.oncelik === 'Yüksek' ? 0 : 1) },
      sorumlu: { ad: 'Sorumluya göre', tip: 'metin', al: c => personelBul(c.sorumlu)?.ad || '' },
    },
  },
  aday: {
    ad: 'Adaylar', ciz: () => cizCrm(), varsayilan: [{ k: 'gecikme', y: 1 }, { k: 'tarih', y: -1 }],
    olcut: {
      gecikme: { ad: 'Takip günü gelenler', tip: 'sayi', yonAd: ['Önce takip günü gelenler', 'Sonra takip günü gelenler'], al: a => (adayGecikti(a) ? 0 : 1) },
      tarih: { ad: 'Kayıt tarihine göre', tip: 'tarih', al: a => a.tarih },
      ad: { ad: 'Adına göre', tip: 'metin', al: a => a.ad },
      seviye: { ad: 'Sınıfa göre', tip: 'sinif', al: a => String(a.seviye || '') },
      kaynak: { ad: 'Kaynağa göre', tip: 'metin', al: a => a.kaynak },
      takip: { ad: 'Takip tarihine göre', tip: 'tarih', al: a => a.takip },
    },
  },
  ickayit: {
    ad: 'İç kayıtlar', ciz: () => cizCrm(), varsayilan: [{ k: 'gecikme', y: 1 }, { k: 'sinif', y: 1 }, { k: 'ad', y: 1 }],
    olcut: {
      gecikme: { ad: 'Takip günü gelenler', tip: 'sayi', yonAd: ['Önce takip günü gelenler', 'Sonra takip günü gelenler'], al: x => (IcKayitlar.constructor.gecikti(x.k) ? 0 : 1) },
      sinif: { ad: 'Sınıfa göre', tip: 'sinif', al: x => x.c },
      ad: { ad: 'Öğrenci adına göre', tip: 'metin', al: x => adSoyad(x.o) },
      durum: { ad: 'Kayıt durumuna göre', tip: 'sayi', yonAd: ['Önce görüşülmeyenler', 'Önce sonuçlananlar'], al: x => IcKayitlar.constructor.DURUM.indexOf(x.durum) },
      takip: { ad: 'Takip tarihine göre', tip: 'tarih', al: x => x.k?.takip },
    },
  },
  mssSinif: {
    ad: 'Sınıf karşılaştırma', ciz: () => cizMss(), varsayilan: [{ k: 'sinif', y: 1 }],
    olcut: {
      sinif: { ad: 'Sınıfa göre', tip: 'sinif', al: x => x.c },
      basari: { ad: 'Başarıya göre', tip: 'sayi', al: x => x.son?.ort },
      fark: { ad: 'Kuruma göre farka göre', tip: 'sayi', al: x => x.son?.fark },
      degisim: { ad: 'Değişime göre', tip: 'sayi', al: x => x.degisim },
      katilim: { ad: 'Katılıma göre', tip: 'sayi', al: x => x.katilim },
      risk: { ad: 'Uyarı sayısına göre', tip: 'sayi', al: x => x.risk },
    },
  },
  mssRisk: {
    ad: 'Erken uyarı', ciz: () => cizMss(), varsayilan: [{ k: 'basari', y: 1 }],
    olcut: {
      basari: { ad: 'Son başarıya göre', tip: 'sayi', al: x => x.son?.oran },
      sinif: { ad: 'Sınıfa göre', tip: 'sinif', al: x => x.c || null },
      ad: { ad: 'Öğrenci adına göre', tip: 'metin', al: x => adSoyad(x.o) },
    },
  },
  mssEylem: {
    ad: 'Eylem planı', ciz: () => cizMss(), varsayilan: [{ k: 'gecikme', y: 1 }, { k: 'oncelik', y: 1 }, { k: 'termin', y: 1 }],
    olcut: {
      gecikme: { ad: 'Süresi geçenler', tip: 'sayi', yonAd: ['Önce süresi geçenler', 'Sonra süresi geçenler'], al: e => (mssEylemGecikti(e) ? 0 : 1) },
      oncelik: { ad: 'Önceliğe göre', tip: 'sayi', yonAd: ['Önce yüksek öncelik', 'Önce düşük öncelik'], al: e => ({ 'Yüksek': 0, 'Orta': 1, 'Düşük': 2 }[e.oncelik] ?? 1) },
      termin: { ad: 'Son tarihe göre', tip: 'tarih', al: e => e.termin },
      durum: { ad: 'Duruma göre', tip: 'metin', al: e => e.durum },
      baslik: { ad: 'Eylem adına göre', tip: 'metin', al: e => e.baslik },
      sorumlu: { ad: 'Sorumluya göre', tip: 'metin', al: e => personelBul(e.sorumlu)?.ad || '' },
      kategori: { ad: 'Alana göre', tip: 'metin', al: e => e.kategori },
    },
  },
};
/** Listenin geçerli sıralama ölçütleri (en çok 3). */
function siraSecimi(liste) {
  const t = SIRALA[liste];
  const kayit = S.ayarlar?.sirala?.[liste];
  const l = (Array.isArray(kayit) ? kayit : t.varsayilan).filter(x => t.olcut[x.k]);
  return (l.length ? l : t.varsayilan).slice(0, 3);
}
/** Diziyi listenin sıralama seçimine göre sıralar (yerinde) ve döndürür. Boş değerler her zaman sonda kalır. */
function siraUygula(liste, dizi) {
  const t = SIRALA[liste], sec = siraSecimi(liste);
  const adim = sec.map(x => ({ o: t.olcut[x.k], y: x.y < 0 ? -1 : 1 }));
  const anah = new Map(dizi.map(e => [e, adim.map(a => a.o.al(e))]));
  return dizi.sort((a, b) => {
    const va = anah.get(a), vb = anah.get(b);
    for (let i = 0; i < adim.length; i++) {
      const x = va[i], z = vb[i], bx = bosMu(x), bz = bosMu(z);
      if (bx || bz) { if (bx && bz) continue; return bx ? 1 : -1; }
      const c = SIRA_CMP[adim[i].o.tip](x, z);
      if (c) return c * adim[i].y;
    }
    return 0;
  });
}
const siraIlkOlcut = liste => siraSecimi(liste)[0]?.k;
/** Sıralama çubuğu: üstte "Ölçüt sayısı 1 | 2 | 3"; altında yalnız seçilen sayıda ölçüt (her biri: ölçüt + yön). */
function siralaHtml(liste) {
  const t = SIRALA[liste], sec = siraSecimi(liste);
  const enCok = Math.min(3, Object.keys(t.olcut).length);
  const yonAd = (o, y) => (o.yonAd || SIRA_YON_AD[o.tip])[y < 0 ? 1 : 0];
  const sayi = `<span class="sirala-sayi" role="group" aria-label="Ölçüt sayısı"><span class="sirala-sayi-et">Ölçüt sayısı</span>${[1, 2, 3].filter(n => n <= enCok).map(n =>
    `<button type="button" data-sirala-sayi="${n}" class="${sec.length === n ? 'aktif' : ''}" aria-pressed="${sec.length === n}">${n}</button>`).join('')}</span>`;
  const adimlar = sec.map((x, i) => {
    // bütün ölçütler her kutuda; başka adımda seçili olan seçilirse iki adım yer değiştirir
    const secenek = Object.entries(t.olcut);
    return `<span class="sirala-adim">${i ? '<span class="sirala-sonra">sonra</span>' : ''}<span class="sirala-no" aria-hidden="true">${i + 1}</span>`
      + `<select data-sirala-k="${i}" aria-label="${i + 1}. sıralama ölçütü">${secenek.map(([k, o]) => opt(k, o.ad, x.k === k)).join('')}</select>`
      + `<button type="button" class="sirala-yon" data-sirala-yon="${i}" title="Sıralama yönünü değiştir">${x.y < 0 ? '↓' : '↑'} ${esc(yonAd(t.olcut[x.k], x.y))}</button></span>`;
  }).join('');
  const varsayilanMi = JSON.stringify(sec) === JSON.stringify(t.varsayilan);
  return `<div class="sirala-cubuk" data-sirala="${liste}" role="group" aria-label="${esc(t.ad)} sıralaması">
    <div class="sirala-ust"><span class="sirala-et" aria-hidden="true">⇅</span><b class="sirala-baslik">Sırala</b>${sayi}${varsayilanMi ? '' : `<button type="button" class="sirala-sifirla" data-sirala-sifirla title="${esc(t.ad)} için ilk sıralamaya dön">Varsayılana dön</button>`}</div>
    <div class="sirala-adimlar">${adimlar}</div></div>`;
}
/** Sıralama çubuğunu hedef öğenin hemen üstüne koyar (yoksa oluşturur, varsa yeniler). */
function siralaYerlestir(liste, hedef) {
  const el = typeof hedef === 'string' ? $(hedef) : hedef;
  if (!el) return;
  let yer = el.previousElementSibling;
  if (!yer || !yer.matches?.(`.sirala-yer[data-sirala-yer="${liste}"]`)) {
    yer = document.createElement('div'); yer.className = 'sirala-yer'; yer.dataset.siralaYer = liste;
    el.parentNode.insertBefore(yer, el);
  }
  yer.classList.toggle('sirala-dar', (el.parentNode.clientWidth || 999) < 560);   // sınav listesi gibi dar alanlarda alt alta
  if (!yer.contains(document.activeElement)) yer.innerHTML = siralaHtml(liste);
  else { const odak = document.activeElement.dataset; yer.innerHTML = siralaHtml(liste); const s = odak.siralaK != null ? yer.querySelector(`[data-sirala-k="${odak.siralaK}"]`) : odak.siralaYon != null ? yer.querySelector(`[data-sirala-yon="${odak.siralaYon}"]`) : odak.siralaSayi != null ? yer.querySelector(`[data-sirala-sayi="${odak.siralaSayi}"]`) : null; s?.focus(); }
}
function siraKaydet(liste, sec) {
  S.ayarlar.sirala = { ...(S.ayarlar.sirala || {}), [liste]: sec };
  if (JSON.stringify(sec) === JSON.stringify(SIRALA[liste].varsayilan)) delete S.ayarlar.sirala[liste];
  kaydet();
  SIRALA[liste].ciz();
}
function siralaOlaylari() {
  document.addEventListener('change', e => {
    const s = e.target.closest('[data-sirala-k]'); if (!s) return;
    const liste = s.closest('[data-sirala]')?.dataset.sirala; if (!SIRALA[liste]) return;
    const i = +s.dataset.siralaK, sec = siraSecimi(liste).map(x => ({ ...x })), o = SIRALA[liste].olcut[s.value];
    if (!o || !sec[i]) return;
    const j = sec.findIndex(x => x.k === s.value);
    if (j >= 0 && j !== i) sec[j] = { ...sec[i] };
    sec[i] = { k: s.value, y: o.tip === 'tarih' ? -1 : 1 };
    siraKaydet(liste, sec);
  });
  document.addEventListener('click', e => {
    const n = e.target.closest('[data-sirala-sayi]');
    if (n) {
      const liste = n.closest('[data-sirala]')?.dataset.sirala; if (!SIRALA[liste]) return;
      const hedef = +n.dataset.siralaSayi, tn = SIRALA[liste], sec = siraSecimi(liste).slice(0, hedef).map(x => ({ ...x }));
      // eksik ölçütleri önce varsayılandan, sonra listedeki sıradan tamamla
      const aday = [...tn.varsayilan.map(x => x.k), ...Object.keys(tn.olcut)];
      for (const k of aday) { if (sec.length >= hedef) break; if (!sec.some(x => x.k === k)) sec.push({ k, y: tn.olcut[k].tip === 'tarih' ? -1 : 1 }); }
      siraKaydet(liste, sec);
      return;
    }
    const y = e.target.closest('[data-sirala-yon]'), z = e.target.closest('[data-sirala-sifirla]');
    if (!y && !z) return;
    const liste = (y || z).closest('[data-sirala]')?.dataset.sirala; if (!SIRALA[liste]) return;
    if (z) { siraKaydet(liste, SIRALA[liste].varsayilan.map(x => ({ ...x }))); return; }
    const sec = siraSecimi(liste).map(x => ({ ...x })), i = +y.dataset.siralaYon;
    if (sec[i]) sec[i].y = sec[i].y < 0 ? 1 : -1;
    siraKaydet(liste, sec);
  });
}

function cizOgrenci() {
  const kurumlar = KURUMLAR;
  $('#fKurum').innerHTML = opt('', 'Tüm kurumlar') + kurumlar.map(k => opt(k.key, k.ad, filtre.kurum === k.key)).join('');
  const seviyeler = filtre.kurum && KURUM[filtre.kurum] ? KURUM[filtre.kurum].seviyeler : S.seviyeler;
  if (!seviyeler.includes(filtre.seviye)) filtre.seviye = '';
  $('#fSeviye').innerHTML = opt('', 'Tüm seviyeler') + seviyeler.map(s => opt(s, seviyeAdi(s), filtre.seviye === s)).join('');
  const siniflar = S.siniflar.filter(s => (!filtre.kurum || s.kurum === filtre.kurum) && (!filtre.seviye || s.seviye === filtre.seviye)).sort(sinifSirala);
  if (filtre.sinif && (filtre.sinif.startsWith('g:') ? !grupBul(filtre.sinif.slice(2)) : !siniflar.some(s => s.id === filtre.sinif))) filtre.sinif = '';
  $('#fSinif').innerHTML = opt('', 'Tüm sınıflar') + sinifSecOptlar(siniflar, filtre.sinif, { adFn: s => sinifAdi(s, !!filtre.kurum) });
  $('#fAra').value = filtre.ara;

  // Sınıf listesi gruplu
  let h = '';
  for (const k of kurumlar) {
    const sn = siniflar.filter(s => s.kurum === k.key);
    if (!sn.length) continue;
    h += `<div class="group-title">${esc(k.ad)}</div>`;
    h += sn.map(s => `<div class="list-item ${filtre.sinif === s.id ? 'sel' : ''}" data-sinif="${s.id}">
      <span>${esc(sinifAdi(s, true))}</span>
      <span><span class="chip">${S.ogrenciler.filter(o => o.sinifId === s.id).length}</span>
      <button class="btn small" data-sinif-duz="${s.id}" title="Düzenle">Düzenle</button></span></div>`).join('');
  }
  $('#sinifListe').innerHTML = h || '<p class="muted">Henüz sınıf yok. Öğrenci listesi içe aktarın veya “Sınıf” düğmesiyle oluşturun.</p>';
  cizGrupListe();

  const ara = norm(filtre.ara), selSet = sinifSecimCoz(filtre.sinif);
  const ogr = S.ogrenciler.filter(o => {
    const s = sinifBul(o.sinifId);
    if (selSet && !selSet.has(o.sinifId)) return false;
    if (filtre.kurum && s?.kurum !== filtre.kurum) return false;
    if (filtre.seviye && s?.seviye !== filtre.seviye) return false;
    if (ara && !norm(adSoyad(o) + o.no).includes(ara)) return false;
    return true;
  });
  siraUygula('ogrenci', ogr);
  siralaYerlestir('ogrenci', $('#ogrTablo').closest('.tablewrap'));
  $('#ogrSayi').textContent = `(${ogr.length})`;
  $('#ogrKaynaklar').innerHTML = kaynakListesiHtml('ogrenci');
  const gosterilen = ogr.slice(0, 500);
  $('#ogrTablo').innerHTML = `<tr><th>No</th><th>Ad Soyad</th><th>Sınıf</th><th></th></tr>` +
    gosterilen.map(o => `<tr><td>${esc(o.no)}</td><td>${esc(adSoyad(o))}</td><td>${esc(sinifAdi(sinifBul(o.sinifId)))}</td>
      <td style="white-space:nowrap"><button class="btn small" data-ogr-analiz="${o.id}">Analiz</button>
      <button class="btn small" data-ogr-duz="${o.id}">Düzenle</button></td></tr>`).join('') +
    (ogr.length > 500 ? `<tr><td colspan="4" class="muted">İlk 500 öğrenci gösteriliyor; filtre kullanın.</td></tr>` : '') +
    (!ogr.length ? `<tr><td colspan="4" class="muted">Öğrenci bulunamadı.</td></tr>` : '');
}

function sinifDialog(sinif) {
  const s = sinif || { kurum: KURUM[filtre.kurum] ? filtre.kurum : varsayilanKurum(), seviye: '', sube: '' };
  const seviyeSecenek = k => kurumAl(k).seviyeler.map(v => opt(v, seviyeAdi(v), v === s.seviye)).join('');
  dialogAc(sinif ? 'Sınıfı düzenle' : 'Yeni sınıf', `<div class="form-grid">
      <label>Kurum türü<select id="dKurum">${KURUMLAR.map(k => opt(k.key, k.ad, k.key === kurumAl(s.kurum).key)).join('')}</select></label>
      <label>Sınıf seviyesi<select id="dSeviye">${seviyeSecenek(s.kurum)}</select></label>
      <label>Şube / grup adı<input id="dSube" value="${esc(s.sube)}" placeholder="ör. A, Sayısal-1"></label>
    </div>`, [
    ...(sinif ? [{
      ad: 'Sınıfı sil', danger: true, tikla: () => {
        const ids = S.ogrenciler.filter(o => o.sinifId === sinif.id).map(o => o.id);
        if (!ids.length) { grupSinifSil(sinif.id); S.siniflar = S.siniflar.filter(x => x.id !== sinif.id); kaydet(); ciz(); return; }
        setTimeout(() => onayla(`${sinifAdi(sinif)} sınıfı ve içindeki ${ids.length} öğrenci (sınav sonuçları ve ödev planlarıyla birlikte) silinsin mi?`, () => {
          ogrencileriSil(ids);
          grupSinifSil(sinif.id);
          S.siniflar = S.siniflar.filter(x => x.id !== sinif.id);
          kaydet(); ciz(); toast('Sınıf silindi.');
        }), 0);
      },
    }] : []),
    { ad: 'Vazgeç' },
    {
      ad: 'Kaydet', primary: true, tikla: () => {
        const kurum = $('#dKurum').value, seviye = $('#dSeviye').value, sube = trUpper($('#dSube').value.trim());
        const ayni = S.siniflar.find(x => x.kurum === kurum && x.seviye === seviye && trUpper(x.sube) === sube && x.id !== sinif?.id);
        if (ayni) { toast('Bu sınıf zaten var.'); return false; }
        if (sinif) Object.assign(sinif, { kurum, seviye, sube });
        else S.siniflar.push({ id: uid(), kurum, seviye, sube, elle: true });
        kaydet(); ciz();
      },
    },
  ]);
  $('#dKurum').onchange = e => { s.seviye = ''; $('#dSeviye').innerHTML = seviyeSecenek(e.target.value); };
}
/** Öğrenci sekmesinde sınıf listesinin altındaki grup listesi. */
function cizGrupListe() {
  const el = $('#grupBolum');
  if (!el) return;
  const gl = (S.gruplar || []).slice().sort((a, b) => cmpTr(a.ad, b.ad));
  if (!gl.length) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="group-title" style="margin-top:14px">Gruplar</div>` + gl.map(g => {
    const sn = grupSiniflari(g), sel = filtre.sinif === 'g:' + g.id;
    const ogrSay = S.ogrenciler.filter(o => sn.some(c => c.id === o.sinifId)).length;
    return `<div class="list-item ${sel ? 'sel' : ''}" data-grup="${g.id}">
      <span>${esc(g.ad)} <span class="muted small">(${sn.length} sınıf · ${ogrSay} öğrenci)</span></span>
      <span><button class="btn small" data-grup-duz="${g.id}" title="Grubu düzenle">Düzenle</button></span></div>`;
  }).join('');
}
/** Grup oluştur / düzenle: ad + sınıf seçimi (teker teker işaretlenir). */
function grupDialog(grup, onIds) {
  const siniflar = S.siniflar.filter(c => !c.ornek).sort(sinifSirala);
  if (!siniflar.length) { toast('Önce sınıf oluşturun.'); return; }
  const g = grup || { ad: varsayilanGrupAdi(), sinifIds: (onIds || []).filter(id => siniflar.some(c => c.id === id)) };
  const sec = new Set(g.sinifIds);
  let liste = '';
  for (const k of KURUMLAR) {
    const sn = siniflar.filter(s => s.kurum === k.key);
    if (!sn.length) continue;
    liste += `<div class="group-title">${esc(k.ad)}</div>` + sn.map(s =>
      `<label class="grup-sec-satir"><input type="checkbox" class="grupSinif" value="${s.id}" ${sec.has(s.id) ? 'checked' : ''}> <span>${esc(sinifAdi(s, true))}</span> <span class="muted small">${S.ogrenciler.filter(o => o.sinifId === s.id).length} öğr.</span></label>`).join('');
  }
  dialogAc(grup ? 'Grubu düzenle' : 'Yeni grup', `<div class="form-grid">
      <label>Grup adı<input id="gAd" value="${esc(g.ad)}" placeholder="ör. 9. Sınıflar, Sayısal grup"></label>
    </div>
    <p class="muted small" style="margin:10px 0 2px">Gruba girecek sınıfları işaretleyin:</p>
    ${hepsiDugmeleri('.grupSinif')}
    <div class="grup-sec-liste">${liste}</div>`, [
    ...(grup ? [{ ad: 'Grubu sil', danger: true, tikla: () => { S.gruplar = S.gruplar.filter(x => x.id !== grup.id); kaydet(); ciz(); toast('Grup silindi.'); } }] : []),
    { ad: 'Vazgeç' },
    {
      ad: 'Kaydet', primary: true, tikla: () => {
        const ad = $('#gAd').value.trim();
        if (!ad) { toast('Grup adı boş olamaz.'); return false; }
        const ids = [...document.querySelectorAll('.grupSinif:checked')].map(x => x.value);
        if (!ids.length) { toast('En az bir sınıf seçin.'); return false; }
        if ((S.gruplar || []).some(x => norm(x.ad) === norm(ad) && x.id !== grup?.id)) { toast('Bu adda bir grup zaten var.'); return false; }
        if (grup) Object.assign(grup, { ad, sinifIds: ids });
        else (S.gruplar = S.gruplar || []).push({ id: uid(), ad, sinifIds: ids });
        kaydet(); ciz(); toast(grup ? 'Grup güncellendi.' : 'Grup oluşturuldu.');
      },
    },
  ]);
}
function ogrenciDialog(ogr) {
  if (!S.siniflar.length) { toast('Önce bir sınıf oluşturun.'); return; }
  const o = ogr || { no: '', ad: '', soyad: '', sinifId: filtre.sinif || S.siniflar.slice().sort(sinifSirala)[0].id };
  dialogAc(ogr ? 'Öğrenciyi düzenle' : 'Yeni öğrenci', `<div class="form-grid">
      <label>Öğrenci no<input id="dNo" value="${esc(o.no)}"></label>
      <label>Ad<input id="dAd" value="${esc(o.ad)}"></label>
      <label>Soyad<input id="dSoyad" value="${esc(o.soyad)}"></label>
      <label>Sınıf<select id="dSinif">${S.siniflar.slice().sort(sinifSirala).map(s => opt(s.id, sinifAdi(s), s.id === o.sinifId)).join('')}</select></label>
    </div>`, [
    ...(ogr ? [{
      ad: 'Öğrenciyi sil', danger: true, tikla: () => {
        S.ogrenciler = S.ogrenciler.filter(x => x.id !== ogr.id);
        Object.values(S.sonuclar).forEach(x => delete x[ogr.id]);
        S.planlar = S.planlar.filter(p => p.ogrenciId !== ogr.id);
        S.icKayitlar = (S.icKayitlar || []).filter(k => k.ogrId !== ogr.id);
        kaydet(); ciz();
      },
    }] : []),
    { ad: 'Vazgeç' },
    {
      ad: 'Kaydet', primary: true, tikla: () => {
        const v = { no: $('#dNo').value.trim(), ad: $('#dAd').value.trim(), soyad: $('#dSoyad').value.trim(), sinifId: $('#dSinif').value };
        if (!v.ad) { toast('Ad boş olamaz.'); return false; }
        if (ogr) Object.assign(ogr, v); else S.ogrenciler.push({ id: uid(), ...v });
        kaydet(); ciz();
      },
    },
  ]);
}
