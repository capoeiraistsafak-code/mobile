/* =====================================================================
   KURU KAFA KAYASI (HO.kuruKafa)
   Korsan mağarasının ağzı: tek parça kayadan yontulmuş dev kuru kafa.
   Biçim, taşların üst üste konmasıyla değil uzaklık işleviyle (SDF) yontulur:
   alın, kaş çıkıntısı, göz çukurları, burun boşluğu, elmacık kemikleri, çene.
   Yüzey bir kez hesaplanır, sonra saklanır.
   Yerel eksen: yüz +z yönüne bakar, zemin y = 0, dişlerin önü z ≈ 0.
   ===================================================================== */
(() => {
  const T = THREE, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), K = (p, g, m, x = 0, y = 0, z = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = true; p.add(q); return q; }, HO = FZ.HO, PI = Math.PI, G = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const { min, max, abs, sqrt, sin, cos } = Math;
  // ---------- yontma araçları
  const ekle = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; }, oy = (a, b, k) => -ekle(-a, b, k);
  const elips = (x, y, z, a, b, c) => { const k0 = sqrt(x * x / a / a + y * y / b / b + z * z / c / c), k1 = sqrt(x * x / a / a / a / a + y * y / b / b / b / b + z * z / c / c / c / c); return k1 < 1e-6 ? -min(a, b, c) : k0 * (k0 - 1) / k1; };
  const kapsul = (x, y, z, A, B, ra, rb) => { const bx = B[0] - A[0], by = B[1] - A[1], bz = B[2] - A[2], px = x - A[0], py = y - A[1], pz = z - A[2], h = max(0, min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz))); return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (ra + (rb - ra) * h); };
  const kutu = (x, y, z, a, b, c, r) => { const X = abs(x) - a + r, Y = abs(y) - b + r, Z = abs(z) - c + r; return Math.hypot(max(X, 0), max(Y, 0), max(Z, 0)) + min(max(X, Y, Z), 0) - r; };
  const puruz = (x, y, z) => .1 * sin(x * 1.3 + 1.7 * sin(y * .9)) * sin(y * 1.6 + z * .8) + .055 * sin(x * 3.1 + y * 1.3) * sin(y * 3.7 - z * 2.1) + .03 * sin(x * 7.3 + z * 3) * sin(y * 8.1 + x * 2.3) * sin(z * 6.7);
  /** Kafanın yüzeyine uzaklık */
  const kafa = (X, y, z) => {
    const x = abs(X), s = X < 0 ? -1 : 1; let d = elips(x, y - 6.75, z + 3.5, 3.45, 3.0, 3.7);                         /* kafatası */
    d = ekle(d, elips(x, y - 6.35, z + 1.55, 2.75, 1.9, 1.75), .9);                                                      /* alın */
    d = oy(d, elips(x - 3.75, y - 5.55, z + 1.1, 1.0, 1.5, 1.7), .8);                                                    /* şakak çukuru */
    d = ekle(d, kutu(x, y - 3.65, z + 1.6, 1.75, 1.35, 1.65, .75), .7);                                                  /* üst çene */
    d = ekle(d, kapsul(x, y, z, [.35, 5.62, .12], [2.65, 5.95, -.75], .42, .36), .45);                                   /* kaş çıkıntısı */
    d = ekle(d, kapsul(x, y, z, [2.72, 5.8, -.8], [2.75, 4.35, -.75], .33, .42), .35);                                   /* göz dış kemiği */
    d = ekle(d, kapsul(x, y, z, [1.15, 3.95, -.05], [2.75, 4.2, -.8], .5, .52), .45);                                    /* elmacık */
    d = ekle(d, kapsul(x, y, z, [2.75, 4.2, -.8], [3.3, 4.6, -3.2], .46, .34), .4);                                      /* elmacık yayı */
    d = ekle(d, kapsul(x, y, z, [.0, 5.4, .05], [.0, 4.7, .3], .34, .24), .3);                                           /* burun kemiği */
    d = ekle(d, kapsul(x, y, z, [2.75, 4, -2.6], [2.35, .9, -1.25], .62, .72), .5);                                      /* çene kolu */
    d = ekle(d, kapsul(x, y, z, [2.35, .9, -1.25], [1.75, -.3, -.35], .74, .66), .45);                                   /* çene ucu */
    d = oy(d, elips(x - 2.05, y - 2.85, z - .1, .62, .85, .95), .55);                                                    /* yanak çukuru */
    /* göz çukuru: dışa doğru hafif düşük, derin */ { const a = -.16, u = x - 1.38, v = y - 4.98, p = u * cos(a) - v * sin(a), q = u * sin(a) + v * cos(a); d = oy(d, elips(p, q, z + .25, .98, .84 - p * .07, 2.1), .22); }
    /* burun boşluğu: ters kalp */ d = oy(d, ekle(kapsul(x, y, z, [.05, 4.45, .9], [.3, 3.62, .6], .13, .25), kapsul(x, y, z, [.05, 4.4, -.9], [.28, 3.62, -.9], .13, .25), .5), .1);
    /* ağız: mağaranın girişi */ { const h = 2.62, w = 1.42, e = y > h - w * .55 ? Math.hypot(x / w, (y - h + w * .55) / (w * .55)) - 1 : x / w - 1; d = oy(d, max(e * .8, -(z + 3.2)), .2); }
    d += puruz(X, y, z);
    /* çatlaklar: alında dallanan bir yarık, elmacıkta kısa bir yarık */ if (z > -4.5) { const c1 = abs(X - .95 - .32 * sin(y * 2.3) - (y - 6) * .35) + max(0, 6.35 - y) * 2, c2 = abs(X - 1.75 + .5 * (y - 7.4) - .16 * sin(y * 5)) + max(0, abs(y - 7.7) - .55) * 2, c3 = abs(X + 2.3 + .5 * (y - 4.4) + .12 * sin(y * 7)) + max(0, abs(y - 3.9) - .6) * 2; d += .17 * max(0, 1 - min(c1, c2, c3) / .1); }
    void s; return d; };
  /** Kafanın gömülü olduğu kayalık: arkası, yanları ve tepesi */
  const kayalikD = (x, y, z) => { let d = elips(x + 4.7, y - 1.2, z + 4.6, 2.7, 4.6, 3.2); d = ekle(d, elips(x - 5, y - .8, z + 4.8, 2.9, 3.9, 3.3), .5); d = ekle(d, elips(x + 1.2, y - 3.2, z + 8, 6.6, 6.7, 3.8), .8); d = ekle(d, elips(x - 7.6, y, z + 4.6, 2, 1.9, 2.2), .5); d = ekle(d, elips(x + 7.3, y, z + 4.2, 1.9, 2.3, 2.1), .5); /* kırık katmanlar */ const k = y * 1.5 + .5 * sin(x * .8) + .35 * sin(z * 1.1); return d + .16 * abs(sin(k * PI)) + .22 * sin(x * 1.9 + y * .7) * sin(z * 1.7 + y * 1.1) + puruz(x, y, z) * 1.3; };
  /** Uzaklık işlevinden yüzey (yüzey ağı yöntemi) */
  const yuzey = (f, A, B, h, renkle) => { const nx = Math.ceil((B[0] - A[0]) / h) + 1, ny = Math.ceil((B[1] - A[1]) / h) + 1, nz = Math.ceil((B[2] - A[2]) / h) + 1, D = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k); for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[id(i, j, k)] = f(A[0] + i * h, A[1] + j * h, A[2] + k * h);
    const N = new Int32Array(D.length).fill(-1), P = [], I = [], KE = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], c = new Float32Array(8);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let m = 0; for (let q = 0; q < 8; q++) { c[q] = D[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (c[q] < 0) m++; } if (!m || m === 8) continue; let n = 0, x = 0, y = 0, z = 0; for (const [a, b] of KE) { if (c[a] < 0 === c[b] < 0) continue; const t = c[a] / (c[a] - c[b]); x += (a & 1) + t * ((b & 1) - (a & 1)); y += (a >> 1 & 1) + t * ((b >> 1 & 1) - (a >> 1 & 1)); z += (a >> 2) + t * ((b >> 2) - (a >> 2)); n++; } N[id(i, j, k)] = P.length / 3; P.push(A[0] + (i + x / n) * h, A[1] + (j + y / n) * h, A[2] + (k + z / n) * h); }
    const yuz = (a, b, c_, d, ters) => { if (a < 0 || b < 0 || c_ < 0 || d < 0) return; if (ters) I.push(a, c_, b, a, d, c_); else I.push(a, b, c_, a, c_, d); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = D[id(i, j, k)] < 0; if (o !== D[id(i + 1, j, k)] < 0) yuz(N[id(i, j - 1, k - 1)], N[id(i, j, k - 1)], N[id(i, j, k)], N[id(i, j - 1, k)], !o); if (o !== D[id(i, j + 1, k)] < 0) yuz(N[id(i - 1, j, k - 1)], N[id(i - 1, j, k)], N[id(i, j, k)], N[id(i, j, k - 1)], !o); if (o !== D[id(i, j, k + 1)] < 0) yuz(N[id(i - 1, j - 1, k)], N[id(i, j - 1, k)], N[id(i, j, k)], N[id(i - 1, j, k)], !o); }
    /* yüzey yönü uzaklık işlevinden; oyukların içi koyulaşır (kayanın kendi gölgesi) */ const n = P.length / 3, Q = new Float32Array(P.length), R = new Float32Array(P.length), e = h * .55, v = V3(), r = new T.Color(); for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; v.set(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize(); Q.set([v.x, v.y, v.z], i * 3); let g = 0; for (const u of [.25, .6, 1.2]) g += max(0, u - f(x + v.x * u, y + v.y * u, z + v.z * u)) / u; g = max(.1, 1 - g * .42); renkle(r, x, y, z, v, g); R.set([r.r, r.g, r.b], i * 3); }
    /* doku, üçgenin baktığı eksene göre serilir */ const L = I.length, p = new Float32Array(L * 3), no = new Float32Array(L * 3), re = new Float32Array(L * 3), uv = new Float32Array(L * 2); for (let t = 0; t < L; t += 3) { let a = 0, b = 0, d = 0; for (let q = 0; q < 3; q++) { const i = I[t + q] * 3; a += abs(Q[i]); b += abs(Q[i + 1]); d += abs(Q[i + 2]); } for (let q = 0; q < 3; q++) { const i = I[t + q] * 3, o = (t + q) * 3; for (let m = 0; m < 3; m++) { p[o + m] = P[i + m]; no[o + m] = Q[i + m]; re[o + m] = R[i + m]; } const [U, V] = b > a && b > d ? [P[i], P[i + 2]] : a > d ? [P[i + 2], P[i + 1]] : [P[i], P[i + 1]]; uv[(t + q) * 2] = U * .3; uv[(t + q) * 2 + 1] = V * .3; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(no, 3)); g.setAttribute('color', new T.BufferAttribute(re, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return g; };
  let SAKLI = null;
  const kur = () => { if (SAKLI) return SAKLI; const kemik = new T.Color(0xd3c6aa), koyu = new T.Color(0x8c7d66), tas = new T.Color(0x8a7d6b), yosun = new T.Color(0x5d7a36), ara = new T.Color();
    const yosunla = (r, x, y, z, v, esik) => { const m = v.y - esik + .3 * sin(x * 2.1 + z) * sin(z * 2.7 + y); if (m > 0) r.lerp(yosun, min(.85, m * 2.6)); };
    const kf = yuzey(kafa, [-4.4, -.5, -7.6], [4.4, 10.1, 1.2], .115, (r, x, y, z, v, g) => { r.copy(kemik); /* yağmur izleri aşağı süzülür, dip ıslak ve koyu */ const iz = max(0, sin(x * 5.3 + sin(y * .7) * .8)) * max(0, sin(x * 2.1 + 1)) * .4 + max(0, 1.1 - y) * .4; r.lerp(koyu, min(.75, iz)); yosunla(r, x, y, z, v, .72); ara.copy(r).multiplyScalar(g); r.copy(ara); });
    const ky = yuzey(kayalikD, [-10, -.5, -12.6], [10.4, 10.8, -.4], .3, (r, x, y, z, v, g) => { r.copy(tas); yosunla(r, x, y, z, v, .5); r.multiplyScalar(g); });
    /* dişler: köke doğru daralan, ucu yuvarlak taş dişler; biri kırık */ const pr = [[0, 0], [.55, .02], [.86, .12], [1, .34], [.95, .7], [.72, 1], [0, 1]].map(q => new T.Vector2(...q)), dis = new T.LatheGeometry(pr, 14);
    return SAKLI = { kf, ky, dis }; };
  /** d: grup; kafa (0, 0, z) noktasına oturur. Dönen: { gozler } */
  HO.kuruKafa = (d, z = 0) => { const a = G(d, 0, 0, z), { kf, ky, dis } = kur(), m = HO.kayaMat(0xffffff).clone(); m.vertexColors = true; m.color.set(0xffffff);
    const k = K(a, kf, m), y = K(a, ky, m); for (const q of [k, y]) { q.receiveShadow = true; q.userData.kendi = true; }
    const dm = new T.MeshStandardMaterial({ color: 0xe6d9bb, roughness: .75, map: m.map }), N = 8, im = new T.InstancedMesh(dis, dm, N + 4), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); for (let i = 0; i < N; i++) { const u = i - (N - 1) / 2, b = abs(u), en = b < 1 ? .2 : b < 2 ? .175 : .19, boy = [.74, .66, .72, .6][Math.floor(b)] * (i === 5 ? .5 : 1); im.setMatrixAt(i, M.compose(V3(u * .355, 2.66 - b * b * .035 - boy * .82, -.12 - b * b * .055), q.setFromEuler(e.set(.05, u * .1, u * .025)), V3(en, boy, .16))); } /* alt dişler: iki yanda, yol ortada açık */ for (let i = 0; i < 4; i++) { const s = i < 2 ? -1 : 1, j = i % 2; im.setMatrixAt(N + i, M.compose(V3(s * (1.3 + j * .28), .62 - j * .02, -.12 - j * .22), q.setFromEuler(e.set(PI, 0, s * .06)), V3(.17, .62, .17))); } im.castShadow = true; im.userData.kendi = true; a.add(im);
    /* göz çukurlarının dibinde meşale ışığı: yalnız yumuşak bir kızıllık */ const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,190,90,.95)'); g.addColorStop(.35, 'rgba(255,110,25,.5)'); g.addColorStop(1, 'rgba(255,70,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const gozler = [-1, 1].map(s => { const p = K(a, new T.PlaneGeometry(1.5, 1.3), new T.MeshBasicMaterial({ map: tx, transparent: true, opacity: .75, depthWrite: false, toneMapped: false }), s * 1.4, 4.9, -1.45); p.castShadow = false; p.userData.oynar = p.userData.golgesiz = true; return p; });
    return { gozler, kafa: k }; };
})();
