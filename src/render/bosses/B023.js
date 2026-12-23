// Cyber Tyrant : cadavre couronné d'acier, exosquelette à câbles, bouclier hexagonal d'une couleur et d'un symbole, antenne de pirate.
import * as T from 'three';
import { p, lumps } from './body.js';
import { species, has, clamp } from './actor.js';
import { aura } from './skin.js';
import { human, act, skull } from './human.js';
import { box, cyl, plate, rect, ring, sphere, tube, cone, dome, join, gear, dented } from './geo.js';

export const CODES = [0x20d8ff, 0xffa818, 0xff2818];
const FLESH = p(0x6d5c58), WIRE = p(0x0d0e12, 'leather', { r: 0.4 }), ARMOR = p(0x2b303c, 'metal', { r: 0.35 }), EDGE = p(0x8f98a8, 'metal', { r: 0.25 }), WHITE = p(0xc4c8d0, 'smooth'), LED = p(0x40e0ff, 'glow', { g: 0.9 }), GOLD = p(0xa8842f, 'metal', { r: 0.3 }), REACT = p(0xff9a30, 'weak', { g: 1.2 }), SCREEN = p(0x40e0ff, 'glow', { g: 0.4 }), COPPER = p(0x8f4a22, 'metal');

function face(b, H) {
  skull(b, H, { skin: FLESH, eye: 0x40e0ff, eyes: 1.4, ears: false }); const { y, z, r } = H;
  // Moitié droite en acier, visière, couronne de lames d'antennes.
  b.add(dome(r * 1.04, 1.75, { dent: 0, n: 24, thick: 0.05 }), 'head', ARMOR, -r * 0.06, y + r * 0.22, z - r * 0.08, 0, 0, 0.5, 0.95, 1, 1.12).add(cyl(r * 0.24, r * 0.2, r * 0.3, 16), 'head', EDGE, -r * 0.37, y - r * 0.02, z + r * 0.86, 1.57).add(cyl(r * 0.17, r * 0.17, r * 0.06, 16), 'head', LED, -r * 0.37, y - r * 0.02, z + r * 1.02, 1.57);
  b.add(cyl(r * 1.12, r * 1.08, r * 0.22, 26), 'head', GOLD, 0, y + r * 0.72, z - r * 0.08, -0.12); for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.42, h = r * (1.15 - Math.abs(i - 4) * 0.13); b.add(plate([[-r * 0.13, 0], [r * 0.13, 0], [r * 0.06, h * 0.7], [0, h], [-r * 0.06, h * 0.7]], 0.008, 0.004), 'head', i % 2 ? GOLD : EDGE, Math.sin(a) * r * 1.08, y + r * 0.78, z - r * 0.08 + Math.cos(a) * r * 1.08, -0.22, a, 0).add(sphere(r * 0.055, 8), 'head', LED, Math.sin(a) * r * 1.13, y + r * 0.86, z - r * 0.02 + Math.cos(a) * r * 1.12); }
  b.sym(k => { for (let i = 0; i < 3; i++) b.add(tube([[k * r * 0.7, y - r * (0.1 + i * 0.2), z - r * 0.5], [k * r * (1.2 + i * 0.1), y - r * 0.9, z - r * 0.7], [k * r * 1.2, y - r * 1.9, z - r * 0.9]], r * 0.09, 16), 'neck', WIRE); });
}
export const B023 = species('B023', {
  h: 3.7, rage: 0x30c8ff, open: 0xffb040, map: { coded: 'cast', punish: 'raise', decoded: 'kneel', swarm: 'cast', hack: 'cast', strike: 'raise', rebooting: 'down' },
  build(b) {
    human(b, { m: 1.2, sh: 0.26, hip: 0.12, hunch: 0.03, head: 0.09, waist: 0.8, skin: FLESH, top: FLESH, arms: WIRE, fore: ARMOR, hands: ARMOR, legs: WIRE, boots: ARMOR, noise: lumps(0.004, 7), face });
    const { A, arm: { el, wr } } = b; b.bone('mast', 'chest', 0.12, A, -0.16).bone('dish', 'mast', 0.12, A + 0.45, -0.16).bone('reactor', 'chest', 0, 1.3, 0.14).bone('doorL', 'chest', 0.11, 1.3, 0.15).bone('doorR', 'chest', -0.11, 1.3, 0.15).bone('claw', 'foreR', -wr[0], wr[1], wr[2]).bone('term', 'foreL', wr[0], wr[1] + 0.1, wr[2]).chain(['c0', 'c1', 'c2', 'c3'], 'chest', 9, [0, 0, 0], [0, -1, 0]);
    // Plastron en deux battants sur le réacteur, dorsale et épaules en plaques superposées.
    b.sym((k, n) => { b.add(plate([[0, -0.13], [k * 0.12, -0.17], [k * 0.19, -0.05], [k * 0.2, 0.1], [k * 0.08, 0.15], [0, 0.12]].map(q => q), 0.035, 0.014), 'door' + n, ARMOR, k * 0.004, 1.31, 0.165, -0.06, k * 0.36, 0).add(box(0.012, 0.2, 0.02), 'door' + n, LED, k * 0.03, 1.31, 0.19, -0.06).add(box(0.09, 0.014, 0.014), 'door' + n, EDGE, k * 0.1, 1.24, 0.168, -0.06, k * 0.4, 0.2);
      for (let i = 0; i < 3; i++) b.add(dome(0.135 - i * 0.008, 1.05, { dent: 0.01, seed: i, n: 26 }), 'arm' + n, i % 2 ? EDGE : ARMOR, k * (0.27 + i * 0.028), A + 0.03 - i * 0.05, 0.01, 0, 0, -k * (0.55 + i * 0.3)); b.add(ring(0.105, 0.007, 24), 'arm' + n, LED, k * 0.31, A - 0.05, 0.01, 1.57, k * 0.75);
      b.add(box(0.05, 0.24, 0.05), 'arm' + n, ARMOR, k * (el[0] + 0.03), el[1] + 0.13, 0.01, 0, 0, k * 0.2).add(cyl(0.055, 0.055, 0.12, 18), 'fore' + n, EDGE, k * el[0], el[1], el[2], 0, 0, 1.57).add(cyl(0.03, 0.03, 0.13, 14), 'fore' + n, LED, k * el[0], el[1], el[2], 0, 0, 1.57).add(cyl(0.065, 0.048, 0.2, 10), 'fore' + n, ARMOR, k * (el[0] + wr[0]) / 2, (el[1] + wr[1]) / 2, 0.02, -0.2, 0, k * 0.15);
      b.add(plate([[-0.06, 0.16], [0.06, 0.16], [0.075, 0], [0.045, -0.18], [-0.045, -0.18], [-0.075, 0]], 0.04, 0.014), 'leg' + n, ARMOR, k * 0.14, 0.74, 0.095, -0.05).add(plate([[-0.05, 0.14], [0.05, 0.14], [0.06, 0.02], [0.03, -0.16], [-0.03, -0.16], [-0.06, 0.02]], 0.04, 0.014), 'shin' + n, EDGE, k * 0.138, 0.32, 0.06, 0.05).add(dome(0.066, 1.4, { dent: 0 }), 'shin' + n, ARMOR, k * 0.134, 0.5, 0.055, 1.57).add(cyl(0.02, 0.02, 0.012, 12), 'shin' + n, LED, k * 0.134, 0.5, 0.122, 1.57); for (let i = 0; i < 4; i++) b.add(tube([[k * 0.17, 0.9 - i * 0.01, -0.06], [k * (0.21 + i * 0.012), 0.7, -0.1], [k * 0.16, 0.5, -0.06]], 0.01, 16), 'leg' + n, WIRE); });
    b.add(sphere(0.062, 18), 'reactor', REACT, 0, 1.31, 0.125).add(ring(0.075, 0.014, 26), 'reactor', EDGE, 0, 1.31, 0.14).add(gear(0.105, 0.09, 0.02, 16), 'reactor', COPPER, 0, 1.31, 0.12); for (let i = 0; i < 6; i++) b.add(box(0.05 - i * 0.003, 0.028, 0.06), i > 3 ? 'spine' : 'chest', EDGE, 0, A - 0.02 - i * 0.075, -0.13 + i * 0.006); b.add(box(0.26, 0.24, 0.1), 'chest', ARMOR, 0, 1.33, -0.17).add(box(0.2, 0.012, 0.012), 'chest', LED, 0, 1.38, -0.222).add(box(0.2, 0.012, 0.012), 'chest', LED, 0, 1.31, -0.222); b.layer(0.01).f('hips', ARMOR, [-0.1, 0.97, 0], [0.1, 0.97, 0], 0.045, 0.045, { e: [1, 0.8, 3.1] }); b.add(plate([[-0.07, 0.05], [0.07, 0.05], [0.05, -0.12], [0, -0.17], [-0.05, -0.12]], 0.03, 0.01), 'hips', EDGE, 0, 0.95, 0.15, -0.08);
    b.add(cyl(0.02, 0.028, 0.5, 10), 'mast', EDGE, 0.12, A + 0.2, -0.16).add(cyl(0.012, 0.012, 0.36, 8), 'dish', EDGE, 0.12, A + 0.6, -0.16); for (let i = 0; i < 4; i++) b.add(box(0.36 - i * 0.07, 0.012, 0.012), 'dish', GOLD, 0.12, A + 0.5 + i * 0.075, -0.16); b.add(sphere(0.06, 16), 'dish', p(0xff9a30, 'weak', { g: 1.2 }), 0.12, A + 0.82, -0.16).add(dome(0.16, 1.0, { dent: 0, n: 24, thick: 0.04 }), 'dish', WHITE, 0.12, A + 0.42, -0.06, -1.57);
    // Pince de droite, terminal de gauche.
    for (let i = 0; i < 3; i++) { const a = i * 2.094; b.add(join([[plate([[-0.02, 0], [0.02, 0], [0.03, -0.12], [0.012, -0.26], [-0.012, -0.12]], 0.02, 0.006), 0, 0, 0.055, -0.25]]), 'claw', EDGE, -wr[0], wr[1] - 0.02, wr[2], 0, a, 0); } b.add(sphere(0.035, 12), 'claw', LED, -wr[0], wr[1] - 0.08, wr[2]); b.add(box(0.14, 0.18, 0.02), 'term', ARMOR, wr[0] + 0.04, wr[1] + 0.12, wr[2] + 0.055, -0.2, 0.3).add(box(0.115, 0.15, 0.01), 'term', SCREEN, wr[0] + 0.045, wr[1] + 0.12, wr[2] + 0.069, -0.2, 0.3);
    b.layer(0.012).f('@c0', WIRE, [0, 0, 0], [0, -1, 0], 0.021, 0.017); for (let i = 0; i < 9; i++) b.add(ring(0.022, 0.006, 10), '@c0', i % 3 ? COPPER : LED, 0, -0.08 - i * 0.1, 0, 1.57);
  },
  init(e) {
    e.rh = e.halo('reactor', 0xff9030, 1.7, 0, 0, 0.25); e.ah = e.halo('dish', 0xff9030, 1.3, 0, 0.8, 0); e.sh = aura(CODES[0], { power: 1.3, fill: 0.018, hex: 1.5 }); e.sphere = new T.Mesh(new T.SphereGeometry(1.8, 40, 28), e.sh); e.sphere.position.set(0, 2, 0.4); e.sphere.renderOrder = 7; e.holder.add(e.sphere);
    // Symboles ● ▲ ■ devant le bouclier : la couleur n'est jamais seule à parler.
    const g = [new T.CircleGeometry(0.34, 32), new T.CircleGeometry(0.42, 3, Math.PI / 2), new T.PlaneGeometry(0.6, 0.6)]; e.marks = g.map((q, i) => { const m = new T.Mesh(q, new T.MeshBasicMaterial({ color: new T.Color(CODES[i]).multiplyScalar(3), transparent: true, opacity: 0.85, depthWrite: false, side: T.DoubleSide, fog: false })), r = new T.Mesh(new T.RingGeometry(0.52, 0.57, 40), m.material); m.add(r); m.scale.setScalar(0.72); m.position.set(0, 1.9, 2.3); m.renderOrder = 8; e.holder.add(m); return m; });
  },
  pose(e, dt, t, f) {
    const u = e.u, open = f.open || e.dead, code = f.code ?? 0, shield = !open && !['hack', 'strike', 'rebooting'].includes(f.state) && (!f.parts || has(f, 'shield')) ? 1 : 0, mast = f.state === 'hack' || has(f, 'antenna') ? 1 : 0;
    act(e, dt, t, { w: 0.9, stride: 0.75, lean: 0, width: 0.17, spread: 0.42, arms: 'wide' }, (G, { g, q, slow }) => {
      if (g === 'cast' || g === 'idle') { G.handR = [0.6, 1.2 + slow * 0.05, 0.3]; G.handL = [-0.6, 1.2 - slow * 0.05, 0.3]; G.chestR = [-0.12, 0, 0]; G.headR = [-0.1, Math.sin(t * 0.7) * 0.2, 0]; G.hips[1] += 0.02; }
      if (f.state === 'hack') { G.handL = [-0.12, 1.25, 0.42]; G.handR = [0.02 + Math.sin(t * 17) * 0.02, 1.2, 0.46]; G.headR = [0.3, 0.25, 0]; G.spineR = [0.12, 0, 0]; } if (f.state === 'rebooting') G.headR[2] += Math.sin(t * 40) * 0.1 * (Math.sin(t * 3) > 0 ? 1 : 0);
    });
    const k = e.smooth('k', shield, dt, shield ? 5 : 16); e.sphere.visible = k > 0.02; e.sphere.scale.setScalar((0.85 + 0.15 * k) * (1 + 0.01 * Math.sin(t * 5))); e.sh.uniforms.uA.value = k * (0.8 + 0.6 * (f.state === 'punish' ? Math.abs(Math.sin(t * 12)) : 0)); e.sh.uniforms.uT.value = t; e.sh.uniforms.uC.value.setHex(CODES[code]); e.marks.forEach((m, i) => { m.visible = i === code && k > 0.3; m.rotation.z = 0; m.children[0].rotation.z = t; m.material.opacity = 0.85 * k; });
    const o = e.smooth('door', open && f.state !== 'rebooting' ? 1 : 0, dt, 8); e.b.doorL.rotation.y = o * 1.5; e.b.doorR.rotation.y = -o * 1.5; e.b.reactor.rotation.z = 0; e.rh.u.uA.value = o * (0.8 + 0.2 * Math.sin(t * 11)) * (e.dead ? Math.max(0, 1 - e.dt * 0.6) : 1);
    const m = e.smooth('mast', mast, dt, 4); e.b.mast.scale.set(1, 0.25 + m * 0.75, 1); e.size('dish', 0.2 + m * 0.8); e.b.dish.rotation.y = t * 1.6; e.ah.u.uA.value = m * (0.6 + 0.4 * Math.sin(t * 9)) * (e.dead ? 0 : 1);
    [[0.12, 1.24, -0.2, 0.7], [-0.12, 1.24, -0.2, 0.75], [0.06, 1.2, -0.2, 0.9], [-0.06, 1.2, -0.2, 0.9]].forEach(([x, y, z, l], i) => e.hang('c' + i, x * u, (y - 1.24) * u, z * u, l * u, { out: -0.35, sway: 0.06, phase: i * 2 })); e.b.claw.rotation.y = t * (f.state === 'strike' || f.state === 'punish' ? 14 : 0.6); e.rage = e.smooth('rage', f.stage >= 2 ? 0.55 : 0, dt, 2); if (open && !e.dead && e.every(dt, 14)) { const w = e.world('chest'); e.fx?.sparks?.(w.x, w.y, w.z + 0.3, 3, 5, null, [1, 2.4, 3]); }
  },
  die(e, dt, s) { if (s < 2.6 && e.every(dt, 18)) { const w = e.world(['head', 'chest', 'foreL', 'shinR'][Math.floor(Math.random() * 4)]); e.fx?.sparks?.(w.x, w.y, w.z, 6, 7, null, [1, 2.4, 3]); } if (s > 0.9 && !e.boom) { e.boom = true; const w = e.world('chest'); e.fx?.explosion?.(w.x, w.y, w.z, 0.8); e.shed('doorL', [1.5, 5, 4]); e.shed('doorR', [-1.5, 5, 4]); e.shed('mast', [0.5, 6, -1]); } },
  reset(e) { e.fell = e.boom = false; if (e.sphere) e.sphere.visible = false; }
});
