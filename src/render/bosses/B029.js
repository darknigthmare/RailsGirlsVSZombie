// Apocalypse : la horde entière. Quand il n'en reste plus, les corps s'entassent, s'enlacent et se lèvent : un géant fait de gens.
import { p, lumps } from './body.js';
import { species, has, clamp, mix, ease } from './actor.js';
import { human, act, visage } from './human.js';
import { sphere, tube, cone } from './geo.js';
import { corpse, sheath, SKINS } from './crowd.js';

const MEAT = p(0x54241e, 'gland'), DEEP = p(0x2a0f0e, 'gland'), KNOT = p(0xff8a30, 'weak', { g: 1.4 }), SINEW = p(0x8a4a3c, 'gland'), BONE = p(0xa8976f, 'bone');

// Pas de tête : trois torses dressés dont les bras forment une couronne, et un visage fait de plusieurs.
function face(b, H) { const { y, z, r } = H; b.ball('head', MEAT, [0, y, z], r * 1.0).f('jaw', MEAT, [0, y - r * 0.5, z + r * 0.1], [0, y - r * 0.8, z + r * 0.4], r * 0.5, r * 0.4); }
export const B029 = species('B029', {
  h: 6, rage: 0xff5a18, open: 0xffa030, map: { colossus: 'walk', gather: 'gather', shed: 'shed' },
  build(b) {
    human(b, { m: 1.95, sh: 0.43, hip: 0.22, arm: 1.5, hunch: 0.16, head: 0.14, waist: 1.0, leg: 1.1, skin: MEAT, top: MEAT, legs: DEEP, boots: MEAT, sole: false, hand: 1.6, face, cell: 0.029, noise: lumps(0.03, 3) });
    const s = b.s, { A, H, arm: { el, wr } } = b, M = (x, y, z) => [x * s, y * s, z * s]; b.bone('knot', 'chest', 0, 1.02, 0.4).bone('flapL', 'chest', 0.2, 1.1, 0.3).bone('flapR', 'chest', -0.2, 1.1, 0.3); ['chest', 'chest', 'spine', 'spine', 'armL', 'armR', 'foreL', 'foreR'].forEach((q, i) => { const a = [[0.36, 1.42, 0.3], [-0.34, 1.44, 0.28], [0.3, 0.98, 0.22], [-0.3, 0.98, 0.22], [0.52, 1.2, 0.2], [-0.52, 1.2, 0.2], [0.66, 0.85, 0.22], [-0.66, 0.85, 0.22]][i]; b.bone('w' + i, q, ...a); });
    // Le nœud : cages thoraciques soudées, plusieurs cœurs battant ensemble.
    b.layer(0.012, { k: 0.03 }).ball('knot', KNOT, [0, 1.02, 0.42], 0.1); for (let i = 0; i < 9; i++) { const a = i * 2.4, h = i / 4.5 - 0.9, c = Math.sqrt(1 - h * h); b.ball('knot', i % 3 ? KNOT : SINEW, [Math.cos(a) * c * 0.1, 1.02 + h * 0.1, 0.42 + Math.sin(a) * c * 0.09], 0.05); } for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; b.f('chest', SINEW, [Math.sin(a) * 0.22, 1.02 + Math.cos(a) * 0.22, 0.3], [Math.sin(a + 0.3) * 0.11, 1.02 + Math.cos(a + 0.3) * 0.11, 0.38], 0.035, 0.02); }
    b.s = 1; const near = P => Math.hypot(P.x, P.y - 3.4) < 0.95 && P.z > 0.5, L = (n, a, c, r1, r2, o) => sheath(b, n, M(...a), M(...c), r1, r2, o);
    // Torse, ventre, hanches.
    L('chest', [0, 1.2, 0.02], [0, 1.46, 0.05], 1.25, 1.1, { ring: 8, step: 0.78, seed: 2, skip: near }); L('spine', [0, 0.92, 0], [0, 1.2, 0], 1.0, 1.15, { ring: 6, step: 0.95, seed: 3, skip: near }); L('hips', [0, 0.82, 0], [0, 0.94, 0], 0.85, 0.95, { ring: 7, seed: 4 });
    b.sym((k, n) => {
      const q = k > 0 ? 0 : 20; L('arm' + n, [k * 0.44, A + 0.02, 0.06], [k * el[0], el[1], el[2]], 0.72, 0.55, { ring: 5, step: 0.8, seed: 5 + q, scale: 0.95 }); L('fore' + n, [k * el[0], el[1], el[2]], [k * wr[0], wr[1], wr[2]], 0.52, 0.46, { ring: 4, step: 0.7, seed: 6 + q, scale: 0.92 }); L('hand' + n, [k * wr[0], wr[1], wr[2]], [k * wr[0], wr[1] - 0.12, wr[2] + 0.02], 0.4, 0.45, { ring: 4, seed: 7 + q, scale: 0.8 });
      L('leg' + n, [k * 0.22, 0.86, 0], [k * 0.24, 0.52, 0.02], 0.72, 0.6, { ring: 5, step: 0.86, seed: 8 + q }); L('shin' + n, [k * 0.24, 0.5, 0.02], [k * 0.24, 0.13, -0.01], 0.55, 0.5, { ring: 5, step: 0.86, seed: 9 + q, scale: 0.95 }); for (let i = 0; i < 5; i++) corpse(b, 'foot' + n, [k * 0.82 + (i - 2) * 0.24, 0.22, 0.45 - Math.abs(i - 2) * 0.1], [(i - 2) * 0.3, 0, 1], [0, i % 2 ? 1 : -1, 0.2], i + q, 0.85);
      // Deux corps ferment la poitrine comme des volets ; les autres se débattent encore.
      corpse(b, 'flap' + n, [k * 0.42, 3.5, 1.42], [-k * 0.35, 1, 0], [0, 0, -1], 3 + q, 1); corpse(b, 'flap' + n, [k * 0.3, 3.05, 1.5], [k * 0.5, -1, 0], [0, 0, 1], 6 + q, 0.95);
    });
    [[1.2, 4.75, 1.0], [-1.13, 4.8, 0.95], [1.0, 3.25, 1.15], [-1.0, 3.25, 1.15], [1.85, 4.0, 0.75], [-1.85, 4.0, 0.75], [2.25, 2.8, 0.9], [-2.25, 2.8, 0.9]].forEach((q, i) => corpse(b, 'w' + i, q, [(i % 2 ? -1 : 1) * 0.35, 0.8, 0.75], [(i % 2 ? -1 : 1) * 0.5, -0.4, 1], i * 3, 1));
    // Couronne : bustes tendus vers le ciel, bras ouverts.
    const hy = H.y * s, hz = H.z * s; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.2; corpse(b, 'head', [Math.sin(a) * 0.38, hy + 0.18, hz + Math.cos(a) * 0.36], [Math.sin(a) * 0.55, 1, Math.cos(a) * 0.55], [Math.sin(a), 0, Math.cos(a)], i * 3, 0.9); } b.layer(0.036, { k: 0.12 }); visage(b, 'head', 0, hy - 0.1, hz + 0.52, 0.34, { skin: SKINS[0], eye: 0xffa030, open: 1.7 }); visage(b, 'head', 0.42, hy - 0.22, hz + 0.38, 0.27, { skin: SKINS[2], ry: 0.8, rz: -0.3, eye: 0xffa030, open: 1.4 }); visage(b, 'head', -0.42, hy - 0.16, hz + 0.38, 0.27, { skin: SKINS[1], ry: -0.8, rz: 0.25, eye: 0xffa030, open: 1.5 });
    for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 2.2 + (i % 9) * 0.32; b.add(tube([[Math.sin(a) * 1.2, y, Math.cos(a) * 1.0], [Math.sin(a + 0.25) * 1.55, y + 0.35, Math.cos(a + 0.25) * 1.3], [Math.sin(a + 0.6) * 1.2, y + 0.55, Math.cos(a + 0.6) * 1.0]], 0.035, 12, 5), y > 3.8 ? 'chest' : 'spine', SINEW); } for (let i = 0; i < 12; i++) b.add(cone(0.06, 0.7, 6), 'chest', BONE, Math.sin(i * 2.1) * 1.3, 4.7 + (i % 3) * 0.12, -0.75 - (i % 2) * 0.2, -1 - (i % 3) * 0.2, 0, Math.sin(i * 2.1)); b.s = s;
  },
  init(e) { e.kh = e.halo('knot', 0xff9030, 4, 0, 0, 0.6); },
  pose(e, dt, t, f) {
    const st = f.state, m = f.mass ?? 1, up = st === 'gather' ? ease(clamp(m)) : 1, open = f.open || has(f, 'knot') || e.dead;
    act(e, dt, t, { w: 2.6, stride: 0.72, lean: 0.12, width: 0.27, spread: 0.68, arms: 'wide', kneelTime: 1.6, rate: { walk: 4.5, idle: 3, raise: 3.6, gather: 5, shed: 5 } }, (G, { g, q, slow, A }) => {
      if (g === 'gather') { G.hips = [0, mix(0.35, 0.86, up), 0]; G.spineR = [0.9 * (1 - up), 0, 0]; G.chestR = [0.8 * (1 - up) - 0.25 * up, 0, 0]; G.headR = [0.4 - up * 0.9, 0, 0]; G.handR = [0.75, mix(0.1, 1.2, up), 0.4]; G.handL = [-0.75, mix(0.1, 1.2, up), 0.4]; G.footR = [0.34, 0, 0.1]; G.footL = [-0.34, 0, 0]; G.jaw = [up]; }
      if (g === 'shed') { G.hips = [0, 0.72, -0.05]; G.spineR = [-0.12, 0, slow * 0.05]; G.chestR = [-0.32, 0, 0.1]; G.headR = [-0.35, 0.3, 0.3]; G.handR = [0.9, 0.62, -0.1]; G.handL = [-0.9, 0.55, 0]; G.footR = [0.36, 0, -0.15]; G.footL = [-0.34, 0, 0.2]; } if (g === 'raise') { G.handR = [0.5, A + 0.62 * q, 0.05]; G.handL = [-0.72, 0.8, 0.2]; G.spineR = [-0.18 * q, 0.35 * q, 0]; }
      if (g === 'walk' || g === 'idle') { G.handR[1] -= 0.18; G.handL[1] -= 0.18; } });
    // Chaque corps tire de son côté ; en se dressant, ils prennent leur place l'un après l'autre.
    for (let i = 0; i < 8; i++) { const b = e.b['w' + i], w = Math.sin(t * (2.3 + i * 0.31) + i * 2), k = e.dead ? 0.2 : open ? 1.8 : 1; b.rotation.set(w * 0.22 * k, Math.sin(t * 1.7 + i) * 0.3 * k, w * 0.25 * k); if (!e.gone.has('w' + i)) e.size('w' + i, clamp(up * 9 - i)); }
    const o = e.smooth('flap', open ? 1 : 0, dt, 6), j = Math.sin(t * 7) * 0.05 * o; e.b.flapL.rotation.set(j, o * 1.5, -o * 0.5); e.b.flapR.rotation.set(-j, -o * 1.5, o * 0.5); const bt = Math.pow(Math.max(0, Math.sin(t * 5)), 5) + 0.6 * Math.pow(Math.max(0, Math.sin(t * 5 + 1.3)), 5); e.beat = bt * o; e.size('knot', 0.7 + o * 0.45 + bt * 0.12); e.kh.u.uA.value = o * (0.55 + bt * 0.4) * (e.dead ? Math.max(0, 1 - e.dt / 1.5) : 1);
    if (!f.hidden) { if (st === 'gather' && e.every(dt, 26)) { const a = Math.random() * 6.28, r = 1 + Math.random() * 2.5; e.fx?.dust?.(f.x + Math.sin(a) * r, f.z + Math.cos(a) * r, 5, 1.2); } if (open && !e.dead && e.every(dt, 6)) { const w = e.world('knot'); e.fx?.blood?.(w, { x: Math.sin(f.heading), y: 0.2, z: Math.cos(f.heading) }, 6, 1.4); } if (e.step === 1) e.fx?.ring?.(f.x, f.z, 5, [0.8, 0.6, 0.5], 0.6, 0.4); } e.rage = e.smooth('rage', open ? 0.5 : 0.12, dt, 2);
  },
  // Il se défait : les corps tombent un à un, puis tout s'effondre.
  die(e, dt, s, f) { for (let i = 0; i < 8; i++) if (s > 0.25 + i * 0.16) e.shed('w' + i, [(i % 2 ? -1 : 1) * (2 + i * 0.3), 3 + (i % 3), 2.5], { floor: 0.25, spin: 4 }); if (s > 0.9) { e.shed('flapL', [2.5, 3, 4], { floor: 0.3 }); e.shed('flapR', [-2.5, 3, 4], { floor: 0.3 }); } const k = ease(clamp((s - 1.8) / 1.4)); e.b.root.scale.set(1 + k * 0.22, 1 - k * 0.38, 1 + k * 0.22); if (s > 2.5 && !e.heap) { e.heap = true; e.fx?.dust?.(f.x, f.z, 40, 4); e.fx?.ring?.(f.x, f.z, 9, [1.1, 0.9, 0.8], 1); } },
  reset(e) { e.fell = e.heap = false; }
});
