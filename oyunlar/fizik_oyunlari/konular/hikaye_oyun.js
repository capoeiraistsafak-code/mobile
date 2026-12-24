/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// ================================================================
// hikaye_oyun.js — KISA YAZIM: AYT, üniversite ve seçmeli konuların hikâyeleri bununla yazılır (HO.bolum ve HO.oyun üstüne kurulu).
//   HO.kisa({ ad, sayfa, isik, kisi: [x, z], cek: [[göz], [bakış]], kur(g, d) → o, giris: [['ece', '…']…], oyun: c => ({…}), sonra(c), bitis, cozuk, dur })
//     c = { H, o, X, et(yazı, yer) → etiket, sim(dt => bitti mi), an(sn, k => …), el(nokta işlevi) } — etiketler oyun bitince kendiliğinden kalkar
//   oyun: { ad, gorev, ipucu, tnk: [x, z, açı] | null, kad: [x, y0, y1, z, en] | kam: [[göz], [bakış]],
//           kol: [{ p: () => V3, cek(nokta, ilk), dik: 'z' | 'y', r }]  parmakla çekilen tutamaklar,
//           dugme, bas(id), birak(id), kare(dt), goster(), dene: async () => true | 'neden olmadı' | { ara: 'devam sözü' }, geri(), cozum(), denemeler: [() => ayarla…] | oto(bk) }
//   HO.salon({…}) kapalı, HO.saha({…}) açık hava: köşeleri yan yana tek mekân · HO.topuz(g, x, y, z) çekilecek kırmızı topuz
// ================================================================
(function () {
  const T = window.THREE, PI = Math.PI, HK = FZ.HK, HO = FZ.HO, { K, G, S, Ku, B, H: Hl, Std, m: MT } = HK, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  HO.V3 = V3;
  HO.topuz = (g, x, y, z, renk = 0xdc2626, r = .13) => { const a = G(g, x, y, z); K(a, Ku(r, 20, 14), Std(renk, .1, .3, { emissive: renk, emissiveIntensity: .25 })); K(a, Hl(r * 1.25, .018, 8, 28), MT.celik()); a.traverse(q => { q.userData.oynar = true; }); return a; };
  const topla = (H, [x, z]) => { H.koy('teneke', x, z, -90); H.koy('ece', x - 1.2, z - .3, -70); H.koy('can', x + 1.2, z - .3, -110); };
  HO.topla = topla;

  /** Bir canlı oyunu kurar ve oynatır */
  HO.oyna = async (H, o, f, kisi) => { const L = [], c = { H, o, X: null, et: (t, v, s) => { const e = H.etiket(t, v || V3(), s); L.push(e); return e; }, an: (sn, k) => H.canlandir(sn, k), el: p => { H.kisi.teneke.tut = p ? [null, p] : null; }, sim: k => H.soz(r => { let t = 0; const dur = H.surekli(dt => { dt = Math.min(dt, .05); t += dt; const s = k(dt, t); if (s) { dur(); r(s); } }); }) }, A = f(c);
    H.gizle('ece'); H.gizle('can'); if (A.tnk) H.koy('teneke', ...A.tnk); else H.gizle('teneke'); H.kam(...(A.kam || HO.kadraj(...A.kad))); if (A.goster) A.goster();
    const dene = async X => { if (X.mes) return; X.mes = true; H.hataSil(); let s; try { s = await A.dene(X); } catch (e) { SISTEM.hata('hikâye oyunu', e); s = 'Tın… bir vida yerinden oynadı. Bir daha deneyelim.'; } if (s === true) { SFX.ding(); await H.bekle(.8); X.mes = false; return X.bit(); } if (s && s.ara) { SFX.ok(); H.mesaj(s.ara, 'Teneke', true); await H.bekle(s.sn || 1.4); } else if (s) { X.yanlis(s); await H.bekle(1.7); } if (A.geri) await A.geri(s); if (A.goster) A.goster(); X.mes = false; };
    await HO.oyun(H, { ad: A.ad, gorev: A.gorev, ipucu: A.ipucu, dugme: A.dugme || (A.dene ? [{ id: 'b', ad: A.dugmeAd || 'Dene ▶', ana: 1 }] : []), kur: X => { c.X = X; if (A.basla) A.basla(X); if (A.goster) A.goster(); },
      tut: A.kol ? (p, X) => { if (X.mes) return null; let s = null, en = 1e9; for (const k of A.kol) { if (k.kapali && k.kapali()) continue; const q = H.ekran(k.p()), m = Math.hypot(q.x - p.x, q.y - p.y); if (m < (k.r || 135) && m < en) { en = m; s = k; } } if (!s) return null; const n = s.dik === 'y' ? V3(0, 1, 0) : V3(0, 0, 1), w = s.p().clone(), ilk = H.duzlem(p, n, w); if (s.al) s.al(X); SFX.click(); return { tut: r => { const q = H.duzlem(r, n, w); if (q && ilk && !X.mes) { s.cek(q.add(w).sub(ilk), w, X); if (A.goster) A.goster(); } }, birak: () => { if (s.birak) s.birak(X); } }; } : null,
      bas: (id, X) => { if (id === 'b' && A.dene) dene(X); else if (A.bas && !X.mes) { A.bas(id, X); if (A.goster) A.goster(); } }, birak: A.birak ? (id, X) => A.birak(id, X) : null, kare: A.kare ? (dt, X) => A.kare(Math.min(dt, .05), X) : null, sonuc: () => { if (A.cozum) A.cozum(); if (A.goster) A.goster(); },
      oto: async (X, bk) => { if (A.oto) return A.oto(X, bk, () => dene(X)); for (const d of A.denemeler) { if (!H.oyuncu) return; d(); if (A.goster) A.goster(); await bk(500); await dene(X); await bk(200); } } });
    L.forEach(e => { if (H.etk.includes(e)) e.sil(); }); c.el(null); if (A.bitti) A.bitti(); if (kisi) topla(H, kisi); };

  /* konuşan kişilerin ayakları mesaj kutusunun üstünde kalsın: bakış noktası buna göre alçalır */ const kisKam = (g, l, kz) => { const d = g[2] - kz, D = g[2] - l[2]; if (d < 2 || D < 2) return l; const cy = .17 * d, y = g[1] + (cy - g[1]) * D / d; return y < l[1] ? [l[0], y, l[2]] : l; };
  HO.kisa = b => { const k = b.kisi || [0, 3.4]; if (b.giris) b.giris = b.giris.map(q => q[2] ? [q[0], q[1], q[2], kisKam(q[2], q[3], k[1])] : q); const cek = b.cek || [[k[0] + .2, 2, k[1] + 5.7], [k[0] + .2, 1.35, k[1] - .8]];
    return Object.assign({ b, k, cek }, HO.bolum({ ad: b.ad, parca: b.parca, sayfa: b.sayfa, isik: b.isik || 'ic', L: b.L || [[k[0], 5, 4, 30], [k[0] - 6, 4, 4, 16], [k[0] + 6, 4, 4, 16]], yer: { teneke: [k[0], k[1], -90], ece: [k[0] - 1.2, k[1] - .3, -70], can: [k[0] + 1.2, k[1] - .3, -110] }, kam: cek, yolKam: b.yolKam, kis: b.kis, kur: b.kur, cozuk: b.cozuk, dur: b.dur, kendi: b.kendi, once: b.once, yol: b.yol,
      async oyna(H, o) { if (b.giris) await HO.konus(H, b.giris); for (const f of [].concat(b.oyun)) await HO.oyna(H, o, f, k); if (b.sonra) await b.sonra({ H, o, topla: () => topla(H, k) }); H.kam(...cek); }, bitis: b.bitis })); };

  /** Kapalı mekân: aralarında duvar olmayan, yan yana n bölmeli tek salon */
  HO.salon = ({ n = 3, w = 16, d = 11, h = 6, ad, adW = 9, duvar = '#8fa6b3', alt = '#3f5666', zemin = 'tahta', dis = 0xd0c4ae, gok = 'gunduz', yer = 'cim', saclik, sutun, ek, L, agac = true, giris }) => ({ giris: giris || [-w / 2 - 2.5, d / 2 + 2.6, -.1], koseler: Array.from({ length: n }, (_, i) => [i * w, 0, 0]),
    kur(P, D, o) { HO.dis(P, D, { gok, yer, r: 200, y: -.14 }); if (agac) { HO.ufuk(D, -60, n * w + 40); HO.orman(P, Array.from({ length: 6 + n * 4 }, (_, i) => [-24 + i * 6, -.14, -15 - i * 5 % 3 * 3, 5 + i % 3])); } HO.bina(P, D, { ad, adW, dis, korkuluk: 0xf1ebdf, saclik, sutun, odalar: Array.from({ length: n }, (_, i) => Object.assign({ x: i * w, w: w - .16, d, h, duvar, alt, zemin, acik: i < n - 1, kapi: null }, L && L[i])) }); if (ek) ek(P, D, o); } });
  /** Açık hava: köşeler [[x, y, z]…]; ek(P, D) yerin kendisini kurar */
  HO.saha = ({ koseler, gok = 'gunduz', yer = 'cim', ufuk = 0x4f7a45, agac = true, ek, giris, ara, yol, genis }) => { const X = koseler.map(k => k[0]), a = Math.min(...X), c = Math.max(...X); return { koseler, giris: giris || [a - 10, 4, 0], ara, yol, genis, kur(P, D, o) { HO.dis(P, D, { gok, yer, r: 220 }); if (ufuk) HO.ufuk(D, a - 60, c + 60, ufuk); if (agac) HO.orman(P, Array.from({ length: 14 }, (_, i) => [a - 18 + (c - a + 36) * i / 13, 0, -12 - i * 5 % 4 * 3, 4.5 + i % 3])); if (ek) ek(P, D, o); } }; };
  // ---------- küçük ortak parçalar ----------
  /** Gidilen yolun izi (LED rota) */
  HO.oyunIz = (H, renk, en) => FZ.ledRota(H.g, { renk, en });
  /** Birim boylu silindiri iki nokta arasına gerer (ip, halat, tel) */
  const Y1 = V3(0, 1, 0), f_ = V3(); HO.ger = (m, a, b) => { f_.subVectors(b, a); const L = f_.length() || 1e-4; m.position.addVectors(a, b).multiplyScalar(.5); m.scale.y = L; m.quaternion.setFromUnitVectors(Y1, f_.multiplyScalar(1 / L)); };
  HO.ip = (g, renk = 0xe7d3a3, r = .022) => { const m = K(g, S(r, r, 1, 8), Std(renk, 0, .9)); m.userData.oynar = true; return m; };
  /** Üzerine çizilen ışıklı tahta: a.ciz((c, en, boy) => …) */
  HO.tahta = (g, w, h, x, y, z, ciz, nokta = 200) => { K(g, B(w + .1, h + .1, .05), MT.koyu(), x, y, z - .035).userData.oynar = true; return HK.pano(g, w, h, x, y, z, ciz || ((c, e, b) => { c.fillStyle = '#0b1220'; c.fillRect(0, 0, e, b); }), { isik: 1, oynar: true, nokta }); };
  /** Tahtaya eksen ve kareleri çizer: const { X, Y } = HO.eksen(c, en, boy, { x: [0, 10, 2], y: [0, 5, 1], xad, yad }); X(değer), Y(değer) piksel verir */
  HO.eksen = (c, e, b, o) => { const [x0, x1, dx] = o.x, [y0, y1, dy] = o.y, X = v => e * (.12 + .84 * (v - x0) / (x1 - x0)), Y = v => b * (.86 - .74 * (v - y0) / (y1 - y0)), f = b * .052; c.fillStyle = '#0b1b22'; c.fillRect(0, 0, e, b); c.strokeStyle = 'rgba(148,210,230,.2)'; c.lineWidth = 1.5; for (let v = x0; v <= x1 + dx / 100; v += dx) { c.beginPath(); c.moveTo(X(v), Y(y0)); c.lineTo(X(v), Y(y1)); c.stroke(); if (!o.xgizli) HK.yaz(c, HO.tr(v, 2), X(v), Y(y0) + f * .9, f, '#bae6fd'); } for (let v = y0; v <= y1 + dy / 100; v += dy) { c.beginPath(); c.moveTo(X(x0), Y(v)); c.lineTo(X(x1), Y(v)); c.stroke(); if (!o.ygizli) HK.yaz(c, HO.tr(v, 2), X(x0) - f * .5, Y(v), f, '#bae6fd', 'right'); } c.strokeStyle = '#7dd3fc'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(X(x0), Y(y1)); c.lineTo(X(x0), Y(y0)); c.lineTo(X(x1), Y(y0)); c.stroke(); HK.yaz(c, o.xad || '', X(x1), b * .965, f, '#fde68a', 'right'); HK.yaz(c, o.yad || '', X(x0) - e * .06, b * .055, f, '#fde68a', 'left'); return { X, Y, egri: (fn, renk = '#fb923c', a = x0, z = x1, n = 160) => { c.strokeStyle = renk; c.lineWidth = b * .013; c.beginPath(); for (let i = 0; i <= n; i++) { const v = a + (z - a) * i / n; c[i ? 'lineTo' : 'moveTo'](X(v), Y(fn(v))); } c.stroke(); } }; };
  /** Kitaplardaki gibi yüklü küre: (+) kırmızı, (−) mavi, üstünde işareti */
  HO.yuk = (g, isaret, r = .25, yazi) => { const a = G(g); K(a, Ku(r, 30, 22), Std(isaret > 0 ? 0xdc2626 : 0x1d4ed8, .15, .3)); const m = new T.MeshBasicMaterial({ color: 0xffffff }); K(a, B(r * .8, r * .17, r * .1), m, 0, 0, r * .97); if (isaret > 0) K(a, B(r * .17, r * .8, r * .1), m, 0, 0, r * .97); if (yazi) HO.plaket(a, yazi, Math.max(.6, r * 2.4), .3, 0, -r - .24, 0, '#ffffff'); a.traverse(q => { q.userData.oynar = true; }); return a; };
  /** Eksi – gösterge – artı – dene düğmeleri */
  HO.artiEksi = (ad, eksi, arti, git) => [{ id: 'e', ad: eksi }, { g: 'g', ad }, { id: 'a', ad: arti }, { id: 'b', ad: git, ana: 1 }];
  /** Bombeli kapaklı, demir kuşaklı sandık (tabanı y = 0, en 1) */
  HO.sandik = (g, s = 1) => { const a = G(g), i = G(a); i.scale.setScalar(s); const t = MT.ahsap(), d = MT.pirinc(); K(i, B(1, .42, .62), t, 0, .21, 0); K(i, new T.CylinderGeometry(.31, .31, 1, 22, 1, false, 0, PI), t, 0, .42, 0, 0, 0, PI / 2).rotation.set(0, 0, PI / 2); for (const x of [-.36, 0, .36]) { K(i, B(.07, .44, .65), d, x, .215, 0); const q = K(i, new T.CylinderGeometry(.325, .325, .07, 22, 1, false, 0, PI), d, x, .42, 0); q.rotation.set(0, 0, PI / 2); } K(i, B(.16, .18, .05), d, 0, .42, .33); K(i, S(.03, .03, .03, 12), MT.siyah(), 0, .42, .36, PI / 2); HIZ.duzle(i); a.traverse(q => { q.userData.oynar = true; }); return a; };
  /** Palmiyeler: [[x, z]…] */
  HO.palmiye = (P, L) => { const s = new T.Group(), gv = Std(0x8a6b45, 0, 1), yp = Std(0x3f8f3a, 0, .8, { side: T.DoubleSide }); for (let i = 0; i < 9; i++) K(s, S(.1 - i * .004, .13 - i * .004, .5, 10), gv, .012 * i * i, .24 + i * .46, 0, 0, 0, -.045 * i); const tp = [.97, 4.25]; for (let i = 0; i < 9; i++) { const y = new T.PlaneGeometry(1.9, .42, 6, 2), p = y.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j) + .95, e = p.getY(j) * Math.sin(Math.min(1, x / 1.9 + .12) * PI) * 1.1; p.setXYZ(j, x, .35 * x - .34 * x * x - Math.abs(e) * .35, e); } y.computeVertexNormals(); const m = K(s, y, yp, tp[0], tp[1], 0); m.rotation.y = i * PI * 2 / 9 + (i % 2) * .2; } const c = new FZ.LUNAPARK.Cogul(P, s, L.length), M = new T.Matrix4(); L.forEach(([x, z, b = 1], i) => c.koy(i, M.makeRotationY(i * 1.9).scale(V3(b, b, b)).setPosition(x, 0, z))); c.bitir(); c.L.forEach(q => { q.castShadow = false; q.userData.golgesiz = true; }); };
})();
