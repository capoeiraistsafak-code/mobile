/* Kritik Kazanım Takip · Nesne çekirdeği: arayüz denetimi, önbellek, veri deposu, istatistik
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

/** Arayüz (interface): JavaScript'te hazır yoktur; bir nesnede bulunması ZORUNLU üyeleri söyler ve denetler.
 *  Eksik yazılmış bir sınıf programın ortasında değil, daha kaydedilirken anlaşılır bir hatayla yakalanır. */
class Arayuz {
  #ad; #uyeler;
  constructor(ad, uyeler) { this.#ad = ad; this.#uyeler = Object.freeze([...uyeler]); }
  get ad() { return this.#ad; }
  denetle(nesne) {
    const eksik = this.#uyeler.filter(u => !(u in Object(nesne)));
    if (eksik.length) throw new TypeError(`${nesne?.constructor?.name || 'Nesne'}, ${this.#ad} arayüzüne uymuyor. Eksik: ${eksik.join(', ')}`);
    return nesne;
  }
}
const CIZILEBILIR = new Arayuz('Çizilebilir', ['html']);
const CEVAPLANABILIR = new Arayuz('Cevaplanabilir', ['kod', 'soru', 'aciklama', 'hesapla', 'cevapla']);
const ANALIZ_SISTEMI = new Arayuz('Analiz sistemi', ['kod', 'ad', 'yontemler', 'sablonlar', 'gosterge', 'baglam']);

/** Soyut (abstract) sınıfların ortak atası: doğrudan üretilemez, soyut üyeler alt sınıfta yazılmak zorundadır. */
class Soyut {
  constructor(sinif) { if (new.target === sinif || new.target === Soyut) throw new TypeError(`${new.target.name} soyuttur; ondan türeyen bir sınıf kullanın.`); }
  _soyut(uye) { throw new TypeError(`${this.constructor.name}.${uye} yazılmamış.`); }
}

/** Bir kez hesapla, sakla, veri ya da gün değişince kendiliğinden yenile. */
class SurumluOnbellek {
  #surum = ''; #kayit = new Map(); #sinir;
  constructor(sinir = 200) { this.#sinir = sinir; }
  al(anahtar, uret) {
    const v = veriSurum + '|' + bugun();
    if (v !== this.#surum || this.#kayit.size > this.#sinir) { this.#surum = v; this.#kayit.clear(); }
    if (!this.#kayit.has(anahtar)) this.#kayit.set(anahtar, uret());
    return this.#kayit.get(anahtar);
  }
}

/** Kayıt deposu: bir veri tablosuna (S[tablo]) yalnız buradan ulaşılır; her değişiklik denetlenir ve kaydedilir. */
class Depo {
  #tablo;
  constructor(tablo) { this.#tablo = tablo; }
  get hepsi() { if (!Array.isArray(S[this.#tablo])) S[this.#tablo] = []; return S[this.#tablo]; }
  /** Kendi verisi olan kullanıcıda örnek kayıtlar karışmaz. */
  get gecerli() { return Depo.gecerliler(this.hepsi); }
  static gecerliler(l) { const gercek = mssGercekVar(); return (l || []).filter(x => !gercek || !x.ornek); }
  bul(id) { return this.hepsi.find(x => x.id === id) || null; }
  /** Alt sınıf, bozuk kaydı burada geri çevirebilir. */
  _denetle(kayit) { return kayit; }
  ekle(kayit) { const k = this._denetle({ id: uid(), ...kayit }); this.hepsi.push(k); kaydet(); return k; }
  guncelle(id, degisen) { const k = this.bul(id); if (!k) return null; Object.assign(k, this._denetle({ ...k, ...degisen })); kaydet(); return k; }
  sil(id) { S[this.#tablo] = this.hepsi.filter(x => x.id !== id); kaydet(); }
}

/** Küçük istatistik araçları (hepsi saf: aynı girdi, aynı sonuç). */
class Istatistik {
  static temiz(l) { return l.filter(Number.isFinite); }
  static ort(l) { const t = Istatistik.temiz(l); return t.length ? t.reduce((a, b) => a + b, 0) / t.length : null; }
  static sapma(l) { const t = Istatistik.temiz(l), o = Istatistik.ort(t); return t.length > 1 ? Math.sqrt(t.reduce((a, v) => a + (v - o) ** 2, 0) / t.length) : null; }
  static medyan(l) { const t = Istatistik.temiz(l).sort((a, b) => a - b), n = t.length; return n ? (n % 2 ? t[(n - 1) / 2] : (t[n / 2 - 1] + t[n / 2]) / 2) : null; }
  /** Bir dizinin (zaman sırasıyla) son yarısı ile ilk yarısının farkı. */
  static gidis(l) { const y = Math.floor(l.length / 2); return y ? Istatistik.ort(l.slice(-y)) - Istatistik.ort(l.slice(0, y)) : null; }
  static grupla(l, anahtar) { const m = new Map(); l.forEach(x => { const k = anahtar(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return m; }
  /** İki ölçünün birlikte değişimi (Pearson). En az 5 çift gerekir; azsa r = null. */
  static iliski(ciftler) {
    const c = ciftler.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y)), n = c.length;
    const sx = Istatistik.sapma(c.map(p => p.x)), sy = Istatistik.sapma(c.map(p => p.y));
    if (n < 5 || !sx || !sy) return { n, r: null, ad: 'karşılaştırmaya yetecek veri yok' };
    const mx = Istatistik.ort(c.map(p => p.x)), my = Istatistik.ort(c.map(p => p.y));
    const r = c.reduce((t, p) => t + (p.x - mx) * (p.y - my), 0) / n / sx / sy, g = Math.abs(r);
    return { n, r, ad: g < .2 ? 'belirgin bir ilişki yok' : `${g < .4 ? 'zayıf' : g < .6 ? 'orta güçte' : 'güçlü'} ${r > 0 ? 'aynı yönlü' : 'ters yönlü'} ilişki var` };
  }
}
/** Yüzde ve fark yazıları (bütün sistemlerde aynı biçim). */
const Yazi = Object.freeze({
  yuzde: (v, d = 0) => (Number.isFinite(v) ? '%' + fmt(v, d) : '—'),
  sayi: (v, d = 0) => (Number.isFinite(v) ? fmt(v, d) : '—'),
  fark: (v, birim = 'puan', d = 1) => (Number.isFinite(v) ? `${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(Math.abs(v), d)} ${birim}`.trim() : '—'),
  gunFark: (a, b) => { const g = (Date.parse(b) - Date.parse(a)) / 864e5; return Number.isFinite(g) ? Math.round(g) : null; },
  liste: (l, n = 3) => l.slice(0, n).join(', ') + (l.length > n ? ` ve ${l.length - n} tane daha` : ''),
});
