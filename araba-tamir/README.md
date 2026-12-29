# Usta Garaj

Tarayıcıda çalışan 3D araba tamir oyunu. Kurulum gerekmez: `index.html` dosyasını açın.

- 12 kurgusal araç, araç başına 89–103 sökülebilir parça (4, 6 ve 8 silindirli motorlar)
- Parçalar cıvata cıvata, gerçek sırasıyla sökülür ve takılır
- Müşteri işleri, oto pazarı, depo, parça onarımı, boya kabini, ekipman

| Dosya | İçerik |
|---|---|
| `js/cars.js` | Araç ölçüleri, fiyatları, seviyeleri. Yeni araç buraya eklenir |
| `js/geo.js` | Gövde yüzeyi ve geometri araçları |
| `js/parts.js` | Parçalar, cıvatalar, sökme sırası |
| `js/scene.js` | Atölye, malzemeler, ışık, kamera |
| `js/sound.js` | Tarayıcıda üretilen sesler |
| `js/game.js` | Oyun kuralları ve arayüz |

Kayıt tarayıcıda (`localStorage`) tutulur. 3D için three.js r160 (MIT) kullanılır.
