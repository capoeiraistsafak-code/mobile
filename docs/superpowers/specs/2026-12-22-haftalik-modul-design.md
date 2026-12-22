# İşlenmiş konuları hafta hafta sıralama modülü — kısa tasarım

## Amaç
Öğrenci Gelişim Analizi'nde her sınavı, o sınavın tarihine kadar gerçekten işlenmiş konulara göre değerlendirmek.
Bugün işlenen konular tarihsizdir; 1. sınav da son sınav da bugünkü işlenmiş duruma göre değerlendiriliyor.

## Hedefler
- Ayarlarda "İşlenmiş konuları hafta hafta sıralama modülü": Açık/Kapalı (varsayılan kapalı).
- Okulların açılış tarihi: varsayılan 14.09.2026 (MEB 2026–2027 takvimi), değiştirilebilir.
- Tatiller: varsayılan 16–20 Kasım 2026, 25 Ocak – 5 Şubat 2027; değiştirilebilir, eklenip silinebilir.
- Ders ders "TYT ve AYT: Ayrı ayrı (paralel) | Birleşik (önce TYT, sonra AYT)", varsayılan Ayrı ayrı.
- Dağıtım: açılıştan bugüne kadarki ders haftaları (tamamen tatildeki haftalar sayılmaz). Her dersin işaretli
  konuları listedeki sırasıyla bu haftalara eşit yayılır. Ayrı ayrı: her liste (TYT, AYT, sınıf listeleri)
  kendi hızında paralel. Birleşik: TYT konuları sonra AYT konuları tek sırada.
- Sınav kuralı (A): sınav haftasından önceki haftalarda işlenen konular o sınavda işlenmiş sayılır.
- Ayarlarda önizleme: "Matematik · TYT: 1. hafta (14–18 Eylül) Sayılar …".
- Öğrenci Gelişim Analizi: modül açıkken İşlenmiş/İşlenmemiş düğmelerinin yanında "Haftalık" tuşu;
  açıkken grafik altında "İşlenmiş konular sınav tarihine göre (haftalık dağıtım)" notu.

## Hedef dışı
- Etüt, raporlar ve diğer ekranlar etkilenmez.
- Konulara elle tarih yazma yok (her şey hesaplanır, kaydedilmez).

## Kısıtlar
- Modül ayrı dosyada ayrı nesne: `kazanim-programi/moduller/haftalik.js` → `HaftalikModul`.
  Kendi verisi `S.ayarlar.haftalik` altında.
- app.js'e yalnız genel takma yerleri eklenir (modülü tanımaz): modül kaydı, ayarlar alanı,
  Gelişim araç çubuğu yeri, grafik not yeri, işlenmiş-konu sorusu. Modül yoksa davranış bugünküyle aynı.
- build.py `moduller/*.js` dosyalarını kendiliğinden ekler. Silmek = dosya + index.html'deki satır.
- Modül kapalıyken hiçbir şeyi görünmez, hiçbir hesabı değiştirmez.
- Tarihsiz sınav bugünkü işlenmiş duruma göre değerlendirilir.

## Yaklaşımlar
1. **Her seferinde hesaplama (seçilen):** haftalar ayarlardan ve işaretli konulardan hesaplanır, saklanmaz.
   İşaret değişince dağılım kendiliğinden güncellenir; modül silinince geride veri kalmaz.
2. Konulara işlenme tarihi kaydetme: elle bakım ister, otomatik dağıtım isteğine uymaz. Seçilmedi.

## Kurucuya kalanlar
- Eşit yayma formülü, hafta başlangıcı (Pazartesi), önbellek anahtarları, arayüz ayrıntıları.
