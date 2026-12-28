/* Kritik Kazanım Takip · Arayüzler: programın görünümü Ayarlar'dan seçilir (aynı anda yalnız biri çalışır)
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

/** Bir arayüz: ac() seçilince, kapat() başka arayüze geçilince çağrılır. */
class ProgramArayuzu extends Soyut {
  #kod; #ad; #aciklama;
  constructor(kod, ad, aciklama) { super(); if (new.target === ProgramArayuzu) this._soyut('constructor'); this.#kod = kod; this.#ad = ad; this.#aciklama = aciklama; }
  get kod() { return this.#kod; }
  get ad() { return this.#ad; }
  get aciklama() { return this.#aciklama; }
  /** true: hep koyu renkli · null: "Koyu mod" düğmesine uyar */
  get koyu() { return null; }
  get efektli() { return false; }
  /** Ayarlar'daki efekt düğmesinin adı */
  get efektAd() { return 'Nöron efektleri'; }
  ac() {}
  kapat() {}
  ayarDegisti() {}
  /** Doğru şifreden sonra arayüzün kendi giriş efektini oynatır; yoksa false döner, ortak hoş geldin animasyonu oynar. */
  giris() { return false; }
  /** Kullanıcı ana başlığa basınca, sayfa değişmeden önce çağrılır. */
  gecisOncesi() {}
  /** Kullanıcı ana başlıklardan başka bir bölüme geçince çağrılır. */
  gecis() {}
}
class KlasikArayuz extends ProgramArayuzu { constructor() { super('klasik', 'Klasik arayüz', 'Programın bilinen, sade görünümü.'); } }

const Arayuzler = new class {
  #liste = new Map(); #acik = null;
  /** Arayüz modülü program açıldıktan sonra yüklenirse ve seçili olan oysa hemen uygulanır. */
  kaydol(a) { this.#liste.set(a.kod, a); if (this.#acik && S.ayarlar.arayuz === a.kod) this.uygula(); return this; }
  get secili() { return this.#liste.get(S.ayarlar.arayuz) || this.#liste.get('klasik'); }
  uygula() {
    const a = this.secili, kok = document.documentElement;
    if (this.#acik && this.#acik !== a) this.#acik.kapat();
    kok.dataset.arayuz = a.kod;
    kok.dataset.tema = (a.koyu ?? S.ayarlar.koyuMod) ? 'koyu' : 'acik';
    if (this.#acik !== a) { this.#acik = a; a.ac(); } else a.ayarDegisti();
    this.#ayarCiz(a);
  }
  #ayarCiz(a) {
    const s = $('#aArayuz'); if (!s) return;
    s.innerHTML = [...this.#liste.values()].map(x => `<option value="${x.kod}">${esc(x.ad)}</option>`).join(''); s.value = a.kod;
    $('#aArayuzNot').textContent = a.aciklama;
    $('#aNoronSatir').hidden = !a.efektli; $('#aNoronEfekt').checked = S.ayarlar.noronEfekt !== false; $('#aNoronAd').textContent = a.efektAd;
    $('#aKoyuMod').disabled = a.koyu != null; $('#aKoyuNot').hidden = a.koyu == null;
  }
  olaylar() {
    $('#aArayuz').addEventListener('change', e => { S.ayarlar.arayuz = e.target.value; kaydetHemen(); temaUygula(); toast(`${this.secili.ad} açıldı.`); });
    $('#aNoronEfekt').addEventListener('change', e => { S.ayarlar.noronEfekt = e.target.checked; kaydetHemen(); temaUygula(); toast(`${this.secili.efektAd} ${e.target.checked ? 'açıldı' : 'kapatıldı'}.`); });
  }
}();
Arayuzler.kaydol(new KlasikArayuz());

/** Bölüm geçişi: yalnız beş ana başlıktan biri başka bir bölümü açtıysa seçili arayüzün geçiş efekti oynar. Sekmelerde, ayarlarda ve aramada oynamaz. */
const BolumGecisi = new class {
  #once = '';
  kur() {
    addEventListener('click', e => { this.#once = aktifModul; const b = e.target.closest?.('#moduller [data-modul]'); if (b && b.dataset.modul !== aktifModul && $('#kilit')?.hidden) Arayuzler.secili.gecisOncesi(); }, true);
    addEventListener('click', e => { if (aktifModul !== this.#once && e.target.closest?.('#moduller [data-modul]') && $('#kilit')?.hidden) Arayuzler.secili.gecis(); });
  }
};
BolumGecisi.kur();
