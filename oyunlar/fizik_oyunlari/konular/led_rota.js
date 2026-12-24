/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır.
 * Bu yazılım ("Fizik Oyunları"), kodu, tasarımı ve içeriği Şafak Ulusoy'un fikrî mülkiyetidir (5846 sayılı Fikir ve Sanat Eserleri Kanunu).
 * Sahibinin yazılı izni olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması, satılması yasaktır.
 */
// =====================================================================================
// LED ROTA MODÜLÜ — sistemdeki BÜTÜN rotalar ve iz bırakan cisimler (kayığın yolu, atış yörüngesi, çembersel yol…) bu sınıftan çizilir.
// Konu anlatımı, soru çözümü, laboratuvar, hikâye ve sistemi yorumla aynı modülü kullanır.
// Görünüm değişecekse yalnız bu dosya değişir; konu dosyalarına dokunulmaz.
//
// Tasarım: yol boyunca dizilmiş ÜÇ BOYUTLU ışıklı oklar. Arkası yarım top gibi bombeli, öne doğru koni gibi sivrilir; ışın kılıcı gibi parlar:
//   • GÖVDE   : ortası bembeyaz, kenarlarına doğru okun renginde
//   • İÇ HALE : gövdeyi saran, okun renginde güçlü ışıltı
//   • DIŞ HALE: en dışta yumuşakça sönen hafif pırıltı
//   • Işık gidiş yönünde sırayla akar; ok biçimi ve parlaklık HER YERDE AYNIDIR, renk rotaya göre değişir
//
// Kullanım:  const r = FZ.ledRota(grup, { renk, en });   // THREE.Group
//            r.ciz(noktalar)   ya da   FZ.setLine(r, noktalar)   // eşit aralıklı oklar; noktalar gidiş sırasıyla
//            r.diz(noktalar)                                    // her noktaya bir ok (eşit ZAMAN aralıklı iz: oklar açılıyorsa cisim hızlanıyor)
//            r.ayarla(A, B)                                     // düz rota A → B
//            r.material.color.set(…)                            // rengi sonradan değiştirmek için
//            LEDROTA.araAyar(kat)                              // oklar arası: ok boyunun kaç katı (1–20). Ayarlar ekranından değişir, her rota kendini yeniden dizer
//            r.yokEt()                                          // sahneden kaldırır, belleği boşaltır
//            FZ.izBirak(grup, sahip, P, { renk, en })            // hareket eden cismin arkasında iz: her karede çağrılır
//            FZ.izSil(sahip)                                    // o cismin izini kaldırır
// =====================================================================================
(function () {
  const T = window.THREE, FZ = window.FZ;
  const LED_ZAMAN = { value: 0 };   // bütün rotaların ortak zamanı (ekran kartına giden tek sayı)
  class LedRota {
    constructor(ayar) {
      this.ayar = Object.assign({
        en: 0.3,            // varsayılan ok boyu (sahne birimi); çağrıda o.en ile verilir
        boy: 1.2,           // gerçek ok boyu = en × boy
        yaricap: 0.27,      // arkadaki yarım topun yarıçapı (okun boyuna oran)
        icPay: 0.09,        // iç halenin gövdeden taşması (okun boyuna oran)
        disPay: 0.24,       // dış halenin gövdeden taşması
        akisHizi: 1.2,      // ışık dalgasının hızı (dalga/s)
        dalgaBoy: 6,        // ışık dalgasının boyu (ok sayısı)
        enAz: 0.6,          // en sönük anda parlaklık
        enCok: 120,         // bir rotadaki en çok ok
      }, ayar || {});
      this.geo = new Map(); this.kat = 3; this.surum = 0;   // kat: oklar arası uzaklık = ok boyu × kat
      try { const v = +localStorage.getItem('ch_okAra'); if (v >= 1 && v <= 20) this.kat = v; } catch (e) { /* kayıt yok: 3 kat */ }
    }
    araAyar(k) { this.kat = Math.max(1, Math.min(20, Math.round(+k) || 3)); this.surum++; try { localStorage.setItem('ch_okAra', this.kat); } catch (e) { /* kaydedilemedi */ } }
    // ok biçimi: yarım top + ona teğet koni. pay: hale için dışa taşma. Yerel +x gidiş yönüdür.
    bicim(en, pay) {
      const A = this.ayar, L = en * A.boy, R = A.yaricap, m = -0.5 + R, r = R + pay, uc = 0.5 + pay * 1.5, t = Math.acos(r / (uc - m)), p = [], N = 9;
      for (let i = 0; i <= N; i++) { const a = Math.PI - (Math.PI - t) * i / N; p.push(new T.Vector2(Math.max(0, r * Math.sin(a)) * L, (m + r * Math.cos(a)) * L)); }
      p.push(new T.Vector2(0, uc * L)); const g = new T.LatheGeometry(p, 16); g.rotateZ(-Math.PI / 2); return g;
    }
    geometri(en) {   // aynı boy için paylaşılır
      const k = en.toFixed(4); if (!this.geo.has(k)) this.geo.set(k, [this.bicim(en, 0), this.bicim(en, this.ayar.icPay), this.bicim(en, this.ayar.disPay)]); return this.geo.get(k);
    }
    // kat 0: gövde, 1: iç hale, 2: dış hale. Haleler arka yüzden çizilir: gövdenin önünü kapatmaz, yalnız çevresinde parlar.
    malzeme(kat, renk) {
      const A = this.ayar, m = new T.ShaderMaterial({ uniforms: { uRenk: { value: renk }, uLedT: LED_ZAMAN }, side: kat ? T.BackSide : T.FrontSide, transparent: !!kat, depthWrite: !kat, toneMapped: false,
        blending: kat === 2 ? T.AdditiveBlending : T.NormalBlending,
        vertexShader: `uniform float uLedT; varying vec3 vN; varying vec3 vV; varying float vK;
          void main() { vec4 q = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vN = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * normal); vV = -q.xyz;
            float s = 0.5 + 0.5 * cos(6.2831853 * (float(gl_InstanceID) / ${A.dalgaBoy.toFixed(3)} - uLedT * ${A.akisHizi.toFixed(3)})); vK = ${A.enAz.toFixed(3)} + ${(1 - A.enAz).toFixed(3)} * s * s;
            gl_Position = projectionMatrix * q; }`,
        fragmentShader: `uniform vec3 uRenk; varying vec3 vN; varying vec3 vV; varying float vK;
          void main() { float d = abs(dot(normalize(vN), normalize(vV)));
            vec3 R = uRenk / max(0.05, max(uRenk.r, max(uRenk.g, uRenk.b)));   // koyu renk verilse de ok parlak yanar
            ${kat === 0 ? 'gl_FragColor = vec4(mix(R, vec3(1.0), smoothstep(0.58, 1.0, d) * (0.6 + 0.4 * vK)), 1.0);' : kat === 1 ? 'gl_FragColor = vec4(R, smoothstep(0.0, 0.6, d) * 0.95 * vK);' : 'gl_FragColor = vec4(R * d * d * 0.6 * vK, 1.0);'}
            #include <colorspace_fragment>
          }` });
      m.color = renk; return m;
    }
    olustur(g, o = {}) {
      const A = this.ayar, d = new T.Group(); g.add(d); d.isLedRota = true;
      const en = o.en || A.en, boy = en * A.boy, N = o.sayi || A.enCok, G = this.geometri(en), kalin = A.yaricap * A.boy * en;
      d.material = new T.MeshBasicMaterial({ color: o.renk ?? 0xfacc15 });   // yalnız renk tutucu, çizilmez (rengi sonradan değiştirilebilir)
      const K = G.map((geo, j) => { const m = new T.InstancedMesh(geo, this.malzeme(j, d.material.color), N);
        m.count = 0; m.frustumCulled = false; m.renderOrder = 7 - j; m.userData.dekor = m.userData.golgesiz = true; m.castShadow = m.receiveShadow = false; d.add(m); return m; });
      const YER = K[0].instanceMatrix, YA = YER.array; let fark = false, enCok = 0; YER.onUpload(() => { enCok = 0; }); K[1].instanceMatrix = K[2].instanceMatrix = YER;   // üç katman aynı yerdedir: liste ekran kartına bir kez, yalnız değişince ve yalnız kullanılan kısmıyla gönderilir
      const M4 = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), nrm = new T.Vector3(); let say = 0, kal = 0;
      // yolun düzleminin normali yolun kendisinden bulunur; yatay yolda oklar zemine gömülmesin diye yarıçapları kadar yukarıda durur
      const duzlem = (pts) => { const n = pts.length; nrm.set(0, 0, 0); for (let i = 1; i < n - 1; i++) { X.subVectors(pts[i], pts[i - 1]); Y.subVectors(pts[i + 1], pts[i]); nrm.add(Z.crossVectors(X, Y)); }
        if (nrm.lengthSq() < 1e-10) { X.subVectors(pts[n - 1], pts[0]).normalize(); nrm.set(0, 1, 0); if (Math.abs(X.y) > 0.05) nrm.set(0, 0, 1); }   // düz yol
        nrm.normalize(); if (nrm.y < -0.3 || (Math.abs(nrm.y) <= 0.3 && nrm.z < 0)) nrm.negate(); kal = nrm.y > 0.7 ? kalin + 0.012 : 0; };
      const koy = (P) => {   // X: gidiş yönü (birim)
        Y.copy(nrm).addScaledVector(X, -nrm.dot(X)); if (Y.lengthSq() < 1e-8) Y.set(0, 1, 0).addScaledVector(X, -X.y); if (Y.lengthSq() < 1e-8) Y.set(0, 0, 1); Y.normalize(); Z.crossVectors(X, Y);
        M4.makeBasis(X, Y, Z).setPosition(P.x + Y.x * kal, P.y + Y.y * kal, P.z + Y.z * kal); const e = M4.elements, b = say * 16; for (let i = 0; i < 16; i++) if (Math.abs(YA[b + i] - e[i]) > 1e-5) { M4.toArray(YA, b); fark = true; break; } say++; };
      const bitir = () => { K.forEach(m => { m.count = say; }); if (fark) { fark = false; enCok = Math.max(enCok, say); YER.clearUpdateRanges(); YER.addUpdateRange(0, enCok * 16); YER.needsUpdate = true; } return d; }, P = new T.Vector3();
      let son = null, surum = this.surum;   // son çizim: aralık ayarı değişince yeniden dizilir
      d.ciz = (pts) => {
        son = () => d.ciz(pts); surum = this.surum;
        const n0 = pts.length; d.visible = true; say = 0; if (n0 < 2) return bitir(); duzlem(pts);
        let top = 0; for (let i = 1; i < n0; i++) top += pts[i].distanceTo(pts[i - 1]);
        let ara = Math.max(boy * this.kat, top / (N - 1)); if (pts[0].distanceTo(pts[n0 - 1]) < 0.02) ara = top / Math.max(3, Math.floor(top / ara)) || ara;   // kapalı yolda oklar tam eşit bölünür
        let kalan = Math.min(ara / 2, boy);   // ilk ok yolun başında: aralık ne olursa olsun yol boş kalmaz
        for (let i = 1; i < n0 && say < N; i++) {
          X.subVectors(pts[i], pts[i - 1]); const L = X.length(); if (L < 1e-9) continue; X.divideScalar(L); let s = kalan;
          while (s <= L && say < N) { P.copy(pts[i - 1]).addScaledVector(X, s); koy(P); s += ara; }
          kalan = s - L;
        }
        return bitir();
      };
      d.diz = (pts, uc = 1) => {   // eşit zaman aralıklı iz: 3 kat ayarında her uc. noktaya bir ok; üst üste binecek kadar yakın olanlar atlanır
        son = () => d.diz(pts, uc); surum = this.surum; const n0 = pts.length, yakin = boy * 1.05, adim = Math.max(1, Math.round(uc * this.kat / 3)); d.visible = true; say = 0; if (n0 < 2) return bitir(); duzlem(pts); let onceki = null;
        for (let i = 0; i < n0 && say < N; i += adim) { if (onceki && onceki.distanceTo(pts[i]) < yakin) continue; X.subVectors(pts[Math.min(n0 - 1, i + 1)], pts[Math.max(0, i - 1)]); if (X.lengthSq() < 1e-12) continue; X.normalize(); koy(pts[i]); onceki = pts[i]; }
        return bitir();
      };
      d.ayarla = (a, b) => d.ciz([a, b]);
      d.yokEt = () => { d.parent && d.parent.remove(d); K.forEach(m => { m.dispose(); m.material.dispose(); }); d.material.dispose(); };   // geometri paylaşılır, silinmez
      K[0].onBeforeRender = () => { LED_ZAMAN.value = performance.now() / 1000; if (surum !== this.surum && son) son(); };   // her karede yalnız zaman (akan ışığı ekran kartı hesaplar)
      return d;
    }
  }
  const LEDROTA = new LedRota();
  FZ.LEDROTA = LEDROTA;
  FZ.ledRota = (g, o) => LEDROTA.olustur(g, o);
  const eskiSetLine = FZ.setLine;   // FZ.setLine(rota, noktalar) LED rotada da çalışsın
  FZ.setLine = (l, pts) => (l && l.ciz ? l.ciz(pts) : eskiSetLine(l, pts));
  // HAREKETLİ CİSMİN İZİ: cisim ilerledikçe arkasına ok bırakır (laboratuvar masaları bunu kullanır)
  FZ.izBirak = (g, n, P, o) => { const z = n.led_ || (n.led_ = { r: LEDROTA.olustur(g, o), p: [] }), s = z.p[z.p.length - 1]; if (s && s.distanceTo(P) < 0.04) return z.r; z.p.push(P.clone()); if (z.p.length > 600) z.p.shift(); return z.r.ciz(z.p); };
  FZ.izSil = (n) => { if (n && n.led_) { n.led_.r.yokEt(); n.led_ = null; } };
})();
