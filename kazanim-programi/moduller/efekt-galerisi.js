/* Kritik Kazanım Takip · Efekt galerisi (Milenyum)
 * Ayarlar > Görünüm > "Efektlere bak": programdaki efektler adlarıyla, tek pencerede, örnek verilerle oynar.
 * Ana sayfadaki dağılan küre burada yer almaz. Yeni efekt eklemek için LISTE'ye bir satır yazmak yeterlidir.
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

class EfektGalerisi {
  /** ad · nerede kullanıldığı · ne yaptığı · çizim (tuval) ya da grafik (örnek grafiğin üstünde) */
  static LISTE = [
    { ad: 'Giriş Efekti', yer: 'Şifreden sonra ve bölüm geçişlerinde', ne: 'Küredeki noktalar beyaz ışığa girer, renkli ışıklar olarak dağılır. Işıklar kutuların çerçevesini çizer, yazıları yazar ve söner.', alt: () => EfektGalerisi.#miniSayfa(), cizim: (W, H, d) => EfektGalerisi.#giris(W, H, d), tam: true },
    { ad: 'Hücresel Nöron', yer: 'Bekleme ekranı', ne: 'Hücre yavaşça dolar, eşiğe gelince ateşler; sinyal kolundan komşusuna gider.', cizim: () => NoronKitap.hucresel() },
    { ad: 'Yapay Zekâ Ağı', yer: 'Şifre ekranı', ne: 'Sinyaller katman katman soldan sağa akar, bağlar güçlendikçe parlar.', cizim: () => NoronKitap.yapay() },
    { ad: 'Canlı Kalp', yer: 'Dağılım grafiğinin sağı', ne: 'Sonuçlar bir aradaysa canlı ve yeşil, dağınıksa yavaş ve kırmızı atar.', cizim: () => EfektGalerisi.#kalp() },
    { ad: 'Nöron Yolculuğu', yer: 'Bekleme ekranı', ne: 'Hücre ateşler, sinyal yapay ağdan geçer ve noktalar küreye toplanır.', cizim: () => NoronKitap.akis(), durum: { oran: .85 }, genis: true },
    { ad: 'Sinyal Ağı', yer: 'Noktalı grafikler', ne: 'Grafiğin noktaları birbirine bağlanır, aralarında sinyaller dolaşır.', grafik: 'ag' },
    { ad: 'Yükseliş Yıldızları', yer: 'Dağılım grafiği', ne: 'Yeşil yükselen, sarı en az değişen, kırmızı düşen öğrencinin yolunu izler; sonda ada dönüşür.', cizim: (W, H) => EfektGalerisi.#yildiz(W, H), genis: true },
    { ad: 'Toplanan Noktalar', yer: 'Bütün grafikler', ne: 'Dağınık noktalar bir araya gelir ve grafiği oluşturur.', grafik: 'dogus' },
  ];
  static #rast(t) { return () => (t = (t * 16807) % 2147483647) / 2147483647; }
  /** Giriş Efekti'nin kurduğu küçük örnek sayfa */
  static #miniSayfa() {
    const kart = (a, b, c) => `<div class="ml-kart"><h4>${a}</h4><p>${b}</p><button type="button" tabindex="-1">${c}</button></div>`;
    return `<div class="ml-mini" aria-hidden="true"><h3>Günaydın</h3><p>Öğrencilerin eksik kazanımlarını sınav sonuçlarından belirleyin.</p><div>${kart('Öğrenciler', 'Sınıf listesini yükleyin.', 'Aç')}${kart('Kazanımlar', 'Konu listesini seçin.', 'Aç')}${kart('Sınavlar', 'Cevap anahtarını ekleyin.', 'Aç')}${kart('Sonuçlar', 'Sonuçları girin.', 'Aç')}</div></div>`;
  }
  static #giris(W, H, d) {
    if (typeof GirisEfekti === 'undefined') return { tekKare: true, ciz() {} };
    const yeni = () => new GirisEfekti({ W, H, parcalar: GirisEfekti.topla(d.querySelector('.ml-mini'), d.getBoundingClientRect(), 40) }); let e = yeni(), z = 0;
    return { tekKare: true, ciz(c, w, h, dt) { if (e.bitti) { z += dt; if (z < 1.4) return; z = 0; e = yeni(); } c.scale(w / W, h / H); e.ciz(c, W, H, dt); } };   // bitince kısa bir ara verip yeniden oynar
  }
  static #kalp() {
    const r = this.#rast(29), k = new TutarlilikKuresi({ noktalar: Array.from({ length: 240 }, (_, i) => ({ sid: 's' + i % 8, v: 50 + (r() - .5) * 42, tam: 100, ort: 50, dg: null, renk: `var(--g-${i % 4 + 1})` })) }, true); k.hareket = 'karisik'; return k;
  }
  /** Örnek dokuz öğrenci: üçü yükselir, üçü az değişir, üçü düşer. Kutunun gerçek boyutunda kurulur ki adlar gerilmesin. */
  static #yildiz(W, H) {
    const r = this.#rast(11), l = [], ust = 20, alt = H - 24, orta = (ust + alt) / 2, boy = (alt - ust) / 2;
    for (let o = 0; o < 9; o++) { const yon = o < 3 ? 1 : o < 6 ? 0 : -1; for (let i = 0; i < 8; i++) { const py = orta + boy * ((o % 3 - 1) * .3 + yon * (.6 - i * .17) + (r() - .5) * .2); l.push({ kim: 'o' + o, donem: String(i), t: i, px: 20 + i * (W - 40) / 7, py, v: (H - py) / 3 }); } }
    return new DegisimYildizlari({ W, H, noktalar: l, secili: '', adBul: k => `Öğrenci ${+k.slice(1) + 1}` });
  }
  static #ornekGrafik(tur) {
    const r = this.#rast(5), p = Array.from({ length: tur === 'ag' ? 46 : 14 }, (_, i) => tur === 'ag' ? [16 + r() * 328, 16 + r() * 148] : [20 + i * 24.6, 130 - i * 6 + (r() - .5) * 50]);
    return `<svg viewBox="0 0 360 180" aria-hidden="true">${tur === 'dogus' ? `<path d="M${p.map(q => q.map(x => x.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="var(--g-1)" stroke-width="2.5"/>` : ''}${p.map(q => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4" fill="var(--g-1)"/>`).join('')}</svg>`;
  }

  #zaman = 0;
  constructor() {
    const satir = $('#aNoronSatir'); if (!satir) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.id = 'aEfektler'; b.textContent = 'Efektlere bak'; b.style.marginTop = '10px'; b.onclick = () => this.ac();
    const g = document.createElement('button'); g.type = 'button'; g.className = 'btn'; g.id = 'aGirisOynat'; g.textContent = 'Giriş Efektini oynat'; g.style.margin = '10px 0 0 8px';
    g.onclick = () => { if (!Arayuzler.secili.giris(false, true)) toast(MilenyumArayuzu.efekt ? 'Cihazınızda hareketler azaltıldığı için efekt oynatılamıyor.' : `Önce "${Arayuzler.secili.efektAd}" seçeneğini açın.`); };
    satir.append(b, g);
  }
  ac() {
    const L = EfektGalerisi.LISTE, dlg = $('#dlg'), duran = !MilenyumArayuzu.efekt || ML_AZ_HAREKET.matches;
    dialogAc('Efektler', `${duran ? `<p class="muted">${MilenyumArayuzu.efekt ? 'Cihazınızda hareketler azaltıldığı' : '"Nöron efektleri" kapalı olduğu'} için görüntüler hareketsizdir.</p>` : ''}<div class="ml-galeri">${L.map((e, i) => `<figure class="${e.tam ? 'tam' : e.genis ? 'genis' : ''}"><div class="ml-sahne" data-i="${i}">${e.grafik ? EfektGalerisi.#ornekGrafik(e.grafik) : (e.alt ? e.alt() : '') + '<canvas></canvas>'}</div><figcaption><b>${e.ad}</b><span>${e.yer}</span><p>${e.ne}</p></figcaption></figure>`).join('')}</div>`, [{ ad: 'Kapat', primary: true }]);
    dlg.classList.add('ml-galeri-pencere'); $('#dlgIcerik').scrollTop = 0;
    dlg.addEventListener('close', () => { clearInterval(this.#zaman); dlg.classList.remove('ml-galeri-pencere'); $('#dlgIcerik').innerHTML = ''; }, { once: true });
    const grafik = [];
    dlg.querySelectorAll('.ml-sahne').forEach(d => { const e = L[d.dataset.i]; if (e.grafik) { grafik.push([d.querySelector('svg'), e.grafik]); return; } new NoronSahne(d.querySelector('canvas'), e.cizim(d.clientWidth, d.clientHeight, d), { ...e.durum }); });
    if (duran) return;
    const oyna = ilk => grafik.forEach(([s, t]) => { if (ilk || t === 'dogus') GrafikEfekti.onizle(s, t); });
    oyna(true); clearInterval(this.#zaman); this.#zaman = setInterval(() => oyna(false), 3200);   // "Toplanan Noktalar" bir kez oynayan efekttir: yinelenir
  }
}
new EfektGalerisi();
