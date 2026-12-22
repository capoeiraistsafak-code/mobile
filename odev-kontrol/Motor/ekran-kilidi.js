/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// EKRAN DÖNDÜRME KİLİDİ — "Tam ekran" düğmesinin yanındaki tuş. Basınca ekran o anki yönünde kilitlenir, yeniden basınca serbest kalır.
// Tarayıcılar yönü yalnız tam ekranda kilitletir: gerekirse önce tam ekrana geçilir. Tam ekrandan çıkınca tarayıcı kilidi kendisi kaldırır; tuş da açık görünür.
// Kullanım: EKRANKILIT.bagla(düğme1, düğme2, …). Başka programa aynen kopyalanabilir (bağımlılığı yok).
(function () {
  const D = [], O = () => screen.orientation, tam = () => document.fullscreenElement || document.webkitFullscreenElement; let kilitli = false, mz = 0;
  const RESIM = k => `<svg viewBox="0 0 24 24" width="1.25em" height="1.25em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-.25em"><path d="M3.5 10.5A9 9 0 0 1 19 5.6M20.5 13.5A9 9 0 0 1 5 18.4"/><path d="M19.6 2v4h-4M4.4 22v-4h4"/><rect x="8.3" y="11" width="7.4" height="5.6" rx="1.2" fill="currentColor" stroke="none"/><path d="${k ? 'M9.8 11V9.4a2.2 2.2 0 0 1 4.4 0V11' : 'M9.8 11V8.8a2.2 2.2 0 0 1 4.2-.9'}" stroke-width="1.7"/></svg>`;
  function yaz() { D.forEach(b => { b.innerHTML = RESIM(kilitli); b.title = kilitli ? 'Ekran döndürme kilitli · açmak için dokunun' : 'Ekran döndürmeyi kilitle'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', kilitli); b.style.background = kilitli ? '#F5C400' : ''; b.style.color = kilitli ? '#141414' : ''; }); }
  function mesaj(t) { let m = document.getElementById('ekKilitMsj'); if (!m) { m = document.createElement('div'); m.id = 'ekKilitMsj'; m.style.cssText = 'position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:9999;max-width:86vw;padding:12px 22px;border-radius:14px;background:rgba(20,24,32,.95);border:2px solid #F5C400;color:#fff;font:700 18px/1.35 Inter,system-ui,sans-serif;text-align:center;pointer-events:none'; document.body.appendChild(m); } m.textContent = t; m.style.display = ''; clearTimeout(mz); mz = setTimeout(() => { m.style.display = 'none'; }, 3200); }
  async function degis() {
    if (kilitli) { try { O().unlock(); } catch (e) { /* zaten açık */ } kilitli = false; yaz(); return mesaj('Ekran döndürme serbest'); }
    if (!O() || !O().lock) return mesaj('Bu tarayıcı ekranı kilitleyemiyor. Tabletin kendi döndürme kilidini kullanın.');
    const yon = O().type;   // tam ekrana geçerken yön değişse bile basıldığı andaki yön esas alınır
    try { if (!tam()) { const d = document.documentElement; await (d.requestFullscreen || d.webkitRequestFullscreen).call(d); } await O().lock(yon); kilitli = true; yaz(); mesaj(`Ekran ${yon.startsWith('landscape') ? 'yatay' : 'dikey'} yönde kilitlendi`); }
    catch (e) { kilitli = false; yaz(); mesaj('Bu cihaz ekranı kilitlemeye izin vermedi. Tabletin kendi döndürme kilidini kullanın.'); } }
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(o => document.addEventListener(o, () => { if (!tam() && kilitli) { kilitli = false; yaz(); } }));
  window.EKRANKILIT = { bagla: (...b) => { b.filter(Boolean).forEach(q => { D.push(q); q.addEventListener('click', degis); }); yaz(); }, degis, get kilitli() { return kilitli; } };
})();
