{
const $=i=>document.getElementById(i),fmt=n=>Math.round(n).toLocaleString('tr-TR')+'\u00a0₺',pick=a=>a[Math.random()*a.length|0],rng=(a,b)=>a+Math.random()*(b-a),KEY='ustagaraj1',now=()=>performance.now();
const cache={},cat=m=>cache[m]||(cache[m]=carParts(CAR[m]));
const CONS=new Set(['balata','buji','yag_filtresi','hava_filtresi','v_kayisi','hortum','on_cam','arka_cam']); // onarılamaz, yenisi alınır
const cl=c=>c>=70?'ok':c>=40?'mid':'low',bar=c=>`<div class="bar"><i class="${c>=70?'':c>=40?'m':'l'}" style="width:${Math.max(3,c)}%"></i></div>`;
const plate=()=>`${pick(['34','06','35','16','07','01','41','55'])} ${pick(['UST','GRJ','KRK','PST','BJI','TMR','VTS'])} ${String(rng(10,999)|0).padStart(2,'0')}`;
const LV=x=>Math.floor(1+Math.sqrt(x/120)),need=l=>120*l*l;

// ---- işler ----
const JOBS=[
 {lv:1,t:'Fren yapınca gıcırtı geliyor, araç geç duruyor.',n:'Fren bakımı',f:['balata_ol','balata_or'],r:[['disk_ol','disk_or'],['balata_al','balata_ar']]},
 {lv:1,t:'Bakım zamanı geldi. Filtreleri ve bujileri yeniler misiniz?',n:'Periyodik bakım',f:['yag_filtresi','hava_filtresi','BUJI'],r:[]},
 {lv:1,t:'Sabahları marş basmıyor, sadece tık sesi var.',n:'Çalışmıyor',f:['aku'],r:[['mars'],[]]},
 {lv:1,t:'Akü ışığı yanıyor, ön taraftan ötme sesi geliyor.',n:'Şarj arızası',f:['v_kayisi','alternator'],r:[]},
 {lv:1,t:'Bir farım yanmıyor, arka stop da kırık.',n:'Aydınlatma',f:['far_l','stop_r'],r:[[],['far_r']]},
 {lv:1,t:'Tümsekten geçerken önden tok ses geliyor.',n:'Ön takım',f:['amortisor_ol','amortisor_or'],r:[['salincak_ol'],['rot_or','salincak_or']]},
 {lv:2,t:'Hararet yapıyor, altına su damlatıyor.',n:'Hararet',f:['radyator','hortum'],r:[['devirdaim'],['fan']]},
 {lv:2,t:'Egzoz çok bağırıyor, muayeneden kaldı.',n:'Egzoz',f:['susturucu'],r:[['katalizor'],['egzoz_man','katalizor']]},
 {lv:2,t:'Yokuşta debriyaj kaçırıyor, vites zor geçiyor.',n:'Debriyaj',f:['volan'],r:[[],['sanziman'],['aks_l','aks_r']]},
 {lv:2,t:'Önden hafif çarptım. Görüntüsünü toparlayın.',n:'Ön hasar',f:['on_tampon','far_l','izgara'],r:[['kaput'],['camurluk_l','radyator']]},
 {lv:3,t:'Motor çekmiyor, rölantide titriyor.',n:'Teklemeli çalışma',f:['bobin','BUJI'],r:[['emme'],['yakit_pompasi']]},
 {lv:3,t:'Tekerlekten uğultu geliyor, hızlandıkça artıyor.',n:'Rulman sesi',f:['porya_ol'],r:[['porya_ar'],['teker_ol','teker_or']]},
 {lv:3,t:'Triger değişim kilometresi geldi, geçmeden yapalım.',n:'Triger bakımı',f:['triger','devirdaim','v_kayisi'],r:[]},
 {lv:4,t:'Mavi duman atıyor ve yağ eksiltiyor.',n:'Motor rektifiye',f:['piston1','piston2'],r:[['piston3','kapak'],['eksantrik']]},
 {lv:4,t:'Conta yakmış galiba, su ile yağ karıştı.',n:'Silindir kapağı',f:['kapak'],r:[['eksantrik'],['radyator','hortum']]},
 {lv:5,t:'Motor dibinden vuruntu sesi geliyor.',n:'Krank vuruntusu',f:['krank','piston1'],r:[['piston4','karter'],['volan']]}
];
const map=(m,id)=>{const b=cat(m).by;if(id=='BUJI')return cat(m).plugs;if(b[id])return[id];const p=id.match(/^piston(\d)$/);if(p)return[`piston_l${p[1]}`,`piston_${p[1]}`,`piston_r1`].filter(x=>b[x]).slice(0,1);return[id+'l',id+'r'].filter(x=>b[x])};
let uid=Date.now()%1e9;const nid=()=>++uid;
function newCar(m,lo,hi,o={}){const P={};for(const p of cat(m).list)P[p.id]={c:Math.round(rng(lo,hi)),b:p.bolts.length};return{u:nid(),m,col:o.col||CAR[m].col,fin:'metalik',plate:plate(),parts:P,...o}}
function newOffer(lv){const j=pick(JOBS.filter(j=>j.lv<=lv)),c=pick(CARS.filter(c=>c.lv<=lv+1)),f=[...new Set([...j.f,...(j.r.length?pick(j.r):[])].flatMap(x=>map(c.id,x)))],by=cat(c.id).by;
  const cost=f.reduce((a,i)=>a+by[i].price,0),steps=f.reduce((a,i)=>a+3+by[i].deps.length*2,0);return{u:nid(),m:c.id,n:j.n,t:j.t,f,pay:Math.round((cost*1.3+steps*260+1400)/50)*50,xp:20+f.length*7+j.lv*10,col:pick([c.col,'#d8dadb','#1c1f22','#7a1f1c','#28456b','#8b8f92','#d7d2c2','#33513f'])}}
const newMarket=lv=>{const c=pick(CARS.filter(c=>c.lv<=lv+1)),q=rng(12,62),k=newCar(c.id,Math.max(4,q-28),Math.min(98,q+30),{kind:'own',col:pick([c.col,'#d8dadb','#1c1f22','#7a1f1c','#28456b','#8b8f92'])});for(const p of cat(c.id).list)if(!p.fixed&&Math.random()<.05&&!cat(c.id).list.some(x=>x.deps.includes(p.id)&&!k.parts[x.id]))if(!p.deps.some(d=>k.parts[d]))k.parts[p.id]=null;k.ask=Math.round(value(k)*rng(.82,1.02)/500)*500;return k};
function value(k){const L=cat(k.m).list,b=CAR[k.m].price;let s=0,w=0;for(const p of L){w+=p.w;const q=k.parts[p.id];if(q)s+=p.w*Math.pow(q.c/100,1.15)}return Math.round((b*(.1+.9*s/w)*(k.painted?1.05:1))/100)*100}

let G;
function fresh(){G={v:1,money:60000,xp:0,cars:[],cur:0,inv:[],tool:0,eq:{},offers:[],market:[],done:0,help:0};
  const j={u:nid(),m:'doruk',n:'Fren bakımı',t:'Fren yapınca gıcırtı geliyor, araç geç duruyor.',f:['balata_ol','balata_or'],pay:9500,xp:60,col:'#b8a98a'};take(j,1);
  const own=newCar('findik',22,66,{kind:'own'});G.cars.push(own);refresh()}
function refresh(){const l=LV(G.xp);while(G.offers.length<5)G.offers.push(newOffer(l));while(G.market.length<5)G.market.push(newMarket(l))}
function take(o,first){const k=newCar(o.m,58,94,{kind:'job',col:o.col,job:{n:o.n,t:o.t,f:o.f,pay:o.pay,xp:o.xp}});for(const f of o.f)k.parts[f]={...k.parts[f],c:Math.round(rng(6,30)),old:1,k:first?1:0};G.cars.push(k);G.cur=G.cars.length-1}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){}};
try{G=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!G||G.v!=1||!G.cars)fresh();for(const k of[...G.cars,...G.market])uid=Math.max(uid,k.u);

// ---- araç görünümü ----
const root=new THREE.Group();scene.add(root);let K=null,C=null,A=null,vp={},mode='incele',sel=null,open={},liftT=0,liftY=0,hideBody=false,engine=false,work=null,anims=[],boltG=new THREE.Group(),boltI=null;root.add(boltG);
const hexG=(()=>{const a=new THREE.CylinderGeometry(.0085,.0085,.009,6),b=new THREE.CylinderGeometry(.0125,.0125,.003,14);a.translate(0,.0065,0);b.translate(0,.0015,0);const g=new Geo();g.add('x',a);g.add('x',b);const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(g.m.x.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(g.m.x.n,3));q.setIndex(g.m.x.i);return q})();
const boltM=std('#c9cdd0',.95,.3),boltHot=std('#ffd21f',.5,.35,{emissive:'#a87c00',emissiveIntensity:.5}),boltGreen=std('#4be39a',.4,.35,{emissive:'#0a7a45',emissiveIntensity:.5});
const boltShown=p=>p.cat!='kaporta'&&p.cat!='ic'&&!p.open;
const up=V(0,1,0),q0=new THREE.Quaternion();
function show(first){
  K=G.cars[G.cur];SND.stop();engine=false;sel=null;open={};work=null;anims=[];
  for(const k in vp)for(const m of vp[k].ms){m.geometry.dispose();m.userData.mat.dispose()}
  root.clear();root.add(boltG);boltG.clear();vp={};A=null;if(!K){liftT=0;ui();shadow();return}
  C=CAR[K.m];A=cat(K.m);const pt=plateTex(K.plate);let nb=0;
  for(const d of A.list){const B=new Geo();d.fn(B);const g=new THREE.Group(),ms=[];g.userData.id=d.id;
    for(const k in B.m){const mt=mkMat(k);const m=addMesh(g,B.m[k],mt,k!='glass'&&k!='lens');m.userData.mat=mt;m.userData.id=d.id;
      if(k=='plate'){const P=B.m[k].p,uv=[];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<P.length;i+=3){x0=Math.min(x0,P[i+2]);x1=Math.max(x1,P[i+2]);y0=Math.min(y0,P[i+1]);y1=Math.max(y1,P[i+1])}const front=P[0]>0;for(let i=0;i<P.length;i+=3){const u=(P[i+2]-x0)/(x1-x0);uv.push(front?1-u:u,(P[i+1]-y0)/(y1-y0))}m.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));mt.map=pt}
      m.renderOrder=k=='glass'||k=='lens'?2:0;ms.push(m)}
    vp[d.id]={d,g,ms,o:0,fly:0};root.add(g);if(boltShown(d))nb+=d.bolts.length}
  boltI=new THREE.InstancedMesh(hexG,boltM,nb);boltI.frustumCulled=false;boltI.receiveShadow=true;boltI.raycast=()=>{};root.add(boltI);
  blob.scale.set(C.L*1.12,C.W*2.5,1);paint();sync();if(first!==1)go('genel');ui()}
function paint(){for(const k in vp){const st=K.parts[k],w=st?clamp(1-st.c/100,0,1):0;for(const m of vp[k].ms){const mt=m.userData.mat,q=mt.userData.k;mt.userData.w.value=Math.pow(w,1.15);
    if(q=='paint'||q=='paintIn'){mt.color.set(K.col);if(q=='paint'){mt.metalness=K.fin=='metalik'?.55:0;mt.roughness=K.fin=='mat'?.62:K.fin=='metalik'?.36:.45;mt.clearcoat=K.fin=='mat'?0.02:1}}}}inval()}
const M4=new THREE.Matrix4(),Q4=new THREE.Quaternion();
function boltsSync(){if(!boltI)return;let i=0;const p=V(0,0,0),s=V(0,0,0);for(const d of A.list){if(!boltShown(d))continue;const st=K.parts[d.id],vis=st&&!hidden(d)&&!(sel==d.id&&mode!='incele');d.bolts.forEach((b,n)=>{const on=vis&&n<Math.ceil(st.b-1e-6);Q4.setFromUnitVectors(up,V(b[3],b[4],b[5]).normalize());s.setScalar(on?1:0);M4.compose(p.set(b[0],b[1],b[2]),Q4,s);boltI.setMatrixAt(i++,M4)})}boltI.instanceMatrix.needsUpdate=true}
const hidden=d=>hideBody&&d.cat=='kaporta'&&!d.fixed;
const free=(d)=>d.deps.filter(x=>K.parts[x]),under_=d=>A.list.filter(x=>x.deps.includes(d.id)&&!K.parts[x.id]);
const access=d=>!d.need?true:d.need=='lift'?liftT>0:!K.parts[d.need]||open[d.need];
const canFit=d=>!d.fixed&&!K.parts[d.id]&&!free(d).length&&!under_(d).length;
function sync(){ // görünürlük, hayalet parçalar, vurgular
  if(!A)return;for(const k in vp){const{d,g,ms}=vp[k],st=K.parts[k],gh=!st&&mode=='tak'&&canFit(d);if(!anims.some(a=>a.id==k&&a.hide))g.visible=(!!st&&!hidden(d))||gh;
    for(const m of ms){m.material=gh?(sel==k?ghostS:ghostM):m.userData.mat;m.castShadow=!!st&&!['glass','lens'].includes(m.userData.mat.userData.k);const mt=m.userData.mat;if(mt.emissive){const x=MT[mt.userData.k][4],on=engine&&/^(far|stop)/.test(k);
        if(sel==k&&st){mt.emissive.set(mode=='sok'?'#ff5a3c':'#3fb7ff');mt.emissiveIntensity=.085}else{mt.emissive.set(x&&x.emissive||'#000');mt.emissiveIntensity=x&&x.emissiveIntensity?(on?x.emissiveIntensity*(mt.userData.k=='tail'?7:16):x.emissiveIntensity):0}}}}
  boltsSync();selBolts();shadow()}
function selBolts(){boltG.clear();if(!sel||mode=='incele')return;const{d,g}=vp[sel],st=K.parts[sel];if(!st||d.fixed)return;d.bolts.forEach((b,i)=>{const m=new THREE.Mesh(hexG,mode=='sok'?boltHot:boltGreen);m.scale.setScalar(1.35);m.quaternion.setFromUnitVectors(up,V(b[3],b[4],b[5]).normalize());m.userData={b,i};boltG.add(m)});posBolts()}
function posBolts(){if(!sel||!K.parts[sel]){return}const st=K.parts[sel],g=vp[sel].g;boltG.position.copy(g.position);boltG.quaternion.copy(g.quaternion);for(const m of boltG.children){const{b,i}=m.userData,f=clamp(st.b-i,0,1),o=(1-f)*.035,l=Math.hypot(b[3],b[4],b[5]);m.position.set(b[0]+b[3]/l*o,b[1]+b[4]/l*o,b[2]+b[5]/l*o);m.quaternion.setFromUnitVectors(up,V(b[3],b[4],b[5]).normalize()).multiply(q0.setFromAxisAngle(up,-(1-f)*14));m.visible=f>0||mode=='tak'}}
function pose(v){const o=v.d.open,g=v.g;let ang=o?o.a*v.o:0;g.quaternion.setFromAxisAngle(o?(o.ax=='y'?V(0,1,0):V(0,0,1)):up,ang);const p=o?V(...o.p):V(0,0,0);g.position.copy(p).sub(p.clone().applyQuaternion(g.quaternion));if(v.fly)g.position.addScaledVector(V(...v.d.out).normalize(),v.fly)}
const anim=(id,ms,f,end,hide)=>{anims=anims.filter(a=>a.id!=id||!id);anims.push({id,s:now(),ms:REDUCE?1:ms,f,end,hide});inval(ms+100)};
const ease=t=>t*t*(3-2*t);

function toggle(id){const v=vp[id];if(!v||!K.parts[id]||!v.d.open)return;open[id]=!open[id];const a=v.o,b=open[id]?1:0;SND.put();anim(id,520,t=>{v.o=lerp(a,b,ease(t));pose(v);if(sel==id)posBolts();shadow()},()=>sync());ui()}
function lift(){if(!K)return;const a=liftY;liftT=liftT?0:1;SND.init();SND.lift(1.5);const b=liftT*1.62;view.to=null;anim('_lift',1500,t=>{const y=lerp(a,b,ease(t)),d=y-liftY;liftY=y;root.position.y=y;arms.position.y=Math.max(0,y);view.t.y+=d;blob.material.opacity=1-y*.42;under.intensity=y*3.2;shadow()},()=>ui());ui()}
const VIEWS={genel:()=>({t:V(innerWidth<innerHeight?.45:0,.62+liftY,0),yaw:innerWidth<innerHeight?.5:.72,p:innerWidth<innerHeight?.3:.2,d:innerWidth<innerHeight?5.3:5.6}),motor:()=>({t:V(A.ex,A.ey+.25+liftY,0),yaw:.5,p:.95,d:1.75}),alt:()=>({t:V(.1,.25+liftY,0),yaw:.5,p:-.62,d:3.1}),teker:()=>({t:V(C.fa,C.R+liftY,-C.W+.1),yaw:-1.2,p:.1,d:1.7}),arka:()=>({t:V(-.6,.62+liftY,0),yaw:innerWidth<innerHeight?2.75:2.55,p:.22,d:5.2}),ic:()=>({t:V(C.a0-.35,C.yc-.02+liftY,-.05),yaw:-2.35,p:.32,d:1.9})};
function go(v){if(!K)return;if(v=='alt'&&!liftT){lift();setTimeout(()=>flyTo(VIEWS.alt()),1550);return}if(v=='motor'&&K.parts.kaput&&!open.kaput)toggle('kaput');if(v=='ic'&&K.parts.kapi_ol&&!open.kapi_ol)toggle('kapi_ol');flyTo(VIEWS[v]())}
function focus(id){const v=vp[id],b=new THREE.Box3();for(const m of v.ms){m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox)}const c=b.getCenter(V(0,0,0)),r=b.getSize(V(0,0,0)).length(),d=v.d;let yaw=view.yaw,p=.25;const n=d.need;
  if(n=='kaput'){p=.95;yaw=c.z>.12?1:c.z<-.12?-1:.4}else if(n=='lift'){if(Math.abs(c.z)>C.W*.45){yaw=c.z>0?1.15:-1.15;p=-.05}else{p=-.75;yaw=c.x>0?.5:2.4}}else{yaw=Math.atan2(c.z*1.2+.05,c.x);p=.3}c.y+=liftY;flyTo({t:c,yaw,p,d:clamp(r*2.1,.95,4.5)})}

// ---- sök / tak ----
const rate=()=>[1.5,2.6,4.5,9][G.tool];
function why(d,m){ // null ise çalışılabilir
  if(d.fixed)return{t:'Ana gövde sökülmez.'+(K.kind=='own'?' Kaporta onarımı Boya ekranında.':'')};if(engine)return{t:'Önce motoru durdurun.'};
  const f=free(d);if(m=='tak'&&!K.parts[d.id]){const u=under_(d);if(u.length)return{t:'Önce alttaki parça takılmalı.',l:u.map(x=>x.id)}}
  if(f.length)return{t:m=='tak'?'Yolu kapatan parça var. Önce şunu sökün.':'Önce şunlar sökülmeli.',l:f};
  if(!access(d))return d.need=='lift'?{t:'Araç liftte kaldırılmalı.',a:'lift',n:'Lifti kaldır'}:{t:d.need=='kaput'?'Kaput kapalı.':A.by[d.need].name+' kapalı.',a:'open:'+d.need,n:d.need=='kaput'?'Kaputu aç':'Kapıyı aç'};return null}
function startWork(id,auto){const d=A.by[id],st=K.parts[id];if(!st||mode=='incele')return false;const w=why(d,mode);if(w){toast(w.t,1);SND.bad();return false}if(mode=='tak'&&st.b>=d.bolts.length){return false}work={id,auto,dir:mode=='sok'?-1:1};inval(500);return true}
function tickWork(dt){const d=A.by[work.id],st=K.parts[work.id];if(!st){work=null;return}const n=d.bolts.length,o=st.b;st.b=clamp(st.b+work.dir*rate()*dt,0,n);work.c=(work.c||0)+dt;if(work.c>(G.tool>1?.045:.09)){work.c=0;G.tool>1?SND.impact():SND.click()}if(Math.floor(o-1e-6)!=Math.floor(st.b-1e-6))SND.metal();
  posBolts();const p=work.dir<0?1-st.b/n:st.b/n;$('ringP').style.strokeDasharray=`${p*100} 100`;const pb=$('pb');if(pb)pb.style.width=p*100+'%';inval(200);
  if(work.dir<0&&st.b<=0)detach(work.id);else if(work.dir>0&&st.b>=n){work=null;ringOff();SND.put();st.k=1;toast(d.name+' takıldı');save();sync();ui();autoNext()}}
function detach(id){const d=A.by[id],st=K.parts[id],v=vp[id];work=null;ringOff();G.inv.push({u:nid(),m:K.m,t:d.type,n:d.name,c:st.c,k:1,p:d.price,job:K.kind=='job'&&!st.neu?K.u:0,neu:st.neu});K.parts[id]=null;SND.off_();sel=null;toast(`${d.name} söküldü (%${st.c}), depoda`);
  anim(id,430,t=>{v.fly=ease(t)*.55;pose(v);shadow()},()=>{v.fly=0;v.o=0;open[id]=false;pose(v);sync()},1);save();for(const m of v.ms)m.userData.mat.emissiveIntensity=0;boltsSync();boltG.clear();ui()}
function attach(id,it){const v=vp[id],d=v.d;K.parts[id]={c:it.c,b:0,k:1,neu:it.neu};G.inv=G.inv.filter(x=>x!==it);sel=id;closeSheet();paint();anim(id,380,t=>{v.fly=(1-ease(t))*.5;pose(v);posBolts();shadow()},()=>{v.fly=0;pose(v);SND.put();sync();startWork(id,1);ui()});sync();save();ui()}
function autoNext(){sel=null;sync();ui()}
const fits=d=>G.inv.filter(i=>i.m==K.m&&i.t==d.type).sort((a,b)=>b.c-a.c);
const QL=[{n:'Yan sanayi',c:82,x:.6},{n:'Orijinal',c:100,x:1}];
const pay=n=>{if(G.money<n){toast('Paranız yetmiyor: '+fmt(n)+' gerekli',1);SND.bad();return false}G.money-=n;return true};

// ---- işaretçi: sürükle döndür, basılı tut çalış, dokun seç ----
const ray=new THREE.Raycaster(),ptr=new Map();let press=null,pin=0;
function hit(x,y){ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);if(!A)return null;const o=[];for(const k in vp)if(vp[k].g.visible)for(const m of vp[k].ms)o.push(m);
  const h=ray.intersectObjects(o,false);if(!h.length)return null;
  if(mode=='tak'){const g=h.find(q=>!K.parts[q.object.userData.id]);const s=h.find(q=>K.parts[q.object.userData.id]&&!['glass','lens'].includes(q.object.userData.mat.userData.k));if(g&&(!s||g.distance<s.distance+.25))return g.object.userData.id}
  const f=h[0].object.userData.id;if(f=='govde'){const n=h.find(q=>q.object.userData.id!='govde');if(n&&n.distance-h[0].distance<.05)return n.object.userData.id}
  // camın arkasındaki iç parça (kapı camı açıksa zaten kapı döner)
  return f}
cv.addEventListener('pointerdown',e=>{SND.init();cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});view.to=null;if(ptr.size==1){const id=e.button?null:hit(e.clientX,e.clientY);press={x:e.clientX,y:e.clientY,id,t:now(),pan:e.button==2||e.button==1||e.shiftKey};const q=press;if(id&&mode!='incele'&&K.parts[id])q.tm=setTimeout(()=>{if(press!==q||q.mv)return;if(sel!=id){sel=id;sync();ui()}if(startWork(id)){q.w=1;const r=$('ring');r.style.left=q.x+'px';r.style.top=q.y+'px';r.classList.add('on')}},190)}else{if(press){clearTimeout(press.tm);press.mv=1}stopHold();const[a,b]=[...ptr.values()];pin=Math.hypot(a.x-b.x,a.y-b.y)}});
const stopHold=()=>{if(work&&!work.auto){work=null;save();ui()}ringOff()},ringOff=()=>$('ring').classList.remove('on');
function pan(dx,dy){const s=view.d*.0016,r=V(1,0,0).applyQuaternion(cam.quaternion),u=V(0,1,0).applyQuaternion(cam.quaternion);view.t.addScaledVector(r,-dx*s).addScaledVector(u,dy*s)}
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(ptr.size==2){const o=[...ptr.entries()].find(([k])=>k!=e.pointerId)[1];p.x=e.clientX;p.y=e.clientY;const n=Math.hypot(p.x-o.x,p.y-o.y);if(pin)view.d*=pin/Math.max(20,n);pin=n;pan(dx/2,dy/2);inval();return}
  if(press&&!press.mv){if(Math.hypot(e.clientX-press.x,e.clientY-press.y)<(press.w?40:9))return;press.mv=1;clearTimeout(press.tm);if(press.w)stopHold()}
  p.x=e.clientX;p.y=e.clientY;if(press&&press.pan)pan(dx,dy);else{view.yaw+=dx*.0062;view.p+=dy*.0055}inval()});
const end=e=>{if(!ptr.delete(e.pointerId))return;const q=press;if(ptr.size)return;press=null;if(q){clearTimeout(q.tm);if(q.w)stopHold();else if(!q.mv&&e.type=='pointerup')tap(q.id)}};
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('wheel',e=>{e.preventDefault();view.to=null;view.d*=Math.exp(e.deltaY*.0011);inval()},{passive:false});
function tap(id){if(!id){if(sel){sel=null;sync();ui()}return}const st=K.parts[id];sel=id;if(st&&!st.k){st.k=1;SND.click();save()}sync();ui();if(!st&&mode=='tak')pickPart(id)}
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;const k=e.key.toLowerCase();if(k=='1')setMode('incele');if(k=='2')setMode('sok');if(k=='3')setMode('tak');if(k=='l')lift();if(k=='k'&&K)toggle('kaput');if(k=='escape'){closeSheet();sel=null;sync();ui()}});

// ---- motor çalıştırma ----
function ignite(){if(!K)return;SND.init();if(engine){engine=false;SND.stop();sync();ui();return}
  const P=K.parts,miss=A.list.filter(d=>['motor','elektrik'].includes(d.cat)&&!/^(far|stop)/.test(d.id)&&!P[d.id]).concat(A.list.filter(d=>['yakit_pompasi','depo'].includes(d.id)&&!P[d.id]));
  if(miss.length){toast('Çalışmaz, eksik parça: '+miss.slice(0,3).map(d=>d.name).join(', ')+(miss.length>3?` ve ${miss.length-3} parça daha`:''),1);SND.bad();return}
  if(P.aku.c<20||P.mars.c<15){SND.click();setTimeout(()=>SND.click(),300);toast('Yalnızca tık sesi geliyor. Marş motoru dönmüyor.',1);return}
  if(P.triger.c<8||P.yakit_pompasi.c<12){SND.crank(9);toast('Marş dönüyor ama motor almıyor.',1);return}
  SND.crank(5);engine=true;ui();const u=K.u;setTimeout(()=>{if(!engine||K.u!=u)return;const pl=A.plugs,bad=new Set();pl.forEach((p,i)=>{const s=P[p],b=P['bobin'+(p.match(/_([lr])/)||['',''])[1]];if(s.c<32||b.c<25)bad.add(i)});const ps=A.list.filter(d=>d.type=='piston');ps.forEach((d,i)=>{if(P[d.id].c<30)bad.add(i)});
    const r=clamp(1-Math.min(P.krank.c,P.emme.c,P.hava_filtresi.c+25,...A.list.filter(d=>/^(kapak|eksantrik)/.test(d.id)).map(d=>P[d.id].c))/75,0,1);const op=!P.susturucu||!P.katalizor||P.susturucu.c<30;SND.start(pl.length,bad,r,op);shake=.0012+bad.size*.0022+r*.002;sync();toast(bad.size?'Motor tekliyor: ateşlemeyen silindir var':r>.45?'Motor düzensiz çalışıyor':op?'Çalıştı ama egzoz bağırıyor':'Motor düzgün çalışıyor',bad.size?1:0);inval()},800)}
let shake=0;

// ---- arayüz ----
let tt;const toast=(t,bad)=>{const e=$('toast');e.textContent=t;e.className='on'+(bad?' bad':'');clearTimeout(tt);tt=setTimeout(()=>e.className='',2600)};
const btn=(a,t,c='',x='')=>`<button data-a="${a}" class="${c}" ${x}>${t}</button>`;
function ui(){
  const l=LV(G.xp);$('hName').textContent=K?C.name:'Usta Garaj';$('hJob').textContent=K?(K.kind=='job'?'Müşteri işi: '+K.job.n:'Kendi aracınız, değeri '+fmt(value(K))):'Garaj boş. İşler menüsünden araç alın.';$('hMoney').textContent=fmt(G.money);$('hLv').textContent=`Seviye ${l}, ${G.xp}/${need(l)}`;
  $('views').innerHTML=K?[['genel','Genel'],['arka','Arka'],['motor','Motor'],['alt','Alt'],['teker','Teker'],['ic','İç']].map(v=>btn('view:'+v[0],v[1])).join(''):'';
  $('quick').innerHTML=K?btn('lift',liftT?'İndir':'Kaldır',liftT?'on':'')+btn('open:kaput','Kaput',open.kaput?'on':'',K.parts.kaput?'':'disabled')+btn('open:bagaj','Bagaj',open.bagaj?'on':'',K.parts.bagaj?'':'disabled')+btn('doors','Kapılar',open.kapi_ol||open.kapi_or?'on':'')+btn('body','Kaporta',hideBody?'':'on')+btn('eng',engine?'Durdur':'Çalıştır',engine?'run':'')+(engine?btn('rev','Gaz ver'):''):'';
  $('modes').innerHTML=[['incele','İncele'],['sok','Sök'],['tak','Tak']].map(m=>`<button data-a="mode:${m[0]}" data-m="${m[0]}" class="${mode==m[0]?'on':''}" aria-pressed="${mode==m[0]}">${m[1]}</button>`).join('');
  $('tabs').innerHTML=[['is','İşler'],['arac','Araçlar'],['parca','Parçalar'],['depo','Depo'],['dukkan','Dükkân']].map(t=>btn('tab:'+t[0],t[1],tab==t[0]?'on':'')).join('');
  card();if(tab)sheet()}
function card(){const e=$('card');if(!sel||!K){e.hidden=true;return}const d=A.by[sel],st=K.parts[sel],n=d.bolts.length;let h=btn('desel','Kapat','x')+`<h2>${d.name}</h2>`,a='';
  if(st){h+=`<p>${CATS[d.cat]}. ${st.k?`Durumu <b class="${cl(st.c)}">%${st.c}</b>${st.c<40?', değişmeli':st.c<70?', yıpranmış':''}`:'Durumu bilinmiyor'}${st.b<n?`. Cıvata ${Math.ceil(st.b)}/${n}`:''}</p>`+(st.k?bar(st.c):'');const w=why(d,mode=='incele'?'sok':mode);
    if(!d.fixed){if(!st.k&&!w)a+=btn('look','Kontrol et','p');if(mode!='tak'){if(w){h+=`<p>${w.t}</p>`;if(w.a)a+=btn(w.a,w.n,'p');if(w.l)a+=w.l.slice(0,5).map(i=>btn('sel:'+i,A.by[i].name)).join('')+(w.l.length>5?`<p>ve ${w.l.length-5} parça daha</p>`:'')}else a+=btn('do:sok',`Sök (${n} cıvata)`,'d')}
      if(st.b<n){if(mode=='tak'&&w){h+=`<p>${w.t}</p>`;if(w.a)a+=btn(w.a,w.n,'p')}else if(!w)a+=btn('do:tak','Cıvataları sık','p')}
      if(d.open)a+=btn('open:'+sel,open[sel]?'Kapat':'Aç')}else h+=`<p>${why(d,'sok').t}</p>`;
    if(work&&work.id==sel)h+=`<div class="bar"><i id="pb" style="width:0"></i></div>`}
  else{h+=`<p>${CATS[d.cat]}. Bu parça eksik.</p>`;const u=under_(d),f=free(d);if(u.length||f.length){h+=`<p>${u.length?'Önce alttaki parça takılmalı.':'Yolu kapatan parça var, önce sökün.'}</p>`;a+=(u.length?u.map(x=>x.id):f).slice(0,5).map(i=>btn('sel:'+i,A.by[i].name)).join('')}else a+=btn('pick:'+sel,'Parça seç ve tak','p')}
  e.innerHTML=h+(a?`<div class="acts">${a}</div>`:'');e.hidden=false}
let tab=null,flt='tumu',qs='',pk=null,sy=0;
function closeSheet(){tab=null;pk=null;$('sheet').hidden=true;document.body.classList.remove('sh');offs();ui()}
function openTab(t){if(tab==t&&t!='sec'){closeSheet();return}tab=t;const s=$('sheet');s.hidden=false;s.scrollTop=0;document.body.classList.add('sh');offs();ui();s.scrollTop=0}
function offs(){const w=innerWidth>=760;view.off=tab?(w?[195,20]:[0,innerHeight*.3]):[0,innerHeight*.03];resize()}
addEventListener('resize',offs);
const head=(t,p='')=>`<div class="top"><h2>${t}</h2>${btn('close','Kapat','b')}</div>${p?`<p>${p}</p>`:''}`,row=(a,s,b)=>`<div class="row"><div><b>${a}</b><small>${s}</small></div><div class="acts">${b}</div></div>`;
const EQ=[['obd','Arıza tespit cihazı','Elektrik ve soğutma parçalarını okur',14000],['test','Fren ve süspansiyon test cihazı','Fren ve yürüyen aksam durumunu gösterir',18000],['komp','Kompresyon ölçer','Motor içi, aktarma ve egzoz durumunu gösterir',24000]],EQC={obd:['elektrik','sogutma'],test:['fren','yuruyen'],komp:['motor','aktarma','egzoz']};
const TL=[['Cırcır anahtar',0],['Uzun kollu cırcır',9000],['Havalı somun sökme',38000],['Akülü darbeli tabanca',95000]];
const PAL=['#f1f2ee','#c9ced2','#6d7276','#15181c','#c81e2b','#7a1f1c','#d9652a','#e7b91d','#2f6b3f','#2c6fb3','#1b2f57','#6fb7b0','#b8a98a','#5a3b7a'];
function sheet(){const s=$('sheet'),l=LV(G.xp);sy=s.scrollTop;let h='';
  if(tab=='is'){const j=K&&K.kind=='job'?K.job:null;h=head('İşler');
    if(j){const P=K.parts,un=A.list.filter(d=>!d.fixed&&(!P[d.id]||P[d.id].b<d.bolts.length)),dn=f=>P[f]&&P[f].c>=70&&!P[f].old;const F=j.f.filter(f=>!dn(f));
      h+=`<h3>${C.name}: ${j.n}</h3><p>Müşteri: “${j.t}”</p>`+j.f.map(f=>{const q=P[f],kn=!q||q.k||dn(f);return row(kn?A.by[f].name:'Bulunmamış arıza',dn(f)?'<span class="ok">Tamam</span>':kn?(q?`Değişmeli, durumu %${q.c}`:'Söküldü, sağlamı takılmalı'):'Parçaları inceleyin ya da teşhis cihazı kullanın',kn&&!dn(f)?btn('sel:'+f,'Göster','b'):'')}).join('')
      +(un.length?`<p>${un.length} parça eksik ya da cıvataları gevşek: ${un.slice(0,4).map(d=>d.name).join(', ')}${un.length>4?' …':''}</p>`:'')+`<p>Ücret ${fmt(j.pay)}, tecrübe ${j.xp}</p><div class="acts">${btn('finish','İşi teslim et','p',F.length||un.length?'disabled':'')}${btn('drop','İşi bırak (−1.500 ₺)')}</div>`}
    h+=`<h3>Bekleyen müşteriler</h3>`+G.offers.map(o=>row(`${CAR[o.m].name}: ${o.n}`,`“${o.t}”<br>Ücret ${fmt(o.pay)}`,btn('take:'+o.u,'Al','p b'))).join('')+`<div class="acts">${btn('newjobs','Yeni müşteri bekle')}</div>`}
  if(tab=='arac'){h=head('Araçlar',`Atölyede ${G.cars.length}/6 araç var.`)+G.cars.map((k,i)=>row(CAR[k.m].name,`${k.kind=='job'?'Müşteri işi: '+k.job.n:'Sizin, değeri '+fmt(value(k))}<br>${k.plate}`,(i==G.cur?'<span class="ok">Liftte</span>':btn('cur:'+i,'Lifte al','b'))+(k.kind=='own'?btn('sell:'+i,sure=='sell:'+i?'Eminim, sat':'Sat',sure=='sell:'+i?'b d':'b'):''))).join('');
    if(K&&K.kind=='own')h+=`<h3>Boya kabini: ${C.name}</h3><p>Boya ${fmt(bp())}. Renge dokununca önizlenir.</p><div class="sw">${PAL.map(c=>`<button data-a="col:${c}" style="background:${c}" class="${(pre||K.col)==c?'on':''}" aria-label="Renk ${c}"></button>`).join('')}<input type="color" id="colI" aria-label="Özel renk" value="${pre||K.col}"></div><div class="acts">${['metalik','düz','mat'].map(f=>btn('fin:'+f,f[0].toUpperCase()+f.slice(1),(preF||K.fin)==f?'p':'')).join('')}</div><div class="acts">${btn('paint','Boyayı uygula','p',pre||preF?'':'disabled')}${btn('bodyfix',`Gövde pasını onar (${fmt(bf())})`,'',K.parts.govde.c>95?'disabled':'')}</div>`;
    h+=`<h3>Oto pazarı</h3><p>Eksik ve paslı araçları alın, yenileyip satın.</p>`+G.market.map(k=>{const L=cat(k.m).list,e=L.filter(p=>!k.parts[p.id]).length,av=L.reduce((a,p)=>a+(k.parts[p.id]?.c||0),0)/L.length;return row(CAR[k.m].name,`${CAR[k.m].cls}. Genel durum %${Math.round(av)}${e?`, ${e} parça eksik`:''}<br>Yenilenmiş değeri yaklaşık ${fmt(CAR[k.m].price)}`,btn('buy:'+k.u,fmt(k.ask),'p b'))}).join('')+`<div class="acts">${btn('newmk','Başka araçlara bak')}</div>`}
  if(tab=='parca'){h=head('Parça listesi',K?C.name:'Liftte araç yok.');if(K){h+=`<input type="search" id="q" placeholder="Parça ara" value="${qs.replace(/"/g,'&quot;')}" aria-label="Parça ara"><div class="chips">${[['tumu','Tümü'],['eksik','Eksik'],['kotu','Kötü durumda'],...Object.entries(CATS)].map(c=>btn('flt:'+c[0],c[1],flt==c[0]?'on':'')).join('')}</div><div class="acts" style="margin-bottom:12px">${EQ.filter(e=>G.eq[e[0]]).map(e=>btn('diag:'+e[0],e[1]+' ile ölç','p')).join('')}</div><div id="pl">${plist()}</div>`}}
  if(tab=='depo'){h=head('Depo',G.inv.length?'Sökülen ve alınan parçalar.':'Depo boş. Söktüğünüz parçalar buraya gelir.');const c=G.inv.filter(i=>i.c<40&&!i.job);if(c.length>1)h+=`<div class="acts" style="margin-bottom:10px">${btn('scrapall',`${c.length} hurda parçayı sat (${fmt(c.reduce((a,i)=>a+sv(i),0))})`)}</div>`;
    h+=G.inv.slice().reverse().map(i=>row(i.n,`${CAR[i.m].name}, <span class="${cl(i.c)}">%${i.c}</span>${i.job?', müşterinin parçası':''}`,(i.c<85&&!CONS.has(i.t)&&i.c>=12?btn('fix:'+i.u,'Onar '+fmt(fx(i)),'b'):'')+btn('scrap:'+i.u,'Sat '+fmt(sv(i)),'b'))).join('')}
  if(tab=='dukkan'){h=head('Dükkân','Parçalar, söktüğünüz yere dokununca satın alınır. Buradan ekipman alınır.')+'<h3>Anahtar takımı</h3>'+TL.map((t,i)=>row(t[0],`Saniyede ${[1.5,2.6,4.5,9][i].toLocaleString('tr-TR')} cıvata`,i<=G.tool?(i==G.tool?'<span class="ok">Kullanımda</span>':'Var'):btn('tool:'+i,fmt(t[1]),'p b',i>G.tool+1?'disabled':''))).join('')+'<h3>Teşhis cihazları</h3>'+EQ.map(e=>row(e[1],e[2],G.eq[e[0]]?'<span class="ok">Var</span>':btn('eq:'+e[0],fmt(e[3]),'p b'))).join('')
    +`<h3>Nasıl oynanır</h3><p>Tek parmakla döndürün, iki parmakla yakınlaşın ve kaydırın. İncele modunda parçaya dokunup durumunu görün. Sök modunda parçaya basılı tutun, cıvatalar tek tek çıkar. Tak modunda yeşil görünen boşluğa dokunup parça seçin.</p><p>Kayıt bu cihazdaki tarayıcıda tutulur.</p><div class="acts">${btn('snd',SND.on?'Sesi kapat':'Sesi aç')}${btn('reset',sure=='reset'?'Eminim, her şeyi sil':'Oyunu sıfırla',sure=='reset'?'d':'')}</div>`}
  if(tab=='sec'&&pk){const d=A.by[pk],inv=fits(d);h=head(d.name,'Takılacak parçayı seçin.')+(inv.length?'<h3>Depodan</h3>'+inv.map(i=>row(i.neu?'Yeni parça':'Kullanılmış parça',`Durumu <span class="${cl(i.c)}">%${i.c}</span>`,btn('fit:'+i.u,'Tak','b p'))).join(''):'')+'<h3>Yeni al</h3>'+QL.map((q,i)=>row(q.n,`Durumu %${q.c}`,btn('new:'+i,fmt(d.price*q.x),'b p'))).join('')}
  s.innerHTML=h;s.scrollTop=sy;const q=$('q');if(q)q.oninput=()=>{qs=q.value;$('pl').innerHTML=plist()};const c=$('colI');if(c)c.oninput=()=>{pre=c.value;tint();const b=s.querySelector('[data-a=paint]');if(b)b.disabled=false}}
function plist(){const q=qs.toLocaleLowerCase('tr');const L=A.list.filter(d=>{const st=K.parts[d.id];if(q&&!d.name.toLocaleLowerCase('tr').includes(q))return false;return flt=='tumu'||(flt=='eksik'?!st||st.b<d.bolts.length:flt=='kotu'?st&&st.k&&st.c<70:d.cat==flt)});return L.map(d=>{const st=K.parts[d.id];return row(d.name,!st?'<span class="low">Eksik</span>':(st.k?`<span class="${cl(st.c)}">%${st.c}</span>`:'Kontrol edilmedi')+(st.b<d.bolts.length?', gevşek':''),btn('sel:'+d.id,'Göster','b'))}).join('')||'<p>Bu listede parça yok.</p>'}
const bp=()=>Math.round(C.price*.02/100)*100+2500,bf=()=>Math.round(C.price*.0012*(100-K.parts.govde.c)/50)*50+500,sv=i=>Math.round(i.p*(i.neu?.6:.28)*i.c/100/10)*10+20,fx=i=>Math.round(i.p*.35*(90-i.c)/90/10)*10+50;
let pre=null,preF=null,sure=null;const tint=()=>{const a=[K.col,K.fin];K.col=pre||a[0];K.fin=preF||a[1];paint();[K.col,K.fin]=a};
function pickPart(id){pk=id;openTab('sec')}
function setMode(m){mode=m;work=null;if(m=='tak'&&sel&&K&&K.parts[sel]&&K.parts[sel].b>=A.by[sel].bolts.length)sel=null;if(m!='tak'&&sel&&K&&!K.parts[sel])sel=null;sync();ui();if(m=='tak'&&K&&!A.list.some(d=>!K.parts[d.id]))toast('Eksik parça yok. Önce bir parça sökün.')}
const xp=n=>{const a=LV(G.xp);G.xp+=n;if(LV(G.xp)>a)setTimeout(()=>toast(`Seviye ${LV(G.xp)} oldunuz. Yeni araçlar ve işler açıldı.`),1200)};
const ACT={
  view:v=>go(v),lift:()=>lift(),open:i=>{if(i=='kapi_ol'||i!='kaput')0;toggle(i)},doors:()=>{const L=A.list.filter(d=>/^kapi_/.test(d.id)&&K.parts[d.id]),o=!L.some(d=>open[d.id]);for(const d of L)if(!!open[d.id]!=o)toggle(d.id)},body:()=>{hideBody=!hideBody;sync();ui()},eng:()=>ignite(),rev:()=>SND.rev(),
  mode:setMode,tab:openTab,close:closeSheet,desel:()=>{sel=null;work=null;sync();ui()},look:()=>{K.parts[sel].k=1;SND.click();save();ui()},
  do:m=>{const s=sel;if(mode!=m){mode=m;sync()}sel=s;sync();if(startWork(s,1))ui()},
  sel:i=>{if(innerWidth<760)closeSheet();if(mode=='tak'&&K.parts[i])mode='incele';if(!K.parts[i])mode='tak';sel=i;const d=A.by[i];if(d.need=='lift'&&!liftT&&K.parts[i]){lift();setTimeout(()=>{if(sel==i)focus(i)},1550)}else{if(d.need=='kaput'&&K.parts.kaput&&!open.kaput)toggle('kaput');focus(i)}sync();ui()},
  pick:pickPart,fit:u=>{const it=G.inv.find(x=>x.u==u);if(it&&canFit(A.by[pk]))attach(pk,it)},new:i=>{const d=A.by[pk],q=QL[i];if(!canFit(d)||!pay(d.price*q.x))return;SND.cash();attach(pk,{c:q.c,neu:1})},
  take:u=>{if(G.cars.length>=6){toast('Atölye dolu. Önce bir araç teslim edin ya da satın.',1);return}const o=G.offers.find(x=>x.u==u);G.offers=G.offers.filter(x=>x!=o);take(o);refresh();save();closeSheet();show();toast('Araç liftte. Arızayı bulun.')},
  finish:()=>{const j=K.job;G.money+=j.pay;xp(j.xp);G.done++;G.inv=G.inv.filter(i=>i.job!=K.u);G.cars.splice(G.cur,1);G.cur=Math.max(0,G.cur-1);SND.cash();G.offers.shift();refresh();save();closeSheet();show();toast(`İş teslim edildi: +${fmt(j.pay)}`)},
  drop:()=>{if(sure!='drop'){sure='drop';toast('Bırakmak için tekrar dokunun');return}sure=null;G.money=Math.max(0,G.money-1500);G.inv=G.inv.filter(i=>i.job!=K.u);G.cars.splice(G.cur,1);G.cur=Math.max(0,G.cur-1);save();closeSheet();show()},
  newjobs:()=>{G.offers=[];refresh();save();ui()},newmk:()=>{G.market=[];refresh();save();ui()},cur:i=>{G.cur=+i;pre=preF=null;save();closeSheet();show()},
  sell:i=>{if(sure!='sell:'+i){sure='sell:'+i;ui();return}sure=null;const k=G.cars[i],v=value(k);G.money+=v;xp(30);G.cars.splice(i,1);const cur=G.cur==i;if(G.cur>=i)G.cur=Math.max(0,G.cur-1);SND.cash();save();cur?show():ui();toast(`${CAR[k.m].name} satıldı: +${fmt(v)}`)},
  buy:u=>{const k=G.market.find(x=>x.u==u);if(G.cars.length>=6){toast('Atölye dolu. Önce yer açın.',1);return}if(!pay(k.ask))return;delete k.ask;G.market=G.market.filter(x=>x!=k);G.cars.push(k);G.cur=G.cars.length-1;refresh();SND.cash();save();closeSheet();show();toast(CAR[k.m].name+' artık sizin')},
  col:c=>{pre=c;tint();ui()},fin:f=>{preF=f;tint();ui()},paint:()=>{if(!pay(bp()))return;K.col=pre||K.col;K.fin=preF||K.fin;K.painted=1;pre=preF=null;for(const d of A.list)if(d.cat=='kaporta'&&!d.fixed&&K.parts[d.id]&&!/cam$/.test(d.id))K.parts[d.id].c=Math.min(100,K.parts[d.id].c+12);paint();SND.hit(5000,.5,1.2,.4);save();ui();toast('Araç boyandı')},
  bodyfix:()=>{if(!pay(bf()))return;K.parts.govde.c=100;K.parts.govde.k=1;paint();SND.metal();save();ui();toast('Gövde onarıldı')},
  flt:f=>{flt=f;ui()},diag:e=>{let n=0;for(const d of A.list)if(EQC[e].includes(d.cat)&&K.parts[d.id]){K.parts[d.id].k=1;if(K.parts[d.id].c<40)n++}flt='kotu';SND.tone(900,.15,.12);save();ui();toast(n?`Ölçüm bitti: ${n} parça kötü durumda`:'Ölçüm bitti: bu bölümde arıza yok')},
  fix:u=>{const i=G.inv.find(x=>x.u==u);if(!pay(fx(i)))return;i.c=90;SND.metal();save();ui();toast(i.n+' onarıldı')},scrap:u=>{const i=G.inv.find(x=>x.u==u);G.money+=sv(i);G.inv=G.inv.filter(x=>x!=i);SND.cash();save();ui()},scrapall:()=>{const c=G.inv.filter(i=>i.c<40&&!i.job);G.money+=c.reduce((a,i)=>a+sv(i),0);G.inv=G.inv.filter(i=>!c.includes(i));SND.cash();save();ui()},
  tool:i=>{if(pay(TL[i][1])){G.tool=+i;SND.cash();save();ui()}},eq:e=>{if(pay(EQ.find(x=>x[0]==e)[3])){G.eq[e]=1;SND.cash();save();ui();toast('Parçalar menüsünden kullanabilirsiniz')}},snd:()=>{SND.on=!SND.on;if(!SND.on)SND.stop();ui()},
  reset:()=>{if(sure!='reset'){sure='reset';ui();return}sure=null;fresh();save();closeSheet();show()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;SND.init();const s=b.dataset.a,i=s.indexOf(':'),k=i<0?s:s.slice(0,i);if(sure&&s!=sure)sure=null;ACT[k](i<0?undefined:s.slice(i+1))});

// ---- döngü ----
let last=now(),slow=0;
function loop(t){requestAnimationFrame(loop);const n=now(),dt=Math.min(.05,(n-last)/1000),raw=n-last;last=n;if(document.hidden)return;
  if(work)tickWork(dt);
  for(const a of[...anims]){const u=clamp((n-a.s)/a.ms,0,1);a.f(u);if(u>=1){anims=anims.filter(x=>x!==a);a.end&&a.end()}}
  if(view.to){const{a,b,s,ms}=view.to,u=ease(clamp((n-s)/ms,0,1));view.t.lerpVectors(a.t,b.t,u);view.yaw=lerp(a.yaw,b.yaw,u);view.p=lerp(a.p,b.p,u);view.d=lerp(a.d,b.d,u);if(u>=1)view.to=null}
  if(engine&&SND.eng){inval();root.position.y=liftY+Math.sin(n*.09)*shake;const f=vp.fan;if(f&&K.parts.fan){const c=f.d.spin;f.g.quaternion.setFromAxisAngle(V(1,0,0),n*.02);const p=V(...c);f.g.position.copy(p).sub(p.clone().applyQuaternion(f.g.quaternion))}}
  if(n>dirty&&!need1)return;need1=0;frame++;placeCam();R3.render(scene,cam);
  if(raw>45&&raw<400&&dirty>n){if(++slow>25&&pxr>1){pxr=Math.max(1,pxr*.75);R3.setPixelRatio(pxr);resize();slow=0}}else slow=Math.max(0,slow-1)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(engine)ignite()}else inval()});
if(G.cur>=G.cars.length)G.cur=Math.max(0,G.cars.length-1);
setTimeout(()=>{offs();show(1);Object.assign(view,VIEWS.genel?{...VIEWS.genel()}:{});requestAnimationFrame(loop);$('load').style.opacity=0;setTimeout(()=>$('load').remove(),450);if(!G.help){G.help=1;setTimeout(()=>toast(K?'İlk işiniz fren balataları. İşler menüsüne bakın.':'İşler menüsünden araç alın.'),900)}save()},30);
window.OYUN={get G(){return G},get K(){return K},get A(){return A},vp,view,go,show,flyTo,toggle,lift,setMode,ACT,cat,V,get sel(){return sel},get work(){return work},canFit,why,inval};
}
