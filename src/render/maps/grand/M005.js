// Blackgate Prison, en grand : le chemin de ronde du mur d'enceinte. Devant, la double clôture arrachée, le parking des visites, la route et la ville éteinte.
// Repères : les miradors et leurs phares jaunes, l'enseigne BLACKGATE au-dessus de la porte, le château d'eau.
import * as T from 'three';
import { glow, pbr } from '../../env.js';
import { placed } from '../base.js';
import { autos } from './pieces.js';
import { building, heap, jersey, lamp, mesh, razor, cruiser } from '../street.js';
import { skyline } from '../partsC.js';
import { tiled } from '../skins.js';
import { windows } from '../story.js';
import { BASTION, CREST } from '../../../sim/grand/place.js';
import { GrandDecor } from './base.js';
import { lampPool, wash } from './relief.js';

const PLAIN = /* glsl */`
  vec2 p=vW.xz;big=fbm2(p*.035+6.);float mid=fbm2(p*.21+2.),fine=n2(p*6.);
  // Terre battue et herbe rase, asphalte du parking et des voies.
  vec3 dirt=mix(vec3(.12,.1,.072),vec3(.2,.175,.13),mid),weed=mix(vec3(.045,.06,.03),vec3(.1,.115,.05),fine);diffuseColor.rgb=mix(dirt,weed,smoothstep(.38,.62,big+(fine-.5)*.2))*(.75+.4*fine);
  float lot=step(abs(p.x-6.),58.)*step(-104.,p.y)*step(p.y,-44.),road=0.;road=max(road,smoothstep(6.4,6.,abs(p.x+36.+sin(p.y*.02)*3.)));road=max(road,smoothstep(6.4,6.,abs(p.x-6.)));road=max(road,smoothstep(6.4,6.,abs(p.x-46.-sin(p.y*.025)*2.)));road*=step(p.y,-22.);road=max(road,smoothstep(8.4,8.,abs(p.y+122.)));float tar=max(lot,road);
  vec3 asphalt=mix(vec3(.052,.054,.058),vec3(.095,.095,.094),mid*.7+fine*.3);float cr=smoothstep(.015,0.,abs(fbm2(p*.3+fbm2(p*.8)*1.4)-.47));asphalt=mix(asphalt,vec3(.05,.06,.03),cr*.8);
  float bay=step(abs(fract((p.x-6.)/3.)-.5),.02)*step(abs(abs(fract((p.y+44.)/20.)-.5)-.36),.13)*lot*(1.-step(abs(p.x-6.),6.4)),dash=step(abs(p.x-6.),.09)*step(.45,fract(p.y*.14))*step(p.y,-22.)+step(abs(p.y+122.),.1)*step(.4,fract(p.x*.12));asphalt=mix(asphalt,vec3(.42,.41,.37),clamp(bay+dash,0.,1.)*smoothstep(.3,.6,n2(p*1.7))*.8);
  diffuseColor.rgb=mix(diffuseColor.rgb,asphalt,tar);gDetail+=(1.-tar)*(fine-.5)*.8;
  // Bande de sécurité ratissée au pied du mur.
  float strip=smoothstep(-30.,-27.,p.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.185,.155)*(.8+.3*step(.5,fract(p.y*1.6)))*(.8+.3*mid),strip*.85);
`;

export default class extends GrandDecor {
  constructor(ctx, id = 'M005') { super(ctx, id, { seed: 7219, ground: { surface: PLAIN, color: 0xffffff, key: 'grandPrison', crack: 0.4 }, sky: { cityColor: [0.32, 0.24, 0.1], city: 0.7, light: 0.95, look: { shadow: [0.92, 0.98, 1.08], light: [1.1, 1.02, 0.86], sat: 1.05 } } }); }
  skin() {
    const { M } = this; this.big = tiled(0x757167, 3.2, 2.4, { seam: 0.05, line: 0x24221f, vary: 0.13, lost: 0.03, roughness: 0.92, bands: [[0, 1.1, 0x3e3b30]] });
    this.mats = { face: this.big, trim: M.concrete, deck: tiled(0x66635c, 2.4, 2.4, { seam: 0.03, line: 0x23211e, vary: 0.1, roughness: 0.93 }), tower: tiled(0x6a665d, 1.6, 0.8, { offset: 0.5, seam: 0.03, line: 0x272522, vary: 0.14, roughness: 0.92, bands: [[0, 1.4, 0x3a372d]] }) }; this.back = 7.5;
    this.lampM = glow(0xffc65c, 7); this.red = glow(0xff2a18, 6);
  }
  mirador(x, d, h, kit = this.k) {
    const { M } = this, [, , z] = this.at(x, d), q = placed(kit, x, 0, z), w = this.mats.tower; q.add(new T.CylinderGeometry(2.1, 3, h, 8), w, 0, h / 2, 0); for (let y = 4; y < h - 1; y += 4.5) q.add(new T.CylinderGeometry(2.55, 2.6, 0.3, 8), M.concrete, 0, y, 0);
    q.add(new T.CylinderGeometry(4, 2.2, 1.4, 8), M.concrete, 0, h, 0); q.add(new T.CylinderGeometry(4.3, 4.3, 0.22, 8), M.dark, 0, h + 0.8, 0); q.add(new T.CylinderGeometry(3, 2.8, 2.3, 8, 1, true), M.glass, 0, h + 2.1, 0); q.add(new T.CylinderGeometry(4, 4.3, 0.3, 8), M.dark, 0, h + 3.4, 0); q.add(new T.ConeGeometry(3.9, 1.3, 8), M.dark, 0, h + 4.2, 0); q.rod(M.steel, 0.05, 5, 0.8, h + 6.6, 0.4, 0, 0, 0, 0.02, 6); q.add(new T.SphereGeometry(0.2, 10, 8), this.red, 0.8, h + 9.1, 0.4);
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; q.rod(M.dark, 0.08, 2.4, Math.cos(a) * 2.9, h + 2.1, Math.sin(a) * 2.9, 0, 0, 0, 0.08, 5); } for (const y of [1.4, 1.9]) q.add(new T.TorusGeometry(4.15, 0.035, 4, 8), M.steel, 0, h + y, 0, Math.PI / 2, 0, Math.PI / 8);
  }
  wall() {
    const { M, k, s, m, H, R } = this, W = this.reachX, ends = m.half + 9;
    // Barbelé et potences au bord du parapet, hors du champ de tir des bastions : une seule nappe basse.
    for (const [a, b] of this.gaps(-W, W)) { const n = Math.max(1, Math.round((b - a) / 7)); for (let i = 0; i < n; i++) { const x = a + (b - a) * (i + 0.5) / n, dx = 0.5, slope = (m.line(x + dx) - m.line(x - dx)) / (2 * dx), q = placed(s, x, H + 0.62, m.line(x) - CREST + 0.2, -Math.atan(slope)); razor(q, M.steel, (b - a) / n, 0.2); } }
    // Contreforts et bouches d'eau rouillées sur la face.
    const ribs = []; for (const [a, b] of this.gaps(-W, W)) { const n = Math.floor((b - a) / 6.4); for (let i = 1; i < n; i++) ribs.push(a + (b - a) * i / n); } const F = m.foot, L = Math.hypot(F - CREST, H); this.many(q => { q.box(M.concrete, 0.8, L, 0.9, 0, 0, 0, 0, 0, 0, 0.05); q.box(M.rust, 0.34, 3.4, 0.04, 0.9, -L * 0.18, -0.03, 0, 0, 0, 0); q.rod(M.rust, 0.16, 0.7, 0.9, -L * 0.02, -0.2, Math.PI / 2, 0, 0, 0.16, 10); }, ribs.filter(x => Math.abs(x - m.grand.gate) > 5).map(x => [x, H / 2 - 0.4, m.line(x) - (F + CREST) / 2 - 0.1, 0, 1, Math.atan2(F - CREST, H)]));
    // Lampadaires du chemin de ronde, armoires, fûts, sacs : le rail est habité.
    const posts = m.slots.map(o => [o.x + 4.75, H, m.line(o.x + 4.75) + this.back - 0.9]); this.many(q => { q.rod(M.dark, 0.07, 7.6, 0, 3.8, 0, 0, 0, 0, 0.09, 8); q.box(M.dark, 0.12, 0.1, 1.5, 0, 7.6, -0.7); q.box(this.lampM, 0.24, 0.07, 0.6, 0, 7.5, -1.2, 0, 0, 0, 0); }, posts); for (const [x, y, z] of posts.filter((_, i) => i % 2)) this.glowAt(0xffc65c, 9, 11, x, y + 7.2, z - 1.2);
    for (const o of m.slots) { const x = o.x + (R() - 0.5) * 3, z = m.line(x) + 3.6 + R(), q = placed(s, x, H, z, R() * 0.6); if (R() < 0.5) { q.box(M.olive, 1.3, 0.5, 0.7, 0, 0.25, 0); q.box(M.olive, 1.1, 0.4, 0.6, 0.1, 0.7, 0.05); q.box(M.hazard, 0.5, 0.06, 0.72, 0, 0.5, 0); } else { for (const e of [-0.4, 0.35]) q.rod(M.red, 0.29, 0.9, e, 0.45, e * 0.4, 0, 0, 0, 0.29, 14); q.box(M.cloth, 1.4, 0.3, 0.5, 0, 0.15, -0.9); } }
    s.rod(M.steel, 0.04, W * 2, 0, H + 1.05, 7.2 - (m.line(0) === 0 ? 0 : 0), 0, 0, Math.PI / 2, 0.04, 6);
    // Miradors : deux aux bouts du mur, avec les phares ; deux avancés, dans la double clôture.
    for (const e of [-1, 1]) { this.mirador(e * ends, 1.2, H + 9); this.searchlight(e * (ends - 1.5), 5.4, H + 11, { color: 0xffd87a, reach: 150, swing: 0.42, speed: 0.13, aim: -e * 0.3 }); this.mirador(e * (m.half + 34), 1.2, H + 7); this.mirador(e * 34, 74, 15); }
    this.board('BLACKGATE', 0xffc65c, { w: 18, side: -1 });
    // Derrière le mur : les quartiers de cellules, présents sur les plans larges.
    for (const [x, z, w, h, d] of [[-34, 44, 46, 16, 16], [22, 48, 52, 19, 16], [68, 40, 26, 14, 20], [-78, 40, 28, 15, 20]]) { k.box(this.big, w, h, d, x, h / 2, z); k.box(M.concrete, w + 1, 0.8, d + 1, x, h + 0.3, z); windows(placed(k, x, 0, z - d / 2 - 0.02, Math.PI), M, { w: w - 4, y0: 2, rows: Math.floor((h - 4) / 3.2), cols: Math.floor(w / 3.4), R, lit: this.lampM, bars: true }); }
  }
  field() {
    const { M, k, s, m, R, states: [neat, worn, ruin] } = this, F = m.foot, out = [];
    // Double clôture grillagée, percée devant chaque route, couchée par endroits.
    const net = mesh(), open = x => m.grand.roads.some(r => Math.abs(r - x) < 8), panels = [[], []], down = []; [44, 50].forEach((d, i) => { for (let x = -96; x <= 96; x += 4) { if (open(x)) continue; const z = m.line(x) - F - d + 10, bent = R() < 0.14; (bent ? down : panels[i]).push([x, bent ? 0.5 : 0, z, (R() - 0.5) * 0.06 + (bent ? R() * 0.8 : 0), 1, bent ? -1.2 : (R() - 0.5) * 0.08, 0]); } });
    const fence = q => { for (const x of [-2, 2]) q.rod(M.steel, 0.05, 4, x, 2, 0, 0, 0, 0, 0.05, 6); q.rod(M.steel, 0.035, 4, 0, 3.9, 0, 0, 0, Math.PI / 2, 0.035, 5); q.rod(M.steel, 0.035, 4, 0, 0.2, 0, 0, 0, Math.PI / 2, 0.035, 5); q.add(new T.PlaneGeometry(4, 3.7), net, 0, 2.05, 0); }; for (const p of [panels[0], panels[1]]) this.many(fence, p, { cast: false }); this.many(fence, down, { cast: false }); this.many(q => razor(q, M.steel, 4, 0.3), [...panels[0], ...panels[1]].map(([x, , z, ry]) => [x, 3.95, z, ry]), { cast: false });
    // Parking : rangées de voitures, abandonnées de travers, brûlées par endroits.
    const kinds = [M.blue, M.cream, M.red, M.olive, M.burnt], cars = kinds.map(() => []); for (let row = 0; row < 5; row++) for (let i = 0; i < 36; i++) { const x = -48 + i * 3 + 1.5, z = -(F + 38) - row * 11 - (row % 2) * 3; if (R() < 0.62 || Math.abs(x - 6) < 8 || Math.abs(x + 36) < 8 || Math.abs(x - 46) < 8) continue; cars[Math.floor(R() * R() * 1.4 * kinds.length) % kinds.length].push([x, 0, z, Math.PI / 2 + (R() - 0.5) * 0.3 + (R() < 0.5 ? Math.PI : 0)]); }
    autos(this, cars.flatMap((list, i) => list.map(([x, y, z, ry]) => [x, y, z, ry, 1, kinds[i]]))); for (const [x, d, ry] of [[4, 58, 0.5], [-33, 40, 2.3], [43, 66, 1.1], [9, 88, 2.8]]) cruiser(placed(k, ...this.at(x, F + d), ry), M, M.dark, M.cream, [M.tail, M.lampOff]);
    // Fourgon cellulaire renversé, bus, barrières, projecteurs du parking.
    for (const [x, d, ry, rz] of [[-18, 52, 0.7, Math.PI / 2], [30, 74, -0.4, 0], [58, 50, 1.3, 0]]) { const q = placed(k, ...this.at(x, F + d, rz ? 1.35 : 0), ry), y = rz ? 0 : 1.75; q.box(M.cream, 11, 2.7, 2.6, 0, y, 0, rz ? Math.PI / 2 : 0, 0, 0, 0.12); q.box(M.blue, 11.05, 0.4, 2.64, 0, y - 0.3, 0, rz ? Math.PI / 2 : 0, 0, 0, 0.02); q.box(M.glass, 9.6, 0.75, 2.66, -0.2, y + 0.55, 0, rz ? Math.PI / 2 : 0, 0, 0, 0.02); for (const wx of [-3.6, 3.4]) for (const wz of [-1.2, 1.2]) q.rod(M.rubber, 0.5, 0.35, wx, rz ? wz : 0.5, rz ? -1.4 : wz, rz ? 0 : Math.PI / 2, 0, 0, 0.5, 14); }
    const block = []; for (const r of m.grand.roads) for (let i = -2; i <= 2; i++) if (R() < 0.75) block.push([r + i * 3.2, 0, m.line(r) - F - 35 - Math.abs(i) * 1.4, (R() - 0.5) * 0.5]); for (let i = 0; i < 14; i++) block.push([(R() - 0.5) * 100, 0, -(F + 44 + R() * 60), R() * 3]); this.many(q => jersey(q, M.concrete), block);
    const poles = []; for (const x of [-46, -20, 20, 34, 60]) for (const d of [48, 78, 104]) poles.push([x, 0, -(F + d), 0]); this.many(q => { q.rod(M.dark, 0.13, 13, 0, 6.5, 0, 0, 0, 0, 0.2, 8); q.box(M.dark, 3.4, 0.14, 0.14, 0, 13, 0); for (const e of [-1.4, -0.5, 0.5, 1.4]) q.box(this.parkLamp ??= glow(0xffdca8, 5), 0.6, 0.12, 0.4, e, 12.86, 0.12, 0.4); }, poles);
    for (const [x, d, r, n] of [[-52, 20, 5, 60], [54, 26, 6, 70], [-14, 8, 2.6, 30], [27, 10, 3, 34]]) heap(k, R, [M.concrete, M.concrete, M.dark, M.rust], x, m.line(x) - F - d, r, n, 1.7);
    wash(this, [...poles.filter((_, i) => i % 3 < 2 && i < 13).map(([x, , z]) => lampPool(this, x, -z - F, 9, 0xffdca8, { size: 28, k: 2.6, power: 70 })), ...[[-34, 41], [31, 74], [11, 88], [-56, 96]].map(([x, d]) => lampPool(this, x, d, 3, 0xff8a3c, { size: 22, k: 3 }))]);
    for (const [x, d, y, z] of [[-34, 41, 1, 1.6], [31, 74, 2.2, 2.4], [11, 88, 0.6, 1.5], [-56, 96, 0, 3.4], [66, 112, 0, 4]]) { const p = this.at(x, F + d, y); this.fires.push([...p, z]); this.fires.push([p[0], y + z, p[2], z * 2.2, 1]); }
  }
  far() {
    const { M, k, R } = this; this.lit = glow(0xffb45c, 1.2);
    // Faubourg, puis immeubles, puis silhouettes de la ville. Le château d'eau et deux cheminées donnent l'échelle.
    const facade = tiled(0x4b4741, 3.4, 3.1, { seam: 0.5, line: 0x0b0d11, vary: 0.25, lost: 0.02, roughness: 0.85, tilt: 0.1 }); for (let i = 0; i < 46; i++) { const x = -230 + i * 10.4 + R() * 5, back = 150 + R() * 40, h = 6 + R() * 9, w = 7 + R() * 7; k.box(facade, w, h, 9 + R() * 6, x, h / 2, -back, 0, (R() - 0.5) * 0.12, 0, 0.02); k.box(M.dark, w + 0.6, 0.5, 10, x, h + 0.2, -back, 0, 0, 0, 0); if (R() < 0.35) k.box(this.lit, 1, 1.3, 0.1, x + (R() - 0.5) * w * 0.6, h * 0.6, -back + 7.6, 0, 0, 0, 0); }
    for (let i = 0; i < 34; i++) { const x = -250 + i * 15 + R() * 8, back = 205 + R() * 50, h = 18 + R() * R() * 46; k.box(facade, 11 + R() * 9, h, 14, x, h / 2, -back); }
    const tank = placed(k, 78, 0, -128); for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) tank.rod(M.steel, 0.25, 22, a, 11, b, 0, 0, 0, 0.3, 8); tank.add(new T.CylinderGeometry(6, 6, 7, 20), M.rust, 0, 25, 0); tank.add(new T.ConeGeometry(6.4, 2.6, 20), M.dark, 0, 29.8, 0); tank.add(new T.SphereGeometry(0.3, 8, 6), this.red, 0, 31.4, 0); for (const [x, z] of [[-96, -178], [-84, -190]]) k.add(new T.CylinderGeometry(2.4, 3.6, 52, 14), M.concrete, x, 26, z);
    for (const [x, z, s] of [[-60, -170, 9], [96, -186, 12], [14, -210, 10]]) this.fires.push([x, 6, z, s, 1]); skyline(this, { r: 330, h: 80, y: -2, color: 0x0a0d13, cut: '.16+.5*step(.45,h21(vec2(floor(a*38.),3.)))*h21(vec2(floor(a*38.),7.))+.05*h21(vec2(floor(a*160.),1.))' });
  }
}
