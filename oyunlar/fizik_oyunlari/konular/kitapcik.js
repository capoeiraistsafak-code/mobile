// ================================================================
// kitapcik.js — SORU VE ÇÖZÜM KİTAPÇIKLARI (Ayarlar → PDF indir paneli)
//   Hazır PDF saklanmaz: düğmeye basılınca program kendi sorularını ve çözümlerini beyaz kâğıt düzenine döker,
//   PDF'i burada (tarayıcının içinde, internetsiz) yazar ve indirir. Program böylece hafif kalır.
//   Sayfa düzenini tarayıcı kurar (gizli çerçeve), buradaki yazıcı her sözcüğün yerini okuyup PDF'e aynı yere yazar: yazılar seçilir, aranır.
//   kitapcik_sorular.js : hikâye oyunlarının soru ve çözümleri · kitapcik_kaynak.js : yazı tipleri ve küçük sahne resimleri (araclar/kitapcik ile hazırlanır)
// ================================================================
(function () {
  /* üçüncü sütun inen dosyanın adıdır: bazı cihazlar Türkçe harfli adı bozduğu için düz harfle yazılır */
  const BOLUM = [['ders', '📖 Konu anlatımı', 'Konu Anlatimi', 'Konu Anlatımı Soruları'], ['hikaye', '📚 Hikâyeler', 'Hikayeler', 'Hikâye Soruları'], ['yorum', '🔍 Sistemi yorumla', 'Sistemi Yorumla', 'Sistemi Yorumla Soruları'], ['soru', '✏️ Soru çözümü', 'Soru Cozumu', 'Soru Çözümü Soruları']];
  const SINAV = [['TYT', 'TYT', 'TYT'], ['AYT', 'AYT', 'AYT'], ['UNI', 'Üniversite', 'Universite'], ['SEC', 'Seçmeli', 'Secmeli']], HARF = 'ABCDE';
  const YOK = new Set(['soru_UNI', 'soru_SEC']);   /* bu çiftte soru yok */
  const KAY = () => window.FZ_KITAPCIK, bekle = ms => new Promise(r => setTimeout(r, ms));
  /** Metnin kısa özeti: resmin adı ve şıkların sırası bundan çıkar */
  const ozet = (s, t = 0) => { let a = 0xdeadbeef ^ t, b = 0x41c6ce57 ^ t; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return 4294967296 * (2097151 & b) + (a >>> 0); };
  const karis = (n, id) => { const L = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = ozet(id, i) % (i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; };

  // ---------- 1 · sorular ve çözümler (programın kendi verisi) ----------
  const kes0 = h => YAZIM.kes(h);
  /* « » içi formül: " / " bütün işlemi böler (pay ve payda), gerisi Yazım motoruna gider */
  const soy = t => { t = t.trim(); if (t[0] !== '(' || t[t.length - 1] !== ')') return t; let d = 0; for (let i = 0; i < t.length; i++) { if (t[i] === '(') d++; if (t[i] === ')' && !--d && i < t.length - 1) return t; } return t.slice(1, -1); };
  const ayir = f => { const L = ['']; let d = 0; for (let i = 0; i < f.length; i++) { const c = f[i]; if (c === '<') { const k = f.indexOf('>', i); L[L.length - 1] += f.slice(i, k + 1); d += f[i + 1] === '/' ? -1 : /^<br/.test(f.slice(i)) ? 0 : 1; i = k; continue; } if (c === '(') d++; if (c === ')') d--; const m = !d && / [=→+≈<>−] /.exec(f.slice(i, i + 3)); if (m) { L.push(m[0], ''); i += 2; } else L[L.length - 1] += c; } return L; };
  const formul = f => ayir(f).map(x => { const k = x.indexOf(' / '); return k > 0 ? YAZIM.fr(kes0(soy(x.slice(0, k))), kes0(soy(x.slice(k + 3)))) : kes0(x); }).join('');
  const kk = h => { h = h.replace(/([\w,.]+)\/√(\([^()]*(?:\([^()]*\))?[^()]*\)|[A-Z])/g, (m, a, c) => YAZIM.fr(a, '√' + c)); let i; while ((i = h.indexOf('√(')) >= 0) { let d = 0, k = i + 1; for (; k < h.length; k++) { if (h[k] === '(') d++; if (h[k] === ')' && !--d) break; } h = h.slice(0, i) + `<span class="sq"><span>${kes0(h.slice(i + 2, k))}</span></span>` + h.slice(k + 1); } return h; };
  const yaz = s => s.split(/(«.*?»)/).map(x => x[0] === '«' ? `<span class="fm">${formul(kk(x.slice(1, -1)))}</span>` : kes0(kk(x))).join('').replace(/__(.*?)__/g, '<b class="snc">$1</b>').replace(/<b class="snc">(?=(?:(?!<\/b>).)*class="fr")/g, '<b class="snc k">');
  function veri(tur, k) { const kes = YAZIM.kes;
  const h = HAZIR[k] || {}, y = Object.values(FZ.YORUM).find(q => q.sistemler && !q.yalnizSahne && q.sinav + '|' + q.konu === k);
  if (tur === 'soru') return (h.gorevler || []).map(M => ({ ad: M.name, gorev: M.task, veri: (M.data || []).map(d => [kes(String(d[0])), kes(String(d[1]))]), L: M.steps.filter(s => s.q).map(s => { const q = s.q; return { id: k + M.name + q.t, t: kes(q.t), o: q.o.map(o => kes(YAZIM.indis(String(o), [q.t, ...q.o]))), s: q.s.map(x => x[0] === '§' ? { yol: kes(kk(x.slice(1))) } : kes(kk(x))), tablo: q.tablo || '', sek: q.tablo ? '' : SEKIL.svg(q) }; }) }));
  if (tur === 'ders') return (h.dersler || []).map(M => ({ ad: M.name, L: M.steps.map((s, j) => { if (!s.p) return null; const c = (M.steps.slice(j + 1).find(q => q.k && q.k.sonuc) || {}).k || { m: [] }; return { id: k + M.name + s.p.t, t: kes(s.p.t), b: (s.p.b || []).map(kes), o: s.p.o.map(kes), d: s.p.d, s: [c.b && kes(c.b), ...c.m.map(x => kes(kk(x)))].filter(Boolean) }; }).filter(Boolean) })).filter(M => M.L.length);
  if (tur === 'hikaye') return [{ ad: '', L: ((FZ.KITAPCIK_HIKAYE || {})[k] || []).map(q => ({ id: '', bas: q.ad, t: yaz(q.soru), s: q.coz.map(x => x[0] === '§' ? { yol: x.slice(1) } : yaz(x)) })) }];
  return y ? [{ ad: y.baslik, L: y.sistemler.map(Y => { const L = Y.L.map(v => Object.assign({}, y.v0, v)), ad = (Y.adlar || ['K', 'L', 'M', 'N']).slice(0, L.length), fs_ = d => typeof d === 'number' ? String(+d.toPrecision(6)).replace('.', ',') : String(d), Hs = L.map(v => y.hesap(Object.assign({}, v))), KR = L.map((v, i) => y.kartlar(v, Hs[i]));
  const kol = [...(y.ibre || []).map(q => [q.k, q.tb || q.ad, q.tf || q.yaz || fs_]), ...(y.secim || []).map(s => [s.k, s.ad, d => (s.secenek.find(x => String(x[0]) === String(d)) || [, d])[1]])].filter(([q]) => Y.L.some(v => q in v));
  const kv = KR[0].map((c, i) => [c && c[0], KR.map(q => q[i] && q[i][1])]).filter(c => c[0] && c[1].every(x => x != null)), izS = (y.izle || []);
  const sirala = q => { const E = Hs.map((h, i) => [ad[i], +h[q]]).filter(d => isFinite(d[1])); if (E.length < 2) return ''; E.sort((a, b) => b[1] - a[1]); let t = E[0][0]; for (let i = 1; i < E.length; i++) t += (Math.abs(E[i][1] - E[i - 1][1]) <= Math.max(1e-30, 1e-12 * Math.max(...E.map(d => Math.abs(d[1]))), 1e-3 * Math.max(Math.abs(E[i][1]), Math.abs(E[i - 1][1]))) ? ' = ' : ' > ') + E[i][0]; return t; };
  const SR = izS.map(([q, n]) => [n, sirala(q)]).filter(x => x[1]);
  return { id: y.kod + Y.ad, bas: Y.ad, not: Y.not || y.sistemNot || '', ad, tb: kol.map(([q, et, f]) => [kes(et), L.map(v => kes(String(f(v[q]))))]), sor: SR.map(x => x[0]), snc: kv.map(([a, d]) => [kes(String(a)), d.map(x => kes(String(x)))]), sira: SR, s: [kes(kk(Y.y))], n: (Y.n || []).map(kes) }; }) }] : []; }

  // ---------- 2 · beyaz kâğıt düzeni ----------
  const CSS = `*{box-sizing:border-box;font-synthesis:none}html{-webkit-text-size-adjust:none;text-size-adjust:none}body{margin:0;width:182mm;font-kerning:none;font-variant-ligatures:none;text-rendering:geometricPrecision;font:500 10.4pt/1.42 KI,KE;color:#111;background:#fff}
.kapak{height:250mm;display:flex;flex-direction:column;justify-content:center;text-align:center;break-after:page}.kapak h1{font:800 34pt/1.15 KI,KE;margin:0 0 6mm}.kapak h2{font:700 19pt KI,KE;color:#1d4ed8;margin:0 0 14mm}.kapak p{font:500 12pt/1.6 KI,KE;color:#444;margin:0}.kapak .hc{font:700 24pt KC,KE;color:#1d4ed8;margin-top:16mm}
.icn{break-after:page;columns:1}.icn h3{font:800 17pt KI,KE;margin:0 0 5mm}.icn div{display:flex;justify-content:space-between;border-bottom:1px dotted #bbb;padding:1.6mm 0;font:600 11pt KI,KE}.icn div a{color:inherit;text-decoration:none}.icn span{color:#666;font-weight:500}
.konu{break-before:page}.konu.ilk{break-before:auto}.konu>h2{font:800 17pt KI,KE;margin:0 0 4mm;padding:2.2mm 4mm;border-left:2.2mm solid #1d4ed8;background:#eef3ff}
.gor{margin:5mm 0 3mm;break-inside:avoid;break-after:avoid}.gor h3{font:800 12.4pt KI,KE;margin:0 0 1mm}.gor p{margin:0;color:#444;font-size:9.6pt}.ver{display:flex;flex-wrap:wrap;gap:1.2mm 5mm;margin-top:1.6mm;border:1px solid #bbb;border-radius:1.6mm;padding:1.6mm 3mm;font-size:9.4pt}.ver b{font-weight:700}
.sr{break-inside:avoid;margin:0 0 6mm;padding-top:3.4mm;border-top:1px solid #999}.sr::after{content:'';display:block;clear:both}.sr .mt{font-weight:600}.no{font:800 11.4pt KI,KE;margin-right:1.6mm}.bas{font:800 9.4pt KI,KE;color:#1d4ed8;letter-spacing:.02em;margin-bottom:.8mm}
.sek{float:right;width:70mm;margin:0 0 2mm 5mm}.ph{width:100%;border:1px solid #999;border-radius:1.4mm}
.big{font-weight:500;margin:1mm 0 0;padding:0 0 0 5mm}.op{display:flex;flex-wrap:wrap;gap:1.4mm 7mm;margin-top:2.2mm}.op.alt{flex-direction:column;gap:1mm}.op span.o{display:inline-flex;align-items:center;gap:1.6mm}.op i{margin-left:.6mm;font:700 9.6pt KI,KE;font-style:normal}.op .dg i{color:#1d4ed8}
.cz{display:flow-root;font:600 15pt/1.32 KC,KE;color:#1a3fae;margin:2.6mm 0 0 4mm;padding-left:4mm;border-left:.5mm solid #c7d2f5}.cz .et{font:800 8.6pt KI,KE;color:#1a3fae;letter-spacing:.06em;margin-bottom:.6mm;break-after:avoid}.cz .st{break-inside:avoid;margin:.5mm 0}.cz .yol{font-weight:700;text-decoration:underline;margin-top:1.4mm;break-after:avoid}.cz .cvp{font-weight:700;margin-top:1mm}.cz .snc.k{display:inline-block;line-height:1.1}.cz .snc{border-bottom:.45mm solid #dc2626;color:#b91c1c}.cz em{font-style:normal;font-weight:700}.cz b{font-weight:700}
.cz .sek{float:right;width:62mm;margin:0 0 2mm 4mm}
.fm{display:inline-block;border:.5mm solid #eab308;border-radius:2.2mm;padding:.2mm 2.2mm;margin:.4mm .6mm;background:#fffbe6;vertical-align:middle}.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.06;margin:0 .7mm;font-size:.84em}.fr>span{padding:0 .8mm}.fr>span:last-child{border-top:.35mm solid currentColor;padding-top:.3mm}
/* karekök: işaret ile üst çizgi birleşiktir */.sq{display:inline-flex;align-items:stretch;vertical-align:middle;margin:0 .5mm}.sq::before{content:'';width:.62em;flex:none;}.sq>span{border-top:.35mm solid currentColor;padding:.2mm .7mm 0 .5mm}
sub,sup{font-size:.68em;line-height:0}table{border-collapse:collapse;margin:1.6mm 0;font-size:9.4pt}td,th{border:1px solid #888;padding:.9mm 2.6mm;text-align:center;font-weight:600}th{background:#f1f3f7;font-weight:700}.cz table{font:600 13pt/1.2 KC,KE;color:#1a3fae}.cz td,.cz th{border-color:#8fa3df;background:none;padding:.4mm 2.6mm}
[style*=font],code,tt,pre{font-family:inherit!important}.nt{font-size:12.6pt;color:#444}s{text-decoration-thickness:.4mm}`;
  /* tahta çizimi (koyu zemin) → beyaz kâğıt: açık renkler koyulaşır */
  const koyula = r => { const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(r); if (!m) return r; let h = m[1]; if (h.length === 3) h = [...h].map(x => x + x).join(''); let [a, b, c] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); const l = .3 * a + .59 * b + .11 * c, d = Math.max(a, b, c) - Math.min(a, b, c); if (l < 110) return r; if (d < 60) { const v = Math.max(20, Math.round(255 - l)); return `rgb(${v},${v},${Math.min(255, v + 12)})`; } const k = 95 / l; return `rgb(${[a, b, c].map(x => Math.round(x * k)).join(',')})`; };
  const oku = r => { let h = r.slice(1); if (h.length === 3) h = [...h].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const ac = r => { if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(r)) return r; const c = oku(r), l = .3 * c[0] + .59 * c[1] + .11 * c[2], d = Math.max(...c) - Math.min(...c), kar = o => `rgb(${c.map(x => Math.round(x + (255 - x) * o)).join(',')})`; if (d < 90) return l > 170 ? '#d9dee8' : kar(.68); return l > 190 ? koyula(r) : l < 90 ? kar(.45) : r; };   // dolgu: üstündeki koyu yazı okunsun
  const beyaz = s => s.replace(/<(\w+)([^>]*)>/g, (m, t, o) => `<${t}${o.replace(/\b(fill|stroke|stop-color)(="|:)(#[0-9a-f]{3,6})\b/gi, (_, n, e, r) => n + e + (n === 'stroke' || /^(text|tspan|g)$/.test(t) ? koyula(r) : ac(r)))}>`);
  let RES = [];   /* bu kitapçıktaki resimler: { svg } ya da { web } */
  const yer = (o, en, boy) => `<div class="ph" data-r="${RES.push(Object.assign(o, { en, boy })) - 1}" style="aspect-ratio:${en}/${boy}"></div>`;
  const resim = id => { const K = KAY(), i = K.no[ozet(id).toString(36)]; if (i == null) return ''; const [w, h, d] = K.resim[i]; return yer({ web: d, ayni: 'w' + i }, w, h); };
  const sekil = (s, cevap) => { const m = /viewBox="([^"]+)"/.exec(s), v = m ? m[1].trim().split(/[ ,]+/) : [0, 0, 1130, 706]; return yer({ svg: beyaz(s).replace(/⟂/g, '⊥'), cevap }, +v[2], +v[3]); };
  const sutun = (o) => { const u = Math.max(...o.map(x => x.replace(/<[^>]+>/g, '').length)); return u > 22 ? ' alt' : ''; };
  const satir = s => typeof s === 'object' ? `<div class="yol">${s.yol}</div>` : `<div class="st">${s}</div>`;
  const tablo = (ad, L) => `<table><tr><th></th>${ad.map(a => `<th>${a}</th>`).join('')}</tr>${L.map(([e, d]) => `<tr><th>${e}</th>${d.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
  function soruYaz(q, no, tur) { let S = '', C = '', op = '';
  const res = tur === 'hikaye' ? '' : q.sek ? `<div class="sek">${sekil(q.sek, 0)}</div>` : q.tablo ? '' : resim(q.id) ? `<div class="sek">${resim(q.id)}</div>` : '';
  if (q.o) { const D = q.d == null ? 0 : q.d, L = q.d == null ? karis(q.o.length, q.id) : q.o.map((_, i) => i), dg = L.indexOf(D); op = `<div class="op${sutun(q.o)}">${L.map((i, j) => `<span class="o${j === dg ? ' dg' : ''}"><i>${HARF[j]})</i><span>${q.o[i]}</span></span>`).join('')}</div>`; C = `<div class="cvp">Cevap: <b class="snc${/class="(fr|sq)/.test(q.o[D]) ? ' k' : ''}">${HARF[dg]}) ${q.o[D]}</b></div>`; }
  if (tur === 'yorum') { S = `${tablo(q.ad, q.tb)}${q.not ? `<div style="color:#444;font-size:9.2pt">${q.not}</div>` : ''}<div class="mt">Tabloda değerleri verilen ${q.ad.join(', ').replace(/, ([^,]*)$/, ' ve $1')} düzeneklerini yorumlayınız${q.sor.length ? `: ${q.sor.join(', ').replace(/, ([^,]*)$/, ' ve $1')} bakımından büyükten küçüğe sıralayınız.` : '.'}</div>`;
  C = `${q.snc.length ? tablo(q.ad, q.snc) : ''}${q.sira.map(([n, t]) => `<div class="st">${n[0].toLocaleUpperCase('tr') + n.slice(1)}: <b class="snc">${t}</b></div>`).join('')}${q.n.map(x => `<div class="st nt">• ${x}</div>`).join('')}`; }
  else S = `<div class="mt">${q.t}</div>${q.b && q.b.length ? `<div class="big">${q.b.map(x => `<div>• ${x}</div>`).join('')}</div>` : ''}${q.tablo || ''}`;
  const cs = q.sek && /sk-cv/.test(q.sek) ? `<div class="sek">${sekil(q.sek, 1)}</div>` : '';
  return `<div class="sr">${res}${q.bas ? `<div class="bas">${q.bas}</div>` : ''}<span class="no" style="float:left">${no}.</span>${S}${op}<div class="cz"><div class="et">ÇÖZÜM</div>${cs}${q.s.map(satir).join('')}${C}</div></div>`; }

  // ---------- 3 · PDF yazıcısı ----------
  const b64 = s => { const h = atob(s), u = new Uint8Array(h.length); for (let i = 0; i < h.length; i++) u[i] = h.charCodeAt(i); return u; };
  const ak = async (u, S) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new S('deflate'))).arrayBuffer());
  const n2 = x => { const s = x.toFixed(2); return s.includes('.') ? s.replace(/\.?0+$/, '') : s; }, h4 = x => x.toString(16).padStart(4, '0');
  const MM = 96 / 25.4, PW = 595.28, PH = 841.89, UST = 14 * MM, SOL = 14 * MM, BOY = 266 * MM, P = .75;   /* 1 px = 0,75 pt */
  const renkOku = c => { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const a = m[1].split(/[ ,/]+/).map(Number); return a.length > 3 && a[3] === 0 ? null : a.slice(0, 3).map(x => n2(x / 255)).join(' '); };

  class Pdf {
    constructor(F) { this.F = F; this.par = []; this.boy = 0; this.yer = []; this.n = 0; this.sayfa = []; this.im = new Map(); this.yaz('%PDF-1.7\n%âãÏÓ\n'); this.kok = this.no(); this.agac = this.no(); this.kay = this.no(); }
    no() { return ++this.n; }
    yaz(x) { const u = typeof x === 'string' ? Uint8Array.from(x, c => c.charCodeAt(0) & 255) : x; this.par.push(u); this.boy += u.length; }
    nesne(i, s, u) { this.yer[i] = this.boy; this.yaz(`${i} 0 obj\n${u ? s.replace(/>>$/, `/Length ${u.length}>>`) + '\nstream\n' : s}`); if (u) { this.yaz(u); this.yaz('\nendstream'); } this.yaz('\nendobj\n'); }
    async akim(i, s, u) { if (typeof u === 'string') u = Uint8Array.from(u, c => c.charCodeAt(0)); if (window.CompressionStream) this.nesne(i, s.replace(/>>$/, '/Filter/FlateDecode>>'), await ak(u, CompressionStream)); else this.nesne(i, s, u); }
    async sayfaEkle(c, bag) { const i = this.no(), j = this.no(); await this.akim(j, '<<>>', c); this.sayfa.push({ i, j, bag }); return i; }
    async resimEkle(ad, blob, w, h) { const u = new Uint8Array(await blob.arrayBuffer()), i = this.no(); this.im.set(ad, i); this.nesne(i, `<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode>>`, u); }
    async bitir(baslik) { const fo = [];
      for (const f of this.F) { if (!f.var) continue; const a = this.no(), d = this.no(), t = this.no(), c = this.no(), u = this.no(), s = 1000 / f.u; this.nesne(t, `<</Length1 ${f.ham}/Filter/FlateDecode>>`, f.z);
        this.nesne(d, `<</Type/FontDescriptor/FontName/${f.id}/Flags 4/FontBBox[-500 -400 2000 1200]/ItalicAngle 0/Ascent ${Math.round(f.a * s)}/Descent ${-Math.round(f.d * s)}/CapHeight 700/StemV 80/FontFile2 ${t} 0 R>>`);
        this.nesne(c, `<</Type/Font/Subtype/CIDFontType2/BaseFont/${f.id}/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ${d} 0 R/CIDToGIDMap/Identity/DW 500/W[0[${f.w.map(x => Math.round(x * s)).join(' ')}]]>>`);
        const H = [...f.h.entries()], pr = []; for (let i = 0; i < H.length; i += 90) { const L = H.slice(i, i + 90); pr.push(`${L.length} beginbfchar\n${L.map(([k, g]) => `<${h4(g)}><${h4(k.codePointAt(0))}>`).join('\n')}\nendbfchar`); }
        await this.akim(u, '<<>>', `/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapType 2 def /CMapName /A def 1 begincodespacerange <0000><FFFF> endcodespacerange\n${pr.join('\n')}\nendcmap end end`);
        this.nesne(a, `<</Type/Font/Subtype/Type0/BaseFont/${f.id}/Encoding/Identity-H/DescendantFonts[${c} 0 R]/ToUnicode ${u} 0 R>>`); fo.push(`/${f.id} ${a} 0 R`); }
      this.nesne(this.kay, `<</Font<<${fo.join('')}>>/XObject<<${[...this.im].map(([a, i]) => `/${a} ${i} 0 R`).join('')}>>>>`);
      for (const s of this.sayfa) this.nesne(s.i, `<</Type/Page/Parent ${this.agac} 0 R/MediaBox[0 0 ${PW} ${PH}]/Resources ${this.kay} 0 R/Contents ${s.j} 0 R${s.bag ? `/Annots[${s.bag().join('')}]` : ''}>>`);
      this.nesne(this.agac, `<</Type/Pages/Count ${this.sayfa.length}/Kids[${this.sayfa.map(s => s.i + ' 0 R').join(' ')}]>>`); this.nesne(this.kok, `<</Type/Catalog/Pages ${this.agac} 0 R/Lang(tr)/ViewerPreferences<</DisplayDocTitle true>>>>`);
      const b = this.no(); this.nesne(b, `<</Title<FEFF${[...baslik].map(c => h4(c.charCodeAt(0))).join('')}>>>`); const x = this.boy;
      this.yaz(`xref\n0 ${this.n + 1}\n0000000000 65535 f \n${Array.from({ length: this.n }, (_, i) => String(this.yer[i + 1]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${this.n + 1}/Root ${this.kok} 0 R/Info ${b} 0 R>>\nstartxref\n${x}\n%%EOF`); return new Blob(this.par, { type: 'application/pdf' }); } }

  /** Yazı tipleri: { ad, k (kalınlık), u, a, d (ölçüler), harf, w } → z: sıkışık TTF (PDF'e olduğu gibi girer), tt: açılmış TTF (düzen için) */
  let tipler = null; const tipHazirla = async () => tipler || (tipler = await Promise.all(KAY().yazi.map(async f => { const z = b64(f.z), tt = await ak(z, DecompressionStream); return Object.assign({}, f, { z, tt, ham: tt.length, id: f.ad + f.k, h: new Map([...f.harf].map((c, i) => [c, f.g[i]])) }); })));
  const bul = (F, ad, k) => F.filter(f => f.ad === (/^K[ICE]$/.test(ad) ? ad : 'KI')).reduce((a, f) => Math.abs(f.k - k) < Math.abs(a.k - k) ? f : a);

  /** Yuvarlak köşeli yol (px, sayfa başına göre y aşağı) */
  const yol = (x, y, w, h, r) => { const X = v => n2(v * P), Y = v => n2(PH - v * P); r = Math.min(r, w / 2, h / 2); if (r < .4) return `${X(x)} ${Y(y + h)} ${n2(w * P)} ${n2(h * P)} re`; const k = r * .4477;
    return `${X(x + r)} ${Y(y)} m ${X(x + w - r)} ${Y(y)} l ${X(x + w - k)} ${Y(y)} ${X(x + w)} ${Y(y + k)} ${X(x + w)} ${Y(y + r)} c ${X(x + w)} ${Y(y + h - r)} l ${X(x + w)} ${Y(y + h - k)} ${X(x + w - k)} ${Y(y + h)} ${X(x + w - r)} ${Y(y + h)} c ${X(x + r)} ${Y(y + h)} l ${X(x + k)} ${Y(y + h)} ${X(x)} ${Y(y + h - k)} ${X(x)} ${Y(y + h - r)} c ${X(x)} ${Y(y + r)} l ${X(x)} ${Y(y + k)} ${X(x + k)} ${Y(y)} ${X(x + r)} ${Y(y)} c h`; };
  const cizgi = (x1, y1, x2, y2) => `${n2(x1 * P)} ${n2(PH - y1 * P)} m ${n2(x2 * P)} ${n2(PH - y2 * P)} l S`;

  /** Bir düzen parçasını PDF komutlarına çevirir. dx, dy: sayfadaki yerine kaydırma */
  function dok(kok, F, dx, dy, C, eksik) { const W = kok.ownerDocument.defaultView, rg = kok.ownerDocument.createRange();
    const gez = e => { if (e.nodeType === 3) return metin(e); if (e.nodeType !== 1) return; const st = W.getComputedStyle(e), ic = st.display === 'inline';
      for (const r of ic ? e.getClientRects() : [e.getBoundingClientRect()]) { const x = r.left + dx, y = r.top + dy, w = r.width, h = r.height, bg = renkOku(st.backgroundColor), ro = parseFloat(st.borderTopLeftRadius) || 0; if (!w || !h) continue;
        const K = ['Top', 'Right', 'Bottom', 'Left'].map(s => [st[`border${s}Style`] === 'none' ? 0 : parseFloat(st[`border${s}Width`]), st[`border${s}Color`], st[`border${s}Style`]]);
        if (e.dataset.r != null) { const o = RES[+e.dataset.r], ad = o.pdf; C.push(`q ${yol(x, y, w, h, ro)} W n ${n2(w * P)} 0 0 ${n2(h * P)} ${n2(x * P)} ${n2(PH - (y + h) * P)} cm /${ad} Do Q`); }
        else if (bg) C.push(`${bg} rg ${yol(x, y, w, h, ro)} f`);
        if (K.every(k => k[0] && k[0] === K[0][0] && k[1] === K[0][1])) { const b = K[0][0]; C.push(`${renkOku(K[0][1])} RG ${n2(b * P)} w ${yol(x + b / 2, y + b / 2, w - b, h - b, Math.max(0, ro - b / 2))} S`); }
        else K.forEach(([b, c, s], i) => { if (!b || !renkOku(c)) return; const o = b / 2; C.push(`${renkOku(c)} RG ${n2(b * P)} w ${s === 'dotted' ? '[1 1.6] 0 d ' : ''}${[() => cizgi(x, y + o, x + w, y + o), () => cizgi(x + w - o, y, x + w - o, y + h), () => cizgi(x, y + h - o, x + w, y + h - o), () => cizgi(x + o, y, x + o, y + h)][i]()}${s === 'dotted' ? ' [] 0 d' : ''}`); }); }
      if (e.classList.contains('sq')) { /* karekök işareti */ const r = e.getBoundingClientRect(), i = e.firstElementChild.getBoundingClientRect(), x = r.left + dx, y = r.top + dy, w = i.left - r.left, h = r.height, q = (a, b) => `${n2((x + w * a) * P)} ${n2(PH - (y + h * b) * P)}`; C.push(`${renkOku(st.color)} RG 1 w 1 j ${q(0, .6)} m ${q(.2, .55)} l ${q(.5, .95)} l ${q(1, .02)} l S 0 j`); }
      if (e.tagName === 'I' && e.parentNode.classList.contains('dg')) { /* doğru şık: yuvarlak içinde */ const r = e.getBoundingClientRect(), c = Math.max(r.width, r.height) + 4; C.push(`.114 .306 .847 RG 1.4 w ${yol(r.left + dx + r.width / 2 - c / 2, r.top + dy + r.height / 2 - c / 2, c, c, c)} S`); }
      for (const c of e.childNodes) gez(c); };
    const metin = t => { const s = t.data; if (!/\S/.test(s)) return; const st = W.getComputedStyle(t.parentElement), fs = parseFloat(st.fontSize), f = bul(F, st.fontFamily.split(',')[0].replace(/["']/g, '').trim(), +st.fontWeight), ke = bul(F, 'KE', 600), asc = Math.round(f.a / f.u * fs), ls = parseFloat(st.letterSpacing) || 0, rk = renkOku(st.color); let cz = null; for (let p = t.parentElement; p && p !== kok.parentElement; p = p.parentElement) { const d = W.getComputedStyle(p).textDecorationLine; if (/underline|line-through/.test(d)) { cz = d; break; } if (W.getComputedStyle(p).display !== 'inline') break; }
      const parca = (i, j) => { rg.setStart(t, i); rg.setEnd(t, j); const R = rg.getClientRects(); if (!R.length) return; if (R.length > 1 && j - i > 1 && R[0].top !== R[R.length - 1].top) { for (let k = i; k < j;) { const n = s.codePointAt(k) > 65535 ? 2 : 1; parca(k, k + n); k += n; } return; }
        const r = R[0]; let x = r.left + dx; const y = r.top + dy + asc, son = s[j] === ' ' || s[j] === '\n'; let run = null, X = x; const at = () => { if (run && run.g) C.push(`BT ${rk} rg /${run.f.id} ${n2(fs * P)} Tf ${n2(ls * P)} Tc ${n2(run.x * P)} ${n2(PH - y * P)} Td <${run.g}> Tj ET`); };
        for (const c of s.slice(i, j) + (son ? ' ' : '')) { let q = f.h.has(c) ? f : ke.h.has(c) ? ke : null; if (!q) { if (/\S/.test(c)) eksik.add(c); continue; } if (!run || run.f !== q) { at(); run = { f: q, x: X, g: '' }; } q.var = true; const g = q.h.get(c); run.g += h4(g); X += q.w[g] / q.u * fs + ls; } at();
        if (cz) { const uz = son && /^\s+\S/.test(s.slice(j)) ? f.w[f.h.get(' ')] / f.u * fs : 0; const yy = y + (cz === 'underline' ? fs * .12 : -fs * .28); C.push(`${rk} RG ${n2(Math.max(.6, fs * .05))} w ${cizgi(x, yy, r.right + dx + uz, yy)}`); }
        const olcu = X - x - (son ? f.w[f.h.get(' ')] / f.u * fs + ls : 0); if (Math.abs(olcu - r.width) > K_.sapma) { K_.sapma = Math.abs(olcu - r.width); K_.sapan = s.slice(i, j) + ' ' + st.fontFamily; } };
      const re = /[^\s]+/g; let m; while ((m = re.exec(s))) parca(m.index, m.index + m[0].length); };
    gez(kok); }

  /** Resmi JPEG yapar (PDF yalnız JPEG alır) */
  const jpg = async (src, w, h) => { const im = await new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = src; }); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .8)); c.width = c.height = 0; return b; };

  // ---------- 4 · kitapçık ----------
  const konular = (tur, s) => (KONULAR[s] || []).map(a => s + '|' + a).map(k => [k, veri(tur, k).filter(M => M.L.length)]).filter(([, D]) => D.length);
  const konuYaz = (ad, D, tur) => { let no = 0, h = ''; for (const M of D) { if (M.ad) h += `<div class="gor"><h3>${M.ad}</h3>${M.gorev ? `<p>${M.gorev}</p>` : ''}${M.veri && M.veri.length ? `<div class="ver">${M.veri.map(([a, d]) => `<span>${a}: <b>${d}</b></span>`).join('')}</div>` : ''}</div>`; for (const q of M.L) h += soruYaz(q, ++no, tur); } return `<section class="konu"><h2>${ad}</h2>${h}</section>`.replace(/⟂/g, '⊥'); };

  const K_ = FZ.KITAPCIK = { sapma: 0, ozet, konular, konuYaz, resimYok: 0,
    /** Kitapçığı yapar: PDF dosyası (Blob) döner. ilerle(yapılan, toplam); secili: yalnız bu konular (Set) */
    async yap(tur, s, ilerle = () => 0, secili = null) { const F = (await tipHazirla()).map(f => Object.assign(f, { var: false })), pdf = new Pdf(F), eksik = new Set(), sAd = SINAV.find(x => x[0] === s)[1], bAd = BOLUM.find(x => x[0] === tur)[3], D = konular(tur, s).filter(([k]) => !secili || secili.has(k)), say = D.map(([, L]) => L.reduce((a, M) => a + M.L.length, 0)), uzun = [];
      K_.sapma = 0; K_.resimYok = 0; const cer = document.createElement('iframe'); cer.setAttribute('aria-hidden', 'true'); cer.style.cssText = 'position:fixed;left:-20000px;top:0;width:900px;height:1200px;border:0;opacity:0;pointer-events:none'; document.body.appendChild(cer); HIZ.mola = true;   /* 3D çizim bekler: iş on kat hızlanır */
      try { const d = cer.contentDocument, W = cer.contentWindow; d.open(); d.write(`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><style>${CSS}</style></head><body></body></html>`); d.close();
        for (const f of F) { const y = new W.FontFace(f.ad, f.tt.buffer.slice(0), { weight: String(f.k) }); d.fonts.add(y); await y.load(); }
        const yaziCss = ['KI', 'KE'].map(a => { const f = bul(F, a, 500); let h = ''; for (let i = 0; i < f.tt.length; i += 8190) h += String.fromCharCode(...f.tt.subarray(i, i + 8190)); return `@font-face{font-family:${a};src:url(data:font/ttf;base64,${btoa(h)})}`; }).join('');
        const alt = (C, n) => { const e = d.createElement('div'); e.style.cssText = 'position:absolute;left:0;top:0;width:182mm;display:flex;justify-content:space-between;font:500 7.5pt KI,KE;color:#666'; e.innerHTML = `<span>${sAd} Fizik · ${bAd}</span><span>© 2026 Şafak Ulusoy</span><span>${n}</span>`; d.body.appendChild(e); dok(e, F, SOL, 285 * MM, C, eksik); e.remove(); };
        const ekle = async (L, y0, bag) => { const C = []; for (const e of L) dok(e, F, SOL, UST - y0, C, eksik); alt(C, pdf.sayfa.length + 1); return pdf.sayfaEkle(C.join('\n'), bag); };
        const resimler = async ilk => { const is = []; RES.slice(ilk).forEach((o, j) => { o.pdf = o.ayni || 's' + (ilk + j); if (!pdf.im.has(o.pdf)) { pdf.im.set(o.pdf, 0); is.push(o); } }); const isci = async () => { let o; while ((o = is.shift())) { const w = o.web ? o.en : 620, h = Math.round(w * o.boy / o.en); let src = 'data:image/webp;base64,' + o.web;
            if (o.svg) { const x = o.svg.replace(/<svg([^>]*)>/, (m, a) => `<svg${/xmlns=/.test(a) ? a : ' xmlns="http://www.w3.org/2000/svg"' + a} width="${w}" height="${h}"><style>${yaziCss}svg{font:500 16px KI,KE}text,tspan{stroke:none!important}${o.cevap ? '' : '.sk-cv{display:none}'}</style>`); src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(x); }
            await pdf.resimEkle(o.pdf, await jpg(src, w, h), w, h); o.svg = o.web = null; } }; await Promise.all([1, 2, 3, 4, 5].map(isci)); };
        RES = []; const konuSayfa = [];
        d.body.innerHTML = `<div class="kapak"><h1>${sAd} Fizik</h1><h2>${bAd} ve Çözümleri</h2><p>${D.length} konu · ${say.reduce((a, x) => a + x, 0)} soru<br>Her sorunun çözümü hemen altındadır.</p><div class="hc">Şafak Hoca · Fizik</div></div>`; await ekle([d.body.firstElementChild], 0);
        d.body.innerHTML = `<div class="icn"><h3>Konular</h3>${D.map(([k], i) => `<div>${i + 1}. ${k.split('|')[1]}<span>${say[i]} soru</span></div>`).join('')}</div>`;
        const kutu = [...d.querySelectorAll('.icn>div')].map(e => { const r = e.getBoundingClientRect(); return [SOL, r.top + UST, SOL + r.width, r.bottom + UST]; });
        await ekle([d.body.firstElementChild], 0, () => kutu.map(([a, b, c, e], i) => `<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${n2(a * P)} ${n2(PH - e * P)} ${n2(c * P)} ${n2(PH - b * P)}]/Dest[${konuSayfa[i]} 0 R/Fit]>>`));
        for (let i = 0; i < D.length; i++) { ilerle(i, D.length); await bekle(0); const ilk = RES.length; d.body.innerHTML = konuYaz(D[i][0].split('|')[1], D[i][1], tur); await resimler(ilk);
          /* sayfalara bölme: başlık kendinden sonraki soruyla birlikte kalır, soru ikiye bölünmez */
          const bl = [...d.body.firstElementChild.children], G = []; let g = []; for (const e of bl) { g.push(e); if (e.classList.contains('sr')) { G.push(g); g = []; } } if (g.length) G.push(g);
          const ust = e => e.getBoundingClientRect().top, al = e => e.getBoundingClientRect().bottom, tas = d.body.getBoundingClientRect().right + 1; d.querySelectorAll('.st,.mt,table,.op,.fm').forEach(e => { if (e.getBoundingClientRect().right > tas) uzun.push(e.textContent.slice(0, 60)); });
          let L = [], y0 = 0, ilkS = true; const bas = async () => { if (!L.length) return; const p = await ekle(L, y0); if (ilkS) { konuSayfa[i] = p; ilkS = false; } L = []; };
          for (const q of G) { if (al(q[q.length - 1]) - ust(q[0]) > BOY) uzun.push('SAYFADAN UZUN ' + q[q.length - 1].textContent.slice(0, 40)); if (L.length && al(q[q.length - 1]) - y0 > BOY) await bas(); if (!L.length) y0 = ust(q[0]); L.push(...q); } await bas(); }
        const b = await pdf.bitir(`${sAd} Fizik · ${bAd} ve Çözümleri`); b.bilgi = { konu: D.length, soru: say.reduce((a, x) => a + x, 0), sayfa: pdf.sayfa.length, eksikHarf: [...eksik].join(''), uzun, sapma: K_.sapma }; return b; }
      finally { HIZ.mola = false; cer.remove(); RES = []; } } };

  // ---------- 5 · Ayarlar → "PDF indir" paneli: ana menüdeki sırayla seçilir (bölüm → Lise / Üniversite → TYT, AYT / Temel, Seçmeli → konular) ----------
  const pn = document.getElementById('pdfPanel'), acan = document.getElementById('bPdf'); if (!pn || !acan) return;
  const S_ = { tur: 'hikaye', s: 'TYT', konu: new Set() }, var_ = (t, s) => !YOK.has(t + '_' + s), duz = t => t.replace(/[çğıöşüÇĞİÖŞÜâîûÂ–—:’']/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', Ç: 'C', Ğ: 'G', İ: 'I', Ö: 'O', Ş: 'S', Ü: 'U', â: 'a', î: 'i', û: 'u', Â: 'A', '–': '-', '—': '-' }[c] || '')); let L = [], adres = '', mesgul = false;
  pn.innerHTML = `<div class="ov-k"><div class="pdBas">📄 Soru ve çözüm PDF'i</div><div class="pdEt">1. Bölüm</div><div class="pdSira" id="pdTur">${BOLUM.map(([k, a]) => `<button type="button" data-k="${k}">${a}</button>`).join('')}</div><div class="pdEt">2. Düzey ve ders</div><div class="pdSira" id="pdDuzey"><button type="button" data-k="lise">🎒 Lise</button><button type="button" data-k="uni">🎓 Üniversite</button></div><div class="pdSira" id="pdSinav" style="margin-top:8px"></div><div class="pdEt">3. Konular</div><div id="pdKonu"></div><div class="pdfMsj" role="status"></div><div class="ov-dg" style="margin-top:8px;flex:none"><button class="btn" type="button" id="pdKapat">Kapat</button><button class="btn ana" type="button" id="pdIndir"></button></div></div>`;
  const $p = q => pn.querySelector(q), msj = $p('.pdfMsj'), indir = $p('#pdIndir'), say = () => L.reduce((a, [k, n]) => a + (S_.konu.has(k) ? n : 0), 0);
  const isaret = () => { const hep = S_.konu.size === L.length; $p('#pdKonu').querySelectorAll('button').forEach(b => { const v = b.dataset.k ? S_.konu.has(b.dataset.k) : hep; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); }); const n = say(); if (!mesgul) { indir.textContent = n ? `⬇ PDF indir (${n} soru)` : 'Konu seçin'; indir.disabled = !n; } };
  const ciz = () => { const dz = duzeyOf(S_.s); pn.querySelectorAll('#pdTur button').forEach(b => b.classList.toggle('on', b.dataset.k === S_.tur)); pn.querySelectorAll('#pdDuzey button').forEach(b => { b.classList.toggle('on', b.dataset.k === dz); b.disabled = !DUZEY[b.dataset.k].some(([s]) => var_(S_.tur, s)); });
    $p('#pdSinav').innerHTML = DUZEY[dz].map(([s, a]) => `<button type="button" data-k="${s}" class="${s === S_.s ? 'on' : ''}">${a}</button>`).join('');
    L = konular(S_.tur, S_.s).map(([k, D]) => [k, D.reduce((a, M) => a + M.L.length, 0)]); S_.konu = new Set(L.map(x => x[0])); const T = L.reduce((a, x) => a + x[1], 0);
    $p('#pdKonu').innerHTML = `<button type="button" class="hep"><i>✓</i>Bütün konular<small>${T} soru</small></button>` + L.map(([k, n], i) => `<button type="button" data-k="${k.replace(/"/g, '&quot;')}"><i>✓</i><span>${i + 1}. ${k.split('|')[1]}</span><small>${n} soru</small></button>`).join(''); $p('#pdKonu').scrollTop = 0; msj.textContent = ''; isaret(); };
  acan.onclick = () => { SFX.click(); ciz(); pn.classList.remove('hide'); }; $p('#pdKapat').onclick = () => { SFX.click(); if (!mesgul) pn.classList.add('hide'); };
  pn.addEventListener('click', e => { const b = e.target.closest('.pdSira button, #pdKonu button'); if (!b || mesgul || b.disabled) return; SFX.click(); const k = b.dataset.k, y = b.parentNode.id;
    if (y === 'pdKonu') { if (!k) S_.konu = S_.konu.size === L.length ? new Set() : new Set(L.map(x => x[0])); else if (S_.konu.size === L.length) S_.konu = new Set([k]); /* hepsi seçiliyken dokunulan konu tek başına seçilir */ else if (!S_.konu.delete(k)) S_.konu.add(k); return isaret(); }
    if (y === 'pdTur') { S_.tur = k; if (!var_(k, S_.s)) S_.s = 'TYT'; } else if (y === 'pdDuzey') { if (duzeyOf(S_.s) !== k) S_.s = DUZEY[k][0][0]; } else S_.s = k; ciz(); });
  indir.onclick = async () => { if (mesgul || !say()) return; SFX.click(); mesgul = true; const { tur, s } = S_, sec = L.map(x => x[0]).filter(k => S_.konu.has(k)), ad = `Fizik ${SINAV.find(x => x[0] === s)[2]} - ${BOLUM.find(x => x[0] === tur)[2]}${sec.length === L.length ? '' : ' - ' + (sec.length === 1 ? duz(sec[0].split('|')[1]) : sec.length + ' Konu')} - Soru ve Cozum.pdf`; pn.querySelectorAll('button').forEach(b => { b.dataset.p = b.disabled ? 1 : ''; b.disabled = true; }); msj.textContent = 'PDF hazırlanıyor…';
    try { const p = await K_.yap(tur, s, (i, n) => { indir.textContent = `⏳ %${Math.round(i / n * 100)}`; msj.textContent = `PDF hazırlanıyor… ${i + 1}. konu (toplam ${n})`; }, new Set(sec));
      if (adres) URL.revokeObjectURL(adres); adres = URL.createObjectURL(p); msj.innerHTML = `✅ Hazır: ${p.bilgi.soru} soru, ${p.bilgi.sayfa} sayfa. İndirilenler klasörüne iniyor. <a>İnmediyse buraya dokunun.</a>`; const a = msj.querySelector('a'); a.href = adres; a.download = ad; a.click(); }
    catch (h) { console.warn(h); msj.textContent = window.DecompressionStream ? 'PDF yapılamadı. Programı kapatıp yeniden deneyin.' : 'Bu tarayıcı çok eski. Chrome’u güncelleyip yeniden deneyin.'; }
    mesgul = false; pn.querySelectorAll('button').forEach(b => { b.disabled = b.dataset.p === '1'; }); isaret(); };
})();
