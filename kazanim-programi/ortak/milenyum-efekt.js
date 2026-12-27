/* Milenyum açılış ve sayfa geçişi efekti: tek dosya, başka kitaplık istemez.
 * BU DOSYA ÜRETİLİR (python3 ortak/uret.py); kaynağı moduller/giris-efekti.js. Kullanım: ortak/OKU.md
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
const MilenyumEfekt = (() => {
'use strict';
const AYAR = { kok: () => document.body, kilitli: () => false, dugmeler: '.me-sayfa', acik: () => true };
/* Kritik Kazanım Takip · Giriş Efekti (Milenyum)
 * Şifre girilince ve bölümler arasında geçilince oynar. Uzay boşluğunda noktalı bir küre ve ortasında beyaz bir ışık durur.
 * Program ilk açıldığında yıldıza dokunulana (ya da noktalar parmakla yıldıza götürülene) kadar böyle bekler. Sonra noktalar ışığın içine girer,
 * (bölüm geçişinde noktalar yoktur, yalnız yıldız belirir) oradan renkli ışıklar olarak dağılır ve sayfayı parça parça kurar: kutunun çerçevesini dolaşarak çizer, çerçeve kapanınca kutu
 * ortaya çıkar; yazıları kalem gibi yazar. İşi biten ışık söner; ortadaki beyaz ışık sayfa bitene kadar yanar, sonra o da söner.
 * Sayfanın kendisine dokunulmaz: üstünde koyu bir tuval durur, kurulan parçanın yeri tuvalde açılır.
 * Çizim arka çekirdektedir (GirisCizici); cihaz yetişemezse çözünürlük ve nokta sayısı kendiliğinden azalır.
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */

/** Efektin çizimi. Bütün hareket baştan planlanır; her kare yalnız geçen süreden hesaplanır. */
class GirisEfekti {
  static RENK = ['#ff7583', '#4ade80', '#60a5fa', '#ffd24a', '#a78bfa', '#2dd4bf', '#fb923c', '#f472b6'];
  static ZEMIN = '#040b14'; static KART = '#081522';
  static TOPLAN = 2.35; static KUR = 3.4; static CIKIS = .55; static GECIS = 1.68; static HIZ = 2.7;   // sn: noktaların beyaz ışığa girmesi · kuruluşun en uzun süresi · sönme · sayfalar arası geçişin süresi (gerçek sn; açılması ve son sönmesiyle toplam 2 sn eder) ve hızı
  static #KUTU = '.me-kutu'; static #YAPRAK = 'button, a, input, select, textarea, canvas, svg, img, h1, h2, h3, h4, h5, h6, p, summary, label, table, .brand';

  /** Görünen parçalar: önce kutular, sonra içlerindekiler. alan: ekran dikdörtgeni; konumlar onun sol üstüne göredir. */
  static topla(kok, alan, enCok) {
    // Sayfanın kendi belirme animasyonları bitirilir: yarı saydam ya da kaymış kutu yanlış ölçülür, ışık ona gitmezdi
    for (const a of document.getAnimations?.() || []) { const h = a.effect?.target; if (h && kok.contains(h) && !h.closest('.giris-efekti') && Number.isFinite(a.effect.getComputedTiming().endTime)) try { a.finish(); } catch (_) { /* bitirilemeyen animasyon olduğu gibi kalır */ } }
    const l = [], buyuk = (alan.right - alan.left) * (alan.bottom - alan.top) * .85, dolu = r => r && r !== 'transparent' && !/,\s*0\)$/.test(r);
    // Çerçevesi ya da zemini olan her kap kutudur (adı ne olursa olsun); bütün ekranı kaplayan kap sayılmaz
    const kapMi = (el, w, h) => { if (!el.childElementCount || w < 24 || h < 20 || w * h > buyuk) return false; const s = getComputedStyle(el); return dolu(s.backgroundColor) || s.backgroundImage !== 'none' || parseFloat(s.borderTopWidth) > 0 && dolu(s.borderTopColor) && s.borderTopStyle !== 'none'; };
    const gez = (el, ust) => {
      if (el.matches('.ml-ortu, .giris-efekti, script, style, .me-atla') || !el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) return;
      const r = el.getBoundingClientRect(), x = Math.max(r.left, alan.left), y = Math.max(r.top, alan.top), w = Math.min(r.right, alan.right) - x, h = Math.min(r.bottom, alan.bottom) - y; if (r.width && r.height && (w < 6 || h < 6)) return;
      const kutu = el !== kok && (el.matches(this.#KUTU) || !el.matches(this.#YAPRAK) && kapMi(el, w, h)), yazi = [...el.childNodes].some(n => n.nodeType === 3 && n.data.trim()), yaprak = !kutu && (yazi || !el.childElementCount || el.matches(this.#YAPRAK));
      if (kutu || yaprak) { if (w < 6 || h < 6 || w * h > buyuk) return; const s = (parseFloat(getComputedStyle(el).lineHeight) || 20) * (el.offsetWidth ? r.width / el.offsetWidth : 1), tur = kutu || el.matches('button, input, select, textarea, table') ? 'kutu' : el.matches('canvas, svg, img') ? 'resim' : 'yazi'; l.push({ x: x - alan.left, y: y - alan.top, w, h, tur, ust, satir: Math.max(1, Math.round(h / s)), harf: tur === 'yazi' ? el.textContent.trim().length : 0 }); }
      if (!yaprak) { const i = kutu ? l.length - 1 : ust; for (const c of el.children) gez(c, i); }
    };
    gez(kok, -1); if (l.length <= enCok) return l;
    // Çok kalabalık sayfada en küçük parçalar ayrıca kurulmaz, kutusuyla birlikte görünür
    const icli = new Set(l.map(p => p.ust)), kal = new Set(l.map((p, i) => [icli.has(i) ? Infinity : p.w * p.h, i]).sort((a, b) => b[0] - a[0]).slice(0, enCok).map(q => q[1])), yeni = new Map(); let z = 0; l.forEach((p, i) => { if (kal.has(i)) yeni.set(i, z++); });
    return l.filter((p, i) => kal.has(i)).map(p => ({ ...p, ust: p.ust < 0 ? -1 : yeni.get(p.ust) ?? -1 }));
  }

  /** Boş tuval: arka çekirdekte sayfa (document) yoktur. */
  static #tuval(w, h) { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const t = document.createElement('canvas'); t.width = w; t.height = h; return t; }
  tekKare = true; t = 0; #sade = 0; #W; #H; #p = []; #im; #son = Infinity; #al; #nk; #uzay; #yildiz; #sabit = 0; sure = Infinity;   // #sabit: geçişte kuruluş, kutu sayısı ne olursa olsun bu kadar sürer
  parmak = []; #dt = 0;   // parmak: ekrana değen parmaklar [no, x, y]; yakınındaki noktaları tutar
  /** Yıldızın dokunma alanı: parmak buraya gelince program açılır. */
  static yildizAlani(W, H) { return Math.max(48, Math.min(190, Math.min(W, H) * .27) * .4); }
  bekle = false; #m = 0; #x; #y; zemin = false;   // bekle: küre döner, noktalar ışığa girmez · #m: dönüşün kendi saati · zemin: arka tuval bu karede değişti
  constructor({ W, H, parcalar }) {
    this.#W = W; this.#H = H; this.#x = W / 2; this.#y = H / 2; this.#al = parcalar; const G = GirisEfekti, n = this.adet = Math.max(10, Math.min(19, Math.round(W / 72))), r = Math.random, m = Math.min(1, Math.min(W, H) / 420);
    this.#im = Array.from({ length: n }, (_, i) => ({ renk: G.RENK[i % G.RENK.length], a: i / n * 6.283 + (r() - .5) * .3, R: (100 + r() * 90) * m, bos: 0, is: [], f: r() * 6.3 }));
    // Küre: gelişim grafiğinin yanındaki küre gibi eşit dağılmış, renkli noktalar; g: noktanın ışığa girmeye başladığı an
    const k = Math.round(this.#yaricap * 13); this.#nk = Array.from({ length: k }, (_, i) => { const y = 1 - 2 * (i + .5) / k, q = Math.sqrt(1 - y * y), f = i * 2.39996323; return { x: Math.cos(f) * q, y, z: Math.sin(f) * q, u: .72 + .28 * r(), g: .9 + r() * .75, renk: G.RENK[i * 5 % G.RENK.length] }; }).sort((a, b) => a.renk < b.renk ? -1 : a.renk > b.renk ? 1 : 0);
  }
  /** 0: tam · 1 ve 2: yavaş cihaz için daha az nokta, sade çizgi */
  set sade(s) { while (this.#sade < s) { const k = 4 - this.#sade++; this.#nk = this.#nk.filter((_, i) => i % k); } }
  /** Sayfalar arası geçiş: noktalar yoktur; yıldız belirir, ışıklar doğrudan onun içinden çıkar. */
  noktasiz() { this.#nk = []; this.t = GirisEfekti.TOPLAN - .5; this.#sabit = GirisEfekti.GECIS * GirisEfekti.HIZ - .5 - GirisEfekti.CIKIS; }
  /** Beklerken ekran boyu değişti: küre baştan belirmez, kaldığı yerden döner. */
  surdur(eski) { this.t = eski.t; this.#m = eski.#m; }
  get kuruldu() { return this.#son < Infinity; }
  get soluyor() { return this.t >= this.#son; }
  get #yaricap() { return Math.min(190, Math.min(this.#W, this.#H) * .27); }
  /** Uzay boşluğu: soluk yıldızlar ve hafif bulutsu bir kez çizilir; parlak yıldızlar ayrıca titreşir. */
  #uzayKur() {
    const W = this.#W, H = this.#H, r = Math.random, k = Math.min(1.5, globalThis.devicePixelRatio || 1), t = this.#uzay = GirisEfekti.#tuval(Math.round(W * k), Math.round(H * k)), c = t.getContext('2d'); c.scale(k, k); c.fillStyle = GirisEfekti.ZEMIN; c.fillRect(0, 0, W, H);
    const en = Math.max(W, H); for (const [x, y, b, renk, a] of [[.5, .5, .55, '34,110,190', .2], [.16, .22, .42, '94,70,190', .15], [.86, .8, .45, '20,130,150', .14]]) { const g = c.createRadialGradient(W * x, H * y, 0, W * x, H * y, en * b); g.addColorStop(0, `rgba(${renk},${a})`); g.addColorStop(1, `rgba(${renk},0)`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    const TON = ['255,255,255', '190,215,255', '255,232,205'], yer = () => [r() * W, r() * H, `rgb(${TON[Math.floor(r() * 3)]})`]; for (let i = Math.min(520, Math.max(60, Math.round(W * H / 2400))); i > 0; i--) { const [x, y, z] = yer(); c.globalAlpha = .2 + .6 * r() ** 2; c.fillStyle = z; c.beginPath(); c.arc(x, y, .4 + .7 * r() ** 3, 0, 7); c.fill(); }
    this.#yildiz = Array.from({ length: Math.min(46, Math.max(8, Math.round(W * H / 24000))) }, () => { const [x, y, z] = yer(); return { x, y, renk: z, b: .9 + r() * .8, f: r() * 6.3, h: 1 + r() * 2 }; });
    for (const y of this.#yildiz) { c.globalAlpha = .3; c.fillStyle = y.renk; c.beginPath(); c.arc(y.x, y.y, y.b, 0, 7); c.fill(); }
  }
  /** Bekleme biter: noktalar ışığa girmeye başlar. */
  basla() { if (this.bekle) { this.bekle = false; this.t = .85; } }
  /** Parmağın tuttuğu nokta onunla gider; bırakılınca yaylanarak küredeki yerine döner. X, Y: noktanın küredeki yeri (merkeze göre). */
  #surukle(n, X, Y) {
    const dt = this.#dt; let f = n.tut && this.parmak.find(q => q[0] === n.tut); if (n.tut && !f) n.tut = 0;
    if (!f && this.bekle) for (const q of this.parmak) { const dx = this.#x + X + (n.ox || 0) - q[1], dy = this.#y + Y + (n.oy || 0) - q[2]; if (dx * dx + dy * dy < 4900) { f = q; n.tut = q[0]; n.tx = dx * .55; n.ty = dy * .55; n.hiz = 7 + 13 * n.u * Math.random(); break; } }
    if (f) { const k = 1 - Math.exp(-dt * n.hiz), ex = (f[1] - this.#x + n.tx - X - (n.ox || 0)) * k, ey = (f[2] - this.#y + n.ty - Y - (n.oy || 0)) * k, h = dt ? .35 / dt : 0; n.ox = (n.ox || 0) + ex; n.oy = (n.oy || 0) + ey; n.vx = Math.max(-500, Math.min(500, ex * h)); n.vy = Math.max(-500, Math.min(500, ey * h)); }
    else if (n.ox || n.oy) { if (this.bekle) { n.vx += (-n.ox * 60 - n.vx * 8) * dt; n.vy += (-n.oy * 60 - n.vy * 8) * dt; n.ox += n.vx * dt; n.oy += n.vy * dt; if (Math.abs(n.ox) + Math.abs(n.oy) < .3 && Math.abs(n.vx) + Math.abs(n.vy) < 3) n.ox = n.oy = 0; } }
  }
  #ilerle(dt) { this.#m += dt; this.#dt = dt; this.t = this.bekle ? Math.min(.5, this.t + dt) : this.t + dt; }
  /** Ekrandaki parçalar ışıklar dağılmadan hemen önce ölçülür: o ana kadar sayfa yerine oturmuş olur. */
  #planla() {
    const W = this.#W, H = this.#H, G = GirisEfekti, r = Math.random, p = this.#p = typeof this.#al === 'function' ? this.#al() : this.#al;
    // İş sırası: kutular önce, sonra yukarıdan aşağıya (biraz karışık); her işi ilk boşalan ışık alır
    const sira = p.map((q, i) => [q.y + r() * H * .4 - (q.tur === 'kutu' && q.w > W * .2 ? H * .6 : 0), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]), bek = new Set(sira);
    while (bek.size) for (const i of [...bek]) {
      const q = p[i]; if (q.ust >= 0 && bek.has(q.ust)) continue; bek.delete(i);
      const im = this.#im.reduce((a, b) => b.bos < a.bos ? b : a), on = im.is[im.is.length - 1], b = on ? this.#uc(p[on.i]) : [this.#x, this.#y], t0 = Math.max(im.bos, q.ust >= 0 ? p[q.ust].bit - .25 : 0), t1 = t0 + .22 + Math.hypot(q.x - b[0], q.y - b[1]) / 3200, t2 = t1 + (q.tur === 'yazi' ? 0 : .3 + (q.w + q.h) / 2600), t3 = t2 + (q.tur === 'yazi' ? .3 + Math.min(.8, q.harf * .012) : .3);
      im.is.push({ i, t0, t1, t2, t3, e: (r() - .5) * .5 }); im.bos = t3 + .05; q.bit = t3;
    }
    const top = Math.max(.01, ...p.map(q => q.bit)), k = this.#sabit ? this.#sabit / top : Math.min(1, G.KUR / top); for (const im of this.#im) for (const s of im.is) { for (const z of ['t0', 't1', 't2', 't3']) s[z] = G.TOPLAN + s[z] * k; Object.assign(p[s.i], { dol: s.t2, bit: s.t3, renk: im.renk }); }
    this.#son = G.TOPLAN + top * k; this.sure = this.#son + G.CIKIS; for (const im of this.#im) im.son = im.is.length ? im.is[im.is.length - 1].t3 : G.TOPLAN + .7;
  }
  get bitti() { return this.t >= this.sure; }

  #yumusak(u) { u = Math.max(0, Math.min(1, u)); return u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2; }
  /** İşi başlamamış ışık: beyaz ışıktan çıkar, çevresinde döner */
  #halka(im, t) { const u = Math.max(0, t - GirisEfekti.TOPLAN), a = im.a + u * 1.6, e = 1 - (1 - Math.min(1, u / .55)) ** 3; return [this.#x + Math.cos(a) * im.R * 1.25 * e, this.#y + Math.sin(a) * im.R * e]; }
  /** Işığın işini bitirdiği nokta: kutuda başladığı köşe, yazıda son satırın sonu */
  #uc(q) { return q.tur === 'yazi' ? [q.x + q.w, q.y + q.h * (1 - .5 / q.satir)] : [q.x, q.y]; }
  /** Kutunun çevresinde, sol üst köşeden saat yönünde o kadar (0–1) ilerleyen nokta */
  #cevre(q, o) { let u = o * 2 * (q.w + q.h); if (u <= q.w) return [q.x + u, q.y]; u -= q.w; if (u <= q.h) return [q.x + q.w, q.y + u]; u -= q.h; if (u <= q.w) return [q.x + q.w - u, q.y + q.h]; return [q.x, q.y + q.h - Math.min(q.h, u - q.w)]; }
  #kalem(q, u) { const z = Math.min(.9999, u) * q.satir, k = Math.floor(z), b = q.h / q.satir; return [q.x + q.w * (z - k), q.y + (k + .5) * b]; }
  /** Işığın t anındaki yeri */
  #yer(im, t) {
    const G = GirisEfekti; if (t < G.TOPLAN) return this.#halka(im, t);
    let k = -1; while (k + 1 < im.is.length && im.is[k + 1].t0 <= t) k++; const p = this.#p, b = k > 0 ? this.#uc(p[im.is[k - 1].i]) : this.#halka(im, k ? t : im.is[0].t0); if (k < 0) return b;
    const s = im.is[k], q = p[s.i], bas = q.tur === 'yazi' ? this.#kalem(q, 0) : [q.x, q.y];
    if (t < s.t1) { const e = this.#yumusak((t - s.t0) / (s.t1 - s.t0)), y = Math.sin(Math.PI * e) * s.e, m = bas[0] - b[0], n = bas[1] - b[1]; return [b[0] + m * e - n * y, b[1] + n * e + m * y]; }
    if (q.tur === 'yazi') { if (t < s.t3) return this.#kalem(q, (t - s.t2) / (s.t3 - s.t2)); }
    else if (t < s.t2) return [...this.#cevre(q, this.#yumusak((t - s.t1) / (s.t2 - s.t1))), true];   // true: çerçeve üstünde
    const [x, y] = this.#uc(q), z = Math.min(1, Math.max(0, t - s.t3) * 1.5); return [x + Math.sin(t * 2 + im.f) * 9 * z, y + (Math.cos(t * 1.7 + im.f) - 1) * 9 * z];
  }
  /** Grafikteki ışığın biçimi: beyaz çekirdek, renkli parlama. Her renk bir kez çizilir, sonra kopyalanır. */
  static #resim = new Map();
  static #parla(renk) {
    let t = this.#resim.get(renk); if (t) return t; t = this.#tuval(96, 96); const c = t.getContext('2d'), g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (const [k, r] of [[0, '#fff'], [.1, '#fff'], [.2, renk], [.34, renk + '8c'], [.6, renk + '2e'], [1, renk + '00']]) g.addColorStop(k, r); c.fillStyle = g; c.fillRect(0, 0, 96, 96); this.#resim.set(renk, t); return t;
  }
  /** Dönen küredeki noktanın merkeze göre yeri ve yakınlığı (0–1) */
  #kureYer(n, R) {
    const m = this.#m, a = m * 1.1, ca = Math.cos(a), sa = Math.sin(a), s = R * n.u * (1 + .06 * (Math.sin(n.x * 2.6 + m * 1.8) * Math.cos(n.y * 2.9 - m * 1.4) + .6 * Math.sin(n.z * 4.1 + n.y * 2 + m * 2.6))), Z = n.z * ca - n.x * sa, p = 3.6 / (3.6 - Z);
    return [(n.x * ca + n.z * sa) * s * p, (n.y * .95 - Z * .31) * s * p, (Z + 1) / 2];
  }
  /** Noktalı küre ve ortasındaki beyaz ışık. Işık, içine giren noktalarla büyür; sonunda parlayıp dağılır. */
  #kure(c, t) {
    const G = GirisEfekti, x = this.#x, y = this.#y, m = this.#m, R = this.#yaricap, r = this.#W < 700 ? 1.1 : 1.3, gel = .7 + .3 * this.#yumusak(t / .5), son = Math.max(0, t - G.TOPLAN), uzun = .45; let giren = 0, son1 = '';
    for (const n of this.#nk) {
      const v = Math.max(0, (t - n.g) / uzun); if (v >= 1) { giren++; continue; } const w = v * v * v, yer = this.#kureYer(n, R * (1.25 - .25 * gel)), on = yer[2]; if (this.parmak.length || n.ox || n.oy) this.#surukle(n, yer[0], yer[1]); const X = yer[0] + (n.ox || 0), Y = yer[1] + (n.oy || 0), b = 1.6 * w, cb = Math.cos(b) * (1 - w), sb = Math.sin(b) * (1 - w), px = X * cb - Y * sb, py = X * sb + Y * cb;
      c.globalAlpha = n.tut ? 1 : gel * (.4 + .6 * on); if (n.renk !== son1) c.fillStyle = c.strokeStyle = son1 = n.renk;   // nokta boyu ana sayfadaki küreyle aynı
      if (v > .25) { const z = 1 + .5 * v; c.lineWidth = r; c.beginPath(); c.moveTo(x + px, y + py); c.lineTo(x + px * z, y + py * z); c.stroke(); } else { const b1 = n.tut ? r * 1.7 : r; c.fillRect(x + px, y + py, b1, b1); }   // tutulan nokta parlar
    }
    const dol = this.#nk.length ? giren / this.#nk.length : Math.max(0, Math.min(1, (t - G.TOPLAN + .5) / .4)), pat = Math.max(0, 1 - Math.abs(t - G.TOPLAN) / .28), sol = 1 - Math.max(0, Math.min(1, (t - this.#son) / G.CIKIS)); if (sol <= 0) return;   // ışık sayfa kurulurken yanar, iş bitince söner
    const b = R * (.42 + .5 * dol * Math.max(0, 1 - son / .7) + .55 * pat) * gel * (1 + .05 * Math.sin(m * 9)) * (.4 + .6 * sol), g = b * 1.25; c.globalAlpha = gel * sol; c.drawImage(G.#parla('#ffffff'), x - b, y - b, b * 2, b * 2);
    for (const [u, v] of [[g, 0], [0, g]]) { const q = c.createLinearGradient(x - u, y - v, x + u, y + v); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.5, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = q; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x - u, y - v); c.lineTo(x + u, y + v); c.stroke(); }
    if (son > 0 && son < .6) { const u = son / .6; c.globalAlpha = .5 * (1 - u); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, R * (.3 + 1.7 * u), 0, 7); c.stroke(); }
    c.globalAlpha = 1;
  }
  #isik(c, im, t) {
    const sol = 1 - (t - im.son) / GirisEfekti.CIKIS; if (sol <= 0) return; const A = Math.min(1, sol);   // işi biten ışık söner
    const n = this.#sade ? 9 : 14, iz = Array.from({ length: n }, (_, i) => this.#yer(im, Math.max(0, t - i * .182 / n))), [x, y] = iz[0], b = (.4 + .6 * A) * Math.min(34, 24 + Math.min(this.#W, this.#H) * .012) * (1 + .1 * Math.sin(t * 11 + im.f)), r = GirisEfekti.#parla(im.renk);
    c.lineCap = 'round'; c.strokeStyle = im.renk; for (let i = n - 1; i > 0; i--) { const [p, q, m] = iz[i], [k, l, o] = iz[i - 1], u = 1 - i / n; if (m || o || Math.hypot(k - p, l - q) < .4) continue;   // çerçevede kuyruk yerine çizilen çizgi görünür (köşeyi kesmesin)
      c.globalAlpha = .22 * u * A; c.lineWidth = 9 * u; c.beginPath(); c.moveTo(p, q); c.lineTo(k, l); c.stroke(); c.globalAlpha = .85 * u * A; c.lineWidth = 2.6 * u; c.stroke(); }
    c.globalAlpha = A; c.drawImage(r, x - b, y - b, b * 2, b * 2);
    c.strokeStyle = '#fff'; c.lineWidth = 1; c.globalAlpha = .7 * A; const k = b * .55; c.beginPath(); c.moveTo(x - k, y); c.lineTo(x + k, y); c.moveTo(x, y - k); c.lineTo(x, y + k); c.stroke(); c.globalAlpha = 1;   // ince ışınlar
  }
  /** Işığın geçtiği yerde kalan parlak çerçeve; kapanınca dışa doğru bir kez genişleyip söner. */
  #cerceve(c, q, o, renk, son) {
    c.strokeStyle = renk; c.lineJoin = c.lineCap = 'round'; const g = 9 * son, a = 1 - son; c.beginPath();
    if (o >= 1) c.rect(q.x - g, q.y - g, q.w + 2 * g, q.h + 2 * g); else { c.moveTo(q.x, q.y); const T = 2 * (q.w + q.h); for (const k of [q.w / T, (q.w + q.h) / T, (2 * q.w + q.h) / T]) if (k < o) c.lineTo(...this.#cevre(q, k)); c.lineTo(...this.#cevre(q, o)); }
    c.globalAlpha = .25 * a; c.lineWidth = 7; c.stroke(); c.globalAlpha = a; c.lineWidth = 1.8; c.stroke(); c.globalAlpha = 1;
  }
  /** z: ayrı zemin tuvali. Verilirse uzay bir kez çizilir, sonra yalnız değişen parçaların yeri açılır; c'de yalnız ışıklar kalır. Verilmezse hepsi c'ye çizilir (galeri). */
  ciz(c, W, H, dt, z = null) {
    this.zemin = false;
    const G = GirisEfekti; if (dt) this.#ilerle(dt); if (this.#son === Infinity && (!dt || this.t >= G.TOPLAN - .15)) this.#planla();
    const t = this.t = this.t || G.TOPLAN + (this.#son - G.TOPLAN) * .5, kap = 1 - Math.max(0, Math.min(1, (t - this.#son) / .5)); const y0 = z || c, sol = z ? 1 : kap; c.save(); if (!this.#uzay) { this.#uzayKur(); z?.drawImage(this.#uzay, 0, 0, W, H); this.zemin = true; } if (!z) { c.globalAlpha = kap; c.drawImage(this.#uzay, 0, 0, W, H); }
    const yan = z ? Math.max(0, Math.min(1, (G.TOPLAN - t) / .3)) : kap; if (yan) for (const y of this.#yildiz) { c.globalAlpha = yan * Math.max(0, .15 + .4 * Math.sin(this.#m * y.h + y.f)); c.fillStyle = y.renk; c.beginPath(); c.arc(y.x, y.y, y.b, 0, 7); c.fill(); }
    // Kurulan parçanın yeri açılır; kutusu açılmış ama sırası gelmemiş parça örtülü kalır
    for (const q of this.#p) {
      const u = Math.max(0, Math.min(1, (t - q.dol) / (q.bit - q.dol)));
      if (z) { const ust = this.#p[q.ust], hal = t >= q.dol ? u < 1 ? 2 : 3 : ust && t >= ust.dol ? 1 : 0; q.kir = hal === 2 || hal !== (q.hal || 0) || !!(hal && ust?.kir); q.hal = hal; if (!q.kir) continue; this.zemin = true; }   // değişmeyen parça yeniden boyanmaz
      if (u < 1 && q.ust >= 0 && t >= this.#p[q.ust].dol) { y0.globalAlpha = sol; y0.fillStyle = G.KART; y0.fillRect(q.x - 1, q.y - 1, q.w + 2, q.h + 2); }
      if (t < q.dol) continue;
      if (q.tur !== 'yazi' || u === 1) { y0.clearRect(q.x - 1, q.y - 1, q.w + 2, q.h + 2); if (u < 1) { y0.globalAlpha = sol * (q.w * q.h > W * H * .05 ? .16 : .5) * (1 - u); y0.fillStyle = q.renk; y0.fillRect(q.x, q.y, q.w, q.h); } }
      else { const s = u * q.satir, tam = Math.floor(s), b = q.h / q.satir; if (tam) y0.clearRect(q.x, q.y, q.w, tam * b); y0.clearRect(q.x, q.y + tam * b, q.w * (s - tam), b); }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
    for (const im of this.#im) for (const s of im.is) { const q = this.#p[s.i]; if (q.tur !== 'yazi' && t >= s.t1 && t < s.t3) this.#cerceve(c, q, t < s.t2 ? this.#yumusak((t - s.t1) / (s.t2 - s.t1)) : 1, im.renk, t < s.t2 ? 0 : (t - s.t2) / (s.t3 - s.t2)); }
    this.#kure(c, t);
    if (t >= G.TOPLAN) for (const im of this.#im) this.#isik(c, im, t);
    c.restore();
  }
}

/** Efekti iki tuvale çizer: arka = uzay ve sayfada açılan yerler, on = ışıklar. Aynı sınıf arka çekirdekte de ana çekirdekte de çalışır.
 *  Zamanı ana sayfa verir: her "kare" iletisine bir kare çizilir. Arka çekirdekte biten resim ana sayfaya gönderilir (resim = true).
 *  Gelen: kur, basla, parcalar, kare · Giden: { kare, on, arka } ve olay adları: olc (parçaları ölç), sol (zemin solsun), bitti, sade (yeni düzey) */
class GirisCizici {
  static #DUZEY = [1.5, 1.1, .8];   // çözünürlük üst sınırı
  #E; #a; #o; #yolla; #resim; #k = null; #e = null; #once = 0; #ort = .033; #say = 0; #parca = null; #soruldu = false; #soldu = false; #d = 1;
  constructor(Efekt, arka, on, yolla, resim) { this.#E = Efekt; this.#a = arka; this.#o = on; this.#yolla = yolla; this.#resim = resim; }
  al(m) {
    if (m.kur) { const k = this.#k = m.kur, eski = this.#e; this.#a.width = k.W; this.#a.height = k.H; this.#boyut(); this.#e = new this.#E({ W: k.W, H: k.H, parcalar: () => this.#parca || [] }); this.#e.bekle = k.bekle; this.#e.sade = k.sade; if (k.kisa) this.#e.noktasiz(); else if (eski && k.bekle) this.#e.surdur(eski); }
    if (m.basla) { this.#k.bekle = false; this.#e.basla(); }
    if (m.parcalar) this.#parca = m.parcalar;
    if (m.kare) { this.#e.parmak = m.dokun || []; this.#ciz(m.kare); }
  }
  #boyut() { const k = this.#k, d = this.#d = Math.min(GirisCizici.#DUZEY[k.sade], k.d); this.#o.width = Math.round(k.W * d); this.#o.height = Math.round(k.H * d); }
  #ciz(z) {
    const k = this.#k, e = this.#e, d = this.#d, gec = (z - this.#once) / 1000, dt = this.#once ? (k.kisa ? Math.min(.3, gec) * this.#E.HIZ : Math.min(.1, gec)) : .001, y = { kare: 1, W: k.W, H: k.H }; this.#once = z;
    if (e.t >= this.#E.TOPLAN - .7 && !this.#soruldu) { this.#soruldu = true; y.olc = 1; }
    if (!this.#parca && !e.kuruldu && e.t + dt >= this.#E.TOPLAN - .15) return this.#yolla(y);   // parçalar ölçülene kadar bekler
    const c = this.#o.getContext('2d'), a = this.#a.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, k.W, k.H); e.ciz(c, k.W, k.H, dt, a); this.#say++;
    const l = []; if (this.#resim) { l.push(y.on = this.#o.transferToImageBitmap()); if (e.zemin) { const t = this.#gecici ||= new OffscreenCanvas(k.W, k.H); t.width = k.W; t.height = k.H; t.getContext('2d').drawImage(this.#a, 0, 0); l.push(y.arka = t.transferToImageBitmap()); } }
    if (e.soluyor && !this.#soldu) { this.#soldu = true; y.sol = 1; }
    if (e.bitti) y.bitti = 1;
    // Cihaz yetişemiyorsa (saniyede 22 karenin altı) bir düzey sadeleşir
    else if (this.#say > 4 && gec < .5) { this.#ort += (gec - this.#ort) * .15; if (this.#ort > .045 && k.sade < 2) { e.sade = ++k.sade; this.#ort = .033; this.#say = 1; this.#boyut(); y.sade = k.sade; } }
    this.#yolla(y, l);
  }
  #gecici = null;
}

/** Şifreden sonra bütün ekranda bir kez oynar.
 *  bekle: program ilk açıldığında küre döner ve bekler; noktalar parmakla sürüklenir. Yıldıza dokununca, noktalar yıldıza götürülünce ya da tuşa basınca sayfa kurulur.
 *  Kurulurken yeniden dokununca ya da tuşa basınca hemen biter.
 *  kisa: bölüm geçişi; noktasız ve hızlı oynar: ışıklar doğrudan ortadaki yıldızdan çıkıp sayfayı kurar (her sayfada 2 sn). */
class GirisSahnesi {
  static get SAYFA() { return AYAR.dugmeler; }   // sayfa açan düğmeler
  static #acik = null; static #ilk = true; static #isci; static #no = 0; static #sade = matchMedia('(pointer: coarse)').matches ? 1 : 0;   // dokunmatik cihazda bir düzey sade başlar
  static get acik() { return !!this.#acik; }
  /** Arka çekirdek bir kez açılır, sonraki geçişlerde yeniden kullanılır. */
  static #arka() {
    if (this.#isci !== undefined) return this.#isci; this.#isci = null; if (typeof Worker !== 'function' || typeof OffscreenCanvas !== 'function' || typeof ImageBitmapRenderingContext !== 'function') return null;
    try {
      const adres = URL.createObjectURL(new Blob([`const E = (${GirisEfekti.toString()}), C = (${GirisCizici.toString()}); let c = null, no = 0; onmessage = e => { const m = e.data; if (m.no !== no) { const n = no = m.no; c = new C(E, new OffscreenCanvas(1, 1), new OffscreenCanvas(1, 1), (y, l) => postMessage({ ...y, no: n }, l || []), true); } c.al(m); };`], { type: 'text/javascript' }));
      this.#isci = new Worker(adres); this.#isci.onerror = () => { this.#birak(); this.#acik?.#oneAl(); }; this.#isci.onmessage = e => { URL.revokeObjectURL(adres); if (e.data.no === this.#no && this.#acik) this.#acik.#gelen(e.data); else { e.data.on?.close(); e.data.arka?.close(); } };
    } catch (h) { this.#isci = null; }
    return this.#isci;
  }
  static #birak() { this.#isci?.terminate(); this.#isci = null; }
  static oynat(kisa = false, bekle = !kisa && this.#ilk) {
    if (document.hidden || AYAR.kilitli()) return false;
    this.#acik?.bitir(true); this.#ilk = false; this.#acik = new GirisSahnesi(kisa, bekle); return true;
  }
  #el; #cizici = null; #boyZaman = 0; #olcu = {}; #mesgul = false; #raf = 0; #once = 0; #sonKare = performance.now(); #hazir = false; #bitti = false; #basladi = false; #bekci; #zaman; #kes = new AbortController(); #kisa; #en = innerWidth; #bekle; #parmak = new Map(); #beklerken = false; #dogum = performance.now();
  constructor(kisa, bekle) {
    this.#kisa = kisa; this.#bekle = bekle;
    const d = this.#el = document.createElement('div'); d.className = 'giris-efekti no-print ' + (kisa ? 'ge-kisa ge-karanlik' : 'ge-kapali') + (bekle ? ' ge-bekle' : '');   // geçişte ekran ilk andan karanlıktır: yeni sayfa ışıklardan önce görünmez
    d.innerHTML = '<canvas aria-hidden="true"></canvas><canvas aria-hidden="true"></canvas>' + (bekle ? '<p class="ge-ipucu" role="status">Yıldıza dokunun ya da noktaları yıldıza götürün</p>' : '');
    document.body.append(d); const b = e => this.#bekle ? this.#basla(e) : this.bitir(), o = { signal: this.#kes.signal };
    addEventListener('keydown', e => { if (AYAR.kilitli()) return this.bitir(true); if (e.key === 'Enter' || e.key === ' ') e.preventDefault(); b(e); }, o);   // odaktaki düğmeye yeniden basılmış sayılmasın
    addEventListener('wheel', () => { if (!this.#bekle) b(); }, { ...o, passive: true });
    addEventListener('resize', () => { if (this.#bekle) { this.#yerlestir(); clearTimeout(this.#boyZaman); this.#boyZaman = setTimeout(() => { if (this.#bekle) { this.#en = innerWidth; this.#kur(); } }, 90); } else if (innerWidth !== this.#en) b(); }, o);   // klavye kapanınca, ekran dönünce küre yeni boya göre kurulur; kuruluş sürerken yalnız en değişirse biter
    // Beklerken: parmak yakınındaki noktaları tutar; yıldıza gelince (ya da doğrudan yıldıza dokununca) sayfa kurulur
    const bas = e => { if (!this.#bekle) return; this.#parmak.set(e.pointerId, [e.pointerId + 1, e.clientX, e.clientY]); if (Math.hypot(e.clientX - innerWidth / 2, e.clientY - innerHeight / 2) < GirisEfekti.yildizAlani(innerWidth, innerHeight)) this.#basla(e); };
    d.addEventListener('pointerdown', e => { this.#beklerken = this.#bekle; if (this.#bekle) { try { d.setPointerCapture(e.pointerId); } catch (_) { /* yakalanamazsa da çalışır */ } bas(e); } }, o);
    d.addEventListener('pointermove', e => { if (this.#parmak.has(e.pointerId)) bas(e); }, o);
    for (const x of ['pointerup', 'pointercancel']) d.addEventListener(x, e => this.#parmak.delete(e.pointerId), o);
    d.addEventListener('click', e => { if (this.#beklerken && e.detail) return; b(e); if (kisa) document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest(GirisSahnesi.SAYFA)).find(Boolean)?.click(); }, o);   // efekt oynarken başka bölüme basılırsa doğrudan oraya geçilir
    d.addEventListener('touchmove', () => { if (!this.#bekle && !this.#beklerken) b(); }, { ...o, passive: true });
    if (!bekle) this.#emniyet();
    // Bekçi: kare gelmiyorsa önce ana çekirdeğe geçilir, o da olmazsa efekt atlanır ve program açılır. Ekran hiçbir durumda kilitli kalmaz.
    this.#bekci = setInterval(() => { if (document.hidden) { this.#sonKare = performance.now(); return; } const g = performance.now() - this.#sonKare; if (g > 3000) this.bitir(true); else if (g > 1200 && this.#el.dataset.arka) { GirisSahnesi.#birak(); this.#oneAl(); } }, 300);
    this.#baslat(); this.#raf = requestAnimationFrame(this.#dongu);
  }
  #emniyet() { this.#zaman = setTimeout(() => this.bitir(true), 9000); }   // ne olursa olsun sayfa açılır
  #basla(e) {
    if (!this.#bekle || e?.repeat || e?.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'AltGraph'].includes(e.key) || e && performance.now() - this.#dogum < 350) return;   // şifredeki Enter tuşu girişi başlatmaz
    if (!this.#hazir) return this.bitir(true);
    if (innerWidth !== this.#olcu.W || innerHeight !== this.#olcu.H) { this.#en = innerWidth; this.#kur(); } clearTimeout(this.#boyZaman);   // klavye tam kapanırken dokunulduysa önce yeni boya geçilir
    this.#bekle = false; this.#basladi = true; this.#parmak.clear(); this.#el.classList.remove('ge-bekle'); this.#cizici({ basla: 1 }); this.#el.querySelector('.ge-ipucu')?.remove(); this.#emniyet();
  }
  /** Çizim arka çekirdekte başlar; orası çalışmazsa ana çekirdekte sürer. */
  #baslat() {
    const w = GirisSahnesi.#arka(); if (!w) return this.#oneAl();
    const no = ++GirisSahnesi.#no; this.#cizici = m => w.postMessage({ ...m, no }); this.#el.dataset.arka = '1'; this.#kur();
  }
  #oneAl() {
    if (this.#bitti) return; GirisSahnesi.#no++; if (this.#basladi) return this.bitir(true);   // kuruluşun ortasında baştan başlanmaz
    delete this.#el.dataset.arka; const [a, o] = [...this.#el.querySelectorAll('canvas')].map(x => { const y = document.createElement('canvas'); y.setAttribute('aria-hidden', 'true'); x.replaceWith(y); return y; }), c = new GirisCizici(GirisEfekti, a, o, m => this.#gelen(m), false);
    this.#cizici = m => { try { c.al(m); } catch (h) { this.bitir(true); } }; this.#mesgul = false; this.#kur();
  }
  /** Tuval, çizildiği ölçüde gösterilir; ekran boyu değişse de resim esnemez (yıldız basık görünmez). Beklerken ortalanır. */
  #yerlestir(W = this.#olcu.W, H = this.#olcu.H) {
    if (!W) return; this.#olcu = { W, H }; const x = this.#bekle ? Math.round((innerWidth - W) / 2) : 0, y = this.#bekle ? Math.round((innerHeight - H) / 2) : 0, s = `width:${W}px;height:${H}px;left:${x}px;top:${y}px`;
    for (const t of this.#el.querySelectorAll('canvas')) if (t._yer !== s) { t._yer = s; t.style.cssText = s; }
  }
  #kur() { this.#cizici({ kur: { W: innerWidth, H: innerHeight, d: devicePixelRatio || 1, bekle: this.#bekle, kisa: this.#kisa, sade: GirisSahnesi.#sade } }); }
  /** Bir kare bitmeden yenisi istenmez; beklerken ve yavaş cihazda saniyede en çok 30 kare. */
  #dongu = z => {
    if (this.#bitti) return; this.#raf = requestAnimationFrame(this.#dongu);
    if (this.#mesgul || (this.#bekle && !this.#parmak.size || GirisSahnesi.#sade) && z - this.#once < 30) return;
    if (AYAR.kilitli()) return this.bitir(true);
    this.#once = z; this.#mesgul = true; this.#cizici({ kare: z, dokun: this.#parmak.size ? [...this.#parmak.values()] : null });
  };
  #gelen(m) {
    if (this.#bitti) { m.on?.close(); m.arka?.close(); return; }
    if (m.kare) { this.#mesgul = false; this.#sonKare = performance.now(); }
    if (m.on) { const [a, o] = this.#el.querySelectorAll('canvas'); if (m.arka) a.getContext('bitmaprenderer').transferFromImageBitmap(m.arka); o.getContext('bitmaprenderer').transferFromImageBitmap(m.on); }
    if (m.W) this.#yerlestir(m.W, m.H);
    if (!this.#hazir) { this.#hazir = true; this.#el.classList.remove('ge-kapali', 'ge-karanlik'); }
    if (m.sade) GirisSahnesi.#sade = m.sade;   // bir sonraki geçiş doğrudan bu düzeyde başlar
    if (m.olc) this.#cizici({ parcalar: GirisEfekti.topla(AYAR.kok() || document.body, { left: 0, top: 0, right: innerWidth, bottom: innerHeight }, innerWidth < 700 ? 60 : 120) });
    if (m.sol) this.#el.classList.add('ge-sol');
    if (m.bitti) this.bitir();
  }
  bitir(hemen) {
    if (this.#bitti && !hemen) return; this.#bitti = true; this.#bekle = false; clearTimeout(this.#zaman); clearTimeout(this.#boyZaman); clearInterval(this.#bekci); cancelAnimationFrame(this.#raf); this.#kes.abort(); if (GirisSahnesi.#acik === this) GirisSahnesi.#acik = null;
    if (hemen) return this.#el.remove(); this.#el.classList.add('ge-son'); setTimeout(() => this.#el.remove(), 260);
  }
}

document.head.append(Object.assign(document.createElement('style'), { textContent: `.giris-efekti { position: fixed; inset: 0; z-index: 9500; cursor: pointer; transition: opacity .25s; } .giris-efekti.ge-son { opacity: 0; pointer-events: none; } .giris-efekti { overflow: hidden; } .giris-efekti.ge-bekle { touch-action: none; user-select: none; -webkit-user-select: none; } .giris-efekti.ge-karanlik { background: #040b14; } .giris-efekti canvas { position: absolute; left: 0; top: 0; display: block; width: 100%; height: 100%; } .giris-efekti canvas:first-child { box-shadow: 0 0 0 100vmax #061522; } .giris-efekti.ge-kapali { background: #040b14; }
.giris-efekti canvas:first-child { transition: opacity .5s linear; } .giris-efekti.ge-kisa canvas:first-child { transition-duration: .19s; } .giris-efekti.ge-sol canvas:first-child { opacity: 0; }
.ge-ipucu { position: absolute; left: 16px; right: 16px; bottom: calc(26px + env(safe-area-inset-bottom, 0px)); margin: 0; text-align: center; white-space: pre-line; text-shadow: 0 0 4px #040b14, 0 0 10px #040b14, 0 0 18px #040b14; font-size: 15px; line-height: 1.45; color: #b9d3e2; pointer-events: none; animation: geIpucu .8s 1.2s both; }` }));
const azHareket = matchMedia('(prefers-reduced-motion: reduce)'), olur = () => AYAR.acik() && !azHareket.matches;
return {
  /** kok: ışıkların kuracağı açık sayfa · kilitli: true ise efekt oynamaz · dugmeler: sayfa açan düğmeler (seçici) · acik: efekt ayarı */
  ayarla(a) { Object.assign(AYAR, a); return this; },
  /** Açılış: yıldız ve noktalı küre bekler; yıldıza dokununca ya da noktalar yıldıza götürülünce sayfa kurulur. */
  giris() { return olur() && GirisSahnesi.oynat(false, true); },
  /** Sayfa geçişi: ışıklar yıldızdan çıkar, yeni sayfayı 2 saniyede kurar. Yeni sayfa açıldıktan SONRA, aynı olayda çağrılır. */
  gecis() { return olur() && GirisSahnesi.oynat(true); },
  get oynuyor() { return GirisSahnesi.acik; },
};
})();
