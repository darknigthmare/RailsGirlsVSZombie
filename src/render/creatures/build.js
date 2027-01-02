// Atelier des corps : un Model réunit chair sculptée, pièces dures, tubes et tissus en UN maillage à os, plus une version légère pour le lointain.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { carve, fuse, toGeometry, rgb } from '../sculpt.js';
import { hide } from './relief.js';
import { taste } from './taste.js';

// Matière d'une pièce : [lueur (1 = fixe, 2 = pulse), tissu, dureté (0,5 = plastique, 1 = métal, négative = pelage), brillant].
export const M = {
  SKIN: [0, 0, 0, 0], WET: [0, 0, 0, 1], FUR: [0, 0, -0.6, 0], CLOTH: [0, 1, 0, 0], LEATHER: [0, 0, 0.42, 0.35], RUBBER: [0, 0, 0.46, 0.25], PLASTIC: [0, 0, 0.5, 0.6], METAL: [0, 0, 1, 0.35], IRON: [0, 0, 0.92, 0],
  BONE: [0, 0, 0.3, 0.25], GLASS: [0, 0, 0.5, 1], GLOW: [1, 0, 0, 0.5], PULSE: [2, 0, 0, 0.6], DIM: [0.25, 0, 0, 0.6], ICE: [0.12, 0, 0.5, 1]
};
export const P = (bone, color, a, b, ra, rb = ra, k = 0.04, more) => ({ bone, color, a, b, ra, rb, k, ...more });
export const Q = (bone, color, a, r, k = 0.04, more) => ({ bone, color, a, b: a, ra: r, rb: r, k, ...more });
export const mirror = f => [-1, 1].flatMap(s => f(s, s < 0 ? 'L' : 'R'));
export const seeded = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const flat = g => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); return n; }, prims = {
  ball: () => new T.SphereGeometry(1, 12, 9), bead: () => new T.SphereGeometry(1, 7, 5), dome: () => new T.SphereGeometry(1, 18, 9, 0, 6.2832, 0, 1.75), cyl: () => new T.CylinderGeometry(1, 1, 1, 12), pipe: () => new T.CylinderGeometry(1, 1, 1, 14, 1, true),
  cone: () => new T.ConeGeometry(1, 1, 9), tooth: () => flat(new T.ConeGeometry(1, 1, 4)), shard: () => flat(new T.CylinderGeometry(0.28, 1, 1, 6)), gem: () => flat(new T.OctahedronGeometry(1)), rock: () => flat(new T.DodecahedronGeometry(1)), cap: () => new T.SphereGeometry(1, 12, 6, 0, 6.2832, 0, 1.4)
}, made = {};
const boxes = new Map(), m4 = new T.Matrix4(), m3 = new T.Matrix3(), qt = new T.Quaternion(), eu = new T.Euler(), v = new T.Vector3(), one = new T.Vector3(), at = new T.Vector3();

// Au loin, la maille est plus large que l'écart entre les cuisses : la jambe droite se taille à part, sinon elles se souderaient.
const RIGHT = /^(leg|shin|foot)R$/, LEFT = /^(leg|shin|foot)L$/;
function limbs(parts) { const all = parts.flat(3), right = all.filter(q => RIGHT.test(q.bone)); return right.length && all.some(q => LEFT.test(q.bone)) ? [all.filter(q => !RIGHT.test(q.bone)), right] : [parts]; }

// Un œil grossit avec la distance : il doit rester un point de lumière, pas disparaître entre deux pixels.
function swollen(r, k) { const n = r.pos.length, c = [0, 0, 0], pos = new Float32Array(n); for (let i = 0; i < n; i++) c[i % 3] += r.pos[i] * 3 / n; for (let i = 0; i < n; i++) pos[i] = c[i % 3] + (r.pos[i] - c[i % 3]) * k + (i % 3 === 2 ? 0.002 * k : 0); return { ...r, pos }; }

// Une plaie : creux humide et rouge, peinture de sang, ou pièce marquée gore. Le corps propre s'en passe ; la bouche et les narines restent.
const raw = p => p.gore || ((p.cut || p.paint) && p.m === M.WET && !(p.bone === 'head' && p.color === 0x1d0706) && red(p.color)), red = c => { if (c === undefined) return false; const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255; return r > 1.25 * Math.max(g, b); };
export class Model {
  // h : taille de référence du modèle ; low : hauteur quand il rampe toujours.
  constructor(h = 1.78) { this.h = h; this.clean = taste.clean; this.J = {}; this.patches = []; this.raw = []; }
  bone(name, parent, x, y, z) { this.J[name] = [parent, x, y, z]; return this; }
  flesh(cell, parts, opts = {}) { parts = parts.flat(3); if (this.clean) { parts = parts.filter(p => !raw(p)); if (opts.under) opts = { ...opts, under: opts.under.filter(p => !raw(p)) }; if (!parts.some(p => !p.cut && !p.paint && p.fold === undefined && p.ripple === undefined && p.rough === undefined)) return this; } this.patches.push({ cell, parts, opts }); return this; }
  // shape : nom d'une forme commune, [l, h, p, arrondi] pour une boîte, ou une géométrie. fine : absent de la version lointaine ; 'far' : présent là seulement ; 'eye' : grossit au loin.
  hard(bone, shape, color, pos, rot = 0, scale = 1, m = M.METAL, fine = false) {
    let g = shape; if (typeof shape === 'string') g = made[shape] ??= prims[shape](); else if (Array.isArray(shape)) { const k = shape.join(); if (!boxes.has(k)) { const [w, h, d, b = Math.min(w, h, d) * 0.22] = shape; boxes.set(k, b > 0.003 ? new RoundedBoxGeometry(w, h, d, 1, b) : new T.BoxGeometry(w, h, d)); } g = boxes.get(k); }
    const r = rot || [0, 0, 0], s = typeof scale === 'number' ? [scale, scale, scale] : scale; m4.compose(at.set(...pos), qt.setFromEuler(eu.set(...r)), one.set(...s)); m3.getNormalMatrix(m4);
    const p = g.attributes.position, n = g.attributes.normal, c = p.count, pos_ = new Float32Array(c * 3), normal = new Float32Array(c * 3), col = rgb(color), color_ = new Float32Array(c * 3), mat = new Float32Array(c * 4);
    for (let i = 0; i < c; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m4).toArray(pos_, i * 3); v.fromBufferAttribute(n, i).applyMatrix3(m3).normalize().toArray(normal, i * 3); color_.set(col, i * 3); mat.set(m, i * 4); }
    const index = g.index ? g.index.array : Uint16Array.from({ length: c }, (_, i) => i); this.raw.push({ pos: pos_, normal, color: color_, mat, index, bone, fine }); return this;
  }
  // Tube le long de points ; radius(u) ; bones : un os, ou une chaîne d'os répartie le long du tube.
  tube(bones, color, points, radius, { m = M.WET, seg = 0, sides = 6, tip, fine = false } = {}) {
    const chain = [bones].flat(), curve = points.length > 2 || seg ? new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))) : new T.LineCurve3(new T.Vector3(...points[0]), new T.Vector3(...points[1])), n = seg || (points.length > 2 ? points.length * 3 : 1), fr = curve.computeFrenetFrames(n), R = typeof radius === 'function' ? radius : () => radius;
    const pos = [], normal = [], col = [], mat = [], w = [], index = [], c0 = rgb(color), c1 = tip === undefined ? c0 : rgb(tip);
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = curve.getPoint(u), r = R(u), a = u * (chain.length - 1), b = Math.min(chain.length - 1, Math.floor(a)), f = a - b, link = [chain[b], 1 - f, chain[Math.min(chain.length - 1, b + 1)], f];
      for (let j = 0; j < sides; j++) { const t = j / sides * 6.2832, x = Math.cos(t), y = Math.sin(t), N = fr.normals[i], B = fr.binormals[i]; const nx = N.x * x + B.x * y, ny = N.y * x + B.y * y, nz = N.z * x + B.z * y; pos.push(p.x + nx * r, p.y + ny * r, p.z + nz * r); normal.push(nx, ny, nz); for (let c = 0; c < 3; c++) col.push(c0[c] + (c1[c] - c0[c]) * u); mat.push(...m); w.push(link); }
      if (i) for (let j = 0; j < sides; j++) { const a0 = (i - 1) * sides + j, a1 = (i - 1) * sides + (j + 1) % sides, b0 = a0 + sides, b1 = a1 + sides; index.push(a0, a1, b0, a1, b1, b0); }
    }
    this.raw.push({ pos, normal, color: col, mat, index, w, fine }); return this;
  }
  // Nappe de tissu : at(u, v) → [x, y, z] ; link(u, v) → [os, poids, os, poids]. v descend.
  sheet(color, nu, nv, place, link, { m = M.CLOTH, hem, fine = false } = {}) {
    const pos = [], normal = [], col = [], mat = [], w = [], index = [], c = rgb(color), h = hem === undefined ? c : rgb(hem);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, t = j / nv; pos.push(...place(u, t)); normal.push(0, 0, 0); const k = Math.max(0, t * 3 - 2); for (let q = 0; q < 3; q++) col.push(c[q] + (h[q] - c[q]) * k); mat.push(...m); w.push(typeof link === 'function' ? link(u, t) : [link, 1, link, 0]); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; index.push(a, b, a + 1, a + 1, b, b + 1); }
    const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3();
    for (let i = 0; i < index.length; i += 3) { const [a, b, d] = [index[i] * 3, index[i + 1] * 3, index[i + 2] * 3]; A.fromArray(pos, a); B.fromArray(pos, b).sub(A); C.fromArray(pos, d).sub(A); B.cross(C); for (const q of [a, b, d]) { normal[q] += B.x; normal[q + 1] += B.y; normal[q + 2] += B.z; } }
    for (let i = 0; i < normal.length; i += 3) { const l = Math.hypot(normal[i], normal[i + 1], normal[i + 2]) || 1; normal[i] /= l; normal[i + 1] /= l; normal[i + 2] /= l; }
    this.raw.push({ pos, normal, color: col, mat, index, w, fine }); return this;
  }
  // level : 0 de près, 1 à distance moyenne, 2 au loin (true vaut 1).
  geometry(level = 0) { const g = this.slices(level); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
  // La même construction, morceau par morceau : une pièce de chair par appel de next(), pour ne pas figer l'image.
  *slices(level = 0) {
    level = Number(level); const names = Object.keys(this.J), grow = [0, 0.18, 0.5][level], scale = [1, 1.9, 3.2][level], all = [];
    for (const p of this.patches) {
      const { under, ...opts } = p.opts, bare = level > 1 && p.parts.flat(3).some(q => RIGHT.test(q.bone)), cell = p.cell * (bare ? 2.3 : scale), small = q => (q.ripple ?? q.fold ?? q.rough) !== undefined && q.ra < cell * 1.5;
      for (const parts of level > 1 ? limbs(p.parts.filter(q => !small(q))) : [level ? p.parts.filter(q => !small(q)) : p.parts]) {
        const r = carve(parts, this.J, { ...opts, cell, grow: p.cell * grow, refine: !level, ao: level > 1 ? 0 : opts.ao }); all.push(under?.length ? hide(r, under) : r);
      }
      yield;
    }
    for (const r of this.raw) {
      if (level ? r.fine === true : r.fine === 'far') continue; const n = r.pos.length / 3; r.si = new Uint16Array(n * 4); r.sw = new Float32Array(n * 4);
      if (r.bone) { const b = names.indexOf(r.bone); if (b < 0) throw new Error('os inconnu : ' + r.bone); for (let i = 0; i < n; i++) { r.si[i * 4] = b; r.sw[i * 4] = 1; } }
      else r.w.forEach(([a, x, b, y], i) => { r.si[i * 4] = Math.max(0, names.indexOf(a)); r.sw[i * 4] = x; r.si[i * 4 + 1] = Math.max(0, names.indexOf(b)); r.sw[i * 4 + 1] = y; });
      all.push(level && r.fine === 'eye' ? swollen(r, [1, 1.35, 1.9][level]) : r);
    }
    const out = fuse(all); delete out.blend; return toGeometry(out);
  }
}

// Morceau détaché : les triangles du corps pesés d'abord sur les os voulus. Pas de nouvelle sculpture.
export function cutOut(geometry, bones, names) {
  const want = new Set(names.map(n => bones.indexOf(n))), si = geometry.attributes.skinIndex.array, idx = geometry.index.array, keep = [], map = new Map(), src = geometry.attributes, out = { position: [], normal: [], color: [], aMat: [], aWear: [] };
  const put = i => { if (!map.has(i)) { map.set(i, map.size); for (const k of Object.keys(out)) { const a = src[k]; for (let c = 0; c < a.itemSize; c++) out[k].push(a.array[i * a.itemSize + c]); } } return map.get(i); };
  for (let i = 0; i < idx.length; i += 3) if (want.has(si[idx[i] * 4]) && want.has(si[idx[i + 1] * 4]) && want.has(si[idx[i + 2] * 4])) keep.push(put(idx[i]), put(idx[i + 1]), put(idx[i + 2]));
  const g = new T.BufferGeometry(); for (const [k, a] of Object.entries(out)) g.setAttribute(k, new T.Float32BufferAttribute(a, src[k].itemSize)); g.setIndex(keep); return g;
}
