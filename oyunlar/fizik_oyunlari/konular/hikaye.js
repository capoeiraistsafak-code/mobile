/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// HİKÂYE MOTORU — bulmacalı serüven oyunlarının ortak motoru. Konuşma, kamera çekimi, karakter yürüyüşü, bulmaca, ipucu, çanta, günlük, yıldız ve kayıt buradadır.
// Görüntü (ışık, malzeme, gölge, modeller) GRAFİK MOTORU ve kit'ten gelir; burada yalnız serüvenin yürüyüşü yönetilir.
// Yeni hikâye : FZ.HIKAYE.ekle('TYT', 'Konu adı', { kod, ad, ikon, ozet, parcaAd, parcalar:[…], bolumler: [{ ad, async oyna(H) {…} }] })
// Bölüm yazarken (hepsi sırayla beklenir: await …):
//   H.oda(g => {…})                    : yeni mekânı kurar (eskisini kaldırır), hareketsiz parçaları toplar, hazır olunca ekranı açar; dönen değer H.o olur
//   H.soyle('kişi', 'metin')           : konuşma kutusu · H.kam([x,y,z], [bakış], hız) : kamera · H.bekle(sn) · H.canlandir(sn, k => {…})
//   H.yuru('kişi', [[x,z]…], hız)      : karakter yürür · H.koy('kişi', x, z, yön°) · H.bak('kişi', x, z)
//   H.tasi({ parcalar, yuvalar, … })   : sürükle–yerleştir bulmacası · H.dokun(nokta, 'yazı') : bir şeye dokunulmasını bekler
//   H.bulmaca({ ad, gorev, ipucu:[…] }, async () => {…}) : bulmacayı açar; çözülünce 1 yıldız (6 soru = 6 yıldız) · H.yanlis('Teneke ne desin')
//   H.sayfa(başlık, html)              : günlüğe bilgi sayfası · H.parca(i) : çantaya parça · H.isik({ poz, gunes, renk }, sn)
// Bölüm bitince ilerleme kaydedilir (ch_hikaye). Kural: ipucu cevabı söylemez, düşündürür; yanlış yapınca oyun bitmez.
// Sarma: her konuşma, mektup, sayfa, dokunma ve bulmaca bir DURAKTIR (_durak). Geri / İleri, bölümü baştan perde arkasında hızla yürütüp istenen durakta açar (FZ.HIKAYE.git(bölüm, durak)).
//   Yeni bulmacada: 'cok' parçalı tasi için cozum(yuvalar) → parça adları; tasi kullanmayan bulmacada B.sarildi() (çözülmüş hâl) yazılır. Kendi penceresini açan sahne: if (!H._durak()) …
(function () {
  const T = window.THREE, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), stage = document.getElementById('stage'), SI = (v, a, b) => Math.max(a, Math.min(b, v)), yum = k => k * k * (3 - 2 * k);
  const css = document.createElement('style'); css.textContent = `
.hikayede #board,.hikayede #ctl .sec,.hikayede #sub,.hikayede #tabB{display:none!important}
#hk{position:absolute;inset:0;z-index:4;pointer-events:none;color:#fff;font-family:Inter}#hk button{pointer-events:auto;cursor:pointer;color:#fff;font-family:Inter}
#hkPerde{position:absolute;inset:0;background:#05070c;opacity:1;transition:opacity .7s;z-index:1}#hkPerde.ac{opacity:0}
#hkUst{position:absolute;left:24px;right:24px;top:136px;display:flex;gap:14px;align-items:flex-start;z-index:3}
#hkGorev{max-width:900px;background:rgba(20,25,36,.92);border:3px solid #F5C400;border-radius:18px;padding:10px 20px;font:800 27px/1.3 Inter}#hkGorev small{display:block;color:#F5C400;font:900 18px Inter;letter-spacing:.06em}#hkGorev:empty{display:none}
#hkSag{margin-left:auto;display:flex;gap:12px;flex-shrink:0}#hkSag button,#hkCanta{height:66px;padding:0 20px;border-radius:18px;background:rgba(20,25,36,.92);border:3px solid #55627a;font:900 23px Inter;display:flex;align-items:center;gap:10px}
#hkCanta{gap:4px;font-size:32px}#hkCanta i{display:flex;font-style:normal}#hkCanta i.yeni{animation:hkYildiz 1.5s cubic-bezier(.2,1.4,.4,1)}@keyframes hkYildiz{0%{transform:translate(-300px,330px) scale(7) rotate(-200deg);filter:drop-shadow(0 0 14px #facc15)}45%{transform:translate(-300px,330px) scale(7) rotate(0);filter:drop-shadow(0 0 14px #facc15)}100%{transform:none}}
#hkIpucu{border-color:#22c55e!important}#hkGec{border-color:#60a5fa!important}
#hkKonus{position:absolute;left:210px;right:210px;bottom:26px;min-height:178px;background:linear-gradient(180deg,rgba(28,34,48,.97),rgba(14,18,27,.97));border:4px solid var(--r,#F5C400);border-radius:28px;padding:38px 250px 24px 36px;font:700 34px/1.36 Inter;z-index:4;pointer-events:auto;cursor:pointer;box-shadow:0 18px 40px rgba(0,0,0,.5)}
#hkKonus b.kim{position:absolute;left:30px;top:-30px;background:var(--r,#F5C400);color:#10141d;border-radius:16px;padding:8px 24px;font:900 30px Inter}#hkKonus .son{position:absolute;right:26px;bottom:22px;height:66px;padding:0 26px;border-radius:18px;background:#22c55e;color:#06230f;font:900 27px Inter}
#hkAlt{position:absolute;width:max-content;white-space:nowrap;left:50%;bottom:28px;transform:translateX(-50%);display:flex;gap:14px;align-items:center;z-index:3}#hkAlt button{height:78px;padding:0 30px;border-radius:20px;background:#3a4150;border:3px solid #64748b;font:900 28px Inter}#hkAlt button.ana{background:#22c55e;border-color:#22c55e;color:#06230f}#hkAlt .kutu{background:rgba(20,25,36,.94);border:3px solid #F5C400;border-radius:20px;padding:12px 22px;font:800 26px Inter;display:flex;gap:18px;align-items:center}#hkAlt .kutu output{min-width:112px;text-align:center;color:#F5C400;font:900 38px Inter}#hkAlt .kutu button{height:64px;width:64px;padding:0;font-size:36px}
.hkE{position:absolute;left:0;top:0;white-space:nowrap;font:900 23px/1.2 Inter;background:rgba(17,22,31,.88);border-radius:11px;padding:5px 12px;text-align:center;will-change:transform}.hkE.dk{background:#22c55e;color:#06230f;font-size:27px;padding:10px 20px;border-radius:16px;animation:hkN 1.1s infinite alternate}@keyframes hkN{to{box-shadow:0 0 0 14px rgba(34,197,94,.28)}}
#hkAlt:not(.hide):not(:empty)~#hkMesaj{bottom:128px!important}
#hkMesaj{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);width:max-content;max-width:1500px;background:rgba(20,25,36,.96);border:3px solid #f59e0b;border-radius:20px;padding:11px 24px;font:800 26px/1.3 Inter;text-align:center;z-index:5}#hkMesaj b{color:#fbbf24}#hkMesaj.y{border-color:#22c55e}#hkMesaj.hide{display:none}
.hkO{position:absolute;inset:0;background:rgba(6,9,15,.72);display:flex;align-items:center;justify-content:center;z-index:8;pointer-events:auto}
.hkO .kg{width:1180px;max-height:900px;background:#f4ead2;color:#2b2115;border-radius:22px;border:10px solid #7a5230;padding:28px 44px 26px;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,.6)}.hkO h2{margin:0 0 12px;font:900 40px Inter;color:#7a3b10;border-bottom:3px solid #c9a86a;padding-bottom:10px}.hkO .ic{overflow-y:auto;font:600 28px/1.5 Inter;min-height:0;touch-action:pan-y;scrollbar-width:auto;scrollbar-color:#b98a55 #e6d6b2}
.hkO table{border-collapse:collapse;width:100%;font:700 26px Inter}.hkO td,.hkO th{border:2px solid #c9a86a;padding:6px 14px;text-align:left}.hkO th{background:#e6d2a4}.hkO .sf+.sf{border-top:4px double #b98a55;margin-top:22px;padding-top:18px}
.hkO .alt{display:flex;gap:16px;justify-content:center;margin-top:18px}.hkO .alt button{height:76px;padding:0 38px;border-radius:20px;background:#5b4630;font:900 29px Inter}.hkO .alt button.ana{background:#16a34a}
.hkO .bl{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}.hkO .bl button{display:flex;align-items:center;gap:16px;text-align:left;min-height:92px;padding:10px 20px;border-radius:18px;background:#2a3344;border:3px solid #55627a;font:800 27px/1.2 Inter}.hkO .bl button b{flex:none;width:54px;height:54px;border-radius:50%;background:#F5C400;color:#10141d;display:flex;align-items:center;justify-content:center;font:900 28px Inter}.hkO .bl button span{flex:1}.hkO .bl button.bu{border-color:#22c55e;background:#1e3a2c}
.hkO .kg.koyu{background:#1b212e;color:#fff;border-color:#F5C400;text-align:center}.hkO .kg.koyu h2{color:#F5C400;border-color:#3d4656}.hkO .goz{width:820px;height:820px;border-radius:50%;border:26px solid #14161b;box-shadow:0 0 0 8px #b08d3c,0 0 90px #000}`;
  document.head.appendChild(css);
  let KAYIT = {}; try { KAYIT = JSON.parse(localStorage.getItem('ch_hikaye') || '{}'); } catch (e) { KAYIT = {}; }
  /* eski kayıtta yıldız yalnız yanlışsız çözüme verilirdi: çözülmüş her soru artık 1 yıldızdır */
  for (const k in KAYIT) { const K = KAYIT[k]; if (K.v === 2) continue; K.v = 2; K.y = K.y || {}; for (const i in K.y) K.y[i] = 1; if (k === 'makine' && K.y[4]) K.y[5] = 1; }
  const yazKayit = () => { try { localStorage.setItem('ch_hikaye', JSON.stringify(KAYIT)); } catch (e) { /* yok say */ } };
  const p_ = V3(), nd = new T.Vector2(), isin = new T.Raycaster(), dz = new T.Plane();
  const el = (html, ust) => { const d = document.createElement('div'); d.innerHTML = html; const e = d.firstElementChild; ust.appendChild(e); return e; };

  // ===================== BİR SERÜVENİN OYNANIŞI =====================
  class Oyun {
    constructor(M, D, hedef) { this.hedef = hedef || null; this.dn = 0; this.sariyor = false; this._hz = false; this.M = M; this.D = D; this.K = KAYIT[D.kod] = KAYIT[D.kod] || { v: 2, b: 0, y: {} }; this.t = 0; this.isler = []; this.kisi = {}; this.etk = []; this.kapali = false; this.o = {}; this.gunluk = []; this.cantaDolu = new Set();
      this.kp = V3(0, 3, 8); this.kl = V3(0, 1.4, 0); this.hp = this.kp.clone(); this.hl = this.kl.clone(); this.kv = 2.2;
      this.g = new T.Group(); M.group.add(this.g); this.kok = document.createElement('div'); this.kok.id = 'hk'; stage.appendChild(this.kok); document.body.classList.add('hikayede');
      this.kok.innerHTML = `<div id="hkPerde"></div><div id="hkUst"><div id="hkGorev"></div><div id="hkSag"><button id="hkIpucu" class="hide">💡 Teneke’ye sor</button><button id="hkGec" class="hide">Konuşmayı geç ⏭</button><div id="hkCanta" title="Yıldızlar: çözülen her soru 1 yıldız"></div><button id="hkGun">📖 Günlük</button><button id="hkBol">🎬 Bölümler</button></div></div><div id="hkAlt"></div><div id="hkMesaj" class="hide"></div>`; this._yildizCiz();
      this.$('#hkBol').onclick = () => { SFX.click(); if (!this.$('.hkO')) this.bolumSec(); }; [['bOnc', '⏪ Geri'], ['bSon', 'İleri ⏩']].forEach(([i, y]) => { const b = $(i); b.dataset.yz = b.dataset.yz || b.textContent; b.textContent = y; b.disabled = false; });
      this.$('#hkAlt').addEventListener('pointerdown', e => { if (e.target.closest('button')) this.hataSil(); }, true);   // değer değiştirilince eski uyarı kalkar
      this.$('#hkGun').onclick = () => { SFX.click(); this.gunlukAc(); }; this.$('#hkGec').onclick = () => { SFX.click(); this.hizli = true; if (this._gec) this._gec(); }; this.$('#hkIpucu').onclick = () => { SFX.click(); this._ipucu(); };
      this.sun = HIZ.sun; this.ilkIsik = { poz: HIZ.R.toneMappingExposure, gunes: this.sun.intensity, renk: this.sun.color.clone() }; }
    $(s) { return this.kok.querySelector(s); }
    /** Konuşma geçilirken ya da hikâye sarılırken bekleyen her şey anında biter */
    get hizli() { return this._hz || this.sariyor; }
    set hizli(v) { this._hz = v; }
    /** Sarma durağı. Sarılıyorsa true döner (gösterme, geç); aranan durağa gelindiyse perde açılır ve false döner */
    _durak() { this.dn++; if (!this.sariyor) return false; if (this.dn < this.hedef.d) return true; this._sarBit(); this.kp.copy(this.hp); this.kl.copy(this.hl); ortala(true); this.ac(); return false; }
    _sar(d) { this.sariyor = d > 1; if (d > 1) { AU.sus = true; if (!this.$('#hkSar')) el('<div id="hkSar" style="position:absolute;left:0;right:0;top:500px;text-align:center;font:900 44px Inter;color:#F5C400;z-index:2">⏩ Sarılıyor…</div>', this.kok); } }
    _sarBit() { this.sariyor = false; AU.sus = false; const e = this.$('#hkSar'); if (e) e.remove(); }
    kapat() { if (this.kapali) return; this.kapali = true; if (this._gl0) this.golge(); this._sarBit(); stopLoops(); ['bOnc', 'bSon'].forEach(i => { $(i).textContent = $(i).dataset.yz; }); this.kok.remove(); document.body.classList.remove('hikayede'); this.M.group.remove(this.g); this._bosalt(this.g); this.isler.length = 0; HIZ.R.toneMappingExposure = this.ilkIsik.poz; this.sun.intensity = this.ilkIsik.gunes; this.sun.color.copy(this.ilkIsik.renk); }
    /** Ekran kartındaki yer boşaltılır (yeniden kullanılırsa kendiliğinden yüklenir) */
    _bosalt(g) { HIZ.dokuBirak([g]); g.traverse(m => { if (!m.geometry) return; if (!m.geometry.userData.ortak) m.geometry.dispose(); /* insan gövdeleri bölümler arasında ortaktır: silinirse sonraki bölümde görünmez */ if (m.userData.kendi) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); }
    /** Kapanan oyunun bekleyen işleri bir daha ilerlemez */
    soz(f) { return new Promise(r => { if (!this.kapali) f(v => { if (!this.kapali) r(v); }); }); }

    // ---------- zaman ----------
    kare(dt) { this.t += dt; for (const i of this.isler.slice()) { i.t += dt; const k = this.hizli && !i.surekli ? 1 : Math.min(1, i.t / i.s); try { i.f(i.surekli ? dt : k, i.t); } catch (e) { SISTEM.hata('hikâye', e); i.bit = true; } if (i.bit || (!i.surekli && k >= 1)) { const n = this.isler.indexOf(i); if (n >= 0) this.isler.splice(n, 1); if (i.r) i.r(); } }
      const u = this.hizli ? 1 : 1 - Math.exp(-this.kv * dt); this.kp.lerp(this.hp, u); this.kl.lerp(this.hl, u);
      for (const k in this.kisi) this._kisiKare(this.kisi[k], dt); this._etiket(); }
    canlandir(sn, f) { return this.soz(r => this.isler.push({ t: 0, s: Math.max(.001, sn), f, r })); }
    bekle(sn) { return this.canlandir(sn, () => {}); }
    /** Bölüm boyunca süren hareket; mekân değişince kalkar. Dönen işlev durdurur */
    surekli(f) { const i = { t: 0, s: 1, f, surekli: true }; this.isler.push(i); return () => { i.bit = true; }; }
    kam(p, l, hiz = 2.2) { this.hp.set(...p); this.hl.set(...l); this.kv = hiz; ortala(false); if (hiz === 0) { this.kp.copy(this.hp); this.kl.copy(this.hl); this.kv = 2.2; ortala(true); } }
    /** Gölgenin çizildiği alan (yarı genişlik, merkez): büyük mekânlarda genişletilir, sahne değişince eski haline döner */
    golge(r = 14, m = [0, 0, 0]) { const c = this.sun.shadow.camera, b = this._gl0 || (this._gl0 = { p: this.sun.position.clone(), t: this.sun.target.position.clone(), l: c.left, r: c.right, u: c.top, a: c.bottom, f: c.far }), k = r / 14; if (r === 14 && !m[0] && !m[1] && !m[2]) { Object.assign(c, { left: b.l, right: b.r, top: b.u, bottom: b.a, far: b.f }); this.sun.position.copy(b.p); this.sun.target.position.copy(b.t); } else { Object.assign(c, { left: -r, right: r, top: r, bottom: -r, far: 60 * k }); const n = V3(...m); this.sun.target.position.copy(n); this.sun.position.copy(n).add(b.p.clone().sub(b.t).multiplyScalar(k)); } c.updateProjectionMatrix(); this.sun.target.updateMatrixWorld(); HIZ.golgeYenile(); }
    isik({ poz = 1, gunes = 2.15, renk = 0xfff1de } = {}, sn = 0) { const R = HIZ.R, a = R.toneMappingExposure, b = this.sun.intensity, c = this.sun.color.clone(), h = new T.Color(renk); this.isikDuz = poz; if (!sn) { R.toneMappingExposure = poz; this.sun.intensity = gunes; this.sun.color.copy(h); return Promise.resolve(); } return this.canlandir(sn, k => { R.toneMappingExposure = a + (poz - a) * k; this.sun.intensity = b + (gunes - b) * k; this.sun.color.copy(c).lerp(h, k); }); }

    // ---------- mekân ----------
    async oda(kur) { if (this._gl0) this.golge(); await FZ.HK.yaziTipi(); await this.soz(r => r()); const pr = this.$('#hkPerde'); if (pr.classList.contains('ac')) { pr.classList.remove('ac'); await this._gercek(this.hizli ? 60 : 720); }
      this.isler = this.isler.filter(i => !i.surekli); this.etk.splice(0).forEach(e => e.d.remove()); for (const k in this.kisi) this.kisi[k].a.removeFromParent(); this._bosalt(this.g); this.g.clear(); this.alt(''); this.gorev(''); this.mesaj('');
      const g = this.g, dekor = new T.Group(); g.add(dekor); this.dekor = dekor; GERCEK.hava('ic'); this.o = kur(g, dekor) || {}; if (FZ.HO && FZ.HO.mekanda()) FZ.YUZEY.giydir(dekor); HIZ.duzle(dekor); GERCEK.serp(g); for (const k in this.kisi) { this.kisi[k].a.visible = false; g.add(this.kisi[k].a); }
      HIZ.golgeYenile(); }
    /** Kurulan mekân derlenince perde açılır */
    async ac() { if (this.sariyor) return; const L = HIZ.derle(this.M.group, cam, HIZ.scene), t = performance.now(); while (!HIZ.hazirMi(L) && performance.now() - t < 1500) await this._gercek(30); HIZ.golgeYenile(); this.$('#hkPerde').classList.add('ac'); await this._gercek(this.hizli ? 30 : 500); }
    async karart() { if (this.sariyor) return; this.$('#hkPerde').classList.remove('ac'); await this._gercek(this.hizli ? 60 : 720); }
    _gercek(ms) { return this.soz(r => setTimeout(r, ms)); }

    // ---------- karakterler ----------
    kisiEkle(id, ad, renk, a, o = {}) { this.kisi[id] = Object.assign({ id, ad, renk, a, yon: 0, hyon: 0, yer: V3(), y0: 0, boy: 1.8, ses: 520 }, o); a.visible = false; return this.kisi[id]; }
    koy(id, x, z, aci = 0, y = 0) { const k = this.kisi[id]; k.yer.set(x, y, z); k.yon = k.hyon = aci * Math.PI / 180; k.yol = null; k.kosu = 0; k.a.visible = true; this._kisiKare(k, 0); }
    gizle(id) { this.kisi[id].a.visible = false; }
    bak(id, x, z) { const k = this.kisi[id]; k.hyon = Math.atan2(-(z - k.yer.z), x - k.yer.x); }
    yuru(id, yol, hiz = 1.6) { const k = this.kisi[id]; if (FZ.HO && FZ.HO.tempo) hiz = FZ.HO.tempo(hiz); return this.soz(r => { k.yol = yol.map(([x, z]) => V3(x, k.yer.y, z)); k.hiz = hiz; k.var = r; k.kalk = 0; if (this.hizli) { k.yer.copy(k.yol[k.yol.length - 1]); } }); }
    _kisiKare(k, dt) { let yur = false; if (k.yol && k.yol.length) { const h = k.yol[0], d = p_.copy(h).sub(k.yer), L = d.length(), a = this.hizli ? L : k.hiz * dt * (k.a.kollar && !k.kare ? Math.min(1, .35 + (k.kalk = (k.kalk || 0) + dt) / .45, k.yol.length > 1 ? 1 : .3 + L / .6) : 1); /* insan birden hızlanmaz, birden durmaz */ if (L > 1e-3) k.hyon = Math.atan2(-d.z, d.x); if (L <= a + 1e-4) { k.yer.copy(h); k.yol.shift(); if (!k.yol.length) { const r = k.var; k.yol = null; k.kalk = 0; if (r) r(); } } else { k.yer.addScaledVector(d, a / L); } yur = true; }
      let f = k.hyon - k.yon; f = Math.atan2(Math.sin(f), Math.cos(f)); k.yon += f * (1 - Math.exp(-9 * dt)); k.fz = (k.fz || 0) + dt * (yur ? 5.2 * (k.hiz || 1.7) : 0); const s = yur ? Math.sin(k.fz) : 0, kon = this.konusan === k.id;
      /* kendi canlandırması olan (Teneke: tekerlekli) yerden kalkmaz; ritmi yayı alır */ k.a.position.set(k.yer.x, k.yer.y + (yur && !k.kare ? Math.abs(s) * .045 : 0), k.yer.z); k.a.rotation.y = k.yon; k.a.rotation.z = 0; k.a.rotation.x = yur && !k.kare ? s * .035 : 0; 
      /* insan: adımlar gidilen yola göre atılır (k.kosu: yerinde koşu hızı) */ if (k.a.kollar && k.a.govde && !k.kare) { const e0 = k.son || (k.son = k.yer.clone()), e = Math.hypot(k.yer.x - e0.x, k.yer.z - e0.z); k.a.position.y = k.yer.y; const w = window.YURUYUS.adim(k.a, { dt: this.hizli ? 0 : dt, yol: k.kosu ? k.kosu * dt : e < 1 && (yur || Math.abs(k.yer.y - e0.y) < 1e-4) ? e : 0, dik: yur ? k.yer.y - e0.y : 0, kol: !k.elde }); e0.copy(k.yer); JEST.insan(k.a, { kon: kon && !yur, dt: this.hizli ? 0 : dt, t: this.t, w, kol: !k.elde, bak: yur ? 0 : this._bakis(k) }); return; }
      if (k.kare) k.kare(k, { yur, s, kon, t: this.t, dt, bak: yur ? 0 : this._bakis(k) }); else if (!k.elde) k.a.kollar.forEach((q, i) => q.rotation.z = yur ? (i ? s : -s) * .55 : kon && i ? .5 + Math.sin(this.t * 4.2) * .16 : Math.sin(this.t * 1.7 + i) * .025); }
    /** Bakış: dinleyen konuşana, konuşan son konuştuğu kişiye başını çevirir (boyun payı kadar); konuşma bitince önüne bakar */
    _bakis(k) { const s = this.konusan; if (s && this.kisi[s] && s !== this._kn) { this._kd = this._kn; this._kn = s; } if (s) this._kt = this.t; else if (this.t - (this._kt || -9) > 2.5) return 0; const q = this.kisi[k.id === this._kn ? this._kd || (k.id === 'teneke' ? null : 'teneke') : this._kn]; if (!q || q === k || !q.a.visible) return 0; const f = Math.atan2(k.yer.z - q.yer.z, q.yer.x - k.yer.x) - k.yon, a = Math.atan2(Math.sin(f), Math.cos(f)); return Math.abs(a) > 2.1 ? 0 : Math.max(-.7, Math.min(.7, a * (k.id === this._kn ? .4 : .75))); }
    /** Kolu bir noktaya uzatır; null: indirir */
    uzan(id, nokta, i = 1) { const k = this.kisi[id]; if (!k.a.kollar) return; if (!nokta) { k.elde = false; const q = k.a.kollar[i]; q.rotation.set(0, 0, 0); q.scale.set(1, 1, 1); q.dn.scale.set(1, 1, 1); q.dn.rotation.x = -q.yan * .07; q.alt.rotation.set(0, 0, .16); return; } k.elde = true; this._kisiKare(k, 0); FZ.koluUzat(k.a, i, V3(...nokta)); }

    // ---------- konuşma ----------
    soyle(id, metin) { const k = this.kisi[id] || this.D.sesler[id]; if (this._durak() || this.hizli) return Promise.resolve(); if (k && k.a && k.a.hale) FZ.HK.selektor(k.a, metin); if (k && k.a) JEST.basla(k.a, metin); this.konusan = id; this.mesaj(''); this.$('#hkGec').classList.remove('hide'); this.$('#hkUst').style.zIndex = 5;
      return this.soz(r => { const e = el(`<div id="hkKonus" style="--r:${k.renk}"><b class="kim">${k.ad}</b><span></span><button class="son">Devam ▶</button></div>`, this.kok), s = e.querySelector('span'), duz = metin.split(/(<[^>]+>)/).flatMap(q => q[0] === '<' ? [q] : [...q]); let n = 0, son = 0;
        const bit = () => { clearInterval(z); YAZISES.bitir('hikaye'); e.remove(); this._gec = null; this.konusan = null; this.$('#hkGec').classList.add('hide'); r(); };
        const z = setInterval(() => { if (this.kapali) { YAZISES.bitir('hikaye'); return clearInterval(z); } if (CTL.dur) return YAZISES.bitir('hikaye'); if (!this.sariyor) YAZISES.basla('hikaye'); n = Math.min(duz.length, n + 2); s.innerHTML = duz.slice(0, n).join(''); if (n - son > 3 && n < duz.length) { son = n; YAZISES.tus(); } if (n >= duz.length) { clearInterval(z); YAZISES.bitir('hikaye'); this.konusan = null; } }, 34);
        s.innerHTML = ''; this._gec = bit; e.onclick = () => { if (n < duz.length) { n = duz.length; s.innerHTML = metin; YAZISES.bitir('hikaye'); } else { SFX.click(); bit(); } }; }); }
    /** Bulmaca sürerken görünen kısa söz; oyunu durdurmaz */
    mesaj(m, kim = 'Teneke', iyi) { this._hm = false; const e = this.$('#hkMesaj'); clearTimeout(this._mz); e.classList.toggle('hide', !m); e.classList.toggle('y', !!iyi); if (m) { e.innerHTML = `<b>${kim}:</b> ${m}`; this._mz = setTimeout(() => e.classList.add('hide'), 9000); } }
    gorev(m, ust = 'BULMACA') { this.$('#hkGorev').innerHTML = m ? `<small>${ust}</small>${m}` : ''; }
    alt(html) { const a = this.$('#hkAlt'); a.innerHTML = html; return a; }

    // ---------- bulmaca ----------
    /* YILDIZ: 6 soru = 6 yıldız. Çözülen her soru 1 yıldızdır (kaç denemede çözüldüğü önemli değil); İleri ile atlanan soru yıldız vermez */
    _ys(b) { return this.D.bolumler.slice(0, b).reduce((t, q) => t + (q.yildiz || 1), 0); }
    yildizSayisi() { let n = 0; for (let i = 0; i < this.D.yildiz; i++) n += this.K.y[i] ? 1 : 0; return n; }
    _yildizCiz(yeni = -1) { this.$('#hkCanta').innerHTML = Array.from({ length: this.D.yildiz }, (_, i) => `<i class="${i === yeni ? 'yeni' : ''}">${YILDIZLAR(this.K.y[i] ? 1 : 0, 1)}</i>`).join(''); }
    async bulmaca(B, oyna) { this.hizli = false; if (this._yb !== this.bno) { this._yb = this.bno; this._yn = 0; } const sira = this._ys(this.bno) + this._yn++; if (this._durak()) { if (B.sarildi) B.sarildi(); else await oyna(this.B = { hata: 0, ip: 0 }); return; } this.B = Object.assign({ hata: 0, ip: 0 }, B); this.gorev(B.gorev, B.ad); this.$('#hkIpucu').classList.remove('hide'); this.bulmacada = true; if (!$('notlar').classList.contains('hide')) notAc(true); await oyna(this.B); this.bulmacada = false; this.$('#hkIpucu').classList.add('hide'); this.gorev(''); this.alt(''); this.mesaj('');
      const n = this.D.yildiz, eski = this.K.y[sira]; if (sira < n) this.K.y[sira] = 1; yazKayit(); this._yildizCiz(sira); this.bas = null; SFX.win(); try { fxDogru(); } catch (e) { /* konfeti kapalı */ }
      this.mesaj(`Doğru! ${sira + 1}. soruyu ${eski ? 'yeniden ' : ''}çözdünüz${eski ? '' : ', <b>1 yıldız</b> kazandınız'}. ${n} yıldızdan <b>${this.yildizSayisi()}</b> tanesi sizde.`, 'Teneke', true); await this.bekle(1.7); this.mesaj(''); }
    yanlis(m) { if (this.B) this.B.hata++; SFX.bad(); this.mesaj(m); this._hm = true; this.sars = .4; }
    /** Ekranda önceki yanlışın uyarısı kaldıysa siler (yeni deneme başlarken) */
    hataSil() { if (this._hm) this.mesaj(''); }
    /** Oyunun bilgi kaydı (hikaye_bilgi.js): nasıl oynanır, ek bilgiler. Oyun başlamadıysa bölümün sıradaki oyunu */
    _bilgi(ad) { return FZ.HO.BILGI && FZ.HO.BILGI[String(ad || '').split('·').pop().trim()] || {}; }
    /** Teneke'ye sor: ilk basışta oyunun NASIL OYNANDIĞINI anlatır, sonraki basışlarda ipucu verir */
    _ipucu() { const B = this.B; if (!B) return; const n = this._bilgi(B.ad).nasil, i = typeof B.ipucu === 'function' ? B.ipucu() : B.ipucu || [], L = n ? ['🎮 <b>Nasıl oynanır?</b> ' + n, ...i] : i, k = Math.min(B.ip, L.length - 1); this.mesaj(L[k] + (n && !k ? ' <small style="opacity:.7">(İpucu için bir daha sorun. Formüller Notlar’da.)</small>' : i.length > 1 ? ` <small style="opacity:.7">(${i.length} ipucundan ${k + (n ? 0 : 1)}.)</small>` : '')); clearTimeout(this._mz); this._mz = setTimeout(() => this.$('#hkMesaj').classList.add('hide'), 16000); B.ip++; tone(740, .12, { type: 'square', vol: .04 }); }

    /** NOTLAR düğmesi: bu oyunu geçmek için gereken her şey (verilenler, yasa ve formüller, düşünme sırası). Sonucu yazmaz */
    notlar() { this.$('#hkMesaj').classList.add('hide'); const D = this.D, i = Math.min(this.bno || 0, D.bolumler.length - 1), b = D.bolumler[i] || {}, s = (b.b && b.b.sayfa) || b.sayfa, B = this.bulmacada && this.B, X = this._bilgi(B ? B.ad : ''), nt = m => `<div class="nt-m"><div>${m}</div></div>`, bas = (m, r = '#fde047') => `<div class="nt-k" style="color:${r};margin-top:12px">${m}</div>`; let h = '';
      if (B) { h += `<div class="nt-k">${B.ad} · VERİLENLER</div>` + nt(this.$('#hkGorev').innerHTML.replace(/<small>.*?<\/small>/, '')); const e = this.etk.filter(q => q.d.offsetWidth && /\d/.test(q.d.textContent) && !/\?/.test(q.d.textContent)).map(q => q.d.innerHTML); if (e.length) h += nt('Sahnede yazan değerler: ' + e.join(' &nbsp;·&nbsp; ')); } else h += `<div class="nt-k">BÖLÜM ${i + 1} · ${b.ad || ''}</div>` + nt('Bu bölümdeki oyunu geçmek için bilmeniz gerekenler aşağıda. Oyun başlayınca verilen değerler de buraya yazılır.');
      const bil = X.bilgi || []; if (s || bil.length) h += bas('FİZİK YASASI VE FORMÜLLER') + (s ? nt(`<b>${s[0]}</b><br>${s[1]}`) : '') + bil.map(nt).join('');
      if (B) { const L = typeof B.ipucu === 'function' ? B.ipucu() : B.ipucu || []; if (L.length) h += bas('ÇÖZÜM YOLU · ADIM ADIM') + L.map((m, k) => nt(`<b>${k + 1}.</b> ${m}`)).join(''); }
      const es = D.bolumler.slice(0, i).map(q => (q.b && q.b.sayfa) || q.sayfa).filter(Boolean).reverse(); if (es.length) h += bas('ÖNCEKİ BÖLÜMLERDEN') + es.map(q => nt(`<b>${q[0]}</b><br>${q[1]}`)).join('');
      return h + bas('GENEL') + (D.notlar || []).map(nt).join(''); }

    // ekran ↔ sahne
    px(e) { return EKRAN.px(e); }
    ekran(v) { p_.copy(v).applyMatrix4(this.g.matrixWorld).project(cam); return { x: EKRAN.x(p_), y: EKRAN.y(p_), on: p_.z < 1 }; }
    duzlem(p, n, w) { EKRAN.nd(p, nd); isin.setFromCamera(nd, cam); dz.setFromNormalAndCoplanarPoint(n, w); return isin.ray.intersectPlane(dz, V3()); }
    etiket(html, v, sinif = '') { const e = { v, h: html, d: el(`<div class="hkE ${sinif}">${html}</div>`, this.kok), yaz: h => { if (h !== e.h) { e.h = h; e.d.innerHTML = h; e.w = 0; } }, sil: () => { e.d.remove(); const i = this.etk.indexOf(e); if (i >= 0) this.etk.splice(i, 1); } }; this.etk.push(e); return e; }
    _etiket() { for (const e of this.etk) { const p = this.ekran(typeof e.v === 'function' ? e.v() : e.v); if (!e.w) { e.w = e.d.offsetWidth; e.yk = e.d.offsetHeight; } e.d.style.transform = p.on && !e.gizli ? `translate(${(p.x - e.w / 2).toFixed(1)}px,${(p.y - e.yk / 2).toFixed(1)}px)` : 'translate(-4000px,0)'; } }

    /** Sahnedeki bir yere dokunulmasını bekler */
    dokun(v, yazi, r = 130) { if (this._durak() || this.hizli) return Promise.resolve(); return this.soz(bit => { const e = this.etiket(yazi, v, 'dk'), son = () => { this.bas = null; e.sil(); const t = this.kisi.teneke; /* Teneke'nin kolu uzanmışsa eli gerçekten o noktaya değer */ if (!t || !t.a.visible || t.uzat !== 1) { SFX.clack(); return bit(); } const n = V3().copy(typeof v === 'function' ? v() : v), b = t.a.kol[1].getWorldPosition(V3()).lerp(n, .25); let k = 0; t.tut = [null, () => b.clone().lerp(n, k)]; this.canlandir(.4, q => { k = q; }).then(() => { SFX.clack(); setTimeout(() => { t.tut = null; }, 500); bit(); }); }; e.d.style.pointerEvents = 'auto'; e.d.style.cursor = 'pointer'; e.d.onclick = son; this.bas = p => { const q = this.ekran(typeof v === 'function' ? v() : v); if (Math.hypot(p.x - q.x, p.y - q.y) > r) return null; son(); return {}; }; }); }

    /** Sürükle–yerleştir. parca: { id, g (yer = duracağı nokta), ad, cok (raftan sınırsız alınır), yap() (cok ise yeni kopya) } · yuva: { id, p, kabul(parca) }
     *  tur 'hemen': yanlış yuvaya bırakılan parça geri döner, olmadi(parca, yuva) çağrılır · tur 'sonra': her parça her yuvaya konur, degisti(yuvalar) bakar */
    tasi({ parcalar, yuvalar, tur = 'hemen', olmadi, oldu, degisti, bitti, yakin = 105, etiketAlt = .42, onde = .25, cerceve = null, kutu = null, cozum }) { return this.soz(bit => {
      const N = [], halka = new T.TorusGeometry(.23, .022, 8, 36), hm = new T.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: .95, toneMapped: false, depthTest: false }); yuvalar.forEach(y => { y.p = V3(...y.p); y.halka = new T.Mesh(halka, hm); y.halka.position.copy(y.p); y.halka.position.z += .06; y.halka.visible = false; y.halka.renderOrder = 20; y.halka.userData.golgesiz = true; y.halka.castShadow = false; this.g.add(y.halka); });
      const ekle = (P, g) => { const n = { P, id: P.id, g, ev: P.g.position.clone(), yuva: null, s0: g.scale.x }; if (P.ad && g === P.g) { n.e = this.etiket(P.ad, () => p_.copy(n.ev).add({ x: 0, y: -etiketAlt, z: 0 }).clone()); } N.push(n); return n; }; parcalar.forEach(P => ekle(P, P.g));
      const git = (n, h, sn = .28) => { const a = n.g.position.clone(); n.yolda = true; return this.canlandir(sn, k => { n.g.position.lerpVectors(a, h, yum(k)); if (k >= 1) n.yolda = false; }); }, yok = n => { this.g.remove(n.g); N.splice(N.indexOf(n), 1); };
      // yuvaya oturma: parça çerçeveden büyükse küçülür; bakış açısı yüzünden kaymasın diye merkezi, kamera ile çerçeve ortasını birleştiren doğrunun üstüne konur
      const otur = (n, y) => { const g = n.g; g.scale.setScalar(n.s0); if (cerceve === null) return y.p; const eski = g.position.clone(); g.position.set(0, 0, 0); g.updateMatrixWorld(true); const b = new T.Box3(), k = new T.Box3(); g.traverse(q => { if (q.isMesh && !q.userData.golgesiz) { q.geometry.computeBoundingBox(); b.union(k.copy(q.geometry.boundingBox).applyMatrix4(q.matrixWorld)); } }); g.position.copy(eski); const w = b.getSize(V3()), o = b.getCenter(V3()), K = this.hp;
        const pay = z => (z - cerceve) / (K.z - cerceve); let e = 1; if (kutu) { const t = pay(y.p.z + b.max.z); e = Math.min(1, kutu[0] * (1 - t) / w.x, kutu[1] * (1 - t) / w.y); } g.scale.setScalar(n.s0 * e); const t = pay(y.p.z + (o.z + b.max.z) / 2 * e); return V3(y.p.x + (K.x - y.p.x) * t - o.x * e, y.p.y + (K.y - y.p.y) * t - o.y * e, y.p.z); };
      const tamam = () => { this.bas = null; yuvalar.forEach(y => this.g.remove(y.halka)); halka.dispose(); hm.dispose(); N.forEach(n => n.e && n.e.sil()); bit(N); };
      if (this.sariyor) { const ad = cozum && cozum(yuvalar); yuvalar.forEach((y, i) => { let n = N.find(q => !q.yuva && (ad ? q.id === ad[i] && q.P.cok : y.kabul(q))); if (!n) return; if (n.P.cok) { const g = n.P.yap(); this.g.add(g); n = ekle(n.P, g); } y.dolu = n; n.yuva = y; n.g.position.copy(otur(n, y)); if (oldu) oldu(n, y); }); if (degisti) degisti(yuvalar); return tamam(); }
      this.tasima = { N, yuvalar, birak: (n, y) => birak(n, y) };
      const birak = (n, y) => { yuvalar.forEach(q => { q.halka.visible = false; }); n.g.scale.setScalar(n.s0);
        if (!y) { if (n.P.cok) yok(n); else git(n, n.ev); if (degisti) degisti(yuvalar); return; }
        if (tur === 'hemen' && !y.kabul(n)) { git(n, n.ev); if (olmadi) olmadi(n, y); return; }
        if (y.dolu && y.dolu !== n) { const d = y.dolu; d.yuva = null; if (d.P.cok) yok(d); else git(d, d.ev); }
        y.dolu = n; n.yuva = y; if (n.e) { n.e.sil(); n.e = null; } SFX.snap(); git(n, otur(n, y), .16); if (oldu) oldu(n, y); if (degisti) degisti(yuvalar); if (bitti ? bitti(yuvalar) : yuvalar.every(q => q.dolu)) { this.bas = null; setTimeout(tamam, 450); } };
      this.bas = p => { let s = null, en = 95; N.forEach(n => { if (n.yolda || n.kilit || (tur === 'hemen' && n.yuva)) return; const q = this.ekran(n.g.position), m = Math.hypot(q.x - p.x, q.y - p.y); if (m < en) { en = m; s = n; } }); if (!s) return null;
        if (s.P.cok && !s.yuva) { const g = s.P.yap(); g.position.copy(s.ev); this.g.add(g); s = ekle(s.P, g); } if (s.yuva) { s.yuva.dolu = null; s.yuva = null; if (degisti) degisti(yuvalar); } SFX.click(); this.hataSil(); s.g.scale.setScalar(s.s0 * 1.14); yuvalar.forEach(y => { y.halka.visible = !y.dolu; });
        const n = V3(0, 0, 1), w = s.g.position.clone(); w.z = Math.max(w.z, yuvalar[0].p.z) + onde; let son = p;
        const tut = q => { son = q; const v = this.duzlem(q, n, w); if (v) s.g.position.copy(v); yuvalar.forEach(y => { const e = this.ekran(y.p); y.halka.scale.setScalar(Math.hypot(e.x - q.x, e.y - q.y) < yakin ? 1.35 : 1); }); }; tut(p);
        return { tut, birak: () => { let y = null, m = yakin; yuvalar.forEach(q => { if (tur === 'hemen' && q.dolu) return; const e = this.ekran(q.p), a = Math.hypot(e.x - son.x, e.y - son.y); if (a < m) { m = a; y = q; } }); birak(s, y); } }; }; }); }

    // ---------- günlük, çanta ----------
    pencere(html, dugme, sinif = '', durak = true) { if (durak && this._durak()) return Promise.resolve(0); return this.soz(r => { const e = el(`<div class="hkO"><div class="kg ${sinif}">${html}<div class="alt">${dugme.map(([t, c], i) => `<button data-i="${i}" class="${c || ''}">${t}</button>`).join('')}</div></div></div>`, this.kok); e.querySelectorAll('.alt button').forEach(b => b.onclick = () => { SFX.click(); e.remove(); r(+b.dataset.i); }); }); }
    async sayfa(ad, html, sessiz) { this.gunluk.push({ ad, html }); this.$('#hkGun').textContent = `📖 Günlük (${this.gunluk.length})`; if (sessiz) return; this.hizli = false; if (!this.sariyor) SFX.ding(); await this.pencere(`<h2>📖 ${ad}</h2><div class="ic">${html}</div>`, [['Günlüğe koy ✓', 'ana']]); }
    gunlukAc() { if (this.$('.hkO')) return; this.pencere(`<h2>📖 Profesör Deniz’in günlüğü</h2><div class="ic">${this.gunluk.length ? this.gunluk.map(s => `<div class="sf"><b style="font-size:32px;color:#7a3b10">${s.ad}</b>${s.html}</div>`).join('') : 'Günlük şimdilik boş. Bulmacaları çözdükçe sayfaları bulacaksınız.'}</div>`, [['Kapat', '']], '', false); }
    parca(i, sessiz) { this.cantaDolu.add(i); if (!sessiz) { SFX.ok(); this.mesaj(`${this.D.esya || 'Teleskobun parçasını buldunuz'}: <b>${this.D.parcalar[i]}</b>`, this.D.canta, true); } }

    // ---------- akış ----------
    /** Bölüm listesi. ilk: serüven açılırken (Kaldığım yerden / Baştan başla), yoksa oyun sırasında (Kapat) */
    bolumSec(ilk) { const D = this.D, K = this.K, L = D.bolumler, dev = K.b > 0 && K.b < L.length, bu = ilk ? (dev ? K.b : -1) : this.bno;
      const p = this.pencere(`<h2>${D.ad}</h2><div class="ic">${ilk ? 'İstediğiniz bölümden başlayabilirsiniz.' : 'Gitmek istediğiniz bölüme dokunun.'}<div class="bl">${L.map((b, i) => `<button data-b="${i}" class="${i === bu ? 'bu' : ''}"><b>${i + 1}</b><span>${b.ad}</span>${Array.from({ length: b.yildiz || 1 }, (_, j) => YILDIZLAR(K.y[this._ys(i) + j] ? 1 : 0, 1)).join('')}</button>`).join('')}${D.bonus ? `<button data-b="${L.length}" class="${bu === L.length ? 'bu' : ''}" ${K.bitti ? '' : 'disabled style="opacity:.55"'}><b>${K.bitti ? '🎟️' : '🔒'}</b><span>${D.bonus.ad}${K.bitti ? '' : ' (serüven bitince açılır)'}</span></button>` : ''}</div></div>`, ilk ? (dev ? [['Baştan başla', ''], ['Kaldığım yerden devam ▶', 'ana']] : [['Baştan başla ▶', 'ana']]) : [['Kapat', '']], 'koyu', false);
      this.kok.lastElementChild.querySelectorAll('[data-b]').forEach(b => { b.onclick = () => { SFX.click(); FZ.HIKAYE.git(+b.dataset.b); }; }); return p; }
    async basla() { const D = this.D, K = this.K; let i = 0; if (D.kisiler) D.kisiler(this); if (this.hedef) i = this.hedef.b; else { const dev = K.b > 0 && K.b < D.bolumler.length, c = await this.bolumSec(true); if (dev && c === 1) i = K.b; }
      for (let j = 0; j < i; j++) if (D.bolumler[j].ozet) D.bolumler[j].ozet(this);
      for (; i < D.bolumler.length; i++) { this.bno = i; this.hizli = false; this.dn = 0; if (this.hedef && this.hedef.b === i) this._sar(this.hedef.d); $('tNo').textContent = `BÖLÜM ${i + 1}`; $('tTitle').textContent = D.bolumler[i].ad; baslikSigdir(); await D.bolumler[i].oyna(this); if (this.sariyor) this._sarBit(); K.b = i + 1; if (K.b === D.bolumler.length) { K.b = 0; K.bitti = 1; } yazKayit(); }
      if (this.hedef && this.hedef.b > D.bolumler.length - 1 && D.bonus) { /* serüven bitince açılan ek bölüm: yıldız ve kayıt değiştirmez */ this.bno = D.bolumler.length; this.hizli = false; $('tNo').textContent = 'EK BÖLÜM'; $('tTitle').textContent = D.bonus.ad; baslikSigdir(); await D.bonus.oyna(this); }
      await this.son(); }
    async son() { const n = this.D.yildiz, y = this.yildizSayisi(), ek = Array.from({ length: n }, (_, i) => i).filter(i => !this.K.y[i]), is = [() => startMission(this.M)], dg = [[ek.length ? '↺ Baştan' : '↺ Baştan oyna', '']], ekle = (t, c, f) => { dg.push([t, c]); is.push(f); }; if (ek.length) ekle(`⭐ ${ek[0] + 1}. soruyu çöz`, 'ana', () => { let b = 0; while (this._ys(b + 1) <= ek[0]) b++; FZ.HIKAYE.git(b); }); if (this.D.bonus) ekle(this.D.bonus.dugme, ek.length ? '' : 'ana', () => FZ.HIKAYE.git(this.D.bolumler.length)); ekle(ek.length ? '☰ Menü' : '☰ Menüye dön', ek.length || this.D.bonus ? '' : 'ana', () => toMenu()); this.hizli = false; SFX.win(); const c = await this.pencere(`<h2>${this.D.son[0]}</h2><div class="ic" style="text-align:center">${this.D.son[1]}<div class="yz" style="font-size:64px;margin:14px 0">${YILDIZLAR(y, n)}</div>${ek.length ? `<b>${n} yıldızdan ${y} tanesi sizde.</b> Atladığınız ${ek.map(i => i + 1).join(', ')}. ${ek.length > 1 ? 'soruları' : 'soruyu'} çözünce ${ek.length > 1 ? 'yıldızları' : 'yıldızı'} gelir.` : `<b>${n} sorunun hepsini çözdünüz, bütün yıldızlar sizin!</b>`}</div>`, dg, 'koyu', false); is[c](); }
  }

  // ===================== MOTOR =====================
  class HikayeMotoru extends Motor {
    constructor() { super('hikaye', 'bulmacalı serüven oyunları: konuşma, bulmaca, ipucu, günlük, kayıt'); this.oyun = null; this.liste = [];
      /* bulmaca sürerken boş yere dokunmak kamerayı çevirmez: pano hep karşıda kalır */
      stage.addEventListener('pointerdown', e => { const O = this.oyun; if (!O || !O.bas || e.target.id !== 'gl' || e.button || CTL.dur) return; const t = O.bas(O.px(e)); if (!t) { if (O.bulmacada) { e.stopPropagation(); e.preventDefault(); } return; } e.stopPropagation(); e.preventDefault(); if (!t.tut) return; const id = e.pointerId;
        const h = q => { if (q.pointerId === id && !O.kapali) t.tut(O.px(q)); }, b = q => { if (q.pointerId !== id) return; removeEventListener('pointermove', h); removeEventListener('pointerup', b); removeEventListener('pointercancel', b); if (!O.kapali) t.birak(); }; addEventListener('pointermove', h); addEventListener('pointerup', b); addEventListener('pointercancel', b); }, true); }
    sahneOnce() { this.kapat(); }
    kapat() { const o = this.oyun; this.oyun = null; if (o) o.kapat(); }
    ekle(sinav, konu, D) { const mot = this, h = FZ.HAZIR[sinav + '|' + konu]; h.hikaye = h.hikaye || [];
      const taban = FZ.sahne({ kur: g => { g.userData.cevre = 'hikaye'; const L = [0, 1].map(() => { const l = new T.PointLight(0xffc98a, 0, 14, 1.6); g.add(l); return l; }); return { L }; }, icon: D.ikon, plate: [18, 14, 0, 0], cam: [[0, 3, 8], [0, 1.4, 0]], takip: () => null, tick: (S, dt) => { if (mot.oyun) mot.oyun.kare(Math.min(dt, .12)); } });
      const M = FZ.ders(taban, { yk: 'HK-' + D.kod, no: h.hikaye.length + 1, hikaye: true, yildizSay: D.yildiz, etiketAd: 'HİKÂYE', etiketRenk: '#a855f7', icon: D.ikon, name: D.ad, task: D.ozet, data: [], notlar: D.notlar, steps: [{ sub: '', ozel: (S, m) => mot.ac(m, D) }],
        kamOzel() { const o = mot.oyun; if (!o) return null; if (o.goz) return o.goz(); const s = o.sars > 0 ? Math.sin(o.t * 60) * .02 * o.sars : 0; if (o.sars > 0) o.sars -= .02; return { p: V3(o.kp.x + s, o.kp.y, o.kp.z), l: o.kl }; } }); h.hikaye.push(M); FZ.GRUPLAR.add(M.group); this.liste.push(M); return M; }
    /** Bölüm b'nin d. durağına gider (1: bölümün başı) */
    git(b, d = 1) { const o = this.oyun; if (!o) return; if (CTL.dur) setDur(false); this.ac(o.M, o.D, { b, d }); }
    /** Geri / İleri sarma: bir önceki ya da sonraki durak; bölüm başında geri, önceki bölümün başına gider */
    adim(yon) { /* yolculuk sürerken İleri: yolu geçer (yolu başa sarmaz) */ if (yon > 0 && this.oyun && this.oyun._yolda) return this.oyun.$('#hkGec').onclick(); const o = this.oyun; if (!o || o.bno === undefined || o.sariyor) return; SFX.click(); if (yon > 0 && o.bno >= o.D.bolumler.length) return; if (yon > 0) this.git(o.bno, o.dn + 1); else if (o.dn > 1) this.git(o.bno, o.dn - 1); else this.git(Math.max(0, o.bno - 1)); }
    ac(M, D, hedef) { this.kapat(); ['board', 'qc', 'go', 'ozelPanel'].forEach(i => { const e = document.getElementById(i); if (e) e.classList.add('hide'); }); panelDuzen(); CAM.gvo = CAM.vo = 0; const o = this.oyun = new Oyun(M, D, hedef); o.L = M.nes.L; o.L.forEach(l => { l.intensity = 0; }); o.basla().catch(e => SISTEM.hata('hikâye', e)); }
    yildiz(M) { const D = KAYIT[M.yk.slice(3)] || { y: {} }, n = Object.values(D.y).reduce((a, b) => a + b, 0); return `${YILDIZLAR(n, M.yildizSay)}${D.bitti ? ' · ✓ bitti' : D.b ? ' · sürüyor' : ''}`; }
    sifirla() { for (const k in KAYIT) delete KAYIT[k]; yazKayit(); }
    rapor() { return { hikaye: this.liste.length, acik: !!this.oyun }; }
  }
  FZ.HIKAYE = new HikayeMotoru();
  const eski = FZ.LAB.kapat; FZ.LAB.kapat = () => { eski(); FZ.HIKAYE.kapat(); };
  const sf = FZ.LAB.sifirla; FZ.LAB.sifirla = () => { sf(); FZ.HIKAYE.sifirla(); };
})();
