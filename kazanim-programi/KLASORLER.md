# Kod düzeni

| Klasör | İçinde ne var |
|---|---|
| `kaynak/` | Programın kendisi, konularına göre (01 çekirdek … 20 cihaz, 99 başlat) |
| `sistem/` | Nesne çekirdeği ve analiz sistemleri (soyut sınıflar, grafikler, sorular, anketler) |
| `moduller/` | Çıkarılabilir modüller. Dosyayı silmek yeterlidir |

Dosyaların sırası **tek yerde**, `index.html`'deki `<script src>` satırlarındadır; `build.py` aynı sırayı kullanır.
Yeni dosya eklemek için o listeye bir satır yazılır (`99-baslat.js`'ten önce).

## Hangi iş hangi donanımda çalışır?

| Donanım | İşler |
|---|---|
| Ekran kartı | Hareketler (yalnız `transform` ve `opacity`), kalem çizimi, kaydırma |
| İşlemci, arka çekirdek | PDF okuma, 40 KB'tan büyük Excel okuma (`ArkaIsci`), şifreleme (WebCrypto) |
| İşlemci, ana çekirdek | Tıklama, yazma, kısa hesaplar. Uzun hesaplar parçalara bölünür (`ParcaliIs`) |

Yeni iş eklerken: ekranı 50 ms'den uzun tutuyor ve sayfaya dokunmuyorsa `ArkaIsci`'ye, dokunuyorsa `ParcaliIs`'e verilir (`sistem/00-is-bolumu.js`).
