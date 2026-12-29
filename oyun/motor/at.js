// Boz Motor · At: tüy, yele ve eyer yüzeyleri; adımlar ayağın yere bastığı yere göre çözülür (yürüyüş, tırıs, dörtnal).
import * as T from 'three';
const { sin, cos, PI, min, max, hypot, atan2, acos } = Math, cl = (x, a = 0, b = 1) => max(a, min(b, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x) };
const GN = `float ah(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float av(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ah(i),ah(i+vec3(1,0,0)),f.x),mix(ah(i+vec3(0,1,0)),ah(i+vec3(1,1,0)),f.x),f.y),mix(mix(ah(i+vec3(0,0,1)),ah(i+vec3(1,0,1)),f.x),mix(ah(i+vec3(0,1,1)),ah(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/** Donlar: gövde, uç (bacak, burun), yele rengi; akıtma, seki, benek, açık karın gücü */
export const DON = { doru: { g: 0x7a4a2c, u: 0x17110e, y: 0x120d0b, i: [.7, .35, .25, .8] }, kula: { g: 0xa88558, u: 0x1e1712, y: 0x17120e, i: [0, 0, .15, .8] }, al: { g: 0x8a4c2a, u: 0x7a4326, y: 0x7d4a2a, i: [1, .8, .1, .5] }, yagiz: { g: 0x211b19, u: 0x100d0c, y: 0x0d0b0a, i: [.35, 0, .1, .15] }, kir: { g: 0xa8a49c, u: 0x45423f, y: 0x8f8b84, i: [0, 0, 1, .3] }, yag: { g: 0x4b3022, u: 0x14100e, y: 0x120e0c, i: [.5, .2, .35, .7] } }, DONLAR = Object.keys(DON);
const C = x => new T.Color(x);
export function atMalzeme(p, o, t) {
  const n = p.n, d = DON[o.don] || DON.doru, dq = { value: t.deq }; let m, key = 'at-' + n, uz = '#include <common>\n' + GN, U = { uDq: dq }, vs = ['#include <common>', '#include <begin_vertex>'], fs = {};
  const V0 = { a: '#include <common>\nuniform mat4 uDq;varying vec3 vB;varying vec2 vS;', b: '#include <begin_vertex>\nvB=(uDq*vec4(position,1.)).xyz;' };
  if (n === 'at') {
    m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, envMapIntensity: .7 }); Object.assign(U, { uG: { value: (c => { const l = c.r * .3 + c.g * .55 + c.b * .15; return c.setRGB(c.r + (l - c.r) * .28, c.g + (l - c.g) * .28, c.b + (l - c.b) * .28).multiplyScalar(.85) })(C(d.g)) }, uU: { value: C(d.u) }, uI: { value: new T.Vector4(...d.i) } });
    uz += 'uniform vec3 uG,uU;uniform vec4 uI;varying vec3 vB;float aGz,aTy,aKil;';
    fs['#include <color_fragment>'] = `{vec3 p=vB;float px=length(fwidth(p)),yk=1.-smoothstep(.0006,.0028,px);aGz=smoothstep(.7,.95,vColor.a);float ty=smoothstep(.15,.42,vColor.a)*(1.-aGz);aTy=ty;
     vec3 q=vec3(abs(p.x)*70.,p.y*42.,p.z*(p.z>.4?52.:30.));aKil=av(q*vec3(8.,3.4,5.6)+av(q*.4)*2.);float bn=av(p*vec3(17.,15.,15.)),b2=av(p*vec3(5.,4.,4.)+7.);
     vec3 c=uG*(.80+.34*b2);c=mix(c,c*1.45+.01,uI.w*vColor.b*.8);
     float be=smoothstep(.52,.72,bn)*smoothstep(.75,1.,p.y)*(1.-smoothstep(.45,.75,p.z));c*=1.+uI.z*(be*.35-.12);
     c=mix(c,uU,vColor.g*(.9+.1*bn));
     // alın akıtması ve sekiler
     float al=smoothstep(.030,.018,abs(p.x+sin(p.y*17.)*.004)-mix(-.006,.012,smoothstep(1.60,1.80,p.y))+av(p*60.)*.010)*smoothstep(1.5,1.56,p.y)*smoothstep(1.93,1.88,p.y)*smoothstep(-.02,.03,p.z-1.20-(1.86-p.y)*.86+.055);
     float se=smoothstep(.235,.205,p.y+av(p*vec3(60.,20.,60.))*.03)*(p.z<0.?step(p.x,.0)+step(.5,uI.y):step(0.,p.x)*step(.6,uI.y));
     c=mix(c,vec3(.60,.565,.52),clamp(al*step(.3,uI.x)*sqrt(uI.x)*.95+se*step(.15,uI.y),0.,1.)*ty);
     c*=mix(1.,.8+.4*aKil,yk*.7);
     vec3 to=mix(vec3(.075,.058,.045),vec3(.16,.13,.10),av(vec3(p.y*90.,atan(p.z,p.x)*2.,1.)))*(.6+.8*vColor.r);
     diffuseColor.rgb=mix(mix(to,c*(.5+vColor.r),smoothstep(.15,.42,vColor.a)),vec3(.010,.006,.004),aGz);diffuseColor.a=1.;}`;
    fs['#include <roughnessmap_fragment>'] = 'float roughnessFactor=mix(mix(.7,.52+.16*aKil+.2*vColor.g,aTy),.06,aGz);';
    fs['#include <normal_fragment_maps>'] = `{float px=length(fwidth(vB)),k=(1.-smoothstep(.0006,.0026,px))*aTy;vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float de=dot(dx,r1),h=aKil*.0005;normal=normalize(abs(de)*normal-sign(de)*(dFdx(h)*r1+dFdy(h)*r2)*k);}`;
    fs['#include <emissivemap_fragment>'] = '#include <emissivemap_fragment>\n{float ke=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);diffuseColor.rgb*=1.+ke*.55*aTy;}';
  } else if (n === 'yele') {
    m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: T.DoubleSide, envMapIntensity: .55, alphaTest: .5 }); U.uY = { value: C(d.y) }; uz += 'uniform vec3 uY;varying vec2 vS;varying vec3 vB;';
    fs['#include <color_fragment>'] = `{float s=floor(vS.x),u=fract(vS.x),v=vS.y,px=fwidth(vS.x)*22.;float dal=u*22.+sin(v*5.+s*2.)*1.1*v;float t=floor(dal),f=abs(fract(dal)-.5)*2.,r=ah(vec3(t,s*7.,3.));
     float en=mix(1.15,.42,smoothstep(.25,1.,v))*(.7+.5*r);float a=smoothstep(en+.12+px,en-.12-px*.2,f);a*=step(v,.5+.52*ah(vec3(t,s,9.)));a*=smoothstep(0.,.10,u+r*.05)*smoothstep(1.,.90,u-r*.05);if(px>1.2)a=step(v,.9);
     diffuseColor.rgb=uY*1.7*(.55+.9*r+.35*vColor.r)*(.55+.6*v);diffuseColor.a=a;}`;
  } else {
    const ku = n === 'ortu'; m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: T.DoubleSide }); uz += 'varying vec2 vS;varying vec3 vB;uniform vec3 uK,uK2;'; U.uK = { value: C(o.ortu ?? 0x3a2320) }; U.uK2 = { value: C(o.serit ?? 0xa8874e) };
    if (ku) fs['#include <color_fragment>'] = `{float k=abs(vS.x-.5)*2.,e=min((1.-k)*1.62*.36,min(vS.y,1.-vS.y)*.74);vec2 w=vec2(vS.x*620.,vS.y*380.);float px=fwidth(w.y),or=mix(.5+.5*sin(w.x)*sin(w.y),.5,smoothstep(.8,2.5,px));vec3 c=uK;float s1=smoothstep(.034,.030,abs(e-.052)),des=step(.5,fract((vS.y*.74+k*.58)*16.));c=mix(c,uK2*(.55+.45*des),s1*(.6+.4*des));c=mix(c,uK2*.7,smoothstep(.014,.009,e));c*=.6+.55*or;c*=.8+.4*av(vB*14.);diffuseColor.rgb=c;diffuseColor.a=1.;}`;
    else fs['#include <color_fragment>'] = `{float px=length(fwidth(vB)),g=mix(av(vB*210.),.5,smoothstep(.002,.006,px));float di=n_dikis();diffuseColor.rgb*=vColor.a>.7?vec3(1.):vColor.rgb*(.62+.55*g+.3*av(vB*18.));if(vColor.a>.7)diffuseColor.rgb=vColor.rgb*(.7+.5*g);diffuseColor.a=1.;}`.replace('float di=n_dikis();', '');
    fs['#include <roughnessmap_fragment>'] = ku ? 'float roughnessFactor=.95;' : 'float roughnessFactor=vColor.a>.7?.34:.58;'; if (!ku) fs['#include <metalnessmap_fragment>'] = 'float metalnessFactor=vColor.a>.7?.95:0.;';
  }
  m.name = n; m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace(vs[0], V0.a).replace(vs[1], V0.b + (n === 'at' ? '' : 'vS=uv;')); s.fragmentShader = s.fragmentShader.replace('#include <common>', uz); for (const k in fs) s.fragmentShader = s.fragmentShader.replace(k, fs[k]) };
  if (n !== 'at') { m.defines = { ...m.defines, USE_UV: '' } } m.customProgramCacheKey = () => key; return m
}
/** hangi parçalar görünür: eyer = binek, kos = araba koşumu */
export const AT_P = new Set(['at', 'yele', 'eyer', 'ortu', 'baslik', 'dizgin', 'kosum']);
export const parcaVar = (n, o) => n === 'at' || n === 'yele' || (n === 'baslik' ? !!(o.eyer || o.kos) : n === 'kosum' ? !!o.kos : !!o.eyer);

/* ---- Yürüyüş: her ayak için yere basma ve salınım yolu, bacaklar bu noktaya göre bükülür ---- */
// sıra: arka sol, ön sol, arka sağ, ön sağ. faz ve yerde kalma oranı
const YUR = { f: { HL: 0, FL: .25, HR: .5, FR: .75 }, y: .64, u: 1.55, k: .11 }, TIR = { f: { HL: 0, FR: 0, HR: .5, FL: .5 }, y: .44, u: 2.5, k: .17 }, DOR = { f: { HL: 0, HR: .12, FL: .3, FR: .46 }, y: .3, u: 4.9, k: .27 };
const Q = new T.Quaternion(), X = new T.Vector3(1, 0, 0), E = new T.Euler();
const don = (b, x, y = 0, z = 0) => b && b.quaternion.setFromEuler(E.set(x, y, z));
function hazirla(t) {
  const i = {}, w = {}; t.raw.forEach((n, k) => { i[n] = k; w[n] = t.wp[k] }); const L = []; for (const s of ['L', 'R']) for (const k of ['F', 'H']) { const P = 'abcd'.slice(0, k === 'F' ? 3 : 4).split('').map(c => w[k + s + c]), u = []; for (let j = 0; j < P.length - 1; j++) u.push([P[j + 1].y - P[j].y, P[j + 1].z - P[j].z]); L.push({ ad: k + s, k, i: 'abcd'.slice(0, P.length).split('').map(c => i[k + s + c]), P, u, kok: k === 'F' ? 'Chest' : 'Body' }) }
  return t.atH = { i, w, L }
}
const dn = ([y, z], a) => [y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)];
// bükülme: ön bacak dizden öne, arka bacak diz ve ayak bileğinden birlikte
const uc = (L, f) => { if (L.k === 'F') { const b = dn(L.u[1], f); return [L.u[0][0] + b[0], L.u[0][1] + b[1]] } const b = dn(L.u[1], f), c = dn(L.u[2], -f * .12); return [L.u[0][0] * 1 + b[0] + c[0], L.u[0][1] + b[1] + c[1]] };
export function atPoz(a, dt) {
  const t = a.t, B = a.bones, H = t.atH || hazirla(t), v = max(0, a.spd / a.size), d = a.dead ? sm(0, 1, a.dieT * 1.5) : 0, S = a.at ??= { f: Math.random(), g: 0, ba: 0, z: Math.random() * 99, ot: 0 };
  S.z += dt; const g = v < .15 ? 0 : v < 2.4 ? 1 : v < 5.6 ? 2 : 3; S.g += (g - S.g) * min(1, dt * 5); const G = g === 3 ? DOR : g === 2 ? TIR : YUR, guc = sm(.05, .6, v) * (1 - d), hiz = v / (G.u * (g === 3 ? cl(v / 10, .75, 1.3) : g === 2 ? cl(v / 4, .8, 1.25) : cl(v / 1.6, .6, 1.2))); S.f = (S.f + hiz * dt) % 1; const f = S.f, W = f * PI * 2, dor = sm(2.4, 3, S.g), tir = sm(1.3, 2, S.g) * (1 - dor);
  // gövde
  const nef = sin(S.z * 1.5) * .004, by = (dor * sin(W - 1.1) * .06 + tir * -cos(W * 2) * .028 + (1 - dor - tir) * cos(W * 2) * .01) * guc, eg = dor * sin(W + .5) * .075 * guc + (1 - dor) * sin(W * 2) * .006 * guc, bi = H.i.Body, b0 = B[bi];
  b0.position.y = t.rp[bi * 3 + 1] + by + nef - d * .74; b0.position.z = t.rp[bi * 3 + 2]; b0.position.x = 0; don(b0, eg, sin(W) * .012 * guc * (1 - dor), d * 1.5 + sin(W) * .012 * guc * (1 - dor)); don(B[H.i.Chest], -eg * .35, 0, 0);
  // dururken başı ara sıra iner, kulak oynar, kuyruk sallanır
  const dur = 1 - guc; S.ot += ((!a.eyerli && !a.dead && v < .1 && sin(S.z * .21 + 2) > .55 ? 1 : 0) - S.ot) * min(1, dt * 1.2); const o = S.ot, bs = dor * sin(W - .4) * .10 * guc + tir * cos(W * 2) * .012 + (1 - dor - tir) * sin(W * 2 + .6) * .045 * guc + sin(S.z * .7) * .015 * dur, yn = (a.look || 0) + sin(S.z * .33) * .14 * dur * (1 - o) - (a.atDon || 0) * .5, vk = a.atkT > 0 ? sin(min(1, a.atkT / a.atkD) * PI) : 0;
  don(B[H.i.Neck1], bs + o * .62 + d * .3 + dor * .13 * guc - vk * .25, yn * .3, 0); don(B[H.i.Neck2], bs * .8 + o * .55 + dor * .08 * guc, yn * .3, 0); don(B[H.i.Neck3], bs * .4 + o * .3, yn * .25, 0); don(B[H.i.Head], -bs * 1.4 - o * .55 - dor * .12 * guc + vk * .3 + sin(S.z * .9) * .02 * dur, yn * .2, sin(S.z * .41) * .03 * dur); don(B[H.i.Jaw], o * (.05 + .05 * sin(S.z * 7)) + d * .1);
  const ku = n => sin(S.z * n + n) > .93 ? sin(S.z * 22) * .3 : 0; don(B[H.i.EarL], dor * -.45 * guc + ku(1.1), 0, -.06); don(B[H.i.EarR], dor * -.45 * guc + ku(.83), 0, .06);
  const sv = sin(S.z * .45) > .4 ? 1 : .25; for (let k = 1; k < 5; k++) don(B[H.i['Tail' + k]], (k === 1 ? 1 : .55) * (dor * .42 + tir * .14 + .05) * guc * (k < 3 ? 1 : .4) + sin(W * 2 - k) * .05 * guc, sin(S.z * 1.9 - k * .75) * (.10 * sv * dur + .05), sin(S.z * 1.9 - k * .75) * .16 * sv * dur);
  // ayaklar
  for (const L of H.L) {
    const F = (f + 1 - G.f[L.ad]) % 1, boy = G.u * G.y * .5 * (g === 3 ? cl(v / 10, .75, 1.3) : g === 2 ? cl(v / 4, .8, 1.25) : cl(v / 1.6, .6, 1.2)) * (g === 3 ? .82 : 1), ner = F < G.y ? 1 - 2 * F / G.y : -1 + 2 * sm(0, 1, (F - G.y) / (1 - G.y)), hv = F < G.y ? 0 : sin(PI * Math.pow((F - G.y) / (1 - G.y), .8)), son = L.P[L.P.length - 1], ilk = L.P[0], on = L.k === 'F';
    const hz = ner * boy * guc, hy = hv * G.k * guc * (on ? 1.15 : .9);
    // gövde hareketini kökten çıkar: ayak dünyada sabit kalır
    const ry = ilk.y - 1.12, rz = ilk.z + .2, [ky, kz] = dn([ry, rz], eg), ty = son.y + hy - (1.12 + by + nef + ky), tz = son.z + hz - (-.2 + kz) + (on ? .0 : -.02 * guc); const R = hypot(...uc(L, 0)) * .9999, D = min(R, hypot(ty, tz));
    let lo = 0, hi = on ? 1.75 : 1.25; for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2, q = uc(L, on ? m : m); hypot(q[0], q[1]) > D ? lo = m : hi = m } let fl = (lo + hi) / 2, q = uc(L, fl), al = atan2(tz, ty) - atan2(q[1], q[0]); while (al > PI) al -= 2 * PI; while (al < -PI) al += 2 * PI; al -= eg * (on ? .65 : 1);
    // dinlenen arka ayak
    if (d) { al = al * (1 - d) + d * (on ? -.25 : .2); fl = fl * (1 - d) + d * .7 }
    const I = L.i; if (on) { don(B[I[0]], al); don(B[I[1]], fl); const yer = -al - fl; don(B[I[2]], F < G.y || !guc ? yer - .28 * guc * sm(.75, 1, F / G.y) * -1 : yer * (1 - hv) + hv * .55) } else { don(B[I[0]], al); don(B[I[1]], fl); don(B[I[2]], -fl * 1.12); const yer = -al + fl * .12; don(B[I[3]], F < G.y || !guc ? yer + .28 * guc * sm(.75, 1, F / G.y) : yer * (1 - hv) + hv * .8) }
  }
  if (a.rider?.built) { const r = a.rider; r.obj.position.set(0, b0.position.y - 1.12 + 1.505 - r.t.hip * r.size * .93 + .02, -.03); r.obj.rotation.z = d * 1.4 }
}
