/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// AYT · SİSTEMİ YORUMLA (3. bölüm: dönme – modern fiziğin uygulamaları). Motor: konular/yorum_motor.js, yardımcılar: konular/yorum_ayt.js
(function () {
  const { V3, kutu, silindir, ok, etiket, THREE, F } = FZ, YP = FZ.YP, fs = YP.fs, fb = YP.fb;
  const { et, adYaz, adKur, kenar, ip, ipYap, hayalet, FM_, G_, ayrinti, yorumKonu } = YP.yard;
  const zDiz = (i, n, ara) => (i - (n - 1) / 2) * ara;
  const HC = 1240;   // h · c = 1240 eV · nm
  // ışık renginin yaklaşık görünümü (nm → renk); morötesi mor, kızılötesi koyu kırmızı
  const DR = [[380, .78], [440, .66], [490, .5], [510, .33], [580, .16], [620, .07], [645, 0], [700, 0]], dalgaRengi = l => { const c = new THREE.Color(); if (l < 380) c.setHSL(.78, .9, .45); else if (l > 700) c.setHSL(0, .9, .3); else { let j = 0; while (l > DR[j + 1][0]) j++; const [a, ha] = DR[j], [b, hb] = DR[j + 1]; c.setHSL(ha + (hb - ha) * (l - a) / (b - a), 1, .5); } return c; };

  // =====================================================================
  // 17) DÖNME VE AÇISAL MOMENTUM — dönen tabla üzerinde kayabilen iki kütle
  // =====================================================================
  { const ID = .2, SR = 1.5;   // tablanın (çubuk + mil) eylemsizlik momenti 0,2 kg·m²; 1 m = 1,5 birim
    const Iy = (m, r) => ID + 2 * m * r * r;
    const hes = v => { const I1 = Iy(v.m, v.r1), I2 = Iy(v.m, v.r2), L = I1 * v.w1, w2 = L / I2; return { I1, I2, L, w2, E1: L * v.w1 / 2, E2: L * w2 / 2, dE: L * (w2 - v.w1) / 2 }; };
    yorumKonu({ sinav: 'AYT', konu: 'Dönme ve Açısal Momentum', kod: 'AYT17', icon: '⛸️', baslik: 'Açısal momentumun korunumu',
      gorev: 'Dönen çubuk üzerindeki iki kütle ilk uzaklıktan son uzaklığa iple çekiliyor (ya da bırakılıyor). Kütleyi, uzaklıkları ve ilk açısal hızı değiştir; son açısal hızı ve kinetik enerjiyi gözle (sürtünme yok; soluk kütleler ilk konum; sahne yavaş çekim).',
      v0: { m: 1, r1: 1, r2: .5, w1: 2 }, data: [['Tabla + çubuk', 'I₀ = 0,2 kg·m²']], yukari: .7, uzak: .8,
      ibre: [{ k: 'm', ad: 'Her kütle (m)', min: .5, max: 3, adim: .5, yaz: v => `${fs(v)} kg`, tb: 'm (kg)' }, { k: 'r1', ad: 'İlk uzaklık (r₁)', min: .25, max: 1, adim: .25, yaz: v => `${fs(v)} m`, tb: 'r₁ (m)' },
        { k: 'r2', ad: 'Son uzaklık (r₂)', min: .25, max: 1, adim: .25, yaz: v => `${fs(v)} m`, tb: 'r₂ (m)' }, { k: 'w1', ad: 'İlk açısal hız (ω₁)', min: 1, max: 6, adim: .5, yaz: v => `${fs(v)} rad/s`, tb: 'ω₁ (rad/s)' }],
      hesap: hes,
      kartlar: (v, H) => [['Son açısal hız (ω₂)', `${fs(H.w2, 2)} rad/s`, 'I₁ · ω₁ = I₂ · ω₂', 'p'], ['Açısal momentum (L)', `${fs(H.L, 2)} kg·m²/s`, 'korunur (dış tork yok)'], ['Eylemsizlik momenti', `${fs(H.I1, 3)} → ${fs(H.I2, 3)}`, 'I = I₀ + 2 · m · r² (kg·m²)'],
        ['Kinetik enerji (ilk)', `${fs(H.E1, 2)} J`, '½ · I₁ · ω₁²'], ['Kinetik enerji (son)', `${fs(H.E2, 2)} J`, H.dE > 1e-9 ? 'arttı: ip çeken iş yaptı' : H.dE < -1e-9 ? 'azaldı' : 'değişmedi', 'g'], ['Hız oranı', `${fs(H.w2 / v.w1, 2)}`, 'ω₂ ÷ ω₁ = I₁ ÷ I₂']],
      izle: [['w2', 'son açısal hız'], ['L', 'açısal momentum'], ['E2', 'son kinetik enerji']],
      cubuk: ['son açısal hız', H => H.w2, x => `${fs(x, 2)} rad/s`],
      bilgiEk: k => k === 'r2' ? 'Kütleler eksene yaklaştıkça eylemsizlik momenti küçülür, dönme hızlanır (buz patencisi kollarını kapatınca).' : '',
      form: (v, H) => `${FM_('L = I · ω')} ${FM_('I₁ · ω₁ = I₂ · ω₂')} ${FM_('I = I₀ + 2 · m · r²')}<br>I₁ = ${fs(H.I1, 3)}, I₂ = ${fs(H.I2, 3)} → ω₂ = ${F(`${fs(H.I1, 3)} · ${fs(v.w1)}`, fs(H.I2, 3))} = ${G_(`${fs(H.w2, 2)} rad/s`)}<br>${FM_(`E<sub>k</sub> = ${F('1', '2')} · I · ω²`)}: ${fs(H.E1, 2)} J → ${G_(`${fs(H.E2, 2)} J`)}`,
      notlar: ['Sisteme <b>dış tork</b> etki etmiyorsa açısal momentum (L = I · ω) korunur.', 'Kütleler eksene yaklaşınca I küçülür, ω büyür. Uzaklaşınca tersi olur.', 'Açısal momentum korunurken <b>kinetik enerji korunmayabilir</b>: kütleleri içeri çeken ip iş yapar, enerji artar.', 'Kütlelerin hızı her an çembere teğettir; ip onlara merkeze doğru kuvvet uygular (merkezcil).'],
      sistemler: [
        { ad: 'Son uzaklık farklı', L: [{ m: 1, r1: 1, r2: 1, w1: 2 }, { m: 1, r1: 1, r2: .5, w1: 2 }, { m: 1, r1: 1, r2: .25, w1: 2 }],
          y: `I₁ = 0,2 + 2 · 1 · 1² = 2,2 → L = 4,4 kg·m²/s (hepsinde)<br>I₂: 2,2 · 0,7 · 0,325 → ω₂: 2 · 6,29 · 13,5 rad/s → <b>ω<sub>M</sub> > ω<sub>L</sub> > ω<sub>K</sub></b><br>E<sub>k</sub>: 4,4 J → 4,4 · 13,8 · 29,8 J`, n: ['L korunur ama kinetik enerji artar: içeri çekmek için iş gerekir.'] },
        { ad: 'Kütle farklı', L: [{ m: .5, r1: 1, r2: .5, w1: 2 }, { m: 1, r1: 1, r2: .5, w1: 2 }, { m: 2, r1: 1, r2: .5, w1: 2 }],
          y: `K: ${F('1,2 · 2', '0,45')} ≈ 5,33 rad/s · L: ${F('2,2 · 2', '0,7')} ≈ 6,29 rad/s · M: ${F('4,2 · 2', '1,2')} = 7 rad/s<br>→ <b>ω<sub>M</sub> > ω<sub>L</sub> > ω<sub>K</sub></b> (kütle büyüdükçe I₀\'ın payı azalır, oran 16\'ya yaklaşır)`, n: ['Ağır kütlelerin yer değiştirmesi I\'yı daha çok değiştirir.'] },
        { ad: 'Kütleler dışarı açılıyor', L: [{ m: 1, r1: .5, r2: .5, w1: 4 }, { m: 1, r1: .5, r2: .75, w1: 4 }, { m: 1, r1: .5, r2: 1, w1: 4 }],
          y: `L = 0,7 · 4 = 2,8 kg·m²/s · ω₂ = ${F('2,8', 'I₂')}: 4 · 2,11 · 1,27 rad/s → <b>ω<sub>K</sub> > ω<sub>L</sub> > ω<sub>M</sub></b><br>Kinetik enerji: 5,6 · 2,96 · 1,78 J (azalır)`, n: ['Buz patencisi kollarını açınca yavaşlar.'] }],
      kur(g) { adKur('AYT17'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          silindir(t, .5, .6, .12, 0x374151, 0, .06, 0); silindir(t, .05, .05, 1, 0x9ca3af, 0, .6, 0, { edge: false });
          const don = new THREE.Group(); don.position.y = 1.05; t.add(don); const cb = kutu(don, 2 * SR + .2, .05, .06, 0x6b7280, 0, 0, 0, { edge: false });
          const k = [FZ.metalTop(don, .14, 0, 0, 0, 0xef4444), FZ.metalTop(don, .14, 0, 0, 0, 0xef4444)];
          const h = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.14, 16, 12), hayalet(0xef4444, .3)); don.add(m); return m; });
          o.S.push({ t, don, k, h, ov: ok(0x7c3aed, 'AYT17v' + i), oc: ok(0x2563eb, 'AYT17c' + i), th: 0 }); [['w', '#a16207'], ['v', '#7c3aed'], ['c', '#2563eb']].forEach(([q, c]) => etiket('AYT17' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad, dt) { const D = YP.diz(L.map(() => SR + .3), .5), wM = Math.max(...Hs.map(H => H.w2), 1e-9), vM = Math.max(...L.map((v, i) => Hs[i].w2 * v.r2), 1e-9);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i];
          n.t.position.set(X, 0, 0); n.th = (n.th + (dt || 0) * H.w2 * .25) % (Math.PI * 2); n.don.rotation.y = n.th;   // yavaş çekim (¼)
          n.k.forEach((k, j) => { const s = j ? 1 : -1; k.position.set(s * v.r2 * SR, .1, 0); k.scale.setScalar(.8 + .15 * v.m); }); n.h.forEach((h, j) => { h.position.set((j ? 1 : -1) * v.r1 * SR, .1, 0); h.visible = Math.abs(v.r1 - v.r2) > 1e-6; });
          n.t.updateMatrixWorld(true); const p = n.k[1].getWorldPosition(V3()), c = Math.cos(n.th), s_ = Math.sin(n.th), u = V3(-s_, 0, -c), mr = V3(-c, 0, s_);
          YP.ok(S, n.ov, p.clone().setY(1.35), u, .9 * H.w2 * v.r2 / vM); YP.ok(S, n.oc, p.clone().setY(1.25), mr, .5);
          if (ayrinti(S, L, i)) { YP.tag(S, 'AYT17v' + i, 'v', p.clone().setY(1.35).addScaledVector(u, .9 * H.w2 * v.r2 / vM), 0, 14); YP.tag(S, 'AYT17c' + i, 'F<sub>m</sub>', p.clone().setY(1.25).addScaledVector(mr, .5), 0, 14); }
          YP.tag(S, 'AYT17w' + i, et(S, 'ω₂', `${fs(H.w2, 2)} rad/s`), V3(X, .3, .7), 0, 0);
          adYaz('AYT17', i, ad[i], '', V3(X, 1.6, -.6), -40); });
        return { w: D.w, h: 1.8, cy: .8 }; } }); }

  // =====================================================================
  // 18) KÜTLE ÇEKİM VE KEPLER YASALARI — Dünya çevresinde dairesel yörüngedeki uydular
  // =====================================================================
  { const GM = 3.986e14, RE = 6.37e6, SE = .55;   // Dünya yarıçapı 0,55 birim
    const RENK = [0xdc2626, 0x2563eb, 0x15803d];
    const hes = v => { const r = v.k * RE, vv = Math.sqrt(GM / r), T = 2 * Math.PI * r / vv, g = GM / (r * r); return { r, v: vv, T, g, F: v.m * g, K: T * T / (r * r * r) }; };
    yorumKonu({ sinav: 'AYT', konu: 'Kütle Çekim ve Kepler Yasaları', kod: 'AYT18', icon: '🛰️', baslik: 'Uydunun yörünge hızı ve periyodu',
      gorev: 'Uydunun Dünya merkezine uzaklığını (Dünya yarıçapı cinsinden) ve kütlesini değiştir; yörünge hızını, periyodu, oradaki çekim ivmesini ve kütle çekim kuvvetini gözle (dairesel yörünge; sahne çok hızlandırılmış).',
      v0: { k: 2, m: 1000 }, data: [['G · M<sub>Dünya</sub>', '3,986 · 10¹⁴ m³/s²'], ['R<sub>Dünya</sub>', '6370 km']], yukari: 1.2, uzak: .85,
      ibre: [{ k: 'k', ad: 'Uzaklık (r ÷ R)', min: 1.1, max: 7, adim: .1, yaz: v => `${fs(v, 1)} R`, tb: 'r', tf: v => `${fs(v, 1)} R`, hizli: [['2R', 2], ['4R', 4], ['6,6R (yer eşzamanlı)', 6.6]] },
        { k: 'm', ad: 'Uydu kütlesi (m)', min: 100, max: 5000, adim: 100, yaz: v => `${fs(v)} kg`, tb: 'm (kg)' }],
      hesap: hes,
      kartlar: (v, H) => [['Yörünge hızı', `${fs(H.v / 1000, 2)} km/s`, 'v = √(G · M ÷ r)', 'p'], ['Periyot', `${fs(H.T / 3600, 2)} saat`, 'T = 2πr ÷ v'], ['Oradaki çekim ivmesi', `${fs(H.g, 3)} m/s²`, 'g = G · M ÷ r²'],
        ['Çekim kuvveti', `${fb(H.F)} N`, 'F = G · M · m ÷ r²', 'g'], ['T² ÷ r³', `${fb(H.K)} s²/m³`, 'Kepler 3: hepsinde aynı'], ['Yükseklik', `${fs((v.k - 1) * 6370, 0)} km`, 'h = r − R']],
      izle: [['v', 'yörünge hızı'], ['T', 'periyot'], ['F', 'çekim kuvveti']],
      cubuk: ['periyot', H => H.T / 3600, x => `${fs(x, 2)} saat`],
      bilgiEk: k => k === 'm' ? 'Uydunun kütlesi hızı ve periyodu değiştirmez; yalnız çekim kuvvetini değiştirir.' : 'Uzaktaki uydu daha yavaş gider ve turunu daha uzun sürede tamamlar (T² ∝ r³).',
      form: (v, H) => `${FM_(`G · ${F('M · m', 'r²')} = m · ${F('v²', 'r')}`)} → ${FM_(`v = √${F('G · M', 'r')}`)}<br>v = √${F('3,986 · 10¹⁴', fb(H.r))} = ${G_(`${fs(H.v / 1000, 2)} km/s`)} · T = ${F('2π · r', 'v')} = ${G_(`${fs(H.T / 3600, 2)} saat`)}<br><b>Kepler 3:</b> ${FM_(`${F('T²', 'r³')} = ${F('4π²', 'G · M')}`)} (sabit)`,
      notlar: ['Uyduya etki eden tek kuvvet Dünya\'nın çekimidir ve <b>Dünya\'nın merkezine doğrudur</b>; bu kuvvet merkezcil kuvvet görevi görür.', 'Hız yörüngeye teğettir. Uydu "düşmüyor" değildir: sürekli Dünya\'ya doğru düşer ama yatay hızı yüzünden ıskalar.', '<b>Kepler\'in 3. yasası:</b> aynı merkezi cisim çevresindeki bütün yörüngelerde T² ÷ r³ aynıdır.', 'Yörünge hızı ve periyot uydunun kütlesine bağlı değildir.', 'r = 6,6 R\'de periyot yaklaşık 24 saattir: yer eşzamanlı uydular.'],
      sistemler: [
        { ad: 'Uzaklık farklı', L: [{ k: 2, m: 1000 }, { k: 4, m: 1000 }, { k: 6.6, m: 1000 }],
          y: `v = √(GM ÷ r): 5,59 · 3,96 · 3,08 km/s → <b>v<sub>K</sub> > v<sub>L</sub> > v<sub>M</sub></b><br>T: 3,98 · 11,24 · 23,83 saat → <b>T<sub>M</sub> > T<sub>L</sub> > T<sub>K</sub></b> (M yer eşzamanlı)<br>r 2 katına çıkınca T 2√2 ≈ 2,83 katına çıkar.`, n: ['Yakın uydu hem daha hızlı hem daha kısa sürede döner.'] },
        { ad: 'Kütle farklı', L: [{ k: 3, m: 500 }, { k: 3, m: 1000 }, { k: 3, m: 4000 }],
          y: `Uzaklık aynı → <b>v ve T eşit</b> (4,57 km/s, 7,30 saat), çekim ivmesi eşit (1,09 m/s²)<br>Çekim kuvveti m ile: 546 N · 1091 N · 4366 N → <b>F<sub>M</sub> > F<sub>L</sub> > F<sub>K</sub></b>`, n: ['Ağır uydu daha çok çekilir ama ivmesi aynıdır (Galileo\'nun düşen cisimleri gibi).'] },
        { ad: 'Kepler\'in 3. yasası', L: [{ k: 1.5, m: 1000 }, { k: 3, m: 1000 }, { k: 6, m: 1000 }],
          y: `r: 1 : 2 : 4 → T² ∝ r³ → T: 1 : 2,83 : 8<br>T: 2,58 · 7,30 · 20,66 saat · T² ÷ r³ hepsinde aynı (≈ 9,9 · 10⁻¹⁴ s²/m³)`, n: ['Bu oran yalnız merkezdeki cismin (Dünya) kütlesine bağlıdır.'] }],
      kur(g) { adKur('AYT18'); const o = { S: [] };
        const dun = new THREE.Mesh(new THREE.SphereGeometry(SE, 40, 28), new THREE.MeshPhongMaterial({ color: 0x1d4ed8, shininess: 30 })); dun.position.y = .9; g.add(dun);
        for (let j = 0; j < 7; j++) { const k = new THREE.Mesh(new THREE.SphereGeometry(SE * (.25 + .1 * (j % 3)), 12, 8), new THREE.MeshLambertMaterial({ color: 0x15803d })); const a = j * 2.1, b = (j % 4 - 1.5) * .5; k.position.set(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)).multiplyScalar(SE * .82); k.scale.set(1, .35, 1); k.lookAt(V3()); dun.add(k); }
        o.dun = dun;
        for (let i = 0; i < 3; i++) { const u = new THREE.Group(); g.add(u); kutu(u, .16, .16, .16, 0xd1d5db, 0, 0, 0); [-1, 1].forEach(sx => kutu(u, .28, .01, .12, 0x1e3a8a, sx * .24, 0, 0, { edge: false }));
          const cz = FZ.ledRota(g, { renk: RENK[i], en: .12 }); o.S.push({ u, cz, th: i * 2, ov: ok(0x7c3aed, 'AYT18v' + i), oF: ok(0xdc2626, 'AYT18F' + i) }); [['v', '#7c3aed'], ['F', '#dc2626']].forEach(([q, c]) => etiket('AYT18' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad, dt) { const kM = Math.max(...L.map(v => v.k)), sc = Math.min(SE, 3.6 / kM), vM = Math.max(...Hs.map(H => H.v)), fM = Math.max(...Hs.map(H => H.F));
        o.dun.scale.setScalar(sc / SE); o.dun.rotation.y += (dt || 0) * .2;
        o.S.forEach((n, i) => { const v = L[i]; n.u.visible = !!v; if (!v) { n.cz.visible = false; return; } const H = Hs[i], R = v.k * sc;
          n.th += (dt || 0) * (2 * Math.PI / H.T) * 3000;   // çok hızlandırılmış (3000 kat)
          const pts = []; for (let j = 0; j <= 72; j++) { const a = j / 72 * Math.PI * 2; pts.push(V3(R * Math.cos(a), .9, -R * Math.sin(a))); } FZ.setLine(n.cz, pts);
          const p = V3(R * Math.cos(n.th), .9, -R * Math.sin(n.th)); n.u.position.copy(p); n.u.rotation.y = n.th;
          const u = V3(-Math.sin(n.th), 0, -Math.cos(n.th)), mr = V3(-Math.cos(n.th), 0, Math.sin(n.th));
          YP.ok(S, n.ov, p.clone().setY(1.05), u, 1.1 * H.v / vM); YP.ok(S, n.oF, p.clone().setY(1.05), mr, Math.min(.9 * H.F / fM, R - sc - .05));
          YP.tag(S, 'AYT18v' + i, et(S, 'v', `${fs(H.v / 1000, 2)} km/s`), V3(0, .9, R), 0, 16);
          adYaz('AYT18', i, ad[i], '', V3(R, .9, 0), 26); });
        return { w: 2 * kM * sc + .6, h: 2.2, cy: .9 }; } }); }

  // =====================================================================
  // 19) BASİT HARMONİK HAREKET — yaya bağlı kütle (sürtünmesiz yatay düzlem)
  // =====================================================================
  { const SX = 4, XE = .9;   // 1 m = 4 birim (genlik); denge konumu x = 0,9
    const hes = v => { const w = Math.sqrt(v.k / v.m); return { w, T: 2 * Math.PI / w, f: w / (2 * Math.PI), vM: v.A * w, aM: v.A * w * w, FM: v.k * v.A, E: v.k * v.A * v.A / 2 }; };
    yorumKonu({ sinav: 'AYT', konu: 'Basit Harmonik Hareket', kod: 'AYT19', icon: '〰️', baslik: 'Yay–kütle sisteminde periyot',
      gorev: 'Kütleyi, yay sabitini ve genliği değiştir; periyodu, en büyük hızı ve en büyük geri çağırıcı kuvveti gözle. Oklar o anki hızı (mor) ve geri çağırıcı kuvveti (kırmızı) gösterir.',
      v0: { m: 1, k: 100, A: .1 }, yukari: .45,
      ibre: [{ k: 'm', ad: 'Kütle (m)', min: .5, max: 4, adim: .5, yaz: v => `${fs(v)} kg`, tb: 'm (kg)' }, { k: 'k', ad: 'Yay sabiti (k)', min: 25, max: 400, adim: 25, yaz: v => `${fs(v)} N/m`, tb: 'k (N/m)' },
        { k: 'A', ad: 'Genlik (A)', min: .05, max: .2, adim: .05, yaz: v => `${fs(v * 100)} cm`, tb: 'A (m)' }],
      hesap: hes,
      kartlar: (v, H) => [['Periyot (T)', `${fs(H.T, 3)} s`, 'T = 2π · √(m ÷ k)', 'p'], ['Frekans', `${fs(H.f, 2)} Hz`, 'f = 1 ÷ T'], ['En büyük hız', `${fs(H.vM, 2)} m/s`, 'denge noktasında: A · ω'],
        ['En büyük ivme', `${fs(H.aM, 2)} m/s²`, 'uç noktalarda: A · ω²'], ['En büyük kuvvet', `${fs(H.FM, 2)} N`, 'F = k · A (uçlarda)', 'g'], ['Toplam enerji', `${fs(H.E, 3)} J`, '½ · k · A²']],
      izle: [['T', 'periyot'], ['vM', 'en büyük hız'], ['FM', 'en büyük kuvvet']],
      cubuk: ['periyot', H => H.T, x => `${fs(x, 3)} s`],
      bilgiEk: k => k === 'A' ? 'Genlik değişince periyot değişmez (küçük salınımlarda); hız, kuvvet ve enerji değişir.' : '',
      form: (v, H) => `${FM_('T = 2π · √(m ÷ k)')} = 2π · √(${fs(v.m)} ÷ ${fs(v.k)}) = ${G_(`${fs(H.T, 3)} s`)}<br><b>1. YOL</b> ${FM_('v<sub>max</sub> = A · ω')} = ${fs(v.A)} · ${fs(H.w, 2)} = ${G_(`${fs(H.vM, 2)} m/s`)} · <b>2. YOL</b> ${FM_(`${F('1', '2')} · k · A² = ${F('1', '2')} · m · v<sub>max</sub>²`)}<br>${FM_('F = −k · x')} → F<sub>max</sub> = ${G_(`${fs(H.FM, 2)} N`)}`,
      notlar: ['<b>Geri çağırıcı kuvvet</b> her zaman denge noktasına doğrudur ve uzanımla orantılıdır: F = −k · x.', 'Uç noktalarda hız sıfır, ivme ve kuvvet en büyüktür. Denge noktasında hız en büyük, kuvvet ve ivme sıfırdır.', 'Periyot genliğe bağlı değildir; yalnız m ve k\'ye bağlıdır.', 'Sürtünme yoksa toplam enerji (½ · k · A²) korunur; yay enerjisi ile kinetik enerji birbirine dönüşür.'],
      sistemler: [
        { ad: 'Kütle farklı', L: [{ m: 1, k: 100, A: .1 }, { m: 2, k: 100, A: .1 }, { m: 4, k: 100, A: .1 }],
          y: `T = 2π · √(m ÷ 100): 0,628 s · 0,889 s · 1,257 s → <b>T<sub>M</sub> > T<sub>L</sub> > T<sub>K</sub></b><br>Kütle 4 katına çıkınca periyot 2 katına çıkar. F<sub>max</sub> = k · A hepsinde 10 N.`, n: ['Ağır cisim daha yavaş salınır.'] },
        { ad: 'Yay sabiti farklı', L: [{ m: 1, k: 25, A: .1 }, { m: 1, k: 100, A: .1 }, { m: 1, k: 400, A: .1 }],
          y: `T: 1,257 s · 0,628 s · 0,314 s → <b>T<sub>K</sub> > T<sub>L</sub> > T<sub>M</sub></b><br>F<sub>max</sub>: 2,5 N · 10 N · 40 N · v<sub>max</sub>: 0,5 · 1 · 2 m/s`, n: ['Sert yay hızlı salındırır.'] },
        { ad: 'Genlik farklı', L: [{ m: 1, k: 100, A: .05 }, { m: 1, k: 100, A: .1 }, { m: 1, k: 100, A: .2 }],
          y: `Periyot hepsinde 0,628 s → <b>T<sub>K</sub> = T<sub>L</sub> = T<sub>M</sub></b><br>v<sub>max</sub>: 0,5 · 1 · 2 m/s · F<sub>max</sub>: 5 · 10 · 20 N · enerji: 0,125 · 0,5 · 2 J (A² ile)`, n: ['Genlik 2 katına çıkınca enerji 4 katına çıkar, periyot değişmez.'] }],
      kur(g) { adKur('AYT19'); const o = { S: [] }, tah = FZ.dokuMat('tahta');
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); kutu(t, .15, .8, .7, 0x6b7280, -.08, .4, 0); kutu(t, 3.2, .04, .7, 0xcbd5e1, 1.5, .02, 0, { edge: false });
          const yy = FZ.yay(t, .1, 10); yy.position.set(0, .22, 0); const k = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), tah); k.castShadow = true; kenar(k, 0x5b3a1e); t.add(k);
          const isr = [0, 1, 2].map(j => kutu(t, .02, .02, .7, [0x16a34a, 0xdc2626, 0xdc2626][j], 0, .045, 0, { edge: false }));
          o.S.push({ t, yy, k, isr, ov: ok(0x7c3aed, 'AYT19v' + i), oF: ok(0xdc2626, 'AYT19F' + i) }); [['T', '#a16207'], ['x', '#15803d']].forEach(([q, c]) => etiket('AYT19' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const n0 = L.length, vM = Math.max(...Hs.map(H => H.vM)), fM = Math.max(...Hs.map(H => H.FM));
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], Z = zDiz(i, n0, 1.5), x = v.A * Math.cos(H.w * S.t), vel = -v.A * H.w * Math.sin(H.w * S.t), Fx = -v.k * x;
          const b = .3 + .04 * v.m, xb = XE + x * SX; n.t.position.set(-1.6, 0, Z); n.yy.scale.x = xb; n.k.scale.setScalar(b); n.k.position.set(xb + b / 2, b / 2, 0);
          [XE + b / 2, XE + b / 2 + v.A * SX, XE + b / 2 - v.A * SX].forEach((xx, j) => n.isr[j].position.x = xx);
          const P = V3(-1.6 + xb + b / 2, b + .18, Z);
          if (Math.abs(vel) > 1e-4) YP.ok(S, n.ov, P, V3(Math.sign(vel), 0, 0), .9 * Math.abs(vel) / vM); if (Math.abs(Fx) > 1e-4) YP.ok(S, n.oF, P.clone().setY(b / 2).setZ(Z + b / 2 + .02), V3(Math.sign(Fx), 0, 0), .9 * Math.abs(Fx) / fM);
          YP.tag(S, 'AYT19T' + i, et(S, 'T', `${fs(H.T, 3)} s`), V3(-1.6 + 3.1, .3, Z), 40, 0);
          adYaz('AYT19', i, ad[i], '', V3(-1.6 - .5, .5, Z), 0); });
        return { w: 4.6, h: 1 + n0 * .7, cx: -.2 }; } }); }

  // =====================================================================
  // 20) DALGA MEKANİĞİ — dalga leğeninde iki kaynağın girişimi
  // =====================================================================
  { const TW = 30, TD = 20, SC = .1, NX = 120, NY = 80;   // leğen 30 cm × 20 cm; 1 cm = 0,1 birim
    const say = (d, l) => { const q = d / l; return [2 * Math.ceil(q - 1e-9) - 1, 2 * (Math.ceil(q + .5 - 1e-9) - 1)]; };
    const hes = v => { const l = v.v / v.f, [ka, du] = say(v.d, l); return { l, ka, du, q: v.d / l, T: 1 / v.f }; };
    yorumKonu({ sinav: 'AYT', konu: 'Dalga Mekaniği', kod: 'AYT20', icon: '🌊', baslik: 'Dalga leğeninde girişim',
      gorev: 'Eş fazlı iki noktasal kaynak arasındaki uzaklığı, frekansı ve dalga hızını (su derinliği) değiştir; dalga boyunu, katar (dalga tepelerinin üst üste geldiği) ve düğüm çizgilerinin sayısını gözle. Açık renk: tepe, koyu: çukur.',
      v0: { d: 6, f: 10, v: 20 }, yukari: 1.4, uzak: .85,
      ibre: [{ k: 'd', ad: 'Kaynaklar arası (d)', min: 2, max: 10, adim: 1, yaz: v => `${fs(v)} cm`, tb: 'd (cm)' }, { k: 'f', ad: 'Frekans (f)', min: 4, max: 16, adim: 1, yaz: v => `${fs(v)} Hz`, tb: 'f (Hz)' },
        { k: 'v', ad: 'Dalga hızı (v)', min: 12, max: 40, adim: 1, yaz: v => `${fs(v)} cm/s`, tb: 'v (cm/s)' }],
      hesap: hes,
      kartlar: (v, H) => [['Dalga boyu (λ)', `${fs(H.l, 2)} cm`, 'λ = v ÷ f', 'p'], ['Katar çizgisi', `${H.ka}`, 'yol farkı n · λ (orta dik dahil)'], ['Düğüm çizgisi', `${H.du}`, 'yol farkı (n − ½) · λ', 'g'],
        ['d ÷ λ', `${fs(H.q, 2)}`, 'çizgi sayısını belirler'], ['Periyot', `${fs(H.T, 3)} s`, 'T = 1 ÷ f'], ['Orta dikme', 'katar', 'yol farkı sıfır']],
      izle: [['l', 'dalga boyu'], ['ka', 'katar çizgisi sayısı'], ['du', 'düğüm çizgisi sayısı']],
      cubuk: ['dalga boyu', H => H.l, x => `${fs(x, 2)} cm`],
      bilgiEk: k => k === 'f' ? 'Frekans artınca dalga boyu kısalır, çizgiler sıklaşır ve sayıları artar.' : k === 'v' ? 'Derin suda dalga hızı büyür: dalga boyu uzar, çizgi sayısı azalır (frekans kaynağa bağlı, değişmez).' : 'Kaynaklar uzaklaşınca çizgi sayısı artar.',
      form: (v, H) => `${FM_('λ = v ÷ f')} = ${F(fs(v.v), fs(v.f))} = ${G_(`${fs(H.l, 2)} cm`)} &nbsp; ${F('d', 'λ')} = ${fs(H.q, 2)}<br>Katar: ${FM_('|PK₁ − PK₂| = n · λ')} · Düğüm: ${FM_('|PK₁ − PK₂| = (n − ½) · λ')}<br>Yol farkı en çok d olabilir → katar ${G_(H.ka)}, düğüm ${G_(H.du)}`,
      notlar: ['İki kaynaktan gelen dalgalar üst üste biner: <b>tepe + tepe</b> ya da <b>çukur + çukur</b> → katar (çok dalgalı), <b>tepe + çukur</b> → düğüm (durgun).', 'Eş fazlı kaynaklarda orta dikme katar çizgisidir (yol farkı sıfır).', 'Frekans kaynağa, hız ortama (derinliğe) bağlıdır; dalga boyu λ = v ÷ f.', 'Çizgi sayısı d ÷ λ ile artar: kaynakları uzaklaştırmak ya da frekansı artırmak çizgileri sıklaştırır.'],
      sistemler: [
        { ad: 'Frekans farklı', L: [{ d: 6, f: 5, v: 20 }, { d: 6, f: 8, v: 20 }, { d: 6, f: 12, v: 20 }],
          y: `λ: 4 cm · 2,5 cm · 1,67 cm → d ÷ λ: 1,5 · 2,4 · 3,6<br>Katar: 3 · 5 · 7 · Düğüm: 2 · 4 · 8 → <b>M\'de çizgiler en sık</b>`, n: ['Frekans artınca dalga boyu kısalır.'] },
        { ad: 'Kaynak aralığı farklı', L: [{ d: 3, f: 10, v: 20 }, { d: 5, f: 10, v: 20 }, { d: 9, f: 10, v: 20 }],
          y: `λ hepsinde 2 cm → <b>λ<sub>K</sub> = λ<sub>L</sub> = λ<sub>M</sub></b><br>d ÷ λ: 1,5 · 2,5 · 4,5 → katar: 3 · 5 · 9 · düğüm: 2 · 4 · 8`, n: ['Dalga boyu aynıyken kaynaklar uzaklaştıkça çizgi sayısı artar.'] },
        { ad: 'Derinlik (hız) farklı', L: [{ d: 6, f: 10, v: 16 }, { d: 6, f: 10, v: 25 }, { d: 6, f: 10, v: 40 }],
          y: `Frekans aynı (10 Hz) · λ: 1,6 · 2,5 · 4 cm → katar: 7 · 5 · 3 · düğüm: 8 · 4 · 2<br>→ <b>Derin (hızlı) suda çizgi sayısı azalır</b>`, n: ['Dalga derin bölgeye geçince hızlanır, frekansı değişmez, dalga boyu uzar.'] }],
      kur(g) { adKur('AYT20'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); const W = TW * SC, D = TD * SC;
          kutu(t, W + .16, .12, D + .16, 0x374151, 0, .06, 0); const cv = document.createElement('canvas'); cv.width = NX; cv.height = NY; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
          const su = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshBasicMaterial({ map: tx })); su.rotation.x = -Math.PI / 2; su.position.y = .125; t.add(su);
          const kay = [0, 1].map(() => silindir(t, .03, .03, .5, 0x111827, 0, .35, 0, { edge: false })); kutu(t, W * .5, .04, .06, 0x6b7280, 0, .6, -D / 2 + .05, { edge: false });
          const img = cv.getContext('2d').createImageData(NX, NY);
          o.S.push({ t, cv, tx, img, kay, ctx: cv.getContext('2d') }); [['l', '#0369a1'], ['n', '#a16207']].forEach(([q, c]) => etiket('AYT20' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => TW * SC / 2 + .1), 1.4);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], ks = 2 * Math.PI / H.l, wt = 2 * Math.PI * v.f * S.t * .25, y0 = -TD / 2 + 1;   // yavaş çekim (¼)
          n.t.position.set(X, 0, 0); n.kay.forEach((k, j) => k.position.set((j ? 1 : -1) * v.d / 2 * SC, .35, (-TD / 2 + 1) * SC));
          const dd = n.img.data; for (let yy = 0; yy < NY; yy++) { const cy = (yy + .5) / NY * TD - TD / 2; for (let xx = 0; xx < NX; xx++) { const cx = (xx + .5) / NX * TW - TW / 2;
            const r1 = Math.hypot(cx + v.d / 2, cy - y0), r2 = Math.hypot(cx - v.d / 2, cy - y0), h = (Math.cos(ks * r1 - wt) / Math.sqrt(1 + r1 * .3) + Math.cos(ks * r2 - wt) / Math.sqrt(1 + r2 * .3)) * .5;
            const q = (yy * NX + xx) * 4, b = 140 + 110 * h; dd[q] = 30 + 60 * h + 40; dd[q + 1] = 110 + 70 * h; dd[q + 2] = Math.max(0, Math.min(255, b + 40)); dd[q + 3] = 255; } }
          n.ctx.putImageData(n.img, 0, 0); n.tx.needsUpdate = true;
          YP.tag(S, 'AYT20n' + i, `${S._kisa ? '' : 'λ = '}${fs(H.l, 2)} cm<br>${H.ka} katar<br>${H.du} düğüm`, V3(X, .15, TD * SC / 2 + .1), 0, 46);
          adYaz('AYT20', i, ad[i], '', V3(X, .3, -TD * SC / 2 - .1), -30); });
        return { w: D.w, h: 2.6, cy: 0 }; } }); }

  // =====================================================================
  // 21) ATOM FİZİĞİNE GİRİŞ VE RADYOAKTİVİTE — yarı ömür (kapta 100 çekirdek simgesi)
  // =====================================================================
  { const SIRA = (() => { const a = [...Array(100).keys()]; let s = 7; for (let i = 99; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
    const hes = v => { const n = v.t / v.T, k = Math.pow(.5, n); return { n, k, N: v.N0 * k, Nb: v.N0 * (1 - k), A: v.N0 * k * Math.LN2 / v.T }; };
    yorumKonu({ sinav: 'AYT', konu: 'Atom Fiziğine Giriş ve Radyoaktivite', kod: 'AYT21', icon: '☢️', baslik: 'Yarı ömür',
      gorev: 'İlk çekirdek sayısını, yarı ömrü ve geçen süreyi değiştir; bozunmadan kalan çekirdek sayısını gözle. Kaptaki her küre ilk çekirdeklerin yüzde birini gösterir: kırmızı = bozunmamış, gri = bozunmuş.',
      v0: { N0: 800, T: 5, t: 10 },
      ibre: [{ k: 'N0', ad: 'İlk çekirdek (N₀)', min: 100, max: 1600, adim: 100, yaz: v => `${fs(v)}`, tb: 'N₀' }, { k: 'T', ad: 'Yarı ömür (T½)', min: 1, max: 12, adim: 1, yaz: v => `${fs(v)} gün`, tb: 'T½ (gün)' },
        { k: 't', ad: 'Geçen süre (t)', min: 0, max: 30, adim: 1, yaz: v => `${fs(v)} gün`, tb: 't (gün)' }],
      hesap: hes,
      kartlar: (v, H) => [['Kalan çekirdek', `${fs(H.N, 1)}`, 'N = N₀ · (½)<sup>t ÷ T½</sup>', 'p'], ['Bozunan çekirdek', `${fs(H.Nb, 1)}`, 'N₀ − N'], ['Geçen yarı ömür', `${fs(H.n, 2)}`, 'n = t ÷ T½'],
        ['Kalan oran', `% ${fs(H.k * 100, 2)}`, '(½)ⁿ', 'g'], ['Aktiflik', `${fs(H.A, 1)} / gün`, 'kalan çekirdekle orantılı'], ['Yarı ömür', `${fs(v.T)} gün`, 'maddeye özgü']],
      izle: [['N', 'kalan çekirdek'], ['k', 'kalan oran']],
      cubuk: ['kalan çekirdek', H => H.N, x => fs(x, 1)],
      bilgiEk: k => k === 'N0' ? 'İlk sayı değişince kalan oran değişmez: yarı ömür çekirdek sayısına bağlı değildir.' : '',
      form: (v, H) => `${FM_('N = N₀ · (½)ⁿ')} ${FM_(`n = ${F('t', 'T½')}`)}<br>n = ${F(fs(v.t), fs(v.T))} = ${fs(H.n, 2)} → N = ${fs(v.N0)} · (½)<sup>${fs(H.n, 2)}</sup> = ${G_(fs(H.N, 1))}`,
      notlar: ['<b>Yarı ömür</b>, çekirdeklerin yarısının bozunması için geçen süredir; her yarı ömürde kalan çekirdek yarıya iner.', 'Hangi çekirdeğin ne zaman bozunacağı bilinemez (rastgele); yarı ömür çok sayıda çekirdek için geçerli bir istatistiktir.', 'Yarı ömür sıcaklık, basınç ya da çekirdek sayısıyla değişmez.', 'Bozunma sırasında α (helyum çekirdeği), β (elektron ya da pozitron) ya da γ (foton) ışıması yayılır.'],
      sistemler: [
        { ad: 'Süre farklı', L: [{ N0: 800, T: 5, t: 5 }, { N0: 800, T: 5, t: 10 }, { N0: 800, T: 5, t: 15 }],
          y: `n: 1 · 2 · 3 → N: 400 · 200 · 100 → <b>N<sub>K</sub> > N<sub>L</sub> > N<sub>M</sub></b><br>Bozunan: 400 · 600 · 700`, n: ['Her yarı ömürde kalanın yarısı bozunur (ilk sayının değil).'] },
        { ad: 'Yarı ömür farklı', L: [{ N0: 1600, T: 3, t: 12 }, { N0: 1600, T: 6, t: 12 }, { N0: 1600, T: 12, t: 12 }],
          y: `n: 4 · 2 · 1 → kalan oran: ${F('1', '16')} · ${F('1', '4')} · ${F('1', '2')} → N: 100 · 400 · 800<br>→ <b>Yarı ömrü kısa olan madde daha hızlı tükenir</b>`, n: ['Yarı ömrü kısa olanın aktifliği başta daha büyüktür.'] },
        { ad: 'İlk sayı farklı', L: [{ N0: 200, T: 4, t: 8 }, { N0: 400, T: 4, t: 8 }, { N0: 800, T: 4, t: 8 }],
          y: `n = 2 (hepsinde) → kalan oran ${F('1', '4')} → N: 50 · 100 · 200<br>→ <b>Kalan oranlar eşit</b>, kalan sayılar N₀ ile orantılı`, n: ['Çok çekirdekli örnek daha yavaş bozunmaz; oran aynıdır.'] }],
      kur(g) { adKur('AYT21'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t); const kap = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 1.5, 28, 1, true), FZ.camMat(0xe0f2fe, .25)); kap.position.y = .78; kap.userData.golgesiz = true; t.add(kap);
          silindir(t, .77, .77, .05, 0x374151, 0, .025, 0); silindir(t, .78, .78, .08, 0xfacc15, 0, 1.56, 0, { edge: false });
          const tz = []; const rn = new THREE.MeshPhongMaterial({ color: 0xdc2626, shininess: 60 }), gr = new THREE.MeshLambertMaterial({ color: 0x9ca3af });
          for (let j = 0; j < 100; j++) { const a = j * 2.39996, r = .6 * Math.sqrt(((j * 37) % 100 + .5) / 100), y = .14 + Math.floor(j / 20) * .26 + (j % 2) * .05; const m = new THREE.Mesh(new THREE.SphereGeometry(.065, 10, 8), rn); m.position.set(Math.cos(a) * r, y, Math.sin(a) * r); t.add(m); tz.push(m); }
          o.S.push({ t, tz, rn, gr }); [['N', '#dc2626']].forEach(([q, c]) => etiket('AYT21' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => .8), .8);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i], kal = Math.round(100 * H.k);
          n.t.position.set(X, 0, 0); SIRA.forEach((j, s) => { n.tz[j].material = s < kal ? n.rn : n.gr; });
          YP.tag(S, 'AYT21N' + i, et(S, 'N', `${fs(H.N, 1)}`), V3(X, 0, .8), 0, 22);
          adYaz('AYT21', i, ad[i], '', V3(X, 1.6, 0), -30); });
        return { w: D.w, h: 1.9 }; } }); }

  // =====================================================================
  // 22) MODERN FİZİK — fotoelektrik olay (vakum tüpünde metal levha)
  // =====================================================================
  { const MET = { sezyum: 2.1, sodyum: 2.3, potasyum: 2.25, cinko: 4.3 }, MAD = { sezyum: 'Sezyum', sodyum: 'Sodyum', potasyum: 'Potasyum', cinko: 'Çinko' };
    const hes = v => { const E = HC / v.l, W = MET[v.mt], Ek = Math.max(0, E - W), var_ = E > W ? 1 : 0; return { E, W, Ek, var_, Vk: Ek, l0: HC / W, I: var_ ? v.s : 0, ve: Math.sqrt(2 * Ek * 1.602e-19 / 9.109e-31) }; };
    yorumKonu({ sinav: 'AYT', konu: 'Modern Fizik', kod: 'AYT22', icon: '💡', baslik: 'Fotoelektrik olay',
      gorev: 'Işığın dalga boyunu, şiddetini ve metali değiştir; fotonun enerjisini, sökülen elektronların en büyük kinetik enerjisini ve akımı gözle.',
      v0: { l: 400, s: 4, mt: 'sodyum' }, data: [['h · c', '1240 eV·nm']],
      ibre: [{ k: 'l', ad: 'Dalga boyu (λ)', min: 200, max: 700, adim: 10, yaz: v => `${fs(v)} nm`, tb: 'λ (nm)' }, { k: 's', ad: 'Işık şiddeti', min: 1, max: 10, adim: 1, yaz: v => `${fs(v)} birim`, tb: 'şiddet' }],
      secim: [{ k: 'mt', ad: 'Metal', secenek: Object.keys(MET).map(k => [k, `${MAD[k]} ${fs(MET[k], 2)} eV`]) }],
      hesap: hes,
      kartlar: (v, H) => [['Foton enerjisi', `${fs(H.E, 2)} eV`, 'E = h · c ÷ λ'], ['Bağlanma enerjisi', `${fs(H.W, 2)} eV`, `${MAD[v.mt]} (eşik enerjisi)`], ['En büyük kinetik enerji', H.var_ ? `${fs(H.Ek, 2)} eV` : 'SÖKÜLMEZ', 'E<sub>k</sub> = E − W', 'p'],
        ['Durdurma gerilimi', `${fs(H.Vk, 2)} V`, 'e · V = E<sub>k max</sub>'], ['Eşik dalga boyu', `${fs(H.l0, 0)} nm`, 'λ₀ = h · c ÷ W'], ['Fotoelektrik akım', `${fs(H.I)} birim`, H.var_ ? 'şiddetle orantılı' : 'λ > λ₀: akım yok', 'g']],
      izle: [['Ek', 'en büyük kinetik enerji'], ['I', 'akım']],
      cubuk: ['en büyük kinetik enerji', H => H.Ek, x => `${fs(x, 2)} eV`],
      bilgiEk: (k, v, H) => k === 's' ? (H.var_ ? 'Şiddet artınca sökülen elektron sayısı (akım) artar; elektronların en büyük kinetik enerjisi değişmez.' : 'Foton enerjisi bağlanma enerjisinden küçük: şiddet ne kadar artsa da elektron sökülmez.') : '',
      form: (v, H) => `${FM_(`E = ${F('h · c', 'λ')}`)} = ${F('1240', fs(v.l))} = ${fs(H.E, 2)} eV &nbsp; ${FM_('E<sub>k max</sub> = E − W')}<br>${H.var_ ? `E<sub>k</sub> = ${fs(H.E, 2)} − ${fs(H.W, 2)} = ${G_(`${fs(H.Ek, 2)} eV`)}` : `${fs(H.E, 2)} eV < ${fs(H.W, 2)} eV → ${G_('elektron sökülmez')}`} &nbsp; ${FM_(`λ₀ = ${F('h · c', 'W')}`)} = ${fs(H.l0, 0)} nm`,
      notlar: ['Işık <b>fotonlardan</b> oluşur; her fotonun enerjisi E = h · f = h · c ÷ λ\'dır. Bir foton enerjisini tek bir elektrona verir.', 'Foton enerjisi metalin bağlanma enerjisinden (W) küçükse, ışık ne kadar şiddetli olursa olsun elektron sökülmez.', '<b>Şiddet</b> foton sayısını belirler: akımı artırır, elektronların en büyük kinetik enerjisini değiştirmez.', 'Dalga boyu kısaldıkça (frekans arttıkça) elektronların en büyük kinetik enerjisi artar.'],
      sistemler: [
        { ad: 'Dalga boyu farklı (sodyum)', L: [{ l: 600, s: 4, mt: 'sodyum' }, { l: 400, s: 4, mt: 'sodyum' }, { l: 250, s: 4, mt: 'sodyum' }],
          y: `E: 2,07 · 3,1 · 4,96 eV · W = 2,3 eV<br>K: 2,07 < 2,3 → <b>elektron sökülmez</b> · L: E<sub>k</sub> = 0,8 eV · M: E<sub>k</sub> = 2,66 eV → <b>E<sub>M</sub> > E<sub>L</sub> > E<sub>K</sub> = 0</b>`, n: ['Kırmızı ışık şiddetli de olsa sodyumdan elektron sökemez; morötesi söker.'] },
        { ad: 'Metal farklı (λ = 400 nm)', L: [{ l: 400, s: 4, mt: 'sezyum' }, { l: 400, s: 4, mt: 'sodyum' }, { l: 400, s: 4, mt: 'cinko' }],
          y: `Foton enerjisi hepsinde 3,1 eV<br>K: 3,1 − 2,1 = 1 eV · L: 0,8 eV · M: 3,1 < 4,3 → <b>sökülmez</b> → <b>E<sub>K</sub> > E<sub>L</sub> > E<sub>M</sub> = 0</b>`, n: ['Bağlanma enerjisi küçük olan metal daha kolay elektron verir.'] },
        { ad: 'Şiddet farklı', L: [{ l: 400, s: 1, mt: 'sodyum' }, { l: 400, s: 2, mt: 'sodyum' }, { l: 400, s: 4, mt: 'sodyum' }],
          y: `E<sub>k max</sub> hepsinde 0,8 eV → <b>E<sub>K</sub> = E<sub>L</sub> = E<sub>M</sub></b><br>Akım şiddetle orantılı → <b>I<sub>K</sub> : I<sub>L</sub> : I<sub>M</sub> = 1 : 2 : 4</b>`, n: ['Bu sonuç ışığın dalga modeliyle açıklanamaz; foton modeli gerekir.'] }],
      kur(g) { adKur('AYT22'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const tup = new THREE.Mesh(new THREE.CapsuleGeometry(.55, 1.6, 6, 20), FZ.camMat(0xe0f2fe, .2)); tup.rotation.z = Math.PI / 2; tup.position.y = 1.1; tup.userData.golgesiz = true; t.add(tup);
          const lv = kutu(t, .06, .8, .6, 0xb8c0cc, -.6, 1.1, 0); const an = kutu(t, .06, .8, .6, 0x6b7280, .8, 1.1, 0);
          [-1, 1].forEach(sx => kutu(t, .08, 1.1, .08, 0x374151, sx * 1.4, .55, 0, { edge: false }));
          const fn = FZ.fener(t); fn.position.set(-1.1, 2.3, 0); fn.rotation.z = -Math.PI / 4;
          const isk = new THREE.Mesh(new THREE.CylinderGeometry(.06, .22, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false })); t.add(isk);
          const el = []; for (let j = 0; j < 10; j++) { const e = FZ.top(t, .045, 0x1d4ed8, 0, 0, 0, { edge: false }); e.material.color.setHex(0x1d4ed8); el.push(e); }
          o.S.push({ t, lv, isk, el }); [['E', '#a16207'], ['k', '#1d4ed8']].forEach(([q, c]) => etiket('AYT22' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => 1.6), .4), vM = Math.max(...Hs.map(H => H.ve), 1);
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i];
          n.t.position.set(X, 0, 0); const A = V3(-.78, 1.97, 0), B = V3(-.6, 1.25, 0), Lb = A.distanceTo(B); n.isk.scale.set(1, Lb, 1); n.isk.position.copy(A).add(B).multiplyScalar(.5); n.isk.quaternion.setFromUnitVectors(V3(0, -1, 0), B.clone().sub(A).normalize());
          n.isk.material.color.copy(dalgaRengi(v.l)); n.isk.material.opacity = .12 + .05 * v.s;
          const ns = H.var_ ? Math.min(10, Math.round(v.s * 1.2)) : 0, hz = H.ve / vM;
          n.el.forEach((e, j) => { e.visible = j < ns; if (!e.visible) return; const u = ((S.t * (.25 + .5 * hz) + j / ns) % 1); e.position.set(-.55 + u * 1.3, 1.1 + Math.sin(j * 2.7) * .25, Math.cos(j * 1.9) * .2); });
          YP.tag(S, 'AYT22E' + i, et(S, 'E<sub>foton</sub>', `${fs(H.E, 2)} eV`), V3(X - 1.1, 2.6, 0), 0, -14);
          YP.tag(S, 'AYT22k' + i, H.var_ ? et(S, 'E<sub>k</sub>', `${fs(H.Ek, 2)} eV`) : 'sökülmez', V3(X + .1, .4, .6), 0, 0);
          adYaz('AYT22', i, ad[i], S._kisa ? '' : `${MAD[v.mt]}`, V3(X + .4, 2.1, 0), -30); });
        return { w: D.w, h: 2.8 }; } }); }

  // =====================================================================
  // 23) MODERN FİZİĞİN UYGULAMALARI — X ışını tüpü (röntgen)
  // =====================================================================
  { const hes = v => { const lm = 1.24 / v.V, P = v.V * v.I; return { lm, Em: v.V, P, ne: v.I * 1e-3 / 1.602e-19, Is: v.I * v.V * v.V }; };
    yorumKonu({ sinav: 'AYT', konu: 'Modern Fiziğin Uygulamaları', kod: 'AYT23', icon: '🩻', baslik: 'X ışını tüpü (röntgen)',
      gorev: 'Tüpün hızlandırma gerilimini ve akımını değiştir; X ışınlarının en kısa dalga boyunu, en büyük foton enerjisini ve tüpün gücünü gözle. Elektronlar (mavi) katottan anoda hızlanır, anoda çarpınca X ışını (mor) çıkar.',
      v0: { V: 40, I: 4 }, data: [['h · c', '1,24 keV·nm']],
      ibre: [{ k: 'V', ad: 'Gerilim (V)', min: 10, max: 120, adim: 5, yaz: v => `${fs(v)} kV`, tb: 'V (kV)' }, { k: 'I', ad: 'Tüp akımı (I)', min: 1, max: 10, adim: 1, yaz: v => `${fs(v)} mA`, tb: 'I (mA)' }],
      hesap: hes,
      kartlar: (v, H) => [['En kısa dalga boyu', `${fs(H.lm, 4)} nm`, 'λ<sub>min</sub> = h · c ÷ (e · V)', 'p'], ['En büyük foton enerjisi', `${fs(H.Em)} keV`, 'e · V'], ['Elektronun kinetik enerjisi', `${fs(H.Em)} keV`, 'anoda çarparken'],
        ['Tüp gücü', `${fs(H.P)} W`, 'P = V · I (çoğu ısıya gider)', 'g'], ['Saniyede çarpan elektron', `${fb(H.ne)}`, 'I ÷ e'], ['Işın şiddeti (bağıl)', `${fb(H.Is)}`, 'I · V² ile artar']],
      izle: [['lm', 'en kısa dalga boyu'], ['ne', 'saniyedeki elektron sayısı']],
      cubuk: ['en büyük foton enerjisi', H => H.Em, x => `${fs(x)} keV`],
      bilgiEk: k => k === 'I' ? 'Akım artınca elektron (ve foton) sayısı artar; en kısa dalga boyu değişmez — o yalnız gerilime bağlıdır.' : 'Gerilim artınca elektronlar daha enerjili çarpar: en kısa dalga boyu kısalır (daha sert, daha delici X ışını).',
      form: (v, H) => `${FM_('e · V = h · f<sub>max</sub> = h · c ÷ λ<sub>min</sub>')}<br>λ<sub>min</sub> = ${F('1,24 keV·nm', `${fs(v.V)} keV`)} = ${G_(`${fs(H.lm, 4)} nm`)} · P = V · I = ${fs(v.V)} kV · ${fs(v.I)} mA = ${G_(`${fs(H.P)} W`)}`,
      notlar: ['Katottan çıkan elektronlar yüksek gerilimle hızlanır; anoda çarpıp yavaşlarken enerjilerini <b>X ışını fotonu</b> olarak yayar (frenleme ışıması).', 'Bir elektron enerjisinin tamamını tek fotona verirse en kısa dalga boylu (en enerjili) foton çıkar: λ<sub>min</sub> yalnız <b>gerilime</b> bağlıdır.', '<b>Akım</b> foton sayısını (şiddeti) artırır, λ<sub>min</sub>\'i değiştirmez.', 'Enerjinin çoğu ısıya dönüşür; bu yüzden anot döner ya da soğutulur. Röntgen, BT ve havalimanı tarayıcıları bu ilkeyle çalışır.'],
      sistemler: [
        { ad: 'Gerilim farklı', L: [{ V: 20, I: 4 }, { V: 40, I: 4 }, { V: 80, I: 4 }],
          y: `λ<sub>min</sub> = ${F('1,24', 'V')}: 0,062 · 0,031 · 0,0155 nm → <b>λ<sub>K</sub> > λ<sub>L</sub> > λ<sub>M</sub></b><br>En büyük foton enerjisi: 20 · 40 · 80 keV · güç: 80 · 160 · 320 W`, n: ['Gerilim 2 katına çıkınca en kısa dalga boyu yarıya iner.'] },
        { ad: 'Akım farklı', L: [{ V: 50, I: 2 }, { V: 50, I: 4 }, { V: 50, I: 8 }],
          y: `λ<sub>min</sub> hepsinde ${F('1,24', '50')} = 0,0248 nm → <b>λ<sub>K</sub> = λ<sub>L</sub> = λ<sub>M</sub></b><br>Saniyedeki elektron (ve foton) sayısı 1 : 2 : 4 → şiddet de 1 : 2 : 4`, n: ['Röntgende görüntü karartısı akımla, ışının delme gücü gerilimle ayarlanır.'] },
        { ad: 'Aynı güç', L: [{ V: 25, I: 8 }, { V: 50, I: 4 }, { V: 100, I: 2 }],
          y: `P = V · I = 200 W (hepsinde) → <b>P<sub>K</sub> = P<sub>L</sub> = P<sub>M</sub></b><br>λ<sub>min</sub>: 0,0496 · 0,0248 · 0,0124 nm → <b>M en sert (en delici) ışını verir</b>`, n: ['Güç aynı olsa da foton enerjisini gerilim belirler.'] }],
      kur(g) { adKur('AYT23'); const o = { S: [] };
        for (let i = 0; i < 3; i++) { const t = new THREE.Group(); g.add(t);
          const tup = new THREE.Mesh(new THREE.CapsuleGeometry(.45, 1.6, 6, 20), FZ.camMat(0xe0f2fe, .22)); tup.rotation.z = Math.PI / 2; tup.position.y = 1.3; tup.userData.golgesiz = true; t.add(tup);
          const kt = silindir(t, .08, .08, .3, 0x374151, -.8, 1.3, 0, { edge: false }); kt.rotation.z = Math.PI / 2; const fl = FZ.top(t, .05, 0xf97316, -.62, 1.3, 0, { edge: false });
          const an = silindir(t, .22, .22, .12, 0xb45309, .75, 1.3, 0); an.rotation.z = Math.PI / 2 + .6; silindir(t, .05, .05, .8, 0x9ca3af, 1.1, 1.3, 0, { edge: false }).rotation.z = Math.PI / 2;
          [-1, 1].forEach(sx => kutu(t, .08, 1, .08, 0x374151, sx * 1.2, .5, 0, { edge: false }));
          const xr = new THREE.Mesh(new THREE.ConeGeometry(.45, 1.05, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false })); xr.position.set(.7, .72, 0); t.add(xr);
          const fil = kutu(t, 1.2, .04, .9, 0x1f2937, .7, .1, 0);
          const el = []; for (let j = 0; j < 10; j++) { const e = FZ.top(t, .035, 0x1d4ed8, 0, 1.3, 0, { edge: false }); e.material.color.setHex(0x1d4ed8); el.push(e); }
          o.S.push({ t, xr, el, fl }); [['l', '#7c3aed'], ['P', '#a16207']].forEach(([q, c]) => etiket('AYT23' + q + i, '', c)); }
        return o; },
      ciz(o, L, Hs, S, ad) { const D = YP.diz(L.map(() => 1.45), .4), nM = Math.max(...Hs.map(H => H.ne)), eM = Math.max(...L.map(v => v.V));
        o.S.forEach((n, i) => { const v = L[i]; n.t.visible = !!v; if (!v) return; const H = Hs[i], X = D.xs[i];
          n.t.position.set(X, 0, 0); n.xr.material.opacity = .12 + .3 * H.ne / nM; n.xr.material.color.setHSL(.76, .8, .65 - .3 * v.V / eM);
          const ns = Math.max(1, Math.round(10 * H.ne / nM)); n.el.forEach((e, j) => { e.visible = j < ns; if (!e.visible) return; const u = (S.t * (.3 + .6 * Math.sqrt(v.V / eM)) + j / ns) % 1; e.position.set(-.6 + u * u * 1.3, 1.3 + Math.sin(j * 2.3) * .06, Math.cos(j * 1.7) * .06); });
          YP.tag(S, 'AYT23l' + i, et(S, 'λ<sub>min</sub>', `${fs(H.lm, 4)} nm`), V3(X + .7, .25, .5), 0, 0);
          if (ayrinti(S, L, i)) YP.tag(S, 'AYT23P' + i, `P = ${fs(H.P)} W`, V3(X - .7, .6, 0), 0, 0);
          adYaz('AYT23', i, ad[i], '', V3(X, 1.9, 0), -30); });
        return { w: D.w, h: 2.1 }; } }); }
})();
