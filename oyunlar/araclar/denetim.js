// BÜTÜN SAHNELERİN DENETİMİ — yeni sahne, model ya da motor eklenince çalıştırılır.
// Her kartı açar; hata, hız sınırı (HizMotoru.SINIR), eksik kart bilgisi ve birleştirilebilecek hareketsiz parçaları yazar. Kaynak kodda hız kuralına aykırı kullanımları da bulur.
// Donanım denetimi (DonanimMotoru.SINIR): bir karede işlemcinin harcadığı süre, ekran kartına giden nokta ve resim verisi. Her karede yinelenen yük ölçülür (ortanca), açılıştaki tek seferlik yük sayılmaz.
// Kullanım: node oyunlar/araclar/denetim.js [pay] [toplam]     örnek (4 işlemcide): seq 0 11 | xargs -P4 -I{} node oyunlar/araclar/denetim.js {} 12
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), KL = path.join(__dirname, '..', 'fizik_oyunlari'), pay = +(process.argv[2] || 0), top = +(process.argv[3] || 1);
// kural: [desen, açıklama, izinli dosyalar]
const KURAL = [[/readRenderTargetPixels/, 'ekran kartını bekleterek okuma: HIZ.oku kullanın', []], [/new (?:THREE|T)\.WebGLRenderer/, 'ikinci çizim motoru açılmaz', ['index.html', 'nebula.js' /* yazıların üstünde saydam oynar; efekt bitince bırakılır */]], [/\bR3\.render\(|\.R\.render\(/, 'çizim yalnız HIZ.ciz ile yapılır', ['hiz.js', 'serbest.js']], [/needsUpdate = true;.*computeVertexNormals/, 'yüzeyi her karede işlemci eğiyor: DONANIM.yuzey kullanın', ['kitap1.js']], [/checkShaderErrors = true|shadowMap\.autoUpdate = true/, 'hız ayarı değiştirilmez', []]];
if (pay === 0) for (const f of ['index.html', ...fs.readdirSync(path.join(KL, 'konular')).map(q => 'konular/' + q)]) fs.readFileSync(path.join(KL, f), 'utf8').split('\n').forEach((s, i) => KURAL.forEach(([d, a, izin]) => { if (d.test(s.replace(/\/\/.*$/, '')) && !izin.includes(path.basename(f))) console.log(`KURAL ${f}:${i + 1} ${a}`); }));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] }), p = await b.newPage({ viewport: { width: 480, height: 270 } }); let ad = 'açılış', n = 0;
  p.on('pageerror', e => console.log('HATA', ad, e.message)); p.on('console', m => { if (m.type() === 'error' || /SİSTEM|ısıtma/.test(m.text())) console.log('HATA', ad, m.text().slice(0, 220)); });
  await p.addInitScript(() => { localStorage.setItem('ch_grafik', 'yuksek'); localStorage.setItem('ch_efekt', '0'); }); await p.goto('file://' + KL + '/index.html'); await p.waitForFunction(() => window.SISTEM && SISTEM.motorlar.size && document.querySelector('#konular .konu'));
  const L = await p.evaluate(() => { document.getElementById('kilit').classList.add('hide'); window.KART = []; for (const k in HAZIR) for (const t of ['dersler', 'hikaye', 'lab', 'yorum', 'gorevler']) (HAZIR[k][t] || []).forEach(m => KART.push([`${k} · ${t} · ${m.name}`, m])); 
    const gl = HIZ.R.getContext(), sar = (ad, f) => { const o = gl[ad]; gl[ad] = function (...a) { f(a); return o.apply(gl, a); }; }; window.DY = { v: 0, r: 0 };
    sar('bufferSubData', a => { const d = a[2]; if (d && d.byteLength) DY.v += a[4] ? a[4] * d.BYTES_PER_ELEMENT : d.byteLength; }); sar('bufferData', a => { if (a[1] && a[1].byteLength) DY.v += a[1].byteLength; });
    for (const f of ['texImage2D', 'texSubImage2D']) sar(f, a => { const s = a[a.length - 1]; if (s && s.width) DY.r += s.width * s.height * 4; else if (s && s.byteLength) DY.r += s.byteLength; }); return KART.map(q => q[0]); });
  const asan = [];
  for (let i = pay; i < L.length; i += top) { ad = L[i]; n++;
    const r = await p.evaluate(async i => { const bek = ms => new Promise(r => setTimeout(r, ms)); __oyun.startMission(KART[i][1]); document.getElementById('ovGo').click(); await bek(260);
      const Y = new Map(), G = KART[i][1].group, gez = f => G.traverseVisible(o => { if (HIZ._birlesir(o) && !o.children.length) f(o); }); gez(o => Y.set(o, o.matrixWorld.elements.slice())); await bek(160);
      const A = new Map(); gez(o => { const e = Y.get(o); if (!e || o.matrixWorld.elements.some((v, j) => Math.abs(v - e[j]) > 1e-4)) return; const k = o.parent.id + '|' + HIZ._anahtar(o); A.set(k, (A.get(k) || 0) + 1); }); let kaz = 0; A.forEach(v => { kaz += v - 1; });
      const R = HIZ.rapor(), k = { dt: 1 / 60, rdt: 1 / 60, oyun: true }, is = [], ve = [], re = [], ciz = HIZ.ciz, orta = d => d.sort((a, b) => a - b)[d.length >> 1];
      if (GAME.mode === 'game') { for (let q = 0; q < 7; q++) { DY.v = DY.r = 0; SISTEM.kare(k); ve.push(DY.v / 1024); re.push(DY.r / 1024); }   // karta giden veri
        HIZ.ciz = () => true; for (let q = 0; q < 15; q++) { const t = performance.now(); SISTEM.kare(k); is.push(performance.now() - t); } HIZ.ciz = ciz;   // çizim kapalıyken işlemci süresi
        const o = { islemci: orta(is), veri: orta(ve), resim: orta(re) }, S = DonanimMotoru.SINIR; for (const s in S) if (o[s] > S[s]) R.asan.push(`donanım: ${s} ${o[s].toFixed(1)} > ${S[s]}`); }
      return Object.assign(R, { kaz }); }, i).catch(e => ({ asan: ['açılmadı: ' + e.message.slice(0, 120)] }));
    if (r.asan.length) asan.push(`SINIR ${ad}: ${r.asan.join(', ')}${r.kaz > 20 ? ` (FZ.sabit ile ${r.kaz} çizim azalabilir)` : ''}`); }
  asan.forEach(s => console.log(s)); console.log(`pay ${pay}: ${n}/${L.length} kart denetlendi`); await b.close();
})();
