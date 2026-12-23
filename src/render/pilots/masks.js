// Patrons : fonctions de coupe, négatives dans l'étoffe, en mètres sur le corps de référence.
import { smooth, WRIST } from './body.js';
const g = x => Math.exp(-x * x);
// Encolures : hauteur du bord selon l'écart au milieu. d : profondeur (hauteur du point bas).
export const NECKS = {
  montant: () => 1.449, rond: (x, d = 1.382) => d + 5.5 * x * x, v: (x, d = 1.30) => d + 1.95 * x, large: (x, d = 1.35) => d + 4.5 * x * x, coeur: (x, d = 1.262) => d + 0.026 * g((x - 0.068) / 0.036) - 0.03 * smooth(0.1, 0.14, x), droit: (x, d = 1.288) => d - 0.02 * smooth(0.1, 0.14, x),
  carre: (x, d = 1.305) => d + 1.1 * smooth(0.074, 0.088, x) * 0.14, bateau: (x, d = 1.338) => d - 0.05 * smooth(0.1, 0.16, x), goutte: () => 1.449, licou: (x, d = 1.30) => d + 2.3 * x, plongeant: (x, d = 1.2) => d + 2.2 * Math.max(0, x - 0.008)
};
const NO_STRAP = { coeur: 1, droit: 1, bateau: 1 };
export const strapless = n => !!NO_STRAP[n];
// Haut du corps. sleeve : null sans manches, sinon longueur de manche ; back : hauteur du bord dans le dos ; low : bas ; tip : pointe devant.
export function top({ neck = 'rond', d, back, sleeve = null, low = 1.0, tip = 0, tipB = 0, arm = 0, holes = [], open = 0, side = 0 } = {}) {
  const N = NECKS[neck], bk = back ?? (NO_STRAP[neck] ? 1.262 : 1.402), halter = neck === 'licou' || neck === 'goutte';
  return q => {
    const f = smooth(-0.045, -0.008, q.z), over = q.ax > 0.2, B = NO_STRAP[neck] ? bk - 0.012 * smooth(0.08, 0.13, q.ax) : bk < 1.36 ? bk + 1.7 * Math.max(0, q.ax - 0.03) * (halter ? 0 : 1) : bk + 5 * q.ax * q.ax * (neck === 'montant' ? 0 : 1);
    let m = q.y - (N(q.ax, d) * f + (neck === 'montant' && back === undefined ? 1.449 : B) * (1 - f));
    if (sleeve === null) m = Math.max(m, q.arm + arm); else m = Math.max(m, Math.min(q.arm, q.u - sleeve));
    if (halter) m = Math.max(m, q.y > 1.2 ? (q.ax - (q.z > -0.02 ? 0.05 + Math.max(0, 1.402 - q.y) * 0.62 : q.y > 1.4 ? 0.09 : 0.2)) * 0.85 : -1);
    if (!over) m = Math.max(m, low - (q.z > 0 ? tip * smooth(0.075, 0, q.ax) : tipB * smooth(0.08, 0, q.ax)) + side * smooth(0.06, 0.14, q.ax) - q.y);
    if (open && q.z > 0 && !over) m = Math.max(m, open * (typeof open === 'number' ? 1 : 1) - q.ax);
    for (const h of holes) m = Math.max(m, hole(q, h)); return m;
  };
}
// Découpe elliptique : [côté f/b/s, x, y, rx, ry].
export const hole = (q, [s, x, y, rx, ry]) => { if (s === 'f' && q.z < 0.01 || s === 'b' && q.z > -0.01 || q.ax > 0.2) return -1; const u = s === 's' ? (q.z - x) : q.ax - x, k = Math.hypot(u / rx, (q.y - y) / ry); return s === 's' && q.ax < 0.09 ? -1 : (1 - k) * Math.min(rx, ry); };
// Culotte ou bas de body : cut 0 (short) à 1 (très échancré) ; back : couverture arrière.
export const brief = ({ waist = 0.96, cut = 0.5, back = 0.5, dip = 0 } = {}) => q => { const h = q.z > -0.01 ? 0.818 + (0.12 + cut * 0.82) * Math.max(0, q.ax - 0.022) : 0.808 + (0.06 + (1 - back) * 0.62) * Math.max(0, q.ax - 0.018) + 0.35 * cut * Math.max(0, q.ax - 0.1), l = q.ax < 0.024 ? Math.min(h, 0.782 + q.ax * 0.7) : h; return Math.max(q.y - waist - (q.z > 0 ? -dip * smooth(0.09, 0, q.ax) : 0), l - q.y, (q.ax - 0.19) * 2); };
// Jambes : entre deux hauteurs. rise : taille.
export const legs = ({ rise = 1.0, low = 0.1, dip = 0, tilt = 0 } = {}) => q => Math.max(q.y - rise + (q.z > 0 ? dip : -dip) * smooth(0.1, 0, q.ax), low + tilt * q.z - q.y, (q.ax - 0.2) * 2);
export const oneLeg = (s, m) => q => q.part === 1 ? 9 : Math.max(m(q), -q.x * s);
export const onlyArm = (a, b) => q => Math.max(a - q.u, q.u - b, -q.arm);
export const joined = (...l) => q => { let m = 9; for (const f of l) m = Math.min(m, f(q)); return m; };
export const cut = (...l) => q => { let m = -9; for (const f of l) m = Math.max(m, f(q)); return m; };
// Bande étroite autour d'une ligne.
export const stripe = (f, w) => q => Math.abs(f(q)) - w;
export { smooth, WRIST };
