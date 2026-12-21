/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// ÜNİVERSİTE SEÇMELİ · SİSTEMİ YORUMLA. Motor: konular/yorum_motor.js, yardımcılar: konular/yorum_ayt.js
(function () {
  const { V3, kutu, silindir, ok, etiket, THREE, F } = FZ, YP = FZ.YP, fs = YP.fs, fb = YP.fb;
  const { et, adYaz, adKur, kenar, hayalet, FM_, G_, ayrinti, yorumKonu } = YP.yard;
  const zDiz = (i, n, ara) => (i - (n - 1) / 2) * ara;
  const C = 2.998e8, QE = 1.602e-19, NA = 6.022e23;
  const DR = [[380, .78], [440, .66], [490, .5], [510, .33], [580, .16], [620, .07], [645, 0], [700, 0]], dalgaRengi = l => { const c = new THREE.Color(); if (l < 380) c.setHSL(.78, .9, .45); else if (l > 700) c.setHSL(0, .9, .3); else { let j = 0; while (l > DR[j + 1][0]) j++; const [a, ha] = DR[j], [b, hb] = DR[j + 1]; c.setHSL(ha + (hb - ha) * (l - a) / (b - a), 1, .5); } return c; };
  const bolge = l => l < 380 ? 'morötesi' : l > 700 ? 'kızılötesi' : 'görünür';
  const parla = (m, renk, g = 1) => { m.material.emissive = new THREE.Color(renk); m.material.emissiveIntensity = g; return m; };
  const ipK = (g, renk) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(), V3(0, 1, 0)]), new THREE.LineBasicMaterial({ color: renk })); g.add(l); return l; };
  const ipY = (l, pts) => { l.geometry.setFromPoints(pts); l.geometry.computeBoundingSphere(); };
  // Küre içine düzgün dağılmış noktalar (çekirdek, kuark torbası)
  const kureNokta = (n, R) => { const p = []; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, k = Math.cbrt((i + .5) / n) * R; p.push(V3(Math.cos(a) * r * k, y * k, Math.sin(a) * r * k)); } return p; };

  // =====================================================================
  // SEC1) YARI İLETKENLER VE p-n EKLEMİ — diyot devresi
  // =====================================================================
  { const MAD = { si: ['Silisyum diyot', .7], ge: ['Germanyum diyot', .3], led: ['Kırmızı LED', 1.8] }, R = 100;
    const hes = v => { const Vt = MAD[v.m][1], I = v.V > Vt ? (v.V - Vt) / R * 1000 : 0, w = Math.sqrt(Math.max(.04, Vt - v.V)); return { Vt, I, w, yon: v.V > 0 ? 'ileri' : v.V < 0 ? 'ters' : 'yok', Vd: v.V > Vt ? Vt : v.V, P: v.V > Vt ? Vt * I : 0 }; };
    yorumKonu({ sinav: 'SEC', konu: 'Yarı İletkenler ve p-n Eklemi', kod: 'SEC1', icon: '🔌', baslik: 'Diyotun ileri ve ters kutuplanması',
      gorev: 'Kaynağın gerilimini (eksi değer ters kutuplama) ve diyotu değiştir; devreden geçen akımı ve eklemdeki boşaltılmış (yüksüz) bölgenin genişliğini gözle. Devrede 100 Ω direnç vardır. p bölgesinde boşluklar (+, kırmızı), n bölgesinde elektronlar (−, mavi).',
      v0: { V: 1.5, m: 'si' }, data: [['Seri direnç', 'R = 100 Ω']], yukari: .4, uzak: .85,
      ibre: [{ k: 'V', ad: 'Kaynak gerilimi (V)', min: -3, max: 3, adim: .1, yaz: v => `${fs(v, 1)} V`, tb: 'V (volt)' }],
      secim: [{ k: 'm', ad: 'Diyot', secenek: Object.keys(MAD).map(k => [k, `${MAD[k][0]} (${fs(MAD[k][1], 1)} V)`]) }],
      hesap: hes,
      kartlar: (v, H) => [['Akım (I)', `${fs(H.I, 1)} mA`, H.I ? 'I = (V − V<sub>eşik</sub>) ÷ R' : (v.V < 0 ? 'ters kutuplama: akım yok' : 'eşik aşılmadı'), 'p'], ['Kutuplama', H.yon, v.V > 0 ? 'p ucu (+) kutba' : v.V < 0 ? 'p ucu (−) kutba' : ''], ['Eşik gerilimi', `${fs(H.Vt, 1)} V`, MAD[v.m][0]],
        ['Boşaltılmış bölge', `${fs(H.w / Math.sqrt(MAD[v.m][1] || 1), 2)} × (V = 0 hâli)`, 'ileride daralır, terste genişler', 'g'], ['Diyottaki gerilim', `${fs(H.Vd, 1)} V`, 'iletimde ≈ eşik'], ['Diyot gücü', `${fs(H.P, 1)} mW`, 'P = V<sub>eşik</sub> · I']],
      izle: [['I', 'akım'], ['w', 'boşaltılmış bölge']],
      cubuk: ['akım', H => H.I, x => `${fs(x, 1)} mA`],
      bilgiEk: k => k === 'm' ? 'LED\'in eşiği büyüktür: elektron–boşluk birleşince E<sub>g</sub> kadar enerjili foton (ışık) yayar.' : 'İleri kutuplamada engel azalır, akım geçer; ters kutuplamada engel büyür, akım geçmez.',
      form: (v, H) => `${FM_('V > V<sub>eşik</sub> → I = (V − V<sub>eşik</sub>) ÷ R')}<br>${H.I ? `I = ${F(`${fs(v.V, 1)} − ${fs(H.Vt, 1)}`, '100')} = ${G_(`${fs(H.I, 1)} mA`)}` : `V = ${fs(v.V, 1)} V ≤ ${fs(H.Vt, 1)} V → ${G_('I ≈ 0')}`}`,
      notlar: ['<b>p tipi</b> yarı iletkende çoğunluk taşıyıcısı boşluk (+), <b>n tipinde</b> elektrondur (−). Eklemde taşıyıcılar birbirini yok eder; ortada iyonlardan oluşan <b>boşaltılmış bölge</b> ve iç elektrik alan oluşur.', '<b>İleri kutuplama</b> (p → +): engel azalır, eşik geriliminden sonra akım hızla artar.', '<b>Ters kutuplama</b> (p → −): boşaltılmış bölge genişler, akım (çok küçük sızıntı dışında) geçmez. Diyot akımı tek yönde geçirir: doğrultucu.', 'Devredeki dirençsiz bir diyot ileri kutuplamada yanar: akımı sınırlamak için seri direnç gerekir.'],
      sistemler: [
        { ad: 'Gerilim farklı (Si)', L: [{ V: -1, m: 'si' }, { V: .5, m: 'si' }, { V: 1.5, m: 'si' }],
          y: `K: ters → I = 0 · L: 0,5 V < 0,7 V → I ≈ 0 · M: I = ${F('1,5 − 0,7', '100')} = 8 mA<br>Boşaltılmış bölge: <b>K en geniş, M en dar</b>`, n: ['İleri kutuplamada bile eşik aşılmadan akım geçmez.'] },
        { ad: 'Diyot farklı (1,5 V)', L: [{ V: 1.5, m: 'ge' }, { V: 1.5, m: 'si' }, { V: 1.5, m: 'led' }],
          y: `I: ${F('1,5 − 0,3', '100')} = 12 mA · 8 mA · 0 (1,5 V < 1,8 V)<br>→ <b>I<sub>K</sub> > I<sub>L</sub> > I<sub>M</sub> = 0</b> (LED yanmaz)`, n: ['LED\'i yakmak için kaynağın eşikten büyük olması gerekir.'] },
        { ad: 'Boşaltılmış bölge (Si)', L: [{ V: -2, m: 'si' }, { V: 0, m: 'si' }, { V: .5, m: 'si' }],
          y: `Genişlik ∝ √(V<sub>eşik</sub> − V): √2,7 · √0,7 · √0,2 → 1,64 · 0,84 · 0,45 → <b>w<sub>K</sub> > w<sub>L</sub> > w<sub>M</sub></b><br>Üçünde de akım yok`, n: ['Ters kutuplanmış diyot bir kondansatör gibi davranır (sığası gerilimle değişir).'] }],
      kur(g) { adKur('SEC1'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const pb = kutu(t, 1, .5, .5, 0xfecaca, -.5, .7, 0); const nb = kutu(t, 1, .5, .5, 0xbfdbfe, .5, .7, 0); const bb = kutu(t, .2, .52, .52, 0xe5e7eb, 0, .7, 0); bb.material.transparent = true; bb.material.opacity = .9;
          const hp = [], en = []; for (let j = 0; j < 10; j++) { hp.push(FZ.top(t, .045, 0xdc2626, 0, 0, 0, { edge: false })); en.push(FZ.top(t, .045, 0x1d4ed8, 0, 0, 0, { edge: false })); }
          const pil = FZ.pil(t, .6); pil.rotation.z = Math.PI / 2; pil.position.set(0, -.25, 0);
          const tel = ipK(t, 0x111827); ipY(tel, [V3(-1, .7, 0), V3(-1.3, .7, 0), V3(-1.3, -.25, 0), V3(-.35, -.25, 0)]); const tel2 = ipK(t, 0x111827); ipY(tel2, [V3(1, .7, 0), V3(1.3, .7, 0), V3(1.3, -.25, 0), V3(.35, -.25, 0)]);
          const dr = kutu(t, .3, .1, .1, 0xd6b38a, 1.3, .25, 0); dr.rotation.z = Math.PI / 2; [-.06, 0, .06].forEach(y => kutu(t, .11, .02, .11, 0x7c2d12, 1.3, .25 + y, 0, { edge: false }));
          const ak = []; for (let j = 0; j < 10; j++) ak.push(FZ.top(t, .035, 0xdc2626, 0, 0, 0, { edge: false }));
          o.S.push({ t, bb, hp, en, pil, ak }); [['I', '#dc2626'], ['p', '#dc2626'], ['n', '#1d4ed8']].forEach(([q, c]) => etiket('SEC1' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => 1.5), .5), wM = Math.max(...Hs.map(H => H.w)), yol = [V3(-1.3, -.25, 0), V3(-1.3, .7, 0), V3(1.3, .7, 0), V3(1.3, -.25, 0)];
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], bw = .1 + .45 * H.w / Math.max(wM, 1e-6);
          n.t.position.set(X, .5, 0); n.bb.scale.x = bw / .2; n.pil.rotation.z = v.V >= 0 ? Math.PI / 2 : -Math.PI / 2;   // (+) ucu p tarafına (ileri) ya da n tarafına (ters)
          n.hp.forEach((h, j) => { const x = -1 + .05 + ((j * .37) % 1) * (1 - bw / 2 - .1), y = .5 + ((j * .61) % 1) * .4; h.position.set(x, y, .26); });
          n.en.forEach((e, j) => { const x = bw / 2 + .05 + ((j * .41) % 1) * (1 - bw / 2 - .1), y = .5 + ((j * .53) % 1) * .4; e.position.set(x, y, .26); });
          const u0 = S.t * .25 * Math.sign(H.I) * Math.min(1, .2 + H.I / 10);
          n.ak.forEach((a, j) => { a.visible = H.I > 0; if (!a.visible) return; let u = ((u0 + j / 10) % 1 + 1) % 1, s = u * 3, k = Math.min(2, Math.floor(s)), f = s - k; a.position.copy(yol[k]).lerp(yol[k + 1], f); a.position.z = .06; });
          YP.tag(S, 'SEC1I' + i, et(S, 'I', `${fs(H.I, 1)} mA`), V3(X, 0, .3), 0, 18);
          if (ayrinti(S, L, i)) { YP.tag(S, 'SEC1p' + i, 'p', V3(X - .5, 1.2, .25), 0, 0); YP.tag(S, 'SEC1n' + i, 'n', V3(X + .5, 1.2, .25), 0, 0); }
          adYaz('SEC1', i, ad[i], S._kisa || ad[i].length === 1 ? '' : MAD[v.m][0], V3(X, 1.6, 0), -30); });
        return { w: D.w, h: 2, cy: .8 }; } }); }

  // =====================================================================
  // SEC2) SÜPERİLETKENLİK — Meissner olayı (mıknatıs süperiletken üstünde asılı kalır)
  // =====================================================================
  { const MAD = { hg: ['Cıva', 4.2, .041], nb: ['Niyobyum', 9.2, .2], ybco: ['YBCO seramik', 92, null] };
    const hes = v => { const [, Tc, B0] = MAD[v.m], su = v.T < Tc; return { Tc, su: su ? 1 : 0, R: su ? 0 : 1, Bc: su && B0 ? B0 * (1 - (v.T / Tc) ** 2) : 0, sog: v.T <= 4.2 ? 'sıvı helyum' : v.T <= 77 ? 'sıvı azot (77 K) yetmez, helyum gerekir' : 'sıvı azot yeterli' }; };
    yorumKonu({ sinav: 'SEC', konu: 'Süperiletkenlik', kod: 'SEC2', icon: '🧲', baslik: 'Kritik sıcaklık ve Meissner olayı',
      gorev: 'Maddeyi ve sıcaklığı değiştir; maddenin süperiletken olup olmadığını, direncini ve üstündeki küçük mıknatısın asılı kalıp kalmadığını gözle.',
      v0: { T: 77, m: 'ybco' }, yukari: .3,
      ibre: [{ k: 'T', ad: 'Sıcaklık (T)', min: 2, max: 120, adim: 1, yaz: v => `${fs(v)} K`, tb: 'T (K)', hizli: [['4 K (sıvı He)', 4], ['77 K (sıvı N₂)', 77], ['100 K', 100]] }],
      secim: [{ k: 'm', ad: 'Madde', secenek: Object.keys(MAD).map(k => [k, `${MAD[k][0]} (T<sub>c</sub> = ${fs(MAD[k][1], 1)} K)`]) }],
      hesap: hes,
      kartlar: (v, H) => [['Durum', H.su ? 'SÜPERİLETKEN' : 'normal', H.su ? 'T < T<sub>c</sub>' : 'T ≥ T<sub>c</sub>', 'p'], ['Direnç', H.su ? '0 (tam sıfır)' : 'sıfırdan büyük', 'süperiletkende akım kayıpsız döner'], ['Kritik sıcaklık', `${fs(H.Tc, 1)} K`, MAD[v.m][0]],
        ['Mıknatıs', H.su ? 'asılı kalır' : 'üstüne düşer', 'Meissner: alan dışarı itilir', 'g'], ['Kritik manyetik alan', MAD[v.m][2] ? (H.su ? `${fs(H.Bc, 3)} T` : '—') : 'çok büyük (II. tür)', 'B<sub>c</sub> = B₀ · (1 − (T ÷ T<sub>c</sub>)²)'], ['Soğutma', H.sog, '']],
      izle: [['su', 'süperiletkenlik'], ['Bc', 'kritik alan']],
      cubuk: ['kritik sıcaklık', H => H.Tc, x => `${fs(x, 1)} K`],
      bilgiEk: k => k === 'm' ? 'YBCO gibi yüksek sıcaklık süperiletkenleri ucuz sıvı azotla (77 K) soğutulabilir.' : 'Kritik sıcaklığın altında direnç birden sıfıra düşer.',
      form: (v, H) => `${FM_('T < T<sub>c</sub> → R = 0')} &nbsp; ${fs(v.T)} K ${H.su ? '<' : '≥'} ${fs(H.Tc, 1)} K → ${G_(H.su ? 'süperiletken' : 'normal iletken')}${MAD[v.m][2] && H.su ? `<br>${FM_(`B<sub>c</sub> = B₀ · (1 − ${F('T²', 'T<sub>c</sub>²')})`)} = ${G_(`${fs(H.Bc, 3)} T`)}` : ''}`,
      notlar: ['Bazı maddelerin direnci <b>kritik sıcaklığın (T<sub>c</sub>)</b> altında tam sıfır olur: süperiletkenlik. Halkada başlatılan akım yıllarca kayıpsız dolanır.', '<b>Meissner olayı:</b> süperiletken manyetik alanı içinden dışarı iter. Bu yüzden üstüne konan mıknatıs itilir ve havada asılı kalır (manyetik kaldırma).', 'Manyetik alan kritik değerin (B<sub>c</sub>) üstüne çıkarsa süperiletkenlik bozulur.', 'Uygulamalar: MR cihazlarının güçlü mıknatısları, maglev trenleri, parçacık hızlandırıcıları, kuantum bilgisayarlar.'],
      sistemler: [
        { ad: 'Sıcaklık farklı (YBCO)', L: [{ T: 50, m: 'ybco' }, { T: 77, m: 'ybco' }, { T: 100, m: 'ybco' }],
          y: `T<sub>c</sub> = 92 K → K ve L süperiletken (R = 0, mıknatıs asılı), <b>M normal</b> (mıknatıs düşer)`, n: ['77 K\'de çalışmak sıvı azot sayesinde ucuzdur.'] },
        { ad: 'Madde farklı (77 K)', L: [{ T: 77, m: 'hg' }, { T: 77, m: 'nb' }, { T: 77, m: 'ybco' }],
          y: `T<sub>c</sub>: 4,2 · 9,2 · 92 K → yalnız <b>M (YBCO)</b> süperiletken<br>K ve L için sıvı helyum gerekir`, n: ['İlk süperiletken 1911\'de cıvada bulundu (Onnes).'] },
        { ad: 'Kritik alan (niyobyum)', L: [{ T: 2, m: 'nb' }, { T: 6, m: 'nb' }, { T: 10, m: 'nb' }],
          y: `B<sub>c</sub> = 0,2 · (1 − (T ÷ 9,2)²): 0,19 · 0,115 T · M: 10 K > T<sub>c</sub> → <b>normal</b><br>→ <b>B<sub>K</sub> > B<sub>L</sub> > B<sub>M</sub> = 0</b>`, n: ['Sıcaklık T<sub>c</sub>\'ye yaklaştıkça süperiletkenlik zayıflar.'] }],
      kur(g) { adKur('SEC2'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const kap = silindir(t, .75, .65, .35, 0xe5e7eb, 0, .175, 0); const sv = silindir(t, .7, .7, .2, 0xdbeafe, 0, .27, 0, { op: .6, edge: false });
          const pk = silindir(t, .45, .45, .12, 0x1f2937, 0, .4, 0);
          const bu = []; for (let j = 0; j < 6; j++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.18, 10, 8), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .25, depthWrite: false })); t.add(b); bu.push(b); }
          const mk = new THREE.Group(); t.add(mk); silindir(mk, .18, .18, .1, 0xdc2626, 0, .05, 0); silindir(mk, .18, .18, .1, 0x1d4ed8, 0, -.05, 0);   // N kırmızı (üst), S mavi (alt)
          const al = []; for (let j = 0; j < 6; j++) { const l = ipK(t, 0x16a34a); al.push(l); }
          o.S.push({ t, sv, bu, mk, al }); [['R', '#a16207']].forEach(([q, c]) => etiket('SEC2' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => .8), .6);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], soguk = v.T <= 77, hy = H.su ? .78 + .02 * Math.sin(S.t * 2) : .51;
          n.t.position.set(X, 0, 0); n.sv.visible = soguk; n.mk.position.y = hy; n.mk.rotation.y = H.su ? S.t * .3 : 0;
          n.bu.forEach((b, j) => { b.visible = soguk; const u = (S.t * .25 + j / 6) % 1; b.position.set(Math.cos(j * 2.1) * .45, .5 + u * .7, Math.sin(j * 2.1) * .45); b.material.opacity = .3 * (1 - u); });
          n.al.forEach((l, j) => { const s = j < 3 ? -1 : 1, k = (j % 3) + 1, pts = []; for (let q = 0; q <= 24; q++) { const a = q / 24 * Math.PI; let x = s * (.06 + .12 * k * Math.sin(a)), y = hy + .05 + .25 * k * Math.cos(a) * .6; if (H.su && y < .48) { x = s * (.45 + .03 * k); y = .48; } pts.push(V3(x, Math.max(.47, y), 0)); } ipY(l, pts); l.visible = true; });
          YP.tag(S, 'SEC2R' + i, S._kisa ? (H.su ? 'R = 0' : 'R > 0') : (H.su ? 'süperiletken · R = 0' : 'normal · R > 0'), V3(X, 0, .8), 0, 18);
          adYaz('SEC2', i, ad[i], S._kisa || ad[i].length === 1 ? '' : `${MAD[v.m][0]} · ${fs(v.T)} K`, V3(X, 1.2, 0), -26); });
        return { w: D.w, h: 1.5 }; } }); }

  // =====================================================================
  // SEC3) LAZER FİZİĞİ — farklı lazerler, foton enerjisi ve saniyedeki foton sayısı
  // =====================================================================
  { const LZ = { hene: ['He–Ne', 632.8], ar: ['Argon', 488], diyot: ['Mor diyot', 405], ndyag: ['Nd:YAG', 1064], co2: ['CO₂', 10600] };
    const hes = v => { const l = LZ[v.z][1], E = 1240 / l, P = v.P * 1e-3; return { l, E, n: P / (E * QE), f: C / (l * 1e-9) }; };
    yorumKonu({ sinav: 'SEC', konu: 'Lazer Fiziği', kod: 'SEC3', icon: '🔴', baslik: 'Lazer ışığının fotonları',
      gorev: 'Lazerin türünü (dalga boyunu) ve gücünü değiştir; fotonun enerjisini ve lazerin saniyede yaydığı foton sayısını gözle. Kızılötesi ışınlar gözle görülmez; sahnede soluk çizilmiştir.',
      v0: { z: 'hene', P: 5 }, data: [['h · c', '1240 eV·nm']], yukari: .35,
      ibre: [{ k: 'P', ad: 'Güç (P)', min: 1, max: 1000, adim: 1, yaz: v => `${fs(v)} mW`, tb: 'P (mW)', hizli: [['1 mW', 1], ['5 mW', 5], ['1 W', 1000]] }],
      secim: [{ k: 'z', ad: 'Lazer', secenek: Object.keys(LZ).map(k => [k, `${LZ[k][0]} ${fs(LZ[k][1], 1)} nm`]) }],
      hesap: hes,
      kartlar: (v, H) => [['Foton enerjisi', `${fs(H.E, 3)} eV`, 'E = h · c ÷ λ', 'p'], ['Saniyedeki foton', `${fb(H.n)}`, 'n = P ÷ E', 'g'], ['Dalga boyu', `${fs(H.l, 1)} nm`, bolge(H.l)],
        ['Frekans', `${fb(H.f)} Hz`, 'f = c ÷ λ'], ['Güç', `${fs(v.P)} mW`, v.P > 5 ? 'göz için tehlikeli' : 'gösterici lazer düzeyi'], ['Işık', 'tek renkli, eş fazlı', 'uyarılmış salma']],
      izle: [['E', 'foton enerjisi'], ['n', 'foton sayısı']],
      cubuk: ['foton sayısı (log)', H => Math.log10(H.n), x => `10^${fs(x, 1)} /s`],
      bilgiEk: k => k === 'P' ? 'Güç artınca foton sayısı artar; her fotonun enerjisi aynı kalır.' : 'Dalga boyu kısaldıkça foton enerjisi artar: aynı güçte daha az foton yayılır.',
      form: (v, H) => `${FM_(`E = ${F('h · c', 'λ')}`)} = ${F('1240', fs(H.l, 1))} = ${G_(`${fs(H.E, 3)} eV`)}<br>${FM_(`n = ${F('P', 'E')}`)} = ${F(`${fs(v.P)} · 10⁻³`, `${fs(H.E, 3)} · 1,6 · 10⁻¹⁹`)} = ${G_(`${fb(H.n)} foton/s`)}`,
      notlar: ['LASER: uyarılmış salma ile ışığın yükseltilmesi. Uyarılmış atoma çarpan foton, kendisiyle <b>aynı enerji, yön ve fazda</b> ikinci bir foton saldırır.', 'Lazer için <b>nüfus terslenmesi</b> gerekir: üst düzeyde alt düzeyden çok atom bulunmalı (pompalama). Ortamın iki ucundaki aynalar ışığı ileri geri gidip gelerek yükseltir.', 'Lazer ışığı tek renkli, eş fazlı (koherent) ve az ıraksaktır.', 'Kullanım: barkod okuyucu, fiber iletişim, göz ameliyatı, kesme–kaynak, ölçüm.'],
      sistemler: [
        { ad: 'Renk farklı (5 mW)', L: [{ z: 'hene', P: 5 }, { z: 'ar', P: 5 }, { z: 'diyot', P: 5 }],
          y: `E: 1,96 · 2,54 · 3,06 eV → <b>E<sub>M</sub> > E<sub>L</sub> > E<sub>K</sub></b><br>Foton/s: 1,59 · 1,23 · 1,02 (× 10¹⁶) → <b>n<sub>K</sub> > n<sub>L</sub> > n<sub>M</sub></b>`, n: ['Aynı güçte, enerjisi büyük foton daha az sayıda yayılır.'] },
        { ad: 'Güç farklı (He–Ne)', L: [{ z: 'hene', P: 1 }, { z: 'hene', P: 5 }, { z: 'hene', P: 20 }],
          y: `Foton enerjisi hepsinde 1,96 eV<br>Foton/s: 3,2 · 10¹⁵ · 1,6 · 10¹⁶ · 6,4 · 10¹⁶ → güçle orantılı`, n: ['Parlaklık foton sayısıyla, renk foton enerjisiyle ilgilidir.'] },
        { ad: 'Endüstri lazerleri (1 W)', L: [{ z: 'diyot', P: 1000 }, { z: 'ndyag', P: 1000 }, { z: 'co2', P: 1000 }],
          y: `λ: 405 nm · 1064 nm · 10,6 μm (ikisi kızılötesi)<br>Foton/s: 2,0 · 10¹⁸ · 5,4 · 10¹⁸ · 5,3 · 10¹⁹ → <b>n<sub>M</sub> > n<sub>L</sub> > n<sub>K</sub></b>`, n: ['CO₂ lazeri metal ve tahta kesmede kullanılır.'] }],
      kur(g) { adKur('SEC3'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); const lz = FZ.lazerCihazi(t, undefined, .55 / .6); lz.scale.setScalar(.6); lz.position.set(-2, .55, 0);
          const isn = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 1, 10), new THREE.MeshBasicMaterial({ color: 0xff0000, transparent: true, opacity: .9 })); isn.rotation.z = Math.PI / 2; t.add(isn);
          const hed = kutu(t, .08, .9, .7, 0x374151, 2.2, .55, 0); const nk = new THREE.Mesh(new THREE.CircleGeometry(.08, 16), new THREE.MeshBasicMaterial({ color: 0xff0000 })); nk.rotation.y = -Math.PI / 2; nk.position.set(2.15, .55, 0); t.add(nk);
          const fo = []; for (let j = 0; j < 14; j++) { const f = FZ.top(t, .035, 0xffffff, 0, .55, 0, { edge: false }); fo.push(f); }
          o.S.push({ t, isn, nk, fo }); [['E', '#a16207']].forEach(([q, c]) => etiket('SEC3' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const n0 = L.length, nM = Math.max(...Hs.map(H => H.n));
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], Z = zDiz(i, n0, 2), rk = dalgaRengi(H.l), gor = H.l >= 380 && H.l <= 700;
          n.t.position.set(0, 0, Z); n.isn.scale.y = 3.55; n.isn.position.set(.38, .55, 0); n.isn.material.color.copy(rk); n.isn.material.opacity = gor ? .55 + .4 * Math.min(1, v.P / 50) : .25; n.nk.material.color.copy(rk);
          const say = Math.max(2, Math.round(14 * Math.log10(H.n) / Math.log10(nM)) - 4);
          n.fo.forEach((f, j) => { f.visible = j < say; if (!f.visible) return; const u = (S.t * .5 + j / say) % 1; f.position.set(-1.4 + u * 3.5, .55, 0); f.material.color.copy(rk); f.scale.setScalar(.6 + .35 * H.E / 3); });
          YP.tag(S, 'SEC3E' + i, S._kisa ? `${fs(H.E, 2)} eV · ${fb(H.n)}/s` : `${LZ[v.z][0]} · E = ${fs(H.E, 2)} eV · ${fb(H.n)} foton/s`, V3(.8, .55, Z), 0, -24);
          adYaz('SEC3', i, ad[i], '', V3(-3, .6, Z), 0); });
        return { w: 5.4, h: 1 + n0 * .9 }; } }); }

  // =====================================================================
  // SEC4) NÜKLEER FİZİK — bağlanma enerjisi (kütle eksikliği)
  // =====================================================================
  { const CEK = { h2: ['Döteryum ²H', 1, 2, 2.014102], he4: ['Helyum ⁴He', 2, 4, 4.002603], c12: ['Karbon ¹²C', 6, 12, 12], fe56: ['Demir ⁵⁶Fe', 26, 56, 55.934937], u235: ['Uranyum ²³⁵U', 92, 235, 235.04393] }, MH = 1.007825, MN = 1.008665;
    const hes = v => { const [, Z, A, M] = CEK[v.c], dm = Z * MH + (A - Z) * MN - M, E = dm * 931.5, top = v.m / M * NA * E * 1.602e-13; return { Z, N: A - Z, A, dm, E, EA: E / A, top, tnt: top / 4.184e9 }; };
    yorumKonu({ sinav: 'SEC', konu: 'Nükleer Fizik', kod: 'SEC4', icon: '☢️', baslik: 'Bağlanma enerjisi ve kütle eksikliği',
      gorev: 'Çekirdeği ve örneğin kütlesini değiştir; kütle eksikliğini, çekirdeğin bağlanma enerjisini, nükleon başına bağlanma enerjisini ve örnekteki bütün çekirdekleri parçalamak için gereken enerjiyi gözle. Kırmızı: proton, gri: nötron.',
      v0: { c: 'he4', m: 1 }, data: [['1 u', '931,5 MeV/c²'], ['m(¹H)', '1,007825 u'], ['m<sub>n</sub>', '1,008665 u']],
      ibre: [{ k: 'm', ad: 'Örnek kütlesi (m)', min: 1, max: 100, adim: 1, yaz: v => `${fs(v)} g`, tb: 'm (g)' }],
      secim: [{ k: 'c', ad: 'Çekirdek', secenek: Object.keys(CEK).map(k => [k, CEK[k][0]]) }],
      hesap: hes,
      kartlar: (v, H) => [['Kütle eksikliği', `${fs(H.dm, 5)} u`, 'Δm = Z · m<sub>H</sub> + N · m<sub>n</sub> − M'], ['Bağlanma enerjisi', `${fs(H.E, 2)} MeV`, 'E = Δm · 931,5 MeV', 'p'], ['Nükleon başına', `${fs(H.EA, 3)} MeV`, 'E ÷ A (kararlılık ölçüsü)', 'g'],
        ['Proton · nötron', `${H.Z} · ${H.N}`, `A = ${H.A}`], ['Örnekteki toplam', `${fb(H.top)} J`, 'm ÷ M · N<sub>A</sub> · E'], ['TNT eşdeğeri', `${fs(H.tnt, 0)} ton`, '1 ton TNT ≈ 4,18 · 10⁹ J']],
      izle: [['EA', 'nükleon başına enerji'], ['top', 'toplam enerji']],
      cubuk: ['nükleon başına bağlanma', H => H.EA, x => `${fs(x, 3)} MeV`],
      bilgiEk: k => k === 'c' ? 'Nükleon başına bağlanma enerjisi demir civarında en büyüktür: hafifler birleşerek (füzyon), ağırlar bölünerek (fisyon) enerji verir.' : '',
      form: (v, H) => `${FM_('Δm = Z · m<sub>H</sub> + N · m<sub>n</sub> − M')} = ${H.Z} · 1,007825 + ${H.N} · 1,008665 − ${fs(CEK[v.c][3], 6)} = ${fs(H.dm, 5)} u<br>${FM_('E = Δm · c²')} = ${fs(H.dm, 5)} · 931,5 = ${G_(`${fs(H.E, 2)} MeV`)} &nbsp; ${F('E', 'A')} = ${G_(`${fs(H.EA, 3)} MeV`)}`,
      notlar: ['Çekirdeğin kütlesi, onu oluşturan proton ve nötronların kütleleri toplamından küçüktür. Aradaki fark (<b>kütle eksikliği</b>) E = mc² ile bağlanma enerjisine eşittir.', 'Nükleonları bir arada tutan <b>güçlü çekirdek kuvveti</b> çok kısa erimli ve çok güçlüdür; protonlar arasındaki elektriksel itmeyi yener.', 'Nükleon başına bağlanma enerjisi büyük olan çekirdek daha kararlıdır (en kararlı: ⁵⁶Fe civarı).', 'Füzyon (Güneş) ve fisyon (nükleer santral) bu enerji farkından yararlanır.'],
      sistemler: [
        { ad: 'Çekirdek farklı', L: [{ c: 'he4', m: 1 }, { c: 'c12', m: 1 }, { c: 'fe56', m: 1 }],
          y: `E ÷ A: 7,07 · 7,68 · 8,79 MeV → <b>M (demir) en kararlı</b><br>Bağlanma enerjisi: 28,3 · 92,2 · 492 MeV`, n: ['Yıldızların içinde füzyon demire kadar enerji üretir.'] },
        { ad: 'Füzyon mu fisyon mu?', L: [{ c: 'h2', m: 1 }, { c: 'he4', m: 1 }, { c: 'u235', m: 1 }],
          y: `E ÷ A: 1,11 · 7,07 · 7,59 MeV<br>K → L (iki döteryum birleşir): nükleon başına enerji artar → <b>füzyon enerji verir</b><br>M bölünürse ürünler ≈ 8,5 MeV/nükleon → <b>fisyon enerji verir</b>`, n: ['Her iki süreçte de daha sıkı bağlı çekirdekler oluşur.'] },
        { ad: 'Örnek kütlesi farklı (⁴He)', L: [{ c: 'he4', m: 1 }, { c: 'he4', m: 2 }, { c: 'he4', m: 4 }],
          y: `Nükleon başına enerji hepsinde 7,07 MeV<br>Toplam: 6,8 · 10¹¹ · 1,4 · 10¹² · 2,7 · 10¹² J (≈ 163 · 326 · 652 ton TNT) → kütleyle orantılı`, n: ['1 g helyumu parçalamak yüzlerce ton TNT\'lik enerji ister.'] }],
      kur(g) { adKur('SEC4'); const o = { S: [] }, mp = new THREE.MeshPhongMaterial({ color: 0xdc2626, shininess: 60 }), mn = new THREE.MeshPhongMaterial({ color: 0x9ca3af, shininess: 60 }), geo = new THREE.SphereGeometry(1, 10, 8);
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); const tz = []; for (let j = 0; j < 235; j++) { const m = new THREE.Mesh(geo, mn); t.add(m); tz.push(m); }
          const ay = silindir(t, .03, .03, 1, 0x6b7280, 0, 0, 0, { edge: false }); silindir(t, .25, .25, .05, 0x374151, 0, -.975, 0);   /* model standı */
          o.S.push({ t, tz, ay, mp, mn, ah: '' }); [['E', '#a16207']].forEach(([q, c]) => etiket('SEC4' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const RR = v => .14 * Math.cbrt(CEK[v.c][2]) + .1, D = YP.diz(L.map(v => RR(v) + .2), .7);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], R = RR(v), r = R / Math.cbrt(H.A) * .95;
          n.t.position.set(X, 1, 0); n.t.rotation.y = S.t * .3; n.ay.scale.y = 1 - R; n.ay.position.y = -(1 - R) / 2 - R;
          if (n.ah !== v.c) { n.ah = v.c; const p = kureNokta(H.A, R - r * .6); n.tz.forEach((m, j) => { m.visible = j < H.A; if (!m.visible) return; m.position.copy(p[j]); m.scale.setScalar(r); m.material = (j * 7919 % H.A) < H.Z ? o.S[i].mp : o.S[i].mn; }); }
          YP.tag(S, 'SEC4E' + i, S._kisa ? `${fs(H.EA, 2)} MeV` : `E ÷ A = ${fs(H.EA, 2)} MeV`, V3(X, 1 - R, 0), 0, 26);
          adYaz('SEC4', i, ad[i], S._kisa || ad[i].length === 1 ? '' : CEK[v.c][0], V3(X, 1 + R, 0), -26); });
        return { w: D.w, h: 1.8, cy: 1 }; } }); }

  // =====================================================================
  // SEC5) PARÇACIK FİZİĞİ VE STANDART MODEL — hadronların kuark yapısı
  // =====================================================================
  { const QK = { u: ['u', 2 / 3, 0x2563eb], d: ['d', -1 / 3, 0x16a34a], s: ['s', -1 / 3, 0xdc2626], ub: ['ū', -2 / 3, 0x2563eb], db: ['đ', 1 / 3, 0x16a34a], sb: ['s̄', 1 / 3, 0xdc2626] };
    const HD = { p: ['Proton', ['u', 'u', 'd'], 938.3], n: ['Nötron', ['u', 'd', 'd'], 939.6], dpp: ['Δ⁺⁺', ['u', 'u', 'u'], 1232], om: ['Ω⁻', ['s', 's', 's'], 1672], pi: ['Pion π⁺', ['u', 'db'], 139.6], k: ['Kaon K⁺', ['u', 'sb'], 493.7] };
    const RK = [0xef4444, 0x22c55e, 0x3b82f6];   // renk yükü: kırmızı, yeşil, mavi
    const kesir = q => Math.abs(q) < 1e-9 ? '0' : `${q < 0 ? '−' : '+'}${F(String(Math.round(Math.abs(q) * 3)), '3')}`;
    const hes = v => { const [, qs, m] = HD[v.h], Q = qs.reduce((a, k) => a + QK[k][1], 0), g = 1 / Math.sqrt(1 - v.b * v.b); return { Q: Math.round(Q * 3) / 3, B: qs.length === 3 ? 1 : 0, m, E: g * m, Ek: (g - 1) * m, p: g * m * v.b, sq: qs.filter(k => k === 's').length - qs.filter(k => k === 'sb').length }; };
    yorumKonu({ sinav: 'SEC', konu: 'Parçacık Fiziği ve Standart Model', kod: 'SEC5', icon: '🔬', baslik: 'Kuarklardan hadronlar',
      gorev: 'Hadronu ve hızını değiştir; kuark yapısını, toplam yükü, baryon sayısını ve parçacığın toplam enerjisini gözle. Kuarkların üstündeki halka renk yükünü gösterir (baryonda kırmızı + yeşil + mavi = renksiz).',
      v0: { h: 'p', b: .5 }, data: [['u', '+2/3 e'], ['d, s', '−1/3 e']],
      ibre: [{ k: 'b', ad: 'Hız (v ÷ c)', min: 0, max: .99, adim: .01, yaz: v => `${fs(v, 2)} c`, tb: 'v', tf: v => `${fs(v, 2)} c` }],
      secim: [{ k: 'h', ad: 'Hadron', secenek: Object.keys(HD).map(k => [k, `${HD[k][0]} (${HD[k][1].map(q => QK[q][0]).join('')})`]) }],
      hesap: hes,
      kartlar: (v, H) => [['Kuark yapısı', HD[v.h][1].map(q => QK[q][0]).join(' '), H.B ? 'baryon: 3 kuark' : 'mezon: kuark + karşı kuark', 'p'], ['Toplam yük', `${H.Q > 0 ? '+' : ''}${fs(H.Q, 0)} e`, 'kuark yükleri toplamı'], ['Baryon sayısı', `${H.B}`, 'kuark +⅓, karşı kuark −⅓'],
        ['Durgun kütle', `${fs(H.m, 1)} MeV/c²`, 'kuarkların kütlelerinden çok büyük'], ['Toplam enerji', `${fs(H.E, 1)} MeV`, 'E = γ · mc²', 'g'], ['Garip (s) kuark', `${H.sq}`, H.sq ? 'garip parçacık' : '']],
      izle: [['E', 'toplam enerji'], ['Q', 'yük']],
      cubuk: ['toplam enerji', H => H.E, x => `${fs(x, 0)} MeV`],
      bilgiEk: k => k === 'h' ? 'Kuarklar tek başına bulunamaz; yalnız renksiz gruplar hâlinde (3 kuark ya da kuark + karşı kuark) görülür.' : 'Hız arttıkça toplam enerji γ ile artar; kütle aynı kalır.',
      form: (v, H) => `Yük: ${HD[v.h][1].map(q => kesir(QK[q][1])).join(' ')} = ${G_(`${H.Q > 0 ? '+' : ''}${fs(H.Q, 0)} e`)}<br>${FM_('E = γ · m · c²')} = ${fs(1 / Math.sqrt(1 - v.b * v.b), 3)} · ${fs(H.m, 1)} = ${G_(`${fs(H.E, 1)} MeV`)}`,
      notlar: ['<b>Standart Model:</b> madde 6 kuark (u, d, s, c, b, t) ve 6 leptondan (elektron, müon, tau ve nötrinoları) oluşur; kuvvetleri ayar bozonları taşır (foton, W/Z, gluon). Higgs bozonu kütleyi açıklar.', 'Kuarklar kesirli yük taşır: u +⅔e, d ve s −⅓e. Karşı kuarkın yükü zıttır.', '<b>Baryon</b> = 3 kuark (proton uud, nötron udd); <b>mezon</b> = kuark + karşı kuark (π⁺ = u đ).', 'Kuarkları bağlayan güçlü kuvveti <b>gluonlar</b> taşır; protonun kütlesinin çoğu kuarkların kütlesinden değil bu bağlanma enerjisinden gelir.'],
      sistemler: [
        { ad: 'Baryonlar', L: [{ h: 'p', b: .5 }, { h: 'n', b: .5 }, { h: 'dpp', b: .5 }],
          y: `uud: ⅔ + ⅔ − ⅓ = +1 · udd: ⅔ − ⅓ − ⅓ = 0 · uuu: +2<br>→ <b>Q<sub>M</sub> > Q<sub>K</sub> > Q<sub>L</sub></b> · baryon sayısı hepsinde 1`, n: ['Nötron yüksüzdür ama yüklü kuarklardan oluşur.'] },
        { ad: 'Mezon mu baryon mu?', L: [{ h: 'pi', b: .5 }, { h: 'k', b: .5 }, { h: 'p', b: .5 }],
          y: `K (u đ) ve L (u s̄): 2 parçacık → mezon, baryon sayısı 0 · M (uud) baryon, B = 1<br>Hepsinin yükü +1 · kütleler 140 · 494 · 938 MeV/c²`, n: ['K⁺ bir garip (s̄) karşı kuark içerir.'] },
        { ad: 'Hız farklı (proton)', L: [{ h: 'p', b: .5 }, { h: 'p', b: .9 }, { h: 'p', b: .99 }],
          y: `γ: 1,155 · 2,294 · 7,089 → E: 1083 · 2153 · 6651 MeV<br>→ <b>E<sub>M</sub> > E<sub>L</sub> > E<sub>K</sub></b> (kuark yapısı ve yük değişmez)`, n: ['Hızlandırıcılarda protonlar ışık hızına çok yaklaştırılır (LHC: γ ≈ 7000).'] }],
      kur(g) { adKur('SEC5'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const tb = new THREE.Mesh(new THREE.SphereGeometry(.7, 28, 20), new THREE.MeshPhongMaterial({ color: 0xfef3c7, transparent: true, opacity: .25, depthWrite: false })); tb.position.y = 1; t.add(tb);
          const qk = [0, 1, 2].map(() => { const m = FZ.metalTop(t, .17, 0, 1, 0, 0x2563eb); const h = new THREE.Mesh(new THREE.TorusGeometry(.22, .03, 8, 24), new THREE.MeshBasicMaterial({ color: 0xef4444 })); t.add(h); return { m, h }; });
          const gl = [0, 1, 2].map(() => { const l = ipK(t, 0xf59e0b); return l; });
          o.S.push({ t, qk, gl }); [['Q', '#a16207'], ['a', '#1d4ed8'], ['b', '#1d4ed8'], ['c', '#1d4ed8']].forEach(([q, c]) => etiket('SEC5' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => .8), 1.1);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], qs = HD[v.h][1], k = qs.length;
          n.t.position.set(X, 0, 0); const ps = [];
          n.qk.forEach((q, j) => { const on = j < k; q.m.visible = q.h.visible = on; if (!on) return; const a = S.t * .6 + j * 2 * Math.PI / k, p = V3(.33 * Math.cos(a), 1 + .33 * Math.sin(a) * .6, .33 * Math.sin(a) * .8); q.m.position.copy(p); q.m.material.color.setHex(QK[qs[j]][2]); q.h.position.copy(p); q.h.lookAt(p.clone().add(V3(0, 0, 1)));
            q.h.material.color.setHex(k === 3 ? RK[j] : (j ? 0x0ea5e9 : 0xef4444)); ps.push(p); });   // mezonda renk + karşı renk (camgöbeği = karşı kırmızı)
          n.gl.forEach((l, j) => { const on = j < (k === 3 ? 3 : 1); l.visible = on; if (!on) return; const a = ps[j], b = ps[(j + 1) % k], pts = []; for (let q = 0; q <= 20; q++) { const u = q / 20, w = .03 * Math.sin(u * 30 + S.t * 8); pts.push(a.clone().lerp(b, u).add(V3(0, w, 0))); } ipY(l, pts); });
          YP.tag(S, 'SEC5Q' + i, S._kisa ? `${H.Q > 0 ? '+' : ''}${fs(H.Q, 0)} e<br>${fs(H.E, 0)} MeV` : `${HD[v.h][1].map(q => QK[q][0]).join(' ')} · Q = ${H.Q > 0 ? '+' : ''}${fs(H.Q, 0)} e<br>E = ${fs(H.E, 0)} MeV`, V3(X, .3, 0), 0, 28);
          adYaz('SEC5', i, ad[i], S._kisa || ad[i].length === 1 ? HD[v.h][0] : HD[v.h][0], V3(X, 1.7, 0), -26); });
        return { w: D.w, h: 1.8, cy: 1 }; } }); }

  // =====================================================================
  // SEC6) KUANTUM HESAPLAMA — Bloch küresinde kübit
  // =====================================================================
  { const hes = v => { const t = v.th * Math.PI / 180, p0 = Math.cos(t / 2) ** 2; return { p0, p1: 1 - p0, a: Math.cos(t / 2), b: Math.sin(t / 2), dur: Math.pow(2, v.n) }; };
    yorumKonu({ sinav: 'SEC', konu: 'Kuantum Hesaplama', kod: 'SEC6', icon: '💠', baslik: 'Kübit ve ölçüm olasılıkları',
      gorev: 'Kübitin Bloch küresindeki açılarını (θ, φ) ve kübit sayısını değiştir; ölçümde 0 ya da 1 bulma olasılığını ve kübitlerin birlikte tutabileceği durum sayısını gözle. Ok kübitin durumunu, çubuklar ölçüm olasılıklarını gösterir.',
      v0: { th: 90, ph: 0, n: 1 },
      ibre: [{ k: 'th', ad: 'Kutup açısı (θ)', min: 0, max: 180, adim: 5, yaz: v => `${fs(v)}°`, tb: 'θ', hizli: [['|0⟩', 0], ['eşit', 90], ['|1⟩', 180]] }, { k: 'ph', ad: 'Faz açısı (φ)', min: 0, max: 360, adim: 15, yaz: v => `${fs(v)}°`, tb: 'φ' },
        { k: 'n', ad: 'Kübit sayısı (n)', min: 1, max: 10, adim: 1, yaz: v => `${fs(v)}`, tb: 'n' }],
      hesap: hes,
      kartlar: (v, H) => [['0 bulma olasılığı', `% ${fs(H.p0 * 100, 1)}`, 'P(0) = cos²(θ ÷ 2)', 'p'], ['1 bulma olasılığı', `% ${fs(H.p1 * 100, 1)}`, 'P(1) = sin²(θ ÷ 2)'], ['Durum', `${fs(H.a, 3)}|0⟩ + ${fs(H.b, 3)}·e<sup>i${fs(v.ph)}°</sup>|1⟩`, 'üst üste binme'],
        ['Durum sayısı', `${fb(H.dur)}`, '2ⁿ (aynı anda)', 'g'], ['Faz', `${fs(v.ph)}°`, 'olasılığı değiştirmez, girişimi değiştirir'], ['Ölçümden sonra', 'kesin 0 ya da 1', 'üst üste binme bozulur']],
      izle: [['p0', 'P(0)'], ['dur', 'durum sayısı']],
      cubuk: ['P(0)', H => H.p0 * 100, x => `% ${fs(x, 1)}`],
      bilgiEk: k => k === 'ph' ? 'Faz açısı tek ölçümde olasılıkları değiştirmez ama kuantum kapılarında girişimle sonucu belirler.' : k === 'n' ? 'Her kübit eklendiğinde birlikte temsil edilebilen durum sayısı iki katına çıkar.' : '',
      form: (v, H) => `${FM_('|ψ⟩ = cos(θ ÷ 2)|0⟩ + e<sup>iφ</sup> · sin(θ ÷ 2)|1⟩')}<br>P(0) = cos²(${fs(v.th / 2, 1)}°) = ${G_(`% ${fs(H.p0 * 100, 1)}`)} · P(1) = ${G_(`% ${fs(H.p1 * 100, 1)}`)} &nbsp; ${FM_('N = 2ⁿ')} = ${G_(fb(H.dur))}`,
      notlar: ['Klasik bit ya 0 ya 1\'dir. <b>Kübit</b> ise 0 ile 1\'in <b>üst üste binmesi</b> olabilir; durumu Bloch küresindeki bir okla gösterilir.', 'Ölçüm yapılınca kübit kesin olarak 0 ya da 1 bulunur; olasılıklar genliklerin karesidir.', 'n kübit birlikte 2ⁿ durumun üst üste binmesinde bulunabilir; <b>dolanıklık</b> kübitleri birbirine bağlar.', 'Kuantum bilgisayarlar bazı problemlerde (çarpanlara ayırma, molekül benzetimi) klasik bilgisayarlardan çok hızlıdır; ama her işte değil.'],
      sistemler: [
        { ad: 'Kutup açısı farklı', L: [{ th: 0, ph: 0, n: 1 }, { th: 90, ph: 0, n: 1 }, { th: 180, ph: 0, n: 1 }],
          y: `P(0): %100 · %50 · %0 → K kesin 0, M kesin 1, <b>L eşit üst üste binme</b>`, n: ['θ = 90° durumu Hadamard kapısıyla elde edilir.'] },
        { ad: 'Faz farklı (θ = 60°)', L: [{ th: 60, ph: 0, n: 1 }, { th: 60, ph: 90, n: 1 }, { th: 60, ph: 180, n: 1 }],
          y: `P(0) = cos²30° = %75 (hepsinde) → <b>P<sub>K</sub> = P<sub>L</sub> = P<sub>M</sub></b><br>Oklar ekvator çevresinde farklı yönlerde: faz farklı`, n: ['Faz, girişim olan algoritmalarda sonucu değiştirir.'] },
        { ad: 'Kübit sayısı farklı', L: [{ th: 90, ph: 0, n: 1 }, { th: 90, ph: 0, n: 2 }, { th: 90, ph: 0, n: 10 }],
          y: `Durum sayısı 2ⁿ: 2 · 4 · 1024 → <b>M en büyük</b><br>300 kübit, evrendeki atom sayısından çok durumu birlikte tutar.`, n: ['Bu üstel büyüme kuantum hesaplamanın gücünün kaynağıdır.'] }],
      kur(g) { adKur('SEC6'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const kr = new THREE.Mesh(new THREE.SphereGeometry(.7, 28, 20), new THREE.MeshPhongMaterial({ color: 0xbfdbfe, transparent: true, opacity: .22, depthWrite: false })); kr.position.y = 1.2; t.add(kr);
          const ek = new THREE.Mesh(new THREE.TorusGeometry(.7, .008, 6, 64), new THREE.MeshBasicMaterial({ color: 0x64748b })); ek.rotation.x = Math.PI / 2; ek.position.y = 1.2; t.add(ek);
          silindir(t, .006, .006, 1.6, 0x334155, 0, 1.2, 0, { edge: false }); kutu(t, .3, .3, .3, 0x374151, 0, .15, 0); silindir(t, .03, .03, .3, 0x6b7280, 0, .4, 0, { edge: false });
          const b0 = kutu(t, .2, 1, .12, 0x1d4ed8, .95, .5, 0), b1 = kutu(t, .2, 1, .12, 0xdc2626, 1.25, .5, 0);
          o.S.push({ t, b0, b1, ok_: ok(0x7c3aed, 'SEC6o' + i) }); [['P', '#a16207'], ['z', '#334155'], ['b', '#334155']].forEach(([q, c]) => etiket('SEC6' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => 1), 1.4);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], t = v.th * Math.PI / 180, p = v.ph * Math.PI / 180;
          n.t.position.set(X, 0, 0); const d = V3(Math.sin(t) * Math.cos(p), Math.cos(t), -Math.sin(t) * Math.sin(p));
          YP.ok(S, n.ok_, V3(X, 1.2, 0), d, .68);
          n.b0.scale.y = Math.max(.01, H.p0); n.b0.position.y = .5 * H.p0 + .01; n.b1.scale.y = Math.max(.01, H.p1); n.b1.position.y = .5 * H.p1 + .01;
          if (ayrinti(S, L, i)) { YP.tag(S, 'SEC6z' + i, '|0⟩', V3(X, 1.9, 0), 28, 0); YP.tag(S, 'SEC6b' + i, '|1⟩', V3(X, .5, 0), 28, 0); }
          YP.tag(S, 'SEC6P' + i, S._kisa ? `%${fs(H.p0 * 100, 0)} · %${fs(H.p1 * 100, 0)}${v.n > 1 ? ` · 2ⁿ = ${fb(H.dur)}` : ''}` : `P(0) = %${fs(H.p0 * 100, 1)}<br>P(1) = %${fs(H.p1 * 100, 1)}${v.n > 1 ? `<br>${v.n} kübit: ${fb(H.dur)} durum` : ''}`, V3(X + .4, 0, .3), 0, 24);
          adYaz('SEC6', i, ad[i], '', V3(X, 2, 0), -26); });
        return { w: D.w + .6, h: 2.2, cx: .3 }; } }); }

  // =====================================================================
  // SEC7) ASTROFİZİK VE KOZMOLOJİ — Hubble yasası ve kırmızıya kayma
  // =====================================================================
  { const LH = 656.3;   // hidrojen Hα çizgisi
    const hes = v => { const hz = v.H * v.d, z = hz / 299792, l = LH * (1 + z); return { v: hz, z, l, yas: 977.8 / v.H, t: v.d * 3.262 }; };
    yorumKonu({ sinav: 'SEC', konu: 'Astrofizik ve Kozmoloji', kod: 'SEC7', icon: '🌌', baslik: 'Genişleyen evren',
      gorev: 'Gökadanın uzaklığını ve Hubble sabitini değiştir; gökadanın bizden uzaklaşma hızını, kırmızıya kaymayı (hidrojen çizgisinin yeni dalga boyu) ve evrenin yaklaşık yaşını gözle.',
      v0: { d: 300, H: 70 }, data: [['1 Mpc', '3,26 milyon ışık yılı'], ['Hα', '656,3 nm']], yukari: .6,
      ibre: [{ k: 'd', ad: 'Uzaklık (d)', min: 10, max: 1000, adim: 10, yaz: v => `${fs(v)} Mpc`, tb: 'd (Mpc)' }, { k: 'H', ad: 'Hubble sabiti (H₀)', min: 60, max: 80, adim: 1, yaz: v => `${fs(v)} km/s/Mpc`, tb: 'H₀' }],
      hesap: hes,
      kartlar: (v, H) => [['Uzaklaşma hızı', `${fs(H.v, 0)} km/s`, 'v = H₀ · d', 'p'], ['Kırmızıya kayma (z)', `${fs(H.z, 4)}`, 'z ≈ v ÷ c (küçük z)'], ['Hα çizgisi', `${fs(H.l, 1)} nm`, 'λ = λ₀ · (1 + z)', 'g'],
        ['Evrenin yaşı (yaklaşık)', `${fs(H.yas, 1)} milyar yıl`, 't ≈ 1 ÷ H₀'], ['Işığın yolculuğu', `${fs(H.t, 0)} milyon yıl`, 'yaklaşık'], ['Yön', 'uzaklaşıyor', 'her yönde']],
      izle: [['v', 'uzaklaşma hızı'], ['l', 'gözlenen dalga boyu']],
      cubuk: ['uzaklaşma hızı', H => H.v, x => `${fs(x, 0)} km/s`],
      bilgiEk: k => k === 'H' ? 'Hubble sabiti büyüdükçe evren daha hızlı genişliyor demektir; geriye doğru hesaplanan yaş küçülür.' : 'Uzaktaki gökada daha hızlı uzaklaşır: tayf çizgileri daha çok kırmızıya kayar.',
      form: (v, H) => `${FM_('v = H₀ · d')} = ${fs(v.H)} · ${fs(v.d)} = ${G_(`${fs(H.v, 0)} km/s`)}<br>${FM_(`z = ${F('v', 'c')}`)} = ${fs(H.z, 4)} → ${FM_('λ = λ₀ · (1 + z)')} = ${G_(`${fs(H.l, 1)} nm`)} &nbsp; ${FM_(`t ≈ ${F('1', 'H₀')}`)} = ${fs(H.yas, 1)} milyar yıl`,
      notlar: ['<b>Hubble yasası:</b> gökadalar bizden uzaklıklarıyla orantılı hızla uzaklaşır (v = H₀ · d). Bu, uzayın kendisinin genişlediğini gösterir; biz merkezde değiliz.', 'Uzaklaşan kaynağın ışığı <b>kırmızıya kayar</b>: tayf çizgileri uzun dalga boylarına kayar.', 'Genişlemeyi geriye sararsak evrenin yaklaşık 13,8 milyar yıl önce çok sıcak ve yoğun bir durumdan (Büyük Patlama) başladığı bulunur.', 'Kozmik mikrodalga arka plan ışıması (≈ 2,7 K) Büyük Patlama\'nın kalıntısıdır.'],
      sistemler: [
        { ad: 'Uzaklık farklı', L: [{ d: 100, H: 70 }, { d: 300, H: 70 }, { d: 600, H: 70 }],
          y: `v: 7000 · 21000 · 42000 km/s → <b>v<sub>M</sub> > v<sub>L</sub> > v<sub>K</sub></b><br>Hα: 671,6 · 702,3 · 748,2 nm (giderek kırmızıya)`, n: ['Uzaklık 2 katına çıkınca hız da 2 katına çıkar.'] },
        { ad: 'Hubble sabiti farklı', L: [{ d: 300, H: 60 }, { d: 300, H: 70 }, { d: 300, H: 80 }],
          y: `t ≈ ${F('1', 'H₀')}: 16,3 · 14,0 · 12,2 milyar yıl → <b>t<sub>K</sub> > t<sub>L</sub> > t<sub>M</sub></b><br>Hız: 18000 · 21000 · 24000 km/s`, n: ['H₀\'ın kesin değeri bugün hâlâ tartışılmaktadır (≈ 67–73).'] },
        { ad: 'Kırmızıya kayma', L: [{ d: 200, H: 70 }, { d: 400, H: 70 }, { d: 800, H: 70 }],
          y: `z: 0,047 · 0,093 · 0,187 → Hα: 686,9 · 717,6 · 778,9 nm<br>M\'nin Hα çizgisi kızılötesine kaymıştır (> 700 nm)`, n: ['Çok uzak gökadaların görünür ışığı kızılötesinde gözlenir (James Webb teleskobu).'] }],
      kur(g) { adKur('SEC7'); const o = { S: [] }; const sm = FZ.gokada(g, 0xfde68a, 2.2); sm.position.set(-3, .8, 0); o.sm = sm;
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); const gk = FZ.gokada(t, 0xfca5a5, 2.4);
          const ty = new THREE.Group(); t.add(ty); const sp = kutu(ty, 1.6, .16, .02, 0x111827, 0, 0, 0, { edge: false });
          const cz = kutu(ty, .025, .16, .03, 0xff0000, 0, 0, .01, { edge: false }), cz0 = kutu(ty, .015, .2, .03, 0xffffff, 0, 0, .012, { edge: false });
          const cv = document.createElement('canvas'); cv.width = 128; cv.height = 2; const cx = cv.getContext('2d'); for (let x = 0; x < 128; x++) { cx.fillStyle = '#' + dalgaRengi(400 + x / 127 * 400).getHexString(); cx.fillRect(x, 0, 1, 2); }
          const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; sp.material = new THREE.MeshBasicMaterial({ map: tx });
          o.S.push({ t, gk, ty, cz, cz0, ov: ok(0xdc2626, 'SEC7v' + i) }); [['v', '#dc2626'], ['l', '#a16207']].forEach(([q, c]) => etiket('SEC7' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const n0 = L.length, dM = Math.max(...L.map(v => v.d)), vM = Math.max(...Hs.map(H => H.v));
        o.sm.rotation.y = S.t * .1;
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], Z = zDiz(i, n0, 2.2), x = -2.4 + 4.6 * v.d / dM * (1 + .02 * Math.sin(S.t));
          n.t.position.set(0, 0, Z); n.gk.position.set(x, .8, 0); n.gk.rotation.y = S.t * .15; n.ty.position.set(x, 1.35, 0);
          n.cz.position.x = ((H.l - 400) / 400 - .5) * 1.6; n.cz0.position.x = ((LH - 400) / 400 - .5) * 1.6; n.cz.material.color.copy(dalgaRengi(H.l));
          YP.ok(S, n.ov, V3(x + .5, .8, Z), V3(1, 0, 0), .8 * H.v / vM);
          YP.tag(S, 'SEC7v' + i, S._kisa ? `${fs(H.v, 0)} km/s` : `v = ${fs(H.v, 0)} km/s · Hα ${fs(H.l, 1)} nm`, V3(x, .8, Z), 0, 48);
          adYaz('SEC7', i, ad[i], '', V3(-2.5, .8, Z), -20); });
        return { w: 6.6, h: 1.2 + n0 * 1.1, cx: .2 }; } }); }

  // =====================================================================
  // SEC8) GENEL GÖRELİLİK VE KARA DELİKLER — olay ufku ve kütle çekimsel zaman genişlemesi
  // =====================================================================
  { const G = 6.674e-11, MS = 1.989e30;
    const hes = v => { const Rs = 2 * G * v.M * MS / (C * C) / 1000, f = 1 / Math.sqrt(1 - 1 / v.r); return { Rs, r: v.r * Rs, f, t: 60 / f, ps: 1.5 * Rs }; };
    yorumKonu({ sinav: 'SEC', konu: 'Genel Görelilik ve Kara Delikler', kod: 'SEC8', icon: '🕳️', baslik: 'Olay ufku ve zamanın yavaşlaması',
      gorev: 'Kara deliğin kütlesini (Güneş kütlesi cinsinden) ve saatin kara deliğe uzaklığını (olay ufku yarıçapı cinsinden) değiştir; olay ufkunun yarıçapını ve saatin uzaktaki gözlemciye göre ne kadar yavaş işlediğini gözle.',
      v0: { M: 10, r: 3 }, data: [['G', '6,67 · 10⁻¹¹ N·m²/kg²'], ['M<sub>Güneş</sub>', '1,99 · 10³⁰ kg']], yukari: .6,
      ibre: [{ k: 'M', ad: 'Kütle (M)', min: 1, max: 30, adim: 1, yaz: v => `${fs(v)} M<sub>☉</sub>`, tb: 'M (M☉)' }, { k: 'r', ad: 'Saatin uzaklığı (r ÷ R<sub>s</sub>)', min: 1.1, max: 10, adim: .1, yaz: v => `${fs(v, 1)} R<sub>s</sub>`, tb: 'r', tf: v => `${fs(v, 1)} R<sub>s</sub>` }],
      hesap: hes,
      kartlar: (v, H) => [['Olay ufku (R<sub>s</sub>)', `${fs(H.Rs, 2)} km`, 'R<sub>s</sub> = 2GM ÷ c²', 'p'], ['Saatin uzaklığı', `${fs(H.r, 1)} km`, 'merkezden'], ['Zaman yavaşlama çarpanı', `${fs(H.f, 3)}`, '1 ÷ √(1 − R<sub>s</sub> ÷ r)', 'g'],
        ['Uzakta 1 dakikada', `${fs(H.t, 1)} s`, 'saatin işlediği süre'], ['Foton küresi', `${fs(H.ps, 2)} km`, '1,5 · R<sub>s</sub>'], ['Kaçış', 'ışık bile kaçamaz', 'olay ufkunun içinden']],
      izle: [['Rs', 'olay ufku'], ['f', 'zaman çarpanı']],
      cubuk: ['zaman çarpanı', H => H.f, x => fs(x, 3)],
      bilgiEk: k => k === 'M' ? 'Olay ufkunun yarıçapı kütleyle doğru orantılıdır.' : 'Saat olay ufkuna yaklaştıkça uzaktaki gözlemciye göre giderek daha yavaş işler.',
      form: (v, H) => `${FM_(`R<sub>s</sub> = ${F('2 · G · M', 'c²')}`)} = ${G_(`${fs(H.Rs, 2)} km`)} (Güneş için ≈ 2,95 km)<br>${FM_(`Δt<sub>uzak</sub> = ${F('Δt', '√(1 − R<sub>s</sub> ÷ r)')}`)} → çarpan = ${F('1', `√(1 − ${F('1', fs(v.r, 1))})`)} = ${G_(fs(H.f, 3))}`,
      notlar: ['<b>Genel görelilik:</b> kütle uzay-zamanı büker; cisimler (ve ışık) bu bükülmüş uzay-zamanda en kısa yolları izler. Kütle çekim bir "kuvvet" gibi görünür.', '<b>Kara delik:</b> kütlesi olay ufku yarıçapından (R<sub>s</sub>) küçük bir bölgeye sıkışmış cisim. Olay ufkunun içinden ışık bile kaçamaz.', 'Güçlü kütle çekim alanında saatler <b>yavaş</b> işler (kütle çekimsel zaman genişlemesi). GPS uyduları bu etki için düzeltme yapar.', 'Kara deliklerin birleşmesinden çıkan kütle çekim dalgaları 2015\'te LIGO ile algılandı.'],
      sistemler: [
        { ad: 'Kütle farklı', L: [{ M: 1, r: 3 }, { M: 10, r: 3 }, { M: 30, r: 3 }],
          y: `R<sub>s</sub>: 2,95 · 29,5 · 88,6 km → <b>R<sub>M</sub> > R<sub>L</sub> > R<sub>K</sub></b> (kütleyle orantılı)<br>r = 3R<sub>s</sub> olduğundan zaman çarpanı hepsinde 1,225`, n: ['Güneş kara delik olsaydı yarıçapı yalnız 3 km olurdu.'] },
        { ad: 'Uzaklık farklı (10 M☉)', L: [{ M: 10, r: 1.5 }, { M: 10, r: 3 }, { M: 10, r: 10 }],
          y: `Çarpan: 1,732 · 1,225 · 1,054 → <b>K\'deki saat en yavaş</b><br>Uzakta 60 s geçerken saatler: 34,6 · 49,0 · 56,9 s`, n: ['Uzaklaştıkça etki azalır, çok uzakta saat normal işler.'] },
        { ad: 'Olay ufkuna yakın (1 M☉)', L: [{ M: 1, r: 1.1 }, { M: 1, r: 2 }, { M: 1, r: 4 }],
          y: `Çarpan: 3,317 · 1,414 · 1,155 → r → R<sub>s</sub> iken çarpan → ∞<br>Uzaktaki gözlemci olay ufkuna düşen saatin durduğunu görür.`, n: ['Düşen kişi ise kendi saatini normal işliyor görür.'] }],
      kur(g) { adKur('SEC8'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const kd = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 22), new THREE.MeshBasicMaterial({ color: 0x000000 })); t.add(kd);
          const ds = new THREE.Mesh(new THREE.RingGeometry(1.3, 2.6, 64), new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false })); ds.rotation.x = -Math.PI / 2 + .15; t.add(ds);
          const fk = new THREE.Mesh(new THREE.TorusGeometry(1.5, .02, 6, 72), new THREE.MeshBasicMaterial({ color: 0xfacc15 })); fk.rotation.x = Math.PI / 2; t.add(fk);
          const sa = new THREE.Group(); t.add(sa); silindir(sa, .14, .14, .05, 0xe5e7eb, 0, 0, 0).rotation.x = Math.PI / 2; const ib = kutu(sa, .015, .11, .02, 0x111827, 0, .05, .03, { edge: false }); ib.geometry.translate(0, .0, 0);
          o.S.push({ t, kd, ds, fk, sa, ib, a: 0 }); [['f', '#a16207']].forEach(([q, c]) => etiket('SEC8' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad, dt) { const sk = .55 / Math.cbrt(Math.max(...L.map(v => v.M))), Rv = v => Math.max(.12, .5 * Math.cbrt(v.M) * sk * 1.6), D = YP.diz(L.map(v => Math.max(Rv(v) * 2.6, Rv(v) * v.r) + .2), .5);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], R = Rv(v);
          n.t.position.set(X, 1.3, 0); n.kd.scale.setScalar(R); n.ds.scale.setScalar(R); n.ds.rotation.z = S.t * .3; n.fk.scale.setScalar(R);
          n.sa.position.set(v.r * R, 0, 0); n.a -= (dt || 0) * 2 / H.f; n.ib.rotation.z = n.a;   // saatin ibresi çarpan kadar yavaş döner
          YP.tag(S, 'SEC8f' + i, S._kisa ? `${fs(H.Rs, 2)} km<br>× ${fs(H.f, 3)}` : `R<sub>s</sub> = ${fs(H.Rs, 2)} km<br>çarpan ${fs(H.f, 3)}`, V3(X, 1.3 - Math.max(R * 1.6, .4), .4), 0, 24);
          adYaz('SEC8', i, ad[i], '', V3(X, 1.3 + Math.max(R * 1.3, .4), 0), -26); });
        return { w: D.w, h: 2.4, cy: 1.3 }; } }); }
})();
