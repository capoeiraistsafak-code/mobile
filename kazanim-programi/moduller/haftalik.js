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

  /** Program sorar: bu sınavda bu soru işlenmiş konudan mı? Modül devrede değilse undefined (program kendi cevabını verir).
   *  Kural: konu, haftasının Pazartesisi sınav haftasının Pazartesisinden önceyse işlenmiş sayılır. */
  soruIslendi(s, q, bugunISO = bugun()) {
    const a = this.ayar();
    if (!a.acik || !a.gelisim || !s || !s.tarih || s.tarihBelirsiz) return undefined;
    const sp = this.pazartesi(s.tarih);
    if (!sp) return undefined;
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
