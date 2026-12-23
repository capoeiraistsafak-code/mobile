/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// İNSAN MODELİ — programdaki bütün insanlar (ayakta duran, vagon yolcusu, kürekçi, sıradaki yolcu) bu dosyadan çıkar; görünüm değişecekse yalnız burası değişir.
// Görünüş SEVİMLİ çizgi film insanıdır (gerçekçi yetişkin yüzü ürkütücü duruyordu). Araştırmadan alınan ölçüler: boy 1,8 = 4,5 baş; yuvarlak yüz, yüksek alın; iri gözler başın orta çizgisinin
// altında, içinde iki parıltı; küçük düğme burun; dolgun pembe yanak; kalkık yumuşak kaş; gülümseyen ağız. Ten düz ve temizdir, kırışık/gölge çizilmez. +x yönüne bakar, ayaklar y = 0.
// Hız: bütün insanlar TEK malzeme ve TEK resim (yüz, saç, kumaş) kullanır; renk köşelerdedir. Gövde + baş + bacak tek çizimdir, dönen kollar ikişer parçadır. Aynı insan ikinci kez hesaplanmaz.
//   INSAN.ayakta(g, renk, b, kiz)          : a.kollar = [sol, sağ] omuzdan döner; FZ.koluUzat(a, i, nokta) kolu dirsekten bükerek uzatır
//   INSAN.heykel(renk, kiz)                : kolları da tek parça, hiç kımıldamayan insan (kalabalık için)
//   INSAN.oturan({ renk, kiz, el, parca }) : oturan insanın geometrisi; oturağın üstü y = 0. el: iki elin tuttuğu yer. parca: 'hepsi' | 'bas' | 'bassiz' | 'ust' (kolsuz bel üstü) | 'alt' (bacaklar)
//   INSAN.kolIK(ust, alt, omuz, hedef, dirsekYonu) : kol parçalarını omuzdan hedefe dirsek bükerek yerleştirir
(function () {
  const T = window.THREE, PI = Math.PI, UST = 0.276, ALT = 0.294, OT = 0.775, BY = 0.9, KY = 0.92, CENE = 1.392;   // üst kol, dirsek–avuç; oturunca gövdenin inme payı; gövde ve kol boy katları; çenenin yeri
  const TEN = [0xf3c6a0, 0xdda57c, 0xf8d2b4, 0xe8b48e], SAC = [0x3a2417, 0x5a371f, 0x7a4a26, 0x2c1c14, 0x91592c];
  const say = renk => (renk * 2654435761 >>> 0) % 997, ara = (T0, y) => { let i = 0; while (i < T0.length - 2 && y > T0[i + 1][0]) i++; const a = T0[i], b = T0[i + 1], t = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))), s = t; return a.map((v, k) => v + (b[k] - v) * s); };
  const g2 = (x, s) => Math.exp(-x * x / (2 * s * s));

  // ---------- ORTAK RESİM: üstte dört yüz, altta saç, kumaş, kot ve düz beyaz ----------
  let MAL = null; const HUC = { sac: 0, kumas: 1, kot: 2 }, DUZ = [0.875, 0.25];
  function malzeme() { if (MAL) return MAL; const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024; const c = cv.getContext('2d'); c.scale(2, 2); c.fillStyle = '#fff'; c.fillRect(0, 0, 1024, 512); let tohum = 7; const r = () => (tohum = tohum * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 4; i++) yuz(c, i);
    for (let i = 0; i < 520; i++) { const v = r(), x = r() * 256; c.strokeStyle = v < .55 ? `rgba(0,0,0,${.08 + r() * .22})` : `rgba(255,255,255,${.1 + r() * .3})`; c.lineWidth = .8 + r() * 1.6; c.beginPath(); c.moveTo(x, 256); c.bezierCurveTo(x + r() * 14 - 7, 340, x + r() * 14 - 7, 430, x + r() * 10 - 5, 512); c.stroke(); }
    c.save(); c.beginPath(); c.rect(256, 256, 768, 256); c.clip(); c.fillStyle = '#fff'; c.fillRect(256, 256, 768, 256); c.filter = 'none';
    for (let i = 0; i < 26; i++) { const x = 262 + r() * 244, y = 262 + r() * 244, b = 12 + r() * 26, G = c.createRadialGradient(x, y, 0, x, y, b); G.addColorStop(0, 'rgba(0,0,0,.07)'); G.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = G; c.fillRect(256, 256, 256, 256); }
    for (let i = 0; i < 1500; i++) { c.fillStyle = r() < .5 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.12)'; c.fillRect(512 + r() * 254, 256 + r() * 256, 1, 2 + r() * 4); }
    for (const x of [576, 704]) { const G = c.createLinearGradient(x - 34, 0, x + 34, 0); G.addColorStop(0, 'rgba(255,255,255,0)'); G.addColorStop(.5, 'rgba(255,255,255,.22)'); G.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = G; c.fillRect(x - 34, 256, 68, 256); }   // kotun ağarmış önü
    c.fillStyle = '#fff'; c.fillRect(768, 256, 256, 256); c.restore();
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return MAL = new T.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.72 }); }
  // Yüz, metre ile çizilir: yatay z (−0,16…0,16), düşey çeneden yukarı y (0…0,40)
  function yuz(c, i) { const kiz = i > 1; c.save(); c.beginPath(); c.rect(i * 256, 0, 256, 256); c.clip(); c.fillStyle = '#' + TEN[i].toString(16).padStart(6, '0'); c.fillRect(i * 256, 0, 256, 256); c.translate(i * 256 + 128, 256); c.scale(800, -640);
    const leke = (x, y, rx, ry, renk) => { c.save(); c.translate(x, y); c.scale(rx, ry); const G = c.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, renk); G.addColorStop(1, renk.replace(/[\d.]+\)$/, '0)')); c.fillStyle = G; c.beginPath(); c.arc(0, 0, 1, 0, 2 * PI); c.fill(); c.restore(); };
    const oval = (x, y, rx, ry, renk) => { c.fillStyle = renk; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 2 * PI); c.fill(); }, egri = (N, renk, w) => { c.strokeStyle = renk; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(N[0], N[1]); c.quadraticCurveTo(...N.slice(2)); c.stroke(); };
    const [i1, i2] = [['#6b3f1f', '#a86a35'], ['#4a2a16', '#83512b'], ['#3f6b45', '#7fb072'], ['#5a3418', '#9c6431']][i], KAS = ['#4a2e1c', '#3a2416', '#7a4c2a', '#4a2e1c'][i];
    for (const s of [-1, 1]) { const x = s * .06, y = .166; leke(s * .098, .102, .036, .026, `rgba(255,110,100,${kiz ? .42 : .3})`);
      oval(x, y, .0275, .033, '#ffffff'); c.save(); c.beginPath(); c.ellipse(x, y, .0275, .033, 0, 0, 2 * PI); c.clip(); const ix = x - s * .002, iy = y + .001; oval(ix, iy, .0232, .0292, i1); leke(ix, iy - .013, .02, .018, `rgba(${[1, 3, 5].map(k => parseInt(i2.slice(k, k + 2), 16))},1)`); oval(ix, iy + .001, .0128, .0165, '#1a0f0a'); leke(x, y + .034, .03, .016, 'rgba(40,20,20,.35)'); c.restore();
      oval(ix + .008, iy + .011, .0072, .0086, '#ffffff'); oval(ix - .008, iy - .011, .0038, .0045, 'rgba(255,255,255,.85)');                                                          // canlı bakış: iki parıltı
      egri([x - s * .0265, y + .013, x + s * .001, y + .047, x + s * .0285, y + .0115], '#2c1a12', kiz ? .0058 : .0042); if (kiz) { egri([x + s * .0265, y + .015, x + s * .033, y + .018, x + s * .037, y + .025], '#2c1a12', .0042); egri([x + s * .021, y + .024, x + s * .027, y + .029, x + s * .0295, y + .036], '#2c1a12', .0036); }   // kirpik
      egri([x - s * .021, .2235, x + s * .004, kiz ? .24 : .2385, x + s * .029, .2225], KAS, kiz ? .0056 : .0088); }                                                                      // kaş
    leke(0, .116, .017, .012, 'rgba(255,120,95,.28)');                                                                                                                                    // burun ucu
    if (i % 2) { egri([-.03, .078, 0, .052, .03, .078], '#8a3b32', .0048); egri([-.011, .054, 0, .049, .011, .054], 'rgba(200,90,80,.5)', .0036); }                                       // kapalı gülümseme
    else { c.beginPath(); c.moveTo(-.03, .079); c.quadraticCurveTo(0, .068, .03, .079); c.bezierCurveTo(.027, .055, .014, .046, 0, .046); c.bezierCurveTo(-.014, .046, -.027, .055, -.03, .079); c.save(); c.clip(); c.fillStyle = '#8f3636'; c.fillRect(-.04, .03, .08, .06); oval(0, .046, .017, .01, '#f28b8b'); oval(0, .079, .021, .0125, '#fff'); c.restore(); egri([-.0305, .079, 0, .068, .0305, .079], '#8a3b32', .0034); }   // açık gülümseme
    for (const s of [-1, 1]) egri([s * .033, .084, s * .0365, .08, s * .035, .0745], 'rgba(170,80,60,.5)', .0032); c.restore(); }   // yanak çizgisi

  // ---------- KESİTLERDEN ÖRÜLEN PARÇA ----------
  // kesit: [x, y, z, a, b, gölge = 1]; a: ön–arka, b: yan yarıçap. Kesitler yola dik durur.
  class Orgu {
    constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; }
    izgara(satir, sutun, nokta) { const b = this.p.length / 3, W = sutun + 1, R = new T.Color();
      for (let i = 0; i < satir; i++) for (let j = 0; j <= sutun; j++) { const q = nokta(i, j % sutun, j); this.p.push(...q.p); R.setHex(q.renk); const k = q.k == null ? 1 : q.k; this.c.push(R.r * k, R.g * k, R.b * k); this.u.push(...q.u); }
      const n = new Float32Array(satir * W * 3), P = this.p, v = (i, j) => (b + i * W + j) * 3; for (let i = 0; i < satir - 1; i++) for (let j = 0; j < sutun; j++) { const A = b + i * W + j, B = A + 1, C = A + W, D = C + 1; for (const U of [[A, C, B], [B, C, D]]) { this.i.push(...U); const [a, e, f] = U.map(k => k * 3), x1 = P[e] - P[a], y1 = P[e + 1] - P[a + 1], z1 = P[e + 2] - P[a + 2], x2 = P[f] - P[a], y2 = P[f + 1] - P[a + 1], z2 = P[f + 2] - P[a + 2], N = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]; for (const k of U) for (let m = 0; m < 3; m++) n[(k - b) * 3 + m] += N[m]; } }
      for (let i = 0; i < satir; i++) { const a = i * W * 3, e = a + sutun * 3; for (let m = 0; m < 3; m++) n[a + m] = n[e + m] = n[a + m] + n[e + m]; }
      for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; this.n.push(n[i] / l, n[i + 1] / l, n[i + 2] / l); } return this; }
    /** renk: sayı; o: { n: kenar sayısı, hucre: 'kumas' | 'kot' | 'sac', us: köşelilik (2 = elips), dal: (açı, kesit) → yarıçap katı, taban: en alçak y } */
    boru(K, renk, o = {}) { const N = o.n || 12, us = 2 / (o.us || 2), V = K.map(q => new T.Vector3(q[0], q[1], q[2])), F = []; let on = new T.Vector3(1, 0, 0), ot = null;
      V.forEach((p, i) => { const t = V[Math.min(i + 1, V.length - 1)].clone().sub(V[Math.max(i - 1, 0)]).normalize(); if (ot && t.dot(ot) < 0) t.negate(); ot = t; if (i === 0 && Math.abs(t.x) > .9) on.set(0, 1, 0); on = on.clone().addScaledVector(t, -on.dot(t)).normalize(); F.push([on, on.clone().cross(t)]); });
      const h = o.hucre ? HUC[o.hucre] : -1, us_ = (v) => Math.sign(v) * Math.abs(v) ** us;
      return this.izgara(K.length, N, (i, j, jj) => { const a = j / N * 2 * PI, k = K[i], d = o.dal ? o.dal(a, i) : 1, A = us_(Math.cos(a)) * k[3] * d, B = us_(Math.sin(a)) * k[4] * d, [f, s] = F[i], y = k[1] + f.y * A + s.y * B; return { p: [k[0] + f.x * A + s.x * B, o.taban != null ? Math.max(o.taban, y) : y, k[2] + f.z * A + s.z * B], renk, k: k[5], u: h < 0 ? DUZ : [(h + .02 + .96 * jj / N) / 4, .01 + .48 * (1 - i / (K.length - 1))] }; }); }
    ekle(o, m) { const b = this.p.length / 3, v = new T.Vector3(), nm = m && new T.Matrix3().getNormalMatrix(m); for (let i = 0; i < o.p.length; i += 3) { v.fromArray(o.p, i); if (m) v.applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromArray(o.n, i); if (m) v.applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); } for (const q of o.c) this.c.push(q); for (const q of o.u) this.u.push(q); for (const q of o.i) this.i.push(q + b); return this; }
    geo() { const g = new T.BufferGeometry(), F = (a, n) => new T.Float32BufferAttribute(a, n); g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('uv', F(this.u, 2)); g.setAttribute('color', F(this.c, 3)); g.setIndex(this.i); return g; }
  }

  // ---------- BAŞ ----------
  // y çeneden yukarı: [y, ön, arka, yarı en]
  const BAS = [[0, .05, .0, .008], [.004, .078, -.012, .036], [.018, .107, -.036, .074], [.045, .127, -.066, .107], [.08, .138, -.094, .132], [.12, .143, -.118, .1475], [.16, .1445, -.136, .154], [.205, .147, -.149, .1565], [.25, .146, -.152, .1545], [.29, .137, -.145, .146], [.325, .118, -.127, .128], [.355, .089, -.1, .1], [.378, .054, -.066, .064], [.391, .022, -.032, .028], [.394, .001, -.007, .002]];
  const yum = (i, n) => i === 0 || i === n - 1, kafa = (a, y) => { const [, f, b, w] = ara(BAS, y), cx = f * .45 + b * .55, c = Math.cos(a); return [cx + c * (c > 0 ? f - cx : cx - b), y, Math.sin(a) * w]; };
  { const S = []; for (let i = 0; i <= 60; i++) { const y = .394 * i / 60; S.push(ara(BAS, y)); } for (let t = 0; t < 3; t++) { const E = S.map(q => q.slice()); S.forEach((q, i) => { if (!yum(i, S.length)) for (let k = 1; k < 4; k++) q[k] = (E[i - 1][k] + 2 * E[i][k] + E[i + 1][k]) / 4; }); } BAS.splice(0, BAS.length, ...S); }   // kesitler yumuşatılır
  function bas(o, kiz, tip, sac) { const Y = []; for (const [a, b, n] of [[0, .02, 4], [.02, .09, 5], [.09, .15, 9], [.15, .33, 8], [.33, .394, 6]]) for (let i = 0; i < n; i++) Y.push(a + (b - a) * i / n); Y.push(.394); const N = 32;
    o.izgara(Y.length, N, (i, j) => { const t = j / N * 2 * PI, a = t - .45 * Math.sin(t), y = Y[i], p = kafa(a, y), w = ara(BAS, y)[3], z = p[2], on = Math.cos(a) > 0; if (on) p[0] += .02 * Math.exp(-((z / .0165) ** 2 + ((y - .12) / .0155) ** 2)) + .005 * g2(Math.abs(z) - .088, .026) * g2(y - .1, .024);   // düğme burun ve dolgun yanak
      return { p, renk: 0xffffff, k: y < .02 ? .86 + .14 * y / .02 : 1, u: [(tip + .5 + Math.max(-.48, Math.min(.48, (on ? z : Math.sign(z || 1) * w) / .32))) / 4, .5 + .5 * Math.max(.02, Math.min(.98, on ? y / .4 : .75))] }; });
    for (const s of [-1, 1]) o.boru([[-.012, .112, s * .14, .001, .001], [-.012, .118, s * .149, .014, .012], [-.018, .14, s * .158, .023, .013], [-.022, .163, s * .163, .027, .012], [-.02, .182, s * .16, .02, .011], [-.016, .192, s * .152, .001, .001]], TEN[tip], { n: 10 });   // kulak
    // saç: kafanın üstünde yumuşak, dolgun kabuk; alında tutam tutam iner
    const CZ = kiz ? [[0, .272], [.45, .262], [.9, .238], [1.25, .2], [1.5, .165], [1.75, .175], [2.2, .11], [PI, .06]] : [[0, .272], [.5, .276], [.95, .262], [1.3, .235], [1.48, .19], [1.68, .19], [1.85, .2], [2.2, .13], [PI, .07]], M = 40, S = 11;
    o.izgara(S, M, (i, j, jj) => { const a = (M - j) % M / M * 2 * PI, A = a > PI ? 2 * PI - a : a, on = Math.max(0, Math.cos(a)), t = i / (S - 1), dil = Math.sin(a * (kiz ? 6 : 7) + .9), h = ara(CZ, A)[1] - .014 * dil * Math.min(1, on * 2.2), y = .394 - (.394 - h) * t ** 1.5, p = kafa(a, y), d = [p[0] + .003, (p[1] - .19) * .9, p[2]], l = Math.hypot(...d);
      const kal = (.024 + (kiz ? .008 : .018) * on * g2(t - .68, .24)) * Math.min(1, (1 - t) * 3.2 + .16 * on) * (1 + .13 * dil * t) + .001; return { p: p.map((v, k) => v + d[k] / l * kal), renk: sac, k: .86 + .14 * Math.min(1, (1 - t) * 3), u: [(.02 + .96 * jj / M) / 4, .01 + .48 * (1 - t)] }; });
    if (kiz) { o.boru([[-.13, .3, 0, .02, .02], [-.19, .325, 0, .03, .034], [-.235, .318, 0, .05, .056], [-.275, .27, 0, .058, .068], [-.285, .195, 0, .056, .068], [-.272, .115, 0, .046, .056], [-.255, .045, 0, .028, .035], [-.258, .005, 0, .003, .003]], sac, { n: 14, hucre: 'sac', dal: (a, i) => 1 + .06 * Math.sin(a * 5 + i * .7) });
      o.boru([[-.17, .317, 0, .03, .03], [-.177, .32, 0, .04, .043], [-.192, .326, 0, .041, .044], [-.2, .328, 0, .032, .035]], 0xff5fa2, { n: 14 }); }
    else o.boru([[-.02, .405, .012, .012, .02], [-.022, .425, .014, .012, .018], [-.012, .442, .018, .007, .011], [.004, .449, .02, .001, .001]], sac, { n: 8, hucre: 'sac' }); }   // tepedeki tutam

  // ---------- GÖVDE, BACAK, KOL ----------
  function boyun(o, kiz, tip) { const r = kiz ? .046 : .056; o.boru([[-.014, 1.465, 0, r, r], [-.014, 1.5, 0, r, r, .95], [-.012, 1.54, 0, r, r, .86], [-.01, 1.6, 0, r, r, .8]], TEN[tip], { n: 14 }); }
  function govde(o, kiz, renk) { const K = kiz ? [[0, .955, 0, .092, .145, .8], [0, .99, 0, .095, .148], [0, 1.06, 0, .084, .124], [0, 1.14, 0, .088, .13], [.008, 1.22, 0, .108, .144], [.012, 1.265, 0, .114, .15], [.004, 1.32, 0, .1, .155], [-.004, 1.37, 0, .087, .16], [-.009, 1.412, 0, .071, .157], [-.013, 1.437, 0, .06, .136], [-.014, 1.458, 0, .058, .092], [-.014, 1.476, 0, .057, .066], [-.014, 1.486, 0, .056, .06], [-.014, 1.492, 0, .053, .056], [-.014, 1.482, 0, .047, .048, .7]]
        : [[0, .94, 0, .11, .166, .8], [0, .975, 0, .113, .165], [0, 1.06, 0, .108, .154], [.002, 1.15, 0, .112, .162], [.006, 1.24, 0, .121, .178], [.004, 1.31, 0, .12, .186], [-.002, 1.37, 0, .108, .194], [-.008, 1.415, 0, .088, .192], [-.012, 1.442, 0, .072, .168], [-.014, 1.466, 0, .069, .115], [-.014, 1.486, 0, .067, .08], [-.014, 1.5, 0, .066, .07], [-.014, 1.507, 0, .063, .066], [-.014, 1.497, 0, .057, .058, .7]];
    o.boru(K, renk, { n: 22, hucre: 'kumas', us: 2.35 }); if (kiz) return;
    o.boru([[0, .925, 0, .109, .166], [0, .935, 0, .114, .171], [0, .962, 0, .114, .171], [0, .97, 0, .109, .165]], 0x1d1511, { n: 22, us: 2.35 }); o.boru([[.106, .948, 0, .013, .017], [.117, .948, 0, .013, .017], [.119, .948, 0, .001, .001]], 0xb8bec6, { n: 8, us: 6 }); }   // kemer ve tokası
  const KOT = 0x33496f;
  function kalca(o, kiz, renk) { o.boru(kiz ? [[0, .83, 0, .05, .08], [0, .86, 0, .098, .158], [0, .9, 0, .108, .17], [0, .97, 0, .098, .155]] : [[0, .81, 0, .03, .05, .7], [0, .835, 0, .092, .14, .8], [0, .88, 0, .115, .17], [0, .95, 0, .112, .167]], kiz ? renk : KOT, { n: 20, hucre: kiz ? 'kumas' : 'kot', us: 2.3 }); }
  function ayakkabi(o, x, y, z, kiz) { const L = kiz ? .93 : 1, c = kiz ? 0xf1f2f4 : 0x2b2f37, t = y + .02; o.boru([[-.082, .05, 0, .002, .002], [-.074, .052, 0, .036, .03], [-.03, .058, 0, .05, .036], [.03, .056, 0, .046, .039], [.09, .04, 0, .034, .045], [.14, .032, 0, .024, .043], [.172, .028, 0, .013, .029], [.182, .026, 0, .002, .003]].map(q => [x + q[0] * L, y + q[1], z, q[3], q[4] * L]), c, { n: 12, taban: t });
    o.boru([[-.09, .012, 0, .012, .002], [-.08, .012, 0, .012, .034], [-.02, .012, 0, .012, .038], [.04, .012, 0, .012, .043], [.1, .012, 0, .012, .049], [.15, .012, 0, .012, .044], [.18, .012, 0, .012, .028], [.19, .012, 0, .012, .002]].map(q => [x + q[0] * L, y + q[1], z, q[3], q[4] * L]), kiz ? 0xdb2777 : 0xf3f4f6, { n: 8, us: 5 }); }
  function bacak(o, kiz, z) { if (!kiz) o.boru([[0, .9, z * .9, .088, .078], [.002, .8, z * 1.02, .089, .083], [.004, .68, z * 1.04, .078, .074], [.006, .56, z * 1.04, .066, .063], [.006, .5, z * 1.04, .063, .06, .93], [-.002, .43, z * 1.04, .062, .059], [-.008, .33, z * 1.04, .063, .058], [-.006, .2, z * 1.04, .056, .052], [.0, .09, z * 1.04, .056, .05], [.006, .055, z * 1.04, .06, .051, .85], [.006, .06, z * 1.04, .05, .042, .5]], KOT, { n: 14, hucre: 'kot' });
    else o.boru([[0, .7, z, .064, .058, .7], [.004, .56, z, .055, .051], [.008, .49, z, .05, .046], [.0, .43, z, .046, .043], [-.012, .34, z, .05, .045], [-.01, .24, z, .041, .037], [-.004, .14, z, .031, .029], [-.004, .06, z, .032, .029]], TEN[2], { n: 12 });
    ayakkabi(o, .0, 0, z * 1.04, kiz); }
  // oturan insanın bacağı: kalça → diz (ileri) → bilek (aşağı); diz: oturaktan dizin ilerisi, ay: bileğin [x, y] yeri
  function bacakOtur(o, kiz, z, ay = [.5, -.4]) { const D = [.44, .075], r = kiz ? .88 : 1, m = kiz ? 0x33415c : KOT, G = (q, w) => [ (D[0] + (ay[0] - D[0]) * q), D[1] + (ay[1] - D[1]) * q, z, w * r, w * r * .95]; o.boru([[-.04, .09, z * .9, .06, .06], [.03, .09, z * .95, .088 * r, .084 * r], [.18, .088, z, .083 * r, .078 * r], [.32, .084, z, .07 * r, .067 * r], [.405, .078, z, .064 * r, .061 * r], [.44, .045, z, .062 * r, .06 * r], G(.25, .06), G(.45, .061), G(.72, .053), G(.93, .052), G(1, .055)], m, { n: 14, hucre: 'kot' }); ayakkabi(o, ay[0] + .005, ay[1] - .07, z, kiz); }
  // kol parçaları: üst kol omuzdan −y yönünde (dirsek y = −UST), ön kol dirsekten −y yönünde (avuç y = −ALT)
  const kisalt = o => new Orgu().ekle(o, new T.Matrix4().makeScale(1, KY, 1));
  const kolUst = (...a) => kisalt(kolUst_(...a)), kolAlt = (...a) => kisalt(kolAlt_(...a));
  function kolUst_(kiz, renk, tip) { const o = new Orgu(), r = kiz ? .82 : 1; o.boru([[-.004, .034 * r, 0, .004, .004], [-.004, .03 * r, 0, .026 * r, .024 * r], [-.003, .014 * r, 0, .047 * r, .042 * r], [0, -.02, 0, .057 * r, .05 * r], [0, -.06, 0, .058 * r, .052 * r], [0, -.11, 0, .056 * r, .051 * r], [0, -.185, 0, .055 * r, .051 * r], [0, -.192, 0, .053 * r, .049 * r], [0, -.18, 0, .044 * r, .041 * r, .5]], renk, { n: 14, hucre: 'kumas' });
    return o.boru([[0, -.15, 0, .043 * r, .041 * r, .7], [0, -.21, 0, .043 * r, .04 * r, .92], [0, -.265, 0, .038 * r, .037 * r], [0, -.3, 0, .036 * r, .036 * r], [0, -.325, 0, .025 * r, .025 * r], [0, -.335, 0, .002, .002]], TEN[tip], { n: 12 }); }
  function kolAlt_(kiz, tip, yumruk) { const o = new Orgu(), r = kiz ? .84 : 1, c = TEN[tip]; o.boru([[0, .034 * r, 0, .002, .002], [0, .026 * r, 0, .024 * r, .024 * r], [0, .0, 0, .037 * r, .036 * r], [.001, -.05, 0, .0405 * r, .038 * r], [.001, -.11, 0, .036 * r, .033 * r], [0, -.18, 0, .028 * r, .024 * r], [0, -.235, 0, .025 * r, .0185 * r], [0, -.262, 0, .03 * r, .018 * r], [0, -.3, 0, .041 * r, .017 * r], [0, -.335, 0, .041 * r, .0145 * r], [0, -.35, 0, .034 * r, .009 * r]], c, { n: 12 });
    if (yumruk) return o.boru([[0, -.285, 0, .002, .002], [0, -.292, 0, .034 * r, .026 * r], [0, -.32, 0, .043 * r, .035 * r], [0, -.348, 0, .04 * r, .033 * r], [0, -.366, 0, .02 * r, .017 * r], [0, -.37, 0, .002, .002]], c, { n: 12, us: 2.8 });
    [.031, .0104, -.0104, -.0305].forEach((x, i) => { const L = [.052, .06, .057, .046][i] * r, X = x * r, w = .0104 * r; o.boru([[X, -.335, 0, w, w * .9], [X * 1.03, -.338 - L * .5, .001, w * .96, w * .88], [X * 1.02, -.338 - L * .9, .005, w * .8, w * .72], [X, -.341 - L, .007, .001, .001]], c, { n: 7 }); });
    return o.boru([[.024 * r, -.262, .002, .011, .01], [.043 * r, -.29, .006, .0125, .0105], [.053 * r, -.318, .01, .0105, .009], [.056 * r, -.34, .012, .001, .001]], c, { n: 7 }); }

  // ---------- KURULUM (aynı insan bir kez hesaplanır) ----------
  const KAYIT = new Map(), al = (k, f) => { let g = KAYIT.get(k); if (!g) KAYIT.set(k, g = f()); return g; };
  const kimlik = (renk, kiz) => { const s = say(renk); return { tip: (kiz ? 2 : 0) + s % 2, sac: SAC[(s >> 1) % SAC.length] }; }, omuzZ = kiz => kiz ? .145 : .175, OMY = 1.405 * BY;
  const GOV = () => new T.Matrix4().makeScale(1, BY, kizEn), kizEn = .93, basM = () => new T.Matrix4().makeTranslation(-.004, CENE, 0), ekleBas = (o, kiz, K) => { const b = new Orgu(); bas(b, kiz, K.tip, K.sac); o.ekle(b, basM()); };
  const ustKisim = (o, kiz, renk, K) => { const g = new Orgu(); govde(g, kiz, renk); boyun(g, kiz, K.tip); o.ekle(g, GOV()); };
  function gvAyakta(renk, kiz) { const S = new Orgu(), o = new Orgu(), K = kimlik(renk, kiz); ustKisim(S, kiz, renk, K); ekleBas(S, kiz, K); kalca(o, kiz, renk); [-1, 1].forEach(s => bacak(o, kiz, s * (kiz ? .078 : .088)));
    if (kiz) o.boru([[0, 1.0, 0, .1, .15], [0, .985, 0, .102, .158], [0, .93, 0, .11, .172], [0, .84, 0, .13, .192], [0, .7, 0, .152, .214], [0, .56, 0, .168, .234], [0, .54, 0, .17, .236], [0, .545, 0, .163, .229, .5], [0, .7, 0, .14, .2, .4]], 0x2c3550, { n: 40, hucre: 'kumas', us: 2.35, dal: (a, i) => 1 + (i > 2 ? .022 * (i > 6 ? 5 : i - 1) / 2.2 : 0) * Math.cos(a * 10) }); return S.ekle(o, GOV()); }   // pileli etek
  const orta = new T.Vector3(), Y_ = new T.Vector3(0, -1, 0);
  /** Dirsek yeri: iki kemik boyuna göre; hedef kol boyundan uzaksa kol dümdüz uzanır */
  function dirsek(O, H, yon) { const d = H.clone().sub(O), L = Math.max(.12, d.length()), u = d.normalize(), k = Math.max(1, L / (UST + ALT - .002)), a = UST * k, b = ALT * k, c = (a * a + L * L - b * b) / (2 * a * L), h = a * Math.sqrt(Math.max(0, 1 - c * c)), p = yon.clone().addScaledVector(u, -yon.dot(u)); if (p.lengthSq() < 1e-6) p.set(-u.y, u.x, 0); return { E: O.clone().addScaledVector(u, a * c).addScaledVector(p.normalize(), h), k }; }
  const parlat = (o, A, B, k, q0) => { o.position.copy(A); o.quaternion.setFromUnitVectors(Y_, orta.copy(B).sub(A).normalize()); o.scale.set(1, k, 1); };
  const INSAN = {
    UST, ALT, malzeme, kolGeo: (renk, kiz, yumruk) => { const t = kimlik(renk, kiz).tip; return [al(`u${renk}${kiz}`, () => kolUst(kiz, renk, t).geo()), al(`a${t}${yumruk}`, () => kolAlt(kiz, t, yumruk).geo())]; },
    ag(geo) { const m = new T.Mesh(geo, malzeme()); m.castShadow = true; return m; },
    kolIK(ust, alt, O, H, yon) { const { E, k } = dirsek(O, H, yon); parlat(ust, O, E, k); parlat(alt, E, H, k); },
    ayakta(g, renk = 0x2563eb, b = 1, kiz = false) { kiz = !!kiz; const a = new T.Group(); a.scale.setScalar(b); g.add(a); a.add(INSAN.ag(al(`g${renk}${kiz}`, () => gvAyakta(renk, kiz).geo()))); const [u, l] = INSAN.kolGeo(renk, kiz, false);
      a.kollar = [-1, 1].map(s => { const k = new T.Group(); k.position.set(-.008, OMY, s * omuzZ(kiz)); a.add(k); const dn = new T.Group(); k.add(dn); dn.rotation.x = -s * .07; dn.add(INSAN.ag(u)); const alt = INSAN.ag(l); alt.position.y = -UST; alt.rotation.z = .16; alt.scale.z = s < 0 ? 1 : -1; dn.add(alt); k.dn = dn; k.alt = alt; k.yan = s; return k; });
      a.kiz = kiz; return a; },
    /** Ayakta duran insanın i. kolunu (0 sol, 1 sağ) yerel hedefe uzatır */
    uzat(a, i, H) { const k = a.kollar[i], O = k.position, { E, k: s } = dirsek(O, H, new T.Vector3(-.35, -1, k.yan * .55)); k.scale.set(1, 1, 1); k.dn.rotation.set(0, 0, 0); k.quaternion.setFromUnitVectors(Y_, E.clone().sub(O).normalize()); k.dn.scale.set(1, s, 1); const y = H.clone().sub(E).normalize().applyQuaternion(k.quaternion.clone().invert()); k.alt.quaternion.setFromUnitVectors(Y_, y); },
    heykel(renk, kiz = false) { return INSAN.ag(al(`h${renk}${kiz}`, () => { const o = gvAyakta(renk, kiz), t = kimlik(renk, kiz).tip, M = new T.Matrix4(), N = new T.Matrix4(); [-1, 1].forEach(s => { M.makeRotationX(-s * .07).setPosition(-.008, OMY, s * omuzZ(kiz)); o.ekle(kolUst(kiz, renk, t), M); N.makeRotationZ(.2).setPosition(0, -UST, 0); o.ekle(kolAlt(kiz, t, false), M.clone().multiply(N)); }); return o.geo(); })); },
    oturan({ renk = 0x2563eb, kiz = false, el = null, parca = 'hepsi', ay } = {}) { return al(`o${renk}${kiz}${parca}${el}${ay}`, () => { const o = new Orgu(), u = new Orgu(), K = kimlik(renk, kiz), hep = parca === 'hepsi';
      if (hep || parca !== 'alt') { if (parca !== 'bas') ustKisim(u, kiz, renk, K); if (parca !== 'bassiz') ekleBas(u, kiz, K); o.ekle(u, new T.Matrix4().makeTranslation(0, -OT, 0)); }
      if (hep || parca === 'bassiz' || parca === 'alt') { const c = new Orgu(); kalca(c, false, renk); o.ekle(c, new T.Matrix4().makeTranslation(0, -.82, 0)); [-1, 1].forEach(s => bacakOtur(o, kiz, s * .095, ay)); }
      if (el && (hep || parca === 'bassiz')) [-1, 1].forEach(s => { const O = new T.Vector3(-.008, OMY - OT, s * omuzZ(kiz)), H = new T.Vector3(el[0], el[1], s * el[2]), { E, k } = dirsek(O, H, new T.Vector3(-.3, -1, s * .5)), m = new T.Object3D(); parlat(m, O, E, k); m.updateMatrix(); o.ekle(kolUst(kiz, renk, K.tip), m.matrix); parlat(m, E, H, k); m.updateMatrix(); o.ekle(kolAlt(kiz, K.tip, true), m.matrix); });
      return o.geo(); }); },
    /** [[geometri, malzeme]…] listesini tek geometride toplar (yolcular tek çizim olsun) */
    topla(L) { if (!L.length) return []; const o = new Orgu(); L.forEach(([g]) => { const A = g.attributes; o.ekle({ p: A.position.array, n: A.normal.array, c: A.color.array, u: A.uv.array, i: g.index.array }); }); return [[o.geo(), malzeme()]]; },
    ucgen: a => { let n = 0; a.traverse(o => { if (o.isMesh) n += o.geometry.index.count / 3; }); return n; },
  };
  window.INSAN = INSAN;
})();
