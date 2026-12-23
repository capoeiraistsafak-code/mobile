/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// HIZ TRENİ PİSTİ (FZ.PIST) — yalnız hesap: rayın biçimi ve trenlerin hareketi. Çizim s_hiztreni.js dosyasındadır.
// Bütün uzunluklar metre, kütleler kg, süreler saniyedir. g = 9,8 m/s².
// Pist sırası: istasyon → zincirli tırmanış → ilk iniş → hız motoru → büyük döngü → küçük döngü → eğimli viraj → deve sırtı → tümsek → büyük viraj → frenler → istasyon.
// Döngüler gerçek lunaparklardaki gibi klotoid (damla) biçimlidir: altta yarıçap büyük, tepede küçük.
(function (kok) {
  const g = 9.8, PI = Math.PI, DS = 0.25, ALT = 2.2;                       // ALT: en alçak ray yüksekliği
  const ADIM = 2.95;                                                       // art arda iki vagonun merkezleri arası (vagon 2,7 m)
  const ek = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], nok = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], boy = a => Math.hypot(a[0], a[1], a[2]), bir = a => { const l = boy(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, vek = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  /** Klotoid döngü: teğet açısı f, eğrilik altta 1/ra, tepede 1/rt; yükseklik h olacak biçimde ölçeklenir */
  function donguBic(h) { const A = 25, B = 9.6, n = 720, N = []; let x = 0, y = 0, en = 0; for (let i = 0; i <= n; i++) { N.push([x, y, i / n]); en = Math.max(en, y); const f = (i + .5) / n * 2 * PI, k = 1 / A + (1 / B - 1 / A) * (1 - Math.cos(f)) / 2, d = 2 * PI / n / k; x += Math.cos(f) * d; y += Math.sin(f) * d; } const o = h / en; return N.map(q => [q[0] * o, q[1] * o, q[2]]); }

  /** H: ilk tepenin yerden yüksekliği, D: büyük döngünün yüksekliği */
  function kur({ H = 36, D = 22 } = {}) {
    const P = [], IS = {}; let x = -38, z = 22, y = ALT, a = 0, dongu = 0; const koy = () => P.push([x, y, z, a, dongu]), im = ad => { IS[ad] = P.length; };
    const duz = L => { const n = Math.max(1, Math.round(L / DS)); for (let i = 0; i < n; i++) { koy(); x += Math.cos(a) * L / n; z += Math.sin(a) * L / n; } };
    const don = (R, ac, kab = 0, dy = 0) => { const n = Math.round(R * Math.abs(ac) / DS), a0 = a, y0 = y, i_ = Math.sign(ac), cx = x - Math.sin(a) * R * i_, cz = z + Math.cos(a) * R * i_; for (let i = 0; i < n; i++) { const t = i / n; a = a0 + ac * t; x = cx + Math.sin(a) * R * i_; z = cz - Math.cos(a) * R * i_; y = y0 + kab * Math.sin(PI * t) ** 2 + dy * (1 - Math.cos(PI * t)) / 2; koy(); } a = a0 + ac; x = cx + Math.sin(a) * R * i_; z = cz - Math.cos(a) * R * i_; y = y0 + dy; };
    /** Yatayda L ilerlerken dy kadar çıkan ya da inen yokuş: tepe yarıçapı R1, çukur yarıçapı R2 */
    const yam = (dy, L, R1, R2) => { const h = Math.abs(dy), yu = dy > 0; let t = 0; for (let q = 0; q < 60; q++) { const R = R1 + R2, tm = Math.min(1.36, Math.acos(Math.max(-1, 1 - h / R))), f = u => R * Math.sin(u) + (h - R * (1 - Math.cos(u))) / Math.tan(u); if (f(tm) > L) { R1 *= .95; R2 *= .95; continue; } let lo = .02, hi = tm; for (let i = 0; i < 50; i++) { t = (lo + hi) / 2; f(t) > L ? lo = t : hi = t; } break; }
      const Ra = yu ? R2 : R1, Rb = yu ? R1 : R2, sg = yu ? 1 : -1, x0 = x, z0 = z, y0 = y, d1 = Ra * Math.sin(t), c1 = Ra * (1 - Math.cos(t)), c2 = Rb * (1 - Math.cos(t)), du = (h - c1 - c2) / Math.tan(t), n = Math.round(L / DS * 1.2);
      for (let i = 0; i < n; i++) { const u = i / n * L; let q; if (u < d1) q = Ra - Math.sqrt(Ra * Ra - u * u); else if (u < d1 + du) q = c1 + (u - d1) * Math.tan(t); else { const w = L - u; q = h - (Rb - Math.sqrt(Math.max(0, Rb * Rb - w * w))); } x = x0 + Math.cos(a) * u; z = z0 + Math.sin(a) * u; y = y0 + sg * q; koy(); } x = x0 + Math.cos(a) * L; z = z0 + Math.sin(a) * L; y = y0 + dy; };
    const halka = (h, kay) => { const B = donguBic(h), x0 = x, z0 = z, y0 = y, b = P.length, sn = -Math.sin(a), cs = Math.cos(a); dongu = 1; B.forEach(([u, w, t], i) => { const k = kay * t * t * (3 - 2 * t); x = x0 + cs * u + sn * k; z = z0 + Math.sin(a) * u + cs * k; y = y0 + w; if (i < B.length - 1) koy(); }); dongu = 0; return [b, P.length]; };
    duz(66); im('kule'); don(8, -PI); im('z0');                             // istasyon düzlüğü ve ilk dönüş
    yam(H - ALT, 60, 12, 16); im('z1'); don(8, PI); im('tepe');              // zincirli tırmanış, tepe dönüşü
    yam(ALT - H, 42, 10, 25); im('dip'); duz(20); im('m1');                  // ilk iniş, hız motoru
    const D1 = halka(D, -4); duz(Math.max(15, 57 - x)); const D2 = halka(D * .86, -4); duz(Math.max(6, 80 - x)); im('v0');
    don(12, -PI, 0, 6); im('v1');                                            // eğimli viraj (tırmanarak)
    yam(7, 28, 26, 24); im('deve'); yam(-13, 40, 26, 26); duz(4); yam(3.6, 21, 40, 24); im('tums'); yam(-3.6, 21, 40, 24); duz(Math.max(1, x + 38)); im('b0');
    don((22 - z) / 2, -PI, 5); im('son');                                   // büyük viraj
    // ---- yumuşatma (eğrilik sıçramasın) ve eşit aralık ----
    const esit = (Q, n0) => { const s = [0], N = Q.length; for (let i = 0; i < N; i++) { const p = Q[i], q = Q[(i + 1) % N]; s.push(s[i] + Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])); } const L = s[N], n = n0 || Math.round(L / DS), R = [], yer = []; let j = 0; for (let i = 0; i < n; i++) { const t = i * L / n; while (s[j + 1] < t) j++; const f = (t - s[j]) / (s[j + 1] - s[j] || 1), p = Q[j], q = Q[(j + 1) % N]; let da = q[3] - p[3]; da -= Math.round(da / (2 * PI)) * 2 * PI; R.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f, p[3] + da * f, f < .5 ? p[4] : q[4]]); } for (const k of Q._s || []) yer.push(k); return { R, L, s }; };
    let Q = esit(P); const yerS = {}; for (const k in IS) yerS[k] = Q.s[IS[k]] / Q.L; const dS = [D1, D2].map(d => d.map(i => Q.s[i] / Q.L));
    let R = Q.R; const n = R.length, w = 5; for (let t = 0; t < 4; t++) { const E = R.map(q => q.slice()); for (let c = 0; c < 3; c++) { let to = 0; for (let k = -w; k <= w; k++) to += E[(k + n) % n][c]; for (let i = 0; i < n; i++) { R[i][c] = to / (2 * w + 1); to += E[(i + w + 1) % n][c] - E[(i - w + n) % n][c]; } } }
    Q = esit(R, n); R = Q.R; const L = Q.L, ds = L / n, m = i => (i + n) % n;
    const T = R.map((_, i) => bir(ek(R[m(i + 1)], R[m(i - 1)], -1))), K = R.map((_, i) => { const d = ek(T[m(i + 1)], T[m(i - 1)], -1), k = [d[0] / (2 * ds), d[1] / (2 * ds), d[2] / (2 * ds)]; return ek(k, T[i], -nok(k, T[i])); });
    // ---- yatış (bank): viraja göre, tasarım hızında yanal kuvvet kalmasın ----
    const S0 = R.map(q => [-Math.sin(q[3]), 0, Math.cos(q[3])]), U0 = R.map((_, i) => bir(vek(S0[i], T[i])));
    let be = R.map((q, i) => { if (q[4]) return 0; const v2 = Math.max(9, 2 * g * .82 * (H - q[1])), b = i * ds / L < yerS.tepe ? 12 : v2; return Math.max(-1.13, Math.min(1.13, Math.atan(nok(K[i], S0[i]) * b / g))); });
    const kutu = (B, w) => { let to = 0; const C = new Array(n); for (let k = -w; k <= w; k++) to += B[m(k)]; for (let i = 0; i < n; i++) { C[i] = to / (2 * w + 1); to += B[m(i + w + 1)] - B[m(i - w)]; } return C; }; for (let t = 0; t < 3; t++) be = kutu(be, 14);
    const U = R.map((_, i) => bir(ek(U0[i].map(q => q * Math.cos(be[i])), bir(vek(T[i], U0[i])), Math.sin(be[i]))));
    const at = {}; for (const k in yerS) at[k] = yerS[k] * L; const d = dS.map(([p, q]) => { const i0 = Math.round(p * n), i1 = Math.round(q * n); let e = i0; for (let i = i0; i < i1; i++) if (R[i][1] > R[e][1]) e = i; return { bas: p * L, son: q * L, tepe: e * ds, h: R[e][1], r: 1 / boy(K[e]) }; });
    const enY = (a, b) => { let e = Math.round(a / ds); for (let i = e; i < b / ds; i++) if (R[i][1] > R[e][1]) e = i; return e * ds; };
    const PS = { n, L, ds, R, T, U, K, at, d, H, D, park: 57, fren0: 4, zin0: at.z0 - 2, zin1: at.tepe + 1.5, mot0: at.dip + 1, mot1: at.m1 - 1, deve: enY(at.v1, at.deve + 12), tums: enY(at.tums - 8, at.tums + 8), viraj: (at.b0 + L) / 2, vir1: (at.v0 + at.v1) / 2 };
    /** s konumundaki yer, teğet, yukarı yön ve eğrilik vektörü */
    PS.al = s => { const t = ((s % L) + L) % L / ds, i = Math.floor(t) % n, j = (i + 1) % n, f = t - Math.floor(t), k = (A, l) => { const p = A[i], q = A[j]; for (let c = 0; c < 3; c++) l[c] = p[c] + (q[c] - p[c]) * f; return l; }; return { p: k(R, [0, 0, 0]), t: bir(k(T, [0, 0, 0])), u: bir(k(U, [0, 0, 0])), k: k(K, [0, 0, 0]) }; };
    return PS; }

  // ===================== HAREKET =====================
  // Tren (grup): { s: en öndeki vagonun yeri, v, W: vagon listesi (önden arkaya, .kg), mod: 'park' | 'kos', cik: istasyondan çıktı mı }
  const kutle = G => G.W.reduce((a, w) => a + w.kg, 0), arka = G => G.s - (G.W.length - 1) * ADIM;
  /** O anki kuvvetler. ayar: { vz: zincir hızı, vm: motor hızı (0 kapalı), mu, hava } */
  function kuvvet(P, G, ayar, v = G.v) { const M = kutle(G); let Fg = 0, N = 0; const L = G.W.map((w, i) => { const q = P.al(G.s - i * ADIM), kk = [q.k[0] * v * v, q.k[1] * v * v, q.k[2] * v * v], gd = [-g * q.t[1] * -q.t[0], 0, 0]; gd[0] = -g * q.t[1] * q.t[0]; gd[1] = g - g * q.t[1] * q.t[1]; gd[2] = -g * q.t[1] * q.t[2]; const nv = ek(kk, gd), nb = boy(nv), f = -g * q.t[1]; Fg += w.kg * f; N += w.kg * nb; return { q, am: kk, nv, nb, f }; });
    return { M, Fg, Nt: N, hava: ayar.hava ? .6 * (1.6 + .3 * G.W.length) * v * v : 0, L }; }
  /** Bir zaman adımı; sonra G.a (ivme), G.Fk (dışarıdan verilen kuvvet), G.nerede dolar */
  function adimGrup(P, G, ayar, dt, D) {
    if (G.mod === 'park') { G.v = 0; G.a = 0; G.Fk = 0; G.nerede = 'ist'; return; }
    const k = kuvvet(P, G, ayar), M = k.M, son = arka(G), ic = (a, b) => G.s > a && son < b; let hed = null, iv = 0, ge = 0, yer = '', kilit = false;   // hed: istenen hız, iv: en çok ivme, ge: en çok yavaşlama
    if (!G.cik) { hed = 3.5; iv = 1.2; ge = 3; yer = 'cikis'; if (son > P.at.kule - 1) G.cik = 1; if (G.s > P.zin0) G.cik = 1; }
    if (G.cik && ic(P.zin0, P.zin1)) { yer = 'zincir'; kilit = true; const dur = D.kapali(G) && G.s > P.at.z1 - 6; if (G.v < ayar.vz || dur) { hed = dur ? 0 : ayar.vz; iv = 2; ge = 2; } }
    else if (G.cik && son < P.zin0 && G.s < P.zin0 + 4) { hed = 3.5; iv = 1.2; ge = 0; yer = 'cikis'; }
    else if (ayar.vm && G.v > 0 && ic(P.mot0, P.mot1) && G.s < P.mot1 + 2) { hed = ayar.vm; iv = 13; ge = 16; yer = 'motor'; }
    if (G.don && G.s > P.fren0) { const d = D.durak(G) - G.s; yer = 'fren'; if (d < .015 && G.v < .3) { G.mod = 'park'; G.v = 0; G.a = 0; G.don = 0; G.cik = 0; D.vardi(G); return; } hed = d <= 0 ? 0 : Math.min(3, Math.sqrt(2 * .9 * d) + .02); iv = 1.5; ge = 11; kilit = true; }
    const sur = ayar.mu * k.Nt, ser = k.Fg - (G.v > 0 ? 1 : G.v < 0 ? -1 : 0) * k.hava; let F = 0, v1;
    if (hed != null) { const ist = Math.max(-ge, Math.min(iv, (hed - G.v) / dt)), sr = sur * (G.v > 1e-4 ? 1 : 0); if (ge || ist > 0) { F = M * ist - ser + sr; if (yer === 'zincir' && F < 0) F = 0; } v1 = G.v + (ser - sr + F) / M * dt; if (kilit && v1 < 0) v1 = 0; }
    else { if (G.v === 0) v1 = Math.abs(ser) <= sur ? 0 : (ser - Math.sign(ser) * sur) / M * dt; else { const y = Math.sign(G.v); v1 = G.v + (ser - y * sur) / M * dt; if (v1 * y < 0) v1 = 0; } if (kilit && v1 < 0) v1 = 0; }
    G.a = (v1 - G.v) / dt; G.Fk = F; G.nerede = yer; G.s += (G.v + v1) / 2 * dt; G.v = v1;
    G.dur = v1 === 0 && !yer ? (G.dur || 0) + dt : 0;
    if (G.s >= P.L) { G.s -= P.L; G.don = 1; G.tur = (G.tur || 0) + 1; D.tur(G); } }
  /** Bütün trenler: küçük adımlarla ilerletir; değen trenler kenetlenir (momentum korunur) */
  function ilerle(P, GL, ayar, dt, D = {}) { D = Object.assign({ tur() {}, vardi() {}, birles() {}, her() {} }, D);
    D.kapali = G => GL.some(q => q !== G && q.mod === 'kos' && !q.don && q.s > P.at.tepe - 6 && q.s > G.s);
    D.durak = G => { let e = P.park; GL.forEach(q => { if (q !== G && q.s < P.at.kule + 6 && (q.mod === 'park' || q.don && q.s > G.s)) e = Math.min(e, arka(q) - ADIM - 1.3); }); return e; };
    const n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n; for (let i = 0; i < n; i++) { GL.forEach(G => adimGrup(P, G, ayar, h, D));
      for (let a = 0; a < GL.length; a++) for (let b = 0; b < GL.length; b++) { const A = GL[a], B = GL[b]; if (a === b || !A || !B) continue; let f = arka(A) - B.s; if (f > P.L / 2) f -= P.L; if (f < ADIM - .02 && f > -ADIM * .5 && !(A.mod === 'park' && B.mod === 'park')) { const MA = kutle(A), MB = kutle(B), va = A.v, vb = B.v; A.W.push(...B.W); A.v = (MA * va + MB * vb) / (MA + MB); if (A.mod === 'park' && B.mod === 'kos') { A.mod = 'kos'; A.don = 1; A.cik = 1; } GL.splice(b, 1); D.birles(A, B, va, vb, MA, MB); b = -1; } }
      D.her(h); } }
  /** Kancalardaki kuvvet (i ile i+1 arası, + çekme). Zincir en öndeki vagonu çeker; fren, motor ve lastikler bütün vagonlara etki eder */
  function kancalar(P, G, ayar) { if (G.mod === 'park') return G.W.slice(1).map(() => 0); const k = kuvvet(P, G, ayar), y = Math.sign(G.v), T = []; let t = 0; for (let i = G.W.length - 1; i > 0; i--) { const w = G.W[i].kg, o = w / k.M, F = k.L[i].f * w - y * ayar.mu * k.L[i].nb * w - (G.nerede === 'zincir' || G.nerede === 'ist' ? 0 : -G.Fk * o); t += w * G.a - F; T[i - 1] = G.nerede === 'ist' ? 0 : t; } return T; }
  const enerji = (P, G) => ({ Ek: .5 * kutle(G) * G.v * G.v, Ep: G.W.reduce((a, w, i) => a + w.kg * g * P.al(G.s - i * ADIM).p[1], 0) });
  const API = { kur, ilerle, kuvvet, kancalar, enerji, kutle, arka, ADIM, ALT, g };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else kok.FZ.PIST = API;
})(typeof window !== 'undefined' ? window : globalThis);
