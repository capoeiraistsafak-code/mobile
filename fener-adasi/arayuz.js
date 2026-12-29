// Ekran: göstergeler, menüler, dokunmatik ve klavye girdisi.
const $ = i => document.getElementById(i), RES = {};
{ // Portreler ve simgeler gerçek modellerden çekilir
  const s = new THREE.Scene(), k = new THREE.PerspectiveCamera(30, 1, .1, 60), h = new THREE.HemisphereLight('#fff', '#9a8ab8', .7), d = new THREE.DirectionalLight('#fff', .65); d.position.set(3, 5, 4); s.add(h, d); cizer.setPixelRatio(1); cizer.setSize(160, 160, false); cizer.setClearColor(0, 0);
  const cek = (ad, m, y = .55) => { s.add(m); const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() / 2; k.position.set(c.x + Math.sin(y) * r * 3.5, c.y + r * .8, c.z + Math.cos(y) * r * 3.5); k.lookAt(c); cizer.render(s, k); RES[ad] = cizer.domElement.toDataURL(); s.remove(m); };
  for (const t of TURLER) cek(t, yaratikModeli(t)); for (const e in ESYA_CIZIM) cek(e, kur('e' + e, ESYA_CIZIM[e]())); for (const b in BINA_CIZIM) cek('b_' + b, kur('bina' + b, BINA_CIZIM[b]()));
}
boyutla();
const img = (r, c = '') => `<img src="${RES[r]}" alt="" class="${c}">`;

function bildir(m) { const d = document.createElement('div'); d.textContent = m; $('bildirim').append(d); while ($('bildirim').children.length > 3) $('bildirim').firstChild.remove(); setTimeout(() => d.remove(), 3600); }
function ortaYazi(a, b) { $('orta').hidden = !a; if (a) { $('orta').children[0].textContent = a; $('orta').children[1].textContent = b; } }
const yazilar = [];
function yazi(x, y, z, m, renk) { if (!oyunda || yazilar.length > 24) return; const d = document.createElement('b'); d.textContent = m; d.style.color = renk; $('yazilar').append(d); yazilar.push({ d, x, y, z, t: 0 }); }
const ekrana = (x, y, z) => { _v.set(x, y, z).project(kamera); return _v.z > 1 ? null : [(_v.x + 1) / 2 * innerWidth, (1 - _v.y) / 2 * innerHeight]; };
const koy = (e, v) => { if (e._v !== v) { e._v = v; e.textContent = v; } }, en = (e, o) => { const v = Math.round(kis(o, 0, 1) * 100) + '%'; if (e._w !== v) e.style.width = e._w = v; };

$('canta').innerHTML = Object.keys(ESYA).map(e => `<div id="e_${e}" title="${ESYA[e]}">${img(e)}<b></b></div>`).join('');
let hudT = 0, ekipK = '', haritaT = 0;
function hud(dt) {
  for (let i = yazilar.length; i--;) { const y = yazilar[i]; y.t += dt; const e = ekrana(y.x, y.y + y.t * 1.4, y.z); if (y.t > 1.1 || !e) { y.d.remove(); yazilar.splice(i, 1); } else { y.d.style.transform = `translate(${e[0]}px,${e[1]}px) translate(-50%,-50%)`; y.d.style.opacity = Math.min(1, (1.1 - y.t) * 3); } }
  const h = hedef, H = $('hedef'), I = $('isaret'); H.hidden = !h; const e = h && ekrana(h.x, h.y + h.m.userData.boy + h.m.userData.havada + .5, h.z); I.hidden = !e; if (e) I.style.transform = `translate(${e[0]}px,${e[1]}px)`;
  if ((hudT -= dt) > 0) return; hudT = .1;
  en($('can'), S.can / maxCan()); koy($('canY'), `${Math.max(0, Math.round(S.can))} / ${maxCan()}`); en($('ac'), S.ac / 100); en($('xp'), S.xp / xpGerek(S.sv)); koy($('sv'), S.sv);
  for (const k in ESYA) { const d = $('e_' + k); koy(d.lastChild, S.env[k]); d.classList.toggle('yok', !S.env[k]); }
  if (h) { koy($('hAd'), h.T.ad); koy($('hSv'), 'Sv ' + h.sv); koy($('hEl'), EL[h.T.el].ad); $('hEl').style.background = EL[h.T.el].renk; en($('hCan'), h.can / h.maxCan); const s = sansi(h, seciliFener()); koy($('hSans'), h.rol === 'boss' ? 'Yakalanamaz, yenmelisin' : `Yakalama şansı %${Math.round(s * 100)}`); I.style.color = h.rol !== 'boss' && s > .5 ? '#9dff9d' : '#ffe08a'; }
  const ek = ekipSirasi(), a = ek.map(i => S.yoldas[i].no + '-' + (i === S.aktif)).join(); if (a !== ekipK) { ekipK = a; $('ekip').innerHTML = ek.map((i, n) => `<button id="ek${n}" class="${i === S.aktif ? 'acik' : ''}" aria-label="${TUR[S.yoldas[i].tur].ad} çağır">${img(S.yoldas[i].tur)}<i><s></s></i></button>`).join(''); ek.forEach((i, n) => $('ek' + n).onclick = () => cagir(i)); }
  ek.forEach((i, n) => { const y = S.yoldas[i], b = $('ek' + n); en(b.querySelector('s'), y.can / guc(y.tur, y.sv).can); b.classList.toggle('yorgun', y.din > 0); });
  const g = GOREV[S.gorev]; $('gorev').hidden = !g; if (g) { const [n, m] = g.olcu(); koy($('gAd'), g.ad); koy($('gSay'), m > 1 ? `${n}/${m}` : ''); if (n >= m) { S.gorev++; bildir('Görev tamam!'); SES.seviye(); xpVer(15 + S.gorev * 6); } }
  const et = etkilesim(); $('etki').hidden = !et; if (et) koy($('etAd'), et.ad); $('iptal').hidden = !yerles;
  $('tYet').hidden = !eslik; if (eslik) { koy($('yetAd'), yetBekle > 0 ? Math.ceil(yetBekle) + ' sn' : 'Yetenek'); $('tYet').classList.toggle('yok', yetBekle > 0); }
  koy($('yer'), BIYOM_AD[biyom(O.x, O.z)]); koy($('gunY'), `${S.gun}. gün, ${gece > .5 ? 'gece' : 'gündüz'}`);
  if ((haritaT -= .1) <= 0) { haritaT = .3; harita(); }
}
function harita() {
  const c = $('harita').getContext('2d'), n = 208, o = v => (v + 130) / 260 * n; c.imageSmoothingEnabled = false; c.drawImage(haritaTuval, 0, 0, n, n); const nok = (x, z, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(o(x), o(z), r, 0, 7); c.fill(); };
  for (const v of canavarlar) if (v.rol === 'yabani' && uz(v, O) < 45) nok(v.x, v.z, 3, '#fff'); for (const b of S.bina) nok(b.x, b.z, b.t === 'ates' ? 6 : 4, '#ffb03b'); nok(DORUK.x, DORUK.z, 8, '#3b1d3f'); nok(DORUK.x, DORUK.z, 5, S.kazandi ? '#ffe08a' : '#ff5a5a');
  c.save(); c.translate(o(O.x), o(O.z)); c.rotate(-O.aci); c.fillStyle = '#3b1d3f'; c.beginPath(); c.moveTo(0, 14); c.lineTo(10, -10); c.lineTo(-10, -10); c.fill(); c.fillStyle = '#ffe08a'; c.beginPath(); c.moveTo(0, 10); c.lineTo(6, -7); c.lineTo(-6, -7); c.fill(); c.restore();
}

// ---------- menü
let sekme = 'yoldas';
const maliyet = i => Object.entries(i).map(([k, n]) => `<span class="${S.env[k] < n ? 'eksik' : ''}">${img(k)}${S.env[k]}/${n} ${ESYA[k]}</span>`).join('');
const ICERIK = {
  yoldas: () => {
    if (!S.yoldas.length) return '<p class="bos">Henüz yoldaşın yok. Bir yabaniyi biraz yor, sonra fener fırlat.</p>'; const us = S.bina.some(b => b.t === 'ates');
    return `<p>Ekip ${ekipSirasi().length}/${EKIP_MAX}, üs ${S.yoldas.filter(y => y.yer === 'us').length}/${US_MAX}. ${us ? 'Üsteki yoldaşlar uygun binada kendiliğinden çalışır.' : 'Üsse yoldaş göndermek için önce kamp ateşi kur.'}</p><div class="kartlar">` + S.yoldas.map((y, i) => { const T = TUR[y.tur], g = guc(y.tur, y.sv), isi = S.bina.find(b => b.isci === y.no);
      return `<article>${img(y.tur, 'por')}<div><h3>${T.ad} <small>Sv ${y.sv}</small></h3><em style="background:${EL[T.el].renk}">${EL[T.el].ad}</em><p>Can ${Math.round(y.can)}/${g.can}, güç ${Math.round(g.guc)}${T.binek ? ', binek' : ''}<br>${Object.entries(T.is).map(([k, n]) => `${IS[k]} ${n}`).join(', ')}<br>${isi ? 'Çalışıyor: ' + BINA[isi.t].ad : 'Yetenek: ' + T.yet.ad}</p></div><div class="sec">${[['ekip', 'Ekip'], ['us', 'Üs'], ['dinlen', 'Dinlen']].map(([k, a]) => `<button data-yer="${k}" data-i="${i}" aria-pressed="${y.yer === k}" ${k === 'us' && !us ? 'disabled' : ''}>${a}</button>`).join('')}</div></article>`; }).join('') + '</div>';
  },
  uretim: () => '<div class="kartlar">' + TARIF.map((t, i) => { const v = b => S.bina.some(q => q.t === b), kilit = t.tezgah && !v('tezgah') ? 'Tezgâh gerekli' : t.ates && !v('ates') ? 'Kamp ateşi gerekli' : t.tek && S.sapan ? 'Sende var' : ''; return `<article>${img(t.id, 'por')}<div><h3>${ESYA[t.id] || 'Sapan'}${t.adet > 1 ? ` <small>${t.adet} adet</small>` : ''}</h3><p>${t.aciklama}</p><div class="mal">${maliyet(t.ister)}</div></div><div class="sec"><button data-uret="${i}" class="ana" ${kilit || !yeter(t.ister) ? 'disabled' : ''}>${kilit || 'Üret'}</button></div></article>`; }).join('') + '</div>' + (S.env.parlak ? `<p><button data-parlak="1">Fırlatılacak: ${seciliFener() === 'parlak' ? 'Parlak fener' : 'Fener'} (değiştir)</button></p>` : ''),
  insa: () => '<div class="kartlar">' + Object.entries(BINA).map(([k, b]) => { const kilit = k !== 'ates' && !S.bina.some(q => q.t === 'ates') ? 'Önce kamp ateşi' : b.tek && S.bina.some(q => q.t === k) ? 'Kuruldu' : ''; return `<article>${img('b_' + k, 'por')}<div><h3>${b.ad}</h3><p>${b.aciklama}</p><div class="mal">${maliyet(b.ister)}</div></div><div class="sec"><button data-kur="${k}" class="ana" ${kilit || !yeter(b.ister) ? 'disabled' : ''}>${kilit || 'Kur'}</button></div></article>`; }).join('') + '</div>',
  defter: () => `<p>${new Set(S.yoldas.map(y => y.tur)).size}/${TURLER.length - 1} tür yoldaşın oldu. Üstünlük sırası: Su, Alev’i; Alev, Yaprak’ı; Yaprak, Taş’ı; Taş, Şimşek’i; Şimşek, Su’yu yener.</p><div class="kartlar">` + TURLER.map(t => { const g = S.gorulen[t], T = TUR[t], y = Object.keys(BIYOM).filter(b => BIYOM[b].includes(t)).map(b => BIYOM_AD[b]); return `<article class="${g ? '' : 'gizli'}">${img(t, 'por')}<div><h3>${g ? T.ad : 'Görülmedi'}</h3>${g ? `<em style="background:${EL[T.el].renk}">${EL[T.el].ad}</em>` : ''}<p>${g ? T.bilgi : 'Adayı gez, onunla karşılaş.'}<br>${y.join(', ') || BIYOM_AD.dag}</p></div></article>`; }).join('') + '</div>',
  ayar: () => `<div class="yardim"><h3>Nasıl oynanır</h3><p>Ağaca, kayaya ve çalıya vurarak malzeme topla. Yabaniyi yor, canı azaldıkça yakalama şansı artar, sonra fener fırlat. Yoldaşın yanında savaşır, üssünde çalışır, bazılarına binersin. Hazır olduğunda kuzeydeki Sisli Doruk’a çık ve Büyük Fener’i yeniden yak.</p><h3>Klavye ve fare</h3><dl>${[['W A S D', 'Yürü'], ['Shift', 'Koş'], ['Boşluk', 'Zıpla, uç'], ['Sol tık / J', 'Vur'], ['Sağ tık / Q', 'Fener fırlat'], ['E', 'Etkileş, bin'], ['R', 'Yoldaş yeteneği'], ['1 2 3 4', 'Yoldaş çağır'], ['F', 'Ye'], ['Tab', 'Menü'], ['Ok tuşları', 'Kamerayı çevir']].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><p><button data-ses="1">Ses: ${S.ses ? 'açık' : 'kapalı'}</button> <button data-sifir="1">Oyunu sıfırla</button></p><p>Oyun bu tarayıcıya kendiliğinden kaydedilir.</p></div>`,
};
let sifirOnay = false;
function menuCiz() { for (const b of $('sekmeler').children) if (b.dataset.s) b.setAttribute('aria-selected', b.dataset.s === sekme); $('icerik').innerHTML = ICERIK[sekme](); }
function menuAc(s) { if (!oyunda) return; if (s) sekme = s; durak = true; girdiBirak(); document.exitPointerLock?.(); $('menu').hidden = false; sifirOnay = false; menuCiz(); $('icerik').scrollTop = 0; }
function menuKapa() { $('menu').hidden = true; durak = false; kaydet(); }
$('sekmeler').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'kapat') return menuKapa(); sekme = b.dataset.s; menuCiz(); $('icerik').scrollTop = 0; };
$('icerik').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.yer) { const i = +d.i, y = S.yoldas[i], n = k => S.yoldas.filter(q => q.yer === k).length; if (y.yer === d.yer) return; if (d.yer === 'ekip' && n('ekip') >= EKIP_MAX) return bildir('Ekip dolu'); if (d.yer === 'us' && n('us') >= US_MAX) return bildir('Üs dolu'); if (S.aktif === i) cagir(i); y.yer = d.yer; usGuncelle(0); }
  if (d.uret) uret(TARIF[+d.uret]); if (d.parlak) S.parlakSec = seciliFener() === 'parlak' ? 0 : 1; if (d.ses) S.ses = S.ses ? 0 : 1; if (d.kur) { menuKapa(); yerlesBasla(d.kur); bildir('Yeri seç, sonra Yerleştir’e bas'); return; }
  if (d.sifir) { if (!sifirOnay) { sifirOnay = true; b.textContent = 'Emin misin? Her şey silinir'; return; } oyunda = false; try { localStorage.removeItem(ANAHTAR); } catch { } location.reload(); return; } menuCiz();
};
$('tMenu').onclick = () => menuAc(); $('iptal').onclick = yerlesIptal; $('etki').onclick = () => etkilesim()?.is(); $('devam').onclick = () => { $('zafer').hidden = true; durak = false; };
function zaferAc() { girdiBirak(); durak = true; $('zafer').hidden = false; $('zOzet').textContent = `${S.gun}. günde, ${S.sv}. seviyede, ${S.yoldas.length} yoldaşla başardın.`; }

// ---------- girdi
const tus = {}; let dokun = matchMedia('(pointer: coarse)').matches; const dokunAc = () => { dokun = true; document.body.classList.add('dokun'); }; if (dokun) dokunAc();
function girdiBirak() { for (const k in tus) tus[k] = 0; Object.assign(G, { x: 0, y: 0, kos: false, zip: false, vur: false }); kol = null; $('topuz').style.transform = ''; }
const tusHareket = () => { const x = (tus.KeyD || 0) - (tus.KeyA || 0), y = (tus.KeyS || 0) - (tus.KeyW || 0), n = Math.hypot(x, y) || 1; G.x = x / n; G.y = y / n; G.kos = !!(tus.ShiftLeft || tus.ShiftRight); G.zip = !!tus.Space; };
addEventListener('keydown', e => {
  if (!oyunda) return; if (['Tab', 'Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code) && !durak) e.preventDefault();
  if ((e.code === 'Tab' || e.code === 'Escape') && !$('menu').hidden) { e.preventDefault(); return menuKapa(); } if (durak || e.repeat) return; tus[e.code] = 1; tusHareket();
  if (e.code === 'Tab') menuAc(); else if (e.code === 'Escape') yerlesIptal(); else if (e.code === 'KeyE') etkilesim()?.is(); else if (e.code === 'KeyQ') firlat(); else if (e.code === 'KeyR') yetenek(); else if (e.code === 'KeyF') ye(); else if (e.code === 'KeyJ') G.vur = true; else if (/^Digit[1-4]$/.test(e.code)) cagir(ekipSirasi()[+e.code[5] - 1]);
});
addEventListener('keyup', e => { tus[e.code] = 0; if (!durak && oyunda) tusHareket(); if (e.code === 'KeyJ') G.vur = false; });
addEventListener('blur', girdiBirak); addEventListener('resize', boyutla); addEventListener('contextmenu', e => e.preventDefault());
const T = $('tuval'), bak = (dx, dy, h) => { kamYon -= dx * h; kamEgim = kis(kamEgim + dy * h, -.25, 1.2); }; let kol = null, bakP = null, fare = null;
T.addEventListener('pointerdown', e => {
  if (!oyunda || durak) return; T.setPointerCapture?.(e.pointerId);
  if (e.pointerType === 'mouse') { if (e.button === 2) return firlat(); if (yerles) return yerlesOnay(); if (document.pointerLockElement === T) { G.vur = true; return; } fare = { x: e.clientX, y: e.clientY, yol: 0 }; return; }
  dokunAc(); if (e.clientX < innerWidth * .45 && e.clientY > innerHeight * .35 && !kol) { kol = { id: e.pointerId, x: e.clientX, y: e.clientY }; $('kol').style.left = e.clientX + 'px'; $('kol').style.top = e.clientY + 'px'; } else if (!bakP) bakP = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
T.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { if (document.pointerLockElement === T) bak(e.movementX, e.movementY, .0026); else if (fare) { bak(e.clientX - fare.x, e.clientY - fare.y, .005); fare.yol += Math.abs(e.clientX - fare.x) + Math.abs(e.clientY - fare.y); fare.x = e.clientX; fare.y = e.clientY; } return; }
  if (kol?.id === e.pointerId) { const dx = e.clientX - kol.x, dy = e.clientY - kol.y, d = Math.hypot(dx, dy), m = Math.min(d, 52); G.x = d ? dx / d * m / 52 : 0; G.y = d ? dy / d * m / 52 : 0; G.kos = d > 60; $('topuz').style.transform = `translate(${d ? dx / d * m : 0}px,${d ? dy / d * m : 0}px)`; }
  else if (bakP?.id === e.pointerId) { bak(e.clientX - bakP.x, e.clientY - bakP.y, .0065); bakP.x = e.clientX; bakP.y = e.clientY; }
});
const birak = e => { if (e.pointerType === 'mouse') { G.vur = false; if (fare && fare.yol < 6) { vur(); try { T.requestPointerLock?.()?.catch?.(() => { }); } catch { } } fare = null; } if (kol?.id === e.pointerId) { kol = null; G.x = G.y = 0; G.kos = false; $('topuz').style.transform = ''; $('kol').style.left = $('kol').style.top = ''; } if (bakP?.id === e.pointerId) bakP = null; };
T.addEventListener('pointerup', birak); T.addEventListener('pointercancel', birak);
for (const [id, bas, bit] of [['tVur', () => G.vur = true, () => G.vur = false], ['tZip', () => G.zip = true, () => G.zip = false], ['tFener', firlat], ['tYet', yetenek], ['tYe', ye]]) { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); if (!durak) bas(); }); for (const o of ['pointerup', 'pointercancel']) b.addEventListener(o, () => bit?.()); }
setInterval(() => { if (!oyunda || durak) return; const x = (tus.ArrowRight || 0) - (tus.ArrowLeft || 0), y = (tus.ArrowDown || 0) - (tus.ArrowUp || 0); if (x || y) bak(x * 16, y * 9, .003); }, 16);

// ---------- açılış
{
  const vitrin = [['filizan', -3.4, 1.4], ['pirpir', 2.6, 1.8], ['mantarik', 1.5, 3], ['kozbek', -1.6, 3.4], ['damlik', 3.7, .2], ['tuykor', -.5, -3], ['cakilto', -5, -1.6], ['buzgaga', 5, -2]].map(([t, x, z]) => { const v = yaratik(t, 1, BASLA.x + x, BASLA.z + z, 'vitrin'); v.aci = Math.atan2(x, z); v.m.rotation.y = v.aci; return v; });
  O.y = zemin(O.x, O.z); O.m.position.set(O.x, O.y, O.z); const oyna = setInterval(() => { if (oyunda) return clearInterval(oyna); for (const v of vitrin) canlandir(v.m, v, .033, 0); canlandir(O.m, O, .033, 0); }, 33);
  let kayit = kayitOku(); const hazir = d => { if (d?.kayit?.env) kayit = d.kayit; $('devamEt').hidden = !kayit; $("yeni").hidden = false; $('yeni').textContent = kayit ? 'Yeni oyun' : 'Maceraya başla'; if (d?.oyunda && kayit) gir(kayit); };
  const gir = k => { if (oyunda) return; sesAc(); basla(k); $('acilis').hidden = true; $('hud').hidden = false; document.body.classList.add('oyunda'); if (!k) bildir('Büyük Fener söndü. Adayı yeniden aydınlat!'); };
  $('devamEt').onclick = () => gir(kayit); let emin = false; $('yeni').onclick = () => { if (kayit && !emin) { emin = true; $('yeni').textContent = 'Eski kayıt silinsin mi?'; return; } gir(null); }; addEventListener('pointerdown', () => { if (oyunda) sesAc(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { kaydet(); AC?.suspend?.(); } else if (oyunda) AC?.resume?.(); });
  const hot = window.claude?.hot; hot?.snapshot?.(() => { if (oyunda) { S.x = O.x; S.z = O.z; } return { oyunda, kayit: oyunda ? S : null }; }); hazir(null); if (hot?.ready) hot.ready(hazir); else if (hot?.data) hazir(hot.data);
  $('yukle').remove(); requestAnimationFrame(dongu);
}
