/* Kritik Kazanım Takip · Giriş Efekti (Milenyum)
 * Şifre girilince renkli ışıklar ekrana gelir ve açılan sayfayı parça parça kurar: kutunun çerçevesini dolaşarak çizer, çerçeve
 * kapanınca kutu ortaya çıkar; yazıları kalem gibi yazar, sonra ekrandan ayrılır.
 * Sayfanın kendisine dokunulmaz: üstünde koyu bir tuval durur, kurulan parçanın yeri tuvalde açılır.
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

/** Efektin çizimi. Bütün hareket baştan planlanır; her kare yalnız geçen süreden hesaplanır. */
class GirisEfekti {
  static RENK = ['#ff7583', '#4ade80', '#60a5fa', '#ffd24a', '#a78bfa', '#2dd4bf', '#fb923c', '#f472b6'];
  static ZEMIN = '#040b14'; static KART = '#081522';
  static TOPLAN = 1.25; static KUR = 3.4; static CIKIS = 1.1;   // sn: logo çevresinde dönüş · kuruluşun en uzun süresi · çıkış
  static #KUTU = '.card, .ml-yan, .topbar, .moduller, .ml-tutar, .adim, .ml-kart'; static #YAPRAK = 'button, a, input, select, textarea, canvas, svg, img, h1, h2, h3, h4, h5, h6, p, summary, label, table, .brand';

  /** Görünen parçalar: önce kutular, sonra içlerindekiler. alan: ekran dikdörtgeni; konumlar onun sol üstüne göredir. */
  static topla(kok, alan, enCok) {
    const l = [];
    const gez = (el, ust) => {
      if (el.matches('.ml-ortu, .giris-efekti, script, style, dialog, .kilit') || !el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) return;
      const r = el.getBoundingClientRect(), x = Math.max(r.left, alan.left), y = Math.max(r.top, alan.top), w = Math.min(r.right, alan.right) - x, h = Math.min(r.bottom, alan.bottom) - y; if (r.width && r.height && (w < 6 || h < 6)) return;
      const kutu = el.matches(this.#KUTU), yazi = [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim()), yaprak = !kutu && (yazi || !el.childElementCount || el.matches(this.#YAPRAK));
      if (kutu || yaprak) { if (w < 6 || h < 6) return; const s = parseFloat(getComputedStyle(el).lineHeight) || 20, tur = kutu || el.matches('button, input, select, textarea, table') ? 'kutu' : el.matches('canvas, svg, img') ? 'resim' : 'yazi'; l.push({ x: x - alan.left, y: y - alan.top, w, h, tur, ust, satir: Math.max(1, Math.round(h / s)), harf: tur === 'yazi' ? el.textContent.trim().length : 0 }); }
      if (!yaprak) { const i = kutu ? l.length - 1 : ust; for (const c of el.children) gez(c, i); }
    };
    gez(kok, -1); if (l.length <= enCok) return l;
    // Çok kalabalık sayfada en küçük parçalar ayrıca kurulmaz, kutusuyla birlikte görünür
    const icli = new Set(l.map(p => p.ust)), kal = new Set(l.map((p, i) => [icli.has(i) ? Infinity : p.w * p.h, i]).sort((a, b) => b[0] - a[0]).slice(0, enCok).map(q => q[1])), yeni = new Map(); let z = 0; l.forEach((p, i) => { if (kal.has(i)) yeni.set(i, z++); });
    return l.filter((p, i) => kal.has(i)).map(p => ({ ...p, ust: p.ust < 0 ? -1 : yeni.get(p.ust) ?? -1 }));
  }

  tekKare = true; t = 0; #W; #H; #p; #im; #son;
  constructor({ W, H, parcalar }) {
    this.#W = W; this.#H = H; const p = this.#p = parcalar, G = GirisEfekti, n = this.adet = Math.max(10, Math.min(19, Math.round(W / 72))), r = Math.random, m = Math.min(1, Math.min(W, H) / 420);
    this.#im = Array.from({ length: n }, (_, i) => ({ renk: G.RENK[i % G.RENK.length], a: (i % 2 ? 0 : Math.PI) + (r() - .5) * 1.7, R: (58 + r() * 46) * m, x0: i % 2 ? W + 30 + r() * 90 : -30 - r() * 90, y0: H * (.2 + r() * .6), bos: 0, is: [], f: r() * 6.3 }));
    // İş sırası: kutular önce, sonra yukarıdan aşağıya (biraz karışık); her işi ilk boşalan ışık alır
    const sira = p.map((q, i) => [q.y + r() * H * .4 - (q.tur === 'kutu' && q.w > W * .2 ? H * .6 : 0), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]), bek = new Set(sira);
    while (bek.size) for (const i of [...bek]) {
      const q = p[i]; if (q.ust >= 0 && bek.has(q.ust)) continue; bek.delete(i);
      const im = this.#im.reduce((a, b) => b.bos < a.bos ? b : a), on = im.is[im.is.length - 1], b = on ? this.#uc(p[on.i]) : [W / 2, H / 2], t0 = Math.max(im.bos, q.ust >= 0 ? p[q.ust].bit - .25 : 0), t1 = t0 + .22 + Math.hypot(q.x - b[0], q.y - b[1]) / 3200, t2 = t1 + (q.tur === 'yazi' ? 0 : .3 + (q.w + q.h) / 2600), t3 = t2 + (q.tur === 'yazi' ? .3 + Math.min(.8, q.harf * .012) : .3);
      im.is.push({ i, t0, t1, t2, t3, e: (r() - .5) * .5 }); im.bos = t3 + .05; q.bit = t3;
    }
    const top = Math.max(.01, ...p.map(q => q.bit)), k = Math.min(1, G.KUR / top); for (const im of this.#im) for (const s of im.is) { for (const z of ['t0', 't1', 't2', 't3']) s[z] = G.TOPLAN + s[z] * k; Object.assign(p[s.i], { dol: s.t2, bit: s.t3, renk: im.renk }); }
    this.#son = G.TOPLAN + top * k; this.sure = this.#son + G.CIKIS;
  }
  get bitti() { return this.t >= this.sure; }
  get durum() { return { asama: this.t < GirisEfekti.TOPLAN ? 0 : this.t < this.#son ? 1 : 2, biten: this.#p.filter(q => q.bit <= this.t).length, toplam: this.#p.length, sure: this.#son }; }

  #yumusak(u) { u = Math.max(0, Math.min(1, u)); return u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2; }
  #halka(im, t) { const a = im.a + t * 3.1, e = this.#yumusak(t / .6), x = this.#W / 2 + Math.cos(a) * im.R * 1.25, y = this.#H / 2 + Math.sin(a) * im.R; return [im.x0 + (x - im.x0) * e, im.y0 + (y - im.y0) * e]; }
  /** Işığın işini bitirdiği nokta: kutuda başladığı köşe, yazıda son satırın sonu */
  #uc(q) { return q.tur === 'yazi' ? [q.x + q.w, q.y + q.h * (1 - .5 / q.satir)] : [q.x, q.y]; }
  /** Kutunun çevresinde, sol üst köşeden saat yönünde o kadar (0–1) ilerleyen nokta */
  #cevre(q, o) { let u = o * 2 * (q.w + q.h); if (u <= q.w) return [q.x + u, q.y]; u -= q.w; if (u <= q.h) return [q.x + q.w, q.y + u]; u -= q.h; if (u <= q.w) return [q.x + q.w - u, q.y + q.h]; return [q.x, q.y + q.h - Math.min(q.h, u - q.w)]; }
  #kalem(q, u) { const z = Math.min(.9999, u) * q.satir, k = Math.floor(z), b = q.h / q.satir; return [q.x + q.w * (z - k), q.y + (k + .5) * b]; }
  /** Işığın t anındaki yeri */
  #yer(im, t) {
    const G = GirisEfekti; if (t < G.TOPLAN) return this.#halka(im, t);
    if (t > this.#son) { const u = (t - this.#son) / G.CIKIS, [x, y] = this.#yer(im, this.#son), a = im.a + u * 7, R = Math.min(this.#W, this.#H) * .07, hx = this.#W * .9 + Math.cos(a) * R + Math.max(0, u - .55) * this.#W * .9, hy = this.#H * .3 + Math.sin(a) * R, e = this.#yumusak(u / .6); return [x + (hx - x) * e, y + (hy - y) * e]; }
    let k = -1; while (k + 1 < im.is.length && im.is[k + 1].t0 <= t) k++; const p = this.#p, b = k > 0 ? this.#uc(p[im.is[k - 1].i]) : this.#halka(im, G.TOPLAN); if (k < 0) return b;
    const s = im.is[k], q = p[s.i], bas = q.tur === 'yazi' ? this.#kalem(q, 0) : [q.x, q.y];
    if (t < s.t1) { const e = this.#yumusak((t - s.t0) / (s.t1 - s.t0)), y = Math.sin(Math.PI * e) * s.e, m = bas[0] - b[0], n = bas[1] - b[1]; return [b[0] + m * e - n * y, b[1] + n * e + m * y]; }
    if (q.tur === 'yazi') { if (t < s.t3) return this.#kalem(q, (t - s.t2) / (s.t3 - s.t2)); }
    else if (t < s.t2) return [...this.#cevre(q, this.#yumusak((t - s.t1) / (s.t2 - s.t1))), true];   // true: çerçeve üstünde
    const [x, y] = this.#uc(q), z = Math.min(1, Math.max(0, t - s.t3) * 1.5); return [x + Math.sin(t * 2 + im.f) * 9 * z, y + (Math.cos(t * 1.7 + im.f) - 1) * 9 * z];
  }
  /** Grafikteki ışığın biçimi: beyaz çekirdek, renkli parlama. Her renk bir kez çizilir, sonra kopyalanır. */
  static #resim = new Map();
  static #parla(renk) {
    let t = this.#resim.get(renk); if (t) return t; t = document.createElement('canvas'); t.width = t.height = 96; const c = t.getContext('2d'), g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (const [k, r] of [[0, '#fff'], [.1, '#fff'], [.2, renk], [.34, renk + '8c'], [.6, renk + '2e'], [1, renk + '00']]) g.addColorStop(k, r); c.fillStyle = g; c.fillRect(0, 0, 96, 96); this.#resim.set(renk, t); return t;
  }
  #isik(c, im, t) {
    const n = 14, iz = Array.from({ length: n }, (_, i) => this.#yer(im, Math.max(0, t - i * .013))), [x, y] = iz[0], b = Math.min(34, 24 + Math.min(this.#W, this.#H) * .012) * (1 + .1 * Math.sin(t * 11 + im.f)), r = GirisEfekti.#parla(im.renk);
    c.lineCap = 'round'; c.strokeStyle = im.renk; for (let i = n - 1; i > 0; i--) { const [p, q, m] = iz[i], [k, l, o] = iz[i - 1], u = 1 - i / n; if (m || o || Math.hypot(k - p, l - q) < .4) continue;   // çerçevede kuyruk yerine çizilen çizgi görünür (köşeyi kesmesin)
      c.globalAlpha = .22 * u; c.lineWidth = 9 * u; c.beginPath(); c.moveTo(p, q); c.lineTo(k, l); c.stroke(); c.globalAlpha = .85 * u; c.lineWidth = 2.6 * u; c.stroke(); }
    c.globalAlpha = 1; c.drawImage(r, x - b, y - b, b * 2, b * 2);
    c.strokeStyle = '#fff'; c.lineWidth = 1; c.globalAlpha = .7; const k = b * .55; c.beginPath(); c.moveTo(x - k, y); c.lineTo(x + k, y); c.moveTo(x, y - k); c.lineTo(x, y + k); c.stroke(); c.globalAlpha = 1;   // ince ışınlar
  }
  /** Işığın geçtiği yerde kalan parlak çerçeve; kapanınca dışa doğru bir kez genişleyip söner. */
  #cerceve(c, q, o, renk, son) {
    c.strokeStyle = renk; c.lineJoin = c.lineCap = 'round'; const g = 9 * son, a = 1 - son; c.beginPath();
    if (o >= 1) c.rect(q.x - g, q.y - g, q.w + 2 * g, q.h + 2 * g); else { c.moveTo(q.x, q.y); const T = 2 * (q.w + q.h); for (const k of [q.w / T, (q.w + q.h) / T, (2 * q.w + q.h) / T]) if (k < o) c.lineTo(...this.#cevre(q, k)); c.lineTo(...this.#cevre(q, o)); }
    c.globalAlpha = .25 * a; c.lineWidth = 7; c.stroke(); c.globalAlpha = a; c.lineWidth = 1.8; c.stroke(); c.globalAlpha = 1;
  }
  #logo(c, a) {
    const b = 56; c.save(); c.globalAlpha = a; c.translate(this.#W / 2 - b / 2, this.#H / 2 - b / 2); c.scale(b / 64, b / 64); c.shadowColor = '#22d3ee'; c.shadowBlur = 26; c.fillStyle = '#2fd3f7'; c.beginPath(); c.roundRect(0, 0, 64, 64, 14); c.fill(); c.shadowBlur = 0;
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D('M21 15 V49 M21 34 L41 15 M28 28 L43 49')); c.restore();
  }
  ciz(c, W, H, dt) {
    const G = GirisEfekti, t = this.t = dt ? this.t + dt : this.t || G.TOPLAN + (this.#son - G.TOPLAN) * .5, kap = 1 - Math.max(0, Math.min(1, (t - this.#son) / .5)); c.save(); c.globalAlpha = kap; c.fillStyle = G.ZEMIN; c.fillRect(0, 0, W, H);
    // Kurulan parçanın yeri açılır; kutusu açılmış ama sırası gelmemiş parça örtülü kalır
    for (const q of this.#p) {
      const u = Math.max(0, Math.min(1, (t - q.dol) / (q.bit - q.dol)));
      if (u < 1 && q.ust >= 0 && t >= this.#p[q.ust].dol) { c.globalAlpha = kap; c.fillStyle = G.KART; c.fillRect(q.x - 1, q.y - 1, q.w + 2, q.h + 2); }
      if (t < q.dol) continue;
      if (q.tur !== 'yazi' || u === 1) { c.clearRect(q.x - 1, q.y - 1, q.w + 2, q.h + 2); if (u < 1) { c.globalAlpha = kap * (q.w * q.h > W * H * .05 ? .16 : .5) * (1 - u); c.fillStyle = q.renk; c.fillRect(q.x, q.y, q.w, q.h); } }
      else { const s = u * q.satir, tam = Math.floor(s), b = q.h / q.satir; if (tam) c.clearRect(q.x, q.y, q.w, tam * b); c.clearRect(q.x, q.y + tam * b, q.w * (s - tam), b); }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
    for (const im of this.#im) for (const s of im.is) { const q = this.#p[s.i]; if (q.tur !== 'yazi' && t >= s.t1 && t < s.t3) this.#cerceve(c, q, t < s.t2 ? this.#yumusak((t - s.t1) / (s.t2 - s.t1)) : 1, im.renk, t < s.t2 ? 0 : (t - s.t2) / (s.t3 - s.t2)); }
    if (t < G.TOPLAN + .3) this.#logo(c, Math.min(1, t / .2) * Math.min(1, (G.TOPLAN + .3 - t) / .3));
    for (const im of this.#im) this.#isik(c, im, t);
    c.restore();
  }
}

/** Şifreden sonra bütün ekranda bir kez oynar. Tıklayınca, tuşa basınca ya da "Geç" deyince hemen biter. */
class GirisSahnesi {
  static #acik = null;
  static oynat() {
    if (document.hidden || document.querySelector('dialog[open]')) return false;
    this.#acik?.bitir(true); this.#acik = new GirisSahnesi(); return true;
  }
  #el; #efekt = null; #raf = 0; #once = 0; #bitti = false; #yazi = ''; #zaman; #kes = new AbortController();
  constructor() {
    const d = this.#el = document.createElement('div'); d.className = 'giris-efekti no-print';
    d.innerHTML = '<canvas aria-hidden="true"></canvas><div class="ge-cubuk"><span class="ge-renk" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="ge-yazi">Sayfa hazırlanıyor…</span><span class="ge-ilerle" aria-hidden="true"><i></i></span><button type="button">Geç</button></div>';
    document.body.append(d); const b = () => this.bitir(), o = { signal: this.#kes.signal };
    d.addEventListener('click', b, o); for (const e of ['keydown', 'wheel', 'resize']) addEventListener(e, b, { ...o, passive: true }); d.addEventListener('touchmove', b, { ...o, passive: true });
    this.#zaman = setTimeout(() => this.bitir(true), 12000);   // ne olursa olsun sayfa açılır
    this.#raf = requestAnimationFrame(this.#kare);
  }
  #kare = z => {
    if (this.#bitti) return;
    try {
      if (document.querySelector('dialog[open]') || !document.querySelector('#kilit')?.hidden) return this.bitir(true);
      const t = this.#el.firstChild, W = innerWidth, H = innerHeight, d = Math.min(1.5, devicePixelRatio || 1), c = t.getContext('2d'), dt = this.#once ? Math.min(.05, (z - this.#once) / 1000) : .001; this.#once = z;
      if (!this.#efekt) { t.width = Math.round(W * d); t.height = Math.round(H * d); this.#efekt = new GirisEfekti({ W, H, parcalar: GirisEfekti.topla(document.body, { left: 0, top: 0, right: W, bottom: H }, W < 700 ? 60 : 120) }); }
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); this.#efekt.ciz(c, W, H, dt); this.#cubuk();
      if (this.#efekt.bitti) this.bitir(); else this.#raf = requestAnimationFrame(this.#kare);
    } catch (e) { this.bitir(true); }
  };
  #cubuk() {
    const { asama, biten, toplam, sure } = this.#efekt.durum, y = asama === 0 ? 'Sayfa hazırlanıyor…' : asama === 1 ? `${this.#efekt.adet} ışık · ${biten} / ${toplam} parça` : `${this.#efekt.adet} ışık sayfayı ${fmt(sure, 1)} saniyede kurdu`;
    if (y !== this.#yazi) { this.#yazi = y; this.#el.querySelector('.ge-yazi').textContent = y; this.#el.querySelector('.ge-ilerle i').style.transform = `scaleX(${toplam ? biten / toplam : 1})`; }
  }
  bitir(hemen) {
    if (this.#bitti && !hemen) return; this.#bitti = true; clearTimeout(this.#zaman); cancelAnimationFrame(this.#raf); this.#kes.abort(); GirisSahnesi.#acik = null;
    if (hemen) return this.#el.remove(); this.#el.classList.add('ge-son'); setTimeout(() => this.#el.remove(), 260);
  }
}
