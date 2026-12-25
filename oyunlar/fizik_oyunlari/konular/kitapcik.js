// ================================================================
// kitapcik.js — SORU VE ÇÖZÜM KİTAPÇIKLARI (Ayarlar'daki PDF indirme düğmeleri)
//   PDF'ler önceden hazırlanır (oyunlar/araclar/kitapcik), pdf/<bölüm>_<sınav>.pdf olarak durur.
//   Tablet dosyasında (tek HTML) PDF'ler dosyanın içindedir: <script type="text/plain" id="pdf-ders_tyt"> (araclar/tek_dosya.py). İnternet gerekmez.
// ================================================================
(function () {
  /* üçüncü sütun inen dosyanın adıdır: bazı cihazlar Türkçe harfli adı bozduğu için düz harfle yazılır */
  const BOLUM = [['ders', '📖 Konu anlatımı', 'Konu Anlatimi'], ['hikaye', '📚 Hikâyeler', 'Hikayeler'], ['yorum', '🔍 Sistemi yorumla', 'Sistemi Yorumla'], ['soru', '✏️ Soru çözümü', 'Soru Cozumu']];
  const SINAV = [['tyt', 'TYT', 'TYT'], ['ayt', 'AYT', 'AYT'], ['uni', 'Üniversite', 'Universite'], ['sec', 'Seçmeli', 'Secmeli']];
  /* PDF'i olmayan bölüm–sınav çifti (soru çözümü yalnız TYT ve AYT'de var) */
  const YOK = new Set(['soru_uni', 'soru_sec']);
  const kutu = document.getElementById('pdfKutu'); if (!kutu) return;
  const yaz = t => { kutu.querySelector('.pdfMsj').textContent = t; };
  kutu.innerHTML = BOLUM.map(([b, ad]) => `<div class="pdfSatir"><span>${ad}</span><div>${SINAV.filter(([s]) => !YOK.has(b + '_' + s)).map(([s, a]) => `<button class="btn" type="button" data-pdf="${b}_${s}">⬇ ${a}</button>`).join('')}</div></div>`).join('') + '<div class="pdfMsj" role="status"></div>';
  const indir = (adres, ad, yeni) => { const a = document.createElement('a'); a.href = adres; a.download = ad; if (yeni) { a.target = '_blank'; a.rel = 'noopener'; } document.body.appendChild(a); a.click(); a.remove(); };
  kutu.addEventListener('click', e => { const d = e.target.closest('[data-pdf]'); if (!d) return;
    const [b, s] = d.dataset.pdf.split('_'), ad = `Fizik ${SINAV.find(x => x[0] === s)[2]} - ${BOLUM.find(x => x[0] === b)[2]} - Soru ve Cozum.pdf`, ic = document.getElementById('pdf-' + d.dataset.pdf);
    if (!ic) { indir(`pdf/${d.dataset.pdf}.pdf`, ad, true); yaz(`“${ad}” açılıyor ya da iniyor.`); return; }
    d.disabled = true; yaz('Hazırlanıyor…');
    setTimeout(() => { try { const h = atob(ic.textContent.trim()), n = h.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = h.charCodeAt(i);
      const adres = URL.createObjectURL(new Blob([u], { type: 'application/pdf' })); indir(adres, ad); setTimeout(() => URL.revokeObjectURL(adres), 60000); yaz(`“${ad}” İndirilenler klasörüne iniyor.`); }
      catch (_) { yaz('İndirilemedi. Programı Chrome ile açıp yeniden deneyin.'); } d.disabled = false; }, 30); });
})();
