// Kayıt: masaüstünde Belgelerim\My Games klasörüne, tarayıcıda tarayıcının kendi deposuna yazılır.
// Tarayıcı deposu masaüstünde de ikinci kopya olarak tutulur; klasöre yazılamazsa oyun oradan sürer.
const M = globalThis.bozSancak?.kayit, D = () => globalThis.localStorage, al = k => { try { return D().getItem(k) } catch { return null } }, koy = (k, t) => { try { D().setItem(k, t); return true } catch { return false } };
let hata = false; export const klasor = () => M?.klasor || null, klasorHata = () => hata, klasorAc = () => M?.ac();
export function oku(k) { if (!M) return al(k); const f = M.oku(k); return al(k + '-dis') === '1' || f === null ? al(k) ?? f : f }
/** Dönen: 'dosya', 'depo' ya da null (hiçbir yere yazılamadı) */
export function yaz(k, t) { const d = koy(k, t); if (!M) return d ? 'depo' : null; const f = M.yaz(k, t); hata = !f; if (f) { if (al(k + '-dis') === '1') koy(k + '-dis', '0') } else koy(k + '-dis', '1'); return f ? 'dosya' : d ? 'depo' : null }
