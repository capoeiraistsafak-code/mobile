// Ortak dokular: birden çok modelin kullandığı saç, ten ve kumaş resimleri m/ortak klasöründe bir kere durur.
// Aynı resmi isteyen bütün modeller ekran kartındaki tek kopyayı paylaşır (depo: tools/ortak-doku.mjs).
const kasa = new Map();
export const paylasilan = () => kasa.size;
export function ortakDoku(L) {
  L.register(p => { const eski = p.loadTextureImage.bind(p); p.loadTextureImage = (i, k, yuk) => { const u = p.json.images[k]?.uri; if (!u || !u.startsWith('ortak/')) return eski(i, k, yuk); const a = u + '|' + JSON.stringify(p.json.samplers?.[p.json.textures[i].sampler] || 0); if (!kasa.has(a)) kasa.set(a, eski(i, k, yuk)); return kasa.get(a) }; return { name: 'BOZ_ortak' } });
  return L;
}
