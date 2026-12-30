import sys, base64, importlib, pathlib, subprocess, json
from cizim import m
D = pathlib.Path(__file__).parent
b = lambda f: 'url(data:font/woff2;base64,' + base64.b64encode((D/'fonts'/f).read_bytes()).decode() + ')'
CSS = f'''@font-face{{font-family:Caveat;font-weight:700;src:{b("caveat-latin-700-normal.woff2")};unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215}}
@font-face{{font-family:Caveat;font-weight:700;src:{b("caveat-latin-ext-700-normal.woff2")};unicode-range:U+0100-0130,U+0132-0151,U+0154-02BA}}
@font-face{{font-family:Mynerve;src:{b("mynerve-greek-400-normal.woff2")};unicode-range:U+0370-03FF,U+00B5}}''' + '''
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;background:#fff;color:#151515}
.sayfa{width:210mm;height:297mm;padding:9mm 11mm 8mm;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;position:relative}
.sayfa:last-child{page-break-after:auto}
.ust{border:2px solid #151515;display:grid;grid-template-columns:1fr auto;font-family:"Liberation Serif";padding:5px 12px;margin-bottom:7px}
.ust b{font-size:21px}.ust span{font-size:13px}.ust .sg{text-align:right;line-height:1.75}
.ince{display:flex;justify-content:space-between;font:12px "Liberation Serif";border-bottom:1.2px solid #151515;padding-bottom:3px;margin-bottom:6px}
h2{font:700 20px "Liberation Serif";margin:0 0 4px;background:#151515;color:#fff;padding:4px 12px;display:flex;justify-content:space-between;align-items:baseline;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h2 small{font-size:11px;font-weight:400}
.an{font:700 19.5px/1.24 Caveat,Mynerve;color:#1D3FB8;white-space:pre-wrap}
.an p{margin:2px 0}.an h3{font:inherit;font-size:21.5px;margin:5px 0 1px;color:#D0262A;text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1.5px}
.an>.sek{display:block;margin:2px auto}
.cift .an{font-size:21px;line-height:1.3}.cift .an p{margin:4px 0}.cift .ad{margin:7px 0}.cift .an{display:flex;flex-direction:column;justify-content:space-evenly;flex:1}
b.v{color:#D0262A;font-weight:700}
.par{display:inline-block;margin-right:24px}
.tek{white-space:nowrap}
.yan{display:flex;gap:14px;align-items:center}.sol{flex:1;min-width:275px}.fig{flex:none}.yaz{width:285px}
.ad{display:flex;gap:8px;margin:3px 0;align-items:flex-start}.ad i{flex:none;font-style:normal;width:23px;height:23px;border:2px solid #D0262A;color:#D0262A;border-radius:50%;text-align:center;line-height:18px;font-size:18px;margin-top:1px}
.ornek{border:2px solid #1D3FB8;border-radius:12px 9px 14px 8px;padding:5px 12px;margin:5px 0}.os b{color:#D0262A}.os{border-bottom:1px dashed #9fb0e4;padding-bottom:3px;margin-bottom:3px}
.kutu{border:2px solid #D0262A;color:#D0262A;border-radius:6px;padding:0 6px;display:inline-block;line-height:1.2}
.dik{color:#D0262A}.dik b{display:inline-block;width:21px;height:21px;line-height:20px;border-radius:50%;background:#D0262A;color:#fff;text-align:center;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.kesir,.kok,.kutu{text-indent:0}.kesir{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;font-size:.86em;line-height:1.02;margin:0 3px}.kesir>span:first-child{border-bottom:2px solid currentColor;padding:0 4px 1px}.kesir>span:last-child{padding:1px 4px 0}
.kok{display:inline-flex;align-items:stretch;vertical-align:middle}.kok svg{width:11px;height:auto}.kok span{border-top:2px solid currentColor;padding:0 4px}
sub,sup{font-size:.68em;line-height:0}
.for{display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;margin:5px 0}.for>span{border:2px solid #1D3FB8;border-radius:9px;padding:3px 12px}
.miniler{display:flex;justify-content:space-around;gap:8px;white-space:normal}.mini{text-align:center;line-height:1.1;max-width:215px}.mini .sek{display:block;margin:0 auto 2px}.mini span{display:block}.siy{gap:0;font-weight:700}
.zincir{display:flex;justify-content:center;align-items:center;gap:12px;white-space:normal}.zincir span{border:2px solid #D0262A;color:#D0262A;border-radius:9px;padding:2px 14px}.zincir i{font-style:normal;line-height:1.05;text-align:center}
.uc{display:grid;grid-template-columns:92px 134px 76px 134px 76px 134px;justify-content:center;align-items:center;gap:2px 0;white-space:normal}.uc span{border:2px solid #D0262A;color:#D0262A;border-radius:9px;padding:2px 0;text-align:center;white-space:nowrap;font-size:.9em}.uc .sek{margin-left:-4px}.uc i{font-style:normal;line-height:1.05;text-align:center}.uc b{color:#D0262A}
.an table.renkli th{color:#1D3FB8}.an table.renkli tr>*:first-child{color:#0B7A3B;font-weight:700}.an table.renkli tr>*:last-child{color:#D0262A;font-weight:700}
.ipucu{background:#FFF6CF;border-radius:9px;padding:3px 12px;margin:4px 0}.ipucu>b{color:#D0262A}
table{border-collapse:collapse;margin:5px auto;white-space:normal}.an table{width:100%}.an th,.an td{border:1.5px solid #7f93d6;padding:2px 8px;text-align:left}.an th{color:#D0262A;font-weight:700}.an table.dar{width:auto}.an table.dar td,.an table.dar th{text-align:center;padding:1px 16px}
.sb{font:700 13px "Liberation Serif";text-align:center;border-top:2px solid #151515;border-bottom:1px solid #151515;padding:2px;margin-top:5px}
.sorular{flex:1;display:grid;grid-template-columns:1fr 1fr;min-height:0;font:14.4px/1.3 "Liberation Serif"}
.kol{display:flex;flex-direction:column;padding:0 11px 0 0;min-height:0}.kol+.kol{border-left:1.5px solid #151515;padding:0 0 0 11px}
.soru{flex:1 1 0;padding:6px 0 0;display:flex;flex-direction:column;min-height:min-content}.soru+.soru{border-top:1px dashed #999}
.an table.kucuk{font-size:.9em}.an table.kucuk td,.an table.kucuk th{padding:2px 5px;text-align:center}.bt.genis{width:96%}.bt.genis td{height:21px}
.soru .g{margin:0 0 3px}.soru .sek,.soru table{display:block;margin:2px auto 3px}.soru table.bt{display:table;font-size:13.5px}.bt td,.bt th{border:1px solid #333;padding:2px 9px;text-align:center;font-weight:400}.bt tr>*:first-child{font-weight:700;text-align:left}
.siklar{display:flex;flex-direction:column;flex:1;justify-content:flex-start}.sk{flex:1;min-height:36px;padding-left:19px;text-indent:-19px}.cift .sk{min-height:60px}
.alt{display:flex;justify-content:space-between;font:11px "Liberation Serif";color:#555;padding-top:3px}
.cv{font:13.2px/1.36 "Liberation Serif"}.cv h4{margin:7px 0 1px;font-size:14px;border-bottom:1px solid #151515}.cv p{margin:1px 0;break-inside:avoid}.cv{columns:2;column-gap:20px;flex:1}.cv section{break-inside:avoid}
'''
def soru(i, q):
    return f'<div class="soru"><p class="g"><b>{i}.</b> {m(q["m"])}</p>{q["f"]}<div class="siklar">' + ''.join(f'<div class="sk"><b>{"abcç"[j]})</b> {m(x)}</div>' for j, x in enumerate(q['s'])) + '</div></div>'
def sorular(k):
    s = k['so']; assert len(s) == 4 and all(q['c'] for q in s), k['ad']
    return f'<div class="sb">SORULAR</div><div class="sorular"><div class="kol">{soru(1, s[0])}{soru(2, s[1])}</div><div class="kol">{soru(3, s[2])}{soru(4, s[3])}</div></div>'
def ust(g, ilk): 
    return f'<div class="ust"><div><b>{g}. SINIF FİZİK</b><br><span>2026-2027 · 1. Dönem 2. Yazılı Çalışma Kâğıdı</span></div></div>' if ilk else f'<div class="ince"><span>{g}. Sınıf Fizik · 1. Dönem 2. Yazılı Çalışma Kâğıdı</span></div>'
def belge(ic, ad): return f'<!doctype html><html lang="tr"><meta charset="utf-8"><title>{ad}</title><style>{CSS}</style><body>{ic}</body></html>'
is_ = []
def sayfalar(l): return ''.join(x.replace('@@', f'{i} / {len(l)}') for i, x in enumerate(l, 1))
cev = []
for g in (int(a) for a in (sys.argv[1:] or ('9', '10', '11'))):
    K = importlib.import_module(f's{g}').KONULAR; l = []
    alt = f'<div class="alt"><span>Şafak Hoca · Fizik</span><span>@@</span></div>'
    for n, k in enumerate(K, 1):
        bas = f'<h2><span>{n}. {k["ad"]}</span></h2>'
        U = ust(g, n == 1)
        if k['cift']:
            l.append(f'<div class="sayfa cift">{U}{bas}<div class="an">{k["an"]}</div>{alt}</div>')
            l.append(f'<div class="sayfa cift">{ust(g, False)}<h2><span>{n}. {k["ad"]}</span><small>Sorular</small></h2>{sorular(k)}{alt}</div>')
        else: l.append(f'<div class="sayfa">{U}{bas}<div class="an">{k["an"]}</div>{sorular(k)}{alt}</div>')
    ad = f'{g}. Sınıf Fizik Çalışma Kâğıdı'
    is_.append((ad, belge(sayfalar(l), ad)))
    c = ''.join(f'<section><h4>{n}. {k["ad"]}</h4>' + ''.join(f'<p><b>{i}.</b> {m(q["c"])}</p>' for i, q in enumerate(k['so'], 1)) + '</section>' for n, k in enumerate(K, 1))
    cev.append(f'<div class="sayfa"><div class="ince"><span>1. Dönem 2. Yazılı Çalışma Kâğıdı</span><span>Öğretmen için</span></div><h2><span>{g}. Sınıf Fizik · Cevap Anahtarı</span></h2><div class="cv">{c}</div>{alt}</div>')
is_.append(('Cevap Anahtarı (9-10-11)', belge(sayfalar(cev), 'Cevap Anahtarı')))
(D/'cikti').mkdir(exist_ok=True); (D/'cikti'/'_is.json').write_text(json.dumps(is_))
subprocess.run(['node', str(D/'pdf.js')], check=True); (D/'cikti'/'_is.json').unlink()
