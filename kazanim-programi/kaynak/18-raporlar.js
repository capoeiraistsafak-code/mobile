/* Kritik Kazanım Takip · PDF raporları
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// ÇIKTI (PDF): Öğrenci Gelişim Analizi ve Personel Performans Analizi raporları
// Pencerede ölçütler seçilir (kurum, sınıflar, dersler, sınav türü, dönem, grafik, tablolar). Her ders (branş) ayrı
// sayfaya basılır: başlık, grafik, tablo ve tablonun altında istatistikler. PDF, yazdırma penceresinde
// "PDF olarak kaydet" ile alınır.
// ---------------------------------------------------------------------------
const RAPOR_GRAFIK = [['mum', 'Mum grafik'], ['cizgi', 'Çizgi grafik'], ['sutun', 'Sütun grafik'], ['dagilim', 'Dağılım grafiği'], ['pasta', 'Pasta grafik'], ['', 'Grafik olmasın']];
const RAPOR_DONEM = [['1', 'Son 1 ay'], ['3', 'Son 3 ay'], ['6', 'Son 6 ay'], ['12', 'Son 1 yıl'], ['egitim', 'Bu eğitim yılı'], ['24', 'Son 2 yıl'], ['0', 'Bütün dönemler']];
const raporSecim = { an: null, pp: null };
/** Gelişim raporunda tablonun altındaki istatistik kutuları: her biri ayrı tikle eklenir / çıkarılır. */
const AN_RAPOR_IST = [
  ['genel', 'Genel ortalama'], ['sonDonem', 'Son dönem ortalaması'], ['ilkSon', 'İlk dönemden son döneme değişim'], ['medyan', 'Ortanca (medyan)'],
  ['yayilim', 'Yayılım (standart sapma)'], ['enYuksek', 'En yüksek sonuç'], ['enDusuk', 'En düşük sonuç'], ['ogrSinav', 'Öğrenci / sınav sayısı'],
  ['yukDus', 'Yükselen / düşen öğrenci'], ['seviye', 'Başarı seviyeleri (son dönem)'], ['basarili', 'Son dönemin en başarılıları'], ['yukselen', 'En çok yükselenler'],
];   // son seçilen ölçütler (pencere bir dahaki açılışta bunlarla gelir)
const raporKutu = (ad, deger, yazi, isaretli, ek = '') => `<label class="rapor-kutu"${ek}><input type="checkbox" name="${ad}" value="${esc(deger)}"${isaretli ? ' checked' : ''}><span>${yazi}</span></label>`;
const raporSecenek = (ad, baslik, liste, sec) => `<label>${baslik}<select name="${ad}">${liste.map(([k, v]) => opt(k, v, k === sec)).join('')}</select></label>`;
/** Pencereden değer okuma: tek değer ve işaretli (görünen) kutular. */
function raporOku() {
  const f = $('#dlgIcerik');
  return {
    deger: n => f.querySelector(`[name="${n}"]`)?.value ?? '',
    kutular: n => [...f.querySelectorAll(`[name="${n}"]:checked`)].filter(x => !x.closest('[hidden]')).map(x => x.value),
    isaret: n => !!f.querySelector(`[name="${n}"]`)?.checked,
  };
}
function raporIstatistik(degerler) {
  const l = degerler.filter(Number.isFinite).sort((a, b) => a - b);
  if (!l.length) return null;
  const ort = ortalama(l);
  return { n: l.length, ort, min: l[0], max: l[l.length - 1], medyan: yuzdelik(l, .5), ss: Math.sqrt(l.reduce((t, v) => t + (v - ort) ** 2, 0) / l.length) };
}
const raporIstHtml = (baslik, l) => `<section class="rapor-ist-kutu"><h2>${baslik}</h2><div class="rapor-ist">${l.filter(Boolean).map(([ad, v, alt]) => `<div><span>${ad}</span><b>${v}</b>${alt ? `<small>${alt}</small>` : ''}</div>`).join('')}</div></section>`;
const raporBas = (bolum, baslik, alt, donem) => `${donem ? `<div class="rapor-donem"><b>${esc(donem.ad)}</b><span>Tarih aralığı: <b>${donem.aralik}</b></span></div>` : ''}<header class="rapor-bas"><div><small>${esc(bolum)}</small><h1>${esc(baslik)}</h1><p>${alt}</p></div><div class="rapor-tarih">Kritik Kazanım Takip<br>Rapor tarihi: ${tarihTr(bugun())}</div></header>`;
/** "Son 3 ay" → "Son 3 ayın istatistikleri" */
const RAPOR_DONEM_AD = { '1': 'Son 1 ayın', '3': 'Son 3 ayın', '6': 'Son 6 ayın', '12': 'Son 1 yılın', egitim: 'Bu eğitim yılının', '24': 'Son 2 yılın', '0': 'Bütün dönemlerin' };
/** Sınavların ilk ve son tarihinden tarih aralığı yazısı. */
function raporAralik(sinavlar, bas) {
  const t = sinavlar.map(s => String(s.tarih || '')).filter(Boolean).sort();
  const ilk = bas || t[0], son = bas ? bugun() : t[t.length - 1];
  return ilk && son ? `${tarihTr(ilk)} – ${tarihTr(son)}` : '—';
}
const raporYon = yon => `<style>@page { size: A4 ${yon === 'yatay' ? 'landscape' : 'portrait'}; margin: 12mm 12mm 14mm; @bottom-center { content: "Sayfa " counter(page) " / " counter(pages); font: 9px sans-serif; color: #5d6b82; } }</style>`;
/** Raporu yazdırma penceresine gönderir; önizlemede pencerenin içinde gösterir. */
function raporOnizle(baslik, html, yon, geri) {
  const tam = `${raporYon(yon)}<div class="rapor">${html}</div>`;
  const dlg = $('#dlg');
  const yazdirBtn = ARTIFACT ? [] : [{ ad: 'PDF olarak kaydet / Yazdır', primary: true, tikla: () => { setTimeout(() => yazdir(tam, `${baslik.split('·')[0].trim()} Raporu - ${tarihTr(bugun())}`), 0); } }];
  dialogAc(baslik, `<p class="muted small">${ARTIFACT ? 'Önizleme sürümünde yazdırma kapalıdır; programın kendisinde (HTML dosyası) “PDF olarak kaydet” ile alınır.' : 'Yazdırma penceresinde hedef olarak “PDF olarak kaydet”i seçin.'} Sayfalar A4 boyutundadır; her ders ayrı sayfaya basılır.</p>
    ${sbAnahtarHtml()}<div class="rapor-onizle-alan"><div class="rapor rapor-onizle ${yon === 'yatay' ? 'yatay' : ''} ${raporSb() ? 'sb' : ''}">${html}</div></div>`, [
    ...(geri ? [{ ad: '← Ölçütlere dön', tikla: () => { geri(); return false; } }] : []),
    ...yazdirBtn,
    { ad: 'Kapat' },
  ]);
  dlg.classList.add('genis');
  dlg.addEventListener('close', () => dlg.classList.remove('genis'), { once: true });
  sbDesenEkle();
  sbAnahtarBagla($('#dlgIcerik'));
}
/** Önizlemede "Siyah-beyaz yazıcı" anahtarı: açıkken rapor gri tonlarda gösterilir ve öyle basılır. */
const sbAnahtarHtml = () => `<label class="toggle sb-anahtar"><input type="checkbox" data-sb-anahtar role="switch" ${raporSb() ? 'checked' : ''}><span class="toggle-bar" aria-hidden="true"></span><span><b>Siyah-beyaz yazıcı</b> <small class="muted">açıkken renkler gri tonlara çevrilir; düşüş ve yanlış çubukları çizgili, çizgiler farklı kesikli olur</small></span></label>`;
function sbAnahtarBagla(kok) {
  const k = kok?.querySelector('[data-sb-anahtar]'); if (!k) return;
  k.addEventListener('change', () => {
    S.ayarlar.raporSb = k.checked; kaydet();
    document.querySelectorAll('.rapor-onizle').forEach(r => r.classList.toggle('sb', k.checked));
    const a = $('#aSiyahBeyaz'); if (a) a.checked = k.checked;
  });
}

// --- Öğrenci Gelişim raporu ---
function anRaporGrafik(genislik = 760) {
  const kap = document.createElement('div'), lj = document.createElement('div');
  kap.className = 'grafik';
  kap.style.cssText = `position:fixed;left:-30000px;top:0;width:${genislik}px`;
  const asil = $('#anLejant');
  if (asil) asil.id = 'anLejantAsil';
  lj.id = 'anLejant';
  document.body.append(kap, lj);
  const eskiAnim = anAnimasyon;
  anAnimasyon = false;
  try {
    anaGrafikCiz(kap);
    kap.querySelectorAll('.ipucu, [data-an-i], .g-hover-line').forEach(e => e.remove());
    kap.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    return `<div class="rapor-grafik">${kap.innerHTML}</div>${lj.innerHTML.trim() ? `<div class="lejant">${lj.innerHTML}</div>` : ''}`;
  } finally {
    anAnimasyon = eskiAnim; kap.remove(); lj.remove();
    if (asil) asil.id = 'anLejant';
  }
}
function anRaporSiniflar() {
  return S.siniflar.filter(c => S.ogrenciler.some(o => o.sinifId === c.id)).sort(sinifSirala);
}
function anRaporAc() {
  const yedek = { tur: AN.tur, donem: AN.donem };
  AN.tur = ''; AN.donem = '0';
  let dersler;
  try { dersler = anDersler(); } finally { Object.assign(AN, yedek); }
  const siniflar = anRaporSiniflar();
  const tipler = S.kurumTurleri.filter(t => siniflar.some(c => kurumTipi(c.kurum) === t.key));
  const turler = SINAV_TURLERI.filter(t => S.sinavlar.some(s => sinavTuru(s) === t && S.sonuclar[s.id]));
  const secSinif = AN.kapsam.startsWith('sinif:') ? AN.kapsam.slice(6) : '';
  const v = raporSecim.an || {
    kurum: AN.kurumTip || '', ogretmen: AN.ogretmen || '', siniflar: AN.sinifSec?.length ? [...AN.sinifSec] : secSinif ? [secSinif] : AN.ogretmen ? [...anOgretmenSiniflari()] : siniflar.map(c => c.id), sinifDuzen: 'birlikte',
    dersler: ['@toplam', ...dersler], tur: AN.tur || '', donem: AN.donem, grup: AN.grup, olcu: AN.olcu,
    grafik: AN.grafik, nokta: AN.nokta || 'ogrenci', donemTablo: true, istatistik: true, ogrenciListe: false, yon: 'dikey',
  };
  const istSec = new Set(v.istKutu || AN_RAPOR_IST.map(x => x[0]));
  const sinifSec = new Set(v.siniflar), dersSec = new Set(v.dersler);
  const dersKutu = d => raporKutu('ders', d, esc(d), dersSec.has(d));
  const grup = a => dersler.filter(d => dersAlani(d) === a);
  const html = `<div class="rapor-form">
    <fieldset><legend>1. Kurum ve sınıflar</legend>
      <div class="rapor-satir">
        ${raporSecenek('kurum', 'Kurum', [['', 'Hepsi birden (okul ve kurs)'], ...tipler.map(t => [t.key, t.ad])], v.kurum)}
        ${raporSecenek('ogretmen', 'Öğretmen', [['', 'Bütün öğretmenler'], ...S.personel.filter(p => (p.siniflar || []).length).sort((x, y) => cmpTr(x.ad, y.ad)).map(p => [p.id, `${p.ad}${p.brans ? ' · ' + p.brans : ''}`])], v.ogretmen || '')}
        ${raporSecenek('sinifDuzen', 'Sınıflar nasıl basılsın?', [['birlikte', 'Seçilen sınıflar birlikte'], ['ayri', 'Her sınıf ayrı ayrı']], v.sinifDuzen)}
      </div>
      ${hepsiDugmeleri('[name="sinif"]')}
      <div class="rapor-liste">${siniflar.map(c => raporKutu('sinif', c.id, `${esc(seviyeAdi(c.seviye))}${c.sube ? ' / ' + esc(c.sube) : ''} <small class="muted">${esc(kurumTipAdi(kurumTipi(c.kurum)))}${c.ornek ? ' · örnek' : ''}</small>`, sinifSec.has(c.id), ` data-tip="${esc(kurumTipi(c.kurum))}"`)).join('')}</div>
    </fieldset>
    <fieldset><legend>2. Dersler (her ders ayrı sayfada)</legend>
      ${hepsiDugmeleri('[name="ders"]')}
      <div class="rapor-liste">
        ${raporKutu('ders', '@toplam', '<b>Toplam</b> (bütün dersler)', dersSec.has('@toplam'))}
        ${raporKutu('ders', '@sozel', '<b>Sözel dersler</b> toplamı', dersSec.has('@sozel'))}
        ${raporKutu('ders', '@sayisal', '<b>Sayısal dersler</b> toplamı', dersSec.has('@sayisal'))}
        ${grup('sozel').map(dersKutu).join('')}${grup('sayisal').map(dersKutu).join('')}
      </div>
      ${dersler.length ? '' : '<p class="muted small">Sınav sonuçlarında ders bilgisi yok; yalnızca toplam basılabilir.</p>'}
    </fieldset>
    <fieldset><legend>3. Sınav ve dönem</legend>
      <div class="rapor-satir">
        ${raporSecenek('tur', 'Sınav türü', [['', 'Bütün türler'], ...turler.map(t => [t, t])], v.tur)}
        ${raporSecenek('donem', 'Hangi dönem?', RAPOR_DONEM, v.donem)}
        ${raporSecenek('grup', 'Göster', [['sinav', 'Sınava göre'], ['ay', 'Aya göre'], ['yil', 'Yıla göre']], v.grup)}
        ${raporSecenek('olcu', 'Ölçü', [['net', 'Net'], ['oran', 'Başarı yüzdesi'], ['puan', 'Tahmini puan']], v.olcu)}
      </div>
      ${raporSistemHtml(v.konuSistem || '')}
      <p class="muted small">MEB: 12. sınıf konuları · TYT/AYT: TYT ve AYT konuları. Grafikler (işlenmiş / işlenmemiş konulara göre), tablolar ve konu listeleri bu seçime göre hazırlanır; TYT ve AYT türündeki sınavlar her zaman TYT/AYT konularıyla değerlendirilir.</p>
    </fieldset>
    <fieldset><legend>4. Sayfada neler olsun?</legend>
      <div class="rapor-satir">
        ${raporSecenek('grafik', 'Grafik türü', RAPOR_GRAFIK, v.grafik)}
        ${raporSecenek('nokta', 'Dağılım noktaları', [['ogrenci', 'Öğrenciye göre'], ['sinif', 'Sınıfa göre'], ['sinav', 'Sınava göre']], v.nokta)}
        ${raporSecenek('yon', 'Sayfa yönü', [['dikey', 'Dikey (A4)'], ['yatay', 'Yatay (A4)']], v.yon)}
      </div>
      <div class="rapor-liste tek">
        ${raporKutu('donemTablo', '1', '<b>Dönem tablosu</b>: her dönemin ortalaması, en yüksek ve en düşük öğrenci, katılım', v.donemTablo)}
        ${raporKutu('istatistik', '1', '<b>İstatistik kutuları</b> (tablonun altında). Hangilerinin basılacağını aşağıdan seçin:', v.istatistik)}
      </div>
      <div class="rapor-ist-sec" id="raporIstSec">${hepsiDugmeleri('[name="istKutu"]')}
        <div class="rapor-liste">${AN_RAPOR_IST.map(([k, ad]) => raporKutu('istKutu', k, esc(ad), istSec.has(k))).join('')}</div></div>
      <div class="rapor-liste tek">
        ${raporKutu('ogrenciListe', '1', '<b>Öğrenci listesi</b>: her öğrencinin ilk ve son sonucu, değişimi', v.ogrenciListe)}
        ${raporKutu('islenenListe', '1', '<b>İşlenen konular listesi</b>: seçilen sınıfların seviyesinde “işlendi” işaretlenen konular (ders ve ünite ünite)', v.islenenListe)}
        ${raporKutu('islenmemisListe', '1', '<b>İşlenmemiş konular listesi</b>: henüz işlenmemiş konular', v.islenmemisListe)}
      </div>
    </fieldset></div>`;
  dialogAc('Öğrenci Gelişim Analizi · Çıktı al (PDF)', html, [
    { ad: 'Vazgeç' },
    { ad: 'Önizle', tikla: () => anRaporHazirla(true) },
    ...(ARTIFACT ? [] : [{ ad: 'PDF olarak kaydet / Yazdır', primary: true, tikla: () => anRaporHazirla(false) }]),
  ]);
  const f = $('#dlgIcerik');
  const nokta = f.querySelector('[name="nokta"]').closest('label');
  const suz = () => {
    const tip = f.querySelector('[name="kurum"]').value;
    f.querySelectorAll('.rapor-kutu[data-tip]').forEach(l => { l.hidden = !!tip && l.dataset.tip !== tip; });
    nokta.hidden = f.querySelector('[name="grafik"]').value !== 'dagilim';
  };
  f.querySelector('[name="kurum"]').addEventListener('change', suz);
  // öğretmen seçilince yalnız onun sınıfları ve branş dersi işaretlenir (sonra elle değiştirilebilir)
  f.querySelector('[name="ogretmen"]').addEventListener('change', e => {
    const p = S.personel.find(x => x.id === e.target.value);
    const ogs = p ? new Set(p.siniflar || []) : null;
    f.querySelectorAll('[name="sinif"]').forEach(k => { k.checked = !ogs || ogs.has(k.value); });
    if (p?.brans && f.querySelector(`[name="ders"][value="${CSS.escape(p.brans)}"]`)) f.querySelectorAll('[name="ders"]').forEach(k => { k.checked = k.value === p.brans; });
  });
  f.querySelector('[name="grafik"]').addEventListener('change', suz);
  raporSistemBagla(f);
  const istAna = f.querySelector('[name="istatistik"]'), istKap = f.querySelector('#raporIstSec');
  const istGuncel = () => istKap.classList.toggle('pasif', !istAna.checked);
  istAna.addEventListener('change', istGuncel); istGuncel();
  suz();
}
/** Penceredeki seçimlerle raporu kurar. onizle: pencerede gösterir; değilse yazdırır. */
function anRaporHazirla(onizle) {
  const r = raporOku();
  const v = {
    kurum: r.deger('kurum'), ogretmen: r.deger('ogretmen'), siniflar: r.kutular('sinif'), sinifDuzen: r.deger('sinifDuzen'), dersler: r.kutular('ders'),
    tur: r.deger('tur'), donem: r.deger('donem'), grup: r.deger('grup'), olcu: r.deger('olcu'), grafik: r.deger('grafik'), nokta: r.deger('nokta'),
    donemTablo: r.isaret('donemTablo'), istatistik: r.isaret('istatistik'), istKutu: r.kutular('istKutu'), ogrenciListe: r.isaret('ogrenciListe'), yon: r.deger('yon'),
    islenenListe: r.isaret('islenenListe'), islenmemisListe: r.isaret('islenmemisListe'), konuSistem: r.deger('konuSistem'),
  };
  if (!v.siniflar.length) { toast('En az bir sınıf seçin.'); return false; }
  if (!v.dersler.length) { toast('En az bir ders seçin.'); return false; }
  if (v.istatistik && !v.istKutu.length) v.istatistik = false;
  raporSecim.an = v;
  const html = anRaporHtml(v);
  if (!html) { toast('Seçilen sınıf, ders ve dönemde sınav sonucu yok.'); return false; }
  if (onizle) { raporOnizle('Öğrenci Gelişim Analizi · Önizleme', html, v.yon, anRaporAc); return false; }
  setTimeout(() => yazdir(`${raporYon(v.yon)}<div class="rapor">${html}</div>`, `Öğrenci Gelişim Analizi Raporu - ${tarihTr(bugun())}`), 0);
}
function anRaporHtml(v) { return sistemleCalis(v.konuSistem, () => anRaporHtmlIc(v)); }
function anRaporHtmlIc(v) {
  const gruplar = v.sinifDuzen === 'ayri' ? v.siniflar.map(id => [id]) : [v.siniflar];
  const yedekAN = { ...AN }, yedekSon = anSon;
  const sayfalar = [];
  const tekSayfa = gruplar.length === 1 && v.dersler.length === 1;   // tek sayfalık raporda dönem tablosu yerinde kalır
  if (v.donemTablo && !tekSayfa) v = { ...v, donemSonda: true };
  try {
    Object.assign(AN, { ogretmen: '', kurumTip: '', kapsam: 'tum', tur: v.tur, donem: v.donem, grup: v.grup, olcu: v.olcu, grafik: v.grafik || 'cizgi', nokta: v.nokta, ogr: '', pastaDonem: '' });
    for (const g of gruplar) {
      AN.siniflar = new Set(g);
      const cl = g.map(sinifBul).filter(Boolean).sort(sinifSirala);
      const tipAd = [...new Set(cl.map(c => kurumTipAdi(kurumTipi(c.kurum))))].join(' ve ');
      const sinifYazi = cl.length === anRaporSiniflar().length ? 'Bütün sınıflar' : cl.length > 6 ? `${cl.length} sınıf` : cl.map(c => `${seviyeAdi(c.seviye)}${c.sube ? ' / ' + c.sube : ''}`).join(', ');
      // Konu listesi istenmişse her dersin işlenen / işlenmemiş konuları KENDİ sayfasının altına yazılır.
      // Toplam ve alan (sözel / sayısal) sayfalarında derslere göre özet çıkar; kendi sayfası olan derslerin tablosu orada tekrar edilmez.
      const konuVar = v.islenenListe || v.islenmemisListe;
      const sayfaDersleri = new Set(v.dersler.filter(d => !d.startsWith('@')).map(norm));
      const yazilan = new Set();
      const sayfaEkle = (html, konu) => { const i = html.lastIndexOf('</article>'); sayfalar.push(konu && i >= 0 ? html.slice(0, i) + konu + html.slice(i) : html + konu); };
      for (const dv of v.dersler) {
        const ders = dv === '@toplam' ? '' : dv;
        AN.ders = ders;
        const kayit = anVeri();
        if (!kayit.length) continue;
        const donemler = anDonemler(kayit), ogrenciler = anOgrenciler(donemler);
        anSon = { donemler, ogrenciler };
        const ogrt = v.ogretmen ? S.personel.find(x => x.id === v.ogretmen) : null;
        const konu = !konuVar ? '' : dv.startsWith('@')
          ? anRaporKonuSayfa(v, { siniflar: g, dersler: [dv], haric: sayfaDersleri, gomulu: true, yazilan, yalnizOzet: sayfaDersleri.size > 0 })
          : anRaporKonuSayfa(v, { siniflar: g, dersler: [dv], gomulu: true, yazilan });
        sayfaEkle(anRaporSayfa(v, ders, kayit, donemler, ogrenciler, `${ogrt ? `Öğretmen: ${esc(ogrt.ad)} · ` : ''}${esc(tipAd)} · ${esc(sinifYazi)}`), konu);
      }
      // Sınav sonucu olmadığı için sayfası çıkmayan dersler: konuları son sayfada, yine ders ders
      if (konuVar) { const secilen = v.dersler.filter(d => !d.startsWith('@')); const kalan = secilen.length ? anRaporKonuSayfa(v, { siniflar: g, dersler: secilen, haric: yazilan }) : ''; if (kalan) sayfalar.push(kalan); }
    }
    if (v.donemSonda && sayfalar.length) { const son = anDonemSonSayfa(v); if (son) sayfalar.push(son); }
  } finally {
    for (const k of Object.keys(AN)) delete AN[k];
    Object.assign(AN, yedekAN);
    anSon = yedekSon;
  }
  return sayfalar.join('');
}
/** İşlenen / işlenmemiş konular, ders ders ve ünite ünite.
 *  o.siniflar / o.dersler: kapsam (yoksa raporun seçimi); o.haric: tablosu başka yerde yazılan dersler (norm);
 *  o.gomulu: ders sayfasının altına eklenecek bölüm (başlıksız); o.yazilan: tablosu yazılan dersler buraya eklenir.
 *  Gömülü değilse ayrı bir sayfa döner; yazılacak ders yoksa boş metin. */
function anRaporKonuSayfa(v, o = {}) {
  const cl = (o.siniflar || v.siniflar).map(sinifBul).filter(Boolean);
  const seviyeler = new Set(cl.flatMap(c => sinifKonuSeviyeleri(c.seviye, c.kurum)));
  const dsec = o.dersler || v.dersler;
  const tum = dsec.some(d => d === '@toplam');
  const alanlar = new Set(dsec.filter(d => d === '@sozel' || d === '@sayisal').map(d => d.slice(1)));
  const adlar = new Set(dsec.filter(d => !d.startsWith('@')).map(norm));
  const dersUygun = d => tum || alanlar.has(dersAlani(d)) || adlar.has(norm(d));
  const ornekSinif = cl.some(c => c.ornek);
  let l = (S.konular || []).filter(k => seviyeler.has(String(k.seviye)) && dersUygun(k.ders));
  if (ornekSinif && l.some(k => k.ornek)) l = l.filter(k => k.ornek); else l = l.filter(k => !k.ornek);
  const gruplar = new Map();
  l.forEach(k => { const a = k.ders + '|' + k.seviye; let g = gruplar.get(a); if (!g) gruplar.set(a, g = { ders: k.ders, seviye: k.seviye, konular: [] }); g.konular.push(k); });
  const sirali = [...gruplar.values()].sort((a, b) => cmpTr(a.ders, b.ders) || konuSeviyeSira(a.seviye) - konuSeviyeSira(b.seviye));
  // Her ders kendi bölümünde: altında o dersin (her seviyesi için) işlenen ve işlenmemiş konuları yan yana bir tabloda
  const isl = v.islenenListe, islm = v.islenmemisListe;
  const dersler = [];
  sirali.forEach(g => { let d = dersler[dersler.length - 1]; if (!d || d.ad !== g.ders) dersler.push(d = { ad: g.ders, gruplar: [] }); d.gruplar.push(g); });
  const yuzdeYaz = (a, n) => (n ? Math.round(a / n * 100) : 0);
  const konuHucre = (ks, islendi, sutun = 3) => ks.length
    ? `<ul class="rk-liste ${islendi ? 'isl' : 'islm'}${sutun > 1 && ks.length > 1 ? ` rk-sutun${sutun}` : ''}">${ks.map(k => `<li><span class="rk-i" aria-hidden="true">${islendi ? '✓' : '○'}</span>${esc(k.ad)}</li>`).join('')}</ul>`
    : `<span class="rk-yok">${islendi ? 'İşlenen konu yok' : 'Hepsi işlendi'}</span>`;
  const seviyeTablo = g => {
    const ks = g.konular.slice().sort((a, b) => (a.sira ?? 0) - (b.sira ?? 0));
    const iN = ks.filter(konuIslendiMi).length;
    const uniteler = new Map();
    ks.forEach(k => { const u = String(k.unite || '').trim(); (uniteler.get(u) || uniteler.set(u, []).get(u)).push(k); });
    // Ünitesi olmayan listelerde (TYT/AYT) her satır zaten bir ünite: ünite sütunu yok, konular iki sütunda
    const uniteVar = [...uniteler.keys()].some(Boolean), sutun = 3; // her derste konular 3'lü yan yana
    const satirlar = [...uniteler].map(([u, l]) => {
      const a = l.filter(konuIslendiMi), b = l.filter(k => !konuIslendiMi(k));
      return `<tr>${uniteVar ? `<th scope="row" class="rk-unite">${u ? esc(u) : 'Diğer'}<small>${a.length} / ${l.length}</small></th>` : ''}${isl ? `<td>${konuHucre(a, true, sutun)}</td>` : ''}${islm ? `<td>${konuHucre(b, false, sutun)}</td>` : ''}</tr>`;
    }).join('');
    return `<table class="rapor-tablo rk-tablo"><thead>
      <tr class="rk-seviye"><th colspan="${(uniteVar ? 1 : 0) + (isl ? 1 : 0) + (islm ? 1 : 0)}">${esc(seviyeAdi(g.seviye))}${uniteVar ? '' : ' · üniteler'}<span>${iN} / ${ks.length} konu işlendi · %${yuzdeYaz(iN, ks.length)}</span></th></tr>
      <tr>${uniteVar ? '<th class="rk-unite">Ünite</th>' : ''}${isl ? `<th>✓ İşlenen konular <small>${iN}</small></th>` : ''}${islm ? `<th>○ İşlenmemiş konular <small>${ks.length - iN}</small></th>` : ''}</tr></thead>
      <tbody>${satirlar}</tbody></table>`;
  };
  const dersBolum = d => {
    const hepsi = d.gruplar.flatMap(g => g.konular), iN = hepsi.filter(konuIslendiMi).length;
    return `<section class="rapor-blok rk-ders"><h2>${o.gomulu ? `<span class="rk-isaret" aria-hidden="true">✓</span>${esc(d.ad)} · işlenen ve işlenmemiş konular` : esc(d.ad)} <small>${iN} / ${hepsi.length} konu işlendi · %${yuzdeYaz(iN, hepsi.length)}</small></h2>${d.gruplar.map(seviyeTablo).join('')}</section>`;
  };
  const ozet = dersler.length > 1 ? `<section class="rapor-blok rk-ozet-blok"><h2>${o.gomulu ? '<span class="rk-isaret" aria-hidden="true">✓</span>İşlenen ve işlenmemiş konular · derslere göre özet' : 'Derslere göre özet'}</h2><table class="rapor-tablo rk-ozet"><thead><tr><th>Ders</th><th class="sag">Konu</th><th class="sag">✓ İşlenen</th><th class="sag">○ İşlenmemiş</th><th class="sag">İşlenen %</th></tr></thead><tbody>${dersler.map(d => {
    const hepsi = d.gruplar.flatMap(g => g.konular), iN = hepsi.filter(konuIslendiMi).length;
    return `<tr><td><b>${esc(d.ad)}</b></td><td class="sag">${hepsi.length}</td><td class="sag">${iN}</td><td class="sag">${hepsi.length - iN}</td><td class="sag"><b>%${yuzdeYaz(iN, hepsi.length)}</b></td></tr>`;
  }).join('')}</tbody></table></section>` : '';
  const sinifYazi = cl.length > 6 ? `${cl.length} sınıf` : cl.sort(sinifSirala).map(c => sinifEtiket(c)).join(', ');
  const sonSinif = cl.filter(c => sonSinifMi(c.seviye));
  const sisYazi = sonSinif.length ? ` · 12. sınıf / mezun: ${[...new Set(sonSinif.map(c => sonSinifYks(c.seviye, c.kurum) ? 'TYT/AYT konuları' : 'MEB 12. sınıf konuları'))].join(' ve ')}` : '';
  let h = raporBas('Öğrenci Gelişim Analizi · Konu durumu', 'İşlenen ve işlenmemiş konular', `${esc(sinifYazi)}${sisYazi} · ${l.length ? `${l.filter(konuIslendiMi).length} / ${l.length} konu işlendi` : 'Bu seviye ve derslerde konu listesi yok'}`);
  const haric = o.haric || new Set();
  const yazilacak = dersler.filter(d => !haric.has(norm(d.ad)));
  if (!o.yalnizOzet) yazilacak.forEach(d => o.yazilan?.add(norm(d.ad)));
  if (o.gomulu) {
    if (!l.length) return '';
    // Toplam / alan sayfası: önce özet, sonra kendi sayfası olmayan derslerin tabloları
    // ders ders sayfa da seçildiyse toplam / alan sayfasında yalnız özet (ayrıntı her dersin kendi sayfasında)
    if (o.yalnizOzet) return dersler.length > 1 ? `<div class="rapor-konular rk-gomulu">${ozet}</div>` : '';
    return `<div class="rapor-konular rk-gomulu">${dersler.length > 1 ? ozet : ''}${yazilacak.map(dersBolum).join('')}</div>`;
  }
  if (o.haric && !yazilacak.length) return '';
  h += l.length ? (o.haric ? '' : ozet) + yazilacak.map(dersBolum).join('') : `<p class="muted">Bu seviye ve derslerde konu listesi yok. Konular Etüt sekmesinden yüklenir.</p>`;
  return `<article class="rapor-sayfa rapor-konular">${h}</article>`;
}
/** Dönem tablosu: her dönemin sınavları, katılım, ortalama, en yüksek / en düşük öğrenci. */
function anDonemTablo(donemler, sinavAdlari = false) {
  return `<table class="rapor-tablo"><thead><tr><th>Dönem</th><th class="sag">Sınav</th><th class="sag">Katılım</th><th class="sag">Ortalama</th><th class="sag">En yüksek</th><th class="sag">En düşük</th><th class="sag">Ortadaki yarı</th><th class="sag">Önceki döneme göre</th></tr></thead><tbody>
      ${donemler.map((d, i) => { const l = [...d.ogrOrt.values()]; return `<tr><td>${esc(d.uzunAd)}${sinavAdlari ? `<small class="donem-sinav">${[...d.sinavlar.values()].sort((a, b) => cmpTr(a.s.tarih, b.s.tarih)).map(x => `${esc(x.s.ad)}${x.s.tarih ? ` (${tarihTr(x.s.tarih)})` : ''}`).join(' · ')}</small>` : ''}</td><td class="sag">${d.sinavSayisi}</td><td class="sag">${d.katilim}</td><td class="sag"><b>${olcuFmt(d.ort)}</b></td><td class="sag">${olcuFmt(Math.max(...l))}</td><td class="sag">${olcuFmt(Math.min(...l))}</td><td class="sag">${olcuFmt(d.q1)} – ${olcuFmt(d.q3)}</td><td class="sag">${i ? degisimHtml(d.ort - donemler[i - 1].ort) : '<span class="muted">—</span>'}</td></tr>`; }).join('')}
      </tbody></table>`;
}
/** Çok sayfalı raporda dönem tablosu bir kez, raporun en sonunda: bütün seçili sınıflar ve dersler. */
function anDonemSonSayfa(v) {
  AN.siniflar = new Set(v.siniflar); AN.ders = '';
  const kayit = anVeri(); if (!kayit.length) return '';
  const donemler = anDonemler(kayit);
  const alt = `Bu tablo raporun tamamı içindir: seçili bütün sınıflar ve bütün dersler · ${esc(v.tur || 'Bütün sınav türleri')} · Ölçü: ${olcuAd()}`;
  return `<article class="rapor-sayfa">${raporBas('Öğrenci Gelişim Analizi · İstatistik raporu', 'Dönem tablosu · raporda kullanılan sınavlar', alt, { ad: `${RAPOR_DONEM_AD[v.donem] || ''} istatistik raporu`, aralik: raporAralik(kayit.map(k => k.s), donemBaslangic()) })}
    <section class="rapor-blok"><h2>Dönem tablosu</h2>${anDonemTablo(donemler, true)}</section></article>`;
}
function anRaporSayfa(v, ders, kayit, donemler, ogrenciler, kimler) {
  const dersAd = ders ? dersSecimAdi(ders) : 'Toplam (bütün dersler)';
  const ilk = donemler[0], son = donemler[donemler.length - 1];
  const sinavSay = new Set(kayit.map(k => k.s.id)).size;
  const altYazi = `${kimler} · ${esc(v.tur || 'Bütün sınav türleri')} · ${esc(RAPOR_DONEM.find(x => x[0] === v.donem)?.[1] || '')} · ${esc({ sinav: 'Sınava göre', ay: 'Aya göre', yil: 'Yıla göre' }[v.grup])} · Ölçü: ${olcuAd()}`;
  const olcuBaslik = AN.olcu === 'oran' ? 'Başarı yüzdesi' : AN.olcu === 'puan' ? (AN.ders ? 'Puan katkısı' : 'Tahmini puan') : 'Net';
  const donemBilgi = { ad: `${RAPOR_DONEM_AD[v.donem] || ''} istatistik raporu`, aralik: raporAralik(kayit.map(k => k.s), donemBaslangic()) };
  let h = raporBas('Öğrenci Gelişim Analizi · İstatistik raporu', `${dersAd} · ${olcuBaslik} istatistik raporu`, altYazi, donemBilgi);
  const soruSay = soruSayisiHtml(ders);
  const soruNot = soruSay ? `<p class="grafik-alt">${soruSay}</p>` : '';
  if (v.grafik) h += `<section class="rapor-blok"><h2>${esc(dersAd)} · ${v.grafik === 'pasta' ? `dağılım (${esc(son.uzunAd)})` : olcuAd() + ' gelişimi'}</h2>${anRaporGrafik()}${soruNot}</section>`;
  else if (soruNot) h += soruNot;
  if (v.donemTablo && !v.donemSonda) h += `<section class="rapor-blok"><h2>Dönem tablosu</h2>${anDonemTablo(donemler)}</section>`;
  if (v.istatistik) {
    const ist = raporIstatistik(kayit.map(k => k.v));
    const enY = kayit.reduce((a, k) => (k.v > a.v ? k : a)), enD = kayit.reduce((a, k) => (k.v < a.v ? k : a));
    const esik = AN.olcu === 'oran' ? 0.5 : 0.05;
    const gl = ogrenciler.filter(x => Number.isFinite(x.degisim));
    const yuk = gl.filter(x => x.degisim > esik).length, dus = gl.filter(x => x.degisim < -esik).length;
    // başarı seviyeleri her zaman yüzdeyle (Ayarlar'daki sınırlar yüzdedir), son dönemde
    const eskiO = AN.olcu; AN.olcu = 'oran';
    let dOran; try { dOran = anDonemler(anVeri()).find(x => x.key === son.key); } finally { AN.olcu = eskiO; }
    const A = S.ayarlar, sv = { eksik: 0, orta: 0, iyi: 0 };
    if (dOran) dOran.ogrOrt.forEach(x => { sv[x < A.esikEksik ? 'eksik' : x < A.esikIyi ? 'orta' : 'iyi']++; });
    const ilkUc = [...son.ogrOrt].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, x]) => `${esc(adSoyad(ogrenciBul(id)))} (${olcuFmt(x)})`);
    const yukUc = gl.filter(x => x.degisim > esik).sort((a, b) => b.degisim - a.degisim).slice(0, 3).map(x => `${esc(adSoyad(x.o))} (${degisimHtml(x.degisim)})`);
    const kutu = {
      genel: ['Genel ortalama', olcuFmt(ist.ort), `${ist.n} sonucun ortalaması`],
      sonDonem: ['Son dönem ortalaması', olcuFmt(son.ort), esc(son.uzunAd)],
      ilkSon: ['İlk dönemden son döneme', donemler.length > 1 ? degisimHtml(son.ort - ilk.ort) : '—', donemler.length > 1 ? `${esc(ilk.uzunAd)} → ${esc(son.uzunAd)}` : 'en az iki dönem gerekir'],
      medyan: ['Ortanca (medyan)', olcuFmt(ist.medyan), 'sonuçların tam ortası'],
      yayilim: ['Yayılım (standart sapma)', AN.olcu === 'oran' ? fmt(ist.ss, 1) + ' puan' : fmt(ist.ss, 2), 'küçükse sonuçlar birbirine yakın'],
      enYuksek: ['En yüksek sonuç', olcuFmt(ist.max), `${esc(adSoyad(enY.o))} · ${esc(enY.s.ad)}`],
      enDusuk: ['En düşük sonuç', olcuFmt(ist.min), `${esc(adSoyad(enD.o))} · ${esc(enD.s.ad)}`],
      ogrSinav: ['Öğrenci / sınav', `${ogrenciler.length} / ${sinavSay}`, `${donemler.length} dönemde ${kayit.length} sonuç`],
      yukDus: ['Yükselen / düşen öğrenci', `▲ ${yuk} · ▼ ${dus}`, `${gl.length - yuk - dus} öğrencide değişim yok`],
      seviye: ['Başarı seviyeleri (son dönem)', `${sv.iyi} · ${sv.orta} · ${sv.eksik}`, `iyi (%${A.esikIyi}+) · geliştirilmeli · eksik (%${A.esikEksik} altı)`],
      basarili: ['Son dönemin en başarılıları', ilkUc.join('<br>') || '—', ''],
      yukselen: ['En çok yükselenler', yukUc.join('<br>') || '—', ''],
    };
    const secili = new Set(v.istKutu || AN_RAPOR_IST.map(x => x[0]));
    h += raporIstHtml(`${esc(dersAd)} · ${olcuBaslik.toLocaleLowerCase('tr')} istatistikleri <small class="rapor-ist-donem">${esc(donemBilgi.ad.replace(/ istatistik raporu$/, ''))} · ${donemBilgi.aralik}</small>`,
      AN_RAPOR_IST.filter(([k]) => secili.has(k)).map(([k]) => kutu[k]));
  }
  if (v.ogrenciListe) {
    const l = ogrenciler.slice().sort((a, b) => b.son - a.son);
    h += `<section class="rapor-blok rapor-ogr"><h2>Öğrenci listesi (${l.length})</h2><table class="rapor-tablo"><thead><tr><th class="sag">Sıra</th><th>Öğrenci</th><th>Sınıf</th><th class="sag">Sınav</th><th class="sag">İlk</th><th class="sag">Son</th><th class="sag">Değişim</th></tr></thead><tbody>
      ${l.map((x, i) => `<tr><td class="sag">${i + 1}</td><td>${esc(adSoyad(x.o))}${x.o.no ? ` <small class="muted">${esc(x.o.no)}</small>` : ''}</td><td>${esc(sinifEtiket(sinifBul(x.o.sinifId)))}</td><td class="sag">${x.sinav}</td><td class="sag">${olcuFmt(x.ilk)}</td><td class="sag"><b>${olcuFmt(x.son)}</b></td><td class="sag">${degisimHtml(x.degisim)}</td></tr>`).join('')}
      </tbody></table></section>`;
  }
  return `<article class="rapor-sayfa">${h}</article>`;
}

// --- Personel Performans raporu ---
function ppRaporAc() {
  personelYukle();
  const kisiler = S.personel.filter(p => p.brans).sort((x, y) => cmpTr(x.ad, y.ad));
  const branslar = [...new Set(kisiler.map(p => p.brans))].sort(cmpTr);
  if (!branslar.length) { toast('Önce branşı olan personel ekleyin.'); return; }
  const turler = SINAV_TURLERI.filter(t => S.sinavlar.some(s => sinavTuru(s) === t && S.sonuclar[s.id]));
  const v = raporSecim.pp || {
    branslar: PP.brans ? [PP.brans] : branslar, kisiler: PP.ogretmen ? [PP.ogretmen] : kisiler.map(p => p.id),
    duzen: PP.ogretmen ? 'ogretmen' : 'brans', tur: PP.tur, olcu: PP.olcu, grafik: PP.grafik, nokta: PP.nokta || 'ogrenci',
    ogretmenTablo: true, sinavTablo: true, istatistik: true, yon: 'dikey',
  };
  const bSec = new Set(v.branslar), kSec = new Set(v.kisiler);
  const html = `<div class="rapor-form">
    <fieldset><legend>1. Branşlar (her branş ayrı sayfada)</legend>
      ${hepsiDugmeleri('[name="brans"]')}
      <div class="rapor-liste">${branslar.map(b => raporKutu('brans', b, `${esc(b)} <small class="muted">${kisiler.filter(p => p.brans === b).length} öğretmen</small>`, bSec.has(b))).join('')}</div>
    </fieldset>
    <fieldset><legend>2. Öğretmenler</legend>
      ${hepsiDugmeleri('[name="kisi"]')}
      <div class="rapor-liste">${kisiler.map(p => raporKutu('kisi', p.id, `${esc(p.ad)} <small class="muted">${esc(p.brans)}</small>`, kSec.has(p.id), ` data-brans="${esc(p.brans)}"`)).join('')}</div>
      <div class="rapor-satir">${raporSecenek('duzen', 'Sayfalar nasıl olsun?', [['brans', 'Her branş bir sayfa (öğretmenler birlikte)'], ['ikisi', 'Her branş bir sayfa ve her öğretmen ayrı sayfa'], ['ogretmen', 'Yalnız öğretmenler (her öğretmen ayrı sayfa)']], v.duzen)}</div>
    </fieldset>
    <fieldset><legend>3. Sınav ve ölçü</legend>
      <div class="rapor-satir">
        ${raporSecenek('tur', 'Sınav türü', [['', 'Bütün türler'], ...turler.map(t => [t, t])], v.tur)}
        ${raporSecenek('olcu', 'Ölçü', [['oran', 'Başarı yüzdesi'], ['net', 'Net']], v.olcu)}
      </div>
    </fieldset>
    <fieldset><legend>4. Sayfada neler olsun?</legend>
      <div class="rapor-satir">
        ${raporSecenek('grafik', 'Grafik türü', [['cizgi', 'Çizgi grafik'], ['mum', 'Mum grafik'], ['sutun', 'Sütun grafik'], ['dagilim', 'Dağılım grafiği'], ['pasta', 'Pasta grafik'], ['', 'Grafik olmasın']], v.grafik)}
        ${raporSecenek('nokta', 'Dağılım noktaları', [['ogrenci', 'Öğrenciye göre'], ['sinif', 'Sınıfa göre']], v.nokta)}
        ${raporSecenek('yon', 'Sayfa yönü', [['dikey', 'Dikey (A4)'], ['yatay', 'Yatay (A4)']], v.yon)}
      </div>
      <div class="rapor-liste tek">
        ${raporKutu('ogretmenTablo', '1', '<b>Öğretmen tablosu</b>: son sınavda sınıflarının ortalaması, kurum ortalaması, fark ve gelişim', v.ogretmenTablo)}
        ${raporKutu('sinavTablo', '1', '<b>Sınav tablosu</b>: sınavlara göre sonuçlar', v.sinavTablo)}
        ${raporKutu('istatistik', '1', '<b>İstatistikler</b> (tablonun altında)', v.istatistik)}
      </div>
    </fieldset></div>`;
  dialogAc('Personel Performans Analizi · Çıktı al (PDF)', html, [
    { ad: 'Vazgeç' },
    { ad: 'Önizle', tikla: () => ppRaporHazirla(true) },
    ...(ARTIFACT ? [] : [{ ad: 'PDF olarak kaydet / Yazdır', primary: true, tikla: () => ppRaporHazirla(false) }]),
  ]);
  const f = $('#dlgIcerik');
  const nokta = f.querySelector('[name="nokta"]').closest('label');
  const suz = () => {
    const b = new Set([...f.querySelectorAll('[name="brans"]:checked')].map(x => x.value));
    f.querySelectorAll('.rapor-kutu[data-brans]').forEach(l => { l.hidden = !b.has(l.dataset.brans); });
    nokta.hidden = f.querySelector('[name="grafik"]').value !== 'dagilim';
  };
  f.addEventListener('change', e => { if (e.target.name === 'brans' || e.target.name === 'grafik') suz(); });
  f.addEventListener('click', e => { if (e.target.closest('[data-hepsi]')) setTimeout(suz, 0); });
  suz();
}
function ppRaporHazirla(onizle) {
  const r = raporOku();
  const v = {
    branslar: r.kutular('brans'), kisiler: r.kutular('kisi'), duzen: r.deger('duzen'), tur: r.deger('tur'), olcu: r.deger('olcu'),
    grafik: r.deger('grafik'), nokta: r.deger('nokta'), ogretmenTablo: r.isaret('ogretmenTablo'), sinavTablo: r.isaret('sinavTablo'), istatistik: r.isaret('istatistik'), yon: r.deger('yon'),
  };
  if (!v.branslar.length) { toast('En az bir branş seçin.'); return false; }
  if (v.duzen !== 'brans' && !v.kisiler.length) { toast('En az bir öğretmen seçin.'); return false; }
  raporSecim.pp = v;
  const html = ppRaporHtml(v);
  if (!html) { toast('Seçilen branşlarda ve sınav türünde sonuç yok.'); return false; }
  if (onizle) { raporOnizle('Personel Performans Analizi · Önizleme', html, v.yon, ppRaporAc); return false; }
  setTimeout(() => yazdir(`${raporYon(v.yon)}<div class="rapor">${html}</div>`, `Personel Performans Raporu - ${tarihTr(bugun())}`), 0);
}
function ppRaporHtml(v) {
  const yedek = { ...PP };
  const sayfalar = [];
  try {
    Object.assign(PP, { tur: v.tur, olcu: v.olcu, grafik: v.grafik || 'cizgi', nokta: v.nokta });
    const kSec = new Set(v.kisiler);
    for (const brans of v.branslar) {
      PP.brans = brans; PP.ogretmen = '';
      const kurum = ppBransHesap(brans);
      if (!kurum.length) continue;
      const tum = S.personel.filter(p => p.brans === brans).sort((x, y) => cmpTr(x.ad, y.ad));
      const renk = new Map(tum.map((p, i) => [p.id, PP_RENKLER[i % PP_RENKLER.length]]));
      const veri = tum.filter(p => kSec.has(p.id)).map(p => { const h = ppHesap(p); const son = h.sinavlar[h.sinavlar.length - 1]; return { p, h, son, renk: renk.get(p.id), gelisim: h.sinavlar.length > 1 ? son.fark - h.sinavlar[0].fark : null }; });
      if (v.duzen !== 'ogretmen') sayfalar.push(ppRaporBransSayfa(v, brans, kurum, veri));
      if (v.duzen !== 'brans') veri.filter(x => x.h.sinavlar.length).forEach(x => { PP.ogretmen = x.p.id; sayfalar.push(ppRaporKisiSayfa(v, x, kurum)); });
    }
  } finally { Object.assign(PP, yedek); }
  return sayfalar.join('');
}
const ppRaporGrafik = (kurum, seriler) => `<div class="rapor-grafik pp-rapor-grafik">${ppSeriGrafik(kurum, seriler, 804).replace(/ Noktaların ve sütunların üstüne gelince sınav ve değer yazar\./, '').replace(/ Dilimlerin üstüne gelince[^<]*/, '')}</div>`;
const ppAltYazi = v => `${esc(v.tur || 'Bütün sınav türleri')} · Ölçü: ${v.olcu === 'oran' ? 'başarı yüzdesi' : 'net'}`;
function ppRaporBransSayfa(v, brans, kurum, veri) {
  const sonucVar = veri.filter(x => x.son);
  const ilk = kurum[0], son = kurum[kurum.length - 1];
  const donemBilgi = { ad: `${kurum.length} sınavın istatistik raporu`, aralik: raporAralik(kurum.map(k => k.s)) };
  let h = raporBas('Personel Performans Analizi · İstatistik raporu', `${brans} · branş performansı istatistik raporu`, `${ppAltYazi(v)} · ${veri.length} öğretmen · ${kurum.length} sınav`, donemBilgi);
  if (v.grafik) h += `<section class="rapor-blok"><h2>Sınavlara göre ${esc(brans)} sonuçları</h2>${ppRaporGrafik(kurum, sonucVar.map(x => ({ p: x.p, h: x.h, renk: x.renk })))}</section>`;
  if (v.ogretmenTablo) {
    const l = sonucVar.slice().sort((a, b) => b.son.fark - a.son.fark).concat(veri.filter(x => !x.son));
    h += `<section class="rapor-blok"><h2>Öğretmen tablosu (son sınav)</h2><table class="rapor-tablo"><thead><tr><th>Öğretmen</th><th>Sınıfları</th><th class="sag">Öğrenci</th><th class="sag">Sınav</th><th class="sag">Sınıflarının ort.</th><th class="sag">Kurum ort.</th><th>Kuruma göre</th><th>Gelişim</th></tr></thead><tbody>
      ${l.map(({ p, h: hh, son: z, gelisim }) => { const d = ppDurum(z?.fark); const sn = (p.siniflar || []).map(sinifBul).filter(Boolean).sort(sinifSirala).map(c => sinifAdi(c, true).split(' · ')[0]); return `<tr><td><b>${esc(p.ad)}</b></td><td class="small">${esc(sn.join(', ') || '—')}</td><td class="sag">${hh.ogr || '—'}</td><td class="sag">${hh.sinavlar.length}</td>
        ${z ? `<td class="sag"><b>${ppFmt(z.kendi)}</b></td><td class="sag">${ppFmt(z.genel)}</td><td><span class="pp-durum ${d.k}">${d.ikon} ${ppFarkFmt(z.fark)}</span></td><td>${gelisim == null ? '<span class="muted">—</span>' : ppFarkFmt(gelisim)}</td>` : '<td colspan="4" class="muted">Bu derste sonuç yok</td>'}</tr>`; }).join('')}
      </tbody></table></section>`;
  }
  if (v.sinavTablo) {
    const ks = sonucVar.slice(0, 8);
    h += `<section class="rapor-blok"><h2>Sınav tablosu</h2><table class="rapor-tablo"><thead><tr><th>Sınav</th><th>Tarih</th><th class="sag">Öğrenci</th><th class="sag">Kurum ort.</th>${ks.map(x => `<th class="sag">${esc(x.p.ad)}</th>`).join('')}</tr></thead><tbody>
      ${kurum.map(k => `<tr><td>${esc(sinavKisaAd(k.s))}</td><td>${tarihTr(k.s.tarih)}</td><td class="sag">${k.n}</td><td class="sag"><b>${ppFmt(k.genel)}</b></td>${ks.map(x => { const z = x.h.sinavlar.find(q => q.s.id === k.s.id); return `<td class="sag">${z ? ppFmt(z.kendi) : '<span class="muted">—</span>'}</td>`; }).join('')}</tr>`).join('')}
      </tbody></table>${sonucVar.length > 8 ? `<p class="muted small">Tabloda ilk 8 öğretmen var; diğerleri öğretmen sayfalarında.</p>` : ''}</section>`;
  }
  if (v.istatistik) {
    const say = { ust: 0, orta: 0, alt: 0 };
    sonucVar.forEach(x => { const k = ppDurum(x.son.fark).k; if (say[k] != null) say[k]++; });
    const enIyi = sonucVar.slice().sort((a, b) => b.son.fark - a.son.fark)[0];
    const enGel = sonucVar.filter(x => x.gelisim != null).sort((a, b) => b.gelisim - a.gelisim)[0];
    const ist = raporIstatistik(son.liste.map(q => q.v));
    const ogrSay = new Set(kurum.flatMap(k => k.liste.map(q => q.o.id))).size;
    h += raporIstHtml(`${esc(brans)} branşı istatistikleri <small class="rapor-ist-donem">${donemBilgi.aralik}</small>`, [
      ['Kurum ortalaması (son sınav)', ppFmt(son.genel), esc(son.s.ad)],
      ['İlk sınavdan bu yana', kurum.length > 1 ? ppFarkFmt(son.genel - ilk.genel) : '—', kurum.length > 1 ? `${kurum.length} sınavda kurumun değişimi` : 'en az iki sınav gerekir'],
      ['Ortanca (son sınav)', ist ? ppFmt(ist.medyan) : '—', 'öğrenci sonuçlarının tam ortası'],
      ['Yayılım (standart sapma)', ist ? (PP.olcu === 'oran' ? fmt(ist.ss, 1) + ' puan' : fmt(ist.ss, 2)) : '—', 'küçükse sonuçlar birbirine yakın'],
      ['Öğretmen', `${sonucVar.length} / ${veri.length}`, 'sonucu olan / seçilen'],
      ['Kuruma göre (son sınav)', `▲ ${say.ust} · ● ${say.orta} · ▼ ${say.alt}`, 'üstünde · ortalama düzeyinde · altında'],
      ['Kuruma göre en yüksek', enIyi ? esc(enIyi.p.ad) : '—', enIyi ? ppFarkFmt(enIyi.son.fark) : ''],
      ['En çok gelişen', enGel ? esc(enGel.p.ad) : '—', enGel ? `farkı ${ppFarkFmt(enGel.gelisim)} değişti` : 'en az iki sınav gerekir'],
      ['Öğrenci / sınav', `${ogrSay} / ${kurum.length}`, 'branşta sınava giren öğrenci'],
    ]);
  }
  return `<article class="rapor-sayfa">${h}</article>`;
}
function ppRaporKisiSayfa(v, x, kurum) {
  const { p, h: hh, son, gelisim } = x;
  const ilk = hh.sinavlar[0];
  const sn = (p.siniflar || []).map(sinifBul).filter(Boolean).sort(sinifSirala).map(c => sinifAdi(c, true).split(' · ')[0]);
  const donemBilgi = { ad: `${hh.sinavlar.length} sınavın istatistik raporu`, aralik: raporAralik(hh.sinavlar.map(z => z.s)) };
  let h = raporBas('Personel Performans Analizi · İstatistik raporu', `${p.ad} · öğretmen performansı istatistik raporu`, `${esc(p.gorev || 'Öğretmen')} · ${esc(p.brans)} · Sınıfları: ${esc(sn.join(', ') || '—')} · ${ppAltYazi(v)}`, donemBilgi);
  if (v.grafik) h += `<section class="rapor-blok"><h2>Sınıflarının ortalaması ve kurum ortalaması</h2>${ppRaporGrafik(kurum, [{ p, h: hh, renk: '--m-personel' }])}</section>`;
  if (v.sinavTablo || v.ogretmenTablo) {
    h += `<section class="rapor-blok"><h2>Sınav tablosu</h2><table class="rapor-tablo"><thead><tr><th>Sınav</th><th>Tarih</th><th class="sag">Öğrenci</th><th class="sag">Sınıflarının ort.</th><th class="sag">Kurum ort.</th><th>Kuruma göre</th><th class="sag">En düşük sınıf</th><th class="sag">En yüksek sınıf</th></tr></thead><tbody>
      ${hh.sinavlar.map(z => { const d = ppDurum(z.fark); return `<tr><td>${esc(sinavKisaAd(z.s))}</td><td>${tarihTr(z.s.tarih)}</td><td class="sag">${z.n}</td><td class="sag"><b>${ppFmt(z.kendi)}</b></td><td class="sag">${ppFmt(z.genel)}</td><td><span class="pp-durum ${d.k}">${d.ikon} ${ppFarkFmt(z.fark)}</span></td><td class="sag">${ppFmt(z.sinifMin)}</td><td class="sag">${ppFmt(z.sinifMax)}</td></tr>`; }).join('')}
      </tbody></table></section>`;
  }
  if (v.istatistik) {
    const farklar = hh.sinavlar.map(z => z.fark);
    const iyi = hh.sinavlar.reduce((a, z) => (z.fark > a.fark ? z : a)), kotu = hh.sinavlar.reduce((a, z) => (z.fark < a.fark ? z : a));
    const ust = hh.sinavlar.filter(z => ppDurum(z.fark).k === 'ust').length, alt = hh.sinavlar.filter(z => ppDurum(z.fark).k === 'alt').length;
    const d = ppDurum(son.fark);
    h += raporIstHtml(`${esc(p.ad)} · ${esc(p.brans)} istatistikleri <small class="rapor-ist-donem">${donemBilgi.aralik}</small>`, [
      ['Son sınav', ppFmt(son.kendi), `kurum ${ppFmt(son.genel)} · ${esc(son.s.ad)}`],
      ['Kuruma göre (son sınav)', ppFarkFmt(son.fark), d.ad],
      ['Ortalama fark (bütün sınavlar)', ppFarkFmt(ortalama(farklar)), `${hh.sinavlar.length} sınavın ortalaması`],
      ['Gelişim', gelisim == null ? '—' : ppFarkFmt(gelisim), gelisim == null ? 'en az iki sınav gerekir' : `${esc(ilk.s.ad)} → ${esc(son.s.ad)}`],
      ['Kuruma göre en iyi sınav', ppFarkFmt(iyi.fark), esc(iyi.s.ad)],
      ['Kuruma göre en zayıf sınav', ppFarkFmt(kotu.fark), esc(kotu.s.ad)],
      ['Sınav sayısı', `▲ ${ust} · ● ${hh.sinavlar.length - ust - alt} · ▼ ${alt}`, 'üstünde · ortalama düzeyinde · altında'],
      ['Öğrenci', String(hh.ogr), `${sn.length} sınıf`],
    ]);
  }
  return `<article class="rapor-sayfa">${h}</article>`;
}
document.addEventListener('click', e => {
  if (e.target.closest('#btnAnRapor')) anRaporAc();
  else if (e.target.closest('#btnPpRapor')) ppRaporAc();
});
