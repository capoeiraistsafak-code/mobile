# Kod düzeni

| Klasör | İçinde ne var |
|---|---|
| `kaynak/` | Programın kendisi, konularına göre (01 çekirdek … 20 cihaz, 99 başlat) |
| `sistem/` | Nesne çekirdeği ve analiz sistemleri (soyut sınıflar, grafikler, sorular, anketler) |
| `moduller/` | Çıkarılabilir modüller. Dosyayı silmek yeterlidir |

Dosyaların sırası **tek yerde**, `index.html`'deki `<script src>` satırlarındadır; `build.py` aynı sırayı kullanır.
Yeni dosya eklemek için o listeye bir satır yazılır (`99-baslat.js`'ten önce).
