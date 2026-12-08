#!/usr/bin/env python3
"""Fizik Oyunları: yetkili cihaz ekler / çıkarır / listeler.
Kullanım:  python3 araclar/cihaz_ekle.py KOD          (cihazın Ayarlar ya da CROW ekranındaki kodu)
           python3 araclar/cihaz_ekle.py --sil KOD
           python3 araclar/cihaz_ekle.py --liste
Dosyaya kodun kendisi DEĞİL, tek yönlü izin özeti yazılır (index.html içindeki IZIN listesi).
Liste boşken program her cihazda açılır; ilk kod eklenince yalnız listedeki cihazlarda açılır.
Sonra tablet dosyasını ve ZIP'i yeniden üretin."""
import os, re, sys
DOSYA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fizik_oyunlari', 'index.html')
M32 = 0xFFFFFFFF

def imul(a, b):
    r = ((a & M32) * (b & M32)) & M32
    return r - (1 << 32) if r & 0x80000000 else r

def sifre_ozet(s):
    """index.html'deki sifreOzet ile birebir aynı."""
    h1, h2 = (0xdeadbeef ^ 7), (0x41c6ce57 ^ 7)
    s = 'fizik-oyunlari:' + s
    # JS charCodeAt: UTF-16 kod birimleri
    birimler = [int.from_bytes(s.encode('utf-16-le')[i:i + 2], 'little') for i in range(0, len(s.encode('utf-16-le')), 2)]
    for c in birimler:
        h1 = imul(h1 ^ c, 2654435761); h2 = imul(h2 ^ c, 1597334677)
    u = lambda x: x & M32
    h1 = imul(h1 ^ (u(h1) >> 16), 2246822507) ^ imul(h2 ^ (u(h2) >> 13), 3266489909)
    h2 = imul(h2 ^ (u(h2) >> 16), 2246822507) ^ imul(h1 ^ (u(h1) >> 13), 3266489909)
    n = 4294967296 * (2097151 & h2) + u(h1)
    a = '0123456789abcdefghijklmnopqrstuvwxyz'; t = ''
    while True:
        n, r = divmod(n, 36); t = a[r] + t
        if not n: return t

def kod_ozet(kod):
    return sifre_ozet('izin|' + kod.replace('-', '').upper())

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
