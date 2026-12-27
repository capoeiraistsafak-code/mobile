/* Kritik Kazanım Takip · İç kayıtlar ve dış kayıtlar (Müşteri Destek)
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// İÇ KAYITLAR: kurumdaki öğrencilerin bir sonraki sınıfa kayıt yenilemesi. DIŞ KAYITLAR: dışarıdan gelebilecek öğrenciler.
// İç kayıt: S.icKayitlar = [{ogrId, donem:'2027-2028', durum, hedef, takip, sorumlu, not, tarih}]; öğrencinin kaydı yoksa "Görüşülmedi" sayılır.
// Dış kayıtların ayrı verisi yoktur: aday kayıt hunisindeki S.adaylar listesini kullanır, iki yerde de aynı kişi görünür.
// ---------------------------------------------------------------------------
const CRM_SEKMELER = ['destek', 'ic', 'dis', 'aday', 'oneri'];

/** İki sayfanın ortak yanı: süzgeçler, özet kutuları ve uzun listenin parça parça gösterilmesi. */
class KayitSayfasi extends Soyut {
  static PARCA = 100;
  #alan; suz = { ara: '', sinif: '', durum: '' }; goster = KayitSayfasi.PARCA;
  constructor(alan) { super(); if (new.target === KayitSayfasi) this._soyut('constructor'); this.#alan = alan; }
  get alan() { return $(this.#alan); }
  static kutu(renk, ad, deger, alt) { return `<div class="an-kpi" style="--k:var(${renk})"><div><span>${ad}</span><b>${deger}</b><small>${alt}</small></div></div>`; }
  static yuzde(a, b) { return b ? '%' + Math.round(a / b * 100) : '—'; }
  /** Süzgeç kutusu odaktayken yeniden yazılmaz (yazarken ya da seçerken kapanmasın). */
  secenek(ad, html) { const s = this.alan.querySelector(`[data-ky="${ad}"]`); if (document.activeElement !== s) s.innerHTML = html; }
  devamHtml(n) { return n > this.goster ? `<p class="ky-devam"><button type="button" class="btn" data-ky-devam>${n - this.goster} kayıt daha göster</button></p>` : ''; }
  olaylar() {
    const suz = e => { const k = e.target.dataset.ky; if (!k) return false; this.suz[k] = e.target.value; this.goster = KayitSayfasi.PARCA; this.ciz(); return true; };
    this.alan.addEventListener('input', e => { if (e.target.dataset.ky === 'ara') suz(e); });
    this.alan.addEventListener('change', e => { if (e.target.dataset.ky !== 'ara' && !suz(e)) this.degis(e); });
    this.alan.addEventListener('click', e => { if (e.target.closest('[data-ky-devam]')) { this.goster += KayitSayfasi.PARCA; this.ciz(); } else this.tikla(e); });
  }
  ciz() { this._soyut('ciz'); }
  excel() { this._soyut('excel'); }
  degis() {}
  tikla() {}
}

const IcKayitlar = new class extends KayitSayfasi {
  static DURUM = ['Görüşülmedi', 'Görüşüldü', 'Kararsız', 'Yeniledi', 'Yenilemeyecek', 'Mezun olacak'];
  static RENK = { 'Görüşülmedi': '--muted', 'Görüşüldü': '--g-1', 'Kararsız': '--g-4', 'Yeniledi': '--g-up', 'Yenilemeyecek': '--g-down', 'Mezun olacak': '--g-7' };
  donem = '';
  constructor() { super('#crmIcAlan'); }
  /** Kaydın yenileneceği öğretim yılı: eylülden sonra gelecek yıl için çalışılır. */
  static siradaki(t = bugun()) { const y = +t.slice(0, 4) + (+t.slice(5, 7) >= 9 ? 1 : 0); return `${y}-${y + 1}`; }
  get secili() { return this.donem || this.constructor.siradaki(); }
  static sonrakiSinif(s) { const n = +s, son = S.seviyeler.find(x => /mezun/i.test(x)) || 'Mezun'; return n ? (n >= 12 ? son : String(n + 1)) : String(s || ''); }
  #bul(ogrId, donem = this.secili) { return (S.icKayitlar || []).find(k => k.ogrId === ogrId && k.donem === donem); }
  yaz(ogrId, v) {
    const donem = this.secili; let k = this.#bul(ogrId, donem);
    if (!k) (S.icKayitlar ||= []).push(k = { ogrId, donem, durum: 'Görüşülmedi', ...(sinifBul(ogrenciBul(ogrId)?.sinifId)?.ornek ? { ornek: true } : {}) });
    Object.assign(k, v, { tarih: bugun() });
  }
  static bekler(k) { return !['Yeniledi', 'Yenilemeyecek', 'Mezun olacak'].includes(k?.durum); }
  static gecikti(k) { return !!k?.takip && k.takip <= bugun() && this.bekler(k); }
  /** Takip günü gelen iç kayıtlar (ana sayfadaki "Bugün yapılacaklar" için). */
  geciken() { const d = this.constructor.siradaki(); return (S.icKayitlar || []).filter(k => k.donem === d && this.constructor.gecikti(k) && ogrenciBul(k.ogrId)).map(k => ogrenciBul(k.ogrId)); }
  /** Kurumun kendi öğrencileri. Deneme Kulübü'ne dışarıdan gelenler iç kayıt sayılmaz; gerçek veri varken örnekler gösterilmez. */
  liste() {
    const gercek = mssGercekVar(), T = this.constructor, kayit = new Map((S.icKayitlar || []).filter(k => k.donem === this.secili).map(k => [k.ogrId, k])), l = [];
    for (const o of S.ogrenciler) { const c = sinifBul(o.sinifId); if (!c || kurumTipi(c.kurum) === 'dk' || gercek && c.ornek) continue; const k = kayit.get(o.id); l.push({ o, c, k, durum: k?.durum || 'Görüşülmedi', simdi: String(c.seviye), hedef: k?.hedef || T.sonrakiSinif(c.seviye) }); }
    return l;
  }
  #suzulmus(l) { const a = norm(this.suz.ara), { sinif, durum } = this.suz; return l.filter(x => (!sinif || x.c.id === sinif || 's:' + x.simdi === sinif) && (!durum || (durum === 'takip' ? this.constructor.gecikti(x.k) : x.durum === durum)) && (!a || norm([adSoyad(x.o), x.o.no, x.k?.not].join(' ')).includes(a))); }
  #iskelet() {
    if ($('#icListe')) return;
    this.alan.innerHTML = `<div class="kaynak-baslik ky-bas"><h2>Öğrencilerimizin bir sonraki sınıfa kaydı</h2><label>Öğretim yılı <select data-ky-donem></select></label></div>
      <div class="an-kpiler" id="icKpi"></div><div class="card" id="icOzet"></div>
      <div class="card filtre-satir crm-filtre"><label>Sınıf<select data-ky="sinif"></select></label><label>Kayıt durumu<select data-ky="durum"></select></label>
        <label class="genis">Ara<input data-ky="ara" type="search" placeholder="öğrenci adı, numarası, not"></label></div><div id="icListe"></div>`;
  }
  ciz() {
    this.#iskelet(); const T = this.constructor, Y = KayitSayfasi.yuzde, tum = this.liste(), say = d => tum.filter(x => x.durum === d).length, l = siraUygula('ickayit', this.#suzulmus(tum));
    const mezun = say('Mezun olacak'), yeni = say('Yeniledi'), git = say('Yenilemeyecek'), hedefN = tum.length - mezun, gec = tum.filter(x => T.gecikti(x.k)).length, donemler = [...new Set([T.siradaki(), this.secili, ...(S.icKayitlar || []).map(k => k.donem)])].sort().reverse();
    const ds = this.alan.querySelector('[data-ky-donem]'); if (document.activeElement !== ds) ds.innerHTML = donemler.map(d => opt(d, d, d === this.secili)).join('');
    const K = KayitSayfasi.kutu; $('#icKpi').innerHTML = K('--m-crm', 'Kayıt yenileyecek öğrenci', hedefN, mezun ? `ayrıca ${mezun} öğrenci mezun olacak` : 'kurumdaki öğrenciler') + K('--g-up', 'Kaydını yenileyen', yeni, `yenileme oranı ${Y(yeni, hedefN)}`)
      + K('--g-4', 'Sonucu bekleyen', hedefN - yeni - git, `${say('Görüşülmedi')} öğrenciyle henüz görüşülmedi`) + K('--g-down', 'Yenilemeyecek', git, git ? 'nedenini notuna yazın' : 'henüz yok') + K(gec ? '--g-down' : '--g-up', 'Takip günü gelen', gec, gec ? 'aranması gereken aile' : 'geciken arama yok');
    // Sınıf geçişi özeti: hangi sınıftan hangi sınıfa kaç kayıt
    const g = new Map(); for (const x of tum) { const a = x.simdi + '|' + x.hedef; if (!g.has(a)) g.set(a, { simdi: x.simdi, hedef: x.hedef, l: [] }); g.get(a).l.push(x); }
    const gl = [...g.values()].sort((a, b) => konuSeviyeSira(a.simdi) - konuSeviyeSira(b.simdi) || konuSeviyeSira(a.hedef) - konuSeviyeSira(b.hedef));
    $('#icOzet').innerHTML = `<h3>Hangi sınıftan hangi sınıfa kaç kayıt var?</h3>${gl.length ? `<div class="tablewrap"><table><tr><th>Sınıf geçişi</th><th class="sag">Öğrenci</th><th class="sag">Yeniledi</th><th class="sag">Bekliyor</th><th class="sag">Yenilemeyecek</th><th class="sag">Yenileme oranı</th></tr>${gl.map(x => { const n = d => x.l.filter(q => q.durum === d).length, m = x.l.length - n('Mezun olacak'); return `<tr><td><b>${esc(seviyeAdi(x.simdi))} → ${esc(seviyeAdi(x.hedef))}</b></td><td class="sag">${x.l.length}</td><td class="sag">${n('Yeniledi')}</td><td class="sag">${m - n('Yeniledi') - n('Yenilemeyecek')}</td><td class="sag">${n('Yenilemeyecek')}</td><td class="sag">${Y(n('Yeniledi'), m)}</td></tr>`; }).join('')}</table></div>` : '<p class="muted">Öğrenci eklenince burada görünür.</p>'}`;
    const siniflar = [...new Map(tum.map(x => [x.c.id, x.c])).values()].sort(sinifSirala), sev = [...new Set(tum.map(x => x.simdi))].sort((a, b) => konuSeviyeSira(a) - konuSeviyeSira(b));
    this.secenek('sinif', opt('', 'Bütün sınıflar', !this.suz.sinif) + sev.map(v => opt('s:' + v, `Bütün ${seviyeAdi(v)}`, this.suz.sinif === 's:' + v)).join('') + siniflar.map(c => opt(c.id, sinifAdi(c, true), this.suz.sinif === c.id)).join(''));
    this.secenek('durum', opt('', 'Hepsi', !this.suz.durum) + opt('takip', 'Takip günü gelen', this.suz.durum === 'takip') + T.DURUM.map(d => opt(d, d, this.suz.durum === d)).join(''));
    if (tum.length) siralaYerlestir('ickayit', '#icListe');
    $('#icListe').innerHTML = !tum.length ? '<div class="card bos-durum"><h3>Henüz öğrenci yok</h3><p class="muted">Öğrencileri Rehberlik → Öğrenciler sayfasından ekleyin. Buraya kendiliğinden gelirler.</p></div>' : !l.length ? '<div class="card"><p class="muted">Bu filtrelere uyan öğrenci yok.</p></div>'
      : `<div class="card"><div class="tablewrap"><table class="ky-tablo"><tr><th>Öğrenci</th><th>Şimdiki sınıfı</th><th>Geçeceği sınıf</th><th>Kayıt durumu</th><th>Takip</th><th>Not</th><th></th></tr>${l.slice(0, this.goster).map(x => `<tr data-ic="${esc(x.o.id)}"><td><b>${esc(adSoyad(x.o))}</b></td><td>${esc(sinifAdi(x.c, true))}</td><td>${esc(seviyeAdi(x.hedef))}</td>
        <td><select data-ic-durum style="--k:var(${T.RENK[x.durum]})" aria-label="${esc(adSoyad(x.o))} kayıt durumu">${T.DURUM.map(d => opt(d, d, d === x.durum)).join('')}</select></td><td class="${T.gecikti(x.k) ? 'crm-gec' : ''}">${x.k?.takip ? tarihTr(x.k.takip) : '—'}</td><td class="ky-not">${esc(x.k?.not || '')}</td><td class="sag"><button type="button" class="btn small" data-ic-ac>Aç</button></td></tr>`).join('')}</table></div>${this.devamHtml(l.length)}</div>`;
  }
  degis(e) {
    if (e.target.dataset.kyDonem != null) { this.donem = e.target.value; e.target.blur(); this.ciz(); return; }
    const s = e.target.closest('[data-ic-durum]'); if (!s) return;
    const id = s.closest('[data-ic]').dataset.ic; this.yaz(id, { durum: s.value }); kaydet(); this.ciz(); this.alan.querySelector(`[data-ic="${CSS.escape(id)}"] [data-ic-durum]`)?.focus();
  }
  tikla(e) { const b = e.target.closest('[data-ic-ac]'); if (b) this.#pencere(b.closest('[data-ic]').dataset.ic); }
  #pencere(id) {
    const x = this.liste().find(q => q.o.id === id); if (!x) return; const k = x.k || {}, T = this.constructor;
    dialogAc(`${adSoyad(x.o)} · ${this.secili} kaydı`, `<p class="muted">Şimdiki sınıfı: <b>${esc(sinifAdi(x.c, true))}</b></p><div class="form-grid">
        <label>Geçeceği sınıf<select id="icHedef">${[...new Set([...S.seviyeler, x.hedef])].map(v => opt(v, seviyeAdi(v), v === x.hedef)).join('')}</select></label>
        <label>Kayıt durumu<select id="icDurum">${T.DURUM.map(d => opt(d, d, d === x.durum)).join('')}</select></label>
        <label>Takip (arama) tarihi<input type="date" id="icTakip" value="${esc(k.takip || '')}"></label>
        <label>Sorumlu<select id="icSorumlu">${opt('', '— (sorumlu yok)', !k.sorumlu)}${S.personel.map(p => opt(p.id, p.ad, p.id === k.sorumlu)).join('')}</select></label></div>
      <label class="crm-tam">Not<textarea id="icNot" rows="3" maxlength="1000" placeholder="ör. Veliyle konuşuldu, ücret bilgisi istedi">${esc(k.not || '')}</textarea></label>`, [
      { ad: 'Vazgeç' }, { ad: 'Kaydet', primary: true, tikla: () => { this.yaz(id, { hedef: $('#icHedef').value === T.sonrakiSinif(x.c.seviye) ? '' : $('#icHedef').value, durum: $('#icDurum').value, takip: $('#icTakip').value, sorumlu: $('#icSorumlu').value, not: $('#icNot').value.trim() }); kaydet(); this.ciz(); toast('İç kayıt kaydedildi.'); } }]);
  }
  excel() {
    const wb = XLSX.utils.book_new(), s = siraUygula('ickayit', this.#suzulmus(this.liste())).map(x => ({ 'Öğrenci no': x.o.no || '', 'Öğrenci': adSoyad(x.o), 'Şimdiki sınıfı': sinifAdi(x.c, true), 'Geçeceği sınıf': seviyeAdi(x.hedef), 'Öğretim yılı': this.secili, 'Kayıt durumu': x.durum, 'Takip tarihi': x.k?.takip || '', 'Sorumlu': personelBul(x.k?.sorumlu)?.ad || '', 'Not': x.k?.not || '' }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(s.length ? s : [{}]), 'İç Kayıtlar'); excelIndir(wb, `Ic_Kayitlar_${this.secili}.xlsx`);
  }
};

const DisKayitlar = new class extends KayitSayfasi {
  constructor() { super('#crmDisAlan'); }
  #suzulmus() { const a = norm(this.suz.ara), { sinif, durum } = this.suz; return (S.adaylar || []).filter(x => (!sinif || String(x.seviye || '') === sinif) && (!durum || (durum === 'takip' ? adayGecikti(x) : durum === 'surec' ? CRM_ASAMA_ACIK.includes(x.asama) : x.asama === durum)) && (!a || norm([x.ad, x.veli, x.tel, x.kaynak, x.not].join(' ')).includes(a))); }
  #iskelet() {
    if ($('#disListe')) return;
    this.alan.innerHTML = `<div class="kaynak-baslik ky-bas"><h2>Dışarıdan gelebilecek öğrenciler</h2></div><div class="an-kpiler" id="disKpi"></div><div class="card" id="disOzet"></div>
      <div class="card filtre-satir crm-filtre"><label>Kayıt olacağı sınıf<select data-ky="sinif"></select></label><label>Aşama<select data-ky="durum"></select></label>
        <label class="genis">Ara<input data-ky="ara" type="search" placeholder="öğrenci, veli, telefon, kaynak, not"></label></div><div id="disListe"></div>`;
  }
  ciz() {
    this.#iskelet(); const Y = KayitSayfasi.yuzde, K = KayitSayfasi.kutu, tum = S.adaylar || [], l = siraUygula('aday', this.#suzulmus()), say = (d, q = tum) => q.filter(a => a.asama === d).length, surec = q => q.filter(a => CRM_ASAMA_ACIK.includes(a.asama)).length, kayit = say('Kayıt oldu'), kayip = say('Kaybedildi'), gec = tum.filter(adayGecikti).length;
    $('#disKpi').innerHTML = K('--m-crm', 'Potansiyel öğrenci', surec(tum), 'görüşmesi süren aday') + K('--g-2', 'Ön kayıt yaptıran', say('Ön kayıt'), 'kesin kayda en yakın adaylar') + K('--g-up', 'Kayıt olan', kayit, `kayıt oranı ${Y(kayit, kayit + kayip)}`)
      + K('--g-down', 'Kaybedilen', kayip, kayip ? 'nedenleri aday kayıt hunisinde' : 'henüz yok') + K(gec ? '--g-down' : '--g-up', 'Takip günü gelen', gec, gec ? 'aranması gereken aday' : 'geciken aday yok');
    const g = [...Istatistik.grupla(tum, a => String(a.seviye || ''))].sort((a, b) => (a[0] ? 0 : 1) - (b[0] ? 0 : 1) || konuSeviyeSira(a[0]) - konuSeviyeSira(b[0]));
    $('#disOzet').innerHTML = `<h3>Hangi sınıfa kaç kayıt gelebilir?</h3>${g.length ? `<div class="tablewrap"><table><tr><th>Kayıt olacağı sınıf</th><th class="sag">Potansiyel</th><th class="sag">Ön kayıt</th><th class="sag">Kayıt oldu</th><th class="sag">Kaybedildi</th><th class="sag">Kayıt oranı</th></tr>${g.map(([s, q]) => `<tr><td><b>${s ? esc(seviyeAdi(s)) : 'Sınıfı yazılmamış'}</b></td><td class="sag">${surec(q)}</td><td class="sag">${say('Ön kayıt', q)}</td><td class="sag">${say('Kayıt oldu', q)}</td><td class="sag">${say('Kaybedildi', q)}</td><td class="sag">${Y(say('Kayıt oldu', q), say('Kayıt oldu', q) + say('Kaybedildi', q))}</td></tr>`).join('')}</table></div><p class="muted small">Potansiyel sayısına ön kayıtlar da dahildir. Kayıt oranı, sonucu belli olan adaylardan kayıt olanların payıdır.</p>` : '<p class="muted">Aday eklenince burada görünür.</p>'}`;
    this.secenek('sinif', opt('', 'Bütün sınıflar', !this.suz.sinif) + g.filter(x => x[0]).map(([s]) => opt(s, seviyeAdi(s), this.suz.sinif === s)).join(''));
    this.secenek('durum', opt('', 'Hepsi', !this.suz.durum) + opt('surec', 'Görüşmesi sürenler', this.suz.durum === 'surec') + opt('takip', 'Takip günü gelen', this.suz.durum === 'takip') + CRM_ASAMALAR.map(d => opt(d, d, this.suz.durum === d)).join(''));
    if (tum.length) siralaYerlestir('aday', '#disListe');
    $('#disListe').innerHTML = !tum.length ? '<div class="card bos-durum"><h3>Henüz dış kayıt yok</h3><p class="muted">Kurumu arayan, tanıtıma gelen ya da deneme sınavına giren öğrencileri “+ Yeni aday” ile ekleyin. Aday kayıt hunisinde de görünürler.</p></div>' : !l.length ? '<div class="card"><p class="muted">Bu filtrelere uyan aday yok.</p></div>'
      : `<div class="card"><div class="tablewrap"><table class="ky-tablo"><tr><th>Öğrenci</th><th>Veli / telefon</th><th>Kayıt olacağı sınıf</th><th>Nereden duydu</th><th>Aşama</th><th>Takip</th><th></th></tr>${l.slice(0, this.goster).map(a => `<tr data-dis="${esc(a.id)}"><td><b>${esc(a.ad || 'Adsız')}</b></td><td>${esc([a.veli, a.tel].filter(Boolean).join(' · '))}</td><td>${a.seviye ? esc(seviyeAdi(a.seviye)) : '—'}</td><td>${esc(a.kaynak || '—')}</td>
        <td><select data-dis-asama style="--k:var(${a.asama === 'Kayıt oldu' ? '--g-up' : a.asama === 'Kaybedildi' ? '--g-down' : '--g-1'})" aria-label="${esc(a.ad || 'Aday')} aşaması">${CRM_ASAMALAR.map(d => opt(d, d, d === a.asama)).join('')}</select></td><td class="${adayGecikti(a) ? 'crm-gec' : ''}">${a.takip && CRM_ASAMA_ACIK.includes(a.asama) ? tarihTr(a.takip) : '—'}</td><td class="sag"><button type="button" class="btn small" data-dis-ac>Aç</button></td></tr>`).join('')}</table></div>${this.devamHtml(l.length)}</div>`;
  }
  degis(e) {
    const s = e.target.closest('[data-dis-asama]'), a = s && adayBul(s.closest('[data-dis]').dataset.dis); if (!a) return;
    if (s.value === 'Kaybedildi') { s.value = a.asama; crmAdayDialog(a); $('#adAsama').value = 'Kaybedildi'; $('#adAsama').dispatchEvent(new Event('change')); return; }   // kayıp nedeni sorulur
    adayAsamaYap(a, s.value); kaydet(); cizCrm(); this.alan.querySelector(`[data-dis="${CSS.escape(a.id)}"] [data-dis-asama]`)?.focus();
    if (a.asama === 'Kayıt oldu') toast(`${a.ad} kayıt oldu.${a.ogrId ? '' : ' Öğrenciyi Rehberlik → Öğrenciler listesine eklemeyi unutmayın.'}`, 4500);
  }
  tikla(e) { const b = e.target.closest('[data-dis-ac]'); if (b) crmAdayDialog(adayBul(b.closest('[data-dis]').dataset.dis)); }
  excel() { crmAdayExcel(siraUygula('aday', this.#suzulmus()), 'Dış Kayıtlar', `Dis_Kayitlar_${bugun()}.xlsx`); }
};
