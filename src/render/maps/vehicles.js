// Un seul parc de véhicules pour toutes les cartes, Grand Siège compris : carrosserie tendue entre des couples, verrière en retrait, ailes, optiques, roues, rouille au bas de caisse.
// Tout est dessiné avec la palette de la carte (paint, glass, rubber, steel, dark, rust, lampOff, tail) : aucun appel de dessin en plus. L'avant regarde −x (voitures) ou +x (camions).
import * as T from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit } from '../kit.js';

// Coque : couples [x, demi-largeur, bas, épaule, haut]. Section : bas rentré, flanc bombé, arête d'épaule, dessus légèrement cintré.
function shell(ribs, crown = 0.03, crease = 0.5) {
  const pos = [], ring = ([x, w, y0, y1, y2]) => { const half = [[w * 0.9, y0], [w, y0 + (y1 - y0) * 0.45], [w * 0.985, y1], [w * 0.86, y2 - 0.015], [w * 0.45, y2 + crown * 0.8]]; return [...half.map(([z, y]) => [x, y, z]), [x, y2 + crown, 0], ...half.reverse().map(([z, y]) => [x, y, -z])]; };
  const R = ribs.map(ring), n = R[0].length; for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < n - 1; j++) { const [a, b, c, d] = [R[i][j], R[i + 1][j], R[i + 1][j + 1], R[i][j + 1]]; pos.push(...a, ...b, ...c, ...a, ...c, ...d); }
  for (const [r, f] of [[R[0], 1], [R.at(-1), 0]]) for (let j = 1; j < n - 1; j++) pos.push(...r[0], ...(f ? r[j] : r[j + 1]), ...(f ? r[j + 1] : r[j]));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); return toCreasedNormals(g, crease);
}
// Tronc de pyramide : verrière. a, b : bas ; c, d : haut (x avant, x arrière) ; w0, w1 : demi-largeurs.
function wedge(a, b, c, d, y0, y1, w0, w1) {
  const p = [[a, y0, w0], [b, y0, w0], [d, y1, w1], [c, y1, w1], [a, y0, -w0], [b, y0, -w0], [d, y1, -w1], [c, y1, -w1]], pos = []; for (const f of [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7]]) for (const i of [0, 1, 2, 0, 2, 3]) pos.push(...p[f[i]]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
// Une palette de carte ne contient pas toujours les optiques : on prend alors la matière la plus proche.
const full = M => ({ glass: M.glass, rubber: M.rubber, steel: M.steel, dark: M.dark, rust: M.rust ?? M.dark, burnt: M.burnt ?? M.dark, wood: M.wood ?? M.dark, hazard: M.hazard, lampOff: M.lampOff ?? M.white ?? M.steel, tail: M.tail ?? M.red ?? M.dark, yellow: M.yellow ?? M.amber ?? M.rust ?? M.dark });
const TYRE = [[0.6, -0.42], [0.86, -0.5], [1, -0.34], [1, 0.34], [0.86, 0.5], [0.6, 0.42]], DISH = [[0.66, 0.44], [0.6, 0.47], [0.52, 0.24], [0.3, 0.3], [0, 0.32]];
// Roue : pneu à épaules, jante creuse et moyeu. r : rayon, w : largeur, side : ±1 vers l'extérieur. flat : pneu à plat ; bare : jante seule (carcasse brûlée).
export function wheel(k, M, x, y, z, r, w, { side = 1, flat = false, bare = false, rim = M.steel } = {}) {
  if (!bare) k.add(new T.LatheGeometry(TYRE.map(([a, b]) => new T.Vector2(a * r, b * w)), 14).rotateX(Math.PI / 2), M.rubber, x, flat ? y - r * 0.14 : y, z, 0, 0, 0, flat ? 1.06 : 1, flat ? 0.86 : 1, 1);
  k.add(new T.LatheGeometry(DISH.map(([a, b]) => new T.Vector2(a * r, b * w)), 12).rotateX(Math.PI / 2).rotateY(side > 0 ? 0 : Math.PI), rim, x, y, z); k.add(new T.CylinderGeometry(r * 0.13, r * 0.2, w * 0.24, 6).rotateX(Math.PI / 2 * side), M.dark, x, y, z + side * w * 0.36);
}
const fold = (k, x, z, ry, roll, lift, make) => {
  const g = new Kit(); make(g); const at = new T.Matrix4().compose(new T.Vector3(x, roll ? lift : 0, z), new T.Quaternion().setFromEuler(new T.Euler(roll, ry, 0, 'YXZ')), new T.Vector3(1, 1, 1));
  for (const [m, list] of g.sets) { for (const geo of list) geo.applyMatrix4(at); k.sets.set(m, [...(k.sets.get(m) ?? []), ...list]); }
};
// Berline, break, pick-up : a, b = pied de la verrière ; c, d = pavillon.
const KINDS = { sedan: [-0.98, 1.5, -0.32, 0.82], wagon: [-0.98, 2.0, -0.34, 1.72], pickup: [-0.98, 0.72, -0.36, 0.52] };
// Voiture de 4,4 m, avant vers −x, posée au sol. kind : sedan, wagon, pickup, ou rien pour que la place décide. roll : retournée. burnt : carcasse brûlée, vitres parties.
export function car(k, palette, x, z, ry, paint, { roll = 0, burnt = false, kind = null } = {}) {
  const M = full(palette);
  const v = Math.abs(Math.sin(x * 12.99 + z * 78.23) * 43758.5) % 1; kind ??= v < 0.5 ? 'sedan' : v < 0.78 ? 'wagon' : 'pickup'; const [a, b, c, d] = KINDS[kind], body = burnt ? M.burnt : paint, black = burnt ? M.burnt : M.dark, chrome = burnt ? M.rust : M.steel;
  fold(k, x, z, ry, roll, 0.75, g => {
    g.add(shell([[-2.2, 0.66, 0.34, 0.6, 0.66], [-2.1, 0.79, 0.3, 0.68, 0.76], [-1.7, 0.86, 0.29, 0.74, 0.85], [-0.95, 0.885, 0.28, 0.8, 0.94], [0.2, 0.89, 0.28, 0.82, 0.955], [1.4, 0.885, 0.28, 0.83, 0.965], [2, 0.84, 0.31, 0.82, 0.94], [2.2, 0.72, 0.38, 0.74, 0.84]]), body);
    // Verrière, montants, pavillon.
    if (!burnt) g.add(wedge(a, b, c, d, 0.93, 1.4, 0.745, 0.585), M.glass); else g.box(M.dark, b - a - 0.5, 0.05, 1.3, (a + b) / 2, 0.97, 0, 0, 0, 0, 0);
    g.add(shell([[c - 0.08, 0.56, 1.385, 1.4, 1.41], [c + 0.1, 0.625, 1.38, 1.41, 1.44], [d - 0.1, 0.625, 1.38, 1.41, 1.44], [d + 0.07, 0.57, 1.385, 1.4, 1.41]], 0.025, 0.7), body);
    for (const s of [-1, 1]) {
      const bar = (x0, x1, r = 0.034) => { const l = Math.hypot(x1 - x0, 0.47, 0.16); g.add(new T.BoxGeometry(r * 2.4, l, r * 1.6), body, (x0 + x1) / 2, 1.165, s * 0.668, s * -0.33, 0, Math.atan2(x0 - x1, 0.47)); }; bar(a, c); bar(b, d, 0.05); bar(0.22, 0.24, 0.028); if (kind === 'wagon') bar(1.2, 1.18, 0.028);
      // Flanc : passages de roue sombres, lèvre d'aile, portes, poignées, baguette, bas de caisse rouillé.
      for (const wx of [-1.4, 1.36]) { g.add(new T.CircleGeometry(0.4, 14), M.rubber, wx, 0.36, s * 0.893, 0, s > 0 ? 0 : Math.PI, 0); g.add(new T.TorusGeometry(0.41, 0.032, 4, 10, Math.PI), body, wx, 0.36, s * 0.885); wheel(g, M, wx, 0.32, s * 0.845, 0.32, 0.23, { side: s, flat: v > 0.35 && wx > 0 && s > 0, bare: burnt && (wx > 0 || s > 0), rim: chrome }); }
      for (const dx of [-0.88, 0.22, ...(kind === 'pickup' ? [] : [1.02])]) g.box(M.rubber, 0.016, 0.5, 0.012, dx, 0.66, s * 0.893, 0, 0, 0, 0); g.box(chrome, 1.9, 0.022, 0.016, 0.05, 0.6, s * 0.897, 0, 0, 0, 0); for (const dx of [0.08, 0.9]) g.box(chrome, 0.15, 0.026, 0.03, dx, 0.79, s * 0.896, 0, 0, 0, 0);
      g.box(M.rust, 1.86, 0.1, 0.02, -0.02, 0.32, s * 0.875, s * -0.12, 0, 0, 0); if (!burnt || s > 0) g.box(black, 0.13, 0.12, 0.17, a + 0.24, 1.02, s * 0.9, 0, s * 0.2, 0, 0.02);
      // Optiques : cuvelage, phare, clignotant, feux arrière.
      g.box(black, 0.06, 0.2, 0.42, -2.13, 0.61, s * 0.52, 0, s * -0.12, 0.2, 0); g.box(burnt ? M.rubber : M.lampOff, 0.06, 0.145, 0.3, -2.155, 0.615, s * 0.49, 0, s * -0.12, 0.2, 0); g.box(burnt ? M.rubber : M.yellow, 0.05, 0.1, 0.07, -2.13, 0.6, s * 0.71, 0, s * -0.3, 0.2, 0); g.box(burnt ? M.rubber : M.tail, 0.05, 0.14, 0.3, 2.175, 0.68, s * 0.54, 0, s * 0.16, -0.12, 0);
    }
    // Calandre, pare-chocs, plaques, jointures du capot ; porte rapportée sur une voiture sur deux.
    g.box(M.rubber, 0.05, 0.17, 0.62, -2.19, 0.6, 0, 0, 0, 0.12, 0); for (const y of [0.56, 0.61, 0.66]) g.box(chrome, 0.05, 0.014, 0.6, -2.205, y, 0, 0, 0, 0, 0); for (const e of [-1, 1]) { g.box(chrome, 0.13, 0.13, 1.56, e * 2.24, 0.42, 0, 0, 0, 0, 0.035); g.box(M.rubber, 0.05, 0.05, 1.5, e * 2.3, 0.43, 0, 0, 0, 0, 0); g.box(burnt ? M.rust : M.lampOff, 0.02, 0.1, 0.4, e * 2.32, 0.47, 0, 0, 0, 0, 0); }
    for (const s of [-1, 1]) g.box(M.rubber, 0.98, 0.014, 0.014, -1.5, 0.862, s * 0.62, 0, 0, 0.13, 0); if (v < 0.45 && !burnt) g.box(M.rust, v < 0.25 ? 1.07 : 0.77, 0.44, 0.02, v < 0.25 ? -0.33 : 0.62, 0.62, 0.884, 0, 0, 0, 0);
    if (kind === 'pickup') { g.box(M.rubber, 1.3, 0.02, 1.36, 1.42, 1.0, 0, 0, 0, 0, 0); for (const s of [-1, 1]) g.box(body, 1.4, 0.14, 0.09, 1.42, 1.02, s * 0.76, 0, 0, 0, 0.02); g.box(body, 0.09, 0.14, 1.5, 2.1, 1.02, 0, 0, 0, 0, 0.02); g.box(M.wood, 0.9, 0.24, 0.6, 1.3, 1.12, 0.2, 0, 0.3, 0, 0); }
  });
}
// Cabine avancée de poids lourd, avant vers +x : 1,9 m de long, face avant en x. w : largeur, base : hauteur du plancher.
export function cab(k, palette, x, paint, { w = 2.2, base = 0.75, h = 1.85, burnt = false } = {}) {
  const M = full(palette), body = burnt ? M.burnt : paint, chrome = burnt ? M.rust : M.steel, z = w / 2, s = new T.Shape(); [[-1.85, 0], [-0.06, 0], [0, 0.1], [0, h * 0.42], [-0.26, h * 0.93], [-0.42, h], [-1.78, h], [-1.85, h * 0.95]].forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); s.closePath();
  k.add(new T.ExtrudeGeometry(s, { depth: w - 0.18, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.09, bevelSegments: 2 }), body, x - 0.05, base, -z + 0.09);
  const tilt = Math.atan2(0.26, h * 0.51), pane = burnt ? M.rubber : M.glass; k.box(M.rubber, 0.03, h * 0.5, w - 0.22, x - 0.12, base + h * 0.68, 0, 0, 0, tilt, 0); k.box(pane, 0.04, h * 0.43, w - 0.34, x - 0.105, base + h * 0.68, 0, 0, 0, tilt, 0); k.box(body, 0.05, h * 0.45, 0.05, x - 0.09, base + h * 0.68, 0, 0, 0, tilt, 0); k.box(M.dark, 0.34, 0.05, w - 0.1, x - 0.2, base + h * 0.97, 0, 0, 0, -0.35, 0);
  k.box(M.rubber, 0.05, h * 0.26, w * 0.56, x + 0.005, base + h * 0.22, 0, 0, 0, 0, 0); for (let i = 0; i < 4; i++) k.box(chrome, 0.05, 0.03, w * 0.54, x + 0.025, base + h * (0.13 + i * 0.06), 0, 0, 0, 0, 0); k.box(chrome, 0.2, 0.28, w + 0.06, x + 0.06, base - 0.1, 0, 0, 0, 0, 0.05); k.box(M.hazard ?? M.dark, 0.02, 0.1, w * 0.7, x + 0.17, base - 0.12, 0, 0, 0, 0, 0);
  for (const e of [-1, 1]) {
    k.box(M.dark, 0.06, 0.24, 0.42, x + 0.01, base + 0.18, e * (z - 0.3), 0, 0, 0, 0); k.box(burnt ? M.rubber : M.lampOff, 0.05, 0.17, 0.3, x + 0.035, base + 0.18, e * (z - 0.32), 0, 0, 0, 0); k.box(burnt ? M.rubber : M.yellow, 0.05, 0.1, 0.08, x + 0.03, base + 0.18, e * (z - 0.09), 0, 0, 0, 0);
    k.box(M.rubber, 0.86, h * 0.4, 0.02, x - 0.98, base + h * 0.69, e * (z + 0.002), 0, 0, 0, 0); k.box(pane, 0.78, h * 0.34, 0.03, x - 0.98, base + h * 0.69, e * (z + 0.004), 0, 0, 0, 0); for (const dx of [-0.5, -1.48]) k.box(M.rubber, 0.018, h * 0.82, 0.012, x + dx, base + h * 0.47, e * (z + 0.004), 0, 0, 0, 0); k.box(chrome, 0.2, 0.035, 0.04, x - 1.32, base + h * 0.42, e * (z + 0.02), 0, 0, 0, 0);
    k.box(M.dark, 0.8, 0.06, 0.24, x - 0.95, base - 0.24, e * (z - 0.06), 0, 0, 0, 0); k.box(M.rust, 1.7, 0.1, 0.02, x - 0.95, base + 0.07, e * (z + 0.004), 0, 0, 0, 0); k.box(M.dark, 0.05, 0.42, 0.2, x - 0.22, base + h * 0.72, e * (z + 0.24), 0, e * 0.15, 0, 0); k.rod(M.dark, 0.018, 0.3, x - 0.24, base + h * 0.88, e * (z + 0.1), Math.PI / 2, 0, 0, 0.018, 4);
  }
  k.rod(chrome, 0.07, h + 0.7, x - 1.98, base + h * 0.55, z - 0.2, 0, 0, 0, 0.07, 8); for (const e of [-0.5, 0, 0.5]) k.box(burnt ? M.rubber : M.yellow, 0.1, 0.05, 0.12, x - 0.55, base + h + 0.05, e, 0, 0, 0, 0);
}
