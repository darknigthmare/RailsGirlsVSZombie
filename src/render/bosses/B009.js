// Regenerator Prime : sujet de White Death, peau givrée qui repousse de travers, harnais cryogénique, noyau brûlant sous le sternum.
import { p, lumps } from './body.js';
import { species, has, clamp, mix } from './actor.js';
import { human, act, skull, visage } from './human.js';
import { box, cyl, ring, sphere, cone, tube, dome, plate, join } from './geo.js';

const ICE = p(0x9db4c4), NEW = p(0xc98f86, 'gland'), SUIT = p(0x33424f, 'cloth'), STEEL = p(0xaab2bc, 'metal', { r: 0.25 }), FROST = p(0xb8dcf4, 'gland', { r: 0.08 }), CORE = p(0xff6a18, 'weak', { g: 1.4 }), HOSE = p(0x15181e, 'leather', { r: 0.4 }), CYAN = p(0x58d0ff, 'glow', { g: 0.8 }), TANK = p(0xc8ccd2, 'smooth'), WARN = p(0xc88a18, 'smooth'), SCAB = p(0x6a2a2c, 'gland');

export const B009 = species('B009', {
  h: 3.6, rage: 0xff7018, open: 0xff9030, map: { prowl: 'walk', slam: 'raise', heal: 'drink', overheat: 'stagger', mutate: 'roar' },
  build(b) {
    human(b, { m: 1.22, sh: 0.255, hip: 0.115, arm: 1.12, hunch: 0.12, head: 0.09, waist: 0.86, skin: ICE, top: ICE, legs: SUIT, boots: p(0x1c232b, 'leather'), claws: 1.3, fist: false, noise: lumps(0.013, 4), skull: { eye: 0x70d8ff, eyes: 1.3, ears: false } });
    const { A, H, arm: { el, wr } } = b; b.bone('core', 'chest', 0, 1.285, 0.12).bone('flapL', 'chest', 0.1, 1.28, 0.13).bone('flapR', 'chest', -0.1, 1.28, 0.13).bone('spineL', 'chest', 0.12, 1.4, -0.15).bone('spineR', 'chest', -0.12, 1.4, -0.15).bone('pack', 'chest', 0, 1.26, -0.17); b.chain(['extraL', 'extraR'], 'chest', 11, [0, 0, 0], [0, -0.95, 0]).chain(['hose0', 'hose1', 'hose2'], 'root', 13, [0, 0, 0], [0, -1.6, 0]);
    // Chair repoussée : bras droit doublé, tumeurs roses sur la glace, visage de trop dans l'épaule.
    b.layer(0.0115, { k: 0.04 }); b.f('armR', NEW, [-0.27, A, 0.02], [-el[0] - 0.02, el[1] + 0.02, 0.01], 0.115, 0.08).f('foreR', NEW, [-el[0] - 0.01, el[1], 0.0], [-wr[0] - 0.01, wr[1] + 0.06, wr[2]], 0.082, 0.07); for (let i = 0; i < 12; i++) b.ball(i % 2 ? 'armR' : 'chest', i % 3 ? NEW : SCAB, [-0.2 - (i % 4) * 0.04, A + 0.06 - i * 0.02, 0.09 - (i % 3) * 0.07], 0.034 + (i % 3) * 0.012, { k: 0.03 }); visage(b, 'chest', -0.21, A + 0.02, 0.12, 0.065, { skin: NEW, ry: -0.35, open: 1.4 });
    // Deux volets de chair sur le noyau.
    b.layer(0.0085, { k: 0.02 }).ball('chest', p(0x3a0c08, 'gland'), [0, 1.285, 0.1], 0.085, { e: [1, 1.2, 0.6] }).ball('core', CORE, [0, 1.285, 0.125], 0.052).f('core', CORE, [0, 1.285, 0.12], [0.05, 1.34, 0.1], 0.018, 0.01).f('core', CORE, [0, 1.285, 0.12], [-0.05, 1.23, 0.1], 0.018, 0.01); b.sym((k, n) => { b.f('flap' + n, ICE, [k * 0.075, 1.36, 0.135], [k * 0.07, 1.2, 0.135], 0.045, 0.04, { e: [1.1, 1, 0.55] }).f('flap' + n, ICE, [k * 0.03, 1.34, 0.15], [k * 0.03, 1.22, 0.15], 0.028, 0.026, { e: [1.2, 1, 0.6] }); for (let i = 0; i < 4; i++) b.f('flap' + n, SCAB, [k * 0.004, 1.35 - i * 0.045, 0.158], [k * 0.05, 1.345 - i * 0.045, 0.156], 0.007, 0.004); });
    // Harnais : cuves, manchons, colliers, étiquettes d'avertissement.
    b.sym((k, n) => { b.add(cyl(0.062, 0.062, 0.3, 20), 'pack', TANK, k * 0.075, 1.26, -0.2).add(dome(0.062, 1.57, { dent: 0 }), 'pack', STEEL, k * 0.075, 1.41, -0.2).add(cyl(0.066, 0.066, 0.02, 20), 'pack', STEEL, k * 0.075, 1.18, -0.2).add(box(0.05, 0.05, 0.012), 'pack', WARN, k * 0.075, 1.29, -0.262).add(cyl(0.015, 0.015, 0.2, 10), 'pack', CYAN, k * 0.015, 1.27, -0.25).add(ring(0.095, 0.016, 22), 'leg' + n, STEEL, k * 0.12, 0.74, 0.0, 1.57).add(ring(0.06, 0.014, 20), 'shin' + n, STEEL, k * 0.12, 0.3, -0.01, 1.57).add(tube([[k * 0.1, 1.42, -0.18], [k * 0.22, A + 0.13, -0.08], [k * 0.23, A + 0.08, 0.1], [k * 0.13, 1.3, 0.14]], 0.014, 26), 'chest', HOSE); });
    b.add(ring(0.17, 0.022, 32), 'spine', STEEL, 0, 1.06, 0.01, 1.57, 0, 0, 1, 0.85, 1).add(ring(0.085, 0.018, 24), 'neck', STEEL, 0, A + 0.07, 0.07, 1.3);
    for (let i = 0; i < 16; i++) { const k = i % 2 ? 1 : -1; b.add(cone(0.016 + (i % 3) * 0.006, 0.09 + (i % 4) * 0.045, 5), i < 8 ? 'chest' : k > 0 ? 'armL' : 'foreL', FROST, i < 8 ? k * (0.07 + (i % 4) * 0.045) : 0.3 + (i % 3) * 0.02, i < 8 ? A + 0.07 : A - 0.02 - (i - 8) * 0.045, -0.03, -0.35, i, i < 8 ? -k * 0.4 : -1.1); }
    b.sym((k, n) => { for (let i = 0; i < 7; i++) b.add(cone(0.036 - i * 0.002, 0.34 - i * 0.03, 5), 'spine' + n, i % 2 ? FROST : NEW, k * (0.09 + i * 0.028), A + 0.06 - i * 0.045, -0.16, -0.7, 0, -k * (0.25 + i * 0.16)); });
    b.layer(0.0115, { k: 0.03 }).f('@extraL', NEW, [0, 0, 0], [0, -0.42, 0], 0.062, 0.046).f('@extraL', NEW, [0, -0.42, 0], [0, -0.76, 0], 0.055, 0.032).ball('@extraL', NEW, [0, -0.8, 0], 0.045); for (let i = 0; i < 4; i++) { const a = i * 1.57; b.f('@extraL', NEW, [Math.sin(a) * 0.03, -0.82, Math.cos(a) * 0.03], [Math.sin(a) * 0.05, -0.9, Math.cos(a) * 0.05], 0.015, 0.012).f('@extraL', SCAB, [Math.sin(a) * 0.05, -0.9, Math.cos(a) * 0.05], [Math.sin(a) * 0.025, -0.97, Math.cos(a) * 0.025], 0.012, 0.004); }
    b.layer(0.02).f('@hose0', HOSE, [0, 0, 0], [0, -1.6, 0], 0.035); for (let i = 0; i < 14; i++) b.add(ring(0.038, 0.008, 12), '@hose0', i % 3 ? STEEL : CYAN, 0, -0.06 - i * 0.113, 0, 1.57);
  },
  init(e) { e.ch = e.halo('core', 0xff7020, 2, 0, 0, 0.15); },
  pose(e, dt, t, f) {
    const u = e.u, hot = f.open || f.state === 'overheat' || has(f, 'core') || (e.dead && e.dt < 2) ? 1 : 0, heal = f.state === 'heal' ? 1 : 0, m = f.mutations ?? f.stage * 2;
    act(e, dt, t, { w: 1.2, stride: 0.85, lean: 0.12, width: 0.15, spread: 0.42, arms: 'claw' }, (G, { g, slow }) => { G.chestR[2] += 0.08; if (heal) { G.handR = [0.5, 1.5, -0.1]; G.handL = [-0.5, 1.5, -0.1]; G.headR = [-0.5, 0, 0]; G.chestR = [-0.2, 0, 0]; G.spineR = [-0.05, 0, 0]; } });
    const o = e.smooth('flap', hot, dt, 9); e.b.flapL.rotation.y = o * 1.9; e.b.flapR.rotation.y = -o * 1.9; e.size('core', 0.8 + o * 0.6 + Math.sin(t * 8) * 0.05 * o); e.ch.u.uA.value = o * (0.75 + 0.25 * Math.sin(t * 9)) * (e.dead ? Math.max(0, 1 - e.dt / 2) : 1);
    ['extraL', 'extraR'].forEach((n, i) => { const s = i ? -1 : 1, k = e.smooth(n, has(f, n) || m >= i + 1 ? 1 : 0, dt, 2), w = Math.sin(t * 1.9 + i * 2); e.arc(n, [s * 0.16 * u, 0.02 * u, -0.06 * u], [s * 0.3 * u, 0.06 * u, -0.1 * u], [s * (0.5 + w * 0.06) * u, (-0.16 + w * 0.1 - (e.dead ? 0.7 : 0)) * u, 0.35 * u], [s * -0.05 * u, -0.1 * u, 0.3 * u], { size: () => k }); }); e.size('spineL', e.smooth('sl', has(f, 'spineL') || m >= 3 ? 1 : 0, dt, 2)).size('spineR', e.smooth('sr', has(f, 'spineR') || m >= 4 ? 1 : 0, dt, 2));
    const h = e.smooth('hose', heal, dt, 5), M = e.model('pack', 0, 0, -0.08 * u); for (let i = 0; i < 3; i++) { const a = 2.4 + i * 0.75; e.arc('hose' + i, [M.x + (i - 1) * 0.08 * u, M.y, M.z], [0, -0.1 * u, -0.6 * u], [Math.sin(a) * 1.5 * u, 0.04 * u, Math.cos(a) * 1.5 * u], [Math.sin(a) * 0.5 * u, -0.2 * u, Math.cos(a) * 0.4 * u], { size: () => h, wave: 0.03, phase: -t * 8, up: 1 }); }
    e.uni.uState.value.x = Math.max(e.uni.uState.value.x, e.smooth('ice', hot ? 0 : heal ? 0.95 : 0.42, dt, 2)); e.rage = e.smooth('rage', f.stage >= 2 ? 0.75 : hot * 0.6, dt, 3); e.beat = o * Math.abs(Math.sin(t * 7)); if (hot && !e.dead && e.every(dt, 16)) { const w = e.world('core'); e.fx?.smoke?.(w.x, w.y + 0.3, w.z, 0.28, 0.6, 0.4); } if (heal && e.every(dt, 10)) e.fx?.ice?.(e.world('pack'), 3);
  },
  // Le noyau s'emballe, la glace éclate, il fond.
  die(e, dt, s) { if (s > 1.7 && !e.burst) { e.burst = true; const w = e.world('chest'); e.fx?.ice?.(w, 50); e.fx?.explosion?.(w.x, w.y, w.z, 0.7); } e.char = clamp((s - 1.7) / 3) * 0.8; },
  reset(e) { e.fell = e.burst = false; }
});
