// TYT · Elektrik ve Manyetizma · TUZAK SORULAR (test kağıdı motoru: test_motor.js) · 10 tuzak soru, MEB TYT formatı, 2 bölüm × 5 soru
// Format: ../FORMAT_TUZAK.md. Ekran notları tam cümle, semboller adıyla (CLAUDE.md kuralı).


document.head.insertAdjacentHTML('beforeend', `<style>
.sk{display:grid;grid-template-columns:repeat(3,1fr);gap:1px 6px;margin-top:6px;font:14.5px/1.35 "Noto Serif",serif}
.sk.c1{grid-template-columns:1fr}
.sk>span{padding:1px 6px;border-radius:7px;border:2px solid transparent;justify-self:start}   /* kutu şıkkın yazısı kadar */
.bx{color:#15803D!important;border-color:#15803D!important}
.sk>span>b{color:#D62828!important;font-family:Inter;font-weight:800;margin-right:3px}
.koyu .bx{color:#f87171;border-color:#f87171}
.hk-kart{position:absolute;width:440px;height:200px;border-radius:26px;background:#2a303c;border:4px solid #475569;opacity:0;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;transform-origin:50% 50%}
.hk-kart .yz{display:flex;flex-direction:column;align-items:center;gap:8px}
.hk-kart .ik{font-family:"Noto Color Emoji";font-size:64px;line-height:1}
.hk-kart .ad{font:800 38px Inter;color:#e5e7eb;white-space:nowrap}
.hk-kart .ar{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;opacity:0}
.hk-kart .sn{font:900 50px Inter;color:#F5C400}
.hk-kart .op{display:flex;gap:12px}
.hk-kart .op i{width:46px;height:46px;border-radius:50%;border:3px solid #94a3b8;font:800 24px/40px Inter;font-style:normal;color:#cbd5e1;text-align:center}
.hk-alt{position:absolute;left:0;right:0;top:1030px;text-align:center;font:900 64px Inter;color:#fff;opacity:0}
.h .tz{color:#D62828}
.cv-bolum{margin-top:34px;font:900 64px Inter;color:#fff;background:#D62828;padding:10px 40px;border-radius:999px;box-shadow:0 10px 30px rgba(214,40,40,.45);letter-spacing:1px}
.cv-bolum+.cv-t{margin-top:30px}
.hk-alt b{font-size:72px}
.pl[stroke-dashoffset="100"]{opacity:0}
.hk-kart .tz{font:900 44px Inter;color:#F87171}
.cv-k{font-size:84px!important}
.hk-alt b{color:#1f232c;background:#F5C400;padding:0 14px;border-radius:14px}
</style>`);

// ---------- yardımcılar ----------
const T = (id, x, y, txt, col = '#16181D', sz = 15, extra = '') => `<text id="${id}" x="${x}" y="${y}" font-family="Inter" font-weight="800" font-size="${sz}" fill="${col}" ${extra}>${txt}</text>`;
const KS = (pay, payda) => `<span class="ks"><span>${pay}</span><span>${payda}</span></span>`;
const TN = (p, n, x0, y0, w, h, col, r = 6) => Array.from({length: n}, (_, i) => {
  const cx = x0 + 22 + (i % 5) * (w - 44) / 4, cy = y0 + 22 + Math.floor(i / 5) * (h - 44) / Math.max(1, Math.ceil(n / 5) - 1);
  return `<circle id="${p}${i}" data-x="${cx}" data-y="${cy}" cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/>`; }).join('');
const titre = (p, n, t, A, w) => { for (let i = 0; i < n; i++) { const e = $(p + i); if (!e) continue; const x = +e.dataset.x, y = +e.dataset.y;
  e.setAttribute('cx', x + A * Math.sin(t * w + i * 1.7)); e.setAttribute('cy', y + A * Math.cos(t * w * 1.3 + i * 2.3)); } };
const TERMO = (id, x, top, alt, col = '#ef4444') => `<rect x="${x - 9}" y="${top}" width="18" height="${alt - top}" rx="9" fill="#f1f5f9" stroke="#475569" stroke-width="2.5"/>
  <circle cx="${x}" cy="${alt + 8}" r="15" fill="${col}" stroke="#475569" stroke-width="2.5"/><rect id="${id}" x="${x - 4.5}" y="${alt}" width="9" height="0" fill="${col}"/>`;
const termo = (id, alt, h) => { at(id, 'y', alt - h); at(id, 'height', h + 4); };
// beher (kap) + içindeki sıvı
const BEHER = (p, x, y, w, h, sv, col) => `<path d="M${x} ${y} v${h - 14} q0 14 14 14 h${w - 28} q14 0 14 -14 v-${h - 14}" fill="none" stroke="#475569" stroke-width="3"/>
  <rect id="${p}s" x="${x + 4}" y="${y + h - sv}" width="${w - 8}" height="${sv - 4}" rx="10" fill="${col}" opacity=".85"/>`;
const ALEV = (id, x, y) => `<g id="${id}" opacity="0" transform="translate(${x} ${y})"><path d="M0 0 q-14 -18 0 -38 q14 20 0 38z" fill="#f97316"/><path d="M0 0 q-7 -10 0 -22 q7 12 0 22z" fill="#fde047"/></g>`;
const alev = (id, x, y, s, t) => { at(id, 'opacity', s); at(id, 'transform', `translate(${x} ${y}) scale(${(0.6 + 0.4 * s) * (1 + 0.08 * Math.sin(t * 17))})`); };
const S = {};   // sayfalar arası durum (adım → late)

// şıklar: 'ABCDE' sırasıyla; kol = sütun sayısı
const SK = (i, ops, kol = 3) => `<div class="sk${kol === 1 ? ' c1' : ''}">${ops.map((o, j) => `<span id="p${i}o${'ABCDE'[j]}"><b>${'ABCDE'[j]})</b>${o}</span>`).join('')}</div>`;
// kalemle şekil üzerine işaret (alt çizgi, ışın, grafik): motorun kalemi çizer, çizgi sesi çıkar
const MARK = (o, x1, y1, x2, y2, col = '#1D3FB8', w = 3, id = '') => PL(o, x1, y1, x2, y2, `${id ? `id="${id}" ` : ''}style="stroke:${col};stroke-width:${w}"`);
// doğru şıkkın etrafına kalemle kırmızı kutu (Soru Videosu 2. Format): 4 kenar, o0 … o0+3
const KUTU = (i, o0) => `<svg width="441" height="640" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none">${[0, 1, 2, 3].map(k =>
  PL(o0 + k, 0, 0, 0, 0, `id="p${i}b${k}" style="stroke:#16A34A;stroke-width:3.5"`)).join('')}</svg>`;
const kutuKur = (i, h) => { const e = $(`p${i}o${h}`), x = e.offsetLeft - 4, y = e.offsetTop - 3, w = e.offsetWidth + 8, hh = e.offsetHeight + 6;
  [[x, y, x + w, y], [x + w, y, x + w, y + hh], [x + w, y + hh, x, y + hh], [x, y + hh, x, y]].forEach((q, k) => {
    const l = $(`p${i}b${k}`); ['x1', 'y1', 'x2', 'y2'].forEach((a, j) => l.setAttribute(a, q[j])); }); };
// kutu kapanınca doğru şık büyüyüp parlar
const kutuIsik = (i, h) => { const k = drawnK(`p${i}b3`), e = $(`p${i}o${h}`);
  e.style.background = `rgba(22,163,74,${0.12 * k})`; e.style.transform = `scale(${1 + 0.1 * Math.sin(Math.PI * k)})`; };
const CEVAP = (o, h, x, y) => H(o, `Cevap: <span class="bx">${h}</span> ` + CK, x, y, 'cevap');


// sahne ve notlar şıkların bittiği yere kayar (nominal sahne üstü: 300)
const yerlestir = i => { const sk = $(`p${i}oA`).parentNode, q = sk.parentNode, sc = q.querySelector('.sc');
  const top = sk.offsetTop + sk.offsetHeight + 14, d = top - parseFloat(sc.style.top); sc.style.top = top + 'px';
  q.querySelectorAll(':scope > .h').forEach(h => { h.style.top = (parseFloat(h.style.top) + d) + 'px'; }); };
const kur = (i, h, ek) => () => { yerlestir(i); kutuKur(i, h); if (ek) ek(); };
// notlar: sahnenin altına sırayla (nominal y = 300 + sahne yüksekliği + 14 + 32·satır)
const N = (o, sh, satir, txt, w = '', x = 0) => H(o, txt, x, 300 + sh + 14 + 32 * satir, w);
const TZ = (o, sh, satir, txt) => N(o, sh, satir, `<span class="tz">⚠ Tuzak:</span> ${txt}`, 'tuzak');
const CV = (o, sh, satir, h, x = 0) => H(o, `Cevap: <span class="bx">${h}</span> ` + CK, x, 300 + sh + 14 + 32 * satir, 'cevap');
const S1 = ['Yalnız I', 'Yalnız II', 'I ve II', 'I ve III', 'II ve III'];
const S2 = ['Yalnız I', 'Yalnız III', 'I ve II', 'II ve III', 'I, II ve III'];
const S4 = ['Yalnız I', 'Yalnız II', 'I ve III', 'II ve III', 'I, II ve III'];
const DOT = (id, x, y, r, col) => `<circle id="${id}" data-x="${x}" data-y="${y}" cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
const ADIM = (n) => [{d: 0.6, o: n[0], f: () => {}}, {d: 0.6, o: n[1], f: () => {}}, {d: 0.6, o: n[2], f: () => {}}];


// ---------- elektrik ve manyetizma yardımcıları ----------
const PLUS = '#D62828', EKSI = '#1D4ED8', KIR = '#ef4444', MAV = '#3b82f6';
const ISR = (id, x, y, s, extra = '') => T(id, x - 5, y + 6, s, s === '+' ? PLUS : EKSI, 18, extra);          // yük işareti
const OK = (id, col) => ARR(id, col);
const TEL = d => `<path d="${d}" fill="none" stroke="#16181D" stroke-width="3" stroke-linejoin="round"/>`;
// lamba: ışıması (id+'g') parlaklıkla büyür
const LAMBA = (id, x, y, ad = '') => `<circle id="${id}g" cx="${x}" cy="${y}" r="14" fill="#fde047" opacity="0"/>
  <circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="#475569" stroke-width="2.5"/>
  <path d="M${x - 9} ${y - 9} L${x + 9} ${y + 9} M${x + 9} ${y - 9} L${x - 9} ${y + 9}" stroke="#475569" stroke-width="2"/>
  ${ad ? T(id + 'n', x - 5, y + 34, ad, '#16181D', 14) : ''}`;
const yan = (id, k) => { at(id + 'g', 'opacity', Math.min(1, 0.85 * k)); at(id + 'g', 'r', k > 0.01 ? 14 + 11 * k : 14); };
// üreteç (dikey kolda): uzun ince plaka (+) üstte, kısa kalın plaka (−) altta
const PIL = (x, y) => `<line x1="${x - 16}" y1="${y}" x2="${x + 16}" y2="${y}" stroke="#16181D" stroke-width="3"/>
  <line x1="${x - 8}" y1="${y + 12}" x2="${x + 8}" y2="${y + 12}" stroke="#16181D" stroke-width="6"/>
  ${T('', x - 32, y + 4, '+', PLUS, 18)}${T('', x - 30, y + 20, '−', EKSI, 18)}`;
// kırık çizgi üzerinde u (0-1) kesrindeki nokta
const yolNokta = (pts, u) => { const L = []; let top = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(l); top += l; }
  let d = ((u % 1) + 1) % 1 * top;
  for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const k = d / L[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } d -= L[i]; }
  return pts[pts.length - 1]; };
const virgul = (v, n = 1) => v.toFixed(n).replace('.', ',');
const S5 = ['Yalnız I', 'I ve II', 'I ve III', 'II ve III', 'I, II ve III'];
const S6 = ['Yalnız I', 'Yalnız II', 'Yalnız III', 'I ve II', 'I ve III'];

window.KONU = {
  meta: {satir: 690, sinif: 'TYT', ust1: '3 DAKİKADA TYT', ust2: 'TYT FİZİK', baslik: 'Elektrik ve Manyetizma', unite: 'Elektrik ve Manyetizma', kazanim: 'TYT',
    kalemMin: 0.4, sayfa: 5, sutun: 3, tur: 'TUZAK SORULAR', adim: 'TUZAK', bitti: '10 TUZAK ÇÖZÜLDÜ', kagitAlt: 'TYT TUZAK SORULARI',
    kapakAlt: '10 tuzak soru · animasyonlu çözüm', sonraki: 'Basınç', kanca: 'TYT\'de bu TUZAKLARA düşme!',
    hookBaslik: '<span style="font-size:70px">ELEKTRİK VE MANYETİZMA</span>', introSure: 8.2},
  P: [
  // 1 · akım ve elektron: akım yönü elektronların tersidir ------------------------------------------
  {konu: 'Elektrik Akımı',
   html: `<span class="qt">Bir metal telin kesitinden 4 saniyede 2 C yük geçiyor.<br>Buna göre,<br>
     I. Telden geçen akım 0,5 A'dir.<br>II. Akımın yönü, elektronların hareket yönüyle aynıdır.<br>III. Metal telde yükü elektronlar taşır.<br>
     yargılarından hangileri doğrudur?</span>` + SK(0, S6, 1) +
    SCENE(300, 150, `<rect x="20" y="55" width="400" height="40" rx="20" fill="#fef3c7" stroke="#B45309" stroke-width="2.5"/>
      ${Array.from({length: 8}, (_, j) => `<circle cx="${50 + j * 48}" cy="75" r="9" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.5"/>` + T('', 45 + j * 48, 80, '+', PLUS, 13)).join('')}
      ${Array.from({length: 8}, (_, j) => `<circle id="p0e${j}" cx="0" cy="${j % 2 ? 64 : 87}" r="5" fill="${EKSI}" opacity="0"/>`).join('')}
      <ellipse cx="220" cy="75" rx="8" ry="25" fill="none" stroke="#7c3aed" stroke-width="2" stroke-dasharray="4 3"/>
      ${T('', 232, 144, 'Kesit', '#7c3aed', 13)}${T('p0q', 20, 144, '', '#16181D', 14)}
      ${OK('p0Ea', EKSI)}${OK('p0Ia', PLUS)}`, false) +
    N(1, 150, 0, 'I ✓ Akım: I = ' + KS('q', 't') + ' = ' + KS('2 C', '4 s') + ' = 0,5 A', 'beş') +
    N(2, 150, 1.6, 'II ✗ yanlış: Akım, elektronların tersi yönündedir.', 'tersi') +
    N(3, 150, 2.6, 'III ✓ Metal telde yükü elektronlar taşır.', 'taşır') + TZ(4, 150, 3.6, '"Akım, elektronlarla aynı yöndedir" sanmak') +
    KUTU(0, 5) + CV(9, 150, 4.6, 'E'),
   init: kur(0, 'E'),
   steps: [{d: 3.6, o: [], f: s => {
       // yalnız elektronlar hareket eder (sola); + iyonlar yerinde titreşir, akım (I) zıt yönde (sağa)
       for (let j = 0; j < 8; j++) { at('p0e' + j, 'cx', 30 + (((j * 50 - 95 * s) % 380) + 380) % 380); at('p0e' + j, 'opacity', prog(s, 0.1, 0.3)); }
       const a = prog(s, 0.3, 0.9); arr('p0Ea', 300, 36, 300 - 140 * a, 36, a > 0.02 ? 1 : 0, 'Elektronlar', 0, -10);
       const b = prog(s, 1.0, 1.6); arr('p0Ia', 110, 118, 110 + 140 * b, 118, b > 0.02 ? 1 : 0, 'Akım (I)', 112, 6);
       const t = 4 * prog(s, 0.3, 3.3); $('p0q').textContent = `Süre: ${virgul(t)} s · Yük: ${virgul(t / 2)} C`; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(0, 'E')},

  // 2 · direnç: boy 2 katı ve kesit yarı → 4 katı --------------------------------------------------
  {konu: 'Direnç',
   html: `<span class="qt">Aynı maddeden yapılmış X telinin boyu L, kesit alanı A ve direnci R'dir. Y telinin boyu 2L, kesit alanı ${KS('A', '2')}'dir.<br>
     Buna göre, Y telinin direnci kaç R'dir?</span>` + SK(1, ['4R', '2R', 'R', KS('R', '2'), KS('R', '4')], 1) +
    SCENE(300, 150, `<rect x="60" y="30" width="120" height="24" rx="4" fill="#fcd34d" stroke="#B45309" stroke-width="2"/>
      ${T('', 20, 48, 'X', '#16181D', 16)}${T('', 196, 47, 'boy L · kesit A · direnç R', '#16181D', 13)}
      <rect id="p1y" x="60" y="96" width="120" height="24" rx="4" fill="#fcd34d" stroke="#B45309" stroke-width="2"/>
      ${T('', 20, 113, 'Y', '#16181D', 16)}${T('p1yn', 60, 145, 'boy 2L · kesit A/2', '#16181D', 13, 'opacity="0"')}`, false) +
    N(1, 150, 0, 'Direnç: R = ρ · ' + KS('L', 'A') + ' (ρ: özdirenç)', 'telin') +
    N(2, 150, 1.6, 'Boy 2 katına çıkınca direnç 2 katına çıkar.', 'boy') +
    N(3, 150, 2.6, 'Kesit yarıya inince direnç yine 2 katına çıkar.', 'kesit') +
    N(4, 150, 3.6, 'Y telinin direnci: 2 · 2 · R = 4R', 'dört') + TZ(5, 150, 4.6, '"Direnç R olarak kalır" sanmak') +
    KUTU(1, 6) + CV(10, 150, 5.6, 'A'),
   init: kur(1, 'A'),
   steps: [{d: 3.6, o: [], f: s => { const a = ease(prog(s, 0.3, 1.5)), b = ease(prog(s, 1.7, 2.7));
       at('p1y', 'width', 120 + 120 * a); at('p1y', 'height', 24 - 12 * b); at('p1y', 'y', 96 + 6 * b); at('p1yn', 'opacity', prog(s, 2.7, 3.1)); }},
     ...ADIM([[1, 2], [3, 4, 5], [6, 7, 8, 9, 10]])],
   late: () => kutuIsik(1, 'A')},

  // 3 · Ohm yasası: direnç gerilime bağlı değildir -------------------------------------------------
  {konu: 'Ohm Yasası',
   html: `<span class="qt">Direnci sabit olan bir iletkenin uçları arasına 6 V gerilim uygulandığında iletkenden 2 A akım geçiyor. Gerilim 12 V yapılıyor.<br>Buna göre,<br>
     I. İletkenden 4 A akım geçer.<br>II. İletkenin direnci 6 Ω olur.<br>III. Gerilimin akıma oranı (V / I) değişmez.<br>
     yargılarından hangileri doğrudur?</span>` + SK(2, S1, 1) +
    SCENE(300, 125, `<line x1="60" y1="105" x2="400" y2="105" stroke="#16181D" stroke-width="2.5"/><line x1="60" y1="105" x2="60" y2="4" stroke="#16181D" stroke-width="2.5"/>
      ${T('', 352, 97, 'Akım (A)', '#16181D', 13)}${T('', 68, 12, 'Gerilim (V)', '#16181D', 13)}
      ${T('', 196, 121, '2', '#16181D', 13)}${T('', 336, 121, '4', '#16181D', 13)}${T('', 42, 65, '6', '#16181D', 13)}${T('', 34, 20, '12', '#16181D', 13)}
      <path id="p2g1" d="M60 60 H200 V105" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 3" opacity="0"/>
      <path id="p2g2" d="M60 15 H340 V105" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 3" opacity="0"/>
      <line id="p2ln" x1="60" y1="105" x2="60" y2="105" stroke="#1D3FB8" stroke-width="3.5"/>
      <circle id="p2pt" cx="200" cy="60" r="6" fill="${PLUS}" opacity="0"/>${T('p2pl', 0, 0, '', PLUS, 13)}`, false) +
    N(1, 125, 0, 'Direnç: R = V / I = 6 V / 2 A = 3 Ω', 'direnç') +
    N(2, 125, 1, 'I ✓ Akım: I = 12 V / 3 Ω = 4 A', 'dört') +
    N(3, 125, 2, 'II ✗ yanlış: Direnç gerilime bağlı değildir.', 'bağlı') +
    N(4, 125, 3, 'III ✓ V / I oranı direnci verir: hep 3 Ω.', 'oran') + TZ(5, 125, 4, '"Gerilim artınca direnç artar" sanmak') +
    KUTU(2, 6) + CV(10, 125, 5, 'D'),
   init: kur(2, 'D'),
   steps: [{d: 3.6, o: [], f: s => { const a = ease(prog(s, 0.2, 1.0)), b = ease(prog(s, 1.5, 2.7));
       const x = b > 0 ? lerp(200, 340, b) : lerp(60, 200, a), y = b > 0 ? lerp(60, 15, b) : lerp(105, 60, a);
       at('p2ln', 'x2', x); at('p2ln', 'y2', y); at('p2pt', 'cx', x); at('p2pt', 'cy', y); at('p2pt', 'opacity', s > 1.0 ? 1 : 0);
       at('p2g1', 'opacity', prog(s, 1.0, 1.3)); at('p2g2', 'opacity', prog(s, 2.7, 3.0));
       $('p2pl').textContent = s > 2.7 ? '12 V · 4 A' : (s > 1.0 && s < 1.5 ? '6 V · 2 A' : ''); at('p2pl', 'x', x + 10); at('p2pl', 'y', y + 4); }},
     ...ADIM([[1, 2, 3], [4, 5], [6, 7, 8, 9, 10]])],
   late: () => kutuIsik(2, 'D')},

  // 4 · seri bağlı özdeş lambalar: akım harcanmaz, parlaklıklar eşit -------------------------------------
  {konu: 'Seri Bağlama',
   html: `<span class="qt">Özdeş K, L ve M lambaları bir üretece seri bağlanıyor.<br>Buna göre,<br>
     I. Lambaların hepsinden aynı akım geçer.<br>II. Üretece en yakın olan K lambası en parlak yanar.<br>III. Lambaların parlaklıkları eşittir.<br>
     yargılarından hangileri doğrudur?</span>` + SK(3, S5, 1) +
    SCENE(300, 165, TEL('M60 84 V30 H380 V150 H60 V96') + PIL(60, 84) +
      LAMBA('p3K', 150, 30, 'K') + LAMBA('p3L', 220, 30, 'L') + LAMBA('p3M', 290, 30, 'M') +
      Array.from({length: 12}, (_, j) => `<circle id="p3e${j}" r="4.5" fill="${EKSI}" opacity="0"/>`).join('') +
      T('', 150, 125, 'Elektronlar devrede dolaşır', EKSI, 13), false) +
    N(1, 165, 0, 'I ✓ Seri bağlı lambalardan aynı akım geçer.', 'aynı') +
    N(2, 165, 1, 'II ✗ yanlış: Akım lambalarda harcanmaz, azalmaz.', 'harcanmaz') +
    N(3, 165, 2, 'III ✓ Özdeş lambalar eşit parlaklıkta yanar.', 'özdeş') + TZ(4, 165, 3, '"Akım ilk lambada harcanır" sanmak') +
    KUTU(3, 5) + CV(9, 165, 4, 'C'),
   init: kur(3, 'C'),
   steps: [{d: 3.6, o: [], f: s => { const yol = [[60, 96], [60, 150], [380, 150], [380, 30], [60, 30], [60, 84]];
       // elektronlar üretecin − ucundan çıkar, devreyi dolaşıp + ucuna döner; sayıları ve hızları her yerde aynı
       for (let j = 0; j < 12; j++) { const [x, y] = yolNokta(yol, j / 12 + 0.07 * s); at('p3e' + j, 'cx', x); at('p3e' + j, 'cy', y); at('p3e' + j, 'opacity', prog(s, 0.1, 0.3)); }
       const k = prog(s, 0.3, 0.8); yan('p3K', k); yan('p3L', k); yan('p3M', k); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(3, 'C')},

  // 5 · paralel lamba eklemek: kolların parlaklığı değişmez, ana kol akımı artar -----------------------------
  {konu: 'Paralel Bağlama',
   html: `<span class="qt">İç direnci önemsiz bir üretece özdeş K ve L lambaları paralel bağlıdır. Devreye özdeş M lambası da paralel bağlanıyor.<br>Buna göre,<br>
     I. K ve L lambalarının parlaklığı azalır.<br>II. Üreteçten çekilen akım artar.<br>III. Devrenin eşdeğer direnci azalır.<br>
     yargılarından hangileri doğrudur?</span>` + SK(4, S1, 1) +
    SCENE(300, 160, TEL('M50 84 V30 H250 M50 96 V150 H250 M150 30 V150 M250 30 V150') + PIL(50, 84) +
      LAMBA('p4K', 150, 90) + T('', 170, 95, 'K', '#16181D', 14) + LAMBA('p4L', 250, 90) + T('', 270, 95, 'L', '#16181D', 14) +
      `<g id="p4M" opacity="0">${TEL('M250 30 H350 V150 H250')}${LAMBA('p4Mm', 350, 90)}${T('', 370, 95, 'M', '#16181D', 14)}</g>` +
      OK('p4I', PLUS), false) +
    N(1, 160, 0, 'I ✗ yanlış: K ve L\'nin parlaklığı değişmez.', 'parlaklığı') +
    N(2, 160, 1, 'II ✓ Kol eklenince ana koldaki akım artar.', 'ana') +
    N(3, 160, 2, 'III ✓ Kol sayısı artınca eşdeğer direnç azalır.', 'eşdeğer') + TZ(4, 160, 3, '"Lamba eklenince hepsi sönükleşir" sanmak') +
    KUTU(4, 5) + CV(9, 160, 4, 'E'),
   init: kur(4, 'E'),
   steps: [{d: 3.6, o: [], f: s => { const k = prog(s, 0.2, 0.6); yan('p4K', k); yan('p4L', k);
       at('p4M', 'opacity', prog(s, 0.9, 1.4)); yan('p4Mm', prog(s, 1.4, 1.8));
       const L = 34 + 17 * ease(prog(s, 1.5, 2.3)); arr('p4I', 64, 16, 64 + L, 16, k > 0.02 ? 1 : 0, 'Ana kol akımı', 92, 6); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(4, 'E')},

  // 6 · kısa devre: L söner, akım artar -----------------------------------------------------------
  {konu: 'Kısa Devre',
   html: `<span class="qt">Özdeş K ve L lambaları iç direnci önemsiz bir üretece seri bağlıdır. L lambasının uçları, direnci önemsiz bir iletken telle birleştiriliyor.<br>Buna göre,<br>
     I. L lambası söner.<br>II. K lambasının parlaklığı artar.<br>III. Devreden geçen akım azalır.<br>
     yargılarından hangileri doğrudur?</span>` + SK(5, S5, 1) +
    SCENE(300, 165, TEL('M60 84 V34 H380 V150 H60 V96') + PIL(60, 84) + LAMBA('p5K', 170, 34, 'K') + LAMBA('p5L', 290, 34, 'L') +
      `<path id="p5by" d="M250 34 V8 H330 V34" fill="none" stroke="#1D3FB8" stroke-width="3.5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>` +
      T('p5byn', 340, 16, 'iletken tel', '#1D3FB8', 13, 'opacity="0"') + OK('p5I', PLUS), false) +
    N(1, 165, 0, 'I ✓ L kısa devre olur, üzerinden akım geçmez.', 'kısa') +
    N(2, 165, 1, 'II ✓ Direnç yarıya iner, K daha parlak yanar.', 'yarıya') +
    N(3, 165, 2, 'III ✗ yanlış: Devreden geçen akım 2 katına çıkar.', 'katına') + TZ(4, 165, 3, '"Lamba sönünce akım azalır" sanmak') +
    KUTU(5, 5) + CV(9, 165, 4, 'B'),
   init: kur(5, 'B'),
   steps: [{d: 3.6, o: [], f: s => { const b = prog(s, 0.7, 1.4), y = ease(prog(s, 1.4, 2.2));
       at('p5by', 'stroke-dashoffset', 100 * (1 - b)); at('p5byn', 'opacity', prog(s, 1.3, 1.6));
       const k0 = prog(s, 0.1, 0.4) * 0.55; yan('p5K', k0 + (1.25 - 0.55) * y); yan('p5L', k0 * (1 - y));
       const L = 50 * (1 + y); arr('p5I', 160, 132, 160 + L, 132, k0 > 0.02 ? 1 : 0, 'Akım (I)', L / 2 + 52, 4); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(5, 'B')},

  // 7 · elektrik enerjisi ve güç: kWh enerji birimidir -------------------------------------------
  {konu: 'Elektrik Enerjisi ve Güç',
   html: `<span class="qt">220 V gerilimle çalışan, gücü 1100 W olan bir ısıtıcı 2 saat çalıştırılıyor.<br>Buna göre,<br>
     I. Isıtıcıdan 5 A akım geçer.<br>II. Harcanan elektrik enerjisi 2,2 kWh'dir.<br>III. kWh (kilovatsaat) bir güç birimidir.<br>
     yargılarından hangileri doğrudur?</span>` + SK(6, S1, 1) +
    SCENE(300, 150, `<rect x="30" y="44" width="160" height="80" rx="10" fill="#f1f5f9" stroke="#475569" stroke-width="2.5"/>
      <path id="p6c" d="M45 84 ${Array.from({length: 13}, (_, j) => `q5 ${j % 2 ? 16 : -16} 10 0`).join(' ')}" fill="none" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
      ${T('', 46, 34, '220 V · 1100 W', '#16181D', 14)}
      <circle cx="265" cy="84" r="36" fill="#fff" stroke="#475569" stroke-width="2.5"/><circle cx="265" cy="84" r="3" fill="#16181D"/>
      <line id="p6h" x1="265" y1="84" x2="265" y2="56" stroke="#16181D" stroke-width="3" stroke-linecap="round"/>
      ${T('p6t', 226, 140, '', '#16181D', 13)}
      <rect x="328" y="62" width="100" height="44" rx="6" fill="#16181D"/>${T('p6m', 340, 90, '', '#4ade80', 16)}${T('', 350, 54, 'Sayaç', '#16181D', 13)}`, false) +
    N(1, 150, 0, 'I ✓ Akım = Güç / Gerilim = 1100 / 220 = 5 A', 'beş') +
    N(2, 150, 1, 'II ✓ Enerji = Güç · Zaman = 1,1 kW · 2 h = 2,2 kWh', 'enerji') +
    N(3, 150, 2, 'III ✗ yanlış: kWh bir enerji birimidir.', 'kilovat') + TZ(4, 150, 3, '"kWh güç birimidir" sanmak') +
    KUTU(6, 5) + CV(9, 150, 4, 'C'),
   init: kur(6, 'C'),
   steps: [{d: 3.6, o: [], f: s => { const g = prog(s, 0.2, 0.8);
       at('p6c', 'stroke', g > 0.5 ? '#ef4444' : '#94a3b8'); at('p6c', 'opacity', 0.6 + 0.4 * g);
       const t = 2 * ease(prog(s, 0.5, 3.3)), a = t * 360 * Math.PI / 180;
       at('p6h', 'x2', 265 + 28 * Math.sin(a)); at('p6h', 'y2', 84 - 28 * Math.cos(a));
       $('p6t').textContent = `Süre: ${virgul(t)} saat`; $('p6m').textContent = `${virgul(1.1 * t)} kWh`; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(6, 'C')},

  // 8 · mıknatıs kesilince: tek kutup olmaz -----------------------------------------------------
  {konu: 'Mıknatısın Kutupları',
   html: `<span class="qt">Bir çubuk mıknatıs, ortasından kesilerek iki parçaya ayrılıyor.<br>Buna göre,<br>
     I. Parçalardan biri yalnız N, diğeri yalnız S kutbuna sahip olur.<br>II. Her parça, N ve S kutuplu ayrı bir mıknatıs olur.<br>III. Parçaların kesilen uçları birbirini çeker.<br>
     yargılarından hangileri doğrudur?</span>` + SK(7, S2, 1) +
    SCENE(300, 140, `<g id="p7A"><rect x="100" y="44" width="60" height="40" fill="${KIR}"/><rect x="160" y="44" width="60" height="40" fill="${KIR}"/>
        <rect id="p7a2" x="160" y="44" width="60" height="40" fill="${MAV}" opacity="0"/>
        <rect x="100" y="44" width="120" height="40" fill="none" stroke="#16181D" stroke-width="2"/>
        ${T('', 123, 71, 'N', '#fff', 20)}${T('p7aS', 183, 71, 'S', '#fff', 20, 'opacity="0"')}</g>
      <g id="p7B"><rect x="220" y="44" width="60" height="40" fill="${MAV}"/><rect x="280" y="44" width="60" height="40" fill="${MAV}"/>
        <rect id="p7m1" x="220" y="44" width="60" height="40" fill="${KIR}" opacity="0"/>
        <rect x="220" y="44" width="120" height="40" fill="none" stroke="#16181D" stroke-width="2"/>
        ${T('p7mN', 242, 71, 'N', '#fff', 20, 'opacity="0"')}${T('', 303, 71, 'S', '#fff', 20)}</g>
      <line id="p7k" x1="220" y1="30" x2="220" y2="98" stroke="#16181D" stroke-width="2" stroke-dasharray="5 4" opacity="0"/>
      ${OK('p7Fa', '#16A34A')}${OK('p7Fb', '#16A34A')}`, false) +
    N(1, 140, 0, 'I ✗ yanlış: Tek kutuplu mıknatıs yoktur.', 'tek') +
    N(2, 140, 1, 'II ✓ Her parçada N ve S kutbu oluşur.', 'her') +
    N(3, 140, 2, 'III ✓ Kesilen uçlar zıt kutuptur, birbirini çeker.', 'zıt') + TZ(4, 140, 3, '"Kesilince N ve S ayrılır" sanmak') +
    KUTU(7, 5) + CV(9, 140, 4, 'D'),
   init: kur(7, 'D'),
   steps: [{d: 3.6, o: [], f: s => { at('p7k', 'opacity', s > 0.2 && s < 0.7 ? 1 : 0);
       const ay = ease(prog(s, 0.5, 1.1)), ce = ease(prog(s, 2.2, 3.2)), dx = 50 * ay - 38 * ce;
       at('p7A', 'transform', `translate(${-dx} 0)`); at('p7B', 'transform', `translate(${dx} 0)`);
       const r = prog(s, 0.6, 0.9); at('p7a2', 'opacity', r); at('p7aS', 'opacity', r); at('p7m1', 'opacity', r); at('p7mN', 'opacity', r);
       const L = 34 * prog(s, 2.0, 2.3);      // çekim kuvvetleri: eşit büyüklükte, zıt yönlü
       arr('p7Fa', 150 - dx, 104, 150 - dx + L, 104, L > 2 ? 1 : 0); arr('p7Fb', 290 + dx, 104, 290 + dx - L, 104, L > 2 ? 1 : 0); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(7, 'D')},

  // 9 · Dünya'nın manyetik alanı: coğrafi kuzeyde manyetik S kutbu --------------------------------------
  {konu: 'Dünya\'nın Manyetik Alanı',
   html: `<span class="qt">Dünya'nın manyetik alanı ve pusula ile ilgili,<br>
     I. Pusula iğnesinin N kutbu coğrafi kuzeyi gösterir.<br>II. Coğrafi kuzey kutbunun yakınında Dünya'nın manyetik S kutbu bulunur.<br>III. Mıknatısın dışında manyetik alan çizgileri S kutbundan N kutbuna doğrudur.<br>
     yargılarından hangileri doğrudur?</span>` + SK(8, S5, 1) +
    SCENE(300, 175, `<g id="p8f" opacity="0" fill="none" stroke="#7c3aed" stroke-width="2.5">
        <path d="M140 126 C 20 176, 20 0, 140 50"/><path d="M140 126 C 260 176, 260 0, 140 50"/>
        <polygon points="50,80 44,94 56,94" fill="#7c3aed" stroke="none"/><polygon points="230,80 224,94 236,94" fill="#7c3aed" stroke="none"/></g>
      <circle cx="140" cy="88" r="58" fill="#bfdbfe" stroke="#1e40af" stroke-width="2.5" opacity=".85"/>
      <rect x="130" y="50" width="20" height="38" fill="${MAV}"/><rect x="130" y="88" width="20" height="38" fill="${KIR}"/>
      ${T('', 135, 74, 'S', '#fff', 14)}${T('', 135, 113, 'N', '#fff', 14)}
      ${T('', 92, 18, 'Coğrafi kuzey', '#16181D', 13)}${T('', 92, 170, 'Coğrafi güney', '#16181D', 13)}
      <circle cx="355" cy="92" r="38" fill="#fff" stroke="#475569" stroke-width="2.5"/>${T('', 336, 46, 'Kuzey ↑', '#16181D', 12)}
      <g id="p8n"><polygon points="0,-30 7,0 -7,0" fill="${KIR}"/><polygon points="0,30 7,0 -7,0" fill="#94a3b8"/></g>
      ${T('', 300, 150, 'Pusula (kırmızı uç: N)', '#16181D', 13)}`, false) +
    N(1, 175, 0, 'I ✓ Pusulanın N ucu coğrafi kuzeyi gösterir.', 'pusulanın') +
    N(2, 175, 1, 'II ✓ Coğrafi kuzeyde manyetik S kutbu vardır.', 'zıt') +
    N(3, 175, 2, 'III ✗ yanlış: Dışarıda çizgiler N\'den S\'ye gider.', 'dışarıda') + TZ(4, 175, 3, '"Kuzeyde manyetik N kutbu var" sanmak') +
    KUTU(8, 5) + CV(9, 175, 4, 'B'),
   init: kur(8, 'B'),
   steps: [{d: 3.6, o: [], f: s => { at('p8f', 'opacity', prog(s, 0.2, 0.8));
       const u = Math.max(0, s - 0.6), th = 75 * Math.exp(-2.4 * u) * Math.cos(5 * u);
       at('p8n', 'transform', `translate(355 92) rotate(${th})`); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(8, 'B')},

  // 10 · akım geçen tel manyetik alan oluşturur (Ørsted) -------------------------------------------
  {konu: 'Akımın Manyetik Etkisi',
   html: `<span class="qt">Düz bir iletken telin çevresine pusulalar konuyor ve telden akım geçiriliyor.<br>Buna göre,<br>
     I. Akım geçen telin çevresinde manyetik alan oluşur.<br>II. Manyetik alan çizgileri, teli çevreleyen çemberlerdir.<br>III. Akımın yönü ters çevrilirse pusula iğneleri ters yöne döner.<br>
     yargılarından hangileri doğrudur?</span>` + SK(9, S2, 1) +
    SCENE(300, 150, `<circle id="p9c1" cx="200" cy="75" r="30" fill="none" stroke="#7c3aed" stroke-width="2" stroke-dasharray="5 4" opacity="0"/>
      <circle id="p9c2" cx="200" cy="75" r="52" fill="none" stroke="#7c3aed" stroke-width="2" stroke-dasharray="5 4" opacity="0"/>
      <circle cx="200" cy="75" r="13" fill="#fde68a" stroke="#B45309" stroke-width="2.5"/>
      <circle id="p9dot" cx="200" cy="75" r="4" fill="#16181D" opacity="0"/>
      <path id="p9x" d="M193 68 L207 82 M207 68 L193 82" stroke="#16181D" stroke-width="2.5" opacity="0"/>
      ${[[252, 75], [200, 23], [148, 75], [200, 127]].map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="#475569" stroke-width="2"/>
        <g id="p9n${j}" transform="translate(${x} ${y})"><polygon points="0,-12 4,0 -4,0" fill="${KIR}"/><polygon points="0,12 4,0 -4,0" fill="#94a3b8"/></g>`).join('')}
      ${T('p9l', 300, 30, '', '#16181D', 13)}${T('', 300, 130, 'Üstten görünüş', '#64748b', 12)}`, false) +
    N(1, 150, 0, 'I ✓ Akım geçen tel manyetik alan oluşturur.', 'manyetik') +
    N(2, 150, 1, 'II ✓ Alan çizgileri teli çevreleyen çemberlerdir.', 'çember') +
    N(3, 150, 2, 'III ✓ Akım ters dönünce iğneler de ters döner.', 'ters') + TZ(4, 150, 3, '"Akım manyetik alan oluşturmaz" sanmak') +
    KUTU(9, 5) + CV(9, 150, 4, 'E'),
   init: kur(9, 'E'),
   steps: [{d: 3.6, o: [], f: s => {
       // sağ el kuralı: akım sayfadan dışarı (⊙) → alan saatin tersi yönünde; iğnenin N ucu alan yönünü gösterir
       const on = s > 0.5, ters = s > 2.0, a = ease(prog(s, 0.6, 1.4)), b = ease(prog(s, 2.1, 2.9)), hedef = [0, -90, 180, 90];
       for (let j = 0; j < 4; j++) { const [x, y] = [[252, 75], [200, 23], [148, 75], [200, 127]][j];
         at('p9n' + j, 'transform', `translate(${x} ${y}) rotate(${hedef[j] * a + 180 * b})`); }
       at('p9dot', 'opacity', on && !ters ? 1 : 0); at('p9x', 'opacity', ters ? 1 : 0);
       at('p9c1', 'opacity', on ? 1 : 0); at('p9c2', 'opacity', on ? 1 : 0);
       $('p9l').textContent = !on ? 'Akım yok' : (ters ? 'Akım sayfaya doğru' : 'Akım sayfadan dışarı'); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(9, 'E')},
  ]};

// ---------- giriş: 10 tuzak kartı → her biri bir test sorusuna döner ----------
(function () {
  KONU.hook = {
    soru: 'TYT\'de bu TUZAKLARA düşme!',
    html: Array.from({length: 10}, (_, i) => `<div class="hk-kart" id="hkk${i}" style="left:${80 + (i % 2) * 480}px;top:${20 + Math.floor(i / 2) * 196}px;height:172px">
        <div class="yz"><span class="ik">⚠️</span><span class="tz">TUZAK ${i + 1}</span></div>
        <div class="ar"><span class="sn">SORU ${i + 1}</span><span class="op">${'ABCDE'.split('').map(h => `<i>${h}</i>`).join('')}</span></div></div>`).join('') +
      `<div class="hk-alt" id="hkAlt">10 TUZAK · <b>10 SORU</b></div>`,
    f: t => {
      for (let i = 0; i < 10; i++) {
        const e = $('hkk' + i), a = prog(t, 0.7 + i * 0.18, 1.0 + i * 0.18);
        const fl = prog(t, 3.0 + i * 0.13, 3.45 + i * 0.13), sx = Math.abs(Math.cos(Math.PI * fl));
        e.style.opacity = a; e.style.transform = `translateY(${(1 - ease(a)) * 40}px) scaleX(${sx})`;
        e.querySelector('.yz').style.opacity = fl < 0.5 ? 1 : 0; e.querySelector('.ar').style.opacity = fl >= 0.5 ? 1 : 0;
        e.style.borderColor = fl >= 0.5 ? '#F5A300' : '#ef4444';
      }
      const al = prog(t, 5.3, 5.8); st('hkAlt', {opacity: al, transform: `scale(${0.8 + 0.2 * ease(al)})`});
    }};
})();

// ---------- bölümler: konu.html?...&b=1 (tuzak 1–5) veya b=2 (tuzak 6–10); her biri 3 dakikanın altında, 1,3× hızlandırılır ----------
(function () {
  const b = new URLSearchParams(location.search).get('b'); if (!b) return;
  const M = KONU.meta; M.toplam = 10; M.sayfa = 5;
  const no = +b, ilk = (no - 1) * 5;
  M.bolum = no + '. BÖLÜM';                                                     // kapakta kırmızı rozet
  KONU.hook.html = KONU.hook.html.replace('10 TUZAK · <b>10 SORU</b>', `<b>${no}. BÖLÜM</b> · TUZAK ${ilk + 1}–${ilk + 5}`);
  const f0 = KONU.hook.f;
  KONU.hook.f = t => { f0(t);                                                   // girişte bölüm yazısı baştan görünür; bu bölümün kartları öne çıkar
    const al = prog(t, 0.8, 1.3); st('hkAlt', {opacity: al, transform: `scale(${0.8 + 0.2 * ease(al)})`});
    for (let i = 0; i < 10; i++) if (i < ilk || i >= ilk + 5) $('hkk' + i).style.opacity *= 0.35; };
  if (b === '1') { KONU.P = KONU.P.slice(0, 5); M.puanYok = true; M.bosYazi = 'Devamı 2. bölümde ➜'; M.bitti = '5 TUZAK ÇÖZÜLDÜ';
    M.sonraki = '2. bölüm · Tuzak 6–10'; M.outroSure = 3.5; M.kapakAlt = 'Tuzak 1–5'; }
  else { KONU.P = KONU.P.slice(5); M.ilk = 5; M.kapakAlt = 'Tuzak 6–10'; }   // giriş konuşması 1. bölümle aynı
})();
