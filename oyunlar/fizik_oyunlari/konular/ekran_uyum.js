/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// EKRAN UYUMU — telefon, tablet, bilgisayar: program her ekranı kenardan kenara doldurur. Ekran boyu ile ilgili her şey yalnız buradadır.
//  • Sahnenin (#stage) boyu sabit değildir: EKRAN.W × EKRAN.H (kendi pikseli). Konu dosyalarında 1920 ya da 1080 yazılmaz; EKRAN.W, EKRAN.H, EKRAN.px(e), EKRAN.nokta(p) kullanılır.
//  • Üç düzen vardır, ekranın boyuna ve yönüne göre kendiliğinden seçilir (#stage sınıfı):
//      genis : tablet ve bilgisayar, yatay  ·  kisa : telefon, yatay  ·  dik : telefon ya da tablet, dik (paneller altta açılan karttır)
//  • Kamera 1920 × 1080'lik başvuru çerçevesine göre kurulur (görüş açısı ve oran değişmez); ekran bu çerçevenin üstünde duran bir penceredir (bak). Pencere büyükse ortamın kalanı da görünür.
(function () {
  const RW = 1920, RH = 1080, sin = (v, a, b) => Math.max(a, Math.min(b, v)), $ = i => document.getElementById(i);
  const E = window.EKRAN = {
    RW, RH, W: RW, H: RH, olcek: 1, duzen: 'genis', f: 1, cx: RW / 2, cy: RH / 2,
    get dik() { return this.duzen === 'dik'; }, get telefon() { return this.kucuk; }, kucuk: false,

    /** Ekranın gerçek boyundan (CSS pikseli) sahnenin boyunu ve düzenini bulur */
    hesap(w, h) { w = Math.max(w, 200); h = Math.max(h, 200); const kucuk = Math.min(w, h) < 560;
      if (h > w * 1.15) { const W = Math.round(sin(w * 1.45, 860, 1200)), s = w / W; return { duzen: 'dik', kucuk, olcek: s, W, H: Math.round(h / s) }; }
      const s = Math.max(Math.min(w / RW, h / RH), Math.min(.42, w / 1500)); return { duzen: kucuk || h / s < 980 ? 'kisa' : 'genis', kucuk, olcek: s, W: Math.round(w / s), H: Math.round(h / s) }; },
    /** Boyu uygular; değişen bir şey varsa true döner */
    uygula(w, h) { const o = this.hesap(w, h), im = [o.duzen, o.W, o.H, o.olcek.toFixed(5)].join(); Object.assign(this, o); const st = $('stage'); st.style.width = o.W + 'px'; st.style.height = o.H + 'px'; st.style.transform = `scale(${o.olcek})`;
      if (im === this._im) return false; const yeniDuzen = this._dz !== o.duzen; this._im = im; this._dz = o.duzen; const s = document.documentElement.style; s.setProperty('--ew', o.W + 'px'); s.setProperty('--eh', o.H + 'px'); s.setProperty('--kcg', Math.round(sin(18 * o.olcek * 1.15, 9, 18)) + 'px');
      ['genis', 'kisa', 'dik'].forEach(d => st.classList.toggle(d, d === o.duzen)); document.body.classList.toggle('dik', o.duzen === 'dik'); document.body.classList.toggle('kisa', o.duzen === 'kisa'); document.body.classList.toggle('telefon', o.kucuk);
      this._ani = true; dispatchEvent(new CustomEvent('ekranuyum', { detail: { yeniDuzen } })); return true; },

    // ---------- ekran ↔ sahne ----------
    /** Dokunma olayı → sahne pikseli */
    px(e) { const r = $('stage').getBoundingClientRect(); return { x: (e.clientX - r.left) * this.W / r.width, y: (e.clientY - r.top) * this.H / r.height }; },
    /** Sahne pikseli → ışın noktası (−1…1) */
    nd(p, v) { return v.set(p.x / this.W * 2 - 1, 1 - p.y / this.H * 2); },
    /** İzdüşüm (−1…1) → sahne pikseli */
    x(v) { return (v.x + 1) / 2 * this.W; }, y(v) { return (1 - v.y) / 2 * this.H; },
    /** Sahne pikseli → başvuru çerçevesinin noktası (−1…1): kameranın önüne konacak cisim (Teneke) için */
    basvuru(x, y) { return [((x - this.W / 2) / this.f + this.cx) / RW * 2 - 1, 1 - ((y - this.H / 2) / this.f + this.cy) / RH * 2]; },

    /** Ortala için: pencerenin başvuru çerçevesine oranı [yatay, düşey] */
    get oran() { if (!this.dik) return [1, 1]; const a = this._al || this.alan(); return [this.W / this.f / RW, (a[3] - a[1]) / this.f / RH]; },

    // ---------- kamera penceresi ----------
    /** Sahnenin boş alanı (panellerin dışında kalan yer): [sol, üst, sağ, alt]. Dik düzende paneller altta olduğu için alan üsttedir */
    alan() { const W = this.W, H = this.H; if (!this.dik) return [0, 0, W, H]; let alt = H - 110, ust = $('sub').classList.contains('q') ? 330 : 200; const gor = e => e && !e.classList.contains('hide') && !e.classList.contains('kucuk') && !e.classList.contains('kap') && e.offsetHeight > 0;
      for (const i of ['qc', 'ozelPanel', 'sbR', 'sbO', 'hkKonus', 'notlar', 'tgK']) { const e = $(i); if (gor(e)) { let y = 0; for (let k = e; k && k.id !== 'stage'; k = k.offsetParent) y += k.offsetTop; alt = Math.min(alt, y); } } return [0, ust, W, Math.max(ust + 300, alt)]; },
    /** Dik düzende başvuru çerçevesinin kaç pikseli enine sığsın (sahnenin türüne göre) */
    en() { const o = window.FZ && FZ.HIKAYE && FZ.HIKAYE.oyun; if (o) return o.goz ? 1100 : o.B || o.canli ? 1840 : 1500; if ($('sb')) return 1180; if (typeof GAME !== 'undefined' && GAME.mode !== 'game') return 1200; const p = $('ozelPanel'); if (p && !p.classList.contains('hide')) return 1300; return 1350; },
    /** Her karede: pencere yumuşakça yerine gelir (ilk karede anında) */
    bak(cam, vo, dt) { const W = this.W, H = this.H; let f, cx = RW / 2 + vo, cy = RH / 2;
      if (this.dik) { if (!this._al || --this._as < 0) { this._as = 6; this._al = this.alan(); this._en = this.en(); } const a = this._al; f = Math.max(W / this._en, (a[3] - a[1]) / 2400); cx = RW / 2; cy = RH / 2 + (H / 2 - (a[1] + a[3]) / 2) / f; }
      else f = Math.min(W / RW, H / RH);
      if (this._ani || !this.dik) { this._ani = false; this.f = f; this.cy = cy; } else { const u = 1 - Math.exp(-5 * Math.min(dt, .2)); this.f += (f - this.f) * u; this.cy += (cy - this.cy) * u; } this.cx = cx;
      this.pencere(cam); },
    /** ek: { x, y, s } sahne pikseliyle kaydırma ve ölçek (soru kadrajı) */
    pencere(cam, ek) { const s = ek ? ek.s : 1, f = this.f * s, w = this.W / f, h = this.H / f; cam.setViewOffset(RW, RH, this.cx - w / 2 - (ek ? ek.x / f : 0), this.cy - h / 2 - (ek ? ek.y / f : 0), w, h); }
  };
  // ===================== DÜZENLER =====================
  // Bütün düzenlerde ortak: menü listesi sığmazsa kayar. `kisa` ve `dik` kuralları yalnız telefonda ya da dik tutulan ekranda işler; `genis` eski görünüşün aynısıdır.
  const css = document.createElement('style'); css.textContent = `
#stage .ov-k{max-width:calc(100% - 40px);max-height:calc(100% - 24px);overflow-y:auto;scrollbar-width:none}#stage .ov-k::-webkit-scrollbar{display:none}
.kcb{width:var(--kcg,18px)!important}.kcb::before{content:'';position:absolute;inset:0 -7px 0 -9px}
#konular{max-width:calc(100% - 48px)}
/* ---- KISA: telefon yatay (yükseklik az) ---- */
.kisa #top{top:12px;height:88px}.kisa .tb{width:72px;height:68px}.kisa .tb.gez,.kisa #bNot{width:auto}
.kisa #board,.kisa #notlar,.kisa #qc,.kisa #tabB,.kisa #sekil{top:112px}.kisa #board{max-height:calc(100% - 222px)}.kisa #notlar{max-height:calc(100% - 222px)}.kisa #qc{max-height:calc(100% - 124px);padding:16px 22px;gap:10px}
.kisa #qGovde{gap:10px}.kisa #qnext{font-size:34px;padding:12px 32px}.kisa .kay{display:none}
.kisa #sekil{width:min(1130px,calc(100% - 776px));height:auto;aspect-ratio:1130/706;border-width:12px}
.kisa #tabQ,.kisa #tabO{top:200px}.kisa #tabN{top:430px}.kisa #durRozet,.kisa #hizRozet{top:116px}
.kisa #ozelPanel{top:112px;bottom:12px}
#stage.kisa #sbF,#stage.kisa #sbR{top:112px;bottom:106px}#stage.kisa .sbT{top:112px}#stage.kisa #sbM,#stage.kisa #tgS{top:116px}
.kisa #hkUst{top:110px}.kisa #hkKonus{min-height:150px;bottom:20px;padding-top:32px}.kisa .hkO .kg{max-height:calc(100% - 30px);max-width:calc(100% - 60px);padding:18px 36px 18px}.kisa .hkO .kg.koyu{margin-top:104px;max-height:calc(100% - 122px)}.kisa .hkO .goz{width:700px;height:700px}
.kisa .ov-k{padding:22px 48px}.kisa .ov-ic{font-size:72px}.kisa .ov-b{margin-top:8px;font-size:54px}.kisa .ov-t{margin-top:12px;font-size:32px}.kisa .ov-s{margin-top:10px;font-size:28px}.kisa .ov-y{margin-top:8px}.kisa .ov-dg{margin-top:20px}
.kisa #kilit .ov-ic{display:none}
#stage #ayar .ov-k{max-height:calc(100% - 24px);overflow:hidden}
.kisa #pdfPanel .ov-k{width:calc(100% - 40px);padding:12px 26px;display:grid;grid-template-columns:44% 1fr;grid-template-rows:repeat(7,auto) 1fr auto;column-gap:26px}.kisa #pdfPanel .ov-k>*{grid-column:1}.kisa #pdfPanel .pdEt:nth-child(7){grid-column:2;grid-row:1}.kisa #pdfPanel #pdKonu{grid-column:2;grid-row:2/-1;min-height:0}.kisa .pdBas{font-size:32px}.kisa .pdEt{margin:6px 0 4px}
.kisa #sesPan,.kisa #palet{top:104px}
/* ana menü ve konu menüsü (telefon yatay) */
.kisa .a-bas{margin-top:10px;font-size:46px}.kisa .a-alt,.kisa .telifAlt,.kisa .m-alt,.kisa .m-not .ks,.kisa .a-acik{display:none}
.kisa #sekmeler{margin-top:8px}.kisa #duzey button{padding:12px 34px}.kisa #sekme button{padding:6px 34px;min-width:240px}
.kisa #konular,.dik #konular{flex:1;min-height:0;overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain;align-content:start;grid-auto-rows:max-content}
.kisa #konular{grid-template-columns:1fr 1fr!important;width:auto!important;align-self:stretch;margin:12px 24px 102px;gap:14px 18px;padding:6px 60px 10px 6px}
#stage.kisa .konu .orta,#stage.dik .konu .orta{height:58px;flex:none}#stage.kisa .konu .mods,#stage.dik .konu .mods{height:78px;flex:none}#stage.kisa .konu .yari,#stage.dik .konu .yari{font-size:19px;gap:8px}#stage.kisa .konu .ad,#stage.dik .konu .ad{font-size:28px}#stage.kisa .konu .no,#stage.dik .konu .no{width:40px;height:40px;font-size:21px}#stage.kisa .konu .yl,#stage.dik .konu .yl{font-size:23px}
.kisa .m-logo{bottom:12px;left:26px;font-size:28px}.kisa .m-logo i{width:70px;height:70px}.kisa .m-fs,.kisa .m-ayar{bottom:16px}
.kisa .m-top{position:absolute;right:26px;top:18px;margin:0}.kisa .m-top .pill{font-size:34px}.kisa #mGeri{top:18px;left:26px}.kisa .m-bas{margin:26px 0 0 256px;align-self:flex-start;font-size:40px;max-width:calc(100% - 850px)}.kisa .m-bas.uzun{font-size:26px;margin-top:32px}.kisa #mMod{margin-top:26px}.kisa #cards{margin-top:18px;max-width:calc(var(--ew) - 150px)}.kisa .card{height:400px}.kisa .m-not{margin-top:8px;width:auto;padding:8px 20px}
/* ---- DİK: paneller altta açılan kart, sahne üstte ---- */
.dik #top{left:10px;right:10px;top:10px;height:176px;flex-wrap:wrap;gap:8px 10px;padding:8px 12px;align-content:center}
.dik #top .pill{order:1;font-size:26px;padding:8px 14px}.dik #tTitle{order:2;flex:1 1 0;max-width:none}.dik #tYil{order:3;font-size:26px;padding:8px 10px}.dik #bMenu{order:4}.dik #tTask{order:5;display:block;flex:0 0 100%;height:0}
.dik #top .tb{order:6;height:70px;flex:1 1 auto}.dik #top #bMenu{order:4;flex:0 0 78px}.dik #top .tb.gez{padding:0 12px;font-size:24px}.dik #top #bNot{padding:0 12px;font-size:25px}
.dik #board{left:10px;right:10px;top:196px;width:auto;max-width:none;max-height:30%}.dik #board .gorev,.dik .row{max-width:none}
.dik #notlar{left:10px;right:10px;top:196px;width:auto;max-height:62%}
.dik #qc{left:10px;right:10px;top:auto;bottom:112px;width:auto;max-height:60%;padding:18px 22px;gap:12px}.dik #qGovde>#solWrap{max-height:none}.dik .kay{display:none}
.kisa #sub{transition:none}#stage.kisa.akisAcik #sub:not(.q){left:auto!important;right:374px;transform:none;max-width:calc(100% - 1096px)!important}
.dik #sub{transition:none}
.dik #ctl{left:10px;bottom:12px}
.dik #sub:not(.q){left:50%!important;bottom:122px;max-width:calc(100% - 28px)!important;font-size:31px;padding:10px 22px}.dik #sub.q{left:50%;bottom:auto;top:270px;transform:translateX(-50%);max-width:calc(100% - 28px);font-size:28px;padding:8px 20px}
#stage.dik.akisAcik #sub:not(.q){bottom:310px}.dik:has(#go:not(.hide)) #sub:not(.q){bottom:240px}
.dik #go{right:10px;bottom:112px;font-size:38px;padding:20px 36px}.dik #akisAlt{right:10px;bottom:112px}.dik #qnext{font-size:36px;padding:14px 34px}.dik #akisTekrar{font-size:27px;padding:14px 18px}
.dik .sekmeK{font-size:22px}.dik #tabQ,.dik #tabO{top:auto;bottom:130px;width:62px;height:240px}.dik #tabB{top:200px;width:auto;height:58px;writing-mode:horizontal-tb;padding:0 18px;letter-spacing:1px}.dik #tabN{top:270px;width:auto;height:58px;writing-mode:horizontal-tb;padding:0 18px;letter-spacing:1px}
.dik.tamEkran #tabB,.dik.tamEkran #tabN{width:auto;height:52px}.dik.tamEkran #tabN{top:262px}
.dik #board:not(.hide):not(.kucuk)~#sub.q{display:none}#stage.dik:has(#palet:not(.hide):not(.kucuk)) #tabB{display:none}
.dik #durRozet,.dik #hizRozet{top:200px}#stage.dik #akisRozet{top:196px}
.dik #sesPan{left:10px;right:10px;width:auto;top:196px}.dik .sesSatir{flex-wrap:wrap}
.dik #palet{left:10px;right:10px;top:196px;max-width:none;width:auto}.dik #paletMini{left:50%;top:190px;transform:translateX(-50%)}.dik #cark{left:50%;transform:translateX(-50%);top:420px}
.dik #sekil{left:10px;top:200px;width:calc(100% - 20px);height:auto;aspect-ratio:1130/706;border-width:12px}
body.sekilli #stage.dik #qc{max-height:calc(100% - 330px - (var(--ew) - 20px)*.6248)}
#stage.dik #ozelPanel{left:10px;right:10px;top:auto;bottom:112px;width:auto;height:50%}
.dik #canlEt{bottom:122px}
.dik .ov-k{padding:32px 34px}.dik .ov-b{font-size:52px}.dik .ov-t{font-size:33px}.dik .ov-s{font-size:28px}.dik .ov-dg{flex-wrap:wrap;gap:16px}.dik .btn{font-size:34px;padding:18px 30px}
/* laboratuvar (dik): dolap altta yatay şerit, föy sekmeyle açılır */
#stage.dik #sbR{left:10px;right:10px;top:auto;bottom:112px;width:auto;height:262px}#stage.dik #sbR.kap{transform:translateY(420px)}
#stage.dik #sbR .ic{display:flex;gap:10px;overflow-x:auto;overflow-y:hidden;touch-action:pan-x;padding:2px 14px 12px;align-items:stretch}#stage.dik #sbR .iz{display:flex;gap:10px}#stage.dik #sbR .pr{touch-action:pan-x;flex:0 0 160px;min-height:0;font-size:19px}#stage.dik #sbR .kt{writing-mode:vertical-rl;transform:rotate(180deg);margin:0;border:0;border-left:2px solid #8a6238;padding:0 0 0 4px;text-align:center;font-size:17px;max-height:176px;line-height:1.05}
#stage.dik #sbF{left:10px;right:10px;top:196px;width:auto;bottom:384px}#stage.dik #sbF.kap{transform:translateX(-110%)}
.dik .sbT{top:200px}#stage.dik #sbTr{top:auto;bottom:112px;right:10px}#stage.dik #sbTf{left:10px}
#stage.dik #sbA{left:10px;right:10px;bottom:386px}#stage.dik #sbO{left:10px;right:10px}#stage.dik #sbM{top:270px;width:max-content;max-width:calc(100% - 40px)}#stage.dik #tgS{top:200px}
#stage.dik #sb.yol #sbO{top:270px!important}#stage.dik #sb.yol #sbA{right:10px!important;bottom:112px!important;flex-wrap:wrap!important}
#stage.dik #tgK{left:10px;bottom:386px;width:400px}#stage.dik #sb.gos #sbA{display:none}#stage.dik #tgB{left:290px;right:14px;width:auto}#stage.dik #tgB::before,#stage.dik #tgB::after{left:-42px;top:52px;border-width:8px 44px 30px 0;border-color:transparent #1b1f27 transparent transparent}#stage.dik #tgB::after{left:-31px;top:57px;margin:0;border-width:5px 34px 22px 0;border-right-color:#fffdf5}
/* hikâye (dik) */
.dik #hkUst{left:10px;right:10px;top:196px;flex-wrap:wrap;gap:10px}.dik #hkGorev{max-width:none;width:100%}.dik #hkSag{width:100%;justify-content:flex-end;flex-wrap:wrap}
.dik #hkKonus{left:10px;right:10px;bottom:112px;padding:38px 26px 100px 28px}.dik #hkAlt{bottom:112px;white-space:normal;width:auto;left:10px;right:10px;transform:none;flex-wrap:wrap;justify-content:center}.kisa #hkMesaj{max-width:calc(100% - 420px)}.dik #hkMesaj{bottom:112px;max-width:calc(100% - 20px)}.dik #hkAlt:not(.hide):not(:empty)~#hkMesaj{bottom:300px!important}
.dik .hkO .kg{width:calc(100% - 30px);max-height:calc(100% - 60px);padding:24px 24px 20px}.dik .hkO .alt{flex-wrap:wrap}.dik .hkO table{font-size:23px}.dik .hkO td,.dik .hkO th{padding:5px 8px}.dik .hkO .goz{width:calc(var(--ew) - 70px);height:calc(var(--ew) - 70px)}
/* menüler (dik) */
.dik .a-bas{font-size:72px;margin-top:26px}.dik .a-alt{font-size:24px;text-align:center;padding:0 20px}.dik .telifAlt,.dik .a-acik,.dik .m-alt,.dik .m-not{display:none}
.dik #sekmeler{flex-direction:column;gap:12px;margin-top:16px}.dik #sekme{max-width:calc(100% - 30px)}.dik #sekme button{min-width:0;padding:10px 38px}
.dik #konular{width:auto!important;align-self:stretch;margin:18px 14px 190px;gap:16px;padding:6px 44px 10px 6px;grid-template-columns:1fr!important}
#stage.dik .konu .orta{height:64px}#stage.dik .konu .mods{height:92px}#stage.dik .konu .yari{flex-direction:column;font-size:21px;gap:6px;text-align:center}
.dik .m-logo{left:22px;bottom:104px;font-size:30px}.dik .m-logo i{width:70px;height:70px}.dik .m-fs,.dik .m-ayar{bottom:18px;font-size:28px;padding:16px 20px}.dik #bFs,.dik #bFs2{right:112px}.dik .m-fs.m-kl{right:18px;padding:16px}.dik #bAyar{right:auto;left:18px}.dik #bSifir{right:auto;left:18px}
.dik #mGeri{left:14px;top:18px}.dik .m-top{margin-top:22px;align-self:flex-end;margin-right:18px;max-width:calc(100% - 270px)}.dik .m-top .pill{font-size:24px;padding:12px 14px;white-space:nowrap}.dik .m-bas.uzun{font-size:46px}.dik .m-bas{font-size:56px;text-align:center;padding:0 16px;margin-top:24px}
.dik #mMod{flex-wrap:wrap;justify-content:center;border-radius:34px;margin:16px 14px 0}.dik #mMod button{padding:14px 22px;font-size:26px}
.dik #kartSar{flex:1;min-height:0;width:auto;align-self:stretch;max-width:none;margin:18px 14px 190px;display:flex}.dik .kartOk{display:none}
.dik #cards,.dik #cards.cok{margin:0;flex:1;width:auto;max-width:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(370px,1fr));gap:16px;overflow-x:hidden;overflow-y:auto;touch-action:pan-y;scroll-snap-type:none;align-content:start;padding:4px 44px 10px 4px}
.dik #cards .card,.dik #cards.cok .card{width:auto;height:380px;padding:20px 18px 16px}.dik .c-ic,.dik #cards.cok .c-ic{font-size:64px}.dik .c-ad{font-size:31px}
/* telefonda küçük yazılı panellerin içi büyütülür */
.telefon #sbF .ic{zoom:1.16}.telefon #ozGovde{zoom:1.08}.telefon .dik #sbF .ic{zoom:1.35}.telefon .dik #ozGovde{zoom:1.14}.telefon #sbP{zoom:1.15}.telefon #palet{zoom:1.2}.telefon .dik #palet{zoom:1.28;left:8px;right:8px;top:154px}.telefon #ozelPanel .kart i,.telefon #ozelPanel .kart>span{font-size:18px}
@media (hover:none){.m-not .ks{display:none}}
`; document.head.appendChild(css);
  // biçim kuralları konu dosyalarınınkinden sonra gelsin (eşit ağırlıkta bu dosya kazanır)
  addEventListener('DOMContentLoaded', () => document.head.appendChild(css));
})();
