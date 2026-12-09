// ======================= SİSTEMİ YORUMLA =======================
// Her konu satırının ortasındaki "Sistemi yorumla" bölümü. İki adım:
//   1) GÖZLEMLE — öğrenci değerleri (kaydırıcılar) değiştirir, sonuçları canlı izler.
//   2) SİSTEMİ YORUMLA — değerleri verilmiş hazır sistemler; önce yorum, sonra soru; cevaptan sonra göstergeler açılır.
// İlk konu: TYT · Basınç (katı basıncı, düzgün silindirler). Yeni konu: HAZIR kaydına `yorum: [...]` eklenir.
(function () {
  const { THREE, F, SFX } = window.FZ;
  const $ = id => document.getElementById(id);
  const tr = (x, n = 2) => (+x).toLocaleString('tr-TR', { maximumFractionDigits: n, useGrouping: false });
  const sfx = a => { try { SFX[a](); } catch (e) {} };

  // ---------- görünüm (CSS + iskelet) ----------
  const css = document.createElement('style');
  css.textContent = `
#yorum{position:absolute;inset:0;z-index:14;background:radial-gradient(circle at 30% 30%,#323a48,#161a22);color:#fff;font-family:Inter}
#yorum .yb{position:absolute;left:0;top:0;right:0;height:92px;display:flex;align-items:center;gap:18px;padding:0 22px;background:rgba(0,0,0,.35);border-bottom:3px solid #F5C400}
#yorum .yb .btn{font-size:26px;padding:10px 22px}
#yorum .yb-ad{flex:1;min-width:0;font:900 34px Inter;color:#F5C400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#yorum .yb-ad small{display:block;font:700 18px Inter;color:#cbd5e1}
#yorum .ysek{display:flex;background:#1f232c;border:3px solid #4b5566;border-radius:999px;padding:5px}
#yorum .ysek button{font:900 24px Inter;color:#cbd5e1;background:transparent;border-radius:999px;padding:10px 26px}
#yorum .ysek button.on{background:#D62828;color:#fff}
#yGor{position:absolute;left:0;top:92px;width:1130px;height:988px}
#yGor canvas{position:absolute;inset:0;width:1130px;height:988px}
#yEt{position:absolute;inset:0;pointer-events:none}
#yEt .et{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;font:800 24px Inter;color:#fff;text-shadow:0 2px 6px #000,0 0 3px #000}
#yEt .et.ad{font:900 40px Inter;color:#F5C400}
#yEt .et.g{color:#ff6b6b}#yEt .et.f{color:#60a5fa}#yEt .et.p{color:#4ade80}#yEt .et.olc{color:#e2e8f0;font-size:22px}
#yEt .et.soru{font:900 30px Inter;color:#4ade80;background:rgba(0,0,0,.55);border:3px solid #4ade80;border-radius:12px;padding:2px 12px;animation:yParla 1.2s ease-in-out infinite}
@keyframes yParla{50%{box-shadow:0 0 22px #4ade80}}
#yPanel{position:absolute;left:1140px;top:104px;width:766px;height:964px;overflow-y:auto;overscroll-behavior:contain;padding-right:8px}
#yPanel::-webkit-scrollbar{width:14px}#yPanel::-webkit-scrollbar-thumb{background:#64748b;border-radius:8px}
#yorum .kut{background:rgba(15,18,25,.78);border:2px solid #3d4656;border-radius:18px;padding:12px 18px;margin-bottom:10px}
#yorum .ks{display:grid;grid-template-columns:1fr auto;align-items:center;font:800 24px Inter;margin:4px 0}
#yorum .ks b{color:#F5C400;font:900 26px Inter}
#yorum input[type=range]{width:100%;height:40px;accent-color:#F5C400;margin:0}
#yorum .hz{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 6px}
#yorum .hz button,#yorum .dg button{font:800 20px Inter;color:#fff;background:#2b3240;border:2px solid #55627a;border-radius:999px;padding:6px 14px}
#yorum .hz button.on,#yorum .dg button.on{background:#F5C400;color:#141414;border-color:#F5C400}
#yorum .dg{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font:800 20px Inter}
#yorum .kartlar{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px}
#yorum .sat{display:grid;grid-template-columns:210px 1fr 150px;align-items:center;gap:12px;font:800 22px Inter;min-height:46px}#yorum .sat b{color:#F5C400;text-align:right;font:900 23px Inter;white-space:nowrap}
#yorum .cubuk{display:grid;grid-template-columns:190px 1fr 120px;gap:10px;align-items:center;font:800 20px Inter;margin:3px 0}#yorum .cubuk i{display:block;position:relative;height:18px;border-radius:9px;background:#334155}
#yorum .cubuk i u{position:absolute;left:0;top:0;bottom:0;border-radius:9px;transition:width .3s}#yorum .cubuk b{text-align:right;white-space:nowrap}
#yorum .yorumla{font:900 34px Inter;color:#F5C400;text-align:center;border-color:#F5C400;background:rgba(245,196,0,.1)}
#stage.yorumda #ciz{z-index:15}#stage.yorumda #palet{z-index:16}#stage.yorumda #cark{z-index:17}
#yorum .kart{background:rgba(15,18,25,.78);border:2px solid #3d4656;border-radius:18px;padding:8px 16px;min-width:0}
#yorum .kart i{display:block;font:800 17px Inter;color:#94a3b8;font-style:normal}
#yorum .kart b{display:block;font:900 27px Inter;white-space:nowrap}
#yorum .kart span{display:block;font:700 16px Inter;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#yorum .kart.p{border-color:#22c55e}#yorum .kart.p b{color:#4ade80}#yorum .kart.g b{color:#ff8a8a}
#yorum .kart.dg1{animation:yDeg .7s}@keyframes yDeg{0%{background:rgba(245,196,0,.35)}}
#yorum .form{font:700 25px/1.5 Inter}#yorum .form .fm{margin:4px 0}
#yorum .bilgi{font:800 23px/1.35 Inter;border-color:#60a5fa;background:rgba(37,99,235,.18)}
#yorum .bilgi.vurgu{border-color:#F5C400;background:rgba(245,196,0,.18);animation:yDeg 1s}
#yorum .bilgi:empty{display:none}
#yorum .sr{font:800 26px/1.35 Inter}
#yorum table{width:100%;border-collapse:collapse;font:800 22px Inter;margin:4px 0}
#yorum td,#yorum th{border:2px solid #3d4656;padding:4px 8px;text-align:center}#yorum th{color:#F5C400}
#yorum .sec{display:grid;gap:8px;margin-top:8px}
#yorum .sec button{text-align:left;font:800 24px Inter;color:#fff;background:#2b3240;border:3px solid #55627a;border-radius:16px;padding:10px 16px}
#yorum .sec button.dogru{background:#166534;border-color:#22c55e}#yorum .sec button.yanlis{background:#7f1d1d;border-color:#ef4444}
#yorum .alt{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:6px}
#yorum .alt .btn{font-size:24px;padding:10px 20px}
#yorum .not-ic{font:700 22px/1.4 Inter}#yorum .not-ic>div{padding:8px 0;border-top:2px solid #3d4656}#yorum .not-ic>div:first-child{border-top:0}
#yorum .not-ic b{color:#F5C400}
`;
  document.head.appendChild(css);
  const kok = document.createElement('div'); kok.id = 'yorum'; kok.className = 'hide';
  kok.innerHTML = `<div class="yb"><button class="btn" id="yGeri">◀ Menü</button><div class="yb-ad" id="yBas"></div><button class="btn" id="yKalem">✏️ Kalem</button>
    <div class="ysek"><button data-a="1">1 · Gözlemle</button><button data-a="2">2 · Sistemi yorumla</button></div></div>
    <div id="yGor"><canvas id="yCan"></canvas><div id="yEt"></div></div><div id="yPanel"></div>`;
  $('stage').appendChild(kok);

  // ---------- 3B sahne (kendi küçük çizicisi) ----------
  const W = 1130, H = 988;
  let R = null, sc, cam, zemin, ETIKET = [];
  function sahneKur() {
    R = new THREE.WebGLRenderer({ canvas: $('yCan'), antialias: true, alpha: true });
    R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    sc = new THREE.Scene(); cam = new THREE.PerspectiveCamera(22, W / H, 1, 2000);
    // metallerin parlaması için basit ortam yansıması (gökyüzü + ışık panelleri)
    const es = new THREE.Scene(), gk = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide,
      vertexShader: 'varying vec3 p; void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 p; void main(){float t=p.y*.5+.5; gl_FragColor=vec4(mix(vec3(.5,.45,.4),vec3(1.,1.,1.05),smoothstep(.2,.8,t)),1.);}' }));
    es.add(gk);
    [[0, 30, 0, 30], [35, 12, 20, 14], [-35, 10, -10, 12]].forEach(([x, y, z, s]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); });
    const pm = new THREE.PMREMGenerator(R); sc.environment = pm.fromScene(es, 0.03).texture;
    sc.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a2e22, 0.6));
    const gs = new THREE.DirectionalLight(0xffffff, 1.6); gs.position.set(-60, 120, 90); gs.castShadow = true;
    gs.shadow.mapSize.set(1024, 1024); Object.assign(gs.shadow.camera, { left: -120, right: 120, top: 120, bottom: -60, near: 10, far: 400 }); sc.add(gs);
    // zemin: laboratuvar masası (ahşap tabla)
    zemin = new THREE.Mesh(new THREE.BoxGeometry(400, 6, 160), new THREE.MeshStandardMaterial({ map: tahtaDoku('#8b6239', '#6e4a28', 8), roughness: .75 }));
    zemin.position.set(0, -3, 10); zemin.receiveShadow = true; sc.add(zemin);
  }
  function tahtaDoku(a, b, n) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = a; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) { g.strokeStyle = b; g.globalAlpha = .12 + Math.random() * .25; g.lineWidth = 1 + Math.random() * 3; const x = Math.random() * 256;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, 80, x - 8, 170, x + 4, 256); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n, n / 3); return t; }
  const AHSAP = tahtaDoku('#f1d8ae', '#9a6a3a', 1);

  // yoğunluğa göre malzeme: koyulaşır / metalleşir (gerçek renkler: ahşap, alüminyum, demir, kurşun, altın)
  const DURAK = [[0.5, '#ecd2a4', 0, .8], [0.7, '#c58b4f', 0, .75], [1.5, '#a8a29a', .3, .5], [2.7, '#c9ced6', .9, .32], [7.8, '#6f757d', .9, .42], [11.3, '#5d6371', .85, .5], [19.3, '#e3b341', 1, .24]];
  const MALZ = [['Ahşap', 0.7], ['Alüminyum', 2.7], ['Demir', 7.8], ['Kurşun', 11.3], ['Altın', 19.3]];
  function malzeme(d) { let i = 0; while (i < DURAK.length - 2 && d > DURAK[i + 1][0]) i++;
    const [d0, c0, m0, r0] = DURAK[i], [d1, c1, m1, r1] = DURAK[i + 1], t = Math.max(0, Math.min(1, (d - d0) / (d1 - d0)));
    return { renk: new THREE.Color(c0).lerp(new THREE.Color(c1), t), metal: m0 + (m1 - m0) * t, puruz: r0 + (r1 - r0) * t, tahta: d < 1.2 }; }
  const malzAd = d => { const m = MALZ.find(([, v]) => Math.abs(d - v) / v < .08); return m ? m[0] : ''; };

  // silindir + oklar
  function ok(renk) { const g = new THREE.Group(), mt = new THREE.MeshBasicMaterial({ color: renk, depthTest: false, transparent: true });
    const govde = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12), mt), uc = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 16), mt);
    govde.renderOrder = uc.renderOrder = 20; g.add(govde, uc); g.ayarla = (L, kal, yon) => { // yon: +1 yukarı, −1 aşağı
      const u = Math.min(L * .45, kal * 3.2), s = Math.max(L - u, .01); govde.scale.set(kal, s, kal); govde.position.y = yon * s / 2;
      uc.scale.set(kal * 2.4, u, kal * 2.4); uc.position.y = yon * (s + u / 2); uc.rotation.x = yon > 0 ? 0 : Math.PI; g.visible = L > .05; }; return g; }
  // üstteki yük: dökme demir ağırlık diski (kütlesi F / g, demir yoğunluğuyla gerçek hacimli) + tutma halkası
  const yukBoyut = (F, g) => { if (!(F > 0)) return { R: 0, H: 0 }; const V = F / g * 1000 / 7.8, R = Math.max(1.6, Math.min(12, Math.sqrt(V / (Math.PI * 6)))); return { R, H: V / (Math.PI * R * R) }; };
  function silindir() { const g = new THREE.Group();
    const mt = new THREE.MeshStandardMaterial({ envMapIntensity: 1.1 }), cis = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 64), mt);
    cis.castShadow = true; g.add(cis);
    const demir = new THREE.MeshStandardMaterial({ color: 0x3b3f46, metalness: .7, roughness: .55 });
    const yuk = new THREE.Group(), disk = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 48), demir), halka = new THREE.Mesh(new THREE.TorusGeometry(1, .28, 10, 24), demir);
    disk.castShadow = true; yuk.add(disk, halka); g.add(yuk);
    const merkez = new THREE.Mesh(new THREE.SphereGeometry(.9, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false })); merkez.renderOrder = 21; g.add(merkez);
    const G = ok(0xff4d4d), Fk = ok(0x3b82f6); g.add(G, Fk);
    const P = []; for (let i = 0; i < 5; i++) { const o = ok(0x22e06a); g.add(o); P.push(o); }
    const iz = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0x22e06a, transparent: true, opacity: .45, depthWrite: false }));
    iz.rotation.x = -Math.PI / 2; iz.position.y = .15; g.add(iz);
    const olc = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0)]), new THREE.LineBasicMaterial({ color: 0xe2e8f0 }));
    g.add(olc); sc.add(g);
    g.ciz = (v, o) => { const r = Math.sqrt(v.A / Math.PI), m = malzeme(v.d), yb = o.yb;
      cis.scale.set(r, v.h, r); cis.position.y = v.h / 2; mt.color.copy(m.tahta ? new THREE.Color('#ffffff').lerp(m.renk, .35) : m.renk);
      mt.map = m.tahta ? AHSAP : null; mt.metalness = m.metal; mt.roughness = m.puruz; mt.needsUpdate = true;
      yuk.visible = yb.H > 0; if (yuk.visible) { disk.scale.set(yb.R, yb.H, yb.R); disk.position.y = v.h + yb.H / 2;
        const hr = Math.min(yb.R * .35, 2.2); halka.scale.set(hr, hr, hr); halka.position.y = v.h + yb.H + hr * .9; }
      merkez.position.y = v.h / 2; G.position.y = v.h / 2; G.ayarla(o.gL, .55, -1);
      merkez.visible = o.gOk; G.visible = o.gOk && o.gL > .05;
      Fk.position.set(r * .5, v.h, 0); Fk.ayarla(o.fL, .5, -1); Fk.visible = o.gOk && o.fL > .05;   // yükün silindire etkisi: üst yüzeyde, aşağı
      const ar = Math.max(r * .42, 2.2); P.forEach((a, i) => { a.position.set((i - 2) * ar / 2, -o.pL, r * .3); a.ayarla(o.pL, .4, 1); a.visible = o.pOk && i % (r < 3 ? 2 : 1) === 0 && o.pL > .05; });
      iz.scale.set(r, r, 1); iz.visible = o.pOk; olc.position.set(-r - 2, 0, 0); olc.scale.y = v.h; g.r = r; };
    return g; }
  let SIL = [];
  function silindirler(n) { while (SIL.length < n) SIL.push(silindir()); SIL.forEach((s, i) => s.visible = i < n); return SIL.slice(0, n); }

  // ölçüler (cm): V = A·h, m = d·V, G = m·g, zemine dik kuvvet = G + F, P = (G + F) / A (SI); F = 0 iken P = h·d·g
  const hesap = (v, g) => { const F = v.F || 0, V = v.A * v.h, m = v.d * V, G = m / 1000 * g; return { V, m, G, F, T: G + F, P: (G + F) / (v.A / 10000) }; };
  // sahneyi yerleştir: aynı tür nicelikler aynı ölçekle (G, F kuvvetleri birlikte; P kendi içinde gerçek oranlı)
  function yerlestir(L, g, opt) {
    const S = silindirler(L.length), hs = L.map(v => hesap(v, g)), kMax = Math.max(...hs.map(x => Math.max(x.G, x.F))), pMax = Math.max(...hs.map(x => x.P));
    const rs = L.map(v => Math.sqrt(v.A / Math.PI)), ybs = L.map(v => yukBoyut(v.F, g)), ara = 22;
    // kuvvet okları: en uzun göreli ok bile cismin içine sığar (G merkezden tabana, F üst yüzeyden tabana)
    const kG = Math.min(26 / kMax, ...L.map((v, i) => (v.h / 2 - 1.2) / hs[i].G), ...L.filter(v => v.F > 0).map(v => (v.h - 1.5) / v.F)), kP = 14 / pMax;
    let x = 0; const xs = [], gen_ = rs.map((r, i) => Math.max(r, ybs[i].R));
    gen_.forEach((r, i) => { if (i) x += gen_[i - 1] + ara + r; xs.push(x); }); const orta = x / 2;
    S.forEach((s, i) => { s.position.set(xs[i] - orta, 0, 0); s.ciz(L[i], { gOk: opt.goster, pOk: opt.goster, gL: kG * hs[i].G, fL: kG * hs[i].F, pL: kP * hs[i].P, yb: ybs[i] }); });
    const hMax = Math.max(...L.map((v, i) => v.h + ybs[i].H)), gen = x + gen_[0] + gen_[gen_.length - 1] + 34, alt = -26, ust = hMax + 22, yuk = ust - alt, t = Math.tan(THREE.MathUtils.degToRad(11));
    const d = Math.max(gen / (2 * t * W / H), yuk / (2 * t)) * 1.05;
    const hedef = new THREE.Vector3(0, (ust + alt) / 2, 0); cam.position.set(0, hedef.y + d * .16, d); cam.lookAt(hedef);
    ETIKET = [];
    S.forEach((s, i) => { const v = L[i], h = hs[i], x0 = s.position.x, r = rs[i], yb = ybs[i], tep = v.h + yb.H + (yb.H ? 3 : 0);
      const mz = opt.malz && malzAd(v.d); let y = tep + 2.5;
      ETIKET.push(['olc', `A = ${tr(v.A)} cm²`, x0, y, 0]); y += 5;
      if (opt.dYaz) { ETIKET.push(['olc', `d = ${tr(v.d)} g/cm³`, x0, y, 0]); y += 5; }
      if (mz) { ETIKET.push(['olc', mz, x0, y, 0]); y += 5; }
      if (opt.adlar) ETIKET.push(['ad', opt.adlar[i], x0, y + 2, 0]);
      ETIKET.push(['olc', `h = ${tr(v.h)} cm`, x0 - r - 4, v.h / 2, 0, true]);
      if (yb.H) ETIKET.push(['f', `Yük: F = ${tr(v.F)} N`, x0 + Math.max(r, yb.R) + 2, v.h + yb.H / 2, 0, 'sol']);
      if (opt.goster) { ETIKET.push(['g', `G = ${tr(h.G, 1)} N`, x0 + r + 2, v.h / 2 - kG * h.G / 2, 0, 'sol']); ETIKET.push(['p', `P = ${tr(h.P, 0)} Pa`, x0, -kP * h.P - 5, r * .3]); } });
    ciz(); }
  function ciz() { if (!R) return; R.setPixelRatio(Math.min(2, (window.devicePixelRatio || 1) * (typeof SCALE !== 'undefined' ? SCALE : 1))); R.setSize(W, H, false); R.render(sc, cam);
    const et = $('yEt'); et.innerHTML = ''; ETIKET.forEach(([tur, yazi, x, y, z, sag]) => { const p = new THREE.Vector3(x, y, z).project(cam), e = document.createElement('div');
      e.className = 'et ' + tur; e.innerHTML = yazi; e.style.left = ((p.x + 1) / 2 * W) + 'px'; e.style.top = ((1 - p.y) / 2 * H) + 'px'; if (sag === true) e.style.transform = 'translate(-100%,-50%)'; else if (sag === 'sol') e.style.transform = 'translate(0,-50%)'; et.appendChild(e); }); }

  // ---------- 1) GÖZLEMLE: değerleri değiştir, basıncın neye bağlı olduğunu gör ----------
  const ILK = { d: 2.7, h: 20, A: 50, F: 0 };
  let V = { ...ILK }, GR = 10, REF = null, SON = '';
  const KAY = [['d', 'Yoğunluk (d)', 0.5, 19.3, 0.1], ['h', 'Yükseklik (h)', 5, 50, 1], ['A', 'Taban alanı (A)', 10, 200, 5], ['F', 'Üstteki yük (F)', 0, 200, 5]];
  const birim = k => ({ d: v => `${tr(v, 1)} g/cm³`, h: v => `${tr(v)} cm`, A: v => `${tr(v)} cm²`, F: v => `${tr(v)} N` })[k];
  function gozlem() {
    $('yPanel').innerHTML = `
      <div class="kut">${KAY.map(([k, ad, a, b, s]) => `<div class="sat">${ad}<input type="range" id="y_${k}" min="${a}" max="${b}" step="${s}"><b id="y_${k}v"></b></div>` +
        (k === 'd' ? `<div class="hz">${MALZ.filter(m => m[0] !== 'Kurşun').map(([a, v]) => `<button data-d="${v}">${a} ${tr(v)}</button>`).join('')}</div>` : '')).join('')}</div>
      <div class="kut dg">g: <button data-g="10">10 m/s²</button><button data-g="9.81">9,81 m/s²</button>
        <span style="flex:1"></span><button id="ySif">↺ Sıfırla</button><button id="yRef">📌 Referans sabitle</button></div>
      <div class="kartlar"><div class="kart" id="kV"></div><div class="kart" id="kM"></div><div class="kart g" id="kG"></div>
        <div class="kart" id="kA"></div><div class="kart" id="kT"></div><div class="kart p" id="kP"></div></div>
      <div class="kut" id="yCub"></div>
      <div class="kut bilgi" id="yBilgi"></div>
      <div class="kut form" id="yForm"></div>`;
    KAY.forEach(([k]) => { const e = $('y_' + k); e.value = V[k]; e.oninput = () => { V[k] = +e.value; SON = k; guncelle(); }; });
    $('yPanel').querySelectorAll('[data-d]').forEach(b => b.onclick = () => { sfx('click'); V.d = +b.dataset.d; $('y_d').value = V.d; SON = 'd'; guncelle(); });
    $('yPanel').querySelectorAll('[data-g]').forEach(b => b.onclick = () => { sfx('click'); GR = +b.dataset.g; SON = 'g'; guncelle(); });
    $('ySif').onclick = () => { sfx('click'); V = { ...ILK }; GR = 10; REF = null; SON = ''; ONCE = null; KAY.forEach(([k]) => $('y_' + k).value = V[k]); guncelle(); };
    $('yRef').onclick = () => { sfx('click'); REF = REF ? null : { ...V }; SON = REF ? 'ref' : ''; guncelle(); };
    guncelle(); }
  let ONCE = null;
  function guncelle() {
    const h = hesap(V, GR), hr = REF && hesap(REF, GR);
    KAY.forEach(([k]) => $('y_' + k + 'v').textContent = birim(k)(V[k]));
    $('yPanel').querySelectorAll('[data-g]').forEach(b => b.classList.toggle('on', +b.dataset.g === GR));
    $('yPanel').querySelectorAll('[data-d]').forEach(b => b.classList.toggle('on', +b.dataset.d === V.d));
    $('yRef').textContent = REF ? '✖ Referansı kaldır' : '📌 Referans sabitle'; $('yRef').classList.toggle('on', !!REF);
    const kart = (id, et, deg, alt) => { const k = $(id), yeni = `<i>${et}</i><b>${deg}</b><span>${alt}</span>`; if (k.innerHTML !== yeni) { k.innerHTML = yeni; k.classList.remove('dg1'); void k.offsetWidth; k.classList.add('dg1'); } };
    kart('kV', 'Hacim (V)', `${tr(h.V)} cm³`, `= ${tr(h.V / 1e6, 5)} m³`);
    kart('kM', 'Kütle (m)', `${tr(h.m / 1000, 2)} kg`, `= ${tr(h.m, 0)} g`);
    kart('kG', 'Ağırlık (G)', `${tr(h.G, 1)} N`, 'G = m · g');
    kart('kA', 'Taban alanı (A)', `${tr(V.A)} cm²`, `= ${tr(V.A / 10000, 4)} m²`);
    kart('kT', 'Zemine dik kuvvet', `${tr(h.T, 1)} N`, h.F ? `G + F = ${tr(h.G, 1)} + ${tr(h.F)}` : 'yük yok: yalnız G');
    kart('kP', 'Taban basıncı (P)', `${tr(h.P, 0)} Pa`, `= ${tr(h.P / 1000, 2)} kPa`);
    // basınç çubukları (referansla karşılaştırma)
    const pm = Math.max(h.P, hr ? hr.P : 0), cub = (ad, P, renk) => `<div class="cubuk">${ad}<i><u style="width:${(P / pm * 100).toFixed(1)}%;background:${renk}"></u></i><b>${tr(P / 1000, 2)} kPa</b></div>`;
    $('yCub').innerHTML = cub('Şimdiki basınç', h.P, '#4ade80') + (hr ? cub('Referans basınç', hr.P, '#94a3b8') + `<div style="font:800 21px Inter;margin-top:4px">P / P<sub>ref</sub> = <b style="color:#F5C400">${tr(h.P / hr.P, 2)}</b></div>` : '');
    // eğitsel geri bildirim: hangi değer değişti, basınç nasıl değişti
    const o = ONCE, b = $('yBilgi'); let t = '', vurgu = false, yon = (a, c) => a > c ? 'arttı' : 'azaldı';
    if (o && SON === 'A' && !V.F && o.d === V.d && o.h === V.h && o.g === GR && !o.F) { t = `Taban alanı değiştiğinde ağırlık da aynı oranda değiştiği için taban basıncı (P = h · d · g) sabit kalır.`; vurgu = true; }
    else if (o && SON === 'A' && V.F) t = `Üstte yük varken taban alanı ${yon(V.A, o.A)}: silindirin ağırlığı alanla birlikte değişti ama F aynı kaldı → basınç ${V.A > o.A ? 'azaldı' : 'arttı'}.`;
    else if (o && SON === 'h') t = `Yükseklik ${yon(V.h, o.h)} → ağırlık ${yon(V.h, o.h)}, alan aynı → basınç ${yon(V.h, o.h)}.`;
    else if (o && SON === 'd') t = `Yoğunluk ${yon(V.d, o.d)} → ağırlık ${yon(V.d, o.d)}, alan aynı → basınç ${yon(V.d, o.d)}.`;
    else if (o && SON === 'F') t = `Üstteki yük ${yon(V.F, o.F)} → zemine dik kuvvet ${yon(V.F, o.F)}, alan aynı → basınç ${yon(V.F, o.F)}.`;
    else if (SON === 'g') t = `Yerçekimi ivmesi değişince ağırlık da basınç da değişir.`;
    else if (SON === 'ref') t = `Referans silindir solda sabitlendi. Değerleri değiştirip sağdaki silindirle karşılaştırın.`;
    b.innerHTML = t; b.classList.toggle('vurgu', vurgu);
    if (vurgu) { b.classList.remove('vurgu'); void b.offsetWidth; b.classList.add('vurgu'); }
    ONCE = { ...V, g: GR };
    $('yForm').innerHTML = V.F ? `<span class="fm">P = ${F('G + F', 'A')}</span> &nbsp; <span class="fm">G = d · A · h · g</span><br>
      P = ${F(`${tr(h.G, 1)} N + ${tr(h.F)} N`, `${tr(V.A / 10000, 4)} m²`)} = <b style="color:#4ade80">${tr(h.P, 0)} Pa</b>`
      : `<span class="fm">G = m · g = d · A · h · g</span><br>
      <span class="fm">P = ${F('G', 'A')} = ${F('d · <s>A</s> · h · g', '<s>A</s>')} = h · d · g</span><br>
      P = ${tr(V.h / 100)} m · ${tr(V.d * 1000, 0)} kg/m³ · ${tr(GR)} m/s² = <b style="color:#4ade80">${tr(h.P, 0)} Pa</b>`;
    yerlestir(REF ? [REF, V] : [V], GR, { goster: true, adlar: REF ? ['Referans', 'Şimdiki'] : null, malz: true }); }

  // ---------- 2) SİSTEMİ YORUMLA: soru yok; sistem verilir, öğretmen kalemle yorumlar ----------
  // "Göster" düğmesi isteğe bağlıdır: oklar, değerler ve kısa yorum açılır.
  const PK = 'P<sub>K</sub>', PL = 'P<sub>L</sub>', PM = 'P<sub>M</sub>', GK = 'G<sub>K</sub>', GL = 'G<sub>L</sub>', GM = 'G<sub>M</sub>';
  const SISTEM = [
    { ad: 'Aynı malzeme, farklı boyutlar', L: [{ d: 2, h: 10, A: 40 }, { d: 2, h: 20, A: 20 }, { d: 2, h: 30, A: 10 }],
      y: `P = h · d · g; d aynı → basınç yalnız h ile orantılı: 10 : 20 : 30 → ${PM} > ${PL} > ${PK}.<br>Ağırlıklar d · A · h ile orantılı: 800, 800, 600 → ${GK} = ${GL} > ${GM}. Ağırlığı en küçük olan M, zemine en büyük basıncı yapar.`,
      n: [`<b>Basınç ağırlık değildir:</b> ağırlığı büyük olan silindirin basıncı küçük olabilir. Basınç, birim alana düşen dik kuvvettir.`, `<span class="fm">P = ${F('G', 'A')}</span> ve düzgün cisimde <span class="fm">P = h · d · g</span>`, `<b>Sık yapılan yanlış:</b> "Taban alanı büyükse basınç küçüktür." Düzgün silindirde alan büyüdükçe ağırlık da aynı oranda büyür.`] },
    { ad: 'Aynı malzeme ve yükseklik', L: [{ d: 3, h: 20, A: 10 }, { d: 3, h: 20, A: 20 }, { d: 3, h: 20, A: 40 }],
      y: `G = d · A · h · g → ağırlık A ile orantılı: 10 : 20 : 40 → ${GM} > ${GL} > ${GK}.<br>P = h · d · g → h ve d aynı → ${PK} = ${PL} = ${PM}. Alan kaç katına çıktıysa ağırlık da o kadar katına çıktı.`,
      n: [`<b>Alan – ağırlık birlikte değişir:</b> aynı yükseklikte taban alanı 2 katına çıkarsa hacim ve ağırlık da 2 katına çıkar.`, `<span class="fm">G = d · A · h · g</span> &nbsp; <span class="fm">P = ${F('G', 'A')} = h · d · g</span>`, `<b>Dikkat:</b> P = h · d · g yalnız düzgün (her yeri aynı kesitli) cisimlerde geçerlidir; koni gibi cisimlerde P = ${F('G', 'A')} hesaplanır.`] },
    { ad: 'Farklı malzemeler', L: [{ d: 1, h: 40, A: 50 }, { d: 4, h: 10, A: 20 }, { d: 2, h: 30, A: 30 }],
      y: `P = h · d · g → h · d çarpımına bakılır: K: 40 · 1 = 40, L: 10 · 4 = 40, M: 30 · 2 = 60 → ${PM} > ${PK} = ${PL}.<br>Taban alanları sonucu etkilemez.`,
      n: [`<b>İki etken birlikte:</b> basınç hem yüksekliğe hem yoğunluğa bağlıdır; tek birine bakarak karar verilmez.`, `<span class="fm">P = h · d · g</span> → karşılaştırmada <span class="fm">h · d</span> çarpımı yeter.`] },
    { ad: 'Üstte yük olan silindirler', L: [{ d: 2, h: 20, A: 20 }, { d: 2, h: 20, A: 20, F: 20 }, { d: 2, h: 20, A: 40, F: 20 }],
      y: `K: yük yok → P = h · d · g = 4000 Pa.<br>L: ${F('8 N + 20 N', '0,002 m²')} = 14000 Pa &nbsp; M: ${F('16 N + 20 N', '0,004 m²')} = 9000 Pa → ${PL} > ${PM} > ${PK}.<br>Yük varken taban alanı büyük olan M'nin basıncı daha küçüktür: F alanla artmaz.`,
      n: [`<b>Yük basıncı artırır:</b> zemine dik kuvvet G + F olur, alan aynıysa basınç artar.`, `<span class="fm">P = ${F('G + F', 'A')}</span>`, `<b>Dikkat:</b> Üstte yük varken P = h · d · g tek başına kullanılmaz; yükün katkısı ${F('F', 'A')} eklenir.`] },
  ];
  let SI = 0, GOSTER = false, NOT = false;
  function sistem() {
    const S = SISTEM[SI], yuklu = S.L.some(v => v.F);
    const satir = (et, f) => `<tr><th>${et}</th>${S.L.map(f).join('')}</tr>`;
    $('yPanel').innerHTML = `
      <div class="kut"><div class="ks">Sistem ${SI + 1} / ${SISTEM.length} <b style="font-size:22px">${S.ad}</b></div>
        <table>${satir('', (_, i) => `<th>${'KLM'[i]}</th>`)}${satir('d (g/cm³)', v => `<td>${tr(v.d)}</td>`)}${satir('h (cm)', v => `<td>${tr(v.h)}</td>`)}${satir('A (cm²)', v => `<td>${tr(v.A)}</td>`)}${yuklu ? satir('Yük F (N)', v => `<td>${tr(v.F || 0)}</td>`) : ''}</table>
        <div style="font:700 20px Inter;color:#94a3b8;margin-top:4px">Düzgün silindirler yatay zeminde · g = 10 m/s²</div></div>
      <div class="kut yorumla">✏️ Sistemi yorumlayın.</div>
      <div class="kut" id="yYor" style="display:none"></div>
      <div class="kut not-ic" id="yNot" style="display:none">${S.n.map(x => `<div>${x}</div>`).join('')}</div>
      <div class="alt"><button class="btn" id="yGos">👁 Göster</button><button class="btn" id="yNotB">📝 Notlar</button></div>
      <div class="alt"><button class="btn" id="yOnc" ${SI ? '' : 'disabled'}>◀ Önceki</button><button class="btn ana" id="ySon">${SI < SISTEM.length - 1 ? 'Sonraki sistem ▶' : 'Baştan ↺'}</button></div>`;
    $('yGos').onclick = () => { sfx('click'); GOSTER = !GOSTER; sistemGoster(); };
    $('yNotB').onclick = () => { sfx('click'); NOT = !NOT; $('yNot').style.display = NOT ? '' : 'none'; $('yNotB').classList.toggle('ana', NOT); };
    const git = n => { sfx('click'); SI = n; GOSTER = NOT = false; kalemTemizle(); sistem(); };
    $('yOnc').onclick = () => git(Math.max(0, SI - 1)); $('ySon').onclick = () => git((SI + 1) % SISTEM.length);
    sistemGoster(); }
  function sistemGoster() {
    const S = SISTEM[SI]; $('yYor').style.display = GOSTER ? '' : 'none'; $('yYor').innerHTML = `<div class="form">${S.y}</div>`;
    $('yGos').textContent = GOSTER ? '🙈 Gizle' : '👁 Göster'; $('yGos').classList.toggle('ana', GOSTER);
    yerlestir(S.L, 10, { goster: GOSTER, adlar: ['K', 'L', 'M'], dYaz: true }); }
  // kalem: oyunun çizim aracı bu ekranda da kullanılır
  const kalemTemizle = () => { try { cizTemizle(); } catch (e) {} };
  const kalemKapat = () => { try { cizAc(false); cizTemizle(); } catch (e) {} };

  // ---------- aç / kapa ----------
  let ADIM = 1;
  function adim(a) { ADIM = a; kalemTemizle(); kok.querySelectorAll('.ysek button').forEach(b => b.classList.toggle('on', +b.dataset.a === a)); $('yPanel').scrollTop = 0; a === 1 ? gozlem() : sistem(); }
  $('yKalem').onclick = () => { sfx('click'); try { cizAc(); } catch (e) {} };
  kok.querySelectorAll('.ysek button').forEach(b => b.onclick = () => { sfx('click'); adim(+b.dataset.a); });
  $('yGeri').onclick = () => { sfx('click'); kalemKapat(); $('stage').classList.remove('yorumda'); kok.classList.add('hide'); $('ana').classList.remove('hide'); };
  // panel ▲/▼ kaydırma (tekerlek ve dokunma zaten çalışır)
  addEventListener('resize', () => { if (!kok.classList.contains('hide')) ciz(); });
  window.YORUM = { ac(liste, sinav, ad) { if (!R) sahneKur(); $('yBas').innerHTML = `SİSTEMİ YORUMLA · ${ad.toLocaleUpperCase('tr-TR')}<small>Katı basıncı · düzgün silindirler</small>`;
      $('ana').classList.add('hide'); $('stage').classList.add('yorumda'); kok.classList.remove('hide'); adim(ADIM); }, SISTEM, hesap };

  // Basınç konusuna bağla
  const kayit = window.FZ.HAZIR['TYT|Basınç ve Kaldırma Kuvveti']; if (kayit) { kayit.yorum = [{ ad: 'Katı basıncı' }]; try { window.FZ.anaKur(); } catch (e) {} }
})();
