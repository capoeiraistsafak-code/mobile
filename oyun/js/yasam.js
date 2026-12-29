// Yaşam kuralları: mevsim, işçiler ve üretim zinciri, ilan panosu, turnuva, binekler. Çizim yok.
import { RACES, UNITS, REGIONS, GOODS, CITIES } from './data.js';
import * as C from './core.js';
const ok = (msg, x) => ({ ok: true, msg, ...x }), no = msg => ({ ok: false, msg });
const kucuk = s => s.toLocaleLowerCase('tr');

/* ---- Mevsimler: her mevsim 5 gün sürer ---- */
export const MEVSIM_GUN = 5;
export const MEVSIM = [['İlkbahar', 1, 'Tarlalar normal ürün verir.'], ['Yaz', 1.5, 'Tarlalar bir buçuk kat ürün verir.'], ['Sonbahar', 2, 'Hasat zamanı: tarlalar iki kat ürün verir.'], ['Kış', .25, 'Tarlalar çok az ürün verir, kar yağar.']];
export const mevsimNo = gun => Math.floor((Math.max(1, gun) - 1) / MEVSIM_GUN) % 4;
export const mevsim = gun => { const i = mevsimNo(gun), [ad, bereket, ne] = MEVSIM[i]; return { i, ad, bereket, ne, kalan: MEVSIM_GUN - (Math.max(1, gun) - 1) % MEVSIM_GUN }; };

/* ---- İşçiler: şehre bıraktığın her asker bir işte çalışabilir ---- */
// [ad, açıklama, {girdi}, {çıktı}] ; girdiler ve ürünler: odun/tas/demir kaynaktır, ötekiler şehir deposuna girer
export const IS = {
  odun: ['Oduncu', 'Günde 6 odun getirir.', {}, { odun: 6 }],
  tas: ['Taşçı', 'Günde 5 taş çıkarır.', {}, { tas: 5 }],
  maden: ['Madenci', 'Günde 3 demir çıkarır.', {}, { cevher: 3 }],
  tarla: ['Çiftçi', 'Günde 4 tahıl yetiştirir. Mevsime göre değişir.', {}, { tahil: 4 }],
  av: ['Avcı', 'Günde 1 kürk ve 2 kurutulmuş et getirir.', {}, { kurk: 1, et: 2 }],
  firin: ['Fırıncı', '3 tahıldan 4 ekmek pişirir.', { tahil: 3 }, { ekmek: 4 }],
  demirci: ['Silah ustası', '3 demir ve 2 odundan silah ya da zırh yapar.', { demir: 3, odun: 2 }, { esya: 1 }],
};
export const DEPO = 150;
export const isler = c => c.is ??= {};
export const depo = c => c.depo ??= {};
export const isciSay = c => Object.values(isler(c)).reduce((a, b) => a + b, 0);
export const bosIsci = c => Math.max(0, c.gar.length - isciSay(c));
export const depoDolu = c => Object.values(depo(c)).reduce((a, b) => a + b, 0);
export function isVer(S, cid, k, n) {
  const c = S.cities[cid]; if (!c || !IS[k]) return no('Bu şehir senin değil.'); const L = isler(c), v = (L[k] || 0) + n;
  if (v < 0) return no('Bu işte çalışan yok.'); if (n > 0 && bosIsci(c) < n) return no('Boşta asker yok. Önce orduya katılmış askerlerinden şehre bırak.');
  L[k] = v; if (!v) delete L[k]; return ok(`${IS[k][0]}: ${v} kişi çalışıyor.`);
}
/** Bir günlük üretim. Zincir sırayla işler: çiftçinin bugünkü tahılını fırıncı aynı gün pişirir. */
export function uret(S) {
  const rapor = {}; for (const id in S.cities) {
    const c = S.cities[id], L = isler(c), D = depo(c); let fazla = isciSay(c) - c.gar.length; for (const k in L) while (fazla > 0 && L[k] > 0) { L[k]--; fazla--; } for (const k in L) if (!L[k]) delete L[k];
    const kay = k => k === 'odun' || k === 'tas' || k === 'demir';
    for (const k in IS) for (let i = 0; i < (L[k] || 0); i++) {
      const [, , gir, cik] = IS[k]; if (Object.entries(gir).some(([g, n]) => (kay(g) ? S.res[g] : D[g] || 0) < n)) break;
      if (cik.esya && S.bag.length >= C.CANTA) break;
      for (const [g, n] of Object.entries(gir)) if (kay(g)) S.res[g] -= n; else { D[g] -= n; if (!D[g]) delete D[g]; }
      for (let [g, n] of Object.entries(cik)) {
        if (g === 'cevher') g = 'demir'; if (g === 'esya') { S.bag.push(C.makeItem(C.R(0, Math.min(6, 1 + (c.b.demirci || 0)))));  rapor.esya = (rapor.esya || 0) + 1; continue; }
        if (k === 'tarla') n = Math.round(n * mevsim(S.day).bereket); if (!n) continue;
        if (kay(g)) S.res[g] += n; else { const y = Math.min(n, DEPO - depoDolu(c)); if (y <= 0) continue; D[g] = (D[g] || 0) + y; n = y; } rapor[g] = (rapor[g] || 0) + n;
      }
    }
  } return rapor;
}
export function depodanAl(S, cid, g) { const D = depo(S.cities[cid]), n = Math.min(D[g] || 0, C.cargoCap(S) - C.cargo(S)); if (n < 1) return no(D[g] ? 'Yükün dolu.' : 'Depoda bu maldan yok.'); D[g] -= n; if (!D[g]) delete D[g]; S.goods[g] = (S.goods[g] || 0) + n; return ok(`${n} ${kucuk(GOODS[g][0])} yüküne eklendi.`); }

/* ---- İtibar ---- */
export const itibar = (S, cid) => S.itibar?.[cid] || 0;
export const itibarEkle = (S, cid, n) => { S.itibar ??= {}; S.itibar[cid] = Math.min(100, itibar(S, cid) + n); };
export const itibarAd = v => v >= 75 ? 'Kahraman' : v >= 45 ? 'Sevilen' : v >= 20 ? 'Tanınan' : v > 0 ? 'Bilinen' : 'Yabancı';

/* ---- İlan panosu ---- */
export const GOREV_EN = 5;
const km = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function ilanlar(S, cid) {
  S.ilan ??= {}; const e = S.ilan[cid]; if (e && S.day - e.d < 3) return e.i; const c = CITIES[cid], r = REGIONS[c.reg], L = [], id = () => S.nid++;
  const foes = r.foes.filter(u => !UNITS[u].boss), u = C.pick(foes), n = Math.max(3, Math.round((5 + S.lvl * .25) / Math.sqrt(UNITS[u].pow)));
  L.push({ id: id(), t: 'av', cid, u, n, v: 0, gun: 6, altin: Math.round(60 + n * UNITS[u].pow * 16 + S.lvl * 6), xp: Math.round(30 + n * UNITS[u].pow * 8) });
  const yakin = CITIES.filter(q => q.id !== cid && !q.own).sort((a, b) => km(a, c) - km(b, c)).slice(0, 7), h = C.pick(yakin), g = r.good, m = 5 + Math.floor(C.R(0, 4)) * 5;
  L.push({ id: id(), t: 'tasi', cid, hedef: h.id, g, n: m, gun: 8, altin: Math.round(m * GOODS[g][1] * 1.7 + 50 + km(h, c) * 260), xp: 50 + m * 2 });
  const h2 = C.pick(yakin); L.push({ id: id(), t: 'haber', cid, hedef: h2.id, gun: 3, altin: Math.round(50 + km(h2, c) * 420), xp: 40 });
  if (r.foes.some(q => UNITS[q].boss) || /kovan|ag|kaplan|batak|bozkir|col/.test(r.id)) if (!(S.lair[c.reg] > S.day)) L.push({ id: id(), t: 'in', cid, reg: c.reg, gun: 12, altin: 350 + r.tier * 260 + S.lvl * 20, xp: 200 + r.tier * 90 });
  S.ilan[cid] = { d: S.day, i: L }; return L;
}
export const gorevYaz = q => q.t === 'av' ? `${q.n} ${UNITS[q.u].n} yen` : q.t === 'tasi' ? `${CITIES[q.hedef].n} şehrine ${q.n} ${kucuk(GOODS[q.g][0])} götür` : q.t === 'haber' ? `${CITIES[q.hedef].n} şehrine haber ulaştır` : `${REGIONS[q.reg].n} bölgesindeki canavar inini temizle`;
export const gorevDurum = (S, q) => q.t === 'av' ? `${Math.min(q.v, q.n)}/${q.n}` : q.t === 'tasi' ? `Yükünde ${Math.min(S.goods[q.g] || 0, q.n)}/${q.n}` : '';
export function gorevAl(S, cid, id) { S.gorev ??= []; const L = ilanlar(S, cid), i = L.findIndex(q => q.id === id); if (i < 0) return no('Bu ilan kalkmış.'); if (S.gorev.length >= GOREV_EN) return no(`Aynı anda en çok ${GOREV_EN} iş alabilirsin.`); const q = L.splice(i, 1)[0]; q.son = S.day + q.gun; S.gorev.push(q); return ok(`İş alındı: ${gorevYaz(q)}. Son gün: ${q.son}.`); }
export function gorevBirak(S, id) { const i = (S.gorev || []).findIndex(q => q.id === id); if (i < 0) return no('Böyle bir iş yok.'); const q = S.gorev.splice(i, 1)[0]; if (itibar(S, q.cid)) itibarEkle(S, q.cid, -Math.min(5, itibar(S, q.cid))); return ok('İş bırakıldı.'); }
function bitir(S, q) { S.gorev.splice(S.gorev.indexOf(q), 1); S.gold += q.altin; itibarEkle(S, q.cid, q.t === 'in' ? 20 : 9); S.stats.is = (S.stats.is || 0) + 1; const lv = C.gainXp(S, q.xp); return { q, lv, msg: `İş tamam: ${gorevYaz(q)}. ${q.altin} altın ve ${q.xp} deneyim kazandın.` }; }
/** Olay bildir: {t:'av',u} düşman yenildi, {t:'in',reg} in temizlendi, {t:'sehir',cid} şehre girildi. Biten işleri döndürür. */
export function olay(S, o) {
  const b = []; for (const q of [...(S.gorev || [])]) {
    if (o.t === 'av' && q.t === 'av' && q.u === o.u) { if (++q.v >= q.n) b.push(bitir(S, q)); }
    else if (o.t === 'in' && q.t === 'in' && q.reg === o.reg) b.push(bitir(S, q));
    else if (o.t === 'sehir' && q.hedef === o.cid) { if (q.t === 'haber') b.push(bitir(S, q)); else if (q.t === 'tasi' && (S.goods[q.g] || 0) >= q.n) { S.goods[q.g] -= q.n; if (!S.goods[q.g]) delete S.goods[q.g]; b.push(bitir(S, q)); } }
  } return b;
}

/* ---- Turnuva: üç raunt, tek başına ---- */
export const TURNUVA_UCRET = 50;
export const turnuvaHazir = (S, cid) => S.day - (S.turnuva?.[cid] ?? -99) >= 4;
export function turnuvaGir(S, cid) { if (!turnuvaHazir(S, cid)) return no('Bu şehirde yeni turnuva birkaç gün sonra kurulacak.'); if (S.gold < TURNUVA_UCRET) return no('Altının yetmiyor.'); S.gold -= TURNUVA_UCRET; (S.turnuva ??= {})[cid] = S.day; return ok('Turnuva başlıyor!'); }
export function rakipler(S, cid, raunt) { const f = REGIONS[CITIES[cid].reg].foes.filter(u => !UNITS[u].boss && RACES[UNITS[u].b]), L = f.length ? f : ['koylu', 'mizrakci', 'okcu'], lv = Math.max(1, Math.round(S.lvl * [.4, .55, .8][raunt])), s = [...L].sort((a, b) => UNITS[a].pow - UNITS[b].pow); return Array.from({ length: [1, 2, 3][raunt] }, (_, i) => ({ u: s[Math.min(s.length - 1, i % s.length)], lv, hp: 1 })); }
export function turnuvaOdul(S, cid) { const a = 220 + CITIES[cid].tier * 90 + S.lvl * 25, x = 120 + S.lvl * 25; S.gold += a; itibarEkle(S, cid, 15); S.stats.turnuva = (S.stats.turnuva || 0) + 1; S.nufuz = Math.min(500, (S.nufuz || 0) + 10); const i = C.makeItem(CITIES[cid].tier + 1); i.q = Math.max(i.q, 1); if (S.bag.length < C.CANTA) S.bag.push(i); const lv = C.gainXp(S, x); return { lv, msg: `Turnuvanın galibi sensin! ${a} altın, ${x} deneyim ve ödül olarak ${C.itemName(i)} kazandın.` }; }

/* ---- Binekler ---- */
export const BINEK = {
  yolcu: ['Yolculuk atı', 'Sakin ve dayanıklı.', 260, 9.5, 12.5], savas: ['Savaş atı', 'Çok hızlıdır, düşmanı ezer.', 950, 11, 15.5],
};
export const TEKNE_FIYAT = 480;
export function atAl(S, k) { const b = BINEK[k]; if (!b) return no('Böyle bir at yok.'); if (S.at === k) return no('Bu at zaten senin.'); if (S.gold < b[2]) return no('Altının yetmiyor.'); S.gold -= b[2]; S.at = k; return ok(`${b[0]} artık senin.`); }
export function tekneAl(S) { if (S.tekne) return no('Zaten bir yelkenlin var.'); if (S.gold < TEKNE_FIYAT) return no('Altının yetmiyor.'); S.gold -= TEKNE_FIYAT; S.tekne = 1; return ok('Yelkenli artık senin. Deniz ya da göl kıyısında binebilirsin.'); }

/* ---- Gün başı ---- */
export function gun(S) { const log = [], r = uret(S), ad = { odun: 'odun', tas: 'taş', demir: 'demir', esya: 'silah ve zırh' }; const y = Object.entries(r).map(([k, n]) => `${n} ${ad[k] || kucuk(GOODS[k][0])}`); if (y.length) log.push('İşçilerin ürettiği: ' + y.join(', ') + '.');
  for (const q of [...(S.gorev || [])]) if (S.day > q.son) { S.gorev.splice(S.gorev.indexOf(q), 1); log.push(`Süresi doldu: ${gorevYaz(q)}.`); }
  if (S.day > 1 && mevsimNo(S.day) !== mevsimNo(S.day - 1)) { const m = mevsim(S.day); log.push(`${m.ad} geldi. ${m.ne}`); } return log; }
