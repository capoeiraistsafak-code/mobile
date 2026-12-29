// Düşman kampları: haritaya sabit yayılır, seviyesi bölgeye göre artar, temizlenince bir süre sonra yeniden dolar.
import { REGIONS, UNITS, RACES } from './data.js';
export const SV = [[1, 5], [5, 10], [10, 16], [15, 22], [21, 28], [27, 35]]; // bölge zorluğuna göre en düşük ve en yüksek seviye
const ADIM = 260, YARI = 10, SC = 2650, hsh = (a, b, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s) }, sik = (x, a, b) => Math.max(a, Math.min(b, x));
// kolaydan zora: yumuşak bölgede başlangıç noktasından uzaklaştıkça, diğerlerinde bölgenin içine girdikçe artar
export function seviye(reg, x, z) { const r = REGIONS[reg], [a, b] = SV[r.tier], d = r.tier === 0 ? Math.hypot(x, z - .08 * SC) / 1300 : 1 - Math.hypot(x - r.x * SC, z - r.y * SC) / 1100; return Math.round(a + (b - a) * sik(d, 0, 1)) }
const ZAMAN = r => .8 + r.tier * .2; // gün; bir gün 15 dakika sürer
export const dakika = k => Math.round(ZAMAN(REGIONS[k.reg]) * 15);
export function kur({ uygun, bolge, uzak = [] }) { const L = []; for (let i = -YARI; i <= YARI; i++)for (let j = -YARI; j <= YARI; j++) for (let t = 0; t < 4; t++) { const x = (i + (hsh(i, j, t) - .5) * .7) * ADIM, z = (j + (hsh(i, j, t + 9) - .5) * .7) * ADIM; if (!uygun(x, z) || uzak.some(q => Math.hypot(q.x - x, q.z - z) < 110)) continue; const reg = bolge(x, z), F = REGIONS[reg].foes.filter(u => !UNITS[u].boss).sort((a, b) => UNITS[a].pow - UNITS[b].pow), [a, b] = SV[REGIONS[reg].tier], lv = seviye(reg, x, z), f = (lv - a) / (b - a || 1), n = F.length - 1, bas = F[Math.round(sik(f + (hsh(i, j, 5) - .5) * .7, 0, 1) * n)]; L.push({ id: (i + YARI) * 21 + j + YARI, x, z, reg, lv, u: bas, yan: F.filter(u => UNITS[u].pow <= UNITS[bas].pow), tur: RACES[UNITS[bas].b] || UNITS[bas].b === 'skeleton' ? 'kamp' : 'yuva', h: hsh(i, j, 7) }); break } return L }
export function birlik(k, rnd = Math.random) { const n = sik(Math.round((4 + k.lv * .32) * (.75 + k.h * .6) / Math.sqrt(UNITS[k.u].pow) * 1.45), 2, 14); return Array.from({ length: n }, (_, i) => ({ u: i === 0 || rnd() < .55 ? k.u : k.yan[Math.floor(rnd() * k.yan.length)], lv: Math.max(1, k.lv + (i === 0 ? 2 : Math.floor(rnd() * 3) - 1)), hp: 1, ...(i === 0 ? { reis: 1 } : {}) })) }
export const simdi = S => S.day + S.tod;
export const dolu = (S, k) => !(S.kamp?.[k.id] > simdi(S));
export function temizlendi(S, k) { S.kamp ??= {}; S.kamp[k.id] = +(simdi(S) + ZAMAN(REGIONS[k.reg])).toFixed(3) }
export const kalan = (S, k) => dolu(S, k) ? 0 : Math.max(1, Math.ceil((S.kamp[k.id] - simdi(S)) * 15));
export function ayikla(S) { S.kamp ??= {}; for (const i in S.kamp) if (!(S.kamp[i] > simdi(S))) delete S.kamp[i]; return S }
export const ad = k => UNITS[k.u].n + (k.tur === 'yuva' ? ' yuvası' : ' kampı');
