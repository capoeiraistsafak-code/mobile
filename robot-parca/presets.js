// Hazır projeler: her biri parça listesi + yerleşim. Dizideki sıra montaj sırasıdır.
import * as THREE from 'three';

const R2D = 180 / Math.PI;
const r3 = x => Math.round(x * 1000) / 1000;

// id: parça, v: ayarlar, o: yerel orijinin dünya konumu,
// xd: parçanın yerel +X ekseninin dünyadaki yönü, zd: yerel +Z ekseninin yönü
export function koy(id, v, o, xd = [1, 0, 0], zd = [0, 0, 1], ek = {}) {
  const x = new THREE.Vector3(...xd).normalize();
  let z = new THREE.Vector3(...zd).normalize();
  const y = new THREE.Vector3().crossVectors(z, x).normalize();
  z = new THREE.Vector3().crossVectors(x, y);
  const e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z), 'XYZ');
  return { id, v, pos: o.map(r3), rot: [e.x, e.y, e.z].map(a => r3(a * R2D)), ...ek };
}
const yon = (deg) => [Math.cos(deg / R2D), Math.sin(deg / R2D)];

function disliKutusu() {
  const L = [koy('plaka', { nx: 11, ny: 9, t: 4 }, [0, 0, 0])];
  const disliler = [[20, 20, 20, 0], [70, 20, 30, 6], [70, 60, 10, 0]]; // son sayı: diş hizası için dönüş (°)
  for (const [x, y] of disliler) L.push(koy('ara', { d: 10, ic: '3.4', h: 3 }, [x, y, 4]));
  for (const [x, y, z, q] of disliler) L.push(koy('disli', { z, m: '2', t: 6, delik: 'm3', gobek: false, izgara: z >= 20 }, [x, y, 7], [...yon(q), 0]));
  L.push(koy('kiris', { n: 3, t: 4 }, [20, 20, 13], [0, -1, 0]));
  L.push(koy('ara', { d: 8, ic: '3.4', h: 20 }, [20, 0, 17]));
  return L;
}

function robotKol() {
  const L = [];
  L.push(koy('plaka', { nx: 14, ny: 9, t: 4 }, [-40, -40, 0]));
  L.push(koy('rulman_yatak', { tip: 'yatay' }, [0, 0, 4]));
  L.push(koy('h_rulman', {}, [0, 0, 7]));
  L.push(koy('h_mil', { L: 60 }, [0, 0, 5]));
  L.push(koy('servo_yuva', { tip: 'MG996R' }, [50, 0, 4]));
  L.push(koy('h_servo', { tip: 'MG996R' }, [40, 0, 51]));
  L.push(koy('ara', { d: 16, ic: '8.2', h: 37 }, [0, 0, 14]));
  L.push(koy('disli', { z: 30, m: '2', t: 6, delik: 'y8', gobek: false, izgara: true }, [0, 0, 51]));
  L.push(koy('disli', { z: 10, m: '2', t: 6, delik: 'm3', gobek: false, izgara: false }, [40, 0, 51], [Math.cos(0.314), Math.sin(0.314), 0]));
  L.push(koy('plaka', { nx: 5, ny: 5, t: 4 }, [-20, -20, 57]));
  L.push(koy('lkose', { n: 1, m: 5, g: 1, t: 4 }, [-30, 0, 61]));
  L.push(koy('lkose', { n: 1, m: 5, g: 1, t: 4 }, [30, 0, 61], [-1, 0, 0]));
  const P1 = [20, 0, 111];
  L.push(koy('h_servo', { tip: 'MG996R' }, [31, 0, 111], [0, 0, -1], [-1, 0, 0]));
  const a1 = [0, Math.cos(1.05), Math.sin(1.05)];
  L.push(koy('bacak', { L: 80, w1: 14, w2: 12, t: 5, kavis: 0, uc: 'delik', ara: true }, P1, a1, [1, 0, 0]));
  const P2 = [P1[0], P1[1] + 80 * a1[1], P1[2] + 80 * a1[2]];
  L.push(koy('h_servo', { tip: 'SG90' }, [26, P2[1], P2[2]], [0, 0, 1], [-1, 0, 0]));
  const a2 = [0, Math.cos(-0.44), Math.sin(-0.44)];
  const E0 = [14, P2[1], P2[2]];
  L.push(koy('bacak', { L: 70, w1: 12, w2: 10, t: 5, kavis: 0, uc: 'delik', ara: true }, E0, a2, [1, 0, 0]));
  const P3 = [E0[0], P2[1] + 70 * a2[1], P2[2] + 70 * a2[2]];
  const x0 = 17;
  L.push(koy('plaka', { nx: 5, ny: 2, t: 4 }, [x0 - 20, P3[1], P3[2] - 10]));
  L.push(koy('h_servo', { tip: 'SG90' }, [x0 - 10, P3[1] + 10, P3[2] - 10]));
  L.push(koy('kiskac', { yon: 'sag', L: 50, t: 6 }, [x0 - 10, P3[1] + 10, P3[2] - 6], [0, 1, 0]));
  L.push(koy('kiskac', { yon: 'sol', L: 50, t: 6 }, [x0 + 10, P3[1] + 10, P3[2] - 6], [0, 1, 0]));
  return L;
}

function orumcek() {
  const L = [koy('plaka', { nx: 9, ny: 9, t: 4 }, [-40, -40, 40])];
  const kalca = [], diz = [], bacak = [], kol = [];
  for (let k = 0; k < 4; k++) {
    const a = 45 + 90 * k, [c, s] = yon(a), sx = Math.sign(c), sy = Math.sign(s);
    const H = [30 * sx, 30 * sy, 70];
    const t = [-s, c, 0];
    kalca.push(koy('h_servo', { tip: 'SG90' }, H, [c, s, 0]));
    kol.push(koy('bacak', { L: 30, w1: 12, w2: 12, t: 4, kavis: 0, uc: 'delik', ara: false }, H, [c, s, 0]));
    const K = [H[0] + 30 * c, H[1] + 30 * s, 72];
    diz.push(koy('h_servo', { tip: 'SG90' }, [K[0] - 3 * t[0], K[1] - 3 * t[1], K[2]], [c, s, 0], [-t[0], -t[1], 0]));
    const ca = Math.cos(-0.785), sa = Math.sin(-0.785);
    bacak.push(koy('bacak', { L: 70, w1: 12, w2: 8, t: 5, kavis: 35, uc: 'sivri', ara: false }, [K[0] + 2 * t[0], K[1] + 2 * t[1], K[2]], [c * ca, s * ca, sa], t));
  }
  return [...L, ...kalca, ...kol, ...diz, ...bacak, koy('plaka', { nx: 5, ny: 5, t: 3 }, [-20, -20, 44.01], [1, 0, 0], [0, 0, 1], { ad: 'Pil / kart tablası' })];
}

function akrep() {
  const L = [koy('plaka', { nx: 8, ny: 5, t: 4 }, [-35, -20, 40])];
  const ca = Math.cos(-0.26), sa = Math.sin(-0.26);
  for (const x of [-20, 0, 20]) {
    L.push(koy('bacak', { L: 50, w1: 10, w2: 8, t: 4, kavis: -45, uc: 'sivri', ara: false }, [x, 20, 40], [0, ca, sa], [1, 0, 0]));
    L.push(koy('bacak', { L: 50, w1: 10, w2: 8, t: 4, kavis: -45, uc: 'sivri', ara: false }, [x, -20, 40], [0, -ca, sa], [-1, 0, 0]));
  }
  // Kıskaçlar (öne, +X)
  for (const sy of [1, -1]) {
    const d = [Math.cos(0.35), sy * Math.sin(0.35), 0];
    L.push(koy('bacak', { L: 40, w1: 12, w2: 12, t: 5, kavis: 0, uc: 'delik', ara: true }, [35, 10 * sy, 44], d));
    const E = [35 + 40 * d[0], 10 * sy + 40 * d[1], 49];
    const n = [-d[1], d[0], 0];
    L.push(koy('kiskac', { yon: 'sag', L: 35, t: 5 }, [E[0] + 10 * n[0], E[1] + 10 * n[1], 49], d));
    L.push(koy('kiskac', { yon: 'sol', L: 35, t: 5 }, [E[0] - 10 * n[0], E[1] - 10 * n[1], 49], d));
  }
  // Kuyruk (arkadan yukarı ve öne kıvrılır)
  let P = [-35, -2.5, 44];
  const acilar = [160, 125, 92, 60];
  acilar.forEach((q, i) => {
    const d = [Math.cos(q / R2D), 0, Math.sin(q / R2D)];
    L.push(koy('bacak', { L: 30, w1: 12 - i, w2: 11 - i, t: 5, kavis: 0, uc: 'delik', ara: false }, [P[0], i % 2 ? -2.5 : 2.5, P[2]], d, [0, 1, 0]));
    if (i < 2) L.push(koy('h_servo', { tip: 'SG90' }, [P[0], 8, P[2]], [-d[0], 0, -d[2]], [0, -1, 0]));
    P = [P[0] + 30 * d[0], 0, P[2] + 30 * d[2]];
  });
  const dl = [Math.cos(60 / R2D), 0, Math.sin(60 / R2D)];
  L.push(koy('akrep_igne', { R: 22, t: 5 }, [P[0], -2.5, P[2]], dl, [0, 1, 0]));
  return L;
}

function drone() {
  const L = [koy('drone_govde', { t: 4, ust: false }, [0, 0, 0])];
  const kollar = [], motor = [], perv = [], ara = [];
  for (let k = 0; k < 4; k++) {
    const [c, s] = yon(45 + 90 * k);
    kollar.push(koy('drone_kol', { L: 90, t: 5 }, [32 * c, 32 * s, 4], [c, s, 0]));
    motor.push(koy('h_bldc', {}, [122 * c, 122 * s, 9]));
    perv.push(koy('h_pervane', {}, [122 * c, 122 * s, 33], yon(20 + 60 * k).concat(0)));
  }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) ara.push(koy('ara', { d: 7, ic: '3.4', h: 31 }, [15.25 * sx, 15.25 * sy, 9]));
  return [...L, ...kollar, ...ara, ...motor, ...perv, koy('drone_govde', { t: 4, ust: true }, [0, 0, 40])];
}

function torna() {
  const E = 40, Y = 30, Z = 4 + E;
  return [
    koy('plaka', { nx: 25, ny: 7, t: 4 }, [0, 0, 0]),
    koy('nema_plaka', { eksen: E, t: 5 }, [20, Y, 4], [0, -1, 0]),
    koy('h_nema', { L: 40 }, [20, Y, Z], [0, 0, 1], [1, 0, 0]),
    koy('kaplin', { a: '5', b: '8', L: 26 }, [40, Y, Z], [0, 0, 1], [1, 0, 0]),
    koy('rulman_yatak', { tip: 'dik', eksen: E }, [65, Y, 4], [0, -1, 0]),
    koy('rulman_yatak', { tip: 'dik', eksen: E }, [105, Y, 4], [0, -1, 0]),
    koy('h_rulman', {}, [68, Y, Z], [0, 0, 1], [1, 0, 0]),
    koy('h_rulman', {}, [108, Y, Z], [0, 0, 1], [1, 0, 0]),
    koy('h_mil', { L: 100 }, [53, Y, Z], [0, 0, 1], [1, 0, 0]),
    koy('ayna', { d: 60, t: 6, delik: 'y8' }, [150, Y, Z], [0, 0, 1], [-1, 0, 0]),
    koy('h_odun', { d: 30, L: 40 }, [150, Y, Z], [0, 0, 1], [1, 0, 0]),
    koy('rulman_yatak', { tip: 'dik', eksen: E }, [225, Y, 4], [0, -1, 0]),
    koy('h_mil', { L: 20 }, [222, Y, Z], [0, 0, 1], [1, 0, 0]),
    koy('punta', { L: 18 }, [225, Y, Z], [0, 0, 1], [-1, 0, 0]),
    koy('lkose', { n: 2, m: 3, g: 3, t: 5 }, [170, 70, 4], [0, -1, 0], [0, 0, 1], { ad: 'Kalem dayama' }),
  ];
}

export const PROJELER = [
  { id: 'disli-kutusu', ad: 'Dişli aktarma deneyi', ozet: '3 dişli, el krankı. Modül 2 dişlilerin ızgarada nasıl eşleştiğini gösterir.', yap: disliKutusu },
  { id: 'robot-kol', ad: 'Robot kol (4 eksen)', ozet: 'Dişli döner tabla, omuz–dirsek kolları ve dişli kıskaç. 2 MG996R + 2 SG90.', yap: robotKol },
  { id: 'orumcek', ad: 'Örümcek robot', ozet: '4 bacak × 2 eklem = 8 SG90 servo. Kavisli, sivri uçlu bacaklar.', yap: orumcek },
  { id: 'akrep', ad: 'Akrep robot', ozet: '6 bacak, 2 dişli kıskaç ve kıvrık kuyruk iğnesi.', yap: akrep },
  { id: 'drone', ad: 'Drone (X gövde, 5")', ozet: '2207 motorlar için 244 mm çaprazlı X gövde. Kollar ayrı basılır.', yap: drone },
  { id: 'torna', ad: 'Mini torna', ozet: 'NEMA 17 motor, kaplin, iki rulman yatağı, alın plakası ve karşı punta.', yap: torna },
];

// ---------- Hassas SCARA kol (sikloid redüktörlü) ----------
function reduktor(x, zb, eh, eo, exz, N = 20, E = 1.2) {
  const ek = (e, dz, ex = [0, 0, 0]) => ({ ...(e ? { e } : {}), ex: [ex[0], ex[1], exz + dz] });
  return [
    koy('h_nema', { L: 40 }, [x, 0, zb], [1, 0, 0], [0, 0, 1], ek(eh, -70)),
    koy('sr_govde', { N, E }, [x, 0, zb], [1, 0, 0], [0, 0, 1], ek(eh, 0)),
    koy('h_pimler', { N }, [x, 0, zb + 3], [1, 0, 0], [0, 0, 1], ek(eh, 18)),
    koy('sr_eksantrik', { N, E }, [x, 0, zb + 6], [1, 0, 0], [0, 0, 1], ek(eh, 34)),
    koy('h_rulman', { tip: '6803' }, [x + E, 0, zb + 7], [1, 0, 0], [0, 0, 1], ek(eh, 48)),
    koy('sr_disk', { N, E, tol: 0.08 }, [x + E, 0, zb + 6.5], [1, 0, 0], [0, 0, 1], ek(eh, 58)),
    koy('h_rulman', { tip: '6803' }, [x - E, 0, zb + 13.3], [1, 0, 0], [0, 0, 1], ek(eh, 74)),
    koy('sr_disk', { N, E, tol: 0.08 }, [x - E, 0, zb + 12.8], [-1, 0, 0], [0, 0, 1], ek(eh, 84)),
    koy('h_rulman', { tip: '6812' }, [x, 0, zb + 19.5], [1, 0, 0], [0, 0, 1], ek(eh, 104)),
    koy('sr_cikis', {}, [x, 0, zb + 6.8], [1, 0, 0], [0, 0, 1], ek(eo, 124)),
    koy('sr_kapak', {}, [x, 0, zb + 29.5], [1, 0, 0], [0, 0, 1], ek(eh, 150)),
  ];
}
function scara() {
  const L1 = 140, L2 = 120, H = 80, zx = L1 + L2 - 40;
  const z1 = H, k1 = z1 + 34, z2 = k1 + 10, k2 = z2 + 34, ust = k2 + 10;
  return [
    koy('scara_taban', { W: 150, H }, [0, 0, 0]),
    ...reduktor(0, z1, null, 'j1', 20),
    koy('scara_kol1', { L: L1, t: 10 }, [0, 0, k1], [1, 0, 0], [0, 0, 1], { e: 'j1', ex: [0, 0, 200] }),
    ...reduktor(L1, z2, 'j1', 'j2', 240),
    koy('scara_kol2', { L: L2, t: 10 }, [L1, 0, k2], [1, 0, 0], [0, 0, 1], { e: 'j2', ex: [0, 0, 420] }),
    koy('h_nema', { L: 40 }, [zx, 0, ust], [1, 0, 0], [0, 0, -1], { e: 'j2', ad: 'Z motoru (vidalı NEMA 17)', ex: [0, 0, 500] }),
    koy('h_mil', { L: 150 }, [zx, 26, ust - 150], [1, 0, 0], [0, 0, 1], { e: 'j2', ad: 'Z kılavuz mili Ø8', ex: [0, 40, 330] }),
    koy('h_mil', { L: 150 }, [zx, -26, ust - 150], [1, 0, 0], [0, 0, 1], { e: 'j2', ad: 'Z kılavuz mili Ø8', ex: [0, -40, 330] }),
    koy('h_t8', { L: 150 }, [zx, 0, ust - 150], [1, 0, 0], [0, 0, 1], { e: 'j2', ex: [0, 0, 330] }),
    koy('h_lm8uu', {}, [zx, 26, 83], [1, 0, 0], [0, 0, 1], { e: 'z', ex: [110, 20, 200] }),
    koy('h_lm8uu', {}, [zx, -26, 83], [1, 0, 0], [0, 0, 1], { e: 'z', ex: [110, -20, 200] }),
    koy('z_araba', {}, [zx, 0, 80], [1, 0, 0], [0, 0, 1], { e: 'z', ex: [110, 0, 220] }),
    koy('h_t8somun', {}, [zx, 0, 110], [1, 0, 0], [0, 0, 1], { e: 'z', ex: [110, 0, 260] }),
    koy('h_nema', { L: 20 }, [L1 + L2, 0, 86], [1, 0, 0], [0, 0, -1], { e: 'z', ad: 'Bilek motoru (ince NEMA 17, 20 mm)', ex: [110, 0, 290] }),
    koy('alet_flansi', { d: 44 }, [L1 + L2, 0, 62], [1, 0, 0], [0, 0, 1], { e: 'j4', ex: [110, 0, 150] }),
    koy('z_alt', {}, [zx, 0, ust - 150], [1, 0, 0], [0, 0, 1], { e: 'j2', ex: [0, 0, -50] }),
  ];
}
PROJELER.unshift({
  id: 'scara', ad: 'Hassas SCARA kol (sikloid redüktörlü)',
  ozet: 'Omuz ve dirsekte 1:19 sikloid redüktör, Z ekseninde boşluksuz T8 somun, bilekte doğrudan tahrik. Erişim 260 mm. 4 NEMA 17.',
  yap: scara,
  eklemler: [
    { id: 'j1', ad: 'Omuz (J1)', tip: 'don', nokta: [0, 0, 0], eksen: [0, 0, 1], min: -150, max: 150 },
    { id: 'j2', ad: 'Dirsek (J2)', tip: 'don', nokta: [140, 0, 0], eksen: [0, 0, 1], min: -145, max: 145, ust: 'j1' },
    { id: 'z', ad: 'Dikey (Z)', tip: 'kay', nokta: [0, 0, 0], eksen: [0, 0, 1], min: -55, max: 25, ust: 'j2' },
    { id: 'j4', ad: 'Bilek (J4)', tip: 'don', nokta: [260, 0, 0], eksen: [0, 0, 1], min: -180, max: 180, ust: 'z' },
  ],
  uc: [260, 0, 62],
  gosteri: [
    { j1: 0, j2: 0, z: 0, j4: 0 }, { j1: 35, j2: -70, z: 0, j4: 30 }, { j1: 35, j2: -70, z: -50, j4: 30 }, { j1: 35, j2: -70, z: 0, j4: 30 },
    { j1: -45, j2: 80, z: 0, j4: -60 }, { j1: -45, j2: 80, z: -50, j4: -60 }, { j1: -45, j2: 80, z: 0, j4: -60 }, { j1: 0, j2: 0, z: 0, j4: 0 },
  ],
});
