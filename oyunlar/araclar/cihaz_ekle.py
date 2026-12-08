#!/usr/bin/env python3
# © 2026 Şafak Ulusoy. Tüm hakları saklıdır.
# Fizik Oyunları cihaz kilidi: kilit ekranında görünen cihaz kodunu izin listesine ekler.
# Kodun kendisi saklanmaz; yalnız gizli anahtarla dönüştürülmüş izin özeti (HMAC-SHA256) yazılır.
# Kullanım: python3 oyunlar/araclar/cihaz_ekle.py 7KQF-29XM-P4TD-8WNA-C3LR "Şafak Hoca tableti"
import hmac, hashlib, os, re, sys
CK_SIR2 = '185b49841873191726583499c2bc2374'   # index.html ile aynı olmalı
if len(sys.argv) < 2: sys.exit('Kullanım: cihaz_ekle.py KOD ["açıklama"]')
kod = sys.argv[1].strip().upper()
if not re.fullmatch(r'[0-9A-HJKMNP-TV-Z]{4}(-[0-9A-HJKMNP-TV-Z]{4}){4}', kod): sys.exit('Kod biçimi hatalı (XXXX-XXXX-XXXX-XXXX-XXXX): ' + kod)
aciklama = (sys.argv[2] if len(sys.argv) > 2 else '').replace('*/', '')
ozet = hmac.new(CK_SIR2.encode(), ('izin|' + kod).encode(), hashlib.sha256).hexdigest()[:40]
yol = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fizik_oyunlari', 'konular', 'cihazlar.js')
s = open(yol, encoding='utf-8').read()
if ozet in s: sys.exit('Bu cihaz zaten kayıtlı.')
s = s.replace('window.FZ_IZINLI = [\n', f"window.FZ_IZINLI = [\n  '{ozet}',   // {aciklama}\n", 1)
open(yol, 'w', encoding='utf-8').write(s)
print('Eklendi:', aciklama or kod)
