/* Kritik Kazanım Takip · Giriş Efekti (Milenyum)
 * Şifre girilince renkli imleçler ekrana gelir ve açılan sayfayı parça parça kurar: çerçeve çizer, yazıları harf harf yazar, sonra çıkar.
 * Sayfanın kendisine dokunulmaz: üstünde koyu bir tuval durur, kurulan parçanın yeri tuvalde açılır.
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

/** Efektin çizimi. Bütün hareket baştan planlanır; her kare yalnız geçen süreden hesaplanır. */
class GirisEfekti {
  static RENK = ['#ff7583', '#4ade80', '#60a5fa', '#ffd24a', '#a78bfa', '#2dd4bf', '#fb923c', '#f472b6'];
  static ZEMIN = '#040b14'; static KART = '#081522'; static MAVI = '#3b82f6'; static KIRMIZI = '#ef4444';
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

  tekKare = true; t = 0; #W; #H; #p; #im; #olcu = []; #son;
  constructor({ W, H, parcalar }) {
    this.#W = W; this.#H = H; const p = this.#p = parcalar, G = GirisEfekti, n = this.adet = Math.max(10, Math.min(19, Math.round(W / 72))), r = Math.random, m = Math.min(1, Math.min(W, H) / 420);
    this.#im = Array.from({ length: n }, (_, i) => ({ renk: G.RENK[i % G.RENK.length], a: (i % 2 ? 0 : Math.PI) + (r() - .5) * 1.7, R: (58 + r() * 46) * m, x0: i % 2 ? W + 30 + r() * 90 : -30 - r() * 90, y0: H * (.2 + r() * .6), bos: 0, is: [], f: r() * 6.3 }));
    // İş sırası: kutular önce, sonra yukarıdan aşağıya (biraz karışık); her işi ilk boşalan imleç alır
    const sira = p.map((q, i) => [q.y + r() * H * .4 - (q.tur === 'kutu' && q.w > W * .2 ? H * .6 : 0), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]), bek = new Set(sira);
    while (bek.size) for (const i of [...bek]) {
      const q = p[i]; if (q.ust >= 0 && bek.has(q.ust)) continue; bek.delete(i);
      const im = this.#im.reduce((a, b) => b.bos < a.bos ? b : a), on = im.is[im.is.length - 1], b = on ? [p[on.i].x + p[on.i].w, p[on.i].y + p[on.i].h] : [W / 2, H / 2], t0 = Math.max(im.bos, q.ust >= 0 ? p[q.ust].bit - .25 : 0), t1 = t0 + .22 + Math.hypot(q.x - b[0], q.y - b[1]) / 3200, t2 = t1 + (q.tur === 'yazi' ? .16 : .26), t3 = t2 + (q.tur === 'yazi' ? .16 + Math.min(.7, q.harf * .011) : .34);
      im.is.push({ i, t0, t1, t2, t3, e: (r() - .5) * .5 }); im.bos = t3 + .05; q.bit = t3;
    }
    const top = Math.max(.01, ...p.map(q => q.bit)), k = Math.min(1, G.KUR / top); for (const im of this.#im) for (const s of im.is) { for (const z of ['t0', 't1', 't2', 't3']) s[z] = G.TOPLAN + s[z] * k; Object.assign(p[s.i], { ciz: s.t1, dol: s.t2, bit: s.t3 }); }
    this.#son = G.TOPLAN + top * k; this.sure = this.#son + G.CIKIS;
    // Kırmızı hizalama ölçüsü: aynı hizada yan yana duran birkaç parça
    for (let i = 0; i < p.length && this.#olcu.length < 7; i++) { const j = p.findIndex((q, z) => z !== i && q.ust === p[i].ust && q.tur === p[i].tur && Math.abs(q.y - p[i].y) < 3 && q.x > p[i].x + p[i].w && q.x - p[i].x - p[i].w < W * .3); if (j >= 0 && r() < .6) this.#olcu.push({ a: p[i], b: p[j], t: Math.max(p[i].bit, p[j].bit) }); }
  }
  get bitti() { return this.t >= this.sure; }
  get durum() { return { asama: this.t < GirisEfekti.TOPLAN ? 0 : this.t < this.#son ? 1 : 2, biten: this.#p.filter(q => q.bit <= this.t).length, toplam: this.#p.length, sure: this.#son }; }

  #yumusak(u) { u = Math.max(0, Math.min(1, u)); return u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2; }
  #halka(im, t) { const a = im.a + t * 3.1, e = this.#yumusak(t / .6), x = this.#W / 2 + Math.cos(a) * im.R * 1.25, y = this.#H / 2 + Math.sin(a) * im.R; return [im.x0 + (x - im.x0) * e, im.y0 + (y - im.y0) * e]; }
  /** İmlecin t anındaki yeri ve biçimi: ok, artı (çizerken), yazı imleci (yazarken) */
  #yer(im, t) {
    const G = GirisEfekti; if (t < G.TOPLAN) return [...this.#halka(im, t), 'ok', 1];
    if (t > this.#son) { const u = (t - this.#son) / G.CIKIS, [x, y] = this.#yer(im, this.#son), a = im.a + u * 7, R = Math.min(this.#W, this.#H) * .07, hx = this.#W * .9 + Math.cos(a) * R + Math.max(0, u - .55) * this.#W * .9, hy = this.#H * .3 + Math.sin(a) * R, e = this.#yumusak(u / .6); return [x + (hx - x) * e, y + (hy - y) * e, 'ok', 1]; }
    let k = -1; while (k + 1 < im.is.length && im.is[k + 1].t0 <= t) k++; const p = this.#p, once = k > 0 ? p[im.is[k - 1].i] : null, b = once ? [once.x + once.w, once.y + once.h] : this.#halka(im, G.TOPLAN); if (k < 0) return [...b, 'ok', 0];
    const s = im.is[k], q = p[s.i];
    if (t < s.t1) { const u = (t - s.t0) / (s.t1 - s.t0), e = this.#yumusak(u), y = Math.sin(Math.PI * e) * s.e; return [b[0] + (q.x - b[0]) * e - (q.y - b[1]) * y, b[1] + (q.y - b[1]) * e + (q.x - b[0]) * y, u > .6 ? 'arti' : 'ok', 0]; }
    if (t < s.t2) { const e = this.#yumusak((t - s.t1) / (s.t2 - s.t1)); return [q.x + q.w * e, q.y + q.h * e, 'arti', 0]; }
    const z = Math.min(1, Math.max(0, t - s.t3) * 1.5); return [q.x + q.w + Math.sin(t * 2 + im.f) * 9 * z, q.y + q.h + Math.cos(t * 1.7 + im.f) * 9 * z, t < s.t3 && q.tur === 'yazi' ? 'yazi' : 'ok', 0];
  }
  #imlec(c, x, y, bicim, aci, renk, dolu, a) {
    c.save(); c.translate(x, y); c.globalAlpha = a; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = renk; c.fillStyle = renk; c.lineWidth = 1.5;
    if (bicim === 'arti') { c.lineWidth = 1.8; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.moveTo(0, -6); c.lineTo(0, 6); c.stroke(); }
    else if (bicim === 'yazi') { c.lineWidth = 1.8; c.beginPath(); c.moveTo(-3, -7); c.lineTo(3, -7); c.moveTo(0, -7); c.lineTo(0, 7); c.moveTo(-3, 7); c.lineTo(3, 7); c.stroke(); }
    else { c.rotate(aci); c.beginPath(); c.moveTo(0, 0); c.lineTo(4.6, 14.5); c.lineTo(7.4, 8.4); c.lineTo(13.6, 6); c.closePath(); if (dolu) { c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.2; } c.stroke(); }
    c.restore();
  }
  #cerceve(c, x, y, w, h, renk, etiket) {
    c.strokeStyle = renk; c.lineWidth = 1.4; c.strokeRect(x, y, w, h); c.fillStyle = '#fff'; for (const [a, b] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { c.fillRect(a - 2.5, b - 2.5, 5, 5); c.strokeRect(a - 2.5, b - 2.5, 5, 5); }
    if (etiket) this.#etiket(c, x + w / 2, Math.min(this.#H - 10, y + h + 12), etiket, renk);
  }
  #etiket(c, x, y, yazi, renk) { c.font = '600 10.5px Nunito, sans-serif'; const g = c.measureText(yazi).width + 10; c.fillStyle = renk; c.fillRect(x - g / 2, y - 8, g, 16); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(yazi, x, y + .5); }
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
      if (q.tur !== 'yazi' || u === 1) { c.clearRect(q.x - 1, q.y - 1, q.w + 2, q.h + 2); if (u < 1) { c.globalAlpha = kap * (1 - u); c.fillStyle = '#64748b'; c.fillRect(q.x, q.y, q.w, q.h); } }
      else { const s = u * q.satir, tam = Math.floor(s), b = q.h / q.satir; if (tam) c.clearRect(q.x, q.y, q.w, tam * b); c.clearRect(q.x, q.y + tam * b, q.w * (s - tam), b); c.globalAlpha = kap; c.fillStyle = '#fff'; c.fillRect(q.x + q.w * (s - tam), q.y + tam * b + b * .15, 1.6, b * .7); }
    }
    c.globalAlpha = 1;
    for (const im of this.#im) for (const s of im.is) {
      if (t < s.t1 || t > s.t3 + .12) continue; const q = this.#p[s.i], e = t < s.t2 ? this.#yumusak((t - s.t1) / (s.t2 - s.t1)) : 1, w = q.w * e, h = q.h * e; c.globalAlpha = t > s.t3 ? 1 - (t - s.t3) / .12 : 1;
      if (t < s.t2 && q.tur !== 'yazi') { c.fillStyle = 'rgba(100,116,139,.55)'; c.fillRect(q.x, q.y, w, h); if (q.w > W * .15) { c.strokeStyle = 'rgba(59,130,246,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, q.y + h); c.lineTo(W, q.y + h); c.moveTo(q.x + w, 0); c.lineTo(q.x + w, H); c.stroke(); } }
      this.#cerceve(c, q.x, q.y, w, h, G.MAVI, q.w > 60 ? `${Math.round(w)} × ${Math.round(h)}` : '');
    }
    for (const { a, b, t: z } of this.#olcu) { const u = (t - z) / .5; if (u < 0 || u > 1) continue; c.globalAlpha = Math.min(1, (1 - u) * 2.5); c.strokeStyle = G.KIRMIZI; c.lineWidth = 1.4; c.strokeRect(a.x, a.y, a.w, a.h); c.strokeRect(b.x, b.y, b.w, b.h); const y = a.y + Math.min(a.h, b.h) / 2, x = a.x + a.w; c.beginPath(); c.moveTo(x, y); c.lineTo(b.x, y); c.stroke(); this.#etiket(c, (x + b.x) / 2, y, Math.round(b.x - x) + '', G.KIRMIZI); }
    if (t < G.TOPLAN + .3) this.#logo(c, Math.min(1, t / .2) * Math.min(1, (G.TOPLAN + .3 - t) / .3));
    for (const im of this.#im) {
      const [x, y, bicim, don] = this.#yer(im, t), [a, b] = this.#yer(im, Math.max(0, t - .02)), hiz = Math.hypot(x - a, y - b), aci = don && hiz > .4 ? Math.atan2(y - b, x - a) + Math.PI * .75 : 0;
      if (hiz > 3) for (let i = 6; i > 0; i--) { const [m, n, k] = this.#yer(im, Math.max(0, t - i * .02)); this.#imlec(c, m, n, k, aci, im.renk, false, .75 - i * .1); }
      this.#imlec(c, x, y, bicim, aci, im.renk, true, 1);
    }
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
    const { asama, biten, toplam, sure } = this.#efekt.durum, y = asama === 0 ? 'Sayfa hazırlanıyor…' : asama === 1 ? `${this.#efekt.adet} imleç · ${biten} / ${toplam} parça` : `${this.#efekt.adet} imleç sayfayı ${fmt(sure, 1)} saniyede kurdu`;
    if (y !== this.#yazi) { this.#yazi = y; this.#el.querySelector('.ge-yazi').textContent = y; this.#el.querySelector('.ge-ilerle i').style.transform = `scaleX(${toplam ? biten / toplam : 1})`; }
  }
  bitir(hemen) {
    if (this.#bitti && !hemen) return; this.#bitti = true; clearTimeout(this.#zaman); cancelAnimationFrame(this.#raf); this.#kes.abort(); GirisSahnesi.#acik = null;
    if (hemen) return this.#el.remove(); this.#el.classList.add('ge-son'); setTimeout(() => this.#el.remove(), 260);
  }
}
