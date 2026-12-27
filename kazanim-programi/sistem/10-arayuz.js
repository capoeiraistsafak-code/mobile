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
  ac() {}
  kapat() {}
  ayarDegisti() {}
  /** Doğru şifreden sonra arayüzün kendi giriş efektini oynatır; yoksa false döner, ortak hoş geldin animasyonu oynar. */
  giris() { return false; }
  /** Kullanıcı başka bir sayfaya (bölüm, sekme, ayarlar) geçince çağrılır. */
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
    $('#aNoronSatir').hidden = !a.efektli; $('#aNoronEfekt').checked = S.ayarlar.noronEfekt !== false;
    $('#aKoyuMod').disabled = a.koyu != null; $('#aKoyuNot').hidden = a.koyu == null;
  }
  olaylar() {
    $('#aArayuz').addEventListener('change', e => { S.ayarlar.arayuz = e.target.value; kaydetHemen(); temaUygula(); toast(`${this.secili.ad} açıldı.`); });
    $('#aNoronEfekt').addEventListener('change', e => { S.ayarlar.noronEfekt = e.target.checked; kaydetHemen(); temaUygula(); toast(e.target.checked ? 'Nöron efektleri açıldı.' : 'Nöron efektleri kapatıldı.'); });
  }
}();
Arayuzler.kaydol(new KlasikArayuz());

/** Sayfa geçişi: kullanıcının tıklaması ya da Enter'ı açık sayfayı değiştirdiyse (düğme, kısayol, arama) seçili arayüzün geçiş efekti oynar. */
const SayfaGecisi = new class {
  #son = '';
  get sayfa() { const alt = { rehberlik: () => aktifSekme, crm: () => CRM.sekme }[aktifModul]; return [aktifModul, alt?.(), $('#anSekmeler .active')?.dataset.anUst].join('|'); }
  #bak = () => { const s = this.sayfa; if (s === this.#son) return; this.#son = s; if ($('#kilit')?.hidden) Arayuzler.secili.gecis(); };
  kur() { for (const o of ['click', 'keydown']) { addEventListener(o, e => { if (o === 'keydown' && e.key !== 'Enter') return; this.#son = this.sayfa; setTimeout(this.#bak); }, true); addEventListener(o, e => { if (o === 'click' || e.key === 'Enter') this.#bak(); }); } }
};
SayfaGecisi.kur();
