const { chromium } = require('playwright'), fs = require('fs'), D = __dirname + '/cikti/';
(async () => { const b = await chromium.launch(); let hata = 0;
  await Promise.all(JSON.parse(fs.readFileSync(D + '_is.json')).map(async ([ad, h]) => {
    const s = await b.newPage({ viewport: { width: 794, height: 1123 } }); await s.setContent(h); await s.evaluate(() => document.fonts.ready);
    await s.evaluate(() => document.querySelectorAll('.cift .an').forEach(a => { const son = () => { const r = a.getBoundingClientRect(), k = [...a.children].reduce((t, e) => t + e.getBoundingClientRect().height, 0); return k < r.height * .93 && [a, ...a.querySelectorAll('.yan,.sol')].every(e => e.scrollWidth <= e.clientWidth + 1) && a.closest('.sayfa').scrollHeight <= a.closest('.sayfa').clientHeight + 1 }; for (let z = 1.16; z >= .84; z -= .02) { a.style.zoom = z; if (son()) break } }));
    const r = await s.evaluate(() => { const o = []; document.querySelectorAll('.sayfa').forEach((p, i) => {
      const R = p.getBoundingClientRect(), alt = p.querySelector('.alt').getBoundingClientRect();
      if (alt.bottom > R.bottom - 20) o.push(`s${i + 1} dikey taşma ${Math.round(alt.bottom - R.bottom + 30)}px`);
      p.querySelectorAll('.an *, .soru *, .cv *').forEach(e => { const q = e.getBoundingClientRect(); if (q.right > R.right - 36 && q.width) o.push(`s${i + 1} sağ taşma ${e.tagName} ${Math.round(q.right - R.right + 41)} ${e.textContent.slice(0, 30)}`); if (q.bottom > alt.top + 2 && q.height) o.push(`s${i + 1} alta taşma ${Math.round(q.bottom - alt.top)}`) });
      const sk = [...p.querySelectorAll('.sk')].map(e => e.getBoundingClientRect().height); if (sk.length) o.push(`  s${i + 1} en küçük şık alanı ${Math.round(Math.min(...sk))}px`);
      p.querySelectorAll('svg.sek').forEach(v => { const W = +v.getAttribute('width'), H = +v.getAttribute('height'); v.querySelectorAll('text').forEach(t => { const q = t.getBBox(); if (q.x < -1 || q.x + q.width > W + 1 || q.y < -4 || q.y + q.height > H + 5) o.push(`s${i + 1} şekil yazısı dışarıda: ${t.textContent} x${Math.round(q.x)}..${Math.round(q.x + q.width)}/${W} y${Math.round(q.y)}..${Math.round(q.y + q.height)}/${H}`) }) }); });
      return [...new Set(o)] });
    console.log(ad + '\n' + r.join('\n')); await s.pdf({ path: D + ad + '.pdf', preferCSSPageSize: true, printBackground: true }); }));
  await b.close(); })();
