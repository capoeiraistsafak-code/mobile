/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// HIZ MOTORU — programı hızlı tutan her şey tek nesnede: HIZ (HizMotoru sınıfı, FZ.HIZ). Hızla ilgili değişiklik yalnız bu dosyada yapılır.
// Yeni sahne, soru, deney ya da model eklenince KENDİLİĞİNDEN çalışanlar (konu dosyasında bir şey yazmak gerekmez):
//   1) Isıtma   : sahne açılırken bütün malzemeler arka planda derlenir; hazır olana kadar eski görüntü kalır, program donmaz.
//   2) Gölge    : gölge haritası yalnız gölge düşüren bir cisim yer, biçim ya da görünürlük değiştirince çizilir (duran sahnede hiç çizilmez).
//   3) Kademe   : cihaz yavaşsa çözünürlük ve gölge düşer, uzun süre rahatsa bir basamak geri çıkar; son kademe saklanır.
//   4) Sabitler : FZ.sabit(grup) ile işaretlenen dekor, sahne açılırken tek parçaya toplanır.
// Konu dosyasında KULLANILACAK araçlar:
//   FZ.sabit(grup)                    : grubun içi birbirine göre hiç kımıldamıyor. İçinde oynayan alt parça varsa ona parca.userData.oynar = true yazılır.
//   HIZ.birlestir(kap, liste)         : kap'ın çocuklarını (ya da listedekileri) hemen birleştirir · HIZ.duzle(kap) : iç içe gruplarıyla birlikte
//   HIZ.duzle(kap, true)              : kaynaştırma; rengi, pürüzü ve metalliği farklı parçalar da tek çizim olur (Teneke, taşıtlar gibi malzemesi değişmeyen modeller)
//   HIZ.bosta(function* () { … yield; … return sonuc; }) : ağır hesabı boş zamanda parça parça yapar; is.al() sonucu verir (yetişmediyse kalanını o an bitirir)
//   HIZ.oku(hedef, en, boy)           : ekran kartından bekletmeden okur; okuma.hazir() true olunca okuma.veri doludur
//   HIZ.seyrek(kac, is)               : işi kac karede bir yapar (sayfa ölçümleri bununla yapılır); dönen uyandir(n) sonraki n karede her kare çalıştırır
//   HIZ.rapor()                       : açık sahnenin çizim, üçgen ve gölge sayıları, sınırı aşanlar ve öneri
// Bütün sahnelerin denetimi: oyunlar/araclar/hiz_denetim.js
(function () {
  const T = window.THREE;
  class HizMotoru extends Motor {
    constructor() { super('hiz', 'derleme, gölge, kademe, birleştirme');
      this.oran = 1; this.kademe = 0; this.sabit = false;
      this.R = this.scene = this.sun = null; this.cevre = () => {}; this.sigdir = () => {};
      this._g = { say: 0, iz: -1, bekle: 0, zor: true, degisti: false, isik: [0, 0, 0, 0, 0, 0] };   // gölge
      this._k = { top: 0, say: 0, iyi: 0, dustu: 0 };                                               // kademe
      this._isi = null; this._es = null; this._bitti = new WeakSet(); this._bosIs = []; this._pbo = null;
      try { this.sabit = localStorage.getItem('ch_grafik') === 'yuksek'; } catch (e) { /* yok say */ }
    }
    /** Grafik motoru kurulurken bir kez çağrılır */
    bagla(R, scene, sun, { cevre, sigdir }) {
      this.R = R; this.scene = scene; this.sun = sun; this.cevre = cevre; this.sigdir = sigdir;
      R.debug.checkShaderErrors = false;   // derleme hata denetimi ekran kartını her derlemede bekletir
      R.domElement.addEventListener('webglcontextrestored', () => { sun.shadow.map = null; this._g.zor = true; });   // ekran kartı sıfırlanırsa gölge yeri baştan kurulur
      R.shadowMap.autoUpdate = false; setTimeout(() => this._bosDongu(), 900); }

    // ---------- SAHNE AÇILIŞI ve KARE ----------
    /** Sahne açılırken: sabit dekoru toplar, ortamı kurar, malzemeleri arka planda derlemeye başlar */
    sahneAc(M, cam) { try {
        this._sabitTopla(M.group); this.cevre(M);
        const kok = this.scene.children.filter(c => c === M.group || c.visible);
        this._isi = { L: this.derle(kok, cam, this.scene), t: performance.now() };
      } catch (e) { this._isi = null; console.warn('ısıtma: ' + e.message + (e.stack || '').split('\n')[1]); }
      this._g.zor = true; }
    /** Her karede tek çizim noktası. Sahne hazırlanıyorsa çizmez (en çok 1,5 s). arka: kart açık değil, sahne menünün koyu perdesinin ardında ağır ağır dönüyor; üç karede bir çizilir */
    ciz(cam, arka) { if (arka && !this._g.zor && (this._ar = (this._ar || 0) + 1) % 3) return false; const i = this._isi; if (i) { if (performance.now() - i.t < HizMotoru.BEKLE && !this.hazirMi(i.L)) return false; this._isi = null; }
      this._golge(); if (!this.sun.shadow.map) this._golgeYeri(); this.R.render(this.scene, cam); return true; }

    // ---------- 1) ISITMA ----------
    /** Verilen köklerdeki bütün malzemeleri (gizliler de) derlemeye başlar; hazirMi(kume) true olunca hepsi hazırdır */
    derle(kokler, cam, sahne) { const L = [].concat(kokler);
      return this.R.compile({ traverse: f => L.forEach(c => c.traverse(o => { if (o.material && o.geometry) f(o); })), traverseVisible() {} }, cam, sahne); }
    hazirMi(L) { const P = m => this.R.properties.get(m).currentProgram; if (this._es === null) this._es = !!this.R.extensions.has('KHR_parallel_shader_compile');
      if (this._es) L.forEach(m => { const q = P(m); if (!q || q.isReady()) L.delete(m); });
      else for (const m of L) { const q = P(m); L.delete(m); if (q && !this._bitti.has(q)) { this._bitti.add(q); q.getUniforms(); break; } }   // cihaz desteklemiyorsa her karede tek program
      return !L.size; }

    // ---------- 2) GÖLGE ----------
    golgeYenile() { this._g.zor = true; }
    _golge() { const g = this._g, S = this.scene; S.updateMatrixWorld(); let d = g.zor, n = 0, h = 0;
      S.traverseVisible(o => { if (!o.castShadow || !o.geometry) return; n++; h = (h * 31 + o.id) | 0; if (this._oynadi(o)) d = true; });
      const a = this.sun.position, b = this.sun.target.position, I = g.isik; if (I[0] !== a.x || I[1] !== a.y || I[2] !== a.z || I[3] !== b.x || I[4] !== b.y || I[5] !== b.z) { g.isik = [a.x, a.y, a.z, b.x, b.y, b.z]; d = true; }
      if (n !== g.say || h !== g.iz) { g.say = n; g.iz = h; d = true; }
      if (d) g.degisti = true; g.bekle++;
      if (g.degisti && (g.zor || g.bekle > HizMotoru.GOLGE_ARA[this.kademe])) { this.R.shadowMap.needsUpdate = true; g.degisti = g.zor = false; g.bekle = 0; } }
    _oynadi(o) { const m = o.matrixWorld.elements, k = o._gk || (o._gk = new Float64Array(14)), p = o.geometry.attributes.position;
      const v = (p ? p.version || 0 : 0) + (o.instanceMatrix ? o.instanceMatrix.version * 7 + o.count * 1e4 : 0) + o.geometry.drawRange.count % 1e6 * 1e-7 + (o.material.visible === false ? .5 : 0);
      let f = k[12] !== v || k[13] !== o.geometry.id; if (!f) for (let i = 0, j = 0; i < 15; i++) { if ((i & 3) === 3) continue; if (Math.abs(m[i] - k[j++]) > 2e-4) { f = true; break; } }
      if (f) { for (let i = 0, j = 0; i < 15; i++) if ((i & 3) !== 3) k[j++] = m[i]; k[12] = v; k[13] = o.geometry.id; } return f; }

    /** Gölge haritası yalnız derinlik olarak tutulur (16 bit: 60 m'de 1 mm). Hazır yol aynı bilgiyi bir de renk olarak saklar ve ekran kartında 4 kat yer tutar; gölgenin çözünürlüğü ve yumuşaklığı aynıdır. */
    _golgeYeri() { if (!HizMotoru.DERINLIK) return; const R = this.R, gl = R.getContext(), s = this.sun.shadow, w = s.mapSize.x, h = s.mapSize.y, en = { minFilter: T.NearestFilter, magFilter: T.NearestFilter }, m = new T.WebGLRenderTarget(w, h, Object.assign({ depthTexture: new T.DepthTexture(w, h, T.UnsignedShortType) }, en)), e = R.getRenderTarget(), renk = m.texture;
      R.setRenderTarget(m); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); const p = R.properties.get(renk); gl.deleteTexture(p.__webglTexture); R.properties.remove(renk); m.texture = m.depthTexture; R.setRenderTarget(e); s.map = m; s.camera.updateProjectionMatrix(); }

    // ---------- EKRAN KARTI BELLEĞİ (VRAM) ----------
    /** Açılan sahne: son HizMotoru.SAKLA sahnenin resimleri kartta kalır, daha eskilerinki bırakılır (sahne yeniden açılınca kendiliğinden yüklenir) */
    sahneOnce(M) { const L = this._acik || (this._acik = []), g = M && M.group; if (!g) return; const i = L.indexOf(g); if (i >= 0) L.splice(i, 1); L.push(g); if (L.length > HizMotoru.SAKLA) this.dokuBirak(L.splice(0, L.length - HizMotoru.SAKLA)); }
    _dokular(kok, f, atla) { const gez = o => { if (atla && atla.includes(o)) return; const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach(q => { for (const k in q) { const t = q[k]; if (t && t.isTexture && k !== 'envMap' && !t.isRenderTargetTexture) f(t); } }); for (const c of o.children) gez(c); }; gez(kok); }
    /** Verilen grupların resimlerini ekran kartından siler; sahnede duran başka grupların da kullandığı resme dokunmaz */
    dokuBirak(gruplar) { const A = new Set(); gruplar.forEach(g => this._dokular(g, t => A.add(t))); if (!A.size) return 0; const acik = new Set(this._acik || []);
      this.scene.children.forEach(c => { if (c.visible || acik.has(c)) this._dokular(c, t => A.delete(t), gruplar); }); A.forEach(t => t.dispose()); return A.size; }

    // ---------- 3) KADEME ----------
    olc(dt) { const k = this._k; if (!(dt > 0) || this.sabit || this._isi) return; k.top += Math.min(dt, 0.05); if (++k.say < 60) return; const o = k.top / k.say; k.top = k.say = 0;
      if (o > 1 / 38 && this.kademe < 3) { k.dustu++; k.iyi = 0; this._kademe(this.kademe + 1); }
      else if (o < 1 / 56 && this.kademe > 0 && k.dustu < 2) { if (++k.iyi > 14) { k.iyi = 0; k.dustu++; this._kademe(this.kademe - 1); } } else k.iyi = 0; }
    kademeYukle() { let k = 0; try { k = Math.min(3, Math.max(0, +localStorage.getItem('ch_kademe') || 0)); } catch (e) { /* yok say */ } if (k && !this.sabit) this._kademe(k); }
    _kademe(k) { this.kademe = k; this.oran = HizMotoru.ORAN[k]; const b = k > 1 ? 2048 : 4096, s = this.sun.shadow;
      if (s.mapSize.x !== b) { s.mapSize.set(b, b); if (s.map) { s.map.dispose(); s.map = null; } this._g.zor = true; }
      try { localStorage.setItem('ch_kademe', k); } catch (e) { /* yok say */ } this.sigdir(); }

    // ---------- 4) BİRLEŞTİRME ----------
    // Birbirine göre kımıldamayan parçalar malzemesine göre tek cisme toplanır; yalnız rengi farklı olanlar köşe rengiyle birleşir. Görünüm değişmez, çizim sayısı azalır.
    // Sonradan tek tek oynatılacak, gizlenecek ya da boyanacak parça birleştirilmez.
    isaretle(grup) { grup.userData.sabit = true; return grup; }
    _sabitTopla(kok) { const L = []; kok.traverse(o => { if (o.userData.sabit === true) L.push(o); }); L.forEach(o => { o.userData.sabit = 'toplandi'; this.duzle(o); }); }
    _birlesir(o, kaynas) { const m = o.material, g = o.geometry; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.visible || o.userData.oynar || Array.isArray(m) || m.transparent || m.isShaderMaterial || m.normalMap) return false;
      const A = g.attributes; if (kaynas && this._kaynar(m)) return !!(A.position && A.normal) && !!m.vertexColors === !!A.color && (!A.color || A.color.itemSize === 3) && Object.keys(A).every(k => k === 'position' || k === 'normal' || k === 'uv' || k === 'color' || k === 'pm') && !Object.keys(g.morphAttributes).length && g.drawRange.count === Infinity;
      if (m.vertexColors) return false; return !!(A.position && A.normal && A.uv) && Object.keys(A).length === 3 && g.drawRange.count === Infinity; }
    _anahtar(o) { const m = o.material; return [m.type, m.map && m.map.uuid, m.matcap && m.matcap.uuid, m.roughnessMap && m.roughnessMap.uuid, m.side, m.flatShading, m.roughness, m.metalness, m.shininess, m.specular && m.specular.getHex(), m.emissive && m.emissive.getHex(), m.emissiveIntensity, m.toneMapped, m.envMapIntensity, m.onBeforeCompile === T.Material.prototype.onBeforeCompile ? 0 : m.uuid, o.renderOrder].join(); }
    // Kaynaştırma (duzle(kap, true)): resimsiz ve ışımasız parçalar pürüzlülük ve metalliği de köşe verisine yazılarak TEK çizimde toplanır; görünüm aynı kalır. Malzemesi sonradan değiştirilecek grupta kullanılmaz.
    _kaynar(m) { return m.type === 'MeshStandardMaterial' && !m.map && !m.roughnessMap && !m.metalnessMap && !m.bumpMap && !m.aoMap && !m.emissiveMap && !m.lightMap && (m.emissive.getHex() === 0 || !m.emissiveIntensity) && (m.userData.kaynak || m.onBeforeCompile === T.Material.prototype.onBeforeCompile); }
    _kaynakMat(m) { const k = [m.side, m.flatShading, m.toneMapped, m.envMapIntensity].join(), D = this._kM || (this._kM = {}); if (D[k]) return D[k]; const y = D[k] = m.clone(); y.color.setRGB(1, 1, 1); y.vertexColors = true; y.roughness = y.metalness = 1; y.userData = { kaynak: true };
      y.onBeforeCompile = q => { q.vertexShader = 'attribute vec2 pm; varying vec2 vPm;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPm = pm;'); q.fragmentShader = 'varying vec2 vPm;\n' + q.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vPm.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vPm.y;'); }; y.customProgramCacheKey = () => 'kaynak'; return y; }
    birlestir(kap, liste, kaynas) { const K = new Map(); (liste || kap.children.slice()).forEach(o => { if (o.parent !== kap || o.children.length || !this._birlesir(o, kaynas)) return; const m = o.material, k = kaynas && this._kaynar(m) ? ['kaynak', m.side, m.flatShading, m.toneMapped, m.envMapIntensity, m.envMap && m.envMap.uuid, o.renderOrder].join() : this._anahtar(o); if (!K.has(k)) K.set(k, []); K.get(k).push(o); });
      K.forEach(L => { if (L.length > 1) this._tek(kap, L); }); return kap; }
    _tek(kap, L) { const v = new T.Vector3(), nm = new T.Matrix3(); let nv = 0, ni = 0; L.forEach(o => { const g = o.geometry, c = g.attributes.position.count; nv += c; ni += g.index ? g.index.count : c; });
      const m0 = L[0].material, kay = L.some(o => o.material.roughness !== m0.roughness || o.material.metalness !== m0.metalness || o.material.vertexColors), Q = kay ? new Float32Array(nv * 2) : null, renkli = kay || L.some(o => !o.material.color.equals(m0.color)), P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), C = renkli ? new Float32Array(nv * 3) : null, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let a = 0, b = 0;
      L.forEach(o => { if (o.matrixAutoUpdate) o.updateMatrix(); nm.getNormalMatrix(o.matrix); const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, cr = g.attributes.color, pm = g.attributes.pm, r = o.material.color, ters = o.matrix.determinant() < 0;
        for (let i = 0; i < p.count; i++) { const j = (a + i) * 3; v.fromBufferAttribute(p, i).applyMatrix4(o.matrix); P[j] = v.x; P[j + 1] = v.y; P[j + 2] = v.z; v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N[j] = v.x; N[j + 1] = v.y; N[j + 2] = v.z; if (u) { U[(a + i) * 2] = u.getX(i); U[(a + i) * 2 + 1] = u.getY(i); } if (C && cr) { C[j] = r.r * cr.getX(i); C[j + 1] = r.g * cr.getY(i); C[j + 2] = r.b * cr.getZ(i); } else if (C) { C[j] = r.r; C[j + 1] = r.g; C[j + 2] = r.b; } if (Q) { Q[(a + i) * 2] = pm ? pm.getX(i) : o.material.roughness; Q[(a + i) * 2 + 1] = pm ? pm.getY(i) : o.material.metalness; } }
        const s = g.index ? g.index.count : p.count, al = i => a + (g.index ? g.index.getX(i) : i); for (let i = 0; i < s; i += 3) { I[b++] = al(i); I[b++] = al(ters ? i + 2 : i + 1); I[b++] = al(ters ? i + 1 : i + 2); } a += p.count; });
      const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(P, 3)); ge.setAttribute('normal', new T.BufferAttribute(N, 3)); ge.setAttribute('uv', new T.BufferAttribute(U, 2)); ge.setIndex(new T.BufferAttribute(I, 1)); let m = m0;
      if (Q) { ge.setAttribute('color', new T.BufferAttribute(C, 3)); ge.setAttribute('pm', new T.BufferAttribute(Q, 2)); m = this._kaynakMat(m0); }
      else if (C) { ge.setAttribute('color', new T.BufferAttribute(C, 3)); m = m.clone(); m.color.setRGB(1, 1, 1); m.vertexColors = true; }
      const t = new T.Mesh(ge, m); t.castShadow = L.some(o => o.castShadow); t.receiveShadow = L.some(o => o.receiveShadow); t.renderOrder = L[0].renderOrder; t.userData = Object.assign({}, L[0].userData, { birlesik: true });
      L.forEach(o => { kap.remove(o); o.geometry.dispose(); }); kap.add(t); }
    /** İç içe gruplarıyla birlikte bütün sabit parçaları kap'ın altında toplar; saydam, çizgi, yazı ve oynar işaretli parçalar yerinde kalır */
    duzle(kap, kaynas) { kap.updateWorldMatrix(true, true); const ters = kap.matrixWorld.clone().invert(), L = [];
      const gez = o => { if (o !== kap && (!o.visible || o.userData.oynar)) return; if (o !== kap && this._birlesir(o, kaynas)) L.push([o, ters.clone().multiply(o.matrixWorld)]); o.children.forEach(gez); }; gez(kap);
      const Y = L.map(([o, m]) => { const y = new T.Mesh(o.geometry, o.material); y.castShadow = o.castShadow; y.receiveShadow = o.receiveShadow; y.renderOrder = o.renderOrder; y.userData = o.userData; y.matrixAutoUpdate = false; y.matrix.copy(m); y.matrixWorldNeedsUpdate = true; return y; });
      L.forEach(([o]) => { const p = o.parent; if (o.children.length) { const g = new T.Group(); g.position.copy(o.position); g.quaternion.copy(o.quaternion); g.scale.copy(o.scale); o.children.slice().forEach(c => g.add(c)); p.add(g); } p.remove(o); });
      Y.forEach(y => kap.add(y)); const bosal = g => { g.children.slice().forEach(bosal); if (g !== kap && g.isGroup && !g.children.length) g.parent.remove(g); }; bosal(kap); return this.birlestir(kap, Y, kaynas); }

    // ---------- 5) BOŞ ZAMAN İŞLERİ ----------
    bosta(uretec) { const is = { it: null, bitti: false, sonuc: null, adim: () => { if (is.bitti) return true; if (!is.it) is.it = uretec(); const r = is.it.next(); if (r.done) { is.bitti = true; is.sonuc = r.value; is.it = null; } return is.bitti; }, al: () => { while (!is.adim()); return is.sonuc; } }; this._bosIs.push(is); return is; }
    _bosDongu() { while (this._bosIs.length && this._bosIs[0].bitti) this._bosIs.shift(); const i = this._bosIs[0]; if (i) try { i.adim(); } catch (e) { console.error('boş zaman işi: ' + e.message); this._bosIs.shift(); } setTimeout(() => this._bosDongu(), this._bosIs.length ? 24 : 1000); }

    // ---------- 6) EKRAN KARTINDAN BEKLETMEDEN OKUMA ----------
    oku(hedef, en, boy) { const R = this.R, gl = R.getContext(), n = en * boy * 4; if (!this._pbo) this._pbo = gl.createBuffer(); const B = this._pbo;
      R.state.bindFramebuffer(gl.READ_FRAMEBUFFER, R.properties.get(hedef).__webglFramebuffer); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, B); gl.bufferData(gl.PIXEL_PACK_BUFFER, n, gl.STREAM_READ);
      gl.readPixels(0, 0, en, boy, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); R.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
      const o = { veri: null, hazir: () => { if (o.veri) return true; if (gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED) return false; gl.deleteSync(s); o.veri = new Uint8Array(n); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, B); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, o.veri); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); return true; } }; return o; }

    // ---------- 7) SEYREK İŞLER ----------
    seyrek(kac, is) { let k = 0, u = 0; SISTEM.asama('seyrek' + (this._sy = (this._sy || 0) + 1), () => { if (u > 0) u--; else if (k++ % kac) return; is(); }); return n => { u = Math.max(u, n); }; }

    // ---------- 8) DENETİM ----------
    /** Açık sahnenin yükü. asan: aşılan sınırlar; birlesebilir: hareketsiz olup birleştirilmemiş parçalardan kazanılacak çizim (denetim aracı iki ölçüm arasında kımıldamayanlara bakar) */
    rapor() { const r = this.R.info.render, S = HizMotoru.SINIR, o = { cizim: r.calls, ucgen: r.triangles, golge: this._g.say, program: this.R.info.programs.length, kademe: this.kademe, asan: [] };
      for (const k in S) if (o[k] > S[k]) o.asan.push(`${k} ${o[k]} > ${S[k]}`); return o; }
  }
  /* gölge okuyan parça: renkten çözmek yerine derinliği doğrudan okur (highp: tabletlerde derinlik yuvarlanmasın) */
  { const C = T.ShaderChunk, k = 'shadowmap_pars_fragment', e = 'unpackRGBAToDepth( texture2D( depths, uv ) )'; HizMotoru.DERINLIK = C[k].includes(e); if (HizMotoru.DERINLIK) C[k] = C[k].replace(e, 'texture2D( depths, uv ).r').replace(/(uniform|\() ?sampler2D/g, '$1 highp sampler2D'); }
  HizMotoru.SAKLA = 3;                         // resimleri ekran kartında kalan son sahne sayısı
  HizMotoru.BEKLE = 1500;                      // sahne hazırlanırken en çok bekleme (ms)
  HizMotoru.ORAN = [1, 0.85, 0.72, 0.6];       // kademeye göre çözünürlük
  HizMotoru.GOLGE_ARA = [0, 1, 1, 2];          // kademeye göre gölge kaç kare atlar
  HizMotoru.SINIR = { cizim: 250, ucgen: 200000, golge: 250 };   // bir sahnenin aşmaması gereken yük
  window.HizMotoru = HizMotoru; window.HIZ = new HizMotoru();
})();
