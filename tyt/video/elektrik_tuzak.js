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

  // 2 · seri bağlı özdeş lambalar: akım harcanmaz, parlaklıklar eşit -------------------------------------
  {konu: 'Seri Bağlama',
   html: `<span class="qt">Özdeş K, L ve M lambaları bir üretece seri bağlanıyor.<br>Buna göre,<br>
     I. Lambaların hepsinden aynı akım geçer.<br>II. Üretece en yakın olan K lambası en parlak yanar.<br>III. Lambaların parlaklıkları eşittir.<br>
     yargılarından hangileri doğrudur?</span>` + SK(1, S5, 1) +
    SCENE(300, 165, TEL('M60 84 V30 H380 V150 H60 V96') + PIL(60, 84) +
      LAMBA('p1K', 150, 30, 'K') + LAMBA('p1L', 220, 30, 'L') + LAMBA('p1M', 290, 30, 'M') +
      Array.from({length: 12}, (_, j) => `<circle id="p1e${j}" r="4.5" fill="${EKSI}" opacity="0"/>`).join('') +
      T('', 150, 125, 'Elektronlar devrede dolaşır', EKSI, 13), false) +
    N(1, 165, 0, 'I ✓ Seri bağlı lambalardan aynı akım geçer.', 'aynı') +
    N(2, 165, 1, 'II ✗ yanlış: Akım lambalarda harcanmaz, azalmaz.', 'harcanmaz') +
    N(3, 165, 2, 'III ✓ Özdeş lambalar eşit parlaklıkta yanar.', 'özdeş') + TZ(4, 165, 3, '"Akım ilk lambada harcanır" sanmak') +
    KUTU(1, 5) + CV(9, 165, 4, 'C'),
   init: kur(1, 'C'),
   steps: [{d: 3.6, o: [], f: s => { const yol = [[60, 96], [60, 150], [380, 150], [380, 30], [60, 30], [60, 84]];
       // elektronlar üretecin − ucundan çıkar, devreyi dolaşıp + ucuna döner; sayıları ve hızları her yerde aynı
       for (let j = 0; j < 12; j++) { const [x, y] = yolNokta(yol, j / 12 + 0.07 * s); at('p1e' + j, 'cx', x); at('p1e' + j, 'cy', y); at('p1e' + j, 'opacity', prog(s, 0.1, 0.3)); }
       const k = prog(s, 0.3, 0.8); yan('p1K', k); yan('p1L', k); yan('p1M', k); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(1, 'C')},

  // 3 · kısa devre: L söner, akım artar -----------------------------------------------------------
  {konu: 'Kısa Devre',
   html: `<span class="qt">Özdeş K ve L lambaları iç direnci önemsiz bir üretece seri bağlıdır. L lambasının uçları, direnci önemsiz bir iletken telle birleştiriliyor.<br>Buna göre,<br>
     I. L lambası söner.<br>II. K lambasının parlaklığı artar.<br>III. Devreden geçen akım azalır.<br>
     yargılarından hangileri doğrudur?</span>` + SK(2, S5, 1) +
    SCENE(300, 165, TEL('M60 84 V34 H380 V150 H60 V96') + PIL(60, 84) + LAMBA('p2K', 170, 34, 'K') + LAMBA('p2L', 290, 34, 'L') +
      `<path id="p2by" d="M250 34 V8 H330 V34" fill="none" stroke="#1D3FB8" stroke-width="3.5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>` +
      T('p2byn', 340, 16, 'iletken tel', '#1D3FB8', 13, 'opacity="0"') + OK('p2I', PLUS), false) +
    N(1, 165, 0, 'I ✓ L kısa devre olur, üzerinden akım geçmez.', 'kısa') +
    N(2, 165, 1, 'II ✓ Direnç yarıya iner, K daha parlak yanar.', 'yarıya') +
    N(3, 165, 2, 'III ✗ yanlış: Devreden geçen akım 2 katına çıkar.', 'katına') + TZ(4, 165, 3, '"Lamba sönünce akım azalır" sanmak') +
    KUTU(2, 5) + CV(9, 165, 4, 'B'),
   init: kur(2, 'B'),
   steps: [{d: 3.6, o: [], f: s => { const b = prog(s, 0.7, 1.4), y = ease(prog(s, 1.4, 2.2));
       at('p2by', 'stroke-dashoffset', 100 * (1 - b)); at('p2byn', 'opacity', prog(s, 1.3, 1.6));
       const k0 = prog(s, 0.1, 0.4) * 0.55; yan('p2K', k0 + (1.25 - 0.55) * y); yan('p2L', k0 * (1 - y));
       const L = 50 * (1 + y); arr('p2I', 160, 132, 160 + L, 132, k0 > 0.02 ? 1 : 0, 'Akım (I)', L / 2 + 52, 4); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(2, 'B')},

  // 4 · ampermetre paralel bağlanırsa: L kısa devre olur, K daha parlak yanar ------------------------
  {konu: 'Ampermetre',
   html: `<span class="qt">Özdeş K ve L lambaları, iç direnci önemsiz bir üretece seri bağlıdır. Öğrenci, L'den geçen akımı ölçmek için ideal ampermetreyi yanlışlıkla L lambasına paralel bağlıyor.<br>Buna göre,<br>
     I. L lambası söner.<br>II. K lambasının parlaklığı artar.<br>III. Ampermetre, L lambasından geçen akımı doğru ölçer.<br>
     yargılarından hangileri doğrudur?</span>` + SK(3, S6, 1) +
    SCENE(300, 165, TEL('M60 84 V40 H380 V150 H60 V96') + PIL(60, 84) + LAMBA('p3K', 170, 40, 'K') + LAMBA('p3L', 290, 40, 'L') +
      `<g id="p3A" opacity="0">${TEL('M250 40 V12 H330 V40')}<circle cx="290" cy="12" r="12" fill="#fff" stroke="#16181D" stroke-width="2.5"/>${T('', 285, 17, 'A', '#16181D', 13)}</g>
      ${T('p3An', 342, 16, 'Ampermetre', '#16181D', 12, 'opacity="0"')}` + OK('p3I', PLUS), false) +
    N(1, 165, 0, 'I ✓ Ampermetre dirençsiz gibidir: L söner.', 'dirençsiz') +
    N(2, 165, 1, 'II ✓ Akım artar, K daha parlak yanar.', 'parlak') +
    N(3, 165, 2, 'III ✗ yanlış: Ampermetre lambaya seri bağlanır.', 'seri') + TZ(4, 165, 3, '"Ampermetre paralel bağlanır" sanmak') +
    KUTU(3, 5) + CV(9, 165, 4, 'D'),
   init: kur(3, 'D'),
   steps: [{d: 3.6, o: [], f: s => { const b = prog(s, 0.7, 1.2), y = ease(prog(s, 1.2, 2.0));
       at('p3A', 'opacity', b); at('p3An', 'opacity', b);
       const k0 = prog(s, 0.1, 0.4) * 0.55; yan('p3K', k0 + (1.25 - 0.55) * y); yan('p3L', k0 * (1 - y));
       const L = 50 * (1 + y); arr('p3I', 160, 132, 160 + L, 132, k0 > 0.02 ? 1 : 0, 'Akım (I)', L / 2 + 52, 4); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(3, 'D')},

  // 5 · voltmetre kola seri bağlanırsa: o kolun lambası söner, diğer kol etkilenmez -----------------------
  {konu: 'Voltmetre',
   html: `<span class="qt">İç direnci önemsiz bir üretece özdeş K ve L lambaları paralel bağlıdır. Öğrenci, L'nin gerilimini ölçmek için ideal voltmetreyi yanlışlıkla L'nin bulunduğu kola seri bağlıyor.<br>Buna göre,<br>
     I. L lambası söner.<br>II. K lambasının parlaklığı değişmez.<br>III. Voltmetre yaklaşık olarak üretecin gerilimini gösterir.<br>
     yargılarından hangileri doğrudur?</span>` + SK(4, S2, 1) +
    SCENE(300, 165, TEL('M50 84 V30 H300 M50 96 V150 H300 M170 30 V150 M300 30 V102 M300 138 V150') + PIL(50, 84) +
      LAMBA('p4K', 170, 70) + T('', 190, 75, 'K', '#16181D', 14) + LAMBA('p4L', 300, 60) + T('', 320, 65, 'L', '#16181D', 14) +
      `<line id="p4tel" x1="300" y1="102" x2="300" y2="138" stroke="#16181D" stroke-width="3"/>
      <g id="p4V" opacity="0"><circle cx="300" cy="120" r="16" fill="#fff" stroke="#16181D" stroke-width="2.5"/>${T('', 294, 126, 'V', '#16181D', 14)}${T('', 322, 125, 'Voltmetre', '#16181D', 12)}</g>`, false) +
    N(1, 165, 0, 'I ✓ Voltmetrenin direnci çok büyük: L söner.', 'büyük') +
    N(2, 165, 1, 'II ✓ K\'nin kolu etkilenmez, parlaklığı değişmez.', 'etkilenmez') +
    N(3, 165, 2, 'III ✓ Voltmetre üretecin gerilimini gösterir.', 'üretecin') + TZ(4, 165, 3, '"Voltmetre seri bağlanır" sanmak') +
    KUTU(4, 5) + CV(9, 165, 4, 'E'),
   init: kur(4, 'E'),
   steps: [{d: 3.6, o: [], f: s => { const b = prog(s, 0.8, 1.2), y = ease(prog(s, 1.2, 2.0)), k = prog(s, 0.1, 0.4) * 0.8;
       at('p4tel', 'opacity', 1 - b); at('p4V', 'opacity', b); yan('p4K', k); yan('p4L', k * (1 - y)); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(4, 'E')},

  // 6 · mıknatıs kesilince: tek kutup olmaz -----------------------------------------------------
  {konu: 'Mıknatısın Kutupları',
   html: `<span class="qt">Bir çubuk mıknatıs, ortasından kesilerek iki parçaya ayrılıyor.<br>Buna göre,<br>
     I. Parçalardan biri yalnız N, diğeri yalnız S kutbuna sahip olur.<br>II. Her parça, N ve S kutuplu ayrı bir mıknatıs olur.<br>III. Parçaların kesilen uçları birbirini çeker.<br>
     yargılarından hangileri doğrudur?</span>` + SK(5, S2, 1) +
    SCENE(300, 140, `<g id="p5A"><rect x="100" y="44" width="60" height="40" fill="${KIR}"/><rect x="160" y="44" width="60" height="40" fill="${KIR}"/>
        <rect id="p5a2" x="160" y="44" width="60" height="40" fill="${MAV}" opacity="0"/>
        <rect x="100" y="44" width="120" height="40" fill="none" stroke="#16181D" stroke-width="2"/>
        ${T('', 123, 71, 'N', '#fff', 20)}${T('p5aS', 183, 71, 'S', '#fff', 20, 'opacity="0"')}</g>
      <g id="p5B"><rect x="220" y="44" width="60" height="40" fill="${MAV}"/><rect x="280" y="44" width="60" height="40" fill="${MAV}"/>
        <rect id="p5m1" x="220" y="44" width="60" height="40" fill="${KIR}" opacity="0"/>
        <rect x="220" y="44" width="120" height="40" fill="none" stroke="#16181D" stroke-width="2"/>
        ${T('p5mN', 242, 71, 'N', '#fff', 20, 'opacity="0"')}${T('', 303, 71, 'S', '#fff', 20)}</g>
      <line id="p5k" x1="220" y1="30" x2="220" y2="98" stroke="#16181D" stroke-width="2" stroke-dasharray="5 4" opacity="0"/>
      ${OK('p5Fa', '#16A34A')}${OK('p5Fb', '#16A34A')}`, false) +
    N(1, 140, 0, 'I ✗ yanlış: Tek kutuplu mıknatıs yoktur.', 'tek') +
    N(2, 140, 1, 'II ✓ Her parçada N ve S kutbu oluşur.', 'her') +
    N(3, 140, 2, 'III ✓ Kesilen uçlar zıt kutuptur, birbirini çeker.', 'zıt') + TZ(4, 140, 3, '"Kesilince N ve S ayrılır" sanmak') +
    KUTU(5, 5) + CV(9, 140, 4, 'D'),
   init: kur(5, 'D'),
   steps: [{d: 3.6, o: [], f: s => { at('p5k', 'opacity', s > 0.2 && s < 0.7 ? 1 : 0);
       const ay = ease(prog(s, 0.5, 1.1)), ce = ease(prog(s, 2.2, 3.2)), dx = 50 * ay - 38 * ce;
       at('p5A', 'transform', `translate(${-dx} 0)`); at('p5B', 'transform', `translate(${dx} 0)`);
       const r = prog(s, 0.6, 0.9); at('p5a2', 'opacity', r); at('p5aS', 'opacity', r); at('p5m1', 'opacity', r); at('p5mN', 'opacity', r);
       const L = 34 * prog(s, 2.0, 2.3);      // çekim kuvvetleri: eşit büyüklükte, zıt yönlü
       arr('p5Fa', 150 - dx, 104, 150 - dx + L, 104, L > 2 ? 1 : 0); arr('p5Fb', 290 + dx, 104, 290 + dx - L, 104, L > 2 ? 1 : 0); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(5, 'D')},

  // 7 · mıknatıs her metali çekmez; iki kutup da demiri çeker ---------------------------------------
  {konu: 'Manyetik Maddeler',
   html: `<span class="qt">Bir çubuk mıknatıs; demir çiviler, alüminyum folyo ve bakır tel parçalarına yaklaştırılıyor.<br>Buna göre,<br>
     I. Demir çiviler mıknatısa çekilir.<br>II. Alüminyum folyo ve bakır tel mıknatısa çekilir.<br>III. Mıknatısın N ve S kutuplarının ikisi de demir çiviyi çeker.<br>
     yargılarından hangileri doğrudur?</span>` + SK(6, S4, 1) +
    SCENE(300, 168, `<g id="p6m"><rect x="70" y="0" width="150" height="34" fill="${KIR}"/><rect x="220" y="0" width="150" height="34" fill="${MAV}"/>
        <rect x="70" y="0" width="300" height="34" fill="none" stroke="#16181D" stroke-width="2"/>${T('', 88, 24, 'N', '#fff', 18)}${T('', 342, 24, 'S', '#fff', 18)}</g>
      <line x1="20" y1="140" x2="420" y2="140" stroke="#94a3b8" stroke-width="3"/>
      ${[0, 1].map(j => `<g id="p6c${j}"><rect x="-3" y="-26" width="6" height="26" fill="#64748b"/><rect x="-8" y="-30" width="16" height="5" fill="#64748b"/></g>`).join('')}
      <rect x="160" y="128" width="40" height="12" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/>${T('', 150, 160, 'Alüminyum', '#64748b', 11)}
      <path d="M240 136 q10 -10 20 0 t20 0" fill="none" stroke="#c2410c" stroke-width="3"/>${T('', 245, 160, 'Bakır', '#c2410c', 11)}
      ${T('', 62, 160, 'Demir', '#334155', 11)}${T('', 342, 160, 'Demir', '#334155', 11)}`, false) +
    N(1, 168, 0, 'I ✓ Demir çiviler mıknatısa çekilir.', 'demir') +
    N(2, 168, 1, 'II ✗ yanlış: Alüminyum ve bakır çekilmez.', 'alüminyum') +
    N(3, 168, 2, 'III ✓ Mıknatısın iki kutbu da demiri çeker.', 'kutbu') + TZ(4, 168, 3, '"Mıknatıs her metali çeker" sanmak') +
    KUTU(6, 5) + CV(9, 168, 4, 'C'),
   init: kur(6, 'C'),
   steps: [{d: 3.6, o: [], f: s => { const m = ease(prog(s, 0.2, 1.0)); at('p6m', 'transform', `translate(0 ${30 * m})`);
       for (let j = 0; j < 2; j++) { const x = [80, 360][j], k = ease(prog(s, 1.1 + j * 0.4, 1.6 + j * 0.4));
         at('p6c' + j, 'transform', `translate(${x} ${lerp(140, 64, k)}) rotate(${180 * k})`); } }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(6, 'C')},

  // 8 · alan çizgileri: N'den çıkar S'ye girer, kesişmez, sık yerde alan güçlü -------------------------
  {konu: 'Manyetik Alan Çizgileri',
   html: `<span class="qt">Bir çubuk mıknatısın manyetik alan çizgileriyle ilgili,<br>
     I. Mıknatısın dışında N kutbundan çıkıp S kutbuna girerler.<br>II. Çizgilerin seyrek olduğu yerde manyetik alan daha şiddetlidir.<br>III. Alan çizgileri birbirini kesebilir.<br>
     yargılarından hangileri doğrudur?</span>` + SK(7, S1, 1) +
    SCENE(300, 155, `<g id="p7f" fill="none" stroke="#7c3aed" stroke-width="2.2">
        ${[[40, 18, 4], [68, 40, 9], [96, 62, 13]].map(([h, w, e]) => [-1, 1].map(g => `<path class="p7c" d="M290 ${78 + g * e} C ${290 + w} ${78 + g * h}, ${150 - w} ${78 + g * h}, 150 ${78 + g * e}" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>`).join('')).join('')}
        <path class="p7c" d="M290 78 H436" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/><path class="p7c" d="M4 78 H150" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></g>
      <g id="p7ok" opacity="0" fill="#7c3aed">${[[40, 4], [68, 9], [96, 13]].map(([h, e]) => [78 - 0.75 * h - 0.25 * e, 78 + 0.75 * h + 0.25 * e].map(y => `<polygon points="212,${y} 224,${y - 6} 224,${y + 6}"/>`).join('')).join('')}
        <polygon points="420,78 408,72 408,84"/><polygon points="100,78 88,72 88,84"/></g>
      <rect x="150" y="64" width="70" height="28" fill="${MAV}"/><rect x="220" y="64" width="70" height="28" fill="${KIR}"/>
      ${T('', 162, 84, 'S', '#fff', 16)}${T('', 268, 84, 'N', '#fff', 16)}
      <circle id="p7s1" cx="310" cy="78" r="22" fill="none" stroke="#16A34A" stroke-width="2.5" opacity="0"/>${T('p7t1', 326, 116, 'Sık: alan şiddetli', '#16A34A', 12, 'opacity="0"')}
      <circle id="p7s2" cx="220" cy="8" r="0" fill="none" opacity="0"/>${T('p7t2', 300, 150, 'Seyrek: alan zayıf', '#B45309', 12, 'opacity="0"')}`, false) +
    N(1, 155, 0, 'I ✓ Dışarıda çizgiler N\'den çıkar, S\'ye girer.', 'dışarıda') +
    N(2, 155, 1, 'II ✗ yanlış: Sık olduğu yerde alan şiddetlidir.', 'sık') +
    N(3, 155, 2, 'III ✗ yanlış: Alan çizgileri birbirini kesmez.', 'kesmez') + TZ(4, 155, 3, '"Seyrek çizgi, güçlü alan" sanmak') +
    KUTU(7, 5) + CV(9, 155, 4, 'A'),
   init: kur(7, 'A'),
   steps: [{d: 3.6, o: [], f: s => { const k = ease(prog(s, 0.2, 1.8));
       document.querySelectorAll('.p7c').forEach(e => e.setAttribute('stroke-dashoffset', 100 * (1 - k)));
       at('p7ok', 'opacity', prog(s, 1.6, 2.0)); at('p7s1', 'opacity', prog(s, 2.2, 2.5));
       at('p7t1', 'opacity', prog(s, 2.2, 2.5)); at('p7t2', 'opacity', prog(s, 2.7, 3.0)); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(7, 'A')},

  // 9 · Dünya'nın manyetik alanı: coğrafi kuzeyde manyetik S kutbu --------------------------------------
  {konu: 'Dünya\'nın Manyetik Alanı',
   html: `<span class="qt">Dünya'nın manyetik alanı ve pusula ile ilgili,<br>
     I. Pusula iğnesinin N kutbu coğrafi kuzeyi gösterir.<br>II. Coğrafi kuzey kutbunun yakınında Dünya'nın manyetik S kutbu bulunur.<br>III. Pusula iğnesinin N ucunu, Dünya'nın manyetik N kutbu çeker.<br>
     yargılarından hangileri doğrudur?</span>` + SK(8, S5, 1) +
    SCENE(300, 175, `<g id="p8f" opacity="0" fill="none" stroke="#7c3aed" stroke-width="2.5">
        <path d="M140 126 C 20 176, 20 0, 140 50"/><path d="M140 126 C 260 176, 260 0, 140 50"/>
        <polygon points="50,80 44,94 56,94" fill="#7c3aed" stroke="none"/><polygon points="230,80 224,94 236,94" fill="#7c3aed" stroke="none"/></g>
      <circle cx="140" cy="88" r="58" fill="#bfdbfe" stroke="#1e40af" stroke-width="2.5" opacity=".85"/>
      <rect x="130" y="50" width="20" height="38" fill="${MAV}"/><rect x="130" y="88" width="20" height="38" fill="${KIR}"/>
      ${T('', 135, 74, 'S', '#fff', 14)}${T('', 135, 113, 'N', '#fff', 14)}${T('', 154, 66, 'manyetik', '#1e40af', 10)}${T('', 154, 78, 'güney (S)', '#1e40af', 10)}${T('', 154, 105, 'manyetik', '#b91c1c', 10)}${T('', 154, 117, 'kuzey (N)', '#b91c1c', 10)}
      ${T('', 92, 18, 'Coğrafi kuzey', '#16181D', 13)}${T('', 92, 170, 'Coğrafi güney', '#16181D', 13)}
      <circle cx="355" cy="92" r="38" fill="#fff" stroke="#475569" stroke-width="2.5"/>${T('', 336, 46, 'Kuzey ↑', '#16181D', 12)}
      <g id="p8n"><polygon points="0,-30 7,0 -7,0" fill="${KIR}"/><polygon points="0,30 7,0 -7,0" fill="#94a3b8"/></g>
      ${T('', 300, 150, 'Pusula (kırmızı uç: N)', '#16181D', 13)}`, false) +
    N(1, 175, 0, 'I ✓ Pusulanın N ucu coğrafi kuzeyi gösterir.', 'pusulanın') +
    N(2, 175, 1, 'II ✓ Coğrafi kuzeyde manyetik S kutbu vardır.', 'zıt') +
    N(3, 175, 2, 'III ✗ yanlış: Aynı kutuplar iter, N ucunu S çeker.', 'aynı') + TZ(4, 175, 3, '"Kuzeyde manyetik N kutbu var" sanmak') +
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
  KONU.hook.html = KONU.hook.html.replace('10 TUZAK · <b>10 SORU</b>', `<b>${no}. BÖLÜM</b> · ${no === 1 ? 'ELEKTRİK' : 'MANYETİZMA'}`);
  const f0 = KONU.hook.f;
  KONU.hook.f = t => { f0(t);                                                   // girişte bölüm yazısı baştan görünür; bu bölümün kartları öne çıkar
    const al = prog(t, 0.8, 1.3); st('hkAlt', {opacity: al, transform: `scale(${0.8 + 0.2 * ease(al)})`});
    for (let i = 0; i < 10; i++) if (i < ilk || i >= ilk + 5) $('hkk' + i).style.opacity *= 0.35; };
  if (b === '1') { KONU.P = KONU.P.slice(0, 5); M.puanYok = true; M.bosYazi = 'Devamı 2. bölümde ➜'; M.bitti = '5 TUZAK ÇÖZÜLDÜ';
    M.sonraki = '2. bölüm · Manyetizma'; M.outroSure = 3.5; M.kapakAlt = 'Tuzak 1–5'; M.baslik = M.unite = 'Elektrik'; M.hookBaslik = 'ELEKTRİK'; }
  else { KONU.P = KONU.P.slice(5); M.ilk = 5; M.kapakAlt = 'Tuzak 6–10'; M.baslik = M.unite = 'Manyetizma'; M.hookBaslik = 'MANYETİZMA'; }   // giriş konuşması 1. bölümle aynı
})();
