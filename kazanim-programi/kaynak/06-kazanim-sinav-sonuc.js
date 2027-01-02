/* Kritik Kazanım Takip · Kazanımlar, sınavlar ve sonuç girişi
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// KAZANIMLAR
// ---------------------------------------------------------------------------
function cizKazanim() {
  cizKonuBasari(); if (kzGorunum() === 'basari') return;   // "Öğrenci başarısı" görünümü: 24-konu-basari.js
  const dersler = [...new Set(S.kazanimlar.map(k => k.ders))].sort(cmpTr);
  $('#kzDers').innerHTML = opt('', 'Tüm dersler') + dersler.map(d => opt(d, d, filtre.kzDers === d)).join('');
  const seviyeler = [...new Set(S.kazanimlar.map(k => k.seviye).filter(Boolean))].sort(cmpTr);
  $('#kzSeviye').innerHTML = opt('', 'Tüm seviyeler') + seviyeler.map(s => opt(s, seviyeAdi(s), filtre.kzSeviye === s)).join('');
  const ara = norm(filtre.kzAra);
  const liste = S.kazanimlar.filter(k => (!filtre.kzDers || k.ders === filtre.kzDers) && (!filtre.kzSeviye || k.seviye === filtre.kzSeviye)
    && (!ara || norm(k.kod + k.metin + k.konu + k.unite).includes(ara)))
;
  siraUygula('kazanim', liste);
  siralaYerlestir('kazanim', $('#kzTablo').closest('.tablewrap'));
  $('#kzKaynaklar').innerHTML = kaynakListesiHtml('kazanim');
  $('#kzSayi').textContent = `${liste.length} kazanım${liste.length > 400 ? ' (ilk 400 gösteriliyor)' : ''}`;
  $('#kzTablo').innerHTML = `<tr><th>Kod</th><th>Ders</th><th>Sınıf</th><th>Ünite / Konu</th><th>Kazanım</th><th></th></tr>` +
    liste.slice(0, 400).map(k => `<tr><td style="white-space:nowrap">${esc(k.kod)}</td><td>${esc(k.ders)}</td><td>${esc(k.seviye)}</td>
      <td class="small">${esc(k.unite)}${k.konu ? '<br><span class="muted">' + esc(k.konu) + '</span>' : ''}</td>
      <td>${esc(k.metin)}</td><td><button class="btn small" data-kz-duz="${k.id}">Düzenle</button></td></tr>`).join('') +
    (!liste.length ? `<tr><td colspan="6" class="muted">Kazanım yok. K12'den aldığınız kazanım Excel'lerini içe aktarın.</td></tr>` : '');
}
function kazanimDialog(kz) {
  const k = kz || { kod: '', ders: filtre.kzDers || '', seviye: filtre.kzSeviye || '', unite: '', konu: '', metin: '' };
  dialogAc(kz ? 'Kazanımı düzenle' : 'Yeni kazanım', `<datalist id="dersDL2">${S.dersler.map(d => opt(d, d)).join('')}</datalist>
    <div class="form-grid">
      <label>Kod<input id="kKod" value="${esc(k.kod)}"></label>
      <label>Ders<input id="kDers" value="${esc(k.ders)}" list="dersDL2"></label>
      <label>Sınıf seviyesi<input id="kSeviye" value="${esc(k.seviye)}" placeholder="ör. 9"></label>
      <label>Ünite / Tema<input id="kUnite" value="${esc(k.unite)}"></label>
      <label>Konu<input id="kKonu" value="${esc(k.konu)}"></label>
    </div>
    <label class="muted small">Kazanım metni<textarea id="kMetin" rows="3">${esc(k.metin)}</textarea></label>`, [
    ...(kz ? [{ ad: 'Sil', danger: true, tikla: () => { S.kazanimlar = S.kazanimlar.filter(x => x.id !== kz.id); kaydet(); ciz(); } }] : []),
    { ad: 'Vazgeç' },
    {
      ad: 'Kaydet', primary: true, tikla: () => {
        const v = { kod: $('#kKod').value.trim(), ders: $('#kDers').value.trim(), seviye: seviyeCoz($('#kSeviye').value), unite: $('#kUnite').value.trim(), konu: $('#kKonu').value.trim(), metin: $('#kMetin').value.trim() };
        if (!v.metin) { toast('Kazanım metni boş olamaz.'); return false; }
        if (kz) Object.assign(kz, v); else S.kazanimlar.push({ id: uid(), ...v });
        if (v.ders && !S.dersler.some(d => norm(d) === norm(v.ders))) S.dersler.push(v.ders);
        kaydet(); ciz();
      },
    },
  ]);
}

// ---------------------------------------------------------------------------
// SINAVLAR
// ---------------------------------------------------------------------------
/** Sınav listesinde toplu silme için seçilenler */
const sinavSecim = new Set();
/** Sınavları ve girilmiş sonuçlarını siler. */
function sinavlariSil(ids) {
  const set = new Set(ids);
  S.sinavlar = S.sinavlar.filter(x => !set.has(x.id));
  ids.forEach(id => { delete S.sonuclar[id]; sinavSecim.delete(id); });
  if (set.has(filtre.seciliSinav)) filtre.seciliSinav = null;
  if (set.has(filtre.snSinav)) filtre.snSinav = null;
  kaydet(); ciz();
}
function cizSinav() {
  const liste = siraUygula('sinav', S.sinavlar.filter(turUygun));
  siralaYerlestir('sinav', '#sinavListe');
  sinavSecim.forEach(id => { if (!sinavBul(id)) sinavSecim.delete(id); });
  const secSay = liste.filter(s => sinavSecim.has(s.id)).length;
  const kaydirma = $('#sinavListe .sinav-kaydir')?.scrollTop || 0;   // liste yenilenince yeri kaybolmasın
  $('#sinavListe').innerHTML = (liste.length ? `<div class="toplu-sil">
      <label class="toplu-tik"><input type="checkbox" id="sinavHepsi" ${secSay && secSay === liste.length ? 'checked' : ''} aria-label="Hepsini seç"> Hepsini seç</label>
      <button type="button" class="btn small danger" id="btnSinavTopluSil" ${secSay ? '' : 'disabled'}>Seçilenleri sil${secSay ? ` (${secSay})` : ''}</button></div>` : '')
    + (liste.length ? '<div class="sinav-kaydir" tabindex="0" aria-label="Sınav listesi">' : '') + liste.map(s => `<div class="list-item sinav-satir ${filtre.seciliSinav === s.id ? 'sel' : ''}" data-sinav="${s.id}">
      <input type="checkbox" class="sinav-tik" data-sinav-tik="${s.id}" ${sinavSecim.has(s.id) ? 'checked' : ''} aria-label="${esc(s.ad)} seç">
      <span class="sinav-bilgi"><b>${esc(s.ad)}</b><br><span class="small muted">${tarihTr(s.tarih)} · ${esc(KURUM[s.kurum]?.ad || '')} ${s.seviye ? '· ' + esc(s.seviye) : ''} · ${s.sorular.length} soru · ${Object.keys(S.sonuclar[s.id] || {}).length} öğrenci girdi</span></span>
      <button type="button" class="sil-x" data-sinav-sil="${s.id}" title="Sınavı sil" aria-label="${esc(s.ad)} sınavını sil">×</button></div>`).join('') + (liste.length ? '</div>' : '')
    || `<p class="muted">${S.sinavlar.length ? 'Seçili türde sınav yok. Yukarıdaki sınav türü tiklerini değiştir.' : 'Henüz sınav yok.'}</p>`;
  if ($('#sinavListe .sinav-kaydir')) $('#sinavListe .sinav-kaydir').scrollTop = kaydirma;
  const s = sinavBul(filtre.seciliSinav);
  if (!s) { $('#sinavDetay').innerHTML = '<p class="muted">Soldan bir sınav seçin veya yeni sınav oluşturun.</p>'; return; }
  const kzSecenekleri = sinavKazanimlari(s);
  const atanmamis = s.sorular.filter(q => !q.kazanimId).length;
  const konusuz = s.sorular.filter(q => soruKonu(q) === KONU_YOK).length;
  const girenler = Object.keys(S.sonuclar[s.id] || {});
  const girenSay = girenler.length;
  const kurumSay = {};
  girenler.forEach(oid => { const o = ogrenciBul(oid); const c = o && sinifBul(o.sinifId); const k = c?.kurum; kurumSay[k || ''] = (kurumSay[k || ''] || 0) + 1; });
  const kirilim = Object.entries(kurumSay).sort((a, b) => b[1] - a[1])
    .map(([k, n]) => `${esc(k ? (KURUM[k]?.ad || k) : 'Kurumsuz')}: ${n}`).join(' · ');
  $('#sinavDetay').innerHTML = `
    <div class="form-grid">
      <label>Sınav adı<input id="sAd" value="${esc(s.ad)}"></label>
      <label>Tarih<input id="sTarih" type="date" value="${esc(s.tarih)}"></label>
      <label>Kurum türü<select id="sKurum">${KURUMLAR.map(k => opt(k.key, k.ad, k.key === kurumAl(s.kurum).key)).join('')}</select></label>
      <label>Sınav türü<select id="sTur">${SINAV_TURLERI.map(t => opt(t, t, t === sinavTuru(s))).join('')}</select></label>
      <label>Yayın<select id="sYayin">${opt('', `Adından bul${yayinTahmin(s.ad) ? ` (${yayinTahmin(s.ad)})` : ' (bulunamadı)'}`, !s.yayin)}${S.yayinlar.map(y => opt(y, y, s.yayin === y)).join('')}${opt('-', 'Yayın yok', s.yayin === '-')}</select></label>
      <label>Sınıf seviyesi<select id="sSeviye">${opt('', 'Karışık')}${kurumAl(s.kurum).seviyeler.map(v => opt(v, seviyeAdi(v), v === s.seviye)).join('')}</select></label>
    </div>
    <div class="toolbar" style="margin-top:12px">
      <label class="btn primary">Excel'den cevap anahtarı yükle<input type="file" id="anahtarDosya" accept=".xlsx,.xls,.xlsm,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv" class="dosya-input"></label>
      <button class="btn" id="btnSoruEkle">Soru</button>
      <button class="btn" id="btnTopluSoru">Toplu soru</button>
      <button class="btn" id="btnTopluKonu">Toplu konu ata</button>
      <button class="btn danger" id="btnSinavSil">Sınavı sil</button>
    </div>
    <div class="sinav-ust-bilgi"><span class="sinav-giren">👥 Bu sınava <b>${girenSay}</b> öğrenci girdi${kirilim ? ` <span class="sinav-giren-kirilim">(${kirilim})</span>` : ''}</span></div>
    <p class="small muted">${s.sorular.length} soru${atanmamis ? ` · <span class="chip orange">${atanmamis} soruya kazanım atanmamış</span>` : ''}${konusuz ? ` · <span class="chip orange">${konusuz} sorunun konusu yok</span>` : ''}.
      Konu analizi için her sorunun <b>konusu</b> yeterli; kazanım atarsanız konu kazanımdan otomatik gelir. Kazanım kutusuna tanımlı bir kazanımın <b>kodunu yazıp boşluk bırakırsanız</b> kazanım kendiliğinden tanımlanır; listeden de seçebilirsiniz.</p>
    <datalist id="kzDL">${kzSecenekleri.map(k => `<option value="${esc(kazanimEtiket(k))}">`).join('')}</datalist>
    <datalist id="konuDL">${[...new Set([...S.kazanimlar.map(k => k.konu || k.unite), ...S.sinavlar.flatMap(x => x.sorular.map(q => q.konu))].filter(Boolean))].sort(cmpTr).map(k => `<option value="${esc(k)}">`).join('')}</datalist>
    <datalist id="dersDL3">${S.dersler.map(d => opt(d, d)).join('')}</datalist>
    <div class="tablewrap"><table>
      <tr><th style="width:60px">Soru</th><th style="width:150px">Ders</th><th style="width:190px">Konu</th><th>Kazanım</th><th style="width:70px">Cevap</th><th></th></tr>
      ${s.sorular.map((q, i) => `<tr>
        <td><input data-q="${i}" data-f="no" value="${esc(q.no)}" style="width:52px"></td>
        <td><input data-q="${i}" data-f="ders" value="${esc(q.ders)}" list="dersDL3" style="width:150px"></td>
        <td><input data-q="${i}" data-f="konu" value="${esc(q.konu || '')}" list="konuDL" style="width:180px" placeholder="${esc(q.kazanimId ? soruKonu(q) : 'konu adı')}"></td>
        <td><input data-q="${i}" data-f="kazanim" value="${esc(q.kazanimId ? kazanimEtiket(kazanimBul(q.kazanimId)) : (q.kazanimKod || ''))}" list="kzDL" style="width:100%" placeholder="kazanım kodunu yazıp boşluk bırak" ${!q.kazanimId && q.kazanimKod ? 'class="kz-bekliyor" title="Bu kod Kazanımlar listesinde yok; kazanım yüklenince kendiliğinden bağlanır."' : ''}></td>
        <td><input data-q="${i}" data-f="cevap" value="${esc(q.cevap)}" style="width:50px"></td>
        <td><button class="btn small" data-q-sil="${i}">✕</button></td></tr>`).join('')}
    </table></div>`;
}
function soruyaKazanimBagla(s, q, k, kutu) {
  q.kazanimId = k.id; delete q.kazanimKod;
  // Ders kazanımdan gelir (ör. önceki sorudan kopyalanan ders kazanımın dersiyle değişir)
  if (k.ders && q.ders !== k.ders) { q.ders = k.ders; const d = kutu?.closest('tr')?.querySelector('[data-f=ders]'); if (d) d.value = k.ders; }
  if (kutu) {
    kutu.value = kazanimEtiket(k);
    kutu.scrollLeft = 0;   // kodun görünmesi için yazının başı gösterilir
    kutu.classList.remove('kz-tamam'); void kutu.offsetWidth; kutu.classList.add('kz-tamam');
    const kz = kutu.closest('tr')?.querySelector('[data-f=konu]'); if (kz && !kz.value) kz.placeholder = soruKonu(q);
  }
}
function sinavKazanimlari(s) {
  // Sınav seviyesine uygun kazanımları öne al; mezun sınavlarında tüm lise kazanımları
  // Sınavla aynı türdeki kazanımlar önce; yoksa sistemde tanımlı bütün kazanımlar
  let l = S.kazanimlar.filter(k => !!k.ornek === !!s.ornek);
  if (!l.length) l = S.kazanimlar.slice();
  const sv = s.seviye ? [s.seviye, ...(sonSinifYks(s.seviye, s.kurum) ? YKS_SEVIYELER : [])] : kurumAl(s.kurum).seviyeler;
  const uygun = l.filter(k => !k.seviye || sv.includes(k.seviye));
  if (uygun.length) l = uygun;
  return l.slice().sort((a, b) => cmpTr(a.ders, b.ders) || cmpTr(kazanimKodu(a), kazanimKodu(b)));
}
function yeniSinav() {
  const kurum = KURUM[filtre.kurum] ? filtre.kurum : varsayilanKurum();
  const s = { id: uid(), ad: 'Yeni deneme sınavı', tarih: bugun(), kurum, seviye: '', sorular: [] };
  S.sinavlar.push(s);
  filtre.seciliSinav = s.id;
  kaydet(); cizSinav();
  topluSoruDialog(s);
}
function topluSoruDialog(s) {
  dialogAc('Toplu soru ekle', `<p class="muted small">Her satıra bir ders ve soru sayısı yazın. Örnek: <code>Türkçe 40</code>. Sorular sınavın sonuna sırayla eklenir.</p>
    <textarea id="topluMetin" rows="6" placeholder="Türkçe 40\nMatematik 40\nFen Bilimleri 20\nSosyal Bilgiler 20"></textarea>`, [
    { ad: 'Vazgeç' },
    {
      ad: 'Ekle', primary: true, tikla: () => {
        let no = s.sorular.reduce((m, q) => Math.max(m, parseInt(q.no, 10) || 0), 0);
        let eklenen = 0;
        $('#topluMetin').value.split('\n').forEach(satir => {
          const m = satir.trim().match(/^(.*?)[\s:;,-]+(\d+)$/);
          if (!m) return;
          const ders = m[1].trim(), n = parseInt(m[2], 10);
          for (let i = 0; i < n && i < 300; i++) { s.sorular.push({ no: String(++no), ders, kazanimId: '', cevap: '' }); eklenen++; }
        });
        kaydet(); cizSinav();
        toast(`${eklenen} soru eklendi.`);
      },
    },
  ]);
}
function topluKonuDialog(s) {
  dialogAc('Toplu konu ata', `<p class="muted small">Her satıra soru aralığı ve konu yazın. Örnek:<br><code>1-5 Paragraf</code><br><code>6-10 Sözcükte Anlam</code><br><code>41-45 Kümeler</code><br>Tek soru için <code>12 Üçgenler</code> yazabilirsiniz. Yazılan konu, sorunun mevcut konusunun yerine geçer.</p>
    <textarea id="topluKonu" rows="8"></textarea>`, [
    { ad: 'Vazgeç' },
    {
      ad: 'Uygula', primary: true, tikla: () => {
        let n = 0;
        $('#topluKonu').value.split('\n').forEach(satir => {
          const m = satir.trim().match(/^(\d+)\s*(?:[-–]\s*(\d+))?\s*[:.)]?\s+(.+)$/);
          if (!m) return;
          const bas = parseInt(m[1], 10), son = parseInt(m[2] || m[1], 10), konu = m[3].trim();
          s.sorular.forEach(q => { const no = parseInt(q.no, 10); if (no >= bas && no <= son) { q.konu = konu; n++; } });
        });
        kaydet(); cizSinav();
        toast(`${n} soruya konu atandı.`);
      },
    },
  ]);
}
/** Cevap anahtarı satırlarını sınava uygular (aynı numaralı soruyu günceller, yenisini ekler). */
function anahtarUygula(s, kayitlar) {
  let n = 0, bulunamadi = 0, sira = s.sorular.length;
  for (const r of kayitlar) {
    if (!r.no && !r.kazanim && !r.cevap && !r.konu) continue;
    const no = (r.no ? String(parseInt(r.no, 10) || r.no) : String(++sira));
    let q = s.sorular.find(x => String(x.no) === no);
    if (!q) { q = { no, ders: '', kazanimId: '', cevap: '' }; s.sorular.push(q); }
    if (r.ders) q.ders = r.ders;
    if (r.cevap) q.cevap = trUpper(r.cevap);
    if (r.konu) q.konu = r.konu;
    if (r.kazanim) {
      const k = kazanimBulKodVeyaMetin(r.kazanim, q.ders, s.ornek);
      if (k) { q.kazanimId = k.id; if (!q.ders) q.ders = k.ders; delete q.kazanimKod; }
      else { q.kazanimId = ''; q.kazanimKod = String(r.kazanim).trim(); bulunamadi++; }   // kazanım sonra tanımlanınca bağlanır
    }
    n++;
  }
  s.sorular.sort((a, b) => cmpTr(a.no, b.no));
  return { n, bulunamadi };
}
async function anahtarIceAktarElle(s, file) {
  const sayfalar = await excelOku(file);
  const kaynaklar = sayfalar.map(x => ({ dosya: file.name, yol: file.name, sayfa: x.sayfa, satirlar: x.satirlar }));
  iceAktarPenceresi({
    baslik: 'Cevap anahtarı / kazanım eşleştirmesi',
    alanlar: ALANLAR_ANAHTAR,
    kaynaklar,
    ekAlanlarHtml: `<div class="form-grid"><label>Mevcut sorular
      <select name="anahtarMod">${opt('birlestir', 'Aynı numaralı soruları güncelle, yenileri ekle', true)}${opt('sifirla', 'Tüm soruları sil, Excel\'dekileri yükle')}</select></label></div>`,
    uygula: secilenler => {
      if ($('[name=anahtarMod]').value === 'sifirla') s.sorular = [];
      let n = 0, bulunamadi = 0;
      for (const p of secilenler) { const r = anahtarUygula(s, p.kayitlar); n += r.n; bulunamadi += r.bulunamadi; }
      kaydet(); cizSinav();
      toast(`${n} soru işlendi${bulunamadi ? `, ${bulunamadi} kazanım kodu listede yok (kazanımları yükleyince kendiliğinden bağlanır)` : ''}.`, 5000);
    },
  });
}

// ---------------------------------------------------------------------------
// SONUÇ GİRİŞİ
// ---------------------------------------------------------------------------
function sinavSiniflari(s) {
  // Sınavın kurum/seviyesine uyan sınıflar + bu sınavda sonucu girilmiş öğrencilerin sınıfları
  const sonucluSiniflar = new Set(Object.keys(S.sonuclar[s.id] || {}).map(id => ogrenciBul(id)?.sinifId).filter(Boolean));
  return S.siniflar.filter(c => sonucluSiniflar.has(c.id) || (c.kurum === s.kurum && (!s.seviye || c.seviye === s.seviye))).sort(sinifSirala);
}
function cizSonuc() {
  const sinavlar = S.sinavlar.filter(turUygun).sort((a, b) => cmpTr(b.tarih, a.tarih));
  if (!sinavlar.some(s => s.id === filtre.snSinav)) filtre.snSinav = sinavlar[0]?.id || '';
  $('#snSinav').innerHTML = opt('', 'Sınav seçin') + sinavlar.map(s => opt(s.id, `${s.ad} (${tarihTr(s.tarih)})`, s.id === filtre.snSinav)).join('');
  const s = sinavBul(filtre.snSinav);
  if (!s) { $('#snSinif').innerHTML = ''; $('#sonucAlan').innerHTML = '<p class="muted">Önce “Sınavlar” sekmesinden bir sınav oluşturun.</p>'; return; }
  const siniflar = sinavSiniflari(s);
  const tumSiniflar = siniflar.length ? siniflar : S.siniflar.slice().sort(sinifSirala);
  const gsn = !!filtre.snSinif && filtre.snSinif.startsWith('g:');
  if (gsn ? !grupBul(filtre.snSinif.slice(2)) : !tumSiniflar.some(c => c.id === filtre.snSinif)) filtre.snSinif = tumSiniflar[0]?.id || '';
  $('#snSinif').innerHTML = sinifSecOptlar(tumSiniflar, filtre.snSinif, { adFn: c => sinifAdi(c) });
  if (!s.sorular.length) { $('#sonucAlan').innerHTML = '<p class="muted">Bu sınavda soru yok. “Sınavlar” sekmesinden soru ekleyin.</p>'; return; }
  const ogr = secimOgrencileri(filtre.snSinif);
  if (!ogr.length) { $('#sonucAlan').innerHTML = '<p class="muted">Bu sınıfta öğrenci yok.</p>'; return; }
  const sn = S.sonuclar[s.id] || {};
  const dersGruplari = [];
  s.sorular.forEach(q => {
    let g = dersGruplari[dersGruplari.length - 1];
    if (!g || g.ders !== q.ders) { g = { ders: q.ders, sorular: [] }; dersGruplari.push(g); }
    g.sorular.push(q);
  });
  $('#sonucAlan').innerHTML = ogr.map(o => {
    const r = sn[o.id];
    const y = r ? Object.values(r).filter(v => v === 'Y').length : 0;
    const b = r ? Object.values(r).filter(v => v === 'B').length : 0;
    const d = s.sorular.length - y - b - (r ? Object.values(r).filter(v => v === 'X').length : 0);
    return `<div class="ogr-sonuc card" data-ogr="${o.id}">
      <div class="ad">${esc(o.no)} ${esc(adSoyad(o))}
        ${r ? `<span class="chip green">${d} D</span><span class="chip red">${y} Y</span><span class="chip orange">${b} B</span>` : '<span class="chip">girilmedi</span>'}
        <button class="btn small" data-sonuc-sil="${o.id}">Sıfırla</button>
        <button class="btn small" data-ogr-analiz="${o.id}">Analiz →</button></div>
      <div class="hizli">
        <label>Yanlış sorular<input data-hizli="Y" inputmode="numeric" value="${esc(hizliMetin(r, 'Y'))}" placeholder="ör. 3 7 12"></label>
        <label>Boş sorular<input data-hizli="B" inputmode="numeric" value="${esc(hizliMetin(r, 'B'))}" placeholder="ör. 5 9"></label>
      </div>
      ${dersGruplari.map(g => `<div class="ders-grup"><span class="dersad">${esc(g.ders || 'Ders yok')}</span><div class="qrow">
        ${g.sorular.map(q => { const v = r?.[q.no] || 'D'; return `<button type="button" class="q ${v}" data-qno="${esc(q.no)}" title="${esc(v === 'X' ? 'Bu soruya girmedi (seçmeli)' : kazanimEtiket(kazanimBul(q.kazanimId)))}">${esc(q.no)}<small>${v === 'X' ? '–' : v}</small></button>`; }).join('')}
      </div></div>`).join('')}
    </div>`;
  }).join('');
}
function hizliMetin(r, tip) {
  return r ? Object.keys(r).filter(k => r[k] === tip).sort((a, b) => cmpTr(a, b)).join(' ') : '';
}
/** Yanlış / boş soru numaralarını yazarak giriş. */
function hizliGiris(input) {
  const s = sinavBul(filtre.snSinav);
  const kart = input.closest('[data-ogr]');
  const ogrId = kart.dataset.ogr;
  const gecerli = new Set(s.sorular.map(q => String(q.no)));
  const oku = tip => (kart.querySelector(`[data-hizli="${tip}"]`).value.match(/\d+/g) || []).map(x => String(parseInt(x, 10)));
  const y = oku('Y'), b = oku('B');
  const hatali = [...y, ...b].filter(n => !gecerli.has(n));
  const iki = y.filter(n => b.includes(n));
  if (hatali.length) toast(`Sınavda olmayan soru numarası: ${[...new Set(hatali)].join(', ')}`, 4000);
  else if (iki.length) toast(`${iki.join(', ')} hem yanlış hem boş yazılmış; boş olarak kaydedildi.`, 4000);
  const r = {};
  const eski = S.sonuclar[s.id]?.[ogrId] || {};
  Object.keys(eski).forEach(n => { if (eski[n] === 'X') r[n] = 'X'; });   // girmediği seçmeli sorular korunur
  y.filter(n => gecerli.has(n)).forEach(n => { r[n] = 'Y'; });
  b.filter(n => gecerli.has(n)).forEach(n => { r[n] = 'B'; });
  S.sonuclar[s.id] = S.sonuclar[s.id] || {};
  S.sonuclar[s.id][ogrId] = r;
  kaydet();
  // Kartı yenile ve bir sonraki kutuya geç
  const tip = input.dataset.hizli;
  cizSonuc();
  const kartlar = $$('#sonucAlan [data-ogr]');
  const i = kartlar.findIndex(k => k.dataset.ogr === ogrId);
  const hedef = tip === 'Y' ? kartlar[i]?.querySelector('[data-hizli="B"]') : kartlar[i + 1]?.querySelector('[data-hizli="Y"]');
  if (hedef) hedef.focus();
}
function soruDurumDegistir(ogrId, qno, el) {
  const s = sinavBul(filtre.snSinav);
  S.sonuclar[s.id] = S.sonuclar[s.id] || {};
  const r = S.sonuclar[s.id][ogrId] = S.sonuclar[s.id][ogrId] || {};
  const sira = { D: 'Y', Y: 'B', B: 'D', X: 'D' };
  const yeni = sira[r[qno] || 'D'];
  if (yeni === 'D') delete r[qno]; else r[qno] = yeni;
  kaydet();
  el.className = 'q ' + yeni;
  el.querySelector('small').textContent = yeni === 'X' ? '–' : yeni;
  // özet çiplerini güncelle
  const kart = el.closest('.ogr-sonuc');
  const y = Object.values(r).filter(v => v === 'Y').length, b = Object.values(r).filter(v => v === 'B').length, x = Object.values(r).filter(v => v === 'X').length;
  kart.querySelector('[data-hizli="Y"]').value = hizliMetin(r, 'Y');
  kart.querySelector('[data-hizli="B"]').value = hizliMetin(r, 'B');
  const ad = kart.querySelector('.ad');
  $$('.chip', ad).forEach(c => c.remove());
  ad.querySelector('[data-sonuc-sil]').insertAdjacentHTML('beforebegin',
    `<span class="chip green">${s.sorular.length - y - b - x} D</span><span class="chip red">${y} Y</span><span class="chip orange">${b} B</span>`);
}
/** Sonuç sayfasını sınava uygular: soru numaralı sütunlar ya da tek "cevaplar" sütunu. */
function sonucParcaUygula(s, p) {
  let n = 0, anahtarsiz = 0;
  const bulunamadi = [];
  const soruSutun = {};
  p.basliklar.forEach((h, ci) => {
    const m = String(h).trim().match(/^(?:s(?:oru)?\s*[.\-_]?\s*)?(\d{1,3})\.?(?:\s*\.?\s*soru)?$/i);
    if (m && s.sorular.some(q => String(q.no) === String(parseInt(m[1], 10)))) soruSutun[parseInt(m[1], 10)] = ci;
  });
  const veri = p.satirlar.slice(p.bi + 1).filter(r => r.some(c => c));
  veri.forEach((satir, ri) => {
    const k = p.kayitlar[ri];
    let o = null;
    // Önce sınavla aynı türdeki (kendi / örnek) öğrencilere, bulunamazsa bütün öğrencilere bakılır.
    // Numarada baştaki sıfırlar ve boşluklar önemsizdir (Excel "0101"i "101" yapabilir).
    const ayni = S.ogrenciler.filter(x => !!x.ornek === !!s.ornek);
    const noNorm = v => String(v ?? '').replace(/\s+/g, '').replace(/^0+(?=\d)/, '');
    const ara = havuz => {
      let x = null;
      if (k.no) x = havuz.find(y => y.no === String(k.no).trim()) || havuz.find(y => noNorm(y.no) && noNorm(y.no) === noNorm(k.no));
      if (!x && k.adsoyad) x = havuz.find(y => norm(adSoyad(y)) === norm(k.adsoyad));
      if (!x && k.adsoyad) { const a = adSoyadAyir(k.adsoyad); const l = havuz.filter(y => adUyumlu(y.ad, y.soyad, a.ad, a.soyad)); if (l.length === 1) x = l[0]; }
      return x;
    };
    o = ara(ayni) || ara(S.ogrenciler);
    if (!o) { if (k.no || k.adsoyad) bulunamadi.push(k.adsoyad || k.no); return; }
    const r = {};
    const degerlendir = (q, v) => {
      v = trUpper(String(v ?? '').trim());
      if (['', '-', '*', 'BOŞ', 'BOS'].includes(v)) { r[q.no] = 'B'; return; }
      if (q.cevap && /^[A-E]$/.test(v)) { if (v !== trUpper(q.cevap)) r[q.no] = 'Y'; return; }
      if (!q.cevap && /^[A-E]$/.test(v)) anahtarsiz++;
      if (['D', '1', '+', 'DOĞRU', 'DOGRU', '✓'].includes(v)) return;
      if (v === 'B') { r[q.no] = 'B'; return; }
      r[q.no] = 'Y'; // Y, 0, YANLIŞ veya anahtarsız şık
    };
    if (Object.keys(soruSutun).length) {
      s.sorular.forEach(q => { const ci = soruSutun[parseInt(q.no, 10)]; if (ci !== undefined) degerlendir(q, satir[ci]); });
    } else if (k.cevaplar !== undefined) {
      const c = String(satir[p.es.cevaplar] ?? '');
      s.sorular.forEach((q, i) => degerlendir(q, c[i] === ' ' ? '' : c[i]));
    } else return;
    S.sonuclar[s.id] = S.sonuclar[s.id] || {};
    S.sonuclar[s.id][o.id] = r;
    n++;
  });
  return { n, bulunamadi, anahtarsiz, soruSutunu: Object.keys(soruSutun).length };
}
const ALANLAR_SONUC = {
  no: ALANLAR_OGRENCI.no,
  adsoyad: ALANLAR_OGRENCI.adsoyad,
  cevaplar: { ad: 'Cevaplar (tek sütunda, ör. ABCD…)', alias: ['cevaplar', 'ogrencicevaplari', 'cevapdizisi', 'yanitlar'] },
};
async function sonucIceAktarElle(fileList) {
  const s = sinavBul(filtre.snSinav);
  if (!s) { toast('Önce sınav seçin.'); return; }
  const kaynaklar = await dosyalariOku(fileList);
  if (!kaynaklar.length) return;
  // Sonuç dosyası: öğrenci no / ad sütunu + soru numaralı sütunlar (D/Y/B ya da şık) veya tek "cevaplar" sütunu.
  const alanlar = {
    no: ALANLAR_OGRENCI.no,
    adsoyad: ALANLAR_OGRENCI.adsoyad,
    cevaplar: { ad: 'Cevaplar (tek sütunda, ör. ABCD…)', alias: ['cevaplar', 'ogrencicevaplari', 'cevapdizisi', 'yanitlar'] },
  };
  iceAktarPenceresi({
    baslik: `Sonuç içe aktar – ${s.ad}`,
    alanlar,
    kaynaklar,
    ekAlanlarHtml: `<p class="small muted">Desteklenen biçimler: (1) Soru numaraları sütun başlığında (1, 2, 3…) ve hücrelerde D/Y/B, 1/0 veya öğrencinin işaretlediği şık;
      (2) “Cevaplar” sütununda öğrencinin tüm cevapları yan yana (ör. <code>ABCD BDA…</code>, boş = boşluk). Şık girildiğinde sınavdaki cevap anahtarıyla karşılaştırılır.</p>`,
    uygula: secilenler => {
      let n = 0, bulunamadi = [];
      for (const p of secilenler) { const r = sonucParcaUygula(s, p); n += r.n; bulunamadi.push(...r.bulunamadi); }
      kaydet(); ciz();
      toast(`${n} öğrencinin sonucu aktarıldı${bulunamadi.length ? `; ${bulunamadi.length} öğrenci bulunamadı: ${bulunamadi.slice(0, 5).join(', ')}${bulunamadi.length > 5 ? '…' : ''}` : ''}.`, 6000);
    },
  });
}
