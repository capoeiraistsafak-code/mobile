/* ===== 4. DURUM ===== */
const $=i=>document.getElementById(i),mod=(a,n)=>((a%n)+n)%n,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const KEY='enstruman-atolyesi-1';
let S={inst:'akustik',tab:'akort',view:'tel',tun:{},shift:{},edit:{},a4:440,en:0,real:0,tol:5,vol:85,fav:['akustik','klasik','kisa','uzun','cura','akordeon','klarnet'],oct:{},snap:1,touch:1,ct:'',
 m:{n:4,d:4,bpm:96,kind:'d',kit:'bateri',pre:'Rock',grid:null,st:2,acc:null,grp:null,sub:1,vol:80,dp:0,inst:'akustik',note:69,bip:'b1',bp:0}};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o){S={...S,...o,m:{...S.m,...o.m}}}}catch(e){}
if(!byId[S.inst])S.inst='akustik';if(!KIT[S.m.kit])S.m.kit='bateri';if(!byId[S.m.inst])S.m.inst='akustik';
let sv;const save=()=>{clearTimeout(sv);sv=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},250)};
const TR=['Do','Do♯','Re','Mi♭','Mi','Fa','Fa♯','Sol','Sol♯','La','Si♭','Si'],EN=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
const nn=m=>(S.en?EN:TR)[mod(Math.round(m),12)],no=m=>Math.floor(Math.round(m)/12)-1,nf=m=>nn(m)+no(m);
const P0={C:0,D:2,E:4,F:5,G:7,A:9,B:11},pn=t=>{const r=/([A-G])(#?)(\d)/.exec(t);return P0[r[1]]+(r[2]?1:0)+12*(+r[3]+1)};
const hz=m=>S.a4*Math.pow(2,(m-69)/12),midi=f=>69+12*Math.log2(f/S.a4);
const inst=()=>byId[S.inst];
const strung=x=>x.t==='pluck'||x.t==='bow'||x.t==='zither';
const tunI=x=>cl(S.tun[x.id]|0,0,x.ak.length-1);
const wrOf=x=>(x.ak[tunI(x)][2]||0)+(S.shift[x.id]|0);          /* duyulan - yazılan */
const ek=x=>x.id+'|'+tunI(x);
/* sıralar: her sıra yazılan notaların (midi) dizisi */
function courses(x){const e=S.edit[ek(x)]||{};let k=0;return x.ak[tunI(x)][1].split(' ').map(c=>c.split('+').map(t=>pn(t)+(e[k++]|0)))}
/* koma sesli perdeler: Si♭², Mi♭², Do♯³, Fa♯³, Sol♯³ */
const nq=m=>{const f=m-Math.floor(m);if(f<.3||f>.7)return nn(m);const l=Math.floor(m);return[1,3,6,8,10].includes(mod(l,12))?nn(l)+'²':nn(l+1)+'³'};
const lab=(x,w)=>S.real?w+wrOf(x):w;       /* ekranda yazılacak nota */

/* ===== 5. SES MOTORU ===== */
let ac,out,comp,rev;const chain={};
function AC(){
 if(!ac){
  ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
  comp=ac.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=5;comp.attack.value=.002;comp.release.value=.12;
  out=ac.createGain();out.gain.value=S.vol/100;out.connect(comp);comp.connect(ac.destination);
  const n=ac.sampleRate*.8|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let l=0;
  for(let i=0;i<n;i++){l+=.35*((Math.random()*2-1)*Math.exp(-i/n*6)-l);d[i]=l}
  const c=ac.createConvolver();c.buffer=b;rev=ac.createGain();rev.gain.value=.55;rev.connect(c);c.connect(out);
  ses();
 }
 if(ac.state!=='running')ac.resume().catch(()=>{});
 return ac}
function ses(){try{if(navigator.audioSession)navigator.audioSession.type=mic?'play-and-record':'playback'}catch(e){}}
function body(tim,p){if(chain[tim])return chain[tim];
 const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=p.lp||9000;let n=f;
 for(const[q,g,Q]of p.b||[]){const b=ac.createBiquadFilter();b.type='peaking';b.frequency.value=q;b.gain.value=g;b.Q.value=Q;n.connect(b);n=b}
 const v=ac.createGain();v.gain.value=(p.v||1)*.62;n.connect(v);v.connect(out);const r=ac.createGain();r.gain.value=.16;v.connect(r);r.connect(rev);
 return chain[tim]=f}
const bufs=new Map();
function norm(d,pk){let m=0;for(const x of d)m=Math.max(m,Math.abs(x));m=pk/(m||1);for(let i=0;i<d.length;i++)d[i]*=m}
/* titreşen tel modeli (Karplus–Strong); üretilen gerçek frekans buf.f içinde */
function telBuf(tim,m){const k=tim+m;let r=bufs.get(k);if(r)return r;
 const p=PL[tim],sr=ac.sampleRate,f=440*Math.pow(2,(m-69)/12),N=Math.max(4,Math.round(sr/f-p.s)),T=p.T*Math.pow(2,-(m-52)/30),L=Math.min(sr*Math.min(T*1.1,5),sr*5)|0;
 const b=ac.createBuffer(1,L,sr),d=b.getChannelData(0),e=new Float32Array(N);
 for(let i=0;i<N;i++)e[i]=Math.random()*2-1;
 for(let q=0;q<p.w;q++){let a=e[N-1];for(let i=0;i<N;i++){const c=e[i];e[i]=(a+c)/2;a=c}}
 const o=Math.max(1,Math.round(N*p.p)),x=new Float32Array(N);let av=0;for(let i=0;i<N;i++){x[i]=e[i]-e[mod(i-o,N)];av+=x[i]}av/=N;
 const rho=Math.pow(10,-3*(N+p.s)/(sr*T)),s=p.s;
 for(let i=0;i<N;i++)d[i]=x[i]-av;
 for(let i=N;i<L;i++)d[i]=rho*((1-s)*d[i-N]+s*(i>N?d[i-N-1]:0));
 norm(d,.8);const F=sr*.05|0;for(let i=0;i<F;i++)d[L-1-i]*=i/F;
 r={b,f:sr/(N+s)};bufs.set(k,r);return r}
function piBuf(m){const k='pi'+m;let r=bufs.get(k);if(r)return r;
 const sr=ac.sampleRate,f=440*Math.pow(2,(m-69)/12),B=.00035,T=cl(5*Math.pow(2,-(m-48)/22),.5,6),L=sr*Math.min(T*1.2,4.5)|0,b=ac.createBuffer(1,L,sr),d=b.getChannelData(0);
 for(let n=1;n<=14;n++){const fn=n*f*Math.sqrt(1+B*n*n);if(fn>9000)break;const w=2*Math.PI*fn/sr,A=Math.pow(n,-1.25)*(n===7?.4:1),dc=Math.exp(-6/(T/(1+.45*(n-1))*sr)),c=2*Math.cos(w);
  let y1=0,y2=-Math.sin(w),g=A;for(let i=0;i<L;i++){d[i]+=g*y1;g*=dc;const y=c*y1-y2;y2=y1;y1=y}}
 for(let i=0;i<sr*.02;i++)d[i]+=(Math.random()-.5)*.25*Math.exp(-i/(sr*.004));
 for(let i=0;i<60;i++)d[i]*=i/60;norm(d,.8);const F=sr*.05|0;for(let i=0;i<F;i++)d[L-1-i]*=i/F;
 r={b,f:f*Math.sqrt(1+B)};bufs.set(k,r);return r}
function drBuf(id){const k='dr'+id;let r=bufs.get(k);if(r)return r;
 const p=DR[id],sr=ac.sampleRate,L=sr*(p.m?Math.min(p.m*4.5,2):Math.max(.12,...(p.t||[]).map(t=>t[4]*6),...(p.n||[]).map(n=>n[1]*6)))|0,b=ac.createBuffer(1,L,sr),d=b.getChannelData(0);
 for(const[f0,f1,st,g,dt]of p.t||[]){let ph=0;for(let i=0;i<L;i++){const t=i/sr;d[i]+=g*Math.sin(ph)*Math.exp(-t/dt);ph+=2*Math.PI*(f1+(f0-f1)*Math.exp(-t/st))/sr}}
 const ns=(g,dt,lo,hi)=>{const a=1-Math.exp(-2*Math.PI*lo/sr),c=1-Math.exp(-2*Math.PI*Math.min(hi,sr*.45)/sr);let l=0,l2=0,h=0;for(let i=0;i<L;i++){const w=Math.random()*2-1;l+=a*(w-l);const x=w-l;l2+=a*(x-l2);h+=c*(x-l2-h);d[i]+=g*h*Math.exp(-i/sr/dt)}};
 for(const n of p.n||[])ns(...n);
 if(p.m){ns(1,p.m,7000,15000);for(const f of[2010,3170,4230,5410,6790,8330]){const w=2*Math.PI*f/sr;for(let i=0;i<L;i++)d[i]+=.12*Math.sin(w*i)*Math.exp(-i/sr/(p.m*(p.ping?1.3:.7)))}if(p.ping)ns(.8,.008,3000,12000)}
 const at=(p.at||.0008)*sr;for(let i=0;i<at;i++)d[i]*=i/at;
 norm(d,.8*(p.v||1));const F=Math.min(L,sr*.01|0);for(let i=0;i<F;i++)d[L-1-i]*=i/F;
 r=b;bufs.set(k,r);return r}
function drum(id,when=0,vol=1,semi=0,dst){AC();const s=ac.createBufferSource(),g=ac.createGain();s.buffer=drBuf(id);s.playbackRate.value=Math.pow(2,semi/12);g.gain.value=vol;s.connect(g);g.connect(dst||out);s.start(when);s.onended=()=>g.disconnect();return s}
/* m: duyulan midi (kesirli olabilir) */
function note(tim,m,{when=0,vol=1,dur=0,dst}={}){AC();const f=hz(m),t=Math.max(when,ac.currentTime);
 if(PL[tim]||tim==='piyano'){const q=tim==='piyano'?piBuf(Math.round(m/3)*3):telBuf(tim,Math.round(m/3)*3),s=ac.createBufferSource(),g=ac.createGain();
  s.buffer=q.b;s.playbackRate.value=f/q.f;g.gain.value=vol;s.connect(g);
  const bd=body(tim,PL[tim]||{lp:9000});g.connect(dst||bd);s.start(t);s.onended=()=>g.disconnect();
  const o={m,f,rate:s.playbackRate.value,q:q.f,set(m2){o.m=m2;s.playbackRate.setTargetAtTime(hz(m2)/q.f,ac.currentTime,.008)},stop(r=.05,at=0){const u=Math.max(at,ac.currentTime);g.gain.setTargetAtTime(0,u,r);try{s.stop(u+r*7)}catch(e){}},kill(){try{s.stop()}catch(e){}}};
  if(dur)o.stop(.06,t+dur);return o}
 const p=SU[tim];p.pw||(p.pw=ac.createPeriodicWave(new Float32Array(p.h.length+1),new Float32Array([0,...p.h])));
 const g=ac.createGain(),v=vol*(p.v||.5)*1.25,os=[],stops=[];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+p.a);
 g.connect(dst||body(tim,{lp:p.lp,b:p.b,v:1.4}));
 const ds=p.det?[-p.det/2,p.det/2]:[0];
 for(const c of ds){const s=ac.createOscillator();s.setPeriodicWave(p.pw);s.frequency.value=f;s.detune.value=c;const u=ac.createGain();u.gain.value=1/ds.length;s.connect(u);u.connect(g);s.start(t);os.push(s);stops.push(s)}
 if(p.vb){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.3;lg.gain.setValueAtTime(0,t);lg.gain.setValueAtTime(0,t+.3);lg.gain.linearRampToValueAtTime(p.vb,t+.9);l.connect(lg);os.forEach(s=>lg.connect(s.detune));l.start(t);stops.push(l)}
 let nz;if(p.n){const s=ac.createBufferSource();s.buffer=noise();s.loop=true;nz=ac.createBiquadFilter();nz.type='bandpass';nz.frequency.value=f*2;nz.Q.value=1.2;const u=ac.createGain();u.gain.value=p.n*6;s.connect(nz);nz.connect(u);u.connect(g);s.start(t);stops.push(s)}
 os[0].onended=()=>g.disconnect();
 const o={m,f,set(m2){o.m=m2;os.forEach(s=>s.frequency.setTargetAtTime(hz(m2),ac.currentTime,.018));nz&&nz.frequency.setTargetAtTime(hz(m2)*2,ac.currentTime,.02)},
  stop(r=.045,at=0){const u=Math.max(at,ac.currentTime);if(g.gain.cancelAndHoldAtTime)g.gain.cancelAndHoldAtTime(u);else g.gain.cancelScheduledValues(u);g.gain.setTargetAtTime(0,u,r);stops.forEach(s=>{try{s.stop(u+r*7)}catch(e){}})},kill(){stops.forEach(s=>{try{s.stop()}catch(e){}})}};
 if(dur)o.stop(.05,t+dur);return o}
let nzB;function noise(){if(nzB)return nzB;nzB=ac.createBuffer(1,ac.sampleRate*1.5|0,ac.sampleRate);const d=nzB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return nzB}
const timOf=x=>x.tim||'piyano';

/* ===== 6. PERDE BULMA (MPM) ===== */
let hb=new Float32Array(2048);
function pitch(x,sr,fmin,fmax,tm0){const n=x.length;let e=0;for(let i=0;i<n;i++)e+=x[i]*x[i];const rms=Math.sqrt(e/n);pitch.rms=rms;if(rms<.0025)return null;
 const h=n>>1;for(let i=0;i<h;i++)hb[i]=(x[2*i]+x[2*i+1])/2;
 const ns=(a,len,t,W)=>{let c=0,m=0;for(let i=0;i<W;i++){const p=a[i],q=a[i+t];c+=p*q;m+=p*p+q*q}return m?2*c/m:0};
 const tM=Math.min(sr/2/fmin|0,h*.6|0),tm=Math.max(2,sr/2/fmax|0),W=h-tM-1,v=new Float32Array(tM+2);
 for(let t=1;t<=tM;t++)v[t]=ns(hb,h,t,W);
 let t=1;while(t<=tM&&v[t]>0)t++;t=Math.max(t,tm);
 const pk=[];let mx=0;for(;t<tM;t++)if(v[t]>0&&v[t]>=v[t-1]&&v[t]>v[t+1]){pk.push(t);if(v[t]>mx)mx=v[t]}
 if(mx<.8)return null;
 /* birden çok aday varsa: net olan, kısa periyotlu olan ve bir tele yakın olan kazanır (oktav hatasını önler) */
 let t0=0,bs=-9;for(const q of pk){if(v[q]<.75)continue;const m=midi(sr/2/q);let d=9;if(tm0)for(const w of tm0)d=Math.min(d,Math.abs(w-m));const s=v[q]-.035*Math.log2(q/pk[0])-(tm0?.02*Math.min(d,4):0);if(s>bs){bs=s;t0=q}}
 const W2=n-2*tM-6;
 const fine=(c,r)=>{let bt=0,bv=-1;const a=Math.max(2,Math.round(c)-r),z=Math.min(n-W2-2,Math.round(c)+r);const g=[];for(let q=a-1;q<=z+1;q++)g.push(ns(x,n,q,W2));for(let q=a;q<=z;q++){const y=g[q-a+1];if(y>bv){bv=y;bt=q}}const l=g[bt-a],m=g[bt-a+1],R=g[bt-a+2],dn=l-2*m+R;return[bt+(dn?cl((l-R)/2/dn,-1,1):0),bv]};
 let[T,cv]=fine(2*t0,3);if(cv<.8)return null;
 for(let k=2;k<=16;k*=2){if(T*k>2*tM-4||T*k>700)break;const[a,b]=fine(T*k,2);if(b<.8||Math.abs(a/k-T)>T*.02)break;T=a/k}
 return{f:sr/T,c:cv,rms}}

/* ===== 7. MİKROFON VE AKORT ===== */
let mic=null,an,micSrc,abuf,mute=0,tg=[],lock=-1,cur=-1,last=0,read=null,okT=0,done=new Set();
function targets(){const x=inst(),w=wrOf(x);tg=[];
 if(strung(x)){let k=0;courses(x).forEach((c,ci)=>c.forEach((m,si)=>{tg.push({w:m,m:m+w,ci,si,k:k++})}))}
 else x.ak[tunI(x)][1].split(' ').forEach((t,k)=>tg.push({w:pn(t),m:pn(t)+w,ci:k,si:0,k}));
 lock=-1;cur=-1;read=null;done.clear();resetT();if(mic)route()}
/* ibre takibi: tr izlenen ses, sm yumuşatılmış ses, alt yeni aday, env ses düzeyi */
let tr=null,sm=null,buf=[],alt=[],env=0,atk=-1e9,fresh=true,lastT=null;
function resetT(){tr=sm=lastT=null;buf=[];alt=[];env=0;fresh=true;okT=0;last=0}
const medi=a=>{const b=[...a].sort((x,y)=>x-y),h=b.length>>1;return b.length%2?b[h]:(b[h-1]+b[h])/2};
/* mikrofon süzgeci: uğultuyu ve ibreyi oynatan tiz tel cızırtısını atar */
function micF(c,src){const st=strung(inst()),m=tg.map(t=>t.m),h=c.createBiquadFilter(),l=c.createBiquadFilter();h.type='highpass';h.frequency.value=st?Math.max(28,hz(Math.min(...m))*.6):60;h.Q.value=.6;l.type='lowpass';l.frequency.value=st?cl(hz(Math.max(...m))*2.2,700,4000):4500;l.Q.value=.6;src.connect(h);h.connect(l);return l}
let micL;function route(){if(!micSrc)return;try{micSrc.disconnect();micL&&micL.disconnect()}catch(e){}micL=micF(ac,micSrc);micL.connect(an)}
async function micOn(){AC();$('micM').hidden=true;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return micErr('x');
 try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){mic=null;return micErr(e.name)}
 ses();micSrc=ac.createMediaStreamSource(mic);an=ac.createAnalyser();an.fftSize=4096;abuf=new Float32Array(4096);route();
 mic.getTracks().forEach(t=>t.onended=micOff);micUI();wake();hear()}
function micOff(){if(mic)mic.getTracks().forEach(t=>{t.onended=null;t.stop()});try{micSrc.disconnect()}catch(e){}mic=null;read=null;ses();micUI();show()}
function micErr(n){const m=$('micM');m.hidden=false;m.textContent=n==='NotFoundError'?'Bu cihazda mikrofon bulunamadı. Tellere dokunup çıkan sesi dinleyerek akort edebilirsiniz.':(APP?'Mikrofona izin verilmedi. Telefonun Ayarlar bölümünde Uygulamalar, Enstrüman Atölyesi, İzinler yolundan mikrofonu açın.':'Mikrofon açılamadı. Tarayıcı izin sorarsa izin verin. Claude uygulamasının içinde ve bazı telefonlarda indirilen dosyada mikrofon çalışmaz; orada Android uygulamasını kullanın ya da sayfayı bağlantısından Chrome veya Safari ile açın.')+' İzin vermeden de tellere dokunup sesi dinleyerek akort edebilirsiniz.';micUI()}
function micUI(){$('micB').textContent=mic?'Dinliyor (kapat)':'Mikrofonu aç, dinle';$('micB').classList.toggle('on',!!mic);app()}
/* Android uygulaması köprüsü; tarayıcıda yoktur */
const APP=window.EnstrumanApp;let appM=false;
function app(){if(!APP)return;try{APP.ekran(!!(mic||met.on));if(appM!==!!met.on){appM=!!met.on;APP.metronom(appM)}}catch(e){}}
let lockW=null;async function wake(){try{if((mic||met.on)&&!lockW&&navigator.wakeLock){lockW=await navigator.wakeLock.request('screen');lockW.onrelease=()=>lockW=null}}catch(e){}}
function hear(){if(!mic)return;const now=performance.now();
 if(!document.hidden&&S.tab==='akort'&&now>mute){an.getFloatTimeDomainData(abuf);
  frame(abuf,ac.sampleRate,now)}
 setTimeout(hear,document.hidden?500:50)}
/* Bir ses karesi. Kural: vuruş anında ibre bekler; çalan notadan sapan tek tük kareler atılır; başka tele geçmek için birkaç kare üst üste aynı ses gerekir. */
function frame(x,sr,now){const lo=Math.min(...tg.map(t=>t.m)),hi=Math.max(...tg.map(t=>t.m)),st=strung(inst());
 const r=pitch(x,sr,st?Math.max(24,hz(lo-7)):55,st?Math.max(400,hz(hi+9)):2300,st?tg.map(t=>t.m):null),lv=pitch.rms;
 if(lv>env*1.7+.003){atk=now;fresh=true;alt=[]}
 env=lv>env?lv:env*.85+lv*.15;
 if(!r||now-atk<(tr===null?90:130)){if(read&&now-last>5000){read=null;resetT();show()}return}
 let m=midi(r.f);
 /* ses sönerken görülen oktav ve beşli yanılmaları: aynı telin üst sesi say */
 if(tr!==null&&!fresh)for(const d of[12,19.02,24,-12])if(Math.abs(m-d-tr)<.45){m-=d;break}
 if(r.c<(tr!==null&&Math.abs(m-tr)<.7?.8:.86))return;
 if(tr!==null&&Math.abs(m-tr)<.7){fresh=false;alt=[];buf.push(m);if(buf.length>9)buf.shift()}
 else{if(alt.length&&Math.abs(m-medi(alt))>.35)alt=[];alt.push(m);
  if(alt.length<(tr===null?3:fresh?4:6))return;
  buf=alt;alt=[];sm=null;fresh=false;if(lock<0)cur=-1}
 last=now;tr=medi(buf);const df=sm===null?9:Math.abs(tr-sm);sm=df>.5?tr:sm+(tr-sm)*(df>.15?.5:.2);aim(now)}
function aim(now){const x=inst();let T;
 if(lock>=0)T=tg[lock].m;
 else if(strung(x)){let b=0;tg.forEach((t,i)=>{if(Math.abs(t.m-sm)<Math.abs(tg[b].m-sm))b=i});
  if(cur<0||Math.abs(tg[cur].m-sm)-Math.abs(tg[b].m-sm)>.6)cur=b;T=tg[cur].m}
 else{if(lastT===null||Math.abs(sm-lastT)>.62)lastT=Math.round(sm);T=lastT}
 const c=(sm-T)*100;read={f:hz(sm),T,c,m:sm};
 if(Math.abs(c)<=S.tol){okT=okT||now;if(now-okT>450){const n=done.size;if(lock>=0)done.add(lock);else tg.forEach((t,i)=>{if(Math.abs(t.m-T)<.01)done.add(i)});if(done.size>n&&navigator.vibrate)navigator.vibrate(30)}}else okT=0;
 show()}
const colr=c=>{const a=Math.abs(c);if(a<=S.tol)return'#4be38a';const q=cl((a-S.tol)/40,0,1);return q<.4?`hsl(${120-q/.4*72} 90% 62%)`:`hsl(${48-(q-.4)/.6*45} 100% 65%)`};
const ADV={tel:['Teli biraz gerin','Teli biraz gevşetin'],nef:['Boruyu içeri itin (kısaltın)','Boruyu dışarı çekin (uzatın)'],ney:['Üfleme açısını dikleştirin','Üfleme açısını yatırın'],tus:['Bu ses pes kalmış. Akort ustası düzeltir','Bu ses tiz kalmış. Akort ustası düzeltir'],perc:['Deriyi biraz gerin','Deriyi biraz gevşetin'],klarnet:['Bareli içeri itin','Bareli biraz çekin'],zit:['Teli biraz gerin','Teli biraz gevşetin']};
const adv=x=>ADV[x.id]||ADV[{key:'tus',perc:'perc',wind:'nef',zither:'zit'}[x.t]||'tel'];
function show(){const x=inst(),w=wrOf(x),sel=lock>=0?lock:cur;
 const N=(m,o)=>{const l=S.real?m:m-w;$('rN').innerHTML=nn(l)+`<sub>${no(l)}</sub>`};
 if(read){const c=read.c,a=Math.abs(c),A=adv(x);N(read.T);const V=$('rV');V.style.color=colr(c);
  V.textContent=a<=S.tol?'TAMAM ✓':c<0?'ARTTIR ↑':'AZALT ↓';
  $('rA').textContent=a<=S.tol?'Akort doğru':(a>35?(c<0?'Çok pes. ':'Çok tiz. '):c<0?'Pes. ':'Tiz. ')+(c<0?A[0]:A[1]);
  $('rH').innerHTML=`<b>${c>0?'+':''}${Math.abs(c)<999?c.toFixed(0):'…'} sent</b>${read.f.toFixed(1)} Hz`;$('rI').style.left=cl(50+c,1,99)+'%'}
 else{$('rV').style.color='';$('rH').innerHTML='';
  if(sel>=0){N(tg[sel].m);$('rH').innerHTML=`<b>${hz(tg[sel].m).toFixed(1)}</b>Hz`}else $('rN').textContent='–';
  const all=strung(x)&&done.size===tg.length;
  $('rV').textContent=all?'Bütün teller tamam ✓':mic?'Dinliyorum':strung(x)?'Bir tele dokunun':'Bir notaya dokunun';
  $('rA').textContent=mic?(strung(x)?'Enstrümanda bir tele vurun':'Tek bir ses verin'):strung(x)?'Ekrandaki tel doğru sesi verir':'Doğru sesi duyarsınız'}
 strUI();kick(T)}
/* referans ses */
function ring(i,keep){const x=inst(),t=tg[i];if(!t)return;AC();if(x.t==='pluck'||x.t==='zither'||x.t==='key')note(timOf(x),t.m,{dur:mic?1.3:0});else if(x.t==='perc')note('piyano',t.m,{dur:mic?1.3:0});else note(timOf(x),t.m,{dur:mic?1.2:1.8});
 if(mic){mute=performance.now()+1900;read=null;resetT()}
 t.hit=performance.now();if(!keep){cur=i;if(!$('autoB').ariaPressed||$('autoB').getAttribute('aria-pressed')==='false')lock=i}show()}
const ordn=(x,ci,n)=>x.ord?(ci===n-1?'En alt':ci===0?'En üst':n===3?'Orta':(n-ci)+'. sıra'):(ci===n-1?'En ince':ci===0?'En kalın':(n-ci)+'. tel');
function strUI(){const x=inst(),sel=lock>=0?lock:cur,b=$('strs');const isTel=S.view==='tel'&&strung(x);b.hidden=isTel;
 if(!isTel){const cs=courses2();const h=tg.map((t,i)=>{const cn=strung(x)?ordn(x,t.ci,cs):'';const okk=done.has(i);return`<button data-i="${i}" aria-pressed="${i===sel}" class="${okk?'ok':''}">${nn(lab(x,t.w))}<small>${strung(x)?(cs>13?t.ci+1:cn):'oktav '+no(lab(x,t.w))}</small></button>`}).join('');if(b._h!==h){const sl=b.scrollLeft;b.innerHTML=h;b._h=h;b.scrollLeft=sl}}
 const E=$('edit');if(strung(x)&&sel>=0){const t=tg[sel],h=`<span>${ordn(x,t.ci,courses2())} telin notası</span><button data-e="-1" class="sq" aria-label="Yarım ses kalınlaştır">−</button><b>${nf(lab(x,t.w))}</b><button data-e="1" class="sq" aria-label="Yarım ses incelt">+</button>${S.edit[ek(x)]?'<button data-e="0">Eski düzene dön</button>':''}`;if(E._h!==h){E.innerHTML=h;E._h=h}}
 else{const h=x.t==='key'?'<span>Tuşlu çalgı ayarı ustanın işidir. Burada her sesin doğruluğunu ölçersiniz.</span>':x.t==='perc'?'<span>Derinin kenarına, her vidanın yanına ayrı ayrı vurun. Hepsinde aynı ses çıkmalı.</span>':'';if(E._h!==h){E.innerHTML=h;E._h=h}}
 E.hidden=!E._h}
const courses2=()=>strung(inst())?tg[tg.length-1].ci+1:tg.length;

/* ===== 8. ÇİZİM ALTYAPISI ===== yalnız gerektiğinde çizer */
function Cv(id){const c=$(id),o={c,g:c.getContext('2d'),w:0,h:0,st:null,raf:0,draw:null};
 new ResizeObserver(()=>{const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!r.width)return;o.w=r.width;o.h=r.height;o.d=d;c.width=r.width*d;c.height=r.height*d;o.st=null;kick(o)}).observe(c.parentElement);return o}
function kick(o){if(!o||o.raf)return;o.raf=requestAnimationFrame(t=>{o.raf=0;if(!o.w||!o.draw||!o.c.offsetParent)return;const g=o.g;g.setTransform(o.d,0,0,o.d,0,0);g.clearRect(0,0,o.w,o.h);if(o.draw(g,o.w,o.h,performance.now()))kick(o)})}
/* sabit katman bir kez çizilir, sonra resim gibi basılır */
function stat(o,key,fn){if(!o.st||o.st.k!==key){const c=document.createElement('canvas');c.width=o.w*o.d;c.height=o.h*o.d;const g=c.getContext('2d');g.scale(o.d,o.d);fn(g);o.st={k:key,c}}o.g.drawImage(o.st.c,0,0,o.w,o.h)}
const T=Cv('cvT'),P=Cv('cvP');
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)};
const txt=(g,s,x,y,z,c='#effaf7',w=700,a='center')=>{g.font=`${w} ${z}px Figtree,system-ui,sans-serif`;g.fillStyle=c;g.textAlign=a;g.textBaseline='middle';g.fillText(s,x,y)};
function wood(g,x,y,w,h,vert,a='#6b3a1f',b='#8a5230',c='#4b2613'){const q=vert?g.createLinearGradient(x,0,x+w,0):g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,c);q.addColorStop(.18,a);q.addColorStop(.5,b);q.addColorStop(.82,a);q.addColorStop(1,c);g.fillStyle=q;g.fillRect(x,y,w,h);
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.lineWidth=1;const L=vert?w:h;for(let i=0;i<L;i+=5){g.strokeStyle=`rgba(${i%2?'30,12,4':'255,210,160'},${.05+.05*Math.abs(Math.sin(i*7.3))})`;g.beginPath();if(vert){g.moveTo(x+i,y);g.bezierCurveTo(x+i+4*Math.sin(i),y+h*.3,x+i-4*Math.cos(i),y+h*.7,x+i,y+h)}else{g.moveTo(x,y+i);g.bezierCurveTo(x+w*.3,y+i+4*Math.sin(i),x+w*.7,y+i-4*Math.cos(i),x+w,y+i)}g.stroke()}g.restore()}
/* bir teli titreşimiyle çizer: (a→b) uzun eksen, c çapraz konum */
function strg(g,vert,a,b,c,w,col,hit,now,glow){let A=0;if(hit){const t=(now-hit)/1000;if(t<2.2)A=Math.exp(-t*2.1)*(3+w*1.5)*Math.sin(t*74)}
 const pth=o=>{g.beginPath();if(vert){g.moveTo(c+o,a);g.quadraticCurveTo(c+o+A*2,(a+b)/2,c+o,b)}else{g.moveTo(a,c+o);g.quadraticCurveTo((a+b)/2,c+o+A*2,b,c+o)}};
 if(glow){g.strokeStyle=col;g.globalAlpha=.3;g.lineWidth=w+10;pth(0);g.stroke();g.globalAlpha=1}
 g.strokeStyle='#0007';g.lineWidth=w;pth(2);g.stroke();g.strokeStyle=col;g.lineWidth=w;pth(0);g.stroke();return!!(hit&&now-hit<2200)}
const sw=m=>cl(4.6-(m-28)*.075,1.2,5);

/* ===== 9. AKORT EKRANI ===== */
let page=0;const PP=9;
function tuneGeo(w,h){const x=inst(),n=courses2(),z=x.t==='zither',pg=z?Math.ceil(n/PP):1;page=cl(page,0,pg-1);
 const L=z?tg.slice(page*PP,page*PP+PP):tg;const W=Math.min(w-8,z?620:Math.max(300,h*.62)),x0=(w-W)/2;let u=0,pc=null;const pos=L.map(t=>{if(pc!==null)u+=t.ci!==pc?(L.length>n?2.1:1):.8;pc=t.ci;return u});const tot=(u||1)+1.5;
 return{x,z,pg,L,W,x0,xs:pos.map(p=>x0+W*(p+.75)/tot),un:W/tot,y0:z?44:46,y1:h-74}}
T.draw=(g,w,h,now)=>S.view==='tel'&&strung(inst())?tuneTel(g,w,h,now):gauge(g,w,h,now);
function tuneTel(g,w,h,now){const G=tuneGeo(w,h),x=G.x,sel=lock>=0?lock:cur;
 stat(T,'t'+S.inst+w+h+page,g=>{
  if(G.z)wood(g,G.x0,0,G.W,h,true,'#a36a35','#c78a4c','#7a4a22');
  else{wood(g,G.x0+2,0,G.W-4,h,true,'#5b2f1a','#7a4526','#3c1d0e');wood(g,G.x0+10,40,G.W-20,h-40,true,'#3a2118','#4d2d20','#28150e');
   g.fillStyle='#f3ead2';g.fillRect(G.x0+10,38,G.W-20,7);
   if(!x.fl&&x.t==='pluck')for(let i=1;i<9;i++){const y=45+(h-110)*(1-Math.pow(2,-i/9))/(1-Math.pow(2,-9/9));if(y>h-76)break;g.fillStyle='#0008';g.fillRect(G.x0+10,y+2,G.W-20,2);g.fillStyle='#d8c79a';g.fillRect(G.x0+10,y,G.W-20,2.5)}
   G.xs.forEach(c=>{g.fillStyle='#d9b75c';g.beginPath();g.arc(c,20,Math.min(8,G.un*.36),0,7);g.fill();g.fillStyle='#0005';g.fillRect(c-1,14,2,12)})}
  g.fillStyle='#07222ae8';g.fillRect(G.x0,h-70,G.W,70)});
 let an=false,b=document.fonts?1:1;
 G.L.forEach((t,j)=>{const c=G.xs[j],same=read&&lock<0&&Math.abs(t.m-read.T)<.01,on=t.k===sel||same,ok=done.has(t.k);
  const col=on&&read?colr(read.c):ok?'#4be38a':t.m<54?'#d9a865':'#dfe6e8';
  an=strg(g,true,G.y0-26,G.y1,c,sw(t.m)+(on?1:0),col,t.hit,now,on)||an;
  const mul=G.L.length>courses2()&&!G.z,cw=Math.min(G.un*(mul?.8:1)-3,64),cy=h-46;if(mul&&cw<26){const f=G.L[j-1];if(f&&f.ci===t.ci)return;const e=G.L.filter(q=>q.ci===t.ci),o=e.some(q=>q.k===sel||(read&&lock<0&&Math.abs(q.m-read.T)<.01)),d=e.every(q=>done.has(q.k)),X=c+(e.length-1)*G.un*.4,WW=e.length*G.un*.8+4;rr(g,X-WW/2,cy-19,WW,38,9);g.fillStyle=o?(read?colr(read.c):'#62e3d0'):d?'#1f6b45':'#1b4d55';g.fill();txt(g,nn(lab(x,t.w)),X,cy,16,o?'#05272a':'#effaf7',800);return}rr(g,c-cw/2,cy-19,cw,38,9);g.fillStyle=on?(read?colr(read.c):'#62e3d0'):ok?'#1f6b45':'#1b4d55';g.fill();
  txt(g,nn(lab(x,t.w)),c,cy,cl(cw*.42,12,20),on?'#05272a':'#effaf7',800);
  if(ok&&!on){txt(g,'✓',c,G.y1-16,17,'#4be38a',800)}});
 /* sıra adları */
 const by={};G.L.forEach((t,j)=>(by[t.ci]=by[t.ci]||[]).push(G.xs[j]));const n=courses2(),cw=G.W/Object.keys(by).length;
 for(const k in by){const c=by[k].reduce((a,b)=>a+b)/by[k].length,s=G.z?(+k+1)+'':ordn(x,+k,n);txt(g,cw<52&&!G.z?(k==n-1?'Alt':k==0?'Üst':n-k+''):s,c,h-13,cw<58?12:13.5,'#a5c9c8',600)}
 if(on0()&&read&&Math.abs(read.c)>S.tol){const j=G.L.findIndex(t=>t.k===sel);if(j>=0){const up=read.c<0,c=G.xs[j],y=G.y0+(G.y1-G.y0)*.42,s=up?'ARTTIR':'AZALT';const q=(now/550)%1;g.fillStyle=colr(read.c);g.globalAlpha=1;g.beginPath();const yy=y+(up?-1:1)*(18+q*12);g.moveTo(c-13,yy);g.lineTo(c+13,yy);g.lineTo(c,yy+(up?-18:18));g.fill();g.font='800 16px Figtree,sans-serif';const tw=g.measureText(s).width+20,tx=cl(c,G.x0+tw/2+4,G.x0+G.W-tw/2-4);rr(g,tx-tw/2,y-15,tw,30,9);g.fill();txt(g,s,tx,y,16,'#05272a',800);an=true}}
 if(G.pg>1){rr(g,G.x0+6,6,86,34,10);g.fillStyle='#103c42';g.fill();txt(g,'◀ Kalın',G.x0+49,23,14);rr(g,G.x0+G.W-92,6,86,34,10);g.fillStyle='#103c42';g.fill();txt(g,'İnce ▶',G.x0+G.W-49,23,14);txt(g,`${page*PP+1}–${Math.min(n,page*PP+PP)} / ${n}`,G.x0+G.W/2,23,15,'#2b1608',800)}
 return an}
const on0=()=>cur>=0||lock>=0;
let nd=0,ndT=0;
function gauge(g,w,h,now){const tgt=read?cl(read.c,-50,50):nd;nd+=(tgt-nd)*.16;const cx=w/2,R=Math.min(w*.46,h*.86,430),cy=Math.min(h*.5+R*.5,h-22),A=c=>-Math.PI/2+c/50*1.12;
 g.lineCap='butt';const lw=Math.max(12,R*.075);
 for(let c=-50;c<50;c+=2){g.strokeStyle=colr(Math.abs(c+1)<=S.tol?0:c+1);g.globalAlpha=read&&Math.abs(read.c-c)<4?1:.62;g.lineWidth=lw;g.beginPath();g.arc(cx,cy,R-lw/2,A(c)+.004,A(c+2)-.004);g.stroke()}g.globalAlpha=1;
 for(let c=-50;c<=50;c+=5){const b=c%10===0,a=A(c),r1=R-lw-5,r2=r1-(b?R*.07:R*.035);g.strokeStyle='#a5c9c8';g.lineWidth=b?2.5:1.3;g.beginPath();g.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);g.lineTo(cx+Math.cos(a)*r2,cy+Math.sin(a)*r2);g.stroke();if(c%25===0||c===0){const r=r2-14;txt(g,(c>0?'+':'')+c,cx+Math.cos(a)*r,cy+Math.sin(a)*r,14,'#a5c9c8',600)}}
 const s=cl(R*.055,13,20);txt(g,'Arttır',cx-R*.5,cy-R*.13,s,'#ffd257',700);txt(g,'Azalt',cx+R*.5,cy-R*.13,s,'#ffd257',700);
 const a=A(nd),r=R-lw*.3,col=read?colr(read.c):'#6f9a9b';g.fillStyle=col;g.beginPath();g.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);g.lineTo(cx+Math.cos(a+1.57)*7,cy+Math.sin(a+1.57)*7);g.lineTo(cx+Math.cos(a-1.57)*7,cy+Math.sin(a-1.57)*7);g.fill();g.beginPath();g.arc(cx,cy,13,0,7);g.fill();
 return Math.abs(tgt-nd)>.05}
{const at=e=>{const r=T.c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};let lx=null;
 const near=x=>{const G=tuneGeo(T.w,T.h);let b=0;G.xs.forEach((c,i)=>{if(Math.abs(c-x)<Math.abs(G.xs[b]-x))b=i});return G.L[b].k};
 T.c.addEventListener('pointerdown',e=>{if(S.view!=='tel'||!strung(inst()))return;const[x,y]=at(e),G=tuneGeo(T.w,T.h);if(G.pg>1&&y<44){if(x<G.x0+100)page--;else if(x>G.x0+G.W-100)page++;T.st=null;kick(T);return}T.c.setPointerCapture(e.pointerId);lx=near(x);ring(lx)});
 T.c.addEventListener('pointermove',e=>{if(lx===null)return;const k=near(at(e)[0]);if(k!==lx){lx=k;ring(k)}});
 const u=()=>lx=null;T.c.addEventListener('pointerup',u);T.c.addEventListener('pointercancel',u)}

/* ===== 10. ÇALMA EKRANI ===== */
let St=null;const say=(x,ms)=>{$('now').textContent=Array.isArray(ms)?ms.join(' '):x.pd?nq(lab(x,ms))+no(lab(x,ms)):nf(lab(x,ms))};
/* 10a. telli sap */
function neck(x){const cs=courses(x),n=cs.length,wr=wrOf(x),z=x.t==='zither',bow=x.t==='bow',fl=x.fl||bow,tim=timOf(x),vo=[],hit=[],pr=new Map(),mxF=fl?1700:0;let ch=null;
 const fr=z?[]:fl?Array.from({length:17},(_,i)=>(i+1)*100):Array.from({length:x.fr},(_,i)=>x.pd?PD[i%17]+1200*Math.floor(i/17):(i+1)*100);
 let V,L,W,M,U0=.05,U1=z?0:.72,fu=[];
 const lay=(w,h)=>{V=h>w*.95;L=V?h:w;const c=V?w:h,ex=z?0:V?38:22;W=Math.min(c-6-ex,z?1e4:Math.max(230,Math.min(n*105,c*(V?.98:.62))));M=(c-W-ex)/2;const top=fr[fr.length-1]||1;const cnt=fr.length;fu=fr.map((c,i)=>{const r=(1-Math.pow(2,-c/1200))/(1-Math.pow(2,-top/1200)),e=(i+1)/cnt;return U0+(U1-U0)*(r*.45+e*.55)})};
 const cx=i=>M+W*(i+.5)/n,ci=c=>cl(Math.floor((c-M)/W*n),0,n-1);
 /* yazılan nota: sıradaki ana tel (son = ince) */
 const main=c=>Math.max(...cs[c]);
 const uc=u=>{if(u<=U0)return 0;let i=fu.findIndex(q=>u<=q);if(i<0)return fr[fr.length-1];const a=i?fu[i-1]:U0,b=fu[i],ca=i?fr[i-1]:0;return ca+(fr[i]-ca)*(u-a)/(b-a)};
 const cent=u=>{if(!fl){let i=fu.findIndex(q=>u<=q+.004);return i<0?0:u<=U0?0:i+1}const c=uc(u);return S.snap?Math.round(c/100)*100:c};
 const cOf=v=>fl?v:v?fr[v-1]:0;
 const held=c=>{let b=null;for(const p of pr.values())if(p.k==='f'&&p.c===c)b=Math.max(b??0,p.v);return b??(ch?ch[c]:0)};
 const sound=(c,v,vol=1)=>{if(v<0)return;(vo[c]||[]).forEach(o=>o.stop(.02));const e=cOf(v)/100;vo[c]=cs[c].map((m,i)=>note(tim,m+wr+e,{when:ac?ac.currentTime+i*.007:0,vol:vol*(cs[c].length>1?.62:.9)}));hit[c]=performance.now();say(x,main(c)+e);kick(P)};
 const glide=(c,v)=>{const e=cOf(v)/100;(vo[c]||[]).forEach((o,i)=>o.set(cs[c][i]+wr+e));say(x,main(c)+e);kick(P)};
 const end=c=>{(vo[c]||[]).forEach(o=>o.stop());vo[c]=null};
 return{lay,chord(c){ch=c;kick(P)},strum(){const o=cs.map((_,i)=>i);AC();o.forEach((c,i)=>setTimeout(()=>sound(c,held(c),.8),i*28))},key(i){if(i<n){sound(i,held(i));if(bow)setTimeout(()=>end(i),500)}},
 off(){vo.forEach((_,c)=>vo[c]&&end(c));pr.clear()},
 down(id,x,y){const u=(V?y:x)/L,c=ci(V?x:y);if(!z&&u<U1&&u>U0*.4){const v=cent(u);pr.set(id,{k:'f',c,v});if(S.touch||bow)sound(c,v)}else{pr.set(id,{k:'s',c});sound(c,held(c))}kick(P)},
 move(id,x,y){const p=pr.get(id);if(!p)return;const u=(V?y:x)/L,c=ci(V?x:y);
  if(p.k==='f'){const v=cent(cl(u,U0*.5,U1-.001));if(c!==p.c){if(bow)end(p.c);p.c=c;p.v=v;if(S.touch||bow)sound(c,v)}else if(v!==p.v){p.v=v;if(vo[c])glide(c,v)}kick(P)}
  else while(p.c!==c){if(bow)end(p.c);p.c+=c>p.c?1:-1;if(!bow||p.c===c)sound(p.c,held(p.c),.85)}},
 up(id){const p=pr.get(id);pr.delete(id);if(p&&bow)end(p.c);kick(P)},
 draw(g,w,h,now){lay(w,h);const R=(a,b,c,d)=>V?[c,a,d,b]:[a,c,b,d];
  stat(P,'n'+x.id+w+h+tunI(x)+S.real+S.en,g=>{
   if(z){wood(g,...R(0,L,M,W),V,'#a36a35','#c78a4c','#7a4a22')}
   else{const b0=(U1+.0)*L;
    /* gövde */
    const saz=x.i==='saz'||x.i==='ud',bA=x.tim==='cumbus'?['#cfd8da','#f2f6f6','#9fb0b3']:x.i==='kem'?['#8a3f1c','#b65f2c','#5e270e']:saz?['#c08a4e','#dcae70','#8f5f2e']:['#b98146','#dba765','#8a5a2b'];
    const o=R(b0,L-b0,0,V?w:h);g.save();rr(g,...o,[22,22,0,0]);g.clip();wood(g,...o,V,...bA);g.restore();
    const hx=(b0+L)/2,hc=M+W/2,rad=Math.min((L-b0)*.36,W*.3);g.fillStyle='#1c0d06';
    if(x.i==='kem'){for(const s of[-1,1]){g.lineWidth=5;g.strokeStyle='#1c0d06';g.beginPath();const a=hc+s*W*.36;if(V){g.moveTo(a,hx-rad*.8);g.bezierCurveTo(a+s*14,hx-rad*.3,a-s*14,hx+rad*.3,a,hx+rad*.8)}else{g.moveTo(hx-rad*.8,a);g.bezierCurveTo(hx-rad*.3,a+s*14,hx+rad*.3,a-s*14,hx+rad*.8,a)}g.stroke()}}
    else if(x.id!=='elektro'&&!x.id.startsWith('bas')&&x.i!=='saz'){g.beginPath();V?g.arc(hc,hx,rad,0,7):g.arc(hx,hc,rad,0,7);g.fill();g.lineWidth=5;g.strokeStyle='#5e3414';g.stroke();g.lineWidth=1.5;g.strokeStyle='#f1d9a8';g.beginPath();V?g.arc(hc,hx,rad+6,0,7):g.arc(hx,hc,rad+6,0,7);g.stroke()}
    else if(x.i!=='saz'){for(const q of[.3,.62]){g.fillStyle='#14191b';const s=R(b0+(L-b0)*q,16,M+8,W-16);rr(g,...s,8);g.fill()}}
    wood(g,...R(0,b0,M,W),V,'#3a2118','#523022','#28150e');
    g.fillStyle='#f3ead2';g.fillRect(...R(U0*L-3,6,M,W));
    fu.forEach((u,i)=>{const nat=!x.pd||[2,3,6,7,9,10,13,14,16].includes(i%17);g.fillStyle=fl?'#ffffff1c':nat?'#e2cf9b':'#9c8a63';g.fillRect(...R(u*L-1,fl?1:2.6,M,W))});
    /* perde işaretleri ve alt telin notaları */
    fr.forEach((c,i)=>{const a=i?fu[i-1]:U0,b=fu[i],mid=(a+b)/2*L,nt=main(n-1)+c/100;
     if([3,5,7,9,12,15].includes(i+1)&&!x.pd&&!fl){g.fillStyle='#f3ead2aa';for(const s of i===11?[-.18,.18]:[0]){g.beginPath();const q=M+W/2+s*W;V?g.arc(q,mid,5,0,7):g.arc(mid,q,5,0,7);g.fill()}}
     const s=nq(lab(x,nt));if((b-a)*L>(V?11:s.length>3?29:s.length>2?20:15))V?txt(g,s,M+W+5,mid,12.5,'#c9e4e1',600,'left'):txt(g,s,mid,M+W+12,12.5,'#c9e4e1',600)})}});
  let an=false;cs.forEach((c,i)=>c.forEach((m,j)=>{const q=cx(i)+(j-(c.length-1)/2)*(z?2:5),v=held(i),on=vo[i]&&hit[i]&&now-hit[i]<1500,a=v>0&&!z?(fl?(U0+0):fu[v-1])*L:z?0:U0*L;
   if(!z&&a>U0*L)strg(g,V,0,a,q,sw(m)*.9,'#bfc8c9',0,now);
   an=strg(g,V,a,L-(z?0:8),q,sw(m)*(z?.6:.9),on?'#fff3c4':m<54?'#d9a865':'#e4eaec',hit[i],now,on&&!z)||an}));
  /* akor parmakları */
  if(ch)ch.forEach((v,i)=>{const c=cx(i);const p=v>0?((v>1?fu[v-2]:U0)+fu[v-1])/2*L:U0*L*.42;if(v>0){g.fillStyle='#62e3d0';g.beginPath();V?g.arc(c,p,12,0,7):g.arc(p,c,12,0,7);g.fill();V?txt(g,nn(main(i)+v),c,p,11,'#05272a',800):txt(g,nn(main(i)+v),p,c,11,'#05272a',800)}else V?txt(g,v<0?'✕':'○',c,p,15,v<0?'#ff6257':'#62e3d0'):txt(g,v<0?'✕':'○',p,c,15,v<0?'#ff6257':'#62e3d0')});
  else cs.forEach((c,i)=>{const s=nn(lab(x,main(i)));if(z){if(W/n>13){const y=V?h-14:0;V?txt(g,s,cx(i),h-(i%2?14:30),W/n<20?11:13,'#2b1608',800):txt(g,s,L-20,cx(i),11,'#2b1608',800)}}else V?txt(g,s,cx(i)+(cs.length>1?0:0),U0*L*.45,14,'#62e3d0',800):txt(g,s,U0*L*.42,cx(i),13,'#62e3d0',800)});
  for(const p of pr.values())if(p.k==='f'){const a=fl?(()=>{const c=p.v;if(!c)return U0*L;let i=fr.findIndex(q=>q>=c);const l=i?fr[i-1]:0,ua=i?fu[i-1]:U0;return(ua+(fu[i]-ua)*(c-l)/(fr[i]-l))*L})():p.v?((p.v>1?fu[p.v-2]:U0)+fu[p.v-1])/2*L:U0*L;g.fillStyle='#62e3d0aa';g.beginPath();V?g.arc(cx(p.c),a,20,0,7):g.arc(a,cx(p.c),20,0,7);g.fill()}
  if(!z){const s=bow?'Boş tel: basılı tutun':'Tellere buradan vurun';V?txt(g,s,w/2,h-14,13,'#2b1608',800):txt(g,s,(U1+1)/2*L,h-12,13,'#2b1608',800)}
  return an}}}
/* 10b. tuşlu: piyano, akordeon */
const BLK=[1,3,6,8,10],isB=m=>BLK.includes(mod(m,12));
function keys(x){const wr=wrOf(x),tim=timOf(x),on=new Map(),pr=new Map();let ks=[],bs=[],bh=0,bl=0;const[lo,hi]=x.r;let lastC=null;
 const press=(k,v=.8)=>{if(!on.has(k.id)){on.set(k.id,{n:1,v:k.ms.map(m=>note(tim,m+wr,{vol:k.ms.length>1?.45:v}))})}else on.get(k.id).n++;k.ms.length>1||k.nm?say(x,[k.nm]):say(x,k.ms[0]);kick(P)};
 const rel=k=>{const o=on.get(k.id);if(o&&!--o.n){o.v.forEach(v=>v.stop(tim==='piyano'?.09:.03));on.delete(k.id)}kick(P)};
 const lay=(w,h)=>{ks=[];bs=[];bh=x.bas?Math.min(h*.46,300):0;const N=cl(Math.floor(w/Math.max(38,Math.min(58,w/9.2))),7,52);let s=60+12*(S.oct[x.id]|0)-(N>14?12:0);s=cl(s,Math.floor(lo/12)*12,Math.max(lo,hi-Math.floor(N*12/7)));while(isB(s))s--;const ww=w/N;let m=s;for(let i=0;i<N;i++){ks.push({id:'k'+m,m,ms:[m],x:i*ww,y:bh,w:ww,h:h-bh});m++;if(isB(m)){if(i<N-1)ks.push({id:'k'+m,m,ms:[m],b:1,x:(i+1)*ww-ww*.31,y:bh,w:ww*.62,h:(h-bh)*.6});m++}}
  if(x.bas){const R=[10,5,0,7,2,9,4,11],T4=[['Bas',[0]],['Majör',[0,4,7]],['Minör',[0,3,7]],['Yedili',[0,4,10]]],cw=Math.min((w-60)/8,86),x0=(w-cw*8)/2+24,rh=(bh-64)/4;R.forEach((r,i)=>T4.forEach(([a,iv],j)=>{const base=j?48:36;bs.push({id:'b'+i+j,ms:iv.map(v=>base+mod(r+v,12)).concat(j?[]:[48+r]),nm:nn(r)+(j?' '+a.toLowerCase():' bas'),x:x0+i*cw,y:6+j*rh,w:cw,h:rh,r,j})}))}};
 const at=(px,py)=>py<bh?bs.find(b=>px>=b.x&&px<b.x+b.w&&py>=b.y&&py<b.y+b.h):ks.find(k=>k.b&&px>=k.x&&px<k.x+k.w&&py<k.y+k.h)||ks.find(k=>!k.b&&px>=k.x&&px<k.x+k.w);
 return{lay,off(){on.forEach(o=>o.v.forEach(v=>v.stop()));on.clear();pr.clear()},
 down(id,px,py){const k=at(px,py);if(k){pr.set(id,k);press(k)}},move(id,px,py){const k=at(px,py),o=pr.get(id);if(o&&k&&k.id!==o.id&&(k.nm?1:0)===(o.nm?1:0)){rel(o);pr.set(id,k);press(k)}},up(id){const k=pr.get(id);if(k){pr.delete(id);rel(k)}},
 kd(c){const k=ks.find(k=>k.m===ks[0].m+c);if(k&&!pr.has('q'+c)){pr.set('q'+c,k);press(k)}},ku(c){this.up('q'+c)},
 draw(g,w,h,now){lay(w,h);let an=false;
  if(x.bas){g.fillStyle='#7d1020';g.fillRect(0,0,w,bh);const q=on.size?1:0;bl+=(q-bl)*.12;an=Math.abs(q-bl)>.01||on.size>0;
   const y0=bh-54,fh=48,k=14,ph=on.size?Math.sin(now/420)*.5+.5:0;for(let i=0;i<k*2;i++){const a=w*i/(k*2),b=w/(k*2);g.fillStyle=i%2?'#2c0609':'#b8263a';g.beginPath();const d=4+7*bl*ph;g.moveTo(a,y0+(i%2?d:0));g.lineTo(a+b,y0+(i%2?0:d));g.lineTo(a+b,y0+fh-(i%2?0:d));g.lineTo(a,y0+fh-(i%2?d:0));g.fill()}
   bs.forEach(b=>{const o=on.has(b.id),r=Math.min(b.w,b.h)/2-3,X=b.x+b.w/2,Y=b.y+b.h/2;g.fillStyle='#0006';g.beginPath();g.arc(X,Y+(o?0:3),r,0,7);g.fill();g.fillStyle=o?'#62e3d0':b.j?'#f3ead2':'#fff';g.beginPath();g.arc(X,Y+(o?2:0),r,0,7);g.fill();txt(g,nn(b.r),X,Y+(o?2:0),cl(r*.72,11,17),'#22070b',700)});
   ['Bas','Maj','Min','7'].forEach((t,j)=>{const b=bs[j];if(b)txt(g,t,Math.max(2,b.x-34),b.y+b.h/2,13,'#ffd9dd',700,'left')})}
  ks.filter(k=>!k.b).forEach(k=>{const o=on.has(k.id);g.fillStyle=o?'#62e3d0':'#fbf8ef';rr(g,k.x+1,k.y,k.w-2,k.h-2,[0,0,7,7]);g.fill();if(!o){g.fillStyle='#0000001a';g.fillRect(k.x+1,k.y+k.h-12,k.w-2,10)}txt(g,nn(lab(x,k.m)),k.x+k.w/2,k.y+k.h-32,cl(k.w*.34,12,17),'#24454a',700);if(mod(k.m,12)===0)txt(g,no(k.m)+'',k.x+k.w/2,k.y+k.h-50,12,'#6b8b8e',600)});
  ks.filter(k=>k.b).forEach(k=>{const o=on.has(k.id);g.fillStyle=o?'#36b8a5':'#15191b';rr(g,k.x,k.y,k.w,k.h,[0,0,6,6]);g.fill();if(!o){g.fillStyle='#ffffff1f';g.fillRect(k.x+3,k.y,k.w-6,k.h-9)}});
  return an}}}
/* 10c. nefesli: gövde üstünde perdeler, basılı tut ve kaydır */
function wind(x){const wr=wrOf(x),tim=timOf(x),pr=new Map(),[lo,hi]=x.r;let V,L,n,b0,sz,C;const dark=['kla'].includes(x.i);
 const lay=(w,h)=>{V=h>w*.95;L=(V?h:w);C=V?w:h;const use=L-70;n=cl(Math.floor(use/(V?33:44)),8,hi-lo+1);sz=use/n;b0=cl(lo+Math.round((hi-lo-n+1)*.25)+(S.oct[x.id]|0)*12,lo,hi-n+1)};
 const mm=(x,y)=>{const q=(V?L-60-y:x-60)/sz-.5+b0;return cl(S.snap?Math.round(q):q,b0-.4,b0+n-.6)};
 return{lay,off(){pr.forEach(v=>v.stop());pr.clear()},
 down(id,px,py){const m=mm(px,py);pr.set(id,note(tim,m+wr));pr.get(id).w=m;say(x,m);kick(P)},move(id,px,py){const o=pr.get(id);if(!o)return;const m=mm(px,py);if(m!==o.w){o.w=m;o.set(m+wr);say(x,m);kick(P)}},up(id){const o=pr.get(id);if(o){o.stop();pr.delete(id)}kick(P)},
 kd(c){const id='q'+c;if(!pr.has(id)&&c<n){const o=note(tim,b0+c+wr);o.w=b0+c;pr.set(id,o);say(x,b0+c);kick(P)}},ku(c){this.up('q'+c)},
 draw(g,w,h){lay(w,h);const D=Math.min(C*.36,150),mid=C/2,act=[...pr.values()].map(o=>o.w);
  stat(P,'w'+x.id+w+h+b0+S.real+S.en+wr,g=>{const cA=dark?['#1c2022','#3d464a','#0b0d0e']:['#b98a45','#e2bd77','#80581f'],flt=x.id==='flut'||x.id==='saks'||x.id==='tromp';const cc=flt?(x.id==='flut'?['#aebcc0','#eef4f5','#7f9195']:['#b98a2c','#f0cf72','#7f5a12']):cA;
   const body=V?[mid-D/2,0,D,L-58]:[58,mid-D/2,L-58,D];g.save();rr(g,...body,D*.25);g.clip();wood(g,...body,V,...cc);g.restore();
   /* kalak */
   g.fillStyle=cc[0];g.beginPath();const e=dark||flt?D*1.45:D*1.08;if(V){g.moveTo(mid-D/2,L-62);g.quadraticCurveTo(mid-D/2,L-30,mid-e/2,L-6);g.lineTo(mid+e/2,L-6);g.quadraticCurveTo(mid+D/2,L-30,mid+D/2,L-62)}else{g.moveTo(62,mid-D/2);g.quadraticCurveTo(30,mid-D/2,6,mid-e/2);g.lineTo(6,mid+e/2);g.quadraticCurveTo(30,mid+D/2,62,mid+D/2)}g.fill();
   for(let i=0;i<n;i++){const m=b0+i,bk=isB(lab(x,m)),p=V?L-60-(i+.5)*sz:60+(i+.5)*sz,r=Math.min(sz*.42,bk?11:17),X=V?mid:p,Y=V?p:mid;g.fillStyle=dark?'#c9d3d6':'#2a1708';g.beginPath();g.arc(X,Y,r+2,0,7);g.fill();g.fillStyle=dark?'#0b0d0e':'#120803';g.beginPath();g.arc(X,Y,r-2,0,7);g.fill();const s=nn(lab(x,m)),z=bk?13:17,c=bk?'#a5c9c8':'#effaf7';V?txt(g,s,mid+D/2+16,Y,z,c,bk?500:800,'left'):txt(g,s,X,mid+D/2+20,z,c,bk?500:800);if(mod(lab(x,m),12)===0)V?txt(g,'oktav '+no(lab(x,m)),mid-D/2-14,Y,13,'#a5c9c8',600,'right'):txt(g,'oktav '+no(lab(x,m)),X,mid-D/2-16,13,'#a5c9c8',600)}});
  act.forEach(m=>{const p=V?L-60-(m-b0+.5)*sz:60+(m-b0+.5)*sz,X=V?mid:p,Y=V?p:mid;g.fillStyle='#62e3d066';g.beginPath();g.arc(X,Y,34,0,7);g.fill();g.fillStyle='#62e3d0';g.beginPath();g.arc(X,Y,15,0,7);g.fill()});return false}}}
/* 10d. vurmalı */
function pads(x){const ps=PADS[x.id],hit={};let R,ox,oy,sx,sy;const lay=(w,h)=>{if(x.id==='bateri'){sx=w;sy=h;R=Math.min(w,h*1.05,w*.9+60)*1.08}else{sx=sy=Math.min(w,h);R=sx}if(x.id==='bateri'&&h<w){sx=Math.min(w,h*1.75)}ox=(w-sx)/2;oy=(h-sy)/2};
 const q=p=>{let r=p[4]*R;if(x.id==='bateri')r=Math.min(r,sx*.2);return[ox+p[2]*sx,oy+p[3]*sy,r]};
 const at=(a,b)=>ps.find(p=>{const[X,Y,r]=q(p);return Math.hypot(a-X,b-Y)<r})||null;
 const go=p=>{drum(p[0]);hit[p[0]]=performance.now();say(x,[p[1]]);kick(P)};
 return{lay,off(){},down(id,a,b){const p=at(a,b);if(p)go(p)},move(){},up(){},key(i){if(ps[i])go(ps[i])},kd(c){if(ps[c])go(ps[c])},ku(){},
 draw(g,w,h,now){lay(w,h);let an=false;const big=ps.slice().reverse();big.forEach(p=>{const[X,Y,r]=q(p),t=hit[p[0]]?(now-hit[p[0]])/1000:9,k=Math.exp(-t*7);if(t<.8)an=true;const rr2=r*(1+.05*k);const G=g.createRadialGradient(X-r*.3,Y-r*.35,r*.1,X,Y,rr2);
   const c={s:['#fffdf4','#d8cbb0'],z:['#fff8e2','#e9d9b4'],m:['#ffeaa0','#b98a24'],w:['#d79a5a','#86501f']}[p[5]];G.addColorStop(0,c[0]);G.addColorStop(1,c[1]);g.fillStyle=G;g.beginPath();g.arc(X,Y,rr2,0,7);g.fill();
   if(p[5]!=='z'){g.lineWidth=p[5]==='s'?Math.max(6,r*.08):2;g.strokeStyle=p[5]==='s'?'#b3202f':'#0004';g.stroke()}else{g.lineWidth=1.5;g.strokeStyle='#b8955a88';g.stroke()}
   if(p[5]==='m')for(let i=2;i<6;i++){g.strokeStyle='#7a560e55';g.lineWidth=1;g.beginPath();g.arc(X,Y,rr2*i/6,0,7);g.stroke()}
   if(k>.03){g.fillStyle=`rgba(98,227,208,${k*.55})`;g.beginPath();g.arc(X,Y,rr2,0,7);g.fill()}
   const con=ps.length>1&&Math.abs(ps[0][2]-ps[1][2])<.01&&p!==ps[0];txt(g,p[1],X,con?Y-r+(r-(q(ps[ps.indexOf(p)-1])[2]))/2:Y,cl(r*.24,12,19),'#22130a',800)});return an}}}
function mount(){if(St)St.off();const x=inst();St=(strung(x)?neck:x.t==='key'?keys:x.t==='wind'?wind:pads)(x);P.st=null;P.draw=(g,w,h,t)=>St.draw(g,w,h,t);St.lay(P.w||1,P.h||1);$('now').textContent='';calUI();kick(P)}
{const at=e=>{const r=P.c.getBoundingClientRect();return[e.pointerId,e.clientX-r.left,e.clientY-r.top]};
 P.c.addEventListener('pointerdown',e=>{e.preventDefault();AC();try{P.c.setPointerCapture(e.pointerId)}catch(_){}St.down(...at(e))});
 P.c.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')St.move(...at(e))});
 for(const k of['pointerup','pointercancel','lostpointercapture'])P.c.addEventListener(k,e=>St.up(e.pointerId))}
/* akorlar */
const CT=[['','Majör',[0,4,7]],['m','Minör',[0,3,7]],['7','Yedili',[0,4,7,10]],['m7','Minör 7',[0,3,7,10]]];let cR=-1;
const GO={'0':'-1 3 2 0 1 0','2':'-1 -1 0 2 3 2','7':'3 2 0 0 0 3','2m':'-1 -1 0 2 3 1','07':'-1 3 2 3 1 0','27':'-1 -1 0 2 1 2','77':'3 2 0 0 0 1','117':'-1 2 1 2 0 2','2m7':'-1 -1 0 2 1 1'},ES={'':[0,2,2,1,0,0],m:[0,2,2,0,0,0],7:[0,2,0,1,0,0],m7:[0,2,0,0,0,0]},AS={'':[-1,0,2,2,2,0],m:[-1,0,2,2,1,0],7:[-1,0,2,0,2,0],m7:[-1,0,2,0,1,0]};
function chordOf(x,r,ty){const cs=courses(x).map(c=>Math.max(...c)),std=cs.length===6&&cs.map((m,i)=>m-[40,45,50,55,59,64][i]).every((d,_,a)=>d===a[0]);
 if(std){const o=cs[0]-40;const r2=mod(r-o,12);if(GO[r2+ty])return GO[r2+ty].split(' ').map(Number);const e=mod(r2-4,12),a=mod(r2-9,12),[sh,b]=e<=a?[ES,e]:[AS,a];return sh[ty].map(v=>v<0?-1:v+b)}
 const iv=CT.find(c=>c[0]===ty)[2].map(v=>mod(v+r,12)),opt=cs.map(m=>{const o=[];for(let f=0;f<=5;f++)if(iv.includes(mod(m+f,12)))o.push(f);return o});let best=null,bs=1e9;
 (function go(i,a){if(i===cs.length){const s=new Set(a.map((f,j)=>mod(cs[j]+f,12))),p=a.filter(f=>f),sc=(iv.length-s.size)*20+(p.length?Math.max(...p)-Math.min(...p):0)*3+a.reduce((q,f)=>q+f,0)*.6;if(sc<bs){bs=sc;best=a}return}for(const f of opt[i])go(i+1,[...a,f])})(0,[]);return best}
function calUI(){const x=inst(),b=$('calBar');let h='';
 if(x.t==='wind'||x.t==='key')h+=`<div class="seg"><button data-o="-1">Kalın</button><button data-o="1">İnce</button></div>`;
 if(x.t==='pluck'||x.t==='bow'||x.t==='wind')if(x.t!=='pluck'||x.fl)h+=`<button data-s aria-pressed="${!!S.snap}">Notaya otursun</button>`;
 if(x.t==='pluck')h+=`<button data-tp aria-pressed="${!!S.touch}">Sapa dokununca çalsın</button>`;
 if(x.ch)h+=`<div class="seg">${CT.map(c=>`<button data-ct="${c[0]}" aria-pressed="${S.ct===c[0]}">${c[1]}</button>`).join('')}</div>`;
 if(x.t==='bow'||x.t==='wind')h+='<span class="note">Basılı tutun, parmağınızı kaydırın.</span>';
 if(x.t==='zither')h+='<span class="note">Tellere dokunun ya da parmağınızı kaydırın.</span>';
 if(x.t==='perc')h+='<span class="note">Vurulacak yere dokunun (klavyede 1, 2, 3).</span>';
 b.innerHTML=h;const c=$('chords');c.hidden=!x.ch;if(x.ch)c.innerHTML=`<button data-r="-1" aria-pressed="${cR<0}">Boş teller</button>`+Array.from({length:12},(_,r)=>`<button data-r="${r}" aria-pressed="${cR===r}">${nn(r)}${S.ct?' '+S.ct:''}</button>`).join('');
 if(St&&St.chord)St.chord(x.ch&&cR>=0?chordOf(x,cR,S.ct):null)}
$('calBar').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=inst(),d=b.dataset;if(d.o){const o=(S.oct[x.id]|0)+ +d.o;S.oct[x.id]=cl(o,-4,4);St.off();P.st=null;kick(P)}else if('s'in d){S.snap=S.snap?0:1}else if('tp'in d)S.touch=S.touch?0:1;else if('ct'in d){S.ct=d.ct;calUI();if(cR>=0)St.strum()}calUI();save()};
$('chords').onclick=e=>{const b=e.target.closest('button');if(!b)return;cR=+b.dataset.r;const l=$('chords').scrollLeft;calUI();$('chords').scrollLeft=l;if(cR>=0)St.strum()};

/* ===== 11. BOMBELİ TEKER SEÇİCİ ===== */
function Wheel(el,items,get,set,name){const H=50,DEG=25,R=H/(2*Math.tan(DEG*Math.PI/360)),N=9,nodes=[];let pos=0,v=0,raf=0,drag=null,lp=0;
 el.tabIndex=0;el.setAttribute('role','spinbutton');el.setAttribute('aria-label',name);
 for(let i=0;i<N;i++){const d=document.createElement('div');el.appendChild(d);nodes.push(d)}
 const list=()=>typeof items==='function'?items():items;
 const paint=()=>{const L=list(),c=Math.round(pos);for(let k=0;k<N;k++){const i=c-4+k,d=nodes[mod(i,N)],a=(i-pos)*DEG;if(i<0||i>=L.length||Math.abs(a)>88){d.style.visibility='hidden';continue}d.style.visibility='';if(d._t!==L[i].t){d.textContent=d._t=L[i].t}
   const q=Math.abs(a);d.style.transform=`translateZ(${-R}px) rotateX(${-a}deg) translateZ(${R}px)`;d.style.opacity=q<8?1:q<DEG?1-(q-8)/(DEG-8)*.42:Math.max(0,.58*(1-(q-DEG)/(84-DEG)))}
  if(c!==lp){lp=c;if(drag&&navigator.vibrate)navigator.vibrate(4)}};
 const commit=()=>{const L=list(),i=cl(Math.round(pos),0,L.length-1);el.setAttribute('aria-valuetext',L[i].t);if(L[i].v!==get())set(L[i].v)};
 const run=to=>{cancelAnimationFrame(raf);let ps=pos,k=0;const f=()=>{pos+=(to-pos)*.24;if(Math.abs(to-pos)<.004||++k>90){pos=to;paint();commit();return}paint();raf=requestAnimationFrame(f)};f()};
 const lim=p=>cl(p,0,list().length-1);
 el.addEventListener('pointerdown',e=>{cancelAnimationFrame(raf);el.setPointerCapture(e.pointerId);drag={y:e.clientY,y0:e.clientY,p:pos,t:performance.now()};v=0});
 el.addEventListener('pointermove',e=>{if(!drag)return;const t=performance.now(),dy=e.clientY-drag.y;pos=cl(pos-dy/H,-.4,list().length-.6);v=.7*v+.3*(-dy/H/Math.max(1,t-drag.t));drag.y=e.clientY;drag.t=t;paint()});
 const up=e=>{if(!drag)return;const mv=Math.abs(e.clientY-drag.y0),st=performance.now()-drag.t>90;drag=null;if(mv<5){const r=el.getBoundingClientRect(),o=(e.clientY-r.top-r.height/2)/(R*Math.sin(DEG*Math.PI/180)*1);return run(lim(Math.round(pos)+Math.round(cl(o,-2,2))))}run(lim(Math.round(pos+(st?0:v*230))))};
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',()=>{if(drag){drag=null;run(lim(Math.round(pos)))}});
 el.addEventListener('wheel',e=>{e.preventDefault();run(lim(Math.round(pos)+Math.sign(e.deltaY)))},{passive:false});
 el.addEventListener('keydown',e=>{const d={ArrowUp:-1,ArrowDown:1,PageUp:-10,PageDown:10}[e.key];if(d){e.preventDefault();e.stopPropagation();run(lim(Math.round(pos)+d))}});
 const o={sync(){if(drag)return;const L=list(),i=Math.max(0,L.findIndex(x=>x.v===get()));cancelAnimationFrame(raf);pos=i;lp=i;el.setAttribute('aria-valuetext',L[i].t);paint()}};o.sync();return o}

/* ===== 12. METRONOM ===== */
const M=S.m,met={on:0,i:0,next:0,q:[],live:[]};
const ctr=(n,d)=>{if(n<5||(d<8&&n!==5&&n!==7&&n!==9))return[];const o=[];(function g(r,a){if(!r)o.push(a);if(r>=2)g(r-2,[...a,2]);if(r>=3)g(r-3,[...a,3])})(n,[]);return o.sort((a,b)=>a.filter(v=>v===3).length-b.filter(v=>v===3).length||(b.indexOf(3)-a.indexOf(3))).slice(0,14)};
const GR={5:'2+3',7:'2+2+3',9:'2+2+2+3',10:'3+2+2+3',6:'3+3',8:'2+2+2+2',12:'3+3+3+3'};
const groups=()=>{const c=ctr(M.n,M.d);if(!c.length)return[M.n];const s=c.map(a=>a.join('+'));return(s.includes(M.grp)?M.grp:s.includes(GR[M.n])?GR[M.n]:s[0]).split('+').map(Number)};
const starts=()=>{let s=0;return groups().map(g=>{const a=s;s+=g;return a})};
function accR(){const s=starts();M.acc=Array.from({length:M.n},(_,i)=>i===0||s.includes(i)?2:1)}
const bat=()=>M.kit==='bateri';
const PRE=()=>bat()?RB:RH;
function autoGrid(){M.st=1;M.pre='';const s=starts(),n=M.n;if(bat()){M.st=M.d<=4?2:1;const L=n*M.st,z=()=>Array(L).fill(0),K=z(),Sn=z();s.length>1?s.forEach((a,i)=>(i%2?Sn:K)[a*M.st]=1):Array.from({length:n},(_,i)=>(i%2?Sn:K)[i*M.st]=1);M.grid={K,S:Sn,H:Array(L).fill(1)}}
 else{const z=()=>Array(n).fill(0);M.grid={D:z(),T:z(),K:z()};for(let i=0;i<n;i++)s.includes(i)?M.grid.D[i]=1:M.grid.T[i]=1}}
function usePre(p,bpm){const[a,n,d,st,b,pt]=p;M.pre=a;M.n=n;M.d=d;M.st=st;if(bpm)M.bpm=b;const L=n*st;M.grid={};if(typeof pt==='string')for(const k of'DTK')M.grid[k]=[...pt].map(c=>c===k?1:0);else for(const k in pt)M.grid[k]=[...pt[k]].map(c=>c==='x'?1:0);
 for(const k in M.grid){const g=M.grid[k];while(g.length<L)g.push(0);g.length=L}accR()}
function meter(){accR();const p=PRE().find(p=>p[1]===M.n&&p[2]===M.d);p?usePre(p):autoGrid()}
if(!M.grid||!M.acc)meter();
const stN=()=>M.kind==='d'?M.st:M.sub;
/* bir adımı planla */
function plan(i,t){const s=stN(),b=i/s|0,first=i%s===0,a=M.acc[b]??1,live=o=>{met.live.push({o,t})};
 if(M.kind==='d'){const L=KIT[M.kit];for(const k in L){const v=M.grid[k]&&M.grid[k][i];if(v)live(drum(L[k][0],t,(first&&a===2?1:.74)*(first&&a===0?.25:1),M.dp,mBus()))}}
 else{if(first?a===0:M.acc[b]===0)return;const v=first?(a===2?1:.62):.32;
  if(M.kind==='b')live(drum(M.bip,t,v,M.bp+(first?a===2?5:0:-3),mBus()));
  else{const x=byId[M.inst],sp=60/M.bpm/s;if(x.t==='perc')live(drum(KIT[x.id][bat2(x)?(first&&a===2?'K':'S'):first?(a===2?'D':'T'):'K'][0],t,v,0,mBus()));else live(note(timOf(x),M.note,{when:t,vol:v,dur:Math.min(sp*.8,PL[x.tim]||x.id==='piyano'?1.2:.28)}))}}}
const bat2=x=>x.id==='bateri';
let mb;const mBus=()=>{if(!mb){mb=ac.createGain();mb.connect(out)}mb.gain.value=M.vol/100*1.1;return mb};
/* zamanlayıcı ayrı işçide çalışır: sekme arkadayken de tempo kaymaz */
let wk;try{wk=new Worker(URL.createObjectURL(new Blob(['let t;onmessage=e=>{clearInterval(t);if(e.data)t=setInterval(()=>postMessage(0),e.data)}'],{type:'text/javascript'})));wk.onmessage=()=>tick()}catch(e){wk=null}
let iv;function tick(){if(!met.on)return;const ah=document.hidden?1.6:.13,now=ac.currentTime;if(met.next<now-.2)met.next=now+.05;
 while(met.next<now+ah){const tot=M.n*stN();met.i%=tot;plan(met.i,met.next);met.q.push([met.next,met.i]);met.next+=60/M.bpm/stN();met.i=(met.i+1)%tot}
 if(met.live.length>60)met.live=met.live.filter(l=>l.t>now-.1)}
function start(){AC();met.on=1;met.i=0;met.q=[];met.next=ac.currentTime+.09;tick();if(wk)wk.postMessage(25);else iv=setInterval(tick,25);wake();requestAnimationFrame(beat);goUI()}
function stop(){met.on=0;if(wk)wk.postMessage(0);clearInterval(iv);const n=ac.currentTime;met.live.forEach(l=>{if(l.t>n)l.o.kill?l.o.kill():l.o.stop()});met.live=[];met.q=[];mark(-1);goUI()}
function restart(){if(met.on){const n=ac.currentTime;met.live.forEach(l=>{if(l.t>n)l.o.kill?l.o.kill():l.o.stop()});met.live=[];met.i=0;met.q=[];met.next=n+.1}}
function goUI(){$('go').textContent=met.on?'Durdur':'Başlat';$('go').classList.toggle('on',!!met.on);miniUI();app()}
window.enstrumanDurdur=()=>{if(met.on)stop()};
const miniUI=()=>{$('mini').textContent=`${met.on?'■':'▶'} ${M.n}/${M.d} · ${M.bpm}`};
let pb=-1,pi=-1,cols=[];
function beat(){if(!met.on)return;const t=ac.currentTime-(ac.outputLatency||0)*0;let c=null;while(met.q.length&&met.q[0][0]<=t)c=met.q.shift();if(c)mark(c[1]);requestAnimationFrame(beat)}
function mark(i){const b=i<0?-1:i/stN()|0;if(b!==pb||i<0){const e=$('beats').children;e[pb]&&e[pb].classList.remove('on');e[b]&&e[b].classList.add('on');pb=b;if(met.on&&S.tab!=='met')$('mini').style.borderColor=b===0?'#ffd257':b%2?'#2a636a':'#62e3d0'}
 if(M.kind==='d'){(cols[pi]||[]).forEach(e=>e.classList.remove('p'));(cols[i]||[]).forEach(e=>e.classList.add('p'));pi=i}if(i<0)$('mini').style.borderColor=''}
$('go').onclick=$('mini').onclick=()=>met.on?stop():start();
let taps=[];$('tap').onclick=()=>{const n=performance.now();if(taps.length&&n-taps[taps.length-1]>2200)taps=[];taps.push(n);if(taps.length>6)taps.shift();if(taps.length>1)setB(Math.round(60000*(taps.length-1)/(n-taps[0])))};
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>({v:a+i,t:''+(a+i)}));
function setB(b){M.bpm=cl(b,20,300);$('bR').value=M.bpm;wB.sync();miniUI();save()}
const newMeter=()=>{meter();restart();metUI();save()};
const wN=Wheel($('wN'),range(1,16),()=>M.n,v=>{M.n=v;newMeter()},'Ölçünün üst sayısı'),wD=Wheel($('wD'),[1,2,4,8,16,32].map(v=>({v,t:''+v})),()=>M.d,v=>{M.d=v;newMeter()},'Ölçünün alt sayısı'),wB=Wheel($('wB'),range(20,300),()=>M.bpm,v=>{M.bpm=v;$('bR').value=v;miniUI();save()},'Hız');
$('bm').onclick=()=>setB(M.bpm-1);$('bp').onclick=()=>setB(M.bpm+1);$('bR').oninput=e=>setB(+e.target.value);
$('mv').oninput=e=>{M.vol=+e.target.value;$('vO').textContent='%'+M.vol;if(mb)mb.gain.value=M.vol/100*1.1;save()};
const BN={1:'birlik',2:'ikilik',4:'dörtlük',8:'sekizlik',16:'onaltılık',32:'otuzikilik'};
let wNt,wOc;
function metUI(){wN.sync();wD.sync();wB.sync();$('bR').value=M.bpm;$('mv').value=M.vol;$('vO').textContent='%'+M.vol;$('unit').textContent=`${M.n}/${M.d}: her ölçüde ${M.n} tane ${BN[M.d]} vuruş. Hız, dakikadaki ${BN[M.d]} sayısıdır.`;
 $('beats').innerHTML=M.acc.map((a,i)=>`<button data-i="${i}" data-a="${a}" aria-label="${i+1}. vuruş">${i+1}</button>`).join('');pb=-1;
 const c=ctr(M.n,M.d),g=groups().join('+');$('grpW').hidden=!c.length;$('grp').innerHTML=c.map(a=>`<button data-g="${a.join('+')}" aria-pressed="${a.join('+')===g}">${a.join('+')}</button>`).join('');
 document.querySelectorAll('#kind button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===M.kind));srcUI();patUI();goUI()}
const pitchF=(id,v)=>`<label class="fld">Kalınlık ve incelik<output>${v>0?'+':''}${v}</output><input type="range" id="${id}" min="-12" max="12" value="${v}"></label>`;
const subH=()=>`<div class="row"><span class="note">Vuruş arası</span><div class="seg">${[1,2,3,4].map(v=>`<button data-sub="${v}" aria-pressed="${M.sub===v}">${v===1?'Yok':v}</button>`).join('')}</div></div>`;
function srcUI(){const s=$('src');
 if(M.kind==='d')s.innerHTML=`<label class="fld">Vurmalı çalgı<select id="kS">${Object.keys(KIT).map(k=>`<option value="${k}" ${k===M.kit?'selected':''}>${byId[k].n}</option>`).join('')}</select></label>`+pitchF('dp',M.dp);
 else if(M.kind==='b')s.innerHTML=`<div class="chips">${BIP.map(b=>`<button data-b="${b[0]}" aria-pressed="${M.bip===b[0]}">${b[1]}</button>`).join('')}</div>`+pitchF('bpt',M.bp)+subH();
 else{const x=byId[M.inst];s.innerHTML=`<button data-pick style="display:flex;align-items:center;gap:10px;text-align:left">${ic(x.i)}<span>${x.n}</span></button>${x.t==='perc'?'':`<div class="row"><div class="wheel sm" id="wNt"></div><div class="wheel sm" id="wOc"></div><p class="note" style="flex:1">Metronom bu notayı çalar. Soldan notayı, sağdan oktavı seçin. Oktav küçüldükçe ses kalınlaşır.</p></div>`}`+subH();
  if(x.t!=='perc'){const sm=()=>{note(timOf(x),M.note,{dur:.6});save()};wNt=Wheel($('wNt'),Array.from({length:12},(_,i)=>({v:i,t:nn(i)})),()=>mod(M.note,12),v=>{M.note=M.note-mod(M.note,12)+v;sm()},'Nota');wOc=Wheel($('wOc'),range(1,7),()=>no(M.note),v=>{M.note=(v+1)*12+mod(M.note,12);sm()},'Oktav')}}}
function patUI(){const on=M.kind==='d';$('patC').hidden=!on;cols=[];pi=-1;if(!on)return;
 const L=PRE(),fit=p=>p[1]===M.n&&p[2]===M.d;$('pres').innerHTML=[...L.filter(fit),...L.filter(p=>!fit(p))].map(p=>`<button data-p="${p[0]}" aria-pressed="${p[0]===M.pre&&fit(p)}">${p[0]} <small>${/\d\/\d/.test(p[0])?'':p[1]+'/'+p[2]}</small></button>`).join('');
 const n=M.n*M.st,K=KIT[M.kit],s=starts();$('pg').style.gridTemplateColumns=`auto repeat(${n},minmax(30px,1fr))`;
 $('pg').innerHTML=Object.keys(K).map(k=>`<button class="nm" data-v="${k}">${K[k][1]}</button>`+Array.from({length:n},(_,i)=>`<button data-k="${k}" data-i="${i}" class="${M.grid[k]&&M.grid[k][i]?'x':''} ${i%M.st===0&&(M.st>1||s.includes(i))?'b0':''}" aria-label="${K[k][1]} ${i+1}"></button>`).join('')).join('');
 cols=Array.from({length:n},()=>[]);$('pg').querySelectorAll('[data-i]').forEach(e=>cols[+e.dataset.i].push(e))}
$('beats').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;M.acc[i]=mod(M.acc[i]-1,3);b.dataset.a=M.acc[i];save()};
$('grp').onclick=e=>{const b=e.target.closest('button');if(!b)return;M.grp=b.dataset.g;accR();if(M.kind==='d')autoGrid();const l=$('grp').scrollLeft;restart();metUI();$('grp').scrollLeft=l;save()};
$('kind').onclick=e=>{const b=e.target.closest('button');if(!b)return;M.kind=b.dataset.k;restart();metUI();save()};
$('src').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.b){M.bip=d.b;AC();drum(d.b,0,.9,M.bp);srcUI()}else if(d.sub){M.sub=+d.sub;restart();srcUI()}else if('pick'in d)openL('m');save()};
$('src').oninput=e=>{const t=e.target;if(t.id==='kS'){const was=bat();M.kit=t.value;if(was!==bat())meter();restart();metUI()}else if(t.id==='dp'||t.id==='bpt'){const v=+t.value;t.id==='dp'?M.dp=v:M.bp=v;t.previousElementSibling.textContent=(v>0?'+':'')+v}save()};
$('src').onchange=e=>{if(met.on)return;AC();if(e.target.id==='dp')drum(KIT[M.kit][bat()?'S':'D'][0],0,.9,M.dp);if(e.target.id==='bpt')drum(M.bip,0,.9,M.bp)};
$('pres').onclick=e=>{const b=e.target.closest('button');if(!b)return;usePre(PRE().find(p=>p[0]===b.dataset.p),1);restart();metUI();$('pres').scrollLeft=0;save()};
$('pg').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;AC();if(d.v){drum(KIT[M.kit][d.v][0],0,1,M.dp);return}const g=M.grid[d.k]||(M.grid[d.k]=Array(M.n*M.st).fill(0));g[d.i]=g[d.i]?0:1;b.classList.toggle('x',!!g[d.i]);if(g[d.i]&&!met.on)drum(KIT[M.kit][d.k][0],0,1,M.dp);save()};

/* ===== 13. ARAYÜZ ===== */
let lm='i';
function openL(m){lm=m;$('ara').value='';listUI();$('dL').showModal();$('ara').blur()}
function listUI(){const q=$('ara').value.toLocaleLowerCase('tr').trim(),it=x=>`<div class="it"><button data-id="${x.id}" aria-pressed="${x.id===(lm==='m'?M.inst:S.inst)}">${ic(x.i)}${x.n}</button><button class="st" data-f="${x.id}" aria-pressed="${S.fav.includes(x.id)}" aria-label="${x.n}: benim enstrümanım">★</button></div>`;
 const ok=I.filter(x=>!q||x.n.toLocaleLowerCase('tr').includes(q)||G[x.g].toLocaleLowerCase('tr').includes(q));let h='';const f=ok.filter(x=>S.fav.includes(x.id));if(f.length&&!q)h+=`<h2>Benim enstrümanlarım</h2><div class="lst">${f.map(it).join('')}</div>`;
 for(const g in G){const l=ok.filter(x=>x.g===g);if(l.length)h+=`<h2>${G[g]}</h2><div class="lst">${l.map(it).join('')}</div>`}
 $('lst').innerHTML=h||'<p class="note">Bu adla enstrüman yok. Başka bir ad yazın.</p>'}
$('ara').oninput=listUI;
$('lst').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.f){const i=S.fav.indexOf(b.dataset.f);i<0?S.fav.push(b.dataset.f):S.fav.splice(i,1);const s=$('lst').scrollTop;listUI();$('lst').scrollTop=s;save();return}
 if(lm==='m'){M.inst=b.dataset.id;const x=byId[M.inst];if(x.t!=='perc'){const c=strung(x)?courses(x).flat():x.r;const lo=Math.min(...c)+wrOf(x),hi=Math.max(...c)+wrOf(x)+(strung(x)?12:0);while(M.note<lo)M.note+=12;while(M.note>hi)M.note-=12}restart();metUI()}else{S.inst=b.dataset.id;cR=-1;page=0;instUI()}$('dL').close();save()};
function instUI(){const x=inst();$('pick').innerHTML=`${ic(x.i)}<span><b>${x.n}</b><small>Enstrüman değiştir</small></span>`;
 $('tun').innerHTML=x.ak.map((a,i)=>`<option value="${i}" ${i===tunI(x)?'selected':''}>${a[0]}</option>`).join('');
 targets();viewUI();mount();show()}
function viewUI(){const st=strung(inst());$('viewS').hidden=!st;$('autoB').hidden=!st;document.querySelectorAll('#viewS button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.view));const tl=st&&S.view==='tel';$('t-akort').classList.toggle('tel',tl);$('rB').hidden=!tl;T.st=null;kick(T);strUI()}
$('viewS').onclick=e=>{const b=e.target.closest('button');if(b){S.view=b.dataset.v;viewUI();show();save()}};
$('tun').onchange=e=>{S.tun[S.inst]=+e.target.value;targets();mount();show();save()};
$('micB').onclick=()=>mic?micOff():micOn();
$('autoB').onclick=e=>{const b=e.currentTarget,on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);b.textContent=on?'Teli kendi bulsun':'Teli ben seçerim';lock=on?-1:Math.max(cur,0);read=null;show()};
$('strs').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(!strung(inst())){const was=lock===i;ring(i);lock=was?-1:i;if(was)cur=-1;show()}else ring(i)};
$('edit').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=inst(),sel=lock>=0?lock:cur,k=ek(x),au=lock<0,v=+b.dataset.e;if(!v)delete S.edit[k];else{const o=S.edit[k]=S.edit[k]||{};o[sel]=(o[sel]|0)+v;if(!o[sel])delete o[sel];if(!Object.keys(o).length)delete S.edit[k]}
 targets();cur=sel;if(!au)lock=sel;mount();T.st=null;if(v)ring(sel);show();save()};
$('pick').onclick=()=>openL('i');
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>b.closest('dialog').close());document.querySelectorAll('dialog').forEach(d=>d.onclick=e=>{if(e.target===d)d.close()});
$('setB').onclick=()=>{setUI();$('dS').showModal()};
function setUI(){const x=inst(),sh=S.shift[x.id]|0,yn=(k,t,a,b)=>`<div class="fld">${t}<div class="seg"><button data-y="${k}" data-v="0" aria-pressed="${!S[k]}">${a}</button><button data-y="${k}" data-v="1" aria-pressed="${!!S[k]}">${b}</button></div></div>`;
 $('sets').innerHTML=`<label class="fld">Ses düzeyi<output>%${S.vol}</output><input type="range" data-r="vol" min="0" max="100" value="${S.vol}"></label>
 <label class="fld">La (A4) frekansı<output>${S.a4} Hz</output><input type="range" data-r="a4" min="415" max="466" value="${S.a4}"></label>
 <label class="fld">Akort hassasiyeti: kaç sent içinde yeşil olsun<output>±${S.tol}</output><input type="range" data-r="tol" min="1" max="15" value="${S.tol}"></label>
 <label class="fld">${x.n}: hepsini kalınlaştır ya da incelt (yarım ses)<output>${sh>0?'+':''}${sh}</output><input type="range" data-r="sh" min="-12" max="12" value="${sh}"></label>
 ${yn('en','Nota adları','Do Re Mi','C D E')}${yn('real','Ekrandaki nota','Enstrümanın notası','Duyulan ses')}
 <p class="note">Bağlama, ud, ney ve klarnette yazılan nota ile duyulan ses farklı olabilir. Kısa sap bağlamada La teli burada ${nf(62)} duyulacak şekilde ayarlıdır. Sazınızın boyuna göre üstteki kaydırıcıyla değiştirin.</p>
 <p class="note">Yerel çalgılarda akort yöreye ve ustaya göre değişir. Akort ekranında bir teli seçip − ve + ile kendi düzeninizi kurabilirsiniz; program bunu hatırlar.</p>
 <p class="note">iPhone ve iPad'de ses gelmezse sessiz modu kapatın.</p><div><claude-share></claude-share></div>`}
$('sets').oninput=e=>{const k=e.target.dataset.r,v=+e.target.value,o=e.target.previousElementSibling;if(!k)return;if(k==='sh'){S.shift[S.inst]=v;o.textContent=(v>0?'+':'')+v}else{S[k]=v;o.textContent=k==='vol'?'%'+v:k==='a4'?v+' Hz':'±'+v}if(k==='vol'&&out)out.gain.value=v/100;if(k==='sh'){targets();mount()}show();save()};
$('sets').onclick=e=>{const b=e.target.closest('[data-y]');if(!b)return;S[b.dataset.y]=+b.dataset.v;setUI();T.st=P.st=null;calUI();metUI();$('strs')._h='';show();kick(P);save()};
function tab(t){S.tab=t;for(const k of['akort','cal','met'])$('t-'+k).hidden=k!==t;document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));$('mini').hidden=t==='met';if(St)St.off();if(t==='cal')calUI();T.st=P.st=null;kick(T);kick(P);if(t==='met')metUI();$('mini').style.borderColor='';save()}
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b)tab(b.dataset.t)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){wake();if(ac&&ac.state!=='running'&&(met.on||mic))ac.resume();T.st=P.st=null;kick(T);kick(P)}else if(met.on)tick();if(document.hidden&&St)St.off()});
/* klavye: 1–9 tel, A W S E D… tuşlar, boşluk metronom */
const KM='awsedftgyhujkolp';
addEventListener('keydown',e=>{if(e.target.matches('input,select')||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;
 if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();if(!e.repeat)met.on?stop():start();return}if(e.repeat)return;
 const d=+e.key-1;if(e.key>='1'&&e.key<='9'){if(S.tab==='akort'){if(tg[d])ring(d)}else if(S.tab==='cal'&&St.key){AC();St.key(d)}return}
 const k=KM.indexOf(e.key.toLowerCase());if(k>=0&&S.tab==='cal'&&St.kd){AC();St.kd(k)}});
addEventListener('keyup',e=>{const k=KM.indexOf(e.key.toLowerCase());if(k>=0&&St&&St.ku)St.ku(k)});
document.addEventListener('contextmenu',e=>{if(e.target.tagName==='CANVAS')e.preventDefault()});
micUI();instUI();metUI();tab(S.tab);
if(document.fonts)document.fonts.ready.then(()=>{T.st=P.st=null;kick(T);kick(P)});
