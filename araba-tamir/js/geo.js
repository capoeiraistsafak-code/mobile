// Malzemeye göre birleştirilen geometri toplayıcı ve gövde yüzeyi matematiği.
const V=(x,y,z)=>new THREE.Vector3(x,y,z), lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
class Geo{
  constructor(){this.m={};this.M=null}
  buf(k){return this.m[k]||(this.m[k]={p:[],n:[],i:[]})}
  add(k,g,mx){
    if(mx)g.applyMatrix4(mx); if(this.M)g.applyMatrix4(this.M);
    const b=this.buf(k),o=b.p.length/3,p=g.attributes.position.array,n=g.attributes.normal.array;
    for(let i=0;i<p.length;i++){b.p.push(p[i]);b.n.push(n[i])}
    if(g.index)for(const i of g.index.array)b.i.push(i+o); else for(let i=0;i<p.length/3;i++)b.i.push(i+o);
    g.dispose();return this;
  }
  at(x,y,z,rx=0,ry=0,rz=0){return new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(1,1,1))}
  // pahlı kutu
  box(k,w,h,d,x,y,z,o={}){
    const b=Math.min(o.b??.008,w/2.2,h/2.2,d/2.2),s=new THREE.Shape(),a=w/2-b,c=h/2-b;
    s.moveTo(-a,-c);s.lineTo(a,-c);s.lineTo(a,c);s.lineTo(-a,c);
    const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelThickness:b,bevelSize:b,bevelSegments:o.seg||1,steps:1});
    g.translate(0,0,-(d-2*b)/2);return this.add(k,g,this.at(x,y,z,o.rx,o.ry,o.rz));
  }
  cyl(k,r,h,ax,x,y,z,o={}){
    const g=new THREE.CylinderGeometry(o.r2??r,r,h,o.seg||20,1,!!o.open);
    return this.add(k,g,this.at(x,y,z,ax=='z'?Math.PI/2:0,0,ax=='x'?-Math.PI/2:0));
  }
  sph(k,r,x,y,z){return this.add(k,new THREE.SphereGeometry(r,14,10),this.at(x,y,z))}
  tor(k,r,t,ax,x,y,z,seg=28){return this.add(k,new THREE.TorusGeometry(r,t,8,seg),this.at(x,y,z,ax=='y'?Math.PI/2:0,ax=='x'?Math.PI/2:0,0))}
  tube(k,pts,r,o={}){const c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),!!o.closed,'catmullrom',o.t??.4);return this.add(k,new THREE.TubeGeometry(c,o.n||pts.length*6,r,o.s||8,!!o.closed))}
  // çevirme profili: pts [yarıçap, eksen]; eksen z
  lathe(k,pts,x,y,z,sg=1,seg=36){const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);return this.add(k,g,this.at(x,y,z,sg*Math.PI/2))}
  plate(k,shape,d,mx,b=0){const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1,curveSegments:16});return this.add(k,g,mx)}
  // P[i][j] nokta ızgarasından kalınlıklı sac
  shell(k,P,o={}){
    const nu=P.length,nv=P[0].length,N=[],c=o.c||V(0,.55,0),t=o.t??.012,cen=V(0,0,0),sum=V(0,0,0),e1=V(0,0,0),e2=V(0,0,0);
    for(let i=0;i<nu;i++){N.push([]);for(let j=0;j<nv;j++){
      e1.subVectors(P[Math.min(nu-1,i+1)][j],P[Math.max(0,i-1)][j]);e2.subVectors(P[i][Math.min(nv-1,j+1)],P[i][Math.max(0,j-1)]);
      const n=V(0,0,0).crossVectors(e1,e2);if(n.length()>1e-9)n.normalize();else n.set(0,0,0);N[i].push(n);cen.add(P[i][j]);sum.add(n)}}
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)if(N[i][j].lengthSq()<.5)N[i][j].copy((N[i][j+1]||N[i][j-1]).lengthSq()>.5?(N[i][j+1]||N[i][j-1]):(N[i+1]||N[i-1])[j]);
    cen.multiplyScalar(1/(nu*nv));const mid=cen.clone();cen.sub(c);const f=o.flip??(sum.dot(cen)<0);
    const put=(b,pt,n,s)=>{b.p.push(pt.x,pt.y,pt.z);b.n.push(n.x*s,n.y*s,n.z*s)};
    const face=(key,off,sg)=>{const b=this.buf(key),o0=b.p.length/3;
      for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)put(b,P[i][j].clone().addScaledVector(N[i][j],(f?-1:1)*off),N[i][j],(f?-1:1)*sg);
      for(let i=0;i<nu-1;i++)for(let j=0;j<nv-1;j++){const a=o0+i*nv+j,q=a+nv;(f?sg<0:sg>0)?b.i.push(a,q,q+1,a,q+1,a+1):b.i.push(a,q+1,q,a,a+1,q+1)}};
    face(k,o.off||0,1); if(t<=0)return this;
    face(o.in||k,(o.off||0)-t,-1);
    const b=this.buf(o.rim||k),s=f?-1:1,ring=[];
    for(let i=0;i<nu;i++)ring.push([i,0]);for(let j=1;j<nv;j++)ring.push([nu-1,j]);for(let i=nu-2;i>=0;i--)ring.push([i,nv-1]);for(let j=nv-2;j>=0;j--)ring.push([0,j]);
    for(let q=0;q<ring.length-1;q++){const [a,bb]=ring[q],[d,e]=ring[q+1],A=P[a][bb].clone().addScaledVector(N[a][bb],s*(o.off||0)),B=P[d][e].clone().addScaledVector(N[d][e],s*(o.off||0)),C=A.clone().addScaledVector(N[a][bb],-s*t),D=B.clone().addScaledVector(N[d][e],-s*t);
      const n=V(0,0,0).crossVectors(V(0,0,0).subVectors(B,A),V(0,0,0).subVectors(C,A));if(n.lengthSq()<1e-14)continue;n.normalize();const w=n.dot(V(0,0,0).subVectors(A,mid))<0;if(w)n.negate();
      const o0=b.p.length/3;for(const p of[A,B,C,D])put(b,p,n,1);w?b.i.push(o0,o0+2,o0+1,o0+1,o0+2,o0+3):b.i.push(o0,o0+1,o0+2,o0+1,o0+3,o0+2)}
    return this;
  }
}
const gridP=(nu,nv,f)=>{const P=[];for(let i=0;i<=nu;i++){P.push([]);for(let j=0;j<=nv;j++)P[i].push(f(i/nu,j/nv))}return P};

// Bir aracın bütün yüzeyleri aynı fonksiyonlardan çıkar; bu yüzden paneller birbirine oturur.
function surf(c){
  const xF=c.L/2,xR=-c.L/2,xsf=xF-c.ef,xsr=xR+c.er,Ra=c.R+.055,TH=.85,thz=f=>Math.asin(Math.pow(f,c.n/2))*2/Math.PI,TL=thz(.6),TR=thz(.7);
  const base=x=>c.W*(1-.035*Math.pow(Math.min(Math.abs(x),c.L/2)/(c.L/2),2)*2);
  const hw=x=>{let u=0,b=x;if(x>xsf){u=(x-xsf)/c.ef;b=xsf}else if(x<xsr){u=(xsr-x)/c.er;b=xsr}return base(b)*Math.pow(Math.max(0,1-Math.pow(Math.min(1,u),c.n)),1/c.n)};
  const topY=x=>{if(x>c.a0)return lerp(c.yc,c.yn,Math.pow(Math.min(1,(x-c.a0)/(xF-c.a0)),c.hp));if(x<c.b0)return lerp(c.yb,c.yt,Math.pow(Math.min(1,(c.b0-x)/Math.max(.05,c.b0-xR)),1.6));return lerp(c.yc,c.yb,(c.a0-x)/(c.a0-c.b0))};
  const sec=t=>1-.075*Math.pow(clamp(1-t,0,1),2.2)-.02*Math.pow(clamp(t,0,1),4);
  const rk=(y,d)=>{const s=c.s,top=d>0?c.yn:c.yt,t=(y-s)/(top-s);return -(d>0?c.rake:c.rake*.35)*Math.pow(Math.max(0,t-.4),1.3)*1.6-.05*Math.pow(Math.max(0,1-t),3)};
  const cf=x=>x>xsf?(x-xsf)/c.ef:x<xsr?(xsr-x)/c.er:0;
  const flare=(x,y)=>{let f=0;for(const a of[c.fa,c.ra]){const d=Math.hypot(x-a,y-c.R)-Ra;f+=.02*Math.exp(-(d*d)/.004)}return f};
  const sideZ=(x,y)=>{const t=(y-c.s)/(topY(x)-c.s);return hw(x)*sec(t)+(cf(x)>.05?0:.007*Math.exp(-Math.pow((t-.74)/.05,2))-.006*Math.exp(-Math.pow((t-.3)/.08,2)))+flare(x,y)*(1-cf(x))};
  const bot=x=>{let b=c.s;for(const a of[c.fa,c.ra]){const d=Math.abs(x-a);if(d<Ra)b=Math.max(b,c.R+Math.sqrt(Ra*Ra-d*d))}return b};
  const zE=x=>sideZ(x,topY(x)-c.ro)-c.ro;
  // yan panel noktası; r satırı 0..1 düz yüzey, 1..2 üst kıvrım
  const sideP=(x,r,sg,o=0)=>{const T=topY(x),b=Math.min(bot(x),T-c.ro-.01);let y,z;if(r<=1){y=lerp(b,T-c.ro,r);z=sideZ(x,y)}else{const a=(r-1)*Math.PI/2;y=T-c.ro+c.ro*Math.sin(a);z=sideZ(x,T-c.ro)-c.ro*(1-Math.cos(a))}
    const d=x>0?1:-1;return V(x+d*rk(y,d)*cf(x),y,sg*(z+o))};
  const xsOf=(x0,x1)=>{const s=new Set([x0,x1]),n=Math.ceil((x1-x0)/.07);for(let i=1;i<n;i++)s.add(+lerp(x0,x1,i/n).toFixed(4));for(const a of[c.fa,c.ra])for(let k=0;k<=18;k++){const x=a-Ra*Math.cos(k/18*Math.PI);for(const e of[0,.0015])if(x+e>x0&&x+e<x1)s.add(+(x+e).toFixed(4));if(k==0&&x-.0015>x0&&x-.0015<x1)s.add(x-.0015)}return[...s].sort((a,b)=>a-b)};
  const sidePanel=(x0,x1,sg)=>xsOf(x0,x1).map(x=>{const r=[];for(let j=0;j<=14;j++)r.push(sideP(x,j/14,sg));for(let j=1;j<=6;j++)r.push(sideP(x,1+j/6,sg));return r});
  const cs=th=>Math.pow(Math.max(0,Math.cos(th*Math.PI/2)),2/c.n),sn=th=>Math.sign(th)*Math.pow(Math.abs(Math.sin(th*Math.PI/2)),2/c.n);
  // burun (d=1) / kuyruk (d=-1) sarması
  const endP=(d,th,y,o=0)=>{const C=cs(th),S=sn(th),e=d>0?c.ef:c.er,xs=d>0?xsf:xsr,B=base(xs),x0=xs+d*e*C,T=topY(x0),t=(y-c.s)/(T-c.s);let nx=Math.pow(C,c.n-1)/e,nz=Math.pow(Math.abs(S),c.n-1)/B;const l=Math.hypot(nx,nz);nx/=l;nz/=l;
    return V(x0+d*rk(y,d)*C+d*nx*o,y,B*sec(t)*S+Math.sign(S)*nz*o)};
  const endT=(d,th)=>topY((d>0?xsf:xsr)+d*(d>0?c.ef:c.er)*cs(th));
  const endPanel=(d,t0,t1,y0,y1,o=0,nu=26,nv=8)=>gridP(nu,nv,(u,v)=>{const th=lerp(t0,t1,u);return endP(d,th,lerp(typeof y0=='function'?y0(th):y0,typeof y1=='function'?y1(th):y1,v),o)});
  const endRoll=(d,t0,t1)=>gridP(30,6,(u,v)=>{const th=lerp(t0,t1,u),T=endT(d,th),a=v*Math.PI/2,p=endP(d,th,T-c.ro+c.ro*Math.sin(a)*.999,-c.ro*(1-Math.cos(a)));return p});
  // kaput / bagaj üstü: a0/b0 çizgisinden burun kıvrımının iç kenarına
  const deck=(d,g=.006)=>gridP(30,16,(u,v)=>{const th=lerp(-1,1,u),S=sn(th),xb=d>0?c.a0+.09*(1-S*S)+.035:c.b0-.05*(1-S*S)-.02,E=endP(d,th,endT(d,th)-.001,-c.ro),zb=(zE(d>0?c.a0:c.b0)-g)*S,x=lerp(xb,E.x-d*g*cs(th),v),z=lerp(zb,E.z-Math.sign(S)*g*Math.abs(S),v),T=topY(lerp(xb,(d>0?xsf:xsr)+d*(d>0?c.ef:c.er)*cs(th),v));
    return V(x,T+c.crown*(1-S*S)*(1-Math.pow(v,5)),z)});
  // sera (cam bölgesi)
  const zr=c.tum,A0=[c.a0,c.yc],A1=[c.a1,c.H-.035],B1=[c.b1,c.H-.05],B0=[c.b0,c.yb];
  const line=(k,t)=>{const[a,b,h]=k==0?[A0,A1,.018]:k==1?[A1,B1,.045]:[B1,B0,c.rear=='pickup'?.004:.03];const q=4*t*(1-t)*h,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return[lerp(a[0],b[0],t)+(k==1?0:dy/l*q),lerp(a[1],b[1],t)-dx/l*q]};
  const G=(x,y)=>{const b=topY(x),t=clamp((y-b)/(c.H-.03-b),0,1.05),z0=zE(clamp(x,c.b0,c.a0))+c.ro*.35;return lerp(z0,Math.min(z0,c.W*zr),Math.pow(t,1.25))+.012*Math.sin(Math.PI*Math.min(1,t))};
  const top=(k,t0,t1,nu,s1=1)=>gridP(nu,20,(u,v)=>{const t=lerp(t0,t1,u),s=lerp(-s1,s1,v),[x,y]=line(k,t),bul=k==0?lerp(.1,.05,t):k==1?lerp(.05,-.035,t):lerp(-.035,-.05,t);return V(x+bul*(1-s*s),y+(k==1?.03:k==0?.03*t:.03*(1-t))*(1-s*s),s*G(x,y))});
  const poly=[];for(let k=0;k<3;k++)for(let i=0;i<=16;i++)poly.push(line(k,i/16));
  const roofAt=x=>{for(let i=0;i<poly.length-1;i++){const a=poly[i],b=poly[i+1];if(x<=a[0]&&x>=b[0]&&a[0]>b[0])return lerp(a[1],b[1],(a[0]-x)/(a[0]-b[0]))}return x>c.a0?c.yc:c.yb};
  const win=(x0,x1,sg,gap=.045,o=-.006,full)=>{const n=16;return gridP(n,8,(u,v)=>{const x=lerp(x0,x1,u),b=topY(x)-(full?.015:.02),t=Math.max(b+.002,roofAt(x)-gap),y=lerp(b,t,v);return V(x,y,sg*(G(x,y)+o))})};
  const x1f=xsf+c.ef*cs(TH)-.005,x1r=xsr-c.er*cs(TH)+.005,d0=c.fa-Ra-.07;
  return{xF,xR,xsf,xsr,Ra,TH,TL,TR,thz,hw,topY,sideZ,sideP,sidePanel,endP,endT,endPanel,endRoll,deck,line,G,top,poly,roofAt,win,zE,x1f,x1r,d0,bot,sn,cs};
}
