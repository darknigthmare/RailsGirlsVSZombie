// Prototype X : arme biologique inachevée, céramique blanche sur muscle noir, visage lisse à une seule lentille. Il vous étudie, puis change de forme.
import { p, lumps } from './body.js';
import { species, has, clamp } from './actor.js';
import { human, act } from './human.js';
import { box, cyl, plate, ring, sphere, dome, cone, tube, join } from './geo.js';

const MUSCLE = p(0x1e1d24, 'gland', { r: 0.3 }), CER = p(0xd3d5d8, 'smooth', { r: 0.18 }), EDGE = p(0x3a3f4a, 'metal', { r: 0.3 }), LENS = p(0xffb030, 'weak', { g: 1.3 }), GLASS = p(0x08090d, 'smooth', { r: 0.05 }), LINE = p(0x50e8c0, 'glow', { g: 0.8 }), TAG = p(0xc8641a, 'smooth'), BLADE = p(0xe2e6ea, 'metal', { r: 0.15 });

function face(b, H) {
  const { y, z, r } = H; b.ball('head', MUSCLE, [0, y + r * 0.1, z - r * 0.1], r * 0.86, { e: [0.85, 1.05, 1.05] }).f('jaw', MUSCLE, [0, y - r * 0.5, z + r * 0.1], [0, y - r * 0.7, z + r * 0.45], r * 0.3, r * 0.2);
  b.layer(r * 0.06, { k: r * 0.12 }).ball('head', CER, [0, y + r * 0.24, z + r * 0.02], r * 1.04, { e: [0.84, 1.12, 1.12] }).f('head', CER, [0, y - r * 0.1, z + r * 0.75], [0, y - r * 0.82, z + r * 0.62], r * 0.42, r * 0.18).f('head', CER, [0, y + r * 1.0, z - r * 0.3], [0, y + r * 0.9, z - r * 1.5], r * 0.45, r * 0.12, { e: [0.6, 1, 1] }).cut(GLASS, [0, y + r * 0.16, z + r * 1.6], [0, y + r * 0.16, z + r * 0.8], r * 0.42, r * 0.36, { k: 0.006 }).cut(GLASS, [-r * 1.2, y - r * 0.42, z + r * 0.9], [r * 1.2, y - r * 0.42, z + r * 0.9], r * 0.045, r * 0.045, { k: 0.003 });
  b.bone('eye', 'head', 0, y + r * 0.16, z + r * 0.88); b.add(sphere(r * 0.3, 20), 'eye', GLASS, 0, y + r * 0.16, z + r * 0.84).add(ring(r * 0.33, r * 0.05, 26), 'eye', EDGE, 0, y + r * 0.16, z + r * 1.0).add(cyl(r * 0.16, r * 0.16, r * 0.04, 20), 'eye', p(0xffb030, 'eye', { g: 1 }), 0, y + r * 0.16, z + r * 1.13, 1.57); for (let i = 0; i < 3; i++) b.add(sphere(r * 0.05, 8), 'head', LINE, r * (0.3 + i * 0.13), y + r * (0.85 + i * -0.06), z + r * (0.93 - i * 0.12));
}
export const B025 = species('B025', {
  h: 3, rage: 0x50e8c0, open: 0xffb030, map: { observe: 'observe', probe: 'raise', adapt: 'drink', counter: 'raise', confused: 'kneel', specialize: 'roar', still: 'stagger' },
  build(b) {
    human(b, { m: 0.96, sh: 0.21, hip: 0.095, arm: 1.12, hunch: 0.02, head: 0.092, waist: 0.68, skin: MUSCLE, top: MUSCLE, legs: MUSCLE, boots: CER, sole: false, hands: MUSCLE, fist: false, claws: 0.8, noise: lumps(0.003, 9), face });
    const { A, arm: { el, wr } } = b; b.bone('lens', 'chest', 0, 1.27, 0.12).bone('gHead', 'head', 0, b.H.y, b.H.z + 0.1).bone('gBody', 'chest', 0, 1.26, 0.18).bone('gLegL', 'legL', 0.1, 0.7, 0.1).bone('gLegR', 'legR', -0.1, 0.7, 0.1).bone('blade', 'foreR', -wr[0], wr[1], wr[2]).bone('cannon', 'foreL', wr[0], wr[1], wr[2]).chain(['q0', 'q1', 'q2', 'q3'], 'chest', 9, [0, 0, 0], [0, -0.75, 0]);
    // Coques de céramique moulées sur le muscle, jours noirs entre elles.
    b.layer(0.0085, { k: 0.02 }); b.sym((k, n) => { b.f('chest', CER, [k * 0.055, 1.385, 0.1], [k * 0.13, 1.37, 0.075], 0.06, 0.05, { e: [1, 0.95, 0.7] }).f('chest', CER, [k * 0.13, 1.28, 0.05], [k * 0.1, 1.17, 0.07], 0.045, 0.028, { e: [0.8, 1, 1] }).ball('arm' + n, CER, [k * 0.235, A + 0.01, 0.01], 0.09, { e: [0.95, 1.05, 1.05] }).f('arm' + n, CER, [k * (el[0] - 0.005), A - 0.13, 0.005], [k * el[0], el[1] + 0.08, 0], 0.056, 0.042).f('fore' + n, CER, [k * el[0], el[1] - 0.04, -0.005], [k * (wr[0] - 0.01), wr[1] + 0.06, wr[2] - 0.01], 0.055, 0.04).f('leg' + n, CER, [k * 0.115, 0.82, 0.04], [k * 0.115, 0.62, 0.045], 0.078, 0.056, { e: [1, 1, 0.8] }).f('shin' + n, CER, [k * 0.112, 0.42, 0.025], [k * 0.114, 0.17, 0.0], 0.056, 0.042).ball('shin' + n, CER, [k * 0.11, 0.51, 0.055], 0.044); b.add(tube([[k * 0.15, 1.42, 0.09], [k * 0.12, 1.3, 0.12], [k * 0.09, 1.17, 0.11], [k * 0.05, 1.05, 0.1]], 0.005, 20), 'chest', LINE).add(ring(0.05, 0.006, 20), 'shin' + n, LINE, k * 0.113, 0.36, 0.012, 1.57); });
    b.f('hips', CER, [-0.06, 0.97, 0.04], [0.06, 0.97, 0.04], 0.07, 0.07, { e: [1, 0.7, 0.9] }); for (let i = 0; i < 7; i++) b.f(i > 4 ? 'spine' : 'chest', CER, [0, A - i * 0.065, -0.095 + i * 0.004], [0, A - 0.02 - i * 0.065, -0.13 + i * 0.006], 0.026, 0.014, { e: [1.5, 0.8, 1], k: 0.008 }); b.add(box(0.075, 0.03, 0.012), 'chest', TAG, 0.1, 1.405, 0.15, -0.1, 0.35); 
    b.add(sphere(0.05, 18), 'lens', LENS, 0, 1.262, 0.105).add(ring(0.058, 0.012, 26), 'lens', EDGE, 0, 1.262, 0.125);
    // Parades : visière, plastron et jambières en éventail qui se déplient.
    for (let i = 0; i < 5; i++) b.add(plate([[-0.045, -0.02], [0.045, -0.02], [0.055, 0.12], [0, 0.18], [-0.055, 0.12]], 0.014, 0.006), 'gHead', i % 2 ? CER : EDGE, (i - 2) * 0.055, b.H.y - 0.05, b.H.z + 0.17 - Math.abs(i - 2) * 0.03, -0.1, (i - 2) * 0.35, -(i - 2) * 0.12);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - (r === 2 ? 1 : 0); i++) { const x = (i - (r === 2 ? 1 : 1.5)) * 0.105; b.add(plate([[-0.055, 0.07], [0.055, 0.07], [0.06, -0.02], [0, -0.09], [-0.06, -0.02]], 0.02, 0.007), 'gBody', (i + r) % 3 ? CER : EDGE, x, 1.38 - r * 0.11, 0.24 - Math.abs(x) * 0.35, -0.05, x * 2, 0); } b.sym((k, n) => { for (let i = 0; i < 4; i++) b.add(plate([[-0.06, 0.06], [0.06, 0.06], [0.065, -0.02], [0, -0.09], [-0.065, -0.02]], 0.018, 0.007), i < 2 ? 'gLeg' + n : 'gLeg' + n, i % 2 ? EDGE : CER, k * 0.115, 0.82 - i * 0.1, 0.13 - i * 0.004, -0.05); });
    // Bras droit en faux, bras gauche en canon organique.
    b.add(plate([[-0.03, 0.12], [0.04, 0.1], [0.055, -0.2], [0.035, -0.55], [-0.07, -0.86], [-0.02, -0.5], [-0.035, -0.2]], 0.016, 0.009), 'blade', BLADE, -wr[0] - 0.02, wr[1], wr[2] + 0.03, 0, -1.57).add(plate([[-0.02, 0.1], [0.02, 0.1], [0.028, -0.2], [0, -0.42], [-0.02, -0.2]], 0.03, 0.006), 'blade', EDGE, -wr[0] - 0.02, wr[1], wr[2] + 0.0, 0, -1.57); b.layer(0.009, { k: 0.02 }).f('cannon', MUSCLE, [wr[0], wr[1] + 0.12, wr[2]], [wr[0], wr[1] - 0.06, wr[2]], 0.06, 0.085); b.add(cyl(0.06, 0.09, 0.2, 18), 'cannon', CER, wr[0], wr[1] - 0.12, wr[2]).add(cyl(0.045, 0.045, 0.21, 18), 'cannon', LINE, wr[0], wr[1] - 0.12, wr[2]); for (let i = 0; i < 3; i++) b.add(ring(0.082 - i * 0.008, 0.009, 20), 'cannon', EDGE, wr[0], wr[1] - 0.06 - i * 0.055, wr[2], 1.57);
    b.layer(0.009).f('@q0', MUSCLE, [0, 0, 0], [0, -0.7, 0], 0.017, 0.009); b.add(cone(0.02, 0.1, 6), '@q0', BLADE, 0, -0.75, 0, 3.14);
  },
  init(e) { e.lh = e.halo('lens', 0xffb030, 1.3, 0, 0, 0.12); e.eh = e.halo('eye', 0xffb030, 0.6, 0, 0, 0.12); },
  pose(e, dt, t, f) {
    const u = e.u, a = f.adapt, on = id => (has(f, id) || (a && !f.open && !e.dead && a.zone === { guardHead: 'head', guardBody: 'torso', guardLegL: 'leg', guardLegR: 'leg' }[id]) ? 1 : 0), jit = Math.floor(t * 1.3), look = Math.sin(jit * 12.9) * 0.45, look2 = Math.sin(jit * 7.7) * 0.25;
    act(e, dt, t, { w: 0.35, stride: 0.85, lean: 0, width: 0.11, spread: 0.28 }, (G, { g, q }) => {
      // Trop immobile, trop droit : sa tête change d'angle par saccades.
      if (g === 'observe' || g === 'walk' || g === 'idle') { G.headR = [0.05, look, look2 * 1.6]; G.handR = [0.3, 0.92, 0.04]; G.handL = [-0.3, 0.92, 0.04]; G.chestR[0] = -0.03; } if (f.state === 'adapt') { G.handR = [0.14, 1.3, 0.3]; G.handL = [-0.14, 1.3, 0.3]; G.headR = [0.4, 0, 0]; }
      if (f.state === 'probe' || f.state === 'counter') { G.handR = [0.34, 1.75, -0.15]; G.handL = [-0.2, 1.2, 0.55]; G.headR = [0.1, -0.1, 0.3]; } if (f.state === 'confused') G.headR = [0.2, look * 2, 0.5];
    });
    e.size('gHead', e.smooth('gh', on('guardHead'), dt, 10)).size('gBody', e.smooth('gb', on('guardBody'), dt, 10)).size('gLegL', e.smooth('gl', on('guardLegL'), dt, 10)).size('gLegR', e.smooth('gr', on('guardLegR'), dt, 10)).size('blade', e.smooth('bl', f.stage >= 1 ? 1 : 0, dt, 3)).size('cannon', e.smooth('cn', f.stage >= 2 ? 1 : 0, dt, 3)).size('lens', 0.8 + e.openK * 0.5);
    for (let i = 0; i < 4; i++) { const s = i % 2 ? -1 : 1, r = i < 2 ? 0 : 1, w = Math.sin(t * 1.7 + i * 1.8), k = f.stage >= 2 ? 1 : 0.55; e.arc('q' + i, [s * 0.05 * u, (0.12 - r * 0.12) * u, -0.12 * u], [s * 0.2 * u, 0.2 * u, -0.25 * u], [s * (0.45 + w * 0.08) * k * u, (0.45 - r * 0.45 + w * 0.08 - (e.dead ? 1.1 : 0)) * k * u, (-0.15 - e.openK * 0.2) * u], [s * 0.15 * u, -0.15 * u, 0.2 * u], { wave: 0.02 * u, phase: t * 4 + i, up: 1 }); }
    e.eh.u.uA.value = e.dead ? 0 : 0.35 + 0.15 * Math.sin(t * 6); e.rage = e.smooth('rage', f.stage >= 2 ? 0.6 : f.stage ? 0.25 : 0, dt, 2); e.beat = f.state === 'adapt' ? Math.abs(Math.sin(t * 10)) : 0;
  },
  die(e, dt, s) { if (s > 0.5 && !e.off) { e.off = true; e.shed('blade', [-2, 4, 2]); e.shed('cannon', [2, 4, 2]); } e.uni.uState.value.z = clamp((s - 3) / 5) * 0.6; },
  reset(e) { e.fell = e.off = false; }
});
