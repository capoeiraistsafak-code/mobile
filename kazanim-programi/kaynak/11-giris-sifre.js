/* Kritik Kazanım Takip · Giriş animasyonu ve şifre ekranı
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// ---------------------------------------------------------------------------
// Giriş animasyonu: perde açılır, kartlar sırayla yukarı kayarak gelir
// ---------------------------------------------------------------------------
function hosgeldinOynat() {
  if (azHareket() || Arayuzler.secili.giris()) return;   // seçili arayüzün kendi giriş efekti varsa o oynar
  const p = document.createElement('div');
  p.className = 'giris-perde';
  document.body.appendChild(p);
  const ana = $('main');
  ana.classList.add('giris-anim');
  setTimeout(() => { p.remove(); ana.classList.remove('giris-anim'); }, 1200);
  if (aktifModul === 'analiz') cizAnalizModul(true);
}

// ---------------------------------------------------------------------------
// Başlat
// ---------------------------------------------------------------------------
// Hareket azaltma tercihi (işletim sistemi ayarı)
const azHareket = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------------------
// Şifre (açılışta sorulur; Ayarlar'dan değiştirilir). Varsayılan şifre kodda düz yazı olarak durmaz, yalnızca özeti durur.
// ---------------------------------------------------------------------------
/** Yedek dosyasını içeri almadan önce denetler. Sorun varsa okunur bir açıklama döner, yoksa ''.
 *  Amaç: yarım inmiş, elle bozulmuş ya da kötü niyetli bir yedeğin programı açılmaz hale getirmesini önlemek. */
function yedekDenetle(v) {
  const duz = x => !!x && typeof x === 'object' && !Array.isArray(x);
  if (!duz(v)) return 'Dosya bir yedek değil.';
  if (!Array.isArray(v.ogrenciler) || !Array.isArray(v.kazanimlar)) return 'Öğrenci ya da kazanım listesi yok.';
  const AD = { anketler: 'Anketler', sorular: 'Sorular', siniflar: 'Sınıflar', gruplar: 'Sınıf grupları', ogrenciler: 'Öğrenciler', kazanimlar: 'Kazanımlar', sinavlar: 'Sınavlar', sonuclar: 'Sonuçlar', planlar: 'Planlar', kaynaklar: 'Excel kaynakları', dersler: 'Dersler', ayarlar: 'Ayarlar', seviyeler: 'Sınıf seviyeleri', kurumlar: 'Kurumlar', kurumTurleri: 'Kurum türleri', konular: 'Konular', kazanimKonu: 'Eşleştirmeler', haftaSablonlar: 'Haftalık şablonlar', haftalik: 'Haftalık programlar', kazanimKonuAd: 'Eşleştirmeler', etutDuzen: 'Etüt düzenlemeleri', etutler: 'Etütler', islenen: 'İşlenen konular', personel: 'Personel', crm: 'Müşteri destek kayıtları', adaylar: 'Aday kayıtları', icKayitlar: 'İç kayıtlar', mssEylem: 'Yönetim eylemleri' };
  const KAYIT = ['siniflar', 'gruplar', 'ogrenciler', 'kazanimlar', 'sinavlar', 'planlar', 'kaynaklar', 'kurumlar', 'kurumTurleri', 'konular', 'haftaSablonlar', 'etutler', 'personel', 'crm', 'adaylar', 'icKayitlar', 'mssEylem', 'anketler'];
  const KIMLIKLI = ['siniflar', 'ogrenciler', 'kazanimlar', 'sinavlar', 'konular'];
  const METIN = ['dersler', 'seviyeler', 'islenen'];
  const NESNE = ['sonuclar', 'ayarlar', 'kazanimKonu', 'haftalik', 'kazanimKonuAd', 'etutDuzen', 'sorular'];
  const bozuk = k => `“${AD[k] || k}” bölümü bozuk.`;
  for (const k of KAYIT) {
    if (!(k in v) || v[k] == null) continue;
    if (!Array.isArray(v[k])) return bozuk(k);
    for (const x of v[k]) {
      if (!duz(x)) return bozuk(k);
      if (KIMLIKLI.includes(k) && (typeof x.id !== 'string' && typeof x.id !== 'number')) return bozuk(k);
    }
  }
  for (const k of METIN) {
    if (!(k in v) || v[k] == null) continue;
    if (!Array.isArray(v[k]) || v[k].some(x => typeof x !== 'string' && typeof x !== 'number')) return bozuk(k);
  }
  for (const k of NESNE) if (k in v && v[k] != null && !duz(v[k])) return bozuk(k);
  for (const a of v.anketler || []) if (typeof a.id !== 'string' || !Array.isArray(a.sorular) || !Array.isArray(a.cevaplar) || a.sorular.some(q => !duz(q)) || a.cevaplar.some(c => !duz(c) || !duz(c.v))) return bozuk('anketler');
  for (const l of Object.values(v.sorular || {})) if (Array.isArray(l) && l.some(q => !duz(q))) return bozuk('sorular');
  for (const s of v.sinavlar || []) if (s.sorular != null && (!Array.isArray(s.sorular) || s.sorular.some(q => !duz(q)))) return bozuk('sinavlar');
  for (const x of Object.values(v.sonuclar || {})) if (x != null && (!duz(x) || Object.values(x).some(y => y != null && typeof y !== 'object'))) return bozuk('sonuclar');
  return '';
}
const SIFRE_SURUM = 2;   // varsayılan şifre değişince artar: eski kayıtlı şifre bir kez silinir, yeni varsayılan geçerli olur
/** Şifre düz yazı olarak değil, özet (hash) olarak saklanır. */
function sifreOzet(t) {
  t = 'kazanim-takip|' + t;
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}
/** Kilit ekranı: doğru şifre girilince açılır. */
// Kilit ekranı: açılışta ve "Çıkış"tan sonra görünür; doğru şifre girilince açılır
let kilitCoz = null;
function kilitHazirla() {
  const k = $('#kilit'), f = $('#kilitForm'), g = $('#kilitSifre'), h = $('#kilitHata');
  f.onsubmit = null;   // buraya kadar basılan Enter "erken" diye işaretlenir, program hazır olunca işlenir
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (f.dataset.bekle) return;
    f.dataset.bekle = '1'; g.disabled = true;
    try { await kilitDene(k, f, g, h); } finally { delete f.dataset.bekle; g.disabled = false; if (!k.hidden) g.focus(); }
  });
}
async function kilitDene(k, f, g, h) {
  {
    const engel = await cihazEngeli(g.value);   // yanlış cihaz: doğru şifre de kabul edilmez; karga ekranı çıkar
    if (engel === 'imha') { g.value = ''; return; }
    if (engel === 'say') { h.hidden = false; g.value = ''; g.focus(); f.classList.remove('salla'); void f.offsetWidth; f.classList.add('salla'); return; }
    if (await sifreKontrol(g.value)) {
      g.value = ''; h.hidden = true;
      const c = kilitCoz; kilitCoz = null; if (c) await c();   // bilgiler açılır, sonra ekran kalkar
      k.hidden = true; document.body.classList.remove('kilitli');
    } else { h.hidden = false; g.value = ''; f.classList.remove('salla'); void f.offsetWidth; f.classList.add('salla'); }
  }
}
function kilitAc(acilinca) {
  return new Promise(coz => {
    const k = $('#kilit');
    if (!k) return coz();
    kilitCoz = async () => { if (acilinca) await acilinca(); coz(); };
    k.hidden = false; document.body.classList.add('kilitli');
    $('#kilitSifre').focus();
    const f = $('#kilitForm'); if (f.dataset.erken) { delete f.dataset.erken; if ($('#kilitSifre').value) f.requestSubmit(); }
  });
}
/** Programdan çıkış: şifre ekranına dönülür. Bilgiler kayıtlı kalır. */
async function cikisYap() {
  document.body.classList.add('kilitli');
  const dlg = $('#dlg'); if (dlg.open) dlg.close();
  await kaydetHemen();
  $('#kilitMesaj').textContent = 'Oturum kapatıldı. Tekrar giriş için şifrenizi girin.';
  $('#kilitHata').hidden = true;
  await kilitAc();
  girisSonrasi();
}
/** Doğru şifreden hemen sonra: sayaç başlar, hoş geldin animasyonu oynar. */
/** Renk modu: Ayarlar'daki "Koyu mod" düğmesine göre (bilgisayarın ayarına bakılmaz). */
function temaUygula() {
  Arayuzler.uygula();   // Klasik ya da Milenyum; rengi (açık / koyu) arayüz belirler
  const t = $('#aKoyuMod'); if (t) t.checked = !!S.ayarlar.koyuMod;
  const sb = $('#aSiyahBeyaz'); if (sb) sb.checked = raporSb();
}
function gorevKutusuOlaylari() {
  $('#ayarGorevKutusu').addEventListener('change', e => {
    if (!e.target.closest('[data-ag]')) return;
    S.ayarlar.gorevler = gorevKutusuOku($('#ayarGorevKutusu'), 'ag');
    kaydetHemen();
    toast('Görev kutusu kaydedildi.');
  });
}
function temaOlaylari() {
  Arayuzler.olaylar();
  $('#aSiyahBeyaz')?.addEventListener('change', e => {
    S.ayarlar.raporSb = e.target.checked;
    kaydetHemen();
    toast(e.target.checked ? 'Raporlar siyah-beyaz yazıcıya göre hazırlanacak.' : 'Raporlar renkli hazırlanacak.');
  });
  $('#aKoyuMod').addEventListener('change', e => {
    S.ayarlar.koyuMod = e.target.checked;
    kaydetHemen(); temaUygula();
    toast(e.target.checked ? 'Koyu mod açıldı ' : 'Açık mod açıldı ');
  });
  const gy = $('#aGrafikYenile');
  if (gy) gy.addEventListener('change', e => {
    const sn = parseInt(e.target.value, 10) || 0;
    S.ayarlar.grafikYenileSn = sn;
    kaydetHemen(); GRAFIK.zamanla();
    toast(sn ? `Grafikler ${sn < 60 ? sn + ' saniyede' : (sn / 60) + ' dakikada'} bir yenilenecek.` : 'Grafik yenileme kapatıldı.');
  });
}
function girisSonrasi() {
  $('#kilitMesaj').textContent = 'Devam etmek için şifrenizi girin.';
  hosgeldinOynat();
}
function sifreOlaylari() {
  const m = $('#sifreMesaj');
  const yaz = (iyi, t) => { m.hidden = false; m.className = 'sifre-mesaj ' + (iyi ? 'iyi' : 'kotu'); m.textContent = (iyi ? '✓ ' : '✕ ') + t; };
  $('#sifreForm').addEventListener('submit', async e => {
    e.preventDefault();
    const eski = $('#sifreEski').value, yeni = $('#sifreYeni').value, tekrar = $('#sifreTekrar').value;
    if (!(await sifreKontrol(eski))) return yaz(false, 'Şu anki şifre yanlış.');
    if (yeni.length < 4) return yaz(false, 'Yeni şifre en az 4 karakter olmalı.');
    if (yeni !== tekrar) return yaz(false, 'Yeni şifreler birbiriyle aynı değil.');
    if (await sifrelemeKur(yeni)) delete S.sifre; else S.sifre = sifreOzet(yeni);   // bütün bilgiler yeni şifreyle yeniden şifrelenir
    await kaydetHemen();
    $('#sifreForm').reset();
    yaz(true, 'Şifre değiştirildi. Program bir dahaki açılışta yeni şifreyi soracak.');
  });
}
