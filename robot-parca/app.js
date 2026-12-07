import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { TransformControls } from './vendor/TransformControls.js';
import Module from './vendor/manifold.js';
import { createParts, defaults, fmt, KATEGORI, STD } from './parts.js';
import { PROJELER } from './presets.js';

THREE.Object3D.DEFAULT_UP.set(0, 0, 1);
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const D2R = Math.PI / 180;
const RENKLER = ['#2f6fd6', '#e8731a', '#c8324e', '#7a4fd0', '#1f9e6e', '#f2c230', '#30353b', '#f4f4f2'];
const KAYIT = 'roboparca-montaj-v1';

let PARTS, W;
const S = {
  sekme: 'parca', kat: 'hepsi', arama: '',
  parca: 'disli', ayar: null,
  items: [], sel: null, uid: 1,
  patlat: 0, adim: null, mod: 'translate',
  proje: null, q: {}, gosteri: false,
};
const projeAl = () => PROJELER.find(p => p.id === S.proje);
const eklemler = () => projeAl()?.eklemler || null;
const hareketli = () => !!eklemler() && Object.values(S.q).some(v => Math.abs(v) > 1e-6);
// Eklem dönüşümü (ana eklemden başlayarak zincir)
function eklemMat(id, onbellek = new Map()) {
  if (onbellek.has(id)) return onbellek.get(id);
  const E = eklemler(), j = E?.find(x => x.id === id);
  const m = new THREE.Matrix4();
  if (j) {
    if (j.ust) m.copy(eklemMat(j.ust, onbellek));
    const q = S.q[j.id] || 0, ax = new THREE.Vector3(...j.eksen).normalize(), n = new THREE.Vector3(...j.nokta);
    const yerel = new THREE.Matrix4();
    if (j.tip === 'kay') yerel.makeTranslation(ax.multiplyScalar(q));
    else yerel.makeTranslation(n).multiply(new THREE.Matrix4().makeRotationAxis(ax, q * D2R)).multiply(new THREE.Matrix4().makeTranslation(n.clone().negate()));
    m.multiply(yerel);
  }
  onbellek.set(id, m);
  return m;
}
// Baskı yönü: bazı parçalar ters çevrilerek basılır
function baskiMan(id, v) {
  const g = geo(id, v);
  if (!PARTS.byId[id].baskiTers) return g.man;
  const r = g.man.rotate([180, 0, 0]);
  return r.translate([0, 0, -r.boundingBox().min[2]]);
}

// ---------------- Bildirim ----------------
let toastT;
function toast(m) {
  const t = $('#toast'); t.textContent = m; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
}

// ---------------- İndirme ----------------
let indirici = null;
const indiriciAl = async () => {
  if (indirici || !window.claude?.use) return indirici;
  try { indirici = await window.claude.use('downloads'); } catch {}
  return indirici;
};
setTimeout(indiriciAl, 50);

async function indir(ad, veri, zipIcinde = true) {
  const gomulu = !!window.claude;
  try {
    await indiriciAl();
    if (indirici) {
      if (zipIcinde && !/\.(zip|json)$/i.test(ad)) { veri = zipYap([{ ad, veri }]); ad = ad.replace(/\.[^.]+$/, '') + '.zip'; }
      await indirici.save({ filename: ad, data: veri });
      toast(`${ad} kaydedildi`);
    } else if (!gomulu) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([veri]));
      a.download = ad; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } else toast('Bu görünümde dosya indirme kullanılamıyor. Sayfayı tarayıcıda ya da bilgisayarda açın.');
  } catch (e) {
    const k = e?.code;
    toast(k === 'declined' ? 'İndirme iptal edildi' : k === 'rate_limited' ? 'Bir indirme penceresi zaten açık' : k === 'host_unavailable' ? 'Bu uygulama dosya kaydedemiyor; tarayıcıda açın.' : 'İndirme yapılamadı');
  }
}

// --- STL (ikili) ---
function stl(man, ad) {
  const m = man.getMesh(), np = m.numProp, V = m.vertProperties, T = m.triVerts, n = T.length / 3;
  const buf = new ArrayBuffer(84 + 50 * n), dv = new DataView(buf);
  const baslik = `RoboParca ${ad}`.slice(0, 79);
  for (let i = 0; i < baslik.length; i++) dv.setUint8(i, baslik.charCodeAt(i) & 127);
  dv.setUint32(80, n, true);
  let o = 84;
  for (let t = 0; t < n; t++) {
    const a = T[3 * t] * np, b = T[3 * t + 1] * np, c = T[3 * t + 2] * np;
    const ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2];
    const vx = V[c] - V[a], vy = V[c + 1] - V[a + 1], vz = V[c + 2] - V[a + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    dv.setFloat32(o, nx / l, true); dv.setFloat32(o + 4, ny / l, true); dv.setFloat32(o + 8, nz / l, true); o += 12;
    for (const q of [a, b, c]) { dv.setFloat32(o, V[q], true); dv.setFloat32(o + 4, V[q + 1], true); dv.setFloat32(o + 8, V[q + 2], true); o += 12; }
    o += 2;
  }
  return new Uint8Array(buf);
}

// --- ZIP (sıkıştırmasız) ---
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = d => { let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zipYap(dosyalar) {
  const enc = new TextEncoder(), parcalar = [], merkez = [];
  let ofs = 0;
  for (const f of dosyalar) {
    const ad = enc.encode(f.ad), d = f.veri instanceof Uint8Array ? f.veri : enc.encode(f.veri), c = crc32(d);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true);
    h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, ad.length, true);
    parcalar.push(new Uint8Array(h.buffer), ad, d);
    const m = new DataView(new ArrayBuffer(46));
    m.setUint32(0, 0x02014b50, true); m.setUint16(4, 20, true); m.setUint16(6, 20, true); m.setUint16(8, 0x0800, true);
    m.setUint32(16, c, true); m.setUint32(20, d.length, true); m.setUint32(24, d.length, true); m.setUint16(28, ad.length, true); m.setUint32(42, ofs, true);
    merkez.push(new Uint8Array(m.buffer), ad);
    ofs += 30 + ad.length + d.length;
  }
  const mBoy = merkez.reduce((s, a) => s + a.length, 0);
  const son = new DataView(new ArrayBuffer(22));
  son.setUint32(0, 0x06054b50, true); son.setUint16(8, dosyalar.length, true); son.setUint16(10, dosyalar.length, true);
  son.setUint32(12, mBoy, true); son.setUint32(16, ofs, true);
  const hepsi = [...parcalar, ...merkez, new Uint8Array(son.buffer)];
  const out = new Uint8Array(hepsi.reduce((s, a) => s + a.length, 0));
  let p = 0; for (const a of hepsi) { out.set(a, p); p += a.length; }
  return out;
}

const dosyaAdi = (id, v) => {
  const d = PARTS.byId[id];
  const ek = d.params.filter(q => !q.bool).slice(0, 3).map(q => String(v[q.k]).replace('.', ',')).join('-');
  return `${id}${ek ? '_' + ek : ''}.stl`.replace(/[^\w.,-]/g, '');
};

// ---------------- Geometri önbelleği ----------------
const onbellek = new Map();
function geo(id, v) {
  const d = PARTS.byId[id], p = { ...defaults(d), ...v };
  const key = id + JSON.stringify(p);
  if (onbellek.has(key)) return onbellek.get(key);
  const man = d.build(p);
  const mesh = man.getMesh(), np = mesh.numProp;
  const pos = new Float32Array(mesh.triVerts.length * 3);
  for (let i = 0; i < mesh.triVerts.length; i++) {
    const v0 = mesh.triVerts[i] * np;
    pos[3 * i] = mesh.vertProperties[v0]; pos[3 * i + 1] = mesh.vertProperties[v0 + 1]; pos[3 * i + 2] = mesh.vertProperties[v0 + 2];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
  const e = new THREE.EdgesGeometry(g, 28);
  const b = man.boundingBox();
  const kayit = { man, g, e, hacim: man.volume(), min: b.min, max: b.max, p };
  onbellek.set(key, kayit);
  if (onbellek.size > 160) { const k = onbellek.keys().next().value; const o = onbellek.get(k); o.g.dispose(); o.e.dispose(); o.man.delete?.(); onbellek.delete(k); }
  return kayit;
}

// ---------------- 3B sahne ----------------
const view = $('#view');
let renderer, scene, camera, orbit, tc, yatak, izgara, tekGrup, montajGrup;
function sahne() {
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch { $('#nogl').style.display = 'grid'; return false; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  view.prepend(renderer.domElement);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, 1, 1, 6000);
  camera.position.set(220, -300, 220);
  orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enableDamping = true; orbit.dampingFactor = 0.12; orbit.screenSpacePanning = true;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8d939b, 1.7));
  const d1 = new THREE.DirectionalLight(0xffffff, 1.9); d1.position.set(250, -180, 420); scene.add(d1);
  const d2 = new THREE.DirectionalLight(0xffffff, 0.6); d2.position.set(-300, 260, 120); scene.add(d2);

  // P2S tablası
  yatak = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(256, 256), new THREE.MeshStandardMaterial({ color: 0x3a4047, roughness: 0.85, metalness: 0.1 }));
  plate.position.z = -0.6; yatak.add(plate);
  const cizgi = [];
  for (let i = -120; i <= 120; i += 10) cizgi.push(i, -128, -0.4, i, 128, -0.4, -128, i, -0.4, 128, i, -0.4);
  const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.Float32BufferAttribute(cizgi, 3));
  yatak.add(new THREE.LineSegments(gl, new THREE.LineBasicMaterial({ color: 0x59616a })));
  const kenar = new THREE.BufferGeometry().setFromPoints([[-128, -128], [128, -128], [128, 128], [-128, 128], [-128, -128]].map(([x, y]) => new THREE.Vector3(x, y, -0.3)));
  yatak.add(new THREE.Line(kenar, new THREE.LineBasicMaterial({ color: 0xe8731a })));
  scene.add(yatak);

  izgara = new THREE.GridHelper(800, 80, 0x9aa1a8, 0xc3c8cc);
  izgara.rotation.x = Math.PI / 2; izgara.material.transparent = true; izgara.material.opacity = 0.55;
  scene.add(izgara);

  tekGrup = new THREE.Group(); scene.add(tekGrup);
  montajGrup = new THREE.Group(); scene.add(montajGrup);

  tc = new TransformControls(camera, renderer.domElement);
  tc.setTranslationSnap(5); tc.setRotationSnap(15 * D2R); tc.setSize(0.9);
  tc.addEventListener('dragging-changed', e => { orbit.enabled = !e.value; if (!e.value) { kaydet(); montajPanel(); } });
  tc.addEventListener('objectChange', () => {
    const it = S.items.find(i => i.uid === S.sel), o = tc.object;
    if (!it || !o) return;
    it.pos = o.position.toArray().map(r1);
    it.rot = [o.rotation.x, o.rotation.y, o.rotation.z].map(a => r1(a / D2R));
    konumYaz(it);
  });
  scene.add(tc.getHelper());

  new ResizeObserver(boyut).observe(view); boyut();
  renderer.setAnimationLoop(dongu);
  secimOlaylari();
  return true;
}
const r1 = x => Math.round(x * 10) / 10;
function boyut() {
  if (!renderer) return;
  const w = view.clientWidth, h = view.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / Math.max(h, 1); camera.updateProjectionMatrix();
}
const anim = [];
function dongu(t) {
  for (let i = anim.length - 1; i >= 0; i--) if (anim[i](t) === false) anim.splice(i, 1);
  orbit.update();
  renderer.render(scene, camera);
}
function sigdir(nesne, hemen) {
  if (!camera) return;
  const kutu = new THREE.Box3().setFromObject(nesne);
  if (kutu.isEmpty()) return;
  const m = kutu.getCenter(new THREE.Vector3()), r = Math.max(kutu.getSize(new THREE.Vector3()).length() / 2, 20);
  const uz = r / Math.sin(camera.fov * D2R / 2) * (camera.aspect < 1 ? 1.35 : 1.05);
  const yonv = camera.position.clone().sub(orbit.target).normalize();
  if (yonv.lengthSq() < 0.5) yonv.set(0.55, -0.7, 0.45).normalize();
  const hedef = m.clone().add(yonv.multiplyScalar(uz));
  if (hemen || matchMedia('(prefers-reduced-motion: reduce)').matches) { orbit.target.copy(m); camera.position.copy(hedef); return; }
  const t0 = performance.now(), p0 = camera.position.clone(), q0 = orbit.target.clone();
  anim.push(t => { const k = Math.min(1, (t - t0) / 450), e = 1 - (1 - k) ** 3; camera.position.lerpVectors(p0, hedef, e); orbit.target.lerpVectors(q0, m, e); return k < 1; });
}

function malzeme(renk, hazir) {
  return new THREE.MeshStandardMaterial({ color: renk, roughness: hazir ? 0.35 : 0.6, metalness: hazir ? 0.3 : 0.04, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
}
function parcaNesnesi(id, v, renk) {
  const k = geo(id, v), d = PARTS.byId[id];
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(k.g, malzeme(renk || KATEGORI[d.kat].renk, d.hazir));
  const ln = new THREE.LineSegments(k.e, new THREE.LineBasicMaterial({ color: 0x10151a, transparent: true, opacity: 0.32 }));
  g.add(mesh, ln);
  g.userData = { mesh, ln, kayit: k };
  return g;
}

// ---------------- Parça sekmesi ----------------
function listeCiz() {
  const kats = [['hepsi', 'Hepsi', '#888'], ...Object.entries(KATEGORI).map(([k, v]) => [k, v.ad.split(' ')[0], v.renk])];
  $('#cats').innerHTML = kats.map(([k, ad, r]) => `<button data-k="${k}" aria-pressed="${S.kat === k}"><span class="dot" style="background:${r}"></span>${esc(ad)}</button>`).join('');
  const q = S.arama.toLocaleLowerCase('tr');
  const L = PARTS.list.filter(d => (S.kat === 'hepsi' || d.kat === S.kat) && (!q || (d.ad + ' ' + d.acik).toLocaleLowerCase('tr').includes(q)));
  $('#liste').innerHTML = L.length ? L.map(d => `<button class="item" data-id="${d.id}" aria-current="${S.parca === d.id}">
    <span class="dot" style="background:${KATEGORI[d.kat].renk}"></span><span><b>${esc(d.ad)}</b><small>${esc(d.acik)}</small></span></button>
    ${S.parca === d.id ? '<div id="ayarlar"></div>' : ''}`).join('') : '<div class="empty">Bu aramaya uyan parça yok.</div>';
  if ($('#ayarlar')) ayarCiz();
}

function paramHTML(d, v, on) {
  return d.params.map(q => {
    const id = on + q.k, val = v[q.k];
    if (q.bool) return `<label class="sw"><input type="checkbox" id="${id}" data-k="${q.k}" ${val ? 'checked' : ''}> ${esc(q.ad)}</label>`;
    if (q.sec) return `<div class="prm"><label for="${id}">${esc(q.ad)}</label><select id="${id}" data-k="${q.k}">${q.sec.map(([k, a]) => `<option value="${esc(k)}" ${String(val) === k ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select></div>`;
    return `<div class="prm"><label for="${id}">${esc(q.ad)}${q.b ? ` (${esc(q.b)})` : ''}</label>
      <input type="range" min="${q.min}" max="${q.max}" step="${q.adim}" value="${val}" data-k="${q.k}" aria-label="${esc(q.ad)}">
      <input type="number" id="${id}" min="${q.min}" max="${q.max}" step="${q.adim}" value="${val}" data-k="${q.k}" inputmode="decimal"></div>`;
  }).join('');
}
function paramBagla(kap, d, v, degisti) {
  let t;
  kap.addEventListener('input', e => {
    const el = e.target, k = el.dataset.k; if (!k) return;
    const q = d.params.find(x => x.k === k);
    let val = el.type === 'checkbox' ? el.checked : el.tagName === 'SELECT' ? el.value : +el.value;
    if (typeof val === 'number') {
      if (Number.isNaN(val)) return;
      if (el.type === 'range') kap.querySelector(`input[type=number][data-k="${k}"]`).value = val;
      else { val = Math.min(q.max, Math.max(q.min, val)); kap.querySelector(`input[type=range][data-k="${k}"]`).value = val; }
    }
    v[k] = val;
    clearTimeout(t); t = setTimeout(degisti, 90);
  });
}

function istatistik(k, d) {
  const sx = k.max[0] - k.min[0], sy = k.max[1] - k.min[1], sz = k.max[2] - k.min[2];
  const sigar = Math.max(sx, sy) <= STD.YATAK && sz <= STD.YATAK;
  const gram = k.hacim / 1000 * 1.24;
  return `<div class="stats"><div><small>Ölçü (mm)</small><b>${fmt(sx)} × ${fmt(sy)} × ${fmt(sz)}</b></div>
   <div><small>Hacim</small><b>${fmt(k.hacim / 1000)} cm³</b></div><div><small>PLA, tam dolu</small><b>${fmt(gram)} g</b></div></div>
   ${d.hazir ? '<p class="note">Bu parça baskı için değil: satın alınır, montajda yerini görmek içindir.</p>'
     : `<p class="fit ${sigar ? 'ok' : 'bad'}">${sigar ? '✓ P2S tablasına sığar (256 × 256 × 256 mm)' : '✗ 256 mm sınırını aşıyor: ölçüyü küçültün'}</p>`}`;
}

function ayarCiz() {
  const d = PARTS.byId[S.parca];
  const v = S.ayar;
  $('#ayarlar').innerHTML = `<div class="card">
    <div id="pr">${paramHTML(d, v, 'p-')}</div>
    <div id="ist"></div>
    <p class="note" id="bilgi"></p>
    <div class="row"><button class="btn pri" id="ekle">＋ Montaja ekle</button>${d.hazir ? '' : '<button class="btn" id="stl">STL indir</button>'}<button class="btn" id="sifirla">Varsayılan</button></div>
    ${d.hazir ? '' : '<p class="note">Baskı önerisi: PLA ya da PETG, 0,2 mm katman, 3 duvar, %25 dolgu. Dişliler için 4 duvar; tabla üstünde düz yüzü aşağıda kalacak şekilde basın.</p>'}
  </div>`;
  paramBagla($('#pr'), d, v, tekGuncelle);
  $('#ekle').onclick = () => { montajaEkle(S.parca, { ...v }); sekme('montaj'); };
  $('#sifirla').onclick = () => { S.ayar = defaults(d); listeCiz(); tekGuncelle(); };
  $('#stl') && ($('#stl').onclick = () => indir(dosyaAdi(S.parca, v), stl(baskiMan(S.parca, v), d.ad)));
  tekGuncelle(true);
}

function tekGuncelle(ilk) {
  const d = PARTS.byId[S.parca];
  let k;
  try { k = geo(S.parca, S.ayar); } catch (e) { toast('Bu ayarlarla parça oluşturulamadı'); return; }
  if ($('#ist')) $('#ist').innerHTML = istatistik(k, d);
  if ($('#bilgi')) $('#bilgi').textContent = d.bilgi ? d.bilgi({ ...defaults(d), ...S.ayar }) : '';
  $('#chip').innerHTML = `<b>${esc(d.ad)}</b>${fmt(k.max[0] - k.min[0])} × ${fmt(k.max[1] - k.min[1])} × ${fmt(k.max[2] - k.min[2])} mm`;
  if (!scene) return;
  tekGrup.clear();
  const n = parcaNesnesi(S.parca, S.ayar);
  n.position.set(-(k.min[0] + k.max[0]) / 2, -(k.min[1] + k.max[1]) / 2, -k.min[2]);
  tekGrup.add(n);
  if (ilk === true) sigdir(tekGrup, false);
}

function parcaSec(id) {
  S.parca = id; S.ayar = defaults(PARTS.byId[id]);
  listeCiz();
  $('#ayarlar')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

// ---------------- Montaj ----------------
function nesneKur(it) {
  const eski = montajGrup.children.find(c => c.userData.uid === it.uid);
  const n = parcaNesnesi(it.id, it.v, it.renk);
  n.userData.uid = it.uid;
  n.position.fromArray(it.pos); n.rotation.set(...it.rot.map(a => a * D2R));
  if (eski) { const sec = tc?.object === eski; montajGrup.remove(eski); if (sec) tc.attach(n); }
  montajGrup.add(n);
  if (hareketli() && !S.patlat && S.adim === null) konumla(n, it, new THREE.Vector3());
  return n;
}
function konumla(o, it, off, ob) {
  o.position.fromArray(it.pos).add(off);
  o.rotation.set(...it.rot.map(a => a * D2R));
  if (it.e && eklemler()) {
    o.updateMatrix();
    o.matrix.premultiply(eklemMat(it.e, ob));
    o.matrix.decompose(o.position, o.quaternion, o.scale);
  }
}
function montajYenile() {
  if (!scene) return;
  tc.detach();
  montajGrup.clear();
  for (const it of S.items) nesneKur(it);
  vurgula();
  if (S.patlat || S.adim !== null || hareketli()) yerlestir();
}
const nesne = uid => montajGrup?.children.find(c => c.userData.uid === uid);
function vurgula() {
  if (!scene) return;
  for (const c of montajGrup.children) {
    const m = c.userData.mesh.material;
    m.emissive.set(c.userData.uid === S.sel ? 0xe8731a : 0x000000);
    m.emissiveIntensity = c.userData.uid === S.sel ? 0.35 : 0;
  }
  const o = nesne(S.sel);
  if (o && !S.patlat && S.adim === null && !hareketli()) { tc.attach(o); tc.setMode(S.mod); } else tc.detach();
}

function montajaEkle(id, v, sessiz) {
  // Yeni parçayı mevcut montajın yanına koy
  let x = 0;
  if (S.items.length && scene) {
    const kutu = new THREE.Box3().setFromObject(montajGrup);
    x = Math.ceil((kutu.max.x + 20) / 10) * 10;
  }
  const k = geo(id, v);
  const it = { uid: S.uid++, id, v: { ...v }, pos: [x - Math.round(k.min[0] / 10) * 10, 0, -k.min[2]], rot: [0, 0, 0] };
  S.items.push(it); S.sel = it.uid;
  if (scene) { nesneKur(it); vurgula(); }
  kaydet();
  if (!sessiz) toast(`${PARTS.byId[id].ad} montaja eklendi`);
  return it;
}

function merkezler() {
  const kutu = new THREE.Box3(), M = new Map();
  for (const it of S.items) {
    const k = geo(it.id, it.v);
    const b = new THREE.Box3(new THREE.Vector3(...k.min), new THREE.Vector3(...k.max));
    const mat = new THREE.Matrix4().compose(new THREE.Vector3(...it.pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...it.rot.map(a => a * D2R))), new THREE.Vector3(1, 1, 1));
    b.applyMatrix4(mat); kutu.union(b); M.set(it.uid, b.getCenter(new THREE.Vector3()));
  }
  return { genel: kutu.getCenter(new THREE.Vector3()), boy: kutu.getSize(new THREE.Vector3()).length(), M };
}
function ofset(it, i, mm, f) {
  if (it.ex) return new THREE.Vector3(...it.ex).multiplyScalar(f);
  const c = mm.M.get(it.uid), d = c.clone().sub(mm.genel);
  if (d.length() < 4) d.set(0, 0, i % 2 ? 1 : -1).multiplyScalar(10);
  const L = d.length();
  return d.multiplyScalar((0.6 + 30 / Math.max(L, 10) + mm.boy / 1500) * f);
}
let adimAnim = null;
function yerlestir() {
  if (!scene) return;
  const mm = merkezler(), ob = new Map();
  S.items.forEach((it, i) => {
    const o = nesne(it.uid); if (!o) return;
    const mat = o.userData.mesh.material, ln = o.userData.ln.material;
    let f = S.patlat, gor = true, hayal = false;
    if (S.adim !== null) {
      f = 0;
      if (i > S.adim) hayal = true;
      if (i === S.adim) f = adimAnim ?? 0;
    }
    konumla(o, it, ofset(it, i, mm, f), ob);
    o.visible = gor;
    mat.transparent = hayal; mat.opacity = hayal ? 0.1 : 1; mat.depthWrite = !hayal;
    ln.opacity = hayal ? 0.06 : 0.32;
    if (S.adim !== null) { mat.emissive.set(i === S.adim ? 0xe8731a : 0); mat.emissiveIntensity = i === S.adim ? 0.4 : 0; }
  });
}
function patlatAnim(hedef) {
  const t0 = performance.now(), f0 = S.patlat, sure = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 750;
  tc?.detach();
  anim.push(t => {
    const k = Math.min(1, (t - t0) / sure), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
    S.patlat = f0 + (hedef - f0) * e;
    const sl = $('#patlat'); if (sl) sl.value = Math.round(S.patlat * 100);
    yerlestir();
    if (k >= 1) { if (!S.patlat) vurgula(); return false; }
  });
}
function adimGit(n) {
  if (!S.items.length) return;
  S.adim = Math.max(0, Math.min(S.items.length - 1, n)); S.patlat = 0; tc?.detach();
  $('#adimlar').classList.remove('hide');
  const it = S.items[S.adim];
  $('#a-yazi').textContent = `Adım ${S.adim + 1} / ${S.items.length}: ${it.ad || PARTS.byId[it.id].ad}`;
  const t0 = performance.now(), sure = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 700;
  adimAnim = 1;
  anim.push(t => { const k = Math.min(1, (t - t0) / sure); adimAnim = (1 - k) ** 3; yerlestir(); if (k >= 1) { adimAnim = 0; return false; } });
  yerlestir();
}
function adimKapat() { S.adim = null; adimAnim = null; $('#adimlar').classList.add('hide'); yerlestir(); vurgula(); }

function konumYaz(it) {
  for (let i = 0; i < 3; i++) {
    const a = document.getElementById('px' + i), b = document.getElementById('rx' + i);
    if (a && document.activeElement !== a) a.value = it.pos[i];
    if (b && document.activeElement !== b) b.value = it.rot[i];
  }
}

function bom() {
  const g = new Map();
  for (const it of S.items) {
    const d = PARTS.byId[it.id], p = { ...defaults(d), ...it.v }, key = it.id + JSON.stringify(p);
    if (!g.has(key)) g.set(key, { d, p, n: 0, it, ad: it.ad });
    g.get(key).n++;
  }
  return [...g.values()];
}
function ozet(d, p) {
  return d.params.filter(q => !q.bool).slice(0, 3).map(q => {
    const v = p[q.k]; const s = q.sec ? q.sec.find(x => x[0] === String(v))?.[1].split(' (')[0] : `${fmt(v)}${q.b === 'mm' ? ' mm' : q.b || ''}`;
    return `${q.ad.toLocaleLowerCase('tr').split(' (')[0]} ${s}`;
  }).join(', ');
}

function montajPanel() {
  const p = $('#p-montaj');
  const it = S.items.find(i => i.uid === S.sel);
  const d = it && PARTS.byId[it.id];
  const liste = bom(), bas = liste.filter(x => !x.d.hazir), al = liste.filter(x => x.d.hazir);
  const toplamG = bas.reduce((s, x) => s + geo(x.it.id, x.it.v).hacim / 1000 * 1.24 * x.n, 0);
  p.innerHTML = !S.items.length ? `<h2>Montaj</h2><div class="empty">Montaj boş. <b>Parçalar</b> sekmesinden bir parça seçip “Montaja ekle” deyin ya da <b>Projeler</b> sekmesinden hazır bir robot açın.</div>` : `
   ${eklemler() ? hareketHTML() : ''}
   <h2>Ayır ve birleştir</h2>
   <div class="row"><button class="btn" id="m-ayir">↔ Ayır</button><button class="btn" id="m-birles">→← Birleştir</button><button class="btn dark" id="m-adim">▶ Adım adım montaj</button></div>
   <div class="slider"><span class="note">Birleşik</span><input type="range" id="patlat" min="0" max="100" value="${Math.round(S.patlat * 100)}" aria-label="Ayırma miktarı"><span class="note">Ayrık</span></div>
   ${it ? `<div class="card"><h2 style="margin:0 0 4px">${esc(it.ad || d.ad)}</h2><p class="note">${esc(d.acik)}</p>
     <div id="mp">${paramHTML(d, { ...defaults(d), ...it.v }, 'm-')}</div>
     <h3>Konum (mm) ve dönüş (°)</h3>
     <div class="xyz"><span></span><b>X</b><b>Y</b><b>Z</b>
      <span>Konum</span>${[0, 1, 2].map(i => `<input class="num" id="px${i}" type="number" step="5" value="${it.pos[i]}" aria-label="Konum ${'XYZ'[i]}">`).join('')}
      <span>Dönüş</span>${[0, 1, 2].map(i => `<input class="num" id="rx${i}" type="number" step="15" value="${it.rot[i]}" aria-label="Dönüş ${'XYZ'[i]}">`).join('')}</div>
     <p class="note">Sahnede okları sürükleyerek de taşıyabilirsiniz (5 mm adım), döndürme 15° adımla çalışır.</p>
     <h3>Renk</h3><div class="cols">${RENKLER.map(r => `<button data-r="${r}" style="background:${r}" aria-pressed="${(it.renk || '') === r}" aria-label="Renk ${r}"></button>`).join('')}<button data-r="" aria-pressed="${!it.renk}" aria-label="Kategori rengi" style="background:${KATEGORI[d.kat].renk};outline:2px dashed var(--panel);outline-offset:-6px"></button></div>
     <div class="row"><button class="btn" id="m-kopya">⧉ Kopyala</button><button class="btn" id="m-sil">Sil</button><button class="btn" id="m-tabla">Tablada göster</button>${d.hazir ? '' : '<button class="btn" id="m-stl">STL indir</button>'}</div>
   </div>` : '<p class="note">Bir parçayı düzenlemek için sahnede ona dokunun ya da aşağıdaki listeden seçin.</p>'}
   <h2>Parçalar (${S.items.length})</h2>
   <div class="list">${S.items.map((x, i) => { const dd = PARTS.byId[x.id]; return `<button class="item" data-uid="${x.uid}" aria-current="${x.uid === S.sel}"><span class="dot" style="background:${x.renk || KATEGORI[dd.kat].renk}"></span><span><b>${i + 1}. ${esc(x.ad || dd.ad)}</b><small>${esc(ozet(dd, { ...defaults(dd), ...x.v }))}</small></span></button>`; }).join('')}</div>
   <h2>Malzeme listesi</h2>
   <h3>Basılacak parçalar · yaklaşık ${fmt(toplamG)} g PLA (tam dolu)</h3>
   <table><tbody>${bas.map(x => `<tr><td>${esc(x.ad || x.d.ad)}<br><span class="note">${esc(ozet(x.d, x.p))}</span></td><td class="r">${x.n} adet</td></tr>`).join('')}</tbody></table>
   ${al.length ? `<h3>Satın alınacak hazır parçalar</h3><table><tbody>${al.map(x => `<tr><td>${esc(x.d.ad)}<br><span class="note">${esc(ozet(x.d, x.p))}</span></td><td class="r">${x.n} adet</td></tr>`).join('')}</tbody></table>` : ''}
   <p class="note">Bağlantılar için M3 vida (8–20 mm), M3 somun ve pul gerekir.</p>
   <div class="row"><button class="btn pri" id="m-zip">Basılacakların hepsini indir (ZIP)</button></div>
   <h2>Kayıt</h2>
   <p class="note">Montaj bu tarayıcıda kendiliğinden saklanır. Başka cihaza taşımak için dosya olarak kaydedin.</p>
   <div class="row"><button class="btn" id="m-kaydet">Dosyaya kaydet</button><button class="btn" id="m-ac">Dosyadan aç</button><button class="btn" id="m-temizle">Montajı temizle</button></div>`;

  if (!S.items.length) return;
  if (eklemler()) hareketBagla();
  $('#m-ayir').onclick = () => { adimKapat(); gosteriDur(); patlatAnim(1); };
  $('#m-birles').onclick = () => { adimKapat(); patlatAnim(0); };
  $('#m-adim').onclick = () => { gosteriDur(); adimGit(0); };
  $('#patlat').oninput = e => { if (S.adim !== null) adimKapat(); S.patlat = e.target.value / 100; tc?.detach(); yerlestir(); if (!S.patlat) vurgula(); };
  p.querySelectorAll('.item[data-uid]').forEach(b => b.onclick = () => sec(+b.dataset.uid, true));
  $('#m-zip').onclick = () => {
    const dosyalar = [], adlar = new Set();
    for (const x of bas) {
      let ad = dosyaAdi(x.d.id, x.p); while (adlar.has(ad)) ad = ad.replace('.stl', '_.stl'); adlar.add(ad);
      dosyalar.push({ ad: (x.n > 1 ? `${x.n}x_` : '') + ad, veri: stl(baskiMan(x.d.id, x.p), x.d.ad) });
    }
    dosyalar.push({ ad: 'malzeme-listesi.txt', veri: [...bas.map(x => `${x.n} × ${x.d.ad} (${ozet(x.d, x.p)})`), '', 'Satın alınacak:', ...al.map(x => `${x.n} × ${x.d.ad} (${ozet(x.d, x.p)})`), '', 'M3 vida, somun ve pul'].join('\r\n') });
    indir('roboparca-montaj.zip', zipYap(dosyalar), false);
  };
  $('#m-kaydet').onclick = () => indir('roboparca-montaj.json', JSON.stringify({ surum: 1, proje: S.proje, items: S.items.map(({ uid, ...r }) => r) }, null, 1), false);
  $('#m-ac').onclick = () => $('#dosya').click();
  $('#m-temizle').onclick = () => {
    if ($('#m-temizle').dataset.onay) { S.items = []; S.sel = null; gosteriDur(); S.proje = null; S.q = {}; adimKapat(); S.patlat = 0; montajYenile(); kaydet(); montajPanel(); toast('Montaj temizlendi'); }
    else { $('#m-temizle').dataset.onay = 1; $('#m-temizle').textContent = 'Emin misiniz? Tekrar dokunun'; }
  };
  if (!it) return;
  paramBagla($('#mp'), d, it.v, () => { nesneKur(it); vurgula(); if (S.patlat) yerlestir(); kaydet(); });
  for (let i = 0; i < 3; i++) {
    $('#px' + i).onchange = e => { it.pos[i] = +e.target.value || 0; nesneKur(it); vurgula(); kaydet(); };
    $('#rx' + i).onchange = e => { it.rot[i] = +e.target.value || 0; nesneKur(it); vurgula(); kaydet(); };
  }
  p.querySelectorAll('.cols button').forEach(b => b.onclick = () => { it.renk = b.dataset.r || undefined; nesneKur(it); vurgula(); kaydet(); montajPanel(); });
  $('#m-kopya').onclick = kopyala;
  $('#m-sil').onclick = sil;
  $('#m-tabla').onclick = () => { S.parca = it.id; S.ayar = { ...defaults(d), ...it.v }; sekme('parca'); listeCiz(); };
  $('#m-stl') && ($('#m-stl').onclick = () => indir(dosyaAdi(it.id, { ...defaults(d), ...it.v }), stl(baskiMan(it.id, it.v), d.ad)));
}
// ---------------- Robotu hareket ettir ----------------
function ucNokta() {
  const P = projeAl(), E = eklemler(); if (!P?.uc) return null;
  return new THREE.Vector3(...P.uc).applyMatrix4(eklemMat(E[E.length - 1].id));
}
function hareketHTML() {
  const E = eklemler(), P = projeAl();
  return `<div class="card" id="hareket"><h2 style="margin:0 0 4px">Robotu hareket ettir</h2>
   <p class="note">${esc(P.ozet)}</p>
   ${E.map(j => `<label class="eklem"><span>${esc(j.ad)}</span><input type="range" data-j="${j.id}" min="${j.min}" max="${j.max}" step="1" value="${Math.round(S.q[j.id] || 0)}" aria-label="${esc(j.ad)}"><output id="q-${j.id}">${Math.round(S.q[j.id] || 0)}${j.tip === 'kay' ? ' mm' : '°'}</output></label>`).join('')}
   <p class="note" id="uc-yaz"></p>
   <div class="row"><button class="btn dark" id="h-gos">${S.gosteri ? '■ Gösteriyi durdur' : '▶ Al-bırak gösterisi'}</button><button class="btn" id="h-sif">Sıfırla</button></div>
   ${P.id === 'scara' ? `<p class="note">Omuz ve dirsekte motor sikloid redüktörü sürer: ${S.items.find(x => x.id === 'sr_disk')?.v?.N || 20} pim → 1:${(S.items.find(x => x.id === 'sr_disk')?.v?.N || 20) - 1}. İki disk 180° karşılıklı çalışır, böylece titreşim dengelenir ve yük her an çok sayıda pime yayılır. Boşluğu en aza indirmek için diski tolerans ayarıyla (0,05–0,1 mm) basın, pimleri hafif sıkı takın. Baskı parçalarla sıfır boşluk olmaz ama 1:19 oranla kol ucunda boşluk çok küçülür.</p>` : ''}
  </div>`;
}
function ucYaz() {
  const u = ucNokta(), el = $('#uc-yaz'); if (!u || !el) return;
  el.innerHTML = `Alet ucu konumu: <b>X ${fmt(Math.round(u.x))} · Y ${fmt(Math.round(u.y))} · Z ${fmt(Math.round(u.z))} mm</b> (erişim ${fmt(Math.round(Math.hypot(u.x, u.y)))} mm)`;
}
function eklemUygula() {
  for (const j of eklemler()) {
    const s = document.querySelector(`#hareket input[data-j="${j.id}"]`), o = $('#q-' + j.id), v = Math.round(S.q[j.id] || 0);
    if (s && document.activeElement !== s) s.value = v;
    if (o) o.textContent = v + (j.tip === 'kay' ? ' mm' : '°');
  }
  ucYaz();
  if (S.adim !== null) { S.adim = null; adimAnim = null; $('#adimlar').classList.add('hide'); }
  if (S.patlat) S.patlat = 0;
  const sl = $('#patlat'); if (sl) sl.value = 0;
  tc?.detach(); yerlestir();
  if (!hareketli()) vurgula();
}
function hareketBagla() {
  ucYaz();
  $('#hareket').querySelectorAll('input[data-j]').forEach(s => s.oninput = () => { gosteriDur(); S.q[s.dataset.j] = +s.value; eklemUygula(); kaydet(); });
  $('#h-sif').onclick = () => { gosteriDur(); hedefeGit(Object.fromEntries(eklemler().map(j => [j.id, 0])), 700); };
  $('#h-gos').onclick = () => S.gosteri ? gosteriDur() : gosteriBasla();
}
let hedefAnim = 0;
function hedefeGit(h, sure, bitti) {
  const q0 = { ...S.q }, t0 = performance.now(), no = ++hedefAnim;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) sure = 1;
  anim.push(t => {
    if (no !== hedefAnim) return false;
    const k = Math.min(1, (t - t0) / sure), e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
    for (const j of eklemler() || []) S.q[j.id] = (q0[j.id] || 0) + ((h[j.id] ?? q0[j.id] ?? 0) - (q0[j.id] || 0)) * e;
    if (!eklemler()) return false;
    eklemUygula();
    if (k >= 1) { kaydet(); bitti?.(); return false; }
  });
  if (!scene) { Object.assign(S.q, h); eklemUygula(); kaydet(); }
}
function gosteriBasla() {
  const G = projeAl()?.gosteri; if (!G || !scene) return;
  S.gosteri = true; let i = 0;
  const b = $('#h-gos'); if (b) b.textContent = '■ Gösteriyi durdur';
  const sonraki = () => { if (!S.gosteri) return; const p = G[i++ % G.length]; hedefeGit(p, 1100, () => setTimeout(sonraki, 250)); };
  sonraki();
}
function gosteriDur() {
  if (!S.gosteri) return;
  S.gosteri = false; hedefAnim++;
  const b = $('#h-gos'); if (b) b.textContent = '▶ Al-bırak gösterisi';
}
function kopyala() {
  const it = S.items.find(i => i.uid === S.sel); if (!it) return;
  const y = { ...structuredClone(it), uid: S.uid++, pos: [it.pos[0] + 20, it.pos[1] + 20, it.pos[2]] };
  S.items.splice(S.items.indexOf(it) + 1, 0, y); S.sel = y.uid;
  if (scene) { nesneKur(y); vurgula(); }
  kaydet(); montajPanel(); toast('Kopyalandı');
}
function sil() {
  const i = S.items.findIndex(x => x.uid === S.sel); if (i < 0) return;
  S.items.splice(i, 1); S.sel = null;
  if (scene) montajYenile();
  kaydet(); montajPanel(); toast('Parça silindi');
}
function sec(uid, panelden) {
  S.sel = uid;
  if (S.adim !== null) adimKapat();
  vurgula(); montajPanel();
  if (!panelden) { const b = $(`.item[data-uid="${uid}"]`); b?.scrollIntoView({ block: 'nearest' }); }
  if (panelden) $('#p-montaj .card')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function secimOlaylari() {
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let bas = null;
  renderer.domElement.addEventListener('pointerdown', e => { bas = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!bas || S.sekme !== 'montaj' || tc.dragging) return;
    if (Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hedef = montajGrup.children.filter(c => c.visible && !c.userData.mesh.material.transparent).map(c => c.userData.mesh);
    const h = ray.intersectObjects(hedef, false)[0];
    if (h) sec(h.object.parent.userData.uid);
    else if (!tc.axis) { S.sel = null; vurgula(); montajPanel(); }
  });
}

// ---------------- Kayıt ----------------
function kaydet() {
  try { localStorage.setItem(KAYIT, JSON.stringify({ proje: S.proje, q: S.q, items: S.items.map(({ uid, ...r }) => r) })); } catch {}
}
function yukle(veri) {
  const items = (veri?.items || []).filter(x => x && PARTS.byId[x.id] && Array.isArray(x.pos) && Array.isArray(x.rot));
  S.items = items.map(x => ({ uid: S.uid++, id: x.id, v: { ...(x.v || {}) }, pos: x.pos.slice(0, 3).map(Number), rot: x.rot.slice(0, 3).map(Number), ...(x.renk ? { renk: String(x.renk) } : {}), ...(x.ad ? { ad: String(x.ad) } : {}), ...(x.e ? { e: String(x.e) } : {}), ...(Array.isArray(x.ex) ? { ex: x.ex.slice(0, 3).map(Number) } : {}) }));
  S.sel = null; gosteriDur();
  S.proje = PROJELER.some(p => p.id === veri?.proje && p.eklemler) ? veri.proje : null;
  S.q = {};
  for (const j of eklemler() || []) { const v = +veri?.q?.[j.id]; S.q[j.id] = Number.isFinite(v) ? Math.max(j.min, Math.min(j.max, v)) : 0; }
}
$('#dosya').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  try { yukle(JSON.parse(await f.text())); adimKapat(); S.patlat = 0; montajYenile(); kaydet(); montajPanel(); sigdir(montajGrup); toast('Montaj açıldı'); }
  catch { toast('Dosya okunamadı'); }
  e.target.value = '';
});

// ---------------- Projeler ----------------
function projeCiz() {
  $('#projeler').innerHTML = PROJELER.map(p => {
    const L = p.yap(), bas = L.filter(x => !PARTS.byId[x.id].hazir).length;
    return `<div class="card"><h4>${esc(p.ad)}</h4><p class="note" style="margin:0">${esc(p.ozet)}</p>
      <p class="note" style="margin:0">${bas} basılacak parça · ${L.length - bas} hazır parça</p>
      <div class="row" style="margin:4px 0 0"><button class="btn pri" data-p="${p.id}">Projeyi aç</button><button class="btn" data-p="${p.id}" data-adim="1">▶ Adım adım kur</button></div></div>`;
  }).join('');
  $('#projeler').onclick = e => {
    const b = e.target.closest('button[data-p]'); if (!b) return;
    const p = PROJELER.find(x => x.id === b.dataset.p);
    yukle({ items: p.yap(), proje: p.id });
    S.patlat = 0; S.adim = null;
    sekme('montaj'); montajYenile(); kaydet(); montajPanel();
    sigdir(montajGrup);
    if (b.dataset.adim) adimGit(0); else { $('#adimlar').classList.add('hide'); toast(`${p.ad} açıldı: “Ayır” ile parçaları ayırabilirsiniz`); }
  };
}

// ---------------- Sekmeler ----------------
function sekme(s) {
  if (S.sekme !== s) $('#panel').scrollTop = 0;
  S.sekme = s;
  for (const k of ['parca', 'montaj', 'proje']) {
    $('#t-' + k).setAttribute('aria-selected', k === s);
    $('#p-' + k).classList.toggle('hide', k !== s);
  }
  const montajda = s !== 'parca';
  if (scene) {
    yatak.visible = !montajda; tekGrup.visible = !montajda;
    izgara.visible = montajda; montajGrup.visible = montajda;
    if (!montajda) tc.detach(); else vurgula();
  }
  $('#arac').classList.toggle('hide', !montajda || !scene);
  $('#adimlar').classList.toggle('hide', !montajda || S.adim === null);
  if (s === 'montaj') montajPanel();
  if (s === 'parca') { tekGuncelle(); if (scene) sigdir(tekGrup); }
  else {
    const n = S.items.length, b = bom().filter(x => !x.d.hazir).length;
    $('#chip').innerHTML = n ? `<b>Montaj · ${n} parça</b>${b} çeşit basılacak parça` : '<b>Montaj boş</b>Parça ekleyin ya da bir proje açın';
    if (scene && n) sigdir(montajGrup);
  }
  try { localStorage.setItem(KAYIT + '-sekme', s); } catch {}
}

// ---------------- Başlat ----------------
async function basla() {
  W = await Module(window.__WASM__ ? { wasmBinary: window.__WASM__ } : {}); W.setup();
  PARTS = createParts(W);
  $('#yukle').remove();
  S.ayar = defaults(PARTS.byId[S.parca]);
  const glVar = sahne();
  try { const k = JSON.parse(localStorage.getItem(KAYIT) || 'null'); if (k) yukle(k); } catch {}
  if (!S.items.length) yukle({ items: PROJELER[0].yap(), proje: PROJELER[0].id });
  if (glVar) montajYenile();
  listeCiz(); projeCiz();

  $('#t-parca').onclick = () => sekme('parca');
  $('#t-montaj').onclick = () => sekme('montaj');
  $('#t-proje').onclick = () => sekme('proje');
  $('#ara').addEventListener('input', e => { S.arama = e.target.value; listeCiz(); });
  $('#cats').onclick = e => { const b = e.target.closest('button'); if (b) { S.kat = b.dataset.k; listeCiz(); } };
  $('#liste').addEventListener('click', e => { const b = e.target.closest('.item[data-id]'); if (b) parcaSec(b.dataset.id); });
  const mod = m => { S.mod = m; $('#b-tasi').setAttribute('aria-pressed', m === 'translate'); $('#b-dondur').setAttribute('aria-pressed', m === 'rotate'); tc?.setMode(m); };
  $('#b-tasi').onclick = () => mod('translate');
  $('#b-dondur').onclick = () => mod('rotate');
  $('#b-sigdir').onclick = () => sigdir(S.sekme === 'parca' ? tekGrup : montajGrup);
  $('#a-geri').onclick = () => adimGit(S.adim - 1);
  $('#a-ileri').onclick = () => adimGit(S.adim + 1);
  $('#a-kapat').onclick = adimKapat;
  addEventListener('keydown', e => {
    if (S.sekme !== 'montaj' || /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    if (S.adim !== null && e.key === 'ArrowRight') adimGit(S.adim + 1);
    else if (S.adim !== null && e.key === 'ArrowLeft') adimGit(S.adim - 1);
    else if (e.key === 't' || e.key === 'T') mod('translate');
    else if (e.key === 'r' || e.key === 'R') mod('rotate');
    else if ((e.key === 'Delete' || e.key === 'Backspace') && S.sel) sil();
    else if (e.key === 'd' && (e.ctrlKey || e.metaKey) && S.sel) { e.preventDefault(); kopyala(); }
    else if (e.key === 'Escape') { if (S.adim !== null) adimKapat(); else { S.sel = null; vurgula(); montajPanel(); } }
  });
  let ilk = 'parca';
  try { ilk = localStorage.getItem(KAYIT + '-sekme') || 'parca'; } catch {}
  sekme(['parca', 'montaj', 'proje'].includes(ilk) ? ilk : 'parca');
  if (glVar && S.sekme === 'parca') sigdir(tekGrup, true);
}
basla().catch(e => { const y = $('#yukle'); if (y) y.textContent = 'Parça motoru yüklenemedi: ' + (e?.message || e); console.error(e); });
