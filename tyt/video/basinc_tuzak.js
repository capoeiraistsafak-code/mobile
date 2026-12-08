// TYT · Basınç · TUZAK SORULAR (test kağıdı motoru: test_motor.js) · 10 tuzak soru, MEB TYT formatı, 2 bölüm × 5 soru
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

window.KONU = {
  meta: {satir: 690, sinif: 'TYT', ust1: '3 DAKİKADA TYT', ust2: 'TYT FİZİK', baslik: 'Basınç', unite: 'Basınç', kazanim: 'TYT',
    kalemMin: 0.4, sayfa: 5, sutun: 3, tur: 'TUZAK SORULAR', adim: 'TUZAK', bitti: '10 TUZAK ÇÖZÜLDÜ', kagitAlt: 'TYT TUZAK SORULARI',
    kapakAlt: '10 tuzak soru · animasyonlu çözüm', sonraki: 'Kaldırma Kuvveti', kanca: 'TYT\'de bu TUZAKLARA düşme!',
    hookBaslik: 'BASINÇ', introSure: 8.2},
  P: [
  // 1 · katı basıncı: taban alanı küçülünce basınç artar, basınç kuvveti (ağırlık) değişmez -------------------
  {konu: 'Katı Basıncı',
   html: `<span class="qt">Ağırlığı G olan dikdörtgenler prizması biçimindeki bir tuğla, yatay zemine önce en geniş yüzeyi, sonra en dar yüzeyi üzerine konuyor.<br>Buna göre,<br>
     I. Tuğlanın zemine uyguladığı basınç kuvveti değişmez.<br>II. Tuğlanın zemine uyguladığı basınç artar.<br>III. Tuğlanın ağırlığı azalır.<br>
     yargılarından hangileri doğrudur?</span>` + SK(0, S5, 1) +
    SCENE(300, 160, `<rect x="20" y="140" width="400" height="18" fill="#e7e5e4"/>${DUZ(20, 140, 420, 140, '#78716c', 3)}
      <rect id="p0z" x="0" y="141" width="0" height="8" fill="${PLUS}" opacity="0"/>
      <g id="p0t"><rect x="-65" y="-14" width="130" height="28" rx="3" fill="#ea580c" stroke="#9a3412" stroke-width="2.5"/>
        <line x1="-65" y1="0" x2="65" y2="0" stroke="#9a3412" stroke-width="1.2" opacity=".6"/></g>
      ${OK('p0G', '#1D3FB8')}${T('p0n', 240, 40, '', '#16181D', 13)}${T('p0g', 240, 64, '', '#1D3FB8', 13)}`, false) +
    N(1, 160, 0, 'I ✓ Basınç kuvveti = Ağırlık (G), değişmez.', 'kuvveti') +
    N(2, 160, 1, 'II ✓ Taban alanı küçülünce basınç artar.', 'küçülünce') +
    N(3, 160, 2, 'III ✗ yanlış: Ağırlık konuma bağlı değildir.', 'konuma') + TZ(4, 160, 3, '"Dik tuğla daha büyük kuvvet uygular" sanmak') +
    KUTU(0, 5) + CV(9, 160, 4, 'B'),
   init: kur(0, 'B'),
   steps: [{d: 3.6, o: [], f: s => { const r = ease(prog(s, 1.0, 2.0)), cy = lerp(126, 75, r);
       at('p0t', 'transform', `translate(140 ${cy}) rotate(${90 * r})`);
       const dik = r > 0.5; at('p0z', 'x', dik ? 126 : 75); at('p0z', 'width', dik ? 28 : 130);
       at('p0z', 'opacity', s > 0.3 && (r < 0.05 || r > 0.95) ? (dik ? 0.9 : 0.3) : 0);
       arr('p0G', 140, cy, 140, cy + 44, s > 0.2 ? 1 : 0, 'G', 14, 4);
       $('p0n').textContent = s < 1.0 ? 'Geniş yüzey: basınç küçük' : (r > 0.95 ? 'Dar yüzey: basınç büyük' : '');
       $('p0g').textContent = s > 0.2 && (r < 0.05 || r > 0.95) ? 'Basınç kuvveti: G (aynı)' : ''; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(0, 'B')},

  // 2 · kayak: alan büyür, basınç küçülür ----------------------------------------------------------
  {konu: 'Basınç ve Alan',
   html: `<span class="qt">Ağırlığı 600 N olan bir kayakçının ayakkabılarının kara değen toplam alanı 0,04 m², kayaklarının kara değen toplam alanı 0,3 m²'dir. Kayakların ağırlığı önemsizdir.<br>
     Buna göre, kayakçının kayaklarla kara uyguladığı basınç kaç Pa'dır?</span>` + SK(1, ['2000', '15000', '1800', '6000', '20000'], 1) +
    SCENE(300, 150, `<rect x="20" y="90" width="400" height="56" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/>${T('', 26, 140, 'Kar', '#64748b', 12)}
      <g id="p1a"><rect x="70" y="58" width="44" height="32" rx="6" fill="#334155"/>${T('', 54, 48, 'Ayakkabı', '#16181D', 12)}</g>
      <g id="p1k"><rect x="240" y="58" width="44" height="28" rx="6" fill="#334155"/><rect x="190" y="86" width="150" height="6" rx="3" fill="#2563eb"/>${T('', 240, 48, 'Kayak', '#16181D', 12)}</g>
      ${T('p1t1', 60, 128, '', PLUS, 13)}${T('p1t2', 200, 128, '', '#15803D', 13)}`, false) +
    N(1, 150, 0, 'Basınç = Ağırlık / Alan: P = G / A', 'basınç') +
    N(2, 150, 1, 'Kayakla: P = 600 N / 0,3 m² = 2000 Pa', 'kayakla') +
    N(3, 150, 2, 'Ayakkabıyla: 600 / 0,04 = 15000 Pa, kar çöker.', 'ayakkabıyla') + TZ(4, 150, 3, '"Kayakla da 15000 Pa olur" sanmak') +
    KUTU(1, 5) + CV(9, 150, 4, 'A'),
   init: kur(1, 'A'),
   steps: [{d: 3.6, o: [], f: s => { const b = ease(prog(s, 0.4, 1.8));
       at('p1a', 'transform', `translate(0 ${26 * b})`); at('p1k', 'transform', `translate(0 ${2 * b})`);
       $('p1t1').textContent = s > 1.8 ? 'Batar: 15000 Pa' : ''; $('p1t2').textContent = s > 2.2 ? 'Batmaz: 2000 Pa' : ''; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(1, 'A')},

  // 3 · sıvı basıncı kabın biçimine ve sıvı miktarına bağlı değil -------------------------------------
  {konu: 'Sıvı Basıncı',
   html: `<span class="qt">Taban alanları eşit, biçimleri farklı K, L ve M kaplarına aynı sıvı aynı h yüksekliğine kadar dolduruluyor.<br>Buna göre,<br>
     I. Kapların tabanlarındaki sıvı basınçları eşittir.<br>II. Sıvı miktarı en çok olan kabın tabanındaki basınç en büyüktür.<br>III. Tabandaki sıvı basıncı P = h · d · g ile bulunur.<br>
     yargılarından hangileri doğrudur?</span>` + SK(2, S5, 1) +
    SCENE(300, 160, `<defs><clipPath id="p2c0"><path d="M30 20 L130 20 L110 130 L50 130Z"/></clipPath><clipPath id="p2c1"><path d="M165 20 L225 20 L225 130 L165 130Z"/></clipPath>
        <clipPath id="p2c2"><path d="M290 20 L320 20 L320 60 L370 60 L370 130 L270 130 L270 60 L290 60Z"/></clipPath></defs>
      ${[0, 1, 2].map(j => `<rect id="p2s${j}" x="0" y="130" width="440" height="0" fill="${SU}" clip-path="url(#p2c${j})"/>`).join('')}
      <path d="M30 20 L50 130 L110 130 L130 20" fill="none" stroke="#475569" stroke-width="3"/>
      <path d="M165 20 L165 130 L225 130 L225 20" fill="none" stroke="#475569" stroke-width="3"/>
      <path d="M290 20 L290 60 L270 60 L270 130 L370 130 L370 60 L320 60 L320 20" fill="none" stroke="#475569" stroke-width="3"/>
      ${T('', 74, 150, 'K', '#16181D', 14)}${T('', 190, 150, 'L', '#16181D', 14)}${T('', 314, 150, 'M', '#16181D', 14)}
      <line id="p2h" x1="400" y1="130" x2="400" y2="130" stroke="${PLUS}" stroke-width="2.5"/>${T('p2hn', 408, 80, 'h', PLUS, 15, 'opacity="0"')}
      ${[80, 195, 320].map((x, j) => T('p2p' + j, x - 8, 124, 'P', '#1D3FB8', 14, 'opacity="0"')).join('')}`, false) +
    N(1, 160, 0, 'I ✓ Aynı derinlik, aynı sıvı: basınçlar eşit.', 'eşit') +
    N(2, 160, 1, 'II ✗ yanlış: Basınç sıvı miktarına bağlı değildir.', 'miktarına') +
    N(3, 160, 2, 'III ✓ Sıvı basıncı = derinlik · özkütle · g', 'özkütle') + TZ(4, 160, 3, '"Çok sıvı, büyük basınç" sanmak') +
    KUTU(2, 5) + CV(9, 160, 4, 'C'),
   init: kur(2, 'C'),
   steps: [{d: 3.6, o: [], f: s => { const k = ease(prog(s, 0.2, 1.8)), hh = 100 * k;
       for (let j = 0; j < 3; j++) { at('p2s' + j, 'y', 130 - hh); at('p2s' + j, 'height', hh); at('p2p' + j, 'opacity', prog(s, 2.4, 2.8)); }
       at('p2h', 'y2', 130 - hh); at('p2hn', 'opacity', prog(s, 1.8, 2.1)); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(2, 'C')},

  // 4 · sıvı basıncı derinlikle artar; en alttaki delikte çıkış hızı en büyük --------------------------
  {konu: 'Derinlik ve Basınç',
   html: `<span class="qt">Yan yüzeyinde farklı yüksekliklerde üç delik bulunan su dolu bir kaptan su fışkırıyor.<br>Buna göre,<br>
     I. En alttaki delikte sıvı basıncı en büyüktür.<br>II. Suyun delikten çıkış hızı en üstteki delikte en büyüktür.<br>III. Barajların duvarlarının tabanda kalın yapılmasının nedeni de budur.<br>
     yargılarından hangileri doğrudur?</span>` + SK(3, S6, 1) +
    SCENE(300, 160, `<rect x="60" y="20" width="110" height="130" fill="${SU}" opacity=".85"/>
      <path d="M60 10 V150 H170 V10" fill="none" stroke="#475569" stroke-width="3"/>
      ${[50, 85, 120].map((y, j) => `<circle cx="170" cy="${y}" r="3.5" fill="#fff" stroke="#475569" stroke-width="1.5"/>${OK('p3v' + j, SUK)}`).join('')}
      <path d="M300 150 L330 40 L360 40 L410 150Z" fill="#d6d3d1" stroke="#78716c" stroke-width="2.5"/>${T('', 318, 34, 'Baraj', '#16181D', 12)}
      ${T('', 64, 158, 'Derinlik arttıkça basınç artar', '#16181D', 11)}`, false) +
    N(1, 160, 0, 'I ✓ En derindeki delikte basınç en büyük.', 'derindeki') +
    N(2, 160, 1, 'II ✗ yanlış: En hızlı su en alttaki delikten çıkar.', 'hızlı') +
    N(3, 160, 2, 'III ✓ Baraj duvarı derinde kalın yapılır.', 'baraj') + TZ(4, 160, 3, '"Üstteki delikte basınç büyük" sanmak') +
    KUTU(3, 5) + CV(9, 160, 4, 'E'),
   init: kur(3, 'E'),
   steps: [{d: 3.6, o: [], f: s => { [50, 85, 120].forEach((y, j) => { const derin = y - 20, L = 4.6 * Math.sqrt(derin) * ease(prog(s, 0.3 + 0.4 * j, 1.0 + 0.4 * j));
         arr('p3v' + j, 176, y, 176 + L, y, L > 2 ? 1 : 0, j === 2 ? 'en hızlı' : '', L / 2 + 34, 5); }); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(3, 'E')},

  // 5 · Pascal: sıvı basıncı iletir, kuvvet alanla büyür ----------------------------------------------
  {konu: 'Pascal İlkesi',
   html: `<span class="qt">Kesit alanları 10 cm² ve 200 cm² olan, pistonları aynı düzeyde bir su cenderesinde küçük pistona 50 N kuvvet uygulanıyor. Pistonların ağırlığı ve sürtünmeler önemsizdir.<br>
     Buna göre, büyük pistonda dengelenebilecek yük kaç N'dir?</span>` + SK(4, ['50', '100', '500', '1000', '2500'], 1) +
    SCENE(300, 160, `<path d="M70 20 V130 H330 V60" fill="none" stroke="#475569" stroke-width="3"/><path d="M100 20 V100 H230 V60" fill="none" stroke="#475569" stroke-width="3"/>
      <rect x="72" y="58" width="26" height="70" fill="${SU}"/><rect x="72" y="102" width="256" height="26" fill="${SU}"/><rect id="p4bs" x="232" y="58" width="96" height="44" fill="${SU}"/>
      <rect id="p4kp" x="70" y="50" width="30" height="8" fill="#334155"/><g id="p4bp"><rect x="230" y="50" width="100" height="8" fill="#334155"/>
        <rect x="250" y="20" width="60" height="30" rx="4" fill="#a16207"/>${T('', 262, 40, 'Yük', '#fff', 13)}</g>
      ${OK('p4F', PLUS)}${T('', 64, 150, '10 cm²', '#16181D', 12)}${T('', 256, 150, '200 cm²', '#16181D', 12)}`, false) +
    N(1, 160, 0, 'Pascal: Sıvı, basıncı her yöne aynen iletir.', 'pascal') +
    N(2, 160, 1, 'Basınç: 50 N / 10 cm² = 5 N/cm²', 'beş') +
    N(3, 160, 2, 'Yük: 5 N/cm² · 200 cm² = 1000 N', 'bin') + TZ(4, 160, 3, '"Sıvı, kuvveti aynen iletir" sanmak') +
    KUTU(4, 5) + CV(9, 160, 4, 'D'),
   init: kur(4, 'D'),
   steps: [{d: 3.6, o: [], f: s => { const k = ease(prog(s, 0.8, 2.4)), dy = 20 * k;      // küçük piston 20 birim iner, büyük 1 birim kalkar (hacim korunur)
       at('p4kp', 'y', 50 + dy); at('p4bp', 'transform', `translate(0 ${-dy / 20})`);
       arr('p4F', 85, 4, 85, 48 + dy, s > 0.3 ? 1 : 0, '50 N', -40, 0); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(4, 'D')},

  // 6 · açık hava basıncı: yükseklikle azalır; Torricelli'de cıva yüksekliği kesite bağlı değil ------------
  {konu: 'Açık Hava Basıncı',
   html: `<span class="qt">Açık hava basıncı ile ilgili,<br>
     I. Deniz seviyesinden yükseklere çıkıldıkça açık hava basıncı azalır.<br>II. Torricelli deneyinde cıva yüksekliği, borunun kesit alanına bağlıdır.<br>III. Deniz seviyesinde açık hava basıncı yaklaşık 76 cmHg'dir.<br>
     yargılarından hangileri doğrudur?</span>` + SK(5, S4, 1) +
    SCENE(300, 165, `<rect x="40" y="130" width="250" height="26" fill="${CIVA}" stroke="#475569" stroke-width="2.5"/>
      <rect id="p5c1" x="92" y="130" width="12" height="0" fill="${CIVA}"/><rect id="p5c2" x="192" y="130" width="34" height="0" fill="${CIVA}"/>
      <rect x="90" y="18" width="16" height="134" fill="none" stroke="#475569" stroke-width="2.5"/><rect x="190" y="18" width="38" height="134" fill="none" stroke="#475569" stroke-width="2.5"/>
      <line id="p5h" x1="250" y1="130" x2="250" y2="130" stroke="${PLUS}" stroke-width="2.5"/>${T('p5hn', 256, 80, '76 cm', PLUS, 13, 'opacity="0"')}
      ${T('', 36, 10, 'İnce ve kalın boru: aynı yükseklik', '#16181D', 11)}
      <path d="M320 150 L370 60 L420 150Z" fill="#a8a29e"/>${T('', 330, 52, 'Dağda', '#16181D', 11)}${T('p5d', 344, 140, '', '#1D3FB8', 11)}`, false) +
    N(1, 165, 0, 'I ✓ Yükseldikçe açık hava basıncı azalır.', 'yükseldikçe') +
    N(2, 165, 1, 'II ✗ yanlış: Cıva yüksekliği kesite bağlı değildir.', 'kesite') +
    N(3, 165, 2, 'III ✓ Deniz seviyesinde: 76 cmHg', 'deniz') + TZ(4, 165, 3, '"Kalın boruda cıva alçak kalır" sanmak') +
    KUTU(5, 5) + CV(9, 165, 4, 'C'),
   init: kur(5, 'C'),
   steps: [{d: 3.6, o: [], f: s => { const k = ease(prog(s, 0.3, 1.8)), h = 100 * k;
       at('p5c1', 'y', 130 - h); at('p5c1', 'height', h); at('p5c2', 'y', 130 - h); at('p5c2', 'height', h);
       at('p5h', 'y2', 130 - h); at('p5hn', 'opacity', prog(s, 1.8, 2.1)); $('p5d').textContent = s > 2.4 ? 'basınç az' : ''; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(5, 'C')},

  // 7 · basınç ve kaynama sıcaklığı -----------------------------------------------------------------
  {konu: 'Basınç ve Kaynama',
   html: `<span class="qt">Düdüklü tencerede yemekler daha çabuk pişer; yüksek bir dağın tepesinde ise su daha düşük sıcaklıkta kaynar.<br>Buna göre,<br>
     I. Basınç arttıkça suyun kaynama sıcaklığı artar.<br>II. Dağın tepesinde su 100 °C'den düşük sıcaklıkta kaynar.<br>III. Düdüklü tencerede su 100 °C'nin altında kaynar.<br>
     yargılarından hangileri doğrudur?</span>` + SK(6, S6, 1) +
    SCENE(300, 160, `<path d="M20 150 L110 40 L200 150Z" fill="#a8a29e"/><path d="M92 62 L110 40 L128 62Z" fill="#fff"/>
      <rect x="88" y="16" width="44" height="26" rx="4" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
      ${[0, 1, 2].map(j => `<circle id="p6a${j}" cx="${98 + j * 12}" cy="34" r="3" fill="#fff" stroke="${SUK}"/>`).join('')}
      ${T('p6t1', 40, 158, '', '#1D3FB8', 12)}
      <rect x="260" y="70" width="110" height="70" rx="10" fill="#64748b" stroke="#334155" stroke-width="2.5"/><rect x="250" y="62" width="130" height="10" rx="4" fill="#334155"/>
      <rect x="308" y="44" width="14" height="18" fill="#334155"/>${T('', 272, 110, 'Düdüklü', '#fff', 13)}
      <path id="p6b" d="M315 40 q-8 -10 0 -20 q8 -10 0 -20" fill="none" stroke="#94a3b8" stroke-width="3" opacity="0"/>
      ${T('p6t2', 240, 158, '', PLUS, 12)}`, false) +
    N(1, 160, 0, 'I ✓ Basınç artınca kaynama sıcaklığı artar.', 'artınca') +
    N(2, 160, 1, 'II ✓ Dağda basınç az: su 100 °C\'den aşağıda kaynar.', 'dağda') +
    N(3, 160, 2, 'III ✗ yanlış: Tencerede su 100 °C\'nin üstünde kaynar.', 'tencerede') + TZ(4, 160, 3, '"Su her yerde 100 °C\'de kaynar" sanmak') +
    KUTU(6, 5) + CV(9, 160, 4, 'D'),
   init: kur(6, 'D'),
   steps: [{d: 3.6, o: [], f: s => { for (let j = 0; j < 3; j++) { const u = ((s * 1.4 + j * 0.33) % 1); at('p6a' + j, 'cy', 38 - 14 * u); at('p6a' + j, 'opacity', s > 0.4 ? 1 - u : 0); }
       $('p6t1').textContent = s > 0.8 ? 'Tepede: 100 °C\'den düşük' : '';
       at('p6b', 'opacity', s > 1.6 ? 0.5 + 0.5 * Math.sin(s * 12) : 0); $('p6t2').textContent = s > 1.8 ? 'İçeride: 100 °C\'den yüksek' : ''; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(6, 'D')},

  // 8 · pipet: sıvıyı açık hava basıncı iter ------------------------------------------------------
  {konu: 'Pipetle İçmek',
   html: `<span class="qt">Bardaktaki meyve suyu pipetle içiliyor.<br>Buna göre,<br>
     I. Pipetin içindeki hava basıncı azalır.<br>II. Meyve suyunu pipete, açık hava basıncı iter.<br>III. Meyve suyunu pipete, ağzın uyguladığı emme kuvveti çeker.<br>
     yargılarından hangileri doğrudur?</span>` + SK(7, S5, 1) +
    SCENE(300, 160, `<path d="M140 40 L150 150 L250 150 L260 40" fill="none" stroke="#475569" stroke-width="3"/>
      <path d="M144 80 L256 80 L250 148 L150 148Z" fill="#fdba74"/>
      <rect x="212" y="10" width="12" height="136" fill="none" stroke="#475569" stroke-width="2.5"/>
      <rect id="p7s" x="214" y="80" width="8" height="0" fill="#fdba74"/>
      ${[0, 1, 2].map(j => OK('p7o' + j, PLUS)).join('')}
      ${T('p7a', 280, 30, '', '#1D3FB8', 12)}${T('p7b', 280, 70, '', PLUS, 12)}`, false) +
    N(1, 160, 0, 'I ✓ Emince pipetteki hava basıncı azalır.', 'emince') +
    N(2, 160, 1, 'II ✓ Sıvıyı dışarıdaki açık hava basıncı iter.', 'dışarıdaki') +
    N(3, 160, 2, 'III ✗ yanlış: Ağız sıvıyı çekmez.', 'ağız') + TZ(4, 160, 3, '"Sıvıyı ağız çeker" sanmak') +
    KUTU(7, 5) + CV(9, 160, 4, 'B'),
   init: kur(7, 'B'),
   steps: [{d: 3.6, o: [], f: s => { const k = ease(prog(s, 1.0, 2.6)), h = 70 * k;
       at('p7s', 'y', 80 - h); at('p7s', 'height', h);
       [160, 185, 240].forEach((x, j) => arr('p7o' + j, x, 50, x, 76, s > 0.6 ? 1 : 0, ''));
       $('p7a').textContent = s > 0.5 ? 'Pipette basınç azalır' : ''; $('p7b').textContent = s > 0.7 ? '↓ Açık hava basıncı iter' : ''; }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(7, 'B')},

  // 9 · kapalı kaptaki gaz: sıcaklık sabitken hacim yarıya → basınç 2 katı; molekül sayısı değişmez ---------
  {konu: 'Gaz Basıncı',
   html: `<span class="qt">Pistonlu kapalı bir kaptaki gazın sıcaklığı sabitken piston itilerek gazın hacmi yarıya indiriliyor.<br>Buna göre,<br>
     I. Gazın basıncı iki katına çıkar.<br>II. Kaptaki gaz moleküllerinin sayısı artar.<br>III. Gaz, kabın bütün iç yüzeylerine basınç uygular.<br>
     yargılarından hangileri doğrudur?</span>` + SK(8, S1, 1) +
    SCENE(300, 150, `<path d="M40 30 H380 M40 130 H380 M40 30 V130" fill="none" stroke="#475569" stroke-width="3"/>
      <rect id="p8p" x="360" y="32" width="14" height="96" fill="#334155"/><rect id="p8r" x="374" y="76" width="60" height="8" fill="#334155"/>
      ${Array.from({length: 10}, (_, j) => DOT2('p8m' + j, 0, 0, 5, '#2563eb')).join('')}
      ${T('p8t', 60, 148, '', '#16181D', 13)}`, false) +
    N(1, 150, 0, 'I ✓ Hacim yarıya inince basınç 2 katına çıkar.', 'yarıya') +
    N(2, 150, 1, 'II ✗ yanlış: Molekül sayısı değişmez.', 'molekül') +
    N(3, 150, 2, 'III ✓ Gaz her yüzeye basınç uygular.', 'yüzeye') + TZ(4, 150, 3, '"Sıkışınca molekül sayısı artar" sanmak') +
    KUTU(8, 5) + CV(9, 150, 4, 'D'),
   init: kur(8, 'D'),
   steps: [{d: 3.6, o: [], f: s => { const k = ease(prog(s, 1.0, 2.2)), px = lerp(360, 200, k), W = px - 48;
       at('p8p', 'x', px); at('p8r', 'x', px + 14);
       for (let j = 0; j < 10; j++) { const fx = (Math.sin(s * (2.1 + j * 0.37) + j * 1.9) + 1) / 2, fy = (Math.cos(s * (1.7 + j * 0.29) + j * 2.7) + 1) / 2;
         at('p8m' + j, 'cx', 46 + fx * W); at('p8m' + j, 'cy', 38 + fy * 84); }
       $('p8t').textContent = k < 0.05 ? 'Hacim V · Basınç P · 10 molekül' : (k > 0.95 ? 'Hacim V/2 · Basınç 2P · 10 molekül' : ''); }},
     ...ADIM([[1, 2], [3, 4], [5, 6, 7, 8, 9]])],
   late: () => kutuIsik(8, 'D')},

  // 10 · akışkanlarda hız arttıkça basınç azalır ----------------------------------------------------
  {konu: 'Akışkanlarda Hız ve Basınç',
   html: `<span class="qt">Paralel tutulan iki kağıt şeridin arasına hızla üflendiğinde kağıtlar birbirine yaklaşıyor.<br>Buna göre,<br>
     I. Havanın hızlı aktığı yerde basınç azalır.<br>II. Kağıtları, dış taraftaki daha büyük hava basıncı birbirine doğru iter.<br>III. Fırtınada çatıların uçması da bu olayla açıklanır.<br>
     yargılarından hangileri doğrudur?</span>` + SK(9, S2, 1) +
    SCENE(300, 150, `<line x1="150" y1="10" x2="290" y2="10" stroke="#475569" stroke-width="4"/>
      <path id="p9k1" d="M190 10 Q190 75 190 140" fill="none" stroke="#f59e0b" stroke-width="5"/><path id="p9k2" d="M250 10 Q250 75 250 140" fill="none" stroke="#f59e0b" stroke-width="5"/>
      ${[0, 1, 2].map(j => OK('p9h' + j, '#0ea5e9')).join('')}${OK('p9d1', PLUS)}${OK('p9d2', PLUS)}
      ${T('p9a', 168, 148, '', '#0369a1', 12)}`, false) +
    N(1, 150, 0, 'I ✓ Hava hızlanınca basınç azalır.', 'hızlanınca') +
    N(2, 150, 1, 'II ✓ Dıştaki büyük basınç kağıtları iter.', 'dıştaki') +
    N(3, 150, 2, 'III ✓ Çatının üstünde hızlı rüzgâr: basınç az.', 'çatının') + TZ(4, 150, 3, '"Üflenen hava kağıtları ayırır" sanmak') +
    KUTU(9, 5) + CV(9, 150, 4, 'E'),
   init: kur(9, 'E'),
   steps: [{d: 3.6, o: [], f: s => { const k = ease(prog(s, 0.8, 1.8)), b = 14 * k;
       at('p9k1', 'd', `M190 10 Q${190 + 2 * b} 75 190 140`); at('p9k2', 'd', `M250 10 Q${250 - 2 * b} 75 250 140`);
       for (let j = 0; j < 3; j++) { const u = ((s * 1.2 + j / 3) % 1); arr('p9h' + j, 220, 150 - 120 * u, 220, 120 - 120 * u, s > 0.3 ? 1 : 0, ''); }
       arr('p9d1', 140, 80, 140 + 30 * k + 6, 80, k > 0.1 ? 1 : 0, ''); arr('p9d2', 300, 80, 300 - 30 * k - 6, 80, k > 0.1 ? 1 : 0, '');
       $('p9a').textContent = s > 0.6 ? 'Hızlı hava: basınç az' : ''; }},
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
  KONU.hook.html = KONU.hook.html.replace('10 TUZAK · <b>10 SORU</b>', `<b>${no}. BÖLÜM</b> · ${no === 1 ? 'KATI VE SIVI' : 'GAZ VE AÇIK HAVA'}`);
  const f0 = KONU.hook.f;
  KONU.hook.f = t => { f0(t);                                                   // girişte bölüm yazısı baştan görünür; bu bölümün kartları öne çıkar
    const al = prog(t, 0.8, 1.3); st('hkAlt', {opacity: al, transform: `scale(${0.8 + 0.2 * ease(al)})`});
    for (let i = 0; i < 10; i++) if (i < ilk || i >= ilk + 5) $('hkk' + i).style.opacity *= 0.35; };
  if (b === '1') { KONU.P = KONU.P.slice(0, 5); M.puanYok = true; M.bosYazi = 'Devamı 2. bölümde ➜'; M.bitti = '5 TUZAK ÇÖZÜLDÜ';
    M.sonraki = '2. bölüm · Gaz ve Açık Hava Basıncı'; M.outroSure = 3.5; M.kapakAlt = 'Tuzak 1–5'; M.baslik = M.unite = 'Katı ve Sıvı Basıncı'; M.hookBaslik = '<span style="font-size:72px">KATI VE SIVI BASINCI</span>'; }
  else { KONU.P = KONU.P.slice(5); M.ilk = 5; M.kapakAlt = 'Tuzak 6–10'; M.baslik = M.unite = 'Gaz ve Açık Hava Basıncı'; M.hookBaslik = '<span style="font-size:60px">GAZ VE AÇIK HAVA BASINCI</span>'; }   // giriş konuşması 1. bölümle aynı
})();
