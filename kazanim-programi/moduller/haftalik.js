/* İşlenmiş konuları hafta hafta sıralama modülü
 * ---------------------------------------------------------------------------
 * Ayrı bir modüldür: programa yalnız Moduller.kaydet(HaftalikModul) ile takılır.
 * Silmek için bu dosyayı ve index.html'deki <script src="moduller/haftalik.js"> satırını silmek yeterlidir.
 *
 * Ne yapar: Eşleştirmede "işlendi" işaretlenen konuları, okulların açılış tarihinden bugüne kadarki
 * ders haftalarına (tatil haftaları hariç) listedeki sırasıyla eşit dağıtır. Öğrenci Gelişim Analizi'nde
 * "Haftalık" açıkken her sınav, o sınavın haftasından ÖNCEKİ haftalarda işlenen konulara göre değerlendirilir.
 * Kendi verisi S.ayarlar.haftalik altındadır; program bu alanı okumaz.
 */
const HaftalikModul = {
  ad: 'İşlenmiş konuları hafta hafta sıralama modülü',
  VARSAYILAN: {
    acik: false,
    acilis: '2026-09-14',   // MEB 2026–2027 çalışma takvimi: okulların açılışı
    tatiller: [{ bas: '2026-11-16', bit: '2026-11-20' }, { bas: '2027-01-25', bit: '2027-02-05' }],
    birlesik: {},           // norm(ders) → true: TYT ve AYT birleşik (önce TYT, sonra AYT); yoksa ayrı ayrı (paralel)
    gelisim: true,          // Öğrenci Gelişim Analizi'ndeki "Haftalık" tuşu
  },
  _onb: { k: '', p: null },

  /** Modülün ayarları (eksikler varsayılanla doldurulur). */
  ayar() {
    const v = this.VARSAYILAN;
    const a = (S.ayarlar.haftalik = S.ayarlar.haftalik && typeof S.ayarlar.haftalik === 'object' ? S.ayarlar.haftalik : {});
    if (typeof a.acik !== 'boolean') a.acik = v.acik;
    if (typeof a.acilis !== 'string') a.acilis = v.acilis;
    if (!Array.isArray(a.tatiller)) a.tatiller = v.tatiller.map(t => ({ ...t }));
    if (!a.birlesik || typeof a.birlesik !== 'object') a.birlesik = {};
    if (typeof a.gelisim !== 'boolean') a.gelisim = v.gelisim;
    return a;
  },

  // --- Tarih yardımcıları (YYYY-MM-DD, saat dilimi kaymasın diye UTC) ---
  _gun(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '')); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) : NaN; },
  _iso(ms) { return new Date(ms).toISOString().slice(0, 10); },
  /** Tarihin içinde bulunduğu haftanın Pazartesisi. */
  pazartesi(iso) { const g = this._gun(iso); if (isNaN(g)) return ''; const d = (new Date(g).getUTCDay() + 6) % 7; return this._iso(g - d * 864e5); },

  /** Açılıştan bugüne ders haftalarının Pazartesileri. Pazartesi–Cuma günlerinin hepsi tatildeyse hafta sayılmaz. */
  haftalar(acilis, bugunISO, tatiller = []) {
    const bas = this._gun(this.pazartesi(acilis)), son = this._gun(this.pazartesi(bugunISO));
    if (isNaN(bas) || isNaN(son) || bas > son) return [];
    const tl = (tatiller || []).map(t => [this._gun(t.bas), this._gun(t.bit)]).filter(([a, b]) => !isNaN(a) && !isNaN(b));
    const tatilde = g => tl.some(([a, b]) => g >= a && g <= b);
    const l = [];
    for (let g = bas; g <= son; g += 7 * 864e5) {
      let hepsi = true;
      for (let i = 0; i < 5; i++) if (!tatilde(g + i * 864e5)) { hepsi = false; break; }
      if (!hepsi) l.push(this._iso(g));
    }
    return l;
  },

  /** n konuyu W haftaya sırayla eşit dağıtır: i. konunun hafta sırası. */
  dagit(n, W) { return Array.from({ length: n }, (_, i) => Math.floor(i * W / n)); },

  /** Dağıtım planı (her seferinde işaretli konulardan hesaplanır, saklanmaz). */
  plan(bugunISO = bugun()) {
    const a = this.ayar();
    const k = veriSurum + '|' + bugunISO + '|' + JSON.stringify(a);
    if (this._onb.k === k) return this._onb.p;
    const haftalar = this.haftalar(a.acilis, bugunISO, a.tatiller), W = haftalar.length;
    // İşaretli konular, ders ve seviye (liste) başına, listedeki sırasıyla
    const dersler = new Map();
    S.konular.forEach((t, i) => {
      if (t.ornek || !konuIslendiMi(t)) return;
      const d = norm(t.ders);
      if (!dersler.has(d)) dersler.set(d, { ders: t.ders, sev: new Map() });
      const sv = String(t.seviye || ''), m = dersler.get(d).sev;
      if (!m.has(sv)) m.set(sv, []);
      m.get(sv).push({ t, s: t.sira ?? i, i });
    });
    const sirala = l => l.sort((x, y) => x.s - y.s || x.i - y.i).map(x => x.t);
    const hatlar = [];
    for (const [d, { ders, sev }] of dersler) {
      const sevler = [...sev.keys()];
      const ayt = sevler.filter(s => /^AYT/.test(s));
      if (a.birlesik[d] && sev.has('TYT') && ayt.length) {
        // AYT Sayısal / Eşit Ağırlık listelerinde aynı konu tekrar eder: AYT içinde bir kez (TYT'deki aynı adlı konu ayrı konudur)
        const gor = new Set(), l = sirala(sev.get('TYT'));
        ayt.flatMap(s => sirala(sev.get(s))).forEach(t => { const n = norm(t.ad); if (!gor.has(n)) { gor.add(n); l.push(t); } });
        hatlar.push({ ders, ad: 'TYT + AYT', konular: l });
        sevler.filter(s => s !== 'TYT' && !ayt.includes(s)).forEach(s => hatlar.push({ ders, ad: this._sevAd(s), konular: sirala(sev.get(s)) }));
      } else sevler.forEach(s => hatlar.push({ ders, ad: this._sevAd(s), konular: sirala(sev.get(s)) }));
    }
    const konuHafta = new Map(), dersHafta = new Map();
    const enErken = (m, key, h) => { if (h && (!m.has(key) || h < m.get(key))) m.set(key, h); };
    hatlar.forEach(h => {
      const idx = this.dagit(h.konular.length, W);
      h.konular = h.konular.map((t, i) => ({ t, hafta: W ? haftalar[idx[i]] : '' }));
      h.konular.forEach(({ t, hafta }) => { enErken(konuHafta, norm(t.ders) + '|' + norm(t.ad), hafta); enErken(dersHafta, norm(t.ders) + '|' + String(t.seviye || ''), hafta); });
    });
    const p = { haftalar, hatlar, konuHafta, dersHafta };
    this._onb = { k, p };
    return p;
  },
  _sevAd(s) { return /^(TYT|AYT)/.test(s) ? s : (typeof seviyeAdi === 'function' ? seviyeAdi(s) : s); },

  // --- Ayarlar kartı ---
  _AYLAR: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  /** "14–18 Eylül" ya da "28 Eylül – 2 Ekim" (Pazartesi–Cuma). */
  haftaYazi(pzt) {
    const g = this._gun(pzt); if (isNaN(g)) return '';
    const a = new Date(g), c = new Date(g + 4 * 864e5), ay = d => this._AYLAR[d.getUTCMonth()];
    return a.getUTCMonth() === c.getUTCMonth() ? `${a.getUTCDate()}–${c.getUTCDate()} ${ay(c)}` : `${a.getUTCDate()} ${ay(a)} – ${c.getUTCDate()} ${ay(c)}`;
  },
  _onizlemeHtml() {
    const p = this.plan(), W = p.haftalar.length;
    if (!W) return '<p class="muted small">Henüz ders haftası yok (açılış tarihi bugünden sonra ya da geçersiz).</p>';
    if (!p.hatlar.length) return `<p class="muted small">${W} ders haftası var; Eşleştirme'de “işlendi” işaretlenen konu yok.</p>`;
    const sira = new Map(p.haftalar.map((h, i) => [h, i + 1]));
    return p.hatlar.map(h => {
      const gr = new Map(); h.konular.forEach(({ t, hafta }) => { if (!gr.has(hafta)) gr.set(hafta, []); gr.get(hafta).push(t.ad); });
      return `<p class="small"><b>${esc(h.ders)} · ${esc(h.ad)}:</b> ${[...gr].map(([hf, l]) => `${sira.get(hf)}. hafta (${this.haftaYazi(hf)}) ${esc(l.join(', '))}`).join('; ')}</p>`;
    }).join('');
  },
  /** Program Ayarlar'ı çizerken çağırır; kart el'in içine çizilir. */
  ayarCiz(el) {
    const a = this.ayar(), acikOnz = !!el.querySelector('#hfOnizleme')?.open;
    // TYT ve AYT konusu olan dersler (ayrı ayrı / birleşik seçimi bunlar için)
    const sv = new Map();
    S.konular.forEach(t => { if (t.ornek) return; const d = norm(t.ders); if (!sv.has(d)) sv.set(d, { ders: t.ders, tyt: false, ayt: false }); const x = sv.get(d); if (t.seviye === 'TYT') x.tyt = true; if (/^AYT/.test(String(t.seviye))) x.ayt = true; });
    const dersler = [...sv].filter(([, x]) => x.tyt && x.ayt).sort((x, y) => cmpTr(x[1].ders, y[1].ders));
    const p = a.acik ? this.plan() : null;
    el.innerHTML = `<h3>${esc(this.ad)}</h3>
      <p class="muted">İşlendi işaretlenen konuları okulların açılışından bugüne kadarki haftalara, listedeki sırasıyla eşit dağıtır.
      Öğrenci Gelişim Analizi'nde “Haftalık” açıkken her sınav, sınav haftasından önceki haftalarda işlenen konulara göre değerlendirilir (cumartesi ya da pazar sınavında o haftanın konuları da sayılır).</p>
      <label class="toggle" for="hfAcik"><input type="checkbox" id="hfAcik" role="switch"${a.acik ? ' checked' : ''}><span class="toggle-bar" aria-hidden="true"></span><span>Modülü aç</span></label>
      ${!a.acik ? '' : `<div class="ayar-form">
        <label>Okulların açılış tarihi<input type="date" id="hfAcilis" value="${esc(a.acilis)}"></label>
      </div>
      <p class="small"><b>Tatiller</b> (bu haftalara konu dağıtılmaz) · <span id="hfHaftaSay">${p.haftalar.length}</span> ders haftası</p>
      ${a.tatiller.map((t, i) => `<div class="ayar-form"><label>Başlangıç<input type="date" data-hf-tatil-bas="${i}" value="${esc(t.bas)}"></label><label>Bitiş<input type="date" data-hf-tatil-bit="${i}" value="${esc(t.bit)}"></label><button type="button" class="btn small danger" style="align-self:end;justify-self:start;margin-bottom:4px" data-hf-tatil-sil="${i}">Sil</button></div>`).join('')}
      <button type="button" class="btn small" id="hfTatilEkle">Tatil ekle</button>
      ${dersler.length ? `<p class="small" style="margin-top:10px"><b>TYT ve AYT</b> (ders ders)</p><div class="ayar-form">${dersler.map(([d, x]) => `<label>${esc(x.ders)}<select data-hf-ders="${esc(d)}"><option value="ayri"${a.birlesik[d] ? '' : ' selected'}>Ayrı ayrı (paralel)</option><option value="birlesik"${a.birlesik[d] ? ' selected' : ''}>Birleşik (önce TYT, sonra AYT)</option></select></label>`).join('')}</div>` : ''}
      <details id="hfOnizleme"${acikOnz ? ' open' : ''}><summary>Önizleme: hangi hafta hangi konu</summary><div id="hfOnizlemeIc">${this._onizlemeHtml()}</div></details>`}`;
    const yenile = () => { kaydet(); this.ayarCiz(el); };
    // Tarih kutuları: kart yeniden çizilmez (klavyeyle yazarken odak kaybolmasın); yalnız hafta sayısı ve önizleme güncellenir
    const tarihYenile = () => { kaydet(); const n = el.querySelector('#hfHaftaSay'), o = el.querySelector('#hfOnizlemeIc'); if (n) n.textContent = this.plan().haftalar.length; if (o) o.innerHTML = this._onizlemeHtml(); };
    el.onchange = e => {
      const x = e.target;
      if (x.id === 'hfAcik') { a.acik = x.checked; if (a.acik) a.gelisim = true; return yenile(); }
      if (x.id === 'hfAcilis') { a.acilis = x.value; return tarihYenile(); }
      if (x.dataset.hfTatilBas != null) { a.tatiller[+x.dataset.hfTatilBas].bas = x.value; return tarihYenile(); }
      if (x.dataset.hfTatilBit != null) { a.tatiller[+x.dataset.hfTatilBit].bit = x.value; return tarihYenile(); }
      if (x.dataset.hfDers != null) { if (x.value === 'birlesik') a.birlesik[x.dataset.hfDers] = true; else delete a.birlesik[x.dataset.hfDers]; return yenile(); }
    };
    el.onclick = e => {
      const sil = e.target.closest('[data-hf-tatil-sil]');
      if (sil) { a.tatiller.splice(+sil.dataset.hfTatilSil, 1); return yenile(); }
      if (e.target.closest('#hfTatilEkle')) { const g = bugun(); a.tatiller.push({ bas: g, bit: g }); return yenile(); }
    };
  },

  // --- Öğrenci Gelişim Analizi ---
  /** Program Gelişim araç çubuğunu çizerken çağırır: modül açıksa "Haftalık" tuşu. */
  gelisimAracCiz(el) {
    const a = this.ayar();
    if (!a.acik) return;
    el.innerHTML = `<span class="seg" role="group" aria-label="Haftalık dağıtım"><button type="button" id="hfGelisim" class="${a.gelisim ? 'active' : ''}" aria-pressed="${a.gelisim}" title="Açıkken her sınav, o sınavın haftasından önceki haftalarda işlenen konulara göre değerlendirilir (Ayarlar → ${esc(this.ad)}).">Haftalık${a.gelisim ? ' ✓' : ''}</button></span>`;
    el.onclick = e => { if (!e.target.closest('#hfGelisim')) return; a.gelisim = !a.gelisim; kaydet(); cizAnalizModul(); };
  },
  /** Öğrenci Analizi, Sınıf Analizi ve Kazanımlar sayfalarındaki "Haftalık" tuşu. Yalnız işlenmiş / işlenmemiş seçilince etkilidir. */
  analizAracCiz(el, onek, yenile) {
    const a = this.ayar(); if (!a.acik) return;
    el.innerHTML = `<span class="seg"><button type="button" class="${a.gelisim ? 'active' : ''}" aria-pressed="${a.gelisim}" title="Açıkken bir konu, sınavın haftasından önce işlendiyse işlenmiş sayılır. Kapalıyken bugüne kadar işlenen bütün konular sayılır.">Haftalık${a.gelisim ? ' ✓' : ''}</button></span>`;
    el.onclick = e => {
      if (!e.target.closest('button')) return; a.gelisim = !a.gelisim; kaydet(); yenile();
      if (islenmeSecimi(onek) === 'tum') toast('Haftalık seçimi, “İşlenmiş konular” ya da “İşlenmemiş konular” seçilince listeyi değiştirir.');
    };
  },
  /** Grafiğin altındaki küçük not. */
  gelisimNot() {
    const a = this.ayar();
    return a.acik && a.gelisim && AN.islenme && AN.islenme !== 'tum' ? ' <span class="soru-notu">İşlenmiş konular sınav tarihine göre (haftalık dağıtım).</span>' : '';
  },

  /** Program sorar: bu sınavda bu soru işlenmiş konudan mı? Modül devrede değilse undefined (program kendi cevabını verir).
   *  Kural: konu, haftasının Pazartesisi sınav haftasının Pazartesisinden önceyse işlenmiş sayılır.
   *  Cumartesi / Pazar sınavı, biten ders haftasından sonradır: o haftanın konuları da işlenmiş sayılır. */
  soruIslendi(s, q, bugunISO = bugun()) {
    const a = this.ayar();
    if (!a.acik || !a.gelisim || !s || !s.tarih || s.tarihBelirsiz) return undefined;
    let sp = this.pazartesi(s.tarih);
    if (!sp) return undefined;
    const gun = new Date(this._gun(s.tarih)).getUTCDay();
    if (gun === 6 || gun === 0) sp = this._iso(this._gun(sp) + 7 * 864e5);
    const p = this.plan(bugunISO), once = h => !!h && h < sp;
    const konu = (ders, ad) => once(p.konuHafta.get(norm(ders) + '|' + norm(ad)));
    const dersVar = (ders, svSet) => { const d = norm(ders) + '|'; for (const [k, h] of p.dersHafta) if (k.startsWith(d) && (!svSet || svSet.has(k.slice(d.length))) && once(h)) return true; return false; };
    if (sinavYksDegerlendir(s)) {
      const t = soruEtutKonusu(s, q);
      return t ? konu(t.ders, t.ad) : dersVar(soruDers(q), sinavYksSeviyeleri(s));
    }
    const ad = soruKonu(q);
    if (ad && ad !== KONU_YOK) return konu(q.ders, ad);
    const sev = String(s.seviye || '');
    return dersVar(q.ders, sev ? new Set([sev]) : null);
  },
};
Moduller.kaydet(HaftalikModul);
