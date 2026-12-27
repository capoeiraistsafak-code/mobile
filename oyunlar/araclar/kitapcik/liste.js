// SORU KİTAPÇIĞI 2. adım — programdaki bütün resimli soruların adını ve kitapçıkta geçen harfleri yazar (kaynak.py kullanır).
// Kullanım: node oyunlar/araclar/kitapcik/liste.js <çıktı.json>
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), KL = path.join(__dirname, '..', '..', 'fizik_oyunlari');
(async () => { const b = await chromium.launch(), p = await b.newPage(); await p.addInitScript(() => { try { localStorage.setItem('ch_efekt', '0'); } catch (e) { /* yok say */ } }); await p.goto('file://' + KL + '/index.html'); await p.waitForFunction(() => window.SISTEM && SISTEM.motorlar.size && document.querySelector('#konular .konu'));
  const V = await p.evaluate(() => { const Q = FZ.KITAPCIK, id = [], H = new Set(), say = {}; window.FZ_KITAPCIK = { no: {}, resim: [] };
    for (const t of ['ders', 'hikaye', 'yorum', 'soru']) for (const s in KONULAR) for (const [k, D] of Q.konular(t, s)) { const e = document.createElement('div'); e.innerHTML = Q.konuYaz(k.split('|')[1], D, t) + D.map(M => M.L.map(q => q.sek || '').join('')).join(''); for (const c of e.textContent) H.add(c);
      D.forEach((M, g) => M.L.forEach(q => { say[t] = (say[t] || 0) + 1; if (q.id && !q.sek && !q.tablo) id.push([q.id, Q.ozet(q.id).toString(36), t + '|' + k + '|' + g]); })); }
    return { id, harf: [...H].filter(c => /\S/.test(c)).sort().join(''), say }; });
  fs.writeFileSync(process.argv[2], JSON.stringify(V)); console.log(V.id.length, 'resimli soru', new Set(V.id.map(x => x[1])).size, 'ayrı ad', V.say, V.harf); await b.close(); })();
