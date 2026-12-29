// Boz Motor · Çarpışma: dönük kutular ve rampalar ızgarada tutulur. Yalnızca yakındaki parçalar sınanır.
// Parça: {x,z,hw,hd,y0,y1,ry} ve rampa için rise:1 (yükseklik arkadan öne artar)
export function carpisma(height, su) {
  const CG=8,grid=new Map(); const kk=(a,b)=>a*100003+b;
  function addCol(list,tag){ for(const c of list){ c.tag=tag; c.s=Math.sin(c.ry);c.c=Math.cos(c.ry); const R=Math.hypot(c.hw,c.hd); for(let a=Math.floor((c.x-R)/CG);a<=Math.floor((c.x+R)/CG);a++)for(let b=Math.floor((c.z-R)/CG);b<=Math.floor((c.z+R)/CG);b++){const k=kk(a,b);(grid.get(k)||grid.set(k,[]).get(k)).push(c)} } }
  function delCol(tag){ for(const [k,l] of grid){const n=l.filter(c=>c.tag!==tag);if(n.length!==l.length){if(n.length)grid.set(k,n);else grid.delete(k)}} }
  const near=(x,z)=>grid.get(kk(Math.floor(x/CG),Math.floor(z/CG)));
  const top=(c,lz)=>c.rise?c.y0+Math.max(0,Math.min(1,(lz/c.hd+1)/2))*(c.y1-c.y0):c.y1;
  function ground(x,z,y){ let h=height(x,z); const l=near(x,z); if(l)for(const c of l){ const dx=x-c.x,dz=z-c.z,lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c; if(Math.abs(lx)<=c.hw&&Math.abs(lz)<=c.hd){const t=top(c,lz);if(t<=y+.65&&t>h)h=t} } return h; }
  function collide(p,r,H=1.6){ const l=near(p.x,p.z); let hit=false; if(l)for(let it=0;it<2;it++)for(const c of l){ const dx=p.x-c.x,dz=p.z-c.z,lx=dx*c.c-dz*c.s,lz=dx*c.s+dz*c.c; const ex=c.hw+r-Math.abs(lx),ez=c.hd+r-Math.abs(lz); if(ex<=0||ez<=0)continue; if(p.y+.65>=top(c,Math.max(-c.hd,Math.min(c.hd,lz)))||p.y+H<=c.y0)continue; if(c.rise&&p.y+.65>=c.y0+((lz/c.hd+1)/2)*(c.y1-c.y0)-.35)continue; let ox=0,oz=0; if(ex<ez)ox=ex*Math.sign(lx||1);else oz=ez*Math.sign(lz||1); p.x+=ox*c.c+oz*c.s;p.z+=-ox*c.s+oz*c.c;hit=true; } return hit; }
  function blockedAt(x,z,y,pad=0){ const l=near(x,z); if(l)for(const c of l){const dx=x-c.x,dz=z-c.z;const lz=dx*c.s+dz*c.c;if(Math.abs(dx*c.c-dz*c.s)<c.hw+pad&&Math.abs(lz)<c.hd+pad&&(y===undefined||y>c.y0&&y<top(c,lz)))return c} return null; }
  /* ---- Motorun hareket çekirdeği için dünya bağlantısı ---- */
  const ic=(c,x,z,pad)=>{const dx=x-c.x,dz=z-c.z;return Math.abs(dx*c.c-dz*c.s)<c.hw+pad&&Math.abs(dx*c.s+dz*c.c)<c.hd+pad}, lzz=(c,x,z)=>(x-c.x)*c.s+(z-c.z)*c.c;
  // dikey yüzey araması: ışını kutuların yan yüzleriyle kesiştirir. tepe: o noktadaki dolu sütunun üstü
  const tepe=(x,z,y,o)=>{const l=near(x,z);let t=y;o.durak=false;if(l)for(let d=1;d--;)for(const c of l){if(!ic(c,x,z,0)||c.y0>t+.4)continue;const h=top(c,lzz(c,x,z));if(h>t+.01){t=h;o.durak=!!c.durak;d=1}}return o.tepe=t};
  function yuzey(x,z,dx,dz,uz,y){ const A=near(x,z),B=near(x+dx*uz,z+dz*uz);let en=uz,b=null,bx=0,bz=0; for(const l of A===B?[A]:[A,B])if(l)for(const c of l){ if(y<=c.y0||y>=c.y1)continue; const ox=x-c.x,oz=z-c.z,lx=ox*c.c-oz*c.s,lz=ox*c.s+oz*c.c,ux=dx*c.c-dz*c.s,uy=dx*c.s+dz*c.c; const ax=Math.abs(ux)<1e-6?(Math.abs(lx)<c.hw?-1e9:1e9):(-Math.sign(ux)*c.hw-lx)/ux,az=Math.abs(uy)<1e-6?(Math.abs(lz)<c.hd?-1e9:1e9):(-Math.sign(uy)*c.hd-lz)/uy; const d=Math.max(ax,az); if(d>=en||d<-.45)continue; const hx=lx+ux*d,hz=lz+uy*d; if(Math.abs(hx)>c.hw+.001||Math.abs(hz)>c.hd+.001||c.rise&&y>=top(c,hz))continue; en=d;b=c;if(ax>az){bx=-Math.sign(ux);bz=0}else{bx=0;bz=-Math.sign(uy)} } if(!b)return null; const o={d:en,dx,dz,nx:bx*b.c+bz*b.s,nz:-bx*b.s+bz*b.c,sac:bz?b.sac||0:0}; tepe(x+dx*en-o.nx*.2,z+dz*en-o.nz*.2,y,o); if(bz&&b.sac){o.tepe=b.y1+(b.kz||0);o.durak=false} return o }
  const dunya={ yuzey, zemin:(x,z,y)=>ground(x,z,y), it:(p,r,H)=>collide(p,r,H), su,
    tavan(x,z,y,r=0){let t=Infinity;const l=near(x,z);if(l)for(const c of l)if(c.y0>y+.7&&c.y0<t&&ic(c,x,z,r))t=c.y0;return t},
    engel(x,z,a,uz,y){const s=Math.sin(a),q=Math.cos(a),ust=(X,Z)=>{let t=-99;const l=near(X,Z);if(l)for(const c of l)if(ic(c,X,Z,0)){const h=top(c,lzz(c,X,Z));if(c.y0<y+1.1&&h>y+.3)t=Math.max(t,h)}return t}; for(let d=.1;d<=uz;d+=.06){const h=ust(x+s*d,z+q*d);if(h>-90){let e=d;while(e<d+1.6&&ust(x+s*(e+.1),z+q*(e+.1))>h-.35)e+=.1;const iy=ground(x+s*(e+.6),z+q*(e+.6),y);return{y:h,d,kalin:Math.abs(iy-y)<1.2?e-d:9,x:x+s*(d+.3),z:z+q*(d+.3)}}}return null},
    dik:()=>true };
  return { addCol, delCol, ground, collide, blockedAt, dunya };
}
