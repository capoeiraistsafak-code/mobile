# Üzüm Hatırlatıcı (Android)

Maskotu **Üzüm** (Kazanım Takip Programı'ndaki gri British Shorthair kedi, boynunda mor tasma ve üzüm salkımı). İstediğiniz kadar hatırlatma notu yazıp her birini **N günde bir**, seçtiğiniz **saat ve dakikada** hatırlatan Android uygulaması.

## Telefona kurulum
1. `Hatirlatici.apk` dosyasını telefona indirin (GitHub'da dosyaya girip **Download raw file**).
2. Dosyayı açın. Telefon “bilinmeyen kaynak” izni isterse izin verin ve **Yükle**'ye dokunun.
3. Uygulama ilk açılışta **bildirim izni** ister: **İzin ver** deyin.
4. (Önerilir) **Ayarlar → Pil kısıtlamasını kaldır** düğmesine dokunun. Bazı telefonlar (Xiaomi, Huawei, Oppo, Samsung) uygulamaları uyutur; bu ayar hatırlatmaların kaçmamasını sağlar.

**Android 5.0 ve üstü bütün telefonlarda** çalışır (telefonların %99'undan fazlası). APK v1+v2+v3 imzalıdır; eski ve yeni Android'ler kabul eder.

### Xiaomi, Huawei, Oppo, Vivo, Samsung telefonlarda
Bu markalar arka plandaki uygulamaları kapatabilir. Uygulamanın **Ayarlar** sekmesinde telefonun markasına özel bir kart çıkar:
- **Otomatik başlatmayı aç** → markanın ilgili ayar ekranını açar.
- Xiaomi'de ayrıca **Kilit ekranı ve açılır pencere izinleri** (“Kilit ekranında göster”, “Arka planda çalışırken açılır pencereleri göster”).

### Kurulamıyorsa
- *“Bu kaynaktan bilinmeyen uygulamalar yüklenemez”* → Ayarlar → Uygulamalar → Özel uygulama erişimi → **Bilinmeyen uygulamaları yükle** → APK'yı açtığın uygulamaya (Dosyalar, Chrome...) izin ver.
- Xiaomi güvenlik uyarısı → “Riskleri anlıyorum”u işaretle, geri sayımı bekle, **Yükle**.
- Play Protect *“Güvenli olmayan uygulama engellendi”* → **Diğer ayrıntılar → Yine de yükle**.
- *“Paket ayrıştırılırken hata”* → dosya tam inmemiş; yeniden indir (GitHub'da **Download raw file**).

## Üzüm ne yapar?
- **Uygulama simgesi** Üzüm'ün yüzüdür (her ekran yoğunluğu için PNG + uyarlanabilir ikon; `node tools/uzum/ikonlar.js` ile üretilir); bildirim çubuğunda Üzüm'ün kafa silüeti görünür.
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
- **Hatırlatma sesleri (11 ses + şarkı):** Kedi sesi 1 (varsayılan), Kedi sesi 2, Kedi sesi 3, Kedi sesi 4, Westminster saat çanı (Big Ben), Für Elise (müzik kutusu), Neşeye Övgü (vibrafon), Zil, Kuş cıvıltısı, Marimba, Rüzgâr çanı.
- **Telefondan şarkı:** Ayarlar → Hatırlatma sesi → “🎵 Telefondan şarkı” ile telefondaki bir şarkı seçilir ve “kaç saniye çalsın” yazılır (1–3600). Şarkı çalarken Üzüm'ün ekranında ve bildirimde **🔇 Alarmı kapat** düğmesi çıkar.
- **Dakikada bir tekrar:** Notun saati geldikten sonra Üzüm her dakika gelir, notu 5 saniye gösterip çıkar. “Tamam, hallettim” (Üzüm'ün ekranında ya da bildirimde) denince durur; hiç cevap verilmezse en fazla 1 saat (60 kez) gelir. Ayarlar'dan kapatılabilir.
- **Üzüm telefon kullanılırken de gelsin:** Ayarlar'daki “izin ver” düğmesiyle “Diğer uygulamaların üzerinde göster” izni verilirse Üzüm, telefon kullanılırken de her dakika ekrana gelir. İzin verilmezse ekran kapalı/kilitliyken tam ekran, telefon kullanılırken üst bildirim olarak gelir. Ses **bir kez** çalar. Ayarlar'da sese dokununca dinlenir.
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
- Westminster, Für Elise ve Neşeye Övgü telifsiz klasik ezgilerdir; çalgı sesleri `tools/sesleri_uret.py` ile kodla üretilir.
- Diğer sesler `tools/sesleri_uret.py` ile kodla sentezlenmiştir (telif sorunu yoktur). Yeniden üretmek için: `python3 tools/sesleri_uret.py`.
- APK debug anahtarıyla imzalıdır (Play Store için değil, doğrudan kurulum içindir).

## Tarayıcı (HTML) sürümü
`web/uzum-hatirlatici.html` tek dosyadır; telefonda ya da bilgisayarda tarayıcıyla açılır, internet gerekmez (yazı tipleri internet yoksa sistem yazı tipine döner).
Aynı özellikler ve aynı Üzüm animasyonları vardır. Farklar: hatırlatmalar sayfa açıkken çalışır (sekme arka planda olabilir), sayfa kapalıyken kaçırılanlar sayfa açılınca gösterilir; “telefon açılınca başlat” ve “arka planda çalış” yalnızca APK'da vardır. Notlar tarayıcıda saklanır, Ayarlar'dan yedek alınıp yüklenebilir.
Yeniden üretmek için: `python3 tools/html_yap.py` (`web/sablon.html` + sesler).

## Fikrî mülkiyet
© 2026 Şafak Ulusoy. Tüm hakları saklıdır. Bu programın fikrî mülkiyet hakkı vardır; sahibinin yazılı izni olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması ya da benzerinin yapılması yasaktır. Ayrıntılar: [LICENSE.txt](LICENSE.txt).
