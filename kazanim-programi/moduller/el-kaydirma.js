/* Kritik Kazanım Takip · Elle Kaydırma
 * Kameranın önünde baş ve işaret parmağının uçları birleştirilince sayfa kaydırma çubuğundan tutulmuş gibi olur: el inince aşağı,
 * çıkınca yukarı kayar; uçlar ayrılınca durur. Yalnız Milenyum arayüzünde vardır ve başta kapalıdır (Ayarlar > Görünüm > "Elle kaydırma"). Açıkken ekranda kamera düğmesi durur.
 * Kamera yalnız program açık ve görünürken çalışır; şifre ekranında, sekme arkadayken ve Giriş Efekti oynarken kapanır.
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

class ElKaydirma {
  static #acik = null; static #zaman = 0; static #hata = false;
  static get #uygun() { return !!S.ayarlar.elKaydirma && S.ayarlar.arayuz === 'milenyum' && ElTakibi.var && !this.#hata && !document.hidden && $('#kilit').hidden && !document.querySelector('.giris-efekti'); }
  /** Koşullar değişince kamerayı açar ya da kapatır. Açılış kısa bir süre bekletilir: şifreden hemen sonra Giriş Efekti başlayabilir. */
  static guncelle() {
    if (!S) return;   // bilgiler henüz okunmadı; şifre ekranı kalkınca yeniden çağrılır
    const k = $('#aElKaydirma'); if (k && !k.disabled) k.checked = !!S.ayarlar.elKaydirma;
    if (!$('#kilit').hidden) this.#hata = false;   // yeniden girişte bir daha denenir
    clearTimeout(this.#zaman); if (!this.#uygun) { this.#acik?.kapat(); this.#acik = null; return; }
    if (!this.#acik) this.#zaman = setTimeout(() => { if (this.#uygun && !this.#acik) this.#acik = new ElKaydirma(); }, 500);
  }
  static ayarla(v) { S.ayarlar.elKaydirma = v; this.#hata = false; kaydetHemen(); this.guncelle(); }
  static kur() {
    const k = $('#aElKaydirma'); if (!k || !ElTakibi.var) return; $('#aElKaydirmaSatir').hidden = false;
    k.addEventListener('change', async () => {
      if (k.checked) { k.disabled = true; const h = await ElTakibi.dene(); k.disabled = false; if (h) { k.checked = false; toast(h + ' Elle kaydırma açılamadı.', 5000); return; } }
      this.ayarla(k.checked); toast(k.checked ? 'Elle kaydırma açıldı. Baş ve işaret parmağınızı birleştirip elinizi aşağı ya da yukarı götürün.' : 'Elle kaydırma kapatıldı, kamera kapandı.', 5000);
    });
    const g = () => this.guncelle(); new MutationObserver(g).observe(document.body, { childList: true, attributes: true, attributeFilter: ['class'] }); document.addEventListener('visibilitychange', g); g();
  }

  #el; #dugme; #imlec; #hedef = null; #bas = null; #istenen = 0; #yer = 0; #raf = 0; #dlg = null;
  constructor() {
    const d = this.#dugme = document.createElement('button'); d.type = 'button'; d.className = 'ek-dugme no-print'; d.innerHTML = '<i aria-hidden="true"></i><span role="status">Kamera açılıyor…</span><b>Kapat</b>'; d.title = 'Elle kaydırmayı ve kamerayı kapat';
    d.addEventListener('click', () => { ElKaydirma.ayarla(false); toast('Elle kaydırma kapatıldı, kamera kapandı.'); });
    const i = this.#imlec = document.createElement('div'); i.className = 'ek-imlec no-print'; i.setAttribute('aria-hidden', 'true'); i.popover = 'manual'; document.body.append(d, i);
    this.#el = new ElTakibi({
      tasarruf: true, yer() {}, basla() {}, el: (e, tut) => this.#izle(e, tut),
      durum: (s, metin) => { if (s === 'hazir') return this.#yaz('El kamerası açık'); ElKaydirma.#hata = true; ElKaydirma.guncelle(); toast(metin + ' Elle kaydırma şimdilik çalışmıyor.', 5000); },
    });
  }
  #yaz(y) { const s = this.#dugme.querySelector('span'); if (s.textContent !== y) s.textContent = y; }
  /** El imleci açık pencerenin de üstünde görünsün */
  #goster() { const i = this.#imlec, d = [...document.querySelectorAll('dialog[open]')].at(-1) || null; if (i.matches(':popover-open') && d === this.#dlg) return; if (i.matches(':popover-open')) i.hidePopover(); this.#dlg = d; i.showPopover(); }
  /** İmlecin altındaki kaydırılabilir alan; yoksa açık penceredeki en büyük alan, o da yoksa sayfanın kendisi */
  static alan(x, y) {
    const olur = e => e.scrollHeight - e.clientHeight > 4 && /auto|scroll/.test(getComputedStyle(e).overflowY), sayfa = document.scrollingElement;
    for (let e = document.elementFromPoint(x, y); e && e !== document.body && e !== sayfa; e = e.parentElement) if (olur(e)) return e;
    const d = [...document.querySelectorAll('dialog[open]')].at(-1); if (d) return [d, ...d.querySelectorAll('*')].filter(olur).sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0] || null;
    return sayfa;
  }
  /** e: parmak uçlarının ortası (0–1, aynadaki gibi) ya da null */
  #izle(e, tut) {
    const i = this.#imlec; if (!e) { this.#birak(); if (i.matches(':popover-open')) i.hidePopover(); return; }
    this.#goster(); const sinir = v => Math.max(.02, Math.min(.98, .5 + (v - .5) * 1.5)), x = sinir(e[0]) * innerWidth, y = sinir(e[1]) * innerHeight;
    i.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; i.classList.toggle('tut', tut);
    if (!tut) return this.#birak();
    if (!this.#hedef) { const h = ElKaydirma.alan(x, y); if (!h) return; this.#hedef = h; this.#bas = [e[1], h.scrollTop]; this.#yer = this.#istenen = h.scrollTop; this.#yaz('Sayfa tutuldu'); this.#raf = requestAnimationFrame(this.#kay); }
    // Uzun sayfada el aynı yolu giderken daha çok kayar, ama okunamayacak kadar hızlanmaz
    const h = this.#hedef, son = h.scrollHeight - h.clientHeight, kat = Math.max(2.4 * h.clientHeight, Math.min(5 * h.clientHeight, son * .5)), f = e[1] - this.#bas[0], ol = Math.sign(f) * Math.max(0, Math.abs(f) - .012);   // elin titremesi kaydırmaz
    this.#istenen = this.#bas[1] + ol * kat; const s = Math.max(0, Math.min(son, this.#istenen)); if (s !== this.#istenen) { this.#bas[1] += s - this.#istenen; this.#istenen = s; }   // sona gelince geri dönüş hemen başlar
  }
  #kay = () => { const h = this.#hedef; if (!h) return; this.#yer += (this.#istenen - this.#yer) * .3; if (Math.abs(h.scrollTop - this.#yer) >= .5) h.scrollTo({ top: this.#yer, behavior: 'instant' }); this.#raf = requestAnimationFrame(this.#kay); };
  #birak() { if (!this.#hedef) return; this.#hedef = null; cancelAnimationFrame(this.#raf); this.#yaz('El kamerası açık'); }
  kapat() { this.#birak(); this.#el.kapat(); this.#dugme.remove(); this.#imlec.remove(); }
}
document.addEventListener('DOMContentLoaded', () => ElKaydirma.kur());
