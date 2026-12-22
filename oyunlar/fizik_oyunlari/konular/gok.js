// GÖK MODÜLÜ: uzay sahnelerindeki bütün gök cisimleri tek yerden. FZ.gunes, FZ.dunya, FZ.uydu, FZ.gokada, FZ.karaDelik
// Konu dosyalarında gök cismi düz renkli küreyle çizilmez. Hareket ve sayılar konu dosyasında hesaplanır; burada yalnız görünüm vardır.
(function () {
  const T = THREE, FZ = window.FZ, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const GUR = `float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float gr(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float fb(vec3 p){return gr(p)*.5+gr(p*2.03+7.)*.27+gr(p*4.1+3.)*.15+gr(p*8.2+1.)*.08;}`;
  const TEPE = `varying vec3 vN,vP,vW;void main(){vP=normalize(position);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const kap = (g, x, y, z) => { const a = new T.Group(); a.position.set(x || 0, y || 0, z || 0); g.add(a); return a; };
  const tuval = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
  const sn = () => performance.now() / 1000;

  // ---------- GÜNEŞ: bulgurlanma, birkaç leke, kenar kararması, çevresinde korona ----------
  let koronaD = null;
  FZ.gunes = (g, r, x, y, z) => { const a = kap(g, x, y, z);
    const m = new T.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: TEPE, fragmentShader: GUR + `varying vec3 vN,vP,vW;uniform float t;void main(){float mu=clamp(dot(normalize(vN),normalize(cameraPosition-vW)),0.,1.);
      float k=fb(vP*13.+vec3(0,t*.12,t*.07)),b=fb(vP*3.2+vec3(t*.02,4.,1.));float lk=smoothstep(.69,.75,fb(vP*2.6+vec3(11.,2.,5.)))*smoothstep(.62,.2,abs(vP.y));
      vec3 c=mix(vec3(.93,.36,.05),vec3(1.,.9,.55),pow(mu,.55));c*=.82+.42*(k-.45)+.34*(b-.45)+.12*mu;c=mix(c,vec3(.42,.16,.04),lk*.8);gl_FragColor=vec4(c*1.12,1.);}` });
    const k = new T.Mesh(new T.SphereGeometry(r, 48, 32), m); k.onBeforeRender = () => { m.uniforms.t.value = sn(); }; a.add(k);
    if (!koronaD) koronaD = new T.CanvasTexture(tuval(256, 256, (c, w) => { const q = c.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, 1], [.36, .95], [.42, .5], [.52, .22], [.7, .07], [1, 0]].forEach(([s, al]) => q.addColorStop(s, `rgba(255,${s < .45 ? 205 : 170},${s < .45 ? 120 : 80},${al})`)); c.fillStyle = q; c.fillRect(0, 0, w, w); }));
    const h = new T.Sprite(new T.SpriteMaterial({ map: koronaD, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, opacity: .8 })); h.scale.setScalar(r * 5.2); h.raycast = () => {}; a.add(h);
    a.kure = k; a.korona = h; return a; };

  // ---------- DÜNYA: gerçek kıta biçimleri, çöl, orman, buz, bulut, okyanusta parıltı, atmosfer; gece yüzü karanlık ----------
  const KITA = ['-168,66 -156,71 -128,70 -110,68 -95,69 -82,67 -86,64 -94,60 -92,57 -82,55 -79,52 -78,58 -77,62 -70,60 -64,59 -56,52 -65,47 -70,43 -74,40 -76,35 -81,31 -80,26 -83,29 -90,30 -97,27 -97,22 -94,18 -90,21 -87,21 -88,16 -83,14 -83,9 -78,8 -81,7 -86,11 -94,16 -105,20 -109,26 -113,31 -117,33 -122,37 -124,43 -123,48 -131,55 -140,60 -150,60 -158,56 -162,59 -165,62',
    '-55,82 -30,83 -20,78 -22,71 -40,65 -43,60 -50,62 -54,70 -60,76', '-78,8 -72,12 -62,10 -52,5 -50,0 -35,-6 -39,-15 -41,-22 -48,-26 -53,-33 -58,-36 -62,-40 -65,-45 -69,-52 -74,-51 -74,-42 -71,-30 -70,-18 -76,-14 -81,-5 -80,1',
    '-6,35 10,37 11,33 20,31 32,31 35,27 38,19 43,12 51,12 47,4 40,-3 40,-15 35,-20 33,-27 28,-33 19,-35 15,-27 12,-17 13,-8 9,-1 9,4 4,6 -8,4 -13,8 -17,15 -16,22 -10,30',
    '-9,37 -9,43 -1,44 -4,48 2,51 8,54 10,57 12,54 20,55 24,59 29,60 22,61 25,65 21,65 17,61 18,58 14,55 11,59 6,58 5,62 14,68 25,71 40,67 44,68 60,69 70,73 80,73 104,78 113,74 140,73 160,70 180,69 180,65 170,60 163,58 157,51 155,58 142,59 135,55 141,52 138,46 131,43 128,40 129,35 126,37 121,40 119,38 122,37 120,34 122,30 118,24 110,21 106,19 109,12 105,9 101,13 103,2 99,8 98,16 92,22 87,21 80,15 80,10 77,8 73,17 71,21 66,25 57,26 52,28 48,30 51,25 56,25 59,22 55,17 44,13 39,21 35,28 36,36 28,37 26,40 30,41 41,41 37,45 31,46 28,42 23,40 24,37 21,38 19,42 13,45 18,40 16,38 10,44 3,43 0,39 -5,36',
    '44,-16 50,-15 47,-25 44,-23', '-5,50 1,51 0,53 -3,58 -6,56 -3,54', '131,31 136,34 141,36 142,43 140,41 136,36', '109,1 117,7 119,1 115,-4 110,-3', '95,5 104,-3 105,-6 101,-2', '131,-1 141,-3 150,-10 143,-9 138,-8', '-24,65 -14,66 -18,63', '173,-35 178,-38 172,-43 167,-46 171,-42',
    '114,-22 122,-18 130,-12 136,-12 140,-17 142,-11 146,-19 153,-26 150,-37 144,-39 138,-35 131,-32 124,-33 115,-34', '-85,22 -75,20 -77,20', '-180,-90 -180,-78 -150,-77 -110,-74 -75,-73 -60,-64 -58,-74 -35,-78 -10,-71 40,-69 90,-66 140,-67 170,-72 180,-78 180,-90'];
  let harita = null;
  const haritaKur = () => { const c = tuval(1024, 512, (x, w, h) => { const P = s => { x.beginPath(); s.split(' ').forEach((q, i) => { const [a, b] = q.split(',').map(Number); x[i ? 'lineTo' : 'moveTo']((a + 180) / 360 * w, (90 - b) / 180 * h); }); x.closePath(); };
      x.fillStyle = '#0a2a5c'; x.fillRect(0, 0, w, h); x.lineJoin = 'round'; for (const [en, r] of [[22, 'rgba(22,84,138,.28)'], [10, 'rgba(40,120,165,.35)']]) { x.strokeStyle = r; x.lineWidth = en; KITA.slice(0, -1).forEach(s => { P(s); x.stroke(); }); }                         // sığ kıyı suları
      const q = x.createLinearGradient(0, 0, 0, h); [[0, '#eef3f6'], [.09, '#dfe6e6'], [.13, '#8b9079'], [.2, '#46603a'], [.29, '#5b7a3c'], [.34, '#a3905a'], [.4, '#c2a167'], [.44, '#8c8a48'], [.48, '#2f6b2c'], [.54, '#2d6a2b'], [.59, '#6b7f3c'], [.65, '#a48a54'], [.72, '#6b7f45'], [.8, '#8f9a86'], [.86, '#eef3f6'], [1, '#f6f9fb']].forEach(([s, r]) => q.addColorStop(s, r));
      x.save(); x.beginPath(); KITA.forEach(s => { s.split(' ').forEach((v, i) => { const [a, b] = v.split(',').map(Number); x[i ? 'lineTo' : 'moveTo']((a + 180) / 360 * w, (90 - b) / 180 * h); }); x.closePath(); }); x.clip(); x.fillStyle = q; x.fillRect(0, 0, w, h);
      const leke = (a, b, ra, rb, r) => { x.save(); x.translate((a + 180) / 360 * w, (90 - b) / 180 * h); x.scale(ra / 360 * w, rb / 180 * h); const e = x.createRadialGradient(0, 0, 0, 0, 0, 1); e.addColorStop(0, `rgba(${r},.9)`); e.addColorStop(.6, `rgba(${r},.6)`); e.addColorStop(1, `rgba(${r},0)`); x.fillStyle = e; x.fillRect(-1, -1, 2, 2); x.restore(); };
      leke(8, 23, 30, 10, '205,170,112'); leke(48, 23, 14, 10, '205,170,112'); leke(100, 42, 20, 7, '176,150,104'); leke(133, -25, 14, 9, '178,112,66'); leke(108, 27, 18, 9, '78,112,56'); leke(80, 22, 10, 9, '110,122,64'); leke(-82, 36, 12, 10, '70,104,54'); leke(-110, 36, 11, 9, '160,132,88'); leke(-70, -22, 5, 16, '150,124,90'); leke(88, 33, 14, 5, '196,186,168'); leke(-40, 73, 20, 14, '244,248,250'); leke(20, -5, 14, 9, '38,92,36');   // çöller, ormanlar, dağlar, Grönland buzu
      x.restore(); x.fillStyle = '#123f6b'; x.beginPath(); x.ellipse((51 + 180) / 360 * w, (90 - 42) / 180 * h, 6, 15, .2, 0, 7); x.fill(); });
    const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.anisotropy = 4; return t; };
  // gun: Güneş'in dünya koordinatındaki yeri (aydınlık yüz oraya bakar)
  FZ.dunya = (g, r, x, y, z, gun) => { const a = kap(g, x, y, z), eg = new T.Group(); eg.rotation.z = -0.409; a.add(eg); harita = harita || haritaKur();       // eksen eğikliği 23,4°
    const m = new T.ShaderMaterial({ uniforms: { h: { value: harita }, t: { value: 0 }, gun: { value: gun || V3(60, 45, 50) } }, vertexShader: TEPE.replace('varying', 'varying vec2 vU;varying').replace('{', '{vU=uv;'), fragmentShader: GUR + `varying vec2 vU;varying vec3 vN,vP,vW;uniform sampler2D h;uniform float t;uniform vec3 gun;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW),l=normalize(gun-vW);
      vec2 k=vec2(fb(vP*7.)-.5,fb(vP*7.+9.)-.5);vec3 c=texture2D(h,vU+k*vec2(.022,.03)).rgb;float su=smoothstep(.06,.2,c.b-c.r*1.05);c*=.8+.5*fb(vP*22.)*(1.-su*.7)+.1*su;
      float b=smoothstep(.5,.72,fb(vP*vec3(3.4,6.2,3.4)+vec3(k*1.6,0.)+vec3(t*.006,0,2.))+.05*sin(vP.y*9.));float d=dot(n,l),g=smoothstep(-.09,.5,d);
      vec3 o=mix(c*1.25,vec3(.97),b*.88)*(g*1.12+.035);o+=su*(1.-b)*pow(max(dot(n,normalize(l+v)),0.),60.)*vec3(.75,.7,.6)*g;float f=pow(1.-max(dot(n,v),0.),2.6);o+=vec3(.28,.55,1.)*f*(.08+.95*smoothstep(-.2,.45,d));gl_FragColor=vec4(o,1.);}` });
    const k = new T.Mesh(new T.SphereGeometry(r, 56, 36), m); k.onBeforeRender = () => { m.uniforms.t.value = sn(); }; eg.add(k);
    const at = new T.Mesh(new T.SphereGeometry(r * 1.045, 48, 32), new T.ShaderMaterial({ uniforms: { gun: m.uniforms.gun }, vertexShader: TEPE, transparent: true, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending, fragmentShader: `varying vec3 vN,vP,vW;uniform vec3 gun;void main(){vec3 n=normalize(vN);float f=clamp(-dot(n,normalize(cameraPosition-vW)),0.,1.);gl_FragColor=vec4(vec3(.3,.58,1.)*smoothstep(0.,.32,f)*.9*smoothstep(-.25,.4,dot(n,normalize(gun-vW))),1.);}` })); eg.add(at);   // atmosfer halesi
    a.kure = k; a.don = q => { k.rotation.y += q; }; return a; };

  // ---------- UYDU: altın yalıtım folyolu gövde, güneş panelleri, çanak anten (−x yönüne, yani Dünya'ya bakar) ----------
  let panelD = null;
  FZ.uydu = (g, s = 1) => { const a = kap(g); const ic = new T.Group(); ic.scale.setScalar(s); a.add(ic);
    if (!panelD) { panelD = new T.CanvasTexture(tuval(128, 256, (x, w, h) => { x.fillStyle = '#c9d2dc'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { const q = x.createLinearGradient(i * 32, j * 32, i * 32 + 32, j * 32 + 32); q.addColorStop(0, '#1d3f8f'); q.addColorStop(1, '#0c1d4d'); x.fillStyle = q; x.fillRect(i * 32 + 1.5, j * 32 + 1.5, 29, 29); } })); panelD.colorSpace = T.SRGBColorSpace; }
    const S = (c, ro, me, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: ro, metalness: me }, o)), altin = S(0xd9a02e, 0.32, 0.75), gri = S(0xd5dbe2, 0.4, 0.4), pan = S(0xffffff, 0.25, 0.3, { map: panelD });
    const e = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); ic.add(o); return o; };
    e(new T.BoxGeometry(0.15, 0.17, 0.13), altin); e(new T.BoxGeometry(0.154, 0.02, 0.134), gri, 0, 0.05, 0);
    [-1, 1].forEach(q => { const k = e(new T.CylinderGeometry(0.008, 0.008, 0.1, 8), gri, 0, q * 0.12, 0); [0, 1].forEach(j => e(new T.BoxGeometry(0.16, 0.17, 0.008), pan, 0, q * (0.25 + j * 0.18), 0)); });
    const cn = e(new T.SphereGeometry(0.075, 20, 10, 0, 6.2832, 0, 0.95), S(0xf3f5f7, 0.35, 0.1, { side: T.DoubleSide }), -0.02, 0, 0); cn.rotation.z = -Math.PI / 2; cn.position.x = -0.165 + 0.0; const by = e(new T.CylinderGeometry(0.006, 0.006, 0.09, 8), gri, -0.12, 0, 0); by.rotation.z = Math.PI / 2;
    return a; };

  // ---------- GÖKADA: sarmal kollar (toz şeritleri, mavi genç yıldızlar), sıcak renkli çekirdek ----------
  let gokD = null, cekD = null;
  FZ.gokada = (g, renk = 0x93c5fd, s = 1) => { const a = new T.Group(); a.scale.setScalar(s); g.add(a);
    if (!gokD) { let q = 77; const r = () => (q = q * 16807 % 2147483647) / 2147483647;
      gokD = new T.CanvasTexture(tuval(256, 256, x => { x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); x.globalCompositeOperation = 'lighter'; const n = (X, Y, R, c, al) => { const e = x.createRadialGradient(X, Y, 0, X, Y, R); e.addColorStop(0, `rgba(${c},${al})`); e.addColorStop(1, `rgba(${c},0)`); x.fillStyle = e; x.fillRect(X - R, Y - R, 2 * R, 2 * R); };
        n(128, 128, 118, '110,120,150', .35); n(128, 128, 62, '255,225,180', .55);
        for (let i = 0; i < 2600; i++) { const u = Math.pow(r(), .75), R = 14 + 104 * u, an = (i % 2) * Math.PI + (i % 5 === 0 ? 1.4 : 0) - Math.log(R / 14) * 2.5 + (r() - .5) * (.75 - .3 * u), v = r(); n(128 + Math.cos(an) * R, 128 - Math.sin(an) * R, 1.2 + r() * (v < .1 ? 5 : 3.2), v < .06 ? '255,140,170' : v < .5 ? '185,212,255' : '255,244,224', (.5 - .28 * u) * (.4 + r() * .6)); } })); gokD.colorSpace = T.SRGBColorSpace;
      cekD = new T.CanvasTexture(tuval(64, 64, x => { const e = x.createRadialGradient(32, 32, 0, 32, 32, 32); e.addColorStop(0, 'rgba(255,250,235,1)'); e.addColorStop(.25, 'rgba(255,225,170,.75)'); e.addColorStop(1, 'rgba(255,190,120,0)'); x.fillStyle = e; x.fillRect(0, 0, 64, 64); })); }
    const d = new T.Mesh(new T.CircleGeometry(0.42, 40), new T.MeshBasicMaterial({ map: gokD, color: renk, transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); d.rotation.x = -Math.PI / 2; a.add(d);
    const c = new T.Sprite(new T.SpriteMaterial({ map: cekD, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); c.scale.set(0.24, 0.18, 1); a.add(c); a.disk = d; a.cekirdek = c; return a; };

  // ---------- KARA DELİK (olay ufku yarıçapı 1): yığılma diski; bize yaklaşan yanı daha parlak (Doppler), arkadaki ışık üstten ve alttan bükülerek görünür ----------
  FZ.karaDelik = (g, x, y, z) => { const a = kap(g, x, y, z); const t = { value: 0 }, RENK = `vec3 isi(float s){return mix(mix(vec3(.42,.08,.01),vec3(1.,.48,.1),smoothstep(0.,.5,s)),vec3(1.,.95,.82),smoothstep(.5,1.15,s));}`;
    const kd = new T.Mesh(new T.SphereGeometry(1, 40, 28), new T.ShaderMaterial({ vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.,0.,0.,1.);}' })); kd.onBeforeRender = () => { t.value = sn(); }; a.add(kd);
    const o = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t } };
    const dg = new T.RingGeometry(1.28, 2.6, 96, 8), ds = new T.Mesh(dg, new T.ShaderMaterial(Object.assign({}, o, { vertexShader: 'varying vec3 vP,vW,vH;void main(){vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vH=normalize(mat3(modelMatrix)*vec3(-position.y,position.x,0.));gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: GUR + RENK + `varying vec3 vP,vW,vH;uniform float t;void main(){float r=length(vP.xy),an=atan(vP.y,vP.x),w=an-t*1.5/pow(r,1.5);float s=fb(vec3(r*7.,cos(w)*2.2,sin(w)*2.2))*.6+gr(vec3(r*26.,cos(w)*1.6,sin(w)*1.6))*.4;
        float e=smoothstep(1.28,1.5,r)*smoothstep(2.6,1.75,r),dp=pow(1.+.3*dot(normalize(vH),normalize(cameraPosition-vW)),3.);float p=e*(.12+1.75*s*s+.35*s)*dp;gl_FragColor=vec4(isi(p*(1.75-.45*r)*.72)*min(p*.95,1.05),1.);}` }))); ds.rotation.x = -Math.PI / 2 + .15; a.add(ds);
    const hl = new T.Mesh(new T.PlaneGeometry(3.6, 3.6), new T.ShaderMaterial(Object.assign({}, o, { vertexShader: 'varying vec2 q;void main(){q=position.xy;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*m;}',
      fragmentShader: GUR + RENK + `varying vec2 q;uniform float t;void main(){float r=length(q),y=q.y/max(r,.001);float p=smoothstep(1.02,1.1,r)*smoothstep(1.62,1.12,r)*(.3+.7*smoothstep(-.2,.9,y)+.3*smoothstep(.3,1.,-y))*(.75+.5*gr(vec3(r*22.,y*3.,t*.4)));p*=1.-.38*q.x/max(r,.001);p+=.5*exp(-pow((r-1.05)/.018,2.));gl_FragColor=vec4(isi(p)*min(p,1.2),1.);}` }))); hl.frustumCulled = false; a.add(hl);
    a.ufuk = kd; a.disk = ds; a.hale = hl; return a; };

  ['gunes', 'dunya', 'uydu', 'gokada', 'karaDelik'].forEach(ad => { const f = FZ[ad]; FZ[ad] = function () { const r = f.apply(this, arguments); r.userData.kit = ad; return r; }; });
})();
