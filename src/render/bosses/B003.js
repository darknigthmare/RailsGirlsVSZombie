// Butcher : boucher du Dead Mall, ventre recousu, masque de cochon en fonte, hachoir géant, crochets au bout de leurs chaînes et carcasse sur le dos.
import { p, lumps } from './body.js';
import { species, has, part, clamp } from './actor.js';
import { human, act, wield, skull } from './human.js';
import { box, cyl, plate, join, links, ring, sphere, cloth, tube, cone } from './geo.js';

const FAT = p(0x9a7260), RAW = p(0x7c2a22, 'gland'), APRON = p(0x9a9284, 'cloth'), IRON = p(0x4c4a4e, 'metal'), STEEL = p(0xa9adb6, 'metal', { r: 0.28 }), STITCH = p(0x120d0c, 'leather'), WOOD = p(0x4a2f1c, 'bark'), RUBBER = p(0x1b2a24, 'leather', { r: 0.35 }), MEAT = p(0x8a2f28, 'gland'), FATW = p(0xb9a58c, 'gland'), RIBS = p(0xb8a585, 'bone'), BELLY = p(0xa03a26, 'weak'), WHEEL = p(0x8d7a3c, 'metal');

function face(b, H) {
  skull(b, H, { skin: FAT, eye: 0xff7020, eyes: 1, ears: false }); const { y, z, r } = H;
  // Masque de cochon coulé, riveté sur le crâne.
  b.layer(r * 0.07, { k: r * 0.2 }).ball('head', IRON, [0, y + r * 0.2, z + r * 0.28], r * 1.02, { e: [0.98, 0.98, 0.8] }).f('head', IRON, [0, y - r * 0.28, z + r * 0.9], [0, y - r * 0.34, z + r * 1.85], r * 0.5, r * 0.46, { e: [1.1, 0.9, 1] }).f('head', IRON, [-r * 0.5, y - r * 0.1, z + r * 0.8], [r * 0.5, y - r * 0.1, z + r * 0.8], r * 0.3);
  b.sym(k => b.f('head', IRON, [k * r * 0.6, y + r * 0.85, z + r * 0.35], [k * r * 1.05, y + r * 1.35, z + r * 0.3], r * 0.3, r * 0.08, { e: [1, 1, 0.5] }).cut(p(0x060303, 'gland'), [k * r * 0.42, y + r * 0.18, z + r * 1.4], [k * r * 0.4, y + r * 0.16, z + r * 0.5], r * 0.19, r * 0.17, { k: 0.006 }).cut(p(0x060303, 'gland'), [k * r * 0.17, y - r * 0.3, z + r * 2.5], [k * r * 0.17, y - r * 0.3, z + r * 2.05], r * 0.11, r * 0.09, { k: 0.004 }).add(sphere(r * 0.12, 10), 'head', p(0xff7020, 'eye', { g: 1.2 }), k * r * 0.4, y + r * 0.17, z + r * 0.98).add(cone(r * 0.1, r * 0.55, 8), 'head', RIBS, k * r * 0.42, y - r * 0.5, z + r * 1.25, 0.35, 0, -k * 0.35)); for (let i = 0; i < 8; i++) b.add(sphere(r * 0.06, 6), 'head', STEEL, Math.cos(i / 7 * 3.14) * r * 0.82, y + r * 0.35 + Math.sin(i / 7 * 3.14) * r * 0.55, z + r * 0.75 - Math.sin(i / 7 * 3.14) * r * 0.1);
}
export const B003 = species('B003', {
  h: 3.4, rage: 0xff3a10, open: 0xffa030, map: { chase: 'charge', climb: 'walk', hurl: 'throw', leap: 'dive', landed: 'kneel', reel: 'drag', tangled: 'stuck' },
  build(b) {
    human(b, { m: 1.34, sh: 0.265, hip: 0.15, belly: 0.14, hunch: 0.07, head: 0.098, waist: 1.35, skin: FAT, legs: p(0x2b2f36, 'cloth'), boots: RUBBER, hands: RUBBER, noise: lumps(0.012, 3), face });
    const { A, arm: { wr } } = b; b.bone('cleaver', 'handR', -wr[0], wr[1] - 0.06, wr[2]).bone('spool', 'handL', wr[0], wr[1] - 0.06, wr[2]).bone('hookB', 'root', 0, 0, 0).bone('carcass', 'chest', 0, A, -0.2).bone('gut', 'spine', 0, 1.0, 0.24);
    b.chain('line', 'root', 14, [0, 0, 0], [0, -2, 0]).chain('apron', 'spine', 8, [0, 1.02, 0.33], [0, -0.72, 0]).chain(['h1', 'h2', 'h3'], 'hips', 6, [0, 0, 0], [0, -0.42, 0]);
    // Couture ouverte du ventre : ce qui luit quand il s'arrête.
    b.layer(0.011, { k: 0.03 }).f('gut', BELLY, [-0.05, 1.2, 0.262], [0.06, 1.0, 0.335], 0.045, 0.06, { e: [0.8, 1, 0.5] }).f('chest', STITCH, [-0.19, A + 0.09, 0.02], [-0.14, 1.3, 0.2], 0.022).f('chest', STITCH, [0.19, A + 0.09, 0.02], [0.14, 1.3, 0.2], 0.022);
    for (let i = 0; i < 8; i++) b.add(cyl(0.005, 0.005, 0.1, 5), 'gut', STITCH, -0.05 + i * 0.015, 1.21 - i * 0.03, 0.29 + i * 0.009, 0, 0, 1.3 + (i % 2) * 0.4);
    b.add(cloth(0.62, 0.74, { rag: 0.16, fold: 0.014, folds: 2, wrap: 0.3, seed: 8, nx: 20, ny: 20, flare: 0.1 }), '@apron', APRON, 0, 1.02, 0.33);
    // Carcasse pendue dans le dos.
    b.layer(0.013, { k: 0.05 }).f('carcass', MEAT, [0, A + 0.02, -0.28], [0.02, 0.86, -0.32], 0.13, 0.1, { e: [1, 1, 0.8] }).f('carcass', FATW, [0.1, A - 0.1, -0.33], [0.1, 1.0, -0.34], 0.05, 0.04).f('carcass', MEAT, [0.07, A + 0.1, -0.28], [0.17, A + 0.34, -0.26], 0.06, 0.03).f('carcass', MEAT, [-0.07, A + 0.1, -0.28], [-0.17, A + 0.32, -0.26], 0.06, 0.03).f('carcass', MEAT, [0.06, 0.88, -0.32], [0.12, 0.66, -0.3], 0.055, 0.025).f('carcass', MEAT, [-0.05, 0.88, -0.32], [-0.1, 0.68, -0.3], 0.055, 0.025); for (let i = 0; i < 6; i++) b.sym(k => b.add(ring(0.12, 0.012, 14, 1.9), 'carcass', RIBS, 0, 1.3 - i * 0.055, -0.3, 1.57, k > 0 ? 0 : 3.14, k > 0 ? -1.2 : 1.9 - 1.2 + 0.2));
    // Hachoir : une lame de guillotine de rayon boucherie.
    const X = -wr[0], Y = wr[1] - 0.06, Z = wr[2], c = (g, q, x, y, z = 0, rx = 0, ry = 0, rz = 0) => b.add(join([[g, x, y, z, rx, ry, rz]]), 'cleaver', q, X, Y, Z, 0, -Math.PI / 2, 0);
    c(plate([[-0.03, 0], [0.4, -0.03], [0.44, 0.1], [0.43, 0.66], [0.36, 0.78], [-0.03, 0.74]], 0.024, 0.01, [Array.from({ length: 14 }, (_, i) => [0.31 + Math.cos(i / 14 * 6.28) * 0.04, 0.66 + Math.sin(i / 14 * 6.28) * 0.04])]), IRON, 0, 0.18); c(plate([[0.4, -0.05], [0.49, 0.08], [0.48, 0.68], [0.36, 0.8], [0.43, 0.64], [0.44, 0.1]], 0.012, 0.006), STEEL, 0, 0.18); c(box(0.07, 0.8, 0.045), IRON, -0.03, 0.55); c(cyl(0.026, 0.03, 0.42, 10), WOOD, 0, 0); for (let i = 0; i < 4; i++) c(sphere(0.012, 6), STEEL, 0, -0.1 + i * 0.07, 0.028);
    const hook = (bone, q, x, y, z, s = 1) => { b.add(tube([[0, 0.1 * s, 0], [0, -0.05 * s, 0], [0.02 * s, -0.16 * s, 0], [0.1 * s, -0.2 * s, 0], [0.17 * s, -0.13 * s, 0], [0.165 * s, -0.05 * s, 0]], 0.017 * s, 22, 8), bone, q, x, y, z); b.add(cone(0.017 * s, 0.08 * s, 8), bone, q, x + 0.164 * s, y - 0.015 * s, z); };
    b.layer(0.02); hook('hookB', p(0xffb060, 'weak'), 0, 0, 0, 2.1); hook('hookB', STEEL, 0, 0, 0.02, 2.05); b.add(ring(0.05, 0.016), 'hookB', IRON, 0, 0.25, 0);
    b.add(links(2, 0.045), '@line', IRON).add(links(0.32, 0.022), '@h1', IRON); hook('@h1', STEEL, 0, -0.34, 0, 0.8);
    b.add(cyl(0.075, 0.075, 0.09, 18), 'spool', WHEEL, X * -1, Y, Z, 1.57); for (const k of [-1, 1]) b.add(cyl(0.11, 0.11, 0.014, 22), 'spool', IRON, -X, Y, Z + k * 0.05, 1.57); for (let i = 0; i < 5; i++) b.add(ring(0.08, 0.014, 16), 'spool', IRON, -X, Y, Z - 0.034 + i * 0.017);
    b.f('hips', STITCH, [-0.19, 0.93, 0.03], [0.19, 0.93, 0.03], 0.05, 0.05, { e: [1, 0.55, 3.6] });
  },
  init(e) { e.g1 = e.halo('gut', 0xff6a20, 1.4, 0, 0.05, 0.3); e.hk = e.halo('hookB', 0xffb050, 1.2, 0, 0, 0); },
  pose(e, dt, t, f) {
    const u = e.u, out = ['hook', 'reel', 'tangled'].includes(f.state), h = e.smooth('out', out ? 1 : 0, dt, 9);
    const C = act(e, dt, t, { w: 1.7, stride: 0.8, lean: 0.02, width: 0.18, spread: 0.44, arms: 'wide' }, (G, { g, sw, k }) => {
      G.hipsR[2] *= 1.6; if (g === 'walk' || g === 'idle' || g === 'charge') { G.handR = [0.5, 1.0 + sw * 0.05 * k, 0.24]; G.shaft = [0.15, 1, 0.5]; G.handL = [-0.5, 1.1, 0.3]; if (g === 'charge') { G.spineR[0] = 0.22; G.handR = [0.44, 1.7, 0]; G.shaft = [0.1, 1, -0.5]; } }
      if (f.state === 'hook') { const a = e.stateK * 8; G.handL = [-0.45 + Math.cos(a) * 0.12, 1.95, Math.sin(a) * 0.12]; G.handR = [0.5, 0.9, 0.1]; }
      if (f.state === 'reel') { const a = Math.sin(e.stateK * 7); G.handL = [-0.12, 1.2 + a * 0.06, 0.55 - a * 0.16]; G.handR = [0.12, 1.12 - a * 0.06, 0.5 + a * 0.16]; G.spineR = [-0.2, 0, 0]; G.chestR = [-0.15, 0, 0]; G.headR = [0.1, 0, 0]; G.footL = [-0.22, 0, 0.42]; G.footR = [0.2, 0, -0.3]; G.shaft = [1, 0.3, 0]; }
      if (f.state === 'tangled') { G.handL = [0.1, 1.15, 0.5]; G.handR = [0.5, 0.95, 0.1]; G.spineR = [0.1, 0.35, 0.1]; G.chestR = [0.1, 0.3, 0]; G.footL = [-0.2, 0, 0.35]; }
    }); wield(e, C, 'cleaver');
    // La chaîne va de sa main au crochet, lancé vers hookAt ou tournoyant au-dessus de lui.
    const H = e.model('handL', 0, -0.06 * u, 0), at = f.hookAt, a = e.stateK * 8, q = f.state === 'hook' ? clamp((e.stateK - 0.8) * 3) : 1, spin = [H.x + Math.cos(a) * 1.5 * u * 0.6, H.y + 0.7, H.z + Math.sin(a) * 1.5 * u * 0.6], w = at ? e.local(at.x, at.y ?? 1.2, at.z) : { x: 0.6, y: 1.2, z: 7 }, E = [spin[0] + (w.x - spin[0]) * q, spin[1] + (w.y - spin[1]) * q, spin[2] + (w.z - spin[2]) * q], hp = part(f, 'hook'); if (f.state === 'tangled' && hp) { const k = 1 / e.holder.scale.x, j = 0.04 * Math.sin(t * 17); E[0] = hp.x * k + j; E[1] = hp.y * k + 0.2; E[2] = hp.z * k; } const sag = 0.25 * (1 - q * 0.7);
    if (h > 0.02) { e.arc('line', [H.x, H.y, H.z], [(E[0] - H.x) * 0.3, -sag, (E[2] - H.z) * 0.3], E, [(E[0] - H.x) * 0.3, sag, (E[2] - H.z) * 0.3], { size: () => h }); e.b.hookB.position.set(E[0], E[1] - 0.2, E[2]); e.b.hookB.rotation.set(1.2 * q, t * (1 - q) * 3, 0); } else e.curve('line', (v, o) => o.set(H.x, H.y, H.z), () => 0.001);
    e.size('hookB', h).size('cleaver', f.state === 'reel' ? 0 : 1); e.hk.u.uA.value = h * 0.6; e.b.spool.rotation.z = f.state === 'reel' ? -t * 9 : t;
    e.hang('apron', 0, -0.05 * u, 0.33 * u, 0.72 * u, { out: 0.1, stiff: 1.6, sway: 0.02 }); e.hang('h1', 0.24 * u, -0.02 * u, 0.12 * u, 0.42 * u, { phase: 1 }); e.hang('h2', -0.25 * u, -0.02 * u, 0.08 * u, 0.42 * u, { phase: 2 }); e.hang('h3', -0.16 * u, -0.02 * u, -0.2 * u, 0.42 * u, { phase: 4 });
    e.b.carcass.rotation.set(-(e.sw ?? 0) * 0.08, 0, (e.sw ?? 0) * 0.12); e.size('gut', 1 + Math.sin(t * 5) * 0.05); e.rage = e.smooth('rage', f.stage >= 2 ? 0.5 : 0, dt, 2);
    if (e.every(dt, 3) && !e.dead && e.fx?.gore) { const g = e.world('cleaver'); e.fx.drip(g); }
  },
  die(e, dt, s) { if (s > 0.3) { e.shed('cleaver', [-1.5, 3, 2.5], { floor: 0.1 }); } if (s > 1.6) e.shed('carcass', [0.6, 2, -1], { floor: 0.3 }); },
  reset(e) { e.fell = false; }
});
