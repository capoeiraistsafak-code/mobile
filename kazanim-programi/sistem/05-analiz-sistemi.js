/* Kritik Kazanım Takip · Soyut AnalizSistemi: dört sistemin (öğrenci, personel, müşteri, yönetim) ortak davranışı
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

/** Ekran seçimleri (açık sekme, işaretli sorular): veri değildir; ayrı tutulur ki seçim değişince hesaplar yenilenmesin. */
class EkranDurumu {
  static #AD = 'kt-sistem'; static #v = null;
  static #oku() { if (!this.#v) { try { this.#v = JSON.parse(localStorage.getItem(this.#AD) || '{}') || {}; } catch (e) { this.#v = {}; } } return this.#v; }
  static al(k, yedek) { return this.#oku()[k] ?? yedek; }
  static yaz(k, d) { this.#oku()[k] = d; try { localStorage.setItem(this.#AD, JSON.stringify(this.#v)); } catch (e) { /* kapalıysa yalnız bu oturumda */ } }
}

/** Soruların deposu. S.sorular = {analiz: [...], personel: [...], …, gorulen: {analiz: [kod]}, ayar: {ucret}} */
class SoruDeposu {
  static get #kok() { if (!S.sorular || typeof S.sorular !== 'object' || Array.isArray(S.sorular)) S.sorular = {}; S.sorular.gorulen ||= {}; S.sorular.ayar ||= {}; return S.sorular; }
  static ayar(k, yedek) { return SoruDeposu.#kok.ayar[k] ?? yedek; }
  static ayarYaz(k, v) { SoruDeposu.#kok.ayar[k] = v; kaydet(); }
  /** Sistemin soruları. Yeni gelen hazır sorular bir kez kendiliğinden eklenir; kullanıcının sildiği geri gelmez. */
  static liste(sistem) {
    const k = SoruDeposu.#kok, kod = sistem.kod; let degisti = false;
    if (!Array.isArray(k[kod])) { k[kod] = []; degisti = true; }
    if (kod === 'analiz' && Array.isArray(S.ayarlar.problemler)) {   // eski “Problemler” kayıtları buraya taşınır
      k.analiz.unshift(...S.ayarlar.problemler.filter(q => !k.analiz.some(x => x.id === q.id)));
      (k.gorulen.analiz ||= []).push('bos'); delete S.ayarlar.problemler; degisti = true;
    }
    const g = (k.gorulen[kod] ||= []);
    sistem.yontemler.filter(y => !g.includes(y.kod)).forEach(y => { g.push(y.kod); if (!k[kod].some(q => q.kod === y.kod)) k[kod].push(SoruDeposu.#hazir(y)); degisti = true; });
    if (degisti) kaydet();
    return k[kod];
  }
  static #hazir(y) { return { id: y.kod, soru: y.soru, aciklama: y.aciklama, kod: y.kod }; }
  static eksikHazirlar(sistem) { const l = SoruDeposu.liste(sistem); return sistem.yontemler.filter(y => !l.some(q => q.kod === y.kod)); }
  static hazirlariGetir(sistem) { const l = SoruDeposu.liste(sistem); SoruDeposu.eksikHazirlar(sistem).forEach(y => l.push({ ...SoruDeposu.#hazir(y), id: l.some(q => q.id === y.kod) ? uid() : y.kod })); kaydet(); }
  static ekle(sistem, q) { const y = { id: uid(), ...q }; SoruDeposu.liste(sistem).push(y); kaydet(); return y; }
  static guncelle(sistem, id, q) { const x = SoruDeposu.liste(sistem).find(s => s.id === id); if (x) { Object.assign(x, q); kaydet(); } }
  static sil(sistem, id) { const k = SoruDeposu.#kok; k[sistem.kod] = SoruDeposu.liste(sistem).filter(x => x.id !== id); kaydet(); }
}

/** Dört sistemin ortak atası: üst sekmeler, Problemler ekranı, soru ekleme / silme, rapor ve Anket sonuçları burada BİR kez yazılır.
 *  Alt sınıf yalnız kendine özgü olanı yazar: hangi sorular (yontemler), hangi veri (baglam), hangi ölçüler (gosterge). */
class AnalizSistemi extends Soyut {
  static SEKMELER = Object.freeze([['genel', 'Genel analiz', '<path d="M4 20h16M6 16l4-5 3 3 5-7"/>'], ['problem', 'Problemler', '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/>'], ['anket', 'Anket sonuçları', '<path d="M7 4h10v16H7zM10 8h4M10 12h4M10 16h2"/>']]);
  #kod; #ad; #yontemler = null; #serbest = null; #anket = null; #panel = null;
  constructor(kod, ad) { super(AnalizSistemi); this.#kod = kod; this.#ad = ad; }
  get kod() { return this.#kod; }
  get ad() { return this.#ad; }
  // --- Alt sınıfın yazacakları ---
  _yontemListesi() { return this._soyut('_yontemListesi'); }
  /** Hesapların kullandığı veri: {anahtar, …}. genel = true: ekrandaki süzgeçler yok sayılır (öbür sistemler böyle ister). */
  baglam(genel = false) { return this._soyut('baglam'); }
  get gosterge() { return this._soyut('gosterge'); }
  get sablonlar() { return ANKET_SABLONLARI.filter(s => s.sistem === this.kod); }
  kapsam() { return 'Bütün kurum'; }
  /** Raporda her soru kaç dilimde basılsın? (Öğrenci: her ders ayrı) → [{k, ad}] */
  _raporDilimleri() { return null; }
  _dilimIle(k, fn) { return fn(); }
  _raporDonem() { return { ad: 'Durum raporu', aralik: tarihTr(bugun()) }; }
  _genelCiz() { return this._soyut('_genelCiz'); }
  // --- Ortak davranış ---
  get yontemler() { return this.#yontemler ||= this._yontemListesi().map(y => CEVAPLANABILIR.denetle(y)); }
  yontem(kod) { return kod === 'serbest' ? (this.#serbest ||= new SerbestSoru(this)) : this.yontemler.find(y => y.kod === kod) || null; }
  get sorular() { return SoruDeposu.liste(this); }
  get anketEkrani() { return this.#anket ||= new AnketEkrani(this); }
  get sekme() { const s = EkranDurumu.al('sekme-' + this.kod, 'genel'); return AnalizSistemi.SEKMELER.some(x => x[0] === s) ? s : 'genel'; }
  set sekme(s) { EkranDurumu.yaz('sekme-' + this.kod, s); }
  get secili() { const l = this.sorular, s = EkranDurumu.al('soru-' + this.kod, null); return Array.isArray(s) ? l.filter(q => s.includes(q.id)) : l.slice(0, 1); }
  set secili(ids) { EkranDurumu.yaz('soru-' + this.kod, ids); }
  get modul() { return $('#modul-' + this.kod); }
  get _panel() { return this.#panel ||= (() => { const d = document.createElement('div'); d.className = 'sis-panel'; this.modul.appendChild(d); return d; })(); }
  /** Sekme “Genel analiz” değilse ekranı çizer ve true döner (bölümün kendi çizimi atlanır). */
  ciz() {
    const s = this.sekme, m = this.modul;
    if (s === 'genel') delete m.dataset.sis; else m.dataset.sis = s;
    AnalizSistemi.sekmeleriCiz(this);
    if (s === 'genel') { if (this._panel.id !== 'anIcerik') this._panel.innerHTML = ''; return false; }
    this._panel.innerHTML = s === 'problem' ? this.problemlerHtml() : this.anketEkrani.html();
    if (s === 'problem') this.#cevaplariCiz(); else this.#parcali.iptal();
    return true;
  }
  #parcali = new ParcaliIs();
  /** Soruların cevapları sırayla hesaplanır: uzun sürerse ekran arada boyanır, program gezilebilir kalır. */
  #cevaplariCiz() {
    const b = this.baglam();
    this.#parcali.baslat([...this._panel.querySelectorAll('[data-cevap]')].map(k => () => { const q = this.sorular.find(x => x.id === k.dataset.cevap), y = q && this.yontem(q.kod); if (y && k.isConnected) k.innerHTML = y.html(b, q.param); }));
  }
  yenile() { if (aktifModul === this.kod) this._genelCiz(); }
  static sekmeleriCiz(sis) {
    const n = $('#anSekmeler'); n.setAttribute('aria-label', `${sis.ad} sekmeleri`); n.dataset.sistem = sis.kod;
    n.innerHTML = AnalizSistemi.SEKMELER.map(([k, ad, ikon]) => `<button type="button" data-an-ust="${k}" class="${sis.sekme === k ? 'active' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${ikon}</svg>${ad}</button>`).join('');
  }
  #yontemAd(q) { return q.kod === 'serbest' ? 'Kendi ölçünüz' : this.yontem(q.kod) ? 'Hazır analiz' : 'Cevap yöntemi seçilmedi'; }
  problemlerHtml() {
    const l = this.sorular, sec = this.secili, eksik = SoruDeposu.eksikHazirlar(this).length;
    return `<div class="card soru-kart"><div class="problem-bas"><div><h2>Sorular</h2><p class="muted">Cevabını görmek istediğiniz soruları işaretleyin. Cevaplar kayıtlı verilerinizden hesaplanır; anket sonuçları da katılır.</p></div>
      <div class="toolbar"><button type="button" class="btn" data-soru-ekle>+ Soru ekle</button>${eksik ? `<button type="button" class="btn" data-sis="hazir-getir">Silinen hazır soruları geri getir (${eksik})</button>` : ''}<button type="button" class="btn primary kutu-yazdir" data-sis="rapor" ${sec.length ? '' : 'disabled'}>🖨 Seçili soruların raporunu yazdır (PDF)</button></div></div>
      ${l.length ? `<ul class="soru-liste sis-soru-liste">${l.map((q, i) => `<li class="${sec.includes(q) ? 'secili' : ''}"><label><input type="checkbox" data-soru-sec="${esc(q.id)}" ${sec.includes(q) ? 'checked' : ''}><span><small>Soru ${i + 1} · ${esc(this.#yontemAd(q))}</small><b>${esc(q.soru)}</b></span></label>
        <span class="soru-eylem"><button type="button" class="btn small" data-soru-duz="${esc(q.id)}">Düzenle</button><button type="button" class="sil-x" data-soru-sil="${esc(q.id)}" title="Soruyu sil" aria-label="Soruyu sil">×</button></span></li>`).join('')}</ul>` : '<p class="muted">Henüz soru yok. “+ Soru ekle” ile ekleyin.</p>'}</div>
      ${!sec.length && l.length ? '<p class="muted">Bir ya da daha çok soru işaretleyin.</p>' : ''}
      ${sec.map(q => { const y = this.yontem(q.kod); return `<div class="card problem-kart"><div class="problem-bas"><div><small>Soru ${l.indexOf(q) + 1} · ${esc(this.kapsam())}</small><h2>${esc(q.soru)}</h2>${q.aciklama ? `<p class="muted">${esc(q.aciklama)}</p>` : ''}</div>${y ? `<button type="button" class="btn small kutu-yazdir" data-sis="rapor" data-id="${esc(q.id)}">🖨 Bu sorunun raporunu yazdır (PDF)</button>` : ''}</div>
        ${y ? `<div data-cevap="${esc(q.id)}"><p class="muted">Hesaplanıyor…</p></div>` : '<div class="soru-bos"><b>Bu soru için cevap yöntemi seçilmedi.</b><p class="muted">“Düzenle” ile hazır bir analiz seçin ya da kendi ölçünüzü kurun.</p></div>'}</div>`; }).join('')}`;
  }
  // --- Soru ekleme / düzenleme / silme ---
  soruDialog(id = '') {
    const q = this.sorular.find(x => x.id === id) || { soru: '', aciklama: '', kod: 'serbest', param: null }, g = this.gosterge, p = q.param || {}, oneri = id ? [] : SoruOnerici.oner(this, this.baglam());
    const olcu = (n, ad, sec, bos) => `<label>${ad}<select id="${n}">${bos ? opt('', bos, !sec) : ''}${g.olculer.map(o => opt(o.k, o.ad, o.k === sec)).join('')}</select></label>`;
    dialogAc(id ? 'Soruyu düzenle' : 'Soru ekle', `<div class="rapor-form">
      ${oneri.length ? `<fieldset><legend>Verilerinizden çıkan sorular</legend><div class="sis-oneriler">${oneri.map((o, i) => `<button type="button" data-oneri="${i}"><b>${esc(o.soru)}</b><small>${esc(o.neden)}</small></button>`).join('')}</div></fieldset>` : ''}
      <label class="blok">Soru<input type="text" id="soruMetin" maxlength="200" value="${esc(q.soru)}" placeholder="Örn. ${esc(g.ornek || 'Hangi grupta sonuç neden düşük?')}"></label>
      <label class="blok">Açıklama (isteğe bağlı)<textarea id="soruAciklama" rows="2" maxlength="600" placeholder="Bu soruyla neyi öğrenmek istiyorsunuz?">${esc(q.aciklama || '')}</textarea></label>
      <label class="blok">Cevap nasıl bulunsun?<select id="soruKod">${opt('serbest', 'Kendi ölçümü kuracağım', q.kod === 'serbest')}<optgroup label="Hazır analizler">${this.yontemler.map(y => opt(y.kod, y.soru, q.kod === y.kod)).join('')}</optgroup>${opt('', 'Şimdilik cevapsız kalsın', !q.kod)}</select></label>
      <div class="form-grid" id="soruSerbest" ${q.kod === 'serbest' ? '' : 'hidden'}>${olcu('soruOlcu', 'Neyi ölçelim?', p.olcu)}<label>Neye göre karşılaştıralım?<select id="soruKirilim">${g.kirilimlar.map(k => opt(k.k, k.ad, k.k === p.kirilim)).join('')}</select></label>${olcu('soruOlcu2', 'Bununla ilişkisi var mı? (isteğe bağlı)', p.olcu2, 'Bakma')}</div></div>`, [
      { ad: 'Vazgeç' }, { ad: 'Kaydet', primary: true, tikla: () => {
        const soru = $('#soruMetin').value.trim(); if (!soru) { toast('Soruyu yazın.'); return false; }
        const kod = $('#soruKod').value, k = { soru, aciklama: $('#soruAciklama').value.trim(), kod, param: kod === 'serbest' ? { olcu: $('#soruOlcu').value, kirilim: $('#soruKirilim').value, olcu2: $('#soruOlcu2').value } : null };
        const seciliIds = this.secili.map(x => x.id);
        if (id) SoruDeposu.guncelle(this, id, k); else this.secili = [...seciliIds, SoruDeposu.ekle(this, k).id];
        this.yenile(); toast(id ? 'Soru güncellendi.' : 'Soru eklendi; cevabı en altta.');
      } }]);
    $('#soruKod').addEventListener('change', e => { $('#soruSerbest').hidden = e.target.value !== 'serbest'; });
    $$('#dlgIcerik [data-oneri]').forEach(b => b.addEventListener('click', () => { const o = oneri[+b.dataset.oneri]; $('#soruMetin').value = o.soru; $('#soruKod').value = 'serbest'; $('#soruSerbest').hidden = false; $('#soruOlcu').value = o.param.olcu; $('#soruKirilim').value = o.param.kirilim; $$('#dlgIcerik [data-oneri]').forEach(x => x.classList.toggle('active', x === b)); }));
  }
  soruSil(id) { const q = this.sorular.find(x => x.id === id); if (q) onayla(`“${q.soru}” sorusu silinsin mi?`, () => { this.secili = this.secili.map(x => x.id).filter(x => x !== id); SoruDeposu.sil(this, id); this.yenile(); toast('Soru silindi.'); }); }
  // --- PDF raporu ---
  raporAc(ids = null) {
    const sec = ids || this.secili.map(q => q.id), dl = this._raporDilimleri(), v = raporSecim['sis-' + this.kod] || { dilim: dl ? [dl[0].k] : [], yon: 'dikey' };
    dialogAc('Problem raporu · Yazdır (PDF)', `<div class="rapor-form"><p class="muted small">Kapsam: <b>${esc(this.kapsam())}</b></p>
      <fieldset><legend>1. Sorular</legend>${hepsiDugmeleri('[name="soru"]')}<div class="rapor-liste tek">${this.sorular.map((q, i) => raporKutu('soru', q.id, `<b>Soru ${i + 1}:</b> ${esc(q.soru)}`, sec.includes(q.id))).join('')}</div></fieldset>
      ${dl ? `<fieldset><legend>2. Dersler (her ders ayrı sayfada)</legend>${hepsiDugmeleri('[name="dilim"]')}<div class="rapor-liste">${dl.map(d => raporKutu('dilim', d.k, esc(d.ad), v.dilim.includes(d.k))).join('')}</div></fieldset>` : ''}
      <div class="rapor-satir">${raporSecenek('yon', 'Sayfa yönü', [['dikey', 'Dikey (A4)'], ['yatay', 'Yatay (A4)']], v.yon)}</div></div>`, [
      { ad: 'Vazgeç' }, { ad: 'Önizle', tikla: () => this.#raporBas(true) }, ...(ARTIFACT ? [] : [{ ad: 'PDF olarak kaydet / Yazdır', primary: true, tikla: () => this.#raporBas(false) }])]);
  }
  #raporBas(onizle) {
    const r = raporOku(), ids = r.kutular('soru'), dl = this._raporDilimleri(), dilim = dl ? r.kutular('dilim') : [''], yon = r.deger('yon');
    if (!ids.length) { toast('En az bir soru seçin.'); return false; }
    if (!dilim.length) { toast('En az bir ders seçin.'); return false; }
    raporSecim['sis-' + this.kod] = { dilim, yon };
    const l = this.sorular, html = l.filter(q => ids.includes(q.id)).flatMap(q => dilim.map(d => this._dilimIle(d, () => {
      const y = this.yontem(q.kod), govde = y ? `<section class="rapor-bos rapor-bos-tek">${y.html(this.baglam(), q.param, true)}</section>` : '<p class="muted">Bu soru için cevap yöntemi seçilmedi.</p>';
      return `<article class="rapor-sayfa">${raporBas(`${this.ad} · Problem raporu · Soru ${l.indexOf(q) + 1}`, q.soru, [dl && dl.find(x => x.k === d)?.ad, this.kapsam()].filter(Boolean).map(esc).join(' · '), this._raporDonem())}${govde}</article>`;
    }))).join('');
    if (onizle) { raporOnizle('Problem raporu · Önizleme', html, yon, () => this.raporAc(ids)); return false; }
    setTimeout(() => yazdir(`${raporYon(yon)}<div class="rapor">${html}</div>`, `Problem Raporu - ${tarihTr(bugun())}`), 0);
  }
  // --- Olaylar (dört sistem için tek dinleyici) ---
  tikla(e) {
    const t = e.target, ek = t.closest('[data-soru-ekle]'), du = t.closest('[data-soru-duz]'), si = t.closest('[data-soru-sil]'), d = t.closest('[data-sis]');
    if (ek) return this.soruDialog();
    if (du) return this.soruDialog(du.dataset.soruDuz);
    if (si) return this.soruSil(si.dataset.soruSil);
    if (!d || d.tagName !== 'BUTTON') return;
    const k = d.dataset.sis;
    if (k === 'rapor') this.raporAc(d.dataset.id ? [d.dataset.id] : null);
    else if (k === 'hazir-getir') { SoruDeposu.hazirlariGetir(this); this.yenile(); }
    else if (k === 'eylem') mssEylemDialog(null, { baslik: d.dataset.baslik, not: `${this.ad}: ${d.dataset.not}`, kategori: this._eylemKategori });
    else this.anketEkrani.eylem(k, d);
  }
  get _eylemKategori() { return 'Diğer'; }
  degis(e) {
    const t = e.target;
    if (t.dataset.soruSec != null) { const l = this.secili.map(q => q.id).filter(x => x !== t.dataset.soruSec); if (t.checked) l.push(t.dataset.soruSec); this.secili = l; this.yenile(); }
    else if (t.dataset.sisAnket) this.anketEkrani.sec(t.dataset.sisAnket);
    else if (t.dataset.sisAyar) { const v = parseFloat(t.value); SoruDeposu.ayarYaz(t.dataset.sisAyar, Number.isFinite(v) && v >= 0 ? v : 0); this.yenile(); }
    else if (t.matches('[data-sis-excel]') && t.files[0]) { const f = t.files[0]; t.value = ''; this.anketEkrani.excelYukle(f); }
  }
}

/** Sistemlerin kaydı. Yeni bir sistem eklemek: AnalizSistemi'nden türet, Sistemler.kaydol(new …) yaz. */
const Sistemler = {
  _l: new Map(),
  kaydol(s) { this._l.set(s.kod, ANALIZ_SISTEMI.denetle(s)); return s; },
  al(kod) { return this._l.get(kod); },
  get hepsi() { return [...this._l.values()]; },
  ciz(kod) { return !!this._l.get(kod)?.ciz(); },
  olaylar() {
    $('#anSekmeler').addEventListener('click', e => { const b = e.target.closest('[data-an-ust]'), s = this.al(aktifModul); if (b && s) { s.sekme = b.dataset.anUst; s._genelCiz(true); } });
    this.hepsi.forEach(s => { s.modul.addEventListener('click', e => s.tikla(e)); s.modul.addEventListener('change', e => s.degis(e)); });
  },
};
