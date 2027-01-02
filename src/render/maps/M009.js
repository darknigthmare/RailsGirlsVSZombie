// Sewer Nightmare (M009) : grand collecteur voûté, bassin qui monte et descend, ventilateur géant à contre-jour, vannes rouges.
import { chunk } from './street.js';
import { touch } from './touches.js';
import { Decor, G, T, GLSL, pbr, glow, Kit, hex, neon } from './partsC.js';
import { Water } from '../water.js';
import { wide } from '../../sim/maps/index.js';
import { HIGH, LOW, PILLARS, QUAY, VALVES } from '../../sim/maps/M009.js';

const W = 17.5, SPRING = 5.2, RISE = 8.6, BACK = 6.8, END = -45, arch = x => SPRING + RISE * Math.sqrt(Math.max(0, 1 - (x / W) ** 2));
// Fond du bassin sous le sol fini : canaux latéraux, fosse devant le quai, cunette centrale au fond.
const canal = 'abs(p.x)>12.&&abs(p.x)<15.6?1.7:(p.y>-7.2&&p.y<-3.4-abs(p.x)*.09?1.5:.02)';

export default class SewerNightmare extends Decor {
  constructor(ctx) {
    super(ctx, 9); const { M, R } = this, map = wide('M009'), q = this.quality;
    this.sky = {
      // Les pales de la grande grille découpent le jour en cinq lames.
      shafts: [
      { from: [-1.38, 9.59, -44.4], to: [-15, 0, -27], r0: 0.3, r: 0.7, power: 0.62, color: 0xb8ffd8 },
      { from: [-1.39, 11.2, -44.4], to: [-8.5, 0, -22], r0: 0.3, r: 0.7, power: 0.62, color: 0xb8ffd8 },
      { from: [0.0, 12.0, -44.4], to: [-2, 0, -25], r0: 0.3, r: 0.7, power: 0.62, color: 0xb8ffd8 },
      { from: [1.39, 11.2, -44.4], to: [6, 0, -22], r0: 0.3, r: 0.7, power: 0.62, color: 0xb8ffd8 },
      { from: [1.38, 9.59, -44.4], to: [14, 0, -27], r0: 0.3, r: 0.7, power: 0.62, color: 0xb8ffd8 }],
       indoor: true, room: { up: [0.02, 0.035, 0.026], side: [0.05, 0.085, 0.055], close: 1 }, hours: [[1, 'storm']], sun: [0.12, 0.62, -0.75], sunColor: [0.75, 1, 0.8], light: 0.42, fill: 0.34, fillColor: [0.42, 0.6, 0.5], ambient: 0.42, env: 0.9, fogColor: [0.032, 0.054, 0.036], fog: 1.05, fogTop: 24, fogSun: 0.35, rays: 0.5, genesis: 0, city: 0, flash: 0.25, dust: 0.4, look: { shadow: [0.88, 1.02, 0.95], light: [1.03, 1.02, 0.9], sat: 1.1, exposure: 1.2 } };
    const water = this.water = new Water({ parent: this.scene, root: this.root, renderer: this.renderer, quality: q, kind: 'sewer', y: LOW, damp: 0.45, size: [2 * W + 1, 54], z: -20, depth: canal, bed: 'c*=.8+.3*step(.06,abs(fract(p.x*.5)-.5))*step(.06,abs(fract(p.y*.5)-.5));' }); this.waters.push(water);
    // Matières qui gardent la marque de l'eau.
    const wet = (o, d, k) => pbr(o, water.wet({ crack: 1, ...d }, k));
    M.brick = wet({ color: 0x6b4a38, roughness: 0.88 }, { scale: 1, bump: 0.03, grime: 0.55, color: GLSL.BRICK }); M.blocks = wet({ color: 0x6d6f66, roughness: 0.9 }, { scale: 1.2, bump: 0.035, grime: 0.55, color: GLSL.BLOCKS });
    M.slab = wet({ color: 0x55574f, roughness: 0.82 }, { scale: 1, bump: 0.03, grime: 0.6, color: '{vec2 e=abs(fract(vW.xz/vec2(2.4,2.4))-.5);float j=smoothstep(.475,.495,max(e.x,e.y))*smoothstep(.12,.02,max(fwidth(vW.x),fwidth(vW.z)));diffuseColor.rgb*=1.-.6*j;gDetail-=j*.2;float pud=smoothstep(.5,.62,fbm2(vW.xz*.35+4.));gWet=max(gWet,pud*.95);gDetail=mix(gDetail,.5,pud*.9);}' }, { algae: 0.45, caustics: 0.6 });
    M.pipe = wet({ color: 0x4c5148, roughness: 0.6, metalness: 0.55 }, { scale: 2, bump: 0.02, vary: 0.7, grime: 0.8, color: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.075,.035),smoothstep(.45,.62,fbm3(vW*1.7)));' });
    const k = this.kit(), small = this.kit('small', { mirror: false }), shell = this.kit('shell', { cast: false });

    // --- Voûte, abside et arcs -----------------------------------------------------------------------
    const cross = (g, m) => shell.add(g, m), strip = (pts, z0, z1) => { const v = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1]; v.push(a, b, z0, a, b, z1, c, d, z0, c, d, z0, a, b, z1, c, d, z1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };
    const prof = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * i / 40; prof.push([-Math.cos(a) * W, SPRING + Math.sin(a) * RISE]); }
    for (let z = 0; z > END; z -= 9) cross(strip(prof, z, z - 9), M.brick);
    const dome = new T.SphereGeometry(1, 40, 12, 0, Math.PI, 0, Math.PI / 2); dome.scale(-1, 1, 1); cross(dome.scale(W, RISE, BACK).translate(0, SPRING, 0), M.brick);
    const plan = [[-W, END]]; for (let z = END + 9; z < 0; z += 9) plan.push([-W, z]); for (let i = 0; i <= 18; i++) { const a = Math.PI * i / 18; plan.push([-Math.cos(a) * W, Math.sin(a) * BACK]); } for (let z = -9; z >= END; z -= 9) plan.push([W, z]);
    const v = []; for (let i = 0; i < plan.length - 1; i++) { const [a, b] = plan[i], [c, d] = plan[i + 1]; v.push(a, -2, b, c, -2, d, a, SPRING, b, a, SPRING, b, c, -2, d, c, SPRING, d); } const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(v, 3)); wg.computeVertexNormals(); wg.computeVertexNormals(); cross(wg, M.blocks); M.blocks.side = M.brick.side = T.DoubleSide;
    const rib = (z, s = 1) => { for (let i = 0; i < 26; i++) { const a = Math.PI * (i + 0.5) / 26, x = -Math.cos(a) * (W - 0.25), y = SPRING + Math.sin(a) * (RISE - 0.25), t = Math.atan2(Math.cos(a) * RISE, Math.sin(a) * W); k.box(M.blocks, 2.05, 0.75, 1.05 * s, x, y, z, 0, 0, t, 0.04); } for (const x of [-1, 1]) { k.box(M.blocks, 1, SPRING + 2.4, 1.3 * s, x * (W - 0.35), SPRING / 2 - 1, z, 0, 0, 0, 0.05); k.box(M.blocks, 1.3, 0.45, 1.6 * s, x * (W - 0.4), SPRING, z, 0, 0, 0, 0.06); } };
    for (let z = 0; z >= END + 4; z -= 9) rib(z); for (let i = 0; i < 40; i += 1) { const x = -W + (i + 0.5) * W / 20; if (Math.abs(x) < W - 1) shell.box(M.blocks, 0.9, 0.35, 0.5, x, arch(x) - 0.15, END + 0.8); }

    // --- Mur du fond : grand tunnel et ventilateur ------------------------------------------------------
    const end = new T.Shape(); end.moveTo(-W, -2); end.lineTo(W, -2); end.lineTo(W, SPRING); for (let i = 1; i <= 30; i++) { const a = Math.PI * i / 30; end.lineTo(Math.cos(a) * W, SPRING + Math.sin(a) * RISE); } end.closePath();
    const hole = (x, y, r, flat) => { const h = new T.Path(); if (flat) { h.moveTo(x - r, -1.9); h.lineTo(x - r, y); h.absarc(x, y, r, Math.PI, 0, true); h.lineTo(x + r, -1.9); h.closePath(); } else h.absarc(x, y, r, 0, Math.PI * 2, true); end.holes.push(h); };
    hole(0, 2.4, 4.6, true); hole(0, 10.4, 2.5); hole(-11.4, 2.2, 1.7); hole(11.4, 2.2, 1.7); k.add(new T.ExtrudeGeometry(end, { depth: 1.4, bevelEnabled: false, curveSegments: 28 }), M.blocks, 0, 0, END - 0.4);
    for (let i = 0; i < 15; i++) { const a = Math.PI * (i + 0.5) / 15; k.box(M.blocks, 1.02, 0.85, 1.9, -Math.cos(a) * 5, 2.4 + Math.sin(a) * 5, END + 0.6, 0, 0, Math.PI / 2 - a + Math.PI, 0.05); }
    k.add(new T.CylinderGeometry(4.6, 4.6, 26, 28, 1, true, 0, Math.PI * 2).rotateX(Math.PI / 2), M.brick, 0, 2.4, END - 13.6);
    for (const [x, y, r] of [[0, 10.4, 2.5], [-11.4, 2.2, 1.7], [11.4, 2.2, 1.7]]) { k.add(new T.TorusGeometry(r + 0.12, 0.24, 8, 32), M.pipe, x, y, END + 1.05); k.add(new T.CylinderGeometry(r, r, 5, 24, 1, true).rotateX(Math.PI / 2), M.pipe, x, y, END - 2); }
    this.fan = this.piece(f => { f.rod(M.rust, 0.42, 0.7, 0, 0, 0, Math.PI / 2, 0, 0, 0.34, 16); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; f.add(new T.BoxGeometry(0.82, 2.05, 0.07).translate(0, 1.32, 0).rotateY(0.5).rotateZ(a), M.rust); } }); this.fan.position.set(0, 10.4, END + 0.2);
    for (const a of [0, Math.PI / 2]) k.rod(M.dark, 0.09, 5.1, 0, 10.4, END + 1.15, 0, 0, a); for (const x of [-11.4, 11.4]) for (let i = -3; i <= 3; i++) k.rod(M.rust, 0.045, 3.4, x + i * 0.45, 2.2, END + 1.1, 0, 0, 0, 0.045, 6);
    this.glare = this.backlight(0, 10.4, END - 4.2, 12, 12, 0xd8ffd9, 5.5); this.backlight(0, 3.6, END - 20, 17, 12, 0x9affb0, 1.5); this.backlight(0, 6, END + 2.5, 40, 22, 0x4dbb6a, 0.12);

    // --- Dalle, quai courbe, canaux et caillebotis --------------------------------------------------------
    const slab = new T.Shape(); slab.moveTo(-12, 45); slab.lineTo(12, 45); slab.lineTo(12, 7); slab.lineTo(6, 6.6); slab.lineTo(0, 6.4); slab.lineTo(-6, 6.6); slab.lineTo(-12, 7); slab.closePath(); k.add(new T.ExtrudeGeometry(slab, { depth: 2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }).rotateX(-Math.PI / 2).scale(1, 1, 1).translate(0, -2.05, 0), M.slab);
    const quay = new T.Shape(), arc = (r, a) => [Math.sin(a) * r, -(Math.cos(a) * r - 20)]; let p = arc(18.1, -0.86); quay.moveTo(...p); for (let i = 1; i <= 24; i++) quay.lineTo(...arc(18.1, -0.86 + 1.72 * i / 24)); quay.lineTo(W + 0.3, 3); quay.lineTo(W + 0.3, -8); quay.lineTo(-W - 0.3, -8); quay.lineTo(-W - 0.3, 3); quay.closePath(); k.add(new T.ExtrudeGeometry(quay, { depth: 2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }).rotateX(-Math.PI / 2).scale(1, 1.45, 1).translate(0, QUAY - 2.95, 0), M.slab);
    for (let i = -7; i <= 7; i++) { const a = i * 0.112, x = Math.sin(a) * 18.02, z = Math.cos(a) * 18.02 - 20; small.box(M.hazard, 1.7, 0.16, 0.05, x, QUAY - 0.14, z, 0, a, 0, 0.01); if (i % 3 === 0) { for (let j = 0; j < 5; j++) small.box(M.rust, 0.5, 0.04, 0.12, x, QUAY - 0.3 - j * 0.28, z - 0.1, 0, a, 0, 0); } }
    for (const s of [-1, 1]) { k.box(M.slab, 2.1, 2.2, 42, s * 16.6, -0.98, -24.5, 0, 0, 0, 0.05); for (const z of [-15.5, -23, -30.5]) { for (let i = 0; i < 12; i++) small.box(M.rust, 0.06, 0.1, 3.4, s * 13.8 - 1.7 + i * 0.31, 0.0, z, 0, 0, 0, 0); for (const e of [-1.7, 0, 1.7]) small.box(M.rust, 3.9, 0.08, 0.08, s * 13.8, -0.01, z + e, 0, 0, 0, 0); } }
    for (const x of [-6.6, 0, 6.6]) { for (let i = 0; i < 9; i++) small.box(M.rust, 0.06, 0.1, 3.6, x - 1.2 + i * 0.3, 0.01, -4.6 + Math.abs(x) * -0.12, 0, 0, 0, 0); for (const e of [-1.7, 1.7]) small.box(M.rust, 2.6, 0.09, 0.1, x, 0, -4.6 - Math.abs(x) * 0.12 + e, 0, 0, 0, 0); }
    this.rail(map.tracks[0]);

    // --- Colonnes, échelle de crue --------------------------------------------------------------------------
    for (const { x, z } of PILLARS) { const top = arch(x) + 0.2; k.rod(M.blocks, 0.98, top + 1, x, top / 2 - 0.4, z, 0, 0, 0, 0.78, 20); k.rod(M.blocks, 1.35, 0.7, x, 0.2, z, 0, 0, 0, 1.12, 20); k.rod(M.blocks, 0.85, 0.7, x, SPRING + 2.4, z, 0, 0, 0, 1.25, 20); for (const y of [1.9, 4.6]) small.add(new T.TorusGeometry(0.93, 0.05, 6, 24).rotateX(Math.PI / 2), M.rust, x, y, z); }
    const gauge = document.createElement('canvas'); gauge.width = 64; gauge.height = 512; const c = gauge.getContext('2d'); c.fillStyle = '#d8d2b0'; c.fillRect(0, 0, 64, 512); c.fillStyle = '#16181a'; c.font = 'bold 26px Arial'; for (let i = 0; i < 16; i++) { c.fillRect(i % 2 ? 40 : 26, i * 32, 38, 5); if (i % 4 === 0) c.fillText(String(4 - i / 4), 4, i * 32 + 24); } c.fillStyle = '#b02418'; c.fillRect(0, 512 - 210, 64, 10);
    const gm = new T.MeshStandardMaterial({ map: new T.CanvasTexture(gauge), roughness: 0.7 }); for (const s of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(0.42, 3.2), gm); m.position.set(s * 8.6, 1.5, -18.95); this.root.add(m); }

    // --- Vannes : colonne, volant rouge, voyant ---------------------------------------------------------------
    VALVES.forEach(([x, z], i) => {
      const s = Math.sign(x); k.rod(M.pipe, 0.5, 3.2, x, 0.2, z - 0.75, 0, 0, 0, 0.5, 18); k.rod(M.pipe, 0.62, 0.22, x, 1.0, z - 0.75, 0, 0, 0, 0.62, 18); k.rod(M.pipe, 0.62, 0.22, x, 1.75, z - 0.75, 0, 0, 0, 0.62, 18); k.tube(M.pipe, [[x, 1.8, z - 0.75], [x, 2.7, z - 0.75], [x + s * 2, 3.1, z - 0.9], [W * s, 3.2, z - 1]], 0.42, 20); k.rod(M.steel, 0.09, 0.8, x, 1.55, z - 0.35, Math.PI / 2);
      k.box(M.hazard, 1.7, 0.07, 1.5, x, 0.05, z - 0.4); small.box(M.dark, 0.5, 0.7, 0.18, x + s * 0.95, 1.2, z - 0.4); small.rod(M.dark, 0.05, 1.1, x + s * 0.95, 0.5, z - 0.45);
      const wheel = this.piece(w => { w.add(new T.TorusGeometry(0.62, 0.065, 10, 32), M.red); w.rod(M.red, 0.13, 0.16, 0, 0, 0, Math.PI / 2); for (let j = 0; j < 3; j++) w.rod(M.red, 0.04, 1.2, 0, 0, 0, 0, 0, j * Math.PI / 3); }); wheel.position.set(x, 1.55, z); let turn = 0;
      const lamp = new T.Mesh(new T.SphereGeometry(0.09, 12, 8), glow(0xffa22c, 6)); lamp.position.set(x + s * 0.95, 1.65, z - 0.3); this.root.add(lamp); const halo = this.halos([[x, 1.6, z + 0.2, 2.6, 0xff4a2a, 0.7, 3]]);
      this.bind('valve' + i, wheel, (on, a, prop, t, dt) => { if (!on) turn += dt * 5; wheel.rotation.z = turn + (prop?.hp < prop?.max ? Math.sin(t * 30) * 0.03 : 0); lamp.material.color.copy(hex(on ? 0xffa22c : 0x4dffb8, 6)); halo.visible = on; });
    });

    // --- Tuyaux, passerelles, lampes, échelles --------------------------------------------------------------------
    for (const s of [-1, 1]) {
      for (const [y, r] of [[4.35, 0.34], [3.75, 0.2], [6.2, 0.26]]) { k.rod(M.pipe, r, 44, s * (W - 0.55 - (y > 5 ? 0.3 : 0)), y, -23, Math.PI / 2, 0, 0, r, 14); for (let z = -3; z > -44; z -= 4.5) small.rod(M.pipe, r + 0.07, 0.16, s * (W - 0.55 - (y > 5 ? 0.3 : 0)), y, z, Math.PI / 2, 0, 0, r + 0.07, 14); }
      for (const z of [-27]) { k.add(new T.TorusGeometry(2.3, 0.32, 10, 32).rotateY(Math.PI / 2), M.pipe, s * (W - 0.1), 1.4, z); const inner = new T.Mesh(new T.CircleGeometry(2.3, 32), new T.MeshBasicMaterial({ color: 0x010302, fog: false })); inner.position.set(s * (W - 0.06), 1.4, z); inner.rotation.y = -s * Math.PI / 2; this.root.add(inner); this.backlight(s * (W - 0.12), 1.2, z, 4, 4, 0x66ff8a, 0.35).rotation.y = -s * Math.PI / 2; }
      // Passerelle haute et garde-corps.
      small.box(M.rust, 1.5, 0.08, 36, s * (W - 1.6), 5.35, -25, 0, 0, 0, 0); for (let z = -8; z > -43; z -= 2) { small.rod(M.rust, 0.03, 1.05, s * (W - 2.3), 5.9, z, 0, 0, 0, 0.03, 5); if (z % 6 === -2 || z % 6 === 4) small.box(M.rust, 1.6, 0.08, 0.08, s * (W - 1.6), 5.1, z, 0, 0, s * 0.5); } for (const y of [5.9, 6.4]) small.rod(M.rust, 0.03, 35, s * (W - 2.3), y, -25, Math.PI / 2, 0, 0, 0.03, 6);
      for (const e of [-0.25, 0.25]) small.rod(M.rust, 0.03, 5.4, s * (W - 1), 2.7, -12 + e, 0, 0, 0, 0.03, 5); for (let y = 0.4; y < 5.3; y += 0.36) small.rod(M.rust, 0.018, 0.5, s * (W - 1), y, -12, Math.PI / 2, 0, 0, 0.018, 5);
    }
    const lamps = []; for (const s of [-1, 1]) for (const [z, on] of [[-6, 1], [-18, 1], [-31.5, 1], [-40, 1]]) { const x = s * (W - 0.95), amber = z === -6, col = amber ? 0xffa24a : 0xd6f2bc; small.box(M.dark, 0.3, 0.16, 0.5, x, 4.98, z); small.add(new T.SphereGeometry(0.16, 12, 8), amber ? M.amber : M.green, x, 4.78, z, 0, 0, 0, 1, 1.25, 1); for (const a of [0, 1.05, 2.1]) small.add(new T.TorusGeometry(0.21, 0.012, 4, 16), M.dark, x, 4.76, z, 0, a, 0); lamps.push([x, 4.75, z, 4.4, col, on * 1.5, z === -18 && s > 0 ? 11 : 0]); }
    this.halos(lamps); this.point(0xffa24a, 60, 17, -14.5, 4.4, -5.5); this.point(0xffa24a, 60, 17, 14.5, 4.4, -5.5); this.point(0xcdf0b4, 85, 24, -13, 4.6, -20); this.point(0xcdf0b4, 85, 24, 13, 4.6, -29); if (q) { this.far = this.point(0xbaffc4, 260, 34, 0, 8, END + 4); }

    // --- Puits de lumière et pluie qui tombe de la rue ---------------------------------------------------------------
    const wells = [[0, -11.5, 1.5], [-6.2, -25, 1.3], [5.6, -34, 1.5]]; this.beams(wells.map(([x, z, r]) => [x, arch(x) + 0.4, z, arch(x) + 1, r * 1.9, 0xbfe8d8, 3.2]));
    for (const [x, z, r] of wells) { const y = arch(x) - 0.1; small.add(new T.TorusGeometry(r, 0.16, 6, 28).rotateX(Math.PI / 2), M.rust, x, y, z); for (let i = -3; i <= 3; i++) small.box(M.rust, 0.07, 0.12, 2 * Math.sqrt(r * r - (i * r / 3.5) ** 2), x + i * r / 3.5, y, z, 0, 0, 0, 0); const d = new T.Mesh(new T.CircleGeometry(r, 28).rotateX(Math.PI / 2), glow(0x9fd8c8, 1.4)); d.position.set(x, y + 0.35, z); this.root.add(d);
      this.rainIn ??= []; this.rainIn.push(this.motes({ box: [x, y / 2, z, r * 1.9, y, r * 1.9], count: 90, color: 0xcdeee2, size: 0.012, vel: [0, -11, 0], sway: 0, stretch: 42, power: 1.5 })); }
    if (q) this.point(0xbfe8d8, 70, 16, 0, 9, -11.5); this.motes({ box: [0, 6.5, -20, 32, 13, 44], count: 90, color: 0xd6ffe8, size: 0.02, vel: [0, -7, 0], sway: 0, stretch: 9, power: 0.9 }); this.motes({ box: [0, 4, -16, 30, 8, 34], count: 260, color: 0xb9ffc6, size: 0.03, vel: [0.12, 0.05, 0.18], sway: 0.5, power: 0.35 });

    // --- Déversoirs, débris flottants, algues -----------------------------------------------------------------------------
    for (const [s, z, y] of [[-1, -9.6, 3.1], [1, -21, 3.3], [-1, -33.5, 3.0], [1, -36.5, 3.4]]) { k.rod(M.pipe, 0.55, 1.6, s * (W - 0.6), y, z, 0, 0, Math.PI / 2, 0.55, 18); k.add(new T.TorusGeometry(0.56, 0.08, 8, 24).rotateY(Math.PI / 2), M.pipe, s * (W - 1.4), y, z); this.falls([[s * (W - 1.4), y - 0.05, z, 0.85, 4.4, s * -Math.PI / 2, 0.75]]); (this.spouts ??= []).push([s * (W - 2.2), z]); }
    this.falls([[0, 0, END + 0.3, 8.8, 1.2, 0, 0.3]]);
    this.floats = []; const drum = f => { f.rod(M.red, 0.3, 0.9, 0, 0, 0, 0, 0, Math.PI / 2, 0.3, 18); for (const x of [-0.42, 0, 0.42]) f.add(new T.TorusGeometry(0.305, 0.02, 5, 20).rotateY(Math.PI / 2), M.rust, x, 0, 0); }, crate = f => { f.box(M.wood, 0.8, 0.5, 0.6, 0, 0, 0, 0, 0, 0, 0.02); for (const y of [-0.2, 0.2]) f.box(M.planks, 0.84, 0.09, 0.64, 0, y, 0); }, log = f => { f.box(M.wood, 2.2, 0.08, 0.26, 0, 0.02, 0); f.box(M.wood, 1.7, 0.07, 0.22, 0.2, 0.04, 0.4, 0, 0.3, 0); }, tyre = f => f.add(new T.TorusGeometry(0.33, 0.13, 8, 22).rotateX(Math.PI / 2), M.rubber);
    for (const [make, x, z, a] of [[drum, -13.4, -19, 0.4], [crate, 13.8, -12, 1.1], [log, -13.9, -9.5, 0.2], [tyre, 13.2, -27, 0], [drum, 13.6, -33, 2], [log, 3.2, -5.6, 1.4], [tyre, -4.4, -5.8, 0], [crate, -13.4, -36, 0.4], [log, -2.6, -31, 0.7], [drum, 3.4, -24, 1.2], [crate, -4.8, -22, 0.3]]) { const g = this.piece(make); g.position.set(x, 0, z); g.rotation.y = a; this.floats.push({ g, x, z, a, r: R() * 6, ground: Math.abs(x) < 12 && z < -7 }); }
    const moss = []; for (let i = 0; i < 160; i++) { const s = R() < 0.5 ? -1 : 1; moss.push([s * (W - 0.1), 0.6 + R() * 4, -2 - R() * 40, 0.3 + R() * 0.6, 0.5 + R() * 1.6, 0.06, 0, 0, 0]); } M.slime = pbr({ color: 0x26381a, roughness: 0.4 }, { scale: 4, bump: 0.03, wet: 1 }); this.many(new T.SphereGeometry(0.5, 7, 6), M.slime, moss, { cast: false });
    const trash = []; for (let i = 0; i < 260; i++) trash.push([this.rnd(-11.5, 11.5), 0.05, -7.5 - R() * 34, 0.05 + R() ** 3 * 0.3, 0.05 + R() * 0.08, 0.06 + R() * 0.2, R() * 6, R(), R()]); this.many(chunk(R, 1), M.blocks, trash.filter(p => map.slots.every(o => Math.hypot(o.x - p[0], o.z - p[2]) > 1.5)));
    for (const [x, z] of [[-15, -14], [15.4, -9], [-16.4, -21.5], [16.6, -24]]) { small.box(M.boxGreen, 0.9, 0.9, 0.9, x, 0.55, z, 0, R(), 0); small.box(M.wood, 0.7, 0.5, 0.7, x + 0.2, 1.24, z, 0, R(), 0); }
    const sign = neon('COLLECTEUR 9', 0x9affae, 5.2, 0.9, { power: 1.6 }); sign.position.set(0, 7.35, END + 1.75); this.root.add(sign);
    // Usure : gravats, puis brèche et trombe.
    this.stage(0.3, 9, g => { for (let i = 0; i < 26; i++) g.box(M.brick, this.rnd(0.3, 0.9), this.rnd(0.2, 0.5), this.rnd(0.3, 0.7), this.rnd(-11, -7), 0.2, this.rnd(-26, -22), R(), R() * 3, R()); }); this.stage(0.62, 9, g => { for (let i = 0; i < 34; i++) g.box(M.blocks, this.rnd(0.4, 1.5), this.rnd(0.3, 0.8), this.rnd(0.4, 1.2), this.rnd(9, 16), this.rnd(0.1, 1.6), this.rnd(-24, -17), R(), R() * 3, R()); for (let i = 0; i < 9; i++) g.tube(M.rust, [[14 + R(), 9.5, -20 + R() * 3], [13 + R(), 8.2, -20 + R() * 3], [12.4 + R() * 1.5, 7.2, -20 + R() * 3]], 0.03, 8); });
    touch('M009', this, small); this.bake(); this.flock({ count: 22, center: [0, 10.6, -24], radius: 9, size: 0.26, speed: 0.9, flap: 16, height: 3 });
    this.fog = this.mist([[-13.7, 0.3, -18, 6, 2.4, 0xb9ffcb, 0.34], [13.7, 0.3, -24, 6, 2.4, 0xb9ffcb, 0.34], [0, 0.6, -36, 26, 3.4, 0xb9ffcb, 0.4], [0, 1.4, END + 1.8, 12, 5, 0xc9ffd6, 0.5], [0, 0.2, -5.6, 22, 1.2, 0xb9ffcb, 0.2]]);
    let spout = 0; this.tick((t, dt, game) => {
      const site = game?.site; this.level = site ? site.level : LOW; water.level += (this.level - water.level) * Math.min(1, dt * 6); const up = Math.max(0, (water.level - LOW) / (HIGH - LOW)); water.u.uFlow.value.set(0, site?.wave > 0 ? -3.4 : 0.75 + up * 0.5); water.swell = 1 + up * 0.8 + (site?.wave ?? 0) * 2.4; water.u.uCaus.value = 0.3 + 0.3 * up;
      this.fan.rotation.z = -t * 0.55; const beat = 0.72 + 0.28 * Math.abs(Math.sin(t * 1.65)); this.glare.userData.c.copy(hex(0xd8ffd9, 5.5 * beat)); if (this.far) this.far.intensity = 260 * beat;
      for (const f of this.floats) { const floor = f.ground ? 0.28 : -1.2, y = Math.max(floor, water.height(f.x, f.z) + 0.06), wet = y > floor + 0.02; f.g.position.y = y; f.g.rotation.set(wet ? Math.sin(t * 1.1 + f.r) * 0.09 : 0, f.a + (wet ? Math.sin(t * 0.21 + f.r) * 0.5 : 0), wet ? Math.cos(t * 0.9 + f.r) * 0.08 : 0); if (wet && f.ground) f.g.position.x = f.x + Math.sin(t * 0.13 + f.r) * 0.8; }
      const wetDay = G.uRain.value > 0 || game?.weather === 'MET04' || !game?.weather; for (const m of this.rainIn) m.visible = wetDay; if ((spout -= dt) < 0) { spout = 0.14; const [x, z] = this.pick(this.spouts); water.splash(x + Math.random() * 0.3, z + (Math.random() - 0.5) * 0.7, 0.8, 'bullet'); if (wetDay) { const [a, b, r] = this.pick(wells); if (this.inWater(a, b)) water.splash(a + (Math.random() - 0.5) * r, b + (Math.random() - 0.5) * r, 0.5); } }
    });
  }
  inWater(x, z) { const l = this.water.level; if (Math.abs(x) > W || z < END) return false; return Math.hypot(x, z + 20) < 18 && (l > 0.03 || (Math.abs(x) > 12 && Math.abs(x) < 15.6) || (z > -7.2 && z < -3)); }
}
