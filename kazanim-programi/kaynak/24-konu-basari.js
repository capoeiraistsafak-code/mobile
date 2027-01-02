/* Kritik Kazanım Takip · Öğrenciye, sınıfa ve kazanıma göre konu başarısı
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// SORUNUN KONUSU: konu tanımlıysa konu, değilse kazanım
// ---------------------------------------------------------------------------
// "-lar / -ler" ile bitip çoğul ad olmayan fiiller ("açıklar"); öteki geniş zaman fiilleri son harflerinden tanınır
const KZ_FIIL = new Set('açıklar yorumlar hesaplar sorgular sıralar sınıflar tanımlar tasarlar uygular hazırlar planlar kıyaslar vurgular toplar saptar belirler inceler çözümler özetler listeler destekler cevaplar gözlemler denetler ekler düzenler irdeler örnekler söyler anlar başlar sağlar'.split(' '));
const KZ_AD = new Set('şiir çember karakter kültür kader nesir değer tekrar eser nehir diğer iskelet hücre mimar sinir şekiller ticaret atmosfer'.split(' '));
/** Yazı bir konu adı mı ("Rasyonel Sayılar"), yoksa kazanım cümlesi mi ("Rasyonel sayılarla işlem yapar")? */
function kazanimCumlesiMi(metin) {
  const t = trLower(metin).replace(/[\s.;,]+$/, ''), k = t.split(/\s+/);
  if (/^students will/.test(t)) return true;
  if (k.length < 3) return false;
  const son = k[k.length - 1]; if (/(abil|ebil)(me|ir|mek)$/.test(son) || KZ_FIIL.has(son)) return true;
  return /(ır|ir|ur|ür|er|ar)$/.test(son) && !/(lar|ler)$/.test(son) && !KZ_AD.has(son);
}
/** Karnedeki "PARAGRAF YORUMU" ve "Noktalama İşaretleri - Karma" yazımları aynı konuda birleşsin diye sadeleşir. */
function konuAdiDuzelt(ad) {
  ad = String(ad).trim().replace(/\s*-\s*Karma$/i, '').replace(/\.$/, '');
  return ad.length > 3 && ad === trUpper(ad) && /\p{L}{4}/u.test(ad) ? trLower(ad).replace(/(^|[\s(/-])(\p{L})/gu, (_, a, b) => a + trUpper(b)).replace(/ (Ve|İle) /g, x => trLower(x)) : ad;
}
/** Sorunun ekranda yazılacak konusu. → { ad, konu: konu mu (değilse kazanım), kazanim: varsa kazanım cümlesi } ya da null (ikisi de girilmemiş).
 *  Elle yapılan eşleştirme önceliklidir. Otomatik eşleştirme yalnız konu ile kazanımın ortak kelimesi varsa kullanılır: yanlış konu yazmaktansa kazanım yazılır. */
function soruKonuBul(s, q, seviye) {
  const k = q.kazanimId ? kazanimBul(q.kazanimId) : null, yazi = (q.konu || k?.konu || k?.unite || k?.metin || '').trim(); if (!yazi) return null;
  const metin = k ? String(k.metin || '').trim() : '', kazanim = kazanimCumlesiMi(metin) ? metin : kazanimCumlesiMi(yazi) ? yazi : metin && norm(metin) !== norm(yazi) ? metin : '';
  const elle = k ? kzElle(k) : S.kazanimKonuAd?.[`${norm(soruDers(q))}|${norm(yazi.replace(/^\S*\d\S*\s+/, ''))}`];
  if (elle && elle !== '-') { const t = soruEtutKonusu(s, q, seviye); if (t) return { ad: t.ad, konu: true, kazanim: kazanim || (norm(yazi) === norm(t.ad) ? '' : yazi) }; }
  if (!kazanimCumlesiMi(yazi)) return { ad: konuAdiDuzelt(yazi), konu: true, kazanim };
  const t = elle === '-' ? null : soruEtutKonusu(s, q, seviye);
  // Tablodaki konu listede yoksa da adı yazılır (ör. TYT listesinde "Mantık" konusu yok)
  const tur = sinavTuru(s), kr = elle === '-' ? null : kuralKonusu(tur, soruDers(q), yazi); if (kr) return { ad: kr.ad, konu: true, kazanim: yazi };
  if (t) { const kok = new Set(kelimeKokleri(t.ad)); if (kelimeKokleri(yazi).some(x => kok.has(x))) return { ad: t.ad, konu: true, kazanim: yazi }; }
  return { ad: yazi.replace(/\.$/, ''), konu: false, kazanim: '' };
}
const konuBasariAnahtari = (ders, ad) => norm(ders) + '|' + norm(ad);
// Aynı soru yüzlerce öğrenci için sorulur: sonuç, veri değişene kadar saklanır
const skbOnb = { v: -1, m: new WeakMap() };
function soruKonuBilgisi(s, q, seviye) {
  if (skbOnb.v !== veriSurum) { skbOnb.v = veriSurum; skbOnb.m = new WeakMap(); }
  let m = skbOnb.m.get(q); if (!m) skbOnb.m.set(q, m = new Map());
  const a = String(seviye || ''); if (!m.has(a)) m.set(a, soruKonuBul(s, q, seviye)); return m.get(a);
}

// ---------------------------------------------------------------------------
// ORTAK MENÜ: Öğrenci Analizi (an), Sınıf Analizi (sa) ve Kazanımlar (kb) sayfaları aynı seçimleri kullanır
// ---------------------------------------------------------------------------
const KB_DURUM = [['eksik', 'Başarısız', 'red'], ['orta', 'Geliştirilmeli', 'orange'], ['iyi', 'Başarılı', 'green']];
const KB_SORU = [['D', 'Doğru', 'green', 'Doğru çözülen sorular'], ['Y', 'Yanlış', 'red', 'Yanlış yapılan sorular'], ['B', 'Boş', 'orange', 'Boş bırakılan sorular']];
const KB_SIRA = [['zor', 'Önce başarısı düşük olanlar'], ['kolay', 'Önce başarısı yüksek olanlar'], ['ad', 'Derse ve ada göre'], ['soru', 'Önce çok soru sorulanlar']];
const KB_ILK = 150, KB_KONUSUZ = 'Konusu ve kazanımı girilmemiş';
const kzBirimi = on => filtre[on + 'Birim'] === 'kazanim';
const birimAdi = on => kzBirimi(on) ? 'kazanım' : 'konu';
const soruSecili = (on, d) => filtre[on + 'Soru'].includes(d);
const segYaz = (kap, ad, deger) => $$(`${kap} [data-${ad}]`).forEach(b => { const a = b.getAttribute('data-' + ad) === deger; b.classList.toggle('active', a); b.setAttribute('aria-pressed', a); });
/** Sayfanın ortak seçimlerini (konu/kazanım, durum, doğru/yanlış/boş, işlenme, haftalık) ekrana yazar. */
function ortakMenuCiz(on, yenile) {
  segYaz(`#${on}Birim`, 'birim', filtre[on + 'Birim']);
  const ad = kzBirimi(on) ? 'kazanımlar' : 'konular', ogr = on === 'kb';
  $(`#${on}Durum`).innerHTML = opt('', ogr ? 'Başarılı ve başarısız öğrenciler' : `Başarılı ve başarısız ${ad}`) + KB_DURUM.map(([k, d]) => opt(k, `Yalnız ${k === 'orta' ? 'geliştirilmesi gereken' : trLower(d)} ${ogr ? 'öğrenciler' : ad}`, k === filtre[on + 'Durum'])).join('');
  $(`#${on}Soru`).innerHTML = KB_SORU.map(([k, , , uzun]) => `<label class="tur-tik"><input type="checkbox" data-soru="${k}"${soruSecili(on, k) ? ' checked' : ''}> ${uzun}</label>`).join('');
  islenmeSegGuncelle(on);
  const h = $(`#${on}Hafta`); h.innerHTML = ''; Moduller.cagir('analizAracCiz', h, on, yenile);
}
function ortakMenuBagla(on, yenile) {
  const degis = () => { kbAcik.clear(); kbHepsi = false; const y = scrollY; yenile(); scrollTo(0, y); };
  $(`#${on}Birim`).addEventListener('click', e => { const b = e.target.closest('[data-birim]'); if (b) { filtre[on + 'Birim'] = b.dataset.birim; degis(); } });
  $(`#${on}Durum`).onchange = e => { filtre[on + 'Durum'] = e.target.value; degis(); };
  $(`#${on}Soru`).addEventListener('change', e => {
    const k = e.target.dataset.soru; if (!k) return;
    const l = KB_SORU.map(x => x[0]).filter(x => x === k ? e.target.checked : soruSecili(on, x));
    if (!l.length) { e.target.checked = true; toast('En az bir seçenek işaretli kalmalı.'); return; }
    filtre[on + 'Soru'] = l.join(''); degis();
  });
}
const grupla = (l, f) => { const m = new Map(); l.forEach(x => { const a = f(x); if (!m.has(a)) m.set(a, []); m.get(a).push(x); }); return [...m]; };
const esikYazisi = () => `Başarılı: %${S.ayarlar.esikIyi} ve üstü · Geliştirilmeli: %${S.ayarlar.esikEksik} ile %${S.ayarlar.esikIyi - 1} arası · Başarısız: %${S.ayarlar.esikEksik} altı`;
const durumBasligi = (k, n, on, kime) => { const [, , renk] = KB_DURUM.find(x => x[0] === k), c = kzBirimi(on) ? 'kazanımlar' : 'konular'; return `<h3 class="kb-bas"><span class="chip ${renk}">${n}</span> ${k === 'eksik' ? `${kime} başarısız olduğu ${c}` : k === 'orta' ? `Geliştirilmesi gereken ${c}` : `${kime} başarılı olduğu ${c}`}</h3>`; };
const gorSeg = (ad, secili, l) => `<span class="seg" role="group" aria-label="Görünüm">${l.map(([k, y]) => `<button type="button" data-${ad}="${k}" class="${k === secili ? 'active' : ''}" aria-pressed="${k === secili}">${y}</button>`).join('')}</span>`;
const sinavSecOpt = (deger, sonuclu) => `<optgroup label="Son sınavlara göre">${SINAV_SAYILARI.map(([n, ad]) => opt('son:' + n, ad, deger === 'son:' + n)).join('')}</optgroup>${sonuclu.length ? `<optgroup label="Tek bir sınava göre">${sonuclu.map(s => opt(s.id, `${s.ad} (${tarihTr(s.tarih)})`, s.id === deger)).join('')}</optgroup>` : ''}`;

// ---------------------------------------------------------------------------
// ÖĞRENCİ ANALİZİ: öğrencinin konuları ve soruları
// ---------------------------------------------------------------------------
/** Öğrencinin girdiği bütün sorular: { s, q, d: 'D' | 'Y' | 'B', ders, k: konu bilgisi } */
function ogrenciSorulari(o, sinavlar) {
  const sev = sinifBul(o.sinifId)?.seviye, l = [];
  for (const s of sinavlar) {
    const r = S.sonuclar[s.id]?.[o.id]; if (!r) continue;
    for (const q of s.sorular) {
      const d = r[q.no] || 'D', ders = soruDers(q); if (d === 'X' || !dersSecimUyar(ders, filtre.oaDers)) continue;   // X: bu soruya girmedi
      if (!islenmeFiltresi(soruKonuIslendiMi(s, q), S.ayarlar.anIslenen, S.ayarlar.anIslenmemis)) continue;
      l.push({ s, q, d, ders, k: soruKonuBilgisi(s, q, sev) });
    }
  }
  return l;
}
/** Soruları konuya (ya da kazanıma) toplar; her birinin başarısı bütün sorularından hesaplanır. Konusu girilmemiş sorular dışarıda kalır. */
function ogrenciKonulari(sorular) {
  const kz = kzBirimi('an'), ad = x => (kz ? (x.k.kazanim || x.k.ad).replace(/\.$/, '') : x.k.ad);
  return grupla(sorular.filter(x => x.k), x => konuBasariAnahtari(x.ders, ad(x))).map(([key, l]) => {
    const n = d => l.filter(x => x.d === d).length, basari = Math.round(100 * n('D') / l.length);
    return { key, ders: l[0].ders, ad: ad(l[0]), konu: l[0].k.konu ? l[0].k.ad : '', l, D: n('D'), Y: n('Y'), B: n('B'), basari, durum: konuDurum(basari) };
  }).filter(k => (!filtre.anDurum || k.durum.kod === filtre.anDurum) && k.l.some(x => soruSecili('an', x.d))).sort((a, b) => a.basari - b.basari || cmpTr(a.ders, b.ders) || b.l.length - a.l.length || cmpTr(a.ad, b.ad));
}
const soruDurumu = d => { const [, ad, renk] = KB_SORU.find(x => x[0] === d); return `<span class="chip ${renk}">${ad}</span>`; };
const dybChip = k => KB_SORU.map(([d, ad, renk]) => k[d] ? `<span class="chip ${renk}">${k[d]} ${trLower(ad)}</span>` : '').join(' ');
const soruNolari = (l, sinavAdi) => grupla(l, x => x.s).map(([s, a]) => `${sinavAdi ? esc(s.ad) + ' ' : ''}${KB_SORU.map(([d, ad]) => { const n = a.filter(x => x.d === d && soruSecili('an', d)); return n.length ? `${ad}: <b>${n.map(x => esc(x.q.no)).join(', ')}</b>` : ''; }).filter(Boolean).join(' · ')}`).join('<br>');
function soruTablosu(l, { sinav = false, konu = false } = {}) {
  return `<div class="tablewrap"><table class="cs-tablo"><tr>${sinav ? '<th>Sınav</th>' : ''}<th class="sag">Soru</th>${konu ? '<th>Ders</th>' : ''}<th>${konu ? 'Konu ve kazanım' : 'Kazanım'}</th><th>Sonuç</th></tr>${l.map(x => `<tr>${sinav ? `<td class="small">${esc(x.s.ad)}</td>` : ''}<td class="sag"><b>${esc(x.q.no)}</b></td>${konu ? `<td class="small">${esc(x.ders)}</td>` : ''}<td>${konu ? (x.k ? `${x.k.konu ? `<b>${esc(x.k.ad)}</b>` : `<span class="muted small">Kazanım: </span>${esc(x.k.ad)}`}${x.k.kazanim ? `<div class="kz-meta">Kazanım: ${esc(x.k.kazanim)}</div>` : ''}` : `<span class="muted">${KB_KONUSUZ}</span>`) : x.k.konu ? (x.k.kazanim ? esc(x.k.kazanim) : '<span class="muted">Kazanımı girilmemiş</span>') : esc(x.k.ad)}</td><td>${soruDurumu(x.d)}</td></tr>`).join('')}</table></div>`;
}
/** Başarısız, geliştirilmeli ve başarılı konular; her satır açılınca soruları görünür. */
function ogrenciKonuHtml(konular, tek) {
  return KB_DURUM.map(([kod]) => {
    const l = konular.filter(k => k.durum.kod === kod); if (!l.length) return '';
    return durumBasligi(kod, l.length, 'an', 'Öğrencinin') + l.map(k => `<details class="kb-satir"><summary><span class="kb-ad"><span class="muted small">${esc(k.ders)}</span><b>${esc(k.ad)}</b>${kzBirimi('an') && k.konu && norm(k.konu) !== norm(k.ad) ? `<span class="kz-meta">Konu: ${esc(k.konu)}</span>` : ''}${tek ? `<span class="kz-meta">${soruNolari(k.l)}</span>` : ''}</span><span class="kb-oran">${basariCubugu(k.basari, k.durum.renk)}</span><span class="kb-sayi">${dybChip(k)}</span></summary>
      <div class="kb-ic">${soruTablosu(k.l.filter(x => soruSecili('an', x.d)), { sinav: !tek, konu: false })}<button type="button" class="btn small" data-kb-ders="${esc(k.ders)}" data-kb-ad="${esc(k.ad)}">Bu ${birimAdi('an')}daki bütün öğrenciler</button></div></details>`).join('');
  }).join('') || '<p class="muted">Bu seçime uyan konu yok.</p>';
}
const AN_GOR = () => [['konu', kzBirimi('an') ? 'Kazanımlar' : 'Konular'], ['sinav', 'Sınav sınav'], ['soru', 'Soru soru']];
function ogrenciKonuKarti(o, sinavlar) {
  const t = ogrenciSorulari(o, sinavlar), yok = grupla(t.filter(x => !x.k), x => x.s), gor = filtre.anGor;
  const ic = () => {
    if (gor === 'konu') return ogrenciKonuHtml(ogrenciKonulari(t), sinavlar.length === 1);
    return grupla(t, x => x.s).map(([s, a], i) => {
      const say = { D: 0, Y: 0, B: 0 }; a.forEach(x => say[x.d]++);
      const l = a.filter(x => soruSecili('an', x.d) && (!filtre.anDurum || (x.k && konuDurumuIc(a).get(konuBasariAnahtari(x.ders, x.k.ad)) === filtre.anDurum)));
      return `<details class="kb-satir kb-sinav" ${i < 1 ? 'open' : ''}><summary><span class="kb-ad"><b>${esc(s.ad)}</b><span class="muted small">${tarihTr(s.tarih)}</span></span><span class="kb-sayi">${dybChip(say)}</span></summary><div class="kb-ic">${gor === 'sinav' ? ogrenciKonuHtml(ogrenciKonulari(a), true) : l.length ? soruTablosu(l, { konu: true }) : '<p class="muted">Bu seçime uyan soru yok.</p>'}</div></details>`;
    }).join('');
  };
  return `<div class="card" id="csKart"><h2>Başarılı ve başarısız olduğu ${kzBirimi('an') ? 'kazanımlar' : 'konular'}</h2>
    ${t.length ? `<div class="toolbar">${gorSeg('an-gor', gor, AN_GOR())}${ARTIFACT ? '' : '<button type="button" class="btn small" id="btnCsYazdir">Bu listeyi yazdır</button>'}</div>
    <p class="muted small">${sinavlar.length} sınav, ${t.length} soru. ${esikYazisi()}. Satıra dokununca soruları açılır.${kzBirimi('an') ? '' : ' Konusu tanımlı olmayan sorunun kazanımı yazılır.'}</p>${ic()}
    ${yok.length ? `<p class="small"><span class="chip orange">${yok.reduce((n, x) => n + x[1].length, 0)} sorunun konusu yok</span> ${yok.map(([s]) => esc(s.ad)).join(', ')}: soruların konusu ve kazanımı girilmemiş. Karnesini yeniden yükleyebilir ya da “Sınavlar” sayfasından konu seçebilirsin.</p>` : ''}`
    : '<p class="muted">Seçilen sınav, ders ve konularda soru yok.</p>'}</div>`;
}
/** Bir sınavın sorularından konuların durumu (soru soru görünümde durum seçimi için). */
function konuDurumuIc(a) { if (!a.durumlar) a.durumlar = new Map(grupla(a.filter(x => x.k), x => konuBasariAnahtari(x.ders, x.k.ad)).map(([k, l]) => [k, konuDurum(Math.round(100 * l.filter(x => x.d === 'D').length / l.length)).kod])); return a.durumlar; }
function ogrenciKonuYazdir(o) {
  const sinavlar = S.sinavlar.filter(s => analizSecim.sinavlar.has(s.id)).sort((a, b) => cmpTr(b.tarih, a.tarih)), t = ogrenciSorulari(o, sinavlar);
  const tablo = (a, tek) => KB_DURUM.map(([kod]) => { const l = ogrenciKonulari(a).filter(k => k.durum.kod === kod); return l.length ? `${durumBasligi(kod, l.length, 'an', 'Öğrencinin')}<table><tr><th>Ders</th><th>${kzBirimi('an') ? 'Kazanım' : 'Konu'}</th><th>Başarı</th><th>Sorular</th></tr>${l.map(k => `<tr><td>${esc(k.ders)}</td><td>${esc(k.ad)}</td><td>%${k.basari}</td><td>${soruNolari(k.l, !tek)}</td></tr>`).join('')}</table>` : ''; }).join('');
  const ic = filtre.anGor === 'konu' ? tablo(t, sinavlar.length === 1) : grupla(t, x => x.s).map(([s, a]) => `<h2>${esc(s.ad)} (${tarihTr(s.tarih)})</h2>${filtre.anGor === 'sinav' ? tablo(a, true) : soruTablosu(a.filter(x => soruSecili('an', x.d)), { konu: true })}`).join('');
  yazdir(`<h2>Başarılı ve başarısız olduğu ${kzBirimi('an') ? 'kazanımlar' : 'konular'}</h2><p><b>Öğrenci:</b> ${esc(adSoyad(o))} (${esc(o.no)}) · <b>Sınıf:</b> ${esc(sinifAdi(sinifBul(o.sinifId)))} · <b>Ders:</b> ${esc(dersSecimAdi(filtre.oaDers))}</p>${ic}`, `Konu Başarısı - ${adSoyad(o)} - ${tarihTr(bugun())}`);
}

// ---------------------------------------------------------------------------
// SINIF ANALİZİ ve KAZANIMLAR: konu (kazanım) → öğrenciler
// ---------------------------------------------------------------------------
let kbAcik = new Set(), kbHepsi = false; const kbSon = { kb: null, sa: null };
/** Seçime göre her konunun (kazanımın) öğrencileri ve soruları. */
function konuBasariHesapla(on, sinavlar = sinifAnalizSinavlari(filtre[on + 'Sinav'], filtre[on + 'Sinif'])) {
  const set = sinifSecimCoz(filtre[on + 'Sinif']), kz = kzBirimi(on), m = new Map(), konusuz = [], ogr = new Set(), isl = S.ayarlar[on + 'Islenen'], islMe = S.ayarlar[on + 'Islenmemis'];
  for (const s of sinavlar) {
    const sorular = s.sorular.filter(q => dersSecimUyar(soruDers(q), filtre[on + 'Ders']) && islenmeFiltresi(soruKonuIslendiMi(s, q), isl, islMe)), hazir = new Map();
    for (const [oid, r] of Object.entries(S.sonuclar[s.id] || {})) {
      const o = ogrenciBul(oid), c = o && sinifBul(o.sinifId); if (!o || (set ? !set.has(o.sinifId) : !tipUygun(c))) continue;
      const sev = String(c?.seviye || ''); let h = hazir.get(sev); ogr.add(oid);
      if (!h) hazir.set(sev, h = sorular.map(q => { const b = soruKonuBilgisi(s, q, sev); if (!b) return null; const ders = soruDers(q), ad = kz ? (b.kazanim || b.ad).replace(/\.$/, '') : b.ad; return { no: q.no, ders, ad, b, key: konuBasariAnahtari(ders, ad) }; }).filter(Boolean));
      for (const x of h) {
        const d = r[x.no] || 'D'; if (d === 'X') continue;   // bu soruya girmedi
        let e = m.get(x.key); if (!e) m.set(x.key, e = { key: x.key, ders: x.ders, ad: x.ad, alt: new Set(), sorular: new Map(), ogr: new Map(), siniflar: new Map(), d: 0, n: 0 });
        if (kz ? x.b.konu && x.b.ad !== x.ad : x.b.kazanim) e.alt.add(kz ? x.b.ad : x.b.kazanim);
        let sm = e.sorular.get(s); if (!sm) e.sorular.set(s, sm = new Map()); let z = sm.get(x.no); if (!z) sm.set(x.no, z = { d: 0, n: 0 });
        let y = e.ogr.get(oid); if (!y) e.ogr.set(oid, y = { o, d: 0, y: 0, b: 0 });
        let w = e.siniflar.get(o.sinifId); if (!w) e.siniflar.set(o.sinifId, w = { d: 0, n: 0 });
        if (d === 'Y') y.y++; else if (d === 'B') y.b++; else { y.d++; e.d++; z.d++; w.d++; } e.n++; z.n++; w.n++;
      }
    }
    if (sorular.length && !sorular.some(q => soruKonuBilgisi(s, q, ''))) konusuz.push(s);
  }
  const uyar = x => (x.d && soruSecili(on, 'D')) || (x.y && soruSecili(on, 'Y')) || (x.b && soruSecili(on, 'B'));
  const liste = [...m.values()].map(e => {
    const g = { eksik: [], orta: [], iyi: [] };
    e.ogr.forEach(x => { x.n = x.d + x.y + x.b; x.basari = Math.round(100 * x.d / x.n); if (uyar(x)) g[konuDurum(x.basari).kod].push(x); });
    Object.entries(g).forEach(([k, l]) => l.sort((a, b) => (k === 'iyi' ? b.basari - a.basari : a.basari - b.basari) || b.n - a.n || cmpTr(adSoyad(a.o), adSoyad(b.o))));
    const basari = Math.round(100 * e.d / e.n); return { ...e, g, basari, durum: konuDurum(basari) };
  });
  return { sinavlar, liste, konusuz, ogr };
}
/** Kazanımlar'da "başarısız öğrenciler" öğrencileri, Sınıf Analizi'nde "başarısız konular" sınıfın konularını süzer. */
function konuBasariListesi(on, h) {
  const ara = norm(filtre[on + 'Ara']), dr = filtre[on + 'Durum'], ad = (a, b) => cmpTr(a.ders, b.ders) || cmpTr(a.ad, b.ad), soru = e => [...e.sorular.values()].reduce((t, x) => t + x.size, 0);
  const l = h.liste.filter(e => (!ara || norm(e.ad + e.ders + [...e.alt].join('')).includes(ara)) && (on === 'sa' ? !dr || e.durum.kod === dr : kbGruplar(on).some(([k]) => e.g[k].length)) && Object.values(e.g).some(x => x.length));
  return l.sort({ kolay: (a, b) => b.basari - a.basari || ad(a, b), ad, soru: (a, b) => soru(b) - soru(a) || ad(a, b) }[filtre[on + 'Sira']] || ((a, b) => a.basari - b.basari || ad(a, b)));
}
const kbSorular = e => [...e.sorular].map(([s, n]) => `${s.ad}: ${[...n].sort((a, b) => a[0] - b[0]).map(([no, z]) => `${no}. soru (%${Math.round(100 * z.d / z.n)} doğru)`).join(', ')}`);
const kbGruplar = on => KB_DURUM.filter(([k]) => on === 'sa' || !filtre[on + 'Durum'] || k === filtre[on + 'Durum']);
function kbIcHtml(on, e, yazdirma = false) {
  const sn = [...e.siniflar].map(([id, w]) => ({ c: sinifBul(id), b: Math.round(100 * w.d / w.n) })).filter(x => x.c).sort((a, b) => b.b - a.b || sinifSirala(a.c, b.c));
  return `${[...e.alt].slice(0, 12).map(x => `<div class="kz-meta">${kzBirimi(on) ? 'Konu: ' : 'Kazanım: '}${esc(x)}</div>`).join('')}<div class="kz-meta">${kbSorular(e).map(esc).join('<br>')}</div>
    ${sn.length > 1 ? `<p class="kb-siniflar"><span class="muted small">Sınıfların başarısı:</span> ${sn.map(x => `<span class="chip ${konuDurum(x.b).renk}">${esc(sinifAdi(x.c, true))} %${x.b}</span>`).join(' ')}</p>` : ''}
    <div class="kb-gruplar">${kbGruplar(on).map(([k, ad, renk]) => `<div><div><span class="chip ${renk}">${ad}: ${e.g[k].length} öğrenci</span></div>${e.g[k].length ? `<ol>${e.g[k].map(x => `<li>${yazdirma ? esc(adSoyad(x.o)) : `<a href="#" class="ogr-link" data-ogr-analiz="${x.o.id}">${esc(adSoyad(x.o))}</a>`} <span class="muted small">${esc(sinifAdi(sinifBul(x.o.sinifId), true))} · %${x.basari} · ${[[x.d, 'doğru'], [x.y, 'yanlış'], [x.b, 'boş']].filter(z => z[0]).map(z => z.join(' ')).join(', ')}</span></li>`).join('')}</ol>` : '<p class="muted small">Öğrenci yok.</p>'}</div>`).join('')}</div>
    ${yazdirma || ARTIFACT ? '' : `<button type="button" class="btn small" data-kb-yazdir="${esc(e.key)}">Bu listeyi yazdır</button>`}`;
}
function kbSatir(on, e, on2 = '') {
  const a = on2 + e.key, acik = kbAcik.has(a);
  return `<details class="kb-satir" data-kb-key="${esc(a)}"${acik ? ' open' : ''}><summary><span class="kb-ad"><span class="muted small">${esc(e.ders)}</span><b>${esc(e.ad)}</b></span><span class="kb-oran">${basariCubugu(e.basari, e.durum.renk)}</span><span class="kb-sayi">${kbGruplar(on).map(([k, ad, renk]) => `<span class="chip ${renk}">${e.g[k].length} ${trLower(ad)}</span>`).join(' ')}</span></summary><div class="kb-ic">${acik ? kbIcHtml(on, e) : ''}</div></details>`;
}
/** Sınıfın konuları: başarısız, geliştirilmeli, başarılı olarak ayrı başlıklarda. */
function sinifKonuHtml(l, on2 = '') {
  return KB_DURUM.map(([kod]) => { const a = l.filter(e => e.durum.kod === kod); return a.length ? durumBasligi(kod, a.length, 'sa', filtre.saSinif ? 'Sınıfın' : 'Sınıfların') + a.map(e => kbSatir('sa', e, on2)).join('') : ''; }).join('') || '<p class="muted">Bu seçime uyan konu yok.</p>';
}
const konusuzHtml = h => h.konusuz.length ? `<details class="small"><summary><span class="chip orange">${h.konusuz.length} sınav listede yok</span> sorularının konusu girilmemiş</summary><p>${h.konusuz.map(s => esc(s.ad)).join(', ')}</p></details>` : '';

function cizSinifAnaliz() {
  const sonuclu = S.sinavlar.filter(s => turUygun(s) && Object.keys(S.sonuclar[s.id] || {}).length).sort((a, b) => cmpTr(b.tarih, a.tarih));
  if (!/^son:\d+$/.test(filtre.saSinav || '') && !sonuclu.some(s => s.id === filtre.saSinav)) filtre.saSinav = 'son:' + analizSinavSayisi();
  $('#saSinav').innerHTML = sinavSecOpt(filtre.saSinav, sonuclu);
  const secSinavlar = sinifAnalizSinavlari(filtre.saSinav, ''), m = /^son:/.test(filtre.saSinav) ? sonuclu : secSinavlar;   // "son N sınav" seçilen sınıfa göre değişir: girmiş bütün sınıflar listelenir
  const giren = [...new Set(m.flatMap(s => Object.keys(S.sonuclar[s.id] || {})).map(id => ogrenciBul(id)?.sinifId).filter(Boolean))].map(sinifBul).filter(tipUygun).sort(sinifSirala);
  if (filtre.saSinif && (filtre.saSinif.startsWith('g:') ? !grupBul(filtre.saSinif.slice(2)) : !giren.some(c => c.id === filtre.saSinif))) filtre.saSinif = '';
  $('#saSinif').innerHTML = opt('', 'Bütün sınıflar') + sinifSecOptlar(giren, filtre.saSinif, { adFn: c => sinifAdi(c) });
  const dersler = [...new Set(sinifAnalizSinavlari().flatMap(s => s.sorular.map(soruDers)))]; if (!dersSecimGecerli(filtre.saDers, dersler)) filtre.saDers = '';
  $('#saDers').innerHTML = dersSecimOpt(dersler, filtre.saDers); ortakMenuCiz('sa', cizSinifAnaliz);
  const h = kbSon.sa = konuBasariHesapla('sa'), alan = $('#sinifAnalizAlan');
  if (!h.ogr.size) { alan.innerHTML = `<div class="card"><p class="muted">${sonuclu.length ? 'Seçili sınavlarda bu sınıfın sonucu yok.' : 'Önce bir sınav oluşturup sonuç girin.'}</p></div>`; return; }
  const ad = filtre.saSinif ? $('#saSinif').selectedOptions[0].text : 'Bütün sınıflar', l = konuBasariListesi('sa', h);
  alan.innerHTML = `<div class="card"><h2>${esc(ad)}: başarılı ve başarısız ${kzBirimi('sa') ? 'kazanımlar' : 'konular'}</h2>
    <div class="toolbar">${gorSeg('sa-gor', filtre.saGor, [['konu', kzBirimi('sa') ? 'Kazanımlar' : 'Konular'], ['sinav', 'Sınav sınav']])}<button type="button" class="btn small" id="btnSinifExcel">Excel'e aktar</button></div>
    <p class="muted small">${h.sinavlar.length} sınav, ${h.ogr.size} öğrenci, ${l.length} ${birimAdi('sa')}. ${esikYazisi()}. Satıra dokununca öğrencileri açılır.</p>${konusuzHtml(h)}
    ${filtre.saGor === 'sinav' ? h.sinavlar.map(s => `<details class="kb-satir kb-sinav" data-sa-sinav="${s.id}"${kbAcik.has('s:' + s.id) ? ' open' : ''}><summary><span class="kb-ad"><b>${esc(s.ad)}</b><span class="muted small">${tarihTr(s.tarih)}</span></span></summary><div class="kb-ic">${kbAcik.has('s:' + s.id) ? sinifSinavHtml(s) : ''}</div></details>`).join('') : sinifKonuHtml(l)}</div>`;
}
const saSinavSon = new Map();
function sinifSinavHtml(s) { const h = konuBasariHesapla('sa', [s]); saSinavSon.set(s.id, h); return h.konusuz.length ? `<p class="muted">${KB_KONUSUZ}.</p>` : sinifKonuHtml(konuBasariListesi('sa', h), s.id + '~'); }

/** Seçim yapılmadıysa: sonuç girilmişse öğrenci başarısı, girilmemişse kazanım listesi. */
const kzGorunum = () => filtre.kzGor || (Object.keys(S.sonuclar).length ? 'basari' : 'liste');
function cizKonuBasari() {
  const basari = kzGorunum() === 'basari'; $('#kzListeAlan').hidden = basari; $('#kbAlan').hidden = !basari; segYaz('#kzGor', 'kz-gor', kzGorunum());
  if (!basari) return;
  const sonuclu = S.sinavlar.filter(s => turUygun(s) && Object.keys(S.sonuclar[s.id] || {}).length).sort((a, b) => cmpTr(b.tarih, a.tarih));
  if (!/^son:\d+$/.test(filtre.kbSinav || '') && !sonuclu.some(s => s.id === filtre.kbSinav)) filtre.kbSinav = 'son:0';
  $('#kbSinav').innerHTML = sinavSecOpt(filtre.kbSinav, sonuclu);
  const siniflar = S.siniflar.filter(tipUygun).sort(sinifSirala);
  if (filtre.kbSinif && (filtre.kbSinif.startsWith('g:') ? !grupBul(filtre.kbSinif.slice(2)) : !siniflar.some(c => c.id === filtre.kbSinif))) filtre.kbSinif = '';
  $('#kbSinif').innerHTML = opt('', 'Bütün sınıflar') + sinifSecOptlar(siniflar, filtre.kbSinif, { adFn: c => sinifAdi(c) });
  const dersler = [...new Set(sinifAnalizSinavlari(filtre.kbSinav, filtre.kbSinif).flatMap(s => s.sorular.map(soruDers)))]; if (!dersSecimGecerli(filtre.kbDers, dersler)) filtre.kbDers = '';
  $('#kbDers').innerHTML = dersSecimOpt(dersler, filtre.kbDers); if ($('#kbAra').value !== filtre.kbAra) $('#kbAra').value = filtre.kbAra;
  $('#kbSira').innerHTML = KB_SIRA.map(([k, ad]) => opt(k, ad, k === filtre.kbSira)).join(''); ortakMenuCiz('kb', cizKonuBasari);
  kbSon.kb = konuBasariHesapla('kb'); cizKonuBasariListe();
}
function cizKonuBasariListe() {
  const h = kbSon.kb, l = konuBasariListesi('kb', h), birim = birimAdi('kb'), gor = kbHepsi ? l : l.slice(0, KB_ILK);
  $('#kbListe').innerHTML = `<p class="muted small">${h.sinavlar.length} sınav, ${h.ogr.size} öğrenci, ${l.length} ${birim}. ${esikYazisi()}. Satıra dokununca öğrencileri açılır.</p>${konusuzHtml(h)}
    ${gor.map(e => kbSatir('kb', e)).join('') || `<p class="muted">Bu seçime uyan ${birim} yok. Sınav, sınıf ya da ders seçimini değiştir.</p>`}
    ${l.length > gor.length ? `<button type="button" class="btn" id="kbHepsi">Kalan ${l.length - gor.length} ${birim} de gösterilsin</button>` : ''}`;
}
/** Öğrencinin konusundan: o konudaki bütün öğrencileri açar. */
function konuBasariAc(ders, ad) {
  Object.assign(filtre, { kzGor: 'basari', kbBirim: filtre.anBirim, kbDers: ders, kbAra: '', kbDurum: '', kbSoru: 'DYB', kbSinif: '', kbSinav: 'son:0', kbSira: 'zor' }); S.ayarlar.kbIslenen = S.ayarlar.kbIslenmemis = true;
  const key = konuBasariAnahtari(ders, ad); kbAcik = new Set([key]); kbHepsi = true; sekmeAc('kazanim');
  const d = [...$$('#kbListe .kb-satir')].find(x => x.dataset.kbKey === key); if (d) d.scrollIntoView({ block: 'center' });
}
function konuBasariExcel(on) {
  const h = kbSon[on], l = h ? konuBasariListesi(on, h) : [], kz = kzBirimi(on), bir = kz ? 'Kazanım' : 'Konu'; if (!l.length) { toast('Aktarılacak satır yok.'); return; }
  const secAd = $(`#${on}Sinif`).selectedOptions[0].text, secim = `Sınıf: ${secAd} · Sınav: ${$(`#${on}Sinav`).selectedOptions[0].text} · Ders: ${dersSecimAdi(filtre[on + 'Ders'])}`, adlar = a => a.map(x => `${adSoyad(x.o)} (%${x.basari})`).join(', '), gr = kbGruplar(on);
  renkliExcelIndir([
    { ad: kz ? 'Kazanımlar' : 'Konular', baslik: kz ? 'KAZANIMA GÖRE ÖĞRENCİ BAŞARISI' : 'KONUYA GÖRE ÖĞRENCİ BAŞARISI', aciklama: [secim], basliklar: ['Ders', bir, 'Başarı %', 'Durum', ...gr.flatMap(([, ad]) => [`${ad} sayısı`, `${ad} öğrenciler`]), 'Sorular'], satirlar: l.map(e => [e.ders, e.ad, String(e.basari), KB_DURUM.find(x => x[0] === e.durum.kod)[1], ...gr.flatMap(([k]) => [String(e.g[k].length), adlar(e.g[k])]), kbSorular(e).join(' | ')]), genislik: [18, 40, 9, 14, ...gr.flatMap(() => [10, 50]), 40] },
    { ad: 'Öğrenciler', baslik: 'ÖĞRENCİ ÖĞRENCİ LİSTE', aciklama: [secim], basliklar: ['Ders', bir, 'Öğrenci', 'Sınıf', 'No', 'Soru', 'Doğru', 'Yanlış', 'Boş', 'Başarı %', 'Durum'], satirlar: l.flatMap(e => gr.flatMap(([k, ad]) => e.g[k].map(x => [e.ders, e.ad, adSoyad(x.o), sinifAdi(sinifBul(x.o.sinifId), true), x.o.no || '', String(x.n), String(x.d), String(x.y), String(x.b), String(x.basari), ad]))), genislik: [18, 40, 26, 14, 8, 7, 7, 7, 7, 9, 14] },
  ], `${on === 'sa' ? 'Sinif' : 'Ogrenci'}_${kz ? 'Kazanim' : 'Konu'}_Basarisi${filtre[on + 'Sinif'] ? '_' + dosyaAdi(secAd) : ''}_${bugun()}.xlsx`);
}
function konuBasariOlaylari() {
  const sec = (id, ad) => { $(id).onchange = e => { filtre[ad] = e.target.value; kbHepsi = false; kbAcik.clear(); cizKonuBasari(); }; };
  sec('#kbSinav', 'kbSinav'); sec('#kbSinif', 'kbSinif'); sec('#kbDers', 'kbDers'); sec('#kbSira', 'kbSira');
  ortakMenuBagla('an', cizAnaliz); ortakMenuBagla('sa', cizSinifAnaliz); ortakMenuBagla('kb', cizKonuBasari); islenmeSegBagla('kb', cizKonuBasari);
  let z = 0; $('#kbAra').oninput = e => { filtre.kbAra = e.target.value; clearTimeout(z); z = setTimeout(cizKonuBasariListe, 150); };
  $('#kzGor').addEventListener('click', e => { const b = e.target.closest('[data-kz-gor]'); if (b) { filtre.kzGor = b.dataset.kzGor; cizKazanim(); } });
  $('#btnKbExcel').onclick = () => konuBasariExcel('kb');
  const bagla = (on, kutu) => {
    const bul = a => { const [sid, k] = a.includes('~') ? a.split('~') : ['', a]; return (sid ? saSinavSon.get(sid) : kbSon[on])?.liste.find(e => e.key === k); };
    kutu.addEventListener('toggle', e => {
      const d = e.target, sid = d.dataset?.saSinav, a = sid ? 's:' + sid : d.dataset?.kbKey; if (!a) return;
      if (!d.open) { kbAcik.delete(a); return; } kbAcik.add(a); const ic = d.querySelector('.kb-ic'); if (ic.firstChild) return;
      if (sid) ic.innerHTML = sinifSinavHtml(sinavBul(sid)); else { const x = bul(a); if (x) ic.innerHTML = kbIcHtml(on, x); }
    }, true);
    kutu.addEventListener('click', e => {
      const g = e.target.closest('[data-sa-gor]'), y = e.target.closest('[data-kb-yazdir]');
      if (e.target.id === 'kbHepsi') { kbHepsi = true; cizKonuBasariListe(); } else if (e.target.id === 'btnSinifExcel') konuBasariExcel('sa');
      else if (g) { filtre.saGor = g.dataset.saGor; if (kbSon.sa?.sinavlar.length) kbAcik.add('s:' + kbSon.sa.sinavlar[0].id); cizSinifAnaliz(); }
      else if (y) { const x = bul(y.closest('.kb-satir').dataset.kbKey); if (x) yazdir(`<h2>${esc(x.ders)} · ${esc(x.ad)}</h2><p>${esc($(`#${on}Sinif`).selectedOptions[0].text)} · ${esc($(`#${on}Sinav`).selectedOptions[0].text)} · genel başarı %${x.basari}</p>${kbIcHtml(on, x, true)}`, `${x.ders} ${x.ad} - Öğrenci Başarısı - ${tarihTr(bugun())}`); }
    });
  };
  bagla('kb', $('#kbListe')); bagla('sa', $('#sinifAnalizAlan'));
  $('#analizAlan').addEventListener('click', e => {
    const g = e.target.closest('[data-an-gor]'), k = e.target.closest('[data-kb-ad]');
    if (g) { filtre.anGor = g.dataset.anGor; const y = scrollY; cizAnaliz(); scrollTo(0, y); } else if (k) konuBasariAc(k.dataset.kbDers, k.dataset.kbAd); else if (e.target.id === 'btnCsYazdir') ogrenciKonuYazdir(ogrenciBul(filtre.anOgrenci));
  });
}
