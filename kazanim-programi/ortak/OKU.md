# Milenyum efekti (başka programlar için)

`milenyum-efekt.js` tek dosyadır; `moduller/giris-efekti.js` dosyasından `python3 ortak/uret.py` ile üretilir, elle değiştirilmez.

- `MilenyumEfekt.ayarla({ kok, kilitli, dugmeler, acik })`
  - `kok()`: ışıkların kuracağı açık sayfanın ögesi. Altta kalan gizlenmemiş sayfalar kurulmasın diye verilir.
  - `kilitli()`: şifre ekranı gibi efektin oynamayacağı durum.
  - `dugmeler`: efekt sürerken basılırsa doğrudan çalışacak sayfa düğmeleri (seçici).
  - `acik()`: efekt ayarı. Hareket azaltma açıksa efekt zaten oynamaz.
- `MilenyumEfekt.giris()`: açılış. Yıldız bekler; dokununca ya da noktalar yıldıza götürülünce sayfa kurulur.
- `MilenyumEfekt.gecis()`: sayfa geçişi, 2 saniye. Yeni sayfa açıldıktan sonra, aynı olayda çağrılır.
- `class="me-atla"` verilen öge kurulmaz.

Görünüm (renkler, düğmeler, kartlar): `moduller/milenyum.css`. Ana renkler: zemin `#040b14`, kart `#081624`, yazı `#d9f3fb`, soluk yazı `#86adbe`, çizgi `#12384c`, vurgu `#35d3f5`, yeşil `#2fd6a3`, sarı `#ffb547`, kırmızı `#ff6b7a`.

## Fizik Oyunları'nda denenen bağlantı

```html
<script src="konular/milenyum-efekt.js"></script><script>
(() => { const g = i => { const e = document.getElementById(i); return !!e && !e.classList.contains('hide'); };
const sayfa = () => g('ayar') ? 'ayar' : g('ana') ? 'ana|' + document.querySelector('#duzey .on')?.dataset.d : g('menu') ? 'menu' : 'oyun';
MilenyumEfekt.ayarla({ kilitli: () => g('kilit') || g('ckSor'), kok: () => document.getElementById({ ayar: 'ayar', ana: 'ana', menu: 'menu' }[sayfa().split('|')[0]] || 'stage') });
let son = ''; addEventListener('click', () => { son = sayfa(); setTimeout(() => { if (sayfa() !== son && !g('kilit')) MilenyumEfekt.gecis(); }); }, true);
let kilit = g('kilit') || g('ckSor'); new MutationObserver(() => { const k = g('kilit') || g('ckSor'); if (kilit && !k) MilenyumEfekt.giris(); kilit = k; }).observe(document.getElementById('stage'), { subtree: true, attributes: true, attributeFilter: ['class'] });
})();</script>
```
