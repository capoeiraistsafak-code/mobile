// TYT · Kaldırma Kuvveti · TUZAK SORULAR (test kağıdı motoru: test_motor.js) · 10 tuzak soru, MEB TYT formatı, 2 bölüm × 5 soru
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

// ---------- basınç yardımcıları ----------
const SU = '#7dd3fc', SUK = '#0284c7', CIVA = '#94a3b8';
const DUZ = (x1, y1, x2, y2, col = '#16181D', w = 3, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" ${extra}/>`;
const DOT2 = (id, x, y, r = 4.5, col = '#475569') => `<circle id="${id}" cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;

// ---------- kaldırma kuvveti yardımcıları ----------
const DENIZ = '#38bdf8';
const KAP = (x, y, w, h) => `<path d="M${x} ${y} V${y + h} H${x + w} V${y}" fill="none" stroke="#475569" stroke-width="3"/>`;
const FK = '#16A34A', AG = '#1D3FB8';     // kaldırma kuvveti yeşil, ağırlık mavi

window.KONU = {
  meta: {satir: 690, sinif: 'TYT', ust1: '3 DAKİKADA TYT', ust2: 'TYT FİZİK', baslik: 'Kaldırma Kuvveti', unite: 'Kaldırma Kuvveti', kazanim: 'TYT',
    kalemMin: 0.4, sayfa: 5, sutun: 3, tur: 'TUZAK SORULAR', adim: 'TUZAK', bitti: '10 TUZAK ÇÖZÜLDÜ', kagitAlt: 'TYT TUZAK SORULARI',
    kapakAlt: '10 tuzak soru · animasyonlu çözüm', sonraki: 'Dalgalar', kanca: 'TYT\'de bu TUZAKLARA düşme!',
    hookBaslik: 'KALDIRMA KUVVETİ', introSure: 8.2},
  P: [
  // 1 · ★ taşırma kabı: taşan su → kaldırma kuvveti ve hacim; kütle bilinemez ------------------------
  {konu: 'Taşırma Kabı',
   html: `<span class="qt">Ağzına kadar su dolu bir taşırma kabına bir cisim tamamen batırılıyor ve kaptan 200 g su taşıyor. (Suyun özkütlesi 1 g/cm³, g = 10 N/kg)<br>Buna göre,<br>
     I. Cisme etki eden kaldırma kuvveti 2 N'dir.<br>II. Cismin hacmi 200 cm³'tür.<br>III. Cismin kütlesi kesinlikle 200 g'dır.<br>
     yargılarından hangileri doğrudur?</span>` + SK(0, S6, 1) +
    SCENE(300, 165, `<rect x="40" y="40" width="130" height="110" fill="${SU}" opacity=".85"/>${KAP(40, 30, 130, 120)}
      <path d="M170 40 H215 L222 48" fill="none" stroke="#475569" stroke-width="3"/>
      <rect id="p0c" x="85" y="-40" width="40" height="40" rx="4" fill="#a16207" stroke="#713f12" stroke-width="2"/>
      ${[0, 1, 2, 3].map(j => `<circle id="p0d${j}" cx="222" cy="52" r="3.5" fill="${SUK}" opacity="0"/>`).join('')}
      <path d="M200 100 V150 H260 V100" fill="none" stroke="#475569" stroke-width="2.5"/><rect id="p0k" x="202" y="148" width="56" height="0" fill="${SU}"/>
      ${T('p0t', 270, 136, '', SUK, 13)}`, false) +
    N(1, 165, 0, 'I ✓ Taşan su 200 g → ağırlığı 2 N = kaldırma kuvveti', 'taşan') +
    N(2, 165, 1, 'II ✓ Tamamen batan cismin hacmi = taşan su: 200 cm³', 'hacmi') +
    N(3, 165, 2, 'III ✗ yanlış: Cismin kütlesi bilinemez.', 'bilinemez') + TZ(4, 165, 3, '"Taşan su kütlesi = cismin kütlesi" sanmak') +
    KUTU(0, 5) + CV(9, 165, 4, 'D'),
   init: kur(0, 'D'),
   steps: [{d: 3.6, o: [], f: s => { const k = ease(prog(s, 0.2, 1.6)); at('p0c', 'y', lerp(-40, 80, k));
       for (let j = 0; j < 4; j++) { const u = ((s * 1.6 + j / 4) % 1), on = s > 0.9 && s < 3.0; at('p0d' + j, 'cy', 52 + 50 * u); at('p0d' + j, 'opacity', on ? 1 - u * 0.5 : 0); }
       const h = 40 * ease(prog(s, 0.9, 3.0)); at('p0k', 'y', 148 - h); at('p0k', 'height', h);
       $('p0t').textContent = s > 3.0 ? '200 g su' : ''; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(0, 'D')},

  // 2 · eşit hacim: demir ve alüminyuma eşit kaldırma kuvveti -------------------------------------------
  {konu: 'Eşit Hacimli Cisimler',
   html: `<span class="qt">Hacimleri eşit demir ve alüminyum küreler, iplerle tutularak suya tamamen batırılıyor.<br>Buna göre,<br>
     I. Kürelere etki eden kaldırma kuvvetleri eşittir.<br>II. Demir küreye etki eden kaldırma kuvveti daha büyüktür.<br>III. Kaldırma kuvveti, batan hacme ve sıvının özkütlesine bağlıdır.<br>
     yargılarından hangileri doğrudur?</span>` + SK(1, S6, 1) +
    SCENE(300, 170, `<rect id="p1s" x="40" y="60" width="300" height="0" fill="${SU}" opacity=".85"/>${KAP(40, 20, 300, 140)}
      ${DUZ(130, 0, 130, 75, '#64748b', 1.5)}${DUZ(250, 0, 250, 75, '#64748b', 1.5)}
      <circle cx="130" cy="95" r="20" fill="#475569"/><circle cx="250" cy="95" r="20" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
      ${T('', 136, 14, 'Demir', '#16181D', 12)}${T('', 256, 14, 'Alüminyum', '#16181D', 12)}
      ${OK('p1f1', FK)}${OK('p1f2', FK)}${OK('p1g1', AG)}${OK('p1g2', AG)}${T('p1t', 350, 60, '', FK, 12)}`, false) +
    N(1, 170, 0, 'I ✓ Hacimler eşit: kaldırma kuvvetleri eşit.', 'hacimler') +
    N(2, 170, 1, 'II ✗ yanlış: Cismin kendi özkütlesi önemli değil.', 'kendi') +
    N(3, 170, 2, 'III ✓ Kaldırma kuvveti = V(batan) · d(sıvı) · g', 'batan') + TZ(4, 170, 3, '"Ağır cisme büyük kaldırma kuvveti" sanmak') +
    KUTU(1, 5) + CV(9, 170, 4, 'E'),
   init: kur(1, 'E'),
   steps: [{d: 3.6, o: [], f: s => { const k = ease(prog(s, 0.2, 1.3)); at('p1s', 'y', 160 - 100 * k); at('p1s', 'height', 100 * k);
       const a = prog(s, 1.4, 2.0), g = s > 0.1 ? 1 : 0;
       arr('p1g1', 160, 95, 160, 95 + 60, g, 'G', 12, 4); arr('p1g2', 280, 95, 280, 95 + 21, g, 'G', 12, 4);   // ağırlık: demir ≈ 2,9 kat alüminyum
       arr('p1f1', 100, 95, 100, 95 - 8 * a - 0.01, a > 0.05 ? 1 : 0, 'Fk', -26, 6); arr('p1f2', 220, 95, 220, 95 - 8 * a - 0.01, a > 0.05 ? 1 : 0, 'Fk', -26, 6);   // Fk eşit, alüminyumun ağırlığının ≈ 1/2,7'si
       $('p1t').textContent = s > 2.0 ? 'Yeşil: eşit' : ''; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(1, 'E')},

  // 3 · tamamen batmış cisim derine inince: kaldırma kuvveti değişmez, basınç artar --------------------------
  {konu: 'Derinlik ve Kaldırma Kuvveti',
   html: `<span class="qt">Suya tamamen batmış bir taş, ipe bağlı olarak daha derine indiriliyor.<br>Buna göre,<br>
     I. Taşa etki eden kaldırma kuvveti değişmez.<br>II. Taşa etki eden sıvı basıncı artar.<br>III. Derinlik arttıkça kaldırma kuvveti de artar.<br>
     yargılarından hangileri doğrudur?</span>` + SK(2, S1, 1) +
    SCENE(300, 170, `<rect x="60" y="10" width="200" height="150" fill="${SU}" opacity=".85"/>${KAP(60, 0, 200, 160)}
      <line id="p2ip" x1="160" y1="0" x2="160" y2="30" stroke="#64748b" stroke-width="1.5"/>
      <rect id="p2t" x="140" y="30" width="40" height="26" rx="6" fill="#78716c"/>
      ${OK('p2u', '#7c3aed')}${OK('p2a', '#7c3aed')}${OK('p2f', FK)}${T('p2n', 275, 40, '', '#16181D', 12)}${T('p2m', 275, 64, '', FK, 12)}`, false) +
    N(1, 170, 0, 'I ✓ Batan hacim aynı: kaldırma kuvveti değişmez.', 'batan') +
    N(2, 170, 1, 'II ✓ Derinlik arttıkça sıvı basıncı artar.', 'derinlik') +
    N(3, 170, 2, 'III ✗ yanlış: Kaldırma kuvveti derinliğe bağlı değil.', 'derinliğe') + TZ(4, 170, 3, '"Derinde kaldırma kuvveti artar" sanmak') +
    KUTU(2, 5) + CV(9, 170, 4, 'C'),
   init: kur(2, 'C'),
   steps: [{d: 3.6, o: [], f: s => { const k = ease(prog(s, 0.4, 2.6)), y = lerp(30, 110, k);
       at('p2t', 'y', y); at('p2ip', 'y2', y);
       // üst yüzeye aşağı, alt yüzeye yukarı basınç kuvveti: ikisi de derinlikle artar, farkları (kaldırma kuvveti) sabit
       const ust = 8 + 0.25 * (y - 10), alt = ust + 14;
       arr('p2u', 150, y - ust, 150, y, 1, ''); arr('p2a', 150, y + 26 + alt, 150, y + 26, 1, '');
       arr('p2f', 200, y + 13, 200, y + 13 - 14, 1, 'Fk', 14, 4);
       $('p2n').textContent = k > 0.95 ? 'Basınç kuvvetleri arttı' : 'Mor: basınç kuvvetleri'; $('p2m').textContent = 'Fark (Fk): hep aynı'; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(2, 'C')},

  // 4 · dinamometre: kaldırma kuvveti = havadaki − sıvıdaki okuma ----------------------------------------
  {konu: 'Dinamometre',
   html: `<span class="qt">Havada dinamometreye asıldığında 30 N gösteren bir cisim, dinamometreye asılıyken suya tamamen batırıldığında dinamometre 20 N gösteriyor.<br>
     Buna göre, cisme etki eden kaldırma kuvveti kaç N'dir?</span>` + SK(3, ['10', '20', '30', '40', '50'], 1) +
    SCENE(300, 170, `<line x1="80" y1="0" x2="200" y2="0" stroke="#475569" stroke-width="4"/>
      <rect x="125" y="4" width="30" height="46" rx="5" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>${T('p3d', 128, 32, '30 N', '#16181D', 11)}
      ${DUZ(140, 50, 140, 70, '#64748b', 1.5)}<rect x="122" y="70" width="36" height="36" rx="4" fill="#a16207" stroke="#713f12" stroke-width="2"/>
      <g id="p3k"><rect x="60" y="80" width="160" height="80" fill="${SU}" opacity=".85"/>${KAP(60, 60, 160, 100)}</g>
      ${OK('p3g', AG)}${OK('p3f', FK)}${T('p3t', 240, 40, '', '#16181D', 12)}`, false) +
    N(1, 170, 0, 'Kaldırma kuvveti = havadaki − sudaki okuma', 'havadaki') +
    N(2, 170, 1, 'Kaldırma kuvveti: 30 N − 20 N = 10 N', 'çıkarınca') +
    N(3, 170, 2, 'Cismin ağırlığı değişmez, hep 30 N.', 'değişmez') + TZ(4, 170, 3, '"Kaldırma kuvveti 20 N" sanmak') +
    KUTU(3, 5) + CV(9, 170, 4, 'A'),
   init: kur(3, 'A'),
   steps: [{d: 3.6, o: [], f: s => { const k = ease(prog(s, 0.3, 1.6)); at('p3k', 'transform', `translate(0 ${90 * (1 - k)})`);
       $('p3d').textContent = k > 0.95 ? '20 N' : '30 N';
       arr('p3g', 190, 88, 190, 88 + 45, 1, 'G = 30 N', 52, 4); arr('p3f', 100, 100, 100, 100 - 15 * prog(s, 1.6, 2.2), s > 1.6 ? 1 : 0, 'Fk', -24, 4);
       $('p3t').textContent = k > 0.95 ? 'Dinamometre: 20 N' : 'Havada: 30 N'; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(3, 'A')},

  // 5 · hesap: Fk = V · d · g -----------------------------------------------------------------------
  {konu: 'Kaldırma Kuvveti Hesabı',
   html: `<span class="qt">Hacmi 500 cm³ olan bir cisim, özkütlesi 1 g/cm³ olan suya tamamen batırılıyor. (g = 10 N/kg)<br>
     Buna göre, cisme etki eden kaldırma kuvveti kaç N'dir?</span>` + SK(4, ['0,5', '5', '50', '500', '5000'], 1) +
    SCENE(300, 150, `<rect x="80" y="40" width="200" height="100" fill="${SU}" opacity=".85"/>${KAP(80, 20, 200, 120)}
      <rect id="p4c" x="160" y="-40" width="40" height="40" rx="4" fill="#64748b"/>${OK('p4f', FK)}${T('p4t', 296, 70, '', FK, 13)}`, false) +
    N(1, 150, 0, 'Kaldırma kuvveti: Fk = V(batan) · d(sıvı) · g', 'batan') +
    N(2, 150, 1, 'Yer değiştiren su: 500 cm³ · 1 g/cm³ = 500 g = 0,5 kg', 'yer') +
    N(3, 150, 2, 'Fk = 0,5 kg · 10 N/kg = 5 N', 'sıfır') + TZ(4, 150, 3, '"Cismin kendi özkütlesi kullanılır" sanmak') +
    KUTU(4, 5) + CV(9, 150, 4, 'B'),
   init: kur(4, 'B'),
   steps: [{d: 3.6, o: [], f: s => { const k = ease(prog(s, 0.2, 1.6)), y = lerp(-40, 80, k); at('p4c', 'y', y);
       const f = prog(s, 0.9, 1.6); arr('p4f', 180, y + 20, 180, y + 20 - 34 * f, f > 0.05 ? 1 : 0, '');
       $('p4t').textContent = s > 1.8 ? 'Fk = 5 N' : ''; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(4, 'B')},

  // 6 · ★ yüzen buz eriyince su seviyesi değişmez ----------------------------------------------------
  {konu: 'Eriyen Buz',
   html: `<span class="qt">Ağzına kadar su dolu bir bardakta yüzen buz tamamen eriyor.<br>Buna göre,<br>
     I. Bardaktaki su seviyesi değişmez.<br>II. Buzun suyun içinde kalan hacmi, buzun tüm hacmine eşittir.<br>III. Buz eriyince bardaktan su taşar.<br>
     yargılarından hangileri doğrudur?</span>` + SK(5, S1, 1) +
    SCENE(300, 165, `<rect x="110" y="40" width="160" height="110" fill="${SU}" opacity=".85"/>${KAP(110, 30, 160, 120)}
      <line x1="96" y1="40" x2="284" y2="40" stroke="${PLUS}" stroke-width="2" stroke-dasharray="6 4"/>${T('', 288, 44, 'Seviye', PLUS, 12)}
      <rect id="p5b" x="160" y="32" width="56" height="50" rx="5" fill="#f0f9ff" stroke="#7dd3fc" stroke-width="2" opacity=".95"/>
      ${T('p5t', 120, 162, '', '#16181D', 12)}`, false) +
    N(1, 165, 0, 'I ✓ Eriyen buz, batan hacmi kadar su olur.', 'eriyen') +
    N(2, 165, 1, 'II ✗ yanlış: Buzun bir kısmı suyun dışındadır.', 'dışında') +
    N(3, 165, 2, 'III ✗ yanlış: Seviye değişmez, su taşmaz.', 'taşmaz') + TZ(4, 165, 3, '"Buz eriyince su taşar" sanmak') +
    KUTU(5, 5) + CV(9, 165, 4, 'A'),
   init: kur(5, 'A'),
   steps: [{d: 3.6, o: [], f: s => { const k = ease(prog(s, 0.6, 3.0)), w = 56 * (1 - k), h = 50 * (1 - k);
       // yüzen buz: hacminin ~%90'ı suyun içinde (üstü 5 birim dışarıda); eridikçe küçülür, seviye sabit
       at('p5b', 'width', w); at('p5b', 'height', h); at('p5b', 'x', 188 - w / 2); at('p5b', 'y', 40 - h * 0.1); at('p5b', 'opacity', k > 0.97 ? 0 : 0.95);
       $('p5t').textContent = s > 3.0 ? 'Buz eridi: seviye aynı' : 'Buz yüzüyor'; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(5, 'A')},

  // 7 · nehirden denize: kaldırma kuvveti değişmez, batan hacim azalır --------------------------------------
  {konu: 'Tatlı Su ve Deniz Suyu',
   html: `<span class="qt">Nehirde yüzen bir gemi, yükü değişmeden denize geçiyor. (Deniz suyunun özkütlesi tatlı sudan büyüktür.)<br>Buna göre,<br>
     I. Gemiye etki eden kaldırma kuvveti değişmez.<br>II. Geminin suya batan hacmi azalır.<br>III. Denizde gemiye etki eden kaldırma kuvveti artar.<br>
     yargılarından hangileri doğrudur?</span>` + SK(6, S5, 1) +
    SCENE(300, 150, `<rect id="p6s" x="20" y="80" width="400" height="66" fill="#bae6fd"/>
      <g id="p6g"><path d="M130 50 H310 L285 95 H155Z" fill="#475569"/><rect x="190" y="28" width="60" height="22" fill="#e2e8f0" stroke="#475569" stroke-width="2"/></g>
      ${OK('p6f', FK)}${OK('p6w', AG)}${T('p6t', 30, 142, '', '#0c4a6e', 13)}`, false) +
    N(1, 150, 0, 'I ✓ Yüzen gemide Fk = ağırlık, değişmez.', 'değişmez') +
    N(2, 150, 1, 'II ✓ Deniz suyu yoğun: batan hacim azalır.', 'yoğun') +
    N(3, 150, 2, 'III ✗ yanlış: Kaldırma kuvveti artmaz.', 'artmaz') + TZ(4, 150, 3, '"Denizde kaldırma kuvveti artar" sanmak') +
    KUTU(6, 5) + CV(9, 150, 4, 'B'),
   init: kur(6, 'B'),
   steps: [{d: 3.6, o: [], f: s => { const k = ease(prog(s, 1.0, 2.2)); at('p6s', 'fill', k > 0.5 ? '#0ea5e9' : '#bae6fd');
       at('p6g', 'transform', `translate(0 ${-8 * k})`);
       arr('p6f', 205, 95 - 8 * k, 205, 95 - 8 * k - 36, 1, 'Fk', 14, 4); arr('p6w', 235, 60 - 8 * k, 235, 60 - 8 * k + 36, 1, 'G', 12, 4);
       $('p6t').textContent = k > 0.5 ? 'Deniz suyu: gemi biraz yükseldi' : 'Tatlı su (nehir)'; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(6, 'B')},

  // 8 · denizaltı: askıda Fk = G; tanka su alınca G artar; tam batmışken Fk derinlikle değişmez -------------
  {konu: 'Denizaltı',
   html: `<span class="qt">Bir denizaltı, tanklarına su alarak batar, su boşaltarak yükselir.<br>Buna göre,<br>
     I. Denizaltı askıda kalırken kaldırma kuvveti ağırlığına eşittir.<br>II. Tanklara su alınınca denizaltının ağırlığı artar.<br>III. Tamamen batmış denizaltı derine indikçe kaldırma kuvveti değişmez.<br>
     yargılarından hangileri doğrudur?</span>` + SK(7, S2, 1) +
    SCENE(300, 160, `<rect x="20" y="10" width="400" height="146" fill="${DENIZ}" opacity=".7"/>
      <g id="p7d"><rect x="-60" y="-16" width="120" height="32" rx="16" fill="#334155"/><rect x="-14" y="-28" width="26" height="14" rx="3" fill="#334155"/>
        <rect x="-40" y="-6" width="80" height="12" rx="4" fill="#e2e8f0"/><rect id="p7su" x="-40" y="6" width="80" height="0" fill="${SUK}"/></g>
      ${OK('p7f', FK)}${OK('p7w', AG)}${T('p7t', 30, 152, '', '#0c4a6e', 12)}`, false) +
    N(1, 160, 0, 'I ✓ Askıda: kaldırma kuvveti = ağırlık', 'askıda') +
    N(2, 160, 1, 'II ✓ Tanka su alınca ağırlık artar, batar.', 'tanka') +
    N(3, 160, 2, 'III ✓ Batan hacim aynı: Fk değişmez.', 'batan') + TZ(4, 160, 3, '"Su alınca kaldırma kuvveti artar" sanmak') +
    KUTU(7, 5) + CV(9, 160, 4, 'E'),
   init: kur(7, 'E'),
   steps: [{d: 3.6, o: [], f: s => { const t = ease(prog(s, 0.8, 1.6)), y = 50 + 60 * ease(prog(s, 1.6, 3.2));
       at('p7d', 'transform', `translate(200 ${y})`); at('p7su', 'y', 6 - 12 * t); at('p7su', 'height', 12 * t);
       arr('p7f', 150, y, 150, y - 30, 1, 'Fk', -26, 4); arr('p7w', 250, y, 250, y + 30 + 14 * t, 1, 'G', 12, 4);
       $('p7t').textContent = t < 0.05 ? 'Askıda: Fk = G' : 'Tank doldu: G > Fk, batıyor (Fk aynı)'; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(7, 'E')},

  // 9 · çelik gemi neden yüzer: ortalama özkütle küçük; yük artınca batan hacim artar ----------------------
  {konu: 'Gemiler Neden Yüzer',
   html: `<span class="qt">Çelikten yapılmış büyük bir gemi suda yüzüyor.<br>Buna göre,<br>
     I. Gemiye etki eden kaldırma kuvveti, geminin ağırlığına eşittir.<br>II. Çelik sudan hafif olduğu için gemi yüzer.<br>III. Gemiye yük konunca suya batan hacmi artar.<br>
     yargılarından hangileri doğrudur?</span>` + SK(8, S5, 1) +
    SCENE(300, 150, `<rect x="20" y="80" width="400" height="66" fill="${DENIZ}" opacity=".8"/>
      <g id="p8g"><path d="M110 50 H330 L300 100 H140Z" fill="#475569"/><path d="M130 56 H310 L288 94 H152Z" fill="#cbd5e1" opacity=".5"/>
        ${[0, 1, 2].map(j => `<rect id="p8y${j}" x="${160 + j * 44}" y="-30" width="36" height="24" fill="#a16207" stroke="#713f12" stroke-width="1.5"/>`).join('')}</g>
      ${OK('p8f', FK)}${OK('p8w', AG)}${T('p8t', 30, 142, 'İçi boş: ortalama özkütle küçük', '#0c4a6e', 12)}`, false) +
    N(1, 150, 0, 'I ✓ Yüzen cisimde kaldırma kuvveti = ağırlık', 'yüzen') +
    N(2, 150, 1, 'II ✗ yanlış: Gemi, içi boş olduğu için yüzer.', 'içi') +
    N(3, 150, 2, 'III ✓ Yük artınca batan hacim artar.', 'yük') + TZ(4, 150, 3, '"Çelik sudan hafiftir" sanmak') +
    KUTU(8, 5) + CV(9, 150, 4, 'C'),
   init: kur(8, 'C'),
   steps: [{d: 3.6, o: [], f: s => { let n = 0;
       for (let j = 0; j < 3; j++) { const k = ease(prog(s, 0.8 + j * 0.5, 1.2 + j * 0.5)); n += k; at('p8y' + j, 'y', lerp(-30, 26, k)); }
       const d = 4 * n; at('p8g', 'transform', `translate(0 ${d})`);
       const L = 30 + 5 * n; arr('p8f', 200, 100 + d, 200, 100 + d - L, 1, 'Fk', 14, 4); arr('p8w', 250, 70 + d, 250, 70 + d + L, 1, 'G', 12, 4); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(8, 'C')},

  // 10 · balon: gazlarda da kaldırma kuvveti var ---------------------------------------------------
  {konu: 'Gazlarda Kaldırma Kuvveti',
   html: `<span class="qt">Helyum dolu bir balon havada yükseliyor.<br>Buna göre,<br>
     I. Havada da kaldırma kuvveti vardır.<br>II. Balona etki eden kaldırma kuvveti, balonun ağırlığından büyüktür.<br>III. Kaldırma kuvveti yalnız sıvılarda oluşur.<br>
     yargılarından hangileri doğrudur?</span>` + SK(9, S6, 1) +
    SCENE(300, 160, `<g id="p9b"><ellipse cx="0" cy="0" rx="30" ry="36" fill="#f472b6" stroke="#be185d" stroke-width="2"/><path d="M-5 35 L5 35 L0 42Z" fill="#be185d"/>
        <path d="M0 42 q6 14 0 28 q-6 14 0 28" fill="none" stroke="#64748b" stroke-width="1.5"/></g>
      ${OK('p9f', FK)}${OK('p9w', AG)}${T('', 290, 40, 'Fk > G', FK, 15)}${T('', 280, 64, 'balon yükselir', '#16181D', 12)}`, false) +
    N(1, 160, 0, 'I ✓ Gazlar da kaldırma kuvveti uygular.', 'gazlar') +
    N(2, 160, 1, 'II ✓ Fk ağırlıktan büyük: balon yükselir.', 'büyük') +
    N(3, 160, 2, 'III ✗ yanlış: Tüm akışkanlarda oluşur.', 'akışkanlarda') + TZ(4, 160, 3, '"Kaldırma kuvveti yalnız sıvıda olur" sanmak') +
    KUTU(9, 5) + CV(9, 160, 4, 'D'),
   init: kur(9, 'D'),
   steps: [{d: 3.6, o: [], f: s => { const y = lerp(110, 50, ease(prog(s, 0.4, 3.2)));
       at('p9b', 'transform', `translate(170 ${y})`);
       arr('p9f', 150, y, 150, y - 40, 1, 'Fk', -26, 4); arr('p9w', 190, y, 190, y + 20, 1, 'G', 12, 4); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(9, 'D')},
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
  KONU.hook.html = KONU.hook.html.replace('10 TUZAK · <b>10 SORU</b>', `<b>${no}. BÖLÜM</b> · ${no === 1 ? 'SIVILARDA' : 'YÜZME VE BATMA'}`);
  const f0 = KONU.hook.f;
  KONU.hook.f = t => { f0(t);                                                   // girişte bölüm yazısı baştan görünür; bu bölümün kartları öne çıkar
    const al = prog(t, 0.8, 1.3); st('hkAlt', {opacity: al, transform: `scale(${0.8 + 0.2 * ease(al)})`});
    for (let i = 0; i < 10; i++) if (i < ilk || i >= ilk + 5) $('hkk' + i).style.opacity *= 0.35; };
  KONU.P.forEach((p, i) => { p.konu = '★'.repeat(5 - (i % 5)) + ' ' + p.konu; });   // çarpıcılık: her bölümde 5 yıldızdan 1 yıldıza
  if (b === '1') { KONU.P = KONU.P.slice(0, 5); M.puanYok = true; M.bosYazi = 'Devamı 2. bölümde ➜'; M.bitti = '5 TUZAK ÇÖZÜLDÜ';
    M.sonraki = '2. bölüm · Yüzme, Batma ve Gazlar'; M.outroSure = 3.5; M.kapakAlt = 'Tuzak 1–5'; M.baslik = M.unite = 'Sıvılarda Kaldırma Kuvveti'; M.hookBaslik = '<span style="font-size:60px">SIVILARDA KALDIRMA KUVVETİ</span>'; }
  else { KONU.P = KONU.P.slice(5); M.ilk = 5; M.kapakAlt = 'Tuzak 6–10'; M.baslik = M.unite = 'Yüzme, Batma ve Gazlar'; M.hookBaslik = '<span style="font-size:66px">YÜZME, BATMA VE GAZLAR</span>'; }   // giriş konuşması 1. bölümle aynı
})();
