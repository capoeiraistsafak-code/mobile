from cizim import *
K = KIRMIZI

def dusme():
    c = C(250, 262, True); xs = 78
    ys = [18, 34, 82, 162]; ys = [18+ (0, 5, 20, 45)[i]*4.7 for i in range(4)]
    c.line(20, 18, 62, 18, w=2.5); c.zemin(20, 190, ys[3]+8)
    for i, y in enumerate(ys):
        c.top(xs, y, 6, K)
        c.t(xs-14, y+5 if i else y+16, f'{i}. s' if i else '', b=14, a='end')
        if i: c.ok(xs, y+6, xs, y+6+0.1, K, 0.1, 0.1)
        c.t(xs+92, y+(5 if i else 8), f'v = {i*10} m/s', K, 14, 'start')
    for i, (a, b) in enumerate(zip(ys, ys[1:])):
        c.line(xs+14, a+2, xs+14, b-2, w=1.4); c.line(xs+10, a+2, xs+18, a+2, w=1.4); c.line(xs+10, b-2, xs+18, b-2, w=1.4)
        c.t(xs+22, (a+b)/2+5, ('h = 5 m', '3h = 15 m', '5h = 25 m')[i], b=15, a='start')
    return c.out()

def yatay(el=True, w=300, h=190):
    c = C(w, h, el); x0, y0 = 52, 26; dx = 70; k = 3.0
    c.line(8, y0, x0, y0, w=2.4); c.line(x0, y0, x0, y0+45*k, w=2); c.zemin(x0, w-10, y0+45*k+2)
    pt = [(x0+dx*3*i/40, y0+45*k*(i/40)**2) for i in range(41)]
    c.yol(pt, K, 2, d='5 4')
    c.ok(x0, y0-6, x0+46, y0-6, w=2.4); c.t(x0+50, y0-3, 'v_0', a='start')
    for i in (1, 2, 3):
        X, Y = x0+dx*i, y0+5*i*i*k; c.top(X, Y-(3 if i == 3 else 0), 5, K)
        if i < 3: c.line(X, y0, X, Y, GRI, 1, '3 3')
        c.t(X-dx/2, y0+45*k+20, 'x', b=15)
        c.ok(X-(0 if i<3 else 4), Y-(3 if i == 3 else 0), X+30, Y-(3 if i==3 else 0), w=1.6, t=6)
        if i < 3: c.ok(X, Y, X, Y+14*i, w=1.6, t=6)
    c.t(x0-6, y0+5*k/2+8, 'h', a='end'); c.t(x0-6, y0+13*k, '3h', a='end'); c.t(x0-6, y0+33*k, '5h', a='end')
    for q in (5, 20): c.line(x0-5, y0+q*k, x0, y0+q*k, w=1.5)
    return c.out()

def egik():
    w, h = 660, 205; c = C(w, h, True); x0, yb = 40, 168; X = 520; H = 125
    c.zemin(10, w-20, yb); f = lambda u: (x0+X*u, yb-4*H*u*(1-u))
    c.yol([f(i/50) for i in range(51)], K, 2, d='6 4')
    c.ok(x0, yb, x0+58, yb-55, w=2.6); c.t(x0+66, yb-52, 'v_0', a='start')
    c.ok(x0, yb, x0+58, yb, w=1.8, t=7); c.t(x0+78, yb-5, 'v_(0x)'); c.ok(x0, yb, x0, yb-55, w=1.8, t=7); c.t(x0-4, yb-60, 'v_(0y)')
    c.yay(x0, yb, 24, 0, 43); c.t(x0+34, yb-9, 'θ', b=14)
    tx, ty = f(.5); c.top(tx, ty, 6, K); c.ok(tx, ty, tx+58, ty, w=2.4); c.t(tx+64, ty+5, 'hız = v_(0x)  (düşey hız = 0)', a='start')
    c.ok(tx, ty+6, tx, ty+34, K, 2); c.t(tx+8, ty+42, 'ivme = g (her an aşağı)', K, 14, 'start')
    c.line(tx, ty+40, tx, yb, GRI, 1.2, '3 3'); c.t(tx-8, yb-40, 'h_(maks)', a='end')
    ex, ey = f(1); c.ok(ex-2, ey-6, ex+38, ey-6+0, w=1.6, t=6); c.t(ex+42, ey-6, 'v_(0x)', a='start', b=14)
    c.line(x0, yb+18, x0+X, yb+18, w=1.2); c.t(x0+X/2, yb+34, 'menzil:  x = v_(0x) · t_(uçuş)')
    c.t(130, 66, 'çıkış', b=15); c.t(505, 90, 'iniş', b=15)
    return c.out()

def newton_kutu():
    c = C(230, 150, True); c.zemin(10, 220, 104); c.kutu(82, 60, 62, 44, 'm')
    c.ok(113, 60, 113, 14, K); c.t(120, 24, 'N (yüzeyin tepkisi)', K, 14, 'start')
    c.ok(113, 104, 113, 146, K); c.t(120, 142, 'G = m·g', K, 14, 'start')
    c.ok(144, 82, 204, 82, K); c.t(196, 74, 'F', K); c.ok(82, 96, 36, 96, K); c.t(40, 88, 'f_s', K)
    return c.out()

def iki_kutu(a, b, F, el=False):
    c = C(230, 82, el); c.zemin(10, 220, 66); c.kutu(76, 22, 56, 44, a); c.kutu(132, 32, 42, 34, b)
    c.ok(18, 46, 74, 46); c.t(42, 38, F); c.t(104, 16, 'K', k=True); c.t(153, 26, 'L', k=True); return c.out()

def makara():
    c = C(130, 150); c.line(20, 8, 110, 8, w=3); c.line(65, 8, 65, 30); c.cember(65, 34, 18)
    c.line(47, 34, 47, 92); c.line(83, 34, 83, 76); c.kutu(28, 92, 38, 36, '3 kg'); c.kutu(68, 76, 32, 30, '2 kg', b=14)
    return c.out()

def surt_graf(el, a, b, ek=()):
    return grafik(250, 160, 'F (N)' if not el else 'F', 'sürtünme (N)' if not el else 'sürtünme kuvveti', [(0, 0), (a, a), (a, b), (a*2.1, b)], *( ((a,), (b, a)) if not el else ((), ()) ), el=el,
        notlar=ek, xm=a*2.1, ym=a*1.25)

def yuzeyler():
    c = C(310, 96); c.zemin(4, 306, 66)
    c.kutu(12, 42, 72, 24, 'm'); c.kutu(128, 14, 26, 52, 'm'); c.kutu(206, 42, 72, 24, 'm'); c.kutu(220, 18, 44, 24, 'm')
    for x, y, i in ((84, 54, 'I'), (154, 40, 'II'), (278, 54, 'III')): c.ok(x, y, x+24, y, t=7)
    c.t(48, 91, 'I', k=True); c.t(141, 91, 'II', k=True); c.t(242, 91, 'III', k=True); return c.out()

def limit():
    c = C(385, 175, True)
    for i, (x, r, a) in enumerate(((55, 0, 'a = g'), (185, 24, 'a azalıyor'), (320, 44, 'a = 0'))):
        c.top(x, 74, 13, K, '#F7D9DA'); c.ok(x, 88, x, 132, w=2.4); c.t(x+7, 126, 'G', a='start')
        if r: c.ok(x, 60, x, 60-r, w=2.4); c.t(x+7, 66-r, 'direnç', a='start', b=14)
        c.t(x, 152, a, K); c.t(x, 170, ('ilk an', 'hızlanıyor', 'LİMİT HIZ')[i], b=14)
        if i < 2: c.ok(x+44, 90, x+76, 90, GRI, 1.6)
    return c.out()

def limit_graf(el):
    f = lambda t: 50*(1-math.exp(-t/1.5))
    pts = [(i/8, f(i/8)) for i in range(57)]
    return grafik(270, 165, 'zaman', 'hız', pts, (), (), el=el, kes=False, xm=7, ym=60, notlar=[(1.7, 12, 'I'), (5.6, 30, 'II')] if not el else [(5, 53, 'limit hız'), (2.9, 14, 'eğim = ivme azalır')])

def cember_sek(el=True, bos=False):
    c = C(210, 200, el); cx, cy, r = 100, 108, 66; c.cember(cx, cy, r, d='5 4'); c.top(cx, cy, 3)
    c.t(cx-4, cy+18, 'O')
    if not bos:
        for a in (50, 200):
            X, Y = cx+r*math.cos(math.radians(a)), cy-r*math.sin(math.radians(a)); tx, ty = -math.sin(math.radians(a)), -math.cos(math.radians(a))
            c.top(X, Y, 7, K); c.ok(X, Y, X+48*tx, Y+48*ty, w=2.6); c.t(X+(48*tx)+(-2 if a==50 else 12), Y+48*ty+(-6 if a==50 else 10), 'v')
            c.ok(X, Y, X+(cx-X)*.62, Y+(cy-Y)*.62, K, 2.4)
        c.t(cx+30, cy-6, 'a, F', K, a='start', b=15)
        c.t(cx+r+4, cy+58, 'v: teğet', a='middle', b=14)
    else:
        c.line(cx, cy, cx+r, cy); c.t(cx+r/2, cy-6, 'ip'); c.top(cx+r, cy, 7); c.t(cx+r+18, cy+5, 'K', k=True)
        c.yay(cx, cy, r+16, 30, 75); X, Y = cx+(r+16)*math.cos(math.radians(75)), cy-(r+16)*math.sin(math.radians(75)); c.ok(X+4, Y-1, X-6, Y+1, t=9)
        c.t(cx+48, cy-r-20, 'dönme yönü', a='start', b=14)
    return c.out()

def disk():
    c = C(170, 150); c.cember(75, 75, 62); c.top(75, 75, 3); c.line(75, 75, 137, 75, GRI, 1, '3 3')
    c.top(106, 75, 5); c.top(137, 75, 5); c.t(106, 66, 'K', k=True); c.t(151, 72, 'L', k=True); c.t(68, 92, 'O'); c.t(92, 92, '2 m', b=14); c.t(121, 92, '2 m', b=14)
    return c.out()

def yukler(l, w=280, el=False, uz=()):
    """l: (x, işaret, ad)"""
    c = C(w, 74, el); c.line(l[0][0], 30, l[-1][0], 30, GRI, 1, '4 3')
    for x, i, ad in l: c.top(x, 30, 12, None, '#fff'); c.t(x, 36, i, b=20, k=True); c.t(x, 12, ad, b=15)
    for a, b, y in uz: c.line(a, 52, b, 52, w=1); c.line(a, 48, a, 56, w=1); c.line(b, 48, b, 56, w=1); c.t((a+b)/2, 69, y, b=14)
    return c.out()

def coulomb():
    c = C(330, 118, True)
    for y, s1, s2, iy, ad in ((32, '+', '+', -1, 'aynı işaret: İTER'), (88, '+', '−', 1, 'zıt işaret: ÇEKER')):
        for x, s, yon in ((70, s1, iy), (170, s2, -iy)):
            c.ok(x+12*yon, y, x+46*yon, y, K); c.top(x, y, 12, None, '#fff'); c.t(x, y+6, s, b=20)
        c.t(222, y+5, ad, b=15, a='start')
        c.t(70+(-34 if iy < 0 else 34), y-9, 'F', K, 14); c.t(170+(34 if iy < 0 else -34), y-9, 'F', K, 14)
    return c.out()

def alan_cizgi(el, isaret=True):
    c = C(250, 104, el)
    for cx, s, yon in ((60, '+' if isaret else 'K', 1), (188, '−' if isaret else 'L', -1)):
        for a in range(0, 360, 45):
            q = math.radians(a); A = (cx+14*math.cos(q), 52+14*math.sin(q)); B = (cx+46*math.cos(q), 52+46*math.sin(q))
            c.ok(*(A+B if yon > 0 else B+A), K if el else None, 1.6, 7)
        c.top(cx, 52, 12, None, '#fff'); c.t(cx, 58, s, b=20 if isaret else 16, k=True)
    return c.out()

def aci3():
    c = C(230, 128); c.zemin(8, 222, 108); o = (24, 108)
    for a, n in ((30, '30°'), (45, '45°'), (60, '60°')):
        q = math.radians(a); R = 175; r = R*math.sin(2*q); pt = [(o[0]+r*u, 108-math.tan(q)*r*u*(1-u)) for u in [i/40 for i in range(41)]]
        c.yol(pt, w=1.6, d={30: None, 45: '6 3', 60: '2 3'}[a]); i = {30: 12, 45: 18, 60: 20}[a]; c.t(pt[20][0], pt[20][1]-4, n, b=14)
    return c.out()

KONULAR = [
konu('Düşey eksen: Serbest düşme', 'FİZ.11.1.1 · FİZ.11.1.2',
  yan(p('Bırakılan cismin **ilk hızı sıfırdır**. İvmesi her an g = 10 m/s², aşağı yönlüdür. **Kütleye bağlı değildir.**',
        'Hız her saniye 10 m/s artar:  v = g·t')
      + alt('1. yol: Formül') + p('Yükseklik:  h = {1|2}·g·t^2     Süre bilinmiyorsa:  v^2 = 2·g·h')
      + alt('2. yol: h, 3h, 5h kuralı (formülsüz!)')
      + p('Her saniye bir öncekinden **10 m fazla** yol alır:', '5 m → 15 m → 25 m → 35 m   (h, 3h, 5h, 7h)',
          'Toplam yol:  2 s → 20 m,     3 s → 45 m,     4 s → 80 m'), dusme())
  + '<div class="ipucu">' + p('g = 10 m/s² demek, cismin hızı **her saniye 10 m/s artıyor** demek. Her saniye 10 m/s daha hızlı olunca, 1 saniyede **10 m daha fazla** yol alır:')
  + tablo(['Saniye', 'Hız (başta → sonda)', 'Ortalama hız', 'O saniyedeki yol'], ['1.', '0 → 10 m/s', '5 m/s', '**5 m**'], ['2.', '10 → 20 m/s', '15 m/s', '**15 m**'], ['3.', '20 → 30 m/s', '25 m/s', '**25 m**'], ['4.', '30 → 40 m/s', '35 m/s', '**35 m**']) + '</div>'
  + ipucu('Her sayı **1 saniyedir**.     20 m = 5 + 15  →  **2 tane sayı** var  →  **t = 2 s**     (Metreleri değil, sayıların **adedini** say.)')
  + ornek('45 m yükseklikten bırakılan taş kaç saniyede, hangi hızla yere çarpar?',
      '1. yol:  45 = {1|2}·10·t^2  →  t^2 = 9  →  ==t = 3 s==          2. yol:  5 + 15 + 25 = 45 m  →  3 tane sayı var  →  ==t = 3 s==',
      'Çarpma hızı:  v = g·t = 10·3 = ==30 m/s==')
  + dikkat('Soruda “3 saniyede” derse toplam yol 45 m, “3. saniyede” derse yalnız o saniyenin yolu 25 m sorulur.'),
  [soru('Bir taş 80 m yükseklikteki kuleden serbest bırakılıyor. (g = 10 m/s², hava direnci önemsiz)', 'h, 3h, 5h kuralını kullanarak taşın kaç saniyede yere düştüğünü bulunuz.', 'Taş yere kaç m/s hızla çarpar?', 'Taş son saniyede kaç metre yol alır?',
     cev='a) 5 + 15 + 25 + 35 = 80 m → t = 4 s.  b) v = 10·4 = 40 m/s.  c) 7h = 35 m.'),
   soru('1 kg ve 4 kg kütleli iki top aynı yükseklikten aynı anda serbest bırakılıyor. Bir öğrenci “Ağır olan top önce düşer.” diyor. (Hava direnci önemsiz, g = 10 m/s²)', 'Öğrencinin düşüncesi doğru mudur? Gerekçesiyle açıklayınız.', 'Her iki topun ivmesini yazınız.', 'Toplar 2 s sonra kaç m/s hıza ulaşır?',
     cev='a) Yanlış; hava direnci yoksa ivme kütleye bağlı değildir, birlikte düşerler.  b) İkisi de 10 m/s², aşağı.  c) İkisi de 20 m/s.'),
   soru('Serbest düşen bir topun aldığı toplam yol ölçülüyor:' , 'Topun 1., 2. ve 3. saniyelerde aldığı yolları ayrı ayrı bulunuz.', 'Bu yollar arasında nasıl bir oran vardır?', 'Bu orandan yararlanarak 4 saniyedeki toplam yolu bulunuz.',
     sek=tablo(['Zaman (s)', '0', '1', '2', '3'], ['Toplam yol (m)', '0', '5', '20', '45'], cls='bt'),
     cev='a) 5 m, 15 m, 25 m.  b) 1 : 3 : 5 (h, 3h, 5h).  c) 4. saniyede 7h = 35 m; toplam 45 + 35 = 80 m.'),
   soru('Serbest bırakılan bir cismin hız-zaman grafiği şekildeki gibidir.', 'Grafiğin eğimi hangi niceliği verir? Değerini hesaplayınız.', 'Cismin 2 s’de aldığı yolu grafikten bulunuz.', 'Deney çekim ivmesinin daha küçük olduğu Ay’da yapılırsa eğim nasıl değişir?',
     sek=grafik(210, 140, 't (s)', 'v (m/s)', [(0, 0), (2, 20)], (2,), (20,), xm=2.4),
     cev='a) İvme; 20/2 = 10 m/s².  b) Alan = 2·20/2 = 20 m.  c) Eğim (ivme) küçülür.')], True),

konu('Yatay atış', 'FİZ.11.1.3',
  yan(p('**İki ekseni ayrı ayrı düşün:**') +
      adim('**y ekseni** (düşey): Serbest düşme gibidir. Yükseklikten **süreyi bul**:  h = {1|2}·g·t^2  ya da  h, 3h, 5h kuralı.',
           '**x ekseni** (yatay): Hız değişmez. Bulduğun süreyi buraya yaz:  **x = v_0·t**',
           'Çarpma hızı:  v_x = v_0,  v_y = g·t     →  v = √(v_x^2 + v_y^2)'), yatay())
  + ipucu('**Süre y ekseninden, uzaklık x ekseninden** bulunur.')
  + ornek('45 m yükseklikten yatay 40 m/s hızla atılan top yere ne zaman, kaç m ileride ve hangi hızla çarpar?',
      'y ekseni:  5 + 15 + 25 = 45 m  →  ==t = 3 s==          x ekseni:  x = v_0·t = 40·3 = ==120 m==',
      'Hız:  v_x = 40 m/s,  v_y = 10·3 = 30 m/s  →  v = √(40^2 + 30^2) = ==50 m/s==')
  + dikkat('Yatay hızı artırmak düşme süresini değiştirmez; cisim yalnızca daha uzağa düşer.'),
  [soru('20 m yükseklikteki bir balkondan yatay 15 m/s hızla bir top atılıyor. (g = 10 m/s²)', 'Top kaç saniyede yere düşer?', 'Yatayda kaç metre uzağa düşer?', 'Yere çarpma hızı kaç m/s’dir?',
     cev='a) 5 + 15 = 20 m → 2 s.  b) 15·2 = 30 m.  c) v_x = 15, v_y = 20 → v = 25 m/s.'),
   soru('80 m yükseklikten K topu serbest bırakılırken aynı anda L topu yatay 10 m/s hızla atılıyor. (Hava direnci önemsiz, g = 10 m/s²)', 'Hangi top yere önce ulaşır? Nedenini açıklayınız.', 'L topu yatayda kaç metre yol alır?', 'L’nin yatay hızı 2 katına çıkarılırsa süre ve yatay uzaklık nasıl değişir?',
     cev='a) Aynı anda düşerler; düşey hareketleri aynıdır.  b) t = 4 s, x = 10·4 = 40 m.  c) Süre değişmez (4 s), uzaklık 2 katına çıkar (80 m).'),
   soru('125 m yükseklikte yatay ve sabit 50 m/s hızla uçan bir yardım uçağı, hedefe paket bırakıyor. (Hava direnci önemsiz, g = 10 m/s²)', 'Paket kaç saniyede yere ulaşır?', 'Paket hedeften kaç metre önce bırakılmalıdır?', 'Paket yere düştüğü anda uçak paketin neresindedir? Açıklayınız.',
     cev='a) 5 + 15 + 25 + 35 + 45 = 125 m → 5 s.  b) 50·5 = 250 m.  c) Tam üstünde; yatay hızları aynıdır.'),
   soru('Yatay 12 m/s hızla atılan bir top, atıldığı noktanın 36 m ilerisinde yere düşüyor. (g = 10 m/s²)', 'Topun havada kalma süresini bulunuz.', 'Top hangi yükseklikten atılmıştır?', 'Yere çarptığı anda düşey hızı kaç m/s’dir?',
     cev='a) t = 36/12 = 3 s.  b) 5 + 15 + 25 = 45 m.  c) v_y = 10·3 = 30 m/s.')]),

konu('Eğik atış ve maksimum yükseklik', 'FİZ.11.1.3',
  egik() + adim('**Hızı bileşenlerine ayır:**  v_(0x) = v_0·cosθ  (yatay)        v_(0y) = v_0·sinθ  (düşey)',
       '**y ekseninden süreyi bul.** Tepede düşey hız sıfırdır:  t_(çıkış) = {v_(0y)|g}      Çıkış ve iniş süresi eşittir:  t_(uçuş) = 2·t_(çıkış)',
       '**Maksimum yüksekliği bul:**  h_(maks) = {v_(0y)^2|2·g}     ya da çıkış süresi kadar h, 3h, 5h topla.',
       '**x eksenine geç.** Yatay hız değişmez. Uçuş süresini yaz:  x_(menzil) = v_(0x)·t_(uçuş)')
  + tablo(['Açı', '30°', '37°', '45°', '53°', '60°'], ['sin', '0,5', '0,6', '0,7', '0,8', '0,87'], ['cos', '0,87', '0,8', '0,7', '0,6', '0,5'], cls='dar')
  + ipucu('Maksimum yükseklikte **tepeden düşüyormuş gibi** düşün.     Toplamı 90° olan açıların menzili eşittir.')
  + ornek('Bir top yatayla 37° açı yapacak şekilde 50 m/s hızla atılıyor. Uçuş süresi, maksimum yükseklik ve menzil nedir?',
      'Bileşenler:  v_(0x) = 50·0,8 = 40 m/s          v_(0y) = 50·0,6 = 30 m/s',
      'y ekseni:  t_(çıkış) = {30|10} = 3 s   →   ==t_(uçuş) = 6 s==',
      'Maksimum yükseklik, 1. yol:  h_(maks) = {30^2|2·10} = {900|20} = ==45 m==        2. yol:  5 + 15 + 25 = ==45 m==',
      'x ekseni:  x = 40·6 = ==240 m==')
  + dikkat('Tepede yalnız düşey hız sıfırdır. Yatay hız ve ivme (10 m/s²) devam eder.'),
  [soru('Bir top yatayla 53° açı yapacak şekilde 50 m/s hızla atılıyor. (sin53° = 0,8; cos53° = 0,6; g = 10 m/s²)', 'Topun ilk hızının yatay ve düşey bileşenlerini bulunuz.', 'Topun çıkabileceği maksimum yükseklik kaç metredir?', 'Topun menzilini bulunuz.',
     cev='a) v_(0x) = 30 m/s, v_(0y) = 40 m/s.  b) 40²/20 = 80 m (5 + 15 + 25 + 35).  c) t_(uçuş) = 8 s, x = 30·8 = 240 m.'),
   soru('Bir futbolcu topa yatayla 53° açıyla 25 m/s hız kazandırıyor. (sin53° = 0,8; cos53° = 0,6; g = 10 m/s²)', 'Top kaç saniye havada kalır?', 'Top en çok kaç metre yükselir?', 'Tepe noktasında topun hızı ve ivmesi ne kadardır? Yönlerini de yazınız.',
     cev='a) v_(0y) = 20 m/s → 2·2 = 4 s.  b) 20²/20 = 20 m.  c) Hız 15 m/s, yatay; ivme 10 m/s², düşey aşağı.'),
   soru('Eğik atılan bir cisim en fazla 45 m yükseliyor. Cismin yatay hızı 20 m/s’dir. (g = 10 m/s²)', 'Cisim atıldıktan kaç saniye sonra tepe noktasına çıkar?', 'Cismin ilk düşey hızı kaç m/s’dir?', 'Cismin menzili kaç metredir?',
     cev='a) 5 + 15 + 25 = 45 m → 3 s.  b) 10·3 = 30 m/s.  c) t_(uçuş) = 6 s, x = 20·6 = 120 m.'),
   soru('Üç top aynı noktadan, aynı süratle 30°, 45° ve 60° açılarla atılıyor.', 'Hangi top en uzağa düşer?', 'Hangi top havada en uzun süre kalır? Nedenini düşey hızla açıklayınız.', '30° ve 60° ile atılan topların menzillerini karşılaştırınız.', sek=aci3(),
     cev='a) 45°.  b) 60°; düşey hızı (v·sinθ) en büyük olandır.  c) Eşittir (açıların toplamı 90°).')], True),

konu('Newton’ın hareket yasaları ve serbest cisim diyagramı', 'FİZ.11.1.4 · FİZ.11.1.5',
  yan(p('**1. yasa (eylemsizlik):** Net kuvvet sıfırsa cisim durur ya da sabit hızla gider.',
        '**2. yasa (temel yasa):** Net kuvvet varsa cisim ivmelenir:  a = {F_(net)|m}',
        '**3. yasa (etki-tepki):** İki cisim birbirine eşit büyüklükte, zıt yönlü kuvvet uygular.')
      + alt('Serbest cisim diyagramı nasıl çizilir?')
      + adim('Ağırlığı aşağı çiz:  G = m·g', 'Tepki kuvvetini (N) yüzeye dik çiz.', 'Çekme, ip ve sürtünme kuvvetlerini ekle.'), newton_kutu())
  + p('**Asansör:** yukarı ivmelenirse N = m·(g + a),   aşağı ivmelenirse N = m·(g − a),   sabit hızda N = m·g')
  + ipucu('Cismi **kim itiyor, kim çekiyor**? Her biri için bir ok çiz.', 'Kendine sor:')
  + ornek('Sürtünmesiz düzlemde yan yana duran 2 kg ve 3 kg’lık kutular 20 N ile itiliyor. İvme ve kutular arasındaki kuvvet nedir?',
      'Önce hepsine birlikte bak:  a = {20|2 + 3} = ==4 m/s²==      Sonra yalnız 3 kg’lık kutuya bak:  F = m·a = 3·4 = ==12 N=='),
  [soru('Sürtünmesiz yatay düzlemde duran 5 kg’lık kutuya sağa 30 N, sola 10 N yatay kuvvet uygulanıyor. (g = 10 m/s²)', 'Kutunun serbest cisim diyagramını çiziniz.', 'Kutunun ivmesi kaç m/s²’dir?', 'Kutunun 3 s sonraki hızı kaç m/s olur?',
     cev='a) G = 50 N aşağı, N = 50 N yukarı, 30 N sağa, 10 N sola.  b) 20/5 = 4 m/s², sağa.  c) 4·3 = 12 m/s.'),
   soru('50 kg’lık bir öğrenci asansörde baskülün üzerindedir. Baskül aşağıdaki durumlarda kaç N gösterir? (g = 10 m/s²)', 'Asansör yukarı yönde 2 m/s² ivmeyle hızlanırken', 'Asansör sabit hızla çıkarken', 'Asansör aşağı yönde 2 m/s² ivmeyle hızlanırken',
     cev='a) 50·(10 + 2) = 600 N.  b) 500 N.  c) 50·(10 − 2) = 400 N.'),
   soru('Sürtünmesiz düzlemde K (4 kg) ve L (2 kg) kutuları 18 N’luk kuvvetle itiliyor.', 'Kutuların ortak ivmesini bulunuz.', 'K’nin L’ye uyguladığı kuvvet kaç N’dur?', 'L’nin K’ye uyguladığı kuvvetin büyüklüğünü ve yönünü, dayandığı yasayı belirterek yazınız.', sek=iki_kutu('4 kg', '2 kg', '18 N'),
     cev='a) 18/6 = 3 m/s².  b) 2·3 = 6 N, sağa.  c) 6 N, sola; 3. yasa (etki-tepki).'),
   soru('Sürtünmesi önemsiz makaraya asılı 3 kg ve 2 kg’lık cisimler serbest bırakılıyor. (g = 10 m/s²)', 'Sistem hangi yönde hareket eder?', 'Sistemin ivmesini bulunuz.', 'İpteki gerilme kuvveti kaç N’dur?', sek=makara(),
     cev='a) 3 kg’lık cisim aşağı iner.  b) (30 − 20)/5 = 2 m/s².  c) T = 2·(10 + 2) = 24 N.')], True),

konu('Sürtünme kuvveti', 'FİZ.11.1.6 · FİZ.11.1.7',
  yan(p('**Statik sürtünme:** Cisim dururken vardır, uygulanan kuvvete eşittir. En büyük değeri:  f_(s,maks) = k_s·N',
        '**Kinetik sürtünme:** Cisim kayarken vardır, değeri sabittir:  f_k = k_k·N',
        '**Bağlıdır:** yüzeyin cinsine ve tepki kuvvetine (N).     **Bağlı değildir:** temas alanına.')
      + adim('Tepki kuvvetini bul. Yatay yüzeyde N = m·g', 'Uygulanan kuvveti f_(s,maks) ile karşılaştır. Küçükse cisim durur.', 'Büyükse kayar:  a = {F − f_k|m}'),
      surt_graf(True, 20, 14, [(10, 22.3, 'duruyor'), (31, 17, 'kayıyor')]))
  + ipucu('Cisim **kayıyor mu**? Önce buna karar ver, sonra formülü seç.', 'Kendine sor:')
  + ornek('5 kg’lık durgun kutuya yatay 25 N uygulanıyor. k_s = 0,4 ve k_k = 0,3 ise kutunun ivmesi nedir? (g = 10 m/s²)',
      'N = 5·10 = 50 N          f_(s,maks) = 0,4·50 = 20 N.   25 N, 20 N’dan büyüktür → kutu kayar.',
      'f_k = 0,3·50 = 15 N          a = {25 − 15|5} = ==2 m/s²=='),
  [soru('4 kg’lık durgun bir kutu ile yatay zemin arasında kₛ = 0,5 ve kₖ = 0,25’tir. (g = 10 m/s²)'.replace('kₛ', 'k_s').replace('kₖ', 'k_k'), 'Yatay 12 N uygulanırsa sürtünme kuvveti kaç N olur?', 'Kutuyu harekete geçirmek için kuvvet hangi değeri aşmalıdır?', 'Yatay 30 N uygulanırsa kutunun ivmesi kaç m/s² olur?',
     cev='a) Kutu durur, sürtünme 12 N.  b) 0,5·40 = 20 N.  c) f_k = 10 N; a = (30 − 10)/4 = 5 m/s².'),
   soru('5 kg’lık bir kutuya uygulanan yatay kuvvet artırılıyor ve sürtünme kuvveti ölçülüyor. (g = 10 m/s²)', 'Statik ve kinetik sürtünme katsayılarını bulunuz.', 'F = 10 N iken kutu hareket eder mi? Sürtünme kaç N’dur?', 'F = 25 N iken kutunun ivmesi kaç m/s²’dir?', sek=surt_graf(False, 15, 10),
     cev='a) k_s = 15/50 = 0,3; k_k = 10/50 = 0,2.  b) Hareket etmez, 10 N.  c) (25 − 10)/5 = 3 m/s².'),
   soru('Özdeş 2 kg’lık kutular aynı zeminde şekildeki gibi kaydırılıyor. Kinetik sürtünme katsayısı 0,3’tür. (g = 10 m/s²)', 'Her durumdaki sürtünme kuvvetini hesaplayınız.', 'I ve II’yi karşılaştırınız. Temas alanı için hangi sonuca ulaşırsınız?', 'I ve III’ten hangi sonuca ulaşırsınız?', sek=yuzeyler(),
     cev='a) I: 6 N, II: 6 N, III: 12 N.  b) Eşittir; sürtünme temas alanına bağlı değildir.  c) Tepki kuvveti 2 katına çıkınca sürtünme de 2 katına çıkar.'),
   soru('2 kg’lık bir blok yatay zeminde 10 m/s hızla fırlatılıyor. Blok ile zemin arasındaki kinetik sürtünme katsayısı 0,5’tir. (g = 10 m/s²)', 'Bloğa etki eden sürtünme kuvvetini bulunuz.', 'Bloğun ivmesinin büyüklüğü ve yönü nedir?', 'Blok kaç saniyede ve kaç metre sonra durur?',
     cev='a) 0,5·20 = 10 N.  b) 10/2 = 5 m/s², harekete zıt yönde.  c) t = 10/5 = 2 s; x = 10·2/2 = 10 m.')], True),

konu('Limit hız', 'FİZ.11.1.8',
  yan(p('Cisim hızlandıkça **hava direnci** büyür, ivme küçülür.',
        'Hava direnci ağırlığa (G) **eşit olunca** cisim sabit hızla düşer. Bu hıza **limit hız** denir.',
        'Düşerken ivme:  a = {G − direnç|m}             Limit hızda:  direnç = G  ve  a = 0'), limit_graf(True))
  + yan(alt('Limit hız neye bağlı?') + p('Ağırlık artarsa → limit hız **artar**.', 'Kesit alanı artarsa → limit hız **azalır**.'), limit())
  + ipucu('“Limit hız” yazısını görünce **direnç = ağırlık** yaz.')
  + ornek('80 kg’lık paraşütçüye bir anda 200 N hava direnci etki ediyor. İvmesi nedir? Limit hızda direnç kaç N olur? (g = 10 m/s²)',
      'G = 80·10 = 800 N          a = {800 − 200|80} = ==7,5 m/s²==          Limit hızda direnç = G = ==800 N=='),
  [soru('60 kg’lık bir sporcu uçaktan atlıyor. (g = 10 m/s²)', 'Hava direnci 240 N iken sporcunun ivmesi kaç m/s²’dir?', 'Limit hıza ulaştığında hava direnci kaç N olur?', 'Limit hızla düşen sporcunun ivmesi neden sıfırdır?',
     cev='a) (600 − 240)/60 = 6 m/s².  b) 600 N.  c) Direnç ile ağırlık eşit ve zıt yönlüdür; net kuvvet sıfırdır.'),
   soru('Yüksekten bırakılan bir cismin hız-zaman grafiği şekildeki gibidir.', 'I. bölgede cismin ivmesi nasıl değişir? Grafiğin eğimiyle açıklayınız.', 'II. bölgede cisme etki eden net kuvvet için ne söylenir?', 'II. bölgedeki hıza ne ad verilir?', sek=limit_graf(False),
     cev='a) Azalır; eğim giderek küçülür.  b) Sıfırdır.  c) Limit hız.'),
   soru('Bir öğrenci iç içe geçirdiği kâğıt kek kalıplarını bırakıp limit hızlarını ölçüyor:', 'Bağımsız ve bağımlı değişkeni yazınız.', 'Deneyden hangi sonuç çıkarılır?', 'Aynı kütlede daha geniş bir kalıp kullanılırsa limit hız nasıl değişir?', sek=tablo(['Kalıp sayısı', '1', '2', '4'], ['Limit hız (m/s)', '1,0', '1,4', '2,0'], cls='bt'),
     cev='a) Bağımsız: kalıp sayısı (kütle); bağımlı: limit hız.  b) Kesit alanı aynıyken kütle artınca limit hız artar.  c) Azalır; kesit alanı büyür.'),
   soru('Bir paraşütçü limit hızla düşerken paraşütünü açıyor.', 'Paraşüt açıldığı anda hava direnci ile ağırlığı karşılaştırınız.', 'Paraşütçünün hızı bundan sonra nasıl değişir?', 'Yeni limit hız öncekinden neden küçüktür?',
     cev='a) Kesit alanı arttığı için direnç ağırlıktan büyük olur.  b) Yavaşlar, sonra yeni ve küçük limit hızla sabit iner.  c) Geniş yüzeyde aynı direnç (= ağırlık) daha küçük hızda oluşur.')], True),

konu('Düzgün çembersel hareket', 'FİZ.11.1.9 · FİZ.11.1.10',
  yan(p('Sürat sabittir ama hızın **yönü sürekli değişir**. Bu yüzden ivme vardır.',
        'Hız (v) → her an yörüngeye **teğettir**.', 'İvme (a) ve merkezcil kuvvet (F) → her an **merkeze** doğrudur.',
        'İp koparsa cisim **teğet** doğrultuda gider.')
      + p('**Merkezcil kuvveti sağlayan:** ipte ip gerilmesi, virajda sürtünme.'), cember_sek())
  + alt('Adım adım nasıl çözeriz?')
  + adim('**Önce periyodu bul** (bir turun süresi):  T = {toplam süre|tur sayısı}          Frekans (1 saniyedeki tur):  f = {1|T}',
         '**Açısal hızı bul:**  ω = {2·π|T}     (birimi rad/s)',
         '**Çizgisel hızı bul:**  v = {2·π·r|T}     ya da     v = ω·r',
         '**Merkezcil ivmeyi bul:**  a = {v^2|r}     ya da     a = ω^2·r',
         '**Merkezcil kuvveti bul:**  F = m·a = {m·v^2|r}')
  + ipucu('Önce **periyodu** bul, gerisi sırayla gelir.     Hız teğete, kuvvet **merkeze**.')
  + ornek('İpe bağlı 2 kg’lık taş, 3 m yarıçaplı çemberde 10 saniyede 5 tur atıyor. Hızı, ivmesi ve merkezcil kuvveti nedir? (π = 3)',
      'Periyot:  T = {10|5} = 2 s               Açısal hız:  ω = {2·3|2} = 3 rad/s',
      'Çizgisel hız:  v = ω·r = 3·3 = ==9 m/s==          İvme:  a = {9^2|3} = ==27 m/s²==          Kuvvet:  F = 2·27 = ==54 N==')
  + dikkat('Aynı diskte periyot ve açısal hız aynıdır. Merkezden uzak olanın çizgisel hızı daha büyüktür.')
  + p('Hız 2 katına çıkarsa merkezcil kuvvet **4 katına** çıkar.'),
  [soru('2 kg’lık bir cisim 4 m yarıçaplı yatay çemberde sabit süratle 20 saniyede 5 tur atıyor. (π = 3)', 'Cismin periyodunu ve frekansını bulunuz.', 'Cismin çizgisel hızı kaç m/s’dir?', 'Cisme etki eden merkezcil kuvvet kaç N’dur?',
     cev='a) T = 4 s, f = 0,25 Hz.  b) v = 2·3·4/4 = 6 m/s.  c) a = 36/4 = 9 m/s²; F = 18 N.'),
   soru('İpe bağlı bir taş yatay düzlemde sabit süratle döndürülüyor (üstten görünüş).', 'K noktasında taşın hız, ivme ve merkezcil kuvvet vektörlerini şekilde çiziniz.', 'Sürat sabit olduğu hâlde taşın neden ivmesi vardır?', 'İp K noktasında koparsa taş hangi yönde gider?', sek=cember_sek(False, True),
     cev='a) Hız: teğet, sayfada yukarı; ivme ve kuvvet: merkeze (sola).  b) Hız vektörünün yönü sürekli değişir.  c) Teğet doğrultuda, yukarı.'),
   soru('Bir atlıkarınca 6 saniyede bir tur dönüyor. K çocuğu merkezden 2 m, L çocuğu 4 m uzaktadır. (π = 3)', 'K ve L’nin periyotlarını ve açısal hızlarını karşılaştırınız.', 'K ve L’nin çizgisel hızlarını bulunuz.', 'K ve L’nin merkezcil ivmelerini bulunuz.', sek=disk(),
     cev='a) İkisinde de T = 6 s ve ω = 1 rad/s, eşittir.  b) v_K = 2 m/s, v_L = 4 m/s.  c) a_K = 2 m/s², a_L = 4 m/s².'),
   soru('1000 kg’lık bir araba 50 m yarıçaplı yatay virajı 20 m/s süratle dönüyor.', 'Arabanın merkezcil ivmesini ve merkezcil kuvveti bulunuz.', 'Bu virajda merkezcil kuvveti hangi kuvvet sağlar?', 'Sürat 2 katına çıkarsa gereken merkezcil kuvvet kaç katına çıkar? Buzlu yolda bu neden tehlikelidir?',
     cev='a) a = 400/50 = 8 m/s²; F = 8000 N.  b) Lastik ile yol arasındaki (statik) sürtünme.  c) 4 katına (32 000 N); buzda sürtünme yetmez, araba teğet doğrultuda savrulur.')], True),

konu('Elektriksel kuvvet (Coulomb yasası)', 'FİZ.11.2.1',
  yan(p('Yükler birbirine **eşit büyüklükte ve zıt yönlü** kuvvet uygular.')
      + p('Elektriksel kuvvet:  F = k·{q_1·q_2|d^2}     k = 9·10^9 N·m²/C²')
      + adim('Birimleri çevir:  1 μC = 10^(−6) C,   30 cm = 0,3 m', 'İşareti formüle yazma; **itme mi çekme mi** ona bak.', 'Üç yük varsa kuvvetleri ayrı bul, sonra bileşkeyi al.'), coulomb())
  + p('**Oranla çözme:** Bir yük 2 katına çıkarsa kuvvet 2 katına çıkar. Uzaklık 2 katına çıkarsa kuvvet {1|4}’üne iner.')
  + ipucu('Uzaklığın **karesini** almayı unutma!     cm’yi metreye çevir.')
  + ornek('Aralarında 30 cm olan +2 μC ve +3 μC yükleri birbirine kaç N kuvvet uygular?',
      'F = 9·10^9·{2·10^(−6) · 3·10^(−6)|(0,3)^2} = {54·10^(−3)|9·10^(−2)} = ==0,6 N==     İşaretler aynı → birbirini **iterler**.'),
  [soru('+4 μC ve −2 μC yüklü iki küçük küre arasındaki uzaklık 20 cm’dir. (k = 9·10⁹ N·m²/C²)', 'Küreler arasındaki kuvvet itme mi, çekme midir?', 'Kuvvetin büyüklüğü kaç N’dur?', 'Uzaklık 40 cm yapılırsa kuvvet kaç N olur?',
     cev='a) Çekme.  b) 9·10⁹·8·10⁻¹²/0,04 = 1,8 N.  c) 1,8/4 = 0,45 N.'),
   soru('İki noktasal yük arasındaki elektriksel kuvvetin büyüklüğü 36 N’dur. Aşağıdaki durumlarda kuvvet kaç N olur?', 'Aradaki uzaklık 3 katına çıkarılırsa', 'Yalnız bir yük 2 katına çıkarılırsa', 'Her iki yük ve uzaklık 2 katına çıkarılırsa',
     cev='a) 36/9 = 4 N.  b) 72 N.  c) 2·2/4 = 1 → 36 N (değişmez).'),
   soru('İki yük arasındaki uzaklık değiştirilerek elektriksel kuvvet ölçülüyor:', 'Uzaklık ile kuvvet arasındaki ilişkiyi yazınız.', 'd = 6 m olduğunda kuvvet kaç N olur?', 'Kuvvet-uzaklık grafiğinin nasıl olacağını taslak olarak çiziniz.', sek=tablo(['d (m)', '1', '2', '3'], ['F (N)', '36', '9', '4'], cls='bt'),
     cev='a) Kuvvet uzaklığın karesiyle ters orantılıdır (F·d² = 36).  b) 36/36 = 1 N.  c) Azalan eğri; eksenlere değmez.'),
   soru('Aynı doğru üzerindeki K, L, M yükleri sabitlenmiştir. (k = 9·10⁹ N·m²/C²)', 'K’nin L’ye uyguladığı kuvveti bulunuz.', 'M’nin L’ye uyguladığı kuvveti bulunuz.', 'L’ye etki eden bileşke kuvvetin büyüklüğü ve yönü nedir?', sek=yukler([(30, '+', 'K: +4 μC'), (190, '+', 'L: +1 μC'), (260, '+', 'M: +1 μC')], 300, uz=[(30, 190, '30 cm'), (190, 260, '10 cm')]),
     cev='a) 9·10⁹·4·10⁻¹²/0,09 = 0,4 N, sağa.  b) 9·10⁹·10⁻¹²/0,01 = 0,9 N, sola.  c) 0,5 N, sola (K’ye doğru).')], True),

konu('Elektriksel alan', 'FİZ.11.2.2',
  yan(p('**Birim yüke etki eden kuvvettir**, vektöreldir.')
      + p('Elektriksel alan:  E = k·{q|d^2}  (birimi N/C)     Alandaki yüke etki eden kuvvet:  F = q·E')
      + adim('**Yönü bul:** + yükte alan dışarı, − yükte yüke doğrudur.', '**Birden çok yük varsa** alanları ayrı bul. Aynı yönlüyse topla, zıt yönlüyse çıkar.'), alan_cizgi(True))
  + p('Kuvvet, + yüke alanla **aynı yönde**, − yüke **zıt yönde** etki eder. Çizgiler sıklaştıkça alan büyür.')
  + ipucu('“Oraya **+1 yük** koysam ne yöne giderdi?” Alanın yönü odur.', 'Kendine sor:')
  + ornek('+2 μC yükün 3 m uzağındaki elektriksel alan kaç N/C’dir? Oraya konan 5 μC’luk yüke kaç N kuvvet etki eder?',
      'E = 9·10^9·{2·10^(−6)|3^2} = ==2000 N/C==          F = q·E = 5·10^(−6)·2000 = 10·10^(−3) = ==0,01 N=='),
  [soru('+8 μC’luk noktasal bir yükün 2 m uzağında K noktası bulunuyor. (k = 9·10⁹ N·m²/C²)', 'K noktasındaki elektriksel alanın büyüklüğünü bulunuz.', 'Bu alanın yönünü yazınız.', 'K’ye −1 μC’luk yük konursa etki eden kuvvetin büyüklüğü ve yönü ne olur?',
     cev='a) 9·10⁹·8·10⁻⁶/4 = 18 000 N/C.  b) Yükten dışarı doğru.  c) 0,018 N; +8 μC’luk yüke doğru.'),
   soru('K ve L yüklerinin çevresindeki elektriksel alan çizgileri şekildeki gibidir.', 'K ve L yüklerinin işaretlerini yazınız.', 'Bir yüke yaklaştıkça alanın büyüklüğü nasıl değişir? Çizgilerle açıklayınız.', 'K’nin alanına konan elektrona hangi yönde kuvvet etki eder?', sek=alan_cizgi(False, False),
     cev='a) K: +, L: −.  b) Artar; çizgiler sıklaşır.  c) Alana zıt yönde, K’ye doğru.'),
   soru('Bir q yükünün d kadar uzağındaki elektriksel alanın büyüklüğü 800 N/C’dir.', 'Aynı yükün 2d uzağındaki alan kaç N/C’dir?', 'Yük 2 katına çıkarılırsa d uzaklığındaki alan kaç N/C olur?', 'Yükün işareti değişirse alanın büyüklüğü ve yönü nasıl değişir?',
     cev='a) 800/4 = 200 N/C.  b) 1600 N/C.  c) Büyüklüğü değişmez, yönü tersine döner.'),
   soru('+4 μC ve +1 μC yükleri arasında 6 m uzaklık vardır. (k = 9·10⁹ N·m²/C²)', 'Yüklerin tam ortasındaki elektriksel alanın büyüklüğünü bulunuz.', 'Ortadaki alanın yönünü yazınız.', 'Yükler arasında alanın sıfır olduğu nokta K’den kaç metre uzaktadır?', sek=yukler([(36, '+', 'K: +4 μC'), (240, '+', 'L: +1 μC')], 280, uz=[(36, 240, '6 m')]),
     cev='a) 4000 − 1000 = 3000 N/C.  b) L’ye doğru (sağa).  c) 4/x² = 1/(6 − x)² → x = 4 m.')], True),
]
