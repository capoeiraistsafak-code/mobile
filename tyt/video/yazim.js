'use strict';
// =====================================================================================================
// YAZIM MOTORU (Fizik oyunlarından alındı; TYT videolarında el yazısı notlar için)
// YAZIM MOTORU — bütün yazılarda kesirler el yazısındaki gibi: üstte pay, bölü çizgisi, altta payda.
//  · YAZIM.kes(html): "v² / r", "1/2", "(d₁+d₂)/2", "½" → bölü çizgili kesir. Birimler (m/s, g/cm³, N/C…) ve "erime/donma" gibi sözler olduğu gibi kalır.
//  · YAZIM.indis(seçenek, kaynaklar): alt indissiz yazılmış seçeneği (TM > TK) öbür seçeneklere bakarak düzeltir.
//  · Soru, seçenek, çözüm, alt yazı, Verilenler, Notlar, etiketler, laboratuvar: sahnedeki her yazı kendiliğinden düzeltilir (gözlemci).
// =====================================================================================================
(() => {
  const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const TEK = { '½': [1, 2], '¼': [1, 4], '¾': [3, 4], '⅓': [1, 3], '⅔': [2, 3], '⅛': [1, 8], '⅙': [1, 6], '⅕': [1, 5] };
  // birim kesirleri: bunlar yatay kalır (10 m/s)
  const PAY = '(?:1|m|cm|km|mm|nm|m²|m³|cm³|rad|g|kg|mg|N|kN|J|kJ|V|kV|W|kW|C|μC|cal|kcal|lm|cd|A|eV|MeV|GeV|keV|Pa|kPa|°C|K|T|L|birim|devir|dev|tur|torba|çekirdek|bozunma|foton|adet|kişi|TL|mol|yıl|ışık yılı|kg·m|kg·m²|N·m²|N·m|T·m|J·s|eV·s|C²|N·s|Wb|kWh)';
  const PAYDA = '(?:s|s²|sn|dk|h|sa|saat|dakika|saniye|gün|yıl|m|m²|m³|cm|cm²|cm³|dm³|mm|mm²|nm|kg|kg²|C²|C|K|°C|mol|A|A²|km|u|c²|c|g|L|N|kat|Mpc|kişi|100\\skm|\\((?:kg|g|m|N|s|m²|mol)·(?:K|°C|m|m²|s²?|kg)\\)|k?g·(?:K|°C)|m·s²|N·m²)';
  const BIRIM = new RegExp('^' + PAY + '/' + PAYDA + '$');
  const DEGIL = /^(?:(?:L|m|K|C|V|T|A|N|1)\/g|L\/(?:m|A|C)|1\/(?:C|c|A|L|N|kg|km|mm|u|C²|A²)|m\/(?:A|C|L|N|K|u|c)|C\/(?:C|m|A|K|L)|V\/(?:C|A|L|K|N|h|c)|W\/(?:A|C|N|L)|T\/(?:m|C|K|L)|A\/(?:L|C|K|A)|N\/(?:A|K|L|N)|K\/(?:L|m|A)|g\/(?:C|K|A)|J\/(?:c|A|L|N))$/;   // formül: birim sanılmasın
  const duz = h => h.replace(/<sup>2<\/sup>/g, '²').replace(/<sup>3<\/sup>/g, '³').replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '');
  const HARF = /[A-Za-zÇĞİÖŞÜçğıöşüΑ-Ωα-ω0-9₀-₉₊₋²³⁴⁻¹⁰'′|√∛°·.,ħℏλℓ∞]/;
  const bosluk = c => c === ' ' || c === '\u00a0' || c === '\u202f' || c === '\u2009';
  // html'de i konumunda (dahil değil) SOLA doğru bir işlenen oku → başlangıç konumu
  function sol(h, i, genis) {
    let s = i, oncekiSoz = false;
    for (;;) {
      if (s > 0 && h[s - 1] === '>') {                                           // </sub> ya da </sup> → etiketiyle birlikte al
        const m = /<(sub|sup)>(?:(?!<\/?\1>).)*<\/\1>$/.exec(h.slice(Math.max(0, s - 90), s)); if (m) { s -= m[0].length; continue; } break; }
      if (s > 0 && h[s - 1] === ')') { let d = 0, k = s - 1; for (; k >= 0; k--) { if (h[k] === ')') d++; else if (h[k] === '(') { d--; if (!d) break; } } if (k < 0) break; s = k; oncekiSoz = true; continue; }
      if (s > 0 && HARF.test(h[s - 1]) && !((h[s - 1] === '.' || h[s - 1] === ',') && !/\d/.test(h[s] || ''))) { s--; continue; }
      if (genis && s < i) { const o = h.slice(0, s); let m = /[ \u00a0\u202f]*[·×][ \u00a0\u202f]*$/.exec(o); if (m && s - m[0].length > 0 && /[^ =]$/.test(h.slice(0, s - m[0].length))) { const y = sol(h, s - m[0].length, false); if (y < s - m[0].length) { s = y; continue; } } }
      break; }
    while (s < i && /[.,'′]/.test(h[s])) s++;
    if (genis && s < i && /[A-Za-zμ°Ω]/.test(h[s])) { const m = /\d[\d.,]*[ \u00a0]?(?:[A-Za-zμ°Ω·²³]+\/)?$/.exec(h.slice(0, s)); if (m && (/[ \u00a0]$/.test(m[0]) || /\/$/.test(m[0]))) { const t = /^[A-Za-zμ°Ω]+/.exec(h.slice(s))[0]; if (/\/$/.test(m[0]) || /^(?:k?m|cm|mm|nm|k?N|k?J|k?V|k?W|A|mA|C|μC|μF|Ω|kΩ|s|h|k?g|K|T|Hz|Pa|eV|cd|cal)$/.test(t)) s -= m[0].length; } }   // 12 V / 6 Ω · 60 km/h / 2
    return s; }
  // SAĞA doğru bir işlenen oku → bitiş konumu
  function sag(h, i) {
    let s = i; if (h[s] === '(') { let d = 0, k = s; for (; k < h.length; k++) { if (h[k] === '(') d++; else if (h[k] === ')') { d--; if (!d) break; } } if (k >= h.length) return i; s = k + 1; }
    for (;;) {
      const m = /^<(sub|sup)>.*?<\/\1>/.exec(h.slice(s, s + 90)); if (m) { s += m[0].length; continue; }
      const c = h[s]; if (c && HARF.test(c) && !/['′·]/.test(c)) { if ((c === '.' || c === ',') && !/\d/.test(h[s + 1] || '')) break; s++; continue; }
      if (c === '·' && s > i && !/^[\d.,]+$/.test(duz(h.slice(i, s))) && HARF.test(h[s + 1] || '')) { s++; continue; }                // 1/2·m·v² → yalnız 2 payda; h/m·v → m·v payda
      if (c === '(' && s > i && /[a-zσπ√]$/i.test(h.slice(i, s))) { const k = h.indexOf(')', s); if (k > 0) { s = k + 1; continue; } }
      break; }
    return s; }
  const acik = x => { const t = x.trim(); if (t[0] !== '(' || t[t.length - 1] !== ')') return t; let d = 0; for (let k = 0; k < t.length; k++) { if (t[k] === '(') d++; else if (t[k] === ')') { d--; if (!d && k < t.length - 1) return t; } } return t.slice(1, -1); };   // dıştaki parantez kesirde gereksizdir
  const SOZ = /[a-zçğıöşü]{4,}/;
  const BELLEK = new Map();
  function kes(h) {
    if (h == null) return h; h = String(h); if (h.indexOf('/') < 0 && !/[½¼¾⅓⅔⅛⅙⅕]/.test(h)) return h;
    const b = BELLEK.get(h); if (b !== undefined) return b; const ilk = h;
    h = h.replace(/T½/g, 'T<sub>1⁄2</sub>');   // yarı ömür simgesi: alt simge, kesir değil
    h = h.replace(/[½¼¾⅓⅔⅛⅙⅕]/g, c => fr(...TEK[c]));
    let i = -1, tur = 0;
    while ((i = h.indexOf('/', i + 1)) >= 0 && tur++ < 200) {
      if (h[i - 1] === '<' || h[i + 1] === '/' || h[i + 1] === '>') continue; const lt = h.lastIndexOf('<', i), gt = h.lastIndexOf('>', i); if (lt > gt) continue;          // etiketin içi
      let a = i, z = i + 1; while (a > 0 && bosluk(h[a - 1])) a--; while (z < h.length && bosluk(h[z])) z++; const aralik = a < i || z > i + 1;
      let x = sol(h, a, true), y = sag(h, z); if (x >= a || y <= z) continue;
      if (/^\d[\d.,]*[ \u00a0][A-Za-zμ°Ω/²³]+/.test(duz(h.slice(x, a)))) { const m = /^[ \u00a0](?:k?m|cm|mm|nm|k?N|k?J|k?V|k?W|A|mA|C|μC|Ω|kΩ|s|k?g|K|T|Hz|Pa|eV|cd)[²³]?(?:\/s[²]?)?(?![A-Za-zçğıöşü²³])/.exec(h.slice(y)); if (m) y += m[0].length; }
      let p = h.slice(x, a), q = h.slice(z, y); const dp = duz(p), dq = duz(q);
      const dar = h.slice(sol(h, a, false), a), dd = duz(dar).replace(/^[\d.,]+(?=[a-zμ°])/i, '');
      if (!aralik) { const e = dd + '/' + dq.replace(/[.,]$/, '').replace(/\s/g, '').replace(/^\((m·s²|N·m²)\)$/, '$1'); if (BIRIM.test(e) && !DEGIL.test(e) || e === 'W/Z' || e === 'F/m' && /[\d⁰¹²³⁴-⁹>][ \u00a0]$/.test(h.slice(0, x))) continue;                                    // birim
        if (/^\d/.test(dp) === false && BIRIM.test(e) && /[\d)] ?$/.test(h.slice(0, x))) continue; }                                                     // 5 J/A gibi: önünde sayı varsa birimdir
      if (/^[A-ZÇĞİÖŞÜ]{2,}$/.test(dp) && /^[A-ZÇĞİÖŞÜ]{2,}$/.test(dq) && !/<sub>/.test(p)) continue;                                                    // AC/DC, TYT/AYT
      const sz = t => SOZ.test(duz(t.replace(/<(sub|sup)>.*?<\/\1>/g, ''))) && !/^\(.*\)$/.test(t); if ((sz(p) || sz(q)) && !/^1$/.test(dp)) {                                                                                                                // sözlü formül: "= yol / zaman"
        if (!aralik) continue; const e = Math.max(...['=', '≈', '∝', ':', '('].map(c => h.lastIndexOf(c, i))), ara = h.slice(e + 1, a); if (e < 0 || /[<>;.→)"]/.test(ara) || ara.length > 44) continue;
        x = e + 1; while (bosluk(h[x])) x++; const m = /^[A-Za-zÇĞİÖŞÜçğıöşü0-9 ²³-]+/.exec(h.slice(z)); if (!m) continue; y = z + m[0].replace(/ +$/, '').length; p = h.slice(x, a); q = h.slice(z, y); }
      const k = fr(acik(p), acik(q)); h = h.slice(0, x) + k + h.slice(y); i = x + 17; }                                                               // kesrin içindeki kesirler de taranır
    if (BELLEK.size > 4000) BELLEK.clear(); BELLEK.set(ilk, h); return h; }
  // alt indissiz seçenek: öbür seçeneklerde ve soruda geçen T<sub>M</sub> biçimine bakılır
  function indis(o, kaynak) { if (!o || /<sub>/.test(o)) return o; const H = new Map(); kaynak.forEach(k => { for (const m of String(k || '').matchAll(/([A-Za-zΑ-Ωα-ω]{1,2})<sub>([^<]{1,4})<\/sub>/g)) H.set(m[1] + m[2], m[0]); });
    H.forEach((v, k) => { o = o.replace(new RegExp('(^|[^A-Za-zÇĞİÖŞÜçğıöşüΑ-Ωα-ω<&])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-zÇĞİÖŞÜçğıöşü0-9])', 'g'), (m, a) => a + v); }); return o; }
  // gözlemci: sahneye yeni gelen her yazı (etiket, not, laboratuvar, menü) düzeltilir
  const SATIR = /^(SUB|SUP|B|I|EM|U|SPAN|BR|SMALL|STRONG)$/;
  function duzelt(e) { if (!e || e.nodeType !== 1 || e.namespaceURI !== 'http://www.w3.org/1999/xhtml' || /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|CANVAS)$/.test(e.tagName) || e.id === 'qn' || e.id === 'tYil') return;
    let var_ = false, blok = false; for (const c of e.childNodes) { if (c.nodeType === 3) { if (/[/½¼¾⅓⅔⅛⅙⅕]/.test(c.data)) var_ = true; } else if (c.nodeType === 1 && (!SATIR.test(c.tagName) || c.onclick || c.id)) blok = true; }
    if (var_ && !blok) { const a = e.innerHTML, b = kes(a); if (a !== b) e.innerHTML = b; }
    else if (var_) for (const c of [...e.childNodes]) if (c.nodeType === 3 && /[/½¼¾⅓⅔⅛⅙⅕]/.test(c.data)) { const a = c.data.replace(/&/g, '&amp;').replace(/</g, '&lt;'), b = kes(a); if (a !== b) { const s = document.createElement('span'); s.innerHTML = b; c.replaceWith(s); } }
    for (const c of e.children) duzelt(c); }
  const YAZIM = window.YAZIM = { kes, indis, duzelt, fr };
  /* kök: √(…) → üst çizgili kök işareti; a/√(…) → kesir. Fizik oyunlarındaki kitapcik.js ile aynı kural. */
  function kok(h) { if (h == null || String(h).indexOf('√') < 0) return h; h = String(h);
    h = h.replace(/([\w,.]+)\/√(\([^()]*(?:\([^()]*\))?[^()]*\)|[A-Za-z0-9]+)/g, (m, a, c) => fr(a, '√' + c));
    let i; while ((i = h.indexOf('√(')) >= 0) { let d = 0, k = i + 1; for (; k < h.length; k++) { if (h[k] === '(') d++; if (h[k] === ')' && !--d) break; } if (k >= h.length) break;
      h = h.slice(0, i) + `<span class="sq"><span>${h.slice(i + 2, k)}</span></span>` + h.slice(k + 1); }
    h = h.replace(/√([A-Za-z0-9,.]+(?:<sub>[^<]*<\/sub>)?)/g, '<span class="sq"><span>$1</span></span>');
    return h; }
  /* video notları için: önce kök, sonra kesir */
  YAZIM.kok = kok; const UST = { '⁰':0,'¹':1,'²':2,'³':3,'⁴':4,'⁵':5,'⁶':6,'⁷':7,'⁸':8,'⁹':9,'⁻':'−' }, ALT = { '₀':0,'₁':1,'₂':2,'₃':3,'₄':4,'₅':5,'₆':6,'₇':7,'₈':8,'₉':9 };
  /* hazır ² ₁ karakterleri el yazısı fontunda yok → aynı el yazısıyla küçük üs / alt indis olarak yazılır */
  const simge = h => h.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => `<sup>${[...m].map(c => UST[c]).join('')}</sup>`).replace(/[₀-₉]+/g, m => `<sub>${[...m].map(c => ALT[c]).join('')}</sub>`);
  YAZIM.yaz = h => h == null ? h : simge(kes(kok(h)));
})();
