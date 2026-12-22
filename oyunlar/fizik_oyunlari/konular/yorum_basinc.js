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
      const gen = rs.map((r, i) => Math.max(r, yb[i].R)), ara = L.length > 2 ? 2.9 : 4; let x = 0; const xs = [];
      gen.forEach((r, i) => { if (i) x += gen[i - 1] + ara + r; xs.push(x); }); const orta = x / 2;
      o.S.forEach((n, i) => { const v = L[i], vis = !!v; n.cyl.visible = vis; n.yuk.visible = vis && yb[i].H > 0; if (!vis) return;
        const X = xs[i] - orta, r = rs[i], h = hh[i], z = r + 0.04, H = hs[i];
        n.cyl.scale.set(r, h, r); n.cyl.position.set(X, h / 2, 0); n.cyl.material = malzeme(v.d);
        if (yb[i].H) { n.disk.scale.set(yb[i].R, yb[i].H, yb[i].R); n.disk.position.set(X, h + yb[i].H / 2, 0);
          const hr = Math.min(yb[i].R * .35, .22); n.halka.scale.set(hr, hr, hr); n.halka.position.set(X, h + yb[i].H + hr * .9, 0); }
        const ust = h + yb[i].H + (yb[i].H ? .3 : 0);
        const ad = S.adlar ? S.adlar[i] : (L.length > 1 ? (i ? 'Şimdiki' : 'Referans') : malzAd(v.d));
        FZ.setTag('yrAd' + i, L.length > 2 ? `<b>${ad}</b>` : `${ad ? `<b>${ad}</b><br>` : ''}h = ${fs(v.h)} cm · A = ${fs(v.A)} cm²${S.adlar ? `<br>d = ${fs(v.d)} g/cm³` : ''}`);
        FZ.show('yrAd' + i, V3(X, ust, 0), 1, 0, -70);
        if (!S.goster) return;
        FZ.setArrow(n.oG, V3(X, h / 2, z), V3(0, -1, 0), k * H.G); FZ.setTag('yrG' + i, `G = ${fs(H.G, 1)} N`); FZ.show('yrG' + i, V3(X + r, h / 2 - k * H.G / 2, z), 1, 70, 0);
        FZ.setArrow(n.oN, V3(X - r * .62, 0, z), V3(0, 1, 0), k * H.N); FZ.setTag('yrN' + i, `N = ${fs(H.N, 1)} N`); FZ.show('yrN' + i, V3(X - r, k * H.N * .5, z), 1, -80, 0);
        if (H.F > 0) { FZ.setArrow(n.oF, V3(X + r * .62, h, z), V3(0, -1, 0), k * H.F); FZ.setTag('yrF' + i, `F = ${fs(H.F)} N`); FZ.show('yrF' + i, V3(X + r + yb[i].R * .3, h + yb[i].H / 2, z), 1, 80, 0); }
        FZ.setTag('yrP' + i, `P = ${fs(H.P, 0)} Pa`); FZ.show('yrP' + i, V3(X, 0, z), 1, 0, 46); });
      // kamera: düzenek sığsın
      const uz = Math.max(x + gen[0] + gen[gen.length - 1] + 3, Math.max(...hh.map((v, i) => v + yb[i].H)) * 2.1 + 3) * 1.9, kx = S.panel ? uz * .25 : 0;
      const key = [L.length, ...L.map(v => `${v.h}|${v.A}|${v.F || 0}`)].join(',');
      if (key !== S._camKey) { S._camKey = key; S._cam = [[kx, Math.max(...hh) * .55 + 1.6, uz], [kx, Math.max(...hh) * .42, 0]]; S._camYeni = true; }
    },
    cam2: S => { if (!S._camYeni) return null; S._camYeni = false; return S._cam; },
    takip: () => false,                                              // kamera sabit: ibre değişince silindir izlenmez (öğretmen yakınlaştırır/döndürür)
    qp: () => V3(0, 3, 0) });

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
  // Paneller ortak motordan (yorum_motor.js): değiştir–gözle ve sistemi yorumla bütün konularda aynıdır
  FZ.yorumKonu({ hazirSahne: sY, sinav: 'TYT', konu: 'Basınç ve Kaldırma Kuvveti', kod: 'TYT8', icon: '🧱', v0: { d: 2.7, h: 20, A: 50, F: 0, g: 10 }, baslik: 'Basınç neye bağlı?',
    gorev: 'İbreleri (yoğunluk, yükseklik, taban alanı, üstteki yük) değiştir; ağırlık ve basıncın nasıl değiştiğini gözle.', uygula: (S, v) => { S.g = v.g || 10; },
    ibre: [{ k: 'd', ad: 'Yoğunluk (d)', min: .5, max: 20, adim: .1, yaz: v => `${fs(v)} g/cm³`, tb: 'd (g/cm³)', tf: fs, hizli: MAD.filter(m => m[0] !== 'Kurşun') }, { k: 'h', ad: 'Yükseklik (h)', min: 5, max: 40, adim: 5, yaz: v => `${fs(v)} cm`, tb: 'h (cm)', tf: fs },
      { k: 'A', ad: 'Taban alanı (A)', min: 10, max: 200, adim: 10, yaz: v => `${fs(v)} cm²`, tb: 'A (cm²)', tf: fs }, { k: 'F', ad: 'Üstteki yük (F)', min: 0, max: 100, adim: 10, yaz: v => `${fs(v)} N`, tb: 'Yük F (N)', tf: fs }],
    secim: [{ k: 'g', ad: 'g', secenek: [[10, '10 m/s²'], [9.81, '9,81 m/s²']] }], hesap: v => hesap(v, v.g || 10),
    kartlar: (v, H) => [['Hacim (V)', `${fs(H.V)} cm³`, 'V = A · h'], ['Kütle (m)', `${fs(H.m / 1000, 2)} kg`, 'm = d · V'], ['Ağırlık (G)', `${fs(H.G, 1)} N`, 'G = m · g', 'g'], ['Taban alanı (A)', `${fs(v.A)} cm²`, `= ${fs(v.A / 1e4, 4)} m²`], ['Zemine dik kuvvet', `${fs(H.N, 1)} N`, H.F ? 'G + F' : 'yük yok: yalnız G'], ['Taban basıncı (P)', `${fs(H.P, 0)} Pa`, `= ${fs(H.P / 1000, 2)} kPa`, 'p']],
    izle: [['G', 'Ağırlık'], ['N', 'Zemine dik kuvvet'], ['P', 'Basınç']], cubuk: ['basınç', H => H.P, x => `${fs(x / 1000, 2)} kPa`],
    bilgiEk: (k, v) => k === 'A' ? (v.F ? 'Üstte yük varken silindirin ağırlığı alanla değişir, F aynı kalır; bu yüzden basınç değişir.' : 'Taban alanı değişince ağırlık da aynı oranda değişir; bu yüzden P = h · d · g sabit kalır.') : '',
    form: (v, H) => H.F ? `<span class="fm">P = ${F('G + F', 'A')}</span> &nbsp; <span class="fm">G = d · A · h · g</span><br>P = ${F(`${fs(H.G, 1)} N + ${fs(H.F)} N`, `${fs(v.A / 1e4, 4)} m²`)} = <b style="color:#4ade80">${fs(H.P, 0)} Pa</b>`
      : `<span class="fm">G = m · g = d · A · h · g</span><br><span class="fm">P = ${F('G', 'A')} = ${F('d · <s>A</s> · h · g', '<s>A</s>')} = h · d · g</span><br>P = ${fs(v.h / 100)} m · ${fs(v.d * 1000, 0)} kg/m³ · ${fs(v.g || 10)} m/s² = <b style="color:#4ade80">${fs(H.P, 0)} Pa</b>`,
    sistemNot: 'Düzgün silindirler yatay zeminde · g = 10 m/s²', sistemGorev: 'Değerleri verilmiş silindir sistemlerini kalemle yorumlayın.', sistemler: SISTEM });
})();
