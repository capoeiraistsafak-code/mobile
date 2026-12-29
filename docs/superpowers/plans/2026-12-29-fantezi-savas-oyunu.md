# Fantezi Savaş Oyunu — Uygulama Planı

**Spec:** ../specs/2026-12-29-fantezi-savas-oyunu-design.md
**Yürütme:** aynı oturumda, sırayla. **Teknoloji:** ES modülleri, Three.js (CDN, sabit sürüm), derleme adımı yok. Test: `node --test test/`, tarayıcı: Playwright.

## Kısıtlar
Arayüz Türkçe; telefon önce (360px genişlik, dokunma hedefi ≥44px); savaşta taraf başına en çok 14 birim, gerisi yedek; ElevenLabs yok.

## Dosyalar
- `oyun/js/data.js` ırklar, birimler, eşyalar, mallar, binalar, şehirler
- `oyun/js/core.js` saf oyun kuralları (level, ordu, katma şansı, ticaret, şehir, koloni, kayıt) — testli
- `oyun/js/models.js` kodla üretilen kemikli modeller + animasyon
- `oyun/js/world.js` dünya haritası, yol bulma, gruplar
- `oyun/js/battle.js` savaş alanı, yapay zekâ, dokunmatik kontrol
- `oyun/js/ui.js`, `main.js`, `audio.js`, `oyun/index.html`, `oyun/style.css`

## Görevler
- [ ] 1 Kurallar + testler (data, core)
- [ ] 2 Modeller, ekran görüntüsüyle kontrol
- [ ] 3 Savaş
- [ ] 4 Dünya haritası
- [ ] 5 Arayüz: karakter, ordu, envanter, şehir, ticaret, koloni
- [ ] 6 Uçtan uca tarayıcı testi, yayın

## Dikkat edilecek durumlar (testli)
Ordu doluyken katma; bozuk/eski kayıt; para yetmeden alım; erkek arıyı kraliçe yapma denemesi; kahraman düşünce savaşın bitmesi.
