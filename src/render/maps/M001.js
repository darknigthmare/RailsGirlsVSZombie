// Dead Downtown : la rue de world.js, plus tout ce qui bouge avec la partie. Bus explosif, façade ouest qui se fissure puis s'ouvre, feux de voitures, foule au loin.
import { wheel } from './vehicles.js';
import { gravel } from './street.js';
import { touch } from './touches.js';
import * as T from 'three';
import { canopy, grow, hedge, ivy } from './flora.js';
import { World } from '../world.js';
import { glow } from '../env.js';
import { carKit } from './stuff.js';
import { crowd } from './base.js';
import { BUS, BREACH } from '../../sim/maps/M001.js';

// Bus scolaire de 9,6 m, avant vers −x, vitres soufflées et flancs arrachés : on voit et on tire à travers. Caisse, montants et toit suivent murs.js. burnt : carcasse.
function busKit(k, M, burnt) {
  const body = burnt ? M.burnt : M.yellow, glass = burnt ? M.rubber : M.glass, side = new T.Shape();
  side.moveTo(-4.8, 0.5); side.lineTo(-4.8, 1.45); side.quadraticCurveTo(-4.75, 1.62, -4.5, 1.64); side.lineTo(-3.72, 1.7); side.lineTo(-3.5, 1.62); side.lineTo(-3.42, BUS.sill); side.lineTo(4.8, BUS.sill); side.lineTo(4.8, 0.5);
  side.lineTo(3.55, 0.5); side.absarc(3, 0.5, 0.55, 0, Math.PI, false); side.lineTo(-2.85, 0.5); side.absarc(-3.4, 0.5, 0.55, 0, Math.PI, false); side.closePath();
  k.add(new T.ExtrudeGeometry(side, { depth: 2.2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.08, bevelSegments: 2, curveSegments: 8 }), body, 0, 0, -1.1);
  for (const s of [-1, 1]) {
    for (const u of BUS.posts) k.box(body, 0.16, 1.85, 0.12, u, 1.88, s * 1.1, 0, 0, u < -3 ? -0.08 : 0, 0.02);
    for (const y of [0.72, 0.94]) k.box(M.rubber, 8.2, 0.05, 0.03, 0.6, y, s * 1.2);
    // Restes de vitre pris dans le joint, tôles arrachées qui pendent au bord : rien à hauteur d'épaule.
    for (let i = 0; i < 9; i++) { const u = -2.9 + i * 0.86; k.add(new T.ConeGeometry(0.1 + (i % 3) * 0.05, 0.16 + (i % 4) * 0.07, 3), glass, u, 2.62, s * 1.12, Math.PI, i, 0, 1, 1, 0.12); if (i % 3 === 1) k.box(body, 0.62, 0.5, 0.03, u, 0.86, s * 1.34, s * -0.5, 0, (i % 2 ? 1 : -1) * 0.14, 0.01); }
    for (const x of [-3.4, 3]) { k.add(new T.CircleGeometry(0.56, 16), M.rubber, x, 0.5, s * 1.187, 0, s > 0 ? 0 : Math.PI, 0); wheel(k, M, x, 0.48, s * 1.1, 0.48, 0.32, { side: s, bare: burnt, rim: burnt ? M.burnt : M.steel }); }
    if (!burnt) { k.box(M.lampOff, 0.05, 0.2, 0.26, -4.88, 1.2, s * 0.8); k.box(M.tail, 0.03, 0.22, 0.24, 4.88, 1.3, s * 0.9); k.box(M.tail, 0.05, 0.12, 0.3, 4.86, 2.9, s * 0.85); }
    k.tube(M.dark, [[-4.4, 1.7, s * 1.1], [-4.9, 1.95, s * 1.35], [-4.7, 2.2, s * 1.42]], 0.02, 10); k.box(M.dark, 0.05, 0.3, 0.2, -4.7, 2.3, s * 1.42);
  }
  // Toit posé sur ses montants, cadre du pare-brise, plancher et assises basses.
  k.box(body, 8.35, 0.32, 2.42, 0.65, 2.92, 0, 0, 0, 0, 0.12); k.box(M.dark, 8, 0.05, 2.1, 0.65, 2.74, 0); k.box(M.dark, 8.1, 0.05, 2.1, 0.65, BUS.sill + 0.01, 0);
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) if ((i * 5 + s) % 4 !== 1) { k.box(burnt ? M.burnt : M.rubber, 0.5, 0.12, 0.8, -2 + i * 0.98, BUS.sill + 0.1, s * 0.62, 0, 0, 0, 0.03); }
  k.box(M.dark, 0.16, 0.24, 2.4, -4.92, 0.62, 0); k.box(M.dark, 0.16, 0.24, 2.4, 4.94, 0.62, 0);
  if (burnt) { for (let i = 0; i < 7; i++) k.box(M.rust, 0.05, 0.05, 2.3, -2.6 + i * 1.1, 3.1, 0, 0, (i % 3 - 1) * 0.1, 0); k.box(M.burnt, 2.4, 0.06, 2, 1, 3.35, 0.3, 0.1, 0.2, 0.25); } else { k.box(M.yellow, 5, 0.12, 1.4, 0.4, 3.16, 0); k.box(M.dark, 0.9, 0.16, 0.9, 2.2, 3.22, 0); }
}
// Contour irrégulier de la brèche, dans le plan de la façade.
function hole(R, w, h, rough, n = 26) {
  const s = new T.Shape(), p = []; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n, r = 1 - rough * R(); p.push([Math.cos(a) * w * r, Math.pow(Math.max(0, Math.sin(a)), 0.7) * h * r]); }
  p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return { s, p };
}

export default class extends World {
  constructor({ scene, renderer, quality }) {
    super(scene, renderer, quality); const { M, R, states } = this;
    // À l'aube et au crépuscule, la lumière entre dans la rue par la trouée du ciel, à gauche ou à droite de la tour selon l'astre.
    this.sky = { cityColor: [0.42, 0.13, 0.22], shafts: [
      { from: [-24, 44, -116], to: [-10, 0, -36], r0: 0.5, r: 2.2, power: 0.05, when: 'low', side: -1, soft: 0.1 },
      { from: [-24, 44, -116], to: [-1, 0, -28], r0: 0.35, r: 1.5, power: 0.062, when: 'low', side: -1, soft: 0.1 },
      { from: [-24, 44, -116], to: [7, 0, -24], r0: 0.6, r: 2.6, power: 0.05, when: 'low', side: -1, soft: 0.1 },
      { from: [-24, 44, -116], to: [15, 0, -32], r0: 0.3, r: 1.3, power: 0.055, when: 'low', side: -1, soft: 0.1 },
      { from: [24, 44, -116], to: [10, 0, -36], r0: 0.5, r: 2.2, power: 0.05, when: 'low', side: 1, soft: 0.1 },
      { from: [24, 44, -116], to: [1, 0, -28], r0: 0.35, r: 1.5, power: 0.062, when: 'low', side: 1, soft: 0.1 },
      { from: [24, 44, -116], to: [-7, 0, -24], r0: 0.6, r: 2.6, power: 0.05, when: 'low', side: 1, soft: 0.1 },
      { from: [24, 44, -116], to: [-15, 0, -32], r0: 0.3, r: 1.3, power: 0.055, when: 'low', side: 1, soft: 0.1 }] };
    // Feux de voitures et fumées derrière les toits.
    this.fires.push([-8.4, 0.75, -21.5, 1.5], [-9.2, 0.7, -21.9, 1], [-3.2, 0.7, -29.6, 1.4], [7, 0.8, -60, 2.2], [-31, 30, -52, 9, 1], [28, 34, -78, 12, 1], [-8.6, 1.4, -21.7, 2.6, 1], [-3.4, 1.4, -29.5, 2.4, 1]);
    this.busFire = this.fires.length; this.fires.push([BUS.x - 1.6, 0.6, BUS.z + 1.6, 2.1, 0, 1], [BUS.x, 0.8, BUS.z, 2.5, 0, 1], [BUS.x + 1.2, 0.7, BUS.z - 2.4, 1.8, 0, 1], [BUS.x, 2.4, BUS.z, 5, 1, 1]);
    this.fireLight = this.point(0xff7a2a, 60, 16, -7.6, 1.8, -22.4, 1);

    // --- Bus --------------------------------------------------------------------------
    this.item(b => busKit(b, M, false), { at: [BUS.x, 0, BUS.z], ry: BUS.yaw, when: g => g.decor?.bus !== false });
    this.item(b => busKit(b, M, true), { at: [BUS.x + 0.4, -0.05, BUS.z - 0.3], ry: BUS.yaw + 0.12, when: g => g.decor?.bus === false });
    // Le réservoir déborde du pare-chocs : jaune et noir, voyant ambre, bidons à côté.
    const t = BUS.tank;
    this.prop('bus', b => {
      b.rod(M.hazard, 0.5, 1.15, 0, 0, 0, 0, 0, Math.PI / 2, 0.5, 20); for (const e of [-0.45, 0, 0.45]) b.add(new T.TorusGeometry(0.515, 0.03, 6, 22), M.steel, e, 0, 0, 0, Math.PI / 2);
      b.rod(M.steel, 0.09, 0.16, 0.2, 0.55, 0); b.add(new T.SphereGeometry(0.1, 12, 8), glow(0xffb02e, 6), -0.25, 0.58, 0); for (const e of [-0.35, 0.35]) b.box(M.dark, 0.1, 0.5, 0.9, e, -0.6, 0);
    }, [t.x, t.y, t.z], BUS.yaw);
    this.item(b => { for (const [x, z] of [[0, 0], [0.62, 0.2], [0.2, 0.66]]) { b.rod(M.red, 0.27, 0.8, x, 0.4, z, 0, 0, 0, 0.27, 16); for (const y of [0.22, 0.58]) b.add(new T.TorusGeometry(0.275, 0.018, 5, 18), M.dark, x, y, z, Math.PI / 2); } }, { at: [t.x - 1.7, 0, t.z + 0.5], when: g => g.decor?.bus !== false });

    // --- Façade ouest --------------------------------------------------------------------
    const crack = (g, z0, drift, len) => {
      let y = 0.3, z = z0; const pts = []; for (let i = 0; i < len; i++) { pts.push([y, z]); y += 0.5 + R() * 0.6; z += (R() - 0.5) * 1.3 + drift * 0.14; }
      for (let i = 1; i < len; i++) { const [ya, za] = pts[i - 1], [yb, zb] = pts[i], l = Math.hypot(yb - ya, zb - za); g.box(M.rubber, 0.03, l + 0.06, 0.16 * (1 - i / len) + 0.04, 0, (ya + yb) / 2, (za + zb) / 2, Math.atan2(zb - za, yb - ya), 0, 0, 0); if (i % 2) g.box(M.rubber, 0.03, 0.9, 0.05, 0, yb, zb + 0.35, i % 4 > 1 ? 1.1 : -1.1, 0, 0, 0); }
    };
    this.item(g => { for (const [z, d, n] of [[-1.6, -1, 13], [0.4, 0.4, 16], [2, 1, 12], [0, -0.6, 9]]) crack(g, z, d, n); for (let i = 0; i < 16; i++) g.add(gravel(R, 0.16 + R() * 0.24), M.concrete, 0.6 + R() * 1.4, 0.25, (R() - 0.5) * 6, R() * 6, R() * 6); }, { at: [-17.92, 0, BREACH.z], when: g => g.day >= BREACH.crack });
    const w = hole(R, 2.9, 5.2, 0.2), dark = new T.MeshBasicMaterial({ color: 0x030304 });
    this.item(g => {
      g.add(new T.ShapeGeometry(w.s), dark, 0.02, 0, 0, 0, Math.PI / 2); const o = hole(R, 3.6, 6, 0.14); o.s.holes.push(new T.Path(w.p.map(([x, y]) => new T.Vector2(x, y)))); g.add(new T.ExtrudeGeometry(o.s, { depth: 0.14, bevelEnabled: false }), M.concrete, 0, 0, 0, 0, Math.PI / 2);
      w.p.forEach(([x, y], i) => { if (y < 0.4) return; for (let j = 0; j < 3; j++) g.box(M.red, 0.34, 0.14, 0.4, 0.12 + R() * 0.14, y + (R() - 0.5) * 0.5, -x + (R() - 0.5) * 0.5, (R() - 0.5) * 0.5, 0, 0, 0); if (i % 4 === 0) g.tube(M.rust, [[0.05, y, -x], [0.35, y * 0.93, -x * 0.9], [0.5, y * 0.84, -x * 0.84 + 0.2]], 0.018, 8); });
      for (let i = 0; i < 60; i++) { const q = R(), z = (R() - 0.5) * 6 * (0.5 + q); g.add(gravel(R, 0.14 + R() * 0.4), i % 3 ? M.concrete : M.red, 0.2 + q * 3.4, Math.max(0.08, 0.6 * (1 - q)), z, R() * 6, R() * 6, 0, 1, 0.7); }
      g.box(M.concrete, 2.2, 0.3, 1.1, 1.6, 0.5, -2.6, 0.2, 0.5, 0.35); g.box(M.concrete, 1.8, 0.28, 0.9, 1.9, 0.35, 2.4, -0.3, -0.4, 0.2);
    }, { at: [-17.95, 0, BREACH.z], when: g => g.decor?.breach });

    // --- Trois états ------------------------------------------------------------------------
    const [neat, worn, ruin] = states;
    const crowns = []; const tree = (g, x, z, leaf) => {
      g.box(M.concrete, 1.5, 0.5, 1.5, x, 0.42, z, 0, 0, 0, 0.05); g.rod(M.wood, 0.1, 2.6, x, 1.9, z, 0.05, 0, 0.04, 0.06, 7);
      for (let i = 0; i < 5; i++) { const a = i * 1.26; g.rod(M.wood, 0.045, 1.5, x + Math.cos(a) * 0.4, 3.3, z + Math.sin(a) * 0.4, Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6, 0.015, 5); }
      if (leaf) for (let i = 0; i < 7; i++) { const a = i * 0.9, c = [x + Math.cos(a) * 0.7, 3.7 + (i % 3) * 0.4, z + Math.sin(a) * 0.7]; crowns.push([...c, 0.75]); g.add(new T.IcosahedronGeometry(0.62, 0), M.wood, ...c, R(), R(), R(), 1, 0.8); }
    };
    for (const [x, z] of [[-15.6, -8.2], [15.6, -19.4], [-15.6, -44], [15.6, -48]]) { tree(neat, x, z, true); tree(worn, x, z, false); if (R() < 0.5) tree(ruin, x, z, false); }
    const bench = (g, x, z, ry, tip) => { for (const e of [-0.7, 0.7]) g.box(M.dark, 0.06, 0.45, 0.45, x + Math.cos(ry) * e, 0.42, z - Math.sin(ry) * e, 0, ry, tip); for (let i = 0; i < 3; i++) g.box(M.wood, 1.7, 0.04, 0.12, x + Math.sin(ry) * (i - 1) * 0.15, 0.66 + tip * i * 0.1, z + Math.cos(ry) * (i - 1) * 0.15, 0, ry, tip); };
    bench(neat, -15.2, -12.4, 1.57, 0); bench(neat, 15.2, -15, 1.57, 0); bench(worn, 14.6, -15.4, 1.1, 0.4);
    neat.rod(M.blue, 0.36, 1.2, 15.4, 0.8, -7.6, 0, 0, 0, 0.36, 18); neat.box(M.blue, 0.7, 0.3, 0.7, 15.4, 1.45, -7.6, 0, 0, 0, 0.12); worn.rod(M.blue, 0.36, 1.2, 14.6, 0.55, -8, 0, 0.6, 1.45, 0.36, 18);
    // Débris qui s'accumulent : tas contre les murs, plaques de façade, poutrelles, lampadaire couché.
    const heap = (g, x, z, r, n) => { for (let i = 0; i < n; i++) { const a = R() * 6.28, q = Math.sqrt(R()) * r; g.add(gravel(R, 0.18 + R() * 0.42), R() < 0.75 ? M.concrete : M.red, x + Math.cos(a) * q, 0.15 + (1 - q / r) * r * 0.42 * R(), z + Math.sin(a) * q, R() * 6, R() * 6, 0, 1, 0.7); } };
    for (const [x, z, r, n] of [[-16, -5, 1.6, 26], [16.2, -12, 1.5, 24], [15.6, -27.5, 1.8, 30], [-15.6, -23, 1.6, 24]]) { heap(worn, x, z, r, n); heap(ruin, x, z, r * 1.5, n * 2); }
    const slab = (g, x, y, z, w2, h, rx, ry, rz) => { g.box(M.concrete, w2, h, 0.32, x, y, z, rx, ry, rz); for (let i = 0; i < 4; i++) { const q = (i - 1.5) * w2; g.tube(M.rust, [[x + q * 0.2, y + h * 0.3, z], [x + q * 0.22, y + h * 0.55, z + 0.2], [x + q * 0.25, y + h * 0.62, z + 0.5]], 0.018, 6); } };
    slab(worn, 15.8, 1, -31, 3.4, 2.6, -0.9, 0.5, 0.1); slab(ruin, 14.8, 1.4, -31, 4.6, 4.2, -0.7, 0.4, 0.15); slab(ruin, -14.8, 1.1, -26.5, 4, 3.4, -1, -0.5, -0.2); slab(ruin, 16, 1.6, -9.5, 3.4, 3.6, -0.3, -1.2, 0.1); slab(ruin, -11, 0.4, -36, 6, 3, -1.45, 0.3, 0); slab(ruin, 5, 0.6, -40, 5, 4, -1.2, -0.4, 0.1);
    for (const [g, n] of [[worn, 5], [ruin, 14]]) for (let i = 0; i < n; i++) { const e = R() < 0.5 ? -1 : 1; g.box(M.rust, 0.16, 0.2, 2 + R() * 3, e * (12.8 + R() * 3.6), 0.35 + R() * 0.8, -4 - R() * 34, (R() - 0.5) * 0.9, R() * 3, R() * 0.5); }
    ruin.rod(M.dark, 0.11, 7, 13.4, 0.35, -12.6, 0, 0.3, 1.55, 0.07); ruin.box(M.dark, 0.85, 0.14, 0.32, 10, 0.4, -13.6, 0.4, 0.4, 0.2); carKit(ruin, M, -14, -33, 1.2, M.burnt, { roll: Math.PI, burnt: true }); carKit(ruin, M, 14.3, -36, 2.1, M.burnt, { burnt: true });
    crowd(this.root, [140, 340, 700][quality], (i, r) => { const q = r(); return [(r() - 0.5) * 24, 0, -58 - q * 78]; });
    
    // Végétation : pieds de murs, bordures, fissures ; lierre sur les façades de brique.
    grow(this, 'herbe', [...hedge(R, [[-17.6, 4, -17.6, -44, 0.5], [17.6, 4, 17.6, -44, 0.5], [-13.7, -3, -13.7, -40, 0.25], [13.7, -3, 13.7, -40, 0.25]], 3), ...hedge(R, [[-12, -30, 4, -34, 1.2], [3, -12, 5.4, -12.8, 0.7], [-7.8, -7.4, -5, -13, 0.6]], 1.2)]); grow(this, 'seche', hedge(R, [[-17.4, -20, -17.4, -50, 0.7], [17.4, -16, 17.4, -50, 0.7]], 1.4)); grow(this, 'ronce', hedge(R, [[-17.5, -24, -17.5, -40, 0.6], [17.5, -26, 17.5, -40, 0.6]], 1)); ivy(this, [[-17.9, 0, -25.5, Math.PI / 2, 4, 9], [17.9, 0, -30, -Math.PI / 2, 5, 11]], R);
    for (const m of canopy(this, crowns, R)) this.items.push({ g: m, when: () => this.wear === 0 });
    touch('M001', this, this.k); this.finish();
  }
  tick(t, calm, dt, game) {
    super.tick(t, calm, dt, game); const burnt = game.decor?.bus === false ? 1 : 0; for (let i = 0; i < 4; i++) this.flames.set(this.busFire + i, burnt);
    this.fireLight.intensity = (this.fireLight.userData?.full ?? 0) * (0.8 + 0.2 * Math.sin(t * 11) * Math.sin(t * 7.3)) * (burnt ? 1.5 : 1); if (burnt) this.fireLight.position.set(BUS.x - 2, 2, BUS.z + 1); else this.fireLight.position.set(-7.6, 1.8, -22.4);
  }
}
