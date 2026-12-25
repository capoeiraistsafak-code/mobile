/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// TENEKE MOTORU — laboratuvarda “Teneke göstersin” tuşuna basılınca robot Teneke gelir, deneyi bir kez kendisi yapar ve adım adım (yalnız yazıyla) anlatır.
// Öğrencinin masası kenara alınır (serbest.js gosteriAc), gösteri boş bir masada yapılır; bitince öğrencinin masası, defteri ve föyü olduğu gibi geri gelir. Yıldız ve föy işareti verilmez.
// Gösteri, öğrencinin yaptığı işlemlerin aynısını yapar: dolaptaki karttan alır, yeşil halkaya bırakır, ayar penceresini açıp kaydırır, düğmeye basar, ÖLÇ der. Ayrı canlandırma yoktur; ölçülen değerler gerçek hesaptır.
// Teneke malzemeyi eliyle taşır: uzayan hortum kolu dolaptaki yuvaya girer, malzemeyi üçlü çengeliyle tutar, götürür, yerine bırakır (_kol). Dolabın o yuvası o sırada açılır (yuvaAc).
// Deneylerin adımları: teneke_mek.js, teneke_elk.js, teneke_set.js →  FZ.TENEKE.ekle('M1', [['Ne yapıyoruz?', async t => {…}], …])
// Adım yazarken (hepsi beklenir: await …):
//   t.al(tür, {ayar}, x, y)  dolaptan alır, (x, y) yerine bırakır; yer verilmezse kendi yuvasına, yoksa boş yere. Dönen değer parçadır
//   t.tut(parça, x, y)       masadaki parçayı tutup götürür (yol: [[x, y], …])   · t.ayar(parça, 'F', 5) ayarı kaydırır ya da seçer
//   t.bas('Başlat')          alttaki düğme · t.dg(parça, 'Dara') parçanın penceresindeki düğme · t.dokun(parça) parçaya dokunur · t.uc(parça, sıra, x, y) ip ucunu götürür
//   t.sar(sn) uzun beklemeyi hızla ileri sarar (hesap aynı adımla sürer)
//   t.olc()  ÖLÇ · t.bekle(sn) · t.kadar(E => koşul, enÇokSn) · t.sil(parça) dolaba geri koyar · t.n(tür, sıra) masadaki parça
// Kural: gösteride yalnız 1-2 örnek ölçüm alınır, kalanı öğrenciye bırakılır; anlatım cevabı söylemez; bilinmeyen (X) malzeme gösteride kullanılmaz.
(function () {
  const { THREE, V3 } = FZ, Z = FZ.TEZGAH, SB = FZ.SERBEST, { ekran, ses } = Z, DUR = { dur: 1 }, sm = u => u * u * (3 - 2 * u), duz = h => String(h).replace(/<[^>]+>/g, '');
  const css = document.createElement('style'); css.textContent = `
#tgK{position:absolute;left:24px;bottom:112px;width:470px;z-index:5;display:flex;flex-direction:column;background:linear-gradient(180deg,rgba(28,34,48,.97),rgba(14,18,27,.97));border:4px solid #f59e0b;border-radius:24px;padding:26px 18px 14px;box-shadow:0 14px 34px rgba(0,0,0,.5)}
#tgK .kim{position:absolute;left:20px;top:-24px;background:#f59e0b;color:#10141d;border-radius:14px;padding:5px 18px;font:900 23px Inter}#tgK .no{position:absolute;right:20px;top:-22px;background:#1f2937;border:3px solid #f59e0b;color:#fde68a;border-radius:14px;padding:3px 14px;font:900 19px Inter}
#tgB{position:absolute;left:30px;top:142px;width:560px;z-index:6;background:#fffdf5;border:5px solid #1b1f27;border-radius:46px;padding:18px 30px 20px;box-shadow:0 10px 26px rgba(0,0,0,.4);animation:tgB .28s ease-out;pointer-events:none}@keyframes tgB{from{transform:scale(.6);opacity:0}}#tgB:before,#tgB:after{content:'';position:absolute;left:196px;top:100%;border:solid transparent;border-width:46px 40px 0 6px;border-top-color:#1b1f27}#tgB:after{left:202px;margin-top:-3px;border-width:34px 28px 0 5px;border-top-color:#fffdf5}
#tgB .soz{font:700 25px/1.34 Inter;color:#1b1f27}#tgB .soz b{color:#b45309}#tgB .soz.kc{font-size:22px}#tgB .soz i{font-style:normal;opacity:0}#tgB .soz i.a{opacity:1}
#tgK .df{margin-top:9px;background:#f7f1dd;color:#1f2937;border-radius:12px;padding:6px 12px;font:800 18px/1.42 Inter;max-height:142px;overflow:hidden}#tgK .df:empty{display:none}#tgK .df i{font-style:normal;color:#b45309;margin-right:6px}#tgK .df p{margin:0;border-top:1px solid #d6c9a4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tgK .df p:first-child{border:0}
#tgK .cz{height:9px;border-radius:5px;background:#334155;margin:11px 0 10px;overflow:hidden}#tgK .cz u{display:block;height:100%;width:0;background:#f59e0b}
#tgK .tus{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#tgK button{height:56px;border-radius:14px;background:#3a4150;border:2px solid #64748b;color:#fff;font:900 20px Inter;padding:0 6px;white-space:nowrap}#tgK button.ana{background:#22c55e;border-color:#86efac;color:#06230f}#tgK button.kpt{background:#b91c1c;border-color:#f87171}#tgK .hz{display:grid;grid-template-columns:56px 1fr 56px;align-items:center;text-align:center;background:#1f2937;border:2px solid #64748b;border-radius:14px;height:56px;font:900 19px Inter;color:#fde68a;grid-column:span 2}#tgK .hz button{height:52px;border:0;background:none;color:#fde68a;font-size:24px}
#tgK.bit .tus{grid-template-columns:1fr 1fr}#tgK button:disabled{opacity:.4}
#sb.gos #sbR{overflow:visible}#tgS{position:absolute;left:50%;top:150px;transform:translateX(-50%);z-index:6;background:#1f2937;border:3px solid #f59e0b;color:#fde68a;border-radius:16px;padding:8px 22px;font:900 24px Inter}
.tgV{outline:6px solid #22e060!important;outline-offset:3px;box-shadow:0 0 28px 8px rgba(34,224,96,.75)!important;z-index:8}`; document.head.appendChild(css);

  class TenekeMotoru extends Motor {
    constructor() { super('teneke', 'laboratuvarda deneyin yapılışını gösterir'); this.AN = new Map(); this.G = null; this.robot = null;
      this.YUZ = { bak: [1, .12, .3], kur: g => { const a = FZ.HK.teneke(g); a.position.y = -.2; } }; }
    /** Gösteri ekler; birden çok deney aynı adımları kullanabilir: 'KB4 KB5' */
    ekle(kod, adimlar) { kod.split(' ').forEach(k => this.AN.set(k, adimlar)); }
    var(kod) { return this.AN.has(kod); }
    sahneOnce() { if (this.G) this.kapat(true); }
    rapor() { return { gosteri: this.AN.size, acik: !!this.G }; }

    // ---------- açma, adım yürütme, kapatma ----------
    basla(ilk = 0) { const a0 = SB.acik(); if (!a0 || !this.var(a0.D.kod)) return; if (this.G) this.G.iptal = true;
      const A = SB.gosteriAc(), G = this.G = { A, E: A.E, L: this.AN.get(A.D.kod), i: -1, atla: false, bitti: false, bek: [], t: 0, gel: this.robot && this.robot.visible ? 1 : 0, dk: performance.now() };
      A.kapaninca = () => { if (this.G === G) this._bitir(); };
      const k = G.k = document.createElement('div'); k.id = 'tgK'; k.innerHTML = '<div class="kim">Teneke</div><div class="no"></div><div class="df"></div><div class="cz"><u></u></div><div class="tus"></div>'; A.kok.appendChild(k); const bl = G.bl = document.createElement('div'); bl.id = 'tgB'; bl.innerHTML = '<div class="soz"></div>'; A.kok.appendChild(bl); G.soz = bl.querySelector('.soz'); G.df = k.querySelector('.df'); G.cz = k.querySelector('.cz u'); G.no = k.querySelector('.no'); this._tuslar(G); this._robotKur(); G.hedefAdim = ilk; this._yurut(G, ilk).catch(e => { if (e !== DUR) { console.error('Teneke ' + A.D.kod + ' adım ' + (G.i + 1) + ': ' + (e && e.message)); if (this.G === G) this._son(G); } }); }
    async _yurut(G, ilk) { const t = this._arac(G); G.atla = ilk > 0;
      if (!ilk) { this._yaz(G, `Merhaba, ben Teneke! <b>${G.A.D.ad.replace(/^SET: /, '')}</b> deneyini önce ben yapayım. Siz izleyin, sonra sıra sizde.`, 0); await this._oku(G, .9); }
      for (let i = 0; i < G.L.length; i++) { const [m, f] = G.L[i]; G.i = i; G.atla = i < ilk; G.okBas = G.t; this._yaz(G, typeof m === 'function' ? m(G.E) : m, i + 1); this._tuslar(G); await t.bekle(.7); if (f) await f(t, G.E); t.temiz(); G.E.N.forEach(n => { n.tut = false; }); if (i < ilk) continue; await this._oku(G, 1); }
      this._son(G); }
    /** Yazı okununcaya kadar bekler (tuşla geçilebilir) */
    async _oku(G, k) { const sure = k * (1.6 + duz(G.soz.innerHTML).length / 17); G.atla = false; G.oku = true; while (G.t - (G.okBas || 0) < sure && !G.gec) { G.cz.style.width = Math.min(100, (G.t - (G.okBas || 0)) / sure * 100) + '%'; await this._kare(G); } G.oku = G.gec = false; G.cz.style.width = '0'; }
    _son(G) { G.bitti = true; G.i = G.L.length; this._yaz(G, 'Deney böyle yapılır. Şimdi <b>sıra sizde!</b> Masanız, bıraktığınız gibi duruyor. Kendi ölçümlerinizi alın; bilinmeyeni siz bulun.', G.L.length); if (this.robot) this.robot.sevinc = 1.4; G.df.innerHTML = ''; ses('win'); this._tuslar(G); }
    kapat(sahne) { const G = this.G; if (!G) return; this._bitir(); if (!sahne) SB.gosteriKapat(); }
    _bitir() { const G = this.G; if (!G) return; G.iptal = true; YAZISES.bitir('teneke'); G.bek.splice(0).forEach(r => r()); this.G = null; if (this.robot) this.robot.visible = this.koruk.visible = this.elG.visible = false; if (G.k) { G.k.remove(); G.bl.remove(); } }
    _yaz(G, m, no) { G.okBas = G.t; G.soz.innerHTML = m; this._sozcukler(G); G.bl.style.animation = 'none'; void G.bl.offsetWidth; G.bl.style.animation = ''; G.soz.classList.toggle('kc', duz(m).length > 190); G.no.textContent = `${no}. adım · ${G.L.length}`; G.no.style.display = no ? '' : 'none'; if (!G.atla) ses('click'); G.kon = G.konT = .5 + duz(m).length / 24; if (G.atla) this._soyle(G, 1); else if (this.robot && G.gel >= 1) FZ.HK.selektor(this.robot, duz(m)); }
    /** Baloncuktaki yazı, Teneke konuştukça sözcük sözcük belirir (yer baştan ayrılır, baloncuk büyüyüp küçülmez) */
    _sozcukler(G) { const L = []; (function gez(e) { [...e.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(s => { if (!s.trim()) { f.append(s); return; } const i = document.createElement('i'); i.textContent = s; L.push(i); f.append(i); }); c.replaceWith(f); } else if (c.nodeType === 1) gez(c); }); })(G.soz); G.sozcuk = L; G.soylenen = 0; }
    _soyle(G, u) { const n = Math.min(G.sozcuk.length, Math.ceil(u * G.sozcuk.length)); if (G.soylenen < n) { if (u < 1) YAZISES.tus(); while (G.soylenen < n) G.sozcuk[G.soylenen++].classList.add('a'); } const s = n < G.sozcuk.length && !CTL.dur; if (s !== G.yaziyor) { G.yaziyor = s; YAZISES[s ? 'basla' : 'bitir']('teneke'); } }
    _tuslar(G) { const e = G.k.querySelector('.tus'), b = (ad, is, c = '', kapali) => { const q = document.createElement('button'); q.innerHTML = ad; q.className = c; q.disabled = !!kapali; q.onclick = () => { ses('click'); is(); }; e.appendChild(q); return q; }; e.innerHTML = ''; G.k.classList.toggle('bit', G.bitti);
      if (G.bitti) { b('↺ Baştan göster', () => this.basla(0)); b('Sıra bende ✓', () => this.kapat(), 'ana'); return; }
      b('◀ Önceki', () => this.basla(Math.max(0, G.i - 1)), '', G.i < 1); b(CTL.dur ? '▶ Sürdür' : '⏸ Duraklat', () => { this._duraklat(); this._tuslar(G); }); b('Sonraki ▶', () => { if (CTL.dur) this._duraklat(); if (G.oku) G.gec = true; else G.atla = true; this._tuslar(G); }, 'ana');
      const h = document.createElement('div'); h.className = 'hz'; h.innerHTML = '<button title="Yavaşlat">◀</button><span></span><button title="Hızlandır">▶</button>'; const yz = () => { const v = CTL.hiz; h.children[1].innerHTML = 'Hız ' + ({ .25: '¼×', .5: '½×', 1: '1×', 2: '2×' }[v] || v + '×'); }; h.children[0].onclick = () => { ses('click'); hizSec(-1); yz(); }; h.children[2].onclick = () => { ses('click'); hizSec(1); yz(); }; yz(); e.appendChild(h); b('✕ Kapat', () => this.kapat(), 'kpt'); }
    _duraklat() { const b = document.getElementById('bDur'); if (b) b.click(); else CTL.dur = !CTL.dur; }
    /** Bir kare bekler. “Sonraki” ile atlanırken deney zamanı hızla ilerletilir */
    _kare(G) { if (G.iptal) throw DUR; if (G.atla && performance.now() - G.dk < 14) { G.A.tick(.04); G.t += .04; return Promise.resolve(); } return new Promise(r => G.bek.push(r)).then(() => { if (G.iptal) throw DUR; }); }
    kare(k) { const G = this.G; if (!G) return; if (!G.A.kok.isConnected) return this._bitir(); this._robot(G, k); if (!k.dt) return; G.dk = performance.now(); G.t += k.dt; if (G.kon > 0) { G.kon -= k.dt; this._soyle(G, 1 - Math.max(0, G.kon) / G.konT); } const L = G.bek; G.bek = []; L.forEach(r => r()); }

    // ---------- robot: konuşma kutusunun üstünde durur, her kamerada aynı yerde görünür ----------
    _robotKur() { if (!this.robot) { const a = this.robot = FZ.HK.teneke(scene); a.traverse(m => { m.castShadow = m.receiveShadow = false; m.frustumCulled = false; m.userData.golgesiz = true; }); a.yer = V3(); this._kolKur(); } this.robot.visible = true; }
    /** Boyu sabittir (BOY); alttaki kutu uzayıp kısalınca yalnız yeri yumuşakça kayar */
    _robot(G, k) { const a = this.robot, d = 2.6, us = ekranUst(G.k), ust = G.ust = G.ust == null ? us : G.ust + (us - G.ust) * Math.min(1, k.rdt * 5), boy = BOY, g = G.gel = Math.min(1, G.gel + k.rdt / 1.5), bUst = Math.round(EKRAN.dik ? us - 20 - boy * 1.12 : Math.max( EKRAN.duzen === 'kisa' ? 108 : 142, Math.min(400, us - 30 - boy * 1.18 - G.bl.offsetHeight - 50))), px = -150 + 300 * sm(g), py = ust - 30, y = 2 * d * Math.tan(cam.fov * Math.PI / 360) / 1080 / EKRAN.f, bs = EKRAN.basvuru(px, py); cam.updateMatrixWorld();
      if (G.bUst !== bUst) { G.bUst = bUst; G.bl.style.top = bUst + 'px'; }
      a.position.set(bs[0] * d * Math.tan(cam.fov * Math.PI / 360) * cam.aspect, bs[1] * d * Math.tan(cam.fov * Math.PI / 360), -d).applyMatrix4(cam.matrixWorld); a.scale.setScalar(boy * y / 1.36);
      a.quaternion.copy(cam.quaternion).multiply(Q1.setFromAxisAngle(YU, g < 1 ? -.25 : -1.05)); a.elDolu = !!((G.elU > 0 && G.el) || G.isaret > 0); const yur = g < 1; if (!yur && !G.selam) { G.selam = true; FZ.HK.selektor(a); } G.at = (G.at || 0) + k.rdt; FZ.HK.tenekeKare({ a }, { yur, s: Math.sin(G.at * 9), kon: !yur && G.kon > 0 && !CTL.dur, t: G.at, dt: k.rdt });
      this._kol(G, k); if (G.isaret > 0 && !yur && !(G.elU > 0)) { G.isaret -= k.rdt; a.kol[0].rotation.z = 1.5 + Math.sin(G.at * 4) * .08; a.kafa.rotation.y += .35; } }

    // ---------- uzayan kol: omuzdan malzemeye kadar gri süpürge hortumu, ucunda üçlü çengel. Ekranda hep aynı kalınlıkta görünür (kalınlık uzaklıkla orantılı) ----------
    _kolKur() { const kr = this.koruk = FZ.HK.koruk(), el = this.elG = new THREE.Group();
      this.parmak = FZ.HK.cengel(el);
      for (const o of [kr, el]) { scene.add(o); o.visible = false; o.traverse(m => { m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.userData.golgesiz = true; }); } }
    /** G.el: tutulacak nokta (işlev) · G.elU: kolun uzama oranı 0…1 · G.elK: kıskaç 0 açık, 1 kapalı */
    _kol(G, k) { const u = G.elU || 0, a = this.robot, ac = u > 0 && !!G.el, kr = this.koruk, el = this.elG, N = FZ.HK.KIVRIM; a.kol[0].visible = !ac; kr.visible = el.visible = ac; if (!ac) return;
      a.updateMatrixWorld(true); const ters = cam.matrixWorldInverse.copy(cam.matrixWorld).invert(), gor = (x, y, z) => a.kol[0].localToWorld(V3(x, y, z)).applyMatrix4(ters), B = gor(0, -.035, 0), D = gor(0, -.36, -.06), H = G.el().applyMatrix4(ters), h0 = Math.max(.5, -B.z), h1 = Math.max(.6, -H.z), bx = B.x / h0, by = B.y / h0, dx = D.x / h0, dy = D.y / h0, birim = a.scale.x / h0;
      /* e = 0: kol inik, dururken göründüğü gibi; e = 1: el malzemede. Kıvrım sayısı hiç değişmez */
      const e = sm(u), ux = dx + (H.x / h1 - dx) * e, uy = dy + (H.y / h1 - dy) * e, uz = Math.log(h0) + (Math.log(h1) - Math.log(h0)) * e, boy = Math.hypot(ux - bx, uy - by), tx = (bx + ux) / 2 - boy * .06 * e, ty = (by + uy) / 2 + (Math.abs(by - uy) / 2 + boy * .22 + .03) * e, el0 = .1 * birim;
      const nok = s => { const q = 1 - s, x = q * q * bx + 2 * q * s * tx + s * s * ux, y = q * q * by + 2 * q * s * ty + s * s * uy, z = Math.exp(Math.log(h0) + (uz - Math.log(h0)) * s); return V3(x * z, y * z, -z); }, y = V3(0, 1, 0);
      /* eğri eşit boylu N parçaya bölünür: bütün kıvrımlar aynı anda, aynı kadar açılır */
      const E = [[0, 0]]; let on = nok(0), top = 0; for (let i = 1; i <= 48; i++) { const q = nok(i / 48); top += Math.hypot(q.x / q.z - on.x / on.z, q.y / q.z - on.y / on.z); E.push([top, i / 48]); on = q; } const son = Math.max(top * .3, top - el0); let g = 1; const yer = b => { while (g < 48 && E[g][0] < b) g++; const [b0, s0] = E[g - 1], [b1, s1] = E[g]; return nok(s0 + (s1 - s0) * Math.min(1, (b - b0) / Math.max(1e-9, b1 - b0))); };
      /* yalnız kauçuk uzar; krom halkalar hep aynı kalınlıkta kalır */
      const P = [], R = []; for (let i = 0; i <= N; i++) { const q = yer(i / N * son); P.push(q); R.push(birim * -q.z * FZ.HK.KOL_R); } const p = P[N]; kr.diz(P, R, Math.min(1, Math.max(0, (son / N / birim - .0125) / .13)) * .5);
      cam.matrixWorld.decompose(kr.position, kr.quaternion, kr.scale);
      const z = -nok(1).z, bl = p.clone().multiplyScalar(-1 / p.z), d = bl.clone().sub(V3(ux, uy, -1)); d.z = 0; if (d.lengthSq() < 1e-9) d.set(-1, .2, 0); el.position.copy(bl).addScaledVector(d.clone().normalize(), -.15 * EL * birim).multiplyScalar(z).applyMatrix4(cam.matrixWorld); el.quaternion.copy(cam.quaternion).multiply(Q1.setFromUnitVectors(y, d.normalize())); el.scale.setScalar(EL * birim * z); this.parmak.forEach(g => { g.rotation.z = .3 + (.45 - .85 * (G.elK || 0)) * Math.min(1, u * 4); }); }

    // ---------- gösteride kullanılan işlemler ----------
    _arac(G) { const { A, E } = G, W = A.W, D = A.D, dik = E.dik, R = A.arac, self = this, gl = document.getElementById('gl');
      const istem = p => { const r = gl.getBoundingClientRect(), q = ekran(p); return { clientX: r.left + q.x / EKRAN.W * r.width, clientY: r.top + q.y / EKRAN.H * r.height, pointerId: -7 }; };
      const nerede = n => V3(n.x, dik ? n.y : (n.T.tutY || .3), n.z), sn = async (s, f) => { const t0 = G.t; let u = 0; while (u < 1) { u = G.atla ? 1 : Math.min(1, (G.t - t0) / s); if (f) f(sm(u), u); if (u < 1 || !G.atla) await self._kare(G); } };
      const hata = m => { throw new Error(m); }, parca = n => typeof n === 'string' ? E.bul(n).slice(-1)[0] || hata('masada yok: ' + n) : n || hata('parça yok');
      const vurgu = async (e, s = .45) => { if (!e) return; if (G.atla) return; e.classList.add('tgV'); G.isaret = .8; await sn(s); e.classList.remove('tgV'); };
      /** Yer verilmemişse masayı tarar, malzemenin kendi yuvasını bulur */
      const yuva = (n, sx) => { if (!n.T.hedef) return null; const S = R.SN, y = [n.x, n.y, n.z, n.dik]; let en = 1e9, r = null; for (let x = sx == null ? S[0] : sx; x <= (sx == null ? S[1] : sx) + 1e-6; x += .3) for (let b = S[2]; b <= S[3] + 1e-6; b += .3) { n.x = x; if (dik) n.y = b; else n.z = b; const h = n.T.hedef(n, E); if (!h) continue; const m = Math.hypot(h.x - x, (dik ? h.y || 0 : h.z || 0) - b) + .04 * Math.hypot(x - (S[0] + S[1]) / 2, b - (S[2] + S[3]) / 2); if (m < en) { en = m; r = [x, b]; } } [n.x, n.y, n.z, n.dik] = y; return r; };
      const git = async (n, x, b, s = 1.05) => { const x0 = n.x, b0 = dik ? n.y : n.z; if (!G.atla) A.TK.bas(n, istem(nerede(n)), 0); await sn(s, u => { n.ex = n.x; n.x = x0 + (x - x0) * u; const v = b0 + (b - b0) * u; if (dik) n.y = v; else n.z = v; const q = istem(nerede(n)); if (n.T.surukle) n.T.surukle(n, E, q); if (!G.atla) A.TK.sur(n, q); E.yerlestir(n); }); };
      /** Parçanın tutulacak yeri: üst ortası (parçayla birlikte gider) */
      const tutac = n => { n.g.updateWorldMatrix(true, true); const b = new THREE.Box3(), q = new THREE.Box3(); n.g.traverseVisible(m => { if (m.isMesh && m.geometry && !m.isInstancedMesh && !(m.material.transparent && (m.material.blending === THREE.AdditiveBlending || !m.material.depthWrite))) { m.geometry.boundingBox || m.geometry.computeBoundingBox(); b.union(q.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)); } }); const g = n.g.getWorldPosition(V3()), f = b.isEmpty() ? V3(0, .4, 0) : V3((b.min.x + b.max.x) / 2, b.min.y + (b.max.y - b.min.y) * .85, (b.min.z + b.max.z) / 2).sub(g), sk = (v, m) => Math.max(-m, Math.min(m, v)); f.x = sk(f.x, 1.2); f.z = sk(f.z, 1.2); return () => n.g.getWorldPosition(V3()).add(f); };
      const elUzat = async (f, s = .5) => { if (G.atla) return; G.el = f; G.elK = 0; await sn(s, (q, u) => { G.elU = Math.max(.001, u); }); await sn(.16, q => { G.elK = q; }); }, elCek = async () => { if (!(G.elU > 0)) return; await sn(.14, q => { G.elK = 1 - q; }); const u0 = G.elU; if (G.el) { const son = G.el(); G.el = () => son.clone(); } await sn(.32, (q, u) => { G.elU = u0 * (1 - u); }); G.elU = 0; };
      /** Dolabın o yuvası açılır: kol içeri girip malzemeyi alırken görünür */
      const yuvaAc = kart => { const P = A.kok.querySelector('#sbR'); if (!kart) { P.style.clipPath = ''; return; } const r = P.getBoundingClientRect(), k = kart.getBoundingClientRect(), o = P.offsetHeight / r.height, y0 = (k.top - r.top) * o + 4, y1 = (k.top + k.height * .66 - r.top) * o, x = (k.right - r.left) * o - 4, D_ = 40; if (EKRAN.dik) { /* yatay şerit dolap: açıklık üstten */ const xs = (k.left - r.left) * o + 4; P.style.clipPath = `polygon(${-D_}px ${-D_}px,${xs}px ${-D_}px,${xs}px ${y1}px,${x}px ${y1}px,${x}px ${-D_}px,calc(100% + ${D_}px) ${-D_}px,calc(100% + ${D_}px) calc(100% + ${D_}px),${-D_}px calc(100% + ${D_}px))`; return; } P.style.clipPath = `polygon(${-D_}px ${-D_}px,calc(100% + ${D_}px) ${-D_}px,calc(100% + ${D_}px) calc(100% + ${D_}px),${-D_}px calc(100% + ${D_}px),${-D_}px ${y1}px,${x}px ${y1}px,${x}px ${y0}px,${-D_}px ${y0}px)`; };
      const koy = (n, x, b) => { A.TK.temizle(); n.x = x; if (dik) n.y = b; else n.z = b; R.birak(n, null); };
      const t = { E, A, G,
        n: (tip, i) => i == null ? parca(tip) : E.bul(tip)[i] || hata(`masada yok: ${tip} ${i}`),
        /** Dolaptaki kart: tür ve (varsa) ayar tutmalı; dolapta olmayan malzeme kullanılamaz */
        kart(tip, p = {}) { let i = 0; for (const [, L] of D.raf) for (const [q, v = {}] of L) { if (q === tip && Object.keys(p).every(k => (v[k] === undefined ? (W.tur[tip].p0 || {})[k] : v[k]) === p[k])) return [v, A.kok.querySelectorAll('#sbR .pr')[i]]; i++; } return hata(`dolapta yok: ${tip} ${JSON.stringify(p)}`); },
        async al(tip, p, x, b, ek) { if (typeof p === 'number') { [x, b, ek] = [p, x, b]; p = {}; } const [v, kart] = t.kart(tip, p); if (v.gz || v.x) hata('gösteride bilinmeyen kullanılmaz: ' + tip); const T = W.tur[tip], eng = T.engel && T.engel(E, tip); if (eng) hata('alınamaz: ' + duz(eng));
          if (!G.atla && kart) { const ic = kart.closest('.ic'), h = kart.offsetTop - ic.clientHeight / 2 + 60; ic.scrollTop = Math.max(0, h); await vurgu(kart, .55); }
          const n = E.ekle(tip, Object.assign({}, v, ek), 0, 0); n.yeni = true; n.tut = true; let y = x != null ? (b != null ? [x, b] : yuva(n, x) || [x, 0]) : T.yer ? T.yer(E) : yuva(n) || R.bosYer(T); if (T.yer && x == null && T.hedef) { n.x = y[0]; if (dik) n.y = y[1]; else n.z = y[1]; }
          if (!G.atla) { const r = kart ? kart.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 }, w = SB.nokta({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }, dik, dik ? n.z : .3); if (w) { n.x = w.x; if (dik) n.y = w.y; else n.z = w.z; } E.yerlestir(n); yuvaAc(kart); await elUzat(tutac(n), .55); ses('whoosh'); await git(n, y[0], y[1], 1.15); yuvaAc(); } else if (T.surukle) { n.x = y[0]; if (dik) n.y = y[1]; else n.z = y[1]; T.surukle(n, E, istem(nerede(n))); }
          koy(n, y[0], y[1]); await elCek(); await t.bekle(.15); return n; },
        async tut(n, x, b, s) { n = parca(n); await elUzat(tutac(n), .4); if (n.T.al) n.T.al(n, E); n.tut = true; const L = Array.isArray(x) ? x : [[x, b == null ? (dik ? n.y : n.z) : b]]; for (const [a, c] of L) { await git(n, a, c, s || .9); if (G.atla) { await self._kare(G); await self._kare(G); } } const [a, c] = L[L.length - 1]; koy(n, a, c); await elCek(); await t.bekle(.1); return n; },
        async ayar(n, k, v) { n = parca(n); const L = R.ayarlar(n), i = L.findIndex(q => q.k === k), a = L[i] || hata(`ayar yok: ${n.tip}.${k}`); R.ayarAc(null); R.ayarAc(n); const d = () => A.kok.querySelector('#sbP'); if (!d()) hata('ayar penceresi açılmadı: ' + n.tip); await t.bekle(.35);
          if (a.sec) { const j = a.sec.findIndex(q => q[0] === v), q = d().querySelector(`[data-i="${i}"][data-j="${j}"]`) || hata(`seçenek yok: ${k} ${v}`); await vurgu(q); q.onclick(); } else { const r = d().querySelector(`[data-r="${i}"]`), v0 = +r.value; if (v < a.min || v > a.max) hata(`sınır dışı: ${k} ${v}`); r.classList.add('tgV'); G.isaret = 1; await sn(.9, u => { const x = u >= 1 ? v : v0 + (v - v0) * u; r.value = u >= 1 ? v : Math.round(x / a.adim) * a.adim; r.oninput(); }); r.classList.remove('tgV'); }
          await t.bekle(.4); R.ayarAc(null); return n; },
        async dg(n, ad) { n = parca(n); R.ayarAc(null); R.ayarAc(n); await t.bekle(.35); const q = [...A.kok.querySelectorAll('#sbP .d button')].find(b => b.textContent.includes(ad)) || hata(`düğme yok: ${n.tip} “${ad}”`); await vurgu(q); q.onclick(); await t.bekle(.35); R.ayarAc(null); },
        async dokun(n) { n = parca(n); if (n.op && !G.atla) await vurgu(n.op); R.dokun(n); await t.bekle(.3); R.ayarAc(null); },
        async bas(ad) { const q = [...A.kok.querySelectorAll('#sbA button')].find(b => b.textContent.includes(ad)) || hata('alt düğme yok: ' + ad); await vurgu(q); q.onclick(); await t.bekle(.25); },
        /** olc(0): hızlı değişen deneyde beklemeden yazar */
        async olc(h = 1) { for (let i = 0; i < (h ? 3 : 1); i++) await self._kare(G); const o = [...A.kok.querySelectorAll('.o button')].pop(), q = o || A.kok.querySelector('#sbA [data-y]'), k = E.satirlar().length; if (h) await vurgu(q, .4); q.onclick(); if (E.satirlar().length === k) hata('ölçüm yazılmadı'); t.defter(); if (h) await t.bekle(.5); },
        defter() { const L = E.satirlar(); G.df.innerHTML = L.slice(-3).map((r, i) => `<p><i>📓 ${L.length - Math.min(3, L.length) + i + 1}.</i>${Object.keys(r).slice(0, 4).map(k => `${k} = ${SB.say(r[k])}`).join(' · ')}</p>`).join(''); },
        async uc(n, i, x, b) { n = parca(n); await self._kare(G); const U = A.TK.uclari(n), u = U[i] || hata(`ip ucu yok: ${n.tip} ${i}`), p0 = u.p.clone(), el = p0.clone(); await elUzat(() => el.clone(), .4); u.tut = true; await sn(1, s => { const w = p0.clone(); w.x += (x - p0.x) * s; if (dik) w.y += (b - p0.y) * s; else w.z += (b - p0.z) * s; el.copy(w); u.cek(w); }); const w = p0.clone(); w.x = x; if (dik) w.y = b; else w.z = b; u.tut = false; u.birak(w); ses('snap'); E.olay('baglandi'); await elCek(); await t.bekle(.2); },
        bekle: s => sn2(s), sn, vurgu, async kadar(f, en = 8) { const t0 = G.t; while (!f(E)) { if (G.t - t0 > en) return false; await self._kare(G); } return true; },
        async sil(n) { n = parca(n); await elUzat(tutac(n), .4); if (n.T.al) n.T.al(n, E); n.tut = true; if (!G.atla) { const S = R.SN; await git(n, S[1] + 1.2, dik ? n.y : n.z, .7); } A.TK.temizle(); ses('whoosh'); E.sil(n); await elCek(); await t.bekle(.1); },
        /** Devre panosu: delikler 'satır sütun' ile yazılır (23 = 2. satır, 3. sütun; ikisi de 0'dan başlar) */
        async tak(tip, p, a, b) { const D = SB.DV, i = q => Math.floor(q / 10) * D.SUT + q % 10, P = D.dug(i(a)), Q = D.dug(i(b)); const n = await t.al(tip, p, (P.x + Q.x) / 2, (P.z + Q.z) / 2); return t._cevir(n, i(a), i(b)); },
        async _cevir(n, a, b) { if (n.p.a === b && n.p.b === a) await t.dg(n, 'Ters çevir'); if (n.p.a !== a || n.p.b !== b) hata(`yanlış deliğe takıldı: ${n.tip} ${n.p.a}-${n.p.b}, istenen ${a}-${b}`); return n; },
        async tasi(n, a, b) { const D = SB.DV, i = q => Math.floor(q / 10) * D.SUT + q % 10, P = D.dug(i(a)), Q = D.dug(i(b)); n = await t.tut(n, (P.x + Q.x) / 2, (P.z + Q.z) / 2); return t._cevir(n, i(a), i(b)); },
        /** Kablo: parmakla delikten deliğe çekilir */
        async tel(a, b, c = 0) { const D = SB.DV, i = q => Math.floor(q / 10) * D.SUT + q % 10, A_ = i(a), B_ = i(b), P = D.dug(A_), Q = D.dug(B_), n = E.ekle('tel', { a: A_, b: A_, c }); n.uc = 'b'; const el = P.clone(); n.T.ciz(n, el); await elUzat(() => el.clone(), .3); await sn(.7, u => { el.copy(P).lerp(Q, u); n.T.ciz(n, el.clone()); }); n.p.b = B_; n.T.ciz(n); ses('snap'); E.olay('koy_tel'); await elCek(); return n; },
        async sar(s) { let k = null; if (!G.atla) { k = document.createElement('div'); k.id = 'tgS'; k.textContent = '⏩ Hızlı ileri sarılıyor'; A.kok.appendChild(k); } let kalan = s; while (kalan > 0) { for (let i = 0; i < 8 && kalan > 0; i++, kalan -= .04) { A.tick(.04); G.t += .04; } await self._kare(G); } if (k) k.remove(); },
        temiz() { yuvaAc(); G.elU = 0;  A.TK.temizle(); R.ayarAc(null); A.kok.querySelectorAll('.tgV').forEach(e => e.classList.remove('tgV')); if (E.satirlar().length) t.defter(); } };
      const sn2 = async s => { const t0 = G.t; while (G.t - t0 < s) await self._kare(G); };
      return t; }
  }
  const BOY = 245, EL = .92, YU = V3(0, 1, 0), Q1 = new THREE.Quaternion(), ekranUst = e => EKRAN.H - (EKRAN.dik ? 386 : 112) - e.offsetHeight;
  FZ.TENEKE = new TenekeMotoru(); SISTEM.asama('teneke', k => FZ.TENEKE.kare(k), 'cizim');
})();
