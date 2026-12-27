/* Kritik Kazanım Takip · Kamerayla el takibi (Giriş Efekti için)
 * İşaret parmağı noktalı küreyi yönlendirir. Bitişik iki parmakta (işaret ve orta) ışık yerinde kalır, yalnız noktalar parmakları izler; el yumruk yapılıp yeniden açılınca
 * sayfa kurulmaya başlar. Açık el, yumruk ve üçlü işaret (baş, işaret ve küçük parmak açık) noktaları halka, girdap ve yağmur yapar.
 * Kurt işaretinde küre dalgalanır, rock işaretinde ritimle zıplar. Baş ve işaret parmağı birleştirilince küre tutulur, elle çekilir, bırakılınca orada kalır.
 * Görüntü cihazdan çıkmaz, kaydedilmez; kamera yalnız bekleme sırasında açıktır. El tanıma arka çekirdekte çalışır, animasyonu yavaşlatmaz.
 * El tanıma kütüphanesi: MediaPipe Tasks Vision (Apache License 2.0), vendor/el-tanima/.
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

/** Elin 21 noktasından hareketi anlar. Kamera ve ekran bilmez, yalnız hesap yapar. */
/** El noktalarından (21 nokta) hareketi çıkarır. Uzunluklar avuç boyuna oranlanır: elin kameraya uzaklığı sonucu değiştirmez. */
class ElHareketi {
  #yumruk = 0; #yumrukSon = -1e9; #acik = 0; #iki = false; #ad = ''; #adSay = 0; #isaret = ''; #isaretSon = -1e9;
  #tut = null; #tutSay = 0; #son = [.5, .5]; #birak = null; #nokta = null; #tek = 0;   // #tut: tutma başladığında elin ve kürenin yeri · #son: ışığın son yeri · #nokta: ışıktan ayrılan noktaların yeri (iki parmak) · #birak: bırakıldığı yer
  static #olc(n, oran) { const u = (a, b) => Math.hypot((n[a][0] - n[b][0]) * oran, n[a][1] - n[b][1]), avuc = Math.max(1e-6, u(0, 9)); return (a, b) => u(a, b) / avuc; }
  /** Uzatılmış parmak: ucu bileğe, orta ekleminden belirgin uzaktır. Sıra: işaret, orta, yüzük, küçük. Baş parmağa ayrıca bakılır. */
  static parmaklar(n, oran) { const u = this.#olc(n, oran); return [8, 12, 16, 20].map(i => u(i, 0) / Math.max(1e-6, u(i - 2, 0))); }
  /** Bitişik iki parmak: işaret ve orta parmak uzatılmış, öbürleri kapalı, uçlar yan yana. Başladıktan sonra parmaklar biraz ayrılsa da sürer. */
  #bitisik(u, p) { return p[0] > 1.05 && p[1] > 1.05 && p[2] < 1.12 && p[3] < 1.12 && (!!this.#nokta || u(8, 12) < .38); }
  /** İşaret ve küçük parmak açıkken öbür üçüne bakılır. 'uclu': baş parmak yana açık · 'rock': orta ve yüzük avuca kapalı, baş parmak üstlerinde
   *  'kurt': orta ve yüzük öne uzanır, uçları baş parmağın ucuyla birleşir (kurdun ağzı) · arada kalırsa '' */
  static boynuz(n, oran, p = this.parmaklar(n, oran)) {
    if (!(p[0] > 1.12 && p[3] > .96 && p[1] < 1.25 && p[2] < 1.25)) return '';
    const u = this.#olc(n, oran), uc = Math.min(u(4, 12), u(4, 16)), uzanan = (u(12, 9) + u(16, 13)) / 2;
    if (Math.max(u(4, 12), u(4, 16)) < .42 && uzanan > ElHareketi.UZANAN) return 'kurt';
    if (p[3] < 1.12 || p[1] > 1.08 || p[2] > 1.08) return '';
    return uc > .5 && u(4, 17) > .9 ? 'uclu' : uc < .4 || u(4, 17) < .75 ? 'rock' : '';
  }
  static UZANAN = .41;   // gerçek ellerde ölçüldü: rock 0,17–0,35 · kurt 0,46–0,57; yandan duran elde küçük parmak kısa görünür
  /** Baş ve işaret parmağının uçları birleşik, öbür üç parmak açık: tutma. Gerçek elde ölçülen aralık: birleşikken 0,03–0,24, ayrıkken 0,33 ve üstü */
  #tutuyor(u, p) { return p[1] > 1.08 && p[2] > 1.08 && p[3] > 1.08 && u(4, 8) < (this.#tut ? .31 : .27); }
  /** n: [[x, y] × 21] (0–1, kamera yönünde) ya da null · oran: görüntünün eni / boyu · z: ms.
   *  yer: ekranda 0–1 (aynadaki gibi), null: ortaya döner · nokta: noktalar ışıktan ayrı buraya gider · basla: sayfa kurulsun · isaret: 'kurt' | 'rock' | 'uclu' | 'acik' | 'yumruk' | '' · tut: baş ve işaret parmağı birleşik · el: ikisinin ortası (0–1, aynadaki gibi) */
  isle(n, oran, z) {
    if (!n) { this.#yumruk = this.#acik = this.#adSay = this.#tutSay = 0; this.#iki = false; this.#nokta = null; if (this.#tut) { this.#tut = null; this.#birak = this.#son; } if (!this.#birak) this.#son = [.5, .5]; return { yer: this.#birak, nokta: null, el: null, basla: false, isaret: '', tut: false }; }
    const u = ElHareketi.#olc(n, oran), p = ElHareketi.parmaklar(n, oran), yumruk = p.every(x => x < 1.02), acik = p.every(x => x > 1.12);
    this.#yumruk = yumruk ? this.#yumruk + 1 : 0; if (this.#yumruk >= 3) this.#yumrukSon = z;   // bir iki karelik yanlış okuma yumruk sayılmaz
    this.#acik = acik ? this.#acik + 1 : 0;
    const boynuz = ElHareketi.boynuz(n, oran, p); this.#adSay = boynuz && boynuz === this.#ad ? this.#adSay + 1 : 1; this.#ad = boynuz;
    const ad = this.#yumruk >= 3 ? 'yumruk' : this.#acik >= 4 && z - this.#yumrukSon > 1500 ? 'acik' : this.#adSay >= 3 ? boynuz : '';
    if (ad) { this.#isaret = ad; this.#isaretSon = z; } else if (z - this.#isaretSon > 250) this.#isaret = '';
    const basla = this.#acik >= 2 && z - this.#yumrukSon < 1500;
    const sinir = v => Math.max(.04, Math.min(.96, v)), yer = (...l) => [sinir(.5 - (l.reduce((t, i) => t + n[i][0], 0) / l.length - .5) * 1.5), sinir(.5 + (l.reduce((t, i) => t + n[i][1], 0) / l.length - .5) * 1.5)];   // görüntünün kenarına uzanmadan ekranın kenarına varılır
    this.#iki = this.#bitisik(u, p); let y = null;
    // Tut, çek, bırak: küre elin gittiği kadar gider, uçlar ayrılınca olduğu yerde kalır
    this.#tutSay = this.#tutuyor(u, p) ? this.#tutSay + 1 : 0; const e = [1 - (n[4][0] + n[8][0]) / 2, (n[4][1] + n[8][1]) / 2];
    if (this.#tutSay >= 2) { this.#tut ||= { e, y: this.#son }; y = [0, 1].map(i => sinir(this.#tut.y[i] + (e[i] - this.#tut.e[i]) * 1.8)); }
    else if (this.#tut) { this.#tut = null; this.#birak = this.#son; }
    if (this.#iki && !this.#tutSay) this.#nokta = yer(8, 12);
    const tekParmak = !this.#iki && !boynuz && p[0] > 1.05 && !(p[1] > 1.05 && p[2] > 1.05); this.#tek = tekParmak ? this.#tek + 1 : 0;
    if (this.#nokta && (this.#tut || boynuz && this.#adSay >= 3 || this.#tek >= 8 || this.#acik >= 8)) this.#nokta = null;   // el kapanırken bir an tek parmak görünür: ışık yerinden oynamasın
    if (!this.#nokta && !this.#tut && !this.#tutSay && !yumruk) {
      if (boynuz === 'uclu') y = this.#son; else if (boynuz) y = yer(8, 20); else if (tekParmak) y = yer(8);   // açık el küreyi çekmez
      if (y) this.#birak = null;
    }
    if (y) this.#son = y; else if (yumruk || acik || this.#tutSay || this.#nokta) y = this.#son; else y = this.#birak;
    return { iki: this.#iki, boynuz, isaret: this.#isaret, tut: !!this.#tut, el: e, yer: y, nokta: this.#nokta, yumruk, basla };
  }
}

class ElTakibi {
  static #VERI = ['kutuphane', 'yukleyici', 'cekirdek', 'model'];
  static get var() { return (!!window.KT_WEB || !!document.getElementById('elVeri-model')) && typeof DecompressionStream === 'function' && typeof Worker === 'function'; }
  static get kameraVar() { return !!navigator.mediaDevices?.getUserMedia; }
  static #KOD = `let el = null;
const ac = async (b, tur) => { let u = b; if (typeof b === 'string') { const s = atob(b); u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); } return new Blob([await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()], { type: tur }); };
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
  /** İnternet sürümünde el tanıma verisi yalnız kamera açılınca indirilir; tek dosyada sayfanın sonunda durur. */
  static #veriAl() { return Promise.all(this.#VERI.map(async x => { const e = document.getElementById('elVeri-' + x); if (e) return e.textContent; const r = await fetch(`vendor/el-tanima/${x}.gz`); if (!r.ok) throw new Error('el verisi'); return r.arrayBuffer(); })); }
  /** Kamera hatasının anlaşılır karşılığı */
  static hataMetni(h) { return !this.kameraVar ? 'Program dosyadan açıldığı için bu tarayıcı kameraya izin vermiyor.' : ['NotAllowedError', 'NotSupportedError', 'SecurityError'].includes(h?.name) ? 'Kamera izni verilmedi.' : h?.name === 'NotFoundError' ? 'Bu cihazda kamera bulunamadı.' : h?.name === 'NotReadableError' ? 'Kamera başka bir programda açık.' : 'Kamera açılamadı.'; }
  static async #iste() {
    if (!this.kameraVar) throw new Error('kamera yok');
    try { return await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } } }); }
    catch (h) { if (h.name === 'NotAllowedError' || h.name === 'NotFoundError') throw h; return navigator.mediaDevices.getUserMedia({ audio: false, video: true }); }   // istenen boyutu vermeyen kamerada ne varsa o kullanılır
  }
  /** Ayarlar'da açılırken: izin sorulur, kamera hemen kapatılır. Sorun varsa açıklaması, yoksa '' döner. */
  static async dene() { let h = null; try { (await this.#iste()).getTracks().forEach(t => t.stop()); } catch (x) { h = x; } await this.#durumYaz(h); return h ? this.hataMetni(h) : ''; }
  /** Kameranın neden açılmadığını ve ne yapılacağını Ayarlar'da kalıcı olarak yazar. */
  static async #durumYaz(h) {
    const k = $('#aKameraDurum'); if (!k) return; let izin = 'bilinmiyor'; try { izin = { granted: 'verilmiş', denied: 'engelli', prompt: 'sorulmamış' }[(await navigator.permissions.query({ name: 'camera' })).state] || izin; } catch (e) { /* bu tarayıcı izin durumunu söylemiyor */ }
    const adres = location.protocol.replace(':', ''), l = [];
    if (!h) l.push('Kamera çalışıyor, izin tamam. Şimdi "Kamerayla el takibi"ni ya da "Elle kaydırma"yı açabilirsiniz.');
    else if (!this.kameraVar && adres === 'https') l.push('Bu tarayıcı kamerayı desteklemiyor.', 'Programı Chrome, Safari ya da Firefox ile açın; başka bir uygulamanın içinden açmayın.');
    else if (!this.kameraVar) l.push('Tarayıcı, izin sorusunu bu sayfada hiç göstermiyor.', `Program internet adresinden değil, dosyadan açılmış (adres türü: ${adres}). Tablet ayarlarında kamera izni açık olsa da bu değişmez.`, 'Çözüm: Programı "https" ile başlayan bir adresten açın ya da kameralı bir bilgisayarda Chrome ile açın.');
    else if (['NotAllowedError', 'NotSupportedError', 'SecurityError'].includes(h.name)) l.push(izin === 'engelli' ? 'Tarayıcı bu sayfa için kamerayı engellemiş, bu yüzden bir daha sormuyor.' : 'Kamera izni verilmedi.', izin === 'engelli' ? 'Adres çubuğunun solundaki simgeye dokunun, "İzinler"den kamerayı açın ve sayfayı yenileyin.' : 'Düğmeye yeniden basın, çıkan soruda "İzin ver"i seçin.', ...(adres === 'https' ? [] : [`Soru hiç çıkmıyorsa program dosyadan açıldığı için engelleniyor olabilir (adres türü: ${adres}). O zaman "https" ile başlayan bir adresten açmak gerekir.`]));
    else l.push(this.hataMetni(h), h.name === 'NotReadableError' ? 'Kamerayı kullanan öbür uygulamayı kapatıp yeniden deneyin.' : 'Cihazı yeniden başlatıp bir daha deneyin.');
    l.push(`Ayrıntı: adres ${adres} · güvenli sayfa ${window.isSecureContext ? 'evet' : 'hayır'} · izin ${izin} · hata ${h ? h.name : 'yok'}`);
    k.innerHTML = l.map((y, i) => i === l.length - 1 ? `<small>${esc(y)}</small>` : i ? `<p>${esc(y)}</p>` : `<b>${esc(y)}</b>`).join(''); k.dataset.durum = h ? 'hata' : 'tamam'; k.hidden = false;
  }

  #bilgi; #akis = null; #video = null; #isci = null; #zaman = 0; #kapali = false; #hareket = new ElHareketi(); #mesgul = true; #gordu = 0; #sonKare = 0; #dinlen = 0;
  /** bilgi: { yer([x, y] | null, noktaların ayrı yeri | null), isaret('kurt' | 'rock' | '', tutuluyor mu), el([x, y] | null, tutuluyor mu), tasarruf: el görünmezken seyrek bak, basla(), durum('hazir' | 'hata', açıklama) } */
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
      if (d.hazir) { URL.revokeObjectURL(adres); this.#bilgi.durum('hazir'); this.#zaman = setInterval(() => this.#kare(), 16); return; }
      const simdi = performance.now(), sure = simdi - d.z; this.#dinlen = Math.max(d.z + 40, simdi + (sure > 25 ? sure * .7 : 0));   // tanıma uzun sürüyorsa araya nefes payı girer: tablet ısınmaz, ekran takılmaz
      const s = this.#hareket.isle(d.el, v.videoWidth / v.videoHeight || 4 / 3, d.z); if (s.basla) return this.#bilgi.basla(); this.#bilgi.isaret?.(s.isaret, s.tut); this.#bilgi.el?.(s.el, s.tut); if (d.el) this.#gordu = d.z; if (!s.yumruk) this.#bilgi.yer(s.yer, s.nokta);   // yumrukta küre olduğu yerde bekler
    };
    const veri = await ElTakibi.#veriAl(); if (!this.#kapali) w.postMessage({ veri }, veri.filter(x => typeof x !== 'string'));
  }
  /** Bir kare bitmeden yenisi gönderilmez: yavaş cihazda kuyruk oluşmaz. */
  async #kare() {
    const v = this.#video; if (this.#mesgul || this.#kapali || v.readyState < 2) return; const z = performance.now(); if (z < this.#dinlen) return; if (this.#bilgi.tasarruf && z - this.#gordu > 2000 && z - this.#sonKare < 200) return; this.#sonKare = z; this.#mesgul = true;
    try { const k = await createImageBitmap(v); if (this.#kapali) return k.close(); this.#isci.postMessage({ kare: k, z }, [k]); } catch (h) { this.#mesgul = false; }
  }
  kapat() { this.#kapali = true; clearInterval(this.#zaman); this.#akis?.getTracks().forEach(t => t.stop()); if (this.#video) this.#video.srcObject = null; this.#isci?.terminate(); this.#akis = this.#isci = null; }
}

document.addEventListener('DOMContentLoaded', () => {   // Ayarlar > Görünüm: "Kamerayla el takibi" (veri sayfanın sonundadır)
  const k = $('#aElTakibi'), satir = $('#aElSatir');
  if (k && ElTakibi.var) {
    satir.hidden = false; const iz = $('#aKameraIzni'); $('#aKameraSatir').hidden = false;
    iz.addEventListener('click', async () => { iz.disabled = true; await ElTakibi.dene(); iz.disabled = false; });
    k.addEventListener('change', async () => {
      if (k.checked) { k.disabled = true; const h = await ElTakibi.dene(); k.disabled = false; if (h) { k.checked = false; toast(h + ' Giriş ekrana dokununca başlamaya devam eder.', 5000); return; } }
      S.ayarlar.elTakibi = k.checked; kaydetHemen(); toast(k.checked ? 'Kamerayla el takibi açıldı. "Giriş Efektini oynat" ile deneyebilirsiniz.' : 'Kamerayla el takibi kapatıldı.', 4000);
    });
  }
});
