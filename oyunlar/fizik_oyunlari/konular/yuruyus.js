/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// ================================================================
// yuruyus.js — YÜRÜYÜŞ MOTORU: bütün insanların yürümesi, koşması, merdiven çıkması tek yerden.
//   Gerçek adım çözümlemesine göre çalışır: ayak yere TOPUKLA basar, taban düzleşir, gövde ayağın üstünden geçer, topuk kalkar, parmak ucuyla itilir, bacak dizden bükülerek öne savrulur.
//   Yere basan ayak yerinde durur (kaymaz): adımın ilerlemesi süreyle değil, gidilen YOLLA ölçülür. Kollar çapraz bacakla birlikte sallanır, dirsek hafif bükülür; kalça iner çıkar, gövde basan ayağa kayar.
//     YURUYUS.adim(insan, { dt, yol, dik, kol })  : her karede bir kez; yol = o karede yatay gidilen yol (m), dik = düşey gidilen yol (merdiven), kol: false → kollara dokunma. Yol 0 ise insan yumuşakça durur.
//     Dönen değer 0–1: yürüyüşün ağırlığı (0 = duruyor).
// ================================================================
(function () {
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, lerp = (a, b, k) => a + (b - a) * k, sik = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), yum = k => k * k * (3 - 2 * k), { KALCA: H0, BILEK: A0, UYLUK: U, BALDIR: B } = window.INSAN.BACAK, LEG = U + B, TOPUK = -.07, BURUN = .1;
  // Hıza göre adım: duruş (ayağın yerde kaldığı) payı ve yerde alınan yol
  //   İki ayrı tempo vardır: yürüyüş ve koşu (kos 0 ya da 1); yalnız tempo değişirken kısa bir geçiş yapılır, arada kalınmaz.
  const olcu = (v, kos = +(v > 2.4)) => { const Dy = sik(.42 + .16 * v, .35, .74), Ly = Dy / .62, Lk = 1.3 + .42 * Math.max(0, v - 1.6), Dk = Math.min(.66, Lk * .36), L = lerp(Ly, Lk, kos), D = lerp(Dy, Dk, kos); return { v, kos, L, D, sf: D / L, on: D * lerp(.46, .4, kos), c: 0, A: lerp(.021, -.024, kos), eg: lerp(.03, .13, kos) }; };
  // Bileğin gövdeye göre yeri ve tabanın eğimi; f: adımın evresi (0 = topuk yere değdi)
  function ayak(o, f) { const taban = t => { const x0 = o.on - o.D * t; let e = 0, px = 0; const tk = lerp(.15, .08, o.kos), kl = lerp(.5, .42, o.kos); if (t < tk) { e = lerp(.34, .12, o.kos) * (1 - t / tk); px = TOPUK; } else if (t > kl) { e = -lerp(1.02, 1.05, o.kos) * ((t - kl) / (1 - kl)) ** 1.4; px = BURUN; } const c = cos(e), s = sin(e); return [x0 + px - px * c - A0 * s, -px * s + A0 * c, e]; };
    if (f < o.sf) return taban(f / o.sf); const u = (f - o.sf) / (1 - o.sf), a = taban(1), b = taban(0), m = -o.L * (1 - o.sf) * .9, u2 = u * u, u3 = u2 * u; return [(2 * u3 - 3 * u2 + 1) * a[0] + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * b[0] + (u3 - u2) * m, lerp(a[1], b[1], yum(u)) + lerp(.035, .2, o.kos) * sin(PI * u ** .8), u < .7 ? lerp(a[2], .06, yum(u / .7)) : lerp(.06, b[2], yum((u - .7) / .3))]; }
  // Kalçanın yüksekliği: iki bacak da yetişecek kadar; tek ayak üstünde en yüksek (koşarken en alçak)
  const hazir = (v, kos) => { const o = olcu(v, kos); let c = 9; for (let i = 0; i < 40; i++) { const f = i / 40, t = f / o.sf; if (t > 1) break; const [q, y] = ayak(o, f), x = q - H0 * sin(o.eg); c = Math.min(c, y + Math.sqrt(Math.max(0, (LEG * .995) ** 2 - x * x)) - o.A * cos(4 * PI * (f - o.sf / 2))); } o.c = Math.min(c, H0 - .012) - H0 * cos(o.eg); return o; };
  const OL = new Map(), al = (v, kos = +(v > 2.4)) => { const n = Math.round(kos * 10), k = Math.round(v * 20) * 11 + n; let o = OL.get(k); if (!o) OL.set(k, o = hazir(Math.round(v * 20) / 20, n / 10)); return o; };
  const yay = u => u <= 0 ? 0 : sik((Math.tan(Math.min(u, 1.05)) * .3 - .02) / .2, 0, 1.5);   // eteğin ucu uyluğun önünde kalır
  const YURUYUS = { ayak, olcu: al,
    adim(a, { dt = 0, yol = 0, dik = 0, kol = true } = {}) { if (!a.bacak) window.INSAN.bacakAyir(a); const b = a.scale.x || 1, Y = a.yr || (a.yr = { f: .62, w: 0, v: 0, dik: 0 }), D = Math.abs(dik) / b, X = yol / b, gider = dt > 0 && X + D > 1e-5, tir = D > X * 1.5;
      if (gider) { const v = Math.min(6, (tir ? D : X) / dt); if (Y.w < .02) { Y.f = .6; Y.v = v; Y.dik = tir ? 1 : 0; } Y.v += (v - Y.v) * (1 - Math.exp(-9 * dt)); Y.dik += ((tir ? 1 : 0) - Y.dik) * (1 - Math.exp(-8 * dt)); Y.w = Math.min(1, Y.w + dt / .24); } else if (dt > 0) Y.w = Math.max(0, Y.w - dt / .3);
      /* tempo: hız sınırın iki yanında oynasa da yürüyüşle koşu arasında gidip gelmez */ if (Y.v > 2.5) Y.kosu = 1; else if (Y.v < 1.9) Y.kosu = 0; Y.k = Y.k == null ? Y.kosu || 0 : sik(Y.k + ((Y.kosu || 0) > Y.k ? 1 : -1) * Math.min(dt / .3, Math.abs((Y.kosu || 0) - Y.k))); const o = al(Math.max(.5, Y.v), yum(Y.k)); if (gider) Y.f = (Y.f + (tir ? D / .56 : X / o.L)) % 1; const w = yum(Y.w), T = Y.dik, d = w * (1 - T);
      if (!w && Y.durgun) return 0; Y.durgun = !w; const f = Y.f, iki = o.A * cos(4 * PI * (f - o.sf / 2)), yan = cos(2 * PI * (f - o.sf / 2)), egik = d * o.eg, iner = d * (o.c + iki) - w * T * .05;
      a.position.y += iner * b; a.rotation.order = 'YXZ'; a.rotation.z = -egik; a.rotation.x = -d * yan * .016; const hx = H0 * sin(egik), hy = H0 * cos(egik) + iner; let on = 0, ar = 0;
      a.bacak.forEach((q, i) => { const e = (f + i * .5) % 1; let [x, y, p] = ayak(o, e); if (T > 0) { const s = e < .6 ? 1 - e / .6 : yum((e - .6) / .4), g = e < .6 ? 0 : sin(PI * (e - .6) / .4); x = lerp(x, .16 - .1 * g, T); y = lerp(y, A0 + .3 * s, T); p = lerp(p, 0, T); } x *= w; y = lerp(A0, y, w) + (gider ? 0 : .03 * sin(PI * w) * (e > .3 ? 1 : 0)); p *= w;
        const dx = x - hx, dy = y - hy, L = Math.min(LEG * .9995, Math.max(.2, Math.hypot(dx, dy))), k = Math.atan2(dx, -dy), u = k + Math.acos(sik((U * U + L * L - B * B) / (2 * U * L), -1)), kx = U * sin(u), ky = -U * cos(u), bl = Math.atan2(L * sin(k) - kx, L * cos(k) + ky);
        q.ust.rotation.z = u + egik; q.diz.rotation.z = bl - u; q.ayak.rotation.z = p - bl; on = Math.max(on, u); ar = Math.max(ar, -u); });
      const dn = d * .075 * cos(2 * PI * f); a.govde.rotation.y = -dn; if (a.etek) { a.etek.rotation.y = -dn * .4; a.etek.morphTargetInfluences[0] = yay(on); a.etek.morphTargetInfluences[1] = yay(ar); }
      if (kol) a.kollar.forEach((k, i) => { const c = cos(2 * PI * (f + i * .5)), yr = lerp(.03 - .4 * c, .1 - .72 * c, o.kos), dr = lerp(.3 - .16 * c, 1.35 - .25 * c, o.kos), tz = 2.1 - .45 * c; k.rotation.z = w * lerp(yr, tz, T); k.alt.rotation.z = lerp(.16, lerp(dr, .7, T), w); k.position.x = -.008 + (i ? -1 : 1) * sin(dn) * .16; });
      return w; } };
  window.YURUYUS = YURUYUS; if (window.FZ) FZ.YURUYUS = YURUYUS;
})();
