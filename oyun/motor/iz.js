// Boz Motor · Yerdeki izler (Decal) ve su sıçraması (Water Splash): ayak izi, kan lekesi, yanık ve sudaki halka.
// Bütün izler tek çizimdir; zemin rengiyle çarpılır, bu yüzden her ışıkta doğru görünür.
import * as T from 'three'; import { G } from '../js/world.js';
export const IZT = { ayak: 0, leke: 1, yanik: 2, halka: 3 }, OMUR = [45, 100, 70, 1.5];
const m = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();
export class Izler {
  constructor(kok, en = 500) {
    this.en = en; this.i = 0; this.n = 0; const g = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.a = new T.InstancedBufferAttribute(new Float32Array(en * 4), 4); g.setAttribute('aI', this.a); this.c = new T.InstancedBufferAttribute(new Float32Array(en * 3), 3); g.setAttribute('aC', this.c);
    this.o = new T.InstancedMesh(g, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, toneMapped: false, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { uT: G.time },
      vertexShader: 'attribute vec4 aI;attribute vec3 aC;varying vec4 vI;varying vec3 vC;varying vec2 q;varying float vD;void main(){vI=aI;vC=aC;q=uv*2.-1.;vec4 p=viewMatrix*instanceMatrix*vec4(position,1.);vD=-p.z;/* kameraya doğru çekilir: ekrandaki yeri değişmez, zeminin altında kalmaz */p.xyz*=1.-min(.5,.22/max(length(p.xyz),.1));gl_Position=projectionMatrix*p;}',
      fragmentShader: `varying vec4 vI;varying vec3 vC;varying vec2 q;varying float vD;uniform float uT;
       float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
       void main(){float y=(uT-vI.y)/vI.z;if(y>1.||y<0.)discard;float g=vI.w*(1.-smoothstep(.65,1.,y))*smoothstep(60.,38.,vD);vec2 s=q+7.*fract(vI.y*3.7);float a=0.,k=0.;
        if(vI.x<.5){vec2 t=vec2(q.x/(.52+.12*q.y),(q.y-.3)/.62),o=vec2(q.x/.46,(q.y+.68)/.27);float d=min(length(t),length(o))+(n(s*7.)-.5)*.16;a=smoothstep(1.,.72,d);k=smoothstep(1.32,1.05,d)*smoothstep(.86,1.05,d);}
        else if(vI.x<1.5){float d=length(q)*1.25+(n(s*2.6)-.5)*.95+(n(s*7.)-.5)*.4;a=smoothstep(.78,.6,d);a=max(a,smoothstep(.76,.82,n(s*5.2))*smoothstep(1.,.75,length(q)));}
        else if(vI.x<2.5){float d=length(q)+(n(s*3.)-.5)*.5;a=smoothstep(.95,.25,d);}
        else{float r=.12+.86*sqrt(y),d=abs(length(q)-r);k=smoothstep(.10,.0,d)+.5*smoothstep(.07,0.,abs(length(q)-r*.6));k*=(1.-y);}
        vec3 c=mix(vec3(1.),vC,a*g)*(1.+k*g*(vI.x>2.5?1.1:.22));gl_FragColor=vec4(c,1.);}` }), en); this.o.count = 0; this.o.frustumCulled = false; this.o.renderOrder = 1; this.o.matrixAutoUpdate = false; kok.add(this.o);
  }
  /** Zemine iz bırakır. nx,nz: zemin eğimi (yükseklik farkı/metre), yon: ayağın baktığı yön */
  koy(tur, x, y, z, { en = 1, boy = en, yon = 0, nx = 0, nz = 0, renk = [.5, .45, .4], guc = 1, omur = OMUR[tur] } = {}) {
    const i = this.i; this.i = (i + 1) % this.en; this.n = Math.min(this.en, this.n + 1); Y.set(-nx, 1, -nz).normalize(); Z.set(Math.sin(yon), 0, Math.cos(yon)); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z); m.makeBasis(X.multiplyScalar(en), Y, Z.multiplyScalar(-boy)).setPosition(x, y + .025, z);
    this.o.setMatrixAt(i, m); this.a.setXYZW(i, tur, G.time.value, omur, guc); this.c.setXYZ(i, ...renk); this.o.count = this.n; this.o.instanceMatrix.needsUpdate = this.a.needsUpdate = this.c.needsUpdate = true;
  }
  sil() { this.i = this.n = this.o.count = 0 }
}
/** Bir yürüyenin attığı adımları sayar: adım dolunca {x,z,sol} verir */
export function adimAt(e, x, z, boy = .8) { const q = e.izD ??= { x, z, s: 1 }, dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz); if (d < boy) return null; q.x = x; q.z = z; q.s = -q.s; if (d > 4) return null; const yon = Math.atan2(dx, dz); return { x: x + Math.cos(yon) * q.s * .11, z: z - Math.sin(yon) * q.s * .11, yon } }
