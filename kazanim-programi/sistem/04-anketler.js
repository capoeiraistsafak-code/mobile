/* Kritik Kazanım Takip · Anketler: soru türleri, hazır anketler, sonuçlar ve öbür analizlere verdiği bilgiler
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

/** Kimliksiz ankette bir grubun sonucu en az bu kadar kişi cevaplayınca gösterilir (kimin ne dediği anlaşılmasın). */
const ANKET_EN_AZ = 5;

// --- Soru türleri: ortak davranış AnketSoruTuru'nda, farklar alt sınıflarda ---
class AnketSoruTuru extends Soyut {
  #kod; #ad;
  constructor(kod, ad) { super(AnketSoruTuru); this.#kod = kod; this.#ad = ad; }
  get kod() { return this.#kod; }
  get ad() { return this.#ad; }
  /** Kâğıt formda ve Excel'de "nasıl doldurulur" açıklaması */
  ipucu() { return ''; }
  /** Excel'deki / formdaki yazıyı cevaba çevirir; anlaşılmazsa null */
  coz(yazi, soru) { return this._soyut('coz'); }
  /** Cevap → 0–100 memnuniyet puanı (puanı olmayan türlerde null) */
  puan(v, soru) { return null; }
  girdi(ad, soru) { return this._soyut('girdi'); }
  kagit(soru) { return this._soyut('kagit'); }
  _secenekler(ad, l) { return `<span class="ak-secenek">${l.map(([v, y]) => `<label><input type="radio" name="${ad}" value="${esc(v)}"><span>${esc(y)}</span></label>`).join('')}</span>`; }
}
class LikertTuru extends AnketSoruTuru {
  static ETIKET = Object.freeze(['Hiç katılmıyorum', 'Katılmıyorum', 'Kararsızım', 'Katılıyorum', 'Tamamen katılıyorum']);
  constructor() { super('likert', '1–5 katılma derecesi'); }
  ipucu() { return '1 = hiç katılmıyorum … 5 = tamamen katılıyorum'; }
  coz(y) {
    const t = norm(y), m = /^([1-5])(?!\d)/.exec(t); if (m) return +m[1];
    const i = [['hiç katılmıyorum', 'kesinlikle katılmıyorum', 'hiçbir zaman', 'çok kötü'], ['katılmıyorum', 'nadiren', 'kötü'], ['kararsızım', 'bazen', 'orta'], ['katılıyorum', 'çoğunlukla', 'sık sık', 'iyi'], ['tamamen katılıyorum', 'kesinlikle katılıyorum', 'her zaman', 'çok iyi']].findIndex(l => l.some(x => norm(x) === t));
    return i < 0 ? null : i + 1;
  }
  puan(v, soru) { const p = (v - 1) / 4 * 100; return soru.ters ? 100 - p : p; }
  girdi(ad) { return this._secenekler(ad, LikertTuru.ETIKET.map((e, i) => [i + 1, `${i + 1} · ${e}`])); }
  kagit() { return '①&nbsp; ②&nbsp; ③&nbsp; ④&nbsp; ⑤'; }
}
class TavsiyeTuru extends AnketSoruTuru {
  constructor() { super('nps', '0–10 tavsiye puanı'); }
  ipucu() { return '0 = asla … 10 = kesinlikle'; }
  coz(y) { const m = /^(10|\d)(?!\d)/.exec(String(y).trim()); return m ? +m[1] : null; }
  puan(v) { return v * 10; }
  girdi(ad) { return this._secenekler(ad, Array.from({ length: 11 }, (_, i) => [i, i])); }
  kagit() { return '0 &nbsp;1 &nbsp;2 &nbsp;3 &nbsp;4 &nbsp;5 &nbsp;6 &nbsp;7 &nbsp;8 &nbsp;9 &nbsp;10'; }
}
class SecimTuru extends AnketSoruTuru {
  constructor() { super('secim', 'Seçeneklerden biri'); }
  ipucu(s) { return (s?.secenekler || []).join(' / '); }
  coz(y, s) { const t = norm(y); return (s.secenekler || []).find(x => norm(x) === t) ?? null; }
  /** Seçenek sırası iyiden kötüye verilmişse (Kayıt niyeti: Evet / Kararsızım / Hayır) puana çevrilir. */
  puan(v, s) { const l = s.secenekler || [], i = l.indexOf(v); return s.sirali && i >= 0 && l.length > 1 ? 100 - i / (l.length - 1) * 100 : null; }
  girdi(ad, s) { return this._secenekler(ad, (s.secenekler || []).map(x => [x, x])); }
  kagit(s) { return (s.secenekler || []).map(x => `☐ ${esc(x)}`).join(' &nbsp; '); }
}
class MetinTuru extends AnketSoruTuru {
  constructor() { super('metin', 'Yazılı cevap'); }
  coz(y) { return String(y).trim().slice(0, 1000) || null; }
  girdi(ad) { return `<textarea name="${ad}" rows="2" maxlength="1000"></textarea>`; }
  kagit() { return '<span class="ak-cizgi"></span>'; }
}
const ANKET_TURLERI = Object.freeze(Object.fromEntries([new LikertTuru(), new TavsiyeTuru(), new SecimTuru(), new MetinTuru()].map(t => [t.kod, t])));

// --- Hazır anketler (5–12 soru; doldurması 5 dakikayı geçmez) ---
const aL = (metin, boyut, ters = false) => ({ metin, tur: 'likert', boyut, ...(ters ? { ters } : {}) });
const NIYET = 'Kayıt niyeti';
const ANKET_SABLONLARI = [
  { k: 'ogr-calisma', sistem: 'analiz', ad: 'Ders çalışma ve motivasyon anketi', kim: 'Öğrenci', bag: 'ogrenci', anonim: false, aciklama: 'Öğrenciyle eşleşir: çalışma düzeni, kaygı ve süre yönetimi sınav sonuçlarıyla karşılaştırılır.', sorular: [
    aL('Her gün düzenli bir çalışma programına uyarım.', 'Çalışma düzeni'), aL('Derste öğrendiğim konuyu aynı hafta tekrar ederim.', 'Çalışma düzeni'),
    aL('Yanlış yaptığım soruların nedenini araştırırım.', 'Hata inceleme'), aL('Sınavda sorulara ayırdığım süreyi iyi ayarlarım.', 'Süre yönetimi'),
    aL('Sınavda heyecandan bildiğim soruları yapamıyorum.', 'Sınav kaygısı', true), aL('Yanlış yapmaktan korktuğum için soruları boş bırakırım.', 'Sınav kaygısı', true),
    aL('Hedefime ulaşacağıma inanıyorum.', 'Motivasyon'), aL('Anlamadığım konuyu öğretmenime rahatça sorarım.', 'Destek alma'),
    aL('Telefon ve sosyal medya çalışmamı bölüyor.', 'Dikkat', true), { metin: 'Seni en çok zorlayan şey nedir?', tur: 'metin', boyut: '' } ] },
  { k: 'ogr-deneme', sistem: 'analiz', ad: 'Deneme sınavı sonrası anketi', kim: 'Öğrenci', bag: 'ogrenci', anonim: false, aciklama: 'Denemenin hemen ardından: süre, zorluk ve boş bırakma nedeni.', sorular: [
    aL('Süre bütün soruları okumama yetti.', 'Süre yönetimi'), aL('Sorular işlediğimiz konulardandı.', 'Konu uyumu'), aL('Sınav ortamı sessiz ve düzenliydi.', 'Sınav ortamı'),
    { metin: 'Boş bıraktığın soruların en sık nedeni neydi?', tur: 'secim', boyut: 'Boş nedeni', secenekler: ['Süre yetmedi', 'Konuyu bilmiyordum', 'Emin olamadım', 'Soruyu anlamadım', 'Boş bırakmadım'] } ] },
  { k: 'ogretmen', sistem: 'personel', ad: 'Öğrenci gözüyle öğretmen değerlendirme', kim: 'Öğrenci', bag: '', hakkinda: true, anonim: true, aciklama: 'Kimliksizdir. Bir öğretmenin sonucu en az 5 öğrenci cevaplayınca görünür ve toplam performansa eklenir.', sorular: [
    aL('Konuyu anlayacağım şekilde anlatır.', 'Anlatım'), aL('Derste anlayıp anlamadığımızı kontrol eder.', 'Geri bildirim'), aL('Soru sorduğumda sabırla cevap verir.', 'İletişim'),
    aL('Ders süresini verimli kullanır.', 'Ders düzeni'), aL('Sınıfta öğrenmeye uygun bir düzen sağlar.', 'Ders düzeni'), aL('Hepimize adil davranır.', 'İletişim'),
    aL('Yanlışlarımı nasıl düzelteceğimi gösterir.', 'Geri bildirim'), aL('Bu dersten sonra konuya ilgim artıyor.', 'Motivasyon'), { metin: 'Öğretmenine bir önerin var mı?', tur: 'metin', boyut: '' } ] },
  { k: 'personel', sistem: 'personel', ad: 'Personel memnuniyet anketi', kim: 'Personel', bag: '', anonim: true, aciklama: 'Kimliksizdir: iş yükü, iletişim, takdir ve kurumda kalma isteği.', sorular: [
    aL('İş yüküm dengeli.', 'İş yükü'), aL('Benden ne beklendiğini açıkça biliyorum.', 'Yönetim iletişimi'), aL('Yöneticilerim sorunlarımı dinler ve çözer.', 'Yönetim iletişimi'),
    aL('Emeğim fark edilir ve takdir edilir.', 'Takdir'), aL('Ücretimin adil olduğunu düşünüyorum.', 'Ücret'), aL('Mesleğimde gelişmem için destek alıyorum.', 'Gelişim desteği'),
    aL('İş arkadaşlarımla uyum içinde çalışırım.', 'Ekip uyumu'), aL('Gelecek yıl da burada çalışmak istiyorum.', 'Kurumda kalma'), { metin: 'Bu kurumu iş yeri olarak bir meslektaşınıza önerir misiniz?', tur: 'nps', boyut: 'Tavsiye' }, { metin: 'Neyi değiştirmek isterdiniz?', tur: 'metin', boyut: '' } ] },
  { k: 'veli', sistem: 'crm', ad: 'Veli memnuniyet ve kayıt yenileme anketi', kim: 'Veli', bag: 'ogrenci', anonim: false, aciklama: 'Öğrenciyle eşleşir. Kayıt yenileme riskini hesaplarken kullanılır; dönem ortasında ve kayıt yenilemeden önce uygulayın.', sorular: [
    aL('Çocuğumun derslerdeki gelişiminden memnunum.', 'Eğitim'), aL('Öğretmenlerin ilgisinden memnunum.', 'Öğretmenler'), aL('Çocuğumun durumu hakkında düzenli bilgi alıyorum.', 'İletişim'),
    aL('Bir sorun ilettiğimde kısa sürede çözülür.', 'Sorun çözme'), aL('Rehberlik hizmetinden memnunum.', 'Rehberlik'), aL('Ödediğimiz ücretin karşılığını aldığımızı düşünüyorum.', 'Ücret'), aL('Çocuğum kuruma isteyerek geliyor.', 'Öğrencinin isteği'),
    { metin: 'Bizi bir yakınınıza önerir misiniz?', tur: 'nps', boyut: 'Tavsiye' }, { metin: 'Gelecek dönem kaydınızı yenilemeyi düşünüyor musunuz?', tur: 'secim', boyut: NIYET, sirali: true, secenekler: ['Evet', 'Kararsızım', 'Hayır'] },
    { metin: 'Memnun kalmadığınız ya da önerdiğiniz bir şey var mı?', tur: 'metin', boyut: '' } ] },
  { k: 'aday', sistem: 'crm', ad: 'Aday veli görüşme sonrası anketi', kim: 'Aday veli', bag: 'aday', anonim: false, aciklama: 'Adayla eşleşir. Kayıt olasılığını hesaplarken kullanılır.', sorular: [
    aL('Kurum hakkında istediğim bilgiyi aldım.', 'Bilgilendirme'), aL('Görüşme bende güven uyandırdı.', 'Güven'), aL('Ücret ve ödeme koşulları bana uygun.', 'Ücret'), aL('Ulaşım ve ders saatleri bize uygun.', 'Ulaşım ve saat'),
    { metin: 'Çocuğunuzu kaydettirmeyi düşünüyor musunuz?', tur: 'secim', boyut: NIYET, sirali: true, secenekler: ['Evet', 'Kararsızım', 'Hayır'] }, { metin: 'Karar vermenizi en çok ne etkiler?', tur: 'secim', boyut: 'Karar etkeni', secenekler: ['Öğretmen kadrosu', 'Ücret', 'Başarı sonuçları', 'Ulaşım', 'Tanıdık tavsiyesi', 'Diğer'] } ] },
  { k: 'ayrilan', sistem: 'crm', ad: 'Ayrılan veli anketi', kim: 'Veli', bag: '', anonim: true, aciklama: 'Kaydını yenilemeyenlere: asıl ayrılma nedeni.', sorular: [
    { metin: 'Ayrılma kararınızda en etkili neden neydi?', tur: 'secim', boyut: 'Ayrılma nedeni', secenekler: ['Ücret', 'Başarı beklentisi karşılanmadı', 'Öğretmenler', 'İletişim', 'Ulaşım / taşınma', 'Başka kurum', 'Diğer'] },
    aL('Ayrılmadan önce sorunumu dinlediler.', 'Sorun çözme'), { metin: 'Bizi yine de bir yakınınıza önerir misiniz?', tur: 'nps', boyut: 'Tavsiye' }, { metin: 'Neyi farklı yapsaydık kalırdınız?', tur: 'metin', boyut: '' } ] },
  { k: 'iklim', sistem: 'yonetim', ad: 'Kurum iklimi ve yönetim anketi', kim: 'Personel', bag: '', anonim: true, aciklama: 'Kimliksizdir: kararların açıklığı, düzen, güven ve kaynaklar.', sorular: [
    aL('Alınan kararlar bize zamanında ve açıkça duyurulur.', 'Karar iletişimi'), aL('Kararlara görüşümüz sorularak varılır.', 'Katılım'), aL('Toplantılarda alınan kararlar uygulanır.', 'Uygulama'), aL('Kurumda kurallar herkese eşit uygulanır.', 'Adalet'),
    aL('İşimi yapmak için gereken araç ve kaynaklar var.', 'Kaynaklar'), aL('Kurumun hedeflerini biliyorum.', 'Hedef açıklığı'), aL('Bir sorunu çekinmeden dile getirebilirim.', 'Güven'), { metin: 'Yönetimden ilk beklentiniz nedir?', tur: 'metin', boyut: '' } ] },
  { k: 'bos', sistem: '*', ad: 'Boş anket (sorularını ben yazacağım)', kim: 'Diğer', bag: '', anonim: true, aciklama: 'Soruları kendiniz eklersiniz.', sorular: [aL('', 'Genel')] },
];

/** Anket kaydının deposu: bozuk kayıt buradan geçemez. */
class AnketDepo extends Depo {
  constructor() { super('anketler'); }
  _denetle(a) {
    if (!a.ad?.trim()) throw new TypeError('Anketin adı boş olamaz.');
    a.sorular = (a.sorular || []).filter(s => s.metin?.trim() && ANKET_TURLERI[s.tur]).map(s => ({ ...s, id: s.id || uid() }));
    a.cevaplar ||= [];
    return a;
  }
  sistemin(kod) { return this.gecerli.filter(a => a.sistem === kod).map(a => new Anket(a)).sort((x, y) => cmpTr(y.tarih, x.tarih)); }
  al(id) { const k = this.bul(id); return k ? new Anket(k) : null; }
}
const Anketler = new AnketDepo();

/** Bir anketin sonuçları. Kimliksiz ankette küçük grupların sonucunu DIŞARI VERMEZ (kapsülleme burada gerçekten iş görür). */
class Anket {
  #k;
  constructor(kayit) { this.#k = kayit; }
  get id() { return this.#k.id; }
  get ad() { return this.#k.ad; }
  get sistem() { return this.#k.sistem; }
  get sablon() { return this.#k.sablon || ''; }
  get tarih() { return this.#k.tarih || ''; }
  get kim() { return this.#k.kim || ''; }
  get bag() { return this.#k.bag || ''; }
  get hakkinda() { return !!this.#k.hakkinda; }
  get anonim() { return !!this.#k.anonim; }
  get ornek() { return !!this.#k.ornek; }
  get sorular() { return this.#k.sorular; }
  get n() { return this.#k.cevaplar.length; }
  get puanliSorular() { return this.sorular.filter(s => s.tur === 'likert' || s.tur === 'nps' || (s.tur === 'secim' && s.sirali)); }
  get #yeter() { return this.anonim ? ANKET_EN_AZ : 1; }
  /** Kimliksiz ankette yeterli cevap yoksa sonuç gizlidir. */
  get gizli() { return this.n < this.#yeter; }
  #liste(suzgec) { const l = suzgec ? this.#k.cevaplar.filter(suzgec) : this.#k.cevaplar; return l.length >= this.#yeter ? l : []; }
  static #puan(s, c) { const v = c.v?.[s.id]; return v == null || v === '' ? null : ANKET_TURLERI[s.tur].puan(v, s); }
  /** Boyut boyut ortalama (0–100). */
  #boyutlar(cevaplar, yeter = 1) {
    const m = new Map();
    this.puanliSorular.forEach(s => { const l = cevaplar.map(c => Anket.#puan(s, c)).filter(v => v != null); if (l.length < yeter) return; const b = s.boyut || 'Genel'; if (!m.has(b)) m.set(b, []); m.get(b).push(...l); });
    return [...m].map(([ad, l]) => ({ ad, v: Istatistik.ort(l), n: cevaplar.length })).sort((a, b) => a.v - b.v);
  }
  boyutlar(hakkinda = null) { return this.#boyutlar(this.#liste(hakkinda ? c => c.hakkinda === hakkinda : null), this.#yeter); }
  puan(hakkinda = null) { return Istatistik.ort(this.boyutlar(hakkinda).map(b => b.v)); }
  /** Tavsiye skoru (NPS) = 9–10 verenlerin yüzdesi − 0–6 verenlerin yüzdesi. */
  get nps() {
    const s = this.sorular.find(x => x.tur === 'nps'), l = s ? this.#liste().map(c => c.v?.[s.id]).filter(Number.isFinite) : [];
    return s && l.length >= this.#yeter ? { skor: (l.filter(v => v >= 9).length - l.filter(v => v <= 6).length) / l.length * 100, n: l.length } : null;
  }
  /** Bir sorunun cevap sayıları. */
  dagilim(s) {
    const l = this.#liste().map(c => c.v?.[s.id]).filter(v => v != null && v !== '');
    if (l.length < this.#yeter) return [];
    const d = s.tur === 'likert' ? [1, 2, 3, 4, 5] : s.tur === 'nps' ? Array.from({ length: 11 }, (_, i) => i) : s.secenekler || [];
    return d.map(x => ({ ad: String(x), n: l.filter(v => v === x).length }));
  }
  yazilar(s) { const l = this.#liste().map(c => c.v?.[s.id]).filter(Boolean); return l.length < this.#yeter ? [] : this.anonim ? l.sort(cmpTr) : l; }   // kimliksizde geliş sırası da ele vermesin
  /** Hakkında cevap verilen kişiler (öğretmenler). Yetersiz olanlarda yalnız sayı görünür. */
  get kisiler() { return [...Istatistik.grupla(this.#k.cevaplar.filter(c => c.hakkinda), c => c.hakkinda)].map(([id, l]) => ({ id, n: l.length, puan: this.puan(id), boyutlar: this.boyutlar(id) })); }
  /** Kimliği belli cevaplar (kişiyle eşleşen anketler); kimliksiz ankette her zaman boştur. */
  get kimlikli() { return this.anonim ? [] : this.#k.cevaplar.filter(c => c.kisi).map(c => ({ id: c.id, kisi: c.kisi, tarih: c.tarih, boyutlar: this.#boyutlar([c]), v: c.v })); }
}

/** Anketlerin öbür analizlere verdiği bilgiler. Yeni bir analizin ankete ihtiyacı olursa yalnız burayı kullanır. */
class AnketBilgisi {
  static #onbellek = new SurumluOnbellek();
  /** Boyutu bu adla geçen, sonucu gösterilebilir en yeni anketler (şablon başına bir tane). */
  static sonlar(sistem) {
    return AnketBilgisi.#onbellek.al('son|' + sistem, () => { const m = new Map(); Anketler.sistemin(sistem).filter(a => !a.gizli).forEach(a => { const k = a.sablon || a.id; if (!m.has(k)) m.set(k, a); }); return [...m.values()]; });
  }
  /** Kişinin (öğrenci / aday) son cevapları: Map(id → {boyutlar: Map, nps, niyet, ort}) */
  static kisiler(bag) {
    return AnketBilgisi.#onbellek.al('kisi|' + bag, () => {
      const m = new Map();
      Anketler.gecerli.map(a => new Anket(a)).filter(a => a.bag === bag && !a.anonim).sort((x, y) => cmpTr(x.tarih, y.tarih)).forEach(a => a.kimlikli.forEach(c => {
        const x = m.get(c.kisi) || { boyutlar: new Map(), nps: null, niyet: null, veli: null };
        c.boyutlar.forEach(b => x.boyutlar.set(b.ad, b.v));
        const ns = a.sorular.find(s => s.tur === 'nps'), nn = a.sorular.find(s => s.boyut === NIYET);
        if (ns && Number.isFinite(c.v[ns.id])) x.nps = c.v[ns.id];
        if (nn && c.v[nn.id] != null) x.niyet = ANKET_TURLERI[nn.tur].puan(c.v[nn.id], nn);
        if (a.sistem === 'crm') x.veli = Istatistik.ort(c.boyutlar.filter(b => b.ad !== NIYET).map(b => b.v));
        m.set(c.kisi, x);
      }));
      return m;
    });
  }
  /** Öğretmenin öğrenci anketi puanı: {puan, n, boyutlar}; yeterli cevap yoksa null. */
  static ogretmen(id) {
    return AnketBilgisi.#onbellek.al('ogretmen|' + id, () => {
      for (const a of Anketler.sistemin('personel')) { if (!a.hakkinda) continue; const p = a.puan(id); if (p != null) return { puan: p, n: a.kisiler.find(k => k.id === id).n, boyutlar: a.boyutlar(id), anket: a.ad }; }
      return null;
    });
  }
  /** Bir sistemin anketlerindeki en düşük boyutlar. */
  static zayif(sistem, sinir = 60, suz = () => true) { return AnketBilgisi.sonlar(sistem).filter(suz).flatMap(a => a.boyutlar().filter(b => b.v < sinir).map(b => ({ ...b, anket: a.ad }))).sort((a, b) => a.v - b.v); }
  /** Bir boyutun son ortalaması ({v, n, anket}); yoksa null. */
  static boyut(sistem, ad) { for (const a of AnketBilgisi.sonlar(sistem)) { const b = a.boyutlar().find(x => x.ad === ad); if (b) return { ...b, anket: a.ad }; } return null; }
  static secim(sistem, boyut) { for (const a of AnketBilgisi.sonlar(sistem)) { const s = a.sorular.find(x => x.boyut === boyut && x.tur === 'secim'); if (s) return a.dagilim(s).filter(x => x.n).sort((x, y) => y.n - x.n); } return []; }
}

/** Anket Excel'i: boş şablon verir, doldurulmuş dosyayı okur. Google Formlar çıktısı da okunur (sütun başlığı = soru metni). */
class AnketExcel {
  static #K = Object.freeze({ no: 'Öğrenci no', ad: 'Ad soyad', hakkinda: 'Öğretmen' });
  static #basliklar(a) { return [...(a.bag === 'ogrenci' ? [this.#K.no, this.#K.ad] : a.bag === 'aday' ? [this.#K.ad] : []), ...(a.hakkinda ? [this.#K.hakkinda] : []), ...a.sorular.map(s => s.metin)]; }
  static sablon(a) {
    const kisi = a.bag === 'ogrenci' ? AnketKisi.liste('ogrenci').map(x => [x.no, x.ad]) : a.bag === 'aday' ? AnketKisi.liste('aday').map(x => [x.ad]) : [];
    const b = this.#basliklar(a), bos = Array.from({ length: b.length - (kisi[0]?.length || 0) }, () => '');
    renkliExcelIndir([{ ad: 'Cevaplar', renk: '#6A4CE2', baslik: trUpper(a.ad), aciklama: ['Her satır bir kişinin cevabıdır. Boş bırakılan satırlar atlanır; sütun başlıklarını değiştirmeyin.', ...(a.anonim ? ['Bu anket kimliksizdir: cevaplayanın adını hiçbir yere yazmayın.'] : []), ...(a.hakkinda ? [`“${this.#K.hakkinda}” sütununa değerlendirilen öğretmenin programdaki adını yazın.`] : []), ...a.sorular.filter(s => s.tur !== 'metin').map(s => `${s.metin} → ${ANKET_TURLERI[s.tur].ipucu(s)}`)],
      basliklar: b, satirlar: kisi.length ? kisi.map(k => [...k, ...bos]) : Array.from({ length: 30 }, () => b.map(() => '')), genislik: b.map((x, i) => (i < b.length - a.sorular.length ? 22 : 30)) }], `Anket_${a.ad.replace(/[^\p{L}\p{N}]+/gu, '_')}.xlsx`);
  }
  /** Dosyadaki satırları cevaba çevirir (kaydetmez). */
  static coz(a, sayfalar) {
    const soruBul = new Map(a.sorular.map(s => [norm(s.metin), s])), sonuc = { cevaplar: [], tanimsiz: [], atlanan: 0, taninmayan: 0 };
    for (const { satirlar } of sayfalar) {
      const bi = satirlar.findIndex(r => r.filter(c => soruBul.has(norm(c))).length >= Math.min(2, a.sorular.length)); if (bi < 0) continue;
      const bas = satirlar[bi].map(norm), sut = l => bas.findIndex(h => l.some(x => h === norm(x)));
      const no = sut([this.#K.no, 'No', 'Numara', 'Okul no']), ad = sut([this.#K.ad, 'Adı soyadı', 'Öğrenci', 'Öğrenci adı soyadı', 'Adınız soyadınız', 'Öğrencinin adı soyadı']), hk = sut([this.#K.hakkinda, 'Öğretmen adı', 'Hangi öğretmen']);
      for (const r of satirlar.slice(bi + 1)) {
        const v = {};
        bas.forEach((h, i) => { const s = soruBul.get(h), y = String(r[i] ?? '').trim(); if (!s || !y) return; const c = ANKET_TURLERI[s.tur].coz(y, s); if (c == null) sonuc.taninmayan++; else v[s.id] = c; });
        if (!Object.keys(v).length) continue;
        const c = { v };
        if (a.bag && !a.anonim) { c.kisi = AnketKisi.bul(a.bag, no >= 0 ? r[no] : '', ad >= 0 ? r[ad] : ''); if (!c.kisi) { sonuc.tanimsiz.push([no >= 0 ? r[no] : '', ad >= 0 ? r[ad] : ''].join(' ').trim() || 'adsız satır'); continue; } }
        if (a.hakkinda) { c.hakkinda = AnketKisi.bul('personel', '', hk >= 0 ? r[hk] : ''); if (!c.hakkinda) { sonuc.tanimsiz.push((hk >= 0 && r[hk]) || 'öğretmeni yazılmamış satır'); continue; } }
        sonuc.cevaplar.push(c);
      }
    }
    return sonuc;
  }
}
/** Ankette geçen kişiler (öğrenci, aday, personel) tek yerden bulunur. */
class AnketKisi {
  static liste(bag) {
    const l = bag === 'ogrenci' ? S.ogrenciler.filter(o => !mssGercekVar() || !sinifBul(o.sinifId)?.ornek).map(o => ({ id: o.id, no: String(o.no || ''), ad: adSoyad(o), ek: sinifBul(o.sinifId) ? sinifKisa(sinifBul(o.sinifId)) : '' }))
      : bag === 'aday' ? Depo.gecerliler(S.adaylar).map(x => ({ id: x.id, no: '', ad: x.ad, ek: x.asama })) : Depo.gecerliler(S.personel).filter(ppOgretmenMi).map(x => ({ id: x.id, no: '', ad: x.ad, ek: x.brans || '' }));
    return l.sort((x, y) => cmpTr(x.ad, y.ad));
  }
  static bul(bag, no, ad) {
    const l = AnketKisi.liste(bag), n = String(no || '').trim(), a = norm(ad || '');
    const nl = n ? l.filter(x => x.no === n) : []; if (nl.length === 1 && (!a || norm(nl[0].ad) === a)) return nl[0].id;
    const al = a ? l.filter(x => norm(x.ad) === a && (!n || !x.no || x.no === n || bag !== 'ogrenci')) : [];
    return al.length === 1 ? al[0].id : null;   // aynı adda iki kişi varsa tahmin edilmez
  }
  static ad(bag, id) { return AnketKisi.liste(bag).find(x => x.id === id)?.ad || 'Silinmiş kayıt'; }
}

/** Anket sekmesinin ekranı. Dört sistem de aynı ekranı kullanır. */
class AnketEkrani {
  #sistem; #secili = '';
  constructor(sistem) { this.#sistem = sistem; }
  get #liste() { return Anketler.sistemin(this.#sistem.kod); }
  html() {
    const l = this.#liste; if (!l.some(a => a.id === this.#secili)) this.#secili = (l.find(a => a.n) || l[0])?.id || '';
    const a = l.find(x => x.id === this.#secili);
    return `<div class="card soru-kart"><div class="problem-bas"><div><h2>Anketler</h2><p class="muted">Anketi ekleyin, boş formunu ya da Excel şablonunu alın, cevapları girin. Sonuçlar burada görünür ve “Problemler” sekmesindeki cevaplara kendiliğinden katılır.</p></div>
      <div class="toolbar"><button type="button" class="btn primary" data-sis="anket-ekle">+ Anket ekle</button></div></div>
      ${l.length ? `<ul class="soru-liste">${l.map(x => `<li class="${x === a ? 'secili' : ''}"><label><input type="radio" name="sisAnket" data-sis-anket="${x.id}" ${x === a ? 'checked' : ''}><span><small>${esc(x.kim)} · ${esc(tarihTr(x.tarih))}${x.anonim ? ' · kimliksiz' : ''}${x.ornek ? ' · örnek' : ''}</small><b>${esc(x.ad)}</b><em class="${x.n ? '' : 'yok'}">${x.n} cevap</em></span></label>
        <span class="soru-eylem"><button type="button" class="btn small" data-sis="anket-duz" data-id="${x.id}">Düzenle</button><button type="button" class="sil-x" data-sis="anket-sil" data-id="${x.id}" title="Anketi sil" aria-label="${esc(x.ad)} anketini sil">×</button></span></li>`).join('')}</ul>` : '<p class="muted">Henüz anket yok. “+ Anket ekle” ile hazır anketlerden birini seçin.</p>'}</div>
      ${a ? `<div class="card problem-kart"><div class="problem-bas"><div><small>${esc(a.kim)} · ${esc(tarihTr(a.tarih))}</small><h2>${esc(a.ad)}</h2></div><div class="toolbar">
        <button type="button" class="btn small primary" data-sis="cevap-gir">+ Cevap gir</button><label class="btn small">Excel’den cevap yükle<input type="file" accept=".xlsx,.xls,.xlsm,.csv" data-sis-excel hidden></label><button type="button" class="btn small" data-sis="anket-excel">Excel şablonu indir</button><button type="button" class="btn small" data-sis="anket-form">Boş form yazdır</button>${a.gizli ? '' : '<button type="button" class="btn small" data-sis="anket-rapor">Sonuçları yazdır (PDF)</button>'}</div></div>${this.sonucHtml(a)}</div>` : ''}`;
  }
  sonucHtml(a, rapor = false) {
    if (!a.n) return '<div class="soru-bos"><b>Bu ankete henüz cevap girilmedi.</b><p class="muted">Formu yazdırıp dağıtabilir ya da soruları Google Formlar’da aynı metinle açıp çıkan Excel’i yükleyebilirsiniz.</p></div>';
    if (a.gizli) return `<div class="soru-bos"><b>${a.n} cevap var; sonuçlar ${ANKET_EN_AZ} cevaba ulaşınca görünür.</b><p class="muted">Anket kimliksiz olduğu için az sayıda cevapta kimin ne yazdığı anlaşılabilir.</p></div>`;
    const by = a.boyutlar().filter(x => x.ad !== NIYET), puan = a.puan(), nps = a.nps, onc = this.#liste.find(x => x.id !== a.id && x.sablon && x.sablon === a.sablon && !x.gizli && x.tarih < a.tarih), c = new Cevap();
    c.ozetle(by.length ? `Genel memnuniyet 100 üzerinden ${Yazi.sayi(puan)}. En güçlü yan “${by[by.length - 1].ad}” (${Yazi.sayi(by[by.length - 1].v)}), en zayıf yan “${by[0].ad}” (${Yazi.sayi(by[0].v)}).` : `${a.n} kişi cevapladı.`)
      .kpi('Cevaplayan', String(a.n), a.kim).kpi('Genel memnuniyet', by.length ? `${Yazi.sayi(puan)} / 100` : '—', onc && onc.puan() != null ? `önceki ankete göre ${Yazi.fark(puan - onc.puan())}` : 'ilk uygulama');
    if (nps) c.kpi('Tavsiye skoru (NPS)', Yazi.fark(nps.skor, '', 0), 'tavsiye eden − etmeyen; −100 ile +100 arası');
    by.filter(b => b.v < 60).slice(0, 3).forEach(b => c.neden(`“${b.ad}” memnuniyeti düşük: ${Yazi.sayi(b.v)} / 100`, `“${a.ad}” sonucuna göre memnuniyetin en zayıf olduğu alanlardan biri.`, `“${b.ad}” konusunda iyileştirme planı yap ve gelecek ankette yeniden ölç`, b.v < 40 ? 'kotu' : 'orta', 100 - b.v));
    if (by.length) c.grafik(new YuzdeGrafik('Alanlara göre memnuniyet (0–100)', by, { birim: v => Yazi.sayi(v) }));
    const lik = a.sorular.filter(s => s.tur === 'likert').map(s => ({ ad: s.metin, sayilar: a.dagilim(s).map(x => x.n) })); if (lik.length) c.grafik(new DagilimGrafik('Soru soru cevaplar', lik, { etiketler: LikertTuru.ETIKET }));
    a.sorular.filter(s => s.tur === 'secim').forEach(s => c.grafik(new CubukGrafik(s.metin, a.dagilim(s).map(x => ({ ad: x.ad, v: x.n })), { birim: v => `${v} kişi` })));
    if (a.hakkinda) c.tablo('Öğretmenlere göre', ['Öğretmen', '#Cevap', '#Puan', 'En zayıf alan'], a.kisiler.sort((x, y) => (y.puan ?? -1) - (x.puan ?? -1)).map(k => [AnketKisi.ad('personel', k.id), k.n, k.puan == null ? '—' : Yazi.sayi(k.puan), k.puan == null ? `En az ${ANKET_EN_AZ} cevap gerekir` : k.boyutlar[0]?.ad || '—']), 'Anket tek başına bir öğretmenin değerini göstermez; sınav sonuçları ve ders gözlemiyle birlikte okuyun.');
    if (!a.anonim && a.bag && !rapor) c.tablo('Kişi kişi', ['Ad soyad', '#Memnuniyet', 'En düşük alan', ''], a.kimlikli.map(k => { const s = k.boyutlar.slice().sort((x, y) => x.v - y.v); return [AnketKisi.ad(a.bag, k.kisi), Yazi.sayi(Istatistik.ort(s.map(b => b.v))), s[0]?.ad || '—', { html: `<button type="button" class="btn small" data-sis="cevap-sil" data-id="${k.id}">Cevabı sil</button>` }]; }));
    a.sorular.filter(s => s.tur === 'metin').forEach(s => c.tablo(s.metin, ['Cevaplar'], a.yazilar(s).map(y => [y])));
    return c.html(rapor);
  }
  // --- Eylemler ---
  eylem(ad, el) {
    const a = Anketler.al(el.dataset.id || this.#secili);
    ({ 'anket-ekle': () => this.#ekle(), 'anket-duz': () => this.#duzenle(Anketler.bul(a.id)), 'anket-excel': () => AnketExcel.sablon(a), 'cevap-gir': () => this.#cevapGir(a), 'anket-form': () => this.#formYazdir(a),
      'anket-sil': () => onayla(`“${a.ad}” anketi ${a.n ? `ve ${a.n} cevabı ` : ''}silinsin mi?`, () => { Anketler.sil(a.id); this.#sistem.yenile(); toast('Anket silindi.'); }),
      'cevap-sil': () => onayla('Bu cevap silinsin mi?', () => { const k = Anketler.bul(this.#secili); Anketler.guncelle(k.id, { cevaplar: k.cevaplar.filter(c => c.id !== el.dataset.id) }); this.#sistem.yenile(); }),
      'anket-rapor': () => raporOnizle(`${this.#sistem.ad} · Anket sonuçları`, `<article class="rapor-sayfa">${raporBas(`${this.#sistem.ad} · Anket sonuçları`, a.ad, `${esc(a.kim)} · ${a.n} cevap`, { ad: 'Anket raporu', aralik: tarihTr(a.tarih) })}<section class="rapor-bos rapor-bos-tek">${this.sonucHtml(a, true)}</section></article>`, 'dikey'),
    })[ad]?.();
  }
  sec(id) { this.#secili = id; this.#sistem.yenile(); }
  #ekle() {
    const l = ANKET_SABLONLARI.filter(s => s.sistem === this.#sistem.kod || s.sistem === '*');
    dialogAc('Anket ekle', `<div class="rapor-form"><fieldset><legend>Hangi anket?</legend><div class="ak-sablon">${l.map((s, i) => `<label class="rapor-kutu"><input type="radio" name="sablon" value="${s.k}" ${i ? '' : 'checked'}><span><b>${esc(s.ad)}</b><br><small class="muted">${esc(s.aciklama)} ${s.k === 'bos' ? '' : `${s.sorular.length} soru.`}</small></span></label>`).join('')}</div></fieldset></div>`, [
      { ad: 'Vazgeç' }, { ad: 'Devam', primary: true, tikla: () => { const s = l.find(x => x.k === $('#dlgIcerik [name="sablon"]:checked').value); this.#duzenle({ ad: s.k === 'bos' ? '' : s.ad, sablon: s.k === 'bos' ? '' : s.k, kim: s.kim, bag: s.bag, hakkinda: !!s.hakkinda, anonim: s.anonim, tarih: bugun(), sorular: s.sorular.map(q => ({ ...q, id: uid() })), cevaplar: [] }); return false; } }]);
  }
  #duzenle(k) {
    const dolu = !!k.cevaplar?.length, satir = q => `<li data-q="${esc(q.id)}"><input type="text" data-a="metin" maxlength="300" value="${esc(q.metin)}" placeholder="Soru" aria-label="Soru">
      <div><select data-a="tur" aria-label="Cevap türü" ${dolu && k.cevaplar.some(c => c.v?.[q.id] != null) ? 'disabled' : ''}>${Object.values(ANKET_TURLERI).map(t => opt(t.kod, t.ad, t.kod === q.tur)).join('')}</select><input type="text" data-a="boyut" maxlength="40" value="${esc(q.boyut || '')}" placeholder="Alan (ör. İletişim)" aria-label="Alan">
      <input type="text" data-a="secenekler" maxlength="400" value="${esc((q.secenekler || []).join(' / '))}" placeholder="Seçenekler: Evet / Hayır" aria-label="Seçenekler" ${q.tur === 'secim' ? '' : 'hidden'}><label ${q.tur === 'likert' ? '' : 'hidden'}><input type="checkbox" data-a="ters" ${q.ters ? 'checked' : ''}> Olumsuz cümle</label>
      <button type="button" class="sil-x" data-a="sil" title="Soruyu çıkar" aria-label="Soruyu çıkar">×</button></div></li>`;
    dialogAc(k.id ? 'Anketi düzenle' : 'Yeni anket', `<div class="rapor-form"><label class="blok">Anketin adı<input type="text" id="akAd" maxlength="120" value="${esc(k.ad)}"></label>
      <div class="form-grid"><label>Uygulama tarihi<input type="date" id="akTarih" value="${esc(k.tarih || bugun())}"></label><label>Kim cevaplıyor?<select id="akKim">${['Öğrenci', 'Veli', 'Aday veli', 'Personel', 'Diğer'].map(x => opt(x, x, x === k.kim)).join('')}</select></label>
      <label>Cevaplar kimle eşleşsin?<select id="akBag" ${dolu ? 'disabled' : ''}>${opt('', 'Eşleşmesin (kimliksiz)', !k.bag)}${opt('ogrenci', 'Öğrenci (adı kaydedilir)', k.bag === 'ogrenci')}${opt('aday', 'Aday öğrenci (adı kaydedilir)', k.bag === 'aday')}</select></label>
      <label class="rapor-kutu"><input type="checkbox" id="akHakkinda" ${k.hakkinda ? 'checked' : ''} ${dolu ? 'disabled' : ''}><span>Bir öğretmen hakkında cevaplanır</span></label></div>
      <h3 class="bos-h">Sorular</h3><ul class="ak-sorular" id="akSorular">${k.sorular.map(satir).join('')}</ul><button type="button" class="btn small" id="akEkle">+ Soru ekle</button><p class="muted small">Aynı “alan” adını verdiğiniz sorular birlikte puanlanır. “Olumsuz cümle”: katılmak kötü anlama geliyorsa işaretleyin (ör. “Sınavda heyecanlanırım”).</p></div>`, [
      { ad: 'Vazgeç' }, { ad: 'Kaydet', primary: true, tikla: () => {
        const sorular = $$('#akSorular li').map(li => { const g = n => li.querySelector(`[data-a="${n}"]`), eski = k.sorular.find(q => q.id === li.dataset.q) || {}, tur = g('tur').value; return { ...eski, id: li.dataset.q, metin: g('metin').value.trim(), tur, boyut: g('boyut').value.trim(), ters: tur === 'likert' && g('ters').checked, secenekler: tur === 'secim' ? g('secenekler').value.split('/').map(x => x.trim()).filter(Boolean) : undefined }; }).filter(q => q.metin);
        if (!$('#akAd').value.trim()) { toast('Anketin adını yazın.'); return false; }
        if (!sorular.length) { toast('En az bir soru yazın.'); return false; }
        if (sorular.some(q => q.tur === 'secim' && q.secenekler.length < 2)) { toast('Seçenekli sorulara en az iki seçenek yazın (aralarına / koyun).', 3500); return false; }
        if (new Set(sorular.map(q => norm(q.metin))).size !== sorular.length) { toast('Aynı soru iki kez yazılmış.'); return false; }
        const y = { ad: $('#akAd').value.trim(), tarih: $('#akTarih').value || bugun(), kim: $('#akKim').value, bag: $('#akBag').value, hakkinda: $('#akHakkinda').checked, sorular }; y.anonim = !y.bag;
        if (k.id) Anketler.guncelle(k.id, y); else this.#secili = Anketler.ekle({ ...k, ...y, sistem: this.#sistem.kod }).id;
        this.#sistem.yenile(); toast(k.id ? 'Anket güncellendi.' : 'Anket eklendi. Şimdi cevapları girebilirsiniz.');
      } }]);
    const ul = $('#akSorular');
    ul.addEventListener('click', e => { if (e.target.dataset.a === 'sil') e.target.closest('li').remove(); });
    ul.addEventListener('change', e => { if (e.target.dataset.a !== 'tur') return; const li = e.target.closest('li'); li.querySelector('[data-a="secenekler"]').hidden = e.target.value !== 'secim'; li.querySelector('[data-a="ters"]').parentElement.hidden = e.target.value !== 'likert'; });
    $('#akEkle').addEventListener('click', () => { ul.insertAdjacentHTML('beforeend', satir({ id: uid(), metin: '', tur: 'likert', boyut: 'Genel' })); ul.lastElementChild.querySelector('input').focus(); });
  }
  #kisiSecimi(id, bag, baslik) { return `<label class="blok">${baslik}<select id="${id}">${opt('', 'Seçin', true)}${AnketKisi.liste(bag).map(x => opt(x.id, `${x.ad}${x.ek ? ` (${x.ek})` : ''}`)).join('')}</select></label>`; }
  #cevapGir(a) {
    dialogAc(`Cevap gir · ${a.ad}`, `<div class="rapor-form ak-giris">${a.bag ? this.#kisiSecimi('akKisi', a.bag, a.bag === 'aday' ? 'Aday öğrenci' : 'Öğrenci') : '<p class="muted small">Bu anket kimliksizdir; cevaplayanın adı kaydedilmez.</p>'}${a.hakkinda ? this.#kisiSecimi('akHk', 'personel', 'Hangi öğretmen hakkında?') : ''}
      ${a.sorular.map((s, i) => `<fieldset><legend>${i + 1}. ${esc(s.metin)}</legend>${ANKET_TURLERI[s.tur].girdi('ak' + i, s)}</fieldset>`).join('')}</div>`, [
      { ad: 'Kapat' }, { ad: 'Kaydet ve sıradakini gir', primary: true, tikla: () => {
        const v = {}; a.sorular.forEach((s, i) => { const g = s.tur === 'metin' ? $(`#dlgIcerik [name="ak${i}"]`) : $(`#dlgIcerik [name="ak${i}"]:checked`), c = g ? ANKET_TURLERI[s.tur].coz(g.value, s) : null; if (c != null) v[s.id] = c; });
        const kisi = $('#akKisi')?.value, hk = $('#akHk')?.value;
        if (a.bag && !kisi) { toast('Kimin cevabı olduğunu seçin.'); return false; }
        if (a.hakkinda && !hk) { toast('Öğretmeni seçin.'); return false; }
        if (!Object.keys(v).length) { toast('En az bir soruyu cevaplayın.'); return false; }
        const s = this.#kaydet(a, [{ v, ...(kisi ? { kisi } : {}), ...(hk ? { hakkinda: hk } : {}) }]);
        this.#sistem.yenile(); toast(s.yenilenen ? 'Bu kişinin önceki cevabı yenilendi.' : 'Cevap kaydedildi.');
        this.#cevapGirSonra(a.id, hk); return false;
      } }]);
  }
  #cevapGirSonra(id, hk) { $('#dlg').close(); this.#cevapGir(Anketler.al(id)); if (hk && $('#akHk')) $('#akHk').value = hk; }
  /** Kimlikli ankette aynı kişinin eski cevabının yerine geçer; kimliksizde tarih de kaydedilmez. */
  #kaydet(a, yeni) {
    const k = Anketler.bul(a.id), anahtar = c => (a.anonim ? '' : `${c.kisi || ''}|${c.hakkinda || ''}`), son = new Map(yeni.map((c, i) => [a.anonim ? i : anahtar(c), c]));
    const kalan = a.anonim ? k.cevaplar : k.cevaplar.filter(c => !son.has(anahtar(c))), yenilenen = k.cevaplar.length - kalan.length;
    Anketler.guncelle(a.id, { cevaplar: [...kalan, ...[...son.values()].map(c => ({ id: uid(), ...(a.anonim ? {} : { tarih: bugun() }), ...c }))] });
    return { eklenen: son.size - yenilenen, yenilenen };
  }
  async excelYukle(dosya) {
    const a = Anketler.al(this.#secili); let s;
    try { s = AnketExcel.coz(a, await excelOku(dosya)); } catch (e) { toast('Dosya okunamadı. .xlsx dosyası seçtiğinizden emin olun.', 3500); return; }
    if (!s.cevaplar.length) { dialogAc('Cevap bulunamadı', `<p>${s.tanimsiz.length ? `Satırlardaki kişiler programda bulunamadı: ${esc(Yazi.liste(s.tanimsiz, 6))}.` : 'Dosyadaki sütun başlıkları bu anketin sorularıyla eşleşmedi. “Excel şablonu indir” ile aldığınız dosyayı kullanın ya da soruları aynı metinle yazın.'}</p>`, [{ ad: 'Tamam', primary: true }]); return; }
    const imza = c => JSON.stringify([c.hakkinda || '', ...a.sorular.map(q => c.v?.[q.id] ?? null)]), sayac = l => { const m = new Map(); l.forEach(c => m.set(imza(c), (m.get(imza(c)) || 0) + 1)); return m; };
    const eski = sayac(Anketler.bul(a.id).cevaplar), ayni = a.anonim && s.cevaplar.length > 1 && [...sayac(s.cevaplar)].every(([i, n]) => (eski.get(i) || 0) >= n);
    const yaz = () => { const r = this.#kaydet(a, s.cevaplar); this.#sistem.yenile(); setTimeout(() => dialogAc('Cevaplar yüklendi', `<p><b>${r.eklenen}</b> yeni cevap eklendi${r.yenilenen ? `, <b>${r.yenilenen}</b> kişinin cevabı yenilendi` : ''}.</p>${s.tanimsiz.length ? `<p>Programda bulunamadığı için atlanan ${s.tanimsiz.length} satır: ${esc(Yazi.liste(s.tanimsiz, 8))}.</p>` : ''}${s.taninmayan ? `<p>${s.taninmayan} hücredeki cevap anlaşılamadı, boş sayıldı.</p>` : ''}`, [{ ad: 'Tamam', primary: true }]), 0); };
    if (ayni) onayla('Bu dosyadaki cevapların hepsi zaten kayıtlı görünüyor. Yine de bir kez daha eklensin mi?', yaz); else yaz();
  }
  #formYazdir(a) {
    raporOnizle(`${a.ad} · Boş form`, `<article class="rapor-sayfa ak-form"><h1>${esc(a.ad)}</h1><p>${a.anonim ? 'Bu anket kimliksizdir; lütfen adınızı yazmayın.' : `${a.bag === 'aday' ? 'Aday öğrencinin' : 'Öğrencinin'} adı soyadı: <span class="ak-cizgi kisa"></span> Sınıfı / no: <span class="ak-cizgi kisa"></span>`}${a.hakkinda ? ' Öğretmen: <span class="ak-cizgi kisa"></span>' : ''}</p>${a.sorular.some(s => s.tur === 'likert') ? `<p><b>Puanlar:</b> ${LikertTuru.ETIKET.map((e, i) => `${i + 1} = ${e.toLocaleLowerCase('tr')}`).join(', ')}</p>` : ''}
      <ol>${a.sorular.map(s => `<li><span>${esc(s.metin)}</span><div>${ANKET_TURLERI[s.tur].kagit(s)}</div></li>`).join('')}</ol><p>Katıldığınız için teşekkür ederiz.</p></article>`, 'dikey');
  }
}
