// Boz Motor film rengi (Color Grading): gölge, orta ton ve parlak yerlerin rengi; günün saatine, havaya ve bölgeye göre değişir. Saf modül.
export const DUZ = { golge: [0, 0, 0], orta: [1, 1, 1], isik: [1, 1, 1], doy: 1, kon: 1 };
// gündüz filmlerdeki gibi: gölge hafif mavi yeşil, parlak yer hafif sıcak
const GUN = { golge: [-.006, .004, .014], orta: [1, 1, .985], isik: [1.035, 1.005, .95], doy: 1.06, kon: 1.1 };
const AKSAM = { golge: [-.004, -.004, .022], orta: [1.005, 1, .99], isik: [1.04, 1, .94], doy: 1.03, kon: 1.1 };
const GECE = { golge: [-.006, .002, .022], orta: [.95, 1, 1.07], isik: [.95, 1, 1.07], doy: .84, kon: 1.1 };
const KAPALI = { golge: [-.002, .004, .01], orta: [.985, 1, 1.01], isik: [.97, 1, 1.03], doy: .8, kon: 1.13 };
export const BOLGE = { ayaz: { isik: [.97, 1, 1.05], doy: .92 }, col: { isik: [1.06, 1, .9], doy: 1 }, kul: { isik: [1.05, .97, .92], doy: .78, kon: 1.08 }, batak: { orta: [.97, 1.03, .93], doy: .86 }, ag: { orta: [.96, 1.01, 1], doy: .82, kon: 1.05 }, elf: { orta: [.98, 1.03, 1], doy: 1.06 }, kovan: { isik: [1.05, 1.01, .92], doy: 1.05 } };
const kar = (a, b, t) => ({ golge: a.golge.map((v, i) => v + (b.golge[i] - v) * t), orta: a.orta.map((v, i) => v + (b.orta[i] - v) * t), isik: a.isik.map((v, i) => v + (b.isik[i] - v) * t), doy: a.doy + (b.doy - a.doy) * t, kon: a.kon + (b.kon - a.kon) * t });
const s1 = v => Math.min(1, Math.max(0, +v || 0));
/** gece, aksam, bulut: 0-1; bolge: bölge adı; guc: ayarın gücü (0 rengi hiç değiştirmez) */
export function renkBul({ gece = 0, aksam = 0, bulut = 0, bolge = '', guc = 1 } = {}) {
  let r = kar(kar(kar(GUN, AKSAM, s1(aksam)), KAPALI, s1((bulut - .45) * 1.8) * (1 - s1(gece))), GECE, s1(gece)); const b = BOLGE[bolge];
  if (b) r = { golge: r.golge, orta: r.orta.map((v, i) => v * (b.orta?.[i] ?? 1)), isik: r.isik.map((v, i) => v * (b.isik?.[i] ?? 1)), doy: r.doy * (b.doy ?? 1), kon: r.kon * (b.kon ?? 1) };
  return kar(DUZ, r, Math.max(0, +guc || 0));
}
export const RENKG = `uniform vec3 rGo,rOr,rIs;uniform vec2 rDk;vec3 filmRengi(vec3 c){c=max(c*rIs+rGo*(1.-c)*(1.-c),0.);c=pow(c,1./rOr);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,rDk.x);vec3 s=clamp(c,0.,1.);s=s*s*(3.-2.*s);return max(mix(c,s,(rDk.y-1.)*2.2),0.);}`;
