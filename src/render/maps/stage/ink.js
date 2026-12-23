// Petit atelier des décors ajoutés : deux matières seulement (peinte et lumineuse), la teinte passe dans les sommets. Un groupe coûte donc deux appels de dessin, quel que soit son détail.
import * as T from 'three';
import { glow, pbr } from '../../env.js';
import { Kit } from '../../kit.js';

export const mats = () => { const light = glow(0xffffff, 1); light.vertexColors = true; return { paint: pbr({ color: 0xffffff, roughness: 0.78, metalness: 0.1, vertexColors: true, side: T.DoubleSide }, { scale: 2, bump: 0.012, vary: 0.45, grime: 0.55 }), light }; };
const C = new T.Color();
export class Ink {
  constructor(M) { this.M = M; this.kit = new Kit(); this.lamps = []; this.n = { paint: 0, light: 0 }; this.place = null; }
  // Une partie du même groupe : ses propres voyants et sa propre place, mais les mêmes dessins.
  part() { const k = Object.create(this); k.lamps = []; k.place = null; return k; }
  at(x, y, z, ry = 0, s = 1) { this.place = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s)); return this; }
  // c : couleur 0xrrggbb, ou [couleur, puissance] pour une pièce qui éclaire.
  put(c, f) {
    const lit = Array.isArray(c), m = lit ? this.M.light : this.M.paint; f(m); const g = this.kit.sets.get(m).at(-1), n = g.attributes.position.count, a = new Float32Array(n * 3); C.set(lit ? c[0] : c); if (lit) C.multiplyScalar(c[1]); for (let i = 0; i < n; i++) C.toArray(a, i * 3);
    g.setAttribute('color', new T.BufferAttribute(a, 3)); if (this.place) g.applyMatrix4(this.place); if (lit) { this.last = [this.n.light, n]; this.n.light += n; } else this.n.paint += n; return this;
  }
  box(c, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { return this.put(c, m => this.kit.box(m, w, h, d, x, y, z, rx, ry, rz, 0)); }
  rod(c, r, l, x, y, z, rx = 0, ry = 0, rz = 0, r2 = r, seg = 8) { return this.put(c, m => this.kit.add(new T.CylinderGeometry(r2, r, l, seg), m, x, y, z, rx, ry, rz)); }
  add(c, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { return this.put(c, m => this.kit.add(g, m, x, y, z, rx, ry, rz, sx, sy, sz)); }
  ball(c, r, x, y, z, sx = 1, sy = 1, sz = 1) { return this.add(c, new T.SphereGeometry(r, 10, 7), x, y, z, 0, 0, 0, sx, sy, sz); }
  tube(c, pts, r = 0.03, seg = 10) { return this.put(c, m => this.kit.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), seg, r, 5), m)); }
  // Voyant réglable : garde sa plage de sommets. set(i, force, couleur).
  lamp(hex, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { this.box([hex, 1], w, h, d, x, y, z, rx, ry, rz); this.lamps.push({ hex, at: this.last, k: 1 }); return this.lamps.length - 1; }
  set(i, k, hex = this.lamps[i]?.hex) { const l = this.lamps[i]; if (!l || (l.k === k && l.now === hex)) return; l.k = k; l.now = hex; C.set(hex).multiplyScalar(k); const a = this.colors; for (let j = l.at[0]; j < l.at[0] + l.at[1]; j++) a.setXYZ(j, C.r, C.g, C.b); a.needsUpdate = true; }
  // Voyant absent : ses sommets se replient en un point. Un trait non gravé ne se voit pas, il ne devient pas noir.
  hide(i, off) { const l = this.lamps[i]; if (!l || !!l.off === off) return; l.off = off; const p = this.glow.geometry.attributes.position, a = p.array, s = l.at[0] * 3, n = l.at[1] * 3; l.shape ??= a.slice(s, s + n); for (let j = 0; j < n; j++) a[s + j] = l.shape[off ? j % 3 : j]; p.needsUpdate = true; }
  done(name) {
    const g = new T.Group(); this.kit.build(g); g.name = name; this.group = g; this.glow = g.children.find(m => m.material === this.M.light); this.colors = this.glow?.geometry.attributes.color; for (const m of g.children) if (m.material === this.M.paint) { m.geometry.computeBoundingBox(); if (m.geometry.boundingBox.max.y < 0.35) m.castShadow = false; }
    return g;
  }
}
// Pièces qui reviennent.
export const RUST = 0x6d3b22, IRON = 0x33363c, WOOD = 0x5a3d26, SACK = 0x6a5c3c, CLOTH = 0x8f8877, STONE = 0x77736b, BONE = 0xb9ad92, BLACK = 0x101113, STEEL = 0x8d9096, RED = 0x8a1f18, GOLD = 0xb98a3a, HOT = 0xff7a2a;
export const sacks = (k, n, x = 0, z = 0, rows = 2) => { for (let r = 0; r < rows; r++) for (let i = 0; i < n - r; i++) k.ball(SACK, 0.24, x + (i - (n - r - 1) / 2) * 0.44, 0.13 + r * 0.22, z + (i % 2) * 0.05, 1.1, 0.58, 0.8); };
export const drum = (k, c, x, z, fire = 0) => { k.rod(c, 0.29, 0.86, x, 0.43, z, 0, 0, 0, 0.29, 12); for (const y of [0.05, 0.43, 0.82]) k.rod(IRON, 0.31, 0.04, x, y, z, 0, 0, 0, 0.31, 12); if (fire) k.rod([HOT, fire], 0.24, 0.05, x, 0.86, z, 0, 0, 0, 0.2, 10); };
export const candle = (k, x, z, h = 0.2, y = 0) => { k.rod(0xcfc3a0, 0.035, h, x, y + h / 2, z, 0, 0, 0, 0.03, 6); return k.lamp(0xffb35a, 0.03, 0.07, 0.03, x, y + h + 0.04, z); };
export const body = (k, x, z, ry = 0) => { const c = Math.cos(ry), s = Math.sin(ry), at = (u, v) => [x + c * u + s * v, z - s * u + c * v]; for (const [v, r, w] of [[-0.68, 0.14, 1], [-0.3, 0.2, 1.35], [0.1, 0.19, 1.25], [0.5, 0.15, 1.1], [0.82, 0.13, 1]]) { const [a, b] = at(0, v); k.ball(CLOTH, r, a, 0.1, b, w, 0.75, 1.75); } for (const v of [-0.45, 0.3]) { const [a, b] = at(0, v); k.box(WOOD, 0.56, 0.03, 0.05, a, 0.23, b, 0, ry, 0); } };
export const board = (k, c, w, h, y = 1.7, back = BLACK) => { for (const e of [-1, 1]) k.rod(c, 0.045, y + h / 2, e * (w / 2 - 0.1), (y + h / 2) / 2, -0.07); k.box(c, w + 0.12, h + 0.12, 0.07, 0, y, -0.03); k.box(back, w, h, 0.05, 0, y, 0.02); };
export const post = (k, c, h, x = 0, z = 0) => { k.rod(c, 0.06, h, x, h / 2, z, 0, 0, 0, 0.045); k.rod(IRON, 0.2, 0.08, x, 0.04, z); };
