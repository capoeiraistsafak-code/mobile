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

import math
# ---------- PAGE 1: SERBEST DÜŞME
def dash(x1,y1,x2,y2,col=RED,w=1.6): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{col}" stroke-width="{w}" stroke-dasharray="4 3"/>'
def s1(sol):
    s,fx,fy=axes(4,0,40,"t(s)","v(m/s)",range(0,5),range(0,41,10))
    if sol: s+=area([(0,0),(3,30),(3,0)],fx,fy,"#3b82f6")
    s+=poly([(0,0),(3,30)],fx,fy)+f'<circle cx="{fx(3)}" cy="{fy(30)}" r="3" fill="{NAVY}"/>'
    s+=T(fx(3)+4,fy(30)-6,"yere çarpma","#475569",9,"start",False)
    if sol: s+=T(fx(2.1),fy(8),"45 m",RED,12)+T(fx(1.4),fy(33),"h = alan = ½·3·30",RED,9)
    return svg(s)
def s2(sol):
    s,fx,fy=axes(6,-30,30,"t(s)","v(m/s)",range(0,7),[-30,-20,-10,10,20,30])
    if sol: s+=area([(0,0),(0,30),(3,0)],fx,fy,"#3b82f6")+area([(3,0),(6,-30),(6,0)],fx,fy,"#f59e0b")
    s+=poly([(0,30),(6,-30)],fx,fy)
    if sol: s+=T(fx(1),fy(7),"+45",RED,11)+T(fx(5),fy(-8),"−45",RED,11)+T(fx(3)+3,fy(4)-6,"t = 3 s tepe",RED,9,"start")
    return svg(s)
def lim(vl,t): return vl*(1-math.exp(-10*t/vl))
def s3(sol):
    s,fx,fy=axes(8,0,50,"t(s)","v(m/s)",range(0,9),range(0,51,10))
    for vl,c,n in ((20,NAVY,"K"),(40,GRN,"L")):
        s+=f'<line x1="{fx(0)}" y1="{fy(vl)}" x2="{fx(8)}" y2="{fy(vl)}" stroke="#64748b" stroke-width="1" stroke-dasharray="3 3"/>'
        s+=poly([(t/10,lim(vl,t/10)) for t in range(0,81)],fx,fy,c)+T(fx(7.6),fy(vl)-5,n,c,12)
    if sol: s+=T(fx(4),fy(47),"Limit hızda: m·g = k·v²",RED,10)+T(fx(5.2),fy(8),"mK/mL = 20²/40² = 1/4",RED,10)
    return svg(s)
def s4(sol):
    s,fx,fy=axes(4,0,50,"t(s)","v(m/s)",range(0,5),range(0,51,10))
    if sol: s+=area([(0,0),(0,10),(3,40),(3,0)],fx,fy,"#3b82f6")
    s+=poly([(0,10),(3,40)],fx,fy)+f'<circle cx="{fx(3)}" cy="{fy(40)}" r="3" fill="{NAVY}"/>'
    if sol: s+=T(fx(1.7),fy(12),"75 m",RED,12)+T(fx(1.6),fy(46),"(10+40)/2·3 = 75",RED,9)
    return svg(s)
# ---------- PAGE 2: ATIŞLAR
def parab(x0,y0,x1,y1,xp,yp,n=40):
    # quadratic through (x0,y0) vertex-free generic: use bezier
    return f'M{x0},{y0} Q{xp},{yp} {x1},{y1}'
def a1(sol):
    s=ground(150,8,232)+f'<rect x="18" y="40" width="26" height="110" fill="#e2e8f0" stroke="{NAVY}" stroke-width="1.6"/>'
    s+=f'<circle cx="48" cy="34" r="6" fill="{NAVY}"/>'+arrow(54,34,98,34)+T(84,24,"v₀ = 15 m/s",NAVY,11)
    s+=f'<path d="M48,34 Q160,34 190,150" fill="none" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4 3"/>'
    s+=T(50,100,"h = 80 m","#0f172a",11,"start")+T(120,165,"x = ?","#0f172a",11)
    if sol: s=s.replace(T(120,165,"x = ?","#0f172a",11),"")+T(50,122,"80 = 5·t² → t = 4 s",RED,10,"start")+T(50,138,"x = 15·4 = 60 m",RED,11,"start")+f'<line x1="44" y1="160" x2="190" y2="160" stroke="{RED}" stroke-width="1.6" marker-end="url(#ar)"/>'
    return svg(s)
def a2(sol):
    s=ground(150,8,232)+f'<path d="M20,150 Q120,-10 220,150" fill="none" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4 3"/>'
    s+=arrow(20,150,20+70*0.8,150-70*0.6)+T(70,96,"v₀ = 50 m/s",NAVY,10,"start")+T(44,144,"37°","#0f172a",10)
    if sol:
        s+=arrow(20,150,76,150,RED,"ar",2.2)+T(60,163,"vx = 40",RED,9)+arrow(20,150,20,108,RED,"ar",2.2)+T(26,122,"vy = 30",RED,9,"start")
        s+=T(120,58,"Tepe: vy = 0, v = 40 m/s",RED,9)+T(120,44,"t = 30/10 = 3 s",RED,9)+T(120,30,"hmax = 30²/20 = 45 m",RED,9)
    return svg(s)
def a3(sol):
    s,fx,fy=axes(4,0,50,"t(s)","v(m/s)",range(0,5),range(0,51,10))
    if sol: s+=area([(0,0),(0,20),(4,20),(4,0)],fx,fy,"#3b82f6")+area([(0,0),(4,40),(4,0)],fx,fy,"#22c55e")
    s+=poly([(0,20),(4,20)],fx,fy,NAVY)+poly([(0,0),(4,40)],fx,fy,GRN)
    s+=T(fx(1),fy(20)-6,"vx",NAVY,11)+T(fx(3.3),fy(40)-4,"vy",GRN,11)
    if sol: s+=T(fx(1.2),fy(8),"x=80",RED,10)+T(fx(3.3),fy(28),"h=80",RED,10)
    return svg(s)
def a4(sol):
    s=ground(150,8,232)
    s+=f'<path d="M20,150 Q65,10 110,150" fill="none" stroke="{NAVY}" stroke-width="2.4"/>'+f'<path d="M20,150 Q110,10 200,150" fill="none" stroke="{GRN}" stroke-width="2.4"/>'
    s+=T(64,96,"K",NAVY,12)+T(170,100,"L",GRN,12)+f'<line x1="8" y1="80" x2="232" y2="80" stroke="#94a3b8" stroke-dasharray="3 3"/>'+T(226,74,"h","#0f172a",11)
    s+=T(110,164,"x","#0f172a",11)+T(200,164,"2x","#0f172a",11)
    if sol: s+=T(120,30,"Aynı h → aynı vy → aynı t",RED,10)+T(120,46,"x = vx·t → vxL = 2·vxK",RED,10)
    return svg(s)
G="(g = 10 m/s²)"
OPT3=["Yalnız I","I ve II","I ve III","II ve III","I, II ve III"]
P1=[
 (s1(0),s1(1),"Belli bir yükseklikten serbest bırakılan cismin yere çarpana kadarki hız-zaman grafiği şekildeki gibidir. Cisim kaç m yükseklikten bırakılmıştır? "+G,
  ["30","45","60","90","15"],1,5,"v–t grafiğinde alan = yer değiştirme: h = ½·3·30 = 45 m → B"),
 (s2(0),s2(1),"Yerden düşey yukarı atılan cismin hız-zaman grafiği şekildeki gibidir. Buna göre;<br>I. Maksimum yüksekliğe 3 s'de çıkar.<br>II. Çıkabildiği en büyük yükseklik 45 m'dir.<br>III. 6. saniyede atıldığı noktaya 30 m/s hızla döner.<br>yargılarından hangileri doğrudur? "+G,
  OPT3,4,3,"v = 0 anı tepe: t = 3 s; alan = ½·3·30 = 45 m; 3–6 s alanı −45 m → toplam 0, atıldığı noktaya 30 m/s ile döner → E"),
 (None,None,"Serbest bırakılan bir cisim yalnızca 3. saniye içinde (2. ve 3. saniyeler arası) kaç m yol alır? "+G,
  ["15","20","45","25","30"],3,5,"3 s'de: h = ½·10·3² = 45 m; 2 s'de: ½·10·2² = 20 m<br>3. saniyede alınan yol = 45 − 20 = 25 m → D"),
 (None,None,"Yerden 20 m/s hızla düşey yukarı atılan cismin çıkabildiği en büyük yükseklik ve havada kalma süresi nedir? "+G,
  ["20 m, 2 s","40 m, 4 s","20 m, 4 s","10 m, 2 s","40 m, 2 s"],2,3,"Çıkış süresi = 20/10 = 2 s → havada kalma = 4 s<br>hmax = v₀² / (2g) = 400/20 = 20 m → C"),
 (s3(0),s3(1),"Aynı şekil ve büyüklükteki K ve L cisimleri aynı yükseklikten serbest bırakılıyor. Hız-zaman grafikleri şekildeki gibidir. Hava direnci kuvveti k·v² olduğuna göre kütleler oranı mK/mL kaçtır?",
  ["1/2","4","2","1","1/4"],4,5,"Limit hızda net kuvvet sıfır: m·g = k·v² → m, v² ile orantılı<br>mK/mL = 20²/40² = 400/1600 = 1/4 → E"),
 (s4(0),s4(1),"Bir binanın tepesinden düşey aşağı atılan cismin yere çarpana kadarki hız-zaman grafiği şekildeki gibidir. Binanın yüksekliği kaç m'dir? "+G,
  ["75","60","90","45","120"],0,5,"Alan = yükseklik (yamuk): (10 + 40)/2 · 3 = 25·3 = 75 m → A"),
 (None,None,"40 m yüksekliğindeki bir binanın tepesinden 10 m/s hızla düşey aşağı atılan cisim yere kaç saniyede ve hangi hızla çarpar? "+G,
  ["1 s, 20 m/s","2 s, 30 m/s","2 s, 20 m/s","4 s, 40 m/s","3 s, 30 m/s"],1,3,"40 = 10t + 5t² → t² + 2t − 8 = 0 → t = 2 s<br>v = v₀ + g·t = 10 + 20 = 30 m/s → B"),
 (None,None,"Havası boşaltılmış bir tüpte aynı yükseklikten aynı anda serbest bırakılan tüy ve demir bilye için;<br>I. Yere aynı anda düşerler.<br>II. İvmeleri eşittir.<br>III. Kütlesi büyük olanın yere çarpma hızı daha büyüktür.<br>yargılarından hangileri doğrudur?",
  ["Yalnız I","Yalnız II","I ve II","I ve III","I, II ve III"],2,3,"Boşlukta yalnız ağırlık etki eder: a = g, kütleye bağlı değil → I ve II doğru<br>III yanlış: çarpma hızları eşittir → C"),
]
P2=[
 (a1(0),a1(1),"80 m yükseklikten 15 m/s hızla yatay atılan cisim, yere atıldığı noktadan yatayda kaç m uzağa düşer? "+G,
  ["45","60","30","80","120"],1,5,"Düşeyde serbest düşme: 80 = ½·10·t² → t = 4 s<br>Yatayda sabit hız: x = 15·4 = 60 m → B"),
 (a2(0),a2(1),"Yerden yatayla 37° açı yapacak şekilde 50 m/s hızla eğik atılan cisim için;<br>I. Maksimum yüksekliğe 3 s'de çıkar.<br>II. Çıkabildiği en büyük yükseklik 45 m'dir.<br>III. Tepe noktasında hızı sıfırdır.<br>yargılarından hangileri doğrudur? (sin37° = 0,6; cos37° = 0,8; g = 10 m/s²)",
  ["Yalnız I","Yalnız II","I ve III","I ve II","I, II ve III"],3,3,"vx = 40 m/s, vy = 30 m/s → t = 30/10 = 3 s, hmax = 30²/20 = 45 m<br>III yanlış: tepede v = vx = 40 m/s → D"),
 (None,None,"Yatayla 53° açı yapacak şekilde 50 m/s hızla eğik atılan cismin tepe noktasındaki hızı kaç m/s'dir? (sin53° = 0,8; cos53° = 0,6)",
  ["30","40","0","50","25"],0,5,"Tepe noktasında düşey hız sıfır, yatay hız değişmez:<br>v = vx = 50·cos53° = 50·0,6 = 30 m/s → A"),
 (None,None,"20 m yükseklikten 15 m/s hızla yatay atılan cisim yere kaç m/s hızla çarpar? "+G,
  ["15","25","35","30","20"],1,5,"20 = ½·10·t² → t = 2 s; vy = g·t = 20 m/s, vx = 15 m/s<br>v = √(15² + 20²) = √625 = 25 m/s → B"),
 (a3(0),a3(1),"Yatay atılan bir cismin hız bileşenlerinin (vx: yatay, vy: düşey) büyüklüklerinin yere çarpana kadarki zamana bağlı grafiği şekildeki gibidir. Cismin yatayda aldığı yol (x) ve atıldığı yükseklik (h) nedir?",
  ["x = 80 m, h = 80 m","x = 80 m, h = 160 m","x = 40 m, h = 80 m","x = 160 m, h = 80 m","x = 80 m, h = 40 m"],0,2,"Alan = yol: x = vx alanı = 20·4 = 80 m<br>h = vy alanı = ½·4·40 = 80 m → A"),
 (a4(0),a4(1),"Aynı noktadan eğik atılan K ve L cisimlerinin yörüngeleri şekildeki gibidir. Çıkabildikleri en büyük yükseklikler eşittir. Buna göre;<br>I. Havada kalma süreleri eşittir.<br>II. Atış hızlarının düşey bileşenleri eşittir.<br>III. L'nin hızının yatay bileşeni K'ninkinin 2 katıdır.<br>yargılarından hangileri doğrudur?",
  OPT3,4,3,"Aynı hmax → aynı vy → aynı uçuş süresi (I, II doğru)<br>x = vx·t ve xL = 2xK → vxL = 2vxK (III doğru) → E"),
 (None,None,"Aynı yükseklikten, aynı anda biri serbest bırakılan, diğeri yatay atılan iki cisim için;<br>I. Yere aynı anda düşerler.<br>II. Düşey hız bileşenleri her an eşittir.<br>III. Yere çarpma hızlarının büyüklükleri eşittir.<br>yargılarından hangileri doğrudur?",
  ["Yalnız I","Yalnız II","I ve II","I ve III","I, II ve III"],2,3,"Düşey hareketleri aynıdır → I ve II doğru<br>III yanlış: yatay atılanın vx'i de var, daha hızlı çarpar → C"),
 (None,None,"Aynı büyüklükte hızlarla, farklı açılarla eğik atılan iki cismin menzilleri eşittir. Atış açıları hangisi olabilir?",
  ["30° ve 45°","20° ve 80°","15° ve 45°","30° ve 60°","45° ve 60°"],3,3,"Menzil sin(2θ) ile orantılı; toplamı 90° olan açılarda eşittir:<br>sin60° = sin120° → 30° ve 60° → D"),
]
PAGES=[("Serbest Düşme — Değerlendirme Testi","Serbest Düşme, Düşey Atışlar, Limit Hız ve Hız-Zaman Grafiklerinin Yorumlanması",NAVY,P1),
       ("İki Boyutta Sabit İvmeli Hareket Testi","Yatay Atış, Eğik Atış, Hareketlerin Bağımsızlığı ve Hız Bileşenleri Grafikleri","#0b6b3a",P2)]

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
h1{{margin:0;white-space:nowrap;font-size:19pt;color:#0f172a}} .konu{{font-size:10pt;color:#475569;margin-top:1mm}}
.safak{{white-space:nowrap;border:1.6px solid var(--c);color:var(--c);font-weight:bold;font-size:12pt;padding:1.2mm 3mm;border-radius:2mm}}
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
