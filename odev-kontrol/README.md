# Ödev Kontrol Programı

Öğrenciler test kitabının üstünde soruları çözer, cevabı şıkkı daire içine alarak işaretler ve sayfanın fotoğrafını öğretmene gönderir (ör. WhatsApp ile). Öğretmen fotoğrafları programa yükler. Program şunları yapar:

- Basılı yazıyı ve öğrencinin el yazısını birbirinden ayırır.
- Her soruda işaretlenen şıkkı bulur ve cevap anahtarıyla karşılaştırır.
- Soru alanına işlem ya da not yazılıp yazılmadığına bakar.
- Hangi öğrencinin ödevi yaptığını, yapmadığını, eksik ya da boş sayfa gönderdiğini gösterir.
- Eksik kazanımları kodlarıyla birlikte çıkarır.

**Her şey bu bilgisayarda, internetsiz çalışır.** Fotoğraflar hiçbir yere gönderilmez; ücretli yapay zekâ servisi kullanılmaz. Bir sayfa 1-2 saniyede okunur.

## Açmak

- **Windows:** `Ödev Kontrol.lnk` kısayoluna çift tıklayın.
- **Ya da:** `odev-kontrol/index.html` dosyasına çift tıklayın. Chrome veya Edge önerilir.

Kurulum ve internet gerekmez; kütüphaneler `vendor/` klasöründe durur. Sağ üstte **● Hazır** yazınca program kullanılabilir.

Veriler o bilgisayardaki tarayıcının içinde saklanır. **Ayarlar** sekmesinden düzenli yedek alın.

## İndirmek

- **Bilgisayar için:** Deponun ana klasöründeki `OdevKontrol.zip` dosyasını indirip açın. İçinde `Ödev Kontrol.lnk` kısayolu ve `odev-kontrol` klasörü var.
- **Tablet için:** `odev-kontrol/OdevKontrol.html` dosyasını indirin. Programın tamamı bu tek dosyanın içindedir (yaklaşık 20 MB; bilgisayar ZIP'inin içinde yoktur, ayrı dosyadır); ek klasör ve internet gerekmez.

## Tablette kullanmak 📱

1. `OdevKontrol.html` dosyasını tablete kopyalayın (USB, Google Drive, e-posta…).
2. Dosyayı **Chrome** ile açın. Android'de **Dosyalar** uygulamasında dosyaya dokunun ve **Chrome ile aç**ı seçin.
3. Sağ üstte **● Hazır** yazınca program kullanılabilir. İlk açılış bilgisayardan biraz uzun sürebilir.

Tablette farklı olanlar:

- Üst menü tek satırdır; sağa sola kaydırarak bütün sekmelere ulaşırsınız.
- **Ödev Kontrol** sekmesinde **📷 Fotoğraf çek** düğmesi kamerayı doğrudan açar; öğrencinin sayfasını çekip hemen kontrol edebilirsiniz. **🖼️ Fotoğrafları seç** ile galeriden de seçilebilir.
- Tabletler klasör seçmeyi desteklemediği için **📁 Klasör seç** düğmeleri gizlenir; dosyaları tek tek ya da çoklu seçin.
- Veriler tabletteki tarayıcıda saklanır ve bilgisayardakinden ayrıdır. Bilgisayardaki verileri taşımak için **Ayarlar → Yedek al**, tablette **Yedekten yükle**.
- **iPad:** Dosyalar uygulaması HTML dosyalarını yalnızca önizler, programı çalıştırmaz. iPad'de, yerel HTML dosyası açabilen bir tarayıcı uygulaması gerekir.

## Örnek verilerle dene 🎈

Ana Sayfa'daki **✨ Örnek verilerle dene** düğmesi programı tanımak için hazır bir deneme yükler:

- 8-A sınıfı (5 öğrenci)
- 5 Teknoloji ve Tasarım kazanımı
- "Fikrî Haklar – Test 1" ödevi: boş sayfa, cevap anahtarı ve kazanım kodları
- 4 öğrencinin ödev fotoğrafı

Fotoğraflar programın kendi okuma motoruyla, sizin fotoğraflarınız gibi okunur; yaklaşık 15 saniye sürer. Sonra Ödev Kontrol ekranı açılır. Beklenen sonuçlar:

- Ali: 8/8
- Buse: 5 doğru, 3 yanlış
- Can: 4 doğru, 4 boş (2'si işlemsiz)
- Deniz: boş sayfa
- Ece: yapmadı

**Örnekler ayrı durur:**

- "(örnek)" diye işaretlenir.
- Kendi Excel'inizi yükleyince örnekler silinmez ve sizin kayıtlarınızla karışmaz; aynı sınıf adı ya da aynı kazanım kodu olsa bile.
- **Örnekleri kaldır** yalnızca örnekleri siler.

## 🧠 Yapay Zekâ (kendini eğiten el yazısı okuyucu)

Program bu bilgisayarda, internetsiz çalışan üç küçük sinir ağı (TensorFlow.js) kullanır:

- **İşaret ağı:** Şıklardaki daire, tik, çarpı, altını çizme ve doldurma işaretlerini tanır. Eşik kuralıyla birlikte çalışır: ikisi aynı okursa sonuç kesin sayılır, farklı okursa soru "öğretmen baksın" olur.
- **Rakam ağı:** "Cevabı yazınız" sorularında öğrencinin elle yazdığı sayıları okur. MNIST ile eğitildi; MNIST, Google/Keras'ın yayımladığı 70.000 gerçek el yazısı rakamdan oluşan veri seti.
- **Harf ağı:** Türkçe harfleri okur (ç, ğ, ı, i, ö, ş, ü dahil). Kelime cevaplarında yazılan kelimenin doğru cevaba benzerliğine bakılır: %80 ve üstü doğru, %50–80 "öğretmen baksın", altı yanlış. Harflerin çoğu okunamadıysa "yanlış" yerine "öğretmen baksın" der.

**Yazılı cevap sorusu nasıl eklenir:** Anahtar ekranında **✍️ Yazılı cevap alanı çiz** düğmesine basın. Resimde cevabın yazılacağı yeri fareyle çerçeveye alın, sonra doğru cevabı (sayı ya da kelime) yazın.

**Kendini eğitme:**

1. Sonuç ekranında program yanlış okuduysa öğrencinin aslında işaretlediğini ya da yazdığını düzeltin.
2. Her düzeltme bir eğitim örneği olur.
   - **Boşta öğrenme:** Öğrenci ödevi okununca program, çok emin olduğu okumaları **geçici yedeğe** yazar. Fotoğrafın kopyası alınmaz, yalnızca okunan harf, rakam ve şık parçaları saklanır.
   - Program boş kalınca (varsayılan 60 saniye) bu yedeklerle kendini eğitir. Kullandığı yedeği siler, sıradakine geçer.
   - Siz bir iş yapmaya başlayınca (fotoğraf yükleme, tıklama, yazma) eğitim hemen durur, böylece program yavaşlamaz.
3. Yeterli düzeltme birikince (varsayılan 10) ağ kendiliğinden eğitilir. **Yapay Zekâ** sekmesindeki **Şimdi eğit** düğmesiyle siz de başlatabilirsiniz.
4. Yeni eğitim, ayrılan sınama örneklerinde eskisinden kötü sonuç verirse kabul edilmez.

**Dosyalardan eğitme (PDF ve resim):** Yapay Zekâ sekmesindeki **Dosyalardan eğit** bölümünde **📄 Dosya seç** ya da **📁 Klasör seç** düğmesine basın. Bilgisayarın dosya penceresi açılır; dosyaların bulunduğu klasöre gidip seçin. Dosyaları bölümün üstüne sürükleyip bırakabilirsiniz de. İki tür dosya kullanılabilir:

1. **Eğitim sayfası (önerilen):** **🖨️ Eğitim sayfalarını yazdır** ile 3 boş sayfa yazdırın: Harfler 1, Harfler 2, Rakamlar. Öğrenciler her kutuya satırın başındaki harfi ya da rakamı yazar. Sayfanın fotoğrafını ya da taranmış PDF'ini yükleyin. Program sayfayı tanır ve her dolu kutu bir eğitim örneği olur.
2. **Adı yazılı resim:** Tek bir kelime ya da sayı yazılmış resimdir. Dosya adı, resimde yazanla aynı olmalı: `ergonomi.jpg`, `180.png`, `telif_2.jpg`. Adından anlaşılmayan resimlerde program ne yazdığını size sorar.

Eklenen dosyalar listede görünür. **Örnekler** düğmesiyle çıkarılan harfleri görebilir, yanlış olanı tıklayıp silebilirsiniz. Aynı dosya iki kez eklenmez. Dosyaların kendisi saklanmaz, yalnızca çıkarılan örnekler saklanır. Bu örnekler de **Eğitimi yedekle** ile yedeklenir.

**Yedek (bütün sürümlerde geçerli):** Yapay Zekâ sekmesindeki ve El Yazısı sayfasındaki **📤 Eğitimi yedekle** düğmesi, ağların öğrendiklerini ve bütün eğitim örneklerini sıkıştırılmış tek bir dosyaya (`.okyz`) kaydeder. **📥 Yedeği yükle** ile geri yüklenir:

- Yedek programın **bütün sonraki sürümlerinde** açılır. Eski `.json` yedekleri de açılır.
- Yükleme eski eğitimi **silmez, birleştirir**; aynı örnek iki kez eklenmez. Birkaç bilgisayarın ya da tabletin yedeğini tek programda toplayabilirsiniz.
- Yeni bir sürümde ağın yapısı değiştiyse, dosyadaki ağ atlanır ve yapay zekâ yedekteki örneklerle **kendisi yeniden eğitilir**. Asıl değerli olan örneklerdir; hiçbir yedek boşa gitmez.
- Tablette program her açılışta farklı bir adresten açılabilir (ör. `content://…`); bu yüzden yeni sürümü açtığınızda ilk iş yedeği yükleyin.

**Veri derleme:** Eğitim örnekleri çok çoğalınca (20.000'i geçince) yapay zekâ eğitimden önce veriyi kendisi derler. Elle de yapılabilir: **Yapay Zekâ** ve **El Yazısı** sayfalarında **🗜️ Verileri derle** kartı var.
- **🗜️ Verileri derle (birleştir):** birebir aynı ve neredeyse aynı örnekler (1 piksel kaymışlar dahil) **tek örnekte birleşir**. Kalan örnek, kaç örneği temsil ettiğini taşır; eğitimde ve şablonda o ağırlıkla sayılır, yani yer kazanılır ama öğrenilen bilgi kaybolmaz. Her harfte en az 30 örnek kalır; 400 örneği geçen harfte en farklı yazılar tutulur, diğerleri en benzerine eklenir. Kelime örnekleri de birleşir ve **kayıpsız** sıkıştırılır (denemede 532 KB → 82 KB; açılınca bit bit aynıdır).
- **🧭 Tutarlılık derle:** bir harfin örnekleri içine yanlışlıkla karışmış başka harfleri bulur (ör. "i"lerin içinde bir "f"). Üç ölçüt birlikte kullanılır: harfin şablonu, en benzer 7 örnek (komşular) ve yapay zekânın kendi görüşü. Yapay zekâ kayıtlı harfi doğruluyorsa örneğe dokunulmaz. Bulunanlar önce resimleriyle gösterilir; işareti kaldırılanlar kalır, **✓ Seçilenleri çıkar** ile çıkarılır. Çıkarılanlar saklanır: **↩️ Çıkarılanları geri al** hepsini geri getirir. Gereksizlerden emin olunca **🗑️ Çıkarılanları sil** onları kalıcı olarak siler (onay sorar, geri alınamaz). Yapay zekâ her örneğe **5 kez** (olduğu gibi ve hafifçe kaymış) bakar; görüşü değişiyorsa emin sayılmaz. **Kelime örnekleri** de denetlenir: okuyucu kayıtlı metinden bambaşka bir şey okuyorsa listeye gelir (tek karakterler hariç). Yalnız emin olunanlar baştan işaretlidir.
- **🤖 Otomatik:** tutarlılık derlemeyi kendisi yapar: yalnız çok emin olduklarını seçip çıkarır (yapay zekâ başka harf diyor ve %98'den emin, komşular ya da şablon da aynı şeyi söylüyor; öğretmenden gelen örneklere dokunmaz). Emin olmadıklarını bırakır. Çıkarılanlar ↩️ ile geri alınabilir.
- Şık (işaret) örneklerinde yalnız birebir aynı olanlar çıkarılır: kutu çerçevesi her resimde aynı olduğundan piksel benzerliği orada ayırt edici değil. Hesap `YapayZeka/derleme.js` dosyasındadır.

Derlemeden önce yedek almak isterseniz **Eğitimi yedekle**yi kullanın.

Ayarlar'daki genel yedek de yapay zekâyı içerir.

**Arka planda çalışır:** Sinir ağları programın ana akışında değil, ayrı bir iş parçacığında (Web Worker) çalışır. Okuma ve eğitim ne kadar sürerse sürsün ekran donmaz; siz programı kullanırken yapay zekâ arka planda işini yapar. Bilgisayarda ekran kartı varsa hesaplar ekran kartında (WebGL) yapılır, yoksa işlemcide.

## 🅿️ PaddleOCR (ikinci okuyucu)

Program, kendi yapay zekâsının (TensorFlow) yanında **PaddleOCR**'nin kelime tanıyıcısını da içerir (PP-OCRv6 küçük, Apache-2.0). İnternet gerekmez; ayrı bir iş parçacığında çalışır, ekran donmaz. İlk okumada bir kez kurulur (yaklaşık yarım saniye), sonra bir kelimeyi 30–60 milisaniyede okur.

- Kelimeyi **harflere ayırmadan bütün olarak** okur: bitişik el yazısını ve i/ü/ö noktalarını kendisi çözer.
- Yalnız **Latin alfabesi** (Türkçe harfler dahil), rakamlar, noktalama ve matematik işaretleri tanınır. Bu sınıf listesi "alfabe modülü"dür; başka bir alfabe sonra eklenebilir.
- **Ödev kontrolü:** yazılı cevapları PaddleOCR de okur. Kendi ağımızdan daha iyi okursa onun okuması kullanılır; sonuçta 🅿️ işareti görünür (üstüne gelince kendi ağımızın okuması da görünür).
- **El Yazısı:** her kelimeyi ikisi de okur, daha emin olanın okuması alınır. Listede "🧠 kendi ağımız: …" yazısı, kendi ağımızın ne okuduğunu gösterir.
- **Öğretmen olarak:** PaddleOCR'nin emin okuduğu kelimeler, harf sayısına göre ayrılıp kendi ağımıza eğitim örneği olur. Böylece PaddleOCR'nin bilgisi kendi hafif ağımıza aktarılır. Kendi ağımız yeterince öğrendiğinde PaddleOCR klasörü kaldırılabilir; program kendi ağıyla çalışmaya devam eder.

**📖 Türkçe sözlük:** okuyucu kararsız kaldığında sözlükteki kelimeyi seçer; öğrenci adları da sözlüğe katılır. El Yazısı ekranından kapatılabilir. Ödev puanlamada kullanılmaz, öğrencinin yazım hatası olduğu gibi okunur.

**Türkçe el yazısıyla eğitildi:** okuyucu, gerçek Türkçe el yazılarıyla yeniden eğitildi. Eğitimde hiç kullanılmayan 8 kişinin 3.255 kelimesinde önceki okuyucu kelimelerin **%67'sini**, bu okuyucu **%75'ini** tam doğru okur (harf doğruluğu %88 → %91). Türkçe sözlükle birlikte başarı daha da artar (300 kelimelik denemede %74 → %80). Online eğitimin hazır kaynağı da aynı veri kümesidir; bu yüzden online eğitim okuyucudan çok **öğrenciye** yarar. Veri kaynağı ve kullanım koşulu: `PaddleOCR/BENI_OKU.txt`.

Ayrıntılar: `PaddleOCR/BENI_OKU.txt`.

## ✍️ El Yazısı Atölyesi (kişilerin el yazısını öğretmek)

**El Yazısı** sekmesinin üstünde iki düğme vardır: **✍️ Eğitim** ve **🧪 Eğitimi sına**.

### ✍️ Eğitim (yazıyı öğretmek)

1. **Kim yazıyor?** kutusundan bir öğrenci seçin ya da **➕ Yeni kişi ekle** ile bir ad yazın.
2. **Kâğıt rengini** seçin: beyaz, kırık beyaz, sepya, saman kâğıdı, açık mat kırmızı, açık mat yeşil, açık mat mavi. İsterseniz **renk çemberinden** istediğiniz rengi ve koyuluğu ayarlayın. Kalem rengini (siyah, tükenmez mavi, kurşun kalem, kırmızı, yeşil) ve kalınlığını seçin.
3. **Boş A4 kâğıdına** kalemle, parmakla ya da fareyle istediğiniz yere, istediğiniz kadar yazın. Satır ya da kutu yoktur. **🧽 Silgi** dokunduğunuz kalem darbesini siler, **↶ Geri al** son işlemi geri alır. Yazılanlar program kapansa da sayfada kalır.
4. **Yapay zekâ yazdıkça algılar:** her kelimeyi kendisi bulur (sayfada kesik çizgili kutular) ve okur. Sağdaki **👁️ Yapay zekânın algıladığı** listesinde her kelimenin yanında ne okuduğu ve ne kadar emin olduğu yazar:
   - **✓ emin (yeşil):** yapay zekâ bu kelimeyi kendisi öğrenir.
   - **? emin değil (turuncu):** doğrusunu yazarsanız öğrenir, yazmazsanız atlar.
   - **✎ sizin düzeltmeniz:** yanlış okuduğu bir kelimeyi düzeltirseniz, sizin yazdığınız doğru kabul edilir.
5. **🤖 Algıla · Sına · Eğit** düğmesine basın; gerisini yapay zekâ yapar:
   1. **Algılar:** sayfanın son hâlini okur.
   2. **Sınar:** emin olduğu ve sizin düzelttiğiniz kelimeleri harflerine ayırır; bu yazıyı şu an ne kadar doğru okuduğunu ölçer.
   3. **Verileri yerleştirir:** her harf, o kişinin adıyla veritabanına eğitim örneği olarak eklenir. Öğrenilen yazı sayfadan kalkar; emin olmadığı yazı düzeltmeniz için kalır.
   4. **Eğitilir** ve aynı yazıyla kendini yeniden sınar: okuma başarısının önce ve sonra kaç olduğu gösterilir.

**Harf sayısı hiçbir zaman hata vermez.** Kelimenin doğrusu bilindiğinde (yapay zekâ emindir ya da siz düzelttiniz) harf sayısı o kelimeden alınır:

- **i, j, ö, ü, ğ, İ** gibi noktalı ve işaretli harflerin noktası/işareti kendi harfine katılır; **ş, ç** çengeli ve **iki çizgiyle yazılan k, t** gibi harfler tek harf sayılır.
- **Bitişik (el yazısı)** yazılmış harfler, mürekkebin en ince olduğu yerlerden kelimedeki harf sayısı kadar parçaya bölünür.
- Parça fazlaysa birbirine en yakın parçalar birleştirilir.

**🔗 Öncekiyle birleştir:** Yapay zekâ bir kelimenin parçalarını (ör. ü'nün noktalarını ya da ayrık yazılmış bir harfi) ayrı kelime sandıysa, listede o parçanın altındaki 🔗 düğmesine basın; bir önceki kelimeyle tek kelime olur. **✂️ Ayır** birleştirmeyi geri alır. (Kısa kelimelerde noktalar artık kendiliğinden kelimesine katılır.)

**🔁 Tekrar yazma:** Yapay zekâ en az tanıdığı harflere göre bir kelime ve **kaç kez yazılacağını (1–10)** önerir, ör. "öğretmen kelimesini 7 kez yazın". İsterseniz kendi kelimenizi yazın; yapay zekâ onun için de sayıyı söyler (o harflerden ne kadar az örnek varsa o kadar çok tekrar ister). **▶ Başla**ya basıp kelimeyi sayfaya o kadar kez yazın. Sayıya ulaşınca yapay zekâ bütün yazılışları o kelime olarak alır, harflerine ayırır ve **kendisi eğitilir**; hiçbir düğmeye basmanız gerekmez. Her tekrar aynı harfin farklı bir yazılışıdır; yapay zekâ o kişinin yazısındaki çeşitliliği böyle öğrenir.

Kalem kâğıdın dışına çıksa da çizgi kâğıdın kenarında kalır: yazı hiçbir zaman sayfadan taşmaz.

Not: Yapay zekâ bir harfi yanlış okuyup bundan eminse, bu hatayı kendi kendine fark edemez. Bu yüzden listede yanlış okunan bir kelime görürseniz düzeltin; öğrenmesini sağlayan en değerli bilgi sizin düzeltmenizdir.

### 🧪 Eğitimi sına (yazıyı tanıyor mu?)

**Okuyan** düğmeleri: **🤝 Birlikte** (PaddleOCR ve kendi ağımızdan daha emin olan), **🧠 Yalnız kendi ağımız** (eğitimin işe yarayıp yaramadığını görmek için), **🅿️ Yalnız PaddleOCR**.

Üstte küçük bir sayfa, altında **🔤 Dijital yazı** kutusu vardır. Sayfaya yazdıkça yapay zekâ yazdıklarınızı **anında** dijital yazıya çevirir; kelimeler sayfadaki yerlerine göre satır satır dizilir. Yapay zekânın emin olmadığı kelimelerin altı turuncu çizilidir. Bu ekran hiçbir şey öğretmez; yanlış okunan yazıyı ✍️ Eğitim ekranında öğretin. **📋 Kopyala** ile yazıyı alabilirsiniz.

Yapay zekâ yalnızca bu iki sayfaya yazılanı okur: **✍️ Eğitim**'deki A4 sayfası ve **🧪 Eğitimi sına**'deki sayfa. Programın başka hiçbir yerine yazılamaz; üstteki ✏️ Kalem modu da yalnız bu iki kâğıda yazar.

Aynı ekranda **📷 Fotoğrafla dene** de vardır: başka bir kâğıda yazılmış bir kelimenin ya da sayının fotoğrafını çekin; yapay zekâ okur. Yanlış okuduysa **doğrusunu** yazıp **Bu yazıyı da öğret** ile öğretebilirsiniz.

**Kişiler ve okuma başarısı** tablosu, her kişiden kaç harf ve rakam toplandığını ve yapay zekânın o kişinin yazısını ne kadar doğru okuduğunu gösterir. Eğitimden sonra yeniden ölçün.

İpuçları:

- Hem ayrık hem bitişik yazabilirsiniz. Bitişik yazıda doğru kelime biliniyorsa harf sayısı tutar; ama harf sınırları tahmin edildiği için ayrık yazı daha temiz örnek verir.
- Kalem rengi kâğıda çok yakınsa (ör. koyu kâğıtta kurşun kalem) program uyarır; o yazı fotoğrafta da okunmaz.
- **Kâğıt hiçbir dokunuşta kaymaz** (kalem, parmak ya da avuç): yazarken sayfa yukarı aşağı gitmez. Sayfayı kâğıdın dışından parmakla ya da tabletteki sağdaki **kaydırma çubuğuyla** kaydırın.
- Kalem (ör. Apple Pencil) ilk kez kâğıda değdiğinde **✋ Yalnız kalem** kendiliğinden açılır: avucunuzu kâğıda koyabilirsiniz, yalnız kalem yazar. İsterseniz düğmeyle kapatıp parmakla da yazabilirsiniz.

## ✏️ Kalem modu

Üst çubuktaki **✏️ Kalem** düğmesi, Kritik Kazanım Takip programındaki kalem modunun paletini açar. Kalem modu **yalnız iki kâğıtta** çalışır: **✍️ Eğitim**'deki A4 sayfası ve **🧪 Eğitimi sına**'daki sayfa. Düğme yalnız El Yazısı sekmesinde görünür; programın başka bir yerinde çalışmaz ve hiçbir şeyi etkilemez. Kalem moduyla kâğıda yazılan her şey yapay zekâ tarafından okunur (Eğitim'de öğrenilir, Eğitimi sına'da dijitale dönüşür). Açıkken kâğıdın çevresi renkli çizgiyle belirginleşir.

- **Kalem** ve **Silgi** (dokunduğu kalem darbesini siler)
- Renkler ve **renk çemberi**, **Geri / İleri**, **Temizle** (o anki kâğıtta)
- **Yalnız kalem** (parmak ve avuç yazmaz; parmakla sayfa kaydırılır)
- Palet küçültülebilir. Kısayollar: K kalem, S silgi, Ctrl+Z geri, Ctrl+Y ileri, Esc kapat. Üst menüye tıklayınca da kapanır.
- Kapalıyken hiç işlemci kullanmaz.

## 🔬 YZ Eğitimi (yapay zekânın içini görmek)

**YZ Eğitimi** sekmesi yapay zekânızın nasıl çalıştığını ve nasıl eğitildiğini gösterir:

- **Ağın çizimi:** Bir el yazısı örneği (harf, rakam ya da işaret) ağa girer. Evrişim ve havuzlama katmanlarının gördüğü özellik haritaları, düzleştirme, gizli katman ve çıkış hücreleri çizilir. Hücrenin dolu kısmı ne kadar etkin olduğunu gösterir. Çizgiler ağırlıklardır: turuncu artı, mor eksi; kalın çizgi büyük ağırlıktır. Kırmızı kenarlı hücre ağın kararıdır.
- **Bir hücreye tıklayın:** Bir pencere açılır ve şunları gösterir:
  - hücreye gelen girişleri ve ağırlıkları, toplamı (Σ, z), eşiği (b) ve sonucu (a);
  - hesabın sayılarla yazılmış hâlini;
  - aktivasyon fonksiyonunun (ReLU, sigmoid, softmax) grafiğini;
  - Z = W·x + b matrisini;
  - ağırlık matrisinin determinantını (2×2, 3×3 Sarrus ve 5×5 satır işlemleriyle, adım adım).
- **Canlı eğitim (gösteri):** **▶ Eğitimi izle** düğmesine basınca ağın bir kopyası adım adım eğitilir. Her adımda ileri yayılım, hata (kayıp) ve geri yayılım (ağırlık düzeltmesi, ΔW) gösterilir. Kayıp grafiği çizilir. Asıl yapay zekânız bu gösteriden etkilenmez.
- **Gerçek eğitimler (canlı):** "Şimdi eğit" ya da boşta eğitim sırasında her adımın kaybı canlı çizilir.

## 🗄️ Veritabanı

Veriler tarayıcının kendi veritabanında (**IndexedDB**) saklanır. Program açılınca hepsi belleğe alınır, okumalar bellekten anında yapılır. Çok kayıt tek seferde, tek işlemde yazılır. Ek kütüphane, sunucu ve internet gerekmez. Ayarlar sekmesindeki **Veritabanı** kartında kayıt sayıları ve kullanılan alan görünür.

Ayrıntılar ve başlangıç ölçümleri: `YapayZeka/BENI_OKU.txt`

Deneme dosyaları:

- `Test_Fotograflari/Yazili_Cevapli/`: sayı cevapları
- `Test_Fotograflari/Kelime_Cevapli/`: Türkçe kelime cevapları
- `Test_Fotograflari/Egitim_Dosyalari/`: dosyalardan eğitme denemesi (eğitim sayfası fotoğrafı, taranmış PDF, adı yazılı resimler)

Her birinin içinde `OKU_BENI.txt` var.

## Kullanım sırası

1. **Öğrencileri yükle** (Ana Sayfa 1. adım ya da Öğrenciler sekmesi): Öğrenci listesinin Excel'ini seçin. Sütunlar kendiliğinden tanınır; K12 listeleri de olur.
   - Sınıf bilgisi şu sırayla aranır: önce sınıf/şube sütunu, sonra başlığın üstündeki yazı (ör. "8. Sınıf / A Şubesi"), sonra dosya adı (`8-A.xlsx`). Hiçbiri yoksa program sorar.
   - Sistemde olmayan sınıf kendiliğinden oluşturulur.
   - Sonuç yeşil ✓ ya da kırmızı ✕ kartla gösterilir.
2. **Kazanımları yükle** (2. adım ya da Kazanımlar sekmesi): K12'den aldığınız kazanım listesini seçin. Gerekli sütunlar: Kazanım Kodu, Ders, Sınıf, Ünite, Konu, Kazanım.
3. **Ödev ver** (Ödevler sekmesi):
   1. Sınıfı, dersi, ödevin adını ve son günü yazın.
   2. **Boş sayfa ekle** ile öğrencilerin çözeceği sayfanın **boş** (işaretsiz) hâlinin fotoğrafını ekleyin. Program soruları ve A-B-C-D şıklarını kendisi bulur. Aynı sayfa daha önce eklendiyse anahtarıyla birlikte yeniden kullanılır.
   3. **Anahtar ve kazanımları gir** ekranında şunları girin:
      - **Hızlı anahtar:** `1B 2C 3A…` ya da sırayla `BCA…`
      - **Toplu kazanım:** Her satıra bir aralık yazın (ör. `1-4 TT.8.A.2`). Kazanım kodu, yüklenen listeden seçilebilir.
4. **Fotoğrafları kontrol et** (Ödev Kontrol sekmesi):
   1. Öğrencilerden gelen fotoğrafları sürükleyin ya da **Fotoğrafları seç** / **Klasörden yükle** ile ekleyin.
   2. Her fotoğrafın öğrencisini seçin. Dosya ya da klasör adında öğrencinin numarası veya adı geçiyorsa (`101.jpg`, `ali-kaya.jpg`, `Odev/Ali Kaya/1.jpg`) öğrenci kendiliğinden seçilir. Tablodaki **📎 Yükle** düğmesiyle bir öğrencinin fotoğraflarını doğrudan da ekleyebilirsiniz.
   3. **Kontrol et**'e basın. **Kim yaptı?** tablosu güncellenir.
   4. 📄 simgesine basınca sayfanın sonucu açılır:
      - Öğrencinin el yazısı mavi gösterilir.
      - Doğru işaret yeşil, yanlış işaret kırmızı kutuyla, doğru şık kesikli çizgiyle gösterilir.
      - Program yanlış okuduysa sonucu elle değiştirebilirsiniz.
5. **Öğrenci Analizi:** Öğrencinin ödevleri, doğru/yanlış/boş sayıları ve eksik kazanımları. Yazdırılabilir.
6. **Sınıf Analizi:** Öğrenci × ödev tablosu ve sınıfın kazanımları (her kazanımda eksik olan öğrenciler). **Excel'e aktar** ile üç sayfalık bir Excel dosyası iner.

## Nasıl karar veriyor

| Durum | Sonuç |
|---|---|
| İşaretlenen şık anahtarla aynı | **Doğru**. Soru alanında yazı yoksa ayrıca **işlemsiz doğru** sayılır; tahmin ya da kopya olabilir. |
| İşaretlenen şık farklı | **Yanlış** |
| İşaret de yazı da yok | **Boş** |
| Yazı var ama işaret yok, ya da iki şık işaretli | **Öğretmen baksın** |
| Sayfada hiç el yazısı yok | Ödev **boş sayfa** sayılır |
| Aynı fotoğraf iki öğrenciye yüklendi | **Kopya foto** uyarısı çıkar |

**Anahtar girilmediyse:** En az 3 öğrencinin %60'ı aynı şıkkı seçtiyse o şık geçici anahtar olur. Bu durum ekranda "(ç)" ile gösterilir.

**Eksik kazanım:** Bir kazanımda başarı %60'ın altındaysa ve o kazanımdan en az 2 soru çözülmüşse kazanım "eksik" sayılır.

Bu değerler Ayarlar'dan değiştirilebilir.

## Klasörler

| Klasör | İçinde |
|---|---|
| `Ogretici/` | Sadece öğrenme amaçlı örnek dosyalar ve `BENI_OKU.txt`. İçinde Teknoloji ve Tasarım 8. sınıf örnekleri var: öğrenci listesi, kazanım listesi, boş test sayfası (yazdırılabilir ve fotoğraflı) ve 4 örnek öğrenci fotoğrafı. Beklenen sonuçlar `BENI_OKU.txt` dosyasında yazılı. |
| `Test_Fotograflari/` | Programı denemek için 4 öğrenci fotoğrafı ve `OKU_BENI.txt`. Fotoğraflar farklı durumları gösterir: tik ile işaretleme, eğik ve karanlık çekim, iki şık işaretleme, hiç işlem yazmadan işaretleme. Dosya adında numara ve ad olduğu için öğrenci kendiliğinden seçilir. |
| `Ogrenci/` | **Kendi** öğrenci listeleriniz (ör. `8-A.xlsx`) |
| `Kazanim/` | **Kendi** kazanım listeleriniz (K12) |
| `Odev/` | Öğrencilerden gelen fotoğraflar; her ödev için ayrı bir alt klasör açabilirsiniz |
| `vendor/` | Kütüphaneler. Bu klasörü silmeyin. |
| `YapayZeka/` | Kendi yapay zekâmız (TensorFlow ağları, başlangıç modeli ve veri derleme: `derleme.js`). Bu klasörü silmeyin. |
| `PaddleOCR/` | İkinci okuyucu (PaddleOCR kelime tanıyıcısı). Silinirse program yalnız kendi ağıyla çalışır. |
| `Motor/` | **Ortak motor**: bütün bölümlerin kullandığı ortak parçalar (aşağıya bakın). Bu klasörü silmeyin. |
| `Program/` | Programın kendisi, konulara bölünmüş (aşağıya bakın). Bu klasörü silmeyin. |

## ⚙️ Ortak motor ve program yapısı

Program aynı işi birden çok yerde yapmasın, hafif ve akıcı çalışsın diye ortak bir motor üzerine kuruludur.

**Motor/ (ortak motor)**

| Dosya | Görevi |
|---|---|
| `yukleyici.js` | Büyük kütüphaneler (OpenCV, PaddleOCR, Tesseract, PDF, Excel, örnek veriler) açılışta değil, **ilk gerektiklerinde** yüklenir. OpenCV Ödev/Kontrol sekmesi, PaddleOCR El Yazısı açılınca hazırlanır. Kullanılmayan motorlar kendiliğinden kapanıp belleği geri verir (Tesseract 2, OpenCV 3, PaddleOCR 5 dakika); gerekince yeniden kurulur. |
| `isci.js` | Arka plan işçileri (yapay zekâ, PaddleOCR, Excel okuma) tek motorla kurulur ve konuşur: hata, süre sınırı, çökünce yeniden kurma tek yerde. |
| `resim.js` | Resim işleri (açma, ölçekleme, küçültme, dosyaya çevirme, gri tonlu veriyi resme çevirme) tek yerde. |
| `ekran.js` | Yeniden çizimde aynı resim aynı adresi alır (titremez, yeniden çözülmez); eğitim ilerlemesi gibi canlı alanlar sayfanın geri kalanı çizilmeden güncellenir. |
| `ekran-kilidi.js` | Üstteki "Tam ekran" düğmesinin yanındaki ekran döndürme kilidi (Fizik Oyunları ile aynı dosya). Desteklemeyen cihazda açıklama gösterir. |

**Hangi iş hangi donanımda çalışır**

| İş | Donanım | Neden |
|---|---|---|
| Sinir ağları: okuma ve eğitim (TensorFlow) | **Ekran kartı** (WebGL), arka plan | Eğitim işlemciden 5–12 kat hızlı. Ekran kartı kullanılamazsa işlemciye geçer. Açılıştan sonra boşta ısıtılır, ilk okuma beklemez. |
| Ekranın çizimi, kalem çizgileri, geçişler | **Ekran kartı** (tarayıcı yönetir) | Tarayıcı uygun gördüğünü ekran kartında çizer. |
| Fotoğraf hesabı (OpenCV) | **İşlemci**, arka plan (`foto-isci.js`) | Kütüphanenin ekran kartı sürümü yok. Ana akışta çalışmadığı için ekran donmaz. |
| PaddleOCR, Tesseract | **İşlemci**, arka plan | Programdaki sürümleri işlemci için derlenmiş. |
| Excel okuma | **İşlemci**, arka plan | Metin işi; ekran kartına uygun değil. |
| Kayıtlar, puanlama, analiz, PDF sayfalarını resme çevirme | **İşlemci**, ana akış | Kayıt ve puanlama birkaç milisaniye sürer; PDF yalnız eğitim dosyası eklerken kullanılır. |

Hesap motorunun adı **YZ Eğitimi** sekmesinin altında yazar. Orada "taklit ediyor" yazıyorsa tarayıcının donanım hızlandırma ayarı kapalıdır.

**Program/ (sırayla yüklenir, her biri öncekileri kullanır)**

`temel.js` (ayarlar, kayıt, yardımcılar) → `foto-isci.js` (fotoğraf hesabı, arka planda) → `okuma.js` (Excel, sayfa düzeni, fotoğraf okuma) → `ogrenme.js` (yapay zekâ, öğretmen → öğrenci, boşta eğitim, derleme) → `kendi-egitim.js` (offline/online kendi kendine eğitim) → `isler.js` (iş sırası, puanlama, örnek veriler) → `ekranlar.js` → `yz-ekranlari.js` → `canli-ag.js`, `canli-noron.js` (eğitimi canlı izleme) → `jarvis.js` (Jarvis görünümü) → `ayarlar.js` (yedek, Ayarlar) → `app.js` (açılış). El Yazısı (`el-yazisi.js`) ve Kalem modu (`kalem.js`) en son yüklenir.

Ölçüm (tek dosya, aynı bilgisayar): ilk ekran 1,6 sn → 0,7 sn; açılıştaki bellek 123 MB → 16 MB. Tablette fark daha da belirgindir.

## Tek dosyalık sürüm

`python3 build.py` komutu, her şeyin içinde olduğu tek bir `OdevKontrol.html` dosyası üretir (yaklaşık 20 MB; kütüphaneler içinde sıkıştırılmış durur, ilk gerektiğinde açılır). Bu dosya tek başına taşınabilir, internetsiz çalışır ve tablette de açılır.

## Bilinen sınırlar

- **Şıklar "A)", "A.", "(A)" biçiminde basılmış olmalı.** Optik formdaki gibi daire içinde harf olan şıklar şu an tanınmaz. Bir soru bulunamazsa anahtar ekranında "X. soru bulunamadı" uyarısı çıkar; sayfayı daha düz ve net çekip yeniden ekleyin.
- **Çözüm adımları okunmaz.** Şıklı sorularda işaretlenen şık, yazılı cevap sorularında sayı ya da tek kelimelik cevap değerlendirilir. Uzun cümleler ve paragraflar okunmaz.
- **İşaretler şıkkın harfinin üstüne ya da çevresine yapılmalı.** Daire içine almak ve tik atmak çalışır. Karalayıp silmek "iki şık işaretli" görünebilir; bu sorular öğretmene bırakılır.
- **Okuma eşikleri yapay test sayfalarıyla ayarlandı.** Bu sayfalarda 16/16 soru bulundu ve 128/128 şık doğru okundu. Gerçek kitap sayfaları ve gerçek el yazısıyla henüz ölçülmedi.
- **Örnek kazanım kodları uydurmadır.** Resmî liste için K12'den aldığınız dosyayı kullanın.

## Fikrî mülkiyet

© 2026 Şafak Ulusoy. Tüm hakları saklıdır. Bu programın fikrî mülkiyet hakkı vardır; izinsiz kopyalanması, çoğaltılması, değiştirilmesi ve dağıtılması yasaktır. Ayrıntılar: `LICENSE.txt`.

## 🔁 Kendi kendine eğitim (offline ve online)

**Yapay Zekâ** ve **El Yazısı** sayfalarındaki **🔁 Kendi kendine eğitim** kartından başlatılır; siz basmadan çalışmaz, istediğiniz an durdurulur.

- **📴 Offline eğit:** rastgele el yazısı üretir (5 el yazısı tipi; eğim, kalınlık, dalga, renk her seferinde değişir) ve sizin yazınızdan yeni hâller türetir. Kendini sınar, yanlış okuduklarını saklar, onlarla eğitilir.
- **🌐 Online eğit:** internetteki gerçek Türkçe el yazısı satırlarını indirir, kelimelere ayırır, aynısını onlarla yapar. **Yalnız indirir**; öğrenci bilgisi ya da yazı gönderilmez. Kendi kaynağınızı (CSV adresi) ekleyebilirsiniz.
- **Ne eğitilir?** Hem okuyucunun (PaddleOCR) son katmanı hem öğrenci ağımız. Buna **kişisel uyarlama** denir ve A4 sayfasında **🤖 Algıla · Sına · Eğit** denince de yapılır.
- **Koruma:** eğitimde kullanılmayan yazılarla önce/sonra ölçülür; daha iyi değilse eski hâl kalır. Eğitime en az 160 üretilmiş kelime "tekrar" olarak karışır ki eski bilgi unutulmasın.
- **Sınırlar:** en çok 600 üretilmiş, 2000 indirilmiş kelime saklanır; fazlası (en eskiler) atılır. Kişilerin gerçek yazısına dokunulmaz.

Kod: `Program/kendi-egitim.js`, `YapayZeka/yazi-uret.js`.

## 🤖 Jarvis görünümü

Program **Jarvis** görünümüyle açılır. **Ayarlar → Görünüm** bölümünden Jarvis, Açık ya da Koyu seçilir; seçim hatırlanır.

- **Yapay zekâ çekirdeği:** ana sayfanın ortasındaki küre. Program boştayken mavi ve sakin, çalışırken hızlı, eğitim sürerken turuncu, hata olursa kırmızıdır.
- **Göstergeler:** iki yandaki sayılar programın gerçek sayılarıdır. Sağdakilere dokununca ilgili sayfa açılır.
- **Komut satırı:** "Fotoğraf kontrol et", "Eğitimi canlı izle", "Yedek al" gibi bir komut ya da öğrenci adı yazılır. İnternet kullanmaz; bir sohbet programı değildir, kelimelere bakıp ilgili sayfayı açar.
- Geniş ekranda sekmeler solda, telefonda ve dik tablette üsttedir. Yazdırırken renkler kendiliğinden açık olur.

Kod: `Program/jarvis.js`, `jarvis.css`, `jarvis-yazi.css` (Chakra Petch ve Noto Emoji yazı tipleri, SIL Open Font License 1.1).

## 🧠 Canlı nöron: eğitimi canlı izleme

**YZ Eğitimi**, **Yapay Zekâ** ve **El Yazısı** sayfalarındaki **Canlı izle** düğmesiyle açılır. Eğitim sürerken her sayfada sol altta **🧠 Eğitimi canlı izle** düğmesi de çıkar.

- **Biyolojik sinir ağı:** ağın en etkin 19 hücresi gerçek nöron gibi çizilir. Hücre ne kadar etkinse nöron o kadar sık ateşler; sinyal aksonda ve bağlantılarda akar. Bu bölüm bir **benzetimdir** ("sızıntılı topla-ve-ateşle" modeli); akımı ağın gerçek değerlerinden gelir.
- **Yapay sinir ağı:** eğitilen ağın gizli ve çıkış katmanındaki bütün hücreler, evrişim haritaları ve en güçlü ağırlıklar. Turuncu bağlantı destekler, mavi bağlantı bastırır; akan tanecikler gerçek katkılardır (ağırlık × giriş).
- **Bir hücrenin içi:** girişler, ağırlıklar, toplam (z), eşik (b), çıkış. **Ağ nasıl öğreniyor:** gösterilen yazı, ağın kararı, hata eğrisi, en çok değişen ağırlık.
- **🧬 Nöronlar / 🌐 Canlı ağ:** üstteki düğmelerle iki görünüm arasında istediğiniz an geçilir; seçim hatırlanır. **Canlı ağ**, binlerce noktadan oluşan canlı bir küredir; içinde ağın hücreleri ve akan sinyaller görünür. **Bütünlük** ağın doğru cevaba verdiği olasılıktır: düşükken küre yamuk, iki parçalı ve kırmızıdır; ağ tanıdıkça tek ve düzgün bir küre olur, rengi turuncu, sarı ve yeşile döner. **Denge** izlenen hücreyi destekleyen (renkli) ve bastıran (mavi) sinyallerin oranıdır; ağır basan taraf büyür. Küre sürüklenerek döndürülür. Cihaz yavaş kalırsa nokta sayısı kendiliğinden azalır.
- **▶ Sıfırdan öğrenmeyi izle:** boş bir kopya ağ gözünüzün önünde öğrenir; asıl ağınız değişmez.
- Ekran kapalıyken hiçbir ek hesap yapılmaz, eğitim yavaşlamaz.

## 👩‍🏫 Öğretmen → 🎓 Öğrenci (PaddleOCR'den kendi sisteme geçiş)

- **Öğretmen = PaddleOCR:** El Yazısı A4 pencerelerinde ve fotoğraflı kontrolde kelimeleri okur. Her okuma bir "ders" olarak saklanır (kelime resmi + öğretmenin harf harf olasılıkları; düzeltme yaptıysanız düzeltme).
- **Öğrenci = bizim TensorFlow kelime ağımız:** PaddleOCR'nin ağırlıklarını içermez, derslerden öğrenir (bilgi damıtma). Kalemle yazma bittikten sonra ve "Öğrenciyi eğit" ile eğitilir.
- **Seviye:** Her 5. ders sınavdır, eğitimde kullanılmaz. Seviye = öğrencinin sınav puanı ÷ öğretmenin puanı. Kart yazar yazar da gösterir.
- **Geçiş:** Seviye %98 ve en az 30 sınav olunca "öğrenci hazır" yazar; okuyucu düğmesinden **Öğrenci** seçilir. Ondan sonra PaddleOCR klasörü silinse de program çalışır.
