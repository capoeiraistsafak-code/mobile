/* Kritik Kazanım Takip · Programı başlatır (her zaman son dosya)
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

(async function baslat() {
  if (!ARTIFACT && await imhaEdildiMi()) { S = bosDurum(); kargaGoster(); return; }   // yanlış cihazda kendini silmiş program: CROW karga ekranı
  if (!ARTIFACT) await cihazYukle();
  let ham = await yukle() || {};
  KDF = (await kvOku('kdf')) || null;
  // Şifre girilene kadar yalnız şifresiz kısımlar (ayarlar, cihaz kaydı, eski şifre özeti) bellekte durur
  const duz = Object.fromEntries(Object.entries(ham).filter(([, x]) => !sifreliMi(x)));
  S = { ...bosDurum(), ...(KDF || ham.tum ? Object.fromEntries(Object.entries(duz).filter(([ad]) => DUZ_TABLOLAR.has(ad))) : duz) };
  if (S.sifreSurum !== SIFRE_SURUM) { delete S.sifre; S.sifreSurum = SIFRE_SURUM; kaydet(); }   // yeni varsayılan şifre
  S.ayarlar = { ...VARSAYILAN_AYARLAR, ...(S.ayarlar || {}) };
  temaUygula();          // şifre ekranı da seçili renk modunda görünür
  kilitHazirla();
  await kilitAc(async () => {
    // Şifre doğru: şifreli tablolar açılır, bütün bilgiler yerine konur
    let v;
    if (ham.tum && VK) { try { v = JSON.parse(await sifreCoz(ham.tum)); } catch (e) { v = {}; } }
    else v = await veriAc(ham);
    const sifre = S.sifre, cihaz = S.cihaz, sifreSurum = S.sifreSurum, ayarlar = S.ayarlar;
    S = { ...bosDurum(), ...v };
    if (sifre && !KDF) S.sifre = sifre; else delete S.sifre;
    if (cihaz) S.cihaz = cihaz;
    S.sifreSurum = sifreSurum;
    S.ayarlar = { ...VARSAYILAN_AYARLAR, ...(v.ayarlar || ayarlar || {}) };
    ham = null; veriHazir = true;
    kaydet();   // ilk girişte eski (şifresiz) kayıtlar şifreli olarak yeniden yazılır
  });
  cihazGecis();   // kayıtlı ve doğru cihazda: eski biçimli özeti yeni cihaz koduna taşı
  if (!Array.isArray(S.gruplar)) S.gruplar = [];
  S.gruplar = S.gruplar.filter(g => g && g.id && typeof g.ad === 'string')
    .map(g => ({ id: g.id, ad: g.ad, sinifIds: Array.isArray(g.sinifIds) ? g.sinifIds.filter(id => typeof id === 'string') : [] }));
  kurumlariYukle();
  const ayrilan = sinavlariDuzene();   // TYT + AYT birlikte kaydedilmiş sınavlar
  if (ayrilan.length) { kaydet(); setTimeout(() => toast(`TYT ve AYT birlikte kayıtlı ${ayrilan.length} sınav düzenlendi.`, 6000), 1500); }
  if (!S.lgsDersDuzeltildi) { if (k12OrtaokulDuzelt()) { if (typeof eslesmeDegisti === 'function') eslesmeDegisti(); } S.lgsDersDuzeltildi = true; kaydet(); }   // LGS / ortaokul listelerinin dersleri (bir kez)
  if (!S.soruDersK12Uyumlandi) { k12SoruDersUyumla(); S.soruDersK12Uyumlandi = true; kaydet(); }   // soru dersi = K12 kazanımının dersi (bir kez)
  if (!S.dkEklendi) { denemeKulubuEkle(); S.dkEklendi = true; kaydet(); }   // Okul, Kurs'un yanına Deneme Kulübü (bir kez)
  // MEB 2026–2027 konu listesi bir kez kendiliğinden yüklenir (silinirse geri gelmez; Etüt sekmesinden yeniden yüklenebilir)
  if (!S.mebKonu2026) { mebKonuYukle(true); S.mebKonu2026 = true; S.mebKonuSurum = 2; kaydet(); }
  else if ((S.mebKonuSurum || 1) < 2) { mebKonuEksikleriEkle(); S.mebKonuSurum = 2; kaydet(); }   // ortaokul ve eksik konular
  if (ogrenciCiftleriniBirlestir().length) kaydet();   // aynı öğrenci iki sınıfta görünmesin
  S.sinavlar.forEach(sinavTuru);
  // Eski elle eşleştirmeler (kazanım başına) ada göre eşleştirmeye taşınır: aynı adlı bütün kazanımlara uygulanır
  if (Object.keys(S.kazanimKonu || {}).length) {
    S.kazanimKonuAd = S.kazanimKonuAd || {};
    Object.entries(S.kazanimKonu).forEach(([id, v]) => { const k = kazanimBul(id); if (k && !(kzAdAnahtari(k) in S.kazanimKonuAd)) S.kazanimKonuAd[kzAdAnahtari(k)] = v; });
    S.kazanimKonu = {}; kaydet();
  }                        // adında TYT / AYT geçen sınavların türü kaydedilir
  temaUygula();
  olaylar();
  etutOlaylari();
  sifreOlaylari();
  temaOlaylari();
  siralaOlaylari();
  gorevKutusuOlaylari();
  haftaOlaylari();
  anYukle();
  analizOlaylari();
  Sistemler.olaylar();
  // Grafik modülü: Gelişim Analizi ve Personel grafiklerini canlı kaydet, arka plan yenilemesini başlat
  GRAFIK.kaydol('analiz', $('#modul-analiz'), () => { if (aktifModul === 'analiz') cizAnalizModul(false); }, 'analiz');
  GRAFIK.kaydol('personel', $('#modul-personel'), () => { if (aktifModul === 'personel') cizPersonel(); }, 'personel');
  GRAFIK.baslat();
  document.body.dataset.modul = aktifModul;
  ciz();
  pratikOlaylari();
  yerGeriYukle();         // en son çalışılan ekrana dön
  girisSonrasi();        // sayaç doğru şifre girildiği an başlar; girişe özel hoş geldin animasyonu
  $('#btnCikis').addEventListener('click', cikisYap);
  tamEkranOlaylari();
  KalemModul.baslat();
  cihazOlaylari();
  fabrikaSonrasi();
  if (document.getElementById('xlsxGom')) setTimeout(async () => {   // tek dosya sürüm: Excel kütüphanesi ekran açıldıktan sonra kurulur
    const s = document.createElement('script'); s.textContent = await gomOku('xlsxGom'); document.head.append(s); s.remove();
  }, 60);
  setTimeout(cihazSor, 600);   // ilk açılışta (ya da kayıt sıfırlandıktan sonra) cihaz kaydı sorusu
})();
