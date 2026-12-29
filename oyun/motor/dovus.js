// Boz Motor · Dövüş: dört yönlü vuruş, güç toplama, kalkan, tam karşılama, denge ve sendeleme; vuruş duruşunu hesaplar.
// Mantık (Dovus) ekrandan bağımsızdır, poz() onu iskelete uygular. Uzay: x sol, y yukarı, z ileri.
import * as T from 'three'; import { dunya, cevir, ikiKemik } from './durus.js';
/* ---- Silahlar: menzil eki, dengeyi bozma, siper kırma, hız payı ---- */
export const TUR = { sword: { denge: 1, kir: 1, hiz: 1 }, axe: { denge: 1.25, kir: 1.7, hiz: 1.06 }, spear: { denge: .9, kir: .8, hiz: 1 }, club: { denge: 1.7, kir: 1.9, hiz: 1.12 }, claw: { denge: .8, kir: .6, hiz: .9 } };
// yay: vurduğu açı (yarım), hasar, uzanma, siper kırma, zırh delme
export const YON = { sag: { yay: 1.2, hasar: 1, uzan: 0, kir: 1, del: 0, en: 3 }, sol: { yay: 1.2, hasar: 1, uzan: 0, kir: 1, del: 0, en: 3 }, ust: { yay: .6, hasar: 1.2, uzan: 0, kir: 1.6, del: 0, en: 1 }, dur: { yay: .42, hasar: .95, uzan: .5, kir: .7, del: .5, en: 1 }, alt: { yay: .7, hasar: 1.1, uzan: .1, kir: 1.3, del: 0, en: 2 } };
export const AYAR = { dolum: .6, enCok: 1.75, tut: 1.5, karsila: .2, tampon: .28, sendele: .95 };
export class Dovus {
  constructor(o = {}) { Object.assign(this, { kip: 'bos', t: 0, yon: 'sag', sira: 0, guc: 1, sure: .7, birakti: false, tampon: 0, tamponYon: null, siper: false, siperT: 9, cift: false, ters: false, dengeEn: 40, denge: 40, dengeT: 0, no: 0, olay: [], ...o }) }
  // vuran el: 0 sağ, 1 sol. Çift silahta sağdan gelen vuruşu sağ, soldan geleni sol el yapar
  get el() { return this.cift ? this.yon === 'sag' ? 0 : this.yon === 'sol' ? 1 : this.no % 2 : this.ters ? 1 : 0 }
  get mesgul() { return this.kip !== 'bos' } get ger() { return this.sure * .34 } get sal() { return this.sure * .24 } get top() { return this.sure * .42 }
  // yön verilmezse vuruşlar sırayla değişir
  siradaki(tur) { this.sira++; return tur === 'spear' ? (this.sira % 4 === 3 ? 'sag' : 'dur') : tur === 'club' || tur === 'axe' ? ['sag', 'sol', 'ust'][this.sira % 3] : this.sira % 2 ? 'sag' : 'sol' }
  bas(yon, sure = this.sure, tur = 'sword') { if (this.kip === 'sendele') return false; if (this.kip !== 'bos') { this.tampon = AYAR.tampon; this.tamponYon = yon; this.birakti = this.kip === 'ger' && this.birakti; return false } this.sure = sure; this.kip = 'ger'; this.t = 0; this.yon = yon || this.siradaki(tur); this.guc = 1; this.birakti = false; this.siper = false; this.no++; this.tampon = 0; this.tur = tur; this.vurdu = false; this.hr = null; return true }
  birak() { this.birakti = true }
  yonSec(y) { if (this.kip === 'ger' && this.t < .3 && y) this.yon = y }
  iptal() { if (this.kip === 'ger' || this.kip === 'top') { this.kip = 'bos'; this.t = 0; this.tampon = 0; return true } return this.kip === 'bos' }
  sendele(s = AYAR.sendele) { this.kip = 'sendele'; this.t = 0; this.sSure = s; this.siper = false; this.tampon = 0; this.denge = this.dengeEn }
  siperAl(a) { if (a && this.kip !== 'bos') { if (!(this.kip === 'ger' && this.iptal())) return false } if (a && !this.siper) this.siperT = 0; this.siper = a; return a }
  // denge kaybı: sıfıra inince sendeletir
  sars(m) { if (this.kip === 'sendele') return false; this.denge -= m; this.dengeT = 1.6; if (this.denge <= 0) { this.sendele(); return true } return false }
  adim(dt) { this.olay.length = 0; this.t += dt; if (this.siper) this.siperT += dt; if (this.tampon > 0) this.tampon -= dt; if (this.dengeT > 0) this.dengeT -= dt; else this.denge = Math.min(this.dengeEn, this.denge + this.dengeEn * dt * .4);
    if (this.kip === 'ger') { this.guc = 1 + (AYAR.enCok - 1) * Math.min(1, Math.max(0, this.t - this.ger - .1) / AYAR.dolum); if (this.t >= this.ger && (this.birakti || this.t > this.ger + AYAR.tut)) { this.kip = 'sal'; this.t = 0; this.olay.push('savur') } }
    else if (this.kip === 'sal') { if (!this.vurdu && this.t >= this.sal * .5) { this.vurdu = true; this.olay.push('vur') } if (this.t >= this.sal) { this.kip = 'top'; this.t = 0 } }
    else if (this.kip === 'top') { if (this.t >= this.top * (this.tampon > 0 ? .62 : 1)) { this.kip = 'bos'; this.t = 0; this.olay.push('bitti'); if (this.tampon > 0) { const y = this.tamponYon; this.bas(y, this.sure, this.tur); this.birak(); this.olay.push('yeniden') } } }
    else if (this.kip === 'sendele' && this.t >= this.sSure) { this.kip = 'bos'; this.t = 0; this.olay.push('toparla') }
    return this.olay }
}
/* Siperdeki hedefe gelen darbe. sonuc: 'karsila' (tam zamanında), 'blok', 'kir' (siper kırıldı), 'yok' */
export function siper(D, { aci = 0, guc = 1, kir = 1, dayan = 1, yakin = true }) { if (!D?.siper || Math.abs(aci) > 1.25) return { sonuc: 'yok', gecen: 1, yuk: 0 }; if (yakin && D.siperT <= AYAR.karsila) return { sonuc: 'karsila', gecen: 0, yuk: 0 }; const yuk = .1 * guc * guc * kir; return yuk >= dayan ? { sonuc: 'kir', gecen: .5, yuk } : { sonuc: 'blok', gecen: 0, yuk } }
/* Fare ya da çubuk hareketinden vuruş yönü */
export const yonBul = (x, y, esik = 1) => Math.hypot(x, y) < esik ? null : Math.abs(x) > Math.abs(y) * .9 ? (x > 0 ? 'sag' : 'sol') : y < 0 ? 'ust' : 'dur';

/* ---- Duruş ---- */
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), X = V(1, 0, 0), Y = V(0, 1, 0), qR = Q(), ek = V();
// [gövde dönüşü, öne eğilme, bilek konumu, silahın ucu, dirsek yönü] · hazır, temas, bitiş
const K = (d, e, p, u, k = [-.8, -.6, -.3]) => ({ d, e, p: V(...p), u: V(...u).normalize(), k: V(...k) });
const DURUS = {
  sag: [K(-.75, -.04, [-.44, 1.5, -.08], [-.35, .75, -.55], [-.9, -.2, -.5]), K(.05, .1, [-.12, 1.3, .5], [-.45, .08, .9]), K(.75, .14, [.3, 1.08, .3], [.95, -.12, .3], [-.3, -1, .2])],
  sol: [K(.7, -.02, [.16, 1.42, .28], [.55, .8, -.25], [-.6, -.7, .4]), K(-.05, .1, [-.16, 1.28, .5], [.45, .05, .9]), K(-.65, .12, [-.52, 1.08, .2], [-.92, -.2, .3], [-.5, -.6, -.6])],
  ust: [K(-.22, -.16, [-.2, 1.78, -.02], [.12, .62, -.78], [-.9, .1, .2]), K(.02, .2, [-.12, 1.42, .48], [0, .35, .94]), K(.2, .42, [.02, .92, .44], [.12, -.55, .83])],
  alt: [K(-.6, .34, [-.44, .82, -.12], [-.25, -.55, -.7], [-.9, -.1, -.6]), K(.1, .02, [-.12, 1.22, .54], [0, .35, .93]), K(.45, -.2, [.08, 1.76, .24], [.1, .97, -.05], [-.5, .1, .6])],
  dur: [K(-.6, .02, [-.32, 1.2, -.16], [.1, .06, 1], [-.7, -.3, -1]), K(.3, .14, [-.1, 1.34, .54], [0, 0, 1]), K(.36, .17, [-.08, 1.35, .55], [0, -.02, 1])],
};
const eks = (a, ad, ax, k) => { const i = a.t.ix[ad]; if (i !== undefined && Math.abs(k) > 1e-4) cevir(a, i, qR.setFromAxisAngle(ax, k)) };
const P = V(), R = Q(), P2 = V(), R2 = Q(), hed = V(), uc = V(), on = V(), b1 = V(), b2 = V(), b3 = V(), m1 = new T.Matrix4(), m2 = new T.Matrix4(), qh = Q(), ql = Q(), qp = Q();
const taban = (m, a, b) => { b1.copy(a).normalize(); b2.copy(b).addScaledVector(b1, -b.dot(b1)); if (b2.lengthSq() < 1e-6) b2.set(b1.y, -b1.x, .01).addScaledVector(b1, 0); b2.normalize(); b3.crossVectors(b1, b2); return m.makeBasis(b1, b2, b3) };
// savunma duruşları, sağ el için yazılır, sol el aynalanır: kalkan varken silah geride hazır bekler, yoksa silah önde karşılar
const SIPER = { kalkan: K(-.2, .06, [-.4, 1.02, .16], [-.12, .8, .6], [-.7, -.4, -.7]), tek: K(-.12, .05, [-.2, 1.2, .42], [.72, .66, .16], [-.9, -.5, -.1]), cift: K(0, .08, [-.1, 1.2, .44], [.62, .76, .2], [-1, -.5, 0]) };
const AYNA = { sag: 'sol', sol: 'sag' }, YAN = ['Right', 'Left'], ayna = v => { v.x = -v.x; return v }, hP = V(), hU = V(), hK = V(), taze = () => ({ w: 0, d: 0, e: 0, p: V(-.3, 1.2, .3), u: V(0, .6, .8), k: V(-.8, -.6, -.3), taze: true });
const KESIK = /kay|tirman|tutun|yuz|takla/;
const DURGUN = new Dovus(); // dövüşmeyen figür (karakter kurma, çanta resmi, kent halkı) de silahını ve kalkanını düzgün taşır
export function poz(a, dt) { const D = a.D || (a.lodN === 0 && !a.t.cr ? DURGUN : null), t = a.t, ix = t.ix; if (!D || a.dead) return; const kesik = !!(a.H && KESIK.test(a.H.kip)), sp = (D.siper || a.kalT > 0) && !a.bowOn; if (a.kalT > 0) a.kalT -= dt;
  // yumruk ve pençe: hazır klip evrelere bağlanır
  if (!a.wpn || a.bowOn) { if (D.mesgul && D.kip !== 'sendele') { const A = a.act; if (A?.clip !== 'punch' || A.no !== D.no) { a.play('punch', { speed: 0, to: 1.1 }); a.act.no = D.no } const k = D.kip; a.act.t = k === 'ger' ? .34 * Math.min(1, D.t / D.ger) : k === 'sal' ? .34 + .24 * D.t / D.sal : .58 + .5 * Math.min(1, D.t / D.top) } else if (a.act?.clip === 'punch' && a.act.no) a.act.end = true, a.act.speed = 1; a.dz = null; kalkan(a, dt, sp, kesik); return }
  const kip = D.kip, vur = kip === 'ger' || kip === 'sal' || kip === 'top', Z = a.dz ??= [taze(), taze()], cift = !!a.wpn2, ana = a.ters ? 1 : 0;
  for (let el = 0; el < 2; el++) if (cift || el === ana) tasi(a, dt, el, kesik, !vur && !sp && !D.mesgul), kolPoz(a, dt, Z[el], el, vur && (!cift || D.el === el), sp ? a.shd ? SIPER.kalkan : cift ? SIPER.cift : SIPER.tek : null, kesik);
  kalkan(a, dt, sp, kesik) }
function kolPoz(a, dt, S, el, vur, gd, kesik) { const D = a.D || DURGUN, t = a.t, ix = t.ix, kip = D.kip, f = t.hip / 1.0157, m = el ? -1 : 1; if (vur) gd = null;
  const hw = vur ? kip === 'top' ? 1 - Math.min(1, Math.max(0, D.t / D.top - .3) / .7) : 1 : gd ? 1 : 0; S.w += (hw - S.w) * (1 - Math.exp(-dt * (hw > S.w ? 20 : 14))); if (S.w < .01) { S.w = 0; S.taze = true; return }
  if (vur || gd) { let A = gd, B = gd, k = 0; if (vur) { const L = DURUS[el ? AYNA[D.yon] || D.yon : D.yon]; A = B = L[0]; if (kip === 'sal') { const u = Math.min(1, D.t / D.sal) ** 1.25 * 2; if (u < 1) { B = L[1]; k = u } else { A = L[1]; B = L[2]; k = u - 1 } } else if (kip === 'top') A = B = L[2] } const h = S.taze ? 1 : 1 - Math.exp(-dt * (kip === 'ger' || gd ? 17 : 60)), g = vur && kip === 'ger' ? Math.min(1, Math.max(0, D.guc - 1) * 1.4) : 0; S.taze = false; S.d += (A.d + (B.d - A.d) * k + Math.sign(A.d) * .14 * g - S.d) * h; S.e += (A.e + (B.e - A.e) * k - S.e) * h; S.p.lerp(ek.copy(A.p).lerp(B.p, k), h); S.u.lerp(ek.copy(A.u).lerp(B.u, k).normalize(), h).normalize(); S.k.lerp(ek.copy(A.k).lerp(B.k, k), h) }
  const w = S.w * S.w * (3 - 2 * S.w), dn = S.d * m; if (kesik) return;
  // gövde: dönüş omurgaya yayılır, baş hedefe bakmayı sürdürür
  eks(a, 'Spine', Y, dn * .3 * w); eks(a, 'Spine1', Y, dn * .35 * w); eks(a, 'Spine2', Y, dn * .35 * w); eks(a, 'Neck', Y, -dn * .45 * w); eks(a, 'Head', Y, -dn * .4 * w); eks(a, 'Spine', X, S.e * .5 * w); eks(a, 'Spine1', X, S.e * .5 * w); eks(a, 'Neck', X, -S.e * .5 * w);
  hP.copy(S.p); hU.copy(S.u); hK.copy(S.k); if (el) { ayna(hP); ayna(hU); ayna(hK) }
  const y = YAN[el], i = ix[y + 'Hand'], fa = ix[y + 'ForeArm'], wi = ix.WeaponR; if (i === undefined || wi === undefined || el && !a.solQ) return; dunya(a, ix.Hips, P2, R2); const dy = P2.y - t.hip; hed.copy(hP).multiplyScalar(f); hed.y += dy; hed.x += P2.x; hed.z += P2.z; ikiKemik(a, ix[y + 'Arm'], fa, i, hed, hK, w);
  // bilek: silah istenen yöne bakar, el ön kolun devamında kalır
  dunya(a, fa, P, R); dunya(a, i, P2, R2); on.copy(P2).sub(P).normalize(); if (el) qp.copy(a.solQ); else qp.fromArray(a.pq, wi * 4); uc.set(0, 1, 0).applyQuaternion(qp); const mid = ix[y + 'HandMiddle1']; if (mid !== undefined) ek.fromArray(t.rp, mid * 3); else ek.set(0, 1, 0); taban(m1, uc, ek); taban(m2, hU, on); qh.setFromRotationMatrix(m2.multiply(m1.transpose())); ql.copy(R).invert().multiply(qh); qp.fromArray(a.pq, i * 4).slerp(ql, w).toArray(a.pq, i * 4) }
/* Kalkanlı kol: ön kol göğsün önüne kalkar, kalkanın yüzü karşıya çevrilir. a.kal: {el, n} (n: ön kol uzayında kalkanın yüz yönü) */
const ileri = V(0, .1, 1).normalize(), nY = V(), nP = V();
function kalkan(a, dt, sp, kesik) { const K1 = a.kal; if (!K1 || a.bowOn) return; const git = (o, h, h1, h0) => o + (h - o) * (1 - Math.exp(-dt * (h ? h1 : h0))), hw = sp && !kesik ? 1 : 0; a.kw = git(a.kw || 0, hw, 22, 12); a.tw = git(a.tw ?? 1, kesik || a.act && /cheer|throw|roll|down|up/.test(a.act.clip) ? 0 : 1, 9, 14); if (a.kw < .01) a.kw = 0; const w = a.kw * a.kw * (3 - 2 * a.kw), g = Math.max(w, a.tw * .92); if (g < .01) return; const t = a.t, ix = t.ix, f = t.hip / 1.0157, y = YAN[K1.el], m = K1.el ? 1 : -1, A = ix[y + 'Arm'], B = ix[y + 'ForeArm'], C = ix[y + 'Hand']; if (C === undefined) return;
  if (!K1.el && w) { eks(a, 'Spine', Y, .3 * w); eks(a, 'Spine2', Y, .35 * w); eks(a, 'Neck', Y, -.3 * w); eks(a, 'Head', Y, -.3 * w) }
  // dinlenirken kalkan yanda taşınır (dirsek bükük), savunurken göğsün önüne gelir
  dunya(a, ix.Hips, P2, R2); hed.set(.27 * m, 1.06, .25).lerp(ek.set(K1.el ? .06 : .1, 1.36, .4), w).multiplyScalar(f); hed.x += P2.x; hed.y += P2.y - t.hip; hed.z += P2.z; hK.set(.75 * m, -.5, -.6).lerp(ek.set(.9 * m, -.55, .25), w); ikiKemik(a, A, B, C, hed, hK, g); dunya(a, B, P, R); dunya(a, C, P2, R2); on.copy(P2).sub(P).normalize();
  nY.set(.85 * m, .05, .5).lerp(ileri, w).normalize(); b1.copy(K1.n).applyQuaternion(R); b1.addScaledVector(on, -b1.dot(on)).normalize(); b2.copy(nY).addScaledVector(on, -nY.dot(on)).normalize(); const ac = Math.atan2(b3.crossVectors(b1, b2).dot(on), b1.dot(b2)); cevir(a, B, qR.setFromAxisAngle(on, ac * g)); dikTut(a, K1, B, dt); qp.fromArray(a.pq, C * 4); ql.fromArray(t.rq, C * 4); qp.slerp(ql, g).toArray(a.pq, C * 4) }
/* Kalkan yüzünün ekseninde döner, sivri ucu hep aşağı bakar; kayışlar kolda kalır */
const mK = new T.Matrix4();
function dikTut(a, K1, B, dt) { if (!K1.m0 || !a.shd) return; dunya(a, B, P, R); const e = K1.m0.elements; b1.set(e[0], e[1], e[2]).normalize().applyQuaternion(R); b2.set(e[4], e[5], e[6]).normalize().applyQuaternion(R); const h = Math.atan2(-b1.y, b2.y), y = Math.hypot(b1.y, b2.y); if (y > .25) { let d = h - K1.a; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; K1.a += d * (1 - Math.exp(-dt * 12)) } a.shd.matrix.copy(K1.m0).multiply(mK.makeRotationZ(K1.a)); a.shd.matrixWorldNeedsUpdate = true; K1.k.rotation.z = -K1.a }
/* Silahı taşırken namlu yana değil öne ve aşağı bakar; mızrak dik tutulur */
function tasi(a, dt, el, kesik, bos) { const t = a.t, ix = t.ix, y = YAN[el], i = ix[y + 'Hand'], fa = ix[y + 'ForeArm'], wi = ix.WeaponR, Z = a.ty ??= [0, 0], h = bos && !kesik && !a.ikili && !a.combat && !(a.act && /cheer|throw|roll|down|up|punch/.test(a.act.clip)) ? 1 : 0; Z[el] += (h - Z[el]) * (1 - Math.exp(-dt * 10)); const w = Z[el]; if (w < .01 || i === undefined || el && !a.solQ) return; const k = el === (a.ters ? 1 : 0) ? a.wk : a.o.w2?.k;
  if (k === 'spear') hU.set(0, 1, .1); else hU.set(el ? .1 : -.1, -.34, .93); hU.normalize(); dunya(a, fa, P, R); dunya(a, i, P2, R2); on.copy(P2).sub(P).normalize(); if (el) qp.copy(a.solQ); else qp.fromArray(a.pq, wi * 4); uc.set(0, 1, 0).applyQuaternion(qp); const mid = ix[y + 'HandMiddle1']; if (mid !== undefined) ek.fromArray(t.rp, mid * 3); else ek.set(0, 1, 0); taban(m1, uc, ek); taban(m2, hU, on); qh.setFromRotationMatrix(m2.multiply(m1.transpose())); ql.copy(R).invert().multiply(qh); qp.fromArray(a.pq, i * 4).slerp(ql, w).toArray(a.pq, i * 4) }
/* Darbe: gövde, vuruşun geldiği yönün tersine savrulur. hx,hz gövde uzayında itiş yönü */
export function darbe(a, dt) { if (!(a.hitT > 0) || a.dead) return; const g = a.hitG || 1, k = Math.sin(Math.min(1, a.hitT / .3) * Math.PI) * .34 * g, x = a.hx || 0, z = a.hz ?? -1; ek.set(z, 0, -x); if (ek.lengthSq() < .01) return; ek.normalize(); const e = b3.copy(ek); eks(a, 'Spine', e, k * .5); eks(a, 'Spine2', e, k * .6); eks(a, 'Head', e, k * .5) }
