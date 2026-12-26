// Sonde : où finit la machine ? Sert aux livrées et aux évolutions pour poser leurs pièces sur la carrosserie.
import * as T from 'three';
import { Pieces } from './blueprint.js';

// Rayons lancés sur les pièces déjà posées, blindage mobile compris. top(x, z) : hauteur du dessus ; side(s, y, z) : flanc ; front et back(x, y) : nez et arrière.
export function probe(b, kinds = ['plate', 'engine', 'kick', 'spin', 'step', 'mag', 'pump', 'break']) {
  const list = [], read = (sets, owner, m) => { for (const [role, gs] of sets) if (!/^(g:|glass|ghost)/.test(role)) for (const o of gs) { const p = (m ? o.clone().applyMatrix4(m) : o).attributes.position.array; for (let i = 0; i < p.length; i += 9) { const t = p.subarray(i, i + 9); t.owner = owner; list.push(t); } } };
  read(b.sets, null); for (const p of b.moving) if (kinds.includes(p.type)) { p.pose = new T.Matrix4().compose(new T.Vector3(...p.at), new T.Quaternion().setFromEuler(new T.Euler(...(p.tilt ?? [0, 0, 0]))), new T.Vector3(1, 1, 1)); read(p.k.sets, p, p.pose); }
  let owner = null;
  // Le rayon suit l'axe a ; u et v sont les deux autres axes.
  const cast = (a, sign, pu, pv, ok = () => true) => {
    const u = (a + 1) % 3, v = (a + 2) % 3; let best = null;
    for (const t of list) {
      const x0 = t[u] - pu, y0 = t[v] - pv, x1 = t[3 + u] - pu, y1 = t[3 + v] - pv, x2 = t[6 + u] - pu, y2 = t[6 + v] - pv, p = x0 * y1 - x1 * y0, q = x1 * y2 - x2 * y1, r = x2 * y0 - x0 * y2;
      if ((p < 0 || q < 0 || r < 0) && (p > 0 || q > 0 || r > 0)) continue; const d = p + q + r; if (Math.abs(d) < 1e-9) continue; const h = (q * t[a] + r * t[3 + a] + p * t[6 + a]) / d; if (ok(h) && (best === null || h * sign > best * sign)) { best = h; owner = t.owner; }
    } return best;
  };
  return { get owner() { return owner; }, top: (x, z, cap = 1.6, or = 0.73) => cast(1, 1, z, x, h => h < cap) ?? or, side: (s, y, z, or = 1.25) => cast(0, s, y, z) ?? s * or, front: (x, y, or = -0.85) => cast(2, -1, x, y) ?? or, back: (x, y, or = 1.16) => cast(2, 1, x, y) ?? or,
    // Rayon plein autour de l'axe (x, y) à la profondeur z, vu de quatre côtés.
    radius(x, y, z, or = 0.04) { const v = [cast(0, 1, y, z), cast(0, -1, y, z)].map(h => (h === null ? 0 : Math.abs(h - x))).concat([cast(1, 1, z, x), cast(1, -1, z, x)].map(h => (h === null ? 0 : Math.abs(h - y)))).filter(h => h > 0.008).sort((p, q) => p - q); return v[Math.floor((v.length - 1) / 2)] ?? or; },
    // Pose un ornement sur la pièce touchée par le dernier rayon : il tombe avec sa tôle de blindage.
    stick(run) { const k = new Pieces(), back = owner?.pose.clone().invert(); run(k); for (const [role, gs] of k.sets) for (const g of gs) (owner ? owner.k : b).add(back ? g.applyMatrix4(back) : g, role); } };
}
