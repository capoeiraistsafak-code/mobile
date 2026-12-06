Bu dal (ccr-efd94838-dtt3op), "Kazanım programı"nın KURUMSAL SÜRÜMÜDÜR: adı "Kritik Kazanım Takip", kurumsal marka "Kritik". Orijinal program ccr-c4f8eba4-cqx3cl dalında ayrı durur; ona dokunma. Önce aşağıdaki bağlamı oku, `git checkout ccr-efd94838-dtt3op && git pull` yap, hazır olduğunu Türkçe söyle ve isteğimi bekle. Ben istemeden değişiklik yapma.

BAĞLAM
- Ben bir PDR öğretmeniyim; çevrimdışı çalışan "Kazanım Takip" programını (bu sürümde maskot, oyunlar ve öğretici YOK; kurumsal arayüz) geliştiriyoruz. Bana her zaman Türkçe yaz.
- Kod: kazanim-programi/ (index.html, style.css, app.js, build.py, vendor/, Ogretici/, LICENSE.txt). Tek sayfalık, saf JavaScript. app.js ve style.css doğrudan düzenlenir.
- `python3 build.py` → kazanim-programi/KritikKazanımTakip.html (tablet, tek dosya). `python3 build.py --artifact <yol>` → önizleme sayfası.
- Kökteki KritikKazanımTakip.zip bilgisayar sürümü: içindeki kazanim-programi/{KritikKazanımTakip.html, app.js, style.css, index.html} güncel olanlarla değiştirilerek (Python zipfile ile, diğer dosyalar aynen) yeniden paketlenir.
- Çalışma dalı: ccr-efd94838-dtt3op.
- Üst menü: Rehberlik (eski programın tamamı) / Analiz (deneme gelişim grafikleri, durum özeti) / Yönetim Destek (şimdilik boş).
- Şifre kodda yalnızca özet olarak durur (VARSAYILAN_SIFRE_OZET, SIFRE_SURUM). Test için şifreyi kullanıcıdan iste; şifreyi hiçbir dosyaya yazma. Örnek veri: ornekVeriYukle().

ŞU ANA KADAR YAPILANLAR
- Öğrenci Analizi > Haftalık program: sürükle-bırak bloklar (Ders, Etüt, Soru çözümü, Çalışma…), oturumlara bölme, soru çözümünün konulara gökkuşağı gibi dilimlenmesi (her konudan N soru × her M dakikada 1 soru; kutuda elle değiştirilebilir), ders renkleri, şablon kaydet/kopyala/sil/uygula, Ctrl ile seçme + kopyala/yapıştır, başka öğrencilere kopyalama (kurum, sınıf, öğrenci, isim arama), yazdırma (tablo/yazı). Kutuda solda büyük "MAT 30 Soru", sağda konu; konu sığmazsa "…" ile kısalır. "Kutuda yazsın" (Ders adı + konu / Yalnız ders adı / Yalnız konu) ve "Ders adı" (Kısaltma / Tam adı) seçimleri.
- Konu analizi ve Kazanımlar: her ders başlığında dersin hepsini işaretleyen/boşaltan tik (yarım seçimde —) ve "Hepsini seç / Boşalt" düğmeleri.
- Kurum türleri: Okul, Kurs, Deneme Kulübü. "DK" = Deneme Kulübü; şube yazısında (12/12/DK, 10/A DK), kurum sütununda ve öğrenci listesinde tanınır. Eski "DK" şubeleri bir kez (S.dkEklendi) Deneme Kulübü'ne taşınır.

HER DEĞİŞİKLİKTEN SONRA
1) Playwright ile test et. 2) build.py ile HTML'i üret, ZIP'i yenile. 3) Commit edip ccr-efd94838-dtt3op dalına push et. 4) Önizlemeyi bu sürümün kendi önizleme sayfasına (https://claude.ai/artifact/Qxf6adWpSU37M7SxVCgix9, slug c20792fb-763c-46c3-b843-1fdfff2b74ca) yayınla (orijinal programın Gj7NMxfmxfDYiKh6vhtzC7 sayfasına DEĞİL). 5) KritikKazanımTakip.zip ve kazanim-programi/KritikKazanımTakip.html dosyalarının ikisini de bana gönder.

KURALLAR
- CLAUDE.md kurallarına (özellikle ElevenLabs kuralı) mutlaka uy.
- Öğrenci kişisel verileri (K12 dosyaları, öğrenci listeleri) asla commit edilmez ya da paylaşılmaz.
- Dosyalardaki telif/IP notunu koru.
