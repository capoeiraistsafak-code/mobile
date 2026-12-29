/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// SİSTEM LİSTESİ — programın bütün motorları tek listede (en son yüklenir). Yeni motor eklenince buraya bir satır yazılır.
// Sıra önemlidir: sahne açılırken kancalar bu sırayla çalışır (hız motoru en sonda: sahne tamamlanmış olmalı).
(function () {
  const { HIZ } = window, B = (ad, nesne, dosya, gorev, gerekli, kanca) => SISTEM.bagla(ad, nesne, Object.assign({ dosya, gorev, gerekli }, kanca));
  B('laboratuvar', FZ.LAB, 'lab.js', 'laboratuvar kartları ve yıldızları', ['kapat', 'yildiz'], { sahneOnce: () => FZ.LAB.kapat() });   // çıkışta ölçü aleti ve düzenek ölçeği sıfırlanır
  B('akis', window.AKIS, 'akis.js', 'sahne akışı, tekrar, kamera takibi, soru kadrajı', ['iptal', 'kamera', 'kamDurum']);
  B('grafik', window.GRAFIK, 'grafik.js', 'ışık, malzeme, yansıma, ton', ['kur', 'cevreSec']);
  B('gercek', window.GERCEK, 'gercek.js', 'hikâye mekânlarının doğal görünüşü: pus, pürüz, ot, bulut', ['hava', 'zemin', 'serp']);
  B('kamera', window.GRAFIK && GRAFIK.KAMERA, 'grafik.js', 'kamera seçici, 1. ve 3. şahıs', ['liste', 'sec', 'birinci', 'ucuncu', 'uygula']);
  B('gosterge', window.GRAFIK && GRAFIK.GOSTERGE, 'grafik.js', 'ölçü aleti göstergelerini taşıma ve sabitleme', ['kur']);
  B('kameraModulu', FZ.KAMERAMODUL, 'kamera_modul.js', 'taşıta takılan kamera', ['ekle', 'bul']);
  B('vektor', window.VEKTOR, 'vektor_oku.js', 'bütün vektör okları', ['olustur']);
  B('rota', FZ.LEDROTA, 'led_rota.js', 'rota ve hareket izleri', ['araAyar']);
  B('yazim', window.YAZIM, 'yazim.js', 'kesir ve birim yazımı', ['duzelt']);
  B('formul', window.FORMUL, 'formuller.js', 'formül kütüphanesi', ['bilgi']);
  B('soruSahnesi', window.SORUSAHNE, 'soru_sahnesi.js', 'sorunun kendi gerçekçi sahnesi', ['ekle', 'ac', 'kapat']);
  B('sekil', window.SEKIL, 'sekil.js', 'soru şekilleri', []);
  B('soruAyar', window.SORUAYAR, 'soru_ayar.js', 'cevap sızıntısı kuralı', ['yaz']);
  B('yorum', FZ.YORUM, 'yorum_motor.js', 'sistemi yorumla sahneleri', []);
  B('takma', FZ.TAKMA, 'takma.js', 'laboratuvarda takma, bağlama, çözme', ['kur']);
  B('serbest', FZ.SERBEST, 'serbest.js', 'serbest laboratuvar masası', ['kapat', 'ac']);
  B('hikaye', FZ.HIKAYE, 'hikaye.js', 'bulmacalı serüven oyunları', ['ekle', 'kapat', 'yildiz']);
  B('teneke', FZ.TENEKE, 'teneke_anlatim.js', 'laboratuvarda deneyin yapılışını gösterir', ['ekle', 'basla', 'kapat']);
  B('guvenlik', window.GUVENLIK, 'guvenlik.js', 'şifre ve cihaz kaydı', ['giris']);
  B('ekranKilidi', window.EKRANKILIT, 'ekran_kilidi.js', 'ekran döndürme kilidi', ['bagla']);
  B('donanim', window.DONANIM, 'donanim.js', 'hangi iş hangi donanımda', ['yuzey', 'boya', 'degisti']);
  B('hiz', HIZ, 'hiz.js', 'derleme, gölge, kademe, birleştirme', ['ciz', 'derle', 'birlestir', 'seyrek', 'oku', 'bosta']);
  // her kart aynı temelden türemiş ve eksiksiz mi?
  for (const k in FZ.HAZIR) for (const t of ['dersler', 'hikaye', 'lab', 'yorum', 'gorevler']) (FZ.HAZIR[k][t] || []).forEach(M => { const E = SISTEM.kartDenetle(M); if (E.length) console.warn(`SİSTEM kart ${k} ${t} "${M.name}": ${E.join('; ')}`); });
})();
