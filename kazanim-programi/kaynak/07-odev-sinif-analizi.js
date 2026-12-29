/* Kritik Kazanım Takip · Öğrenci analizi, ödev planı ve sınıf analizi
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// ANALİZ VE ÖDEV PLANI
// ---------------------------------------------------------------------------
const KONU_YOK = 'Konu belirtilmemiş';
function soruDers(q) { return (q.ders || kazanimBul(q.kazanimId)?.ders || 'Ders yok').trim(); }
// --- Sözel / sayısal ayrımı ---
// Sayısal: Matematik, Geometri, Fen Bilimleri, Fizik, Kimya, Biyoloji. Geri kalanlar sözel
// (LGS: Türkçe, İnkılap, Din, İngilizce; YKS: Türkçe, Edebiyat, Tarih, Coğrafya, Felsefe, Din…).
// Ders seçimi değeri: '' (hepsi), '@sozel', '@sayisal' ya da dersin adı.
const SAYISAL_RE = /matemat|geometri|fenbilim|^fen$|fizik|kimya|biyoloji/;
const dersAlani = d => SAYISAL_RE.test(norm(d)) ? 'sayisal' : 'sozel';
function dersSecimUyar(d, sec) {
  if (!sec) return true;
  if (sec === '@sayisal' || sec === '@sozel') return dersAlani(d) === sec.slice(1);
  return norm(d) === norm(sec);
}
const dersSecimGecerli = (sec, dersler) => !sec || sec === '@sozel' || sec === '@sayisal' || dersler.some(d => norm(d) === norm(sec));
const dersSecimAdi = sec => sec === '@sozel' ? 'Sözel dersler' : sec === '@sayisal' ? 'Sayısal dersler' : sec || 'Bütün dersler';
function dersSecimOpt(dersler, sec, tumAd = 'Bütün dersler') {
  const l = [...new Set(dersler.filter(Boolean))].sort(cmpTr);
  const grup = a => l.filter(d => dersAlani(d) === a);
  return opt('', tumAd)
    + `<optgroup label="Sözel / sayısal">${opt('@sozel', 'Sözel dersler', sec === '@sozel')}${opt('@sayisal', 'Sayısal dersler', sec === '@sayisal')}</optgroup>`
    + (grup('sozel').length ? `<optgroup label="Sözel">${grup('sozel').map(d => opt(d, d, d === sec)).join('')}</optgroup>` : '')
    + (grup('sayisal').length ? `<optgroup label="Sayısal">${grup('sayisal').map(d => opt(d, d, d === sec)).join('')}</optgroup>` : '');
}
function soruKonu(q) {
  const k = kazanimBul(q.kazanimId);
  return (q.konu || k?.konu || k?.unite || '').trim() || KONU_YOK;
}
const konuAnahtar = (ders, konu) => ders + '|' + konu;
/** Başarı yüzdesine göre durum ve önerilen soru sayısı. */
// GÖREV KUTUSU: her başarı düzeyi için hangi görevler verilir (öneri, ödev ve çalışma planı buna göre yazılır)
const GOREV_TURLERI = [
  ['konu', 'Konu tekrarı', 'Konu anlatımını okuyup kısa özet çıkarır.'],
  ['soru', 'Soru çözme', 'Ayarlardaki sayı kadar soru çözer.'],
  ['yanlis', 'Yanlışları tekrar çözme', 'Sınavda yanlış ve boş bıraktığı soruları yeniden çözer.'],
  ['tekrar', 'Tekrar testi', 'Birkaç gün sonra kısa bir tekrar testi çözer.'],
];
const GOREV_DUZEYLERI = [['eksik', 'Eksik'], ['orta', 'Geliştirilmeli'], ['iyi', 'İyi'], ['kazanim', 'Kazanım planı']];
const VARSAYILAN_GOREVLER = {
  eksik: { konu: true, soru: true, yanlis: true, tekrar: true },
  orta: { konu: false, soru: true, yanlis: true, tekrar: true },
  iyi: { konu: false, soru: true, yanlis: true, tekrar: false },
  kazanim: { konu: true, soru: true, yanlis: true, tekrar: true },
  genel: true,
};
/** Görev kutusundaki seçimler (kaydedilmiş olanlar, eksikler varsayılandan). */
function gorevAyar() {
  const k = S.ayarlar.gorevler || {};
  const g = { genel: k.genel !== undefined ? !!k.genel : VARSAYILAN_GOREVLER.genel };
  GOREV_DUZEYLERI.forEach(([d]) => { g[d] = { ...VARSAYILAN_GOREVLER[d], ...(k[d] || {}) }; });
  return g;
}
/** "Ne yapmalı?" yazısı: görev kutusunda seçili görevlerden oluşur. */
function oneriMetni(kod, soru) {
  const g = gorevAyar()[kod];
  const p = [];
  if (g.konu) p.push('Konu tekrarı yap');
  if (g.soru && soru) p.push(`${p.length ? 'ardından ' : ''}${soru} soru çöz`);
  if (g.yanlis) p.push('sınavdaki yanlış ve boşlarını tekrar çöz');
  if (g.tekrar) p.push('3 gün sonra tekrar testi yap');
  if (!p.length) return 'Görev kutusunda bu düzey için görev seçilmedi.';
  const m = p.join(', ');
  return m.charAt(0).toLocaleUpperCase('tr-TR') + m.slice(1) + '.';
}
function konuDurum(basari) {
  const a = S.ayarlar, g = gorevAyar();
  if (basari < a.esikEksik) return { kod: 'eksik', ad: 'Eksik', renk: 'red', soru: g.eksik.soru ? a.soruEksik : 0, oneri: oneriMetni('eksik', a.soruEksik) };
  if (basari < a.esikIyi) return { kod: 'orta', ad: 'Geliştirilmeli', renk: 'orange', soru: g.orta.soru ? a.soruOrta : 0, oneri: oneriMetni('orta', a.soruOrta) };
  return { kod: 'iyi', ad: 'İyi', renk: 'green', soru: 0, oneri: 'Bu konuda iyi; ara sıra tekrar yeterli.' };
}
/** Görev kutusu tablosu: satırlarda görevler, sütunlarda başarı düzeyleri. onek: kutuların kimlik ön eki. */
function gorevKutusuHtml(duzeyler, g, onek) {
  const ad = Object.fromEntries(GOREV_DUZEYLERI);
  return `<fieldset class="gorev-kutusu"><legend>Görev kutusu</legend>
    <p class="muted small">Tik koyduğun görevler verilir, tikini kaldırdıkların verilmez.</p>
    <div class="tablewrap"><table class="gorev-tablo">
      <tr><th>Görev</th>${duzeyler.map(d => `<th class="orta-hiza">${esc(ad[d])}</th>`).join('')}</tr>
      ${GOREV_TURLERI.map(([t, baslik, aciklama]) => `<tr><td><b>${esc(baslik)}</b><div class="kz-meta">${esc(aciklama)}</div></td>
        ${duzeyler.map(d => `<td class="orta-hiza"><input type="checkbox" data-${onek}="${d}:${t}" ${g[d][t] ? 'checked' : ''} aria-label="${esc(ad[d])}: ${esc(baslik)}"></td>`).join('')}</tr>`).join('')}
    </table></div>
    <label class="cb"><input type="checkbox" data-${onek}="genel" ${g.genel ? 'checked' : ''}> Planın son günü genel tekrar</label>
  </fieldset>`;
}
/** Kutudaki tikleri okur. */
function gorevKutusuOku(alan, onek) {
  const g = gorevAyar();
  alan.querySelectorAll(`[data-${onek}]`).forEach(x => {
    const v = x.getAttribute('data-' + onek);
    if (v === 'genel') g.genel = x.checked;
    else { const [d, t] = v.split(':'); g[d][t] = x.checked; }
  });
  return g;
}
/** Öğrencinin seçili sınavlardaki konu bazlı sonucu. */
function konuAnalizi(ogrId, sinavIdler) {
  const harita = new Map();
  for (const sid of sinavIdler) {
    const s = sinavBul(sid);
    const r = S.sonuclar[sid]?.[ogrId];
    if (!s || !r) continue;
    for (const q of s.sorular) {
      const ders = soruDers(q), konu = soruKonu(q), key = konuAnahtar(ders, konu);
      if (!harita.has(key)) harita.set(key, { key, ders, konu, toplam: 0, d: 0, y: 0, b: 0, sorular: [] });
      const e = harita.get(key);
      const durum = r[q.no] || 'D';
      if (durum === 'X') continue;   // bu soruya girmedi (seçmeli)
      e.toplam++;
      if (durum === 'Y') e.y++; else if (durum === 'B') e.b++; else e.d++;
      if (durum !== 'D') e.sorular.push(`${s.ad} #${q.no}`);
    }
  }
  const liste = [...harita.values()].map(e => {
    const basari = Math.round(100 * e.d / Math.max(1, e.toplam));
    return { ...e, basari, durum: konuDurum(basari) };
  });
  liste.sort((a, b) => cmpTr(a.ders, b.ders) || a.basari - b.basari || cmpTr(a.konu, b.konu));
  return liste;
}
function basariCubugu(yuzde, renk) {
  return `<span class="bar" title="%${yuzde}"><span class="bar-dolu ${renk}" style="width:${Math.max(2, yuzde)}%"></span></span><span class="bar-yazi">%${yuzde}</span>`;
}

/** Öğrencinin çözemediği sorulardan kazanım listesi. */
function eksikKazanimlar(ogrId, sinavIdler) {
  const harita = new Map();
  const kazanimsiz = [];
  for (const sid of sinavIdler) {
    const s = sinavBul(sid);
    const r = S.sonuclar[sid]?.[ogrId];
    if (!s || !r) continue;
    for (const q of s.sorular) {
      const durum = r[q.no];
      if (durum !== 'Y' && durum !== 'B') continue;
      if (!q.kazanimId || !kazanimBul(q.kazanimId)) { kazanimsiz.push({ sinav: s, q, durum }); continue; }
      const k = kazanimBul(q.kazanimId);
      if (!harita.has(k.id)) harita.set(k.id, { k, yanlis: 0, bos: 0, sorular: [] });
      const e = harita.get(k.id);
      if (durum === 'Y') e.yanlis++; else e.bos++;
      e.sorular.push({ sinav: s.ad, no: q.no, durum });
    }
  }
  const liste = [...harita.values()].sort((a, b) => (b.yanlis + b.bos) - (a.yanlis + a.bos) || cmpTr(a.k.ders, b.k.ders) || cmpTr(a.k.kod, b.k.kod));
  return { liste, kazanimsiz };
}
const analizSecim = { sinavlar: null, kazanimlar: null, konular: null, ogrId: null, elle: false };
// Analizde kaç sınavın baz alınacağı: son 1 / 3 / 5 / 10 sınav ya da bütün sınavlar (0). Seçim kaydedilir.
const SINAV_SAYILARI = [[0, 'Tüm sınavlar'], [1, 'Son sınav'], ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [n, `Son ${n} sınav`])];
const analizSinavSayisi = () => SINAV_SAYILARI.some(([n]) => n === S.ayarlar.analizSinavSayisi) ? S.ayarlar.analizSinavSayisi : 1;
const sonSinavlar = (liste, n) => (n ? liste.slice(0, n) : liste.slice());   // liste: yeniden eskiye sıralı
const analizHepsi = grup => `<div class="toolbar secim-tb"><button type="button" class="btn small" data-an-hepsi="${grup}" data-deger="1">Hepsini seç</button>`
  + `<button type="button" class="btn small" data-an-hepsi="${grup}" data-deger="0">⬜ Hepsini boşalt</button></div>`;

// Ders başlığındaki tik: dersin bütün konularını / kazanımlarını işaretler ya da boşaltır
const anDersBaslik = (grup, ders, bilgi) => `<div class="group-title an-ders-bas">
  <label class="an-ders-tik" title="Bu dersin hepsini işaretle / boşalt"><input type="checkbox" data-an-ders="${grup}" aria-label="${esc(ders)}: hepsini işaretle veya boşalt"> ${esc(ders)}</label>
  <span>· ${bilgi}</span>
  <button type="button" class="btn small" data-an-ders-btn="1">Hepsini seç</button><button type="button" class="btn small" data-an-ders-btn="0">⬜ Boşalt</button></div>`;
function anDersTikleri(kok = $('#analizAlan')) {
  kok.querySelectorAll('.an-ders').forEach(d => {
    const l = [...d.querySelectorAll('[data-an-konu], [data-an-kz]')], tik = d.querySelector('[data-an-ders]');
    if (!tik) return;
    const n = l.filter(x => x.checked).length;
    tik.checked = l.length > 0 && n === l.length; tik.indeterminate = n > 0 && n < l.length;
  });
}
function anDersAyarla(d, deger) {
  d.querySelectorAll('[data-an-konu], [data-an-kz]').forEach(x => {
    x.checked = deger;
    const set = x.dataset.anKonu ? analizSecim.konular : analizSecim.kazanimlar, id = x.dataset.anKonu || x.dataset.anKz;
    if (set) deger ? set.add(id) : set.delete(id);
  });
  anDersTikleri();
}

function cizAnaliz() {
  const siniflar = S.siniflar.filter(tipUygun).sort(sinifSirala);
  const gan = !!filtre.anSinif && filtre.anSinif.startsWith('g:');
  if (gan ? !grupBul(filtre.anSinif.slice(2)) : !siniflar.some(c => c.id === filtre.anSinif)) filtre.anSinif = siniflar[0]?.id || '';
  $('#anSinif').innerHTML = (siniflar.length ? sinifSecOptlar(siniflar, filtre.anSinif, { adFn: c => sinifAdi(c) }) : '') || opt('', 'Sınıf yok');
  const ogr = secimOgrencileri(filtre.anSinif);
  if (!ogr.some(o => o.id === filtre.anOgrenci)) filtre.anOgrenci = ogr[0]?.id || '';
  $('#anOgrenci').innerHTML = ogr.map(o => opt(o.id, `${o.no ? o.no + ' – ' : ''}${adSoyad(o)}`, o.id === filtre.anOgrenci)).join('') || opt('', 'Öğrenci yok');
  const o = ogrenciBul(filtre.anOgrenci);
  cizHaftalik(o);   // haftalık program bölümü (en başta)
  if (!o) { $('#analizAlan').innerHTML = '<p class="muted">Bir öğrenci seçin.</p>'; return; }

  const girilmis = S.sinavlar.filter(s => S.sonuclar[s.id]?.[o.id] && turUygun(s)).sort((a, b) => cmpTr(b.tarih, a.tarih));
  if (analizSecim.ogrId !== o.id) { analizSecim.ogrId = o.id; analizSecim.sinavlar = null; analizSecim.kazanimlar = null; analizSecim.konular = null; analizSecim.elle = false; }
  if (!analizSecim.sinavlar) { analizSecim.sinavlar = new Set(sonSinavlar(girilmis, analizSinavSayisi()).map(s => s.id)); analizSecim.elle = false; }
  const sn = analizSinavSayisi(), secSay = girilmis.filter(s => analizSecim.sinavlar.has(s.id)).length;
  // Ders seçimi: bütün dersler / sözel / sayısal / tek ders
  const oaDersler = [...new Set(girilmis.flatMap(s => s.sorular.map(soruDers)))];
  if (!dersSecimGecerli(filtre.oaDers, oaDersler)) filtre.oaDers = '';
  $('#oaDers').innerHTML = dersSecimOpt(oaDersler, filtre.oaDers);
  islenmeSegGuncelle('an');
  const eksikHepsi = eksikKazanimlar(o.id, [...analizSecim.sinavlar]);
  const liste = eksikHepsi.liste.filter(e => dersSecimUyar(e.k.ders, filtre.oaDers)), kazanimsiz = eksikHepsi.kazanimsiz;
  if (!analizSecim.kazanimlar) analizSecim.kazanimlar = new Set(liste.map(e => e.k.id));
  const konular = konuAnalizi(o.id, [...analizSecim.sinavlar]).filter(k => dersSecimUyar(k.ders, filtre.oaDers))
    .filter(k => islenmeFiltresi(konuAdiIslendiMi(k.ders, k.konu), S.ayarlar.anIslenen, S.ayarlar.anIslenmemis));
  if (!analizSecim.konular) analizSecim.konular = new Set(konular.filter(k => k.durum.kod !== 'iyi').map(k => k.key));
  const sayac = { eksik: 0, orta: 0, iyi: 0 };
  konular.forEach(k => { sayac[k.durum.kod]++; });
  const onerilen = konular.filter(k => k.durum.kod !== 'iyi').sort((a, b) => a.basari - b.basari || cmpTr(a.ders, b.ders));
  const toplamOneri = onerilen.reduce((t, k) => t + k.durum.soru, 0);
  const konuDers = {};
  konular.forEach(k => { (konuDers[k.ders] = konuDers[k.ders] || []).push(k); });

  const planlar = S.planlar.filter(p => p.ogrenciId === o.id).sort((a, b) => cmpTr(b.olusturma, a.olusturma));
  const dersGrup = {};
  liste.forEach(e => { (dersGrup[e.k.ders] = dersGrup[e.k.ders] || []).push(e); });

  $('#analizAlan').innerHTML = `
  <div class="card">
    <h2>${esc(adSoyad(o))} <span class="muted small">${esc(o.no)} · ${esc(sinifAdi(sinifBul(o.sinifId)))}</span></h2>
    <h3>Sınavlar</h3>
    ${girilmis.length ? `<div class="sinav-sayi">
      <label for="anSinavSayi">Analizi şu sınavlara göre yap:</label>
      <select id="anSinavSayi">${opt('elle', 'Elle seçtiğim sınavlar', analizSecim.elle)}${SINAV_SAYILARI.map(([n, ad]) => opt(n, ad, !analizSecim.elle && n === sn)).join('')}</select>
      <span class="muted small">Öğrencinin ${girilmis.length} sınavı var; ${secSay} sınava göre rapor hazırlanıyor.${!analizSecim.elle && sn > girilmis.length ? ' (Daha az sınavı olduğu için hepsi alındı.)' : ''}${analizSecim.elle ? ' Aşağıdan istediğin sınavları işaretle.' : ''}</span>
    </div>` : ''}
    ${girilmis.length > 1 ? analizHepsi('sinav') : ''}
    ${girilmis.length ? girilmis.map(s => {
      const r = S.sonuclar[s.id][o.id];
      const y = Object.values(r).filter(v => v === 'Y').length, b = Object.values(r).filter(v => v === 'B').length, x = Object.values(r).filter(v => v === 'X').length;
      return `<label class="kz-row" style="border:0;padding:4px"><input type="checkbox" data-an-sinav="${s.id}" ${analizSecim.sinavlar.has(s.id) ? 'checked' : ''}>
        <span>${esc(s.ad)} <span class="muted small">${tarihTr(s.tarih)}</span>
        <span class="chip green">${s.sorular.length - y - b - x} D</span> <span class="chip red">${y} Y</span> <span class="chip orange">${b} B</span></span></label>`;
    }).join('') : '<p class="muted">Bu öğrenci için girilmiş sınav sonucu yok. “Sonuç Girişi” sekmesinden girin.</p>'}
  </div>

  ${yksOgrenciKart(o, girilmis.filter(s => analizSecim.sinavlar.has(s.id)))}
  ${konular.length ? `<div class="card">
    <h2>Soru çözme önerisi</h2>
    <p class="muted small">Seçili ${analizSecim.sinavlar.size > 1 ? 'sınavlardaki' : 'sınavdaki'} sonuçlara göre ${esc(o.ad)} şu konulardan soru çözmeli (en zayıf konu en üstte):</p>
    ${onerilen.length ? `<div class="tablewrap"><table class="oneri">
      <tr><th>Ders</th><th>Konu</th><th>Başarı</th><th>Ne yapmalı?</th><th class="sag">Soru</th></tr>
      ${onerilen.map(k => `<tr><td>${esc(k.ders)}</td><td><b>${esc(k.konu)}</b></td>
        <td style="white-space:nowrap"><span class="chip ${k.durum.renk}">%${k.basari}</span></td>
        <td class="small">${esc(k.durum.oneri)}</td><td class="sag"><b>${k.durum.soru}</b></td></tr>`).join('')}
      <tr><td colspan="4"><b>Toplam</b></td><td class="sag"><b>${toplamOneri}</b></td></tr>
    </table></div>
    <div class="toolbar" style="margin-top:10px"><button class="btn" id="btnOneriExcel">Soru çözme listesini Excel'e aktar</button>
      ${ARTIFACT ? '' : '<button class="btn" id="btnOneriYazdir">Öğrenciye vermek için yazdır</button>'}</div>`
    : '<p><span class="chip green">Bütün konularda başarılı</span> Bu sınavlarda eksik konu görünmüyor.</p>'}
  </div>

  <div class="card">
    <h2>Konu analizi <span class="muted small">(${konular.length} konu)</span></h2>
    <div class="toolbar"><span class="chip red">${sayac.eksik} eksik</span><span class="chip orange">${sayac.orta} geliştirilmeli</span><span class="chip green">${sayac.iyi} iyi</span>
      <span class="muted small">Eksik: başarı %${S.ayarlar.esikEksik}'in altında · İyi: %${S.ayarlar.esikIyi} ve üstü</span></div>
    ${analizHepsi('konu')}
    ${Object.entries(konuDers).map(([ders, l]) => {
      const t = l.reduce((a, k) => ({ d: a.d + k.d, n: a.n + k.toplam }), { d: 0, n: 0 });
      const db = Math.round(100 * t.d / Math.max(1, t.n));
      return `<div class="an-ders">${anDersBaslik('konu', ders, `${t.n} soru · başarı %${db}`)}
      <div class="tablewrap"><table class="konu-tablo">
        <tr><th></th><th>Konu</th><th class="sag">Soru</th><th class="sag">D</th><th class="sag">Y</th><th class="sag">B</th><th>Başarı</th><th>Durum</th></tr>
        ${l.map(k => `<tr><td><input type="checkbox" data-an-konu="${esc(k.key)}" ${analizSecim.konular.has(k.key) ? 'checked' : ''} aria-label="Plana ekle"></td>
          <td>${esc(k.konu)}${k.sorular.length ? `<div class="kz-meta">Çözemediği: ${k.sorular.map(esc).join(', ')}</div>` : ''}</td>
          <td class="sag">${k.toplam}</td><td class="sag">${k.d}</td><td class="sag">${k.y}</td><td class="sag">${k.b}</td>
          <td style="min-width:120px">${basariCubugu(k.basari, k.durum.renk)}</td>
          <td><span class="chip ${k.durum.renk}">${k.durum.ad}</span></td></tr>`).join('')}
      </table></div></div>`;
    }).join('')}
    ${konular.some(k => k.konu === KONU_YOK) ? `<p class="small"><span class="chip orange">Bazı soruların konusu yok</span> “Sınavlar” sekmesinden konu veya kazanım atayın.</p>` : ''}
    <div class="toolbar" style="margin-top:10px"><button class="btn primary" id="btnKonuPlan">İşaretli konularla ödev / çalışma planı hazırla</button></div>
  </div>` : ''}

  <div class="card">
    <h2>Çözemediği sorulara göre kazanımlar <span class="muted small">(${liste.length})</span></h2>
    ${liste.length ? analizHepsi('kz') : ''}
    ${Object.entries(dersGrup).map(([ders, l]) => `<div class="an-ders">${anDersBaslik('kz', ders, `${l.length} kazanım`)}` + l.map(e => `
      <label class="kz-row"><input type="checkbox" data-an-kz="${e.k.id}" ${analizSecim.kazanimlar.has(e.k.id) ? 'checked' : ''}>
        <span class="kz-body"><span class="kz-kod">${esc(e.k.kod || '')}</span> ${esc(e.k.metin)}
          <div class="kz-meta">${[e.k.seviye && seviyeAdi(e.k.seviye), e.k.unite, e.k.konu].filter(Boolean).map(esc).join(' · ')}</div>
          <div class="kz-meta">${e.yanlis ? `<span class="chip red">${e.yanlis} yanlış</span> ` : ''}${e.bos ? `<span class="chip orange">${e.bos} boş</span> ` : ''}
          Sorular: ${e.sorular.map(q => `${esc(q.sinav)} #${esc(q.no)}`).join(', ')}</div></span></label>`).join('') + '</div>').join('')}
    ${!liste.length && girilmis.length ? '<p class="muted">Seçili sınavlarda kazanımı belirli yanlış/boş soru yok.</p>' : ''}
    ${kazanimsiz.length ? `<p class="small"><span class="chip orange">${kazanimsiz.length} yanlış/boş soruya kazanım atanmamış</span>
      (${kazanimsiz.slice(0, 12).map(x => `${esc(x.sinav.ad)} #${esc(x.q.no)}`).join(', ')}${kazanimsiz.length > 12 ? '…' : ''}). “Sınavlar” sekmesinden kazanım atayın.</p>` : ''}
    ${liste.length ? `<div class="toolbar"><button class="btn primary" id="btnPlanHazirla">Seçili kazanımlarla ödev / çalışma planı hazırla</button>
      ${ARTIFACT ? '' : '<button class="btn" id="btnKzListeYazdir">Kazanım listesini yazdır</button>'}</div>` : ''}
  </div>

  <div class="card">
    <h2>Ödev / çalışma planları <span class="muted small">(${planlar.length})</span></h2>
    ${planlar.map(p => {
      const tamam = p.gorevler.filter(g => g.tamam).length;
      return `<div class="list-item" data-plan="${p.id}"><span><b>${esc(p.baslik)}</b><br>
        <span class="small muted">${tarihTr(p.gorevler[0]?.tarih)} – ${tarihTr(p.gorevler[p.gorevler.length - 1]?.tarih)} · ${p.gorevler.length} görev · ${tamam}/${p.gorevler.length} tamamlandı</span></span>
        <span class="chip ${tamam === p.gorevler.length ? 'green' : ''}">%${Math.round(100 * tamam / Math.max(1, p.gorevler.length))}</span></div>`;
    }).join('') || '<p class="muted">Henüz plan yok.</p>'}
  </div>`;
  anDersTikleri();
}

function kazanimPlanDialog(o) {
  const { liste } = eksikKazanimlar(o.id, [...analizSecim.sinavlar]);
  const secili = liste.filter(e => analizSecim.kazanimlar.has(e.k.id)).map(e => ({ ...e, duzey: 'kazanim' }));
  if (!secili.length) { toast('En az bir kazanım seçin.'); return; }
  planDialog(o, secili, false);
}
function konuPlanDialog(o) {
  const secili = konuAnalizi(o.id, [...analizSecim.sinavlar])
    .filter(k => analizSecim.konular.has(k.key))
    .sort((a, b) => a.basari - b.basari)
    .map(k => ({
      k: { id: '', kod: '', ders: k.ders, metin: k.konu, konu: k.konu, unite: '' },
      yanlis: k.y, bos: k.b, soru: (k.durum.kod === 'eksik' ? S.ayarlar.soruEksik : S.ayarlar.soruOrta), duzey: k.durum.kod,
    }));
  if (!secili.length) { toast('Konu analizinden en az bir konu işaretleyin.'); return; }
  planDialog(o, secili, true);
}
function planDialog(o, secili, konuBazli) {
  const birim = konuBazli ? 'konu' : 'kazanım';
  const gunOneri = Math.min(30, Math.max(7, Math.ceil(secili.length / 2) + 5));
  dialogAc(`Ödev / çalışma planı – ${adSoyad(o)}`, `
    <p class="muted small">${secili.length} ${birim} seçildi. ${konuBazli ? 'En düşük başarılı konular öne alınır; her konunun soru sayısı öneriden gelir (eksik konu ' + S.ayarlar.soruEksik + ', geliştirilmeli ' + S.ayarlar.soruOrta + ' soru).' : 'En çok yanlış/boş yapılan kazanımlar öne alınır.'}</p>
    <div class="plan-ayar">
      <label>Plan başlığı<input id="pBaslik" value="${esc((S.sinavlar.filter(s => analizSecim.sinavlar.has(s.id)).map(s => s.ad).join(', ') || 'Kazanım') + ' – Çalışma planı')}"></label>
      <label>Başlangıç tarihi<input id="pBaslangic" type="date" value="${addDays(bugun(), 1)}"></label>
      <label>Süre (gün)<input id="pGun" type="number" min="1" max="90" value="${gunOneri}"></label>
      ${konuBazli ? '' : `<label>Kazanım başına soru sayısı<input id="pSoru" type="number" min="0" max="500" value="${S.ayarlar.soruKazanim}"></label>`}
      <label>Günde en fazla yeni ${birim}<input id="pGunluk" type="number" min="1" max="20" value="${konuBazli ? 2 : 3}"></label>
      <div class="plan-gorev">${gorevKutusuHtml(konuBazli ? ['eksik', 'orta', 'iyi'].filter(d => secili.some(e => e.duzey === d)) : ['kazanim'], gorevAyar(), 'pg')}</div>
      <div class="dinlenme">
        <label class="cb"><input type="checkbox" id="pDinlenme" ${S.ayarlar.dinlenmeAcik !== false ? 'checked' : ''}> Dinlenme ekle</label>
        <label class="dinlenme-sayi">Haftada<select id="pDinlenmeSayi">${[1, 2, 3].map(n => opt(n, n + ' gün', n === dinlenmeGunleri().length)).join('')}</select>dinlenme</label>
        <div id="pDinlenmeGunler" class="dinlenme-gunler"></div>
      </div>
    </div>
    <label class="muted small">Öğretmen notu (planın altına yazılır)<textarea id="pNot" rows="2" placeholder="ör. Yanlış yaptığın soruları deftere yazıp tekrar çöz."></textarea></label>`, [
    { ad: 'Vazgeç' },
    {
      ad: 'Planı oluştur', primary: true, tikla: () => {
        const ayar = {
          baslik: $('#pBaslik').value.trim() || 'Çalışma planı',
          baslangic: $('#pBaslangic').value || bugun(),
          gun: Math.max(1, Math.min(90, parseInt($('#pGun').value, 10) || 7)),
          soru: konuBazli ? S.ayarlar.soruOrta : Math.max(0, parseInt($('#pSoru')?.value, 10) || 0),
          gunluk: Math.max(1, parseInt($('#pGunluk').value, 10) || 3),
          gorevler: gorevKutusuOku($('#dlg'), 'pg'),
          dinlenme: $('#pDinlenme').checked ? $$('#pDinlenmeGunler select').map(x => +x.value) : [],
          not: $('#pNot').value.trim(),
        };
        if (new Set(ayar.dinlenme).size !== ayar.dinlenme.length) { toast('Aynı günü iki kez seçtin. Her dinlenme için farklı bir gün seç.', 3500); return false; }
        ayar.genel = ayar.gorevler.genel;
        S.ayarlar.gorevler = ayar.gorevler;                             // görev kutusu bir sonraki plan için hatırlanır
        S.ayarlar.dinlenmeAcik = $('#pDinlenme').checked;            // bir sonraki plan için hatırlanır
        if (ayar.dinlenme.length) S.ayarlar.dinlenmeGunleri = ayar.dinlenme;
        const plan = planOlustur(o, secili, ayar);
        S.planlar.push(plan);
        kaydet(); ciz();
        planGoster(plan.id);
        return false;
      },
    },
  ]);
  dinlenmeOlaylari();
}

// Dinlenme günleri (0 = Pazar … 6 = Cumartesi). Haftada 1, 2 ya da 3 gün; her biri ayrı ayrı seçilir.
const HAFTA_GUNLERI = [[1, 'Pazartesi'], [2, 'Salı'], [3, 'Çarşamba'], [4, 'Perşembe'], [5, 'Cuma'], [6, 'Cumartesi'], [0, 'Pazar']];
const DINLENME_ONERI = { 1: [0], 2: [6, 0], 3: [3, 6, 0] };
function dinlenmeGunleri() {
  const l = Array.isArray(S.ayarlar.dinlenmeGunleri) ? S.ayarlar.dinlenmeGunleri.filter(g => g >= 0 && g <= 6) : [];
  return l.length && l.length <= 3 ? l : [0];
}
/** n tane "dinlenme günü" seçim kutusu çizer; önceden seçilenler korunur, eksikler önerilen günlerle dolar. */
function dinlenmeKutulariniCiz(n, mevcut) {
  const alan = $('#pDinlenmeGunler');
  if (!alan) return;
  const gunler = mevcut.slice(0, n);
  for (const g of DINLENME_ONERI[n]) if (gunler.length < n && !gunler.includes(g)) gunler.push(g);
  for (const [g] of HAFTA_GUNLERI) if (gunler.length < n && !gunler.includes(g)) gunler.push(g);
  alan.innerHTML = gunler.map((g, i) => `<label>${n > 1 ? `${i + 1}. dinlenme günü` : 'Dinlenme günü'}<select data-dinlenme="${i}">${HAFTA_GUNLERI.map(([d, ad]) => opt(d, ad, d === g)).join('')}</select></label>`).join('');
}
function dinlenmeOlaylari() {
  const goster = () => { const on = $('#pDinlenme').checked; $('.dinlenme-sayi').hidden = !on; $('#pDinlenmeGunler').hidden = !on; };
  dinlenmeKutulariniCiz(dinlenmeGunleri().length, dinlenmeGunleri());
  goster();
  $('#pDinlenme').onchange = goster;
  $('#pDinlenmeSayi').onchange = e => dinlenmeKutulariniCiz(+e.target.value, $$('#pDinlenmeGunler select').map(x => +x.value));
}
function planOlustur(o, secili, a) {
  // Çalışma günlerini belirle
  const gunler = [];
  for (let i = 0; gunler.length < a.gun && i < a.gun * 2 + 7; i++) {
    const t = addDays(a.baslangic, i);
    if ((a.dinlenme || []).includes(new Date(t + 'T00:00:00').getDay())) continue;   // dinlenme günü
    gunler.push(t);
  }
  const genelGun = a.genel && gunler.length >= 3 ? gunler.length - 1 : -1;
  const yeniGunSayisi = genelGun >= 0 ? genelGun : gunler.length;
  // Kazanımları günlere dağıt (dengeli, en zor olan önce)
  // Tekrar testlerine yer kalsın diye yeni kazanımlar ilk günlere yayılır (günlük sınırı aşmadan)
  const G = a.gorevler || gorevAyar();
  const gk = e => G[e.duzey || 'kazanim'] || G.kazanim;
  const tekrarVar = secili.some(e => gk(e).tekrar);
  const enAzGun = Math.ceil(secili.length / a.gunluk);
  let calismaGun = tekrarVar ? Math.max(enAzGun, yeniGunSayisi - 3) : yeniGunSayisi;
  calismaGun = Math.max(1, Math.min(yeniGunSayisi, calismaGun, secili.length));
  const gorevler = [];
  secili.forEach((e, i) => {
    const gi = Math.min(yeniGunSayisi - 1, Math.floor(i * calismaGun / secili.length));
    const k = e.k;
    const temel = { ders: k.ders, kod: k.kod, kazanim: k.metin, kazanimId: k.id, tamam: false };
    const g = gk(e);
    const parca = [];
    if (g.konu) parca.push(`Konu tekrarı yap: ${k.konu || k.unite || 'konu anlatımını'} oku, kısa özet çıkar.`);
    const soru = e.soru ?? a.soru;
    if (g.soru && soru) parca.push(`${soru} soru çöz.`);
    if (g.yanlis && e.yanlis + e.bos) parca.push(`Sınavda yanlış/boş bıraktığın ${e.yanlis + e.bos} soruyu tekrar çöz.`);
    if (parca.length) gorevler.push({ ...temel, tarih: gunler[gi], tur: 'Çalışma', gorev: parca.join(' ') });
    if (g.tekrar) {
      let ti = gi + 3;
      const sinir = genelGun >= 0 ? genelGun - 1 : gunler.length - 1;
      if (ti > sinir) ti = sinir > gi ? sinir : -1;
      if (ti >= 0) gorevler.push({ ...temel, tarih: gunler[ti], tur: 'Tekrar', gorev: `Tekrar testi: ${Math.max(S.ayarlar.tekrarEnAz, Math.round(soru * S.ayarlar.tekrarOran / 100))} soru çöz, yanlışlarını kontrol et.` });
    }
  });
  if (genelGun >= 0) {
    const dersler = [...new Set(secili.map(e => e.k.ders))];
    dersler.forEach(d => gorevler.push({
      ders: d, kod: '', kazanim: 'Genel tekrar (bu plandaki tüm konular)', kazanimId: '', tamam: false,
      tarih: gunler[genelGun], tur: 'Genel tekrar', gorev: `${d}: plandaki konulardan karışık ${Math.max(S.ayarlar.genelEnAz, secili.filter(e => e.k.ders === d).length * S.ayarlar.genelKonuBasi)} soru çöz; sınavdaki yanlışlarını yeniden gözden geçir.`,
    }));
  }
  const turSira = { 'Çalışma': 0, 'Tekrar': 1, 'Genel tekrar': 2 };
  gorevler.sort((x, y) => cmpTr(x.tarih, y.tarih) || turSira[x.tur] - turSira[y.tur] || cmpTr(x.ders, y.ders));
  gorevler.forEach(g => { g.id = uid(); });
  return { id: uid(), ogrenciId: o.id, olusturma: new Date().toISOString(), baslik: a.baslik, not: a.not, gorevler };
}

function planGoster(planId) {
  const p = S.planlar.find(x => x.id === planId);
  if (!p) return;
  const o = ogrenciBul(p.ogrenciId);
  const satirlar = p.gorevler.map(g => `<tr>
      <td><input type="checkbox" data-gorev="${g.id}" ${g.tamam ? 'checked' : ''}></td>
      <td style="white-space:nowrap">${tarihTr(g.tarih)}<br><span class="muted small">${gunAdi(g.tarih)}</span></td>
      <td>${esc(g.ders)}</td>
      <td class="small"><b>${esc(g.kod)}</b> ${esc(g.kazanim)}</td>
      <td class="small"><span class="chip ${g.tur === 'Tekrar' ? 'orange' : g.tur === 'Genel tekrar' ? 'green' : ''}">${esc(g.tur)}</span> ${esc(g.gorev)}</td></tr>`).join('');
  dialogAc(p.baslik, `<p class="muted small">${esc(adSoyad(o))} · ${esc(sinifAdi(sinifBul(o?.sinifId)))} · ${p.gorevler.length} görev. Tamamlanan görevleri işaretleyebilirsiniz.</p>
    ${hepsiDugmeleri('[data-gorev]')}
    <div class="tablewrap"><table><tr><th>✓</th><th>Tarih</th><th>Ders</th><th>Kazanım</th><th>Görev</th></tr>${satirlar}</table></div>
    ${p.not ? `<p><b>Öğretmen notu:</b> ${esc(p.not)}</p>` : ''}`, [
    { ad: 'Planı sil', danger: true, tikla: () => { S.planlar = S.planlar.filter(x => x.id !== p.id); kaydet(); ciz(); } },
    { ad: 'Excel\'e aktar', tikla: () => { planExcel(p); return false; } },
    ...(ARTIFACT ? [] : [{ ad: 'Yazdır', tikla: () => { planYazdir(p); return false; } }]),
    { ad: 'Kapat', primary: true },
  ]);
}
function planExcel(p) {
  const o = ogrenciBul(p.ogrenciId);
  const satirlar = p.gorevler.map(g => ({
    'Tarih': tarihTr(g.tarih), 'Gün': gunAdi(g.tarih), 'Ders': g.ders, 'Kazanım Kodu': g.kod, 'Kazanım': g.kazanim,
    'Tür': g.tur, 'Görev': g.gorev, 'Tamamlandı': g.tamam ? 'Evet' : '',
  }));
  const ws = XLSX.utils.json_to_sheet(satirlar);
  ws['!cols'] = [{ wch: 11 }, { wch: 10 }, { wch: 16 }, { wch: 14 }, { wch: 60 }, { wch: 12 }, { wch: 70 }, { wch: 11 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Plan');
  excelIndir(wb, `Odev_${dosyaAdi(adSoyad(o))}_${p.gorevler[0]?.tarih || ''}.xlsx`);
}
const dosyaAdi = s => String(s)
  .replace(/[çÇğĞıİöÖşŞüÜ]/g, c => ({ ç: 'c', Ç: 'C', ğ: 'g', Ğ: 'G', ı: 'i', İ: 'I', ö: 'o', Ö: 'O', ş: 's', Ş: 'S', ü: 'u', Ü: 'U' }[c]))
  .replace(/[^A-Za-z0-9 _-]+/g, '').trim().replace(/\s+/g, '_');
/** PDF/çıktı dosya adı: okunaklı kalsın (Türkçe harfler durur), yalnız dosya adında
 *  sorun çıkaran karakterler (/ \ : * ? " < > |) temizlenir. */
const pdfAdi = s => String(s).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
/** Siyah-beyaz çıktı için tarama deseni: renkler griye dönünce "düşüş / yanlış" çubukları çizgili görünür. */
const SB_DESEN = '<svg class="sb-desen" width="0" height="0" aria-hidden="true" style="position:absolute"><defs>'
  + '<pattern id="sbTarama" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><rect width="2.4" height="6" fill="#222"/></pattern>'
  + '<pattern id="sbNokta" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#fff"/><circle cx="2.5" cy="2.5" r="1.1" fill="#333"/></pattern></defs></svg>';
const raporSb = () => !!S.ayarlar?.raporSb;
/** Desen tanımı sayfada bir kez durur (önizleme de yazdırma da aynı desene başvurur). */
function sbDesenEkle() { if (!document.getElementById('sbTarama')) document.body.insertAdjacentHTML('beforeend', SB_DESEN); }
function yazdir(html, dosyaIsmi) {
  sbDesenEkle();
  const ust = /rapor-sayfa/.test(html) ? '' : `<div class="liste-ust"><span>Kritik Kazanım Takip</span><span>Rapor tarihi: ${tarihTr(bugun())}</span></div>`;
  $('#printArea').innerHTML = ust + html;
  $('#printArea').classList.toggle('sb', raporSb());
  const dlg = $('#dlg');
  const acikti = dlg.open;
  if (acikti) dlg.close();
  // Tarayıcının "PDF olarak kaydet" varsayılan adı sayfa başlığından gelir:
  // yazdırmadan önce başlığı anlamlı dosya adına çevir, sonra geri al.
  const eskiBaslik = document.title;
  if (dosyaIsmi) {
    document.title = pdfAdi(dosyaIsmi);
    const geriAl = () => { document.title = eskiBaslik; window.removeEventListener('afterprint', geriAl); };
    window.addEventListener('afterprint', geriAl);
    setTimeout(geriAl, 10000);   // güvenlik: afterprint gelmezse
  }
  setTimeout(() => {
    window.print();
    if (acikti) dlg.showModal();
  }, 50);
}
function planYazdir(p) {
  const o = ogrenciBul(p.ogrenciId);
  yazdir(`<h2>${esc(p.baslik)}</h2>
    <p><b>Öğrenci:</b> ${esc(adSoyad(o))} (${esc(o?.no)}) · <b>Sınıf:</b> ${esc(sinifAdi(sinifBul(o?.sinifId)))} · <b>Hazırlanma:</b> ${tarihTr(p.olusturma.slice(0, 10))}</p>
    <table><tr><th>Tarih</th><th>Ders</th><th>Kazanım</th><th>Görev</th><th>✓</th></tr>
    ${p.gorevler.map(g => `<tr><td>${tarihTr(g.tarih)}<br>${gunAdi(g.tarih)}</td><td>${esc(g.ders)}</td><td><b>${esc(g.kod)}</b> ${esc(g.kazanim)}</td>
      <td><i>${esc(g.tur)}:</i> ${esc(g.gorev)}</td><td><span class="kutu"></span></td></tr>`).join('')}</table>
    ${p.not ? `<p><b>Öğretmen notu:</b> ${esc(p.not)}</p>` : ''}
    <p style="margin-top:30px">Öğretmen: ____________________ &nbsp;&nbsp;&nbsp; Veli: ____________________</p>`,
    `${p.baslik} - ${adSoyad(o)} - ${tarihTr(p.olusturma.slice(0, 10))}`);
}
function oneriSatirlari(o) {
  return konuAnalizi(o.id, [...analizSecim.sinavlar]).filter(k => k.durum.kod !== 'iyi' && dersSecimUyar(k.ders, filtre.oaDers)
    && islenmeFiltresi(konuAdiIslendiMi(k.ders, k.konu), S.ayarlar.anIslenen, S.ayarlar.anIslenmemis)).sort((a, b) => a.basari - b.basari || cmpTr(a.ders, b.ders));
}
function oneriExcel(o) {
  const sinavAdlari = S.sinavlar.filter(s => analizSecim.sinavlar.has(s.id)).map(s => s.ad).join(', ');
  const satirlar = oneriSatirlari(o).map(k => ({
    'Ders': k.ders, 'Konu': k.konu, 'Soru': k.toplam, 'Doğru': k.d, 'Yanlış': k.y, 'Boş': k.b, 'Başarı %': k.basari,
    'Durum': k.durum.ad, 'Ne yapmalı?': k.durum.oneri, 'Önerilen soru': k.durum.soru, 'Çözdüm': '',
  }));
  const ws = XLSX.utils.aoa_to_sheet([[`${adSoyad(o)} (${o.no}) – ${sinavAdlari}`], []]);
  XLSX.utils.sheet_add_json(ws, satirlar, { origin: 'A3' });
  ws['!cols'] = [{ wch: 16 }, { wch: 30 }, { wch: 6 }, { wch: 6 }, { wch: 6 }, { wch: 5 }, { wch: 9 }, { wch: 14 }, { wch: 44 }, { wch: 13 }, { wch: 8 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Soru çözme listesi');
  excelIndir(wb, `Soru_Cozme_${dosyaAdi(adSoyad(o))}.xlsx`);
}
function oneriYazdir(o) {
  const l = oneriSatirlari(o);
  const sinavAdlari = S.sinavlar.filter(s => analizSecim.sinavlar.has(s.id)).map(s => `${s.ad} (${tarihTr(s.tarih)})`).join(', ');
  yazdir(`<h2>Hangi konudan soru çözmeliyim?</h2>
    <p><b>Öğrenci:</b> ${esc(adSoyad(o))} (${esc(o.no)}) · <b>Sınıf:</b> ${esc(sinifAdi(sinifBul(o.sinifId)))}<br><b>Sınav:</b> ${esc(sinavAdlari)}</p>
    <table><tr><th>Ders</th><th>Konu</th><th>Başarı</th><th>Ne yapmalı?</th><th>Soru</th><th>✓</th></tr>
    ${l.map(k => `<tr><td>${esc(k.ders)}</td><td><b>${esc(k.konu)}</b></td><td>%${k.basari}</td><td>${esc(k.durum.oneri)}</td><td>${k.durum.soru}</td><td><span class="kutu"></span></td></tr>`).join('')}
    <tr><td colspan="4"><b>Toplam</b></td><td><b>${l.reduce((t, k) => t + k.durum.soru, 0)}</b></td><td></td></tr></table>
    <p style="margin-top:30px">Öğretmen: ____________________ &nbsp;&nbsp;&nbsp; Veli: ____________________</p>`,
    `Soru Çözme Listesi - ${adSoyad(o)} - ${tarihTr(bugun())}`);
}
function kazanimListesiYazdir(o) {
  const { liste } = eksikKazanimlar(o.id, [...analizSecim.sinavlar]);
  const secili = liste.filter(e => analizSecim.kazanimlar.has(e.k.id));
  const sinavAdlari = S.sinavlar.filter(s => analizSecim.sinavlar.has(s.id)).map(s => `${s.ad} (${tarihTr(s.tarih)})`).join(', ');
  yazdir(`<h2>Eksik kazanımlar</h2>
    <p><b>Öğrenci:</b> ${esc(adSoyad(o))} (${esc(o.no)}) · <b>Sınıf:</b> ${esc(sinifAdi(sinifBul(o.sinifId)))}<br><b>Sınav:</b> ${esc(sinavAdlari)}</p>
    <table><tr><th>Ders</th><th>Kod</th><th>Kazanım</th><th>Yanlış</th><th>Boş</th><th>Sorular</th></tr>
    ${secili.map(e => `<tr><td>${esc(e.k.ders)}</td><td>${esc(e.k.kod)}</td><td>${esc(e.k.metin)}</td><td>${e.yanlis}</td><td>${e.bos}</td>
      <td>${e.sorular.map(q => esc(q.sinav) + ' #' + esc(q.no)).join(', ')}</td></tr>`).join('')}</table>`,
    `Eksik Kazanımlar - ${adSoyad(o)} - ${tarihTr(bugun())}`);
}

// ---------------------------------------------------------------------------
// SINIF KONU ANALİZİ
// ---------------------------------------------------------------------------
/** Sınıf analizinin sınavları: "son:N" seçiliyse sonucu girilmiş son N sınav (N=0 → hepsi), değilse tek sınav. */
function sinifAnalizSinavlari() {
  const sonuclu = S.sinavlar.filter(s => turUygun(s) && Object.keys(S.sonuclar[s.id] || {}).length).sort((a, b) => cmpTr(b.tarih, a.tarih));
  const m = /^son:(\d+)$/.exec(filtre.saSinav || '');
  if (m) {
    // Sınıf seçiliyse o sınıfın girdiği sınavlardan son N tanesi
    const saSet = sinifSecimCoz(filtre.saSinif);
    const l = saSet ? sonuclu.filter(s => Object.keys(S.sonuclar[s.id]).some(id => saSet.has(ogrenciBul(id)?.sinifId))) : sonuclu;
    return sonSinavlar(l, +m[1]);
  }
  const s = sinavBul(filtre.saSinav);
  return s ? [s] : [];
}
function sinifAnaliziHesapla() {
  const sinavlar = sinifAnalizSinavlari();
  if (!sinavlar.length) return null;
  const ids = sinavlar.map(s => s.id);
  let ogr = [...new Set(ids.flatMap(id => Object.keys(S.sonuclar[id] || {})))].map(ogrenciBul).filter(Boolean);
  const saSet = sinifSecimCoz(filtre.saSinif);
  if (saSet) ogr = ogr.filter(o => saSet.has(o.sinifId));
  else ogr = ogr.filter(o => tipUygun(sinifBul(o.sinifId)));
  const konular = new Map();
  for (const o of ogr) {
    for (const k of konuAnalizi(o.id, ids)) {
      if (!dersSecimUyar(k.ders, filtre.saDers)) continue;
      if (!islenmeFiltresi(konuAdiIslendiMi(k.ders, k.konu), S.ayarlar.saIslenen, S.ayarlar.saIslenmemis)) continue;
      if (!konular.has(k.key)) konular.set(k.key, { key: k.key, ders: k.ders, konu: k.konu, soru: 0, d: 0, n: 0, ogrenciler: [] });
      const e = konular.get(k.key);
      e.soru = Math.max(e.soru, k.toplam);
      e.d += k.d; e.n += k.toplam;
      e.ogrenciler.push({ o, basari: k.basari, durum: k.durum });
    }
  }
  const liste = [...konular.values()].map(e => {
    const basari = Math.round(100 * e.d / Math.max(1, e.n));
    const eksik = e.ogrenciler.filter(x => x.durum.kod === 'eksik').sort((a, b) => a.basari - b.basari);
    const orta = e.ogrenciler.filter(x => x.durum.kod === 'orta').sort((a, b) => a.basari - b.basari);
    return { ...e, basari, durum: konuDurum(basari), eksik, orta };
  }).sort((a, b) => a.basari - b.basari || cmpTr(a.ders, b.ders));
  return { sinavlar, ids, ogr, liste };
}
function cizSinifAnaliz() {
  const sinavlar = S.sinavlar.filter(turUygun).sort((a, b) => cmpTr(b.tarih, a.tarih));
  if (!/^son:\d+$/.test(filtre.saSinav || '') && !sinavBul(filtre.saSinav)) filtre.saSinav = 'son:' + analizSinavSayisi();
  $('#saSinav').innerHTML = sinavlar.length
    ? `<optgroup label="Son sınavlara göre">${SINAV_SAYILARI.map(([n, ad]) => opt('son:' + n, ad, filtre.saSinav === 'son:' + n)).join('')}</optgroup>`
      + `<optgroup label="Tek bir sınava göre">${sinavlar.map(s => opt(s.id, `${s.ad} (${tarihTr(s.tarih)})`, s.id === filtre.saSinav)).join('')}</optgroup>`
    : opt('', 'Sınav yok');
  const secSinavlar = (() => { const f = filtre.saSinif; filtre.saSinif = ''; const l = sinifAnalizSinavlari(); filtre.saSinif = f; return l; })();
  const girenSiniflar = [...new Set(secSinavlar.flatMap(s => Object.keys(S.sonuclar[s.id] || {})).map(id => ogrenciBul(id)?.sinifId).filter(Boolean))].map(sinifBul).filter(tipUygun).sort(sinifSirala);
  const gsa = !!filtre.saSinif && filtre.saSinif.startsWith('g:');
  if (filtre.saSinif && (gsa ? !grupBul(filtre.saSinif.slice(2)) : !girenSiniflar.some(c => c.id === filtre.saSinif))) filtre.saSinif = '';
  $('#saSinif').innerHTML = opt('', 'Sınava giren tüm sınıflar') + sinifSecOptlar(girenSiniflar, filtre.saSinif, { adFn: c => sinifAdi(c) });
  const saDersler = [...new Set(secSinavlar.flatMap(s => s.sorular.map(soruDers)))];
  if (!dersSecimGecerli(filtre.saDers, saDersler)) filtre.saDers = '';
  $('#saDers').innerHTML = dersSecimOpt(saDersler, filtre.saDers);
  islenmeSegGuncelle('sa');
  const sonuc = sinifAnaliziHesapla();
  if (!sonuc) { $('#sinifAnalizAlan').innerHTML = `<p class="muted">${sinavlar.length ? 'Seçili sınavlarda girilmiş sonuç yok.' : 'Önce bir sınav oluşturup sonuç girin.'}</p>`; return; }
  if (!sonuc.ogr.length) { $('#sinifAnalizAlan').innerHTML = '<p class="muted">Bu sınav için girilmiş sonuç yok.</p>'; return; }
  const { liste, ogr } = sonuc;
  const zayif = liste.filter(k => k.durum.kod !== 'iyi');
  $('#sinifAnalizAlan').innerHTML = `
  <div class="card">
    <h2>Sınıfın en zayıf konuları</h2>
    <p class="muted small">${ogr.length} öğrencinin ${sonuc.sinavlar.length > 1 ? `${sonuc.sinavlar.length} sınavdaki (${sonuc.sinavlar.map(s => esc(s.ad)).join(', ')})` : `“${esc(sonuc.sinavlar[0].ad)}” sınavındaki`} sonucuna göre. Başarı = konudaki doğru sayısı / sorulan soru. Öğrenci adına dokunarak öğrencinin analizini açabilirsiniz.</p>
    ${zayif.length ? '' : '<p><span class="chip green">Sınıf bütün konularda başarılı</span></p>'}
    <div class="tablewrap"><table class="konu-tablo">
      <tr><th>Ders</th><th>Konu</th><th class="sag">Soru</th><th>Sınıf başarısı</th><th>Durum</th><th>Eksik öğrenciler</th></tr>
      ${liste.map(k => `<tr>
        <td>${esc(k.ders)}</td><td><b>${esc(k.konu)}</b></td><td class="sag">${k.soru}</td>
        <td style="min-width:120px">${basariCubugu(k.basari, k.durum.renk)}</td>
        <td><span class="chip ${k.durum.renk}">${k.durum.ad}</span></td>
        <td class="small">${k.eksik.length ? `<b>${k.eksik.length} eksik:</b> ` + k.eksik.map(x => `<a href="#" class="ogr-link" data-ogr-analiz="${x.o.id}">${esc(adSoyad(x.o))}</a> <span class="muted">%${x.basari}</span>`).join(', ') : '<span class="muted">—</span>'}
          ${k.orta.length ? `<div class="muted">Geliştirilmeli: ${k.orta.map(x => esc(adSoyad(x.o))).join(', ')}</div>` : ''}</td>
      </tr>`).join('')}
    </table></div>
    <div class="toolbar" style="margin-top:10px"><button class="btn" id="btnSinifExcel">Sınıf analizini Excel'e aktar</button></div>
  </div>`;
}
function sinifAnalizExcel() {
  const sonuc = sinifAnaliziHesapla();
  if (!sonuc) return;
  const { sinavlar, ids, liste, ogr } = sonuc;
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(liste.map(k => ({
    'Ders': k.ders, 'Konu': k.konu, 'Soru': k.soru, 'Sınıf başarısı %': k.basari, 'Durum': k.durum.ad,
    'Eksik öğrenci sayısı': k.eksik.length, 'Eksik öğrenciler': k.eksik.map(x => `${adSoyad(x.o)} (%${x.basari})`).join(', '),
    'Geliştirilmeli': k.orta.map(x => adSoyad(x.o)).join(', '),
  }))), 'Konular');
  // Öğrenci × konu başarı tablosu
  const tablo = ogr.map(o => {
    const satir = { 'No': o.no, 'Öğrenci': adSoyad(o) };
    const ka = new Map(konuAnalizi(o.id, ids).map(k => [k.key, k.basari]));
    liste.forEach(k => { satir[`${k.ders} – ${k.konu}`] = ka.has(k.key) ? ka.get(k.key) : ''; });
    return satir;
  });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(tablo), 'Öğrenci x Konu %');
  const secAd = !filtre.saSinif ? '' : filtre.saSinif.startsWith('g:') ? (grupBul(filtre.saSinif.slice(2))?.ad || '') : sinifAdi(sinifBul(filtre.saSinif), true);
  const sinavAdi = filtre.saSinav === 'son:0' ? 'Tum_sinavlar' : sinavlar.length > 1 ? `Son_${sinavlar.length}_sinav` : dosyaAdi(sinavlar[0].ad);
  excelIndir(wb, `Sinif_Konu_Analizi_${sinavAdi}${secAd ? '_' + dosyaAdi(secAd) : ''}${filtre.saDers ? '_' + dosyaAdi(dersSecimAdi(filtre.saDers)) : ''}.xlsx`);
}

// MEB 2026–2027 konu listesi (5–12. sınıflar, bütün dersler): MEB'in 2026–2027 taslak yıllık planlarındaki
// (tymm.meb.gov.tr, ortaokul ve ortaöğretim) ünite/tema ve konu başlıkları ile kazanım (öğrenme çıktısı) kodları.
// 12. sınıf ve mezunların YKS'de sorumlu olduğu, yeni programda yer almayan önceki program konuları da eklidir. Planında konu başlığı olmayan dersler (Türkçe dil bilgisi,
// Türk Dili ve Edebiyatı, Din Kültürü, 12. sınıf Tarih/İnkılap, Felsefe Grubu) MEB ders kitaplarının konu başlıklarıyla
// yazıldı. Her konu: [ünite, konu, kazanım kodları (boşlukla), anahtar kelimeler (virgülle)].
const MEB_KONU_KAYNAK = 'MEB 2026–2027';
const MEB_KONU_2026 = {"Türkçe":{"5":[["Sözcük Bilgisi","Sözcükte Anlam (Gerçek, Mecaz, Terim Anlam)","","sözcükte anlam, kelimede anlam, gerçek anlam, mecaz anlam, metne sözcük yerleştirme"],["Sözcük Bilgisi","Eş Anlamlı ve Zıt Anlamlı Sözcükler","",""],["Sözcük Bilgisi","Deyimler ve Atasözleri","",""],["Okuma","Cümlede Anlam","","cümlede anlam, cümle anlamı, iki cümleyi karşılaştırma, neden sonuç, amaç sonuç, koşul sonuç"],["Okuma","Paragrafta Anlam (Konu, Ana Fikir, Yardımcı Fikir)","","paragraf, ana düşünce, yardımcı düşünce, paragrafın konusu, paragrafta anlam, parçadaki cümle"],["Okuma","Metin Türleri","",""],["Dil Bilgisi","Kök ve Ek","",""],["Dil Bilgisi","Yapım ve Çekim Ekleri","",""],["Dil Bilgisi","Yazım Kuralları","","yazım, imla, bitişik ve ayrı yazılan, büyük harf"],["Dil Bilgisi","Noktalama İşaretleri","","noktalama"]],"6":[["Sözcük Bilgisi","Sözcükler Arası Anlam İlişkileri","","eş anlamlı, zıt anlamlı, sözcükler arası anlam"],["Sözcük Bilgisi","Söz Sanatları (Benzetme, Kişileştirme)","",""],["Okuma","Cümlede Anlam İlişkileri (Neden-Sonuç, Amaç-Sonuç, Koşul-Sonuç)","","cümlede anlam, cümle anlamı, iki cümleyi karşılaştırma, neden sonuç, amaç sonuç, koşul sonuç"],["Okuma","Paragraf","",""],["Dil Bilgisi","İsimler","","isim, isimler"],["Dil Bilgisi","Sıfatlar","","sıfat"],["Dil Bilgisi","Zamirler","","zamir, adıl"],["Dil Bilgisi","Edat, Bağlaç ve Ünlem","","edat, bağlaç, ünlem"],["Dil Bilgisi","İsim Tamlamaları","","tamlama, isim tamlaması"],["Dil Bilgisi","Yazım ve Noktalama","",""]],"7":[["Dil Bilgisi","Fiiller (Anlamlarına Göre)","","fiil, kip, fiilde anlam"],["Dil Bilgisi","Fiillerde Kip ve Kişi","","fiil, kip, fiilde anlam"],["Dil Bilgisi","Ek Fiil","","ek fiil, ek eylem"],["Dil Bilgisi","Yapısına Göre Fiiller","",""],["Dil Bilgisi","Zarflar","","zarf, belirteç"],["Dil Bilgisi","Anlatım Bozuklukları","","anlatım bozukluğu, anlatım bozuklukları"],["Dil Bilgisi","Yazım ve Noktalama","",""],["Okuma","Paragraf (Düşünceyi Geliştirme Yolları, Anlatım Biçimleri)","","anlatım biçim, düşünceyi geliştirme, anlatım teknik, tanımlama, örnekleme, karşılaştırma"],["Okuma","Söz Sanatları","",""]],"8":[["Dil Bilgisi","Fiilimsiler","","fiilimsi, eylemsi, isim fiil, sıfat fiil, zarf fiil"],["Dil Bilgisi","Cümlenin Ögeleri","","öge, cümlenin ögeleri, özne, yüklem, nesne, tümleç"],["Dil Bilgisi","Fiilde Çatı","","çatı"],["Dil Bilgisi","Cümle Türleri","","cümle türleri, yüklemin yerine göre, yapısına göre cümle, anlamına göre cümle"],["Dil Bilgisi","Anlatım Bozuklukları","","anlatım bozukluğu, anlatım bozuklukları"],["Dil Bilgisi","Yazım ve Noktalama","",""],["Okuma","Söz Sanatları","",""],["Okuma","Paragrafta Anlam ve Yapı","","paragraf, ana düşünce, yardımcı düşünce, paragrafın konusu, paragrafta anlam, parçadaki cümle"],["Okuma","Metin Türleri","",""],["Okuma","Sözel Mantık ve Görsel Okuma","",""]],"9":[["Sözcükte Anlam","Sözcükte Anlam","","sözcükte anlam, kelimede anlam, gerçek anlam, mecaz anlam, metne sözcük yerleştirme"],["Sözcükte Anlam","Söz Öbeklerinde Anlam (Deyim, Atasözü)","","söz öbeği, söz öbeklerinde anlam, deyim, atasözü, ikileme"],["Sözcükte Anlam","Sözcükler Arası Anlam İlişkileri","","eş anlamlı, zıt anlamlı, sözcükler arası anlam"],["Cümlede Anlam","Cümlede Anlam","","cümlede anlam, cümle anlamı, iki cümleyi karşılaştırma, neden sonuç, amaç sonuç, koşul sonuç"],["Cümlede Anlam","Cümle Yorumlama","","cümleyi yorumlama, cümle yorumu, cümlenin içerik"],["Paragraf","Paragrafta Anlam (Ana Düşünce, Yardımcı Düşünce)","","paragraf, ana düşünce, yardımcı düşünce, paragrafın konusu, paragrafta anlam, parçadaki cümle"],["Paragraf","Paragrafın Yapısı","","paragrafın yapısı, paragraf tamamlama, paragrafta cümlelerin yeri, cümlelerin yerini değiştirme, akışı bozan, paragrafa cümle yerleştirme, paragrafı ikiye bölme"],["Paragraf","Anlatım Biçimleri ve Düşünceyi Geliştirme Yolları","","anlatım biçim, düşünceyi geliştirme, anlatım teknik, tanımlama, örnekleme, karşılaştırma"],["Ses Bilgisi","Ses Bilgisi (Ses Olayları)","","ses bilgisi, ses olay, ünlü uyumu, ünsüz benzeşmesi"],["Yazım ve Noktalama","Yazım Kuralları","","yazım, imla, bitişik ve ayrı yazılan, büyük harf"],["Yazım ve Noktalama","Noktalama İşaretleri","","noktalama"]],"10":[["Sözcük Yapısı","Kök ve Ekler (Yapım Ekleri, Çekim Ekleri)","","kök, yapım eki, çekim eki, ekler"],["Sözcük Yapısı","Sözcükte Yapı (Basit, Türemiş, Birleşik Sözcük)","","sözcükte yapı, basit sözcük, türemiş, birleşik sözcük"],["Sözcük Türleri","İsimler (Adlar)","","isim, isimler"],["Sözcük Türleri","İsim Tamlamaları","","tamlama, isim tamlaması"],["Sözcük Türleri","Sıfatlar (Ön Adlar)","","sıfat"],["Sözcük Türleri","Zamirler (Adıllar)","","zamir, adıl"],["Sözcük Türleri","Zarflar (Belirteçler)","","zarf, belirteç"],["Sözcük Türleri","Edat, Bağlaç ve Ünlem","","edat, bağlaç, ünlem"]],"11":[["Fiiller","Fiiller (Kip, Kişi, Anlam Özellikleri)","","fiil, kip, fiilde anlam"],["Fiiller","Ek Fiil","","ek fiil, ek eylem"],["Fiiller","Fiilimsiler (Eylemsiler)","","fiilimsi, eylemsi, isim fiil, sıfat fiil, zarf fiil"],["Fiiller","Fiilde Çatı","","çatı"],["Cümle Bilgisi","Cümlenin Ögeleri","","öge, cümlenin ögeleri, özne, yüklem, nesne, tümleç"]],"12":[["Cümle Bilgisi","Cümle Türleri","","cümle türleri, yüklemin yerine göre, yapısına göre cümle, anlamına göre cümle"],["Anlatım","Anlatım Bozuklukları","","anlatım bozukluğu, anlatım bozuklukları"]]},"Matematik":{"5":[["Sayılar ve Nicelikler","Çok Basamaklı Sayıları Okuma ve Yazma","MAT.5.1.1",""],["Sayılar ve Nicelikler","Basamak Değerlerini Çözümleme","MAT.5.1.1",""],["Sayılar ve Nicelikler","Doğal Sayılarla Dört İşlem İçeren Problem Çözme","MAT.5.1.2",""],["Geometrik Nicelikler","Dikdörtgenin Çevre Uzunluğu ve Alanı","MAT.5.1.2 MAT.5.4.1 MAT.5.4.2 MAT.5.4.4",""],["Sayılar ve Nicelikler","Kesirlerin Farklı Gösterimleri","MAT.5.1.3",""],["Sayılar ve Nicelikler","Kesirlerin Karşılaştırılması","MAT.5.1.3 MAT.5.1.4",""],["İşlemlerle Cebirsel Düşünme","Değişme-Birleşme ve Dağılma Özellikleri","MAT.5.2.1",""],["İşlemlerle Cebirsel Düşünme","İşlem Önceliği","MAT.5.2.2",""],["İşlemlerle Cebirsel Düşünme","Örüntüler","MAT.5.2.3",""],["İşlemlerle Cebirsel Düşünme","Temel Aritmetik İşlemler ve Algoritma","MAT.5.2.4",""],["Veriden Olasılığa","Öznel Olasılık","MAT.5.2.4 MAT.5.6.2",""],["Geometrik Şekiller","Temel Geometrik Çizimler ve İnşalar","MAT.5.3.1 MAT.5.3.2",""],["Geometrik Şekiller","Açı Ölçme","MAT.5.3.3 MAT.5.3.4",""],["Geometrik Şekiller","Çokgenler ve Çember","MAT.5.3.5 MAT.5.3.6 MAT.5.3.7",""],["İstatistiksel Araştırma Süreci","Kategorik Veri Dağılımları","MAT.5.5.1",""],["İşlemlerle Cebirsel Düşünme","Eşitliğin Korunumu","MAT.5.2.1",""]],"6":[["Sayılar ve Nicelikler","Bir Doğal Sayının Çarpanları ve Katları","MAT.6.1.1",""],["Sayılar ve Nicelikler","Bölünebilme Kriterleri","MAT.6.1.2","bölme, bölünebilme, kalan"],["Sayılar ve Nicelikler","Asal Sayılar ve Asal Çarpanlar","MAT.6.1.3",""],["Sayılar ve Nicelikler","Ondalık Gösterimleri Çözümleme","MAT.6.6.1 MAT.6.1.5",""],["Sayılar ve Nicelikler","Kesir-Bölme İlişkisi","MAT.6.1.6",""],["Sayılar ve Nicelikler","Kesirlerle Dört İşlem İçeren Problem Çözme","MAT.6.1.7",""],["Sayılar ve Nicelikler","Uzunluk Ölçme","MAT.6.1.7 MAT.6.1.8",""],["İşlemlerle Cebirsel Düşünme ve Değişimler","Bilinmeyen Nicelikler","MAT.6.2.1",""],["İşlemlerle Cebirsel Düşünme ve Değişimler","Örüntü","MAT.6.2.2",""],["İşlemlerle Cebirsel Düşünme ve Değişimler","Cebirsel İfadeler ve Algoritma","MAT.6.2.3",""],["Geometrik Şekiller","İki Paralel Doğrunun Bir Kesenile Oluşturduğu Açılar","MAT.6.3.1",""],["Geometrik Şekiller","Üçgenin Açıları","MAT.6.3.2 MAT.6.3.4",""],["Geometrik Şekiller","Yamuk, Paralelkenar, Eşkenar Dörtgen, Dikdörtgen ve Karenin Kenar, Açı ve Köşegen Özellikleri","MAT.6.3.3",""],["Geometrik Nicelikler","Uzunluk ve Alan Ölçme Birimleri Arasındaki İlişki","MAT.6.4.1",""],["Geometrik Nicelikler","Paralelkenar ve Üçgenin Alanı","MAT.6.4.2 MAT.6.4.3","üçgende alan, üçgenin alanı"],["Geometrik Nicelikler","Çemberin ve Çapın Uzunlukları Arasındaki İlişki","MAT.6.4.4",""],["Geometrik Nicelikler","Çemberde Merkez Açı ve Gördüğü Yay Uzunluğu","MAT.6.4.5",""],["İstatistiksel Araştırma Süreci","Kategorik ve Nicel (Kesikli) Veri Dağılımları","MAT.6.5.1",""],["İstatistiksel Araştırma Süreci","Kategorik ve Nicel (Sürekli) Veri Dağılımları","MAT.6.5.1",""],["Veriden Olasılığa","Deneysel Olasılık","MAT.6.6.1","olasılık"]],"7":[["Sayılar ve Nicelikler","Tam Sayılar","MAT.7.1.1",""],["Sayılar ve Nicelikler","Rasyonel Sayılar ve Farklı Temsilleri","MAT.7.1.2",""],["Sayılar ve Nicelikler","Rasyonel Sayılarda Karşılaştırma ve Sıralama","MAT.7.1.2 MAT.7.1.3",""],["Sayılar ve Nicelikler","Rasyonel Sayılarla İşlemler ve Problem Çözme","MAT.7.1.4",""],["Sayılar ve Nicelikler","Cisimlerin Farklı Yönlerden Görünümleri","MAT.7.1.4",""],["Sayılar ve Nicelikler","Oran Orantılı Durumlar","MAT.7.1.5",""],["Sayılar ve Nicelikler","Doğru Orantılı Durumlara İlişkin Problem Çözme","MAT.7.1.7",""],["Veriden Olasılığa","Teorik Olasılık","MAT.7.1.7 MAT.7.7.2","olasılık, koşullu olasılık"],["İşlemlerle Cebirsel Düşünme ve Değişimler","Cebirsel İfadelerle İşlemler","MAT.7.2.1",""],["İşlemlerle Cebirsel Düşünme ve Değişimler","Denklem ve Eşitsizlikler","MAT.7.2.1 MAT.7.2.2",""],["İşlemlerle Cebirsel Düşünme ve Değişimler","Sayı Özelliklerini İçeren İspatlar","MAT.7.2.3",""],["İşlemlerle Cebirsel Düşünme ve Değişimler","Cebirsel İfadelerle İşlemler ve Algoritma","MAT.7.2.4",""],["Dönüşüm","Yansıma Dönüşümü Orta Dikme ve Açıortay İnşası","MAT.7.3.1",""],["Geometrik Nicelikler","Dikdörtgenler Prizmasının Hacmi ve Yüzey Alanı","MAT.7.4.2 MAT.7.4.6",""],["Geometrik Nicelikler","Hacim Ölçme Birimleri","MAT.7.4.4",""],["İstatistiksel Araştırma Süreci","Kategorik ve Nicel (Sürekli) Veri Dağılımları","MAT.7.4.6 MAT.7.6.1 MAT.7.6.2",""],["Geometrik Nicelikler","Daire ve Daire Diliminin Alanı","MAT.7.4.7 MAT.7.4.8",""],["Geometrik Nicelikler","Eşkenar Dörtgen ve Yamuk","MAT.7.4.9 MAT.7.4.10",""],["Geometrik Şekiller","Üçgenlerde Kenarortay ve İnşası, Açıortay, Yükseklik","MAT.7.5.1",""],["Geometrik Şekiller","Üçgende Orta Dikme ve Kenarortay İnşası","MAT.7.5.2",""]],"8":[["Sayılar ve İşlemler","Çarpanlar ve Katlar","",""],["Sayılar ve İşlemler","Üslü İfadeler","",""],["Sayılar ve İşlemler","Kareköklü İfadeler","",""],["Veri İşleme","Veri Analizi","",""],["Olasılık","Basit Olayların Olma Olasılığı","",""],["Cebir","Cebirsel İfadeler ve Özdeşlikler","",""],["Cebir","Doğrusal Denklemler","",""],["Cebir","Eşitsizlikler","",""],["Geometri ve Ölçme","Üçgenler","",""],["Geometri ve Ölçme","Eşlik ve Benzerlik","",""],["Geometri ve Ölçme","Dönüşüm Geometrisi","",""],["Geometri ve Ölçme","Geometrik Cisimler","",""]],"9":[["Sayılar","Gerçek Sayıların Üslü ve Köklü Gösterimleri ile İşlemler","","gerçek sayılar, üslü sayı, köklü sayı"],["Sayılar","Gerçek Sayı Aralıkları ve Küme Sembolleri","","sayı aralığı, kümeler, aralık"],["Sayılar","Sayı Kümeleri ve İşlem Özellikleri","","sayı kümeleri, işlem özellikleri"],["Nicelikler ve Değişimler","Doğrusal Fonksiyonlar ve Nitel Özellikleri","","doğrusal fonksiyon, fonksiyon"],["Nicelikler ve Değişimler","Mutlak Değer Fonksiyonu","","mutlak değer, mutlak değer fonksiyonu"],["Nicelikler ve Değişimler","Doğrusal Denklem ve Eşitsizlikler İçeren Problemler","","denklem, eşitsizlik, birinci dereceden"],["Geometrik Şekiller","Üçgende Açı ve Kenar Özellikleri ve İlişkileri","","üçgen, açı, kenar, üçgende açılar"],["Eşlik ve Benzerlik","Geometrik Dönüşümler (Öteleme, Yansıma, Dönme)","","geometrik dönüşüm, öteleme, yansıma, dönme"],["Eşlik ve Benzerlik","Eşlik ve Benzerlik Koşulları, Benzer Üçgenler","","eşlik, benzerlik, benzer üçgen"],["Eşlik ve Benzerlik","Tales, Öklid ve Pisagor Teoremleri","","tales, öklid, pisagor teoremi"],["Algoritma ve Bilişim","Algoritma Temelli Problemler","","algoritma, çizge, şifreleme"],["Algoritma ve Bilişim","Mantık Bağlaçları ve Niceleyiciler","","mantık, bağlaç, niceleyici, önerme"],["İstatistiksel Araştırma Süreci","Tek Nicel Değişkenli Veri Dağılımları","","istatistik, veri dağılımı, nicel veri"],["Veriden Olasılığa","Deneysel ve Teorik Olasılık","","olasılık, deneysel olasılık, teorik olasılık"]],"10":[["Geometrik Şekiller","Dik Üçgende Trigonometrik Oranlar ve Özdeşlikler","","trigonometri, dik üçgen, trigonometrik oran, özdeşlik"],["Geometrik Şekiller","Üçgende Yardımcı Elemanlar, Üçgenin Alanı","","üçgende yardımcı elemanlar, açıortay, kenarortay, üçgenin alanı"],["Geometrik Şekiller","Sinüs ve Kosinüs Teoremleri","","sinüs teoremi, kosinüs teoremi"],["İstatistiksel Araştırma Süreci","İki Kategorik Değişkenli Veriler","","istatistik, kategorik veri"],["Sayılar","Asal Çarpanlar, Bölenler, EBOB-EKOK","","asal çarpan, bölen, ebob, ekok, obeb, okek"],["Sayılar","Bölünebilme","","bölünebilme, bölme"],["Nicelikler ve Değişimler","Fonksiyon Olma Şartları","","fonksiyon, fonksiyon olma şartları"],["Nicelikler ve Değişimler","Karesel Fonksiyon ve Nitel Özellikleri","","karesel fonksiyon, parabol, ikinci dereceden"],["Nicelikler ve Değişimler","Karekök ve Rasyonel Fonksiyonlar","","karekök fonksiyonu, rasyonel fonksiyon"],["Nicelikler ve Değişimler","Ters Fonksiyonlar","","ters fonksiyon"],["Nicelikler ve Değişimler","Fonksiyonlarla İfade Edilen Denklem ve Eşitsizlik Problemleri","","denklem, eşitsizlik, ikinci dereceden denklem"],["Sayma, Algoritma ve Bilişim","Sayma Stratejileri (Permütasyon, Kombinasyon)","","sayma, permütasyon, kombinasyon"],["Sayma, Algoritma ve Bilişim","Cebirsel ve Fonksiyonel İşlemlerin Algoritmik Yapısı","","cebirsel işlem, algoritma"],["Analitik İnceleme","Noktanın Analitik İncelenmesi","","analitik geometri, nokta, koordinat"],["Analitik İnceleme","Doğrunun Analitik İncelenmesi","","doğrunun analitiği, eğim, doğru denklemi"],["Veriden Olasılığa","Koşullu Olasılık ve Bayes Teoremi","","koşullu olasılık, bayes teoremi"]],"11":[["İstatistiksel Araştırma Süreci","İki Nicel Değişkenli Veriler (Korelasyon)","","istatistik, nicel veri, korelasyon"],["Geometrik Şekiller","Dörtgenlerin Özellikleri ve Özel Dörtgenler","","dörtgen, özel dörtgenler, paralelkenar, yamuk, eşkenar dörtgen, deltoid"],["Geometrik Şekiller","Çokgenlerin Sınıflandırılması ve Özellikleri","","çokgen, dışbükey çokgen"],["Nicelikler ve Değişimler","Trigonometrik Fonksiyonlar ve Denklemler","","trigonometrik fonksiyon, trigonometri, trigonometrik denklem"],["Nicelikler ve Değişimler","Üstel Fonksiyonlar","","üstel fonksiyon"],["Nicelikler ve Değişimler","Logaritmik Fonksiyonlar","","logaritma, logaritmik fonksiyon"],["Nicelikler ve Değişimler","Üstel ve Logaritmik Denklem ve Eşitsizlikler","","üstel denklem, logaritmik denklem, eşitsizlik"],["Nicelikler ve Değişimler","Fonksiyonların Bileşkesi ve Fonksiyonlarda Dört İşlem","","bileşke fonksiyon, fonksiyonlarda işlem"]],"12":[["Sayılar ve Cebir","Üstel ve Logaritmik Fonksiyonlar","12.1.1.1 12.1.2.1 12.1.2.2 12.1.2.3 12.1.3.1 12.1.3.2",""],["Sayılar ve Cebir","Diziler","12.2.1.1 12.2.1.2 12.2.1.3 12.2.1.4","dizi, aritmetik dizi, geometrik dizi, seri"],["Geometri","Trigonometri","12.3.1.1 12.3.1.2 12.3.2.1","toplam fark formülleri, yarım açı, trigonometrik denklem"],["Geometri","Dönüşümler","12.4.1.1 12.4.1.2","analitik düzlemde dönüşüm"],["Sayılar ve Cebir","Türev","12.5.1.1 12.5.1.2 12.5.1.3 12.5.2.1 12.5.2.2 12.5.2.3 12.5.2.4 12.5.3.1 12.5.3.2 12.5.3.3 12.5.3.4","limit, süreklilik, türev, maksimum minimum, teğet"],["Sayılar ve Cebir","İntegral","12.6.1.1 12.6.1.2 12.6.2.1 12.6.2.2 12.6.2.3 12.6.2.4","integral, belirli integral, belirsiz integral, alan hesabı"],["Geometri","Analitik Geometri","12.7.1.1 12.7.1.2","çemberin analitik incelemesi, çember ve daire, doğrunun analitik incelemesi, analitik, katı cisim, prizma, piramit, silindir, koni, küre, polinom"],["Üstel ve Logaritmik Fonksiyonlar","Logaritma Fonksiyonu","",""],["Diziler","Aritmetik Dizi","",""],["Diziler","Geometrik Dizi","",""],["Trigonometri","Toplam-Fark ve İki Kat Açı Formülleri","",""],["Türev","Limit ve Süreklilik","",""],["Türev","Anlık Değişim Oranı ve Türev","",""],["Türev","Türevin Uygulamaları (Maksimum-Minimum)","","limit, süreklilik, türev, maksimum minimum, teğet"],["Analitik Geometri","Çemberin Analitik İncelemesi","",""]]},"Fen Bilimleri":{"5":[["Gökyüzündeki Komşularımız ve Biz","Güneş","FB.5.1.1",""],["Gökyüzündeki Komşularımız ve Biz","Ay","FB.5.1.2 FB.5.1.3",""],["Gökyüzündeki Komşularımız ve Biz","Dünya’mız ve Gökyüzündeki Komşularımız","FB.5.1.4",""],["Kuvveti Tanıyalım","Kuvvet ve Kuvvetin Ölçülmesi","FB.5.2.1 FB.5.2.2",""],["Kuvveti Tanıyalım","Kütle ve Ağırlık İlişkisi","FB.5.2.2 FB.5.2.3",""],["Kuvveti Tanıyalım","Sürtünme Kuvveti","FB.5.2.4",""],["Canlıların Yapısına Yolculuk","Hücre ve Organelleri","FB.5.3.1 FB.5.3.2",""],["Canlıların Yapısına Yolculuk","Destek ve Hareket Sistemi","FB.5.3.3 FB.5.3.4",""],["Işığın Dünyası","Işığın Yayılması","FB.5.4.1",""],["Işığın Dünyası","Madde ve Işık","FB.5.4.2",""],["Işığın Dünyası","Tam Gölgenin Oluşumu","FB.5.4.2 FB.5.4.3",""],["Maddenin Doğası","Maddenin Tanecikli Yapısı","FB.5.5.1",""],["Maddenin Doğası","Isı ve Sıcaklık","FB.5.5.2 FB.5.5.3",""],["Maddenin Doğası","Maddenin Hâl Değişimi","FB.5.5.4",""],["Maddenin Doğası","Madde ve Isı","FB.5.5.4 FB.5.5.5",""],["Yaşamımızdaki Elektrik","Devre Elemanlarının Sembollerle Gösterimi ve Devre Şemaları","FB.5.6.1",""],["Yaşamımızdaki Elektrik","Devre Elemanlarının Sembollerle Gösterimi ve Devre Şemalar","FB.5.6.2",""],["Yaşamımızdaki Elektrik","Basit Bir Elektrik Devresinde Ampul Parlaklığını Etkileyen Değişkenler","FB.5.6.3",""],["Sürdürülebilir Yaşam ve Geri Dönüşüm","Evsel Atıklar ve Geri Dönüşüm","FB.5.7.1 FB.5.7.2",""]],"6":[["Güneş Sistemi ve Tutulmalar","Güneş Sistemi","FB.6.1.1",""],["Güneş Sistemi ve Tutulmalar","Güneş ve Ay Tutulmaları","FB.6.1.2 FB.6.1.3",""],["Kuvvetin Etkisinde Hareket","Bileşke Kuvvet","FB.6.2.1 FB.6.2.2",""],["Kuvvetin Etkisinde Hareket","Sabit Süratli ve Sabit Hızlı Hareket","FB.6.2.3",""],["Canlılarda Sistemler","Bitki ve Hayvanlarda Üreme, Büyüme ve Gelişme","FB.6.2.3 FB.6.3.2 FB.6.3.3 FB.6.3.4",""],["Canlılarda Sistemler","Denetleyici ve Düzenleyici Sistemler","FB.6.3.6 FB.6.3.7",""],["Işığın Yansıması ve Renkler","Işığın Yansıması","FB.6.3.9 FB.6.4.2",""],["Işığın Yansıması ve Renkler","Aynalar","FB.6.4.3",""],["Işığın Yansıması ve Renkler","Işığın Soğurulması","FB.6.4.4 FB.6.4.5 FB.6.4.6",""],["Maddenin Ayırt Edici Özellikleri","Genleşme ve Büzülme","FB.6.4.7 FB.6.5.1",""],["Maddenin Ayırt Edici Özellikleri","Maddenin Hâl Değişim Noktaları","FB.6.5.2",""],["Maddenin Ayırt Edici Özellikleri","Yoğunluk","FB.6.5.3 FB.6.5.4 FB.6.5.5",""],["Elektriğin İletimi ve Direnç","Elektriğin İletimi","FB.6.5.6 FB.6.6.1",""],["Elektriğin İletimi ve Direnç","Elektriksel Direnç ve Bağlı Olduğu Faktörler","FB.6.6.2 FB.6.6.3",""],["Sürdürülebilir Yaşam ve Etkileşim","Biyoçeşitlilik","FB.6.7.1 FB.6.7.2",""],["Sürdürülebilir Yaşam ve Etkileşim","İnsan ve Çevre Etkileşimi","FB.6.7.3 FB.6.7.4",""]],"7":[["Uzay Çağı","Türkiye ve Uzay Araştırmaları","FB.7.1.1 FB.7.1.2",""],["Uzay Çağı","Uzayda Neler Var?","FB.7.1.4 FB.7.1.5",""],["Kuvvet ve Enerjiyi Keşfedelim","Kuvvet, İş ve Enerji İlişkisi","FB.7.2.1 FB.7.2.2",""],["Kuvvet ve Enerjiyi Keşfedelim","Enerji Dönüşümleri","FB.7.2.2 FB.7.2.3",""],["Vücudumuzdaki Sistemler","Sindirim Sistemi","FB.7.3.1",""],["Vücudumuzdaki Sistemler","Dolaşım Sistemi","FB.7.3.3",""],["Vücudumuzdaki Sistemler","Solunum Sistemi","FB.7.3.5 FB.7.3.6",""],["Vücudumuzdaki Sistemler","Boşaltım Sistemi","FB.7.3.7 FB.7.3.8",""],["Işığın Kırılması ve Mercekler","Işığın Kırılması","FB.7.4.1",""],["Işığın Kırılması ve Mercekler","Mercekler","FB.7.4.2 FB.7.4.3",""],["Maddenin Doğasına Yolculuk","Maddenin Tanecikli Yapısı","FB.7.5.1",""],["Maddenin Doğasına Yolculuk","Saf Maddeler","FB.7.5.3 FB.7.5.4 FB.7.5.5 FB.7.5.6 FB.7.5.7",""],["Maddenin Doğasına Yolculuk","Karışımlar","FB.7.5.8 FB.7.5.9",""],["Maddenin Doğasına Yolculuk","Karışımların Ayrılması","FB.7.5.10",""],["Elektriklenme","Elektrik Yükleri ve Elektriklenme","FB.7.6.1 FB.7.6.2 FB.7.6.3",""],["Sürdürülebilir Yaşam ve Enerji","Besin Zinciri ve Enerji Akışı","FB.7.7.1",""],["Sürdürülebilir Yaşam ve Enerji","Sürdürülebilir Yaşam","FB.7.7.1 FB.7.7.2",""]],"8":[["Mevsimler ve İklim","Mevsimlerin Oluşumu","",""],["Mevsimler ve İklim","İklim ve Hava Hareketleri","",""],["Dna ve Genetik Kod","DNA ve Genetik Kod","",""],["Dna ve Genetik Kod","Kalıtım","",""],["Dna ve Genetik Kod","Mutasyon ve Modifikasyon","",""],["Dna ve Genetik Kod","Adaptasyon (Çevreye Uyum)","",""],["Dna ve Genetik Kod","Biyoteknoloji","",""],["Basınç","Basınç","",""],["Madde ve Endüstri","Periyodik Sistem","",""],["Madde ve Endüstri","Fiziksel ve Kimyasal Değişimler","",""],["Madde ve Endüstri","Kimyasal Tepkimeler","",""],["Madde ve Endüstri","Asitler ve Bazlar","",""],["Madde ve Endüstri","Maddenin Isı ile Etkileşimi","",""],["Madde ve Endüstri","Türkiye’de Kimya Endüstrisi","",""],["Basit Makineler","Basit Makineler","",""],["Enerji Dönüşümleri ve Çevre Bilimi","Besin Zinciri ve Enerji Akışı","",""],["Enerji Dönüşümleri ve Çevre Bilimi","Enerji Dönüşümleri","",""],["Enerji Dönüşümleri ve Çevre Bilimi","Madde Döngüleri ve Çevre Sorunları","",""],["Enerji Dönüşümleri ve Çevre Bilimi","Sürdürülebilir Kalkınma","",""],["Elektrik Yükleri ve Elektrik Enerjisi","Elektrik Yükleri ve Elektriklenme","",""],["Elektrik Yükleri ve Elektrik Enerjisi","Elektrik Yüklü Cisimler","",""],["Elektrik Yükleri ve Elektrik Enerjisi","Elektrik Enerjisinin Dönüşümü","",""]]},"Sosyal Bilgiler":{"5":[["Birlikte Yaşamak","Gruplar ve Roller","SB.5.1.1",""],["Birlikte Yaşamak","Kültürel Özelliklere Saygı ve Birlikte Yaşama Kültürü","SB.5.1.2",""],["Birlikte Yaşamak","Yardımlaşma ve Dayanışma Faaliyetlerinin Toplumsal Birliğe Etkisi","SB.5.1.3",""],["Evimiz Dünya","Yaşadığı İlin Göreceli Konumu","SB.5.2.1",""],["Evimiz Dünya","Yaşadığı İlde Doğal ve Beşerî Çevredeki Değişim","SB.5.2.2",""],["Evimiz Dünya","Yaşadığı İlde Meydana Gelebilecek Afetlerin Etkileri","SB.5.2.3",""],["Evimiz Dünya","Ülkemize Komşu Devletler","SB.5.2.4",""],["Ortak Mirasımız","Ortak Miras Ögeleri","SB.5.3.1",""],["Ortak Mirasımız","Anadolu’nun İlk Yerleşim Yerlerinde Sosyal Hayat","SB.5.3.2",""],["Ortak Mirasımız","Mezopotamya ve Anadolu Medeniyetlerinin Ortak Mirasa Katkıları","SB.5.3.3",""],["Yaşayan Demokrasimiz","Demokrasi ve Cumhuriyet Kavramının Temel Nitelikleri","SB.5.4.1",""],["Yaşayan Demokrasimiz","Etkin Vatandaşın Özellikleri ve Önemi","SB.5.4.2",""],["Yaşayan Demokrasimiz","Temel Haklar, Sorumluluklar ve Önemi","SB.5.4.3",""],["Yaşayan Demokrasimiz","İhtiyaç Durumunda veya Sorunların Çözümünde Başvurulabilecek Kurumlar","SB.5.4.4",""],["Hayatımızdaki Ekonomi","Kaynakların Verimli Kullanımı","SB.5.5.1",""],["Hayatımızdaki Ekonomi","Bütçe Oluşturma","SB.5.5.2",""],["Hayatımızdaki Ekonomi","Yaşadığım İldeki Ekonomik Faaliyetler","SB.5.5.3",""],["Teknoloji ve Sosyal Bilimler","Teknolojik Gelişmelerin Toplum Hayatına Etkileri","SB.5.6.1",""],["Teknoloji ve Sosyal Bilimler","Teknolojik Ürünlerin Bilinçli Kullanımı","SB.5.6.2",""]],"6":[["Birlikte Yaşamak","Zaman İçinde Değişen Gruplar ve Roller","SB.6.1.1",""],["Birlikte Yaşamak","Kültürel Bağlarımızın ve Millî Değerlerimizin Toplumsal Birlikteliğe Etkisi","SB.6.1.1 SB.6.1.2",""],["Birlikte Yaşamak","Toplumsal Sorunlar ve Çözümler Önerileri","SB.6.1.3",""],["Evimiz Dünya","Ülkemizin, Kıtaların ve Okyanusların Konum Özellikleri","SB.6.2.1",""],["Evimiz Dünya","Doğal ve Beşerî Çevre Özellikleri Arasındaki İlişki","SB.6.2.2",""],["Evimiz Dünya","Ülkemizin Türk Dünyasıyla Kültürel İş birlikleri","SB.6.2.3",""],["Ortak Mirasımız","Türkistan’da Kurulan İlk Türk Devletlerinin Medeniyetimize Katkıları","SB.6.3.1",""],["Ortak Mirasımız","VII-XIII. Yüzyıllar Arasında İslam Medeniyetinin İnsanlığın Ortak Mirasına Katkıları","SB.6.3.2",""],["Ortak Mirasımız","İslamiyet’in Kabulüyle Türklerin Sosyal ve Kültürel Hayatlarında Meydana Gelen Değişimler","SB.6.3.3",""],["Ortak Mirasımız","XI- XIII. Yüzyıllar Arasında Meydana Gelen Askerî Mücadelelerin Anadolu’nun Türkleşmesi ve İslamlaşmasına Katkıları","SB.6.3.4",""],["Yaşayan Demokrasimiz","Temel Hak ve Sorumlulukların Toplumsal Düzenin Sürdürülmesindeki Önemi","SB.6.4.1 SB.6.4.2",""],["Yaşayan Demokrasimiz","Yönetimin Karar Alma Sürecini Etkileyen Unsurlar","SB.6.4.1",""],["Yaşayan Demokrasimiz","Dijitalleşme ve Teknolojik Gelişmelerin Vatandaşlık Hak ve Sorumluluklarına Etkileri","SB.6.4.3",""],["Hayatımızdaki Ekonomi","Ülkemizin Kaynakları ve Ekonomik Faaliyetler","SB.6.5.1",""],["Hayatımızdaki Ekonomi","Ekonomik Faaliyetler ve Meslekler","SB.6.5.1 SB.6.5.2",""],["Hayatımızdaki Ekonomi","Tasarlanan Bir Ürünün Yatırım ve Pazarlama Süreci","SB.6.5.3",""],["Teknoloji ve Sosyal Bilimler","Ulaşım ve İletişim Teknolojilerinin Kültürel Etkileşimdeki Rolü","SB.6.6.1",""],["Teknoloji ve Sosyal Bilimler","Telif ve Patent Süreci","SB.6.6.2",""]],"7":[["Birlikte Yaşamak","Gruplarda ve Sosyal Hayatta İletişimin Önemi","",""],["Birlikte Yaşamak","Özel Gereksinimli Bireyler İçin Fırsat Eşitliği","SB.7.1.2",""],["Birlikte Yaşamak","Millî Meseleler Karşısında Türk Toplumunun Tutum ve Davranışları","SB.7.1.3",""],["Evimiz Dünya","Küreselleşmenin İnsan ve Toplum Hayatına Etkisi","SB.7.2.1",""],["Evimiz Dünya","Bölgesel ve Küresel Sorunların Çözümünde Ülkemizin Rolü","SB.7.2.2",""],["Ortak Mirasımız","Osmanlı Devleti’nin Cihan Devleti Hâline Gelmesini Sağlayan Politikalar","SB.7.3.1",""],["Ortak Mirasımız","Osmanlı Devleti’nin Uygulamaya Koyduğu Yenilikler","SB.7.3.2",""],["Ortak Mirasımız","Osmanlı Kültür ve Medeniyeti","SB.7.3.3",""],["Yaşayan Demokrasimiz","Türkiye Cumhuriyeti’nin Nitelikleri","SB.7.4.1",""],["Yaşayan Demokrasimiz","Türkiye Cumhuriyeti’nin Yönetim Yapısı","SB.7.4.2",""],["Yaşayan Demokrasimiz","Ülkemizde Demokrasinin Gelişimi","SB.7.4.3",""],["Yaşayan Demokrasimiz","Demokrasinin Uygulanma Sürecinde Karşılaşılan Sorunlar","SB.7.4.4",""],["Hayatımızdaki Ekonomi","Millî Kalkınma Hamleleri","SB.7.5.1",""],["Hayatımızdaki Ekonomi","Ekonomik Gelişmişlik ile Üretim, Dağıtım ve Tüketim Arasındaki Döngü","SB.7.5.2",""],["Teknoloji ve Sosyal Bilimler","Bilimsel ve Teknolojik Gelişmelerin Gelecekteki Hayata Etkisi","SB.7.6.1",""],["Teknoloji ve Sosyal Bilimler","Sosyal Bilimlerin Çalışma Alanları","SB.7.6.2",""],["Teknoloji ve Sosyal Bilimler","Toplumsal Hayatta Karşılaşılabilecek Problemlere Çözüm Üretme","SB.7.6.3",""]]},"T.C. İnkılap Tarihi ve Atatürkçülük":{"8":[["Bir Kahraman Doğuyor","Bir Kahraman Doğuyor","İTA.8.1.1 İTA.8.1.2 İTA.8.1.3 İTA.8.1.4",""],["Millî Uyanış: Bağımsızlık Yolunda Atılan Adımlar","Bağımsızlık Yolunda Atılan Adımlar","İTA.8.2.1 İTA.8.2.2 İTA.8.2.3 İTA.8.2.4 İTA.8.2.5 İTA.8.2.6 İTA.8.2.7 İTA.8.2.8",""],["Millî Bir Destan: ya İstiklal ya Ölüm!","Ya İstiklal ya Ölüm!","İTA.8.3.1 İTA.8.3.2 İTA.8.3.3 İTA.8.3.5 İTA.8.3.6 İTA.8.3.7",""],["Atatürkçülük ve Çağdaşlaşan Türkiye","Atatürkçülük ve Çağdaşlaşan Türkiye","İTA.8.4.1 İTA.8.4.2 İTA.8.4.4 İTA.8.4.6 İTA.8.4.8 İTA.8.4.9",""],["Demokratikleşme Çabaları","Demokratikleşme Çabaları","İTA.8.5.1 İTA.8.5.2 İTA.8.5.3",""],["Atatürk Dönemi Türk Dış Politikası","Atatürk Dönemi Türk Dış Politikası","İTA.8.6.1 İTA.8.6.2 İTA.8.6.3",""],["Atatürk’ün Ölümü ve Sonrası","Atatürk’ün Ölümü ve Sonrası","İTA.8.7.1 İTA.8.7.2 İTA.8.7.3 İTA.8.7.5",""]]},"İngilizce":{"5":[["School Life","School Life","",""],["Classroom Life","Classroom Life","",""],["Personal Life","Personal Life","",""],["Family Life","Family Life","",""],["Life In The Neighbourhood And City","Life In The Neighbourhood And City","",""],["Life In The World","Life In The World","",""],["Life In Nature","Life In Nature","",""],["Life In The Universe And Future","Life In The Universe And Future","",""]],"6":[["School Life","School Life","",""],["Classroom Life","Classroom Life","",""],["Personal Life","Personal Life","",""],["Family Life","Family Life","",""],["Life In The Neighbourhood And City","Life In The Neighbourhood And City","",""],["Life In The World And Culture","Life In The World And Culture","",""],["Life In Nature","Life In Nature","",""],["Life In The Universe And Future","Life In The Universe And Future","",""]],"7":[["Appearance And Personality","Appearance And Personality","",""],["Sports","Sports","",""],["Biographies","Biographies","",""],["Wild Animals","Wild Animals","",""],["Television","Television","",""],["Celebrations","Celebrations","",""],["Dreams","Dreams","",""],["Public Buildings","Public Buildings","",""],["Environment","Environment","",""],["Planets","Planets","",""]],"8":[["Friendship","Friendship","",""],["Teen Life","Teen Life","",""],["In The Kitchen","In The Kitchen","",""],["On The Phone","On The Phone","",""],["The Internet","The Internet","",""],["Adventures","Adventures","",""],["Tourism","Tourism","",""],["Chores","Chores","",""],["Science","Science","",""],["Natural Forces","Natural Forces","",""]],"9":[["School Life","School Life","",""],["Classroom Life","Classroom Life","",""],["Personal Life: Physical Appearance & Personality","Physical Appearance & Personality","",""],["Family Life","Family Life","",""],["Life In The House & Neighbourhood","Life In The House & Neighbourhood","",""],["Life In The City & Country","Life In The City & Country","",""],["Life In The World & Nature","Life In The World & Nature","",""],["Life In The Universe & Future","Life In The Universe & Future","",""]],"10":[["School Life & Education","School Life & Education","",""],["Classroom Life & Learning","Classroom Life & Learning","",""],["Personal Life And Well-Being","Personal Life And Well-Being","",""],["Family Life & Home","Family Life & Home","",""],["Life In The Neighbourhood, City & Social Life","Life In The Neighbourhood, City & Social Life","",""],["Life In The World & Culture","Life In The World & Culture","",""],["Life In Nature & Global Problems","Life In Nature & Global Problems","",""],["Life In The Universe & The Future","Life In The Universe & The Future","",""]],"11":[["Future Jobs","Future Jobs","",""],["Hobbies And Skills","Hobbies And Skills","",""],["Hard Times","Hard Times","",""],["What A Life","What A Life","",""],["Back To The Past","Back To The Past","",""],["Open Your Heart","Open Your Heart","",""],["Facts About Turkey","Facts About Turkey","",""],["Sports","Sports","",""],["My Friends","My Friends","",""],["Values And Norms","Values And Norms","",""]],"12":[["Music","Music","",""],["Friendship","Friendship","",""],["Human Rights","Human Rights","",""],["Coming Soon","Coming Soon","",""],["Psychology","Psychology","",""],["Favors","Favors","",""],["New Stories","New Stories","",""],["Alternative Energy","Alternative Energy","",""],["Technology","Technology","",""],["Manners","Manners","",""]]},"Türk Dili ve Edebiyatı":{"9":[["Sözün İnceliği","Şiir, Deneme ve Mülakat Türleri","","şiir, deneme, mülakat, edebî dil, imge"],["Sözün İnceliği","Ses Bilgisi; Yazım ve Noktalama","","ses bilgisi, ses olayları, yazım, noktalama"],["Anlam Arayışı","Hikâye, Anı (Hatıra) ve Şiir","","hikâye, anı, hatıra, şiir, istiklal marşı"],["Anlam Arayışı","Ses Bilgisi Uygulamaları","","ses bilgisi, ünlü, ünsüz"],["Anlamın Yapı Taşları","Makale, Gezi Yazısı ve Şiir","","makale, gezi yazısı, şiir"],["Anlamın Yapı Taşları","Sözcükte Yapı (Şekil Bilgisi); Yazım ve Noktalama","","sözcükte yapı, şekil bilgisi, kök, ek, yazım, noktalama"],["Dilin Zenginliği","Roman, Tiyatro, Eleştiri ve Otobiyografi","","roman, tiyatro, eleştiri, otobiyografi, biyografi"],["Dilin Zenginliği","Anlatım Bozuklukları; Yazım ve Noktalama","","anlatım bozukluğu, yazım, noktalama"]],"10":[["Sözün Ezgisi","Sözlü Gelenek: Koşuk, Türkü, Koşma, Ninni ve Masal","","koşuk, türkü, koşma, ninni, masal, sözlü edebiyat, islamiyet öncesi"],["Sözün Ezgisi","İsim ve Sıfat","","isim, sıfat"],["Kelimelerin Ritmi","Gazel, Saf Şiir, Kaside ve Söyleşi","","gazel, kaside, saf şiir, söyleşi, divan edebiyatı"],["Kelimelerin Ritmi","Edat, Bağlaç ve Zamir","","edat, bağlaç, zamir"],["Dünden Bugüne","Destan, Halk Hikâyesi, Mesnevi ve Fabl","","destan, halk hikâyesi, mesnevi, fabl"],["Dünden Bugüne","Zarf","","zarf, belirteç"],["Nesillerin Mirası","Dede Korkut Hikâyeleri; Tanzimat, Servetifünun, Fecriati ve Millî Edebiyat","","dede korkut, tanzimat, servetifünun, fecriati, millî edebiyat, roman, şiir"],["Nesillerin Mirası","Fiil","","fiil, eylem"]],"11":[["Bir Diyeceğim Var!","Mektup, E-posta ve Karagöz (Geleneksel Tiyatro)","","mektup, e-posta, karagöz, geleneksel tiyatro"],["Bir Diyeceğim Var!","Fiil ve Ek Fiil","","fiil, ek fiil"],["Kültür Yolculuğu","Türk Dünyası Edebiyatı; Divanu Lugati't-Türk ve Anı","","türk dünyası edebiyatı, divanu lugati't-türk, anı, geçiş dönemi"],["Kültür Yolculuğu","Fiilimsi (Eylemsi)","","fiilimsi, eylemsi"],["Yaşamın İzinde","Roman, Biyografi ve Tezkire","","roman, biyografi, tezkire"],["Yaşamın İzinde","Cümlenin Ögeleri","","cümlenin ögeleri, özne, yüklem, nesne"],["Hayatın Aynası","Tiyatro, Hikâye ve Belgesel","","tiyatro, hikâye, belgesel, modern tiyatro"],["Hayatın Aynası","Cümle Türleri; İsim Tamlamaları","","cümle türleri, isim tamlaması"]],"12":[["Cumhuriyet Dönemi Türk Edebiyatı","Cumhuriyet Dönemi Şiiri (1923-1960)","","cumhuriyet dönemi şiir, saf şiir, öz şiir, hececiler"],["Cumhuriyet Dönemi Türk Edebiyatı","Garip Akımı","","garip"],["Cumhuriyet Dönemi Türk Edebiyatı","İkinci Yeni","","ikinci yeni"],["Cumhuriyet Dönemi Türk Edebiyatı","Cumhuriyet Dönemi Hikâye ve Roman","",""],["Cumhuriyet Dönemi Türk Edebiyatı","1960 Sonrası Türk Edebiyatı","",""],["Edebî Türler","Tiyatro","","tiyatro, dram, trajedi, komedi"],["Edebî Türler","Söylev (Nutuk)","",""],["Edebî Akımlar","Batı Edebiyatında Edebî Akımlar","","edebi akım, klasisizm, romantizm, realizm, natüralizm, sembolizm, parnasizm"]]},"Fizik":{"9":[["Fizik Bilimi ve Kariyer Keşfi","Fizik Biliminin Alt Dalları","","fizik bilimi, alt dalları"],["Fizik Bilimi ve Kariyer Keşfi","Fizik Bilimine Yön Verenler, Kariyer Keşfi","","fizik bilimine yön verenler, kariyer"],["Kuvvet ve Hareket","Skaler ve Vektörel Nicelikler, Vektörler","","skaler, vektörel, vektör, nicelik"],["Kuvvet ve Hareket","Doğadaki Temel Kuvvetler","","temel kuvvetler, doğadaki kuvvetler"],["Kuvvet ve Hareket","Hareket ve Hareket Türleri","","hareket, hareket türleri"],["Akışkanlar","Sıvılarda Basınç, Açık Hava Basıncı","","basınç, sıvılarda basınç, açık hava basıncı"],["Akışkanlar","Kaldırma Kuvveti","","kaldırma kuvveti"],["Akışkanlar","Bernoulli İlkesi","","bernoulli ilkesi"],["Enerji","İç Enerji, Isı ve Sıcaklık, Hâl Değişimi","","iç enerji, ısı, sıcaklık, hâl değişimi, öz ısı"],["Enerji","Isıl Denge, Isı Aktarım Yolları, Isı İletim Hızı","","ısıl denge, ısı aktarımı, ısı iletimi"]],"10":[["Kuvvet ve Hareket","Sabit Hızlı Hareket, Bir Boyutta Sabit İvmeli Hareket","","sabit hızlı hareket, sabit ivmeli hareket"],["Enerji","İş, Enerji ve Güç","","iş, enerji, güç"],["Enerji","Enerji Biçimleri, Mekanik Enerji","","enerji biçimleri, mekanik enerji, potansiyel enerji, kinetik enerji"],["Enerji","Enerji Kaynakları","","enerji kaynakları, yenilenebilir enerji"],["Elektrik","Elektrik Akımı, Ohm Yasası","","elektrik akımı, ohm yasası, gerilim, direnç"],["Elektrik","Dirençlerin ve Üreteçlerin Bağlanması","","direnç, üreteç, seri bağlama, paralel bağlama"],["Elektrik","Elektrik Akımının Tehlikeleri ve Topraklamanın Önemi","","elektrik tehlikesi, topraklama"],["Dalgalar","Dalgaların Temel Kavramları ve Sınıflandırılması","","dalga, periyodik hareket, dalga türleri"],["Dalgalar","Dalgaların Yayılma Süratini Etkileyen Etmenler","","dalga sürati, yayılma hızı"],["Dalgalar","Su Dalgalarında Yansıma ve Kırılma","","su dalgaları, yansıma, kırılma"],["Dalgalar","Rezonans ve Deprem","","rezonans, deprem"]],"11":[["Kuvvet ve Hareket","Serbest Düşme, İki Boyutta Sabit İvmeli Hareket","","serbest düşme, iki boyutta hareket, atış hareketi"],["Kuvvet ve Hareket","Newton'ın Hareket Yasaları","","newton yasaları, dinamik"],["Kuvvet ve Hareket","Sürtünme Kuvveti, Limit Hız","","sürtünme kuvveti, limit hız"],["Kuvvet ve Hareket","Düzgün Çembersel Hareket","","çembersel hareket, merkezcil kuvvet"],["Elektrik ve Manyetizma","Elektriksel Kuvvet ve Elektriksel Alan","","elektriksel kuvvet, elektrik alan, coulomb yasası"],["Elektrik ve Manyetizma","Manyetik Alan ve Manyetik Kuvvet","","manyetik alan, manyetik kuvvet"],["Elektrik ve Manyetizma","İndüksiyon Akımı, Transformatörler","","indüksiyon, transformatör, alternatif akım"],["Optik","Işık Şiddeti, Işık Akısı ve Aydınlanma","","ışık şiddeti, ışık akısı, aydınlanma"],["Optik","Düzlem ve Küresel Aynalar","","düzlem ayna, küresel ayna, görüntü"],["Optik","Kırılma, Görünür Derinlik, Fiber Optik","","kırılma, görünür derinlik, fiber optik"],["Optik","Prizmalar ve Mercekler","","prizma, mercek"]],"12":[["Çembersel Hareket","Düzgün Çembersel Hareket","12.1.1.1","çembersel hareket, merkezcil kuvvet"],["Çembersel Hareket","Dönerek Öteleme Hareketi","12.1.2.1","tork, denge, ağırlık merkezi, kütle merkezi, basit makine"],["Çembersel Hareket","Açısal Momentum","12.1.3.1","momentum, itme"],["Çembersel Hareket","Kütle Çekim Kuvveti","12.1.4.1 12.1.4.3",""],["Çembersel Hareket","Kepler Kanunları","12.1.4.3 12.1.5.1",""],["Basit Harmonik Hareket","Basit Harmonik Hareket","12.1.5.1 12.2.1.1 12.2.1.5","basit harmonik hareket, sarkaç"],["Dalga Mekaniği","Dalgalarda Kırınım, Girişim ve Doppler Olayı","12.2.1.5 12.3.1.2 12.3.1.6",""],["Dalga Mekaniği","Elektromanyetik Dalgalar","12.3.2.1",""],["Atom Fiziğine Giriş ve Radyoaktivite","Atom Kavramının Tarihsel Gelişimi","12.4.1.1 12.4.1.3","atom modelleri"],["Atom Fiziğine Giriş ve Radyoaktivite","Büyük Patlama ve Evrenin Oluşumu","12.4.1.3 12.4.2.2",""],["Atom Fiziğine Giriş ve Radyoaktivite","Radyoaktivite","12.4.3.1 12.4.3.4",""],["Modern Fizik","Özel Görelilik","12.4.3.4 12.5.1.2",""],["Modern Fizik","Kuantum Fiziğine Giriş","12.5.2.1",""],["Modern Fizik","Fotoelektrik Olayı","12.5.3.1","fotoelektrik"],["Modern Fizik","Compton Saçılması ve de Broglie Dalga Boyu","12.5.4.1",""],["Modern Fiziğin Teknolojideki Uygulamaları","Görüntüleme Teknolojileri","12.6.1.1",""],["Modern Fiziğin Teknolojideki Uygulamaları","Yarı İletken Teknolojisi","12.6.2.1",""],["Modern Fiziğin Teknolojideki Uygulamaları","Süper İletkenler","12.6.3.1",""],["Modern Fiziğin Teknolojideki Uygulamaları","Nanoteknoloji","12.6.3.1",""],["Modern Fiziğin Teknolojideki Uygulamaları","Laser Işınları","12.6.3.1",""]]},"Kimya":{"9":[["Kimya Hayattır","Günlük Hayatta Kimya, Kimyasal Maddelerin Kullanımı ve Güvenlik","","günlük hayatta kimya, kimyasal güvenlik"],["Kimya Hayattır","Kimyanın Alt Disiplinleri ve Kariyer Olanakları","","kimyanın alt disiplinleri, kariyer"],["Atomdan Periyodik Tabloya","Atom Teorileri (Bohr, Modern Atom Teorisi) ve Atomun Yapısı","","atom teorileri, bohr, modern atom teorisi, atomun yapısı"],["Atomdan Periyodik Tabloya","Atom Orbitalleri ve Elektron Dizilimi","","orbital, elektron dizilimi, aufbau, hund"],["Atomdan Periyodik Tabloya","Periyodik Tabloda Yer Bulma ve Periyodik Özellikler (Atom Yarıçapı, İyonlaşma Enerjisi, Elektronegatiflik)","","periyodik tablo, atom yarıçapı, iyonlaşma enerjisi, elektronegatiflik"],["Etkileşimler (Kimyasal Bağlar)","Metalik Bağ, İyonik Bağ, Kovalent Bağ","","metalik bağ, iyonik bağ, kovalent bağ"],["Etkileşimler (Kimyasal Bağlar)","Lewis Nokta Yapısı, Molekül Polarlığı","","lewis yapısı, molekül polarlığı, apolar"],["Etkileşimler (Kimyasal Bağlar)","Bileşiklerin Adlandırılması","","bileşiklerin adlandırılması"],["Etkileşimden Maddeye","Moleküller Arası Etkileşimler","","moleküller arası etkileşim"],["Etkileşimden Maddeye","Katılar ve Özellikleri (Amorf ve Kristal Katılar)","","katılar, amorf katı, kristal katı"],["Etkileşimden Maddeye","Sıvılar ve Özellikleri (Buhar Basıncı, Viskozite, Yüzey Gerilimi)","","sıvılar, buhar basıncı, viskozite, yüzey gerilimi, adezyon, kohezyon"],["Nanoparçacıklar ve Ekolojik Sürdürülebilirlik","Metal Nanoparçacıklar ve Çevresel Etkileri","","nanoparçacık, metal, alaşım, çevresel etki"],["Nanoparçacıklar ve Ekolojik Sürdürülebilirlik","Yeşil Kimyanın Atık Önleme İlkesi","","yeşil kimya, atık önleme, ekolojik ayak izi"]],"10":[["Kimyasal Tepkimeler","Kimyasal Değişimin Göstergeleri ve Tepkimelerin Oluşumu","","kimyasal değişim, kimyasal tepkime"],["Kimyasal Tepkimeler","Kimyasal Tepkime Türleri","","tepkime türleri, asit-baz, çökelme, yanma"],["Kimyasal Tepkimeler","Mol Kavramı","","mol, avogadro"],["Kimyasal Tepkimeler","Denklemlerin Denkleştirilmesi ve Stokiyometrik Hesaplamalar","","denkleştirme, stokiyometri, kimyasal hesaplama"],["Gazlar","Gazların Özellikleri ve Kinetik Moleküler Teori","","gazlar, kinetik moleküler teori, gaz basıncı"],["Gazlar","Gaz Yasaları ve İdeal Gaz Yasası","","gaz yasaları, ideal gaz"],["Gazlar","Graham Difüzyon ve Efüzyon Yasası","","difüzyon, efüzyon, graham yasası"],["Çözeltiler","Çözünme Süreci ve Çözünürlük","","çözünme, çözünürlük, çözelti"],["Çözeltiler","Çözünürlüğe Etki Eden Faktörler","","çözünürlük faktörleri, sıcaklık, basınç"],["Çözeltiler","Çözeltilerin Sınıflandırılması, Derişim Birimleri (Molarite, ppm)","","derişim, molarite, ppm"],["Çözeltiler","Koligatif Özellikler","","koligatif özellikler, kaynama noktası yükselmesi, donma noktası düşmesi"],["Yeşil Kimya ve Ekolojik Sürdürülebilirlik","Makro ve Mikro Ölçekli Deneyler","","makro ölçek, mikro ölçek deney"],["Yeşil Kimya ve Ekolojik Sürdürülebilirlik","Atmosferdeki Tepkimeler ve Küresel Sorunlar","","asit yağmuru, küresel ısınma, hava kirliliği"]],"11":[["Kimyasal Tepkimelerde Enerji","Tepkimelerde Enerji Değişimi ve Maddelerin Enerji Kaynağı Olma Potansiyeli","","tepkimelerde enerji, ekzotermik, endotermik"],["Kimyasal Tepkimelerde Enerji","Bağ Enerjileriyle Tepkime Entalpisi","","bağ enerjisi, entalpi"],["Kimyasal Tepkimelerde Enerji","Standart Oluşum Entalpileriyle Tepkime Entalpisi","","oluşum entalpisi, hess yasası"],["Kimyasal Tepkimelerde Hız","Tepkimelerin Gerçekleşme Şartları ve Çarpışma Teorisi","","tepkime hızı, çarpışma teorisi, aktivasyon enerjisi"],["Kimyasal Tepkimelerde Hız","Ortalama Tepkime Hızı Hesaplamaları","","ortalama hız, tepkime hızı hesabı"],["Kimyasal Tepkimelerde Hız","Tepkime Hızına Etki Eden Faktörler ve Hız Denklemi","","hız faktörleri, katalizör, hız denklemi"],["Kimyasal Denge","Tersinir Tepkimeler ve Denge","","tersinir tepkime, kimyasal denge"],["Kimyasal Denge","Denge Sabiti ve Dengeyi Etkileyen Faktörler","","denge sabiti, le chatelier, dengeyi etkileyen faktörler"],["Asit ve Baz Çözeltilerinde Denge","Suyun Otoiyonizasyonu ve Asit-Baz Teorileri","","suyun otoiyonizasyonu, arrhenius, brønsted-lowry"],["Asit ve Baz Çözeltilerinde Denge","Asit ve Bazların Kuvveti, pH Hesaplamaları","","asit baz kuvveti, ph, poh"],["Asit ve Baz Çözeltilerinde Denge","Nötralleşme ve Titrasyon","","nötralleşme, titrasyon"],["Çözünürlük Dengesi","Molar Çözünürlük ve Çözünürlük Çarpımı (Kçç)","","çözünürlük dengesi, kçç, molar çözünürlük"],["Çözünürlük Dengesi","Çözünürlüğe Etki Eden Faktörler (Ortak İyon)","","ortak iyon etkisi, çözünürlük"],["Nanoteknoloji ve Sürdürülebilirlik","Yeşil Hidrojen Enerjisi","","yeşil hidrojen, fermantasyon"],["Nanoteknoloji ve Sürdürülebilirlik","Nanoteknolojik Ürünler, Mikroplastik ve Nanoplastik Etkileri","","nanoteknoloji, mikroplastik, nanoplastik"]],"12":[["Kimya ve Elektrik","İndirgenme-Yükseltgenme Tepkimelerinde Elektrik Akımı","12.1.1.1 12.1.1.2","redoks, yükseltgenme, indirgenme"],["Kimya ve Elektrik","Elektrotlar ve Elektrokimyasal Hücreler","12.1.2.1","elektrokimya, pil, elektrot"],["Kimya ve Elektrik","Elektrot Potansiyelleri","12.1.3.1",""],["Kimya ve Elektrik","Kimyasallardan Elektrik Üretimi","12.1.4.1 12.1.4.2",""],["Kimya ve Elektrik","Elektroliz","12.1.5.1 12.1.5.2","elektroliz"],["Kimya ve Elektrik","Korozyon","12.1.6.1","korozyon"],["Karbon Kimyasına Giriş","Anorganik ve Organik Bileşikler","12.2.1.1","organik bileşikler, karbon kimyası"],["Karbon Kimyasına Giriş","Basit Formül ve Molekül Formülü","12.2.2.1",""],["Karbon Kimyasına Giriş","Doğada Karbon","12.2.3.1",""],["Karbon Kimyasına Giriş","Lewis Formülleri","12.2.4.1",""],["Karbon Kimyasına Giriş","Hibritleşme-Molekül Geometrileri","12.2.5.1 12.2.5.2","hibritleşme, molekül geometrisi"],["Organik Bileşikler","Hidrokarbonlar","12.3.1.1 12.3.1.3 12.3.1.4 12.3.1.5","hidrokarbon, alkan, alken, alkin, aromatik"],["Organik Bileşikler","Fonksiyonel Gruplar","12.3.2.1","fonksiyonel grup"],["Organik Bileşikler","Alkoller","12.3.3.1",""],["Organik Bileşikler","Eterler","12.3.4.1",""],["Organik Bileşikler","Karbonil Bileşikleri","12.3.5.1",""],["Organik Bileşikler","Karboksilik Asitler","12.3.6.1",""],["Organik Bileşikler","Esterler","12.3.7.1",""],["Enerji Kaynakları ve Bilimsel Gelişmeler","Fosil Yakıtlar","12.4.1.1","fosil yakıt, enerji kaynakları"],["Enerji Kaynakları ve Bilimsel Gelişmeler","Alternatif Enerji Kaynakları","12.4.2.1 12.4.2.2",""],["Enerji Kaynakları ve Bilimsel Gelişmeler","Sürdürülebilirlik","12.4.3.1",""],["Enerji Kaynakları ve Bilimsel Gelişmeler","Nanoteknoloji","12.4.4.1",""]]},"Biyoloji":{"9":[["Yaşam","Biyolojinin Önemi, Biyoloji Biliminin Gelişimindeki Dönüm Noktaları, Bilimin Doğası","","biyolojinin önemi, dönüm noktaları, bilimin doğası"],["Yaşam","Bilimsel Araştırma Süreçleri, Bilim Etiği","","bilimsel araştırma, bilim etiği"],["Yaşam","Canlıların Ortak Özellikleri","","canlıların ortak özellikleri"],["Yaşam","İnorganik Moleküller (Su, Mineraller)","","su, mineraller, inorganik molekül"],["Yaşam","Organik Moleküller: Karbonhidratlar, Lipitler, Proteinler","","karbonhidrat, lipit, protein, organik molekül"],["Yaşam","Enzimler","","enzim, aktivasyon enerjisi"],["Yaşam","Nükleik Asitler (DNA, RNA), ATP","","nükleik asit, dna, rna, atp"],["Yaşam","Vitaminler","","vitamin"],["Organizasyon","Prokaryot ve Ökaryot Hücre, Hücre Zarı, Sitoplazma","","prokaryot, ökaryot, hücre zarı, sitoplazma"],["Organizasyon","Organeller ve Çekirdek","","organel, çekirdek"],["Organizasyon","Hücre Zarından Madde Geçişleri (Difüzyon, Ozmoz, Aktif Taşıma, Endositoz, Ekzositoz)","","madde geçişi, difüzyon, ozmoz, aktif taşıma, endositoz, ekzositoz"],["Organizasyon","Sınıflandırmada Temel Yaklaşımlar ve İkili Adlandırma","","sınıflandırma, ikili adlandırma, linne"],["Organizasyon","Üç Üst Âlem (Domain) Sistemi: Bakteriler, Arkeler, Ökaryotlar (Protistler, Bitkiler, Mantarlar, Hayvanlar)","","domain, bakteri, arke, protista, bitki, mantar, hayvan, canlı âlemleri, virüs"],["Organizasyon","Biyoçeşitlilik","","biyoçeşitlilik"]],"10":[["Enerji","Canlılık İçin Enerjinin Önemi (ATP'nin Yapısı ve Rolü)","","atp, enerji aktarımı"],["Enerji","Fotosentez (Işığın Kullanıldığı ve Kullanılmadığı Tepkimeler, Fotosentez Hızına Etki Eden Faktörler)","","fotosentez, calvin döngüsü, pigment, fotoliz"],["Enerji","Kemosentez","","kemosentez"],["Enerji","Sindirim (Hücre İçi ve Hücre Dışı Sindirim), İnsanda Sindirim","","sindirim, hücre içi sindirim, hücre dışı sindirim, sindirim sistemi"],["Enerji","Emilim ve Taşınma","","emilim, taşınma"],["Enerji","Hücresel Solunum (Glikoliz, Sitrik Asit Döngüsü, Elektron Taşıma Sistemi)","","hücresel solunum, glikoliz, sitrik asit döngüsü, elektron taşıma sistemi"],["Enerji","Besinlerin Solunuma Katılma Yolları","","besinlerin solunuma katılması"],["Enerji","Fermantasyon (Laktik Asit, Etil Alkol)","","fermantasyon, laktik asit, etil alkol"],["Enerji","Enerji-Metabolizma İlişkisi","","enerji, metabolizma"],["Ekoloji","Ekosistemin Bileşenleri (Popülasyon, Komünite, Ekosistem)","","ekosistem, popülasyon, komünite, cansız bileşen, canlı bileşen"],["Ekoloji","Tür İçi ve Türler Arası Etkileşimler, Süksesyon, Popülasyon Dinamikleri","","tür içi etkileşim, türler arası etkileşim, süksesyon, popülasyon dinamiği, rekabet"],["Ekoloji","Madde ve Enerji Akışı (Besin Zinciri, Besin Ağı, Ekolojik Piramitler, Biyolojik Birikim)","","besin zinciri, besin ağı, ekolojik piramit, biyolojik birikim"],["Ekoloji","Madde Döngüleri (Su, Karbon, Azot Döngüsü)","","madde döngüsü, su döngüsü, karbon döngüsü, azot döngüsü"],["Ekoloji","Ekolojik Sürdürülebilirlik ve Önemi","","ekolojik sürdürülebilirlik"],["Ekoloji","Sürdürülebilirliği Kısıtlayan Durumlar (Habitat Kaybı, Kirlilik, Biyoçeşitlilik Kaybı)","","habitat kaybı, kirlilik, çevre sorunları, biyoçeşitlilik kaybı"],["Ekoloji","Sürdürülebilirliğin Sağlanması (Ekolojik Ayak İzi, Doğal Kaynakların Korunması, Atık Yönetimi)","","ekolojik ayak izi, doğal kaynakların korunması, atık yönetimi"]],"11":[["Tepki","Bitkilerde Tepki: Bitkisel Hormonlar, Tropizma, Nasti","","bitkisel hormon, tropizma, nasti, bitkide tepki"],["Tepki","Uyartıların Alınması (Reseptörler, Uyaran Çeşitleri)","","reseptör, uyaran, uyartı"],["Tepki","Nöronların Yapısı, Sinyal İletimi ve Sinaps","","nöron, sinaps, sinyal iletimi, impuls, aksiyon potansiyeli"],["Tepki","Duyu Organları","","duyu organları"],["Tepki","Uyarıların Yorumlanması, Hayvanlarda Sinir Sistemi Farklılıkları","","uyarıların yorumlanması, hayvanlarda sinir sistemi"],["Tepki","İnsan Sinir Sisteminin Yapısı, Refleksler","","insan sinir sistemi, refleks"],["Tepki","Uyartıya Mekanik Tepki: Kemik, Eklem ve Kaslar, Kasların Kasılma Mekanizması","","kemik, eklem, kas, kasılma, destek ve hareket sistemi"],["Tepki","Bağışıklık (Doğal ve Kazanılmış Bağışıklık, Alerji)","","bağışıklık, doğal bağışıklık, kazanılmış bağışıklık, alerji, aşı"],["Homeostazi","Homeostazi ve Canlılar İçin Önemi, Homeostatik Yapı ve Sistemler","","homeostazi, iç denge, homeostatik sistem"],["Homeostazi","Pozitif ve Negatif Geri Bildirim","","geri bildirim, pozitif geri bildirim, negatif geri bildirim"],["Homeostazi","Sinir Sistemi ve Homeostazi","","sinir sistemi, homeostazi"],["Homeostazi","Endokrin Sistem ve Homeostazi","","endokrin sistem, hormon, homeostazi"],["Homeostazi","Dolaşım Sistemi ve Homeostazi","","dolaşım sistemi, homeostazi"],["Homeostazi","Solunum Sistemi ve Homeostazi","","solunum sistemi, homeostazi"],["Homeostazi","Boşaltım Sistemi ve Homeostazi","","boşaltım sistemi, üriner sistem, homeostazi"],["Homeostazi","Sistemlerin Eş Güdümlü Çalışması","","sistemlerin eş güdümlü çalışması"],["Homeostazi","Homeostatik Süreçlerin Bozulması (Diabetes Mellitus, Diabetes İnsipidus, Kan Basıncı Anormallikleri, Obezite)","","diabetes mellitus, diabetes insipidus, kan basıncı, obezite"]],"12":[["Genden Proteine","Nükleik Asitlerin Keşfi ve Önemi","12.1.1.1 12.1.1.2 12.1.1.3 12.1.1.4","dna, rna, nükleik asit, dna eşlenmesi"],["Genden Proteine","Genetik şifre ve Protein sentezi","12.1.2.1 12.1.2.2 12.1.2.3 12.1.2.4","protein sentezi, genetik şifre"],["Canlılarda Enerji Dönüşümleri","Canlılık ve Enerji","12.2.1.1",""],["Canlılarda Enerji Dönüşümleri","Fotosentez","12.2.2.1 12.2.2.2","fotosentez"],["Canlılarda Enerji Dönüşümleri","Kemosentez","12.2.3.1","kemosentez"],["Canlılarda Enerji Dönüşümleri","Hücresel Solunum","12.2.4.1 12.2.4.2 12.2.4.3","hücresel solunum, oksijenli solunum"],["Bitki Biyolojisi","Bitki Biyolojisi","12.3.1.1",""],["Bitki Biyolojisi","Bitkilerin Yapısı","12.3.1.1 12.3.1.2","bitki dokuları, bitki biyolojisi"],["Bitki Biyolojisi","Bitkilerde Madde Taşınması","12.3.2.1 12.3.2.2 12.3.2.3 12.3.2.4",""],["Bitki Biyolojisi","Bitkilerde Eşeyli Üreme","12.3.3.1 12.3.3.2 12.3.3.3","bitkilerde üreme"],["Bitki Biyolojisi","Canlılar ve Çevre","12.4.1.1 12.4.1.2","canlılar ve çevre"],["Genden Proteine","DNA’nın Kendini Eşlemesi","",""],["Genden Proteine","Genetik Mühendisliği ve Biyoteknoloji","",""],["Canlılarda Enerji Dönüşümleri","Oksijenli ve Oksijensiz Solunum","",""],["Canlılar ve Çevre","Adaptasyon ve Evrim","",""]]},"Tarih":{"9":[["Geçmişin İnşa Sürecinde Tarih","Tarih Öğrenmenin Faydaları ve Tarihin Doğası","","tarih öğrenmenin faydaları, tarihin doğası"],["Geçmişin İnşa Sürecinde Tarih","Tarihsel Bilginin Üretim Süreci ve Tarih Yazımında Dijitalleşme","","tarihsel bilgi, tarih yazımı, dijitalleşme"],["Eski Çağ Medeniyetleri","Tarım Devrimi ve Eski Çağ Medeniyetlerinde Yerleşme-Ekonomi","","tarım devrimi, eski çağ, ilk çağ, medeniyet, yerleşme"],["Eski Çağ Medeniyetleri","Eski Çağ'da Yönetim, Ordu ve Hukuk","","yönetim, ordu, hukuk, eski çağ"],["Eski Çağ Medeniyetleri","Eski Çağ'da İnanç, Bilim ve Sanat; Türklerde Konargöçer Yaşam","","inanç, bilim, sanat, konargöçer, türkler"],["Orta Çağ Medeniyetleri","Orta Çağ'da Kitlesel Göçler","","orta çağ, kitlesel göç, kavimler göçü"],["Orta Çağ Medeniyetleri","Orta Çağ Devletlerinde Yönetim, Ordu ve Ticaret Yolları","","orta çağ, yönetim, ordu, ticaret yolları, ipek yolu"],["Orta Çağ Medeniyetleri","Orta Çağ'da Bilim, Kültür ve Sanat","","orta çağ, bilim, kültür, sanat"]],"10":[["Türkistan'dan Türkiye'ye (1040-1299)","Önemli Askerî Mücadeleler ve Türk Devlet-Ordu Teşkilatı","","türkistan, selçuklu, malazgirt, ordu teşkilatı"],["Türkistan'dan Türkiye'ye (1040-1299)","Sosyal Yaşam, Ekonomi ve Türk-İslam Medeniyeti","","türk-islam, sosyal yaşam, ekonomi, bilim, kültür"],["Beylikten Devlete Osmanlı (1299-1453)","Osmanlı'nın Kuruluşuna Dair Farklı Görüşler","","osmanlı kuruluş, kuruluş görüşleri, söğüt"],["Beylikten Devlete Osmanlı (1299-1453)","Anadolu-Rumeli Mücadeleleri ve Devletleşme Süreci (Ordu, Hukuk, Toprak)","","anadolu, rumeli, devletleşme, tımar, ordu, hukuk"],["Beylikten Devlete Osmanlı (1299-1453)","İlim ve İrfan Geleneği","","ilim, irfan, osmanlı kültür"],["Cihan Devleti Osmanlı (1453-1683)","1453-1683 Siyasi ve Askerî Mücadeleler","","istanbul fethi, yükselme dönemi, osmanlı fetih"],["Cihan Devleti Osmanlı (1453-1683)","Yönetim-Ordu Değişimi ve Avrupa'nın Sömürgeci Politikaları","","yönetim, ordu, sömürgecilik, coğrafi keşifler"],["Cihan Devleti Osmanlı (1453-1683)","Önemli İsyanlar; Bilim, Kültür ve Sanat","","celali isyanları, bilim, kültür, sanat"]],"11":[["Değişen Dünyada Osmanlı (1683-1789)","1683-1789 Siyasi-Askerî Mücadeleler ve Lale Devri","","osmanlı duraklama, lale devri, karlofça"],["Değişen Dünyada Osmanlı (1683-1789)","1755 Lizbon ve 1766 İstanbul Depremleri; Sanayi Devrimi","","deprem, sanayi devrimi"],["Dönüşüm Sürecinde Osmanlı (1789-1908)","Fransız İhtilali'nin Etkileri","","fransız ihtilali, milliyetçilik"],["Dönüşüm Sürecinde Osmanlı (1789-1908)","1789-1908 Siyasi, Askerî ve İdari Gelişmeler","","tanzimat, ıslahat, meşrutiyet, osmanlı"],["Dönüşüm Sürecinde Osmanlı (1789-1908)","Bilim, Sanat, Teknoloji ve Sanayileşme Çabaları","","bilim, sanat, teknoloji, sanayileşme"],["Savaşlar Sarmalında Osmanlı (1908-1918)","1908-1918 Siyasi ve Askerî Gelişmeler","","trablusgarp, balkan savaşları, birinci dünya savaşı"],["Savaşlar Sarmalında Osmanlı (1908-1918)","Kitlesel Göç, Salgınlar ve Osmanlı'nın İnsanlık Tarihine Katkıları","","göç, salgın, osmanlı katkıları"]],"12":[["İnkılap Tarihi ve Atatürkçülük","20. Yüzyıl Başlarında Osmanlı Devleti ve Dünya","",""],["İnkılap Tarihi ve Atatürkçülük","Millî Mücadele (Kurtuluş Savaşı)","","kurtuluş savaşı, kuvayımilliye, sevr, mondros, lozan, cephe"],["İnkılap Tarihi ve Atatürkçülük","Atatürkçülük ve Türk İnkılabı","","inkılap, atatürk ilkeleri, türk inkılabı"],["İnkılap Tarihi ve Atatürkçülük","İki Savaş Arasındaki Dönemde Türkiye ve Dünya","",""],["İnkılap Tarihi ve Atatürkçülük","II. Dünya Savaşı Sürecinde Türkiye ve Dünya","",""],["İnkılap Tarihi ve Atatürkçülük","II. Dünya Savaşı Sonrasında Türkiye ve Dünya","",""],["İnkılap Tarihi ve Atatürkçülük","Toplumsal Devrim Çağında Dünya ve Türkiye","",""],["İnkılap Tarihi ve Atatürkçülük","21. Yüzyılın Eşiğinde Türkiye ve Dünya","",""]]},"Coğrafya":{"9":[["Coğrafyanın Doğası","Coğrafya Biliminin Konusu, Bölümleri ve Gelişimi","","coğrafya bilimi, bölümleri, niçin coğrafya"],["Mekânsal Bilgi Teknolojileri","Haritalar, Türkiye'nin Coğrafi Konumu ve MBT Bileşenleri","","harita, ölçek, coğrafi konum, cbs"],["Doğal Sistemler ve Süreçler","Hava Olayları, İklim Sistemi, İklim Türleri ve İklim Değişiklikleri","","hava olayları, iklim, iklim türleri, iklim değişikliği"],["Beşerî Sistemler ve Süreçler","Nüfusun Tarihsel Değişimi, Dağılışı, Hareketleri ve Politikaları","","nüfus, göç, demografik dönüşüm, nüfus piramidi"],["Ekonomik Faaliyetler ve Etkileri","Ekonomik Faaliyetleri Etkileyen Coğrafi Faktörler","","ekonomik faaliyet, coğrafi faktör"],["Afetler ve Sürdürülebilir Çevre","Tehlike, Risk ve Afet; Afet Türleri ve Afet Yönetimi","","afet, risk, afet yönetimi, deprem"],["Bölgeler, Ülkeler ve Küresel Bağlantılar","Bölge ve Bölge Sınırı","","bölge, bölge sınırı"]],"10":[["Coğrafyanın Doğası","Coğrafi Bakış","","coğrafi bakış, coğrafi sorgulama"],["Mekânsal Bilgi Teknolojileri","CBS ve Uzaktan Algılama Uygulamaları; Verilerin Haritaya Aktarılması","","cbs, uzaktan algılama, mekânsal veri"],["Doğal Sistemler ve Süreçler","Tektonik Süreçler, Aşınma-Birikim ve Yeryüzü Şekilleri","","tektonik, iç kuvvetler, dış kuvvetler, yer şekilleri, jeomorfoloji"],["Beşerî Sistemler ve Süreçler","Yerleşmelerin Kuruluşu, Gelişimi ve Fonksiyonları","","yerleşme, şehir, kır, yerleşme fonksiyonları"],["Ekonomik Faaliyetler ve Etkileri","Ekonomik Sektörler, Gelişmişlik ve Türkiye Ekonomisi","","ekonomik sektör, tarım, sanayi, hizmet, türkiye ekonomisi"],["Afetler ve Sürdürülebilir Çevre","Afetlerle Mücadele, Dirençli Yaşam ve Afet Bilinci","","afet, dirençli yaşam, afet bilinci"],["Bölgeler, Ülkeler ve Küresel Bağlantılar","Türk Kültürünün Mekânsal Özellikleri","","türk kültürü, kültür bölgesi"]],"11":[["Coğrafyanın Doğası","Mekânsal Sorunlar Karşısında Coğrafya Bilimi","","mekânsal sorun, coğrafya bilimi"],["Mekânsal Bilgi Teknolojileri","Web Tabanlı CBS Uygulamaları","","web cbs, tematik harita"],["Doğal Sistemler ve Süreçler","Su Kaynakları ve Türkiye'deki Su Kaynakları","","su kaynakları, akarsu, göl, türkiye su"],["Beşerî Sistemler ve Süreçler","Yerleşmelerin Mekânsal Organizasyonları ve Etki Alanları","","yerleşme, mekânsal organizasyon, şehir etki alanı"],["Ekonomik Faaliyetler ve Etkileri","Tarımsal Faaliyetler, Gıda Güvencesi, Madenler, Enerji ve Sanayi","","tarım, gıda güvencesi, maden, enerji, sanayi"],["Afetler ve Sürdürülebilir Çevre","Gezegen Sınırı, Küresel İklim Değişikliği ve Sürdürülebilir Su Kullanımı","","gezegen sınırı, küresel iklim değişikliği, sürdürülebilirlik"],["Bölgeler, Ülkeler ve Küresel Bağlantılar","Türkiye'nin Kültürel Hinterlandı ve Örnek Ülkeler (Tarım, Sanayi, Maden, Enerji)","","kültürel hinterland, ülkeler coğrafyası, örnek ülke"]],"12":[["Doğal Sistemler","Ekstrem Doğa Olayları ve Etkileri","12.1.1",""],["Doğal Sistemler","Doğa Olaylarının Geleceği","12.1.2",""],["Beşeri Sistemler","Ekonomik Faaliyetlerin Sosyal ve Kültürel Etkileri","",""],["Beşeri Sistemler","Şehirleşme, Sanayi ve Göç İlişkisinin Toplumsal Etkileri","12.2.1 12.2.2",""],["Beşeri Sistemler","Türkiye’nin İşlevsel Bölgeleri","12.2.2 12.2.4",""],["Beşeri Sistemler","Türkiye’nin Bölgesel Kalkınma Projeleri","12.2.3 12.2.5",""],["Beşeri Sistemler","Gelecekte Şehir ve Ekonomi","12.2.3",""],["Beşeri Sistemler","Türkiye Ekonomisinde Hizmet Sektörü","12.2.4 12.2.6",""],["Beşeri Sistemler","Ulaşımı Etkileyen Faktörler","12.2.5 12.2.7",""],["Beşeri Sistemler","Türkiye’de Ulaşım Sistemlerinin Gelişimi","12.2.6 12.2.9",""],["Beşeri Sistemler","Dünyada Ticaret","12.2.7 12.2.10",""],["Beşeri Sistemler","Türkiye’de Ticaret","12.2.8 12.2.11",""],["Beşeri Sistemler","Ulaşım Sistemlerinin Yerleşmelere ve Ekonomik Faaliyetlere Etkileri","12.2.8",""],["Beşeri Sistemler","Türkiye’de Turizm Politikaları","",""],["Beşeri Sistemler","Tarihî Ticaret Yolları ve Türkiye","12.2.9 12.2.12",""],["Beşeri Sistemler","Türkiye’de Dış Ticaret","12.2.10 12.2.13",""],["Beşeri Sistemler","Türkiye’deki Doğal ve Kültürel Semboller","12.2.11 12.2.14",""],["Beşeri Sistemler","Türkiye’nin Turizm Potansiyeli ve Varlıkları","12.2.12 12.2.15",""],["Beşeri Sistemler","Turizmin Türkiye Ekonomisindeki Yeri","12.2.17",""],["Küresel Ortam: Bölgeler ve Ülkeler","Kıta ve Okyanusların Konumsal Önemi","12.3.1",""],["Küresel Ortam: Bölgeler ve Ülkeler","Ülkelerin Konumunun Küresel ve Bölgesel Etkileri","12.3.2",""],["Küresel Ortam: Bölgeler ve Ülkeler","Türkiye’nin Jeopolitik Konumu","12.3.3",""],["Küresel Ortam: Bölgeler ve Ülkeler","Türk Kültür Havzası","12.3.4 12.3.5",""],["Küresel Ortam: Bölgeler ve Ülkeler","Türkiye’nin Jeopolitik Konumunun Bölgesel Etkileri","12.3.4",""],["Küresel Ortam: Bölgeler ve Ülkeler","Gelişmişlik Seviyesinin Belirlenmesinde Etkili olan Faktörler","12.3.5 12.3.7",""],["Küresel Ortam: Bölgeler ve Ülkeler","Gelişmiş ve Gelişmekte olan Ülkelerin Ekonomik Özellikleri","12.3.6 12.3.8",""],["Küresel Ortam: Bölgeler ve Ülkeler","Teknolojik Gelişmelerin Kültürel ve Ekonomik Etkileri","12.3.6",""],["Küresel Ortam: Bölgeler ve Ülkeler","Ülkelerin Bölgesel ve Küresel Ölçekte Doğal Kaynak Potansiyeli","12.3.7 12.3.9",""],["Küresel Ortam: Bölgeler ve Ülkeler","Enerji Güzergâhları ve Etkileri","12.3.8 12.3.10",""],["Küresel Ortam: Bölgeler ve Ülkeler","Çatışma Bölgeleri","",""],["Çevre ve Toplum","Çevre Sorunlarının Önlenmesine Yönelik Politika ve Uygulamalar","12.4.1 12.4.2",""],["Çevre ve Toplum","Doğal Çevrenin Sınırlılığı","12.4.1",""],["Çevre ve Toplum","Doğal Çevrenin Yönetilmesinde ve Korunmasında Örgütlenme ve Anlaşmaların Etkileri","12.4.2 12.4.3",""],["Çevre ve Toplum","Ortak Doğal ve Kültürel Mirasa Yönelik Tehditler","12.4.4",""]]},"Felsefe":{"10":[["Felsefenin Doğası","Felsefenin Anlamı ve Felsefi Düşüncenin Özellikleri","","felsefe nedir, felsefi düşünce"],["Felsefenin Doğası","Felsefi Düşüncenin Gelişimi, İşlevi ve Diğer Alanlarla İlişkisi","","felsefenin gelişimi, felsefenin işlevi"],["Felsefe, Mantık ve Argümantasyon","Düşünme ve Dil İlişkisi, Argümantasyonun Yapısı","","mantık, argüman, düşünme, dil"],["Varlık Felsefesi","Varlık Felsefesinin Konusu, Kavramları ve Problemleri","","varlık felsefesi, ontoloji, varlığın ne olduğu"],["Bilgi Felsefesi","Bilgi Felsefesinin Konusu ve Problemleri (Bilginin İmkânı, Kaynağı, Doğruluk)","","bilgi felsefesi, epistemoloji, doğruluk"],["Ahlak Felsefesi","Ahlak Felsefesinin Konusu ve Problemleri (Evrensel Ahlak Yasası, Özgürlük)","","ahlak felsefesi, etik, özgürlük"],["Estetik ve Sanat Felsefesi","Estetik ve Sanat Felsefesinin Konusu ve Problemleri","","estetik, sanat felsefesi, güzellik"],["Siyaset Felsefesi","Siyaset Felsefesinin Konusu ve Problemleri (Devlet, İktidar, Ütopya)","","siyaset felsefesi, devlet, iktidar, ütopya"],["Din Felsefesi","Din Felsefesinin Konusu ve Problemleri (Tanrı'nın Varlığı, Ruhun Ölümsüzlüğü)","","din felsefesi, tanrı, ruh"],["Bilim Felsefesi","Bilim Felsefesinin Konusu ve Problemleri","","bilim felsefesi, bilim nedir"]],"11":[["Çevre Sorunları ve Felsefe","Çevre ve İnsan İlişkisi, Çevre Etiği","","çevre felsefesi, çevre etiği"],["Teknoloji ve Hayat","Teknoloji ve İnsan Hayatı (Ontolojik ve Aksiyolojik Problemler)","","teknoloji felsefesi, yabancılaşma, değer"],["Akıl ve İnanç","Akıl-İnanç İlişkisine Yönelik Sorular ve Argümanlar","","akıl, inanç, din felsefesi"],["Edebiyat ve Felsefe","Edebiyat-Felsefe İlişkisi ve Problemleri","","edebiyat, felsefe ilişkisi"],["Hayatın Anlamı","Hayatın Anlamına Yönelik Sorular (Mutluluk, Varoluş)","","hayatın anlamı, mutluluk, varoluş"],["Hukuk ve Felsefe","Hukuk ve İnsan; Hukukun Doğası (Doğal Hukuk, Pozitif Hukuk)","","hukuk felsefesi, doğal hukuk, pozitif hukuk"]],"12":[["Felsefe Tarihi","MÖ 6. Yüzyıl-MS 2. Yüzyıl Felsefesi","",""],["Felsefe Tarihi","MS 2. Yüzyıl-MS 15. Yüzyıl Felsefesi","",""],["Felsefe Tarihi","15. Yüzyıl-17. Yüzyıl Felsefesi","",""],["Felsefe Tarihi","18. Yüzyıl-19. Yüzyıl Felsefesi","",""],["Felsefe Tarihi","20. Yüzyıl Felsefesi","",""]]},"Felsefe Grubu":{"11":[["Psikoloji","Psikoloji Bilimini Tanıyalım","",""],["Psikoloji","Psikolojinin Temel Süreçleri","",""],["Psikoloji","Öğrenme, Bellek, Düşünme","",""],["Psikoloji","Ruh Sağlığının Temelleri","",""],["Sosyoloji","Sosyolojiye Giriş","",""],["Sosyoloji","Birey ve Toplum","",""],["Sosyoloji","Toplumsal Yapı","",""],["Sosyoloji","Toplumsal Değişme ve Gelişme","",""],["Sosyoloji","Toplum ve Kültür","",""],["Sosyoloji","Toplumsal Kurumlar","",""]],"12":[["Mantık","Mantığa Giriş","",""],["Mantık","Klasik Mantık","",""],["Mantık","Mantık ve Dil","",""],["Mantık","Sembolik Mantık","",""]]},"Din Kültürü ve Ahlak Bilgisi":{"5":[["Allah İnancı","Allah İnancı","",""],["Namaz","Namaz","",""],["Kur’an-ı Kerim","Kur’an-ı Kerim","",""],["Peygamber Kıssaları","Peygamber Kıssaları","",""],["Mimarimizde Dinî Motifler","Mimarimizde Dinî Motifler","",""]],"6":[["Peygamber ve İlahi Kitap İnancı","Peygamber ve İlahi Kitap İnancı","",""],["Ramazan ve Oruç","Ramazan ve Oruç","",""],["Ahlaki Davranışlar","Ahlaki Davranışlar","",""],["Peygamberliğinden Önce Hz. Muhammed","Peygamberliğinden Önce Hz. Muhammed","",""],["Kültürümüzdeki Dinî Motifler","Kültürümüzdeki Dinî Motifler","",""]],"7":[["Melek ve Ahiret İnancı","Melek ve Ahiret İnancı","",""],["Hac, Umre ve Kurban","Hac, Umre ve Kurban","",""],["İslam Düşüncesinde Yorumlar","İslam Düşüncesinde Yorumlar","",""],["Peygamber Olarak Hz. Muhammed","Peygamber Olarak Hz. Muhammed","",""],["Yaşayan Dünya Dinleri","Yaşayan Dünya Dinleri","",""]],"8":[["Din Kültürü","Kader İnancı","",""],["Din Kültürü","Zekât ve Sadaka","",""],["Din Kültürü","Din ve Hayat","",""],["Din Kültürü","Hz. Muhammed’in Örnekliği","",""],["Din Kültürü","Kur’an-ı Kerim ve Özellikleri","",""]],"9":[["İnanç","Bilgi ve İnanç","","iman, inanç esasları"],["İnanç","Din ve İslam","",""],["İbadet","İslam ve İbadet","","ibadet, namaz, oruç, zekât, hac"],["Ahlak","Gençlik ve Değerler","",""],["Kültür","Gönül Coğrafyamız","",""]],"10":[["İnanç","Allah İnsan İlişkisi","","allah inancı, dua, tevekkül"],["Hz. Muhammed","Hz. Muhammed ve Gençlik","",""],["Din ve Hayat","Din ve Hayat","",""],["Din ve Hayat","Ahlaki Tutum ve Davranışlar","",""],["Din Kültürü","İslam Düşüncesinde İtikadi, Siyasi ve Fıkhi Yorumlar","",""]],"11":[["İnanç","Dünya ve Ahiret","","ahiret"],["Hz. Muhammed","Kur'an'a Göre Hz. Muhammed","",""],["Kur'an","Kur'an'da Bazı Kavramlar","",""],["Din Kültürü","İnançla İlgili Meseleler","",""],["Din Kültürü","Yahudilik ve Hristiyanlık","","yahudilik, hristiyanlık"]],"12":[["Din Kültürü","Anadolu'da İslam","",""],["Din Kültürü","İslam Düşüncesinde Tasavvufi Yorumlar","",""],["Din Kültürü","Güncel Dinî Meseleler","",""],["Din Kültürü","Hint ve Çin Dinleri","",""]]}};
function mebKonuListesi() {
  const l = [];
  Object.entries(MEB_KONU_2026).forEach(([ders, g]) => Object.entries(g).forEach(([seviye, konular]) => konular.forEach(([unite, ad, kod, an], i) =>
    l.push({ ders, seviye, unite, ad, sira: i, kodlar: kod ? kod.split(' ') : [], anahtar: an ? an.split(/\s*,\s*/).filter(Boolean) : [] }))));
  return l;
}
/** MEB 2026–2027 listesini yükler. sadeceEksik: yalnızca listesi olmayan ders–sınıflar eklenir; değilse aynı ders–sınıfın listesi değişir. */
/** Yeni eklenen MEB konularını tamamlar: hiç listesi olmayan ders–sınıflara listeyi, MEB listesi olanlara eksik konuları ekler.
 *  Kullanıcının kendi yüklediği listelere (MEB kaynaklı olmayan) ve "Tüm listeleri sil" dedikten sonra dokunulmaz. */
function mebKonuEksikleriEkle() {
  if (S.mebKonuSilindi) return 0;
  const g = t => `${norm(t.ders)}|${t.seviye}`;
  const gruplar = new Map();
  S.konular.filter(t => !t.ornek).forEach(t => { if (!gruplar.has(g(t))) gruplar.set(g(t), []); gruplar.get(g(t)).push(t); });
  let n = 0;
  mebKonuListesi().forEach(t => {
    const l = gruplar.get(g(t));
    if (l && !l.some(x => x.kaynak === MEB_KONU_KAYNAK)) return;          // kullanıcının kendi listesi
    if (l && l.some(x => norm(x.ad) === norm(t.ad))) return;
    const y = { id: uid(), ...t, kaynak: MEB_KONU_KAYNAK };
    S.konular.push(y); n++;
    if (l) l.push(y); else gruplar.set(g(t), [y]);
  });
  if (n) eslesmeDegisti();
  return n;
}
function mebKonuYukle(sadeceEksik = false) {
  const l = mebKonuListesi();
  const g = t => `${norm(t.ders)}|${t.seviye}`;
  const gruplar = new Set(l.map(g)), mevcut = new Set(S.konular.filter(t => !t.ornek).map(g));
  if (!sadeceEksik) S.konular = S.konular.filter(t => t.ornek || !gruplar.has(g(t)));
  let n = 0;
  l.forEach(t => { if (sadeceEksik && mevcut.has(g(t))) return; S.konular.push({ id: uid(), ...t, kaynak: MEB_KONU_KAYNAK }); n++; });
  eslesmeDegisti();
  return n;
}
