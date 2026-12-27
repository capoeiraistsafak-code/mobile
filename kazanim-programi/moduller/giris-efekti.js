/* Kritik Kazanım Takip · Giriş Efekti (Milenyum)
 * Şifre girilince ve bölümler arasında geçilince oynar. Uzay boşluğunda noktalı bir küre ve ortasında beyaz bir ışık durur.
 * Program ilk açıldığında ekrana dokunulana kadar (ya da el yumruk yapılıp açılana kadar) böyle bekler. Sonra noktalar ışığın içine girer,
 * (bölüm geçişinde noktalar yoktur, yalnız yıldız belirir) oradan renkli ışıklar olarak dağılır ve sayfayı parça parça kurar: kutunun çerçevesini dolaşarak çizer, çerçeve kapanınca kutu
 * ortaya çıkar; yazıları kalem gibi yazar. İşi biten ışık söner; ortadaki beyaz ışık sayfa bitene kadar yanar, sonra o da söner.
 * Sayfanın kendisine dokunulmaz: üstünde koyu bir tuval durur, kurulan parçanın yeri tuvalde açılır.
 * Çizim arka çekirdektedir (GirisCizici); cihaz yetişemezse çözünürlük ve nokta sayısı kendiliğinden azalır.
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

/** Efektin çizimi. Bütün hareket baştan planlanır; her kare yalnız geçen süreden hesaplanır. */
class GirisEfekti {
  static RENK = ['#ff7583', '#4ade80', '#60a5fa', '#ffd24a', '#a78bfa', '#2dd4bf', '#fb923c', '#f472b6'];
  static ZEMIN = '#040b14'; static KART = '#081522';
  static TOPLAN = 2.35; static KUR = 3.4; static CIKIS = .55;   // sn: noktaların beyaz ışığa girmesi · kuruluşun en uzun süresi · sönme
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

  /** Boş tuval: arka çekirdekte sayfa (document) yoktur. */
  static #tuval(w, h) { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const t = document.createElement('canvas'); t.width = w; t.height = h; return t; }
  tekKare = true; t = 0; #sade = 0; #W; #H; #p = []; #im; #son = Infinity; #al; #nk; #uzay; #yildiz; sure = Infinity;
  bekle = false; hedef = null; nokta = null; #ox = 0; #oy = 0; isaret = ''; tut = false; #dal = 0; #rok = 0; #tt = 0; #ben = false; #iplik = 0; #hal = 0; #parlak = 0; #yag = 0; #m = 0; #x; #y; #iz = []; #gec = [];   // bekle: küre döner, noktalar ışığa girmez · hedef: kürenin gideceği yer [x, y] · nokta: yalnız noktaların gideceği yer, ışık yerinde kalır (#ox, #oy: ışıktan uzaklıkları) · isaret: 'kurt' küreyi bayrak gibi dalgalandırır, 'rock' ritimle zıplatır, 'acik' / 'yumruk' / 'uclu' noktaları halka, girdap ve yağmur yapar · tut: küre tutuluyor, derlenip parlar (#dal, #rok, #tt: 0–1, yumuşak açılıp kapanır) · #m: dönüşün kendi saati · #iz: noktaların merkezinin son 1,3 saniyesi
  constructor({ W, H, parcalar }) {
    this.#W = W; this.#H = H; this.#x = W / 2; this.#y = H / 2; this.#al = parcalar; const G = GirisEfekti, n = this.adet = Math.max(10, Math.min(19, Math.round(W / 72))), r = Math.random, m = Math.min(1, Math.min(W, H) / 420);
    this.#im = Array.from({ length: n }, (_, i) => ({ renk: G.RENK[i % G.RENK.length], a: i / n * 6.283 + (r() - .5) * .3, R: (100 + r() * 90) * m, bos: 0, is: [], f: r() * 6.3 }));
    // Küre: gelişim grafiğinin yanındaki küre gibi eşit dağılmış, renkli noktalar; g: noktanın ışığa girmeye başladığı an
    const k = Math.round(this.#yaricap * 13); this.#nk = Array.from({ length: k }, (_, i) => { const y = 1 - 2 * (i + .5) / k, q = Math.sqrt(1 - y * y), f = i * 2.39996323; return { x: Math.cos(f) * q, y, z: Math.sin(f) * q, u: .72 + .28 * r(), gec: Math.floor(8 * r() ** 1.5), g: .9 + r() * .75, renk: G.RENK[i * 5 % G.RENK.length] }; }).sort((a, b) => a.renk < b.renk ? -1 : a.renk > b.renk ? 1 : 0);
  }
  /** 0: tam · 1 ve 2: yavaş cihaz için daha az nokta, sade çizgi */
  set sade(s) { while (this.#sade < s) { const k = 4 - this.#sade++; this.#nk = this.#nk.filter((_, i) => i % k); } }
  /** Sayfalar arası geçiş: noktalar yoktur; yıldız belirir, ışıklar doğrudan onun içinden çıkar. */
  noktasiz() { this.#nk = []; this.t = GirisEfekti.TOPLAN - .5; }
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
  /** Bekleme biter: noktalar olduğu yerdeki ışığa girmeye başlar. */
  basla() { if (this.bekle) { this.bekle = false; this.t = .85; this.nokta = null; if (this.isaret !== 'yumruk') this.isaret = ''; } }
  /** Işık hedefe yumuşakça gider; noktalar onu farklı gecikmelerle izler, sürü gibi arkasından gelir. */
  #ilerle(dt) {
    this.#m += dt; const e = (v, var_, h) => v + ((this.bekle && var_ ? 1 : 0) - v) * (1 - Math.exp(-dt * h)); this.#dal = e(this.#dal, this.isaret === 'kurt', 5); this.#rok = e(this.#rok, this.isaret === 'rock', 7); this.#tt = e(this.#tt, this.tut, 12); if (this.bekle) { this.t = Math.min(.5, this.t + dt); const [x, y] = this.hedef || [this.#W / 2, this.#H / 2], k = 1 - Math.exp(-dt * (this.hedef ? 11 : 2)); this.#x += (x - this.#x) * k; this.#y += (y - this.#y) * k; const q = 1 - Math.exp(-dt * (this.nokta ? 11 : 6)), [a, b] = this.nokta || [this.#x, this.#y]; this.#ox += (a - this.#x - this.#ox) * q; this.#oy += (b - this.#y - this.#oy) * q; } else this.t += dt;
    const l = this.#iz; l.push([this.#m, this.#x + this.#ox, this.#y + this.#oy]); while (l.length > 2 && l[1][0] < this.#m - 1.3) l.shift();
    this.#gec = Array.from({ length: 8 }, (_, i) => { const z = this.#m - i * .06; let k = l.length - 1; while (k > 0 && l[k][0] > z) k--; return l[k]; });
    if (this.bekle || this.#ben) this.#ucur(dt);
  }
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
    const top = Math.max(.01, ...p.map(q => q.bit)), k = Math.min(1, G.KUR / top); for (const im of this.#im) for (const s of im.is) { for (const z of ['t0', 't1', 't2', 't3']) s[z] = G.TOPLAN + s[z] * k; Object.assign(p[s.i], { dol: s.t2, bit: s.t3, renk: im.renk }); }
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
  #kureYer(n, R, dal) {
    const m = this.#m, a = m * 1.1, ca = Math.cos(a), sa = Math.sin(a), s = R * n.u * (1 + .06 * (Math.sin(n.x * 2.6 + m * 1.8) * Math.cos(n.y * 2.9 - m * 1.4) + .6 * Math.sin(n.z * 4.1 + n.y * 2 + m * 2.6))), Z = n.z * ca - n.x * sa, p = 3.6 / (3.6 - Z), X = (n.x * ca + n.z * sa) * s * p;
    return [X, (n.y * .95 - Z * .31) * s * p + (dal > .004 ? dal * R * (.3 * Math.sin(X / R * 3.4 - m * 6.5) + .1 * Math.sin(X / R * 6.1 + n.y * 2 - m * 9)) : 0), (Z + 1) / 2];
  }
  /** Beklerken her noktanın kendi hızı vardır: elin hareketine göre bir yere çekilir, geçişler kendiliğinden akar.
   *  küre: dinlenme hâli · acik: ortası boş halka · suru: iki parmağın arkasından akan sürü · yumruk: hızlı dönen parlak girdap · uclu: yukarıdan inen ışık yağmuru */
  #ucur(dt) {
    const W = this.#W, H = this.#H, m = this.#m, mod = this.nokta && this.isaret !== 'yumruk' && this.isaret !== 'uclu' ? 'suru' : this.isaret, R = this.#yaricap * (1 - .2 * this.#tt), dal = this.#dal, cx = this.#x + this.#ox, cy = this.#y + this.#oy, iz = this.#iz; if (!dt) return;
    if (!this.#ben) { this.#ben = true; const r = Math.random; for (const n of this.#nk) { const [X, Y, on] = this.#kureYer(n, R * 1.18, 0); Object.assign(n, { X: cx + X, Y: cy + Y, vx: 0, vy: 0, on, f: r() * 6.283, h: r(), k: r(), d: r() ** 1.3, rx: r() * W }); } }
    const e = (v, h, q) => v + (h - v) * (1 - Math.exp(-dt * q)); this.#iplik = e(this.#iplik, mod === 'suru' || mod === 'yumruk' || mod === 'uclu' ? 1 : 0, 6); this.#hal = e(this.#hal, mod === 'acik' ? 1 : 0, 5); this.#parlak = e(this.#parlak, mod === 'yumruk' ? 1 : mod === 'uclu' ? .8 : mod === 'suru' ? .25 : 0, 4); this.#yag = e(this.#yag, mod === 'uclu' ? 1 : 0, 5);
    // Sürü: parmağın son 1,2 saniyelik yolu; her nokta yolun başka bir yerini izler
    const yol = Array.from({ length: 25 }, (_, i) => { const z = m - i * .05; let k = iz.length - 1; while (k > 0 && iz[k][0] > z) k--; return iz[k]; });
    for (const n of this.#nk) {
      if (mod === 'uclu') { const hz = H * (.45 + 1.1 * n.k); n.vy += (hz - n.vy) * Math.min(1, dt * 3); n.vx *= Math.exp(-dt * 3); n.X += n.vx * dt; n.Y += n.vy * dt; n.on = n.k; if (n.Y > H + 90) { n.Y = -20 - Math.random() * H * .5; n.X = n.rx = Math.random() * W; n.vx = 0; } continue; }
      let tx, ty, k;
      if (mod === 'acik') { const a = n.f + m * .22, r = R * (.42 + .72 * Math.sqrt(n.h)); tx = cx + Math.cos(a) * r; ty = cy + Math.sin(a) * r; k = 35 + 60 * n.k; n.on = .75; }
      else if (mod === 'yumruk') { const q = Math.sqrt(n.h), a = n.f + m * (4.6 - 1.8 * q), r = R * .8 * q; tx = cx + Math.cos(a) * r; ty = cy + Math.sin(a) * r; k = 45 + 90 * n.k; n.on = .9; }
      else if (mod === 'suru') { const [, x, y] = yol[Math.floor(n.d * 24)], a = n.f + m * (1.5 + 1.6 * n.k), r = R * (.08 + .42 * n.h) * (1 + .3 * Math.sin(m * 1.9 + n.f * 3)); tx = x + Math.cos(a) * r; ty = y + Math.sin(a) * r * .75; k = 16 + 50 * n.k; n.on = .8; }
      else { const [X, Y, on] = this.#kureYer(n, R, dal), o = this.#gec[n.gec] || [0, cx, cy]; tx = o[1] + X; ty = o[2] + Y; k = 90 + 110 * n.k; n.on += (on - n.on) * Math.min(1, dt * 6); }
      const s = 2 * Math.sqrt(k) * (mod === 'suru' ? .62 : .85), b = 1 + s * dt + k * dt * dt; n.vx = (n.vx + k * (tx - n.X) * dt) / b; n.vy = (n.vy + k * (ty - n.Y) * dt) / b; n.X += n.vx * dt; n.Y += n.vy * dt;
    }
  }
  /** Kendi hızı olan noktalar: yavaşken nokta, hızlanınca gidiş yönünde ince çizgi. Başlayınca bulundukları yerden ışığa girerler. */
  #kendiCiz(c, t, x, y, kay, uzun, r, gel) {
    const yag = this.#yag, esik = 260 - 215 * this.#iplik, cx = this.#x + this.#ox, cy = this.#y + this.#oy, par = this.#parlak, yol = new Map(); let giren = 0;
    for (const n of this.#nk) {
      const v = Math.max(0, (t - n.g) / uzun); if (v >= 1) { giren++; continue; } const w = v * v * v, b = 1.6 * w, cb = Math.cos(b) * (1 - w), sb = Math.sin(b) * (1 - w), X0 = n.X - x, Y0 = n.Y + kay - y, X = X0 * cb - Y0 * sb, Y = X0 * sb + Y0 * cb;
      let dx, dy; if (v > .25) { const z = Math.min(.5 * v, 70 / (Math.hypot(X, Y) + 1)); dx = X * z; dy = Y * z; }
      else { const h = Math.hypot(n.vx, n.vy) || 1, l = Math.min(18 + yag * 60 * n.k * n.k, Math.max(0, h - esik) * (.03 + .05 * yag)); dx = -n.vx / h * l; dy = -n.vy / h * l; if (this.#hal > .02) { const a = n.X - cx, q = n.Y - cy, u = 6.5 * this.#hal / (Math.hypot(a, q) || 1); dx += a * u; dy += q * u; } }
      const ad = n.renk + (n.on > .72 ? 2 : n.on > .4 ? 1 : 0); let p = yol.get(ad); if (!p) yol.set(ad, p = { renk: n.renk, a: n.on > .72 ? 1 : n.on > .4 ? .75 : .5, y: new Path2D(), n: new Path2D() });
      if (dx * dx + dy * dy > 2) { p.y.moveTo(x + X, y + Y); p.y.lineTo(x + X + dx, y + Y + dy); if (yag > .3 && n.k > .55) { const g = 1 + 1.6 * n.k; p.n.rect(x + X - g / 2, y + Y - g / 2, g, g); } } else p.n.rect(x + X, y + Y, r, r);
    }
    c.lineCap = this.#sade ? 'butt' : 'round'; for (const p of yol.values()) { c.fillStyle = c.strokeStyle = p.renk; if (par > .05 && this.#sade < 2) { c.globalAlpha = gel * p.a * .2 * par; c.lineWidth = 5; c.stroke(p.y); } c.globalAlpha = gel * p.a; c.lineWidth = r * (1 + .25 * par); c.stroke(p.y); c.fill(p.n); }
    if (yag > .02) { const k = Math.min(this.#W * .17, 230), h = this.#H * .075; c.strokeStyle = '#ffe9b8'; for (const [g, a] of [[9, .12], [4, .3], [1.6, .95]]) { c.globalAlpha = a * yag * gel; c.lineWidth = g; c.beginPath(); c.ellipse(this.#W / 2, h, k, k * .2, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(this.#W / 2, h, k * .78, k * .15, 0, 0, 7); c.stroke(); } }
    c.globalAlpha = 1; return giren;
  }
  /** Noktalı küre ve ortasındaki beyaz ışık. Işık, içine giren noktalarla büyür; sonunda parlayıp dağılır. */
  #kure(c, t) {
    const G = GirisEfekti, x = this.#x, vur = Math.exp(-(this.#m * 2.2 % 1) * 4) * this.#rok, y = this.#y - vur * this.#yaricap * .16, m = this.#m, R = this.#yaricap * (1 - .2 * this.#tt) * (1 + .3 * vur), r = this.#W < 700 ? 1.1 : 1.3, gel = .7 + .3 * this.#yumusak(t / .5), son = Math.max(0, t - G.TOPLAN); const uzun = .45 + .25 * Math.min(1, Math.hypot(this.#ox, this.#oy) / 300); let giren = 0, son1 = ''; const dal = this.#dal;
    if (this.#ben) giren = this.#kendiCiz(c, t, x, y, y - this.#y, uzun, r, gel);
    else for (const n of this.#nk) {
      const v = Math.max(0, (t - n.g) / uzun); if (v >= 1) { giren++; continue; } const w = v * v * v, [X, Y, on] = this.#kureYer(n, R * (1.25 - .25 * gel), dal), b = 1.6 * w, cb = Math.cos(b) * (1 - w), sb = Math.sin(b) * (1 - w), px = X * cb - Y * sb, py = X * sb + Y * cb;
      c.globalAlpha = gel * (.4 + .6 * on); if (n.renk !== son1) c.fillStyle = c.strokeStyle = son1 = n.renk;   // nokta boyu ana sayfadaki küreyle aynı
      if (v > .25) { const z = 1 + .5 * v; c.lineWidth = r; c.beginPath(); c.moveTo(x + px, y + py); c.lineTo(x + px * z, y + py * z); c.stroke(); } else c.fillRect(x + px, y + py, r, r);
    }
    const dol = this.#nk.length ? giren / this.#nk.length : Math.max(0, Math.min(1, (t - G.TOPLAN + .5) / .4)), pat = Math.max(0, 1 - Math.abs(t - G.TOPLAN) / .28), sol = 1 - Math.max(0, Math.min(1, (t - this.#son) / G.CIKIS)); if (sol <= 0) return;   // ışık sayfa kurulurken yanar, iş bitince söner
    const b = R * (.42 + .5 * dol * Math.max(0, 1 - son / .7) + .55 * pat + .25 * vur + .16 * this.#tt) * gel * (1 + .05 * Math.sin(m * 9)) * (.4 + .6 * sol), g = b * 1.25; c.globalAlpha = gel * sol; c.drawImage(G.#parla('#ffffff'), x - b, y - b, b * 2, b * 2);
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
    const G = GirisEfekti; if (dt) this.#ilerle(dt); if (this.#son === Infinity && (!dt || this.t >= G.TOPLAN - .15)) this.#planla();
    const t = this.t = this.t || G.TOPLAN + (this.#son - G.TOPLAN) * .5, kap = 1 - Math.max(0, Math.min(1, (t - this.#son) / .5)); const y0 = z || c, sol = z ? 1 : kap; c.save(); if (!this.#uzay) { this.#uzayKur(); z?.drawImage(this.#uzay, 0, 0, W, H); } if (!z) { c.globalAlpha = kap; c.drawImage(this.#uzay, 0, 0, W, H); }
    const yan = z ? Math.max(0, Math.min(1, (G.TOPLAN - t) / .3)) : kap; if (yan) for (const y of this.#yildiz) { c.globalAlpha = yan * Math.max(0, .15 + .4 * Math.sin(this.#m * y.h + y.f)); c.fillStyle = y.renk; c.beginPath(); c.arc(y.x, y.y, y.b, 0, 7); c.fill(); }
    // Kurulan parçanın yeri açılır; kutusu açılmış ama sırası gelmemiş parça örtülü kalır
    for (const q of this.#p) {
      const u = Math.max(0, Math.min(1, (t - q.dol) / (q.bit - q.dol)));
      if (z) { const ust = this.#p[q.ust], hal = t >= q.dol ? u < 1 ? 2 : 3 : ust && t >= ust.dol ? 1 : 0; q.kir = hal === 2 || hal !== (q.hal || 0) || !!(hal && ust?.kir); q.hal = hal; if (!q.kir) continue; }   // değişmeyen parça yeniden boyanmaz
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

/** Efekti iki tuvale çizer: arka = uzay ve sayfada açılan yerler, on = ışıklar. Sayfaya dokunmaz; aynı sınıf arka çekirdekte de ana çekirdekte de çalışır.
 *  Gelen: kur, durum, basla, parcalar, son · Giden: ilk (ilk kare çizildi), olc (parçaları ölç), sol (zemin solsun), bitti, sade (yeni düzey) */
class GirisCizici {
  static #DUZEY = [1.5, 1.1, .8];   // çözünürlük üst sınırı
  #E; #a; #o; #yolla; #k = null; #e = null; #raf = 0; #once = 0; #ort = .033; #say = 0; #parca = null; #soruldu = false; #soldu = false; #bitti = false;
  constructor(Efekt, arka, on, yolla) { this.#E = Efekt; this.#a = arka; this.#o = on; this.#yolla = yolla; }
  static #sonra(f) { return typeof requestAnimationFrame === 'function' ? requestAnimationFrame(f) : setTimeout(() => f(performance.now()), 16); }
  al(m) {
    if (m.kur) { const k = this.#k = m.kur; this.#a.width = k.W; this.#a.height = k.H; this.#boyut(); this.#e = new this.#E({ W: k.W, H: k.H, parcalar: () => this.#parca || [] }); this.#e.bekle = k.bekle; this.#e.sade = k.sade; if (k.kisa) this.#e.noktasiz(); if (!this.#raf) this.#raf = GirisCizici.#sonra(this.#kare); }
    if (m.durum && this.#e) Object.assign(this.#e, m.durum);
    if (m.basla) { this.#k.bekle = false; this.#e.basla(); }
    if (m.parcalar) this.#parca = m.parcalar;
    if (m.son) this.#bitti = true;
  }
  #boyut() { const k = this.#k, d = this.d = Math.min(GirisCizici.#DUZEY[k.sade], k.d); this.#o.width = Math.round(k.W * d); this.#o.height = Math.round(k.H * d); }
  #kare = z => { try { this.#ciz(z); } catch (h) { this.#bitti = true; this.#yolla({ hata: String(h) }); } };
  #ciz(z) {
    if (this.#bitti) return; this.#raf = GirisCizici.#sonra(this.#kare); const k = this.#k, e = this.#e;
    if ((k.bekle || k.sade) && z - this.#once < 30) return;   // beklerken ve yavaş cihazda saniyede en çok 30 kare
    const gec = (z - this.#once) / 1000, dt = this.#once ? Math.min(.1, gec) * (k.kisa ? 2.7 : 1) : .001; this.#once = z;
    if (e.t >= this.#E.TOPLAN - .7 && !this.#soruldu) { this.#soruldu = true; this.#yolla({ olc: 1 }); }
    if (!this.#parca && !e.kuruldu && e.t + dt >= this.#E.TOPLAN - .15) return;   // parçalar ölçülene kadar bekler
    const c = this.#o.getContext('2d'), a = this.#a.getContext('2d'); c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, k.W, k.H); e.ciz(c, k.W, k.H, dt, a);
    if (!this.#say++) this.#yolla({ ilk: 1 });
    if (e.soluyor && !this.#soldu) { this.#soldu = true; this.#yolla({ sol: 1 }); }
    if (e.bitti) { this.#bitti = true; return this.#yolla({ bitti: 1 }); }
    // Cihaz yetişemiyorsa (saniyede 22 karenin altı) bir düzey sadeleşir
    if (this.#say > 4 && gec < .5) { this.#ort += (gec - this.#ort) * .15; if (this.#ort > .045 && k.sade < 2) { e.sade = ++k.sade; this.#ort = .033; this.#say = 1; this.#boyut(); this.#yolla({ sade: k.sade }); } }
  }
}

/** Şifreden sonra bütün ekranda bir kez oynar.
 *  bekle: program ilk açıldığında küre döner ve bekler; ekrana dokununca, tuşa basınca ya da el yumruk yapılıp açılınca sayfa kurulur.
 *  Kurulurken yeniden dokununca ya da tuşa basınca hemen biter.
 *  kisa: bölüm geçişi; noktasız ve hızlı oynar: ışıklar doğrudan ortadaki yıldızdan çıkıp sayfayı kurar (yaklaşık 2 sn). */
class GirisSahnesi {
  static #acik = null; static #ilk = true; static #isci; static #sade = 0;
  static get acik() { return !!this.#acik; }
  /** Arka çekirdek bir kez açılır, sonraki geçişlerde yeniden kullanılır. */
  static #arka() {
    if (this.#isci !== undefined) return this.#isci; this.#isci = null; if (typeof Worker !== 'function' || typeof OffscreenCanvas !== 'function' || !HTMLCanvasElement.prototype.transferControlToOffscreen) return null;
    try {
      const adres = URL.createObjectURL(new Blob([`const E = (${GirisEfekti.toString()}), C = (${GirisCizici.toString()}); let c = null, no = 0; onmessage = e => { const m = e.data; if (m.arka) { c?.al({ son: 1 }); const n = no = m.no; c = new C(E, m.arka, m.on, y => postMessage({ ...y, no: n })); } if (m.no === no) c?.al(m); };`], { type: 'text/javascript' }));
      this.#isci = new Worker(adres); this.#isci.onerror = () => { this.#isci?.terminate(); this.#isci = null; this.#acik?.#oneAl(); }; this.#isci.onmessage = e => { URL.revokeObjectURL(adres); if (e.data.no === this.#no) this.#acik?.#gelen(e.data); };
    } catch (h) { this.#isci = null; }
    return this.#isci;
  }
  static #no = 0;
  static oynat(kisa = false, bekle = !kisa && this.#ilk) {
    if (document.hidden || document.querySelector('dialog[open]')) return false;
    this.#acik?.bitir(true); this.#ilk = false; this.#acik = new GirisSahnesi(kisa, bekle); return true;
  }
  #el; #cizici = null; #hazir = false; #durum = {}; #bitti = false; #bekci = 0; #zaman; #kes = new AbortController(); #kisa; #en = innerWidth; #boy = innerHeight; #bekle; #dogum = performance.now(); #el2 = null;
  constructor(kisa, bekle) {
    this.#kisa = kisa; this.#bekle = bekle;
    const d = this.#el = document.createElement('div'); d.className = 'giris-efekti ge-kapali no-print' + (kisa ? ' ge-kisa' : '');
    d.innerHTML = '<canvas aria-hidden="true"></canvas><canvas aria-hidden="true"></canvas>';
    if (bekle) d.insertAdjacentHTML('beforeend', '<p class="ge-ipucu" role="status"></p>');
    document.body.append(d); const b = e => this.#bekle ? this.#basla(e) : this.bitir(), o = { signal: this.#kes.signal };
    addEventListener('keydown', e => { if (!$('#kilit').hidden) return this.bitir(true); if (e.key === 'Enter' || e.key === ' ') e.preventDefault(); b(e); }, o);   // odaktaki düğmeye yeniden basılmış sayılmasın
    addEventListener('wheel', () => { if (!this.#bekle) b(); }, { ...o, passive: true });
    addEventListener('resize', () => { if (this.#bekle) { if (innerWidth !== this.#en || Math.abs(innerHeight - this.#boy) > 120) this.#kur(); this.#en = innerWidth; } else if (innerWidth !== this.#en) b(); }, o);   // telefonda adres çubuğunun açılıp kapanması efekti bitirmez
    d.addEventListener('click', e => { b(e); if (kisa) document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest('#moduller [data-modul]')).find(Boolean)?.click(); }, o);   // efekt oynarken başka bölüme basılırsa doğrudan oraya geçilir
    d.addEventListener('touchmove', () => { if (!this.#bekle) b(); }, { ...o, passive: true });
    if (bekle) { this.#kamera(); document.addEventListener('visibilitychange', () => { if (!this.#bekle) return; if (document.hidden) { this.#el2?.kapat(); this.#el2 = null; } else this.#kamera(); }, o); } else this.#emniyet();
    this.#baslat();
  }
  #emniyet() { this.#zaman = setTimeout(() => this.bitir(true), 12000); }   // ne olursa olsun sayfa açılır
  #ipucu(y) { const p = this.#el.querySelector('.ge-ipucu'); if (p) p.textContent = y; }
  /** Beklerken, ayarı açıksa kamera el hareketini izler. Kamera açılamazsa giriş dokunarak başlar. */
  #kamera() {
    const DOKUN = 'Başlamak için ekrana dokunun'; if (!S.ayarlar.elTakibi || typeof ElTakibi === 'undefined' || !ElTakibi.var) return this.#ipucu(DOKUN);
    this.#ipucu('Kamera açılıyor…'); this.#el2?.kapat();
    this.#el2 = new ElTakibi({
      yer: (k, n) => { const px = q => q && [q[0] * innerWidth, q[1] * innerHeight]; this.#yaz({ hedef: px(k), nokta: px(n) }); },
      isaret: (ad, tut) => { this.#yaz({ isaret: ad, tut }); },
      basla: () => this.#basla(),
      durum: (d, metin) => this.#ipucu(d === 'hazir' ? 'Bitişik iki parmak noktaları sürü gibi uçurur, açık el halka, yumruk girdap yapar; baş, işaret ve küçük parmak açıkken yağmur yağar.\nBaşlamak için yumruğunuzu açın ya da ekrana dokunun.' : `${metin} ${DOKUN}.`),
    });
  }
  #basla(e) {
    if (!this.#bekle || !this.#hazir || e?.repeat || e?.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'AltGraph'].includes(e.key) || e && performance.now() - this.#dogum < 350) return;   // şifredeki Enter tuşu girişi başlatmaz
    this.#bekle = false; this.#el2?.kapat(); this.#el2 = null; this.#yolla({ basla: 1 }); this.#el.querySelector('.ge-ipucu')?.remove(); this.#emniyet();
  }
  /** Çizim arka çekirdekte başlar; orası çalışmazsa ana çekirdekte sürer. */
  #baslat() {
    const w = GirisSahnesi.#arka(), [a, o] = this.#el.querySelectorAll('canvas'); if (!w) return this.#oneAl();
    try { const x = a.transferControlToOffscreen(), y = o.transferControlToOffscreen(), no = ++GirisSahnesi.#no; this.#cizici = m => w.postMessage({ ...m, no }); w.postMessage({ no, arka: x, on: y }, [x, y]); this.#el.dataset.arka = '1'; this.#kur(); this.#bekci = setTimeout(() => { if (!this.#hazir) this.#oneAl(); }, 2500); } catch (h) { this.#oneAl(); }
  }
  #oneAl() {
    if (this.#bitti) return; clearTimeout(this.#bekci); this.#yolla({ son: 1 }); delete this.#el.dataset.arka; GirisSahnesi.#no++; const l = [...this.#el.querySelectorAll('canvas')].map(x => { const y = document.createElement('canvas'); y.setAttribute('aria-hidden', 'true'); x.replaceWith(y); return y; });
    const c = new GirisCizici(GirisEfekti, l[0], l[1], m => this.#gelen(m)); this.#cizici = m => c.al(m); this.#kur(); if (!this.#bekle && !this.#kisa) this.#yolla({ basla: 1 });
  }
  #yolla(m) { this.#cizici?.(m); }
  #kur() { this.#yolla({ kur: { W: innerWidth, H: innerHeight, d: devicePixelRatio || 1, bekle: this.#bekle, kisa: this.#kisa, sade: GirisSahnesi.#sade }, durum: this.#durum }); }
  #yaz(d) { Object.assign(this.#durum, d); this.#yolla({ durum: d }); }
  #gelen(m) {
    if (this.#bitti) return;
    if (document.querySelector('dialog[open]') || !document.querySelector('#kilit')?.hidden) return this.bitir(true);
    if (m.hata) return this.#el.dataset.arka ? this.#oneAl() : this.bitir(true);   // çizim hatası sayfayı kapalı bırakmaz
    if (m.ilk) { this.#hazir = true; clearTimeout(this.#bekci); setTimeout(() => this.#el.classList.remove('ge-kapali'), 60); }
    if (m.sade) GirisSahnesi.#sade = m.sade;   // bir sonraki geçiş doğrudan bu düzeyde başlar
    if (m.olc) this.#yolla({ parcalar: GirisEfekti.topla(document.body, { left: 0, top: 0, right: innerWidth, bottom: innerHeight }, innerWidth < 700 ? 60 : 120) });
    if (m.sol) this.#el.classList.add('ge-sol');
    if (m.bitti) this.bitir();
  }
  bitir(hemen) {
    if (this.#bitti && !hemen) return; this.#bitti = true; this.#bekle = false; this.#el2?.kapat(); this.#el2 = null; clearTimeout(this.#zaman); clearTimeout(this.#bekci); this.#yolla({ son: 1 }); this.#kes.abort(); GirisSahnesi.#acik = null;
    if (hemen) return this.#el.remove(); this.#el.classList.add('ge-son'); setTimeout(() => this.#el.remove(), 260);
  }
}
