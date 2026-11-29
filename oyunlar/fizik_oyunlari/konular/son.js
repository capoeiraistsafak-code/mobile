// Bütün konu dosyaları yüklendikten sonra: "Tuzak sorular" görevleri her konunun soru listesinin EN SONUNA alınır
// ve görev numaraları sıraya göre yeniden verilir (yıldızlar yk anahtarıyla saklandığı için kaybolmaz).
(function () {
  const tuzakMi = m => m.tuzak || /^Tuzak/i.test(m.name || '');
  Object.values(FZ.HAZIR).forEach(h => {
    if (!h.gorevler) return;
    const L = h.gorevler.filter(m => !tuzakMi(m)).concat(h.gorevler.filter(tuzakMi));
    h.gorevler.length = 0; L.forEach(m => h.gorevler.push(m));
    h.gorevler.forEach((m, i) => { if (m.yk) m.no = i + 1; });
    (h.dersler || []).forEach((m, i) => { if (m.yk) m.no = i + 1; });
  });
  // Atış sahnesi (tekerlekli top): eğik atış sorularına "topun yüksekliği önemsenmez" notu eklenir
  try { const at = FZ.taban('AYT', 'İki Boyutta Hareket (Atışlar)'), NOT = ' (Topun yüksekliği önemsenmeyecek; atış yerden yapılmış kabul edilecek.)';
    if (at) Object.values(FZ.HAZIR).forEach(h => [...(h.dersler || []), ...(h.gorevler || [])].forEach(m => {
      if (Object.getPrototypeOf(m) !== at || !m.steps) return; const S = { mod: 'egik', h0: 0, iz: [] };
      m.steps.forEach(st => { if (st.do) try { st.do(S); } catch (e) {}
        const q = st.q || st.p; if (!q || typeof q.t !== 'string' || S.mod !== 'egik' || !(S.th > 0 && S.th < 90) || /yatay atı|serbest|düşey/i.test(q.t) || /yüksekliği önemsen/.test(q.t)) return;
        q.t += NOT; }); })); } catch (e) {}
  // ana menüdeki konu yıldız/soru sayıları, sonradan eklenen bütün görevlerle yeniden hesaplansın
  try { if (FZ.anaKur) FZ.anaKur(); } catch (e) {}
})();
