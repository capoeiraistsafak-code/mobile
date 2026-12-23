// BÜTÜN SAHNELERİN DENETİMİ — yeni sahne, model ya da motor eklenince çalıştırılır.
// Her kartı açar; hata, hız sınırı (HizMotoru.SINIR), eksik kart bilgisi ve birleştirilebilecek hareketsiz parçaları yazar. Kaynak kodda hız kuralına aykırı kullanımları da bulur.
// Kullanım: node oyunlar/araclar/denetim.js [pay] [toplam]     örnek (4 işlemcide): seq 0 11 | xargs -P4 -I{} node oyunlar/araclar/denetim.js {} 12
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), KL = path.join(__dirname, '..', 'fizik_oyunlari'), pay = +(process.argv[2] || 0), top = +(process.argv[3] || 1);
// kural: [desen, açıklama, izinli dosyalar]
const KURAL = [[/readRenderTargetPixels/, 'ekran kartını bekleterek okuma: HIZ.oku kullanın', []], [/new (?:THREE|T)\.WebGLRenderer/, 'ikinci çizim motoru açılmaz', ['index.html']], [/\bR3\.render\(|\.R\.render\(/, 'çizim yalnız HIZ.ciz ile yapılır', ['hiz.js', 'serbest.js']], [/checkShaderErrors = true|shadowMap\.autoUpdate = true/, 'hız ayarı değiştirilmez', []]];
if (pay === 0) for (const f of ['index.html', ...fs.readdirSync(path.join(KL, 'konular')).map(q => 'konular/' + q)]) fs.readFileSync(path.join(KL, f), 'utf8').split('\n').forEach((s, i) => KURAL.forEach(([d, a, izin]) => { if (d.test(s.replace(/\/\/.*$/, '')) && !izin.includes(path.basename(f))) console.log(`KURAL ${f}:${i + 1} ${a}`); }));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }), p = await b.newPage({ viewport: { width: 480, height: 270 } }); let ad = 'açılış', n = 0;
  p.on('pageerror', e => console.log('HATA', ad, e.message)); p.on('console', m => { if (m.type() === 'error' || /SİSTEM|ısıtma/.test(m.text())) console.log('HATA', ad, m.text().slice(0, 220)); });
  await p.addInitScript(() => { localStorage.setItem('ch_grafik', 'yuksek'); }); await p.goto('file://' + KL + '/index.html'); await p.waitForFunction(() => window.SISTEM && SISTEM.motorlar.size && document.querySelector('#konular .konu'));
  const L = await p.evaluate(() => { document.getElementById('kilit').classList.add('hide'); window.KART = []; for (const k in HAZIR) for (const t of ['dersler', 'hikaye', 'lab', 'yorum', 'gorevler']) (HAZIR[k][t] || []).forEach(m => KART.push([`${k} · ${t} · ${m.name}`, m])); return KART.map(q => q[0]); });
  const asan = [];
  for (let i = pay; i < L.length; i += top) { ad = L[i]; n++;
    const r = await p.evaluate(async i => { const bek = ms => new Promise(r => setTimeout(r, ms)); __oyun.startMission(KART[i][1]); document.getElementById('ovGo').click(); await bek(260);
      const Y = new Map(), G = KART[i][1].group, gez = f => G.traverseVisible(o => { if (HIZ._birlesir(o) && !o.children.length) f(o); }); gez(o => Y.set(o, o.matrixWorld.elements.slice())); await bek(160);
      const A = new Map(); gez(o => { const e = Y.get(o); if (!e || o.matrixWorld.elements.some((v, j) => Math.abs(v - e[j]) > 1e-4)) return; const k = o.parent.id + '|' + HIZ._anahtar(o); A.set(k, (A.get(k) || 0) + 1); }); let kaz = 0; A.forEach(v => { kaz += v - 1; });
      return Object.assign(HIZ.rapor(), { kaz }); }, i).catch(e => ({ asan: ['açılmadı: ' + e.message.slice(0, 120)] }));
    if (r.asan.length) asan.push(`SINIR ${ad}: ${r.asan.join(', ')}${r.kaz > 20 ? ` (FZ.sabit ile ${r.kaz} çizim azalabilir)` : ''}`); }
  asan.forEach(s => console.log(s)); console.log(`pay ${pay}: ${n}/${L.length} kart denetlendi`); await b.close();
})();
