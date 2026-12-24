/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// ÜNİVERSİTE · SİSTEMİ YORUMLA (2. bölüm: kuantum ve katıhal). Motor: konular/yorum_motor.js, yardımcılar: konular/yorum_ayt.js
(function () {
  const { V3, kutu, silindir, ok, etiket, THREE, F } = FZ, YP = FZ.YP, fs = YP.fs, fb = YP.fb;
  const { et, adYaz, adKur, kenar, hayalet, FM_, G_, ayrinti, yorumKonu } = YP.yard;
  const zDiz = (i, n, ara) => (i - (n - 1) / 2) * ara;
  const C = 2.998e8, H_ = 6.626e-34, HB = 1.0546e-34, QE = 1.602e-19, ME = 9.109e-31, MP = 1.6726e-27, MA = 6.644e-27, MMU = 207 * ME, KB = 8.617e-5;
  const DR = [[380, .78], [440, .66], [490, .5], [510, .33], [580, .16], [620, .07], [645, 0], [700, 0]], dalgaRengi = l => { const c = new THREE.Color(); if (l < 380) c.setHSL(.78, .9, .45); else if (l > 700) c.setHSL(0, .9, .3); else { let j = 0; while (l > DR[j + 1][0]) j++; const [a, ha] = DR[j], [b, hb] = DR[j + 1]; c.setHSL(ha + (hb - ha) * (l - a) / (b - a), 1, .5); } return c; };
  const bolge = l => l < 380 ? 'morötesi' : l > 700 ? 'kızılötesi' : 'görünür';
  const serit = (g, renk, n, w = .03, pn = V3(0, 0, 1)) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); const idx = [];
    for (let i = 0; i < n - 1; i++) { const a = 2 * i; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: renk, side: THREE.DoubleSide })); m.frustumCulled = false; m.userData = { n, w, pn }; g.add(m); return m; };
  const seritYap = (m, pts) => { const { n, w, pn } = m.userData, A = m.geometry.attributes.position, t = V3(), o = V3();
    for (let i = 0; i < n; i++) { const p = pts[Math.min(i, pts.length - 1)], a = pts[Math.max(0, Math.min(i, pts.length - 1) - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      t.subVectors(b, a); if (t.lengthSq() < 1e-12) t.set(1, 0, 0); o.crossVectors(t.normalize(), pn).normalize().multiplyScalar(w / 2);
      A.setXYZ(2 * i, p.x + o.x, p.y + o.y, p.z + o.z); A.setXYZ(2 * i + 1, p.x - o.x, p.y - o.y, p.z - o.z); }
    A.needsUpdate = true; m.visible = true; };
  const tahta = (g, w, h) => { const b = kutu(g, w, h, .06, 0xf8fafc, 0, h / 2 + .45, -.04); kutu(g, w + .08, .06, .1, 0x64748b, 0, .45, -.04, { edge: false }); [-1, 1].forEach(s => kutu(g, .06, .45, .06, 0x64748b, s * (w / 2 - .1), .22, -.04, { edge: false })); return b; };
  const dxYaz = x => x >= 1 ? `${fs(x, 2)} nm` : x >= 1e-3 ? `${fs(x * 1e3, 2)} pm` : `${fs(x * 1e6, 2)} fm`;

  // =====================================================================
  // UNI6) BELİRSİZLİK İLKESİ — dalga paketi: konum belirsizliği ↔ momentum belirsizliği
  // =====================================================================
  { const PAR = { elektron: ['Elektron', ME], proton: ['Proton', MP], alfa: ['Alfa', MA] }, N = 160;
    const hes = v => { const dx = Math.pow(10, v.lx) * 1e-9, dp = HB / (2 * dx), m = PAR[v.p][1], dv = dp / m; return { dx: dx * 1e9, dp, dv, E: dp * C / (m * C * C) < .01 ? dp * dp / (2 * m) / QE : (Math.hypot(dp * C, m * C * C) - m * C * C) / QE /* hızlıysa göreli enerji */, c: dv > C }; };
    yorumKonu({ sinav: 'UNI', konu: 'Belirsizlik İlkesi', kod: 'UNI6', icon: '❓', baslik: 'Konum–momentum belirsizliği',
      gorev: 'Parçacığın bulunduğu bölgenin genişliğini (Δx) ve parçacığı değiştir; momentum ve hız belirsizliğinin en küçük değerini gözle. Üstte konum dağılımı (dalga paketi), altta momentum dağılımı çizilir.',
      v0: { lx: -1, p: 'elektron' }, data: [['ħ = h ÷ 2π', '1,055 · 10⁻³⁴ J·s']], yukari: .2,
      ibre: [{ k: 'lx', ad: 'Bölge genişliği (Δx)', min: -5, max: 1, adim: .5, yaz: v => dxYaz(Math.pow(10, v)), tb: 'Δx', tf: v => dxYaz(Math.pow(10, v)), hizli: [['10 fm (çekirdek)', -5], ['0,1 nm (atom)', -1], ['10 nm', 1]] }],
      secim: [{ k: 'p', ad: 'Parçacık', secenek: Object.keys(PAR).map(k => [k, PAR[k][0]]) }],
      hesap: hes,
      kartlar: (v, H) => [['En küçük Δp', `${fb(H.dp)} kg·m/s`, 'Δp = ħ ÷ (2 · Δx)', 'p'], ['En küçük Δv', `${fb(H.dv)} m/s`, H.c ? 'c\'den büyük: göreli hesap gerekir' : 'Δv = Δp ÷ m'], ['Bölge', dxYaz(H.dx), 'Δx'],
        ['Kinetik enerji (en az)', `${fb(H.E)} eV`, H.c ? 'göreli hesapla: ≈ Δp · c' : '≈ Δp² ÷ 2m', 'g'], ['Parçacık', PAR[v.p][0], `${fb(PAR[v.p][1])} kg`], ['Çarpım', 'Δx · Δp ≥ ħ ÷ 2', 'doğa sınırı']],
      izle: [['dv', 'hız belirsizliği'], ['dp', 'momentum belirsizliği']],
      cubuk: ['hız belirsizliği (log)', H => Math.log10(H.dv), x => `10^${fs(x, 1)} m/s`],
      bilgiEk: k => k === 'p' ? 'Ağır parçacıkta aynı Δp çok küçük bir hız belirsizliği verir.' : 'Bölge daraldıkça (konum daha iyi bilindikçe) momentum daha az bilinir.',
      form: (v, H) => `${FM_(`Δx · Δp ≥ ${F('ħ', '2')}`)} → Δp = ${F('1,055 · 10⁻³⁴', `2 · ${fb(H.dx * 1e-9)}`)} = ${G_(`${fb(H.dp)} kg·m/s`)}<br>${FM_(`Δv = ${F('Δp', 'm')}`)} = ${G_(`${fb(H.dv)} m/s`)}`,
      notlar: ['<b>Heisenberg:</b> bir parçacığın konumu ve momentumu aynı anda istenen kesinlikte bilinemez: Δx · Δp ≥ ħ ÷ 2. Bu, ölçüm aletinin kusuru değil, doğanın özelliğidir.', 'Dar bir dalga paketi oluşturmak için çok farklı dalga boylarını (momentumları) üst üste koymak gerekir: konum daralırken momentum yayılır.', 'Elektron çekirdek boyutunda (≈ 10 fm) bir bölgeye sıkıştırılamaz: gereken enerji MeV düzeyindedir.', 'Enerji–zaman biçimi: ΔE · Δt ≥ ħ ÷ 2.'],
      sistemler: [
        { ad: 'Bölge genişliği farklı (elektron)', L: [{ lx: -1, p: 'elektron' }, { lx: 0, p: 'elektron' }, { lx: 1, p: 'elektron' }],
          y: `Δx: 0,1 · 1 · 10 nm → Δv: 5,8 · 10⁵ · 5,8 · 10⁴ · 5,8 · 10³ m/s → <b>Δv<sub>K</sub> > Δv<sub>L</sub> > Δv<sub>M</sub></b><br>Δx 10 katına çıkınca Δv 10\'da birine iner.`, n: ['Atomdaki elektronun hızı bu yüzden yüz binlerce m/s düzeyindedir.'] },
        { ad: 'Parçacık farklı (Δx = 0,1 nm)', L: [{ lx: -1, p: 'elektron' }, { lx: -1, p: 'proton' }, { lx: -1, p: 'alfa' }],
          y: `Δp hepsinde aynı (5,3 · 10⁻²⁵ kg·m/s)<br>Δv: 5,8 · 10⁵ · 315 · 79 m/s → <b>Δv<sub>K</sub> > Δv<sub>L</sub> > Δv<sub>M</sub></b>`, n: ['Belirsizlik ilkesi ağır cisimlerde fark edilmez.'] },
        { ad: 'Atom mu, çekirdek mi?', L: [{ lx: -1, p: 'elektron' }, { lx: -5, p: 'elektron' }, { lx: -5, p: 'proton' }],
          y: `K (elektron, atomda): Δv ≈ 5,8 · 10⁵ m/s ✓<br>L (elektron, 10 fm): Δv ≈ 5,8 · 10⁹ m/s > c → enerjisi ≈ 10 MeV: <b>elektron çekirdekte tutulamaz</b><br>M (proton, 10 fm): Δv ≈ 3,2 · 10⁶ m/s ✓ (çekirdekte proton bulunur)`, n: ['Bu yüzden çekirdekte elektron değil, proton ve nötron bulunur.'] }],
      kur(g) { adKur('UNI6'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); tahta(t, 2.4, 1.9);
          kutu(t, 2.2, .012, .01, 0x111827, 0, 1.75, 0, { edge: false }); kutu(t, 2.2, .012, .01, 0x111827, 0, .7, 0, { edge: false });
          const ps = serit(t, 0x7c3aed, N, .025), pz = serit(t, 0x1d4ed8, N, .02), pp = serit(t, 0xdc2626, N, .03);
          const gx = [0, 1].map(() => kutu(t, .012, .5, .012, 0x16a34a, 0, 1.75, .01, { edge: false }));
          o.S.push({ t, ps, pz, pp, gx }); [['v', '#dc2626'], ['x', '#7c3aed']].forEach(([q, c]) => etiket('UNI6' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => 1.25), .5);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], w = .06 + .08 * (v.lx + 5), sp = Math.min(1, .06 / w), kv = 18;
          n.t.position.set(X, 0, 0); const ps = [], pz = [], pp = [];
          for (let j = 0; j < N; j++) { const x = (j / (N - 1) - .5) * 2.2, e = Math.exp(-x * x / (2 * w * w)); ps.push(V3(x, 1.75 + .5 * e * Math.cos(kv * x - S.t * 3), .01)); pz.push(V3(x, 1.75 + .5 * e, .012));
            const pe = Math.exp(-x * x / (2 * sp * sp)); pp.push(V3(x, .72 + .55 * pe, .01)); }
          seritYap(n.ps, ps); seritYap(n.pz, pz); seritYap(n.pp, pp); n.gx.forEach((b, j) => b.position.x = (j ? 1 : -1) * w);
          YP.tag(S, 'UNI6v' + i, S._kisa ? `${fb(H.dv)} m/s` : `Δx = ${dxYaz(H.dx)}<br>Δv = ${fb(H.dv)} m/s`, V3(X, .45, .1), 0, S._kisa ? 22 : 32);
          adYaz('UNI6', i, ad[i], S._kisa || ad[i].length === 1 ? '' : PAR[v.p][0], V3(X, 2.4, 0), -34); });
        return { w: D.w, h: 2.4, cy: 1.3 }; } }); }

  // =====================================================================
  // UNI7) SCHRÖDİNGER DENKLEMİ VE KUTUDAKİ PARÇACIK — sonsuz kuyu, durağan dalgalar
  // =====================================================================
  { const N = 120, E1n = (H_ * H_ / (8 * ME * 1e-18)) / QE;   // L = 1 nm için E₁ ≈ 0,376 eV
    const hes = v => { const E1 = E1n / (v.L * v.L), E = v.n * v.n * E1, dE = v.n > 1 ? (2 * v.n - 1) * E1 : 0; return { E1, E, dE, lf: dE ? 1240 / dE : 0, ld: 2 * v.L / v.n, dug: v.n - 1 }; };
    yorumKonu({ sinav: 'UNI', konu: 'Schrödinger Denklemi ve Kutudaki Parçacık', kod: 'UNI7', icon: '📦', baslik: 'Kutudaki elektronun enerji düzeyleri',
      gorev: 'Kutunun genişliğini ve kuantum sayısını (n) değiştir; elektronun enerjisini, dalga fonksiyonunu (mor), bulunma olasılığını (mavi) ve bir alt düzeye inerken yaydığı fotonu gözle. Yandaki merdiven enerji düzeylerini gösterir.',
      v0: { n: 2, L: 1 }, data: [['Elektron kütlesi', '9,11 · 10⁻³¹ kg']], yukari: .2,
      ibre: [{ k: 'n', ad: 'Kuantum sayısı (n)', min: 1, max: 5, adim: 1, yaz: v => `${fs(v)}`, tb: 'n' }, { k: 'L', ad: 'Kutu genişliği (L)', min: .3, max: 2, adim: .1, yaz: v => `${fs(v, 1)} nm`, tb: 'L (nm)' }],
      hesap: hes,
      kartlar: (v, H) => [['Enerji (E<sub>n</sub>)', `${fs(H.E, 3)} eV`, 'E<sub>n</sub> = n² · h² ÷ (8 · m · L²)', 'p'], ['Taban enerji (E₁)', `${fs(H.E1, 3)} eV`, 'sıfır olamaz'], ['Dalga boyu', `${fs(H.ld, 3)} nm`, 'λ = 2L ÷ n'],
        ['Düğüm sayısı (içeride)', `${H.dug}`, 'n − 1'], ['n → n−1 geçişi', H.dE ? `${fs(H.dE, 3)} eV` : '—', 'ΔE = (2n − 1) · E₁', 'g'], ['Yayılan foton', H.lf ? `${fs(H.lf, 0)} nm` : '—', H.lf ? bolge(H.lf) : 'n = 1 en alt düzey']],
      izle: [['E', 'enerji'], ['dE', 'geçiş enerjisi']],
      cubuk: ['enerji', H => H.E, x => `${fs(x, 3)} eV`],
      bilgiEk: k => k === 'L' ? 'Kutu daraldıkça enerji düzeyleri L² ile ters orantılı büyür.' : 'n arttıkça enerji n² ile artar, dalga fonksiyonuna bir düğüm eklenir.',
      form: (v, H) => `${FM_(`E<sub>n</sub> = ${F('n² · h²', '8 · m · L²')}`)} → E₁ = ${F('0,376', `${fs(v.L, 1)}²`)} = ${fs(H.E1, 3)} eV<br>E<sub>${v.n}</sub> = ${v.n}² · ${fs(H.E1, 3)} = ${G_(`${fs(H.E, 3)} eV`)} &nbsp; ${FM_(`λ<sub>foton</sub> = ${F('h · c', 'ΔE')}`)}${H.lf ? ` = ${G_(`${fs(H.lf, 0)} nm`)}` : ''}`,
      notlar: ['<b>Schrödinger denklemi</b> parçacığın dalga fonksiyonunu (ψ) verir; |ψ|² parçacığın o noktada bulunma olasılığıdır.', 'Kutunun duvarlarında ψ = 0 olmalıdır: bu yüzden kutuya yalnız tam sayıda yarım dalga sığar (L = n · λ ÷ 2) ve enerji <b>kuantlanır</b>.', 'En düşük enerji sıfır değildir (E₁ > 0): kutudaki parçacık hiçbir zaman tam durmaz (belirsizlik ilkesi).', 'Düğüm noktalarında parçacığın bulunma olasılığı sıfırdır.'],
      sistemler: [
        { ad: 'Kuantum sayısı farklı', L: [{ n: 1, L: 1 }, { n: 2, L: 1 }, { n: 3, L: 1 }],
          y: `E<sub>n</sub> = n² · 0,376 eV: 0,376 · 1,50 · 3,38 eV → <b>E<sub>M</sub> > E<sub>L</sub> > E<sub>K</sub></b><br>Enerjiler 1 : 4 : 9 · düğüm sayısı 0 · 1 · 2`, n: ['Düzeyler yukarı çıktıkça aralar açılır.'] },
        { ad: 'Kutu genişliği farklı', L: [{ n: 1, L: .5 }, { n: 1, L: 1 }, { n: 1, L: 2 }],
          y: `E₁ = ${F('0,376', 'L²')}: 1,50 · 0,376 · 0,094 eV → <b>E<sub>K</sub> > E<sub>L</sub> > E<sub>M</sub></b><br>Kutu 2 katına çıkınca enerji 4\'te birine iner.`, n: ['Kuantum noktalarında (nano kristal) boyut küçüldükçe ışık maviye kayar.'] },
        { ad: '2 → 1 geçişi', L: [{ n: 2, L: .5 }, { n: 2, L: 1 }, { n: 2, L: 2 }],
          y: `ΔE = 3 · E₁: 4,51 · 1,13 · 0,28 eV<br>λ = ${F('1240', 'ΔE')}: 275 nm (morötesi) · 1099 nm · 4397 nm (kızılötesi)`, n: ['Dar kutu yüksek enerjili (kısa dalga boylu) foton yayar.'] }],
      kur(g) { adKur('UNI7'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const du = [0, 1].map(() => kutu(t, .12, 2.1, .5, 0x374151, 0, 1.05, 0)); const ta = kutu(t, 1, .06, .5, 0x9ca3af, 0, .03, 0, { edge: false });
          const psi = serit(t, 0x7c3aed, N, .03), ol = serit(t, 0x1d4ed8, N, .02); const eks = kutu(t, 1, .01, .01, 0x111827, 0, 1, .02, { edge: false });
          const lv = [1, 2, 3, 4, 5].map(j => kutu(t, .35, .025, .05, 0x64748b, 0, 0, 0, { edge: false }));
          const fo = serit(t, 0xf59e0b, 60, .025);
          o.S.push({ t, du, ta, psi, ol, eks, lv, fo }); [['E', '#7c3aed'], ['f', '#a16207']].forEach(([q, c]) => etiket('UNI7' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const W = v => .5 + v.L * 1.1, D = YP.diz(L.map(v => W(v) / 2 + .5), .6), eM = Math.max(...Hs.map(H => H.E1 * 25)), ky = 1.9 / eM;   /* merdiven: aynı ölçek, gerçek oran */
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], w = W(v);
          n.t.position.set(X, 0, 0); n.du[0].position.x = -w / 2 - .06; n.du[1].position.x = w / 2 + .06; n.ta.scale.x = w; n.eks.scale.x = w;
          const ps = [], pl = [], ct = Math.cos(S.t * 2); for (let j = 0; j < N; j++) { const u = j / (N - 1), x = (u - .5) * w, s = Math.sin(v.n * Math.PI * u); ps.push(V3(x, 1 + .45 * s * ct, .02)); pl.push(V3(x, 1 + .45 * s * s, .025)); }
          n.psi.position.y = 0; seritYap(n.psi, ps); seritYap(n.ol, pl); n.ol.position.y = -.0;
          n.lv.forEach((b, j) => { const Ej = (j + 1) ** 2 * H.E1, y = .1 + Ej * ky; b.visible = y < 2.1; b.position.set(w / 2 + .35, y, 0); b.material.color.setHex(j + 1 === v.n ? 0xdc2626 : 0x64748b); });
          if (v.n > 1) { const y2 = .1 + H.E * ky, y1 = .1 + (v.n - 1) ** 2 * H.E1 * ky, fp = []; if (y2 < 2.1) { for (let j = 0; j < 60; j++) { const u = j / 59; fp.push(V3(w / 2 + .55 + u * .5, (y1 + y2) / 2 + .05 * Math.sin(u * 18 - S.t * 6), .03)); } seritYap(n.fo, fp); n.fo.material.color.copy(H.lf > 700 || H.lf < 380 ? new THREE.Color(H.lf < 380 ? 0x7c3aed : 0x7f1d1d) : new THREE.Color().setHSL((700 - H.lf) / 320 * .78, 1, .5)); } else n.fo.visible = false; } else n.fo.visible = false;
          YP.tag(S, 'UNI7E' + i, S._kisa ? `${fs(H.E, 3)} eV` : `E<sub>${v.n}</sub> = ${fs(H.E, 3)} eV${H.lf ? `<br>foton: ${fs(H.lf, 0)} nm` : ''}`, V3(X, 0, .4), 0, S._kisa || !H.lf ? 20 : 30);
          adYaz('UNI7', i, ad[i], S._kisa || ad[i].length === 1 ? '' : `L = ${fs(v.L, 1)} nm`, V3(X, 2.2, 0), -30); });
        return { w: D.w, h: 2.4 }; } }); }

  // =====================================================================
  // UNI8) KUANTUM TÜNELLEME — potansiyel engeli
  // =====================================================================
  { const PAR = { elektron: ['Elektron', ME], muon: ['Müon', MMU], proton: ['Proton', MP] }, N = 220, SU = .17;
    const hes = v => { const m = PAR[v.p][1]; if (v.E >= v.U) return { k: 0, T: 1, gec: 1, ka: 0 }; const k = Math.sqrt(2 * m * (v.U - v.E) * QE) / HB, ka = k * v.a * 1e-9, T = Math.exp(-2 * ka); return { k: k * 1e-9, T, gec: 0, ka }; };
    yorumKonu({ sinav: 'UNI', konu: 'Kuantum Tünelleme', kod: 'UNI8', icon: '🚇', baslik: 'Engelden geçme olasılığı',
      gorev: 'Parçacığın enerjisini, engelin yüksekliğini ve kalınlığını, parçacığı değiştir; engelin öbür yanına geçme olasılığını gözle. Mor eğri dalga fonksiyonudur: engelin içinde üstel olarak söner.',
      v0: { E: 4, U: 5, a: .4, p: 'elektron' }, yukari: .7,
      ibre: [{ k: 'E', ad: 'Parçacık enerjisi (E)', min: .5, max: 9.5, adim: .5, yaz: v => `${fs(v, 1)} eV`, tb: 'E (eV)' }, { k: 'U', ad: 'Engel yüksekliği (U)', min: 1, max: 10, adim: .5, yaz: v => `${fs(v, 1)} eV`, tb: 'U (eV)' },
        { k: 'a', ad: 'Engel kalınlığı (a)', min: .1, max: 1, adim: .05, yaz: v => `${fs(v, 2)} nm`, tb: 'a (nm)' }],
      secim: [{ k: 'p', ad: 'Parçacık', secenek: Object.keys(PAR).map(k => [k, PAR[k][0]]) }],
      hesap: hes,
      kartlar: (v, H) => [['Geçme olasılığı (T)', H.gec ? '≈ 1' : fb(H.T), H.gec ? 'E ≥ U: engelin üstünden geçer' : 'T ≈ e<sup>−2κa</sup>', 'p'], ['Sönüm sabiti (κ)', H.gec ? '—' : `${fs(H.k, 3)} nm⁻¹`, 'κ = √(2m(U − E)) ÷ ħ'], ['κ · a', H.gec ? '—' : fs(H.ka, 3), 'büyüdükçe T hızla küçülür'],
        ['Yüzde', H.gec ? '≈ % 100' : `% ${fb(H.T * 100)}`, '100 parçacıktan geçen', 'g'], ['Klasik fizikte', v.E >= v.U ? 'geçer' : 'geçemez', 'E < U ise hiç geçmez'], ['Eksik enerji', `${fs(Math.max(0, v.U - v.E), 1)} eV`, 'U − E']],
      izle: [['T', 'geçme olasılığı']],
      cubuk: ['geçme olasılığı (log)', H => Math.log10(Math.max(H.T, 1e-30)), x => `10^${fs(x, 1)}`],
      bilgiEk: k => k === 'a' ? 'Engel kalınlaştıkça geçme olasılığı üstel olarak (çok hızlı) azalır.' : k === 'p' ? 'Ağır parçacığın tünellemesi çok daha zordur.' : '',
      form: (v, H) => H.gec ? `E ≥ U → ${G_('engelin üstünden geçer')}` : `${FM_(`κ = ${F('√(2 · m · (U − E))', 'ħ')}`)} = ${fs(H.k, 3)} nm⁻¹<br>${FM_('T ≈ e<sup>−2 · κ · a</sup>')} = e<sup>−2 · ${fs(H.k, 3)} · ${fs(v.a, 2)}</sup> = ${G_(fb(H.T))}`,
      notlar: ['Klasik fizikte enerjisi engelden düşük olan parçacık engeli aşamaz. Kuantum fiziğinde dalga fonksiyonu engelin içinde <b>sıfır olmaz</b>, üstel olarak azalır; engel inceyse öbür yanda küçük bir dalga kalır: <b>tünelleme</b>.', 'Geçme olasılığı engel kalınlığına, eksik enerjiye (U − E) ve kütleye çok duyarlıdır.', 'Uygulamalar: taramalı tünelleme mikroskobu (STM), alfa bozunması, tünel diyot, flaş bellek, Güneş\'teki füzyon.', 'Tünelleyen parçacığın enerjisi azalmaz: öbür yanda aynı dalga boyuyla yoluna devam eder (yalnız genlik küçüktür).'],
      sistemler: [
        { ad: 'Engel kalınlığı farklı', L: [{ E: 4, U: 5, a: .2, p: 'elektron' }, { E: 4, U: 5, a: .4, p: 'elektron' }, { E: 4, U: 5, a: .8, p: 'elektron' }],
          y: `κ = 5,12 nm⁻¹ (hepsinde) · T = e<sup>−2κa</sup>: 0,129 · 0,0166 · 0,00028 → <b>T<sub>K</sub> > T<sub>L</sub> > T<sub>M</sub></b><br>Kalınlık 2 katına çıkınca T karesine iner (≈ 8 kat, sonra ≈ 60 kat azalır).`, n: ['STM\'de iğne yüzeye 0,1 nm yaklaşınca akım ≈ 10 kat artar: atomlar görülebilir.'] },
        { ad: 'Eksik enerji farklı', L: [{ E: 4.5, U: 5, a: .5, p: 'elektron' }, { E: 4, U: 5, a: .5, p: 'elektron' }, { E: 3, U: 5, a: .5, p: 'elektron' }],
          y: `U − E: 0,5 · 1 · 2 eV → κ: 3,62 · 5,12 · 7,24 nm⁻¹<br>T: 0,027 · 0,0060 · 0,00071 → <b>T<sub>K</sub> > T<sub>L</sub> > T<sub>M</sub></b>`, n: ['Enerjisi engele yakın olan parçacık daha kolay tünelleme yapar.'] },
        { ad: 'Parçacık farklı', L: [{ E: 4, U: 5, a: .1, p: 'elektron' }, { E: 4, U: 5, a: .1, p: 'muon' }, { E: 4, U: 5, a: .1, p: 'proton' }],
          y: `Kütle: 1 · 207 · 1836 m<sub>e</sub> → κ ∝ √m<br>T: 0,36 · 4 · 10⁻⁷ · 9 · 10⁻²⁰ → <b>T<sub>K</sub> > T<sub>L</sub> > T<sub>M</sub></b>`, n: ['Tünelleme hafif parçacıklarda belirgindir.'] }],
      kur(g) { adKur('UNI8'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); kutu(t, 6, .04, .5, 0x9ca3af, 0, .02, 0, { edge: false });
          const en = kutu(t, 1, 1, .5, 0x64748b, 0, 0, 0); en.material.transparent = true; en.material.opacity = .75;
          const ec = kutu(t, 6, .015, .01, 0x16a34a, 0, 0, .27, { edge: false }); const ps = serit(t, 0x7c3aed, N, .035);
          const pr = []; for (let j = 0; j < 12; j++) pr.push(FZ.top(t, .05, 0x1d4ed8, 0, 0, 0, { edge: false }));
          o.S.push({ t, en, ec, ps, pr }); [['T', '#7c3aed'], ['E', '#15803d']].forEach(([q, c]) => etiket('UNI8' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const n0 = L.length;
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], Z = zDiz(i, n0, 1.8), aw = .4 + v.a * 1.6, yU = v.U * SU, yE = v.E * SU, kw = 9;
          n.t.position.set(0, 0, Z); n.en.scale.set(aw, yU, 1); n.en.position.y = yU / 2 + .04; n.ec.position.y = yE + .04;
          const ps = [], A = .22, x0 = -aw / 2, x1 = aw / 2, At = A * Math.sqrt(H.T), kv = H.gec ? 0 : Math.max(H.ka, 1e-6) / aw;   // engelde görünür sönüm gerçek κa ile
          for (let j = 0; j < N; j++) { const x = -3 + j / (N - 1) * 6; let y;
            if (x < x0) y = A * Math.cos(kw * (x - x0) - S.t * 4); else if (x <= x1) y = H.gec ? A * Math.cos(kw * .6 * (x - x0) - S.t * 4) : A * Math.exp(-kv * (x - x0)) * Math.cos(S.t * 4); else y = (H.gec ? A : At) * Math.cos(kw * (x - x1) - S.t * 4 + (H.gec ? kw * .6 * aw : 0));
            ps.push(V3(x, yE + .04 + y, .3)); }
          seritYap(n.ps, ps);
          n.pr.forEach((p, j) => { const ge = (j / 12) < Math.max(H.T, 0) || H.gec, u = (S.t * .35 + j / 12) % 1; let x = -3 + u * 2 * (3 + x0); if (x > x0 && !ge) x = 2 * x0 - x; else if (x > x0 && ge) x = x0 + (x - x0) * 1; p.position.set(Math.max(-3, Math.min(3, x)), yE + .04, -.05); p.visible = x > -3 && x < 3; });
          YP.tag(S, 'UNI8T' + i, H.gec ? (S._kisa ? '≈ 1' : 'T ≈ 1') : et(S, 'T', fb(H.T)), V3(3, yE + .04, Z), 40, 0);
          adYaz('UNI8', i, ad[i], '', V3(-3.5, .4, Z), 0); });
        return { w: 8, h: 1.8 + n0 * .6, cy: .8 }; } }); }

  // =====================================================================
  // UNI9) HİDROJEN ATOMU VE SPİN — Bohr düzeyleri ve yayılan foton
  // =====================================================================
  { const RS = .085;   // görünen yarıçap = RS · n² (gerçek oranlı: r ∝ n²)
    const hes = v => { const Ei = -13.6 / (v.ni * v.ni), Ef = -13.6 / (v.nf * v.nf), dE = Ei - Ef, l = dE ? 1240 / Math.abs(dE) : 0; return { Ei, Ef, dE, l, ri: .0529 * v.ni * v.ni, rf: .0529 * v.nf * v.nf, yay: dE > 0 ? 1 : dE < 0 ? -1 : 0, seri: { 1: 'Lyman', 2: 'Balmer', 3: 'Paschen', 4: 'Brackett' }[v.nf] }; };
    yorumKonu({ sinav: 'UNI', konu: 'Hidrojen Atomu ve Spin', kod: 'UNI9', icon: '🟣', baslik: 'Hidrojen atomunda geçişler',
      gorev: 'Elektronun ilk ve son enerji düzeyini değiştir; yayılan (ya da soğurulan) fotonun enerjisini ve dalga boyunu gözle. Yörünge yarıçapları gerçek oranlıdır (r ∝ n²); elektronun üstündeki ok spinini gösterir.',
      v0: { ni: 3, nf: 2 }, data: [['E<sub>n</sub>', '−13,6 ÷ n² eV']], yukari: 1.1, uzak: .9,
      ibre: [{ k: 'ni', ad: 'İlk düzey (n<sub>i</sub>)', min: 1, max: 5, adim: 1, yaz: v => `${fs(v)}`, tb: 'n<sub>i</sub>' }, { k: 'nf', ad: 'Son düzey (n<sub>s</sub>)', min: 1, max: 5, adim: 1, yaz: v => `${fs(v)}`, tb: 'n<sub>s</sub>' }],
      hesap: hes,
      kartlar: (v, H) => [['Foton enerjisi', H.yay ? `${fs(Math.abs(H.dE), 3)} eV` : '—', H.yay > 0 ? 'yayılır (aşağı iniş)' : H.yay < 0 ? 'soğurulur (yukarı çıkış)' : 'geçiş yok', 'p'], ['Dalga boyu', H.l ? `${fs(H.l, 1)} nm` : '—', H.l ? bolge(H.l) : ''], ['Seri', H.yay > 0 ? H.seri : '—', 'son düzeye göre'],
        ['İlk enerji', `${fs(H.Ei, 3)} eV`, 'E = −13,6 ÷ n²'], ['Son enerji', `${fs(H.Ef, 3)} eV`, ''], ['Yarıçap', `${fs(H.ri, 3)} → ${fs(H.rf, 3)} nm`, 'r = 0,0529 · n² nm', 'g']],
      izle: [['l', 'dalga boyu'], ['dE', 'enerji farkı']],
      cubuk: ['foton enerjisi', H => Math.abs(H.dE), x => `${fs(x, 3)} eV`],
      bilgiEk: k => 'Taban düzeye (n = 1) inişler morötesi (Lyman), n = 2\'ye inişler görünür ışık (Balmer) verir.',
      form: (v, H) => `${FM_(`E<sub>n</sub> = −${F('13,6', 'n²')} eV`)} ${FM_('E<sub>foton</sub> = E<sub>i</sub> − E<sub>s</sub>')}<br>${H.yay ? `|ΔE| = |${fs(H.Ei, 3)} − (${fs(H.Ef, 3)})| = ${G_(`${fs(Math.abs(H.dE), 3)} eV`)} → ${FM_(`λ = ${F('1240', 'ΔE')}`)} = ${G_(`${fs(H.l, 1)} nm`)}` : 'Aynı düzey: foton yok'}`,
      notlar: ['<b>Bohr modeli:</b> elektron yalnız belirli yörüngelerde (düzeylerde) bulunur; enerjiler E<sub>n</sub> = −13,6 ÷ n² eV.', 'Üst düzeyden alt düzeye inen elektron, enerji farkı kadar enerjili <b>foton yayar</b>; alt düzeyden üste çıkmak için aynı enerjide foton <b>soğurmalıdır</b>.', 'Kuantum mekaniğinde elektron yörüngede dönen bir top değil, bir olasılık bulutudur; düzeyler n, l, m ve <b>spin</b> (m<sub>s</sub> = ±½) kuantum sayılarıyla belirlenir.', '<b>Pauli ilkesi:</b> bir atomda iki elektronun dört kuantum sayısı birden aynı olamaz; aynı yörüngede en çok iki elektron (spinleri zıt) bulunur.'],
      sistemler: [
        { ad: 'Balmer serisi (n<sub>s</sub> = 2)', L: [{ ni: 3, nf: 2 }, { ni: 4, nf: 2 }, { ni: 5, nf: 2 }],
          y: `ΔE: 1,89 · 2,55 · 2,86 eV → λ: 656 (kırmızı) · 486 (mavi-yeşil) · 434 nm (mor)<br>→ <b>λ<sub>K</sub> > λ<sub>L</sub> > λ<sub>M</sub></b>`, n: ['Hidrojen lambasının tayfındaki renkli çizgiler bunlardır.'] },
        { ad: 'Seri farklı', L: [{ ni: 2, nf: 1 }, { ni: 3, nf: 2 }, { ni: 4, nf: 3 }],
          y: `ΔE: 10,2 · 1,89 · 0,66 eV → λ: 122 nm (morötesi) · 656 nm (görünür) · 1875 nm (kızılötesi)<br>→ <b>E<sub>K</sub> > E<sub>L</sub> > E<sub>M</sub></b>`, n: ['Düzeyler yukarıda sıklaşır: aynı "bir basamak" iniş, yukarıda daha az enerji verir.'] },
        { ad: 'Lyman serisi (n<sub>s</sub> = 1)', L: [{ ni: 2, nf: 1 }, { ni: 3, nf: 1 }, { ni: 4, nf: 1 }],
          y: `ΔE: 10,2 · 12,09 · 12,75 eV → λ: 121,6 · 102,6 · 97,3 nm (hepsi morötesi)<br>n → ∞ iken sınır: 13,6 eV (iyonlaşma), 91,2 nm`, n: ['13,6 eV\'den büyük enerjili foton atomu iyonlaştırır.'] }],
      kur(g) { adKur('UNI9'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); FZ.metalTop(t, .09, 0, .8, 0, 0xdc2626);
          const yr = [1, 2, 3, 4, 5].map(n => { const m = new THREE.Mesh(new THREE.TorusGeometry(RS * n * n, .008, 6, 96), new THREE.MeshBasicMaterial({ color: 0x64748b })); m.rotation.x = Math.PI / 2; m.position.y = .8; t.add(m); return m; });
          const el = FZ.metalTop(t, .06, 0, .8, 0, 0x1d4ed8); const sp = ok(0x0f766e, 'UNI9s' + i); const hy = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 8), hayalet(0x1d4ed8, .35)); t.add(hy);
          const fo = serit(t, 0xf59e0b, 80, .03, V3(0, 1, 0));
          o.S.push({ t, yr, el, sp, hy, fo }); [['l', '#a16207']].forEach(([q, c]) => etiket('UNI9' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(v => RS * Math.max(v.ni, v.nf, 3) ** 2 + .15), 1.6);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], ri = RS * v.ni * v.ni, rf = RS * v.nf * v.nf, u = (S.t * .3) % 1;
          n.t.position.set(X, 0, 0); n.yr.forEach((y, j) => y.material.color.setHex(j + 1 === v.ni ? 0x7c3aed : j + 1 === v.nf ? 0x16a34a : 0x94a3b8));
          const ilk = u < .5, r = ilk ? ri : rf, a = S.t * 1.5 / Math.max(1, (ilk ? v.ni : v.nf)); n.el.position.set(r * Math.cos(a), .8, -r * Math.sin(a)); n.hy.position.set(ri * Math.cos(a), .8, -ri * Math.sin(a)); n.hy.visible = !ilk && v.ni !== v.nf;
          YP.ok(S, n.sp, n.el.position.clone().add(V3(X, .06, 0)), V3(0, 1, 0), .22);
          if (!ilk && H.yay) { const fp = [], R0 = Math.max(ri, rf), b = V3(Math.cos(a), 0, -Math.sin(a)), q = V3(-b.z, 0, b.x), ilerle = (u - .5) * 2 * 1.2 * H.yay; for (let j = 0; j < 80; j++) { const s = j / 79 * .7, d = H.yay > 0 ? R0 + .1 + ilerle + s : R0 + 1.3 - ilerle * .9 + s, w = .06 * Math.sin(s * (Math.min(60, 4000 / H.l))); fp.push(V3(b.x * d + q.x * w, .8, b.z * d + q.z * w)); } seritYap(n.fo, fp); n.fo.material.color.copy(dalgaRengi(H.l)); } else n.fo.visible = false;
          YP.tag(S, 'UNI9l' + i, H.yay ? (S._kisa ? `${fs(H.l, 1)} nm` : `λ = ${fs(H.l, 1)} nm (${bolge(H.l)})`) : 'geçiş yok', V3(X, .8, RS * Math.max(v.ni, v.nf, 3) ** 2), 0, 22);
          adYaz('UNI9', i, ad[i], S._kisa || ad[i].length === 1 ? '' : `${v.ni} → ${v.nf}`, V3(X, .8, -RS * Math.max(v.ni, v.nf, 3) ** 2), -24); });
        return { w: D.w, h: 1.6, cy: .8 }; } }); }

  // =====================================================================
  // UNI10) KATIHAL FİZİĞİ: KRİSTAL VE BANT YAPISI — bant diyagramı
  // =====================================================================
  { const MAD = { bakir: ['Bakır', 0, 'iletken'], ge: ['Germanyum', .67, 'yarı iletken'], si: ['Silisyum', 1.12, 'yarı iletken'], gaas: ['GaAs', 1.42, 'yarı iletken'], gap: ['GaP', 2.26, 'yarı iletken'], gan: ['GaN', 3.4, 'yarı iletken'], elmas: ['Elmas', 5.5, 'yalıtkan'] }, BY = .32;
    const hes = v => { const Eg = MAD[v.m][1], kT = KB * v.T; if (!Eg) return { Eg, l: 0, f: 1, kT, say: 0 }; const f = Math.exp(-Eg / (2 * kT)) * Math.pow(v.T / 300, 1.5); return { Eg, l: 1240 / Eg, f, kT, say: Math.max(0, Math.min(12, Math.round((Math.log10(f) + 13) * 1.2))) }; };
    yorumKonu({ sinav: 'UNI', konu: 'Katıhal Fiziği: Kristal ve Bant Yapısı', kod: 'UNI10', icon: '💎', baslik: 'Enerji bantları ve yasak bant',
      gorev: 'Maddeyi ve sıcaklığı değiştir; yasak bant aralığını, iletim bandına çıkabilen elektronları ve bu maddeden yapılan bir LED\'in ışığının dalga boyunu gözle. Mavi: değerlik bandı, açık: iletim bandı.',
      v0: { m: 'si', T: 300 }, data: [['k<sub>B</sub>', '8,62 · 10⁻⁵ eV/K']],
      ibre: [{ k: 'T', ad: 'Sıcaklık (T)', min: 100, max: 600, adim: 25, yaz: v => `${fs(v)} K`, tb: 'T (K)' }],
      secim: [{ k: 'm', ad: 'Madde', secenek: Object.keys(MAD).map(k => [k, `${MAD[k][0]} ${MAD[k][1] ? fs(MAD[k][1], 2) + ' eV' : '(metal)'}`]) }],
      hesap: hes,
      kartlar: (v, H) => [['Yasak bant (E<sub>g</sub>)', H.Eg ? `${fs(H.Eg, 2)} eV` : 'yok (bantlar örtüşür)', MAD[v.m][2], 'p'], ['LED / soğurma eşiği', H.Eg ? `${fs(H.l, 0)} nm` : '—', H.Eg ? bolge(H.l) : 'metal'], ['Isıl enerji (k<sub>B</sub>T)', `${fs(H.kT, 4)} eV`, 'E<sub>g</sub> ≫ k<sub>B</sub>T ise az elektron çıkar'],
        ['Bağıl taşıyıcı', H.Eg ? fb(H.f) : 'çok (serbest elektron)', 'T<sup>3/2</sup> · e<sup>−E<sub>g</sub> ÷ 2k<sub>B</sub>T</sup>', 'g'], ['Tür', MAD[v.m][2], H.Eg ? (H.Eg > 4 ? 'E<sub>g</sub> > 4 eV' : 'E<sub>g</sub> ≈ 0,5–4 eV') : 'kısmen dolu bant'], ['Sıcaklık artınca', H.Eg ? 'iletkenlik artar' : 'direnç artar', H.Eg ? 'daha çok elektron çıkar' : 'titreşen iyonlar saçar']],
      izle: [['Eg', 'yasak bant'], ['f', 'bağıl taşıyıcı']],
      cubuk: ['yasak bant', H => H.Eg, x => `${fs(x, 2)} eV`],
      bilgiEk: k => k === 'T' ? 'Yarı iletkende sıcaklık artınca iletim bandına çıkan elektron sayısı üstel olarak artar.' : 'Yasak bant ne kadar genişse madde o kadar yalıtkandır; LED\'in rengi de bu aralığa bağlıdır.',
      form: (v, H) => H.Eg ? `${FM_(`λ = ${F('h · c', 'E<sub>g</sub>')}`)} = ${F('1240', fs(H.Eg, 2))} = ${G_(`${fs(H.l, 0)} nm`)}<br>${FM_(`n<sub>i</sub> ∝ T<sup>3/2</sup> · e<sup>−${F('E<sub>g</sub>', '2 · k<sub>B</sub> · T')}</sup>`)} → ${G_(fb(H.f))}` : 'Metalde yasak bant yoktur: değerlik ve iletim bantları örtüşür, elektronlar serbestçe hareket eder.',
      notlar: ['Katıda atomlar çok yakın olduğu için tek tek enerji düzeyleri yayılarak <b>bantlara</b> dönüşür.', '<b>Metal:</b> en üst bant kısmen dolu ya da bantlar örtüşür → iletken. <b>Yarı iletken:</b> yasak bant küçüktür (≈ 1 eV), ısı ile elektron iletim bandına çıkabilir. <b>Yalıtkan:</b> yasak bant büyüktür.', 'İletim bandına çıkan her elektron değerlik bandında bir <b>boşluk (hol)</b> bırakır; hol pozitif yüklü gibi davranır.', 'LED\'de iletim bandındaki elektron değerlik bandına inerek E<sub>g</sub> kadar enerjili foton yayar.'],
      sistemler: [
        { ad: 'Madde farklı (300 K)', L: [{ m: 'ge', T: 300 }, { m: 'si', T: 300 }, { m: 'elmas', T: 300 }],
          y: `E<sub>g</sub>: 0,67 · 1,12 · 5,5 eV → iletim bandına çıkan elektron: <b>K > L > M ≈ 0</b><br>K ve L yarı iletken, M (elmas) yalıtkan`, n: ['Germanyum, silisyumdan daha iyi iletir ama ısıya daha duyarlıdır.'] },
        { ad: 'Sıcaklık farklı (Si)', L: [{ m: 'si', T: 250 }, { m: 'si', T: 300 }, { m: 'si', T: 400 }],
          y: `k<sub>B</sub>T: 0,022 · 0,026 · 0,034 eV<br>Bağıl taşıyıcı: 3,9 · 10⁻¹² · 3,9 · 10⁻¹⁰ · 1,4 · 10⁻⁷ → <b>M > L > K</b> (sıcaklık artınca iletkenlik artar)`, n: ['Metallerde ise tersi olur: sıcaklık artınca direnç artar.'] },
        { ad: 'LED renkleri', L: [{ m: 'gaas', T: 300 }, { m: 'gap', T: 300 }, { m: 'gan', T: 300 }],
          y: `λ = ${F('1240', 'E<sub>g</sub>')}: 873 nm (kızılötesi, kumanda) · 549 nm (yeşil) · 365 nm (morötesi)<br>→ <b>λ<sub>K</sub> > λ<sub>L</sub> > λ<sub>M</sub></b>`, n: ['Mavi LED (GaN tabanlı) beyaz LED aydınlatmayı mümkün kıldı (2014 Nobel).'] }],
      kur(g) { adKur('UNI10'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); kutu(t, 1.4, .05, .7, 0x4b5563, 0, .025, 0);
          const db = kutu(t, 1.2, .5, .4, 0x1d4ed8, 0, .3, 0); const ib = kutu(t, 1.2, .5, .4, 0xbfdbfe, 0, 1, 0); ib.material.transparent = true; ib.material.opacity = .6;
          const el = []; for (let j = 0; j < 12; j++) { el.push(FZ.top(t, .045, 0x1d4ed8, 0, 0, 0, { edge: false })); }
          const hol = []; for (let j = 0; j < 12; j++) { const h = new THREE.Mesh(new THREE.TorusGeometry(.04, .012, 6, 14), new THREE.MeshBasicMaterial({ color: 0xffffff })); t.add(h); hol.push(h); }
          const fo = serit(t, 0xf59e0b, 60, .03);
          o.S.push({ t, db, ib, el, hol, fo }); [['g', '#a16207'], ['l', '#7c3aed']].forEach(([q, c]) => etiket('UNI10' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => .7), 1.2);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], yD = .55, yI = yD + Math.max(-.2, H.Eg * BY);   // değerlik bandı üstü, iletim bandı altı
          n.t.position.set(X, 0, 0); n.db.position.y = yD - .25; n.ib.position.y = yI + .25; n.ib.material.opacity = H.Eg ? .6 : .35;
          const met = !H.Eg; n.el.forEach((e, j) => { const yuk = met ? j < 8 : j < H.say; e.visible = yuk; if (!yuk) return; const x = -.5 + ((j * .37 + S.t * .1 * (met ? 2 : 1)) % 1); e.position.set(x, (met ? yI + .05 + (j % 3) * .06 : yI + .08) , .22); });
          n.hol.forEach((h, j) => { h.visible = !met && j < H.say; if (!h.visible) return; h.position.set(-.5 + ((j * .37 + .2) % 1), yD - .06, .22); });
          if (H.Eg && v === L[i]) { const fp = [], xx = .75; for (let j = 0; j < 60; j++) { const u = j / 59; fp.push(V3(xx + u * .5, (yD + yI) / 2 + .05 * Math.sin(u * 22 - S.t * 6), .1)); } seritYap(n.fo, fp); n.fo.material.color.copy(dalgaRengi(H.l)); } else n.fo.visible = false;
          YP.tag(S, 'UNI10g' + i, H.Eg ? `${S._kisa ? '' : 'E<sub>g</sub> = '}${fs(H.Eg, 2)} eV<br>${S._kisa ? '' : 'λ = '}${fs(H.l, 0)} nm` : (S._kisa ? 'metal' : 'yasak bant yok'), V3(X, 0, .4), 0, H.Eg ? 30 : 20);
          adYaz('UNI10', i, ad[i], S._kisa || ad[i].length === 1 ? MAD[v.m][0] : MAD[v.m][0], V3(X, yI + .6, 0), -26); });
        return { w: D.w + 1, h: 2.6 }; } }); }
})();
