# Üzüm Hatırlatıcı (Android)

Maskotu **Üzüm** (Kazanım Takip Programı'ndaki gri British Shorthair kedi, boynunda mor tasma ve üzüm salkımı). İstediğiniz kadar hatırlatma notu yazıp her birini **N günde bir**, seçtiğiniz **saat ve dakikada** hatırlatan Android uygulaması.

## Telefona kurulum
1. `Hatirlatici.apk` dosyasını telefona indirin (GitHub'da dosyaya girip **Download raw file**).
2. Dosyayı açın. Telefon “bilinmeyen kaynak” izni isterse izin verin ve **Yükle**'ye dokunun.
3. Uygulama ilk açılışta **bildirim izni** ister: **İzin ver** deyin.
4. (Önerilir) **Ayarlar → Pil kısıtlamasını kaldır** düğmesine dokunun. Bazı telefonlar (Xiaomi, Huawei, Oppo, Samsung) uygulamaları uyutur; bu ayar hatırlatmaların kaçmamasını sağlar.

Android 8.0 ve üstü telefonlarda çalışır.

## Üzüm ne yapar?
- **Uygulama simgesi** Üzüm'ün yüzüdür; bildirim çubuğunda Üzüm'ün kafa silüeti görünür.
- **Hatırlatma zamanı gelince** Üzüm ekrana soldan yürüyerek gelir, miyavlar, ön patisini kaldırır ve düşünce bulutunda notunuzu gösterir. Telefon kilitliyken de ekran açılır.
  - **Tamam, hallettim ✓** → Üzüm patisini indirir, selam verir ve sağa yürüyüp gider.
  - **10 dakika sonra tekrar hatırlat** → Üzüm 10 dakika sonra yine gelir (asıl takvim değişmez).
  - Aynı anda birden fazla hatırlatma varsa Üzüm hepsini sırayla gösterir (1 / 2, 2 / 2).
- **Notlar sekmesinde** Üzüm sıradaki hatırlatmayı söyler (“Sıradaki hatırlatma: yarın saat 15:15 – İlacını iç”). Üzüm'e dokununca zıplar ve programın nasıl kullanılacağına dair bir ipucu verir.
- Üzüm göz kırpar, nefes alır ve kuyruğunu sallar; hatırlatma gösterirken sevinip kuyruğunu hızlı sallar.
- **Ayarlar → Hatırlatınca Üzüm ekranı açılsın** ile bu ekran açılıp kapatılabilir (kapalıyken yalnız bildirim gelir; bildirime dokununca Üzüm gelir).

## Özellikler
- **Notlar sekmesi:** “+ Yeni Not” ile sınırsız sayıda hatırlatma notu yazılır. Bir nota dokununca düzenlenir veya silinir.
- **Her not için iki seçenek:**
  - *Ayarlardaki gün ve saati kullan* → genel ayar (ör. 1 günde bir, saat 09:00)
  - *Bu nota özel gün ve saat* → ör. **15** günde bir, saat **15:15**
- **Gün sayısı:** 1 yazarsanız her gün, 15 yazarsanız 15 günde bir hatırlatır (1–3650).
- **Saat:** saat ve dakika seçilir (ör. 15:15, yani 3'ü çeyrek geçe).
- **Toplu ayarlama:** “Toplu Ayarla” ile istediğiniz notları seçip hepsine birden genel ayarı ya da aynı özel gün ve saati atayabilir, hatırlatmayı açıp kapatabilirsiniz. Ayarlar'daki “Bütün notlara genel ayarı ata” düğmesi de var.
- **Hatırlatma sesleri (10 ses):** Kedi sesi 1 (varsayılan), Kedi sesi 2, Kedi sesi 3, Kedi sesi 4, Zil, Ding-dong, Kuş cıvıltısı, Bip bip, Marimba, Rüzgâr çanı. Ses **bir kez** çalar. Ayarlar'da sese dokununca dinlenir.
- **Ses açık/kapalı** anahtarı.
- **Telefon açılınca başlat** anahtarı: açıksa telefon yeniden başlayınca hatırlatmalar kendiliğinden kurulur. Telefon kapalıyken kaçırılan hatırlatma varsa açılışta bir kez gösterilir.
- **Arka planda çalış** anahtarı: açıksa uygulama arka planda çalışır ve bildirim çubuğunda bir sonraki hatırlatmayı gösterir.
- **🐾 Deneme: Üzüm hatırlatsın** düğmesi ile ses, bildirim ve Üzüm ekranı hemen denenir.

### İlk hatırlatma ne zaman gelir?
Seçilen saat bugün henüz geçmediyse ilk hatırlatma **bugün**, geçtiyse **yarın** o saatte gelir. Sonrası N günde birdir. Her notun kartında “Sonraki hatırlatma” tarihi yazar.

## Geliştirici notları
- Saf Java, ek kütüphane yok. Derleme: `./gradlew assembleRelease` (Android SDK 35 gerekir, `local.properties` içinde `sdk.dir`).
- Üzüm çizimleri `tools/uzum/uzum_parcalar.js` içindeki SVG'lerden PNG'ye çevrilir (`node tools/uzum/uzum_parcalar.js`, Playwright gerekir). Yandan görünüşün parçaları (gövde, 4 bacak, kuyruk, göz kapağı) ayrı resimlerdir ve `UzumView` bunları eklem noktalarından döndürerek canlandırır.
- Kedi sesleri gerçek kayıtlardır (Pixabay: lazychillzone, yodguard, freesound_community, sound_garage). Gürültüleri `tools/kedi_sesleri/temizle.sh` ile ffmpeg kullanılarak temizlenir; özgün dosyalar `tools/kedi_sesleri/kaynak/` içindedir.
- Diğer sesler `tools/sesleri_uret.py` ile kodla sentezlenmiştir (telif sorunu yoktur). Yeniden üretmek için: `python3 tools/sesleri_uret.py`.
- APK debug anahtarıyla imzalıdır (Play Store için değil, doğrudan kurulum içindir).

## Tarayıcı (HTML) sürümü
`web/uzum-hatirlatici.html` tek dosyadır; telefonda ya da bilgisayarda tarayıcıyla açılır, internet gerekmez (yazı tipleri internet yoksa sistem yazı tipine döner).
Aynı özellikler ve aynı Üzüm animasyonları vardır. Farklar: hatırlatmalar sayfa açıkken çalışır (sekme arka planda olabilir), sayfa kapalıyken kaçırılanlar sayfa açılınca gösterilir; “telefon açılınca başlat” ve “arka planda çalış” yalnızca APK'da vardır. Notlar tarayıcıda saklanır, Ayarlar'dan yedek alınıp yüklenebilir.
Yeniden üretmek için: `python3 tools/html_yap.py` (`web/sablon.html` + sesler).
