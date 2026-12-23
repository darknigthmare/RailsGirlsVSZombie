// Split King : roi fait de quatre hommes cousus. Couronne d'os, quatre teintes, quatre visages ; il se défait, puis se referme mal.
import { p, lumps } from './body.js';
import { species, part, has, mix } from './actor.js';
import { human, act, skull, visage, skirt } from './human.js';
import { box, cyl, ring, sphere, cone, cloth, tube, join } from './geo.js';

export const QUARTERS = [p(0x8c5a4a), p(0x6f7658), p(0x9a8a6c), p(0x5f6478)];
const RAW = p(0x7c2620, 'gland'), BONE = p(0xc0ae84, 'bone'), GOLD = p(0x9a7630, 'metal', { r: 0.35 }), ROBE = p(0x5a1820, 'cloth'), FURR = p(0xa89c84, 'fur'), THREAD = p(0x0e0a0a, 'leather'), MASS = p(0xc04828, 'weak', { g: 0.9 });

export function crown(b, bone, x, y, z, r, n = 9, from = 0, to = n) { for (let i = from; i < to; i++) { const a = i / n * 6.283; b.add(cone(r * 0.16, r * (0.9 + (i % 3) * 0.35), 6), bone, BONE, x + Math.sin(a) * r, y + r * 0.45, z + Math.cos(a) * r, Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22).add(sphere(r * 0.2, 10), bone, BONE, x + Math.sin(a) * r, y, z + Math.cos(a) * r).add(cyl(r * 0.09, r * 0.09, 6.283 * r / n, 8), bone, GOLD, x + Math.sin(a + 0.35) * r * 0.98, y, z + Math.cos(a + 0.35) * r * 0.98, 1.57, a + 0.35 + 1.57, 0); } }
export const B008 = species('B008', {
  h: 3.8, rage: 0xff4a18, open: 0xffa838, map: { stalk: 'walk', slumped: 'stuck', splitUp: 'idle', balanced: 'kneel', swell: 'roar', stable: 'kneel' },
  build(b) {
    const [q0, q1, q2, q3] = QUARTERS; human(b, { m: 1.3, sh: 0.27, hip: 0.125, belly: 0.06, hunch: 0.08, head: 0.088, skin: q0, top: q0, arms: q1, fore: q1, legs: q3, boots: q2, claws: 1, noise: lumps(0.012, 3), skull: { eye: 0xffc030, eyes: 1.2 } });
    const { A, H } = b; b.bone('crown', 'head', 0, H.y + 0.09, H.z).bone('qA', 'chest', 0.2, A, 0).bone('qB', 'chest', -0.2, A, 0).bone('qC', 'spine', 0.1, 1.02, 0); for (const [n, x, y, z] of [['massTopL', 0.36, 1.45, 0.15], ['massTopR', -0.36, 1.45, 0.15], ['massLowL', 0.3, 0.84, 0.18], ['massLowR', -0.3, 0.84, 0.18]]) b.bone(n, y > 1 ? 'chest' : 'hips', x, y, z);
    crown(b, 'crown', 0, H.y + 0.085, H.z - 0.01, 0.092); b.chain(['robe0', 'robe1', 'robe2'], 'chest', 9, [0, A + 0.05, -0.14], [0, -1.3, 0]);
    // Les trois autres hommes : une moitié d'épaule, un flanc, un ventre, chacun avec sa tête et un bras inutile.
    b.layer(0.0115, { k: 0.045 }); b.f('qA', q2, [0.16, A - 0.02, 0.03], [0.24, 1.18, 0.06], 0.13, 0.1).f('qA', q2, [0.2, A, 0.03], [0.25, A + 0.13, 0.08], 0.07, 0.06); visage(b, 'qA', 0.27, A + 0.21, 0.1, 0.085, { skin: q2, eye: 0xffc030, ry: 0.35, rz: -0.25 }); b.f('qA', q2, [0.28, 1.25, 0.1], [0.36, 1.08, 0.24], 0.04, 0.034).f('qA', q2, [0.36, 1.08, 0.24], [0.27, 1.02, 0.38], 0.034, 0.025); for (let i = 0; i < 4; i++) b.f('qA', q2, [0.27 - i * 0.012, 1.03 + i * 0.012, 0.38], [0.24 - i * 0.02, 0.99 + i * 0.03, 0.46], 0.011, 0.007, { k: 0.01 });
    b.layer(0.0115, { k: 0.045 }); b.f('qB', q3, [-0.15, A - 0.03, 0.02], [-0.21, 1.12, 0.05], 0.125, 0.11); visage(b, 'qB', -0.26, A + 0.12, 0.13, 0.08, { skin: q3, eye: 0xffc030, ry: -0.5, rz: 0.35, open: 1.4 }); b.f('qB', q3, [-0.27, 1.2, 0.02], [-0.4, 1.04, 0.16], 0.04, 0.032).f('qB', q3, [-0.4, 1.04, 0.16], [-0.36, 0.9, 0.3], 0.032, 0.024);
    b.layer(0.0115, { k: 0.045 }); b.f('qC', q1, [0.06, 1.06, 0.1], [-0.06, 0.98, 0.1], 0.14, 0.13); visage(b, 'qC', -0.01, 1.04, 0.19, 0.095, { skin: q1, eye: 0xffc030, rx: 0.1, open: 1.6 });
    // Coutures épaisses et anneaux d'or.
    b.sym(k => { for (let i = 0; i < 9; i++) b.add(cyl(0.005, 0.005, 0.07, 5), 'chest', THREAD, k * (0.1 - i * 0.004), 1.38 - i * 0.03, 0.16 + (i < 4 ? 0.01 : 0), 0.2, 0, 1.4 + (i % 2) * 0.5); }); b.add(ring(0.2, 0.03, 30), 'chest', FURR, 0, A + 0.05, 0.02, 1.4, 0, 0, 1.15, 1.0, 1.6).add(cloth(0.56, 1.35, { rag: 0.28, fold: 0.03, folds: 4, seed: 12, nx: 16, ny: 26, flare: 0.5 }), '@robe0', ROBE, 0, A + 0.05, -0.14);
    for (const [n, x, y, z] of [['massTopL', 0.36, 1.45, 0.15], ['massTopR', -0.36, 1.45, 0.15], ['massLowL', 0.3, 0.84, 0.18], ['massLowR', -0.3, 0.84, 0.18]]) { b.layer(0.012, { k: 0.04 }).ball(n, MASS, [x, y, z], 0.105); for (let i = 0; i < 9; i++) { const a = i * 2.4, h = i / 4.5 - 1, s = Math.sqrt(1 - h * h); b.ball(n, i % 3 ? MASS : RAW, [x + Math.cos(a) * s * 0.09, y + h * 0.09, z + Math.sin(a) * s * 0.09], 0.045); } }
    skirt(b, 'rags', ROBE, { r: 0.18, len: 0.42, n: 6, y: 0.97, rag: 0.4 });
  },
  init(e) { e.ms = ['massTopL', 'massTopR', 'massLowL', 'massLowR'].map(n => [n, e.halo(n, 0xff7030, 1.6)]); },
  pose(e, dt, t, f) {
    const u = e.u, split = f.stage === 1 ? 1 : 0; act(e, dt, t, { w: 1.3, stride: 0.85, lean: 0.06, width: 0.16, spread: 0.48, arms: 'wide' }, (G, { g, slow }) => { if (f.state === 'swell') { G.handR = [0.55, 1.2, 0.3]; G.handL = [-0.55, 1.2, 0.3]; G.chestR[2] = Math.sin(t * 9) * 0.1; G.spineR[1] = Math.sin(t * 6) * 0.15; } if (f.fury) G.headR = [-0.4, Math.sin(t * 20) * 0.1, 0]; });
    const w = e.smooth('whole', split ? 0 : 1, dt, 4); for (const n of ['qA', 'qB', 'qC']) { e.size(n, w * (1 + 0.03 * Math.sin(t * 2 + n.charCodeAt(1)))); e.b[n].rotation.z = Math.sin(t * 1.3 + n.charCodeAt(1)) * 0.06; }
    e.ms.forEach(([n, h], i) => { const q = part(f, n), on = f.stage >= 2 && (q ? !q.off : f.state === 'swell'), l = q?.load ?? 0.5 + 0.5 * Math.sin(t * 2 + i), s = e.smooth(n, on ? 0.55 + l * 1.1 : 0, dt, 7); e.size(n, s * (1 + 0.06 * Math.sin(t * 12 + i))); e.beat = Math.max(0, Math.sin(t * 8)); h.u.uA.value = on ? 0.3 + l * 0.7 : 0; });
    for (let i = 0; i < 3; i++) e.hang('robe' + i, (i - 1) * 0.12 * u, 0.15 * u, -0.16 * u, 1.3 * u, { out: -0.18, sway: 0.04, phase: i }); e.drape('rags', 6, 0.18 * u, 0.42 * u, { out: 0.18 }); e.rage = e.smooth('rage', f.lag ? 0.9 : f.stage >= 2 ? 0.6 : 0, dt, 3); if (f.lag) e.openK = Math.max(e.openK, 0.5);
  },
  // Les quatre hommes se séparent une dernière fois.
  die(e, dt, s) { if (s > 0.7) e.shed('crown', [0.4, 4, 2.5], { floor: 0.12 }); if (s > 1.0 && !e.torn) { e.torn = true; e.shed('qA', [3, 4, 1], { floor: 0.4 }); e.shed('qB', [-3, 4, 1], { floor: 0.4 }); const w = e.world('chest'); e.fx?.blood?.(w, { x: 0, y: 0, z: 1 }, 50, 2); } },
  reset(e) { e.fell = e.torn = false; }
});
