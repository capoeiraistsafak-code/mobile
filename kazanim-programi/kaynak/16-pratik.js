/* Kritik Kazanım Takip · Bugün yapılacaklar ve hızlı arama
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// PRATİK KULLANIM: Bugün yapılacaklar, hızlı arama (Ctrl + K), son açılan ekranı hatırlama
// ---------------------------------------------------------------------------
const YER_LS = 'kt_son_yer';
function yerKaydet() {
  try { localStorage.setItem(YER_LS, JSON.stringify({ m: aktifModul, t: aktifSekme, c: CRM.sekme })); } catch (e) { /* yok say */ }
}
/** Program açılınca en son çalışılan ekrana dönülür (Ayarlar hariç). */
function yerGeriYukle() {
  let y = null; try { y = JSON.parse(localStorage.getItem(YER_LS) || 'null'); } catch (e) { /* yok say */ }
  if (!y || !y.m) return;
  if (y.m === 'rehberlik') { if (y.t && y.t !== 'panel' && $('#tab-' + y.t)) sekmeAc(y.t); return; }
  if (!['analiz', 'personel', 'crm', 'yonetim'].includes(y.m)) return;
  if (y.m === 'crm' && CRM_SEKMELER.includes(y.c)) CRM.sekme = y.c;
  modulAc(y.m);
}

/** Bütün modüllerden bugün ilgilenilmesi gereken işler. */
function bugunIsleri() {
  const bg = bugun(), l = [];
  const ekle = (renk, sayi, baslik, alt, git) => { if (sayi) l.push({ renk, sayi, baslik, alt, git }); };
  const adlar = (x, f) => x.slice(0, 3).map(f).join(', ') + (x.length > 3 ? ` ve ${x.length - 3} tane daha` : '');
  const bosSinav = S.sinavlar.filter(s => !Object.keys(S.sonuclar[s.id] || {}).length).sort((a, b) => cmpTr(b.tarih || '', a.tarih || ''));
  ekle('mavi', bosSinav.length, 'Sonucu girilmemiş sınav', adlar(bosSinav, s => s.ad), 'sonuc:' + (bosSinav[0]?.id || ''));
  const talep = (S.crm || []).filter(c => c.durum !== 'Çözüldü' && c.takip && c.takip <= bg);
  ekle('red', talep.length, 'Takip günü gelen veli / öğrenci talebi', adlar(talep, c => c.ad || 'Adsız'), 'crm:destek');
  const aday = (S.adaylar || []).filter(adayGecikti);
  ekle('red', aday.length, 'Aranması gereken aday öğrenci', adlar(aday, a => a.ad || 'Adsız'), 'crm:oneri');
  const ic = IcKayitlar.geciken();
  ekle('red', ic.length, 'Kayıt yenilemesi için aranacak öğrenci', adlar(ic, adSoyad), 'crm:ic');
  let risk = []; try { risk = mssHesap('', '').riskler; } catch (e) { /* veri yoksa geç */ }
  const acikVeli = new Set((S.crm || []).filter(c => c.durum !== 'Çözüldü' && c.ogrId).map(c => c.ogrId));
  risk = risk.filter(x => !acikVeli.has(x.o.id));
  ekle('orange', risk.length, 'Velisi aranması önerilen öğrenci', 'Başarısı düşen, düşük kalan ya da sınava girmeyenler: ' + adlar(risk, x => adSoyad(x.o)), 'crm:oneri');
  const eylem = (S.mssEylem || []).filter(mssEylemGecikti);
  ekle('red', eylem.length, 'Süresi geçen yönetim eylemi', adlar(eylem, e => e.baslik), 'yonetim');
  const hedef = (S.personel || []).flatMap(p => (p.hedefler || []).filter(h => h.durum === 'Devam ediyor' && h.termin && h.termin < bg).map(h => ({ p, h })));
  ekle('orange', hedef.length, 'Süresi geçen öğretmen hedefi', adlar(hedef, x => `${x.p.ad}: ${x.h.metin}`), 'personel');
  return l;
}
function bugunKartHtml() {
  const veriVar = S.ogrenciler.length || (S.personel || []).length || (S.crm || []).length || (S.adaylar || []).length;
  if (!veriVar) return '';
  const l = bugunIsleri();
  return `<div class="card bugun-kart"><div class="kaynak-baslik"><h2>Bugün yapılacaklar</h2><span class="muted small">${tarihTr(bugun())}<span class="kisayol-ipucu"> · Aramak için <kbd>Ctrl</kbd> + <kbd>K</kbd></span></span></div>
    ${l.length ? `<div class="bugun-liste">${l.map(x => `<button type="button" class="bugun-is ${x.renk}" data-bugun="${esc(x.git)}"><b>${x.sayi}</b><span><strong>${esc(x.baslik)}</strong><small>${esc(x.alt)}</small></span><i aria-hidden="true">→</i></button>`).join('')}</div>`
      : '<p class="muted">Bekleyen iş yok: bütün sınavların sonucu girilmiş, takip günü gelen talep ya da aday yok.</p>'}</div>`;
}
function bugunGit(git) {
  const [a, b] = git.split(':');
  if (a === 'sonuc') { if (b) { filtre.snSinav = b; filtre.seciliSinav = b; } sekmeAc('sonuc'); return; }
  if (a === 'crm') { CRM.sekme = b || 'destek'; modulAc('crm'); return; }
  modulAc(a);
}

// --- Hızlı arama ---
function hizliKomutlar() {
  const tab = (ad, t, alt = 'Rehberlik') => ({ tur: 'Sayfa', ad, alt, git: () => sekmeAc(t) });
  const mod = (ad, m, alt, once) => ({ tur: 'Sayfa', ad, alt, git: () => { if (once) once(); modulAc(m); } });
  return [
    tab('Ana Sayfa', 'panel'), tab('Öğrenciler', 'ogrenci'), tab('Sınavlar', 'sinav'), tab('Sonuç Girişi', 'sonuc'), tab('Kazanımlar', 'kazanim'),
    tab('Öğrenci Analizi', 'analiz'), tab('Sınıf Analizi', 'sinifanaliz'), tab('Eşleştirme', 'eslestirme'), tab('Etüt', 'etut'),
    mod('Öğrenci Gelişim Analizi', 'analiz', 'Deneme grafikleri'), mod('Personel Performans Analizi', 'personel', 'PMS'),
    mod('Destek kayıtları', 'crm', 'Müşteri Destek', () => { CRM.sekme = 'destek'; }), mod('Aday kayıt hunisi', 'crm', 'Müşteri Destek', () => { CRM.sekme = 'aday'; }),
    mod('İç kayıtlar', 'crm', 'Müşteri Destek · öğrencilerin kayıt yenilemesi', () => { CRM.sekme = 'ic'; }), mod('Dış kayıtlar', 'crm', 'Müşteri Destek · dışarıdan gelecek öğrenciler', () => { CRM.sekme = 'dis'; }),
    mod('Önerilen aramalar', 'crm', 'Müşteri Destek', () => { CRM.sekme = 'oneri'; }), mod('Yönetim Destek', 'yonetim', 'MSS panosu'), mod('Ayarlar', 'ayar', 'Genel'),
    { tur: 'Yeni', ad: 'Yeni destek kaydı', alt: 'Müşteri Destek', git: () => { CRM.sekme = 'destek'; modulAc('crm'); crmDialog(null); } },
    { tur: 'Yeni', ad: 'Yeni aday öğrenci', alt: 'Aday kayıt hunisi', git: () => { CRM.sekme = 'aday'; modulAc('crm'); crmAdayDialog(null); } },
    { tur: 'Yeni', ad: 'Yeni eylem / karar', alt: 'Yönetim Destek', git: () => { modulAc('yonetim'); mssEylemDialog(null); } },
  ];
}
function hizliSonuclar(q) {
  const kelime = norm(q).split(/\s+/).filter(Boolean);
  const uyar = (...m) => { const t = norm(m.filter(Boolean).join(' ')); return kelime.every(k => t.includes(k)); };
  const komut = hizliKomutlar();
  if (!kelime.length) return komut;
  const r = komut.filter(k => uyar(k.ad, k.alt));
  const ekle = (x, sinir) => { for (const y of x) { if (r.length >= sinir) break; r.push(y); } };
  ekle(S.ogrenciler.filter(o => uyar(adSoyad(o), o.no)).sort((a, b) => cmpTr(adSoyad(a), adSoyad(b))).slice(0, 12).map(o => {
    const c = sinifBul(o.sinifId);
    return { tur: 'Öğrenci', ad: adSoyad(o), alt: [o.no, c ? sinifAdi(c, true) : ''].filter(Boolean).join(' · '), git: () => { filtre.anSinif = o.sinifId; filtre.anOgrenci = o.id; sekmeAc('analiz'); } };
  }), 40);
  ekle(S.siniflar.filter(c => uyar(sinifAdi(c, true), sinifAdi(c))).sort(sinifSirala).slice(0, 6).map(c => ({ tur: 'Sınıf', ad: sinifAdi(c, true), alt: `${S.ogrenciler.filter(o => o.sinifId === c.id).length} öğrenci · Sınıf Analizi`, git: () => { filtre.saSinif = c.id; sekmeAc('sinifanaliz'); } })), 46);
  ekle(S.sinavlar.filter(s => uyar(s.ad, sinavTuru(s))).sort((a, b) => cmpTr(b.tarih || '', a.tarih || '')).slice(0, 6).map(s => ({ tur: 'Sınav', ad: s.ad, alt: `${tarihTr(s.tarih)} · ${Object.keys(S.sonuclar[s.id] || {}).length} sonuç · Sonuç Girişi`, git: () => { filtre.snSinav = s.id; filtre.seciliSinav = s.id; sekmeAc('sonuc'); } })), 52);
  ekle((S.personel || []).filter(p => uyar(p.ad, p.brans, p.nitelik)).slice(0, 6).map(p => ({ tur: 'Personel', ad: p.ad, alt: [p.nitelik, p.brans].filter(Boolean).join(' · '), git: () => { PP.sec = p.id; modulAc('personel'); setTimeout(() => $('#ppDetay')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); } })), 58);
  ekle((S.adaylar || []).filter(a => uyar(a.ad, a.veli, a.tel)).slice(0, 6).map(a => ({ tur: 'Aday', ad: a.ad || 'Adsız', alt: [a.asama, a.veli && 'Veli: ' + a.veli].filter(Boolean).join(' · '), git: () => { CRM.sekme = 'aday'; modulAc('crm'); crmAdayDialog(a); } })), 64);
  ekle((S.crm || []).filter(c => uyar(c.ad, c.konu, c.aciklama)).slice(0, 6).map(c => ({ tur: 'Destek', ad: c.ad || 'Adsız', alt: [c.konu, c.durum, tarihTr(c.tarih)].filter(Boolean).join(' · '), git: () => { CRM.sekme = 'destek'; modulAc('crm'); crmDialog(c); } })), 70);
  return r;
}
const HA = { l: [], i: 0 };
function hizliAramaAc() {
  if (document.body.classList.contains('kilitli') || $('#dlg')?.open || $('#hizliArama')) return;
  const k = document.createElement('div');
  k.id = 'hizliArama'; k.className = 'ha-ortu no-print';
  k.innerHTML = `<div class="ha-kutu" role="dialog" aria-modal="true" aria-label="Hızlı arama">
    <div class="ha-giris"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>
      <input id="haAra" type="search" autocomplete="off" placeholder="Öğrenci, sınıf, sınav, personel, aday ya da sayfa adı yazın…" aria-controls="haListe"><kbd>Esc</kbd></div>
    <ul id="haListe" role="listbox"></ul>
    <p class="ha-ipucu small muted">↑ ↓ ile seçin, Enter ile açın. Kısayol: <kbd>Ctrl</kbd> + <kbd>K</kbd></p></div>`;
  document.body.appendChild(k);
  const inp = $('#haAra');
  const ciz_ = () => {
    HA.l = hizliSonuclar(inp.value); HA.i = Math.min(HA.i, Math.max(0, HA.l.length - 1));
    $('#haListe').innerHTML = HA.l.length ? HA.l.map((x, i) => `<li role="option" data-ha="${i}" class="${i === HA.i ? 'sec' : ''}" aria-selected="${i === HA.i}"><span class="ha-tur t-${norm(x.tur)}">${esc(x.tur)}</span><b>${esc(x.ad)}</b><small>${esc(x.alt || '')}</small></li>`).join('')
      : '<li class="ha-bos">Sonuç yok.</li>';
    $('#haListe .sec')?.scrollIntoView({ block: 'nearest' });
  };
  const sec = i => { const x = HA.l[i]; if (!x) return; hizliAramaKapat(); x.git(); };
  inp.addEventListener('input', () => { HA.i = 0; ciz_(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); HA.i = Math.min(HA.l.length - 1, HA.i + 1); ciz_(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); HA.i = Math.max(0, HA.i - 1); ciz_(); }
    else if (e.key === 'Enter') { e.preventDefault(); sec(HA.i); }
    else if (e.key === 'Escape') { e.preventDefault(); hizliAramaKapat(); }
  });
  k.addEventListener('click', e => { const li = e.target.closest('[data-ha]'); if (li) sec(+li.dataset.ha); else if (e.target === k) hizliAramaKapat(); });
  HA.i = 0; ciz_(); inp.focus();
}
function hizliAramaKapat() { $('#hizliArama')?.remove(); }
function pratikOlaylari() {
  $('#btnAra')?.addEventListener('click', hizliAramaAc);
  document.addEventListener('keydown', e => {
    const yaziyor = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); $('#hizliArama') ? hizliAramaKapat() : hizliAramaAc(); }
    else if (e.key === '/' && !yaziyor && !e.ctrlKey && !e.metaKey) { e.preventDefault(); hizliAramaAc(); }
  });
  $('#tab-panel').addEventListener('click', e => { const b = e.target.closest('[data-bugun]'); if (b) bugunGit(b.dataset.bugun); });
}
