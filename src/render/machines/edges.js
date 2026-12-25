// Distance aux arêtes vives, calculée une fois par géométrie : elle sert à user la peinture sur les angles et à graver un liseré le long des bords.
import * as T from 'three';
import { CAST } from './cast.js';

const FAR = 9, P = (a, i) => `${Math.round(a.getX(i) * 4000)},${Math.round(a.getY(i) * 4000)},${Math.round(a.getZ(i) * 4000)}`;
// La géométrie doit être sans index. Chaque triangle reçoit ses trois hauteurs ; une arête douce compte comme lointaine.
export function edgeField(g) {
  const p = g.attributes.position, n = g.attributes.normal, count = p.count, out = new Float32Array(count * 3), faces = count / 3, normals = [], flat = [], edges = new Map(), keys = [];
  const v = [new T.Vector3(), new T.Vector3(), new T.Vector3()], e1 = new T.Vector3(), e2 = new T.Vector3(), q = new T.Vector3();
  for (let i = 0; i < count; i++) keys.push(P(p, i));
  for (let f = 0; f < faces; f++) {
    for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(p, f * 3 + j);
    const m = e1.subVectors(v[1], v[0]).cross(e2.subVectors(v[2], v[0])).normalize().clone(); normals.push(m); let same = true; for (let j = 0; j < 3; j++) if (q.fromBufferAttribute(n, f * 3 + j).dot(m) < 0.985) same = false; flat.push(same);
    for (let j = 0; j < 3; j++) { const a = keys[f * 3 + (j + 1) % 3], b = keys[f * 3 + (j + 2) % 3], k = a < b ? a + '|' + b : b + '|' + a; if (edges.has(k)) edges.get(k).push(f); else edges.set(k, [f]); }
  }
  for (let f = 0; f < faces; f++) {
    for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(p, f * 3 + j);
    for (let j = 0; j < 3; j++) {
      const ia = f * 3 + (j + 1) % 3, ib = f * 3 + (j + 2) % 3, a = keys[ia], b = keys[ib], list = edges.get(a < b ? a + '|' + b : b + '|' + a); let sharp = list.length === 1;
      for (const o of list) if (o !== f) { const soft = g.attributes.uv && g.attributes.uv.getX(f * 3) === CAST, c = normals[o].dot(normals[f]); if (soft ? c < 0.6 : c < 0.82 || (c < 0.95 && (flat[o] || flat[f]))) sharp = true; }
      e1.subVectors(v[(j + 2) % 3], v[(j + 1) % 3]).normalize(); e2.subVectors(v[j], v[(j + 1) % 3]); const h = e2.addScaledVector(e1, -e2.dot(e1)).length();
      for (let k = 0; k < 3; k++) out[(f * 3 + k) * 3 + j] = sharp ? (k === j ? h : 0) : FAR;
    }
  }
  g.setAttribute('aEdge', new T.BufferAttribute(out, 3)); return g;
}
// Complément de matière : usure des angles (métal mis à nu) et liseré gravé à distance constante du bord.
export const EDGE_PARS = 'varying vec3 vE;float gWear,gSeam;';
export const edgeColor = (wear, seam, bare = 'vec3(.42,.4,.38)') => `float ed=min(vE.x,min(vE.y,vE.z)),ew=fwidth(ed),near=step(ed,8.);float use=smoothstep(.36,.68,n3(vO*4.3+7.));
  gWear=smoothstep(.62,.9,smoothstep(.02,.0,ed)*.6+n3(vO*42.)*.3+use*.42)*(.25+.75*use)*near*${wear.toFixed(2)};
  float gl=.0016+ew*.75;gSeam=smoothstep(gl,gl*.35,abs(ed-.03))*min(1.,.0032/gl)*near*(1.-smoothstep(.012,.03,ew))*${seam.toFixed(2)};float film=smoothstep(.07,.0,ed)*near*(.3+a);
  diffuseColor.rgb*=1.-.2*film;diffuseColor.rgb=mix(diffuseColor.rgb,${bare},gWear);diffuseColor.rgb*=1.-.75*gSeam;`;
export const EDGE_ROUGH = 'roughnessFactor=clamp(mix(roughnessFactor+gSeam*.4,.3,gWear*.8),.06,1.);';
export const EDGE_METAL = 'metalnessFactor=mix(metalnessFactor,.95,gWear);';
export const edgePatch = s => { s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute vec3 aEdge;varying vec3 vE;\n#include <common>').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=aEdge;'); };
edgePatch.rigid = true; // ne lit aucune matrice : les pièces de même matière peuvent être réunies
