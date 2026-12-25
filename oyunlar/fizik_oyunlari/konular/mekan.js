// ================================================================
// mekan.js — HİKÂYE MEKÂNI: bir hikâyenin bütün bölümleri tek, büyük ve gerçek bir yerde geçer.
//   HO.ekle(sınav, konu, { …, mekan: { koseler: [[x, y, z] …], kur(g, d, o) , genis(i) }, bolumler })
//     koseler : her bölümün köşesi (mekân koordinatı, metre). Bölümün kendi kur() işlevi köşenin yerel koordinatında çalışır.
//     kur     : mekânın kendisi (gök, zemin, yapı, yol). o = { i: bölüm sırası }
//     genis   : açılış çekimi [[göz], [bakış]] (mekân koordinatı); yoksa bütün köşeleri gören çekim kurulur.
//   Komşu köşeler de kurulur, tek parçaya toplanır ve arkada görünür. Bölümde cozuk(o) yazılırsa, geçilen köşe çözülmüş durur.
//   Köşeler kurulurken HO.dis, HO.doga, HO.tepeler ve HK.oda çalışmaz: göğü ve duvarları mekân verir (b.kendi: true ise çalışır).
//   HO.bina(P, D, { odalar, … }) : ön yüzü kesit olarak açık, odaları gerçek kapı boşluklarıyla birbirine bağlı yapı.
// ================================================================
(function () {
  const T = window.THREE, PI = Math.PI, HK = FZ.HK, HO = FZ.HO, { K, G, S, B, Std, m: MT } = HK;
  let ic = 0;
  /* mekân içindeyken gök, tepe ve oda ikinci kez kurulmaz */
  for (const [N, ad] of [[HO, 'dis'], [HO, 'doga'], [HO, 'tepeler'], [HK, 'oda']]) { const f = N[ad]; N[ad] = (...a) => ic ? undefined : f(...a); }
  HO.mekanda = () => ic > 0;
  const icte = (b, f) => { const e = ic; ic = b.kendi ? 0 : 1; try { return f(); } finally { ic = e; } };

  /** Yeri henüz verilmemiş parçalar (ip, kablo, sürüklenecek eşya) köşenin tam ortasında, yere gömülü durur: yerine konana kadar görünmez.
   *  Köşenin kendi oyununda parça ilk kez yerinden oynadığı anda kendiliğinden görünür; komşu köşede hiç görünmez. */
  const kutu = new T.Box3(), ort = new T.Vector3(), boy = new T.Vector3(), birim = new T.Quaternion();
  const yersiz = kokler => { const L = []; for (const kok of kokler) { kok.updateWorldMatrix(true, true); const t = kok.getWorldPosition(new T.Vector3()); for (const q of kok.children) { if (kokler.includes(q) || !q.visible || !(q.isMesh || q.isGroup) || q.isInstancedMesh || q.position.lengthSq() > 1e-6 || q.quaternion.angleTo(birim) > .001) continue;
    kutu.setFromObject(q); if (kutu.isEmpty()) continue; kutu.getCenter(ort).sub(t); kutu.getSize(boy); if (boy.length() < 3 && Math.abs(ort.x) < .3 && Math.abs(ort.z) < .3 && ort.y < .8) L.push(q); } } return L; };
  const bekleyen = q => { const m = []; q.traverse(c => { m.push([c, c.layers.mask]); c.layers.mask = 0; }); const s = q.scale.clone(); q.userData.yersiz = true;
    q.updateMatrix = function () { T.Object3D.prototype.updateMatrix.call(this); if (this.position.lengthSq() > 1e-6 || !this.scale.equals(s) || this.quaternion.angleTo(birim) > .001) { delete this.updateMatrix; this.userData.yersiz = false; m.forEach(([c, k]) => { c.layers.mask = k; }); } }; };

  /** Komşu köşe: hiçbir parçası oynamaz, gölge vermez; tek parçaya toplanır ama başka köşeyle birleşmez (ekran dışında çizilmesin) */
  const komsu = (d, b, k, cozuldu) => { const q = G(d, ...k), g = G(q), e = G(q); let o; try { o = icte(b, () => b.kur(g, e)) || {}; } catch (h) { console.error('SİSTEM mekân köşesi', b.ad, h); q.removeFromParent(); return; }
    if (cozuldu) { if (o.kap && o.kap.acik) o.kap.acik(); if (b.cozuk) b.cozuk(o); } if (b.dur) b.dur(o); yersiz([g, e]).forEach(m => { m.visible = false; });
    const at = []; q.traverse(m => { if (!m.isMesh || !m.material.map || !m.material.map.isCanvasTexture || m.geometry.type !== 'PlaneGeometry') return; m.geometry.computeBoundingSphere(); if (m.geometry.boundingSphere.radius < .4) at.push(m); }); at.forEach(m => { m.removeFromParent(); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); });   /* uzaktan okunmayan küçük levhalar */
    q.traverse(m => { m.userData.oynar = false; m.userData.golgesiz = true; m.castShadow = false; }); HIZ.duzle(q, true); q.traverse(m => { m.userData.oynar = true; }); };

  HO.mekanKur = (b, g, d) => { HO.kapilar = []; const { M, i, hepsi } = b.mekan, k = M.koseler[i], P = G(g, -k[0], -k[1], -k[2]), D = G(d, -k[0], -k[1], -k[2]); M.kur(P, D, { i });
    hepsi.forEach((c, j) => { if (j !== i && M.koseler[j]) komsu(D, c, M.koseler[j], j < i); }); const o = icte(b, () => b.kur(g, d)); yersiz([g, d]).forEach(bekleyen); return o; };

  /** Açılış çekimi: mekânın tamamı → bölümün köşesi */
  HO.mekanGenis = b => { const { M, i } = b.mekan, k = M.koseler[i]; let q = M.genis && M.genis(i); if (!q) { const X = M.koseler.filter(Boolean).map(c => c[0]), a = Math.min(...X) - 6, c = Math.max(...X) + 6, m = (a + c) / 2, w = c - a; q = [[m, 3.4 + w * .04, w * .74], [m, 3.8, 0]]; } return q.map(p => [p[0] - k[0], p[1] - k[1], p[2] - k[2]]); };
    const ekle0 = HO.ekle;
  HO.ekle = (sinav, konu, D) => { /* parça sırası yazılmamışsa bölüm sırasıdır: bölüm bitince çantadaki yeri dolar */ if (D.parcalar && D.parcalar.length === D.bolumler.length) D.bolumler.forEach((q, i) => { if (q.b && q.b.parca === undefined) q.b.parca = i; }); if (D.mekan) { const L = D.bolumler.map(q => q.b); L.forEach((b, i) => { if (D.mekan.koseler[i]) b.mekan = { M: D.mekan, i, hepsi: L }; }); } return ekle0(sinav, konu, D); };

  /** Uzak tepeler ve ağaçlar: uzun mekânın bütün boyunca; [x0, x1] aralığı */
  HO.ufuk = (D, x0, x1, renk = 0x4f7a45, y = 0, z = -40) => { const m = Std(renk, 0, 1), n = Math.ceil((x1 - x0) / 13); for (let i = 0; i <= n; i++) { const q = K(D, new T.SphereGeometry(9 + i * 5 % 4 * 2, 18, 10), m, x0 + (x1 - x0) * i / n, y - 4, z - i * 3 % 5 * 3); q.scale.y = .8; q.castShadow = false; } };
  HO.orman = (P, L) => { const s = new T.Group(); FZ.agac(s, 1, false); const c = new FZ.LUNAPARK.Cogul(P, s, L.length), M = new T.Matrix4(); L.forEach(([x, y, z, b], i) => c.koy(i, M.makeRotationY(i * 2.1).scale(new T.Vector3(b, b, b)).setPosition(x, y, z))); c.bitir(); c.L.forEach(q => { q.castShadow = false; q.userData.golgesiz = true; }); };
  /** Suyun ve rıhtımın kesiti: dolu blok (toprak, taş, kum) */
  HO.blok = (D, x0, x1, y0, y1, z0, z1, renk) => K(D, B(x1 - x0, y1 - y0, z1 - z0), Std(renk, 0, .95), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);

  // ---------- kesit yapı ----------
  /** odalar: [{ x, y = 0, w, d, h, duvar, alt, zemin, tugla, kapi: z | null (sağ duvardaki kapı boşluğu) }]; dis: dış yüz rengi, ad: tabela, saclik: 'duz' | 'mazgal' | 'kar' */
  HO.kapilar = [];   /* yapının iç kapıları (mekân koordinatı): yürüyenler buradan geçer */
  HO.bina = (P, D, o) => { const dis = Std(o.dis || 0xd9cfbd, 0, .85), kor = Std(o.korkuluk || 0xf1ebdf, 0, .7), n = o.odalar.length;
    o.odalar.forEach((r, i) => { const { x, y = 0, w, d, h } = r, q = G(D, x, y, 0), oz = Std(new T.Color(r.duvar || '#7b4a39').getHex(), 0, .9), al = Std(new T.Color(r.alt || r.duvar || '#5b3528').getHex(), .05, .7); HK.oda(q, w, d, h, Object.assign({}, r, { kesit: true }));
      /* yan duvarlar: sağdaki kapı boşluklu; en soldaki dolu */ const yan = (X, bos, yuz) => { const par = (a, b, y0, y1) => { if (b - a < .02) return; const ym = Math.min(1, y1); K(q, B(.16, y1 - y0, b - a), dis, X, (y0 + y1) / 2, (a + b) / 2); for (const s of yuz) { K(q, B(.012, y1 - y0, b - a), oz, X + s * .086, (y0 + y1) / 2, (a + b) / 2); if (y0 < 1 && !r.tugla) K(q, B(.014, ym - y0, b - a), al, X + s * .09, (y0 + ym) / 2, (a + b) / 2); } }; const a = -d / 2, b = d / 2; if (bos === null || bos === undefined) return par(a, b, 0, h); par(a, bos - 1.02, 0, h); par(bos + 1.02, b, 0, h); par(Math.max(a, bos - 1.02), Math.min(b, bos + 1.02), 2.5, h); };
      if (i === 0 || r.y !== undefined || r.sol) yan(-w / 2 - .08, r.solKapi === undefined ? null : r.solKapi, [1]); if (!r.acik && r.kapi !== null && r.kapi !== undefined) { HO.kapilar.push([x + w / 2 + .08, y, r.kapi]); K(q, B(.18, .1, 2.04), kor, w / 2 + .08, -.052, r.kapi); /* eşik */ } else if (r.acik && i < n - 1 && r.y === undefined) K(q, B(.2, .1, d), kor, w / 2 + .08, -.052, 0); /* iki açık bölüm arasındaki döşeme birleşimi */ if (!r.acik) yan(w / 2 + .08, r.kapi, i === n - 1 || r.y !== undefined ? [-1] : [-1, 1]);
      /* arka dış duvar, tavan, döşeme kenarı, saçak */ K(q, B(w + .32, h + .1, .16), dis, 0, h / 2, -d / 2 - .12); K(q, B(w + .32, .22, d + .2), Std(o.tavan || 0xe8e4da, 0, .9), 0, h + .12, -.05); K(q, B(w + .32, .34, .16), kor, 0, h + .14, d / 2 + .1); K(q, B(w + .32, .12, .3), dis, 0, -.055, d / 2 + .12); for (const s of [-1, 1]) K(q, B(.3, h, .3), kor, s * (w / 2 + .08), h / 2, d / 2 + .06);
      if (o.saclik === 'mazgal') for (let a = -w / 2 + .5; a < w / 2; a += 1.1) K(q, B(.6, .55, .4), dis, a, h + .5, d / 2 + .02); if (o.saclik === 'kar') { const c = K(q, B(w + .5, .24, d + .5), Std(0xf6fbff, 0, .8), 0, h + .32, 0); c.castShadow = false; } });
    /* müze, saray gibi yapıların cephesi: önde sütunlar, üstte üçgen alınlık, basamaklar */ if (o.sutun) { const L = o.odalar, a = L[0], b = L[n - 1], x0 = a.x - a.w / 2, x1 = b.x + b.w / 2, X = (x0 + x1) / 2, Z = a.d / 2 + .1, h = a.h; for (let i = 0; i <= n; i++) { const x = i ? L[i - 1].x + L[i - 1].w / 2 + .08 : x0 - .08; K(D, S(.2, .25, h - .3, 20), kor, x, h / 2, Z + .32); for (const y of [.12, h - .1]) K(D, B(.62, .22, .62), kor, x, y, Z + .32); } const s = new T.Shape(); s.moveTo(-6.4, 0); s.lineTo(6.4, 0); s.lineTo(0, 2.1); s.lineTo(-6.4, 0); K(D, new T.ExtrudeGeometry(s, { depth: .4, bevelEnabled: false }), kor, X, h + .3, Z - .1); for (let i = 0; i < 3; i++) K(D, B(x1 - x0 + 1.2 + i * .6, .1, .5), Std(0xcfc7b6, 0, .9), X, -.06 - i * .08, Z + .55 + i * .4); }
    if (o.ad) { const L = o.odalar, a = L[0], b = L[n - 1], X = (a.x - a.w / 2 + b.x + b.w / 2) / 2, Y = Math.max(...L.map(r => (r.y || 0) + r.h)) + .95, Z = a.d / 2 + (o.sutun ? .5 : .1); K(D, B(o.adW || 6, 1.15, .14), MT.koyu(), X, Y, Z); HO.plaket(P, o.ad, (o.adW || 6) - .2, .95, X, Y, Z + .09, o.adRenk || '#ffd98a'); } };
})();
