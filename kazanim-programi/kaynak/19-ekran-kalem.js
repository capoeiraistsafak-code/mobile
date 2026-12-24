/* Kritik Kazanım Takip · Tam ekran, döndürme kilidi ve çizim
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// --- Tam ekran: üst çubuktaki düğme; Esc ile de çıkılır ---
const tamEkranda = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function tamEkranDegistir() {
  const el = document.documentElement;
  try {
    if (tamEkranda()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else {
      const ac = el.requestFullscreen || el.webkitRequestFullscreen;
      if (!ac) { toast('Bu tarayıcı tam ekranı desteklemiyor (iPhone’da Safari’nin paylaş menüsünden “Ana Ekrana Ekle” ile açınca tam ekran olur).'); return; }
      const s = ac.call(el);
      if (s && s.catch) s.catch(() => toast('Tam ekran açılamadı; tarayıcı izin vermedi.'));
    }
  } catch { toast('Tam ekran açılamadı; tarayıcı izin vermedi.'); }
}
function tamEkranGuncelle() {
  const b = $('#btnTamEkran');
  if (!b) return;
  const t = tamEkranda();
  b.classList.toggle('acik', t);
  b.setAttribute('aria-pressed', String(t));
  b.title = t ? 'Tam ekrandan çık (Esc)' : 'Tam ekran (çıkmak için Esc)';
  b.querySelector('span').textContent = t ? 'Tam ekrandan çık' : 'Tam ekran';
}
// --- Ekran döndürme kilidi: ekran o anki yönünde kalır. Tarayıcılar buna yalnız tam ekranda izin verir;
//     gerekirse önce tam ekrana geçilir, tam ekrandan çıkınca kilit de kalkar. ---
let yonKilitli = false;
function yonKilitGuncelle() {
  const b = $('#btnYonKilit');
  if (!b) return;
  b.classList.toggle('kilitli', yonKilitli);
  b.setAttribute('aria-pressed', String(yonKilitli));
  b.title = yonKilitli ? 'Ekran döndürme kilitli (açmak için dokunun)' : 'Ekran döndürmeyi kilitle';
  b.setAttribute('aria-label', b.title);
}
async function yonKilitDegistir() {
  const o = screen.orientation;
  if (yonKilitli) {
    try { o.unlock(); } catch { /* zaten açık */ }
    yonKilitli = false; yonKilitGuncelle(); toast('Ekran döndürme serbest.');
    return;
  }
  if (!o || !o.lock) { toast('Bu tarayıcı ekranı kilitleyemiyor. Cihazınızın kendi döndürme kilidini kullanın.', 4000); return; }
  const yon = o.type;   // tam ekrana geçerken yön değişse bile basıldığı andaki yön esas alınır
  try {
    if (!tamEkranda()) { const el = document.documentElement; await (el.requestFullscreen || el.webkitRequestFullscreen).call(el); }
    await o.lock(yon);
    yonKilitli = true; toast(`Ekran ${yon.startsWith('landscape') ? 'yatay' : 'dikey'} yönde kilitlendi.`);
  } catch { yonKilitli = false; toast('Bu cihaz ekranı kilitlemeye izin vermedi. Cihazınızın kendi döndürme kilidini kullanın.', 4000); }
  yonKilitGuncelle();
}
function tamEkranOlaylari() {
  $('#btnYonKilit')?.addEventListener('click', yonKilitDegistir);
  const kilitBirak = () => { if (!tamEkranda() && yonKilitli) { yonKilitli = false; yonKilitGuncelle(); } };
  document.addEventListener('fullscreenchange', kilitBirak);
  document.addEventListener('webkitfullscreenchange', kilitBirak);
  $('#btnTamEkran')?.addEventListener('click', tamEkranDegistir);
  document.addEventListener('fullscreenchange', tamEkranGuncelle);
  document.addEventListener('webkitfullscreenchange', tamEkranGuncelle);
  tamEkranGuncelle();
}

// ======================= KALEM MODÜLÜ =======================
// Grafikler gibi: arka planda hafif durur, sistemi yormaz. Kapalıyken HİÇBİR zamanlayıcı/kare döngüsü çalışmaz (0 CPU).
// İlk açılışta bir kez kurulur (renk çemberi, olaylar tembel yüklenir). Çizim yalnız bir şey değişince yeniden çizilir
// (olay güdümlü); lazer solarken kare döngüsü döner, bitince kendiliğinden durur. Şekil-tanıma yoklaması yalnız açıkken çalışır.
// Özellikler: kalem (kalıcı) / lazer (solan) / silgi (parça · tüm çizgi), renk paleti + renk çemberi, geri/ileri (10 adım),
// yalnız kalem (parmak çizmez), şekil tanıma, küçültülebilir palet. Açıkken üst menü dışında hiçbir yer tıklanamaz.
const KalemModul = (() => {
  const el = id => document.getElementById(id);
  const clamp = v => Math.max(0, Math.min(1, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const LAZER_OMUR = 1.2, LAZER_SOL = 0.6, SIL_R = 22;
  const CZ = { silMod: 'tum', silen: new Map(), acik: false, arac: 'kalem', renk: '#ff0000', yalnizKalem: false, sekil: true, cizgiler: [], aktif: new Map(), kirli: true, silDeg: false, w: 0, h: 0 };
  try { CZ.yalnizKalem = localStorage.getItem('kt_ciz_yalnizkalem') === '1'; } catch (e) {}
  try { CZ.sekil = localStorage.getItem('kt_ciz_sekil') !== '0'; } catch (e) {}
  const CZG = { L: [[]], i: 0, MAX: 10 };
  let ctx = null, raf = 0, sekilInt = 0, kurulu = false;

  // ---- olay güdümlü çizim: yalnız gerekince kare ister; boşta durur ----
  function tik() {
    ciz();
    const laz = CZ.cizgiler.some(c => c.arac === 'lazer');
    if (CZ.acik && (CZ.aktif.size > 0 || laz)) raf = requestAnimationFrame(tik);
    else raf = 0;
  }
  function uyar() { if (!raf && CZ.acik) raf = requestAnimationFrame(tik); }

  function tuvalBoyutla() {
    const c = el('cizimTuval'); if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    CZ.w = window.innerWidth; CZ.h = window.innerHeight;
    c.width = Math.round(CZ.w * dpr); c.height = Math.round(CZ.h * dpr);
    c.style.width = CZ.w + 'px'; c.style.height = CZ.h + 'px';
    ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    CZ.kirli = true;
  }
  const nokta = e => { const r = el('cizimTuval').getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  // Çizginin yolu bir kez kurulur, sonraki karelerde ekran kartına hazır verilir (nokta eklenince yenilenir)
  const yollar = new WeakMap();
  function cizgiYolu(n) {
    const e = yollar.get(n); if (e && e.u === n.length) return e.p;
    const p = new Path2D(); p.moveTo(n[0].x, n[0].y);
    if (n.length === 1) p.lineTo(n[0].x + 0.1, n[0].y);
    for (let i = 1; i < n.length - 1; i++) p.quadraticCurveTo(n[i].x, n[i].y, (n[i].x + n[i + 1].x) / 2, (n[i].y + n[i + 1].y) / 2);
    if (n.length > 1) p.lineTo(n[n.length - 1].x, n[n.length - 1].y);
    yollar.set(n, { u: n.length, p }); return p;
  }
  function ciz() {
    if (!ctx) return;
    const now = performance.now() / 1000;
    CZ.cizgiler = CZ.cizgiler.filter(c => c.arac !== 'lazer' || [...CZ.aktif.values()].includes(c) || now - c.t < LAZER_OMUR + LAZER_SOL);
    const x = ctx; x.clearRect(0, 0, CZ.w, CZ.h); x.lineCap = x.lineJoin = 'round';
    for (const c of CZ.cizgiler) {
      let a = 1; if (c.arac === 'lazer' && ![...CZ.aktif.values()].includes(c)) a = clamp(1 - (now - c.t - LAZER_OMUR) / LAZER_SOL);
      if (a <= 0 || !c.n.length) continue;
      x.globalAlpha = a; x.strokeStyle = c.renk; x.lineWidth = c.k;
      if (c.arac === 'lazer') { x.shadowColor = '#ff2d2d'; x.shadowBlur = 18; } else x.shadowBlur = 0;
      const yol = cizgiYolu(c.n);
      x.stroke(yol);
      if (c.arac === 'lazer') { x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.shadowBlur = 0; x.stroke(yol); }
    }
    x.globalAlpha = 1; x.shadowBlur = 0; CZ.kirli = false;
  }

  function aracGuncelle() {
    el('czKalem').classList.toggle('on', CZ.arac === 'kalem');
    el('czLazer').classList.toggle('on', CZ.arac === 'lazer');
    el('czSilgi').classList.toggle('on', CZ.arac === 'silgi');
    el('czParca').classList.toggle('on', CZ.silMod === 'parca');
    el('czTum').classList.toggle('on', CZ.silMod === 'tum');
    el('czMod').classList.toggle('akt', CZ.arac === 'silgi');
    const t = el('cizimTuval'); t.classList.toggle('silgi', CZ.arac === 'silgi'); t.classList.toggle('lazer', CZ.arac === 'lazer');
    document.querySelectorAll('#cizimPalet .cz-renk[data-r]').forEach(b => b.classList.toggle('on', b.dataset.r === CZ.renk));
    const ozel = ![...document.querySelectorAll('#cizimPalet .cz-renk[data-r]')].some(b => b.dataset.r === CZ.renk);
    const cark = el('czCark'); cark.classList.toggle('on', ozel); if (ozel) cark.style.setProperty('--sec', CZ.renk);
    el('czDok').classList.toggle('on', CZ.yalnizKalem);
    el('czDok').innerHTML = '<i>✋</i><span>Yalnız kalem · <b>' + (CZ.yalnizKalem ? 'açık' : 'kapalı') + '</b></span>';
    el('czSekil').classList.toggle('on', CZ.sekil);
    el('czSekil').innerHTML = '<i>✨</i><span>Şekil tanıma · <b>' + (CZ.sekil ? 'açık' : 'kapalı') + '</b></span>';
    document.querySelectorAll('.cz-nokta').forEach(d => d.style.background = CZ.renk);
  }
  function temizle() { const v = CZ.cizgiler.some(c => c.arac === 'kalem'); CZ.cizgiler = []; CZ.aktif.clear(); CZ.kirli = true; uyar(); if (v) kayit(); }

  // ---- geçmiş: 10 adıma kadar geri/ileri ----
  const kopya = L => L.filter(c => c.arac === 'kalem').map(c => ({ ...c, n: c.n.slice() }));
  function kayit() { CZG.L = CZG.L.slice(0, CZG.i + 1); CZG.L.push(kopya(CZ.cizgiler)); while (CZG.L.length > CZG.MAX + 1) CZG.L.shift(); CZG.i = CZG.L.length - 1; gecmisDugme(); }
  function git(d) { const j = CZG.i + d; if (j < 0 || j >= CZG.L.length) return; CZG.i = j; CZ.aktif.clear();
    CZ.cizgiler = kopya(CZG.L[j]).concat(CZ.cizgiler.filter(c => c.arac === 'lazer')); CZ.kirli = true; uyar(); gecmisDugme(); }
  function gecmisDugme() { const g = el('czGeri'), i = el('czIleri'); if (!g) return; g.disabled = CZG.i <= 0; i.disabled = CZG.i >= CZG.L.length - 1; g.style.opacity = g.disabled ? .4 : 1; i.style.opacity = i.disabled ? .4 : 1; }

  // ---- çizim girişi ----
  function basla(e) {
    if (!CZ.acik) return;
    if (CZ.yalnizKalem && e.pointerType === 'touch') return;
    e.preventDefault(); try { el('cizimTuval').setPointerCapture(e.pointerId); } catch (er) {}
    if (CZ.arac === 'silgi') { const q = nokta(e); CZ.silen.set(e.pointerId, q); sil(q); uyar(); return; }
    const c = { arac: CZ.arac, renk: CZ.arac === 'lazer' ? '#ff2d2d' : CZ.renk, k: CZ.arac === 'lazer' ? 7 : (e.pointerType === 'pen' ? 4 + 6 * (e.pressure || 0.5) : 6), n: [nokta(e)], t: performance.now() / 1000 };
    CZ.cizgiler.push(c); CZ.aktif.set(e.pointerId, c); CZ.kirli = true; uyar();
  }
  function hareket(e) {
    if (!CZ.acik) return;
    const sp = CZ.silen.get(e.pointerId);
    if (sp) { const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : []; let son = sp;
      for (const x of (ev.length ? ev : [e])) { const q = nokta(x), d = Math.hypot(q.x - son.x, q.y - son.y), n = Math.max(1, Math.ceil(d / 8));
        for (let i = 1; i <= n; i++) sil({ x: son.x + (q.x - son.x) * i / n, y: son.y + (q.y - son.y) * i / n }); son = q; }
      CZ.silen.set(e.pointerId, son); uyar(); return; }
    const c = CZ.aktif.get(e.pointerId); if (!c || c.donmus) return;
    const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (ev.length ? ev : [e]).forEach(x => c.n.push(nokta(x))); c.t = performance.now() / 1000; CZ.kirli = true; uyar();
  }
  function sik(c) { if (c.sik) return; const n = [c.n[0]];
    for (let i = 1; i < c.n.length; i++) { const a = c.n[i - 1], b = c.n[i], d = Math.hypot(b.x - a.x, b.y - a.y), k = Math.max(1, Math.ceil(d / 4));
      for (let j = 1; j <= k; j++) n.push({ x: a.x + (b.x - a.x) * j / k, y: a.y + (b.y - a.y) * j / k }); }
    c.n = n; c.sik = true; }
  function sil(q) {
    const yeni = []; let degisti = false;
    for (const c of CZ.cizgiler) {
      if (c.arac !== 'kalem') { yeni.push(c); continue; }
      sik(c); const ic = c.n.map(p => Math.hypot(p.x - q.x, p.y - q.y) <= SIL_R + c.k / 2);
      if (!ic.some(Boolean)) { yeni.push(c); continue; }
      degisti = true; if (CZ.silMod === 'tum') continue;
      let run = [];
      c.n.forEach((p, i) => { if (!ic[i]) run.push(p); else { if (run.length > 1) yeni.push({ ...c, n: run, sik: true }); run = []; } });
      if (run.length > 1) yeni.push({ ...c, n: run, sik: true });
    }
    if (degisti) { CZ.cizgiler = yeni; CZ.kirli = true; CZ.silDeg = true; }
  }
  function bitir(e) { const sildi = CZ.silen.has(e.pointerId); CZ.silen.delete(e.pointerId); const c = CZ.aktif.get(e.pointerId); if (c) { c.t = performance.now() / 1000; CZ.aktif.delete(e.pointerId); }
    if ((c && c.arac === 'kalem') || (sildi && CZ.silDeg)) { CZ.silDeg = false; kayit(); } }

  // ---- palet küçült / aç ----
  function buyut() { el('cizimPalet')?.classList.remove('kucuk'); el('cizimMini')?.classList.add('hide'); }
  function kucult() { el('cizimPalet')?.classList.add('kucuk'); el('cizimMini')?.classList.remove('hide'); }

  // ---- Şekil tanıma (yalnız açıkken çalışır) ----
  function rdp(P, eps) { if (P.length < 3) return P.slice(); const a = P[0], b = P[P.length - 1]; let mx = -1, mi = 0; const L = dist(a, b) || 1;
    for (let i = 1; i < P.length - 1; i++) { const d = Math.abs((b.x - a.x) * (a.y - P[i].y) - (a.x - P[i].x) * (b.y - a.y)) / L; if (d > mx) { mx = d; mi = i; } }
    if (mx <= eps) return [a, b]; const l = rdp(P.slice(0, mi + 1), eps), r = rdp(P.slice(mi), eps); return l.slice(0, -1).concat(r); }
  function sekilTani(P) {
    if (P.length < 6) return null; let L = 0; for (let i = 1; i < P.length; i++) L += dist(P[i], P[i - 1]); if (L < 50) return null;
    const ornekle = (A, n, kapaliMi) => { const B = kapaliMi ? A.concat([A[0]]) : A; let T = 0; const d = [0]; for (let i = 1; i < B.length; i++) { T += dist(B[i], B[i - 1]); d.push(T); }
      const O = []; let k = 1; for (let m = 0; m < n; m++) { const t = T * m / (kapaliMi ? n : n - 1); while (k < B.length - 1 && d[k] < t) k++; const a = B[k - 1], b = B[k], u = (t - d[k - 1]) / ((d[k] - d[k - 1]) || 1);
        O.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }); } return O; };
    const segD = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2)); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
    const yolD = (p, S) => { let m = 1e9; for (let i = 1; i < S.length; i++) m = Math.min(m, segD(p, S[i - 1], S[i])); return m; };
    const xs = P.map(p => p.x), ys = P.map(p => p.y), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), boy = Math.hypot(w, h) || 1;
    const hata = (S, Q) => { const SQ = ornekle(S, 48, false); let a = 0, b = 0; Q.forEach(q => a += yolD(q, S)); SQ.forEach(q => b += yolD(q, Q.concat([Q[0]]))); return (a / Q.length + b / SQ.length) / 2 / boy; };
    const kapat = A => A.concat([A[0]]);
    const uc = dist(P[0], P[P.length - 1]), kapali = uc < Math.max(28, 0.2 * L);
    if (!kapali) {
      if (uc / L > 0.9) return [P[0], P[P.length - 1]];
      const Q = ornekle(P, 64, false), V = rdp(Q, Math.max(6, 0.035 * L));
      if (V.length <= 4) { const e = Q.reduce((t, q) => t + yolD(q, V), 0) / Q.length / boy; const kisa = Math.min(...V.slice(1).map((v, i) => dist(v, V[i])));
        if (e < 0.025 && kisa > 0.1 * L) return V; }
      return null; }
    const Q = ornekle(P, 72, true), n = Q.length, c = { x: Q.reduce((t, p) => t + p.x, 0) / n, y: Q.reduce((t, p) => t + p.y, 0) / n };
    const aday = [];
    let sxx = 0, syy = 0, sxy = 0; Q.forEach(p => { const dx = p.x - c.x, dy = p.y - c.y; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }); sxx /= n; syy /= n; sxy /= n;
    const tr = sxx + syy, de = Math.sqrt(Math.max(0, (sxx - syy) ** 2 / 4 + sxy * sxy)), l1 = tr / 2 + de, l2 = Math.max(1, tr / 2 - de), th = 0.5 * Math.atan2(2 * sxy, sxx - syy);
    let ra = Math.sqrt(2 * l1), rb = Math.sqrt(2 * l2); const daire = rb / ra > 0.86; if (daire) ra = rb = (ra + rb) / 2;
    const EL = []; for (let k = 0; k <= 72; k++) { const a = k / 72 * 2 * Math.PI, x = ra * Math.cos(a), y = rb * Math.sin(a); EL.push({ x: c.x + x * Math.cos(th) - y * Math.sin(th), y: c.y + x * Math.sin(th) + y * Math.cos(th) }); }
    aday.push({ ad: daire ? 'daire' : 'elips', S: EL, e: hata(EL, Q) });
    let fi = 0; Q.forEach((p, i) => { if (dist(p, c) > dist(Q[fi], c)) fi = i; });
    const R = Q.slice(fi).concat(Q.slice(0, fi)).concat([Q[fi]]); let ui = 0; R.forEach((q, i) => { if (dist(q, R[0]) > dist(R[ui], R[0])) ui = i; });
    const kose = eps => { let V = rdp(R.slice(0, ui + 1), eps).slice(0, -1).concat(rdp(R.slice(ui), eps).slice(0, -1));
      for (let tur = 0; tur < 3; tur++) { const Y = []; V.forEach(v => { if (!Y.length || dist(v, Y[Y.length - 1]) > 0.06 * L) Y.push(v); }); if (Y.length > 2 && dist(Y[0], Y[Y.length - 1]) < 0.06 * L) Y.pop();
        V = Y.filter((v, i) => { const a = Y[(i - 1 + Y.length) % Y.length], b = Y[(i + 1) % Y.length], u = { x: a.x - v.x, y: a.y - v.y }, w2 = { x: b.x - v.x, y: b.y - v.y };
          return (u.x * w2.x + u.y * w2.y) / ((Math.hypot(u.x, u.y) * Math.hypot(w2.x, w2.y)) || 1) > -0.92; }); } return V; };
    const gor = new Set();
    [0.025, 0.035, 0.05, 0.07].forEach(f => { const V = kose(Math.max(5, f * L)); if (V.length < 3 || V.length > 12 || gor.has(V.length)) return; gor.add(V.length);
      let S = V.slice(), ad = ['', '', '', 'üçgen', 'dörtgen', 'beşgen', 'altıgen'][V.length] || 'çokgen';
      if (V.length === 4) {
        const dik = V.every((v, i) => { const a = V[(i + 3) % 4], b = V[(i + 1) % 4], u = { x: a.x - v.x, y: a.y - v.y }, w2 = { x: b.x - v.x, y: b.y - v.y };
          return Math.abs((u.x * w2.x + u.y * w2.y) / ((Math.hypot(u.x, u.y) * Math.hypot(w2.x, w2.y)) || 1)) < 0.3; });
        if (dik) { let ang = 0, sw = 0; V.forEach((v, i) => { const b = V[(i + 1) % 4]; let a = Math.atan2(b.y - v.y, b.x - v.x); a = ((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2); const l = dist(v, b); ang += l * Math.cos(4 * a); sw += l * Math.sin(4 * a); });
          let A = Math.atan2(sw, ang) / 4; if (Math.abs(A) < 0.09) A = 0;
          const ux = Math.cos(A), uy = Math.sin(A), pr = Q.map(p => ({ u: (p.x - c.x) * ux + (p.y - c.y) * uy, v: -(p.x - c.x) * uy + (p.y - c.y) * ux }));
          let u0 = Math.min(...pr.map(q => q.u)), u1 = Math.max(...pr.map(q => q.u)), v0 = Math.min(...pr.map(q => q.v)), v1 = Math.max(...pr.map(q => q.v));
          const kare = Math.abs((u1 - u0) - (v1 - v0)) < 0.13 * Math.max(u1 - u0, v1 - v0); if (kare) { const m = ((u1 - u0) + (v1 - v0)) / 4, cu = (u0 + u1) / 2, cv = (v0 + v1) / 2; u0 = cu - m; u1 = cu + m; v0 = cv - m; v1 = cv + m; }
          S = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => ({ x: c.x + u * ux - v * uy, y: c.y + u * uy + v * ux })); ad = kare ? 'kare' : 'dikdörtgen'; } }
      if (V.length >= 8 && V.length % 2 === 0) {
        const r = V.map(v => dist(v, c)), tek = r.filter((_, i) => i % 2), cift = r.filter((_, i) => !(i % 2)), mt = tek.reduce((a, b) => a + b) / tek.length, mc = cift.reduce((a, b) => a + b) / cift.length;
        if (Math.max(mt, mc) > 1.45 * Math.min(mt, mc)) { const di = Math.max(mt, mc), ic = Math.min(mt, mc), k = V.length / 2, tepe = V[mt > mc ? 1 : 0], a0 = Math.atan2(tepe.y - c.y, tepe.x - c.x); S = [];
          for (let j = 0; j < 2 * k; j++) { const rr = j % 2 ? ic : di, a = a0 + j * Math.PI / k; S.push({ x: c.x + rr * Math.cos(a), y: c.y + rr * Math.sin(a) }); } ad = k + ' köşeli yıldız'; } }
      if (V.length > 6 && !/yıldız/.test(ad)) return;
      S = kapat(S); aday.push({ ad, S, e: hata(S, Q) * (1 + 0.12 * Math.max(0, V.length - 4)) }); });
    aday.sort((a, b) => a.e - b.e); const en = aday[0];
    if (!en || en.e > 0.05) return null;
    return en.S; }
  function sekilBasla() { if (sekilInt) return; sekilInt = setInterval(() => {
    if (!CZ.sekil || !CZ.acik || !CZ.aktif.size) return; const now = performance.now();
    CZ.aktif.forEach(c => { if (c.arac !== 'kalem' || c.donmus) return; const son = c.n[c.n.length - 1];
      if (!c.durN || dist(son, c.durN) > 6) { c.durN = son; c.durT = now; return; }
      if (now - c.durT > 600) { const S = sekilTani(c.n); if (S) { const Y = [S[0]]; for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i], k = Math.max(1, Math.ceil(dist(a, b) / 3)); for (let j = 1; j <= k; j++) Y.push({ x: a.x + (b.x - a.x) * j / k, y: a.y + (b.y - a.y) * j / k }); } c.n = Y; c.sik = true; c.donmus = true; CZ.kirli = true; uyar(); } else c.durT = now + 1e9; } });
  }, 100); }
  function sekilDur() { if (sekilInt) { clearInterval(sekilInt); sekilInt = 0; } }

  // ---- Renk çemberi (tembel: ilk açılışta bir kez kurulur) ----
  function carkKur() {
    const cv = el('cizimCarkC'); if (!cv) return;
    const x = cv.getContext('2d'), R0 = 150, img = x.createImageData(300, 300);
    const hsv = (h, s, v) => { const f = n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return [f(5), f(3), f(1)].map(c => Math.round(c * 255)); };
    for (let j = 0; j < 300; j++) for (let i = 0; i < 300; i++) { const dx = i - R0, dy = j - R0, r = Math.hypot(dx, dy), o = (j * 300 + i) * 4;
      if (r > R0) { img.data[o + 3] = 0; continue; } const [rr, gg, bb] = hsv((Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, Math.min(1, r / R0), 1);
      img.data[o] = rr; img.data[o + 1] = gg; img.data[o + 2] = bb; img.data[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    const sec = e => { const b = cv.getBoundingClientRect(), k = 300 / b.width; let dx = (e.clientX - b.left) * k - R0, dy = (e.clientY - b.top) * k - R0; const r = Math.hypot(dx, dy);
      if (r > R0) { dx *= R0 / r; dy *= R0 / r; }
      const [rr, gg, bb] = hsv((Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, Math.min(1, Math.hypot(dx, dy) / R0), 1);
      CZ.renk = '#' + [rr, gg, bb].map(c => c.toString(16).padStart(2, '0')).join(''); CZ.arac = 'kalem';
      const im = el('cizimCarkI'); im.style.display = ''; im.style.left = (R0 + dx) / 300 * 100 + '%'; im.style.top = (R0 + dy) / 300 * 100 + '%'; im.style.background = CZ.renk; el('cizimCarkO').style.background = CZ.renk; aracGuncelle(); };
    let bas = false;
    cv.addEventListener('pointerdown', e => { bas = true; try { cv.setPointerCapture(e.pointerId); } catch (er) {} sec(e); });
    cv.addEventListener('pointermove', e => { if (bas) sec(e); });
    cv.addEventListener('pointerup', () => { bas = false; }); cv.addEventListener('pointercancel', () => { bas = false; });
    el('czCark').addEventListener('click', () => { const a = el('cizimCark').classList.contains('hide'); el('cizimCark').classList.toggle('hide', !a); el('cizimCarkO').style.background = CZ.renk; el('cizimCarkI').style.display = 'none'; });
    el('cizimCarkTamam').addEventListener('click', () => el('cizimCark').classList.add('hide'));
  }

  // ---- ilk açılışta bir kez: ağır kurulumlar (tuval olayları, palet olayları, renk çemberi) ----
  function kur() {
    if (kurulu) return; kurulu = true;
    const c = el('cizimTuval');
    c.addEventListener('pointerdown', basla);
    c.addEventListener('pointermove', hareket);
    c.addEventListener('pointerup', bitir);
    c.addEventListener('pointercancel', bitir);
    c.addEventListener('contextmenu', e => e.preventDefault());
    el('czKalem').addEventListener('click', () => { CZ.arac = 'kalem'; aracGuncelle(); });
    el('czLazer').addEventListener('click', () => { CZ.arac = 'lazer'; aracGuncelle(); });
    el('czSilgi').addEventListener('click', () => { CZ.arac = 'silgi'; aracGuncelle(); });
    el('czParca').addEventListener('click', () => { CZ.silMod = 'parca'; CZ.arac = 'silgi'; aracGuncelle(); });
    el('czTum').addEventListener('click', () => { CZ.silMod = 'tum'; CZ.arac = 'silgi'; aracGuncelle(); });
    el('czTem').addEventListener('click', temizle);
    el('czGeri').addEventListener('click', () => git(-1));
    el('czIleri').addEventListener('click', () => git(1));
    el('czKap').addEventListener('click', () => ac(false));
    el('czKucuk').addEventListener('click', kucult);
    el('cizimMini').addEventListener('click', buyut);
    el('czDok').addEventListener('click', () => { CZ.yalnizKalem = !CZ.yalnizKalem; try { localStorage.setItem('kt_ciz_yalnizkalem', CZ.yalnizKalem ? '1' : '0'); } catch (e) {} aracGuncelle(); });
    el('czSekil').addEventListener('click', () => { CZ.sekil = !CZ.sekil; try { localStorage.setItem('kt_ciz_sekil', CZ.sekil ? '1' : '0'); } catch (e) {} aracGuncelle(); });
    document.querySelectorAll('#cizimPalet .cz-renk[data-r]').forEach(b => b.addEventListener('click', () => { CZ.renk = b.dataset.r; CZ.arac = 'kalem'; aracGuncelle(); }));
    carkKur();
    gecmisDugme();
  }

  function ac(acMi) {
    const vardi = CZ.acik; CZ.acik = acMi ?? !CZ.acik;
    if (vardi === CZ.acik) return;
    const k = el('cizimKatman');
    if (CZ.acik) {
      kur();                                // tembel: ağır kurulum yalnız ilk açılışta
      if (k) k.hidden = false;
      document.body.classList.add('cizim-aktif');
      el('btnCizim')?.classList.add('acik'); el('btnCizim')?.setAttribute('aria-pressed', 'true');
      buyut(); tuvalBoyutla(); aracGuncelle();
      sekilBasla();                         // şekil yoklaması yalnız açıkken
      toast('Çizim modu açık — üst menüye tıklayınca veya ✕ ile kapanır.');
    } else {
      if (k) k.hidden = true;
      el('cizimCark')?.classList.add('hide');
      document.body.classList.remove('cizim-aktif');
      el('btnCizim')?.classList.remove('acik'); el('btnCizim')?.setAttribute('aria-pressed', 'false');
      CZ.cizgiler = []; CZ.aktif.clear(); CZ.silen.clear();
      CZG.L = [[]]; CZG.i = 0; gecmisDugme();
      sekilDur();                           // zamanlayıcıyı durdur → arka planda 0 CPU
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (ctx) ctx.clearRect(0, 0, CZ.w, CZ.h);
    }
  }

  // ---- hafif kurulum: yalnız tetik düğmesi + üst menü/klavye dinleyicileri (ağır iş yok) ----
  function baslat() {
    el('btnCizim')?.addEventListener('click', () => ac());
    document.querySelector('header.topbar')?.addEventListener('click', e => { if (CZ.acik && !e.target.closest('#btnCizim')) ac(false); }, true);
    document.addEventListener('keydown', e => {
      if (!CZ.acik) return;
      if (e.key === 'Escape') { ac(false); return; }
      if (e.ctrlKey || e.metaKey) { const k = e.key.toLowerCase();
        if (k === 'z' && !e.shiftKey) { e.preventDefault(); git(-1); } else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); git(1); } return; }
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === 'k') { CZ.arac = 'kalem'; aracGuncelle(); }
      else if (k === 'l') { CZ.arac = 'lazer'; aracGuncelle(); }
      else if (k === 's') { CZ.arac = 'silgi'; aracGuncelle(); }
    });
    window.addEventListener('resize', () => { if (CZ.acik) { tuvalBoyutla(); uyar(); } });
  }

  return { baslat, ac: () => ac(true), kapat: () => ac(false), get acik() { return CZ.acik; } };
})();

// --- Dağılım grafikleri: noktaya tıklayınca (dokununca) öğrencinin adı ve sonucu noktanın üstünde yazar ---
document.addEventListener('click', e => {
  let c = e.target.closest?.('circle.dg-nokta');
  if (!c && e.target.closest?.('svg')) {   // küçük noktalar için: tıklanan yere 14 pikselden yakın en yakın nokta
    let en = 14 * 14;
    e.target.closest('svg').querySelectorAll('circle.dg-nokta').forEach(n => { const r = n.getBoundingClientRect(), dx = r.left + r.width / 2 - e.clientX, dy = r.top + r.height / 2 - e.clientY, u = dx * dx + dy * dy; if (u < en) { en = u; c = n; } });
  }
  document.querySelectorAll('.nokta-etiket').forEach(x => x.remove());
  document.querySelectorAll('circle.dg-secik').forEach(x => x.classList.remove('dg-secik'));
  if (!c) return;
  const svg = c.ownerSVGElement, kap = svg?.parentElement;
  const satir = (c.querySelector('title')?.textContent || '').split('\n').filter(Boolean);
  if (!kap || !satir.length) return;
  kap.classList.add('dg-kap');
  const kr = kap.getBoundingClientRect(), cr = c.getBoundingClientRect();
  const et = document.createElement('div');
  et.className = 'nokta-etiket' + (cr.top - kr.top < 70 ? ' alt' : '');
  et.innerHTML = `<b>${esc(satir[0])}</b>${satir.slice(1).map(s => `<span>${esc(s)}</span>`).join('')}`;
  et.style.left = `${cr.left + cr.width / 2 - kr.left + kap.scrollLeft}px`;
  et.style.top = `${(cr.top - kr.top) + (cr.top - kr.top < 70 ? cr.height : 0) + kap.scrollTop}px`;
  kap.appendChild(et);
  const sinir = kap.clientWidth + kap.scrollLeft, w = et.offsetWidth;   // kenarlardan taşmasın
  const sol = parseFloat(et.style.left);
  if (sol - w / 2 < kap.scrollLeft + 4) et.style.left = `${kap.scrollLeft + 4 + w / 2}px`;
  else if (sol + w / 2 > sinir - 4) et.style.left = `${sinir - 4 - w / 2}px`;
  c.classList.add('dg-secik');
  if (c.dataset.dg && c.closest('#anAnaGrafik')) {   // Genel analiz: durum özetinin altındaki "Nokta ayrıntısı" kutusu
    const [sid, oid, cid] = c.dataset.dg.split('|');
    dgSec = { s: sid, o: oid || '', c: cid || '' }; dgDetayYenile();
  }
  svg.appendChild(c);   // seçilen nokta öbürlerinin üstünde görünsün
});
