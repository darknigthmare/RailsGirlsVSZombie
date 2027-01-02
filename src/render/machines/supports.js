// Les trois modules de support (D64), posés derrière la tourelle. Ils bougent quand ils travaillent et s'éteignent avec l'alimentation.
import * as T from 'three';
import { Blueprint, around } from './blueprint.js';
const R = Math.PI / 2, base = (b, c) => { b.rod('dark', 0.17, 0.06, 0, 0.03, 0, 0, 0, 0, 0.15, 20); around(6, 0.14, (x, z) => b.rod('steel', 0.012, 0.02, x, 0.065, z, 0, 0, 0, 0.012, 6)); b.box(c, 0.09, 0.018, 0.012, 0, 0.035, 0.162, 0, 0, 0, 0); b.tube('rubber', [[0, 0.05, -0.14], [0.04, 0.02, -0.28], [0.02, 0.03, -0.44]], 0.017, 12); };
const G = 'g:7dffb0:2.4', B = 'g:8fe6ff:2.4', Y = 'g:7cc4ff:2.6';

export const SUPPORT_MODELS = {
  // Bras de réparation : tourelle, deux segments, pince à souder. Au travail, il plonge et l'arc s'allume.
  repair: { build(b) {
    base(b, G); b.rod('paint', 0.11, 0.14, 0, 0.13, 0, 0, 0, 0, 0.09, 16); b.box('accent', 0.12, 0.1, 0.14, 0.13, 0.12, 0.02, 0, 0, 0, 0.02); b.ring('steel', 0.05, 0.014, 0.1, { x: 0.13, y: 0.13 });
    const a = b.part('turn', { at: [0, 0.2, 0], axis: 'y', amount: 0.9, rate: 0.7 }); for (const s of [-1, 1]) a.slab('paint', [[-0.05, 0], [0.05, 0], [0.13, 0.36], [0.05, 0.38]], 0.022, s * 0.045); a.rod('steel', 0.05, 0.13, 0, 0.02, 0, 0, 0, R); a.rod('steel', 0.042, 0.13, 0, 0.37, 0.09, 0, 0, R); a.rod('chrome', 0.014, 0.26, 0, 0.2, 0.0, 0.3);
    a.slab('accent', [[0.12, 0.34], [0.09, 0.41], [-0.3, 0.52], [-0.31, 0.46]], 0.05, 0); a.ball('steel', 0.04, 0, 0.485, -0.31); a.rod('dark', 0.02, 0.16, 0, 0.41, -0.33, 0.15); for (const s of [-1, 1]) a.tube('steel', [[s * 0.02, 0.35, -0.335], [s * 0.05, 0.3, -0.34], [s * 0.018, 0.25, -0.345]], 0.009, 8); a.cone('copper', 0.014, 0.06, 0, 0.31, -0.34, Math.PI); a.tube('rubber', [[0.03, 0.05, 0.05], [0.07, 0.3, 0.12], [0.05, 0.47, -0.05], [0.02, 0.45, -0.28]], 0.01, 14);
    b.part('work', { at: [0, 0.2, 0], follow: 0 }).ball(G, 0.026, 0, 0.26, -0.345); } },
  // Échangeur thermique : bloc d'ailettes, ventilateur, tuyaux de cuivre vers l'arme.
  cooling: { build(b) {
    base(b, B); b.box('paint', 0.3, 0.32, 0.12, 0, 0.23, 0.06, 0, 0, 0, 0.02); for (let i = 0; i < 9; i++) b.box('steel', 0.012, 0.28, 0.12, -0.12 + i * 0.03, 0.23, -0.04, 0, 0, 0, 0); for (const y of [0.1, 0.36]) b.box('dark', 0.32, 0.035, 0.2, 0, y, 0, 0, 0, 0, 0.008);
    b.ring('dark', 0.115, 0.02, 0.13, { y: 0.23 }); b.bar('black', 0.11, 0.012, 0.122, { y: 0.23, seg: 24 }); const f = b.part('spinner', { at: [0, 0.23, 0.14], axis: 'z', rate: 14 }); around(6, 0.055, (x, y, a) => f.box(B, 0.095, 0.036, 0.007, x, y, 0, 0.5, 0, a, 0.002)); f.ball('steel', 0.026, 0, 0, 0);
    for (const s of [-1, 1]) b.tube('copper', [[s * 0.1, 0.38, 0], [s * 0.12, 0.5, -0.05], [s * 0.1, 0.55, -0.28], [s * 0.06, 0.6, -0.5]], 0.018, 16); b.rod(B, 0.012, 0.2, 0.175, 0.23, 0.06); b.rod('glass', 0.02, 0.22, 0.175, 0.23, 0.06); } },
  // Bouclier d'appoint : trois pétales autour d'une lentille ; ils s'ouvrent quand il se charge.
  shield: { build(b) {
    base(b, Y); b.rod('paint', 0.12, 0.12, 0, 0.12, 0, 0, 0, 0, 0.08, 6); b.rod('copper', 0.05, 0.16, 0, 0.24, 0); for (let i = 0; i < 4; i++) b.rod('dark', 0.066, 0.012, 0, 0.19 + i * 0.035, 0, 0, 0, 0, 0.066, 18);
    for (let i = 0; i < 3; i++) { const a = i * 2.094, k = b.part('petal', { at: [Math.sin(a) * 0.09, 0.17, Math.cos(a) * 0.09], tilt: [0, a, 0], amount: 0.5 }); k.plate('accent', [[-0.07, 0], [0.07, 0], [0.1, 0.2], [0, 0.3], [-0.1, 0.2]], 0.022, 0.02, { bevel: 0.006 }); k.plate(Y, [[-0.018, 0.08], [0.018, 0.08], [0.028, 0.17], [0, 0.22], [-0.028, 0.17]], 0.006, 0.034, { bevel: 0 }); }
    b.part('work', { at: [0, 0.38, 0] }).ball(Y, 0.06, 0, 0, 0).add(new T.TorusGeometry(0.11, 0.006, 6, 30), Y, 0, 0, 0, R); } }
};
const plans = new Map();
export const supportPlan = id => { if (!SUPPORT_MODELS[id]) return null; if (!plans.has(id)) { const b = new Blueprint(); b.cast = true; SUPPORT_MODELS[id].build(b); plans.set(id, b.bake()); } return plans.get(id); };
export function disposeSupports() { for (const p of plans.values()) p.dispose(); plans.clear(); }
// power : alimentation de la plateforme (0 à 1) ; busy : 0 à 1, le module est en train d'agir.
export function moveSupport(m, dt, t, power, busy) {
  for (const p of m.moving) {
    if (p.type === 'turn') { p.node.rotation.y = Math.sin(t * p.rate) * p.amount * power; p.node.rotation.x = -0.1 - busy * 0.35 * Math.abs(Math.sin(t * 3)) - (1 - power) * 0.5; m.arm = p.node; }
    else if (p.type === 'spinner') p.node.rotation.z += dt * p.rate * power * (0.35 + busy);
    else if (p.type === 'petal') p.node.rotation.x = p.amount * (0.25 + 0.75 * busy) * power;
    else if (p.type === 'work') { if (m.arm) p.node.rotation.copy(m.arm.rotation); p.node.visible = power > 0.05 && (!m.arm || busy > 0.05); const k = m.arm ? 1 : 0.55 + 0.45 * busy + 0.06 * Math.sin(t * 4); p.node.scale.setScalar(k); }
  }
}
