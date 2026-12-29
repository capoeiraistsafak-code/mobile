// Boz Motor · Kumaş simülasyonu (Cloth Simulation): bayrak ve pelerin. Saf mantık, çizim kütüphanesi yok.
// Verlet tanecikleri + uzunluk kısıtları. Sabit adımla çalışır; kare hızı düşse de patlamaz.
const { hypot, min, max, sin, sqrt } = Math, ADIM = 1 / 60;
export class Kumas {
  /** en×boy taneciklik kumaş. gen/yuk metre. bag(i,j) → true ise o tanecik dışarıdan tutulur */
  constructor({ en = 9, boy = 7, gen = 1, yuk = 1, bag = (i, j) => j === 0, yercekimi = 9.8, surtunme = .985, tur = 3, ruzgar = 1 } = {}) {
    Object.assign(this, { en, boy, gen, yuk, yercekimi, surtunme, tur, ruzgar, t: 0, kal: 0 }); const n = en * boy; this.p = new Float32Array(n * 3); this.o = new Float32Array(n * 3); this.s = new Uint8Array(n);
    const dx = gen / (en - 1), dy = yuk / (boy - 1), k = this.k = [], ek = (a, b, d, w) => k.push([a, b, d, w]); for (let j = 0; j < boy; j++)for (let i = 0; i < en; i++) { const a = j * en + i; if (bag(i, j)) this.s[a] = 1; if (i) ek(a, a - 1, dx, 1); if (j) ek(a, a - en, dy, 1); if (i && j) { ek(a, a - en - 1, hypot(dx, dy), .5); ek(a - 1, a - en, hypot(dx, dy), .5) } if (i > 1) ek(a, a - 2, dx * 2, .18); if (j > 1) ek(a, a - 2 * en, dy * 2, .18) }
  }
  /** Bütün taneciği verilen işlevle yerine koyar: f(u,v) → [x,y,z] */
  kur(f) { const { p, o, en, boy } = this; for (let j = 0, q = 0; j < boy; j++)for (let i = 0; i < en; i++, q += 3) { const v = f(i / (en - 1), j / (boy - 1)); for (let c = 0; c < 3; c++)p[q + c] = o[q + c] = v[c] } }
  /** Tutulan tanecikler nereye gidecek: f(u,v) → [x,y,z] */
  tut(f) { const { p, o, s, en, boy } = this; for (let j = 0, a = 0; j < boy; j++)for (let i = 0; i < en; i++, a++)if (s[a]) { const v = f(i / (en - 1), j / (boy - 1)), q = a * 3; p[q] = v[0]; p[q + 1] = v[1]; p[q + 2] = v[2]; o[q] = v[0]; o[q + 1] = v[1]; o[q + 2] = v[2] } }
  /** r: rüzgâr hızı {x,y,z}; carp(p,q): p dizisindeki q yerindeki taneciği engelin dışına iter */
  adim(dt, r = { x: 0, y: 0, z: 0 }, carp) { this.kal = min(this.kal + dt, ADIM * 4); while (this.kal >= ADIM) { this.kal -= ADIM; this.tek(ADIM, r, carp) } }
  tek(h, r, carp) {
    const { p, o, s, en, boy, surtunme: f, k } = this, n = en * boy; this.t += h; const g = -this.yercekimi * h * h;
    for (let j = 0, a = 0; j < boy; j++)for (let i = 0; i < en; i++, a++) {
      if (s[a]) continue; const q = a * 3, x = p[q], y = p[q + 1], z = p[q + 2]; let vx = (x - o[q]) * f, vy = (y - o[q + 1]) * f, vz = (z - o[q + 2]) * f;
      // yüzey dikliği kadar rüzgâr yer; küçük girdaplar kumaşı dalgalandırır
      const L = (i ? a - 1 : a) * 3, R = (i < en - 1 ? a + 1 : a) * 3, U = (j ? a - en : a) * 3, D = (j < boy - 1 ? a + en : a) * 3, ax = p[R] - p[L], ay = p[R + 1] - p[L + 1], az = p[R + 2] - p[L + 2], bx = p[D] - p[U], by = p[D + 1] - p[U + 1], bz = p[D + 2] - p[U + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const l = hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const t = this.t, gir = 1 + .55 * sin(t * 3.1 + i * .9 + j * .5) + .35 * sin(t * 7.3 - i * 1.7), wx = r.x * gir - vx / h, wy = (r.y || 0) + sin(t * 5 + i) * hypot(r.x, r.z) * .16 - vy / h, wz = r.z * gir - vz / h, w = (wx * nx + wy * ny + wz * nz) * this.ruzgar * h * h * 2.4;
      vx += nx * w + r.x * h * h * .35; vy += ny * w + g; vz += nz * w + r.z * h * h * .35; const v = hypot(vx, vy, vz), en2 = .25; if (v > en2) { vx *= en2 / v; vy *= en2 / v; vz *= en2 / v } o[q] = x; o[q + 1] = y; o[q + 2] = z; p[q] = x + vx; p[q + 1] = y + vy; p[q + 2] = z + vz
    }
    for (let u = 0; u < this.tur; u++) {
      for (const [a, b, d, w] of k) { const A = a * 3, B = b * 3, sa = s[a], sb = s[b]; if (sa && sb) continue; const dx = p[B] - p[A], dy = p[B + 1] - p[A + 1], dz = p[B + 2] - p[A + 2], l = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, e = (l - d) / l * w * (sa || sb ? 1 : .5); if (!sa) { p[A] += dx * e; p[A + 1] += dy * e; p[A + 2] += dz * e } if (!sb) { p[B] -= dx * e; p[B + 1] -= dy * e; p[B + 2] -= dz * e } }
      if (carp) for (let a = 0; a < n; a++)if (!s[a]) carp(p, a * 3)
    }
  }
  /** En çok ne kadar esnemiş (1 = hiç) */
  esneme() { let m = 1; for (const [a, b, d, w] of this.k) if (w === 1) m = max(m, hypot(this.p[a * 3] - this.p[b * 3], this.p[a * 3 + 1] - this.p[b * 3 + 1], this.p[a * 3 + 2] - this.p[b * 3 + 2]) / d); return m }
}
