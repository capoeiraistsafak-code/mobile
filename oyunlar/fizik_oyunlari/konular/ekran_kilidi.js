/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// EKRAN DÖNDÜRME KİLİDİ — "Tam ekran" düğmesinin yanındaki tuş. Basınca ekran o anki yönünde kilitlenir, yeniden basınca serbest kalır.
// İki katmanlıdır:
//  1) Tarayıcıdan yön kilidi istenir (tam ekranda). Yeni Android sürümleri büyük ekranlarda (tablet) bu isteği yok sayabilir; tarayıcı yine de “kilitlendi” der. Bu yüzden ona güvenilmez.
//  2) Tablet yine de dönerse sayfa kendini ters yöne çevirir: görüntü tablete göre yerinde kalır. Dokunma noktaları ve ölçüler de birlikte çevrilir;
//     programın geri kalanı ekranın döndüğünü fark etmez. Bu katman her tarayıcıda ve tam ekran kapalıyken de çalışır.
// Kullanım: EKRANKILIT.bagla(düğme1, düğme2, …). Başka programa aynen kopyalanabilir (bağımlılığı yok; ana dosyadan ÖNCE yüklenir).
(function () {
  const D = [], O = () => screen.orientation, tam = () => document.fullscreenElement || document.webkitFullscreenElement; let kilitli = false, mz = 0, aci0 = 0, fark = 0;
  const aci = () => { const o = O(), a = o && o.angle != null ? o.angle : window.orientation || 0; return ((a % 360) + 360) % 360; };

  // ---------- görüntüyü yerinde tutma: fark = kilitlendikten sonra tabletin döndüğü açı (0, 90, 180, 270) ----------
  const oz = (n, k) => Object.getOwnPropertyDescriptor(n, k), iw = oz(window, 'innerWidth'), ih = oz(window, 'innerHeight'), GW = () => iw.get.call(window), GH = () => ih.get.call(window);
  const EW = () => fark % 180 ? GH() : GW(), EH = () => fark % 180 ? GW() : GH();
  /** Gerçek ekran noktası → kilitli görüntüdeki nokta, ve tersi */
  const ice = (x, y) => fark === 90 ? [GH() - y, x] : fark === 180 ? [GW() - x, GH() - y] : fark === 270 ? [y, GW() - x] : [x, y], disa = (x, y) => fark === 90 ? [y, GH() - x] : fark === 180 ? [GW() - x, GH() - y] : fark === 270 ? [GW() - y, x] : [x, y];
  if (iw && iw.get && iw.configurable && ih && ih.get && ih.configurable) {
    Object.defineProperty(window, 'innerWidth', Object.assign({}, iw, { get: EW })); Object.defineProperty(window, 'innerHeight', Object.assign({}, ih, { get: EH }));
    const M = MouseEvent.prototype, X = oz(M, 'clientX').get, Y = oz(M, 'clientY').get; [['clientX', 0], ['clientY', 1], ['x', 0], ['y', 1]].forEach(([k, i]) => { const d = oz(M, k); if (d) Object.defineProperty(M, k, Object.assign({}, d, { get() { const a = X.call(this), b = Y.call(this); return fark ? ice(a, b)[i] : i ? b : a; } })); });
    const kutu = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function () { const r = kutu.call(this); if (!fark) return r; const [a, b] = ice(r.left, r.top), [c, d] = ice(r.right, r.bottom); return new DOMRect(Math.min(a, c), Math.min(b, d), Math.abs(c - a), Math.abs(d - b)); };
    const nk = Document.prototype.elementFromPoint; Document.prototype.elementFromPoint = function (x, y) { return nk.apply(this, fark ? disa(x, y) : [x, y]); };
  }
  /** Yan çevrilmiş sayfada parmakla kaydırma yönü de çevrilir (kaydırma izni ekranın eksenine göre verilir) */
  let stil = null; const kayStil = () => { if (stil) return; stil = document.createElement('style'); let t = ''; [...document.styleSheets].forEach(S => { try { [...S.cssRules].forEach(r => { const a = r.style && r.style.touchAction; if (/^pan-[xy]$/.test(a || '')) t += r.selectorText.split(',').map(q => 'html.ekYan ' + q).join(',') + `{touch-action:${a === 'pan-y' ? 'pan-x' : 'pan-y'}}`; }); } catch (e) { /* dış stil dosyası okunamaz */ } }); stil.textContent = t; document.head.appendChild(stil); };
  function tut() { const y = kilitli ? (aci() - aci0 + 360) % 360 : 0, b = document.body; if (!b) return; const degisti = y !== fark; fark = y; const s = b.style;
    if (!fark) { if (degisti) { ['inset', 'left', 'top', 'width', 'height', 'transform', 'transformOrigin'].forEach(k => { s[k] = ''; }); document.documentElement.classList.remove('ekYan'); dispatchEvent(new Event('resize')); } return; }
    const w = EW(), h = EH(), im = `${fark}|${w}|${h}`; if (!degisti && tut.im === im) return; tut.im = im; kayStil(); document.documentElement.classList.toggle('ekYan', fark % 180 !== 0);
    s.inset = 'auto'; s.left = s.top = '0'; s.width = w + 'px'; s.height = h + 'px'; s.transformOrigin = '0 0'; s.transform = fark === 90 ? `translate(0,${GH()}px) rotate(-90deg)` : fark === 180 ? `translate(${GW()}px,${GH()}px) rotate(180deg)` : `translate(${GW()}px,0) rotate(90deg)`;
    dispatchEvent(new Event('resize')); }
  let icinde = false; const bak = () => { if (icinde || !kilitli && !fark) return; icinde = true; try { tut(); } finally { icinde = false; } };
  const bakSonra = () => { bak(); [60, 200, 450, 900].forEach(t => setTimeout(bak, t)); };   // bazı tabletlerde açı ve boyut art arda değişir
  addEventListener('resize', bak); addEventListener('orientationchange', bakSonra); if (O() && O().addEventListener) O().addEventListener('change', bakSonra);

  const RESIM = k => `<svg viewBox="0 0 24 24" width="1.25em" height="1.25em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-.25em"><path d="M3.5 10.5A9 9 0 0 1 19 5.6M20.5 13.5A9 9 0 0 1 5 18.4"/><path d="M19.6 2v4h-4M4.4 22v-4h4"/><rect x="8.3" y="11" width="7.4" height="5.6" rx="1.2" fill="currentColor" stroke="none"/><path d="${k ? 'M9.8 11V9.4a2.2 2.2 0 0 1 4.4 0V11' : 'M9.8 11V8.8a2.2 2.2 0 0 1 4.2-.9'}" stroke-width="1.7"/></svg>`;
  function yaz() { D.forEach(b => { b.innerHTML = RESIM(kilitli); b.title = kilitli ? 'Ekran döndürme kilitli · açmak için dokunun' : 'Ekran döndürmeyi kilitle'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-pressed', kilitli); b.style.background = kilitli ? '#F5C400' : ''; b.style.color = kilitli ? '#141414' : ''; }); }
  function mesaj(t) { let m = document.getElementById('ekKilitMsj'); if (!m) { m = document.createElement('div'); m.id = 'ekKilitMsj'; m.style.cssText = 'position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:9999;max-width:86%;padding:12px 22px;border-radius:14px;background:rgba(20,24,32,.95);border:2px solid #F5C400;color:#fff;font:700 18px/1.35 Inter,system-ui,sans-serif;text-align:center;pointer-events:none'; document.body.appendChild(m); } m.textContent = t; m.style.display = ''; clearTimeout(mz); mz = setTimeout(() => { m.style.display = 'none'; }, 3200); }
  /** Tarayıcının kendi kilidi: çalışırsa dönme hiç görünmez, çalışmazsa ikinci katman tutar */
  async function tarayici() { const o = O(); if (!o || !o.lock) return; const yon = o.type; try { if (!tam()) { const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (f) await f.call(d); } if (kilitli) await o.lock(yon); } catch (e) { /* izin yok: görüntüyü sayfa tutar */ } }
  function degis() {
    if (kilitli) { kilitli = false; try { O().unlock(); } catch (e) { /* zaten açık */ } tut(); yaz(); return mesaj('Ekran döndürme serbest'); }
    aci0 = aci(); kilitli = true; yaz(); mesaj(`Ekran ${GW() > GH() ? 'yatay' : 'dikey'} yönde kilitlendi`); tarayici(); }
  // Tam ekrandan çıkınca tarayıcı kendi kilidini bırakır; ikinci katman tutmayı sürdürür, tuş kilitli kalır
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(o => document.addEventListener(o, bakSonra));
  window.EKRANKILIT = { bagla: (...b) => { b.filter(Boolean).forEach(q => { D.push(q); q.addEventListener('click', degis); }); yaz(); }, degis, get kilitli() { return kilitli; }, get fark() { return fark; } };
})();
