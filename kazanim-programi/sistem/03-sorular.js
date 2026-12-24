/* Kritik Kazanım Takip · "Neden?" soruları: Cevap, soyut SoruYontemi ve soru oluşturucu
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

/** Bir sorunun cevabı. Bütün sorular aynı düzende cevaplanır:
 *  kısa cevap → göstergeler → nedenler ve öneriler → grafikler → tablolar → not.
 *  Verilen yazılar DÜZ metindir; ekrana basılırken burada güvenli hâle getirilir ({html} verilen hücreler hariç). */
class Cevap {
  #ozet = ''; #kpi = []; #neden = []; #grafik = []; #tablo = []; #not = ''; #ayar = []; #yeterli = true;
  static yetersiz(neden) { const c = new Cevap().ozetle(neden); c.#yeterli = false; return c; }
  get yeterli() { return this.#yeterli; }
  get ozet() { return this.#ozet; }
  get nedenler() { return this.#neden.slice(); }
  ozetle(m) { this.#ozet = m; return this; }
  kpi(ad, deger, alt = '') { this.#kpi.push({ ad, deger, alt }); return this; }
  /** ton: 'kotu' | 'orta' | 'iyi' · onem 0–100: Yönetim'deki öncelik sıralamasında kullanılır */
  neden(ad, aciklama, oneri = '', ton = 'orta', onem = ton === 'kotu' ? 60 : ton === 'orta' ? 35 : 0) { this.#neden.push({ ad, aciklama, oneri, ton, onem }); return this; }
  grafik(g) { this.#grafik.push(CIZILEBILIR.denetle(g)); return this; }
  tablo(baslik, basliklar, satirlar, not = '') { if (satirlar.length) this.#tablo.push({ baslik, basliklar, satirlar, not }); return this; }
  not(m) { this.#not = m; return this; }
  /** Cevabın hesabında kullanılan, kullanıcının değiştirebildiği varsayım (ör. yıllık ücret). */
  ayar(k, ad, deger) { this.#ayar.push({ k, ad, deger }); return this; }
  html(rapor = false, sistem = '') {
    if (!this.#yeterli) return `<div class="soru-bos"><b>Bu soruyu cevaplamak için henüz yeterli bilgi yok.</b><p class="muted">${esc(this.#ozet)}</p></div>`;
    const hucre = c => (c && typeof c === 'object' ? c.html : esc(c));
    const say = b => /^[#%]/.test(b), ad = b => esc(b.replace(/^#/, ''));   // başlığı # ile başlayan sütun sağa yaslanır
    return `<div class="sis-ozet"><small>Kısa cevap</small><p>${esc(this.#ozet)}</p></div>
      ${this.#ayar.length && !rapor ? `<div class="sis-ayar">${this.#ayar.map(a => `<label>${esc(a.ad)}<input type="number" min="0" step="any" value="${esc(a.deger)}" data-sis-ayar="${esc(a.k)}"></label>`).join('')}</div>` : ''}
      ${this.#kpi.length ? `<div class="bos-kpi">${this.#kpi.map(k => `<div><span>${esc(k.ad)}</span><b>${esc(k.deger)}</b><small>${esc(k.alt)}</small></div>`).join('')}</div>` : ''}
      ${this.#neden.length ? `<h3 class="bos-h">Nedenler ve öneriler</h3><ul class="bos-neden sis-neden">${this.#neden.map(n => `<li class="${n.ton}"><i aria-hidden="true">${{ kotu: '▼', orta: '●', iyi: '▲' }[n.ton] || '●'}</i><div><b>${esc(n.ad)}</b><span>${esc(n.aciklama)}</span>${n.oneri ? `<span class="sis-oneri"><b>Ne yapılabilir?</b> ${esc(n.oneri)}</span>` : ''}</div>${n.oneri && !rapor ? `<button type="button" class="btn small" data-sis="eylem" data-baslik="${esc(n.oneri)}" data-not="${esc(n.ad + ': ' + n.aciklama)}" title="Yönetim Destek → Eylem planına ekler">+ Eylem</button>` : ''}</li>`).join('')}</ul>` : ''}
      ${this.#grafik.length ? `<div class="sis-grafikler">${this.#grafik.map(g => g.html()).join('')}</div>` : ''}
      ${this.#tablo.map(t => `<h3 class="bos-h">${esc(t.baslik)}</h3><div class="tablewrap"><table class="izleme bos-tablo"><thead><tr>${t.basliklar.map(b => `<th${say(b) ? ' class="sag"' : ''}>${ad(b)}</th>`).join('')}</tr></thead><tbody>${t.satirlar.slice(0, rapor ? 15 : 60).map(s => `<tr>${s.map((c, i) => `<td${say(t.basliklar[i]) ? ' class="sag"' : ''}>${hucre(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${t.not ? `<p class="muted small">${esc(t.not)}</p>` : ''}`).join('')}
      ${this.#not ? `<p class="muted small">${esc(this.#not)}</p>` : ''}`;
  }
}

/** Bir "neden?" sorusunun cevaplanma yolu. Yeni soru eklemek: bundan türet, hesapla(b) yaz, sistemin listesine koy. */
class SoruYontemi extends Soyut {
  #kod; #soru; #aciklama; #onbellek = new SurumluOnbellek(40);
  constructor(kod, soru, aciklama) { super(SoruYontemi); this.#kod = kod; this.#soru = soru; this.#aciklama = aciklama; }
  get kod() { return this.#kod; }
  get soru() { return this.#soru; }
  get aciklama() { return this.#aciklama; }
  /** b: sistemin bağlamı (veri). Cevap döndürür. */
  hesapla(b, param) { return this._soyut('hesapla'); }
  cevapla(b, param = null) {
    return this.#onbellek.al(b.anahtar + '|' + JSON.stringify(param), () => {
      try { return this.hesapla(b, param); }
      catch (e) { console.warn('Soru hesabı:', this.#kod, e); return Cevap.yetersiz('Hesap yapılırken bir sorun oldu; bu soruyla ilgili kayıtları denetleyin.'); }
    });
  }
  html(b, param, rapor = false) { return this.cevapla(b, param).html(rapor); }
}

/** Kullanıcının kendi kurduğu soru: bir ÖLÇÜ + bir KIRILIM (+ isteğe bağlı ikinci ölçü). Kod yazmadan her sistemde çalışır. */
class SerbestSoru extends SoruYontemi {
  #sistem;
  constructor(sistem) { super('serbest', 'Kendi sorum', 'Seçtiğiniz ölçüyü, seçtiğiniz gruplara göre karşılaştırır.'); this.#sistem = sistem; }
  hesapla(b, param) {
    const g = this.#sistem.gosterge, o = g.olculer.find(x => x.k === param?.olcu), k = g.kirilimlar.find(x => x.k === param?.kirilim), o2 = g.olculer.find(x => x.k === param?.olcu2 && x !== o);
    if (!o || !k) return Cevap.yetersiz('Bu soru için “Düzenle”den bir ölçü ve bir kırılım seçin.');
    const gruplar = SerbestSoru.gruplar(g.kayitlar(b), o, k, o2);
    if (!gruplar.length) return Cevap.yetersiz(`“${o.ad}” ölçüsü için kayıt bulunamadı.`);
    const sirali = gruplar.slice().sort((x, y) => (k.sirali ? cmpTr(x.ad, y.ad) : y.v - x.v)), enY = gruplar.reduce((a, x) => (x.v > a.v ? x : a)), enD = gruplar.reduce((a, x) => (x.v < a.v ? x : a));
    const genel = o.toplam ? gruplar.reduce((t, x) => t + x.v, 0) : Istatistik.ort(gruplar.flatMap(x => x.degerler)), birim = v => o.yaz(v);
    const c = new Cevap().ozetle(gruplar.length === 1 ? `${enY.ad}: ${o.ad} ${birim(enY.v)}. Karşılaştırmak için tek grup var.` : `${o.ad} en yüksek “${enY.ad}” (${birim(enY.v)}), en düşük “${enD.ad}” (${birim(enD.v)}).`)
      .kpi(o.toplam ? 'Toplam' : 'Genel ortalama', birim(genel), o.ad).kpi('En yüksek', birim(enY.v), enY.ad).kpi('En düşük', birim(enD.v), enD.ad).kpi('Grup sayısı', String(gruplar.length), k.ad)
      .grafik(new (k.sirali && sirali.length > 2 ? CizgiGrafik : gruplar.some(x => x.v < 0) ? FarkGrafik : CubukGrafik)(`${o.ad} · ${k.ad}`, sirali.slice(k.sirali ? -24 : 0, k.sirali ? undefined : 15).map(x => ({ ad: x.ad, v: x.v, alt: `${x.n} kayıt` })), { birim }));
    if (gruplar.length > 1 && !o.toplam) {
      const kotu = o.iyi === 'dusuk' ? enY : enD, az = kotu.n < 5;
      c.neden(`Dikkat çeken grup: ${kotu.ad}`, `${o.ad} ${birim(kotu.v)}; genel ortalama ${birim(genel)}.${az ? ` Yalnız ${kotu.n} kayda dayanıyor; rastlantı olabilir.` : ''}`, `${kotu.ad} için ${o.ad.toLocaleLowerCase('tr')} durumunu incele`, az ? 'orta' : 'kotu', az ? 15 : 40);
    }
    if (o2) {
      const il = Istatistik.iliski(gruplar.map(x => ({ x: x.v2, y: x.v })));
      c.grafik(new SacilimGrafik(`${o2.ad} ile ${o.ad}`, gruplar.map(x => ({ x: x.v2, y: x.v, ad: x.ad })), { xAd: o2.ad, yAd: o.ad, not: `Gruplar arasında ${il.ad}. İki şeyin birlikte değişmesi, birinin öbürüne neden olduğunu tek başına kanıtlamaz.` }));
    }
    return c.tablo('Ayrıntı', [k.ad, '#Kayıt', '#' + o.ad, ...(o2 ? ['#' + o2.ad] : [])], sirali.map(x => [x.ad, x.n, birim(x.v), ...(o2 ? [o2.yaz(x.v2)] : [])]));
  }
  static gruplar(kayitlar, o, k, o2 = null) {
    const m = new Map();
    for (const r of kayitlar) {
      const v = o.al(r), ad = k.al(r);
      if (!Number.isFinite(v) || ad == null || ad === '') continue;
      if (!m.has(ad)) m.set(ad, { ad: String(ad), degerler: [], ikinci: [] });
      const x = m.get(ad); x.degerler.push(v); if (o2) x.ikinci.push(o2.al(r));
    }
    return [...m.values()].map(x => ({ ...x, n: x.degerler.length, v: o.toplam ? x.degerler.reduce((a, b) => a + b, 0) : Istatistik.ort(x.degerler), v2: o2 ? (o2.toplam ? Istatistik.temiz(x.ikinci).reduce((a, b) => a + b, 0) : Istatistik.ort(x.ikinci)) : null }));
  }
}

/** Verideki belirgin farklardan kendiliğinden soru önerir ("Kimya'da başarı neden düşük?"). */
class SoruOnerici {
  static oner(sistem, b, en = 6) {
    const g = sistem.gosterge, kayitlar = g.kayitlar(b), l = [];
    for (const o of g.olculer) {
      if (o.toplam || o.oneri === false) continue;
      for (const k of g.kirilimlar) {
        if (k.sirali || k.oneri === false) continue;
        const gr = SerbestSoru.gruplar(kayitlar, o, k).filter(x => x.n >= 3);
        if (gr.length < 2) continue;
        const ort = Istatistik.ort(gr.map(x => x.v)), sapma = Istatistik.sapma(gr.map(x => x.v)); if (!sapma) continue;
        const kotu = gr.reduce((a, x) => ((o.iyi === 'dusuk' ? x.v > a.v : x.v < a.v) ? x : a)), z = Math.abs(kotu.v - ort) / Math.max(sapma, 1e-9), olcek = Math.abs(kotu.v - ort) / (Math.abs(ort) || 1);
        if (olcek < .12) continue;
        l.push({ puan: z * Math.min(1, olcek * 2), soru: `${kotu.ad}: ${o.ad.toLocaleLowerCase('tr')} neden ${o.iyi === 'dusuk' ? 'yüksek' : 'düşük'}?`, neden: `${o.yaz(kotu.v)}; öbür grupların ortalaması ${o.yaz(Istatistik.ort(gr.filter(x => x !== kotu).map(x => x.v)))}`, param: { olcu: o.k, kirilim: k.k } });
      }
    }
    const gorulen = new Set();
    return l.sort((x, y) => y.puan - x.puan).filter(x => { const a = x.param.olcu; if (gorulen.has(a + x.param.kirilim) || [...gorulen].filter(y => y.startsWith(a)).length > 1) return false; gorulen.add(a + x.param.kirilim); return true; }).slice(0, en);
  }
}
