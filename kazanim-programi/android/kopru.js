/* Android köprüsü: tarayıcının yaptığı dosya kaydetme ve yazdırma işini uygulama yapar. Yalnız APK'daki sayfaya eklenir. */
(() => {
  const A = window.KtAndroid; if (!A) return;
  const kaydet = async a => {
    try {
      const b = await (await fetch(a.href)).blob(), ad = a.download || 'dosya', r = new FileReader();
      r.onload = () => A.kaydet(ad, b.type || 'application/octet-stream', String(r.result).split(',')[1] || ''); r.readAsDataURL(b);
    } catch (e) { A.kaydet('', '', ''); }
  };
  const P = HTMLAnchorElement.prototype, tikla = P.click, gonder = P.dispatchEvent, dosya = a => a.hasAttribute('download') && /^(blob|data):/.test(a.href);
  P.click = function () { return dosya(this) ? void kaydet(this) : tikla.call(this); };
  P.dispatchEvent = function (e) { if (e.type === 'click' && dosya(this)) { kaydet(this); return true; } return gonder.call(this, e); };
  document.addEventListener('click', e => { const a = e.target.closest?.('a[download]'); if (a && dosya(a)) { e.preventDefault(); kaydet(a); } }, true);
  // Tam ekran ve döndürme kilidi Android'in kendi yöntemiyle yapılır: sayfa başka bir pencereye taşınmaz
  let tam = document.documentElement; A.tamEkran(true);   // uygulama doğrudan tam ekran açılır
  const tamYap = v => { tam = v; A.tamEkran(!!v); document.dispatchEvent(new Event('fullscreenchange')); return Promise.resolve(); };
  Object.defineProperty(Document.prototype, 'fullscreenElement', { configurable: true, get: () => tam });
  Element.prototype.requestFullscreen = function () { return tamYap(this); }; Document.prototype.exitFullscreen = () => { A.yonKilidi(false); return tamYap(null); };
  if (window.ScreenOrientation) { ScreenOrientation.prototype.lock = () => { A.yonKilidi(true); return Promise.resolve(); }; ScreenOrientation.prototype.unlock = () => A.yonKilidi(false); }
  // Android'de yazdırma beklemez: çıktı hazırlanana kadar açılmak istenen pencereler sıraya alınır, yoksa kâğıda onlar çıkar
  let yaziliyor = false, sira = []; const D = HTMLDialogElement.prototype, ac = D.showModal;
  D.showModal = function () { if (yaziliyor) { if (!sira.includes(this)) sira.push(this); } else ac.call(this); };
  window.print = () => { if (yaziliyor) return; yaziliyor = true; dispatchEvent(new Event('beforeprint')); A.yazdir(document.title); };
  window.__ktYazdirmaBitti = () => { if (!yaziliyor) return; yaziliyor = false; dispatchEvent(new Event('afterprint')); sira.splice(0).forEach(d => { if (!d.open) ac.call(d); }); };
})();
