"""moduller/giris-efekti.js dosyasından başka programlara taşınabilen tek dosya üretir: ortak/milenyum-efekt.js"""
import re, pathlib
K = pathlib.Path(__file__).resolve().parent.parent
s = (K / 'moduller/giris-efekti.js').read_text('utf8')
def d(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:70], s.count(a)); s = s.replace(a, b)
d("'use strict';\n", '', s.count("'use strict';\n"))
d("if (!$('#kilit').hidden) return this.bitir(true);", "if (AYAR.kilitli()) return this.bitir(true);")
d("if (document.querySelector('dialog[open]') || !document.querySelector('#kilit')?.hidden) return this.bitir(true);", "if (AYAR.kilitli()) return this.bitir(true);")
d("if (document.hidden || document.querySelector('dialog[open]')) return false;", "if (document.hidden || AYAR.kilitli()) return false;")
s, n = re.subn(r"static SAYFA = '[^']*';", "static get SAYFA() { return AYAR.dugmeler; }", s); assert n == 1
d("GirisEfekti.topla(document.body, {", "GirisEfekti.topla(AYAR.kok() || document.body, {")
s, n = re.subn(r"static #KUTU = '[^']*';", "static #KUTU = '.me-kutu';", s); assert n == 1
# Ekrana ölçeklenen (transform: scale) sayfada satır yüksekliği ekrandaki ölçüye çevrilir; ekranı kaplayan tuval parça sayılmaz
d("parseFloat(getComputedStyle(el).lineHeight) || 20", "(parseFloat(getComputedStyle(el).lineHeight) || 20) * (el.offsetWidth ? r.width / el.offsetWidth : 1)")
d("if (kutu || yaprak) { if (w < 6 || h < 6) return;", "if (kutu || yaprak) { if (w < 6 || h < 6 || w * h > buyuk) return;")
d("script, style, dialog, .kilit'", "script, style, .me-atla'")
css = '\n'.join(x for x in (K / 'moduller/milenyum.css').read_text('utf8').split('\n') if x.startswith('.giris-efekti'))
ip = re.findall(r'[^\n}]*\.ge-ipucu[^{]*\{[^}]*\}', (K / 'moduller/milenyum.css').read_text('utf8'))
css += '\n' + '\n'.join(x.strip() for x in ip if x.strip() not in css)
css = re.sub(r'var\(--[\w-]+(?:, *([^)]+))?\)', lambda m: m[1] or 'inherit', css)
(K / 'ortak/milenyum-efekt.js').write_text("""/* Milenyum açılış ve sayfa geçişi efekti: tek dosya, başka kitaplık istemez.
 * BU DOSYA ÜRETİLİR (python3 ortak/uret.py); kaynağı moduller/giris-efekti.js. Kullanım: ortak/OKU.md
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
const MilenyumEfekt = (() => {
'use strict';
const AYAR = { kok: () => document.body, kilitli: () => false, dugmeler: '.me-sayfa', acik: () => true };
""" + s + """
document.head.append(Object.assign(document.createElement('style'), { textContent: """ + '`' + css + '`' + """ }));
const azHareket = matchMedia('(prefers-reduced-motion: reduce)'), olur = () => AYAR.acik() && !azHareket.matches;
return {
  /** kok: ışıkların kuracağı açık sayfa · kilitli: true ise efekt oynamaz · dugmeler: sayfa açan düğmeler (seçici) · acik: efekt ayarı */
  ayarla(a) { Object.assign(AYAR, a); return this; },
  /** Açılış: yıldız ve noktalı küre bekler; yıldıza dokununca ya da noktalar yıldıza götürülünce sayfa kurulur. */
  giris() { return olur() && GirisSahnesi.oynat(false, true); },
  /** Sayfa geçişi: ışıklar yıldızdan çıkar, yeni sayfayı 2 saniyede kurar. Yeni sayfa açıldıktan SONRA, aynı olayda çağrılır. */
  gecis() { return olur() && GirisSahnesi.oynat(true); },
  get oynuyor() { return GirisSahnesi.acik; },
};
})();
""", 'utf8')
