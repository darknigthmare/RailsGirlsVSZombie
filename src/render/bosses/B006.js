// Goliath : quatre mètres quarante de muscle blindé de ville : porte de coffre sur le torse, capots aux épaules, plaques d'égout aux genoux.
import { p, lumps } from './body.js';
import { species, part, has } from './actor.js';
import { human, act, skull } from './human.js';
import { box, cyl, plate, ring, sphere, dome, dented, links, cone, tube, join, rock } from './geo.js';

const SKIN = p(0x8a6753), RAW = p(0x7c2b24, 'gland'), PANT = p(0x34373a, 'cloth'), STRAP = p(0x17120f, 'leather'), IRON = p(0x5a5c62, 'metal'), STEEL = p(0x9b9fa8, 'metal', { r: 0.28 }), YEL = p(0xb97b14, 'metal', { m: 0.35 }), RED = p(0x7a1d1a, 'metal', { m: 0.35 }), BRASS = p(0x9a7630, 'metal', { r: 0.3 }), SCAR = p(0xd05018, 'weak', { g: 1.1 }), ROAD = p(0x3c3b3a, 'stone'), RUB = p(0x101113, 'leather', { r: 0.9 });

export const B006 = species('B006', {
  h: 4.4, rage: 0xff4a10, open: 0xffa030, map: { brace: 'brace', tripped: 'down', lift: 'raise', hurl: 'throw', quake: 'raise', spent: 'stuck' },
  build(b) {
    human(b, { m: 1.62, sh: 0.3, hip: 0.13, arm: 1.14, hunch: 0.14, head: 0.082, waist: 0.95, skin: SKIN, legs: PANT, boots: RUB, hand: 1.15, noise: lumps(0.013, 2.6), cell: 0.0115, skull: { eye: 0xff5018, eyes: 1.2, fangs: 1.2, brow: 1.4 } });
    const { A, H, arm: { el, wr } } = b; b.bone('plateChest', 'chest', 0, 1.27, 0.24).bone('held', 'root', 0, 2.1, 0.1).bone('scar', 'chest', 0, 1.2, 0.2); b.sym((k, n) => b.bone('plateKnee' + n, 'shin' + n, k * 0.145, 0.5, 0.1).bone('plateArm' + n, 'arm' + n, k * 0.36, A, 0.05)); b.chain(['ch0', 'ch1'], 'chest', 7, [0, 0, 0], [0, -0.5, 0]).chain('belt', 'hips', 6, [0, 0, 0], [0, -0.34, 0]);
    // Cicatrice ouverte sous la porte de coffre, sangles, casque de chantier fendu.
    b.layer(0.0095, { k: 0.02 }).f('scar', SCAR, [-0.1, 1.34, 0.225], [0.08, 1.15, 0.22], 0.03, 0.036, { e: [1, 1, 0.6] }).f('scar', SCAR, [0.05, 1.3, 0.235], [-0.04, 1.2, 0.23], 0.024, 0.024, { e: [1, 1, 0.6] }); b.sym((k, n) => { b.f('chest', STRAP, [k * 0.2, A + 0.13, -0.02], [k * 0.17, 1.36, 0.23], 0.024).f('chest', STRAP, [k * 0.17, 1.36, 0.23], [k * 0.22, 1.08, 0.12], 0.022).f('leg' + n, STRAP, [k * 0.05, 0.6, 0.09], [k * 0.23, 0.6, 0.02], 0.02).f('shin' + n, STRAP, [k * 0.06, 0.4, 0.06], [k * 0.22, 0.4, 0.02], 0.02); for (let i = 0; i < 4; i++) b.add(ring(0.064 - i * 0.003, 0.011, 14), 'fore' + n, STRAP, k * (el[0] + 0.02 + i * 0.012), el[1] - 0.09 - i * 0.033, 0.02 + i * 0.009, 1.57); }); b.f('hips', STRAP, [-0.16, 0.97, 0], [0.16, 0.97, 0], 0.05, 0.05, { e: [1, 0.7, 3.4] });
    b.add(dome(0.105, 1.45, { dent: 0.03, seed: 4 }), 'head', YEL, 0, H.y + 0.035, H.z - 0.01, -0.15).add(cyl(0.028, 0.028, 0.03, 14), 'head', p(0xffe0a0, 'glow', { g: 0.6 }), 0, H.y + 0.1, H.z + 0.09, 1.4);
    // Porte de coffre : volant, verrous rayonnants, charnières.
    const c = (g, q, x, y, z, rx = 0, ry = 0, rz = 0) => b.add(g, 'plateChest', q, x, 1.27 + y, 0.25 + z, rx, ry, rz); c(cyl(0.245, 0.245, 0.06, 36), IRON, 0, 0, 0, 1.57); c(cyl(0.21, 0.215, 0.05, 36), STEEL, 0, 0, 0.035, 1.57); c(ring(0.23, 0.017, 36), BRASS, 0, 0, 0.032); c(ring(0.095, 0.013, 28), BRASS, 0, 0, 0.12); for (let i = 0; i < 5; i++) { const a = i * 1.257; c(cyl(0.009, 0.009, 0.19, 8), BRASS, Math.sin(a) * 0.047, Math.cos(a) * 0.047, 0.12, 0, 0, -a); } c(cyl(0.024, 0.03, 0.12, 14), STEEL, 0, 0, 0.09, 1.57); for (let i = 0; i < 12; i++) { const a = i * 0.5236; c(cyl(0.014, 0.014, 0.07, 10), STEEL, Math.sin(a) * 0.255, Math.cos(a) * 0.255, 0, 0, 0, -a); c(sphere(0.012, 8), IRON, Math.sin(a) * 0.17, Math.cos(a) * 0.17, 0.064); } c(box(0.06, 0.12, 0.09), IRON, 0.27, 0.1, -0.01); c(box(0.06, 0.12, 0.09), IRON, 0.27, -0.1, -0.01);
    b.sym((k, n) => {
      const K = 'plateKnee' + n, S = 'plateArm' + n; b.add(cyl(0.125, 0.125, 0.03, 26), K, IRON, k * 0.145, 0.5, 0.115, 1.57).add(ring(0.112, 0.01, 28), K, STEEL, k * 0.145, 0.5, 0.132); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (Math.hypot(i - 2, j - 2) < 2.4) b.add(box(0.026, 0.026, 0.012), K, IRON, k * 0.145 + (i - 2) * 0.036, 0.5 + (j - 2) * 0.036, 0.133);
      const paint = k > 0 ? RED : YEL; b.add(dome(0.2, 1.4, { dent: 0.04, seed: k + 5, n: 28 }), S, paint, k * 0.34, A + 0.0, 0.04, 0, 0, -k * 0.62, 1, 0.9, 1.15).add(dome(0.17, 1.35, { dent: 0.05, seed: k + 8 }), S, IRON, k * 0.41, A - 0.12, 0.04, 0, 0, -k * 1.0, 1, 0.9, 1.1); for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; b.add(sphere(0.014, 8), S, STEEL, k * (0.35 + Math.cos(a) * 0.12), A + 0.145 - Math.cos(a) * 0.05, 0.04 + Math.sin(a) * 0.17); } b.add(cyl(0.02, 0.026, 0.3, 8), S, IRON, k * 0.3, A + 0.24, -0.04, -0.3, 0, -k * 0.4); if (k > 0) b.add(plate(Array.from({ length: 8 }, (_, i) => [Math.cos(i * 0.785 + 0.39) * 0.12, Math.sin(i * 0.785 + 0.39) * 0.12]), 0.01, 0.004), S, p(0xa01c18, 'smooth'), 0.36, A + 0.42, -0.1, -0.2, 0.3, 0.2);
    });
    b.add(rock(0.24, 3), 'held', ROAD, 0, 2.1, 0.1, 0, 0, 0, 1.5, 0.55, 1.1).add(cyl(0.012, 0.012, 0.7, 6), 'held', IRON, 0.1, 2.16, 0.1, 0, 0, 1.3).add(cyl(0.012, 0.012, 0.6, 6), 'held', IRON, -0.1, 2.06, 0.2, 0.4, 0, 1.7); b.add(links(0.5, 0.03), '@ch0', IRON).add(links(0.34, 0.03), '@belt', IRON);
  },
  init(e) { e.sh = e.halo('scar', 0xff8020, 2, 0, 0.05, 0.12); e.hot = ['plateKneeL', 'plateKneeR', 'plateArmL', 'plateArmR', 'plateChest'].map(n => [n, e.halo(n, 0xffc060, 1.3, 0, 0, 0.15)]); },
  pose(e, dt, t, f) {
    const u = e.u; act(e, dt, t, { w: 1.7, stride: 0.95, lean: 0.12, width: 0.19, spread: 0.5, arms: 'wide' }, (G, { g, q, tr }) => {
      if (g === 'brace') { const s = Math.sin(e.stateK * 7); G.hips = [0, 0.76, -0.1]; G.spineR = [0.45, -0.5, 0]; G.chestR = [0.2, -0.3, 0.1]; G.headR = [-0.5, 0.75, 0]; G.footR = [0.2, Math.max(0, s) * 0.08, -0.2 - s * 0.14]; G.footL = [-0.22, 0, 0.3]; G.handR = [0.3, 0.6, 0.6]; G.handL = [-0.5, 0.85, -0.2]; }
      if (g === 'charge') { G.spineR = [0.5, -0.45, 0]; G.headR = [-0.6, 0.6, 0]; G.handR = [0.28, 1.0, 0.45]; }
      if (f.state === 'lift') { G.handR = [0.26, 1.98, 0.08]; G.handL = [-0.26, 1.98, 0.08]; } if (f.state === 'quake') { G.handR = [0.22, 2.0, -0.05]; G.handL = [-0.22, 2.0, -0.05]; }
      if (f.state === 'spent') { G.handR = [0.24, 0.12, 0.58]; G.handL = [-0.24, 0.12, 0.62]; G.hips[1] = 0.6; }
    });
    for (const [n, h] of e.hot) { const q = part(f, n), on = q ? !q.off : f.stage < 1 && !e.dead; e.wear(n, on && !e.dead, [Math.random() * 4 - 2, 3, 4]); h.u.uA.value = q?.hot && on ? 0.35 + 0.35 * Math.sin(t * 6) : 0; } e.size('held', e.smooth('held', f.state === 'lift' || (f.state === 'hurl' && e.stateK < 0.4) ? 1 : 0, dt, 14)); e.b.held.position.y = (2.02 + 0.02 * Math.sin(t * 20)) * u;
    const sc = !f.parts || has(f, 'scar') || f.stage >= 1 ? 1 : 0; e.size('scar', 0.2 + sc * 0.9); e.sh.u.uA.value *= sc; e.rage = e.smooth('rage', f.stage >= 2 ? 0.95 : 0, dt, 2); e.hang('ch0', 0.24 * u, 0.12 * u, 0.02 * u, 0.5 * u, { phase: 1, out: 0.1 }); e.hang('ch1', -0.24 * u, 0.12 * u, 0.02 * u, 0.5 * u, { phase: 3, out: 0.1 }); e.hang('belt', 0.12 * u, -0.02 * u, 0.17 * u, 0.34 * u, { phase: 2 });
    if (g3(e)) e.fx?.ring?.(f.x, f.z, 4, [0.6, 0.45, 0.35], 0.4, 0.3);
  },
  // Les dernières plaques sautent une à une, puis la cicatrice cède et le géant s'abat.
  die(e, dt, s, f) { ['plateKnee', 'plateArm', 'plateChest'].forEach((n, i) => { if (s > 0.15 + i * 0.3) e.shed(n, [i - 1, 5, 4]); }); if (s < 1.6 && e.every(dt, 16)) e.fx?.blood?.(e.world('scar'), { x: 0, y: 0.4, z: 1 }, 8, 3); if (s > 1.7 && !e.pop) { e.pop = true; e.fx?.ring?.(f.x, f.z, 11, [1.1, 0.9, 0.7], 1, 0.8); for (let i = 0; i < 5; i++) e.fx?.dust?.(f.x + (Math.random() - 0.5) * 4, f.z + 1, 14, 2.6); } },
  reset(e) { e.pop = false; e.heads = 0; e.fell = false; }
});
const g3 = e => e.step === 1 && e.foe.stage >= 2;
