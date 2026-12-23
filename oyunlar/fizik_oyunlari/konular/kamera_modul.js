// ===================================================================
// 🎥 KAMERA MODÜLÜ (FZ.KAMERAMODUL) — takılıp çıkarılan 1. şahıs ve 3. şahıs kamerası
// ===================================================================
// Laboratuvar masasına iki malzeme ekler: kam1 (1. şahıs) ve kam3 (3. şahıs). Kamera SAYILIDIR: masada yalnız bir tane bulunur.
// Biri masadayken öbürü (ya da ikincisi) dolaptan alınamaz; önce masadaki çıkarılır. Takılan kamera, kamera seçicide (◀ ad ▶) ayrı bir kamera olarak görünür.
// Görünüşün kendisi grafik.js içindeki GRAFIK.KAMERA'dadır; burada yalnız malzeme, takma ve çıkarma vardır.
// Kullanım:  FZ.KAMERAMODUL.ekle(TUR, {
//   yerler(E)        → [{ on, x, y, z, x0, x1, dz, ad }]  kameranın takılabileceği taşıyıcılar (on: taşıyıcı malzeme; x0–x1, dz: bırakma alanı)
//   sahip(E, on)     → on ya da yerine geçen taşıyıcı (tren uzayınca kamera en öndeki vagona geçer)
//   nokta: { kam1: [x, z], kam3: [x, z] }  taşıyıcı üzerinde takılacağı yer (yükseklik yüzeyden bulunur)
//   yer(E)           → [x, z]  boş yer      yolda(E, on) → true ise dokunulmaz      y(n) → sürüklerken ve yerdeyken yükseklik      tutY })
// FZ.KAMERAMODUL.takili(E) → takılı kamera malzemesi (n.on taşıyıcı, n.kisi 1 | 3) ya da null;  .kare(E, gizli) her karede çağrılır;  .dusur(E, on) taşıyıcı kalkınca
(function () {
  const FZ = window.FZ, THREE = window.THREE || FZ.THREE, V3 = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
  const AD = { kam1: '1. şahıs kamerası', kam3: '3. şahıs kamerası' }, bul = E => E.N.find(n => AD[n.tip]) || null, takili = E => { const n = bul(E); return n && n.on && E.N.includes(n.on) ? n : null; };
  const M = (c, r = .5, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), koy = (g, ge, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(ge, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  // Aksiyon kamerası: boru kelepçesi, mafsal, gri gövde, öne çıkan kare mercek, kırmızı kayıt ışığı. Mercek +x yönüne bakar
  function kur1(g) { const siy = M(0x17191d, .45), gri = M(0x4b5563, .6), met = M(0xb8bec6, .3, .85);
    koy(g, new THREE.CylinderGeometry(.085, .095, .035, 24), siy, 0, .018, 0); const k = koy(g, new THREE.TorusGeometry(.05, .016, 8, 20), siy, 0, .07, 0); k.rotation.y = PI / 2; [-.022, 0, .022].forEach(z => koy(g, new THREE.BoxGeometry(.045, .08, .012), siy, 0, .135, z)); const v = koy(g, new THREE.CylinderGeometry(.016, .016, .1, 10), met, 0, .15, 0); v.rotation.x = PI / 2;
    koy(g, new THREE.BoxGeometry(.13, .2, .29), gri, 0, .275, 0); koy(g, new THREE.BoxGeometry(.14, .18, .27), siy, 0, .275, 0); koy(g, new THREE.BoxGeometry(.05, .125, .125), siy, .085, .3, .062); const c = koy(g, new THREE.CylinderGeometry(.05, .05, .012, 24), met, .112, .3, .062); c.rotation.z = PI / 2; const ln = koy(g, new THREE.SphereGeometry(.05, 20, 10, 0, PI * 2, 0, .9), M(0x1b2a55, .04, .6), .085, .3, .062); ln.rotation.z = -PI / 2;
    koy(g, new THREE.BoxGeometry(.006, .07, .085), M(0x0f172a, .1, .3), .072, .295, -.065); koy(g, new THREE.CylinderGeometry(.02, .02, .014, 14), M(0xdc2626, .4), 0, .38, -.08); const is = new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff0000, emissiveIntensity: 1.4 }); koy(g, new THREE.SphereGeometry(.011, 10, 8), is, .073, .35, -.11); koy(g, new THREE.BoxGeometry(.006, .14, .2), M(0x1e3a5f, .1, .3), -.072, .275, 0); }
  // Takip kamerası: vantuzlu ayak, arkaya yatık karbon kol, ucunda iki mercekli ince 360° kamera
  function kur3(g) { const siy = M(0x17191d, .45), kar = M(0x2b2f36, .35, .3), met = M(0xb8bec6, .3, .85);
    koy(g, new THREE.CylinderGeometry(.075, .14, .06, 28), siy, 0, .03, 0); koy(g, new THREE.CylinderGeometry(.045, .045, .05, 18), met, 0, .085, 0); koy(g, new THREE.SphereGeometry(.045, 16, 12), siy, 0, .125, 0);
    const a = new THREE.Group(); a.position.set(0, .125, 0); a.rotation.z = .38; g.add(a); koy(a, new THREE.CylinderGeometry(.022, .026, .5, 14), kar, 0, .25, 0); koy(a, new THREE.CylinderGeometry(.03, .03, .05, 14), met, 0, .5, 0); koy(a, new THREE.CylinderGeometry(.016, .018, .42, 14), kar, 0, .72, 0);
    const b = new THREE.Group(); b.position.set(0, .93, 0); b.rotation.z = -.38; a.add(b); koy(b, new THREE.BoxGeometry(.085, .3, .13), siy, 0, .13, 0); [1, -1].forEach(s => { const c = koy(b, new THREE.CylinderGeometry(.055, .055, .012, 24), met, .044 * s, .205, 0); c.rotation.z = PI / 2; const l = koy(b, new THREE.SphereGeometry(.052, 20, 10, 0, PI * 2, 0, 1.35), M(0x1b2a55, .04, .6), .036 * s, .205, 0); l.rotation.z = -s * PI / 2; }); koy(b, new THREE.BoxGeometry(.006, .09, .07), M(0x1e3a5f, .1, .3), .045, .07, 0); koy(b, new THREE.SphereGeometry(.01, 10, 8), new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff0000, emissiveIntensity: 1.4 }), .045, .008, 0); }

  FZ.KAMERAMODUL = { AD, bul, takili,
    ekle(TUR, D) {
      const hedef = (n, E) => { let en = 1e9, r = null; D.yerler(E).forEach(h => { if (n.x < h.x0 || n.x > h.x1 || Math.abs(n.z - h.z) > h.dz) return; const d = Math.abs(n.x - h.x); if (d < en) { en = d; r = h; } }); return r ? Object.assign({ nokta: true }, r) : null; };
      const yere = (n, E) => { n.on = null; const y = D.yer(E); n.x = y[0]; n.z = y[1]; n.y = D.y(n); n.g.quaternion.identity(); E.yerlestir(n); };
      const tur = (tip, kisi, kur, h) => ({ ad: () => AD[tip], kamera: kisi, r: .45, h, tutY: D.tutY, bak: [.8, .35, 1], kur(g, p, n) { kur(g); if (n) n.kisi = kisi; },
        // sayılı malzeme: dolap kartında kalan adet yazar, masada kamera varken alınamaz
        adet: E => bul(E) ? 0 : 1, engel: E => { const v = bul(E); return !v ? '' : `Kamera <b>1 tanedir</b> ve şu an masada <b>${AD[v.tip]}</b> var. Önce onu ${v.on ? 'trenden çıkarıp ' : ''}dolaba geri atın.`; },
        hedef, yer: E => { const L = D.yerler(E); return L.length === 1 ? [L[0].x, L[0].z] : D.yer(E); }, koy(n) { n.kisi = kisi; n.y = D.y(n); },
        al(n) { n.on = null; n.g.quaternion.identity(); n.g.rotation.set(0, 0, 0); }, surukle(n) { n.y = D.y(n); },
        birak(n, E) { const k = hedef(n, E); if (!k) { n.on = null; if (D.carp(n)) { yere(n, E); E.mesaj('Kamera duran bir trene takılır. Bakım alanına bırakıldı.'); } else n.y = D.y(n); return; } n.on = k.on; n.yk = null; E.olay('kameraTak'); E.mesaj(`<b>${AD[tip]}</b> takıldı. Alttaki <b>◀ ▶</b> oklarıyla <b>${kisi}. Şahıs</b> kamerasını seçin.`, 'y'); KM.kare(E, false); },
        isabet(n, p, E) { if (n.on && D.yolda(E, n.on)) return null; const Z = FZ.TEZGAH, a = Z.ekran(n.g.localToWorld(V3(0, h * .55, 0))), b = Z.ekran(n.g.localToWorld(V3(0, h, 0))), r = Math.max(30, Math.hypot(a.x - b.x, a.y - b.y) * 1.25), d = Math.hypot(p.x - a.x, p.y - a.y) / r; return d < 1 ? d * .3 : null; },
        dugme: (n, E) => n.on ? [['⏏ Kamerayı çıkar', () => { yere(n, E); E.olay('kameraCikar'); E.mesaj('Kamera çıkarıldı. Başka trene takabilir ya da dolaba geri atabilirsiniz.', 'y'); return 0; }]] : [],
        bilgi: n => n.on ? 'Trene takılı. Alttaki <b>◀ ▶</b> oklarıyla açılır.' : 'Trene takılı değil. İzlemek istediğiniz trenin üstüne sürükleyin.',
        yazi: n => n.on || n.tut ? '' : AD[tip] });
      TUR.kam1 = tur('kam1', 1, kur1, .4); TUR.kam3 = tur('kam3', 3, kur3, 1.2);
      /** Takılı kamerayı taşıyıcısıyla birlikte yürütür; gizli: o kameradan bakılırken modeli görünmez */
      const KM = FZ.KAMERAMODUL, RC = new THREE.Raycaster(); D.kare = (E, gizli) => { const n = bul(E); if (!n) return; if (n.on && !E.N.includes(n.on)) { yere(n, E); } if (!n.on || n.tut) { if (!n.tut) n.g.visible = true; return; }
        const on = D.sahip(E, n.on); if (on !== n.on) { n.on = on; n.yk = null; } const g = on.g, [x, z] = D.nokta[n.tip]; g.updateMatrixWorld(true);
        if (n.yk == null) { const m = g.matrixWorld, ust = V3(x, 3, z).applyMatrix4(m), as = V3(0, -1, 0).transformDirection(m); RC.set(ust, as); const c = RC.intersectObject(g, true).find(q => q.object.visible); n.yk = c ? 3 - c.distance : .5; }
        const p = V3(x, n.yk, z).applyMatrix4(g.matrixWorld); n.g.position.copy(p); n.g.quaternion.copy(g.quaternion); n.x = p.x; n.y = p.y; n.z = p.z; n.g.visible = !gizli; };
      D.dusur = (E, on, yeni) => { const n = bul(E); if (!n || n.on !== on) return; if (yeni) { n.on = yeni; n.yk = null; } else yere(n, E); };
      FZ.KAMERAMODUL.kare = (E, gizli) => { const d = E.W.kameraModul; if (d) d.kare(E, gizli); }; FZ.KAMERAMODUL.dusur = (E, on, yeni) => { const d = E.W.kameraModul; if (d) d.dusur(E, on, yeni); };
      return D; } };
})();
