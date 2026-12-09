/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// TYT 8 · Basınç — SİSTEMİ YORUMLA (konu satırının ortası)
// Oyun motoru üzerinde: sahne + ders adımları (KEŞFET kaydırıcıları, kartlar, Akış, kalem, Verilenler).
//   1) Gözlemle: d, h, A ve üstteki yük F değiştirilir; ağırlık ve basıncın neye bağlı olduğu görülür.
//   2) Sistem 1–4: değerleri verilmiş düzenek; soru yok → "Sistemi yorumlayın" (öğretmen kalemle yorumlar), "Göster" ile oklar/değerler açılır.
(function () {
  const { V3, sahne, ders, ok, etiket, kart, kutu, silindir, THREE, F } = FZ;
  const fs = (x, n = 2) => (+(+x).toFixed(n)).toString().replace('.', ',');
  const OL = 0.2;                                                     // ölçek: 1 cm = 0,2 birim
  // hesap (cm, g/cm³, N): V = A·h, m = d·V, G = m·g, zemine dik kuvvet N = G + F, P = (G + F) / A
  const hesap = (v, g = 10) => { const V = v.A * v.h, m = v.d * V, G = m / 1000 * g, Fy = v.F || 0; return { V, m, G, F: Fy, N: G + Fy, P: (G + Fy) / (v.A / 1e4) }; };

  // yoğunluğa göre gerçekçi malzeme: ahşap → alüminyum → demir → kurşun → altın
  const DURAK = [[0.5, 0xecd2a4], [0.7, 0xc58b4f], [1.5, 0xa8a29a], [2.7, 0xd5d9df], [7.8, 0x7a8088], [11.3, 0x646a78], [19.3, 0xe8b53c]];
  const MAD = [['Ahşap', 0.7], ['Alüminyum', 2.7], ['Demir', 7.8], ['Kurşun', 11.3], ['Altın', 19.3]];
  const malzAd = d => { const m = MAD.find(([, v]) => Math.abs(d - v) / v < .08); return m ? m[0] : ''; };
  const MAT = {};
  function malzeme(d) { const key = Math.round(d * 10); if (MAT[key]) return MAT[key];
    let i = 0; while (i < DURAK.length - 2 && d > DURAK[i + 1][0]) i++;
    const [d0, c0] = DURAK[i], [d1, c1] = DURAK[i + 1], t = Math.max(0, Math.min(1, (d - d0) / (d1 - d0))), c = new THREE.Color(c0).lerp(new THREE.Color(c1), t);
    return MAT[key] = d < 1.2 ? new THREE.MeshLambertMaterial({ color: c }) : FZ.metal(c.getHex()); }

  const sY = sahne({ icon: '🧱', cam: [[0, 3.2, 11], [0, 1.6, 0]], plate: [14.6, 5.6, 0, 0],
    data: [['g', '10 m/s²']],
    S0: () => ({ v: { d: 2.7, h: 20, A: 50, F: 0 }, ref: null, refAcik: false, g: 10, L: null, goster: true, adlar: null }),
    kur(g) {
      kutu(g, 15, 0.3, 6, 0x9a6b3f, 0, -0.14, 0, { edge: false });              // laboratuvar masası (ahşap tabla)
      kutu(g, 15, 0.06, 6.02, 0x6e4a28, 0, -0.32, 0, { edge: false });
      const demir = new THREE.MeshPhongMaterial({ color: 0x3b3f46, specular: 0x888888, shininess: 40 });
      const S = [];
      for (let i = 0; i < 3; i++) {
        const cyl = silindir(g, 1, 1, 1, 0xd5d9df, 0, 0, 0, { edge: false });
        const yuk = new THREE.Group(), disk = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 40), demir), halka = new THREE.Mesh(new THREE.TorusGeometry(1, .28, 10, 24), demir);
        disk.castShadow = true; yuk.add(disk, halka); g.add(yuk);
        etiket('yrG' + i, 'G', '#dc2626'); etiket('yrF' + i, 'F', '#2563eb'); etiket('yrN' + i, 'N', '#16a34a');
        kart('yrP' + i, '', '#22c55e'); kart('yrAd' + i, '', '#F5C400');
        S.push({ cyl, yuk, disk, halka, oG: ok(0xef4444, 'yrG' + i), oF: ok(0x3b82f6, 'yrF' + i), oN: ok(0x22c55e, 'yrN' + i) });
      }
      return { S };
    },
    tick(S, dt, o) {
      const L = S.L || (S.refAcik && S.ref ? [S.ref, S.v] : [S.v]), g = S.g, hs = L.map(v => hesap(v, g));
      const rs = L.map(v => Math.sqrt(v.A / Math.PI) * OL), hh = L.map(v => v.h * OL);
      // üstteki yük: dökme demir disk, kütlesi F/g, hacmi demir yoğunluğuyla (7,8 g/cm³) gerçek
      const yb = L.map(v => { if (!(v.F > 0)) return { R: 0, H: 0 }; const Vc = v.F / g * 1000 / 7.8, R = Math.max(1.6, Math.min(12, Math.sqrt(Vc / (Math.PI * 6)))); return { R: R * OL, H: Vc / (Math.PI * R * R) * OL }; });
      // kuvvet okları aynı ölçekte (G, F, N gerçek oranlı); G ağırlık merkezinden, F üst yüzeyden, N tabandan
      const fMax = Math.max(...hs.map(x => Math.max(x.N, 0.01)));
      const k = Math.min(4.5 / fMax, ...hs.map((x, i) => (hh[i] / 2 - 0.08) / x.G), ...hs.filter(x => x.F > 0).map(x => (hh[hs.indexOf(x)] - 0.1) / x.F));
      const gen = rs.map((r, i) => Math.max(r, yb[i].R)), ara = 7; let x = 0; const xs = [];
      gen.forEach((r, i) => { if (i) x += gen[i - 1] + ara + r; xs.push(x); }); const orta = x / 2;
      o.S.forEach((n, i) => { const v = L[i], vis = !!v; n.cyl.visible = vis; n.yuk.visible = vis && yb[i].H > 0; if (!vis) return;
        const X = xs[i] - orta, r = rs[i], h = hh[i], z = r + 0.04, H = hs[i];
        n.cyl.scale.set(r, h, r); n.cyl.position.set(X, h / 2, 0); n.cyl.material = malzeme(v.d);
        if (yb[i].H) { n.disk.scale.set(yb[i].R, yb[i].H, yb[i].R); n.disk.position.set(X, h + yb[i].H / 2, 0);
          const hr = Math.min(yb[i].R * .35, .22); n.halka.scale.set(hr, hr, hr); n.halka.position.set(X, h + yb[i].H + hr * .9, 0); }
        const ust = h + yb[i].H + (yb[i].H ? .3 : 0);
        const ad = S.adlar ? S.adlar[i] : (L.length > 1 ? (i ? 'Şimdiki' : 'Referans') : malzAd(v.d));
        FZ.setTag('yrAd' + i, `${ad ? `<b>${ad}</b><br>` : ''}h = ${fs(v.h)} cm · A = ${fs(v.A)} cm²${S.adlar ? `<br>d = ${fs(v.d)} g/cm³` : ''}`);
        FZ.show('yrAd' + i, V3(X, ust, 0), 1, 0, -70);
        if (!S.goster) return;
        FZ.setArrow(n.oG, V3(X, h / 2, z), V3(0, -1, 0), k * H.G); FZ.setTag('yrG' + i, `G = ${fs(H.G, 1)} N`); FZ.show('yrG' + i, V3(X + r, h / 2 - k * H.G / 2, z), 1, 70, 0);
        FZ.setArrow(n.oN, V3(X - r * .62, 0, z), V3(0, 1, 0), k * H.N); FZ.setTag('yrN' + i, `N = ${fs(H.N, 1)} N`); FZ.show('yrN' + i, V3(X - r, k * H.N * .5, z), 1, -80, 0);
        if (H.F > 0) { FZ.setArrow(n.oF, V3(X + r * .62, h, z), V3(0, -1, 0), k * H.F); FZ.setTag('yrF' + i, `F = ${fs(H.F)} N`); FZ.show('yrF' + i, V3(X + r + yb[i].R * .3, h + yb[i].H / 2, z), 1, 80, 0); }
        FZ.setTag('yrP' + i, `P = ${fs(H.P, 0)} Pa`); FZ.show('yrP' + i, V3(X, 0, z), 1, 0, 46); });
      // kamera: düzenek sığsın
      const uz = Math.max(x + gen[0] + gen[gen.length - 1] + 3, Math.max(...hh.map((v, i) => v + yb[i].H)) * 2.1 + 3) * 1.9, kx = S.panel ? uz * .2 : 0;
      const key = [L.length, ...L.map(v => `${v.h}|${v.A}|${v.F || 0}`)].join(',');
      if (key !== S._camKey) { S._camKey = key; S._cam = [[kx, Math.max(...hh) * .55 + 1.6, uz], [kx, Math.max(...hh) * .42, 0]]; S._camYeni = true; }
    },
    cam2: S => { if (!S._camYeni) return null; S._camYeni = false; return S._cam; },
    takip: () => false,                                              // kamera sabit: ibre değişince silindir izlenmez (öğretmen yakınlaştırır/döndürür)
    qp: () => V3(0, 3, 0) });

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
#ozelPanel .kart span{display:block;font:700 15px Inter;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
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
#ozelPanel .ust{display:flex;align-items:center;justify-content:space-between;font:900 26px Inter;color:#F5C400;margin:0 2px 8px}`;
  document.head.appendChild(css);
  const pan = document.createElement('div'); pan.id = 'ozelPanel'; pan.className = 'hide'; document.getElementById('stage').appendChild(pan);
  const $p = id => document.getElementById(id);
  const sfx = a => { try { FZ.SFX[a](); } catch (e) {} };
  // panel: üstte kayan gövde (tekerlek, dokunma, yan kaydırma çubuğu), altta HER ZAMAN görünen düğme şeridi (ekranın altında kalmaz)
  const panelAc = (S, html, alt = '', araclar = '') => { S.panel = true; S._camKey = null;
    pan.innerHTML = `<div id="ozGovde">${html}</div><div id="ozAlt">${araclar ? `<div class="alt">${araclar}</div>` : ''}<div class="alt">${alt}</div></div>`;
    pan.classList.remove('hide'); const gv = $p('ozGovde'); gv.scrollTop = 0; try { window.kayCubuk(gv, 0, pan); } catch (e) {}
    ['board', 'qc', 'go'].forEach(id => $p(id) && $p(id).classList.add('hide')); };
  const bitir = () => { sfx('click'); pan.classList.add('hide'); if (FZ.GAME.mode === 'game') window.__oyun.next(); };

  // ---------- 1) GÖZLEMLE: ibreleri değiştir, basıncın neye bağlı olduğunu gör ----------
  const ESAS = { d: 2.7, h: 20, A: 50, F: 0 };
  const KAY = [['d', 'Yoğunluk (d)', 0.5, 19.3, 0.1, v => `${fs(v, 1)} g/cm³`], ['h', 'Yükseklik (h)', 5, 50, 1, v => `${fs(v)} cm`],
    ['A', 'Taban alanı (A)', 10, 200, 5, v => `${fs(v)} cm²`], ['F', 'Üstteki yük (F)', 0, 200, 5, v => `${fs(v)} N`]];
  function gozlemPanel(S) {
    S.L = null; S.adlar = null; S.goster = true; let ONCE = null, SON = '';
    panelAc(S, `<div class="ust"><span>🔍 İbreleri değiştir, gözle</span></div>
      <div class="kut">${KAY.map(([k, ad, a, b, st]) => `<div class="sat">${ad}<input type="range" id="oz_${k}" min="${a}" max="${b}" step="${st}"><b id="oz_${k}v"></b></div>` +
        (k === 'd' ? `<div class="hz">${MAD.filter(m => m[0] !== 'Kurşun').map(([a, v]) => `<button data-d="${v}">${a} ${fs(v)}</button>`).join('')}</div>` : '')).join('')}</div>
      <div class="kut dg">g: <button data-g="10">10 m/s²</button><button data-g="9.81">9,81 m/s²</button><span style="flex:1"></span><button id="ozSif">↺ Sıfırla</button><button id="ozRef">📌 Referans sabitle</button></div>
      <div class="kartlar"><div class="kart" id="kV"></div><div class="kart" id="kM"></div><div class="kart g" id="kG"></div><div class="kart" id="kA"></div><div class="kart" id="kT"></div><div class="kart p" id="kP"></div></div>
      <div class="kut" id="ozCub"></div><div class="kut bilgi" id="ozBilgi"></div><div class="kut form" id="ozForm"></div>`, '<button class="btn ana" id="ozBit">Bitir ✓</button>');
    const guncelle = () => { const v = S.v, H = hesap(v, S.g), R = S.refAcik && S.ref ? hesap(S.ref, S.g) : null;
      KAY.forEach(([k, , , , , y]) => { $p('oz_' + k + 'v').textContent = y(v[k]); if (+$p('oz_' + k).value !== v[k]) $p('oz_' + k).value = v[k]; });
      pan.querySelectorAll('[data-g]').forEach(b => b.classList.toggle('on', +b.dataset.g === S.g));
      pan.querySelectorAll('[data-d]').forEach(b => b.classList.toggle('on', +b.dataset.d === v.d));
      $p('ozRef').textContent = S.refAcik ? '✖ Referansı kaldır' : '📌 Referans sabitle'; $p('ozRef').classList.toggle('on', S.refAcik);
      const kart = (id, et, deg, alt) => { const e = $p(id), yeni = `<i>${et}</i><b>${deg}</b><span>${alt}</span>`; if (e.innerHTML !== yeni) { e.innerHTML = yeni; e.classList.remove('dg1'); void e.offsetWidth; e.classList.add('dg1'); } };
      kart('kV', 'Hacim (V)', `${fs(H.V)} cm³`, `= ${fs(H.V / 1e6, 5)} m³`); kart('kM', 'Kütle (m)', `${fs(H.m / 1000, 2)} kg`, `= ${fs(H.m, 0)} g`);
      kart('kG', 'Ağırlık (G)', `${fs(H.G, 1)} N`, 'G = m · g'); kart('kA', 'Taban alanı (A)', `${fs(v.A)} cm²`, `= ${fs(v.A / 1e4, 4)} m²`);
      kart('kT', 'Zemine dik kuvvet', `${fs(H.N, 1)} N`, H.F ? `G + F = ${fs(H.G, 1)} + ${fs(H.F)}` : 'yük yok: yalnız G'); kart('kP', 'Taban basıncı (P)', `${fs(H.P, 0)} Pa`, `= ${fs(H.P / 1000, 2)} kPa`);
      const pm = Math.max(H.P, R ? R.P : 0), cub = (ad, P, renk) => `<div class="cubuk">${ad}<i><u style="width:${(P / pm * 100).toFixed(1)}%;background:${renk}"></u></i><b>${fs(P / 1000, 2)} kPa</b></div>`;
      $p('ozCub').innerHTML = cub('Şimdiki basınç', H.P, '#4ade80') + (R ? cub('Referans basınç', R.P, '#94a3b8') + `<div style="font:800 20px Inter;margin-top:4px">P / P<sub>ref</sub> = <b style="color:#F5C400">${fs(H.P / R.P, 2)}</b></div>` : '');
      const o = ONCE, b = $p('ozBilgi'), yon = (a, c) => a > c ? 'arttı' : 'azaldı'; let t = '', vurgu = false;
      if (o && SON === 'A' && !v.F && o.d === v.d && o.h === v.h && o.g === S.g) { t = 'Taban alanı değiştiğinde ağırlık da aynı oranda değiştiği için taban basıncı (P = h · d · g) sabit kalır.'; vurgu = true; }
      else if (o && SON === 'A' && v.F) t = `Üstte yük varken taban alanı ${yon(v.A, o.A)}: silindirin ağırlığı alanla birlikte değişti ama F aynı kaldı → basınç ${v.A > o.A ? 'azaldı' : 'arttı'}.`;
      else if (o && SON === 'h') t = `Yükseklik ${yon(v.h, o.h)} → ağırlık ${yon(v.h, o.h)}, alan aynı → basınç ${yon(v.h, o.h)}.`;
      else if (o && SON === 'd') t = `Yoğunluk ${yon(v.d, o.d)} → ağırlık ${yon(v.d, o.d)}, alan aynı → basınç ${yon(v.d, o.d)}.`;
      else if (o && SON === 'F') t = `Üstteki yük ${yon(v.F, o.F)} → zemine dik kuvvet ${yon(v.F, o.F)}, alan aynı → basınç ${yon(v.F, o.F)}.`;
      else if (SON === 'g') t = 'Yerçekimi ivmesi değişince ağırlık da basınç da değişir.';
      else if (SON === 'ref') t = 'Referans silindir solda sabitlendi. İbreleri değiştirip sağdakiyle karşılaştırın.';
      b.innerHTML = t; b.classList.toggle('vurgu', vurgu); ONCE = { ...v, g: S.g };
      $p('ozForm').innerHTML = H.F ? `<span class="fm">P = ${F('G + F', 'A')}</span> &nbsp; <span class="fm">G = d · A · h · g</span><br>P = ${F(`${fs(H.G, 1)} N + ${fs(H.F)} N`, `${fs(v.A / 1e4, 4)} m²`)} = <b style="color:#4ade80">${fs(H.P, 0)} Pa</b>`
        : `<span class="fm">G = m · g = d · A · h · g</span><br><span class="fm">P = ${F('G', 'A')} = ${F('d · <s>A</s> · h · g', '<s>A</s>')} = h · d · g</span><br>P = ${fs(v.h / 100)} m · ${fs(v.d * 1000, 0)} kg/m³ · ${fs(S.g)} m/s² = <b style="color:#4ade80">${fs(H.P, 0)} Pa</b>`; };
    KAY.forEach(([k]) => { $p('oz_' + k).oninput = e => { S.v[k] = +e.target.value; SON = k; guncelle(); }; });
    pan.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { sfx('click'); S.v.d = +b.dataset.d; SON = 'd'; guncelle(); });
    pan.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { sfx('click'); S.g = +b.dataset.g; SON = 'g'; guncelle(); });
    $p('ozSif').onclick = () => { sfx('click'); S.v = { ...ESAS }; S.g = 10; S.refAcik = false; S.ref = null; SON = ''; ONCE = null; guncelle(); };
    $p('ozRef').onclick = () => { sfx('click'); S.refAcik = !S.refAcik; S.ref = S.refAcik ? { ...S.v } : null; SON = S.refAcik ? 'ref' : ''; guncelle(); };
    $p('ozBit').onclick = bitir;
    guncelle(); }
  const yG = ders(sY, { yk: 'TYT8-y0', no: 1, etiketAd: 'GÖZLEM', etiketRenk: '#0891b2', icon: '🔍', name: 'Basınç neye bağlı?', task: 'İbreleri (yoğunluk, yükseklik, taban alanı, üstteki yük) değiştir; ağırlık ve basıncın nasıl değiştiğini gözle.',
    steps: [{ sub: '', ozel: gozlemPanel }] });

  // ---------- 2) SİSTEMİ YORUMLA: soru yok; sistem verilir, öğretmen kalemle yorumlar ----------
  const PK = 'P<sub>K</sub>', PL = 'P<sub>L</sub>', PM = 'P<sub>M</sub>', GK = 'G<sub>K</sub>', GL = 'G<sub>L</sub>', GM = 'G<sub>M</sub>';
  const SISTEM = [
    { ad: 'Aynı malzeme, farklı boyutlar', L: [{ d: 2, h: 10, A: 40 }, { d: 2, h: 20, A: 20 }, { d: 2, h: 30, A: 10 }],
      y: `${FM('P = h · d · g')} → d aynı, basınç yalnız h ile orantılı: 10 : 20 : 30 → <b>${PM} > ${PL} > ${PK}</b><br>Ağırlıklar d · A · h ile orantılı: 800, 800, 600 → ${GK} = ${GL} > ${GM}. Ağırlığı en küçük olan M en büyük basıncı yapar.`,
      n: ['<b>Basınç ağırlık değildir:</b> birim alana düşen dik kuvvettir.', '<b>Sık yapılan yanlış:</b> "Taban alanı büyükse basınç küçüktür." Düzgün silindirde alan büyüdükçe ağırlık da aynı oranda büyür.'] },
    { ad: 'Aynı malzeme ve yükseklik', L: [{ d: 3, h: 20, A: 10 }, { d: 3, h: 20, A: 20 }, { d: 3, h: 20, A: 40 }],
      y: `${FM('G = d · A · h · g')} → ağırlık A ile orantılı → ${GM} > ${GL} > ${GK}<br>${FM('P = h · d · g')} → h ve d aynı → <b>${PK} = ${PL} = ${PM}</b>`,
      n: ['Aynı yükseklikte alan 2 katına çıkarsa ağırlık da 2 katına çıkar; G / A değişmez.', `<b>Dikkat:</b> P = h · d · g yalnız düzgün cisimlerde geçerlidir; koni gibi cisimlerde ${FM(`P = ${F('G', 'A')}`)} hesaplanır.`] },
    { ad: 'Farklı malzemeler', L: [{ d: 1, h: 40, A: 50 }, { d: 4, h: 10, A: 20 }, { d: 2, h: 30, A: 30 }],
      y: `${FM('P = h · d · g')} → h · d çarpımına bakılır: K: 40 · 1 = 40, L: 10 · 4 = 40, M: 30 · 2 = 60 → <b>${PM} > ${PK} = ${PL}</b><br>Taban alanları sonucu etkilemez.`,
      n: ['Basınç hem yüksekliğe hem yoğunluğa bağlıdır; tek birine bakarak karar verilmez.'] },
    { ad: 'Üstte yük olan silindirler', L: [{ d: 2, h: 20, A: 20 }, { d: 2, h: 20, A: 20, F: 20 }, { d: 2, h: 20, A: 40, F: 20 }],
      y: `K: yük yok → ${FM('P = h · d · g')} = 4000 Pa<br>L: ${F('8 N + 20 N', '0,002 m²')} = 14000 Pa · M: ${F('16 N + 20 N', '0,004 m²')} = 9000 Pa → <b>${PL} > ${PM} > ${PK}</b>`,
      n: [`Üstte yük varken ${FM(`P = ${F('G + F', 'A')}`)}; P = h · d · g tek başına kullanılmaz.`, 'N (zeminin tepkisi) burada G + F kadardır; yüzeye dik ve zeminden cisme doğrudur.'] },
  ];
  function sistemPanel(S) {
    let SI = 0, NOT = false;
    const ciz = () => { const Y = SISTEM[SI], yuklu = Y.L.some(v => v.F), satir = (et, f) => `<tr><th>${et}</th>${Y.L.map(f).join('')}</tr>`;
      S.L = Y.L.map(v => ({ ...v })); S.adlar = ['K', 'L', 'M']; S.g = 10; S.goster = false; NOT = false; try { cizTemizle(); } catch (e) {}
      panelAc(S, `<div class="ust"><span>Sistem ${SI + 1} / ${SISTEM.length} · ${Y.ad}</span></div>
        <div class="kut"><table>${satir('', (_, i) => `<th>${'KLM'[i]}</th>`)}${satir('d (g/cm³)', v => `<td>${fs(v.d)}</td>`)}${satir('h (cm)', v => `<td>${fs(v.h)}</td>`)}${satir('A (cm²)', v => `<td>${fs(v.A)}</td>`)}${yuklu ? satir('Yük F (N)', v => `<td>${fs(v.F || 0)}</td>`) : ''}</table>
          <div style="font:700 19px Inter;color:#94a3b8;margin-top:4px">Düzgün silindirler yatay zeminde · g = 10 m/s²</div></div>
        <div class="kut yorumla">✏️ Sistemi yorumlayın.</div>
        <div class="kut form" id="ozYor" style="display:none">${Y.y}</div>
        <div class="kut not-ic" id="ozNot" style="display:none">${Y.n.map(x => `<div>${x}</div>`).join('')}</div>
`, `<button class="btn" id="ozOnc" ${SI ? '' : 'disabled'}>◀ Önceki</button>${SI < SISTEM.length - 1 ? '<button class="btn ana" id="ozSon">Sonraki ▶</button>' : '<button class="btn ana" id="ozBit">Bitir ✓</button>'}`,
        '<button class="btn" id="ozKalem">✏️ Kalem</button><button class="btn" id="ozGos">👁 Göster</button><button class="btn" id="ozNotB">📝 Notlar</button>');
      $p('ozKalem').onclick = () => { sfx('click'); try { cizAc(); } catch (e) {} };
      $p('ozGos').onclick = () => { sfx('click'); S.goster = !S.goster; $p('ozYor').style.display = S.goster ? '' : 'none'; $p('ozGos').textContent = S.goster ? '🙈 Gizle' : '👁 Göster'; $p('ozGos').classList.toggle('ana', S.goster); if (S.goster) $p('ozYor').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
      $p('ozNotB').onclick = () => { sfx('click'); NOT = !NOT; $p('ozNot').style.display = NOT ? '' : 'none'; $p('ozNotB').classList.toggle('ana', NOT); };
      $p('ozOnc').onclick = () => { sfx('click'); SI = Math.max(0, SI - 1); ciz(); };
      if ($p('ozSon')) $p('ozSon').onclick = () => { sfx('click'); SI++; ciz(); };
      if ($p('ozBit')) $p('ozBit').onclick = bitir; };
    ciz(); }
  const yS = ders(sY, { yk: 'TYT8-y1', no: 2, etiketAd: 'SİSTEM', etiketRenk: '#D62828', icon: '✏️', name: 'Sistemi yorumla', task: 'Değerleri verilmiş silindir sistemlerini kalemle yorumlayın.',
    steps: [{ sub: '', ozel: sistemPanel }] });
  FZ.konuEk('TYT', 'Basınç ve Kaldırma Kuvveti', { yorum: [yG, yS] });
})();
