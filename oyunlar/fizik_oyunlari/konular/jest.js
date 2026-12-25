/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// JEST MOTORU (JEST): konuşan kişilerin ve Teneke'nin el, kol, parmak ve baş hareketleri tek yerden. Görünüm değişecekse yalnız burası değişir.
//   İlke (jest araştırmalarındaki dört evre): HAZIRLIK (el kalkar) → VURUŞ (vurgulanan sözcükte tek, kısa bir iniş) → TUTMA (el kımıldamadan durur) → GERİ ÇEKME (yumuşakça iner).
//   Bir konuşmada en çok 1–3 jest yapılır, kısa sözde kol kalkmaz. Kol sürekli sallanmaz: tutarken ve dinlerken DURUR. İki kol birbirinin aynası gibi oynamaz.
//   Parmaklar bileği hafif gecikmeyle izler; el kapanırken önce serçe, açılırken en son serçe oynar.
//   JEST.basla(a, metin)                        : konuşma başlarken cümleye uygun hareketleri sıraya koyar (a: kişinin modeli)
//   JEST.insan(a, { kon, dt, t, w, kol, bak })  : insan (w: yürüyüşün payı; kol: false → kollar bir şey tutuyor, dokunulmaz; bak: başın döneceği açı)
//   JEST.teneke(a, { kon, dt, t, serbest })     : Teneke'nin körüklü kolları
(function () {
  const T = window.THREE, SIFIR = [0, 0, 0, 0];
  /* insan duruşu: [sol, sağ], her biri [öne kaldırma, yana açma, içe çevirme, dirsek bükme] (radyan) */
  const YARIM = [.04, .02, .06, .16], YARI = [.12, .05, .12, .72];
  const DUR = {
    sagla: [YARIM, [.3, .06, .22, 1.35]], solla: [[.3, .06, .22, 1.35], YARIM],
    iki: [[.2, .06, .16, 1.16], [.27, .08, .14, 1.34]], ac: [[.18, .12, -.36, 1.18], [.22, .14, -.44, 1.34]],
    ben: [YARIM, [.12, .16, .98, 1.95]], vurgu: [YARIM, [.46, .08, .1, 1.72]], goster: [YARI, [.34, .1, .02, 1.2]] };
  /* parmaklar: [baş, işaret, orta, yüzük, serçe]; 0 rahat, 1 kapalı, −.4 açık */
  const RAHAT = [0, 0, 0, 0, 0], EL = { sagla: [-.2, -.2, -.14, -.04, .06], solla: [-.2, -.2, -.14, -.04, .06], iki: [-.2, -.16, -.12, -.06, 0], ac: [-.35, -.3, -.3, -.26, -.2], ben: [-.1, -.2, -.2, -.18, -.12], vurgu: [.7, -.3, .82, .9, .95], goster: [-.3, -.22, -.18, -.1, 0], yuru: [.1, .12, .16, .2, .24], kos: [.6, .62, .7, .74, .78] };
  /* Teneke duruşu: el, omuzdan [öne, yukarı, dışa] kadar uzakta (metre); null: kol iner */
  const TEN = { sagla: [null, [.33, -.13, .06]], solla: [[.33, -.13, .06], null], iki: [[.29, -.16, .02], [.32, -.12, .02]], ac: [[.27, -.12, .18], [.28, -.09, .21]], ben: [null, [.3, -.2, -.14]], vurgu: [null, [.32, 0, .13]], goster: [null, [.34, -.08, .1]] };
  const HARF = 59, ARA = 2.1, KALIS = .9;   /* yazı hızı (harf/s); iki jest arası en az ve son jestin tutulma süresi (s) */
  function duzen(metin, sira) { const m = (metin || '').replace(/<[^>]+>/g, ''), C = m.match(/[^.!?…:]+[.!?…:]*/g) || [m], P = []; let t = 0;
    C.forEach(c => { const b = t; t += c.length / HARF; if (P.length > 2 || P.length && b - P[P.length - 1][0] < ARA) return; const oz = /(^|\s)(ben|bana|benim|bence|beni|bende)(\s|[.,!’'])/i.test(c), d = /\?/.test(c) ? 'ac' : oz ? 'ben' : /!/.test(c) && c.length > 12 ? 'vurgu' : c.length > 34 ? ['sagla', 'goster', 'iki', 'solla'][(sira + P.length) % 4] : null; if (d && !(P.length && P[P.length - 1][1] === d)) P.push([b, d]); });
    return P; }
  const JEST = window.JEST = { DUR, TEN, EL,
    basla(a, metin) { if (!a) return; const j = a.jest || (a.jest = {}); j.sira = (j.sira == null ? a.id % 4 : j.sira) + 1; j.P = duzen(metin, j.sira); j.t = 0; j.bek = 0; j.bas = 1; },
    /** O anki duruşun adı ve başından beri geçen süre (j.gec). Yazı bitince el kısa süre yerinde kalır, sonra iner ve yeni söze kadar dinlenir */
    durus(j, kon, dt) { if (kon && j.P) { j.t += dt; j.ad = null; for (const p of j.P) if (j.t >= p[0]) { j.ad = p[1]; j.gec = j.t - p[0]; } if (j.gec > 3.4) j.ad = null; j.bek = KALIS; return j.ad; } if (j.bek > 0) { j.bek -= dt; j.gec = (j.gec || 0) + dt; return j.bek > 0 ? j.ad : null; } return null; },
    /** Vuruş: el yerine varınca tek, kısa iniş */
    vurus: g => g > .42 && g < .82 ? Math.sin((g - .42) / .4 * Math.PI) : 0,
    /** Yay gibi yumuşak yaklaşma: hızlanır, yavaşlar, taşmaz */
    yay(x, v, h, dt, w = 7.5) { const n = Math.max(1, Math.ceil(dt / .02)), e = dt / n; for (let i = 0; i < n; i++) for (let k = 0; k < x.length; k++) { v[k] += ((h[k] - x[k]) * w * w - 2 * w * v[k]) * e; x[k] += v[k] * e; } },
    insan(a, { kon, dt, t, w, kol = true, bak = 0 }) { const j = a.jest || (a.jest = {}); if (!j.x) { j.x = [SIFIR.slice(), SIFIR.slice()]; j.v = [SIFIR.slice(), SIFIR.slice()]; j.f = [RAHAT.slice(), RAHAT.slice()]; j.b = [0, 0]; j.bv = [0, 0]; j.kp = 1 + a.id % 7 * .5; }
      const d = JEST.durus(j, kon, dt), H = d ? DUR[d] : null, s = 1 - w, vr = d ? JEST.vurus(j.gec) : 0, kos = a.yr && a.yr.k > .5;
      if (kol) a.kollar.forEach((q, i) => { const h = H ? H[i] : SIFIR, on = H && h[3] > 1; JEST.yay(j.x[i], j.v[i], on && vr ? [h[0] - .05 * vr, h[1], h[2], h[3] - .16 * vr] : h, dt, H ? 8 : 5); const x = j.x[i];
        q.rotation.x = -q.yan * x[1] * s; q.rotation.y = q.yan * x[2] * s; /* yürüyüş motoru kolu yalnız yürürken yazar: dururken tamamı buradan verilir, üst üste birikmez */ const k = w > 0 ? 1 : 0; q.rotation.z = q.rotation.z * k + x[0] * s; q.alt.rotation.z = (k ? q.alt.rotation.z : .16) + x[3] * s;
        /* parmaklar */ const P = w > .3 ? (kos ? EL.kos : EL.yuru) : on ? EL[d] : RAHAT, f = j.f[i]; for (let n = 0; n < 5; n++) { const fark = P[n] - f[n]; f[n] += fark * (1 - Math.exp(-dt * (fark > 0 ? 6 + n * 1.3 : 11 - n * 1.3))); } INSAN.parmak(a, i, f); });
      if (!a.bas) return; /* baş: konuşana döner; söze başlarken bir kez hafifçe eğilir. Gövde soluk alır */ const eg = kon && j.t < .7 ? Math.sin(j.t / .7 * Math.PI) * .07 : 0; JEST.yay(j.b, j.bv, [bak * s, eg], dt, 5); a.bas.rotation.y = j.b[0]; a.bas.rotation.z = -j.b[1]; a.govde.scale.x = 1 + .007 * Math.sin(t * 1.6 + a.id);
      /* göz kırpma: 2,5–6 saniyede bir, onda bir saniye */ j.kp -= dt; if (j.kp < 0) { j.kn = (j.kn || a.id) + 1; j.kp = 2.5 + (j.kn * 7919 % 100) / 28; } a.kapak.visible = j.kp < .11; },
    teneke(a, { kon, dt, t, serbest }) { const j = a.jest || (a.jest = {}), d = JEST.durus(j, kon && serbest, dt), H = d && serbest ? TEN[d] : null; if (!j.p) { j.p = [null, null]; j.q = [[0, 0, 0], [0, 0, 0]]; }
      return [0, 1].map(i => { const s = i ? 1 : -1, k = a.kol[i]; if (!serbest) { j.p[i] = null; return null; } const h = H && H[i]; if (!h && !j.p[i]) return null; k.rotation.z = 0; const D = [0, -.4, .07]; if (!j.p[i]) { j.p[i] = D.slice(); j.q[i] = [0, 0, 0]; } const x = j.p[i], hd = h ? h.slice() : D; if (h) hd[1] -= .035 * JEST.vurus(j.gec); JEST.yay(x, j.q[i], hd, dt, h ? 7 : 5);
        if (!h && Math.hypot(x[0] - D[0], x[1] - D[1], x[2] - D[2]) < .012) { j.p[i] = null; return null; } return k.localToWorld(new T.Vector3(x[0], x[1], s * x[2])); }); } };
})();
