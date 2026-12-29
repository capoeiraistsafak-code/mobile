// Boz Motor · Binek ve yelkenli fiziği. Saf mantık, çizim kütüphanesi yok.
const { sin, cos, atan2, min, max, abs, exp, hypot, PI } = Math; const ac = a => { a %= 2 * PI; return a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a };
const sin01 = (v, a, b) => v < a ? a : v > b ? b : v;

/** Binek: ağır gövde. Yön değiştirmek zaman alır, hızlandıkça dönüş genişler, dik yamaçta yavaşlar, derin suya girmez. */
export class Binek {
  constructor({ x = 0, y = 0, z = 0, yaw = 0, tiris = 9.5, dortnal = 12.5 } = {}) { Object.assign(this, { x, y, z, yaw, tiris, dortnal, v: 0, vy: 0, st: 1, hava: 0, don: 0, egim: 0, olay: [] }) }
  /** g: {x,z} istenen yön (dünya, boyu 0..1), kos, zipla. D: {zemin(x,z,y), su(x,z), it(p,r,H)} */
  adim(dt, g, D) {
    this.olay.length = 0; const m = min(1, hypot(g.x, g.z)), hed = m > .1 ? atan2(g.x, g.z) : this.yaw, fark = ac(hed - this.yaw), ters = abs(fark) > 2.2 && this.v > 3;
    const kos = !!g.kos && m > .5 && this.st > .02; this.st = sin01(this.st + dt * (kos && this.v > this.tiris * .8 ? -.055 : .09), 0, 1);
    const donH = this.v < .6 ? 2.4 : max(1.15, 2.9 - this.v * .125), don = sin01(fark * 3.2, -donH, donH) * (m > .1 ? 1 : 0); this.don += (don - this.don) * min(1, dt * 6); this.yaw = ac(this.yaw + this.don * dt);
    const e = 1, s = sin(this.yaw), c = cos(this.yaw), eg = (D.zemin(this.x + s * e, this.z + c * e, this.y + .5) - D.zemin(this.x - s * e, this.z - c * e, this.y + .5)) / (2 * e); this.egim += (sin01(eg, -1, 1) - this.egim) * min(1, dt * 7);
    let hiz = (kos ? this.dortnal : this.tiris * (m < .55 ? .3 : .82)) * m * (abs(fark) > .9 ? .45 : 1) * (ters ? 0 : 1); hiz *= eg > .25 ? max(.12, 1 - (eg - .25) * 1.3) : eg < -.45 ? .75 : 1; if (g.yavas) hiz *= g.yavas;
    this.v += (hiz - this.v) * (1 - exp(-dt * (hiz > this.v ? 1.25 : m < .1 ? 2.2 : 3))); if (this.v < .04 && hiz === 0) this.v = 0;
    const p = { x: this.x + s * this.v * dt, y: this.y, z: this.z + c * this.v * dt }, ox = this.x, oz = this.z; D.it(p, .75, 2.2);
    if (D.su(p.x, p.z) - D.zemin(p.x, p.z, this.y) > 1.15) { p.x = ox; p.z = oz; if (this.v > 1) this.olay.push('derin'); this.v = 0 }
    this.x = p.x; this.z = p.z; const gercek = hypot(p.x - ox, p.z - oz) / max(dt, 1e-4); if (gercek < this.v * .5) this.v = max(gercek, this.v - dt * 30);
    const y1 = D.zemin(this.x, this.z, this.y + .3); if (g.zipla && !this.hava) { this.vy = 6.6; this.hava = 1; this.olay.push('zipla') }
    if (this.hava || y1 < this.y - .7) { this.hava = 1; this.vy -= 19 * dt; this.y += this.vy * dt; if (this.y <= y1 && this.vy <= 0) { this.y = y1; this.hava = 0; this.dusus = -this.vy; this.vy = 0; this.olay.push('in') } } else { this.vy = 0; this.y += (y1 - this.y) * min(1, dt * 14) }
    return this;
  }
}
/** Rüzgâra göre yelken verimi. fark: gidiş yönü ile rüzgârın estiği yön arasındaki açı. Pupa apaz en hızlısı, tam rüzgâra karşı durur. */
export const yelkenVerim = fark => { const a = abs(ac(fark)); return a > 2.45 ? .12 : a > 1.9 ? .12 + (2.45 - a) / .55 * .48 : a > .7 ? .6 + sin((1.9 - a) / 1.2 * PI / 2) * .4 : .82 + a / .7 * .18 };
/** Yelkenli: dümen ancak yol alınca tutar, gövde yana kayar, sığ suya giremez. */
export class Tekne {
  constructor({ x = 0, z = 0, yaw = 0, hiz = 11 } = {}) { Object.assign(this, { x, z, yaw, hiz, v: 0, dumen: 0, yelken: 0, yat: 0, oturdu: false }) }
  /** g: {dumen -1..1, yelken 0..1 hedef, kurek 0/1}, r: {yon, guc}, D: {derinlik(x,z)} */
  adim(dt, g, r, D) {
    this.yelken += (g.yelken - this.yelken) * min(1, dt * 1.3); this.dumen += (g.dumen - this.dumen) * min(1, dt * 3); const ver = yelkenVerim(r.yon - this.yaw), hed = this.hiz * this.yelken * ver * sin01(.55 + r.guc * .45, .3, 1.5) + (g.kurek || 0) * 2.2;
    this.v += (hed - this.v) * (1 - exp(-dt * (hed > this.v ? .5 : .38))); this.yaw = ac(this.yaw + this.dumen * dt * min(.75, .14 + abs(this.v) * .085));
    const s = sin(this.yaw), c = cos(this.yaw), nx = this.x + s * this.v * dt, nz = this.z + c * this.v * dt, on = this.v >= 0 ? 4 : -4; this.oturdu = false;
    if (D.derinlik(nx + s * on, nz + c * on) > .9) { this.x = nx; this.z = nz } else { this.oturdu = this.v > .5; this.v *= exp(-dt * 6); if (this.v < .4) { const geri = -dt * 1.2; if (D.derinlik(this.x + s * geri - s * 4, this.z + c * geri - c * 4) > .9) { this.x += s * geri; this.z += c * geri } } }
    const yan = sin(ac(r.yon - this.yaw)); this.yat += (yan * this.yelken * .16 * min(1.4, r.guc) - this.dumen * this.v * .008 - this.yat) * min(1, dt * 1.6); return this;
  }
}
