/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// DONANIM MOTORU — hangi iş hangi donanımda çalışır, tek yerden yönetilir: DONANIM (FZ.DONANIM).
// İLKE: SONUCU BİR SAYI OLAN iş işlemcide, SONUCU BİR GÖRÜNTÜ OLAN iş ekran kartında yapılır. Ekran kartından işlemciye değer okunmaz (bekletir).
// İşlemci ekran kartına nokta ya da piksel listesi değil, birkaç SAYI gönderir (dalga boyu, evre, derinlik…); noktayı ve pikseli kart hesaplar.
// Konu dosyasında kullanılacak araçlar:
//   DONANIM.yuzey(cisim, deger, glsl)  : düz yüzeyi kartta eğer (dalga, çukur). glsl: float Y(vec2 p) işlevi, p = (x, z). Eğim (ışık) kendiliğinden bulunur.
//   DONANIM.boya(cisim, deger, glsl)   : yüzeyin her pikselini kartta boyar. glsl: vec3 R(vec2 u) işlevi, u = 0…1, sonuç ekran rengi 0…1.
//        ikisi de deger nesnesini döndürür; her karede yalnız d.ad.value = sayı yazılır.
//   DONANIM.evre(aci)                  : sürekli büyüyen açıyı 0…2π arasına indirir (kart küçük sayılarla daha doğru çalışır)
//   DONANIM.degisti(nesne, ad, …deger) : değerler son çağrıdan beri değiştiyse true. Biçimi değişmeyen eğri ve boru bununla yeniden kurulmaz.
(function () {
  const T = window.THREE;
  class DonanimMotoru extends Motor {
    constructor() { super('donanim', 'hangi iş hangi donanımda'); }
    /** Yüzeyi köşe hesabında eğer; malzemenin ışığı, rengi ve sisi olduğu gibi kalır */
    yuzey(m, deger, glsl) { const M = m.material; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = m.userData.golgesiz = true;   // gölge haritası eğilmemiş yüzeyi görür: yüzey gölge düşürmez, üstüne düşeni alır
      this._ekle(M, 'y' + glsl, sh => { Object.assign(sh.uniforms, deger);
        sh.vertexShader = sh.vertexShader.replace('void main() {', this._bas(deger) + glsl + '\nvoid main() {')
          .replace('#include <beginnormal_vertex>', 'const float eY = 0.01; vec3 objectNormal = normalize(vec3(Y(position.xz - vec2(eY, 0.0)) - Y(position.xz + vec2(eY, 0.0)), 2.0 * eY, Y(position.xz - vec2(0.0, eY)) - Y(position.xz + vec2(0.0, eY))));')
          .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position.x, position.y + Y(position.xz), position.z);'); }); return deger; }
    /** Yüzeyin rengini piksel hesabında verir (MeshBasicMaterial gibi resim alan malzemede) */
    boya(m, deger, glsl) { const M = m.material; M.defines = Object.assign(M.defines || {}, { USE_UV: '' }); this._ekle(M, 'b' + glsl, sh => { Object.assign(sh.uniforms, deger);
        sh.fragmentShader = sh.fragmentShader.replace('void main() {', this._bas(deger) + glsl + '\nvoid main() {')
          .replace('#include <map_fragment>', 'vec3 rD = clamp(R(vUv), 0.0, 1.0); diffuseColor.rgb = mix(pow((rD + 0.055) / 1.055, vec3(2.4)), rD / 12.92, vec3(lessThanEqual(rD, vec3(0.04045))));'); }); return deger; }
    _bas(d) { return Object.keys(d).map(k => { const v = d[k].value; return `uniform ${v && v.isTexture ? 'sampler2D' : v && v.isVector2 ? 'vec2' : v && (v.isVector3 || v.isColor) ? 'vec3' : 'float'} ${k};\n`; }).join(''); }
    _ekle(M, ad, is) { M.onBeforeCompile = is; M.customProgramCacheKey = () => ad; M.needsUpdate = true; }
    evre(a) { const t = 2 * Math.PI; return ((a % t) + t) % t; }
    degisti(n, ad, ...d) { const K = n._dn || (n._dn = {}), e = K[ad]; if (e && e.length === d.length && d.every((v, i) => v === e[i])) return false; K[ad] = d; return true; }
    /** İş bölümü tablosu (konsolda DONANIM.tablo()) */
    tablo() { console.table(DonanimMotoru.IS.map(([is, yer, neden]) => ({ iş: is, donanım: yer, neden }))); }
  }
  DonanimMotoru.IS = [
    ['Fizik yasaları (kuvvet, hız, çarpışma, devre, ip gerilmesi, dalga denklemi)', 'işlemci', 'sonuç sayıdır; etikete, ölçü aletine ve cevaba gider'],
    ['Kamera, cisimlerin yeri, akış, bulmaca, sürükleme', 'işlemci', 'az sayıda cisim, sıralı karar'],
    ['Ekran yazıları, sorular, paneller', 'işlemci', 'sayfa düzeni; yazı yalnız değişince ölçülür'],
    ['Işık, gölge, yansıma, malzeme, kenar yumuşatma', 'ekran kartı', 'her piksel için aynı hesap'],
    ['Dalga yüzeyi, eğri uzay ızgarası (DONANIM.yuzey)', 'ekran kartı', 'binlerce nokta, sonuç görüntü'],
    ['Girişim deseni, dalga leğeninin rengi (DONANIM.boya)', 'ekran kartı', 'binlerce piksel, sonuç görüntü'],
    ['LED rotanın akışı, lazer halesi, kara delik, Güneş, Dünya', 'ekran kartı', 'işlemci yalnız zamanı gönderir'],
    ['Sahne birleştirme, resim hazırlama', 'işlemci, bir kez', 'sahne açılırken yapılır, her karede yinelenmez'],
  ];
  DonanimMotoru.SINIR = { islemci: 2, veri: 40, resim: 150 };   // bir karede: işlemci süresi (ms), karta giden nokta verisi (KB), resim verisi (KB). denetim.js ölçer
  window.DonanimMotoru = DonanimMotoru; window.DONANIM = new DonanimMotoru();
})();
