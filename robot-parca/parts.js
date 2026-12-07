// RoboParça Atölyesi — standart parça kütüphanesi
// Bütün parçalar aynı ızgara standardını kullanır:
//   • Delik aralığı 10 mm, delikler M3 vida için Ø3,4 mm
//   • Plaka/kiriş kalınlığı varsayılan 4 mm, kiriş genişliği 10 mm
//   • Mil Ø8 mm (608 rulman), step motor mili Ø5 mm (D kesitli)
// Her parça baskı yönünde üretilir: tabla z = 0'da, Bambu Lab P2S hacmi 256×256×256 mm.

export const STD = { P: 10, M3: 3.4, T: 4, YATAK: 256 };

export const KATEGORI = {
  yapi:   { ad: 'Yapı',          renk: '#2f6fd6' },
  hareket:{ ad: 'Hareket',       renk: '#e8731a' },
  robot:  { ad: 'Robot',         renk: '#c8324e' },
  drone:  { ad: 'Drone',         renk: '#7a4fd0' },
  scara:  { ad: 'SCARA kol', renk: '#0f8a8a' },
  hazir:  { ad: 'Hazır parça (satın alınır)', renk: '#8b939c' },
};

export function createParts(W) {
  const M = W.Manifold, C = W.CrossSection;
  const D2R = Math.PI / 180;
  const seg = r => Math.max(20, Math.min(96, Math.round(r * 5)));
  const circ = (r, x = 0, y = 0) => C.circle(r, seg(r)).translate([x, y]);
  const rect = (x0, y0, x1, y1) => C.square([x1 - x0, y1 - y0]).translate([x0, y0]);
  const rrect = (x0, y0, x1, y1, r) => {
    r = Math.min(r, (x1 - x0) / 2 - 0.01, (y1 - y0) / 2 - 0.01);
    return C.hull([circ(r, x0 + r, y0 + r), circ(r, x1 - r, y0 + r), circ(r, x1 - r, y1 - r), circ(r, x0 + r, y1 - r)]);
  };
  const cu = a => a.length === 1 ? a[0] : C.union(a);
  const mu = a => a.length === 1 ? a[0] : M.union(a);
  const ext = (cs, h) => M.extrude(cs, h);
  const cyl = (r, h, x = 0, y = 0, z = 0, r2) => M.cylinder(h, r, r2 ?? r, seg(Math.max(r, r2 ?? r))).translate([x, y, z]);
  const minus2 = (cs, holes) => holes.length ? cs.subtract(cu(holes)) : cs;
  const minus3 = (m, cuts) => cuts.length ? m.subtract(mu(cuts)) : m;
  const m3 = (x, y) => circ(STD.M3 / 2, x, y);
  // yatay delik (x ekseni boyunca), merkez (y,z)
  const holeX = (r, y, z, x0 = -200, len = 400) => cyl(r, len).rotate([0, 90, 0]).translate([x0, y, z]);
  const holeY = (r, x, z, y0 = -200, len = 400) => cyl(r, len).rotate([-90, 0, 0]).translate([x, y0, z]);
  const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];

  // ---------- Evolvent dişli profili ----------
  function gearPts(z, m, bosluk = 0.15) {
    const a = 20 * D2R, rp = m * z / 2, rb = rp * Math.cos(a), ra = rp + m, rf = Math.max(rp - 1.25 * m, 1);
    const inv = t => Math.tan(t) - t;
    const half = Math.PI / (2 * z) + inv(a) - bosluk / (2 * rp);
    const th = r => Math.max(0.004, half - inv(Math.acos(Math.min(1, rb / r))));
    const r0 = Math.max(rb, rf), N = 7, fl = [];
    for (let i = 0; i <= N; i++) { const r = r0 + (ra - r0) * i / N; fl.push([r, th(r)]); }
    const pts = [];
    for (let k = 0; k < z; k++) {
      const f = k * 2 * Math.PI / z;
      if (rf < rb) pts.push(polar(rf, f - half));
      for (const [r, t] of fl) pts.push(polar(r, f - t));
      for (let i = fl.length - 1; i >= 0; i--) pts.push(polar(fl[i][0], f + fl[i][1]));
      if (rf < rb) pts.push(polar(rf, f + half));
    }
    return { pts, rp, ra, rf };
  }

  // ---------- Mil delikleri ----------
  const BORE = [
    ['y8', 'Ø8 mm yuvarlak (608 mil)'],
    ['d5', 'Ø5 mm D kesitli (step motor)'],
    ['m3', 'Ø3,4 mm (M3 vida)'],
    ['servo', 'Servo kolu (Ø9 + 4×Ø2,2)'],
  ];
  function boreCS(tip) {
    if (tip === 'y8') return [circ(4.15)];
    if (tip === 'd5') return [circ(2.6).intersect(rect(-3, -3, 2.05, 3))];
    if (tip === 'm3') return [m3(0, 0)];
    if (tip === 'servo') {
      const a = [circ(4.6)];
      for (let i = 0; i < 4; i++) a.push(circ(1.1, ...polar(7, (45 + 90 * i) * D2R)));
      return a;
    }
    return [];
  }
  const gridHoles4 = () => [m3(10, 0), m3(-10, 0), m3(0, 10), m3(0, -10)];

  // ---------- Hazır parçalar için servo ölçüleri ----------
  const SERVO = {
    MG996R: { L: 40.7, W: 19.7, Halt: 28.5, Hust: 9, delik: 49.5, dr: 2.25, ofs: 10.2, sira: 2 },
    SG90:   { L: 22.8, W: 12.6, Halt: 16.5, Hust: 6.5, delik: 27.8, dr: 1.1, ofs: 5.9, sira: 1 },
  };
  const SERVO_SEC = [['MG996R', 'MG996R (büyük, metal dişli)'], ['SG90', 'SG90 (mini)']];

  const P = [];
  const def = d => P.push(d);

  // ================= YAPI =================
  def({
    id: 'kiris', ad: 'Delikli kiriş', kat: 'yapi',
    acik: 'Her 10 mm’de bir M3 delikli düz kiriş. Bütün sistemin temel taşı.',
    params: [
      { k: 'n', ad: 'Delik sayısı', min: 2, max: 25, adim: 1, v: 5 },
      { k: 't', ad: 'Kalınlık', min: 3, max: 10, adim: 1, v: 4, b: 'mm' },
      { k: 'yarik', ad: 'Ortada kanal (ayarlı bağlantı)', bool: true, v: false },
    ],
    build: p => {
      const L = (p.n - 1) * 10;
      let s = C.hull([circ(5, 0, 0), circ(5, L, 0)]);
      const h = [];
      if (p.yarik && p.n >= 4) {
        for (const x of [0, L]) h.push(m3(x, 0));
        h.push(C.hull([circ(1.7, 10, 0), circ(1.7, L - 10, 0)]));
      } else for (let i = 0; i < p.n; i++) h.push(m3(i * 10, 0));
      return ext(minus2(s, h), p.t);
    },
  });

  def({
    id: 'plaka', ad: 'Delikli plaka', kat: 'yapi',
    acik: 'Izgara delikli taban plakası. Gövde, şase ve tabla için.',
    params: [
      { k: 'nx', ad: 'Delik sayısı (X)', min: 2, max: 25, adim: 1, v: 7 },
      { k: 'ny', ad: 'Delik sayısı (Y)', min: 2, max: 25, adim: 1, v: 5 },
      { k: 't', ad: 'Kalınlık', min: 3, max: 10, adim: 1, v: 4, b: 'mm' },
      { k: 'merkez', ad: 'Ortada büyük delik', sec: [['yok', 'Yok'], ['22', 'Ø22 (608 rulman)'], ['30', 'Ø30 (kablo geçişi)']], v: 'yok' },
    ],
    build: p => {
      const X = (p.nx - 1) * 10, Y = (p.ny - 1) * 10;
      const s = rrect(-5, -5, X + 5, Y + 5, 4);
      const h = [];
      const cx = Math.round(X / 20) * 10, cy = Math.round(Y / 20) * 10;
      const R = p.merkez === 'yok' ? 0 : +p.merkez / 2 + 0.1;
      for (let i = 0; i < p.nx; i++) for (let j = 0; j < p.ny; j++) {
        const x = i * 10, y = j * 10;
        if (R && Math.hypot(x - cx, y - cy) < R + 2.5) continue;
        h.push(m3(x, y));
      }
      if (R) h.push(circ(R, cx, cy));
      return ext(minus2(s, h), p.t);
    },
  });

  def({
    id: 'lkose', ad: 'L köşebent', kat: 'yapi',
    acik: 'İki parçayı 90° birleştirir. Yatay ve dikey kollarda ızgara delikleri vardır.',
    params: [
      { k: 'n', ad: 'Yatay delik sayısı', min: 1, max: 10, adim: 1, v: 2 },
      { k: 'm', ad: 'Dikey delik sayısı', min: 1, max: 10, adim: 1, v: 2 },
      { k: 'g', ad: 'Genişlik (delik sırası)', min: 1, max: 5, adim: 1, v: 1 },
      { k: 't', ad: 'Kalınlık', min: 3, max: 8, adim: 1, v: 4, b: 'mm' },
    ],
    build: p => {
      const t = p.t, Y1 = (p.g - 1) * 10 + 5;
      const yat = M.cube([p.n * 10 + 5, Y1 + 5, t]).translate([0, -5, 0]);
      const dik = M.cube([t, Y1 + 5, p.m * 10 + 5]).translate([0, -5, 0]);
      const kose = ext(C.ofPolygons([[[0, 0], [7, 0], [0, 7]]]), Y1 + 5).rotate([90, 0, 0]).translate([t, Y1, t]);
      const cuts = [];
      for (let j = 0; j < p.g; j++) {
        for (let i = 1; i <= p.n; i++) cuts.push(cyl(1.7, 50, i * 10, j * 10, -10));
        for (let i = 1; i <= p.m; i++) cuts.push(holeX(1.7, j * 10, i * 10, -10, 50));
      }
      return minus3(mu([yat, dik, kose]), cuts);
    },
  });

  def({
    id: 'ara', ad: 'Ara parça / burç', kat: 'yapi',
    acik: 'Parçalar arasında boşluk bırakır, dişlileri hizalar. İçinden vida ya da mil geçer.',
    params: [
      { k: 'd', ad: 'Dış çap', min: 6, max: 40, adim: 1, v: 10, b: 'mm' },
      { k: 'ic', ad: 'İç delik', sec: [['3.4', 'Ø3,4 (M3 vida)'], ['8.2', 'Ø8,2 (mil)'], ['5.2', 'Ø5,2']], v: '3.4' },
      { k: 'h', ad: 'Yükseklik', min: 1, max: 80, adim: 1, v: 10, b: 'mm' },
    ],
    build: p => {
      const ri = +p.ic / 2, ro = Math.max(p.d / 2, ri + 1.2);
      return ext(circ(ro).subtract(circ(ri)), p.h);
    },
  });

  def({
    id: 'rulman_yatak', ad: '608 rulman yatağı', kat: 'yapi',
    acik: '608 rulmanı (22×8×7 mm) sıkı geçme tutar. Yatık tip dikey mil, dik tip yatay mil (torna) içindir.',
    params: [
      { k: 'tip', ad: 'Tip', sec: [['yatay', 'Yatık (mil dikey)'], ['dik', 'Dik (mil yatay)']], v: 'yatay' },
      { k: 'eksen', ad: 'Mil yüksekliği (dik tip)', min: 25, max: 80, adim: 1, v: 40, b: 'mm' },
      { k: 'sik', ad: 'Rulman yuvası çapı', min: 21.8, max: 22.6, adim: 0.05, v: 22.15, b: 'mm' },
    ],
    bilgi: p => p.tip === 'dik' ? 'Dik tipte ayak delikleri ±30 mm’dedir; mil merkezi ayak deliklerinin 5 mm önündedir.' : 'Dört vida deliği ±20 / ±10 mm’de, ızgaraya oturur.',
    build: p => {
      if (p.tip === 'dik') {
        const E = p.eksen;
        const govde = ext(C.hull([rect(-20, 0, 20, 1), circ(16, 0, E)]), 10).rotate([90, 0, 0]).translate([0, 10, 0]);
        const ayak = ext(minus2(cu([rrect(16, 0, 35, 10, 2), rrect(-35, 0, -16, 10, 2)]), [m3(30, 5), m3(-30, 5)]), 4);
        return minus3(govde.add(ayak), [cyl(p.sik / 2, 7.01).rotate([-90, 0, 0]).translate([0, 3, E]), holeY(6.5, 0, E, -1, 12)]);
      }
      const h = 10;
      const s = rrect(-25, -15, 25, 15, 5);
      const blok = ext(minus2(s, [m3(-20, -10), m3(20, -10), m3(-20, 10), m3(20, 10)]), h);
      return blok.subtract(cyl(p.sik / 2, 7.01, 0, 0, h - 7)).subtract(cyl(6.5, h + 2, 0, 0, -1));
    },
  });

  def({
    id: 'nema_plaka', ad: 'NEMA 17 motor plakası', kat: 'yapi',
    acik: 'Step motoru dik tutar (31 mm kare delikler, Ø23 merkez). Ayaktaki delikler ızgaraya oturur.',
    params: [
      { k: 'eksen', ad: 'Mil yüksekliği', min: 25, max: 80, adim: 1, v: 40, b: 'mm' },
      { k: 't', ad: 'Kalınlık', min: 4, max: 8, adim: 1, v: 5, b: 'mm' },
    ],
    build: p => {
      const t = p.t, E = p.eksen;
      const dik = M.cube([44, t, E + 22]).translate([-22, 0, 0]);
      const ayak = M.cube([44, 26, t]).translate([-22, 0, 0]);
      const kose = x => ext(C.ofPolygons([[[t, t], [24, t], [t, Math.min(E, 30)]]]), 4).rotate([90, 0, 90]).translate([x, 0, 0]);
      const cuts = [holeY(11.6, 0, E, -1, t + 2)];
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) cuts.push(holeY(1.7, 15.5 * sx, E + 15.5 * sz, -1, t + 2));
      for (const x of [-10, 10]) for (const y of [10, 20]) cuts.push(cyl(1.7, 20, x, y, -5));
      return minus3(mu([dik, ayak, kose(-22), kose(18)]), cuts);
    },
  });

  // ================= HAREKET =================
  def({
    id: 'disli', ad: 'Düz dişli', kat: 'hareket',
    acik: 'Evolvent profilli düz dişli (20° basınç açısı). Aynı modüllü iki dişli birbirine geçer.',
    params: [
      { k: 'z', ad: 'Diş sayısı', min: 8, max: 100, adim: 1, v: 20 },
      { k: 'm', ad: 'Modül', sec: [['1', '1'], ['1.5', '1,5'], ['2', '2 (önerilen)'], ['2.5', '2,5'], ['3', '3']], v: '2' },
      { k: 't', ad: 'Kalınlık', min: 3, max: 30, adim: 1, v: 6, b: 'mm' },
      { k: 'delik', ad: 'Mil deliği', sec: BORE, v: 'y8' },
      { k: 'gobek', ad: 'Göbek + M3 sıkma vidası', bool: true, v: true },
      { k: 'izgara', ad: 'Izgara delikleri (±10 mm)', bool: true, v: true },
    ],
    bilgi: p => {
      const m = +p.m, d = m * p.z;
      return `Bölüm dairesi Ø${fmt(d)} mm · Dış çap Ø${fmt(d + 2 * m)} mm · İki dişlinin eksen uzaklığı = modül × (z₁ + z₂) ÷ 2. Izgaraya oturması için (z₁ + z₂) × ${fmt(m)} ÷ 2 değeri 10’un katı olmalı.`;
    },
    build: p => {
      const m = +p.m, g = gearPts(p.z, m);
      let cs = C.ofPolygons([g.pts]);
      const h = boreCS(p.delik);
      if (p.izgara && g.rf > 14) h.push(...gridHoles4());
      if (g.rf > 30) {
        const rr = (g.rf + 16) / 2, hr = Math.min((g.rf - 16) / 2 - 2.5, 10);
        if (hr > 2.5) for (let i = 0; i < 6; i++) h.push(circ(hr, ...polar(rr, (30 + i * 60) * D2R)));
      }
      let m3d = ext(cs, p.t);
      const cuts = [];
      if (p.gobek && g.rf > 9) {
        const hh = 7, R = Math.min(8, g.rf - 2);
        m3d = m3d.add(cyl(R, hh, 0, 0, p.t - 0.01));
        cuts.push(holeX(1.4, 0, p.t + hh / 2, 0, 20));
      }
      for (const c of h) cuts.push(ext(c, 400).translate([0, 0, -100]));
      return minus3(m3d, cuts);
    },
  });

  def({
    id: 'kremayer', ad: 'Kremayer (düz dişli çubuk)', kat: 'hareket',
    acik: 'Dönme hareketini doğrusal harekete çevirir. Aynı modüllü dişliyle çalışır.',
    params: [
      { k: 'n', ad: 'Diş sayısı', min: 5, max: 70, adim: 1, v: 20 },
      { k: 'm', ad: 'Modül', sec: [['1', '1'], ['1.5', '1,5'], ['2', '2'], ['2.5', '2,5'], ['3', '3']], v: '2' },
      { k: 't', ad: 'Kalınlık', min: 3, max: 20, adim: 1, v: 6, b: 'mm' },
      { k: 'h', ad: 'Gövde yüksekliği', min: 6, max: 20, adim: 1, v: 10, b: 'mm' },
    ],
    build: p => {
      const m = +p.m, pi = Math.PI * m, L = p.n * pi, ta = Math.tan(20 * D2R);
      const ded = 1.25 * m, add = m, alt = -ded - p.h;
      const pts = [[0, alt], [L, alt], [L, -ded]];
      for (let i = p.n - 1; i >= 0; i--) {
        const c = i * pi + pi / 2, w = pi / 4 - 0.08; // diş yarı kalınlığı bölüm çizgisinde
        pts.push([c + w + ded * ta, -ded], [c + w - add * ta, add], [c - w + add * ta, add], [c - w - ded * ta, -ded]);
      }
      pts.push([0, -ded]);
      let cs = C.ofPolygons([pts]);
      const h = [];
      for (let x = 5; x <= L - 4; x += 10) h.push(m3(x, alt + p.h / 2));
      return ext(minus2(cs, h), p.t);
    },
  });

  def({
    id: 'tekerlek', ad: 'Tekerlek', kat: 'hareket',
    acik: 'O-ring lastik kanallı tekerlek. Göbeği mil, step motor ya da servo koluna uyar.',
    params: [
      { k: 'd', ad: 'Çap', min: 30, max: 200, adim: 1, v: 65, b: 'mm' },
      { k: 'w', ad: 'Genişlik', min: 6, max: 40, adim: 1, v: 12, b: 'mm' },
      { k: 'delik', ad: 'Mil deliği', sec: BORE, v: 'servo' },
      { k: 'oring', ad: 'O-ring kanalı (Ø3 lastik)', bool: true, v: true },
    ],
    build: p => {
      const R = p.d / 2;
      let w = ext(circ(R), p.w);
      const cuts = [];
      for (const c of boreCS(p.delik)) cuts.push(ext(c, 400).translate([0, 0, -100]));
      if (R > 24) for (const c of gridHoles4()) cuts.push(ext(c, 400).translate([0, 0, -100]));
      if (p.oring) cuts.push(M.revolve(circ(1.6, R, p.w / 2), seg(R) * 2));
      if (R > 34) {
        const r1 = 15, r2 = R - 6, rr = (r1 + r2) / 2, hr = Math.min((r2 - r1) / 2, 14);
        for (let i = 0; i < 5; i++) cuts.push(ext(circ(hr, ...polar(rr, (i * 72 + 36) * D2R)), 400).translate([0, 0, -100]));
      }
      return minus3(w, cuts);
    },
  });

  def({
    id: 'mil', ad: 'Mil (basılabilir)', kat: 'hareket',
    acik: 'Hafif yük için basılabilir mil. Ağır yükte metal Ø8 mil kullanın (hazır parçalarda).',
    params: [
      { k: 'd', ad: 'Çap', sec: [['8', 'Ø8 (rulmana)'], ['5', 'Ø5']], v: '8' },
      { k: 'L', ad: 'Uzunluk', min: 10, max: 250, adim: 1, v: 60, b: 'mm' },
      { k: 'duz', ad: 'D kesit (düz yüzey)', bool: true, v: true },
    ],
    build: p => {
      const r = +p.d / 2 - 0.1;
      let cs = circ(r);
      if (p.duz) cs = cs.intersect(rect(-r - 1, -r - 1, r - 0.5, r + 1));
      return ext(cs, p.L);
    },
  });

  def({
    id: 'kaplin', ad: 'Kaplin (mil bağlantısı)', kat: 'hareket',
    acik: 'Step motor milini (Ø5) Ø8 mile bağlar. İki tarafta M3 sıkma vidası.',
    params: [
      { k: 'a', ad: 'Alt delik', sec: [['5', 'Ø5 (motor)'], ['8', 'Ø8']], v: '5' },
      { k: 'b', ad: 'Üst delik', sec: [['8', 'Ø8'], ['5', 'Ø5']], v: '8' },
      { k: 'L', ad: 'Boy', min: 20, max: 40, adim: 1, v: 26, b: 'mm' },
    ],
    build: p => {
      const H = p.L / 2;
      let k = ext(circ(10), p.L);
      return minus3(k, [
        cyl(+p.a / 2 + 0.1, H + 0.5, 0, 0, -0.5), cyl(+p.b / 2 + 0.1, H + 0.5, 0, 0, H),
        holeX(1.3, 0, H / 2, 0, 20), holeX(1.3, 0, H + H / 2, 0, 20),
      ]);
    },
  });

  def({
    id: 'ayna', ad: 'Torna alın plakası', kat: 'hareket',
    acik: 'Torna milinin ucuna takılır; iş parçası vidalarla ya da kanallardan bağlanır.',
    params: [
      { k: 'd', ad: 'Çap', min: 50, max: 160, adim: 1, v: 80, b: 'mm' },
      { k: 't', ad: 'Kalınlık', min: 4, max: 12, adim: 1, v: 6, b: 'mm' },
      { k: 'delik', ad: 'Mil deliği', sec: BORE.slice(0, 2), v: 'y8' },
    ],
    build: p => {
      const R = p.d / 2;
      let a = ext(circ(R), p.t).add(cyl(11, 12, 0, 0, p.t - 0.01));
      const cuts = [holeX(1.4, 0, p.t + 6, 0, 20)];
      for (const c of boreCS(p.delik)) cuts.push(ext(c, 400).translate([0, 0, -100]));
      for (let i = 0; i < 4; i++) {
        const an = (45 + i * 90) * D2R;
        cuts.push(ext(C.hull([circ(1.8, ...polar(16, an)), circ(1.8, ...polar(R - 6, an))]), 400).translate([0, 0, -100]));
      }
      for (const c of gridHoles4()) cuts.push(ext(c, 400).translate([0, 0, -100]));
      return minus3(a, cuts);
    },
  });

  def({
    id: 'punta', ad: 'Torna punta ucu', kat: 'hareket',
    acik: '60° konik uç. Ø8 mile geçer, iş parçasını karşı taraftan merkezler.',
    params: [{ k: 'L', ad: 'Gövde boyu', min: 10, max: 40, adim: 1, v: 18, b: 'mm' }],
    build: p => {
      const g = cyl(9, p.L), uc = cyl(9, 9 / Math.tan(30 * D2R), 0, 0, p.L - 0.01, 0.01);
      return minus3(g.add(uc), [cyl(4.15, p.L - 3, 0, 0, -1), holeX(1.4, 0, p.L / 2, 0, 20)]);
    },
  });

  // ================= ROBOT =================
  def({
    id: 'servo_yuva', ad: 'Servo yuvası', kat: 'robot',
    acik: 'Servoyu dik tutan köprü. Ayaklardaki delikler ızgaraya oturur (servo mili tam merkezde değil, ortadadır).',
    params: [{ k: 'tip', ad: 'Servo', sec: SERVO_SEC, v: 'MG996R' }],
    bilgi: p => `Servo gövdesi yuvanın altına sarkar; üst plakadan servo vidalarıyla tutturulur. Yükseklik ${fmt(SERVO[p.tip].Halt + 4)} mm.`,
    build: p => {
      const s = SERVO[p.tip], t = 4, H = s.Halt + t, hl = s.delik / 2 + 6;
      const ayak = Math.ceil((hl + t + 3.4) / 10) * 10; // ızgara deliği x konumu
      const ust = ext(minus2(rrect(-hl - t, -15, hl + t, 15, 3), [
        rect(-s.L / 2 - 0.3, -s.W / 2 - 0.3, s.L / 2 + 0.3, s.W / 2 + 0.3),
        circ(s.dr, -s.delik / 2, 0), circ(s.dr, s.delik / 2, 0),
        ...(s.sira === 2 ? [circ(s.dr, -s.delik / 2, 5), circ(s.dr, s.delik / 2, 5), circ(s.dr, -s.delik / 2, -5), circ(s.dr, s.delik / 2, -5)] : []),
      ]), t).translate([0, 0, H - t]);
      const duvar = x => M.cube([t, 30, H]).translate([x, -15, 0]);
      const taban = ext(minus2(cu([rrect(hl, -15, ayak + 5, 15, 3), rrect(-ayak - 5, -15, -hl, 15, 3)]),
        [m3(ayak, -10), m3(ayak, 10), m3(-ayak, -10), m3(-ayak, 10)]), t);
      return mu([ust, duvar(hl), duvar(-hl - t), taban]);
    },
  });

  def({
    id: 'servo_braket', ad: 'Servo U braketi (eklem)', kat: 'robot',
    acik: 'Robot kolu eklemi: bir kolu servo diskine, diğer kolu servonun arka pimine oturur. Taban ızgara deliklidir.',
    params: [{ k: 'tip', ad: 'Servo', sec: SERVO_SEC, v: 'MG996R' }, { k: 'h', ad: 'Eklem yüksekliği', min: 20, max: 60, adim: 5, v: 30, b: 'mm' }],
    build: p => {
      const s = SERVO[p.tip], t = 4, ic = s.Halt + s.Hust + 6, X = ic / 2 + t, Wd = 24;
      const taban = M.cube([2 * X, Wd, t]).translate([-X, -Wd / 2, 0]);
      const kol = x => ext(C.hull([rect(-Wd / 2, 0, Wd / 2, 1), circ(Wd / 2, 0, p.h)]), t).rotate([90, 0, 90]).translate([x, 0, 0]);
      let b = mu([taban, kol(X - t), kol(-X)]);
      const cuts = [];
      for (let x = -Math.floor((X - 6) / 10) * 10; x <= X - 6; x += 10) cuts.push(cyl(1.7, 50, x, 0, -10));
      cuts.push(holeX(4.6, 0, p.h, X - t - 1, t + 2), holeX(1.7, 0, p.h, -X - 1, t + 2));
      for (let i = 0; i < 4; i++) { const [yy, zz] = polar(7, (45 + 90 * i) * D2R); cuts.push(holeX(1.1, yy, p.h + zz, X - t - 1, t + 2)); }
      return minus3(b, cuts);
    },
  });

  def({
    id: 'servo_disk', ad: 'Servo bağlantı diski', kat: 'robot',
    acik: 'Yuvarlak servo kolunu ızgara sistemine bağlar: ortada kol yuvası, dışta 4 adet ±10 mm M3 deliği.',
    params: [{ k: 'd', ad: 'Çap', min: 28, max: 50, adim: 1, v: 32, b: 'mm' }, { k: 't', ad: 'Kalınlık', min: 3, max: 8, adim: 1, v: 4, b: 'mm' }],
    build: p => ext(minus2(circ(p.d / 2), [...boreCS('servo'), ...gridHoles4()]), p.t),
  });

  def({
    id: 'bacak', ad: 'Bağlantı kolu / bacak', kat: 'robot',
    acik: 'Uçları delikli kol. Kavis verilirse örümcek ve akrep bacağı olur; sivri uç yere basar.',
    params: [
      { k: 'L', ad: 'Delikler arası uzunluk', min: 20, max: 200, adim: 10, v: 60, b: 'mm' },
      { k: 'w1', ad: 'Başlangıç genişliği', min: 8, max: 24, adim: 1, v: 12, b: 'mm' },
      { k: 'w2', ad: 'Uç genişliği', min: 6, max: 24, adim: 1, v: 10, b: 'mm' },
      { k: 'kavis', ad: 'Kavis açısı (ortadan bükülür)', min: -60, max: 60, adim: 5, v: 0, b: '°' },
      { k: 't', ad: 'Kalınlık', min: 3, max: 10, adim: 1, v: 5, b: 'mm' },
      { k: 'uc', ad: 'Uç biçimi', sec: [['delik', 'Delikli (bağlantı)'], ['sivri', 'Sivri (ayak ucu)']], v: 'delik' },
      { k: 'ara', ad: 'Ara delikler (10 mm)', bool: true, v: true },
    ],
    build: p => {
      const L = p.L, k = p.kavis * D2R, mid = L / 2;
      const B = [mid, 0], E = [mid + mid * Math.cos(k), mid * Math.sin(k)];
      const wm = (p.w1 + p.w2) / 2;
      const ucS = p.uc === 'sivri'
        ? circ(0.8, E[0] + 8 * Math.cos(k), E[1] + 8 * Math.sin(k))
        : circ(p.w2 / 2, ...E);
      let s = cu([C.hull([circ(p.w1 / 2, 0, 0), circ(wm / 2, ...B)]), C.hull([circ(wm / 2, ...B), ucS, circ(p.w2 / 2, ...E)])]);
      const h = [m3(0, 0)];
      if (p.uc !== 'sivri') h.push(m3(...E));
      if (p.ara) {
        for (let x = 10; x < mid - 0.1; x += 10) h.push(m3(x, 0));
        for (let d = 10; d < mid - 4; d += 10) h.push(m3(mid + d * Math.cos(k), d * Math.sin(k)));
      }
      return ext(minus2(s, h), p.t);
    },
  });

  def({
    id: 'kiskac', ad: 'Kıskaç çenesi (dişli)', kat: 'robot',
    acik: 'Dişli kıskaç: bir servo tarafı çene ve bir karşı çene, pim delikleri 20 mm aralıkla takılınca dişleri birbirine geçer.',
    params: [
      { k: 'yon', ad: 'Çene', sec: [['sag', 'Servo tarafı çene'], ['sol', 'Karşı çene']], v: 'sag' },
      { k: 'L', ad: 'Parmak boyu', min: 30, max: 100, adim: 5, v: 50, b: 'mm' },
      { k: 't', ad: 'Kalınlık', min: 4, max: 10, adim: 1, v: 6, b: 'mm' },
    ],
    bilgi: () => 'Modül 2, 10 diş: bölüm dairesi Ø20 → iki pim arası 20 mm, ızgaraya tam oturur.',
    build: p => {
      // Sağ çene: karşı pim yerel -y yönünde, 20 mm uzakta. Bir diş tam -y'ye bakar (sol çene aynalanınca boşluk karşıya gelir).
      const sag = p.yon === 'sag';
      const g = gearPts(10, 2), don = sag ? 18 * D2R : 0;
      const dis = C.ofPolygons([g.pts.map(([x, y]) => [x * Math.cos(don) - y * Math.sin(don), x * Math.sin(don) + y * Math.cos(don)])]);
      const sektor = C.ofPolygons([[[0, 0], ...[...Array(9)].map((_, i) => polar(30, (-170 + i * 20) * D2R))]]);
      const L = p.L;
      let s = cu([dis.intersect(sektor), circ(g.rf + 0.3), circ(9.3).subtract(sektor), C.ofPolygons([[[0, -7], [L, -3], [L + 3, 0], [L, 3], [6, 7], [0, 7]]])]);
      const tirt = [];
      for (let x = 16; x < L - 4; x += 5) {
        const y = -7 + 4 * x / L;
        tirt.push(C.ofPolygons([[[x, y + 0.5], [x + 5, y + 0.5 + 20 / L], [x + 2.5, y - 1.6]]]));
      }
      if (tirt.length) s = s.add(cu(tirt));
      const h = sag ? [circ(4.6), circ(1.1, ...polar(7, 45 * D2R)), circ(1.1, ...polar(7, 135 * D2R))] : [m3(0, 0)];
      h.push(m3(20, 2));
      let out = ext(minus2(s, h), p.t);
      if (!sag) out = out.mirror([0, 1, 0]);
      return out;
    },
  });

  def({
    id: 'akrep_igne', ad: 'Akrep kuyruk iğnesi', kat: 'robot',
    acik: 'Kıvrık, sivri kuyruk ucu. Tabandaki iki delik 10 mm aralıkla kuyruk koluna bağlanır.',
    params: [{ k: 'R', ad: 'Kıvrım yarıçapı', min: 15, max: 45, adim: 1, v: 26, b: 'mm' }, { k: 't', ad: 'Kalınlık', min: 4, max: 10, adim: 1, v: 6, b: 'mm' }],
    build: p => {
      const R = p.R, cx = 10, cy = R, N = 14, parts = [];
      let prev = null;
      for (let i = 0; i <= N; i++) {
        const a = (-90 + i * 165 / N) * D2R, r = 6.5 - 5.7 * (i / N);
        const c = circ(Math.max(r, 0.6), cx + R * Math.cos(a), cy + R * Math.sin(a));
        if (prev) parts.push(C.hull([prev, c]));
        prev = c;
      }
      const taban = rrect(-6, -6, 14, 6, 4);
      return ext(minus2(cu([taban, ...parts]), [m3(0, 0), m3(10, 0)]), p.t);
    },
  });

  // ================= DRONE =================
  def({
    id: 'drone_kol', ad: 'Drone kolu', kat: 'drone',
    acik: '2205–2306 fırçasız motor için 16×19 mm delikli kol. Gövdeye 20 mm aralıklı iki vidayla bağlanır.',
    params: [
      { k: 'L', ad: 'Motor merkezine uzaklık', min: 60, max: 170, adim: 5, v: 90, b: 'mm' },
      { k: 't', ad: 'Kalınlık', min: 4, max: 8, adim: 1, v: 5, b: 'mm' },
    ],
    build: p => {
      const L = p.L;
      let s = cu([C.hull([circ(8, 0, 0), circ(8, 20, 0), circ(7, L - 10, 0)]), circ(15, L, 0)]);
      const h = [m3(0, 0), m3(20, 0), circ(4.2, L, 0)];
      for (const [dx, dy] of [[8, 0], [-8, 0], [0, 9.5], [0, -9.5]]) h.push(circ(1.6, L + dx, dy));
      if (L - 45 > 15) h.push(C.hull([circ(3, 32, 0), circ(2.5, L - 22, 0)]));
      return ext(minus2(s, h), p.t);
    },
  });

  def({
    id: 'drone_govde', ad: 'Drone gövde plakası', kat: 'drone',
    acik: 'X tipi gövde. Ortada 30,5×30,5 uçuş kartı delikleri, köşegenlerde kol bağlantıları, pil kayışı yarıkları.',
    params: [{ k: 't', ad: 'Kalınlık', min: 3, max: 6, adim: 1, v: 4, b: 'mm' }, { k: 'ust', ad: 'Üst kapak (kol deliği yok)', bool: true, v: false }],
    build: p => {
      let s = rrect(-42, -42, 42, 42, 10);
      const h = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        h.push(m3(15.25 * sx, 15.25 * sy));
        if (!p.ust) for (const r of [32, 52]) h.push(m3(r * sx / Math.SQRT2, r * sy / Math.SQRT2));
      }
      h.push(rrect(-12, 26, 12, 30, 1.9), rrect(-12, -30, 12, -26, 1.9));
      h.push(circ(6, 30, 0), circ(6, -30, 0));
      return ext(minus2(s, h), p.t);
    },
  });

  // ================= HAZIR PARÇALAR (baskı alınmaz, görsel) =================
  def({
    id: 'h_servo', ad: 'Servo motor', kat: 'hazir', hazir: true,
    acik: 'Görsel model. Mil ekseni +Z, mil ucu z = 0 düzleminde.',
    params: [{ k: 'tip', ad: 'Servo', sec: SERVO_SEC, v: 'MG996R' }],
    build: p => {
      const s = SERVO[p.tip], o = s.ofs;
      const govde = M.cube([s.L, s.W, s.Halt + s.Hust]).translate([-o, -s.W / 2, -(s.Halt + s.Hust) - 3]);
      const kulak = M.cube([s.delik + 8, s.W, 2.5]).translate([-o + s.L / 2 - (s.delik + 8) / 2, -s.W / 2, -s.Hust - 3 - 2.5]);
      const mil = cyl(3, 3, 0, 0, -3);
      const kol = cyl(9, 2, 0, 0, -2);
      return mu([govde, kulak, mil, kol]);
    },
  });
  def({
    id: 'h_rulman', ad: 'Rulman', kat: 'hazir', hazir: true, acik: 'Bilyalı rulman (iç × dış × genişlik).',
    params: [{ k: 'tip', ad: 'Tip', sec: [['608', '608 (8×22×7)'], ['6803', '6803 (17×26×5)'], ['6812', '6812 (60×78×10)']], v: '608' }],
    build: p => { const [i, o, w] = { 608: [8, 22, 7], 6803: [17, 26, 5], 6812: [60, 78, 10] }[p.tip]; return ext(circ(o / 2).subtract(circ(i / 2)), w); },
  });
  def({
    id: 'h_nema', ad: 'NEMA 17 step motor', kat: 'hazir', hazir: true, acik: '42×42 mm gövde, Ø5 mil. Mil ekseni +Z.',
    params: [{ k: 'L', ad: 'Gövde boyu', min: 20, max: 60, adim: 1, v: 40, b: 'mm' }],
    build: p => mu([M.cube([42, 42, p.L]).translate([-21, -21, -p.L]), cyl(11, 2), cyl(2.5, 24, 0, 0, 1.9)]),
  });
  def({
    id: 'h_bldc', ad: 'Fırçasız motor 2207', kat: 'hazir', hazir: true, acik: 'Drone motoru, 16×19 mm bağlantı.',
    params: [],
    build: () => mu([cyl(13.5, 18), cyl(2.5, 14, 0, 0, 17.9), cyl(4, 6, 0, 0, 18)]),
  });
  def({
    id: 'h_pervane', ad: 'Pervane 5"', kat: 'hazir', hazir: true, acik: '127 mm pervane (yaklaşık model).',
    params: [],
    build: () => {
      const kanat = C.hull([circ(6, 0, 0), circ(7, 35, 2), circ(3, 62, 0)]);
      const a = [ext(kanat, 1.5), ext(kanat, 1.5).rotate([0, 0, 180]), cyl(6, 6, 0, 0, -2)];
      return mu(a);
    },
  });
  def({
    id: 'h_mil', ad: 'Metal mil Ø8', kat: 'hazir', hazir: true, acik: 'Paslanmaz/krom Ø8 mm mil.',
    params: [{ k: 'L', ad: 'Uzunluk', min: 20, max: 400, adim: 5, v: 100, b: 'mm' }],
    build: p => cyl(4, p.L),
  });
  def({
    id: 'h_odun', ad: 'Tornalanacak çubuk', kat: 'hazir', hazir: true, acik: 'İş parçası (ahşap/plastik çubuk).',
    params: [{ k: 'd', ad: 'Çap', min: 10, max: 60, adim: 1, v: 30, b: 'mm' }, { k: 'L', ad: 'Uzunluk', min: 20, max: 200, adim: 5, v: 90, b: 'mm' }],
    build: p => cyl(p.d / 2, p.L),
  });

  // ================= SİKLOİD REDÜKTÖR (SR-34) =================
  // Ortak ölçüler: pim dairesi R = 34 mm, Ø4×16 mm çelik pimler, gövde Ø92 × 29,5 mm,
  // disk rulmanı 6803 (17×26×5), çıkış rulmanı 6812 (60×78×10), giriş NEMA 17 (Ø5 D mil).
  const SR = { R: 34, rp: 2, dis: 46, h: 29.5, kat: 6, d1: 6.5, d2: 12.8, yatak: 19.5, cikR: 20, cikP: 3 };
  const SR_PRM = [
    { k: 'N', ad: 'Pim sayısı (oran = pim − 1)', min: 12, max: 30, adim: 1, v: 20 },
    { k: 'E', ad: 'Eksantriklik', min: 0.6, max: 1.6, adim: 0.05, v: 1.2, b: 'mm' },
  ];
  const srE = p => Math.min(p.E, 0.92 * SR.R / p.N);
  function sikloid(N, R, rp, E) {
    const n = N * 24, pts = [];
    for (let i = 0; i < n; i++) {
      const t = 2 * Math.PI * i / n;
      const psi = Math.atan2(Math.sin((1 - N) * t), R / (E * N) - Math.cos((1 - N) * t));
      pts.push([R * Math.cos(t) - rp * Math.cos(t + psi) - E * Math.cos(N * t), -R * Math.sin(t) + rp * Math.sin(t + psi) + E * Math.sin(N * t)]);
    }
    let a = 0; for (let i = 0; i < n; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % n]; a += x1 * y2 - x2 * y1; }
    return a < 0 ? pts.reverse() : pts;
  }
  const srBilgi = p => `Oran 1:${p.N - 1}. NEMA 17 (1,8°) ve 16 mikro adımla çıkışta ${fmt(1.8 / 16 / (p.N - 1) * 3600)} açı saniyesi çözünürlük. Boşluğu azaltmak için iki disk 180° karşılıklı çalışır; pimler sıkı geçmelidir.`;

  def({
    id: 'sr_govde', ad: 'Sikloid redüktör gövdesi', kat: 'scara',
    acik: 'Redüktörün dış halkası: altta NEMA 17 bağlantısı, içte pim yuvaları, üstte 6812 çıkış rulmanı yatağı. 6 adet M3 ile kola/tabana bağlanır.',
    params: SR_PRM, bilgi: srBilgi,
    build: p => {
      const g = cyl(SR.dis, SR.h);
      const cuts = [cyl(SR.R, SR.yatak - SR.kat + 0.01, 0, 0, SR.kat), cyl(39.1, 10.2, 0, 0, SR.yatak), cyl(11.6, SR.kat + 2, 0, 0, -1)];
      for (let i = 0; i < p.N; i++) cuts.push(cyl(2.03, SR.yatak - 3 + 0.01, ...polar(SR.R, 2 * Math.PI * i / p.N), 3));
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { cuts.push(cyl(1.7, 10, 15.5 * sx, 15.5 * sy, -1), cyl(3.1, 4, 15.5 * sx, 15.5 * sy, 2.5)); }
      for (let i = 0; i < 6; i++) cuts.push(cyl(1.7, 40, ...polar(42, i * Math.PI / 3), -1));
      return minus3(g, cuts);
    },
  });

  def({
    id: 'sr_disk', ad: 'Sikloid disk', kat: 'scara',
    acik: 'Pimler üzerinde yuvarlanan loblu disk (lob sayısı = pim − 1). Her redüktörde 2 adet, 180° karşılıklı takılır. Ortasına 6803 rulman girer.',
    params: [...SR_PRM, { k: 'tol', ad: 'Profil boşluğu', min: 0, max: 0.3, adim: 0.02, v: 0.08, b: 'mm' }],
    bilgi: srBilgi,
    build: p => {
      const E = srE(p);
      let cs = C.ofPolygons([sikloid(p.N, SR.R, SR.rp, E)]);
      if (p.tol > 0) cs = cs.offset(-p.tol, 'Round');
      const h = [circ(13.05)];
      for (let i = 0; i < 6; i++) h.push(circ(SR.cikP + E + 0.15, ...polar(SR.cikR, (30 + i * 60) * D2R)));
      return ext(minus2(cs, h), 6);
    },
  });

  def({
    id: 'sr_eksantrik', ad: 'Çift eksantrik mil', kat: 'scara',
    acik: 'Motor miline (Ø5 D) takılır, M3 sıkma vidasıyla kilitlenir. İki Ø17 kam 180° karşılıklıdır; üzerlerine 6803 rulmanlar girer.',
    params: [SR_PRM[1], { k: 'N', ad: 'Pim sayısı (eksantriklik sınırı için)', min: 12, max: 30, adim: 1, v: 20 }],
    build: p => {
      const E = srE(p);
      const parca = mu([cyl(6, 0.51), cyl(8.5, 6, E, 0, 0.5), cyl(6, 0.31, 0, 0, 6.5), cyl(8.5, 6, -E, 0, 6.8)]);
      const delik = ext(circ(2.6).intersect(rect(-3, -3, 2.05, 3)), 20).translate([0, 0, -2]);
      return minus3(parca, [delik, holeX(1.3, 0, 3.5, 0, 20)]);
    },
  });

  def({
    id: 'sr_cikis', ad: 'Redüktör çıkış flanşı', kat: 'scara', baskiTers: true,
    acik: 'Altındaki 6 pim disk deliklerine girer, gövdesi 6812 rulmanda döner. Üstteki 4 delik M3 ısıl ekleme somunu (Ø4) içindir; kol buraya bağlanır.',
    params: [],
    build: () => {
      const pimler = [];
      for (let i = 0; i < 6; i++) pimler.push(cyl(SR.cikP, 12.71, ...polar(SR.cikR, (30 + i * 60) * D2R)));
      const g = mu([...pimler, cyl(30, 10.01, 0, 0, 12.7), cyl(33, 4.5, 0, 0, 22.7)]);
      const cuts = [cyl(5, 40, 0, 0, -1)];
      for (let i = 0; i < 4; i++) cuts.push(cyl(2, 8.1, ...polar(26, i * Math.PI / 2), 19.2));
      return minus3(g, cuts);
    },
  });

  def({
    id: 'sr_kapak', ad: 'Redüktör kapağı', kat: 'scara',
    acik: '6812 rulmanın dış bileziğini gövdede tutar. Gövdeyle aynı 6 M3 delik.',
    params: [],
    build: () => ext(minus2(circ(SR.dis).subtract(circ(35)), [...Array(6)].map((_, i) => m3(...polar(42, i * Math.PI / 3)))), 3),
  });

  def({
    id: 'h_pimler', ad: 'Redüktör pimleri Ø4×16', kat: 'hazir', hazir: true, acik: 'Çelik silindir pim (dowel). Pim dairesi R = 34 mm.',
    params: [{ k: 'N', ad: 'Pim sayısı', min: 12, max: 30, adim: 1, v: 20 }],
    build: p => mu([...Array(p.N)].map((_, i) => cyl(2, 16, ...polar(SR.R, 2 * Math.PI * i / p.N)))),
  });

  // ================= SCARA KOL =================
  const srBaglanti = (x, y) => [circ(31, x, y), ...[...Array(6)].map((_, i) => m3(x + 42 * Math.cos(i * Math.PI / 3), y + 42 * Math.sin(i * Math.PI / 3)))];
  const flansBaglanti = () => [circ(5), ...[...Array(4)].map((_, i) => m3(...polar(26, i * Math.PI / 2)))];

  def({
    id: 'scara_taban', ad: 'SCARA taban kulesi', kat: 'scara', baskiTers: true,
    acik: 'Omuz (J1) redüktörünü taşır; motor kulenin içinde durur. Yan pencere kablolar içindir. Ters çevrilmiş basılır (üst yüz tablada).',
    params: [{ k: 'W', ad: 'Genişlik', min: 120, max: 200, adim: 5, v: 150, b: 'mm' }, { k: 'H', ad: 'Yükseklik', min: 60, max: 140, adim: 5, v: 80, b: 'mm' }],
    build: p => {
      const W = p.W / 2, H = p.H;
      const kutu = ext(rrect(-W, -W, W, W, 10), H).subtract(ext(rrect(-W + 5, -W + 5, W - 5, W - 5, 6), H - 8).translate([0, 0, -0.01]));
      const etek = ext(minus2(rrect(-W - 15, -W - 15, W + 15, W + 15, 12).subtract(rrect(-W + 1, -W + 1, W - 1, W - 1, 8)),
        [m3(W + 7, W + 7), m3(-W - 7, W + 7), m3(W + 7, -W - 7), m3(-W - 7, -W - 7), m3(0, W + 8), m3(0, -W - 8), m3(W + 8, 0), m3(-W - 8, 0)]), 5);
      const cuts = srBaglanti(0, 0).map(c => ext(c, 30).translate([0, 0, H - 15]));
      cuts.push(M.cube([50, 20, 30]).translate([-25, -W - 10, 5]));
      return minus3(kutu.add(etek), cuts);
    },
  });

  def({
    id: 'scara_kol1', ad: 'SCARA kol 1 (omuz–dirsek)', kat: 'scara',
    acik: 'Omuz tarafı J1 çıkış flanşına, dirsek tarafı J2 redüktörüne bağlanır. J2 motoru alttaki büyük delikten aşağı sarkar.',
    params: [{ k: 'L', ad: 'Eksenler arası', min: 100, max: 160, adim: 5, v: 140, b: 'mm' }, { k: 't', ad: 'Kalınlık', min: 8, max: 14, adim: 1, v: 10, b: 'mm' }],
    build: p => {
      const s = C.hull([circ(36), circ(47, p.L, 0)]);
      const h = [...flansBaglanti(), ...srBaglanti(p.L, 0)];
      if (p.L >= 120) h.push(C.hull([circ(11, 52, 0), circ(8, p.L - 64, 0)]));
      return ext(minus2(s, h), p.t);
    },
  });

  def({
    id: 'scara_kol2', ad: 'SCARA kol 2 (dirsek–uç)', kat: 'scara',
    acik: 'Dirsek flanşına bağlanır; ucunda Z ekseni: üstte vidalı NEMA 17, iki Ø8 kılavuz mil. Alet ekseni Z vidasının 40 mm önündedir.',
    params: [{ k: 'L', ad: 'Dirsekten alet eksenine', min: 90, max: 170, adim: 5, v: 120, b: 'mm' }, { k: 't', ad: 'Kalınlık', min: 8, max: 14, adim: 1, v: 10, b: 'mm' }],
    build: p => {
      const zx = p.L - 40;
      const s = C.hull([circ(36), rrect(zx - 22, -34, zx + 22, 34, 8)]);
      const h = [...flansBaglanti(), circ(11.6, zx, 0), circ(4.05, zx, 26), circ(4.05, zx, -26)];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) h.push(m3(zx + 15.5 * sx, 15.5 * sy));
      if (zx - 26 > 50) h.push(C.hull([circ(9, 46, 0), circ(7, zx - 30, 0)]));
      return ext(minus2(s, h), p.t);
    },
  });

  def({
    id: 'z_alt', ad: 'Z ekseni alt tutucu', kat: 'scara',
    acik: 'İki Ø8 kılavuz milin alt uçlarını birleştirir, vidanın ucunu ortalar.',
    params: [],
    build: () => ext(minus2(rrect(-14, -34, 14, 34, 6), [circ(4.05, 0, 26), circ(4.05, 0, -26), circ(4.6)]), 8),
  });

  def({
    id: 'z_araba', ad: 'Z ekseni arabası', kat: 'scara',
    acik: 'İki LM8UU rulmanla Ø8 millerde kayar, T8 boşluksuz somunla vidaya bağlanır. Öndeki rafta bilek (J4) için ince NEMA 17 durur.',
    params: [],
    build: () => {
      const blok = M.cube([28, 72, 30]).translate([-14, -36, 0]);
      const raf = ext(rrect(10, -23, 63, 23, 5), 6);
      const kaburga = y => ext(C.ofPolygons([[[0, 0], [30, 0], [0, 22]]]), 4).rotate([90, 0, 0]).translate([14, y + 4, 0]);
      const g = mu([blok, raf, kaburga(21.5), kaburga(-25.5)]);
      const cuts = [cyl(7.6, 40, 0, 26, -1), cyl(7.6, 40, 0, -26, -1), cyl(5.25, 40, 0, 0, -1), cyl(11.6, 10, 40, 0, -1)];
      for (let i = 0; i < 4; i++) cuts.push(cyl(1.5, 13, ...polar(8, (45 + 90 * i) * D2R), 18));
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) cuts.push(cyl(1.7, 10, 40 + 15.5 * sx, 15.5 * sy, -1));
      return minus3(g, cuts);
    },
  });

  def({
    id: 'alet_flansi', ad: 'Alet flanşı (J4)', kat: 'scara',
    acik: 'Bilek motorunun Ø5 miline takılır. Alttaki ±10 mm ızgara delikleri kıskaç, vantuz ya da kalem tutucu bağlamak içindir.',
    params: [{ k: 'd', ad: 'Çap', min: 30, max: 70, adim: 1, v: 44, b: 'mm' }],
    build: p => {
      const g = ext(minus2(circ(p.d / 2), [m3(10, 10), m3(-10, 10), m3(10, -10), m3(-10, -10), ...gridHoles4()]), 6).add(cyl(8, 10, 0, 0, 5.99));
      return minus3(g, [ext(circ(2.6).intersect(rect(-3, -3, 2.05, 3)), 30).translate([0, 0, -1]), holeX(1.3, 0, 11, 0, 20)]);
    },
  });

  def({
    id: 'h_lm8uu', ad: 'LM8UU lineer rulman', kat: 'hazir', hazir: true, acik: 'Ø8 mil için 15×24 mm lineer rulman.', params: [],
    build: () => ext(circ(7.5).subtract(circ(4)), 24),
  });
  def({
    id: 'h_t8', ad: 'T8 trapez vida', kat: 'hazir', hazir: true, acik: '8 mm adım T8 vida (vidalı NEMA 17 ile birlikte gelir).',
    params: [{ k: 'L', ad: 'Uzunluk', min: 50, max: 400, adim: 5, v: 150, b: 'mm' }],
    build: p => { const a = [cyl(3.4, p.L)]; for (let z = 1; z < p.L - 1; z += 2) a.push(cyl(4, 1, 0, 0, z)); return mu(a); },
  });
  def({
    id: 'h_t8somun', ad: 'T8 boşluksuz somun', kat: 'hazir', hazir: true, acik: 'Yaylı (anti-backlash) T8 somun, Ø22 flanş.', params: [],
    build: () => mu([cyl(11, 3.5), cyl(5.1, 15, 0, 0, -15)]).subtract(cyl(4, 40, 0, 0, -20)),
  });

  return { list: P, byId: Object.fromEntries(P.map(d => [d.id, d])), SERVO };
}

export function fmt(x) {
  return (Math.round(x * 10) / 10).toLocaleString('tr-TR');
}

export function defaults(d) {
  const o = {};
  for (const q of d.params) o[q.k] = q.v;
  return o;
}
