/* Kritik Kazanım Takip · MODÜL: Milenyum arayüzü ve nöron efektleri
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz.
 * Çıkarılabilir: bu dosya silinirse program Klasik arayüzle çalışır. Renkler ve yerleşim: moduller/milenyum.css
 *
 * Üç nöron türü (hepsi görsel efekttir, yapay zekâ eğitimi değildir):
 *   Hücresel  : dendrit, hücre gövdesi, miyelinli akson; hücre dolunca ateşler, sinyal komşuya akar.
 *   Yapay zekâ: katman katman hücreler, aralarında akan sinyaller.
 *   Noktasal  : binlerce noktadan küre; iş ilerledikçe dağınık noktalar toplanır.
 * Nerede: giriş ekranı, ana sayfa çekirdeği, dosya bekleme ekranı (üçü birden), "Hesaplanıyor" yerleri,
 *         grafiklerin oluşması (noktalar grafiğe dönüşür), dağılım grafiğinin noktaları (canlı ağ). */
'use strict';

/** Çizim kitaplığı. Kendi başına yeten işlev: ana çekirdekte de, metin olarak gönderilip arka çekirdekte de çalışır. */
function noronCizimleri() {
  const TAM = Math.PI * 2, kisit = (v, a, b) => Math.max(a, Math.min(b, v));
  const tuval = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const t = document.createElement('canvas'); t.width = w; t.height = h; return t; };
  const isiklar = new Map();
  const isik = ton => {   // ışıltı resmi: her renk bir kez çizilir, sonra kopyalanır
    ton = Math.round(ton / 6) * 6; let t = isiklar.get(ton);
    if (!t) { t = tuval(64, 64); const g = t.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `hsla(${ton},100%,95%,1)`); r.addColorStop(.18, `hsla(${ton},95%,62%,.95)`); r.addColorStop(.45, `hsla(${ton},90%,55%,.28)`); r.addColorStop(1, `hsla(${ton},90%,55%,0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); isiklar.set(ton, t); }
    return t;
  };
  const parla = (c, x, y, r, ton, a = 1) => { c.globalAlpha = kisit(a, 0, 1); c.drawImage(isik(ton), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
  const rast = k => () => (k = k * 16807 % 2147483647) / 2147483647;
  const egri = (e, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, f = t * t * t; return [a * e[0] + b * e[2] + d * e[4] + f * e[6], a * e[1] + b * e[3] + d * e[5] + f * e[7]]; };
  /** 0 kırmızı → turuncu → sarı → 1 yeşil; oran bilinmiyorsa arayüzün mavisi */
  const oranTon = o => o == null ? 190 : 350 + 165 * kisit(o, 0, 1);
  const MAVI = 190, KEHRIBAR = 38;

  class Cizim {   // ciz(c, W, H, dt, { oran }) : c üzerinde (0,0)–(W,H) alanına bir kare çizer
    #olcu = '';
    ciz(c, W, H, dt, d) { const o = Math.round(W) + 'x' + Math.round(H); if (o !== this.#olcu) { this.#olcu = o; this._kur(W, H, c.getTransform().a || 1); } this.t = (this.t || 0) + dt; c.save(); c.lineCap = 'round'; this._kare(c, W, H, dt, d || {}); c.restore(); }
    _kur() { throw new TypeError('_kur yazılmalı'); }
    _kare() { throw new TypeError('_kare yazılmalı'); }
  }

  class Hucresel extends Cizim {
    _kur(W, H, olcek) {
      const r = rast(97), al = W * H, n = kisit(Math.round(al / 26000), 2, 16), sut = kisit(Math.round(Math.sqrt(n * W / H)), 2, 8), sat = Math.max(1, Math.round(n / sut)), g = W / sut, y = H / sat, s = kisit(Math.min(g, y) / 125, .42, 1.25);
      this.s = s; this.h = [];
      for (let i = 0; i < sut; i++) for (let j = 0; j < sat; j++) this.h.push({ x: g * (i + .42 + (r() - .5) * .3), y: y * (j + .5 + (r() - .5) * .4) + (sat === 1 ? (i % 2 ? .16 : -.16) * H : 0), sut: i, V: r(), hiz: .28 + r() * .4, ates: 9, sin: [] });
      for (const m of this.h) {
        const hedef = this.h.filter(k => k.sut > m.sut).sort((a, b) => Math.hypot(a.x - m.x, (a.y - m.y) * 1.4) - Math.hypot(b.x - m.x, (b.y - m.y) * 1.4)).slice(0, 2);
        m.akson = (hedef.length ? hedef : [null]).map(k => { const x2 = k ? k.x - 20 * s : W + 20, y2 = k ? k.y : m.y + (r() - .5) * 60 * s, dx = x2 - m.x; return { k, e: [m.x + 12 * s, m.y, m.x + dx * .4, m.y + (r() - .5) * 50 * s, x2 - dx * .35, y2 + (r() - .5) * 50 * s, x2, y2] }; });
      }
      // Duran kısım (gövde, dendrit, miyelin) bir kez çizilir, her karede kopyalanır
      const t = this.sabit = tuval(Math.max(1, Math.round(W * olcek)), Math.max(1, Math.round(H * olcek))), c = t.getContext('2d'); c.scale(olcek, olcek); c.lineCap = 'round';
      const cz = (renk, w) => { c.strokeStyle = renk; c.lineWidth = w; c.stroke(); };
      const dal = (x, y1, a, boy, w, d) => { const x2 = x + Math.cos(a) * boy, y2 = y1 + Math.sin(a) * boy, q = (r() - .5) * boy * .5; c.beginPath(); c.moveTo(x, y1); c.quadraticCurveTo((x + x2) / 2 - Math.sin(a) * q, (y1 + y2) / 2 + Math.cos(a) * q, x2, y2); cz(`hsla(${MAVI},70%,${46 + d * 8}%,${.85 - d * .16})`, w); if (d < 3) { dal(x2, y2, a - .3 - r() * .4, boy * .72, w * .62, d + 1); dal(x2, y2, a + .3 + r() * .4, boy * .66, w * .62, d + 1); } else { c.beginPath(); c.arc(x2, y2, 1.3 * s, 0, TAM); c.fillStyle = `hsla(${MAVI},90%,75%,.7)`; c.fill(); } };
      for (const m of this.h) for (const { e } of m.akson) { c.beginPath(); c.moveTo(e[0], e[1]); c.bezierCurveTo(...e.slice(2)); cz(`hsla(${MAVI},65%,42%,.75)`, 2.2 * s); c.setLineDash([13 * s, 9 * s]); c.lineDashOffset = -10 * s; cz(`hsla(${MAVI},45%,70%,.34)`, 7 * s); c.setLineDash([]); }
      for (const m of this.h) {
        const ad = 6; for (let i = 0; i < ad; i++) dal(m.x, m.y, .75 + i / (ad - 1) * (TAM - 1.5) + (r() - .5) * .3, (19 + r() * 9) * s, 3.4 * s, 0);
        const gr = c.createRadialGradient(m.x - 4 * s, m.y - 4 * s, 1, m.x, m.y, 14 * s); gr.addColorStop(0, '#9deeff'); gr.addColorStop(.55, '#1c8fb0'); gr.addColorStop(1, '#0a3d52');
        c.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * TAM, q = (12.5 + 1.8 * Math.sin(a * 3 + m.x)) * s; c.lineTo(m.x + Math.cos(a) * q, m.y + Math.sin(a) * q); } c.closePath(); c.fillStyle = gr; c.fill(); cz('rgba(160,235,255,.5)', 1);
        c.beginPath(); c.arc(m.x, m.y, 5 * s, 0, TAM); c.fillStyle = '#04202c'; c.fill(); cz(`hsla(${KEHRIBAR},95%,65%,.9)`, 1.3 * s);
      }
    }
    _kare(c, W, H, dt) {
      const s = this.s; c.globalAlpha = .92; c.drawImage(this.sabit, 0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
      for (const m of this.h) {
        m.V += m.hiz * dt; m.ates += dt;
        if (m.V >= 1) { m.V = 0; m.ates = 0; m.akson.forEach(a => m.sin.push({ a, t: 0 })); }   // eşik aşıldı: hücre ateşler
        for (const q of m.sin) { q.t += dt * .85; if (q.t >= 1) { if (q.a.k) q.a.k.V += .3; continue; } for (let z = 0; z < 4; z++) { const p = q.t - z * .025; if (p > 0) { const [x, y] = egri(q.a.e, p); parla(c, x, y, (9 - z * 1.6) * s, KEHRIBAR, .95 - z * .22); } } }
        m.sin = m.sin.filter(q => q.t < 1);
        parla(c, m.x, m.y, 20 * s, MAVI, .12 + .4 * m.V);
        if (m.ates < .5) { const u = m.ates / .5; parla(c, m.x, m.y, (26 + 16 * u) * s, KEHRIBAR, .85 * (1 - u)); c.beginPath(); c.arc(m.x, m.y, (14 + 26 * u) * s, 0, TAM); c.strokeStyle = `hsla(${KEHRIBAR},95%,65%,${.7 * (1 - u)})`; c.lineWidth = 2 * s; c.stroke(); }
      }
    }
  }

  class Yapay extends Cizim {
    _kur(W, H, olcek) {
      const r = rast(41), k = kisit(Math.round(W / 105), 3, 7), en = kisit(Math.round(H / 30), 4, 12), o = this.o = kisit(Math.min(W / k / 70, H / en / 26), .45, 1.5);
      this.kat = Array.from({ length: k }, (_, i) => { const n = i === 0 ? Math.max(3, en - 2) : i === k - 1 ? Math.max(2, Math.round(en / 2.5)) : en - (i % 2); return Array.from({ length: n }, (_, j) => ({ x: W * (.07 + .86 * i / (k - 1)), y: H * (.5 + (j - (n - 1) / 2) / Math.max(en, n) * .9), e: 0, f: r() * TAM })); });
      this.bag = []; for (let i = 0; i + 1 < k; i++) for (const a of this.kat[i]) for (const b of this.kat[i + 1]) if (r() < .55) { const d = (b.x - a.x) * .5; this.bag.push({ a, b, g: r() * 2 - 1, kat: i, e: [a.x, a.y, a.x + d, a.y, b.x - d, b.y, b.x, b.y] }); }
      // Bağlantılar iki yolda toplanır: tek seferde çizilir
      this.yol = [1, -1].map(y => { const p = new Path2D(); for (const { e, g } of this.bag) if (g * y > 0) { p.moveTo(e[0], e[1]); p.bezierCurveTo(...e.slice(2)); } return p; });
      this.tane = []; this.dalga = 0; this.agTon = null; this.olcek = olcek;
    }
    /** Bağlantı ağı duran resimdir; yalnız rengi değişince yeniden çizilir. */
    _ag(ton, W, H) {
      if (this.agTon === ton) return this.ag; this.agTon = ton; const t = this.ag = tuval(Math.max(1, Math.round(W * this.olcek)), Math.max(1, Math.round(H * this.olcek))), c = t.getContext('2d'); c.scale(this.olcek, this.olcek); c.globalCompositeOperation = 'lighter'; c.lineWidth = .8 * this.o;
      c.strokeStyle = `hsla(${ton},80%,60%,.17)`; c.stroke(this.yol[0]); c.strokeStyle = 'hsla(215,75%,62%,.13)'; c.stroke(this.yol[1]); return t;
    }
    _kare(c, W, H, dt, { oran }) {
      const o = this.o, ton = oranTon(oran), k = this.kat.length; this.dalga = (this.dalga + dt * .55) % 1.25;
      c.globalCompositeOperation = 'lighter'; c.drawImage(this._ag(Math.round(ton), W, H), 0, 0, W, H);
      for (let i = 0; i < 4 && this.tane.length < Math.min(150, this.bag.length); i++) { const b = this.bag[Math.floor(Math.random() * this.bag.length)]; if (Math.abs(b.kat / (k - 1) - this.dalga) < .2) this.tane.push({ b, t: 0 }); }   // sinyal soldan sağa dalga dalga ilerler
      for (const q of this.tane) { q.t += dt * 1.5; if (q.t >= 1) { q.b.b.e = Math.min(1, q.b.b.e + .35); continue; } const [x, y] = egri(q.b.e, q.t); parla(c, x, y, (3.5 + 3 * Math.abs(q.b.g)) * o, q.b.g > 0 ? ton : 215, .9 * Math.sin(Math.PI * q.t) + .1); }
      this.tane = this.tane.filter(q => q.t < 1);
      this.kat.forEach((l, i) => l.forEach(n => { if (!i && Math.abs(this.dalga) < .1) n.e = Math.min(1, n.e + dt * 5); n.e *= Math.exp(-dt * 1.6); parla(c, n.x, n.y, (9 + 9 * n.e) * o, ton, .25 + .65 * n.e); c.beginPath(); c.arc(n.x, n.y, 4.6 * o, 0, TAM); c.fillStyle = `hsla(${ton},85%,${22 + 50 * n.e}%,.95)`; c.fill(); c.strokeStyle = `hsla(${ton},90%,70%,.85)`; c.lineWidth = 1.1 * o; c.stroke(); }));
    }
  }

  /** Noktalı kürelerin hareketi: dalga, kalp atışı, dünya gibi dönme. "karisik": hangisinin ne zaman ve ne kadar süreceği rastgeledir.
   *  Hareketler geçişlidir (biri sönerken öbürü başlar) ve bütün noktalara birlikte uygulanır. */
  class KureHareketi {
    constructor() { this.don = 0; this.olcek = 1; this.yatik = 0; this.g = { dalga: 0, kalp: 0, dunya: 0 }; this.acik = []; this.kalan = 0; this.faz = 0; this.d = [0, 1, 2].map(i => ({ yas: i * 2, omur: 0 })); }
    /** can: kalbin canlılığı (0 ölmek üzere … 1 sağlıklı). Verilirse kalp hep atar; hız, güç, düzen ve hareketlilik ona göre olur. */
    ilerle(dt, mod = 'yok', can = null) {
      const kalpli = can != null, canli = kalpli ? .35 + .65 * can : 1;
      if (mod === 'karisik') { this.kalan -= dt; if (this.kalan <= 0) { const l = ['dalga', 'kalp', 'dunya'], yeni = l.filter(x => x !== this.acik[0]), a = yeni[Math.floor(Math.random() * yeni.length)]; this.acik = Math.random() < .35 ? [a, l[Math.floor(Math.random() * 3)]] : [a]; this.kalan = 4 + Math.random() * 5; } } else { this.acik = [mod]; this.kalan = 0; }
      const g = this.g, yak = Math.min(1, dt * 1.6); for (const k in g) g[k] += ((this.acik.includes(k) || kalpli && k === 'kalp' ? 1 : 0) - g[k]) * yak;
      this.don += dt * (.3 + .95 * g.dunya) * canli; this.yatik = .41 * g.dunya;   // dünyanın 23,4° eğik ekseni
      const once = this.faz; this.faz += dt * (kalpli ? KureHareketi.nabiz(can) / 60 * (this.duzen || 1) : 1.05);
      if (Math.floor(once) !== Math.floor(this.faz)) {
        const bozuk = kalpli ? 1 - can : 0;   // zayıf kalp: atışların gücü ve aralığı düzensizdir, bazen tekler
        this.guc = kalpli ? (.22 + .78 * can) * (1 - (.1 + .45 * bozuk) * Math.random()) * (bozuk > .7 && Math.random() < .22 ? .15 : 1) : .8 + Math.random() * .2; this.duzen = 1 + (Math.random() - .5) * .7 * bozuk;
      }
      const p = this.faz % 1, vur = Math.exp(-(((p - .16) / .075) ** 2)) + .55 * Math.exp(-(((p - .42) / .085) ** 2)); this.vurus = vur * (this.guc || 1) * g.kalp; this.olcek = 1 - .46 * this.vurus;   // çift vuruş: noktalar ortada bütünleşir, sonra ayrılır
      for (const d of this.d) { d.yas += dt * canli; if (d.yas >= d.omur) { const f = Math.random() * TAM, z = Math.random() * 2 - 1, q = Math.sqrt(1 - z * z); Object.assign(d, { yas: 0, omur: 4 + Math.random() * 4, x: Math.cos(f) * q, y: z, z: Math.sin(f) * q, sik: 3.6 + Math.random() * 1.8, hiz: 1.2 + Math.random() * 1.6, faz: 0 }); } d.faz += dt * d.hiz * canli; d.boy = g.dalga * canli * Math.sin(Math.PI * d.yas / d.omur) ** 2; }
    }
    /** Dakikadaki atış: ölmek üzere 24, sağlıklı 80 */
    static nabiz(can) { return 24 + 56 * can; }
    /** Küre üzerindeki noktanın dalga yüksekliği: üç rastgele yönden gelen dalga birleşip yumuşak girinti ve çıkıntılar yapar */
    dalga(x, y, z) { let s = 0; for (const d of this.d) if (d.boy > .004) s += d.boy * Math.sin((x * d.x + y * d.y + z * d.z) * d.sik - d.faz); return s * .62; }
  }

  class Noktasal extends Cizim {
    constructor(adet = 3800) { super(); this.n = adet; this.seyrek = 1; this.b = 0; this.h = new KureHareketi(); const N = this.nk = new Float32Array(adet * 4); for (let i = 0; i < adet; i++) { const y = 1 - 2 * (i + .5) / adet, q = Math.sqrt(1 - y * y), f = i * 2.39996323; N[i * 4] = Math.cos(f) * q; N[i * 4 + 1] = y; N[i * 4 + 2] = Math.sin(f) * q; N[i * 4 + 3] = Math.random(); } }
    _kur() {}
    /** oran: 0 dağınık … 1 tek ve düzgün küre; null: arayüzün mavisinde nefes alan küre */
    _kare(c, W, H, dt, { oran, renkli = true, hareket }) {
      const h = this.h; h.ilerle(dt, hareket); const cy = Math.cos(h.yatik), sy = Math.sin(h.yatik);
      const t = this.t, hedef = oran == null ? .8 : oran; this.b += (hedef - this.b) * (1 - Math.exp(-dt * 2.2));
      const b = kisit(this.b, 0, 1), dag = 1 - b, R = Math.min(W, H) * .34, a = h.don, ca = Math.cos(a), sa = Math.sin(a), ton = renkli ? oranTon(oran == null ? null : b) : MAVI, N = this.nk, kova = [[], [], [], []], uz = [], sinir = Math.hypot(W, H) / 2;
      for (let i = 0; i < this.n; i += this.seyrek) {
        const x0 = N[i * 4], y0 = N[i * 4 + 1], z0 = N[i * 4 + 2], q = N[i * 4 + 3];
        const dal = Math.sin(x0 * 2.6 + t * .9) * Math.cos(y0 * 2.9 - t * .7) + .6 * Math.sin(z0 * 4.1 + y0 * 2 + t * 1.3);
        let s = R * h.olcek * (1 + (.03 + .16 * dag) * dal + .2 * h.dalga(x0, y0, z0)), kop = 0;
        if (q < dag * .75) { kop = (dag * .75 - q) * 1.9 * (1 + .25 * Math.sin(t * .8 + i)); s = Math.min(sinir * 1.05, s * (1 + kop)); }   // küreye henüz katılmamış, dağılan nokta
        const u = t * .15 * kop, X = (x0 * ca + z0 * sa) * s, Z = z0 * ca - x0 * sa, Y = (y0 * .95 - Z * .31) * s, p = 3.6 / (3.6 - Z), x1 = X * p, y1 = Y * p, x = x1 * cy - y1 * sy, y = x1 * sy + y1 * cy, cu = Math.cos(u), su = Math.sin(u);
        (kop > .25 ? uz : kova[kisit(Math.floor((Z + 1) * 2), 0, 3)]).push(W / 2 + x * cu - y * su, H / 2 + x * su + y * cu);
      }
      c.globalCompositeOperation = 'lighter'; parla(c, W / 2, H / 2, R * 1.9, ton, .16 + .12 * b + .3 * h.vurus);
      const boy = kisit(R / 75, .9, 1.9);
      kova.forEach((l, i) => { c.fillStyle = `hsla(${ton},92%,${62 + i * 6}%,${.22 + i * .2})`; for (let k = 0; k < l.length; k += 2) c.fillRect(l[k], l[k + 1], boy, boy); });
      c.fillStyle = 'hsla(212,90%,72%,.6)'; for (let k = 0; k < uz.length; k += 2) c.fillRect(uz[k], uz[k + 1], boy, boy);
    }
  }

  /** Bekleme ekranı: üç nöron yan yana. Hücre ateşler → yapay ağdan geçer → noktalar küreye toplanır (küre = işin ilerlemesi). */
  class Akis extends Cizim {
    constructor() { super(); this.b = [new Hucresel(), new Yapay(), new Noktasal(1500)]; }
    _kur() {}
    _kare(c, W, H, dt, d) {
      const g = W / 3; this.b.forEach((x, i) => { c.save(); c.translate(i * g, 0); if (i < 2) { c.beginPath(); c.rect(0, 0, g, H); c.clip(); } x.ciz(c, g, H, dt, i === 2 ? d : {}); c.restore(); });
      c.globalCompositeOperation = 'lighter';
      for (const k of [1, 2]) for (let i = 0; i < 5; i++) { const u = (this.t * .8 + i / 5 + k * .3) % 1; parla(c, g * k + (u - .5) * g * .5, H / 2 + Math.sin(i * 2.4) * H * .22 * (1 - u), 5, k === 1 ? KEHRIBAR : MAVI, Math.sin(Math.PI * u)); }
    }
  }
  return { hucresel: () => new Hucresel(), yapay: () => new Yapay(), noktasal: n => new Noktasal(n), akis: () => new Akis(), hareket: () => new KureHareketi(), nabiz: KureHareketi.nabiz, parla, oranTon };
}
const NoronKitap = noronCizimleri();
const ML_AZ_HAREKET = matchMedia('(prefers-reduced-motion: reduce)');

/** Bütün canlı sahnelerin tek döngüsü: saniyede en çok 30 kare; görünmeyen, gizli ya da kaldırılmış sahne çizilmez. */
const NoronDongu = new class {
  #sahneler = new Set(); #raf = 0; #son = 0;
  get ortulu() { return typeof GirisSahnesi !== 'undefined' && GirisSahnesi.acik; }   // Giriş Efekti sayfayı örterken alttaki sahneler çok seyrek çizilir
  #gor = new IntersectionObserver(l => l.forEach(e => { if (e.target._sahne) e.target._sahne.gorunur = e.isIntersecting; }));
  ekle(s) { this.#sahneler.add(s); s.tuval._sahne = s; this.#gor.observe(s.tuval); this.uyan(); return s; }
  cikar(s) { this.#sahneler.delete(s); this.#gor.unobserve(s.tuval); s.tuval._sahne = null; if (!s.tuval.isConnected) s.birak(); }
  hepsiniKapat() { [...this.#sahneler].forEach(s => { this.cikar(s); s.tuval.remove(); s.birak(); }); }
  get sayi() { return this.#sahneler.size; }
  uyan() { if (!this.#raf && this.#sahneler.size) this.#raf = requestAnimationFrame(this.#tur); }
  #tur = t => {
    this.#raf = 0; const dt = Math.min(.08, (t - this.#son) / 1000);
    if (t - this.#son >= (this.ortulu ? 500 : 31)) { this.#son = t; for (const s of [...this.#sahneler]) { if (!s.tuval.isConnected) this.cikar(s); else if (s.gorunur && s.kare(dt) === false) this.cikar(s); } }
    if (this.#sahneler.size && !document.hidden) this.#raf = requestAnimationFrame(this.#tur);
  };
}();
document.addEventListener('visibilitychange', () => NoronDongu.uyan());

/** Sahneleri arka çekirdekte çizer. Zamanı ana sayfa verir: görünmeyen sahne çizilmez; biten kare bildirilmeden yenisi istenmez, kuyruk oluşmaz. */
const ArkaCizer = new class {
  #isci; #no = 0; #sahne = new Map();
  #ac() {
    if (this.#isci !== undefined) return this.#isci; this.#isci = null; if (typeof Worker !== 'function' || typeof OffscreenCanvas !== 'function' || typeof ImageBitmapRenderingContext !== 'function') return null;
    try {
      const kod = `const K = (${noronCizimleri.toString()})(), L = new Map(); onmessage = e => { const m = e.data; if (m.sil) return void L.delete(m.no); if (m.tur) return void L.set(m.no, { t: new OffscreenCanvas(1, 1), z: K[m.tur](...m.arg) }); const s = L.get(m.no); if (!s) return;
        const { t, z } = s, c = t.getContext('2d'), a = Math.round(m.W * m.d), b = Math.round(m.H * m.d); if (t.width !== a || t.height !== b) { t.width = a; t.height = b; } c.setTransform(m.d, 0, 0, m.d, 0, 0); if (m.seyrek) z.seyrek = m.seyrek;
        for (let i = m.az ? 40 : 1; i > 0; i--) { c.clearRect(0, 0, m.W, m.H); z.ciz(c, m.W, m.H, m.az ? .05 : m.dt, m.durum); } const r = t.transferToImageBitmap(); postMessage([m.no, r], [r]); };`;
      const adres = URL.createObjectURL(new Blob([kod], { type: 'text/javascript' })); this.#isci = new Worker(adres);
      this.#isci.onmessage = e => { URL.revokeObjectURL(adres); const [no, r] = e.data, f = this.#sahne.get(no); if (f) f.bitti(r); else r.close(); };
      this.#isci.onerror = () => this.dustu();
    } catch (h) { this.#isci = null; }
    return this.#isci;
  }
  /** Arka çekirdek çalışmıyor: sahneler ana çekirdekte sürer. */
  dustu() { this.#isci?.terminate(); this.#isci = null; const l = [...this.#sahne.values()]; this.#sahne.clear(); l.forEach(f => f.dustu()); }
  /** Sahneyi arkaya verir; olmazsa 0 döner. */
  ekle(tur, arg, bilgi) { const w = this.#ac(); if (!w) return 0; const no = ++this.#no; this.#sahne.set(no, bilgi); w.postMessage({ no, tur, arg }); return no; }
  ciz(m) { this.#isci?.postMessage(m); }
  sil(no) { if (this.#sahne.delete(no)) this.#isci?.postMessage({ no, sil: 1 }); }
}();

/** Bir tuval üzerinde sürekli çizilen efekt. arka: { tur, arg } verilirse NoronKitap'taki o çizim arka çekirdekte yapılır, olmazsa burada. */
class NoronSahne {
  gorunur = true; #cizim; #durum; #ort = .033; #kare = 0; #net = matchMedia('(pointer: coarse)').matches ? 1 : 1.5; #no = 0; #mesgul = 0; #birik = 0; #seyrek = 1;
  constructor(tuval, cizim, durum = {}, arka = null) {
    this.tuval = tuval; this.#durum = durum; tuval.setAttribute('aria-hidden', 'true');
    if (arka) { this.#no = ArkaCizer.ekle(arka.tur, arka.arg || [], { bitti: r => { this.#mesgul = 0; this.tuval.getContext('bitmaprenderer').transferFromImageBitmap(r); }, dustu: () => { this.#no = 0; const y = tuval.cloneNode(); delete y.dataset.arka; NoronDongu.cikar(this); if (!tuval.isConnected) return; tuval.replaceWith(y); this.tuval = y; this.#cizim = NoronKitap[arka.tur](...(arka.arg || [])); NoronDongu.ekle(this); } }); if (this.#no) tuval.dataset.arka = '1'; else cizim = NoronKitap[arka.tur](...(arka.arg || [])); }
    this.#cizim = cizim; NoronDongu.ekle(this);
  }
  birak() { if (this.#no) ArkaCizer.sil(this.#no); }
  #arkadaCiz(W, H, dt) {
    const az = ML_AZ_HAREKET.matches || !MilenyumArayuzu.efekt; this.#birik += dt; const simdi = performance.now(); if (this.#mesgul) { if (simdi - this.#mesgul > 4000 && !document.hidden) ArkaCizer.dustu(); return true; } const g = Math.min(.12, this.#birik); this.#birik = 0; this.#mesgul = simdi;
    if (!NoronDongu.ortulu) { this.#ort += (g - this.#ort) * .08; if (++this.#kare > 40 && this.#ort > .05 && (this.#net > 1 || this.#seyrek < 4)) { if (this.#net > 1) this.#net = 1; else this.#seyrek++; this.#kare = 0; this.#ort = .033; } }
    ArkaCizer.ciz({ no: this.#no, W, H, d: Math.min(this.#net, devicePixelRatio || 1), dt: g, az, seyrek: this.#seyrek, durum: this.#durum }); return !az;
  }
  set cizim(c) { this.#cizim = c; }
  get cizim() { return this.#cizim; }
  durum(d) { Object.assign(this.#durum, d); NoronDongu.uyan(); }
  kare(dt) {
    const t = this.tuval, W = t.clientWidth, H = t.clientHeight; if (!W || !H) return true; if (this.#no) return this.#arkadaCiz(W, H, dt);
    const d = Math.min(this.#net, devicePixelRatio || 1), c = t.getContext('2d');
    if (t.width !== Math.round(W * d) || t.height !== Math.round(H * d)) { t.width = Math.round(W * d); t.height = Math.round(H * d); }
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
    const az = ML_AZ_HAREKET.matches || !MilenyumArayuzu.efekt;
    if (az && this.#cizim.tekKare) this.#cizim.ciz(c, W, H, 0, this.#durum);
    else if (az) for (let i = 0; i < 40; i++) { c.clearRect(0, 0, W, H); this.#cizim.ciz(c, W, H, .05, this.#durum); }
    else this.#cizim.ciz(c, W, H, dt, this.#durum);
    // Yavaş cihaz: saniyede 20 karenin altına düşerse önce çözünürlük, sonra nokta sayısı azaltılır
    if (NoronDongu.ortulu) return !az;
    this.#ort += (dt - this.#ort) * .08; if (++this.#kare > 40 && this.#ort > 1 / 20 && (this.#net > 1 || this.#cizim.seyrek < 4)) { if (this.#net > 1) this.#net = 1; else this.#cizim.seyrek++; this.#kare = 0; this.#ort = .033; }
    return !az;   // hareket istemeyene tek, duran görüntü
  }
}

/** Bekleme efekti arka çekirdekte çizilir: program dosya işlerken de hareket donmaz. Olmazsa ana çekirdekte çizilir. */
class BeklemeSahnesi {
  #isci = null; #sahne = null; #oran = 0; #zaman = 0;
  constructor(tuval) {
    const ana = () => { this.#birak(); if (tuval.isConnected) this.#sahne = new NoronSahne(tuval, NoronKitap.akis(), { oran: this.#oran }); };
    if (!tuval.transferControlToOffscreen || typeof Worker === 'undefined' || ML_AZ_HAREKET.matches) return void ana();
    try {
      const kod = `const K = (${noronCizimleri.toString()})().akis(); let c, W, H, d, o = 0, s = 0;
        const kare = () => { const t = performance.now(), dt = Math.min(.08, (t - s) / 1000); s = t; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); K.ciz(c, W, H, dt, { oran: o }); setTimeout(kare, Math.max(4, 33 - (performance.now() - t))); };
        onmessage = e => { const v = e.data; if (v.tuval) { W = v.W; H = v.H; d = v.d; v.tuval.width = W * d; v.tuval.height = H * d; c = v.tuval.getContext('2d'); s = performance.now(); kare(); } if (v.oran != null) o = v.oran; }; postMessage('hazir');`;
      const adres = URL.createObjectURL(new Blob([kod], { type: 'text/javascript' })), w = this.#isci = new Worker(adres);
      this.#zaman = setTimeout(ana, 1500); w.onerror = ana;
      w.onmessage = () => { clearTimeout(this.#zaman); URL.revokeObjectURL(adres); if (!tuval.isConnected || !this.#isci) return this.kapat(); w.onerror = null; const o = tuval.transferControlToOffscreen(); tuval.dataset.arka = '1'; w.postMessage({ tuval: o, W: tuval.clientWidth, H: tuval.clientHeight, d: Math.min(2, devicePixelRatio || 1), oran: this.#oran }, [o]); };
    } catch (e) { ana(); }
  }
  set oran(o) { this.#oran = o; this.#isci?.postMessage({ oran: o }); this.#sahne?.durum({ oran: o }); }
  #birak() { clearTimeout(this.#zaman); this.#isci?.terminate(); this.#isci = null; }
  kapat() { this.#birak(); }
}

/** Grafiklerin efektleri: grafik, dağınık noktaların toplanmasıyla oluşur; dağılım grafiğinin noktaları canlı ağ olur. */
class GrafikEfekti {
  static ADET = 900; static SURE = .95;
  static #son = new WeakMap();
  /** Grafiğin çizgi, sütun ve noktalarından ekran konumları (kabın sol üstüne göre). */
  static #hedefler(el, kutu) {
    const l = [], ekle = (x, y) => { x -= kutu.left; y -= kutu.top; if (x >= 0 && y >= 0 && x <= kutu.width && y <= kutu.height) l.push(x, y); };
    if (el.tagName.toLowerCase() !== 'svg') { el.querySelectorAll('.sis-cubuk i b, .sis-dagilim b').forEach(b => { const r = b.getBoundingClientRect(), n = Math.max(2, Math.round(r.width / 5)); for (let i = 0; i <= n; i++) for (const q of [.2, .8]) ekle(r.left + r.width * i / n, r.top + r.height * q); }); return l; }
    const sekil = [...el.querySelectorAll('path, polyline, circle, rect')].filter(x => !/g-(grid|axis)|izgara|eksen/.test(x.getAttribute('class') || '')).slice(0, 260);
    for (const x of sekil) {
      if (x.tagName === 'circle' || x.tagName === 'rect') { const r = x.getBoundingClientRect(); if (r.width > kutu.width * .9) continue; ekle(r.left + r.width / 2, r.top + r.height / 2); if (r.height > 12) for (let i = 0; i < 8; i++) ekle(r.left + r.width * (i % 2 ? .8 : .2), r.top + r.height * i / 8); continue; }
      const m = x.getScreenCTM(); let b = 0; try { b = x.getTotalLength(); } catch (e) { continue; } if (!m || !b) continue;
      const n = Math.min(160, Math.ceil(b / 7)); for (let i = 0; i <= n; i++) { const p = x.getPointAtLength(b * i / n); ekle(p.x * m.a + p.y * m.c + m.e, p.x * m.b + p.y * m.d + m.f); }
    }
    return l;
  }
  static #tuval(el, kap, kutu, k0) { const t = document.createElement('canvas'); t.className = 'ml-ortu'; kap.classList.add('ml-yer'); Object.assign(t.style, { left: kutu.left - k0.left + kap.scrollLeft + 'px', top: kutu.top - k0.top + kap.scrollTop + 'px', width: kutu.width + 'px', height: kutu.height + 'px' }); t._hedef = el; kap.querySelectorAll(':scope > .ml-ortu').forEach(x => { if (!x._hedef?.isConnected) x.remove(); }); kap.appendChild(t); return t; }
  /** Pencere boyutu değişince ağ yeni yerlerine göre kurulur. */
  static yenidenYerlestir() { $$('.ml-ag').forEach(t => { const el = t._hedef, kap = t.parentElement; t.remove(); if (!el?.isConnected) return; const k = el.getBoundingClientRect(); if (k.width) this.#ag(el, [...el.querySelectorAll('circle')], this.#tuval(el, kap, k, kap.getBoundingClientRect()), k); }); }
  static isle(el) {
    const kap = el.tagName.toLowerCase() === 'svg' ? el.parentElement : el, kutu = el.getBoundingClientRect(); if (!kap || kutu.width < 220 || kutu.height < 60) return;
    const k0 = kap.getBoundingClientRect(), simdi = performance.now(), nokta = [...el.querySelectorAll('circle')];
    const once = this.#son.get(kap) || 0; this.#son.set(kap, simdi);
    if (nokta.length >= 12 && !(el.closest('#anAnaGrafik') && AN.grafik === 'dagilim')) this.#ag(el, nokta, this.#tuval(el, kap, kutu, k0), kutu);
    if (ML_AZ_HAREKET.matches || once && simdi - once < 1200 || !anAnimasyon && el.closest('#anAnaGrafik, #anDagilim')) return;   // kendiliğinden yenilenen grafikte tekrar oynamaz
    if (kutu.bottom < 0 || kutu.top > innerHeight) return;
    this.#dogus(el, this.#tuval(el, kap, kutu, k0), this.#hedefler(el, kutu), kutu.width, kutu.height);
  }
  /** Efekt galerisi: aynı efekti örnek grafikte oynatır. tur: 'ag' ya da 'dogus' */
  static onizle(svg, tur) { const k = svg.getBoundingClientRect(); if (!k.width) return; const t = this.ortu(svg); if (tur === 'ag') this.#ag(svg, [...svg.querySelectorAll('circle')], t, k); else this.#dogus(svg, t, this.#hedefler(svg, k), k.width, k.height); }
  /** Grafiğin üstüne tam oturan boş tuval. */
  static ortu(el) { const kap = el.parentElement; return this.#tuval(el, kap, el.getBoundingClientRect(), kap.getBoundingClientRect()); }
  /** Dağılan noktalar → grafik */
  static #dogus(el, tuval, h, W, H) {
    const n = h.length ? Math.min(this.ADET, Math.max(240, h.length / 2)) : 0; if (!n) return tuval.remove();
    el.classList.add('ml-dogus'); el.addEventListener('animationend', () => el.classList.remove('ml-dogus'), { once: true });
    const p = Array.from({ length: n }, (_, i) => { const a = i * 2.39996, y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), R = Math.min(W, H) * .42, k = Math.floor(i * (h.length / 2) / n) * 2; return [W / 2 + Math.cos(a) * q * R + (Math.random() - .5) * W * .3, H / 2 + y * R + (Math.random() - .5) * H * .2, h[k], h[k + 1], Math.random() * .3]; });
    let t = 0;
    const cizim = { ciz: (c, w, y, dt) => { t += dt / this.SURE; c.globalCompositeOperation = 'lighter'; const son = Math.max(0, 1 - Math.max(0, t - .95) / .35); for (const kv of [0, 1]) { c.fillStyle = kv ? `hsla(38,95%,66%,${.85 * son})` : `hsla(190,92%,68%,${.75 * son})`; p.forEach((q, i) => { if ((i % 6 === 0) !== !!kv) return; const u = Math.max(0, Math.min(1, (t - q[4]) / .7)), e = u * u * (3 - 2 * u), d = (1 - e) * Math.sin(e * 3.1 + i) * 26; c.fillRect(q[0] + (q[2] - q[0]) * e + d, q[1] + (q[3] - q[1]) * e - d * .6, 1.9, 1.9); }); } } };
    const s = new NoronSahne(tuval, cizim), kare = s.kare.bind(s); s.kare = dt => { if (t > 1.32) { tuval.remove(); return false; } return kare(dt); };
  }
  /** Dağılım noktaları: ışıldayan hücreler, en yakın komşulara bağlar ve aralarında akan sinyaller */
  static #ag(el, nokta, tuval, kutu) {
    const her = Math.max(1, Math.ceil(nokta.length / 200)), l = nokta.filter((_, i) => i % her === 0).map(x => { const r = x.getBoundingClientRect(); return { x: r.left + r.width / 2 - kutu.left, y: r.top + r.height / 2 - kutu.top, f: Math.random() * 6.3, e: 0 }; }), bag = [];
    l.forEach((a, i) => l.map((b, j) => [j, Math.hypot(a.x - b.x, a.y - b.y)]).filter(q => q[0] !== i && q[1] > 5 && q[1] < 120).sort((p, q) => p[1] - q[1]).slice(0, 2).forEach(([j]) => { if (!bag.some(b => b.a === l[j] && b.b === a)) bag.push({ a, b: l[j] }); }));
    const yol = new Path2D(); bag.forEach(({ a, b }) => { yol.moveTo(a.x, a.y); yol.lineTo(b.x, b.y); });
    let t = 0, sin = []; tuval.classList.add('ml-ag');
    new NoronSahne(tuval, { ciz: (c, W, H, dt) => {
      t += dt; c.globalCompositeOperation = 'lighter'; c.lineWidth = 1; c.strokeStyle = 'hsla(190,85%,62%,.2)'; c.stroke(yol);
      if (sin.length < Math.min(26, bag.length) && Math.random() < .5) sin.push({ b: bag[Math.floor(Math.random() * bag.length)], t: 0 });
      for (const q of sin) { q.t += dt * 1.4; const { a, b } = q.b; if (q.t >= 1) { b.e = 1; continue; } NoronKitap.parla(c, a.x + (b.x - a.x) * q.t, a.y + (b.y - a.y) * q.t, 5, 38, .9); }
      sin = sin.filter(q => q.t < 1);
      for (const n of l) { n.e *= Math.exp(-dt * 2.5); NoronKitap.parla(c, n.x, n.y, 7 + 5 * n.e, n.e > .3 ? 38 : 190, .2 + .1 * Math.sin(t * 2 + n.f) + .5 * n.e); }
    } });
  }
}

/** Dağılım grafiğinin tutarlılık küresi. Efekt değil göstergedir: küredeki her nokta grafikteki bir noktadır, rengi aynıdır.
 *  Atom gibi çalışır: ışık çekirdek, her nokta kendi yörüngesinde dolaşan bir elektrondur. Yörüngeyi başarı yüzdesi (net / soru sayısı)
 *  belirler: %100 en içteki, %0 en dıştaki yörüngedir. Tutarlılık yüzdesi ayrıdır: noktaların kendi sınavının ortalamasına uzaklığı.
 *  Küre bir kalp gibi atar: noktalar bir aradaysa güçlü, hızlı ve düzenli; dağınıksa yavaş, zayıf, düzensiz ve sönük.
 *  Canlılık, tutarlılık yüzdesinin kendisidir: %0 cansız, %100 tam canlı.
 *  Tutarlılık %100: bütün noktalar ortalamada · %0: noktalar ölçeğin iki ucunda (ortalamadan uzaklık tam puanın yarısı). */
class TutarlilikKuresi {
  static DURUM = [[.8, 'Çok sağlıklı'], [.6, 'Sağlıklı'], [.4, 'Yorgun'], [.2, 'Zayıf'], [0, 'Durmak üzere']];
  get durum() { return TutarlilikKuresi.DURUM.find(([a]) => this.can >= a)[1]; }
  get nabiz() { return Math.round(NoronKitap.nabiz(this.can)); }
  /** Ortadaki ışığın rengi: %0 tam kırmızı (0) → turuncu → %50 sarı (60) → açık yeşil → %100 tam yeşil (120) */
  get isikTon() { return 120 * this.can; }
  /** Işık: dışta yumuşak ışıma, ortada neon renk, tam merkezde beyaz parlama ve ince ışınlar. Boyutu sabittir, atışta yalnız parlar. */
  #isik(c, x, y, r, vurus) {
    const t = this.isikTon, p = .8 + .2 * vurus, renk = (l, a) => `hsla(${t},100%,${l}%,${a})`, daire = (b, ...d) => { const g = c.createRadialGradient(x, y, 0, x, y, b); d.forEach(([k, q]) => g.addColorStop(k, q)); c.fillStyle = g; c.beginPath(); c.arc(x, y, b, 0, 7); c.fill(); };
    daire(r * 2.6, [0, renk(55, .55 * p)], [.35, renk(50, .2 * p)], [1, renk(50, 0)]);
    daire(r, [0, renk(100, 1)], [.22, renk(88, 1)], [.45, renk(60, .95 * p)], [.7, renk(52, .5 * p)], [1, renk(50, 0)]);
    for (const [u, v] of [[1, 0], [0, 1]]) { const b = r * (1.7 + .5 * vurus), g = c.createLinearGradient(x - u * b, y - v * b, x + u * b, y + v * b); g.addColorStop(0, renk(60, 0)); g.addColorStop(.5, renk(90, .85 * p)); g.addColorStop(1, renk(60, 0)); c.strokeStyle = g; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - u * b, y - v * b); c.lineTo(x + u * b, y + v * b); c.stroke(); }
  }
  static IC = .3; static DIS = 1; static EGIM = .62;   // en içteki (%100) ve en dıştaki (%0) yörüngenin yarıçapı · yörüngelerin en çok eğikliği (radyan)
  /** Başarının (0–1) yörünge yarıçapı: başarı arttıkça merkeze yaklaşır. */
  static yorunge(basari) { return this.DIS - (this.DIS - this.IC) * Math.max(0, Math.min(1, basari || 0)); }
  #n; #uzak; #cap; #renk; #yon; #h = NoronKitap.hareket(); #acilis; #resim = null; #yer; #secili = -1; #seciliDg = ''; #dur = 1; #q = [0, 0, 0];
  tekKare = true; ustunde = false; hareket = 'karisik';
  constructor({ noktalar }, canli) {
    const l = noktalar, n = this.#n = l.length, genel = ortalama(l.map(p => p.v / p.tam)), hamGenel = ortalama(l.map(p => p.v)), tek = new Set(l.map(p => p.sid)).size === n;   // her sınavda tek nokta varsa kendi ortalaması kendisidir: genel ortalamaya bakılır
    this.#uzak = Float32Array.from(l, p => Math.min(1, Math.abs(p.v / p.tam - (tek ? genel : p.ort / p.tam)) * 2));
    this.oran = n ? 100 * (1 - this.#uzak.reduce((t, x) => t + x, 0) / n) : 0; this.sapma = n ? l.reduce((t, p) => t + Math.abs(p.v - (tek ? hamGenel : p.ort)), 0) / n : 0; this.adet = n; this.tek = tek; this.can = Math.max(0, Math.min(1, this.oran / 100));
    const kok = getComputedStyle(document.documentElement), k = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgb = new Map();
    const oku = r => { if (!rgb.has(r)) { k.fillStyle = kok.getPropertyValue(r.slice(4, -1)).trim() || '#888'; k.fillRect(0, 0, 1, 1); rgb.set(r, [...k.getImageData(0, 0, 1, 1).data].slice(0, 3)); } return rgb.get(r); };
    this.#renk = l.map(p => ({ c: oku(p.renk), a: p.soluk ? .4 : 1 }));
    this.#cap = Float32Array.from(l, p => TutarlilikKuresi.yorunge(p.v / p.tam)); this.#yorungeKur(n);
    this.#acilis = canli ? 0 : 1; this.dg = l.map(p => p.dg); this.#yer = new Float32Array(n * 3);
  }
  /** Her noktanın yörüngesi hafifçe başka yöne eğiktir (cosΩ, sinΩ, cos i, sin i) ve başlangıç açısı ile hızı vardır. Çekirdeğe yakın olan daha hızlı döner. */
  #yorungeKur(n) {
    const Y = this.#yon = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const o = i * 1.7320508, e = TutarlilikKuresi.EGIM * Math.sqrt((i * .61803399 + .3) % 1); Y.set([Math.cos(o), Math.sin(o), Math.cos(e), Math.sin(e), (i * 2.39996323 - o) % 6.28318531, .8 * (TutarlilikKuresi.IC / this.#cap[i]) ** 1.2], i * 6); }
  }
  /** Tıklanan yere en yakın nokta (öndekiler önceliklidir); yakında nokta yoksa -1. */
  bul(x, y, sinir = 24) { let en = sinir * sinir, b = -1; const Y = this.#yer; for (let i = 0; i < this.#n; i++) { const u = (Y[i * 3] - x) ** 2 + (Y[i * 3 + 1] - y) ** 2 + (1 - Y[i * 3 + 2]) * 60; if (u < en) { en = u; b = i; } } return b; }
  ciz(c, W, H, dt) {
    this.#dur += ((this.ustunde ? 0 : 1) - this.#dur) * Math.min(1, dt * 8);   // imleç küredeyken hareket durur, nokta kaçmaz
    const sec = dgSec ? `${dgSec.s}|${dgSec.o}|${dgSec.c}` : ''; if (sec !== this.#seciliDg) { this.#seciliDg = sec; this.#secili = this.dg.indexOf(sec); }
    // Hareket bütün noktalara ve ortalama halkasına aynı oranda uygulanır: noktaların birbirine göre uzaklığı bozulmaz
    const hr = this.#h; hr.ilerle(dt * this.#dur, this.hareket, this.can); const isik = Math.min(1.15, .42 + .58 * this.can + .3 * hr.vurus);   // sönük kalp, sönük nokta (renk aynı kalır)
    const cy = Math.cos(hr.yatik), sy = Math.sin(hr.yatik), G = TutarlilikKuresi; this.#acilis = Math.min(1, this.#acilis + dt / 1.1); const e = 1 - (1 - this.#acilis) ** 3, R = Math.min(W, H) * .43 * (1 - (1 - hr.olcek) * .3), n = this.#n, cok = n > 2500, d = c.getTransform().a;   // kalp attıkça bütün yörüngeler birlikte daralır
    c.globalCompositeOperation = 'lighter'; NoronKitap.parla(c, W / 2, H / 2, R * .85, this.isikTon, .08 + .12 * hr.vurus);
    this.#isik(c, W / 2, H / 2, Math.min(W, H) * .094, hr.vurus);   // boyut hep aynı, yalnız renk değişir
    c.globalCompositeOperation = 'source-over';
    // Yörünge çizgileri: en içteki %100, en dıştaki %0
    c.lineWidth = 1; for (const y of [1, .75, .5, .25, 0]) { const ana = y % .5 === 0; c.beginPath(); c.arc(W / 2, H / 2, R * G.yorunge(y), 0, 7); c.strokeStyle = `rgba(134,173,190,${ana ? .38 : .14})`; c.setLineDash(ana ? [3, 5] : []); c.stroke(); } c.setLineDash([]);
    const w = Math.round(W * d), h = Math.round(H * d), boy = Math.max(1, Math.round(1.3 * d)); let v;
    if (cok) { if (this.#resim?.width !== w || this.#resim.height !== h) { this.#resim = document.createElement('canvas'); this.#resim.width = w; this.#resim.height = h; this.v = this.#resim.getContext('2d').createImageData(w, h); } v = this.v.data; v.fill(0); }
    const T = hr.don * 1.6, Q = this.#q, Y = this.#yon;
    const yer = (i, faz = 0) => {   // yörünge düzlemi hafif eğik olduğu için nokta çemberine yakın, basık bir elips çizer
      const k = i * 6, a = Y[k + 4] + T * Y[k + 5] + faz, p = Math.cos(a), q = Math.sin(a) * Y[k + 2], u = p * Y[k] - q * Y[k + 1], v = p * Y[k + 1] + q * Y[k], z = Math.sin(a) * Y[k + 3];
      const r = R * (1 - (1 - this.#cap[i]) * e) * (1 + .05 * hr.dalga(u, v, z)); Q[0] = W / 2 + (u * cy - v * sy) * r; Q[1] = H / 2 + (u * sy + v * cy) * r; Q[2] = .5 + z * .85;
    };
    const r0 = Math.max(.95, Math.min(2.4, 24 / Math.sqrt(n)));   // ince noktalar; sayı arttıkça daha da incelir
    for (let i = 0; i < n; i++) {
      yer(i); const x = Q[0], y = Q[1], on = Q[2], k = this.#renk[i], al = Math.min(1, (.6 + .55 * on) * k.a * isik);
      this.#yer[i * 3] = x; this.#yer[i * 3 + 1] = y; this.#yer[i * 3 + 2] = on;
      if (cok) { const px = Math.round(x * d), py = Math.round(y * d); for (let yy = py; yy < py + boy; yy++) for (let xx = px; xx < px + boy; xx++) if (xx >= 0 && yy >= 0 && xx < w && yy < h) { const q = (yy * w + xx) * 4; if (v[q + 3] < al * 255) { v[q] = k.c[0]; v[q + 1] = k.c[1]; v[q + 2] = k.c[2]; v[q + 3] = al * 255; } } }
      else { c.globalAlpha = al; c.fillStyle = `rgb(${k.c})`; c.beginPath(); c.arc(x, y, r0 * (.7 + .45 * on), 0, 7); c.fill(); }
    }
    c.globalAlpha = 1; if (cok) { this.#resim.getContext('2d').putImageData(this.v, 0, 0); c.drawImage(this.#resim, 0, 0, W, H); }
    if (this.#secili >= 0) { const i = this.#secili; c.beginPath(); for (let a = 0; a <= 72; a++) { yer(i, a * Math.PI / 36); c.lineTo(Q[0], Q[1]); } c.strokeStyle = `rgba(${this.#renk[i].c},.75)`; c.lineWidth = 1.4; c.stroke(); const x = this.#yer[i * 3], y = this.#yer[i * 3 + 1]; c.fillStyle = `rgb(${this.#renk[i].c})`; c.beginPath(); c.arc(x, y, r0 + 2.6, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }   // ayrıntısı açık olan nokta, yörüngesiyle
    c.font = '700 11px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const y of [1, .5, 0]) { const b = H / 2 - R * G.yorunge(y); c.fillStyle = 'rgba(4,14,24,.82)'; c.fillRect(W / 2 - 19, b - 8, 38, 16); c.fillStyle = '#cfe6f2'; c.fillText('%' + y * 100, W / 2, b + .5); }
  }
}

/** Dağılım grafiğinin yıldızları. Her yıldız bir öğrencinin (ya da sınıfın) sınavdan sınava yolunu soldan sağa izler, sonda adına dönüşür.
 *  Yeşil: en çok yükselen · sarı: en az değişen · kırmızı: en çok düşen. Değişim, öğrenci tablosundaki "Değişim" ile aynıdır: son dönem − ilk dönem.
 *  Her turda hepsi birer kez, rastgele sırada ve rastgele aralıklarla çıkar. */
class DegisimYildizlari {
  static TUR = { yesil: { ton: 140, renk: '#4ade80', im: '▲', ad: 'En çok yükselen' }, sari: { ton: 45, renk: '#ffd24a', im: '●', ad: 'Neti en az değişen' }, kirmizi: { ton: 355, renk: '#ff7583', im: '▼', ad: 'En çok düşen' } };
  static ISIM = 2.6;   // adın parlayıp sönme süresi (sn)
  tekKare = true; #W; #H; #t = 0; #tur = []; #son = 0; #odak = ''; #yer = new Map();
  /** Kimlere yıldız verilir? 9 ve üstü: her renkten 3 · 3–8: her renkten 1 · 1–2: herkes kendi durumunun renginde. */
  static sec(l, esik) {
    const kendi = x => x.deg > esik ? 'yesil' : x.deg < -esik ? 'kirmizi' : 'sari'; l = l.filter(x => Number.isFinite(x.deg));
    if (l.length < 3) return l.map(x => ({ ...x, tur: kendi(x) }));
    const k = l.length >= 9 ? 3 : 1, y = l.filter(x => x.deg > esik).sort((a, b) => b.deg - a.deg).slice(0, k), d = l.filter(x => x.deg < -esik).sort((a, b) => a.deg - b.deg).slice(0, k), al = new Set([...y, ...d]);
    const s = l.filter(x => !al.has(x)).sort((a, b) => Math.abs(a.deg) - Math.abs(b.deg)).slice(0, k);
    return [...y.map(x => ({ ...x, tur: 'yesil' })), ...s.map(x => ({ ...x, tur: 'sari' })), ...d.map(x => ({ ...x, tur: 'kirmizi' }))];
  }
  constructor({ W, H, noktalar, secili, adBul }) {
    this.#W = W; this.#H = H; const m = new Map(); noktalar.forEach(n => { if (secili && n.kim !== secili) return; let x = m.get(n.kim); if (!x) m.set(n.kim, x = { kim: n.kim, p: [], d: new Map() }); x.p.push(n); let o = x.d.get(n.donem); if (!o) x.d.set(n.donem, o = []); o.push(n.v); });
    const l = [...m.values()].map(x => { const d = [...x.d].sort((a, b) => cmpTr(a[0], b[0])).map(q => ortalama(q[1])); return { kim: x.kim, p: x.p, deg: d.length > 1 ? d[d.length - 1] - d[0] : NaN }; });
    this.liste = DegisimYildizlari.sec(l, AN.olcu === 'oran' ? .5 : .05).map(x => {
      const p = x.p.sort((a, b) => a.t - b.t).map(n => [n.px, n.py]), u = [0]; for (let i = 1; i < p.length; i++) u.push(u[i - 1] + Math.max(1, Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]))); const yol = new Path2D(); p.forEach(q => yol.lineTo(q[0], q[1]));
      const T = DegisimYildizlari.TUR[x.tur], birim = AN.olcu === 'oran' ? ' puan' : ' net', deger = `${T.im} ${x.tur === 'sari' && x.deg > 0 ? '+' : x.tur === 'sari' && x.deg < 0 ? '−' : ''}${fmt(Math.abs(x.deg), 1)}`; return { kim: x.kim, tur: x.tur, T, p, u, yol, ad: adBul(x.kim), deger, yazi: `${adBul(x.kim)}  ${deger}${birim}` };
    });
    this.#kur(1.3);
  }
  get odak() { return this.#odak; }
  set odak(k) { this.#odak = k; this.#kur(.2); }
  /** Yeni tur: sıra karıştırılır, her yıldıza rastgele çıkış zamanı ve hız verilir. */
  #kur(bekle) {
    const l = this.liste.filter(x => !this.#odak || x.kim === this.#odak); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    let z = bekle; this.#t = 0; this.#yer.clear(); this.#tur = l.map((x, i) => { if (i) z += .5 + Math.random() * 1.9; return { x, bas: z, sure: 3.4 + Math.random() * 2, y: null }; }); this.#son = Math.max(0, ...this.#tur.map(q => q.bas + q.sure)) + DegisimYildizlari.ISIM + .8;
  }
  #nokta(x, o) { const h = x.u[x.u.length - 1] * o; let i = 1; while (i < x.u.length - 1 && x.u[i] < h) i++; const a = x.p[i - 1], b = x.p[i], f = Math.min(1, (h - x.u[i - 1]) / (x.u[i] - x.u[i - 1])); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
  #yildiz(c, x, y, r, T, a = 1) {
    NoronKitap.parla(c, x, y, r * 2.6, T.ton, .85 * a); c.globalAlpha = a; c.fillStyle = T.renk; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, m = i % 2 ? r * .3 : r; c.lineTo(x + Math.cos(q) * m, y + Math.sin(q) * m); } c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * .28, 0, 7); c.fill(); c.globalAlpha = 1;
  }
  /** Ad, yıldızın bittiği yerde aynı renkte parlar; başka adın üstüne binmez, grafikten taşmaz. */
  /** Hareketsiz görünümde bütün adlar birlikte durur: yukarıdan aşağıya, en az 20 piksel arayla dizilir. */
  #diz() {
    const ust = 16, alt = this.#H - 64, l = [...this.#tur].sort((a, b) => a.x.p[a.x.p.length - 1][1] - b.x.p[b.x.p.length - 1][1]), ara = Math.min(20, (alt - ust) / Math.max(1, l.length - 1));
    l.forEach((q, i) => { q.y = Math.max(i ? l[i - 1].y + ara : ust, q.x.p[q.x.p.length - 1][1]); }); for (let i = l.length - 1, s = alt; i >= 0; i--, s -= ara) { if (l[i].y > s) l[i].y = s; else s = l[i].y; }
  }
  #isim(c, q, a, parlak, dolu) {
    const [x, y] = q.x.p[q.x.p.length - 1]; c.font = '700 14px Milenyum, Nunito, sans-serif'; const w = c.measureText(q.x.yazi).width;
    q.x0 ??= Math.max(w + 6, Math.min(this.#W - 6, x + 8)); q.w = w;
    if (q.y == null) { q.y = Math.max(16, Math.min(this.#H - 70, y)); const y0 = q.y, bos = v => v >= 12 && v <= this.#H - 62 && !dolu.some(o => Math.abs(o.y - v) < 20 && Math.abs(o.x0 - q.x0) < Math.max(o.w, w) + 8);
      for (let i = 0; i < 30; i++) { const v = y0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 10; if (bos(v)) { q.y = v; break; } } }
    dolu.push(q); c.globalAlpha = a; c.textAlign = 'right'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(4,11,20,.92)'; c.lineWidth = 5; c.strokeText(q.x.yazi, q.x0, q.y); c.shadowColor = q.x.T.renk; c.shadowBlur = 5 + 22 * parlak; c.fillStyle = q.x.T.renk; c.fillText(q.x.yazi, q.x0, q.y); if (parlak > .3) { c.fillStyle = `rgba(255,255,255,${.75 * parlak})`; c.fillText(q.x.yazi, q.x0, q.y); } c.shadowBlur = 0; c.globalAlpha = 1;
  }
  /** Tıklanan yerdeki yıldız (tuval pikseli); yoksa boş. */
  bul(px, py, W) { const o = this.#W / W; let en = 18 * 18, b = ''; this.#yer.forEach(([x, y], kim) => { const u = (x - px * o) ** 2 + (y - py * o) ** 2; if (u < en) { en = u; b = kim; } }); return b; }
  ciz(c, W, H, dt) {
    const duran = !dt; this.#t += dt; if (this.#t > this.#son) this.#kur(.4); c.save(); c.scale(W / this.#W, H / this.#H); c.lineJoin = c.lineCap = 'round';
    for (const x of this.liste) { const sec = x.kim === this.#odak; c.globalAlpha = this.#odak ? sec ? .95 : .07 : .34; c.strokeStyle = x.T.renk; c.lineWidth = sec ? 2.4 : 1.3; c.stroke(x.yol); } c.globalAlpha = 1;
    const dolu = []; if (duran) this.#diz();   // dolu: ekranda duran adlar
    this.#tur.forEach(q => {
      if (duran) { const s = q.x.p[q.x.p.length - 1]; this.#yildiz(c, s[0], s[1], 8, q.x.T); this.#isim(c, q, 1, 0, dolu); return; }
      const z = this.#t - q.bas; if (z < 0) return;
      if (z < q.sure) {
        const o = z / q.sure, e = o < .5 ? 2 * o * o * .3 + o * .7 : (1 - 2 * (1 - o) ** 2) * .3 + o * .7, s = this.#nokta(q.x, e); this.#yer.set(q.x.kim, s);
        for (let i = 1; i < 9; i++) { const k = e - i * .011; if (k > 0) { const [a, b] = this.#nokta(q.x, k); NoronKitap.parla(c, a, b, 8 - i * .7, q.x.T.ton, .55 - i * .055); } } this.#yildiz(c, s[0], s[1], 8 + Math.sin(z * 9) * 1.2, q.x.T);
      } else {
        const u = (z - q.sure) / DegisimYildizlari.ISIM, s = q.x.p[q.x.p.length - 1]; this.#yer.delete(q.x.kim); if (u >= 1) return;
        if (u < .16) { const k = u / .16; this.#yildiz(c, s[0], s[1], 8 + 14 * k, q.x.T, 1 - k); }   // yıldız patlar, ad doğar
        this.#isim(c, q, Math.min(1, u / .1) * Math.min(1, (1 - u) / .35), u < .12 ? u / .12 : Math.max(0, 1 - (u - .12) / .4), dolu);
        if (u > .6) for (let i = 0; i < 7; i++) NoronKitap.parla(c, q.x0 - q.w * (i + .5) / 7, q.y - (u - .6) * 34 * (1 + i % 3), 4, q.x.T.ton, (1 - u) * 1.6);   // sönerken kıvılcım
      }
    }); c.restore();
  }
  /** Grafiğin altındaki açıklama. */
  html(tekil) {
    if (!this.liste.length) return '<b>Yıldızlar:</b> Yükselme ve düşme için en az iki dönemde sonuç gerekir.';
    const T = DegisimYildizlari.TUR, l = Object.keys(T).map(k => [T[k], k, this.liste.filter(x => x.tur === k)]).filter(q => q[2].length), birim = AN.olcu === 'oran' ? 'puan' : 'net';
    return `<b>Yıldızlar neyi gösterir?</b>${l.map(([t, k, x]) => `<p class="ml-${k}"><span aria-hidden="true">✦</span> <b>${this.liste.length < 3 ? { yesil: 'Yükselen', sari: 'Değişmeyen', kirmizi: 'Düşen' }[k] : t.ad}:</b> ${x.map(o => `<button type="button" data-ml-kim="${esc(o.kim)}" aria-pressed="false">${esc(o.ad)} ${o.deger}</button>`).join(' ')}</p>`).join('')}<small>Sayılar ilk dönemden son döneme ${birim} değişimidir. Yıldız ${tekil} sınavlarını soldan sağa izler, son sınavında adına dönüşür. Ada ya da yıldıza tıklayınca yalnız o yol parlar.</small>`;
  }
}

class MilenyumArayuzu extends ProgramArayuzu {
  static HAREKETLER = [['karisik', 'Karışık'], ['dalga', 'Dalga'], ['kalp', 'Kalp atışı'], ['dunya', 'Dünya']];
  static get hareket() { return EkranDurumu.al('ml-hareket', 'karisik'); }
  /** Küre hareketi düğmeleri: ana sayfadaki ve grafikteki küre aynı seçimi kullanır. */
  static hareketHtml() { return !this.efekt || ML_AZ_HAREKET.matches ? '' : `<div class="ml-tur ml-hareket" role="group" aria-label="Küre hareketi">${this.HAREKETLER.map(([k, ad]) => `<button type="button" data-ml-hareket="${k}" class="${k === this.hareket ? 'active' : ''}" aria-pressed="${k === this.hareket}">${ad}</button>`).join('')}</div>`; }
  hareketSec(k) { EkranDurumu.yaz('ml-hareket', k); $$('[data-ml-hareket]').forEach(b => { b.classList.toggle('active', b.dataset.mlHareket === k); b.setAttribute('aria-pressed', b.dataset.mlHareket === k); }); this.#cekirdek?.durum({ hareket: k }); if (this.#tutar) this.#tutar.cizim.hareket = k; }
  static get efekt() { return S.ayarlar.noronEfekt !== false; }
  #gozcu = null; #saat = 0; #ana = null; #cekirdek = null; #kilit = null; #bekleme = null; #kuyruk = new Set(); #raf = 0;
  constructor() { super('milenyum', 'Milenyum arayüzü', 'Koyu, ışıklı görünüm. Bölümler geniş ekranda solda durur; nöronlar beklemelerde ve grafiklerde görsel efekttir. Raporlar ve yazıcı çıktısı her zaman açık renklidir.'); }
  get koyu() { return true; }
  get efektli() { return true; }
  giris(kisa = false, bekle) { return MilenyumArayuzu.efekt && !ML_AZ_HAREKET.matches && typeof GirisSahnesi !== 'undefined' && GirisSahnesi.oynat(kisa, bekle); }
  gecis() { this.giris(true); }
  ac() {
    this.#saatKur(); this.#anaKur(); this.#kilitKur();
    this.#gozcu = new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1) this.#yeni(n); });
    this.#gozcu.observe(document.body, { childList: true, subtree: true });
    this.#yeni(document.body);
  }
  kapat() {
    this.#gozcu?.disconnect(); this.#gozcu = null; clearInterval(this.#saat); cancelAnimationFrame(this.#raf); this.#raf = 0; this.#kuyruk.clear();
    this.#bekleme?.kapat(); this.#bekleme = null; NoronDongu.hepsiniKapat(); this.#ana = this.#cekirdek = this.#kilit = null;
    $$('.ml-saat, .ml-ana, .ml-tutar, .ml-yildiz, .ml-bekle, .ml-ortu, .ml-hesap').forEach(x => x.remove()); $$('.ml-yer').forEach(x => x.classList.remove('ml-yer')); $$('.ml-dogus').forEach(x => x.classList.remove('ml-dogus'));
  }
  ayarDegisti() { if (this.#efektSon !== MilenyumArayuzu.efekt) { this.kapat(); this.ac(); } }
  #efektSon = null;
  /** Dağılım grafiği her çizildiğinde sağına tutarlılık küresi konur (yalnız Milenyum seçiliyken). */
  dagilim(veri) {
    const yan = $('#mod-analiz .an-yan') || $('#anAnaKart')?.parentElement.querySelector('.an-yan'); if (!this.#gozcu || !yan) return;
    const v = veri(), k = new TutarlilikKuresi(v, anAnimasyon && MilenyumArayuzu.efekt); k.hareket = MilenyumArayuzu.hareket; this.#yildizKur(v); yan.querySelector('.ml-tutar')?.remove();
    const d = document.createElement('section'), yuzde = '%' + fmt(k.oran, 0), birim = AN.olcu === 'oran' ? 'puan' : 'net', neye = k.tek ? 'sınavların genel ortalamasından' : 'kendi sınavının ortalamasından'; d.className = 'ml-tutar'; d.setAttribute('aria-label', 'Dağılım tutarlılığı');
    d.innerHTML = `<h2>Dağılım tutarlılığı <b>${yuzde}</b></h2><canvas></canvas>${MilenyumArayuzu.hareketHtml()}${k.adet > 1 ? `<p class="ml-kalp">Kalp: <b>${k.durum}</b> · dakikada <b>${k.nabiz}</b> atış</p>` : ''}<p>Grafikteki <b>${k.adet.toLocaleString('tr-TR')}</b> nokta, ${neye} ortalama <b>${fmt(k.sapma, 1)} ${birim}</b> uzakta.</p><p class="small">Işık çekirdektir, her nokta bir elektrondur. Nokta, netinin soru sayısına oranına göre yörüngeye oturur: %100 en içteki, %0 en dıştaki yörüngedir. Başarı arttıkça nokta merkeze yaklaşır.</p><p class="small">Noktalar grafikte ne kadar bir aradaysa kalp o kadar canlı atar; dağıldıkça yavaşlar, zayıflar ve söner. Ortadaki ışık %100'de yeşil, %50'de sarı, %0'da kırmızıdır. %100: bütün noktalar ortalamada. Bir noktaya tıklayınca ayrıntısı aşağıda açılır.</p>`;
    yan.prepend(d); const t = d.querySelector('canvas'), detay = $('#anNoktaDetay'); this.#tutar = new NoronSahne(t, k); if (detay) d.after(detay);   // ayrıntı kutusu kürenin hemen altında
    const yer = e => { const r = t.getBoundingClientRect(); return k.bul(e.clientX - r.left, e.clientY - r.top); };
    t.onpointermove = e => { if (e.pointerType !== 'mouse') return; k.ustunde = true; t.style.cursor = yer(e) >= 0 ? 'pointer' : ''; }; t.onpointerleave = () => { k.ustunde = false; };
    t.onclick = e => {
      const i = yer(e); if (i < 0) return; e.stopPropagation();
      // Grafikteki eşi tıklanmış sayılır: grafikte adı yazar, ayrıntı kutusu açılır
      [...$$('#anAnaGrafik .dg-nokta')].find(n => n.dataset.dg === k.dg[i])?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const kutu = $('#anNoktaDetay'), alt = kutu?.getBoundingClientRect().top - (innerHeight - 260); if (alt > 0) scrollBy({ top: alt, behavior: ML_AZ_HAREKET.matches ? 'auto' : 'smooth' });
    };
  }
  #tutar = null; #yildiz = null; #yildizSahne = null;
  #yildizKur(v) {
    $$('.ml-yildizlar, .ml-yildiz').forEach(x => x.remove()); const svg = $('#anAnaGrafik svg'); if (!svg) return; const y = this.#yildiz = new DegisimYildizlari(v), d = document.createElement('div'); d.className = 'ml-yildiz'; d.innerHTML = y.html(AN.nokta === 'sinif' ? 'o sınıfın' : AN.nokta === 'sinav' ? 'bütün' : 'o öğrencinin'); $('#anLejant').after(d);
    d.onclick = e => { const b = e.target.closest('[data-ml-kim]'); if (b) { e.stopPropagation(); this.#odakla(b.dataset.mlKim); } };
    if (!y.liste.length) return; const t = GrafikEfekti.ortu(svg); t.classList.add('ml-yildizlar'); this.#yildizSahne = new NoronSahne(t, y);
  }
  #odakla(kim) { const y = this.#yildiz; y.odak = y.odak === kim ? '' : kim; $$('[data-ml-kim]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mlKim === y.odak)); if (this.#yildizSahne?.tuval.isConnected) NoronDongu.ekle(this.#yildizSahne); }
  /** Grafikte hareket eden yıldıza tıklandı mı? */
  tikla(e) { const t = this.#yildizSahne?.tuval; if (!t?.isConnected || !e.isTrusted || !e.target.closest?.('#anAnaGrafik')) return; const r = t.getBoundingClientRect(), kim = this.#yildiz.bul(e.clientX - r.left, e.clientY - r.top, r.width); if (kim) this.#odakla(kim); }
  /** Hareketsiz görünümde seçilen nokta değişince küre bir kez daha çizilir. */
  tutarYenile() { if (this.#tutar?.tuval.isConnected) NoronDongu.ekle(this.#tutar); }
  /** Sayfaya yeni eklenen parçalarda efekt yeri var mı? */
  #yeni(n) {
    if (n.tagName === 'CANVAS' || n.closest('.ml-ana, .ml-tutar, .ml-yildiz, .ml-galeri, .rapor, #printArea')) return;
    if (n.id === 'panelStats' || n.parentElement?.id === 'panelStats') this.#anaYenile();
    if (!MilenyumArayuzu.efekt) return;
    const y = n.matches('.yukle-panel') ? n : n.querySelector('.yukle-panel'); if (y && !y.querySelector('.ml-bekle')) this.#beklemeKur(y);
    if (!n.closest('main') && n !== document.body) return;
    n.querySelectorAll('[data-cevap] > p.muted').forEach(p => { if (!p.previousElementSibling) { const c = document.createElement('canvas'); c.className = 'ml-hesap'; p.before(c); new NoronSahne(c, null, {}, { tur: 'noktasal', arg: [500] }); } });
    const g = [...(n.matches('svg, .sis-grafik') ? [n] : []), ...n.querySelectorAll('main svg[viewBox], svg[viewBox], .sis-grafik')];
    g.forEach(x => { const s = x.matches('.sis-grafik') ? x.querySelector('svg') || x : x; if (s.closest('main') && !s.closest('button, summary, nav, .rapor')) this.#kuyruk.add(s); });
    if (this.#kuyruk.size && !this.#raf) this.#raf = requestAnimationFrame(() => { this.#raf = 0; const l = [...this.#kuyruk].filter(s => s.isConnected).slice(0, 14); this.#kuyruk.clear(); l.forEach(s => GrafikEfekti.isle(s)); });
  }
  #saatKur() {
    const e = document.createElement('div'); e.className = 'ml-saat no-print'; $('.ust-cubuk .brand').after(e);
    const yaz = () => { const t = new Date(); e.innerHTML = `<b>${t.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</b><span>${t.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>`; };
    yaz(); this.#saat = setInterval(yaz, 5000);
  }
  #kilitKur() {
    if (!MilenyumArayuzu.efekt) return; const k = $('#kilit'), c = document.createElement('canvas'); c.className = 'ml-ortu ml-kilit'; k.prepend(c); this.#kilit = new NoronSahne(c, null, {}, { tur: 'yapay' });
  }
  #beklemeKur(y) {
    this.#bekleme?.kapat(); const d = document.createElement('div'); d.className = 'ml-bekle'; d.innerHTML = '<canvas></canvas><p aria-hidden="true"><span>Hücresel nöron</span><span>Yapay zekâ nöronu</span><span>Noktasal nöron</span></p>';
    y.querySelector('.yukle-kart').prepend(d); const b = this.#bekleme = new BeklemeSahnesi(d.firstChild), s = y.querySelector('.yk-sayi');
    const oku = () => { const [a, t] = s.textContent.split('/').map(Number); b.oran = t ? a / t : 0; }; oku();
    const g = new MutationObserver(oku); g.observe(s, { childList: true, characterData: true, subtree: true });
    const kapan = new MutationObserver(() => { if (!y.isConnected) { g.disconnect(); kapan.disconnect(); b.kapat(); } }); kapan.observe(document.body, { childList: true });
  }
  // --- Ana sayfa: çekirdek ve göstergeler (bütün sayılar programın gerçek sayılarıdır) ---
  #anaKur() {
    this.#efektSon = MilenyumArayuzu.efekt; const d = this.#ana = document.createElement('section'); d.className = 'ml-ana'; d.setAttribute('aria-label', 'Genel durum');
    d.innerHTML = `<div class="ml-yan"><h2>Kayıtlar</h2><div data-ml="sol"></div></div>
      <div class="ml-orta"><canvas></canvas><p data-ml="yazi"></p>${MilenyumArayuzu.hareketHtml()}</div>
      <div class="ml-yan"><h2>Sonuçlar</h2><div data-ml="sag"></div></div>
      <div class="ml-konus"><h1></h1><button type="button" class="ml-komut"><span aria-hidden="true">›</span> Öğrenci, sınıf, sınav ya da sayfa arayın</button></div>`;
    $('#tab-panel').prepend(d); d.querySelector('.ml-komut').onclick = () => $('#btnAra').click();
    this.#cekirdek = new NoronSahne(d.querySelector('canvas'), null, { hareket: MilenyumArayuzu.hareket }, { tur: 'noktasal' });
    if (veriHazir) this.#anaYenile();
  }
  #anaYenile() {
    const d = this.#ana; if (!d) return;
    const g = (ad, v, git) => `<button type="button" class="ml-gosterge" data-git="${git}"><span>${ad}</span><b>${v}</b></button>`, say = n => n.toLocaleString('tr-TR'), yaz = (k, h) => { d.querySelector(`[data-ml="${k}"]`).innerHTML = h; };
    const son = S.sinavlar.filter(s => Object.keys(S.sonuclar[s.id] || {}).length).sort((a, b) => cmpTr(b.tarih || '', a.tarih || ''))[0], p = son ? S.ogrenciler.map(o => sinavPuan(son, o)).filter(x => x?.n) : [], ort = p.length ? p.reduce((t, x) => t + x.oran, 0) / p.length : null;
    yaz('sol', g('Sınıf', say(S.siniflar.length), 'ogrenci') + g('Öğrenci', say(S.ogrenciler.length), 'ogrenci') + g('Kazanım', say(S.kazanimlar.length), 'kazanim') + g('Sınav', say(S.sinavlar.length), 'sinav'));
    yaz('sag', g('Girilen sonuç', say(Object.values(S.sonuclar).reduce((t, x) => t + Object.keys(x).length, 0)), 'sonuc') + g('Ödev planı', say(S.planlar.length), 'analiz') + g('Son sınava giren', say(p.length), 'sonuc') + g('Son sınav başarısı', ort == null ? '—' : `%${fmt(ort, 0)}`, 'sinifanaliz'));
    yaz('yazi', ort == null ? 'Henüz sınav sonucu yok' : `${esc(son.ad)}: başarı <b>%${fmt(ort, 0)}</b>`);
    this.#cekirdek.durum({ oran: ort == null ? null : ort / 100 });
    const s = new Date().getHours(); d.querySelector('h1').innerHTML = `${s < 5 ? 'İyi geceler' : s < 12 ? 'Günaydın' : s < 18 ? 'İyi günler' : 'İyi akşamlar'}. <span>${esc($('#panelHeroYazi').textContent)}</span>`;
  }
}
{ let z = 0; addEventListener('resize', () => { clearTimeout(z); z = setTimeout(() => GrafikEfekti.yenidenYerlestir(), 250); }); }
{ const m = new MilenyumArayuzu(); document.addEventListener('kt-dagilim', e => m.dagilim(e.detail)); document.addEventListener('click', e => { const h = e.target.closest?.('[data-ml-hareket]'); if (h) m.hareketSec(h.dataset.mlHareket); m.tikla(e); m.tutarYenile(); }); Arayuzler.kaydol(m); }
