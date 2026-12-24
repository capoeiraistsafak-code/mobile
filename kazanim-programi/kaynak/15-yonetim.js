/* Kritik Kazanım Takip · Yönetim Destek panosu
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// YÖNETİM DESTEK (MSS): yönetici panosu. Okul yönetim / karar destek sistemlerindeki temel göstergeler
// (başarı, katılım, erken uyarı, müfredat ilerlemesi, personel, destek, kayıt) + eylem planı (yönetim kararları).
// Sınavlar farklı zorlukta olduğu için sınıf ve öğrenci karşılaştırmaları "kurum ortalamasına göre fark" ile yapılır.
// ---------------------------------------------------------------------------
const MSS = { kurum: '', tur: '', riskTum: false, eylemTum: false };
const MSS_EYLEM_DURUM = ['Planlandı', 'Devam ediyor', 'Tamamlandı', 'İptal'];
const MSS_EYLEM_KATEGORI = ['Akademik', 'Rehberlik', 'Personel', 'Veli / iletişim', 'Kayıt / tanıtım', 'İdari / mali', 'Diğer'];
const mssAyar = () => ({ dusuk: +(S.ayarlar.mssDusuk ?? 35), dusus: +(S.ayarlar.mssDusus ?? 10), katilim: Math.max(1, +(S.ayarlar.mssKatilim ?? 2)) });
/** Kendi verisi olan kullanıcıda örnek kayıtlar panoya girmez. */
const mssGercekVar = () => S.siniflar.some(c => !c.ornek);
const mssEylemGecikti = e => (e.durum === 'Planlandı' || e.durum === 'Devam ediyor') && e.termin && e.termin < bugun();
const mssOnbellek = { k: '', v: null };
function mssHesap(kurum = MSS.kurum, tur = MSS.tur) {
  const a = mssAyar();
  const key = [veriSurum, S.siniflar.length, S.ogrenciler.length, S.sinavlar.length, kurum, tur, a.dusuk, a.dusus, a.katilim].join('|');
  if (mssOnbellek.k === key) return mssOnbellek.v;
  const gercek = mssGercekVar();
  const siniflar = S.siniflar.filter(c => (!gercek || !c.ornek) && (!kurum || c.kurum === kurum));
  const sinifSet = new Set(siniflar.map(c => c.id));
  const ogrenciler = S.ogrenciler.filter(o => sinifSet.has(o.sinifId));
  const sinavlar = S.sinavlar.filter(s => S.sonuclar[s.id] && (!gercek || !s.ornek) && (!tur || sinavTuru(s) === tur))
    .sort((x, y) => cmpTr(x.tarih || '', y.tarih || '') || cmpTr(x.ad, y.ad));
  const seri = new Map(), sinavOzet = [], sinifSinav = new Map();
  for (const s of sinavlar) {
    const l = [];
    for (const oid of Object.keys(S.sonuclar[s.id])) {
      const o = ogrenciBul(oid);
      if (!o || !sinifSet.has(o.sinifId)) continue;
      const p = sinavPuan(s, o);
      if (p && p.n) l.push({ o, oran: p.oran, net: p.net });
    }
    if (!l.length) continue;
    const ort = l.reduce((t, x) => t + x.oran, 0) / l.length;
    const sinifIds = new Set(l.map(x => x.o.sinifId));
    const uygun = ogrenciler.filter(o => sinifIds.has(o.sinifId)).length;
    sinavOzet.push({ s, ort, n: l.length, katilim: uygun ? l.length / uygun * 100 : null });
    for (const x of l) {
      if (!seri.has(x.o.id)) seri.set(x.o.id, []);
      seri.get(x.o.id).push({ s, oran: x.oran, net: x.net, fark: x.oran - ort });
      if (!sinifSinav.has(x.o.sinifId)) sinifSinav.set(x.o.sinifId, []);
      const ss = sinifSinav.get(x.o.sinifId); if (!ss.includes(s)) ss.push(s);
    }
  }
  // Erken uyarı
  const riskler = [];
  for (const o of ogrenciler) {
    const l = seri.get(o.id) || [], c = sinifBul(o.sinifId), sl = sinifSinav.get(o.sinifId) || [];
    const son = l[l.length - 1], onc = l[l.length - 2], nedenler = [];
    if (son && son.oran < a.dusuk) nedenler.push({ k: 'dusuk', ad: `Düşük başarı (%${Math.round(son.oran)})` });
    if (son && onc && son.fark - onc.fark <= -a.dusus) nedenler.push({ k: 'dusus', ad: `Geriledi (${fmt(son.fark - onc.fark, 0)} puan)` });
    else if (l.length >= 3 && l[l.length - 1].fark < l[l.length - 2].fark && l[l.length - 2].fark < l[l.length - 3].fark) nedenler.push({ k: 'dusus', ad: 'Üst üste iki sınavda geriledi' });
    const songun = sl.slice(-a.katilim), girdi = new Set(l.map(x => x.s.id)), kacan = songun.filter(s => !girdi.has(s.id)).length;
    if (songun.length && kacan) nedenler.push({ k: 'katilim', ad: !l.length ? 'Hiç sınava girmedi' : kacan === songun.length ? `Son ${songun.length === 1 ? '' : songun.length + ' '}sınava girmedi` : `Son ${songun.length} sınavın ${kacan}’ine girmedi` });
    if (nedenler.length) riskler.push({ o, c, nedenler, son, degisim: son && onc ? son.fark - onc.fark : null });
  }
  riskler.sort((x, y) => y.nedenler.length - x.nedenler.length || (x.son ? x.son.oran : 101) - (y.son ? y.son.oran : 101) || cmpTr(adSoyad(x.o), adSoyad(y.o)));
  const riskSinif = new Map(); riskler.forEach(r => riskSinif.set(r.o.sinifId, (riskSinif.get(r.o.sinifId) || 0) + 1));
  // Sınıf karşılaştırma: sınıfın girdiği son sınavda ortalaması, kuruma göre farkı ve bir önceki sınava göre değişimi
  const sinifSatir = siniflar.map(c => {
    const ogr = ogrenciler.filter(o => o.sinifId === c.id), sl = sinifSinav.get(c.id) || [];
    const ozet = s => { const v = ogr.map(o => (seri.get(o.id) || []).find(x => x.s === s)).filter(Boolean); if (!v.length) return null; const ort = v.reduce((t, x) => t + x.oran, 0) / v.length; return { s, ort, fark: v.reduce((t, x) => t + x.fark, 0) / v.length, n: v.length }; };
    const son = sl.length ? ozet(sl[sl.length - 1]) : null, onc = sl.length > 1 ? ozet(sl[sl.length - 2]) : null;
    return { c, ogr: ogr.length, son, degisim: son && onc ? son.fark - onc.fark : null, katilim: son && ogr.length ? son.n / ogr.length * 100 : null, risk: riskSinif.get(c.id) || 0 };
  }).filter(x => x.ogr).sort((x, y) => (y.son ? y.son.fark : -1e9) - (x.son ? x.son.fark : -1e9) || sinifSirala(x.c, y.c));
  // Müfredat ilerlemesi: yüklenen konu listelerinde işlenen konuların oranı (kapsamdaki sınıf düzeyleri)
  const konular = (S.konular || []).filter(t => !gercek || !t.ornek);
  const sevSet = new Set(siniflar.flatMap(c => sinifKonuSeviyeleri(c.seviye, c.kurum)));
  let kl = konular.filter(t => sevSet.has(String(t.seviye)));
  if (!kl.length) kl = konular;
  const mufMap = new Map();
  kl.forEach(t => { const x = mufMap.get(t.ders) || { ders: t.ders, n: 0, isl: 0 }; x.n++; if (konuIslendiMi(t)) x.isl++; mufMap.set(t.ders, x); });
  const mufredat = [...mufMap.values()].sort((x, y) => y.n - x.n || cmpTr(x.ders, y.ders));
  const v = { siniflar, ogrenciler, sinavlar, sinavOzet, seri, riskler, sinifSatir, mufredat, konuN: kl.length, konuIsl: kl.filter(konuIslendiMi).length };
  mssOnbellek.k = key; mssOnbellek.v = v;
  return v;
}
function mssKpiHtml(h) {
  const kpi = (r, a, val, s) => `<div class="an-kpi" style="--k:var(${r})"><div><span>${a}</span><b>${val}</b><small>${s}</small></div></div>`;
  const son = h.sinavOzet[h.sinavOzet.length - 1];
  const sonKat = h.sinavOzet.slice(-5).map(x => x.katilim).filter(x => x != null);
  const katOrt = sonKat.length ? sonKat.reduce((a, b) => a + b, 0) / sonKat.length : null;
  const riskYuzde = h.ogrenciler.length ? h.riskler.length / h.ogrenciler.length * 100 : 0;
  const muf = h.konuN ? h.konuIsl / h.konuN * 100 : null;
  const acikCrm = S.crm.filter(c => c.durum !== 'Çözüldü').length, gecCrm = S.crm.filter(crmGecikti).length;
  const kayit = (S.adaylar || []).filter(a => a.asama === 'Kayıt oldu').length, kayip = (S.adaylar || []).filter(a => a.asama === 'Kaybedildi').length;
  const pers = S.personel.filter(p => !mssGercekVar() || !p.ornek).map(p => ppToplamPuan(p, ppHesap(p))).filter(x => x != null);
  const persOrt = pers.length ? pers.reduce((a, b) => a + b, 0) / pers.length : null;
  const eylemAcik = S.mssEylem.filter(e => e.durum === 'Planlandı' || e.durum === 'Devam ediyor').length, eylemGec = S.mssEylem.filter(mssEylemGecikti).length;
  return kpi('--m-yonetim', 'Öğrenci', h.ogrenciler.length, `${h.siniflar.length} sınıf · ${h.sinavlar.length} sınav`)
    + kpi('--g-1', 'Son sınav ortalaması', son ? '%' + Math.round(son.ort) : '—', son ? `${esc(son.s.ad)} · ${son.n} öğrenci` : 'sonuç yok')
    + kpi(katOrt == null ? '--g-1' : katOrt >= 85 ? '--g-up' : '--g-down', 'Sınav katılımı', katOrt == null ? '—' : '%' + Math.round(katOrt), 'son 5 sınavın ortalaması')
    + kpi(riskYuzde > 15 ? '--g-down' : '--g-up', 'Erken uyarı', h.riskler.length, h.ogrenciler.length ? `öğrencilerin %${Math.round(riskYuzde)}’i` : '—')
    + kpi('--g-3', 'Müfredat ilerlemesi', muf == null ? '—' : '%' + Math.round(muf), h.konuN ? `${h.konuIsl} / ${h.konuN} konu işlendi` : 'konu listesi yüklenmemiş')
    + kpi(gecCrm ? '--g-down' : '--m-crm', 'Açık destek talebi', acikCrm, gecCrm ? `${gecCrm} talebin takip günü geldi` : 'geciken yok')
    + kpi('--g-7', 'Aday dönüşümü', kayit + kayip ? '%' + Math.round(kayit / (kayit + kayip) * 100) : '—', `${(S.adaylar || []).filter(a => CRM_ASAMA_ACIK.includes(a.asama)).length} aday süreçte`)
    + kpi('--m-personel', 'Personel performansı', persOrt == null ? '—' : Math.round(persOrt) + ' / 100', pers.length ? `${pers.length} kişi değerlendirildi` : 'değerlendirme yok')
    + kpi(eylemGec ? '--g-down' : '--g-4', 'Açık eylem', eylemAcik, eylemGec ? `${eylemGec} eylemin süresi geçti` : 'süresi geçen yok');
}
function mssSinifHtml(h) {
  const l = siraUygula('mssSinif', h.sinifSatir.filter(x => x.son));
  return `<div class="kaynak-baslik"><h2>Sınıf karşılaştırma</h2></div>
    <p class="muted small">Her sınıfın girdiği son sınavda başarı ortalaması ve aynı sınava giren bütün öğrencilere göre farkı. Değişim: bu farkın bir önceki sınava göre artışı/azalışı.</p>
    ${l.length > 1 ? siralaHtml('mssSinif') : ''}${l.length ? `<div class="tablewrap mss-kaydir"><table class="mss-tablo"><tr><th>Sınıf</th><th>Son sınav</th><th>Başarı</th><th>Kuruma göre</th><th>Değişim</th><th class="sag">Katılım</th><th class="sag">Uyarı</th></tr>
      ${l.map(x => { const f = x.son.fark; return `<tr><td><b>${esc(sinifAdi(x.c, true))}</b><br><span class="small muted">${x.ogr} öğrenci</span></td>
        <td class="small">${esc(x.son.s.ad)}<br><span class="muted">${tarihTr(x.son.s.tarih)}</span></td>
        <td><div class="mss-bar"><i style="width:${Math.max(1, Math.min(100, x.son.ort))}%"></i><span>%${Math.round(x.son.ort)}</span></div></td>
        <td><span class="pp-durum ${f >= 3 ? 'ust' : f <= -3 ? 'alt' : 'orta'}"><i aria-hidden="true">${f >= 3 ? '▲' : f <= -3 ? '▼' : '●'}</i>${f > 0 ? '+' : f < 0 ? '−' : ''}${fmt(Math.abs(f), 1)} puan</span></td>
        <td>${x.degisim == null ? '<span class="muted small">—</span>' : `<span class="pp-gel ${x.degisim > 0 ? 'ust' : x.degisim < 0 ? 'alt' : ''}">${x.degisim > 0 ? '↑' : x.degisim < 0 ? '↓' : '→'} ${fmt(Math.abs(x.degisim), 1)}</span>`}</td>
        <td class="sag ${x.katilim != null && x.katilim < 80 ? 'crm-gec' : ''}">${x.katilim == null ? '—' : '%' + Math.round(x.katilim)}</td>
        <td class="sag">${x.risk ? `<span class="chip red">${x.risk}</span>` : '—'}</td></tr>`; }).join('')}</table></div>`
      : '<p class="muted">Sınav sonucu olan sınıf yok. Sınav sonuçlarını yükleyince sınıflar burada karşılaştırılır.</p>'}`;
}
function mssRiskHtml(h) {
  const say = k => h.riskler.filter(r => r.nedenler.some(n => n.k === k)).length;
  const goster = siraUygula('mssRisk', h.riskler.slice()).slice(0, MSS.riskTum ? Infinity : 12);
  const a = mssAyar();
  return `<div class="kaynak-baslik"><h2>Erken uyarı</h2>${h.riskler.length ? '<button type="button" class="btn small" data-mss-risk-eylem>Eylem planına ekle</button>' : ''}</div>
    <p class="muted small">Son sınavda başarısı %${a.dusuk}’in altında kalan, kurum ortalamasına göre ${a.dusus} puandan fazla gerileyen ya da sınıfının girdiği son ${a.katilim} sınavdan birine girmeyen öğrenciler.</p>
    <div class="crm-etiketler" style="margin-bottom:10px"><span class="chip risk-dusuk">Düşük başarı: ${say('dusuk')}</span><span class="chip risk-dusus">Gerileme: ${say('dusus')}</span><span class="chip risk-katilim">Katılım: ${say('katilim')}</span></div>
    ${h.riskler.length > 1 ? siralaHtml('mssRisk') : ''}${h.riskler.length ? `<div class="tablewrap mss-kaydir"><table><tr><th>Öğrenci</th><th>Sınıf</th><th>Neden</th><th class="sag">Son başarı</th><th>Veli</th></tr>
      ${goster.map(r => { const ac = S.crm.find(c => c.ogrId === r.o.id && c.durum !== 'Çözüldü');
        return `<tr><td><b>${esc(adSoyad(r.o))}</b></td><td class="small">${r.c ? esc(sinifAdi(r.c, true)) : ''}</td><td>${r.nedenler.map(n => `<span class="chip risk-${n.k}">${esc(n.ad)}</span>`).join(' ')}</td>
          <td class="sag">${r.son ? '%' + Math.round(r.son.oran) : '—'}</td><td>${ac ? `<span class="chip green" title="${esc(ac.konu || '')}">Kayıt açık</span>` : `<button type="button" class="btn small" data-mss-veli="${r.o.id}">Veli kaydı aç</button>`}</td></tr>`; }).join('')}</table></div>
      ${h.riskler.length > 12 ? `<button type="button" class="btn small" data-mss-risk-tum>${MSS.riskTum ? 'Daha az göster' : `Hepsini göster (${h.riskler.length})`}</button>` : ''}`
      : '<p class="muted">Erken uyarıda öğrenci yok.</p>'}`;
}
function mssMufredatHtml(h) {
  return `<div class="kaynak-baslik"><h2>Müfredat ilerlemesi</h2></div>
    <p class="muted small">Yüklenen konu listelerinde “işlendi” olarak işaretlenen konuların oranı (Etüt → işlenen konular). İşlenmeyen konular sınavlarda eksik gibi görünebilir.</p>
    ${h.mufredat.length ? `<div class="mss-muf">${h.mufredat.map(x => { const y = x.isl / x.n * 100; return `<div class="mss-muf-satir"><span>${esc(x.ders)}</span><div class="mss-bar"><i style="width:${y}%;background:var(${y >= 70 ? '--g-up' : y >= 35 ? '--g-4' : '--g-down'})"></i><span>%${Math.round(y)}</span></div><small class="muted">${x.isl}/${x.n}</small></div>`; }).join('')}</div>`
      : '<p class="muted">Konu listesi yüklenmemiş. Etüt bölümünden MEB ya da TYT/AYT konu listesini yükleyin.</p>'}`;
}
function mssPersonelHtml() {
  const gercek = mssGercekVar();
  const pl = S.personel.filter(p => !gercek || !p.ornek);
  if (!pl.length) return '<div class="kaynak-baslik"><h2>Personel ve destek</h2></div><p class="muted">Personel eklenmemiş. Personel Performans Analizi bölümünden ekleyin.</p>';
  const dag = { cokiyi: 0, iyi: 0, orta: 0, dusuk: 0, yok: 0 };
  pl.forEach(p => { dag[ppEtiket(ppToplamPuan(p, ppHesap(p))).k]++; });
  const ogrt = pl.filter(ppOgretmenMi);
  const gun60 = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);
  const gozlemsiz = ogrt.filter(p => !(p.gozlemler || []).some(g => (g.tarih || '') >= gun60));
  const hedefGec = pl.reduce((t, p) => t + (p.hedefler || []).filter(x => x.durum === 'Devam ediyor' && x.termin && x.termin < bugun()).length, 0);
  const etiket = [['cokiyi', 'Çok iyi'], ['iyi', 'İyi'], ['orta', 'Orta'], ['dusuk', 'Geliştirilmeli'], ['yok', 'Değerlendirilmedi']];
  const yuk = pl.map(p => ({ p, d: ppDestekKatki(p) })).filter(x => x.d.acik).sort((a, b) => b.d.acik - a.d.acik).slice(0, 4);
  return `<div class="kaynak-baslik"><h2>Personel ve destek</h2></div>
    <div class="mss-yigin" role="img" aria-label="Personel performans dağılımı">${etiket.filter(([k]) => dag[k]).map(([k, ad]) => `<i class="pp-rozet ${k}" style="flex:${dag[k]}" title="${ad}: ${dag[k]}">${dag[k]}</i>`).join('')}</div>
    <div class="crm-etiketler">${etiket.map(([k, ad]) => `<span class="small"><span class="pp-rozet ${k}">${dag[k]}</span> ${ad}</span>`).join('')}</div>
    <ul class="mss-madde">
      <li>${gozlemsiz.length ? `<b>${gozlemsiz.length}</b> öğretmenin son 60 günde ders gözlemi yok${gozlemsiz.length <= 4 ? `: ${gozlemsiz.map(p => esc(p.ad)).join(', ')}` : ''}.` : 'Bütün öğretmenlerin son 60 günde ders gözlemi var.'}</li>
      <li>${hedefGec ? `<b>${hedefGec}</b> gelişim hedefinin son tarihi geçti.` : 'Süresi geçen gelişim hedefi yok.'}</li>
      <li>${yuk.length ? `En çok açık talebi olan: ${yuk.map(x => `${esc(x.p.ad)} (${x.d.acik})`).join(', ')}.` : 'Personelde açık destek talebi yok.'}</li>
    </ul>`;
}
function mssEylemHtml() {
  const l = siraUygula('mssEylem', S.mssEylem.filter(e => MSS.eylemTum || e.durum === 'Planlandı' || e.durum === 'Devam ediyor'));
  const tam = S.mssEylem.filter(e => e.durum === 'Tamamlandı').length;
  return `<div class="kaynak-baslik"><h2>Eylem planı ve yönetim kararları</h2>
      <div class="seg" role="group" aria-label="Gösterilecek eylemler"><button type="button" data-mss-eylem-tum="0" class="${MSS.eylemTum ? '' : 'active'}">Açık olanlar</button><button type="button" data-mss-eylem-tum="1" class="${MSS.eylemTum ? 'active' : ''}">Hepsi</button></div></div>
    <p class="muted small">Toplantılarda alınan kararları, sorumlusunu ve son tarihini yazın; süresi geçenler kırmızı görünür. ${S.mssEylem.length ? `Tamamlanan: ${tam} / ${S.mssEylem.filter(e => e.durum !== 'İptal').length}.` : ''}</p>
    ${l.length > 1 ? siralaHtml('mssEylem') : ''}${l.length ? `<div class="tablewrap"><table><tr><th>Eylem / karar</th><th>Alan</th><th>Sorumlu</th><th>Son tarih</th><th>Durum</th><th></th></tr>
      ${l.map(e => `<tr class="${mssEylemGecikti(e) ? 'mss-gec' : ''} ${e.durum === 'Tamamlandı' || e.durum === 'İptal' ? 'mss-bitti' : ''}"><td><b>${esc(e.baslik)}</b>${e.oncelik === 'Yüksek' ? ' <span class="chip crm-yuksek">Yüksek</span>' : ''}${e.not ? `<br><span class="small muted">${esc(e.not)}</span>` : ''}</td>
        <td class="small">${esc(e.kategori || '')}</td><td class="small">${esc(personelBul(e.sorumlu)?.ad || e.sorumluAd || '—')}</td>
        <td class="small ${mssEylemGecikti(e) ? 'crm-gec' : ''}">${e.termin ? tarihTr(e.termin) : '—'}${mssEylemGecikti(e) ? '<br>(süresi geçti)' : ''}</td>
        <td><select data-mss-eylem-durum="${e.id}" aria-label="Durum">${MSS_EYLEM_DURUM.map(d => opt(d, d, d === e.durum)).join('')}</select></td>
        <td class="pp-eylem"><button type="button" class="btn small" data-mss-eylem-duz="${e.id}">Aç</button><button type="button" class="sil-x" data-mss-eylem-sil="${e.id}" title="Sil" aria-label="Eylemi sil">×</button></td></tr>`).join('')}</table></div>`
      : `<p class="muted">${S.mssEylem.length ? 'Açık eylem yok.' : 'Henüz eylem yok. “+ Eylem / karar” ile ekleyin.'}</p>`}`;
}
function cizMss() {
  personelYukle();
  if (aktifModul === 'yonetim' && Sistemler.ciz('yonetim')) return;   // “+ Eylem” öbür sistemlerden de açılır
  const kurumlar = KURUMLAR.filter(k => S.siniflar.some(c => c.kurum === k.key && (!mssGercekVar() || !c.ornek)));
  if (MSS.kurum && !kurumlar.some(k => k.key === MSS.kurum)) MSS.kurum = '';
  $('#mssKurum').innerHTML = opt('', 'Bütün kurumlar', !MSS.kurum) + kurumlar.map(k => opt(k.key, k.ad, MSS.kurum === k.key)).join('');
  const turler = SINAV_TURLERI.filter(t => S.sinavlar.some(s => sinavTuru(s) === t && S.sonuclar[s.id]));
  if (MSS.tur && !turler.includes(MSS.tur)) MSS.tur = '';
  $('#mssTur').innerHTML = opt('', 'Bütün türler', !MSS.tur) + turler.map(t => opt(t, t, MSS.tur === t)).join('');
  const h = mssHesap();
  $('#mssKapsamYazi').textContent = !mssGercekVar() && S.siniflar.length ? 'Örnek verilerle gösteriliyor.' : '';
  $('#mssKpi').innerHTML = mssKpiHtml(h);
  $('#mssSinif').innerHTML = mssSinifHtml(h);
  $('#mssRisk').innerHTML = mssRiskHtml(h);
  $('#mssMufredat').innerHTML = mssMufredatHtml(h);
  $('#mssPersonel').innerHTML = mssPersonelHtml();
  $('#mssEylem').innerHTML = mssEylemHtml();
}
function mssEylemDialog(e, on = null) {
  const yeni = !e;
  const v = e || { baslik: '', kategori: MSS_EYLEM_KATEGORI[0], sorumlu: '', termin: '', durum: 'Planlandı', oncelik: 'Normal', not: '', ...(on || {}) };
  dialogAc(yeni ? 'Yeni eylem / karar' : 'Eylem / karar', `<label class="crm-tam">Eylem / karar<input id="meBaslik" value="${esc(v.baslik)}" maxlength="160" placeholder="ör. 11. sınıflara haftalık paragraf etüdü açılacak"></label>
    <div class="form-grid">
      <label>Alan<select id="meKategori">${MSS_EYLEM_KATEGORI.map(k => opt(k, k, k === v.kategori)).join('')}</select></label>
      <label>Sorumlu<select id="meSorumlu">${opt('', '— (sorumlu yok)', !v.sorumlu)}${S.personel.map(p => opt(p.id, p.ad, p.id === v.sorumlu)).join('')}</select></label>
      <label>Son tarih<input type="date" id="meTermin" value="${esc(v.termin || '')}"></label>
      <label>Öncelik<select id="meOncelik">${CRM_ONCELIK.map(k => opt(k, k, k === v.oncelik)).join('')}</select></label>
      <label>Durum<select id="meDurum">${MSS_EYLEM_DURUM.map(k => opt(k, k, k === v.durum)).join('')}</select></label>
    </div>
    <label class="crm-tam">Açıklama / gerekçe<textarea id="meNot" rows="3" maxlength="1000">${esc(v.not || '')}</textarea></label>`, [
    { ad: 'Vazgeç' },
    { ad: yeni ? 'Ekle' : 'Kaydet', primary: true, tikla: () => {
      const baslik = $('#meBaslik').value.trim();
      if (!baslik) { toast('Eylemi yazın.'); return false; }
      const yv = { baslik, kategori: $('#meKategori').value, sorumlu: $('#meSorumlu').value, termin: $('#meTermin').value, oncelik: $('#meOncelik').value, durum: $('#meDurum').value, not: $('#meNot').value.trim() };
      if (yv.durum === 'Tamamlandı' && (!e || e.durum !== 'Tamamlandı')) yv.bitis = bugun();
      if (yeni) S.mssEylem.push({ id: uid(), olusturma: bugun(), ...yv }); else Object.assign(e, yv);
      kaydet(); cizMss(); toast(yeni ? 'Eylem eklendi.' : 'Eylem kaydedildi.');
    } },
  ]);
}
function mssExcel() {
  const h = mssHesap(), wb = XLSX.utils.book_new();
  const r = v => (v == null ? '' : Math.round(v * 10) / 10);
  const ozet = [
    { 'Gösterge': 'Öğrenci', 'Değer': h.ogrenciler.length }, { 'Gösterge': 'Sınıf', 'Değer': h.siniflar.length }, { 'Gösterge': 'Sınav', 'Değer': h.sinavlar.length },
    { 'Gösterge': 'Son sınav ortalaması (başarı %)', 'Değer': r(h.sinavOzet[h.sinavOzet.length - 1]?.ort) },
    { 'Gösterge': 'Erken uyarıdaki öğrenci', 'Değer': h.riskler.length },
    { 'Gösterge': 'Müfredat ilerlemesi (%)', 'Değer': h.konuN ? r(h.konuIsl / h.konuN * 100) : '' },
    { 'Gösterge': 'Açık destek talebi', 'Değer': S.crm.filter(c => c.durum !== 'Çözüldü').length },
    { 'Gösterge': 'Süreçteki aday', 'Değer': (S.adaylar || []).filter(a => CRM_ASAMA_ACIK.includes(a.asama)).length },
    { 'Gösterge': 'Açık eylem', 'Değer': S.mssEylem.filter(e => e.durum === 'Planlandı' || e.durum === 'Devam ediyor').length },
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(ozet), 'Özet');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(h.sinifSatir.length ? h.sinifSatir.map(x => ({ 'Sınıf': sinifAdi(x.c), 'Öğrenci': x.ogr, 'Son sınav': x.son?.s.ad || '', 'Tarih': x.son?.s.tarih || '',
    'Başarı %': r(x.son?.ort), 'Kuruma göre fark (puan)': r(x.son?.fark), 'Değişim': r(x.degisim), 'Katılım %': r(x.katilim), 'Erken uyarı': x.risk })) : [{}]), 'Sınıflar');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(h.riskler.length ? h.riskler.map(x => ({ 'Öğrenci': adSoyad(x.o), 'No': x.o.no || '', 'Sınıf': x.c ? sinifAdi(x.c) : '', 'Neden': x.nedenler.map(n => n.ad).join(', '),
    'Son sınav': x.son?.s.ad || '', 'Son başarı %': r(x.son?.oran), 'Değişim (puan)': r(x.degisim) })) : [{}]), 'Erken Uyarı');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(h.mufredat.length ? h.mufredat.map(x => ({ 'Ders': x.ders, 'Konu': x.n, 'İşlenen': x.isl, 'İlerleme %': r(x.isl / x.n * 100) })) : [{}]), 'Müfredat');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(S.mssEylem.length ? S.mssEylem.map(e => ({ 'Eylem / karar': e.baslik, 'Alan': e.kategori || '', 'Sorumlu': personelBul(e.sorumlu)?.ad || '', 'Son tarih': e.termin || '',
    'Öncelik': e.oncelik || '', 'Durum': e.durum, 'Oluşturma': e.olusturma || '', 'Tamamlanma': e.bitis || '', 'Açıklama': e.not || '' })) : [{}]), 'Eylem Planı');
  excelIndir(wb, `Yonetim_Raporu_${bugun()}.xlsx`);
}
function mssPdf() {
  const h = mssHesap();
  const kurum = MSS.kurum ? kurumAl(MSS.kurum).ad : 'Bütün kurumlar';
  const sag = new Set(['Öğrenci', 'Başarı %', 'Kuruma göre', 'Değişim', 'Katılım %', 'Uyarı', 'Son başarı %', 'Konu', 'İşlenen']);
  const tablo = (bas, satirlar) => `<table class="rapor-tablo"><thead><tr>${bas.map(b => `<th${sag.has(b) ? ' class="sag"' : ''}>${esc(b)}</th>`).join('')}</tr></thead><tbody>${satirlar.map(s => `<tr>${s.map((c, i) => `<td${sag.has(bas[i]) ? ' class="sag"' : ''}>${typeof c === 'object' && c ? c.html : esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const r = v => (v == null ? '—' : fmt(v, 1));
  const isaretli = v => (v == null || !Number.isFinite(v) ? '—' : { html: `${v > 0 ? '▲ ' : v < 0 ? '▼ ' : ''}${fmt(Math.abs(v), 1)}` });
  const cubuk = y => ({ html: `<span class="rk-cubuk tablo-cubuk"><i style="width:${Math.round(y)}%"></i></span> %${Math.round(y)}` });
  const blok = (baslik, ic) => `<section class="rapor-blok"><h2>${baslik}</h2>${ic}</section>`;
  const html = `<article class="rapor-sayfa">${raporBas('Yönetim · Kurum raporu', 'Yönetim Raporu', `${esc(kurum)}${MSS.tur ? ' · ' + esc(MSS.tur) : ''}`)}
    <section class="rapor-blok"><h2>Özet göstergeler</h2><div class="mss-ist">${mssKpiHtml(h)}</div></section>
    ${blok('Sınıf karşılaştırma', tablo(['Sınıf', 'Öğrenci', 'Son sınav', 'Başarı %', 'Kuruma göre', 'Değişim', 'Katılım %', 'Uyarı'], h.sinifSatir.filter(x => x.son).map(x => [sinifAdi(x.c, true), x.ogr, x.son.s.ad, r(x.son.ort), isaretli(x.son.fark), isaretli(x.degisim), r(x.katilim), x.risk])))}
    ${blok(`Erken uyarı <small>${h.riskler.length} öğrenci</small>`, h.riskler.length ? tablo(['Öğrenci adı', 'Sınıf', 'Neden', 'Son başarı %'], h.riskler.map(x => [adSoyad(x.o), x.c ? sinifAdi(x.c, true) : '', x.nedenler.map(n => n.ad).join(', '), x.son ? Math.round(x.son.oran) : '—'])) : '<p class="muted">Erken uyarıda öğrenci yok.</p>')}
    ${blok('Müfredat ilerlemesi', h.mufredat.length ? tablo(['Ders', 'Konu', 'İşlenen', 'İlerleme'], h.mufredat.map(x => [x.ders, x.n, x.isl, cubuk(x.isl / x.n * 100)])) : '<p class="muted">Konu listesi yüklenmemiş.</p>')}
    ${blok('Eylem planı', S.mssEylem.length ? tablo(['Eylem / karar', 'Alan', 'Sorumlu', 'Son tarih', 'Durum'], S.mssEylem.map(e => [e.baslik, e.kategori || '', personelBul(e.sorumlu)?.ad || '', e.termin ? tarihTr(e.termin) : '', e.durum + (mssEylemGecikti(e) ? ' (süresi geçti)' : '')])) : '<p class="muted">Eylem yok.</p>')}
  </article>`;
  raporOnizle('Yönetim · Önizleme', html, 'dikey');
}
function mssOlaylari() {
  $('#btnMssEylem').onclick = () => mssEylemDialog(null);
  $('#btnMssExcel').onclick = mssExcel;
  $('#btnMssPdf').onclick = mssPdf;
  $('#mssKurum').onchange = e => { MSS.kurum = e.target.value; cizMss(); };
  $('#mssTur').onchange = e => { MSS.tur = e.target.value; cizMss(); };
  const m = $('#modul-yonetim');
  m.addEventListener('change', e => {
    const d = e.target.closest('[data-mss-eylem-durum]');
    if (d) { const x = S.mssEylem.find(k => k.id === d.dataset.mssEylemDurum); if (x) { x.durum = d.value; if (x.durum === 'Tamamlandı') x.bitis = bugun(); kaydet(); cizMss(); } }
  });
  m.addEventListener('click', e => {
    const t = e.target.closest('[data-mss-eylem-tum]'); if (t) { MSS.eylemTum = t.dataset.mssEylemTum === '1'; cizMss(); return; }
    if (e.target.closest('[data-mss-risk-tum]')) { MSS.riskTum = !MSS.riskTum; cizMss(); return; }
    const du = e.target.closest('[data-mss-eylem-duz]'); if (du) { mssEylemDialog(S.mssEylem.find(k => k.id === du.dataset.mssEylemDuz)); return; }
    const si = e.target.closest('[data-mss-eylem-sil]'); if (si) { onayla('Bu eylem silinsin mi?', () => { S.mssEylem = S.mssEylem.filter(k => k.id !== si.dataset.mssEylemSil); kaydet(); cizMss(); }); return; }
    const ve = e.target.closest('[data-mss-veli]');
    if (ve) { crmVeliKaydiAc(ve.dataset.mssVeli); return; }
    if (e.target.closest('[data-mss-risk-eylem]')) {
      const h = mssHesap(), sinif = new Map(); h.riskler.forEach(r => { const k = r.c ? sinifAdi(r.c, true) : '?'; sinif.set(k, (sinif.get(k) || 0) + 1); });
      const enCok = [...sinif].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${k} (${n})`).join(', ');
      mssEylemDialog(null, { baslik: `Erken uyarıdaki ${h.riskler.length} öğrenci için rehberlik görüşmesi ve veli bilgilendirmesi`, kategori: 'Rehberlik', oncelik: 'Yüksek',
        termin: new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10), not: `En çok uyarı olan sınıflar: ${enCok}.` });
    }
  });
}
function mssAyarCiz() {
  if (!$('#aMssDusuk')) return;
  const a = mssAyar();
  $('#aMssDusuk').value = a.dusuk; $('#aMssDusus').value = a.dusus; $('#aMssKatilim').value = a.katilim;
}
function mssAyarOlaylari() {
  $('#btnMssAyarKaydet').onclick = () => {
    const sayi = (id, min, max, vars) => { const v = parseFloat(String($(id).value).replace(',', '.')); return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : vars; };
    S.ayarlar.mssDusuk = sayi('#aMssDusuk', 0, 100, 35);
    S.ayarlar.mssDusus = sayi('#aMssDusus', 1, 60, 10);
    S.ayarlar.mssKatilim = Math.round(sayi('#aMssKatilim', 1, 10, 2));
    kaydet(); mssAyarCiz(); toast('Yönetim Destek ayarları kaydedildi.');
  };
}
