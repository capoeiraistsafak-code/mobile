/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır.
 * Bu yazılım ("Fizik Oyunları"), kodu, tasarımı ve içeriği Şafak Ulusoy'un fikrî mülkiyetidir (5846 sayılı Fikir ve Sanat Eserleri Kanunu).
 * Sahibinin yazılı izni olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması, satılması yasaktır.
 */
// =====================================================================================
// LED ROTA MODÜLÜ — sistemdeki BÜTÜN rotalar (kayığın yolu, atış yörüngesi, çembersel yol…) bu sınıftan çizilir.
// Görünüm değişecekse yalnız bu dosya değişir; konu dosyalarına dokunulmaz.
//
// Tasarım: yol boyunca dizilmiş, OKUN KENDİSİ LAMBA olan üçgen oklar (▶) — lazer ışını / ışın kılıcıyla AYNI üç katman:
//   • ÇEKİRDEK : ortada bembeyaz, keskin kenarlı küçük üçgen (lazerin beyaz çekirdeği)
//   • İÇ HALE  : çekirdeği saran, okun renginde güçlü ışıltı; kenarlara doğru yumuşakça söner (okun biçimi bundan görünür)
//   • DIŞ HALE : en dışta okun renginde çok az, üçgen biçimli pırıltı
//   • Işık gidiş yönünde sırayla akar (yol gösteren LED tabelalar gibi)
//   • Renk her rotada farklı olabilir; ok biçimi ve parlaklık HER YERDE AYNIDIR
//   • Eğri yolda oklar eşit aralıkla dizilir, her ok o noktadaki gidiş yönüne bakar
//
// Kullanım:  const r = FZ.ledRota(grup, { renk, en, ara });   // THREE.Group
//            r.ciz(noktalar)   ya da   FZ.setLine(r, noktalar)   // noktalar: gidiş sırasıyla
//            r.ayarla(A, B)                                     // düz rota A → B
//            r.material.color.set(…)                            // rengi sonradan değiştirmek için
// =====================================================================================
(function () {
  const T = window.THREE, FZ = window.FZ;
  const LED_ZAMAN = { value: 0 };   // bütün LED rotaların ortak zamanı (ekran kartına giden tek sayı)
  class LedRota {
    constructor(ayar) {
      this.ayar = Object.assign({
        en: 0.3,            // varsayılan ok boyu (sahne birimi); çağrıda o.en ile verilir
        araOran: 1.6,       // oklar arası = en × araOran
        cekirdek: 0.55,     // beyaz çekirdeğin boyu (okun boyuna oran)
        icOran: 1.25,       // iç hale alanı = en × icOran
        disOran: 1.8,       // dış hale alanı = en × disOran
        disGuc: 0.35,       // dış halenin gücü (az: yalnız hissedilsin)
        akisHizi: 1.2,      // ışık dalgasının hızı (dalga/s)
        dalgaBoy: 6,        // ışık dalgasının boyu (ok sayısı)
        enAz: 0.6,          // en sönük anda parlaklık
        enCok: 120,         // bir rotadaki en çok ok
      }, ayar || {});
      this.tx = null; this.geo = new Map();
    }
    // üçgen biçimli yumuşak ışık dokuları (bir kez üretilir). oran: üçgenin dokuya göre boyu, kuc: ağırlık merkezine göre küçültme, bul: bulanıklık
    doku(ad, oran, kuc, bul) {
      this.tx = this.tx || {}; if (this.tx[ad]) return this.tx[ad];
      const W = 128, c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d'), k = W * oran, m = W / 2, gx = -1 / 6;
      const p = [[0.5, 0], [-0.5, -0.45], [-0.5, 0.45]].map(([a, b]) => [m + k * (gx + (a - gx) * kuc), m + k * b * kuc]);
      x.fillStyle = '#fff'; x.shadowColor = '#fff';
      bul.forEach(bb => { x.shadowBlur = bb; x.globalAlpha = 0.6; x.beginPath(); x.moveTo(...p[0]); x.lineTo(...p[1]); x.lineTo(...p[2]); x.closePath(); x.fill(); });
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return (this.tx[ad] = t);
    }
    // ok ve hale geometrileri (aynı boy için paylaşılır). Yerel eksenler: +x gidiş yönü, +y yüzey normali.
    geometri(en) {
      const k = en.toFixed(4); if (this.geo.has(k)) return this.geo.get(k);
      const A = this.ayar, gx = -1 / 6, q = A.cekirdek;   // gx: üçgenin ağırlık merkezi; çekirdek bu merkeze göre küçültülür
      const sh = new T.Shape([[0.5, 0], [-0.5, 0.45], [-0.5, -0.45]].map(([a, b]) => new T.Vector2(gx + (a - gx) * q, b * q)));
      const cek = new T.ShapeGeometry(sh); cek.rotateX(-Math.PI / 2); cek.scale(en, 1, en);
      const duz = (o) => { const p = new T.PlaneGeometry(1, 1); p.rotateX(-Math.PI / 2); p.scale(en * o, 1, en * o); return p; };
      const g = { cek, ic: duz(A.icOran), dis: duz(A.disOran) }; this.geo.set(k, g); return g;
    }
    olustur(g, o = {}) {
      const A = this.ayar, d = new T.Group(); g.add(d); d.isLedRota = true;
      const en = o.en || A.en, ara = o.ara || en * A.araOran, N = o.sayi || A.enCok, G = this.geometri(en);
      d.material = new T.MeshBasicMaterial({ color: o.renk ?? 0xfacc15 });   // yalnız renk tutucu, çizilmez (rengi sonradan değiştirilebilir)
      const cek = new T.InstancedMesh(G.cek, new T.MeshBasicMaterial({ toneMapped: false, depthWrite: false, transparent: true, side: T.DoubleSide }), N);   // beyaz çekirdek
      const isik = (geo, tx, ek) => new T.InstancedMesh(geo, new T.MeshBasicMaterial({ map: tx, toneMapped: false, transparent: true, depthWrite: false, side: T.DoubleSide, blending: ek ? T.AdditiveBlending : T.NormalBlending }), N);   // iç hale normal karışım: renk açık zeminde de beyaza dönmez
      const ic = isik(G.ic, this.doku('ic', 1 / A.icOran, 1, [12, 6, 2]), false), dis = isik(G.dis, this.doku('dis', 1 / A.disOran, 1, [16, 8]), true);
      // AKAN IŞIK EKRAN KARTINDA: her okun parlaklığı (k) ekran kartında, okun sıra numarası ve zamandan hesaplanır; işlemci her karede yalnız zamanı gönderir
      const katman = [[0.8, 0.25], [0.85, 0.3], [0.6 * A.disGuc, 0.4 * A.disGuc]];   // parlaklık = a + b × k (çekirdek, iç hale, dış hale)
      [cek, ic, dis].forEach((m, j) => { const [ka, kb] = katman[j];
        m.material.onBeforeCompile = sh => { sh.uniforms.uLedT = LED_ZAMAN;
          sh.vertexShader = sh.vertexShader.replace('void main() {', 'uniform float uLedT;\nvoid main() {').replace('#include <color_vertex>', `#include <color_vertex>
            #ifdef USE_COLOR
            { float s = 0.5 + 0.5 * cos(6.2831853 * (float(gl_InstanceID) / ${A.dalgaBoy.toFixed(3)} - uLedT * ${A.akisHizi.toFixed(3)})), k = ${A.enAz.toFixed(3)} + ${(1 - A.enAz).toFixed(3)} * s * s;
              vColor.rgb *= ${ka.toFixed(4)} + ${kb.toFixed(4)} * k; }
            #endif`); };
        m.material.customProgramCacheKey = () => 'ledRota' + j;
        m.count = 0; m.frustumCulled = false; m.renderOrder = 7 - j; m.userData.dekor = m.userData.golgesiz = true; m.castShadow = m.receiveShadow = false;
        m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3); d.add(m); });
      const M4 = new T.Matrix4(), P = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), nrm = new T.Vector3(), C = new T.Color(), beyaz = new T.Color(0xffffff);
      // lambaları yol boyunca diz: düzlemin normali yolun kendisinden bulunur (yatay yol → yukarı, düşey düzlemdeki atış → z)
      d.ciz = (pts) => {
        const n0 = pts.length; d.visible = true; if (n0 < 2) { cek.count = ic.count = dis.count = 0; return d; }
        nrm.set(0, 0, 0); for (let i = 1; i < n0 - 1; i++) { X.subVectors(pts[i], pts[i - 1]); Y.subVectors(pts[i + 1], pts[i]); nrm.add(Z.crossVectors(X, Y)); }
        if (nrm.lengthSq() < 1e-10) { X.subVectors(pts[n0 - 1], pts[0]).normalize(); nrm.set(0, 1, 0); if (Math.abs(X.y) > 0.9) nrm.set(0, 0, 1); }   // düz yol
        nrm.normalize(); if (nrm.y < -0.3 || (Math.abs(nrm.y) <= 0.3 && nrm.z < 0)) nrm.negate();   // lambanın yüzü yukarı ya da kameraya doğru
        let say = 0, kalan = ara / 2;
        for (let i = 1; i < n0 && say < N; i++) {
          X.subVectors(pts[i], pts[i - 1]); const L = X.length(); if (L < 1e-9) continue; X.divideScalar(L); let s = kalan;
          Y.copy(nrm).addScaledVector(X, -nrm.dot(X)); if (Y.lengthSq() < 1e-8) Y.set(0, 1, 0).addScaledVector(X, -X.y); Y.normalize(); Z.crossVectors(X, Y);
          while (s <= L && say < N) { P.copy(pts[i - 1]).addScaledVector(X, s); M4.makeBasis(X, Y, Z).setPosition(P.x + Y.x * 0.012, P.y + Y.y * 0.012, P.z + Y.z * 0.012); cek.setMatrixAt(say, M4); M4.setPosition(P.x + Y.x * 0.009, P.y + Y.y * 0.009, P.z + Y.z * 0.009); ic.setMatrixAt(say, M4);
            M4.setPosition(P.x + Y.x * 0.006, P.y + Y.y * 0.006, P.z + Y.z * 0.006); dis.setMatrixAt(say, M4); say++; s += ara; }
          kalan = s - L;
        }
        cek.count = ic.count = dis.count = say; [cek, ic, dis].forEach(m => { m.instanceMatrix.needsUpdate = true; }); return d;
      };
      d.ayarla = (a, b) => d.ciz([a, b]);
      let sonRenk = -1;
      cek.onBeforeRender = () => {   // akan ışık: parlaklık dalgası gidiş yönünde ilerler (lazerdeki katman renkleriyle aynı)
        LED_ZAMAN.value = performance.now() / 1000;   // her karede yalnız zaman (parlaklığı ekran kartı hesaplar)
        const renk = d.material.color, hx = renk.getHex(); if (hx === sonRenk) return; sonRenk = hx;   // temel renkler yalnız renk değişince yazılır
        C.copy(renk).lerp(beyaz, 0.75); for (let i = 0; i < N; i++) cek.setColorAt(i, C);   // çekirdek: bembeyaz
        for (let i = 0; i < N; i++) { ic.setColorAt(i, renk); dis.setColorAt(i, renk); }   // iç ve dış hale: okun renginde
        [cek, ic, dis].forEach(m => { m.instanceColor.needsUpdate = true; });
      };
      return d;
    }
  }
  const LEDROTA = new LedRota();
  FZ.LEDROTA = LEDROTA;
  FZ.ledRota = (g, o) => LEDROTA.olustur(g, o);
  const eskiSetLine = FZ.setLine;   // FZ.setLine(rota, noktalar) LED rotada da çalışsın
  FZ.setLine = (l, pts) => (l && l.isLedRota ? l.ciz(pts) : eskiSetLine(l, pts));
})();
