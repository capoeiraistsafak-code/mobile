// LABORATUVAR MOTORU (bütün konuların deneyleri tek yerden). Deney tanımları: konular/lab_deney.js · yalnız laboratuvara özel düzenekler: konular/lab_duzenek.js
// Akış: 1) GÖREV ("şu deneyi yapın, sonucunu yazın")  2) MALZEME (rafta doğru malzemeler seçilir, düzenek kurulur)
//       3) ÖLÇÜM (öğrenci ibreleri kendisi ayarlar, ölçü aletinin ÖLÇ düğmesine basar; okuma küçük ölçme hatası içerir, tabloya yazılır)
//       4) GRAFİK (eksenler seçilir, en uygun doğru çizilir, eğim okunur)  5) RAPOR (ilişki, sayısal sonuç ve cümle yazılır; program değerlendirir)
// Düzenek ve hesap "Sistemi yorumla" ile aynıdır (FZ.YORUM[kod]); doğru değerler deney bitene kadar sahnede ve panelde gösterilmez.
(function () {
  const { $p, sfx, panelAc, bitir, fs, fb, pan } = FZ.YP, F = FZ.F || ((a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`);
  const css = document.createElement('style'); css.textContent = `
#ozelPanel .lbAd{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:0 56px 10px 0}
#ozelPanel .lbAd span{font:800 16px Inter;text-align:center;padding:7px 2px;border-radius:999px;background:#2b3240;color:#94a3b8}
#ozelPanel .lbAd span.on{background:#F5C400;color:#141414}#ozelPanel .lbAd span.ok{background:#166534;color:#fff}
#ozelPanel .lbB{font:900 28px/1.2 Inter;color:#F5C400;margin:2px 0 8px}
#ozelPanel .lbT{font:700 23px/1.42 Inter}#ozelPanel .lbT b{color:#F5C400}
#ozelPanel .raf{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin-bottom:9px}
#ozelPanel .raf button{display:flex;flex-direction:column;align-items:center;gap:4px;min-height:112px;padding:10px 6px;border-radius:14px;background:#3a2c1e;border:2px solid #8a6238;color:#fff;font:800 18px/1.15 Inter;text-align:center}
#ozelPanel .raf button{touch-action:pan-y;cursor:grab}
#lbMasa{position:absolute;left:60px;top:250px;width:1040px;height:560px;z-index:3;border:5px dashed #F5C400;border-radius:30px;background:rgba(31,35,44,.72);display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:20px;padding:30px;box-sizing:border-box;transition:background .2s}#lbMasa.uz{background:rgba(20,83,45,.85);border-color:#22c55e}
#lbMasa div{width:170px;height:150px;border-radius:20px;background:#efe6d6;color:#1f2937;font:800 19px/1.15 Inter;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-shadow:0 6px 0 #b59b78;animation:lbDus .35s;padding:0 6px;box-sizing:border-box}#lbMasa div i{font-style:normal;font-size:58px;line-height:1.1}#lbMasa div.bos{background:none;box-shadow:none;border:3px dashed rgba(255,255,255,.35);animation:none}#lbMasa span{width:100%;text-align:center;font:900 30px Inter;color:#F5C400}
@keyframes lbDus{0%{transform:translateY(-60px) scale(1.2)}70%{transform:translateY(6px)}100%{transform:none}}
#ozelPanel .raf button i{font-style:normal;font-size:38px;line-height:1.05}
#ozelPanel .raf button.al{background:#14532d;border-color:#22c55e}#ozelPanel .raf button.yan{background:#7f1d1d;border-color:#ef4444;animation:lbSal .35s}
@keyframes lbSal{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
#ozelPanel .lbM{font:800 21px/1.35 Inter;border-radius:14px;padding:9px 14px;margin-bottom:9px;border:2px solid #60a5fa;background:rgba(37,99,235,.18)}
#ozelPanel .lbM.k{border-color:#ef4444;background:rgba(239,68,68,.16)}#ozelPanel .lbM.y{border-color:#22c55e;background:rgba(34,197,94,.14)}#ozelPanel .lbM:empty{display:none}
#ozelPanel tr.kar td{color:#fca5a5;border-color:#ef4444}#ozelPanel td.sil{width:52px;padding:0}#ozelPanel td.sil button{width:48px;height:38px;color:#fca5a5;background:transparent;font:900 22px Inter}
#ozelPanel .dg button{min-height:46px}#ozelPanel .dg.dik{flex-direction:column;align-items:stretch}#ozelPanel .dg.dik button{text-align:left;border-radius:14px}
#ozelPanel .dg button .fr{font-size:.8em}#ozelPanel .dg button.dog{background:#166534;border-color:#22c55e;color:#fff}#ozelPanel .dg button.yn{background:#7f1d1d;border-color:#ef4444;color:#fff}
#ozelPanel .gir{display:flex;align-items:center;gap:12px;font:800 23px Inter;flex-wrap:wrap}
#ozelPanel .gir input{width:190px;height:58px;border-radius:12px;border:3px solid #F5C400;background:#0f1219;color:#fff;font:900 30px Inter;text-align:center}
#ozelPanel textarea{width:100%;height:104px;border-radius:12px;border:2px solid #55627a;background:#0f1219;color:#fff;font:600 22px/1.35 Inter;padding:10px 12px;resize:none;box-sizing:border-box}
#ozelPanel svg.lbG{width:100%;display:block;background:#0f1219;border-radius:14px}
#labAlet{position:absolute;left:44px;bottom:128px;width:330px;z-index:4;border-radius:26px;padding:16px 18px 18px;background:linear-gradient(160deg,#ffd23d,#e9a500);box-shadow:0 18px 44px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.6),inset 0 -6px 0 rgba(0,0,0,.18);font-family:Inter}
#labAlet .ic{background:#262b33;border-radius:16px;padding:12px}
#labAlet .ad{font:800 19px/1.15 Inter;color:#e5e7eb;text-align:center;margin-bottom:8px}
#labAlet .lcd{background:linear-gradient(#b9c9a4,#a5b78e);border-radius:8px;height:86px;display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:0 14px;color:#141a10;box-shadow:inset 0 3px 8px rgba(0,0,0,.45);font:800 50px "Courier New",monospace;letter-spacing:-1px;white-space:nowrap;overflow:hidden}
#labAlet .lcd small{font:800 22px Inter;letter-spacing:0}#labAlet .lcd.kk{font-size:36px}
#labAlet button{display:block;width:100%;margin-top:12px;height:70px;border-radius:16px;background:#dc2626;color:#fff;font:900 32px Inter;box-shadow:0 6px 0 #8f1414}
#labAlet button:active{transform:translateY(4px);box-shadow:0 2px 0 #8f1414}#labAlet button:disabled{opacity:.55}
#stage.labKur #tags{visibility:hidden}
.lbSor{font-size:0!important}.lbSor *{display:none!important}.lbSor::after{content:attr(data-s);font:900 34px Inter;color:#fff}`;
  document.head.appendChild(css);
  const alet = document.createElement('div'); alet.id = 'labAlet'; alet.className = 'hide'; document.getElementById('stage').appendChild(alet);
  const stage = document.getElementById('stage');

  // Raftaki şaşırtıcı malzemeler (deneyde gerekmeyenler buradan rastgele seçilir)
  const RAF = ['🌡️ Termometre', '⏱️ Kronometre', '📏 Metre', '⚖️ Terazi', '🔋 Pil', '💡 Ampul', '🧲 Mıknatıs', '🔦 Işık kaynağı', '🪞 Ayna', '🔍 Mercek', '🧵 İp', '🛢️ Beherglas', '🔌 Voltmetre', '🎚️ Ampermetre', '🪀 Makara', '🔥 Isıtıcı', '🧊 Buz', '📐 Açıölçer', '🪨 Ağırlık takımı', '🎈 Balon'];
  // Eksen dönüşümleri: grafikte yatay eksene ne konacağı
  const EK = { x: [n => n, x => x], x2: [n => /[\s−+]/.test(n.replace(/<[^>]+>/g, '')) ? `(${n})²` : `${n}²`, x => x * x], kok: [n => `√${n}`, x => Math.sqrt(x)], ters: [n => F('1', n), x => 1 / x], ters2: [n => F('1', `${n}²`), x => 1 / (x * x)], terskok: [n => F('1', `√${n}`), x => 1 / Math.sqrt(x)] };
  const ILISKI = { x: 'ile doğru orantılıdır (grafik doğru, başlangıçtan geçer)', lin: 'ile doğrusal değişir (grafik doğru, başlangıçtan geçmez)', x2: 'değerinin karesiyle doğru orantılıdır', kok: 'değerinin kareköküyle doğru orantılıdır', ters: 'ile ters orantılıdır', ters2: 'değerinin karesiyle ters orantılıdır', terskok: 'değerinin kareköküyle ters orantılıdır', sabit: 'değişince değişmez (bağlı değildir)', ust: 'arttıkça üstel olarak azalır (eşit aralıklarda aynı oranda)', esik: 'belirli bir değerin altındayken sıfırdır, üstünde birden ortaya çıkar', mercek: 'arttıkça öyle azalır ki terslerinin toplamı sabit kalır' };
  const EKSEN = { x: 'x', lin: 'x', sabit: 'x', x2: 'x2', kok: 'kok', ters: 'ters', ters2: 'ters2', terskok: 'terskok', ust: 'ln', esik: 'x', mercek: 'tt' };
  const kar = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const gauss = () => { let g; do g = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random()); while (Math.abs(g) > 1.8); return g; };
  const ek3 = x => +(+x).toPrecision(3);
  const uydur = P => { const n = P.length, mx = P.reduce((a, p) => a + p[0], 0) / n, my = P.reduce((a, p) => a + p[1], 0) / n; let sxx = 0, sxy = 0, syy = 0; P.forEach(([x, y]) => { sxx += (x - mx) ** 2; sxy += (x - mx) * (y - my); syy += (y - my) ** 2; }); const m = sxx ? sxy / sxx : 0, b = my - m * mx; return { m, b, r2: syy > 1e-30 && sxx ? sxy * sxy / (sxx * syy) : 1, my, yay: Math.abs(my) > 1e-30 ? Math.sqrt(syy / n) / Math.abs(my) : 0 }; };

  let AKTIF = null;   // açık deney: { M, S, etiketler }
  const masaSil = () => { const e = document.getElementById('lbMasa'); if (e) e.remove(); };
  const kapat = () => { masaSil(); alet.classList.add('hide'); stage.classList.remove('labKur'); if (AKTIF) { AKTIF.M.group.scale.setScalar(1); (AKTIF.gz || []).forEach(d => { d.style.visibility = ''; }); (AKTIF.sr || []).forEach(d => d.classList.remove('lbSor')); clearTimeout(AKTIF.z); AKTIF = null; } };
  let KAYIT = {}; try { KAYIT = JSON.parse(localStorage.getItem('ch_lab') || '{}'); } catch (e) {}

  function labPanel(S, sp, D, M) {
    kapat(); AKTIF = { M };
    const ibre = (sp.ibre || []).filter(k => !(D.gizli && k.k in D.gizli) && !(D.kapat || []).includes(k.k)), secim = (sp.secim || []).filter(k => !(D.gizli && k.k in D.gizli) && !(D.kapat || []).includes(k.k));
    const v = Object.assign({}, sp.v0, D.sabit || {}); for (const k in D.gizli || {}) { const L = D.gizli[k]; v[k] = L[Math.floor(Math.random() * L.length)]; }
    (sp.ibre || []).forEach(k => { const r = (D.ar || {})[k.k]; if (r) v[k.k] = Math.min(r[1], Math.max(r[0], v[k.k])); });
    S.v = v; S.L = null; S.ref = null; S.refAcik = false; S.goster = false; S.adlar = null; S.lab = true;
    const serb = [].concat(D.x), tum = [...(sp.ibre || []), ...(sp.secim || [])], ib = tum.find(k => k.k === serb[0]), tbA = ib.tb || ib.ad, m_ = /^(.*?)\s*\(([^()]*)\)$/.exec(tbA);
    const Xad = D.X ? D.X[0] : m_ ? m_[1] : tbA, Xb = D.X ? D.X[1] : m_ ? m_[2] : '', xf = D.X ? D.X[2] : (w => +w[serb[0]]);
    const [yAd, yk, yB, aletAd] = D.y, yf = typeof yk === 'function' ? yk : H => H[yk], Yad = D.Y ? D.Y[0] : yAd, Yb = D.Y ? D.Y[1] : yB, Yf = D.Y ? D.Y[2] : (y => y);
    const N = D.n || 5, VER = [], tem = () => Object.assign({}, sp.v0, S.v), DOGRU = () => { const w = VER.length ? Object.assign({}, sp.v0, VER[0].v) : tem(); return D.son[2](w, sp.hesap(w)); };
    let ax = 'x', cizgi = false, il = null, deneme = 0, tamam = false;
    const say = x => fb(x, 3), br = b => b ? ` ${b}` : '', bas = (b, a) => b ? `${a} (${b})` : a;
    const AD = ['Görev', 'Malzeme', 'Ölçüm', 'Grafik', 'Rapor'], ust = i => `<div class="lbAd">${AD.map((a, k) => `<span class="${k === i ? 'on' : k < i ? 'ok' : ''}">${k < i ? '✓ ' : ''}${a}</span>`).join('')}</div>`;
    const dugme = (id, f) => { const b = $p(id); if (b) b.onclick = () => { sfx('click'); f(); }; };
    const aletGor = a => alet.classList.toggle('hide', !a);

    // ---------- 1) GÖREV ----------
    function gorev() { aletGor(false); stage.classList.add('labKur'); M.group.scale.setScalar(0.0001);
      panelAc(S, `${ust(0)}<div class="lbB">🧪 ${D.ad}</div>
        <div class="kut lbT"><b>Göreviniz:</b> ${D.gorev}</div>
        <div class="kut lbT"><b>Nasıl yapılır?</b><br>1. Raftan gerekli malzemeleri seçip düzeneği kurun.<br>2. Yalnız <b>${Xad}</b> değerini değiştirerek en az <b>${N}</b> ölçüm yapın; öbür değerleri aynı tutun.<br>3. Ölçümlerin grafiğini çizin ve doğrunun eğimini okuyun.<br>4. Sonucu rapora yazın.</div>
        ${D.veri ? `<div class="kut lbT"><b>Bilinenler:</b> ${D.veri}</div>` : ''}`, '<button class="btn ana" id="lbI">Malzemeleri seç ▶</button>'); dugme('lbI', malzeme); }

    // ---------- 2) MALZEME ----------
    let malHata = 0;
    function malzeme() { const say_ = x => x.replace(/^\S+\s/, '').toLocaleLowerCase('tr'), ben = D.mal.map(say_), yan = kar(RAF.filter(r => !ben.some(b => b.includes(say_(r).split(' ')[0]) || say_(r).includes(b.split(' ')[0])) && !(D.yakin || []).some(q => r.includes(q)))).slice(0, D.mal.length > 5 ? 3 : 4), L = kar([...D.mal, ...yan]); let al = 0;
      panelAc(S, `${ust(1)}<div class="lbB">Malzeme rafı</div><div class="lbM" id="lbMs">Bu deney için gerekli <b style="color:#F5C400">${D.mal.length}</b> malzemeyi masaya sürükleyin (ya da dokunun).</div>
        <div class="raf">${L.map((m, i) => `<button data-i="${i}"><i>${m.split(' ')[0]}</i>${m.replace(/^\S+\s/, '')}</button>`).join('')}</div>`, '<button class="btn" id="lbG">◀ Görev</button><button class="btn ana" id="lbI" disabled style="opacity:.4">Düzeneği kur ▶</button>');
      dugme('lbG', () => { masaSil(); gorev(); });
      // Deney masası: raftan alınan malzemeler buraya bırakılır
      masaSil(); const masa = document.createElement('div'); masa.id = 'lbMasa'; stage.appendChild(masa); const alinan = [], masaYaz = () => { masa.innerHTML = `<span>DENEY MASASI</span>${D.mal.map((q, i) => alinan[i] ? `<div${i === alinan.length - 1 ? '' : ' style="animation:none"'}><i>${alinan[i].split(' ')[0]}</i>${alinan[i].replace(/^\S+\s/, '')}</div>` : '<div class="bos"></div>').join('')}`; }; masaYaz();
      pan.querySelectorAll('.raf button').forEach(b => { b.onpointerdown = e => { if (b.classList.contains('al')) return; const id = e.pointerId, x0 = e.clientX, y0 = e.clientY; let h = null; const ic = q => { const k = masa.getBoundingClientRect(); return q.clientX > k.left && q.clientX < k.right && q.clientY > k.top && q.clientY < k.bottom; };
          const g = q => { if (q.pointerId !== id) return; if (!h && Math.hypot(q.clientX - x0, q.clientY - y0) > 10) { h = document.createElement('div'); h.className = 'tzHay'; h.textContent = L[+b.dataset.i].split(' ')[0]; document.body.appendChild(h); } if (h) { h.style.left = q.clientX + 'px'; h.style.top = q.clientY + 'px'; masa.classList.toggle('uz', ic(q)); } };
          const u = q => { if (q.pointerId !== id) return; removeEventListener('pointermove', g); removeEventListener('pointerup', u); removeEventListener('pointercancel', u); masa.classList.remove('uz'); if (!h) return; h.remove(); b._sur = 1; setTimeout(() => { b._sur = 0; }, 60); if (q.type === 'pointerup' && ic(q)) sec(b); };
          addEventListener('pointermove', g); addEventListener('pointerup', u); addEventListener('pointercancel', u); }; b.onclick = () => { if (!b._sur) sec(b); }; });
      const sec = (b => { const m = L[+b.dataset.i]; if (b.classList.contains('al')) return; const ms = $p('lbMs');
        if (D.mal.includes(m)) { sfx('snap'); b.classList.add('al'); al++; alinan.push(m); masaYaz(); ms.className = 'lbM y'; ms.innerHTML = al === D.mal.length ? 'Malzemeler tamam. Düzeneği kurabilirsiniz.' : `${m} alındı. Kalan: ${D.mal.length - al}`; if (al === D.mal.length) { const k = $p('lbI'); k.disabled = false; k.style.opacity = ''; } }
        else { malHata++; sfx('yanlis'); b.classList.remove('yan'); void b.offsetWidth; b.classList.add('yan'); setTimeout(() => b.classList.remove('yan'), 900); ms.className = 'lbM k'; ms.innerHTML = `${m.replace(/^\S+\s/, '')} bu deneyde kullanılmaz.`; } });
      dugme('lbI', () => { masaSil(); stage.classList.remove('labKur'); let t0 = null; const buyu = t => { if (!AKTIF || AKTIF.M !== M) return; t0 = t0 || t; const k = Math.min(1, (t - t0) / 650); M.group.scale.setScalar(Math.max(1e-4, 1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(buyu); }; requestAnimationFrame(buyu); sfx('whoosh'); olcum(); }); }

    // ---------- 3) ÖLÇÜM ----------
    const karisik = r => VER.length && tum.find(k => !serb.includes(k.k) && !(D.gizli && k.k in D.gizli) && String(r.v[k.k]) !== String(VER[0].v[k.k]));
    const temiz = () => VER.filter(r => !karisik(r)), farkli = () => new Set(temiz().map(r => serb.map(k => r.v[k]).join('|'))).size;
    function olcum() { const arl = k => (D.ar || {})[k.k] || [k.min, k.max];
      stage.classList.remove('labKur'); if (M.group.scale.x < .5 && VER.length) M.group.scale.setScalar(1);
      panelAc(S, `${ust(2)}<div class="kut">${ibre.map((k, i) => `<div class="sat"><span>${k.ad}</span><input type="range" id="lb_${i}" min="${arl(k)[0]}" max="${arl(k)[1]}" step="${(D.adim || {})[k.k] || k.adim}"><b id="lb_${i}v"></b></div>`).join('')}
          ${secim.map((s, i) => `<div class="dg" style="margin-top:6px">${s.ad}: ${s.secenek.filter(q => !(D.sec || {})[s.k] || D.sec[s.k].includes(q[0])).map(([d, a]) => `<button data-s="${i}" data-v="${d}">${a}</button>`).join('')}</div>`).join('')}</div>
        <div class="lbM" id="lbMs"></div><div class="kut" id="lbTb"></div>`, '<button class="btn" id="lbG">◀ Görev</button><button class="btn ana" id="lbI">Grafiğe geç ▶</button>');
      alet.innerHTML = `<div class="ic"><div class="ad">${aletAd}</div><div class="lcd" id="lbL"><span id="lbLd">----</span><small>${yB || ''}</small></div></div><button id="lbO">● ÖLÇ</button>`; aletGor(true);
      const mes = (h, c = '') => { const e = $p('lbMs'); if (e) { e.className = 'lbM ' + c; e.innerHTML = h; } };
      const guncel = () => { ibre.forEach((k, i) => { $p('lb_' + i).value = S.v[k.k]; $p('lb_' + i + 'v').innerHTML = k.yaz ? k.yaz(S.v[k.k]) : fs(S.v[k.k]); }); pan.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', String(S.v[secim[b.dataset.s].k]) === b.dataset.v)); };
      const sifir = () => { const e = $p('lbLd'); if (e) e.textContent = '----'; };
      ibre.forEach((k, i) => { $p('lb_' + i).oninput = e => { S.v[k.k] = +e.target.value; guncel(); sifir(); }; });
      pan.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sfx('click'); const d = b.dataset.v; S.v[secim[b.dataset.s].k] = isNaN(+d) ? d : +d; guncel(); sifir(); });
      const tablo = () => { const xIki = !!D.X;
        $p('lbTb').innerHTML = `<table><tr><th>No</th>${serb.map(k => { const q = tum.find(z => z.k === k); return `<th>${q.tb || q.ad}</th>`; }).join('')}${xIki ? `<th>${bas(Xb, Xad)}</th>` : ''}<th>${bas(yB, yAd)}</th><th></th></tr>${VER.map((r, i) => { const kr = karisik(r); return `<tr class="${kr ? 'kar' : ''}"><td>${i + 1}</td>${serb.map(k => { const q = tum.find(z => z.k === k); return `<td>${q.secenek ? (q.secenek.find(z => String(z[0]) === String(r.v[k])) || [0, r.v[k]])[1] : q.tf ? q.tf(r.v[k]) : fs(r.v[k], 3)}</td>`; }).join('')}${xIki ? `<td>${say(r.x)}</td>` : ''}<td>${say(r.y)}</td><td class="sil"><button data-r="${i}" title="Ölçümü sil">✕</button></td></tr>`; }).join('')}${VER.length ? '' : '<tr><td colspan="9" style="color:#94a3b8">Henüz ölçüm yok. İbreyi ayarlayıp aletin ÖLÇ düğmesine basın.</td></tr>'}</table>`;
        pan.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { sfx('click'); VER.splice(+b.dataset.r, 1); tablo(); });
        const n = farkli(), k = VER.map(karisik).find(Boolean);
        if (k) mes(`<b>Değişkenler karıştı:</b> kırmızı satırda ${k.ad} de değişmiş. Yalnız ${Xad} değişmeli. O satırı silin (✕) ve ${k.ad} değerini ilk ölçümdekine getirin.`, 'k');
        else mes(n >= N ? `${n} farklı ölçüm alındı. İsterseniz sürdürün ya da grafiğe geçin.` : `Yalnız <b style="color:#F5C400">${Xad}</b> değişecek. Farklı ölçüm: ${n} / ${N}`, n >= N ? 'y' : '');
        const g = $p('lbI'); g.style.opacity = n >= N && !k ? '' : .4; g.disabled = !(n >= N && !k); };
      $p('lbO').onclick = () => { const w = tem(), H = sp.hesap(w); if (D.gecerli && !D.gecerli(w, H)) { sfx('yanlis'); $p('lbLd').textContent = 'HATA'; return mes(D.gecMes, 'k'); }
        if (VER.length >= 12) return mes('Tablo doldu. Bir satırı silip yeniden ölçün.', 'k');
        const o = $p('lbO'); o.disabled = true; sfx('click'); let n = 0; const y0 = yf(H, w), y = D.hata === 0 ? y0 : ek3(y0 * (1 + gauss() * (D.hata || .01)));
        const don = () => { const L = $p('lbL'), d = $p('lbLd'); if (!d || !AKTIF || AKTIF.M !== M) return; const ya = t => { d.textContent = say(t).replace(/ · 10/, '×10'); L.classList.toggle('kk', d.textContent.length > 6); };
          if (n++ < 7) { ya(ek3(y0 * (1 + (Math.random() - .5) * .3 / n))); AKTIF.z = setTimeout(don, 80); return; }
          ya(y); sfx('ding'); o.disabled = false; VER.push({ v: Object.assign({}, S.v), x: xf(w, H), y, Y: Yf(y, w, H) }); tablo(); const gv = $p('ozGovde'); gv.scrollTop = gv.scrollHeight; }; don(); };
      dugme('lbG', () => { aletGor(false); gorev(); }); dugme('lbI', grafik); guncel(); tablo(); }

    // ---------- 4) GRAFİK ----------
    function grafik() { aletGor(false);
      const LN = D.rel === 'ust' || D.ln, TT = D.rel === 'mercek' || D.tt, eks = [...Object.keys(EK), ...(LN ? ['ln'] : []), ...(TT ? ['tt'] : [])];
      const xAdi = a => a === 'ln' ? Xad : a === 'tt' ? F('1', Xad) : EK[a][0](Xad), yAdi = a => a === 'ln' ? `ln(${Yad})` : a === 'tt' ? F('1', Yad) : Yad;
      const nok = () => temiz().map(r => ax === 'ln' ? [r.x, Math.log(r.Y)] : ax === 'tt' ? [1 / r.x, 1 / r.Y] : [EK[ax][1](r.x), r.Y]).filter(p => isFinite(p[0]) && isFinite(p[1]));
      const ciz = () => { const P = nok(), W = 690, H = 380, l = 92, rr = 24, t = 22, b = 58, xs = P.map(p => p[0]), ys = P.map(p => p[1]); let x0 = Math.min(0, ...xs), x1 = Math.max(0, ...xs), y0 = Math.min(0, ...ys), y1 = Math.max(0, ...ys); if (x1 === x0) x1 = x0 + 1; if (y1 - y0 < 1e-30) y1 = y0 + 1; x1 += (x1 - x0) * .08; y1 += (y1 - y0) * .1;
        const X = x => l + (x - x0) / (x1 - x0) * (W - l - rr), Y = y => H - b - (y - y0) / (y1 - y0) * (H - t - b), ad = (a, z) => { const h = (z - a) / 5, e = Math.pow(10, Math.floor(Math.log10(h))), q = [1, 2, 2.5, 5, 10].find(k => k * e >= h) * e, L = []; for (let s = Math.ceil(a / q - 1e-9) * q; s <= z + 1e-12; s += q) L.push(Math.abs(s) < q * 1e-6 ? 0 : s); return L; };
        let g = ''; ad(x0, x1).forEach(s => { g += `<line x1="${X(s)}" y1="${t}" x2="${X(s)}" y2="${H - b}" stroke="#2f3a4d"/><text x="${X(s)}" y="${H - b + 26}" fill="#cbd5e1" font-size="17" font-weight="700" text-anchor="middle">${say(s)}</text>`; }); ad(y0, y1).forEach(s => { g += `<line x1="${l}" y1="${Y(s)}" x2="${W - rr}" y2="${Y(s)}" stroke="#2f3a4d"/><text x="${l - 8}" y="${Y(s) + 6}" fill="#cbd5e1" font-size="17" font-weight="700" text-anchor="end">${say(s)}</text>`; });
        g += `<line x1="${X(0)}" y1="${t}" x2="${X(0)}" y2="${H - b}" stroke="#e5e7eb" stroke-width="3"/><line x1="${l}" y1="${Y(0)}" x2="${W - rr}" y2="${Y(0)}" stroke="#e5e7eb" stroke-width="3"/>`;
        const u = uydur(P); if (cizgi) { const a = Math.max(x0, x0), z = x1; g += `<line x1="${X(a)}" y1="${Y(u.m * a + u.b)}" x2="${X(z)}" y2="${Y(u.m * z + u.b)}" stroke="#F5C400" stroke-width="4" clip-path="url(#lbK)"/>`; }
        P.forEach(p => { g += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="8" fill="#ef4444" stroke="#fff" stroke-width="2.5"/>`; });
        $p('lbGr').innerHTML = `<div style="font:800 20px Inter;margin:0 0 6px;color:#fff">Düşey: <b style="color:#ff8a8a">${yAdi(ax)}</b>${Yb && ax !== 'ln' && ax !== 'tt' ? ` (${Yb})` : ''} &nbsp;·&nbsp; Yatay: <b style="color:#F5C400">${xAdi(ax)}</b>${Xb && ax === 'x' ? ` (${Xb})` : ''}</div><svg class="lbG" viewBox="0 0 ${W} ${H}"><defs><clipPath id="lbK"><rect x="${l}" y="${t}" width="${W - l - rr}" height="${H - t - b}"/></clipPath></defs>${g}</svg>`;
        $p('lbU').innerHTML = cizgi ? `Eğim = <b style="color:#F5C400">${say(u.m)}</b> &nbsp;·&nbsp; Düşey ekseni kestiği yer = <b style="color:#F5C400">${say(Math.abs(u.b) < 1e-3 * Math.max(...ys.map(Math.abs)) ? 0 : u.b)}</b><br>Noktaların doğruya uyumu: <b style="color:${u.r2 > .985 ? '#4ade80' : '#fbbf24'}">% ${fs(u.r2 * 100, 1)}</b>${u.yay < .03 && ax !== 'ln' ? ' · bütün ölçümler birbirine çok yakın' : ''}` : 'Noktalar bir doğru üzerinde mi? Değilse yatay eksene başka bir nicelik koyup yeniden deneyin.';
        pan.querySelectorAll('[data-a]').forEach(q => q.classList.toggle('on', q.dataset.a === ax)); $p('lbC').classList.toggle('on', cizgi); };
      panelAc(S, `${ust(3)}<div class="kut dg">Eksenler: ${eks.map(a => `<button data-a="${a}">${a === 'ln' ? `ln – ${Xad}` : a === 'tt' ? `${F('1', Yad)} – ${F('1', Xad)}` : xAdi(a)}</button>`).join('')}</div><div class="kut" id="lbGr"></div><div class="kut dg"><button id="lbC">📈 En uygun doğruyu çiz</button></div><div class="lbM" id="lbU"></div>`, '<button class="btn" id="lbG">◀ Ölçüm</button><button class="btn ana" id="lbI">Rapora geç ▶</button>');
      pan.querySelectorAll('[data-a]').forEach(q => q.onclick = () => { sfx('click'); ax = q.dataset.a; ciz(); });
      dugme('lbC', () => { cizgi = !cizgi; ciz(); }); dugme('lbG', olcum); dugme('lbI', rapor); ciz(); }

    // ---------- 5) RAPOR ----------
    function rapor() { aletGor(false); const [sAd, sB, , yar] = D.son, kay = KAYIT[M.yk] || {};
      const S_ = Object.keys(ILISKI).filter(k => (k !== 'ust' || D.rel === 'ust' || D.ln) && (k !== 'esik' || D.rel === 'esik' || D.ln) && (k !== 'mercek' || D.rel === 'mercek') && (k !== 'terskok' || D.rel === 'terskok' || D.ln));
      panelAc(S, `${ust(4)}<div class="lbB">Deney raporu</div>
        <div class="kut"><div class="lbT" style="margin-bottom:6px"><b>1.</b> ${Yad}, ${Xad} …</div><div class="dg dik">${S_.map(k => `<button data-i="${k}">${ILISKI[k]}</button>`).join('')}</div></div>
        <div class="kut"><div class="lbT" style="margin-bottom:8px"><b>2.</b> Ölçümlerinizden bulduğunuz sonuç:</div><div class="gir"><span>${sAd} =</span><input id="lbS" inputmode="decimal" autocomplete="off" placeholder="?"><span>${sB || ''}</span></div>
          <div class="dg" style="margin-top:8px"><button id="lbY">💡 Eğimden nasıl bulunur?</button></div><div class="lbT" id="lbYt" style="display:none;margin-top:8px">${yar}</div></div>
        <div class="kut"><div class="lbT" style="margin-bottom:6px"><b>3.</b> Sonucu kendi cümlenizle yazın:</div><textarea id="lbC2" placeholder="Bu deneyde …">${(kay.c || '').replace(/</g, '&lt;')}</textarea></div>
        <div class="lbM" id="lbMs"></div><div id="lbSn"></div>`, '<button class="btn" id="lbG">◀ Grafik</button><button class="btn ana" id="lbI">Raporu kontrol et</button>');
      const renk = () => pan.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('on', b.dataset.i === il)); renk();
      pan.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { if (tamam) return; sfx('click'); il = b.dataset.i; b.classList.remove('yn'); renk(); });
      dugme('lbY', () => { const e = $p('lbYt'); e.style.display = e.style.display ? '' : 'none'; }); dugme('lbG', grafik);
      const oku = () => { const t = $p('lbS').value.trim().replace(/\s/g, '').replace(',', '.'); return t === '' ? NaN : +t; };
      const mes = (h, c) => { const e = $p('lbMs'); e.className = 'lbM ' + c; e.innerHTML = h; e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
      const bitti = (goster) => { tamam = true; S.goster = true; (AKTIF && AKTIF.sr || []).forEach(d => d.classList.remove('lbSor')); const d = DOGRU(), g = oku(), c = $p('lbC2').value.trim(); const yd = 1 + (goster || deneme ? 0 : 1) + (malHata ? 0 : 1); KAYIT[M.yk] = { c, y: Math.max(yd, (kay.y || 0)), d: new Date().toISOString().slice(0, 10) }; try { localStorage.setItem('ch_lab', JSON.stringify(KAYIT)); } catch (e) {}
        pan.querySelectorAll('[data-i]').forEach(b => { b.classList.remove('on', 'yn'); b.classList.toggle('dog', b.dataset.i === D.rel); }); if (!goster) sfx('win');
        $p('lbMs').className = 'lbM'; $p('lbMs').innerHTML = '';
        if (!goster) try { fxDogru(); } catch (e) { /* konfeti kapalı */ }
        $p('lbSn').innerHTML = `<div class="kut" style="text-align:center"><div style="font-size:54px;line-height:1">${YILDIZLAR(yd, 3)}</div><div class="lbT" style="text-align:left;margin-top:8px">★ Deney bitti<br>${goster || deneme ? '☆' : '★'} Rapor ilk denemede doğru<br>${malHata ? '☆' : '★'} Malzemeler hatasız seçildi</div></div><div class="kut" style="border-color:#22c55e"><div class="lbB" style="color:#4ade80">${goster ? 'Deneyin sonucu' : '✓ Deney başarıyla tamamlandı'}</div><div class="lbT">Beklenen değer: <b>${sAd} = ${say(d)}${br(sB)}</b>${isFinite(g) && !goster ? `<br>Sizin sonucunuz: <b>${say(g)}${br(sB)}</b> · Yüzde hata: <b>% ${fs(Math.abs(d) > 1e-30 ? Math.abs(g - d) / Math.abs(d) * 100 : 0, 1)}</b>` : ''}<br>${D.acik}</div></div><div class="kut lbT"><b>Ölçümler neden tam çıkmaz?</b> Her aletin bir okuma hatası vardır. Çok sayıda ölçüm alıp grafiğin eğimini kullanmak bu hataları azaltır.</div>`;
        const k = $p('lbI'); k.textContent = 'Deneyi bitir ✓'; k.onclick = () => { kapat(); bitir(); }; $p('lbSn').scrollIntoView({ block: 'start', behavior: 'smooth' }); };
      const kontrol = () => { sfx('click'); if (!il) return mes('1. bölümde bir seçenek işaretleyin.', 'k'); const g = oku(); if (!isFinite(g)) return mes('2. bölüme sonucu sayı olarak yazın (ör. 4,2).', 'k');
        const d = DOGRU(), iy = il === D.rel, tol = D.tol || .1, sy = Math.abs(g - d) <= Math.max(Math.abs(d) * tol, D.tolM || 1e-9); if (iy && sy) return bitti(false);
        deneme++; sfx('yanlis'); if (!iy) pan.querySelector(`[data-i="${il}"]`).classList.add('yn');
        mes(`${iy ? '1. bölüm doğru. ' : '<b>1. bölüm:</b> Hangi eksende noktalar bir doğru üzerine düştü? Grafiğe dönüp bakın. '}${sy ? '2. bölüm doğru.' : '<b>2. bölüm:</b> Sonuç ölçümlerinizle uyuşmuyor. Doğru ekseni seçtiğinizden emin olun, eğimi ve birimleri yeniden inceleyin.'}${deneme > 1 ? '<div class="dg" style="margin-top:8px"><button id="lbGo">👁 Sonucu göster</button></div>' : ''}`, 'k'); if (deneme > 1) dugme('lbGo', () => bitti(true)); };
      $p('lbI').onclick = kontrol; if (tamam) bitti(true); }

    AKTIF.gz = Object.keys(TAG).filter(k => /[aA]d\d$/.test(k)).map(k => TAG[k]).filter(Boolean); AKTIF.gz.forEach(d => { d.style.visibility = 'hidden'; });   // düzeneğin üstündeki değer etiketi (gizli değerleri ele vermesin)
    AKTIF.sr = Object.entries(D.sor || {}).map(([k, y]) => { const d = TAG[k]; if (d) { d.dataset.s = y; d.classList.add('lbSor'); } return d; }).filter(Boolean);   // sorulan nicelik sahnede "= ?" görünür
    M._lab = { D, sp, S, VER, dogru: DOGRU, xf, yf, Yf, uydur, EK, EKSEN, asama: { gorev, malzeme, olcum, grafik, rapor } }; gorev();
  }

  // Deneyleri konuya ekler: FZ.lab('TYT3', [{...}, {...}])
  FZ.lab = (kod, L) => { const sp = FZ.YORUM[kod]; if (!sp) { console.error('laboratuvar: düzenek yok ' + kod); return; } const h = FZ.HAZIR[(L.konu || sp.sinav + '|' + sp.konu)]; const bas = h && h.lab ? h.lab.length : 0;
    FZ.konuEk(sp.sinav, sp.konu, { lab: L.map((D, i) => { const M = FZ.ders(sp.sahne, { yk: kod + '-l' + (i + 1), no: bas + i + 1, lab: true, etiketAd: 'DENEY', etiketRenk: '#16a34a', icon: D.ikon || sp.icon || '🧪', name: D.ad, task: D.gorev.replace(/<[^>]+>/g, ''), data: D.vb || [['Deneyin amacı', D.ad]],
      notlar: [`<b>Değişkenler:</b> Bir deneyde yalnız bir nicelik (bağımsız değişken) değiştirilir, sonuç (bağımlı değişken) ölçülür, öbür nicelikler sabit tutulur (kontrol değişkenleri).`, `<b>Bu deneyde:</b> değişen ${D.X ? D.X[0] : [].concat(D.x).map(k => ([...(sp.ibre || []), ...(sp.secim || [])].find(q => q.k === k) || {}).ad).join(', ')}; ölçülen ${D.y[0]}.`, '<b>Grafikten sonuç:</b> Noktalar bir doğru üzerindeyse eğim, iki nicelik arasındaki sabiti verir. Doğru çıkmıyorsa yatay eksene kare, ters ya da karekök konup yeniden bakılır.', ...(D.not || [])],
      steps: [{ sub: '', ozel: S => labPanel(S, sp, D, M) }] }); return M; }) }); };
  FZ.LAB = { kapat, alet, ILISKI, yildiz: yk => KAYIT[yk] ? KAYIT[yk].y || (KAYIT[yk].sf ? 0 : 1) : 0, sifirla: () => { Object.values(KAYIT).forEach(k => { k.y = 0; k.sf = 1; }); try { localStorage.setItem('ch_lab', JSON.stringify(KAYIT)); } catch (e) { /* yok say */ } } };
})();
