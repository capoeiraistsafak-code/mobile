---
name: grafik-ozellikleri
description: Boz Sancak ve Boz Motor'da görsel iş (arazi, model, doku, ışık, gökyüzü, efekt) yapılırken kullanılır; her görsel bu terimlerin hepsiyle birlikte yapılır.
---

# Grafik özellikleri

Yeni bir görsel yapılırken ya da düzeltilirken aşağıdaki 12 özelliğin her biri sırayla gözden geçirilir. Sıra kullanıcının verdiği sıradır.

| Sıra | Terim | Ne yapar | Yeri |
| --- | --- | --- | --- |
| 1 | Displacement | Düz yüzey gerçek dağ olur | `oyun/js/world.js` `YUKG` |
| 2 | High Poly | Kutular ayrıntılı modele dönüşür | `oyun/js/world.js`, `oyun/js/actors.js` |
| 3 | Normal Map | Kayaya ve taşa doku gelir | `oyun/js/world.js` arazi ve kaya malzemesi |
| 4 | PBR | Metal metal gibi parlar | `oyun/js/actors.js` `gearMat`, `oyun/js/build.js` |
| 5 | Shadow Map | Gölgeler oturur | `oyun/js/world.js` `shadowQ` |
| 6 | Ambient Occlusion | Köşelere derinlik gelir | `oyun/js/post.js` |
| 7 | Volumetric Clouds | Gökyüzü kararır | `oyun/js/world.js` `initSky` |
| 8 | Aerial Perspective | Uzaklar sise gömülür | `oyun/js/post.js` `UFUK` |
| 9 | Volumetric Smoke | Duman gerçekten tüter | `oyun/motor/duman.js` |
| 10 | Particle System | Yağmur yağar | `oyun/motor/hava.js`, `oyun/js/fx.js` |
| 11 | Bloom | Işık parlar, çevresine yayılır | `oyun/js/post.js` |
| 12 | Color Grading | Film rengi | `oyun/motor/renk.js` |

Daha önce eklenen öteki terimlerin tamamı `oyun/motor/gorsel.js` içindeki `OZELLIK` listesindedir. Yeni bir terim gelirse o listeye eklenir; oyunun ve motorun "Grafik özellikleri" ekranı listeden kendiliğinden kurulur.

Denetim: aynı yerden, özellik açık ve kapalıyken iki görüntü alınıp karşılaştırılır.
