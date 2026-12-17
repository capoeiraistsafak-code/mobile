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

ORG="#ea7a1a"; GR2="#475569"
def ball(x,y,r=5,col=ORG,op=1): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}" stroke="#7c2d12" stroke-width="0.8" opacity="{op}"/>'
def bball(x,y,r=7): return ball(x,y,r)+f'<path d="M{x-r},{y} L{x+r},{y} M{x},{y-r} L{x},{y+r}" stroke="#7c2d12" stroke-width="0.8"/>'
def dsh(x1,y1,x2,y2,col="#64748b",w=1.4): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{col}" stroke-width="{w}" stroke-dasharray="4 3"/>'
def brk(x,y1,y2,lab,col=RED,sz=10,side=1):
    s=f'<path d="M{x},{y1+1} h{4*side} V{y2-1} h{-4*side}" fill="none" stroke="{col}" stroke-width="1.3"/>'
    return s+T(x+8*side,(y1+y2)/2+4,lab,col,sz,"start" if side>0 else "end")
def strobe(x,y0,u,n): return [y0+u*k*k for k in range(n+1)]
def path(d,col="#64748b",w=1.5,da="4 3"): return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-dasharray="{da}"/>'
# ---------------- PAGE 1
def f1(sol):
    ys=strobe(0,22,14,3); s=ground(150,8,232)+f'<rect x="40" y="18" width="34" height="132" fill="#e2e8f0" stroke="{NAVY}" stroke-width="1.6"/><rect x="36" y="12" width="42" height="8" fill="{NAVY}"/>'
    s+=dsh(110,ys[0],110,150)
    for k,y in enumerate(ys): s+=ball(110,y,5,"#dc2626")+T(96,y+4,f"{k} s","#0f172a",9,"end",False)
    labs=["5 m","?","?"] if not sol else ["5 m = h","15 m = 3h","25 m = 5h"]
    for k in range(3): s+=brk(124,ys[k],ys[k+1],labs[k],RED if (sol or k==0) else "#0f172a",9 if sol else 10)
    return svg(s)
def f2(sol):
    ys=strobe(0,24,7.8,4); s=ground(150,8,232)
    s+=f'<path d="M60,14 H110 V20" fill="none" stroke="{GR2}" stroke-width="5"/><rect x="52" y="8" width="10" height="12" fill="{GR2}"/>'
    for k,y in enumerate(ys): s+=f'<ellipse cx="110" cy="{y}" rx="4" ry="5.5" fill="#38bdf8" stroke="#0369a1" stroke-width="0.8"/>'
    s+=brk(80,ys[0],150,"3,2 m","#0f172a",10,-1)
    if sol:
        for k,l in enumerate(["h","3h","5h","7h"]): s+=brk(122,ys[k],ys[k+1],l,RED,10)
        s+=T(196,44,"16h = 3,2 m",RED,10)+T(196,60,"h = 0,2 m",RED,10)+T(196,76,"= 20 cm",RED,11)
    else: s+=brk(122,ys[0],ys[1],"?","#0f172a",11)
    return svg(s)
def f3(sol):
    s=f'<rect x="0" y="40" width="240" height="130" fill="#a16207" opacity="0.18"/><rect x="88" y="40" width="64" height="130" fill="#fff"/>'
    s+=f'<rect x="80" y="26" width="8" height="144" fill="#78716c"/><rect x="152" y="26" width="8" height="144" fill="#78716c"/><rect x="92" y="140" width="56" height="26" fill="#38bdf8" opacity="0.6"/>'
    s+=f'<circle cx="120" cy="30" r="5" fill="#facc15" stroke="#a16207"/>'
    ys=[30,30+27.5,140]
    s+=brk(166,ys[1],140,"son 1 s: 15 m","#0f172a",9)
    if sol: s+=brk(166,30,ys[1],"1. s: 5 m",RED,9)+T(40,90,"5 + 15",RED,10)+T(40,106,"= 20 m",RED,11)+T(40,122,"t = 2 s",RED,10)
    else: s+=T(40,100,"derinlik?","#0f172a",10)
    return svg(s)
def f4(sol):
    ys=strobe(0,22,4.0/1,3)  # up: positions from top: tepe at 22
    tops=[22,22+5*2.8,22+20*2.8,22+45*2.8]  # tepe, -5, -20, -45 (scale 2.8)
    s=ground(152,8,232)+f'<circle cx="60" cy="{tops[3]+8}" r="4" fill="#fde68a" stroke="#92400e"/>'+T(60,166,"atış","#0f172a",9)
    for y in tops: s+=ball(110,y,5)
    s+=arrow(98,tops[3],98,tops[0]+10,NAVY,"an",1.6)+T(110,12,"tepe","#0f172a",10)
    s+=brk(124,tops[2],tops[3],"1. s: 25 m","#0f172a",9)
    if sol: s+=brk(124,tops[1],tops[2],"15 m",RED,9)+brk(124,tops[0],tops[1],"5 m",RED,9)+T(205,60,"45 m çıkar",RED,10)+T(205,76,"3 s çıkış",RED,10)+T(205,92,"+3 s iniş",RED,10)+T(205,108,"= 6 s",RED,11)
    return svg(s)
def f5(sol):
    s=f'<ellipse cx="110" cy="18" rx="26" ry="9" fill="#475569"/><line x1="70" y1="8" x2="150" y2="8" stroke="#1f2937" stroke-width="2"/><line x1="110" y1="8" x2="110" y2="10" stroke="#1f2937" stroke-width="2"/><line x1="136" y1="18" x2="168" y2="14" stroke="#475569" stroke-width="4"/>'
    ys=strobe(0,32,7.4,4)
    for y in ys: s+=f'<rect x="104" y="{y-5}" width="12" height="10" fill="#b45309" stroke="#78350f"/>'
    s+=brk(124,ys[0],ys[1],"1. s","#0f172a",9)+brk(124,ys[3],ys[4],"4. s","#0f172a",9)
    if sol: s+=T(60,70,"5 m",RED,11)+T(60,140,"35 m",RED,11)+T(196,70,"h : 7h",RED,11)+T(196,90,"= 1/7",RED,12)
    return svg(s)
def f6(sol):
    s=ground(150,8,232)+f'<rect x="30" y="18" width="34" height="132" fill="#e2e8f0" stroke="{NAVY}" stroke-width="1.6"/>'+T(47,92,"45 m","#0f172a",10)
    s+=dsh(100,22,100,150)+ball(100,145,5,"#2563eb")+T(112,148,"1. top","#2563eb",9,"start")+ball(150,22+20*2.85,5,"#dc2626")+T(162,22+20*2.85+4,"2. top","#dc2626",9,"start")+dsh(150,22,150,150)
    s+=f'<line x1="64" y1="22" x2="160" y2="22" stroke="#94a3b8"/>'
    if sol: s+=brk(186,22,79,"2 s: 20 m",RED,9)+brk(186,79,150,"25 m",RED,11)
    else: s+=brk(186,79,150,"?","#0f172a",12)
    return svg(s)
def f7(sol):
    s=ground(152,8,232)+f'<rect x="112" y="40" width="16" height="112" fill="#92400e"/><circle cx="120" cy="40" r="34" fill="#16a34a" opacity="0.85"/><circle cx="96" cy="60" r="22" fill="#22c55e" opacity="0.85"/><circle cx="146" cy="58" r="22" fill="#22c55e" opacity="0.85"/>'
    s+=f'<line x1="150" y1="122" x2="184" y2="122" stroke="#92400e" stroke-width="5"/><circle cx="184" cy="128" r="5" fill="#dc2626"/><circle cx="96" cy="32" r="5" fill="#dc2626"/>'
    s+=brk(196,128,152,"h → 1 s","#0f172a",9)+brk(60,32,152,"4h","#0f172a",11,-1)
    if sol: s+=T(46,20,"t ∝ √h",RED,10)+T(206,20,"√4 · 1 s = 2 s",RED,10)
    return svg(s)
def f8(sol):
    s=f'<line x1="120" y1="6" x2="120" y2="166" stroke="#94a3b8"/>'
    for x0,name,g in ((10,"Dünya","g"),(130,"Gezegen X","g/4")):
        s+=f'<line x1="{x0}" y1="150" x2="{x0+100}" y2="150" stroke="#1f2937" stroke-width="2"/>'+T(x0+50,166,name,"#0f172a",10)+ball(x0+40,36,5,"#7c3aed")+dsh(x0+40,42,x0+40,150)
        s+=brk(x0+56,36,150,"h","#0f172a",11)+T(x0+18,30,g,NAVY,10)
    s+=T(64,100,"2 s","#0f172a",10)+T(184,100,"?" if not sol else "4 s","#0f172a" if not sol else RED,12)
    if sol: s+=T(120,16,"h = ½·g·t² → t ∝ 1/√g → t = 2·√4",RED,9)
    return svg(s)
# ---------------- PAGE 2
def hoop(x,y): return f'<rect x="{x+18}" y="{y-26}" width="4" height="{150-y+26}" fill="#64748b"/><rect x="{x+12}" y="{y-28}" width="4" height="24" fill="#334155"/><line x1="{x-12}" y1="{y}" x2="{x+12}" y2="{y}" stroke="#dc2626" stroke-width="3"/><path d="M{x-11},{y} L{x-6},{y+12} L{x+6},{y+12} L{x+11},{y}" fill="none" stroke="#94a3b8"/>'
def p1(sol):
    s=ground(150,8,232)+hoop(196,92)+bball(30,92)+path("M30,92 Q113,-6 196,92")+arrow(30,92,30+40*0.6,92-40*0.8,NAVY,"an",2.4)+T(66,58,"10 m/s",NAVY,10,"start")+T(46,90,"53°","#0f172a",9)
    s+=f'<line x1="30" y1="92" x2="196" y2="92" stroke="#94a3b8" stroke-dasharray="2 3"/>'
    if sol: s+=T(113,112,"vx = 6, vy = 8 m/s",RED,10)+T(113,127,"t = 2·8/10 = 1,6 s",RED,10)+T(113,142,"x = 6·1,6 = 9,6 m",RED,10)
    else: s+=T(113,120,"x = ?","#0f172a",11)
    return svg(s)
def p2(sol):
    s=f'<rect x="0" y="150" width="240" height="20" fill="#86efac"/>'+ground(150,0,240)+f'<path d="M206,150 V100 H236" fill="none" stroke="#e5e7eb" stroke-width="4"/><path d="M206,100 H236" stroke="#94a3b8"/>'
    s+=ball(20,145,6,"#fff")+path("M20,145 Q110,-30 200,145")+arrow(20,145,20+42*0.8,145-42*0.6,NAVY,"an",2.4)+T(52,104,"25 m/s",NAVY,10,"start")+T(40,142,"37°","#0f172a",9)
    if sol: s+=T(115,100,"vx = 20, vy = 15 m/s",RED,10)+T(115,116,"t = 2·15/10 = 3 s",RED,10)+T(115,132,"x = 20·3 = 60 m",RED,10)
    return svg(s)
def p3(sol):
    s=ground(152,8,232)+f'<path d="M14,20 L58,20 L66,14 L66,26 Z" fill="#475569"/><path d="M30,20 L40,8 L46,20 Z" fill="#334155"/>'
    pts=[(40+38*k, 28+7.8*k*k) for k in range(5)]
    for x,y in pts: s+=f'<rect x="{x-5}" y="{y-4}" width="10" height="8" fill="#b45309" stroke="#78350f"/>'
    s+=T(196,146,"✕ hedef","#dc2626",10)+arrow(68,20,104,20,NAVY,"an",2)+T(88,13,"50 m/s",NAVY,9)+brk(24,28,152,"80 m","#0f172a",10,1)
    if sol: s+=T(44,124,"80 = 5t² → t = 4 s",RED,10,"start")+T(44,140,"x = 50·4 = 200 m",RED,10,"start")+f'<line x1="40" y1="160" x2="192" y2="160" stroke="{RED}" stroke-width="1.6" marker-end="url(#ar)"/>'
    return svg(s)
def p4(sol):
    s=ground(152,8,232)+f'<rect x="10" y="22" width="56" height="6" fill="#92400e"/><rect x="14" y="28" width="5" height="124" fill="#92400e"/><rect x="58" y="28" width="5" height="124" fill="#92400e"/>'
    pts=[(66+38*k, 16+8.5*k*k) for k in range(5)]
    for k,(x,y) in enumerate(pts): s+=ball(x,y,5,"#3b82f6")+T(x+8,y-4,f"{k}","#0f172a",8,"start")
    s+=T(150,32,"0,1 s aralıklarla","#0f172a",9)+T(36,96,"h = ?","#0f172a",10)
    s+=f'<line x1="66" y1="160" x2="104" y2="160" stroke="#0f172a" stroke-width="1.2"/>'+T(85,168,"20 cm","#0f172a",8)
    if sol: s+=T(112,100,"5+15+25+35",RED,10)+T(112,115,"h = 80 cm",RED,10)+T(112,132,"vx = 0,2/0,1",RED,10)+T(112,147,"= 2 m/s",RED,10)
    return svg(s)
def p5(sol):
    s=f'<rect x="0" y="150" width="240" height="20" fill="#86efac"/>'+ground(150,0,240)+f'<line x1="200" y1="150" x2="200" y2="112" stroke="#334155" stroke-width="2"/><path d="M200,112 L222,118 L200,124 Z" fill="#dc2626"/>'
    s+=ball(20,146,4,"#fff")+path("M20,146 Q110,-50 200,146")+arrow(20,146,20+40*0.6,146-40*0.8,NAVY,"an",2.4)+T(46,110,"25 m/s",NAVY,10,"start")+T(38,143,"53°","#0f172a",9)
    if sol: s+=T(115,100,"vx = 15, vy = 20 m/s",RED,10)+T(115,116,"t = 4 s → x = 60 m",RED,10)+T(115,132,"hmax = 20²/20 = 20 m",RED,10)
    return svg(s)
def p6(sol):
    s=f'<rect x="0" y="150" width="240" height="20" fill="#86efac"/>'+ground(150,0,240)+f'<path d="M6,150 Q16,140 22,146" stroke="#16a34a" stroke-width="5" fill="none"/>'
    s+=path("M22,146 Q120,-40 218,146","#0ea5e9",3,"2 4")+arrow(22,146,22+40*0.6,146-40*0.8,NAVY,"an",2.4)+T(48,108,"20 m/s",NAVY,10,"start")+T(40,143,"53°","#0f172a",9)
    s+=dsh(120,54,120,150,"#94a3b8")+T(128,100,"hmax = ?" if not sol else "","#0f172a",10,"start")
    if sol: s+=T(120,30,"vy = 20·0,8 = 16 m/s",RED,10)+T(170,100,"h = 16²/20",RED,10)+T(170,116,"= 12,8 m",RED,10)
    return svg(s)
def p7(sol):
    s=f'<path d="M0,40 L70,58 L70,170 L0,170 Z" fill="#e0f2fe" stroke="#0ea5e9" stroke-width="1.6"/>'+ground(150,70,240)+f'<rect x="70" y="150" width="170" height="20" fill="#e0f2fe"/>'
    s+=f'<circle cx="64" cy="48" r="5" fill="#dc2626"/><line x1="56" y1="56" x2="74" y2="58" stroke="#1f2937" stroke-width="2"/>'+arrow(74,52,112,52,NAVY,"an",2.2)+T(94,45,"15 m/s",NAVY,9)
    s+=path("M70,54 Q140,54 168,150")+brk(64,58,150,"20 m","#0f172a",10,-1)
    if sol: s+=T(186,70,"t = 2 s",RED,10)+T(186,86,"vy = 20 m/s",RED,10)+T(186,102,"v = √(15²+20²)",RED,9)+T(186,118,"= 25 m/s",RED,11)
    return svg(s)
def p8(sol):
    s=ground(150,8,232)+hoop(200,70)+bball(26,120)+path("M26,120 Q113,8 200,70")+arrow(26,120,26+40*0.6,120-40*0.8,NAVY,"an",2.4)+T(54,86,"10 m/s",NAVY,10,"start")+T(44,118,"53°","#0f172a",9)
    s+=bball(102,66,6)+T(102,52,"tepe","#0f172a",9)
    if sol: s+=arrow(110,66,140,66,RED,"ar",2)+T(150,48,"v = vx = 6 m/s",RED,10)+T(102,140,"h = 8²/20 = 3,2 m",RED,10)+dsh(102,72,102,120,RED)
    return svg(s)
G="(g = 10 m/s²)"
P1=[
 (f1(0),f1(1),"Ali kulenin tepesinden bir elmayı serbest bırakıyor. Fotoğraf makinesi elmayı her 1 saniyede bir çekiyor. Elma 1. saniyede 5 m düştüğüne göre 3. saniye içinde (2–3 s arası) kaç m düşer? "+G,
  ["15","20","25","35","45"],2,5,"Eşit sürelerde alınan yollar h, 3h, 5h, 7h oranındadır.<br>h = 5 m → 3. saniyede 5h = 25 m → C"),
 (f2(0),f2(1),"Bir musluktan su damlaları eşit zaman aralıklarıyla damlıyor. Şekildeki anda 1. damla yere değerken 5. damla musluktan kopuyor. Musluk yerden 3,2 m yüksekte ise en üstteki iki damla arası kaç cm'dir?",
  ["10","20","40","60","80"],1,5,"Aralıklar yukarıdan aşağı h, 3h, 5h, 7h → toplam 16h = 3,2 m<br>h = 0,2 m = 20 cm → B"),
 (f3(0),f3(1),"Ayşe dilek kuyusuna bir bozuk para bırakıyor. Para suya düşmeden önceki son 1 saniyede 15 m yol alıyor. Kuyunun ağzından su yüzeyine uzaklık kaç m'dir? "+G,
  ["20","45","15","80","25"],0,5,"1. saniye h = 5 m, son saniye 15 m = 3h → toplam 2 s sürmüş<br>Derinlik = 5 + 15 = 20 m → A"),
 (f4(0),f4(1),"Zeynep topu düşey yukarı atıyor. Top ilk 1 saniyede 25 m yükseliyor. Top kaç m yükselir ve atıldıktan kaç saniye sonra Zeynep'in eline geri döner? "+G,
  ["45 m, 3 s","45 m, 6 s","25 m, 6 s","30 m, 6 s","90 m, 6 s"],1,3,"Çıkışta alınan yollar 25, 15, 5 m (5h, 3h, h) → 3 s'de 45 m çıkar<br>İnişi de 3 s sürer → 6 s sonra elinde → B"),
 (f5(0),f5(1),"Havada asılı duran bir helikopterden yardım kolisi serbest bırakılıyor. Kolinin 1. saniyede aldığı yolun 4. saniyede aldığı yola oranı kaçtır?",
  ["1/4","1/3","1/16","1/5","1/7"],4,5,"Ardışık saniyelerde alınan yollar: h, 3h, 5h, 7h<br>1. saniye / 4. saniye = h / 7h = 1/7 → E"),
 (f6(0),f6(1),"Ece 45 m yüksekliğindeki kuleden bir top bırakıyor. 1 s sonra Can aynı noktadan ikinci topu bırakıyor. Birinci top yere çarptığı anda iki top arası kaç m'dir? "+G,
  ["5","15","20","25","45"],3,5,"1. top: 45 = 5t² → t = 3 s. O anda 2. top 2 s düşmüş: 5·2² = 20 m<br>Aradaki uzaklık = 45 − 20 = 25 m → D"),
 (f7(0),f7(1),"Ağacın alt dalındaki elma yere 1 s'de düşüyor. Yerden yüksekliği bunun 4 katı olan üst daldaki elma yere kaç saniyede düşer? (Hava direnci önemsiz)",
  ["2","4","√2","8","16"],0,5,"h = ½·g·t² → t, √h ile orantılı<br>Yükseklik 4 katı → süre √4 = 2 katı → 2 s → A"),
 (f8(0),f8(1),"Bir astronot Dünya'da h yüksekliğinden bıraktığı topun 2 s'de düştüğünü görüyor. Çekim ivmesi Dünya'nınkinin 1/4'ü olan X gezegeninde aynı yükseklikten bırakılan top kaç saniyede düşer?",
  ["1","2","8","4","16"],3,5,"h = ½·g·t² → aynı h için t, 1/√g ile orantılı<br>g 4'te 1 → süre 2 katı → 2·2 = 4 s → D"),
]
P2=[
 (p1(0),p1(1),"Basketbolcu topu yatayla 53° açıyla 10 m/s hızla atıyor. Top, atıldığı yükseklikteki potaya giriyor. Pota oyuncudan yatayda kaç m uzaktadır? (sin53° = 0,8; cos53° = 0,6; g = 10 m/s²)",
  ["4,8","6","8","9,6","12"],3,5,"vx = 10·0,6 = 6 m/s, vy = 10·0,8 = 8 m/s → uçuş süresi = 2·8/10 = 1,6 s<br>x = 6·1,6 = 9,6 m → D"),
 (p2(0),p2(1),"Kaleci yerdeki topa yatayla 37° açıyla 25 m/s hızla vuruyor. Top kaç saniye havada kalır ve kaç m uzağa düşer? (sin37° = 0,6; cos37° = 0,8; g = 10 m/s²)",
  ["1,5 s, 30 m","3 s, 60 m","3 s, 45 m","6 s, 120 m","2 s, 40 m"],1,3,"vx = 25·0,8 = 20 m/s, vy = 25·0,6 = 15 m/s<br>t = 2·15/10 = 3 s, x = 20·3 = 60 m → B"),
 (p3(0),p3(1),"80 m yükseklikte 50 m/s hızla yatay uçan bir uçak yardım kolisi bırakacak. Kolinin hedefe düşmesi için uçak hedefe yatayda kaç m kala koliyi bırakmalıdır? "+G,
  ["100","150","200","250","400"],2,5,"Düşey: 80 = ½·10·t² → t = 4 s<br>Yatay: x = 50·4 = 200 m önce bırakılmalı → C"),
 (p4(0),p4(1),"Masadan yatay fırlayan misketin 0,1 s aralıklarla çekilen fotoğrafları şekildeki gibidir. Misket 4. fotoğrafta yere değiyor. Masanın yüksekliği ve misketin yatay hızı nedir? "+G,
  ["80 cm, 2 m/s","80 cm, 0,5 m/s","40 cm, 2 m/s","160 cm, 2 m/s","80 cm, 20 m/s"],0,3,"Düşeyde her 0,1 s'de 5, 15, 25, 35 cm (h, 3h, 5h, 7h) → h = 80 cm<br>Yatayda her 0,1 s'de 20 cm → vx = 0,2/0,1 = 2 m/s → A"),
 (p5(0),p5(1),"Golfçü topa yatayla 53° açıyla 25 m/s hızla vuruyor; top aynı seviyedeki deliğe giriyor. Deliğin uzaklığı ve topun çıktığı en büyük yükseklik nedir? (sin53° = 0,8; cos53° = 0,6; g = 10 m/s²)",
  ["60 m, 40 m","60 m, 20 m","30 m, 20 m","80 m, 20 m","120 m, 45 m"],1,3,"vx = 15 m/s, vy = 20 m/s → t = 4 s → x = 15·4 = 60 m<br>hmax = vy²/(2g) = 400/20 = 20 m → B"),
 (p6(0),p6(1),"Bahçe hortumundan çıkan su yatayla 53° açıyla 20 m/s hızla fışkırıyor. Suyun çıkabildiği en büyük yükseklik kaç m'dir? (sin53° = 0,8; g = 10 m/s²)",
  ["6,4","16","20","25,6","12,8"],4,5,"vy = 20·0,8 = 16 m/s<br>hmax = vy²/(2g) = 256/20 = 12,8 m → E"),
 (p7(0),p7(1),"Kayakçı 20 m yükseklikteki rampanın ucundan 15 m/s hızla yatay fırlıyor. Kayakçı yere kaç m/s hızla değer? "+G,
  ["15","20","25","35","30"],2,5,"20 = 5t² → t = 2 s; vy = 10·2 = 20 m/s; vx = 15 m/s<br>v = √(15² + 20²) = √625 = 25 m/s → C"),
 (p8(0),p8(1),"Basketbolcu topu yatayla 53° açıyla 10 m/s hızla atıyor. Top tepe noktasındayken hızı kaç m/s'dir ve atıldığı noktadan kaç m yüksektedir? (sin53° = 0,8; cos53° = 0,6; g = 10 m/s²)",
  ["0, 3,2 m","8 m/s, 3,2 m","6 m/s, 6,4 m","6 m/s, 3,2 m","10 m/s, 5 m"],3,3,"Tepede vy = 0, v = vx = 10·0,6 = 6 m/s<br>h = vy²/(2g) = 8²/20 = 3,2 m → D"),
]
PAGES=[("Serbest Düşme — Değerlendirme Testi","Serbest Düşme, Düşey Atış ve Eşit Zaman Aralıklarında Alınan Yollar (h, 3h, 5h, 7h)",NAVY,P1),
       ("İki Boyutta Sabit İvmeli Hareket Testi","Yatay ve Eğik Atış: Basketbol, Futbol, Golf ve Günlük Hayattan Atışlar","#0b6b3a",P2)]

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
header{{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1.2mm solid var(--c);padding-bottom:2mm;margin-bottom:2.2mm}}
h1{{margin:0;white-space:nowrap;font-size:19pt;color:#0f172a}} .konu{{font-size:10pt;color:#475569;margin-top:1mm}}
.safak{{white-space:nowrap;border:1.6px solid var(--c);color:var(--c);font-weight:bold;font-size:12pt;padding:1.2mm 3mm;border-radius:2mm}}
.cols{{flex:1;display:grid;grid-template-columns:1fr 1fr;column-gap:7mm;position:relative}}
.cols:before{{content:"";position:absolute;left:50%;top:0;bottom:0;border-left:1px solid #94a3b8}}
.col{{display:flex;flex-direction:column;justify-content:space-between}}
.q{{position:relative;padding-left:6mm;border-bottom:1px dashed #cbd5e1;padding-bottom:1.5mm}}
.num{{position:absolute;left:0;top:0;font-weight:bold;color:var(--c);font-size:11pt}}
.figs{{display:flex;gap:2.5mm}} .box{{width:36.5mm;height:25.85mm;border:1px solid #94a3b8;background:#fff}}
.box svg{{width:100%;height:100%;display:block}}
.grid{{background-image:linear-gradient(#dbe2ea 1px,transparent 1px),linear-gradient(90deg,#dbe2ea 1px,transparent 1px);background-size:5mm 5mm;background-position:-1px -1px}}
.box.grid svg{{background:rgba(255,255,255,.85)}}
.cap{{text-align:center;font-size:8.5pt;color:#94a3b8;margin-top:.5mm}}
.stem{{font-size:9.2pt;line-height:1.27;margin:1mm 0 .8mm}}
.opts{{display:grid;font-size:9.1pt;row-gap:.8mm;column-gap:2mm}} .c5{{grid-template-columns:repeat(5,1fr)}} .c3{{grid-template-columns:repeat(3,auto)}} .c2{{grid-template-columns:1fr 1fr}} .c1{{grid-template-columns:1fr}}
.opts b{{display:inline-block;padding:0 .4mm}} .opts b.ans{{border:2px solid {RED};border-radius:50%;color:#0f172a}}
.sol{{color:{RED};font-size:7.8pt;font-weight:bold;line-height:1.25;margin-top:.8mm;min-height:6mm}}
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
