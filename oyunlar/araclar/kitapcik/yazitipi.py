"""SORU KİTAPÇIĞI — değişken yazı tiplerini sabit kalınlıklara ayırır (PDF'te harfler tek kez gömülür, dosya küçülür).
Kullanım: python3 yazitipi.py <çıktı.css>   (pip install fonttools brotli)"""
import base64, io, os, re, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
css = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'yazitipi.css'), encoding='utf-8').read()
KAL = {'Inter': [500, 600, 700, 800], 'Caveat': [600, 700]}; cik, gor = [], set()
for blok in re.findall(r'@font-face \{.*?\}', css, re.S):
    ad = re.search(r"font-family: '([^']+)'", blok).group(1); b64 = re.search(r'base64,([^)]+)\)', blok).group(1); ar = re.search(r'unicode-range:[^;}]+', blok)
    veri = base64.b64decode(b64); anahtar = (ad, hash(veri))
    if anahtar in gor: continue
    gor.add(anahtar); f0 = TTFont(io.BytesIO(veri))
    for k in KAL[ad] if 'fvar' in f0 else [int(re.search(r'font-weight: (\d+)', blok).group(1))]:
        f = TTFont(io.BytesIO(veri))
        if 'fvar' in f:
            eks = {a.axisTag: a.defaultValue for a in f['fvar'].axes}; eks['wght'] = k; f = instancer.instantiateVariableFont(f, eks)
        f.flavor = 'woff2'; o = io.BytesIO(); f.save(o)
        cik.append(f"@font-face{{font-family:'{ad}';font-weight:{k};src:url(data:font/woff2;base64,{base64.b64encode(o.getvalue()).decode()}) format('woff2');{ar.group(0) if ar else ''}}}")
open(sys.argv[1], 'w', encoding='utf-8').write('\n'.join(cik)); print(len(cik), 'yazı tipi')
