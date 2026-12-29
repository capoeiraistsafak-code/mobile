// Boz Motor · Kombo: hafif (H) ve ağır (A) vuruşları sıraya göre farklı hareketlere çevirir. Ekrandan bağımsızdır.
// yon: vuruş duruşu, guc: hasar çarpanı, sure: hız payı, en: kaç hedef, yay: açı, uzan: ek menzil, it: savurma, denge: sendeletme,
// atil: öne atılma, don: kendi çevresinde dönüş, alan: yere vuruşun çapı, etki: kaldir (havaya) | yik (yere), st: nefes, son: zinciri bitirir
const h = (ad, o) => ({ ad, yon: null, guc: 1, sure: 1, it: 1, denge: 1, st: 0, uzan: 0, atil: 1, ...o });
export const HAREKET = {
  h1: h('', {}), h2: h('', { yon: 'sol' }), h3: h('', { yon: 'ust', guc: 1.1 }),
  h4: h('Rüzgâr dönüşü', { yon: 'sag', guc: 1.5, sure: 1.25, don: 1, yay: 3.2, en: 7, it: 2.4, denge: 1.6, son: 1 }),
  agir: h('Ağır vuruş', { yon: 'ust', guc: 1.75, sure: 1.35, denge: 1.9, it: 1.7, st: .16 }),
  agir2: h('Ağır biçme', { yon: 'sag', guc: 1.8, sure: 1.25, denge: 1.8, it: 2, en: 4, st: .15 }),
  yer: h('Yer yaran', { yon: 'ust', guc: 1.9, sure: 1.55, alan: 3.6, etki: 'yik', it: 2.6, denge: 2.6, sicra: 1, st: .2, son: 1 }),
  kaldir: h('Havaya savuran', { yon: 'alt', guc: 1.2, sure: 1.15, etki: 'kaldir', en: 2, denge: 1.6, st: .14 }),
  bic: h('Dönerek biçme', { yon: 'sol', guc: 1.45, sure: 1.35, don: -1, yay: 3.2, en: 8, etki: 'yik', it: 1.4, denge: 1.8, st: .18, son: 1 }),
  hamle: h('Delici hamle', { yon: 'dur', guc: 1.35, sure: 1.05, uzan: .7, atil: 3.2, it: 1.6, denge: 1.3 }),
  kosu: h('Koşu hamlesi', { yon: 'dur', guc: 1.5, sure: .95, uzan: .8, atil: 4.2, it: 2.6, denge: 1.6, st: .06 }),
  kosuA: h('Sıçrayıp indirme', { yon: 'ust', guc: 1.9, sure: 1.4, atil: 4.6, alan: 2.7, etki: 'yik', it: 2.4, denge: 2.2, sicra: 1.5, st: .2, son: 1 }),
  takla: h('Sıyrılıp vurma', { yon: 'sag', guc: 1.35, sure: .85, atil: 1.8, denge: 1.3 }),
  dalis: h('Havadan saldırı', { yon: 'ust', guc: 2.2, sure: 1, alan: 2.3, etki: 'yik', it: 2.4, denge: 2.6, son: 1 }),
};
export const ZINCIR = { H: 'h1', HH: 'h2', HHH: 'h3', HHHH: 'h4', A: 'agir', AA: 'agir2', AAA: 'yer', HA: 'kaldir', HAH: 'h2', HAHH: 'h4', HAHA: 'yer', HAA: 'yer', HHA: 'bic', HHHA: 'yer', AH: 'hamle', AHH: 'h2', AHHH: 'h4', AHA: 'kaldir', AHAH: 'h2', AHAA: 'yer', AAH: 'hamle', AAHA: 'kaldir', AAHH: 'h4' };
// oyuncuya gösterilen liste
export const LISTE = [['Rüzgâr dönüşü', 'H H H H'], ['Havaya savuran', 'H A'], ['Dönerek biçme', 'H H A'], ['Yer yaran', 'H H H A ya da A A A'], ['Delici hamle', 'A H'], ['Koşu hamlesi', 'koşarken H'], ['Sıçrayıp indirme', 'koşarken A'], ['Sıyrılıp vurma', 'takladan hemen sonra H'], ['Havadan saldırı', 'havadayken H ya da A']];
export class Kombo {
  constructor(o = {}) { Object.assign(this, { dizi: '', t: 0, pencere: 1.1, son: '', ...o }) }
  // tus: 'H' | 'A', durum: 'yer' | 'depar' | 'takla' | 'hava', nefes 0..1
  sec(tus, durum = 'yer', nefes = 1) { let k, d = ''; if (durum === 'hava') k = 'dalis'; else if (durum === 'takla' && tus === 'H') { k = 'takla'; d = 'H' } else if (durum === 'depar') { k = tus === 'A' ? 'kosuA' : 'kosu'; d = tus === 'A' ? '' : 'H' } else { d = this.dizi + tus; k = ZINCIR[d]; if (!k) { d = tus; k = ZINCIR[d] } }
    let q = HAREKET[k], yorgun = false; if (q.st > nefes) { yorgun = true; k = 'h1'; d = 'H'; q = HAREKET.h1 } this.dizi = q.son ? '' : d; this.t = 0; this.son = k; return { k, yorgun, ...q } }
  adim(dt, mesgul) { if (mesgul) { this.t = 0; return } if (this.dizi && (this.t += dt) > this.pencere) this.dizi = '' }
}
/* Tutup fırlatma: bu düşman kaldırılabilir mi? */
export const tutulur = e => !e.dead && !e.boss && e.r <= .8 && !(e.fly > .5) && !e.sur && !e.tutul;
