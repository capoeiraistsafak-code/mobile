/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// HİKÂYELER — ÜNİVERSİTE 4–7: Young Çift Yarık (ışık tiyatrosu), Dalga–Parçacık İkiliği (böcek müzesi), Belirsizlik İlkesi (eski köşk), Schrödinger (boya fabrikası)
(function () {
  const T = window.THREE, PI = Math.PI, HK = FZ.HK, HO = FZ.HO, { K, G, S, Ku, B, H: Hl, Std, m: MT } = HK, V3 = HO.V3, FM = HO.fm, F = HO.F, tr = HO.tr, plaket = HO.plaket, sin = Math.sin, cos = Math.cos, sik = (v, a, b) => Math.max(a, Math.min(b, v)), yum = HO.yum, AE = HO.artiEksi;
  const oynar = a => { a.traverse(q => { q.userData.oynar = true; }); return a; };
  const isik = [[0, 4.8, 3.4, 30], [-5, 4, 3, 16], [5, 4, 3, 16]];
  const renkNm = l => l >= 640 ? 0xff2020 : l >= 595 ? 0xff7a1a : l >= 565 ? 0xffe21a : l >= 500 ? 0x2bff4a : l >= 450 ? 0x2b7bff : l >= 400 ? 0x8b2bff : 0x6d28d9;
  const ayak = (d, x, z, y, w = 1.6) => { for (const s of [-1, 1]) K(d, B(.08, y, .08), MT.koyu(), x + s * w, y / 2, z); };



})();
