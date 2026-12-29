// Parça kataloğu: her parça kendi geometrisini, cıvatalarını ve önce sökülmesi gerekenleri bilir.
const CATS={motor:'Motor',elektrik:'Elektrik',sogutma:'Soğutma',aktarma:'Aktarma',egzoz:'Egzoz ve yakıt',yuruyen:'Yürüyen aksam',fren:'Fren',kaporta:'Kaporta',ic:'İç mekân'};
function carParts(c){
  const S=surf(c),L=[],{xF,xR,Ra,TH,TL,TR,thz}=S,hatch=c.rear=='hatch',pick=c.rear=='pickup',V8=c.eng!='I4',four=c.doors==4;
  const def=(id,type,name,cat,w,o,fn)=>L.push({id,type,name,cat,w,deps:[],bolts:[],out:[0,1,0],...o,fn});
  const n1=c.eng=='V6'?3:4,sp=.1,len=n1*sp+.03,half=len/2,ey=c.s+.155,ex=c.a0+.2+half,es=clamp((S.topY(ex+half)-.035-ey)/.475,.75,1.2);
  const EM=new THREE.Matrix4().makeTranslation(ex,ey,0).multiply(new THREE.Matrix4().makeScale(es,es,es));
  const banks=V8?[{a:-Math.PI/4,k:'l',n:'sol '},{a:Math.PI/4,k:'r',n:'sağ '}]:[{a:0,k:'',n:''}];
  const bm=b=>EM.clone().multiply(new THREE.Matrix4().makeRotationX(b.a));
  const cap=s=>s[0].toLocaleUpperCase('tr')+s.slice(1);
  const cx=i=>(i-(n1-1)/2)*sp;
  const radX=xF-c.ef*.35-.15-Math.max(0,c.rake)*.6, zb=c.W-c.tw-.24, hoodY=x=>S.topY(x)-.05;
  const sides=[[-1,'l','Sol'],[1,'r','Sağ']];

  // ---------- sabit gövde ----------
  def('govde','govde','Gövde ve şasi','kaporta',20,{fixed:1},B=>{
    const fy=c.s+.045,xb=xR+.1,fw=c.a0+.03,tw=.17;
    for(const[g]of sides){B.box('under',fw-xb,.02,c.W-.1-tw,(fw+xb)/2,fy,g*((c.W-.1+tw)/2),{b:.004});
      B.box('under',c.fa-c.ra-2*Ra-.02,.07,.08,(c.fa+c.ra)/2,c.s+.0,g*(c.W-.12),{b:.01});
      B.box('under',radX-fw+.1,.09,.06,(radX+fw)/2,c.s+.12,g*(zb-.03));
      B.box('under',c.fa-c.ra-1.0,.05,.07,(c.fa+c.ra)/2-.1,c.s+.01,g*.4);
      // çamurluk içi ve davlumbazlar
      for(const a of[c.fa,c.ra]){B.shell('liner',gridP(18,1,(u,v)=>{const an=u*Math.PI,r=Ra+.025;return V(a-r*Math.cos(an),Math.max(c.s,c.R+r*Math.sin(an)),g*lerp(zb,c.W-.045,v))}),{t:.006,c:V(a,c.R,g*c.W)});
        const w=new THREE.Shape();const r=Ra+.03;w.moveTo(-r,c.s-c.R);w.lineTo(-r,0);w.absarc(0,0,r,Math.PI,0,true);w.lineTo(r,c.s-c.R);w.closePath();
        B.plate('liner',w,.006,B.at(a,c.R,g*zb));
        B.cyl('steel',.07,.02,'y',a,c.R+Ra+.03,g*(zb+.07));}
      const wl=S.topY(radX)-.07-c.s-.1;B.box('paintIn',radX-fw,wl,.012,(radX+fw)/2,c.s+.1+wl/2,g*(zb-.004),{b:.003});
      B.box('paintIn',radX-fw+.05,.012,c.W-.13-zb,(radX+fw)/2,S.topY(radX)-.11,g*(zb+(c.W-.13-zb)/2),{b:.003,rz:-Math.atan2(S.topY(fw)-S.topY(radX),radX-fw)*.6});
      B.shell('black',gridP(40,2,(u,v)=>{const x=lerp(c.ra+Ra,c.fa-Ra,u);return V(x,lerp(c.s-.045,c.s+.012,v),g*(S.hw(x)*.93+.004-.02*(1-v)))}),{t:.02});
      // arka çamurluk
      const q0=four?c.d1:c.dm-.02;
      B.shell('paint',S.sidePanel(S.x1r,q0,g),{in:'under',t:.01});
      // direkler
      const pl=S.poly.map((p,i)=>{const a=S.poly[Math.max(0,i-1)],b=S.poly[Math.min(S.poly.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return[p[0],p[1],-dy/l,dx/l]});
      B.shell('paint',pl.map(p=>[0,.35,.7,1].map(t=>{const x=p[0]+p[2]*.055*t,y=Math.max(S.topY(clamp(x,c.b0,c.a0))-.02,p[1]+p[3]*.055*t);return V(x,y,g*(S.G(x,y)+.004*Math.sin(t*3)))})),{t:.02,in:'trim'});
      const bp=(x,w,k='trim')=>B.shell(k,gridP(2,10,(u,v)=>{const X=x+w*(u-.5),b=S.topY(X)-.03,y=lerp(b,S.roofAt(X)-.03,v);return V(X,y,g*(S.G(X,y)-.004))}),{t:.03});
      bp(c.dm,.09);
      const wr=four?c.d1+.02:c.dm-.03;
      if(!pick){const qx=c.qg?Math.max(c.b0+(c.b0-c.b1<-.2?.16:.1),c.b1-.12+(hatch?.06:0)):wr-.02;
        if(c.qg){bp(wr,.07);B.shell('glass',S.win(qx,wr-.03,g),{t:.004})}
        B.shell('paint',gridP(12,8,(u,v)=>{const x=lerp(c.b0+.005,qx,u),b=S.topY(x)-.03,y=lerp(b,Math.max(b+.004,S.roofAt(x)-.02),v);return V(x,y,g*(S.G(x,y)-.001))}),{t:.02,in:'trim'})}
      else bp(c.b0+.07,.14,'paint');
      if(c.clad)for(const a of[c.fa,c.ra])if(a==c.ra)B.shell('black',gridP(20,2,(u,v)=>{const an=u*Math.PI,r=lerp(Ra-.012,Ra+.055,v),x=a-r*Math.cos(an),y=c.R+r*Math.sin(an);return V(x,y,g*(S.sideZ(x,Math.min(y,S.topY(x)-.05))+.012))}),{t:.015});
      if(c.rails)B.tube('alu',[[c.a1-.1,c.H-.02,g*c.W*c.tum*.88],[c.a1-.2,c.H+.045,g*c.W*c.tum*.88],[(c.a1+c.b1)/2,c.H+.06,g*c.W*c.tum*.88],[c.b1+.2,c.H+.04,g*c.W*c.tum*.88],[c.b1+.1,c.H-.02,g*c.W*c.tum*.88]],.013);
    }
    // tünel, ateş duvarı, tavan, arka sac
    const th=ey+.19;B.shell('under',gridP(6,8,(u,v)=>{const a=v*Math.PI,x=lerp(c.ra+.35,fw,u),h=lerp(.1,th-fy,Math.pow(u,1.5));return V(x,fy+h*Math.pow(Math.sin(a),.6),-tw*Math.cos(a))}),{t:.008});
    const fs=new THREE.Shape(),wy=S.topY(fw)-.05;fs.moveTo(-c.W+.09,fy);fs.lineTo(-tw,fy);fs.lineTo(-tw*.8,th-.02);fs.lineTo(tw*.8,th-.02);fs.lineTo(tw,fy);fs.lineTo(c.W-.09,fy);fs.lineTo(c.W-.12,wy);fs.lineTo(-c.W+.12,wy);fs.closePath();
    B.plate('paintIn',fs,.012,B.at(fw,0,0,0,Math.PI/2));
    B.shell('black',gridP(24,3,(u,v)=>{const s=lerp(-.97,.97,u),x=c.a0+.09*(1-s*s)+lerp(-.02,.045,v);return V(x,S.topY(c.a0)-.016+.03*(1-s*s)-v*.012,s*(S.zE(c.a0)-.004))}),{t:.01});
    for(const z of[-.42,.12])B.box('black',.012,.012,.5,c.a0+.05,S.topY(c.a0)+.045,z+.1,{b:.004,rx:.03});
    const R0=S.top(1,0,1,20);B.shell('paint',R0,{t:.02,in:'cloth'});
    if(c.stripe)for(const g of[-1,1])B.shell('stripe',gridP(16,2,(u,v)=>{const p=S.top(1,u,u+1e-4,1)[0][Math.round(10+g*(1+v*3))];return p.clone()}),{t:0,off:.002});
    B.box('under',.03,.2,2*zb,radX+.075,c.s+.14,0);B.box('paintIn',.04,.04,2*(c.W-.18),radX+.06,S.topY(radX)-.1,0);
    B.shell('paintIn',S.endPanel(-1,-.8,.8,c.s+.05,c.bu,-.07),{t:.01});
    B.shell('paint',S.endRoll(1,-TH,TH),{t:.008});B.shell('paint',S.endRoll(-1,-TH,TH).map((r,i)=>r.map(p=>p)),{t:.008});
    if(pick){const bx0=c.b0-.05,bx1=xR+.07,bw=c.W-.17,bh=S.topY(-2)-.03;
      B.box('under',bx0-bx1,.02,2*bw,(bx0+bx1)/2,c.s+.33,0);B.box('paint',.02,bh-c.s-.3,2*bw,bx0,(bh+c.s+.3)/2,0);
      for(const g of[-1,1])B.box('paint',bx0-bx1,bh-c.s-.3,.02,(bx0+bx1)/2,(bh+c.s+.3)/2,g*bw);
      for(let i=0;i<7;i++)B.box('under',bx0-bx1-.1,.012,.05,(bx0+bx1)/2,c.s+.345,(i-3)*.2)}
    else{const rx=c.ra+.28;B.box('cloth',Math.max(.2,rx-c.b0-.1),.02,2*(c.W-.2),(c.b0+rx+.1)/2,hatch?c.s+.36:c.yb-.05,0);{const e=xR+Math.max(.22,c.er*.55);B.box('under',rx-e,.02,2*zb-.1,(rx+e)/2,c.s+.2,0)}}
    if(c.chr)for(const g of[-1,1])B.shell('chrome',gridP(30,1,(u,v)=>{const x=lerp(c.d1,c.a0-.05,u),T=S.topY(x);return V(x,T-.002+v*.012,g*(S.zE(x)+.03))}),{t:.006});
  });

  // ---------- kaporta ----------
  const yG=th=>S.endT(1,th)-c.ro-.004,yT=th=>S.endT(-1,th)-c.ro-.004,chr=c.bump=='chrome';
  const bumper=(d)=>B=>{const bu=c.bu-.004;
    if(chr){B.shell('paint',S.endPanel(d,-TH,TH,c.s,bu,0),{t:.01,in:'under'});B.shell('chrome',S.endPanel(d,-.97,.97,bu-.17,bu-.05,.06,34,6).map(r=>r.map((p,j)=>{p.x+=d*.02*Math.sin(j/6*Math.PI);return p})),{t:.02});for(const g of[-1,1])B.box('black',.05,.14,.05,S.endP(d,g*.3,.4).x+d*.075,bu-.11,S.endP(d,g*.3,.4).z,{b:.012})}
    else{B.shell('paint',S.endPanel(d,-TH,TH,c.s,bu,.012,40,12).map((r,i)=>r),{t:.012,in:'under'});
      B.shell('black',S.endPanel(d,-thz(d>0?.72:.6),thz(d>0?.72:.6),c.s+.02,lerp(c.s,bu,d>0?.52:.3),.018),{t:.01});
      if(d>0)for(const g of[-1,1]){const p=S.endP(1,g*thz(.84),lerp(c.s,bu,.4),.02);B.cyl('chrome',.035,.02,'x',p.x-.004,p.y,p.z);B.sph('lens',.028,p.x,p.y,p.z)}}
    const q=S.endP(d,0,d>0?bu-.1:bu-.02,chr?.085:.03),py=d>0?bu-(chr?.11:.09):(chr?bu-.11:0);if(py)B.box('plate',.008,.105,.46,q.x+d*.004,py,0,{b:.003})};
  const eb=(d,ths,y)=>ths.map(t=>{const p=S.endP(d,t,y,.02);return[p.x,p.y,p.z,d,0,0]});
  def('on_tampon','on_tampon','Ön tampon','kaporta',6,{bolts:eb(1,[-.75,-.35,.35,.75],c.bu-.03),out:[1,0,0]},bumper(1));
  def('arka_tampon','arka_tampon','Arka tampon','kaporta',6,{bolts:eb(-1,[-.75,-.35,.35,.75],c.bu-.03),out:[-1,0,0]},bumper(-1));
  def('izgara','izgara','Ön ızgara','kaporta',2,{deps:['on_tampon'],bolts:eb(1,[-.3,.3],c.yn-.1),out:[1,0,0]},B=>{const y0=c.bu+.006;
    B.shell('black',S.endPanel(1,-TL,TL,y0,yG,-.03),{t:.01});const nn=chr?7:4;
    for(let i=0;i<=nn;i++)B.shell(chr||c.chr||i==nn?'chrome':'trim',S.endPanel(1,-TL+.01,TL-.01,t=>lerp(y0+.004,yG(t)-.02,i/nn),t=>lerp(y0+.004,yG(t)-.02,i/nn)+.013,0,20,1),{t:.022});
    const p=S.endP(1,0,(y0+c.yn-c.ro)/2,.008);B.cyl('chrome',.038,.014,'x',p.x,p.y,0);B.cyl('red',.026,.018,'x',p.x,p.y,0)});
  for(const[g,k,s]of sides){
    const y0=c.bu+.006;
    def('far_'+k,'far_'+k,s+' far','elektrik',5,{deps:['on_tampon'],bolts:eb(1,[g*thz(.64),g*thz(.92)],c.yn-.07),out:[1,0,g*.3]},B=>{
      const a=g*(TL+.012),b=g*(TH-.006),ym=t=>c.lt=='slim'?lerp(y0,yG(t),.3):y0;
      if(c.lt=='slim')B.shell('paint',S.endPanel(1,a,b,y0,ym,0),{t:.01});
      if(c.lt=='round')B.shell('paint',S.endPanel(1,a,b,y0,yG,0),{t:.01,in:'under'});else{B.shell('black',S.endPanel(1,a,b,ym,yG,-.045),{t:.006});B.shell('lens',S.endPanel(1,a,b,t=>ym(t)+.003,t=>yG(t)-.003,.002),{t:.003})}
      const r=Math.min((yG(g*thz(.75))-ym(g*thz(.75)))*(c.lt=='round'?.46:.36),c.W*(c.lt=='round'?.14:.075));
      for(const t of c.lt=='round'?[thz(.77)]:[thz(.7),thz(.86)]){const o=c.lt=='round'?.012:-.036,p=S.endP(1,g*t,(ym(g*t)+yG(g*t))/2,o);B.lathe('chrome',[[r,.012],[r*1.1,.0],[r*.95,-.01],[r*.6,-.02],[.001,-.026]],p.x,p.y,p.z,1);const m=B.m.chrome;rotLast(m,37*5,p);B.sph('bulb',r*.36,p.x,p.y,p.z);if(c.lt=='round')B.add('lens',new THREE.SphereGeometry(r*1.02,18,8,0,Math.PI*2,0,1.1),new THREE.Matrix4().compose(V(p.x-r*.42,p.y,p.z),new THREE.Quaternion().setFromAxisAngle(V(0,0,1),-Math.PI/2),V(1,1,1)))}
      if(c.lt=='slim')B.shell('drl',S.endPanel(1,a+g*.02,b-g*.02,t=>ym(t)+.012,t=>ym(t)+.022,-.02,20,1),{t:.006})});
    def('stop_'+k,'stop_'+k,s+' stop lambası','elektrik',3,{deps:['arka_tampon'],bolts:eb(-1,[g*thz(.74),g*thz(.93)],c.yt-.1),out:[-1,0,0]},B=>{const a=g*(TR+.006),b=g*(TH-.006),r=c.lt=='round'&&chr;
      B.shell(r?'paint':'tail',S.endPanel(-1,a,b,t=>y0,t=>r?yT(t):lerp(y0,yT(t),.12),0),{t:.012});
      if(r){for(const t of[thz(.76),thz(.89)]){const p=S.endP(-1,g*t,lerp(y0,yT(g*t),.55),.008);B.sph('tail',.05,p.x,p.y,p.z);B.tor('chrome',.05,.006,'x',p.x-.004,p.y,p.z)}}
      else{B.shell('tail',S.endPanel(-1,a,b,t=>lerp(y0,yT(t),.12),yT,.003),{t:.02});B.shell('lens',S.endPanel(-1,a,b,t=>lerp(y0,yT(t),.42),t=>lerp(y0,yT(t),.55),.006),{t:.004})}});
    def('camurluk_'+k,'camurluk_'+k,s+' ön çamurluk','kaporta',6,{deps:['on_tampon','far_'+k],bolts:[S.d0+.05,c.fa,S.x1f-.05].map(x=>{const p=S.sideP(x,1.8,g,.01);return[p.x,p.y+.004,p.z,0,1,0]}),out:[0,0,g]},B=>{
      B.shell('paint',S.sidePanel(S.d0+.004,S.x1f,g),{in:'under',t:.01});
      if(c.clad)B.shell('black',gridP(20,2,(u,v)=>{const an=u*Math.PI,r=lerp(Ra-.012,Ra+.055,v),x=c.fa-r*Math.cos(an),y=c.R+r*Math.sin(an);return V(x,y,g*(S.sideZ(x,Math.min(y,S.topY(x)-.05))+.012))}),{t:.015});
      const p=S.sideP(S.d0+.06,.72,g,.004);B.box('amber',.05,.018,.01,p.x+.04,p.y,p.z,{b:.004})});
    const doorIn=(B,x0,x1)=>{B.shell('cloth',gridP(8,6,(u,v)=>{const x=lerp(x0+.05,x1-.05,u),y=lerp(Math.max(S.bot(x),c.s)+.08,S.topY(x)-.05,v);return V(x,y,g*(S.sideZ(x,y)-.075+.02*Math.sin(v*3)))}),{t:.02});
      const xm=(x0+x1)/2,y=S.topY(xm)-.27;B.box('black',(x1-x0)*.5,.05,.05,xm,y,g*(S.sideZ(xm,y)-.1));
      const h=S.sideP(x0+.13,.8,g,.018);B.box(c.chr||chr?'chrome':'paint',.15,.022,.02,h.x,h.y,h.z,{b:.008});
      if(!chr){B.shell('black',gridP(10,1,(u,v)=>{const x=lerp(x0+.03,x1-.03,u);const y=c.s+.13+v*.035;return V(x,y,g*(S.sideZ(x,y)+.006))}),{t:.008})}};
    const win=(B,x0,x1)=>{let b=x1;while(b>x0&&S.roofAt(b)-.05<S.topY(b)+.012)b-=.01;B.shell('glass',S.win(x0,b,g),{t:.004,in:'glass'});
      B.shell(c.chr||chr?'chrome':'trim',gridP(20,1,(u,v)=>{const x=lerp(x0,Math.min(x1,c.a0-.02),u),T=S.topY(x);return V(x,T-.006+v*.014,g*(S.G(x,T)+.004))}),{t:.012})};
    const db=(x)=>[.35,.65].map(r=>{const p=S.sideP(x,r,g,.004);return[p.x,p.y,p.z,0,0,g]});
    def('kapi_o'+k,'kapi_o'+k,s+(four?' ön kapı':' kapı'),'kaporta',9,{bolts:db(S.d0-.03),open:{p:[S.d0,0,g*c.W],ax:'y',a:g*1.05},out:[0,0,g]},B=>{
      B.shell('paint',S.sidePanel(c.dm+.003,S.d0-.003,g),{in:'under',t:.014});doorIn(B,c.dm,S.d0);win(B,c.dm+.04,S.d0);
      const mx=c.a0-.2,my=S.topY(mx)+.07,mz=g*(S.zE(mx)+.13);B.box(chr?'chrome':'paint',.09,.1,.17,mx,my,mz,{b:.03,seg:3});B.box('mirror',.004,.08,.14,mx-.046,my,mz,{b:.001});B.box('black',.05,.03,.1,mx,my-.05,mz-g*.08)});
    if(four)def('kapi_a'+k,'kapi_a'+k,s+' arka kapı','kaporta',8,{bolts:db(c.dm-.03),open:{p:[c.dm,0,g*c.W],ax:'y',a:g*1.05},out:[0,0,g]},B=>{
      B.shell('paint',S.sidePanel(c.d1+.003,c.dm-.003,g),{in:'under',t:.014});doorIn(B,c.d1,c.dm);win(B,c.d1+.05,c.dm-.04)});
  }
  const hp=[c.a0+.06,c.yc-.02,0];
  def('kaput','kaput','Kaput','kaporta',7,{bolts:[-.5,-.4,.4,.5].map(z=>[c.a0+.12,S.topY(c.a0+.12)+.02,z*c.W*1.3,0,1,0]),open:{p:hp,ax:'z',a:.95}},B=>{
    B.shell('paint',S.deck(1),{t:.014,in:'under'});
    if(c.stripe)for(const g of[-1,1]){const D=S.deck(1);B.shell('stripe',D.slice(15+(g>0?1:-5),15+(g>0?6:0)),{t:0,off:.002});B.box('black',.3,.03,.14,c.a0+.5,S.topY(c.a0+.5)+c.crown-.004,g*.17)}
    if(c.id=='simsek')for(const g of[-1,1])for(let i=0;i<4;i++)B.box('black',.02,.008,.18,c.a0+.35+i*.05,S.topY(c.a0+.35+i*.05)+c.crown*.8,g*.3,{b:.002})});
  const tz=(B)=>{B.shell('paint',S.endPanel(-1,-TR,TR,c.bu+.006,yT,0),{t:.014,in:'under'});const p=S.endP(-1,0,lerp(c.bu,c.yt,.5),.004);if(!chr)B.box('plate',.008,.105,.46,p.x-.004,lerp(c.bu,c.yt,.42),0,{b:.003});B.shell('chrome',S.endPanel(-1,-.25,.25,lerp(c.bu,c.yt,.76),lerp(c.bu,c.yt,.79),.004,12,1),{t:.008});
    B.cyl('red',.025,.012,'x',S.endP(-1,0,lerp(c.bu,c.yt,.65),.006).x,lerp(c.bu,c.yt,.66),0)};
  def('bagaj','bagaj',pick?'Arka kapak':hatch?'Bagaj kapağı (camlı)':'Bagaj kapağı','kaporta',8,{bolts:pick?[-.5,.5].map(z=>[xR+.03,c.bu+.05,z,-1,0,0]):hatch?[-.45,-.35,.35,.45].map(z=>[c.b1-.0,c.H-.0,z,0,1,0]):[-.5,-.4,.4,.5].map(z=>[c.b0-.1,S.topY(c.b0-.1)+.02,z,0,1,0]),
    open:pick?{p:[xR+.04,c.bu+.02,0],ax:'z',a:1.5}:hatch?{p:[c.b1,c.H-.03,0],ax:'z',a:-1.25}:{p:[c.b0,c.yb-.02,0],ax:'z',a:-1.1},out:[-1,.6,0]},B=>{tz(B);if(pick)return;
      B.shell('paint',S.deck(-1),{t:.012,in:'under'});
      if(hatch){B.shell('glass',S.top(2,.03,.94,12,.93),{t:.004});for(const g of[-1,1])B.shell('paint',S.top(2,0,1,12).map(r=>(g<0?r.slice(0,3):r.slice(-3))),{t:.02,off:.004,in:'trim'});B.shell('paint',S.top(1,.96,1.0,3),{t:.02,off:.006,in:'trim'});B.box('black',.012,.012,.5,c.b0-.0,c.yb+.09,0,{b:.004})}
      if(c.spoiler){const x=xR+.14;B.box('paint',.24,.022,2*c.W*.8,x,c.yt+.2,0,{b:.009,rz:.1});for(const g of[-1,1])B.box('black',.14,.2,.02,x+.02,c.yt+.1,g*.5,{b:.006,rz:.15})}});
  def('on_cam','on_cam','Ön cam','kaporta',5,{bolts:[-.5,0,.5].map(z=>[c.a0+.08,c.yc+.035,z,.6,.8,0]),out:[.6,.8,0]},B=>{B.shell('glass',S.top(0,.02,.97,14,.96),{t:.005});B.shell('trim',S.top(0,.0,.05,2,.96),{t:.006,off:-.002});B.box('black',.06,.05,.22,c.a1+.06,c.H-.1,0)});
  if(!hatch)def('arka_cam','arka_cam','Arka cam','kaporta',4,{bolts:[-.4,.4].map(z=>[c.b0-.03,c.yb+.05,z,-.6,.8,0]),out:[-.6,.8,0]},B=>{B.shell('glass',S.top(2,.03,.95,14,.95),{t:.005})});

  // ---------- iç mekân ----------
  const seat=(B,x,z,w)=>{const y=c.s+.16,h=c.H-c.s-.52;B.box('black',.42,.06,w*.8,x,y-.05,z);B.box('leather',.5,.13,w,x,y+.06,z,{b:.04,seg:3});B.box('leather',.13,h*.78,w,x-.26,y+.1+h*.39,z,{b:.045,seg:3,rz:.2});B.box('cloth',.03,h*.5,w*.56,x-.2,y+.14+h*.36,z,{b:.012,rz:.2});B.box('leather',.09,.15,w*.5,x-.26-h*.17,y+.12+h*.88,z,{b:.035,seg:3,rz:.15});for(const g of[-1,1])B.box('leather',.36,.05,.07,x-.0,y+.13,z+g*w*.43,{b:.02,seg:2})};
  for(const[g,k,s]of sides)def('koltuk_'+k,'koltuk',g<0?'Sürücü koltuğu':'Yolcu koltuğu','ic',5,{need:'kapi_o'+k,bolts:[[-.2,-.17],[-.2,.17],[.2,-.17],[.2,.17]].map(([a,b])=>[c.dm+.3+a,c.s+.075,g*.37+b,0,1,0]),out:[0,.3,g]},B=>seat(B,c.dm+.3,g*.37,.46));
  if(!pick&&c.id!='simsek')def('arka_koltuk','arka_koltuk','Arka koltuk','ic',5,{need:four?'kapi_al':'kapi_ol',deps:four?[]:['koltuk_l'],bolts:[-.4,.4].map(z=>[c.dm-.35,c.s+.1,z,0,1,0]),out:[.3,1,0]},B=>{const x=four?c.d1+.42:c.dm-.42;seat(B,x,-.3,.58);seat(B,x,.3,.58)});
  const dy=c.yc-.09;
  def('gosterge','gosterge','Gösterge paneli','ic',6,{deps:['direksiyon'],need:'kapi_ol',bolts:[-.6,0,.6].map(z=>[c.a0-.3,dy-.05,z,-1,0,0]),out:[-1,.3,0]},B=>{B.box('black',.4,.2,2*(c.W-.17),c.a0-.13,dy-.07,0,{b:.05,seg:3});B.box('leather',.3,.06,2*(c.W-.17),c.a0-.15,dy+.03,0,{b:.025,seg:2});B.box('trim',.06,.12,.32,c.a0-.32,dy+.02,-.37,{b:.02});for(const z of[-.44,-.3]){B.cyl('gauge',.045,.01,'x',c.a0-.353,dy+.03,z);B.tor('chrome',.046,.004,'x',c.a0-.356,dy+.03,z)}
    B.box('screen',.012,.11,.2,c.a0-.335,dy-.03,0,{b:.004});B.box('black',.5,.18,.2,c.a0-.45,c.s+.25,0,{b:.03,seg:2});B.cyl('chrome',.008,.16,'y',c.a0-.55,c.s+.4,0);B.sph('black',.024,c.a0-.55,c.s+.49,0)});
  def('direksiyon','direksiyon','Direksiyon','ic',3,{need:'kapi_ol',bolts:[[c.a0-.49,dy+.03,-.37,-1,.3,0]],out:[-1,.3,0]},B=>{const g=new THREE.TorusGeometry(.18,.015,10,36),M=B.at(c.a0-.47,dy+.0,-.37,0,Math.PI/2,0).premultiply(new THREE.Matrix4());const m=new THREE.Matrix4().makeTranslation(c.a0-.47,dy,-.37).multiply(new THREE.Matrix4().makeRotationZ(-.35)).multiply(new THREE.Matrix4().makeRotationY(Math.PI/2));B.add('leather',g,m.clone());
    const b=(w,h,d,x,y)=>{const q=new THREE.BoxGeometry(w,h,d);q.translate(x,y,0);B.add('black',q,m.clone())};b(.3,.035,.02,0,0);b(.035,.17,.02,0,-.08);b(.12,.1,.045,0,0);B.tube('steel',[[c.a0-.45,dy,-.37],[c.a0-.1,dy-.14,-.37]],.02)});

  // ---------- motor ----------
  const E=(id,type,name,cat,w,o,fn,M=EM)=>{const p=V(0,0,0);o.bolts=(o.bolts||[]).map(b=>{p.set(b[0],b[1],b[2]).applyMatrix4(M);const d=V(b[3],b[4],b[5]).transformDirection(M);return[p.x,p.y,p.z,d.x,d.y,d.z]});const u=V(...(o.out||[0,1,0])).transformDirection(M);o.out=[u.x,u.y,u.z];def(id,type,name,cat,w,o,B=>{B.M=M;fn(B);B.M=null})};
  const H='kaput',px=half+(V8?.13:.07),yB=V8?.07:.06,yD=V8?.23:.24,grid4=(y,z)=>[[-half+.03,y,-z,0,1,0],[half-.03,y,-z,0,1,0],[-half+.03,y,z,0,1,0],[half-.03,y,z,0,1,0]];
  const pist=[],kr=[],kap=[],plugs=[],cams=[],coils=[],egz=[];
  for(const b of banks)for(let i=0;i<n1;i++)pist.push(`piston_${b.k}${i+1}`);
  E('blok','blok','Motor bloğu','motor',22,{need:H,deps:['krank','volan','triger','mars','yag_filtresi','radyator'],bolts:[[half-.05,-.03,-.14,0,0,-1],[-half+.05,-.03,-.14,0,0,-1],[half-.05,-.03,.14,0,0,1],[-half+.05,-.03,.14,0,0,1]]},B=>{
    for(const b of banks){B.M=bm(b);const s=new THREE.Shape(),w=V8?.075:.09;s.moveTo(-half,-w);s.lineTo(half,-w);s.lineTo(half,w);s.lineTo(-half,w);s.closePath();for(let i=0;i<n1;i++){const h=new THREE.Path();h.absarc(cx(i),0,.041,0,Math.PI*2,false);s.holes.push(h)}
      B.plate('cast',s,yD-yB,B.at(0,yB,0,-Math.PI/2));for(let i=0;i<n1;i++)B.cyl('steel',.041,yD-yB-.002,'y',cx(i),(yB+yD)/2,0,{open:1});for(let i=0;i<=n1;i++)for(const g of[-1,1])B.box('cast',.012,yD-yB,.012,(i-n1/2)*sp,(yB+yD)/2,g*w)}
    B.M=EM;for(const g of[-1,1]){B.box('cast',len,.13,.018,0,.005,g*.105);B.box('cast',.09,.05,.07,half-.09,-.03,g*.14);B.cyl('rubber',.03,.05,'y',half-.09,-.075,g*.15)}
    for(const x of[-half+.01,half-.01])B.box('cast',.02,.13,.2,x,.005,0);for(let i=1;i<n1;i++)B.box('cast',.02,.04,.2,(i-n1/2)*sp,.045,0)});
  E('krank','krank','Krank mili','motor',9,{need:'lift',deps:[...pist,'karter','triger','volan'],bolts:[-1,0,1].flatMap(i=>[-.05,.05].map(z=>[i*(half-.06),-.03,z,0,-1,0])),out:[0,-1,0]},B=>{B.cyl('steel',.022,len+.08,'x',0,0,0);for(let i=0;i<n1;i++){const u=(i==0||i==n1-1)?1:-1;for(const d of[-.018,.018])B.box('steel',.012,.11,.05,cx(i)+d,-u*.01,0,{b:.01});B.cyl('chrome',.017,.03,'x',cx(i),u*.032,0)}});
  for(const b of banks){const M=bm(b),k=b.k,o=b.a>0?1:-1;
    for(let i=0;i<n1;i++){const id=`piston_${k}${i+1}`,u=(i==0||i==n1-1)?.03:-.03;
      E(id,'piston',cap(`${b.n}${i+1}. piston`),'motor',3,{need:H,deps:['kapak'+k,'karter'],bolts:[[cx(i),yD-.045+u,.0,0,1,0]]},B=>{const t=yD-.05+u;B.cyl('alu',.0385,.05,'y',cx(i),t-.027,0,{seg:28});for(let q=0;q<3;q++)B.tor('steel',.0387,.0016,'y',cx(i),t-.01-q*.009,0);B.box('steel',.016,t-.05-u,.022,cx(i),(t-.05+u)/2,0);B.tor('steel',.026,.007,'x',cx(i),u,0,16)},M)}
    const kp=[];
    E('kapak'+k,'kapak',cap(b.n+'silindir kapağı'),'motor',10,{need:H,deps:['eksantrik'+k,'emme','egzoz_man'+k,'triger'],bolts:[...grid4(yD+.082,.05),[0,yD+.082,-.05,0,1,0],[0,yD+.082,.05,0,1,0]]},B=>{const w=V8?.075:.09;B.box('alu',len,.08,w*2,0,yD+.042,0);B.box('steel',len,.004,w*2.02,0,yD+.001,0,{b:.001});for(let i=0;i<n1;i++)for(const g of[-1,1]){B.cyl('steel',.009,.02,'y',cx(i)-.02,yD+.09,g*.04,{seg:10});B.tor('steel',.011,.002,'y',cx(i)-.02,yD+.098,g*.04,10);B.cyl('cast',.018,.012,'z',cx(i),yD+.045,g*(w+.002))}},M);
    E('eksantrik'+k,'eksantrik',cap(b.n+'eksantrik mili'),'motor',6,{need:H,deps:['kulbutor'+k,'triger'],bolts:[-1,1].flatMap(a=>[-.04,.04].map(z=>[a*(half-.05),yD+.135,z,0,1,0]))},B=>{for(const g of[-1,1]){B.cyl('steel',.01,len+.02,'x',0,yD+.115,g*.04);for(let i=0;i<n1;i++)for(const d of[-.022,.022])B.box('chrome',.012,.036,.022,cx(i)+d,yD+.119,g*.04,{b:.009,rx:i*1.4+g});for(const x of[-1,1])B.box('alu',.018,.03,.045,x*(half-.05),yD+.115,g*.04)}},M);
    E('kulbutor'+k,'kulbutor',cap(b.n+'külbütör kapağı'),'motor',3,{need:H,deps:['bobin'+k,...(V8?['emme']:[])],bolts:grid4(yD+.1,.082).map(q=>[q[0],q[1],q[2]*.93,0,1,0])},B=>{const w=V8?.07:.086;B.box(c.eng=='V8'?'red':'black',len-.01,.07,w*2,0,yD+.12,0,{b:.018,seg:2});for(let i=0;i<5;i++)B.box(c.eng=='V8'?'red':'black',len*.8,.006,.006,0,yD+.157,(i-2)*w*.32,{b:.002});B.cyl('black',.022,.022,'y',half-.06,yD+.165,-w*.55);B.box('steel',len,.01,w*2.06,0,yD+.086,0,{b:.003})},M);
    for(let i=0;i<n1;i++){plugs.push(`buji_${k}${i+1}`);E(`buji_${k}${i+1}`,'buji',cap(`${b.n}${i+1}. buji`),'elektrik',.4,{need:H,deps:['bobin'+k],bolts:[[cx(i),yD+.167,0,0,1,0]]},B=>{B.cyl('white',.007,.05,'y',cx(i),yD+.15,0,{seg:10});B.cyl('steel',.011,.014,'y',cx(i),yD+.125,0,{seg:6});B.cyl('chrome',.004,.01,'y',cx(i),yD+.178,0,{seg:8})},M)}
    E('bobin'+k,'bobin',cap(b.n+'ateşleme bobini'),'elektrik',2,{need:H,bolts:[-1,1].map(a=>[a*(half-.04),yD+.2,0,0,1,0])},B=>{B.box('black',len*.94,.016,.035,0,yD+.187,0);for(let i=0;i<n1;i++){B.box('black',.034,.022,.042,cx(i),yD+.187,0,{b:.006});B.cyl('black',.011,.04,'y',cx(i),yD+.165,0,{seg:12})}B.tube('amber',[[half-.03,yD+.19,.01],[half+.02,yD+.2,.02],[half+.03,yD+.12,.06]],.004)},M);
    // egzoz manifoldu
    const g=V8?o:1,pt=(x,y,z)=>{const q=V(x,y,z);if(V8)q.applyAxisAngle(V(1,0,0),b.a);return[q.x,q.y,q.z]},ez=V8?.27:.17;
    E('egzoz_man'+k,'egzoz_man'+k,cap(b.n+'egzoz manifoldu'),'egzoz',4,{need:H,deps:['katalizor'],bolts:[0,n1-1].map(i=>{const p=pt(cx(i)+.025,yD+.045,g*(V8?.085:.1));return[...p,0,V8?-.4:0,g]}),out:[0,0,g]},B=>{for(let i=0;i<n1;i++){B.tube('exh',[pt(cx(i),yD+.045,g*(V8?.07:.085)),pt(cx(i),yD+.04,g*(V8?.115:.14)),[cx(i)*.55-.03,.1,g*(ez+.01)],[-half*.35,.0,g*ez]],.0145,{n:16})}B.cyl('exh',.032,.06,'y',-half*.35,-.02,g*ez);for(let i=0;i<n1;i++){const p=pt(cx(i),yD+.045,g*(V8?.08:.094));B.box('exh',.055,.04,.01,...p,{b:.003,rx:V8?b.a:0})}});
  }
  const K=f=>banks.map(b=>f+b.k);
  if(V8)E('emme','emme','Emme manifoldu','motor',5,{need:H,deps:['hava_filtresi'],bolts:grid4(.345,.05)},B=>{B.box('alu',len*.8,.07,.12,0,.31,0,{b:.025,seg:3});for(let i=0;i<n1;i++)for(const g of[-1,1])B.tube('alu',[[cx(i)*.8,.3,g*.04],[cx(i),.29,g*.09],[cx(i),.225,g*.135]],.019,{n:10});B.box('alu',len,.02,.16,0,.2,0);B.cyl('alu',.04,.07,'x',half*.8+.04,.31,0);for(let i=0;i<4;i++)B.box('black',len*.6,.006,.008,0,.348,(i-1.5)*.02,{b:.002})});
  else E('emme','emme','Emme manifoldu','motor',5,{need:H,deps:['hava_filtresi'],bolts:[0,1,2,3].map(i=>[cx(i)+.025,yD+.06,-.105,0,0,-1]),out:[0,.4,-1]},B=>{B.cyl('alu',.036,len*.95,'x',0,yD+.02,-.225);for(let i=0;i<n1;i++)B.tube('alu',[[cx(i),yD+.03,-.215],[cx(i),yD+.075,-.17],[cx(i),yD+.05,-.092]],.019,{n:12});B.box('alu',len*.95,.045,.01,0,yD+.045,-.096);B.cyl('alu',.034,.07,'x',half+.01,yD+.02,-.225);B.box('black',.05,.05,.04,half+.01,yD+.06,-.225)});
  E('karter','karter','Karter','motor',4,{need:'lift',bolts:[[-half+.03,-.065,-.1],[half-.03,-.065,-.1],[-half+.03,-.065,.1],[half-.03,-.065,.1]].map(b=>[...b,0,-1,0]),out:[0,-1,0]},B=>{B.box('alu',len,.014,.24,0,-.062,0,{b:.004});B.box('alu',len*.92,.045,.2,0,-.088,0,{b:.012});B.box('alu',len*.5,.05,.18,-half*.4,-.118,0,{b:.014});B.cyl('steel',.012,.012,'y',-half*.4,-.147,.05,{seg:6});for(let i=0;i<6;i++)B.box('alu',.006,.016,.19,-half*.8+i*.04,-.14,0,{b:.002})});
  E('yag_filtresi','yag_filtresi','Yağ filtresi','motor',.8,{need:'lift',bolts:[[.06,.0,-.215,0,0,-1]],out:[0,-.3,-1]},B=>{B.cyl('orange',.036,.085,'z',.06,.0,-.165);B.cyl('steel',.037,.012,'z',.06,0,-.122);for(let i=0;i<8;i++){const a=i*Math.PI/4;B.box('orange',.012,.012,.02,.06+Math.cos(a)*.034,Math.sin(a)*.034,-.195,{b:.003})}});
  E('mars','mars','Marş motoru','elektrik',4,{need:'lift',bolts:[[-half+.05,.05,-.16,0,0,-1],[-half+.05,-.04,-.16,0,0,-1]],out:[0,-.5,-1]},B=>{B.cyl('cast',.037,.13,'x',-half+.09,.005,-.155);B.cyl('steel',.02,.09,'x',-half+.08,.055,-.165);B.cyl('alu',.042,.03,'x',-half+.015,.005,-.155);B.cyl('copper',.006,.02,'x',-half+.135,.055,-.165)});
  E('triger','triger','Triger seti','motor',5,{need:H,deps:['v_kayisi','devirdaim'],bolts:[[half+.045,.0,-.07],[half+.045,.0,.07],[half+.045,yD-.02,-.06],[half+.045,yD-.02,.06]].map(b=>[...b,1,0,0]),out:[1,0,0]},B=>{const s=new THREE.Shape(),w=V8?.2:.085,t=yD+(V8?-.02:.1);s.moveTo(-.09,-.06);s.lineTo(.09,-.06);s.lineTo(w,t*.8);s.quadraticCurveTo(w,t,w*.6,t);s.lineTo(-w*.6,t);s.quadraticCurveTo(-w,t,-w,t*.8);s.closePath();B.plate('black',s,.022,B.at(half+.01,0,0,0,Math.PI/2),.006);for(const z of[-.045,.045])B.tor('black',.035,.005,'x',half+.04,yD-.0,z*(V8?2:1));B.cyl('steel',.05,.02,'x',px,0,0);B.cyl('steel',.016,px-half,'x',(px+half)/2,0,0)});
  E('devirdaim','devirdaim','Devirdaim pompası','sogutma',3,{need:H,deps:['v_kayisi','hortum'],bolts:[[px+.012,.17,.02,1,0,0],[px+.012,.13,-.02,1,0,0]],out:[1,0,0]},B=>{B.cyl('alu',.045,.05,'x',px-.045,.15,0);B.cyl('steel',.04,.018,'x',px,.15,0);B.tor('cast',.036,.004,'x',px+.009,.15,0);B.cyl('alu',.02,.06,'z',px-.045,.165,-.05)});
  const az=V8?.21:.165;
  E('alternator','alternator','Alternatör','elektrik',5,{need:H,deps:['v_kayisi'],bolts:[[px-.05,.13,az,0,1,0],[px-.05,.01,az,0,-1,0]],out:[.3,.6,1]},B=>{B.cyl('alu',.052,.085,'x',px-.06,.07,az);B.cyl('cast',.045,.1,'x',px-.06,.07,az);for(let i=0;i<10;i++){const a=i*.628;B.box('trim',.05,.008,.004,px-.06,.07+Math.cos(a)*.052,az+Math.sin(a)*.052,{b:.001,rx:a})}B.cyl('steel',.026,.02,'x',px,.07,az);B.box('alu',.03,.13,.02,px-.05,.07,az-.02)});
  E('v_kayisi','v_kayisi','V kayışı','motor',1,{need:H,bolts:[[px+.012,.07,az,1,0,0]],out:[1,0,0]},B=>{const cs=[[0,0,.052],[.07,az,.028],[.15,0,.042]],pts=[];const hull=(a,b)=>{const dy=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dy,dz),ny=-dz/l,nz=dy/l;pts.push([a[0]+ny*a[2],a[1]+nz*a[2]],[b[0]+ny*b[2],b[1]+nz*b[2]])};const mid=(k,a)=>pts.push([cs[k][0]+Math.cos(a)*cs[k][2],cs[k][1]+Math.sin(a)*cs[k][2]]);
    hull(cs[0],cs[1]);hull(cs[1],cs[2]);hull(cs[2],cs[0]);const cen=[.07,az/3];const all=[...pts];for(const k of cs){const a=Math.atan2(k[1]-cen[1],k[0]-cen[0]);for(const d of[-.6,0,.6])all.push([k[0]+Math.cos(a+d)*k[2],k[1]+Math.sin(a+d)*k[2]])}
    const cv=convex(all);B.shell('rubber',gridP(cv.length,1,(u,v)=>{const p=cv[Math.round(u*cv.length)%cv.length];return V(px-.009+v*.018,p[0],p[1])}),{t:.005,c:V(px,cen[0],cen[1])})});
  // ön bölme
  const ry=c.s+.12+.21,rh=Math.min(.42,S.topY(radX)-c.s-.2);
  def('radyator','radyator','Radyatör','sogutma',6,{need:H,deps:['fan','hortum'],bolts:[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>[radX+.0,c.s+.1+rh/2+b*rh*.44,a*(zb-.06),-1,0,0])},B=>{const y=c.s+.1+rh/2,w=2*zb-.14;B.box('cast',.03,rh*.92,w,radX+.02,y,0,{b:.003});for(let i=0;i<24;i++)B.box('alu',.034,.004,w,radX+.02,y-rh*.44+i*rh*.88/23,0,{b:.001});for(const g of[-1,1])B.box('black',.05,rh,.045,radX+.02,y,g*(w/2+.01),{b:.012});B.cyl('black',.022,.03,'y',radX+.02,y+rh/2+.01,-w/2+.0)});
  def('fan','fan','Radyatör fanı','sogutma',3,{need:H,spin:[radX-.03,c.s+.1+rh/2,0],bolts:[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>[radX-.045,c.s+.1+rh/2+b*rh*.4,a*rh*.45,-1,0,0])},B=>{const y=c.s+.1+rh/2,r=rh*.42;B.cyl('black',r*1.04,.03,'x',radX-.02,y,0,{open:1,seg:32});B.cyl('black',.045,.05,'x',radX-.03,y,0);for(let i=0;i<7;i++){const g=new THREE.BoxGeometry(.004,r*.84,.07);g.rotateY(.6);g.translate(0,r*.52,0);g.rotateX(i*Math.PI*2/7);B.add('black',g,B.at(radX-.03,y,0))}for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])B.box('black',.014,.03,rh*.3,radX-.02,y+b*rh*.36,a*rh*.38,{b:.004,rx:-a*b*.75})});
  const ep=(x,y,z)=>{const p=V(x,y,z).applyMatrix4(EM);return[p.x,p.y,p.z]},yh=c.s+.1+rh*.88;
  def('hortum','hortum','Radyatör hortumları','sogutma',1.2,{need:H,bolts:[[radX-.05,yh+.03,-zb+.13,0,1,0],[...ep(half+.03,yD+.09,-.1),0,1,0]]},B=>{B.tube('rubber',[[radX,yh,-zb+.13],[radX-.08,yh+.01,-zb+.14],ep(half+.08,yD+.05,-.13),ep(half-.0,yD+.05,-.08)],.018,{n:24});B.tube('rubber',[[radX,c.s+.17,-zb+.13],[radX-.08,c.s+.17,-zb+.15],ep(px-.03,.1,-.14),ep(px-.045,.165,-.07)],.018,{n:24});B.tor('steel',.02,.003,'x',radX-.05,yh+.005,-zb+.132)});
  const bx=radX-.17,bat=S.topY(bx)-.17;
  def('aku','aku','Akü','elektrik',4,{need:H,bolts:[[bx-.05,bat+.115,zb-.15,0,1,0],[bx+.05,bat+.115,zb-.15,0,1,0]]},B=>{B.box('black',.23,.15,.16,bx,bat,zb-.11,{b:.008});B.box('white',.18,.07,.004,bx,bat+.005,zb-.193,{b:.001});B.box('trim',.23,.02,.16,bx,bat+.085,zb-.11);B.cyl('red',.013,.028,'y',bx-.07,bat+.1,zb-.15);B.cyl('steel',.011,.024,'y',bx+.07,bat+.1,zb-.15);B.tube('red',[[bx-.07,bat+.11,zb-.15],[bx-.14,bat+.12,zb-.17],[bx-.3,bat+.02,zb-.1]],.008)});
  const it=V8?ep(half*.8+.07,.31,0):ep(half+.045,yD+.02,-.225);
  def('hava_filtresi','hava_filtresi','Hava filtresi','motor',1,{need:H,bolts:[[bx-.07,bat+.1,-zb+.12],[bx+.07,bat+.1,-zb+.12]].map(b=>[...b,0,1,0])},B=>{B.box('black',.22,.09,.17,bx,bat-.03,-zb+.12,{b:.015,seg:2});B.box('black',.23,.055,.18,bx,bat+.05,-zb+.12,{b:.015,seg:2});B.box('orange',.225,.012,.175,bx,bat+.018,-zb+.12,{b:.003});const a=[bx-.08,bat+.05,-zb+.13];B.tube('rubber',[a,[a[0]-.05,(a[1]+it[1])/2+.02,(a[2]+it[2])/2],[it[0]+.05,it[1],it[2]],it],.03,{n:24})});
  def('fren_merkezi','fren_merkezi','Fren ana merkezi','fren',4,{need:H,bolts:[[c.a0+.12,c.yc-.14,-zb+.09,1,0,0],[c.a0+.12,c.yc-.24,-zb+.09,1,0,0]]},B=>{const x=c.a0+.05,y=c.yc-.2,z=-zb+.1;B.cyl('black',.09,.05,'x',x+.02,y,z);B.cyl('alu',.022,.11,'x',x+.1,y,z);B.box('white',.1,.05,.055,x+.1,y+.05,z,{b:.012});B.cyl('black',.02,.014,'y',x+.1,y+.08,z)});
  def('beyin','beyin','Motor beyni (ECU)','elektrik',6,{need:H,bolts:[[c.a0+.14,c.yc-.105,zb-.17],[c.a0+.14,c.yc-.105,zb-.05]].map(b=>[...b,0,1,0])},B=>{B.box('alu',.12,.035,.17,c.a0+.12,c.yc-.13,zb-.11);for(let i=0;i<6;i++)B.box('alu',.1,.008,.006,c.a0+.12,c.yc-.11,zb-.16+i*.02,{b:.001});B.box('black',.03,.03,.1,c.a0+.19,c.yc-.13,zb-.11)});

  // ---------- aktarma, egzoz, yakıt ----------
  const gx=ex-half*es;
  def('volan','volan','Debriyaj seti','aktarma',7,{need:'lift',deps:['sanziman'],bolts:[0,1,2,3,4,5].map(i=>[gx-.055,ey+Math.sin(i*1.047)*.07,Math.cos(i*1.047)*.07,-1,0,0]),out:[-1,-.6,0]},B=>{B.cyl('cast',.13,.02,'x',gx-.018,ey,0,{seg:36});B.tor('steel',.13,.006,'x',gx-.018,ey,0,40);B.cyl('steel',.105,.024,'x',gx-.04,ey,0,{seg:30});for(let i=0;i<14;i++){const a=i*Math.PI/7;B.box('steel',.004,.045,.012,gx-.054,ey+Math.cos(a)*.05,Math.sin(a)*.05,{b:.001,rx:a})}B.cyl('chrome',.018,.03,'x',gx-.05,ey,0)});
  const ge=gx-.62;
  def('sanziman','sanziman','Şanzıman','aktarma',16,{need:'lift',deps:c.drive=='rwd'?['saft']:['aks_l','aks_r'],bolts:[0,1,2,3].map(i=>[gx-.05,ey+Math.sin(i*1.57+.78)*.145,Math.cos(i*1.57+.78)*.145,-1,0,0]),out:[-.2,-1,0]},B=>{B.lathe('alu',[[.15,.0],[.155,-.02],[.14,-.06],[.1,-.16],[.085,-.2]],gx-.03,ey,0,1);rotLast(B.m.alu,37*5,V(gx-.03,ey,0));B.box('alu',.3,.17,.16,gx-.34,ey-.01,0,{b:.025,seg:2});for(let i=0;i<5;i++)B.box('alu',.008,.19,.18,gx-.23-i*.055,ey-.01,0,{b:.003});B.cyl('alu',.05,.16,'x',gx-.54,ey,0);B.cyl('steel',.022,.04,'x',ge,ey,0);B.box('under',.06,.03,.36,gx-.5,ey-.075,0)});
  const xh=c.W-c.tw-.075;
  if(c.drive=='rwd'){
    def('saft','saft','Kardan şaftı','aktarma',5,{need:'lift',bolts:[[ge-.03,ey+.03,0],[ge-.03,ey-.03,0],[c.ra+.17,c.R+.03,0],[c.ra+.17,c.R-.03,0]].map((b,i)=>[...b,i<2?1:-1,0,0]),out:[0,-1,0]},B=>{B.tube('steel',[[ge-.03,ey,0],[c.ra+.17,c.R,0]],.03,{n:2,s:16});for(const[x,y]of[[ge-.03,ey],[c.ra+.17,c.R]]){B.box('cast',.05,.07,.04,x,y,0);B.cyl('cast',.045,.012,'x',x+(x>0?.02:-.03),y,0)}});
    def('diferansiyel','diferansiyel','Diferansiyel','aktarma',9,{need:'lift',deps:['saft','aks_l','aks_r'],bolts:[[.05,.09],[-.05,.09],[.05,-.09],[-.05,-.09]].map(([a,b])=>[c.ra+a,c.R-.1,b,0,-1,0]),out:[0,-1,0]},B=>{B.add('cast',new THREE.SphereGeometry(.11,18,12),B.at(c.ra,c.R,0));B.cyl('cast',.055,.16,'x',c.ra+.09,c.R,0);B.cyl('cast',.06,.3,'z',c.ra,c.R,0);B.cyl('alu',.1,.03,'x',c.ra-.09,c.R,0,{seg:10})});
  }
  const dx=c.drive=='rwd'?c.ra:c.fa;
  for(const[g,k,s]of sides)def('aks_'+k,'aks',s+' aks','aktarma',4,{need:'lift',deps:['teker_'+(c.drive=='rwd'?'a':'o')+k],bolts:[[dx,c.R+.045,g*.2,0,.3,g],[dx,c.R-.045,g*.2,0,-.3,g]],out:[0,-1,g]},B=>{B.tube('steel',[[dx,c.R,g*.17],[dx,c.R,g*xh]],.015,{n:2});for(const z of[.2,xh-.06]){for(let i=0;i<4;i++)B.tor('rubber',.036-i*.004,.008,'z',dx,c.R,g*(z+(z<.3?i:-i)*.013),18);B.cyl('cast',.044,.03,'z',dx,c.R,g*(z+(z<.3?-.015:.015)))}});
  const exy=c.s+.0,m0=ep(-half*.35,-.05,V8?.27:.17),mL=ep(-half*.35,-.05,-.27),zP=.3,cxr=lerp(c.dm+.1,gx-.5,.4);
  def('katalizor','katalizor','Katalizör','egzoz',8,{need:'lift',deps:[],bolts:[[m0[0]+.03,m0[1]-.01,m0[2],0,-1,0],[cxr-.02,exy-.03,zP,0,-1,0]],out:[0,-1,0]},B=>{B.tube('exh',[m0,[m0[0]-.03,exy+.02,m0[2]+.01],[gx-.25,exy,zP],[cxr,exy,zP]],.024,{n:26});if(V8)B.tube('exh',[mL,[mL[0]-.03,exy+.0,mL[2]],[gx-.2,exy-.03,-.2],[gx-.36,exy-.03,.1],[gx-.42,exy,zP]],.024,{n:30});B.cyl('exh',.055,.26,'x',(gx-.45+cxr)/2,exy,zP);B.cyl('steel',.045,.012,'x',cxr,exy,zP)});
  const mx=xR+.36;
  def('susturucu','susturucu','Susturucu','egzoz',5,{need:'lift',bolts:[[cxr-.02,exy+.0,zP+.05,0,0,1],[mx+.18,exy+.0,zP-.12,0,-1,0],[mx-.1,exy-.07,zP,0,-1,0]],out:[0,-1,0]},B=>{B.tube('exh',[[cxr-.01,exy,zP],[c.ra+.45,exy,zP],[c.ra+.12,exy+.02,zP+.02],[c.ra-.1,exy+.03,zP+.01],[mx+.15,exy+.01,zP]],.023,{n:30});B.cyl('steel',.045,.012,'x',cxr-.013,exy,zP);const g=new THREE.CylinderGeometry(.085,.085,.4,24);g.scale(1,1,1.0);B.add('exh',g,new THREE.Matrix4().makeTranslation(mx,exy+.02,zP).multiply(new THREE.Matrix4().makeRotationZ(Math.PI/2)));
    for(const d of c.lv>4?[-.04,.04]:[0]){B.cyl('exh',.022,.14,'x',xR+.12,exy+.0,zP+d);B.cyl('chrome',.03,.1,'x',xR+.02,exy,zP+d,{open:1});B.cyl('trim',.026,.09,'x',xR+.03,exy,zP+d)}});
  def('depo','depo','Yakıt deposu','egzoz',5,{need:'lift',bolts:[[c.ra+Ra+.05,c.s-.055,-.45],[c.ra+Ra+.3,c.s-.055,-.45],[c.ra+Ra+.05,c.s-.055,.05],[c.ra+Ra+.3,c.s-.055,.05]].map(b=>[...b,0,-1,0]),out:[0,-1,0]},B=>{const x=c.ra+Ra+.18;B.box('black',.36,.1,.56,x,c.s-.01,-.22,{b:.03,seg:2});for(const d of[-.1,.1])B.box('steel',.025,.006,.6,x+d,c.s-.062,-.22,{b:.002})});
  def('yakit_pompasi','yakit_pompasi','Yakıt pompası','egzoz',4,{need:'lift',deps:['depo'],bolts:[[c.ra+Ra+.14,c.s+.012,-.2],[c.ra+Ra+.22,c.s+.012,-.2]].map(b=>[...b,0,-1,0]),out:[0,-1,0]},B=>{const x=c.ra+Ra+.18;B.cyl('white',.045,.022,'y',x,c.s+.025,-.2);B.cyl('black',.02,.03,'y',x,c.s+.04,-.2)});

  // ---------- tekerlek köşeleri ----------
  const zw=c.W-.012-c.tw/2,rr=c.R*(c.rim==4||!c.rim?.62:c.rim==2?.74:.68);
  for(const[ax,xa,an]of[['o',c.fa,'ön'],['a',c.ra,'arka']])for(const[g,k,s]of sides){
    const K=ax+k,n=s+' '+an,T='teker_'+K,zo=zw+c.tw*.18,ty=c.R+Ra-.005,sz=xh-.075,front=ax=='o';
    def(T,'teker',n+' teker','yuruyen',7,{need:'lift',bolts:[0,1,2,3,4].map(i=>[xa+Math.cos(i*1.2566)*.052,c.R+Math.sin(i*1.2566)*.052,g*(zo+.004),0,0,g]),out:[0,0,g]},B=>wheel(B,c,xa,c.R,g*zw,g,rr,c.rim));
    const zd=xh+.04,dr=Math.min(rr-.035,c.lv>3?.17:.145);
    def('disk_'+K,'disk',n+' fren diski','fren',2.2,{need:'lift',deps:[T,'kaliper_'+K],bolts:[[xa,c.R+.035,g*(zd+.022),0,0,g]],out:[0,0,g]},B=>{const h=[[dr*.55,-.011],[dr,-.011],[dr,-.004],[dr*.96,-.003],[dr*.96,.003],[dr,.004],[dr,.011],[dr*.55,.011],[dr*.5,.022],[.02,.022]];B.lathe('disc',h,xa,c.R,g*zd,g,48);for(let i=0;i<5;i++)B.cyl('steel',.006,.03,'z',xa+Math.cos(i*1.2566)*.052,c.R+Math.sin(i*1.2566)*.052,g*(zd+.035),{seg:8})});
    const ca=front?Math.PI*.82:Math.PI*.2,cr=dr*.82,cxx=xa+Math.cos(ca)*cr,cy=c.R+Math.sin(ca)*cr;
    def('balata_'+K,'balata',n+' balata','fren',1,{need:'lift',deps:[T,'kaliper_'+K],bolts:[[cxx,cy,g*(zd+.024),0,0,g]],out:[0,.3,g]},B=>{for(const d of[-.017,.017]){B.box('cast',.05,.085,.009,cxx,cy,g*(zd+d),{rz:ca,b:.003});B.box('steel',.052,.09,.003,cxx,cy,g*(zd+d*1.4),{rz:ca,b:.001})}});
    def('kaliper_'+K,'kaliper',n+' kaliper','fren',4,{need:'lift',deps:[T],bolts:[-.05,.05].map(d=>[cxx-Math.sin(ca)*d,cy+Math.cos(ca)*d,g*(zd+.045),0,0,g]),out:[Math.cos(ca),.2,g*.4]},B=>{const kk=c.lv>4?'red':'cast';for(const d of[-.036,.036])B.box(kk,.065,.125,.024,cxx,cy,g*(zd+d),{rz:ca,b:.01,seg:2});B.box(kk,.02,.12,.09,cxx+Math.cos(ca)*.036,cy+Math.sin(ca)*.036,g*zd,{rz:ca,b:.006});B.cyl('steel',.02,.03,'z',cxx,cy,g*(zd-.055));B.tube('rubber',[[cxx,cy,g*(zd-.06)],[cxx,cy+.07,g*(zd-.13)],[xa+.02,ty-.12,g*(zb+.03)]],.006)});
    def('porya_'+K,'porya',n+' porya ve rulman','yuruyen',4,{need:'lift',deps:['disk_'+K,'balata_'+K,...((c.drive=='rwd')!=front?['aks_'+k]:[])],bolts:[[xa+.045,c.R+.045,g*(xh+.012)],[xa-.045,c.R+.045,g*(xh+.012)],[xa,c.R-.06,g*(xh+.012)]].map(b=>[...b,0,0,g]),out:[0,0,g]},B=>{B.cyl('steel',.068,.014,'z',xa,c.R,g*(xh+.02));B.cyl('steel',.03,.06,'z',xa,c.R,g*(xh+.03));B.cyl('cast',.055,.05,'z',xa,c.R,g*(xh-.012));B.box('cast',.05,.24,.03,xa,c.R+.02,g*(xh-.02),{b:.01})});
    def('amortisor_'+K,'amortisor',n+' amortisör','yuruyen',5,{need:'lift',deps:[T],bolts:[[xa,c.R+.1,g*(xh+.0),0,0,g],[xa,c.R+.15,g*(xh+.0),0,0,g]],out:[0,-.4,g]},B=>{const a=V(xa,c.R+.09,g*(xh-.03)),b=V(xa,ty+.01,g*sz),q=t=>{const p=a.clone().lerp(b,t);return[p.x,p.y,p.z]};B.tube(c.lv>5?'amber':'black',[q(0),q(.55)],.024,{n:2,s:14});B.tube('chrome',[q(.5),q(1)],.009,{n:2});const co=[],N=6;for(let i=0;i<=N*12;i++){const t=.34+.62*i/(N*12),p=a.clone().lerp(b,t),an=i/12*Math.PI*2;co.push([p.x+Math.cos(an)*.05,p.y,p.z+Math.sin(an)*.05])}B.tube(c.lv>5?'red':'trim',co,.0065,{n:150,s:6,t:.5});const u=q(.33);B.cyl('steel',.057,.008,'y',...u);B.cyl('rubber',.056,.022,'y',...q(.98))});
    def('salincak_'+K,'salincak',n+' salıncak','yuruyen',3,{need:'lift',deps:[T,...((c.drive=='rwd')!=front?['aks_'+k]:[])],bolts:[[xa+.12,c.R-.11,g*.34,0,-1,0],[xa-.12,c.R-.11,g*.34,0,-1,0],[xa,c.R-.13,g*(xh-.03),0,-1,0]],out:[0,-1,0]},B=>{const y=c.R-.095;for(const d of[-1,1]){B.tube('cast',[[xa+d*.12,y,g*.34],[xa+d*.05,y-.005,g*(.34+xh)/2],[xa,y-.01,g*(xh-.03)]],.017,{n:12});B.cyl('rubber',.026,.05,'x',xa+d*.12,y,g*.34)}B.box('cast',.1,.012,.06,xa,y,g*((.34+xh)/2+.02));B.sph('steel',.022,xa,y,g*(xh-.03))});
    if(front)def('rot_'+K,'rot',n+' rot mili','yuruyen',2,{need:'lift',deps:[T],bolts:[[xa-.1,c.R-.035,g*(xh-.03),0,1,0],[xa-.1,c.R-.045,g*.32,0,-1,0]],out:[0,-.6,g]},B=>{const y=c.R-.045;B.tube('steel',[[xa-.1,y,g*.24],[xa-.1,y,g*(xh-.03)]],.009,{n:2});B.sph('cast',.02,xa-.1,y,g*(xh-.03));for(let i=0;i<5;i++)B.tor('rubber',.022,.006,'z',xa-.1,y,g*(.25+i*.018),14);B.box('cast',.09,.02,.02,xa-.06,y,g*(xh-.03))});
  }
  const sum=L.reduce((a,p)=>a+p.w,0);for(const p of L)p.price=Math.max(150,Math.round(c.price*.62*p.w/sum/50)*50);
  const by=Object.fromEntries(L.map(p=>[p.id,p]));for(const p of L)p.deps=[...new Set(p.deps)].filter(d=>by[d]);
  return{list:L,by,S,ex,ey,radX,plugs};
}
// son eklenen n tepe noktasını z ekseninden x eksenine çevir
function rotLast(b,n,p){for(let i=b.p.length/3-n;i<b.p.length/3;i++)for(const[a,o]of[[b.p,p],[b.n,V(0,0,0)]]){const x=a[i*3]-o.x,z=a[i*3+2]-o.z;a[i*3]=o.x+z;a[i*3+2]=o.z-x}}
function convex(p){p=[...p].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const h=q=>{const r=[];for(const a of q){while(r.length>1&&(r.at(-1)[0]-r.at(-2)[0])*(a[1]-r.at(-2)[1])-(r.at(-1)[1]-r.at(-2)[1])*(a[0]-r.at(-2)[0])<=0)r.pop();r.push(a)}r.pop();return r};return[...h(p),...h(p.reverse())]}
function wheel(B,c,x,y,z,g,rr,st){
  const R=c.R,h=c.tw/2;
  B.lathe('rubber',[[rr-.004,-h*.82],[rr+.012,-h*.9],[(R+rr)/2,-h*1.02],[R-.022,-h*.95],[R-.006,-h*.82],[R,-h*.6],[R,-h*.36],[R-.008,-h*.34],[R-.008,-h*.28],[R,-h*.26],[R,-h*.04],[R-.008,-h*.02],[R-.008,h*.02],[R,h*.04],[R,h*.26],[R-.008,h*.28],[R-.008,h*.34],[R,h*.36],[R,h*.6],[R-.006,h*.82],[R-.022,h*.95],[(R+rr)/2,h*1.02],[rr+.012,h*.9],[rr-.004,h*.82]],x,y,z,g,56);
  for(let i=0;i<44;i++){const a=i/44*Math.PI*2;for(const s of[-1,1])B.box('trim',.004,.01,h*.3,x+Math.cos(a+s*.03)*(R-.004),y+Math.sin(a+s*.03)*(R-.004),z+s*h*.74,{b:.001,rz:a+s*.03})}
  const k=st==3?'gun':st==4||!st?'steel':'alu',zo=h*.36;
  B.lathe(k,[[rr-.004,-h*.84],[rr+.008,-h*.88],[rr+.004,-h*.8],[rr-.02,-h*.7],[rr-.03,-h*.2],[rr-.03,h*.35],[rr-.012,h*.7],[rr+.005,h*.8],[rr+.009,h*.88],[rr,h*.9],[rr-.008,h*.82],[rr-.02,h*.66],[rr-.036,h*.35],[rr-.036,-h*.2],[rr-.026,-h*.7]],x,y,z,g,56);
  const q=rr-.03,spoke=(a,w0,w1,d,dep,z1=.0)=>{const s=new THREE.Shape();s.moveTo(-w0,.045);s.lineTo(w0,.045);s.lineTo(w1,q+.006);s.lineTo(-w1,q+.006);s.closePath();const e=new THREE.ExtrudeGeometry(s,{depth:d,bevelSize:.004,bevelThickness:.005,bevelSegments:2});const p=e.attributes.position;for(let i=0;i<p.count;i++){const t=(p.getY(i)-.045)/(q-.045);p.setZ(i,p.getZ(i)+dep*t*t+z1)}e.computeVertexNormals();if(g<0){e.rotateY(Math.PI)}e.rotateZ(a);B.add(k,e,B.at(x,y,z+g*(zo-.012)))};
  if(st==1)for(let i=0;i<5;i++)spoke(i*1.2566,.03,.022,.016,h*.3);
  else if(st==2)for(let i=0;i<5;i++)for(const d of[-.17,.17])spoke(i*1.2566+d,.012,.011,.016,h*.32);
  else if(st==3)for(let i=0;i<6;i++)spoke(i*1.0472,.024,.034,.022,h*.05);
  else if(st==5)for(let i=0;i<14;i++)spoke(i*Math.PI/7,.008,.017,.012,h*.25);
  else{B.lathe(k,[[q+.004,-.01],[q*.86,.022],[q*.7,.005],[q*.45,.002],[.06,.02],[.001,.02],[.001,.012],[.06,.01],[q*.45,-.008],[q*.7,-.006],[q*.86,.01],[q+.002,-.02]],x,y,z+g*(zo-.012),g,40);for(let i=0;i<10;i++){const a=i*.6283;B.cyl('trim',.013,.012,'z',x+Math.cos(a)*q*.8,y+Math.sin(a)*q*.8,z+g*(zo-.004),{seg:10})}}
  B.lathe(k,[[.075,-.02],[.075,.006],[.066,.014],[.03,.014],[.028,.03],[.001,.031]],x,y,z+g*(zo-.008),g,30);
  if(st==4){B.lathe('chrome',[[.042,.02],[.038,.04],[.02,.05],[.001,.052]],x,y,z+g*(zo-.012),g,24);B.tor('chrome',rr+.004,.005,'z',x,y,z+g*h*.9,48)}
}
