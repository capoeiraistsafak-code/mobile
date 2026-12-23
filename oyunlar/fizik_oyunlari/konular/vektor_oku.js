/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır.
 * Bu yazılım ("Fizik Oyunları"), kodu, tasarımı ve içeriği Şafak Ulusoy'un fikrî mülkiyetidir (5846 sayılı Fikir ve Sanat Eserleri Kanunu).
 * Sahibinin yazılı izni olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması, satılması yasaktır.
 */
// =====================================================================================
// VEKTÖR OKU MODÜLÜ — sistemdeki BÜTÜN vektör okları (kuvvet, hız, ivme, alan…) bu sınıftan üretilir.
// Ok görünümü değişecekse yalnız bu dosya değişir; konu dosyalarına dokunulmaz.
//
// Tasarım (onaylanan "D"): okçuluk oku gibi
//   • SAP  : ince silindir, SAYDAM  → arkasındaki cisim (kayık, tren, araba…) görünür
//   • UÇ   : ince ve UZUN koni, tam renkli ve PARLAK (ışık yansımalı) → yön ilk bakışta anlaşılır
//   • Kısa vektörde uç orantılı küçülür; okun toplam boyu her zaman vektörün büyüklüğüne eşittir (gerçek oran korunur)
//   • Soru vurgusu: soruyla ilgisiz oklar sönükleşir
//
// Kullanım:  const a = VEKTOR.olustur(renk);           // THREE.Group (a.sap, a.uc)
//            VEKTOR.yerlestir(a, baslangic, yon, boy);  // okun kuyruğu baslangic'ta, yön 'yon', toplam boy 'boy'
//            VEKTOR.vurgu(a, sonuk);                    // sonuk = true → soluk
// =====================================================================================
(function () {
  const T = window.THREE;
  class VektorOku {
    constructor(ayar) {
      this.ayar = Object.assign({
        sapR: 0.065,        // sap yarıçapı
        sapSaydam: 0.38,    // sap opaklığı (0 görünmez – 1 tam)
        ucR: 0.1,           // uç taban yarıçapı (ince)
        ucBoy: 0.75,        // uç boyu (uzun)
        parlaklik: 140,     // uçtaki ışık yansıması
        isima: 0.45,        // ucun kendi parlaması (rengin bu kadarı)
        sonukSap: 0.08, sonukUc: 0.2   // vurgu dışında kalan oklar
      }, ayar || {});
      this._sapGeo = new T.CylinderGeometry(this.ayar.sapR, this.ayar.sapR, 1, 14);
      this._ucGeo = new T.ConeGeometry(this.ayar.ucR, this.ayar.ucBoy, 20);
      this.YUKARI = new T.Vector3(0, 1, 0);
    }
    olustur(renk) {
      const A = this.ayar, g = new T.Group();
      const sap = new T.Mesh(this._sapGeo, new T.MeshLambertMaterial({ color: renk, transparent: true, opacity: A.sapSaydam, depthWrite: false }));
      sap.renderOrder = 5;                                                       // opak cisimlerden sonra çizilir
      const uc = new T.Mesh(this._ucGeo, new T.MeshPhongMaterial({ color: renk, specular: 0xffffff, shininess: A.parlaklik,
        emissive: new T.Color(renk).multiplyScalar(A.isima), transparent: true, opacity: 1 }));
      uc.renderOrder = 6;
      g.add(sap, uc); g.sap = sap; g.uc = uc; g.sh = sap; g.hd = uc;            // sh/hd: eski adlar (geri uyumluluk)
      g.visible = false; g.userData.vektor = true;
      return g;
    }
    yerlestir(a, bas, yon, boy) {
      const A = this.ayar, d = yon.clone().normalize();
      const k = Math.min(1, Math.max(boy, 0.05) / (A.ucBoy * 1.7));            // kısa okta uç orantılı küçülür
      const L = Math.max(boy - A.ucBoy * k, 0.01);                              // sap boyu: toplam = sap + uç = boy
      a.position.copy(bas); a.quaternion.setFromUnitVectors(this.YUKARI, d);
      a.sap.scale.set(k, L, k); a.sap.position.set(0, L / 2, 0);
      a.uc.scale.set(k, k, k); a.uc.position.set(0, L + A.ucBoy / 2 * k, 0);
      // aşağı bakan ok (mg) zeminin altında kaybolmasın: cismin ve zeminin önünde çizilir
      const on = d.y < -0.9; a.sap.material.depthTest = !on; a.uc.material.depthTest = !on;
      a.visible = true;
    }
    // Alan haritası için yüzlerce ok tek seferde: h.koy(sıra, kuyruk, yön, boy, renk) · h.bitir(). Ok biçimi tek okla aynıdır.
    cogul(N) {
      const A = this.ayar, g = new T.Group(), M = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), d = new T.Vector3(), Y = this.YUKARI;
      const sap = new T.InstancedMesh(this._sapGeo, new T.MeshLambertMaterial({ transparent: true, opacity: A.sapSaydam, depthWrite: false }), N), uc = new T.InstancedMesh(this._ucGeo, new T.MeshPhongMaterial({ specular: 0xffffff, shininess: A.parlaklik }), N);
      sap.renderOrder = 5; uc.renderOrder = 6; [sap, uc].forEach(m => { m.frustumCulled = false; m.castShadow = false; g.add(m); });
      g.koy = (i, bas, yon, boy, renk) => { d.copy(yon).normalize(); q.setFromUnitVectors(Y, d); const k = Math.min(1, Math.max(boy, 0.05) / (A.ucBoy * 1.7)), L = Math.max(boy - A.ucBoy * k, 0.01);
        sap.setMatrixAt(i, M.compose(p.copy(bas).addScaledVector(d, L / 2), q, s.set(k, L, k))); uc.setMatrixAt(i, M.compose(p.copy(bas).addScaledVector(d, L + A.ucBoy / 2 * k), q, s.set(k, k, k))); sap.setColorAt(i, renk); uc.setColorAt(i, renk); };
      g.bitir = () => [sap, uc].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
      return g;
    }
    vurgu(a, sonuk) {
      const A = this.ayar;
      a.sap.material.opacity = sonuk ? A.sonukSap : A.sapSaydam; a.sap.material.depthWrite = false;
      a.uc.material.opacity = sonuk ? A.sonukUc : 1; a.uc.material.depthWrite = !sonuk;
    }
  }
  window.VektorOku = VektorOku;
  window.VEKTOR = new VektorOku();
})();
