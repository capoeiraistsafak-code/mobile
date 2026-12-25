'use strict';
// 3B modeller: hepsi basit cisimlerden kurulur, dosya indirilmez. Her model yarıçapı 1 olan daireye sığar.
const KURE = new THREE.SphereGeometry(1, 20, 14), KONI = new THREE.ConeGeometry(1, 1, 20), SILI = new THREE.CylinderGeometry(1, 1, 1, 22), KUTU = new THREE.BoxGeometry(1, 1, 1);
const YR = { siyah: '#26202b', beyaz: '#ffffff', pembe: '#ff9fb8' };
function P(g, geo, renk, p, s = 1, r = [0, 0, 0], ek) { const m = new THREE.Mesh(geo, mat(renk, { roughness: .6, ...ek })); m.position.set(...p); typeof s === 'number' ? m.scale.setScalar(s) : m.scale.set(...s); m.rotation.set(...r); m.castShadow = true; g.add(m); return m; }
function boru(g, noktalar, r, renk, ek) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map(p => V3(...p))), 18, r, 8), mat(renk, { roughness: .6, ...ek })); m.ozel = true; m.castShadow = true; g.add(m); return m; }
function norm(g) { const b = new THREE.Box3().setFromObject(g), c = b.getCenter(V3()), s = b.getSize(V3()), d = new THREE.Group(), k = 2 / Math.hypot(s.x, s.y) * 1.12; g.position.set(-c.x * k, -c.y * k, -c.z * k); g.scale.setScalar(k); d.add(g); return d; }
function goz(g, x, y, z, r = .11) { for (const i of [-1, 1]) { P(g, KURE, YR.siyah, [x * i, y, z], [r, r * 1.2, r * .7], [0, 0, 0], { roughness: .2 }); P(g, KURE, YR.beyaz, [x * i + r * .3, y + r * .45, z + r * .55], r * .33); } }
const yanak = (g, x, y, z) => { for (const i of [-1, 1]) P(g, KURE, YR.pembe, [x * i, y, z], [.13, .09, .05]); };
const gulus = (g, y, z, w = .16, renk = YR.siyah) => boru(g, [[-w, y, z], [-w * .5, y - w * .55, z + .03], [w * .5, y - w * .55, z + .03], [w, y, z]], .025, renk);
function govde(g, renk, gobek) {
  P(g, KURE, renk, [0, -.8, -.05], [.62, .62, .55]); if (gobek) P(g, KURE, gobek, [0, -.82, .2], [.42, .46, .36]);
  for (const i of [-1, 1]) { P(g, KURE, renk, [.34 * i, -1.33, .2], [.24, .16, .3]); P(g, KURE, renk, [.58 * i, -.62, .2], [.15, .3, .17], [0, 0, .5 * i]); }
}
const HAYVAN = {
  kedi: { ad: 'KEDİ', soz: 'miyav', kur(g) { const r = '#ff9a3c', k = '#e0741a'; govde(g, r, '#fff0dc'); P(g, KURE, r, [0, .2, .05], [.86, .74, .72]);
    for (const i of [-1, 1]) { P(g, KONI, r, [.52 * i, .92, .05], [.28, .55, .2], [0, 0, -.28 * i]); P(g, KONI, YR.pembe, [.52 * i, .88, .16], [.16, .36, .12], [0, 0, -.28 * i]); for (const a of [-.12, .06]) P(g, SILI, YR.beyaz, [.72 * i, .02 + a, .66], [.013, .5, .013], [0, 0, Math.PI / 2 + a * 1.5 * i]); }
    for (const x of [-.17, 0, .17]) P(g, KURE, k, [x, .8, .35], [.05, .16, .12], [-.6, 0, 0]);
    P(g, KURE, '#fff0dc', [-.14, .02, .7], [.2, .15, .14]); P(g, KURE, '#fff0dc', [.14, .02, .7], [.2, .15, .14]); P(g, KURE, '#ff6f91', [0, .12, .84], [.08, .06, .05]); goz(g, .33, .32, .66, .13); boru(g, [[.4, -1.2, -.3], [1, -1.1, -.3], [1.05, -.5, -.3], [.85, -.2, -.3]], .1, k); } },
  kopek: { ad: 'KÖPEK', soz: 'hav hav', kur(g) { const r = '#c98a4b', k = '#7d4a22'; govde(g, r, '#fbe6c8'); P(g, KURE, r, [0, .2, .05], [.78, .76, .72]);
    for (const i of [-1, 1]) P(g, KURE, k, [.8 * i, .16, .05], [.2, .55, .26], [0, 0, .22 * i]); P(g, KURE, k, [.33, .38, .58], [.24, .26, .16]);
    P(g, KURE, '#fbe6c8', [0, -.05, .66], [.38, .28, .3]); P(g, KURE, YR.siyah, [0, .1, .95], [.14, .1, .09], [0, 0, 0], { roughness: .2 }); P(g, KURE, '#ff5d7c', [0, -.26, .86], [.11, .19, .05]); goz(g, .32, .38, .7, .12); boru(g, [[.4, -1.1, -.4], [.9, -.9, -.4], [1, -.5, -.4]], .09, r); } },
  inek: { ad: 'İNEK', soz: 'möö', kur(g) { const s = '#3a3338'; govde(g, '#ffffff'); P(g, KURE, s, [.3, -.7, .22], [.28, .32, .28]); P(g, KURE, s, [-.42, -1, .12], [.22, .24, .3]); P(g, KURE, '#ffffff', [0, .25, .05], [.76, .78, .68]); P(g, KURE, s, [-.36, .45, .3], [.36, .4, .38]);
    P(g, KURE, '#ffb0bd', [0, -.12, .56], [.56, .34, .34]); for (const i of [-1, 1]) { P(g, KURE, '#c96a80', [.2 * i, -.06, .88], [.07, .09, .05]); P(g, KONI, '#f1dcae', [.42 * i, 1.08, 0], [.12, .4, .12], [0, 0, -.35 * i]); P(g, KURE, i < 0 ? s : '#ffffff', [.92 * i, .5, 0], [.3, .16, .12], [0, 0, -.25 * i]); }
    for (const i of [-1, 1]) P(g, KURE, '#ffffff', [.3 * i, .4, .62], [.17, .2, .1]); goz(g, .3, .4, .7, .11); gulus(g, -.22, .86, .14, '#a34c62'); } },
  koyun: { ad: 'KOYUN', soz: 'mee', kur(g) { const y = '#fbf6ec', t = '#6d5a58'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; P(g, KURE, y, [Math.cos(a) * .55, -.72 + Math.sin(a) * .42, -.05], .32); } P(g, KURE, y, [0, -.72, .15], [.6, .5, .45]);
    for (const i of [-1, 1]) { P(g, KURE, t, [.32 * i, -1.35, .15], [.17, .2, .22]); P(g, KURE, t, [.84 * i, .25, .05], [.3, .14, .12], [0, 0, -.35 * i]); } P(g, KURE, t, [0, .12, .2], [.6, .66, .6]);
    for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; P(g, KURE, y, [Math.cos(a) * .56, .42 + Math.sin(a) * .42, .1], .29); } P(g, KURE, y, [0, .7, .4], .28); P(g, KURE, y, [-.28, .64, .38], .24); P(g, KURE, y, [.28, .64, .38], .24);
    for (const i of [-1, 1]) P(g, KURE, YR.beyaz, [.23 * i, .2, .7], [.15, .18, .1]); goz(g, .22, .2, .78, .1); P(g, KURE, '#ffa7b8', [0, -.08, .8], [.09, .06, .05]); gulus(g, -.18, .76, .12, '#ffd7dd'); } },
  ordek: { ad: 'ÖRDEK', soz: 'vak vak', kur(g) { const y = '#1f9d62'; P(g, KURE, '#a87449', [0, -.75, -.05], [.75, .6, .65]); P(g, KURE, '#efe0c9', [0, -.82, .25], [.5, .45, .42]); for (const i of [-1, 1]) { P(g, KURE, '#8b5a34', [.72 * i, -.68, 0], [.18, .42, .42], [0, 0, .3 * i]); P(g, KURE, '#ff9320', [.3 * i, -1.36, .3], [.26, .08, .32]); }
    P(g, SILI, '#ffffff', [0, -.27, .05], [.44, .13, .42]); P(g, KURE, y, [0, .32, .08], [.68, .66, .64]); P(g, KURE, '#ffb02e', [0, .18, .8], [.42, .1, .36], [.12, 0, 0]); P(g, KURE, '#ee8d12', [0, .06, .72], [.34, .08, .28], [.25, 0, 0]);
    for (const i of [-1, 1]) P(g, KURE, YR.beyaz, [.27 * i, .5, .56], [.16, .19, .12]); goz(g, .26, .5, .66, .1); P(g, KONI, y, [.05, 1, 0], [.1, .3, .1], [0, 0, -.5]); } },
  kurbaga: { ad: 'KURBAĞA', soz: 'vrak vrak', kur(g) { const y = '#57c443', a = '#d9f5a3'; P(g, KURE, y, [0, -.7, 0], [.72, .55, .55]); P(g, KURE, a, [0, -.72, .22], [.5, .42, .38]); for (const i of [-1, 1]) { P(g, KURE, y, [.72 * i, -.92, .05], [.32, .36, .4], [0, 0, .3 * i]); P(g, KURE, '#3fa42e', [.55 * i, -1.22, .4], [.3, .08, .26]); P(g, KURE, y, [.46 * i, .55, .2], .31); P(g, KURE, YR.beyaz, [.46 * i, .58, .36], .23); }
    P(g, KURE, y, [0, .1, .1], [.92, .58, .66]); P(g, KURE, a, [0, -.1, .3], [.74, .34, .5]); goz(g, .46, .58, .55, .13); boru(g, [[-.5, .08, .68], [-.25, -.08, .8], [.25, -.08, .8], [.5, .08, .68]], .035, '#27701c'); yanak(g, .62, -.02, .62); } },
  civciv: { ad: 'CİVCİV', soz: 'cik cik', kur(g) { const r = '#ffd62e'; P(g, KURE, r, [0, -.1, 0], [.9, .88, .8]); for (const i of [-1, 1]) { P(g, KURE, '#f7bd12', [.86 * i, -.2, 0], [.16, .4, .3], [0, 0, .45 * i]); for (const x of [-.12, 0, .12]) P(g, KURE, '#ff8a1f', [.3 * i + x, -1.02, .3], [.06, .06, .2], [0, x * 3, 0]); }
    P(g, KONI, '#ff8a1f', [0, 0, .9], [.17, .32, .13], [Math.PI / 2, 0, 0]); goz(g, .34, .2, .68, .13); yanak(g, .58, -.08, .64); for (const x of [-.12, 0, .12]) P(g, KURE, r, [x, .85, 0], [.06, .2, .06], [0, 0, -x * 3]); } },
  aslan: { ad: 'ASLAN', soz: 'kükrer: gırrr', kur(g) { const r = '#ffc04a', y = '#c4611a'; govde(g, r, '#ffe7b5'); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; P(g, KURE, i % 2 ? y : '#dd7822', [Math.cos(a) * .82, .22 + Math.sin(a) * .78, -.02], [.34, .34, .28]); }
    P(g, KURE, r, [0, .2, .2], [.72, .68, .62]); for (const i of [-1, 1]) { P(g, KURE, r, [.5 * i, .82, .25], .2); P(g, KURE, '#ffe7b5', [.15 * i, -.04, .76], [.21, .17, .16]); } P(g, KURE, '#7a3a14', [0, .1, .88], [.12, .08, .08]); goz(g, .3, .32, .74, .11); gulus(g, -.16, .84, .12, '#7a3a14'); boru(g, [[.4, -1.2, -.3], [1, -1.1, -.3], [1.1, -.7, -.3]], .07, r); P(g, KURE, y, [1.12, -.55, -.3], .17); } },
  fil: { ad: 'FİL', soz: 'hortumunu öttürür: fuuu', kur(g) { const r = '#8fa9c4'; govde(g, r, '#b9cbdd'); for (const i of [-1, 1]) { P(g, KURE, r, [.95 * i, .3, -.1], [.55, .66, .12], [0, .25 * i, 0]); P(g, KURE, '#f3b5c4', [.95 * i, .28, -.02], [.4, .5, .09], [0, .25 * i, 0]); P(g, KONI, '#fffaf0', [.3 * i, -.32, .66], [.07, .34, .07], [2.6, 0, 0]); }
    P(g, KURE, r, [0, .28, .1], [.72, .72, .66]); boru(g, [[0, .12, .66], [0, -.2, .95], [0, -.6, .95], [.12, -.85, 1.1], [.3, -.75, 1.22]], .16, r); goz(g, .32, .42, .64, .11); yanak(g, .5, .12, .6); } },
  ari: { ad: 'ARI', soz: 'vızz', kur(g) { const s = '#ffce1f'; for (const i of [-1, 1]) { P(g, KURE, '#dff4ff', [.62 * i, .72, -.15], [.32, .6, .08], [0, 0, -.6 * i], { transparent: true, opacity: .75 }); boru(g, [[.18 * i, .6, .4], [.26 * i, .95, .5], [.42 * i, 1.08, .55]], .03, YR.siyah); P(g, KURE, YR.siyah, [.44 * i, 1.1, .55], .08); }
    P(g, KURE, s, [0, .15, .3], [.68, .62, .56]); for (let i = 0; i < 4; i++) P(g, KURE, i % 2 ? s : YR.siyah, [0, -.35 - i * .22, .05 - i * .03], [.66 - i * .1, .24, .56 - i * .08]); P(g, KONI, YR.siyah, [0, -1.3, -.05], [.09, .3, .09], [Math.PI, 0, 0]); goz(g, .27, .24, .77, .13); yanak(g, .43, .02, .72); gulus(g, .02, .84, .15); } },
  horoz: { ad: 'HOROZ', soz: 'ü ürü üü', kur(g) { ['#1b8f63', '#1d6fd1', '#c2261f', '#1b8f63'].forEach((r, i) => boru(g, [[.35, -.6, -.35], [.9, -.2 + i * .16, -.4], [1.15 - i * .12, .05 + i * .2, -.4], [1.25 - i * .1, -.3 + i * .2, -.4]], .12, r)); P(g, KURE, '#ffffff', [0, -.72, 0], [.68, .62, .58]); for (const i of [-1, 1]) { P(g, KURE, '#ffe9c4', [.62 * i, -.66, .1], [.16, .38, .34], [0, 0, .3 * i]); P(g, KURE, '#ffae1f', [.26 * i, -1.36, .25], [.18, .07, .28]); }
    P(g, KURE, '#ffffff', [0, .18, .1], [.58, .62, .55]); for (const [x, y, q] of [[-.24, .82, .18], [0, .94, .22], [.24, .82, .18]]) P(g, KURE, '#e8232c', [x, y, .1], q); P(g, KONI, '#ffae1f', [0, .12, .8], [.15, .36, .13], [Math.PI / 2, 0, 0]); for (const i of [-1, 1]) P(g, KURE, '#e8232c', [.09 * i, -.14, .66], [.09, .17, .08]); goz(g, .27, .3, .57, .11); } },
  maymun: { ad: 'MAYMUN', soz: 'u u a a', kur(g) { const r = '#8a5a3a', t = '#f3cfa4'; govde(g, r, t); for (const i of [-1, 1]) { P(g, KURE, r, [.84 * i, .22, 0], [.3, .32, .16]); P(g, KURE, t, [.86 * i, .22, .1], [.18, .2, .1]); } P(g, KURE, r, [0, .25, .05], [.76, .76, .68]);
    for (const i of [-1, 1]) P(g, KURE, t, [.23 * i, .32, .48], [.29, .33, .26]); P(g, KURE, t, [0, -.05, .56], [.46, .32, .3]); goz(g, .25, .34, .72, .11); for (const i of [-1, 1]) P(g, KURE, '#6b4024', [.06 * i, .08, .86], .035); boru(g, [[-.24, -.06, .82], [-.1, -.17, .87], [.1, -.17, .87], [.24, -.06, .82]], .03, '#6b4024'); boru(g, [[.4, -1.2, -.4], [1, -1.2, -.4], [1.1, -.7, -.4], [.85, -.55, -.4]], .07, r); } },
  tavsan: { ad: 'TAVŞAN', soz: 'havuç sever', kur(g) { const r = '#e9e4ee'; govde(g, r, '#ffffff'); for (const i of [-1, 1]) { P(g, KURE, r, [.3 * i, 1.25, 0], [.19, .62, .13], [0, 0, -.14 * i]); P(g, KURE, YR.pembe, [.3 * i, 1.24, .08], [.1, .46, .08], [0, 0, -.14 * i]); } P(g, KURE, r, [0, .2, .05], [.72, .7, .66]);
    for (const i of [-1, 1]) P(g, KURE, '#ffffff', [.13 * i, 0, .66], [.19, .15, .13]); P(g, KURE, '#ff7f9f', [0, .12, .77], [.08, .06, .05]); P(g, KUTU, '#ffffff', [0, -.17, .7], [.16, .17, .05]); goz(g, .3, .32, .61, .12); yanak(g, .5, .05, .55); } },
};
const SESLI = ['kopek', 'kedi', 'inek', 'koyun', 'ordek', 'kurbaga', 'civciv', 'aslan', 'fil', 'ari', 'horoz', 'maymun'];
const FARKLI = [['ordek', 'horoz'], ['aslan', 'kedi'], ['civciv', 'ari'], ['maymun', 'kopek'], ['koyun', 'tavsan'], ['civciv', 'ordek']];   // birbirine benzeyenler aynı soruda çıkmaz
const benzer = (a, b) => FARKLI.some(q => q.includes(a) && q.includes(b));
const hayvan = ad => { const g = new THREE.Group(); HAYVAN[ad].kur(g); return norm(g); };
function secenek(dogru, n, liste) { const s = [dogru]; for (const a of karis(liste)) if (s.length < n && !s.includes(a) && !s.some(b => benzer(a, b))) s.push(a); return karis(s); }

const donel = (noktalar, renk, ek, egri) => { const m = new THREE.Mesh(new THREE.LatheGeometry((egri === false ? noktalar.map(p => new THREE.Vector2(...p)) : new THREE.SplineCurve(noktalar.map(p => new THREE.Vector2(...p))).getPoints(22).map(p => p.setX(Math.max(0, p.x)))), 28), mat(renk, { roughness: .4, side: THREE.DoubleSide, ...ek })); m.ozel = true; m.castShadow = true; return m; };
const yaprak = (g, x, y, a = -.7) => { P(g, SILI, '#7a4a24', [x, y, 0], [.045, .35, .045], [0, 0, -.15]); P(g, KURE, '#3fae3a', [x + .24, y + .08, 0], [.27, .1, .05], [0, 0, a + 1.1]); };
const NESNE = {
  elma: g => { g.add(donel([[0, -.75], [.35, -.85], [.75, -.5], [.92, .05], [.8, .55], [.4, .75], [0, .52]], '#f0282f')); yaprak(g, 0, .82); },
  domates: g => { g.add(donel([[0, -.7], [.6, -.62], [.98, -.1], [.9, .4], [.5, .66], [0, .55]], '#ff4a26')); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; P(g, KURE, '#33a53a', [Math.cos(a) * .3, .68, Math.sin(a) * .3], [.32, .05, .1], [0, -a, 0]); } P(g, SILI, '#33a53a', [0, .8, 0], [.05, .25, .05]); g.rotation.x = .35; },
  portakal: g => { P(g, KURE, '#ff9214', [0, 0, 0], .9, [0, 0, 0], { roughness: .75 }); yaprak(g, 0, .95); },
  limon: g => { P(g, KURE, '#ffe02e', [0, 0, 0], [1, .72, .72], [0, 0, .3]); P(g, KURE, '#ffe02e', [.95, .3, 0], .16); P(g, KURE, '#ffe02e', [-.95, -.3, 0], .13); P(g, KURE, '#3fae3a', [1.08, .5, 0], [.26, .1, .05], [0, 0, 1]); },
  muz: g => { const c = [[-.85, .45, 0], [-.6, -.3, 0], [0, -.65, 0], [.62, -.35, 0], [.9, .3, 0]]; boru(g, c, .27, '#ffdf3b'); P(g, KURE, '#ffdf3b', [-.85, .45, 0], .27); P(g, KURE, '#ffdf3b', [.9, .3, 0], .27); P(g, SILI, '#7a5a1e', [.98, .62, 0], [.08, .3, .08], [0, 0, -.2]); P(g, KURE, '#6b4d1a', [-.92, .7, 0], .1); g.rotation.z = .55; },
  havuc: g => { P(g, KONI, '#ff7f1a', [0, -.2, 0], [.42, 1.7, .42], [Math.PI, 0, 0]); P(g, KURE, '#ff7f1a', [0, .64, 0], [.42, .16, .42]); for (const a of [-.5, 0, .5]) P(g, KURE, '#3fae3a', [Math.sin(a) * .5, 1.02, 0], [.1, .42, .08], [0, 0, -a]); g.rotation.z = -.35; },
  uzum: g => { [[0, -.8], [-.28, -.4], [.28, -.4], [-.55, 0], [0, 0], [.55, 0], [-.3, .38], [.3, .38]].forEach(([x, y], i) => P(g, KURE, i % 2 ? '#8b3fd1' : '#7a2fc0', [x, y, (i % 3) * .1], .31, [0, 0, 0], { roughness: .25 })); yaprak(g, 0, .78); },
  balon: (g, r = '#ff3347') => { g.add(donel([[0, -.95], [.12, -.9], [.5, -.45], [.78, .15], [.7, .65], [.4, .95], [0, 1.03]], r, { roughness: .2 })); P(g, KONI, r, [0, -1, 0], [.13, .18, .13]); boru(g, [[0, -1.05, 0], [.12, -1.35, 0], [-.1, -1.65, 0], [.04, -1.95, 0]], .02, '#ffffff'); P(g, KURE, '#ffffff', [-.35, .55, .58], [.1, .2, .04], [0, -.4, -.4], { transparent: true, opacity: .75 }); },
  araba: (g, r = '#ff3347') => { P(g, KURE, r, [0, -.05, 0], [1.1, .42, .55]); P(g, KURE, r, [-.05, .35, 0], [.65, .48, .48]); P(g, KURE, '#cfefff', [-.05, .4, .06], [.52, .32, .47], [0, 0, 0], { roughness: .15 }); for (const x of [-.6, .6]) { P(g, SILI, '#2d2a33', [x, -.4, .38], [.3, .22, .3], [Math.PI / 2, 0, 0]); P(g, SILI, '#f2f2f2', [x, -.4, .5], [.15, .05, .15], [Math.PI / 2, 0, 0]); } P(g, KURE, '#fff3a6', [1, 0, .26], .12); },
  top: (g, r = '#ff3347') => { P(g, KURE, '#ffffff', [0, 0, 0], .92); for (const a of [0, 1.05, 2.1]) P(g, KURE, r, [0, 0, 0], [.94, .94, .3], [0, a + .5, .3]); },
  kova: (g, r = '#ff3347') => { g.add(donel([[0, -.75], [.52, -.75], [.8, .55], [.88, .55], [.88, .66], [.74, .66]], r, {}, false)); boru(g, [[-.82, .6, 0], [-.6, 1.15, 0], [0, 1.38, 0], [.6, 1.15, 0], [.82, .6, 0]], .05, '#ffffff'); g.rotation.x = .3; },
  cicek: g => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; P(g, KURE, '#ff6db6', [Math.cos(a) * .52, .3 + Math.sin(a) * .52, 0], [.34, .24, .14], [0, 0, a]); } P(g, KURE, '#ffcf14', [0, .3, .1], [.32, .32, .2]); P(g, SILI, '#33a53a', [0, -.7, -.1], [.06, 1.1, .06]); P(g, KURE, '#33a53a', [.3, -.75, -.05], [.32, .13, .06], [0, 0, .6]); },
  gunes: g => { P(g, KURE, '#ffcf14', [0, 0, 0], [.62, .62, .4]); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; P(g, KONI, '#ff9d1a', [Math.cos(a) * .85, Math.sin(a) * .85, 0], [.15, .36, .1], [0, 0, a - Math.PI / 2]); } goz(g, .22, .1, .38, .08); gulus(g, -.1, .4, .17, '#a65300'); },
  otobus: g => { P(g, KUTU, '#ffb81f', [0, .05, 0], [2.1, 1, .7]); P(g, KUTU, '#ffffff', [0, .58, 0], [2, .1, .66]); for (const x of [-.72, -.24, .24, .72]) P(g, KUTU, '#cfefff', [x, .25, .34], [.36, .34, .05], [0, 0, 0], { roughness: .15 }); P(g, KUTU, '#ff3347', [0, -.15, .35], [2.1, .1, .03]); for (const x of [-.6, .6]) { P(g, SILI, '#2d2a33', [x, -.48, .3], [.25, .2, .25], [Math.PI / 2, 0, 0]); P(g, SILI, '#f2f2f2', [x, -.48, .41], [.12, .05, .12], [Math.PI / 2, 0, 0]); } },
  ucak: g => { P(g, KURE, '#ffffff', [0, 0, 0], [1.15, .3, .3]); P(g, KURE, '#1795ff', [.05, -.05, .5], [.3, .06, .7], [.35, .3, 0]); P(g, KURE, '#1795ff', [.1, .15, -.5], [.25, .06, .6], [-.35, -.3, 0]); P(g, KURE, '#ff3347', [-.95, .32, 0], [.2, .4, .06], [0, 0, .4]); for (const x of [-.3, 0, .3]) P(g, KURE, '#1c4d86', [x, .1, .26], .07); P(g, KURE, '#bfe8ff', [.85, .1, .1], [.2, .13, .18]); g.rotation.z = .25; },
  yildiz: g => { const m = new THREE.Mesh(ekstru([new THREE.Shape(yildizP(1, .52).map(p => new THREE.Vector2(...p)))], .25, .12), mat('#ffcf14')); m.ozel = m.castShadow = true; m.position.z = -.12; g.add(m); goz(g, .2, .08, .28, .07); gulus(g, -.1, .28, .14, '#8a5a00'); },
  sapka: g => { P(g, SILI, '#9357ff', [0, .2, 0], [.55, .95, .55]); P(g, SILI, '#9357ff', [0, -.3, 0], [1, .1, 1]); P(g, SILI, '#ffcf14', [0, -.1, 0], [.57, .2, .57]); g.rotation.x = .35; },
  robot: g => { P(g, KUTU, '#8fb7d6', [0, .5, 0], [1, .75, .7]); P(g, KUTU, '#6d9cc2', [0, -.45, 0], [1.1, .95, .6]); goz(g, .24, .55, .38, .13); P(g, KUTU, '#2b4a63', [0, .25, .36], [.45, .07, .04]); P(g, SILI, '#6d9cc2', [0, 1, 0], [.04, .3, .04]); P(g, KURE, '#ff3347', [0, 1.18, 0], .12); ['#ff3347', '#ffcf14', '#2fc356'].forEach((r, i) => P(g, KURE, r, [-.28 + i * .28, -.4, .32], .1)); for (const i of [-1, 1]) { P(g, SILI, '#8fb7d6', [.72 * i, -.4, 0], [.11, .75, .11], [0, 0, .2 * i]); P(g, KUTU, '#46688a', [.28 * i, -1.05, .05], [.34, .28, .5]); } },
  su: g => { g.add(donel([[0, -.8], [.5, -.68], [.72, -.25], [.58, .2], [.25, .7], [0, 1.1]], '#38b6ff', { roughness: .1 })); P(g, KURE, '#ffffff', [-.3, -.1, .55], [.09, .2, .05], [0, 0, -.3]); },
};
const nesne = (ad, renk) => { const i = new THREE.Group(); NESNE[ad](i, renk); const g = new THREE.Group(); g.add(i); return norm(g); };
const model = ad => HAYVAN[ad] ? hayvan(ad) : nesne(ad);
function golge(n, renk = '#33415c') { const m = new THREE.MeshBasicMaterial({ color: renk }); m.ozel = true; n.traverse(q => { if (q.isMesh) { q.material = m; q.castShadow = false; } }); return n; }

// çocuk yüzü: mutlu, üzgün, şaşkın, uykulu
function yuz(ifade = 'mutlu', sac = '#6b3f22') {
  const g = new THREE.Group(), t = '#ffd0a8'; P(g, KURE, sac, [0, .16, -.14], [1.04, 1.02, .8]); P(g, KURE, t, [0, 0, 0], [.94, .96, .8]); for (const x of [-.5, -.18, .16, .48]) P(g, KURE, sac, [x, .8 - Math.abs(x) * .25, .36], [.27, .2, .26]);
  for (const i of [-1, 1]) { P(g, KURE, t, [.97 * i, -.02, -.05], [.2, .27, .14]); P(g, KURE, '#f5ab86', [.99 * i, -.02, .04], [.1, .15, .08]); P(g, KURE, YR.pembe, [.55 * i, -.24, .6], [.18, .13, .06]); }
  P(g, KURE, '#f8b78c', [0, -.08, .82], [.14, .13, .13]);
  if (ifade === 'uykulu') for (const i of [-1, 1]) boru(g, [[.18 * i, .16, .76], [.33 * i, .07, .75], [.5 * i, .16, .66]], .035, YR.siyah);
  else for (const i of [-1, 1]) { const b = ifade === 'saskin' ? 1.25 : 1; P(g, KURE, YR.beyaz, [.34 * i, .14, .66], [.2 * b, .23 * b, .13]); P(g, KURE, '#4a2c1a', [.33 * i, .13, .77], [.11, .13, .05]); P(g, KURE, YR.beyaz, [.33 * i + .04, .18, .81], .035);
    const y = ifade === 'saskin' ? .6 : .5, e = ifade === 'uzgun' ? -.13 : -.03; boru(g, [[.18 * i, y - e, .74], [.34 * i, y + .07, .7], [.52 * i, y - .02 + e * .7, .6]], .035, sac); }
  if (ifade === 'mutlu') { P(g, KURE, '#b3263c', [0, -.42, .7], [.3, .19, .1]); P(g, KURE, '#ffffff', [0, -.33, .75], [.24, .08, .08]); }
  if (ifade === 'uzgun') { boru(g, [[-.24, -.56, .68], [-.1, -.44, .75], [.1, -.44, .75], [.24, -.56, .68]], .045, '#b3263c'); P(g, KURE, '#38b6ff', [.4, -.16, .74], [.07, .12, .06], [0, 0, 0], { roughness: .1 }); }
  if (ifade === 'saskin') P(g, KURE, '#b3263c', [0, -.48, .7], [.15, .2, .09]);
  if (ifade === 'uykulu') P(g, KURE, '#b3263c', [0, -.44, .73], [.1, .08, .06]);
  const yer = {}; for (const [k, x, y, z] of [['göz', -.34, .14, .7], ['göz ', .34, .14, .7], ['burun', 0, -.1, .95], ['ağız', 0, -.5, .8], ['kulak', -1, -.02, .2], ['kulak ', 1, -.02, .2], ['saç', 0, .86, .4]]) { const o = yer[k] = new THREE.Object3D(); o.position.set(x, y, z); g.add(o); }
  const d = norm(g); d.yer = yer; return d;
}

// ======================= ŞEKİLLER, RAKAMLAR, HARFLER (popit çizgileri) =======================
function yildizP(R, r, n = 5) { return Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; }); }
const kalpP = R => Array.from({ length: 48 }, (_, i) => { const t = i / 48 * TAU; return [R * Math.pow(Math.sin(t), 3), R * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16.5]; });
const SEKIL = {
  daire: { ad: 'daire', renk: 'sari', f: (x, y) => Math.hypot(x, y) - 3, k: 3, halka: [[1.17, 0, 6], [2.34, 0, 11]] },
  kare: { ad: 'kare', renk: 'mavi', f: cokgenF([[-2.3, -2.3], [2.3, -2.3], [2.3, 2.3], [-2.3, 2.3]], .5), k: 2.8 },
  ucgen: { ad: 'üçgen', renk: 'yesil', f: cokgenF([[-2.9, -2], [2.9, -2], [0, 2.9]], .55), k: 3.5 },
  yildiz: { ad: 'yıldız', renk: 'turuncu', f: cokgenF(yildizP(3.5, 1.75), .45), k: 4 },
  kalp: { ad: 'kalp', renk: 'kirmizi', f: cokgenF(kalpP(3.2), .1), k: 3.6 },
  cicek: { ad: 'çiçek', renk: 'pembe', f: (x, y) => { let d = Math.hypot(x, y) - 1.6; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; d = Math.min(d, Math.hypot(x - Math.cos(a) * 2, y - Math.sin(a) * 2) - 1.15); } return d; }, k: 3.2, halka: [[1.17, 0, 6], [2.38, 0, 6]] },
  kedi: { ad: 'kedi', renk: 'mor', f: (x, y) => Math.min(Math.hypot(x / 1.08, y + .4) - 2.7, cokgenF([[-2.5, -.2], [-2.5, 3.1], [-.7, 1.8]], .3)(x, y), cokgenF([[2.5, -.2], [2.5, 3.1], [.7, 1.8]], .3)(x, y)), k: 3.5 },
};
function doldur(f, k, ad = 1.24) {   // kare ve petek dizilişlerden en çok baloncuk sığanı seçilir; sağ–sol simetrik kalır
  let iyi = [], puan = -1e9;
  for (const petek of [0, 1]) for (const ox of [0, ad / 2]) for (let q = 0; q < 8; q++) {
    const sat = petek ? ad * .9 : ad, oy = q / 8 * sat, L = [];
    for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const X = x * ad + ox + (petek && y & 1 ? ad / 2 : 0), Y = y * sat + oy; if (f(X, Y) < -.6) L.push([X, Y]); }
    const p = L.length - Math.abs(L.reduce((t, n) => t + n[1], 0) / (L.length || 1)) * .6 - petek * .1; if (p > puan) { puan = p; iyi = L; }
  }
  return iyi.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
}
function sekilTahta(ad, renk, nok) { const s = SEKIL[ad], n = s.halka && renk !== 'gok' ? [[0, 0], ...s.halka.flatMap(([r, a, k]) => Array.from({ length: k }, (_, i) => [r * Math.cos(a + i / k * TAU), r * Math.sin(a + i / k * TAU)]))] : doldur(s.f, s.k), ys = [...new Set(n.map(p => p[1]))]; return tahtaYap(s.f, [-s.k, -s.k, s.k, s.k], n.map(p => [...p, nok || (renk === 'gok' ? GOK[(6 - Math.min(6, Math.floor((p[1] + s.k) / (2 * s.k) * 7)))] : renk || s.renk)]), renk === 'gok' ? 'gok' : RENK[renk || s.renk]); }
const yay = (cx, cy, rx, ry, a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
const O_ = () => yay(2.1, 3, 2.1, 3, 90, -270, 28), nk = (x, y) => [[x, y]], C_ = () => yay(2.2, 3, 2.2, 3, 45, 315, 22), S_ = () => [...yay(2, 4.5, 1.9, 1.5, 35, 270, 14), ...yay(2, 1.5, 1.9, 1.5, 90, -145, 14)], U_ = () => [[0, 6], [0, 2], ...yay(2, 2, 2, 2, 180, 360, 12), [4, 6]];
const CIZGI = {
  1: [[[.4, 4.7], [1.8, 6], [1.8, 0]]], 2: [[...yay(1.9, 4.1, 1.9, 1.9, 160, -30, 14), [0, 0], [4, 0]]], 3: [[...yay(1.7, 4.5, 1.9, 1.5, 140, -80, 12), ...yay(1.7, 1.5, 2.1, 1.6, 75, -140, 14)]], 4: [[[2.7, 6], [0, 1.9], [4.2, 1.9]], [[3, 3.4], [3, 0]]], 5: [[[3.8, 6], [.5, 6], [.3, 3.4], ...yay(1.8, 1.9, 2.1, 1.9, 125, -140, 16)]],
  6: [[[3.2, 6], [1, 4], ...yay(2, 1.9, 2, 1.9, 160, -200, 20)]], 7: [[[0, 6], [4, 6], [1.4, 0]]], 8: [yay(2, 4.6, 1.6, 1.4, 270, -90, 18), yay(2, 1.5, 2, 1.7, 90, -270, 20)], 9: [[...yay(2, 4.1, 2, 1.9, -20, 340, 20), [3, 2], [.9, 0]]],
  A: [[[0, 0], [2.9, 6.8], [5.8, 0]], [[.8, 1.7], [5, 1.7]]], B: [[[0, 0], [0, 6], [1.8, 6], ...yay(1.8, 4.6, 1.6, 1.4, 90, -90, 8), [0, 3.2]], [[1.8, 3.2], ...yay(2, 1.6, 1.9, 1.6, 90, -90, 10), [0, 0]]], C: [C_()], 'Ç': [C_(), nk(2.3, -1.9)], D: [[[0, 0], [0, 6], [1.5, 6], ...yay(1.5, 3, 2.7, 3, 90, -90, 16), [0, 0]]],
  E: [[[3.6, 6], [0, 6], [0, 0], [3.6, 0]], [[0, 3], [3, 3]]], F: [[[3.6, 6], [0, 6], [0, 0]], [[0, 3], [3, 3]]], G: [[...C_(), [4.1, 1.2], [4.1, 2.7], [2.7, 2.7]]], H: [[[0, 6], [0, 0]], [[4, 6], [4, 0]], [[0, 3], [4, 3]]], I: [[[0, 6], [0, 0]]], 'İ': [[[0, 6], [0, 0]], nk(0, 7.95)],
  K: [[[0, 6], [0, 0]], [[3.9, 6], [.4, 2.9]], [[1.6, 3.6], [4.1, 0]]], L: [[[0, 6], [0, 0], [3.5, 0]]], M: [[[0, 0], [.3, 6], [2.5, 2], [4.7, 6], [5, 0]]], N: [[[0, 0], [0, 6], [4, 0], [4, 6]]], O: [O_()], 'Ö': [O_(), nk(.9, 7.95), nk(3.3, 7.95)], P: [[[0, 0], [0, 6], [2, 6], ...yay(2, 4.4, 1.8, 1.6, 90, -90, 10), [0, 2.8]]],
  R: [[[0, 0], [0, 6], [2, 6], ...yay(2, 4.4, 1.8, 1.6, 90, -90, 10), [0, 2.8]], [[1.8, 2.8], [3.9, 0]]], S: [S_()], 'Ş': [S_(), nk(2, -1.9)], T: [[[0, 6], [4.6, 6]], [[2.3, 6], [2.3, 0]]], U: [U_()], 'Ü': [U_(), nk(.8, 7.95), nk(3.2, 7.95)], V: [[[0, 6], [2.2, 0], [4.4, 6]]], Y: [[[0, 6], [2.2, 3], [4.4, 6]], [[2.2, 3], [2.2, 0]]], Z: [[[0, 6], [4, 6], [0, 0], [4, 0]]],
};
function cizgiTahta(k, renk = 'gok') {
  const yollar = CIZGI[k], N = [], par = [];
  for (const y of yollar) { let b = 0; for (let i = 1; i < y.length - 1; i++) { let a = Math.abs(Math.atan2(y[i + 1][1] - y[i][1], y[i + 1][0] - y[i][0]) - Math.atan2(y[i][1] - y[i - 1][1], y[i][0] - y[i - 1][0])); a = Math.min(a, TAU - a); if (a > .7) { par.push(y.slice(b, i + 1)); b = i; } } par.push(y.slice(b)); }   // keskin köşelere mutlaka baloncuk gelsin
  for (const y of par) { let top = 0; const L = [0]; for (let i = 1; i < y.length; i++) L.push(top += Math.hypot(y[i][0] - y[i - 1][0], y[i][1] - y[i - 1][1])); const kac = Math.max(1, Math.round(top / 1.32)); for (let j = 0; j <= (top ? kac : 0); j++) { const d = top * j / kac; let i = 1; while (i < y.length - 1 && L[i] < d) i++; const p = y.length < 2 ? y[0] : (t => [y[i - 1][0] + (y[i][0] - y[i - 1][0]) * t, y[i - 1][1] + (y[i][1] - y[i - 1][1]) * t])((d - L[i - 1]) / (L[i] - L[i - 1] || 1)); if (!N.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1.12)) N.push(p); } }
  const xs = yollar.flat().map(p => p[0]), ys = yollar.flat().map(p => p[1]), R = .84;
  return tahtaYap(cizgiF(yollar, R), [Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R], N.map(([x, y], i) => [x, y, renk === 'gok' ? GOK[i % 7] : renk]), renk === 'gok' ? '#ffffff' : RENK[renk], renk === 'gok' ? '#1795ff' : '#ffffff');
}
const HARFLER = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ', KELIME = { A: 'arı', B: 'balon', C: 'civciv', 'Ç': 'çiçek', D: 'domates', E: 'elma', F: 'fil', G: 'güneş', 'Ğ': 'dağ', H: 'horoz', I: 'ışık', 'İ': 'inek', J: 'jeton', K: 'kedi', L: 'limon', M: 'muz', N: 'nar', O: 'otobüs', 'Ö': 'ördek', P: 'portakal', R: 'robot', S: 'su', 'Ş': 'şapka', T: 'tavşan', U: 'uçak', 'Ü': 'üzüm', V: 'vişne', Y: 'yıldız', Z: 'zil' };
const HMODEL = { A: 'ari', E: 'elma', K: 'kedi', 'İ': 'inek', L: 'limon', M: 'muz', R: 'robot', O: 'otobus', U: 'ucak', S: 'su', T: 'tavsan', Y: 'yildiz', B: 'balon', D: 'domates', F: 'fil', H: 'horoz', 'Ö': 'ordek', 'Ü': 'uzum', G: 'gunes', C: 'civciv', 'Ç': 'cicek', 'Ş': 'sapka', P: 'portakal' };
const SAYI = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on'];
