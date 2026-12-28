/* Kritik Kazanım Takip · Grafik modülü: soyut Grafik ve ondan türeyen grafikler
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

/** Bütün grafiklerin atası. Başlık, boş veri, not ve çerçeve burada BİR kez yazılır; alt sınıf yalnız kendi çizimini yazar.
 *  Yeni grafik türü eklemek: Grafik'ten türet, _govde() yaz. */
class Grafik extends Soyut {
  #veri = []; #baslik; #not; #birim;
  constructor(baslik, veri, { not = '', birim = v => Yazi.sayi(v, 1) } = {}) {
    super(Grafik); this.#baslik = baslik; this.#not = not; this.#birim = birim; this.veri = veri;
  }
  get baslik() { return this.#baslik; }
  get veri() { return this.#veri; }
  set veri(l) { if (!Array.isArray(l)) throw new TypeError('Grafik verisi bir liste olmalı.'); this.#veri = l.filter(x => this._gecerli(x)); }
  get bos() { return !this.#veri.length; }
  _gecerli(x) { return Number.isFinite(x?.v); }
  _yaz(v) { return this.#birim(v); }
  _govde() { return this._soyut('_govde'); }
  html() {
    return `<figure class="sis-grafik"><figcaption>${esc(this.#baslik)}</figcaption>${this.bos ? '<p class="muted small">Bu grafik için yeterli veri yok.</p>' : this._govde()}${this.#not ? `<p class="muted small">${esc(this.#not)}</p>` : ''}</figure>`;
  }
}
/** Yatay çubuk: [{ad, v, alt?, vurgu?}] */
class CubukGrafik extends Grafik {
  _enBuyuk() { return Math.max(...this.veri.map(x => Math.abs(x.v)), 1e-9); }
  _govde() {
    const en = this._enBuyuk();
    return `<div class="sis-cubuklar">${this.veri.map(x => `<div class="sis-cubuk${x.vurgu ? ' vurgu' : ''}" title="${esc(`${x.ad}: ${this._yaz(x.v)}${x.alt ? ' · ' + x.alt : ''}`)}"><span>${esc(x.ad)}${x.alt ? `<small>${esc(x.alt)}</small>` : ''}</span>${this._cubuk(x, en)}<em>${esc(this._yaz(x.v))}</em></div>`).join('')}</div>`;
  }
  _cubuk(x, en) { return `<i><b style="width:${(x.v / en * 100).toFixed(1)}%"></b></i>`; }
}
/** 0–100 ölçeğinde çubuk (puan, yüzde): uzunluklar birbirine değil 100'e göredir. */
class YuzdeGrafik extends CubukGrafik {
  constructor(b, v, s = {}) { super(b, v, { birim: x => Yazi.yuzde(x), ...s }); }
  _enBuyuk() { return 100; }
}
/** Ortası sıfır olan çubuk: artılar sağa (mavi), eksiler sola (kırmızı). */
class FarkGrafik extends CubukGrafik {
  constructor(b, v, s = {}) { super(b, v, { birim: x => Yazi.fark(x), ...s }); }
  _cubuk(x, en) { const w = Math.abs(x.v) / en * 50; return `<i class="iki"><b class="${x.v < 0 ? 'eksi' : 'arti'}" style="width:${w.toFixed(1)}%;${x.v < 0 ? 'right' : 'left'}:50%"></b></i>`; }
}
/** Eksenli (SVG) grafiklerin ortak zemini. */
class EksenliGrafik extends Grafik {
  static G = 560; static Y = 230; static P = Object.freeze({ sol: 46, sag: 14, ust: 12, alt: 36 });
  constructor(b, v, s = {}) { super(b, v, s); this._xAd = s.xAd || ''; this._yAd = s.yAd || ''; }
  _aralik(l) { let a = Math.min(...l), b = Math.max(...l); if (a === b) { a -= 1; b += 1; } const p = (b - a) * .08; return [a - p, b + p]; }
  _y(v, [a, b]) { const { ust, alt } = EksenliGrafik.P; return ust + (b - v) / (b - a) * (EksenliGrafik.Y - ust - alt); }
  _x(v, [a, b]) { const { sol, sag } = EksenliGrafik.P; return sol + (v - a) / (b - a) * (EksenliGrafik.G - sol - sag); }
  _cerceve(yr, ic, xYazi = '') {
    const { G, Y, P } = EksenliGrafik;
    const cizgi = [0, .5, 1].map(t => yr[0] + (yr[1] - yr[0]) * t).map(v => { const y = this._y(v, yr); return `<line x1="${P.sol}" x2="${G - P.sag}" y1="${y}" y2="${y}" class="sis-izgara"/><text x="${P.sol - 6}" y="${y + 4}" text-anchor="end">${esc(Yazi.sayi(v, 0))}</text>`; }).join('');
    return `<svg class="sis-svg" viewBox="0 0 ${G} ${Y}" role="img" aria-label="${esc(this.baslik)}">${cizgi}${ic}${xYazi}${this._xAd ? `<text x="${(P.sol + G - P.sag) / 2}" y="${Y - 4}" text-anchor="middle">${esc(this._xAd)}</text>` : ''}</svg>${this._yAd ? `<p class="muted small sis-eksen">Dikey eksen: ${esc(this._yAd)}</p>` : ''}`;
  }
}
/** Zaman çizgisi: [{ad, v}] (sıra = zaman) */
class CizgiGrafik extends EksenliGrafik {
  _govde() {
    const l = this.veri, yr = this._aralik(l.map(x => x.v)), xr = [-.3, Math.max(l.length - 1, 1) + .3], adim = Math.ceil(l.length / 6);
    const n = l.map((x, i) => [this._x(i, xr), this._y(x.v, yr)]);
    return this._cerceve(yr, `<polyline class="sis-cizgi" points="${n.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}"/>${n.map((p, i) => `<circle class="sis-nokta" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5"><title>${esc(`${l[i].ad}: ${this._yaz(l[i].v)}`)}</title></circle>`).join('')}`,
      n.map((p, i) => (i % adim ? '' : `<text x="${p[0].toFixed(1)}" y="${EksenliGrafik.Y - 20}" text-anchor="middle">${esc(l[i].kisa || l[i].ad)}</text>`)).join(''));
  }
}
/** İki ölçünün birlikte dağılımı: [{x, y, ad}] + eğilim çizgisi */
class SacilimGrafik extends EksenliGrafik {
  _gecerli(x) { return Number.isFinite(x?.x) && Number.isFinite(x?.y); }
  _govde() {
    const l = this.veri, xr = this._aralik(l.map(p => p.x)), yr = this._aralik(l.map(p => p.y));
    const mx = Istatistik.ort(l.map(p => p.x)), my = Istatistik.ort(l.map(p => p.y)), kare = l.reduce((t, p) => t + (p.x - mx) ** 2, 0);
    let egilim = '';
    if (l.length >= 5 && kare) {
      const m = l.reduce((t, p) => t + (p.x - mx) * (p.y - my), 0) / kare, x1 = Math.min(...l.map(p => p.x)), x2 = Math.max(...l.map(p => p.x)), sin = v => Math.max(yr[0], Math.min(yr[1], v));
      egilim = `<line class="sis-egilim" x1="${this._x(x1, xr)}" x2="${this._x(x2, xr)}" y1="${this._y(sin(my + m * (x1 - mx)), yr)}" y2="${this._y(sin(my + m * (x2 - mx)), yr)}"/>`;
    }
    const xYazi = [0, .5, 1].map(t => xr[0] + (xr[1] - xr[0]) * t).map(v => `<text x="${this._x(v, xr)}" y="${EksenliGrafik.Y - 20}" text-anchor="middle">${esc(Yazi.sayi(v, 0))}</text>`).join('');
    return this._cerceve(yr, egilim + l.map(p => `<circle class="sis-nokta sis-sac" cx="${this._x(p.x, xr).toFixed(1)}" cy="${this._y(p.y, yr).toFixed(1)}" r="5"><title>${esc(`${p.ad}: ${Yazi.sayi(p.x, 1)} / ${Yazi.sayi(p.y, 1)}`)}</title></circle>`).join(''), xYazi);
  }
}
/** Anket cevaplarının dağılımı: [{ad, sayilar: [n1…nk]}]; her satır %100'e tamamlanır. */
class DagilimGrafik extends Grafik {
  constructor(b, v, s = {}) { super(b, v, s); this._etiket = s.etiketler || ['1', '2', '3', '4', '5']; }
  _gecerli(x) { return Array.isArray(x?.sayilar) && x.sayilar.some(n => n > 0); }
  _govde() {
    const k = this._etiket.length;
    return `<div class="sis-lejant">${this._etiket.map((e, i) => `<span><i class="sis-k${Math.round(i / (k - 1) * 4)}"></i>${esc(e)}</span>`).join('')}</div><div class="sis-dagilim">${this.veri.map(x => {
      const n = x.sayilar.reduce((a, b) => a + b, 0);
      return `<div><span>${esc(x.ad)}</span><p>${x.sayilar.map((s, i) => { const y = s / n * 100; return s ? `<b class="sis-k${Math.round(i / (k - 1) * 4)}" style="width:${y.toFixed(1)}%" title="${esc(`${this._etiket[i]}: ${s} kişi (%${Math.round(y)})`)}">${y >= 9 ? '%' + Math.round(y) : ''}</b>` : ''; }).join('')}</p></div>`;
    }).join('')}</div>`;
  }
}

/** Dağılım grafiğinin tutarlılığı. oran %100: bütün noktalar ortalamada · %0: noktalar ölçeğin iki ucunda (ortalamadan uzaklık tam puanın yarısı).
 *  Her sınavda tek nokta varsa kendi ortalaması kendisidir; o zaman genel ortalamaya bakılır (tek). */
function dagilimTutarliligi(noktalar) {
  const n = noktalar.length, tek = new Set(noktalar.map(p => p.sid)).size === n, genel = ortalama(noktalar.map(p => p.v / p.tam)), ham = ortalama(noktalar.map(p => p.v));
  const uzak = noktalar.reduce((t, p) => t + Math.min(1, Math.abs(p.v / p.tam - (tek ? genel : p.ort / p.tam)) * 2), 0);
  return { oran: n ? 100 * (1 - uzak / n) : 0, sapma: n ? noktalar.reduce((t, p) => t + Math.abs(p.v - (tek ? ham : p.ort)), 0) / n : 0, adet: n, tek };
}
