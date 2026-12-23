// White Death, en grand : la crête d'un barrage-voûte pris par la glace, vingt mètres au-dessus de la vallée. Le mur s'avance vers l'ennemi : on tire de face et sur les côtés.
// Repères : les deux conduites forcées gelées, la cascade de glace, la centrale et ses transformateurs bleus, l'avion pris dans la neige, l'aurore entre les montagnes.
import { GrandDecor } from './base.js';
import { tiled } from '../skins.js';
import { heap } from '../street.js';
import { CREST } from '../../../sim/grand/place.js';
import { SHEETS } from '../../../sim/grand/sheets.js';
import { T, bands, beacons, blocks, cars, face, facade, fire, glow, pbr, peaks, pines, placed, plain, posts, rail, range, ribs, rocks, stores } from './pieces.js';

const sky = (sun, sc, z, h, n) => ({ sun, sunColor: sc, zenith: z, horizon: h, night: n });
const SKY = { hours: [[1, sky([-0.3, 0.17, -1], [1.35, 1.5, 1.75], [0.035, 0.075, 0.14], [0.36, 0.47, 0.6], 0.75)], [4, sky([-0.2, 0.2, -1], [0.95, 1.2, 1.6], [0.018, 0.042, 0.09], [0.2, 0.3, 0.42], 1)], [8, sky([0.1, 0.2, -1], [0.9, 1.15, 1.5], [0.016, 0.038, 0.085], [0.18, 0.28, 0.4], 1)], [10, sky([0.2, 0.12, -1], [1.9, 1.55, 1.5], [0.06, 0.1, 0.18], [0.55, 0.5, 0.58], 0.5)]], aurora: 2.6, city: 0, genesis: 0, fog: 0.3, fogTop: 26, light: 1.4, fill: 0.5, fillColor: [0.4, 0.57, 0.87], ambient: 0.62, clouds: { cover: -0.22, low: -0.35, veil: -0.3 }, wind: 1.4, frontFrom: [-0.2, -0.98], floor: [0.09, 0.11, 0.14], look: { shadow: [0.92, 1, 1.1], light: [1.02, 1.01, 1], sat: 1.1, exposure: 0.74 } };
const GROUND = plain(SHEETS.M018, { a: 0xaebccb, b: 0xd3deea, road: 0x6f7c8a, half: 6, patch: 0.8, more: `
  // Lit de la rivière gelée au milieu : glace bleue, fissures blanches ; congères ridées par le vent.
  float rv=smoothstep(17.,12.,abs(p.x-18.*sin(p.y*.018)))*step(p.y,-24.);vec3 ice=mix(vec3(.05,.14,.22),vec3(.2,.38,.5),mid);float ck=smoothstep(.016,0.,abs(fbm2(p*.16+fbm2(p*.4)*1.3)-.5));ice=mix(ice,vec3(.75,.86,.95),ck*.8);diffuseColor.rgb=mix(diffuseColor.rgb,ice,rv*(1.-smoothstep(.56,.7,big+mid*.2)));gDetail-=ck*rv*.5;
  float rp=sin(p.x*.8+p.y*1.7+fbm2(p*.3)*7.);diffuseColor.rgb*=1.+.06*rp*(1.-rv);gDetail+=rp*.16*(1.-rv);` });

export default class extends GrandDecor {
  constructor(ctx, id = 'M018') { super(ctx, id, { seed: 1818, ground: { surface: GROUND, color: 0xffffff, key: 'grandBarrage', puddles: 0.15 }, sky: SKY }); }
  skin() {
    const { M } = this; this.conc = tiled(0x7d838a, 9.5, 3.2, { seam: 0.07, line: 0x3a4048, vary: 0.09, lost: 0.02, roughness: 0.9 }); this.ice = pbr({ color: 0x9fc6de, roughness: 0.16, metalness: 0.05 }, { scale: 0.9, bump: 0.05, vary: 0.35, grime: 0, cover: 0.6 }); this.snow = pbr({ color: 0xd6e2ee, roughness: 0.88 }, { scale: 0.5, bump: 0.05, vary: 0.15, grime: 0 });
    this.mats = { face: this.conc, trim: tiled(0x8d949b, 3.2, 1, { seam: 0.03, line: 0x434a52, vary: 0.1, roughness: 0.9 }), deck: tiled(0x767d85, 3.2, 3.2, { seam: 0.04, line: 0x363c44, vary: 0.1, roughness: 0.92 }), tower: this.conc }; this.back = 9; this.lamp = glow(0x9fd8ff, 7);
  }
  wall() {
    const { M, k, s, m, H, R } = this, F = m.foot, L = Math.hypot(F - CREST, H); ribs(this, this.mats.trim, { step: 9.5, w: 1.2, t: 0.8 }); bands(this, this.mats.trim, [H - 2.2, H * 0.52]); posts(this, this.lamp, { color: 0x9fd8ff }); stores(this); rail(this, 6.4); beacons(this, { h: 8, color: 0xcfeaff, reach: 170 });
    // Stalactites sous la corniche et coulées de glace sur la face.
    const drops = []; for (let x = -this.reachX; x < this.reachX; x += 0.8) if (R() < 0.7) drops.push([x + R() * 0.5, H - 0.6, m.line(x) - CREST - 0.18, R() * 6, 0.5 + R() * R() * 2.2]); this.many(q => q.add(new T.ConeGeometry(0.1, 1.1, 5), this.ice, 0, -0.5, 0, Math.PI), drops, { cast: false });
    const flows = []; for (let i = 0; i < 40; i++) { const x = (R() - 0.5) * 2 * this.reachX; if (Math.abs(x - m.grand.gate) > 7) flows.push([...face(this, x, H * (0.3 + R() * 0.35), -0.15), 0].slice(0, 6).map((v, j) => (j === 4 ? 0.6 + R() * 0.9 : v))); } this.many(q => { q.add(new T.CapsuleGeometry(0.7, 7, 3, 9), this.ice, 0, 0, 0, 0, 0, 0, 1, 1, 0.4); q.add(new T.CapsuleGeometry(0.4, 5, 3, 8), this.ice, 0.9, -1.4, 0, 0, 0, 0, 1, 1, 0.4); q.add(new T.CapsuleGeometry(0.34, 4, 3, 8), this.ice, -0.85, -2, 0, 0, 0, 0, 1, 1, 0.4); }, flows, { cast: false });
    // Tours de prise d'eau, derrière la crête, et le lac gelé.
    for (const e of [-1, 1]) { const q = placed(k, e * 21, H, 14); q.box(this.conc, 8, 12, 7, 0, 3, 0); q.box(this.mats.trim, 9, 0.8, 8, 0, 9.2, 0); q.box(this.lamp, 5, 0.5, 0.1, 0, 6.6, -3.56, 0, 0, 0, 0); q.box(M.dark, 2.4, 3, 0.2, 0, 1.5, -3.55); q.box(this.snow, 8.6, 0.4, 7.6, 0, 9.8, 0); } k.box(this.ice, 420, 0.4, 150, 0, H - 2.4, 84, 0, 0, 0, 0);
    this.sign('NORTH DAM', 0x9fe0ff, 11, 1.8, m.grand.gate, 8.6, m.line(m.grand.gate) - F - 1.5, Math.PI, { font: '900 170px Arial', power: 3 });
  }
  field() {
    const { M, k, m, R } = this, F = m.foot; pines(this, 120, 34, 200, { color: 0x24382f, h: [8, 17], half: 100, road: 11 }); rocks(this, this.snow, 60, 12, 150, { size: [1, 4.2], half: 90 }); rocks(this, this.ice, 26, 14, 110, { size: [0.8, 2.6] }); cars(this, 14, 24, 130, { kinds: [M.blue, M.cream] }); blocks(this, 16, 12, 60);
    // Conduites forcées : deux tubes énormes qui sortent du mur et plongent vers la centrale.
    for (const x of [-52, -46]) { const a = m.line(x); k.tube(M.rust, [[x, 13, a - 5], [x, 9, a - F - 3], [x, 2.6, a - F - 16], [x - 2, 2.4, -F - 60]], 1.7, 34); for (const d of [10, 24, 38, 52]) k.box(M.concrete, 5, 2.4, 1.6, x - d * 0.03, 1, -F - d); }
    const plant = facade(0x5d6670, { lit: 0x9fd8ff, share: 0.2, power: 1.8, w: 4, h: 4 }); k.box(plant, 34, 13, 18, -56, 6.5, -F - 70); k.box(this.snow, 35, 0.8, 19, -56, 13.3, -F - 70); this.arc = glow(0x6fc6ff, 5); this.many(q => { q.box(M.dark, 3, 3, 2.4, 0, 1.6, 0); for (const e of [-0.9, 0, 0.9]) { q.rod(M.cream, 0.16, 1.6, e, 3.8, 0, 0, 0, 0, 0.24, 8); q.add(new T.SphereGeometry(0.2, 8, 6), this.arc, e, 4.7, 0); } for (let i = 0; i < 5; i++) q.box(M.steel, 0.1, 2.4, 2.9, -1 + i * 0.5, 1.5, 0); }, [[-30, 0, -F - 64], [-24, 0, -F - 64], [-30, 0, -F - 74], [-24, 0, -F - 74]]);
    // Pylônes, câbles, avion-cargo couché dans la neige.
    this.many(q => { for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) q.rod(M.steel, 0.12, 27, a * 0.6, 13, b * 0.6, b * 0.03, 0, -a * 0.03, 0.16, 5); for (const y of [17, 21, 25]) q.box(M.steel, 13 - (y - 17) * 0.7, 0.25, 0.25, 0, y, 0); for (let y = 3; y < 25; y += 3) { q.box(M.steel, 2.8, 0.1, 0.1, 0, y, -1.2, 0, 0, 0.6); q.box(M.steel, 0.1, 0.1, 2.8, 1.2, y, 0, 0.6); } }, [[-20, 0, -F - 100], [-2, 0, -F - 140], [-26, 0, -F - 184]]);
    const p = placed(k, 46, 1.6, -F - 84, 0.7); p.rod(M.cream, 2.5, 26, 0, 1, 0, 0, 0.1, Math.PI / 2, 2.5, 18); p.add(new T.SphereGeometry(2.5, 16, 10), M.cream, 13, 1.6, 0, 0, 0, 0, 1.5, 1, 1); p.add(new T.ConeGeometry(2.5, 8, 16), M.cream, -17, 0.4, 0, 0, 0, Math.PI / 2); p.box(M.cream, 5, 0.5, 30, 1, 2.6, 0, 0.1, 0, 0, 0.1); p.box(M.red, 4, 7, 0.5, -18, 5, 0, 0, 0, 0.3, 0.1); p.box(M.glass, 1.4, 0.9, 3.4, 14.6, 2.6, 0); for (const z of [-7, 8]) p.rod(M.dark, 0.9, 3.6, 3.4, 2.1, z, 0, 0, Math.PI / 2, 0.9, 14);
    heap(k, R, [this.snow, this.ice], 40, -F - 78, 9, 70, 2.4); fire(this, [[44, 80, 1, 2.2], [-12, 34, 0.2, 1.4], [16, 52, 0.2, 1.6], [-34, 88, 0.4, 2.2]]);
  }
  far() {
    // Vallée : versants de roche et de neige des deux côtés, forêt, puis les cimes.
    const rocky = pbr({ color: 0x8793a2, roughness: 0.93 }, { scale: 0.09, bump: 0.5, vary: 0.35, grime: 0.2, cover: 1, key: 'cimes', color: 'diffuseColor.rgb=mix(vec3(.16,.19,.24),vec3(.72,.8,.9),smoothstep(.38,.72,wn.y+(gDetail-.5)*.7+vW.y*.0022));' });
    range(this, rocky, -150, -120, Math.PI / 2, 420, 130, 92, 1); range(this, rocky, 152, -120, -Math.PI / 2, 420, 130, 84, 5); range(this, rocky, -90, -318, 0.12, 330, 120, 120, 3); range(this, rocky, 110, -330, -0.1, 330, 120, 140, 8); peaks(this, 0x3a4c62, 120, 5);
  }
}
