// Oyun mantığı: oyuncu, yaratıklar, savaş, yakalama, üs.
const ANAHTAR = 'fener-adasi-1';
const YENI = () => ({ sv: 1, xp: 0, can: 110, ac: 100, x: BASLA.x, z: BASLA.z, saat: .1, gun: 1, env: { odun: 0, tas: 0, meyve: 3, kristal: 0, fener: 3, parlak: 0, yemek: 0 }, sapan: 0, yoldas: [], aktif: -1, no: 1, bina: [], gorev: 0, gorulen: {}, toplam: { odun: 0, tas: 0, fener: 0 }, kazandi: 0, ses: 1 });
let S = YENI();
const kayitOku = () => { try { const s = JSON.parse(localStorage.getItem(ANAHTAR)); return s && s.env ? s : null; } catch { return null; } };
const kaydet = () => { if (!oyunda) return; S.x = O.x; S.z = O.z; try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); } catch { } };

const cizer = new THREE.WebGLRenderer({ canvas: document.getElementById('tuval'), antialias: true, alpha: true, powerPreference: 'high-performance' });
cizer.shadowMap.enabled = true; cizer.shadowMap.type = THREE.PCFSoftShadowMap;
const kamera = new THREE.PerspectiveCamera(58, 1, .1, 900);
let olcek = Math.min(devicePixelRatio || 1, 1.75);
function boyutla() { cizer.setPixelRatio(olcek); cizer.setSize(innerWidth, innerHeight); kamera.aspect = innerWidth / innerHeight; kamera.fov = innerWidth < innerHeight ? 70 : 58; kamera.updateProjectionMatrix(); }

// ---------- ses (tamamı kodla üretilir)
let AC = null, muzikT = 0;
function sesAc() { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { } AC?.resume?.(); }
function ton(f, sure = .15, tip = 'sine', g = .12, f2 = f, gecik = 0) {
  if (!AC || !S.ses) return; const t = AC.currentTime + gecik, o = AC.createOscillator(), v = AC.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + sure);
  v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(g, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + sure); o.connect(v).connect(AC.destination); o.start(t); o.stop(t + sure + .02);
}
const SES = {
  vur: () => ton(180, .12, 'square', .06, 70), tok: () => ton(320, .09, 'triangle', .13, 140), al: () => { ton(660, .1, 'sine', .08); ton(990, .14, 'sine', .07, 990, .07); }, at: () => ton(300, .25, 'sine', .08, 900),
  titre: () => ton(520, .12, 'triangle', .1, 600), tuttu: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, .28, 'triangle', .1, f, i * .1)), kacti: () => ton(400, .35, 'sawtooth', .04, 110), acı: () => ton(150, .2, 'sawtooth', .07, 60),
  seviye: () => [392, 523, 659, 784, 1047].forEach((f, i) => ton(f, .3, 'sine', .1, f, i * .08)), buyu: () => ton(240, .4, 'sawtooth', .05, 1200), kur: () => { ton(200, .1, 'square', .05, 120); ton(260, .1, 'square', .05, 150, .12); }, gum: () => ton(90, .5, 'sawtooth', .13, 28), zip: () => ton(260, .15, 'sine', .06, 520),
};
function muzik(dt) { if ((muzikT -= dt) > 0) return; muzikT = [.45, .9, .9, 1.35][Math.random() * 4 | 0]; const d = gece > .5 ? [220, 262, 294, 330, 392] : [392, 440, 523, 587, 659, 784], f = d[Math.random() * d.length | 0]; ton(f, 1.4, 'triangle', .022); if (Math.random() < .3) ton(f / 2, 2, 'sine', .03); }

// ---------- parçacık
const PN = 220, parcalar = [], pm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.13, 0), new THREE.MeshBasicMaterial(), PN); pm.frustumCulled = false; { const c = new THREE.Color(); for (let i = 0; i < PN; i++) pm.setColorAt(i, c); } sahne.add(pm);
function sac(x, y, z, renk, n = 10, hiz = 4, yuk = 3) { for (let i = 0; i < n; i++) { if (parcalar.length >= PN) parcalar.shift(); const a = Math.random() * 6.28, h = Math.random() * hiz; parcalar.push({ x, y, z, vx: Math.cos(a) * h, vz: Math.sin(a) * h, vy: Math.random() * yuk + 1, o: .5 + Math.random() * .5, renk }); } }
function parcaGuncelle(dt) {
  const c = _a; for (let i = parcalar.length; i--;) { const q = parcalar[i]; q.o -= dt; if (q.o <= 0) parcalar.splice(i, 1); else { q.vy -= 9 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; } }
  _o.rotation.set(0, 0, 0); for (let i = 0; i < parcalar.length; i++) { const q = parcalar[i]; _o.position.set(q.x, q.y, q.z); _o.scale.setScalar(Math.min(1, q.o * 2.2)); _o.updateMatrix(); pm.setMatrixAt(i, _o.matrix); pm.setColorAt(i, c.set(q.renk)); }
  pm.count = parcalar.length; pm.instanceMatrix.needsUpdate = true; pm.instanceColor.needsUpdate = true;
}

// ---------- varlıklar
const O = { oyuncu: 1, x: BASLA.x, z: BASLA.z, y: 0, vy: 0, aci: Math.PI, adim: 0, vurT: 0, bekle: 0, hasarT: 9, binek: false, m: yaratikModeli('oyuncu') };
sahne.add(O.m);
const canavarlar = [], mermiler = [], fenerler = [], halkalar = []; let eslik = null, boss = null, hedef = null, oyunda = false, durak = false, zaman = 0, kamYon = 0, kamEgim = .3;
const maxCan = () => 100 + S.sv * 10, xpGerek = sv => 14 + sv * 12;
const guc = (t, sv) => ({ can: Math.round(TUR[t].can * (1 + .13 * (sv - 1))), guc: TUR[t].guc * (1 + .11 * (sv - 1)) });
const uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const donus = (a, b, k) => { let d = (b - a) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; return a + d * Math.min(1, k); };

function yaratik(tur, sv, x, z, rol, veri) {
  const g = guc(tur, sv), m = yaratikModeli(tur), v = { tur, sv, x, z, y: zemin(x, z), aci: Math.random() * 6.28, rol, veri, T: TUR[tur], m, maxCan: g.can, can: veri ? Math.min(veri.can, g.can) : g.can, guc: g.guc, ex: x, ez: z, gx: x, gz: z, dusun: Math.random() * 3, bekle: 1, adim: Math.random() * 6, hiz: 0, ezik: 0, kiz: null, kac: 0 };
  m.position.set(x, v.y, z); sahne.add(m); canavarlar.push(v); return v;
}
const sil = v => { sahne.remove(v.m); const i = canavarlar.indexOf(v); if (i >= 0) canavarlar.splice(i, 1); if (hedef === v) hedef = null; if (eslik === v) { eslik = null; O.binek = false; } for (const c of canavarlar) if (c.kiz === v) c.kiz = null; };
function dogur(yakin) {
  for (let d = 0; d < 60; d++) {
    const a = Math.random() * 6.28, r = yakin ? 14 + Math.random() * 60 : 48 + Math.random() * 50, x = O.x + Math.cos(a) * r, z = O.z + Math.sin(a) * r;
    if (zemin(x, z) < .2 || egim(x, z) > .8 || Math.hypot(x - DORUK.x, z - DORUK.z) < 24 || Math.abs(x) > 115 || Math.abs(z) > 115) continue;
    const ev = S.bina.find(b => b.t === 'ates'); if (ev && uz(ev, { x, z }) < US_YARICAP) continue;
    const l = BIYOM[biyom(x, z)], t = gece > .5 && Math.random() < .35 ? 'pirpir' : l[Math.random() * l.length | 0], u = Math.hypot(x - BASLA.x, z - BASLA.z);
    return yaratik(t, Math.max(1, Math.round(u / 13 + Math.random() * 2 - .8 + (t === 'tuykor' ? 2 : 0))), x, z, 'yabani');
  }
}
function bossKoy() { if (!S.kazandi && !boss) { boss = yaratik('sisdevi', 11, DORUK.x, DORUK.z, 'boss'); boss.can = boss.maxCan = 1150; boss.guc = 25; boss.aci = 0; boss.slam = 4; } }

function yuru(v, hx, hz, hiz, dt) {
  const dx = hx - v.x, dz = hz - v.z, d = Math.hypot(dx, dz); if (d < .15) { v.hiz = 0; return true; }
  const a = Math.min(d, hiz * dt), nx = v.x + dx / d * a, nz = v.z + dz / d * a; v.aci = donus(v.aci, Math.atan2(dx, dz), dt * 9);
  if (yurunur(nx, nz) || v.T.ucar) { v.x = nx; v.z = nz; v.hiz = hiz; } else { v.hiz = 0; v.gx = v.ex; v.gz = v.ez; return true; }
  return d < .3;
}
function canlandir(m, v, dt, hiz) {
  const u = m.userData; v.adim += dt * (2 + hiz * 2.1); const g = Math.min(1, hiz / 3), s = Math.sin(v.adim * 1.7);
  u.bacak.forEach((b, i) => b.rotation.x = Math.sin(v.adim * 1.7 + ((i + (i >> 1)) % 2) * Math.PI) * .75 * g);
  const hizli = u.havada || v.ucuyor; u.kanat.forEach(k => k.rotation.z = -k.userData.k * (v.tur === 'sisdevi' ? 0 : hizli ? Math.sin(zaman * (u.havada ? 24 : 9)) * .7 : v.tur === 'tuykor' ? .95 + Math.sin(zaman * 2) * .06 : Math.abs(s) * .15 * g));
  u.ic.position.y = u.havada ? u.havada + Math.sin(v.adim) * .15 : Math.abs(s) * .1 * g + Math.sin(zaman * 2.5 + v.adim * .1) * .015;
  if (v.ezik > 0) v.ezik -= dt; const e = v.ezik > 0 ? Math.sin(v.ezik * 22) * .16 : 0; u.ic.scale.set(1 + e, 1 - e, 1 + e);
}

// ---------- savaş
function vurgu(vuran, v, guc, el) {
  const k = carpan(el, v.oyuncu ? null : v.T.el), h = Math.max(1, Math.round(guc * k * (.88 + Math.random() * .24))), y = v.y + (v.oyuncu ? 1.8 : v.m.userData.boy);
  if (v.oyuncu) { if (oluyor) return; S.can -= h; O.hasarT = 0; SES.acı(); yazi(O.x, y, O.z, '-' + h, '#ff5a5a'); sars = .25; if (eslik && vuran && !vuran.oyuncu && !eslik.kiz) eslik.kiz = vuran; if (S.can <= 0) bayil(); return; }
  v.can -= h; v.ezik = .28; yazi(v.x, y, v.z, h + (k > 1 ? ' Etkili!' : k < 1 ? ' Zayıf' : ''), k > 1 ? '#ffe08a' : '#fff'); sac(v.x, v.y + 1, v.z, el ? EL[el].renk : '#fff', 7);
  if (v.rol === 'yabani') { v.kiz = vuran || O; if (v.T.huy === 'urkek' && !v.kacti) { v.kac = 2.2; v.kacti = 1; } } else if (v.rol === 'boss') v.kiz = v.kiz || O;
  if (v.can <= 0) yenildi(v);
}
function yenildi(v) {
  sac(v.x, v.y + 1, v.z, '#fff0c9', 22, 6, 5);
  if (v === eslik) { v.veri.can = 0; v.veri.din = 35; bildir(`${v.T.ad} yoruldu, dinleniyor`); sil(v); S.aktif = -1; return; }
  if (v.rol === 'boss') { sil(v); boss = null; zafer(); return; }
  sil(v); xpVer(8 + v.sv * 6); if (Math.random() < .5) ekle('meyve', 1); if (v.T.el === 'tas' || v.T.el === 'simsek') ekle('kristal', 1);
}
function xpVer(n) {
  S.xp += n; while (S.xp >= xpGerek(S.sv)) { S.xp -= xpGerek(S.sv); S.sv++; S.can = maxCan(); SES.seviye(); bildir(`Seviye ${S.sv}! Canın ve gücün arttı`); sac(O.x, O.y + 1, O.z, '#ffe08a', 30, 5, 6); }
  const y = S.yoldas[S.aktif]; if (y) { y.xp += n * .9; while (y.xp >= xpGerek(y.sv)) { y.xp -= xpGerek(y.sv); y.sv++; const g = guc(y.tur, y.sv); if (eslik) { eslik.sv = y.sv; eslik.maxCan = g.can; eslik.can = g.can; eslik.guc = g.guc; } y.can = g.can; bildir(`${TUR[y.tur].ad} ${y.sv}. seviyeye çıktı`); } }
}
let oluyor = 0, sars = 0;
function bayil() { oluyor = 2.2; O.binek = false; ortaYazi('Bayıldın', 'Işık seni geri götürüyor'); }
function uyan() { const b = S.bina.find(b => b.t === 'ates') || BASLA; O.x = b.x + (b.t ? 2.5 : 0); O.z = b.z + 1; O.y = zemin(O.x, O.z); O.vy = 0; S.can = maxCan(); S.ac = Math.max(S.ac, 50); oluyor = 0; for (const c of canavarlar) c.kiz = null; if (boss) { boss.can = boss.maxCan; boss.x = DORUK.x; boss.z = DORUK.z; } ortaYazi(); }
function mermiAt(kim, kime, guc, el, renk, hiz = 17) {
  const m = new THREE.Mesh(MERMI, new THREE.MeshBasicMaterial({ color: renk })); const y = kim.y + (kim.oyuncu ? 1.2 : kim.m.userData.boy * .6); m.position.set(kim.x, y, kim.z); sahne.add(m); mermiler.push({ m, kim, kime, guc, el, hiz, renk, o: 2.2 });
}
const MERMI = new THREE.IcosahedronGeometry(.24, 1);
function mermiGuncelle(dt) {
  for (let i = mermiler.length; i--;) {
    const q = mermiler[i], h = q.kime, a = q.m.position; q.o -= dt; _v.set(h.x, h.y + (h.oyuncu ? 1 : h.m.userData.boy * .5), h.z).sub(a); const d = _v.length(); a.addScaledVector(_v.normalize(), Math.min(d, q.hiz * dt)); if (Math.random() < .4) sac(a.x, a.y, a.z, q.renk, 1, .5, .5);
    const canli = h.oyuncu ? !oluyor : canavarlar.includes(h) && !h.icerde; if (d < .7 || q.o <= 0 || !canli) { if (d < .7 && canli) vurgu(q.kim, h, q.guc, q.el); sahne.remove(q.m); q.m.material.dispose(); mermiler.splice(i, 1); }
  }
}
function halka(x, z, r, sure, renk, bitince) { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: .9, side: THREE.DoubleSide, depthTest: false })); m.position.set(x, zemin(x, z) + .35, z); m.renderOrder = 5; sahne.add(m); halkalar.push({ m, r, t: 0, sure, bitince }); }
function halkaGuncelle(dt) { for (let i = halkalar.length; i--;) { const h = halkalar[i]; h.t += dt; h.m.scale.setScalar(Math.max(.01, h.r * Math.min(1, h.t / h.sure))); if (h.t >= h.sure) { sahne.remove(h.m); h.m.geometry.dispose(); h.m.material.dispose(); halkalar.splice(i, 1); h.bitince?.(); } } }
const dusmanlar = () => canavarlar.filter(c => (c.rol === 'yabani' || c.rol === 'boss') && !c.icerde);

let yetBekle = 0;
function yetenek() {
  if (!eslik || yetBekle > 0 || durak) return; const v = eslik, y = v.T.yet, renk = EL[v.T.el].renk;
  if (y.tip === 'iyi') { const h = Math.round(18 + v.sv * 5); S.can = Math.min(maxCan(), S.can + h); v.can = Math.min(v.maxCan, v.can + h); yazi(O.x, O.y + 2, O.z, '+' + h, '#9dff9d'); halka(O.x, O.z, 4, .5, '#9dff9d'); sac(O.x, O.y + 1, O.z, '#9dff9d', 20); }
  else {
    const h = v.kiz && canavarlar.includes(v.kiz) ? v.kiz : hedef; if (!h || uz(h, O) > 26) return bildir('Yetenek için bir hedefe bak');
    if (y.tip === 'patla') { const { x, z } = h; halka(x, z, 5, .45, renk, () => { sac(x, zemin(x, z) + .5, z, renk, 34, 8, 6); sars = .2; SES.gum(); for (const c of dusmanlar()) if (Math.hypot(c.x - x, c.z - z) < 5) vurgu(v, c, v.guc * 2.4, v.T.el); }); }
    else dusmanlar().filter(c => uz(c, h) < 10).slice(0, 4).forEach(c => mermiAt(v, c, v.guc * (c === h ? 2.2 : 1.5), v.T.el, renk, 24));
  }
  SES.buyu(); yetBekle = 9; yazi(v.x, v.y + v.m.userData.boy + .5, v.z, y.ad, renk);
}

// ---------- oyuncu eylemleri
function hedefSec() {
  let en = null, ep = 1e9; const fx = -Math.sin(kamYon), fz = -Math.cos(kamYon);
  for (const c of dusmanlar()) { const dx = c.x - O.x, dz = c.z - O.z, d = Math.hypot(dx, dz); if (d > 30) continue; const a = Math.acos(kis((dx * fx + dz * fz) / (d || 1), -1, 1)); if (a > (d < 6 ? 1.5 : .55)) continue; const q = d + a * 16 - (c === hedef ? 3 : 0); if (q < ep) { ep = q; en = c; } }
  hedef = en; if (en && !S.gorulen[en.tur]) { S.gorulen[en.tur] = 1; }
}
const yakinKaynak = (r, f) => { let e = null, m = r; for (const k of kaynaklar) if (k.olu <= 0 && (!f || f(k))) { const d = uz(k, O) - VERIR[k.t][2] * .5; if (d < m) { m = d; e = k; } } return e; };
function kaynakVur(k, g = 1) {
  k.can -= g; k.sal = .3; const [e, , ] = VERIR[k.t]; SES.tok(); sac(k.x, k.y + 1, k.z, { odun: '#b57a48', tas: '#c0c8d6', kristal: '#d6a8ff', meyve: '#ff5f86' }[e], 6); ekle(e, e === 'meyve' ? 2 : e === 'kristal' ? (k.can % 2 ? 1 : 0) : 1, k); xpVer(1);
  if (k.can <= 0) { k.olu = e === 'meyve' ? 60 : 110; k.sal = 0; kaynakCiz(k); if (e === 'odun') ekle('odun', 2, k); }
}
function vur() {
  if (O.bekle > 0 || oluyor || durak) return; O.bekle = .42; O.vurT = .3; const g = 7 + S.sv * 2.2;
  const yak = hedef && uz(hedef, O) < (hedef.rol === 'boss' ? 4.6 : 3.4), k = !yak && yakinKaynak(2.6);
  if (yak) { don(hedef); vurgu(O, hedef, g, null); SES.vur(); if (eslik) eslik.kiz = hedef; }
  else if (k) { don(k); kaynakVur(k); }
  else if (S.sapan && hedef && S.env.tas > 0) { S.env.tas--; don(hedef); mermiAt(O, hedef, g * .9, null, '#dfe6f0', 30); SES.at(); if (eslik) eslik.kiz = hedef; }
  else ton(240, .1, 'sine', .03, 120);
}
const don = h => { if (!O.binek) O.aci = Math.atan2(h.x - O.x, h.z - O.z); };
const sansi = (v, tip) => v.rol === 'boss' ? 0 : kis(TUR[v.tur].yakala * (1.15 - .8 * v.can / v.maxCan) * (tip === 'parlak' ? 2 : 1) * kis(1 + (S.sv - v.sv) * .05, .5, 1.3), .03, .97);
const seciliFener = () => S.env.parlak > 0 && (S.parlakSec || !S.env.fener) ? 'parlak' : 'fener';
let firlatBekle = 0;
function firlat() {
  if (firlatBekle > 0 || oluyor || durak) return; const tip = seciliFener(); if (!S.env[tip]) return bildir('Fenerin kalmadı. Menüden üret: 2 odun, 2 taş');
  S.env[tip]--; firlatBekle = .7; O.vurT = .3; SES.at(); const fx = -Math.sin(kamYon), fz = -Math.cos(kamYon), h = hedef; if (h) don(h);
  const hx = h ? h.x : O.x + fx * 12, hz = h ? h.z : O.z + fz * 12, hy = h ? h.y + h.m.userData.boy * .5 : zemin(hx, hz), t = Math.max(.25, Math.hypot(hx - O.x, hz - O.z) / 21), m = kur('fener' + tip, FENER(tip === 'parlak' ? '#7dfff0' : undefined)); m.position.set(O.x, O.y + 1.5, O.z); sahne.add(m);
  fenerler.push({ m, tip, h, vx: (hx - O.x) / t, vz: (hz - O.z) / t, vy: (hy - O.y - 1.5) / t + 9 * t, o: 3, e: 'uc' });
}
function fenerGuncelle(dt) {
  for (let i = fenerler.length; i--;) {
    const f = fenerler[i], a = f.m.position; let bit = false;
    if (f.e === 'uc') {
      f.vy -= 18 * dt; a.x += f.vx * dt; a.y += f.vy * dt; a.z += f.vz * dt; f.m.rotation.x += dt * 9; f.o -= dt;
      const v = dusmanlar().find(c => Math.hypot(c.x - a.x, c.z - a.z) < .9 + c.m.userData.boy * .25 && a.y < c.y + c.m.userData.boy + 1.2);
      if (v && v.rol === 'boss') { bildir('Sis Devi fenere sığmaz, onu yenmelisin'); sac(a.x, a.y, a.z, '#ffe08a', 12); bit = true; }
      else if (v) { f.e = 'tut'; f.v = v; f.t = 0; f.n = 0; v.icerde = 1; f.tutar = Math.random() < sansi(v, f.tip); f.kac = f.tutar ? 3 : 1 + (Math.random() * 2 | 0); f.ax = v.x; f.az = v.z; sac(v.x, v.y + 1, v.z, '#ffe08a', 20); f.m.rotation.set(0, 0, 0); if (hedef === v) hedef = null; }
      else if (a.y < zemin(a.x, a.z) || f.o < 0) { sac(a.x, a.y + .2, a.z, '#ffe08a', 8); if (Math.random() < .5) ekle(f.tip, 1, { x: a.x, y: a.y, z: a.z }); bit = true; }
    } else {
      f.t += dt; const v = f.v, k = kis(f.t / .5, 0, 1); a.set(f.ax, zemin(f.ax, f.az) + .5 + (1 - k) * 1.2, f.az); v.m.scale.setScalar(Math.max(.001, 1 - k)); v.m.position.y = v.y + k * .5;
      if (k === 1) { v.m.visible = false; f.m.rotation.z = Math.sin(f.t * 16) * .3 * Math.max(0, 1 - ((f.t - .5) % .7) * 2.2); const n = Math.floor((f.t - .5) / .7); if (n > f.n) { f.n = n; SES.titre(); sac(a.x, a.y, a.z, '#ffe08a', 5); } if (f.n >= f.kac) { bit = true; f.tutar ? yakalandi(v) : (v.icerde = 0, v.m.visible = true, v.m.scale.setScalar(1), v.kiz = O, v.kacti = 1, sac(v.x, v.y + 1, v.z, '#ff8a5a', 20), SES.kacti(), yazi(v.x, v.y + v.m.userData.boy, v.z, 'Fenerden çıktı!', '#ff9a7a')); } }
    }
    if (bit) { sahne.remove(f.m); fenerler.splice(i, 1); }
  }
}
function yakalandi(v) {
  const ilk = !S.yoldas.some(y => y.tur === v.tur), ekipte = S.yoldas.filter(y => y.yer === 'ekip').length < EKIP_MAX; const y = { no: S.no++, tur: v.tur, sv: v.sv, xp: 0, can: Math.max(Math.round(v.maxCan * .5), Math.round(v.can)), yer: ekipte ? 'ekip' : 'dinlen' };
  S.yoldas.push(y); S.gorulen[v.tur] = 1; sac(v.x, v.y + 1, v.z, EL[v.T.el].renk, 40, 7, 7); SES.tuttu(); sil(v); xpVer(12 + v.sv * 7); bildir(`${v.T.ad} artık yoldaşın!${ilk ? ' Deftere yeni tür eklendi' : ''}${ekipte ? '' : ' Ekip dolu, dinlenmeye geçti'}`); if (S.aktif < 0 && ekipte) cagir(S.yoldas.length - 1); kaydet();
}
function cagir(i) {
  const y = S.yoldas[i]; if (!y || y.yer !== 'ekip' || oluyor) return; if (eslik) { eslik.veri.can = eslik.can; const ayni = S.aktif === i; sil(eslik); S.aktif = -1; if (ayni) return; }
  if (y.din > 0) return bildir(`${TUR[y.tur].ad} dinleniyor: ${Math.ceil(y.din)} sn`); S.aktif = i; eslik = yaratik(y.tur, y.sv, O.x + 1.8, O.z + 1, 'es', y); eslik.y = O.y; sac(eslik.x, eslik.y + 1, eslik.z, EL[eslik.T.el].renk, 18); SES.al();
}
const ekipSirasi = () => S.yoldas.map((y, i) => i).filter(i => S.yoldas[i].yer === 'ekip');
function bin() { if (O.binek) { O.binek = false; return; } if (eslik?.T.binek && uz(eslik, O) < 9) { O.binek = true; O.vy = 0; SES.zip(); if (eslik.T.ucurur) bildir('Zıpla tuşunu basılı tut: uçarsın'); } }
function ye() { const e = S.env.yemek ? 'yemek' : S.env.meyve ? 'meyve' : 0; if (!e) return bildir('Yiyecek kalmadı. Çalılardan meyve topla'); if (S.ac > 97 && S.can >= maxCan()) return bildir('Karnın tok'); S.env[e]--; const k = e === 'yemek' ? [40, 45] : [14, 12]; S.ac = Math.min(100, S.ac + k[0]); S.can = Math.min(maxCan(), S.can + k[1]); if (eslik) eslik.can = Math.min(eslik.maxCan, eslik.can + k[1]); yazi(O.x, O.y + 2, O.z, '+' + k[1] + ' can', '#9dff9d'); SES.al(); }
function ekle(e, n, y) { if (!n) return; S.env[e] = Math.min(999, S.env[e] + n); if (e in S.toplam) S.toplam[e] += n; if (y) { yazi(y.x, (y.y || 0) + 2, y.z, `+${n} ${ESYA[e]}`, '#fff'); if (oyunda && uz(y, O) < 12) SES.al(); } }
const yeter = i => Object.entries(i).every(([k, n]) => S.env[k] >= n), harca = i => { for (const k in i) S.env[k] -= i[k]; };
function uret(t) { if (!yeter(t.ister)) return; harca(t.ister); if (t.id === 'sapan') S.sapan = 1; else ekle(t.id, t.adet); SES.kur(); }

// ---------- üs
const binaM = []; let yerles = null;
function binaKoy(b) { const m = kur('bina' + b.t, BINA_CIZIM[b.t]()); m.position.set(b.x, zemin(b.x, b.z), b.z); m.rotation.y = b.a; sahne.add(m); binaM.push(m); b.p = b.p || 0; }
function yerlesBasla(t) { yerlesIptal(); const m = kur('bina' + t, BINA_CIZIM[t]()); m.traverse(q => { if (q.isMesh) { q.material = MAT.hayalet; q.castShadow = false; } }); sahne.add(m); yerles = { t, m, olur: false }; }
function yerlesIptal() { if (yerles) sahne.remove(yerles.m); yerles = null; }
function yerlesGuncelle() {
  if (!yerles) return; const x = O.x - Math.sin(kamYon) * 5, z = O.z - Math.cos(kamYon) * 5, a = S.bina.find(b => b.t === 'ates'); yerles.m.position.set(x, zemin(x, z), z); yerles.m.rotation.y = kamYon; Object.assign(yerles, { x, z });
  yerles.neden = zemin(x, z) < .4 ? 'Suya kurulmaz' : egim(x, z) > .5 ? 'Zemin çok eğimli' : S.bina.some(b => uz(b, { x, z }) < 4) ? 'Başka binaya çok yakın' : kaynaklar.some(k => k.olu <= 0 && uz(k, { x, z }) < 2) ? 'Önünde ağaç ya da kaya var' : yerles.t !== 'ates' && uz(a, { x, z }) > US_YARICAP ? 'Kamp ateşinden çok uzak' : Math.hypot(x - DORUK.x, z - DORUK.z) < 30 ? 'Bekçinin alanına kurulmaz' : '';
  MAT.hayalet.color.set(yerles.neden ? '#ff6a6a' : '#7dffb0');
}
function yerlesOnay() { const y = yerles; if (!y) return; if (y.neden) return bildir(y.neden); if (!yeter(BINA[y.t].ister)) return yerlesIptal(); harca(BINA[y.t].ister); const b = { t: y.t, x: y.x, z: y.z, a: kamYon, p: 0 }; S.bina.push(b); binaKoy(b); yerlesIptal(); SES.kur(); sac(b.x, zemin(b.x, b.z) + 1, b.z, '#fff0c9', 26, 6, 4); xpVer(10); kaydet(); }
function usGuncelle(dt) {
  const ev = S.bina.find(b => b.t === 'ates'), bos = S.yoldas.filter(y => y.yer === 'us'); for (const b of S.bina) b.isci = null;
  for (const b of S.bina) { const i = BINA[b.t].is; if (!i) continue; let e = null; for (const y of bos) if (TUR[y.tur].is[i] && (!e || TUR[y.tur].is[i] > TUR[e.tur].is[i])) e = y; if (!e) continue; bos.splice(bos.indexOf(e), 1); b.isci = e.no;
    const B = BINA[b.t]; if (B.harcar && !yeter(B.harcar)) continue; b.p += dt * TUR[e.tur].is[i] * (1 + e.sv * .04) / 15; if (b.p >= 1) { b.p = 0; if (B.harcar) harca(B.harcar); const y = zemin(b.x, b.z); ekle(b.t === 'ocak' && Math.random() < .2 ? 'kristal' : B.verir, 1, { x: b.x, y: y + 1, z: b.z }); e.xp += 2; if (e.xp >= xpGerek(e.sv)) { e.xp = 0; e.sv++; } } }
  if (ev) for (const y of S.yoldas) { const v = canavarlar.find(c => c.veri === y && c.rol === 'us'); if (y.yer === 'us' && !v) yaratik(y.tur, y.sv, ev.x + Math.random() * 6 - 3, ev.z + 3, 'us', y); else if (y.yer !== 'us' && v) sil(v); }
  for (const y of S.yoldas) { if (y.din > 0) { y.din -= dt; if (y.din <= 0) { y.din = 0; y.can = guc(y.tur, y.sv).can; } } else if (S.yoldas[S.aktif] !== y) y.can = Math.min(guc(y.tur, y.sv).can, y.can + dt * 1.5); }
  if (ev && uz(ev, O) < 7) { S.can = Math.min(maxCan(), S.can + dt * 6); if (eslik) eslik.can = Math.min(eslik.maxCan, eslik.can + dt * 6); }
}

// ---------- yapay zekâ
function yaratikGuncelle(v, dt) {
  if (v.icerde) return; const T = v.T; v.bekle -= dt; v.hiz = 0; const uzak = uz(v, O);
  if (v.rol === 'es' && O.binek) { v.x = O.x; v.z = O.z; v.y = O.y; v.aci = O.aci; v.ucuyor = O.y > zemin(O.x, O.z) + .3; v.hiz = O.hizi; }
  else {
    v.ucuyor = false;
    if (v.rol === 'es') {
      if (v.kiz && (!canavarlar.includes(v.kiz) || v.kiz.icerde || uz(v.kiz, O) > 26)) v.kiz = null;
      if (!v.kiz) { const s = dusmanlar().find(c => c.kiz && uz(c, O) < 14); if (s) v.kiz = s; }
      if (v.kiz) saldir(v, v.kiz, dt, 1.35); else if (uzak > 45) { v.x = O.x + 1.5; v.z = O.z + 1.5; } else { // kameranın önünü kapatmamak için oyuncunun sağ ilerisinde durur
        const c = Math.cos(kamYon), n = Math.sin(kamYon), y = { x: O.x + c * 2.6 - n * 1.6, z: O.z - n * 2.6 - c * 1.6 }, u = uz(v, y); if (u > (v.yolda ? .4 : 1.8)) { v.yolda = 1; yuru(v, y.x, y.z, Math.min(13, T.hiz + u * .9), dt); } else v.yolda = 0;
      }
    } else if (v.rol === 'us') {
      const b = S.bina.find(b => b.isci === v.veri.no), ev = S.bina.find(b => b.t === 'ates');
      if (b) { if (Math.hypot(b.x - v.x, b.z - v.z) > 2.6) yuru(v, b.x, b.z, T.hiz, dt); else { v.aci = donus(v.aci, Math.atan2(b.x - v.x, b.z - v.z), dt * 6); if (v.bekle <= 0) { v.bekle = 1; v.ezik = .28; if (uzak < 25) sac(b.x, zemin(b.x, b.z) + 1, b.z, EL[T.el].renk, 3, 2, 2); } } } else gez(v, ev || v, 9, dt);
    } else if (v.rol === 'boss') bossGuncelle(v, dt);
    else {
      if (uzak > 85) return void (v.m.visible = false, uzak > 130 && sil(v));
      if (!v.kiz && !oluyor && T.huy === 'hircin' && uzak < (gece > .5 ? 13 : 9)) { v.kiz = O; yazi(v.x, v.y + v.m.userData.boy, v.z, '!', '#ff5a5a'); }
      if (v.kiz && (Math.hypot(v.x - v.ex, v.z - v.ez) > 42 || (v.kiz === O && oluyor))) { v.kiz = null; v.gx = v.ex; v.gz = v.ez; v.can = v.maxCan; v.kacti = 0; }
      if (v.kac > 0) { v.kac -= dt; const d = uzak || 1; yuru(v, v.x + (v.x - O.x) / d * 5, v.z + (v.z - O.z) / d * 5, T.hiz * 1.25, dt); } else if (v.kiz) saldir(v, v.kiz, dt, 1); else gez(v, { x: v.ex, z: v.ez }, 11, dt);
    }
    v.y = Math.max(zemin(v.x, v.z), -.4);
  }
  // iç içe geçmeyi önle
  if (v.rol !== 'boss' && !(v.rol === 'es' && O.binek)) for (const c of canavarlar) if (c !== v && !c.icerde && Math.abs(c.x - v.x) < 1.3 && Math.abs(c.z - v.z) < 1.3) { const d = uz(c, v) || .1; if (d < 1.3) { v.x += (v.x - c.x) / d * dt * 1.5 + .001; v.z += (v.z - c.z) / d * dt * 1.5; } }
  v.m.visible = uzak < 85; v.m.position.set(v.x, v.y, v.z); v.m.rotation.y = v.aci; if (v.m.visible) canlandir(v.m, v, dt, v.hiz);
}
function gez(v, m, r, dt) { v.dusun -= dt; if (v.dusun <= 0) { v.dusun = 3 + Math.random() * 5; const a = Math.random() * 6.28, q = Math.random() * r; const x = m.x + Math.cos(a) * q, z = m.z + Math.sin(a) * q; if (zemin(x, z) > .1) { v.gx = x; v.gz = z; } } yuru(v, v.gx, v.gz, v.T.hiz * .45, dt); }
function saldir(v, h, dt, kat) {
  const d = uz(v, h), m = v.T.uzak ? 9 : 2 + (h.rol === 'boss' ? 1.8 : 0); if (d > m) yuru(v, h.x, h.z, v.T.hiz * 1.15, dt); else { v.aci = donus(v.aci, Math.atan2(h.x - v.x, h.z - v.z), dt * 9); if (v.bekle <= 0) { v.bekle = 1.5 + Math.random() * .5; v.ezik = .28; if (v.T.uzak) mermiAt(v, h, v.guc * kat * (h.oyuncu ? .8 : 1), v.T.el, EL[v.T.el].renk, h.oyuncu ? 11 : 17); else if (!h.oyuncu || O.y < v.y + 2.5) vurgu(v, h, v.guc * kat * (h.oyuncu ? .8 : 1), v.T.el); } }
}
function bossGuncelle(v, dt) {
  const d = uz(v, O), icte = Math.hypot(O.x - DORUK.x, O.z - DORUK.z) < 21; if (!icte || oluyor) { v.kiz = null; if (Math.hypot(v.x - DORUK.x, v.z - DORUK.z) > .5) yuru(v, DORUK.x, DORUK.z, 3, dt); v.can = Math.min(v.maxCan, v.can + dt * 40); return; }
  if (!v.kiz) { v.kiz = O; bildir('Sis Devi uyandı! Halkanın dışına kaç'); SES.gum(); sars = .5; }
  const ofke = v.can < v.maxCan * .5; v.slam -= dt; if (v.saplan > 0) { v.saplan -= dt; v.m.userData.kanat.forEach(k => k.rotation.x = -2.4 * Math.min(1, (1.25 - v.saplan) * 1.5)); return; } v.m.userData.kanat.forEach(k => k.rotation.x *= .85);
  if (v.slam <= 0) {
    v.slam = ofke ? 3.2 : 4.6; const patlat = (x, z, r, g) => halka(x, z, r, 1.25, '#ff4a4a', () => { SES.gum(); sars = .45; sac(x, zemin(x, z) + .4, z, '#c0c8d6', 40, r * 1.6, 6); if (Math.hypot(O.x - x, O.z - z) < r && O.y < zemin(O.x, O.z) + 1.6) vurgu(v, O, g, 'tas'); if (eslik && !O.binek && Math.hypot(eslik.x - x, eslik.z - z) < r) vurgu(v, eslik, g * .7, 'tas'); });
    if (d < 7) { v.saplan = 1.25; patlat(v.x, v.z, 7.5, v.guc * 1.3); } else { patlat(O.x, O.z, 3.6, v.guc); if (ofke) for (let i = 0; i < 3; i++) patlat(O.x + Math.random() * 14 - 7, O.z + Math.random() * 14 - 7, 3.2, v.guc); v.ezik = .28; }
  } else if (d > 4) yuru(v, O.x, O.z, ofke ? 4 : 3, dt); else { v.aci = donus(v.aci, Math.atan2(O.x - v.x, O.z - v.z), dt * 4); if (v.bekle <= 0) { v.bekle = 2; v.ezik = .28; vurgu(v, O, v.guc * .55, 'tas'); } }
}

// ---------- girdiden harekete
const G = { x: 0, y: 0, kos: false, zip: false, vur: false };
function oyuncuGuncelle(dt) {
  O.bekle -= dt; O.vurT -= dt; O.hasarT += dt; firlatBekle -= dt; yetBekle -= dt; if (oluyor) { oluyor -= dt; O.m.rotation.x = kar(O.m.rotation.x, -1.5, dt * 5); if (oluyor <= 0) uyan(); return; } O.m.rotation.x = 0;
  const u = Math.min(1, Math.hypot(G.x, G.y)), fx = -Math.sin(kamYon), fz = -Math.cos(kamYon); let hiz = 0; const y0 = zemin(O.x, O.z);
  if (u > .12) {
    const dx = (fx * -G.y + Math.cos(kamYon) * G.x) / u, dz = (fz * -G.y - Math.sin(kamYon) * G.x) / u; hiz = (O.binek ? 12.5 : G.kos ? 9 : 6) * u * (y0 < -.2 && O.y < .2 ? .6 : 1);
    let nx = kis(O.x + dx * hiz * dt, -125, 125), nz = kis(O.z + dz * hiz * dt, -125, 125); const havada = O.binek && eslik?.T.ucurur && O.y > .5;
    if (!havada) for (const k of kaynaklar) if (k.olu <= 0 && k.t !== 'cali') { const r = VERIR[k.t][2] * k.s + .35, ax = nx - k.x, az = nz - k.z, d = Math.hypot(ax, az); if (d < r && d > .001) { nx = k.x + ax / d * r; nz = k.z + az / d * r; } }
    for (const b of S.bina) { const ax = nx - b.x, az = nz - b.z, d = Math.hypot(ax, az), r = b.t === 'tarla' ? 0 : 1.3; if (d < r && d > .001) { nx = b.x + ax / d * r; nz = b.z + az / d * r; } }
    if (yurunur(nx, nz) || havada) { O.x = nx; O.z = nz; } else if (yurunur(nx, O.z)) O.x = nx; else if (yurunur(O.x, nz)) O.z = nz; else if (!yurunur(O.x, O.z)) { O.x -= O.x * dt * .3; O.z -= O.z * dt * .3; }
    if (O.vurT <= 0) O.aci = donus(O.aci, Math.atan2(dx, dz), dt * 12);
  } else if (!yurunur(O.x, O.z) && O.y < .3) { O.x -= O.x * dt * .3; O.z -= O.z * dt * .3; }
  O.hizi = hiz; const y = Math.max(zemin(O.x, O.z), -.75), ucan = O.binek && eslik?.T.ucurur;
  if (ucan && G.zip) O.vy = kar(O.vy, O.y > y + 26 ? 0 : 7, dt * 5); else { if (G.zip && O.y <= y + .06) { O.vy = 8.2; SES.zip(); } O.vy -= (ucan ? 9 : 22) * dt; if (ucan) O.vy = Math.max(O.vy, -4); }
  O.y += O.vy * dt; if (O.y <= y || (O.vy <= 0 && O.y < y + .35 && !ucan)) { O.y = y; O.vy = Math.max(0, O.vy); }
  const m = O.m, us = m.userData; m.position.set(O.x, O.y + (O.binek && eslik ? eslik.m.userData.oturma - .45 : 0), O.z); m.rotation.y = O.aci; canlandir(m, O, dt, O.binek ? 0 : hiz); us.kol[0].rotation.x = Math.sin(O.adim * 1.7) * .7 * Math.min(1, hiz / 4); us.kol[1].rotation.x = O.vurT > 0 ? -2.6 + (.3 - O.vurT) * 9 : -us.kol[0].rotation.x * .5 - .2; if (O.binek) us.bacak.forEach(b => { b.rotation.x = -1; });
  S.ac = Math.max(0, S.ac - dt * .16); if (S.ac > 20 && O.hasarT > 5) S.can = Math.min(maxCan(), S.can + dt * 2.2); if (S.ac <= 0) S.can = Math.max(15, S.can - dt);
  if (G.vur) vur();
}
const kamK = new THREE.Vector3();
function kameraGuncelle(dt, serbest) {
  if (serbest) { const a = zaman * .05 + .6; kamera.position.set(Math.sin(a) * 15 + BASLA.x, zemin(BASLA.x, BASLA.z) + 4.4, Math.cos(a) * 15 + BASLA.z); kamera.position.y = Math.max(kamera.position.y, zemin(kamera.position.x, kamera.position.z) + 2); kamera.lookAt(BASLA.x, 5, BASLA.z); return; }
  const m = O.binek ? 10 : hedef?.rol === 'boss' ? 11 : 7.4, h = O.y + (O.binek ? 2.8 : 1.9); kamK.set(O.x, h, O.z); const cx = O.x + Math.sin(kamYon) * Math.cos(kamEgim) * m, cz = O.z + Math.cos(kamYon) * Math.cos(kamEgim) * m; let cy = h + Math.sin(kamEgim) * m; cy = Math.max(cy, zemin(cx, cz) + .7, .5);
  kamera.position.set(cx, cy, cz); sars = Math.max(0, sars - dt); if (sars && !AZ_HAREKET) { kamera.position.x += (Math.random() - .5) * sars; kamera.position.y += (Math.random() - .5) * sars; } if (innerWidth < innerHeight) kamK.y += 1.1; kamera.lookAt(kamK); engelGizle();
}
// Kamera ile oyuncu arasına giren ağaçları gizler
function engelGizle() {
  const c = kamera.position, dx = O.x - c.x, dz = O.z - c.z, l = dx * dx + dz * dz || 1;
  for (const k of kaynaklar) { if (VERIR[k.t][0] !== 'odun') continue; const t = kis(((k.x - c.x) * dx + (k.z - c.z) * dz) / l, 0, 1), g = t < .85 && c.y < k.y + 7 && Math.hypot(k.x - c.x - dx * t, k.z - c.z - dz * t) < 2.3 * k.s; if (g !== !!k.gizli) { k.gizli = g; kaynakCiz(k); } }
}
const AZ_HAREKET = matchMedia('(prefers-reduced-motion: reduce)').matches;
const etkilesim = () => {
  if (yerles) return { ad: 'Yerleştir', is: yerlesOnay }; const c = yakinKaynak(2, k => k.t === 'cali'); if (c) return { ad: 'Meyve topla', is: () => kaynakVur(c) };
  const b = S.bina.find(b => b.t === 'ates' && uz(b, O) < 4); if (b && S.env.meyve > 1) return { ad: 'Yemek pişir', is: () => uret(TARIF[2]) };
  const t = S.bina.find(b => b.t === 'tezgah' && uz(b, O) < 4); if (t) return { ad: 'Tezgâhı aç', is: () => menuAc('uretim') }; if (O.binek) return { ad: 'İn', is: bin }; if (eslik?.T.binek && !eslik.kiz && uz(eslik, O) < 6) return { ad: `${eslik.T.ad}’a bin`.replace('Filizan’a', 'Filizan’a').replace('Tüykor’a', 'Tüykor’a'), is: bin }; return null;
};
function zafer() { S.kazandi = 1; xpVer(150); fenerYak(); SES.seviye(); setTimeout(() => { zaferAc(); kaydet(); }, 1800); }
function fenerYak() { buyukIsik.material.color.set('#ffe9a0'); huzme.visible = true; }

// ---------- döngü
let son = 0, kayitT = 0, dogT = 0, usT = 0, kare = 0, kareT = 0;
function adim(dt) {
  zaman += dt; S.saat += dt / 330; if (S.saat >= 1) { S.saat -= 1; S.gun++; bildir(`${S.gun}. gün başladı`); }
  oyuncuGuncelle(dt); for (const v of canavarlar.slice()) yaratikGuncelle(v, dt); hedefSec(); mermiGuncelle(dt); fenerGuncelle(dt); halkaGuncelle(dt); parcaGuncelle(dt); yerlesGuncelle(); if (eslik) eslik.veri.can = Math.round(eslik.can);
  for (const k of kaynaklar) { if (k.sal > 0) { k.sal = Math.max(0, k.sal - dt); kaynakCiz(k); } if (k.olu > 0 && (k.olu -= dt) <= 0) { k.olu = 0; k.can = VERIR[k.t][1]; kaynakCiz(k); } }
  if ((usT += dt) > .25) { usGuncelle(usT); usT = 0; } if ((dogT -= dt) < 0) { dogT = 1.2; if (canavarlar.filter(c => c.rol === 'yabani').length < 26) dogur(); }
  if ((kayitT += dt) > 8) { kayitT = 0; kaydet(); } muzik(dt);
}
function ciz(dt) {
  suU.t.value += dt; for (const b of bulutlar) { b.position.x += dt * 1.2; if (b.position.x > 220) b.position.x = -220; } gokGuncelle(S.saat, O.x, O.z); lamba.position.set(O.x, O.y + 2.4, O.z); huzme.rotation.y += dt * .3; for (let i = 0; i < binaM.length; i++) if (S.bina[i].t === 'ates') binaM[i].children[2].scale.y = 1 + Math.sin(zaman * 11) * .07;
  kameraGuncelle(dt, !oyunda); gok.position.copy(kamera.position); cizer.render(sahne, kamera);
}
function dongu(t) {
  requestAnimationFrame(dongu); const g = Math.min(.25, (t - son) / 1000 || 0), dt = Math.min(.05, g); son = t; if (oyunda && !durak) adim(dt); else if (!oyunda) zaman += dt; ciz(dt); if (oyunda) hud(dt);
  if (g > 0 && g < .25) { kare++; kareT += g; if (kareT > 3) { const f = kare / kareT; kare = kareT = 0; if (f < 28 && olcek > .7) { olcek = Math.max(.7, olcek * .8); boyutla(); } else if (f < 24 && gunes.shadow.mapSize.x > 512) { gunes.shadow.mapSize.set(512, 512); gunes.shadow.map?.dispose(); gunes.shadow.map = null; } } }
}
function basla(kayit) {
  if (kayit) { const y = YENI(); S = { ...y, ...kayit, env: { ...y.env, ...kayit.env }, toplam: { ...y.toplam, ...kayit.toplam } }; }
  O.x = S.x; O.z = S.z; if (!yurunur(O.x, O.z)) { O.x = BASLA.x; O.z = BASLA.z; } O.y = zemin(O.x, O.z); S.bina.forEach(binaKoy); if (S.kazandi) fenerYak(); while (canavarlar.length) sil(canavarlar[0]); for (let i = 0; i < 24; i++) dogur(true); bossKoy(); const a = S.aktif; S.aktif = -1; oyunda = true; if (a >= 0) cagir(a);
}
