// Herbes folles, broussailles et lierre : des centaines de touffes en un seul appel de dessin, toutes couchées par le vent commun (G.uWind).
import * as T from 'three';
import { pbr } from '../env.js';
import { Kit } from '../kit.js';

// sway : amplitude au sommet, en mètres. uv.y vaut 0 à la racine et 1 à la pointe.
function leafy(color, sway, tip) {
  const c = new T.Color(tip); return pbr({ color, roughness: 0.82, side: T.DoubleSide }, {
    key: `flore${sway}_${tip}`, scale: 1.4, bump: 0, vary: 0.4, grime: 0.15, cover: 0.55, leaf: 1, pars: 'varying vec2 vTip;', color: `diffuseColor.rgb=mix(diffuseColor.rgb*.45,mix(diffuseColor.rgb,vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)}),vTip.x),smoothstep(0.,.8,vTip.y));`,
    // La lumière qui traverse vient de skinlight.js (leaf) ; ici, seulement la lueur de l'air derrière.
    emissive: 'totalEmissiveRadiance+=diffuseColor.rgb*uFogSun*.2*vTip.y*pow(max(dot(normalize(vW-cameraPosition),uSunDir),0.),3.);',
    patch: s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTip;uniform vec3 uWind;uniform float uTime;').replace('#include <begin_vertex>', `#include <begin_vertex>
      {vec3 o=vec3(0.);float sc=1.;
      #ifdef USE_INSTANCING
      o=instanceMatrix[3].xyz;sc=length(instanceMatrix[0].xyz);
      #endif
      vTip=vec2(fract(sin(dot(o.xz,vec2(12.98,78.2)))*43758.5),uv.y);float w=uv.y*uv.y*${sway.toFixed(3)},l=length(uWind.xy),ph=dot(o.xz,vec2(.35,.22))-uTime*(1.1+l*.9);
      vec2 d=uWind.xy*(.55+.45*sin(ph)+uWind.z*.5*sin(ph*2.7+1.))+vec2(sin(uTime*2.3+o.x*3.),cos(uTime*1.9+o.z*3.))*.16;
      vec3 dl=vec3(d.x,0.,d.y);
      #ifdef USE_INSTANCING
      dl=(transpose(mat3(instanceMatrix))*dl)/(sc*sc);
      #endif
      transformed+=dl*w;transformed.y-=dot(d,d)*w*.25;}`); }
  });
}
function blade(h, w, lean, a, x, z, joints = 3) {
  const p = [], u = [], n = [], c = Math.cos(a), s = Math.sin(a); const at = (t, e) => { const o = lean * t * t, q = w * (1 - t * 0.94) * e; return [x + c * q + s * o, h * t * (1 - 0.12 * t * lean), z - s * q + c * o]; };
  for (let j = 0; j < joints; j++) { const a0 = j / joints, a1 = (j + 1) / joints; for (const [t, e] of [[a0, -1], [a0, 1], [a1, 1], [a0, -1], [a1, 1], [a1, -1]]) { p.push(...at(t, e)); u.push(e, t); n.push(s * 0.35, 0.93, c * 0.35); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return g;
}
const GOLD = 2.39996, KINDS = {
  herbe: { mat: () => leafy(0x6a7434, 0.16, 0xb3a862), fill: (k, m) => { for (let i = 0; i < 13; i++) k.add(blade(0.26 + (i * 0.618 % 1) * 0.34, 0.016, 0.1 + (i * 0.37 % 1) * 0.22, i * GOLD, Math.cos(i * GOLD) * 0.02 * i, Math.sin(i * GOLD) * 0.02 * i), m); } },
  seche: { mat: () => leafy(0x8c7844, 0.24, 0xcdb47a), fill: (k, m) => { for (let i = 0; i < 10; i++) k.add(blade(0.55 + (i * 0.618 % 1) * 0.5, 0.013, 0.12 + (i * 0.37 % 1) * 0.3, i * GOLD, Math.cos(i * GOLD) * 0.016 * i, Math.sin(i * GOLD) * 0.016 * i, 4), m); for (let i = 0; i < 3; i++) k.add(new T.SphereGeometry(0.03, 5, 4), m, Math.cos(i * 2) * 0.12, 0.9 + i * 0.08, Math.sin(i * 2) * 0.12, 0, 0, 0, 0.7, 2.4, 0.7); } },
  ronce: { mat: () => leafy(0x55692f, 0.1, 0x8a9648), fill: (k, m) => { for (let i = 0; i < 9; i++) { const a = i * GOLD; k.add(blade(0.34 + (i % 3) * 0.12, 0.075, 0.42, a, 0, 0, 3), m); } } }
};
// places : [x, y, z, ry, échelle]. Renvoie les InstancedMesh.
export function grow(decor, kind, places) { const K = KINDS[kind], M = decor.greens ??= {}; M[kind] ??= K.mat(); return decor.many(k => K.fill(k, M[kind]), places, { cast: false }); }
// Touffes semées le long de segments [x0, z0, x1, z1, écart] : le pied d'un mur, une bordure, une fissure.
export function hedge(R, lines, perMetre = 2.2) { const out = []; for (const [x0, z0, x1, z1, spread = 0.4] of lines) { const l = Math.hypot(x1 - x0, z1 - z0); for (let i = 0; i < l * perMetre; i++) { const t = R(), clump = Math.sin(t * l * 0.9 + x0) * 0.5 + 0.5; if (R() > 0.25 + clump * 0.9) continue; out.push([x0 + (x1 - x0) * t + (R() - 0.5) * spread, 0, z0 + (z1 - z0) * t + (R() - 0.5) * spread, R() * 6.3, 0.6 + R() * 0.8]); } } return out; }
// Une feuille de lierre ou d'arbre, pointe en bas.
const leafShape = m => k => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-0.13, 0.02, -0.1, -0.09); s.lineTo(0, -0.2); s.lineTo(0.1, -0.09); s.quadraticCurveTo(0.13, 0.02, 0, 0); const g = new T.ShapeGeometry(s, 3), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, 0, Math.min(1, -p.getY(i) * 5)); k.add(g, m); };
// Lierre sur un mur : patches [x, y, z, ry, largeur, hauteur], feuilles plaquées qui frémissent.
export function ivy(decor, patches, R) {
  const M = decor.greens ??= {}; M.lierre ??= leafy(0x4c6a30, 0.03, 0x8a9444); const list = [];
  for (const [x, y, z, ry, w, h] of patches) { const n = Math.round(w * h * 22); for (let i = 0; i < n; i++) { const v = Math.pow(R(), 1.3), s = (R() - 0.5) * w * (1 - v * 0.55) + Math.sin(v * 7 + x) * w * 0.12, o = 0.04 + R() * 0.12; list.push([x + Math.cos(ry) * s + Math.sin(ry) * o, y + v * h, z - Math.sin(ry) * s + Math.cos(ry) * o, ry + (R() - 0.5) * 1.1, 0.7 + R() * 0.7, -0.1 - R() * 0.6, (R() - 0.5) * 1.4]); } }
  return decor.many(leafShape(M.lierre), list, { cast: false });
}
// Feuillage d'arbre : couronnes [x, y, z, rayon], feuilles réparties en bouquets sur l'enveloppe. Le cœur sombre et l'ombre sont à la charge du décor.
export function canopy(decor, crowns, R, density = 150) {
  const M = decor.greens ??= {}, list = []; M.feuille ??= leafy(0x5a6b30, 0.05, 0x9aa04c);
  for (const [x, y, z, r] of crowns) for (let i = 0, n = Math.round(density * r * r); i < n; i++) {
    const a = R() * 6.283, h = R() * 2 - 1, q = Math.sqrt(1 - h * h), d = r * (0.86 + R() * 0.3 + Math.sin(a * 5 + h * 7) * 0.08);
    list.push([x + Math.sin(a) * q * d, y + h * d * 0.8, z + Math.cos(a) * q * d, a + (R() - 0.5) * 1.6, 1.3 + R(), -0.2 - R() * 0.9, (R() - 0.5) * 1.6]);
  }
  return decor.many(leafShape(M.feuille), list, { cast: false });
}
