// Dead Downtown (M001) : l'avenue, ses façades, son bitume mouillé, ses épaves et son néon rose.
import { floorRelief } from './maps/aged.js';
import * as T from 'three';
import { Ground, STREET } from './ground.js';
import { Decor } from './maps/base.js';
import { SLOTS } from '../sim/core.js';
import { carKit } from './maps/stuff.js';
export { materials, carKit, neon } from './maps/stuff.js';

// Dead Downtown sert aussi de décor de secours : M001.js y ajoute ce qui bouge avec la partie.
export class World extends Decor {
  constructor(parent, renderer, quality) {
    super({ scene: parent, renderer, quality }, { seed: 4211, ground: null }); const { root: scene, M, R } = this, k = this.k, small = this.s;

    // --- Immeubles ------------------------------------------------------------
    const roofs = [];
    const tower = (x, z, w, h, d) => { k.add(new T.BoxGeometry(w, h, d), M.facade, x, h / 2, z); roofs.push([x, z, w, h, d]); };
    for (const s of [-1, 1]) {
      let z = 12;
      for (const [d, h, gap] of [[15, 21, 0], [12, 28, 0], [13, 18, 10], [15, 33, 0], [12, 24, 0], [16, 38, 0], [16, 29, 0]]) {
        const hh = h + (s > 0 ? 5 : 0) - R() * 4; tower(s * (18 + 8), z - d / 2, 16, hh, d - 0.15); z -= d + gap;
      }
      for (let i = 0; i < 9; i++) tower(s * (44 + R() * 40), 5 - i * 20, 18 + R() * 9, 34 + R() * 50, 16);
    }
    for (let i = 0; i < 11; i++) tower(-90 + i * 18 + R() * 5, -165 - R() * 40, 15 + R() * 6, 38 + R() * 72, 15);
    for (const [x, z, w, h, d] of roofs) if (Math.abs(x) < 30) {
      const s = Math.sign(x), face = x - s * w / 2;
      small.box(M.concrete, 0.7, 0.55, d + 0.3, face - s * 0.12, h + 0.1, z); small.box(M.concrete, 0.35, 0.3, d, face - s * 0.1, 4.25, z);
      small.box(M.concrete, 0.45, 0.35, d, face - s * 0.12, h - 1.4, z);
      // Devantures.
      const n = Math.floor(d / 4.4);
      for (let i = 0; i < n; i++) {
        const cz = z - d / 2 + (i + 0.5) * d / n, open = R(); (this.bays ??= []).push([s, cz, d / n, open]);
        small.box(M.dark, 0.3, 4.1, 0.35, face - s * 0.1, 2.05, cz - d / n / 2);
        if (open < 0.45) for (let j = 0; j < 15; j++) small.box(M.steel, 0.07, 0.2, d / n - 0.5, face - s * 0.06, 0.25 + j * 0.215, cz, 0, 0, 0, 0.03);
        else if (open < 0.75) { small.box(M.glass, 0.06, 2.9, d / n - 0.5, face - s * 0.03, 1.75, cz); for (let j = 0; j < 3; j++) small.box(M.wood, 0.05, 0.24, d / n - 0.3, face - s * 0.14, 0.9 + j * 0.8, cz, (R() - 0.5) * 0.35); }
        else { small.box(M.glass, 0.06, 2.9, d / n - 0.5, face - s * 0.03, 1.75, cz); }
        small.box(R() < 0.5 ? M.red : M.dark, 1.35, 0.09, d / n - 0.7, face - s * 0.7, 3.5, cz, 0, 0, s * 0.28);
      }
      // Escaliers de secours, climatiseurs, tuyaux.
      if (R() < 0.75) for (let y = 4.6; y < h - 4; y += 3.4) {
        small.box(M.rust, 1.1, 0.06, 3.4, face - s * 0.6, y, z); for (let j = 0; j <= 7; j++) small.rod(M.rust, 0.018, 1, face - s * 1.12, y + 0.5, z - 1.7 + j * 0.485, 0, 0, 0, 0.018, 5);
        small.rod(M.rust, 0.025, 3.4, face - s * 1.12, y + 1, z, Math.PI / 2, 0, 0, 0.025, 6); small.box(M.rust, 0.5, 0.05, 3.9, face - s * 0.55, y + 1.7, z + 0.1, 0.93);
      }
      for (let i = 0; i < 5; i++) { const y = 5 + Math.floor(R() * (h / 3.4 - 2)) * 3.4, cz = z + (R() - 0.5) * (d - 2); small.box(M.cream, 0.5, 0.45, 0.75, face - s * 0.3, y, cz); }
      small.rod(M.rust, 0.07, h - 1, face - s * 0.15, h / 2, z + d / 2 - 0.4, 0, 0, 0, 0.07, 8);
      if (R() < 0.6) { small.rod(M.wood, 1.3, 2.2, x, h + 2.6, z, 0, 0, 0, 1.3, 16); small.add(new T.ConeGeometry(1.45, 0.9, 16), M.dark, x, h + 4.1, z); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) small.rod(M.rust, 0.06, 1.6, x + a * 0.8, h + 0.8, z + b * 0.8, 0, 0, 0, 0.06, 5); }
      small.rod(M.dark, 0.04, 6, x + 2, h + 3, z + 3, 0, 0, 0, 0.02, 5);
    }

    // --- Trottoirs, bordures, rail -----------------------------------------------
    for (const s of [-1, 1]) for (const [z0, z1] of [[12, -28], [-38.4, -110]]) {
      const l = z0 - z1; k.box(M.concrete, 4.6, 0.22, l, s * 15.9, 0.08, (z0 + z1) / 2, 0, 0, 0, 0.04);
      for (let z = z0; z > z1; z -= 2) small.box(M.rubber, 4.5, 0.012, 0.025, s * 15.85, 0.193, z, 0, 0, 0, 0);
    }
    for (const z of [-0.72, 0.72]) { k.box(M.steel, 32, 0.05, 0.075, 0, 0.235, z); k.box(M.rust, 32, 0.12, 0.03, 0, 0.16, z); k.box(M.rust, 32, 0.03, 0.17, 0, 0.1, z); }
    for (let x = -15.6; x <= 15.6; x += 0.65) small.box(M.wood, 0.24, 0.12, 2.15, x + (R() - 0.5) * 0.05, 0.05, 0, 0, (R() - 0.5) * 0.05);
    for (const s of [-1, 1]) { small.box(M.hazard, 0.45, 0.85, 1.9, s * 15.9, 0.45, 0); small.rod(M.rust, 0.12, 0.3, s * 15.55, 0.55, 0.45, 0, 0, Math.PI / 2); small.rod(M.rust, 0.12, 0.3, s * 15.55, 0.55, -0.45, 0, 0, Math.PI / 2); }

    // --- Épaves -------------------------------------------------------------
    const paints = [M.red, M.blue, M.cream];
    for (const [x, z, r, o] of [[-12.5, -16.5, 1.3, 0], [12.6, -17.5, 1.75, 0], [-8.6, -21.5, 0.35, { burnt: true }], [4.5, -23.5, 2.7, 0], [12.2, -25.5, 1.1, { roll: Math.PI }], [-12.4, -27, 1.6, 0], [-3.4, -29.5, 0.5, { burnt: true }], [10, -46, 1.2, 0], [-9, -48, 1.9, 0], [2, -52, 0.2, 0], [-13, -58, 1.5, 0], [7, -60, 2.2, { burnt: true }], [-4, -64, 1, 0], [12, -70, 1.6, 0]])
      carKit(k, M, x, z, r, paints[Math.floor(R() * 3)], o || {});

    // --- Mobilier et gravats ----------------------------------------------------------
    const lamps = [];
    for (const [x, z, on] of [[-13.9, -5, 1], [13.9, -13, 0.8], [-13.9, -24, 0], [13.9, -42, 1], [-13.9, -52, 1], [13.9, -66, 1]]) {
      const s = Math.sign(x); small.rod(M.dark, 0.11, 7, x, 3.5, z, 0, 0, 0, 0.07); small.rod(M.dark, 0.18, 0.7, x, 0.45, z, 0, 0, 0, 0.13);
      small.tube(M.dark, [[x, 6.8, z], [x - s * 0.5, 7.5, z], [x - s * 1.9, 7.6, z]], 0.05); small.box(M.dark, 0.85, 0.14, 0.32, x - s * 2.1, 7.58, z); small.box(on ? M.warm : M.lampOff, 0.65, 0.04, 0.24, x - s * 2.1, 7.49, z);
      if (on) lamps.push([x - s * 2.1, 7.4, z, on]);
    }
    small.rod(M.dark, 0.12, 6.4, -13.4, 3.2, -29, 0, 0, 0, 0.09); small.rod(M.dark, 0.07, 12, -7.4, 6.2, -29, 0, 0, Math.PI / 2);
    for (const x of [-7, -2.4]) { small.box(M.yellow, 0.42, 1.15, 0.34, x, 5.5, -29); for (let i = 0; i < 3; i++) small.add(new T.CircleGeometry(0.12, 16), i === 0 ? M.tail : M.rubber, x, 5.86 - i * 0.36, -28.82); }
    for (const [x, z, r] of [[-14.2, -9.6, 0.1], [11.8, -9.6, -0.12], [-13, -12, 0.5], [13, -7, -0.4]]) {
      const p = new T.Shape(); p.moveTo(-0.3, 0); p.lineTo(-0.3, 0.12); p.lineTo(-0.12, 0.35); p.lineTo(-0.08, 0.85); p.lineTo(0.08, 0.85); p.lineTo(0.12, 0.35); p.lineTo(0.3, 0.12); p.lineTo(0.3, 0);
      small.add(new T.ExtrudeGeometry(p, { depth: 2.2, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }), M.concrete, x, 0.01, z, 0, Math.PI / 2 + r, 0);
    }
    for (const [cx, cz] of [[-14.4, -3], [14.4, -3.4]]) for (let row = 0; row < 4; row++) for (let i = 0; i < 6 - row; i++) small.add(new T.SphereGeometry(0.3, 10, 6), M.cloth, cx + (R() - 0.5) * 0.12, 0.27 + row * 0.24, cz + (i - (5 - row) / 2) * 0.5, 0, R() * 0.4, 0, 0.7, 0.5, 1.02);
    for (let i = 0; i < 22; i++) { const s = R() < 0.5 ? -1 : 1; small.add(new T.IcosahedronGeometry(0.36, 2), M.plastic, s * (14.5 + R() * 2.6), 0.4, 8 - R() * 60, R(), R() * 6, R(), 1, 0.75 + R() * 0.3, 1); }
    for (let i = 0; i < 14; i++) small.box(R() < 0.5 ? M.wood : M.cloth, 0.6 + R() * 0.4, 0.5 + R() * 0.3, 0.6, (R() < 0.5 ? -1 : 1) * (14.3 + R() * 3), 0.45, 6 - R() * 50, 0, R() * 3, 0);
    for (const [y, z, sag] of [[13, -8, 1.6], [15, -20, 2], [12.4, -21, 1.3], [17, -47, 2.4], [14, -60, 2]]) small.tube(M.rubber, [[-18, y, z], [-6, y - sag, z + 0.6], [6, y - sag * 0.9, z - 0.4], [18, y + 1, z + 1]], 0.025, 40);

    // Débris instanciés.
    const rubble = new T.InstancedMesh(new T.DodecahedronGeometry(0.16, 0), M.concrete, 900), o = new T.Object3D();
    for (let i = 0; i < 900; i++) { const near = R() < 0.45, s = R() < 0.5 ? -1 : 1; o.position.set(near ? s * (10.5 + R() * 6.6) : (R() - 0.5) * 34, 0.02, 7 - R() * (near ? 60 : 85)); if (Math.abs(o.position.z) < 1.4) o.position.z -= 3; const q = Math.pow(R(), 3) * 2.2 + 0.14; o.scale.set(q * (0.6 + R()), q * 0.6, q); if (SLOTS.some(p => Math.hypot(p.x - o.position.x, p.z - o.position.z) < 1.3 + 0.3 * q)) o.scale.setScalar(0); o.rotation.set(R() * 6, R() * 6, R() * 6); o.updateMatrix(); rubble.setMatrixAt(i, o.matrix); }
    rubble.castShadow = rubble.receiveShadow = true; scene.add(rubble);
    const paper = new T.InstancedMesh(new T.PlaneGeometry(0.21, 0.3, 2, 2), new T.MeshStandardMaterial({ color: 0x8f8a7c, roughness: 0.9, side: T.DoubleSide }), 260);
    for (let i = 0; i < 260; i++) { o.position.set((R() - 0.5) * 32, 0.022, 6 - R() * 60); o.scale.setScalar(0.6 + R()); o.rotation.set(-Math.PI / 2 + (R() - 0.5) * 0.2, (R() - 0.5) * 0.2, R() * 6); o.updateMatrix(); paper.setMatrixAt(i, o.matrix); }
    paper.receiveShadow = true; scene.add(paper);

    // --- Néons ---------------------------------------------------------------------------
    this.pinkSign = this.sign('Last Dance', 0xff3f9c, 7.4, 2.3, -17.2, 8.2, -17.6, Math.PI / 2 - 0.35, { power: 4.5, rate: 0.3 });
    this.sign('HOTEL', 0xff5a38, 1.5, 5.4, 17.1, 11, -21, -Math.PI / 2 + 0.5, { font: '900 120px Arial', power: 3 });
    this.sign('24H', 0x49d6ff, 2.6, 1.4, 17.4, 5.2, -10, -Math.PI / 2 + 0.4, { font: '900 220px Arial', power: 3.4, rate: 0.6 });
    this.sign('PHARMACY', 0x4dffb8, 4.4, 1.1, -17.4, 5.3, -4.5, Math.PI / 2 - 0.4, { font: '900 150px Arial', power: 2.6, frame: false });
    this.sign('LAST HOPE', 0xffc46b, 13, 3, 0, 30, -118, 0, { font: '900 170px Arial', power: 2.6, frame: false });
    this.sign('CINEMA', 0xff4fa8, 1.4, 6, -17.1, 13, -45, Math.PI / 2 - 0.5, { font: '900 120px Arial', power: 3 });

    // --- Lumières ponctuelles et cônes de brume ----------------------------------------------
    this.pinkLight = this.point(0xff3f9c, 170, 26, -14.6, 7.6, -16.5);
    this.point(0xffa257, 95, 20, lamps[0][0], 7, lamps[0][2]); this.point(0xffa257, 70, 20, lamps[1][0], 7, lamps[1][2]);
    this.point(0xff5a38, 70, 20, 14.5, 9, -21, 1); this.point(0x49d6ff, 40, 14, 15.4, 5, -9.6, 1);
    for (const [x, y, z] of lamps) this.cone(0xff9a52, x, y, z, 7.2, 3);

    this.ground = new Ground({ parent, root: scene, renderer, quality, surface: STREET + floorRelief('M001'), crack: 0.6 });
    if (new.target === World) this.finish();
  }
  // Le néon rose tient jusqu'au dernier générateur : c'est le repère de la carte.
  tick(t, calm, dt, game) {
    const gens = game.gens ?? [], alive = !gens.length || gens.some(g => g.hp > 0), s = this.signs[0]; s.on += ((alive ? 1 : 0) - s.on) * Math.min(1, dt * (alive ? 2 : 0.7)); if (!alive && s.on > 0.02) s.rate = 0.9; this.pinkLight.intensity = 170 * (s.now ?? 1);
  }
}
