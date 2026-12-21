/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// AYT · SİSTEMİ YORUMLA (1. bölüm: mekanik) — her konu: GÖZLEM (ibreler) + SİSTEM (K, L, M düzenekleri). Motor: konular/yorum_motor.js
(function () {
  const { V3, kutu, silindir, ok, etiket, kart, THREE, F } = FZ, YP = FZ.YP, fs = YP.fs, fb = YP.fb;
  const FM_ = s => `<span class="fm">${s}</span>`;
  const G_ = s => `<b style="color:#4ade80">${s}</b>`;
  const RAD = Math.PI / 180;
  const et = (S, q, val) => S._kisa ? val : `${q} = ${val}`;
  const adYaz = (kod, i, ad, alt, p, dy = -60) => { if (!ad && !alt) return; if (ad && ad.length === 1) { alt = ''; dy = Math.max(dy, -40); } FZ.setTag(kod + 'ad' + i, `${ad ? `<b>${ad}</b>` : ''}${ad && alt ? '<br>' : ''}${alt || ''}`); FZ.show(kod + 'ad' + i, p, 1, 0, dy); };
  const adKur = (kod, n = 3) => { for (let i = 0; i < n; i++) kart(kod + 'ad' + i, '', '#F5C400'); };
  const kenar = (m, renk = 0x1f2937) => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: renk })); m.add(e); return e; };
  const ip = (g, renk = 0x3f3f46) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(), V3(0, 1, 0)]), new THREE.LineBasicMaterial({ color: renk })); g.add(l); return l; };
  const ipYap = (l, pts) => { l.geometry.setFromPoints(pts); l.geometry.computeBoundingSphere(); l.visible = true; };
  const ayrinti = (S, L, i) => !S._kisa && i === L.length - 1;   // ayrıntılı etiketler yalnız tek / şimdiki düzenekte (Referans'ta kalabalık olmasın)
  const hayalet = (renk, op = .28) => new THREE.MeshLambertMaterial({ color: renk, transparent: true, opacity: op, depthWrite: false });
  const yorumKonu = sp => FZ.yorumKonu(Object.assign({ sigdir: true }, sp));
  FZ.YP.yard = { et, adYaz, adKur, kenar, ip, ipYap, hayalet, FM_, G_, ayrinti: (S, L, i) => !S._kisa && i === L.length - 1, yorumKonu: sp => FZ.yorumKonu(Object.assign({ sigdir: true }, sp)) };

  // =====================================================================
  // 1) VEKTÖRLER — iki kuvvetin bileşkesi (kareli tahtada)
  // =====================================================================
  { const TY = .7, BW = 3.8, BH = 2.3;
    yorumKonu({ sinav: 'AYT', konu: 'Vektörler', kod: 'AYT1', icon: '↗️', baslik: 'İki kuvvetin bileşkesi',
      gorev: 'İki kuvvetin büyüklüğünü ve aralarındaki açıyı değiştir; bileşke kuvvetin büyüklüğünü ve yönünü gözle.',
      v0: { F1: 6, F2: 4, th: 60 }, 
      ibre: [{ k: 'F1', ad: '1. kuvvet (F₁)', min: 0, max: 10, adim: 0.5, yaz: v => `${fs(v)} N`, tb: 'F₁ (N)' },
        { k: 'F2', ad: '2. kuvvet (F₂)', min: 0, max: 10, adim: 0.5, yaz: v => `${fs(v)} N`, tb: 'F₂ (N)' },
        { k: 'th', ad: 'Ara açı (θ)', min: 0, max: 180, adim: 15, yaz: v => `${fs(v)}°`, tb: 'θ', hizli: [['0°', 0], ['60°', 60], ['90°', 90], ['120°', 120], ['180°', 180]] }],
      hesap: v => { const t = v.th * RAD, Rx = v.F1 + v.F2 * Math.cos(t), Ry = v.F2 * Math.sin(t), R = Math.hypot(Rx, Ry);
        return { R, Rx, Ry, al: R > 1e-9 ? Math.atan2(Ry, Rx) / RAD : 0, mn: Math.abs(v.F1 - v.F2), mx: v.F1 + v.F2 }; },
      kartlar: (v, H) => [['Bileşke (R)', `${fs(H.R, 2)} N`, 'kosinüs teoremi', 'p'], ['R ile F₁ arası açı', `${fs(H.al, 1)}°`, 'bileşenlerden'], ['x bileşeni', `${fs(H.Rx, 2)} N`, 'R<sub>x</sub> = F₁ + F₂ · cos θ'],
        ['y bileşeni', `${fs(H.Ry, 2)} N`, 'R<sub>y</sub> = F₂ · sin θ'], ['En küçük R', `${fs(H.mn)} N`, 'θ = 180° iken |F₁ − F₂|'], ['En büyük R', `${fs(H.mx)} N`, 'θ = 0° iken F₁ + F₂']],
      izle: [['R', 'bileşke'], ['al', 'bileşkenin F₁ ile açısı']],
      cubuk: ['bileşke', H => H.R, x => `${fs(x, 2)} N`],
      bilgiEk: k => k === 'th' ? 'Kuvvetler aynı kalırken aradaki açı büyüdükçe bileşke küçülür.' : 'Bileşke, büyük olan kuvvete daha yakın yönelir.',
      form: (v, H) => `<b>1. YOL</b> ${FM_('R² = F₁² + F₂² + 2 · F₁ · F₂ · cos θ')}<br>R = √(${fs(v.F1)}² + ${fs(v.F2)}² + 2 · ${fs(v.F1)} · ${fs(v.F2)} · cos ${fs(v.th)}°) = ${G_(`${fs(H.R, 2)} N`)}<br>
        <b>2. YOL</b> ${FM_('R<sub>x</sub> = F₁ + F₂ · cos θ')} ${FM_('R<sub>y</sub> = F₂ · sin θ')} ${FM_('R = √(R<sub>x</sub>² + R<sub>y</sub>²)')}<br>R = √(${fs(H.Rx, 2)}² + ${fs(H.Ry, 2)}²) = ${G_(`${fs(H.R, 2)} N`)} &nbsp; ${FM_('|F₁ − F₂| ≤ R ≤ F₁ + F₂')}`,
      notlar: ['Vektörler <b>uç uca</b> eklenir ya da <b>paralelkenar</b> çizilir: bileşke, ortak başlangıçtan paralelkenarın karşı köşesine giden köşegendir.', 'İki kuvvetin bileşkesi en çok F₁ + F₂ (aynı yön), en az |F₁ − F₂| (zıt yön) olur.', '<b>Sık yapılan yanlış:</b> 3 N ile 4 N\'un bileşkesini her zaman 7 N sanmak. Bileşke açıya bağlıdır (dik ise 5 N).'],
      sistemler: [
        { ad: 'Eşit kuvvetler, farklı açı', L: [{ F1: 6, F2: 6, th: 0 }, { F1: 6, F2: 6, th: 90 }, { F1: 6, F2: 6, th: 180 }],
          y: `K: aynı yön → R = 6 + 6 = 12 N · L: dik → R = √(36 + 36) = 6√2 ≈ 8,49 N · M: zıt yön → R = 6 − 6 = 0<br>→ <b>R<sub>K</sub> > R<sub>L</sub> > R<sub>M</sub></b>`, n: ['Açı büyüdükçe bileşke küçülür; eşit ve zıt iki kuvvetin bileşkesi sıfırdır (cisim dengede).'] },
        { ad: 'Farklı kuvvet ve açılar', L: [{ F1: 4, F2: 4, th: 60 }, { F1: 4, F2: 4, th: 120 }, { F1: 3, F2: 4, th: 90 }],
          y: `K: R = √(16 + 16 + 2 · 16 · ${F('1', '2')}) = 4√3 ≈ 6,93 N · L: R = √(16 + 16 − 16) = 4 N (eşit kuvvetler arası açı 120° ise R = F) · M: R = √(9 + 16) = 5 N<br>→ <b>R<sub>K</sub> > R<sub>M</sub> > R<sub>L</sub></b>`, n: ['Eşit iki kuvvet arasındaki açı 120° ise bileşke kuvvetlerden birine eşittir.', 'Dik kuvvetlerde Pisagor: 3-4-5 üçgeni.'] },
        { ad: 'Bileşkenin sınırları', L: [{ F1: 8, F2: 2, th: 0 }, { F1: 8, F2: 2, th: 90 }, { F1: 8, F2: 2, th: 180 }],
          y: `K: 10 N · L: √(64 + 4) ≈ 8,25 N · M: 6 N → <b>R<sub>K</sub> > R<sub>L</sub> > R<sub>M</sub></b><br>Bileşke her açıda ${FM_('6 N ≤ R ≤ 10 N')} aralığındadır; L\'de bileşke büyük kuvvete (F₁) daha yakındır (α ≈ 14°).`, n: ['Bileşke iki kuvvetin farkından küçük, toplamından büyük olamaz.'] }],
      kur(g) { adKur('AYT1'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const tah = kutu(t, BW, BH, .08, 0xf8fafc, 0, TY + BH / 2, 0, { edge: false }); kutu(t, BW + .12, .1, .14, 0x9a6b3f, 0, TY - .04, 0, { edge: false });
          kutu(t, BW + .12, .08, .12, 0x9a6b3f, 0, TY + BH + .03, 0, { edge: false });
          [-1, 1].forEach(sx => { kutu(t, .08, TY + BH + .1, .08, 0x6e4a28, sx * (BW / 2 + .04), (TY + BH + .1) / 2, 0, { edge: false }); kutu(t, .08, .06, .7, 0x6e4a28, sx * (BW / 2 + .04), .03, .1, { edge: false }); });
          const pts = []; for (let x = -BW / 2 + .2; x < BW / 2; x += .4) pts.push(V3(x, TY + .05, .045), V3(x, TY + BH - .05, .045));
          for (let y = TY + .25; y < TY + BH; y += .4) pts.push(V3(-BW / 2 + .05, y, .045), V3(BW / 2 - .05, y, .045));
          t.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xcbd5e1 })));
          FZ.metalTop(t, .07, 0, TY + .3, .06, 0x334155);
          o.S.push({ t, o1: ok(0x2563eb, 'AYT1a' + i), o2: ok(0xdc2626, 'AYT1b' + i), oR: ok(0x7c3aed, 'AYT1R' + i), c1: FZ.cizgi(t, 0x64748b), c2: FZ.cizgi(t, 0x64748b) });
          [['a', '#2563eb'], ['b', '#dc2626'], ['R', '#7c3aed'], ['t', '#334155']].forEach(([q, c]) => etiket('AYT1' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => BW / 2), .7), k = 1.75 / Math.max(...Hs.map((H, i) => Math.max(H.R, L[i].F1, L[i].F2)), 1);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], O = V3(X, TY + .3, .1), t = v.th * RAD;
          n.t.position.set(X, 0, 0); const e2 = V3(Math.cos(t), Math.sin(t), 0), u1 = V3(X + k * v.F1, O.y, .1), u2 = O.clone().addScaledVector(e2, k * v.F2), uR = V3(X + k * H.Rx, O.y + k * H.Ry, .1);
          YP.ok(S, n.o1, O, V3(1, 0, 0), k * v.F1); YP.ok(S, n.o2, O, e2, k * v.F2); YP.ok(S, n.oR, O, V3(H.Rx, H.Ry, 0), k * H.R);
          if (S.goster && v.F1 > 0 && v.F2 > 0 && v.th > 0 && v.th < 180) { FZ.setLine(n.c1, [u1.clone().sub(n.t.position), uR.clone().sub(n.t.position)]); FZ.setLine(n.c2, [u2.clone().sub(n.t.position), uR.clone().sub(n.t.position)]); } else { n.c1.visible = n.c2.visible = false; }
          if (v.F1 > 0) YP.tag(S, 'AYT1a' + i, et(S, 'F₁', `${fs(v.F1)} N`), u1, 26, 22);
          if (v.F2 > 0) YP.tag(S, 'AYT1b' + i, et(S, 'F₂', `${fs(v.F2)} N`), u2, -20, -18);
          if (H.R > 1e-6) YP.tag(S, 'AYT1R' + i, et(S, 'R', `${fs(H.R, 2)} N`), uR, 30, -20);
          if (!S._kisa) YP.tag(S, 'AYT1t' + i, `θ = ${fs(v.th)}°`, O, -70, 8, true);
          adYaz('AYT1', i, ad[i], '', V3(X, TY + BH + .1, 0), -40); });
        return { w: D.w, h: TY + BH }; } }); }

  // =====================================================================
  // 2) BAĞIL HAREKET — akıntılı nehirde kayık (yukarıdan bakış)
  // =====================================================================
  { const s = .03, YS = .06;   // 1 m = 0,03 birim
    const hes = v => { const t = v.th * RAD, vy = v.vk * Math.sin(t), vx = v.vk * Math.cos(t) + v.vs, T = v.d / vy; return { vy, vx, T, x: vx * T, v: Math.hypot(vx, vy) }; };
    yorumKonu({ sinav: 'AYT', konu: 'Bağıl Hareket', kod: 'AYT2', icon: '🚤', baslik: 'Akıntılı nehirde kayık',
      gorev: 'Akıntı hızını, kayığın suya göre hızını, burnunun kıyıyla yaptığı açıyı ve nehrin genişliğini değiştir; karşıya geçiş süresini ve kayığın nereye çıktığını gözle.',
      v0: { vs: 2, vk: 4, th: 90, d: 120 }, yukari: .9,
      ibre: [{ k: 'vs', ad: 'Akıntı hızı (v<sub>a</sub>)', min: 0, max: 4, adim: 0.5, yaz: v => `${fs(v)} m/s`, tb: 'v<sub>a</sub> (m/s)' },
        { k: 'vk', ad: 'Kayık, suya göre (v<sub>k</sub>)', min: 1, max: 6, adim: 0.5, yaz: v => `${fs(v)} m/s`, tb: 'v<sub>k</sub> (m/s)' },
        { k: 'th', ad: 'Burun–kıyı açısı (θ)', min: 30, max: 150, adim: 15, yaz: v => `${fs(v, 1)}°`, tb: 'θ', hizli: [['60°', 60], ['90°', 90], ['120°', 120]] },
        { k: 'd', ad: 'Nehir genişliği (d)', min: 40, max: 200, adim: 20, yaz: v => `${fs(v)} m`, tb: 'd (m)' }],
      hesap: hes,
      kartlar: (v, H) => [['Geçiş süresi', `${fs(H.T, 1)} s`, 'yalnız kıyıya dik hız belirler', 'p'], ['Kıyıya dik hız', `${fs(H.vy, 2)} m/s`, 'v<sub>k</sub> · sin θ'], ['Kıyıya paralel hız', `${fs(H.vx, 2)} m/s`, 'v<sub>k</sub> · cos θ + v<sub>a</sub>'],
        ['Kayma (sürüklenme)', `${fs(H.x, 1)} m`, H.x >= 0 ? 'akıntı yönünde' : 'akıntıya karşı yönde', 'g'], ['Yere göre hız', `${fs(H.v, 2)} m/s`, 'iki hızın bileşkesi'], ['Alınan yol', `${fs(Math.hypot(v.d, H.x), 1)} m`, 'yere göre']],
      izle: [['T', 'geçiş süresi'], ['x', 'kayma']],
      cubuk: ['geçiş süresi', H => H.T, x => `${fs(x, 1)} s`],
      bilgiEk: k => k === 'vs' ? 'Akıntı yalnız kıyıya paralel hızı değiştirir; geçiş süresi akıntıya bağlı değildir.' : '',
      form: (v, H) => `${FM_(`t = ${F('d', 'v<sub>k</sub> · sin θ')}`)} &nbsp; ${FM_('x = (v<sub>k</sub> · cos θ + v<sub>a</sub>) · t')}<br>t = ${F(`${fs(v.d)} m`, `${fs(H.vy, 2)} m/s`)} = ${G_(`${fs(H.T, 1)} s`)} · x = ${fs(H.vx, 2)} · ${fs(H.T, 1)} = ${G_(`${fs(H.x, 1)} m`)}<br>${FM_('v<sub>yere</sub> = v<sub>kayık, suya</sub> + v<sub>akıntı</sub>')} (vektörel)`,
      notlar: ['Kayık, suya göre burnunun gösterdiği yönde gider; su da kayığı akıntı yönünde taşır. Yere göre hız bu iki hızın <b>vektörel toplamıdır</b>.', 'Karşıya geçiş süresini yalnız <b>kıyıya dik</b> hız bileşeni belirler; akıntı süreyi değiştirmez, yalnız kaymayı değiştirir.', 'Tam karşıya çıkmak için burun akıntıya karşı çevrilir: v<sub>k</sub> · cos θ = −v<sub>a</sub>.', 'En kısa sürede geçmek için burun kıyıya dik tutulur (θ = 90°).'],
      sistemler: [
        { ad: 'Akıntı farklı', L: [{ vs: 0, vk: 4, th: 90, d: 120 }, { vs: 2, vk: 4, th: 90, d: 120 }, { vs: 3, vk: 4, th: 90, d: 120 }],
          y: `Dik hız hepsinde 4 m/s → ${FM_(`t = ${F('120', '4')} = 30 s`)} → <b>t<sub>K</sub> = t<sub>L</sub> = t<sub>M</sub></b><br>Kayma: K: 0 · L: 2 · 30 = 60 m · M: 3 · 30 = 90 m → <b>x<sub>M</sub> > x<sub>L</sub> > x<sub>K</sub></b>`, n: ['Akıntı hızlansa da kayık karşıya aynı sürede geçer, yalnız daha aşağıya çıkar.'] },
        { ad: 'Burun açısı farklı', L: [{ vs: 3, vk: 5, th: 90, d: 120 }, { vs: 3, vk: 5, th: 126.87, d: 120 }, { vs: 3, vk: 5, th: 60, d: 120 }], not: 'L: cos θ = −0,6 · sin θ = 0,8',
          y: `K: t = ${F('120', '5')} = 24 s, x = 3 · 24 = 72 m · L: dik hız 4 m/s, t = 30 s; paralel hız 5 · (−0,6) + 3 = 0 → <b>tam karşıya</b> çıkar · M: dik hız ≈ 4,33 m/s, t ≈ 27,7 s; paralel hız 2,5 + 3 = 5,5 m/s → x ≈ 152 m<br>→ <b>t<sub>L</sub> > t<sub>M</sub> > t<sub>K</sub></b> · <b>x<sub>M</sub> > x<sub>K</sub> > x<sub>L</sub> = 0</b>`, n: ['En kısa süre: burun kıyıya dik (K). Tam karşıya çıkış: burun akıntıya karşı eğik (L), ama süre uzar.'] },
        { ad: 'Nehir genişliği farklı', L: [{ vs: 2, vk: 4, th: 90, d: 60 }, { vs: 2, vk: 4, th: 90, d: 120 }, { vs: 2, vk: 4, th: 90, d: 180 }],
          y: `t: 15 s, 30 s, 45 s · x: 30 m, 60 m, 90 m → <b>t ve x genişlikle doğru orantılı</b> (1 : 2 : 3).<br>Yere göre hız hepsinde √(16 + 4) ≈ 4,47 m/s (eşit).`, n: ['Hızlar aynı olduğu için yol açısı (gidiş doğrultusu) aynıdır; yalnız yol uzar.'] }],
      kur(g) { adKur('AYT2'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const ky = [0, 1].map(() => kutu(t, 1, .14, .4, 0x4d8b3a, 0, .07, 0, { edge: false })); ky.forEach(k => k.material = FZ.kiyiMat(4, .5));   // üstü çim, yanı toprak
          const agac = FZ.agac(t, .9), cali = FZ.cali(t, .28), agac2 = FZ.agac(t, .8), cali2 = FZ.cali(t, .25);   // iki kıyıda birer ağaç ve çalı (konu anlatımındaki gibi)
          const isk = [0, 1].map(j => { const a = FZ.iskele(t, .32, .5, .1); a.position.y = .04; if (j) a.rotation.y = Math.PI; return a; });   // kalkış ve varış iskeleleri: döşeme kıyının üst yüzüyle aynı hizada
          const kay = FZ.kayik(t, 1.1); kay.children[0].position.y = .04 - YS - kay.userData.boy.su; const yol = FZ.ledRota(t, { renk: 0xfacc15, en: .15 }), bas = silindir(t, .06, .06, .05, 0xfacc15, 0, .06, 0, { edge: false }), var_ = silindir(t, .08, .08, .05, 0xef4444, 0, .06, 0, { edge: false });
          o.S.push({ t, agac, cali, agac2, cali2, isk, su: null, suK: '', sonT: null, ky, kay, yol, bas, var_, ok_: ok(0x16a34a, 'AYT2k' + i), oa: ok(0x2563eb, 'AYT2a' + i), ov: ok(0x7c3aed, 'AYT2v' + i) });
          [['k', '#16a34a'], ['a', '#2563eb'], ['v', '#7c3aed'], ['x', '#b91c1c']].forEach(([q, c]) => etiket('AYT2' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const gen = L.map((v, i) => Math.max(Math.abs(Hs[i].x) * s / 2 + .9, 1.6)), D = YP.diz(gen, .9), dM = Math.max(...L.map(v => v.d)) * s, kv = 1.15 / Math.max(...Hs.map((H, i) => Math.max(H.v, L[i].vk, L[i].vs)), 1);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], W = v.d * s, uz = gen[i] * 2, x0 = -H.x * s / 2;
          n.t.position.set(X, 0, 0);
          const suK = uz.toFixed(2) + '|' + W.toFixed(2); if (n.suK !== suK) { n.suK = suK; if (n.su) n.su.yokEt(); n.su = FZ.akanSu(n.t, uz, W, { olc: .35, sayi: 8, ara: .06, alanX: uz, alanZ: W * .85 }); n.su.position.y = .04; }   // gerçekçi akan su (genişlik değişince yeniden kurulur)
          const dtS = n.sonT == null ? 0 : Math.max(0, Math.min(.1, S.t - n.sonT)); n.sonT = S.t; n.su.engeller = [{ x: n.kay.position.x, z: n.kay.position.z, r: .7 }]; n.su.guncelle(dtS, v.vs * .06 * uz, 0, 0);   // dalgalar akıntı hızıyla akıntı yönünde (+x) ilerler; akıntı yoksa dalga yok
          n.ky.forEach((k, j) => { k.scale.set(uz, 1, 1); k.position.z = (j ? -1 : 1) * (W / 2 + .2); }); n.agac.position.set(-uz * .32, .14, -(W / 2 + .2)); n.cali.position.set(uz * .3, .14, -(W / 2 + .2)); n.agac2.position.set(uz * .42, .14, W / 2 + .25); n.cali2.position.set(-uz * .4, .14, W / 2 + .22);
          const A0 = V3(x0, YS, W / 2), B0 = V3(x0 + H.x * s, YS, -W / 2), ip = Math.min(.12, W * .08), A = A0.clone().lerp(B0, ip / W), B = B0.clone().lerp(A0, ip / W); n.yol.ayarla(A, B);   // kayık iskele ucundan kalkar, karşı iskele ucuna varır (iskeleler kıyıdan ip kadar suya uzanır; yol doğrultusu aynı)
          n.isk[0].position.set(A.x, .04, A.z); n.isk[1].position.set(B.x, .04, B.z); n.bas.position.set(A.x, .06, A.z); n.var_.position.set(B.x, .06, B.z); n.var_.visible = S.goster;
          const u = (S.t * .18) % 1, P = A.clone().lerp(B, u); n.kay.position.copy(P); n.kay.rotation.y = v.th * RAD; n.kay.cek(S.t * .8);
          const Pw = P.clone().add(n.t.position); Pw.y = .35; const hk = V3(Math.cos(v.th * RAD), 0, -Math.sin(v.th * RAD));
          YP.ok(S, n.ok_, Pw, hk, kv * v.vk); YP.ok(S, n.oa, Pw, V3(1, 0, 0), kv * v.vs); YP.ok(S, n.ov, Pw, V3(H.vx, 0, -H.vy), kv * H.v);
          if (!S._kisa) YP.tag(S, 'AYT2k' + i, et(S, 'v<sub>k</sub>', `${fs(v.vk)} m/s`), Pw.clone().addScaledVector(hk, kv * v.vk), -10, -16);
          if (v.vs > 0 && !S._kisa) YP.tag(S, 'AYT2a' + i, et(S, 'v<sub>a</sub>', `${fs(v.vs)} m/s`), Pw.clone().add(V3(kv * v.vs, 0, 0)), 30, 14);
          YP.tag(S, 'AYT2x' + i, S._kisa ? `${fs(H.x, 1)} m` : `x = ${fs(H.x, 1)} m · t = ${fs(H.T, 1)} s`, V3(X + B.x, .1, B.z - .25), 0, -18);
          adYaz('AYT2', i, ad[i], et(S, 'd', `${fs(v.d)} m`), V3(X, .2, W / 2 + .45), 50); });
        return { w: D.w, h: dM * .9 + .6, cy: 0 }; } }); }

  // =====================================================================
  // 3) NEWTON'UN HAREKET YASALARI — masadaki kutu + makaradan sarkan ağırlık
  // =====================================================================
  { const g0 = 10, TY = 1.5;
    const hes = v => { const G1 = v.m1 * g0, G2 = v.m2 * g0, fmax = v.k * G1, kay = G2 > fmax + 1e-9, a = kay ? (G2 - fmax) / (v.m1 + v.m2) : 0;
      return { G1, G2, N: G1, f: kay ? fmax : G2, a, T: v.m2 * (g0 - a), fmax, kay: kay ? 1 : 0 }; };
    yorumKonu({ sinav: 'AYT', konu: "Newton'un Hareket Yasaları", kod: 'AYT3', icon: '🧱', baslik: 'Makaralı sistemde ivme ve ip gerilmesi',
      gorev: 'Masadaki kutunun ve sarkan ağırlığın kütlesini, masanın sürtünme katsayısını değiştir; ivmeyi ve ipteki gerilmeyi gözle (makara sürtünmesiz, ip hafif).',
      v0: { m1: 4, m2: 2, k: 0 }, data: [['g', '10 m/s²']], 
      ibre: [{ k: 'm1', ad: 'Kutu (m₁)', min: 1, max: 10, adim: 0.5, yaz: v => `${fs(v)} kg`, tb: 'm₁ (kg)' },
        { k: 'm2', ad: 'Sarkan (m₂)', min: 0.5, max: 10, adim: 0.5, yaz: v => `${fs(v)} kg`, tb: 'm₂ (kg)' },
        { k: 'k', ad: 'Sürtünme katsayısı (k)', min: 0, max: 0.6, adim: 0.05, yaz: v => fs(v), tb: 'k' }],
      hesap: hes,
      kartlar: (v, H) => [['İvme (a)', `${fs(H.a, 2)} m/s²`, H.kay ? 'iki cisim aynı ivmeyle' : 'sistem durgun', 'p'], ['İp gerilmesi (T)', `${fs(H.T, 2)} N`, 'T = m₂ · (g − a)'], ['Sarkanın ağırlığı', `${fs(H.G2, 1)} N`, 'G₂ = m₂ · g', 'g'],
        ['Sürtünme (f)', `${fs(H.f, 1)} N`, H.kay ? 'f = k · N' : 'durgun: f = G₂'], ['En büyük sürtünme', `${fs(H.fmax, 1)} N`, 'k · m₁ · g'], ['Toplam kütle', `${fs(v.m1 + v.m2)} kg`, 'ivmelenen kütle']],
      izle: [['a', 'ivme'], ['T', 'ip gerilmesi']],
      cubuk: ['ivme', H => H.a, x => `${fs(x, 2)} m/s²`],
      bilgiEk: (k, v, H) => H.kay ? `İp gerilmesi (${fs(H.T, 1)} N) sarkan ağırlıktan (${fs(H.G2, 1)} N) küçük: sarkan cisim aşağı ivmelendiği için T < G₂.` : 'G₂ en büyük sürtünmeyi aşmıyor: sistem durgun, T = G₂.',
      form: (v, H) => `${FM_(`a = ${F('m₂ · g − k · m₁ · g', 'm₁ + m₂')}`)} &nbsp; ${FM_('T = m₂ · (g − a)')}<br>${H.kay ? `a = ${F(`${fs(H.G2, 1)} − ${fs(H.fmax, 1)}`, `${fs(v.m1)} + ${fs(v.m2)}`)} = ${G_(`${fs(H.a, 2)} m/s²`)} · T = ${fs(v.m2)} · (10 − ${fs(H.a, 2)}) = ${G_(`${fs(H.T, 2)} N`)}<br><b>2. YOL</b> (kutu için) ${FM_('T − f = m₁ · a')} → T = ${fs(H.f, 1)} + ${fs(v.m1)} · ${fs(H.a, 2)} = ${fs(H.T, 2)} N` : `G₂ = ${fs(H.G2, 1)} N ≤ f<sub>max</sub> = ${fs(H.fmax, 1)} N → ${G_('a = 0')}, T = G₂ = ${fs(H.T, 1)} N`}`,
      notlar: ['<b>Kutu:</b> G₁ aşağı, masanın tepkisi N yukarı (N = G₁), ip gerilmesi T makaraya doğru, sürtünme f harekete zıt.', '<b>Sarkan cisim:</b> G₂ aşağı, T yukarı. Aşağı ivmelendiği için <b>T < G₂</b>; T = G₂ ancak sistem durgunken olur.', 'İp gergin ve uzamaz olduğu için iki cismin ivmesinin büyüklüğü aynıdır.', '<b>Sık yapılan yanlış:</b> "İp gerilmesi sarkan cismin ağırlığına eşittir." Hareket varsa eşit değildir.'],
      sistemler: [
        { ad: 'Sürtünmesiz, sarkan kütle farklı', L: [{ m1: 4, m2: 1, k: 0 }, { m1: 4, m2: 2, k: 0 }, { m1: 4, m2: 4, k: 0 }],
          y: `${FM_(`a = ${F('m₂ · g', 'm₁ + m₂')}`)} → K: ${F('10', '5')} = 2 m/s² · L: ${F('20', '6')} ≈ 3,33 m/s² · M: ${F('40', '8')} = 5 m/s²<br>T = m₁ · a: 8 N · 13,3 N · 20 N → <b>a<sub>M</sub> > a<sub>L</sub> > a<sub>K</sub></b>, <b>T<sub>M</sub> > T<sub>L</sub> > T<sub>K</sub></b>`, n: ['Her durumda T < G₂ (K: 8 N < 10 N, M: 20 N < 40 N).'] },
        { ad: 'Sürtünmeli masa (k = 0,5)', L: [{ m1: 4, m2: 1, k: 0.5 }, { m1: 4, m2: 2, k: 0.5 }, { m1: 4, m2: 6, k: 0.5 }],
          y: `f<sub>max</sub> = 0,5 · 40 = 20 N.<br>K: G₂ = 10 N < 20 N → durur, T = 10 N · L: G₂ = 20 N = f<sub>max</sub> → durur, T = 20 N · M: a = ${F('60 − 20', '10')} = 4 m/s², T = 6 · (10 − 4) = 36 N<br>→ <b>a<sub>M</sub> > a<sub>K</sub> = a<sub>L</sub> = 0</b>`, n: ['Durgun sistemde sürtünme G₂ kadardır (K\'de 10 N), k · N değildir.'] },
        { ad: 'Toplam kütle aynı', L: [{ m1: 5, m2: 1, k: 0 }, { m1: 3, m2: 3, k: 0 }, { m1: 1, m2: 5, k: 0 }],
          y: `Toplam kütle 6 kg: a = ${F('m₂ · 10', '6')} → K: 1,67 · L: 5 · M: 8,33 m/s² → <b>a<sub>M</sub> > a<sub>L</sub> > a<sub>K</sub></b><br>T = m₁ · a: K: 8,33 N · L: 15 N · M: 8,33 N → <b>T<sub>L</sub> > T<sub>K</sub> = T<sub>M</sub></b>`, n: ['T = m₁ · m₂ · g / (m₁ + m₂): kütleler eşitken en büyüktür.'] }],
      kur(g) { adKur('AYT3'); const o = { S: [] }, tah = FZ.dokuMat('tahta');
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          kutu(t, 1.9, .08, .9, 0x9a6b3f, -.95, TY - .04, 0, { edge: false }); [[-1.8, .35], [-1.8, -.35], [-.1, .35], [-.1, -.35]].forEach(([x, z]) => kutu(t, .07, TY - .08, .07, 0x6e4a28, x, (TY - .08) / 2, z, { edge: false }));
          kutu(t, .06, .3, .06, 0x6b7280, .08, TY + .1, -.12, { edge: false }); const mk = silindir(t, .14, .14, .06, 0x9ca3af, .14, TY + .16, 0, { edge: false }); mk.rotation.x = Math.PI / 2;
          const k = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), tah); k.castShadow = true; kenar(k, 0x5b3a1e); t.add(k);
          const ag = FZ.agirlik(t, 0x9ca3af, .6, .26), i1 = ip(t), i2 = ip(t);
          o.S.push({ t, k, ag, i1, i2, oG1: ok(0xdc2626, 'AYT3g' + i), oN: ok(0x16a34a, 'AYT3n' + i), oT1: ok(0x2563eb, 'AYT3t' + i), of: ok(0xf97316, 'AYT3f' + i), oT2: ok(0x2563eb, 'AYT3u' + i), oG2: ok(0xdc2626, 'AYT3h' + i), oa1: ok(0xfacc15, 'AYT3a' + i), oa2: ok(0xfacc15, 'AYT3b' + i) });
          [['g', '#dc2626'], ['n', '#16a34a'], ['t', '#2563eb'], ['f', '#f97316'], ['u', '#2563eb'], ['h', '#dc2626'], ['a', '#a16207']].forEach(([q, c]) => etiket('AYT3' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => 1.25), 1.1), kF = .95 / Math.max(...Hs.map(H => Math.max(H.G1, H.G2, H.T)), 1), aM = Math.max(...Hs.map(H => H.a), 1e-9);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], b = .36 + .035 * v.m1, kx = -.75, hh = .3 + .04 * v.m2, yAg = .75;
          n.t.position.set(X, 0, 0); n.k.scale.setScalar(b); n.k.position.set(kx, TY + b / 2, 0);
          n.ag.scale.set(1 + .03 * v.m2, hh / .6, 1 + .03 * v.m2); n.ag.position.set(.28, yAg, 0);
          ipYap(n.i1, [V3(kx + b / 2, TY + .3, 0), V3(.14, TY + .3, 0)]); ipYap(n.i2, [V3(.28, TY + .16, 0), V3(.28, yAg + hh, 0)]);
          const z = .5, cx = X + kx, ay = yAg + hh * .45;
          YP.ok(S, n.oG1, V3(cx, TY + b / 2, z), V3(0, -1, 0), kF * H.G1); YP.ok(S, n.oN, V3(cx - b * .25, TY, z), V3(0, 1, 0), kF * H.N);
          YP.ok(S, n.oT1, V3(cx + b / 2, TY + .3, 0), V3(1, 0, 0), kF * H.T); YP.ok(S, n.of, V3(cx, TY + .02, z), V3(-1, 0, 0), kF * H.f);
          YP.ok(S, n.oT2, V3(X + .28, yAg + hh, .25), V3(0, 1, 0), kF * H.T); YP.ok(S, n.oG2, V3(X + .28, ay, .25), V3(0, -1, 0), kF * H.G2);
          if (H.a > 1e-9) { YP.ok(S, n.oa1, V3(cx - .3, TY + b + .3, 0), V3(1, 0, 0), .6 * H.a / aM); YP.ok(S, n.oa2, V3(X + .7, ay + .3, 0), V3(0, -1, 0), .6 * H.a / aM);
            YP.tag(S, 'AYT3a' + i, et(S, 'a', `${fs(H.a, 2)} m/s²`), V3(cx - .3, TY + b + .3, 0), -40, -22); }
          if (ayrinti(S, L, i)) { YP.tag(S, 'AYT3g' + i, `G₁ = ${fs(H.G1)} N`, V3(cx, TY + b / 2 - kF * H.G1 * .7, z), 52, 0); YP.tag(S, 'AYT3n' + i, `N = ${fs(H.N)} N`, V3(cx - b * .25, TY + kF * H.N * .6, z), -62, 0); }
          YP.tag(S, 'AYT3t' + i, et(S, 'T', `${fs(H.T, 1)} N`), V3(cx + b / 2 + kF * H.T, TY + .3, 0), 30, 22);
          if (H.f > 0 && ayrinti(S, L, i)) YP.tag(S, 'AYT3f' + i, `f = ${fs(H.f, 1)} N`, V3(cx - kF * H.f, TY, z), -20, 22);
          YP.tag(S, 'AYT3h' + i, et(S, 'G₂', `${fs(H.G2, 1)} N`), V3(X + .28, ay - kF * H.G2, .25), 40, 10);
          adYaz('AYT3', i, ad[i], '', V3(X - .5, TY + 1.5, 0), -40); });
        return { w: D.w, h: TY + 1.2 }; } }); }

  // =====================================================================
  // 4) BİR BOYUTTA SABİT İVMELİ HAREKET — üç şeritli yolda arabalar
  // =====================================================================
  { const SER = 1.9;
    const hes = v => { let ts = Infinity, vS, x; if (v.a < 0 && v.v0 > 0) ts = v.v0 / -v.a;
      if (v.a < 0 && v.t >= ts) { vS = 0; x = v.v0 * ts / 2; } else if (v.a < 0 && v.v0 <= 0) { vS = 0; x = 0; ts = 0; } else { vS = v.v0 + v.a * v.t; x = v.v0 * v.t + v.a * v.t * v.t / 2; }
      return { v: vS, x, ts: isFinite(ts) ? ts : -1, dur: vS === 0 && v.a < 0 ? 1 : 0, ort: v.t > 0 ? x / v.t : v.v0 }; };
    yorumKonu({ sinav: 'AYT', konu: 'Bir Boyutta Sabit İvmeli Hareket', kod: 'AYT4', icon: '🚗', baslik: 'Hız, ivme ve alınan yol',
      gorev: 'Arabanın ilk hızını, ivmesini ve süreyi değiştir; son hızı ve alınan yolu gözle. Negatif ivme frendir: araba durunca geri gitmez.',
      v0: { v0: 10, a: 2, t: 5 }, yukari: .75,
      ibre: [{ k: 'v0', ad: 'İlk hız (v₀)', min: 0, max: 20, adim: 1, yaz: v => `${fs(v)} m/s`, tb: 'v₀ (m/s)' },
        { k: 'a', ad: 'İvme (a)', min: -4, max: 4, adim: 0.5, yaz: v => `${fs(v)} m/s²`, tb: 'a (m/s²)' },
        { k: 't', ad: 'Süre (t)', min: 0, max: 10, adim: 0.5, yaz: v => `${fs(v)} s`, tb: 't (s)' }],
      hesap: hes,
      kartlar: (v, H) => [['Son hız (v)', `${fs(H.v, 2)} m/s`, H.dur ? 'araba durdu (fren)' : 'v = v₀ + a · t', 'p'], ['Alınan yol (x)', `${fs(H.x, 1)} m`, 'hız–zaman grafiğinin altındaki alan', 'g'], ['Ortalama hız', `${fs(H.ort, 2)} m/s`, 'x ÷ t'],
        ['Durma süresi', H.ts >= 0 ? `${fs(H.ts, 2)} s` : '—', v.a < 0 ? 'v₀ ÷ |a|' : 'fren yok'], ['Hız değişimi', `${fs(H.v - v.v0, 2)} m/s`, 'Δv'], ['İvme', `${fs(v.a)} m/s²`, v.a > 0 ? 'hızlanıyor' : v.a < 0 ? 'yavaşlıyor' : 'sabit hız']],
      izle: [['v', 'son hız'], ['x', 'alınan yol']],
      cubuk: ['alınan yol', H => H.x, x => `${fs(x, 1)} m`],
      bilgiEk: (k, v, H) => H.dur ? `Araba ${fs(H.ts, 2)} s\'de durdu; süre artsa da yol artmaz (fren arabayı geri götürmez).` : '',
      form: (v, H) => `${FM_('v = v₀ + a · t')} &nbsp; ${FM_(`x = v₀ · t + ${F('1', '2')} · a · t²`)} &nbsp; ${FM_('v² = v₀² + 2 · a · x')}<br>${H.dur ? `Durma süresi t<sub>d</sub> = ${F(fs(v.v0), fs(-v.a))} = ${fs(H.ts, 2)} s ≤ ${fs(v.t)} s → v = 0, x = ${F('v₀²', '2 · |a|')} = ${G_(`${fs(H.x, 1)} m`)}` : `v = ${fs(v.v0)} + ${fs(v.a)} · ${fs(v.t)} = ${G_(`${fs(H.v, 2)} m/s`)} · x = ${fs(v.v0)} · ${fs(v.t)} + ${F('1', '2')} · ${fs(v.a)} · ${fs(v.t)}² = ${G_(`${fs(H.x, 1)} m`)}`}<br><b>2. YOL</b> ${FM_(`x = ${F('v₀ + v', '2')} · t`)} (sabit ivmede ortalama hız)`,
      notlar: ['<b>İvme</b> birim zamandaki hız değişimidir. İvme ile hız aynı yönlüyse araba hızlanır, zıt yönlüyse yavaşlar.', 'Hız–zaman grafiğinin <b>eğimi ivmeyi</b>, altındaki <b>alan yolu</b> verir.', 'Fren yapan araba durduktan sonra geri gitmez: o anda sürtünme kuvveti sıfıra iner, ivme de sıfır olur.'],
      sistemler: [
        { ad: 'Aynı ivme, farklı ilk hız', L: [{ v0: 0, a: 2, t: 5 }, { v0: 5, a: 2, t: 5 }, { v0: 10, a: 2, t: 5 }],
          y: `Hız değişimi hepsinde 2 · 5 = 10 m/s → v: 10, 15, 20 m/s<br>x = v₀ · 5 + 25: 25 m, 50 m, 75 m → <b>x<sub>M</sub> > x<sub>L</sub> > x<sub>K</sub></b>`, n: ['Aynı ivme aynı sürede aynı hız değişimini yapar.'] },
        { ad: 'Aynı ilk hız, farklı ivme', L: [{ v0: 10, a: -2, t: 5 }, { v0: 10, a: 0, t: 5 }, { v0: 10, a: 2, t: 5 }],
          y: `K: v = 10 − 10 = 0 (tam durur), x = 50 − 25 = 25 m · L: sabit hız, x = 50 m · M: v = 20 m/s, x = 75 m<br>→ <b>v<sub>M</sub> > v<sub>L</sub> > v<sub>K</sub></b>, <b>x<sub>M</sub> > x<sub>L</sub> > x<sub>K</sub></b>`, n: ['L\'de ivme sıfır: araba sabit hızla gider (net kuvvet sıfır).'] },
        { ad: 'Fren yapan araç', L: [{ v0: 20, a: -4, t: 3 }, { v0: 20, a: -4, t: 5 }, { v0: 20, a: -4, t: 8 }],
          y: `Durma süresi ${F('20', '4')} = 5 s, durma yolu ${F('20²', '2 · 4')} = 50 m.<br>K: v = 8 m/s, x = 60 − 18 = 42 m · L: v = 0, x = 50 m · M: 5. saniyede durmuştur → v = 0, x = 50 m<br>→ <b>x<sub>L</sub> = x<sub>M</sub> > x<sub>K</sub></b>`, n: ['M\'de 8 s yerine formül körü körüne uygulanırsa x = 32 m ve v = −12 m/s bulunur: bu yanlıştır, araba geri gitmez.'] }],
      kur(g) { adKur('AYT4'); const o = { S: [], yol: [] };
        for (let i = 0; i < 3; i++) { const yl = new THREE.Group(); g.add(yl); FZ.yol(yl, 10, SER - .05); o.yol.push(yl);
          const ar = FZ.araba(yl.parent, [0xef4444, 0x2563eb, 0x16a34a][i]); ar.scale.setScalar(.55);
          const cz = kutu(g, .08, .02, SER - .1, 0xf8fafc, 0, .04, 0, { edge: false });
          o.S.push({ yl, ar, cz, ov0: ok(0x2563eb, 'AYT4b' + i), ov: ok(0x7c3aed, 'AYT4v' + i), oa: ok(0xfacc15, 'AYT4a' + i) });
          [['b', '#2563eb'], ['v', '#7c3aed'], ['a', '#a16207'], ['x', '#b91c1c']].forEach(([q, c]) => etiket('AYT4' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const xM = Math.max(...Hs.map(H => H.x), 20), s = 7 / xM, Lr = xM * s + 2.6, x0 = -Lr / 2 + 1.3, n0 = L.length, kv = 1 / Math.max(...L.map((v, i) => Math.max(v.v0, Hs[i].v)), 1);
        o.S.forEach((n, i) => { const v = L[i]; n.yl.visible = n.ar.visible = n.cz.visible = !!v; if (!v) return; const H = Hs[i], z = (i - (n0 - 1) / 2) * SER, xe = x0 + H.x * s;
          n.yl.scale.set(Lr / 10, 1, 1); n.yl.position.set(0, 0, z); n.cz.position.set(x0, .04, z); n.ar.position.set(xe - .55, 0, z); FZ.tekerDondur(n.ar, 0);
          YP.ok(S, n.ov0, V3(x0, .95, z), V3(1, 0, 0), kv * v.v0); YP.ok(S, n.ov, V3(xe, .95, z), V3(1, 0, 0), kv * H.v);
          if (v.a !== 0 && !H.dur) YP.ok(S, n.oa, V3(xe - .55, 1.35, z), V3(Math.sign(v.a), 0, 0), .5);
          if (v.v0 > 0 && ayrinti(S, L, i)) YP.tag(S, 'AYT4b' + i, et(S, 'v₀', `${fs(v.v0)} m/s`), V3(x0 + kv * v.v0 / 2, .95, z), 0, -16);
          YP.tag(S, 'AYT4v' + i, et(S, 'v', `${fs(H.v, 1)} m/s`), V3(xe + kv * H.v / 2 + .1, .95, z), 0, -16);
          YP.tag(S, 'AYT4x' + i, et(S, 'x', `${fs(H.x, 1)} m`), V3((x0 + xe) / 2, .05, z + SER / 2 - .15), 0, 0);
          adYaz('AYT4', i, ad[i], '', V3(x0 - 1.5, .3, z), 0); });
        return { w: Lr + 1.6, h: n0 * SER * .6 + .6, cy: .3, cx: -.6 }; } }); }

  // =====================================================================
  // 5) İKİ BOYUTTA HAREKET — eğik atış (top arabası, set arkasından)
  // =====================================================================
  { const g0 = 10, OL = .5;
    const hes = v => { const t = v.th * RAD, vx = v.v0 * Math.cos(t), vy = v.v0 * Math.sin(t), T = 2 * vy / g0; return { vx, vy, T, R: vx * T, Hm: vy * vy / (2 * g0) }; };
    yorumKonu({ sinav: 'AYT', konu: 'İki Boyutta Hareket (Atışlar)', kod: 'AYT5', icon: '🎯', baslik: 'Eğik atışta menzil ve tepe noktası',
      gorev: 'Topun atış hızını ve namlunun açısını değiştir; uçuş süresini, en büyük yüksekliği ve menzili gözle (hava direnci yok). Menzil (x), güllenin namlu ağzı yüksekliğine (kesikli çizgi) geri indiği noktaya kadar aldığı yatay yoldur.',
      v0: { v0: 20, th: 45 }, data: [['g', '10 m/s²']], yukari: .05,
      ibre: [{ k: 'v0', ad: 'Atış hızı (v₀)', min: 10, max: 40, adim: 1, yaz: v => `${fs(v, 2)} m/s`, tb: 'v₀ (m/s)' },
        { k: 'th', ad: 'Atış açısı (θ)', min: 15, max: 75, adim: 5, yaz: v => `${fs(v)}°`, tb: 'θ', hizli: [['30°', 30], ['45°', 45], ['60°', 60]] }],
      hesap: hes,
      kartlar: (v, H) => [['Menzil (x)', `${fs(H.R, 1)} m`, 'x = v<sub>x</sub> · t<sub>uçuş</sub>', 'p'], ['En büyük yükseklik', `${fs(H.Hm, 1)} m`, 'tepede v<sub>y</sub> = 0'], ['Uçuş süresi', `${fs(H.T, 2)} s`, '2 · v<sub>y</sub> ÷ g'],
        ['Yatay hız (v<sub>x</sub>)', `${fs(H.vx, 2)} m/s`, 'uçuş boyunca sabit'], ['İlk düşey hız (v<sub>y</sub>)', `${fs(H.vy, 2)} m/s`, 'v₀ · sin θ'], ['Tepedeki hız', `${fs(H.vx, 2)} m/s`, 'sıfır değil: v<sub>x</sub>', 'g']],
      izle: [['R', 'menzil'], ['Hm', 'en büyük yükseklik'], ['T', 'uçuş süresi']],
      cubuk: ['menzil', H => H.R, x => `${fs(x, 1)} m`],
      bilgiEk: k => k === 'th' ? 'Açı 45°\'den uzaklaştıkça menzil azalır; 45°\'ye göre tümler açılar (30° – 60°) aynı menzili verir.' : '',
      form: (v, H) => `${FM_('v<sub>x</sub> = v₀ · cos θ')} ${FM_('v<sub>y</sub> = v₀ · sin θ')}<br>${FM_(`t<sub>uçuş</sub> = ${F('2 · v<sub>y</sub>', 'g')}`)} = ${fs(H.T, 2)} s &nbsp; ${FM_(`h<sub>max</sub> = ${F('v<sub>y</sub>²', '2 · g')}`)} = ${G_(`${fs(H.Hm, 1)} m`)}<br>${FM_('x = v<sub>x</sub> · t<sub>uçuş</sub>')} = ${fs(H.vx, 2)} · ${fs(H.T, 2)} = ${G_(`${fs(H.R, 1)} m`)} &nbsp; <b>2. YOL</b> ${FM_(`x = ${F('v₀² · sin 2θ', 'g')}`)}`,
      notlar: ['Hava direnci yokken gülleye yalnız <b>ağırlık</b> etki eder: ivme her an <b>g, düşey aşağı</b>dır (tepe noktasında da).', 'Yatay hız değişmez; düşey hız her saniye 10 m/s azalır, tepede sıfır olur. <b>Tepede hız sıfır değildir</b>, v<sub>x</sub>\'tir.', 'Hız her noktada yörüngeye teğettir.', 'Aynı hızla atılan cisimlerde menzil 45°\'de en büyüktür; 30° ile 60° aynı menzili verir ama 60° daha yükseğe çıkar ve havada daha uzun kalır.'],
      sistemler: [
        { ad: 'Aynı hız, farklı açı', L: [{ v0: 20, th: 30 }, { v0: 20, th: 45 }, { v0: 20, th: 60 }],
          y: `x = ${F('v₀² · sin 2θ', 'g')}: K: 40 · sin 60° ≈ 34,6 m · L: 40 m · M: 40 · sin 120° ≈ 34,6 m → <b>x<sub>L</sub> > x<sub>K</sub> = x<sub>M</sub></b><br>h<sub>max</sub>: 5 m, 10 m, 15 m · t<sub>uçuş</sub>: 2 s, 2,83 s, 3,46 s → <b>M en yükseğe çıkar, en uzun kalır</b>`, n: ['Tümler açılar (toplamı 90°) aynı menzili verir.'] },
        { ad: 'Aynı açı, farklı hız', L: [{ v0: 10, th: 45 }, { v0: 20, th: 45 }, { v0: 30, th: 45 }],
          y: `x = ${F('v₀²', '10')}: 10 m, 40 m, 90 m → hız 2 katına çıkınca menzil <b>4 katına</b> çıkar.<br>h<sub>max</sub>: 2,5 m, 10 m, 22,5 m → <b>x<sub>M</sub> > x<sub>L</sub> > x<sub>K</sub></b>`, n: ['Menzil ve yükseklik v₀² ile orantılıdır.'] },
        { ad: 'Aynı düşey hız', L: [{ v0: 20, th: 30 }, { v0: 14.14, th: 45 }, { v0: 11.55, th: 60 }],
          y: `Üçünde de v<sub>y</sub> = 10 m/s → <b>t<sub>uçuş</sub> = 2 s ve h<sub>max</sub> = 5 m (hepsi eşit)</b><br>v<sub>x</sub>: 17,3 m/s, 10 m/s, 5,8 m/s → menzil: 34,6 m, 20 m, 11,5 m → <b>x<sub>K</sub> > x<sub>L</sub> > x<sub>M</sub></b>`, n: ['Uçuş süresi ve yükseklik yalnız düşey hıza bağlıdır; menzil yatay hıza da bağlıdır.'] }],
      kur(g) { adKur('AYT5'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); const ta = FZ.topArabasi(t, OL); ta.aci(.6);
          const sev = FZ.cizgi(t, 0x64748b);   /* namlu ağzı seviyesi (kesikli) */
          const yr = FZ.ledRota(t, { renk: [0xdc2626, 0x2563eb, 0x15803d][i], en: .12 }), gl = FZ.gulle(t, .09), gh = FZ.gulle(t, .09);
          o.S.push({ t, ta, sev, yr, gl, gh, ov0: ok(0x7c3aed, 'AYT5v' + i), ovx: ok(0x2563eb, 'AYT5x' + i), ovy: ok(0x16a34a, 'AYT5y' + i), otx: ok(0x2563eb, 'AYT5p' + i), og: ok(0xdc2626, 'AYT5g' + i) });
          [['v', '#7c3aed'], ['x', '#2563eb'], ['y', '#16a34a'], ['R', '#b91c1c'], ['H', '#0369a1'], ['g', '#dc2626']].forEach(([q, c]) => etiket('AYT5' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const n0 = L.length, RM = Math.max(...Hs.map(H => H.R), 20), s = 6 / RM, kv = .9 / Math.max(...L.map(v => v.v0)); let hM = 0;
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], z = (i - (n0 - 1) / 2) * .75;   // K, L, M yan yana şeritlerde (aynı ölçek)
          n.t.position.set(-3.6, 0, z); n.ta.aci(v.th * RAD); n.t.updateMatrixWorld(true); const A = n.ta.agiz(), ym = A.y, ax = A.x - n.t.position.x;
          FZ.setLine(n.sev, [V3(ax, ym, 0), V3(ax + H.R * s + .3, ym, 0)]);
          const h0 = ym / s, tY = (H.vy + Math.sqrt(H.vy * H.vy + 2 * g0 * h0)) / g0;   /* top yerde durur; gülle namlu seviyesinden sonra yere kadar düşer */
          const pts = []; for (let j = 0; j <= 40; j++) { const tt = tY * j / 40; pts.push(V3(ax + H.vx * tt * s, ym + (H.vy * tt - g0 * tt * tt / 2) * s, 0)); } FZ.setLine(n.yr, pts);
          const tp = V3(ax + H.vx * H.T / 2 * s, ym + H.Hm * s, 0); n.gl.position.copy(tp); n.gh.position.set(ax + H.vx * tY * s, .09, 0); n.gh.visible = S.goster; hM = Math.max(hM, ym + H.Hm * s);
          const Aw = A.clone(), Tw = tp.clone().add(n.t.position), e = V3(Math.cos(v.th * RAD), Math.sin(v.th * RAD), 0), Lw = V3(n.t.position.x + ax + H.R * s, ym, z);
          if (ayrinti(S, L, i)) { YP.ok(S, n.ov0, Aw, e, kv * v.v0); YP.ok(S, n.ovx, Aw, V3(1, 0, 0), kv * H.vx); YP.ok(S, n.ovy, Aw, V3(0, 1, 0), kv * H.vy);
            YP.tag(S, 'AYT5v' + i, `v₀ = ${fs(v.v0, 2)} m/s`, Aw, -70, 0, true); YP.tag(S, 'AYT5g' + i, 'g', Tw.clone().add(V3(0, -.45, 0)), 14, 10); YP.tag(S, 'AYT5H' + i, `h<sub>max</sub> = ${fs(H.Hm, 1)} m`, Tw, 80, 0); }
          YP.ok(S, n.otx, Tw, V3(1, 0, 0), kv * H.vx); YP.ok(S, n.og, Tw, V3(0, -1, 0), .45);
          YP.tag(S, 'AYT5R' + i, et(S, 'x', `${fs(H.R, 1)} m`), Lw, 0, 20 + 30 * i);
          adYaz('AYT5', i, ad[i], '', Tw, -34); });
        return { w: 6 + 2.4, h: Math.max(hM, 1.5) + n0 * .3, cx: -.4 }; } }); }

  // =====================================================================
  // 6) ENERJİ VE HAREKET — yaylı fırlatıcı ve sürtünmesiz rampa
  // =====================================================================
  { const g0 = 10, L0 = 1.1, SX = 2, SH = .5, AC = 30 * RAD, RL = 4;
    const hes = v => { const E = v.k * v.x * v.x / 2; return { E, v: Math.sqrt(2 * E / v.m), h: E / (v.m * g0), F: v.k * v.x }; };
    yorumKonu({ sinav: 'AYT', konu: 'Enerji ve Hareket', kod: 'AYT6', icon: '🌀', baslik: 'Yay enerjisi, hız ve çıkılan yükseklik',
      gorev: 'Yayın sabitini, sıkışma miktarını ve cismin kütlesini değiştir; yayın enerjisini, cismin kazandığı hızı ve rampada çıkabileceği yüksekliği gözle (sürtünme yok).',
      v0: { k: 400, x: .2, m: 1 }, data: [['g', '10 m/s²']], yukari: .35,
      ibre: [{ k: 'k', ad: 'Yay sabiti (k)', min: 100, max: 800, adim: 50, yaz: v => `${fs(v)} N/m`, tb: 'k (N/m)' },
        { k: 'x', ad: 'Sıkışma (x)', min: .05, max: .3, adim: .01, yaz: v => `${fs(v * 100)} cm`, tb: 'x (m)' },
        { k: 'm', ad: 'Kütle (m)', min: 1, max: 4, adim: .5, yaz: v => `${fs(v)} kg`, tb: 'm (kg)' }],
      hesap: hes,
      kartlar: (v, H) => [['Yay enerjisi', `${fs(H.E, 2)} J`, 'sıkışmış yayda depolanan', 'p'], ['Kazandığı hız', `${fs(H.v, 2)} m/s`, 'yay serbest boyuna gelince'], ['Çıkabileceği yükseklik', `${fs(H.h, 2)} m`, 'E = m · g · h', 'g'],
        ['Yay kuvveti (en büyük)', `${fs(H.F, 1)} N`, 'F = k · x'], ['Rampada alacağı yol', `${fs(H.h / Math.sin(AC), 2)} m`, 'eğim 30°'], ['Ağırlık', `${fs(v.m * g0)} N`, 'G = m · g']],
      izle: [['E', 'yay enerjisi'], ['v', 'hız'], ['h', 'yükseklik']],
      cubuk: ['yay enerjisi', H => H.E, x => `${fs(x, 2)} J`],
      bilgiEk: k => k === 'x' ? 'Sıkışma 2 katına çıkınca enerji 4 katına çıkar (x² ile orantılı).' : k === 'm' ? 'Kütle değişince enerji aynı kalır; hız ve yükseklik azalır.' : '',
      form: (v, H) => `${FM_(`E<sub>yay</sub> = ${F('1', '2')} · k · x²`)} = ${F('1', '2')} · ${fs(v.k)} · ${fs(v.x)}² = ${G_(`${fs(H.E, 2)} J`)}<br>${FM_(`${F('1', '2')} · k · x² = ${F('1', '2')} · m · v²`)} → v = ${G_(`${fs(H.v, 2)} m/s`)} &nbsp; ${FM_(`${F('1', '2')} · k · x² = m · g · h`)} → h = ${G_(`${fs(H.h, 2)} m`)}`,
      notlar: ['Sürtünme yoksa mekanik enerji korunur: yay enerjisi → kinetik enerji → potansiyel enerji.', 'Yay kuvveti sıkışmayla orantılıdır (F = k · x) ama enerji sıkışmanın <b>karesiyle</b> orantılıdır.', 'Sıkışmış yayı kilit (mandal) tutar; kilit açılınca yay cismi iter. Cisim yaydan ayrıldıktan sonra yay kuvveti etki etmez.', 'Rampada çıkılan yükseklik eğim açısına bağlı değildir (sürtünmesiz).'],
      sistemler: [
        { ad: 'Aynı yay, farklı sıkışma', L: [{ k: 400, x: .1, m: 1 }, { k: 400, x: .2, m: 1 }, { k: 400, x: .3, m: 1 }],
          y: `E = 200 · x²: 2 J, 8 J, 18 J → <b>E<sub>K</sub> : E<sub>L</sub> : E<sub>M</sub> = 1 : 4 : 9</b><br>v: 2, 4, 6 m/s (x ile orantılı) · h: 0,2 m, 0,8 m, 1,8 m`, n: ['Sıkışma 3 katına çıkınca enerji ve yükseklik 9 katına, hız 3 katına çıkar.'] },
        { ad: 'Aynı yay ve sıkışma, farklı kütle', L: [{ k: 400, x: .2, m: 1 }, { k: 400, x: .2, m: 2 }, { k: 400, x: .2, m: 4 }],
          y: `E hepsinde 8 J → <b>E<sub>K</sub> = E<sub>L</sub> = E<sub>M</sub></b><br>v = √(16 ÷ m): 4, 2,83, 2 m/s · h = ${F('8', '10 · m')}: 0,8 m, 0,4 m, 0,2 m → <b>h<sub>K</sub> > h<sub>L</sub> > h<sub>M</sub></b>`, n: ['Aynı enerji ağır cisme daha az hız ve yükseklik kazandırır.'] },
        { ad: 'Farklı yaylar, aynı enerji', L: [{ k: 200, x: .2, m: 1 }, { k: 800, x: .1, m: 1 }, { k: 450, x: .1333, m: 1 }],
          y: `K: ${F('1', '2')} · 200 · 0,04 = 4 J · L: ${F('1', '2')} · 800 · 0,01 = 4 J · M: ${F('1', '2')} · 450 · (${F('2', '15')})² = 4 J<br>→ <b>E, v ve h hepsinde eşit</b> (v ≈ 2,83 m/s, h = 0,4 m)`, n: ['Sert yay az sıkıştırılarak yumuşak yay kadar enerji depolayabilir.'] }],
      kur(g) { adKur('AYT6'); const o = { S: [] }, tah = FZ.dokuMat('tahta');
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          kutu(t, .15, .9, .8, 0x6b7280, -L0 - .9, .45, 0); const yy = FZ.yay(t, .14, 9); yy.position.set(-L0 - .82, .22, 0);
          const k = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), tah); k.castShadow = true; kenar(k, 0x5b3a1e); t.add(k);
          const kl = silindir(t, .03, .03, .5, 0x111827, 0, .25, .38, { edge: false });
          const rm = kutu(t, RL, .12, .8, 0x94a3b8, 0, 0, 0); rm.rotation.z = AC; rm.position.set(.4 + RL * Math.cos(AC) / 2, RL * Math.sin(AC) / 2 - .06, 0);
          const h1 = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), hayalet(0xb45309)), h2 = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), hayalet(0xb45309)); t.add(h1, h2);
          const cz = FZ.cizgi(t, 0x0369a1);
          o.S.push({ t, yy, k, kl, h1, h2, cz, ov: ok(0x7c3aed, 'AYT6v' + i) });
          [['v', '#7c3aed'], ['h', '#0369a1'], ['E', '#15803d']].forEach(([q, c]) => etiket('AYT6' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const n0 = L.length, vM = Math.max(...Hs.map(H => H.v)); let hM = 0;
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = -.6, Z = (i - (n0 - 1) / 2) * 1.7, b = .3 + .04 * v.m, xs = -L0 - .82, xb = xs + L0 - v.x * SX;
          n.t.position.set(X, 0, Z); n.yy.scale.x = xb - xs; n.k.scale.setScalar(b); n.k.position.set(xb + b / 2, b / 2, 0); n.kl.position.x = xb + b + .04;
          n.h1.scale.setScalar(b); n.h1.position.set(.05, b / 2, 0); n.h1.visible = S.goster;
          const hh = H.h * SH, d = hh / Math.sin(AC), px = .4 + d * Math.cos(AC); n.h2.scale.setScalar(b); n.h2.rotation.z = AC; n.h2.position.set(px - Math.sin(AC) * b / 2, hh + Math.cos(AC) * b / 2, 0); n.h2.visible = S.goster; hM = Math.max(hM, hh);
          if (S.goster) FZ.setLine(n.cz, [V3(px, hh, .45), V3(px, 0, .45)]); else n.cz.visible = false;
          YP.ok(S, n.ov, V3(X + .05 + b / 2, b + .2, Z), V3(1, 0, 0), .9 * H.v / vM); if (S._kisa || ayrinti(S, L, i)) YP.tag(S, 'AYT6v' + i, et(S, 'v', `${fs(H.v, 2)} m/s`), V3(X + .05 + b / 2 + .45 * H.v / vM, b + .2, Z), 0, -16);
          if (S._kisa || ayrinti(S, L, i)) YP.tag(S, 'AYT6h' + i, et(S, 'h', `${fs(H.h, 2)} m`), V3(X + px, hh / 2, Z + .45), 64, 0);
          if (ayrinti(S, L, i)) YP.tag(S, 'AYT6E' + i, et(S, 'E', `${fs(H.E, 2)} J`), V3(X + xs + .4, .55, Z), 0, -20);
          adYaz('AYT6', i, ad[i], '', V3(X + xs - .3, .5, Z), 0); });
        return { w: 6.4, h: Math.max(hM, 1) + .5 + n0 * .6, cx: .2 }; } }); }

  // =====================================================================
  // 7) İTME VE ÇİZGİSEL MOMENTUM — rayda iki laboratuvar arabası çarpışıyor
  // =====================================================================
  { const hes = v => { const m1 = v.m1, m2 = v.m2, p = m1 * v.v1 + m2 * v.v2, E0 = m1 * v.v1 ** 2 / 2 + m2 * v.v2 ** 2 / 2; let u1, u2, carp = v.v1 > v.v2 ? 1 : 0;
      if (!carp) { u1 = v.v1; u2 = v.v2; } else if (v.tur === 'yapisik') { u1 = u2 = p / (m1 + m2); } else { u1 = ((m1 - m2) * v.v1 + 2 * m2 * v.v2) / (m1 + m2); u2 = ((m2 - m1) * v.v2 + 2 * m1 * v.v1) / (m1 + m2); }
      const E1 = m1 * u1 * u1 / 2 + m2 * u2 * u2 / 2; return { p, u1, u2, E0, E1, kay: E0 - E1, carp, I: m2 * (u2 - v.v2) }; };
    yorumKonu({ sinav: 'AYT', konu: 'İtme ve Çizgisel Momentum', kod: 'AYT7', icon: '🛒', baslik: 'Çarpışmada momentum ve enerji',
      gorev: 'Arabaların kütlelerini, hızlarını ve çarpışma türünü değiştir; çarpışmadan sonraki hızları, momentumu ve kinetik enerjiyi gözle (ray sürtünmesiz). Üstteki oklar: önce, alttakiler: sonra.',
      v0: { m1: 2, v1: 4, m2: 2, v2: 0, tur: 'esnek' }, yukari: .75,
      ibre: [{ k: 'm1', ad: '1. araba (m₁)', min: .5, max: 5, adim: .5, yaz: v => `${fs(v)} kg`, tb: 'm₁ (kg)' }, { k: 'v1', ad: '1. arabanın hızı (v₁)', min: -4, max: 6, adim: 1, yaz: v => `${fs(v)} m/s`, tb: 'v₁ (m/s)' },
        { k: 'm2', ad: '2. araba (m₂)', min: .5, max: 6, adim: .5, yaz: v => `${fs(v)} kg`, tb: 'm₂ (kg)' }, { k: 'v2', ad: '2. arabanın hızı (v₂)', min: -4, max: 4, adim: 1, yaz: v => `${fs(v)} m/s`, tb: 'v₂ (m/s)' }],
      secim: [{ k: 'tur', ad: 'Çarpışma', secenek: [['esnek', 'Esnek (yaylı tampon)'], ['yapisik', 'Yapışık (cırt bant)']] }],
      hesap: hes,
      kartlar: (v, H) => [['Toplam momentum', `${fs(H.p, 2)} kg·m/s`, 'önce = sonra (korunur)', 'p'], ['1. araba, sonra', `${fs(H.u1, 2)} m/s`, H.u1 < 0 ? 'geri döndü' : ''], ['2. araba, sonra', `${fs(H.u2, 2)} m/s`, ''],
        ['Kinetik enerji (önce)', `${fs(H.E0, 2)} J`, ''], ['Kinetik enerji (sonra)', `${fs(H.E1, 2)} J`, v.tur === 'esnek' ? 'esnek: korunur' : 'yapışık: azalır', 'g'], ['2. arabaya itme', `${fs(H.I, 2)} N·s`, 'I = Δp₂']],
      izle: [['u1', '1. arabanın son hızı'], ['u2', '2. arabanın son hızı'], ['p', 'toplam momentum']],
      cubuk: ['kayıp enerji', H => H.kay, x => `${fs(x, 2)} J`],
      bilgiEk: (k, v, H) => H.carp ? (v.tur === 'yapisik' ? `Yapışık çarpışmada ${fs(H.kay, 2)} J kinetik enerji ısıya ve şekil değişimine gitti; momentum yine korundu.` : '') : '1. araba 2. arabaya yetişemiyor: çarpışma olmaz.',
      form: (v, H) => `${FM_('m₁ · v₁ + m₂ · v₂ = m₁ · v₁\' + m₂ · v₂\'')}<br>${fs(v.m1)} · ${fs(v.v1)} + ${fs(v.m2)} · ${fs(v.v2)} = ${G_(`${fs(H.p, 2)} kg·m/s`)}<br>${v.tur === 'yapisik' ? `${FM_(`v\' = ${F('m₁ · v₁ + m₂ · v₂', 'm₁ + m₂')}`)} = ${G_(`${fs(H.u1, 2)} m/s`)}` : `${FM_(`v₁\' = ${F('(m₁ − m₂) · v₁ + 2 · m₂ · v₂', 'm₁ + m₂')}`)} = ${G_(`${fs(H.u1, 2)} m/s`)} · v₂\' = ${G_(`${fs(H.u2, 2)} m/s`)}`} &nbsp; ${FM_('I = F · Δt = Δp')}`,
      notlar: ['Dış kuvvetlerin bileşkesi sıfırsa (sürtünmesiz ray) <b>toplam momentum her çarpışmada korunur</b>.', '<b>Esnek</b> çarpışmada kinetik enerji de korunur. <b>Yapışık</b> (tamamen esnek olmayan) çarpışmada kinetik enerji azalır.', 'Çarpışmada iki arabaya etki eden kuvvetler eşit büyüklükte ve zıt yönlüdür; itmeler de eşit ve zıttır.', 'Esnek çarpışmada eşit kütleler hızlarını değiş tokuş eder.'],
      sistemler: [
        { ad: 'Çarpışma türü ve kütle', L: [{ m1: 2, v1: 4, m2: 2, v2: 0, tur: 'esnek' }, { m1: 2, v1: 4, m2: 2, v2: 0, tur: 'yapisik' }, { m1: 2, v1: 4, m2: 6, v2: 0, tur: 'esnek' }],
          y: `Momentum hepsinde 8 kg·m/s.<br>K (esnek, eşit kütle): v₁' = 0, v₂' = 4 m/s (hız değiş tokuşu) · L (yapışık): v' = ${F('8', '4')} = 2 m/s, E: 16 J → 8 J · M (esnek, ağır hedef): v₁' = −2 m/s (geri döner), v₂' = 2 m/s, E korunur (16 J)`, n: ['Hafif araba ağır arabaya esnek çarparsa geri döner.'] },
        { ad: 'Kafa kafaya yapışık çarpışma', L: [{ m1: 2, v1: 3, m2: 2, v2: -3, tur: 'yapisik' }, { m1: 3, v1: 2, m2: 1, v2: -2, tur: 'yapisik' }, { m1: 1, v1: 4, m2: 3, v2: 0, tur: 'yapisik' }],
          y: `K: p = 6 − 6 = 0 → <b>v' = 0</b> (bütün kinetik enerji, 18 J, kaybolur) · L: p = 6 − 2 = 4 → v' = 1 m/s · M: p = 4 → v' = 1 m/s<br>→ <b>v'<sub>L</sub> = v'<sub>M</sub> > v'<sub>K</sub> = 0</b>`, n: ['Hız vektöreldir: zıt yönlü hızlar momentumda çıkarılır.'] },
        { ad: 'Esnek çarpışma, hedefin kütlesi', L: [{ m1: 1, v1: 4, m2: .5, v2: 0, tur: 'esnek' }, { m1: 1, v1: 4, m2: 1, v2: 0, tur: 'esnek' }, { m1: 1, v1: 4, m2: 3, v2: 0, tur: 'esnek' }],
          y: `K (hafif hedef): v₁' = 1,33 m/s (ileri devam), v₂' = 5,33 m/s · L (eşit): v₁' = 0, v₂' = 4 m/s · M (ağır hedef): v₁' = −2 m/s (geri), v₂' = 2 m/s<br>→ <b>v₂'<sub>K</sub> > v₂'<sub>L</sub> > v₂'<sub>M</sub></b>`, n: ['Durmakta olan hafif hedef, gelen arabadan daha hızlı fırlar.'] }],
      kur(g) { adKur('AYT7'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); kutu(t, 4.2, .06, .9, 0x64748b, 0, .03, 0); [-1, 1].forEach(sz => kutu(t, 4.2, .05, .04, 0x334155, 0, .08, sz * .42, { edge: false }));
          const a1 = FZ.labArabasi(t, 0xdc2626, .9), a2 = FZ.labArabasi(t, 0x2563eb, .9); a2.rotation.y = Math.PI;
          o.S.push({ t, a1, a2, o1: ok(0x7c3aed, 'AYT7a' + i), o2: ok(0x7c3aed, 'AYT7b' + i), s1: ok(0x16a34a, 'AYT7c' + i), s2: ok(0x16a34a, 'AYT7d' + i) });
          [['a', '#7c3aed'], ['b', '#7c3aed'], ['c', '#15803d'], ['d', '#15803d']].forEach(([q, c]) => etiket('AYT7' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const n0 = L.length, kv = .8 / Math.max(...L.map((v, i) => Math.max(Math.abs(v.v1), Math.abs(v.v2), Math.abs(Hs[i].u1), Math.abs(Hs[i].u2))), 1);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = 0, Z = (i - (n0 - 1) / 2) * 1.9;
          const s1 = .85 + .05 * v.m1, s2 = .85 + .05 * v.m2, x1 = -(.14 + .53 * s1), x2 = .14 + .53 * s2;
          n.t.position.set(X, 0, Z); n.a1.position.set(x1, .06, 0); n.a2.position.set(x2, .06, 0); n.a1.scale.setScalar(s1); n.a2.scale.setScalar(s2);
          const okc = (a, id, x, y, u, lab, dxx) => { if (Math.abs(u) > 1e-9) YP.ok(S, a, V3(X + x - Math.sign(u) * kv * Math.abs(u) / 2, y, Z), V3(Math.sign(u), 0, 0), kv * Math.abs(u)); YP.tag(S, id, et(S, lab, `${fs(u, 2)} m/s`), V3(X + x, y, Z), dxx, -16); };
          okc(n.o1, 'AYT7a' + i, x1, .75, v.v1, 'v₁', -50); okc(n.o2, 'AYT7b' + i, x2, .75, v.v2, 'v₂', 50);
          if (S.goster) { okc(n.s1, 'AYT7c' + i, x1, 1.45, H.u1, 'v₁\'', -50); okc(n.s2, 'AYT7d' + i, x2, 1.45, H.u2, 'v₂\'', 50); }
          adYaz('AYT7', i, ad[i], '', V3(X - 2.6, .3, Z), 0); });
        return { w: 5.6, h: 1.6 + n0 * .6, cx: -.3 }; } }); }

  // =====================================================================
  // 8) TORK VE DENGE — tahterevalli (ortadan desteklenen kalas, ağırlığı önemsiz)
  // =====================================================================
  { const g0 = 10, HP = .5, LH = 2, PHI = Math.asin(HP / LH);
    const hes = v => { const t1 = v.m1 * g0 * v.d1, t2 = v.m2 * g0 * v.d2, dn = Math.abs(t1 - t2) < 1e-9, G1 = v.m1 * g0, G2 = v.m2 * g0, Ny = dn ? 0 : Math.abs(t1 - t2) / LH;
      return { t1, t2, net: t1 - t2, G1, G2, Ny, Np: G1 + G2 - Ny, yon: dn ? 0 : t1 > t2 ? 1 : -1 }; };
    yorumKonu({ sinav: 'AYT', konu: 'Tork ve Denge', kod: 'AYT8', icon: '⚖️', baslik: 'Tahterevallide tork',
      gorev: 'Ağırlıkların kütlelerini ve desteğe uzaklıklarını değiştir; torkları ve tahterevallinin dengede kalıp kalmadığını gözle (kalasın ağırlığı önemsiz, ağırlıklar kalasa sabitlenmiş).',
      v0: { m1: 4, d1: 1, m2: 2, d2: 2 }, data: [['g', '10 m/s²']], yukari: .45,
      ibre: [{ k: 'm1', ad: 'Sol kütle (m₁)', min: 1, max: 10, adim: .5, yaz: v => `${fs(v)} kg`, tb: 'm₁ (kg)' }, { k: 'd1', ad: 'Sol uzaklık (d₁)', min: .25, max: 2, adim: .25, yaz: v => `${fs(v)} m`, tb: 'd₁ (m)' },
        { k: 'm2', ad: 'Sağ kütle (m₂)', min: 1, max: 10, adim: .5, yaz: v => `${fs(v)} kg`, tb: 'm₂ (kg)' }, { k: 'd2', ad: 'Sağ uzaklık (d₂)', min: .25, max: 2, adim: .25, yaz: v => `${fs(v)} m`, tb: 'd₂ (m)' }],
      hesap: hes,
      kartlar: (v, H) => [['Sol tork (τ₁)', `${fs(H.t1, 1)} N·m`, 'G₁ · d₁ · saat yönü tersi'], ['Sağ tork (τ₂)', `${fs(H.t2, 1)} N·m`, 'G₂ · d₂ · saat yönü'], ['Durum', H.yon === 0 ? 'DENGEDE' : H.yon > 0 ? 'SOL UÇ YERDE' : 'SAĞ UÇ YERDE', H.yon === 0 ? 'τ₁ = τ₂' : 'büyük tork tarafı iner', 'p'],
        ['Net tork', `${fs(Math.abs(H.net), 1)} N·m`, 'yer tepkisi dengeler'], ['Destek tepkisi', `${fs(H.Np, 1)} N`, H.yon === 0 ? 'N = G₁ + G₂' : 'N = G₁ + G₂ − N<sub>yer</sub>'], ['Yerin tepkisi', `${fs(H.Ny, 1)} N`, 'yere değen uçta', 'g']],
      izle: [['t1', 'sol tork'], ['t2', 'sağ tork'], ['Np', 'destek tepkisi']],
      cubuk: ['net tork', H => Math.abs(H.net), x => `${fs(x, 1)} N·m`],
      bilgiEk: (k, v, H) => H.yon === 0 ? 'Torklar eşit: kalas yatay durur. Ağır cisim desteğe daha yakın olmalıdır.' : '',
      form: (v, H) => `${FM_('τ = F · d')} &nbsp; Denge: ${FM_('Στ = 0 → G₁ · d₁ = G₂ · d₂')} ${FM_('ΣF = 0')}<br>τ₁ = ${fs(H.G1)} · ${fs(v.d1)} = ${G_(`${fs(H.t1, 1)} N·m`)} · τ₂ = ${fs(H.G2)} · ${fs(v.d2)} = ${G_(`${fs(H.t2, 1)} N·m`)}${H.yon ? `<br>Uç yere değince: N<sub>yer</sub> · ${fs(LH)} = |τ₁ − τ₂| → N<sub>yer</sub> = ${fs(H.Ny, 1)} N` : ''}`,
      notlar: ['<b>Tork</b> = kuvvet · kuvvetin dönme eksenine dik uzaklığı. Kalas eğikken kuvvet kolu yatay uzaklıktır; iki tarafta da aynı oranda kısaldığı için karşılaştırma değişmez.', 'Dengede iki şart: <b>net kuvvet sıfır</b> ve <b>net tork sıfır</b>.', 'Torklar eşit değilse kalas büyük tork tarafına döner ve ucu yere değer; o zaman yer de yukarı tepki kuvveti uygular, kalas bu konumda durur.', 'Desteğin tepkisi (N) yukarıdır; ağırlıklar her zaman düşey aşağıdır.'],
      sistemler: [
        { ad: 'Tork karşılaştırma', L: [{ m1: 4, d1: 1, m2: 2, d2: 2 }, { m1: 4, d1: 1, m2: 2, d2: 1.5 }, { m1: 4, d1: 1, m2: 4, d2: 1.5 }],
          y: `τ₁ hepsinde 40 N·m. K: τ₂ = 20 · 2 = 40 → <b>dengede</b> · L: τ₂ = 30 < 40 → <b>sol uç iner</b> · M: τ₂ = 60 > 40 → <b>sağ uç iner</b>`, n: ['Hafif cisim desteğe daha uzak konarak ağır cismi dengeleyebilir.'] },
        { ad: 'Eşit kütleler, farklı uzaklık', L: [{ m1: 3, d1: 1.5, m2: 3, d2: 1 }, { m1: 3, d1: 1.5, m2: 3, d2: 1.5 }, { m1: 3, d1: 1.5, m2: 3, d2: 2 }],
          y: `τ₁ = 30 · 1,5 = 45 N·m · τ₂: 30, 45, 60 N·m<br>K: sol iner · L: dengede · M: sağ iner`, n: ['Kütleler eşitse uzak olan taraf ağır basar.'] },
        { ad: 'Hepsi dengede mi?', L: [{ m1: 6, d1: .5, m2: 3, d2: 1 }, { m1: 2, d1: 1.5, m2: 3, d2: 1 }, { m1: 1, d1: 2, m2: 8, d2: .25 }],
          y: `K: 60 · 0,5 = 30, 30 · 1 = 30 → dengede · L: 20 · 1,5 = 30, 30 · 1 = 30 → dengede · M: 10 · 2 = 20, 80 · 0,25 = 20 → dengede<br>→ <b>Üçü de dengede</b>; destek tepkisi: K: 90 N, L: 50 N, M: 90 N`, n: ['Dengede olmak için kütlelerin değil, torkların eşit olması gerekir.', 'Destek tepkisi toplam ağırlığa eşittir (N = G₁ + G₂).'] }],
      kur(g) { adKur('AYT8'); const o = { S: [] }, tah = FZ.dokuMat('tahta');
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const sh = new THREE.Shape(); sh.moveTo(-.3, 0); sh.lineTo(.3, 0); sh.lineTo(0, HP); sh.closePath(); const ds = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: false }), new THREE.MeshLambertMaterial({ color: 0x475569 })); ds.position.z = -.25; t.add(ds);
          const kl = new THREE.Group(); kl.position.y = HP; t.add(kl); const kk = new THREE.Mesh(new THREE.BoxGeometry(2 * LH, .08, .45), tah); kk.position.y = .04; kk.castShadow = true; kl.add(kk);
          const w1 = FZ.agirlik(kl, 0xc9a227, .5, .2), w2 = FZ.agirlik(kl, 0x4b5563, .5, .2);
          o.S.push({ t, kl, w1, w2, oG1: ok(0xdc2626, 'AYT8a' + i), oG2: ok(0xdc2626, 'AYT8b' + i), oN: ok(0x16a34a, 'AYT8n' + i), oY: ok(0x16a34a, 'AYT8y' + i) });
          [['a', '#dc2626'], ['b', '#dc2626'], ['n', '#15803d'], ['y', '#15803d'], ['d', '#334155']].forEach(([q, c]) => etiket('AYT8' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const n0 = L.length, kF = .9 / Math.max(...Hs.map(H => Math.max(H.G1, H.G2, H.Np)), 1);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = 0, Z = (i - (n0 - 1) / 2) * 2, ph = H.yon * PHI;
          n.t.position.set(X, 0, Z); n.kl.rotation.z = ph; const sk = m => .7 + .06 * m;
          n.w1.scale.setScalar(sk(v.m1)); n.w1.position.set(-v.d1, .08, 0); n.w2.scale.setScalar(sk(v.m2)); n.w2.position.set(v.d2, .08, 0);
          n.t.updateMatrixWorld(true); const c1 = n.w1.localToWorld(V3(0, .2, .32)), c2 = n.w2.localToWorld(V3(0, .2, .32));
          YP.ok(S, n.oG1, c1, V3(0, -1, 0), kF * H.G1); YP.ok(S, n.oG2, c2, V3(0, -1, 0), kF * H.G2);
          YP.ok(S, n.oN, V3(X, HP, Z + .32), V3(0, 1, 0), kF * H.Np);
          if (H.yon) { const ux = X - H.yon * LH * Math.cos(PHI); YP.ok(S, n.oY, V3(ux, 0, Z + .32), V3(0, 1, 0), kF * H.Ny); if (ayrinti(S, L, i)) YP.tag(S, 'AYT8y' + i, `N<sub>yer</sub> = ${fs(H.Ny, 1)} N`, V3(ux, kF * H.Ny, Z + .32), 0, -14); }
          if (S._kisa || ayrinti(S, L, i)) YP.tag(S, 'AYT8a' + i, et(S, 'G₁', `${fs(H.G1)} N`), c1.clone().add(V3(0, -kF * H.G1, 0)), 0, 14); if (S._kisa || ayrinti(S, L, i)) YP.tag(S, 'AYT8b' + i, et(S, 'G₂', `${fs(H.G2)} N`), c2.clone().add(V3(0, -kF * H.G2, 0)), 0, 14);
          if (ayrinti(S, L, i)) YP.tag(S, 'AYT8n' + i, `N = ${fs(H.Np, 1)} N`, V3(X, HP + kF * H.Np, Z + .32), 0, -14);
          adYaz('AYT8', i, ad[i], '', V3(X - LH - .6, .3, Z), 0); });
        return { w: 2 * LH + 1.6, h: HP + 1.2 + n0 * .6, cx: -.3 }; } }); }
})();
