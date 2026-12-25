/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// SİSTEMİ YORUMLA MOTORU — bütün konular için ortak (konu satırının ortasındaki düğme).
// Oyunun kendi 3D motoru kullanılır (yakınlaştır/döndür, Çiz, Ortala). Her konu yalnız şunları verir:
//   ibre (kaydırıcılar), secim (düğme grupları), hesap(v), kartlar(v,H), izle (değişimi söylenecek nicelikler),
//   form(v,H) (sarı çerçeveli formüller), kur(g) + ciz(o, L, Hs, S) (3D sahne), sistemler (yorumlanacak düzenekler).
// 1) GÖZLEM (değiştir, gözle): ibreler hep üstte; altında dört sekme: Değerler (kartlar, referans) · Etki tablosu (her ibrenin neyi nasıl değiştirdiği, denedikçe dolar) · Grafik (son oynatılan ibreye göre eğri) · Formül.
// 2) SİSTEM (yorumla): soru yok; değerleri verilmiş K, L, M düzenekleri. Öğretmen kalemle yorumlar; sonra sırayla Oklar → Sonuçlar (tablo + sıralama) → Yorum açılır. "Değiştir" ile K, L, M'nin değerleri oynatılıp yorum sınanır.
(function () {
  const { sahne, ders, F } = FZ;
  const fs = (x, n = 2) => (+(+x).toFixed(n)).toString().replace('.', ',');
  const UST = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  // bilimsel gösterim: 6,6 · 10⁻³⁴ (çok büyük / çok küçük sayılar); n: anlamlı basamak
  const fb = (x, n = 3) => { x = +x; if (!isFinite(x)) return '∞'; const a = Math.abs(x); if (a === 0) return '0';
    if (a >= 1e-2 && a < 1e5) return fs(+x.toPrecision(n), 6);
    let e = Math.floor(Math.log10(a)), m = +(x / 10 ** e).toPrecision(n); if (Math.abs(m) >= 10) { m /= 10; e++; }
    return `${fs(m, 4)} · 10${String(e).split('').map(c => UST[c]).join('')}`; };
  // ---------- PANEL (tek panel: ibreler + kartlar + formül; sahne oyunun 3D motorunda) ----------
  const css = document.createElement('style');
  css.textContent = `
#ozelPanel{position:absolute;right:24px;top:140px;width:760px;bottom:24px;z-index:3;display:flex;flex-direction:column;overflow:hidden;background:rgba(31,35,44,.94);border:3px solid #F5C400;border-radius:22px;padding:14px 16px;color:#fff;font-family:Inter;box-shadow:0 16px 40px rgba(0,0,0,.45)}
#ozGovde{flex:1;min-height:0;overflow-y:scroll;overscroll-behavior:contain;touch-action:pan-y;padding-right:28px;scrollbar-width:auto;scrollbar-color:#F5A300 #2b3240}
#ozGovde::-webkit-scrollbar{width:16px}#ozGovde::-webkit-scrollbar-track{background:#2b3240;border-radius:8px}#ozGovde::-webkit-scrollbar-thumb{background:#F5A300;border-radius:8px}
#ozAlt{flex:none;border-top:2px solid #3d4656;padding-top:8px;margin-top:4px}#ozAlt .alt{margin-top:0;margin-bottom:6px;align-items:center}#ozAlt .alt:last-child{margin-bottom:0}

#ozelPanel .kut{background:rgba(15,18,25,.7);border:2px solid #3d4656;border-radius:16px;padding:10px 14px;margin-bottom:9px}
#ozelPanel .sat{display:grid;grid-template-columns:200px 1fr 150px;align-items:center;gap:12px;font:800 22px Inter;min-height:44px}
#ozelPanel .sat b{color:#F5C400;text-align:right;font:900 23px Inter;white-space:nowrap}
#ozelPanel input[type=range]{width:100%;height:40px;accent-color:#F5C400;margin:0}
#ozelPanel .hz{display:flex;gap:8px;flex-wrap:wrap;margin:2px 0 6px}
#ozelPanel .hz button,#ozelPanel .dg button{font:800 19px Inter;color:#fff;background:#2b3240;border:2px solid #55627a;border-radius:999px;padding:6px 13px}
#ozelPanel .hz button.on,#ozelPanel .dg button.on{background:#F5C400;color:#141414;border-color:#F5C400}
#ozelPanel .dg{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font:800 20px Inter}
#ozelPanel .kartlar{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:9px}
#ozelPanel .kart{background:rgba(15,18,25,.7);border:2px solid #3d4656;border-radius:16px;padding:6px 12px;min-width:0}
#ozelPanel .kart i{display:block;font:800 16px Inter;color:#94a3b8;font-style:normal}
#ozelPanel .kart b{display:block;font:900 26px Inter;white-space:nowrap}
#ozelPanel .kart>span{display:block;font:700 15px Inter;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ozelPanel .kart.p{border-color:#22c55e}#ozelPanel .kart.p b{color:#4ade80}#ozelPanel .kart.g b{color:#ff8a8a}
#ozelPanel .kart.dg1{animation:ozDeg .7s}@keyframes ozDeg{0%{background:rgba(245,196,0,.35)}}
#ozelPanel .cubuk{display:grid;grid-template-columns:180px 1fr 115px;gap:10px;align-items:center;font:800 19px Inter;margin:3px 0}
#ozelPanel .cubuk i{display:block;position:relative;height:18px;border-radius:9px;background:#334155}
#ozelPanel .cubuk i u{position:absolute;left:0;top:0;bottom:0;border-radius:9px;transition:width .3s}#ozelPanel .cubuk b{text-align:right;white-space:nowrap}
#ozelPanel .bilgi{font:800 21px/1.35 Inter;border-color:#60a5fa;background:rgba(37,99,235,.18)}
#ozelPanel .bilgi.vurgu{border-color:#F5C400;background:rgba(245,196,0,.18);animation:ozDeg 1s}#ozelPanel .bilgi:empty{display:none}
#ozelPanel .form{font:700 23px/1.5 Inter}#ozelPanel .form .fm{margin:3px 0}
#ozelPanel table{width:100%;border-collapse:collapse;font:800 21px Inter;margin:4px 0}
#ozelPanel td,#ozelPanel th{border:2px solid #3d4656;padding:3px 8px;text-align:center}#ozelPanel th{color:#F5C400}
#ozelPanel .yorumla{font:900 32px Inter;color:#F5C400;text-align:center;border-color:#F5C400;background:rgba(245,196,0,.1)}
#ozelPanel .alt{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:6px}
#ozelPanel .alt .btn{font-size:23px;padding:9px 18px}
#ozelPanel .not-ic{font:700 21px/1.4 Inter}#ozelPanel .not-ic>div{padding:7px 0;border-top:2px solid #3d4656}#ozelPanel .not-ic>div:first-child{border-top:0}
#ozelPanel .skm{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-bottom:9px}
#ozelPanel .skm button{font:800 19px Inter;padding:10px 2px;border-radius:14px;background:#2b3240;color:#cbd5e1;border:2px solid #55627a;white-space:nowrap}#ozelPanel .skm button.on{background:#F5C400;color:#141414;border-color:#F5C400}
#ozelPanel .etk td{height:46px;font-size:20px}#ozelPanel .etk .a{color:#4ade80}#ozelPanel .etk .z{color:#ff8a8a}#ozelPanel .etk .d{color:#F5C400}#ozelPanel .etk .y{color:#64748b}
#ozelPanel .srl{font:800 23px/1.5 Inter}#ozelPanel .srl b{color:#4ade80}
#ozelPanel svg.egri{width:100%;display:block;background:#0f1219;border-radius:14px}
#ozAlt .alt .btn.kc{font-size:20px;padding:9px 12px}#ozAlt .alt.arac{justify-content:space-between;gap:4px;flex-wrap:nowrap}#ozAlt .alt.arac .btn.kc{font-size:17px;padding:10px 7px;border-radius:14px;white-space:nowrap}#ozK{z-index:9}
#ozelPanel .ust{display:flex;align-items:center;justify-content:space-between;font:900 26px Inter;color:#F5C400;margin:0 2px 8px}`;
  document.head.appendChild(css);
  const pan = document.createElement('div'); pan.id = 'ozelPanel'; pan.className = 'hide'; document.getElementById('stage').appendChild(pan); new MutationObserver(() => { try { panelDuzen(); } catch (e) {} }).observe(pan, { attributes: true, attributeFilter: ['class'] });
  const $p = id => document.getElementById(id);
  const sfx = a => { try { FZ.SFX[a](); } catch (e) {} };
  // panel: üstte kayan gövde (tekerlek, dokunma, yan kaydırma çubuğu), altta HER ZAMAN görünen düğme şeridi (ekranın altında kalmaz)
  const panelAc = (S, html, alt = '', araclar = '') => { S.panel = true; S._camKey = null;
    PANEL.ozelPanel = false; pan.innerHTML = `<button class="kucult" id="ozK" data-p="ozelPanel" title="Paneli sağ kenara gizle">⟩</button><div id="ozGovde">${html}</div><div id="ozAlt">${araclar ? `<div class="alt arac">${araclar}</div>` : ''}<div class="alt">${alt}</div></div>`;
    pan.classList.remove('hide'); panelDuzen(); const gv = $p('ozGovde'); gv.scrollTop = 0; try { window.kayCubuk(gv, 0, pan); } catch (e) {}
    ['board', 'qc', 'go'].forEach(id => $p(id) && $p(id).classList.add('hide')); };
  const bitir = () => { sfx('click'); pan.classList.add('hide'); if (FZ.GAME.mode === 'game') window.__oyun.next(); };


  FZ.YP = { pan, $p, sfx, panelAc, bitir, fs, fb };

  // ======================= GENEL KONU KURUCU =======================
  FZ.yorumKonu = function (sp) {
    (FZ.YORUM = FZ.YORUM || {})[sp.kod] = sp;   // laboratuvar deneyleri (lab.js) aynı düzeneği ve hesabı kullanır
    const ibre = sp.ibre || [], secim = sp.secim || [], izle = sp.izle || [];
    const v0 = () => Object.assign({}, sp.v0);
    const hesap = v => sp.hesap(Object.assign({}, sp.v0, v));
    const isim = ad => ad.replace(/\s*\(.*\)\s*$/, '');
    const yon = (a, b) => { const e = 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)); return a > b + e ? 'arttı' : a < b - e ? 'azaldı' : 'değişmedi'; };
    // AD ETİKETLERİ (K, L, M, Referans, Şimdiki): cismin önünü kapatmasın — ekranda cismin (ve öbür etiketlerin) üstüne, biraz arkasına kaydırılır
    let GR = null, cisimEngel = [], adSay = 0; const _b = new THREE.Box3(), _v = new THREE.Vector3();   // cisimEngel: cisimlerin ekran kutuları (3 karede bir hesaplanır)
    // etiketin eni ve boyu yalnız yazısı ya da biçimi değişince ölçülür (her karede ölçmek tarayıcıya bütün sayfayı yeniden dizdirir); 60 karede bir yoklanır
    const olcu = d => { const k = (d._h || '') + d.className; if (d._ok !== k || --d._os < 0) { d._ok = k; d._os = 60; d._oe = d.offsetWidth; d._ob = d.offsetHeight; } return d; };
    function adKaldir() {
      const adT = []; for (const k in TAG) { const d = TAG[k]; if (d._on && /ad\d$/.test(k)) adT.push(d); }
      if (!adT.length || !GR) return;
      if (adSay++ % 3 === 0) { GR.updateMatrixWorld(true); cam.updateMatrixWorld(); const engel = cisimEngel = [];   // hızlandırma: cisim kutuları 3 karede bir hesaplanır (en fazla 2 kare gecikme, gözle fark edilmez)
      GR.traverseVisible(m => { if (!m.isMesh || !m.geometry) return; const gm = m.geometry; if (/Tube|Plane/.test(gm.type)) return;
        const mt = m.material; if (mt && mt.transparent && mt.opacity < .25) return;
        if (!gm.boundingBox) gm.computeBoundingBox(); _b.copy(gm.boundingBox).applyMatrix4(m.matrixWorld);
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, arka = false;
        for (let i = 0; i < 8; i++) { _v.set(i & 1 ? _b.max.x : _b.min.x, i & 2 ? _b.max.y : _b.min.y, i & 4 ? _b.max.z : _b.min.z).project(cam);
          if (_v.z > 1) { arka = true; break; } const X = EKRAN.x(_v), Y = EKRAN.y(_v); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
        if (arka || x1 - x0 > 1100 || y1 - y0 > 560 || x1 < 0 || x0 > EKRAN.W) return;   // zemin, havuz gibi büyük yüzeyler engel sayılmaz
        engel.push([x0, x1, y0, y1]); }); }
      const engel = cisimEngel.slice();
      for (const k in TAG) { const d = TAG[k]; if (!d._on || adT.includes(d) || +d.style.opacity < .05) continue; const x = parseFloat(d.style.getPropertyValue('--x')), y = parseFloat(d.style.getPropertyValue('--y')), w = olcu(d)._oe / 2, h = d._ob / 2; if (isFinite(x) && isFinite(y)) engel.push([x - w, x + w, y - h, y + h]); }
      adT.sort((a, b) => parseFloat(b.style.getPropertyValue('--y')) - parseFloat(a.style.getPropertyValue('--y')));
      for (const d of adT) { const x = parseFloat(d.style.getPropertyValue('--x')), w = olcu(d)._oe / 2 + 4, h = d._ob / 2 + 4; let y = parseFloat(d.style.getPropertyValue('--y')); const y0 = y;
        for (let n = 0; n < 30; n++) { const e = engel.find(r => r[0] < x + w && r[1] > x - w && r[2] < y + h && r[3] > y - h); if (!e) break; y = e[2] - h - 2; }
        y = Math.max(175, Math.max(y, y0 - 420)); d.style.setProperty('--y', y + 'px'); engel.push([x - w, x + w, y - h, y + h]); }
    }
    const sY = sp.hazirSahne || sahne({ icon: sp.icon || '🔍', cam: sp.cam || [[0, 3, 11], [0, 1.4, 0]], plate: sp.plate || [16, 7, 0, 0], data: sp.data || [],
      S0: () => ({ v: v0(), ref: null, refAcik: false, L: null, goster: true, adlar: null }),
      kur: g => { GR = g; return sp.kur(g); },
      tick(S, dt, o) {
        const L = (S.L || (S.refAcik && S.ref ? [S.ref, S.v] : [S.v])).map(v => Object.assign({}, sp.v0, v)), Hs = L.map(hesap);
        const adlar = S.adlar || (L.length > 1 ? ['Referans', 'Şimdiki'] : ['']);
        S._kisa = L.length >= 3;   // 3 düzenek yan yana: etiketlerde yalnız değer (renk okun rengidir), ad etiketinde yalnız K/L/M (değerler panel tablosunda)
        const r = sp.ciz(o, L, Hs, S, adlar, dt) || { w: 6, h: 3 };
        FZ.etiketSonra(adKaldir);   // etiketler kamera güncellendikten sonra yerleşince çakışma giderilir
        // kamera: düzenek sığsın (sigdir: görüş açısına göre tam sığdır — 36° dikey, 16:9, sağdaki panel ekranın %40'ı); panel sağda olduğu için hedef biraz sağa (düzenek ekranın solunda) — yalnız boyut değişince
        const key = EKRAN.duzen + L.length + '|' + Math.round(r.w * 2) + '|' + Math.round(r.h * 2);
        if (key !== S._camKey) { S._camKey = key; const uz = sp.sigdir ? Math.max(r.w / .62, r.h / .44, 6) * 1.3 * (sp.uzak || 1) : Math.max(r.w + 3, r.h * 2.1 + 3) * (sp.uzak || 1.75), kx = S.panel && !EKRAN.dik ? uz * (sp.sigdir ? .25 : .22) : 0, cy = r.cy != null ? r.cy : r.h * .42;
          const cx = (r.cx || 0) + kx; S._cam = [[cx, cy + r.h * .2 + 1.4 + (sp.yukari || 0) * uz, uz], [cx, cy, 0]]; S._camYeni = true; } },
      cam2: S => { if (!S._camYeni) return null; S._camYeni = false; return S._cam; },
      takip: () => false,
      qp: () => FZ.V3(0, 3, 0) });

    const izS = izle.filter(([q]) => typeof hesap(v0())[q] === 'number');
    // ---------- 1) GÖZLEM: değiştir, gözle ----------
    function gozlemPanel(S) {
      S.L = null; S.adlar = null; S.goster = true; let ONCE = null, SON = '', SEK = 'deg', GI = 0, GQ = 0; const ETKI = {};   // ETKI['ibre|nicelik'] = görülen yönler
      const satir = (k, i) => `<div class="sat"><span>${k.ad}</span><input type="range" id="oz_${i}" min="${k.min}" max="${k.max}" step="${k.adim}"><b id="oz_${i}v"></b></div>` +
        (k.hizli ? `<div class="hz">${k.hizli.map(([a, d], j) => `<button data-h="${i}|${j}">${a}</button>`).join('')}</div>` : '');
      panelAc(S, `<div class="ust"><span>🔍 Değiştir, gözle</span></div>
        <div class="kut">${ibre.map(satir).join('')}${secim.map((s, i) => `<div class="dg" style="margin-top:6px">${s.ad}: ${s.secenek.map(([d, a]) => `<button data-s="${i}" data-v="${d}">${a}</button>`).join('')}</div>`).join('')}</div>
        <div class="kut bilgi" id="ozBilgi"></div>
        <div class="skm"><button data-k="deg">🔢 Değerler</button><button data-k="etk">🧭 Etki tablosu</button><button data-k="grf">📈 Grafik</button><button data-k="frm">🧮 Formül</button></div>
        <div data-g="deg"><div class="kartlar">${[0, 1, 2, 3, 4, 5].map(i => `<div class="kart" id="yk${i}"></div>`).join('')}</div><div class="kut" id="ozCub"></div></div>
        <div data-g="etk" class="kut etk" id="ozEtk"></div><div data-g="grf" class="kut" id="ozGrf"></div><div data-g="frm" class="kut form" id="ozForm"></div>`,
        '<button class="btn kc" id="ozSif">↺ Sıfırla</button><button class="btn kc" id="ozRef">📌 Referans sabitle</button><span style="flex:1"></span><button class="btn ana" id="ozBit">Bitir ✓</button>');
      const etkiYaz = () => { $p('ozEtk').innerHTML = `<div style="font:700 19px/1.35 Inter;color:#cbd5e1;margin-bottom:6px">İbreleri tek tek oynatın; tablo gördükçe dolar. Sütundaki ibre <b style="color:#F5C400">artınca</b> satırdaki nicelik ne yapıyor?</div><table><tr><th></th>${ibre.map(k => `<th>${(/\(([^()]*)\)\s*$/.exec(k.ad) || [, isim(k.ad)])[1]}</th>`).join('')}</tr>${izS.map(([q, n]) => `<tr><th style="text-align:left">${n}</th>${ibre.map(k => { const e = ETKI[k.k + '|' + q]; if (!e) return '<td class="y">?</td>'; const a = e.has(1), z = e.has(-1); return a && z ? '<td class="d">▲▼</td>' : a ? '<td class="a">▲ artar</td>' : z ? '<td class="z">▼ azalır</td>' : '<td class="d">＝</td>'; }).join('')}</tr>`).join('')}</table>`; };
      const grafYaz = () => { const k = ibre[GI], [q, n] = izS[GQ] || []; if (!k || !q) { $p('ozGrf').innerHTML = ''; return; } const v = Object.assign({}, sp.v0, S.v), P = []; for (let i = 0; i <= 80; i++) { const x = k.min + (k.max - k.min) * i / 80, y = +hesap(Object.assign({}, v, { [k.k]: x }))[q]; if (isFinite(y)) P.push([x, y]); }
        const y_ = +hesap(v)[q], W = 690, H = 280, l = 96, r = 22, t = 18, b = 44, dl = P.map(p => p[1]).sort((a, c) => a - c), tav = dl.length > 8 && dl[dl.length - 1] > 12 * Math.abs(dl[Math.floor(dl.length * .8)]) ? dl[Math.floor(dl.length * .92)] : dl[dl.length - 1]; let y0 = Math.min(0, dl[0]), y1 = Math.max(0, tav, isFinite(y_) ? y_ : 0); if (y1 - y0 < 1e-300) y1 = y0 + 1; y1 += (y1 - y0) * .1;
        const X = x => l + (x - k.min) / (k.max - k.min) * (W - l - r), Y = y => H - b - (y - y0) / (y1 - y0) * (H - t - b); let g = '';
        for (let i = 0; i <= 4; i++) { const x = k.min + (k.max - k.min) * i / 4, y = y0 + (y1 - y0) * i / 4; g += `<line x1="${X(x)}" x2="${X(x)}" y1="${t}" y2="${H - b}" stroke="#2f3a4d"/><line x1="${l}" x2="${W - r}" y1="${Y(y)}" y2="${Y(y)}" stroke="#2f3a4d"/><text x="${X(x)}" y="${H - b + 26}" fill="#cbd5e1" font-size="17" font-weight="700" text-anchor="middle">${fb(x)}</text><text x="${l - 8}" y="${Y(y) + 6}" fill="#cbd5e1" font-size="16" font-weight="700" text-anchor="end">${fb(y, 2)}</text>`; }
        $p('ozGrf').innerHTML = `<div class="dg" style="margin-bottom:6px">Düşey: ${izS.map(([, m], i) => `<button data-q="${i}" class="${i === GQ ? 'on' : ''}">${m}</button>`).join('')}</div><div class="dg" style="margin-bottom:8px">Yatay: ${ibre.map((m, i) => `<button data-x="${i}" class="${i === GI ? 'on' : ''}">${isim(m.ad)}</button>`).join('')}</div><svg class="egri" viewBox="0 0 ${W} ${H}"><defs><clipPath id="ozKp"><rect x="${l}" y="${t}" width="${W - l - r}" height="${H - t - b + 3}"/></clipPath></defs>${g}<line x1="${l}" x2="${l}" y1="${t}" y2="${H - b}" stroke="#e5e7eb" stroke-width="3"/><line x1="${l}" x2="${W - r}" y1="${Y(0)}" y2="${Y(0)}" stroke="#e5e7eb" stroke-width="3"/><polyline clip-path="url(#ozKp)" fill="none" stroke="#F5C400" stroke-width="5" stroke-linejoin="round" points="${P.map(p => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ')}"/>${isFinite(y_) ? `<circle cx="${X(v[k.k])}" cy="${Y(y_)}" r="10" fill="#ef4444" stroke="#fff" stroke-width="3"/>` : ''}</svg>`;
        pan.querySelectorAll('[data-q]').forEach(z => z.onclick = () => { sfx('click'); GQ = +z.dataset.q; grafYaz(); }); pan.querySelectorAll('[data-x]').forEach(z => z.onclick = () => { sfx('click'); GI = +z.dataset.x; grafYaz(); }); };
      const sekme = () => { pan.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === SEK)); pan.querySelectorAll('[data-g]').forEach(b => { b.style.display = b.dataset.g === SEK ? '' : 'none'; }); if (SEK === 'etk') etkiYaz(); if (SEK === 'grf') grafYaz(); };
      const guncelle = () => { const v = Object.assign({}, sp.v0, S.v), H = hesap(v), R = S.refAcik && S.ref ? hesap(S.ref) : null; if (sp.uygula) sp.uygula(S, v);
        ibre.forEach((k, i) => { $p('oz_' + i + 'v').innerHTML = k.yaz ? k.yaz(v[k.k]) : fs(v[k.k]); if (+$p('oz_' + i).value !== v[k.k]) $p('oz_' + i).value = v[k.k]; });
        pan.querySelectorAll('[data-h]').forEach(b => { const [i, j] = b.dataset.h.split('|'), k = ibre[i]; b.classList.toggle('on', v[k.k] === k.hizli[j][1]); });
        pan.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', String(v[secim[b.dataset.s].k]) === b.dataset.v));
        $p('ozRef').textContent = S.refAcik ? '✖ Referansı kaldır' : '📌 Referans sabitle'; $p('ozRef').classList.toggle('ana', S.refAcik);
        const K = sp.kartlar(v, H);
        [0, 1, 2, 3, 4, 5].forEach(i => { const e = $p('yk' + i), c = K[i]; if (!c) { e.style.display = 'none'; return; } e.style.display = '';
          const yeni = `<i>${c[0]}</i><b>${c[1]}</b><span>${c[2] || ''}</span>`; e.className = 'kart ' + (c[3] || '');
          if (e.innerHTML !== yeni) { e.innerHTML = yeni; e.classList.remove('dg1'); void e.offsetWidth; e.classList.add('dg1'); const q = e.querySelector('b'); if (q.offsetParent && q.scrollWidth > q.clientWidth) { q.style.fontSize = Math.max(15, Math.floor(26 * q.clientWidth / q.scrollWidth)) + 'px'; if (q.scrollWidth > q.clientWidth) q.style.whiteSpace = 'normal'; } } });
        if (sp.cubuk) { const [ad, f, yaz] = sp.cubuk, a = Math.abs(f(H)), b = R ? Math.abs(f(R)) : 0, pm = Math.max(a, b, 1e-30);
          const cub = (t, x, xs, renk) => `<div class="cubuk">${t}<i><u style="width:${(x / pm * 100).toFixed(1)}%;background:${renk}"></u></i><b>${yaz(xs)}</b></div>`;
          $p('ozCub').innerHTML = cub('Şimdiki ' + ad, a, f(H), '#4ade80') + (R ? cub('Referans ' + ad, b, f(R), '#94a3b8') + (b ? `<div style="font:800 20px Inter;margin-top:4px">Şimdiki / Referans = <b style="color:#F5C400">${fs(a / b, 2)}</b></div>` : '') : '');
        } else $p('ozCub').style.display = 'none';
        // bilgi: değiştirilen ibre → izlenen niceliklerin değişimi (hesaptan, kendiliğinden doğru)
        let t = `👆 ${sp.ipucu || 'Bir ibreyi oynatın; sahneye ve değerlere bakın.'}`, vurgu = false;
        if (SON === 'ref') t = 'Referans düzenek solda sabitlendi. İbreleri değiştirip sağdakiyle karşılaştırın.';
        else if (ONCE && SON) { const Ho = hesap(ONCE), sc = SON.startsWith('s'), no = +SON.slice(1), ad = sc ? secim[no].ad : isim(ibre[no].ad), ky = sc ? secim[no].k : ibre[no].k, d0 = sc ? 'değişti' : yon(v[ky], ONCE[ky]);
          if (d0 !== 'değişmedi') { const p = izle.map(([q, n]) => [n, yon(H[q], Ho[q])]); vurgu = p.some(x => x[1] === 'değişmedi');
            if (!sc) izS.forEach(([q]) => { const a = yon(H[q], Ho[q]), e = ETKI[ky + '|' + q] = ETKI[ky + '|' + q] || new Set(); if (a !== 'değişmedi') e.add(a === d0 ? 1 : -1); });
            t = `${ad} ${d0} → ` + p.map(([n, d]) => `${n} ${d === 'değişmedi' ? '<b style="color:#F5C400">değişmedi</b>' : d}`).join(', ') + '.';
            const ek = sp.bilgiEk && sp.bilgiEk(ky, v, H, ONCE, Ho); if (ek) t += '<br>' + ek; } }
        const b = $p('ozBilgi'); b.innerHTML = t; b.classList.toggle('vurgu', vurgu); ONCE = Object.assign({}, v);
        $p('ozForm').innerHTML = sp.form(v, H); if (SEK === 'etk') etkiYaz(); if (SEK === 'grf') grafYaz(); };
      ibre.forEach((k, i) => { $p('oz_' + i).oninput = e => { S.v[k.k] = +e.target.value; SON = 'i' + i; GI = i; guncelle(); }; });
      pan.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { sfx('click'); const [i, j] = b.dataset.h.split('|'); S.v[ibre[i].k] = ibre[i].hizli[j][1]; SON = 'i' + i; GI = +i; guncelle(); });
      pan.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sfx('click'); const d = b.dataset.v; S.v[secim[b.dataset.s].k] = isNaN(+d) ? d : +d; SON = 's' + b.dataset.s; guncelle(); });
      pan.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { sfx('click'); SEK = b.dataset.k; sekme(); });
      $p('ozSif').onclick = () => { sfx('click'); S.v = v0(); S.refAcik = false; S.ref = null; SON = ''; ONCE = null; guncelle(); };
      $p('ozRef').onclick = () => { sfx('click'); S.refAcik = !S.refAcik; S.ref = S.refAcik ? Object.assign({}, S.v) : null; SON = S.refAcik ? 'ref' : ''; guncelle(); };
      $p('ozBit').onclick = bitir;
      guncelle(); sekme(); }

    // ---------- 2) SİSTEM: değerleri verilmiş düzenekler; soru yok, öğretmen kalemle yorumlar, sonra adım adım açar ----------
    function sistemPanel(S) {
      let SI = 0; const SIS = sp.sistemler;
      const ciz = () => { const Y = SIS[SI], ilk = Y.L.map(v => Object.assign({}, sp.v0, v)), ad = (Y.adlar || ['K', 'L', 'M', 'N']).slice(0, ilk.length); let L = ilk.map(v => Object.assign({}, v)), deg = false, SEC = 0; const ACIK = {};
        const kol = [...ibre.map(k => [k.k, k.tb || k.ad, k.tf || k.yaz || fs]), ...secim.map(s => [s.k, s.ad, d => (s.secenek.find(x => String(x[0]) === String(d)) || [, d])[1]])].filter(([k]) => Y.L.some(v => k in v));
        const dIb = ibre.filter(k => kol.some(q => q[0] === k.k));
        S.L = L; S.adlar = ad; S.goster = false; if (sp.uygula) sp.uygula(S, L[0]); try { cizTemizle(); } catch (e) {}
        const satir = (et, f) => `<tr><th>${et}</th>${L.map(f).join('')}</tr>`;
        panelAc(S, `<div class="ust"><span>Sistem ${SI + 1} / ${SIS.length} · ${Y.ad}</span></div>
          <div class="kut"><div id="ozTb"></div>${Y.not || sp.sistemNot ? `<div style="font:700 19px Inter;color:#94a3b8;margin-top:4px">${Y.not || sp.sistemNot}</div>` : ''}</div>
          <div class="kut yorumla" id="ozYz">✏️ Sistemi yorumlayın.</div>
          <div class="kut" id="ozDg" style="display:none"></div>
          <div class="kut" id="ozSnc" style="display:none"></div>
          <div class="kut form" id="ozYor" style="display:none">${Y.y}</div>
          <div class="kut not-ic" id="ozNot" style="display:none">${(Y.n || []).map(x => `<div>${x}</div>`).join('')}</div>`,
          `<button class="btn" id="ozOnc" ${SI ? '' : 'disabled style="opacity:.4"'}>◀ Önceki</button>${SI < SIS.length - 1 ? '<button class="btn ana" id="ozSon">Sonraki ▶</button>' : '<button class="btn ana" id="ozBit">Bitir ✓</button>'}`,
          `<button class="btn kc" id="ozKalem">✏️ Kalem</button><button class="btn kc" data-o="ok">➡️ Oklar</button><button class="btn kc" data-o="snc">🔢 Sonuçlar</button><button class="btn kc" data-o="yor">💬 Yorum</button>${(Y.n || []).length ? '<button class="btn kc" data-o="not">📝 Notlar</button>' : ''}${dIb.length ? '<button class="btn kc" data-o="dg">🎚️ Değiştir</button>' : ''}`);
        const tablo = () => { $p('ozTb').innerHTML = `<table>${satir('', (_, i) => `<th>${ad[i]}</th>`)}${kol.map(([k, et, f]) => satir(et, (v, i) => `<td${v[k] !== ilk[i][k] ? ' style="color:#F5C400"' : ''}>${f(v[k])}</td>`)).join('')}</table>`; };
        // SONUÇLAR: kart değerleri K, L, M yan yana + izlenen niceliklerin büyükten küçüğe sıralaması (hesaptan)
        const sonuc = () => { const Hs = L.map(hesap), KR = L.map((v, i) => sp.kartlar(v, Hs[i])), kv = KR[0].map((c, i) => [c && c[0], KR.map(k => k[i] && k[i][1])]).filter(c => c[0] && c[1].every(x => x != null));
          const sir = izS.map(([q, n]) => { const D = Hs.map((h, i) => [ad[i], +h[q]]).filter(d => isFinite(d[1])); if (D.length < 2) return ''; D.sort((a, b) => b[1] - a[1]); let t = D[0][0]; for (let i = 1; i < D.length; i++) t += (Math.abs(D[i][1] - D[i - 1][1]) <= Math.max(1e-30, 1e-12 * Math.max(...D.map(d => Math.abs(d[1]))), 1e-3 * Math.max(Math.abs(D[i][1]), Math.abs(D[i - 1][1]))) ? ' = ' : ' > ') + D[i][0]; return `<div>${n[0].toLocaleUpperCase('tr') + n.slice(1)}: <b>${t}</b></div>`; }).join('');
          $p('ozSnc').innerHTML = `<table>${satir('', (_, i) => `<th>${ad[i]}</th>`)}${kv.map(([a, d]) => `<tr><th style="font-size:18px">${a}</th>${d.map(x => `<td style="font-size:19px">${x}</td>`).join('')}</tr>`).join('')}</table>${sir ? `<div class="srl">${sir}</div>` : ''}`; };
        const degistir = () => { $p('ozDg').innerHTML = `<div class="dg" style="margin-bottom:6px">Hangi düzenek? ${ad.map((a, i) => `<button data-m="${i}" class="${i === SEC ? 'on' : ''}" style="min-width:58px">${a}</button>`).join('')}<span style="flex:1"></span><button id="ozGer">↺ İlk değerler</button></div>${dIb.map((k, i) => `<div class="sat"><span>${k.ad}</span><input type="range" id="od_${i}" min="${Math.min(k.min, ...ilk.map(v => v[k.k]))}" max="${Math.max(k.max, ...ilk.map(v => v[k.k]))}" step="${k.adim}" value="${L[SEC][k.k]}"><b id="od_${i}v">${k.yaz ? k.yaz(L[SEC][k.k]) : fs(L[SEC][k.k])}</b></div>`).join('')}`;
          pan.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { sfx('click'); SEC = +b.dataset.m; degistir(); });
          dIb.forEach((k, i) => { $p('od_' + i).oninput = e => { L[SEC][k.k] = +e.target.value; $p('od_' + i + 'v').innerHTML = k.yaz ? k.yaz(L[SEC][k.k]) : fs(L[SEC][k.k]); degisti(); }; });
          $p('ozGer').onclick = () => { sfx('click'); L.forEach((v, i) => Object.assign(v, ilk[i])); degistir(); degisti(); }; };
        const goster = (id, a) => { const e = $p(id); e.style.display = a ? '' : 'none'; };
        const degisti = () => { deg = L.some((v, i) => kol.some(([k]) => v[k] !== ilk[i][k])); tablo(); if (ACIK.snc) sonuc(); yaz(); };
        const yaz = () => { S.goster = !!ACIK.ok; goster('ozSnc', ACIK.snc); goster('ozYor', ACIK.yor && !deg); if ($p('ozNot')) goster('ozNot', ACIK.not); goster('ozDg', ACIK.dg);
          $p('ozYz').innerHTML = deg ? '✏️ Değerler değişti: yeniden yorumlayın.' : '✏️ Sistemi yorumlayın.'; goster('ozYz', deg || !(ACIK.snc || ACIK.yor));
          pan.querySelectorAll('[data-o]').forEach(b => b.classList.toggle('ana', !!ACIK[b.dataset.o])); };
        pan.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { sfx('click'); const o = b.dataset.o; if (o === 'yor' && deg) { L.forEach((v, i) => Object.assign(v, ilk[i])); if (ACIK.dg) degistir(); deg = false; tablo(); ACIK.yor = false; if (ACIK.snc) sonuc(); }   // hazır yorum ilk değerler içindir
          ACIK[o] = !ACIK[o]; if (o === 'snc' && ACIK.snc) sonuc(); if (o === 'dg' && ACIK.dg) degistir(); yaz(); const h = { snc: 'ozSnc', yor: 'ozYor', not: 'ozNot', dg: 'ozDg' }[o]; if (h && ACIK[o]) $p(h).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
        $p('ozKalem').onclick = () => { sfx('click'); try { cizAc(); } catch (e) {} };
        $p('ozOnc').onclick = () => { sfx('click'); SI = Math.max(0, SI - 1); ciz(); };
        if ($p('ozSon')) $p('ozSon').onclick = () => { sfx('click'); SI++; ciz(); };
        if ($p('ozBit')) $p('ozBit').onclick = bitir; tablo(); yaz(); };
      ciz(); }

    if (sp.yalnizSahne) { sp.sahne = sY; return sp; }   // yalnız laboratuvar için kurulan düzenek
    const yG = ders(sY, { yk: sp.kod + '-y0', no: 1, etiketAd: 'GÖZLEM', etiketRenk: '#0891b2', icon: '🔍', name: sp.baslik, task: sp.gorev || 'İbreleri değiştirip neyin neye bağlı olduğunu gözleyin.', notlar: sp.notlar,
      steps: [{ sub: '', ozel: gozlemPanel }] });
    const yS = ders(sY, { yk: sp.kod + '-y1', no: 2, etiketAd: 'SİSTEM', etiketRenk: '#D62828', icon: '✏️', name: 'Sistemi yorumla', task: sp.sistemGorev || 'Değerleri verilmiş düzenekleri kalemle yorumlayın.', notlar: sp.notlar,
      steps: [{ sub: '', ozel: sistemPanel }] });
    FZ.konuEk(sp.sinav, sp.konu, { yorum: [yG, yS] });
    sp.sahne = sY; return { yG, yS, sY };
  };

  // ---- sahne yardımcıları: yan yana dizilen düzenekler (genişliklere göre ortalanır) ----
  FZ.YP.diz = (gen, ara = 2.5) => { let x = 0; const xs = []; gen.forEach((r, i) => { if (i) x += gen[i - 1] + ara + r; xs.push(x); }); const o = x / 2; return { xs: xs.map(a => a - o), w: x + gen[0] + gen[gen.length - 1] }; };
  // oku göster/gizle (S.goster kapalıyken: sistem modunda oklar/değerler gizli)
  FZ.YP.ok = (S, a, from, dir, len) => { if (S.goster && len > 1e-4) FZ.setArrow(a, from, dir, len); };
  FZ.YP.tag = (S, id, html, p, dx = 0, dy = 0, her = false) => { if (!S.goster && !her) return; FZ.setTag(id, html); FZ.show(id, p, 1, dx, dy); };
})();
