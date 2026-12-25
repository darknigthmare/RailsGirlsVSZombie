// Occlusion grossière : les gros volumes pleins (immeubles, murs) sont dessinés par le processeur dans une image de profondeur minuscule, puis on y teste la boîte des autres objets.
// Tout est prudent : un volume ne masque que les cases qu'il couvre entièrement, et un objet n'est masqué que si toutes ses cases le sont. Pur, sans carte graphique.
import * as T from 'three';

const W = 96, H = 54, v = new T.Vector4(), m = new T.Matrix4();
export class Occlusion {
  constructor() { this.depth = new Float32Array(W * H); this.boxes = []; this.count = 0; this.on = false; }
  // boxes : [{ matrix, size: [l, h, p], owner? }] en mètres. owner : objet qui les porte ; caché ou déplacé, ses volumes suivent. On rétrécit d'un rien pour rester prudent.
  // Un objet cloné recopie ses données en JSON : la matrice n'est alors plus qu'une liste de nombres, que l'on accepte aussi.
  set(boxes) { const M = b => new T.Matrix4().fromArray(b.matrix.elements); this.boxes = boxes.map(b => ({ m: M(b), local: b.owner ? M(b) : null, owner: b.owner, h: b.size.map(s => s / 2 - 0.05) })); }
  // Dessine les volumes vus de la caméra. La profondeur gardée est la plus lointaine du volume dans chaque case : jamais trop optimiste.
  draw(camera, max = 24) {
    this.depth.fill(1e9); this.count = 0; m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); this.vp = m.clone(); const c = camera.matrixWorld.elements; if (!this.boxes.length) { this.on = false; return; }
    const near = this.boxes.filter(b => { for (let o = b.owner; o; o = o.parent) if (!o.visible) return false; if (b.owner) b.m.multiplyMatrices(b.owner.matrixWorld, b.local); return true; }).map(b => [b, Math.hypot(b.m.elements[12] - c[12], b.m.elements[13] - c[13], b.m.elements[14] - c[14]) / Math.max(...b.h)]).sort((a, b) => a[1] - b[1]).slice(0, max); for (const [b] of near) this.box(b); this.on = this.count > 0;
  }
  box({ m: at, h }) {
    const P = []; for (let i = 0; i < 8; i++) { v.set(i & 1 ? h[0] : -h[0], i & 2 ? h[1] : -h[1], i & 4 ? h[2] : -h[2], 1).applyMatrix4(at).applyMatrix4(this.vp); if (v.w < 0.2) return; P.push([(v.x / v.w * 0.5 + 0.5) * W, (v.y / v.w * 0.5 + 0.5) * H, v.w]); } // à cheval sur la caméra : on renonce
    // Silhouette : enveloppe convexe des huit coins ; profondeur : celle du coin le plus éloigné (prudent, et exact pour un mur vu de loin).
    const pts = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = l => { const s = []; for (const p of l) { while (s.length > 1 && cross(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p); } s.pop(); return s; }, hull = [...half(pts), ...half([...pts].reverse())];
    if (hull.length < 3) return; let far = 0, y0 = 1e9, y1 = -1e9; for (const p of P) { far = Math.max(far, p[2]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const span = y => { let a = 1e9, b = -1e9; for (let i = 0; i < hull.length; i++) { const p = hull[i], q = hull[(i + 1) % hull.length]; if ((p[1] <= y) === (q[1] <= y)) continue; const x = p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]); a = Math.min(a, x); b = Math.max(b, x); } return [a, b]; };
    for (let j = Math.max(0, Math.ceil(y0)); j < Math.min(H, Math.floor(y1)); j++) { const [a0, b0] = span(j + 1e-4), [a1, b1] = span(j + 1 - 1e-4), x0 = Math.max(0, Math.ceil(Math.max(a0, a1))), x1 = Math.min(W, Math.floor(Math.min(b0, b1))); for (let i = x0; i < x1; i++) { const k = j * W + i; if (far < this.depth[k]) { this.depth[k] = far; this.count++; } } }
  }
  // Une sphère du monde est-elle entièrement derrière les volumes ?
  hides(x, y, z, r) {
    if (!this.on) return false; const e = this.vp.elements, w = e[3] * x + e[7] * y + e[11] * z + e[15], d = w - r; if (d < 0.5) return false; const sx = Math.hypot(e[0], e[4], e[8]) * r / d, sy = Math.hypot(e[1], e[5], e[9]) * r / d, cx = (e[0] * x + e[4] * y + e[8] * z + e[12]) / w, cy = (e[1] * x + e[5] * y + e[9] * z + e[13]) / w;
    const x0 = Math.floor((cx - sx) * 0.5 * W + W / 2), x1 = Math.ceil((cx + sx) * 0.5 * W + W / 2), y0 = Math.floor((cy - sy) * 0.5 * H + H / 2), y1 = Math.ceil((cy + sy) * 0.5 * H + H / 2); if (x1 <= 0 || y1 <= 0 || x0 >= W || y0 >= H) return false; // hors champ : l'autre test s'en charge
    for (let j = Math.max(0, y0); j < Math.min(H, y1); j++) for (let i = Math.max(0, x0); i < Math.min(W, x1); i++) if (this.depth[j * W + i] > d) return false; return true;
  }
}
// Volumes pleins relevés par Kit (voir kit.js) ou posés par la carte : root.userData.occluders ou un objet marqué userData.occluder = [l, h, p].
const SELF = new T.Matrix4();
export function occludersOf(root) { const out = []; root.updateWorldMatrix(true, true); root.traverse(o => { if (o.userData.occluder) out.push({ owner: o, matrix: SELF, size: o.userData.occluder }); for (const b of o.userData.occluders ?? []) out.push({ owner: o, matrix: b.matrix, size: b.size }); }); return out; }
