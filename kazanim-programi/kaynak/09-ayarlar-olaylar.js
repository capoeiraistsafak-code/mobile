/* Kritik Kazanım Takip · Ayarlar, yedek ve Rehberlik olayları
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// AYARLAR / YEDEK
// ---------------------------------------------------------------------------
function kurumAyarCiz() {
  const kl = $('#kurumListe');
  if (!kl) return;
  kl.innerHTML = `<div class="tablewrap"><table><tr><th>Kurum</th><th>Tür</th><th>Seviyeler</th><th class="sag">Sınıf</th><th class="sag">Öğrenci</th><th></th></tr>
    ${KURUMLAR.map(k => {
      const sn = S.siniflar.filter(c => c.kurum === k.key && !c.ornek);
      const og = S.ogrenciler.filter(o => !o.ornek && sn.some(c => c.id === o.sinifId)).length;
      return `<tr><td><b>${esc(k.ad)}</b></td><td>${esc(kurumTipAdi(k.tip))}</td>
        <td class="small">${k.seviyeler.map(seviyeAdi).map(esc).join(', ') || '<span class="chip orange">seviye yok</span>'}</td>
        <td class="sag">${sn.length}</td><td class="sag">${og}</td>
        <td style="white-space:nowrap"><button type="button" class="btn small" data-kurum-duz="${k.key}">Düzenle</button>
          <button type="button" class="btn small danger" data-kurum-sil="${k.key}">Sil</button></td></tr>`;
    }).join('')}</table></div>`;
  const tl = $('#kurumTurListe');
  if (tl) tl.innerHTML = S.kurumTurleri.map(t => {
    const n = KURUMLAR.filter(k => k.tip === t.key).length;
    const sis = kurumSistemi(t.key);
    const sonSinifVar = KURUMLAR.some(k => k.tip === t.key && (k.seviyeler || []).some(sonSinifMi));
    return `<div class="tur-chip">
      <div class="tur-chip-ust"><b>${esc(t.ad)}</b> <span class="muted small">(${n} kurum)</span>
        <button type="button" class="sk-kapat" data-tur-duz="${esc(t.key)}" aria-label="${esc(t.ad)} adını değiştir" title="Adını değiştir">Düzenle</button>
        <button type="button" class="sk-kapat" data-tur-sil="${esc(t.key)}" aria-label="${esc(t.ad)} türünü sil" title="Sil">×</button></div>
      <div class="tur-sistem" title="Bu kurum türündeki 12. sınıf ve mezunlar hangi işlenen konu listesine (ders programına) göre değerlendirilsin?">
        <span class="muted small">12. sınıf ve mezun:</span>
        <span class="sis-toggle" data-tur-sistem="${esc(t.key)}" role="group" aria-label="${esc(t.ad)}: son sınıf eğitim sistemi">
          <button type="button" class="sis-sec${sis === 'meb' ? ' aktif' : ''}" data-sistem="meb" aria-pressed="${sis === 'meb'}">MEB</button>
          <button type="button" class="sis-sec${sis === 'yks' ? ' aktif' : ''}" data-sistem="yks" aria-pressed="${sis === 'yks'}">TYT/AYT</button>
        </span>${sonSinifVar ? '' : '<span class="muted small">(bu türde 12. sınıf / mezun yok)</span>'}</div>
    </div>`;
  }).join('');
  yayinListesiCiz();
  const stl = $('#sinavTurListe');
  if (stl) stl.innerHTML = SINAV_TURLERI.map(t => {
    const n = S.sinavlar.filter(x => !x.ornek && sinavTuru(x) === t).length;
    return `<span class="seviye-chip">${esc(t)} <span class="muted small">(${n} sınav)</span>${t === DIGER_TUR ? '' : `
      <button type="button" class="sk-kapat" data-stur-duz="${esc(t)}" aria-label="${esc(t)} adını değiştir" title="Adını değiştir">Düzenle</button>
      <button type="button" class="sk-kapat" data-stur-sil="${esc(t)}" aria-label="${esc(t)} türünü sil" title="Sil">×</button>`}</span>`;
  }).join('');
  const sl = $('#seviyeListe');
  if (sl) sl.innerHTML = S.seviyeler.map(v => {
    const n = S.siniflar.filter(c => c.seviye === v).length;
    return `<span class="seviye-chip">${esc(seviyeAdi(v))}${n ? ` <span class="muted small">(${n} sınıf)</span>` : ''}<button type="button" class="sk-kapat" data-seviye-sil="${esc(v)}" aria-label="${esc(seviyeAdi(v))} seviyesini sil">×</button></span>`;
  }).join('');
}
/** Kurum ekle / düzenle penceresi. */
function kurumDialog(k) {
  const yeni = !k;
  const v = k || { ad: '', tip: 'okul', seviyeler: [] };
  dialogAc(yeni ? 'Kurum ekle' : 'Kurumu düzenle', `<div class="form-grid">
      <label>Kurum adı<input id="kAd" value="${esc(v.ad)}" placeholder="ör. Etüt Merkezi – Lise" maxlength="60"></label>
      <label>Türü<select id="kTip">${S.kurumTurleri.map(t => opt(t.key, t.ad, v.tip === t.key)).join('')}</select></label>
    </div>
    <p class="muted small" style="margin:12px 0 6px">Bu kurumda hangi sınıf seviyeleri var?</p>
    ${hepsiDugmeleri('.seviye-sec input[type=checkbox]')}
    <div class="seviye-sec">${S.seviyeler.map(s => `<label class="cb"><input type="checkbox" value="${esc(s)}" ${v.seviyeler.includes(s) ? 'checked' : ''}> ${esc(seviyeAdi(s))}</label>`).join('')}</div>
    <p class="muted small">Listede olmayan bir seviye için önce Ayarlar → “Sınıf seviyeleri”nden ekle.</p>`, [
    { ad: 'Vazgeç' },
    { ad: yeni ? 'Ekle' : 'Kaydet', primary: true, tikla: () => {
      const ad = $('#kAd').value.trim().replace(/\s+/g, ' ');
      const tip = $('#kTip').value;
      const seviyeler = $$('.seviye-sec input:checked').map(x => x.value);
      if (!ad) { toast('Kurum adını yaz.'); return false; }
      if (KURUMLAR.some(x => x !== k && norm(x.ad) === norm(ad))) { toast('Bu adda bir kurum zaten var.'); return false; }
      if (!seviyeler.length) { toast('En az bir seviye seç.'); return false; }
      if (!yeni) {
        const kullanilan = [...new Set(S.siniflar.filter(c => c.kurum === k.key && !seviyeler.includes(c.seviye)).map(c => c.seviye))];
        if (kullanilan.length) { toast(`Bu kurumda ${kullanilan.map(seviyeAdi).join(', ')} sınıfları var; o seviyeleri kaldıramazsın.`, 4500); return false; }
        Object.assign(k, { ad, tip, seviyeler });
      } else {
        S.kurumlar.push({ key: `${tip}_${uid()}`, ad, tip, seviyeler });
      }
      kurumlariYukle(); kaydet(); ciz();
      toast(yeni ? `“${ad}” eklendi.` : `“${ad}” kaydedildi.`);
    } },
  ]);
}
function kurumTuruEkle() {
  const inp = $('#yeniKurumTuru'), ad = inp.value.trim().replace(/\s+/g, ' ');
  if (!ad) { toast('Tür adını yaz (ör. Kütüphane).'); return; }
  if (S.kurumTurleri.some(t => norm(t.ad) === norm(ad))) { toast('Bu tür zaten var.'); return; }
  S.kurumTurleri.push({ key: 'tur_' + uid(), ad });
  inp.value = ''; kaydet(); ciz();
  toast(`“${ad}” eklendi. Şimdi “Kurum ekle” ile bu türde kurum açabilirsin.`, 4000);
}
function kurumTuruDuzenle(key) {
  const t = S.kurumTurleri.find(x => x.key === key);
  if (!t) return;
  dialogAc('Kurum türünün adı', `<label>Yeni ad<input id="turAd" value="${esc(t.ad)}" maxlength="40"></label>`, [
    { ad: 'Vazgeç' },
    { ad: 'Kaydet', primary: true, tikla: () => {
      const ad = $('#turAd').value.trim().replace(/\s+/g, ' ');
      if (!ad) { toast('Ad boş olamaz.'); return false; }
      if (S.kurumTurleri.some(x => x !== t && norm(x.ad) === norm(ad))) { toast('Bu adda bir tür zaten var.'); return false; }
      t.ad = ad; kaydet(); ciz(); toast('Tür adı değiştirildi.');
    } },
  ]);
}
function kurumTuruSil(key) {
  const t = S.kurumTurleri.find(x => x.key === key);
  if (!t) return;
  if (S.kurumTurleri.length <= 1) { toast('En az bir kurum türü kalmalı.'); return; }
  const kullanan = KURUMLAR.filter(k => k.tip === key);
  if (kullanan.length) { toast(`“${t.ad}” türünde ${kullanan.length} kurum var (${kullanan.map(k => k.ad).join(', ')}). Önce o kurumları silin ya da türünü değiştirin.`, 5000); return; }
  onayla(`“${t.ad}” türü silinsin mi?`, () => { S.kurumTurleri = S.kurumTurleri.filter(x => x.key !== key); kaydet(); ciz(); toast('Tür silindi.'); });
}
function sinavTuruEkle() {
  const inp = $('#yeniSinavTuru'), ad = inp.value.trim().replace(/\s+/g, ' ');
  if (!ad) { toast('Tür adını yaz (ör. YDT, KPSS).'); return; }
  if (SINAV_TURLERI.some(t => norm(t) === norm(ad))) { toast('Bu tür zaten var.'); return; }
  S.sinavTurleri.splice(S.sinavTurleri.length - 1, 0, ad);   // "Diğer"in önüne
  if (Array.isArray(S.ayarlar.sinavTurleri)) S.ayarlar.sinavTurleri.push(ad);   // yeni tür tikli gelsin
  S.sinavlar.forEach(x => { if (!x.turElle && sinavTuru(x) === DIGER_TUR && sinavTuruTahmin(x.ad, x.sorular.length) === ad) x.tur = ad; });
  sinavTurleriYukle();
  const n = S.sinavlar.filter(x => x.tur === ad).length;
  inp.value = ''; kaydet(); ciz();
  toast(`“${ad}” eklendi.${n ? ` Adında “${ad}” geçen ${n} sınav bu türe alındı.` : ' Sınavlar sekmesinden sınavlara bu türü seçebilirsin.'}`, 4500);
}
function sinavTuruDuzenle(eski) {
  if (!SINAV_TURLERI.includes(eski) || eski === DIGER_TUR) return;
  dialogAc('Sınav türünün adı', `<label>Yeni ad<input id="sturAd" value="${esc(eski)}" maxlength="30"></label>`, [
    { ad: 'Vazgeç' },
    { ad: 'Kaydet', primary: true, tikla: () => {
      const ad = $('#sturAd').value.trim().replace(/\s+/g, ' ');
      if (!ad) { toast('Ad boş olamaz.'); return false; }
      if (SINAV_TURLERI.some(x => x !== eski && norm(x) === norm(ad))) { toast('Bu adda bir tür zaten var.'); return false; }
      S.sinavTurleri = S.sinavTurleri.map(x => (x === eski ? ad : x));
      S.sinavlar.forEach(x => { if (x.tur === eski) x.tur = ad; });
      if (Array.isArray(S.ayarlar.sinavTurleri)) S.ayarlar.sinavTurleri = S.ayarlar.sinavTurleri.map(x => (x === eski ? ad : x));
      if (typeof AN !== 'undefined' && AN.tur === eski) AN.tur = ad;
      sinavTurleriYukle(); kaydet(); ciz(); toast('Sınav türünün adı değiştirildi.');
    } },
  ]);
}
function sinavTuruSil(ad) {
  if (!SINAV_TURLERI.includes(ad) || ad === DIGER_TUR) return;
  const sinavlar = S.sinavlar.filter(x => x.tur === ad);
  onayla(`“${ad}” sınav türü silinsin mi?${sinavlar.length ? ` Bu türdeki ${sinavlar.length} sınav silinmez; türleri adlarına göre yeniden belirlenir (uymazsa “${DIGER_TUR}”).` : ''}`, () => {
    S.sinavTurleri = S.sinavTurleri.filter(x => x !== ad);
    sinavTurleriYukle();
    sinavlar.forEach(x => { delete x.turElle; x.tur = sinavTuruTahmin(x.ad, x.sorular.length); });
    if (Array.isArray(S.ayarlar.sinavTurleri)) S.ayarlar.sinavTurleri = S.ayarlar.sinavTurleri.filter(x => x !== ad);
    if (typeof AN !== 'undefined' && AN.tur === ad) AN.tur = null;
    kaydet(); ciz(); toast('Sınav türü silindi.');
  });
}
function kurumSil(key) {
  const k = KURUM[key];
  if (!k) return;
  if (KURUMLAR.length <= 1) { toast('En az bir kurum kalmalı.'); return; }
  const sn = S.siniflar.filter(c => c.kurum === key);
  const ogr = S.ogrenciler.filter(o => sn.some(c => c.id === o.sinifId));
  const sinavlar = S.sinavlar.filter(x => x.kurum === key);
  const mesaj = `“${k.ad}” silinsin mi?` + (sn.length ? ` Bu kurumdaki ${sn.length} sınıf ve ${ogr.length} öğrenci (sınav sonuçları ve ödev planlarıyla) da silinir.` : '')
    + (sinavlar.length ? ` ${sinavlar.length} sınav başka bir kuruma taşınır.` : '');
  onayla(mesaj, () => {
    ogrencileriSil(ogr.map(o => o.id));
    S.siniflar = S.siniflar.filter(c => c.kurum !== key);
    S.kurumlar = S.kurumlar.filter(x => x.key !== key);
    kurumlariYukle();
    sinavlar.forEach(x => { x.kurum = (KURUMLAR.find(y => !x.seviye || y.seviyeler.includes(x.seviye)) || KURUMLAR[0]).key; if (!kurumAl(x.kurum).seviyeler.includes(x.seviye)) x.seviye = ''; });
    if (filtre.kurum === key) filtre.kurum = '';
    kaydet(); ciz(); toast('Kurum silindi.');
  });
}
function seviyeEkle() {
  const inp = $('#yeniSeviye');
  let v = inp.value.trim().replace(/\s+/g, ' ');
  if (/^\d+\.?\s*(sınıf|sinif)?$/i.test(v)) v = String(parseInt(v, 10));   // "4. Sınıf" → 4
  if (!v) { toast('Seviye adını yaz (ör. 4 ya da Hazırlık).'); return; }
  if (v.length > 20) { toast('Seviye adı en fazla 20 harf olabilir.'); return; }
  if (S.seviyeler.some(x => norm(x) === norm(v))) { toast('Bu seviye zaten var.'); return; }
  S.seviyeler.push(v); kurumlariYukle(); kaydet(); inp.value = ''; ciz();
  toast(`“${seviyeAdi(v)}” eklendi. Kullanmak için bir kurumu düzenleyip bu seviyeyi işaretle.`, 4500);
}
function seviyeSil(v) {
  const n = S.siniflar.filter(c => c.seviye === v).length;
  if (n) { toast(`${seviyeAdi(v)} seviyesinde ${n} sınıf var; önce o sınıfları sil ya da taşı.`, 4500); return; }
  const bosKalan = KURUMLAR.filter(k => k.seviyeler.length === 1 && k.seviyeler[0] === v);
  if (bosKalan.length) { toast(`“${bosKalan[0].ad}” kurumunun başka seviyesi yok; önce o kurumu düzenle ya da sil.`, 4500); return; }
  if (S.seviyeler.length <= 1) { toast('En az bir seviye kalmalı.'); return; }
  onayla(`“${seviyeAdi(v)}” seviyesi silinsin mi?`, () => {
    S.seviyeler = S.seviyeler.filter(x => x !== v);
    S.kurumlar.forEach(k => { k.seviyeler = k.seviyeler.filter(x => x !== v); });
    S.sinavlar.forEach(x => { if (x.seviye === v) x.seviye = ''; });
    if (filtre.seviye === v) filtre.seviye = '';
    kurumlariYukle(); kaydet(); ciz(); toast('Seviye silindi.');
  });
}
// ---------------------------------------------------------------------------
// FABRİKA AYARLARI
// Fabrika ayarları programın kodunda KİLİTLİ (değiştirilemez) durur: VARSAYILAN_AYARLAR, VARSAYILAN_KURUMLAR,
// VARSAYILAN_SEVIYELER, VARSAYILAN_DERSLER. Kullanıcının verileri ve ayarları ayrı (tarayıcıda) saklanır;
// program kullanıldıkça fabrika ayarları değişmez. "Fabrika ayarlarına dön": her şey silinir, bunlarla başlanır.
// ---------------------------------------------------------------------------
async function fabrikayaDon() {
  S = bosDurum();            // kilitli fabrika ayarlarının kopyası
  S.sifreSurum = SIFRE_SURUM;
  kurumlariYukle();
  try { localStorage.removeItem(DB_NAME); } catch (e) { /* yok say */ }
  try { await idbIslem('readwrite', st => st.clear()); } catch (e) { /* yok say */ }
  try { const db = await idbAc(); await new Promise(res => { const tx = db.transaction(TABLO, 'readwrite'); tx.objectStore(TABLO).clear(); tx.oncomplete = res; tx.onerror = res; }); } catch (e) { /* yok say */ }
  Object.keys(tabloOzet).forEach(k => delete tabloOzet[k]);
  await kaydetHemen();
  try { sessionStorage.setItem('kt-fabrika', '1'); } catch (e) { /* yok say */ }
  toast('Fabrika ayarlarına dönüldü.');
  setTimeout(() => location.reload(), 600);
}
function fabrikaDialog() {
  onayla('Program fabrika ayarlarına (ilk hâline) dönsün mü? Bütün öğrenciler, kazanımlar, sınavlar, sonuçlar, ödev planları ve ayarların silinir. Önce “Yedek al” yapmanı öneririm.', () => fabrikayaDon());
}
/** Sıfırlamadan sonra açılışta sonucu göster. */
function fabrikaSonrasi() {
  let iz = null;
  try { iz = sessionStorage.getItem('kt-fabrika'); sessionStorage.removeItem('kt-fabrika'); } catch (e) { /* yok say */ }
  if (!iz) return;
  sonucGoster([{ ok: true, baslik: 'Fabrika ayarlarına dönüldü',
    detay: 'Program ilk hâliyle, fabrika ayarlarıyla başladı.' }]);
}
function cizAyar() {
  temaUygula();
  const mAyar = $('#modulAyarlari'); if (mAyar) { mAyar.innerHTML = ''; Moduller.cagir('ayarCiz', mAyar); mAyar.hidden = !mAyar.innerHTML.trim(); }
  const gk = $('#ayarGorevKutusu');
  if (gk) gk.innerHTML = gorevKutusuHtml(['eksik', 'orta', 'iyi', 'kazanim'], gorevAyar(), 'ag');
  kurumAyarCiz();
  $('#dersListesi').value = S.dersler.join(', ');
  $('#aEsikEksik').value = S.ayarlar.esikEksik;
  $('#aEsikIyi').value = S.ayarlar.esikIyi;
  $('#aSoruEksik').value = S.ayarlar.soruEksik;
  $('#aSoruOrta').value = S.ayarlar.soruOrta;
  $('#aSoruKazanim').value = S.ayarlar.soruKazanim;
  $('#aTekrarOran').value = S.ayarlar.tekrarOran;
  $('#aTekrarEnAz').value = S.ayarlar.tekrarEnAz;
  $('#aGenelKonuBasi').value = S.ayarlar.genelKonuBasi;
  $('#aGenelEnAz').value = S.ayarlar.genelEnAz;
  const ao = $('#ayarOrnek'); if (ao) ao.innerHTML = ornekKutuHtml();
  const gy = $('#aGrafikYenile'); if (gy) gy.value = String(GRAFIK.araligi());
  anAyarCiz();
  yeniModulAyarCiz();
}
function tumExcel() {
  const wb = XLSX.utils.book_new();
  const ekle = (ad, veri) => XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(veri.length ? veri : [{}]), ad);
  ekle('Öğrenciler', S.ogrenciler.map(o => { const s = sinifBul(o.sinifId); return { 'Öğrenci No': o.no, 'Ad': o.ad, 'Soyad': o.soyad, 'Kurum': KURUM[s?.kurum]?.ad || '', 'Sınıf': s?.seviye || '', 'Şube': s?.sube || '' }; }));
  ekle('Kazanımlar', S.kazanimlar.map(k => ({ 'Kod': k.kod, 'Ders': k.ders, 'Sınıf': k.seviye, 'Ünite': k.unite, 'Konu': k.konu, 'Kazanım': k.metin, 'Etüt konusu': kazanimKonusu(k)?.ad || '' })));
  ekle('Konular', (S.konular || []).map(t => ({ 'Ders': t.ders, 'Sınıf': t.seviye, 'Ünite': t.unite, 'Konu': t.ad })));
  ekle('Sınav Soruları', S.sinavlar.flatMap(s => s.sorular.map(q => ({ 'Sınav': s.ad, 'Tarih': s.tarih, 'Soru No': q.no, 'Ders': q.ders, 'Kazanım Kodu': kazanimBul(q.kazanimId)?.kod || '', 'Kazanım': kazanimBul(q.kazanimId)?.metin || '', 'Cevap': q.cevap }))));
  ekle('Yanlış-Boş', S.sinavlar.flatMap(s => Object.entries(S.sonuclar[s.id] || {}).flatMap(([oid, r]) => {
    const o = ogrenciBul(oid);
    return Object.entries(r).filter(([, d]) => d !== 'X').map(([no, d]) => { const q = s.sorular.find(x => String(x.no) === no); const k = kazanimBul(q?.kazanimId); return { 'Sınav': s.ad, 'Öğrenci No': o?.no, 'Öğrenci': o ? adSoyad(o) : '', 'Soru': no, 'Durum': d === 'Y' ? 'Yanlış' : 'Boş', 'Ders': q?.ders || '', 'Kazanım Kodu': k?.kod || '', 'Kazanım': k?.metin || '' }; });
  })));
  excelIndir(wb, `Kazanim_Takip_${bugun()}.xlsx`);
}

// ---------------------------------------------------------------------------
// Olaylar
// ---------------------------------------------------------------------------
function olaylar() {
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (b) sekmeAc(b.dataset.tab); });

  // Öğrenciler
  $('#ogrFolder').addEventListener('change', e => { ogrenciIceAktar(e.target.files, true); e.target.value = ''; });
  $('#ogrFiles').addEventListener('change', e => { ogrenciIceAktar(e.target.files, false); e.target.value = ''; });
  $('#btnYeniSinif').onclick = () => sinifDialog(null);
  $('#btnYeniGrup')?.addEventListener('click', () => grupDialog(null));
  $('#btnGrupYap')?.addEventListener('click', () => grupDialog(null));
  $('#btnYeniOgrenci').onclick = () => ogrenciDialog(null);
  $('#fKurum').onchange = e => { filtre.kurum = e.target.value; filtre.sinif = ''; cizOgrenci(); };
  $('#fSeviye').onchange = e => { filtre.seviye = e.target.value; filtre.sinif = ''; cizOgrenci(); };
  $('#fSinif').onchange = e => { filtre.sinif = e.target.value; cizOgrenci(); };
  $('#fAra').oninput = e => { filtre.ara = e.target.value; cizOgrenci(); $('#fAra').focus(); };
  $('#tab-ogrenci').addEventListener('click', e => {
    const duz = e.target.closest('[data-sinif-duz]');
    if (duz) { e.stopPropagation(); sinifDialog(sinifBul(duz.dataset.sinifDuz)); return; }
    const gduz = e.target.closest('[data-grup-duz]');
    if (gduz) { e.stopPropagation(); grupDialog(grupBul(gduz.dataset.grupDuz)); return; }
    const gr = e.target.closest('[data-grup]');
    if (gr) { const t = 'g:' + gr.dataset.grup; filtre.sinif = filtre.sinif === t ? '' : t; cizOgrenci(); return; }
    const sn = e.target.closest('[data-sinif]');
    if (sn) { filtre.sinif = filtre.sinif === sn.dataset.sinif ? '' : sn.dataset.sinif; cizOgrenci(); return; }
    const od = e.target.closest('[data-ogr-duz]');
    if (od) { ogrenciDialog(ogrenciBul(od.dataset.ogrDuz)); }
  });
  document.addEventListener('click', e => {
    const an = e.target.closest('[data-ogr-analiz]');
    if (!an) return;
    e.preventDefault();
    const o = ogrenciBul(an.dataset.ogrAnaliz);
    filtre.anSinif = o.sinifId; filtre.anOgrenci = o.id;
    const sinavId = aktifSekme === 'sonuc' ? filtre.snSinav : aktifSekme === 'sinifanaliz' ? filtre.saSinav : '';
    const saIdler = aktifSekme === 'sinifanaliz' ? sinifAnalizSinavlari().map(s => s.id) : aktifSekme === 'etut' ? etutSinavlari().map(s => s.id) : aktifSekme === 'kazanim' ? sinifAnalizSinavlari(filtre.kbSinav, filtre.kbSinif).map(s => s.id) : null;
    const secim = aktifSekme === 'etut' ? etutF().sinav : aktifSekme === 'kazanim' ? filtre.kbSinav : filtre.saSinav;
    if (saIdler) Object.assign(analizSecim, { ogrId: o.id, sinavlar: new Set(saIdler.filter(id => S.sonuclar[id]?.[o.id])), kazanimlar: null, konular: null, elle: !/^son:/.test(secim) });
    else if (sinavId) Object.assign(analizSecim, { ogrId: o.id, sinavlar: new Set([sinavId]), kazanimlar: null, konular: null, elle: true });
    sekmeAc('analiz');
  });

  // Dosya seçimi: destekleyen tarayıcılarda dosya yolu hatırlanır
  const seciciBagla = (inputId, klasor, fn) => {
    $(inputId).addEventListener('click', e => {
      const destek = klasor ? klasorTaniticiDestek() : taniticiDestek();
      if (!destek || seciciBagla.kapali) return; // tarayıcının kendi penceresi açılır
      e.preventDefault();
      (klasor ? klasorSecTanitici() : dosyaSecTanitici(true)).then(g => fn(g)).catch(err => {
        if (err && err.name === 'AbortError') return;
        console.warn(err);
        seciciBagla.kapali = true;
        toast('Bu tarayıcıda dosya yolu hatırlanamıyor. Lütfen düğmeye tekrar basın.', 4000);
      });
    });
  };
  seciciBagla('#ogrFiles', false, g => ogrenciIceAktar(g, false));
  seciciBagla('#ogrFolder', true, g => ogrenciIceAktar(g, true));
  seciciBagla('#kzFiles', false, g => kazanimIceAktar(g, false));
  seciciBagla('#panelOgrFiles', false, g => ogrenciIceAktar(g, false));
  seciciBagla('#panelKzFiles', false, g => kazanimIceAktar(g, false));
  seciciBagla('#kzFolder', true, g => kazanimIceAktar(g, true));
  document.addEventListener('click', e => {
    const orn = e.target.closest('[data-ornek]');
    if (orn) { ornekExcelIndir(orn.dataset.ornek); return; }
    const g = e.target.closest('[data-kaynak-guncelle]');
    if (g) { tekIslem(kaynakGuncelle)(g.dataset.kaynakGuncelle); return; }
    const sl = e.target.closest('[data-kaynak-sil]');
    if (sl) { kaynakSilDialog(sl.dataset.kaynakSil); return; }
    const t = e.target.closest('[data-kaynak-tumu]');
    if (t) tumunuGuncelle(t.dataset.kaynakTumu);
  });

  // Sürükle-bırak ile Excel aktarma
  const birak = (bolum, fn) => {
    const el = $(bolum);
    let sayac = 0;
    el.addEventListener('dragenter', e => { if (e.dataTransfer?.types?.includes('Files')) { e.preventDefault(); sayac++; el.classList.add('surukle'); } });
    el.addEventListener('dragover', e => { if (e.dataTransfer?.types?.includes('Files')) e.preventDefault(); });
    el.addEventListener('dragleave', () => { if (--sayac <= 0) { sayac = 0; el.classList.remove('surukle'); } });
    el.addEventListener('drop', e => {
      if (!e.dataTransfer?.files?.length) return;
      e.preventDefault(); sayac = 0; el.classList.remove('surukle');
      fn(e.dataTransfer.files);
    });
  };
  birak('#tab-ogrenci', f => ogrenciIceAktar(f, false));
  birak('#tab-kazanim', f => kazanimIceAktar(f, false));
  birak('#tab-sonuc', f => sonucIceAktar(f));
  birak('#tab-sinav', f => { if ([...f].some(x => PDF_UZANTI.test(x.name))) { k12SinavDosyasiYukle([...f]); return; } const s = sinavBul(filtre.seciliSinav); if (s) anahtarIceAktar(s, f[0]); else toast('Önce soldan bir sınav seçin.'); });
  // Telefonlarda klasör seçme desteklenmez; o durumda klasör düğmesini gizle
  const klasorDestek = 'webkitdirectory' in document.createElement('input') && !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (!klasorDestek) ['#ogrFolder', '#kzFolder'].forEach(id => { $(id).closest('label').hidden = true; });

  // Kazanımlar
  $('#kzFolder').addEventListener('change', e => { kazanimIceAktar(e.target.files, true); e.target.value = ''; });
  $('#kzFiles').addEventListener('change', e => { kazanimIceAktar(e.target.files, false); e.target.value = ''; });
  $('#panelOgrFiles').addEventListener('change', e => { ogrenciIceAktar(e.target.files, false); e.target.value = ''; });
  $('#panelKzFiles').addEventListener('change', e => { kazanimIceAktar(e.target.files, false); e.target.value = ''; });
  $('#tab-panel').addEventListener('click', e => { const g = e.target.closest('[data-git]'); if (g) sekmeAc(g.dataset.git); });
  $('#btnYeniKazanim').onclick = () => kazanimDialog(null);
  $('#btnKzSil').onclick = () => onayla('Tüm kazanımlar silinsin mi? Sınavlardaki kazanım eşleştirmeleri de boşalır.', () => {
    S.kazanimlar = []; S.sinavlar.forEach(s => s.sorular.forEach(q => { q.kazanimId = ''; })); kaydet(); ciz();
  });
  $('#kzDers').onchange = e => { filtre.kzDers = e.target.value; cizKazanim(); };
  $('#kzSeviye').onchange = e => { filtre.kzSeviye = e.target.value; cizKazanim(); };
  $('#kzAra').oninput = e => { filtre.kzAra = e.target.value; cizKazanim(); };
  $('#kzTablo').addEventListener('click', e => { const b = e.target.closest('[data-kz-duz]'); if (b) kazanimDialog(kazanimBul(b.dataset.kzDuz)); });

  // Sınavlar
  $('#btnYeniSinav').onclick = yeniSinav;
  $('#sinavListe').addEventListener('click', e => {
    const x = e.target.closest('[data-sinav-sil]');
    if (x) { const s = sinavBul(x.dataset.sinavSil); if (s) onayla(`“${s.ad}” ve girilmiş tüm sonuçları silinsin mi?`, () => sinavlariSil([s.id])); return; }
    if (e.target.closest('#btnSinavTopluSil')) {
      const ids = [...sinavSecim].filter(id => sinavBul(id));
      if (ids.length) onayla(`Seçilen ${ids.length} sınav ve girilmiş tüm sonuçları silinsin mi?`, () => sinavlariSil(ids));
      return;
    }
    if (e.target.closest('.toplu-tik, .sinav-tik')) return;   // tikler change ile işlenir
    const b = e.target.closest('[data-sinav]'); if (b) { filtre.seciliSinav = b.dataset.sinav; cizSinav(); }
  });
  $('#sinavListe').addEventListener('change', e => {
    if (e.target.id === 'sinavHepsi') { const liste = S.sinavlar.filter(turUygun); liste.forEach(s => e.target.checked ? sinavSecim.add(s.id) : sinavSecim.delete(s.id)); cizSinav(); return; }
    const t = e.target.dataset.sinavTik;
    if (t) { e.target.checked ? sinavSecim.add(t) : sinavSecim.delete(t); cizSinav(); }
  });
  // Kazanım kutusuna tanımlı bir kazanımın kodu yazılıp BOŞLUK bırakılınca kazanım kendiliğinden tanımlanır
  $('#sinavDetay').addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.f !== 'kazanim' || !/\s$/.test(t.value)) return;
    const s = sinavBul(filtre.seciliSinav), q = s?.sorular[+t.dataset.q];
    const v = t.value.trim();
    if (!q || !v || /\s/.test(v)) return;              // yalnızca tek parça kod
    const ayni = S.kazanimlar.filter(x => !!x.ornek === !!s.ornek);
    const k = [ayni, S.kazanimlar].map(h => h.find(x => kazanimKodu(x) && norm(kazanimKodu(x)) === norm(v))).find(Boolean);
    if (k) { soruyaKazanimBagla(s, q, k, t); kaydet(); }
  });
  $('#sinavDetay').addEventListener('change', e => {
    const s = sinavBul(filtre.seciliSinav);
    if (!s) return;
    const t = e.target;
    if (t.id === 'sTur') { s.tur = t.value; s.turElle = true; }
    else if (t.id === 'sYayin') { if (t.value) s.yayin = t.value; else delete s.yayin; }
    else if (t.id === 'sAd') { s.ad = t.value.trim() || 'Sınav'; if (!s.turElle) s.tur = sinavTuruTahmin(s.ad, s.sorular.length); if (k12SinavlaraBagla()) toast('Sınavın adı K12 kazanım listesiyle aynı: sorular kazanımlara bağlandı.', 4000); }
    else if (t.id === 'sTarih') s.tarih = t.value;
    else if (t.id === 'sKurum') { s.kurum = t.value; if (!kurumAl(s.kurum).seviyeler.includes(s.seviye)) s.seviye = ''; }
    else if (t.id === 'sSeviye') s.seviye = t.value;
    else if (t.id === 'anahtarDosya') { const f = t.files[0]; t.value = ''; if (f) anahtarIceAktar(s, f); return; }
    else if (t.dataset.q !== undefined) {
      const q = s.sorular[+t.dataset.q];
      const f = t.dataset.f;
      if (f === 'kazanim') {
        const v = t.value.trim();
        if (!v) { q.kazanimId = ''; delete q.kazanimKod; }
        else {
          const k = sinavKazanimlari(s).find(k => kazanimEtiket(k) === v) || kazanimBulKodVeyaMetin(v, q.ders, s.ornek);
          if (k) soruyaKazanimBagla(s, q, k, t);
          else { toast(`“${v}” kodlu kazanım tanımlı değil. Önce Kazanımlar sekmesinden kazanım listesini yükleyin.`, 4000); t.value = q.kazanimId ? kazanimEtiket(kazanimBul(q.kazanimId)) : ''; }
        }
      } else if (f === 'no') {
        const eski = String(q.no), yeni = t.value.trim();
        if (yeni && eski !== yeni) {
          if (s.sorular.some(x => x !== q && String(x.no) === yeni)) { toast('Bu numarada soru zaten var.'); t.value = eski; return; }
          q.no = yeni;
          Object.values(S.sonuclar[s.id] || {}).forEach(r => { if (r[eski]) { r[yeni] = r[eski]; delete r[eski]; } });
        }
      } else if (f === 'cevap') q.cevap = trUpper(t.value.trim());
      else q[f] = t.value.trim();
      kaydet();
      if (f === 'kazanim') { const atanmamis = s.sorular.filter(x => !x.kazanimId).length; if (!atanmamis) cizSinav(); }
      return;
    }
    kaydet(); cizSinav();
  });
  $('#sinavDetay').addEventListener('click', e => {
    const s = sinavBul(filtre.seciliSinav);
    if (!s) return;
    if (e.target.id === 'btnSoruEkle') {
      const son = s.sorular[s.sorular.length - 1];
      s.sorular.push({ no: String((parseInt(son?.no, 10) || 0) + 1), ders: son?.ders || '', kazanimId: '', cevap: '' });
      kaydet(); cizSinav();
    } else if (e.target.id === 'btnTopluSoru') topluSoruDialog(s);
    else if (e.target.id === 'btnTopluKonu') topluKonuDialog(s);
    else if (e.target.id === 'btnSinavSil') onayla(`“${s.ad}” ve girilmiş tüm sonuçları silinsin mi?`, () => sinavlariSil([s.id]));
    else if (e.target.dataset.qSil !== undefined) {
      const q = s.sorular[+e.target.dataset.qSil];
      s.sorular.splice(+e.target.dataset.qSil, 1);
      Object.values(S.sonuclar[s.id] || {}).forEach(r => delete r[q.no]);
      kaydet(); cizSinav();
    }
  });

  // Sonuç girişi
  $('#snSinav').onchange = e => { filtre.snSinav = e.target.value; cizSonuc(); };
  $('#snSinif').onchange = e => { filtre.snSinif = e.target.value; cizSonuc(); };
  $('#snFiles').addEventListener('change', e => {
    const f = [...e.target.files]; e.target.value = '';
    if (f.some(x => PDF_UZANTI.test(x.name))) k12SinavDosyasiYukle(f);   // K12 sınav karnesi
    else sonucIceAktar(f);
  });
  $$('[data-k12-sinav]').forEach(inp => inp.addEventListener('change', e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) k12SinavDosyasiYukle(f); }));
  $('#sonucAlan').addEventListener('change', e => { if (e.target.dataset.hizli) hizliGiris(e.target); });
  $('#sonucAlan').addEventListener('click', e => {
    const q = e.target.closest('[data-qno]');
    if (q) { soruDurumDegistir(q.closest('[data-ogr]').dataset.ogr, q.dataset.qno, q); return; }
    const sil = e.target.closest('[data-sonuc-sil]');
    if (sil) {
      const s = sinavBul(filtre.snSinav);
      if (S.sonuclar[s.id]) delete S.sonuclar[s.id][sil.dataset.sonucSil];
      kaydet(); cizSonuc();
    }
  });

  konuBasariOlaylari();

  // Analiz
  $('#anSinif').onchange = e => { filtre.anSinif = e.target.value; filtre.anOgrenci = ''; cizAnaliz(); };
  $('#anOgrenci').onchange = e => { filtre.anOgrenci = e.target.value; cizAnaliz(); };
  $('#oaDers').onchange = e => { filtre.oaDers = e.target.value; analizSecim.kazanimlar = null; analizSecim.konular = null; const y = window.scrollY; cizAnaliz(); window.scrollTo(0, y); };
  islenmeSegBagla('an', () => { analizSecim.konular = null; cizAnaliz(); });
  $('#anSinavSayi').onchange = e => {
    const v = e.target.value, y = window.scrollY;
    // "Elle seçtiğim sınavlar": işaretli sınavlar aynen kalır, istenenler listeden işaretlenir
    if (v === 'elle') analizSecim.elle = true;
    else if (v.startsWith('s:')) Object.assign(analizSecim, { sinavlar: new Set([v.slice(2)]), kazanimlar: null, konular: null, elle: true });
    else { S.ayarlar.analizSinavSayisi = parseInt(v, 10); kaydet(); Object.assign(analizSecim, { sinavlar: null, kazanimlar: null, konular: null, elle: false }); }
    cizAnaliz(); window.scrollTo(0, y);
  };
  $('#analizAlan').addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.anSinav) {
      t.checked ? analizSecim.sinavlar.add(t.dataset.anSinav) : analizSecim.sinavlar.delete(t.dataset.anSinav);
      analizSecim.kazanimlar = null; analizSecim.konular = null; analizSecim.elle = true; cizAnaliz();
    } else if (t.dataset.anDers) {
      anDersAyarla(t.closest('.an-ders'), t.checked);
    } else if (t.dataset.anKonu) {
      t.checked ? analizSecim.konular.add(t.dataset.anKonu) : analizSecim.konular.delete(t.dataset.anKonu); anDersTikleri();
    } else if (t.dataset.anKz) {
      t.checked ? analizSecim.kazanimlar.add(t.dataset.anKz) : analizSecim.kazanimlar.delete(t.dataset.anKz); anDersTikleri();
    }
  });
  $('#analizAlan').addEventListener('click', e => {
    const o = ogrenciBul(filtre.anOgrenci);
    const hb = e.target.closest('[data-an-hepsi]'), db = e.target.closest('[data-an-ders-btn]');
    if (db) anDersAyarla(db.closest('.an-ders'), db.dataset.anDersBtn === '1');
    else if (hb) {
      const hep = hb.dataset.deger === '1', g = hb.dataset.anHepsi;
      const idler = sec => [...$('#analizAlan').querySelectorAll(sec)].map(x => x.dataset[sec === '[data-an-sinav]' ? 'anSinav' : sec === '[data-an-konu]' ? 'anKonu' : 'anKz']);
      if (g === 'sinav') { analizSecim.sinavlar = new Set(hep ? idler('[data-an-sinav]') : []); analizSecim.kazanimlar = null; analizSecim.konular = null; analizSecim.elle = true; }
      else if (g === 'konu') analizSecim.konular = new Set(hep ? idler('[data-an-konu]') : []);
      else analizSecim.kazanimlar = new Set(hep ? idler('[data-an-kz]') : []);
      const y = window.scrollY; cizAnaliz(); window.scrollTo(0, y);
    }
    else if (e.target.id === 'btnPlanHazirla') kazanimPlanDialog(o);
    else if (e.target.id === 'btnKonuPlan') konuPlanDialog(o);
    else if (e.target.id === 'btnOneriExcel') oneriExcel(o);
    else if (e.target.id === 'btnOneriYazdir') oneriYazdir(o);
    else if (e.target.id === 'btnKzListeYazdir') kazanimListesiYazdir(o);
    else { const p = e.target.closest('[data-plan]'); if (p) planGoster(p.dataset.plan); }
  });
  $('#dlgIcerik').addEventListener('change', e => {
    const g = e.target.dataset.gorev;
    if (!g) return;
    for (const p of S.planlar) { const x = p.gorevler.find(y => y.id === g); if (x) { x.tamam = e.target.checked; kaydet(); break; } }
  });
  $('#dlg').addEventListener('close', () => { if (aktifSekme === 'analiz') cizAnaliz(); });

  // Örnek veri butonu (Ayarlar → Genel)
  const ornekTik = e => {
    if (e.target.id === 'btnOrnekYukle') ornekVeriYukle();
    else if (e.target.id === 'btnOrnekSil') onayla('Örnek veriler kaldırılsın mı? Senin yüklediğin veriler silinmez.', () => ornekVeriSil());
  };
  $('#ayarOrnek')?.addEventListener('click', ornekTik);
  $('#panelOrnek')?.addEventListener('click', ornekTik);

  // Ayarlar
  $('#btnYedekAl').onclick = () => { const { cihaz, ...yedek } = S; const t = new Date(), z = n => String(n).padStart(2, '0'); const damga = `${bugun()}_${z(t.getHours())}-${z(t.getMinutes())}`; indir(new Blob([JSON.stringify(yedek)], { type: 'application/json' }), `kazanim_takip_yedek_${damga}.json`); };   // yedekte cihaz güvenliği yok; ad: tarih_saat
  $('#yedekDosya').addEventListener('change', async e => {
    if (islemSuruyor) { toast('Önceki işlem bitmeden yenisi başlatılamaz, birkaç saniye bekle ', 3000); e.target.value = ''; return; }
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const v = JSON.parse(await f.text());
      const sorun = yedekDenetle(v);
      if (sorun) { toast(`Yedek yüklenmedi: ${sorun} Mevcut verilerinize dokunulmadı.`, 5000); return; }
      // Yedeklerde cihaz güvenliği yok: her yedek her cihazda yüklenebilir. Yabancı yedekteki
      // cihaz kaydı (varsa) içeri alınmaz; bu cihazın kaydı korunur ki yanlışlıkla veri silinmesin.
      onayla('Mevcut tüm veriler yedektekiyle değiştirilsin mi?', () => { const onceki = S; try { const sifre = S.sifre, cihaz = S.cihaz; S = { ...bosDurum(), ...v }; delete S.cihaz; if (cihaz) S.cihaz = cihaz; if (sifre) S.sifre = sifre; else delete S.sifre; S.sifreSurum = SIFRE_SURUM; S.ayarlar = { ...VARSAYILAN_AYARLAR, ...(v.ayarlar || {}) }; kurumlariYukle(); const ayr = sinavlariDuzene(); ciz(); kaydet(); toast(`Yedek geri yüklendi.${ayr.length ? ` TYT ve AYT birlikte kayıtlı ${ayr.length} sınav düzenlendi.` : ''}`, 5000); } catch (err) { S = onceki; ciz(); toast('Yedek yüklenmedi: içindeki bilgiler programla uyumsuz. Mevcut verilerinize dokunulmadı.', 5000); } });
    } catch (err) { toast('Yedek dosyası okunamadı.'); }
  });
  $('#btnTumExcel').onclick = tumExcel;
  $('#btnAyarKaydet').onclick = () => {
    // Boş ya da sınır dışı yazılan sayı, kutunun en küçük / en büyük değerine çekilir
    const sayi = (id, v) => { const el = $(id), n = parseInt(el.value, 10); if (!Number.isFinite(n)) return v; return Math.min(+el.max, Math.max(+el.min, n)); };
    const V = VARSAYILAN_AYARLAR;
    const a = {
      esikEksik: sayi('#aEsikEksik', V.esikEksik), esikIyi: sayi('#aEsikIyi', V.esikIyi),
      soruEksik: sayi('#aSoruEksik', V.soruEksik), soruOrta: sayi('#aSoruOrta', V.soruOrta), soruKazanim: sayi('#aSoruKazanim', V.soruKazanim),
      tekrarOran: sayi('#aTekrarOran', V.tekrarOran), tekrarEnAz: sayi('#aTekrarEnAz', V.tekrarEnAz),
      genelKonuBasi: sayi('#aGenelKonuBasi', V.genelKonuBasi), genelEnAz: sayi('#aGenelEnAz', V.genelEnAz),
    };
    if (a.esikEksik >= a.esikIyi) { toast('“Eksik” sınırı “İyi” sınırından küçük olmalı.'); return; }
    S.ayarlar = { ...S.ayarlar, ...a }; kaydet(); cizAyar(); toast('Ayarlar kaydedildi.');
  };
  // Sınıf konu analizi
  $('#saSinav').onchange = e => {
    filtre.saSinav = e.target.value;
    const m = /^son:(\d+)$/.exec(filtre.saSinav);
    if (m) { S.ayarlar.analizSinavSayisi = +m[1]; kaydet(); }   // öğrenci analiziyle aynı seçim
    cizSinifAnaliz();
  };
  $('#saSinif').onchange = e => { filtre.saSinif = e.target.value; cizSinifAnaliz(); };
  $('#saDers').onchange = e => { filtre.saDers = e.target.value; cizSinifAnaliz(); };
  islenmeSegBagla('sa', cizSinifAnaliz);
  $('#btnDersKaydet').onclick = () => {
    S.dersler = [...new Set($('#dersListesi').value.split(',').map(x => x.trim()).filter(Boolean))];
    kaydet(); toast('Ders listesi kaydedildi.');
  };
  $('#btnKurumEkle').onclick = () => kurumDialog(null);
  $('#btnKurumTuruEkle').onclick = kurumTuruEkle;
  $('#btnSinavTuruEkle').onclick = sinavTuruEkle;
  $('#btnYayinEkle').onclick = yayinEkle;
  $('#yeniYayin').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); yayinEkle(); } });
  $('#yeniSinavTuru').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); sinavTuruEkle(); } });
  $('#yeniKurumTuru').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); kurumTuruEkle(); } });
  $('#btnSeviyeEkle').onclick = seviyeEkle;
  $('#yeniSeviye').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); seviyeEkle(); } });
  document.addEventListener('click', e => {
    const d = e.target.closest('[data-kurum-duz]'); if (d) { kurumDialog(KURUM[d.dataset.kurumDuz]); return; }
    const sl = e.target.closest('[data-kurum-sil]'); if (sl) { kurumSil(sl.dataset.kurumSil); return; }
    const td = e.target.closest('[data-tur-duz]'); if (td) { kurumTuruDuzenle(td.dataset.turDuz); return; }
    const tsis = e.target.closest('[data-tur-sistem] [data-sistem]');
    if (tsis) { kurumSistemiAyarla(tsis.closest('[data-tur-sistem]').dataset.turSistem, tsis.dataset.sistem); return; }
    const ts = e.target.closest('[data-tur-sil]'); if (ts) { kurumTuruSil(ts.dataset.turSil); return; }
    const sd = e.target.closest('[data-stur-duz]'); if (sd) { sinavTuruDuzenle(sd.dataset.sturDuz); return; }
    const ss = e.target.closest('[data-stur-sil]'); if (ss) { sinavTuruSil(ss.dataset.sturSil); return; }
    const yd = e.target.closest('[data-yayin-duz]'); if (yd) { yayinDuzenle(yd.dataset.yayinDuz); return; }
    const ys = e.target.closest('[data-yayin-sil]'); if (ys) { yayinSil(ys.dataset.yayinSil); return; }
    const sv = e.target.closest('[data-seviye-sil]'); if (sv) { seviyeSil(sv.dataset.seviyeSil); return; }
    if (e.target.closest('[data-kurum-duzenle]')) { modulAc('ayar'); setTimeout(() => $('#kurumKart').scrollIntoView({ block: 'start', behavior: azHareket() ? 'auto' : 'smooth' }), 50); }
  });
  $('#btnFabrika').onclick = fabrikaDialog;
  $('#btnHepsiniSil').onclick = () => onayla('TÜM veriler (öğrenciler, kazanımlar, sınavlar, sonuçlar, planlar) silinsin mi? Önce yedek almanız önerilir.', () => {
    const sifre = S.sifre, cihaz = S.cihaz; S = bosDurum(); if (sifre) S.sifre = sifre; if (cihaz) S.cihaz = cihaz; S.sifreSurum = SIFRE_SURUM; kurumlariYukle(); kaydet(); ciz(); toast('Tüm veriler silindi.');
  });
}
