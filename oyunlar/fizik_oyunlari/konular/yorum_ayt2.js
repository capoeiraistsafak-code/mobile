/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// AYT · SİSTEMİ YORUMLA (2. bölüm: ağırlık merkezi – çembersel hareket). Motor: konular/yorum_motor.js, yardımcılar: konular/yorum_ayt.js
(function () {
  const { V3, kutu, silindir, ok, etiket, THREE, F } = FZ, YP = FZ.YP, fs = YP.fs, fb = YP.fb;
  const { et, adYaz, adKur, kenar, ip, ipYap, hayalet, FM_, G_, ayrinti, yorumKonu } = YP.yard;
  const RAD = Math.PI / 180, K9 = 9e9;
  const renkQ = q => q > 0 ? 0xdc2626 : q < 0 ? 0x1d4ed8 : 0xb8c0cc;
  const qYaz = q => `${q > 0 ? '+' : ''}${fs(q)} μC`;
  const zDiz = (i, n, ara) => (i - (n - 1) / 2) * ara;   // derinlikte paralel şeritler

  // =====================================================================
  // 9) KÜTLE VE AĞIRLIK MERKEZİ — ipe asılı çubuk (uçlarında ağırlıklar)
  // =====================================================================
  { const g0 = 10, LC = 2, S1 = 1.3;   // çubuk 2 m; 1 m = 1,3 birim
    const hes = v => { const M = v.m1 + v.mr + v.m2, x = (v.m1 * 0 + v.mr * LC / 2 + v.m2 * LC) / M; return { M, x, T: M * g0, G1: v.m1 * g0, Gr: v.mr * g0, G2: v.m2 * g0 }; };
    yorumKonu({ sinav: 'AYT', konu: 'Kütle ve Ağırlık Merkezi', kod: 'AYT9', icon: '🎯', baslik: 'Ağırlık merkezinin yeri',
      gorev: 'Çubuğun ve uçlarına asılan cisimlerin kütlelerini değiştir; ağırlık merkezinin yerini gözle. Çubuk ağırlık merkezinden asılınca yatay dengede kalır.',
      v0: { m1: 2, mr: 2, m2: 2 }, data: [['g', '10 m/s²'], ['Çubuk boyu', '2 m (türdeş)']],
      ibre: [{ k: 'm1', ad: 'Sol uçtaki (m₁)', min: 0, max: 6, adim: .5, yaz: v => `${fs(v)} kg`, tb: 'm₁ (kg)' },
        { k: 'mr', ad: 'Çubuk (m<sub>ç</sub>)', min: .5, max: 4, adim: .5, yaz: v => `${fs(v)} kg`, tb: 'm<sub>ç</sub> (kg)' },
        { k: 'm2', ad: 'Sağ uçtaki (m₂)', min: 0, max: 6, adim: .5, yaz: v => `${fs(v)} kg`, tb: 'm₂ (kg)' }],
      hesap: hes,
      kartlar: (v, H) => [['Ağırlık merkezi', `${fs(H.x, 2)} m`, 'sol uçtan uzaklık', 'p'], ['Toplam kütle', `${fs(H.M)} kg`, 'm₁ + m<sub>ç</sub> + m₂'], ['İpteki gerilme', `${fs(H.T)} N`, 'T = toplam ağırlık', 'g'],
        ['Çubuğun ortasına göre', `${fs(Math.abs(H.x - 1), 2)} m`, H.x > 1.001 ? 'sağa kaymış' : H.x < .999 ? 'sola kaymış' : 'tam ortada'], ['Sol ağırlık', `${fs(H.G1)} N`, 'uçta'], ['Sağ ağırlık', `${fs(H.G2)} N`, 'uçta']],
      izle: [['x', 'ağırlık merkezinin sol uca uzaklığı'], ['T', 'ip gerilmesi']],
      cubuk: ['ağırlık merkezi', H => H.x, x => `${fs(x, 2)} m`],
      bilgiEk: k => k === 'mr' ? 'Türdeş çubuğun ağırlığı ortasından etki eder; çubuk ağırlaştıkça ağırlık merkezi ortaya yaklaşır.' : 'Ağırlık merkezi ağır olan tarafa kayar.',
      form: (v, H) => `${FM_(`x<sub>AM</sub> = ${F('m₁ · x₁ + m<sub>ç</sub> · x<sub>ç</sub> + m₂ · x₂', 'm₁ + m<sub>ç</sub> + m₂')}`)}<br>x<sub>AM</sub> = ${F(`${fs(v.m1)} · 0 + ${fs(v.mr)} · 1 + ${fs(v.m2)} · 2`, fs(H.M))} = ${G_(`${fs(H.x, 2)} m`)}<br><b>2. YOL</b> (tork) ipe göre torklar eşit: ${FM_('m₁ · g · x = m<sub>ç</sub> · g · (1 − x) + m₂ · g · (2 − x)')}`,
      notlar: ['<b>Ağırlık merkezi</b>, cismin bütün ağırlığının etki ettiği kabul edilen noktadır. Türdeş çubuğunki tam ortasıdır.', 'Cisim ağırlık merkezinden asılırsa her konumda dengede kalır: ipe göre torkların toplamı sıfırdır.', 'İpteki gerilme yukarı, ağırlıklar aşağıdır; dengede T = toplam ağırlık.', 'Ağırlık merkezi cismin dışında da olabilir (halka, bumerang).'],
      sistemler: [
        { ad: 'Sağ uçtaki kütle artıyor', L: [{ m1: 2, mr: 2, m2: 0 }, { m1: 2, mr: 2, m2: 2 }, { m1: 2, mr: 2, m2: 6 }],
          y: `K: x = ${F('2 · 0 + 2 · 1 + 0', '4')} = 0,5 m · L: ${F('2 + 4', '6')} = 1 m (ortada) · M: ${F('2 + 12', '10')} = 1,4 m<br>→ <b>Asma noktası sağa kayar: x<sub>K</sub> < x<sub>L</sub> < x<sub>M</sub></b> · ip gerilmeleri: 40 N, 60 N, 100 N`, n: ['Kütle eklenen taraf ağırlık merkezini kendine çeker.'] },
        { ad: 'Hafif çubuk', L: [{ m1: 3, mr: .5, m2: 1 }, { m1: 1, mr: .5, m2: 1 }, { m1: 1, mr: .5, m2: 3 }],
          y: `K: ${F('0,5 · 1 + 1 · 2', '4,5')} ≈ 0,56 m · L: ${F('0,5 + 2', '2,5')} = 1 m · M: ${F('0,5 + 6', '4,5')} ≈ 1,44 m<br>K ile M ayna görüntüsüdür: ağırlık merkezleri ortaya eşit uzaklıktadır (0,44 m).`, n: ['Simetrik dağılımda ağırlık merkezi simetri eksenindedir.'] },
        { ad: 'Ağır çubuk, küçük ek kütle', L: [{ m1: 0, mr: 4, m2: 0 }, { m1: 1, mr: 4, m2: 0 }, { m1: 0, mr: 4, m2: 1 }],
          y: `K: yalnız çubuk → x = 1 m · L: ${F('4 · 1', '5')} = 0,8 m · M: ${F('4 · 1 + 1 · 2', '5')} = 1,2 m<br>→ Ağır çubukta 1 kg\'lık ek kütle ağırlık merkezini yalnız 0,2 m kaydırır.`, n: ['Ek kütle toplam kütleye göre küçükse kayma da küçüktür.'] }],
      kur(g) { adKur('AYT9'); const o = { S: [] }, tah = FZ.dokuMat('tahta');
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); const W = LC * S1;
          kutu(t, W + .6, .08, .5, 0x374151, 0, .04, 0); [-1, 1].forEach(sx => kutu(t, .07, 2.9, .07, 0x6b7280, sx * (W / 2 + .2), 1.45, 0, { edge: false })); kutu(t, W + .5, .08, .1, 0x6b7280, 0, 2.9, 0, { edge: false });
          const c = new THREE.Mesh(new THREE.BoxGeometry(W, .08, .12), tah); c.castShadow = true; c.position.y = 1.9; t.add(c);
          const w1 = FZ.agirlik(t, 0xc9a227, .5, .17), w2 = FZ.agirlik(t, 0x4b5563, .5, .17), ia = ip(t), i1 = ip(t), i2 = ip(t), am = silindir(t, .06, .06, .14, 0xfacc15, 0, 1.9, 0, { edge: false }); am.rotation.x = Math.PI / 2;
          o.S.push({ t, c, w1, w2, ia, i1, i2, am, oT: ok(0x16a34a, 'AYT9T' + i), oG1: ok(0xdc2626, 'AYT9a' + i), oGr: ok(0xdc2626, 'AYT9c' + i), oG2: ok(0xdc2626, 'AYT9b' + i) });
          [['T', '#15803d'], ['a', '#dc2626'], ['b', '#dc2626'], ['c', '#dc2626'], ['x', '#a16207']].forEach(([q, cc]) => etiket('AYT9' + q + i, '', cc)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const W = LC * S1, D = YP.diz(L.map(() => W / 2 + .4), .6), kF = .8 / Math.max(...Hs.map(H => H.T), 1);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], ax = -W / 2 + H.x * S1, Y = 1.9;
          n.t.position.set(X, 0, 0); ipYap(n.ia, [V3(ax, 2.86, 0), V3(ax, Y + .04, 0)]); n.am.position.x = ax;
          [[n.w1, n.i1, -W / 2, v.m1], [n.w2, n.i2, W / 2, v.m2]].forEach(([w, l, x, m]) => { w.visible = l.visible = m > 0; if (m <= 0) return; const sk = .6 + .1 * m; w.scale.setScalar(sk); w.position.set(x, Y - .35 - .5 * sk, 0); ipYap(l, [V3(x, Y - .04, 0), V3(x, Y - .35, 0)]); });
          const z = .2; YP.ok(S, n.oT, V3(X + ax, Y + .04, z), V3(0, 1, 0), kF * H.T);
          if (v.m1 > 0) YP.ok(S, n.oG1, V3(X - W / 2, Y - .4, z + .1), V3(0, -1, 0), kF * H.G1); if (v.m2 > 0) YP.ok(S, n.oG2, V3(X + W / 2, Y - .4, z + .1), V3(0, -1, 0), kF * H.G2);
          YP.ok(S, n.oGr, V3(X, Y, z), V3(0, -1, 0), kF * H.Gr);
          YP.tag(S, 'AYT9T' + i, et(S, 'T', `${fs(H.T)} N`), V3(X + ax, Y + kF * H.T, z), 40, 0);
          if (ayrinti(S, L, i)) { if (v.m1 > 0) YP.tag(S, 'AYT9a' + i, `${fs(H.G1)} N`, V3(X - W / 2, Y - .4 - kF * H.G1, z), -34, 0); if (v.m2 > 0) YP.tag(S, 'AYT9b' + i, `${fs(H.G2)} N`, V3(X + W / 2, Y - .4 - kF * H.G2, z), 34, 0); YP.tag(S, 'AYT9c' + i, `G<sub>ç</sub> = ${fs(H.Gr)} N`, V3(X, Y - kF * H.Gr, z), 0, 16); }
          YP.tag(S, 'AYT9x' + i, et(S, 'x', `${fs(H.x, 2)} m`), V3(X + ax, Y - .1, 0), 0, 30);
          adYaz('AYT9', i, ad[i], '', V3(X, 2.95, 0), -30); });
        return { w: D.w, h: 3 }; } }); }

  // =====================================================================
  // 10) BASİT MAKİNELER — eğik düzlem (sürtünmesiz): kasayı sabit hızla itmek
  // =====================================================================
  { const g0 = 10, SC = .7;
    const hes = v => { const G = v.m * g0, si = v.h / v.L, co = Math.sqrt(1 - si * si); return { G, F: G * si, N: G * co, W: G * v.h, KK: v.L / v.h, al: Math.asin(si) / RAD }; };
    yorumKonu({ sinav: 'AYT', konu: 'Basit Makineler', kod: 'AYT10', icon: '🛷', baslik: 'Eğik düzlemde kuvvet ve iş',
      gorev: 'Kasanın kütlesini, eğik düzlemin yüksekliğini ve uzunluğunu değiştir; kasayı eğik düzleme paralel kuvvetle sabit hızla çıkarmak için gereken kuvveti ve yapılan işi gözle (sürtünme yok).',
      v0: { m: 50, h: 1, L: 4 }, data: [['g', '10 m/s²']], yukari: .35,
      ibre: [{ k: 'm', ad: 'Kütle (m)', min: 10, max: 100, adim: 5, yaz: v => `${fs(v)} kg`, tb: 'm (kg)' },
        { k: 'h', ad: 'Yükseklik (h)', min: .5, max: 2, adim: .25, yaz: v => `${fs(v)} m`, tb: 'h (m)' },
        { k: 'L', ad: 'Eğik düzlem boyu (L)', min: 2, max: 6, adim: .5, yaz: v => `${fs(v)} m`, tb: 'L (m)' }],
      hesap: hes,
      kartlar: (v, H) => [['Gereken kuvvet (F)', `${fs(H.F, 1)} N`, 'F = G · h ÷ L', 'p'], ['Ağırlık (G)', `${fs(H.G)} N`, 'G = m · g', 'g'], ['Kuvvet kazancı', `${fs(H.KK, 2)}`, 'G ÷ F = L ÷ h'],
        ['Yapılan iş', `${fs(H.W)} J`, 'F · L = G · h (değişmez)'], ['Tepki (N)', `${fs(H.N, 1)} N`, 'yüzeye dik'], ['Eğim açısı', `${fs(H.al, 1)}°`, 'sin α = h ÷ L']],
      izle: [['F', 'gereken kuvvet'], ['W', 'yapılan iş']],
      cubuk: ['gereken kuvvet', H => H.F, x => `${fs(x, 1)} N`],
      bilgiEk: k => k === 'L' ? 'Düzlem uzadıkça kuvvet azalır ama yol uzar: iş (G · h) değişmez. Basit makineler işten kazanç sağlamaz.' : '',
      form: (v, H) => `${FM_('F · L = G · h')} → ${FM_(`F = G · ${F('h', 'L')}`)}<br>F = ${fs(H.G)} · ${F(fs(v.h), fs(v.L))} = ${G_(`${fs(H.F, 1)} N`)} · W = F · L = ${fs(H.F, 1)} · ${fs(v.L)} = ${G_(`${fs(H.W)} J`)}<br><b>2. YOL</b> ${FM_('F = G · sin α')} (sabit hızla çıkarken net kuvvet sıfır)`,
      notlar: ['Kasa sabit hızla çıkarılırken net kuvvet sıfırdır: F, ağırlığın eğik düzleme paralel bileşenini (G · sin α) dengeler.', 'Tepki kuvveti N <b>yüzeye diktir</b>, düşey değildir; büyüklüğü G · cos α\'dır (G\'den küçük).', '<b>Basit makineler kuvvetten kazandırır, işten kazandırmaz:</b> F · L = G · h.', 'Kuvvet kazancı = L ÷ h (sürtünmesiz).'],
      sistemler: [
        { ad: 'Aynı yükseklik, farklı boy', L: [{ m: 50, h: 1, L: 2 }, { m: 50, h: 1, L: 4 }, { m: 50, h: 1, L: 5 }],
          y: `G = 500 N, h = 1 m → F = ${F('500 · 1', 'L')}: 250 N, 125 N, 100 N → <b>F<sub>K</sub> > F<sub>L</sub> > F<sub>M</sub></b><br>İş: hepsinde G · h = 500 J → <b>W<sub>K</sub> = W<sub>L</sub> = W<sub>M</sub></b>`, n: ['Uzun düzlem kuvvetten kazandırır, yoldan kaybettirir.'] },
        { ad: 'Aynı boy', L: [{ m: 40, h: 1, L: 4 }, { m: 40, h: 2, L: 4 }, { m: 80, h: 1, L: 4 }],
          y: `K: F = 400 · ${F('1', '4')} = 100 N · L: 400 · ${F('2', '4')} = 200 N · M: 800 · ${F('1', '4')} = 200 N<br>→ <b>F<sub>L</sub> = F<sub>M</sub> > F<sub>K</sub></b>, işler: 400 J, 800 J, 800 J`, n: ['Yükseklik ya da yük 2 katına çıkınca kuvvet ve iş 2 katına çıkar.'] },
        { ad: 'Aynı kuvvet', L: [{ m: 60, h: 1, L: 3 }, { m: 80, h: 1.5, L: 6 }, { m: 40, h: 2, L: 4 }],
          y: `K: 600 · ${F('1', '3')} = 200 N · L: 800 · ${F('1,5', '6')} = 200 N · M: 400 · ${F('2', '4')} = 200 N → <b>F<sub>K</sub> = F<sub>L</sub> = F<sub>M</sub></b><br>İş: K: 600 J · L: 1200 J · M: 800 J → <b>W<sub>L</sub> > W<sub>M</sub> > W<sub>K</sub></b>`, n: ['Aynı kuvvetle daha uzun yol boyunca itmek daha çok iş demektir.'] }],
      kur(g) { adKur('AYT10'); const o = { S: [] }, tah = FZ.dokuMat('tahta');
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const kama = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ color: 0x94a3b8 })); kama.castShadow = true; t.add(kama);
          const k = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), tah); k.castShadow = true; kenar(k, 0x5b3a1e); t.add(k);
          o.S.push({ t, kama, k, oF: ok(0x2563eb, 'AYT10F' + i), oG: ok(0xdc2626, 'AYT10G' + i), oN: ok(0x16a34a, 'AYT10N' + i), key: '' });
          [['F', '#2563eb'], ['G', '#dc2626'], ['N', '#15803d']].forEach(([q, c]) => etiket('AYT10' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const n0 = L.length, bM = Math.max(...L.map(v => Math.sqrt(v.L * v.L - v.h * v.h))) * SC, kF = .9 / Math.max(...Hs.map(H => H.G), 1);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], Z = zDiz(i, n0, 1.9), b = Math.sqrt(v.L * v.L - v.h * v.h) * SC, h = v.h * SC, X0 = -bM / 2;
          n.t.position.set(X0, 0, Z); const key = b + '|' + h;
          if (n.key !== key) { n.key = key; const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(b, 0); sh.lineTo(b, h); sh.closePath(); n.kama.geometry.dispose(); n.kama.geometry = new THREE.ExtrudeGeometry(sh, { depth: .9, bevelEnabled: false }); n.kama.geometry.translate(0, 0, -.45); }
          const al = Math.atan2(h, b), e = V3(Math.cos(al), Math.sin(al), 0), nn = V3(-Math.sin(al), Math.cos(al), 0), a = .3 + .003 * v.m, P = e.clone().multiplyScalar(Math.hypot(b, h) * .5).addScaledVector(nn, a / 2);
          n.k.scale.setScalar(a); n.k.rotation.z = al; n.k.position.copy(P);
          const Pw = P.clone().add(n.t.position), Cw = Pw.clone(); Cw.z += .5; const alt = Pw.clone().addScaledVector(nn, -a / 2); alt.z += .5;
          if (ayrinti(S, L, i)) { YP.ok(S, n.oG, Cw, V3(0, -1, 0), kF * H.G); YP.ok(S, n.oN, alt, nn, kF * H.N); } YP.ok(S, n.oF, Pw.clone().addScaledVector(e, -a / 2 - kF * H.F).setZ(Z + .5), e, kF * H.F);
          YP.tag(S, 'AYT10F' + i, et(S, 'F', `${fs(H.F, 1)} N`), Pw.clone().addScaledVector(e, -a / 2 - kF * H.F * .5).setZ(Z + .5), -10, 22);
          if (ayrinti(S, L, i)) { YP.tag(S, 'AYT10G' + i, `G = ${fs(H.G)} N`, Cw.clone().add(V3(0, -kF * H.G, 0)), 30, 10); YP.tag(S, 'AYT10N' + i, `N = ${fs(H.N, 1)} N`, alt.clone().addScaledVector(nn, kF * H.N), -20, -14); }
          adYaz('AYT10', i, ad[i], '', V3(X0 - .5, .3, Z), 0); });
        return { w: bM + 1.6, h: Math.max(...L.map(v => v.h)) * SC + 1 + n0 * .6 }; } }); }

  // ---------- iki yüklü küre (yalıtkan ayaklı) — elektrik alan ve potansiyel ----------
  const SQ = .04;   // 1 cm = 0,04 birim
  const kureKur = (kod, i, g) => { const t = new THREE.Group(); g.add(t); const ay = [FZ.yalitkanAyak(t, 0, 1), FZ.yalitkanAyak(t, 0, 1)];
    const kr = [FZ.metalTop(t, .26, 0, 1.3, 0, 0xdc2626), FZ.metalTop(t, .26, 0, 1.3, 0, 0x1d4ed8)]; kr.forEach(k => k.material.emissive = new THREE.Color());
    const P = FZ.top(t, .06, 0x111827, 0, 1.3, 0, { edge: false }); return { t, ay, kr, P }; };
  const kureCiz = (n, v, X, Z = 0) => { const dd = v.d * SQ; n.t.position.set(X, 0, Z); const xs = [-dd / 2, dd / 2]; n.ay.forEach((a, j) => a.position.x = xs[j]);
    n.kr.forEach((k, j) => { const q = j ? v.q2 : v.q1; k.position.x = xs[j]; k.material.color.setHex(renkQ(q)); k.material.emissive.setHex(q > 0 ? 0x3a0505 : q < 0 ? 0x050a3a : 0); }); return xs; };

  // =====================================================================
  // 11) ELEKTRİKSEL KUVVET VE ALAN — iki yükün orta noktadaki alanı
  // =====================================================================
  { const hes = v => { const r = v.d / 200, E1 = K9 * v.q1 * 1e-6 / (r * r), E2 = -K9 * v.q2 * 1e-6 / (r * r); return { r, E1, E2, E: E1 + E2, F1: K9 * Math.abs(v.q1 * v.q2) * 1e-12 / (4 * r * r) }; };
    yorumKonu({ sinav: 'AYT', konu: 'Elektriksel Kuvvet ve Alan', kod: 'AYT11', icon: '🧲', baslik: 'İki yükün orta noktadaki elektrik alanı',
      gorev: 'Kürelerin yüklerini ve aralarındaki uzaklığı değiştir; tam ortadaki P noktasında her yükün oluşturduğu alanı ve bileşke alanı gözle.',
      v0: { q1: 2, q2: -2, d: 60 }, data: [['k', '9 · 10⁹ N·m²/C²']],
      ibre: [{ k: 'q1', ad: 'Sol yük (q₁)', min: -6, max: 6, adim: 1, yaz: qYaz, tb: 'q₁' }, { k: 'q2', ad: 'Sağ yük (q₂)', min: -6, max: 6, adim: 1, yaz: qYaz, tb: 'q₂' },
        { k: 'd', ad: 'Uzaklık (d)', min: 30, max: 120, adim: 10, yaz: v => `${fs(v)} cm`, tb: 'd (cm)' }],
      hesap: hes,
      kartlar: (v, H) => [['Bileşke alan (P)', `${fb(Math.abs(H.E))} N/C`, H.E > 0 ? 'sağa (q₂\'ye doğru)' : H.E < 0 ? 'sola (q₁\'e doğru)' : 'sıfır', 'p'], ['q₁\'in alanı', `${fb(Math.abs(H.E1))} N/C`, H.E1 > 0 ? 'sağa' : H.E1 < 0 ? 'sola' : '—'], ['q₂\'nin alanı', `${fb(Math.abs(H.E2))} N/C`, H.E2 > 0 ? 'sağa' : H.E2 < 0 ? 'sola' : '—'],
        ['P\'nin yüklere uzaklığı', `${fs(H.r, 2)} m`, 'r = d ÷ 2'], ['Yükler arası kuvvet', `${fb(H.F1)} N`, 'F = k · |q₁ · q₂| ÷ d²'], ['P\'ye konan +1 μC\'a kuvvet', `${fb(Math.abs(H.E) * 1e-6)} N`, 'F = q · E', 'g']],
      izle: [['E', 'bileşke alan']],
      cubuk: ['bileşke alan', H => Math.abs(H.E), x => `${fb(x)} N/C`],
      bilgiEk: (k, v, H) => v.q1 === v.q2 && v.q1 !== 0 ? 'Eşit ve aynı işaretli yüklerin tam ortasında alanlar birbirini yok eder: E = 0.' : '',
      form: (v, H) => `${FM_(`E = k · ${F('q', 'r²')}`)} &nbsp; (+) yükün alanı yükten <b>dışarı</b>, (−) yükün alanı yüke <b>doğru</b><br>E₁ = 9 · 10⁹ · ${F(`${fs(Math.abs(v.q1))} · 10⁻⁶`, `${fs(H.r, 2)}²`)} = ${fb(Math.abs(H.E1))} N/C · E₂ = ${fb(Math.abs(H.E2))} N/C<br>Bileşke (vektörel): ${G_(`${fb(Math.abs(H.E))} N/C`)} ${H.E > 0 ? 'sağa' : H.E < 0 ? 'sola' : ''}`,
      notlar: ['Elektrik alan, o noktaya konan <b>pozitif</b> deneme yüküne etki eden birim yük başına kuvvettir: (+) yükten dışarı, (−) yüke doğru yönelir.', 'Bileşke alan <b>vektörel</b> toplanır: aynı yönlü alanlar toplanır, zıt yönlüler çıkarılır.', 'Zıt işaretli iki yükün arasında alanlar aynı yönlüdür (hep (−) yüke doğru): toplanır.', 'Alan, P\'ye konan yükten bağımsızdır; yalnız kaynak yüklere ve uzaklığa bağlıdır.'],
      sistemler: [
        { ad: 'Yük işaretleri', L: [{ q1: 2, q2: 2, d: 60 }, { q1: 2, q2: -2, d: 60 }, { q1: 4, q2: 2, d: 60 }],
          y: `r = 0,3 m → 2 μC\'un alanı ${F('9 · 10⁹ · 2 · 10⁻⁶', '0,09')} = 2 · 10⁵ N/C.<br>K: zıt yönlü, eşit → <b>E = 0</b> · L: ikisi de sağa → <b>4 · 10⁵ N/C</b> · M: 4 · 10⁵ sağa, 2 · 10⁵ sola → <b>2 · 10⁵ N/C sağa</b><br>→ <b>E<sub>L</sub> > E<sub>M</sub> > E<sub>K</sub> = 0</b>`, n: ['Alanın yönünü çizerken P\'ye (+) bir deneme yükü koyduğunuzu düşünün.'] },
        { ad: 'Uzaklık değişiyor', L: [{ q1: 3, q2: -3, d: 30 }, { q1: 3, q2: -3, d: 60 }, { q1: 3, q2: -3, d: 90 }],
          y: `Her yükün alanı ${F('k · q', 'r²')}, ikisi aynı yönde: K: 2,4 · 10⁶ · L: 6 · 10⁵ · M: ≈ 2,67 · 10⁵ N/C<br>→ <b>E<sub>K</sub> : E<sub>L</sub> : E<sub>M</sub> = 9 : 2,25 : 1</b> (uzaklık 2 katına çıkınca alan 4\'te 1\'ine iner)`, n: ['Alan uzaklığın karesiyle ters orantılıdır.'] },
        { ad: 'Yönler', L: [{ q1: -2, q2: 2, d: 60 }, { q1: -2, q2: -2, d: 60 }, { q1: 2, q2: 0, d: 60 }],
          y: `K: iki alan da sola (q₁\'e doğru) → <b>4 · 10⁵ N/C sola</b> · L: eşit ve zıt → <b>E = 0</b> · M: yalnız q₁ → <b>2 · 10⁵ N/C sağa</b>`, n: ['Yüksüz küre (q₂ = 0) alan oluşturmaz.'] }],
      kur(g) { adKur('AYT11'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const n = kureKur('AYT11', i, g); n.o1 = ok(0xf97316, 'AYT11a' + i); n.o2 = ok(0x0ea5e9, 'AYT11b' + i); n.oE = ok(0x7c3aed, 'AYT11E' + i); o.S.push(n);
          [['q', '#dc2626'], ['r', '#1d4ed8'], ['a', '#c2410c'], ['b', '#0369a1'], ['E', '#7c3aed'], ['P', '#111827']].forEach(([q, c]) => etiket('AYT11' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(v => v.d * SQ / 2 + .45), .8), eM = Math.max(...Hs.map(H => Math.max(Math.abs(H.E1), Math.abs(H.E2), Math.abs(H.E))), 1), k = Math.min(1.1 / eM, ...L.map((v, i) => (v.d * SQ / 2 - .33) / Math.max(Math.abs(Hs[i].E1), Math.abs(Hs[i].E2), Math.abs(Hs[i].E), 1)));
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i]; const xs = kureCiz(n, v, X);
          const P = V3(X, 1.3, 0), Pu = V3(X, 1.3, .25);
          if (Math.abs(H.E1) > 1e-9) YP.ok(S, n.o1, P.clone().setY(1.72), V3(Math.sign(H.E1), 0, 0), k * Math.abs(H.E1)); if (Math.abs(H.E2) > 1e-9) YP.ok(S, n.o2, P.clone().setY(1.52), V3(Math.sign(H.E2), 0, 0), k * Math.abs(H.E2));
          if (Math.abs(H.E) > 1e-9) YP.ok(S, n.oE, Pu, V3(Math.sign(H.E), 0, 0), k * Math.abs(H.E));
          YP.tag(S, 'AYT11P' + i, 'P', P, 0, 26, true);
          if (ayrinti(S, L, i)) { if (H.E1) YP.tag(S, 'AYT11a' + i, `E₁`, P.clone().setY(1.72).add(V3(Math.sign(H.E1) * k * Math.abs(H.E1), 0, 0)), 14 * Math.sign(H.E1), -10); if (H.E2) YP.tag(S, 'AYT11b' + i, `E₂`, P.clone().setY(1.52).add(V3(Math.sign(H.E2) * k * Math.abs(H.E2), 0, 0)), 16 * Math.sign(H.E2), 0); }
          YP.tag(S, 'AYT11E' + i, et(S, 'E', `${fb(Math.abs(H.E))} N/C`), V3(X, .5, 0), 0, 24);
          if (!S._kisa) { FZ.setTag('AYT11q' + i, qYaz(v.q1)); FZ.show('AYT11q' + i, V3(X + xs[0], 1.3, 0), 1, 0, 40); FZ.setTag('AYT11r' + i, qYaz(v.q2)); FZ.show('AYT11r' + i, V3(X + xs[1], 1.3, 0), 1, 0, 40); }
          adYaz('AYT11', i, ad[i], '', V3(X, 2, 0), -30); });
        return { w: D.w, h: 2.1 }; } }); }

  // =====================================================================
  // 12) ELEKTRİKSEL POTANSİYEL — iki yükün orta noktadaki potansiyeli ve sistemin potansiyel enerjisi
  // =====================================================================
  { const hes = v => { const r = v.d / 200, V1 = K9 * v.q1 * 1e-6 / r, V2 = K9 * v.q2 * 1e-6 / r, E = K9 * (v.q1 - v.q2) * 1e-6 / (r * r); return { r, V1, V2, V: V1 + V2, E, U: K9 * v.q1 * v.q2 * 1e-12 / (v.d / 100), W: (V1 + V2) * 1e-6 }; };
    yorumKonu({ sinav: 'AYT', konu: 'Elektriksel Potansiyel', kod: 'AYT12', icon: '🔋', baslik: 'Potansiyel ve potansiyel enerji',
      gorev: 'Kürelerin yüklerini ve aralarındaki uzaklığı değiştir; ortadaki P noktasının potansiyelini, alanını ve iki yükün potansiyel enerjisini gözle.',
      v0: { q1: 2, q2: 2, d: 60 }, data: [['k', '9 · 10⁹ N·m²/C²']],
      ibre: [{ k: 'q1', ad: 'Sol yük (q₁)', min: -6, max: 6, adim: 1, yaz: qYaz, tb: 'q₁' }, { k: 'q2', ad: 'Sağ yük (q₂)', min: -6, max: 6, adim: 1, yaz: qYaz, tb: 'q₂' },
        { k: 'd', ad: 'Uzaklık (d)', min: 30, max: 120, adim: 10, yaz: v => `${fs(v)} cm`, tb: 'd (cm)' }],
      hesap: hes,
      kartlar: (v, H) => [['P\'nin potansiyeli', `${fb(H.V)} V`, 'skaler toplam: V₁ + V₂', 'p'], ['V₁ · V₂', `${fb(H.V1)} V · ${fb(H.V2)} V`, 'işaretiyle'], ['P\'deki alan', `${fb(Math.abs(H.E))} N/C`, 'vektörel toplam'],
        ['Potansiyel enerji (U)', `${fb(H.U)} J`, 'U = k · q₁ · q₂ ÷ d', 'g'], ['+1 μC\'u sonsuzdan P\'ye getirme işi', `${fb(H.W)} J`, 'W = q · V'], ['Uzaklık (r)', `${fs(H.r, 2)} m`, 'P\'nin her yüke uzaklığı']],
      izle: [['V', 'potansiyel'], ['U', 'potansiyel enerji']],
      cubuk: ['|potansiyel|', H => Math.abs(H.V), x => `${fb(x)} V`],
      bilgiEk: (k, v, H) => Math.abs(H.V) < 1e-6 && Math.abs(H.E) > 1e-6 ? 'Potansiyel sıfır ama alan sıfır değil: potansiyel skaler, alan vektörel toplanır.' : Math.abs(H.E) < 1e-6 && Math.abs(H.V) > 1e-6 ? 'Alan sıfır ama potansiyel sıfır değil.' : '',
      form: (v, H) => `${FM_(`V = k · ${F('q', 'r')}`)} (işaretiyle, skaler) &nbsp; ${FM_(`U = k · ${F('q₁ · q₂', 'd')}`)} &nbsp; ${FM_('W = q · V')}<br>V = 9 · 10⁹ · ${F(`(${fs(v.q1)} + ${fs(v.q2)}) · 10⁻⁶`, fs(H.r, 2))} = ${G_(`${fb(H.V)} V`)} · U = ${G_(`${fb(H.U)} J`)}`,
      notlar: ['<b>Potansiyel skalerdir:</b> yüklerin işaretleriyle toplanır; yön yoktur.', '<b>Alan vektöreldir:</b> eşit ve aynı işaretli iki yükün ortasında alan sıfırdır ama potansiyel sıfır değildir. Eşit ve zıt işaretlilerde tersi olur.', 'U > 0: yükler birbirini iter (aynı işaret); U < 0: çeker (zıt işaret).', 'Potansiyel uzaklıkla (1 ÷ r), alan uzaklığın karesiyle (1 ÷ r²) azalır.'],
      sistemler: [
        { ad: 'Potansiyel – alan farkı', L: [{ q1: 2, q2: 2, d: 60 }, { q1: 2, q2: -2, d: 60 }, { q1: 2, q2: 0, d: 60 }],
          y: `2 μC\'un P\'deki potansiyeli ${F('9 · 10⁹ · 2 · 10⁻⁶', '0,3')} = 6 · 10⁴ V.<br>K: V = 1,2 · 10⁵ V, <b>E = 0</b> · L: <b>V = 0</b>, E = 4 · 10⁵ N/C · M: V = 6 · 10⁴ V, E = 2 · 10⁵ N/C`, n: ['K\'de alan sıfırken potansiyel en büyük; L\'de potansiyel sıfırken alan en büyük.'] },
        { ad: 'Uzaklık değişiyor', L: [{ q1: 3, q2: 3, d: 30 }, { q1: 3, q2: 3, d: 60 }, { q1: 3, q2: 3, d: 90 }],
          y: `V = 2 · ${F('k · q', 'r')}: K: 3,6 · 10⁵ V · L: 1,8 · 10⁵ V · M: 1,2 · 10⁵ V → <b>V<sub>K</sub> : V<sub>L</sub> : V<sub>M</sub> = 3 : 1,5 : 1</b><br>U: 0,27 J · 0,135 J · 0,09 J (1 ÷ d ile)`, n: ['Uzaklık 3 katına çıkınca potansiyel ve potansiyel enerji 3\'te 1\'ine iner (alan 9\'da 1\'ine).'] },
        { ad: 'Potansiyel enerjinin işareti', L: [{ q1: 2, q2: 2, d: 60 }, { q1: 2, q2: -2, d: 60 }, { q1: 4, q2: 4, d: 60 }],
          y: `U = ${F('9 · 10⁹ · q₁ · q₂', '0,6')}: K: 0,06 J · L: −0,06 J · M: 0,24 J<br>→ <b>U<sub>M</sub> > U<sub>K</sub> > U<sub>L</sub></b> (L\'de yükler çekiştiği için U negatif)`, n: ['Yükler 2 katına çıkınca (M) potansiyel enerji 4 katına çıkar.'] }],
      kur(g) { adKur('AYT12'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const n = kureKur('AYT12', i, g); n.oE = ok(0x7c3aed, 'AYT12E' + i); o.S.push(n);
          [['q', '#dc2626'], ['r', '#1d4ed8'], ['V', '#a16207'], ['U', '#15803d'], ['P', '#111827']].forEach(([q, c]) => etiket('AYT12' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(v => v.d * SQ / 2 + .45), .8), k = Math.min(1.1 / Math.max(...Hs.map(H => Math.abs(H.E)), 1), ...L.map((v, i) => (v.d * SQ / 2 - .32) / Math.max(Math.abs(Hs[i].E), 1)));
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i]; const xs = kureCiz(n, v, X); const P = V3(X, 1.3, .2);
          if (Math.abs(H.E) > 1e-6) YP.ok(S, n.oE, P, V3(Math.sign(H.E), 0, 0), k * Math.abs(H.E));
          YP.tag(S, 'AYT12P' + i, 'P', V3(X, 1.3, 0), 0, 22, true);
          YP.tag(S, 'AYT12V' + i, et(S, 'V<sub>P</sub>', `${fb(H.V)} V`), V3(X, .5, 0), 0, 0);
          if (ayrinti(S, L, i)) YP.tag(S, 'AYT12U' + i, `U = ${fb(H.U)} J`, V3(X, .5, 0), 0, 30);
          if (!S._kisa) { FZ.setTag('AYT12q' + i, qYaz(v.q1)); FZ.show('AYT12q' + i, V3(X + xs[0], 1.3, 0), 1, 0, 40); FZ.setTag('AYT12r' + i, qYaz(v.q2)); FZ.show('AYT12r' + i, V3(X + xs[1], 1.3, 0), 1, 0, 40); }
          adYaz('AYT12', i, ad[i], '', V3(X, 2, 0), -30); });
        return { w: D.w, h: 2.1 }; } }); }

  // =====================================================================
  // 13) DÜZGÜN ELEKTRİK ALAN VE SIĞA — pile bağlı paralel levhalı sığaç
  // =====================================================================
  { const E0 = 8.85e-12, SA = .06, SD = .12;   // 1 cm = 0,06 birim (levha), 1 mm = 0,12 birim (aralık, büyütülmüş)
    const hes = v => { const C = E0 * v.A * 1e-4 / (v.d * 1e-3), Q = C * v.V; return { C, Q, E: v.V / (v.d * 1e-3), U: C * v.V * v.V / 2, s: Q / (v.A * 1e-4) }; };
    yorumKonu({ sinav: 'AYT', konu: 'Düzgün Elektrik Alan ve Sığa', kod: 'AYT13', icon: '🔲', baslik: 'Paralel levhalı sığaç',
      gorev: 'Levhaların alanını, aralarındaki uzaklığı ve pilin gerilimini değiştir; sığayı, yükü ve levhalar arasındaki düzgün alanı gözle (pil bağlı kalıyor). Aralık görünür olsun diye büyütülmüştür.',
      v0: { A: 400, d: 4, V: 12 }, uzak: .8, data: [['ε₀', '8,85 · 10⁻¹² F/m']],
      ibre: [{ k: 'A', ad: 'Levha alanı (A)', min: 100, max: 900, adim: 100, yaz: v => `${fs(v)} cm²`, tb: 'A (cm²)' },
        { k: 'd', ad: 'Levha aralığı (d)', min: 1, max: 10, adim: 1, yaz: v => `${fs(v)} mm`, tb: 'd (mm)' },
        { k: 'V', ad: 'Pilin gerilimi (V)', min: 1.5, max: 12, adim: 1.5, yaz: v => `${fs(v)} V`, tb: 'V (V)' }],
      hesap: hes,
      kartlar: (v, H) => [['Sığa (C)', `${fs(H.C * 1e12, 1)} pF`, 'C = ε₀ · A ÷ d', 'p'], ['Yük (Q)', `${fs(H.Q * 1e9, 2)} nC`, 'Q = C · V'], ['Alan (E)', `${fb(H.E)} V/m`, 'E = V ÷ d (düzgün)', 'g'],
        ['Depolanan enerji', `${fb(H.U)} J`, 'U = ½ · C · V²'], ['Levhalar arası gerilim', `${fs(v.V)} V`, 'pile bağlı: pilin gerilimi'], ['Aralık', `${fs(v.d)} mm`, `= ${fb(v.d * 1e-3)} m`]],
      izle: [['C', 'sığa'], ['Q', 'yük'], ['E', 'alan']],
      cubuk: ['yük', H => H.Q * 1e9, x => `${fs(x, 2)} nC`],
      bilgiEk: k => k === 'A' ? 'Alan büyüyünce sığa ve yük büyür; levhalar arasındaki alan (V ÷ d) değişmez.' : k === 'd' ? 'Aralık büyüyünce sığa, yük ve alan küçülür (pil bağlı, V sabit).' : '',
      form: (v, H) => `${FM_(`C = ε₀ · ${F('A', 'd')}`)} ${FM_('Q = C · V')} ${FM_(`E = ${F('V', 'd')}`)}<br>C = 8,85 · 10⁻¹² · ${F(`${fs(v.A)} · 10⁻⁴`, `${fs(v.d)} · 10⁻³`)} = ${G_(`${fs(H.C * 1e12, 1)} pF`)} · Q = ${G_(`${fs(H.Q * 1e9, 2)} nC`)} · E = ${F(fs(v.V), `${fs(v.d)} · 10⁻³`)} = ${G_(`${fb(H.E)} V/m`)}`,
      notlar: ['Levhalar arasındaki alan <b>düzgündür</b>: her noktada aynı büyüklükte ve (+) levhadan (−) levhaya doğrudur (kenar etkileri hariç).', 'Sığa yalnız levhaların geometrisine (A, d) ve aradaki yalıtkana bağlıdır; V ya da Q\'ya bağlı değildir.', '<b>Pil bağlıyken</b> V sabittir: d artınca C, Q ve E azalır. <b>Pil sökülürse</b> Q sabit kalır (başka bir durum).', '(+) yük kırmızı, (−) yük mavi gösterilmiştir; levhalardaki yük sayısı Q ile orantılı çizilmiştir.'],
      sistemler: [
        { ad: 'Aralık değişiyor', L: [{ A: 400, d: 2, V: 12 }, { A: 400, d: 4, V: 12 }, { A: 400, d: 8, V: 12 }],
          y: `C: 177 pF, 88,5 pF, 44,3 pF · Q = C · 12: 2,12 nC, 1,06 nC, 0,53 nC · E: 6000, 3000, 1500 V/m<br>→ <b>C, Q ve E: K > L > M</b> (d ile ters orantılı)`, n: ['Pil bağlıyken aralık 2 katına çıkınca sığa, yük ve alan yarıya iner.'] },
        { ad: 'Levha alanı değişiyor', L: [{ A: 200, d: 4, V: 12 }, { A: 400, d: 4, V: 12 }, { A: 800, d: 4, V: 12 }],
          y: `C: 44,3 pF, 88,5 pF, 177 pF · Q: 0,53 nC, 1,06 nC, 2,12 nC<br>E = ${F('12', '0,004')} = 3000 V/m → <b>E<sub>K</sub> = E<sub>L</sub> = E<sub>M</sub></b>`, n: ['Alan büyüyünce yük artar ama yük yoğunluğu (Q ÷ A) değişmez; bu yüzden E aynı kalır.'] },
        { ad: 'Gerilim değişiyor', L: [{ A: 400, d: 4, V: 3 }, { A: 400, d: 4, V: 6 }, { A: 400, d: 4, V: 12 }],
          y: `Sığa hepsinde 88,5 pF → <b>C<sub>K</sub> = C<sub>L</sub> = C<sub>M</sub></b><br>Q: 0,27 nC, 0,53 nC, 1,06 nC · E: 750, 1500, 3000 V/m · enerji V² ile: 1 : 4 : 16`, n: ['Sığa gerilime bağlı değildir; gerilim artınca yük artar.'] }],
      kur(g) { adKur('AYT13'); const o = { S: [] }, ME = FZ.metal(0xc0c7d1);
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const lv = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, .035, 1), ME); m.castShadow = true; t.add(m); return m; });
          const ay = [0, 1].map(() => kutu(t, .05, 1, .05, 0x1f2937, 0, 0, 0, { edge: false }));
          const pil = FZ.pil(t, .7); pil.rotation.z = Math.PI / 2;   // + kutbu solda (yerel +y → −x)
          const tel = [0, 1, 2, 3].map(() => kutu(t, 1, .03, .03, 0x111827, 0, 0, 0, { edge: false }));
          const yk = []; for (let j = 0; j < 18; j++) { const p = FZ.top(t, .035, 0xdc2626, 0, 0, 0, { edge: false }), m = FZ.top(t, .035, 0x1d4ed8, 0, 0, 0, { edge: false }); p.material.color.setHex(0xdc2626); m.material.color.setHex(0x1d4ed8); yk.push([p, m]); }
          const oE = [0, 1, 2, 3, 4].map(() => ok(0x7c3aed, 'AYT13E' + i));
          o.S.push({ t, lv, ay, pil, tel, yk, oE }); [['E', '#7c3aed'], ['C', '#a16207']].forEach(([q, c]) => etiket('AYT13' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const W = L.map(v => Math.sqrt(v.A) * SA), D = YP.diz(W.map(w => Math.max(w / 2, .8) + .3), 1.6), qM = Math.max(...Hs.map(H => H.Q), 1e-30), eM = Math.max(...Hs.map(H => H.E), 1);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], w = W[i], gap = v.d * SD, Y1 = 1.2, Y2 = Y1 + gap;
          n.t.position.set(X, 0, 0); n.lv[0].scale.set(w, 1, w); n.lv[0].position.y = Y2; n.lv[1].scale.set(w, 1, w); n.lv[1].position.y = Y1;   // üst levha (+), alt levha (−)
          n.ay[1].scale.y = Y1; n.ay[1].position.set(-w / 2 + .05, Y1 / 2, 0); n.ay[0].scale.y = Y2; n.ay[0].position.set(-w / 2 - .06, Y2 / 2, 0);   // yalıtkan tutucular
          // pil sağ yanda dik: + kutbu yukarı → üst levhaya
          n.pil.rotation.z = 0; n.pil.position.set(w / 2 + .45, .45, 0);
          const tl = (m, x1, y1, x2, y2) => { const L2 = Math.hypot(x2 - x1, y2 - y1); m.scale.x = L2 + .03; m.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); m.rotation.z = Math.atan2(y2 - y1, x2 - x1); };
          const px = w / 2 + .45; tl(n.tel[0], w / 2 - .05, Y2, px, Y2); tl(n.tel[1], px, Y2, px, .8); tl(n.tel[2], px, .1, px, .02); tl(n.tel[3], px, .02, w / 2 - .05, Y1);
          const nq = Math.max(1, Math.round(18 * H.Q / qM));
          n.yk.forEach(([p, m], j) => { const vis = j < nq; p.visible = m.visible = vis; if (!vis) return; const u = ((j * .618) % 1 - .5) * w * .85, z = ((j * .382) % 1 - .5) * w * .85; p.position.set(u, Y2 - .04, z); m.position.set(u, Y1 + .04, z); });
          const Lk = Math.max(gap - .1, .05); n.oE.forEach((a, j) => { const u = (j - 2) / 4 * w * .8; if (S.goster && gap > .15) FZ.setArrow(a, V3(X + u, Y2 - .05, .2), V3(0, -1, 0), Lk); });
          YP.tag(S, 'AYT13E' + i, et(S, 'E', `${fb(H.E)} V/m`), V3(X, .3, .4), 0, 0);
          if (ayrinti(S, L, i)) YP.tag(S, 'AYT13C' + i, `C = ${fs(H.C * 1e12, 1)} pF · Q = ${fs(H.Q * 1e9, 2)} nC`, V3(X, Y2 + .05, 0), 0, -30);
          adYaz('AYT13', i, ad[i], '', V3(X, Y2 + .6, 0), -40); });
        return { w: D.w + 1, h: 2.6 }; } }); }

  // =====================================================================
  // 14) MANYETİZMA VE İNDÜKLENME — raylar üzerinde kayan iletken çubuk (B düşey)
  // =====================================================================
  { const SL = 2.2, LR = 4.6;   // 1 m = 2,2 birim (çubuk boyu)
    const hes = v => { const emk = v.B * v.L * v.v, I = emk / v.R, Fm = v.B * I * v.L; return { emk, I, Fm, P: I * I * v.R }; };
    yorumKonu({ sinav: 'AYT', konu: 'Manyetizma ve İndüklenme', kod: 'AYT14', icon: '🧲', baslik: 'Hareketli çubukta indüksiyon',
      gorev: 'Manyetik alanı, çubuğun boyunu, hızını ve devrenin direncini değiştir; indüksiyon emk\'sini, akımı ve çubuğu yavaşlatmaya çalışan manyetik kuvveti gözle. Çubuğu sabit hızda tutan dış kuvvet de çizilmiştir.',
      v0: { B: .5, L: .5, v: 4, R: 2 }, yukari: .7,
      ibre: [{ k: 'B', ad: 'Manyetik alan (B)', min: .1, max: 1, adim: .1, yaz: v => `${fs(v)} T`, tb: 'B (T)' }, { k: 'L', ad: 'Çubuk boyu (ℓ)', min: .2, max: 1, adim: .1, yaz: v => `${fs(v)} m`, tb: 'ℓ (m)' },
        { k: 'v', ad: 'Hız (v)', min: 1, max: 10, adim: 1, yaz: v => `${fs(v)} m/s`, tb: 'v (m/s)' }, { k: 'R', ad: 'Direnç (R)', min: 1, max: 10, adim: 1, yaz: v => `${fs(v)} Ω`, tb: 'R (Ω)' }],
      hesap: hes,
      kartlar: (v, H) => [['İndüksiyon emk', `${fs(H.emk, 2)} V`, 'ε = B · ℓ · v', 'p'], ['Akım (I)', `${fs(H.I, 3)} A`, 'I = ε ÷ R'], ['Manyetik kuvvet', `${fs(H.Fm, 3)} N`, 'F = B · I · ℓ · harekete zıt', 'g'],
        ['Dış kuvvet', `${fs(H.Fm, 3)} N`, 'sabit hız için F<sub>dış</sub> = F<sub>B</sub>'], ['Isıya dönüşen güç', `${fs(H.P, 3)} W`, 'P = I² · R = F · v'], ['Akımın yönü', 'Lenz', 'değişime karşı koyar']],
      izle: [['emk', 'emk'], ['I', 'akım'], ['Fm', 'manyetik kuvvet']],
      cubuk: ['akım', H => H.I, x => `${fs(x, 3)} A`],
      bilgiEk: k => k === 'B' ? 'B 2 katına çıkınca emk 2, kuvvet 4 katına çıkar (F = B² · ℓ² · v ÷ R).' : k === 'R' ? 'Direnç emk\'yi değiştirmez; akımı ve kuvveti değiştirir.' : '',
      form: (v, H) => `${FM_('ε = B · ℓ · v')} ${FM_(`I = ${F('ε', 'R')}`)} ${FM_('F = B · I · ℓ')}<br>ε = ${fs(v.B)} · ${fs(v.L)} · ${fs(v.v)} = ${G_(`${fs(H.emk, 2)} V`)} · I = ${G_(`${fs(H.I, 3)} A`)} · F = ${G_(`${fs(H.Fm, 3)} N`)}<br><b>2. YOL</b> ${FM_(`F = ${F('B² · ℓ² · v', 'R')}`)}`,
      notlar: ['Çubuk hareket ettikçe devrenin içinden geçen manyetik akı değişir; bu değişim <b>indüksiyon emk\'si</b> oluşturur.', '<b>Lenz kuralı:</b> indüksiyon akımı, kendisini oluşturan değişime karşı koyar. Bu yüzden çubuğa etki eden manyetik kuvvet <b>hareketin tersine</b>dir.', 'Çubuk sabit hızla gidiyorsa net kuvvet sıfırdır: bir dış kuvvet manyetik kuvveti dengeler. Dış kuvvetin yaptığı iş ısıya (I² · R) dönüşür.', 'Akım (kırmızı oklar) çubukta, sağ el kuralıyla bulunan yöndedir.'],
      sistemler: [
        { ad: 'Hız farklı', L: [{ B: .5, L: .5, v: 2, R: 2 }, { B: .5, L: .5, v: 4, R: 2 }, { B: .5, L: .5, v: 8, R: 2 }],
          y: `ε: 0,5 V, 1 V, 2 V · I: 0,25 A, 0,5 A, 1 A · F: 0,0625 N, 0,125 N, 0,25 N<br>→ <b>hız 2 katına çıkınca emk, akım ve kuvvet 2 katına</b> çıkar.`, n: ['Hızlı çekilen çubuğu sabit hızda tutmak daha çok kuvvet ister.'] },
        { ad: 'Manyetik alan farklı', L: [{ B: .2, L: .5, v: 4, R: 2 }, { B: .4, L: .5, v: 4, R: 2 }, { B: .8, L: .5, v: 4, R: 2 }],
          y: `ε: 0,4 V, 0,8 V, 1,6 V · I: 0,2 A, 0,4 A, 0,8 A · F: 0,02 N, 0,08 N, 0,32 N<br>→ <b>F<sub>K</sub> : F<sub>L</sub> : F<sub>M</sub> = 1 : 4 : 16</b> (B² ile)`, n: ['B iki yerde etki eder: emk\'de ve kuvvette.'] },
        { ad: 'Direnç farklı', L: [{ B: .5, L: .5, v: 4, R: 1 }, { B: .5, L: .5, v: 4, R: 2 }, { B: .5, L: .5, v: 4, R: 4 }],
          y: `ε hepsinde 1 V → <b>ε<sub>K</sub> = ε<sub>L</sub> = ε<sub>M</sub></b><br>I: 1 A, 0,5 A, 0,25 A · F: 0,25 N, 0,125 N, 0,0625 N → <b>F<sub>K</sub> > F<sub>L</sub> > F<sub>M</sub></b>`, n: ['Emk, direnç bağlanmasa da (devre açıkken) oluşur; akım için kapalı devre gerekir.'] }],
      kur(g) { adKur('AYT14'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const ry = [0, 1].map(() => kutu(t, LR, .05, .06, 0x9ca3af, 0, .05, 0, { edge: false }));
          const dr = kutu(t, .08, .12, 1, 0x1f2937, -LR / 2, .08, 0, { edge: false }); const bnt = [0, 1, 2].map(j => kutu(t, .09, .13, .06, [0x8b5a2b, 0x111827, 0xdc2626][j], -LR / 2, .08, 0, { edge: false }));
          const cb = silindir(t, .045, .045, 1, 0xd97706, 0, .1, 0, { edge: false }); cb.rotation.x = Math.PI / 2;
          const bo = []; for (let j = 0; j < 12; j++) bo.push(ok(0x16a34a, 'AYT14B' + i));
          o.S.push({ t, ry, dr, bnt, cb, bo, ov: ok(0x7c3aed, 'AYT14v' + i), oFm: ok(0xf97316, 'AYT14F' + i), oFd: ok(0x2563eb, 'AYT14D' + i), oI: ok(0xdc2626, 'AYT14I' + i), oI2: ok(0xdc2626, 'AYT14I' + i) });
          [['v', '#7c3aed'], ['F', '#c2410c'], ['D', '#2563eb'], ['I', '#dc2626'], ['B', '#15803d'], ['e', '#a16207']].forEach(([q, c]) => etiket('AYT14' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const n0 = L.length, kF = .9 / Math.max(...Hs.map(H => H.Fm), 1e-9), iM = Math.max(...Hs.map(H => H.I), 1e-9);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], Z = zDiz(i, n0, 2.9), w = v.L * SL, xc = .3 + ((S.t * v.v * .05) % 1) * .8;
          n.t.position.set(0, 0, Z); n.ry.forEach((r, j) => r.position.z = (j ? -1 : 1) * w / 2); n.dr.scale.z = w; n.bnt.forEach((b, j) => b.position.z = (j - 1) * w * .22);
          n.cb.scale.y = w + .12; n.cb.position.x = xc;
          n.bo.forEach((a, j) => { a.visible = false; if (j >= 8) return; const bx = -LR / 2 + .5 + (j % 4) * 1.15, bz = (Math.floor(j / 4) - .5) * w * .55; FZ.setArrow(a, V3(bx, .02, Z + bz), V3(0, 1, 0), .2 + .3 * v.B); });
          const Pc = V3(xc, .35, Z);
          YP.ok(S, n.ov, Pc.clone().add(V3(0, .3, 0)), V3(1, 0, 0), .07 * v.v + .2);
          YP.ok(S, n.oFm, V3(xc - .06, .12, Z - w * .25), V3(-1, 0, 0), kF * H.Fm); YP.ok(S, n.oFd, V3(xc + .06, .12, Z + w * .25), V3(1, 0, 0), kF * H.Fm);
          const li = Math.min(w * .7, .3 + .5 * H.I / iM); YP.ok(S, n.oI, V3(xc, .2, Z - li / 2), V3(0, 0, 1), li);   // akım çubukta +z yönünde (sağ el: v = +x, B = +y → v × B = +z); F = I · ℓ × B = −x (harekete zıt)
          YP.tag(S, 'AYT14v' + i, et(S, 'v', `${fs(v.v)} m/s`), Pc.clone().add(V3(.1, .3, 0)), 0, -18);
          YP.tag(S, 'AYT14F' + i, et(S, 'F<sub>B</sub>', `${fs(H.Fm, 3)} N`), V3(xc - kF * H.Fm, .12, Z - w * .25), -40, 0);
          if (ayrinti(S, L, i)) { YP.tag(S, 'AYT14D' + i, `F<sub>dış</sub>`, V3(xc + kF * H.Fm, .12, Z + w * .25), 30, 0); YP.tag(S, 'AYT14I' + i, `I = ${fs(H.I, 3)} A`, V3(xc, .2, Z), 40, 0); YP.tag(S, 'AYT14B' + i, `B = ${fs(v.B)} T (yukarı)`, V3(-LR / 2 + .4, .6, Z), 0, -14); }
          YP.tag(S, 'AYT14e' + i, et(S, 'ε', `${fs(H.emk, 2)} V`), V3(-LR / 2, .2, Z), -40, 0);
          adYaz('AYT14', i, ad[i], '', V3(-LR / 2 - .7, .2, Z), 0); });
        return { w: LR + 1.8, h: 1 + n0 * .9 }; } }); }

  // =====================================================================
  // 15) ALTERNATİF AKIM VE TRANSFORMATÖRLER — ideal transformatör, sekonderde ampul
  // =====================================================================
  { const hes = v => { const V2 = v.V1 * v.N2 / v.N1, I2 = V2 / v.R, I1 = I2 * v.N2 / v.N1; return { V2, I2, I1, P: V2 * I2, k: v.N2 / v.N1, Vt: v.V1 * Math.SQRT2 }; };
    yorumKonu({ sinav: 'AYT', konu: 'Alternatif Akım ve Transformatörler', kod: 'AYT15', icon: '🔌', baslik: 'İdeal transformatör',
      gorev: 'Primer ve sekonder sarım sayılarını, primer gerilimini ve sekonderdeki ampulün direncini değiştir; sekonder gerilimini, akımları ve gücü gözle (ideal transformatör, etkin değerler).',
      v0: { N1: 200, N2: 400, V1: 220, R: 440 },
      ibre: [{ k: 'N1', ad: 'Primer sarım (N₁)', min: 100, max: 1000, adim: 100, yaz: v => `${fs(v)}`, tb: 'N₁' }, { k: 'N2', ad: 'Sekonder sarım (N₂)', min: 50, max: 2000, adim: 50, yaz: v => `${fs(v)}`, tb: 'N₂' },
        { k: 'V1', ad: 'Primer gerilimi (V₁)', min: 20, max: 240, adim: 20, yaz: v => `${fs(v)} V`, tb: 'V₁ (V)', hizli: [['220 V', 220]] }, { k: 'R', ad: 'Ampul direnci (R)', min: 20, max: 1000, adim: 20, yaz: v => `${fs(v)} Ω`, tb: 'R (Ω)' }],
      hesap: hes,
      kartlar: (v, H) => [['Sekonder gerilimi', `${fs(H.V2, 1)} V`, 'V₂ = V₁ · N₂ ÷ N₁', 'p'], ['Sekonder akımı', `${fs(H.I2, 3)} A`, 'I₂ = V₂ ÷ R'], ['Primer akımı', `${fs(H.I1, 3)} A`, 'I₁ = I₂ · N₂ ÷ N₁'],
        ['Güç', `${fs(H.P, 1)} W`, 'P₁ = P₂ (ideal)', 'g'], ['Tür', H.k > 1 ? 'YÜKSELTİCİ' : H.k < 1 ? 'DÜŞÜRÜCÜ' : 'YALITIM (1 : 1)', `N₂ ÷ N₁ = ${fs(H.k, 2)}`], ['Primer tepe gerilimi', `${fs(H.Vt, 0)} V`, 'V<sub>max</sub> = V<sub>etkin</sub> · √2']],
      izle: [['V2', 'sekonder gerilimi'], ['I2', 'sekonder akımı'], ['I1', 'primer akımı']],
      cubuk: ['güç', H => H.P, x => `${fs(x, 1)} W`],
      bilgiEk: (k, v, H) => k === 'N2' ? 'Gerilim yükselirken akım düşer: güç iki tarafta eşittir (V₁ · I₁ = V₂ · I₂).' : k === 'R' ? 'Yük direnci değişince sekonder gerilimi değişmez; akımlar ve güç değişir.' : '',
      form: (v, H) => `${FM_(`${F('V₁', 'V₂')} = ${F('N₁', 'N₂')}`)} ${FM_(`${F('I₁', 'I₂')} = ${F('N₂', 'N₁')}`)} ${FM_('V₁ · I₁ = V₂ · I₂')}<br>V₂ = ${fs(v.V1)} · ${F(fs(v.N2), fs(v.N1))} = ${G_(`${fs(H.V2, 1)} V`)} · I₂ = ${F(fs(H.V2, 1), fs(v.R))} = ${G_(`${fs(H.I2, 3)} A`)} · I₁ = ${G_(`${fs(H.I1, 3)} A`)}`,
      notlar: ['Transformatör yalnız <b>alternatif akımla</b> çalışır: primerdeki değişen akım demir çekirdekte değişen manyetik akı oluşturur, bu akı sekonderde emk indükler. Doğru akımda akı değişmez, sekonderde gerilim oluşmaz.', 'Gerilimler sarım sayılarıyla <b>doğru</b>, akımlar <b>ters</b> orantılıdır (ideal).', 'Elektrik iletiminde gerilim yükseltilir: akım küçülür, tellerdeki ısı kaybı (I² · R) azalır.', 'Şebeke 220 V etkin değerdir; tepe değeri yaklaşık 311 V\'tur.'],
      sistemler: [
        { ad: 'Sekonder sarımı farklı', L: [{ N1: 200, N2: 100, V1: 220, R: 100 }, { N1: 200, N2: 200, V1: 220, R: 100 }, { N1: 200, N2: 400, V1: 220, R: 100 }],
          y: `V₂: 110 V, 220 V, 440 V · I₂ = V₂ ÷ 100: 1,1 A, 2,2 A, 4,4 A · P: 121 W, 484 W, 1936 W<br>I₁ = I₂ · N₂ ÷ N₁: 0,55 A, 2,2 A, 8,8 A → K düşürücü, L 1 : 1, M yükseltici`, n: ['Aynı ampulde V₂ 2 katına çıkınca güç 4 katına çıkar; primerden çekilen akım da artar.'] },
        { ad: 'Aynı dönüştürme oranı', L: [{ N1: 100, N2: 50, V1: 220, R: 100 }, { N1: 400, N2: 200, V1: 220, R: 100 }, { N1: 1000, N2: 500, V1: 220, R: 100 }],
          y: `Hepsinde N₂ ÷ N₁ = ${F('1', '2')} → <b>V₂ = 110 V (eşit)</b>, I₂ = 1,1 A, I₁ = 0,55 A, P = 121 W<br>Sarım sayıları değil, <b>oranları</b> önemlidir.`, n: ['İdeal transformatörde sarım sayısının kendisi sonucu değiştirmez.'] },
        { ad: 'Yük direnci farklı', L: [{ N1: 200, N2: 400, V1: 220, R: 220 }, { N1: 200, N2: 400, V1: 220, R: 440 }, { N1: 200, N2: 400, V1: 220, R: 880 }],
          y: `V₂ hepsinde 440 V → <b>V₂ eşit</b><br>I₂: 2 A, 1 A, 0,5 A · I₁ = 2 · I₂: 4 A, 2 A, 1 A · P: 880 W, 440 W, 220 W → <b>P<sub>K</sub> > P<sub>L</sub> > P<sub>M</sub></b>`, n: ['Primer akımını sekonderdeki yük belirler: yük çekmezse primer akımı (ideal) sıfırdır.'] }],
      kur(g) { adKur('AYT15'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); const CM = FZ.metal(0x64748b);
          [[0, 1.75, 1.7, .3], [0, .45, 1.7, .3], [-.7, 1.1, .3, 1], [.7, 1.1, .3, 1]].forEach(([x, y, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .3), CM); m.position.set(x, y, 0); m.castShadow = true; t.add(m); });
          const mk = (x) => { const s = new THREE.Group(); s.position.set(x, 1.1, 0); t.add(s); return s; };
          const sb = [mk(-.7), mk(.7)];
          const priz = kutu(t, .5, .7, .2, 0xf1f5f9, -1.75, 1.1, 0); kutu(t, .3, .3, .05, 0xe2e8f0, -1.75, 1.1, .12, { edge: false });
          [-1, 1].forEach(sz => silindir(t, .03, .03, .06, 0x111827, -1.75 + sz * .06, 1.1, .15, { edge: false }).rotation.x = Math.PI / 2);
          const am = FZ.ampul(t, 1.2); am.position.set(1.75, .9, 0); kutu(t, .3, .9, .3, 0x374151, 1.75, .45, 0, { edge: false });
          const tel = [[-1.5, 1.3, -.85, 1.3], [-1.5, .9, -.85, .9], [.85, 1.3, 1.62, 1.3], [.85, .9, 1.62, .9]].map(([x1, y1, x2, y2]) => kutu(t, x2 - x1, .03, .03, 0x111827, (x1 + x2) / 2, y1, 0, { edge: false }));
          o.S.push({ t, sb, am, key: ['', ''] }); [['1', '#0369a1'], ['2', '#b91c1c'], ['P', '#a16207']].forEach(([q, c]) => etiket('AYT15' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => 2.1), .5), pM = Math.max(...Hs.map(H => H.P), 1e-9), nM = 2000;
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i];
          n.t.position.set(X, 0, 0);
          [v.N1, v.N2].forEach((N, j) => { const nt = Math.max(3, Math.round(4 + 22 * N / nM)), key = String(nt); if (n.key[j] === key) return; n.key[j] = key; const s = n.sb[j]; while (s.children.length) s.remove(s.children[0]);
            for (let q = 0; q < nt; q++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.2, .022, 6, 18), new THREE.MeshPhongMaterial({ color: 0xb45309, shininess: 80 })); r.rotation.x = Math.PI / 2; r.position.y = -.42 + .84 * (q + .5) / nt; s.add(r); } });
          n.am.parla(Math.min(1, H.P / pM));
          if (!S._kisa) YP.tag(S, 'AYT151' + i, `V₁ = ${fs(v.V1)} V`, V3(X - .7, .2, 0), -20, 24, true);
          YP.tag(S, 'AYT152' + i, et(S, 'V₂', `${fs(H.V2, 1)} V`), V3(X + .7, .2, 0), S._kisa ? 0 : 30, 24);
          YP.tag(S, 'AYT15P' + i, et(S, 'P', `${fs(H.P, 1)} W`), V3(X + 1.75, 1.6, 0), 0, -20);
          adYaz('AYT15', i, ad[i], S._kisa ? '' : `N₁ = ${fs(v.N1)} · N₂ = ${fs(v.N2)}`, V3(X, 2.1, 0), -40); });
        return { w: D.w + .6, h: 2.2 }; } }); }

  // =====================================================================
  // 16) ÇEMBERSEL HAREKET — sürtünmesiz masada iple dönen top (yukarıdan bakış)
  // =====================================================================
  { const SR = 1.3;
    const hes = v => { const w = v.v / v.r, a = v.v * v.v / v.r; return { w, a, Fc: v.m * a, T: 2 * Math.PI * v.r / v.v, f: v.v / (2 * Math.PI * v.r) }; };
    yorumKonu({ sinav: 'AYT', konu: 'Çembersel Hareket', kod: 'AYT16', icon: '🔄', baslik: 'Düzgün çembersel harekette merkezcil kuvvet',
      gorev: 'Topun kütlesini, ipin boyunu (yarıçap) ve topun hızını değiştir; merkezcil ivmeyi, ipteki gerilmeyi (merkezcil kuvvet) ve periyodu gözle (masa sürtünmesiz, yukarıdan bakış; sahne yarı hızda, yavaş çekim gösterilir).',
      v0: { m: 1, r: 1, v: 4 }, yukari: 1.1, uzak: .85,
      ibre: [{ k: 'm', ad: 'Kütle (m)', min: .5, max: 5, adim: .5, yaz: v => `${fs(v)} kg`, tb: 'm (kg)' }, { k: 'r', ad: 'Yarıçap (r)', min: .5, max: 2, adim: .25, yaz: v => `${fs(v)} m`, tb: 'r (m)' },
        { k: 'v', ad: 'Çizgisel hız (v)', min: 1, max: 6, adim: .5, yaz: v => `${fs(v)} m/s`, tb: 'v (m/s)' }],
      hesap: hes,
      kartlar: (v, H) => [['İp gerilmesi (merkezcil kuvvet)', `${fs(H.Fc, 2)} N`, 'F = m · v² ÷ r', 'p'], ['Merkezcil ivme', `${fs(H.a, 2)} m/s²`, 'a = v² ÷ r = ω² · r'], ['Açısal hız (ω)', `${fs(H.w, 2)} rad/s`, 'ω = v ÷ r'],
        ['Periyot (T)', `${fs(H.T, 2)} s`, 'T = 2πr ÷ v', 'g'], ['Frekans (f)', `${fs(H.f, 2)} Hz`, 'f = 1 ÷ T'], ['Hızın büyüklüğü', `${fs(v.v)} m/s`, 'sabit; yönü sürekli değişir']],
      izle: [['Fc', 'ip gerilmesi'], ['a', 'merkezcil ivme'], ['T', 'periyot']],
      cubuk: ['ip gerilmesi', H => H.Fc, x => `${fs(x, 2)} N`],
      bilgiEk: k => k === 'v' ? 'Hız 2 katına çıkınca merkezcil kuvvet 4 katına çıkar (v² ile).' : k === 'r' ? 'Aynı hızda yarıçap büyüyünce merkezcil kuvvet küçülür, periyot uzar.' : 'Kütle merkezcil ivmeyi değiştirmez; gereken kuvvet kütleyle orantılıdır.',
      form: (v, H) => `<b>1. YOL</b> ${FM_(`a = ${F('v²', 'r')}`)} = ${F(`${fs(v.v)}²`, fs(v.r))} = ${G_(`${fs(H.a, 2)} m/s²`)} · <b>2. YOL</b> ${FM_('a = ω² · r')} = ${fs(H.w, 2)}² · ${fs(v.r)} = ${fs(H.a, 2)} m/s²<br>${FM_('F = m · a')} = ${G_(`${fs(H.Fc, 2)} N`)} &nbsp; <b>1. YOL</b> ${FM_(`T = ${F('2πr', 'v')}`)} · <b>2. YOL</b> ${FM_(`T = ${F('2π', 'ω')}`)} = ${G_(`${fs(H.T, 2)} s`)}`,
      notlar: ['<b>Hız</b> her an çembere <b>teğettir</b>; büyüklüğü sabit ama yönü sürekli değişir, bu yüzden ivme vardır.', '<b>Merkezcil ivme ve kuvvet merkeze doğrudur.</b> Bu kuvveti ip uygular (ip gerilmesi); "merkezkaç kuvveti" diye ayrı bir kuvvet yoktur.', 'Hızın büyüklüğü sabit olduğu için teğetsel ivme sıfırdır; ivmenin tamamı merkezcildir.', 'Topa etki eden ağırlık ve masanın tepkisi düşeydir ve birbirini dengeler; yukarıdan bakışta görünmezler.', 'İp koparsa top o anki hız yönünde (teğet boyunca) düz gider.'],
      sistemler: [
        { ad: 'Hız farklı', L: [{ m: 1, r: 1, v: 2 }, { m: 1, r: 1, v: 4 }, { m: 1, r: 1, v: 6 }],
          y: `F = ${F('m · v²', 'r')}: 4 N, 16 N, 36 N → <b>F<sub>K</sub> : F<sub>L</sub> : F<sub>M</sub> = 1 : 4 : 9</b><br>T = ${F('2π · 1', 'v')}: 3,14 s, 1,57 s, 1,05 s → <b>T<sub>K</sub> > T<sub>L</sub> > T<sub>M</sub></b>`, n: ['Hızlı dönen topun ipi daha çok gerilir.'] },
        { ad: 'Yarıçap farklı (hız aynı)', L: [{ m: 1, r: .5, v: 4 }, { m: 1, r: 1, v: 4 }, { m: 1, r: 2, v: 4 }],
          y: `a = ${F('16', 'r')}: 32, 16, 8 m/s² → <b>F<sub>K</sub> > F<sub>L</sub> > F<sub>M</sub></b> (32 N, 16 N, 8 N)<br>T: 0,79 s, 1,57 s, 3,14 s · ω: 8, 4, 2 rad/s`, n: ['Aynı çizgisel hızda küçük çember daha keskin döner, daha büyük kuvvet ister.'] },
        { ad: 'Açısal hız aynı', L: [{ m: 1, r: .5, v: 2 }, { m: 1, r: 1, v: 4 }, { m: 1, r: 1.5, v: 6 }],
          y: `ω = ${F('v', 'r')} = 4 rad/s (hepsinde) → <b>T<sub>K</sub> = T<sub>L</sub> = T<sub>M</sub> ≈ 1,57 s</b><br>a = ω² · r: 8, 16, 24 m/s² → <b>F<sub>M</sub> > F<sub>L</sub> > F<sub>K</sub></b> (8 N, 16 N, 24 N)`, n: ['Aynı ω ile dönerken dıştaki cismin hızı ve merkezcil ivmesi daha büyüktür (dönme dolabın kenarı).'] }],
      kur(g) { adKur('AYT16'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const ms = silindir(t, 1, 1, .08, 0xe2e8f0, 0, .04, 0, { edge: false }); const ck = silindir(t, .05, .05, .2, 0x374151, 0, .14, 0, { edge: false });
          const top = FZ.metalTop(t, .15, 0, .23, 0, 0xef4444), yip = ip(t), cz = FZ.ledRota(t, { renk: 0xff2020, en: .12 });
          o.S.push({ t, ms, top, yip, cz, ov: ok(0x7c3aed, 'AYT16v' + i), oF: ok(0x2563eb, 'AYT16F' + i), oa: ok(0xfacc15, 'AYT16a' + i) });
          [['v', '#7c3aed'], ['F', '#2563eb'], ['a', '#a16207']].forEach(([q, c]) => etiket('AYT16' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(v => v.r * SR + .45), .5), fM = Math.max(...Hs.map(H => H.Fc), 1e-9), aM = Math.max(...Hs.map(H => H.a), 1e-9), vM = Math.max(...L.map(v => v.v));
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], R = v.r * SR, th = S.t * H.w * .5;   // yavaş çekim (½ hız)
          n.t.position.set(X, 0, 0); n.ms.scale.set(R + .35, 1, R + .35);
          const p = V3(R * Math.cos(th), .23, -R * Math.sin(th)); n.top.position.copy(p); ipYap(n.yip, [V3(0, .23, 0), p]);
          const pts = []; for (let j = 0; j <= 48; j++) { const a = j / 48 * Math.PI * 2; pts.push(V3(R * Math.cos(a), .1, R * Math.sin(a))); } FZ.setLine(n.cz, pts);
          const Pw = p.clone().add(n.t.position), u = V3(-Math.sin(th), 0, -Math.cos(th)), mr = V3(-Math.cos(th), 0, Math.sin(th));
          YP.ok(S, n.ov, Pw.clone().setY(.3), u, 1.1 * v.v / vM); YP.ok(S, n.oF, Pw.clone().setY(.45), mr, .9 * H.Fc / fM); YP.ok(S, n.oa, Pw.clone().setY(.6), mr, .7 * H.a / aM);
          if (ayrinti(S, L, i)) YP.tag(S, 'AYT16v' + i, et(S, 'v', `${fs(v.v)} m/s`), Pw.clone().addScaledVector(u, 1.1 * v.v / vM), 0, -14);
          YP.tag(S, 'AYT16F' + i, et(S, 'F<sub>m</sub>', `${fs(H.Fc, 2)} N`), Pw.clone().addScaledVector(mr, .9 * H.Fc / fM), 0, 16);
          if (ayrinti(S, L, i)) YP.tag(S, 'AYT16a' + i, `a<sub>m</sub> = ${fs(H.a, 2)} m/s²`, Pw.clone().setY(.6).addScaledVector(mr, .7 * H.a / aM), 0, -16);
          adYaz('AYT16', i, ad[i], '', V3(X, .1, R + .55), 30); });
        return { w: D.w, h: 2.4, cy: 0 }; } }); }
})();
