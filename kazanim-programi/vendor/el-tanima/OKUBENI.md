# El tanıma (kamerayla el takibi)

- Kaynak: MediaPipe Tasks Vision 1.5.0 (npm `@mediapipe/tasks-vision`) ve `hand_landmarker` float16 modeli. Lisans: Apache License 2.0 (`LICENSE`).
- Dosyalar değiştirilmedi, yalnız gzip ile sıkıştırıldı: `kutuphane` = vision_bundle.cjs, `yukleyici` = vision_wasm_internal.js, `cekirdek` = vision_wasm_internal.wasm, `model` = hand_landmarker.task.
- `build.py` bunları program dosyasının sonuna metin olarak koyar. İnternet gerekmez; yalnız "Kamerayla el takibi" açıksa çalıştırılır.
