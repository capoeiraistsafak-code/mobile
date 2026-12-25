---
name: hafifletme
description: Hafifletme modülü. Üzerinde çalışılan programı (oyun, web sayfası, uygulama, betik) ana yapısını ve görünüşünü bozmadan hafifletir, hızlandırır, nesneye yönelik düzene sokar. Kullanıcı "hafifletme modülünü çalıştır", "hafifletme modülünü kullan", "sistemi hafiflet", "daha hafif yap", "hızlandır", "optimize et", "kasıyor", "yavaş çalışıyor" dediğinde kullanılır.
---

# Hafifletme Modülü

Görev: **o anda üzerinde çalışılan programı** daha hafif ve daha hızlı yapmak, kodunu düzene sokmak. Hangi program olduğu konuşmadan belliyse sorulmaz; belli değilse yalnız bu sorulur. Açıklamalar ve rapor Türkçedir.

## Değişmez kural: ana yapı bozulmaz

- Programın yaptığı iş, ekranları, düğmeleri, görünüşü, kayıtları, dosya düzeni ve dışarıya açık adları (işlev, sınıf, veri biçimi) aynı kalır.
- Hesap sonuçları birebir aynı kalır (fizikte adım küçültülüp büyütülerek hız kazanılmaz).
- Özellik silinmez, görüntü kalitesi düşürülmez. Kazanç ancak bunlarla mümkünse önce kullanıcıya sorulur.
- Program baştan yazılmaz; küçük, tek tek geri alınabilir adımlarla ilerlenir.
- Projenin kendi kuralları (CLAUDE.md, varsa kendi hız/çekirdek motoru) bu metinden önce gelir. Hazır motor varsa yenisi kurulmaz, o güçlendirilir.

## Öncelik: hız ve VRAM (kullanıcı kuralı)

- **Önemli olan hızlı çalışması ve ekran kartı belleğini (VRAM) az kullanmasıdır.** Dosyanın megabaytının büyük olması sorun değildir; boyut için hızdan ya da görünüşten verilmez.
- **Görüntüye, gölgeye, ışığa ve akışa dokunulmaz;** cisimler sadeleştirilmez. Kazanç, görünmeyen israftan sağlanır.
- **Her hafifletmede VRAM ve işlemci yükü de ölçülür**, önce ve sonra raporda yazılır, işin sırası bu ölçüme göre belirlenir.

## Sıra

### 1. Ölç (değişiklikten önce)
Tahminle iyileştirme yapılmaz. Çalışan sürüm git'te kayıtlı olmalıdır. Tarayıcı programında:

`node <bu klasör>/araclar/olc.js sayfa.html once` (isteğe bağlı üçüncü değer: sayfa açılınca çalışacak küçük JS; ağır ekranı açmak için)

**VRAM (toplam; resim ve gölge, nokta verisi, ekran yüzeyi ayrı ayrı), işlemci yükü (60 kare/sn için %)**, açılış süresi, kare başına işlemci süresi, çizim sayısı, karta gönderilen veri, dosya boyutu, bellek ve çalışan döngü sayısını yazar, ekran görüntüsünü kaydeder. En ağır 2-3 ekran ölçülür. Başka dilde o dilin süre ve bellek ölçeri kullanılır (Python: `cProfile`, `tracemalloc`). En pahalı üç yer bulunur; işe onlardan başlanır.

### 2. Hafiflet ve hızlandır (kazancı büyük olandan küçüğe)
| Nerede | Ne yapılır |
|---|---|
| **Her karede yinelenen iş** | Değişmeyen şey yeniden hesaplanmaz, yeniden çizilmez; yalnız değer değişince yapılır. Döngü içinde yeni nesne/dizi/işlev üretilmez, eskisi yeniden kullanılır |
| **Çizim** | Kımıldamayan parçalar birleştirilir; aynı parçadan çok varsa tek çizimle çoğaltılır (instancing); malzeme ve doku paylaşılır; görünmeyen çizilmez; gölge yalnız yer değişince hesaplanır; yavaş cihazda çözünürlük kendiliğinden düşer |
| **Hangi iş hangi donanımda** | Sonucu bir **sayı** olan iş (fizik, kural, kayıt) işlemcide; sonucu bir **görüntü** olan iş (ışık, dalga, desen) ekran kartında yapılır. Karta piksel değil birkaç sayı gönderilir; karttan geri okuma yapılmaz |
| **Açılış** | Yalnız ilk ekranın gerektirdiği yüklenir, kalanı açılınca hazırlanır; ağır hazırlık boş zamanda parça parça yapılır |
| **Boyut** | Resim, ses ve yazı tipi uygun boyuta indirilir; kullanılmayan kod ve yinelenen veri ayıklanır (kullanılmadığı aranarak doğrulanır) |
| **VRAM (ekran kartı belleği)** | Kapanan ekranın resimleri karttan silinir (son birkaç ekran kalabilir), art arda 20 ekran açılıp artmadığına bakılır; aynı bilgi iki kez tutulmaz (gölge haritası yalnız derinlik olarak); geçici yüzeyler gereken en küçük biçimde açılır; hep büyütülerek görünen resme küçük kopya (mipmap) üretilmez; arka planlardan kartta yalnız görünen durur |
| **Bellek** | Kapanan ekranın dokuları, dinleyicileri, zamanlayıcıları bırakılır; açıp kapatma 10 kez yinelenip bellek artışına bakılır |
| **Sayfa (DOM)** | Ölçme ve yazma ayrı toplanır; her karede yazı/HTML değiştirilmez; uzun liste parça parça kurulur |
| **Veri ve ağ** | Aynı veri bir kez istenir, saklanır; tekrar tekrar arama yerine tablo (Map) kullanılır; toplu okunur, toplu yazılır |

### 3. Senkronizasyon
- Programda **tek ana döngü** olur; bütün işler ona aşama olarak sırayla bağlanır: giriş → hesap → kamera → çizim → yazı. Ayrı döngüler ona taşınır.
- Hareket kare sayısına değil **geçen süreye** bağlıdır; hesap sabit küçük adımlarla yapılır, uzun aradan sonra adım sınırlanır.
- Sıra bekleyen işler (yükleme, ses, kayıt) söz (Promise) ile sıraya konur; ekran kapanınca iptal edilir. Aynı veriye iki yerden yazılmaz.

### 4. Kod düzeni (nesneye yönelik)
- **Soyut sınıf (abstract) ve arayüz (interface):** ortak iş üst sınıfta durur; alt sınıfın yazması gereken işlevler bellidir, eksikse açılışta bildirilir. JavaScript'te: üst sınıfın kurucusunda `new.target` ve zorunlu işlev denetimi.
- **Kalıtım:** yalnız gerçekten "bir çeşididir" ilişkisi varsa; değilse parça olarak eklenir.
- **Kapsülleme:** iç durum gizlidir (`#alan`); dışarıya yalnız gereken açılır.
- **get / set:** değer değişince iş yapılacaksa `set` içinde yapılır (aynı değer gelirse hiçbir şey yapılmaz: hızın da kaynağıdır); hesaplanan değer `get` ile verilir.
- Bir iş tek yerde yönetilir (motor/modül); kopyalanmış kod oraya toplanır.
- Çalışan ve zaten sade olan kod, yalnız sınıfa benzesin diye değiştirilmez. Saniyede binlerce kez çalışan iç döngüye fazladan katman konmaz.

### 5. Grafik motoru (programda varsa)
Işık, malzeme, gölge, çözünürlük tek motorda toplanır; 2. adımdaki çizim kuralları orada uygulanır. Eski ve yeni görüntü üst üste konup karşılaştırılır; fark yalnız beklenen yerde olmalıdır.

### 6. Doğrula (her adımdan sonra)
1. Programın kendi testleri/denetimi çalıştırılır; yoksa bütün ekranlar açılıp hata aranır.
2. Aynı ölçüm yinelenir: `node …/olc.js sayfa.html sonra`, ardından `node …/olc.js --fark once sonra`.
3. Kazanç getirmeyen ya da görünüşü/sonucu değiştiren adım **geri alınır**.
4. Paket sürümleri (tablet dosyası, ZIP…) yenilenir; projenin yayın düzenine göre kaydedilir.

## Rapor
Kısa bir tablo: ölçülen şey, önce, sonra. Ardından ne değişti (en çok 5 madde), neye bilerek dokunulmadı, kullanıcının karar vermesi gereken bir şey varsa o. Ölçülmeyen kazanç yazılmaz; deneme gerçek tablette değil bilgisayarda yapıldıysa söylenir.
