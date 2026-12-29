// Atölye sahnesi, malzemeler, kamera. Yalnızca bir şey değişince çizer (telefon pili için).
const cv=document.getElementById('c'),REDUCE=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R3=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
let pxr=Math.min(devicePixelRatio||1,2);R3.setPixelRatio(pxr);R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;R3.shadowMap.autoUpdate=false;R3.toneMapping=THREE.ACESFilmicToneMapping;R3.toneMappingExposure=1.02;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.04,40);scene.background=new THREE.Color('#33423c');
{ // yansıma ortamı: karanlık oda + tavan lambaları + kapıdan gelen gün ışığı
  const e=new THREE.Scene(),bx=(w,h,d,x,y,z,c,i=1)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(x,y,z);e.add(m)};
  bx(14,6,11,0,2,0,'#6f7c74',.45);bx(14,.1,11,0,-.9,0,'#5c5a55',.4);
  for(const z of[-3,-1,1,3])bx(7,.08,.35,0,4.6,z,'#fff6e6',9);bx(.1,3,4,6.8,1.6,0,'#dcebff',5);bx(5,1.2,.1,-2,3.4,-5.3,'#dcebff',3);
  const p=new THREE.PMREMGenerator(R3);scene.environment=p.fromScene(e,.015).texture;p.dispose();
}
const canvasTex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);

// ---- malzemeler; aşınma (pas/kir) her parçada ayrı uniform ----
const MT={ // [renk, metal, pürüz, pas türü, ek]
 paint:['#888',.35,.38,1,{clearcoat:1,clearcoatRoughness:.05}],paintIn:['#888',.2,.6,1],stripe:['#15181a',.1,.4,1,{clearcoat:1}],
 under:['#2b2e2f',.35,.75,1],liner:['#141516',0,.95,0],black:['#1a1b1c',.05,.62,0],trim:['#0d0e0f',.2,.35,0],rubber:['#17181a',0,.86,0],cloth:['#3a3d40',0,.98,0],leather:['#26282b',0,.62,0],
 steel:['#a9adb0',.95,.36,1],alu:['#c3c7ca',.92,.34,2],cast:['#5b5f61',.75,.62,1],chrome:['#eef0f2',1,.07,1],gun:['#4a4e52',.9,.38,2],exh:['#9b948a',.9,.42,1],disc:['#b9bdc0',.95,.26,1],copper:['#b8693a',.95,.35,2],
 red:['#b81f16',.3,.42,2],orange:['#d9651c',.05,.6,2],amber:['#e08a12',.1,.4,0],white:['#dcdfdc',0,.5,2],bulb:['#fffdf2',0,.1,0,{emissive:'#fff3d0',emissiveIntensity:.25}],drl:['#f4f8ff',0,.2,0,{emissive:'#dfeaff',emissiveIntensity:.5}],
 tail:['#8e0d0d',.1,.12,0,{clearcoat:1,emissive:'#ff1a10',emissiveIntensity:.12}],mirror:['#dfe6ea',1,.03,0],gauge:['#0c1512',0,.3,0,{emissive:'#6fd6a8',emissiveIntensity:.12}],screen:['#0b1216',.1,.12,0],
 glass:['#6f8580',0,.03,0,{transparent:true,opacity:.36,depthWrite:false,envMapIntensity:1.6}],lens:['#f2f7fa',0,.03,0,{transparent:true,opacity:.24,depthWrite:false,envMapIntensity:1.8}],plate:['#fff',0,.45,0]};
const WEAR=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
varying vec3 vOP;uniform float uWear;uniform float uKind;float wM=0.;float wN=0.;
`;
function mkMat(k,wear=0){
  const[c,m,r,kind,x]=MT[k],o={color:c,metalness:m,roughness:r,side:k=='glass'||k=='lens'?THREE.FrontSide:THREE.DoubleSide,...x},M=x&&x.clearcoat?new THREE.MeshPhysicalMaterial(o):new THREE.MeshStandardMaterial(o);
  M.userData={k,w:{value:wear}};if(k=='glass'||k=='lens'||k=='plate')return M;
  const fl=k=='paint'?1:0;M.onBeforeCompile=s=>{s.uniforms.uWear=M.userData.w;s.uniforms.uKind={value:kind};
    s.vertexShader='varying vec3 vOP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;');
    s.fragmentShader=WEAR+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      if(uWear>.02){vec3 q=vOP*9.;wN=n3(q)*.5+n3(q*2.7)*.3+n3(q*8.)*.2;float grain=n3(vOP*90.);
      float th=uKind>.5&&uKind<1.5?mix(.95,.42,uWear):mix(1.,.3,uWear);wM=smoothstep(th,th+.13,wN+.06*grain);
      vec3 rust=mix(vec3(.075,.024,.01),vec3(.2,.07,.024),grain),dirt=mix(vec3(.045,.038,.03),vec3(.085,.072,.055),grain);
      diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.25*uWear),uKind>.5&&uKind<1.5?rust:dirt,wM*(uKind>.5&&uKind<1.5?.94:.4));}`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=mix(min(1.,roughnessFactor+uWear*.22),.95,wM);`)
      .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>\nmetalnessFactor*=1.-wM*.9;`)
      .replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=1.-wM;material.clearcoat*=1.-uWear*.5;\n#endif`)};
  M.customProgramCacheKey=()=>'w'+(x&&x.clearcoat?1:0);return M;
}
const plateTex=t=>canvasTex(512,116,(g,w,h)=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,w,h);g.fillStyle='#1648a8';g.fillRect(0,0,52,h);g.fillStyle='#fff';g.font='700 26px Arial';g.textAlign='center';g.fillText('TR',26,h-16);g.fillStyle='#111';g.font='700 84px "Barlow Condensed",Arial';g.fillText(t,282,88);g.lineWidth=6;g.strokeRect(3,3,w-6,h-6)});
const ghostM=new THREE.MeshBasicMaterial({color:'#38e08f',transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}),ghostS=new THREE.MeshBasicMaterial({color:'#b8ffd8',transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide});

// ---- atölye ----
const posts=[];const room=new THREE.Group();scene.add(room);const RX=6.2,RZ=4.9,RH=4.6;
const std=(c,m=0,r=.8,x={})=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r,...x});
{
  const floorT=canvasTex(1024,1024,(g,w,h)=>{g.fillStyle='#71716c';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=`rgba(${rnd()<.5?'40,40,38':'190,190,182'},${rnd()*.09})`;const r=rnd()*5;g.fillRect(rnd()*w,rnd()*h,r,r)}
    for(let i=0;i<26;i++){const x=rnd()*w,y=rnd()*h,r=20+rnd()*90,q=g.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,`rgba(22,20,18,${.12+rnd()*.3})`);q.addColorStop(1,'rgba(22,20,18,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
    g.strokeStyle='rgba(30,30,28,.55)';g.lineWidth=3;for(const p of[.25,.5,.75]){g.beginPath();g.moveTo(p*w,0);g.lineTo(p*w,h);g.moveTo(0,p*h);g.lineTo(w,p*h);g.stroke()}
    g.strokeStyle='#d8b21c';g.globalAlpha=.75;g.lineWidth=9;g.strokeRect(w*.22,h*.26,w*.56,h*.48);g.globalAlpha=1;for(let i=0;i<1500;i++){g.fillStyle='rgba(120,120,114,.5)';g.fillRect(rnd()*w,rnd()*h,3,2)}});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(2*RX,2*RZ),std('#fff',.0,.5,{map:floorT}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;room.add(fl);
  const wallT=canvasTex(1024,512,(g,w,h)=>{g.fillStyle='#d9d8cb';g.fillRect(0,0,w,h);g.fillStyle='#2f6654';g.fillRect(0,h*.6,w,h*.4);g.fillStyle='#17372d';g.fillRect(0,h*.592,w,6);for(let i=0;i<500;i++){g.fillStyle=`rgba(40,36,28,${rnd()*.05})`;g.fillRect(rnd()*w,rnd()*h,2+rnd()*4,20+rnd()*130)}for(let i=0;i<80;i++){g.fillStyle='rgba(200,200,190,.35)';g.fillRect(rnd()*w,h*.62+rnd()*h*.36,rnd()*9,rnd()*3)}});
  const wm=std('#fff',0,.85,{map:wallT}),wall=(w,x,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,RH),wm);m.position.set(x,RH/2,z);m.rotation.y=ry;m.receiveShadow=true;room.add(m)};
  wall(2*RX,0,-RZ,0);wall(2*RX,0,RZ,Math.PI);wall(2*RZ,-RX,0,Math.PI/2);wall(2*RZ,RX,0,-Math.PI/2);
  const ce=new THREE.Mesh(new THREE.PlaneGeometry(2*RX,2*RZ),std('#5d655f',0,.95));ce.rotation.x=Math.PI/2;ce.position.y=RH;room.add(ce);
  const g=new Geo();
  const S={beam:std('#3c4743',.6,.5),lamp:new THREE.MeshBasicMaterial({color:'#fffaf0'}),chest:std('#b3241a',.4,.35),chestD:std('#8f1b13',.4,.4),wood:std('#8a6a43',0,.75),steel:std('#9ea3a5',.9,.4),dark:std('#1d1f20',.2,.6),tyre:std('#1b1c1e',0,.88),blue:std('#1d4fa0',.45,.4),shutter:std('#8d9793',.65,.45),day:new THREE.MeshBasicMaterial({color:'#dfeefa'}),yellow:std('#e0b81c',.2,.5),white:std('#e9e9e2',0,.6),oil:std('#2c6a58',.3,.4)};
  for(const x of[-4,-1.3,1.3,4])g.box('beam',.12,.2,2*RZ,x,RH-.12,0);
  for(const z of[-2.1,0,2.1]){g.box('dark',7,.06,.3,0,RH-.36,z);g.box('lamp',6.8,.03,.14,0,RH-.405,z,{b:.004})}
  // kepenk ve pencereler
  for(let i=0;i<22;i++)g.cyl('shutter',.075,4,'z',RX-.02,.08+i*.15,0,{seg:8});g.box('beam',.2,.3,4.3,RX-.08,3.45,0);for(const z of[-2.1,2.1])g.box('beam',.16,3.5,.12,RX-.06,1.75,z);
  for(let i=0;i<4;i++){g.box('beam',1.3,.9,.06,-3.6+i*1.5,3.4,-RZ+.02);g.box('day',1.18,.78,.03,-3.6+i*1.5,3.4,-RZ+.05);g.box('beam',.04,.8,.05,-3.6+i*1.5,3.4,-RZ+.07)}
  // takım dolapları
  for(const[x,z,k]of[[-1.1,-RZ+.36,'chest'],[2.9,-RZ+.36,'chest']]){g.box(k,1.1,.92,.55,x,.6,z,{b:.02});for(let i=0;i<5;i++){g.box('chestD',1.0,.14,.02,x,.27+i*.165,z+.285);g.box('steel',.8,.018,.03,x,.31+i*.165,z+.3)}g.box('dark',1.14,.05,.6,x,1.08,z);for(const a of[-.42,.42])g.cyl('dark',.06,.05,'z',x+a,.07,z+.15);g.box('steel',.3,.05,.06,x-.2,1.13,z+.1,{ry:.4});g.box('oil',.26,.18,.18,x+.3,1.2,z)}
  // tezgâh, mengene
  g.box('wood',2.4,.09,.75,.9-.05,.98,-RZ+.42);for(const x of[-.15,1.9])g.box('beam',.08,.94,.65,x,.47,-RZ+.42);g.box('beam',2.1,.05,.6,.87,.3,-RZ+.42);g.box('blue',.2,.16,.22,1.6,1.1,-RZ+.6);g.box('blue',.2,.1,.08,1.6,1.2,-RZ+.76);g.cyl('steel',.014,.3,'x',1.6,1.13,-RZ+.86);g.box('dark',.5,.3,.35,.2,.48,-RZ+.42);g.cyl('oil',.14,.4,'y',1.0,.53,-RZ+.42);
  // takım panosu
  g.box('dark',2.4,1.1,.04,.87,1.95,-RZ+.03);for(let i=0;i<11;i++){const h=.22+i*.022;g.box('steel',.026,h,.012,.0+i*.1,2.2-h/2,-RZ+.07);g.tor('steel',.024,.009,'z',.0+i*.1,2.2,-RZ+.07,12);g.tor('steel',.02,.008,'z',.0+i*.1,2.2-h,-RZ+.07,12)}for(let i=0;i<6;i++){g.cyl('chest',.017,.12,'y',1.25+i*.1,2.2,-RZ+.08);g.cyl('steel',.006,.18,'y',1.25+i*.1,2.06,-RZ+.08)}g.box('wood',.03,.36,.03,1.95,1.95,-RZ+.08);g.box('steel',.15,.06,.05,1.95,2.14,-RZ+.08);for(let i=0;i<8;i++)g.cyl('steel',.018+i*.002,.05,'z',.05+i*.09,1.62,-RZ+.08,{seg:6});
  // lastik rafı
  for(const y of[.45,1.35,2.25])for(const z of[-.25,.25])g.box('blue',.04,.04,3.4,-RX+.42+z,y,1.6);for(const z of[-.1,3.3])for(const d of[-.25,.25])g.box('blue',.05,2.9,.05,-RX+.42+d,1.45,z);
  for(const y of[.78,1.68,2.58])for(let i=0;i<13;i++){g.lathe('tyre',[[.2,-.09],[.3,-.1],[.32,-.06],[.32,.06],[.3,.1],[.2,.09],[.2,-.09]],-RX+.42,y,.12+i*.24,1,22)}
  // variller, kompresör, stand
  for(const[x,z,k]of[[-RX+.5,-2.6,'blue'],[-RX+.5,-1.95,'oil']]){g.cyl(k,.29,.88,'y',x,.44,z,{seg:28});for(const y of[.03,.3,.6,.86])g.tor(k,.29,.012,'y',x,y,z)}
  g.cyl('chest',.24,1.1,'x',4.4,.5,3.95,{seg:26});g.box('dark',.5,.3,.3,4.4,.9,3.95);g.cyl('steel',.1,.12,'z',4.15,.95,3.75);for(const x of[4,4.8])g.cyl('dark',.09,.05,'z',x,.1,3.95);
  g.box('oil',2.2,1.9,.45,.6,.95,RZ-.28,{b:.015});for(const x of[-.12,.6,1.32])g.box('steel',.01,1.75,.01,x+.25,.95,RZ-.51);g.box('white',.5,.7,.03,-2.4,1.9,RZ-.03);g.cyl('red' in S?'red':'chest',.09,.5,'y',-3.3,1.1,RZ-.14);g.cyl('dark',.03,.1,'y',-3.3,1.4,RZ-.14);
  // iki direkli lift gövdesi
  g.box('yellow',.24,.1,3.4,-.1,2.95,0);
  for(const k in g.m)addMesh(room,g.m[k],S[k],k!='lamp'&&k!='day');
  for(const z of[-1.62,1.62]){const g=new Geo();const s=Math.sign(z);g.box('yellow',.3,2.9,.07,-.1,1.45,z+s*.12);for(const x of[-.23,.03])g.box('yellow',.04,2.9,.24,x,1.45,z);g.box('dark',.62,.03,.6,-.1,.015,z);g.cyl('steel',.022,2.7,'y',-.1,1.45,z+s*.04);const G=new THREE.Group(),mt=[];for(const k in g.m){const m=S[k].clone();mt.push(m);addMesh(G,g.m[k],m,false)}scene.add(G);posts.push({s,mt,o:1,G})}
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(3.1,.62),std('#fff',0,.6,{map:canvasTex(1024,205,(q,w,h)=>{q.fillStyle='#b3241a';q.fillRect(0,0,w,h);q.strokeStyle='#fff';q.lineWidth=8;q.strokeRect(14,14,w-28,h-28);q.fillStyle='#fff';q.font='700 128px "Barlow Condensed","Arial Narrow",Arial';q.textAlign='center';q.fillText('USTA GARAJ',w/2,146)})}));sign.position.set(-4.4,2.45,-RZ+.03);room.add(sign);
}
function addMesh(parent,b,mat,cast=true){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setIndex(b.i);const m=new THREE.Mesh(g,mat);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m}
// lift kolları araçla birlikte kalkar
const arms=new THREE.Group();{const g=new Geo();for(const s of[-1,1]){g.box('y',.34,.5,.16,-.1,.34,s*1.5);for(const d of[-1,1]){const x1=d*.78-.05,z1=s*.72,L=Math.hypot(x1+.1,1.42-.72);g.box('y',L,.07,.09,(x1-.1)/2,.1,s*(1.42+.72)/2,{ry:-Math.atan2(z1-s*1.42,x1+.1)});g.cyl('d',.065,.05,'y',x1,.15,z1)}}addMesh(arms,g.m.y,std('#e0b81c',.3,.45));addMesh(arms,g.m.d,std('#1b1c1d',0,.9));scene.add(arms)}
const blob=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasTex(256,128,(g,w,h)=>{g.filter='blur(12px)';g.fillStyle='rgba(0,0,0,.85)';g.fillRect(26,24,w-52,h-48)})}));blob.rotation.x=-Math.PI/2;blob.position.y=.006;scene.add(blob);

scene.add(new THREE.HemisphereLight('#f3f4ee','#4a4a45',.55));
const sun=new THREE.DirectionalLight('#fff4e2',2.1);sun.position.set(2.2,4.4,2.4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-3.4,right:3.4,top:3.4,bottom:-3.4,near:.5,far:9});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;sun.shadow.radius=5;scene.add(sun);
const under=new THREE.PointLight('#fff0d8',0,6,1.6);under.position.set(.3,.25,0);scene.add(under);
const torch=new THREE.PointLight('#fff8ec',1.6,5,1.7);scene.add(torch);

// ---- kamera ----
const view={t:V(0,.7,0),yaw:.75,p:.28,d:6,to:null,off:[0,0]};let dirty=0,frame=0;
let need1=1;const inval=(ms=120)=>{need1=1;dirty=Math.max(dirty,performance.now()+ms)};const shadow=()=>{R3.shadowMap.needsUpdate=true;inval()};
const flyTo=(o,ms=650)=>{let y=o.yaw??view.yaw;while(y-view.yaw>Math.PI)y-=2*Math.PI;while(y-view.yaw<-Math.PI)y+=2*Math.PI;view.to={a:{t:view.t.clone(),yaw:view.yaw,p:view.p,d:view.d},b:{t:o.t||view.t.clone(),yaw:y,p:o.p??view.p,d:o.d??view.d},s:performance.now(),ms:REDUCE?1:ms};inval(ms+100)};
function placeCam(){
  view.p=clamp(view.p,-1.35,1.45);view.d=clamp(view.d,.35,8);view.t.x=clamp(view.t.x,-3,3);view.t.z=clamp(view.t.z,-1.6,1.6);view.t.y=clamp(view.t.y,.1,3.4);
  const v=V(Math.cos(view.p)*Math.cos(view.yaw),Math.sin(view.p),Math.cos(view.p)*Math.sin(view.yaw));let d=view.d*1;
  for(const[a,m0,m1]of[['x',-RX+.15,RX-.35],['z',-RZ+.7,RZ-.7],['y',.09,RH-.5]]){const q=v[a]*d+view.t[a];if(q>m1)d=(m1-view.t[a])/v[a];if(q<m0)d=(m0-view.t[a])/v[a]}
  cam.position.copy(view.t).addScaledVector(v,d);cam.up.set(0,1,0);cam.lookAt(view.t);for(const p of posts){const hid=cam.position.z*p.s>1.25;if(hid!=p.hid){p.hid=hid;for(const m of p.mt){m.transparent=hid;m.opacity=hid?.1:1;m.depthWrite=!hid;m.needsUpdate=true}}}torch.position.copy(cam.position).add(V(0,.15,0));
}
let szKey='';
function resize(){const w=innerWidth,h=innerHeight,k=w+'x'+h+'@'+pxr;if(k!=szKey){szKey=k;R3.setSize(w,h,false)}cam.aspect=w/h;cam.fov=clamp(2*Math.atan(Math.tan(.36)/cam.aspect)*180/Math.PI,42,74);const[x,y]=view.off;cam.setViewOffset(w,h,x,y,w,h);cam.updateProjectionMatrix();inval(200)}
addEventListener('resize',resize);
