'use strict';
// Menü rafı, oyun akışı, tam ekran, ekran kilidi, hafifletme, ebeveyn bölümü
const goster = (id, v) => $(id).classList.toggle('gizli', !v);
let MOD = 'giris', rafNo = 0, OY = null, turNo = 0, kosu = 0, sure = 0, kilitli = false;
function yaziKoy(b, k = '') { $('yazi').classList.toggle('gizli', !b); $('yb').textContent = b; $('yk').textContent = k; $('yb').classList.toggle('uzun', b.length > 12); }
let bildT; function bildir(t) { $('bild').textContent = t; goster('bild', true); clearTimeout(bildT); bildT = setTimeout(() => goster('bild', false), 3800); }

// ---------- tam ekran ----------
const APP = window.PopitApp || null;   // Android uygulamasında (APK) tam ekran, kilit ve ekranı açık tutma cihazın kendisine yaptırılır
let appTam = true;
const tamMi = () => APP ? appTam : !!(document.fullscreenElement || document.webkitFullscreenElement);
async function tamAc() { if (APP) { if (!appTam) { appTam = true; APP.tam(true); tamEtiket(); } return true; } const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (tamMi()) return true; if (!f) return false; try { await f.call(d, { navigationUI: 'hide' }); return true; } catch (e) { return false; } }
async function tamDegis() { SFX.cik(); if (APP && appTam) { appTam = false; APP.tam(false); tamEtiket(); return; } if (tamMi()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else if (!await tamAc()) bildir('Bu tarayıcı tam ekranı açmıyor. Oyun, görünen alanın tamamını kullanıyor.'); }
const IC_TAM = '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>', IC_KUC = '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
function tamEtiket() { const t = tamMi(); $('bTam').innerHTML = t ? IC_KUC : IC_TAM; $('bTam').title = t ? 'Tam ekrandan çık' : 'Tam ekran'; $('bTam').setAttribute('aria-label', $('bTam').title); boyut(); }
for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, tamEtiket);

// ---------- ekran kilidi: çocuk oyundan çıkamasın, ekran kararmasın ----------
let uyanik = null;
async function uyanikTut() { if (APP) { APP.acikTut(MOD !== 'giris' && MOD !== 'mola'); return; } try { if (!uyanik && !document.hidden && navigator.wakeLock && MOD !== 'giris' && MOD !== 'mola') { uyanik = await navigator.wakeLock.request('screen'); uyanik.addEventListener('release', () => { uyanik = null; }); } } catch (e) {} }
function kilitle(v) {
  if (APP) APP.kilit(v);
  kilitli = v; document.body.classList.toggle('kilitli', v); $('bKilit').setAttribute('aria-pressed', v); $('bKilit').title = v ? 'Kilidi açmak için 3 saniye basılı tutun' : 'Ekranı kilitle'; $('bKilit').setAttribute('aria-label', $('bKilit').title);
  $('bKilit').innerHTML = `<i class="hal"></i><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="${v ? 'M8 11V8a4 4 0 0 1 8 0v3' : 'M8 11V7a4 4 0 0 1 7.6-1.7'}"/></svg>`;
  if (v) { uyanikTut(); tamAc().then(() => navigator.keyboard?.lock?.().catch(() => {})); try { history.pushState({ kilit: 1 }, ''); } catch (e) {} bildir('Ekran kilitlendi. Açmak için kilidi 3 saniye basılı tutun.'); } else { navigator.keyboard?.unlock?.(); bildir('Ekran kilidi açıldı.'); }
}
addEventListener('popstate', () => { if (kilitli) try { history.pushState({ kilit: 1 }, ''); } catch (e) {} });
document.addEventListener('pointerup', () => { if (kilitli && !tamMi()) tamAc(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { dur3B(); AU.ctx?.suspend?.(); } else { if (!panelAcik()) basla3B(); uyanikTut(); AU.ctx?.resume?.().catch(() => {}); } });
addEventListener('keydown', e => { if (kilitli) { if (!$('bKilit').contains(document.activeElement) || !['Enter', ' ', 'Tab'].includes(e.key)) e.preventDefault(); return; } if (e.target.tagName === 'INPUT') return; if (e.key === 'f' || e.key === 'F') tamDegis(); if (e.key === 'Escape') { if (panelAcik()) panel(false); else if (MOD === 'oyun') menu(); } }, true);
// Android geri düğmesi: kilitliyken hiçbir şey yapmaz, oyundan rafa döner, raftayken uygulamadan çıkar
window.appGeri = () => { if (kilitli) return 'kal'; if (panelAcik()) { panel(false); return 'kal'; } if (MOD === 'oyun') { menu(); return 'kal'; } return 'cik'; };
if (APP) $('kilitNot').textContent = 'Kilit açıkken ana ekran ve son uygulamalar hareketleri de durur. İlk seferde Android onay sorar, "Anladım" ya da "Tamam" deyin. Açmak için kilit simgesini 3 saniye basılı tutun.';
// basılı tutma: çocuk yanlışlıkla açamasın
function basili(id, sn, ok) { const b = $(id); let z = null; const bas = e => { if (z || (e.key && e.key !== 'Enter' && e.key !== ' ')) return; if (e.key) e.preventDefault(); b.style.setProperty('--sn', sn() + 's'); b.classList.add('tut'); z = setTimeout(() => { birak(); b.uzun = true; ok(); }, sn() * 1000); }, birak = () => { clearTimeout(z); z = null; b.classList.remove('tut'); }; b.addEventListener('pointerdown', bas); b.addEventListener('keydown', bas); for (const n of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur']) b.addEventListener(n, birak); }

// ---------- oyuncak rafı ----------
const RAFG = [];
function oyuncak(o) {
  const [s, r, m] = o.t, g = new THREE.Group(), B = SEKIL[s] ? sekilTahta(s, r) : cizgiTahta(s, r); B.scale.setScalar(2 / Math.max(B.en, B.boy)); g.add(B); g.b = B.b;
  if (m) { const n = m === 'yuz' ? yuz() : m.length === 1 ? cizgiTahta(m, r === 'mavi' ? 'sari' : 'mavi') : model(m); if (m.length === 1) n.scale.setScalar(1.15 / n.boy); else n.scale.setScalar(.58); n.position.set(.5, -.42, .5); g.add(n); g.n = n; }
  return g;
}
function menu(no = rafNo) {
  kosu++; TUR.iptal?.(); temizle(); MOD = 'menu'; OY = null; rafNo = no; const T = TUR = new Tur(), R = RAF[no], L = OYUN.filter(o => o.raf === R.id); duvarMat.color.set(R.duvar); yaziKoy('');
  document.body.dataset.mod = 'menu'; goster('tepe', true); goster('sekme', true); goster('noktalar', false); goster('bEv', false); $('baslik').textContent = R.ad; goster('baslik', true); [...$('sekme').children].forEach((b, i) => b.setAttribute('aria-pressed', i === no));
  const H = T.H, kol = T.W > H * 2.1 ? 4 : 2, sat = 4 / kol, hw = T.W / kol, hh = H / sat, r = Math.min(hw * .46, hh * .4), ahsap = mat('#c98d55', { roughness: .75 }); $('adlar').innerHTML = '';
  for (let s = 0; s < sat; s++) { const y = H / 2 - hh * (s + 1) + hh * .12; const p = new THREE.Mesh(KUTU, ahsap); p.scale.set(T.W + 14, .34, 2.4); p.castShadow = p.receiveShadow = true; T.ekle(p, 0, y, -.3); const alt = new THREE.Mesh(KUTU, mat('#a56f3f', { roughness: .8 })); alt.scale.set(T.W + 14, .14, 2.2); T.ekle(alt, 0, y - .22, -.35); }
  L.forEach((o, i) => { const x = (i % kol - (kol - 1) / 2) * hw, y = H / 2 - hh * (Math.floor(i / kol) + 1) + hh * .12 + .17 + r, g = oyuncak(o); g.scale.setScalar(r); T.ekle(g, x, y, .1); T.gel(g, i * .07); T.salin(g, .12);
    const h = T.hedef({ g, r: 1.05, aktif: true }, () => { for (const q of HEDEF) q.aktif = false; for (const b of g.b) { b.bas(); T.can((t, dt) => { b.tik(dt); }); } SFX.pop(); SFX.zip(); T.zipla(g, .5); T.bekle(.45).then(() => oyna(o)); });
    const d = document.createElement('button'); d.className = 'ad'; d.textContent = o.ad; d.dataset.oyun = o.id; d.onclick = () => { ac(); if (h.aktif) h.dokun(); }; $('adlar').append(d); d.yer = V3(x, y - r - .17, 1); d.style.maxWidth = hw * EK.pb - 8 + 'px'; });
  goster('adlar', true); adYerles();
}
function adYerles() { for (const d of $('adlar').children) { const p = d.yer.clone().project(cam); d.style.left = (p.x + 1) / 2 * EK.w + 'px'; d.style.top = (1 - p.y) / 2 * EK.h + 'px'; } }

// ---------- oyun akışı: kısa bölümler, sonunda kutlama ----------
async function oyna(o, bas = 0) {
  const no = ++kosu; TUR.iptal?.(); MOD = 'oyun'; OY = o; document.body.dataset.mod = 'oyun'; for (const k of ['sekme', 'baslik', 'adlar']) goster(k, false); goster('bEv', true); goster('noktalar', o.tur > 1); $('noktalar').innerHTML = '<i></i>'.repeat(o.tur); duvarMat.color.set(RAF.find(r => r.id === o.raf).duvar); uyanikTut();
  if (!bas) OZET = [];
  try {
    for (let i = bas; i < o.tur; i++) { turNo = i; [...$('noktalar').children].forEach((n, j) => n.classList.toggle('dolu', j < i)); TUR.iptal?.(); temizle(); TUR = new Tur(); await o.kur(TUR, i); if (no !== kosu) return; [...$('noktalar').children][i]?.classList.add('dolu'); if (sure > AYAR.mola * 60 && AYAR.mola) return mola(); }
    SON.add(o.id); if (OZET.filter(Boolean).length > 1) { TUR.iptal(); temizle(); TUR = new Tur(); await ozetGoster(TUR); }
    TUR.iptal(); temizle(); TUR = new Tur(); yaziKoy('Aferin!', o.ad); const g = nesne('yildiz'); g.scale.setScalar(Math.min(TUR.H, TUR.W) * .36); TUR.ekle(g, 0, 0, .5); TUR.gel(g); TUR.salin(g); TUR.zipla(g); TUR.hedef({ g, r: 1, aktif: true }, () => { SFX.pop(); TUR.zipla(g); sac(V3(0, 0, 3), Object.values(RENK), 14); }); await TUR.kutla(); await TUR.bekle(1.2); if (no === kosu) menu();
  } catch (e) { if (e !== IPTAL) { console.error(e); if (no === kosu) menu(); } }
}
const SON = new Set();
setInterval(() => { if (MOD === 'oyun' && !document.hidden && !panelAcik()) sure++; }, 1000);
function mola() { kosu++; TUR.iptal?.(); temizle(); MOD = 'mola'; uyanik?.release?.(); if (APP) APP.acikTut(false); document.body.dataset.mod = 'mola'; goster('bEv', false); goster('noktalar', false); goster('mola', true); yaziKoy(''); TUR = new Tur(); const g = yuz('uykulu'); g.scale.setScalar(Math.min(TUR.H * .3, TUR.W * .36)); TUR.ekle(g, 0, TUR.H * .16, .5); TUR.gel(g); TUR.salin(g); [7, 4, 0].forEach((y, i) => setTimeout(() => SFX.zil(y - 12, .2), i * 450)); }
basili('bDevam', () => 2, () => { sure = 0; goster('mola', false); menu(); });

// ---------- boyut: telefon, tablet, bilgisayar, dik ve yatay ----------
let bz; function boyut() { clearTimeout(bz); bz = setTimeout(() => { const w = EK.W, h = EK.H, pw = EK.w, ph = EK.h; sigdir(); if (panelAcik()) return; if (MOD === 'giris') { if (hazir) girisSahne(); return; } const fark = Math.abs(EK.W - w) + Math.abs(EK.H - h) > .4; if (MOD === 'menu' && (fark || pw !== EK.w || ph !== EK.h)) menu(); else if (MOD === 'oyun' && fark) oyna(OY, turNo); }, 160); }
addEventListener('resize', boyut); addEventListener('orientationchange', boyut);

// ---------- ebeveyn bölümü ----------
const panelAcik = () => !$('panel').classList.contains('gizli');
function panel(v) { goster('panel', v); if (v) { dur3B(); $('sAd').value = AYAR.ad; $('sSes').value = AYAR.ses * 100; for (const n of ['seviye', 'hafif', 'mola']) document.querySelectorAll(`[name=${n}]`).forEach(r => { r.checked = r.value === String(AYAR[n]); }); hafifYaz(); $('pKapat').focus(); } else { basla3B(); if (MOD === 'menu') menu(); else if (MOD === 'oyun') oyna(OY, turNo); else if (MOD === 'giris') girisSahne(); } }
const hafifYaz = () => { $('hafifSimdi').textContent = `Şu an kullanılan: ${HAFIF[hafifK].ad.toLocaleLowerCase('tr')}`; };
document.addEventListener('hafif', hafifYaz);
$('panel').addEventListener('change', e => { const { name, value } = e.target; if (name === 'seviye' || name === 'mola') AYAR[name] = +value; if (name === 'hafif') { AYAR.hafif = value === 'oto' ? 'oto' : +value; hafiflet(value === 'oto' ? 0 : +value); } ayarYaz(); });
$('sAd').oninput = () => { AYAR.ad = [...buyuk($('sAd').value)].filter(c => HARFLER.includes(c)).slice(0, 9).join(''); ayarYaz(); };
$('sSes').oninput = () => { AYAR.ses = $('sSes').value / 100; if (AU.m) AU.m.gain.value = AYAR.ses; ayarYaz(); }; $('sSes').onchange = () => SFX.pop();
$('pKapat').onclick = () => panel(false);
$('oyunListe').innerHTML = RAF.map(r => `<h3>${r.ad}</h3><ul>${OYUN.filter(o => o.raf === r.id).map(o => `<li><b>${o.ad}</b> ${o.ogretir}</li>`).join('')}</ul>`).join('');

// ---------- düğmeler ----------
const SIM = ['<b>123</b>', '<b>ABC</b>', '<svg viewBox="0 0 24 24" class="d"><circle cx="6" cy="10" r="2.3"/><circle cx="10" cy="6" r="2.3"/><circle cx="14.6" cy="6" r="2.3"/><circle cx="18.4" cy="10" r="2.3"/><path d="M12 11c3 0 6 4 5 7-1 2.5-3 1.2-5 1.200s-4 1.3-5-1.200c-1-3 2-7 5-7z"/></svg>', '<svg viewBox="0 0 24 24" class="d"><circle cx="7.5" cy="7.5" r="4.5"/><path d="M14 13h7v7h-7zM7 13l5 8H2z"/></svg>', '<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/></svg>', '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>'];
RAF.forEach((r, i) => { const b = document.createElement('button'); b.id = 'raf-' + r.id; b.innerHTML = `<span>${SIM[i]}</span><em>${r.ad}</em>`; b.style.setProperty('--r', [RENK.mavi, RENK.sari, RENK.yesil, RENK.pembe, RENK.mor, RENK.turuncu][i]); b.onclick = () => { ac(); SFX.pop(.8 + i * .08); menu(i); }; $('sekme').append(b); });
$('bEv').onclick = () => { SFX.cik(); menu(); }; $('bTam').onclick = tamDegis;
$('bKilit').onclick = () => { if ($('bKilit').uzun) { $('bKilit').uzun = false; return; } if (!kilitli) { SFX.cik(); kilitle(true); } else bildir('Kilidi açmak için 3 saniye basılı tutun.'); };
{ let a = false; $('bKilit').addEventListener('pointerdown', () => { $('bKilit').uzun = false; a = kilitli; }); basili('bKilit', () => kilitli ? 3 : 99, () => { if (kilitli) kilitle(false); }); }
$('bAile').onclick = () => { if ($('bAile').uzun) { $('bAile').uzun = false; return; } bildir('Ebeveyn bölümünü açmak için 2 saniye basılı tutun.'); }; $('bAile').addEventListener('pointerdown', () => { $('bAile').uzun = false; }); basili('bAile', () => 2, () => panel(true));
$('bBasla').onclick = async () => { ac(); SFX.pop(); SFX.kutla(); tamAc(); goster('giris', false); menu(0); uyanikTut(); };

// ---------- başlangıç ----------
kilitli = false; { const b = $('bKilit'); b.innerHTML = '<i class="hal"></i><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/></svg>'; }
hafiflet(hafifK); tamEtiket();
let hazir = false;
function girisSahne() { TUR.iptal?.(); temizle();
  const T = TUR = new Tur(), H = T.H, W = T.W; duvarMat.color.set(RAF[0].duvar); [['yildiz', 'turuncu', -.34, .33], ['kedi', 'mor', .33, .36], ['kalp', 'kirmizi', -.33, -.36], ['daire', 'gok', .34, -.34]].forEach(([s, r, x, y], i) => { const B = sekilTahta(s, r); B.scale.setScalar(Math.min(W, H) * .4 / B.boy); T.ekle(B, x * W, y * H); T.gel(B, i * .1); T.salin(B, .15); });
}
(document.fonts?.load ? Promise.race([Promise.all([document.fonts.load('800 40px "Baloo 2"', 'A3'), document.fonts.load('800 40px "Baloo 2"', 'ĞİŞ')]), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).catch(() => {}).then(() => {
  hazir = true; girisSahne();
  $('bBasla').disabled = false; $('bBasla').textContent = 'BAŞLA'; basla3B();
});
