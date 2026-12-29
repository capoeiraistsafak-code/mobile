// Boz Motor · Görüş: kameranın gerçekten gördüğü şeyleri seçer (Frustum + Occlusion Culling).
// Saf modül (three yok). Çerçeve dışı zaten çizilmez; burası çerçevede olup dağın arkasında kalanı bulur.
/** Kameradan noktaya giden çizgi arazinin altına giriyor mu? yuk(x,z): zemin yüksekliği, pay: güvenlik payı (metre) */
export function kapali(yuk, cx, cy, cz, x, y, z, pay = 4) {
  const dx = x - cx, dy = y - cy, dz = z - cz, u = Math.hypot(dx, dz); if (u < 24) return false; const n = Math.min(28, Math.max(5, Math.ceil(u / 26)));
  for (let i = 1; i < n; i++) { const k = i / n; if (yuk(cx + dx * k, cz + dz * k) - pay > cy + dy * k) return true }
  return false;
}
/** Kutunun üst yüzündeki dokuz noktanın hepsi arazinin arkasındaysa kutu görünmez */
export function kutuKapali(yuk, cx, cy, cz, x0, z0, x1, z1, ust, pay = 5) {
  if (cx > x0 - 30 && cx < x1 + 30 && cz > z0 - 30 && cz < z1 + 30) return false;
  for (let a = 0; a < 3; a++)for (let b = 0; b < 3; b++)if (!kapali(yuk, cx, cy, cz, x0 + (x1 - x0) * a / 2, ust, z0 + (z1 - z0) * b / 2, pay)) return false;
  return true;
}
/** Kararı saklar ve sırayla yeniler: her nesneye birkaç karede bir bakılır, işlemci yorulmaz */
export class Gizle {
  constructor(tur = 12) { this.tur = tur; this.k = 0; this.d = new WeakMap(); this.say = 0; this.sira = 0 }
  basla() { this.k++; this.say = 0; this.sira = 0 }
  bak(o, f) { let e = this.d.get(o); if (!e) this.d.set(o, e = { k: -99, g: false }); if (e.k < 0 || (this.k + this.sira++) % this.tur === 0 || this.k - e.k > this.tur * 2) { e.k = this.k; e.g = f() } if (e.g) this.say++; return e.g }
}
/** Bir nesne görünmüyorsa kemik ve parça yerleri de hesaplanmaz */
export const uyut = o => { const f = o.updateMatrixWorld; o.updateMatrixWorld = function (z) { if (this.visible) f.call(this, z) }; return o };
