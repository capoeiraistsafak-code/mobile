'use strict';
// Popit Okulu — motor: ses, 3B sahne, popit tahtası, dokunma. Altyapı "Fizik Oyunları · 3D" ile aynıdır (three.js r160 + WebAudio).
const $ = id => document.getElementById(id), TAU = Math.PI * 2;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const rast = n => Math.floor(Math.random() * n);
const karis = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rast(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const AZ = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ======================= AYARLAR (yalnız bu cihazda saklanır) =======================
const AYAR = { seviye: 2, ad: '', mola: 15, ses: .8, hafif: 'oto' };
try { Object.assign(AYAR, JSON.parse(localStorage.getItem('popit_ayar') || '{}')); } catch (e) {}
const ayarYaz = () => { try { localStorage.setItem('popit_ayar', JSON.stringify(AYAR)); } catch (e) {} };

// ======================= SES (yalnız efekt, tarayıcıda üretilir) =======================
const AU = { ctx: null };
function ac() {
  if (!AU.ctx) {
    const u = navigator.userActivation; if (u && !u.hasBeenActive) return null;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    const c = AU.ctx = new C({ latencyHint: 'interactive' });
    AU.m = c.createGain(); AU.m.gain.value = AYAR.ses;
    const k = c.createDynamicsCompressor(); AU.m.connect(k); k.connect(c.destination);   // aynı anda çok parmak basınca ses patlamasın
    AU.an = c.createAnalyser(); k.connect(AU.an);
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; AU.nb = n;
  }
  if (AU.ctx.state !== 'running') AU.ctx.resume().catch(() => {});
  return AU.ctx;
}
function tone(f, dur, { type = 'sine', vol = .25, at = 0, to = null } = {}) {
  const c = ac(); if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(AU.m); o.start(t); o.stop(t + dur + .05);
}
function noise(dur, { type = 'lowpass', f = 1000, f2 = null, q = 1, vol = .3, at = 0 } = {}) {
  const c = ac(); if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(); s.buffer = AU.nb;
  const fl = c.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(AU.m); s.start(t, Math.random() * .5); s.stop(t + dur + .05);
}
// Hayvan gırtlağı: testere dişi dalga + iki ses yolu süzgeci. p: perde noktaları, a/b: süzgeç noktaları, tit: titreme [Hz, derinlik]
function girtlak({ p, a, b, dur, vol = .5, at = 0, tip = 'sawtooth', tit = null, q = 6 }) {
  const c = ac(); if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = tip;
  const egri = (par, n) => n.forEach((v, i) => i ? par.linearRampToValueAtTime(v, t + dur * i / (n.length - 1)) : par.setValueAtTime(v, t));
  egri(o.frequency, p);
  for (const s of [a, b]) if (s) { const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; egri(f.frequency, s); o.connect(f); f.connect(g); }
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.06, dur * .2)); g.gain.setValueAtTime(vol, t + dur * .65); g.gain.linearRampToValueAtTime(.0001, t + dur);
  let son = g;
  if (tit) { const l = c.createOscillator(), lg = c.createGain(), v = c.createGain(); l.frequency.value = tit[0]; lg.gain.value = tit[1]; v.gain.value = 1 - tit[1]; l.connect(lg); lg.connect(v.gain); g.connect(v); l.start(t); l.stop(t + dur + .05); son = v; }
  son.connect(AU.m); o.start(t); o.stop(t + dur + .05);
}
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], nota = (y, f0 = 523) => f0 * Math.pow(2, y / 12);
const SFX = {
  pop: (k = 1) => { const v = k * (.94 + Math.random() * .12); noise(.03, { type: 'bandpass', f: 1900 * v, q: .8, vol: .55 }); tone(300 * v, .09, { vol: .6, to: 920 * v }); tone(120 * v, .07, { vol: .4, to: 70 }); },
  cik: () => { noise(.02, { type: 'highpass', f: 1500, vol: .15 }); tone(620, .07, { vol: .22, to: 330 }); },
  yumusak: () => { tone(260, .16, { vol: .16, to: 210 }); tone(210, .18, { vol: .13, at: .12, to: 180 }); },
  zil: (y = 0, vol = .28) => { const f = nota(y); tone(f, .9, { vol }); tone(f * 2, .5, { vol: vol * .35 }); tone(f * 3.98, .18, { vol: vol * .2 }); },
  kutla: () => [0, 4, 7, 12].forEach((y, i) => setTimeout(() => SFX.zil(y, .2), i * 110)),
  vus: () => noise(.4, { type: 'bandpass', f: 400, f2: 1800, q: 1, vol: .16 }),
  zip: () => tone(260, .22, { vol: .22, to: 620 }),
  ye: () => { for (let i = 0; i < 3; i++) noise(.08, { type: 'bandpass', f: 900 + i * 150, q: 1.5, vol: .45, at: i * .17 }); },
  duduk: () => { for (const at of [0, .35]) { tone(440, .28, { type: 'triangle', vol: .2, at }); tone(554, .28, { type: 'triangle', vol: .16, at }); } },
};
const HSES = {
  kedi: () => girtlak({ p: [480, 760, 700, 430], a: [700, 1300, 1000, 600], b: [2000, 2500, 2200, 1500], dur: .75, vol: .9, q: 4 }),
  kopek: () => { for (const at of [0, .32]) { girtlak({ p: [330, 260, 140], a: [500, 850, 450], b: [1200, 1500, 900], dur: .17, vol: 1.3, at, q: 3 }); noise(.07, { type: 'bandpass', f: 900, q: 1, vol: .3, at }); } },
  inek: () => girtlak({ p: [115, 150, 145, 105], a: [280, 520, 480, 280], b: [700, 950, 900, 600], dur: 1.35, vol: 1.6, q: 4 }),
  koyun: () => girtlak({ p: [300, 330, 315, 280], a: [650, 750, 700, 600], b: [1700, 1900, 1800, 1600], dur: .95, vol: 1.1, tit: [8, .42], q: 4 }),
  ordek: () => { for (const at of [0, .27, .54]) girtlak({ p: [290, 250, 190], a: [900, 1150, 950], b: [2300, 2500, 2100], dur: .19, vol: 1.2, at, q: 5 }); },
  kurbaga: () => { for (const at of [0, .42]) girtlak({ p: [130, 170, 210], a: [500, 900, 1300], b: [1400, 1800, 2200], dur: .3, vol: 1.2, at, tit: [38, .48], q: 5 }); },
  civciv: () => { for (const at of [0, .16, .32, .56]) tone(2900, .09, { vol: .22, at, to: 3900 }); },
  aslan: () => { girtlak({ p: [90, 130, 110, 60], a: [350, 650, 550, 280], b: [900, 1200, 1000, 600], dur: 1.3, vol: 1.05, tit: [24, .4], q: 2 }); noise(1.1, { type: 'bandpass', f: 500, f2: 220, q: .8, vol: .35 }); },
  fil: () => girtlak({ p: [330, 620, 700, 640, 420], a: [900, 1500, 1700, 1500, 900], b: [2200, 2900, 3000, 2800, 2000], dur: .95, vol: .8, tit: [27, .25], q: 3 }),
  ari: () => girtlak({ p: [215, 235, 205, 240, 215], a: [500, 700, 500, 750, 500], b: [1500, 1800, 1500, 1900, 1500], dur: 1.1, vol: .7, tit: [32, .3], q: 2 }),
  horoz: () => { girtlak({ p: [620, 640], a: [1000, 1100], b: [2300, 2400], dur: .16, vol: .8, q: 4 }); girtlak({ p: [700, 720], a: [1100, 1200], b: [2400, 2500], dur: .16, vol: .8, at: .22, q: 4 }); girtlak({ p: [760, 980, 940, 560], a: [1200, 1500, 1400, 900], b: [2500, 2900, 2700, 2000], dur: .85, vol: .9, at: .44, q: 4 }); },
  maymun: () => [0, .2, .4, .6].forEach((at, i) => girtlak({ p: i % 2 ? [620, 820] : [330, 420], a: i % 2 ? [1000, 1300] : [450, 600], b: [1800, 2100], dur: .15, vol: .9, at, tip: 'triangle', q: 3 })),
};

// ======================= 3B TEMEL =======================
const R3 = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, alpha: true, powerPreference: 'high-performance' });
R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(22, 1, .1, 200);
let gunes;
const isikKur = (s, golge) => {
  s.add(new THREE.HemisphereLight(0xffffff, 0xd8c8e4, 1.7));
  const g = new THREE.DirectionalLight(0xfff6e6, 2.1); g.position.set(-6, 10, 13); s.add(g);
  if (golge) { gunes = g; g.castShadow = true; g.shadow.mapSize.set(1024, 1024); Object.assign(g.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 45 }); g.shadow.bias = -.0012; g.shadow.normalBias = .03; g.shadow.radius = 5; }
};
isikKur(scene, true);
const ORTAM = (() => {   // silikon parlaklığı için stüdyo yansıması
  const s = new THREE.Scene(); s.background = new THREE.Color(0x9aa3b5);
  const pan = (x, y, z, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  pan(-5, 7, 6, 5, 3, 7); pan(6, 3, 5, 2, 5, 3); pan(0, -8, 2, 14, 8, .5);
  const p = new THREE.PMREMGenerator(R3), t = p.fromScene(s, .03).texture; p.dispose(); return t;
})();
scene.environment = ORTAM;

const RENK = { kirmizi: '#ff3347', turuncu: '#ff8418', sari: '#ffcf14', yesil: '#2fc356', mavi: '#1795ff', mor: '#9357ff', pembe: '#ff6db6' };
const RAD = { kirmizi: 'kırmızı', turuncu: 'turuncu', sari: 'sarı', yesil: 'yeşil', mavi: 'mavi', mor: 'mor', pembe: 'pembe' };
const GOK = Object.keys(RENK);
const MATS = {};
function mat(renk, ops = {}) {   // aynı renk tek malzeme: telefonda hızlı çalışsın
  const k = renk + JSON.stringify(ops);
  return MATS[k] || (MATS[k] = new THREE.MeshStandardMaterial({ color: renk, roughness: .36, metalness: 0, envMapIntensity: .55, ...ops }));
}
const YARIM = (() => { const g = new THREE.SphereGeometry(1, 24, 8, 0, TAU, 0, Math.PI / 2); g.rotateX(Math.PI / 2); g.scale(1, 1, .82); xyUV(g, -1, -1, 1, 1); return g; })();
function xyUV(g, x0, y0, x1, y1) { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - x0) / (x1 - x0), (p.getY(i) - y0) / (y1 - y0)); }

// duvar: boyalı tahta, rengi rafa göre değişir
const duvarMat = new THREE.MeshStandardMaterial({ color: '#7fd0ff', roughness: .85, envMapIntensity: .25 });
{ const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) { x.fillStyle = ['#fff', '#f4f4f4', '#fafafa', '#f1f1f1'][i]; x.fillRect(i * 128, 0, 128, 512);
    x.strokeStyle = 'rgba(60,40,60,.07)'; x.lineWidth = 2; for (let k = 0; k < 5; k++) { const a = i * 128 + 14 + k * 24; x.beginPath(); for (let y = 0; y <= 512; y += 16) x.lineTo(a + Math.sin(y / 512 * TAU + k + i) * 5, y); x.stroke(); }
    x.fillStyle = 'rgba(40,20,50,.28)'; x.fillRect(i * 128, 0, 3, 512); x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(i * 128 + 3, 0, 3, 512); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5); t.anisotropy = 4; duvarMat.map = t; }
const duvar = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), duvarMat); duvar.position.z = -1.05; duvar.receiveShadow = true; scene.add(duvar);

// ======================= POPIT TAHTASI =======================
// Şekil = işaretli uzaklık fonksiyonu f(x,y) (içeride eksi). Dış çizgi ızgaradan çıkarılır; harf, rakam, kalp, yıldız hep aynı yoldan üretilir.
const parcaU = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t); };
const cizgiF = (yollar, R) => (x, y) => { let d = 1e9; for (const y1 of yollar) for (let i = 0; i < Math.max(1, y1.length - 1); i++) d = Math.min(d, parcaU(x, y, y1[i], y1[i + 1] || y1[i])); return d - R; };
const icinde = (x, y, p) => { let s = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) s = !s; return s; };
const cokgenF = (p, yuv = 0) => (x, y) => { let d = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) d = Math.min(d, parcaU(x, y, p[j], p[i])); return (icinde(x, y, p) ? -d : d) - yuv; };
function kontur(f, x0, y0, x1, y1, s) {
  const nx = Math.ceil((x1 - x0) / s) + 1, ny = Math.ceil((y1 - y0) / s) + 1, v = new Float32Array(nx * ny), N = new Map();
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[j * nx + i] = f(x0 + i * s, y0 + j * s) || 1e-6;
  const T = [[], [3, 0], [0, 1], [3, 1], [1, 2], [3, 0, 1, 2], [0, 2], [3, 2], [2, 3], [0, 2], [0, 1, 2, 3], [1, 2], [1, 3], [0, 1], [0, 3], []];
  const nk = (i, j, e) => { const [a, b, c, d] = e === 0 ? [i, j, i + 1, j] : e === 1 ? [i + 1, j, i + 1, j + 1] : e === 2 ? [i, j + 1, i + 1, j + 1] : [i, j, i, j + 1];
    const k = (b * nx + a) * 2 + (a === c ? 1 : 0); if (!N.has(k)) { const p = v[b * nx + a], q = v[d * nx + c], t = p / (p - q); N.set(k, { p: [x0 + (a + (c - a) * t) * s, y0 + (b + (d - b) * t) * s], n: [] }); } return N.get(k); };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const m = (v[j * nx + i] < 0) | (v[j * nx + i + 1] < 0) << 1 | (v[(j + 1) * nx + i + 1] < 0) << 2 | (v[(j + 1) * nx + i] < 0) << 3, t = T[m];
    for (let k = 0; k < t.length; k += 2) { const a = nk(i, j, t[k]), b = nk(i, j, t[k + 1]); a.n.push(b); b.n.push(a); }
  }
  const D = []; for (const b of N.values()) { if (b.g) continue; const h = []; let a = b; while (a) { a.g = 1; const z = h[h.length - 1]; if (!z || Math.hypot(z[0] - a.p[0], z[1] - a.p[1]) > s * .4) h.push(a.p); a = a.n.find(q => !q.g); } if (h.length > 5) D.push(h); }
  const kac = h => D.filter(k => k !== h && icinde(h[0][0], h[0][1], k)).length, sekiller = [];
  for (const h of D) if (kac(h) % 2 === 0) { const S = new THREE.Shape(h.map(p => new THREE.Vector2(...p))); for (const k of D) if (kac(k) % 2 === 1 && icinde(k[0][0], k[0][1], h)) S.holes.push(new THREE.Path(k.map(p => new THREE.Vector2(...p)))); S.dis = h; sekiller.push(S); }
  return sekiller;
}
function yumusat(g) {   // kenar dönüşleri pürüzsüz parlasın
  const p = g.attributes.position, n = g.attributes.normal, M = new Map(), K = i => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`;
  for (let i = 0; i < p.count; i++) { const k = K(i); if (!M.has(k)) M.set(k, []); M.get(k).push([n.getX(i), n.getY(i), n.getZ(i)]); }
  for (let i = 0; i < p.count; i++) { const a = [n.getX(i), n.getY(i), n.getZ(i)], t = [0, 0, 0]; if (Math.abs(a[2]) > .97) continue; for (const b of M.get(K(i))) if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] > .45) for (let q = 0; q < 3; q++) t[q] += b[q]; const l = Math.hypot(...t) || 1; n.setXYZ(i, t[0] / l, t[1] / l, t[2] / l); }
  return g;
}
const ekstru = (s, d, b = .13) => yumusat(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 20 }));
const BR = .52;   // baloncuk yarıçapı (tahta birimi)
// noktalar: [x, y, renkAdı]. renk: tahta rengi ya da 'gok' (gökkuşağı şeritleri)
function tahtaYap(f, kutu, noktalar, renk, arka = '#ffffff') {
  const [x0, y0, x1, y1] = kutu, on = kontur(f, x0 - .3, y0 - .3, x1 + .3, y1 + .3, .16);
  for (const [x, y] of noktalar) { const S = on.find(s => icinde(x, y, s.dis)); if (S) { const h = new THREE.Path(); h.absarc(x, y, BR, 0, TAU); S.holes.push(h); } }
  const g = new THREE.Group(), geo = ekstru(on, .3), geo2 = ekstru(kontur((x, y) => f(x, y) - .3, x0 - .7, y0 - .7, x1 + .7, y1 + .7, .2), .12, .1);
  let m = mat(renk === 'gok' ? '#ffffff' : renk);
  if (renk === 'gok') {
    const c = document.createElement('canvas'); c.width = 4; c.height = 256; const q = c.getContext('2d'); GOK.forEach((r, i) => { q.fillStyle = RENK[r]; q.fillRect(0, Math.floor(i * 256 / 7), 4, 38); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; xyUV(geo, x0, y0, x1, y1); m = new THREE.MeshStandardMaterial({ map: t, roughness: .36, envMapIntensity: .55 }); m.ozel = true;
  }
  const a = new THREE.Mesh(geo, m), b = new THREE.Mesh(geo2, mat(arka)); b.position.z = -.3; a.castShadow = b.castShadow = a.receiveShadow = b.receiveShadow = true; g.add(a, b); a.ozel = b.ozel = true;
  g.position.set(-(x0 + x1) / 2, -(y0 + y1) / 2, 0);
  const dis = new THREE.Group(); dis.add(g); dis.en = x1 - x0 + .6; dis.boy = y1 - y0 + .6;
  dis.b = noktalar.map(([x, y, r]) => { const k = kabarcik(RENK[r] || r); k.g.position.set(x, y, .36); k.g.scale.setScalar(BR * 1.03); k.renk = r; g.add(k.g); return k; });
  return dis;
}
// tek silikon baloncuk: k = +1 dışarıda, -1 içeride (yaylı geçiş)
function kabarcik(renk, malzeme) {
  const m = new THREE.Mesh(YARIM, malzeme || mat(renk, { side: THREE.DoubleSide, roughness: .28 })); m.receiveShadow = true;
  const g = new THREE.Group(); g.add(m);
  return { g, m, r: 1, k: 1, v: 0, hedef: 1, ust: true, aktif: true, kaydir: true,
    tik(dt) { if (this.k === this.hedef && !this.v) return; this.v += ((this.hedef - this.k) * 900 - this.v * 26) * dt; this.k += this.v * dt; if (Math.abs(this.k - this.hedef) < .002 && Math.abs(this.v) < .05) { this.k = this.hedef; this.v = 0; } const z = this.k < 0 ? this.k * .72 : this.k; m.scale.z = Math.abs(z) < .03 ? .03 : clamp(z, -1.1, 1.35); },
    bas() { this.ust = false; this.hedef = -1; }, kalk() { this.ust = true; this.hedef = 1; } };
}
function yaziDoku(txt, renk, buyuk = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = renk; x.fillRect(0, 0, 256, 256);
  x.fillStyle = renk === RENK.sari ? '#4a2c00' : '#fff'; x.font = `800 ${Math.round((txt.length > 1 ? 130 : 170) * buyuk)}px "Baloo 2", system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  const o = x.measureText(txt); x.fillText(txt, 128, 128 + (o.actualBoundingBoxAscent - o.actualBoundingBoxDescent) / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// yuvarlak düğme popit: tek büyük baloncuk, üstünde rakam ya da harf
const PADG = [[[1.28, 0], [1.28, .27], [1.21, .39], [1.12, .43], [1.02, .39], [.96, .3], [.96, 0]], [[1.27, -.1], [1.36, 0], [1.36, .12], [1.28, .22], [1, .22]]].map(p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 40).rotateX(Math.PI / 2));
function pad(renk, txt) {
  let mz = null; if (txt) { mz = new THREE.MeshStandardMaterial({ map: yaziDoku(txt, renk), side: THREE.DoubleSide, roughness: .28, envMapIntensity: .5 }); mz.ozel = true; }
  const k = kabarcik(renk, mz), g = new THREE.Group(), a = new THREE.Mesh(PADG[0], mat(renk)), b = new THREE.Mesh(PADG[1], mat('#ffffff'));
  b.position.z = -.3; a.castShadow = b.castShadow = a.receiveShadow = true; k.g.position.z = .3; g.add(a, b, k.g); k.g = g; k.r = 1.36; k.kaydir = false; k.txt = txt; return k;
}
// sabun baloncuğu
const SABUN = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
  vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader: 'varying vec3 n,v;void main(){vec3 N=normalize(n);float f=1.-max(dot(N,normalize(v)),0.);vec3 c=.72+.28*cos(6.283*(f*1.5+vec3(0.,.33,.67)+N.y*.35));float h=smoothstep(.93,.985,dot(N,normalize(vec3(-.5,.62,.6))))+.6*smoothstep(.975,.995,dot(N,normalize(vec3(.55,-.5,.66))));gl_FragColor=vec4(mix(c,vec3(1.),h),clamp(.1+pow(f,2.2)*.95+h*.9,0.,1.));}' });
const TOP = new THREE.SphereGeometry(1, 28, 18);

// ======================= PARÇACIK (patlama damlası, konfeti) =======================
const PN = 160, PI_ = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ roughness: .4 }), PN), PL = Array.from({ length: PN }, () => ({ o: 0 }));
PI_.frustumCulled = false; scene.add(PI_); { const c = new THREE.Color(); for (let i = 0; i < PN; i++) PI_.setColorAt(i, c); }
let pSira = 0; const pM = new THREE.Matrix4(), pC = new THREE.Color();
function sac(p, renkler, n = 12, hiz = 5, boy = .13) {
  n = Math.ceil(n * HAFIF[hafifK].parca); if (AZ) n = Math.min(n, 5);
  for (let i = 0; i < n; i++) { const q = PL[pSira], a = Math.random() * TAU, h = hiz * (.5 + Math.random() * .7); q.o = q.o0 = .5 + Math.random() * .5; q.p = p.clone(); q.v = V3(Math.cos(a) * h, Math.sin(a) * h + 1.5, 1 + Math.random() * 3); q.b = boy * (.5 + Math.random()); PI_.setColorAt(pSira, pC.set(renkler[rast(renkler.length)])); pSira = (pSira + 1) % PN; }
  PI_.instanceColor.needsUpdate = true;
}
function parcaTik(dt) { PL.forEach((q, i) => { if (q.o > 0) { q.o -= dt; q.v.y -= 11 * dt; q.p.addScaledVector(q.v, dt); const s = Math.max(0, q.b * Math.min(1, q.o / q.o0 * 1.6)); pM.makeScale(s, s, s).setPosition(q.p); } else pM.makeScale(0, 0, 0); PI_.setMatrixAt(i, pM); }); PI_.instanceMatrix.needsUpdate = true; }

// ======================= HAFİFLETME: cihaza göre görüntü yükü =======================
// 0 tam görüntü · 1 hafif · 2 en hafif. 'oto' seçiliyken takılma ölçülür, gerekirse bir kademe hafifletilir.
const HAFIF = [
  { ad: 'Tam görüntü', pr: 2, golge: true, ort: true, parca: 1, ara: 0 },
  { ad: 'Hafif görüntü', pr: 1.5, golge: false, ort: true, parca: .6, ara: 0 },
  { ad: 'En hafif görüntü', pr: 1, golge: false, ort: false, parca: .3, ara: 30 },
];
let hafifK = AYAR.hafif === 'oto' ? ((navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2 ? 1 : 0) : +AYAR.hafif;
const olcum = { n: 0, t: 0 };
function hafiflet(k) { hafifK = k; const h = HAFIF[k]; gunes.castShadow = h.golge; scene.environment = h.ort ? ORTAM : null; olcum.n = olcum.t = 0; sigdir(); document.dispatchEvent(new Event('hafif')); }
function hafifOlc(ms) {   // ~1,5 saniyelik kare ortalaması 30 kare/saniyenin altındaysa hafiflet
  if (AYAR.hafif !== 'oto' || hafifK > 1) return;
  if (++olcum.n <= 20) return; olcum.t += Math.min(ms, 200); if (olcum.n >= 65) { const o = olcum.t / 45; olcum.n = olcum.t = 0; if (o > 33) hafiflet(hafifK + 1); }
}

// ======================= GÖRÜŞ: sahne kutusu her ekrana sığar =======================
const EK = { W: 10, H: 10, w: 1, h: 1, pb: 1 };
function sigdir() {
  const w = innerWidth, h = innerHeight, ust = Math.min(84, h * .16), alt = clamp(h * .17, 74, 150), pw = w - 16, ph = h - ust - alt, o = pw / ph;
  EK.w = w; EK.h = h; if (o < 1) { EK.W = 10; EK.H = 10 / o; } else { EK.H = 10; EK.W = 10 * o; }
  EK.pb = pw / EK.W; const Hv = h / EK.pb, d = Hv / 2 / Math.tan(11 * Math.PI / 180); EK.y = (ust - alt) / 2 / EK.pb;
  R3.setPixelRatio(Math.min(HAFIF[hafifK].pr, devicePixelRatio || 1)); R3.setSize(w, h, false);
  cam.aspect = w / h; EK.d = d; cam.updateProjectionMatrix(); kamera(0);
}
function kamera(t) { const s = AZ || hafifK > 1 ? 0 : 1; cam.position.set(Math.sin(t * .35) * .5 * s, EK.y + 1.1 + Math.sin(t * .27) * .25 * s, EK.d); cam.lookAt(0, EK.y, 0); cam.updateMatrixWorld(); }

// ======================= DOKUNMA: en yakın baloncuk (küçük parmak ıskalasa da olur, çok parmak serbest) =======================
const HEDEF = new Set(), _p = V3(), _s = V3();
function ekranda(h) { h.g.getWorldPosition(_p); h.g.getWorldScale(_s); const uz = cam.position.distanceTo(_p); _p.project(cam); return { x: (_p.x + 1) / 2 * EK.w, y: (1 - _p.y) / 2 * EK.h, r: h.r * _s.x * EK.pb * EK.d / uz }; }
function dokun(x, y, kay) {
  let iyi = null, em = 1.4; for (const h of HEDEF) { if (!h.aktif || (kay && !h.kaydir)) continue; const e = ekranda(h), u = Math.hypot(e.x - x, e.y - y) / Math.max(e.r, 20); if (u < (kay ? 1 : em)) { if (u < em) { em = u; iyi = h; } } }
  if (iyi) { TUR.son = SAAT; iyi.dokun(iyi); }
}
{ const P = new Set(), c = $('gl');
  c.addEventListener('pointerdown', e => { e.preventDefault(); ac(); P.add(e.pointerId); dokun(e.clientX, e.clientY, false); });
  c.addEventListener('pointermove', e => { if (P.has(e.pointerId)) for (const q of e.getCoalescedEvents?.() || [e]) dokun(q.clientX, q.clientY, true); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) c.addEventListener(n, e => P.delete(e.pointerId));
  for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault()); }

// ======================= TUR: bir oyunun bir bölümü =======================
let SAAT = 0, TUR = { son: 0 };
addEventListener('unhandledrejection', e => { if (e.reason === IPTAL) e.preventDefault(); });
const IPTAL = Symbol('iptal'), CAN = new Set(), BEKLE = new Set();
const hale = new THREE.Mesh(new THREE.TorusGeometry(1, .07, 12, 48), new THREE.MeshBasicMaterial({ color: '#ffffff' })); hale.visible = false; scene.add(hale);
class Tur {
  constructor() { this.g = new THREE.Group(); scene.add(this.g); this.W = EK.W; this.H = EK.H; this.dik = EK.H > EK.W; this.red = new Set(); this.son = SAAT; this.ipucu = null; }
  soz(f) { return new Promise((ok, no) => { if (this.bitti) return no(IPTAL); this.red.add(no); f(v => { this.red.delete(no); ok(v); }); }); }
  bekle(s) { return this.soz(ok => BEKLE.add({ t: SAAT + s, ok })); }
  iptal() { this.bitti = true; for (const r of this.red) r(IPTAL); this.red.clear(); }
  can(f) { let t = 0; const c = dt => { t += dt; if (f(t, dt) === false) CAN.delete(c); }; CAN.add(c); return c; }
  gec(s, f) { return this.soz(ok => this.can(t => { f(ease(t / s), t); if (t >= s) { ok(); return false; } })); }
  ekle(n, x = 0, y = 0, z = 0) { n.position.set(x, y, z); this.g.add(n); return n; }
  gel(n, gecik = 0) { const s = n.scale.x; n.scale.setScalar(.001); this.can(t => { t -= gecik; if (t < 0) return; const k = clamp(t / .5), e = AZ ? ease(k) : 1 - Math.pow(1 - k, 3) * Math.cos(k * 9); n.scale.setScalar(Math.max(.001, s * e)); if (k >= 1) { n.scale.setScalar(s); return false; } }); return n; }
  git(n, s = .25) { const s0 = n.scale.x; return this.gec(s, k => n.scale.setScalar(Math.max(.001, s0 * (1 - k)))).then(() => { n.visible = false; }); }
  zipla(n, s = .9) { const y = n.position.y, a = n.rotation.z; if (n.zip) return; n.zip = 1; this.can(t => { const k = clamp(t / s); n.position.y = y + Math.abs(Math.sin(k * Math.PI * 2)) * .45 * (1 - k * .5); n.rotation.z = a + Math.sin(k * Math.PI * 4) * .13 * (1 - k); if (k >= 1) { n.position.y = y; n.rotation.z = a; n.zip = 0; return false; } }); }
  salla(n) { if (n.sal) return; const x = n.position.x; n.sal = 1; this.can(t => { const k = clamp(t / .45); n.position.x = x + Math.sin(k * Math.PI * 5) * .16 * (1 - k); if (k >= 1) { n.position.x = x; n.sal = 0; return false; } }); }
  salin(n, a = .1) { if (AZ) return; const f = Math.random() * 6; this.can(t => { n.rotation.y = Math.sin(t * .9 + f) * a * 1.6; n.rotation.x = -.05 + Math.sin(t * .7 + f) * a * .6; }); }
  hedef(h, f) { h.dokun = f; h.aktif = true; HEDEF.add(h); if (h.tik) this.can((t, dt) => { h.tik(dt); }); return h; }
  // popit tahtası: en x boy kutusuna sığar, basılan baloncuk içeri çöker
  tahta(T, x, y, en, boy, f) { T.scale.setScalar(Math.min(en / T.en, boy / T.boy)); this.ekle(T, x, y); this.salin(T, .07); for (const b of T.b) this.hedef(b, () => { if (!b.ust) return; if (f && f(b) === false) { this.yanlis(b); return; } b.bas(); }); return T; }
  hepsi(T, f) { let n = 0; const m = T.b.length; this.ipucu = () => T.b.find(b => b.ust); return this.soz(ok => { for (const b of T.b) b.dokun = () => { if (!b.ust) return; b.bas(); n++; f ? f(n, b, m) : SFX.pop(nota(PENTA[n % 10], 1) * .8); this.damla(b, b.renk); if (n === m) ok(); }; }); }
  damla(h, r) { h.g.getWorldPosition(_p); sac(_p.setZ(1), [RENK[r] || r || '#fff', '#fff'], 5, 3, .09); }
  yanlis(h) { SFX.yumusak(); this.salla(h.g); this.son = -99; }
  // sabun baloncuğunda bir model
  baloncuk(n, x, y, r, ek = {}) {
    const g = new THREE.Group(), s = new THREE.Mesh(TOP, SABUN); s.renderOrder = 5; n.scale.multiplyScalar(.74); g.add(n, s); g.scale.setScalar(r); this.ekle(g, x, y, .6); this.gel(g, Math.random() * .2); this.salin(n, .12);
    if (!AZ) { const f = Math.random() * 6; this.can(t => { s.scale.set(1 + Math.sin(t * 2 + f) * .02, 1 + Math.cos(t * 2.3 + f) * .02, 1); }); }
    return { g, n, s, r: 1, aktif: true, ...ek };
  }
  patla(h, k = 1) { h.aktif = false; h.s.visible = false; SFX.pop(k); h.g.getWorldPosition(_p); sac(_p, ['#ffffff', '#c9f1ff', '#ffd9f1'], 16, 6); const s0 = h.n.scale.x; this.can(t => { const q = clamp(t / .35); h.n.scale.setScalar(s0 * (1 + .38 * ease(q))); return q < 1; }); }
  // seçme: yanlışta ceza yok, doğru baloncuk parlar
  sec(L, dogru, f) { this.ipucu = () => dogru; return this.soz(ok => { for (const h of L) this.hedef(h, () => { if (h !== dogru) { this.yanlis(h); return; } for (const q of L) q.aktif = false; if (h.s) this.patla(h); else { h.bas(); SFX.pop(.8); this.damla(h, '#fff'); } this.ipucu = null; if (f) f(h); ok(h); }); }); }
  yaz(b, k = '') { yaziKoy(b, k); }
  kutla(sesli = true) { if (sesli) SFX.kutla(); for (let i = 0; i < 3; i++) this.bekle(i * .18).then(() => sac(V3((i - 1) * this.W * .28, this.H * .12, 2), Object.values(RENK), 14, 7, .15), () => {}); return this.bekle(1.5); }
  // yerleşim: üstte soru, altta n seçenek
  get ust() { return { x: 0, y: this.H * .235, r: Math.min(this.W * .3, this.H * .215) }; }
  sira(n, y = -this.H * .25, enb = 9) { const ad = Math.min(this.W / n, 5.4), r = Math.min(ad * .46, this.H * .22, enb); return Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * ad, y, r })); }
  izgara(n, W = this.W, H = this.H, y0 = 0) { let e = null; for (let c = 1; c <= n; c++) { const s = Math.ceil(n / c), r = Math.min(W / c, H / s); if (!e || r > e.r + .001) e = { c, s, r }; } return Array.from({ length: n }, (_, i) => { const s = Math.floor(i / e.c), bu = s === e.s - 1 ? n - s * e.c : e.c, ax = Math.min(W / e.c, e.r * 1.25), ay = Math.min(H / e.s, e.r * 1.25); return { x: (i % e.c - (bu - 1) / 2) * ax, y: y0 + ((e.s - 1) / 2 - s) * ay, r: e.r * .46 }; }); }
}
function temizle() {
  HEDEF.clear(); CAN.clear(); BEKLE.clear(); hale.visible = false; if (TUR.g) { scene.remove(TUR.g); at(TUR.g); TUR.g = null; } for (const q of PL) q.o = 0;
}
function at(g) { g.traverse(n => { if (n.ozel) n.geometry.dispose(); if (n.material?.ozel) { n.material.map?.dispose(); n.material.dispose(); } }); }
let calis = false, onceki = 0;
function kare(now) {
  if (!calis) return; requestAnimationFrame(kare);
  const gec_ = now - onceki; if (HAFIF[hafifK].ara && gec_ < HAFIF[hafifK].ara) return;
  hafifOlc(gec_);
  let dt = Math.min(.05, (now - onceki) / 1000) * (window.__hiz || 1); onceki = now; SAAT += dt;
  for (const b of [...BEKLE]) if (SAAT >= b.t) { BEKLE.delete(b); b.ok(); }
  for (let n = Math.ceil(dt / .017), i = 0; i < n; i++) for (const c of [...CAN]) if (CAN.has(c)) c(dt / n);
  // 4 saniye dokunulmazsa (ya da yanlışta) doğru baloncuğun çevresi parlar
  const h = TUR.ipucu && (TUR.hemen || SAAT - TUR.son > 4) ? TUR.ipucu() : null; hale.visible = !!h;
  if (h) { h.g.getWorldPosition(hale.position); h.g.getWorldScale(_s); hale.position.z += .75 * _s.x; hale.scale.setScalar(h.r * _s.x * (1.1 + .1 * Math.sin(SAAT * 6))); }
  parcaTik(dt); kamera(SAAT); R3.render(scene, cam);
}
function dur3B() { calis = false; }
function basla3B() { if (!calis) { calis = true; onceki = performance.now(); requestAnimationFrame(kare); } }
