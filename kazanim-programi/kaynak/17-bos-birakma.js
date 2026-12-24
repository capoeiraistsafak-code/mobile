/* Kritik Kazanım Takip · Boş bırakma analizi ve soru sekmesi
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// --- Boş bırakma analizi: öğrenciler soruları neden boş bırakıyor? ---
// Başarı yüzdesi = doğru ÷ bütün sorular olduğu için her boş soru başarıyı düşürür. Boşların nerede toplandığına bakılarak
// olası neden çıkarılır: süre (boşlar dersin son sorularında artıyorsa), konu eksiği / zor soru (boşlar zor sorularda ve belli
// konularda), emin olamama (çözdüğü soruların çoğu doğru ama yine de boş bırakıyor), birkaç öğrenci (boşların çoğu az kişide).
const bosBos = () => ({ d: 0, y: 0, b: 0 });
const bosEkle = (x, v) => { if (v === 'Y') x.y++; else if (v === 'B') x.b++; else x.d++; };
const bosOran = x => { const n = x.d + x.y + x.b; return n ? x.b / n * 100 : NaN; };
const bosIsabet = x => (x.d + x.y ? x.d / (x.d + x.y) * 100 : NaN);   // çözdüğü (boş bırakmadığı) sorularda doğru yüzdesi
/** kayit: [{s, o}] (seçili kapsam, sınav türü ve dönem); ders: '' (bütün dersler), '@sozel', '@sayisal' ya da ders adı. */
const bosOnbellek = new WeakMap();   // kayıt listesi → {surum, ders → sonuç}: aynı ekranda birkaç kez istenir, bir kez hesaplanır
function bosAnaliz(kayit, ders = AN.ders) {
  let x = bosOnbellek.get(kayit);
  if (!x || x.surum !== veriSurum || x.n !== kayit.length) bosOnbellek.set(kayit, x = { surum: veriSurum, n: kayit.length, m: new Map() });
  if (!x.m.has(ders)) x.m.set(ders, bosHesapla(kayit, ders));
  return x.m.get(ders);
}
function bosHesapla(kayit, ders) {
  const top = bosBos(), dersler = new Map(), konular = new Map(), ogr = new Map(), sorular = new Map();
  const ceyrek = [0, 1, 2, 3].map(bosBos);
  const sinavlar = new Map();
  let bolenT = 0;
  const cift = new Set();
  for (const { s, o } of kayit) {
    if (cift.has(s.id + '|' + o.id)) continue;
    cift.add(s.id + '|' + o.id);
    const r = S.sonuclar[s.id]?.[o.id];
    if (!r) continue;
    // Sorunun dersi, konusu, ders içindeki yeri ve sayaçları sınav başına BİR KEZ bulunur; öğrenci döngüsünde yalnız sayılır.
    let sl = sinavlar.get(s.id);
    if (!sl) {
      const g = new Map();
      s.sorular.forEach(q => { const d = q.ders || 'Diğer'; if (!g.has(d)) g.set(d, []); g.get(d).push(q); });
      const sira = new Map();
      g.forEach(l => l.sort((a, b) => a.no - b.no).forEach((q, i) => sira.set(q.no, l.length > 1 ? i / (l.length - 1) : 0)));
      const uyar = new Map([...g.keys()].map(d => [d, dersSecimUyar(d, ders)]));
      sl = s.sorular.filter(q => uyar.get(q.ders || 'Diğer')).map(q => ({ no: q.no, d: q.ders || 'Diğer', konu: soruKonu(q), c: Math.min(3, Math.floor((sira.get(q.no) ?? 0) * 4)), dx: null, kx: null, sx: null }));
      sinavlar.set(s.id, sl);
    }
    const bolenO = /^[5-8]$/.test(String(s.seviye || sinifBul(o.sinifId)?.seviye || '')) ? 3 : 4;
    let ox = ogr.get(o.id);
    for (const q of sl) {
      const v = r[q.no];
      if (v === 'X') continue;   // kayıtta yalnız yanlış (Y) ve boş (B) yazılır; değer yoksa doğru
      if (!q.dx) {
        if (!dersler.has(q.d)) dersler.set(q.d, { ...bosBos(), ceyrek: [0, 1, 2, 3].map(bosBos) });
        const kk = q.d + '|' + q.konu, sk = s.id + '|' + q.no;
        if (!konular.has(kk)) konular.set(kk, { ders: q.d, konu: q.konu, ...bosBos() });
        if (!sorular.has(sk)) sorular.set(sk, { ders: q.d, ...bosBos() });
        q.dx = dersler.get(q.d); q.kx = konular.get(kk); q.sx = sorular.get(sk);
      }
      if (!ox) ogr.set(o.id, ox = { o, ...bosBos() });
      bosEkle(top, v); bosEkle(q.dx, v); bosEkle(ceyrek[q.c], v); bosEkle(q.dx.ceyrek[q.c], v); bosEkle(q.kx, v); bosEkle(ox, v); bosEkle(q.sx, v);
      bolenT += bolenO;
    }
  }
  const n = top.d + top.y + top.b;
  if (!n) return null;
  const bolen = bolenT / n;   // yanlış cezası: 4 (lise) ya da 3 (ortaokul) yanlış 1 doğruyu götürür
  // soru zorluğu: sorunun bu öğrencilerdeki doğru yüzdesine göre üçe bölünür (kolay / orta / zor)
  const sl = [...sorular.values()].filter(x => x.d + x.y + x.b >= 2).map(x => ({ ...x, dogru: x.d / (x.d + x.y + x.b) })).sort((a, b) => b.dogru - a.dogru);
  const zorluk = [bosBos(), bosBos(), bosBos()];
  sl.forEach((x, i) => { const z = zorluk[Math.min(2, Math.floor(i / sl.length * 3))]; z.d += x.d; z.y += x.y; z.b += x.b; });
  // boşların kaçta kaçı en çok boş bırakan %20 öğrencide
  const ol = [...ogr.values()].sort((a, b) => b.b - a.b);
  const ilk20 = ol.slice(0, Math.max(1, Math.ceil(ol.length * .2))).reduce((t, x) => t + x.b, 0);
  return { top, n, bolen, dersler, konular, ogr: ol, ceyrek, zorluk, yogun: top.b ? ilk20 / top.b * 100 : 0, ogrSay: ol.length };
}
/** Boşlar, çözülen sorulardaki doğru yüzdesiyle çözülseydi: beklenen başarı yüzdesi ve net değişimi. */
function bosKazanc(x, bolen) {
  const n = x.d + x.y + x.b, is = x.d + x.y ? x.d / (x.d + x.y) : 0;
  return { simdi: n ? x.d / n * 100 : NaN, sonra: n ? (x.d + x.b * is) / n * 100 : NaN, net: x.b * (is - (1 - is) / bolen), isabet: is * 100 };
}
/** Olası nedenler (kanıtıyla). */
function bosNedenler(a, x = a.top, ceyrek = a.ceyrek) {
  const l = [], bo = bosOran(x), is = bosIsabet(x);
  if (!(bo >= 3)) return [{ k: 'iyi', ad: 'Boş bırakma az', aciklama: `Soruların yalnız %${fmt(bo, 0)} kadarı boş; başarıyı belirgin biçimde düşürmüyor.` }];
  const c0 = bosOran(ceyrek[0]), c3 = bosOran(ceyrek[3]);
  if (c3 >= c0 * 1.6 && c3 - c0 >= 6) l.push({ k: 'sure', ad: 'Süre yetmiyor olabilir', aciklama: `Dersin ilk sorularında boş %${fmt(c0, 0)}, son sorularında %${fmt(c3, 0)}. Boşlar sona doğru artıyor; öğrenciler son sorulara zaman ayıramıyor. Öneri: süre tutarak deneme çözme, soru atlama taktiği.` });
  const [k, , z] = a.zorluk.map(bosOran);
  if (z >= Math.max(k * 2, k + 8)) l.push({ k: 'zor', ad: 'Zor sorularda boş bırakılıyor (konu eksiği)', aciklama: `Kolay sorularda boş %${fmt(k, 0)}, zor sorularda %${fmt(z, 0)}. Öğrenci soruyu çözecek bilgiyi bulamayınca boş bırakıyor. Öneri: aşağıda en çok boş bırakılan konuların tekrarı.` });
  if (is >= 55 && bo >= 12) l.push({ k: 'emin', ad: 'Emin olamayınca boş bırakıyor', aciklama: `Öğrenciler çözdükleri soruların %${fmt(is, 0)} kadarını doğru yapıyor, yine de soruların %${fmt(bo, 0)} kadarını boş bırakıyor. “Yanlış doğruyu götürür” kaygısıyla bildiği ya da ikiye indirdiği soruyu da boş bırakıyor olabilir. Öneri: şıkları elemeyi çalışmak; boşlar çözülse başarı yükselir.` });
  else if (is < 35) l.push({ k: 'bilgi', ad: 'Çözülen sorular da çoğunlukla yanlış', aciklama: `Çözülen soruların yalnız %${fmt(is, 0)} kadarı doğru. Boş bırakmanın asıl nedeni bilgi eksiği; önce konu öğretimi gerekir.` });
  if (a.ogrSay >= 5 && a.yogun >= 50) l.push({ k: 'kisi', ad: 'Boşların çoğu birkaç öğrencide', aciklama: `Boşların %${fmt(a.yogun, 0)} kadarı, en çok boş bırakan %20 öğrencide toplanıyor. Bu öğrencilerle bireysel görüşme (rehberlik) önerilir.` });
  if (!l.length) l.push({ k: 'genel', ad: 'Boşlar her yere yayılmış', aciklama: `Soruların %${fmt(bo, 0)} kadarı boş; belli bir yerde (son sorular, zor sorular, belli öğrenciler) toplanmıyor. Genel çalışma ve deneme alışkanlığı önerilir.` });
  return l;
}
const bosCubuk = (ad, x, en) => { const v = bosOran(x); return `<div class="bos-cubuk"><span>${ad}</span><i><b style="width:${Number.isFinite(v) ? Math.max(1, v / Math.max(en, 1) * 100).toFixed(1) : 0}%"></b></i><em>${Number.isFinite(v) ? '%' + fmt(v, 0) : '—'}</em></div>`; };
const BOS_IKON = { sure: '⏱', zor: '📚', emin: '❔', bilgi: '📕', kisi: '👤', genel: '•', iyi: '✓' };
/** Öğrenci Gelişim > alt kutudaki "Boş bırakma" sekmesi (rapor = true: PDF için daha sade). */
function bosSekmeHtml(kayit, rapor = false) {
  const a = bosAnaliz(kayit);
  if (!a) return '<p class="muted">Bu seçimde cevap bilgisi olan sonuç yok.</p>';
  const dersAd = AN.ders ? dersSecimAdi(AN.ders) : 'bütün dersler';
  const kz = bosKazanc(a.top, a.bolen);
  const sinavSay = new Set(kayit.map(k => k.s.id + '|' + k.o.id)).size;
  const kpi = (ad, v, alt) => `<div><span>${ad}</span><b>${v}</b><small>${alt}</small></div>`;
  let h = `
    <div class="bos-kpi">
      ${kpi('Boş bırakılan sorular', '%' + fmt(bosOran(a.top), 1), `${a.top.b} soru · sınav başına öğrenci başı ${fmt(a.top.b / Math.max(1, sinavSay), 1)}`)}
      ${kpi('Çözülen sorularda doğru', '%' + fmt(kz.isabet, 0), `${a.top.d} doğru · ${a.top.y} yanlış`)}
      ${kpi('Şu anki başarı', '%' + fmt(kz.simdi, 1), 'doğru ÷ bütün sorular')}
      ${kpi('Boşlar da çözülseydi', '%' + fmt(kz.sonra, 1), `beklenen başarı · net ${kz.net >= 0 ? '+' : '−'}${fmt(Math.abs(kz.net / Math.max(1, sinavSay)), 2)} (sınav başına)`)}
    </div>
    <h3 class="bos-h">Olası nedenler</h3>
    <ul class="bos-neden">${bosNedenler(a).map(x => `<li class="${x.k}"><i aria-hidden="true">${BOS_IKON[x.k]}</i><div><b>${x.ad}</b><span>${x.aciklama}</span></div></li>`).join('')}</ul>
    <p class="muted small">Bu nedenler sonuçlardaki örüntülerden çıkarılır; kesin sebebi öğrenciyle konuşarak doğrulayın. ${kz.isabet < 100 / (a.bolen + 1) ? `Not: çözülen soruların doğru yüzdesi düşük olduğu için (yanlış cezasıyla) şu an boş bırakmak neti korumaktadır.` : ''}</p>
    <div class="bos-iki">
      <div><h3 class="bos-h">Soruların yerine göre boş</h3>${['İlk çeyrek', '2. çeyrek', '3. çeyrek', 'Son çeyrek'].map((ad, i) => bosCubuk(ad, a.ceyrek[i], Math.max(...a.ceyrek.map(bosOran).filter(Number.isFinite)))).join('')}<p class="muted small">Her dersin soruları kendi içinde sıraya göre dörde bölünür. Son çeyrekte boş artıyorsa süre yetmiyor olabilir.</p></div>
      <div><h3 class="bos-h">Soruların zorluğuna göre boş</h3>${['Kolay sorular', 'Orta sorular', 'Zor sorular'].map((ad, i) => bosCubuk(ad, a.zorluk[i], Math.max(...a.zorluk.map(bosOran).filter(Number.isFinite)))).join('')}<p class="muted small">Zorluk, sorunun bu öğrencilerdeki doğru yüzdesine göre belirlenir.</p></div>
    </div>`;
  if (!AN.ders || AN.ders.startsWith('@')) {
    const dl = [...a.dersler].map(([d, x]) => ({ d, x, neden: bosNedenler(a, x, x.ceyrek).filter(q => q.k !== 'kisi' && q.k !== 'zor')[0] })).sort((p, q) => bosOran(q.x) - bosOran(p.x));
    h += `<h3 class="bos-h">Derslere göre boş bırakma</h3><div class="tablewrap"><table class="izleme bos-tablo"><thead><tr><th>Ders</th><th class="sag">Soru</th><th class="sag">Boş</th><th class="sag">Çözülende doğru</th><th class="sag">Şu anki başarı</th><th class="sag">Boşlar çözülseydi</th><th>Olası neden</th></tr></thead><tbody>
      ${dl.map(({ d, x, neden }) => { const k = bosKazanc(x, a.bolen); return `<tr ${rapor ? '' : `data-an-ders="${esc(d)}" tabindex="0"`}><td><b>${esc(d)}</b></td><td class="sag">${x.d + x.y + x.b}</td><td class="sag"><b>%${fmt(bosOran(x), 0)}</b></td><td class="sag">%${fmt(k.isabet, 0)}</td><td class="sag">%${fmt(k.simdi, 0)}</td><td class="sag">%${fmt(k.sonra, 0)}</td><td class="small">${neden ? esc(neden.ad) : ''}</td></tr>`; }).join('')}
      </tbody></table></div>${rapor ? '' : '<p class="muted small">Bir derse tıklayınca o dersin boş bırakma ayrıntısı açılır.</p>'}`;
  }
  const kl = [...a.konular.values()].filter(x => x.d + x.y + x.b >= 3 && x.b).sort((p, q) => bosOran(q) - bosOran(p) || q.b - p.b).slice(0, rapor ? 5 : 10);
  if (kl.length) h += `<h3 class="bos-h">En çok boş bırakılan konular</h3><div class="tablewrap"><table class="izleme bos-tablo"><thead><tr><th>Konu</th>${AN.ders && !AN.ders.startsWith('@') ? '' : '<th>Ders</th>'}<th class="sag">Cevap</th><th class="sag">Boş</th><th class="sag">Çözülende doğru</th></tr></thead><tbody>
      ${kl.map(x => `<tr><td>${esc(x.konu)}</td>${AN.ders && !AN.ders.startsWith('@') ? '' : `<td class="small">${esc(x.ders)}</td>`}<td class="sag">${x.d + x.y + x.b}</td><td class="sag"><b>%${fmt(bosOran(x), 0)}</b></td><td class="sag">${Number.isFinite(bosIsabet(x)) ? '%' + fmt(bosIsabet(x), 0) : '—'}</td></tr>`).join('')}
      </tbody></table></div>`;
  const ogl = a.ogr.filter(x => x.b).slice(0, rapor ? 5 : 10);
  if (ogl.length) h += `<h3 class="bos-h">En çok boş bırakan öğrenciler</h3><div class="tablewrap"><table class="izleme bos-tablo"><thead><tr><th>Öğrenci</th><th>Sınıf</th><th class="sag">Boş</th><th class="sag">Çözdüğünde doğru</th><th>Yorum</th></tr></thead><tbody>
      ${ogl.map(x => { const is = bosIsabet(x), bo = bosOran(x); const yorum = is >= 60 ? 'Çözdüğünü çoğunlukla doğru yapıyor; daha cesur olmalı' : is < 35 ? 'Konu eksiği var; önce konu tekrarı' : 'Şık eleme ve süre çalışması'; return `<tr${rapor ? '' : ` data-an-ogr="${x.o.id}" tabindex="0"`}><td><b>${esc(adSoyad(x.o))}</b></td><td class="small">${esc(sinifEtiket(sinifBul(x.o.sinifId)))}</td><td class="sag"><b>%${fmt(bo, 0)}</b> <span class="muted small">(${x.b})</span></td><td class="sag">${Number.isFinite(is) ? '%' + fmt(is, 0) : '—'}</td><td class="small">${yorum}</td></tr>`; }).join('')}
      </tbody></table></div>`;
  return h;
}

// --- Boş bırakma grafikleri (alt kutu): üstteki gibi çizgi, mum, sütun, dağılım ve pasta ---
const BOS_GRAFIKLER = [['cizgi', 'Çizgi grafik'], ['mum', 'Mum grafik'], ['sutun', 'Sütun grafik'], ['dagilim', 'Dağılım grafik'], ['pasta', 'Pasta grafik']];
/** Dönem dönem (ay / yıl / sınav) boş bırakma: dönemin boş yüzdesi, sınav sınav ve öğrenci öğrenci boş yüzdeleri. */
function bosDonemler(kayit, ders = AN.ders) {
  const map = new Map(), cift = new Set();
  for (const { s, o } of kayit) {
    if (cift.has(s.id + '|' + o.id)) continue;
    cift.add(s.id + '|' + o.id);
    const p = sinavPuan(s, o);   // önceden sayılmış ders toplamları
    if (!p) continue;
    const x = bosBos();
    for (const d in p.dersler) if (dersSecimUyar(d, ders)) { x.d += p.dersler[d].d; x.y += p.dersler[d].y; x.b += p.dersler[d].b; }
    if (!(x.d + x.y + x.b)) continue;
    const key = donemAnahtar(s);
    let d = map.get(key);
    if (!d) map.set(key, d = { key, s0: s, top: bosBos(), sinavlar: new Map(), ogr: [] });
    d.top.d += x.d; d.top.y += x.y; d.top.b += x.b;
    let sv = d.sinavlar.get(s.id);
    if (!sv) d.sinavlar.set(s.id, sv = { s, ...bosBos() });
    sv.d += x.d; sv.y += x.y; sv.b += x.b;
    d.ogr.push({ o, s, t: zamanMs(s), v: bosOran(x) });
  }
  const l = [...map.values()].sort((a, b) => cmpTr(a.key, b.key));
  l.forEach((d, i) => {
    d.ad = donemAd(d.key, d.s0); d.uzunAd = donemAd(d.key, d.s0, true);
    d.bos = bosOran(d.top);
    const n = d.top.d + d.top.y + d.top.b;
    d.dogruY = d.top.d / n * 100; d.yanlisY = d.top.y / n * 100;
    const so = [...d.sinavlar.values()].sort((a, b) => cmpTr(a.s.tarih, b.s.tarih)).map(bosOran);
    d.kapanis = so[so.length - 1]; d.acilis = i ? l[i - 1].kapanis : so[0];
    d.yuksek = Math.max(d.acilis, ...so); d.dusuk = Math.min(d.acilis, ...so);
    const ov = d.ogr.map(z => z.v).sort((a, b) => a - b);
    d.q1 = yuzdelik(ov, .25); d.q3 = yuzdelik(ov, .75);
  });
  return l;
}
/** Boş bırakma grafiği (SVG ya da pasta) ve lejantı. a: bosAnaliz sonucu. */
function bosGrafikHtml(tip, kayit, a, W = 860) {
  if (tip === 'pasta') {
    const p1 = pastaHtml('Cevapların dağılımı', [
      { ad: 'Doğru', v: a.top.d, renk: 'var(--g-up)' }, { ad: 'Yanlış', v: a.top.y, renk: 'var(--g-down)' }, { ad: 'Boş', v: a.top.b, renk: 'var(--g-4)' },
    ], 'adet', 'soru');
    const p2 = pastaHtml('Boşlar soruların yerine göre', ['İlk çeyrek', '2. çeyrek', '3. çeyrek', 'Son çeyrek'].map((ad, i) => ({ ad, v: a.ceyrek[i].b, renk: `var(--g-${[1, 7, 5, 2][i]})` })), 'adet', 'boş soru');
    let p3;
    if (!AN.ders || AN.ders.startsWith('@')) {
      const l = [...a.dersler].map(([ad, x]) => ({ ad, v: x.b })).sort((p, q) => cmpTr(p.ad, q.ad));
      if (l.length > 8) { const f = l.splice(7); l.push({ ad: 'Diğer dersler', v: f.reduce((t, x) => t + x.v, 0) }); }
      l.forEach((x, i) => { x.renk = `var(--g-${i + 1})`; });
      p3 = pastaHtml('Boşların derslere dağılımı', l, 'adet', 'boş soru');
    } else p3 = pastaHtml('Boşlar soruların zorluğuna göre', ['Kolay sorular', 'Orta sorular', 'Zor sorular'].map((ad, i) => ({ ad, v: a.zorluk[i].b, renk: `var(--g-${[3, 4, 8][i]})` })), 'adet', 'boş soru');
    return `<div class="pasta-izgara">${p1}${p2}${p3}</div><p class="grafik-alt">Dilimlerin üzerine gelince sayısı ve yüzdesi ortada görünür.</p>`;
  }
  const dl = bosDonemler(kayit);
  if (!dl.length) return '<p class="muted">Grafik için sonuç yok.</p>';
  const dag = tip === 'dagilim';
  const H = dag ? 300 : 280, m = { l: 46, r: 14, t: 14, b: dag ? 60 : 34 }, pw = W - m.l - m.r, ph = H - m.t - m.b, n = dl.length;
  const sutun = tip === 'sutun', mum = tip === 'mum';
  const vals = sutun ? [0, 100] : mum ? dl.flatMap(d => [d.yuksek, d.dusuk]) : dag ? dl.flatMap(d => d.ogr.map(z => z.v)) : dl.flatMap(d => [d.q1, d.q3, d.bos]);
  const ol = olcek(0, Math.max(5, ...vals.filter(Number.isFinite)), 5, true);
  ol.b = Math.min(100, ol.b); ol.ticks = ol.ticks.filter(t => t <= ol.b);
  const y = v => m.t + ph - (v - ol.a) / (ol.b - ol.a) * ph;
  const adim = pw / n, cx = i => m.l + adim * (i + .5);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Boş bırakma grafiği">`;
  s += ol.ticks.map(t => `<line class="g-grid" x1="${m.l}" x2="${m.l + pw}" y1="${y(t)}" y2="${y(t)}"/><text class="g-tick" x="${m.l - 8}" y="${y(t) + 4}" text-anchor="end">%${fmt(t, 0)}</text>`).join('');
  s += `<line class="g-axis" x1="${m.l}" x2="${m.l + pw}" y1="${m.t + ph}" y2="${m.t + ph}"/>`;
  const lj = [];
  if (dag) {
    // yatayda sınav tarihi, dikeyde öğrencinin o sınavdaki boş yüzdesi; koyu çizgi sınav ortalaması, kesikli çizgi genel yön
    const nk = dl.flatMap(d => d.ogr);
    let t0 = Math.min(...nk.map(z => z.t)), t1 = Math.max(...nk.map(z => z.t));
    const pay = Math.max((t1 - t0) * .04, 3 * 864e5); t0 -= pay; t1 += pay;
    const x = t => m.l + (t - t0) / (t1 - t0) * pw;
    const { renk, lejant } = noktaRenkleri(nk.map(z => ({ grup: sinifEtiket(sinifBul(z.o.sinifId)) })));
    const by = m.t + ph;
    const ayBas = new Date(t0); ayBas.setDate(1); if (ayBas.getTime() < t0) ayBas.setMonth(ayBas.getMonth() + 1);
    const aylar = []; for (const d = new Date(ayBas); d.getTime() <= t1; d.setMonth(d.getMonth() + 1)) aylar.push(new Date(d));
    const herAy = Math.max(1, Math.ceil(aylar.length * 48 / pw));
    s += aylar.map((d, i) => i % herAy ? '' : `<line class="g-grid" x1="${x(d.getTime())}" x2="${x(d.getTime())}" y1="${m.t}" y2="${by}" stroke-opacity=".4"/><text class="dg-zaman" x="${x(d.getTime())}" y="${by + 7}" transform="rotate(-90 ${x(d.getTime())} ${by + 7})" text-anchor="end">${AYLAR[d.getMonth()]} ${String(d.getFullYear()).slice(2)}</text>`).join('');
    s += nk.map(z => `<circle class="dg-nokta" cx="${(x(z.t) + (kaydirma(z.o.id) - .5) * 12).toFixed(1)}" cy="${y(z.v).toFixed(1)}" r="4.5" fill="${renk.get(sinifEtiket(sinifBul(z.o.sinifId)))}" fill-opacity=".7" stroke="var(--g-surface)" stroke-width="1"><title>${esc(adSoyad(z.o))} · ${esc(z.s.ad)}\nBoş: %${fmt(z.v, 0)}</title></circle>`).join('');
    const so = dl.flatMap(d => [...d.sinavlar.values()]).map(sv => ({ t: zamanMs(sv.s), v: bosOran(sv), s: sv.s })).sort((p, q) => p.t - q.t);
    if (so.length > 1) s += `<path d="${yol(so.map(o => [x(o.t), y(o.v)]))}" fill="none" stroke="var(--g-ink)" stroke-width="2"/>`;
    s += so.map(o => `<circle class="dg-nokta" cx="${x(o.t)}" cy="${y(o.v)}" r="3.5" fill="var(--g-ink)"><title>${esc(o.s.ad)} · ${tarihTr(o.s.tarih)}\nOrtalama boş: %${fmt(o.v, 0)}</title></circle>`).join('');
    // sınav tarihleri: ay etiketleriyle aynı şeritte, aynı hizada, mavi (belirgin)
    s += so.filter(o => o.t).map(o => { const d = new Date(o.t); return `<line x1="${x(o.t)}" x2="${x(o.t)}" y1="${by}" y2="${by + 4}" stroke="#2f6bff" stroke-width="1"/><text class="dg-tarih" x="${x(o.t)}" y="${by + 7}" transform="rotate(-90 ${x(o.t)} ${by + 7})" text-anchor="end">${d.getDate()} ${AYLAR[d.getMonth()]}</text>`; }).join('');
    s += `<text class="g-tick" x="${m.l + pw / 2}" y="${H - 3}" text-anchor="middle">Zaman (mavi: sınav tarihleri)</text>`;
    const e = egilim(nk.map(z => ({ x: z.t, y: z.v })));
    if (e) s += `<line x1="${x(t0)}" y1="${y(Math.max(0, e.a + e.b * t0))}" x2="${x(t1)}" y2="${y(Math.max(0, e.a + e.b * t1))}" stroke="var(--g-ink2)" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    lj.push('<span class="muted small">Bir öğrencinin bir sınavdaki boş yüzdesi · renkler: sınıf</span>', ...lejant.map(([g, rk]) => `<span><i class="nokta" style="background:${rk}"></i>${esc(g)}</span>`), '<span><i style="background:var(--g-ink)"></i>Sınav ortalaması</span>', '<span><i style="background:repeating-linear-gradient(90deg,var(--g-ink2) 0 6px,transparent 6px 10px)"></i>Eğilim (genel yön)</span>');
  } else {
    const her = Math.max(1, Math.ceil(n * 74 / pw));
    s += dl.map((d, i) => i % her && i !== n - 1 ? '' : `<text class="g-tick" x="${cx(i)}" y="${m.t + ph + 16}" text-anchor="middle">${esc(d.ad)}</text>`).join('');
    const bw = Math.max(4, Math.min(34, adim * .55));
    if (sutun) {
      // %100 yığılmış sütun: altta doğru, ortada yanlış, üstte boş
      s += dl.map(d => { let alt = 0; return [['dogruY', 'var(--g-up)', 'Doğru'], ['yanlisY', 'var(--g-down)', 'Yanlış'], ['bos', 'var(--g-4)', 'Boş']].map(([k, rk, ad]) => { const v = d[k], y1 = y(alt + v), y0 = y(alt); alt += v; return `<rect x="${cx(dl.indexOf(d)) - bw / 2}" y="${y1.toFixed(1)}" width="${bw}" height="${Math.max(0, y0 - y1 - 1).toFixed(1)}" fill="${rk}"><title>${esc(d.uzunAd)}\n${ad}: %${fmt(v, 0)}</title></rect>`; }).join(''); }).join('');
      s += dl.map((d, i) => `<text x="${cx(i)}" y="${y(100) - 3}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--g-ink)">%${fmt(d.bos, 0)}</text>`).join('');
      lj.push('<span><i class="kutu" style="background:var(--g-up)"></i>Doğru</span>', '<span><i class="kutu" style="background:var(--g-down)"></i>Yanlış</span>', '<span><i class="kutu" style="background:var(--g-4)"></i>Boş (üstteki sayı)</span>');
    } else if (mum) {
      // boş azaldıysa yeşil (iyi), arttıysa kırmızı
      s += dl.map((d, i) => { const iyi = d.kapanis <= d.acilis, rk = iyi ? 'var(--g-up)' : 'var(--g-down)'; const y1 = y(Math.max(d.acilis, d.kapanis)), y2 = y(Math.min(d.acilis, d.kapanis));
        return `<g><title>${esc(d.uzunAd)}\nAçılış: %${fmt(d.acilis, 0)} · Kapanış: %${fmt(d.kapanis, 0)}\nEn yüksek: %${fmt(d.yuksek, 0)} · En düşük: %${fmt(d.dusuk, 0)}</title><line x1="${cx(i)}" x2="${cx(i)}" y1="${y(d.yuksek)}" y2="${y(d.dusuk)}" stroke="${rk}" stroke-width="1.5"/><rect x="${cx(i) - bw / 2}" y="${y1}" width="${bw}" height="${Math.max(2, y2 - y1)}" rx="2" fill="${rk}"/></g>`; }).join('');
      lj.push('<span><i class="kutu" style="background:var(--g-up)"></i>Boş azaldı (iyi)</span>', '<span><i class="kutu" style="background:var(--g-down)"></i>Boş arttı</span>');
    } else {
      const ust = dl.map((d, i) => [cx(i), y(d.q3)]), alt = dl.map((d, i) => [cx(i), y(d.q1)]).reverse();
      s += `<path d="${yol(ust)}${yol(alt).replace(/^M/, 'L')}Z" fill="var(--g-4)" fill-opacity=".18"/>`;
      const pts = dl.map((d, i) => [cx(i), y(d.bos)]);
      s += `<path d="${yol(pts)}" class="g-line" stroke="var(--g-4)"/>`;
      s += dl.map((d, i) => `<circle cx="${cx(i)}" cy="${y(d.bos)}" r="4.5" fill="var(--g-4)" stroke="var(--g-surface)" stroke-width="2"><title>${esc(d.uzunAd)}\nBoş: %${fmt(d.bos, 1)}</title></circle>`).join('');
      lj.push('<span><i style="background:var(--g-4)"></i>Dönemin boş yüzdesi</span>', '<span><i class="kutu" style="background:var(--g-4);opacity:.3"></i>Öğrencilerin ortadaki yarısı</span>');
    }
  }
  s += '</svg>';
  const aciklama = { cizgi: 'Çizgi her dönemde soruların yüzde kaçının boş bırakıldığını gösterir; aşağı inmesi iyidir.', mum: 'Her mum bir dönem: boş yüzdesi önceki döneme göre azaldıysa yeşil, arttıysa kırmızı. Fitil, dönemdeki en yüksek ve en düşük sınavı gösterir.', sutun: 'Her sütun bir dönemdeki cevapların dağılımıdır: doğru, yanlış ve boş (toplam %100).', dagilim: 'Yatayda sınav tarihi, dikeyde öğrencinin o sınavda boş bıraktığı soruların yüzdesi. Yukarıdaki noktalar çok boş bırakan öğrencilerdir.' }[tip] || '';
  return `<div class="grafik bos-svg">${s}</div><div class="lejant">${lj.join('')}</div><p class="grafik-alt">${aciklama}</p>`;
}
/** Alt kutudaki "Boş bırakma" sekmesi: grafik türü seçimi + grafik + analiz. */
function bosSekmeBolum(kayit) {
  const a = bosAnaliz(kayit);
  if (!a) return '<p class="muted">Bu seçimde cevap bilgisi olan sonuç yok.</p>';
  const tip = BOS_GRAFIKLER.some(g => g[0] === AN.bosGrafik) ? AN.bosGrafik : 'cizgi';
  const W = Math.max(600, ($('#anIcerik')?.clientWidth || 900) - 60);
  return `<div class="bos-grafik-bas"><h3 class="bos-h">${AN.ders ? esc(dersSecimAdi(AN.ders)) : 'Bütün dersler'} · boş bırakma ${tip === 'pasta' ? 'dağılımı' : 'gidişi'}</h3>
      <span class="seg" role="group" aria-label="Boş bırakma grafik türü">${BOS_GRAFIKLER.map(([k, ad]) => `<button type="button" data-bos-grafik="${k}" class="${k === tip ? 'active' : ''}">${ad}</button>`).join('')}</span></div>
    <div class="pp-kaydir">${bosGrafikHtml(tip, kayit, a, W)}</div>${bosSekmeHtml(kayit)}`;
}

// --- Kutuların kendi yazdır düğmeleri ---
/** Alt kutudaki açık sekmeyi yazdırır: Boş bırakma (ders ders, seçilen grafikle), Öğrenciler ya da Dersler tablosu. */
function anAltYazdir() {
  const alt = AN.altSekme === 'dagilim' ? 'bos' : (AN.altSekme || 'ogrenci');
  if (!anSon) return;
  const donemBilgi = { ad: `${RAPOR_DONEM_AD[AN.donem] || ''} istatistik raporu`, aralik: raporAralik(anVeri().map(k => k.s), donemBaslangic()) };
  const altYazi = `${esc(kapsamAd())} · ${esc(AN.tur || 'Bütün sınav türleri')} · ${esc(AN.ders ? dersSecimAdi(AN.ders) : 'Bütün dersler')} · Ölçü: ${olcuAd()}`;
  let h;
  if (alt === 'ders' && !AN.ders) {
    const l = dersDegisimleri();
    h = raporBas('Öğrenci Gelişim Analizi · İstatistik raporu', `Derslere göre ${olcuAd()} gelişimi`, altYazi, donemBilgi)
      + `<table class="rapor-tablo"><thead><tr><th>Ders</th><th class="sag">İlk dönem</th><th class="sag">Son dönem</th><th class="sag">Değişim</th><th class="sag">Dönem</th></tr></thead><tbody>
        ${l.map(x => `<tr><td><b>${esc(x.ders)}</b></td><td class="sag">${olcuFmt(x.d[0].ort)}</td><td class="sag"><b>${olcuFmt(x.son)}</b></td><td class="sag">${degisimHtml(x.degisim)}</td><td class="sag">${x.d.length}</td></tr>`).join('')}</tbody></table>`;
  } else {
    const l = anSon.ogrenciler.slice().sort((a, b) => b.son - a.son);
    h = raporBas('Öğrenci Gelişim Analizi · İstatistik raporu', `Öğrenciler · ${olcuAd()} gelişimi`, altYazi, donemBilgi)
      + `<table class="rapor-tablo"><thead><tr><th class="sag">Sıra</th><th>Öğrenci</th><th>Sınıf</th><th class="sag">Sınav</th><th class="sag">İlk</th><th class="sag">Son</th><th class="sag">Değişim</th></tr></thead><tbody>
        ${l.map((x, i) => `<tr><td class="sag">${i + 1}</td><td>${esc(adSoyad(x.o))}</td><td>${esc(sinifEtiket(sinifBul(x.o.sinifId)))}</td><td class="sag">${x.sinav}</td><td class="sag">${olcuFmt(x.ilk)}</td><td class="sag"><b>${olcuFmt(x.son)}</b></td><td class="sag">${degisimHtml(x.degisim)}</td></tr>`).join('')}</tbody></table>`;
  }
  raporOnizle('Öğrenci Gelişim Analizi · Yazdır', `<article class="rapor-sayfa">${h}</article>`, 'dikey');
}
