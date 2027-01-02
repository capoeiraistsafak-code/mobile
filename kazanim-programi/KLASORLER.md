# Kod düzeni

| Klasör | İçinde ne var |
|---|---|
| `kaynak/` | Programın kendisi, konularına göre (01 çekirdek … 20 cihaz, 21 iç ve dış kayıtlar, 99 başlat) |
| `sistem/` | Nesne çekirdeği ve analiz sistemleri (soyut sınıflar, grafikler, sorular, anketler) |
| `moduller/` | Çıkarılabilir modüller. Dosyayı silmek yeterlidir (`haftalik.js`; `milenyum.js` + `milenyum.css` + `milenyum-yazi.css`; `giris-efekti.js` = şifreden sonra oynayan Giriş Efekti; `efekt-galerisi.js` = Ayarlar'daki "Efektlere bak" penceresi, `milenyum.js` ile birlikte silinir) |
| `kaynak/22-yks-puan.js` | Tahmini sınav puanı (TYT, AYT, LGS): ÖSYM ve MEB ortalama, standart sapma, ağırlık ve puan dağılımı tablosu. Yeni yılda yalnız baştaki `YKS` tablosu güncellenir |
| `kaynak/25-kazanim-konu.js` | Kazanım cümlesinden konu adı tablosu (TYT, AYT, LGS). |
| `kaynak/24-konu-basari.js` | Konu başarısı: Öğrenci Analizi'nde öğrenciye, Sınıf Analizi'nde sınıfa, Kazanımlar'da konuya ya da kazanıma göre; üç sayfanın ortak menüsü. |
| `kaynak/23-karne-duzen.js` | Karneyi test test düzene koyar: TYT ve AYT'yi ayırır, B kitapçığını A sırasına çevirir, konuları sorulara bağlar, eski birleşik kayıtları ikiye böler |
| `moduller/nebula.js`, `nebula.css` | Nebula arayüzü (çıkarılabilir). Büyük dosyaları `vendor/three.min.js` ve `vendor/nebula-veri.js` yalnız Nebula seçilince yüklenir |
| `ortak/` | Başka programlara verilen efekt dosyası ve tarifi (`milenyum-efekt.js`, `OKU.md`); bu program kullanmaz |

Dosyaların sırası **tek yerde**, `index.html`'deki `<script src>` satırlarındadır; `build.py` aynı sırayı kullanır.
Yeni dosya eklemek için o listeye bir satır yazılır (`99-baslat.js`'ten önce).

## Hangi iş hangi donanımda çalışır?

| Donanım | İşler |
|---|---|
| Ekran kartı | Hareketler (yalnız `transform` ve `opacity`), kalem çizimi, kaydırma, nöron efektlerinin tuvali |
| İşlemci, arka çekirdek | PDF okuma, 40 KB'tan büyük Excel okuma (`ArkaIsci`), şifreleme (WebCrypto), bekleme ekranının nöron efekti |
| İşlemci, ana çekirdek | Tıklama, yazma, kısa hesaplar. Uzun hesaplar parçalara bölünür (`ParcaliIs`) |

## Arayüzler

Ayarlar > Görünüm > Arayüz: **Klasik** (`style.css`, varsayılan) ya da **Milenyum** (`moduller/milenyum.*`). Aynı anda yalnız biri çalışır.
Yeni arayüz: `ProgramArayuzu` sınıfından türetilir, `Arayuzler.kaydol(...)` ile eklenir (`sistem/10-arayuz.js`).
Milenyum stilleri `@media screen` içindedir; raporlar ve yazdırma iki arayüzde aynıdır.
Efektler tek döngüde (`NoronDongu`, en çok 30 kare/sn) çizilir; görünmeyen sahne çizilmez, "az hareket" isteyen cihazda duran resim olur.
Dağılım tutarlılığı küresi göstergedir: grafik `kt-dagilim` olayıyla noktalarını verir, `TutarlilikKuresi` aynı sayı ve renkte çizer.
Dağılım grafiğindeki yıldızlar (`DegisimYildizlari`): yeşil en çok yükselen, sarı en az değişen, kırmızı en çok düşen; hesap öğrenci tablosundaki Değişim ile aynıdır.
Küre hareketleri (`KureHareketi`): karışık (rastgele), dalga, kalp atışı, dünya. Grafikteki küre ayrıca kalp gibi atar: canlılığı dağılım tutarlılığının yüzdesidir, ortadaki ışık %100'de yeşil, %50'de sarı, %0'da kırmızıdır; hareket bütün noktalara birlikte uygulanır.
Milenyum yazı tipi: Chakra Petch (SIL Open Font License 1.1).

## Yeni iş eklerken

Ekranı 50 ms'den uzun tutuyor ve sayfaya dokunmuyorsa `ArkaIsci`'ye, dokunuyorsa `ParcaliIs`'e verilir (`sistem/00-is-bolumu.js`).

Sürekli çizilen efektler arka çekirdektedir: `ArkaCizer` (küreler, `moduller/milenyum.js`) ve `GirisCizici` (Giriş Efekti). Cihaz yetişemezse çözünürlük ve nokta sayısı kendiliğinden azalır.

## Çıktılar

| Dosya | Nerede kullanılır |
|---|---|
| `KritikKazanımTakip.html` | Tek dosya; bilgisayarda çift tıklayıp açılır, internetsiz çalışır. |
| `tablet.html` | İnternet adresinden açılan hafif sürüm (`python3 build.py --gizli` üretir; `vendor/` klasörüyle birlikte durur). |
| APK | Android tablet uygulaması: `android/apk.sh`. İmza anahtarı depoya konmaz. |
