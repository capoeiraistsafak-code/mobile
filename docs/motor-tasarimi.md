# Boz Motor: hafif oyun motoru tasarımı

Amaç: Unreal Engine 5.9'daki karakter, kıyafet ve hareket düzenini örnek alan, ama tek küçük exe'ye sığan hafif bir motor. Boz Sancak bu motorun üzerinde çalışır.

| Unreal Engine 5.9 | Boz Motor'daki hafif karşılığı | Dosya |
|---|---|---|
| Mover / Character Movement: hareket kipleri | Yürüme, koşma, depar, eğilme, kayma, zıplama, düşme, tırmanma, atlayıp geçme, takla, yüzme kipleri | `motor/hareket.js` |
| Game Animation Sample: traversal | Engel ölçülür; alçaksa atlanır, yüksekse tutunup çıkılır | `motor/hareket.js` |
| Motion Matching, Animation Blueprint | Adım evresi eşlenen hareket harmanı, yumuşak geçiş (inertialization), eğim ve yön yatması | `motor/durus.js` |
| Control Rig, Full Body IK, Foot Placement | İki kemikli bacak ve kol çözümü, ayağın zemine oturması | `motor/durus.js` |
| Rigid Body / Chaos ikincil hareket | Yaylı kuyruk, iniş esnemesi | `motor/durus.js` |
| Hand pose / Grip | Parmak eklemleri sapın kalınlığına değene kadar kapanır; iki elle tutuş | `motor/kavra.js` |
| Chaos Outfit Asset: bedene göre boyutlanan kıyafet | Kıyafet bedenden ölçülür, en az boşluk garanti edilir, altta kalan ten çizilmez | `motor/giydir.js` |
| Unreal Editor | Boz Motor Atölyesi: karakter, kıyafet, silah, hareket ayarı, sahne kurma, kaydetme | `motor.html`, `motor/atolye.js` |
| Nanite / HLOD | Uzaklığa göre sade model, yalnız görünen yer çizilir | `js/world.js`, `js/actors.js` |
| Lumen / TSR | Ekran uzayı yansıma ve gölgeleme, zamansal büyütme | `js/post.js` |

Yapılmayanlar: gerçek Nanite, ışın izleme, blueprint düzenleyici, ağ oyunu, konsol çıktısı. Hareketler hazır klip ve hesaplanan duruşun karışımıdır; oyuncu yakalama (mocap) verisi kullanılmaz.
