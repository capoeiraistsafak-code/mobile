// Konvoy hareketi: baş araba, liderin ayak izlerini sürer; arkadakiler baş arabanın gerçekten geçtiği yolu izler.
// Çizim yok: tarayıcısız da sınanır.
const PI=Math.PI, hyp=Math.hypot, ang=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
export const ARALIK=7.4, ATARABA=3.15; // iki araba arası; at ile araba gövdesi arası
export class Kervan{
  constructor(){ this.yol=[];this.iz=[];this.v=0;this.x=this.z=this.yaw=this.s=0;this.hazir=false }
  // lideri görmeden uzaklaşınca ya da ışınlanınca: arkasına düz dizilir
  diz(x,z,yaw,geri=6){ const sx=Math.sin(yaw),cz=Math.cos(yaw); this.x=x-sx*geri;this.z=z-cz*geri;this.yaw=yaw;this.v=0;this.s=0;this.yol=[];for(let i=96;i>=0;i-=2)this.yol.push({x:this.x-sx*i,z:this.z-cz*i,s:-i});this.iz=[{x,z}];this.hazir=true;return this }
  get kalan(){ let t=0,a=this;for(const p of this.iz){t+=hyp(p.x-a.x,p.z-a.z);a=p}return t }
  // yer: liderin yeri; ayakta: yere basıyor mu (uçarken ve tırmanırken iz bırakmaz)
  adim(dt,yer,{bekle=false,ayakta=true,enHizli=8.6,mesafe=6.5,carp}={}){
    if(!this.hazir)this.diz(yer.x,yer.z,yer.yaw||0);
    const son=this.iz[this.iz.length-1]||this; if(ayakta&&hyp(yer.x-son.x,yer.z-son.z)>1.3){this.iz.push({x:yer.x,z:yer.z});if(this.iz.length>160)this.iz.shift()}
    while(this.iz.length>1&&hyp(this.iz[0].x-this.x,this.iz[0].z-this.z)<2.6)this.iz.shift();
    // lider geri dönüp yaklaştıysa uzun yolu dolaşma
    if(this.iz.length>6&&hyp(yer.x-this.x,yer.z-this.z)<mesafe*.8){this.iz=[{x:yer.x,z:yer.z}]}
    const h=this.iz[0],D=hyp(yer.x-this.x,yer.z-this.z),k=this.kalan; let hed=bekle||!h||D<mesafe?0:Math.min(enHizli,Math.max(0,(k-mesafe)*1.1));
    let don=0; if(h&&hed>0){ const f=ang(Math.atan2(h.x-this.x,h.z-this.z)-this.yaw);if(Math.abs(f)>.7)hed=Math.min(hed,2.6);don=Math.max(-1,Math.min(1,f*3))*Math.min(2.2,.5+this.v*.7) }
    return this.ilerle(dt,hed,don,carp) }
  // sürücü yerinde oturan oyuncu: istenen yöne (dünya, boyu 0..1) döner, yavaşken geniş, hızlıyken daha geniş
  surus(dt,g,{carp}={}){ const m=Math.min(1,hyp(g.x,g.z)),f=m>.1?ang(Math.atan2(g.x,g.z)-this.yaw):0; let hed=m<.1?0:(g.kos?10:5.5)*m; if(Math.abs(f)>.7)hed=Math.min(hed,2.6); this.iz=[{x:this.x,z:this.z}]; return this.ilerle(dt,hed,m>.1?Math.max(-1,Math.min(1,f*2.5))*Math.min(1.5,.35+this.v*.45):0,carp) }
  ilerle(dt,hed,don,carp){
    this.v+=(hed-this.v)*Math.min(1,dt*(hed>this.v?1.6:3.5)); if(this.v<.03){this.v=0;return this} this.yaw=ang(this.yaw+don*dt);
    const ox=this.x,oz=this.z; const p={x:ox+Math.sin(this.yaw)*this.v*dt,z:oz+Math.cos(this.yaw)*this.v*dt}; carp?.(p); this.x=p.x;this.z=p.z; const d=hyp(p.x-ox,p.z-oz); this.s+=d;
    const u=this.yol[this.yol.length-1]; if(!u||this.s-u.s>.5)this.yol.push({x:p.x,z:p.z,s:this.s}); while(this.yol.length>4&&this.yol[1].s<this.s-90)this.yol.shift(); return this }
  // baş arabanın atından geriye doğru g metre
  nokta(g){ const s=this.s-g,Y=this.yol; if(g<=0||!Y.length)return{x:this.x,z:this.z}; let a=0,b=Y.length-1; if(s>=Y[b].s){const u=Y[b],k=(s-u.s)/Math.max(.001,this.s-u.s);return{x:u.x+(this.x-u.x)*k,z:u.z+(this.z-u.z)*k}} if(s<=Y[0].s)return{x:Y[0].x,z:Y[0].z}; while(b-a>1){const m=a+b>>1;Y[m].s<=s?a=m:b=m} const p=Y[a],q=Y[b],k=(s-p.s)/(q.s-p.s||1);return{x:p.x+(q.x-p.x)*k,z:p.z+(q.z-p.z)*k} }
  // i. arabanın yeri: at ve gövde ayrı ayrı döner
  araba(i){ const g=i*ARALIK,on=this.nokta(g-1.2<0?0:g-1.2),at=this.nokta(g),ar=this.nokta(g+ATARABA),so=this.nokta(g+ATARABA+1.6); return{at:{...at,yaw:i===0?this.yaw:Math.atan2(on.x-ar.x,on.z-ar.z)},govde:{...ar,yaw:Math.atan2(at.x-so.x,at.z-so.z)}} }
}
