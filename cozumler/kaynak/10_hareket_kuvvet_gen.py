# -*- coding: utf-8 -*-
import sys
RED="#d01919"; NAVY="#0f4c81"; BLU="#1e5adc"; GRN="#0a8a3c"; GRAY="#c9d1dc"

# ---------- SVG helpers (viewBox 240x170)
def gmap(xmax,ymin,ymax,X0=34,X1=212,YT=26,YB=148):
    if ymin<0: YB=138
    fx=lambda t: X0+(X1-X0)*t/xmax
    fy=lambda v: YB-(YB-YT)*(v-ymin)/(ymax-ymin)
    return fx,fy
def axes(xmax,ymin,ymax,xl,yl,xt,yt):
    fx,fy=gmap(xmax,ymin,ymax); s=""
    for t in xt: s+=f'<line x1="{fx(t)}" y1="{fy(ymin)}" x2="{fx(t)}" y2="{fy(ymax)}" stroke="{GRAY}" stroke-width="0.8"/>'
    for v in yt: s+=f'<line x1="{fx(0)}" y1="{fy(v)}" x2="{fx(xmax)}" y2="{fy(v)}" stroke="{GRAY}" stroke-width="0.8"/>'
    z=fy(0) if ymin<0 else fy(ymin)
    s+=f'<line x1="{fx(0)}" y1="{z}" x2="{fx(xmax)+8}" y2="{z}" stroke="#1f2937" stroke-width="1.6" marker-end="url(#ah)"/>'
    s+=f'<line x1="{fx(0)}" y1="{fy(ymin)}" x2="{fx(0)}" y2="{fy(ymax)-8}" stroke="#1f2937" stroke-width="1.6" marker-end="url(#ah)"/>'
    s+=f'<text x="238" y="{z-5}" font-size="11" font-weight="bold" text-anchor="end">{xl}</text>'
    s+=f'<text x="{fx(0)+7}" y="14" font-size="11" font-weight="bold">{yl}</text>'
    for t in xt:
        if t: s+=f'<text x="{fx(t)}" y="{(fy(ymin)+11) if ymin<0 else z+11}" font-size="9" text-anchor="middle">{t}</text>'
    for v in yt:
        if v: s+=f'<text x="{fx(0)-3}" y="{fy(v)+3}" font-size="9" text-anchor="end">{v}</text>'
    s+=f'<text x="{fx(0)-3}" y="{z+11 if ymin>=0 else z+4}" font-size="9" text-anchor="end">0</text>'
    return s,fx,fy
def poly(pts,fx,fy,col=NAVY,w=2.6,dash=""):
    p=" ".join(f"{fx(t)},{fy(v)}" for t,v in pts)
    return f'<polyline points="{p}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linejoin="round" {dash}/>'
def area(pts,fx,fy,col):
    p=" ".join(f"{fx(t)},{fy(v)}" for t,v in pts)
    return f'<polygon points="{p}" fill="{col}" fill-opacity="0.22" stroke="none"/>'
def T(x,y,s,col=RED,sz=10,anc="middle",b=True):
    return f'<text x="{x}" y="{y}" font-size="{sz}" fill="{col}" text-anchor="{anc}" {"font-weight=\"bold\"" if b else ""}>{s}</text>'
DEFS=f'<defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#1f2937"/></marker><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="{RED}"/></marker><marker id="an" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="{NAVY}"/></marker><marker id="ag" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="{GRN}"/></marker><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#475569" stroke-width="1.2"/></pattern></defs>'
def svg(body): return f'<svg viewBox="0 0 240 170" xmlns="http://www.w3.org/2000/svg" font-family="Liberation Sans, Arial, sans-serif">{DEFS}{body}</svg>'
def arrow(x1,y1,x2,y2,col=NAVY,m="an",w=3): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{col}" stroke-width="{w}" marker-end="url(#{m})"/>'
def block(x,y,w,h,lab,col="#dbe6f3"): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{col}" stroke="{NAVY}" stroke-width="2"/>'+T(x+w/2,y+h/2+5,lab,"#0f172a",14)
def ground(y,x0=10,x1=230,rough=False):
    s=f'<line x1="{x0}" y1="{y}" x2="{x1}" y2="{y}" stroke="#1f2937" stroke-width="2"/>'
    if rough: s+=f'<rect x="{x0}" y="{y}" width="{x1-x0}" height="9" fill="url(#hatch)"/>'
    return s

# ---------- PAGE 1: HAREKET graphs
def g1(sol):
    s,fx,fy=axes(8,0,8,"t(s)","x(m)",range(0,9),range(0,9,2))
    s+=poly([(0,0),(2,8),(4,8),(8,0)],fx,fy)
    if sol:
        s+=T(fx(0.9)-6,fy(5),"v=4",RED,10)+T(fx(3),fy(8)-5,"v=0",RED,10)+T(fx(6.4)+6,fy(4.6),"v=−2",RED,10)
        s+=T(fx(4),fy(1.2),"Δx = 0 , yol = 16 m",RED,10)
    return svg(s)
def g2(sol):
    s,fx,fy=axes(10,0,20,"t(s)","v(m/s)",range(0,11),range(0,21,5))
    if sol:
        s+=area([(0,0),(4,20),(4,0)],fx,fy,"#3b82f6")+area([(4,0),(4,20),(8,20),(8,0)],fx,fy,"#22c55e")+area([(8,0),(8,20),(10,0)],fx,fy,"#f59e0b")
    s+=poly([(0,0),(4,20),(8,20),(10,0)],fx,fy)
    if sol: s+=T(fx(2.9),fy(6),"40",RED,11)+T(fx(6),fy(7),"80",RED,11)+T(fx(8.6),fy(6),"20",RED,11)+T(fx(6),fy(14),"Σ = 140 m",RED,10)
    return svg(s)
def g3(sol):
    s,fx,fy=axes(6,0,30,"t(s)","v(m/s)",range(0,7),range(0,31,10))
    if sol:
        s+=area([(0,0),(0,10),(4,10),(4,0)],fx,fy,"#3b82f6")+area([(0,0),(4,20),(4,0)],fx,fy,"#22c55e")
        s+=f'<line x1="{fx(4)}" y1="{fy(0)}" x2="{fx(4)}" y2="{fy(30)}" stroke="{RED}" stroke-width="1.6" stroke-dasharray="4 3"/>'
    s+=poly([(0,10),(6,10)],fx,fy,NAVY)+poly([(0,0),(6,30)],fx,fy,GRN)
    s+=T(fx(6)-2,fy(10)-5,"K",NAVY,12,"end")+T(fx(5.6)-8,fy(28)+2,"L",GRN,12,"end")
    if sol: s+=T(fx(4)+4,fy(25),"t = 4 s",RED,10,"start")+T(fx(2),fy(3),"40 = 40",RED,10)
    return svg(s)
def g4(sol):
    s,fx,fy=axes(10,-5,4,"t(s)","a(m/s²)",range(0,11),[-5,-4,-3,-2,-1,1,2,3,4])
    s+=poly([(0,2),(5,2)],fx,fy)+poly([(5,0),(8,0)],fx,fy)+poly([(8,-5),(10,-5)],fx,fy)
    s+=f'<line x1="{fx(5)}" y1="{fy(2)}" x2="{fx(5)}" y2="{fy(0)}" stroke="{NAVY}" stroke-width="1" stroke-dasharray="3 3"/><line x1="{fx(8)}" y1="{fy(0)}" x2="{fx(8)}" y2="{fy(-5)}" stroke="{NAVY}" stroke-width="1" stroke-dasharray="3 3"/>'
    if sol: s+=T(fx(2.5),fy(2)-4,"Δv = +10",RED,10)+T(fx(9),fy(-5)-4,"Δv = −10",RED,10)
    return svg(s)
def g4sol():
    s,fx,fy=axes(10,0,12,"t(s)","v(m/s)",range(0,11),range(0,13,2))
    s+=area([(0,0),(5,10),(5,0)],fx,fy,"#3b82f6")+area([(5,0),(5,10),(8,10),(8,0)],fx,fy,"#22c55e")+area([(8,0),(8,10),(10,0)],fx,fy,"#f59e0b")
    s+=poly([(0,0),(5,10),(8,10),(10,0)],fx,fy,RED)
    s+=T(fx(3.6),fy(3),"25",RED,11)+T(fx(6.5),fy(5),"30",RED,11)+T(fx(8.6),fy(3),"10",RED,11)+T(fx(6.5),fy(11.3),"Σ = 65 m",RED,10)
    return svg(s)
# ---------- PAGE 2: KUVVET figures
def k1(sol):
    s=ground(120)+block(95,72,50,48,"4 kg")
    s+=arrow(145,96,215,96)+T(200,88,"30 N",NAVY,12)+arrow(95,96,55,96)+T(60,88,"10 N",NAVY,12)
    s+=T(120,148,"sürtünmesiz",'#475569',11,b=False)
    if sol: s=ground(120)+block(95,72,50,48,"4 kg")+arrow(145,96,205,96,RED,"ar")+T(182,118,"Fnet = 20 N",RED,11)+T(120,40,"a = 20/4 = 5 m/s² →",RED,12)
    return svg(s)
def k2(sol):
    s=ground(120,rough=True)+block(90,72,56,48,"5 kg")
    s+=arrow(146,96,215,96)+T(195,88,"F = 40 N",NAVY,11)+T(120,152,"k = 0,4",'#475569',11,b=False)
    if sol: s+=arrow(118,126,62,126,RED,"ar")+T(66,145,"fs = 20 N",RED,11)+T(120,40,"Fnet = 40 − 20 = 20 N",RED,11)+T(120,56,"a = 20/5 = 4 m/s²",RED,11)
    return svg(s)
def k5(sol):
    s=ground(124)+block(80,70,60,54,"3 kg")+block(140,82,44,42,"2 kg")
    s+=arrow(18,97,78,97)+T(42,89,"F = 20 N",NAVY,11)+T(120,152,"sürtünmesiz",'#475569',11,b=False)
    if sol:
        s=ground(124)+block(140,82,44,42,"2 kg")+arrow(140,103,214,103,RED,"ar")+T(190,96,"N",RED,12)
        s+=T(80,40,"a = 20/(3+2) = 4 m/s²",RED,11)+T(80,58,"N = 2·4 = 8 N",RED,11)
    return svg(s)
def k6(sol):
    s=ground(124)+block(36,82,46,42,"2 kg")+block(130,74,54,50,"3 kg")
    s+=f'<line x1="82" y1="102" x2="130" y2="102" stroke="#1f2937" stroke-width="2"/>'+T(106,96,"ip",'#475569',10,b=False)
    s+=arrow(184,99,230,99)+T(210,90,"25 N",NAVY,11)+T(120,152,"sürtünmesiz",'#475569',11,b=False)
    if sol:
        s=ground(124)+block(36,82,46,42,"2 kg")+arrow(82,102,132,102,RED,"ar")+T(110,95,"T",RED,12)
        s+=T(140,36,"a = 25/(2+3) = 5 m/s²",RED,11)+T(140,54,"T = 2·5 = 10 N",RED,11)
    return svg(s)
def k8(sol):
    s,fx,fy=axes(4,0,12,"a(m/s²)","F(N)",range(0,5),range(0,13,3))
    s+=poly([(0,0),(2,12)],fx,fy,NAVY)+poly([(0,0),(4,12)],fx,fy,GRN)
    s+=T(fx(2)+8,fy(12)+10,"L",NAVY,12)+T(fx(4)-4,fy(12)+14,"K",GRN,12)
    if sol: s+=T(fx(2.6),fy(4),"mK = 12/4 = 3 kg",RED,10)+T(fx(1.3)-4,fy(10)-14,"mL = 12/2 = 6",RED,10)
    return svg(s)

# ---------- question data: (fig, solfig, stem, options, ans, cols, solution text)
P1=[
 (g1(0),g1(1),"Doğrusal yolda hareket eden bir aracın konum-zaman grafiği şekildeki gibidir. Buna göre;<br>I. 0–2 s aralığında hızı 4 m/s'dir.<br>II. 2–4 s aralığında durmaktadır.<br>III. 0–8 s aralığında yer değiştirmesi sıfır, aldığı yol 16 m'dir.<br>yargılarından hangileri doğrudur?",
  ["Yalnız I","I ve II","I ve III","II ve III","I, II ve III"],4,3,"Eğim = hız: 0–2 s: 8/2 = 4 m/s; 2–4 s: eğim 0 (duruyor); 4–8 s: −8/4 = −2 m/s. Son konum = ilk konum → yer değiştirme 0; yol = 8 + 8 = 16 m → E"),
 (g2(0),g2(1),"Doğrusal yolda hareket eden bir aracın hız-zaman grafiği şekildeki gibidir. Araç 0–10 s aralığında kaç m yer değiştirir?",
  ["100","120","140","160","180"],2,5,"v–t grafiğinde alan = yer değiştirme: ½·4·20 + 4·20 + ½·2·20 = 40 + 80 + 20 = 140 m → C"),
 (g3(0),g3(1),"Aynı noktadan, aynı anda ve aynı yönde harekete başlayan K ve L araçlarının hız-zaman grafikleri şekildeki gibidir. L aracı K aracına kaçıncı saniyede yetişir?",
  ["2","4","3","6","8"],1,5,"L'nin ivmesi a = 20/4 = 5 m/s². Yetişince yer değiştirmeler eşit: 10·t = ½·5·t² → t = 4 s (alanlar 40 m = 40 m) → B"),
 (g4(0),g4sol(),"Durgun hâlden harekete başlayan bir aracın ivme-zaman grafiği şekildeki gibidir. Araç 0–10 s aralığında kaç m yer değiştirir?",
  ["55","65","75","85","95"],1,5,"a–t alanı = hız değişimi: v(5 s) = 10 m/s, v(8 s) = 10 m/s, v(10 s) = 10 − 10 = 0. v–t alanı: 25 + 30 + 10 = 65 m → B"),
 (None,None,"Durgun hâlden 4 m/s² sabit ivmeyle hızlanan bir aracın 5. saniyenin sonundaki hızı ve 0–5 s aralığında aldığı yol nedir?",
  ["20 m/s, 50 m","20 m/s, 100 m","10 m/s, 50 m","4 m/s, 20 m","40 m/s, 100 m"],0,3,"Hız: v = a·t = 4·5 = 20 m/s<br>Yol: x = ½·a·t² = ½·4·5² = 50 m → A"),
 (None,None,"Yerden 80 m yükseklikten serbest bırakılan bir cisim yere kaç saniyede ve hangi hızla çarpar? (g = 10 m/s², hava direnci önemsiz)",
  ["2 s, 20 m/s","3 s, 30 m/s","8 s, 80 m/s","4 s, 40 m/s","4 s, 20 m/s"],3,3,"h = ½·g·t² → 80 = 5·t² → t = 4 s<br>Çarpma hızı: v = g·t = 10·4 = 40 m/s → D"),
 (None,None,"120 km'lik bir yolun ilk 60 km'sini 1 saatte, kalan 60 km'sini 0,5 saatte alan bir aracın tüm yoldaki ortalama sürati kaç km/h'tir?",
  ["70","75","90","80","100"],3,5,"Ortalama sürat = toplam yol / toplam süre<br>= 120 km / (1 + 0,5) h = 80 km/h → D"),
 (None,None,"20 m/s hızla giden bir araç sabit ivmeyle yavaşlayarak 40 m'de duruyor. Aracın ivmesinin büyüklüğü kaç m/s²'dir?",
  ["2","4","5","8","10"],2,5,"Son hız² = İlk hız² − 2·a·x → 0 = 20² − 2·a·40<br>400 = 80·a → a = 5 m/s² → C"),
]
P2=[
 (k1(0),k1(1),"Sürtünmesiz yatay düzlemde duran 4 kg kütleli cisme şekildeki yatay kuvvetler etki ediyor. Cismin ivmesinin büyüklüğü ve yönü nedir?",
  ["2,5 m/s², sağa","5 m/s², sağa","5 m/s², sola","10 m/s², sağa","7,5 m/s², sağa"],1,3,"Net kuvvet = 30 − 10 = 20 N (sağa)<br>İvme: a = Fnet / m = 20 / 4 = 5 m/s², sağa → B"),
 (k2(0),k2(1),"5 kg kütleli cisim yatay 40 N kuvvetle çekiliyor. Yüzey ile cisim arasındaki kinetik sürtünme katsayısı 0,4'tür. Cismin ivmesi kaç m/s²'dir? (g = 10 m/s²)",
  ["2","3","6","4","8"],3,5,"Sürtünme kuvveti = k·m·g = 0,4·5·10 = 20 N<br>Net kuvvet = 40 − 20 = 20 N → a = 20/5 = 4 m/s² → D"),
 (None,None,"Newton'un 3. yasasına (etki-tepki ilkesi) göre;<br>I. Etki ve tepki kuvvetleri farklı cisimlere etki eder.<br>II. Etki ve tepki kuvvetleri birbirini dengeler.<br>III. Etki ve tepki kuvvetlerinin büyüklükleri eşit, yönleri zıttır.<br>yargılarından hangileri doğrudur?",
  ["Yalnız I","Yalnız II","I ve III","II ve III","I, II ve III"],2,3,"I. Doğru  III. Doğru<br>II. Yanlış: farklı cisimlere etki ettikleri için birbirini dengelemez → C"),
 (None,None,"Hızla giden bir otobüs aniden fren yaptığında ayakta duran yolcuların öne doğru savrulması aşağıdakilerden hangisiyle açıklanır?",
  ["Eylemsizlik ilkesi (Newton'un 1. yasası)","Etki-tepki ilkesi (Newton'un 3. yasası)","Kütle çekim kuvveti","Sürtünme kuvvetinin artması","Yolcuların ağırlığının artması"],0,1,"Cisimler hareket durumlarını korumak ister. Otobüs yavaşlarken yolcu hareketine devam eder → A"),
 (k5(0),k5(1),"Sürtünmesiz yatay düzlemde birbirine değen 3 kg ve 2 kg kütleli bloklar, 20 N'luk yatay kuvvetle itiliyor. Blokların birbirine uyguladığı temas kuvveti kaç N'dur?",
  ["12","4","16","20","8"],4,5,"Ortak ivme: a = 20 / (3 + 2) = 4 m/s²<br>Temas kuvveti yalnız 2 kg'ı iter: N = 2·4 = 8 N → E"),
 (k6(0),k6(1),"Sürtünmesiz yatay düzlemde iple bağlı 2 kg ve 3 kg kütleli cisimler 25 N'luk yatay kuvvetle çekiliyor. İpteki gerilme kuvveti kaç N'dur?",
  ["5","10","15","20","25"],1,5,"Ortak ivme: a = 25 / (2 + 3) = 5 m/s²<br>İp yalnız 2 kg'ı çeker: T = 2·5 = 10 N → B"),
 (None,None,"Yatay düzlemde duran 10 kg kütleli cisme yatay 30 N kuvvet uygulanıyor. Statik sürtünme katsayısı 0,5, kinetik sürtünme katsayısı 0,3'tür. Buna göre aşağıdakilerden hangisi doğrudur? (g = 10 m/s²)",
  ["Hareket eder, sürtünme kuvveti 30 N","Hareket etmez, sürtünme kuvveti 50 N","Hareket eder, sürtünme kuvveti 50 N","Hareket etmez, sürtünme kuvveti 30 N","Hareket etmez, sürtünme kuvveti 0"],3,2,"En büyük statik sürtünme = 0,5·10·10 = 50 N. 30 N &lt; 50 N → cisim hareket etmez; statik sürtünme uygulanan kuvvete eşittir: 30 N → D"),
 (k8(0),k8(1),"K ve L cisimlerine etki eden net kuvvetin ivmeye bağlı grafiği şekildeki gibidir. K'nin kütlesinin L'nin kütlesine oranı (mK / mL) kaçtır?",
  ["1/4","2","1/2","1","4"],2,5,"F–a grafiğinde eğim = kütle<br>mK = 12/4 = 3 kg, mL = 12/2 = 6 kg → mK/mL = 1/2 → C"),
]
P1=[P1[0],P1[1],P1[4],P1[5],P1[2],P1[3],P1[6],P1[7]]
PAGES=[("Hareket — Değerlendirme Testi","Konum, Hız, İvme, Serbest Düşme ve Hareket Grafiklerinin Yorumlanması",NAVY,P1),
       ("Kuvvet — Değerlendirme Testi","Newton'un Hareket Yasaları, Net Kuvvet, Sürtünme ve İp Gerilmesi","#0b6b3a",P2)]
L="ABCDE"
def qhtml(i,q,sol):
    fig,sfig,stem,opts,ans,cols,stxt=q
    h=f'<div class="q"><div class="num">{i}.</div>'
    if fig:
        h+=f'<div class="figs"><div><div class="box">{fig}</div><div class="cap">Soru Şekli</div></div><div><div class="box grid">{sfig if sol else ""}</div><div class="cap">Çözüm Alanı</div></div></div>'
    h+=f'<p class="stem">{stem}</p><div class="opts c{cols}">'
    for k,o in enumerate(opts):
        h+=f'<span><b class="{"ans" if (sol and k==ans) else ""}">{L[k]})</b> {o}</span>'
    h+='</div>'
    if not fig:
        h+=f'<div class="wide grid">{"<div class=solin>"+stxt+"</div>" if sol else ""}</div><div class="cap">Çözüm Alanı</div>'
    else:
        h+=f'<div class="sol" style="visibility:{"visible" if sol else "hidden"}">{stxt}</div>'
    return h+'</div>'
def page(title,konu,col,qs,safak,sol):
    h=f'<section class="page" style="--c:{col}"><header><div><h1>{title}</h1><div class="konu">Konu: {konu}</div></div>'
    if safak: h+='<div class="safak">Şafak Hoca</div>'
    h+='</header><div class="cols"><div class="col">'
    for i in range(4): h+=qhtml(i+1,qs[i],sol)
    h+='</div><div class="col">'
    for i in range(4,8): h+=qhtml(i+1,qs[i],sol)
    return h+'</div></div></section>'
CSS=f"""
@page{{size:A4;margin:0}} *{{box-sizing:border-box}}
body{{margin:0;font-family:'Liberation Sans',Arial,sans-serif;color:#1e293b}}
.page{{width:210mm;height:297mm;overflow:hidden;padding:11mm 13mm 9mm 13mm;page-break-after:always;display:flex;flex-direction:column}}
header{{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1.2mm solid var(--c);padding-bottom:2mm;margin-bottom:3mm}}
h1{{margin:0;font-size:19pt;color:#0f172a}} .konu{{font-size:10pt;color:#475569;margin-top:1mm}}
.safak{{border:1.6px solid var(--c);color:var(--c);font-weight:bold;font-size:12pt;padding:1.2mm 3mm;border-radius:2mm}}
.cols{{flex:1;display:grid;grid-template-columns:1fr 1fr;column-gap:7mm;position:relative}}
.cols:before{{content:"";position:absolute;left:50%;top:0;bottom:0;border-left:1px solid #94a3b8}}
.col{{display:flex;flex-direction:column;justify-content:space-between}}
.q{{position:relative;padding-left:6mm;border-bottom:1px dashed #cbd5e1;padding-bottom:1.5mm}}
.num{{position:absolute;left:0;top:0;font-weight:bold;color:var(--c);font-size:11pt}}
.figs{{display:flex;gap:2.5mm}} .box{{width:40mm;height:28.3mm;border:1px solid #94a3b8;background:#fff}}
.box svg{{width:100%;height:100%;display:block}}
.grid{{background-image:linear-gradient(#dbe2ea 1px,transparent 1px),linear-gradient(90deg,#dbe2ea 1px,transparent 1px);background-size:5mm 5mm;background-position:-1px -1px}}
.box.grid svg{{background:rgba(255,255,255,.85)}}
.cap{{text-align:center;font-size:8.5pt;color:#94a3b8;margin-top:.5mm}}
.stem{{font-size:9.6pt;line-height:1.32;margin:1.2mm 0 1mm}}
.opts{{display:grid;font-size:9.4pt;row-gap:.8mm;column-gap:2mm}} .c5{{grid-template-columns:repeat(5,1fr)}} .c3{{grid-template-columns:repeat(3,auto)}} .c2{{grid-template-columns:1fr 1fr}} .c1{{grid-template-columns:1fr}}
.opts b{{display:inline-block;padding:0 .4mm}} .opts b.ans{{border:2px solid {RED};border-radius:50%;color:#0f172a}}
.sol{{color:{RED};font-size:8.2pt;font-weight:bold;line-height:1.3;margin-top:1mm;min-height:7mm}}
.wide{{width:100%;height:15mm;border:1px solid #94a3b8;margin-top:1.5mm;position:relative}}
.solin{{position:absolute;inset:1mm 1.5mm;color:{RED};font-size:8.4pt;font-weight:bold;line-height:1.35;background:rgba(255,255,255,.8)}}
"""
def build(safak,sol):
    return f'<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><style>{CSS}</style></head><body>'+"".join(page(*p,safak,sol) for p in PAGES)+'</body></html>'
import os
out=sys.argv[1]
for safak in (1,0):
    for sol in (0,1):
        n=f'{"SAFAK_HOCA_" if safak else ""}{"COZUMLU" if sol else "BOS"}'
        open(os.path.join(out,n+'.html'),'w').write(build(safak,sol))
