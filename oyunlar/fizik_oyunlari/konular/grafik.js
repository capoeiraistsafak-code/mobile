/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// GRAFİK MOTORU — bütün sahnelerin ışığı, malzemesi, yansıması ve yuvarlatılmış kenarları tek yerden.
// Görünüm (ışık, parlaklık, metal, kenar yumuşaklığı) değişecekse yalnız bu dosya değişir; konu dosyalarına dokunulmaz.
//  1) Malzeme: eski Lambert/Phong malzemeler fizik temelli malzemeye (pürüzlülük + metallik) çevrilir; metal çevreyi yansıtır, boya parlar, tahta mat kalır.
//  2) Çevre ışığı: stüdyo odası (tavan ışığı, iki yan pencere) bir kez hesaplanır, bütün cisimlere yansıma olarak verilir.
//  3) Ton eşleme: parlak yerler patlamaz; fizik renkleri (yük, kutup, vektör, etiket) olduğu gibi kalır.
//  4) Kenar: kutu ve silindirlerin keskin kenarı hafif yuvarlatılır, ışık kenarda parlar (siyah çizgi yok).
//  5) Hız: cihaz yavaşlarsa çözünürlük ve gölge kendiliğinden düşer.
(function () {
  const T = window.THREE, G = window.GRAFIK = { oran: 1, kademe: 0 };

  // ---------- 1) Malzemeler ----------
  const Std = T.MeshStandardMaterial, SIL = ['specular', 'shininess', 'reflectivity', 'combine', 'refractionRatio', 'specularMap'];
  const temiz = p => { const q = Object.assign({}, p); SIL.forEach(k => delete q[k]); return q; };
  const pur = s => Math.max(0.12, Math.pow(2 / (s + 2), 0.36));   // eski "shininess" → pürüzlülük
  class Mat extends Std { constructor(p = {}) { super(); const q = temiz(p); if (q.roughness == null) q.roughness = q.transparent && (q.opacity ?? 1) < 0.6 ? 0.15 : 0.58; this.setValues(q); } }
  class Parlak extends Std {
    constructor(p = {}) { super(); const q = temiz(p), s = p.shininess ?? 30; if (p.envMap) { if ((p.reflectivity ?? 1) < 0.5) { delete q.envMap; q.envMapIntensity = 0.55; q.roughness = 0.3; } else if (q.metalness == null) { q.metalness = 0.95; q.roughness = 0.08; } }   // eski karışımlı yansıma: az yansıtan stüdyodan, ayna kendi haritasından alır
      if (q.roughness == null) q.roughness = pur(s); this.setValues(q);
      const sp = p.specular != null ? new T.Color(p.specular) : null, h = {}; this.color.getHSL(h, T.SRGBColorSpace);
      const altin = h.h > 0.06 && h.h < 0.17, gri = h.s < 0.35;
      if (p.metalness == null && sp && Math.min(sp.r, sp.g, sp.b) > 0.8 && s >= 80 && h.l > 0.18 && (gri || altin) && !(p.transparent && (p.opacity ?? 1) < 0.9)) { this.metalness = 0.82; this.envMapIntensity = 2.1; this.roughness = Math.max(0.2, this.roughness); this.emissiveIntensity = 0; } }
    get shininess() { return this._s ?? 30; } set shininess(v) { this._s = v; this.roughness = pur(v); } }
  T.MeshLambertMaterial = Mat; T.MeshPhongMaterial = Parlak;
  const Bas = T.MeshBasicMaterial; T.MeshBasicMaterial = class extends Bas { constructor(p) { super(); this.toneMapped = false; if (p) this.setValues(p); } };   // yazı, ışın, etiket: rengi aynen

  // ---------- 3) Ton eşleme (Khronos "nötr": renk tonunu bozmadan yalnız çok parlak yerleri yumuşatır) ----------
  T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `
vec3 CustomToneMapping( vec3 color ) { color *= toneMappingExposure; const float b0 = 0.76; const float ds = 0.15;
  float x = min( color.r, min( color.g, color.b ) ); float of = x < 0.08 ? x - 6.25 * x * x : 0.04; color -= of;
  float pk = max( color.r, max( color.g, color.b ) ); if ( pk < b0 ) return color;
  float d = 1. - b0; float np = 1. - d * d / ( pk + d - b0 ); color *= np / pk;
  float g = 1. - 1. / ( ds * ( pk - np ) + 1. ); return mix( color, vec3( np ), g ); }`);

  // ---------- 2) Stüdyo çevresi ----------
  function studyo(R) { const s = new T.Scene(), kutu = (w, h, d, r, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new Bas({ color: new T.Color(r[0], r[1], r[2]), side: T.DoubleSide, toneMapped: false })); m.position.set(x, y, z); s.add(m); };
    const gok = new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 p;void main(){float y=normalize(p).y;vec3 u=vec3(.17,.19,.23),o=vec3(.10,.115,.145),a=vec3(.085,.08,.075);gl_FragColor=vec4(y>0.?mix(o,u,y):mix(o,a,-y*1.4),1.);}' })); s.add(gok);
    kutu(9, .1, 5, [4.4, 4.3, 4.1], 2, 11, 3);                    // tavan ışık kutusu
    kutu(.1, 6, 3, [2.6, 2.8, 3.2], -12, 4, 5); kutu(.1, 7, 1.6, [2.2, 2.2, 2.2], 12, 4, -3);   // yan pencereler
    kutu(5, 3, .1, [1.0, .96, .9], 3, 4, 13);                     // kameranın arkasındaki yumuşak ışık
    const pm = new T.PMREMGenerator(R), t = pm.fromScene(s, 0.035).texture; pm.dispose(); return t; }

  // derleme hata denetimi (checkShaderErrors) ekran kartını her derlemede bekletir: kapalı
  G.kur = (R, scene) => { G.R = R; G.scene = scene; R.debug.checkShaderErrors = false; R.shadowMap.autoUpdate = false; setTimeout(G.uzayHazirla, 900); R.toneMapping = T.CustomToneMapping; R.toneMappingExposure = 1;
    scene.environment = studyo(R);
    scene.add(new T.HemisphereLight(0xe8f0ff, 0x6b6358, 0.34));
    const sun = new T.DirectionalLight(0xfff1de, 2.15); sun.position.set(5, 12, 7); sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 0.5, far: 60 }); sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3; scene.add(sun); scene.add(sun.target); G.sun = sun; return sun; };

  // ---------- 4) Kenar yumuşatma ----------
  const ayni = (a, b) => { const x = a.attributes, y = b.attributes; for (const k of ['position', 'uv']) { if (!x[k] || !y[k] || x[k].count !== y[k].count) return false; const p = x[k].array, q = y[k].array; for (let i = 0; i < p.length; i++) if (Math.abs(p[i] - q[i]) > 1e-5) return false; } return true; };
  function kutuYumusat(g) { const p = g.parameters, w = p.width, h = p.height, d = p.depth, mn = Math.min(w, h, d);
    if (p.widthSegments !== 1 || p.heightSegments !== 1 || p.depthSegments !== 1 || mn < 0.045) return g; if (!ayni(g, new T.BoxGeometry(w, h, d))) return g;   // elle değiştirilmiş geometriye dokunma
    const r = Math.min(0.035, mn * 0.16), n = new T.BoxGeometry(w, h, d, 3, 3, 3), P = n.attributes.position, N = n.attributes.normal, U = n.attributes.uv, D = [w, h, d], v = [0, 0, 0], ic = [0, 0, 0];
    const EK = [[2, 1, -1, 1], [2, 1, 1, 1], [0, 2, 1, -1], [0, 2, 1, 1], [0, 1, 1, 1], [0, 1, -1, 1]];
    for (let i = 0; i < P.count; i++) { const yuz = i / 16 | 0; v[0] = P.getX(i); v[1] = P.getY(i); v[2] = P.getZ(i); let L = 0; const nn = [0, 0, 0];
      for (let k = 0; k < 3; k++) { const f = v[k] / (D[k] / 2), s = Math.sign(f), uc = Math.abs(f) > 0.9; ic[k] = s * (D[k] / 2 - r); if (uc) { nn[k] = s; L++; } }
      L = Math.sqrt(L); for (let k = 0; k < 3; k++) { nn[k] /= L; v[k] = ic[k] + nn[k] * r; }
      P.setXYZ(i, v[0], v[1], v[2]); N.setXYZ(i, nn[0], nn[1], nn[2]);
      const e = EK[yuz]; U.setXY(i, 0.5 + e[2] * v[e[0]] / D[e[0]], 0.5 + e[3] * v[e[1]] / D[e[1]]); }
    n.parameters = p; g.dispose(); return n; }
  function silindirYumusat(g, seffaf) { const p = g.parameters, a = p.radiusTop, b = p.radiusBottom, h = p.height; let rs = p.radialSegments;
    if (p.heightSegments !== 1 || p.openEnded || p.thetaLength < 6.28) return g; if (!ayni(g, new T.CylinderGeometry(a, b, h, rs))) return g;
    if (rs >= 7 && rs < 24 && Math.max(a, b) > 0.05) rs = 24; else if (rs >= 7 && rs < 12) rs = 12;
    const c = Math.min(0.03, 0.16 * Math.min(a, b, h));
    if (seffaf || c < 0.006) { if (rs === p.radialSegments) return g; const n = new T.CylinderGeometry(a, b, h, rs); g.dispose(); return n; }
    const n = new T.CylinderGeometry(a, b, h, rs, 3), P = n.attributes.position, N = n.attributes.normal, st = rs + 1, Y = [h / 2, h / 2 - c, -h / 2 + c, -h / 2];
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = P.getY(i), R = Math.hypot(x, z);
      if (i < st * 4) { const s = i / st | 0, yr = Y[s], hr = b + (a - b) * (yr / h + 0.5) - (s === 0 || s === 3 ? c : 0), q = hr / R; P.setXYZ(i, x * q, yr, z * q);
        if (s === 0 || s === 3) N.setXYZ(i, x / R * 0.7071, s ? -0.7071 : 0.7071, z / R * 0.7071); }
      else if (R > 1e-6) { const q = (R - c) / R; P.setXYZ(i, x * q, y, z * q); } }
    n.parameters = Object.assign({}, p, { radialSegments: rs }); g.dispose(); return n; }
  function kureYumusat(g) { const p = g.parameters; if (p.radius < 0.05 || p.widthSegments >= 24 || p.widthSegments < 8 || p.phiLength < 6.28 || p.thetaLength < 3.14) return g; if (!ayni(g, new T.SphereGeometry(p.radius, p.widthSegments, p.heightSegments))) return g; g.dispose(); return new T.SphereGeometry(p.radius, 24, 16); }
  G.yumusat = (g, seffaf) => { try { return g.type === 'BoxGeometry' ? (seffaf ? g : kutuYumusat(g)) : g.type === 'CylinderGeometry' ? silindirYumusat(g, seffaf) : g.type === 'SphereGeometry' ? kureYumusat(g) : g; } catch (e) { return g; } };

  // ---------- Renge göre doğru malzeme: kahverengi kutu ahşap, gri parça çelik görünür (konu dosyasında ayrıca yazmaya gerek yok) ----------
  const AHSAP = new Set([0x92400e, 0x78350f, 0xb45309, 0xd6a66a, 0xa0713f, 0x9a6b3f, 0x8b5a2b, 0xb5844f, 0xc68642, 0xa16207, 0x854d0e, 0x7c4a1e]), CELIK = new Set([0x94a3b8, 0x9ca3af, 0x6b7280, 0x64748b, 0x4b5563, 0xcbd5e1, 0xc0c7d1, 0xb8bec7, 0xd1d5db]);
  G.giydir = (m, renk, geo) => { const FZ = window.FZ, t = geo.type;
    if (AHSAP.has(renk) && t === 'BoxGeometry' && FZ && FZ.ahsapDoku) { m.map = FZ.ahsapDoku(); m.roughness = 0.62; const h = {}; m.color.getHSL(h); m.color.setHSL(h.h, Math.min(h.s, 0.62), Math.min(0.62, h.l * 1.35)); }
    else if (CELIK.has(renk) && (t === 'BoxGeometry' || t === 'CylinderGeometry' || t === 'TorusGeometry')) { m.metalness = 0.55; m.roughness = 0.38; } };

  // ---------- Dokular: ince yüzey pürüzü (düz boya görünmesin) ----------
  G.puruz = (() => { let t; return () => { if (t) return t; const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n); let a = 4321; const r = () => (a = a * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < n * n; i++) { const v = 205 + r() * 50 | 0; im.data.set([v, v, v, 255], i * 4); } x.putImageData(im, 0, 0); t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }; })();

  // ---------- 6) ÇEVRE: sahnenin geçtiği yer ----------
  // Burada ortak çizim araçları, kır, laboratuvar ve uzay resimleri ile ortamı kuran motor vardır. Diğer ortamlar ve hangi sahnenin nerede geçtiği: konular/cevre.js
  const DIS = new Set(['araba', 'arabaBoy', 'topArabasi', 'gemi', 'kayik', 'tren', 'ucak', 'hizTreni', 'kaleBurcu', 'iskele', 'agac', 'cali']);
  const rs = a => () => (a = a * 16807 % 2147483647) / 2147483647, ciz = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const doku = (c, tekrar) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; if (tekrar) t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
  const bulanik = (c, w, h) => ciz(w, h, x => { x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); });   // küçük çizilip büyütülür: uzak arka plan hafif bulanık
  G.duvar = f => { const k = ciz(2048, 1024, x => { x.scale(2, 2); f(x, 1024, 512); }); const kc = ciz(820, 152, x => { x.imageSmoothingQuality = 'high'; x.drawImage(k, 0, 132, 2048, 380, 0, 0, 820, 152); }); return ciz(1640, 304, x => { x.imageSmoothingQuality = 'high'; x.drawImage(kc, 0, 0, 1640, 304); x.fillStyle = 'rgba(92,98,108,.2)'; x.fillRect(0, 0, 1640, 304); }); };   // fotoğraftaki gibi hafif bulanık ve soluk: öndeki deney öne çıkar   // duvar resmi (y = 66 … 256 arası)
  // Uzay göğü ağır hesaplanır: program açıldıktan sonra boş zamanda birkaç satır birkaç satır hazırlanır, sahne açılırken takılma olmaz
  let uzayR = null, uzayI = null; function* uzayHesap() { const w = 720, h = 360, c = ciz(w, h, () => {}), x = c.getContext('2d'); const r = rs(4211), TB = new Float32Array(4096); for (let i = 0; i < 4096; i++) TB[i] = r();      // Samanyolu kuşağı, toz şeritleri ve bulutsular (yönle hesaplanır, dikişsiz)
      const hs = (a, b, c) => TB[(a * 73 + b * 1031 + c * 2711) & 4095], yum = t => t * t * (3 - 2 * t);
      const gr = (X, Y, Z) => { const i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z), f = yum(X - i), e = yum(Y - j), d = yum(Z - k), L = (a, b, t) => a + (b - a) * t; return L(L(L(hs(i, j, k), hs(i + 1, j, k), f), L(hs(i, j + 1, k), hs(i + 1, j + 1, k), f), e), L(L(hs(i, j, k + 1), hs(i + 1, j, k + 1), f), L(hs(i, j + 1, k + 1), hs(i + 1, j + 1, k + 1), f), e), d); };
      const fb = (X, Y, Z, n) => { let s = 0, a = .5; for (let i = 0; i < n; i++) { s += a * gr(X, Y, Z); X = X * 2.03 + 5.1; Y = Y * 2.03 + 1.7; Z = Z * 2.03 + 9.2; a *= .5; } return s; }, ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
      const im = x.createImageData(w, h), D = im.data; for (let j = 0; j < h; j++) { if (j % 3 === 0) yield; const th = (j + .5) / h * Math.PI, y = Math.cos(th), q = Math.sin(th); for (let i = 0; i < w; i++) { const ph = i / w * 6.283185, X = -Math.cos(ph) * q, Z = Math.sin(ph) * q;
        const la = X * .46 + y * .79 + Z * .405 + (fb(X * 2 + 3, y * 2 + 3, Z * 2 + 3, 3) - .44) * .22, me = Math.max(0, X * -.55 + y * .62 - Z * .56), ku = Math.exp(-Math.pow(la / (.15 + .1 * me), 2)), n1 = fb(X * 4 + 9, y * 4 + 9, Z * 4 + 9, 5), toz = ss(.44, .6, fb(X * 5 + 20, y * 7 + 20, Z * 5 + 20, 5)) * Math.exp(-Math.pow(la / .075, 2));
        const mw = ku * (.28 + .95 * n1) * (1 - .82 * toz) * (.55 + .75 * me), b1 = ss(.47, .78, fb(X * 2.2 + 40, y * 2.2 + 40, Z * 2.2 + 40, 5)), b2 = ss(.5, .8, fb(X * 2.5 + 60, y * 2.5 + 60, Z * 2.5 + 60, 5)), k = (j * w + i) * 4, z = Math.random() * 2;
        D[k] = 4 + 150 * mw * (1 + .25 * me) + 40 * b1 + 6 * b2 + z; D[k + 1] = 6 + 134 * mw + 16 * b1 + 30 * b2 + z; D[k + 2] = 14 + 138 * mw * (1 - .15 * me) + 40 * b1 + 56 * b2 + z; D[k + 3] = 255; } } x.putImageData(im, 0, 0); uzayR = bulanik(c, 1440, 720); }
  const uzayAl = () => { if (!uzayI) uzayI = uzayHesap(); while (!uzayR) uzayI.next(); return uzayR; };
  G.uzayHazirla = () => { if (uzayR) return; if (!uzayI) uzayI = uzayHesap(); uzayI.next(); setTimeout(G.uzayHazirla, 24); };
  const GOK = {
    dis: () => ciz(2048, 1024, (x, w, h) => { const r = rs(91), u = h / 2, gr = x.createLinearGradient(0, 0, 0, u); gr.addColorStop(0, '#2f6db3'); gr.addColorStop(.55, '#6fa3d2'); gr.addColorStop(.88, '#b4cfe2'); gr.addColorStop(1, '#d3e0e6'); x.fillStyle = gr; x.fillRect(0, 0, w, u);
      const yumak = (X, Y, R, al, k) => { for (const dx of [-w, 0, w]) { if (X + dx + R < 0 || X + dx - R > w) continue; const g = x.createRadialGradient(X + dx, Y, 0, X + dx, Y, R); g.addColorStop(0, `rgba(${k},${al})`); g.addColorStop(.5, `rgba(${k},${al * .55})`); g.addColorStop(1, `rgba(${k},0)`); x.fillStyle = g; x.fillRect(X + dx - R, Y - R, 2 * R, 2 * R); } };
      for (let i = 0; i < 17; i++) { const X = r() * w, Y = u * (.34 + r() * .5), b = (1.15 - Y / u) * 1.5, n = 16 + r() * 18 | 0, en = (70 + r() * 110) * b;                                            // kümülüs bulutları: altı gölgeli, üstü ışıklı
        for (let j = 0; j < n; j++) { const t = r() * 2 - 1, dx = t * en, R = (14 + r() * 24) * b * (1.15 - Math.abs(t) * .7); yumak(X + dx, Y + R * .22, R, .16, '150,168,188'); yumak(X + dx, Y - r() * 16 * b * (1 - Math.abs(t)), R, .3, '255,255,255'); } }
      const sira = (yuk, renk, sd, s1) => { const q = rs(sd), f = [q(), q(), q()].map(v => v * 6.28); x.fillStyle = renk; x.beginPath(); x.moveTo(0, u); for (let X = 0; X <= w; X += 4) { const a = X / w * 6.28318; x.lineTo(X, u - yuk * (.55 + .28 * Math.sin(a * s1 + f[0]) + .14 * Math.sin(a * (s1 * 2 + 1) + f[1]) + .05 * Math.sin(a * (s1 * 7) + f[2]))); } x.lineTo(w, u); x.fill(); };
      sira(66, '#9db4c8', 11, 3); sira(46, '#809fae', 23, 4); sira(30, '#6b8d79', 37, 5);                                                                                                          // uzaktan yakına sıra dağlar (hava perspektifi)
      for (let i = 0; i < 1500; i++) { const X = r() * w, R = 3 + r() * 6, v = r(); x.fillStyle = v < .4 ? '#4c6d43' : v < .75 ? '#5b7d4c' : '#6c8b57'; x.beginPath(); x.ellipse(X, u - R * .7, R * .85, R, 0, 0, 7); x.fill(); }   // ufuktaki ağaç dizisi
      x.fillStyle = '#829a62'; x.fillRect(0, u - 1, w, u + 1); }),
    uzay: () => uzayAl() };

  G.ODA = { lab: { px: 0.024, yer: 444, ciz: yok => G.duvar((x, w, h) => { const r = rs(57), u = h / 2; let gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#59616c'); gr.addColorStop(.3, '#4d5560'); gr.addColorStop(.5, '#444b56'); gr.addColorStop(.56, '#30353d'); gr.addColorStop(1, '#30353d'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(236,241,247,.75)'; x.fillRect(i * w / 8 + 22, 62, 84, 7); x.fillStyle = 'rgba(200,212,226,.10)'; x.fillRect(i * w / 8, 54, 128, 24); }                  // tavan armatürleri
      const B = w / 4; for (let k = 0; k < 4; k++) { const X = k * B;
        if (k % 2 === 0) { for (let j = 0; j < 3; j++) { const a = X + 22 + j * 70; gr = x.createLinearGradient(0, 128, 0, 214); gr.addColorStop(0, '#8ea6bd'); gr.addColorStop(1, '#a9b8bd'); x.fillStyle = '#6a727d'; x.fillRect(a - 4, 124, 64, 94); x.fillStyle = gr; x.fillRect(a, 128, 26, 86); x.fillRect(a + 30, 128, 26, 86); x.fillStyle = 'rgba(94,120,92,.55)'; x.fillRect(a, 192, 26, 22); x.fillRect(a + 30, 192, 26, 22); } }   // pencereler
        else { x.fillStyle = '#5b4736'; x.fillRect(X + 14, 122, 104, 100); for (let q = 0; q < 3; q++) { x.fillStyle = '#2c2620'; x.fillRect(X + 18, 126 + q * 32, 96, 27); for (let j = 0; j < 11; j++) { x.fillStyle = ['#7d93a6', '#8c6a4a', '#6f8f86', '#93806b', '#5d6f8a', '#a39a86', '#7a4f45'][r() * 7 | 0]; const hh = 8 + r() * 14; x.fillRect(X + 21 + j * 8.4, 153 + q * 32 - hh, 4 + r() * 3, hh); } }   // cam eşya ve kitap rafları
          if (yok && yok.includes('T')) continue; x.fillStyle = '#27423a'; x.fillRect(X + 134, 132, 108, 66); x.strokeStyle = '#8a6a48'; x.lineWidth = 4; x.strokeRect(X + 134, 132, 108, 66); x.strokeStyle = 'rgba(230,236,232,.45)'; x.lineWidth = 1.4; for (let q = 0; q < 4; q++) { x.beginPath(); x.moveTo(X + 144, 146 + q * 12); x.lineTo(X + 180 + r() * 50, 146 + q * 12); x.stroke(); } } }   // tahta
      x.fillStyle = '#5c646f'; x.fillRect(0, 229, w, 27); x.fillStyle = '#8b929b'; x.fillRect(0, 225, w, 4); x.fillStyle = '#262a31'; x.fillRect(0, 253, w, 3);
      for (let i = 0; i < 64; i++) { x.fillStyle = 'rgba(30,34,40,.55)'; x.fillRect(i * w / 64, 230, 1, 23); x.fillStyle = 'rgba(205,212,220,.8)'; x.fillRect(i * w / 64 + (i % 2 ? 2.5 : 12), 234, 1.2, 6); }   // duvar boyunca kulplu alt dolaplar
      x.fillStyle = '#353a43'; x.fillRect(0, 256, w, 256); }) } };
  const ZEMIN = {
    dis: { boy: 512, olc: 3.2, y: -0.004, renk: [0.51, 0.604, 0.384], yak: 16, uz: 95, pur: 0.95, ciz: (x, n) => { const r = rs(19); x.fillStyle = '#5d7f3a'; x.fillRect(0, 0, n, n);
      for (let i = 0; i < 130; i++) { const X = r() * n, Y = r() * n, R = 20 + r() * 50, k = r() < .5 ? '70,104,44' : '122,142,72'; for (const a of [-n, 0, n]) for (const b of [-n, 0, n]) { const g = x.createRadialGradient(X + a, Y + b, 0, X + a, Y + b, R); g.addColorStop(0, `rgba(${k},.22)`); g.addColorStop(1, `rgba(${k},0)`); x.fillStyle = g; x.fillRect(X + a - R, Y + b - R, 2 * R, 2 * R); } }
      for (let i = 0; i < 15000; i++) { const X = r() * n, Y = r() * n, v = r(); x.strokeStyle = v < .4 ? 'rgba(48,78,28,.5)' : v < .85 ? 'rgba(128,162,78,.42)' : 'rgba(186,190,110,.4)'; x.lineWidth = .8 + r() * .6; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (r() - .5) * 6, Y - 3 - r() * 6); x.stroke(); } } },
    lab: { boy: 512, olc: 5, y: -3.4, renk: [0.208, 0.227, 0.263], yak: 300, uz: 400, pur: 0.42, ciz: (x, n) => { const r = rs(5); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = 92 + r() * 7; x.fillStyle = `rgb(${v},${v + 3},${v + 8})`; x.fillRect(i * n / 2, j * n / 2, n / 2, n / 2); } for (let i = 0; i < 5200; i++) { x.fillStyle = r() < .5 ? 'rgba(40,44,52,.28)' : 'rgba(190,196,206,.2)'; x.fillRect(r() * n, r() * n, 1 + r() * 2, 1 + r() * 2); } x.strokeStyle = 'rgba(38,42,50,.9)'; x.lineWidth = 3; for (const q of [0, n / 2, n]) { x.beginPath(); x.moveTo(q, 0); x.lineTo(q, n); x.moveTo(0, q); x.lineTo(n, q); x.stroke(); } } } };
  let kubbe = null, zemin = {}, masa = null, yildiz = null, simdi = '', bosluk = false;
  const izle = o => { o.frustumCulled = false; o.onBeforeRender = (r, s, c) => { o.matrixWorld.makeTranslation(c.position.x, c.position.y, c.position.z); o.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse, o.matrixWorld); }; return o; };   // gök kamerayla birlikte gider: hep sonsuz uzakta
  G.GOK = GOK; G.ZEMIN = ZEMIN; G.rs = rs; G.ciz = ciz;   // ortamların listesi ve resimleri: konular/cevre.js
  const gokDoku = new Map(); let tezgah = false, yol = null;
  function gokAl(k) { let t = gokDoku.get(k); if (t) gokDoku.delete(k); else { t = doku(GOK[k]()); if (gokDoku.size > 3) { const [e, d] = gokDoku.entries().next().value; d.dispose(); gokDoku.delete(e); } } gokDoku.set(k, t); return t; }   // en çok 4 arka plan bellekte tutulur
  const zeminMat = (t, z, ad, cim) => { const m = new Std({ map: t, roughness: z.pur || 0.9 }); m.userData.los = { value: 1 };
    m.onBeforeCompile = sh => { sh.uniforms.uUfuk = { value: new T.Vector3(...z.renk) }; sh.uniforms.uLos = m.userData.los;   // çimen iki ölçekte örneklenir (tekrar belli olmasın); uzakta ufuk rengine karışır
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'uniform vec3 uUfuk; uniform float uLos;\nvoid main() {').replace('#include <map_fragment>', cim ? 'vec4 d1 = texture2D( map, vMapUv ), d2 = texture2D( map, vMapUv * 0.137 + 0.31 ); vec3 cm = d1.rgb * mix( vec3( 1.0 ), d2.rgb * 4.6, 0.55 ); diffuseColor.rgb *= mix( cm, vec3( dot( cm, vec3( 0.3, 0.6, 0.1 ) ) ) * vec3( 1.06, 1.02, 0.86 ), 0.38 );' : '#include <map_fragment>')
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>\n gl_FragColor.rgb = mix( gl_FragColor.rgb, uUfuk, smoothstep( ${(z.yak || 16).toFixed(1)}, ${(z.uz || 95).toFixed(1)}, length( vViewPosition ) ) ) * uLos;`); };
    m.customProgramCacheKey = () => 'zemin' + ad; return m; };
  // ODA: dört duvar ve tavan, gerçek ölçüde. Yüzeyler yalnız içeriden görünür: kamera odanın dışına çıksa da duvar sahneyi örtmez
  let oda = null, fon = null, olcu = { m: 0.265 }; const resim = new Map();
  const resimAl = (ad, f) => { let t = resim.get(ad); if (t) resim.delete(ad); else { t = doku(f()); if (resim.size > 3) { const [e, d] = resim.entries().next().value; d.dispose(); resim.delete(e); } } resim.set(ad, t); return t; };
  const tavanResmi = () => doku(ciz(256, 256, (x, n) => { x.fillStyle = '#8f9397'; x.fillRect(0, 0, n, n); x.strokeStyle = 'rgba(60,64,70,.55)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, n); x.moveTo(0, i * 64); x.lineTo(n, i * 64); x.stroke(); } x.fillStyle = '#fbfaf2'; x.fillRect(68, 100, 120, 26); }), true);
  // SAHNEDEKİ EŞYA: sahnede gerçeği varsa arka plana aynısı çizilmez (tahta, ocak, ayaklı masa); duvar tahtası (FZ.tahta) odanın asıl tahtası olur
  let esya = { yok: '', tahta: null };
  const TAHTA = new Set([0x111827, 0x0f172a, 0x14532d, 0xf8fafc]);
  const esyaBul = (g, y) => { const e = { yok: '', tahta: null }, S = new T.Vector3(), b = new T.Box3(), yok = new Set(); g.updateMatrixWorld(true);
    g.traverse(o => { if (o.userData.kit === 'ocak') yok.add('O'); if (!o.isMesh || !o.geometry) return; const t = o.userData.tahta; if (!t && !(o.material.color && TAHTA.has(o.material.color.getHex()))) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).getSize(S); if (!t && !(S.x > 1.4 && S.y > 0.9 && S.z < 0.2)) return;
      yok.add('T'); if (t && t.tur === 'duvar' && (!e.tahta || t.w > e.tahta.w)) e.tahta = { w: t.w, x: b.getCenter(S).x, z: b.min.z - 0.03 }; });
    if (y.o && y.o.masa) yok.add('M'); e.yok = [...yok].sort().join(''); return e; };
  function odaKur() { const O = G.ORTAM[simdi], pl = G.plate; if (oda) oda.visible = !!O.oda; if (fon) fon.visible = !!O.fon;
    if (O.oda) { const d = G.ODA[O.oda], tb = esya.tahta, y0 = tezgah ? -0.9 / olcu.m : olcu.taban ? -olcu.taban / olcu.m : -0.004, yk = 190 * d.px / olcu.m, dv = 512 * d.px / olcu.m, ge = Math.max(11, Math.max(pl.scale.x, pl.scale.z) / 2 + 5); let cx = pl.position.x, cz = pl.position.z, n = 1; while (n * dv / 2 < ge && n < 6) n++;
      if (tb) for (;; n++) { const h = n * dv / 2, k = d.yer / 512, j = Math.max(0, Math.min(n - 1, Math.round((tb.x + h - cx) / dv - k))); cz = tb.z + h; const c = tb.x + h - (k + j) * dv; if (h - Math.abs(c - cx) >= Math.min(ge, 11) || n > 6) { cx = c; break; } }   // SAHNE TAHTASI: arka duvar tahtanın hemen arkasına gelir; oda, duvardaki tahta yeri sahne tahtasına denk gelecek kadar yana kayar
      if (!oda) { oda = new T.Group(); G.scene.add(oda); oda.w = [0, 1, 2, 3].map(i => { const g = new T.PlaneGeometry(1, 1); g.translate(0, 0.5, 0); const w = new T.Mesh(g, new Bas({ toneMapped: false })); w.rotation.y = -i * Math.PI / 2; oda.add(w); return w; }); oda.t = new T.Mesh(new T.PlaneGeometry(1, 1), new Bas({ map: tavanResmi(), toneMapped: false })); oda.t.rotation.x = Math.PI / 2; oda.add(oda.t); oda.children.forEach(q => { q.userData.golgesiz = true; }); }
      const h = n * dv / 2, t = resimAl('oda' + O.oda + esya.yok, () => d.ciz(esya.yok)), kis = O.kis || 1;
      oda.w.forEach((w, i) => { w.scale.set(2 * h, yk, 1); w.position.set(cx - Math.sin(-i * Math.PI / 2) * h, y0, cz - Math.cos(-i * Math.PI / 2) * h); w.material.map = t; w.material.color.setScalar(kis * [0.66, 0.57, 0.63, 0.57][i]); w.material.needsUpdate = true; const V = w.geometry.attributes.uv; for (let q = 0; q < 4; q++) V.setX(q, i * n * 0.5 + (q % 2) * n * 0.5); V.needsUpdate = true; });   // her duvar resmin tam katını alır: eşyalar köşede bölünmez
      oda.t.scale.set(2 * h, 2 * h, 1); oda.t.position.set(cx, y0 + yk, cz); oda.t.material.color.setScalar(kis * 0.6); const tv = oda.t.geometry.attributes.uv, k = Math.max(1, Math.round(2 * h * olcu.m / 2.4)); for (let q = 0; q < 4; q++) tv.setXY(q, (q % 2) * k, (q >> 1) * k); tv.needsUpdate = true;
      const z = zemin[O.z]; z.position.y = y0; z.position.x = cx; z.position.z = cz; z.scale.set(h / 140, 1, h / 140); const ol = ZEMIN[O.z].olc * 0.265 / olcu.m, U = z.geometry.attributes.uv, P = z.geometry.attributes.position; for (let q = 0; q < U.count; q++) U.setXY(q, P.getX(q) * h / 140 / ol, P.getZ(q) * h / 140 / ol); U.needsUpdate = true;   // döşeme de aynı ölçüde
    }
    if (O.fon) { const d = G.FON[O.fon], R = 2048 * d.px * d.n / olcu.m / 6.28318, k = Math.min(1, 125 / R);      // çok uzaktaki yapı aynı görünüş açısıyla 125 birime çekilir
      if (!fon) { const g = new T.CylinderGeometry(1, 1, 1, 96, 1, true); g.translate(0, 0.5, 0); fon = new T.Mesh(g, new Bas({ side: T.BackSide, transparent: true, alphaTest: 0.02, depthWrite: false, toneMapped: false })); fon.renderOrder = -90; fon.userData.golgesiz = true; fon.frustumCulled = false; G.scene.add(fon); }
      const t = resimAl('fon' + O.fon, d.ciz); t.repeat.set(-d.n, 1); fon.material.map = t; fon.material.needsUpdate = true; fon.visible = true; fon.scale.set(R * k, 320 * d.px / olcu.m * k, R * k); fon.position.set(pl.position.x, 0, pl.position.z); } }
  function cevreKur(tur) { const S = G.scene, O = G.ORTAM[tur], k = O.g, zk = O.z;
    if (!kubbe) { kubbe = new T.Mesh(new T.SphereGeometry(150, 48, 32), new Bas({ side: T.BackSide, depthWrite: false, toneMapped: false })); izle(kubbe); kubbe.renderOrder = -100; kubbe.userData.golgesiz = true; S.add(kubbe); }
    kubbe.material.map = k ? gokAl(k) : null; if (k) kubbe.material.color.setScalar(O.kis || 1); else kubbe.material.color.setHex(0x24282f).multiplyScalar(O.kis || 1); kubbe.material.needsUpdate = true;
    if (zk && !zemin[zk]) { const z = ZEMIN[zk], t = doku(ciz(z.boy, z.boy, (x, n) => z.ciz(x, n)), true), g = O.oda ? new T.PlaneGeometry(280, 280) : new T.CircleGeometry(140, 64); g.rotateX(-Math.PI / 2); const P = g.attributes.position, V = g.attributes.uv; for (let i = 0; i < P.count; i++) V.setXY(i, P.getX(i) / z.olc, P.getZ(i) / z.olc);
      const o = zemin[zk] = new T.Mesh(g, zeminMat(t, z, zk, zk === 'dis')); o.position.y = z.y; o.receiveShadow = true; o.userData.golgesiz = true; S.add(o); }
    if (O.yol && !yol) { const z = G.YOL, g = new T.PlaneGeometry(220, z.en); g.rotateX(-Math.PI / 2); const V = g.attributes.uv; for (let i = 0; i < V.count; i++) V.setX(i, V.getX(i) * 220 / z.en); yol = new T.Mesh(g, zeminMat(doku(ciz(512, 512, (x, n) => z.ciz(x, n)), true), z, 'yol')); yol.position.y = 0.006; yol.receiveShadow = true; yol.userData.golgesiz = true; S.add(yol); }
    if (yol) yol.visible = !!O.yol; tezgah = !!O.masa && !olcu.yer;
    if (tezgah && !masa) { masa = new T.Group(); S.add(masa); const dolap = new Std({ color: 0x70757c, roughness: 0.55 }), ic = new Std({ color: 0x4d5259, roughness: 0.6 }); masa.g = new T.Mesh(new T.BoxGeometry(1, 3, 1), dolap); masa.p = new T.Mesh(new T.BoxGeometry(1, 0.22, 1), ic); masa.add(masa.g, masa.p); }   // deney tezgâhının dolaplı gövdesi
    if (k === 'uzay' && !yildiz) { yildiz = new T.Group(); S.add(yildiz); const r = rs(733); [[2600, 1.3, 0.55], [420, 2.1, 0.85], [60, 3.2, 1]].forEach(([n, b, op]) => { const P = [], C = []; for (let i = 0; i < n; i++) { let y = r() * 2 - 1, a = r() * 6.2832, q = Math.sqrt(1 - y * y), v = r(); if (i % 5 < 2) { const X = q * Math.cos(a), Z = q * Math.sin(a), d = (X * .46 + y * .79 + Z * .405) * (.75 + .2 * r()), e = [X - .46 * d, y - .79 * d, Z - .405 * d], b = Math.hypot(...e); y = e[1] / b; a = Math.atan2(e[2], e[0]); q = Math.sqrt(1 - y * y); }   // yıldızların çoğu Samanyolu kuşağında
      const c = v < .15 ? [1, .84, .7] : v < .35 ? [.74, .84, 1] : [1, 1, 1]; P.push(q * Math.cos(a) * 145, y * 145, q * Math.sin(a) * 145); C.push(...c); }   // yıldızlar ayrı noktalar: keskin görünür
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); const o = izle(new T.Points(g, new T.PointsMaterial({ size: b * Math.min(2, window.devicePixelRatio || 1), sizeAttenuation: false, vertexColors: true, transparent: true, opacity: op, depthWrite: false, toneMapped: false }))); o.renderOrder = -99; yildiz.add(o); }); }
    if (yildiz) yildiz.visible = k === 'uzay';
    for (const q in zemin) zemin[q].visible = q === zk; if (zk) zemin[zk].material.userData.los.value = O.kis || 1; if (masa) masa.visible = tezgah;
    simdi = tur; G.tabla(); }
  // tezgâh üstü (plate): laboratuvarda deney masası, açık havada görünmez (yer çimendir)
  G.tabla = () => { const pl = G.plate; if (!pl) return; const gor = tezgah || (simdi === 'uzay' && !bosluk); pl.visible = gor; if (G.izgara) G.izgara.visible = gor;
    if (masa && tezgah) { const w = pl.scale.x, d = pl.scale.z; masa.g.scale.set(Math.max(1, w - 0.7), 1, Math.max(1, d - 0.7)); masa.g.position.set(pl.position.x, -1.68, pl.position.z); masa.p.scale.set(Math.max(1, w - 1), 1, Math.max(1, d - 1)); masa.p.position.set(pl.position.x, -3.29, pl.position.z); }
    if (simdi) odaKur(); };
  // Sahnenin ortamı: önce sahnenin kendi isteği, sonra konular/cevre.js'deki YER listesi (konu + sahne simgesi), listede yoksa içindeki cisme göre
  let yerler = null;
  // koyu fonda (uzay, atom) kaybolan koyu ya da lacivert çizgiler ve ince çubuklar açılır; her malzeme bir kez
  const aydinlat = o => { const m = o.material; if (!m || Array.isArray(m) || !m.color || m.userData.acik) return; const ince = o.isLine || (m.isMeshBasicMaterial && !m.map) || (o.geometry && /Cylinder|Tube/.test(o.geometry.type)); if (!ince || o.userData.vektor) return; m.userData.acik = 1; const c = m.color, b = Math.max(c.r, c.g, c.b); if (b < 0.02 && !o.isLine) return;
    if (b < 0.4) c.lerp(new T.Color(0xdbe7f5), 0.72); else if (c.b > 2.2 * Math.max(c.r, c.g)) c.lerp(new T.Color(0x9fd0ff), 0.5); };
  const yerAl = M => { if (!yerler || !yerler.has(M.group)) { yerler = new Map(); const H = G.konular ? G.konular() : {}; for (const k in H) for (const t of ['gorevler', 'dersler', 'yorum']) (H[k][t] || []).forEach(m => { if (!m.group || yerler.has(m.group)) return; const y = G.YER[k]; yerler.set(m.group, { k, t: y ? (y[1] && y[1][m.icon]) || y[0] : null, o: G.OLCU[k + m.icon] }); }); if (!yerler.has(M.group)) yerler.set(M.group, { k: '', t: null, o: M.group.userData.olcu }); } return yerler.get(M.group); };
  G.cevreSec = M => { if (!M || !M.group || !G.scene) return; const y = yerAl(M); let t = M.group.userData.cevre || y.t;
    if (!t) { let dis = false; M.group.traverseVisible(o => { if (!dis && o.userData.kit && DIS.has(o.userData.kit)) dis = true; }); t = dis ? 'dis' : 'lab'; }
    const bs = !!G.ORTAM[t].bos && !M.group.userData.zemin;   // gök cisimleri ve atomlar masada değil boşlukta durur
    if (bs) M.group.traverse(aydinlat);
    if (!y.e || !y.e.yok && !y.kur) { y.e = esyaBul(M.group, y); y.kur = M.group.children.length > 0; }
    const te = M.group.userData.tezgah, ye = te ? !te() : (y.o && y.o.yer) || 0, im = t + (y.o ? y.o.m : '') + '/' + ye + y.e.yok + (y.e.tahta ? y.e.tahta.x + ',' + y.e.tahta.z : ''); if (im !== G._im || bs !== bosluk) { G._im = im; esya = y.e; olcu = Object.assign({ m: G.ORTAM[t].m || 1 }, y.o, { yer: ye }); bosluk = bs; cevreKur(t); } };
  G.cevre = () => simdi;

  // ---------- KAMERA SİSTEMİ: oyunlardaki 1. şahıs ve 3. şahıs kamerası ----------
  // Yalnız isteyen sahnede çalışır (sahnenin kamOzel'i bunlardan birini döndürür); öbür sahnelerin kamerası değişmez.
  //   birinci({ goz, bak, yukari, fov })                : gözün içinden bakış. Ekranı sürüklemek başı çevirir.
  //   ucuncu({ hedef, ileri, yukari, uzak, yuksek, fov, durum }) : cismin arkasından ve üstünden izler. Ekranı sürüklemek cismin çevresinde döndürür, yaklaştırma çalışır.
  //     yer (isteğe bağlı): kameranın yeri; kıvrılan yolda (döngü) cismin arkasındaki yol noktası verilir ki kamera yolun dışına çıkmasın
  //     durum: sahnenin sakladığı boş nesne ({}); yumuşatma burada tutulur, durum.zipla = true ise kamera anında yerine geçer.
  const sinirla = (v, a, b) => Math.max(a, Math.min(b, v)), YY = new T.Vector3(0, 1, 0);
  const KAM = G.KAMERA = {
    // ---- KAMERA SEÇİCİ (◀ kamera adı ▶): bütün sahnelerde aynıdır ----
    // Her sahnede iki kamera hazırdır: Odakla (hareket eden cismi izler) ve Ortala (bütün sahne). Sahne kendi kameralarını kamListe() ile ekler: [{ id, ad }]
    // (ör. hız trenine takılan 1. ya da 3. şahıs). Yeni bir ortak kamera gerekirse HAZIR listesine eklenir.
    HAZIR: [{ id: 'odak', ad: 'Odakla' }, { id: 'genel', ad: 'Ortala' }], son: 'odak',
    sahne: () => { const A = window.AKIS, sc = A && A._sc; return sc && typeof GAME !== 'undefined' && GAME.M && sc.S === GAME.M.S ? sc : null; },
    liste() { const sc = KAM.sahne(); return sc && sc.kamListe ? [...KAM.HAZIR, ...sc.kamListe()] : KAM.HAZIR; },
    /** yon: −1 önceki, +1 sonraki kamera; 0: seçili kameraya geri dön (elle çevrildikten sonra) */
    sec(yon) { const L = KAM.liste(), i = Math.max(0, L.findIndex(k => k.id === KAM.son)); AKIS.kamDurum(L[(i + yon + L.length) % L.length].id); KAM.yaz(); },
    /** Seçicideki ad her karede denetlenir; yalnız değişince yazılır. Elle çevrilmiş (serbest) kamerada ad sönük durur */
    yaz() { const m = AKIS.kamMod || 'odak', ser = m === 'serbest'; if (!ser) KAM.son = m; const L = KAM.liste(), k = L.find(q => q.id === KAM.son) || L[0], y = k.ad + ser + L.length; if (y === KAM.yazi) return; const b = document.getElementById('bKam'); if (!b) return; KAM.yazi = y; b.children[1].textContent = k.ad; b.children[2].innerHTML = L.map(q => `<u class="${q === k ? 'v' : ''}"></u>`).join(''); b.classList.toggle('on', !ser); },
    birinci({ goz, bak, yukari = YY, fov = 78 }) { return { tur: 1, p: goz, bak, u: yukari, fov, yakin: 0.03 }; },
    ucuncu({ hedef, ileri, yukari = YY, uzak = 5, yuksek = 1.8, fov = 55, durum = {}, yer = null }) { const d = durum, z = performance.now(), dt = Math.min(0.5, (z - (d.z || z)) / 1000); d.z = z;
      if (!d.i || d.zipla || d.h.distanceTo(hedef) > 8) { d.i = ileri.clone(); d.u = yukari.clone(); d.zipla = false; } else { const k = 1 - Math.exp(-5 * dt); d.i.lerp(ileri, k); d.u.lerp(yukari, k); if (d.i.lengthSq() < 1e-3) d.i.copy(ileri); if (d.u.lengthSq() < 1e-3) d.u.copy(yukari); d.i.normalize(); d.u.normalize(); } d.h = hedef.clone();   // yön ve yatış yumuşakça izlenir, cismin yeri gecikmez
      return { tur: 3, bak: hedef.clone().addScaledVector(d.i, uzak * 0.35), h: hedef, ofs: yer ? yer.clone().sub(hedef) : d.i.clone().multiplyScalar(-uzak).addScaledVector(d.u, yuksek), u: d.u.clone(), fov, yakin: 0.1 }; },
    /** Seçilen görünüşü kameraya uygular; k yoksa false döner ve olağan kamera sürer. usr: kullanıcının döndürme/yaklaştırma ayarı */
    uygula(cam, k, usr) { const kisi = k && k.tur, fov = !kisi ? 36 : kisi === 1 ? sinirla(k.fov * usr.zoom, 30, 95) : k.fov, yakin = kisi ? k.yakin : 0.1; if (cam.fov !== fov || cam.near !== yakin) { cam.fov = fov; cam.near = yakin; cam.updateProjectionMatrix(); } if (!kisi) return false;
      cam.up.copy(k.u); if (kisi === 1) { cam.position.copy(k.p); cam.lookAt(k.bak); cam.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(sinirla(usr.pitch, -1.1, 1.1), -usr.yaw, 0, 'YXZ'))); }
      else { const s = new T.Vector3().crossVectors(k.u, k.ofs).normalize(), y = new T.Vector3().crossVectors(k.ofs, s).normalize(), a = Math.atan2(k.ofs.dot(k.u), k.ofs.length()), o = k.ofs.clone().applyAxisAngle(s, -sinirla(usr.pitch, -0.3 - a, 1.3 - a)).applyAxisAngle(k.u, usr.yaw).multiplyScalar(usr.zoom), g = Math.min(1, Math.abs(usr.yaw)); cam.up.copy(usr.pitch > 0.6 ? y : k.u); cam.position.copy(k.h).add(o); cam.lookAt(k.bak.clone().lerp(k.h, g)); }   // çevresinde dönünce bakış cismin kendisine gelir
      cam.up.set(0, 1, 0); return true; } };

  // ---------- GÖSTERGELER: ölçü aleti göstergeleri ekranda istenen yere taşınıp sabitlenir (bütün laboratuvarlar) ----------
  // Gösterge TUTMA kadar basılı tutulunca (yeşil çizgi dolar) yerinden kalkar, sürüklenir ve bırakıldığı yere sabitlenir; 📌 ile alttaki yerine döner. Kısa dokunuş göstergenin kendi işini yapar.
  //   const g = GRAFIK.GOSTERGE.kur({ kok, alt, px, ses, yerler, kaydet, kalkti, yenile })
  //     kok: ekran katmanı, alt: göstergelerin olağan sırası, px(e): dokunma → 1920×1080 noktası, yerler: saklanan yerler { anahtar: [x, y, en] }, kaydet(): yerleri sakla, kalkti(): taşıma başladı, yenile(): yazı boyları yeniden hesaplansın
  //   g.ekle(d, anahtar): d göstergesi (alt'a konmuş .o) taşınır olur · g.bosalt(): sabitlenenleri kaldırır · g.sik(): sıra kalabalıksa küçültür
  const GOS = G.GOSTERGE = { TUTMA: 3000, EN: 250, css: false,
    kur({ kok, alt, px, ses = () => {}, yerler, kaydet = () => {}, kalkti = () => {}, yenile = () => {} }) {
      if (!GOS.css) { GOS.css = true; const c = document.createElement('style'); c.textContent = `.sbO .o{touch-action:none;cursor:grab}.sbO .o.tas{cursor:grabbing;opacity:.92;box-shadow:0 24px 46px rgba(0,0,0,.6),0 0 0 4px #22c55e;animation:none}.sbO .o::after{content:'';position:absolute;left:14px;right:14px;bottom:4px;height:7px;border-radius:4px;background:#16a34a;transform:scaleX(0);transform-origin:left;pointer-events:none}.sbO .o.bek::after{transform:scaleX(1);transition:transform ${(GOS.TUTMA - 300) / 1000}s linear .3s}.sbO .o{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}#sbOs{position:absolute;inset:0;z-index:5;pointer-events:none}#sbOs .o{position:absolute;animation:none}.sbO .o>u{display:none}#sbOs .o>u{display:block;position:absolute;left:-10px;top:-12px;width:40px;height:40px;border-radius:50%;background:#16a34a;border:3px solid #fde68a;font:900 19px/34px Inter;text-align:center;text-decoration:none;cursor:pointer}`; document.head.appendChild(c); }
      const OS = document.createElement('div'); OS.id = 'sbOs'; OS.className = 'sbO'; kok.appendChild(OS); let no = 0; const sik = () => alt.classList.toggle('az', alt.children.length > 3);
      const sabitle = (d, x, y, en) => { if (d.parentNode !== OS) { d.style.width = (en || Math.max(GOS.EN, d.offsetWidth)) + 'px'; OS.appendChild(d); sik(); yenile(); } const w = d.offsetWidth, h = d.offsetHeight; x = Math.max(12, Math.min(1908 - w, x)); y = Math.max(14, Math.min(1068 - h, y)); d.style.left = x + 'px'; d.style.top = y + 'px'; return [Math.round(x), Math.round(y), w]; };
      /** Kaydırma çubukları ekranın en üst katmanındadır: sabitlenen göstergenin altında kalan bölümleri kesilir (saniyede birkaç kez çağrılır) */
      const cubuk = () => { const K = [...OS.children].map(d => d.getBoundingClientRect()); kok.querySelectorAll('.kcbVar').forEach(el => { const t = el._kcb; if (!t) return; const r = t.getBoundingClientRect(); let u = 0, a = 0; if (r.height) K.forEach(k => { if (k.right < r.left || k.left > r.right || k.bottom < r.top || k.top > r.bottom) return; if (k.top - r.top > r.bottom - k.bottom) a = Math.max(a, r.bottom - k.top); else u = Math.max(u, k.bottom - r.top); }); const o = t.offsetHeight / (r.height || 1), c = u || a ? `inset(${(u * o).toFixed(0)}px 0 ${(a * o).toFixed(0)}px 0)` : ''; if (t._kes !== c) { t._kes = c; t.style.clipPath = c; } }); };
      return { sik, cubuk, bosalt() { OS.innerHTML = ''; no = 0; },
        ekle(d, k) { const sira = no++; d._sira = sira; const pim = document.createElement('u'); pim.title = 'Göstergeyi alttaki yerine geri koy'; pim.textContent = '📌'; d.appendChild(pim); if (yerler[k]) sabitle(d, ...yerler[k]);
          pim.onclick = () => { ses('snap'); delete yerler[k]; kaydet(); d.style.cssText = 'animation:none'; alt.insertBefore(d, [...alt.children].find(q => q._sira > sira) || null); sik(); yenile(); };
          d.oncontextmenu = e => e.preventDefault();
          d.addEventListener('click', e => { if (d._tasindi) { e.stopPropagation(); e.preventDefault(); } }, true);   // taşıma bitince dokunuş sayılmasın
          d.onpointerdown = e => { d._tasindi = false; if (e.button || e.target.closest('b,u')) return; const a = px(e), r = d.getBoundingClientRect(), p0 = px({ clientX: r.left, clientY: r.top }), dx = a.x - p0.x, dy = a.y - p0.y; let y = null, hazir = false, son = a;
            const birak = ms => setTimeout(() => { d._tasindi = false; }, ms), zam = setTimeout(() => { hazir = d._tasindi = true; d.classList.remove('bek'); d.classList.add('tas'); kalkti(); ses('snap'); }, GOS.TUTMA); d.classList.add('bek');
            const bit = () => { clearTimeout(zam); d.classList.remove('bek', 'tas'); removeEventListener('pointermove', g); removeEventListener('pointerup', u); removeEventListener('pointercancel', u); };
            const g = q => { if (q.pointerId !== e.pointerId) return; const b = px(q); if (!hazir) { if (Math.hypot(b.x - a.x, b.y - a.y) > 30) { d._tasindi = true; bit(); birak(400); } else son = b; return; } if (!y && Math.hypot(b.x - son.x, b.y - son.y) < 6) return; y = sabitle(d, b.x - dx, b.y - dy); };
            const u = q => { if (q.pointerId !== e.pointerId) return; bit(); if (y) { yerler[k] = y; kaydet(); ses('snap'); } if (hazir) birak(60); };
            addEventListener('pointermove', g); addEventListener('pointerup', u); addEventListener('pointercancel', u); }; } }; } };

  // ---------- 5) Hız ----------
  //  a) Gölge: gölge haritası yalnız gölge düşüren bir cisim yer, biçim ya da görünürlük değiştirince yeniden çizilir (duran sahnede hiç çizilmez).
  //  b) Isıtma: sahne açılırken bütün malzemeler (gizli olanlar da) ekran kartında arka planda derlenir; hazır olana kadar eski görüntü kalır, program donmaz.
  //  c) Kademe: kare süresi uzarsa çözünürlük ve gölge düşer, uzun süre rahatsa bir basamak geri çıkar; son kademe saklanır, sonraki açılış hızlı başlar.
  let gSay = 0, gSon = -1, gBek = 0, gZor = true; const gYer = [0, 0, 0, 0, 0, 0];
  G.golge = () => { const S = G.scene, sm = G.R.shadowMap; S.updateMatrixWorld(); let d = gZor, n = 0, h = 0;
    S.traverseVisible(o => { if (!o.castShadow || !o.geometry) return; n++; h = (h * 31 + o.id) | 0; const m = o.matrixWorld.elements, k = o._gk || (o._gk = new Float64Array(14)), p = o.geometry.attributes.position, v = (p ? p.version || 0 : 0) + (o.instanceMatrix ? o.instanceMatrix.version * 7 + o.count * 1e4 : 0) + o.geometry.drawRange.count % 1e6 * 1e-7 + (o.material.visible === false ? .5 : 0);
      let f = k[12] !== v || k[13] !== o.geometry.id; if (!f) for (let i = 0, j = 0; i < 15; i++) { if ((i & 3) === 3) continue; if (Math.abs(m[i] - k[j++]) > 2e-4) { f = true; break; } }
      if (f) { d = true; for (let i = 0, j = 0; i < 15; i++) if ((i & 3) !== 3) k[j++] = m[i]; k[12] = v; k[13] = o.geometry.id; } });
    const a = G.sun.position, b = G.sun.target.position; [a.x, a.y, a.z, b.x, b.y, b.z].forEach((v, i) => { if (gYer[i] !== v) { gYer[i] = v; d = true; } });
    if (n !== gSay || h !== gSon) { gSay = n; gSon = h; d = true; } if (d) G._gd = true; gBek++;
    if (G._gd && (gZor || gBek > (G.kademe > 2 ? 2 : G.kademe > 0 ? 1 : 0))) { sm.needsUpdate = true; G._gd = false; gZor = false; gBek = 0; } };
  // Isıtma: isit(M) sahne açılırken çağrılır; bekliyor() true iken kare çizilmez (en çok 1,5 s)
  let isi = null; const prg = m => { const q = G.R.properties.get(m).currentProgram; return !q || q.isReady(); };
  // Cihaz arka planda derlemeyi desteklemiyorsa her karede tek program tamamlanır (yük karelere bölünür)
  let esz = null; const bit = new WeakSet();
  G.hazirMi = L => { if (esz === null) esz = !!G.R.extensions.has('KHR_parallel_shader_compile'); if (esz) L.forEach(m => { if (prg(m)) L.delete(m); });
    else for (const m of L) { const q = G.R.properties.get(m).currentProgram; L.delete(m); if (q && !bit.has(q)) { bit.add(q); q.getUniforms(); break; } } return !L.size; };
  G.isit = (M, cam) => { try { G.cevreSec(M); const hep = f => G.scene.children.forEach(c => { if (c === M.group || c.visible) c.traverse(o => { if (o.material && o.geometry) f(o); }); }); isi = { L: G.R.compile({ traverse: hep, traverseVisible() {} }, cam, G.scene), t: performance.now() }; } catch (e) { isi = null; console.warn('ısıtma: ' + e.message + (e.stack || '').split('\n')[1]); } gZor = true; };
  G.bekliyor = () => { if (!isi) return false; if (performance.now() - isi.t < 1500 && !G.hazirMi(isi.L)) return true; isi = null; return false; };
  let top = 0, say = 0, iyi = 0, dustu = 0; const ORAN = [1, 0.85, 0.72, 0.6];
  function kademe(k) { G.kademe = k; G.oran = ORAN[k]; const b = k > 1 ? 2048 : 4096, s = G.sun.shadow; if (s.mapSize.x !== b) { s.mapSize.set(b, b); if (s.map) { s.map.dispose(); s.map = null; } gZor = true; } try { localStorage.setItem('ch_kademe', k); } catch (e) { /* yok say */ } if (typeof fit === 'function') fit(); }
  G.olc = dt => { if (!(dt > 0) || G.sabit || isi) return; if (dt >= 0.05) dt = 0.05; top += dt; if (++say < 60) return; const o = top / say; top = say = 0;
    if (o > 1 / 38 && G.kademe < 3) { dustu++; iyi = 0; kademe(G.kademe + 1); } else if (o < 1 / 56 && G.kademe > 0 && dustu < 2) { if (++iyi > 14) { iyi = 0; dustu++; kademe(G.kademe - 1); } } else iyi = 0; };
  G.kademeYukle = () => { let k = 0; try { k = Math.min(3, Math.max(0, +localStorage.getItem('ch_kademe') || 0)); } catch (e) { /* yok say */ } if (k && !G.sabit) kademe(k); };
  try { G.sabit = localStorage.getItem('ch_grafik') === 'yuksek'; } catch (e) {}
})();
