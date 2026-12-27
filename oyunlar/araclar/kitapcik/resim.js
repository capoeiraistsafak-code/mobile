// SORU KİTAPÇIĞI 1. adım — şekli olmayan soruların üç boyutlu sahnesini cevapsız ("= ?") olarak resme çevirir.
// Kullanım: node oyunlar/araclar/kitapcik/resim.js <klasör> [pay] [toplam]    örnek: seq 0 23 | xargs -P3 -I{} node …/resim.js <klasör> {} 24
// Dördüncü değer: soru (varsayılan) | ders (konu anlatımındaki tahmin soruları) | yorum (Sistemi yorumla düzenekleri)
// Resmin adı soru metninin özetidir; klasörde varsa yeniden çekilmez.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), KL = path.join(__dirname, '..', '..', 'fizik_oyunlari');
const [, , cikti, pay = 0, top = 1, tur = 'soru'] = process.argv, ozet = s => require('crypto').createHash('md5').update(s).digest('hex').slice(0, 14);
(async () => {
  fs.mkdirSync(cikti, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }), p = await b.newPage({ viewport: { width: 1120, height: 630 } }); p.on('pageerror', e => console.log('HATA', e.message));
  await p.addInitScript(() => { try { localStorage.setItem('ch_efekt', '0'); } catch (e) { /* yok say */ } }); await p.goto('file://' + KL + '/index.html'); await p.waitForFunction(() => window.SISTEM && SISTEM.motorlar.size && document.querySelector('#konular .konu'));
  const L = await p.evaluate(() => { document.getElementById('kilit').classList.add('hide'); AKIS.ayar.hikaye = false; const L = []; window.GRV = [];
    for (const k in HAZIR) (HAZIR[k].gorevler || []).forEach(M => { const Q = M.steps.filter(s => s.q).map(s => s.q); GRV.push(M); L.push(Q.map(q => [k + M.name + q.t, !SEKIL.bul(q)])); }); return L; });
  await p.addStyleTag({ content: '#stage>*:not(#gl):not(#tags){visibility:hidden!important}#stage #tags,#stage #tags *{visibility:visible}body.sekilli #tags{display:none}' });
  let n = 0; const cek = f => p.screenshot({ path: f, type: 'jpeg', quality: 68, clip: { x: 150, y: 74, width: 650, height: 432 } });
  if (tur !== 'soru') { const D = await p.evaluate(tur => { const o = []; window.GRV = []; for (const k in HAZIR) (HAZIR[k][tur === 'ders' ? 'dersler' : 'yorum'] || []).forEach(M => { const g = GRV.push(M) - 1;
        if (tur === 'ders') M.steps.forEach((s, j) => { if (s.p) o.push([k + M.name + s.p.t, g, j]); }); else if (M.etiketAd === 'SİSTEM') { const sp = Object.values(FZ.YORUM).find(y => y.sistemler && !y.yalnizSahne && y.sinav + '|' + y.konu === k); sp.sistemler.forEach((s, j) => o.push([sp.kod + s.ad, g, j])); } }); return o; }, tur);
    if (tur === 'ders') await p.addStyleTag({ content: '#stage #tags,#stage #tags *{visibility:hidden!important}' });
    for (let i = +pay; i < D.length; i += +top) { const [ad, g, j] = D[i], f = path.join(cikti, ozet(ad) + '.jpg'); if (fs.existsSync(f)) continue;
      await p.evaluate(([g, j, tur]) => { const M = GRV[g]; __oyun.startMission(M); document.getElementById('ov').classList.add('hide');
        if (tur === 'yorum') { GAME.i = 0; M.steps[0].ozel(M.S, M); for (let a = 0; a < j; a++) document.getElementById('ozSon').click(); return; }
        GAME.i = -1; for (;;) { GAME.i++; const st = M.steps[GAME.i]; if (!st || GAME.i >= j) break; if (st.do) st.do(M.S, M); if (st.until) for (let a = 0; a < 2400 && !st.until(M.S); a++) M.tick(1 / 30); else for (let t = 0; t < (st.wait || .8); t += 1 / 30) M.tick(1 / 30); }
        if (M.steps[j] && M.steps[j].do) M.steps[j].do(M.S, M); CTL.dur = true; }, [g, j, tur]).catch(e => console.log('HATA', ad, e.message.slice(0, 200)));
      await p.waitForTimeout(1700); await p.screenshot({ path: f, type: 'jpeg', quality: 68, clip: tur === 'ders' ? { x: 225, y: 84, width: 670, height: 445 } : { x: 0, y: 130, width: 640, height: 340 } }); n++; }
    console.log(`${tur} pay ${pay}: ${n} resim`); return b.close(); }
  for (let g = +pay; g < L.length; g += +top) { const ek = L[g].map(([a, r], j) => [path.join(cikti, ozet(a) + '.jpg'), r, j]).filter(([f, r]) => r && !fs.existsSync(f)); if (!ek.length) continue; let ilk = true;
    for (const [f, , j] of ek) {
      await p.evaluate(([g, j, ilk]) => { const M = GRV[g]; if (ilk) { __oyun.startMission(M); document.getElementById('ov').classList.add('hide'); GAME.i = -1; window._s = -1; } AKIS.iptal(); CTL.dur = false; document.getElementById('qc').classList.remove('cev');
        for (;;) { GAME.i++; const st = M.steps[GAME.i]; if (!st) break; if (st.sub !== undefined) sub(st.sub); if (st.do) st.do(M.S, M); if (st.until) { for (let a = 0; a < 2400 && !st.until(M.S); a++) M.tick(1 / 30); } else if (st.wait) for (let t = 0; t < st.wait; t += 1 / 30) M.tick(1 / 30); else if (st.q) { _s++; for (let t = 0; t < (st.q.durT != null ? st.q.durT : 1.5); t += 1 / 30) M.tick(1 / 30); if (_s < j) continue; ask(st.q); CTL.dur = true; break; } } }, [g, j, ilk]).catch(e => console.log('HATA', g, j, e.message.slice(0, 150)));
      await p.waitForTimeout(ilk ? 1500 : 1000); ilk = false; await p.screenshot({ path: f, type: 'jpeg', quality: 68, clip: { x: 150, y: 74, width: 650, height: 432 } }); n++; } }
  console.log(`pay ${pay}: ${n} resim`); await b.close();
})();
