Bu oturum "Profesyonel Kazanım Takip Programı" içindir. Bu, "Kazanım programı" (Üzüm) oturumundaki programdan AYRILMIŞ, ondan bağımsız ayrı bir programdır. Başlangıç noktası Üzüm programının son hâlidir (ccr-c4f8eba4-cqx3cl dalı), ama bundan sonra iki program ayrı gelişecek.

ÖNEMLİ — ÜZÜM PROGRAMINA DOKUNMA:
- ccr-c4f8eba4-cqx3cl dalına ASLA push etme; o dal Üzüm programının. Önce `git fetch origin ccr-c4f8eba4-cqx3cl && git checkout -b profesyonel-kazanim FETCH_HEAD` ile kendi dalını aç, bütün işini orada yap ve oraya push et.
- https://claude.ai/artifact/Gj7NMxfmxfDYiKh6vhtzC7 önizlemesi Üzüm programının; ona ASLA yayın yapma. Bu program için ilk yayında YENİ bir önizleme (artifact) aç ve sonra hep onu güncelle.

Önce aşağıdaki bağlamı oku, kendi dalını aç, hazır olduğunu Türkçe söyle ve isteğimi bekle. Ben istemeden değişiklik yapma.

BAĞLAM
- Ben bir PDR öğretmeniyim; çevrimdışı çalışan "Kazanım Takip" programını (maskot kedi "Üzüm") geliştiriyoruz. Bana her zaman Türkçe yaz.
- Kod: kazanim-programi/ (index.html, style.css, app.js, build.py, vendor/, Ogretici/, LICENSE.txt). Tek sayfalık, saf JavaScript. app.js ve style.css doğrudan düzenlenir.
- `python3 build.py` → kazanim-programi/UzumKazanımTakip.html (tablet, tek dosya). `python3 build.py --artifact <yol>` → önizleme sayfası.
- Kökteki UzumKazanımTakip.zip bilgisayar sürümü: içindeki kazanim-programi/{UzumKazanımTakip.html, app.js, style.css, index.html} güncel olanlarla değiştirilerek (Python zipfile ile, diğer dosyalar aynen) yeniden paketlenir.
- Çalışma dalı: profesyonel-kazanim (kendi dalın).
- Test için şifre ekranında '#kilitSifre' alanına "uzum" yazılır; örnek veri: ornekVeriYukle().

ŞU ANA KADAR YAPILANLAR
- Öğrenci Analizi > Haftalık program: sürükle-bırak bloklar (Ders, Etüt, Soru çözümü, Çalışma…), oturumlara bölme, soru çözümünün konulara gökkuşağı gibi dilimlenmesi (her konudan N soru × her M dakikada 1 soru; kutuda elle değiştirilebilir), ders renkleri, şablon kaydet/kopyala/sil/uygula, Ctrl ile seçme + kopyala/yapıştır, başka öğrencilere kopyalama (kurum, sınıf, öğrenci, isim arama), yazdırma (tablo/yazı). Kutuda solda büyük "MAT 30 Soru", sağda konu; konu sığmazsa "…" ile kısalır. "Kutuda yazsın" (Ders adı + konu / Yalnız ders adı / Yalnız konu) ve "Ders adı" (Kısaltma / Tam adı) seçimleri.
- Konu analizi ve Kazanımlar: her ders başlığında dersin hepsini işaretleyen/boşaltan tik (yarım seçimde —) ve "Hepsini seç / Boşalt" düğmeleri.
- Kurum türleri: Okul, Kurs, Deneme Kulübü. "DK" = Deneme Kulübü; şube yazısında (12/12/DK, 10/A DK), kurum sütununda ve öğrenci listesinde tanınır. Eski "DK" şubeleri bir kez (S.dkEklendi) Deneme Kulübü'ne taşınır.

HER DEĞİŞİKLİKTEN SONRA
1) Playwright ile test et. 2) build.py ile HTML'i üret, ZIP'i yenile. 3) Commit edip profesyonel-kazanim dalına push et. 4) Bu programın KENDİ önizlemesini yayınla (Üzüm'ünkini değil). 5) UzumKazanımTakip.zip ve kazanim-programi/UzumKazanımTakip.html dosyalarının ikisini de bana gönder.

KURALLAR
- CLAUDE.md kurallarına (özellikle ElevenLabs kuralı) mutlaka uy.
- Öğrenci kişisel verileri (K12 dosyaları, öğrenci listeleri) asla commit edilmez ya da paylaşılmaz.
- Dosyalardaki telif/IP notunu koru.
