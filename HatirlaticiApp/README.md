# Hatırlatıcı (Android)

İstediğiniz kadar hatırlatma notu yazıp her birini **N günde bir**, seçtiğiniz **saat ve dakikada** hatırlatan Android uygulaması.

## Telefona kurulum
1. `Hatirlatici.apk` dosyasını telefona indirin (GitHub'da dosyaya girip **Download raw file**).
2. Dosyayı açın. Telefon “bilinmeyen kaynak” izni isterse izin verin ve **Yükle**'ye dokunun.
3. Uygulama ilk açılışta **bildirim izni** ister: **İzin ver** deyin.
4. (Önerilir) **Ayarlar → Pil kısıtlamasını kaldır** düğmesine dokunun. Bazı telefonlar (Xiaomi, Huawei, Oppo, Samsung) uygulamaları uyutur; bu ayar hatırlatmaların kaçmamasını sağlar.

Android 8.0 ve üstü telefonlarda çalışır.

## Özellikler
- **Notlar sekmesi:** “+ Yeni Not” ile sınırsız sayıda hatırlatma notu yazılır. Bir nota dokununca düzenlenir veya silinir.
- **Her not için iki seçenek:**
  - *Ayarlardaki gün ve saati kullan* → genel ayar (ör. 1 günde bir, saat 09:00)
  - *Bu nota özel gün ve saat* → ör. **15** günde bir, saat **15:15**
- **Gün sayısı:** 1 yazarsanız her gün, 15 yazarsanız 15 günde bir hatırlatır (1–3650).
- **Saat:** saat ve dakika seçilir (ör. 15:15, yani 3'ü çeyrek geçe).
- **Toplu ayarlama:** “Toplu Ayarla” ile istediğiniz notları seçip hepsine birden genel ayarı ya da aynı özel gün ve saati atayabilir, hatırlatmayı açıp kapatabilirsiniz. Ayarlar'daki “Bütün notlara genel ayarı ata” düğmesi de var.
- **Hatırlatma sesleri (7 ses):** Kedi miyavlaması (varsayılan), Zil, Ding-dong, Kuş cıvıltısı, Bip bip, Marimba, Rüzgâr çanı. Ses **bir kez** çalar. Ayarlar'da sese dokununca dinlenir.
- **Ses açık/kapalı** anahtarı.
- **Telefon açılınca başlat** anahtarı: açıksa telefon yeniden başlayınca hatırlatmalar kendiliğinden kurulur. Telefon kapalıyken kaçırılan hatırlatma varsa açılışta bir kez gösterilir.
- **Arka planda çalış** anahtarı: açıksa uygulama arka planda çalışır ve bildirim çubuğunda bir sonraki hatırlatmayı gösterir.
- **Deneme hatırlatması göster** düğmesi ile ses ve bildirim hemen denenir.

### İlk hatırlatma ne zaman gelir?
Seçilen saat bugün henüz geçmediyse ilk hatırlatma **bugün**, geçtiyse **yarın** o saatte gelir. Sonrası N günde birdir. Her notun kartında “Sonraki hatırlatma” tarihi yazar.

## Geliştirici notları
- Saf Java, ek kütüphane yok. Derleme: `./gradlew assembleRelease` (Android SDK 35 gerekir, `local.properties` içinde `sdk.dir`).
- Sesler `tools/sesleri_uret.py` ile kodla sentezlenmiştir (telif sorunu yoktur). Yeniden üretmek için: `python3 tools/sesleri_uret.py`.
- APK debug anahtarıyla imzalıdır (Play Store için değil, doğrudan kurulum içindir).
