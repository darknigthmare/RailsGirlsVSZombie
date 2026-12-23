// Dernière retouche de la pose : la tête dessinée rejoint la sphère de tête de la simulation (src/sim/posture.js). Viser la tête qu'on voit, c'est la toucher.
// Le dos et le bassin font le chemin, jamais la tête seule ; dans la marge permise, rien ne bouge et la pose garde sa vie.
import * as T from 'three';
import { posture, headY, headZ } from '../../sim/posture.js';
import { headCentres, turned } from './fit.js';
const V = () => new T.Vector3(), H = V(), J = V(), A = V(), W = V(), FREE = 0.24, { min, max } = Math, clamp = (v, m) => (v > m ? m : v < -m ? -m : v);
const SKIP = new Set(['burrow', 'sand', 'disguise', 'still']);

// Position d'un point d'un os dans le repère du corps.
const at = (b, c, v) => { v.copy(c); for (let n = b; n && n.isBone; n = n.parent) v.multiply(n.scale).applyQuaternion(n.quaternion).add(n.position); return v; }, ZERO = V();
function middle(e, v) { v.set(0, 0, 0); let n = 0; for (const o of e.heads3) if (o.b.scale.x > 0.5) { v.add(at(o.b, o.c, W)); n++; } return n ? v.divideScalar(n) : null; }
// Milieu des sphères de tête encore debout, dans les unités du modèle.
function goal(e, v) {
  const f = e.foe, o = posture(f), kx = e.holder.scale.x, ky = e.holder.scale.y; let n = 0, r = 0; v.set(0, 0, 0);
  if (f.parts) { for (const p of f.parts) if (p.zone === 'head' && !p.off && p.id !== 'snout') { v.x += p.x; v.y += p.y; v.z += p.z; r += p.r; n++; } if (!n) return 0; v.divideScalar(n); r /= n; }
  else { v.set(0, headY(f, o), headZ(f, o)); r = f.head * 1.25; }
  if (f.parts) { v.y += o.y; v.z += o.z; } if (turned(e)) { v.x *= -1; v.z *= -1; } v.set(v.x / kx, v.y / ky, v.z / kx); return r / ky;
}
// legs : avant l'appui des pieds, le bassin peut monter ou descendre ; après, seul le dos corrige.
export function aim(e, dt, legs) {
  const f = e.foe, b = e.b; if (!e.s?.J || e.simple || e.plain || e.own?.pose || f.boss || SKIP.has(f.state) && f.act?.kind !== 'reveal' || !f.h || b.hips?.scale.x < 0.5) return; e.heads3 ??= headCentres(e); if (!e.heads3.length || !middle(e, H)) return;
  if (f.state === 'blink') dt = 0; const r = goal(e, A); if (!r) return; const fix = e.fix ??= { x: 0, y: 0, z: 0 }, spine = [b.spine, b.chest, b.neck].filter(Boolean), root = e.list[0]; if (!spine.length) return;
  if (legs) { const dx = A.x - H.x, dy = A.y - H.y, dz = A.z - H.z, d = Math.hypot(dx, dy, dz), k = max(0, 1 - FREE * r / (d || 1)), q = dt > 0 ? min(1, dt * 25) : 1; fix.x += (dx * k - fix.x) * q; fix.y += (dy * k - fix.y) * q; fix.z += (dz * k - fix.z) * q; fix.tx = H.x + fix.x; fix.ty = H.y + fix.y; fix.tz = H.z + fix.z; }
  if (fix.tx === undefined || Math.hypot(fix.tx - H.x, fix.ty - H.y, fix.tz - H.z) < 0.004) return; let turn = 0;
  for (let i = 0; i < 4; i++) {
    middle(e, H); let ex = fix.tx - H.x, ey = fix.ty - H.y, ez = fix.tz - H.z; if (Math.hypot(ex, ey, ez) < 0.004) break; if (legs) { const m = clamp(ey * 0.7, 0.25); root.position.y += m; ey -= m; }
    // Moindres carrés amortis sur la flexion de chaque vertèbre : rotation x d'un joint = (−z, y) à la tête.
    let yy = 2e-3, zz = 2e-3, yz = 0; const L = spine.map(s => { at(s, ZERO, J); const y = H.y - J.y, z = H.z - J.z; yy += z * z; zz += y * y; yz -= y * z; return [s, y, z]; }), det = yy * zz - yz * yz, u = (zz * ey - yz * ez) / det, v = (yy * ez - yz * ey) / det;
    for (const [s, y, z] of L) { const a = clamp(-z * u + y * v, 0.3); s.rotation.x += a; turn += a; s.rotation.z += clamp(-ex / L.length / max(0.15, y), 0.12) * (y > 0.15 ? 1 : 0); }
  }
  // Le regard reste où il était, sans défaire le chemin parcouru.
  if (b.head && Math.abs(turn) > 0.01) b.head.rotation.x -= clamp(turn * 0.45, 0.45);
}
