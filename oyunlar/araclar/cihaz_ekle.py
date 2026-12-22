#!/usr/bin/env python3
"""Fizik Oyunları: yetkili cihaz ekler / çıkarır / listeler.
Kullanım:  python3 araclar/cihaz_ekle.py KOD          (cihazın Ayarlar ya da CROW ekranındaki kodu)
           python3 araclar/cihaz_ekle.py --sil KOD
           python3 araclar/cihaz_ekle.py --liste
Dosyaya kodun kendisi DEĞİL, tek yönlü izin özeti yazılır (konular/guvenlik.js içindeki IZIN listesi).
Liste boşken program her cihazda açılır; ilk kod eklenince yalnız listedeki cihazlarda açılır.
Sonra tablet dosyasını ve ZIP'i yeniden üretin."""
import hashlib, hmac, os, re, sys
DOSYA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fizik_oyunlari', 'konular', 'guvenlik.js')
CK_SIR2 = b'9a41d7c2e8f03b56'

def kod_ozet(kod):
    """konular/guvenlik.js'deki cihazOzet ile birebir aynı (HMAC-SHA256)."""
    return hmac.new(CK_SIR2, ('izin|' + kod.upper()).encode(), hashlib.sha256).hexdigest()[:40]

def oku():
    s = open(DOSYA, encoding='utf-8').read()
    m = re.search(r'const IZIN = \[([^\]]*)/\*CIHAZ_IZIN\*/\];', s)
    if not m: sys.exit('IZIN listesi bulunamadı.')
    return s, m, re.findall(r"'([0-9a-z]+)'", m.group(1))

def yaz(s, m, liste):
    yeni = 'const IZIN = [' + ''.join("'%s', " % x for x in liste) + '/*CIHAZ_IZIN*/];'
    open(DOSYA, 'w', encoding='utf-8').write(s[:m.start()] + yeni + s[m.end():])

def main():
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    s, m, liste = oku()
    if a[0] == '--liste': print('%d yetkili cihaz' % len(liste)); return
    sil = a[0] == '--sil'; kod = (a[1] if sil else a[0]).strip().upper()
    if not re.fullmatch(r'[0-9A-Z]{4}(-[0-9A-Z]{4}){4}', kod): sys.exit('Kod biçimi yanlış (XXXX-XXXX-XXXX-XXXX-XXXX).')
    o = kod_ozet(kod)
    if sil:
        if o not in liste: sys.exit('Bu kod listede yok.')
        liste.remove(o); yaz(s, m, liste); print('Silindi. Kalan: %d' % len(liste))
    else:
        if o in liste: sys.exit('Bu cihaz zaten ekli.')
        liste.append(o); yaz(s, m, liste); print('Eklendi. Yetkili cihaz: %d' % len(liste))

if __name__ == '__main__': main()
