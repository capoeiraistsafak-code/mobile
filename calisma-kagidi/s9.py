from cizim import *
K = KIRMIZI
Y = '#1E7A46'

def vek_ogeler():
    c = C(230, 130, True); c.line(14, 112, 216, 22, GRI, 1.3, '5 4'); c.ok(62, 91, 160, 47, K, 3, 11); c.top(62, 91, 4)
    c.t(56, 122, 'başlangıç noktası', b=15); c.t(84, 46, 'büyüklük = uzunluk', b=15)
    c.t(166, 64, 'yön: ok', b=15, a='start'); c.t(200, 18, 'doğrultu', b=15); return c.out()

def paralel(el=True):
    c = C(190, 130, el); o = (22, 108); a = (112, 108); b = (62, 38); r = (152, 38)
    c.line(*a, *r, GRI, 1.3, '5 4'); c.line(*b, *r, GRI, 1.3, '5 4'); c.ok(*o, *a); c.ok(*o, *b); c.ok(*o, *r, K, 2.8, 10)
    c.t(70, 125, 'K'); c.t(32, 68, 'L'); c.t(112, 80, 'R', K); return c.out()

def bilesen(el=True, F='F', a='α', w=230, h=150):
    c = C(w, h, el); o = (40, 118); u = (164, 25); c.ok(20, 118, w-12, 118, GRI, 1.3, 7); c.ok(40, 138, 40, 8, GRI, 1.3, 7); c.t(w-10, 134, 'x'); c.t(28, 16, 'y')
    c.line(u[0], u[1], u[0], 118, GRI, 1.2, '4 4'); c.line(u[0], u[1], 40, u[1], GRI, 1.2, '4 4')
    if el: c.ok(*o, u[0], 118, K, 2.4); c.ok(*o, 40, u[1], K, 2.4); c.t(104, 136, 'F_x = F·cosα', K); c.t(46, 20, 'F_y = F·sinα', K, a='start')
    c.ok(*o, *u, None, 3, 10); c.t(104, 62, F, k=True); c.yay(40, 118, 34, 0, 37); c.t(84, 111, a, b=15); return c.out()

def dik(a, b, el=False):
    c = C(170, 126, el); o = (30, 100); c.ok(*o, 142, 100); c.ok(*o, 30, 16); c.t(92, 118, a); c.t(38, 28, b, a='start'); c.yol([(30, 88), (42, 88), (42, 100)], w=1.2); return c.out()

def bavul():
    c = C(250, 118); c.zemin(8, 242, 100); c.kutu(40, 46, 74, 48, 'bavul'); c.top(54, 97, 3); c.top(100, 97, 3); c.ok(114, 62, 186, 8); c.line(114, 62, 200, 62, GRI, 1, '4 3'); c.yay(114, 62, 32, 0, 37); c.t(158, 56, '37°', b=14); c.t(150, 20, 'F = 40 N', a='end'); return c.out()

def dogru(noktalar, el=False, yol=(), w=300):
    """sayı doğrusu; noktalar: (değer, ad); yol: (a, b) okları"""
    c = C(w, 84, el); mn, mx = min(n for n, _ in noktalar), max(n for n, _ in noktalar); X = lambda v: 26+(v-mn)*(w-62)/(mx-mn)
    c.ok(8, 54, w-4, 54, w=1.5, t=7)
    for v, ad in noktalar: c.line(X(v), 49, X(v), 59); c.t(X(v), 76, str(v).replace('-', '−'), b=14); c.t(X(v), 44, ad, k=True) if ad else None
    for i, (a, b) in enumerate(yol): c.ok(X(a), 24-13*i, X(b), 24-13*i, K if el else None, 2)
    return c.out()

def yurume(a, b, el=True):
    c = C(200, 150, el); o = (28, 124); p1 = (134, 124); p2 = (134, 30); c.ok(*o, *p1); c.ok(*p1, *p2); c.ok(*o, *p2, K, 2.8, 10); c.top(*o, 4)
    c.t(82, 142, a); c.t(140, 82, b, a='start'); c.t(62, 72, 'Δx', K); return c.out()

def halat():
    c = C(300, 74); c.line(20, 40, 280, 40, w=2.6); c.t(150, 24, 'halat', b=14); c.line(150, 32, 150, 48, w=3)
    for x, s, y in ((74, -1, '300 N'), (120, -1, '250 N'), (186, 1, '400 N'), (232, 1, '200 N')): c.ok(x, 40, x+36*s, 40, None, 3, 10); c.t(x+18*s, 62, y, b=14)
    return c.out()

def turler():
    c = C(620, 104, True)
    c.zemin(20, 180, 80); c.kutu(30, 48, 46, 32); c.kutu(120, 48, 46, 32); c.ok(80, 64, 116, 64, K); c.t(100, 28, 'ÖTELEME', K, 16)
    c.cember(310, 58, 28); c.line(310, 30, 310, 86, w=1.2); c.line(282, 58, 338, 58, w=1.2); c.top(310, 58, 3); c.yay(310, 58, 38, -40, 60, K); c.ok(330, 26, 324, 23, K, 2, 8); c.t(310, 16, 'DÖNME', K, 16)
    c.line(500, 28, 560, 28, w=3)
    for a, d in ((-32, '4 3'), (0, '4 3'), (32, None)):
        q = math.radians(a); x, y = 530+56*math.sin(q), 28+56*math.cos(q); c.line(530, 28, x, y, w=1.3, d=d); c.top(x, y, 7, None, K if a == 32 else '#fff')
    c.t(530, 18, 'TİTREŞİM', K, 16); return c.out()

KONULAR = [
konu('Temel ve türetilmiş nicelikler, skaler ve vektörel nicelikler', 'FİZ.9.2.1 · FİZ.9.2.2',
  p('**Temel nicelik:** Tek başına ifade edilir, başka niceliklerden türetilmez. 7 tanedir.  Kodlama: **KISA MUZ**')
  + tablo(['**K**ütle', '**I**şık şiddeti', '**S**ıcaklık', '**A**kım', '**M**adde mik.', '**U**zunluk', '**Z**aman'], ['kilogram (kg)', 'kandela (cd)', 'kelvin (K)', 'amper (A)', 'mol (mol)', 'metre (m)', 'saniye (s)'], cls='kucuk')
  + p('**Türetilmiş nicelik:** Temel niceliklerden elde edilir. Sürat = {uzunluk|zaman} → m/s     Kuvvet = kütle·ivme → kg·m/s² = newton (N)')
  + yan(p('**Skaler nicelik:** Sayı ve birim yeter. (kütle, zaman, sıcaklık, sürat, alınan yol, enerji)', '**Vektörel nicelik:** Sayı ve birimin yanında **yön** de gerekir. (kuvvet, hız, ivme, yer değiştirme)', 'Kendine sor: **“Ne yöne?” sorusu anlamlı mı?** Anlamlıysa vektöreldir.'), vek_ogeler())
  + ornek('Kütle ve kuvveti sınıflandıralım.', 'Kütle:  listede var → ==temel==, yönü yok → ==skaler==     Kuvvet:  listede yok → ==türetilmiş==, yönü var → ==vektörel=='),
  [soru('Aşağıdaki tabloyu “temel / türetilmiş” ve “skaler / vektörel” yazarak doldurunuz.', 'Tablodaki temel niceliklerin SI birimlerini yazınız.', sek=tablo(['Nicelik', 'Temel / türetilmiş', 'Skaler / vektörel'], *[[x, '', ''] for x in ('Kütle', 'Hız', 'Sıcaklık', 'İvme', 'Zaman')], cls='bt genis'),
     cev='Kütle: temel, skaler; hız: türetilmiş, vektörel; sıcaklık: temel, skaler; ivme: türetilmiş, vektörel; zaman: temel, skaler.  a) kg, K, s.'),
   soru('“Hava 25 °C, rüzgâr kuzeyden güneye 10 m/s hızla esiyor, okula 3 km yolumuz var.”', 'Cümledeki vektörel niceliği nedeniyle yazınız.', 'SI birimiyle verilmeyen nicelikleri bulup SI birimlerini yazınız.', cev='a) Rüzgârın hızı; sayı ve birimin yanında yönü de verilmiştir.  b) Sıcaklık (kelvin, K) ve uzunluk/yol (metre, m).'),
   soru('Aşağıdaki türetilmiş niceliklerin birimlerini temel birimler cinsinden yazınız.', 'Özkütle = kütle / hacim', 'İvme = hız değişimi / zaman', 'Kuvvet = kütle · ivme', cev='a) kg/m³.  b) m/s².  c) kg·m/s² (= N).'),
   soru('Bir öğrenci 3 kg ile 4 kg’ı ve 3 N ile 4 N’u toplamak istiyor.', 'Kütlelerin toplamı kaç kg’dır?', 'Kuvvetlerin bileşkesi her zaman 7 N mudur? Açıklayınız.', 'Skaler ve vektörel niceliklerin bir benzerliğini ve bir farkını yazınız.', cev='a) 7 kg.  b) Hayır; yönlerine göre 1 N ile 7 N arasında olur.  c) Benzerlik: ikisinin de sayısal değeri ve birimi vardır; fark: vektörelin yönü vardır.')]),

konu('Vektörler: eşit, zıt ve sayıyla çarpılmış vektörler', 'FİZ.9.2.3',
  yan(p('**Eşit vektör:** Yönü ve büyüklüğü aynıdır. Yeri farklı olabilir.  (K = L)', '**Zıt vektör:** Büyüklüğü aynı, yönü terstir.  (M = −K)', '**Sayıyla çarpma:** 2K → aynı yönde, 2 kat uzun.', '−2K → **ters yönde**, 2 kat uzun.     {1|2}K → aynı yönde, yarısı.'),
      izgara(12, 6, [(1, 5, 3, 0, 'K'), (7, 5, 3, 0, 'L'), (4, 3, -3, 0, 'M = −K', K), (5, 3, 6, 0, '2K', K), (8, 1, -6, 0, '−2K', K)], 22, True))
  + alt('Aynı doğrultudaki vektörlerin bileşkesi (R)') + adim('Aynı yönlü olanları **topla**.', 'Zıt yönlü olanları büyükten küçüğe **çıkar**. Bileşkenin yönü büyük olanın yönüdür.')
  + p('İki vektörün bileşkesi en büyük değerini **aynı yönlü**, en küçük değerini **zıt yönlü** olduklarında alır.')
  + ornek('Bir kutuya doğuya 9 N ve 5 N, batıya 6 N kuvvet uygulanıyor. Bileşke kuvvet nedir?', 'Doğu:  9 + 5 = 14 N     Batı:  6 N     R = 14 − 6 = ==8 N, doğu yönünde=='),
  [soru('Kare bölmeli düzlemde K, L, M ve N vektörleri verilmiştir.', 'Birbirine eşit olan vektörleri yazınız.', 'K’nin zıt vektörünü yazınız.', 'N vektörünü K cinsinden yazınız.', sek=izgara(12, 5, [(1, 4, 3, 0, 'K'), (7, 4, 3, 0, 'L'), (5, 2.0, -3, 0, 'M'), (6, 1, 6, 0, 'N')], 21), cev='a) K = L.  b) M = −K.  c) N = 2K.'),
   soru('Halat çekme yarışında öğrencilerin uyguladığı kuvvetler verilmiştir.', 'Her takımın toplam kuvvetini bulunuz.', 'Bileşke kuvvetin büyüklüğünü ve yönünü bulunuz.', 'Dengenin sağlanması için hangi yönde kaç N’luk kuvvet eklenmelidir?', sek=halat(), cev='a) Sol 550 N, sağ 600 N.  b) 50 N, sağa.  c) Sola 50 N.'),
   soru('K vektörü doğu yönünde 4 N büyüklüğündedir. Aşağıdaki vektörlerin büyüklüğünü ve yönünü yazınız.', '3K', '−{1|2}K', 'K + (−2K)', cev='a) 12 N, doğu.  b) 2 N, batı.  c) 4 − 8 = −4 → 4 N, batı.'),
   soru('Aynı doğrultudaki iki kuvvetin büyüklükleri 10 N ve 6 N’dur.', 'Bileşke kuvvet en fazla kaç N olabilir? Kuvvetleri çiziniz.', 'Bileşke kuvvet en az kaç N olabilir? Kuvvetleri çiziniz.', 'En küçük bileşkeyi dengeleyen kuvvetin yönü nasıldır?', cev='a) 16 N (aynı yönlü).  b) 4 N (zıt yönlü), 10 N’un yönünde.  c) 4 N, 6 N’luk kuvvetle aynı yönde.')], True),

konu('Vektörlerin toplanması: uç uca ekleme ve paralelkenar', 'FİZ.9.2.4',
  yan(alt('1. yol: Uç uca ekleme') + adim('Birinci vektörü çiz. İkinciyi, birincinin **ucundan** başlat. (Yönünü ve boyunu değiştirme!)', 'Bileşke (R): **ilk vektörün başından son vektörün ucuna** çizilir.')
      + p('Vektörler kapalı şekil oluşturursa bileşke sıfırdır.'), izgara(8, 6, [(1, 1, 4, 1, 'K', None, 1), (5, 2, 1, 3, 'L', None, 1), (1, 1, 5, 4, 'R', K)], 22, True))
  + yan(alt('2. yol: Paralelkenar') + adim('İki vektörü **aynı noktadan** başlat.', 'Uçlarından diğerine paralel çiz, paralelkenarı tamamla.', 'Bileşke, başlangıç noktasından çizilen **köşegendir**.'), paralel())
  + p('Vektörler dikse:  R = √(K^2 + L^2)   (6-8-10 ve 3-4-5 üçgenlerini unutma.)     Aradaki açı büyüdükçe bileşke **küçülür**.', '**Çıkarma:**  K − L = K + (−L).  L’yi ters çevir, sonra topla.')
  + ornek('K sağa 3 ve yukarı 1 birim, L sola 1 ve yukarı 2 birimdir. K + L nedir?', 'Yatay:  3 − 1 = 2     Düşey:  1 + 2 = 3     R:  ==sağa 2, yukarı 3 birim=='),
  [soru('Kare bölmeli düzlemde K ve L vektörleri verilmiştir. (1 bölme = 1 birim)', 'K + L vektörünü uç uca ekleme yöntemiyle şekil üzerinde çiziniz.', 'Bileşkenin büyüklüğü kaç birimdir?', sek=izgara(12, 5, [(1, 1, 4, 0, 'K'), (8, 1, 0, 3, 'L')], 21), cev='a) K’nin ucundan L çizilir; R, K’nin başından L’nin ucuna (sağa 4, yukarı 3).  b) √(16 + 9) = 5 birim.'),
   soru('Kare bölmeli düzlemde K, L ve M vektörleri verilmiştir. (1 bölme = 1 birim)', 'Vektörleri uç uca ekleyerek bileşkeyi çiziniz.', 'Bileşkenin büyüklüğünü ve yönünü yazınız.', sek=izgara(13, 6, [(1, 1, 3, 2, 'K'), (7, 2, -1, 2, 'L'), (9, 5, 2, -4, 'M')], 20), cev='Yatay: 3 − 1 + 2 = 4; düşey: 2 + 2 − 4 = 0.  R = 4 birim, sağa (+x).'),
   soru('Bir cisme birbirine dik 8 N ve 6 N’luk kuvvetler etki ediyor.', 'Bileşke kuvveti paralelkenar yöntemiyle şekil üzerinde çiziniz.', 'Bileşke kuvvetin büyüklüğünü bulunuz.', 'Kuvvetler arasındaki açı küçültülürse bileşke nasıl değişir?', sek=dik('8 N', '6 N'), cev='a) Ortak başlangıç noktasından çizilen köşegen.  b) √(64 + 36) = 10 N.  c) Büyür.'),
   soru('Kare bölmeli düzlemde K ve L vektörleri verilmiştir.', 'K + L vektörünü bulunuz.', 'K − L vektörünü çiziniz ve büyüklüğünü yazınız.', sek=izgara(11, 5, [(1, 1, 2, 3, 'K'), (6, 3, 2, -1, 'L')], 21), cev='a) Sağa 4, yukarı 2 birim.  b) −L: sola 2, yukarı 1 → K − L: yukarı 4 birim.')], True),

konu('Vektörleri bileşenlerine ayırma', 'FİZ.9.2.4',
  yan(p('Eğik bir vektör, yatay (x) ve düşey (y) iki dik vektöre ayrılabilir. Bunlara **bileşen** denir.', 'Açıya **komşu** bileşen cos ile, açının **karşısındaki** bileşen sin ile bulunur.')
      + adim('Vektörün ucundan x ve y eksenlerine **dik in**.', 'F_x = F·cosα,   F_y = F·sinα', 'Birden çok vektör varsa x’leri kendi arasında, y’leri kendi arasında topla.', 'Bileşke:  R = √(R_x^2 + R_y^2)'), bilesen())
  + tablo(['Açı', '30°', '37°', '45°', '53°', '60°'], ['sin', '0,5', '0,6', '0,7', '0,8', '0,87'], ['cos', '0,87', '0,8', '0,7', '0,6', '0,5'], cls='dar')
  + ornek('50 N’luk kuvvet yatayla 37° açı yapıyor. Bileşenlerini bulalım.', 'F_x = 50·cos37° = 50·0,8 = ==40 N==     F_y = 50·sin37° = 50·0,6 = ==30 N=='),
  [soru('100 N büyüklüğündeki F kuvveti yatayla 53° açı yapmaktadır. (sin53° = 0,8; cos53° = 0,6)', 'Kuvveti ve bileşenlerini çiziniz.', 'Kuvvetin yatay bileşenini bulunuz.', 'Kuvvetin düşey bileşenini bulunuz.', cev='a) Uçtan eksenlere dikler inilir.  b) 100·0,6 = 60 N.  c) 100·0,8 = 80 N.'),
   soru('Kare bölmeli düzlemdeki vektörlerin bileşenlerini bularak tabloyu doldurunuz.', 'Bileşke vektörün bileşenlerini yazınız.', sek=izgara(14, 5, [(1, 0, 3, 4, 'K'), (5, 3, 5, -2, 'L'), (13, 2, -2, 1, 'M', None, 1)], 20) + tablo(['Vektör', 'x bileşeni', 'y bileşeni'], ['K', '', ''], ['L', '', ''], ['M', '', ''], cls='bt genis'), cev='K: (3; 4), L: (5; −2), M: (−2; 1).  a) R: x = 6, y = 3 birim.'),
   soru('Bir yolcu bavulunu yatayla 37° açı yapan 40 N’luk kuvvetle çekiyor. (sin37° = 0,6; cos37° = 0,8)', 'Kuvvetin yatay ve düşey bileşenlerini bulunuz.', 'Bavulu ilerleten bileşen hangisidir?', 'Açı küçültülürse ilerleten bileşen nasıl değişir?', sek=bavul(), cev='a) Yatay 32 N, düşey 24 N.  b) Yatay bileşen.  c) Büyür (cos değeri artar).'),
   soru('Bir cisme −x yönünde 6 N’luk F_1 ve +x ekseniyle 53° açı yapan 10 N’luk F_2 kuvveti etki ediyor. (sin53° = 0,8; cos53° = 0,6)', 'F_2 kuvvetini bileşenlerine ayırınız.', 'Bileşke kuvvetin x ve y bileşenlerini bulunuz.', 'Bileşke kuvvetin büyüklüğünü ve yönünü yazınız.', cev='a) F₂x = 6 N, F₂y = 8 N.  b) x: 6 − 6 = 0; y: 8 N.  c) 8 N, +y yönünde.')], True),

konu('Doğadaki dört temel kuvvet', 'FİZ.9.2.5',
  p('Evrendeki bütün kuvvetler bu dört kuvvetten kaynaklanır. **En şiddetliden en zayıfa doğru sırası:**')
  + '<div class="zincir"><span>1. Güçlü nükleer</span><i>&gt;</i><span>2. Elektromanyetik</span><i>&gt;</i><span>3. Zayıf nükleer</span><i>&gt;</i><span>4. Kütle çekim</span></div>'
  + tablo(['Kuvvet', 'Ne yapar?', 'Menzili', 'Bağıl şiddeti'], ['**Güçlü nükleer**', 'Proton ve nötronları çekirdekte bir arada tutar.', 'Çok kısa (çekirdek kadar)', '1'], ['**Elektromanyetik**', 'Yükler ve mıknatıslar arasında; iter de çeker de. Sürtünme ve ip gerilmesi de budur.', 'Sonsuz', '10^(−2)'], ['**Zayıf nükleer**', 'Bazı çekirdeklerin beta bozunmasını sağlar.', 'En kısa', '10^(−5)'], ['**Kütle çekim**', 'Kütleli cisimler arasındadır; yalnız çeker.', 'Sonsuz', '10^(−38)'])
  + p('**İpucu:** Çekirdek bir arada → güçlü.   Işıma, beta bozunması → zayıf.   Yük, mıknatıs, sürtünme → elektromanyetik.   Ağırlık, gezegen, gelgit → kütle çekim.')
  + ornek('Ay’ı Dünya çevresinde tutan kuvvet ile saça sürtülen balonun kâğıdı çekmesini sağlayan kuvvet hangisidir?', 'Ay ve Dünya kütleli cisimlerdir → ==kütle çekim==     Balon elektrikle yüklenmiştir → ==elektromanyetik=='),
  [soru('Aşağıdaki olaylarda etkili olan temel kuvveti yazınız.', 'Mıknatısın çiviyi çekmesi ve daldan kopan elmanın yere düşmesi', 'Çekirdekteki proton ve nötronların bir arada durması', 'Karbon-14 çekirdeğinin beta bozunması yapması', cev='a) Elektromanyetik; kütle çekim.  b) Güçlü nükleer.  c) Zayıf nükleer.'),
   soru('Doğadaki dört temel kuvveti düşününüz.', 'Kuvvetleri şiddeti en büyük olandan en küçük olana doğru sıralayınız.', 'Menzili sonsuz olan kuvvetleri yazınız.', 'Yalnız atom çekirdeği boyutunda etkili olan kuvvetleri yazınız.', cev='a) Güçlü nükleer > elektromanyetik > zayıf nükleer > kütle çekim.  b) Elektromanyetik, kütle çekim.  c) Güçlü ve zayıf nükleer.'),
   soru('Çekirdekteki protonlar aynı işaretli yüklere sahiptir.', 'Protonlar birbirine hangi yönde elektriksel kuvvet uygular?', 'Buna rağmen çekirdek neden dağılmaz?', 'Güçlü nükleer kuvvet komşu atomların çekirdeklerini neden birbirine çekmez?', cev='a) İtme.  b) Güçlü nükleer kuvvet elektriksel itmeden daha şiddetlidir.  c) Menzili çok kısadır, çekirdek dışında etkisizdir.'),
   soru('Kütle çekim kuvveti ile elektromanyetik kuvvet karşılaştırılıyor.', 'Bu iki kuvvetin bir benzerliğini yazınız.', 'Bu iki kuvvetin iki farkını yazınız.', 'Kütle çekim en zayıf kuvvet olduğu hâlde gezegenlerin hareketinde neden en etkilidir?', cev='a) Menzilleri sonsuzdur.  b) Kütle çekim yalnız çeker, elektromanyetik iter de çeker de; elektromanyetik çok daha şiddetlidir.  c) Gezegenler yaklaşık yüksüzdür, kütleleri çok büyüktür.')]),

konu('Hareketin temel kavramları', 'FİZ.9.2.6',
  p('**Referans noktası:** Harekete baktığımız yer. Seçilen noktaya göre bir cisim hem durgun hem hareketli olabilir.', '**Konum:** Cismin referans noktasına göre yeri. Vektöreldir.')
  + tablo(['Skaler (yönsüz)', 'Vektörel (yönlü)'], ['**Alınan yol:** Gidilen bütün yolların toplamı', '**Yer değiştirme:** Δx = son konum − ilk konum'], ['**Sürat** = alınan yol / geçen süre', '**Hız** = yer değiştirme / geçen süre'])
  + '<div class="ornek"><div class="os"><b>ÖRNEK</b> Elif 60 m doğuya, sonra 80 m kuzeye yürüyor ve bu 20 saniye sürüyor. Bulalım:</div>'
  + yan(adim('Alınan yol: hepsini topla.  60 + 80 = ==140 m==', 'Yer değiştirme: başlangıcı bitişe birleştir.  √(60^2 + 80^2) = ==100 m==', 'Sürat = {140|20} = ==7 m/s==', 'Hız = {100|20} = ==5 m/s==  (yer değiştirme yönünde)'), yurume('60 m', '80 m')) + '</div>'
  + dikkat('Cisim başladığı yere dönerse yer değiştirmesi ve ortalama hızı sıfırdır; aldığı yol sıfır değildir.'),
  [soru('Bir öğrenci sayı doğrusu üzerinde K’den L’ye, oradan M’ye 10 saniyede gidiyor. (Konumlar metredir.)', 'Öğrencinin aldığı yolu ve yer değiştirmesini bulunuz.', 'Ortalama süratini bulunuz.', 'Ortalama hızını bulunuz.', sek=dogru([(-30, 'K'), (0, ''), (20, 'M'), (50, 'L')]), cev='a) Yol 80 + 30 = 110 m; Δx = 20 − (−30) = +50 m.  b) 11 m/s.  c) 5 m/s, + yönde.'),
   soru('Bir sporcu çevresi 400 m olan çembersel pistte bir tam turu 80 saniyede koşuyor.', 'Sporcunun aldığı yol ve yer değiştirmesi kaç metredir?', 'Ortalama sürati kaç m/s’dir?', 'Ortalama hızı kaç m/s’dir? Nedenini açıklayınız.', cev='a) 400 m; 0.  b) 400/80 = 5 m/s.  c) 0; başladığı noktaya döndüğü için yer değiştirme sıfırdır.'),
   soru('Hareket eden otobüsün koltuğunda oturan Ali’yi durakta bekleyen Ayşe izliyor.', 'Ali, Ayşe’ye göre durgun mudur, hareketli midir?', 'Ali, otobüs şoförüne göre durgun mudur, hareketli midir?', 'Bu iki cevabın farklı olmasını hangi kavramla açıklarsınız?', cev='a) Hareketli.  b) Durgun.  c) Referans noktası; hareket seçilen referans noktasına göre değişir.'),
   soru('Bir bisikletli 90 m batıya, sonra 120 m güneye gidiyor. Hareket toplam 30 saniye sürüyor.', 'Bisikletlinin izlediği yolu ve yer değiştirmesini çiziniz.', 'Aldığı yolu ve yer değiştirmesinin büyüklüğünü bulunuz.', 'Ortalama süratini ve ortalama hızının büyüklüğünü bulunuz.', cev='a) Yer değiştirme: başlangıçtan bitişe, güneybatı yönlü ok.  b) 210 m; √(90² + 120²) = 150 m.  c) 7 m/s; 5 m/s.')], True),

konu('Hareket türleri', 'FİZ.9.2.7',
  turler()
  + p('**Öteleme:** Cismin bütün noktaları aynı yönde, eşit miktarda yer değiştirir.  Örnek: asansör, çekmece, düz yolda kayan kutu', '**Dönme:** Cisim bir eksen etrafında döner.  Örnek: pervane, saat ibresi, atlıkarınca', '**Titreşim:** Cisim iki nokta arasında gidip gelir.  Örnek: salıncak, gitar teli, saat sarkacı')
  + alt('Hareket türünü nasıl buluruz?')
  + adim('Cisim iki nokta arasında gidip geliyor mu?  Evet → **titreşim**', 'Bir eksen çevresinde dönüyor mu?  Evet → **dönme**', 'Bütün noktaları birlikte ilerliyor mu?  Evet → **öteleme**', 'Hem dönüyor hem ilerliyorsa → **dönme + öteleme**')
  + ornek('Düz yolda giden bisikletin gövdesi ve tekerleği hangi hareketi yapar?', 'Gövde yalnız ilerler → ==öteleme==     Tekerlek hem döner hem ilerler → ==dönme + öteleme=='),
  [soru('Asansör, tavan pervanesi, gitar teli, çekmece, saatin yelkovanı, salıncak', 'Bu cisimleri hareket türlerine göre gruplandırınız.', 'Her grubun ortak özelliğini yazınız.', cev='a) Öteleme: asansör, çekmece; dönme: pervane, yelkovan; titreşim: gitar teli, salıncak.  b) Bütün noktalar eşit yer değiştirir; bir eksen çevresinde dönülür; iki nokta arasında gidip gelinir.'),
   soru('Çalışan bir matkap duvarı delerken ucu ilerlemektedir.', 'Matkap ucunun yaptığı hareket türlerini yazınız.', 'Matkabın gövdesi hangi hareketi yapar?', 'Günlük hayattan aynı anda iki hareket türünü yapan bir örnek veriniz.', cev='a) Dönme ve öteleme.  b) Öteleme.  c) Yuvarlanan top, giden aracın tekerleği vb.'),
   soru('Üç hareket için şu gözlemler yapılıyor: I. Cismin bütün noktaları eşit yer değiştiriyor. II. Cismin ekseni sabit, noktaları çember çiziyor. III. Cisim denge noktasının iki yanında gidip geliyor.', 'Her hareketin türünü adlandırınız.', 'Her biri için birer örnek yazınız.', cev='a) I öteleme, II dönme, III titreşim.  b) Asansör; vantilatör; saat sarkacı (benzer örnekler kabul edilir).'),
   soru('Bir çocuk parkında kaydırak, salıncak ve atlıkarınca vardır.', 'Düz kaydıraktan kayan çocuğun hareket türünü nedeniyle yazınız.', 'Salıncaktaki çocuğun hareket türünü nedeniyle yazınız.', 'Atlıkarıncanın hareket türünü nedeniyle yazınız.', cev='a) Öteleme; bütün noktaları birlikte ilerler.  b) Titreşim; iki nokta arasında gidip gelir.  c) Dönme; sabit eksen çevresinde döner.')]),

konu('Fiziğin alt dalları ve kariyer', 'FİZ.9.1.2 · FİZ.9.1.4',
  p('Bu konu 2. yazılıda bazı senaryolarda 1 soru olarak gelir. **Olayın anahtar kelimesini bul, alt dalı seç.**')
  + tablo(['Alt dal', 'Neyi inceler?', 'Örnek'], ['**Mekanik**', 'Hareket, kuvvet, denge', 'Köprü, araç hareketi'], ['**Termodinamik**', 'Isı, sıcaklık, enerji aktarımı', 'Termos, buzdolabı'], ['**Elektromanyetizma**', 'Yük, akım, mıknatıs', 'Elektrik motoru, telefon'], ['**Optik**', 'Işık olayları', 'Gözlük, mikroskop'], ['**Atom fiziği**', 'Atomun yapısı, enerji düzeyleri', 'Lazer'], ['**Nükleer fizik**', 'Atom çekirdeği, radyoaktiflik', 'Nükleer santral'], ['**Katıhâl fiziği**', 'Katıların ve kristallerin yapısı', 'Çip, transistör'], ['**Yüksek enerji ve plazma**', 'Temel parçacıklar; iyonlaşmış gaz', 'CERN; yıldızlar'])
  + p('**Kurumlar:** TÜBİTAK (bilimsel araştırma), TENMAK (nükleer, enerji ve maden), TUA (uzay), ASELSAN (savunma elektroniği), CERN (parçacık fiziği)')
  + ornek('Işığı büküp görüntü oluşturan gözlük camını hangi alt dal inceler?', 'Anahtar kelime: ışık  →  ==optik=='),
  [soru('Aşağıdaki çalışmaları inceleyen fizik alt dalını yazınız.', 'Binanın ısı yalıtımının hesaplanması', 'Teleskop merceğinin tasarlanması', 'Radyoaktif maddeyle kanser tedavisi', cev='a) Termodinamik.  b) Optik.  c) Nükleer fizik.'),
   soru('Bir cep telefonunu inceleyiniz.', 'Kamerasının merceği hangi alt dalla ilgilidir?', 'İşlemcisindeki çipler hangi alt dalla ilgilidir?', 'Kablosuz haberleşmesi hangi alt dalla ilgilidir?', cev='a) Optik.  b) Katıhâl fiziği.  c) Elektromanyetizma.'),
   soru('Aşağıdaki kurumlarda fizikle ilgili yapılan birer çalışma yazınız ve ilgili alt dalı belirtiniz.', 'Türkiye Uzay Ajansı (TUA)', 'ASELSAN', 'CERN', cev='Örnek: a) Uydu yörüngesi hesaplama, mekanik.  b) Radar geliştirme, elektromanyetizma.  c) Parçacık çarpıştırma, yüksek enerji fiziği.'),
   soru('Bir öğrenci TENMAK’ta çalışan bir fizikçiyle görüşme yapacaktır.', 'Fizikçiye sorulabilecek iki soru yazınız.', 'Fizikçinin çalışabileceği bir konuyu ve ilgili alt dalı yazınız.', 'Topladığı bilginin doğruluğunu nasıl kontrol edebilir?', cev='a) Örnek: Hangi bölümü okudunuz? Bir iş gününüz nasıl geçiyor?  b) Radyasyon güvenliği, nükleer fizik.  c) Kurumun resmî sitesi gibi güvenilir farklı kaynaklarla karşılaştırarak.')]),
]
