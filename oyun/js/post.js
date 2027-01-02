// Görüntü hattı: HDR çizim → su (yansıma/kırılma) → köşe karartması + pus + güneş huzmesi
// → zamansal büyütme (düşük çözünürlük + önceki kareler) → parlama → ton + netleştirme.
import * as T from 'three'; import { G, lights } from './world.js'; import { GEC } from '../motor/gecirgen.js'; import * as By from '../motor/buyutme.js'; export const YONTEM=By.YONTEM; import { RENKG } from '../motor/renk.js';
export const UPS={ native:['Tam çözünürlük',1], q:['Kalite',.77], b:['Dengeli',.67], p:['Performans',.55], u:['Ultra performans',.42] };
export const BUHAR=Array.from({length:6},()=>({p:new T.Vector4(0,0,0,0),c:new T.Vector4(0,0,0,0)}));
export const oranBul=()=>post.yon==='boz'?UPS[post.up][1]:By.ORAN[post.up];
export const post={ up:'b', yon:'fsr3', sharp:.55, on:true, ao:9, ssr:1, bloom:1, rays:1, temas:0, islak:0, sis:0, film:0, bulanik:0, parla:1, gi:0, buhar:0, mercek:0, derinlik:0, odak:0, odakG:0 };
let R,A,B,C,H=[],hi=0,W,Ht,w,h,frame=0,fresh=true; const BL=[]; const tri=new T.BufferGeometry(); tri.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3)); const sc=new T.Scene(),cam=new T.Camera(),quad=new T.Mesh(tri);quad.frustumCulled=false;sc.add(quad);
const VS='varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}'; const M=(fs,un)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'precision highp float;varying vec2 u;\n'+fs,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false}); const U=v=>({value:v});
const S={}; const HALT=[[.5,.333],[.25,.667],[.75,.111],[.125,.444],[.625,.778],[.375,.222],[.875,.556],[.0625,.889]];
export const water={ uCol:U(null), uRes:U(new T.Vector2()), uIV:U(new T.Matrix4()), uP:U(new T.Matrix4()), uV:U(new T.Matrix4()), uNF:U(new T.Vector2()), uSSR:U(1) };
const LIN='float lin(float d,vec2 nf){float z=d*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}\n';
export function init(r){ R=r;
  S.copy=M(LIN+'uniform sampler2D tC,tD;uniform vec2 nf;void main(){gl_FragColor=vec4(min(texture2D(tC,u).rgb,vec3(40.)),lin(texture2D(tD,u).x,nf));}',{tC:U(null),tD:U(null),nf:U(new T.Vector2())});
  S.comp=M(LIN+`uniform sampler2D tC,tD,tG;uniform vec2 nf,res;uniform mat4 iP,iV,mP,mV,gM;uniform vec3 cp,sun,sunC,hz,sky;uniform vec2 sunS;uniform float fr,sunOn,mist,time,gun,wet,rain,gOn,gy,yog;uniform float ken;uniform float uf;uniform vec4 lam[8];uniform vec3 lamC;uniform vec4 bp[6],bc[6];uniform float gi;
   float ign(vec2 p){return fract(52.9829189*fract(dot(p+fr*5.588238,vec2(.06711056,.00583715))));}
   float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
   vec3 vp(vec2 q){float d=texture2D(tD,q).x;vec4 p=iP*vec4(q*2.-1.,d*2.-1.,1.);return p.xyz/p.w;}
   float unp(vec4 v){return dot(v,vec4(1.,1./256.,1./65536.,1./16777216.)*vec4(255./256.,255./256.,255./256.,1.));}
   float gol(vec3 w){vec4 q=gM*vec4(w,1.);vec3 s=q.xyz/q.w;if(gOn<.5||s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z>1.)return 1.;return step(s.z-.002,unp(texture2D(tG,s.xy)));}
   vec2 halka(vec2 p){vec2 o=vec2(0.);for(int k=0;k<2;k++){float s=k==0?2.6:4.1;vec2 q=p*s+float(k)*3.7,c=floor(q);float r=h21(c+float(k)*9.);float t=fract(time*(.9+r*.6)+r);vec2 e=fract(q)-.5-(vec2(h21(c+3.),h21(c+7.))-.5)*.5;float l=length(e);float w=sin((l-t*.45)*46.)*smoothstep(.07,0.,abs(l-t*.45))*(1.-t);o+=e/max(l,.01)*w;}return o;}
   void main(){vec4 c=texture2D(tC,u);float d=texture2D(tD,u).x;vec3 col=min(c.rgb,vec3(60.));float n=ign(gl_FragCoord.xy);bool gok=d>=.99999;
    vec4 q=iP*vec4(u*2.-1.,d*2.-1.,1.);vec3 P=q.xyz/q.w;float dist=length(P);vec3 wd=normalize((iV*vec4(P,0.)).xyz);
    vec3 N=vec3(0.,1.,0.);if(!gok&&dist<160.){vec2 px=1./res;vec3 r=vp(u+vec2(px.x,0.))-P,l=P-vp(u-vec2(px.x,0.)),t=vp(u+vec2(0.,px.y))-P,b=P-vp(u-vec2(0.,px.y));N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));}
    #if AO>0
    if(!gok&&dist<90.){vec3 gr=vec3(0.);float rad=clamp(dist*.09,.55,2.2),o=0.,sr=rad/dist*.9;float a0=n*6.283;
     for(int i=0;i<AO;i++){float k=(float(i)+n)/float(AO);float a=a0+float(i)*2.4;vec2 of=vec2(cos(a),sin(a)*res.x/res.y)*sr*(k*k*.85+.04);vec3 v=vp(u+of)-P;float L=dot(v,v);
      #if GI>0
      {float w=max(0.,dot(v,N))/(sqrt(L)+.03)*smoothstep(rad*rad*2.2,0.,L);gr+=min(texture2D(tC,u+of).rgb,vec3(3.))*w;}
      #endif
      o+=max(0.,dot(v,N)-.012*dist*.12-.02)/(L+.08)*smoothstep(rad*rad*1.6,0.,L);}
     float f=ORT>0?clamp(1.-o*rad*.42*9./float(AO),0.,1.):1.;f=mix(f,1.,smoothstep(50.,90.,dist));col*=mix(vec3(f),vec3(1.),clamp(dot(col,vec3(.12)),0.,.45)*vec3(1.)+vec3(.04,.02,0.)*(1.-f));
     #if GI>0
     {vec3 al=col/(dot(col,vec3(.33))+.12);col+=gr/float(AO)*al*gi*.55*smoothstep(90.,55.,dist);}
     #endif
    }
    #endif
    #if TEMAS>0
    if(!gok&&dist<45.&&gun>.05){vec3 sv=normalize((mV*vec4(sun,0.)).xyz);if(dot(N,sv)>.02){float len=min(.12+dist*.035,.75),h=0.;vec3 o=P+N*(.012+dist*.0016);for(int i=0;i<TEMAS;i++){vec3 s=o+sv*len*(float(i)+n)/float(TEMAS);vec4 e=mP*vec4(s,1.);vec2 g=e.xy/e.w*.5+.5;float z=lin(texture2D(tD,g).x,nf),df=-s.z-z;if(df>.008+dist*.0008&&df<.22+dist*.01){h=1.-float(i)/float(TEMAS)*.6;break;}}col*=1.-h*.52*gun*smoothstep(45.,25.,dist);}}
    #endif
    #if ISLAK>0
    if(!gok&&wet>.02&&dist<150.&&c.a>.5){vec3 wn=(iV*vec4(N,0.)).xyz,w=cp+wd*dist;float up=smoothstep(.7,.97,wn.y),far=smoothstep(150.,60.,dist);float pn=ns(w.xz*.28)*.62+ns(w.xz*1.1+5.)*.28+ns(w.xz*3.3)*.1;float gl=smoothstep(.97,.996,wn.y)*smoothstep(.84-wet*.2,.9-wet*.2,pn);
     float lum=dot(col,vec3(.33));col*=mix(vec3(1.),vec3(.58,.57,.56),wet*(.3+.7*up)*smoothstep(3.,1.2,lum)*far);col*=1.-gl*.35;
     vec3 rn=vec3((ns(w.xz*7.+time*.6)-.5)*.03,1.,(ns(w.xz*7.-time*.5+9.)-.5)*.03);if(rain>.02&&dist<30.)rn.xz+=halka(w.xz)*.16*rain*smoothstep(30.,12.,dist);rn=normalize(mix(normalize(wn+vec3(ns(w.xz*23.)-.5,0.,ns(w.zx*23.+4.)-.5)*.35),normalize(rn),gl));
     vec3 Rr=reflect(wd,rn);Rr.y=abs(Rr.y)+.01;Rr=normalize(Rr);float F=.02+.98*pow(1.-max(dot(-wd,rn),0.),5.);float k=(gl*1.+(1.-gl)*up*wet*.4)*F*far;
     if(k>.004){vec3 rc=mix(hz,sky,pow(smoothstep(-.02,.75,Rr.y),.65));vec3 rv=normalize((mV*vec4(Rr,0.)).xyz),o=P+N*(.02+dist*.004);float st=.18+dist*.028,t=st*(.3+n);for(int i=0;i<ISLAK;i++){vec3 s=o+rv*t;if(s.z>-.2)break;vec4 e=mP*vec4(s,1.);vec2 g=e.xy/e.w*.5+.5;if(g.x<0.||g.x>1.||g.y<0.||g.y>1.)break;float zd=texture2D(tD,g).x,z=lin(zd,nf),df=-s.z-z;if(df>0.&&df<st*2.+.4&&zd<.99999){float ed=smoothstep(0.,.1,g.x)*smoothstep(1.,.9,g.x)*smoothstep(1.,.86,g.y);rc=mix(rc,min(texture2D(tC,g).rgb,vec3(12.)),ed);break;}st*=1.0+7./float(ISLAK*4);t+=st;}
      vec3 hv=normalize(sun-wd);rc+=sunC*pow(max(dot(rn,hv),0.),mix(90.,700.,gl))*mix(.6,9.,gl)*gun;col=mix(col,rc,min(k*1.5,.92));}}
    #endif
    float vs=max(dot(wd,sun),0.);float hz1=1.-exp(-dist*.0003);if(!gok){col+=sunC*(pow(vs,6.)*.34+.02)*hz1;}
    #if UFUK>0
    // hava perspektifi: uzakta önce kırmızı solar, yerine gökyüzünün rengi dolar; alçak yer yüksekten sislidir
    if(!gok){float ya=max(cp.y,0.),yb=max(cp.y+wd.y*dist,0.),hv=(exp(-ya*.0055)+exp(-yb*.0055)+2.*exp(-(ya+yb)*.00275))*.25;vec3 tr=exp(-vec3(.62,1.,1.6)*dist*hv*uf*1e-4);vec3 is=mix(hz,sky,.22)*vec3(.94,1.,1.07)+sunC*(pow(vs,5.)*.28+.015);col=col*tr+is*(1.-tr);}
    #endif
    if(mist>.001&&!gok){float y0=cp.y-gy,y1=y0+wd.y*dist;float hA=exp(-max(y0-1.,0.)*.09),hB=exp(-max(y1-1.,0.)*.09);float m=1.-exp(-dist*.011*mist*(hA+hB)*.5);col=mix(col,hz*1.02+sunC*pow(vs,8.)*.35,m*.8);}
    #if SIS>0
    {float mx=min(gok?110.:dist,110.),g2=.55,ph=(1.-g2*g2)/pow(1.+g2*g2-2.*g2*dot(wd,sun),1.5)*.08,acc=0.,pt=0.;for(int i=0;i<SIS;i++){float f=(float(i)+n)/float(SIS);float t=mx*f*f;vec3 w=cp+wd*t;float y=max(w.y-gy,0.);float de=(.0026+.035*mist+yog*.02)*exp(-y*mix(.035,.09,min(mist,1.)))*(.55+.9*ns(w.xz*.07+vec2(time*.12,y*.1)));acc+=de*(t-pt)*gol(w)*exp(-t*.006);pt=t;}col+=sunC*ph*acc*3.4;}
    for(int i=0;i<8;i++){if(lam[i].w<.01)continue;vec3 o=lam[i].xyz-cp;float b=dot(o,wd),mx=gok?300.:dist,h=sqrt(max(dot(o,o)-b*b,.006));float I=(atan((mx-b)/h)-atan(-b/h))/h;col+=lamC*lam[i].w*I*(.0016+.003*mist+.0016*rain+yog*.002)*exp(-length(o)*.02);}
    #endif
    #if BUHARN>0
    for(int j=0;j<6;j++){vec4 b=bp[j];if(b.w<.02||bc[j].a<.004)continue;vec3 o=b.xyz-cp;float t0=dot(o,wd),h2=dot(o,o)-t0*t0,rr=b.w*b.w;if(h2>rr)continue;float th=sqrt(rr-h2),a0=max(t0-th,.05),b0=min(t0+th,dist);if(b0<=a0)continue;float st=(b0-a0)/float(BUHARN),ac=0.,li=0.;for(int i=0;i<BUHARN;i++){vec3 q3=cp+wd*(a0+st*(float(i)+n))-b.xyz;float rd=length(q3)/b.w;vec3 qn=q3/b.w*2.6;float nz=ns(qn.xz+vec2(qn.y*1.3,-time*.5)+float(j)*7.)*.6+ns(qn.xy*2.3+vec2(time*.7,qn.z))*.4;float de=smoothstep(1.,.45,rd+(nz-.5)*.9)*bc[j].a*(.4+nz);ac+=de*st;li+=de*st*exp(-ac*1.3);}float al=1.-exp(-ac*1.6);vec3 lc=bc[j].rgb*(max(max(bc[j].r,bc[j].g),bc[j].b)>1.?vec3(1.):(hz*.8+sunC*(.35+.6*pow(max(dot(wd,sun),0.),4.))));col=mix(col,lc*(.55+.45*clamp(li/(ac+.001),0.,1.)),al);}
    #endif
    #if KENAR>0
    // kenar ışığı: arkası boş olan ince kenar, güneşe doğru bakarken parlar
    if(!gok&&dist<70.&&gun>.02){vec2 s=vec2(res.y/res.x,1.)*clamp(.035/dist*1.9,1.3/res.y,.012);float e=0.;for(int i=0;i<4;i++){vec2 o=i==0?vec2(s.x,0.):i==1?vec2(-s.x,0.):i==2?vec2(0.,s.y):vec2(s.x*.7,s.y*.7);vec3 r=vp(u+o);e+=smoothstep(.7,2.2,(-r.z)-(-P.z)-dist*.03);}e*=.25;float a=max(dot(wd,sun),0.);col+=sunC*e*(.05+a*a*.55)*ken*gun*(.25+min(dot(col,vec3(.33)),1.));}
    #endif
    #if RAYS>0
    if(sunOn>.01){vec2 dv=(sunS-u)/float(RAYS);vec2 s=u+dv*n;float a=0.;for(int i=0;i<RAYS;i++){vec2 e=step(vec2(0.),s)*step(s,vec2(1.));a+=step(.99999,texture2D(tD,s).x)*e.x*e.y*(1.-float(i)/float(RAYS)*.78)*min(dot(texture2D(tC,s).rgb,vec3(.5)),1.);s+=dv;}a/=float(RAYS)*.62;float asp=res.x/res.y;float f=smoothstep(1.15,0.,length((sunS-u)*vec2(asp,1.)));col+=sunC*a*f*f*.26*sunOn*(gok?1.:mix(.10,1.,smoothstep(3.,70.,dist)));}
    #endif
    gl_FragColor=vec4(max(col,vec3(0.)),dist);}`,{tC:U(null),tD:U(null),tG:U(null),gM:U(new T.Matrix4()),gOn:U(0),nf:U(new T.Vector2()),res:U(new T.Vector2()),iP:U(new T.Matrix4()),iV:U(new T.Matrix4()),mP:U(new T.Matrix4()),mV:U(new T.Matrix4()),cp:U(new T.Vector3()),sun:U(G.sun),sunC:G.sunC,hz:G.hzC,sky:G.skyC,sunS:U(new T.Vector2()),fr:U(0),sunOn:U(1),gun:U(1),mist:U(0),yog:U(0),wet:G.islak,rain:G.yagmur,gy:U(0),time:G.time,lam:U(G.lam),lamC:U(new T.Color(1,.6,.28)),bp:U(BUHAR.map(b=>b.p)),bc:U(BUHAR.map(b=>b.c)),gi:U(0),ken:U(0),uf:U(0)}); S.comp.defines={UFUK:0,KENAR:0,AO:9,TEMAS:0,ISLAK:0,SIS:0,GI:0,BUHARN:0,RAYS:14,ORT:1};
  // film merceği: yalnızca çok parlak noktalar yatay çizgiye yayılır
  S.mer=M('uniform sampler2D tC;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-7;i<8;i++){float k=exp(-float(i*i)*.045);vec3 c=texture2D(tC,u+vec2(float(i)*px.x,0.)).rgb;if(th>.5)c*=smoothstep(1.2,4.,max(c.r,max(c.g,c.b)));s+=min(c,vec3(14.))*k;w+=k;}gl_FragColor=vec4(s/w,1.);}',{tC:U(null),px:U(new T.Vector2()),th:U(0)});
  // göz alışması: ekranın ortalama parlaklığı yavaşça izlenir
  S.goz=M('uniform sampler2D tC,tO;uniform float k;void main(){float s=0.;for(int y=0;y<8;y++)for(int x=0;x<8;x++){vec3 c=texture2D(tC,(vec2(x,y)+.5)/8.*vec2(1.,.86)).rgb;s+=log(clamp(dot(c,vec3(.25,.6,.15)),.004,8.)+1e-3);}float a=exp(s/64.);float o=texture2D(tO,vec2(.5)).r;gl_FragColor=vec4(o<=0.?a:mix(o,a,k),0.,0.,1.);}',{tC:U(null),tO:U(null),k:U(1)});
  // zamansal büyütme: seğirtilmiş düşük çözünürlüklü kare + geçmiş kareler
  S.taa=M(`uniform sampler2D tC,tH;uniform vec2 lo,hi,jit;uniform mat4 iPV,pPV;uniform vec3 cp;uniform float rst;uniform mat4 iP,iV;
   vec3 t1(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 t2(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
   vec3 yc(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 rg(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
   vec3 cub(vec2 q){vec2 p=q*hi,c=floor(p-.5)+.5,f=p-c;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),wa=w1+w2;vec2 a=(c-1.)/hi,b=(c+w2/wa)/hi,d=(c+2.)/hi;vec4 s=vec4(texture2D(tH,vec2(b.x,a.y)).rgb,1.)*wa.x*w0.y+vec4(texture2D(tH,vec2(a.x,b.y)).rgb,1.)*w0.x*wa.y+vec4(texture2D(tH,b).rgb,1.)*wa.x*wa.y+vec4(texture2D(tH,vec2(d.x,b.y)).rgb,1.)*w3.x*wa.y+vec4(texture2D(tH,vec2(b.x,d.y)).rgb,1.)*wa.x*w3.y;return max(s.rgb/s.a,vec3(0.));}
   void main(){vec2 p=u*lo+jit;vec2 b=floor(p)+.5;vec3 m1=vec3(0.),m2=vec3(0.),cs=vec3(0.),cw=vec3(0.);float ww=0.,ws=0.,md=1e9,wm=0.;vec3 mn=vec3(9.),mx=vec3(-9.);
    for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y);vec4 s=texture2D(tC,(b+o)/lo);vec3 c=yc(t1(s.rgb));vec2 dl=b+o-p;float w=exp(-2.4*dot(dl,dl));cs+=c*w;ws+=w;float w2=exp(-1.05*dot(dl,dl));cw+=c*w2;ww+=w2;wm=max(wm,w);m1+=c;m2+=c*c;mn=min(mn,c);mx=max(mx,c);if(s.a<md){md=s.a;}}
    vec3 cur=cs/ws,wide=cw/ww;m1/=9.;vec3 sd=sqrt(max(m2/9.-m1*m1,vec3(0.)));vec4 v=iP*vec4(u*2.-1.,1.,1.);vec3 dir=normalize((iV*vec4(v.xyz/v.w,0.)).xyz);vec4 q=pPV*vec4(cp+dir*md,1.);vec2 hu=q.xy/q.w*.5+.5;
    vec3 o=wide;if(rst<.5&&q.w>0.&&hu.x>0.&&hu.y>0.&&hu.x<1.&&hu.y<1.){vec3 hc=yc(t1(cub(hu)));vec3 lo2=max(mn,m1-sd*1.35),hi2=min(mx,m1+sd*1.35);vec3 k=clamp(hc,lo2,hi2);float mv=length((hu-u)*hi);float a=mix(.05,.15,wm);a=mix(a,.3,smoothstep(7.,2.5,md)*.45);a+=min(mv*.004,.12);float rj=clamp(length(hc-k)*3.,0.,1.);a=mix(a,max(a,.22),rj);o=mix(k,mix(cur,wide,max(rj,smoothstep(.0,.3,a-.1))),a);}
    gl_FragColor=vec4(t2(clamp(rg(o),vec3(0.),vec3(.996))),1.);}`,{tC:U(null),tH:U(null),lo:U(new T.Vector2()),hi:U(new T.Vector2()),jit:U(new T.Vector2()),iPV:U(new T.Matrix4()),pPV:U(new T.Matrix4()),cp:U(new T.Vector3()),rst:U(1),iP:U(new T.Matrix4()),iV:U(new T.Matrix4())});
  S.dn=M('uniform sampler2D tC;uniform vec2 px;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 c=texture2D(tC,u+(vec2(x,y)*2.-1.)*px).rgb;if(th>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.85,2.2,l);}float k=th>.5?1./(1.+dot(c,vec3(.33))):1.;s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}',{tC:U(null),px:U(new T.Vector2()),th:U(0)});
  S.up=M('uniform sampler2D tC;uniform vec2 px;void main(){vec3 s=texture2D(tC,u).rgb*4.;s+=(texture2D(tC,u+px).rgb+texture2D(tC,u-px).rgb+texture2D(tC,u+vec2(px.x,-px.y)).rgb+texture2D(tC,u+vec2(-px.x,px.y)).rgb);s+=2.*(texture2D(tC,u+vec2(px.x,0.)).rgb+texture2D(tC,u-vec2(px.x,0.)).rgb+texture2D(tC,u+vec2(0.,px.y)).rgb+texture2D(tC,u-vec2(0.,px.y)).rgb);gl_FragColor=vec4(s/16.*.72,1.);}',{tC:U(null),px:U(new T.Vector2())}); S.up.blending=T.AdditiveBlending;S.up.transparent=true;
  S.fin=M(`uniform sampler2D tC,tB,tE,tZ,tM,tG;uniform vec2 px;uniform float sh,bl,ex,ng,time,mer;uniform mat4 pPV,iP,iV;uniform vec3 cp;uniform vec2 od;uniform vec4 isi[4];uniform float col,asp;
   #if RENK>0
   ${RENKG}
   #endif
   // sıcak hava: ateşin üstünde yükselen ve çölde ufka yakın titreyen hava, arkasındaki görüntüyü kaydırır
   vec2 titre(vec2 q){float z=texture2D(tZ,q).a;if(z<=0.)z=4000.;float k=col*smoothstep(35.,220.,z)*.55;vec2 f=vec2(q.x*asp,q.y);for(int i=0;i<4;i++){if(isi[i].z<=0.)continue;vec2 d=(q-isi[i].xy)*vec2(asp,1.)/isi[i].z;d.y*=.42;d.y-=.35;k+=smoothstep(1.,.15,length(d))*step(isi[i].w-.5,z);}if(k<.003)return vec2(0.);float a=sin(f.x*95.+time*5.1+sin(f.y*48.-time*8.)*1.7),b=sin(f.y*120.-time*11.+sin(f.x*60.)*1.4);return vec2(a*b+b*.5,a*.4)*min(k,1.2)*.0017;}
   vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(b*x,0.,1.);}
   // AgX: Blender'ın varsayılan film renk dönüşümü (T. Sobotka); parlak renkler patlamaz, beyaza yumuşak döner
   vec3 agx(vec3 v){const mat3 m=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104),n=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);v=m*v;v=clamp((log2(max(v,vec3(1e-10)))+12.47393)/16.5,0.,1.);vec3 x=v*v,y=x*x;v=15.5*y*x-40.14*y*v+31.96*y-6.868*x*v+.4298*x+.1191*v-.00232;float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,vec3(0.)),vec3(1.22));l=dot(v,vec3(.2126,.7152,.0722));v=l+(v-l)*1.32;return clamp(n*v,0.,1.);}
   vec3 g(vec2 q){vec3 c=texture2D(tC,q).rgb;return c/(1.+max(c.r,max(c.g,c.b)));}
   void main(){
    #if SICAK>0
    vec2 v0=u+titre(u);
    #else
    vec2 v0=u;
    #endif
    vec3 e=g(v0),b=g(v0+vec2(0.,-px.y)),d=g(v0+vec2(-px.x,0.)),f=g(v0+vec2(px.x,0.)),h=g(v0+vec2(0.,px.y));vec3 mn=min(min(b,d),min(f,h)),mx=max(max(b,d),max(f,h));vec3 hm=min(mn,e)/(4.*max(mx,e)+1e-4),hx=(1.-max(mx,e))/(4.*min(mn,e)-4.);vec3 lb=max(-hm,hx);float l=max(-.1875,min(max(lb.r,max(lb.g,lb.b)),0.))*sh;vec3 c=clamp((e+(b+d+f+h)*l)/(1.+4.*l),vec3(0.),vec3(.996));c=c/(1.-max(c.r,max(c.g,c.b)));
    #if BULANIK>0
    {float z=texture2D(tZ,u).a;vec4 v=iP*vec4(u*2.-1.,1.,1.);vec3 dr=normalize((iV*vec4(v.xyz/v.w,0.)).xyz);vec4 q=pPV*vec4(cp+dr*z,1.);vec2 m=(u-(q.xy/q.w*.5+.5))*.45*smoothstep(4.5,9.,z);float L=length(m/px);m*=min(1.,26./max(L,1.));if(L>1.5){vec3 s=c;float w=1.;for(int i=1;i<BULANIK;i++){vec2 o=u-m*(float(i)/float(BULANIK));if(texture2D(tZ,o).a>4.5){s+=texture2D(tC,o).rgb;w+=1.;}}c=s/w;}}
    #endif
    #if ALAN>0
    // ince mercek: odaktan uzaklaştıkça büyüyen bulanıklık dairesi; öndeki net kenar arkaya taşmaz
    if(od.y>.001){float z0=texture2D(tZ,u).a;if(z0<=0.)z0=4000.;float R=min(1.,od.y*abs(z0-od.x)/max(z0,.3));vec3 s=c;float w=1.;float a0=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)*6.283;for(int i=0;i<ALAN;i++){float fi=float(i)+.5,r=sqrt(fi/float(ALAN)),a=fi*2.39996+a0;vec2 o=vec2(cos(a),sin(a)*px.y/px.x)*r*.0125;float z=texture2D(tZ,u+o).a;if(z<=0.)z=4000.;float C=min(1.,od.y*abs(z-od.x)/max(z,.3));float k=z>z0?min(C,R):C;float m=smoothstep(r-.12,r+.02,k);vec3 q=min(texture2D(tC,u+o).rgb,vec3(9.));m*=1.+dot(q,vec3(.33))*.35;s+=q*m;w+=m;}c=s/w;}
    #endif
    c+=texture2D(tB,u).rgb*bl;
    #if MERCEK>0
    c+=texture2D(tM,u).rgb*vec3(.32,.55,1.)*mer;{vec2 q=1.-u,d=.5-q;for(int i=0;i<3;i++){vec2 s=q+d*(.35+float(i)*.42);float w=smoothstep(.62,.1,length(s-.5));c+=min(max(texture2D(tG,s).rgb-vec3(1.8),vec3(0.)),vec3(4.))*w*mer*.016*(i==0?vec3(.9,.5,.3):i==1?vec3(.3,.8,.6):vec3(.4,.5,1.));}}
    #endif
    c*=ex;
    #if FILM>1
    {float a=max(texture2D(tE,vec2(.5)).r,.004);c*=clamp(pow(.2/a,mix(.46,.16,ng)),.5,1.75);}
    #endif
    #if FILM>0
    c=agx(c*1.62);c=mix(c,c*c*(3.-2.*c),.62);{float L=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(L),c,1.14),0.);}c=mix(c,c*vec3(.84,.95,1.14),ng*.4);
    {float L=dot(c,vec3(.3,.59,.11));vec3 go=vec3(.985,1.,1.03),pa=vec3(1.03,1.005,.965);c*=mix(go,pa,smoothstep(.1,.75,L));}
    vec2 v=u-.5;c*=1.-dot(v,v)*.42;
    #if FILM>2
    {float L=dot(c,vec3(.33));float r=fract(sin(dot(gl_FragCoord.xy+fract(time)*vec2(37.,17.),vec2(12.9898,78.233)))*43758.5)-.5;c+=r*.022*(1.-L)*smoothstep(0.,.12,L);}
    #endif
    #else
    c=aces(c*1.18);float L=dot(c,vec3(.3,.59,.11));c=mix(vec3(L),c,1.06);c=mix(c,c*vec3(.86,.95,1.12),ng*.5);vec2 v=u-.5;c*=1.-dot(v,v)*.5;c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
    #endif
    #if RENK>0
    c=filmRengi(c);
    #endif
    c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`,{tC:U(null),tB:U(null),tE:U(null),tZ:U(null),tM:U(null),tG:U(null),mer:U(0),px:U(new T.Vector2()),sh:U(.5),bl:U(.1),ex:U(1),ng:G.night,time:G.time,pPV:U(new T.Matrix4()),iP:U(new T.Matrix4()),iV:U(new T.Matrix4()),cp:U(new T.Vector3()),od:U(new T.Vector2()),isi:U(ISI),col:U(0),asp:U(1),rGo:U(new T.Vector3()),rOr:U(new T.Vector3(1,1,1)),rIs:U(new T.Vector3(1,1,1)),rDk:U(new T.Vector2(1,1))}); S.fin.defines={RENK:0,SICAK:0,FILM:0,BULANIK:0,MERCEK:0,ALAN:0}; }
/** Görüntü ayarlarındaki düzeyleri çizim hattına işler (gölgelendiriciler yalnızca değişince yeniden derlenir) */
export function ayarla(q){ Object.assign(post,{ao:q.ao,temas:q.temas,islak:q.islak,sis:q.sis,ssr:q.ssr,rays:q.rays,bloom:q.bloom,film:q.film,bulanik:q.bulanik,parla:q.parla,gi:q.gi,buhar:q.buhar,derinlik:q.derinlik,mercek:q.bloom?q.mercek:0,sicak:q.sicak});if(!S.comp)return; const y=(m,d)=>{let f=0;for(const k in d)if(m.defines[k]!==d[k]){m.defines[k]=d[k];f=1}if(f)m.needsUpdate=true}; S.comp.uniforms.ken.value=q.kenar;GEC.value=q.gec;S.comp.uniforms.uf.value=q.ufuk; y(S.comp,{UFUK:q.ufuk>0?1:0,KENAR:q.kenar>0?1:0,ORT:q.ao>0?1:0,GI:q.gi>0?1:0,BUHARN:q.buhar,RAYS:q.rays,AO:q.ao||(q.gi>0?5:0),TEMAS:q.temas,ISLAK:q.islak,SIS:q.sis});y(S.fin,{RENK:q.renk>0?1:0,SICAK:q.sicak>0?1:0,FILM:q.film,BULANIK:q.bulanik,MERCEK:post.mercek>0?1:0,ALAN:q.derinlik||0}); S.comp.uniforms.gi.value=q.gi; }
let E=[],ei=0,eT=0,LM=[];
const rt=(a,b,o={})=>new T.WebGLRenderTarget(a,b,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,...o});
export function size(W0,H0,k=1){ W=Math.max(2,Math.round(W0));Ht=Math.max(2,Math.round(H0));const s=oranBul()*k;w=Math.max(2,Math.round(W*s));h=Math.max(2,Math.round(Ht*s));for(const t of [A,B,C,...H,...BL])t?.dispose();A?.depthTexture?.dispose(); A=rt(w,h,{depthBuffer:true,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});B=rt(w,h,{minFilter:T.NearestFilter,magFilter:T.LinearFilter});C=rt(w,h);{const a=post.yon==='fsr3'?2:W,b=post.yon==='fsr3'?2:Ht;H=[rt(a,b),rt(a,b)]}By.boyut(post.yon,w,h,W,Ht);BL.length=0;let a=W>>1,b=Ht>>1;for(let i=0;i<5;i++){BL.push(rt(Math.max(2,a),Math.max(2,b)));a>>=1;b>>=1}if(!E.length)E=[rt(1,1),rt(1,1)];for(const t of LM)t.dispose();LM=[0,1].map(()=>rt(Math.max(2,W>>2),Math.max(2,Ht>>3)));fresh=true }
export const reset=()=>{fresh=true}; export const dims=()=>({w,h,W,H:Ht});
/** Hacimli buhar topu bırakır: konum, yarıçap, renk (1'den büyükse kendi ışığı var), yoğunluk, ömür */
const PF=[]; export function puf(o){ if(!post.buhar)return;if(PF.length>=6)PF.shift();PF.push({t:0,l:1.6,r:1,by:2,a:.8,vx:0,vy:.4,vz:0,...o,c:o.c||[.8,.8,.82]}) }
export function pufAdim(dt){ for(let i=PF.length-1;i>=0;i--){const p=PF[i];p.t+=dt;if(p.t>=p.l){PF.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt} BUHAR.forEach((b,i)=>{const p=PF[i];if(!p){b.p.w=0;return}const k=p.t/p.l;b.p.set(p.x,p.y,p.z,p.r+p.by*(1-(1-k)*(1-k)));b.c.set(...p.c,p.a*Math.min(1,k*7)*(1-k)*(1-k))}) }
/* sıcaklık yerleri: G.isiL içindeki ateşler ekrana izdüşürülür */ const ISI=[0,1,2,3].map(()=>new T.Vector4()),iv=new T.Vector4(); function isiKur(camera){ const z=S.fin.uniforms,L=G.isiL||[],k=post.sicak||0;let n=0;for(const p of L){if(n>3)break;iv.set(p[0],p[1]+.5,p[2],1).applyMatrix4(PV);if(iv.w<.6||iv.w>45)continue;const x=iv.x/iv.w*.5+.5,y=iv.y/iv.w*.5+.5,r=(p[4]||.55)/iv.w*P0.elements[5]*.5;if(x<-.2||x>1.2||y<-.4||y>1.2)continue;ISI[n++].set(x,y,r,iv.w)}for(;n<4;n++)ISI[n].z=0;z.col.value=(G.colIsi||0)*k;z.asp.value=W/Ht }
const pass=(m,t)=>{quad.material=m;R.setRenderTarget(t);R.render(sc,cam)}; const iP=new T.Matrix4(),PV=new T.Matrix4(),pPV=new T.Matrix4(),P0=new T.Matrix4(),v=new T.Vector4();
export function render(scene,camera,waterRoot){ G.frame.value=frame%16;const f3=post.yon==='fsr3',j=f3?By.segir(frame,w/W):HALT[frame%8].map(q=>q-.5),[jx,jy]=j;frame++; P0.copy(camera.projectionMatrix); PV.multiplyMatrices(P0,camera.matrixWorldInverse); camera.projectionMatrix.elements[8]+=jx*2/w;camera.projectionMatrix.elements[9]+=jy*2/h;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();iP.copy(camera.projectionMatrixInverse); const nf=[camera.near,camera.far]; R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true; const ac=R.autoClear; waterRoot.visible=false;R.setRenderTarget(A);R.autoClear=true;R.info.autoReset=false;R.info.reset();R.render(scene,camera);
  S.copy.uniforms.tC.value=A.texture;S.copy.uniforms.tD.value=A.depthTexture;S.copy.uniforms.nf.value.set(...nf);R.autoClear=false;pass(S.copy,B); water.uCol.value=B.texture;water.uRes.value.set(w,h);water.uP.value.copy(camera.projectionMatrix);water.uV.value.copy(camera.matrixWorldInverse);water.uNF.value.set(...nf);water.uSSR.value=post.ssr; waterRoot.visible=true;const vis=[];for(const c of scene.children)if(c!==waterRoot&&c.visible){vis.push(c);c.visible=false} const bg=scene.background;scene.background=null;R.setRenderTarget(A);/* yerler ilk geçişte hesaplandı */ scene.matrixWorldAutoUpdate=false;R.render(scene,camera);scene.matrixWorldAutoUpdate=true;scene.background=bg;for(const c of vis)c.visible=true;
  const u=S.comp.uniforms;u.tC.value=A.texture;u.tD.value=A.depthTexture;u.nf.value.set(...nf);u.res.value.set(w,h);u.iP.value.copy(iP);u.iV.value.copy(camera.matrixWorld);u.cp.value.copy(camera.position);u.fr.value=frame%16;u.mP.value.copy(camera.projectionMatrix);u.mV.value.copy(camera.matrixWorldInverse);u.gy.value=G.yer||0;u.yog.value=G.sisY||0;{const s=lights.sun,m=s?.shadow?.map;u.gOn.value=m?1:0;if(m){u.tG.value=m.texture;u.gM.value.copy(s.shadow.matrix)}u.gun.value=Math.min(1,(s?.intensity||0)/2.5)} v.set(G.sun.x,G.sun.y,G.sun.z,0).applyMatrix4(PV);u.sunOn.value=v.w>0?Math.min(1,v.w*2.5):0;u.sunS.value.set(v.x/(v.w||1)*.5+.5,v.y/(v.w||1)*.5+.5);u.mist.value=G.mist||0;pass(S.comp,C);
  camera.projectionMatrix.copy(P0);camera.projectionMatrixInverse.copy(P0).invert(); const t=S.taa.uniforms;let o=H[hi^1];t.tC.value=C.texture;t.tH.value=H[hi].texture;t.lo.value.set(w,h);t.hi.value.set(W,Ht);t.jit.value.set(-jx*-1,-jy*-1).multiplyScalar(-1);t.iP.value.copy(camera.projectionMatrixInverse);t.iV.value.copy(camera.matrixWorld);t.cp.value.copy(camera.position);t.pPV.value.copy(pPV);t.rst.value=fresh?1:0;const yeni=fresh;fresh=false;if(f3)o=By.fsr3(pass,C.texture,{jx,jy,cam:camera,pPV,taze:yeni,keskin:post.sharp});else{pass(S.taa,o);hi^=1;} if(post.film>1){const n=performance.now(),z=S.goz.uniforms;z.tC.value=C.texture;z.tO.value=E[ei].texture;z.k.value=yeni?1:1-Math.exp(-Math.min(.2,(n-eT)/1000)*1.6);eT=n;ei^=1;pass(S.goz,E[ei])} {const z=S.fin.uniforms;z.pPV.value.copy(pPV);z.iP.value.copy(camera.projectionMatrixInverse);z.iV.value.copy(camera.matrixWorld);z.cp.value.copy(camera.position);z.tE.value=E[ei].texture;z.tZ.value=C.texture} pPV.copy(PV);
  let src=o; if(post.bloom){ const n=post.bloom>1?5:4;for(let i=0;i<n;i++){S.dn.uniforms.tC.value=src.texture;S.dn.uniforms.px.value.set(.5/BL[i].width,.5/BL[i].height);S.dn.uniforms.th.value=i?0:1;pass(S.dn,BL[i]);src=BL[i]} for(let i=n-1;i>0;i--){S.up.uniforms.tC.value=BL[i].texture;S.up.uniforms.px.value.set(1/BL[i].width,1/BL[i].height);pass(S.up,BL[i-1])} }
  if(post.mercek>0){const z=S.mer.uniforms,n=LM[0].width;for(const [s,t,k,h] of [[o,LM[0],1.6,1],[LM[0],LM[1],5,0],[LM[1],LM[0],15,0]]){z.tC.value=s.texture;z.px.value.set(k/n,0);z.th.value=h;pass(S.mer,t)}}
  if(post.sicak>0)isiKur(camera); const f=S.fin.uniforms;f.od.value.set(post.odak||10,post.odakG||0);f.tM.value=LM[0].texture;f.tG.value=(BL[2]||BL[0]).texture;f.mer.value=post.mercek*.8;f.tC.value=o.texture;f.tB.value=BL[0].texture;f.px.value.set(1/W,1/Ht);f.sh.value=f3?0:post.sharp;f.bl.value=post.bloom?.16*post.parla:0;f.ex.value=G.expo||1;if(G.renk){f.rGo.value.fromArray(G.renk.golge);f.rOr.value.fromArray(G.renk.orta);f.rIs.value.fromArray(G.renk.isik);f.rDk.value.set(G.renk.doy,G.renk.kon)}pass(S.fin,null); R.autoClear=ac;R.shadowMap.autoUpdate=true; }
