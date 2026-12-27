/* Kritik Kazanım Takip · Müşteri Destek ve aday kayıt hunisi
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// MÜŞTERİ DESTEK (CRM): veli, öğrenci ve aday görüşmeleri; talepler, şikâyetler, takip tarihleri
// Kayıt: {id, tarih, kisiTur, ad, tel, ogrId, konu, kanal, oncelik, durum, sorumlu, takip, aciklama, gecmis:[{tarih, metin}]}
// ---------------------------------------------------------------------------
const CRM_DURUMLAR = ['Açık', 'Takipte', 'Çözüldü'];
const CRM_KISI = ['Veli', 'Öğrenci', 'Aday öğrenci', 'Aday veli', 'Diğer'];
const CRM_ONCELIK = ['Düşük', 'Normal', 'Yüksek'];
const CRM_VARSAYILAN_KONULAR = ['Bilgi talebi', 'Kayıt', 'Ödeme', 'Şikâyet', 'Öneri', 'Rehberlik görüşmesi', 'Diğer'];
const CRM_VARSAYILAN_KANALLAR = ['Telefon', 'Yüz yüze', 'WhatsApp', 'E-posta'];
const crmKonular = () => (Array.isArray(S.ayarlar.crmKonular) && S.ayarlar.crmKonular.length ? S.ayarlar.crmKonular : CRM_VARSAYILAN_KONULAR);
const crmKanallar = () => (Array.isArray(S.ayarlar.crmKanallar) && S.ayarlar.crmKanallar.length ? S.ayarlar.crmKanallar : CRM_VARSAYILAN_KANALLAR);
const CRM = { durum: 'acik', konu: '', sorumlu: '', ara: '', sekme: 'destek', aKaynak: '', aSeviye: '', aAra: '', aKayip: false };
const crmBul = id => S.crm.find(c => c.id === id);
const crmGecikti = c => c.durum !== 'Çözüldü' && c.takip && c.takip <= bugun();
function crmFiltreli() {
  const a = norm(CRM.ara);
  return siraUygula('crm', S.crm.filter(c => (CRM.durum === 'tum' || (CRM.durum === 'acik' ? c.durum !== 'Çözüldü' : CRM.durum === 'cozuldu' ? c.durum === 'Çözüldü' : CRM.durum === 'gecikti' ? crmGecikti(c) : true))
    && (!CRM.konu || c.konu === CRM.konu) && (!CRM.sorumlu || c.sorumlu === CRM.sorumlu)
    && (!a || norm([c.ad, c.tel, c.aciklama, ogrenciBul(c.ogrId) ? adSoyad(ogrenciBul(c.ogrId)) : ''].join(' ')).includes(a))));
}
/** Müşteri Destek: sekmeye göre çizer (destek kayıtları / aday kayıt hunisi / önerilen aramalar). */
function cizCrm() {
  personelYukle();
  if (Sistemler.ciz('crm')) return;
  if (!CRM_SEKMELER.includes(CRM.sekme)) CRM.sekme = 'destek';
  $$('#crmSekme [data-crm-sekme]').forEach(b => { const a = b.dataset.crmSekme === CRM.sekme; b.classList.toggle('active', a); b.setAttribute('aria-selected', a); });
  const oneriSay = crmOneriler().ogr.filter(x => !x.acik).length + crmOneriler().aday.length;
  const ob = $('#crmSekme [data-crm-sekme="oneri"]'); if (ob) ob.textContent = 'Önerilen aramalar' + (oneriSay ? ` (${oneriSay})` : '');
  $('#crmDestekAlan').hidden = CRM.sekme !== 'destek';
  $('#crmIcAlan').hidden = CRM.sekme !== 'ic';
  $('#crmDisAlan').hidden = CRM.sekme !== 'dis';
  $('#crmAdayAlan').hidden = CRM.sekme !== 'aday';
  $('#crmOneriAlan').hidden = CRM.sekme !== 'oneri';
  const adayli = ['aday', 'dis'].includes(CRM.sekme);
  $('#btnCrmYeni').textContent = adayli ? '+ Yeni aday' : '+ Yeni kayıt';
  $('#btnCrmYeni').hidden = CRM.sekme === 'ic';   // iç kayıtlar öğrenci listesinden kendiliğinden gelir
  $('#btnCrmDk').hidden = !adayli || !crmDkOgrenciler().length;
  $('#btnCrmExcel').hidden = CRM.sekme === 'oneri';
  if (CRM.sekme === 'ic') IcKayitlar.ciz();
  else if (CRM.sekme === 'dis') DisKayitlar.ciz();
  else if (CRM.sekme === 'aday') crmAdayCiz();
  else if (CRM.sekme === 'oneri') crmOneriCiz();
  else crmDestekCiz();
}
/** Ortalama çözüm süresi (gün) – çözülen kayıtlarda açılıştan çözülmeye. */
function crmOrtSure(l) {
  const g = l.filter(c => c.durum === 'Çözüldü' && c.cozulme && c.tarih).map(c => Math.max(0, (new Date(c.cozulme) - new Date(c.tarih)) / 864e5));
  return g.length ? g.reduce((a, b) => a + b, 0) / g.length : null;
}
function crmDestekCiz() {
  const ay = bugun().slice(0, 7);
  const acik = S.crm.filter(c => c.durum === 'Açık').length, takipte = S.crm.filter(c => c.durum === 'Takipte').length;
  const geciken = S.crm.filter(crmGecikti).length, cozulen = S.crm.filter(c => c.durum === 'Çözüldü' && (c.cozulme || '').startsWith(ay)).length;
  $('#crmKpi').innerHTML = [
    ['--m-crm', 'Açık', acik, 'henüz ilgilenilmemiş kayıt'],
    ['--g-1', 'Takipte', takipte, 'ilgilenilen, sonuçlanmamış'],
    [geciken ? '--g-down' : '--g-up', 'Takip günü gelen', geciken, geciken ? 'takip tarihi bugün ya da geçmiş' : 'geciken kayıt yok'],
    ['--g-up', 'Bu ay çözülen', cozulen, 'bu ay “Çözüldü” yapılan'],
    ['--g-7', 'Ortalama çözüm süresi', crmOrtSure(S.crm) == null ? '—' : fmt(crmOrtSure(S.crm), 1) + ' gün', 'kayıt açılışından çözülmesine'],
  ].map(([r, a, v, s]) => `<div class="an-kpi" style="--k:var(${r})"><div><span>${a}</span><b>${v}</b><small>${s}</small></div></div>`).join('');
  $$('#crmDurum [data-crm-durum]').forEach(b => b.classList.toggle('active', b.dataset.crmDurum === CRM.durum));
  $('#crmKonu').innerHTML = opt('', 'Bütün konular', !CRM.konu) + [...new Set([...crmKonular(), ...S.crm.map(c => c.konu).filter(Boolean)])].map(k => opt(k, k, CRM.konu === k)).join('');
  $('#crmSorumlu').innerHTML = opt('', 'Herkes', !CRM.sorumlu) + S.personel.map(p => opt(p.id, p.ad, CRM.sorumlu === p.id)).join('');
  const l = crmFiltreli();
  if (S.crm.length) siralaYerlestir('crm', '#crmListe');
  const pil = d => `<span class="crm-durum d-${norm(d)}">${esc(d)}</span>`;
  $('#crmListe').innerHTML = !S.crm.length
    ? `<div class="card bos-durum"><h3>Henüz destek kaydı yok</h3><p class="muted">Veli, öğrenci ya da aday görüşmelerini, bilgi taleplerini ve şikâyetleri “Yeni kayıt” ile ekleyin. Takip tarihi verirseniz o gün geldiğinde liste başında kırmızı görünür.</p></div>`
    : !l.length ? '<div class="card"><p class="muted">Bu filtrelere uyan kayıt yok.</p></div>'
    : `<div class="crm-liste">${l.map(c => { const o = ogrenciBul(c.ogrId), p = personelBul(c.sorumlu); return `<div class="card crm-kayit ${crmGecikti(c) ? 'gecikti' : ''} ${c.durum === 'Çözüldü' ? 'bitti' : ''}" data-crm="${c.id}">
      <div class="crm-ust"><div><b>${esc(c.ad || 'Adsız')}</b> <span class="muted small">· ${esc(c.kisiTur || '')}${c.tel ? ' · ' + esc(c.tel) : ''}</span></div>${pil(c.durum)}</div>
      <div class="crm-etiketler"><span class="chip">${esc(c.konu || 'Konu yok')}</span><span class="chip">${esc(c.kanal || '')}</span>${c.oncelik === 'Yüksek' ? '<span class="chip crm-yuksek">Yüksek öncelik</span>' : ''}${o ? `<span class="chip">Öğrenci: ${esc(adSoyad(o))}</span>` : ''}</div>
      ${c.aciklama ? `<p class="crm-aciklama">${esc(c.aciklama)}</p>` : ''}
      <div class="crm-alt small muted"><span>${tarihTr(c.tarih)}</span>${p ? `<span>Sorumlu: ${esc(p.ad)}</span>` : '<span>Sorumlu yok</span>'}${c.takip && c.durum !== 'Çözüldü' ? `<span class="${crmGecikti(c) ? 'crm-gec' : ''}">Takip: ${tarihTr(c.takip)}${crmGecikti(c) ? ' (günü geldi)' : ''}</span>` : ''}${(c.gecmis || []).length ? `<span>${c.gecmis.length} not</span>` : ''}</div>
      <div class="crm-eylem"><button type="button" class="btn small" data-crm-duz="${c.id}">Aç / düzenle</button>${c.durum !== 'Çözüldü' ? `<button type="button" class="btn small ok-btn" data-crm-coz="${c.id}">Çözüldü</button>` : `<button type="button" class="btn small" data-crm-ac="${c.id}">Yeniden aç</button>`}<button type="button" class="sil-x" data-crm-sil="${c.id}" title="Sil" aria-label="Kaydı sil">×</button></div>
    </div>`; }).join('')}</div>`;
}
function crmDialog(c, on = null) {
  const yeni = !c;
  const v = c || { tarih: bugun(), kisiTur: 'Veli', ad: '', tel: '', ogrId: '', konu: crmKonular()[0], kanal: crmKanallar()[0], oncelik: 'Normal', durum: 'Açık', sorumlu: '', takip: '', aciklama: '', gecmis: [], ...(on || {}) };
  const ogrler = S.ogrenciler.filter(o => !sinifBul(o.sinifId)?.ornek).slice().sort((a, b) => cmpTr(adSoyad(a), adSoyad(b)));
  dialogAc(yeni ? 'Yeni destek kaydı' : 'Destek kaydı', `<div class="form-grid">
      <label>Kişi<select id="crmKisi">${CRM_KISI.map(k => opt(k, k, k === v.kisiTur)).join('')}</select></label>
      <label>Ad soyad<input id="crmAd" value="${esc(v.ad)}" maxlength="60"></label>
      <label>Telefon<input id="crmTel" value="${esc(v.tel || '')}" maxlength="30"></label>
      <label>İlgili öğrenci<input id="crmOgr" list="crmOgrListe" value="${esc(ogrenciBul(v.ogrId) ? adSoyad(ogrenciBul(v.ogrId)) : '')}" placeholder="adını yazın (isteğe bağlı)"><datalist id="crmOgrListe">${ogrler.map(o => `<option value="${esc(adSoyad(o))}">${esc(sinifAdi(sinifBul(o.sinifId), true))}</option>`).join('')}</datalist></label>
      <label>Konu<select id="crmKonuSec">${[...new Set([...crmKonular(), v.konu].filter(Boolean))].map(k => opt(k, k, k === v.konu)).join('')}</select></label>
      <label>Kanal<select id="crmKanal">${[...new Set([...crmKanallar(), v.kanal].filter(Boolean))].map(k => opt(k, k, k === v.kanal)).join('')}</select></label>
      <label>Öncelik<select id="crmOncelik">${CRM_ONCELIK.map(k => opt(k, k, k === v.oncelik)).join('')}</select></label>
      <label>Durum<select id="crmDurumSec">${CRM_DURUMLAR.map(k => opt(k, k, k === v.durum)).join('')}</select></label>
      <label>Sorumlu<select id="crmSorumluSec">${opt('', '— (sorumlu yok)', !v.sorumlu)}${S.personel.map(p => opt(p.id, p.ad, p.id === v.sorumlu)).join('')}</select></label>
      <label>Tarih<input type="date" id="crmTarih" value="${esc(v.tarih || bugun())}"></label>
      <label>Takip tarihi<input type="date" id="crmTakip" value="${esc(v.takip || '')}"></label>
    </div>
    <label class="crm-tam">Açıklama<textarea id="crmAciklama" rows="3" maxlength="2000">${esc(v.aciklama || '')}</textarea></label>
    ${!yeni ? `<div class="crm-gecmis"><b>Görüşme notları</b>${(v.gecmis || []).length ? v.gecmis.slice().reverse().map(g => `<p><span class="muted small">${tarihTr(g.tarih)}</span> ${esc(g.metin)}</p>`).join('') : '<p class="muted small">Henüz not yok.</p>'}</div>` : ''}
    <label class="crm-tam">${yeni ? 'İlk görüşme notu' : 'Yeni not ekle'} (isteğe bağlı)<input id="crmNot" maxlength="500" placeholder="ör. Veliyle konuşuldu, cuma tekrar aranacak"></label>
    ${!S.personel.length ? '<p class="muted small">Sorumlu seçebilmek için Personel Performans Analizi bölümünden personel ekleyin.</p>' : ''}`, [
    { ad: 'Vazgeç' },
    { ad: yeni ? 'Ekle' : 'Kaydet', primary: true, tikla: () => {
      const ad = $('#crmAd').value.trim().replace(/\s+/g, ' ');
      const ogrAd = norm($('#crmOgr').value);
      const o = ogrAd ? ogrler.find(x => norm(adSoyad(x)) === ogrAd) : null;
      if (!ad && !o) { toast('Kişinin adını ya da ilgili öğrenciyi yazın.'); return false; }
      const durum = $('#crmDurumSec').value;
      const yeniV = { kisiTur: $('#crmKisi').value, ad: ad || (o ? adSoyad(o) : ''), tel: $('#crmTel').value.trim(), ogrId: o ? o.id : '', konu: $('#crmKonuSec').value, kanal: $('#crmKanal').value,
        oncelik: $('#crmOncelik').value, durum, sorumlu: $('#crmSorumluSec').value, tarih: $('#crmTarih').value || bugun(), takip: $('#crmTakip').value, aciklama: $('#crmAciklama').value.trim() };
      const kayit = c || { id: uid(), gecmis: [] };
      if (durum === 'Çözüldü' && kayit.durum !== 'Çözüldü') yeniV.cozulme = bugun();
      Object.assign(kayit, yeniV);
      const not = $('#crmNot').value.trim();
      if (not) (kayit.gecmis ||= []).push({ tarih: bugun(), metin: not });
      if (yeni) S.crm.push(kayit);
      kaydet(); cizCrm(); toast(yeni ? 'Destek kaydı eklendi.' : 'Kayıt güncellendi.');
    } },
  ]);
}
function crmExcel() {
  if (CRM.sekme === 'ic') { IcKayitlar.excel(); return; }
  if (CRM.sekme === 'dis') { DisKayitlar.excel(); return; }
  if (CRM.sekme === 'aday') { crmAdayExcel(); return; }
  const wb = XLSX.utils.book_new();
  const satir = crmFiltreli().map(c => ({ 'Tarih': c.tarih, 'Kişi': c.kisiTur, 'Ad Soyad': c.ad, 'Telefon': c.tel, 'İlgili öğrenci': ogrenciBul(c.ogrId) ? adSoyad(ogrenciBul(c.ogrId)) : '', 'Konu': c.konu, 'Kanal': c.kanal,
    'Öncelik': c.oncelik, 'Durum': c.durum, 'Sorumlu': personelBul(c.sorumlu)?.ad || '', 'Takip tarihi': c.takip || '', 'Açıklama': c.aciklama || '', 'Notlar': (c.gecmis || []).map(g => `${g.tarih}: ${g.metin}`).join(' | ') }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(satir.length ? satir : [{}]), 'Destek Kayıtları');
  excelIndir(wb, `Musteri_Destek_${bugun()}.xlsx`);
}
function crmOlaylari() {
  $('#btnCrmYeni').onclick = () => (['aday', 'dis'].includes(CRM.sekme) ? crmAdayDialog(null) : crmDialog(null));
  $('#btnCrmDk').onclick = crmDkAdayEkle;
  $('#crmSekme').addEventListener('click', e => { const b = e.target.closest('[data-crm-sekme]'); if (b) { CRM.sekme = b.dataset.crmSekme; cizCrm(); yerKaydet(); } });
  crmAdayOlaylari(); IcKayitlar.olaylar(); DisKayitlar.olaylar();
  $('#btnCrmExcel').onclick = crmExcel;
  $('#crmDurum').addEventListener('click', e => { const b = e.target.closest('[data-crm-durum]'); if (b) { CRM.durum = b.dataset.crmDurum; cizCrm(); } });
  $('#crmKonu').onchange = e => { CRM.konu = e.target.value; cizCrm(); };
  $('#crmSorumlu').onchange = e => { CRM.sorumlu = e.target.value; cizCrm(); };
  $('#crmAra').oninput = e => { CRM.ara = e.target.value; cizCrm(); };
  $('#crmListe').addEventListener('click', e => {
    const d = e.target.closest('[data-crm-duz]'); if (d) { crmDialog(crmBul(d.dataset.crmDuz)); return; }
    const z = e.target.closest('[data-crm-coz]'); if (z) { const c = crmBul(z.dataset.crmCoz); c.durum = 'Çözüldü'; c.cozulme = bugun(); kaydet(); cizCrm(); toast('Kayıt “Çözüldü” yapıldı.'); return; }
    const a = e.target.closest('[data-crm-ac]'); if (a) { const c = crmBul(a.dataset.crmAc); c.durum = 'Takipte'; delete c.cozulme; kaydet(); cizCrm(); return; }
    const s = e.target.closest('[data-crm-sil]'); if (s) { onayla('Bu destek kaydı silinsin mi?', () => { S.crm = S.crm.filter(c => c.id !== s.dataset.crmSil); kaydet(); cizCrm(); }); }
  });
}
/** Ayarlar: Personel Performans Analizi ve Müşteri Destek kartları */
function yeniModulAyarCiz() {
  if (!$('#aPpEsikOran')) return;
  $('#aPpEsikOran').value = S.ayarlar.ppEsikOran ?? 5;
  $('#aPpEsikNet').value = S.ayarlar.ppEsikNet ?? 1;
  $('#aPpGorevler').value = (S.ayarlar.ppGorevler || PP_GOREVLER).join(', ');
  $('#aCrmKonular').value = crmKonular().join(', ');
  $('#aCrmKanallar').value = crmKanallar().join(', ');
  if ($('#aCrmKaynaklar')) $('#aCrmKaynaklar').value = crmKaynaklar().join(', ');
  mssAyarCiz();
}
function yeniModulAyarOlaylari() {
  const liste = v => [...new Set(v.split(',').map(x => x.trim()).filter(Boolean))];
  $('#btnPpAyarKaydet').onclick = () => {
    S.ayarlar.ppEsikOran = Math.max(0, parseFloat(String($('#aPpEsikOran').value).replace(',', '.')) || 0);
    S.ayarlar.ppEsikNet = Math.max(0, parseFloat(String($('#aPpEsikNet').value).replace(',', '.')) || 0);
    const g = liste($('#aPpGorevler').value); S.ayarlar.ppGorevler = g.length ? g : PP_GOREVLER.slice();
    kaydet(); yeniModulAyarCiz(); toast('Personel Performans ayarları kaydedildi.');
  };
  $('#btnCrmAyarKaydet').onclick = () => {
    const k = liste($('#aCrmKonular').value), n = liste($('#aCrmKanallar').value);
    S.ayarlar.crmKonular = k.length ? k : CRM_VARSAYILAN_KONULAR.slice();
    S.ayarlar.crmKanallar = n.length ? n : CRM_VARSAYILAN_KANALLAR.slice();
    const kk = liste($('#aCrmKaynaklar').value); S.ayarlar.crmKaynaklar = kk.length ? kk : CRM_VARSAYILAN_KAYNAKLAR.slice();
    kaydet(); yeniModulAyarCiz(); toast('Müşteri Destek ayarları kaydedildi.');
  };
  mssAyarOlaylari();
}

// ---------------------------------------------------------------------------
// MÜŞTERİ DESTEK → ADAY KAYIT HUNİSİ: kuruma kayıt olabilecek öğrencilerin aşama aşama takibi (eğitim CRM'lerindeki
// "lead → kayıt" süreci). Aday: {id, ad, veli, tel, seviye, kaynak, asama, enIleri, tarih, takip, sorumlu, not, gecmis,
// kayipNeden, kayitTarih, ogrId, asamaTarih:{aşama: tarih}}
// ---------------------------------------------------------------------------
const CRM_ASAMALAR = ['Yeni aday', 'Görüşüldü', 'Tanıtım / deneme', 'Ön kayıt', 'Kayıt oldu', 'Kaybedildi'];
const CRM_ASAMA_ACIK = ['Yeni aday', 'Görüşüldü', 'Tanıtım / deneme', 'Ön kayıt'];
const CRM_ASAMA_ACIKLAMA = {
  'Yeni aday': 'İlk temas; henüz görüşülmedi',
  'Görüşüldü': 'Veliyle/öğrenciyle konuşuldu, bilgi verildi',
  'Tanıtım / deneme': 'Kurum gezisi, tanıtım dersi ya da deneme sınavı',
  'Ön kayıt': 'Ön kayıt formu dolduruldu / kapora alındı',
  'Kayıt oldu': 'Kesin kayıt yapıldı',
  'Kaybedildi': 'Kayıt olmadı',
};
const CRM_VARSAYILAN_KAYNAKLAR = ['Tavsiye', 'Sosyal medya', 'İnternet sitesi', 'Broşür / ilan', 'Deneme sınavı', 'Kardeş / mevcut veli', 'Diğer'];
const CRM_KAYIP_NEDEN = ['Ücret', 'Mesafe / ulaşım', 'Başka kuruma gitti', 'Program / saat uygun değil', 'Ulaşılamadı', 'Diğer'];
const crmKaynaklar = () => (Array.isArray(S.ayarlar.crmKaynaklar) && S.ayarlar.crmKaynaklar.length ? S.ayarlar.crmKaynaklar : CRM_VARSAYILAN_KAYNAKLAR);
const adayBul = id => (S.adaylar || []).find(a => a.id === id);
const adayGecikti = a => CRM_ASAMA_ACIK.includes(a.asama) && a.takip && a.takip <= bugun();
const adayEnIleri = a => a.enIleri ?? Math.max(0, Math.min(4, CRM_ASAMALAR.indexOf(a.asama)));
function adayAsamaYap(a, asama) {
  a.asama = asama;
  const i = CRM_ASAMALAR.indexOf(asama);
  if (i >= 0 && i <= 4) a.enIleri = Math.max(adayEnIleri(a), i);
  (a.asamaTarih ||= {})[asama] = bugun();
  if (asama === 'Kayıt oldu') a.kayitTarih = bugun();
  if (asama !== 'Kaybedildi') delete a.kayipNeden;
}
/** Öğrencinin girdiği en son sınav ve sonucu. */
function ogrSonSinav(o) {
  const l = S.sinavlar.filter(s => S.sonuclar[s.id]?.[o.id]).sort((a, b) => cmpTr(b.tarih || '', a.tarih || ''));
  return l.length ? { s: l[0], p: sinavPuan(l[0], o) } : null;
}
/** Deneme Kulübü öğrencilerinden henüz aday olarak eklenmemiş olanlar. */
function crmDkOgrenciler() {
  const gercek = mssGercekVar();
  return S.ogrenciler.filter(o => { const c = sinifBul(o.sinifId); return c && kurumTipi(c.kurum) === 'dk' && (!gercek || !c.ornek) && !(S.adaylar || []).some(a => a.ogrId === o.id); });
}
function crmDkAdayEkle() {
  const l = crmDkOgrenciler();
  if (!l.length) { toast('Deneme Kulübü’nde aday olarak eklenmemiş öğrenci yok.'); return; }
  onayla(`Deneme Kulübü’ndeki ${l.length} öğrenci “Yeni aday” olarak eklensin mi? (kaynak: Deneme sınavı)`, () => {
    const kaynak = crmKaynaklar().includes('Deneme sınavı') ? 'Deneme sınavı' : crmKaynaklar()[0];
    l.forEach(o => {
      const c = sinifBul(o.sinifId), son = ogrSonSinav(o);
      const a = { id: uid(), ad: adSoyad(o), veli: '', tel: o.tel || '', seviye: c?.seviye || '', kaynak, asama: 'Yeni aday', enIleri: 0, tarih: bugun(), takip: '', sorumlu: '', ogrId: o.id,
        not: son ? `Son deneme: ${son.s.ad} · başarı %${Math.round(son.p.oran)} · net ${fmt(son.p.net, 1)}` : '', gecmis: [], asamaTarih: { 'Yeni aday': bugun() }, ...(c?.ornek ? { ornek: true } : {}) };
      S.adaylar.push(a);
    });
    kaydet(); cizCrm(); toast(`${l.length} aday eklendi.`);
  });
}
function crmAdayFiltreli() {
  const a = norm(CRM.aAra);
  return (S.adaylar || []).filter(x => (!CRM.aKaynak || x.kaynak === CRM.aKaynak) && (!CRM.aSeviye || String(x.seviye) === CRM.aSeviye)
    && (!a || norm([x.ad, x.veli, x.tel, x.not].join(' ')).includes(a)));
}
/** Aday sekmesinin iskeleti bir kez kurulur (arama kutusu yazarken odağını kaybetmesin). */
function crmAdayIskelet() {
  if ($('#crmAdayKanban')) return;
  $('#crmAdayAlan').innerHTML = `<div class="an-kpiler" id="crmAdayKpi"></div>
    <div class="crm-aday-ust"><div class="card" id="crmAdayHuni"></div><div class="card" id="crmAdayKaynak"></div></div>
    <div class="card filtre-satir crm-filtre">
      <label>Kaynak<select id="crmAKaynak"></select></label>
      <label>Sınıf<select id="crmASeviye"></select></label>
      <label class="genis">Ara<input id="crmAAra" type="search" placeholder="öğrenci, veli, telefon, not"></label>
      <label class="cb"><input type="checkbox" id="crmAKayip"> Kaybedilenleri göster</label>
    </div>
    <div id="crmAdayKanban"></div>`;
}
function crmAdayCiz() {
  crmAdayIskelet();
  const tum = S.adaylar || [], l = crmAdayFiltreli();
  const ay = bugun().slice(0, 7);
  const aktif = tum.filter(a => CRM_ASAMA_ACIK.includes(a.asama)).length;
  const kayit = tum.filter(a => a.asama === 'Kayıt oldu').length, kayip = tum.filter(a => a.asama === 'Kaybedildi').length;
  const donusum = kayit + kayip ? kayit / (kayit + kayip) * 100 : null;
  const yeniAy = tum.filter(a => (a.tarih || '').startsWith(ay)).length, gec = tum.filter(adayGecikti).length;
  const kpi = (r, a, v, s) => `<div class="an-kpi" style="--k:var(${r})"><div><span>${a}</span><b>${v}</b><small>${s}</small></div></div>`;
  $('#crmAdayKpi').innerHTML = kpi('--m-crm', 'Süreçteki aday', aktif, 'kayıt ya da kayıp olarak sonuçlanmamış')
    + kpi('--g-1', 'Bu ay gelen aday', yeniAy, 'bu ay eklenen')
    + kpi('--g-up', 'Kayıt olan', kayit, kayit ? `son kayıt: ${tarihTr(tum.filter(a => a.kayitTarih).map(a => a.kayitTarih).sort().pop() || '')}` : 'henüz yok')
    + kpi(donusum == null ? '--g-1' : donusum >= 50 ? '--g-up' : '--g-down', 'Dönüşüm oranı', donusum == null ? '—' : '%' + Math.round(donusum), 'sonuçlanan adaylarda kayıt oranı')
    + kpi(gec ? '--g-down' : '--g-up', 'Takip günü gelen', gec, gec ? 'aranması gereken aday' : 'geciken aday yok');
  // Huni: her aşamaya en az ulaşan aday sayısı
  const huni = CRM_ASAMALAR.slice(0, 5).map((as, i) => ({ as, n: l.filter(a => adayEnIleri(a) >= i && (i < 4 || a.asama === 'Kayıt oldu')).length }));
  const ilk = huni[0].n || 1;
  $('#crmAdayHuni').innerHTML = `<h3>Kayıt hunisi</h3>${l.length ? `<div class="huni">${huni.map((x, i) => `<div class="huni-satir">
      <span class="huni-ad">${esc(x.as)}</span>
      <div class="huni-cubuk"><i style="width:${Math.max(2, x.n / ilk * 100)}%;--h:${i}"></i></div>
      <b>${x.n}</b><span class="small muted">${i ? (huni[i - 1].n ? '%' + Math.round(x.n / huni[i - 1].n * 100) : '—') : ''}</span></div>`).join('')}</div>
      <p class="muted small">Her satır o aşamaya en az bir kez ulaşan aday sayısıdır; yüzde, bir önceki aşamadan geçme oranıdır. En çok aday kaybedilen geçiş, iyileştirilmesi gereken adımdır.</p>`
    : '<p class="muted">Henüz aday yok. “+ Yeni aday” ile ekleyin.</p>'}`;
  const kaynakMap = new Map();
  l.forEach(a => { const k = a.kaynak || 'Belirtilmedi'; const x = kaynakMap.get(k) || { n: 0, kayit: 0, kayip: 0 }; x.n++; if (a.asama === 'Kayıt oldu') x.kayit++; if (a.asama === 'Kaybedildi') x.kayip++; kaynakMap.set(k, x); });
  const kayipMap = new Map(); l.filter(a => a.asama === 'Kaybedildi').forEach(a => kayipMap.set(a.kayipNeden || 'Belirtilmedi', (kayipMap.get(a.kayipNeden || 'Belirtilmedi') || 0) + 1));
  $('#crmAdayKaynak').innerHTML = `<h3>Adaylar nereden geliyor?</h3>${kaynakMap.size ? `<div class="tablewrap"><table><tr><th>Kaynak</th><th class="sag">Aday</th><th class="sag">Kayıt</th><th class="sag">Dönüşüm</th></tr>
    ${[...kaynakMap].sort((a, b) => b[1].n - a[1].n).map(([k, x]) => `<tr><td>${esc(k)}</td><td class="sag">${x.n}</td><td class="sag">${x.kayit}</td><td class="sag">${x.kayit + x.kayip ? '%' + Math.round(x.kayit / (x.kayit + x.kayip) * 100) : '—'}</td></tr>`).join('')}</table></div>` : '<p class="muted">—</p>'}
    ${kayipMap.size ? `<p class="small"><b>Kayıp nedenleri:</b> ${[...kayipMap].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${esc(k)} (${n})`).join(' · ')}</p>` : ''}`;
  // süzgeçler (odaktaki kutuya dokunma)
  const kSec = $('#crmAKaynak'); if (document.activeElement !== kSec) kSec.innerHTML = opt('', 'Bütün kaynaklar', !CRM.aKaynak) + [...new Set([...crmKaynaklar(), ...tum.map(a => a.kaynak).filter(Boolean)])].map(k => opt(k, k, CRM.aKaynak === k)).join('');
  const sSec = $('#crmASeviye'); if (document.activeElement !== sSec) sSec.innerHTML = opt('', 'Bütün sınıflar', !CRM.aSeviye) + [...new Set(tum.map(a => String(a.seviye || '')).filter(Boolean))].sort((a, b) => konuSeviyeSira(a) - konuSeviyeSira(b) || cmpTr(a, b)).map(v => opt(v, seviyeAdi(v), CRM.aSeviye === v)).join('');
  $('#crmAKayip').checked = !!CRM.aKayip;
  const sutunlar = CRM_ASAMALAR.filter(as => as !== 'Kaybedildi' || CRM.aKayip);
  const kart = a => {
    const i = CRM_ASAMALAR.indexOf(a.asama), o = ogrenciBul(a.ogrId), son = o ? ogrSonSinav(o) : null, p = personelBul(a.sorumlu);
    const ileri = i >= 0 && i < 4 ? CRM_ASAMALAR[i + 1] : null, geri = i > 0 && i <= 4 ? CRM_ASAMALAR[i - 1] : a.asama === 'Kaybedildi' ? CRM_ASAMALAR[adayEnIleri(a)] : null;
    return `<div class="aday-kart ${adayGecikti(a) ? 'gecikti' : ''}" data-aday="${a.id}">
      <div class="crm-ust"><b>${esc(a.ad || 'Adsız')}</b>${a.seviye ? `<span class="chip">${esc(seviyeAdi(a.seviye))}</span>` : ''}</div>
      ${a.veli || a.tel ? `<div class="small muted">${a.veli ? 'Veli: ' + esc(a.veli) : ''}${a.veli && a.tel ? ' · ' : ''}${esc(a.tel || '')}</div>` : ''}
      <div class="crm-etiketler">${a.kaynak ? `<span class="chip">${esc(a.kaynak)}</span>` : ''}${son ? `<span class="chip mavi" title="${esc(son.s.ad)}">Son deneme %${Math.round(son.p.oran)}</span>` : ''}${a.asama === 'Kaybedildi' && a.kayipNeden ? `<span class="chip red">${esc(a.kayipNeden)}</span>` : ''}</div>
      <div class="small muted">${p ? 'Sorumlu: ' + esc(p.ad) : ''}${a.takip && CRM_ASAMA_ACIK.includes(a.asama) ? `${p ? ' · ' : ''}<span class="${adayGecikti(a) ? 'crm-gec' : ''}">Takip: ${tarihTr(a.takip)}</span>` : ''}</div>
      <div class="aday-eylem">${geri ? `<button type="button" class="btn small" data-aday-asama="${esc(geri)}" title="${esc(geri)} aşamasına al" aria-label="${esc(geri)} aşamasına geri al">◀</button>` : ''}
        <button type="button" class="btn small" data-aday-duz>Aç</button>
        ${ileri ? `<button type="button" class="btn small ${ileri === 'Kayıt oldu' ? 'ok-btn' : ''}" data-aday-asama="${esc(ileri)}" title="${esc(ileri)} aşamasına geçir">${esc(ileri)} ▶</button>` : ''}
        <button type="button" class="sil-x" data-aday-sil title="Sil" aria-label="Adayı sil">×</button></div></div>`;
  };
  if (tum.length) siralaYerlestir('aday', '#crmAdayKanban');
  $('#crmAdayKanban').innerHTML = !tum.length
    ? `<div class="card bos-durum"><h3>Henüz aday yok</h3><p class="muted">Kurumu arayan, tanıtıma gelen ya da deneme sınavına giren öğrencileri “+ Yeni aday” ile ekleyin. Aşamalar arasında ◀ ▶ ile ilerletin; hangi kaynaktan kaç kayıt geldiğini ve hangi aşamada aday kaybettiğinizi görün.${crmDkOgrenciler().length ? ' Deneme Kulübü öğrencilerinizi tek tuşla aday yapabilirsiniz.' : ''}</p></div>`
    : `<div class="crm-kanban">${sutunlar.map(as => { const k = siraUygula('aday', l.filter(a => a.asama === as));
        return `<div class="crm-sutun s-${CRM_ASAMALAR.indexOf(as)}"><div class="crm-sutun-bas"><b>${esc(as)}</b><span class="chip">${k.length}</span></div><p class="small muted">${esc(CRM_ASAMA_ACIKLAMA[as])}</p>
          ${k.map(kart).join('') || '<p class="muted small crm-sutun-bos">—</p>'}</div>`; }).join('')}</div>`;
}
function crmAdayDialog(a, on = null) {
  const yeni = !a;
  const v = a || { ad: '', veli: '', tel: '', seviye: '', kaynak: crmKaynaklar()[0], asama: 'Yeni aday', tarih: bugun(), takip: '', sorumlu: '', not: '', gecmis: [], ...(on || {}) };
  dialogAc(yeni ? 'Yeni aday' : 'Aday', `<div class="form-grid">
      <label>Öğrenci adı soyadı<input id="adAd" value="${esc(v.ad)}" maxlength="60"></label>
      <label>Veli adı<input id="adVeli" value="${esc(v.veli || '')}" maxlength="60"></label>
      <label>Telefon<input id="adTel" value="${esc(v.tel || '')}" maxlength="30"></label>
      <label>Kayıt olacağı sınıf<select id="adSeviye">${opt('', '—', !v.seviye)}${S.seviyeler.map(sv => opt(sv, seviyeAdi(sv), String(v.seviye) === sv)).join('')}</select></label>
      <label>Kaynak (nereden duydu)<select id="adKaynak">${[...new Set([...crmKaynaklar(), v.kaynak].filter(Boolean))].map(k => opt(k, k, k === v.kaynak)).join('')}</select></label>
      <label>Aşama<select id="adAsama">${CRM_ASAMALAR.map(k => opt(k, k, k === v.asama)).join('')}</select></label>
      <label id="adKayipSatir">Kayıp nedeni<select id="adKayip">${opt('', '— seçin —', !v.kayipNeden)}${CRM_KAYIP_NEDEN.map(k => opt(k, k, k === v.kayipNeden)).join('')}</select></label>
      <label>Sorumlu<select id="adSorumlu">${opt('', '— (sorumlu yok)', !v.sorumlu)}${S.personel.map(p => opt(p.id, p.ad, p.id === v.sorumlu)).join('')}</select></label>
      <label>İlk temas tarihi<input type="date" id="adTarih" value="${esc(v.tarih || bugun())}"></label>
      <label>Takip (arama) tarihi<input type="date" id="adTakip" value="${esc(v.takip || '')}"></label>
    </div>
    <label class="crm-tam">Not<textarea id="adNot" rows="2" maxlength="1000">${esc(v.not || '')}</textarea></label>
    ${!yeni ? `<div class="crm-gecmis"><b>Görüşme notları</b>${(v.gecmis || []).length ? v.gecmis.slice().reverse().map(g => `<p><span class="muted small">${tarihTr(g.tarih)}</span> ${esc(g.metin)}</p>`).join('') : '<p class="muted small">Henüz not yok.</p>'}</div>` : ''}
    <label class="crm-tam">${yeni ? 'İlk görüşme notu' : 'Yeni görüşme notu'} (isteğe bağlı)<input id="adGorusme" maxlength="500" placeholder="ör. Ücretleri sordu, hafta sonu tanıtıma gelecek"></label>`, [
    { ad: 'Vazgeç' },
    { ad: yeni ? 'Ekle' : 'Kaydet', primary: true, tikla: () => {
      const ad = $('#adAd').value.trim().replace(/\s+/g, ' '), veli = $('#adVeli').value.trim().replace(/\s+/g, ' ');
      if (!ad && !veli) { toast('Öğrencinin ya da velinin adını yazın.'); return false; }
      const asama = $('#adAsama').value;
      if (asama === 'Kaybedildi' && !$('#adKayip').value) { toast('Kayıp nedenini seçin.'); return false; }
      const k = a || { id: uid(), gecmis: [], enIleri: 0, asamaTarih: {} };
      Object.assign(k, { ad, veli, tel: $('#adTel').value.trim(), seviye: $('#adSeviye').value, kaynak: $('#adKaynak').value, sorumlu: $('#adSorumlu').value,
        tarih: $('#adTarih').value || bugun(), takip: $('#adTakip').value, not: $('#adNot').value.trim() });
      if (k.asama !== asama) adayAsamaYap(k, asama);
      if (asama === 'Kaybedildi') k.kayipNeden = $('#adKayip').value;
      const g = $('#adGorusme').value.trim(); if (g) (k.gecmis ||= []).push({ tarih: bugun(), metin: g });
      if (yeni) S.adaylar.push(k);
      kaydet(); cizCrm(); toast(yeni ? 'Aday eklendi.' : 'Aday kaydedildi.');
      if (asama === 'Kayıt oldu' && !k.ogrId) toast('Kayıt tamam. Öğrenciyi Rehberlik → Öğrenciler listesine eklemeyi unutmayın.', 5000);
    } },
  ]);
  const kg = () => { $('#adKayipSatir').style.display = $('#adAsama').value === 'Kaybedildi' ? '' : 'none'; };
  $('#adAsama').addEventListener('change', kg); kg();
}
function crmAdayExcel(liste = crmAdayFiltreli(), sayfa = 'Adaylar', dosya = `Aday_Kayit_Hunisi_${bugun()}.xlsx`) {
  const wb = XLSX.utils.book_new();
  const satir = liste.map(a => ({ 'Öğrenci': a.ad, 'Veli': a.veli || '', 'Telefon': a.tel || '', 'Sınıf': a.seviye ? seviyeAdi(a.seviye) : '', 'Kaynak': a.kaynak || '', 'Aşama': a.asama,
    'Kayıp nedeni': a.kayipNeden || '', 'Sorumlu': personelBul(a.sorumlu)?.ad || '', 'İlk temas': a.tarih || '', 'Takip tarihi': a.takip || '', 'Kayıt tarihi': a.kayitTarih || '',
    'Not': a.not || '', 'Görüşmeler': (a.gecmis || []).map(g => `${g.tarih}: ${g.metin}`).join(' | ') }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(satir.length ? satir : [{}]), sayfa);
  excelIndir(wb, dosya);
}
function crmAdayOlaylari() {
  const alan = $('#crmAdayAlan');
  alan.addEventListener('input', e => { if (e.target.id === 'crmAAra') { CRM.aAra = e.target.value; crmAdayCiz(); } });
  alan.addEventListener('change', e => {
    if (e.target.id === 'crmAKaynak') { CRM.aKaynak = e.target.value; crmAdayCiz(); }
    else if (e.target.id === 'crmASeviye') { CRM.aSeviye = e.target.value; crmAdayCiz(); }
    else if (e.target.id === 'crmAKayip') { CRM.aKayip = e.target.checked; crmAdayCiz(); }
  });
  alan.addEventListener('click', e => {
    const k = e.target.closest('[data-aday]'); if (!k) return;
    const a = adayBul(k.dataset.aday); if (!a) return;
    const as = e.target.closest('[data-aday-asama]');
    if (as) { adayAsamaYap(a, as.dataset.adayAsama); kaydet(); cizCrm(); if (a.asama === 'Kayıt oldu') toast(`${a.ad} kayıt oldu.${a.ogrId ? '' : ' Öğrenciyi Rehberlik → Öğrenciler listesine eklemeyi unutmayın.'}`, 4500); return; }
    if (e.target.closest('[data-aday-duz]')) { crmAdayDialog(a); return; }
    if (e.target.closest('[data-aday-sil]')) { onayla(`“${a.ad || a.veli}” adayı silinsin mi?`, () => { S.adaylar = S.adaylar.filter(x => x !== a); kaydet(); cizCrm(); }); }
  });
  $('#crmOneriAlan').addEventListener('click', e => {
    const v = e.target.closest('[data-oneri-veli]'); if (v) { crmVeliKaydiAc(v.dataset.oneriVeli); return; }
    const ad = e.target.closest('[data-oneri-aday]'); if (ad) { crmAdayDialog(adayBul(ad.dataset.oneriAday)); return; }
    const kr = e.target.closest('[data-oneri-kayit]'); if (kr) { crmDialog(crmBul(kr.dataset.oneriKayit)); }
  });
}

/** Erken uyarıdaki öğrencinin velisi için hazır doldurulmuş destek kaydı açar. */
function crmVeliKaydiAc(ogrId) {
  const o = ogrenciBul(ogrId); if (!o) return;
  const r = crmOneriler().ogr.find(x => x.o.id === o.id);
  const konu = crmKonular().find(k => /rehberlik/i.test(k)) || crmKonular()[0];
  crmDialog(null, { kisiTur: 'Veli', ad: `${adSoyad(o)} velisi`, ogrId: o.id, konu, kanal: crmKanallar().find(k => /telefon/i.test(k)) || crmKanallar()[0], oncelik: r && r.nedenler.length > 1 ? 'Yüksek' : 'Normal', takip: bugun(),
    aciklama: r ? `Erken uyarı: ${r.nedenler.map(n => n.ad).join(', ')}.${r.son ? ` Son sınav: ${r.son.s.ad} (başarı %${Math.round(r.son.oran)}).` : ''}` : '' });
}

// ---------------------------------------------------------------------------
// MÜŞTERİ DESTEK → ÖNERİLEN ARAMALAR: erken uyarıdaki öğrencilerin velileri ve takip günü gelen adaylar.
// ---------------------------------------------------------------------------
function crmOneriler() {
  const h = mssHesap('', '');
  const acikKayit = new Map();
  S.crm.filter(c => c.durum !== 'Çözüldü' && c.ogrId).forEach(c => acikKayit.set(c.ogrId, c));
  return {
    ogr: h.riskler.map(r => ({ ...r, acik: acikKayit.get(r.o.id) || null })),
    aday: (S.adaylar || []).filter(adayGecikti).sort((a, b) => cmpTr(a.takip, b.takip)),
  };
}
function crmOneriCiz() {
  const { ogr, aday } = crmOneriler();
  const bekleyen = ogr.filter(x => !x.acik), acikli = ogr.filter(x => x.acik);
  const satir = x => `<tr><td><b>${esc(adSoyad(x.o))}</b></td><td>${x.c ? esc(sinifAdi(x.c, true)) : ''}</td>
      <td>${x.nedenler.map(n => `<span class="chip risk-${n.k}">${esc(n.ad)}</span>`).join(' ')}</td>
      <td class="sag">${x.son ? '%' + Math.round(x.son.oran) : '—'}</td>
      <td>${x.acik ? `<button type="button" class="btn small" data-oneri-kayit="${x.acik.id}">Kayıt açık: ${esc(x.acik.durum)}</button>` : `<button type="button" class="btn small primary" data-oneri-veli="${x.o.id}">Veli kaydı aç</button>`}</td></tr>`;
  $('#crmOneriAlan').innerHTML = `<div class="card"><div class="kaynak-baslik"><h2>Velisi aranması önerilen öğrenciler</h2><span class="chip">${bekleyen.length} bekliyor</span></div>
      <p class="muted small">Yönetim Destek’teki erken uyarı listesinden gelir: başarısı çok düşen, düşük kalan ya da son sınavlara girmeyen öğrenciler. “Veli kaydı aç” ile hazır doldurulmuş bir destek kaydı açılır. Sınırlar: Ayarlar → Yönetim Destek.</p>
      ${ogr.length ? `<div class="tablewrap"><table><tr><th>Öğrenci</th><th>Sınıf</th><th>Neden</th><th class="sag">Son başarı</th><th></th></tr>${[...bekleyen, ...acikli].map(satir).join('')}</table></div>`
        : '<p class="muted">Şu an erken uyarıda öğrenci yok.</p>'}</div>
    <div class="card"><div class="kaynak-baslik"><h2>Takip günü gelen adaylar</h2><span class="chip">${aday.length}</span></div>
      ${aday.length ? `<div class="tablewrap"><table><tr><th>Aday</th><th>Veli / telefon</th><th>Aşama</th><th>Takip</th><th></th></tr>${aday.map(a => `<tr><td><b>${esc(a.ad || '')}</b></td><td>${esc(a.veli || '')}${a.tel ? ` · ${esc(a.tel)}` : ''}</td><td>${esc(a.asama)}</td><td class="crm-gec">${tarihTr(a.takip)}</td><td><button type="button" class="btn small" data-oneri-aday="${a.id}">Aç</button></td></tr>`).join('')}</table></div>`
        : '<p class="muted">Takip günü gelen aday yok.</p>'}</div>`;
}
