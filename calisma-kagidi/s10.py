from cizim import *
K = KIRMIZI
G = grafik

def mini(ad, pts, yad, xm=4, ym=4, yn=0, w=150, h=108, egri=None):
    pts = egri or pts
    return f'<div class="mini">{G(w, h, "t", yad, pts, el=True, xm=xm, ym=ym, yn=yn, kes=False)}<span>{m(ad)}</span></div>'
def miniler(*a, st=''): return f'<div class="miniler" style="{st}">{"".join(a)}</div>'
E_ = lambda f: [(i/10, f(i/10)) for i in range(41)]

def is_sek():
    c = C(230, 100, True); c.zemin(8, 222, 80); c.kutu(40, 44, 48, 36, 'm'); c.ok(88, 56, 140, 56, K); c.t(122, 48, 'F', K)
    c.ok(40, 72, 8+4, 72, w=1.8, t=6); c.t(22, 66, 'f_s'); c.kutu(160, 44, 48, 36, ''); c.ok(64, 97, 184, 97, w=1.4, t=7); c.t(200, 100, 'Δx', b=15); return c.out()

def rampa(el=True):
    c = C(330 if el else 300, 150, el); P = [(20, 30)]
    H = 92
    f = lambda x: 30+H*(1-math.cos(math.pi*min(x/130, 1)))/2 if x <= 130 else 122 if x <= 190 else 122-H*.5*(1-math.cos(math.pi*(x-190)/80))/2
    c.yol([(20+x, f(x)) for x in range(0, 271, 5)], w=2.4); c.line(10, 124, 300 if el else 296, 124, w=1)
    for x, a, y in ((0, 'K', -14), (160, 'L', -14), (270, 'M', -14)): c.top(20+x, f(x)-6, 6, K if el else None); c.t(20+x+(8 if x == 0 else 0), f(x)+y-2, a, k=True)
    if el:
        c.t(34, 26, 'yalnız E_p', K, a='start', b=15); c.t(180, 144, 'yalnız E_k', K, b=15); c.t(268, 50, 'E_p + E_k', K, b=15, a='end'); c.line(14, 34, 14, 122, w=1.2); c.t(26, 84, 'h', a='start')
    else:
        c.line(20, 40, 20, 122, w=1, d='3 3'); c.t(26, 90, '20 m', a='start', b=14); c.line(290, 84, 290, 122, w=1, d='3 3'); c.t(284, 110, '15 m', a='end', b=14)
    return c.out()

def pist():
    c = C(300, 142); f = lambda x: 24+90*(1-math.cos(math.pi*x/120))/2 if x <= 120 else 114 if x <= 170 else 114-67.5*(1-math.cos(math.pi*(x-170)/90))/2
    c.yol([(20+x, f(x)) for x in range(0, 261, 5)], w=2.4); c.line(10, 116, 294, 116, w=1)
    for x, a in ((0, 'K'), (145, 'L'), (260, 'M')): c.top(20+x, f(x)-6, 6); c.t(20+x+(16 if x == 0 else 0), f(x)-(6 if x == 0 else 16), a, k=True)
    c.line(20, 30, 20, 114, w=1, d='3 3'); c.t(26, 84, '20 m', a='start', b=14); c.line(280, 50, 280, 114, w=1, d='3 3'); c.t(275, 92, '15 m', a='end', b=14); c.t(165, 134, 'yer', b=14)
    return c.out()

def sarkac():
    c = C(240, 132); cx, cy, L = 135, 8, 96; c.line(100, 8, 170, 8, w=3)
    for a, n, d in ((-58, 'K', None), (0, 'L', '4 3'), (58, 'M', '4 3')):
        q = math.radians(a); x, y = cx+L*math.sin(q), cy+L*math.cos(q); c.line(cx, cy, x, y, d=d, w=1.3); c.top(x, y, 7, None, SIYAH if a == -58 else '#fff'); c.t(x+(-16 if a < 0 else 16 if a else 0), y+(5 if a else 22), n, k=True)
    c.yay(cx, cy, L, 212, 328, GRI); c.line(54, 59, 54, 104, w=1, d='3 3'); c.line(44, 104, 126, 104, w=1, d='3 3'); c.t(48, 90, '1,8 m', b=14, a='end'); return c.out()

def uclu():
    return '<div class="miniler siy">' + ''.join(f'<div class="mini">{G(98, 96, "t", "x", e, xm=4, ym=4, kes=False)}<span>{n}</span></div>' for n, e in (('I', E_(lambda t: .9*t)), ('II', E_(lambda t: .22*t*t)), ('III', E_(lambda t: 1.8*t-.23*t*t)))) + '</div>'

KONULAR = [
konu('Konum-zaman grafiği ve sabit hızlı hareket', 'FİZ.10.1.1',
  p('**Konum (x):** Cismin başlangıç noktasına göre yeri.     **Yer değiştirme (Δx):** Son konum − ilk konum. Yönü vardır.', '**Alınan yol:** Gittiği bütün yolların toplamı. Hiç azalmaz.')
  + formul('Hız:  v = {Δx|Δt} = {son konum − ilk konum|geçen süre}', '**Konum-zaman grafiğinin EĞİMİ hızı verir.**')
  + miniler(mini('Yukarı eğimli doğru: + yönde sabit hız', [(0, 0), (4, 3.6)], 'x'), mini('Yatay doğru: cisim duruyor (hız = 0)', [(0, 2.4), (4, 2.4)], 'x'), mini('Aşağı eğimli doğru: − yönde sabit hız', [(0, 3.6), (4, 0)], 'x'))
  + p('Doğru ne kadar dikse cisim o kadar hızlıdır. İki grafiğin kesiştiği yerde cisimler **yan yanadır**.')
  + '<div class="ornek"><div class="os"><b>ÖRNEK</b> Konum-zaman grafiği verilen aracın her aralıktaki hızını, yer değiştirmesini ve aldığı yolu bulalım.</div>'
  + yan(p('0-2 s:  v = {20 − 0|2} = ==10 m/s==     (+ yönde gidiyor)', '2-4 s:  konum değişmiyor  →  ==v = 0==  (duruyor)', '4-8 s:  v = {0 − 20|8 − 4} = ==−5 m/s==     (geri dönüyor)', 'Yer değiştirme:  Δx = 0 − 0 = ==0==     Alınan yol:  20 + 20 = ==40 m=='),
        G(250, 165, 't (s)', 'x (m)', [(0, 0), (2, 20), (4, 20), (8, 0)], (2, 4, 8), (20,), el=True)) + '</div>'
  + dikkat('Eğimin eksi çıkması “yavaşlıyor” demek değildir. Cisim ters yönde gidiyor demektir.'),
  [soru('Bir hareketlinin konum-zaman grafiği şekildeki gibidir.', 'Hareketlinin her zaman aralığındaki hızını bulunuz.', '10 saniyedeki yer değiştirmesini bulunuz.', '10 saniyede aldığı toplam yolu bulunuz.',
     sek=G(270, 165, 't (s)', 'x (m)', [(0, 10), (4, 50), (6, 50), (10, 10)], (4, 6, 10), (10, 50)), cev='a) 0-4 s: 10 m/s; 4-6 s: 0; 6-10 s: −10 m/s.  b) 10 − 10 = 0.  c) 40 + 40 = 80 m.'),
   soru('100 m uzunluğundaki bir tren, 400 m uzunluğundaki tünelden sabit 20 m/s hızla geçiyor.', 'Trenin tünelden tamamen çıkması için kaç metre yol alması gerekir?', 'Bu geçiş kaç saniye sürer?', 'Trenin hız-zaman grafiğini çiziniz.', cev='a) 400 + 100 = 500 m.  b) 500/20 = 25 s.  c) 20 m/s’den geçen, zaman eksenine paralel yatay doğru.'),
   soru('Aynı doğru yolda hareket eden K ve L araçlarının konum-zaman grafikleri verilmiştir.', 'K ve L’nin hızlarını bulunuz.', 'Araçlar kaçıncı saniyede, hangi konumda yan yana gelir?', 't = 0 anında aralarındaki uzaklık kaç metredir?',
     sek=G(270, 170, 't (s)', 'x (m)', cizgiler=[[(0, 0), (6, 60)], [(0, 60), (6, 30)]], ek=(4, 40), xt=(4, 6), yt=(40, 60), notlar=[(5.4, 58.5, 'K'), (5.4, 26, 'L')], kes=False, alan=()),
     cev='a) K: 10 m/s; L: (30 − 60)/6 = −5 m/s.  b) 10t = 60 − 5t → t = 4 s, x = 40 m.  c) 60 m.'),
   soru('Bir öğrencinin konum-zaman grafiği şekildeki gibidir.', 'Öğrencinin her aralıktaki hızını bulunuz.', 'Öğrencinin hız-zaman grafiğini çiziniz.', 'Öğrenci hangi aralıkta en hızlıdır? Grafiğin dikliğiyle açıklayınız.',
     sek=G(270, 160, 't (s)', 'x (m)', [(0, 0), (2, 30), (5, 30), (8, 0)], (2, 5, 8), (30,)), cev='a) 0-2 s: 15 m/s; 2-5 s: 0; 5-8 s: −10 m/s.  b) 0-2 s arası +15’te, 2-5 s arası 0’da, 5-8 s arası −10’da yatay doğrular.  c) 0-2 s; doğru en diktir.')], True),

konu('Hız-zaman grafiği ve sabit ivmeli hareket', 'FİZ.10.1.2 · FİZ.10.1.3',
  p('**İvme (a):** Hızın bir saniyedeki değişimidir. a = 3 m/s² ise hız her saniye 3 m/s değişir.')
  + formul('İvme:  a = {Δv|Δt} = {son hız − ilk hız|geçen süre}', 'Son hız:  v = v_0 + a·t', 'Yer değiştirme:  Δx = v_0·t + {1|2}·a·t^2')
  + adim('**Hız-zaman grafiğinin EĞİMİ ivmeyi verir.**  Yukarı çıkıyorsa hızlanıyor, yataysa sabit hızlı, eksene iniyorsa yavaşlıyor.', '**Hız-zaman grafiğinin altındaki ALAN yer değiştirmeyi verir.**  Eksenin üstü +, altı − alınır.', 'Grafik zaman eksenini **kestiği anda** cisim durur ve yön değiştirir.')
  + '<div class="ornek"><div class="os"><b>ÖRNEK</b> Hız-zaman grafiği verilen aracın ivmelerini ve 10 saniyedeki yer değiştirmesini bulalım.</div>'
  + yan(p('0-4 s:  a = {20 − 0|4} = ==5 m/s²==  (hızlanıyor)', '4-8 s:  hız değişmiyor  →  ==a = 0==  (sabit hızlı)', '8-10 s:  a = {0 − 20|2} = ==−10 m/s²==  (yavaşlıyor)', 'Alanlar:  {4·20|2} = 40 m     4·20 = 80 m     {2·20|2} = 20 m', 'Yer değiştirme:  40 + 80 + 20 = ==140 m=='),
        G(270, 180, 't (s)', 'v (m/s)', [(0, 0), (4, 20), (8, 20), (10, 0)], (4, 8, 10), (20,), el=True, alan=[[(0, 0), (4, 20), (8, 20), (10, 0)]], notlar=[(2.8, 5, '40'), (6, 9, '80'), (8.65, 5, '20')])) + '</div>'
  + dikkat('Hız ve ivme aynı işaretliyse cisim hızlanır, ters işaretliyse yavaşlar.'),
  [soru('Doğrusal yolda hareket eden bir aracın hız-zaman grafiği şekildeki gibidir.', '0-4 s ve 4-8 s aralıklarında aracın ivmesini bulunuz.', '8 saniyedeki yer değiştirmesini bulunuz.', 'Her aralıktaki hareketin türünü yazınız.',
     sek=G(270, 165, 't (s)', 'v (m/s)', [(0, 10), (4, 30), (8, 30)], (4, 8), (10, 30)), cev='a) 20/4 = 5 m/s²; 0.  b) (10 + 30)/2·4 + 30·4 = 80 + 120 = 200 m.  c) Düzgün hızlanan; sabit hızlı.'),
   soru('5 m/s hızla giden bir bisikletli, 5 s boyunca 2 m/s² sabit ivmeyle hızlanıyor.', 'Bisikletlinin 5 s sonundaki hızı kaç m/s olur?', 'Bu sürede kaç metre yol alır?', 'Hız-zaman grafiğini çiziniz.', cev='a) 5 + 2·5 = 15 m/s.  b) 5·5 + ½·2·25 = 50 m.  c) (0; 5) noktasından (5; 15) noktasına doğru.'),
   soru('Bir hareketlinin hız-zaman grafiği şekildeki gibidir.', 'Hareketlinin ivmesini bulunuz.', 'Hareketli kaçıncı saniyede yön değiştirir? Nedenini açıklayınız.', '4 saniyedeki yer değiştirmesini ve aldığı yolu bulunuz.',
     sek=G(250, 180, 't (s)', 'v (m/s)', [(0, 20), (4, -20)], (2, 4), (20, -20), yn=20), cev='a) −40/4 = −10 m/s².  b) 2. saniyede; hız sıfır olup işaret değiştirir.  c) +20 − 20 = 0; yol 20 + 20 = 40 m.'),
   soru('30 m/s hızla giden bir sürücü engeli görünce frene basıyor. Tepki süresi 1 s, fren ivmesinin büyüklüğü 5 m/s²’dir.', 'Araç, tepki süresinde kaç metre yol alır?', 'Fren yapmaya başladıktan kaç saniye sonra durur?', 'Engelin görülmesinden durana kadar toplam kaç metre yol alınır?', cev='a) 30·1 = 30 m.  b) 30/5 = 6 s.  c) 30 + 30·6/2 = 30 + 90 = 120 m.')], True),

konu('İvme-zaman grafiği ve grafikleri birbirine dönüştürme', 'FİZ.10.1.3',
  p('**İvme-zaman grafiğinin altındaki ALAN hız değişimini verir:**   Δv = a·Δt     Son hız:  v = v_0 + Δv')
  + '<div class="zincir"><span>KONUM-ZAMAN</span><i>eğim →<br>← alan</i><span>HIZ-ZAMAN</span><i>eğim →<br>← alan</i><span>İVME-ZAMAN</span></div>'
  + '<div class="uc">' + ''.join(f'<b>{m(ad)}</b>' + ''.join(G(168, 98, 't', y, e, el=True, xm=4, ym=4, yn=yn, kes=False) for y, e, yn in sat) for ad, sat in (
      ('Sabit hızlı', (('x', [(0, 0), (4, 3.6)], 0), ('v', [(0, 2.4), (4, 2.4)], 0), ('a', [(0, 0), (4, 0)], 0))),
      ('Düzgün hızlanan', (('x', E_(lambda t: .23*t*t), 0), ('v', [(0, 0), (4, 3.6)], 0), ('a', [(0, 2.4), (4, 2.4)], 0))),
      ('Düzgün yavaşlayan', (('x', E_(lambda t: 1.8*t-.225*t*t), 0), ('v', [(0, 3.6), (4, 0)], 0), ('a', [(0, -2.4), (4, -2.4)], 3.4))))) + '</div>'
  + '<div class="ornek"><div class="os"><b>ÖRNEK</b> İlk hızı 2 m/s olan cismin ivme-zaman grafiği verilmiştir. Hızlarını bulalım.</div>'
  + yan(p('0-4 s:  Δv = 3·4 = 12  →  v = 2 + 12 = ==14 m/s==', '4-6 s:  ivme sıfır  →  hız değişmez, ==14 m/s==', '6-8 s:  Δv = −2·2 = −4  →  v = 14 − 4 = ==10 m/s=='),
        G(270, 150, 't (s)', 'a (m/s²)', [(0, 3), (4, 3), (4, 0), (6, 0), (6, -2), (8, -2)], (4, 6, 8), (3, -2), yn=2, el=True, kes=False)) + '</div>'
  + dikkat('İvmenin sıfır olması “duruyor” demek değildir; hız değişmiyor demektir.'),
  [soru('Durgun hâlden harekete geçen bir aracın ivme-zaman grafiği şekildeki gibidir.', 'Aracın 5. ve 10. saniyelerdeki hızlarını bulunuz.', 'Aracın hız-zaman grafiğini çiziniz.', 'Aracın 10 saniyede aldığı yolu bulunuz.',
     sek=G(270, 165, 't (s)', 'a (m/s²)', [(0, 4), (5, 4), (5, -2), (10, -2)], (5, 10), (4, -2), yn=2, kes=False), cev='a) v₅ = 4·5 = 20 m/s; v₁₀ = 20 − 2·5 = 10 m/s.  b) (0; 0) → (5; 20) → (10; 10).  c) 5·20/2 + (20 + 10)/2·5 = 50 + 75 = 125 m.'),
   soru('Bir cismin hız-zaman grafiği şekildeki gibidir.', 'Her aralıktaki ivmeyi bulunuz.', 'Cismin ivme-zaman grafiğini çiziniz.', 'Cismin 9 saniyedeki yer değiştirmesini bulunuz.',
     sek=G(270, 160, 't (s)', 'v (m/s)', [(0, 0), (3, 12), (5, 12), (9, 0)], (3, 5, 9), (12,)), cev='a) 4 m/s²; 0; −3 m/s².  b) 0-3 s arası +4’te, 3-5 s arası 0’da, 5-9 s arası −3’te yatay doğrular.  c) 18 + 24 + 24 = 66 m.'),
   soru('Düz yolda hızlanan bir aracın hızı ölçülüyor:', 'Aracın ivmesini bulunuz. İvme sabit midir?', 'Hareket böyle sürerse 8. saniyedeki hız kaç m/s olur?', 'Aracın ilk 6 saniyedeki yer değiştirmesini bulunuz.', sek=tablo(['t (s)', '0', '2', '4', '6'], ['v (m/s)', '4', '10', '16', '22'], cls='bt'),
     cev='a) Her 2 s’de 6 m/s artıyor → 3 m/s², sabit.  b) 22 + 6 = 28 m/s.  c) (4 + 22)/2·6 = 78 m.'),
   soru('Üç cismin konum-zaman grafikleri verilmiştir.', 'Her cismin hareket türünü yazınız.', 'Her cismin ivmesinin işaretini (+, −, 0) belirleyiniz.', 'II numaralı cismin hız-zaman grafiğini taslak olarak çiziniz.', sek=uclu(),
     cev='a) I: sabit hızlı; II: hızlanan; III: yavaşlayan.  b) I: 0; II: +; III: −.  c) Başlangıç noktasından yukarı eğimli doğru.')], True),

konu('İş ve kuvvet-yer değiştirme grafiği', 'FİZ.10.2.1',
  yan(p('Kuvvet, cismi **kendi doğrultusunda** hareket ettirirse iş yapılır.') + formul('İş:  W = F·Δx     (birimi joule, J)')
      + adim('Kuvvet ve hareket aynı yöndeyse iş **pozitiftir**.', 'Zıt yöndeyse (sürtünme gibi) iş **negatiftir**.', 'Kuvvet harekete dikse ya da cisim yer değiştirmiyorsa **iş yapılmaz**.', '**Net iş** = (F − f_s)·Δx. Net iş cismin kinetik enerjisini değiştirir.'), is_sek())
  + p('**Kuvvet-yer değiştirme grafiğinin altındaki ALAN yapılan işi verir.**  Eksenin altındaki alan negatif iştir.')
  + '<div class="ornek"><div class="os"><b>ÖRNEK</b> Kuvvet-yer değiştirme grafiği verilen kuvvetin 8 metrede yaptığı işi bulalım.</div>'
  + yan(p('0-4 m (dikdörtgen):  4·20 = 80 J', '4-8 m (üçgen):  {4·20|2} = 40 J', 'Toplam iş:  W = 80 + 40 = ==120 J=='), G(268, 150, 'Δx (m)', 'F (N)', [(0, 20), (4, 20), (8, 0)], (4, 8), (20,), el=True, alan=[[(0, 0), (0, 20), (4, 20), (8, 0)]], notlar=[(2, 8, '80 J'), (5.3, 4.5, '40 J')])) + '</div>',
  [soru('Bir cisme uygulanan yatay kuvvetin yer değiştirmeye bağlı grafiği verilmiştir.', 'Kuvvetin ilk 2 m’de yaptığı işi bulunuz.', 'Kuvvetin 8 m boyunca yaptığı toplam işi bulunuz.', 'Cisme yol boyunca 10 N sürtünme etki ediyorsa net iş kaç J’dür?',
     sek=G(270, 155, 'Δx (m)', 'F (N)', [(0, 0), (2, 30), (6, 30), (8, 0)], (2, 6, 8), (30,)), cev='a) 30 J.  b) 30 + 120 + 30 = 180 J.  c) 180 − 10·8 = 100 J.'),
   soru('Aşağıdaki durumlarda belirtilen kuvvet fiziksel anlamda iş yapar mı? Nedenini yazınız.', 'Bir öğrencinin yatay yolda yürürken çantasını yukarı yönde taşıyan kuvveti', 'Yerinden oynamayan duvarı iten kişinin kuvveti', 'Market arabasını 40 N yatay kuvvetle 5 m iten kişinin kuvveti (İş yapılıyorsa değerini bulunuz.)',
     cev='a) Yapmaz; kuvvet harekete diktir.  b) Yapmaz; yer değiştirme yoktur.  c) Yapar; W = 40·5 = 200 J.'),
   soru('Yatay zeminde duran bir kutu 50 N’luk yatay kuvvetle 6 m çekiliyor. Sürtünme kuvveti 20 N’dur.', 'Uygulanan kuvvetin yaptığı işi bulunuz.', 'Sürtünme kuvvetinin yaptığı işi bulunuz.', 'Net işi bulunuz. Bu iş kutunun hangi enerjisini değiştirir?', cev='a) 300 J.  b) −20·6 = −120 J.  c) 180 J; kinetik enerjisini artırır.'),
   soru('Sürtünmesiz yatay düzlemde duran 30 kg’lık bir arabaya etki eden kuvvetin grafiği verilmiştir.', '0-5 m aralığında yapılan işi bulunuz.', '9 m boyunca yapılan net işi bulunuz.', 'Arabanın 9 m sonundaki sürati kaç m/s’dir?',
     sek=G(270, 160, 'Δx (m)', 'F (N)', [(0, 20), (5, 20), (5, -10), (9, -10)], (5, 9), (20, -10), yn=10, kes=False), cev='a) 100 J.  b) 100 − 10·4 = 60 J.  c) 60 = ½·30·v² → v = 2 m/s.')], True),

konu('İş, enerji ve güç', 'FİZ.10.2.2',
  p('**Enerji** iş yapabilme yeteneğidir.   **İş** aktarılan enerjidir.   **Güç** bir saniyede yapılan iştir.')
  + formul('Kinetik enerji:  E_k = {1|2}·m·v^2', 'Çekim potansiyel enerjisi:  E_p = m·g·h', 'Güç:  P = {W|t}')
  + tablo(['Nicelik', 'Sembolü', 'Birimi', 'Aklında kalsın'], ['İş', 'W', 'joule (J)', 'Net iş = kinetik enerjideki değişim'], ['Enerji', 'E', 'joule (J)', 'Hız 2 katına çıkarsa kinetik enerji 4 katına çıkar'], ['Güç', 'P', 'watt (W)', 'Aynı işi kısa sürede yapan daha güçlüdür'])
  + adim('Yük yukarı kaldırılıyorsa yapılan iş:  W = m·g·h', 'Cisim hızlanıyorsa yapılan net iş:  W = {1|2}·m·v_(son)^2 − {1|2}·m·v_(ilk)^2', 'Bulduğun işi **saniye cinsinden** süreye böl, gücü bul. (2 dakika = 120 s)')
  + ornek('Bir motor 50 kg’lık yükü 10 saniyede 12 m yukarı sabit hızla çıkarıyor. Yaptığı iş ve gücü nedir? (g = 10 m/s²)', 'İş:  W = m·g·h = 50·10·12 = ==6000 J==     Güç:  P = {6000|10} = ==600 W=='),
  [soru('60 kg’lık Ece ve 60 kg’lık Can, 5 m yüksekliğindeki merdiveni çıkıyor. Ece 10 s’de, Can 15 s’de çıkıyor. (g = 10 m/s²)', 'Her birinin yer çekimine karşı yaptığı işi bulunuz.', 'Her birinin gücünü bulunuz.', 'İş aynıyken güçler neden farklıdır?', cev='a) 60·10·5 = 3000 J, eşit.  b) Ece 300 W, Can 200 W.  c) Aynı işi farklı sürelerde yaptılar; süre kısaldıkça güç artar.'),
   soru('1000 kg’lık bir otomobil 5 s’de hızını 10 m/s’den 20 m/s’ye çıkarıyor.', 'Otomobilin ilk ve son kinetik enerjisini bulunuz.', 'Otomobil üzerinde yapılan net iş kaç J’dür?', 'Bu işi yapan ortalama güç kaç W’tır?', cev='a) 50 000 J ve 200 000 J.  b) 150 000 J.  c) 150 000/5 = 30 000 W.'),
   soru('500 W gücündeki bir su pompası 2 dakika çalıştırılıyor. (Enerji kaybı önemsiz, g = 10 m/s²)', 'Pompanın yaptığı iş kaç J’dür?', 'Bu işle 10 m yükseğe kaç kg su çıkarılabilir?', 'Aynı işi 1000 W’lık pompa kaç saniyede yapar?', cev='a) 500·120 = 60 000 J.  b) 60 000/(10·10) = 600 kg.  c) 60 s.'),
   soru('2 kg’lık bir cismin hızı 3 m/s’den 6 m/s’ye çıkarılıyor.', 'Cismin ilk ve son kinetik enerjilerini bulunuz.', 'Hız 2 katına çıkınca kinetik enerji kaç katına çıkmıştır?', 'Bu sonuçtan yararlanarak araçlarda hız sınırının önemini açıklayınız.', cev='a) 9 J ve 36 J.  b) 4 katına.  c) Hız 2 katına çıkınca durdurulması gereken enerji ve fren mesafesi yaklaşık 4 katına çıkar.')]),

konu('Mekanik enerji ve korunumu', 'FİZ.10.2.4',
  yan(p('**Mekanik enerji** = kinetik enerji + potansiyel enerji', 'Sürtünme yoksa mekanik enerji **her noktada aynıdır**. Biri azalırken diğeri o kadar artar.')
      + adim('Bildiğin noktanın toplam enerjisini yaz.', 'İstenen noktanın toplam enerjisini yaz.', 'İkisini eşitle, bilinmeyeni bul.'), rampa())
  + p('Durgun bırakılan cisim için:  m·g·h = {1|2}·m·v^2  →  v = √(2·g·h)     **Kütle sadeleşir, hız kütleye bağlı değildir.**', '**Sürtünme varsa:**  ısıya dönüşen enerji = ilk mekanik enerji − son mekanik enerji')
  + ornek('Sürtünmesiz pistte 20 m yükseklikten durgun bırakılan cismin yerdeki ve 15 m yükseklikteki hızı nedir? (g = 10 m/s²)', 'Yerde:  v = √(2·10·20) = √(400) = ==20 m/s==     15 m’de kullanılan yükseklik 5 m:  v = √(2·10·5) = ==10 m/s=='),
  [soru('2 kg’lık bir top 45 m yükseklikten serbest bırakılıyor. (Hava direnci önemsiz, g = 10 m/s²)', 'Topun mekanik enerjisi kaç J’dür?', 'Top yere kaç m/s hızla çarpar?', 'Yerden 25 m yükseklikten geçerken kinetik enerjisi kaç J’dür?', cev='a) 2·10·45 = 900 J.  b) √900 = 30 m/s.  c) 900 − 500 = 400 J.'),
   soru('50 kg’lık bir kayakçı K noktasından durgun hâlden kaymaya başlıyor. (Sürtünme önemsiz, g = 10 m/s²)', 'L noktasındaki hızını bulunuz.', 'M noktasındaki hızını bulunuz.', 'Kayakçının kütlesi 100 kg olsaydı hızlar değişir miydi? Açıklayınız.', sek=pist(),
     cev='a) √(2·10·20) = 20 m/s.  b) √(2·10·5) = 10 m/s.  c) Değişmezdi; kütle sadeleşir.'),
   soru('4 kg’lık bir cisim 10 m yükseklikteki rampanın tepesinden durgun hâlden bırakılıyor ve en alta 12 m/s hızla ulaşıyor. (g = 10 m/s²)', 'Cismin ilk ve son mekanik enerjisini bulunuz.', 'Isıya dönüşen enerji kaç J’dür?', 'Rampa sürtünmesiz olsaydı alt noktadaki hız nasıl değişirdi?', cev='a) 400 J ve ½·4·144 = 288 J.  b) 112 J.  c) Daha büyük olurdu (√200 ≈ 14 m/s).'),
   soru('Bir sarkaç K noktasından serbest bırakılıyor. K, L’den 1,8 m yüksektedir. (Sürtünme önemsiz, g = 10 m/s²)', 'Potansiyel ve kinetik enerji hangi noktalarda en büyüktür?', 'Sarkacın L noktasındaki hızını bulunuz.', 'Sarkaç M tarafında en fazla kaç metre yükselir? Nedenini yazınız.', sek=sarkac(),
     cev='a) Potansiyel: K ve M; kinetik: L.  b) √(2·10·1,8) = 6 m/s.  c) 1,8 m; mekanik enerji korunur.')], True),

konu('Enerji biçimleri ve enerji kaynakları', 'FİZ.10.2.3 · FİZ.10.2.5',
  p('Enerji yok olmaz, yoktan var edilemez; **bir biçimden diğerine dönüşür**. Hepsinin birimi joule’dür ve hepsi skalerdir.')
  + tablo(['Enerji biçimi', 'Nerede bulunur?', 'Dönüşüm örneği'], ['Kinetik', 'Hareket eden her cisimde', 'Rüzgâr türbini: kinetik → elektrik'], ['Potansiyel', 'Yüksekteki cisimde, gerilmiş yayda', 'Baraj: potansiyel → kinetik → elektrik'], ['Kimyasal', 'Besin, pil, yakıt', 'Pil: kimyasal → elektrik'], ['Isı ve ışık', 'Güneş, ateş, lamba', 'Güneş paneli: ışık → elektrik'], ['Nükleer', 'Atom çekirdeğinde', 'Santral: nükleer → ısı → kinetik → elektrik'], ['Elektrik, ses', 'Akımda, titreşen cisimde', 'Hoparlör: elektrik → ses'])
  + tablo(['', 'Yenilenebilir kaynaklar', 'Yenilenemez kaynaklar'], ['**Örnek**', 'Güneş, rüzgâr, su, jeotermal, biyokütle, dalga', 'Kömür, petrol, doğal gaz, nükleer (uranyum)'], ['**Avantaj**', 'Tükenmez, sera gazı çok azdır', 'Kesintisiz ve çok miktarda enerji üretir'], ['**Dezavantaj**', 'Hava ve yere bağlıdır, kurulumu pahalıdır', 'Tükenir; fosil yakıt havayı kirletir, nükleer atık bırakır'])
  + ornek('El fenerindeki enerji dönüşümünü yazınız.', 'Pilde ==kimyasal==  →  tellerde ==elektrik==  →  lambada ==ışık + ısı=='),
  [soru('Aşağıdaki sistemlerde gerçekleşen enerji dönüşümlerini sırasıyla yazınız.', 'Hidroelektrik santral', 'Nükleer santral', 'Elektrikli araba (batarya ile giderken)', cev='a) Potansiyel → kinetik → elektrik.  b) Nükleer → ısı → kinetik → elektrik.  c) Kimyasal → elektrik → kinetik (+ ısı).'),
   soru('Güneş, kömür, rüzgâr, doğal gaz, jeotermal, uranyum', 'Bu kaynakları yenilenebilir ve yenilenemez olarak gruplandırınız.', 'Yenilenebilir kaynakların ortak iki avantajını yazınız.', 'Yenilenemez kaynakların bir avantajını ve bir dezavantajını yazınız.', cev='a) Yenilenebilir: güneş, rüzgâr, jeotermal; yenilenemez: kömür, doğal gaz, uranyum.  b) Tükenmez, sera gazı salımı çok azdır (dışa bağımlılığı azaltır).  c) Kesintisiz enerji; tükenir / çevreyi kirletir.'),
   soru('Yıl boyunca rüzgâr alan bir kıyı kentine enerji santrali kurulacaktır. Rüzgâr ve kömür santralleri değerlendiriliyor.', 'Her santralin bir avantajını yazınız.', 'Her santralin bir dezavantajını yazınız.', 'Hangisini önerirsiniz? Gerekçenizi yazınız.', cev='a) Rüzgâr: temiz, tükenmez; kömür: her an üretim.  b) Rüzgâr: rüzgâra bağlı, kurulumu pahalı; kömür: hava kirliliği, tükenir.  c) Rüzgâr; kent sürekli rüzgâr alıyor (gerekçeli farklı cevap kabul edilir).'),
   soru('4 kg’lık bir kartal yerden 50 m yüksekte 10 m/s hızla uçuyor. (g = 10 m/s²)', 'Kartalın sahip olduğu iki enerji biçimini yazıp değerlerini bulunuz.', 'Bu iki enerji biçiminin bir benzerliğini yazınız.', 'Bu iki enerji biçiminin bir farkını yazınız.', cev='a) Kinetik: 200 J; çekim potansiyel: 2000 J.  b) İkisi de skalerdir, birimi J’dür (birbirine dönüşebilir).  c) Kinetik hıza, potansiyel yüksekliğe bağlıdır.')]),
]
