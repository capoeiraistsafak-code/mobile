// ================================================================
// takvim.js — TAKVİM (tek yerden): bugünün tarihi cihazın (telefon, tablet, bilgisayar) kendi takviminden okunur.
//   TAKVIM.yil, .ay, .gun : her sorulduğunda o anki tarih (programda sabit yıl yazılmaz)
//   TAKVIM.yazi()         : "25 Aralık 2026"
//   data-takvim taşıyan bütün yazılar açılışta, programa geri dönülünce ve gece yarısında kendiliğinden yenilenir.
//   Zaman makinesi "bugün" için TAKVIM.yil kullanır (HO.zamanYolu(H, 'bugun', 1480)).
// ================================================================
(function () {
  const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const K = window.TAKVIM = { get yil() { return new Date().getFullYear(); }, get ay() { return new Date().getMonth() + 1; }, get gun() { return new Date().getDate(); },
    yazi() { const d = new Date(); return `${d.getDate()} ${AY[d.getMonth()]} ${d.getFullYear()}`; },
    yenile() { const y = K.yazi(); document.querySelectorAll('[data-takvim]').forEach(e => { if (e.textContent !== y) e.textContent = y; }); clearTimeout(K._z); const d = new Date(), g = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 1); K._z = setTimeout(K.yenile, Math.min(g - d, 36e5)); } };
  K.yenile(); document.addEventListener('visibilitychange', () => { if (!document.hidden) K.yenile(); }); window.addEventListener('pageshow', K.yenile);
})();
