/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// TYT · SİSTEMİ YORUMLA — her konu: GÖZLEM (ibreler) + SİSTEM (yorumlanacak K, L, M düzenekleri). Motor: konular/yorum_motor.js
(function () {
  const { V3, kutu, silindir, ok, etiket, kart, THREE, F } = FZ, YP = FZ.YP, fs = YP.fs, fb = YP.fb;
  const FM_ = s => `<span class="fm">${s}</span>`;
  // düzeneğin adı/değerleri (sistemde K, L, M) — her zaman görünür
  const et = (S, q, val) => S._kisa ? val : `${q} = ${val}`;   // 3 düzenekte yalnız değer
  const adYaz = (kod, i, ad, alt, p, dy = -60) => { if (!ad && !alt) return; if (ad && ad.length === 1) { alt = ''; dy = Math.max(dy, -40); }   /* sistemde yalnız K / L / M */ FZ.setTag(kod + 'ad' + i, `${ad ? `<b>${ad}</b>` : ''}${ad && alt ? '<br>' : ''}${alt || ''}`); FZ.show(kod + 'ad' + i, p, 1, 0, dy); };
  const adKur = (kod, n = 3) => { for (let i = 0; i < n; i++) kart(kod + 'ad' + i, '', '#F5C400'); };
  const camKutu = (g, renk = 0xe0f2fe, op = 0.22) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), FZ.camMat(renk, op)); m.userData.golgesiz = true; g.add(m); return m; };
  const kenar = (m, renk = 0x1f2937) => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: renk })); m.add(e); return e; };

  // =====================================================================
  // 1) FİZİK BİLİMİNE GİRİŞ — ölçme ve birim çevirme (akvaryum)
  // =====================================================================
  { const s = 0.03, CAM_H = 55;   // 1 cm = 0,03 birim; akvaryum camı 55 cm yüksek
    FZ.yorumKonu({ sinav: 'TYT', konu: 'Fizik Bilimine Giriş', kod: 'TYT1', icon: '📏', baslik: 'Ölçme ve birim çevirme',
      gorev: 'Akvaryumun boyutlarını ve su yüksekliğini değiştir; hacmin cm³, L ve m³ cinsinden nasıl değiştiğini gözle.',
      v0: { a: 60, b: 30, h: 30 },
      ibre: [{ k: 'a', ad: 'Uzunluk (a)', min: 20, max: 120, adim: 5, yaz: v => `${fs(v)} cm`, tb: 'a (cm)' },
        { k: 'b', ad: 'Genişlik (b)', min: 20, max: 60, adim: 5, yaz: v => `${fs(v)} cm`, tb: 'b (cm)' },
        { k: 'h', ad: 'Su yüksekliği (h)', min: 5, max: 50, adim: 5, yaz: v => `${fs(v)} cm`, tb: 'h (cm)' }],
      hesap: v => { const V = v.a * v.b * v.h; return { V, L: V / 1000, m3: V / 1e6, m: V / 1000, A: v.a * v.b }; },
      kartlar: (v, H) => [['Hacim (cm³)', `${fs(H.V, 0)} cm³`, 'V = a · b · h'], ['Hacim (litre)', `${fs(H.L, 1)} L`, '1 L = 1000 cm³'], ['Hacim (m³)', `${fb(H.m3)} m³`, '1 m³ = 1000 L'],
        ['Suyun kütlesi', `${fs(H.m, 1)} kg`, 'd = 1 g/cm³ → 1 L su ≈ 1 kg', 'p'], ['Taban alanı', `${fs(H.A, 0)} cm²`, `= ${fb(H.A / 1e4)} m²`], ['Uzunluk (a)', `${fs(v.a / 100)} m`, `= ${fs(v.a * 10, 0)} mm`]],
      izle: [['V', 'hacim'], ['m', 'suyun kütlesi'], ['A', 'taban alanı']],
      cubuk: ['hacim', H => H.L, x => `${fs(x, 1)} L`],
      bilgiEk: (k, v, H, o, Ho) => `Hacim ${fs(H.V / Ho.V)} katına çıktı (bir boyut kaç kat olursa hacim de o kadar kat olur).`,
      form: (v, H) => `${FM_('V = a · b · h')}<br>V = ${fs(v.a)} cm · ${fs(v.b)} cm · ${fs(v.h)} cm = <b style="color:#4ade80">${fs(H.V, 0)} cm³</b> = ${fs(H.L, 1)} L<br>${FM_('1 L = 1 dm³ = 1000 cm³')} &nbsp; ${FM_('1 m³ = 1000 L')}`,
      notlar: ['<b>Temel büyüklük:</b> uzunluk (m). <b>Türetilmiş büyüklük:</b> alan (m²), hacim (m³) — temel büyüklüklerden elde edilir.', '1 m = 100 cm olduğu için 1 m³ = 100 · 100 · 100 cm³ = 10⁶ cm³ olur; birim çevirirken üs da çevrilir.'],
      sistemler: [
        { ad: 'Aynı hacim, farklı biçim', L: [{ a: 60, b: 40, h: 25 }, { a: 100, b: 30, h: 20 }, { a: 40, b: 30, h: 50 }],
          y: `${FM_('V = a · b · h')} → K: 60 · 40 · 25 = 60 000 cm³, L: 100 · 30 · 20 = 60 000 cm³, M: 40 · 30 · 50 = 60 000 cm³<br>→ <b>V<sub>K</sub> = V<sub>L</sub> = V<sub>M</sub> = 60 L</b>. Biçim farklı olsa da hacim aynı olabilir.`,
          n: ['Hacim üç boyutun çarpımıdır; bir boyut küçülürken diğeri büyürse hacim aynı kalabilir.'] },
        { ad: 'Birim çevirme', L: [{ a: 80, b: 40, h: 30 }, { a: 50, b: 50, h: 40 }, { a: 120, b: 30, h: 25 }],
          y: `K: 96 000 cm³ = 96 L · L: 100 000 cm³ = 100 L = 0,1 m³ · M: 90 000 cm³ = 90 L<br>→ <b>V<sub>L</sub> > V<sub>K</sub> > V<sub>M</sub></b>`,
          n: ['cm³ → L: 1000\'e böl. L → m³: 1000\'e böl.', 'En uzun akvaryum en çok suyu almayabilir; üç boyuta birlikte bakılır.'] },
        { ad: 'Bir boyut iki katı', L: [{ a: 40, b: 30, h: 20 }, { a: 80, b: 30, h: 20 }, { a: 80, b: 60, h: 20 }],
          y: `K: 24 L · L: 48 L · M: 96 L → <b>V<sub>K</sub> : V<sub>L</sub> : V<sub>M</sub> = 1 : 2 : 4</b><br>Bir boyut 2 katına çıkınca hacim 2 katına, iki boyut 2 katına çıkınca 4 katına çıkar.`,
          n: ['Hacim her boyutla doğru orantılıdır.'] }],
      kur(g) { adKur('TYT1'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const cam = camKutu(t); kenar(cam, 0x334155); const su = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshPhongMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, shininess: 80, depthWrite: false })); t.add(su);
          const taban = kutu(t, 1, 0.06, 1, 0x111827, 0, 0.03, 0, { edge: false }), ust = kutu(t, 1, 0.04, 1, 0x111827, 0, 0, 0, { edge: false });
          const kum = kutu(t, 1, 0.04, 1, 0xd6b779, 0, 0.08, 0, { edge: false });
          etiket('TYT1V' + i, '', '#0369a1'); o.S.push({ t, cam, su, taban, ust, kum }); }
        return o; },
      ciz(o, L, Hs, S, ad) { const gen = L.map(v => v.a * s / 2), D = YP.diz(gen, 1.6), H = CAM_H * s;
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const w = v.a * s, d = v.b * s, hs = v.h * s;
          n.t.position.set(D.xs[i], 0, 0); n.cam.scale.set(w, H, d); n.cam.position.y = H / 2; n.taban.scale.set(w + .06, 1, d + .06); n.ust.scale.set(w + .04, 1, d + .04); n.ust.position.y = H;
          n.kum.scale.set(w - .02, 1, d - .02); n.su.scale.set(w - .02, Math.max(.01, hs - .1), d - .02); n.su.position.y = .1 + (hs - .1) / 2;
          adYaz('TYT1', i, ad[i], et(S, 'a', `${fs(v.a)} cm · b = ${fs(v.b)} cm<br>h = ${fs(v.h)} cm`), V3(D.xs[i], H, 0));
          YP.tag(S, 'TYT1V' + i, et(S, 'V', `${fs(Hs[i].L, 1)} L`), V3(D.xs[i], hs / 2, d / 2), 0, 0); });
        return { w: D.w, h: H }; } }); }

  // =====================================================================
  // 2) MADDE VE ÖZELLİKLERİ — yoğunluk ve dayanıklılık (küp)
  // =====================================================================
  { const s = 0.16, MAD = { tahta: 0.6, plastik: 1.2, aluminyum: 2.7, demir: 7.8, altin: 19.3 };
    const mAd = t => FZ.MADDE_ADI[t] || t;
    FZ.yorumKonu({ sinav: 'TYT', konu: 'Madde ve Özellikleri', kod: 'TYT2', icon: '🧊', baslik: 'Yoğunluk ve dayanıklılık',
      gorev: 'Küpün kenarını ve maddesini değiştir; kütle, yoğunluk ve dayanıklılığın nasıl değiştiğini gözle.',
      v0: { a: 4, t: 'aluminyum' },
      ibre: [{ k: 'a', ad: 'Kenar (a)', min: 1, max: 10, adim: 0.5, yaz: v => `${fs(v)} cm`, tb: 'a (cm)' }],
      secim: [{ k: 't', ad: 'Madde', secenek: Object.keys(MAD).map(t => [t, `${mAd(t)} ${fs(MAD[t], 1)}`]) }],
      hesap: v => { const d = MAD[v.t], V = v.a ** 3, A = v.a ** 2; return { d, V, m: d * V, A, D: A / V }; },
      kartlar: (v, H) => [['Hacim (V)', `${fs(H.V, 1)} cm³`, 'V = a³'], ['Yoğunluk (d)', `${fs(H.d, 1)} g/cm³`, `${mAd(v.t)} · maddeye özgü`], ['Kütle (m)', `${fs(H.m, 1)} g`, 'm = d · V', 'g'],
        ['Kesit alanı', `${fs(H.A, 2)} cm²`, 'A = a²'], ['Dayanıklılık', `${fs(H.D, 3)} cm⁻¹`, 'kesit alanı / hacim = 1/a', 'p'], ['Kenar', `${fs(v.a)} cm`, '']],
      izle: [['m', 'kütle'], ['d', 'yoğunluk'], ['D', 'dayanıklılık']],
      cubuk: ['dayanıklılık', H => H.D, x => `${fs(x, 3)} cm⁻¹`],
      bilgiEk: k => k === 'a' ? 'Yoğunluk maddeye özgüdür; boyut değişince yoğunluk değişmez. Büyüyen cismin dayanıklılığı azalır.' : 'Madde değişti: yoğunluk değişti; dayanıklılık yalnız boyuta (kesit alanı / hacim) bağlıdır.',
      form: (v, H) => `${FM_(`d = ${F('m', 'V')}`)} &nbsp; ${FM_(`Dayanıklılık = ${F('Kesit alanı', 'Hacim')} = ${F('a²', 'a³')} = ${F('1', 'a')}`)}<br>m = ${fs(H.d, 1)} g/cm³ · ${fs(H.V, 1)} cm³ = <b style="color:#4ade80">${fs(H.m, 1)} g</b>`,
      notlar: ['<b>Yoğunluk</b> ayırt edici özelliktir: aynı maddenin küçük ve büyük parçasının yoğunluğu aynıdır.', '<b>Dayanıklılık</b> = kesit alanı / hacim. Boyut k katına çıkarsa dayanıklılık 1/k katına iner (karınca kendi ağırlığının katlarını taşır, fil taşıyamaz).'],
      sistemler: [
        { ad: 'Aynı madde, farklı boyut', L: [{ a: 2, t: 'demir' }, { a: 4, t: 'demir' }, { a: 8, t: 'demir' }],
          y: `Yoğunluklar eşit: <b>d<sub>K</sub> = d<sub>L</sub> = d<sub>M</sub></b>. Kütle a³ ile: 1 : 8 : 64.<br>${FM_(`Dayanıklılık = ${F('1', 'a')}`)} → <b>K > L > M</b> (K, M\'nin 4 katı dayanıklı).`, n: ['Kütle büyüdü diye yoğunluk büyümez.'] },
        { ad: 'Aynı kütleye yakın, farklı madde', L: [{ a: 6, t: 'tahta' }, { a: 3.5, t: 'aluminyum' }, { a: 2, t: 'altin' }],
          y: `K: 0,6 · 216 = 129,6 g · L: 2,7 · 42,875 ≈ 115,8 g · M: 19,3 · 8 = 154,4 g → <b>m<sub>M</sub> > m<sub>K</sub> > m<sub>L</sub></b><br>Yoğunluk: <b>d<sub>M</sub> > d<sub>L</sub> > d<sub>K</sub></b> · Dayanıklılık: <b>M > L > K</b> (en küçük küp en dayanıklı).`,
          n: ['Büyük görünen cisim her zaman daha ağır değildir; kütle hem yoğunluğa hem hacme bağlıdır.'] },
        { ad: 'Aynı boyut, farklı madde', L: [{ a: 5, t: 'plastik' }, { a: 5, t: 'aluminyum' }, { a: 5, t: 'demir' }],
          y: `Hacimler eşit (125 cm³) → kütle yoğunlukla orantılı: <b>m<sub>M</sub> > m<sub>L</sub> > m<sub>K</sub></b><br>Boyutlar aynı → <b>dayanıklılıklar eşit</b> (1/5 cm⁻¹).`, n: ['Dayanıklılık maddeye değil, biçim ve boyuta bağlıdır (bu tanımda).'] }],
      kur(g) { adKur('TYT2'); const o = { S: [] };
        kutu(g, 9, 0.25, 3, 0x9a6b3f, 0, -0.12, 0, { edge: false });
        for (let i = 0; i < 3; i++) { const k = FZ.maddeKup(g, 'aluminyum', 1); etiket('TYT2m' + i, '', '#7c3aed'); o.S.push({ k }); }
        return o; },
      ciz(o, L, Hs, S, ad) { const gen = L.map(v => Math.max(v.a * s / 2, .5)), D = YP.diz(gen, 2.4); let mx = 0;
        o.S.forEach((n, i) => { const v = L[i]; n.k.visible = !!v; if (!v) return; const a = v.a * s; mx = Math.max(mx, a);
          n.k.turDegis(v.t); n.k.scale.setScalar(a); n.k.position.set(D.xs[i], a / 2, 0);
          adYaz('TYT2', i, ad[i], `${mAd(v.t)}<br>a = ${fs(v.a)} cm`, V3(D.xs[i], a, 0));
          YP.tag(S, 'TYT2m' + i, et(S, 'm', `${fs(Hs[i].m, 1)} g`), V3(D.xs[i], 0, a / 2), 0, 34); });
        return { w: Math.max(D.w, 3), h: Math.max(mx, 1) }; } }); }

  // =====================================================================
  // 3) HAREKET VE KUVVET — sürtünmeli yüzeyde kasa (F, fs, N, G)
  // =====================================================================
  { const g0 = 10;
    FZ.yorumKonu({ sinav: 'TYT', konu: 'Hareket ve Kuvvet', kod: 'TYT3', icon: '📦', baslik: 'Kuvvet, sürtünme ve ivme',
      gorev: 'Kasaya uygulanan kuvveti, kasanın kütlesini ve sürtünme katsayısını değiştir; sürtünme kuvvetini ve ivmeyi gözle.',
      v0: { F: 30, m: 5, mu: 0.4 }, data: [['g', '10 m/s²']],
      ibre: [{ k: 'F', ad: 'Yatay kuvvet (F)', min: 0, max: 80, adim: 1, yaz: v => `${fs(v)} N`, tb: 'F (N)' },
        { k: 'm', ad: 'Kütle (m)', min: 1, max: 15, adim: 0.5, yaz: v => `${fs(v)} kg`, tb: 'm (kg)' },
        { k: 'mu', ad: 'Sürtünme katsayısı (k)', min: 0, max: 0.8, adim: 0.05, yaz: v => fs(v), tb: 'k' }],
      hesap: v => { const G = v.m * g0, N = G, fmax = v.mu * N, kay = v.F > fmax + 1e-9, f = kay ? fmax : v.F, net = v.F - f; return { G, N, fmax, f, net, a: net / v.m, kay: kay ? 1 : 0 }; },
      kartlar: (v, H) => [['Ağırlık (G)', `${fs(H.G, 1)} N`, 'G = m · g', 'g'], ['Tepki (N)', `${fs(H.N, 1)} N`, 'yatay yüzey, düşey başka kuvvet yok'], ['En büyük sürtünme', `${fs(H.fmax, 1)} N`, 'f<sub>max</sub> = k · N'],
        ['Sürtünme (f)', `${fs(H.f, 1)} N`, H.kay ? 'kasa kayıyor: f = k · N' : 'kasa durgun: f = F (kadar)'], ['Net kuvvet', `${fs(H.net, 1)} N`, 'F<sub>net</sub> = F − f'], ['İvme (a)', `${fs(H.a, 2)} m/s²`, H.kay ? 'a = F<sub>net</sub> / m' : 'F ≤ f<sub>max</sub> → a = 0', 'p']],
      izle: [['f', 'sürtünme'], ['a', 'ivme']],
      cubuk: ['ivme', H => H.a, x => `${fs(x, 2)} m/s²`],
      bilgiEk: (k, v, H) => H.kay ? '' : 'F, en büyük sürtünmeyi aşmadıkça kasa duruyor ve sürtünme F kadar oluyor (sürtünme her zaman k · N değildir).',
      form: (v, H) => `${FM_('f<sub>max</sub> = k · N')} &nbsp; ${FM_(`a = ${F('F − f', 'm')}`)}<br>f<sub>max</sub> = ${fs(v.mu)} · ${fs(H.N, 1)} N = ${fs(H.fmax, 1)} N → ${H.kay ? `a = ${F(`${fs(v.F)} N − ${fs(H.f, 1)} N`, `${fs(v.m)} kg`)} = <b style="color:#4ade80">${fs(H.a, 2)} m/s²</b>` : `F ≤ f<sub>max</sub> → kasa durur, <b style="color:#4ade80">a = 0</b>`}`,
      notlar: ['<b>Sürtünme</b> harekete (ya da hareket eğilimine) zıt yönde, iki yüzeyin değme yüzeyinde etki eder.', '<b>N</b> yüzeye dik ve yüzeyden kasaya doğrudur; burada yalnız G ile dengelendiği için N = G\'dir (her durumda değil).', 'Kasa durgunken sürtünme kuvveti uygulanan kuvvet kadardır; en büyük değeri k · N\'dir.'],
      sistemler: [
        { ad: 'Aynı kasa, farklı kuvvet', L: [{ F: 10, m: 5, mu: 0.4 }, { F: 20, m: 5, mu: 0.4 }, { F: 40, m: 5, mu: 0.4 }],
          y: `f<sub>max</sub> = 0,4 · 50 = 20 N.<br>K: F = 10 N < 20 N → durur, f = 10 N · L: F = 20 N → durur (sınırda), f = 20 N · M: F = 40 N → kayar, a = ${F('40 − 20', '5')} = 4 m/s²<br>→ <b>a<sub>M</sub> > a<sub>K</sub> = a<sub>L</sub> = 0</b>, sürtünmeler: <b>f<sub>L</sub> = f<sub>M</sub> > f<sub>K</sub></b>`, n: ['Sürtünme kuvveti uygulanan kuvvete göre kendini ayarlar; en çok f<sub>max</sub> olur.'] },
        { ad: 'Aynı kuvvet, farklı kütle', L: [{ F: 40, m: 2, mu: 0.5 }, { F: 40, m: 4, mu: 0.5 }, { F: 40, m: 8, mu: 0.5 }],
          y: `K: f = 10 N, a = ${F('30', '2')} = 15 m/s² · L: f = 20 N, a = ${F('20', '4')} = 5 m/s² · M: f<sub>max</sub> = 40 N = F → durur<br>→ <b>a<sub>K</sub> > a<sub>L</sub> > a<sub>M</sub> = 0</b>`, n: ['Kütle artınca hem sürtünme büyür hem ivme için bölünen kütle büyür.'] },
        { ad: 'Farklı yüzeyler', L: [{ F: 30, m: 5, mu: 0 }, { F: 30, m: 5, mu: 0.3 }, { F: 30, m: 5, mu: 0.7 }],
          y: `K: sürtünmesiz, a = ${F('30', '5')} = 6 m/s² · L: f = 15 N, a = 3 m/s² · M: f<sub>max</sub> = 35 N > 30 N → durur, f = 30 N<br>→ <b>a<sub>K</sub> > a<sub>L</sub> > a<sub>M</sub> = 0</b>`, n: ['Sürtünme katsayısı yüzeylerin cinsine bağlıdır, değme alanına bağlı değildir.'] }],
      kur(g) { adKur('TYT3'); const o = { S: [] }, mat = FZ.dokuMat('tahta');
        for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat); k.castShadow = true; kenar(k, 0x5b3a1e); g.add(k);
          const ser = [0, 1].map(() => { const c = new THREE.Mesh(new THREE.BoxGeometry(1, .06, .06), new THREE.MeshLambertMaterial({ color: 0x6e4a28 })); k.add(c); return c; });   // kasa çıtaları
          o.S.push({ k, ser, oF: ok(0x2563eb, 'TYT3F' + i), of: ok(0xf97316, 'TYT3f' + i), oN: ok(0x16a34a, 'TYT3N' + i), oG: ok(0xdc2626, 'TYT3G' + i), oa: ok(0xfacc15, 'TYT3a' + i) });
          [['F', '#2563eb'], ['f', '#f97316'], ['N', '#16a34a'], ['G', '#dc2626'], ['a', '#a16207']].forEach(([q, c]) => etiket('TYT3' + q + i, q, c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const b = L.map(v => 1.1 + 0.07 * v.m), D = YP.diz(b.map(x => x / 2 + 1.3), 1.2);
        const fM = Math.max(...Hs.map((H, i) => Math.max(H.G, L[i].F, 1))), k = Math.min(1.6 / fM, ...Hs.map((H, i) => (b[i] / 2 - .06) / H.G)), aM = Math.max(...Hs.map(H => H.a), 1e-9);
        o.S.forEach((n, i) => { const v = L[i]; n.k.visible = !!v; if (!v) return; const H = Hs[i], a = b[i], X = D.xs[i];
          n.k.scale.setScalar(a); n.k.position.set(X, a / 2, 0); n.ser.forEach((c, j) => c.position.set(0, j ? .25 : -.25, .51));
          adYaz('TYT3', i, ad[i], et(S, 'm', `${fs(v.m)} kg · k = ${fs(v.mu)}`), V3(X, Math.max(a, k * H.N) + .75, 0), -50);
          const z = a / 2 + .05;
          YP.ok(S, n.oG, V3(X, a / 2, z), V3(0, -1, 0), k * H.G); if (!S._kisa) YP.tag(S, 'TYT3G' + i, et(S, 'G', `${fs(H.G, 1)} N`), V3(X + .12, a / 2 - k * H.G * .6, z), 70, 0);
          YP.ok(S, n.oN, V3(X - a * .25, 0, z), V3(0, 1, 0), k * H.N); if (!S._kisa) YP.tag(S, 'TYT3N' + i, et(S, 'N', `${fs(H.N, 1)} N`), V3(X - a * .25, k * H.N, z), -20, -22);
          YP.ok(S, n.oF, V3(X - a / 2 - k * v.F, a / 2, 0), V3(1, 0, 0), k * v.F); if (v.F > 0) YP.tag(S, 'TYT3F' + i, et(S, 'F', `${fs(v.F)} N`), V3(X - a / 2 - k * v.F / 2, a / 2, 0), 0, 32);
          YP.ok(S, n.of, V3(X, 0.04, z), V3(-1, 0, 0), k * H.f); if (H.f > 0) YP.tag(S, 'TYT3f' + i, et(S, 'f', `${fs(H.f, 1)} N`), V3(X - k * H.f / 2, 0, z), 0, 30);
          if (H.a > 1e-9) { YP.ok(S, n.oa, V3(X + .1, a + .3, 0), V3(1, 0, 0), 1.1 * H.a / aM); YP.tag(S, 'TYT3a' + i, et(S, 'a', `${fs(H.a, 2)} m/s²`), V3(X + .1 + .55 * H.a / aM, a + .3, 0), 0, 26); } });
        return { w: D.w, h: 2.6 }; } }); }

  // =====================================================================
  // 4) ENERJİ — raftaki top: potansiyel enerji, yere çarpma hızı
  // =====================================================================
  { const g0 = 10, s = 0.32;
    FZ.yorumKonu({ sinav: 'TYT', konu: 'Enerji', kod: 'TYT4', icon: '⚽', baslik: 'Potansiyel ve kinetik enerji',
      gorev: 'Topun kütlesini ve yüksekliğini değiştir; potansiyel enerjiyi ve düşerse yere çarpma hızını gözle (sürtünme yok). Yerdeki soluk top: yere çarptığı an.',
      v0: { m: 2, h: 5 }, data: [['g', '10 m/s²']],
      ibre: [{ k: 'm', ad: 'Kütle (m)', min: 0.5, max: 10, adim: 0.5, yaz: v => `${fs(v)} kg`, tb: 'm (kg)' },
        { k: 'h', ad: 'Yükseklik (h)', min: 1, max: 10, adim: 0.5, yaz: v => `${fs(v)} m`, tb: 'h (m)' }],
      hesap: v => { const Ep = v.m * g0 * v.h; return { Ep, Ek: Ep, v: Math.sqrt(2 * g0 * v.h), G: v.m * g0 }; },
      kartlar: (v, H) => [['Ağırlık (G)', `${fs(H.G, 1)} N`, 'G = m · g', 'g'], ['Potansiyel enerji', `${fs(H.Ep, 1)} J`, 'raftayken: E<sub>p</sub> = m · g · h', 'p'], ['Kinetik enerji', `${fs(H.Ek, 1)} J`, 'yere çarparken: E<sub>k</sub> = E<sub>p</sub>'],
        ['Çarpma hızı', `${fs(H.v, 2)} m/s`, 'v = √(2 · g · h)'], ['Yer çekiminin işi', `${fs(H.Ep, 1)} J`, 'W = G · h'], ['Mekanik enerji', `${fs(H.Ep, 1)} J`, 'korunur (sürtünme yok)']],
      izle: [['Ep', 'potansiyel enerji'], ['v', 'çarpma hızı']],
      cubuk: ['enerji', H => H.Ep, x => `${fs(x, 1)} J`],
      bilgiEk: k => k === 'm' ? 'Kütle arttı ama çarpma hızı aynı: hava direnci yokken bütün cisimler aynı hızla düşer.' : '',
      form: (v, H) => `${FM_('E<sub>p</sub> = m · g · h')} &nbsp; ${FM_(`E<sub>k</sub> = ${F('1', '2')} · m · v²`)}<br>m · g · h = ${F('1', '2')} · m · v² → ${FM_('v = √(2 · g · h)')}<br>E<sub>p</sub> = ${fs(v.m)} · 10 · ${fs(v.h)} = <b style="color:#4ade80">${fs(H.Ep, 1)} J</b> · v = √(2 · 10 · ${fs(v.h)}) = <b style="color:#4ade80">${fs(H.v, 2)} m/s</b>`,
      notlar: ['Top raftayken durgundur: <b>G</b> aşağı, rafın tepkisi <b>N</b> yukarıdır ve N = G (yalnız bu iki kuvvet var).', 'Düşerken potansiyel enerji kinetik enerjiye dönüşür; sürtünme yoksa toplam (mekanik) enerji korunur.', '<b>Sık yapılan yanlış:</b> "Ağır top daha hızlı düşer." Hava direnci yokken hız kütleye bağlı değildir.'],
      sistemler: [
        { ad: 'Aynı yükseklik, farklı kütle', L: [{ m: 1, h: 5 }, { m: 2, h: 5 }, { m: 4, h: 5 }],
          y: `E<sub>p</sub>: 50 J, 100 J, 200 J → <b>E<sub>M</sub> > E<sub>L</sub> > E<sub>K</sub></b><br>${FM_('v = √(2 · g · h)')} → h aynı → <b>v<sub>K</sub> = v<sub>L</sub> = v<sub>M</sub> = 10 m/s</b>`, n: ['Enerji kütleyle orantılı, çarpma hızı kütleden bağımsız.'] },
        { ad: 'Aynı kütle, farklı yükseklik', L: [{ m: 2, h: 2 }, { m: 2, h: 4.5 }, { m: 2, h: 8 }],
          y: `E<sub>p</sub>: 40 J, 90 J, 160 J (h ile orantılı)<br>v: √40 ≈ 6,3 m/s, √90 ≈ 9,5 m/s, √160 ≈ 12,6 m/s → h 4 katına çıkınca v yalnız <b>2 katına</b> çıkar.`, n: ['v, √h ile orantılıdır.'] },
        { ad: 'Aynı enerji', L: [{ m: 4, h: 2 }, { m: 2, h: 4 }, { m: 1, h: 8 }],
          y: `E<sub>p</sub> hepsinde 80 J → <b>E<sub>K</sub> = E<sub>L</sub> = E<sub>M</sub></b><br>Çarpma hızı yalnız h\'ye bağlı → <b>v<sub>M</sub> > v<sub>L</sub> > v<sub>K</sub></b>`, n: ['Aynı enerjiye sahip cisimlerin hızları aynı olmak zorunda değildir.'] }],
      kur(g) { adKur('TYT4'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const ayak = silindir(t, .06, .06, 1, 0x6b7280, 0, .5, -.25, { edge: false }), raf = kutu(t, 1.1, .08, .7, 0x9a6b3f, .2, 1, 0, { edge: false });
          const top = FZ.metalTop(t, .2, 0, 1, 0, 0xef4444), hay = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 14), new THREE.MeshLambertMaterial({ color: 0xef4444, transparent: true, opacity: .25, depthWrite: false })); t.add(hay);
          const yol = FZ.ledRota(t, { renk: 0x64748b, en: .11 });
          o.S.push({ t, ayak, raf, top, hay, yol, oG: ok(0xdc2626, 'TYT4G' + i), oN: ok(0x16a34a, 'TYT4N' + i), ov: ok(0x7c3aed, 'TYT4v' + i) });
          [['G', '#dc2626'], ['N', '#16a34a'], ['v', '#7c3aed'], ['E', '#0369a1']].forEach(([q, c]) => etiket('TYT4' + q + i, q, c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => 1.2), 1.6), gM = Math.max(...Hs.map(H => H.G)), vM = Math.max(...Hs.map(H => H.v)); let mh = 0;
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], h = v.h * s, r = .2 + .07 * Math.cbrt(v.m), X = D.xs[i]; mh = Math.max(mh, h);
          n.t.position.set(X, 0, 0); n.ayak.scale.y = h; n.ayak.position.y = h / 2; n.raf.position.y = h - .04;
          n.top.scale.setScalar(r / .2); n.top.position.set(0, h + r, 0); n.hay.scale.setScalar(r / .2); n.hay.position.set(0, r, 0); n.hay.visible = S.goster;
          if (S.goster) FZ.setLine(n.yol, [V3(0, h, 0), V3(0, 2 * r, 0)]); else n.yol.visible = false;
          adYaz('TYT4', i, ad[i], et(S, 'm', `${fs(v.m)} kg · h = ${fs(v.h)} m`), V3(X, h + 2 * r + .1, 0), -70);
          const k = 0.9 / gM; YP.ok(S, n.oG, V3(X, h + r, r + .02), V3(0, -1, 0), k * H.G); YP.ok(S, n.oN, V3(X - r * .5, h, r + .02), V3(0, 1, 0), k * H.G);
          YP.tag(S, 'TYT4G' + i, et(S, 'G', `${fs(H.G, 1)} N`), V3(X + r, h + r - k * H.G * .5, 0), 64, 0); YP.tag(S, 'TYT4N' + i, et(S, 'N', `${fs(H.G, 1)} N`), V3(X - r, h + k * H.G * .6, 0), -64, 0);
          YP.ok(S, n.ov, V3(X + r + .12, 2 * r + .9 * H.v / vM, 0), V3(0, -1, 0), .9 * H.v / vM);
          YP.tag(S, 'TYT4v' + i, et(S, 'v', `${fs(H.v, 1)} m/s`), V3(X + r + .12, r, 0), 40, 24);
          YP.tag(S, 'TYT4E' + i, et(S, 'E<sub>p</sub>', `${fs(H.Ep, 0)} J`), V3(X - .3, h * .5, 0), -60, 0); });
        return { w: D.w, h: mh + .8 }; } }); }

  // =====================================================================
  // 5) ISI VE SICAKLIK — ocakta tencere: Q = m · c · ΔT, kaynama
  // =====================================================================
  { const c = 1, Lb = 540, T0 = 20;
    const hes = v => { const Qk = v.m * c * (100 - v.T0); if (v.Q <= Qk) return { T: v.T0 + v.Q / (v.m * c), buhar: 0, Qk, dT: v.Q / (v.m * c) };
      const b = Math.min(v.m, (v.Q - Qk) / Lb); return { T: 100, buhar: b, Qk, dT: 100 - v.T0 }; };
    FZ.yorumKonu({ sinav: 'TYT', konu: 'Isı ve Sıcaklık', kod: 'TYT5', icon: '🔥', baslik: 'Isı, sıcaklık ve kaynama',
      gorev: 'Tenceredeki suyun kütlesini, ilk sıcaklığını ve verilen ısıyı değiştir; son sıcaklığı ve kaynamayı gözle.',
      v0: { m: 500, Q: 20000, T0: 20 },
      ibre: [{ k: 'm', ad: 'Su kütlesi (m)', min: 100, max: 1000, adim: 50, yaz: v => `${fs(v)} g`, tb: 'm (g)' },
        { k: 'Q', ad: 'Verilen ısı (Q)', min: 0, max: 100000, adim: 1000, yaz: v => `${fs(v / 1000, 1)} kcal`, tb: 'Q (kcal)', tf: v => fs(v / 1000, 1) },
        { k: 'T0', ad: 'İlk sıcaklık (T₀)', min: 0, max: 60, adim: 5, yaz: v => `${fs(v)} °C`, tb: 'T₀ (°C)' }],
      hesap: v => { const r = hes(v); return { T: r.T, dT: r.dT, buhar: r.buhar, Qk: r.Qk, kay: r.buhar > 0 ? 1 : 0, Qg: v.Q }; },
      kartlar: (v, H) => [['Son sıcaklık', `${fs(H.T, 1)} °C`, H.kay ? 'kaynıyor: sıcaklık sabit' : 'T = T₀ + ΔT', 'p'], ['Sıcaklık değişimi', `${fs(H.dT, 1)} °C`, 'ΔT = Q / (m · c)'], ['Öz ısı (c)', '1 cal/g·°C', 'su'],
        ['Kaynamaya kadar ısı', `${fs(H.Qk / 1000, 1)} kcal`, 'm · c · (100 − T₀)'], ['Buharlaşan su', `${fs(H.buhar, 1)} g`, H.kay ? 'm<sub>b</sub> = (Q − Q<sub>k</sub>) / L' : 'kaynama yok'], ['Isı sığası', `${fs(v.m, 0)} cal/°C`, 'm · c']],
      izle: [['T', 'son sıcaklık'], ['buhar', 'buharlaşan su']],
      cubuk: ['sıcaklık', H => H.T, x => `${fs(x, 1)} °C`],
      bilgiEk: (k, v, H) => H.kay ? 'Su 100 °C\'ye ulaştı: verilen ısı artık sıcaklığı yükseltmiyor, suyu buharlaştırıyor (hal değişiminde sıcaklık sabit).' : '',
      form: (v, H) => `${FM_('Q = m · c · ΔT')} &nbsp; ${FM_('Q = m · L')} (kaynarken)<br>${H.kay ? `Q<sub>k</sub> = ${fs(v.m)} · 1 · ${fs(100 - v.T0)} = ${fs(H.Qk, 0)} cal → kalan ${fs(v.Q - H.Qk, 0)} cal buharlaştırır: m<sub>b</sub> = ${F(fs(v.Q - H.Qk, 0), '540')} = <b style="color:#4ade80">${fs(H.buhar, 1)} g</b>` : `ΔT = ${F(`${fs(v.Q, 0)} cal`, `${fs(v.m)} g · 1 cal/g·°C`)} = <b style="color:#4ade80">${fs(H.dT, 1)} °C</b>`}`,
      notlar: ['<b>Isı</b> bir enerji aktarımıdır (cal, J); <b>sıcaklık</b> taneciklerin ortalama hareket enerjisinin ölçüsüdür (°C, K).', 'Kaynama sırasında verilen ısı hal değişimine harcanır; sıcaklık 100 °C\'de sabit kalır (deniz seviyesi).', 'Aynı ısı, kütlesi büyük suda daha az sıcaklık artışı yapar (ısı sığası büyük).'],
      sistemler: [
        { ad: 'Aynı ısı, farklı kütle', L: [{ m: 200, Q: 10000, T0: 20 }, { m: 400, Q: 10000, T0: 20 }, { m: 800, Q: 10000, T0: 20 }],
          y: `ΔT: 50 °C, 25 °C, 12,5 °C → <b>T<sub>K</sub> > T<sub>L</sub> > T<sub>M</sub></b> (70, 45, 32,5 °C)`, n: ['ΔT kütleyle ters orantılı.'] },
        { ad: 'Kaynama sınırı', L: [{ m: 500, Q: 30000, T0: 20 }, { m: 500, Q: 40000, T0: 20 }, { m: 500, Q: 67000, T0: 20 }],
          y: `Kaynamaya kadar 500 · 80 = 40 kcal gerekir.<br>K: 80 °C · L: tam 100 °C (buhar yok) · M: 100 °C, kalan 27 kcal → ${F('27 000', '540')} = 50 g buhar<br>→ <b>T<sub>L</sub> = T<sub>M</sub> > T<sub>K</sub></b>`, n: ['L ve M\'nin sıcaklıkları aynı ama M\'ye daha çok ısı verilmiştir: ısı ile sıcaklık aynı şey değildir.'] },
        { ad: 'Farklı ilk sıcaklık', L: [{ m: 400, Q: 16000, T0: 0 }, { m: 400, Q: 16000, T0: 30 }, { m: 400, Q: 16000, T0: 60 }],
          y: `ΔT = ${F('16 000', '400')} = 40 °C (hepsinde, kaynamadıkça)<br>K: 40 °C · L: 70 °C · M: 60 + 40 = 100 °C → tam kaynama noktası<br>→ <b>ΔT<sub>K</sub> = ΔT<sub>L</sub> = ΔT<sub>M</sub></b>, <b>T<sub>M</sub> > T<sub>L</sub> > T<sub>K</sub></b>`, n: ['Aynı ısı aynı kütleye aynı ΔT verir; son sıcaklık ilk sıcaklığa bağlıdır.'] }],
      kur(g) { adKur('TYT5'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); const oc = FZ.ocak(t, 1);
          const ten = new THREE.Mesh(new THREE.CylinderGeometry(.5, .46, .7, 28, 1, true), Object.assign(FZ.metal(0xb8c0cc), { side: THREE.DoubleSide })); ten.position.y = .74; t.add(ten);
          silindir(t, .46, .46, .03, 0x9ca3af, 0, .4, 0, { edge: false });
          [-1, 1].forEach(sx => { const k = kutu(t, .16, .05, .08, 0x111827, sx * .58, 1.0, 0, { edge: false }); });
          const su = new THREE.Mesh(new THREE.CylinderGeometry(.47, .45, 1, 28), new THREE.MeshPhongMaterial({ color: 0x38bdf8, transparent: true, opacity: .75, shininess: 90 })); t.add(su);
          // termometre: cam boru + kırmızı sıvı sütunu (0–110 °C)
          const tb = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.5, 10), FZ.camMat(0xffffff, .45)); tb.position.set(.25, 1.25, 0); tb.rotation.z = -.15; t.add(tb);
          const kr = silindir(tb, .018, .018, 1, 0xdc2626, 0, 0, 0, { edge: false }); const hz = FZ.top(tb, .045, 0xdc2626, 0, -.75, 0, { edge: false });
          const kab = []; for (let j = 0; j < 8; j++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .7 })); t.add(b); kab.push(b); }
          etiket('TYT5T' + i, '', '#dc2626'); o.S.push({ t, su, kr, kab }); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => .9), 1.6), mM = 1000;
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i];
          n.t.position.set(X, 0, 0); const kal = (v.m - H.buhar) / mM, sh = Math.max(.02, .6 * kal); n.su.scale.y = sh; n.su.position.y = .42 + sh / 2;
          const f = H.T / 110; n.kr.scale.y = Math.max(.01, 1.4 * f); n.kr.position.y = -.72 + 1.4 * f / 2;
          n.kab.forEach((b, j) => { b.visible = !!H.kay; if (!H.kay) return; const u = ((S.t * .6 + j / 8) % 1); b.position.set(Math.sin(j * 2.3) * .25, .42 + sh + u * 1.1, Math.cos(j * 1.7) * .2); b.material.opacity = .7 * (1 - u); });
          adYaz('TYT5', i, ad[i], et(S, 'm', `${fs(v.m)} g · T₀ = ${fs(v.T0)} °C<br>Q = ${fs(v.Q / 1000, 1)} kcal`), V3(X, 2.1, 0), -60);
          YP.tag(S, 'TYT5T' + i, et(S, 'T', `${fs(H.T, 1)} °C${H.kay ? ' · kaynıyor' : ''}`), V3(X, .4, .6), 0, 40); });
        return { w: D.w, h: 2.2 }; } }); }

  // =====================================================================
  // 6) ELEKTROSTATİK — Coulomb kuvveti (yalıtkan ayaklı metal küreler)
  // =====================================================================
  { const s = 0.07;   // 1 cm = 0,07 birim
    const renk = q => q > 0 ? 0xdc2626 : q < 0 ? 0x1d4ed8 : 0xb8c0cc;
    FZ.yorumKonu({ sinav: 'TYT', konu: 'Elektrostatik', kod: 'TYT6', icon: '⚡', baslik: 'Yükler arası elektriksel kuvvet',
      gorev: 'Kürelerin yüklerini ve aralarındaki uzaklığı değiştir; elektriksel kuvvetin büyüklüğünü ve yönünü gözle.',
      v0: { q1: 3, q2: -2, d: 30 }, data: [['k', '9 · 10⁹ N·m²/C²']],
      ibre: [{ k: 'q1', ad: '1. yük (q₁)', min: -6, max: 6, adim: 0.5, yaz: v => `${v > 0 ? '+' : ''}${fs(v)} μC`, tb: 'q₁ (μC)' },
        { k: 'q2', ad: '2. yük (q₂)', min: -6, max: 6, adim: 0.5, yaz: v => `${v > 0 ? '+' : ''}${fs(v)} μC`, tb: 'q₂ (μC)' },
        { k: 'd', ad: 'Uzaklık (d)', min: 10, max: 80, adim: 5, yaz: v => `${fs(v)} cm`, tb: 'd (cm)' }],
      hesap: v => { const Fv = 9e9 * Math.abs(v.q1 * v.q2) * 1e-12 / (v.d / 100) ** 2; return { F: Fv, it: v.q1 * v.q2 > 0 ? 1 : v.q1 * v.q2 < 0 ? -1 : 0 }; },
      kartlar: (v, H) => [['Elektriksel kuvvet', `${fs(H.F, 3)} N`, 'F = k · |q₁ · q₂| / d²', 'p'], ['Etkileşim', H.it > 0 ? 'İTME' : H.it < 0 ? 'ÇEKME' : 'YOK', H.it > 0 ? 'aynı işaretli yükler' : H.it < 0 ? 'zıt işaretli yükler' : 'yüklerden biri sıfır'],
        ['1. küreye', `${fs(H.F, 3)} N`, 'büyüklükler eşit'], ['2. küreye', `${fs(H.F, 3)} N`, 'etki – tepki: zıt yönlü'], ['Uzaklık', `${fs(v.d / 100)} m`, 'SI: metre'], ['Yük çarpımı', `${fs(v.q1 * v.q2)} μC²`, '']],
      izle: [['F', 'kuvvet']],
      cubuk: ['kuvvet', H => H.F, x => `${fs(x, 3)} N`],
      bilgiEk: (k, v, H, o, Ho) => Ho.F > 0 && H.F > 0 ? `Kuvvet ${fs(H.F / Ho.F)} katına çıktı.${k === 'd' ? ' Uzaklık k katına çıkınca kuvvet 1/k² katına iner.' : ''}` : '',
      form: (v, H) => `${FM_(`F = k · ${F('|q₁ · q₂|', 'd²')}`)}<br>F = 9 · 10⁹ · ${F(`${fs(Math.abs(v.q1))} · 10⁻⁶ · ${fs(Math.abs(v.q2))} · 10⁻⁶`, `(${fs(v.d / 100)})²`)} = <b style="color:#4ade80">${fs(H.F, 3)} N</b>`,
      notlar: ['Kuvvetler <b>kürelerin üzerinde</b>, merkezleri birleştiren doğru boyuncadır; aynı işaretli yükler iter, zıt işaretliler çeker.', 'İki küreye etki eden kuvvetler <b>eşit büyüklükte ve zıt yönlüdür</b> (yükler farklı olsa bile) — etki–tepki çiftidir.', '(+) yük kırmızı, (−) yük mavi gösterilmiştir.'],
      sistemler: [
        { ad: 'Uzaklık değişiyor', L: [{ q1: 2, q2: 2, d: 20 }, { q1: 2, q2: 2, d: 40 }, { q1: 2, q2: 2, d: 60 }],
          y: `Yükler aynı → F ∝ ${F('1', 'd²')}: F<sub>K</sub> = 0,9 N, F<sub>L</sub> = 0,225 N, F<sub>M</sub> = 0,1 N → <b>F<sub>K</sub> : F<sub>L</sub> : F<sub>M</sub> = 9 : ${fs(2.25)} : 1</b><br>Hepsi itme (aynı işaret).`, n: ['Uzaklık 2 katına çıkınca kuvvet 4\'te 1\'ine iner.'] },
        { ad: 'Yük işaretleri', L: [{ q1: 3, q2: 3, d: 30 }, { q1: 3, q2: -3, d: 30 }, { q1: -3, q2: -3, d: 30 }],
          y: `|q₁ · q₂| ve d aynı → <b>F<sub>K</sub> = F<sub>L</sub> = F<sub>M</sub> = 0,9 N</b><br>K ve M: itme · L: çekme. İşaret yalnız yönü belirler.`, n: ['(−) · (−) çarpımı pozitiftir: iki eksi yük birbirini iter.'] },
        { ad: 'Farklı yükler', L: [{ q1: 1, q2: 6, d: 30 }, { q1: 2, q2: 3, d: 30 }, { q1: 4, q2: -4, d: 30 }],
          y: `q₁ · q₂: 6, 6, 16 → <b>F<sub>M</sub> > F<sub>K</sub> = F<sub>L</sub></b> (0,6 N, 0,6 N, 1,6 N)<br>K\'de küçük yüke etki eden kuvvet de büyük yüke etki eden kuvvet de 0,6 N\'dir.`, n: ['Yükü küçük olan küre daha az kuvvet görmez.'] }],
      kur(g) { adKur('TYT6'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); const ay = [FZ.yalitkanAyak(t, 0, 1), FZ.yalitkanAyak(t, 0, 1)];
          const kr = [FZ.metalTop(t, .3, 0, 1.3, 0, 0xdc2626), FZ.metalTop(t, .3, 0, 1.3, 0, 0x1d4ed8)];
          o.S.push({ t, ay, kr, o1: ok(0x7c3aed, 'TYT6F' + i), o2: ok(0x7c3aed, 'TYT6F' + i) });
          ['a', 'b', 'q', 'r'].forEach(q => etiket('TYT6' + q + i, '', '#7c3aed')); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(v => v.d * s / 2 + .5), 2), fM = Math.max(...Hs.map(H => H.F), 1e-9), kF = Math.min(1.1 / fM, ...Hs.map((H, i) => H.it < 0 ? (L[i].d * s / 2 - .3 - .06) / H.F : Infinity));
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], dd = v.d * s;
          n.t.position.set(X, 0, 0); const xs = [-dd / 2, dd / 2]; n.ay.forEach((a, j) => a.position.x = xs[j]);
          n.kr.forEach((k, j) => { const q = j ? v.q2 : v.q1; k.position.x = xs[j]; k.material.color.setHex(renk(q)); k.material.emissive = k.material.emissive || new THREE.Color(); k.material.emissive.setHex(q > 0 ? 0x3a0505 : q < 0 ? 0x050a3a : 0);
            if (!S._kisa) { FZ.setTag('TYT6' + (j ? 'r' : 'q') + i, `${q > 0 ? '+' : ''}${fs(q)} μC`); FZ.show('TYT6' + (j ? 'r' : 'q') + i, V3(X + xs[j], 1.3, 0), 1, 0, 50); } });
          adYaz('TYT6', i, ad[i], et(S, 'd', `${fs(v.d)} cm`), V3(X, 2.1, 0), -50);
          const Lk = kF * H.F, yon = H.it > 0 ? 1 : -1;
          if (H.F > 0) { YP.ok(S, n.o1, V3(X + xs[0] - yon * .3, 1.3, 0), V3(-yon, 0, 0), Lk); YP.ok(S, n.o2, V3(X + xs[1] + yon * .3, 1.3, 0), V3(yon, 0, 0), Lk);   // kürenin yüzeyinden başlar
            YP.tag(S, 'TYT6a' + i, S._kisa ? `${fs(H.F, 2)} N` : `F = ${fs(H.F, 2)} N (her birine)`, V3(X, 1.3, 0), 0, -46); } });
        return { w: D.w + 1.2, h: 2.3 }; } }); }

  // =====================================================================
  // 7) ELEKTRİK VE MANYETİZMA — pil ve iki ampul: seri / paralel
  // =====================================================================
  { const W = 2.6, YU = 2.2, YO = 1.0;
    FZ.yorumKonu({ sinav: 'TYT', konu: 'Elektrik ve Manyetizma', kod: 'TYT7', icon: '💡', baslik: 'Seri ve paralel bağlı ampuller',
      gorev: 'Pilin gerilimini, ampullerin dirençlerini ve bağlama biçimini değiştir; akımları, güçleri ve parlaklıkları gözle.',
      v0: { V: 12, R1: 6, R2: 6, b: 'seri' },
      ibre: [{ k: 'V', ad: 'Gerilim (V)', min: 1.5, max: 24, adim: 1.5, yaz: v => `${fs(v)} V`, tb: 'V (V)' },
        { k: 'R1', ad: '1. ampul (R₁)', min: 2, max: 24, adim: 1, yaz: v => `${fs(v)} Ω`, tb: 'R₁ (Ω)' },
        { k: 'R2', ad: '2. ampul (R₂)', min: 2, max: 24, adim: 1, yaz: v => `${fs(v)} Ω`, tb: 'R₂ (Ω)' }],
      secim: [{ k: 'b', ad: 'Bağlama', secenek: [['seri', 'Seri'], ['paralel', 'Paralel']] }],
      hesap: v => { if (v.b === 'seri') { const R = v.R1 + v.R2, I = v.V / R; return { R, I, I1: I, I2: I, V1: I * v.R1, V2: I * v.R2, P1: I * I * v.R1, P2: I * I * v.R2 }; }
        const I1 = v.V / v.R1, I2 = v.V / v.R2; return { R: v.R1 * v.R2 / (v.R1 + v.R2), I: I1 + I2, I1, I2, V1: v.V, V2: v.V, P1: v.V * I1, P2: v.V * I2 }; },
      kartlar: (v, H) => [['Eşdeğer direnç', `${fs(H.R, 2)} Ω`, v.b === 'seri' ? 'R = R₁ + R₂' : '1/R = 1/R₁ + 1/R₂'], ['Ana akım', `${fs(H.I, 2)} A`, 'I = V / R', 'p'], ['Akımlar', `${fs(H.I1, 2)} A · ${fs(H.I2, 2)} A`, 'I₁ · I₂'],
        ['Gerilimler', `${fs(H.V1, 2)} V · ${fs(H.V2, 2)} V`, 'V₁ · V₂'], ['1. ampul gücü', `${fs(H.P1, 2)} W`, 'P = I² · R', 'g'], ['2. ampul gücü', `${fs(H.P2, 2)} W`, 'parlaklık güce bağlı', 'g']],
      izle: [['I', 'ana akım'], ['P1', '1. ampulün parlaklığı'], ['P2', '2. ampulün parlaklığı']],
      cubuk: ['ana akım', H => H.I, x => `${fs(x, 2)} A`],
      bilgiEk: (k, v) => v.b === 'seri' ? 'Seride akım her ampulden aynıdır; direnci büyük olan ampul daha parlak yanar (P = I² · R).' : 'Paralelde gerilimler eşittir; direnci küçük olan ampul daha parlak yanar (P = V² / R).',
      form: (v, H) => `${FM_(`I = ${F('V', 'R<sub>eş</sub>')}`)} &nbsp; ${FM_('P = I² · R')} &nbsp; ${FM_(`P = ${F('V²', 'R')}`)}<br>${v.b === 'seri' ? `R<sub>eş</sub> = ${fs(v.R1)} + ${fs(v.R2)} = ${fs(H.R)} Ω` : `R<sub>eş</sub> = ${F(`${fs(v.R1)} · ${fs(v.R2)}`, `${fs(v.R1)} + ${fs(v.R2)}`)} = ${fs(H.R, 2)} Ω`} → I = ${F(`${fs(v.V)} V`, `${fs(H.R, 2)} Ω`)} = <b style="color:#4ade80">${fs(H.I, 2)} A</b>`,
      notlar: ['Akım (kırmızı oklar) üreteçte − kutuptan + kutba, dış devrede + kutuptan − kutba doğrudur.', '<b>Seri:</b> tek yol, akımlar eşit, gerilim paylaşılır. <b>Paralel:</b> kollar, gerilimler eşit, akım paylaşılır.', 'Ampulün parlaklığı harcadığı güce bağlıdır; akım ya da direnç tek başına yetmez.'],
      sistemler: [
        { ad: 'Seri bağlı ampuller', L: [{ V: 12, R1: 3, R2: 9, b: 'seri' }, { V: 12, R1: 6, R2: 6, b: 'seri' }, { V: 12, R1: 9, R2: 3, b: 'seri' }],
          y: `Hepsinde R<sub>eş</sub> = 12 Ω → I = 1 A (eşit)<br>K: P₁ = 3 W, P₂ = 9 W · L: 6 W, 6 W · M: 9 W, 3 W<br>→ Seride <b>direnci büyük olan ampul daha parlak</b>.`, n: ['Seri bağlı ampullerden geçen akım aynıdır.'] },
        { ad: 'Paralel bağlı ampuller', L: [{ V: 12, R1: 3, R2: 12, b: 'paralel' }, { V: 12, R1: 6, R2: 6, b: 'paralel' }, { V: 12, R1: 12, R2: 3, b: 'paralel' }],
          y: `Gerilimler 12 V (eşit). K: I₁ = 4 A, P₁ = 48 W; I₂ = 1 A, P₂ = 12 W · L: 2 A, 2 A, 24 W, 24 W<br>Ana akım: K: 5 A, L: 4 A, M: 5 A → <b>I<sub>K</sub> = I<sub>M</sub> > I<sub>L</sub></b><br>Paralelde <b>direnci küçük olan ampul daha parlak</b>.`, n: ['Paralel kollarda gerilim aynı, akım dirençle ters orantılı.'] },
        { ad: 'Aynı ampuller, farklı bağlama', L: [{ V: 12, R1: 6, R2: 6, b: 'seri' }, { V: 12, R1: 6, R2: 6, b: 'paralel' }],
          y: `K (seri): R = 12 Ω, I = 1 A, her ampul 6 W · L (paralel): R = 3 Ω, I = 4 A, her ampul 24 W<br>→ <b>L\'deki ampuller K\'dekilerden 4 kat güçlü (daha parlak)</b>; L\'nin pili daha çabuk biter.`, n: ['Paralel bağlamada her ampul pilin tüm gerilimini alır.'] }],
      kur(g) { adKur('TYT7'); const o = { S: [] }, tel = (t, x1, y1, x2, y2) => { const L = Math.hypot(x2 - x1, y2 - y1), m = kutu(t, L + .05, .05, .05, 0x111827, (x1 + x2) / 2, (y1 + y2) / 2, 0, { edge: false }); m.rotation.z = Math.atan2(y2 - y1, x2 - x1); return m; };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); const x0 = -W / 2, x1 = W / 2;
          const ort = [tel(t, x0, .3, x0, YU), tel(t, x1, .3, x1, YU), tel(t, x0, .3, -.45, .3), tel(t, .45, .3, x1, .3), tel(t, x0, YU, x1, YU)];
          const par = [tel(t, x0, YO, x1, YO)];
          const pil = FZ.pil(t, .9); pil.rotation.z = -Math.PI / 2; pil.position.set(0, .3, 0);   // + kutbu sağda
          const amp = [FZ.ampul(t, 1), FZ.ampul(t, 1)];
          const ak = [0, 1, 2, 3, 4].map(j => ok(0xdc2626, 'TYT7I' + i));
          ['p', 'q', 'I'].forEach(q => etiket('TYT7' + q + i, '', q === 'I' ? '#dc2626' : '#a16207'));
          o.S.push({ t, par, amp, ak }); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => W / 2 + .3), 1.2), pM = Math.max(...Hs.map(H => Math.max(H.P1, H.P2)), 1e-9), iM = Math.max(...Hs.map(H => H.I), 1e-9);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], seri = v.b === 'seri';
          n.t.position.set(X, 0, 0); n.par.forEach(m => m.visible = !seri);
          const ps = seri ? [[-.75, YU], [.75, YU]] : [[-.5, YU], [-.5, YO]], ac = seri ? 0 : .55;
          n.amp.forEach((a, j) => { a.position.set(ps[j][0], ps[j][1] + .02, 0); a.parla(Math.min(1, (j ? H.P2 : H.P1) / Math.max(pM, 1) * 1.1)); });
          const k = .55 / iM, z = .12, x0 = -W / 2, x1 = W / 2, ak = (j, from, dir, I) => YP.ok(S, n.ak[j], V3(X + from[0], from[1], z), dir, k * I);
          // geleneksel akım: + (sağ) → sağ dikey yukarı → üst kol(lar) sağdan sola → sol dikey aşağı → − (sol)
          ak(0, [x1, .45], V3(0, 1, 0), H.I); ak(1, [x0, YU - .15], V3(0, -1, 0), H.I);
          ak(2, [ac + k * H.I1 / 2, YU], V3(-1, 0, 0), H.I1); if (!seri) ak(3, [ac + k * H.I2 / 2, YO], V3(-1, 0, 0), H.I2);
          YP.tag(S, 'TYT7I' + i, et(S, 'I', `${fs(H.I, 2)} A`), V3(X + x1, .9, 0), 56, 0);
          YP.tag(S, 'TYT7p' + i, `${fs(H.P1, 1)} W`, V3(X + ps[0][0], ps[0][1] + .95, 0), 0, -16); YP.tag(S, 'TYT7q' + i, `${fs(H.P2, 1)} W`, V3(X + ps[1][0], ps[1][1] + (seri ? .95 : .6), 0), seri ? 0 : -74, seri ? -16 : 0);
          adYaz('TYT7', i, ad[i], `${fs(v.V)} V · R₁ = ${fs(v.R1)} Ω · R₂ = ${fs(v.R2)} Ω<br>${seri ? 'seri' : 'paralel'}`, V3(X, YU + 1.45, 0), -50); });
        return { w: D.w, h: YU + 1.3 }; } }); }

  // =====================================================================
  // 9) DALGALAR — gergin ip: v = √(F / μ), λ = v / f
  // =====================================================================
  { const mu = 1, LIP = 6, N = 70;
    FZ.yorumKonu({ sinav: 'TYT', konu: 'Dalgalar', kod: 'TYT9', icon: '〰️', baslik: 'Frekans, dalga boyu ve hız',
      gorev: 'Titreşim üretecinin frekansını, ipin gerginliğini ve genliği değiştir; dalga boyunun ve hızın nasıl değiştiğini gözle.',
      v0: { f: 1, Fg: 9, A: 20 },
      ibre: [{ k: 'f', ad: 'Frekans (f)', min: 0.5, max: 3, adim: 0.25, yaz: v => `${fs(v)} Hz`, tb: 'f (Hz)' },
        { k: 'Fg', ad: 'İpteki gerilme (F)', min: 1, max: 36, adim: 1, yaz: v => `${fs(v)} N`, tb: 'F (N)' },
        { k: 'A', ad: 'Genlik (A)', min: 5, max: 40, adim: 5, yaz: v => `${fs(v)} cm`, tb: 'A (cm)' }],
      hesap: v => { const vh = Math.sqrt(v.Fg / mu); return { v: vh, l: vh / v.f, T: 1 / v.f, A: v.A }; },
      kartlar: (v, H) => [['Dalga hızı (v)', `${fs(H.v, 2)} m/s`, 'ortama (gerginliğe) bağlı', 'p'], ['Dalga boyu (λ)', `${fs(H.l, 2)} m`, 'λ = v / f'], ['Periyot (T)', `${fs(H.T, 2)} s`, 'T = 1 / f'],
        ['Frekans (f)', `${fs(v.f)} Hz`, 'kaynağa bağlı'], ['Genlik (A)', `${fs(v.A)} cm`, 'enerjiyle ilgili'], ['İpin birim uzunluk kütlesi', '1 kg/m', 'μ']],
      izle: [['v', 'hız'], ['l', 'dalga boyu']],
      cubuk: ['dalga boyu', H => H.l, x => `${fs(x, 2)} m`],
      bilgiEk: k => k === 'f' ? 'Frekans kaynağa bağlıdır; hız ortama bağlı olduğu için değişmez, dalga boyu frekansla ters orantılı değişir.' : k === 'A' ? 'Genlik hızı da dalga boyunu da değiştirmez.' : '',
      form: (v, H) => `${FM_('v = λ · f')} &nbsp; ${FM_(`v = √${F('F', 'μ')}`)}<br>v = √${F(fs(v.Fg), '1')} = ${fs(H.v, 2)} m/s → λ = ${F(`${fs(H.v, 2)} m/s`, `${fs(v.f)} Hz`)} = <b style="color:#4ade80">${fs(H.l, 2)} m</b>`,
      notlar: ['<b>Hız</b> ortama bağlıdır (ipin gerginliği, birim uzunluk kütlesi). <b>Frekans</b> kaynağa bağlıdır.', 'Ortam değişmedikçe frekans artarsa dalga boyu kısalır; hız değişmez.', 'İpteki her nokta yukarı–aşağı titreşir; ilerleyen yalnız dalga biçimi ve enerjidir (enine dalga).'],
      sistemler: [
        { ad: 'Aynı ip, farklı frekans', L: [{ f: 0.5, Fg: 9, A: 20 }, { f: 1, Fg: 9, A: 20 }, { f: 2, Fg: 9, A: 20 }],
          y: `v = √9 = 3 m/s (hepsinde) → λ = ${F('3', 'f')}: 6 m, 3 m, 1,5 m → <b>λ<sub>K</sub> > λ<sub>L</sub> > λ<sub>M</sub></b>, <b>v<sub>K</sub> = v<sub>L</sub> = v<sub>M</sub></b>`, n: ['Frekans 2 katına çıkınca dalga boyu yarıya iner.'] },
        { ad: 'Farklı gerginlik', L: [{ f: 1, Fg: 4, A: 20 }, { f: 1, Fg: 16, A: 20 }, { f: 1, Fg: 36, A: 20 }],
          y: `v: 2, 4, 6 m/s → f aynı → λ: 2, 4, 6 m → <b>v<sub>M</sub> > v<sub>L</sub> > v<sub>K</sub></b>, <b>λ<sub>M</sub> > λ<sub>L</sub> > λ<sub>K</sub></b>`, n: ['Gerginlik 4 katına çıkınca hız 2 katına çıkar.'] },
        { ad: 'Genlik farkı', L: [{ f: 1.5, Fg: 9, A: 10 }, { f: 1.5, Fg: 9, A: 25 }, { f: 1.5, Fg: 9, A: 40 }],
          y: `f ve ip aynı → <b>v ve λ hepsinde eşit</b> (3 m/s, 2 m)<br>Yalnız genlik farklı: M\'nin taşıdığı enerji en büyük.`, n: ['Genlik dalganın hızını ve dalga boyunu etkilemez.'] }],
      kur(g) { adKur('TYT9'); const o = { S: [] }, geo = new THREE.SphereGeometry(.045, 8, 6);
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          kutu(t, .5, .6, .5, 0x334155, -LIP / 2 - .3, .5, 0); silindir(t, .1, .1, .06, 0x94a3b8, -LIP / 2 - .3, .83, 0, { edge: false });
          const raf = kutu(t, .8, .06, .7, 0x9a6b3f, -LIP / 2 - .3, .17, 0, { edge: false }), dik = kutu(t, .1, 1, .1, 0x6b7280, -LIP / 2 - .3, 0, -.25, { edge: false });   // raf (üst sıralar için)   // titreşim üreteci
          const dir = kutu(t, .2, 1.6, .4, 0x9a6b3f, LIP / 2 + .1, .8, 0); const kasnak = silindir(t, .14, .14, .1, 0x9ca3af, LIP / 2 + .1, 1.0, 0, { edge: false }); kasnak.rotation.x = Math.PI / 2;
          const bon = []; const mat = new THREE.MeshLambertMaterial({ color: 0xdc2626 }); for (let j = 0; j < N; j++) { const b = new THREE.Mesh(geo, mat); t.add(b); bon.push(b); }
          const lam = FZ.cizgi(t, 0x1d4ed8); etiket('TYT9l' + i, '', '#1d4ed8'); o.S.push({ t, bon, lam, raf, dik, dir }); }
        return o; },
      ciz(o, L, Hs, S, ad) { const n = L.length;
        o.S.forEach((q, i) => { const v = L[i]; q.t.visible = !!v; if (!v) return; const H = Hs[i], yO = i * 1.5, A = v.A / 100;   // üst üste ipler (her biri kendi rafında)
          q.t.position.set(0, yO, 0); q.raf.visible = q.dik.visible = yO > 0; q.dik.scale.y = yO + .17; q.dik.position.y = (.17 - yO) / 2; q.dir.scale.y = (1.6 + yO) / 1.6; q.dir.position.y = (1.6 - yO) / 2;
          q.bon.forEach((b, j) => { const x = j / (N - 1) * LIP, faz = 2 * Math.PI * (x / H.l - v.f * S.t), y = x <= H.v * S.t ? A * Math.sin(-faz) : 0;   // dalga önü v · t kadar ilerledi
            b.position.set(-LIP / 2 + x, 1.0 + y, 0); });
          if (S.goster && H.l < LIP - .2) FZ.setLine(q.lam, [V3(-LIP / 2 + .6, 1.0 + A + .25, 0), V3(-LIP / 2 + .6 + H.l, 1.0 + A + .25, 0)]); else q.lam.visible = false;
          YP.tag(S, 'TYT9l' + i, S._kisa ? `λ = ${fs(H.l, 2)} m` : `λ = ${fs(H.l, 2)} m · v = ${fs(H.v, 1)} m/s`, V3(-LIP / 2 + .6 + Math.min(H.l, LIP - .6) / 2, yO + 1.0 + A + .25, 0), 0, -24);
          adYaz('TYT9', i, ad[i], et(S, 'f', `${fs(v.f)} Hz · F = ${fs(v.Fg)} N`), V3(-LIP / 2 - 1.0, yO + .7, 0), -40); });
        return { w: LIP + 2.4, cx: -.4, h: 2 + 1.5 * (n - 1), cy: .9 + .75 * (n - 1) }; } }); }

  // =====================================================================
  // 10) OPTİK — küresel aynalar ve mercekler: görüntünün yeri, boyu, türü
  // =====================================================================
  { const s = 0.05;   // 1 cm = 0,05 birim
    const AD = { cukur: 'Çukur ayna', tumsek: 'Tümsek ayna', ince: 'İnce kenarlı mercek', kalin: 'Kalın kenarlı mercek' };
    const aynaMi = v => v.tur === 'cukur' || v.tur === 'tumsek', topla = v => v.tur === 'cukur' || v.tur === 'ince';
    const yon = v => aynaMi(v) ? 'aynanın' : 'merceğin';
    // işaretli odak: toplayan (çukur ayna, ince kenarlı mercek) +f, dağıtan (tümsek ayna, kalın kenarlı mercek) −f
    const gor = v => { const fe = topla(v) ? v.f : -v.f; if (Math.abs(v.d - fe) < 1e-9) return { sonsuz: 1, di: Infinity, m: Infinity }; const di = v.d * fe / (v.d - fe); return { sonsuz: 0, di, m: -di / v.d }; };
    const yerAd = (v, gercek) => aynaMi(v) ? (gercek ? 'aynanın önünde' : 'aynanın arkasında') : (gercek ? 'merceğin arkasında' : 'cisimle aynı tarafta');
    FZ.yorumKonu({ sinav: 'TYT', konu: 'Optik', kod: 'TYT10', icon: '🕯️', baslik: 'Ayna ve mercekte görüntü',
      gorev: 'Ayna ya da mercek türünü seç; mumun uzaklığını, odak uzaklığını ve mumun boyunu değiştir; görüntünün yerini, boyunu ve türünü gözle.',
      v0: { tur: 'cukur', d: 40, f: 15, h: 6 }, uzak: 1.25,
      ibre: [{ k: 'd', ad: 'Cismin uzaklığı (d)', min: 5, max: 60, adim: 1, yaz: v => `${fs(v)} cm`, tb: 'd (cm)' },
        { k: 'f', ad: 'Odak uzaklığı (f)', min: 8, max: 25, adim: 1, yaz: v => `${fs(v)} cm`, tb: 'f (cm)' },
        { k: 'h', ad: 'Mumun boyu (h)', min: 3, max: 10, adim: 1, yaz: v => `${fs(v)} cm`, tb: 'h (cm)' }],
      secim: [{ k: 'tur', ad: 'Tür', secenek: Object.keys(AD).map(k => [k, AD[k]]) }],
      hesap: v => { const r = gor(v); return { di: r.di, m: r.m, hb: Math.abs(r.m) * v.h, sonsuz: r.sonsuz, gercek: !r.sonsuz && r.di > 0 ? 1 : 0, ters: r.m < 0 ? 1 : 0, b: Math.abs(r.m) }; },
      kartlar: (v, H) => { const ikinci = aynaMi(v) ? ['Merkez (M)', `${fs(2 * v.f)} cm`, 'r = 2f'] : ['2F', `${fs(2 * v.f)} cm`, 'odak uzaklığının iki katı'];
        return H.sonsuz ? [['Görüntü', 'OLUŞMAZ', `cisim odakta: ${aynaMi(v) ? 'yansıyan' : 'kırılan'} ışınlar paralel`, 'p'], ['Odak (F)', `${fs(v.f)} cm`, topla(v) ? 'gerçek odak' : 'sanal odak'], ikinci] :
        [['Görüntünün yeri', `${fs(Math.abs(H.di), 1)} cm`, yerAd(v, H.gercek), 'p'], ['Türü', H.gercek ? 'GERÇEK' : 'SANAL', H.gercek ? 'perdede alınabilir' : 'perdede alınamaz'], ['Durumu', H.ters ? 'TERS' : 'DÜZ', ''],
          ['Görüntü boyu', `${fs(H.hb, 1)} cm`, `büyütme: ${fs(H.b, 2)}`, 'g'], ['Odak (F)', `${fs(v.f)} cm`, topla(v) ? 'gerçek odak' : 'sanal odak'], ikinci]; },
      izle: [['di', 'görüntü uzaklığı'], ['b', 'görüntü boyu']],
      bilgiEk: (k, v, H) => { const a = aynaMi(v), M = a ? 'M' : '2F', A = a ? 'ayna' : 'mercek';
        if (!topla(v)) return `${AD[v.tur]} ışınları dağıtır: cisim nerede olursa olsun görüntü <b>sanal, düz, küçük</b> ve ${yerAd(v, 0)}.`;
        return H.sonsuz ? `Cisim odakta: ${a ? 'yansıyan' : 'kırılan'} ışınlar paralel gider, görüntü oluşmaz.` : !H.gercek ? `Cisim odak ile ${A} arasında: görüntü sanal, düz ve büyük.` : v.d > 2 * v.f ? `Cisim ${M}'nin dışında: görüntü F ile ${M} arasında, ters ve küçük.` : Math.abs(v.d - 2 * v.f) < 1e-9 ? `Cisim ${M}'de: görüntü ${M}'de, ters ve eşit boyda.` : `Cisim F ile ${M} arasında: görüntü ${M}'nin dışında, ters ve büyük.`; },
      form: (v, H) => { const fT = topla(v) ? fs(v.f) : `(−${fs(v.f)})`;
        return `${FM_(`${F('1', 'd')} + ${F('1', 'd<sub>g</sub>')} = ${F('1', 'f')}`)} &nbsp; ${FM_(`${F('h<sub>g</sub>', 'h')} = ${F('d<sub>g</sub>', 'd')}`)}<br>${topla(v) ? '' : `Dağıtıcıda odak sanaldır: f = −${fs(v.f)} cm alınır.<br>`}${H.sonsuz ? 'd = f → görüntü sonsuzda' : `d<sub>g</sub> = ${F(`${fs(v.d)} · ${fT}`, `${fs(v.d)} − ${fT}`)} = <b style="color:#4ade80">${fs(H.di, 1)} cm</b>${H.di < 0 ? ` (− : sanal, ${yerAd(v, 0)})` : ''}`}`; },
      notlar: ['<b>Aynada özel ışınlar:</b> asal eksene paralel gelen ışın odaktan geçerek (tümsekte uzantısı odaktan geçecek biçimde) yansır; tepe noktasına gelen ışın eksene göre simetrik yansır.',
        '<b>Mercekte özel ışınlar:</b> asal eksene paralel gelen ışın kırılınca odaktan geçer (kalın kenarlıda uzantısı öndeki odaktan geçer); merkezden geçen ışın kırılmadan yoluna devam eder.',
        'Işınların kendisi kesişirse görüntü <b>gerçek</b> (ters), uzantıları kesişirse <b>sanal</b> (düz) olur.',
        'Aynada gerçek görüntü cismin olduğu tarafta, mercekte merceğin öbür tarafında oluşur.',
        'Tümsek ayna ve kalın kenarlı mercek gerçek cisimden hep sanal, düz, küçük görüntü verir.'],
      sistemler: [
        { ad: 'Cisim aynaya yaklaşıyor', L: [{ d: 50, f: 15, h: 6 }, { d: 30, f: 15, h: 6 }, { d: 20, f: 15, h: 6 }],
          y: `K: d > 2f → d<sub>g</sub> ≈ 21,4 cm, ters, küçük · L: d = 2f → 30 cm, ters, eşit · M: f < d < 2f → 60 cm, ters, büyük<br>→ <b>Görüntü uzaklıkları ve boyları: M > L > K</b>; üçü de gerçek.`, n: ['Cisim M\'ye gelince görüntü de M\'ye gelir.'] },
        { ad: 'Odak çevresi', L: [{ d: 20, f: 15, h: 5 }, { d: 15, f: 15, h: 5 }, { d: 10, f: 15, h: 5 }],
          y: `K: gerçek, ters, 60 cm önde, 15 cm boy · L: cisim odakta → görüntü oluşmaz · M: d<sub>g</sub> = −30 cm → <b>sanal, düz, 3 kat büyük</b> (aynanın arkasında)`, n: ['Makyaj aynası: yüz odak ile ayna arasında tutulur, düz ve büyük görüntü.'] },
        { ad: 'Farklı aynalar', L: [{ d: 40, f: 10, h: 6 }, { d: 40, f: 20, h: 6 }, { d: 40, f: 25, h: 6 }],
          y: `K: d<sub>g</sub> ≈ 13,3 cm, boy 2 cm · L: d = 2f → 40 cm, boy 6 cm · M: d<sub>g</sub> ≈ 66,7 cm, boy 10 cm<br>→ <b>f büyüdükçe görüntü uzaklaşır ve büyür</b>; üçü de gerçek ve ters.`, n: ['Aynı uzaklıktaki cisim için odağı büyük aynada görüntü daha büyük.'] },
        { ad: 'Tümsek ayna', L: [{ tur: 'tumsek', d: 10, f: 15, h: 6 }, { tur: 'tumsek', d: 30, f: 15, h: 6 }, { tur: 'tumsek', d: 60, f: 15, h: 6 }],
          y: `f = −15 cm alınır. K: d<sub>g</sub> = −6 cm, boy 3,6 cm · L: −10 cm, boy 2 cm · M: −12 cm, boy 1,2 cm<br>→ <b>Üçü de sanal, düz, küçük</b>; cisim uzaklaştıkça görüntü küçülür ve F'ye yaklaşır, F'yi hiç geçmez.`, n: ['Dikiz aynası: görüntü küçük olduğu için geniş bir alan aynaya sığar.'] },
        { ad: 'İnce kenarlı mercek', L: [{ tur: 'ince', d: 45, f: 15, h: 6 }, { tur: 'ince', d: 30, f: 15, h: 6 }, { tur: 'ince', d: 10, f: 15, h: 4 }],
          y: `K: d > 2F → d<sub>g</sub> = 22,5 cm (merceğin arkasında), ters, 3 cm · L: d = 2F → 30 cm, ters, eşit boy · M: d < f → d<sub>g</sub> = −30 cm, <b>sanal, düz, 3 kat büyük</b> (cisimle aynı tarafta)<br>→ K fotoğraf makinesi, M büyüteç gibidir.`, n: ['Mercekte gerçek görüntü merceğin öbür tarafında oluşur; aynada ise cismin olduğu tarafta.'] },
        { ad: 'Toplayan mı dağıtan mı?', L: [{ tur: 'ince', d: 30, f: 15, h: 6 }, { tur: 'kalin', d: 30, f: 15, h: 6 }, { tur: 'tumsek', d: 30, f: 15, h: 6 }],
          y: `K (ince kenarlı): d<sub>g</sub> = 30 cm, gerçek, ters, 6 cm · L (kalın kenarlı): d<sub>g</sub> = −10 cm, sanal, düz, 2 cm · M (tümsek ayna): d<sub>g</sub> = −10 cm, sanal, düz, 2 cm<br>→ <b>Aynı d ve f ile kalın kenarlı mercek ve tümsek ayna aynı boyda görüntü verir</b>: ikisi de ışığı dağıtır.`, n: ['L\'de görüntü cisimle aynı tarafta (merceğin önünde), M\'de aynanın arkasındadır.'] }],
      kur(g) { adKur('TYT10'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const eks = FZ.cizgi(t, 0x334155); const mum = FZ.mum(t, 1), gm = FZ.mum(t, 1, .55), mumAyak = FZ.kaide(t, 1.1, { oto: true });   // mumun yere inen kaidesi (görüntüsü çizilmez)
          const ray = FZ.optikRay(t, { yuk: .16, gen: .6 }), dik = [0xf97316, 0xf97316, 0xa855f7, 0xa855f7].map(r => FZ.cizgi(t, r)); FZ.kaideYer(mumAyak, ray.ust);   // cetvelli optik ray ve F/M hiza çizgileri
          const aGrup = new THREE.Group(); t.add(aGrup);
          const mercek = {}; ['ince', 'kalin'].forEach(k => { const m = FZ.mercek(t, { tur: k, a: .45, ayak: 1.1 }); m.position.set(0, 1.1, 0); FZ.kaideYer(m, ray.ust); mercek[k] = m; });   // saydam mavi cam, siyah tutucu
          const isin = [0, 1, 2, 3].map(() => { const l = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xf59e0b })); t.add(l); return l; });
          const uz = [0, 1].map(() => FZ.cizgi(t, 0xf59e0b)); ['F', 'M', 'F2', 'M2', 'g'].forEach(q => etiket('TYT10' + q + i, q, q === 'g' ? '#7c3aed' : '#0f172a'));
          o.S.push({ t, eks, mum, gm, mumAyak, ray, dik, rk: null, aGrup, mercek, isin, uz, k: null }); }
        return o; },
      ciz(o, L, Hs, S, ad) { const yE = 1.1;
        // her düzeneğin gerçek kapladığı yer: solda cisim ve 2f, sağda (mercekte) 2f ve gerçek görüntü, (tümsek aynada) arkadaki odak ve görüntü
        const KAP = L.map((v, i) => { const H = Hs[i], ayna = aynaMi(v), gx = H.sonsuz ? 0 : (ayna ? -H.di : H.di) * s;
          const sol = Math.max(v.d * s, 2 * v.f * s, gx < 0 && Math.abs(gx) < 6 ? -gx : 0) + .45, sag = ayna ? (v.tur === 'tumsek' ? 2 * v.f * s + .3 : .5) : Math.max(2 * v.f * s, gx > 0 && gx < 6 ? gx : 0) + .45;
          return { sol, sag }; });
        const YG = KAP.map(k => (k.sol + k.sag) / 2), DX = YP.diz(YG, .9);
        o.S.forEach((q, i) => { const v = L[i]; q.t.visible = !!v; if (!v) return;
          const H = Hs[i], ayna = aynaMi(v), fe = topla(v) ? v.f : -v.f; const kp = KAP[i]; q.t.position.set(DX.xs[i] + (kp.sol - kp.sag) / 2, 0, 0); const W = p => p.clone().add(q.t.position);   // etiketler dünya koordinatında: düzeneğin kaydırması eklenir
          Object.keys(q.mercek).forEach(k => q.mercek[k].visible = v.tur === k); q.aGrup.visible = ayna;
          const key = v.tur + v.f; if (ayna && q.k !== key) { q.k = key; q.aGrup.clear(); const m = FZ.kureselAyna(q.aGrup, { tur: v.tur, R: 2 * v.f * s, a: .45, ayak: yE }); m.position.set(0, yE, 0); FZ.kaideYer(m, q.ray.ust); }   // cam kabuk: gümüş ön yüz, boyalı arka; çukurda merkez önde, tümsekte arkada
          FZ.setLine(q.eks, [V3(-kp.sol, yE, 0), V3(kp.sag, yE, 0)]);
          const rk = kp.sol.toFixed(2) + kp.sag.toFixed(2); if (q.rk !== rk) { q.rk = rk; q.ray.kur(-kp.sol, kp.sag, s); }   // ray, düzeneğin kapladığı boyda; 0 noktası ayna/mercek
          const nk = ayna ? [-fe * s, null, -2 * fe * s, null] : [-v.f * s, v.f * s, -2 * v.f * s, 2 * v.f * s];
          q.dik.forEach((l, j) => { const x = nk[j]; if (x == null || x < -kp.sol || x > kp.sag) l.visible = false; else FZ.setLine(l, [V3(x, yE, 0), V3(x, q.ray.ust, .31)]); });   // F, M (2F) noktalarının cetveldeki hizası
          const hT = v.h * s;   // mumun ölçeği: boyu h
          q.mum.scale.setScalar(hT / 1.3); q.mum.position.set(-v.d * s, yE - .02, 0); q.mumAyak.position.set(-v.d * s, yE - .02, 0);
          if (ayna) { const fx = -fe * s; FZ.setTag('TYT10F' + i, 'F'); FZ.show('TYT10F' + i, W(V3(fx, yE, 0)), 1, 0, 26); FZ.setTag('TYT10M' + i, 'M'); FZ.show('TYT10M' + i, W(V3(2 * fx, yE, 0)), 1, 0, 26); }
          else { FZ.setTag('TYT10F' + i, 'F'); FZ.show('TYT10F' + i, W(V3(-v.f * s, yE, 0)), 1, 0, 26); FZ.setTag('TYT10F2' + i, 'F'); FZ.show('TYT10F2' + i, W(V3(v.f * s, yE, 0)), 1, 0, 26);
            if (!S._kisa) { FZ.setTag('TYT10M' + i, '2F'); FZ.show('TYT10M' + i, W(V3(-2 * v.f * s, yE, 0)), 1, 0, 26); FZ.setTag('TYT10M2' + i, '2F'); FZ.show('TYT10M2' + i, W(V3(2 * v.f * s, yE, 0)), 1, 0, 26); } }   // 3 düzenekte kalabalık olmasın: yalnız F
          adYaz('TYT10', i, ad[i], et(S, 'd', `${fs(v.d)} cm · f = ${fs(v.f)} cm`), W(V3(-v.d * s, yE + hT + .3, 0)), -40);
          const ucx = -v.d * s, ucy = yE + hT, P0 = V3(0, ucy, 0), O = V3(0, yE, 0);
          const set = (l, pts) => { l.geometry.setFromPoints(pts); l.visible = S.goster; };
          q.isin.forEach(l => l.visible = false); q.uz.forEach(l => l.visible = false); q.gm.visible = false;
          if (!S.goster) return;
          const gx = H.sonsuz ? 0 : (ayna ? -H.di : H.di) * s, uzun = ayna ? kp.sol : kp.sag;   // ışınlar düzeneğin kendi alanında kalır
          const git = (A, d) => A.clone().addScaledVector(d, uzun / Math.max(.2, Math.abs(d.x)));   // ışını x yönünde yeterince uzat
          // 1. ışın: eksene paralel gelir → (ayna/mercek) toplayıcıda odaktan geçer, dağıtıcıda uzantısı odaktan geçer
          const Fo = ayna ? V3(-fe * s, yE, 0) : V3(fe * s, yE, 0), d1 = Fo.clone().sub(P0).multiplyScalar(Math.sign(fe)).normalize();
          set(q.isin[0], [V3(ucx, ucy, 0), P0, git(P0, d1)]);
          // 2. ışın: aynada tepe noktasına gelip eksene göre simetrik yansır; mercekte merkezden kırılmadan geçer
          const gel = O.clone().sub(V3(ucx, ucy, 0)).normalize(), d2 = ayna ? V3(-gel.x, gel.y, 0) : gel;
          set(q.isin[1], [V3(ucx, ucy, 0), O, git(O, d2)]);
          if (!H.sonsuz) { const gy = yE + H.m * hT; q.gm.visible = Math.abs(gx) < 6; const kk = hT / 1.3, bb = Math.min(H.b, 3); q.gm.scale.set(kk * bb, kk * H.m, kk * bb); q.gm.position.set(gx, yE, 0);
            if (!H.gercek) { FZ.setLine(q.uz[0], [P0, V3(gx, gy, 0)]); FZ.setLine(q.uz[1], [O, V3(gx, gy, 0)]); }
            YP.tag(S, 'TYT10g' + i, `${H.gercek ? 'gerçek' : 'sanal'}, ${H.ters ? 'ters' : 'düz'}`, W(V3(gx, H.ters ? yE - H.b * hT : yE + H.b * hT, 0)), 0, H.ters ? 58 : -26); } });
        return { w: DX.w, h: 2.2, cy: 1.1 }; } }); }
})();
