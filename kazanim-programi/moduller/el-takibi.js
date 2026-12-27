/* Kritik Kazanım Takip · Kamerayla el takibi (Giriş Efekti için)
 * İşaret parmağının ucu noktalı küreyi yönlendirir; el yumruk yapılıp yeniden açılınca sayfa kurulmaya başlar.
 * Görüntü cihazdan çıkmaz, kaydedilmez; kamera yalnız bekleme sırasında açıktır. El tanıma arka çekirdekte çalışır, animasyonu yavaşlatmaz.
 * El tanıma kütüphanesi: MediaPipe Tasks Vision (Apache License 2.0), vendor/el-tanima/.
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

/** Elin 21 noktasından hareketi anlar. Kamera ve ekran bilmez, yalnız hesap yapar. */
class ElHareketi {
  #yumruk = 0; #yumrukSon = -1e9; #acik = 0;
  /** Uzatılmış parmak: ucu bileğe, orta ekleminden belirgin uzaktır. Baş parmağa bakılmaz. */
  static parmaklar(n, oran) { const u = (a, b) => Math.hypot((n[a][0] - n[b][0]) * oran, n[a][1] - n[b][1]); return [8, 12, 16, 20].map(i => u(i, 0) / Math.max(1e-6, u(i - 2, 0))); }
  /** n: [[x, y] × 21] (0–1, kamera yönünde) ya da null · oran: görüntünün eni / boyu · z: ms. yer: ekranda 0–1 (aynadaki gibi); basla: yumruk açıldı */
  isle(n, oran, z) {
    if (!n) { this.#yumruk = this.#acik = 0; return { yer: null, basla: false }; }
    const p = ElHareketi.parmaklar(n, oran), yumruk = p.every(x => x < 1.02), acik = p.every(x => x > 1.12);
    this.#yumruk = yumruk ? this.#yumruk + 1 : 0; if (this.#yumruk >= 3) this.#yumrukSon = z;   // bir iki karelik yanlış okuma yumruk sayılmaz
    this.#acik = acik ? this.#acik + 1 : 0;
    const basla = this.#acik >= 2 && z - this.#yumrukSon < 1500, ger = v => Math.max(.04, Math.min(.96, .5 + (v - .5) * 1.5));   // görüntünün kenarına uzanmadan ekranın kenarına varılır
    return { yer: yumruk || !(p[0] > 1.05) ? null : [ger(1 - n[8][0]), ger(n[8][1])], yumruk, basla };
  }
}

class ElTakibi {
  static #VERI = ['kutuphane', 'yukleyici', 'cekirdek', 'model'];
  static get var() { return !!document.getElementById('elVeri-model') && typeof DecompressionStream === 'function' && typeof Worker === 'function'; }
  static get kameraVar() { return !!navigator.mediaDevices?.getUserMedia; }
  static #KOD = `let el = null;
const ac = async (b, tur) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Blob([await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()], { type: tur }); };
onmessage = async e => {
  const d = e.data;
  try {
    if (d.veri) {
      const js = 'text/javascript', [k, y, c, m] = await Promise.all([ac(d.veri[0], js), ac(d.veri[1], js), ac(d.veri[2], 'application/wasm'), ac(d.veri[3], '')]);
      importScripts(URL.createObjectURL(new Blob(['(function () { var module = { exports: {} }, exports = module.exports;', k, '\\n;self.ElKutuphane = module.exports; })();'], { type: js })));
      el = await ElKutuphane.HandLandmarker.createFromOptions({ wasmLoaderPath: URL.createObjectURL(y), wasmBinaryPath: URL.createObjectURL(c) }, { baseOptions: { modelAssetBuffer: new Uint8Array(await m.arrayBuffer()), delegate: 'CPU' }, runningMode: 'VIDEO', numHands: 1 });
      postMessage({ hazir: true });
    } else { const s = el.detectForVideo(d.kare, d.z); d.kare.close(); postMessage({ el: s.landmarks[0] ? s.landmarks[0].map(p => [p.x, p.y]) : null, z: d.z }); }
  } catch (h) { postMessage({ hata: String(h && h.message || h) }); }
};`;
  /** Kamera hatasının anlaşılır karşılığı */
  static hataMetni(h) { return !this.kameraVar ? 'Program dosyadan açıldığı için bu tarayıcı kameraya izin vermiyor.' : h?.name === 'NotAllowedError' ? 'Kamera izni verilmedi.' : h?.name === 'NotFoundError' ? 'Bu cihazda kamera bulunamadı.' : h?.name === 'NotReadableError' ? 'Kamera başka bir programda açık.' : 'Kamera açılamadı.'; }
  static #iste() { return this.kameraVar ? navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } }) : Promise.reject(new Error('kamera yok')); }
  /** Ayarlar'da açılırken: izin sorulur, kamera hemen kapatılır. Sorun varsa açıklaması, yoksa '' döner. */
  static async dene() { try { (await this.#iste()).getTracks().forEach(t => t.stop()); return ''; } catch (h) { return this.hataMetni(h); } }

  #bilgi; #akis = null; #video = null; #isci = null; #zaman = 0; #kapali = false; #hareket = new ElHareketi(); #mesgul = true;
  /** bilgi: { yer([x, y] | null), basla(), durum('hazir' | 'hata', açıklama) } */
  constructor(bilgi) { this.#bilgi = bilgi; this.#ac().catch(h => this.#hata(ElTakibi.hataMetni(h))); }
  #hata(metin) { if (this.#kapali) return; this.kapat(); this.#bilgi.durum('hata', metin); }
  async #ac() {
    const a = await ElTakibi.#iste(); if (this.#kapali) return a.getTracks().forEach(t => t.stop());   // izin beklenirken vazgeçildi
    this.#akis = a; a.getVideoTracks()[0].addEventListener('ended', () => this.#hata('Kamera kapandı.'));
    const v = this.#video = document.createElement('video'); v.muted = v.playsInline = true; v.srcObject = a; await v.play(); if (this.#kapali) return;
    const adres = URL.createObjectURL(new Blob([ElTakibi.#KOD], { type: 'text/javascript' })), w = this.#isci = new Worker(adres);
    w.onerror = () => this.#hata('El tanıma bu cihazda çalışmadı.');
    w.onmessage = e => {
      if (this.#kapali) return; const d = e.data; if (d.hata) return this.#hata('El tanıma bu cihazda çalışmadı.'); this.#mesgul = false;
      if (d.hazir) { URL.revokeObjectURL(adres); this.#bilgi.durum('hazir'); this.#zaman = setInterval(() => this.#kare(), 33); return; }
      const s = this.#hareket.isle(d.el, v.videoWidth / v.videoHeight || 4 / 3, d.z); if (s.basla) return this.#bilgi.basla(); if (!s.yumruk) this.#bilgi.yer(s.yer);   // yumrukta küre olduğu yerde bekler
    };
    w.postMessage({ veri: ElTakibi.#VERI.map(x => document.getElementById('elVeri-' + x).textContent) });
  }
  /** Bir kare bitmeden yenisi gönderilmez: yavaş cihazda kuyruk oluşmaz. */
  async #kare() {
    const v = this.#video; if (this.#mesgul || this.#kapali || v.readyState < 2) return; this.#mesgul = true;
    try { const k = await createImageBitmap(v); if (this.#kapali) return k.close(); this.#isci.postMessage({ kare: k, z: performance.now() }, [k]); } catch (h) { this.#mesgul = false; }
  }
  kapat() { this.#kapali = true; clearInterval(this.#zaman); this.#akis?.getTracks().forEach(t => t.stop()); if (this.#video) this.#video.srcObject = null; this.#isci?.terminate(); this.#akis = this.#isci = null; }
}

document.addEventListener('DOMContentLoaded', () => {   // Ayarlar > Görünüm: "Kamerayla el takibi" (veri sayfanın sonundadır)
  const k = $('#aElTakibi'), satir = $('#aElSatir');
  if (k && ElTakibi.var) {
    satir.hidden = false;
    k.addEventListener('change', async () => {
      if (k.checked) { k.disabled = true; const h = await ElTakibi.dene(); k.disabled = false; if (h) { k.checked = false; toast(h + ' Giriş ekrana dokununca başlamaya devam eder.', 5000); return; } }
      S.ayarlar.elTakibi = k.checked; kaydetHemen(); toast(k.checked ? 'Kamerayla el takibi açıldı. "Giriş Efektini oynat" ile deneyebilirsiniz.' : 'Kamerayla el takibi kapatıldı.', 4000);
    });
  }
});
