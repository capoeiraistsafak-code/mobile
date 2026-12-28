// © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz.
// ARAYÜZ MOTORU (ARAYUZ): programın görünüşü tek yerden. Nebula (varsayılan), Milenyum ve Klasik; Ayarlar'daki ◀ ▶ seçiciyle değişir, kayıt: ch_arayuz.
//  1) Renk çevirici: programın bütün stil kurallarını dolaşır, koyu gri zeminleri lacivert–camgöbeğine, turuncu çerçeve ve düğmeleri camgöbeğine, iri yuvarlak köşeleri
//     ince köşeye çevirir. Kuralın yeri ve önceliği değişmez; Klasik seçilince eski yazı olduğu gibi geri konur. Yeni panel yazılınca ayrıca bir şey yapmak gerekmez.
//  2) Milenyum'a özel biçim: yalnız aşağıdaki OZEL yazısındadır.
//  3) Açılış ve sayfa geçişi efekti: konular/milenyum-efekt.js (Kritik Kazanım Takip'ten; elle değiştirilmez). Ayarlar'dan kapatılır, kayıt: ch_efekt.
//  4) Nebula (mavi ve sarı toz): renkleri, özel biçimi, toz kaplaması ve efektleri konular/nebula.js içindedir; köşeler Klasik'teki gibi yuvarlak kalır.
// Çevrilmeyenler (ATLA): formül çerçevesi (sarı kalır), sahne etiketleri, Teneke'nin baloncuğu, karga ekranı, şekil tahtası, kalem renkleri, telif kutusu.
(() => {
  'use strict';
  if (window.FZ_YASAK) return;
  const oku = (k, v) => { try { return localStorage.getItem(k) || v; } catch (e) { return v; } }, yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* kayıt kapalı */ } };
  const LISTE = [['nebula', 'Nebula'], ['milenyum', 'Milenyum'], ['klasik', 'Klasik']].filter(q => q[0] !== 'nebula' || window.NEBULA), kok = document.documentElement;
  let secili = LISTE.some(q => q[0] === oku('ch_arayuz', '')) ? oku('ch_arayuz', '') : LISTE[0][0];
  const ATLA = /\.fm\b|#tgB|karga|giris-efekti|ge-ipucu|\.telif\b|\.lbl|\.chip|\.renk|\.hkE|#sekil|\.cark|#cark|::highlight|\.konu\b|\.kcb|nebula-/;

  // ---------- renk çevirici ----------
  const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const x = Math.max(r, g, b), n = Math.min(r, g, b), l = (x + n) / 2, d = x - n; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)), h = x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
  /** Bir rengin Milenyum karşılığı; değişmeyecekse null. tur: 'yazi' | 'cizgi' | 'zemin' */
  const cevir = (tur, r, g, b, tema) => { const [h, s, l] = hsl(r, g, b); if (tema === 'nebula') return NEBULA.RENK(tur, h, s, l); const gri = h >= 200 && h <= 245 && s < .5;
    if (tur === 'yazi') return gri && l > .5 && l < .95 ? [196, 45, l * 100] : null;
    if (h >= 34 && h <= 54 && s > .8 && l > .38 && l < .68) return [191, 91, 58];
    if (!gri || l < .03 || l > .52) return null;
    return tur === 'cizgi' ? [200, 60, 12 + l * 52] : [206, 60, 2 + l * 36]; };
  const RENK = /#([0-9a-f]{6}|[0-9a-f]{3})\b|rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:[,/]\s*([\d.]+%?)\s*)?\)/gi;
  const renkler = (tur, v, tema) => v.replace(RENK, (t, x, r, g, b, a) => { if (x) { if (x.length === 3) x = [...x].map(c => c + c).join(''); r = parseInt(x.slice(0, 2), 16); g = parseInt(x.slice(2, 4), 16); b = parseInt(x.slice(4), 16); } const y = cevir(tur, +r, +g, +b, tema); return y ? `hsl(${y[0]} ${y[1]}% ${y[2].toFixed(1)}%${a === undefined ? '' : ' / ' + a})` : t; });
  const kose = v => v.replace(/([\d.]+)px/g, (t, n) => +n >= 10 ? '8px' : t);
  const bildirim = (m, tema) => { const i = m.indexOf(':'); if (i < 0) return m; const ad = m.slice(0, i).trim(), v = m.slice(i + 1); if (/radius/.test(ad)) return tema === 'nebula' ? m : ad + ':' + kose(v); if (ad === 'color' || ad === 'fill' || ad === 'stroke') return ad + ':' + renkler('yazi', v, tema); if (/^(border|outline)/.test(ad)) return ad + ':' + renkler('cizgi', v, tema); if (/background|shadow|scrollbar|accent|^--/.test(ad)) return ad + ':' + renkler('zemin', v, tema); return m; };
  const KURAL = new Map(); let acik = false;   /* kural → { klasik, milenyum, nebula } yazıları */
  /** Nebula: kalın çerçeveli, yuvarlak köşeli her kutu toz kaplamasını kendiliğinden alır */
  const toz = e => { const c = /(?:^|;)\s*border:\s*([\d.]+)px solid/.exec(e), r = /(?:^|;)\s*border-radius:\s*([\d.]+)px\s*(?:;|$)/.exec(e); return c && r && +c[1] >= 2 && +r[1] >= 14 ? ';border-image:' + NEBULA.kapla(+r[1] > 90 ? 48 : +r[1]) : ''; };
  const yazi = (e, tema) => tema === 'klasik' ? e : e.split(';').map(m => bildirim(m, tema)).join(';') + (tema === 'nebula' ? toz(e) : '');
  const giydir = (k, y) => { if (y[secili] === undefined) y[secili] = yazi(y.klasik, secili); if (y.son !== y[secili]) { k.style.cssText = y[secili]; y.son = y[secili]; } };
  const gez = kurallar => { for (const k of kurallar) { if (k.type === 1) { if (KURAL.has(k) || ATLA.test(k.selectorText)) continue; const e = k.style.cssText; if (!e || e.includes('data:')) continue; KURAL.set(k, { klasik: e }); if (acik) giydir(k, KURAL.get(k)); } else if (k.cssRules && k.type !== 7) gez(k.cssRules); } };
  const tara = () => { for (const s of document.styleSheets) { if (s.ownerNode && /^(ml|nb)Ozel$/.test(s.ownerNode.id)) continue; let c; try { c = s.cssRules; } catch (e) { continue; } gez(c); } };

  // ---------- Milenyum'a özel biçim ----------
  const M = ':root[data-arayuz="milenyum"]', C = '#35d3f5', K = '#02141c', koseli = (z, n = 26) => `linear-gradient(${C},${C}) 0 0/${n}px 3px no-repeat border-box,linear-gradient(${C},${C}) 0 0/3px ${n}px no-repeat border-box,linear-gradient(${C},${C}) 100% 100%/${n}px 3px no-repeat border-box,linear-gradient(${C},${C}) 100% 100%/3px ${n}px no-repeat border-box,${z}`;
  const YAZI = 'Milenyum,Inter,sans-serif', IZGARA = 'linear-gradient(rgba(53,211,245,.05) 2px,transparent 2px) 0 0/72px 72px,linear-gradient(90deg,rgba(53,211,245,.05) 2px,transparent 2px) 0 0/72px 72px';
  const OZEL = `
& :is(.pill,.a-bas,.m-bas,.btn,.ov-b,.c-ad,.c-no,#tTitle,.konu .ad,.konu .no,.tb,#duzey button,#sekme button,#mMod button,#mGeri,.m-ayar,.m-fs,.m-logo,.nt-bas span,#qn,#go,#qnext,.sekmeK,#ctl .sec,#ctl .sec .ad b,.hkO h2,#hkSag button,#hkCanta,#hkAlt button,.pdBas){font-family:${YAZI}}
& :is(.a-bas,.m-bas,.ov-b,.pdBas,.konu .ad,.c-ad,#tTitle){font-weight:700}
& #ana,& #menu{background:${IZGARA},radial-gradient(ellipse 70% 60% at 52% 0,rgba(53,211,245,.2),transparent 70%),linear-gradient(rgba(4,11,20,.8),rgba(4,11,20,.95))}
& #kilit{background:${IZGARA},radial-gradient(ellipse 60% 60% at 50% 40%,rgba(34,110,190,.35),transparent 70%),#040b14}
& :is(.a-bas,.m-bas){background:linear-gradient(90deg,#eafaff,#35d3f5 55%,#60a5fa);-webkit-background-clip:text;background-clip:text;color:transparent;letter-spacing:.05em;filter:drop-shadow(0 0 20px rgba(53,211,245,.5))}
& :is(.a-alt b,.m-alt b,.ov-b,.pdBas,.c-ad,#tTitle,#qt.ders,.pdEt,#hkGorev small){color:${C}!important}
& .pill{background:${C};color:${K}}
& :is(#duzey,#sekme,#mMod){border-width:2px;padding:5px}
& :is(#duzey,#sekme,#mMod) button.on{background:${C};color:${K};box-shadow:0 0 26px rgba(53,211,245,.45)}
& :is(.btn,.m-ayar,.m-fs,#mGeri,.tb){background:#0b2433;border-color:#1f6584;color:#d9f3fb}
& :is(.btn,.m-ayar,.m-fs,#mGeri,.tb):hover{border-color:${C};box-shadow:0 0 18px rgba(53,211,245,.3)}
& :is(.btn.ana,#go,#qnext){background:${C};border-color:${C};color:${K}}
& #ov .ov-k,& #kilit .ov-k,& #ayar .ov-k,& #ckSor .ov-k,& #yakinda .ov-k,& #sifirSor .ov-k,& #pdfPanel .ov-k,& .card{border:3px solid transparent;border-radius:0;background:${koseli('linear-gradient(160deg,#0a1c2c,#071420) padding-box')},linear-gradient(#174b64,#174b64) border-box}
& .card:is(:hover,:focus){box-shadow:0 0 30px rgba(53,211,245,.28)}
& .m-bas{letter-spacing:0}
& .c-no{background:#0b2b3b;color:${C};border:2px solid #1f6584}
& .konu,& .konu.k1{background:linear-gradient(90deg,color-mix(in srgb,var(--k) 34%,#071420),#0a1c2c 62%);color:#eafaff;border:2px solid color-mix(in srgb,var(--k) 55%,#12384c);border-left:8px solid var(--k);border-radius:6px;box-shadow:none}
& .konu.dolu{border-color:#174b64;border-left-color:var(--k);box-shadow:none}& .konu:hover{border-color:${C};border-left-color:var(--k);box-shadow:0 0 20px rgba(53,211,245,.25)}
& .konu .mods{border-top:2px solid rgba(53,211,245,.28)}& .konu .yari{border-left:2px solid rgba(53,211,245,.2);background:rgba(2,10,18,.45);color:#d9f3fb}& .konu .yari.sol{border-left:0}& .konu .yari.var:hover{background:rgba(53,211,245,.2)}
& .konu .no{background:transparent;color:#eafaff;border:2px solid var(--k);border-radius:4px}& .konu.k1 .yl{color:#fff}
& .konu .dot{border:0;box-shadow:none;width:12px;height:12px}& .konu .dot.dolu,& .a-acik span:first-child i{background:#2fd6a3!important;box-shadow:0 0 10px #2fd6a3}& .a-acik i{border:0;width:14px;height:14px;vertical-align:0}
& .m-logo i{border-color:${C}}& .tkv{color:${C}}
& #top{border:2px solid #1f6584;background:${koseli('rgba(6,18,29,.95) padding-box', 34)};border-radius:0}
& #tYil{border-color:#1f6584}
& #qn{color:${K}}& .op i{color:${C}}& .op.ok i{color:#14532d}& .op.no i{color:#7f1d1d}& .op.sec i{color:#0b1b3a}
& #bNot{background:#0b2b3b!important;border-color:${C}!important;color:${C}}& #bNot.acik{background:${C}!important;color:${K}!important}
& #notlar{background:#081624;border:3px solid #1f6584}& .nt-bas{background:#0b2b3b}& .nt-bas button{background:#061019;border-color:#1f6584}& .nt-k{color:${C}}& .nt-m{border-bottom-color:#174b64}& .nt-ic{scrollbar-color:${C} #061019}
& .sekmeK{border-color:#02141c}& #tabB,& #tabN{background:#0b2b3b;color:${C};border-color:${C}}
& #ctl{border:2px solid #1f6584;box-shadow:0 14px 32px rgba(0,0,0,.42)}& #ctl .yv{border-radius:6px}& #ctl .sec .ok{color:${C}}& #ctl .sec .ok.son{color:#28495a}& #ctl .sec .ad small{color:#86adbe}
& #sub{background:rgba(4,11,20,.86);border:1px solid #1f6584}
& #hkAlt button.ana,& .hkO .alt button.ana,& #hkKonus .son{background:${C};border-color:${C};color:${K}}
& .hkO .kg.koyu{background:${koseli('linear-gradient(160deg,#0a1c2c,#071420) padding-box')},linear-gradient(#174b64,#174b64) border-box;border:4px solid transparent;border-radius:0}& .hkO .kg.koyu h2{color:${C};border-color:#174b64}& .hkO .kg.koyu .alt button:not(.ana){background:#0b2433;border:3px solid #1f6584}
& .pdSira button.on{background:${C}!important;border-color:${C}!important;color:${K}}
& :is(#sb .bs,.sbT,#sbP .n,#ozelPanel .ust,#ozelPanel .yorumla){color:${C}}
& .kcb{background:rgba(6,16,25,.85);border-color:#1f6584}& .kcb i{background:${C}}
& #ayar [style*="#F5C400"]{color:${C}!important}`.replace(/&(?=\s)/g, M);

  // ---------- seçim ----------
  let efekt = oku('ch_efekt', '1') !== '0', ozel = null, ozelN = null;
  const stil = (id, t) => { const y = document.createElement('style'); y.id = id; y.textContent = t; return y; };
  const uygula = () => { acik = secili !== 'klasik'; kok.dataset.arayuz = secili; tara(); for (const [k, y] of KURAL) if (acik || y.son !== undefined) giydir(k, y);
    if (!ozel) ozel = stil('mlOzel', OZEL); if (secili === 'nebula' && !ozelN) ozelN = stil('nbOzel', NEBULA.ozel()); if (ozelN) document.head.append(ozelN); document.head.append(ozel); /* her zaman en sonda: eşit öncelikte bu geçerli */ };
  const ARAYUZ = window.ARAYUZ = { get secili() { return secili; }, get efekt() { return efekt; }, LISTE,
    sec(k) { secili = k; yaz('ch_arayuz', k); uygula(); ayarYaz(); dispatchEvent(new Event('arayuz')); },
    /** Efekt oynarken 3B sahne seyrek çizilir (ana döngü sorar): ışıklar yavaş cihazda da akar */
    seyrek: (ara, now) => { if (window.NEBULA && NEBULA.oynuyor) { NEBULA.kare(now); return ara < (NEBULA.acilis ? 1500 : 150); } return MilenyumEfekt.oynuyor && ara < 150; } };
  let ayarYaz = () => {};
  const ayarKur = () => { const y = document.querySelector('#ayarIc .sesSatir'); if (!y) return; const d = document.createElement('div'); d.className = 'sesSatir arSec'; d.style.flexWrap = 'wrap';
    d.innerHTML = '<span class="sesEt">🎨 Arayüz</span><button class="btn" type="button" aria-label="Önceki arayüz">◀</button><b style="flex:1;text-align:center;color:#fff;font-size:28px;white-space:nowrap"></b><button class="btn" type="button" aria-label="Sonraki arayüz">▶</button><label style="flex:0 0 100%;display:flex;align-items:center;gap:12px;font:700 24px Inter;color:#e5e7eb;cursor:pointer"><input type="checkbox" style="width:30px;height:30px;accent-color:#22c55e"> ✨ Açılış ve sayfa geçişi efekti</label>';
    y.before(d); const [g, i] = d.querySelectorAll('button'), b = d.querySelector('b'), l = d.querySelector('label'), c = d.querySelector('input'), yur = n => { const j = LISTE.findIndex(q => q[0] === secili); try { SFX.click(); } catch (e) { /* ses kapalı */ } ARAYUZ.sec(LISTE[(j + n + LISTE.length) % LISTE.length][0]); };
    g.onclick = () => yur(-1); i.onclick = () => yur(1); c.onchange = () => { efekt = c.checked; yaz('ch_efekt', efekt ? '1' : '0'); };
    ayarYaz = () => { b.textContent = LISTE.find(q => q[0] === secili)[1]; c.checked = efekt; l.style.display = secili !== 'klasik' ? 'flex' : 'none'; }; ayarYaz(); };

  // ---------- açılış ve sayfa geçişi ----------
  const el = i => document.getElementById(i), gor = i => { const e = el(i); return !!e && !e.classList.contains('hide'); }, on = s => { const e = document.querySelector(s + ' .on'); return e ? e.textContent : ''; };
  const kapali = () => gor('kilit') || gor('ckSor') || !!el('kargaEkran');
  const sayfa = () => gor('ana') ? gor('pdfPanel') ? 'pdfPanel' : gor('ayar') ? 'ayar' : 'ana|' + on('#duzey') + on('#sekme') : gor('menu') ? 'menu|' + on('#mMod') : 'stage';
  const baglan = () => { const kur = (E, ad) => E.ayarla({ kilitli: kapali, acik: () => efekt && secili === ad, kok: () => el(sayfa().split('|')[0]), dugmeler: '#duzey button,#sekme button,#mMod button,#mGeri,.konu .yari,.card,#bMenu' }); kur(MilenyumEfekt, 'milenyum'); if (window.NEBULA) kur(NEBULA, 'nebula');
    let once = sayfa(), kilit = kapali();
    /* sınıf değişince, ekran boyanmadan önce çalışır: yeni sayfa bir an bile çıplak görünmez */
    const bak = () => { const k = kapali(), s = sayfa(), E = secili === 'nebula' ? NEBULA : MilenyumEfekt; if (kilit && !k) E.giris(); else if (!k && s !== once) E.gecis(); kilit = k; once = s; };
    const g = new MutationObserver(bak), o = { attributes: true, attributeFilter: ['class'] }; for (const i of ['kilit', 'ckSor', 'ana', 'menu', 'ayar', 'pdfPanel']) if (el(i)) g.observe(el(i), o); for (const i of ['duzey', 'sekme', 'mMod']) if (el(i)) g.observe(el(i), { ...o, subtree: true, childList: true }); };

  uygula();
  addEventListener('DOMContentLoaded', () => { uygula(); ayarKur(); baglan(); let b = 0; new MutationObserver(l => { if (b || !l.some(m => [...m.addedNodes].some(n => n.nodeName === 'STYLE' && n !== ozel && n !== ozelN))) return; b = 1; queueMicrotask(() => { b = 0; tara(); if (document.head.lastElementChild !== ozel) { if (ozelN) document.head.append(ozelN); document.head.append(ozel); } }); }).observe(document.head, { childList: true }); });
})();
