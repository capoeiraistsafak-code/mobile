"""Ortak çizim, yazı ve sayfa araçları (el yazısı matematik + SVG şekiller)."""
import re, math
MAVI, KIRMIZI, SIYAH, GRI = '#1D3FB8', '#D0262A', '#151515', '#8A93A3'

def m(s):
    """{a|b} kesir, √(..) kök, _x _(..) alt indis, ^x ^(..) üs, **vurgu**, ==sonuç=="""
    s = re.sub(r'_\(([^()]*)\)|_([0-9A-Za-zçğıöşüÇĞİÖŞÜ])', lambda k: f'<sub>{k[1] or k[2]}</sub>', s)
    s = re.sub(r'\^\(([^()]*)\)|\^([0-9])', lambda k: f'<sup>{k[1] or k[2]}</sup>', s)
    s = re.sub(r'\{([^{}|]*)\|([^{}|]*)\}', r'<span class="kesir"><span>\1</span><span>\2</span></span>', s)
    s = re.sub(r'√\(([^()]*)\)', r'<span class="kok"><svg viewBox="0 0 10 20" preserveAspectRatio="none"><path d="M0.5 12 L3 10.5 L5.5 19 L9.8 0.8" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg><span>\1</span></span>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<b class="v">\1</b>', s)
    s = re.sub(r'==(.+?)==', r'<span class="kutu">\1</span>', s)
    return s

def hs(s):
    """3+ boşlukla ayrılan parçalar satır sonunda bölünmeden alta iner"""
    q = [x for x in re.split(r' {3,}', s) if x]
    f = lambda x: m(re.sub(r' ([=+·×]) ', '\u00a0\\1\u00a0', x))
    return f(q[0]) if len(q) == 1 else ' '.join(f'<span class="par{" tek" if len(x) < 48 else ""}">{f(x)}</span>' for x in q)

def svgm(s):
    s = s.replace('&', '&amp;').replace('<', '&lt;')
    s = re.sub(r'_\(([^()]*)\)|_([0-9A-Za-zçğıöşü])', lambda k: f'<tspan dy="3" font-size="72%">{k[1] or k[2]}</tspan><tspan dy="-3">\u200b</tspan>', s)
    return re.sub(r'\^([0-9])', r'<tspan dy="-5" font-size="72%">\1</tspan><tspan dy="5">​</tspan>'.replace('​', '\u200b'), s)

class C:
    """Küçük SVG tuvali. el=True: el yazısı/mavi, el=False: basılı/siyah."""
    def __init__(s, w, h, el=False):
        s.w, s.h, s.e, s.el = w, h, [], el
        s.r = MAVI if el else SIYAH
    def line(s, x1, y1, x2, y2, c=None, w=1.6, d=None):
        s.e.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c or s.r}" stroke-width="{w}" stroke-linecap="round"' + (f' stroke-dasharray="{d}"' if d else '') + '/>'); return s
    def ok(s, x1, y1, x2, y2, c=None, w=2.2, t=8):
        a = math.atan2(y2-y1, x2-x1); bx, by = x2-t*.8*math.cos(a), y2-t*.8*math.sin(a)
        s.line(x1, y1, bx, by, c, w)
        p = ' '.join(f'{x2-t*math.cos(a+k):.1f},{y2-t*math.sin(a+k):.1f}' for k in (.42, -.42))
        s.e.append(f'<polygon points="{x2:.1f},{y2:.1f} {p}" fill="{c or s.r}"/>'); return s
    def t(s, x, y, y_, c=None, b=15, a='middle', k=False):
        f = "Caveat,Mynerve" if s.el else "'Liberation Serif'"
        s.e.append(f'<text x="{x:.1f}" y="{y:.1f}" fill="{c or s.r}" font-family="{f}" font-weight="{700 if s.el or k else 400}" font-size="{b+(2 if s.el else -2)}" text-anchor="{a}">{svgm(y_)}</text>'); return s
    def yol(s, pts, c=None, w=2, dolgu='none', d=None, op=1):
        s.e.append(f'<polyline points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in pts)}" fill="{dolgu}" fill-opacity="{op}" stroke="{c or s.r}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"' + (f' stroke-dasharray="{d}"' if d else '') + '/>'); return s
    def alan(s, pts, c='#F6C945', op=.38):
        s.e.append(f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in pts)}" fill="{c}" fill-opacity="{op}"/>'); return s
    def top(s, x, y, r=5, c=None, dolgu=None):
        s.e.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{dolgu or c or s.r}" stroke="{c or s.r}" stroke-width="1.5"/>'); return s
    def cember(s, x, y, r, c=None, d=None, w=1.6):
        s.e.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{c or s.r}" stroke-width="{w}"' + (f' stroke-dasharray="{d}"' if d else '') + '/>'); return s
    def kutu(s, x, y, w, h, yazi='', dolgu='#E6EBF8', b=15):
        s.e.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{dolgu if s.el else "#ECECEC"}" stroke="{s.r}" stroke-width="1.6"/>')
        return s.t(x+w/2, y+h/2+5, yazi, b=b) if yazi else s
    def zemin(s, x1, x2, y):
        s.line(x1, y, x2, y, w=1.8)
        for i in range(int((x2-x1)//9)): s.line(x1+9*i+6, y, x1+9*i, y+6, w=.8)
        return s
    def yay(s, cx, cy, r, a1, a2, c=None):
        """derece, saat yönünün tersi"""
        p = [(cx+r*math.cos(math.radians(a1+(a2-a1)*i/20)), cy-r*math.sin(math.radians(a1+(a2-a1)*i/20))) for i in range(21)]
        return s.yol(p, c, 1.3)
    def out(s):
        return f'<svg class="sek" width="{s.w}" height="{s.h}" viewBox="0 0 {s.w} {s.h}">{"".join(s.e)}</svg>'

def grafik(w, h, xad, yad, pts=(), xt=(), yt=(), xm=None, ym=None, yn=0, el=False, alan=(), kes=True, cizgiler=None, notlar=(), ek=None, dar=False):
    """pts: kırık çizgi; xt/yt: eksen işaretleri; yn: eksi taraf (pozitif sayı); alan: dolgulu çokgenler"""
    c = C(w, h, el); L, R, T, B = (20, 24, 20, 20) if dar else (36, 52, 20, 20)
    cizgiler = cizgiler or [pts]
    hep = [p for z in cizgiler for p in z]
    xm = xm or max([p[0] for p in hep]+list(xt)); ym = ym or max([p[1] for p in hep]+list(yt))
    X = lambda v: L+v*(w-L-R-6)/xm
    kk = (h-T-B-6)/(ym+yn); Y = lambda v: T+6+(ym-v)*kk
    for a in alan: c.alan([(X(p), Y(q)) for p, q in a])
    if ek: c.line(X(ek[0]), Y(0), X(ek[0]), Y(ek[1]), GRI, .9, '3 3'); c.line(X(0), Y(ek[1]), X(ek[0]), Y(ek[1]), GRI, .9, '3 3')
    if kes:
        for z in cizgiler:
            for p, q in z:
                if q and p: c.line(X(p), Y(0), X(p), Y(q), GRI, .9, '3 3')
                if q in yt and p: c.line(X(0), Y(q), X(p), Y(q), GRI, .9, '3 3')
    c.ok(L, Y(-yn)+(4 if yn else 0), L, 8, w=1.5, t=7); c.ok(L, Y(0), w-R+8, Y(0), w=1.5, t=7)
    c.t(L+6, 14, yad, a='start', b=14); c.t(w-R+12, Y(0)+4, xad, a='start', b=14)
    for v in xt: c.t(X(v)+(5 if yn and v and any(q < 0 and p == v for p, q in hep) else 0), Y(0)+(15 if not (yn and any(q < 0 and p == v for p, q in hep)) else -5), str(v), b=13)
    for v in yt: c.t(L-5, Y(v)+4, str(v).replace('-', '−'), a='end', b=13)
    c.t(L-6, Y(0)+(13 if not yn else 4), '0', a='end', b=13)
    for i, z in enumerate(cizgiler):
        c.yol([(X(p), Y(q)) for p, q in z], KIRMIZI if (el or i == 1 and False) else SIYAH, 2.4)
    for p, q, yz in notlar: c.t(X(p), Y(q), yz, MAVI if el else SIYAH, b=14)
    return c.out()

def izgara(nx, ny, vek, b=20, el=False, bos=False):
    """vek: (x,y,dx,dy,ad,renk?) — kare bölmeli düzlemde vektörler, sol alt köşe (0,0)"""
    c = C(nx*b+4, ny*b+4, el)
    for i in range(nx+1): c.line(2+i*b, 2, 2+i*b, 2+ny*b, '#B9C2D0', .7)
    for j in range(ny+1): c.line(2, 2+j*b, 2+nx*b, 2+j*b, '#B9C2D0', .7)
    P = lambda x, y: (2+x*b, 2+(ny-y)*b)
    for v in vek:
        x, y, dx, dy, ad = v[:5]; r = v[5] if len(v) > 5 else None
        c.ok(*P(x, y), *P(x+dx, y+dy), r, 2.4, 9)
        n = math.hypot(dx, dy); mx, my = P(x+dx/2, y+dy/2); ox, oy = -dy/n*12, -dx/n*12
        if v[6:]: ox, oy = -ox, -oy
        c.t(mx+ox, my+oy+5, ad, r, b=16, k=True)
    return c.out()

# --- sayfa parçaları -------------------------------------------------------
def p(*s): return ''.join(f'<p>{hs(x)}</p>' for x in s)
def adim(*s, bas=1): return '<div class="adimlar">' + ''.join(f'<div class="ad"><i>{i}</i><div>{hs(x)}</div></div>' for i, x in enumerate(s, bas)) + '</div>'
def yan(sol, *sek): return f'<div class="yan"><div class="sol">{sol}</div>' + ''.join(f'<div class="fig">{x}</div>' for x in sek) + '</div>'
def alt(s): return f'<h3>{m(s)}</h3>'
def ornek(soru, *coz): return f'<div class="ornek"><div class="os"><b>ÖRNEK</b> {hs(soru)}</div>' + ''.join(f'<p>{hs(x)}</p>' for x in coz) + '</div>'
def dikkat(s): return f'<p class="dik"><b>!</b> {hs(s)}</p>'
def tablo(bas, *sat, cls=''): return f'<table class="{cls}"><tr>' + ''.join(f'<th>{m(x)}</th>' for x in bas) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{m(x)}</td>' for x in r) + '</tr>' for r in sat) + '</table>'
def formul(*f): return '<div class="for">' + ''.join(f'<span>{m(x)}</span>' for x in f) + '</div>'
def ipucu(s, b='İpucu:'): return f'<div class="ipucu"><b>{b}</b> {hs(s)}</div>'
def konu(ad, kod, anlatim, sorular, cift=False): return dict(ad=ad, kod=kod, an=anlatim, so=sorular, cift=cift)
def soru(metin, *sik, sek='', cev=''): return dict(m=metin, s=sik, f=sek, c=cev)
