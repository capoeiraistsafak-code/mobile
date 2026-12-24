/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// JEST MOTORU (JEST): konuşan kişilerin ve Teneke'nin el kol hareketleri tek yerden. Görünüm değişecekse yalnız burası değişir.
//   İlke: üst kol gövdeye yakın durur, dirsek bükülür, eller göğüs ile bel arasında gezer. Hareket cümleye bağlıdır (soru, ünlem, "ben", anlatma);
//   el bir yere gider, orada biraz durur, sonra yumuşakça iner. Kol omuzdan sallanmaz, gövde zıplamaz.
//   JEST.basla(a, metin)              : konuşma başlarken cümleye uygun hareketleri sıraya koyar (a: kişinin modeli)
//   JEST.insan(a, { kon, dt, t, w })  : insanın kolları (w: yürüyüşün payı; yürürken jest yapılmaz)
//   JEST.teneke(a, { kon, dt, t, serbest }) : Teneke'nin körüklü kolları
(function () {
  const T = window.THREE, SIFIR = [0, 0, 0, 0];
  /* insan duruşu: [sol, sağ], her biri [öne kaldırma, yana açma, içe çevirme, dirsek bükme] (radyan) */
  const YARIM = [.05, .03, .1, .3];
  const DUR = {
    sagla: [YARIM, [.3, .06, .22, 1.35]], solla: [[.3, .06, .22, 1.35], YARIM],
    iki: [[.24, .07, .16, 1.3], [.24, .07, .16, 1.3]], ac: [[.2, .13, -.42, 1.3], [.2, .13, -.42, 1.3]],
    ben: [YARIM, [.12, .16, .98, 1.95]], vurgu: [YARIM, [.46, .08, .1, 1.72]], dinlen: [[.03, .02, .1, .2], [.03, .02, .1, .2]] };
  /* Teneke duruşu: el, omuzdan [öne, yukarı, dışa] kadar uzakta (metre); null: kol iner */
  const TEN = { sagla: [null, [.33, -.13, .06]], solla: [[.33, -.13, .06], null], iki: [[.31, -.14, .02], [.31, -.14, .02]], ac: [[.27, -.1, .2], [.27, -.1, .2]], ben: [null, [.3, -.2, -.14]], vurgu: [null, [.32, 0, .13]], dinlen: [null, null] };
  const SURE = 1.15;   /* bir duruş en az bu kadar sürer (s) */
  function duzen(metin) { const m = (metin || '').replace(/<[^>]+>/g, ''), C = m.match(/[^.!?…:]+[.!?…:]*/g) || [m], P = []; let t = 0, k = m.length, son = '';
    C.forEach((c, i) => { const s = c.length / 60; if (P.length && t - P[P.length - 1][0] < SURE) { t += s; return; } let d = /\?/.test(c) ? 'ac' : /(^|\s)(ben|bana|benim|bence|beni|bende|biz|bizim)(\s|[.,!’'])/i.test(c) ? 'ben' : /!/.test(c) ? 'vurgu' : ['iki', 'sagla', 'solla'][(k + i) % 3]; if (d === son) d = d === 'sagla' ? 'iki' : 'sagla'; P.push([t, d]); son = d; t += s; });
    return P; }
  const JEST = window.JEST = { DUR, TEN,
    basla(a, metin) { if (a) a.jest = Object.assign(a.jest || {}, { P: duzen(metin), t: 0, bek: 0 }); },
    /** O anki duruşun adı. Yazı bitince eller kısa süre yerinde kalır, sonra iner */
    durus(j, kon, dt) { if (kon) { if (!j.P || j.bitti) { j.P = j.P && !j.bitti ? j.P : [[0, 'sagla'], [1.7, 'iki'], [3.4, 'ac'], [5.1, 'solla']]; if (j.bitti) j.t = 0; j.bitti = false; } j.t += dt; j.bek = .55; let d = 'sagla'; const son = j.P[j.P.length - 1][0] + 1.7, t = j.P.length > 1 && j.t > son ? j.t % son : j.t; for (const p of j.P) if (t >= p[0]) d = p[1]; return j.ad = d; }
      if (j.bek > 0) { j.bek -= dt; if (j.bek <= 0) j.bitti = true; return j.ad; } return null; },
    /** Yay gibi yumuşak yaklaşma: hızlanır, yavaşlar, taşmaz */
    yay(x, v, h, dt, w = 7.5) { const n = Math.max(1, Math.ceil(dt / .02)), e = dt / n; for (let i = 0; i < n; i++) for (let k = 0; k < x.length; k++) { v[k] += ((h[k] - x[k]) * w * w - 2 * w * v[k]) * e; x[k] += v[k] * e; } },
    insan(a, { kon, dt, t, w }) { const j = a.jest || (a.jest = {}); if (!j.x) { j.x = [SIFIR.slice(), SIFIR.slice()]; j.v = [SIFIR.slice(), SIFIR.slice()]; } const d = JEST.durus(j, kon, dt), H = d ? DUR[d] : null, s = 1 - w;
      a.kollar.forEach((q, i) => { const h = (H ? H[i] : SIFIR).slice(); /* konuşma ritmi: el, sözcüklerle birlikte azıcık iner kalkar */ if (kon && h[3] > 1) { h[3] += Math.sin(t * 6.1 + i) * .09; h[2] += Math.sin(t * 2.3 + i * 2) * .06; } JEST.yay(j.x[i], j.v[i], h, dt); const x = j.x[i];
        q.rotation.x = -q.yan * x[1] * s; q.rotation.y = q.yan * x[2] * s; /* yürüyüş motoru kolu yalnız yürürken yazar: dururken tamamı buradan verilir, üst üste birikmez */ const k = w > 0 ? 1 : 0; q.rotation.z = q.rotation.z * k + (x[0] + Math.sin(t * 1.5 + i) * .015) * s; q.alt.rotation.z = (k ? q.alt.rotation.z : .16) + x[3] * s; }); },
    teneke(a, { kon, dt, t, serbest }) { const j = a.jest || (a.jest = {}), d = JEST.durus(j, kon && serbest, dt), H = d && serbest ? TEN[d] : null; if (!j.p) { j.p = [null, null]; j.q = [[0, 0, 0], [0, 0, 0]]; }
      return [0, 1].map(i => { const s = i ? 1 : -1, k = a.kol[i]; if (!serbest) { j.p[i] = null; return null; } const h = H && H[i]; if (!h && !j.p[i]) return null; k.rotation.z = 0; const D = [0, -.4, .07]; if (!j.p[i]) { j.p[i] = D.slice(); j.q[i] = [0, 0, 0]; } const x = j.p[i], hd = h ? h.slice() : D; if (h && kon) { hd[1] += Math.sin(t * 6.1 + i) * .018; hd[2] += Math.sin(t * 2.3 + i) * .015; } JEST.yay(x, j.q[i], hd, dt, 7);
        if (!h && Math.hypot(x[0] - D[0], x[1] - D[1], x[2] - D[2]) < .012) { j.p[i] = null; return null; } return k.localToWorld(new T.Vector3(x[0], x[1], s * x[2])); }); } };
})();
