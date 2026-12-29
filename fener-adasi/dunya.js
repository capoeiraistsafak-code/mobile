// Ada: yükseklik, zemin, deniz, gök, toplanabilir kaynaklar.
const BOY = 260, BOL = 130, DORUK = { x: 0, z: -62 }, BASLA = { x: 0, z: 58 };
const kis = (v, a, b) => Math.max(a, Math.min(b, v)), kar = (a, b, t) => a + (b - a) * t;
const yum = (a, b, v) => { const t = kis((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rast = (tohum => () => { tohum = (tohum + 0x6D2B79F5) | 0; let t = Math.imul(tohum ^ tohum >>> 15, 1 | tohum); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(20417);
const kafes = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
function gurultu(x, z) { const i = Math.floor(x), j = Math.floor(z), u = yum(0, 1, x - i), v = yum(0, 1, z - j); return kar(kar(kafes(i, j), kafes(i + 1, j), u), kar(kafes(i, j + 1), kafes(i + 1, j + 1), u), v); }
const fbm = (x, z) => gurultu(x, z) * .55 + gurultu(x * 2.1 + 9, z * 2.1) * .3 + gurultu(x * 4.3, z * 4.3 + 5) * .15;

function hamYukseklik(x, z) {
  const d = Math.hypot(x, z) + (fbm(x * .03 + 40, z * .03) - .5) * 46, ada = 1 - yum(74, 112, d), dd = Math.hypot(x - DORUK.x, z - DORUK.z);
  let h = -6 + ada * (7.4 + fbm(x * .035, z * .035) * 6);
  h -= 6 * (1 - yum(3, 17, Math.hypot(x - 36, z - 22)));               // gölet
  h += Math.pow(1 - yum(6, 50, dd), 1.2) * 14;
  h = kar(h, 18, 1 - yum(20, 27, dd)); h = kar(h, 3.2, 1 - yum(9, 20, Math.hypot(x - BASLA.x, z - BASLA.z)));
  return h;
}
const N1 = BOL + 1, YUK = new Float32Array(N1 * N1), HUC = BOY / BOL;
for (let j = 0; j < N1; j++) for (let i = 0; i < N1; i++) YUK[j * N1 + i] = hamYukseklik(i * HUC - BOY / 2, j * HUC - BOY / 2);
// Çizilen üçgenlerle birebir aynı yükseklik
function zemin(x, z) {
  const gx = kis((x + BOY / 2) / HUC, 0, BOL - .001), gz = kis((z + BOY / 2) / HUC, 0, BOL - .001), i = gx | 0, j = gz | 0, u = gx - i, v = gz - j;
  const a = YUK[j * N1 + i], d = YUK[j * N1 + i + 1], b = YUK[(j + 1) * N1 + i], c = YUK[(j + 1) * N1 + i + 1];
  return u + v <= 1 ? a + u * (d - a) + v * (b - a) : c + (1 - u) * (b - c) + (1 - v) * (d - c);
}
const egim = (x, z) => Math.hypot(zemin(x + 1, z) - zemin(x - 1, z), zemin(x, z + 1) - zemin(x, z - 1)) / 2;
function biyom(x, z) {
  if (Math.hypot(x - DORUK.x, z - DORUK.z) < 40) return 'dag';
  if (zemin(x, z) < 1.5) return 'kumsal';
  const k = (gurultu(x * .06, z * .06) - .5) * 18;
  return x + k > 44 ? 'kor' : x + k < -26 ? 'orman' : 'cayir';
}
const yurunur = (x, z) => zemin(x, z) > -.75;

const sahne = new THREE.Scene(); sahne.fog = new THREE.Fog('#a8e0ea', 60, 190);
const yarikure = new THREE.HemisphereLight('#ffffff', '#8a7aa8', .62), gunes = new THREE.DirectionalLight('#fff1d0', .75), lamba = new THREE.PointLight('#ffd277', 0, 17, 1.6);
gunes.castShadow = true; gunes.shadow.mapSize.set(1536, 1536); gunes.shadow.bias = -.0006; gunes.shadow.normalBias = .05;
Object.assign(gunes.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 5, far: 150 });
sahne.add(yarikure, gunes, gunes.target, lamba);

const RENK = { cayir: ['#8fce4e', '#79bd48'], orman: ['#4f9a52', '#3f8650'], kor: ['#d9784e', '#b85745'], dag: ['#a2a6b6', '#8a8ea6'], kumsal: ['#ffe2a0', '#f6cf85'] };
const haritaTuval = document.createElement('canvas');
{ // zemin
  const g = new THREE.PlaneGeometry(BOY, BOY, BOL, BOL).rotateX(-Math.PI / 2), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, YUK[i]);
  const d = g.toNonIndexed(), q = d.attributes.position, renk = new Float32Array(q.count * 3), c = new THREE.Color(), c2 = new THREE.Color(); d.computeVertexNormals();
  const zeminRengi = (x, z, h) => {
    const e = egim(x, z), b = biyom(x, z), k = gurultu(x * .22, z * .22); c.set(RENK[b][0]).lerp(c2.set(RENK[b][1]), k > .5 ? 1 : 0);
    if (h < -.2) c.set('#e6c98a').lerp(c2.set('#3f9fb0'), yum(0, -4, h) || kis(-h / 5, 0, 1));
    else if (e > .72) c.set(b === 'kor' ? '#8a4048' : '#8c8296');
    return c;
  };
  for (let i = 0; i < q.count; i += 3) {
    const x = (q.getX(i) + q.getX(i + 1) + q.getX(i + 2)) / 3, z = (q.getZ(i) + q.getZ(i + 1) + q.getZ(i + 2)) / 3; zeminRengi(x, z, zemin(x, z));
    for (let k = 0; k < 3; k++) c.toArray(renk, (i + k) * 3);
  }
  d.setAttribute('color', new THREE.BufferAttribute(renk, 3));
  const m = new THREE.Mesh(d, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; sahne.add(m);
  haritaTuval.width = haritaTuval.height = 130; const x2 = haritaTuval.getContext('2d');
  for (let j = 0; j < 130; j++) for (let i = 0; i < 130; i++) { const x = i * 2 - 129, z = j * 2 - 129, h = zemin(x, z); x2.fillStyle = h < -.2 ? (h < -2 ? '#1c8fa8' : '#5cc9cf') : '#' + zeminRengi(x, z, h).getHexString(); x2.fillRect(i, j, 1, 1); }
}
// deniz: kıyı köpüğü için yükseklik dokusu kullanır
const suU = { t: { value: 0 }, derin: { value: null }, sis: { value: sahne.fog.color }, isik: { value: 1 } };
{
  const v = new Uint8Array(N1 * N1 * 4); for (let i = 0; i < N1 * N1; i++) { v[i * 4] = kis((YUK[i] + 6) / 8 * 255, 0, 255); v[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(v, N1, N1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; suU.derin.value = t;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, uniforms: suU,
    vertexShader: 'varying vec3 w;varying float d;void main(){w=(modelMatrix*vec4(position,1.)).xyz;vec4 m=viewMatrix*vec4(w,1.);d=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec3 w;varying float d;uniform float t,isik;uniform sampler2D derin;uniform vec3 sis;
    void main(){float h=texture2D(derin,w.xz/${BOY}.+.5).r*8.-6.;float k=clamp(-h/5.,0.,1.);
    float dal=sin(w.x*.35+t*.9)+sin(w.z*.42-t*.7+sin(w.x*.2)*2.);
    vec3 c=mix(vec3(.45,.9,.86),vec3(.06,.52,.66),k);c+=step(1.72,dal)*.1;
    float s=sin(h*5.5+t*1.3+sin(w.x*.6)*.7+cos(w.z*.5)*.6);float kop=step(-.28,h)+step(.75,s)*step(-1.5,h);c=mix(c,vec3(1.),clamp(kop,0.,1.)*.85);
    c*=isik;gl_FragColor=vec4(mix(c,sis,smoothstep(70.,260.,d)),mix(.72,.97,k));}` })); sahne.add(m);
}
const gokU = { ust: { value: new THREE.Color() }, alt: { value: new THREE.Color() }, gun: { value: new THREE.Vector3(0, 1, 0) }, gece: { value: 0 } };
const gok = new THREE.Mesh(new THREE.SphereGeometry(420, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: gokU,
  vertexShader: 'varying vec3 n;void main(){n=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 n;uniform vec3 ust,alt,gun;uniform float gece;float r(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
  void main(){vec3 d=normalize(n);vec3 c=mix(alt,ust,smoothstep(0.,.55,d.y));float s=dot(d,gun);c=mix(c,vec3(1.,.95,.75),smoothstep(.9965,.9975,s));c+=vec3(.25,.16,.06)*pow(max(s,0.),18.)*(1.-gece*.5);
  float a=dot(d,-gun);c=mix(c,vec3(.95,.94,1.),smoothstep(.9975,.998,a)*gece);vec3 g=floor(d*95.);c+=step(.9965,r(g))*gece*step(.05,d.y)*.8;gl_FragColor=vec4(c,1.);}` }));
sahne.add(gok);
const bulutlar = Array.from({ length: 11 }, (_, i) => { const m = kur('bulut' + i % 3, Array.from({ length: 5 }, (_, k) => p('s', 5 + (k * 7 + i % 3 * 5) % 4, '#ffffff', [k * 6 - 12, (k * 5 + i) % 3, (k * 3) % 5], [0, 0, 0], [1.2, .55, 1])), false); m.children[0].castShadow = false; m.position.set(rast() * 420 - 210, 48 + rast() * 22, rast() * 420 - 210); sahne.add(m); return m; });

// Kaynaklar: tek çizim çağrısıyla çok örnek
const VERIR = { mese: ['odun', 4, .7], cam: ['odun', 4, .7], palmiye: ['odun', 3, .5], yanik: ['odun', 3, .5], kaya: ['tas', 4, 1.1], kristal: ['kristal', 4, .8], cali: ['meyve', 1, .6] };
const kaynaklar = [], ornek = {}, _o = new THREE.Object3D();
{
  const ayri = (x, z, r) => kaynaklar.every(k => Math.hypot(k.x - x, k.z - z) > r);
  const serp = (n, r, f) => { for (let i = 0, d = 0; i < n && d < n * 30; d++) { const x = rast() * 230 - 115, z = rast() * 230 - 115, h = zemin(x, z); if (h < .3 || Math.hypot(x - DORUK.x, z - DORUK.z) < 23 || Math.hypot(x - BASLA.x, z - BASLA.z) < 15 || egim(x, z) > .8) continue; const t = f(biyom(x, z), x, z); if (!t || !ayri(x, z, r)) continue; kaynaklar.push({ t, x, z, s: .8 + rast() * .5, a: rast() * 6.28, can: VERIR[t][1], olu: 0, sal: 0 }); i++; } };
  serp(250, 3.4, b => ({ orman: rast() < .6 ? 'cam' : 'mese', cayir: rast() < .4 && 'mese', kumsal: rast() < .5 && 'palmiye', kor: rast() < .6 && 'yanik', dag: rast() < .3 && 'cam' })[b]);
  serp(95, 3, b => (b === 'dag' || rast() < .5) && 'kaya'); serp(34, 3, b => (b === 'dag' || b === 'kor') && 'kristal'); serp(75, 2.6, b => (b === 'cayir' || b === 'orman') && 'cali');
  for (const [x, z, t] of [[-6, 50, 'mese'], [7, 49, 'kaya'], [-9, 56, 'cali'], [13, 45, 'mese'], [-11, 46, 'kaya'], [12, 50, 'cali']]) kaynaklar.push({ t, x, z, s: 1, a: x, can: VERIR[t][1], olu: 0, sal: 0 });
  for (const t in VERIR) { const l = kaynaklar.filter(k => k.t === t), m = new THREE.InstancedMesh(kaynastir(DOGA[t]()), MAT.toon, l.length); m.castShadow = true; m.frustumCulled = false; ornek[t] = m; l.forEach((k, i) => { k.i = i; k.y = zemin(k.x, k.z); kaynakCiz(k); }); sahne.add(m); }
}
function kaynakCiz(k) {
  _o.position.set(k.x, k.y - .08, k.z); _o.rotation.set(Math.sin(k.sal * 30) * k.sal * .35, k.a, Math.cos(k.sal * 26) * k.sal * .3); _o.scale.setScalar(k.olu > 0 || k.gizli ? .0001 : k.s); _o.updateMatrix();
  ornek[k.t].setMatrixAt(k.i, _o.matrix); ornek[k.t].instanceMatrix.needsUpdate = true;
}
{ // ot ve çiçek
  const cim = kaynastir([-.12, .05, .16].map((x, i) => p('k', [.055, .5 + i * .1, 3], '#ffffff', [x, .2, i * .08 - .08], [0, 0, -x * 1.6]))), cic = kaynastir([p('c', [.02, .02, .4, 4], '#4f9e3d', [0, .2, 0]), ...[0, 1, 2, 3, 4].map(i => p('s', .08, '#ffffff', [Math.sin(i * 1.257) * .1, .42, Math.cos(i * 1.257) * .1], [0, 0, 0], [1, .5, 1]))]);
  const renkliToon = MAT.toon.clone(); // örnek rengi kullanan malzeme ayrı olmalı
  const yap = (geo, n, renkler) => {
    const m = new THREE.InstancedMesh(geo, renkliToon, n), c = new THREE.Color(); m.frustumCulled = false; let i = 0;
    for (let d = 0; i < n && d < n * 12; d++) { const x = rast() * 220 - 110, z = rast() * 220 - 110, b = biyom(x, z), r = renkler[b]; if (!r || zemin(x, z) < 1.2 || egim(x, z) > .6 || gurultu(x * .15, z * .15) < .38) continue; _o.position.set(x, zemin(x, z), z); _o.rotation.set(0, rast() * 6.28, 0); _o.scale.setScalar(.8 + rast() * .9); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); m.setColorAt(i++, c.set(r[rast() * r.length | 0])); }
    m.count = i; sahne.add(m);
  };
  yap(cim, 2600, { cayir: ['#a4dd5a', '#6fb33f', '#c0e86a'], orman: ['#5fb060', '#3f8a4a'], kor: ['#ff9a5a', '#e06a48'] });
  yap(cic, 520, { cayir: ['#ff8fb0', '#fff', '#ffe08a', '#c58bff'], orman: ['#8fd8ff', '#fff'] });
}
const harabe = kur('harabe', HARABE(), false); harabe.position.set(DORUK.x, 18, DORUK.z); harabe.children[0].receiveShadow = true; sahne.add(harabe);
const buyukIsik = new THREE.Mesh(new THREE.SphereGeometry(1.35, 16, 12), new THREE.MeshBasicMaterial({ color: '#4b4458' })); buyukIsik.position.set(0, 26.4, DORUK.z - 16); sahne.add(buyukIsik);
const huzme = new THREE.Mesh(new THREE.CylinderGeometry(9, 1, 90, 20, 1, true).translate(0, 45, 0), new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false, fog: false })); huzme.position.copy(buyukIsik.position); huzme.visible = false; sahne.add(huzme);

// Gün döngüsü: saat 0..1 (0.25 öğle, 0.75 gece yarısı)
const GOKRENK = [[0, '#6fa8dc', '#ffd2a8'], [.08, '#3fa9e0', '#b8ecee'], [.42, '#3fa9e0', '#b8ecee'], [.5, '#7a5aa8', '#ff9a7a'], [.58, '#231a4e', '#4a3a80'], [.92, '#231a4e', '#4a3a80'], [1, '#6fa8dc', '#ffd2a8']];
const _a = new THREE.Color(), _b = new THREE.Color(); let gece = 0;
function gokGuncelle(saat, x, z) {
  let i = 0; while (GOKRENK[i + 1][0] < saat) i++; const [t0, u0, a0] = GOKRENK[i], [t1, u1, a1] = GOKRENK[i + 1], t = (saat - t0) / (t1 - t0);
  gokU.ust.value.copy(_a.set(u0).lerp(_b.set(u1), t)); gokU.alt.value.copy(_a.set(a0).lerp(_b.set(a1), t)); sahne.fog.color.copy(gokU.alt.value);
  gece = kis(yum(.46, .58, saat) - yum(.92, 1, saat), 0, 1); gokU.gece.value = gece;
  const a = saat * 6.2832; gokU.gun.value.set(Math.cos(a) * .8, Math.sin(a), .35).normalize();
  const y = gece > .5 ? -1 : 1; gunes.target.position.set(x, zemin(x, z), z); gunes.position.copy(gunes.target.position).add(_v.set(gokU.gun.value.x * y, Math.max(.45, Math.abs(gokU.gun.value.y)), .35 * y + .2).normalize().multiplyScalar(70));
  gunes.color.set(gece > .5 ? '#a8b8ff' : '#fff1d0'); gunes.intensity = kar(.75, .34, gece); yarikure.intensity = kar(.62, .42, gece); yarikure.color.set('#ffffff').lerp(_b.set('#8f8ff0'), gece); lamba.intensity = gece * 1.1; suU.isik.value = kar(1, .45, gece);
}
const _v = new THREE.Vector3();
