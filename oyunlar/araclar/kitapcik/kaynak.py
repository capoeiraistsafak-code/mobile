"""SORU KİTAPÇIĞI 3. adım — yazı tiplerini (yalnız kullanılan harfler) ve küçültülmüş sahne resimlerini konular/kitapcik_kaynak.js dosyasına yazar.
Kullanım: python3 kaynak.py <liste.json> <resim klasörü> [<resim klasörü>…]     (pip install fonttools brotli pillow; DejaVu Sans kurulu olmalı)
Aynı görevin ardışık sorularında sahne değişmemişse resim bir kez saklanır."""
import base64, hashlib, io, json, os, re, sys, tempfile, zlib
from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from PIL import Image, ImageChops
BUR = os.path.dirname(os.path.abspath(__file__)); V = json.load(open(sys.argv[1], encoding='utf-8')); KL = sys.argv[2:]
EN, KALITE = 360, 35
ABC = ' ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzÇĞİÖŞÜçğıöşüâîûÂ0123456789.,:;!?()%+−-–=<>·•…“”’\'"/°²³√×→≈≤≥⊥αβθλμπωΔΣΩ©'
HARF = {c for c in V['harf'] + ABC if ord(c) < 0x10000 and c != '\u200b'}
css = open(os.path.join(BUR, '..', 'yazitipi.css'), encoding='utf-8').read(); ham = {}
for b in re.findall(r'@font-face \{.*?\}', css, re.S):
    ad = re.search(r"font-family: '([^']+)'", b).group(1); v = base64.b64decode(re.search(r'base64,([^)]+)\)', b).group(1)); L = ham.setdefault(ad, [])
    if v not in L: L.append(v)
def ince(f, harf):
    o = subset.Options(); o.layout_features = []; o.hinting = False; o.name_IDs = []; o.notdef_outline = True; o.drop_tables += ['GSUB', 'GPOS', 'GDEF', 'STAT', 'HVAR', 'MVAR', 'avar', 'gasp']; s = subset.Subsetter(o); s.populate(text=''.join(harf)); s.subset(f); return f
def yaz(f):
    o = io.BytesIO(); f.flavor = None; f.save(o); return o.getvalue()
def paket(ad, k, f):
    """harf[i] → şekil numarası g[i]; w: şekil genişlikleri"""
    h, o = f['hhea'], f['OS/2']; o.fsSelection &= ~128; o.sTypoAscender, o.sTypoDescender, o.sTypoLineGap = h.ascent, h.descent, h.lineGap; o.usWinAscent, o.usWinDescent = h.ascent, -h.descent
    t = yaz(f); f = TTFont(io.BytesIO(t)); cm = sorted(f.getBestCmap().items()); print(ad, k, len(cm), 'harf', len(t))
    return dict(ad=ad, k=k, u=f['head'].unitsPerEm, a=f['hhea'].ascent, d=-f['hhea'].descent, harf=''.join(chr(c) for c, _ in cm), g=[f.getGlyphID(g) for _, g in cm], w=[f['hmtx'][g][0] for g in f.getGlyphOrder()], z=base64.b64encode(zlib.compress(t, 9)).decode())
yazi = []; var = set()
for ad, kod, KAL in (('Inter', 'KI', (500, 600, 700, 800)), ('Caveat', 'KC', (600, 700))):
    for k in KAL:
        P = []; kaldi = set(HARF)
        for v in ham[ad]:
            f = TTFont(io.BytesIO(v)); bu = kaldi & {chr(c) for c in f.getBestCmap()}
            if not bu: continue
            kaldi -= bu
            if 'fvar' in f: e = {a.axisTag: a.defaultValue for a in f['fvar'].axes}; e['wght'] = k; f = instancer.instantiateVariableFont(f, e)
            t = tempfile.NamedTemporaryFile(suffix='.ttf', delete=False); t.write(yaz(ince(f, bu))); t.close(); P.append(t.name)
        f = Merger().merge(P) if len(P) > 1 else TTFont(P[0]); yazi.append(paket(kod, k, f)); var |= kaldi; [os.unlink(p) for p in P]
dj = TTFont('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'); ek = {c for c in var if ord(c) in dj.getBestCmap()} | {' '}; yazi.append(paket('KE', 600, ince(dj, ek))); print('ek harfler', ''.join(sorted(ek)), '· hiçbir tipte olmayan:', ''.join(sorted(var - ek)))
no, resim, son, yok, ayni = {}, [], {}, [], 0
for ad, kod, grup in V['id']:
    if kod in no: continue
    y = next((p for p in (os.path.join(k, hashlib.md5(ad.encode()).hexdigest()[:14] + '.jpg') for k in KL) if os.path.exists(p)), None)
    if not y: yok.append(ad); continue
    im = Image.open(y).convert('RGB'); im = im.resize((EN, round(im.height * EN / im.width)), Image.LANCZOS); kucuk = im.resize((90, round(im.height / 4)), Image.BOX); bulundu = None
    for i, q in son.get(grup, []):
        if q.size == kucuk.size and max(e[1] for e in ImageChops.difference(q, kucuk).getextrema()) <= 14: bulundu = i; break
    if bulundu is None:
        o = io.BytesIO(); im.save(o, 'WEBP', quality=KALITE, method=6); bulundu = len(resim); resim.append([im.width, im.height, base64.b64encode(o.getvalue()).decode()]); son.setdefault(grup, []).append((bulundu, kucuk))
    else: ayni += 1
    no[kod] = bulundu
f = os.path.join(BUR, '..', '..', 'fizik_oyunlari', 'konular', 'kitapcik_kaynak.js')
open(f, 'w', encoding='utf-8').write('/* kitapcik_kaynak.js — araclar/kitapcik/kaynak.py yazar, elle değiştirilmez: PDF kitapçıklarının yazı tipleri ve küçük sahne resimleri */\nwindow.FZ_KITAPCIK = ' + json.dumps(dict(yazi=yazi, no=no, resim=resim), ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(resim), 'resim,', ayni, 'yineleme,', round(sum(len(r[2]) for r in resim) / 1e6, 2), 'MB resim,', round(sum(len(y['z']) for y in yazi) / 1e6, 2), 'MB yazı, dosya', round(os.path.getsize(f) / 1e6, 2), 'MB, resmi olmayan', len(yok), yok[:3])
