/* Kritik Kazanım Takip · İş bölümü: hangi iş hangi donanımda çalışır?
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

/* EKRAN KARTI (GPU)        : hareketler (yalnız transform ve opacity değişir; style.css), kalemle çizim (hazır yollar), kaydırma.
 * İŞLEMCİ · ARKA ÇEKİRDEK  : PDF okuma (pdf.js işçisi), büyük Excel okuma (ArkaIsci), şifreleme (tarayıcının WebCrypto'su).
 * İŞLEMCİ · ANA ÇEKİRDEK   : tıklama, yazma, kısa hesaplar. Uzun listeler ParcaliIs ile bölünür; arada ekran boyanır ve tıklanabilir.
 * Yeni iş eklerken: ekranı 50 ms'den uzun tutuyorsa ve sayfaya dokunmuyorsa ArkaIsci'ye, dokunuyorsa ParcaliIs'e verin. */

/** Arka çekirdekte (Web Worker) çalışan işçi. Açılamazsa (kısıtlı ortam) calistir() null döner, iş ana çekirdekte yapılır. */
class ArkaIsci {
  static BOS_KAPAT = 60000;   // iş gelmezse belleği boşaltmak için kapanır
  #kod; #isci = null; #kapat = 0; #no = 0; #bekleyen = new Map(); #olmaz = false;
  constructor(kodUret) { this.#kod = kodUret; }
  async #ac() {
    if (this.#isci) return this.#isci;
    const adres = URL.createObjectURL(new Blob([await this.#kod()], { type: 'text/javascript' }));
    const w = new Worker(adres);
    const hazir = await new Promise(res => { const t = setTimeout(() => res(false), 5000), son = v => { clearTimeout(t); res(v); }; w.onerror = () => son(false); w.onmessage = () => son(true); });
    URL.revokeObjectURL(adres);
    if (!hazir) { w.terminate(); throw new Error('arka işçi açılamadı'); }
    w.onmessage = e => { const b = this.#bekleyen.get(e.data.no); this.#bekleyen.delete(e.data.no); if (e.data.hata) b?.red(new Error(e.data.hata)); else b?.tamam({ sonuc: e.data.sonuc }); this.#dinlen(); };
    w.onerror = () => { this.#bekleyen.forEach(b => b.tamam(null)); this.#bekleyen.clear(); this.kapat(); };   // işçi düştü: iş ana çekirdekte yapılır
    return (this.#isci = w);
  }
  #dinlen() { clearTimeout(this.#kapat); this.#kapat = setTimeout(() => { if (!this.#bekleyen.size) this.kapat(); }, ArkaIsci.BOS_KAPAT); }
  kapat() { clearTimeout(this.#kapat); this.#isci?.terminate(); this.#isci = null; }
  /** { sonuc } ya da işçi kullanılamıyorsa null. İşin kendi hatası olduğu gibi fırlatılır. */
  async calistir(veri) {
    if (this.#olmaz || typeof Worker === 'undefined') return null;
    let w; try { w = await (this.#acan ||= this.#ac().finally(() => { this.#acan = null; })); } catch (e) { this.#olmaz = true; return null; }
    const no = ++this.#no; clearTimeout(this.#kapat);
    return new Promise((tamam, red) => { this.#bekleyen.set(no, { tamam, red }); w.postMessage({ no, veri }); });
  }
  #acan = null;
}

/** Ekrana bağlı uzun işleri parçalar: her parçadan sonra tarayıcı ekranı boyar ve tıklamaları işler. */
class ParcaliIs {
  static BUTCE = 40;   // ms: bu kadar sürede biten işler hiç bölünmez
  #sira = 0;
  /** isler: işlev listesi. Yeni bir liste başlarsa ya da iptal() çağrılırsa eskisi yarıda kalır. */
  baslat(isler) {
    const sira = ++this.#sira; let i = 0;
    const tur = () => {
      if (sira !== this.#sira) return;
      const t = performance.now();
      while (i < isler.length && performance.now() - t < ParcaliIs.BUTCE) isler[i++]();
      if (i < isler.length) ParcaliIs.#sonra(tur);
    };
    tur();
  }
  iptal() { this.#sira++; }
  static #sonra(f) { requestAnimationFrame(() => setTimeout(f, 0)); }   // önce ekran boyanır, sonra devam edilir
}

/** Excel dosyasını sayfalara ve hücre yazılarına çevirir. Kendi başına yeten işlev: arka çekirdeğe metin olarak gönderilir. */
function excelCoz(veri, X) {
  const boyutDuzelt = ws => {   // bazı programlar sayfa boyutunu yanlış yazar; gerçek hücrelere göre düzeltilir
    let r1 = -1, c1 = -1;
    for (const k in ws) { if (k[0] === '!') continue; const a = X.utils.decode_cell(k); if (a.r > r1) r1 = a.r; if (a.c > c1) c1 = a.c; }
    if (r1 < 0) return;
    const e = ws['!ref'] ? X.utils.decode_range(ws['!ref']).e : { r: 0, c: 0 };
    ws['!ref'] = X.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: Math.max(r1, e.r), c: Math.max(c1, e.c) } });
  };
  const wb = X.read(new Uint8Array(veri), { type: 'array' });
  return wb.SheetNames.map(ad => {
    const ws = wb.Sheets[ad]; if (ws) boyutDuzelt(ws);
    return { sayfa: ad, satirlar: X.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' }).map(r => r.map(c => String(c ?? '').trim())) };
  }).filter(s => s.satirlar.some(r => r.some(c => c !== '')));
}
const EXCEL_ARKA_EN_AZ = 40 * 1024;   // bundan küçük dosya, işçiyi açmaktan daha kısa sürede okunur
const ExcelIscisi = new ArkaIsci(async () => {
  const gom = document.getElementById('xlsxGom'), adres = document.querySelector('script[src*="xlsx"]')?.src;
  const kutuphane = gom ? await gomOku('xlsxGom') : await (await fetch(adres)).text();
  return `${kutuphane}\n;const coz = ${excelCoz.toString()};\nonmessage = e => { try { postMessage({ no: e.data.no, sonuc: coz(e.data.veri, XLSX) }); } catch (h) { postMessage({ no: e.data.no, hata: String(h && h.message || h) }); } };\npostMessage('hazir');`;
});
