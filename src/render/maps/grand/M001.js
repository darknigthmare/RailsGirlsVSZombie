// Dead Downtown, en grand : le viaduc du métro aérien au-dessus de l'avenue. Arches murées dessous, trois rues embouteillées qui filent entre les tours,
// le cinéma et sa marquise à gauche, la tour de l'horloge à droite, un pan d'immeuble effondré au milieu.
import { GrandDecor } from './base.js';
import { tiled } from '../skins.js';
import { heap, cruiser } from '../street.js';
import { CREST } from '../../../sim/grand/place.js';
import { T, arches, bands, blocks, cars, city, facade, fire, glow, placed, plain, poles, posts, rail, stores, towers, beacons } from './pieces.js';
import { SHEETS } from '../../../sim/grand/sheets.js';

const GROUND = plain(SHEETS.M001, { a: 0x35363a, b: 0x4a4a4b, road: 0x2a2b2f, half: 9, slab: 3.2, seam: 0x15161a, paint: 0xb8b09a, more: `
  float cross=max(smoothstep(8.5,8.,abs(p.y+74.)),smoothstep(8.5,8.,abs(p.y+146.)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.028,.029,.033)*(.8+.6*mid),cross);
  float zb=step(.5,fract(p.x/1.3))*(step(abs(abs(p.y+74.)-11.),1.7)+step(abs(abs(p.y+146.)-11.),1.7))*step(.3,road);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.45,.41),zb*.7*smoothstep(.3,.6,n2(p*1.7)));
  float cr=smoothstep(.014,0.,abs(fbm2(p*.3+fbm2(p*.8)*1.4)-.47));diffuseColor.rgb*=1.-cr*.6;gDetail-=cr*.4;` });

export default class extends GrandDecor {
  constructor(ctx, id = 'M001') { super(ctx, id, { seed: 911, ground: { surface: GROUND, color: 0xffffff, key: 'grandAvenue', crack: 0.6 }, sky: { cityColor: [0.42, 0.13, 0.22], eaves: [] } }); }
  // Mur d'un seul tenant : les deux moitiés sont presque toujours à l'image ensemble, les séparer doublait les appels.
  zoneOf(x, z) { const name = super.zoneOf(x, z); return name.startsWith('mur') ? 'mur' : name; }
  skin() {
    const { M } = this; this.brick = tiled(0x6b3b2c, 0.5, 0.2, { offset: 0.5, seam: 0.018, line: 0x2a221d, vary: 0.3, lost: 0.04, roughness: 0.93 }); this.stone = tiled(0x7b756a, 1.8, 0.9, { offset: 0.5, seam: 0.035, line: 0x2b2824, vary: 0.16, lost: 0.03, roughness: 0.92, bands: [[0, 1.3, 0x3c382f]] });
    this.mats = { face: this.stone, trim: tiled(0x8b8577, 2.4, 0.6, { seam: 0.03, line: 0x35322c, vary: 0.12, roughness: 0.9 }), deck: tiled(0x55524c, 1.6, 1.6, { seam: 0.03, line: 0x201e1b, vary: 0.12, roughness: 0.93 }), tower: this.brick }; this.back = 6; this.lamp = glow(0xffb469, 7);
    // Couleurs unies fondues zone par zone : une matière au lieu de six, dans l'image, le reflet et chaque ombre.
    this.plain = new Set([M.dark, M.rubber, M.red, M.blue, M.cream, M.olive, M.yellow, M.burnt, M.plastic, M.cloth, M.lampOff].filter(Boolean)); this.shade = [this.brick, M.cloth, M.dark, M.rust];
  }
  wall() {
    const { M, k, s, m, H } = this; arches(this, { stone: this.mats.trim, fillM: this.brick }); bands(this, this.mats.trim, [H - 1.6]); posts(this, this.lamp, { color: 0xffb469 }); stores(this); rail(this, 5.4); beacons(this, { h: 7, color: 0xffd9a0 });
    // Station du métro : quai couvert à l'arrière, plaque de rue, ligne aérienne.
    for (const e of [-1, 1]) { const q = placed(k, e * 30, H, 4.6); q.box(M.dark, 16, 0.3, 3.4, 0, 3.6, 0.4); for (let i = -2; i <= 2; i++) q.rod(M.steel, 0.09, 3.5, i * 3.6, 1.75, 0.6, 0, 0, 0, 0.12, 8); q.box(this.lamp, 13, 0.08, 0.18, 0, 3.4, -0.4, 0, 0, 0, 0); q.box(this.brick, 15, 1, 0.4, 0, 0.5, 1.9); }
    this.sign('7TH AVENUE', 0xff5a7a, 7.4, 1.2, 0, H + 4.4, 5.2, 0, { font: '900 150px Arial', power: 3 }); this.board('LAST HOPE LINE', 0x7fd4ff, { w: 18, h: 2.4, deep: 26 });
  }
  field() {
    const { M, k, m, R } = this, F = m.foot; cars(this, 44, 24, 170, { half: 60 }); cars(this, 14, 30, 150, { half: 50, road: -1, kinds: [M.yellow, M.burnt] }); blocks(this, 26, 14, 90);
    for (const [x, d, ry] of [[3, 30, 0.6], [-41, 52, 2.2], [46, 44, 1.2], [-2, 96, 2.7]]) cruiser(placed(k, ...this.at(x, F + d), ry), M, M.dark, M.cream, [M.tail, M.lampOff]);
    // Rame tombée du viaduc : trois voitures cassées en travers de l'avenue.
    for (const [x, d, ry, rx] of [[-17, 44, 0.5, 0], [-3.5, 50, 0.1, 0.35], [13, 58, -0.7, 1.4]]) { const q = placed(k, ...this.at(x, F + d, rx > 1 ? 1.5 : 1.7), ry); q.box(M.steel, 14, 2.9, 2.8, 0, 0, 0, rx, 0, 0, 0.14); q.box(M.red, 14.05, 0.35, 2.86, 0, -0.5, 0, rx, 0, 0, 0.02); q.box(M.glass, 12.4, 0.9, 2.88, 0, 0.45, 0, rx, 0, 0, 0.02); }
    const lots = []; for (const x of [-60, -22, 22, 60]) for (const d of [26, 58, 92, 128]) lots.push([x + (x > 0 ? -4 : 4), d]); poles(this, lots, 9, this.lamp, false);
    // Îlots : façades éventrées de part et d'autre des trois rues, au fond du terrain.
    const shop = facade(0x5a3a2c, { share: 0.1, power: 1.6 }), grey = facade(0x4c4f56, { lit: 0xbfd8ff, share: 0.07 }); this.grey = grey; for (const [x, d, w, h, t, a] of [[-88, 30, 22, 26, 40, 0], [-90, 84, 26, 38, 44, 1], [88, 32, 22, 30, 44, 1], [92, 90, 28, 44, 44, 0], [-22, 156, 22, 34, 26, 0], [22, 156, 22, 42, 26, 1]]) { k.box(a ? grey : shop, w, h, t, x, h / 2, -(F + d)); k.box(M.concrete, w + 0.8, 0.7, t + 0.8, x, h + 0.2, -(F + d)); k.box(M.dark, w + 0.4, 4, t + 0.4, x, 2, -(F + d)); }
    for (const [x, d, r, n] of [[22, 134, 9, 90], [-24, 130, 8, 80], [-64, 40, 5, 50], [64, 66, 6, 60]]) heap(k, R, [M.concrete, this.brick, M.dark, M.rust], x, -(F + d), r, n, 2.6);
    this.sign('CINEMA', 0xff3f7a, 13, 3, -76.6, 13, -(F + 30), Math.PI / 2, { font: '900 170px Arial', power: 4, rate: 0.3 }); this.sign('NOODLES', 0x4dffd0, 9, 2, 76.8, 9, -(F + 24), -Math.PI / 2, { power: 3.4, rate: 0.4 }); this.sign('HOTEL', 0xffb02e, 3, 1.4, 76.8, 21, -(F + 44), -Math.PI / 2, { power: 4 });
    fire(this, [[-15, 43, 2, 2.4], [30, 62, 0.6, 2], [-46, 88, 0.6, 2.6], [8, 118, 0.6, 3], [52, 132, 0, 4], [-58, 24, 0.4, 1.6]]);
  }
  far() {
    const { M, k } = this, glass = facade(0x39404a, { lit: 0xffc98a, share: 0.13, power: 1.6, w: 2.6 }); const street = x => this.m.grand.roads.some(r => Math.abs(x - r) < 12); city(this, this.grey, [[176, 17, 26, 74, 15, 20]], { gapAt: street }); city(this, glass, [[218, 21, 46, 120, 18, 22]], { gapAt: x => Math.abs(x) < 12 });
    // Tour de l'horloge, au bout de l'avenue centrale : le repère de la carte.
    const q = placed(k, 0, 0, -238); q.box(this.stone, 15, 62, 15, 0, 31, 0); q.box(M.concrete, 17, 1.4, 17, 0, 62, 0); q.box(this.stone, 11, 12, 11, 0, 68, 0); q.add(new T.ConeGeometry(9, 15, 4), M.dark, 0, 81, 0, 0, Math.PI / 4); this.clock = glow(0xffe2b0, 2.6); q.add(new T.CylinderGeometry(4.2, 4.2, 0.3, 28), this.clock, 0, 54, 7.6, Math.PI / 2); q.box(M.dark, 0.35, 3.4, 0.2, 0, 55.4, 7.9); q.box(M.dark, 2.6, 0.35, 0.2, 1.2, 54, 7.9); q.add(new T.SphereGeometry(0.4, 8, 6), glow(0xff2a18, 6), 0, 89, 0);
    for (const [x, z, s] of [[-70, -200, 12], [84, -210, 14], [30, -240, 12]]) this.fires.push([x, 40, z, s, 1]); towers(this, 0x0b0c14, 110);
  }
}
