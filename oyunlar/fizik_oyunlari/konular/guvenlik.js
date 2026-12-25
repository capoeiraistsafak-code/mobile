/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// GÜVENLİK — Kritik Kazanım Takip'teki sistemin aynısı (şifre + cihaz kaydı + CROW karga ekranı) tek dosyada.
//  1) Cihaz kimliği (ekran kartı, işlemci, bellek, platform, saat dilimi; tablette ekran) gizli anahtarla HMAC-SHA256'dan geçirilip
//     XXXX-XXXX-XXXX-XXXX-XXXX koduna çevrilir. Kod saklanmaz; yalnız ikinci dönüşümü (ozet) saklanır, her açılışta yeniden hesaplanır.
//  2) İlk girişte "Bu cihaz kaydedilsin mi?" sorulur. Kayıt başka cihaza taşınırsa doğru şifre de kabul edilmez; doğru şifrede ya da
//     3. yanlış denemede program o cihazda kendini siler ve yalnız CROW ekranı kalır.
//  3) Güvenlik payı: tarayıcı/sürücü güncellemesi kodu değiştirirse yanlışlıkla silinmesin diye cihaza özel rastgele anahtarın özeti
//     (ozetA) de saklanır; ikisinden biri tutarsa cihaz doğrudur ve tutmayan özet sessizce yenilenir.
//  4) Şifre yavaş özetle (PBKDF2-SHA256, 200 000 tekrar) denetlenir; düz yazı olarak hiçbir yerde durmaz.
//  5) DOSYA KİLİDİ (ek): IZIN listesine cihaz eklenirse dosyanın kopyası da yalnız o cihazlarda açılır (araclar/cihaz_ekle.py KOD). Liste boşsa kapalıdır.
//  6) DEPO KAYDI: program, bulunduğu deponun (USB bellek, disk, SSD, hafıza kartı) kimlik numarasına kaydolur; başka depoda açılmaz.
//     Kimlik numarası düz yazılmaz: önce koda, sonra ikinci özete çevrilir. Kaynağı:
//       Windows : BASLAT.bat deponun numarasını okur, yanına 3 dakika geçerli imzalı depo.js bırakır, kaydı bu dosyanın içindeki DEPO satırına yazar.
//       Android : dosyanın adresindeki depo numarası (…/storage/1A2B-3C4D/…). FAT32/exFAT bellekte bu numara Windows'takiyle aynıdır.
//       Tabletin iç belleği : numarası adreste yazmaz; kayıt cihazın kendisine yapılır.
//     Depo uymazsa program açılmaz ama kayıtlar SİLİNMEZ.
(function () {
const DEPO = [/*DEPO_KAYIT*/];
const IZIN = [/*CIHAZ_IZIN*/];
const CK_SIR = 'b7e3c1a95d2f4e60', CK_SIR2 = '9a41d7c2e8f03b56', SIFRE_TUR = 200000;
const VARSAYILAN = { tuz: 'Zml6aWstb3l1bmxhcmktMjAyNi10eg==', ozet: 'JxxyB33kRx3F9ZHF0N0KQx7TEp/Kjm8QiWBFDKRzu7w=' };
const oku = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, yaz = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } };

// ---------- ikinci saklama yeri (IndexedDB): biri silinse de öbüründen okunur ----------
const idb = () => new Promise((ok, red) => { const r = indexedDB.open('fizik-oyunlari-guvenlik', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => red(r.error); });
async function kvOku(k) { try { const d = await idb(); return await new Promise(ok => { const r = d.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => ok(undefined); }); } catch (e) { return undefined; } }
async function kvYaz(k, v) { try { const d = await idb(); await new Promise(ok => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = t.onerror = t.onabort = ok; }); } catch (e) { /* yok say */ } }

// ---------- özetler ----------
const b64 = u => btoa(String.fromCharCode.apply(null, new Uint8Array(u))), b64Coz = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function sha256Hex(msg) { const b = typeof msg === 'string' ? new TextEncoder().encode(msg) : msg; return [...sha256(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
function sha256(data) {
  const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const l = data.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n); m.set(data); m[l] = 0x80;
  const bits = l * 8; for (let i = 0; i < 4; i++) m[n - 1 - i] = (bits >>> (8 * i)) & 255; m[n - 5] = Math.floor(bits / 2 ** 32) & 255;
  const w = new Uint32Array(64), r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = (m[o + 4 * i] << 24) | (m[o + 4 * i + 1] << 16) | (m[o + 4 * i + 2] << 8) | m[o + 4 * i + 3];
    for (let i = 16; i < 64; i++) { const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) { const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0; }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  const out = new Uint8Array(32); H.forEach((v, i) => { out[4 * i] = v >>> 24; out[4 * i + 1] = (v >>> 16) & 255; out[4 * i + 2] = (v >>> 8) & 255; out[4 * i + 3] = v & 255; }); return out;
}
function hmacHex(anahtar, mesaj) { const enc = new TextEncoder(); let k = enc.encode(anahtar); if (k.length > 64) k = sha256(k);
  const ip = new Uint8Array(64 + enc.encode(mesaj).length), op = new Uint8Array(96);
  for (let i = 0; i < 64; i++) { ip[i] = (k[i] || 0) ^ 0x36; op[i] = (k[i] || 0) ^ 0x5c; } ip.set(enc.encode(mesaj), 64); op.set(sha256(ip), 64); return sha256Hex(op); }
// Web Crypto olmayan tarayıcılar için PBKDF2 (tek blok)
function pbkdf2Js(sifre, tuz, tur) {
  let k = sifre; if (k.length > 64) k = sha256(k);
  const ip = new Uint8Array(64), op = new Uint8Array(64);
  for (let i = 0; i < 64; i++) { ip[i] = (k[i] || 0) ^ 0x36; op[i] = (k[i] || 0) ^ 0x5c; }
  const hmac = m => { const a = new Uint8Array(64 + m.length); a.set(ip); a.set(m, 64); const b = new Uint8Array(96); b.set(op); b.set(sha256(a), 64); return sha256(b); };
  const ilk = new Uint8Array(tuz.length + 4); ilk.set(tuz); ilk[tuz.length + 3] = 1;
  let u = hmac(ilk); const t = u.slice();
  for (let i = 1; i < tur; i++) { u = hmac(u); for (let j = 0; j < 32; j++) t[j] ^= u[j]; }
  return t;
}
async function yavasOzet(metin, tuzB64, tur = SIFRE_TUR) { const m = new TextEncoder().encode(metin), tuz = b64Coz(tuzB64);
  if (window.crypto && crypto.subtle) try { const h = await crypto.subtle.importKey('raw', m, 'PBKDF2', false, ['deriveBits']); return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: tuz, iterations: tur, hash: 'SHA-256' }, h, 256)); } catch (e) { /* aşağıdaki yol */ }
  await new Promise(r => setTimeout(r, 30)); return b64(pbkdf2Js(m, tuz, tur)); }
function hizliOzet(s) { let h1 = 0xdeadbeef ^ 7, h2 = 0x41c6ce57 ^ 7; s = 'fizik-oyunlari:' + s;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); }

// ---------- şifre ----------
async function sifreKur(s) { const tuz = b64(crypto.getRandomValues(new Uint8Array(16))), ozet = await yavasOzet(s, tuz); if (!yaz('ch_kdf', JSON.stringify({ tuz, tur: SIFRE_TUR, ozet }))) return false; yaz('ch_sifre', null); return true; }
async function sifreKontrol(s) { let k = null; try { k = JSON.parse(oku('ch_kdf')); } catch (e) { /* yok say */ }
  if (k && k.ozet) return await yavasOzet(s, k.tuz, k.tur) === k.ozet;
  const eski = oku('ch_sifre');   // eski sürümde değiştirilmiş şifre: ilk doğru girişte yavaş özete taşınır, hızlı özet silinir
  if (eski) { if (hizliOzet(s) !== eski) return false; await sifreKur(s); return true; }
  return await yavasOzet(hizliOzet(s), VARSAYILAN.tuz) === VARSAYILAN.ozet; }

// ---------- cihaz ----------
function cihazKimligi() {
  const n = navigator, par = [n.platform || '', n.hardwareConcurrency || 0, n.deviceMemory || 0, n.maxTouchPoints || 0, Intl.DateTimeFormat().resolvedOptions().timeZone || ''];
  try { const gl = document.createElement('canvas').getContext('webgl'); const d = gl && gl.getExtension('WEBGL_debug_renderer_info');
    par.push(gl ? (d ? gl.getParameter(d.UNMASKED_VENDOR_WEBGL) + '|' + gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)) : 'gl-yok'); } catch (e) { par.push('gl-hata'); }
  if (n.maxTouchPoints > 1) { const a = [screen.width, screen.height].sort((x, y) => x - y); par.push(a.join('x') + '@' + (devicePixelRatio || 1)); }
  return par.join('#');
}
let KOD = '', ANAHTAR = '', KAYIT = null;
function cihazKodu() { if (KOD) return KOD; const h = hmacHex(CK_SIR, 'cihaz|' + cihazKimligi()), A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; let k = '';
  for (let i = 0; i < 20; i++) k += A[parseInt(h.substr(i * 2, 2), 16) & 31]; return KOD = k.match(/.{4}/g).join('-'); }
const cihazOzet = () => hmacHex(CK_SIR2, 'izin|' + cihazKodu()).slice(0, 40), anahtarOzet = () => hizliOzet('cihaz|' + ANAHTAR);
const kayitli = () => !!(KAYIT && KAYIT.ozet), dogruMu = o => o.ozet === cihazOzet() || (!!o.ozetA && o.ozetA === anahtarOzet()), yanlisMi = () => kayitli() && !dogruMu(KAYIT);
const kayitYaz = () => { yaz('ch_cihaz', KAYIT ? JSON.stringify(KAYIT) : null); return kvYaz('kayit', KAYIT ? JSON.stringify(KAYIT) : ''); };
function cihazKaydet() { KAYIT = { ozet: cihazOzet(), ozetA: anahtarOzet(), depo: depoOzet() || undefined, depoAd: D_AD || undefined, surum: 3, tarih: new Date().toLocaleDateString('tr-TR') }; return kayitYaz(); }
function cihazSifirla() { KAYIT = null; return kayitYaz(); }
/** Kayıt ve anahtar iki yerden okunur; şifre denetiminden önce beklenir. */
const HAZIR_ = (async () => { ANAHTAR = oku('ch_cihazAnahtari') || (await kvOku('anahtar')) || '';
  if (!ANAHTAR) ANAHTAR = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
  yaz('ch_cihazAnahtari', ANAHTAR); await kvYaz('anahtar', ANAHTAR);
  try { KAYIT = JSON.parse(oku('ch_cihaz') || (await kvOku('kayit')) || 'null'); } catch (e) { KAYIT = null; }
  if (oku('ch_imha') !== '1' && await kvOku('imha') === '1') { if (yaz('ch_imha', '1')) location.reload(); else kargaGoster(''); }
})().catch(e => console.warn('güvenlik', e));
/** Yanlış cihazda: oyunun bu cihazdaki kayıtları silinir, program bu cihazda kalıcı olarak kapanır. */
async function imha() { try { Object.keys(localStorage).filter(k => k.startsWith('ch_')).forEach(k => localStorage.removeItem(k)); } catch (e) { /* yok say */ }
  const y = yaz('ch_imha', '1'); await kvYaz('imha', '1'); await kvYaz('kayit', ''); if (y) location.reload(); else kargaGoster(''); }
/** Giriş denemesi: 'tamam' | 'yanlis' | 'imha' */
async function giris(s) { await HAZIR_; const d = await sifreKontrol(s);
  if (d && depoBaska()) return 'depo';
  if (yanlisMi()) { if (d) { await imha(); return 'imha'; } KAYIT.deneme = (KAYIT.deneme || 0) + 1; if (KAYIT.deneme >= 3) { await imha(); return 'imha'; } await kayitYaz(); return 'yanlis'; }
  if (!d) return 'yanlis';
  if (kayitli() && (KAYIT.ozet !== cihazOzet() || KAYIT.ozetA !== anahtarOzet())) { KAYIT.ozet = cihazOzet(); KAYIT.ozetA = anahtarOzet(); await kayitYaz(); }
  return 'tamam'; }

// ---------- depo ----------
const WIN = /^Win/i.test(navigator.platform || '');
let D_KOD = '', D_AD = '';   // bulunulan deponun kodu (okunabildiyse) ve görünen adı
const koda = h => { const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; let k = ''; for (let i = 0; i < 20; i++) k += A[parseInt(h.substr(i * 2, 2), 16) & 31]; return k.match(/.{4}/g).join('-'); };
const depoKod = no => koda(hmacHex(CK_SIR, 'depo|' + no.toUpperCase())), depoOzet = () => D_KOD && hmacHex(CK_SIR2, 'depo-izin|' + D_KOD).slice(0, 40);
/** Android adresindeki depo: { no } sökülebilir bellek · { ic: true } tabletin iç belleği · null okunamadı */
function depoAdres(adres) { let a = adres; try { a = decodeURIComponent(adres); } catch (e) { /* olduğu gibi */ }
  let m = a.match(/^file:\/\/\/(?:storage|mnt\/media_rw)\/([0-9A-F]{4}-[0-9A-F]{4}|[0-9A-F]{16})\//i) || a.match(/^content:\/\/com\.android\.externalstorage\.documents\/.*?(?:document|tree)\/([0-9A-F]{4}-[0-9A-F]{4}|[0-9A-F]{16}):/i); if (m) return { no: m[1] };
  m = /^file:\/\/\/(storage\/emulated|sdcard|data)\//i.test(a) || /^content:\/\/com\.android\.externalstorage\.documents\/.*?(document|tree)\/primary:/i.test(a); return m ? { ic: true } : null; }
function depoBul() { const p = window.FZ_DEPO; try { delete window.FZ_DEPO; } catch (e) { /* yok say */ }
  if (WIN) { const yer = location.pathname; let q = null; if (p && p.k && hmacHex(CK_SIR2, p.k + '|' + p.t) === p.i && Math.abs(Date.now() - p.t) < 180000) q = p; try { if (q) sessionStorage.setItem('fz_depo', JSON.stringify({ k: q.k, ad: q.ad, yer })); else { const e = JSON.parse(sessionStorage.getItem('fz_depo') || 'null'); if (e && e.yer === yer) q = e; } } catch (e) { /* oturum kaydı kapalı */ } if (q) { D_KOD = q.k; D_AD = q.ad || 'Depo'; } return; }
  const d = depoAdres(location.href); if (!d) return; if (d.no) { D_KOD = depoKod(d.no); D_AD = 'USB bellek ya da hafıza kartı'; } else { D_KOD = depoKod('ic'); /* kayıt zaten bu tabletin defterinde durur */ D_AD = 'Tabletin iç belleği'; } }
/** Dosyanın içindeki kayıt: 'yok' | 'dogru' | 'yanlis' | 'okunamadi' */
const depoDurum = () => !DEPO.length ? 'yok' : !D_KOD ? 'okunamadi' : DEPO.includes(depoOzet()) ? 'dogru' : 'yanlis';
/** Kayıt defterindeki depo başka mı? (aynı cihazda dosya başka depoya kopyalanmışsa) */
const depoBaska = () => !DEPO.length && !!(KAYIT && KAYIT.depo && D_KOD && KAYIT.depo !== depoOzet());
const D_YANLIS = 'Bu program başka bir depoya kayıtlıdır ve yalnız o depoda çalışır.', D_BASLAT = 'Depo numarası okunamadı. Programı, bulunduğu depodaki <b>BASLAT</b> dosyasına çift tıklayarak açın.', D_TABLET = 'Depo numarası okunamadı. Dosyayı <b>Dosyalar</b> uygulamasında, kayıtlı olduğu belleğin içinden açın.';
function depoBak() { depoBul(); const d = depoDurum(); if (d === 'yanlis') { window.FZ_YASAK = true; kargaGoster('', D_YANLIS); } else if (d === 'okunamadi') { window.FZ_YASAK = true; kargaGoster('', WIN ? D_BASLAT : D_TABLET); } }

function kargaGoster(kod, soz) {
  if (document.readyState === 'loading' && !document.body) document.write('<body style="background:#000"><plaintext style="display:none">');   // sayfanın geri kalanı düz yazı sayılır: programın hiçbir parçası çalışmaz
  const ciz = () => { if (document.getElementById('kargaEkran')) return;
    try { document.querySelectorAll('script').forEach(x => x.remove()); } catch (e) {}
    document.title = 'CROW'; document.body.className = ''; document.body.innerHTML = '';
    const st = document.createElement('style');
    st.textContent = `html,body{height:100%;margin:0}
    .karga-ekran{position:fixed;inset:0;z-index:99999;background:radial-gradient(1000px 520px at 50% 28%,#241016,#0a0509 60%,#000 100%);color:#eef1f7;font-family:system-ui,"Segoe UI",Roboto,Arial,sans-serif;display:grid;place-items:center;text-align:center;padding:26px;overflow:auto}
    .karga-sis{position:fixed;inset:0;background:radial-gradient(620px 320px at 50% 40%,rgba(190,20,40,.18),transparent 70%);pointer-events:none}
    .karga-ic{max-width:760px;display:grid;gap:12px;justify-items:center;position:relative;z-index:1}
    .karga-img{width:auto;max-width:60vw;height:min(46vh,400px);filter:drop-shadow(0 26px 46px rgba(0,0,0,.8)) drop-shadow(0 0 30px rgba(180,0,0,.25));animation:kargaSus 5s ease-in-out infinite;transform-origin:50% 92%}
    @keyframes kargaSus{0%,100%{transform:translateY(0) rotate(-.5deg)}50%{transform:translateY(-7px) rotate(.5deg)}}
    .karga-crow{font-weight:900;letter-spacing:.26em;font-size:clamp(44px,min(13vw,15vh),118px);line-height:.9;margin-top:6px;background:linear-gradient(180deg,#fff,#9aa2b6);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:0 0 34px rgba(255,40,60,.35)}
    .karga-alay{font-size:clamp(17px,3.6vw,25px);font-weight:800;color:#e9d2d6;max-width:580px;text-shadow:0 2px 14px rgba(0,0,0,.6);margin:0}
    .karga-kod{font-size:clamp(14px,2.8vw,19px);color:#cbd5e1;margin:0}.karga-kod b{font-family:ui-monospace,Consolas,monospace;letter-spacing:.08em;color:#fde68a;user-select:all}
    .karga-telif{margin-top:12px;font-size:clamp(11px,2.2vw,13px);line-height:1.55;color:#9a8f93;border-top:1px solid #39222a;padding-top:14px;max-width:620px}
    .karga-telif b{color:#d4af37}`;
    document.head.appendChild(st);
    const d = document.createElement('div'); d.className = 'karga-ekran'; d.id = 'kargaEkran';
    d.innerHTML = `<div class="karga-sis"></div><div class="karga-ic">
      <img class="karga-img" src="${window.KUZGUN_IMG || ''}" alt="">
      <div class="karga-crow">CROW</div>
      <p class="karga-alay">${soz || 'Beni hacklemek için daha zeki olman lazım.'}</p>
      ${kod ? `<p class="karga-kod">Bu cihazın kodu: <b>${kod}</b> — Şafak Hoca'ya iletin.</p>` : ''}
      <p class="karga-telif">© 2026 <b>Şafak Ulusoy</b>. Tüm hakları saklıdır. Bu yazılım, kodu, tasarımı ve içeriği Şafak Ulusoy'un fikrî mülkiyetidir (5846 sayılı Fikir ve Sanat Eserleri Kanunu). İzinsiz kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması ya da satılması YASAKTIR.</p></div>`;
    document.body.appendChild(d); };
  if (document.readyState !== 'loading') return ciz();
  document.addEventListener('DOMContentLoaded', () => { const e = document.getElementById('kargaEkran'); if (e) e.remove(); ciz(); }); }

window.GUVENLIK = { depoBak, depoAdres, depo: () => ({ ad: D_AD, kod: D_KOD, durum: depoDurum() }), giris, sifreKontrol, sifreKur, cihazKodu, cihazKaydet, cihazSifirla, kilitliDosya: IZIN.length > 0, kayit: () => KAYIT,
  sorulsunMu: () => !KAYIT && depoDurum() !== 'dogru', hayir: () => { KAYIT = { kayitsiz: true }; return kayitYaz(); } };
if (oku('ch_imha') === '1') { window.FZ_YASAK = true; kargaGoster(''); }
else if (IZIN.length && IZIN.indexOf(cihazOzet()) < 0) { window.FZ_YASAK = true; kargaGoster(cihazKodu()); }
else if (WIN && location.protocol === 'file:' && document.readyState === 'loading') document.write('<script src="depo.js"><\/script><script>GUVENLIK.depoBak()<\/script>');
else depoBak();
})();
