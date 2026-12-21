/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// ÜNİVERSİTE · SİSTEMİ YORUMLA (1. bölüm). Motor: konular/yorum_motor.js, yardımcılar: konular/yorum_ayt.js
(function () {
  const { V3, kutu, silindir, ok, etiket, THREE, F } = FZ, YP = FZ.YP, fs = YP.fs, fb = YP.fb;
  const { et, adYaz, adKur, kenar, hayalet, FM_, G_, ayrinti, yorumKonu } = YP.yard;
  const zDiz = (i, n, ara) => (i - (n - 1) / 2) * ara;
  const C = 2.998e8, H_ = 6.626e-34, HB = 1.0546e-34, QE = 1.602e-19, ME = 9.109e-31, MP = 1.6726e-27, MA = 6.644e-27, EPS = 8.854e-12;
  const DR = [[380, .78], [440, .66], [490, .5], [510, .33], [580, .16], [620, .07], [645, 0], [700, 0]], dalgaRengi = l => { const c = new THREE.Color(); if (l < 380) c.setHSL(.78, .9, .45); else if (l > 700) c.setHSL(0, .9, .3); else { let j = 0; while (l > DR[j + 1][0]) j++; const [a, ha] = DR[j], [b, hb] = DR[j + 1]; c.setHSL(ha + (hb - ha) * (l - a) / (b - a), 1, .5); } return c; };
  const parla = (m, renk, g = 1) => { m.material.emissive = new THREE.Color(renk); m.material.emissiveIntensity = g; return m; };

  // Kalın çizgi (şerit): eğrileri (dalga fonksiyonu, EM dalga) görünür kalınlıkta çizer. pn: eğrinin bulunduğu düzlemin normali
  const serit = (g, renk, n, w = .03, pn = V3(0, 0, 1)) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); const idx = [];
    for (let i = 0; i < n - 1; i++) { const a = 2 * i; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: renk, side: THREE.DoubleSide })); m.frustumCulled = false; m.userData = { n, w, pn }; g.add(m); return m; };
  const seritYap = (m, pts) => { const { n, w, pn } = m.userData, A = m.geometry.attributes.position, t = V3(), o = V3();
    for (let i = 0; i < n; i++) { const p = pts[Math.min(i, pts.length - 1)], a = pts[Math.max(0, Math.min(i, pts.length - 1) - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      t.subVectors(b, a); if (t.lengthSq() < 1e-12) t.set(1, 0, 0); o.crossVectors(t.normalize(), pn).normalize().multiplyScalar(w / 2);
      A.setXYZ(2 * i, p.x + o.x, p.y + o.y, p.z + o.z); A.setXYZ(2 * i + 1, p.x - o.x, p.y - o.y, p.z - o.z); }
    A.needsUpdate = true; m.visible = true; };

  // =====================================================================
  // UNI1) ÖZEL GÖRELİLİK — ışık saatli roket (zaman genişlemesi, boy kısalması)
  // =====================================================================
  { const LV = 2.2;   // roketin özel boyunun görünür uzunluğu
    const hes = v => { const g = 1 / Math.sqrt(1 - v.b * v.b), t = g * v.t0; return { g, t, L: v.L0 / g, d: v.b * C * t * 1e-6, d0: v.b * C * v.t0 * 1e-6, Ek: g - 1 }; };
    const roket = g => { const a = new THREE.Group(); g.add(a);
      const gv = silindir(a, .2, .2, 1.5, 0xe5e7eb, 0, 0, 0); gv.rotation.z = Math.PI / 2;
      const bur = new THREE.Mesh(new THREE.ConeGeometry(.2, .5, 20), new THREE.MeshPhongMaterial({ color: 0xdc2626 })); bur.rotation.z = -Math.PI / 2; bur.position.x = 1; a.add(bur);
      [0, 1, 2].forEach(j => { const k = kutu(a, .35, .02, .28, 0xdc2626, -.62, 0, 0, { edge: false }); k.geometry.translate(0, 0, .2); k.rotation.x = j * 2.094; });
      const nz = silindir(a, .14, .17, .14, 0x374151, -.82, 0, 0); nz.rotation.z = Math.PI / 2;
      parla(FZ.top(a, .07, 0x60a5fa, .45, .06, .17, { edge: false }), 0x60a5fa, .6);
      const alev = new THREE.Mesh(new THREE.ConeGeometry(.12, .45, 14), new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: .8 })); alev.rotation.z = Math.PI / 2; alev.position.x = -1.1; a.add(alev);
      a.scale.setScalar(LV / 2.2); return a; };
    yorumKonu({ sinav: 'UNI', konu: 'Özel Görelilik', kod: 'UNI1', icon: '🚀', baslik: 'Zaman genişlemesi ve boy kısalması',
      gorev: 'Roketin hızını (ışık hızı cinsinden), roketteki saatin ölçtüğü özel zamanı ve roketin özel boyunu değiştir; yerdeki gözlemcinin ölçtüğü süreyi ve boyu gözle. Roketin üstündeki ışık saatinde foton iki ayna arasında gider gelir.',
      v0: { b: .8, t0: 1, L0: 100 }, data: [['Işık hızı', 'c = 3 · 10⁸ m/s']], yukari: .5,
      ibre: [{ k: 'b', ad: 'Hız (v ÷ c)', min: .1, max: .999, adim: .001, yaz: v => `${fs(v, 3)} c`, tb: 'v', tf: v => `${fs(v, 3)} c`, hizli: [['0,6c', .6], ['0,8c', .8], ['0,99c', .99]] },
        { k: 't0', ad: 'Özel zaman (Δt₀)', min: 1, max: 10, adim: .1, yaz: v => `${fs(v, 1)} μs`, tb: 'Δt₀ (μs)' }, { k: 'L0', ad: 'Özel boy (L₀)', min: 10, max: 200, adim: 10, yaz: v => `${fs(v)} m`, tb: 'L₀ (m)' }],
      hesap: hes,
      kartlar: (v, H) => [['Lorentz çarpanı (γ)', `${fs(H.g, 3)}`, 'γ = 1 ÷ √(1 − v² ÷ c²)', 'p'], ['Yerden ölçülen süre', `${fs(H.t, 3)} μs`, 'Δt = γ · Δt₀ (uzar)'], ['Yerden ölçülen boy', `${fs(H.L, 2)} m`, 'L = L₀ ÷ γ (kısalır)'],
        ['Bu sürede alınan yol', `${fs(H.d, 0)} m`, 'yer çerçevesinde v · Δt', 'g'], ['Görelilik olmasa yol', `${fs(H.d0, 0)} m`, 'v · Δt₀'], ['Kinetik enerji', `${fs(H.Ek, 3)} · mc²`, 'E<sub>k</sub> = (γ − 1) · mc²']],
      izle: [['g', 'Lorentz çarpanı'], ['t', 'yerden ölçülen süre'], ['L', 'yerden ölçülen boy']],
      cubuk: ['Lorentz çarpanı', H => H.g, x => fs(x, 3)],
      bilgiEk: k => k === 'b' ? 'Hız ışık hızına yaklaştıkça γ hızla büyür: hareketli saat yavaş işler, boy hareket yönünde kısalır.' : '',
      form: (v, H) => `${FM_(`γ = ${F('1', `√(1 − ${F('v²', 'c²')})`)}`)} = ${F('1', `√(1 − ${fs(v.b, 3)}²)`)} = ${G_(fs(H.g, 3))}<br>${FM_('Δt = γ · Δt₀')} = ${fs(H.g, 3)} · ${fs(v.t0, 1)} = ${G_(`${fs(H.t, 3)} μs`)} &nbsp; ${FM_(`L = ${F('L₀', 'γ')}`)} = ${F(fs(v.L0), fs(H.g, 3))} = ${G_(`${fs(H.L, 2)} m`)}`,
      notlar: ['<b>Postulatlar:</b> fizik yasaları bütün eylemsiz çerçevelerde aynıdır; ışığın boşluktaki hızı her gözlemci için c\'dir.', '<b>Özel zaman (Δt₀)</b>, olayların aynı yerde olduğu çerçevede (roketteki saat) ölçülür; başka her gözlemci daha uzun süre ölçer.', '<b>Özel boy (L₀)</b>, cismin durduğu çerçevede ölçülür; hareket yönünde kısalma olur, dik yönde olmaz.', 'Hiçbir cisim ışık hızına ulaşamaz: v → c iken γ → ∞ ve gereken enerji sonsuz olur.'],
      sistemler: [
        { ad: 'Hız farklı', L: [{ b: .6, t0: 1, L0: 100 }, { b: .8, t0: 1, L0: 100 }, { b: .99, t0: 1, L0: 100 }],
          y: `γ: 1,25 · 1,667 · 7,09 → Δt: 1,25 · 1,67 · 7,09 μs → <b>Δt<sub>M</sub> > Δt<sub>L</sub> > Δt<sub>K</sub></b><br>Boy: 80 · 60 · 14,1 m → M en kısa görünür`, n: ['Düşük hızlarda (v ≪ c) γ ≈ 1: günlük yaşamda fark edilmez.'] },
        { ad: 'Boy kısalması', L: [{ b: .5, t0: 1, L0: 100 }, { b: .8, t0: 1, L0: 100 }, { b: .95, t0: 1, L0: 100 }],
          y: `L = ${F('100 m', 'γ')}: 86,6 · 60 · 31,2 m → <b>L<sub>K</sub> > L<sub>L</sub> > L<sub>M</sub></b><br>Roketteki yolcu kendi roketinin boyunu hep 100 m ölçer.`, n: ['Kısalma yalnız hareket yönündedir; roketin çapı değişmez.'] },
        { ad: 'Müon (Δt₀ = 2,2 μs)', L: [{ b: .9, t0: 2.2, L0: 100 }, { b: .99, t0: 2.2, L0: 100 }, { b: .999, t0: 2.2, L0: 100 }],
          y: `γ: 2,29 · 7,09 · 22,4 → yerden ölçülen ömür: 5,05 · 15,6 · 49,2 μs<br>Alınan yol: 1,36 · 4,63 · 14,7 km (görelilik olmasa en çok 0,66 km)`, n: ['Atmosferin üst katında oluşan müonların yere ulaşabilmesi zaman genişlemesinin kanıtıdır.'] }],
      kur(g) { adKur('UNI1'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); const r = roket(t); const sa = new THREE.Group(); r.add(sa); sa.position.set(0, .42, 0);
          const tp = silindir(sa, .1, .1, .5, 0xe0f2fe, 0, 0, 0, { op: .3, edge: false }); [-.27, .27].forEach(y => silindir(sa, .12, .12, .03, 0x9ca3af, 0, y, 0, { edge: false }));
          const fo = parla(FZ.top(sa, .05, 0xfacc15, 0, 0, 0, { edge: false }), 0xfacc15, 1.2);
          const yer = kutu(t, 7, .04, .5, 0x94a3b8, 0, -.45, 0, { edge: false });
          o.S.push({ t, r, fo, ov: ok(0x7c3aed, 'UNI1v' + i) }); [['t', '#a16207'], ['L', '#15803d']].forEach(([q, c]) => etiket('UNI1' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const n0 = L.length;
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], Z = zDiz(i, n0, 1.6);
          const x = ((S.t * v.b * 1.6) % 4.4) - 3.1;  /* roket pistin sol kısmında gider (sağ uçta yazılar) */ n.t.position.set(0, .8, Z); n.r.position.x = x; n.r.scale.x = LV / 2.2 / H.g;
          const fz = (S.t * .8 / H.g) % 2, y = (fz < 1 ? fz : 2 - fz) * .48 - .24; n.fo.position.y = y;   // yerden bakınca ışık saati γ kat yavaş
          YP.ok(S, n.ov, V3(x + 1.3 / H.g + .1, .8, Z), V3(1, 0, 0), .8 * v.b);
          YP.tag(S, 'UNI1t' + i, S._kisa ? `${fs(H.t, 2)} μs · ${fs(H.L, 1)} m` : `Δt = ${fs(H.t, 2)} μs · L = ${fs(H.L, 1)} m`, V3(2.6, .8, Z), 0, -20);
          adYaz('UNI1', i, ad[i], '', V3(-3.4, .8, Z), 0); });
        return { w: 8.4, h: 1 + n0 * .8, cx: .2 }; } }); }

  // =====================================================================
  // UNI2) TERMODİNAMİK VE ENTROPİ — iki ısı kaynağı arasında çalışan ısı makinesi
  // =====================================================================
  { const TUR = { carnot: 'Carnot (tersinir)', gercek: 'Gerçek motor', iletim: 'Doğrudan iletim' };
    const hes = v => { const eC = v.Th > v.Tc ? 1 - v.Tc / v.Th : 0, e = v.tur === 'carnot' ? eC : v.tur === 'gercek' ? .6 * eC : 0, W = e * v.Q, Qc = v.Q - W, dS = Qc / v.Tc - v.Q / v.Th;
      return { eC, e, W, Qc, dSh: v.Q / v.Th, dSc: Qc / v.Tc, dS }; };
    yorumKonu({ sinav: 'UNI', konu: 'Termodinamik ve Entropi', kod: 'UNI2', icon: '🔥', baslik: 'Isı makinesinin verimi ve entropi',
      gorev: 'Sıcak ve soğuk kaynağın sıcaklıklarını, bir çevrimde alınan ısıyı ve makinenin türünü değiştir; işi, verimi ve evrenin entropi değişimini gözle. Okların boyu enerjiyle orantılıdır.',
      v0: { Th: 600, Tc: 300, Q: 1200, tur: 'carnot' },
      ibre: [{ k: 'Th', ad: 'Sıcak kaynak (T<sub>s</sub>)', min: 350, max: 1500, adim: 50, yaz: v => `${fs(v)} K`, tb: 'T<sub>s</sub> (K)' }, { k: 'Tc', ad: 'Soğuk kaynak (T<sub>ç</sub>)', min: 150, max: 600, adim: 50, yaz: v => `${fs(v)} K`, tb: 'T<sub>ç</sub> (K)' },
        { k: 'Q', ad: 'Alınan ısı (Q<sub>s</sub>)', min: 400, max: 4000, adim: 100, yaz: v => `${fs(v)} J`, tb: 'Q<sub>s</sub> (J)' }],
      secim: [{ k: 'tur', ad: 'Makine', secenek: Object.entries(TUR) }],
      hesap: hes,
      kartlar: (v, H) => [['Verim (η)', `% ${fs(H.e * 100, 1)}`, v.tur === 'carnot' ? 'η = 1 − T<sub>ç</sub> ÷ T<sub>s</sub>' : v.tur === 'gercek' ? 'Carnot veriminin %60\'ı' : 'iş yapılmaz', 'p'], ['Yapılan iş (W)', `${fs(H.W, 0)} J`, 'W = η · Q<sub>s</sub>'], ['Verilen ısı (Q<sub>ç</sub>)', `${fs(H.Qc, 0)} J`, 'Q<sub>ç</sub> = Q<sub>s</sub> − W'],
        ['Carnot verimi (üst sınır)', `% ${fs(H.eC * 100, 1)}`, 'hiçbir makine aşamaz'], ['Evrenin entropi değişimi', `${fs(H.dS, 3)} J/K`, H.dS > 1e-6 ? 'arttı: tersinmez' : 'sıfır: tersinir', 'g'], ['Kaynaklar', `−${fs(H.dSh, 2)} · +${fs(H.dSc, 2)} J/K`, 'ΔS = Q ÷ T']],
      izle: [['e', 'verim'], ['W', 'iş'], ['dS', 'entropi değişimi']],
      cubuk: ['verim', H => H.e * 100, x => `% ${fs(x, 1)}`],
      bilgiEk: k => k === 'Tc' || k === 'Th' ? 'Kaynaklar arasındaki sıcaklık farkı büyüdükçe en büyük (Carnot) verim artar.' : k === 'tur' ? 'Gerçek makinelerde sürtünme ve ısı kaçağı entropi üretir; verim Carnot sınırının altında kalır.' : '',
      form: (v, H) => `${FM_(`η<sub>Carnot</sub> = 1 − ${F('T<sub>ç</sub>', 'T<sub>s</sub>')}`)} = 1 − ${F(fs(v.Tc), fs(v.Th))} = % ${fs(H.eC * 100, 1)} &nbsp; ${FM_('W = Q<sub>s</sub> − Q<sub>ç</sub>')} → W = ${G_(`${fs(H.W, 0)} J`)}<br>${FM_(`ΔS = ${F('Q', 'T')}`)}: ΔS<sub>evren</sub> = ${F(fs(H.Qc, 0), fs(v.Tc))} − ${F(fs(v.Q), fs(v.Th))} = ${G_(`${fs(H.dS, 3)} J/K`)}`,
      notlar: ['<b>1. yasa:</b> enerji korunur: Q<sub>s</sub> = W + Q<sub>ç</sub>.', '<b>2. yasa:</b> ısının tamamı işe dönüştürülemez; soğuk kaynağa mutlaka ısı verilir. En iyi verim Carnot verimidir ve yalnız sıcaklıklara bağlıdır.', '<b>Entropi:</b> T sıcaklığındaki bir kaynağa Q ısısı girerse entropisi Q ÷ T artar. Kendiliğinden olan (tersinmez) olaylarda evrenin entropisi artar, tersinir olanlarda değişmez.', 'Sıcaklıklar mutlaka <b>kelvin</b> cinsinden kullanılır.'],
      sistemler: [
        { ad: 'Sıcak kaynak farklı', L: [{ Th: 400, Tc: 300, Q: 1200, tur: 'carnot' }, { Th: 600, Tc: 300, Q: 1200, tur: 'carnot' }, { Th: 1200, Tc: 300, Q: 1200, tur: 'carnot' }],
          y: `η = 1 − ${F('300', 'T<sub>s</sub>')}: %25 · %50 · %75 → W: 300 · 600 · 900 J → <b>W<sub>M</sub> > W<sub>L</sub> > W<sub>K</sub></b><br>Hepsi tersinir: ΔS<sub>evren</sub> = 0`, n: ['Sıcak kaynağı daha sıcak yapmak verimi artırır.'] },
        { ad: 'Soğuk kaynak farklı', L: [{ Th: 600, Tc: 150, Q: 1200, tur: 'carnot' }, { Th: 600, Tc: 300, Q: 1200, tur: 'carnot' }, { Th: 600, Tc: 450, Q: 1200, tur: 'carnot' }],
          y: `η: %75 · %50 · %25 → W: 900 · 600 · 300 J → <b>W<sub>K</sub> > W<sub>L</sub> > W<sub>M</sub></b><br>Q<sub>ç</sub>: 300 · 600 · 900 J`, n: ['Soğuk kaynak ısındıkça (ör. yazın) makinenin verimi düşer.'] },
        { ad: 'Makine türü farklı', L: [{ Th: 600, Tc: 300, Q: 1200, tur: 'carnot' }, { Th: 600, Tc: 300, Q: 1200, tur: 'gercek' }, { Th: 600, Tc: 300, Q: 1200, tur: 'iletim' }],
          y: `W: 600 · 360 · 0 J · Q<sub>ç</sub>: 600 · 840 · 1200 J<br>ΔS<sub>evren</sub> = ${F('Q<sub>ç</sub>', '300')} − ${F('1200', '600')}: 0 · 0,8 · 2 J/K → <b>ΔS<sub>M</sub> > ΔS<sub>L</sub> > ΔS<sub>K</sub> = 0</b>`, n: ['Isının doğrudan sıcaktan soğuğa akması en çok entropi üretir; hiç iş elde edilmez.'] }],
      kur(g) { adKur('UNI2'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const sk = parla(kutu(t, 1.3, .45, .8, 0xb91c1c, 0, 2.75, 0), 0xdc2626, .35); for (let j = 0; j < 3; j++) { const al = new THREE.Mesh(new THREE.ConeGeometry(.08, .25, 10), new THREE.MeshBasicMaterial({ color: 0xf97316 })); al.position.set(-.35 + j * .35, 3.1, 0); t.add(al); }
          const sg = kutu(t, 1.3, .45, .8, 0x93c5fd, 0, .3, 0); sg.material.transparent = true; sg.material.opacity = .85; for (let j = 0; j < 4; j++) kutu(t, .2, .2, .2, 0xe0f2fe, -.45 + j * .3, .62, (j % 2 - .5) * .3, { op: .7 });
          const sl = silindir(t, .28, .28, .8, 0xe0f2fe, 0, 1.55, 0, { op: .35, edge: false }); const pi = silindir(t, .26, .26, .1, 0x6b7280, 0, 1.55, 0);
          const ck = new THREE.Mesh(new THREE.TorusGeometry(.3, .04, 8, 24), new THREE.MeshLambertMaterial({ color: 0x374151 })); ck.position.set(.75, 1.55, .3); t.add(ck); const kol = kutu(t, .04, .5, .04, 0x9ca3af, .4, 1.8, .2, { edge: false });
          o.S.push({ t, pi, ck, kol, oQ: ok(0xdc2626, 'UNI2Q' + i), oW: ok(0x15803d, 'UNI2W' + i), oC: ok(0x2563eb, 'UNI2C' + i) }); [['Q', '#dc2626'], ['W', '#15803d'], ['C', '#2563eb'], ['e', '#a16207']].forEach(([q, c]) => etiket('UNI2' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => 1.2), .9), kE = 1 / Math.max(...L.map(v => v.Q));
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], ac = S.t * 3 * (H.W > 0 ? 1 : 0);
          n.t.position.set(X, 0, 0); n.pi.position.y = 1.55 + .22 * Math.sin(ac); n.ck.rotation.z = ac; n.kol.position.y = 1.85 + .22 * Math.sin(ac);
                    YP.ok(S, n.oQ, V3(X - .2, 2.5, .45), V3(0, -1, 0), .6 * kE * v.Q); if (H.W > 1e-6) YP.ok(S, n.oW, V3(X + .3, 1.55, .45), V3(1, 0, 0), .6 * kE * H.W);
          YP.ok(S, n.oC, V3(X - .2, 1.15, .45), V3(0, -1, 0), .6 * kE * H.Qc);   // bütün enerji okları aynı ölçekte
          if (!S._kisa) { YP.tag(S, 'UNI2Q' + i, `Q<sub>s</sub> = ${fs(v.Q)} J`, V3(X - .2, 2.3, .45), -54, 0); if (ayrinti(S, L, i)) { if (H.W > 1e-6) YP.tag(S, 'UNI2W' + i, `W = ${fs(H.W, 0)} J`, V3(X + .3 + .6 * kE * H.W, 1.55, .45), 20, -16); YP.tag(S, 'UNI2C' + i, `Q<sub>ç</sub> = ${fs(H.Qc, 0)} J`, V3(X - .2, 1, .45), -60, 0); } }
          YP.tag(S, 'UNI2e' + i, et(S, 'η', `% ${fs(H.e * 100, 1)}`), V3(X, 0, .6), 0, 18);
          adYaz('UNI2', i, ad[i], S._kisa || ad[i].length === 1 ? '' : TUR[v.tur], V3(X, 3.3, 0), -44); });
        return { w: D.w, h: 3.4 }; } }); }

  // =====================================================================
  // UNI3) MAXWELL DENKLEMLERİ VE EM DALGALAR — anten ve ilerleyen elektromanyetik dalga
  // =====================================================================
  { const ORT = { hava: ['Hava (boşluk)', 1, 0xffffff], su: ['Su', 1.33, 0x7dd3fc], cam: ['Cam', 1.5, 0xa7f3d0] }, UZ = 6, N = 240;
    const hes = v => { const n = ORT[v.ort][1], vv = C / n, l = vv / (v.f * 1e6); return { n, v: vv, l, B: v.E * n / C, I: .5 * n * C * EPS * v.E * v.E, T: 1 / (v.f * 1e6) }; };
    yorumKonu({ sinav: 'UNI', konu: 'Maxwell Denklemleri ve EM Dalgalar', kod: 'UNI3', icon: '📡', baslik: 'Elektromanyetik dalga',
      gorev: 'Antenin frekansını, elektrik alanın genliğini ve dalganın ilerlediği ortamı değiştir; dalga boyunu, hızı, manyetik alanın genliğini ve şiddeti gözle. Kırmızı: elektrik alan (E), mavi: manyetik alan (B). Sahne çok yavaşlatılmıştır.',
      v0: { f: 300, E: 20, ort: 'hava' }, data: [['c', '3 · 10⁸ m/s'], ['ε₀', '8,85 · 10⁻¹² F/m']], yukari: .35,
      ibre: [{ k: 'f', ad: 'Frekans (f)', min: 100, max: 1500, adim: 50, yaz: v => `${fs(v)} MHz`, tb: 'f (MHz)' }, { k: 'E', ad: 'E genliği (E₀)', min: 5, max: 50, adim: 5, yaz: v => `${fs(v)} V/m`, tb: 'E₀ (V/m)' }],
      secim: [{ k: 'ort', ad: 'Ortam', secenek: Object.keys(ORT).map(k => [k, `${ORT[k][0]} n = ${fs(ORT[k][1], 2)}`]) }],
      hesap: hes,
      kartlar: (v, H) => [['Dalga boyu (λ)', `${fs(H.l, 3)} m`, 'λ = v ÷ f', 'p'], ['Dalganın hızı', `${fb(H.v)} m/s`, 'v = c ÷ n'], ['B genliği', `${fb(H.B)} T`, 'B₀ = E₀ ÷ v'],
        ['Şiddet (I)', `${fs(H.I, 3)} W/m²`, 'ortalama: ½ · n · c · ε₀ · E₀²', 'g'], ['Periyot', `${fb(H.T)} s`, 'T = 1 ÷ f'], ['Kırılma indisi', `${fs(H.n, 2)}`, 'frekans ortamda değişmez']],
      izle: [['l', 'dalga boyu'], ['B', 'B genliği'], ['I', 'şiddet']],
      cubuk: ['dalga boyu', H => H.l, x => `${fs(x, 3)} m`],
      bilgiEk: k => k === 'ort' ? 'Ortama girince hız ve dalga boyu küçülür; frekans kaynağa bağlıdır, değişmez.' : k === 'E' ? 'Şiddet, elektrik alan genliğinin karesiyle orantılıdır.' : '',
      form: (v, H) => `${FM_('c = λ · f')} ortamda ${FM_(`v = ${F('c', 'n')}`)} → λ = ${F(fb(H.v), `${fs(v.f)} · 10⁶`)} = ${G_(`${fs(H.l, 3)} m`)}<br>${FM_('E₀ = v · B₀')} → B₀ = ${G_(`${fb(H.B)} T`)} &nbsp; ${FM_(`I = ${F('1', '2')} · n · c · ε₀ · E₀²`)} = ${G_(`${fs(H.I, 3)} W/m²`)}`,
      notlar: ['<b>Maxwell:</b> değişen manyetik alan elektrik alan, değişen elektrik alan manyetik alan oluşturur; bu karşılıklı üretim boşlukta c hızıyla ilerleyen EM dalgadır.', 'EM dalga <b>enine</b> dalgadır: E, B ve ilerleme yönü birbirine diktir. E ile B aynı fazdadır (birlikte en büyük, birlikte sıfır olur).', 'Dalga bir ortama girince hızı c ÷ n olur; frekans değişmez, dalga boyu kısalır.', 'İvmeli hareket eden yükler (antendeki salınan elektronlar) EM dalga yayar.'],
      sistemler: [
        { ad: 'Frekans farklı', L: [{ f: 100, E: 20, ort: 'hava' }, { f: 300, E: 20, ort: 'hava' }, { f: 900, E: 20, ort: 'hava' }],
          y: `λ = ${F('c', 'f')}: 3 m · 1 m · 0,333 m → <b>λ<sub>K</sub> > λ<sub>L</sub> > λ<sub>M</sub></b><br>Hız hepsinde c (boşlukta bütün EM dalgalar aynı hızla gider)`, n: ['FM radyo ≈ 100 MHz (λ ≈ 3 m), cep telefonu ≈ 900 MHz (λ ≈ 33 cm).'] },
        { ad: 'Ortam farklı', L: [{ f: 300, E: 20, ort: 'hava' }, { f: 300, E: 20, ort: 'su' }, { f: 300, E: 20, ort: 'cam' }],
          y: `v = ${F('c', 'n')}: 3 · 2,25 · 2 (× 10⁸ m/s) → λ: 1 · 0,752 · 0,667 m → <b>λ<sub>K</sub> > λ<sub>L</sub> > λ<sub>M</sub></b><br>Frekans hepsinde 300 MHz`, n: ['Burada n değerleri görünür ışık içindir; gösterim amaçlı kullanılmıştır.'] },
        { ad: 'Genlik farklı', L: [{ f: 300, E: 10, ort: 'hava' }, { f: 300, E: 20, ort: 'hava' }, { f: 300, E: 40, ort: 'hava' }],
          y: `B₀ = ${F('E₀', 'c')}: 3,3 · 6,7 · 13,3 (× 10⁻⁸ T) · λ hepsinde 1 m<br>I ∝ E₀²: 0,133 · 0,531 · 2,12 W/m² → <b>genlik 2 katına çıkınca şiddet 4 katına çıkar</b>`, n: ['E ve B birbirine bağlıdır: biri büyürse öteki de aynı oranda büyür.'] }],
      kur(g) { adKur('UNI3'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          kutu(t, .4, .3, .4, 0x374151, -.4, .15, 0); [-1, 1].forEach(s => silindir(t, .025, .025, .5, 0x9ca3af, -.4, .9 + s * .3, 0, { edge: false })); silindir(t, .04, .04, .4, 0x6b7280, -.4, .45, 0, { edge: false });
          const or = new THREE.Mesh(new THREE.BoxGeometry(UZ, 1.6, 1.3), new THREE.MeshPhongMaterial({ color: 0xffffff, transparent: true, opacity: .2, depthWrite: false })); or.position.set(UZ / 2, .9, 0); t.add(or); kenar(or, 0x64748b);
          const eE = serit(t, 0xdc2626, N, .035, V3(0, 0, 1)), eB = serit(t, 0x1d4ed8, N, .035, V3(0, 1, 0)); const eks = kutu(t, UZ, .01, .01, 0x111827, UZ / 2, .9, 0, { edge: false });
          o.S.push({ t, or, eE, eB, oE: ok(0xdc2626, 'UNI3E' + i), oB: ok(0x1d4ed8, 'UNI3B' + i), oc: ok(0x7c3aed, 'UNI3c' + i) }); [['l', '#a16207'], ['e', '#dc2626'], ['b', '#1d4ed8']].forEach(([q, c]) => etiket('UNI3' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const n0 = L.length, eM = Math.max(...L.map(v => v.E)), bM = Math.max(...Hs.map(H => H.B));
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], Z = zDiz(i, n0, 1.8), k = 2 * Math.PI / H.l, wt = S.t * 2.5, aE = .6 * v.E / eM, aB = .55 * H.B / bM;
          n.t.position.set(-UZ / 2, 0, Z); n.or.visible = v.ort !== 'hava'; n.or.material.color.setHex(ORT[v.ort][2]);
          const pe = [], pb = []; for (let j = 0; j < N; j++) { const x = j / (N - 1) * UZ, c = Math.cos(k * x - wt); pe.push(V3(x, .9 + aE * c, 0)); pb.push(V3(x, .9, aB * c)); } seritYap(n.eE, pe); seritYap(n.eB, pb);
          const x0 = Math.min(UZ - .3, H.l * Math.ceil(1.5 / H.l)) , c0 = Math.cos(k * x0 - wt), P = V3(-UZ / 2 + x0, .9, Z);
          if (Math.abs(c0) > .05) { YP.ok(S, n.oE, P, V3(0, Math.sign(c0), 0), aE * Math.abs(c0)); YP.ok(S, n.oB, P, V3(0, 0, Math.sign(c0)), aB * Math.abs(c0)); }
          YP.ok(S, n.oc, V3(UZ / 2 - .2, .9, Z), V3(1, 0, 0), .5);
          if (ayrinti(S, L, i)) { YP.tag(S, 'UNI3e' + i, 'E', P.clone().setY(.9 + aE * c0), -16, 0); YP.tag(S, 'UNI3b' + i, 'B', P.clone().setZ(Z + aB * c0), 16, 0); }
          YP.tag(S, 'UNI3l' + i, et(S, 'λ', `${fs(H.l, 3)} m`), V3(UZ / 2, .9, Z), 46, -14);
          adYaz('UNI3', i, ad[i], '', V3(-UZ / 2 - .4, 1.3, Z), -20); });
        return { w: UZ + 1.6, h: 1 + n0 * .9 }; } }); }

  // =====================================================================
  // UNI4) YOUNG ÇİFT YARIK DENEYİ — lazer, çift yarık ve perde
  // =====================================================================
  { const PW = 1.5, YM = 20, NX = 512;   // perdenin görünen genişliği 1,5 birim = 40 mm (±20 mm)
    const hes = v => { const dy = v.l * 1e-9 * v.L / (v.d * 1e-3) * 1e3; return { dy, th: Math.asin(Math.min(1, v.l * 1e-9 / (v.d * 1e-3))) * 180 / Math.PI, n: Math.floor(YM / dy) * 2 + 1, f: C / (v.l * 1e-9) }; };
    yorumKonu({ sinav: 'UNI', konu: 'Young Çift Yarık Deneyi', kod: 'UNI4', icon: '🔦', baslik: 'Girişim saçakları',
      gorev: 'Lazer ışığının dalga boyunu, yarıklar arası uzaklığı ve perde uzaklığını değiştir; perdedeki aydınlık saçakların arasını gözle.',
      v0: { l: 650, d: .25, L: 2 }, yukari: .5,   // açılışta kırmızı lazer (650 nm)
      ibre: [{ k: 'l', ad: 'Dalga boyu (λ)', min: 400, max: 700, adim: 10, yaz: v => `${fs(v)} nm`, tb: 'λ (nm)' }, { k: 'd', ad: 'Yarıklar arası (d)', min: .1, max: 1, adim: .05, yaz: v => `${fs(v, 2)} mm`, tb: 'd (mm)' },
        { k: 'L', ad: 'Perde uzaklığı (L)', min: .5, max: 4, adim: .5, yaz: v => `${fs(v, 1)} m`, tb: 'L (m)' }],
      hesap: hes,
      kartlar: (v, H) => [['Saçak aralığı (Δx)', `${fs(H.dy, 2)} mm`, 'Δx = λ · L ÷ d', 'p'], ['1. aydınlık açısı', `${fs(H.th, 3)}°`, 'd · sin θ = λ'], ['Perdede (±20 mm) aydınlık', `${H.n}`, 'merkez dahil'],
        ['Işığın frekansı', `${fb(H.f)} Hz`, 'f = c ÷ λ'], ['Merkez', 'aydınlık', 'yol farkı sıfır', 'g'], ['1. karanlık', `${fs(H.dy / 2, 2)} mm`, 'Δx ÷ 2']],
      izle: [['dy', 'saçak aralığı']],
      cubuk: ['saçak aralığı', H => H.dy, x => `${fs(x, 2)} mm`],
      bilgiEk: k => k === 'd' ? 'Yarıklar birbirine yaklaştıkça saçaklar genişler.' : k === 'L' ? 'Perde uzaklaştıkça saçaklar genişler.' : 'Kırmızı ışığın dalga boyu mavi ışığınkinden büyüktür: kırmızıda saçaklar daha geniştir.',
      form: (v, H) => `Aydınlık: ${FM_('d · sin θ = n · λ')} &nbsp; Küçük açıda: ${FM_(`Δx = ${F('λ · L', 'd')}`)}<br>Δx = ${F(`${fs(v.l)} · 10⁻⁹ · ${fs(v.L, 1)}`, `${fs(v.d, 2)} · 10⁻³`)} = ${G_(`${fs(H.dy, 2)} mm`)}`,
      notlar: ['İki yarıktan çıkan ışık dalgaları üst üste biner: yol farkı <b>n · λ</b> olan noktalarda aydınlık, <b>(n − ½) · λ</b> olan noktalarda karanlık saçak oluşur.', 'Bu deney ışığın <b>dalga</b> özelliği gösterdiğinin kanıtıdır.', 'Saçak aralığı λ ve L ile doğru, d ile ters orantılıdır.', 'Deney suda yapılırsa λ küçülür (λ ÷ n), saçaklar daralır.'],
      sistemler: [
        { ad: 'Renk (dalga boyu) farklı', L: [{ l: 450, d: .25, L: 2 }, { l: 550, d: .25, L: 2 }, { l: 650, d: .25, L: 2 }],
          y: `Δx = ${F('λ · 2', '0,25 · 10⁻³')}: 3,6 · 4,4 · 5,2 mm → <b>Δx<sub>M</sub> > Δx<sub>L</sub> > Δx<sub>K</sub></b> (mavi, yeşil, kırmızı)`, n: ['Beyaz ışıkla merkez beyaz, yanlar renkli olur.'] },
        { ad: 'Yarık aralığı farklı', L: [{ l: 600, d: .2, L: 2 }, { l: 600, d: .4, L: 2 }, { l: 600, d: .8, L: 2 }],
          y: `Δx: 6 · 3 · 1,5 mm → <b>Δx<sub>K</sub> > Δx<sub>L</sub> > Δx<sub>M</sub></b><br>d iki katına çıkınca saçak aralığı yarıya iner.`, n: ['d küçüldükçe ışık daha çok yayılır.'] },
        { ad: 'Perde uzaklığı farklı', L: [{ l: 600, d: .25, L: 1 }, { l: 600, d: .25, L: 2 }, { l: 600, d: .25, L: 4 }],
          y: `Δx: 2,4 · 4,8 · 9,6 mm → <b>Δx<sub>M</sub> > Δx<sub>L</sub> > Δx<sub>K</sub></b><br>Saçakların açısal aralığı (θ) değişmez; perde uzaklaştıkça saçaklar büyür.`, n: ['Perde uzaklığı yalnız ölçeği değiştirir.'] }],
      kur(g) { adKur('UNI4'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); kutu(t, .6, .04, 4.6, 0x475569, 0, .02, -1.2, { edge: false });
          const lz = FZ.lazerCihazi(t, undefined, (.45 - .04) / .35); lz.scale.setScalar(.35); lz.rotation.y = Math.PI / 2; lz.position.set(0, .45, 1.2); lz.userData.kaide.yer = .04;   // kaide optik rayın üstüne oturur (rayın üst yüzü y = 0,04)
          const yr = new THREE.Group(); t.add(yr); yr.position.set(0, .45, 0); [-1, 0, 1].forEach(j => kutu(yr, j ? .3 : .04, .5, .02, 0x111827, j * .19, 0, 0, { edge: false })); [-1, 1].forEach(j => kutu(yr, .03, .25, .03, 0x6b7280, j * .3, -.2, 0, { edge: false }));
          const cv = document.createElement('canvas'); cv.width = NX; cv.height = 4; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
          const pd = new THREE.Group(); t.add(pd); kutu(pd, PW + .1, .95, .04, 0xf8fafc, 0, 0, -.03); const ek = new THREE.Mesh(new THREE.PlaneGeometry(PW, .8), new THREE.MeshBasicMaterial({ map: tx })); ek.position.z = 0; pd.add(ek); kutu(pd, .06, .5, .06, 0x6b7280, 0, -.7, -.03);
          const isn = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, 1, 6), new THREE.MeshBasicMaterial({ color: 0xff0000 })); isn.rotation.x = Math.PI / 2; t.add(isn);
          const yel = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4, 1, true), new THREE.MeshBasicMaterial({ color: 0xff0000, transparent: true, opacity: .12, side: THREE.DoubleSide, depthWrite: false })); yel.rotation.x = -Math.PI / 2; yel.rotation.z = Math.PI / 4; t.add(yel);
          o.S.push({ t, pd, cv, tx, ctx: cv.getContext('2d'), isn, yel, img: cv.getContext('2d').createImageData(NX, 4), ah: '' }); [['x', '#a16207']].forEach(([q, c]) => etiket('UNI4' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => PW / 2 + .1), .5);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], LZ = .4 + v.L * .8, rk = dalgaRengi(v.l);
          n.t.position.set(X, 0, 0); n.pd.position.set(0, .85, -LZ);
          n.isn.material.color.copy(rk); n.isn.scale.y = .86; n.isn.position.set(0, .45, .43);   // namlu z = 1,2 − 0,97 · 0,35 ≈ 0,86 → yarık z = 0
          n.yel.material.color.copy(rk); n.yel.scale.set(PW * .55, LZ, .5); n.yel.position.set(0, .65, -LZ / 2);
          const ah = `${v.l}|${H.dy}`; if (n.ah !== ah) { n.ah = ah; const d = n.img.data, a = v.d / 5;   // yarık genişliği d ÷ 5 (zarf)
            for (let x = 0; x < NX; x++) { const y = ((x + .5) / NX - .5) * 2 * YM, ph = Math.PI * y / H.dy, be = Math.PI * y * (a / v.d) / H.dy, s = Math.abs(be) < 1e-6 ? 1 : Math.sin(be) / be, I = Math.cos(ph) ** 2 * s * s;
              for (let r = 0; r < 4; r++) { const q = (r * NX + x) * 4; d[q] = 15 + 240 * I * rk.r; d[q + 1] = 15 + 240 * I * rk.g; d[q + 2] = 20 + 235 * I * rk.b; d[q + 3] = 255; } }
            n.ctx.putImageData(n.img, 0, 0); n.tx.needsUpdate = true; }
          YP.tag(S, 'UNI4x' + i, et(S, 'Δx', `${fs(H.dy, 2)} mm`), V3(X, 1.3, -LZ), 0, -16);
          adYaz('UNI4', i, ad[i], S._kisa || ad[i].length === 1 ? '' : `${fs(v.l)} nm`, V3(X, .6, 1.4), 30); });
        return { w: D.w, h: 2.2, cy: .7 }; } }); }

  // =====================================================================
  // UNI5) DALGA–PARÇACIK İKİLİĞİ — elektron kırınım tüpü (de Broglie)
  // =====================================================================
  { const PAR = { elektron: ['Elektron', ME, 1, 0x1d4ed8], proton: ['Proton', MP, 1, 0xdc2626], alfa: ['Alfa', MA, 2, 0xf59e0b] }, DA = .2;   // grafit atomlar arası ≈ 0,2 nm
    const hes = v => { const [, m, q] = PAR[v.p], p = Math.sqrt(2 * m * q * QE * v.V), l = H_ / p; return { l: l * 1e9, p, hz: p / m, E: q * v.V, oran: l * 1e9 / DA }; };
    yorumKonu({ sinav: 'UNI', konu: 'Dalga–Parçacık İkiliği', kod: 'UNI5', icon: '⚛️', baslik: 'de Broglie dalga boyu',
      gorev: 'Hızlandırma gerilimini ve parçacığı değiştir; parçacığın de Broglie dalga boyunu ve ince kristalden geçtikten sonra ekranda oluşan kırınım halkalarını gözle (halka yarıçapı dalga boyuyla orantılıdır).',
      v0: { V: 150, p: 'elektron' }, data: [['h', '6,63 · 10⁻³⁴ J·s']], yukari: .45,
      ibre: [{ k: 'V', ad: 'Gerilim (V)', min: 20, max: 2000, adim: 10, yaz: v => `${fs(v)} V`, tb: 'V (volt)' }],
      secim: [{ k: 'p', ad: 'Parçacık', secenek: Object.keys(PAR).map(k => [k, PAR[k][0]]) }],
      hesap: hes,
      kartlar: (v, H) => [['de Broglie dalga boyu', `${fs(H.l, 4)} nm`, 'λ = h ÷ p', 'p'], ['Momentum', `${fb(H.p)} kg·m/s`, 'p = √(2 · m · q · V)'], ['Hız', `${fb(H.hz)} m/s`, 'v = p ÷ m'],
        ['Kinetik enerji', `${fs(H.E)} eV`, 'E<sub>k</sub> = q · V'], ['λ ÷ atomlar arası uzaklık', `${fs(H.oran, 3)}`, 'kırınım için ≈ 1 olmalı', 'g'], ['Parçacık', PAR[v.p][0], `kütle ${fb(PAR[v.p][1])} kg`]],
      izle: [['l', 'dalga boyu'], ['hz', 'hız']],
      cubuk: ['dalga boyu', H => H.l, x => `${fs(x, 4)} nm`],
      bilgiEk: k => k === 'p' ? 'Aynı gerilimde ağır parçacığın momentumu büyük, dalga boyu çok küçüktür; kırınım halkaları görülemeyecek kadar küçülür.' : 'Gerilim 4 katına çıkınca momentum 2 katına, dalga boyu yarıya iner.',
      form: (v, H) => `${FM_(`λ = ${F('h', 'p')}`)} ${FM_('p = √(2 · m · E<sub>k</sub>)')} ${FM_('E<sub>k</sub> = q · V')}<br>λ = ${F('6,63 · 10⁻³⁴', fb(H.p))} = ${G_(`${fs(H.l, 4)} nm`)}${v.p === 'elektron' ? ` &nbsp; (elektron için ${FM_(`λ ≈ ${F('1,226', '√V')} nm`)})` : ''}`,
      notlar: ['<b>de Broglie:</b> her hareketli parçacığın bir dalga boyu vardır: λ = h ÷ p.', 'Elektronlar ince kristalden geçince ışık gibi <b>kırınıma</b> uğrar: ekranda halkalar oluşur (Davisson–Germer, G. P. Thomson). Bu, maddenin dalga özelliğinin kanıtıdır.', 'Fotoelektrik olay ışığın parçacık, kırınım ise elektronun dalga özelliğini gösterir: ikisi birlikte <b>dalga–parçacık ikiliği</b>.', 'Günlük cisimlerin (top, araba) momentumu çok büyük olduğundan dalga boyları ölçülemeyecek kadar küçüktür.'],
      sistemler: [
        { ad: 'Gerilim farklı (elektron)', L: [{ V: 50, p: 'elektron' }, { V: 150, p: 'elektron' }, { V: 600, p: 'elektron' }],
          y: `λ ≈ ${F('1,226', '√V')} nm: 0,173 · 0,100 · 0,050 nm → <b>λ<sub>K</sub> > λ<sub>L</sub> > λ<sub>M</sub></b><br>Halkalar K\'de en büyük`, n: ['Elektron mikroskobu yüksek gerilim kullanır: dalga boyu küçük, ayırma gücü büyük olur.'] },
        { ad: 'Parçacık farklı (100 V)', L: [{ V: 100, p: 'elektron' }, { V: 100, p: 'proton' }, { V: 100, p: 'alfa' }],
          y: `λ: 0,1226 · 0,00286 · 0,00102 nm → <b>λ<sub>K</sub> > λ<sub>L</sub> > λ<sub>M</sub></b><br>Proton elektrondan ≈ 1836 kat ağır: dalga boyu ≈ 43 kat küçük`, n: ['Alfa parçacığının yükü 2e, kütlesi ≈ 4 proton kütlesidir.'] },
        { ad: 'Gerilim 4\'er kat', L: [{ V: 100, p: 'elektron' }, { V: 400, p: 'elektron' }, { V: 1600, p: 'elektron' }],
          y: `λ: 0,1226 · 0,0613 · 0,0307 nm → her adımda <b>yarıya iner</b><br>λ ∝ ${F('1', '√V')}`, n: ['Momentum √V ile artar.'] }],
      kur(g) { adKur('UNI5'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const gun = FZ.elektronTabancasi(t); gun.scale.setScalar(.55); gun.rotation.y = Math.PI / 2; gun.position.set(0, .7, 1.1);
          const tp = new THREE.Mesh(new THREE.SphereGeometry(.75, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), FZ.camMat(0xe0f2fe, .2)); tp.rotation.x = -Math.PI / 2; tp.position.set(0, .7, -.2); tp.userData.golgesiz = true; t.add(tp);
          kutu(t, .3, .3, .01, 0x9ca3af, 0, .7, .45, { op: .6 });   // ince grafit kristal
          const ekr = new THREE.Mesh(new THREE.CircleGeometry(.72, 40), new THREE.MeshBasicMaterial({ color: 0x14532d })); ekr.position.set(0, .7, -.94); t.add(ekr);
          const hl = [1, 2].map(j => { const h = new THREE.Mesh(new THREE.RingGeometry(.1, .13, 48), new THREE.MeshBasicMaterial({ color: 0x86efac })); h.position.set(0, .7, -.93); t.add(h); return h; });
          const nk = new THREE.Mesh(new THREE.CircleGeometry(.05, 16), new THREE.MeshBasicMaterial({ color: 0xd9f99d })); nk.position.set(0, .7, -.925); t.add(nk);
          const el = []; for (let j = 0; j < 8; j++) { const e = FZ.top(t, .03, 0x1d4ed8, 0, .7, 0, { edge: false }); el.push(e); }
          kutu(t, 1.6, .06, 2.4, 0x4b5563, 0, .03, 0);
          o.S.push({ t, hl, el }); [['l', '#1d4ed8']].forEach(([q, c]) => etiket('UNI5' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => .85), .5);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], rk = PAR[v.p][3];
          n.t.position.set(X, 0, 0); const r1 = Math.min(.65, .55 * H.oran);
          n.hl.forEach((h, j) => { const r = r1 * Math.sqrt(3) ** j; h.visible = r < .7 && r > .004; h.scale.setScalar(Math.max(r, .004) / .115); });
          n.el.forEach((e, j) => { e.material.color.setHex(rk); const u = (S.t * .6 + j / 8) % 1, zz = .7 - u * 1.62, a = j * 2.4; let x = 0, y = 0; if (zz < .45) { const f = (.45 - zz) / 1.39 * r1 * (j % 3 ? 1 : 1.73); x = Math.cos(a) * f; y = Math.sin(a) * f; } e.position.set(x, .7 + y, zz); });
          YP.tag(S, 'UNI5l' + i, et(S, 'λ', `${fs(H.l, 4)} nm`), V3(X, 0, .6), 0, 20);
          adYaz('UNI5', i, ad[i], S._kisa || ad[i].length === 1 ? '' : PAR[v.p][0], V3(X, 1.5, -.9), -20); });
        return { w: D.w, h: 1.7, cy: .7 }; } }); }
})();
