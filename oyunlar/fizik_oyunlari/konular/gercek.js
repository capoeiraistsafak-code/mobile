/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// GERÇEKÇİLİK MOTORU (GERCEK) — hikâye mekânlarının doğal görünmesi tek yerden. Hikâye dışındaki sahnelere dokunmaz (pus kapalıyken gölgelendirici kodu hiç derlenmez).
//   1) Hava pusu     : uzaktaki şey ufuk rengine karışır (GERCEK.hava(gök adı)); yazı, levha ve ışın puslanmaz
//   2) Yüzey pürüzü  : resimsiz (düz renkli) malzemeler leke, kir ve ince pürüz alır; canlı fizik renkleri (yük, ok, kutup) neredeyse değişmez, resimli insan yüzü hiç değişmez
//   3) Zemin         : malzemeye GERCEK.zemin(m, cimenMi) denirse büyük lekeler ve ikinci ölçek eklenir, karo tekrarı kaybolur
//   4) Ot ve çakıl   : mekân kurulunca kuş bakışı bir ölçümle boş çimen bulunur, yalnız oraya ot kümesi, papatya ve çakıl serpilir (yolun, döşemenin, eşyanın içinden ot çıkmaz)
//   5) Bulut         : GERCEK.bulut(c, w, h, renkler) gök resmine hacimli bulut boyar (bir kez hesaplanır)
(function () {
  const T = window.THREE, C = T.ShaderChunk, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const GUR = `
#if defined( USE_FOG ) && defined( STANDARD )
varying vec3 vGer;
float gerH( vec3 p ) { p = fract( p * .3183099 + .1 ); p *= 17.; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float gerN( vec3 x ) { vec3 i = floor( x ), f = fract( x ); f = f * f * ( 3. - 2. * f ); return mix( mix( mix( gerH( i ), gerH( i + vec3( 1, 0, 0 ) ), f.x ), mix( gerH( i + vec3( 0, 1, 0 ) ), gerH( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( gerH( i + vec3( 0, 0, 1 ) ), gerH( i + vec3( 1, 0, 1 ) ), f.x ), mix( gerH( i + vec3( 0, 1, 1 ) ), gerH( i + vec3( 1 ) ), f.x ), f.y ), f.z ); }
float gerP = .5;
#endif
`;
  C.fog_pars_vertex += '\n#if defined( USE_FOG ) && defined( STANDARD )\nvarying vec3 vGer;\n#endif\n';
  C.fog_vertex += '\n#if defined( USE_FOG ) && defined( STANDARD )\n#if defined( GER_ZEMIN ) || defined( GER_DUVAR )\nvGer = ( modelMatrix * vec4( position, 1. ) ).xyz;\n#else\nvGer = position;\n#endif\n#endif\n';
  C.fog_pars_fragment += GUR;
  C.color_fragment += `
#if defined( USE_FOG ) && defined( STANDARD )
  #ifdef GER_ZEMIN
  { float a = gerN( vGer * .11 ), b = gerN( vGer * .43 + 7. ), e = gerN( vGer * 2.1 ); float m = a * .5 + b * .32 + e * .18;
    #ifdef USE_MAP
    diffuseColor.rgb = mix( diffuseColor.rgb, diffuse * texture2D( map, vMapUv.yx * .37 + .31 ).rgb
    #if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
    * vColor.rgb
    #endif
    , .45 );
    #endif
    diffuseColor.rgb *= .72 + .56 * m;
    #ifdef GER_CIM
    float kuru = smoothstep( .54, .76, a * .55 + e * .2 + b * .25 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .30, .27, .12 ) * ( .7 + .6 * e ), kuru * .5 );
    #endif
  }
  #elif defined( GER_KAR )
  { float n = gerN( vGer * 17. ) * .6 + gerN( vGer * 46. ) * .4; diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .86, .91, .97 ), smoothstep( .42, .6, n ) * .9 ); }
  #elif defined( GER_DUVAR )
  { float a = gerN( vGer * .35 ), b = gerN( vec3( vGer.xz * 1.7, vGer.y * .16 ).xzy ), e = gerN( vGer * 1.9 ), y = vGer.y; diffuseColor.rgb *= ( .74 + .42 * a ) * ( .86 + .28 * b ); float yo = smoothstep( 1.9, 0., y - 1.3 * e ) * smoothstep( .3, .7, a * .5 + e * .5 ); diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( .62, .82, .42 ), yo * .75 ); }
  #elif !defined( USE_MAP )
  if ( opacity > .95 && dot( emissive, vec3( 1. ) ) < .05 ) { float u = length( vFogDepth ), s = max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ) - min( diffuseColor.r, min( diffuseColor.g, diffuseColor.b ) );
    float a = gerN( vGer * 1.6 ), b = gerN( vGer * 7.3 + 3. ), e = u < 16. ? gerN( vGer * 41. ) : .5, k = mix( 1., .3, smoothstep( .3, .75, s ) );
    gerP = a * .4 + b * .4 + e * .2; diffuseColor.rgb *= 1. + k * ( .20 * ( a - .5 ) + .15 * ( b - .5 ) + .16 * ( e - .5 ) * smoothstep( 16., 5., u ) ); }
  #endif
#endif
`;
  /* leke yalnız rengi değil parlaklığı da değiştirir: aşınmış yer mat, temiz yer parlak */
  C.normal_fragment_maps += `
#if defined( USE_FOG ) && defined( STANDARD ) && !defined( GER_ZEMIN ) && !defined( GER_DUVAR )
  roughnessFactor = clamp( roughnessFactor * ( .82 + .36 * gerP ), .04, 1. );
#endif
`;
  const PUS = { gunduz: [0xd3e2ec, .0052], aksam: [0xe0a878, .0056], gece: [0x1c2c4c, .0062], kis: [0xdfe8ef, .0085], uzay: [0x010207, .00001], yeralti: [0x33281f, .012], ic: [0x2a2c30, .00001] };
  const SAT = { gok: ['#ffffff', '#b4c3d2'] };

  // ---------- gürültü (bulut ve serpme için, işlemcide bir kez) ----------
  const hs = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const TB = new Float32Array(65536); for (let i = 0; i < 65536; i++) TB[i] = hs(i & 255, i >> 8);
  const dg = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u0 = x - i, v0 = z - j, u = u0 * u0 * (3 - 2 * u0), v = v0 * v0 * (3 - 2 * v0), t = (a, b) => TB[(a & 255) + ((b & 255) << 8)]; return (t(i, j) * (1 - u) + t(i + 1, j) * u) * (1 - v) + (t(i, j + 1) * (1 - u) + t(i + 1, j + 1) * u) * v; };
  const fb = (x, z, n = 5) => { let a = 0, g = .5; for (let i = 0; i < n; i++) { a += g * dg(x, z); g *= .5; x = x * 2.03 + 17; z = z * 2.03 + 5; } return a; };

  class Gercek extends Motor {
    constructor() { super('gercek', 'hikâye mekânlarının doğal görünüşü: pus, yüzey pürüzü, ot, çakıl, bulut'); this.#sis = new T.FogExp2(0xffffff, .005); }
    #sis; #gok = 'ic'; #bulut = {}; #rt = null; #ot = null; #G = {};
    /** Eski sahne kapanırken pus kalkar: konu anlatımı, laboratuvar ve sorular eskisi gibi kalır */
    sahneOnce() { if (HIZ.scene) HIZ.scene.fog = null; }
    hava(ad = 'ic') { this.#gok = ad; const [r, d] = PUS[ad] || PUS.ic; this.#sis.color.set(r); this.#sis.density = d; HIZ.scene.fog = this.#sis; }
    get gok() { return this.#gok; }
    /** Dalına kar tutmuş ağaç: aynı malzemenin karlı kopyası */
    karli(m) { const q = m.clone(); q.defines = Object.assign({ STANDARD: '' }, m.defines, { GER_KAR: 1 }); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; return q; }
    zemin(m, cim) { m.defines = Object.assign({ STANDARD: '' }, m.defines, { GER_ZEMIN: 1 }, cim ? { GER_CIM: 1 } : {}); return m; }

    /** Taş duvar: yağmur izi, leke ve dipte yosun */
    duvar(m) { m.defines = Object.assign({ STANDARD: '' }, m.defines, { GER_DUVAR: 1 }); return m; }

    /** Gök resminin (küre açılımı: üst kenar tepe, orta ufuk) üstüne bulut boyar; ışık soldan üstten gelir */
    bulut(c, w, h, { acik = '#ffffff', koyu = '#a9bccd', ortu = .5, ad = 'g' } = {}) { const k = ad + ortu; let q = this.#bulut[k]; if (!q) { const W = 720, H = 190; q = this.#bulut[k] = document.createElement('canvas'); q.width = W; q.height = H; const x = q.getContext('2d'), I = x.createImageData(W, H), A = new T.Color(acik), K = new T.Color(koyu), a = A.getHex(), b = K.getHex(), r3 = n => [n >> 16 & 255, n >> 8 & 255, n & 255], P = r3(a), Q = r3(b);
        for (let j = 0; j < H; j++) { const e = (1 - (j + .5) / H) * 1.25, se = Math.sin(e), R = Math.cos(e) / (se + .16); for (let i = 0; i < W; i++) { const t = i / W * Math.PI * 2, X = Math.cos(t) * R * 1.5 + 40, Z = Math.sin(t) * R * 1.5 + 60, n = fb(X, Z), s = Math.max(0, Math.min(1, (n - ortu) / .13)); if (s <= 0) continue; const y = fb(X - .16, Z - .1, 3), l = Math.max(0, Math.min(1, .62 + (n - y * 1.03) * 4.2 - s * .12)), o = (j * W + i) * 4; for (let m = 0; m < 3; m++) I.data[o + m] = Q[m] + (P[m] - Q[m]) * l; I.data[o + 3] = 255 * s * s * (3 - 2 * s) * Math.min(1, (H - j) / 26) * .94; } }
        x.putImageData(I, 0, 0); }
      c.imageSmoothingQuality = 'high'; const u = h * .5, b = 1.25 / Math.PI * h; c.drawImage(q, 0, u - b, w, b); }

    /** Kuş bakışı ölçüm: en üstteki yükseklik ve çimenin yüksekliği aynı mı? İki küçük çizim, bir kez */
    #olc(kok, cx, cz, en, n) { const R = HIZ.R, s = HIZ.scene; if (!this.#rt) { const vs = 'attribute vec3 color; varying float h; varying vec3 k; void main() {\n#include <begin_vertex>\n#include <project_vertex>\nvec4 w = vec4( transformed, 1. );\n#ifdef USE_INSTANCING\nw = instanceMatrix * w;\n#endif\nh = ( modelMatrix * w ).y; k = color; }', fs = y => `varying float h; varying vec3 k; void main() { float u = clamp( ( h + 40. ) / 120., 0., 1. ) * 255.; float y = ${y}; gl_FragColor = vec4( floor( u ) / 255., fract( u ), y, 1. ); }`;
        this.#rt = { t: new T.WebGLRenderTarget(n * 2, n, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }), hep: new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs('0.') }), cim: new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs('k.r + k.g + k.b > 2.99 || ( k.g > k.r * 1.12 && k.g > k.b * 1.25 ) ? 1. : 0.') }), cam: new T.OrthographicCamera(-1, 1, 1, -1, .1, 130) }; }
      const { t, hep, cim, cam } = this.#rt, y = en / 2, L = [], yari = i => { t.viewport.set(i * n, 0, n, n); t.scissor.set(i * n, 0, n, n); t.scissorTest = true; R.setRenderTarget(t); }, e = { m: s.overrideMaterial, b: s.background, f: s.fog, g: R.shadowMap.enabled, u: R.shadowMap.needsUpdate, a: R.shadowMap.autoUpdate, h: R.getRenderTarget(), c: R.getClearAlpha(), k: R.getClearColor(new T.Color()) };
      cam.left = -y; cam.right = y; cam.top = y; cam.bottom = -y; cam.position.set(cx, 80, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, 0, cz); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      kok.traverse(o => { if (o.isMesh && o.userData.cimen) { L.push(o); o.layers.enable(9); } }); const G = kok.parent ? kok : kok, gizli = []; s.children.forEach(q => { let p = G; while (p.parent && p.parent !== s) p = p.parent; if (q !== p && q.visible && !q.isLight) { gizli.push(q); q.visible = false; } });
      try { s.background = null; s.fog = null; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = false; R.setClearColor(0, 0); if (L.length) { /* resmin sol yarısı: en üstteki yükseklik, sağ yarısı: çimen */ yari(0); s.overrideMaterial = hep; cam.layers.set(0); R.clear(); R.render(s, cam); yari(1); s.overrideMaterial = cim; cam.layers.set(9); R.clear(); R.render(s, cam); } }
      finally { gizli.forEach(q => { q.visible = true; }); L.forEach(o => o.layers.disable(9)); s.overrideMaterial = e.m; s.background = e.b; s.fog = e.f; R.shadowMap.autoUpdate = e.a; R.shadowMap.needsUpdate = e.u; R.setRenderTarget(e.h); R.setClearColor(e.k, e.c); }
      if (!L.length) return null; const ok = HIZ.oku(t, n * 2, n), yk = o => (ok.veri[o] + ok.veri[o + 1] / 255) / 255 * 120 - 40, sag = n * 4;
      return { ok, y: (x, z) => { const i = Math.floor((x - cx + y) / en * n), j = Math.floor((cz + y - z) / en * n); if (i < 1 || j < 1 || i > n - 2 || j > n - 2) return null; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const o = ((j + b) * n * 2 + i + a) * 4, c = o + sag; if (ok.veri[c + 3] < 9 || ok.veri[c + 2] < 128 || Math.abs(yk(o) - yk(c)) > .012) return null; } return yk((j * n * 2 + i) * 4 + sag); } }; }

    #otGeo() { if (this.#ot) return this.#ot; const P = [], K = [], N = []; let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + r(), m = r() * .09, b = .13 + r() * .17, e = .011 + r() * .008, X = Math.cos(a) * m, Z = Math.sin(a) * m, y = .05 + r() * .08, t = a + 1.57, u = .16 + r() * .2; P.push(X - Math.cos(t) * e, -.01, Z - Math.sin(t) * e, X + Math.cos(t) * e, -.01, Z + Math.sin(t) * e, X + Math.cos(a) * y, b, Z + Math.sin(a) * y); K.push(.06, .13, .025, .06, .13, .025, u * .8, u * 1.2, u * .3); for (let j = 0; j < 3; j++) N.push(0, 1, 0); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); const f = new T.BufferGeometry(), p = [], k = [], n = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, b = a + .75; p.push(0, .2, 0, Math.cos(b) * .032, .205, Math.sin(b) * .032, Math.cos(a) * .032, .205, Math.sin(a) * .032); k.push(.9, .55, .04, 1, 1, .96, 1, 1, .96); n.push(0, 1, 0, 0, 1, 0, 0, 1, 0); } p.push(-.004, 0, 0, .004, 0, 0, 0, .2, 0); k.push(.06, .12, .02, .06, .12, .02, .1, .2, .04); n.push(0, 1, 0, 0, 1, 0, 0, 1, 0); f.setAttribute('position', new T.Float32BufferAttribute(p, 3)); f.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); f.setAttribute('color', new T.Float32BufferAttribute(k, 3));
      const t = new T.IcosahedronGeometry(1, 0); t.scale(1, .55, .8); /* yaprağın arkası da önü gibi göğe bakarak aydınlanır */ const om = () => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide }); m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <normal_fragment_begin>', C.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); }; m.customProgramCacheKey = () => 'gercekOt'; return m; }; return this.#ot = { ot: [g, om()], cicek: [f, om()], cakil: [t, new T.MeshStandardMaterial({ color: 0x8f877a, roughness: .95 })] }; }
    /** Köşenin çevresine ot, papatya, çakıl serper (en: metre). Ölçüm ekran kartından bekletmeden okunur; gelince otlar konur (birkaç kare sonra, geçiş perdesi arkasında) */
    #bekleyen = null; #asama = false;
    serp(kok, { en = 46, cz = -2, ot = 2000, cicek = 46, cakil = 60 } = {}) { this.#bekleyen = null; let q; try { HIZ.scene.updateMatrixWorld(true); q = this.#olc(kok, 0, cz, en, 256); } catch (e) { console.warn('GERÇEK serpme:', e); return; } if (!q) return; this.#bekleyen = { ok: q.ok, is: () => this.#yay(kok, q.y, { en, cz, ot, cicek, cakil }) };
      if (!this.#asama) { this.#asama = true; SISTEM.asama('çimen', () => { const b = this.#bekleyen; if (b && b.ok.hazir()) { this.#bekleyen = null; b.is(); } }, 'cizim'); } }
    #yay(kok, y, { en, cz, ot, cicek, cakil }) { if (!kok.parent) return; const D = this.#otGeo(), M = new T.Matrix4(), q = new T.Quaternion(), U = V3(0, 1, 0), c = new T.Color(); let s = 77; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
      const koy = (k, n, sik, boy) => { const L = []; for (let i = 0; i < n * 5 && L.length < n; i++) { const x = (r() - .5) * en, z = cz + (r() - .5) * en; if (r() > sik(x, z)) continue; const h = y(x, z); if (h === null) continue; L.push([x, h, z]); } if (!L.length) return; const m = new T.InstancedMesh(D[k][0], D[k][1], L.length); L.forEach(([x, h, z], i) => { const b = boy(); m.setMatrixAt(i, M.compose(V3(x, h, z), q.setFromAxisAngle(U, r() * 6.28), V3(b, b * (.7 + r() * .6), b))); const t = .75 + r() * .5; m.setColorAt(i, c.setRGB(t * (.9 + r() * .3), t, t * .9)); }); m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; m.userData.oynar = m.userData.golgesiz = true; kok.add(m); };
      koy('ot', ot, (x, z) => { const n = dg(x * .5 + 50, z * .5 + 50) * .6 + dg(x * 1.7 + 9, z * 1.7) * .4; return n < .4 ? .04 : (n - .3) * 1.5; }, () => .7 + r() * .8); koy('cicek', cicek, (x, z) => dg(x * .35 + 20, z * .35) > .6 ? 1 : .02, () => .8 + r() * .5); koy('cakil', cakil, () => 1, () => .03 + r() * r() * .11); }
  }
  window.GERCEK = new Gercek();
})();
