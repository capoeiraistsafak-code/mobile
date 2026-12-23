/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// ÇEKİRDEK — bütün programın ortak temeli. Her şey üç nesneden türer ya da onlara bağlanır:
//   Motor  : bir işi tek yerden yöneten parça (hız, akış, grafik, vektör oku, LED rota, takma, yazım…). Ortak kancaları: sahneOnce(M), sahneAc(M, cam), rapor()
//   Sahne  : ekranda açılan her şeyin (konu anlatımı, hikâye, laboratuvar, sistemi yorumla, soru çözümü) temeli. FZ.sahne({...}) bir Sahne üretir; ders ve görev ondan türer.
//   Sistem : motorların listesi, sahne açılış sırası ve ana döngünün aşamaları. Tek örneği: SISTEM
// Yeni motor : class X extends Motor { constructor() { super('ad', 'ne iş yapar'); } sahneAc(M, cam) {…} }  →  konular/sistem.js listesine bir satır
// Yeni sahne : FZ.sahne({ kur(g), S0, tick(S, dt, nes), cam, plate, … })  →  hız, gölge, kamera, ortam, hata koruması kendiliğinden gelir
// Yeni kare işi: SISTEM.asama('ad', k => {…}, 'şu aşamadan önce')  →  ayrı requestAnimationFrame döngüsü açılmaz
(function () {
  class Motor {
    constructor(ad, gorev) { this.motorAd = ad; this.motorGorev = gorev; }
    /** Yeni sahneye geçilirken, eski sahne kapanmadan */
    sahneOnce() {}
    /** Yeni sahne kurulup görünür olunca */
    sahneAc() {}
    /** Denetim için durum bilgisi */
    rapor() { return null; }
  }

  class Sistem {
    constructor() { this.motorlar = new Map(); this.asamalar = []; this.sure = {}; this.hatalar = []; this._gorulen = new Set(); }
    /** Motoru listeye alır. gerekli: motorda bulunması zorunlu işlevler (eksikse programın açılışında bildirilir) */
    bagla(ad, nesne, { gorev = '', dosya = '', gerekli = [], sahneOnce, sahneAc } = {}) {
      if (!nesne) { this.hata('bağlama', new Error(`${ad} motoru yüklenmemiş (${dosya})`)); return nesne; }
      const eksik = gerekli.filter(f => typeof nesne[f] !== 'function'); if (eksik.length) this.hata('bağlama', new Error(`${ad} motorunda eksik işlev: ${eksik.join(', ')} (${dosya})`));
      const M = nesne instanceof Motor; this.motorlar.set(ad, { nesne, gorev: gorev || (M && nesne.motorGorev) || '', dosya, sahneOnce: sahneOnce || (M ? m => nesne.sahneOnce(m) : null), sahneAc: sahneAc || (M ? (m, c) => nesne.sahneAc(m, c) : null) }); return nesne; }
    al(ad) { const m = this.motorlar.get(ad); return m ? m.nesne : null; }
    _kanca(k, ...a) { this.motorlar.forEach((m, ad) => { if (m[k]) try { m[k](...a); } catch (e) { this.hata(ad + '.' + k, e); } }); }
    sahneOnce(M) { this._kanca('sahneOnce', M); }
    sahneAc(M, cam) { this._kanca('sahneAc', M, cam); }

    // ---------- ANA DÖNGÜ ----------
    /** Her karede sırayla çalışan aşama; once verilirse o aşamanın önüne girer */
    asama(ad, is, once) { const a = { ad, is }, i = once ? this.asamalar.findIndex(q => q.ad === once) : -1; if (i < 0) this.asamalar.push(a); else this.asamalar.splice(i, 0, a); this.sure[ad] = 0; }
    /** Bir aşamadaki hata öbürlerini ve programı durdurmaz */
    kare(k) { let t = performance.now(); for (const a of this.asamalar) { try { a.is(k); } catch (e) { this.hata(a.ad, e); } const s = performance.now(); this.sure[a.ad] += (s - t - this.sure[a.ad]) * 0.05; t = s; } }
    /** Aynı hata bir kez bildirilir (her karede yinelenip programı yavaşlatmaz) */
    hata(yer, e) { const k = yer + ': ' + (e && e.message); if (this._gorulen.has(k)) return; this._gorulen.add(k); this.hatalar.push(k); console.error('SİSTEM ' + k, e); setTimeout(() => { throw e; }); }

    // ---------- DENETİM ----------
    /** Konu kaydındaki her kartın temel koşulları; eksikler listesi döner */
    kartDenetle(M) { const E = []; if (!(M instanceof Sahne)) E.push('Sahne\'den türemiyor (FZ.sahne ile kurulmalı)'); if (!M.group) E.push('group yok'); if (!M.name) E.push('name yok'); if (!M.task) E.push('task yok'); if (!Array.isArray(M.steps)) E.push('steps yok');
      for (const f of ['reset', 'tick', 'qp']) if (typeof M[f] !== 'function') E.push(f + ' yok'); return E; }
    rapor() { const o = { motor: this.motorlar.size, sure: {}, hatalar: this.hatalar.slice() }; for (const a in this.sure) o.sure[a] = +this.sure[a].toFixed(2); this.motorlar.forEach((m, ad) => { if (m.nesne instanceof Motor) { const r = m.nesne.rapor(); if (r) o[ad] = r; } }); return o; }
  }

  // Bütün sahnelerin temeli. o: konu dosyasının verdiği tanım; arac: ana programın işlevleri (index.html bir kez verir)
  class Sahne {
    constructor(o, g) { this.group = g; this.icon = o.icon || '🔬'; this.data = o.data || []; this.notlar = o.notlar; this.takipFn = o.takip || null; this._t = { o, nes: null }; }   // _t: ders ve görevler aynı sahneyi paylaşır
    /** Sahnenin nesneleri: konu İLK KEZ açıldığında kurulur, sonra saklanıp yeniden kullanılır */
    get nes() { const t = this._t; return t ? t.nes || (t.nes = (t.o.kur ? t.o.kur(this.group) || {} : {})) : undefined; }
    reset() { const o = this._t.o, nes = this.nes, A = Sahne.arac; this.S = Object.assign({ t: 0 }, o.S0 ? o.S0() : {});
      A.setPlate(...(o.plate || [12, 8, 0, 0])); const c = o.cam || [[0, 6, 14], [0, 1.5, 0]]; A.camGoal(c[0], c[1], true);
      this.sesTur = o.ses || null; this.snd = o.ses ? A.loopSnd(o.ses) : { set() {}, stop() {} }; if (o.basla) o.basla(this.S, nes); }
    tick(dt) { const S = this.S, o = this._t.o, nes = this.nes; S.t += dt; S.ses = null; if (o.tick) o.tick(S, dt, nes); const z = S.ses || [0, 0]; this.snd.set(z[0], z[1]); this.camFor(); }
    qp(at) { const o = this._t.o; return o.qp ? o.qp(at, this.S, this.nes) : new THREE.Vector3(0, 3, 0); }
    camFor() { const o = this._t.o; if (o.cam2) { const c = o.cam2(this.S); if (c) Sahne.arac.camGoal(c[0], c[1], false); } if (window.AKIS) AKIS.kamera(this); }   // AKIŞ MOTORU: kamera takibi
    /** Bu sahne üzerinde yeni bir kart (ders ya da görev) */
    kart(a, ders) { return Object.assign(Object.create(this), a, { ders, kisa: a.kisa || a.task, data: a.data || this.data, notlar: a.notlar || this.notlar }); }
    /** Kendi reset/tick'ini yazan elle kurulmuş sahneyi de aynı temele bağlar */
    static bagla(M) { return M instanceof Sahne ? M : Object.setPrototypeOf(M, Sahne.prototype); }
  }
  Sahne.arac = {};
  Object.assign(window, { Motor, Sistem, Sahne, SISTEM: new Sistem() });
})();
