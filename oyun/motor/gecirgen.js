// Boz Motor · Işık geçiren yüzeyler (Translucency): güneş arkadan vurunca tüy, zar ve yaprak içinden aydınlanır.
export const GEC = { value: 1 };
export function isikGecir(m, renk = '1.,.9,.7', k = .5) {
  const o = m.onBeforeCompile, a = m.customProgramCacheKey?.bind(m); m.onBeforeCompile = (s, r) => { o?.call(m, s, r); s.uniforms.uGec = GEC; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGec;').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\n{float bk=pow(max(0.,dot(normalize(vViewPosition),-directionalLights[0].direction)),2.5);reflectedLight.directDiffuse+=directionalLights[0].color*diffuseColor.rgb*vec3(${renk})*(.04+bk)*${k.toFixed(3)}*uGec;}\n#endif`) };
  const eski = a ? a() : ''; m.customProgramCacheKey = () => 'gec' + k + renk + eski; return m;
}
