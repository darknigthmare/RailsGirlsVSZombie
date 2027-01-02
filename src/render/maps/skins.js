// Revêtements calculés : carrelage, plaques de plafond, parpaings, dalles de béton, bardage. Joints, carreaux cassés et bande peinte sont dans la matière, sans texture.
import * as T from 'three';
import { pbr } from './aged.js';

const f = v => Number(v).toFixed(4), v3 = c => { const k = new T.Color(c); return `vec3(${f(k.r)},${f(k.g)},${f(k.b)})`; };
// a × b : taille d'un carreau en mètres. seam : largeur du joint, line : sa couleur, offset : décalage d'un rang sur l'autre, vary : écart de teinte.
// lost : part des carreaux qui tombent quand le décor s'use. bands : [[bas, haut, couleur], ...] en hauteur. ring : rayon d'un mur cylindrique centré sur l'origine.
export function tiled(color, a, b, { seam = 0.012, line = 0x1c1c1e, offset = 0, vary = 0.14, lost = 0.2, bands = [], ring = 0, tilt = 0.12, roughness = 0.45, metalness = 0, ...detail } = {}) {
  const glsl = `{vec3 tn=abs(normalize(vWN));vec2 tp=tn.y>.6?vW.xz:${ring ? `vec2(atan(vW.x,-vW.z)*${f(ring)},vW.y)` : '(tn.x>.7?vW.zy:vW.xy)'};vec2 tc=vec2(${f(a)},${f(b)}),tq=tp/tc;tq.x+=${f(offset)}*mod(floor(tq.y),2.);vec2 te=tc*.5-abs(fract(tq)-.5)*tc;
    float tw=clamp(${f(seam * 2.5)}/max(fwidth(tp.x)+fwidth(tp.y),1e-4),0.,1.),ts=smoothstep(${f(seam)},${f(seam * 0.45)},min(te.x,te.y))*tw,ti=h21(floor(tq)+3.);
    diffuseColor.rgb*=1.+(ti-.5)*${f(vary * 2)};${bands.map(([lo, hi, c]) => `diffuseColor.rgb=mix(diffuseColor.rgb,${v3(c)}*(.8+.4*ti),step(${f(lo)},vW.y)*step(vW.y,${f(hi)})*step(tn.y,.6));`).join('')}
    float tg=step(1.-(uDamage*.9+.1)*${f(lost)},h21(floor(tq)+11.))${a * b > 0.6 ? '*mix(smoothstep(.47,.52,fbm2(tp*1.3)+.1*n2(tp*9.)),1.,step(.6,tn.y))' : ''};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.15,.14)*(.6+.8*gDetail),tg);
    diffuseColor.rgb=mix(diffuseColor.rgb,${v3(line)},ts*.85);gDetail+=(ti-.5)*${f(tilt)}-ts*.45-tg*.5;}`;
  return pbr({ color, roughness, metalness }, { key: `tile${[a, b, seam, line, offset, vary, lost, ring, tilt, JSON.stringify(bands)].join('_')}`, scale: 1.6, bump: 0.012, grime: 0.5, ...detail, color: glsl + (detail.color ?? '') });
}
// Tôle nervurée : pas de l'onde en mètres.
export const ribbed = (color, step = 0.3, more = {}) => pbr({ color, roughness: 0.5, metalness: 0.55, ...more }, { key: 'rib' + step, scale: 1.2, bump: 0.02, grime: 0.7, vary: 0.5, color: `{vec3 rn=abs(normalize(vWN));float ru=(rn.x>.7?vW.z:vW.x)/${f(step)};float rw=smoothstep(.2,.35,abs(fract(ru)-.5));gDetail+=(rw-.5)*1.4*clamp(.6/max(fwidth(ru)*4.,1e-3),0.,1.);diffuseColor.rgb*=.75+.25*rw;}` });
// Vitre de décor : laisse voir dehors, garde un reflet et des coulures. À poser en grands panneaux (transparente, sans ombre).
export function pane(tint = 0x9fb6c8, opacity = 0.16) { const m = new T.MeshStandardMaterial({ color: tint, roughness: 0.06, metalness: 0.4, transparent: true, opacity, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.4 }); return m; }
// Fond de boutique : étagères garnies, éclairées du haut, articles tous différents. ring : rayon du mur courbe. À poser sur la paroi du fond.
export function shelves(light, power, ring = 0, mode = 0) {
  const m = new T.MeshBasicMaterial({ color: new T.Color(light).multiplyScalar(power), fog: false }); m.userData.key = 'shelf' + ring + mode; m.customProgramCacheKey = () => m.userData.key;
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}').replace('#include <opaque_fragment>', `
      float qu=${ring ? `atan(vQ.x,-vQ.z)*${f(ring)}` : 'vQ.x+vQ.z'},qy=mod(vQ.y,${f(4.6)});vec2 qc=vec2(.42,.62),qi=floor(vec2(qu,qy)/qc),qf=fract(vec2(qu,qy)/qc);float qr=hs(qi+${mode}.),qh=.35+.5*hs(qi+9.),qw=.22+.2*hs(qi+5.);
      float item=step(abs(qf.x-.5),qw)*step(.08,qf.y)*step(qf.y,qh+.06*sin(qf.x*9.))*step(.28,qr),board=step(qf.y,.08),post=step(abs(fract(qu/2.1)-.5),.018);
      vec3 ic=mix(vec3(.9,.35,.4),vec3(.35,.5,.75),hs(qi+2.));ic=mix(ic,vec3(.95,.85,.7),step(.55,hs(qi+7.)))*(.35+.65*hs(qi+4.));float top=exp(-(1.-qf.y)*1.6);
      vec3 qv=vec3(.10)*(.4+top)+ic*item*(.35+.8*top)+vec3(.5)*board*.5;qv=mix(qv,vec3(.06),post);outgoingLight*=qv*(.35+.75*smoothstep(0.,3.2,qy))*(.7+.5*hs(vec2(floor(qu/8.),3.)));
      #include <opaque_fragment>`);
  }; return m;
}
