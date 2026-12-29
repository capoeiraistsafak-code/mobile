# Fantezi Savaş Oyunu — Tasarım (onaylandı: 2026-12-29)

**Amaç:** Mount & Blade tarzı, fantezi ırklı/yaratıklı, kendi şehirlerini kurduğun 3B oyun. Kullanıcı kendi oynayacak (varsayım).
**Hedef:** Telefonda ve bilgisayarda tarayıcıdan açılır; önce telefon. Karanlık, atmosferik, sade modeller. Arayüz Türkçe.
**Hedef değil (ilk sürüm):** AAA model kalitesi, çok oyunculu, kale kuşatması, arı dışı koloniler.
**Başarısızlık olur:** telefonda takılması, dokunmatikte oynanamaması, kaydın kaybolması.

## Yaklaşımlar
1. **Tarayıcı + Three.js, modeller kodla üretilir (seçilen; tasarımda onaylandı).** Kurulum yok, telefon+PC. Bedeli: sade modeller.
2. Unity/Godot: daha iyi görüntü, ama kurulum ve derleme ister, kullanıcı hemen deneyemez.
3. 2B: çok hızlı, ama Mount & Blade hissi vermez.

## Parçalar
- **Irklar (8):** insan, elf, ork, goblin, hobbit, şeytan, kurt insan, kaplan insan; her birinin farklı gücü var.
- **Harita:** grupla gezilir; düşman grupları dolaşır, kovalar/kaçar; şehirler haritada.
- **Savaş:** arkadan kamera; kılıç, yay, kalkan; emirler: Saldır, Bekle, Beni takip et. Telefonda toplam 20-30 birim.
- **Düşmanlar:** arı, peygamber devesi, örümcek kadın, goblin, ork, şeytan; patron wyvern ve ejderha.
- **Gruba katma:** can < %25 iken teklif; şans level ve yaratık gücüne bağlı; ordu sınırı aşılmaz.
- **Gelişme:** level, zırh/silah kademeleri, levelle artan ordu sınırı.
- **Şehir:** bir küçük şehirle başlanır; satın alma veya fetih, sayı sınırı yok (haritadaki kadar); garnizon, ticaret, binalar.
- **Arı kolonisi:** dişi arı + arı sütü = kraliçe; kovan zamanla bal ve savaşçı arı üretir.
- **Kayıt:** tarayıcıda otomatik.

## Yapana bırakılan
Sayısal denge, görsel ayrıntılar, dosya düzeni. Ses: yalnız WebAudio ile üretilen basit efekt; ElevenLabs KULLANILMAZ.

## Ek istekler (kullanıcı, aynı gün) — yukarıdakilerin önüne geçer
- **Tek parça devasa açık dünya** (6×6 km): ayrı harita/savaş sahnesi yok; ordu arkadan gelir, savaş olduğu yerde başlar. Harita ekranı ve hızlı yolculuk ayrıca var.
- **Motor:** yalnız kameranın gördüğü çizilir (parça parça kesme); arazi, ağaç, çimen ve karakterlerde uzaklığa göre kademeli ayrıntı.
- **Gerçekçilik:** hazır paketler (hepsi CC0/MIT): ara3d karakter + hareket yakalama, ez-tree ağaç, Poly Haven / ambientCG dokular. Nehir, deniz, gökyüzü.
- **Yapı kurma:** hayatta kalma oyunları gibi parça parça (temel, duvar, çatı, sur, kapı, ev); odun ve taş toplanır; boş araziye yeni şehir kurulur.
- Esin: Bellwright, Conqueror's Blade, Crimson Desert, Satisfactory, Windrose, Medieval Dynasty. Bu oyunların tamamı değil, çekirdekleri hedeflenir.
