// Donmaya karşı: bir karede hata olursa çizim sürer, ekran kartı görüntüyü bırakırsa ya da hata hiç geçmezse
// oyun kaydedilir ve sayfa yeniden açılıp kaldığı yerden devam eder.
const AN = 'boz-kurtar', oku = () => { try { return JSON.parse(sessionStorage.getItem(AN)) || {} } catch { return {} } }, koy = o => { try { sessionStorage.setItem(AN, JSON.stringify(o)); return true } catch { return false } };
export const SINIR = { ust: 3, sure: 300000, kare: 45 }; // art arda 45 bozuk kare: yeniden aç. 5 dakikada 3 kereden çok yeniden açılmaz
const defter = [], gor = new Map();
/** Aynı hata bir kere yazılır; masaüstünde kayıt klasöründeki hata.txt dosyasına da gider */
export function yazHata(e, yer = '') { const t = `${yer} ${e?.stack || e}`.slice(0, 1500), n = (gor.get(t) || 0) + 1; gor.set(t, n); if (n > 1 || gor.size > 60) return n; defter.push(t); console.error('Boz Motor yakaladı:', t); try { globalThis.bozSancak?.hata?.(t) } catch {} return n }
export const hatalar = () => defter.slice();
/** Yeniden açılıştan sonra çağrılır: bu bir toparlanma mıydı? Bilgi bir kere okunur */
export function toparlandi() { const o = oku(), d = o.devam; if (d) { delete o.devam; koy(o) } if (globalThis.location?.hash === '#devam') { history.replaceState(null, '', location.pathname); return d || { neden: 'coktu' } } return d || null }
/** Yeniden açmaya izin var mı? Çok sık olursa yoktur, sonsuz döngüye girilmez */
export function izin(o, t) { o.z = (o.z || []).filter(q => t - q < SINIR.sure); if (o.z.length >= SINIR.ust) return false; o.z.push(t); return true }
/** kaydet: oyunu yaz. perde(yazi, dugme): iletiyi göster. ac: sayfayı yeniden aç */
export function koruyucu({ tuval, kaydet, perde, ac = () => location.reload() }) {
  let art = 0, bitti = false, kayip = null;
  const K = {
    ac(neden, veri) { if (bitti) return false; bitti = true; try { kaydet?.() } catch (e) { yazHata(e, 'kayıt') } const o = oku(), ok = izin(o, Date.now()); o.devam = { neden, ...veri }; ok && koy(o); if (ok) { perde?.('Oyun takıldı, kendini toparlıyor. Kaldığın yerden devam edeceksin.'); setTimeout(ac, 400) } else { koy({ ...o, devam: { neden, ...veri }, z: [] }); perde?.('Oyun üst üste takıldı. Kaydın güvende. Ayarlardan grafik kalitesini düşürmek yardımcı olabilir.', ac) } return ok },
    /** Bir kareyi çalıştır: hata çıkarsa yakalanır, oyun durmaz */
    kare(f, t) { if (bitti || kayip) return false; try { f(t); art = 0; return true } catch (e) { yazHata(e, 'kare'); if (++art >= SINIR.kare) K.ac('hata'); return false } },
    /** Tek bir varlığın hatası bütün kareyi bozmasın */
    dene(f, yer) { try { f(); return true } catch (e) { yazHata(e, yer); return false } } };
  tuval?.addEventListener('webglcontextlost', e => { e.preventDefault(); if (bitti) return; yazHata('Ekran kartı görüntüyü bıraktı', 'çizim'); kayip = setTimeout(() => K.ac('ekran'), 600); perde?.('Ekran kartı görüntüyü bıraktı, oyun kendini toparlıyor.') });
  return K;
}
