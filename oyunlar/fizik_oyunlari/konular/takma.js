/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// TAKMA MOTORU (FZ.TAKMA) — laboratuvarda bir şeyi bir yere takma, koyma, bağlama ve çözme hep buradan yönetilir.
//  • Işıklar normalde SÖNÜKTÜR. Malzeme ya da ip BEKLE süresi (1 sn) basılı tutulunca yanar, sürüklerken yanık kalır, el çekilince söner.
//  • Tutulan yerde parlayan KIRMIZI NOKTA belirir.
//  • Takılabileceği BÜTÜN noktalar parlayan YEŞİL HALKA olur; yanında ne olacağı yazar (“Cisim kancaya asılır”).
//  • Konabileceği yerin tamamı hafif saydam, parlayan YEŞİL ALAN olur (masa, ray, çubuk, devre tahtası, platform…).
//  • Kırmızı nokta yeşil halkaya götürülüp bırakılınca takılır; götürülmezse nereye bırakılırsa orada kalır.
// Malzeme türü yalnız `hedef(n, E)` yazar: n şu an bulunduğu yerde bırakılırsa nereye takılacak? → { x, y, z, ad, daire? } ya da null.
// Motor bu soruyu masanın her yeri için kendisi sorar; bütün halkaları ve alanları oradan çıkarır (konu dosyalarında liste tutulmaz).
// hedef sonucu nokta: true → kaç tane olursa olsun ayrı ayrı halka çizilir.
// Tür ayarları: yersiz: true → zemine konmaz (yalnız kendi yuvası vardır) · uclu: true → tutulan noktadan taşınır.
// DOLU NOKTA PASİFTİR (kural): kancada, halkada, olukta, yuvada bir şey varken oraya ikinci bir şey takılmaz; `hedef` dolu noktayı hiç döndürmez, böylece halkası da yanmaz. İp ve kablo da buna uyar.
// SERİ TAKMA: hedef sonucu surer: true ise (ip makaradan geçer) uç halkanın üstünde SERI ms tutulunca takılır ve ip elde kalır; el kaldırılmadan sıradaki noktaya geçilir.
// İp ve kablo ucu: her karede E.ipUcu(kimlik, { p, k, sahip, tur: 'ip' | 'kablo', bagli, ad, hedef(w), cek(w), birak(w), degis() })
(function () {
  const { THREE, V3 } = FZ, YESIL = 0x22e060, BEKLE = 1000, SERI = 650;   // BEKLE: ışıklar kaç ms basılı tutunca yansın
  const css = document.createElement('style'); css.textContent = `
#sb .tkY,#sb .tkK,#sb .tkU{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;display:none}
#sb .tkY i{position:absolute;left:-30px;top:-30px;width:60px;height:60px;border-radius:50%;border:5px solid #22e060;background:rgba(34,224,96,.16);box-shadow:0 0 16px #22e060,inset 0 0 14px #22e060;opacity:.72;animation:tkn .8s infinite alternate}
#sb .tkY.on i{opacity:1;left:-38px;top:-38px;width:76px;height:76px;border-width:7px;background:rgba(34,224,96,.34);box-shadow:0 0 30px 6px #22e060,inset 0 0 18px #22e060}
#sb .tkY b{position:absolute;left:46px;top:-20px;white-space:nowrap;background:rgba(6,60,28,.9);border:2px solid #22e060;border-radius:12px;padding:4px 11px;font:800 17px/1.2 Inter;color:#dcfce7}#sb .tkY.kc i{left:-22px;top:-22px;width:44px;height:44px}#sb .tkY.sol b{left:auto;right:46px}#sb .tkY.on b{left:58px;font-size:20px;background:rgba(6,78,35,.97)}#sb .tkY.yz b{display:none}#sb .tkY.on b{display:block}#sb .tkY.on.sol b{left:auto;right:58px}
#sb .tkK i{position:absolute;left:-23px;top:-23px;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle,#fff 0,#ff8a8a 22%,#ff1f1f 58%,rgba(255,20,20,.55) 100%);box-shadow:0 0 26px 8px rgba(255,40,40,.85),0 0 0 4px rgba(255,255,255,.55);animation:tkn .55s infinite alternate}
#sb .tkU{pointer-events:auto;left:-29px;top:-29px;width:58px;height:58px;border-radius:50%;touch-action:none;cursor:grab}
@keyframes tkn{to{transform:scale(1.15)}}`; document.head.appendChild(css);
  // Kenarı parlayan yarı saydam alan dokusu (dikdörtgen ve daire)
  const doku = {}; const alanDoku = daire => { if (doku[daire]) return doku[daire]; const c = document.createElement('canvas'); c.width = c.height = 256; const k = c.getContext('2d'), yol = (o, r) => { k.beginPath(); if (daire) k.arc(128, 128, 128 - o, 0, 7); else k.roundRect(o, o, 256 - 2 * o, 256 - 2 * o, r); }; yol(4, 20); k.fillStyle = 'rgba(255,255,255,.34)'; k.fill(); for (let i = 0; i < 9; i++) { yol(5 + i * 2.4, 20); k.strokeStyle = `rgba(255,255,255,${(.95 * Math.pow(1 - i / 9, 1.7)).toFixed(3)})`; k.lineWidth = 3; k.stroke(); } const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return doku[daire] = t; };
  const kare_ = new THREE.PlaneGeometry(1, 1), isin = new THREE.Raycaster(); isin.camera = new THREE.PerspectiveCamera();

  /** Bir laboratuvar masası için takma yöneticisi. o: { kok, E, W, dik, SN, nokta, ekran, px, ses, dokun(n), birak(n,q) } */
  function kur(o) {
    const { kok, E, W, dik, SN, nokta, ekran, px, ses } = o, G = new THREE.Group(), UC = new Map(); E.g.add(G);
    let H = [], secili = null, aday = null, yuzey = null;   // aday: basılı tutulan { n | u, p, t, yanik }
     const el = s => { const e = document.createElement('div'); e.className = s; kok.prepend(e); return e; };
    const K = el('tkK'); K.innerHTML = '<i></i>'; const kNokta = p => { K.style.display = p ? 'block' : 'none'; if (p) K.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; };
    const HL = el('tkY on'); HL.innerHTML = '<i></i><b></b>';
    const koy = (e, h) => { const p = ekran(V3(h.x, h.y || 0, h.z || 0)); e.style.display = 'block'; e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; e.classList.toggle('sol', p.x > 1180); const b = e.lastChild; if (b._y !== h.ad) b.textContent = b._y = h.ad; return p; };
    const sondur = () => { H.forEach(h => h.e.remove()); H = []; secili = null; HL.style.display = 'none'; kNokta(null); G.children.slice().forEach(m => { m.material.dispose(); G.remove(m); }); }, temizle = () => { sondur(); aday = null; };

    // ---------- yeşil alanlar ----------
    const alan = (gen, boy, yer, don, daire, ust) => { const m = new THREE.Mesh(kare_, new THREE.MeshBasicMaterial({ map: alanDoku(daire ? 1 : 0), color: YESIL, transparent: true, opacity: .5, depthWrite: false, depthTest: !ust, side: THREE.DoubleSide, toneMapped: false })); m.scale.set(gen, boy, 1); m.position.copy(yer); if (don) don(m); m.renderOrder = 4; m.castShadow = m.receiveShadow = false; m.userData.alan = 1; G.add(m); };
    const yatir = m => { m.rotation.x = -Math.PI / 2; };
    /** Üstten bakılan masada zeminin gerçek yüksekliği (kâğıt, su, hava masası…) bir kez ölçülür */
    const zeminY = () => { if (W.zeminY != null) return W.zeminY; if (yuzey != null) return yuzey; if (dik) return yuzey = 0; const L = [], Z = E.o.g; for (const a of [.12, .5, .88]) for (const b of [.12, .5, .88]) { isin.set(V3(SN[0] + (SN[1] - SN[0]) * a, 20, SN[2] + (SN[3] - SN[2]) * b), V3(0, -1, 0)); const v = isin.intersectObject(Z, true).find(q => { for (let m = q.object; m; m = m.parent) if (!m.visible || m.userData.alan || E.N.some(n => n.g === m)) return false; return q.object.isMesh && !q.object.isInstancedMesh && !q.object.material.transparent; }); if (v) L.push(v.point.y); } L.sort((a, b) => a - b); yuzey = L.length ? Math.max(0, Math.min(2, L[L.length >> 1])) : 0; return yuzey; };

    // ---------- bütün takılma yerlerini bul: masa taranır, her noktada “buraya bırakılsa ne olur?” sorulur ----------
    function tara(f, pay = 0) {
      const A = new Map(), a0 = SN[0] - pay, a1 = SN[1] + pay, b0 = SN[2] - (dik ? 0 : pay), b1 = SN[3] + pay, adim = Math.min(.4, (b1 - b0) / 8);
      for (let x = a0; x <= a1 + 1e-6; x += .36) for (let b = b0; b <= b1 + 1e-6; b += adim) { const h = f(x, b); if (!h) continue; const ad = h.ad.replace(/\s*\(.*\)$/, ''), k = [h.x, h.y || 0, h.z || 0].map(q => Math.round(q / .3)).join(), u = Math.hypot(h.x - x, (dik ? h.y || 0 : h.z || 0) - b); let M = A.get(ad); if (!M) A.set(ad, M = new Map()); const e = M.get(k); if (!e || u < e.u) M.set(k, { u, s: [x, b], h: Object.assign({}, h, { ad }) }); }
      let kacta = 0; A.forEach(M => { const h0 = [...M.values()][0].h; if ((M.size <= 6 || h0.nokta) && !h0.daire) kacta += M.size; });
      A.forEach(M => { const L = [...M.values()], d = L[0].h.daire;
        if (d) return alan(d.r * 2, d.r * 2, V3(d.x || 0, (L[0].h.y || 0) + .03, d.z || 0), yatir, 1, 1);
        if (L.length > 6 && !L[0].h.nokta) { const e = k => L.map(q => q.h[k] || 0), mn = k => Math.min(...e(k)), mx = k => Math.max(...e(k)), x0 = mn('x'), x1 = mx('x');
          if (!dik) return alan(x1 - x0 + .7, mx('z') - mn('z') + .7, V3((x0 + x1) / 2, mx('y') + .03, (mn('z') + mx('z')) / 2), yatir, 0, 1);
          // düşey düzlem: noktalar bir doğru üzerindeyse (ray, çubuk) eğik şerit, değilse dikdörtgen
          L.sort((p, q) => p.h.x - q.h.x); const P = L[0].h, Q = L[L.length - 1].h, eg = Math.atan2(Q.y - P.y, Q.x - P.x), dogru = L.every(q => Math.abs((q.h.x - P.x) * Math.sin(eg) - (q.h.y - P.y) * Math.cos(eg)) < .35); return dogru ? alan(Math.hypot(Q.x - P.x, Q.y - P.y) + .7, .7, V3((P.x + Q.x) / 2, (P.y + Q.y) / 2, .5), m => { m.rotation.z = eg; }, 0, 1) : alan(x1 - x0 + .7, mx('y') - mn('y') + .7, V3((x0 + x1) / 2, (mn('y') + mx('y')) / 2, .4), null, 0, 1); }
        L.sort((p, q) => p.h.x - q.h.x).forEach((q, i) => { const e = el('tkY' + (kacta > 5 ? ' kc' : '') + (kacta > 2 && i < L.length - 1 ? ' yz' : ''));   // aynı yazı üst üste binmesin: çok halka varsa her tür için bir kez yazılır; üstüne gelinen halka her zaman yazar
          e.innerHTML = '<i></i><b></b>'; const a = koy(e, q.h), yz = !e.classList.contains('yz'), ce = yz && H.find(k => k.a && Math.abs(k.a.x - a.x) < 270 && Math.abs(k.a.y + k.dy - a.y) < 34), dy = ce ? ce.a.y + ce.dy - 38 - a.y : 0; if (dy) e.lastChild.style.marginTop = dy + 'px'; H.push({ e, h: q.h, s: q.s, a: yz ? a : null, dy }); }); });
    }
    const hedefN = (n, x, b) => { n.x = x; if (dik) n.y = b; else n.z = b; return n.T.hedef(n, E); };
    /** Malzemenin bütün yerlerini göster */
    function goster(n) { sondur(); if (!n || n.T.sabit) return; const y = [n.x, n.y, n.z, n.dik]; if (n.T.hedef) try { tara((x, b) => hedefN(n, x, b)); } finally { [n.x, n.y, n.z, n.dik] = y; }
      if (!n.T.yersiz && !(n.T.tak && !n.T.serbest) && !W.yersiz) { const g = SN[1] - SN[0] + .8; if (dik) alan(g, 2.5, V3((SN[0] + SN[1]) / 2, .03, .15), yatir); else alan(g, SN[3] - SN[2] + .8, V3((SN[0] + SN[1]) / 2, zeminY() + .035, (SN[2] + SN[3]) / 2), yatir); } }
    /** Basıldı: süre işlemeye başlar (t: basılma anı) */
    const bas = (n, e, t = performance.now()) => { temizle(); if (!n.T.sabit) aday = { n, p: px(e), t }; };
    /** Süre dolunca kırmızı ve yeşil ışıklar birlikte yanar */
    const yak = () => { aday.yanik = true; if (aday.u) { sondur(); aday.u.tara(); } else goster(aday.n); kNokta(aday.p); };
    const yakin = p => { let en = 70, r = null; H.forEach(h => { const a = ekran(V3(h.h.x, h.h.y || 0, h.h.z || 0)), m = Math.hypot(a.x - p.x, a.y - p.y); if (m < en) { en = m; r = h; } }); return r; };
    const sec = (r, h) => { secili = r; const g = r ? r.h : h; if (!g) { HL.style.display = 'none'; return; } HL._h = g; koy(HL, g); };
    /** Sürüklerken: kırmızı nokta parmağı izler; üstüne gelinen ya da yaklaşılan halka parlar */
    function sur(n, q) { const p = px(q); if (!aday || aday.n !== n) aday = { n, t: performance.now() }; aday.p = p; if (!aday.yanik) return; kNokta(p); sec(yakin(p), n.T.hedef ? n.T.hedef(n, E) : null); }
    /** Bırakınca: kırmızı nokta bir halkanın üstündeyse malzeme oraya takılır */
    function birak(n) { if (secili) { n.x = secili.s[0]; if (dik) n.y = secili.s[1]; else n.z = secili.s[1]; } temizle(); }

    // ---------- ip ve kablo uçları ----------
    E.ipUcu = (id, a) => { let u = UC.get(id); if (!u) { const e = el('tkU'); u = { e, id }; UC.set(id, u); e.onpointerdown = q => ucTut(q, u); } Object.assign(u, a); u.kare = E.kare; };
    function ucTut(e, u) { e.stopPropagation(); e.preventDefault(); const id = e.pointerId, x0 = e.clientX, y0 = e.clientY, sz = u.p.z, sy = u.p.y; let bas = false; o.kapatPencere(); temizle();
      const yer = q => { const w = nokta(q, dik, dik ? sz : sy); if (w) { w.x = Math.max(SN[0] - 1, Math.min(SN[1] + 1, w.x)); if (dik) w.y = Math.max(.05, w.y); else w.y = sy; } return w; };
      u.tara = () => tara((x, b) => u.hedef(dik ? V3(x, b, sz) : V3(x, sy, b)), 1.2); const ad = aday = { u, p: px(e), t: performance.now() };
      const g = q => { if (q.pointerId !== id) return; if (!bas && Math.hypot(q.clientX - x0, q.clientY - y0) < 9) return; bas = true; const w = yer(q); if (!w) return; u.tut = true; ad.w = w; u.cek(w, ad.yanik); const p = ad.p = px(q); if (!ad.yanik) return; kNokta(p); sec(yakin(p)); };
      /* seri takma: uç bir makaranın üstünde bekletildi → ip geçer, uç elde kalır, sıradaki boş noktalar yanar */
      ad.seri = () => { const r = secili; if (!bas || !ad.yanik || !r || !r.h.surer) { ad.sr = null; return; } if (ad.sr !== r) { ad.sr = r; ad.st = performance.now(); return; } if (performance.now() - ad.st < SERI) return; ad.sr = null; u.birak(dik ? V3(r.s[0], r.s[1], sz) : V3(r.s[0], sy, r.s[1])); ses('snap'); E.olay('baglandi'); if (ad.w) u.cek(ad.w, true); sondur(); u.tara(); kNokta(ad.p); sec(yakin(ad.p)); };
      const b = q => { if (q.pointerId !== id) return; removeEventListener('pointermove', g); removeEventListener('pointerup', b); removeEventListener('pointercancel', b); const r = secili, yn = ad.yanik; temizle(); u.tut = false; if (!bas) { if (u.sahip && !yn) o.dokun(u.sahip); return; }
        // ışıklar yanıkken halkanın dışında bırakılan uç boşta kalır; hızlı çekilip bırakılırsa en yakın yere bağlanır
        const w = r ? (dik ? V3(r.s[0], r.s[1], sz) : V3(r.s[0], sy, r.s[1])) : yn ? V3(999, 999, 999) : yer(q) || u.p.clone(), h = r || !yn && u.hedef(w); u.birak(w); ses(h ? 'snap' : 'whoosh'); E.olay(h ? 'baglandi' : 'cozuldu'); };
      addEventListener('pointermove', g); addEventListener('pointerup', b); addEventListener('pointercancel', b); }
    /** İpin kendisine de basılabilir: ekrandaki ip doğrusuna yakınlık */
    const ipBul = p => { let en = 17, r = null; UC.forEach(u => { if (!u.k) return; const A = ekran(u.p), B = ekran(u.k), l = (B.x - A.x) ** 2 + (B.y - A.y) ** 2 || 1, t = ((p.x - A.x) * (B.x - A.x) + (p.y - A.y) * (B.y - A.y)) / l; if (t < 0 || t > .93) return; const m = Math.hypot(p.x - A.x - t * (B.x - A.x), p.y - A.y - t * (B.y - A.y)); if (m < en) { en = m; r = u; } }); return r; };
    /** Masaya basıldı: ipin üstüyse ipi tut (true döner) */
    function ipBas(e, n) { const u = ipBul(px(e)); if (!u || n && n !== u.sahip && !n.T.sabit && !(n.T.oncelik > 1)) return false; ucTut(e, u); return true; }
    const uclari = n => [...UC.values()].filter(u => u.sahip === n);

    /** Her karede: halkalar kamerayla birlikte yer değiştirir, alanlar hafifçe nabız atar */
    function kare() { UC.forEach((u, id) => { if (u.kare !== E.kare && !u.tut || u.sahip && !E.N.includes(u.sahip)) { u.e.remove(); UC.delete(id); return; } const a = ekran(u.p); u.e.style.display = 'block'; u.e.classList.toggle('coz', !u.bagli); u.e.style.transform = `translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px)`; });
      if (aday && !aday.yanik && performance.now() - aday.t > BEKLE) yak(); if (aday && aday.seri) aday.seri(); if (!H.length && !G.children.length) return; H.forEach(h => { koy(h.e, h.h); h.e.style.visibility = h === secili ? 'hidden' : ''; }); if (HL.style.display === 'block') koy(HL, HL._h); const f = .42 + .16 * Math.sin(performance.now() / 260); G.children.forEach(m => { m.material.opacity = f; }); }
    const kapat = () => { temizle(); E.g.remove(G); UC.clear(); };
    return { kapat, bas, BEKLE, yanik: () => !!(aday && aday.yanik), goster, sur, birak, temizle, ipBas, uclari, kare, G, UC, halkalar: () => H }; }
  FZ.TAKMA = { kur };
})();
