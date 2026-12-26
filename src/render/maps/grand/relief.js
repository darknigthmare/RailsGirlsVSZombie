// Ce qui remplit les grands sols sans coûter un appel de dessin : traces, cratères, terre d'une autre nature, marquages, peints dans la matière du sol (G(id, { more })).
// Et wash() : des nappes de lumière posées sur le sol et les murs, autour des lampes que le lieu possède vraiment. Un seul appel par carte.
// GLSL : p est le point du sol (x, z), fine un bruit fin, mid un bruit moyen, road la part de voie, SUN2 la direction d'où vient la lumière rasante.
import * as T from 'three';
import { G } from '../../env.js';

const f = v => Number(v).toFixed(3), v3 = c => { const k = new T.Color(c); return `vec3(${f(k.r)},${f(k.g)},${f(k.b)})`; }, off = '(1.-road)';
// Terre, bitume ou boue d'une autre nature, au bord net et déchiqueté. part : 0 rare, 1 partout.
export const zone = (color, scale = 0.04, part = 0.4, seed = 1, k = 0.8, o = '1.') => `{float z=fbm2(p*${f(scale)}+${f(seed * 7.3)})+(fine-.5)*.07,s=smoothstep(${f(0.75 - part * 0.5)},${f(0.79 - part * 0.5)},z)*${f(k)}*${o};diffuseColor.rgb=mix(diffuseColor.rgb,${v3(color)}*(.6+.8*fbm2(p*.9)),s);gDetail+=(fine-.5)*s*.5;}`;
// Sol piétiné : longues traînées qui descendent vers le mur, là où la horde passe.
export const trample = (k = 0.35, seed = 1) => `{float t=fbm2(vec2(p.x*.3+sin(p.y*.05+${f(seed)})*1.6,p.y*.035)+${f(seed * 3.1)}),u=n2(vec2(p.x*2.6+sin(p.y*.05+${f(seed)})*8.,p.y*.3));diffuseColor.rgb*=1.+${f(k)}*((t-.5)*2.6+(u-.5)*.7);gDetail+=(u-.5)*${f(k)}*.5;}`;
// Cratères : cuvette sombre, bourrelet éclairé d'un côté, terre projetée autour. cell : maille en mètres.
export const craters = (cell = 13, part = 0.5, seed = 1, k = 1) => `{vec2 q=p/${f(cell)}+${f(seed * 0.37)},c=floor(q),d=fract(q)-.5-(vec2(h21(c+3.1),h21(c+7.7))-.5)*.36;float r=.13+.15*h21(c+1.7),l=length(d)/r+(n2(p*1.1)-.5)*.4,on=step(1.-${f(part)},h21(c+${f(seed)}))*${f(k)},in1=smoothstep(1.05,.5,l),rim=smoothstep(.42,.04,abs(l-1.2)),s=dot(normalize(d+1e-4),SUN2),ray=smoothstep(3.,1.1,l)*smoothstep(.45,.75,n2(vec2(atan(d.y,d.x)*4.,h21(c)*30.)));diffuseColor.rgb*=1.+on*(rim*(.18-.6*s)+in1*(.5*s-.52)-ray*.3);gDetail+=on*(rim-in1)*.5;}`;
// Traces de véhicules : couples d'ornières à chevrons. list : [[abscisse au pied du mur, pente, creux d'ondulation], ...]
export const treads = (color, list, { gauge = 1.9, wide = 0.34, k = 0.7 } = {}) => list.map(([x, lean, wave = 5], i) => `{float a=abs(p.x-(${f(x)})+p.y*${f(lean)}-sin(p.y*.045+${f(i * 1.9)})*${f(wave)}),b=abs(a-${f(gauge / 2)});float s=smoothstep(${f(wide)},${f(wide * 0.6)},b)*(.55+.45*step(.42,fract(p.y*1.7+b*2.)))*smoothstep(.3,.5,fbm2(p*.09+${f(i * 5)}));diffuseColor.rgb=mix(diffuseColor.rgb,${v3(color)},s*${f(k)});gDetail-=s*.35;}`).join('');
// Bande au travers du terrain (voie, tranchée, rigole), à la cote z, ondulant de w mètres. lip : bourrelets clairs des deux côtés.
export const band = (color, z, half, { w = 3, lip = 0, k = 0.85, seed = 1, cut = '' } = {}) => `{float a=p.y+${f(z)}-sin(p.x*.05+${f(seed)})*${f(w)}+(mid-.5)*${f(Math.min(1.6, w * 0.6))},e=abs(a),s=smoothstep(${f(half + 0.3)},${f(half)},e)${cut ? '*' + cut : ''};diffuseColor.rgb=mix(diffuseColor.rgb,${v3(color)}*(.6+.8*fbm2(p*.7)),s*${f(k)});${lip ? `float b=smoothstep(${f(half + 1.8)},${f(half + 0.5)},e)*(1.-s);diffuseColor.rgb*=1.+b*(a>0.?${f(-lip * 0.6)}:${f(lip)});gDetail+=b*.4;` : ''}}`;
// Marquage peint, usé par plaques. on : masque GLSL (0 à 1) fait de p.
export const paint = (color, on, k = 0.75) => `{float s=(${on})*smoothstep(.28,.55,n2(p*1.3)*.6+n2(p*.22)*.5);diffuseColor.rgb=mix(diffuseColor.rgb,${v3(color)},s*${f(k)});}`;
export const line = (axis, at, half = 0.1) => `smoothstep(${f(half + 0.06)},${f(half)},abs(${axis}-(${f(at)})))`;
export const sunAt = (x, z) => { const l = Math.hypot(x, z) || 1; return `\n#define SUN2 vec2(${f(x / l)},${f(z / l)})\n`; };
export { off };

// Nappes de lumière : chaque tache multiplie ce qui est derrière elle, donc elle montre la matière du mur ou du sol au lieu de la voiler.
// list : [x, y, z, côté, largeur, hauteur, couleur, force]. côté : 'sol', 'est' (mur à droite, vu de l'ouest), 'ouest' ou 'fond'.
const SIDE = { sol: [[1, 0, 0], [0, 0, -1]], est: [[0, 0, 1], [0, 1, 0]], ouest: [[0, 0, -1], [0, 1, 0]], fond: [[1, 0, 0], [0, 1, 0]] };
export function wash(d, list) {
  const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)), at = { aPos: [], aU: [], aV: [], aCol: [] }, C = new T.Color();
  for (const [x, y, z, side, w, h, color, k = 1] of list) { const [u, v] = SIDE[side]; at.aPos.push(x, y, z); at.aU.push(...u.map(a => a * w)); at.aV.push(...v.map(a => a * h)); C.set(color); at.aCol.push(C.r * k, C.g * k, C.b * k); }
  for (const [n, a] of Object.entries(at)) g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(a), 3)); g.instanceCount = list.length;
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.DstColorFactor, blendDst: T.OneFactor, uniforms: { ...G },
    vertexShader: 'attribute vec3 aPos,aU,aV,aCol;varying vec2 q;varying vec3 c;void main(){q=position.xy*2.;c=aCol;gl_Position=projectionMatrix*viewMatrix*vec4(aPos+aU*position.x+aV*position.y,1.);gl_Position.z-=.0004*gl_Position.w;}',
    fragmentShader: 'varying vec2 q;varying vec3 c;void main(){float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(c*exp(-r*2.6)*(1.-r),0.);}' }));
  m.frustumCulled = false; m.renderOrder = 1; m.name = 'nappes de lumière'; m.userData.mirror = false; d.root.add(m); return m;
}
// Une lampe du lieu, sans ombre propre (elle redessinerait toute la forêt) : la vraie lumière près du mur (grille des lampes, sans appel de dessin) et sa nappe au sol, visible jusqu'au fond.
export const lampPool = (d, x, q, y, color, { size = 26, k = 5, power = 90, radius = 22 } = {}) => { const [px, , pz] = d.at(x, d.m.foot + q); if (q < 74) d.glowAt(color, power, radius, px, y, pz - 0.4).userData.light.shadow = false; return [px, 0.07, pz, 'sol', size, size, color, k]; };
