# 🇹🇷 DİL KURALI (her oturumda)

Kullanıcı İngilizce bilmiyor. Bütün açıklamalar, ara bilgilendirmeler, sorular, raporlar, plan yazıları ve komut açıklamaları (Bash `description` dahil) **Türkçe** yazılır. Kod içi yorumlar da Türkçedir. İngilizce terim gerekirse yanında Türkçe karşılığı verilir.


# ⛔ ELEVENLABS KURALI (EN ÖNEMLİ KURAL — her şeyin önünde gelir)

Kullanıcının ElevenLabs kredisi sınırlıdır (aylık 30.000). Daha önce bir oturum izinsiz ~15.250 kredi harcadı. Bu yüzden:

1. Kullanıcı açıkça istemeden **hiçbir ElevenLabs aracı çağrılmaz**: ses, video, görsel, müzik, ses tasarımı, yazıya dökme, maliyet tahmini (`estimate_only`) dahil — HİÇBİRİ.
2. Kullanıcı isterse bile üretimden önce **İKİ AYRI ONAY** alınır:
   - **ONAY 1:** Ne üretileceği (metin/ses/model) ve tahmini kredi tutarı yazılır, "ONAY 1: Bu üretimi onaylıyor musunuz?" diye sorulur. Kullanıcının cevabı beklenir.
   - **ONAY 2:** Onay 1 gelince ayrı bir mesajla tekrar "ONAY 2: Emin misiniz? X kredi harcanacak." diye sorulur. Kullanıcının cevabı beklenir.
   - İki onay da açıkça "evet/onaylıyorum" ise **tek** üretim yapılır (`generations_count: 1`). Biri eksikse hiçbir şey yapılmaz.
3. Onay başka bir üretime taşınmaz: her yeni üretim için Onay 1 + Onay 2 baştan alınır.
4. Kullanıcı "video yap", "ses lazım" gibi genel bir şey söylerse bu ONAY DEĞİLDİR; önce ne istediği sorulur.
5. Seslendirme gerekirse önce kredisiz yol önerilir (kullanıcı kendi sesini mp3 olarak gönderir).
6. **SESLENDİRME HER ZAMAN EN SON yapılır** ve yalnızca kullanıcı "seslendirme yap" dediğinde başlar. Önce görüntü/animasyon/video seslendirmesiz bitirilir ve onaylanır; seslendirme metni bile kullanıcı istemeden yazılmaz ve önerilmez.


# ⚛️ FİZİK KURALLARINA BİREBİR UYUM (zorunlu)

Şu oturumlarda/çalışmalarda **kesinlikle** uygulanır: TYT soru video, konu video, popüler fizik videoları, sınav videosu, animasyon programı, soru çözüm oluşturucu 1-2, konu anlatımı fasikül, hap video, soru bankası, fizik oyunları. (Diğer oturumlarda gerekmez.)

1. Her animasyon, soru, çözüm, görsel ve ok fizik yasalarıyla **birebir** uyumlu olur. Her iş bitince ve her yeni soru/sahne eklenince şu kontrol yapılır:
   - **Kuvvet okları:** yön, uygulama noktası (cismin üzerinde) ve büyüklük oranı doğru. Ağırlık (mg) her zaman düşey aşağı.
   - **Tepki kuvveti (N):** yüzeye dik ve yüzeyden cisme doğrudur. mg'nin zıttı olmak zorunda DEĞİLDİR (ör. döngünün ya da kovanın tepesinde ray/kova tabanı cismin üstünde olduğu için N AŞAĞI, mg ile aynı yöndedir). N ile mg etki-tepki çifti değildir.
   - **Hız** teğet; **ivme** merkezcil (a_m) ve teğetsel (a_t) bileşen olarak ayrı gösterilir; hız büyüklüğü değişiyorsa yalnız merkezcil ok "a" diye etiketlenmez.
   - **Ok uzunlukları:** aynı tür nicelikler (kuvvet–kuvvet, ivme–ivme, hız–hız) gerçek oranla çizilir.
   - Enerji/momentum korunumu, birimler, sayısal sonuçlar, süreler ve ölçek birbiriyle tutarlıdır.
   - Fiziksel olarak imkânsız durum çizilmez (havada asılı cisim, kuvvetsiz yavaşlayan/duran cisim, tepede durmuş su dolu kova vb.). Anlatım için gerekiyorsa açıkça "görüntü donduruldu / yavaş çekim / fren" diye belirtilir.
2. Kullanıcı fiziksel olarak yanlış bir değişiklik isterse yapılmadan önce nedeni kibarca açıklanır ve doğru hali önerilir.
3. **Fizik oyunları:** Yeni soru gelince o sorunun görselleri öne çıkarılır (ilgili ok ve etiketler parlar, sorulan nicelik "x = ?" etiketiyle gösterilir, diğerleri sönükleşir).
4. **Fizik oyunları — Notlar (hatırlatıcı):** Notlar hem BİLGİYİ hem soruyu çözdürecek FORMÜLLERİ içerir (formüller `konular/formuller.js` Formül Kütüphanesi + çözümdeki sarı çerçeveli formüllerden; sayı içermez, cevabı ele vermez). Ayrıca: Her soruya bir "Notlar" (neden böyle?) açıklaması yazılır ve ekranda küçük bir **Notlar** düğmesiyle açılır: o sorudaki kuvvetlerin (N, mg, F, sürtünme…), hız ve ivmenin yönleri ve NEDEN öyle oldukları, sık yapılan yanlışlar (ör. "N her zaman mg'nin tersi değildir") anlatılır; gerekirse gerçek oranlı küçük çizim eklenir.
5. **Fizik oyunları — Kaydırma:** Çözüm ve not kutuları taşarsa fare tekerleği, dokunma ve yanda tutup sürüklenen kaydırma çubuğuyla aşağı-yukarı kaydırılabilir olur (▲/▼ ok düğmeleri KULLANILMAZ). Devam/Bitir düğmeleri kutunun altında sabit şeritte durur, ekranın altında kalmaz.
6. **Soruda ipucu verilmez (bütün soru/oyun/videolarda):** Soru metni cevabı ele veren sıfat içermez ("yavaş/hızlı çevirirsek", "tamamen teğet olan…" gibi). Bunun yerine sayısal değer verilir ("tepeden v = 2 m/s ile geçerse"); "yavaş/hızlı" yorumu yalnızca çözümde/cevapta söylenir. Cevaptan önceki alt yazı ve düğme yazıları da ipucu vermez.
7. **Birden fazla çözüm yolu** olan sorularda çözüm "1. YOL", "2. YOL" başlıklarıyla ayrı ayrı yazılır (ör. a = v²/r ve a = ω²·r; T = 2πr/v ve T = 2π/ω).
8. **Fizik oyunları — Yıldız:** Her soru 1 yıldızdır (ilk denemede doğru cevap); menüde yıldızlar gösterilir ve onaylı "Yıldızları sıfırla" düğmesi bulunur.
9. **Yazım (bütün oyun/video/notlarda):** Kesirler bilgisayar dili gibi "1/2", "v²/r" diye yazılmaz; el yazısındaki gibi üstte pay, çizgi, altta payda (bölü çizgili) yazılır. Formüller köşeleri yuvarlatılmış **sarı çerçeve** içinde gösterilir. Notlarda her not birbirinden çizgiyle ayrılır.
10. **Taşma olmaz:** Alt yazı, üst bant, kart ve kutulardaki yazılar taşmaz; gerekirse yazı küçültülür, kısaltılır ya da kaydırma eklenir. Her değişiklikten sonra ekran görüntüsüyle kontrol edilir.
11. **Fizik oyunları tek programdır:** `oyunlar/fizik_oyunlari/index.html`. Ana menüde TYT ve AYT sekmeleri, konular ders sırasıyla yanları yuvarlak düğmeler; düğmenin sonunda hazırsa **yeşil**, değilse **kırmızı** daire. Yeni bir konunun oyunu ayrı program yapılmaz; bu programa eklenir (`KONULAR` listesi + `HAZIR` kaydı) ve düğmesi yeşile döner. Her güncellemeden sonra tablet için tek dosya sürümü (`oyunlar/fizik_oyunlari_tablet.html`, `oyunlar/araclar/tek_dosya.py` ile) ve ZIP de yenilenir.
12. **Gerçekçi cisimler (bütün oyun/video/animasyonlarda):** Sahnedeki her cisim temsil ettiği şeye benzer: pil pile, ampul ampule, araba arabaya, tren trene, uçak uçağa, yol yola, insan insana (kurşun asker gibi), kamera, lazer, tuş, terazi, ocak, mum, göz, metal küre, içi boş küre (Faraday kabı), elektroskop vb. Üzerine yazı yazılmış düz kutu/top kullanılmaz. Modeller hafif olur (az parça, düşük çözünürlük, dosya boyutunu şişirmez) ama gerçeğini andırır. Fizik oyunlarında hazır modeller `konular/kit.js` içindedir (`FZ.pil`, `FZ.ampul`, `FZ.insan`, `FZ.tren`, `FZ.ray`, `FZ.ucak`, `FZ.yol`, `FZ.araba`, `FZ.kamera`, `FZ.tus`, `FZ.lazerCihazi`, `FZ.metalTop`, `FZ.yalitkanAyak`, `FZ.mum`, `FZ.goz`, `FZ.ocak`, `FZ.terazi`, `FZ.agirlik`, `FZ.fener`, `FZ.gokada`, `FZ.dambil`, `FZ.kayik`, `FZ.iskele`; malzeme: `FZ.celik()` parlak çelik (yaylar), `FZ.ahsapla(m)` tahta kutu); yeni cisim gerekiyorsa aynı tarzda kit'e eklenir. **Her yeni cisim/düzenek tasarlanmadan önce internette gerçek fotoğrafları ve ürün açıklamaları incelenir, tasarım ona göre yapılır; kullanıcı fotoğraf gönderirse o fotoğraf esas alınır.**
13. **Renk ve yazım:** Devrede hareket eden elektronlar ve elektrik akımı kırmızı gösterilir. Elektrostatikte kitaplardaki gibi **(+) yük kırmızı, (−) yük mavi**; mıknatısta **N kırmızı, S mavi**. Mavi soluk kalmasın: canlı koyu mavi (0x1d4ed8) kullanılır, küreler yalnız ışıma ile değil gerçek renkle boyanır. Üs ve indisler (R², I₁) harfin içine girmez; yazılar iç içe geçmez.
14. **Konu anlatımında Verilenler ve Notlar boş kalmaz:** Verilenler kutusunda o ana kadarki formüller, Notlar'da kartın açıklaması (ne, neden öyle) ve formüller yer alır.


# 🏹 VEKTÖR OKU MODÜLÜ (bütün oklar tek yerden)

Fizik oyunlarındaki bütün vektör okları (kuvvet, hız, ivme, alan…) `oyunlar/fizik_oyunlari/konular/vektor_oku.js` içindeki **VektorOku** sınıfından (`VEKTOR` / `FZ.VEKTOR`) üretilir; `arrow()`, `setArrow()`, `FZ.ok()` bu modülü kullanır. Onaylanan tasarım (**D**): okçuluk oku gibi **saydam ince sap** (arkadaki cisim görünür) + **ince, uzun, parlak uç** (yön ilk bakışta anlaşılır); okun toplam boyu vektörün büyüklüğüne eşittir (gerçek oran). Ok görünümü değişecekse yalnız bu dosya değişir; konu dosyalarında elle koni/silindir ok yapılmaz.


# 💡 LED ROTA MODÜLÜ (yalnız Fizik Oyunları programı — bütün rotalar ve izler tek yerden)

Fizik oyunlarında hareket eden cismin rotası ve arkasında bıraktığı iz (kayığın yolu, atış yörüngesi, çembersel yol, yörünge, ışığın yolu, roketin yolu…) **her modda** (Konu anlatımı, Soru çözümü, Laboratuvar, Hikâye, Sistemi yorumla) `oyunlar/fizik_oyunlari/konular/led_rota.js` içindeki **LedRota** sınıfından (`FZ.LEDROTA`, `FZ.ledRota(g, { renk, en })`) üretilir; çizgi, sönük top ya da nokta nokta iz kullanılmaz. Onaylanan tasarım: yol boyunca dizilmiş **üç boyutlu ışıklı oklar**; arkası **yarım top gibi bombeli**, öne doğru **koni gibi sivrilir**; ışın kılıcı gibi **ortası bembeyaz, kenarları ve halesi okun renginde** parlar; ışık gidiş yönünde sırayla akar. Her rota kendi rengini verir (gri/siyah renk verilmez); ok biçimi ve parlaklık her yerde aynıdır. Okların arası **kullanıcı ayarıdır**: ok boyunun 1–20 katı (varsayılan 3), yalnız Ayarlar ekranında “Okların arası” kaydırıcısı (🔊 panelinde yalnız ses bulunur) (`LEDROTA.araAyar(kat)`, kayıt `ch_okAra`); konu dosyalarında aralık verilmez. Kullanım: `r.ciz(noktalar)` ya da `FZ.setLine(r, noktalar)` (eşit aralıklı), `r.diz(noktalar, uc)` (3 kat ayarında her uc. noktaya bir ok: eşit zaman aralıklı iz, atış gibi), `r.ayarla(A, B)` (düz yol), `FZ.izBirak(grup, cisim, P, { renk, en })` / `FZ.izSil(cisim)` (hareket eden cismin arkasında iz), `r.yokEt()`. Görünüm değişecekse yalnız bu dosya değişir. (İp, tel, eksen, ölçü çizgisi, optik ışın, grafik eğrileri ve hava masasının kâğıttaki kıvılcım noktaları rota değildir, bu modülle çizilmez.)


# 🤖 AJAN SİSTEMİ (aç / kapa)

Bu projede 4 yardımcı ajan vardır (tanımlar ve çalışma kuralları: `.claude/ajanlar/AJANLAR.md`):
1. Sahne–soru–konu uyumu · 2. Grafik ve görsel gerçekçilik · 3. ÖSYM uyumu · 4. Fizik yasaları ve vektörler.

- Kullanıcı **"ajanlar açık"** yazınca açılır, **"ajanlar kapalı"** yazınca kapanır. Durum `.claude/ajanlar/durum.txt` dosyasındadır; her mesajda UserPromptSubmit hook'u durumu bildirir. **Varsayılan: KAPALI.**
- **KAPALI iken** hiçbir ajan başlatılmaz, devam ettirilmez, iş verilmez; çalışan ajan varsa durdurulur. İşi ana oturum yapar (kullanıcının kullanım hakkı boşa harcanmaz).
- **AÇIK iken** ana oturum işleri ilgili ajanlara dağıtır; ajanlar ayrı worktree'de çalışır, push etmez, tablet/ZIP üretmez; ana oturum birleştirir, test eder, yayınlar.


# 🔊 SES (yalnız Fizik Oyunları programı)

Ses motoru `index.html`'de "SES" bölümündedir (`tone`, `noise`, `SFX`, `loopSnd`); yalnız tarayıcıda üretilen efektlerdir. Tablet hoparlörü 100 Hz altını veremez: her efektte 150 Hz üstü bileşen bulunur. Genel yükseltme `SES_GUC`, patlamayı önleyen sınırlayıcı arkasındadır. `loopSnd` sesleri motor yenilenince kendiliğinden yeniden bağlanır. "Dene" motoru her basışta yeniden kurar, çıkışı ölçer ve sonucu yazar.


# 🎬 AKIŞ MOTORU (sahne akışı tek yerden)

Fizik oyunlarında bütün **sahne akışı** `oyunlar/fizik_oyunlari/konular/akis.js` içindeki **Akış Motoru** (`FZ.AKIS`) ile yönetilir. Kullanıcı "akış motoru" dediğinde değişiklik bu dosyada yapılır; konu dosyalarına tek tek dokunulmaz.

- **⛔ BOŞ SAHNE YOK (ilke):** Cisim aynı yerde duracaksa araya sahne kurulmaz; sahne yalnız bir şey hareket edecekse kurulur. Motor bunu kendisi ölçer (kameranın gördüğü hareket + sahne değişkenlerinin değişmesi): hareketsiz soru öncesi/sonrası aşaması, hareketsiz bekleme (`wait`) adımı ve arkasından hareket gelmeyen "Başlat/Devam" ara düğmesi gösterilmeden geçilir. Yeni sahne/soru yazarken de boş bekleme ve işlevsiz düğme adımı eklenmez.
- Her soru şu sırayla akar: **SORU ÖNCESİ ANİMASYONU** (soru hazırlanırken oynayan hareket: sorudan önceki hareketli adımlar + sorunun kendi hikâyesi; kamera hareket eden cismi izler, sorunun anına gelince sahne durur) → **SORU** (donmuş sahnede soru) → **SORU SONRASI ANİMASYONU** (cevaptan sonra cisim hareket edip varış noktasına ulaşır; cevaptan sonra gelen hareketli adımlar da buna dahildir) → bitince sağ altta **"Diğer soruya geç ▶"** (son soruda "Görevi bitir ✓"); öğretmen basmadan sonraki adıma geçilmez. Soru sonrası hareket yoksa Devam doğrudan sonraki soruya geçer.
- Sağ altta **"Sahneyi geç ⏭"** düğmesi vardır (soru öncesinde doğrudan soruya; soru sonrasında animasyonu anında sonuna sarar ve "Diğer soruya geç"i gösterir; soruyu atlamaz).
- **Tekrar:** Soru kartında **"↺ Animasyonu tekrarla"** soru öncesi animasyonunu baştan oynatır, sahne yine soru anında durur ve soru geri gelir. "Diğer soruya geç"in üstündeki **"↺ Animasyonu tekrarla"** soru sonrası animasyonunu yeniden oynatır. Animasyon yoksa düğme görünmez.
- **Önceki / Sonraki** (üst bant): hedef sorunun en başına, soru öncesi animasyonunun başına gider ve animasyon oynar.
- Aynı olay üzerine ardışık birden çok soru varsa her soru için sahne **baştan oynatılır**.
- **Kamera takibi** otomatiktir (sahnede en hızlı hareket eden cisim); sahne isterse `takip: (S, nes) => Vector3` ile izlenecek noktayı kendisi verir.
- **Kamera durumları** (bütün konularda, örneklerde ve Sistemi Yorumla'da; `FZ.AKIS.kamMod`, `AKIS.kamDurum(m)`): **🎯 Odakla** (`odak`, varsayılan, F tuşu) hareket eden cismi izler; **⌖ Ortala** (`genel`, O tuşu) görünen bütün cisimleri kadraja sığdırır, cisim hareket etse de sahnenin tamamı görünür kalır; **Serbest** (`serbest`) kullanıcı kamerayı elle çevirince/yaklaştırınca/kaydırınca başlar, kamera bıraktığı yerde kalır ve sahne kamerayı kaydırmaz (`camGoal` yalnız Odakla'da çalışır). Yeni görevde Odakla'ya dönülür. Programın içindeki eski sahneler de (`takipFn` olmayanlar) Ortala/Serbest'e bağlıdır.
- Soru ayarı (isteğe bağlı): `q.hikaye = { sure }` / `q.durT` (öncesi süresi, 0 = hikâye yok), `q.sure` (sonrası en fazla), `q.canlandir(S, M)` (özel canlandırma).


# 🛡️ GÜVENLİK (yalnız Fizik Oyunları programı — Kritik'teki sistemin aynısı)

Şifre, cihaz kaydı ve CROW karga ekranı `oyunlar/fizik_oyunlari/konular/guvenlik.js` dosyasındadır (kaynak: Kritik Kazanım Takip `app.js` "CİHAZ KAYDI (sürüm 2)"). Değişiklik yalnız burada yapılır; `index.html`'de yalnız ekran bağlantıları vardır.
- Şifre PBKDF2-SHA256 (200 000 tekrar) özetiyle denetlenir; düz yazı hiçbir yerde durmaz. İlk girişte "Bu cihaz kaydedilsin mi?" sorulur.
- Kayıt başka cihazda bulunursa doğru şifrede ya da 3. yanlış denemede oyun kayıtları o cihazda silinir ve yalnız CROW görünür. Doğru cihazda sürücü/tarayıcı güncellemesi kilitlemez (ikinci özet: cihaz anahtarı).
- **Dosya kilidi** (isteğe bağlı ek): `python3 oyunlar/araclar/cihaz_ekle.py KOD` ile IZIN listesine cihaz eklenince dosya yalnız o cihazlarda açılır. Liste boşken kapalıdır. Sonra tablet dosyası ve ZIP yenilenir.


# 🖥️ GRAFİK MOTORU, ÇEVRE, GÖK (yalnız Fizik Oyunları programı)

- `konular/grafik.js`: ışık, malzeme, yansıma, ton, kenar yumuşatma. Görünüm değişecekse yalnız burası değişir.
- **🎮 Kamera sistemi** `grafik.js` içindeki `GRAFIK.KAMERA`dadır ve **bütün sahnelerde aynıdır**. Alt çubukta Odakla/Ortala diye ayrı düğme yoktur; tek **kamera seçici** vardır: **◀ kamera adı ▶** (altındaki noktalar kaç kamera olduğunu gösterir). Her sahnede **Odakla** ve **Ortala** seçilebilen iki kameradır (`HAZIR` listesi); sahne kendi kamerasını `kamListe()` ile ekler (`[{ id, ad }]`) ve `kamOzel(id, …)` ile uygular. Kullanıcı kamerayı elle çevirince ad sönükleşir, ada dokununca seçili kamera geri gelir. **Hız** da aynı biçimde **◀ 1× ▶** seçicidir (`HIZLAR`, `hizSec`). Alt çubuğa yeni seçim eklenirse yan yana düğme değil, bu seçici biçimi (`.sec`) kullanılır.
- **Görünüşler:** `GRAFIK.KAMERA.birinci` cismin/kişinin **gözünden** gösterir (sürükleyince baş döner), `ucuncu` oyunlardaki gibi cismi **arkasından ve üstünden** izler (sürükleyince çevresinde döner, yaklaştırılır). Kullanıcı istemeden başka sahneye uygulanmaz.
- **🎥 Kamera modülü** (`konular/kamera_modul.js`, `FZ.KAMERAMODUL.ekle(TUR, {…})`): 1. şahıs ve 3. şahıs kamerası laboratuvarda dolaptan alınıp taşıtın üstüne takılan **sayılı malzemedir**: masada toplam **1 tane** bulunur, biri çıkarılıp dolaba atılmadan öbürü alınamaz. Her vagona takılabilir (önde, ortada, arkada); hangi vagona bırakılırsa onda kalır, vagon ayrılınca onunla gider, görüntü o vagondan alınır. Kamera seçiciye **1. Şahıs** / **3. Şahıs** adıyla ayrı bir kamera olarak eklenir; çıkarılınca listeden düşer. Şu an yalnız hız treni masasında vardır. Sayılı başka malzeme gerekirse `serbest.js`'teki `adet(E)` ve `engel(E)` kullanılır.
- `konular/cevre.js`: sahneye uygun gerçekçi ortam (`group.userData.cevre = 'uzay' | 'lab' | 'sinif' | 'pist' | 'lunapark' …`). Ortam gerçek ölçülüdür; sahnedeki tahta/grafik odanın duvar tahtasıdır, arkada ikinci tahta olmaz; benzer sahneler aynı ortamı paylaşır.
- `konular/gok.js`: Güneş, Dünya, gezegen, uydu, kara delik.
- **Tek tip modeller:** araba, roket, gemi, kayık, hız treni her sahnede kit'teki aynı modeldir. Top iki rayın ortasından yuvarlanır. Tel pile, anahtara ve lambaya kopuksuz bağlanır. El fenerinin kaidesi vardır (`FZ.fener(g, renk, { kaide, kol })`).
- Fizik hesabı işlemcide, yalnız görsel hareket ekran kartında yapılır.
- **Hız** (derleme, gölge, kademe, birleştirme) artık `konular/hiz.js` içindedir: aşağıdaki **ÇEKİRDEK ve HIZ MOTORU** bölümüne bakın.


# 🧱 ÇEKİRDEK ve HIZ MOTORU (yalnız Fizik Oyunları programı — her yeni şey bu temele kurulur)

Program nesneye yönelik üç sınıf üzerine kuruludur (`konular/cekirdek.js`). Yeni eklenen hiçbir şey bu temelin dışında yazılmaz:
- **`Sahne`**: ekranda açılan her şeyin (konu anlatımı, hikâye, laboratuvar, sistemi yorumla, soru) temeli. `FZ.sahne({ kur(g), S0, tick(S, dt, nes), cam, plate … })` ile kurulur, `FZ.ders` / `FZ.gorev` ondan kart üretir. Hız, gölge, kamera, ortam ve hata koruması kendiliğinden gelir.
- **`Motor`**: bir işi tek yerden yöneten parça (hız, akış…). Yeni motor `class X extends Motor` olarak yazılır, `konular/sistem.js` listesine bir satır eklenir; sahne açılınca `sahneOnce(M)` / `sahneAc(M, cam)` kancaları sırayla çağrılır. Zorunlu işlevi eksik motor açılışta bildirilir.
- **`Sistem`** (`SISTEM`): motor listesi ve ana döngü. Her karede yapılacak yeni iş `SISTEM.asama('ad', k => {…}, 'şu aşamadan önce')` ile eklenir; ayrı `requestAnimationFrame` döngüsü açılmaz. Bir aşamadaki hata öbürlerini durdurmaz. `SISTEM.rapor()` aşamaların süresini gösterir.

**⚡ Hız motoru** (`konular/hiz.js`, `HizMotoru` sınıfı, `HIZ`): hızla ilgili değişiklik yalnız burada yapılır.
- *Kendiliğinden:* sahne açılırken malzemeler arka planda derlenir; gölge yalnız gölge düşüren cisim değişince çizilir; yavaş cihazda çözünürlük düşer.
- *Konu dosyasında kullanılacaklar:* birbirine göre kımıldamayan çok parçalı dekor **`FZ.sabit(grup)`** ile işaretlenir (içinde oynayan parçaya `userData.oynar = true`), sahne açılırken tek parçaya toplanır; hemen birleştirmek için `HIZ.birlestir(kap, liste)`, iç içe gruplarıyla `HIZ.duzle(kap)`. Aynı parçadan çok varsa `InstancedMesh`. Ağır hesap `HIZ.bosta(function* () {…})`, ekran kartından okuma `HIZ.oku(…)`, sayfa ölçümü `HIZ.seyrek(kaç, iş)` ile yapılır. Çizim yalnız `HIZ.ciz(cam)`'dadır.
- *Sınır:* bir sahne en çok 250 çizim, 200 000 üçgen, 250 gölge düşüren parça (`HizMotoru.SINIR`).
- **Denetim (her yeni sahne/model/motordan sonra):** `seq 0 11 | xargs -P4 -I{} node oyunlar/araclar/denetim.js {} 12` bütün kartları açar; hata, sınır aşımı ve kural dışı kod varsa yazar. Temiz çıkmadan yayınlanmaz. Hız değişikliğinden sonra eski ve yeni görüntü üst üste konup karşılaştırılır.

**🔧 Donanım motoru** (`konular/donanim.js`, `DonanimMotoru`, `DONANIM`): hangi iş hangi donanımda çalışır, tek yerden. **İlke: sonucu bir SAYI olan iş işlemcide, sonucu bir GÖRÜNTÜ olan iş ekran kartında yapılır.**
- *İşlemci:* bütün fizik yasaları (kuvvet, çarpışma, devre, ip, dalga denklemi), kamera, akış, bulmaca, yazılar. Ekran kartından değer okunup fizikte kullanılmaz.
- *Ekran kartı:* ışık, gölge, malzeme, dalga yüzeyi, girişim deseni, LED rota akışı, lazer halesi, gök cisimleri. İşlemci karta nokta ya da piksel listesi değil, yalnız birkaç sayı (dalga boyu, evre…) gönderir.
- *Bir kez:* resim, eğri, boru, birleştirme sahne açılırken ya da değer değişince yapılır; her karede yeniden kurulmaz.
- *Araçlar:* `DONANIM.yuzey(cisim, deger, 'float Y(vec2 p) {…}')` yüzeyi kartta eğer, `DONANIM.boya(cisim, deger, 'vec3 R(vec2 u) {…}')` yüzeyi kartta boyar, `DONANIM.evre(açı)`, `DONANIM.degisti(nesne, ad, …değer)`; tablo `DONANIM.tablo()`.
- *Sınır* (`DonanimMotoru.SINIR`, `denetim.js` ölçer): bir karede işlemci 2 ms, karta giden nokta verisi 40 KB, resim verisi 150 KB.


# 🧍 İNSAN MODELİ (yalnız Fizik Oyunları programı — bütün insanlar tek yerden)

Bütün insanlar (ayakta duran, vagon yolcusu, kürekçi, kalabalık) `konular/insan.js` içindeki **INSAN**'dan çıkar; konu dosyasında elle insan çizilmez. Onaylanan yön: gerçekçi yetişkin yüzü **değil** (kullanıcı "öcü gibi" dedi), **sevimli çizgi film insanı**: boy 4,5 baş, yuvarlak yüz, yüksek alın, orta çizginin altında iri ve iki parıltılı gözler, küçük düğme burun, pembe dolgun yanak, kalkık kaş, gülümseme; ten temiz, gölgesiz. Kullanım: `FZ.insan(g, renk, boy)`, `FZ.kiz(g, renk, boy)`, `FZ.koluUzat(insan, 0 | 1, nokta)` (kol dirsekten bükülür, eli noktaya değer), hiç kımıldamayan için `INSAN.heykel(renk, kız mı)`, oturan için `INSAN.oturan({…})`. Hepsi tek malzeme ve tek resim kullanır; ayrı malzeme verilmez.


# 🧭 KONU MODLARI (yalnız Fizik Oyunları programı)

Her konuda 5 düğme vardır: **Konu anlatımı · Hikâye (hikâyesi yazılmış konularda açık, ötekilerde pasif) · Laboratuvar · Sistemi yorumla · Soru çözümü**.
- **Laboratuvar (Tinkercad gibi serbest masa):** motor `konular/serbest.js` (`FZ.SERBEST`). Malzemeler sağdaki dolaptan sürüklenip bırakılır, sınırsız eklenir, dolaba geri atılınca kalkar; hiçbir işlem engellenmez, zorunlu sıra yoktur. Her deneyin dolabında **yalnız kendi malzemeleri**, ama her çeşidiyle bol bulunur.
  - **Föy (sol panel)** üniversite deney föyü düzenindedir: amaç, kuramsal bilgi, malzemeler, **Deneyin yapılışı**, ölçümlerin alınması, grafiğin çizilmesi, yapılacaklar, sonuç. Yalnız yol gösterir, kısıtlamaz. **Defter** (ölçüm çizelgesi, hesap sütunu) ve **Grafik** (eksen seçimi, 1/x, x²…, en uygun doğru) sekmeleri vardır.
  - **Ölçü aleti paneli:** masaya ölçü aleti konunca ekranda büyük göstergesi ve ÖLÇ düğmesi açılır; alet kalkınca kapanır. Gösterge **2 saniye basılı tutulunca** (yeşil çizgi dolar) yerinden kalkar, sürüklenip ekranın herhangi bir yerine **sabitlenir**; 📌 ile alttaki yerine döner. Yeri deneye göre saklanır (`ch_serbest`), bütün masalarda aynıdır. Bu sistem **grafik motorundadır**: `GRAFIK.GOSTERGE` (`grafik.js`; tutma süresi `TUTMA`).
  - Föy ve dolabın yanında tutup sürüklenen kaydırma çubuğu bulunur.
  - **Masalar** `s_*.js` dosyalarındadır: `s_mekanik`, `s_sivi`, `s_elektro`, `s_devre`, `s_alan`, `s_optik`; gerçek deney setleri `s_set`, `s_set2`, `s_set3`, `s_set4`. Yeni masa `SB.masa(kod, W)`, yeni deney `SB.deney(masa, sınav, konu, D)` ile eklenir; `SB.hazirla()` en son yüklenen dosyanın sonundadır.
  - **Gerçek deney setleri:** hava masası, hava rayı, Millikan, Franck–Hertz, Cavendish… ilgili konuda adı **"SET: …"** ile başlayan ayrı kutudur, kendi deneylerimizin **arkasına** ek olarak dizilir. Hangi setin hangi konuya konacağı gerçek ürün ve üniversite föyleri incelenerek belirlenir.
  - **🔗 Takma Motoru** (`konular/takma.js`, `FZ.TAKMA`): bütün laboratuvarda takma, koyma, bağlama ve çözme tek yerden. Işıklar normalde sönüktür; malzeme ya da ip **1 saniye basılı tutulunca** yanar, sürüklerken yanık kalır, **el çekilince söner**. Tutulan yer parlayan **kırmızı nokta**, takılabilecek bütün noktalar yazılı **yeşil halka**, konabilecek yerin tamamı saydam **yeşil alan** olur; kırmızı nokta halkaya bırakılınca takılır, yoksa parça bırakıldığı yerde kalır. Tür yalnız `hedef(n, E)` yazar (bırakılırsa nereye takılır), halkaları motor kendisi bulur; `yersiz: true` zemine konmaz. İp/kablo ucu `E.ipUcu(...)` ile çözülür ve bağlanır; çözük kablo cihazı devreden ayırır. Takılma **iki yönlü ve sırasızdır** (cisim dinamometreye de, dinamometre cisme de götürülebilir). Görünüm değişecekse yalnız bu dosya değişir.
  - **⚖️ Çıldırma olmaz (fizik kararlılığı):** hiçbir masada parça titremez, kendi kendine hızlanmaz, iç içe geçmez; gösterge durup dururken oynamaz, bozuk sayı (NaN, 10⁻¹³⁶) yazmaz. Kurallar: net hareketi kalmayan düzenek dinlenmeye geçer; değme sırasında yavaş çarpma sekmez; konum düzeltmesi hız olarak kalmaz; sönüm yerçekiminden **önce** uygulanır (sonra uygulanırsa kuvvet eksik okunur); hesap adımı küçük tutulur ve kütleye/yıldıza yaklaştıkça küçülür; bölen sıfır olabilecek her ayar (ışık 0, direnç 0) denenir. Masa hesabı değişince bütün laboratuvarlar rastgele kurulumlarla (parça koy, tak, düğmelere bas, ayarları uca it, hızla sürükle) ölçülerek taranır ve sonuç elle hesaplanan değerle karşılaştırılır.
  - **Nasıl kullanılır?** (`konular/s_kullanim.js`): malzemeye dokununca açılan pencerede kullanımı yazar. Yeni malzeme eklenince buraya da satır eklenir; cevap yazılmaz.
  - Bilinmeyen (X) değer etikette "= ?" görünür. Rastgele seçilen X her açılışta değişebilir.
- **Sistemi yorumla:** `konular/yorum_motor.js`. Gözlem: ibreyle değiştir, gözle. Sistem: K/L/M verilir, öğretmen kalemle yorumlar, düğmeyle sonuç gösterilir. Soru yoktur.
- **Panel kuralı (Akış Motoru):** animasyon oynarken paneller kenarlara kayarak gizlenir, sahne tam ekran görünür; sahne bitince geri açılır. Tekrarda da aynıdır.
- **Cevap sızmaz:** soru cevaplanana kadar doğru cevabın değerini taşıyan sahne etiketi motor tarafından "= ?" yazılır (`cevapSakla`, index.html).
- **Devre hesabı:** `konular/tezgah.js` (düğüm denklemleri, LED, sigorta, kısa devre) ve `konular/tezgah_alan.js` ortak araçlardır; eski görevli tezgâh oyunları menüde gösterilmez, yerlerini serbest masalar almıştır.
- **Yıldız:** föydeki yapılacaklar ve sonuç tamamlandıkça deney 3 yıldıza kadar dolar.
- **Ekran döndürme kilidi:** `konular/ekran_kilidi.js` (`EKRANKILIT.bagla(düğme…)`). "Tam ekran" düğmesinin hemen yanındadır (ana menü, konu menüsü, oyun üst bandı). Değişiklik yalnız bu dosyada yapılır. İki katmanlıdır: önce tarayıcıdan kilit istenir; tablet bunu yok sayıp ekranı döndürürse program görüntüyü ters yönde çevirir, dokunma noktalarını da aynı açıyla düzeltir. Görüntü tablete göre yerinde kalır.
- **🏗️ Makara masası** (`konular/s_makara.js`, masa kodu `makara`): makara, ip, yük, dinamometre ve vinç **ayrı parçalardır**, hepsi birbirine serbestçe bağlanır. Makara çubuğa bırakılırsa sabit, ipin üstüne bırakılırsa hareketli olur; ip ucu makaraya bırakılırsa ip makaradan geçer; iki ip ucu birbirine eklenir; hazır düzenekler de aynı parçalardan kurulur, sökülebilir. Düzenek için ayrı formül yazılmaz: ipler uzamayan, yalnız çeken bağlardır, bütün gerilmeler her adımda birlikte çözülür. İp çizgisi makaraya teğet gelir, ucu kancanın tam üstünde biter; arada boşluk kalmaz. **Titreme olmaz:** yük taşımayan boş makara ipe sürtünerek yerine oturur, makaralar iç içe geçmez, ipin dolanma yönü yalnız bağlantı değişince seçilir, sarım açısı hatırlanır, konum düzeltmesi hız olarak kalmaz. Çözücü değişirse karışık düzenekler (çok boş makaralı ip) kurulup hareketin sıfıra indiği ölçülür.

  - **🎢 Hız treni masası** (AYT Çembersel Hareket; `konular/pist.js` yalnız hesap, `konular/s_hiztreni.js` çizim, malzeme, kamera; masa kodu `hiztreni`): ray biçimi (tepe ve döngü yüksekliği ayarlı, klotoid döngü) ile vagon hareketi metre–kg–saniye ile hesaplanır; 1 birim = 2 m. Vagonlar birbirine takılıp ayrılır; çözülen vagonlar ayrı trendir, değen trenler kenetlenir (momentum korunur). **Kamera yalnız bu masada özeldir:** **⌖ Ortala** treni ortada tutup izler (ekran döndürülse de izleme sürer), **🎯 Odakla** yoldaki trenin öndeki vagonunu yakından izler; bir vagona **1. şahıs kamerası** takılırsa o vagonun **ön sol koltuğundaki yolcunun gözünden**, **3. şahıs kamerası** takılırsa o vagonun arkasından gösterir (ekranı sürüklemek başı çevirir); yolcu 9 m ilerideki raya bakar, yol hep görünür, görüşü kapatan ön yolcular ve kemerleri gizlenir. Özel kamera, tren o karede yerini aldıktan **sonra** hesaplanır (önce hesaplanırsa göz koltuğun içine girer, ekran kararır). Başka sahne kendi kamerasını isterse aynı yol kullanılır: sahneye `kamOzel(mod, dt, dokunuldu)` yazılır (`{ l, p }`, `GRAFIK.KAMERA.birinci({…})` ya da `GRAFIK.KAMERA.ucuncu({…})`). Pist hesabı değişince enerji korunumu, döngüyü aşma sınırı ve uç ayarlar Node'da ölçülür.


# 🤖 TENEKE MOTORU (yalnız Fizik Oyunları programı — deneyi robot gösterir)

Laboratuvardaki **120 deneyin hepsinde**, föyün **"Deneyin yapılışı"** bölümünün en üstünde **"Teneke göstersin"** tuşu vardır. Basılınca robot Teneke gelir, örnek düzeneği kendisi kurar, **1-2 örnek ölçüm** alır ve adım adım, **yalnız yazıyla** anlatır (video ve seslendirme yok).
- **Dosyalar:** `konular/teneke_anlatim.js` motor (`FZ.TENEKE`); `teneke_mek.js`, `teneke_elk.js`, `teneke_set.js` deneylerin adımları: `T.ekle('KOD1 KOD2', [['Anlatım', async t => {…}], …])`. İşlemlerin listesi motor dosyasının başındadır.
- **Görünüş (onaylı, `kit_hikaye.js` `HK.teneke`; Hikâye'de de aynıdır):** kaplumbağa Vosvos farı gözler (çerçevesi ve öne çıkıntılı siperi **krom**; heyecan, sevinç, korkuda **iki kez selektör yapar**: `HK.selektor`), kafada tek araba anteni, **mavi-siyah ağız** (konuşunca cızırtılı ışık, susunca sakin çizgi), göğüste eski kazan basınç göstergesi, gri süpürge hortumu kollar (**sol: üçlü çengel, sağ: kerpeten**), altta beş tekerli amortisörlü döner sandalye ayağı.
- **Boy ve kol (onaylı):** Teneke'nin boyu **sabittir**, büyüyüp küçülmez. Kolu eski süpürge hortumudur (`HK.koruk`): kıvrım sayısı bellidir (`HK.KIVRIM`), uzarken yeni kıvrım eklenmez; **krom halkalar uzamaz**, yalnız aralarındaki kauçuk açılıp kapanır.
- **Konuşma:** çizgi roman **baloncuğunda** sözcük sözcük belirir (`#tgB`); düğmeler ve defter alttaki kutudadır (`#tgK`).
- **El:** Teneke malzemeyi uzayan koluyla dolaptaki gözünden alır, üçlü çengeliyle taşır, yerine bırakır. `t.al`, `t.tut`, `t.sil`, `t.uc`, `t.tel` bunu kendiliğinden yapar; görünüm yalnız `_kol`/`_kolKur` içinde değişir.
- **Ayrı canlandırma yapılmaz:** öğrencinin yaptığı işlemlerin aynısı gerçek hesapla yapılır. Öğrencinin masası kenara alınır, gösteri bitince (ya da kapatılınca) olduğu gibi geri gelir; gösteri yıldız ve föy işareti vermez.
- **Anlatım:** kısa (en çok 225 harf), cevabı söylemez; bilinmeyen (X) malzeme kullanılmaz; son adım "Siz …" diye öğrenciye bırakılır. Önceki, Duraklat, Sonraki, hız ve Kapat düğmeleri bulunur. Uzun beklemeler `t.sar(sn)` ile hızlı ileri sarılır.
- **Yeni deney eklenince** gösterisi de yazılır; yazılmayan deneyde tuş görünmez.


# 🪶 HAFİFLETME MODÜLÜ (bütün programlarda)

Kullanıcı **"hafifletme modülünü çalıştır / kullan"**, "sistemi hafiflet", "daha hafif yap", "hızlandır" dediğinde `.claude/skills/hafifletme/SKILL.md` okunur ve üzerinde çalışılan program ona göre hafifletilir: ölç → hafiflet → senkronizasyon → nesneye yönelik düzen (soyut sınıf, arayüz, kalıtım, kapsülleme, get/set) → grafik motoru → yeniden ölç. **Programın ana yapısı bozulmaz.** Fizik Oyunları'nda ayrıca ÇEKİRDEK, HIZ ve DONANIM kuralları geçerlidir.


# 📚 HİKÂYE MOTORU (yalnız Fizik Oyunları programı — bulmacalı serüvenler)

Hikâye modu, bulmaca çözdükçe ilerleyen, **başlangıcı, gelişmesi ve sonu olan** bir serüvendir. Akışı `konular/hikaye.js` içindeki **HikayeMotoru** (`FZ.HIKAYE`) yönetir; görüntü yine **aynı Grafik Motorundan** gelir, ayrı grafik sistemi kurulmaz.
- **Dosyalar:** `hikaye.js` motor (konuşma, kamera çekimi, yürüyüş, sürükle–yerleştir bulmaca, ipucu, çanta, günlük, yıldız, kayıt); `kit_hikaye.js` (`FZ.HK`) robot Teneke, ölçü aletleri, oda, pano, jeneratör, teleskop; `h_*.js` konunun hikâyesi. İlk hikâye `h_fizikgiris.js`: TYT Fizik Bilimine Giriş, **"Teneke ve Kayıp Profesör"** (6 bölüm).
- **Yeni hikâye:** `FZ.HIKAYE.ekle('TYT', 'Konu', { …, bolumler: [{ ad, oyna: async H => {…} }] })`. Bölüm, `H` ile sırayla yazılır: `H.oda`, `H.ac`, `H.soyle`, `H.kam`, `H.yuru`, `H.bulmaca`, `H.tasi`, `H.sayfa`, `H.parca`, `H.son`. Dosya `index.html`'de `sistem.js`'ten önce yüklenir; menü düğmesi kendiliğinden açılır.
- **⭐ Ana kahraman her hikâyede TENEKE'dir; programın maskotudur** (eski, biraz paslı, sakar, sevimli, cesur). Hikâye onunla açılır, görev ona verilir, yolu o gösterir, son işi o yapar ve övgüyü o alır. Çocuklar (INSAN) ve Profesör Deniz yardımcı karakterlerdir. Model her yerde aynı `HK.teneke`'dir (laboratuvar gösterisindeki); hikâyeye özel başka robot çizilmez. Kolunu uzatması için `H.kisi.teneke.uzat = 0 | 1` (bırakmak için `null`).
- **👧👦 Teneke her serüvene başka çocuklarla katılır (kullanıcı kuralı):** her hikâyenin kendi iki çocuğu vardır, hep **bir kız ve bir erkek** (bu düzen bozulmaz). Ece ile Can yalnız ilk hikâyededir; adlar ve görünüşler başka hikâyede yinelenmez. Yeni hikâye yazılınca `hikaye_ortak.js`'teki `HO.COCUK` listesine bir satır eklenir (ad, giysi rengi, görünüş, konuşma rengi). Görünüş: `INSAN.tanit(renk, kız mı, { ten, sac, bicim, gozluk, toka, etek })`; kız saçı `at | iki | orgu | topuz | kut`, erkek saçı `duz | kivir | dik`. Sahne kodunda kızın yeri `ece`, erkeğin yeri `can` kimliğiyle geçer; ekranda kendi adları yazar.
- **Kurallar:** çoktan seçmeli soru yoktur, nesneler sürüklenir; yanlışta oyun bitmez, Teneke nedenini düşündürür; ipucu kademelidir ve **cevabı söylemez**; konuşmalar yalnız yazıdır (**seslendirme yok**); konuşan kişilerin yüzü görünür; pano ve parçalar üst bandın, mesaj kutusunun arkasında kalmaz; bulmaca sürerken kamera kilitlidir. Yanlışsız çözülen her bulmaca 1 yıldızdır. Bölüm bitince ilerleme kaydedilir (`ch_hikaye`), "Kaldığım yerden devam" ile sürer.
- **🎲 Hikâyeler birbirine benzemez:** şimdilik her konuda **tek hikâye** vardır (sonradan eklenebilir). Her hikâyenin teması, mekânı ve oyunları farklıdır; aynı oyun kalıbı (pano, kaydırıcı ayarı) üst üste kullanılmaz. Oyun, o konuyu en iyi ne öğretiyorsa ona göre tasarlanır. İlk hikâye (`h_fizikgiris.js`) kullanıcı onayladığı için **değiştirilmez**. Yazılanlar: `h_tyt1–3.js` (TYT 2–10), `h_tyt_enerji.js` (Çılgın Makine), `h_ayt_cember.js` (Uyuyan Lunapark), `h_ayt_atis.js` (Zaman Makinesi: kale, top, surdan samana atlama), `h_ayt1–7.js` (öteki AYT konuları), `h_uni1–3.js` (üniversite), `h_sec1–2.js` (seçmeli). **51 konunun hepsinde hikâye vardır.**
- **🧰 Ortak hikâye araçları** (`konular/hikaye_ortak.js`, `FZ.HO`): `HO.bolum`, `HO.ekle`, `HO.konus`, `HO.dis`, `HO.kadraj(x, y0, y1, z, w)` (üst bant ve düğmeler arasına sığan kamera), `HO.ok`, `HO.ekran`, `HO.zaman` / `HO.zamanYolu` (zaman makinesi; başka konularda da kullanılabilir) ve **`HO.oyun(H, {…})`** canlı oyun: `dugme` (basılı tutulabilir, göstergeli), `tut` (parmakla sürükleme), `kare` (her karede gerçek hesap), `sonuc` (sarılınca son durum), `oto` (deneme betiği için kendi kendine çözüm).
- **🕹️ Canlı oyunlar** (`h_tyt_oyun.js`, `h_tyt_oyun2.js`, `FZ.HO.canli`): TYT hikâyelerindeki oyunlar buradadır; her biri farklı bir hareketle oynanır (sürükle, tam anında bas, basılı tut, ritim tut…).
- **🏞️ Tek ve gerçek mekân (kullanıcı kuralı):** Her hikâye baştan sona **tek, büyük ve gerçek ölçülü bir mekânda** geçer (lunapark, liman, fabrika, müze…). Sahneler soru sahneleri gibi parça parça kurulmaz: bütün bölümler aynı yerin ayrı köşeleridir, komşu köşeler arkada görünür, önceki bölümde çalıştırılan şey çalışmaya devam eder. Bölüm, mekânın genel görünüşünden o köşeye süzülen kamerayla açılır. Örnek: `konular/kit_lunapark.js` (`FZ.LUNAPARK.kur(g, d, { merkez, uyanik })`; hız treni laboratuvardakinin aynısıdır: `FZ.HIZPISTI`). Çok sayıdaki eş parça `LUNAPARK.Cogul` ile tek çizim olur; gölge yalnız önünde durulan köşede verilir (`H.golge(yarıçap, merkez)`).
- **⛔ GERÇEKÇİ İLERLEYİŞ (kullanıcı kuralı — yazılmış ve yazılacak BÜTÜN hikâyelerde geçerlidir):**
  - **Işınlanma yoktur.** Bir yerden başka bir yere nasıl gidildiği ekranda gösterilir: yürüyerek, kapıdan, merdivenden ya da o yere uygun araçla (deniz üssüne dalgıç aracı, gemiye kayık, kutba kar aracı, trene drezin…). Araca binilir, yol alınır, inilir. Zaman makinesi yalnız hikâyenin konusu oysa kullanılır ve çalışması gösterilir.
  - **Kimse birden belirmez, birden kaybolmaz.** Sonradan gelen kişi yürüyerek gelir (`HO.gel`); neden orada olduğu bir cümleyle söylenir.
  - **Süreklilik:** bir bölümde bırakılan eşya, açılan kapı, çalıştırılan alet sonraki bölümde öyledir. Yol üstünde duran şey yolu kapatmaz; duvarın, kapalı kapının, suyun içinden geçilmez.
  - **Yere uygunluk:** kutupta mont, bere, bot (`HO.kislik`); denizde uygun araç ve kuru üs. Eşyalar gerçek ölçülü, yerleri mantıklıdır; ölçü değiştirilmişse levhayla yazılır.
  - **Neden–sonuç:** her olayın nedeni hikâyede açıklanır; tehlikeli iş (yıldırım, yüksekten atlama) güvenli uzaklıktan yapılır ya da "gerçekte denemeyin" denir.
  - Her yeni hikâye bitince bölümler arasındaki geçişler tek tek izlenip bu maddelere göre denetlenir.
- **🚶 Yolculuk Motoru** (`konular/yolculuk.js`): bölüm açılınca önce mekânın genel görünüşü, sonra yolculuk (sağ üstte "Yolu geç ⏭"), sonra konuşma gelir. Hiçbir şey yazılmazsa kişiler önceki köşeden `ara` noktalarından yürür. `HO.yuru(H, [[x, z, y]…], {kim, hiz, kam})` sırayla yürütür (dik parça merdivendir), `HO.bin(H, araç, [[x, y, z]…], {sure, yolcu, kare})` araçla götürür, `HO.gel` yürüyerek getirir, `HO.oturt` araca oturtur; araçlar `HO.karAraci`, `HO.dalgic`. Bölüme özel yol `yol: async (H, o) => {…}` ile yazılır.
- **✍️ Kısa yazım** (`konular/hikaye_oyun.js`): AYT, üniversite ve seçmeli hikâyeler `HO.kisa({ ad, sayfa, kisi, kur, giris, oyun, sonra, bitis })` ile yazılır; yeni hikâye de böyle yazılır. Mekân `HO.salon({…})` (kapalı) ya da `HO.saha({…})` (açık hava); araçlar `HO.tahta`, `HO.eksen`, `HO.yuk`, `HO.topuz`, `HO.artiEksi`, `HO.takas` (sürükleyip yer değiştirme). Çocuk çifti hikâyenin `cocuk` alanına yazılır. **Canlı oyun:** `dene` yazılmaz (sürerken sürükleme kilitlidir); `bas` başlatır, `kare` oynatır, `c.sonuc(true | 'neden')` bitirir.
- **Mesaj:** bulmaca çözülünce önceki "yanlış" yazısı ekranda kalmaz (`H.hataSil`, motor kendisi çağırır).
- **🚶 Yürüyüş Motoru** (`konular/yuruyus.js`, `YURUYUS.adim(insan, { dt, yol, dik, kol })`): bütün insanların yürümesi, koşması, merdiven çıkması tek yerden. Topuk basar, basan ayak yerde kaymaz, bacak dizden bükülür, kollar çapraz sallanır; adım süreyle değil gidilen yolla ölçülür. Bacakları `INSAN.bacakAyir` ayırır. Yürüyüş değişecekse yalnız bu dosya değişir.
- **🏗️ Mekân Motoru** (`konular/mekan.js`): `HO.ekle(…, { mekan: { koseler, kur, genis, giris, ara, yol }, bolumler })`. `giris` ilk bölümde gelinen yer, `ara` bölüm başına yol noktalarıdır; `cozuk(o)` köşenin çözülmüş hâli, `dur(o)` uzaktan görünürken gizlenecekler; bina `HO.bina` (`solKapi` sol duvardaki kapı). Uzaktaki parçaya `golgesiz` verilir; her bölüm hız sınırının (250 çizim) altında kalır.
- **🖐 Teneke ellerini kullanır (kullanıcı kuralı):** Teneke'nin ayağı tekerlektir; pedal çevirmez, basmaz, tekmelemez. Çevirme, çekme, itme, basma işlerinin hepsini **elleriyle** yapar: `H.kisi.teneke.tut = [sol, sağ]` (her biri tutulacak dünya noktasını veren işlev ya da `null`); körüklü kol o noktaya uzanır (`HK.tenekeEl`). `H.dokun`'dan önce `H.kisi.teneke.uzat = 1` yazılırsa, dokununca eli o noktaya kendiliğinden değer; bunun için Teneke o noktanın yakınında durur.
- **🎬 Bölümler ve sarma:** Hikâye açılınca ve **Bölümler** düğmesiyle bölüm listesi gelir, her bölüme doğrudan gidilir. Üst bantta **⏪ Geri / İleri ⏩** bir durak geri ya da ileri sarar (durak: konuşma, mektup, sayfa, dokunma, bulmaca). Motor bölümü perde arkasında hızla yürütür (`FZ.HIKAYE.git(bölüm, durak)`); atlanan bulmaca çözülmüş görünür, yıldız vermez. Yeni bulmaca `H.tasi` kullanmıyorsa `sarildi`, sınırsız parçalı `tasi`'de `cozum` yazılır; her bölüm `ozet` içerir.


# 🧩 ŞEKİL, YAZIM VE SORU AYARI (yalnız Fizik Oyunları programı)

- **Şekil Motoru** (`konular/sekil.js` + `sekil_sorular.js`): sahnesi soruyu anlatmayan sorularda sorunun kendi şekli büyük tahtaya çizilir; tablo soruları `q.tablo` ile aynı tahtada büyük yazılır. Şekilde cevap yazmaz, sorulan "= ?" görünür.
- **Yazım Motoru** (`konular/yazim.js`): bütün kesirler üst–alt yazılır; birimler (m/s, g/cm³) kesre çevrilmez.
- **Soru Ayarı** (`konular/soru_ayar.js`): SIZINTI KURALI. Sahnenin hesapladığı, soruda ya da Verilenler'de verilmemiş her değer cevaplanana kadar etiketten silinir; sorulan nicelik "= ?" yazılır. Soruya özel istisna bu dosyadaki listeye eklenir: `gizle` (etiket/ok hiç görünmez), `acik` (değeri görünür), `yaz` (yerine yazılacak yazı). Eşit aralıklı eksen sayıları ölçek sayılır ve silinmez; cevap ölçekten okunabiliyorsa ölçek `gizle` ile kapatılır.
- **Soru kadrajı** (`akis.js`, `soruKadraj` + `_soruCisim`): parlayan etiketler ve düzeneğin kendisi soru kartının ve Verilenler panelinin arkasında kalmaz; sığmazsa görüntü kaydırılır ya da uzaklaşılır, hiç sığmıyorsa sorulan nicelik öne alınır.
- **Kart sığdırma** (`soruSigdir`, index.html): beş şık kaydırmadan görünür; önce soru yazısı, sonra şıklar küçülür.
- **Tek grafik dili (oyun, Konu anlatımı, Laboratuvar, Sistemi yorumla ve Hikâye — hepsinde aynı):** lazer ve bütün ışınlar **ışın kılıcı** görünür (tek ışın `FZ.lazerIsini`; laboratuvarda ve çok ışınlı yerde `FZ.isinDemeti`; düştüğü yerde `FZ.lazerNoktasi`); düz çizgi, düz kutu ya da saydam koniyle ışın çizilmez. Lazer cihazı `FZ.lazerCihazi` / `FZ.lazerKaideli`dir. Düzenek parçaları masaya yatırılmaz, **kaide** (`FZ.kaide`) üstünde durur. Oklar `VektorOku`'ndan (yüzlerce okluk alan haritası `FZ.VEKTOR.cogul(N)`), hareket izleri `FZ.ledRota`'dan çizilir. Yeni masa, deney ve hikâye sahnesi yazılırken de bu kural uygulanır.
- **Gerçek malzeme** (`kit.js`, `gercekMalzeme`): `FZ.kutu` ile çizilen kahverengi parçalar kendiliğinden ahşap damarlı, ince gri çubuk ve ayaklar metal görünür. Hazır maddeler `FZ.maddeMat('demir' | 'tas' | 'tahta' | 'buz' | 'plastik' …)`, direnç `FZ.seramikDirenc(g, '4 Ω')`, yüklü küre `FZ.yalitkanAyak` üzerindedir. Aşağı bakan mg oku zeminin altında kaybolmaz.
