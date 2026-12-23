// Catalogue des matières. matter('steel') rend une matière prête, partagée et mise en cache ; blend(['infectedSkin', 'cotton', 'steel']) en réunit jusqu'à quatre sur un même maillage.
import * as T from 'three';
import { pbr, G } from '../env.js';
import { bakery, layerOf } from './bake.js';
import { PATTERNS } from './patterns.js';

// tex motif ; size côté du carreau (m) ; amp relief (m) ; flow axe du fil ('x', 'y', 'z') ; color, rough, metal : la base ;
// tint [couleur, part] seconde teinte en grandes taches ; tone force du ton fin ; macro force des grandes variations ; roughVary écart de rugosité ;
// mask { color, metal, rough, bias } matière sous le masque du motif (joint, éclat de peinture : plus bias est haut, plus elle apparaît) ;
// edge { color, metal, rough, amount } arêtes nues ; grime crasse dans les creux ; drips [couleur, part] coulures ; blood [part, sécheresse] ;
// sss, hair, sheen, coat : diffusion sous la surface, fibres, velours, vernis (0 à 1) ; lobe leur couleur ; coatRough ; relief force de la parallaxe ; cover, wet, space, scale comme pbr().
const BARE = { color: 0x9a978f, metal: 1, rough: 0.34 }, OBJ = { space: 'object', macro: 0.25 };
export const MATTERS = {
  // Chair
  skin: { ...OBJ, tex: 'skin', color: 0xd9a184, rough: 0.52, tint: [0xc77660, 0.45], tone: 0.2, macro: 0.08, roughVary: 0.45, sss: 0.75, lobe: 0xff5a3c, grime: 0, wet: 0.8, cover: 0.12 },
  skinDeep: { ...OBJ, tex: 'skin', color: 0x6e4430, rough: 0.48, tint: [0x4c2a1f, 0.4], tone: 0.22, macro: 0.08, roughVary: 0.45, sss: 0.5, lobe: 0xc8401e, grime: 0, wet: 0.8, cover: 0.12 },
  infectedSkin: { ...OBJ, tex: 'skin', amp: 0.0009, size: 0.11, color: 0x8d9478, rough: 0.55, tint: [0x5f4a56, 0.7], tone: 0.5, macro: 0.4, roughVary: 0.7, sss: 0.6, lobe: 0x9c3a24, grime: 0.75, blood: [0.3, 0.65], mask: { color: 0x5a2622, metal: 0, rough: 0.35, bias: -0.12 } },
  flesh: { ...OBJ, tex: 'flesh', color: 0x8a2a22, rough: 0.34, tint: [0x4a0f12, 0.6], tone: 0.7, macro: 0.3, roughVary: 0.8, sss: 0.7, lobe: 0xff2a16, coat: 0.55, coatRough: 0.16, grime: 0.35, mask: { color: 0xb08a5a, metal: 0, rough: 0.3, bias: -0.08 } },
  bone: { ...OBJ, tex: 'bone', color: 0xcfc2a0, rough: 0.5, tint: [0x8a6f48, 0.5], tone: 0.4, macro: 0.25, sss: 0.3, lobe: 0xd98a4a, grime: 0.8, blood: [0.22, 0.8], mask: { color: 0x2b1c12, metal: 0, rough: 0.8, bias: 0.05 } },
  tooth: { ...OBJ, tex: 'bone', size: 0.05, amp: 0.0002, color: 0xd8cba4, rough: 0.22, tint: [0x9c7c3e, 0.5], tone: 0.25, macro: 0.2, sss: 0.4, lobe: 0xe0a060, coat: 0.6, coatRough: 0.12, grime: 0.6 },
  nail: { ...OBJ, tex: 'strand', size: 0.03, amp: 0.0001, color: 0xb79a80, rough: 0.3, tone: 0.2, sss: 0.4, lobe: 0xe07a50, coat: 0.35, coatRough: 0.2, grime: 0.8 },
  bloodFresh: { ...OBJ, tex: 'flesh', amp: 0.0012, color: 0x7a0806, rough: 0.14, tint: [0x3c0304, 0.5], tone: 0.25, macro: 0.15, roughVary: 0.2, sss: 0.35, lobe: 0xff1408, coat: 0.8, coatRough: 0.08 },
  bloodDry: { ...OBJ, tex: 'paint', amp: 0.0004, color: 0x35110c, rough: 0.72, tint: [0x1d0a08, 0.5], tone: 0.5, macro: 0.3, roughVary: 0.3 },
  // Fibres. flow : sens de la mèche.
  hair: { ...OBJ, tex: 'strand', color: 0x2c1c14, rough: 0.42, tone: 0.75, macro: 0.12, hair: 1, lobe: 0xffe2c4, flow: 'y', grime: 0, cover: 0.25 },
  fur: { ...OBJ, tex: 'fur', color: 0x5a4634, rough: 0.7, tint: [0x2c2119, 0.6], tone: 0.8, macro: 0.3, hair: 0.75, lobe: 0xd8c0a0, flow: 'y', grime: 0.3, cover: 0.6 },
  // Tissus
  cotton: { ...OBJ, tex: 'weave', color: 0x8b8a86, rough: 0.88, tone: 0.55, macro: 0.25, sheen: 0.3, lobe: 0xffffff, grime: 0.4 },
  wool: { ...OBJ, tex: 'knit', color: 0x8c8478, rough: 0.94, tone: 0.75, macro: 0.15, sheen: 0.75, lobe: 0xfff0e0, grime: 0.3 },
  denim: { ...OBJ, tex: 'denim', color: 0x2f4666, rough: 0.86, tone: 0.8, macro: 0.45, tint: [0x55708f, 0.5], sheen: 0.2, lobe: 0xc8d8ff, grime: 0.35, mask: { color: 0x9aa6b2, metal: 0, rough: 0.9, bias: -0.42 }, edge: { color: 0x93a5b8, metal: 0, rough: 0.9, amount: 0.7 } },
  canvas: { ...OBJ, tex: 'weave', size: 0.07, amp: 0.0008, color: 0x5d6048, rough: 0.92, tone: 0.6, macro: 0.4, sheen: 0.15, lobe: 0xffffff, grime: 0.6, edge: { color: 0x8a8a70, metal: 0, rough: 0.95, amount: 0.5 } },
  silk: { ...OBJ, tex: 'weave', size: 0.012, amp: 0.00004, color: 0xb89098, rough: 0.34, tone: 0.12, macro: 0.05, sheen: 0.8, lobe: 0xffe4ea, hair: 0.35, flow: 'y', grime: 0.05 },
  satin: { ...OBJ, tex: 'brushed', size: 0.12, amp: 0.00003, color: 0x8f2f4c, rough: 0.28, tone: 0.12, macro: 0.05, sheen: 0.6, lobe: 0xffd0dc, hair: 0.45, flow: 'y', grime: 0.05 },
  velvet: { ...OBJ, tex: 'fur', size: 0.03, amp: 0.0004, color: 0x3a1224, rough: 0.96, tone: 0.3, macro: 0.2, sheen: 1, lobe: 0xffb0c8, grime: 0.1 },
  // Dentelle : le fond reste une doublure pleine. Elle n'a aucune transparence et n'en aura pas.
  lace: { ...OBJ, tex: 'lace', color: 0x141216, rough: 0.7, tone: 0.25, macro: 0.05, sheen: 0.25, lobe: 0xffffff, grime: 0, mask: { color: 0x5c4650, metal: 0, rough: 0.8, bias: 0 }, opaque: true },
  tactical: { ...OBJ, tex: 'weave', size: 0.05, amp: 0.0006, color: 0x24262a, rough: 0.8, tone: 0.45, macro: 0.2, grime: 0.55, edge: { color: 0x5a5c60, metal: 0, rough: 0.85, amount: 0.5 } },
  leather: { ...OBJ, tex: 'leather', color: 0x33211a, rough: 0.46, tint: [0x5a3a28, 0.4], tone: 0.4, macro: 0.2, roughVary: 0.6, coat: 0.22, coatRough: 0.3, grime: 0.4, edge: { color: 0x8a6444, metal: 0, rough: 0.6, amount: 0.75 } },
  latex: { ...OBJ, tex: 'grain', size: 0.4, amp: 0.00008, color: 0x101014, rough: 0.3, tone: 0.05, macro: 0.03, roughVary: 0.12, coat: 1, coatRough: 0.07, grime: 0.05 },
  vinyl: { ...OBJ, tex: 'leather', size: 0.3, amp: 0.00012, color: 0x7a1530, rough: 0.34, tone: 0.06, macro: 0.03, roughVary: 0.15, coat: 0.9, coatRough: 0.14, grime: 0.08 },
  holo: { ...OBJ, tex: 'weave', size: 0.03, amp: 0.0001, color: 0x9aa6c8, rough: 0.3, metal: 0.55, tone: 0.2, coat: 0.6, coatRough: 0.16, grime: 0.05, holo: 1 },
  // Métaux
  steel: { ...OBJ, tex: 'scratch', color: 0x8d9198, rough: 0.36, metal: 1, tone: 0.35, macro: 0.2, roughVary: 0.8, grime: 0.6, edge: { ...BARE, color: 0xc4c4c0, rough: 0.24, amount: 0.8 } },
  brushedSteel: { ...OBJ, tex: 'brushed', color: 0xa3a6ab, rough: 0.34, metal: 1, tone: 0.3, macro: 0.12, roughVary: 0.5, hair: 0.45, lobe: 0xffffff, flow: 'y', grime: 0.4, edge: { ...BARE, color: 0xd0d0cc, rough: 0.2, amount: 0.7 } },
  gunmetal: { ...OBJ, tex: 'scratch', color: 0x2c2e33, rough: 0.42, metal: 0.92, tone: 0.3, macro: 0.2, roughVary: 0.7, grime: 0.5, edge: { ...BARE, color: 0x9c9c9a, amount: 0.95 } },
  chrome: { ...OBJ, tex: 'scratch', amp: 0.00006, color: 0xdadcdf, rough: 0.07, metal: 1, tone: 0.06, macro: 0.05, roughVary: 0.3, grime: 0.45 },
  brass: { ...OBJ, tex: 'scratch', color: 0xb98d42, rough: 0.28, metal: 1, tint: [0x6d4c22, 0.55], tone: 0.3, macro: 0.25, roughVary: 0.6, grime: 0.6, edge: { color: 0xe2bd6c, metal: 1, rough: 0.18, amount: 0.8 } },
  copper: { ...OBJ, tex: 'scratch', color: 0xb0623e, rough: 0.32, metal: 1, tint: [0x4c8a78, 0.35], tone: 0.3, macro: 0.3, grime: 0.6, edge: { color: 0xe09468, metal: 1, rough: 0.2, amount: 0.8 } },
  painted: { ...OBJ, tex: 'paint', color: 0x59604e, rough: 0.5, metal: 0, tone: 0.25, macro: 0.22, roughVary: 0.6, grime: 0.6, mask: { color: 0x77746e, metal: 0.95, rough: 0.42, bias: -0.14 }, edge: { ...BARE, amount: 1 }, drips: [0x4a2e1f, 0.4] },
  carPaint: { ...OBJ, tex: 'paint', amp: 0.0002, color: 0x6b1718, rough: 0.36, metal: 0.25, tone: 0.1, macro: 0.12, coat: 0.9, coatRough: 0.09, grime: 0.55, mask: { color: 0x5a3a2a, metal: 0.5, rough: 0.7, bias: -0.32 }, edge: { ...BARE, amount: 0.5 } },
  rust: { ...OBJ, tex: 'rust', color: 0x6b3417, rough: 0.86, metal: 0.12, tint: [0x93521f, 0.6], tone: 0.7, macro: 0.4, grime: 0.6, mask: { color: 0x3b2018, metal: 0.25, rough: 0.8, bias: -0.1 }, edge: { color: 0x8a7d72, metal: 0.8, rough: 0.5, amount: 0.35 }, drips: [0x3f1c0c, 0.5] },
  galvanized: { ...OBJ, tex: 'ice', size: 0.5, amp: 0.0001, color: 0x9da2a5, rough: 0.46, metal: 0.95, tone: 0.45, macro: 0.2, grime: 0.6, drips: [0x6a3c20, 0.3], edge: { ...BARE, amount: 0.6 } },
  tread: { ...OBJ, tex: 'tread', color: 0x6e7176, rough: 0.46, metal: 0.95, tone: 0.35, macro: 0.25, grime: 0.8, relief: 0.6, edge: { ...BARE, amount: 0.7 } },
  heated: { ...OBJ, tex: 'scratch', color: 0x53565c, rough: 0.36, metal: 1, tint: [0x6a4a8a, 0.35], tone: 0.3, macro: 0.2, grime: 0.3, edge: { ...BARE, amount: 0.6 }, heat: 1 },
  // Verre, plastique, terre cuite
  glass: { ...OBJ, tex: 'grain', size: 1.2, amp: 0.00006, color: 0x9fb4b8, rough: 0.05, tone: 0.05, macro: 0.05, roughVary: 0.12, coat: 1, coatRough: 0.04, grime: 0.5, glass: 0.2 },
  darkGlass: { ...OBJ, tex: 'grain', size: 1.2, amp: 0.00006, color: 0x0b0e12, rough: 0.08, metal: 0.3, tone: 0.05, macro: 0.05, roughVary: 0.15, coat: 1, coatRough: 0.05, grime: 0.6 },
  plastic: { ...OBJ, tex: 'grain', size: 0.18, amp: 0.00025, color: 0x24262a, rough: 0.44, tone: 0.1, macro: 0.08, roughVary: 0.35, coat: 0.12, coatRough: 0.3, grime: 0.5, edge: { color: 0x6a6c70, metal: 0, rough: 0.6, amount: 0.4 } },
  rubber: { ...OBJ, tex: 'grain', size: 0.12, amp: 0.0004, color: 0x141517, rough: 0.86, tone: 0.3, macro: 0.2, roughVary: 0.3, grime: 0.5, edge: { color: 0x3a3a3a, metal: 0, rough: 0.95, amount: 0.5 } },
  ceramic: { ...OBJ, tex: 'grain', size: 0.6, amp: 0.0001, color: 0xd8d4c8, rough: 0.2, tone: 0.06, macro: 0.08, roughVary: 0.15, coat: 0.8, coatRough: 0.08, sss: 0.15, lobe: 0xffe0c0, grime: 0.5 },
  porcelain: { ...OBJ, tex: 'leather', size: 0.35, amp: 0.00008, color: 0xe4e0d6, rough: 0.16, tone: 0.05, coat: 0.95, coatRough: 0.05, sss: 0.2, lobe: 0xffe0c0, grime: 0.4, mask: { color: 0x8a7a60, metal: 0, rough: 0.5, bias: -0.1 } },
  // Bâtiment et nature : espace du monde, raccord d'un objet à l'autre
  concrete: { tex: 'concrete', color: 0x7d7a74, rough: 0.88, tint: [0x5c5a55, 0.6], tone: 0.5, macro: 0.35, grime: 0.7, drips: [0x35302a, 0.45], relief: 0.5, crack: 1, edge: { color: 0x949088, metal: 0, rough: 0.95, amount: 0.6 } },
  brick: { tex: 'brick', color: 0x7c5244, rough: 0.88, tint: [0x5a3a31, 0.5], tone: 0.55, macro: 0.3, grime: 0.6, drips: [0x2a201a, 0.4], relief: 1, crack: 1, mask: { color: 0x7b756a, metal: 0, rough: 0.95, bias: 0 }, edge: { color: 0x9c7462, metal: 0, rough: 0.95, amount: 0.5 } },
  plaster: { tex: 'concrete', size: 2.6, amp: 0.002, color: 0xa39a88, rough: 0.92, tint: [0x877a66, 0.5], tone: 0.3, macro: 0.3, grime: 0.6, drips: [0x4a3f32, 0.55], crack: 1, mask: { color: 0x77604f, metal: 0, rough: 0.95, bias: -0.2 }, edge: { color: 0xc4bba8, metal: 0, rough: 0.95, amount: 0.7 } },
  asphalt: { tex: 'asphalt', color: 0x3a3b3e, rough: 0.86, tint: [0x26272a, 0.6], tone: 0.7, macro: 0.4, grime: 0.3, relief: 0.8, crack: 1 },
  tile: { tex: 'tile', color: 0xa9b0a8, rough: 0.24, tint: [0x8a948c, 0.4], tone: 0.3, macro: 0.2, coat: 0.6, coatRough: 0.1, grime: 0.7, relief: 0.8, crack: 1, mask: { color: 0x6c675d, metal: 0, rough: 0.95, bias: 0 } },
  wood: { tex: 'wood', space: 'object', color: 0x66503a, rough: 0.76, tint: [0x4c3a2b, 0.4], tone: 0.75, macro: 0.3, grime: 0.6, flow: 'y', relief: 0.5, mask: { color: 0x120c08, metal: 0, rough: 0.95, bias: 0 }, edge: { color: 0xa8845c, metal: 0, rough: 0.85, amount: 0.8 } },
  soil: { tex: 'soil', color: 0x4a3726, rough: 0.94, tint: [0x33251a, 0.6], tone: 0.7, macro: 0.4, relief: 0.7, mask: { color: 0x7a7064, metal: 0, rough: 0.8, bias: -0.1 } },
  grass: { tex: 'grass', color: 0x4c6230, rough: 0.78, tint: [0x77703a, 0.6], tone: 1, macro: 0.35, sss: 0.4, lobe: 0x9ac83a, relief: 0.5, mask: { color: 0x33281a, metal: 0, rough: 0.95, bias: -0.05 } },
  sand: { tex: 'soil', size: 1.6, amp: 0.004, color: 0xa88a5c, rough: 0.95, tint: [0x8c6f46, 0.5], tone: 0.3, macro: 0.25, relief: 0.4 },
  mud: { tex: 'soil', size: 1.1, amp: 0.02, color: 0x33271c, rough: 0.42, tint: [0x241b14, 0.6], tone: 0.45, macro: 0.4, roughVary: 0.9, coat: 0.35, coatRough: 0.18, relief: 1 },
  gravel: { tex: 'rock', size: 0.7, amp: 0.02, color: 0x77726a, rough: 0.92, tint: [0x5a544c, 0.6], tone: 0.8, macro: 0.3, grime: 0.8, relief: 1 },
  marble: { tex: 'ice', size: 2.4, amp: 0.0003, color: 0xc9c4ba, rough: 0.16, tint: [0x8d867c, 0.4], tone: 0.4, macro: 0.15, coat: 0.6, coatRough: 0.07, sss: 0.15, lobe: 0xffe8d0, grime: 0.5, crack: 1 },
  snow: { tex: 'snow', color: 0xdfe6ee, rough: 0.72, tint: [0xb8c8dc, 0.4], tone: 0.1, macro: 0.08, sss: 0.45, lobe: 0x86b4ff, relief: 0.4, cover: 0.3 },
  ice: { tex: 'ice', color: 0x7ba3b6, rough: 0.16, tint: [0x3f6c84, 0.6], tone: 0.5, macro: 0.2, coat: 0.9, coatRough: 0.06, sss: 0.5, lobe: 0x5ab8ff, grime: 0.1, relief: 1, mask: { color: 0xd6e6ee, metal: 0, rough: 0.5, bias: -0.1 } },
  rock: { tex: 'rock', color: 0x6b665f, rough: 0.9, tint: [0x4c4640, 0.5], tone: 0.7, macro: 0.35, grime: 0.6, relief: 0.8, edge: { color: 0x958f86, metal: 0, rough: 0.95, amount: 0.7 }, mask: { color: 0x3f4a2c, metal: 0, rough: 0.95, bias: -0.18 } },
  paper: { ...OBJ, tex: 'paper', size: 0.5, amp: 0.0004, color: 0xb9ae94, rough: 0.92, tint: [0x94825f, 0.35], tone: 0.18, macro: 0.2, sss: 0.3, lobe: 0xffd090, grime: 0.4, edge: { color: 0xd8ceb4, metal: 0, rough: 0.95, amount: 0.6 } }
};
export const MATTER_NAMES = Object.keys(MATTERS);

const col = c => (c?.isColor ? c : new T.Color(c ?? 0xffffff)), v4 = (c, w) => { const k = col(c); return new T.Vector4(k.r, k.g, k.b, w); }, AXIS = { x: 0, y: 1, z: 2 }, KEYS = ['uTx', 'uTy', 'uC0', 'uC1', 'uC2', 'uC3', 'uC4', 'uM0', 'uM1', 'uM2', 'uL0', 'uL1'];
function pack(d) {
  const p = PATTERNS[d.tex], k = d.mask ?? {}, e = d.edge ?? {}, free = p.grid || d.relief ? 0 : 1;
  return [
    new T.Vector4(layerOf(d.tex), 1 / (d.size ?? p.size), d.amp ?? p.amp, p.g), new T.Vector4(free, d.uv ? 1 : 0, AXIS[d.flow] ?? -1, d.tone ?? 0.4),
    v4(d.color, d.rough ?? 0.7), v4(d.tint?.[0] ?? d.color, d.tint?.[1] ?? 0), v4(k.color ?? d.color, k.metal ?? d.metal ?? 0), v4(e.color ?? d.color, e.metal ?? d.metal ?? 0), v4(d.drips?.[0] ?? 0x3a2a20, d.macro ?? 0.2),
    new T.Vector4(d.metal ?? 0, k.rough ?? d.rough ?? 0.7, e.rough ?? d.rough ?? 0.7, e.amount ?? 0), new T.Vector4(d.grime ?? 0.4, d.drips?.[1] ?? 0, d.blood?.[0] ?? 0, d.blood?.[1] ?? 0.5),
    new T.Vector4(d.mask ? k.bias ?? 0 : -9, 0, d.roughVary ?? 0.4, d.relief ?? 0), new T.Vector4(d.sss ?? 0, d.hair ?? 0, d.sheen ?? 0, d.coat ?? 0), v4(d.lobe ?? 0xffffff, d.coatRough ?? 0.15)
  ];
}
const merge = (a, b = {}) => ({ ...a, ...b, mask: b.mask === null ? undefined : a.mask || b.mask ? { ...a.mask, ...b.mask } : undefined, edge: b.edge === null ? undefined : a.edge || b.edge ? { ...a.edge, ...b.edge } : undefined });
export function describe(name, over) { const d = typeof name === 'string' ? MATTERS[name] : name; if (!d) throw new Error(`matière inconnue : ${name}`); return merge(d, over); }

const HOLO = 'if(gL0.w>0.){float hv=dot(normalize(vWN),normalize(cameraPosition-vW));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.5+1.1*(.5+.5*cos(6.283*(hv*1.6+a*.6+vec3(0.,.33,.67))))),.8);}';
// fade: true (bas-côtés, voir verge) : la matière s'efface vers uv.y = 1, les grains hauts en dernier.
const FADE = 'diffuseColor.a*=smoothstep(.0,.3,1.-vUvM.y-.75*(1.-gDetail*.75-mac.y*.35)*smoothstep(0.,.55,vUvM.y));';
const HEAT = { pars: 'uniform float uHeat;uniform vec2 uHeatAxis;', emissive: '{float hh=uHeat*smoothstep(uHeatAxis.x,uHeatAxis.y,vO.z);hh*=.82+.3*gDetail;vec3 k=vec3(smoothstep(.12,.6,hh),smoothstep(.42,.95,hh)*.62,smoothstep(.75,1.15,hh)*.4);totalEmissiveRadiance+=k*k*(1.+3.*hh*hh)*(1.-.4*gEdge);}' };
const GLASS = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{float nv=saturate(dot(gSmooth,geometryViewDir)),fr=.04+.96*pow(1.-nv,5.);float spec=dot(totalSpecular,vec3(.33));diffuseColor.a=clamp(max(max(opacity,fr),max(gWet*.12,spec)+(1.-gOcc)*.5+gCov),0.,1.);outgoingLight=totalDiffuse+totalSpecular/max(diffuseColor.a,.05);}\n#include <opaque_fragment>'); };

function build(list, over = {}) {
  const defs = list.map((n, i) => describe(n, i ? over.each?.[i] : { ...over, ...over.each?.[0], each: undefined })), first = defs[0], count = defs.length > 2 ? 4 : defs.length, matter = {};
  while (defs.length < count) defs.push(defs[defs.length - 1]);
  const packs = defs.map(pack); KEYS.forEach((k, i) => { matter[k] = { value: packs.map(p => p[i]) }; });
  const space = over.space ?? (count > 1 ? 'object' : first.space ?? 'world'), grain = 1 / (over.scale ?? 1); matter.uMac = { value: new T.Vector2((space === 'object' ? 0.9 : 0.17) * grain, 60 * grain) };
  if (grain !== 1) for (const p of packs) p[0].y *= grain;
  const uniforms = { ...over.uniforms }; let pars = over.pars ?? '', color = over.glsl ?? '', emissive = over.emissive ?? '';
  if (first.holo) color += HOLO; if (first.heat) { uniforms.uHeat = over.heatUniform ?? { value: over.heatNow ?? 0 }; uniforms.uHeatAxis = { value: new T.Vector2(...(over.heatAxis ?? [-0.7, -1.75])) }; pars += HEAT.pars; emissive += HEAT.emissive; }
  const opts = { color: 0xffffff, roughness: 0.7, metalness: 0, vertexColors: !!over.vertexColors, side: over.side ?? (first.side ?? T.FrontSide) };
  if (over.fade) { Object.assign(opts, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); color += FADE; }
  if (first.glass !== undefined) Object.assign(opts, { transparent: true, opacity: over.opacity ?? first.glass, depthWrite: false });
  const lobes = defs.some(d => d.sss || d.hair || d.sheen || d.coat), m = pbr(opts, {
    space, cover: over.cover ?? first.cover ?? (space === 'world' ? 1 : 0.5), wet: over.wet ?? first.wet ?? 0.9, crack: over.crack ?? first.crack ?? 0, matter, count, lobes, relief: space === 'world' && defs.some(d => d.relief), decals: over.decals ?? space === 'world',
    pars, color, emissive, uniforms, rough: over.roughGlsl ?? '', metal: over.metalGlsl, key: over.key ?? '', patch: first.glass !== undefined ? s => { GLASS(s); over.patch?.(s); } : over.patch
  });
  if (over.ground !== undefined) m.userData.own.uP2.value.w = over.ground; const c = col(first.color); m.userData.albedo = [c.r * (1 - (first.metal ?? 0) * 0.5), c.g * (1 - (first.metal ?? 0) * 0.5), c.b * (1 - (first.metal ?? 0) * 0.5)];
  m.userData.matter = matter; m.userData.defs = defs.slice(0, list.length); m.userData.heat = uniforms.uHeat; m.name = list.map(n => (typeof n === 'string' ? n : 'libre')).join('+'); return m;
}

const cache = new Map(), plain = v => v === null || typeof v !== 'object' || (Array.isArray(v) ? v.every(plain) : Object.getPrototypeOf(v) === Object.prototype && Object.values(v).every(plain));
function shared(list, over) {
  if (!over?.own && plain(over ?? null)) { const key = JSON.stringify([list, over]); if (!cache.has(key)) cache.set(key, build(list, over)); return cache.get(key); }
  return build(list, over);
}
// matter(nom, retouches) : over reprend les clés du catalogue. over.own = true pour une matière à soi (qu'on anime ou qu'on libère soi-même).
export const matter = (name, over) => shared([name], over);
// blend([a, b, c, d]) : l'attribut aBlend du maillage (kind 1 à 3 dans carve) choisit la matière. over.each = [retouches de a, de b…]. vertexColors est actif d'office.
export const blend = (names, over) => { if (names.length > 4) throw new Error('blend : quatre matières au plus'); return shared(names, { vertexColors: true, ...over }); };
// Change un paramètre après coup, sans recompiler : tune(m, { rough: 0.2, blood: [0.8, 0] }). i : rang de la matière dans un blend.
export function tune(m, over, i = 0) { const list = m.userData.matter, d = m.userData.defs[i] = merge(m.userData.defs[i], over), p = pack(d); KEYS.forEach((k, n) => list[k].value[i].copy(p[n])); if (list.uTx.value.length > m.userData.defs.length) KEYS.forEach(k => list[k].value[3].copy(list[k].value[2])); return m; }
export function releaseMatters() { for (const m of cache.values()) m.dispose(); cache.clear(); }
export const matterCount = () => cache.size;

// Œil humide : iris creusé derrière une cornée brillante. Le regard est l'axe +z de la sphère. sick (0 à 1) : voile et sang ; lit : lueur.
export function eye({ iris = 0x3f7f6a, radius = 0.012, size = 0.5, pupil = 0.38, sick = 0, lit = 0, white = 0xe8e0da } = {}) {
  const c = col(iris), w = col(white), f = v => v.toFixed(4), key = ['eye', c.getHexString(), radius, size, pupil, sick, lit, w.getHexString()].join();
  return matter('ceramic', { tex: 'grain', size: radius * 6, amp: 0, color: 0xffffff, tone: 0, macro: 0, grime: 0.35, coat: 1, coatRough: 0.045, rough: 0.35, sss: 0.35, lobe: 0xff8a70, cover: 0, wet: 0, key, glsl: `
    {vec3 e=normalize(vO);vec3 vd=normalize(cameraPosition-vW);vec3 px=dFdx(vW),py=dFdy(vW),ox=dFdx(vO),oy=dFdy(vO);float det=max(1e-12,dot(px,px)*dot(py,py)-dot(px,py)*dot(px,py));float ca=(dot(vd,px)*dot(py,py)-dot(vd,py)*dot(px,py))/det,cb=(dot(vd,py)*dot(px,px)-dot(vd,px)*dot(px,py))/det;vec2 vt=(ox*ca+oy*cb).xy/max(dot(vd,normalize(vWN)),.25);
    float R=${f(size)};vec2 p=e.xy-vt*.22*smoothstep(R,R*.2,length(e.xy))*step(0.,e.z);float l=length(p)/R,an=atan(p.y,p.x);float ir=step(0.,e.z)*smoothstep(1.03,.96,l);float fib=n2(vec2(an*9.+3.,l*3.))*.6+n2(vec2(an*23.,l*2.))*.4;
    vec3 ic=vec3(${f(c.r)},${f(c.g)},${f(c.b)})*(.35+1.5*fib*smoothstep(.2,.7,l))*mix(1.,.18,smoothstep(.78,1.,l));ic=mix(ic,vec3(.004),smoothstep(${f(pupil + 0.04)},${f(pupil - 0.02)},l)*${f(1 - sick * 0.7)});
    vec3 wc=vec3(${f(w.r)},${f(w.g)},${f(w.b)})*mix(1.,.55,smoothstep(.4,1.,length(e.xy)));float ve=smoothstep(.06,.0,abs(fbm3(e*5.)-.5))*smoothstep(${f(0.55 - sick * 0.35)},1.,length(e.xy));wc=mix(wc,vec3(.42,.03,.02),ve*${f(0.35 + sick * 0.6)});
    diffuseColor.rgb=mix(wc,ic,ir);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.44,.36),${f(sick * 0.55)}*(.4+.6*fbm3(e*3.)));gRough=.4;${lit ? `totalEmissiveRadiance+=ic*${f(lit)}*ir*2.+vec3(${f(c.r)},${f(c.g)},${f(c.b)})*${f(lit)}*.12;` : ''}}` });
}
// Tube de néon : cœur presque blanc, bord coloré, électrodes plus sombres. power suit neon() des décors.
export function tubeNeon(color = 0xff3f9c, power = 6) {
  const c = new T.Color(color), m = new T.ShaderMaterial({ uniforms: { uC: { value: c }, uP: { value: power }, uTime: G.uTime }, vertexShader: 'varying vec3 n,v;varying vec2 q;void main(){q=uv;n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying vec3 n,v;varying vec2 q;uniform vec3 uC;uniform float uP,uTime;void main(){float f=abs(dot(normalize(n),normalize(v)));vec3 c=mix(uC*.55,mix(uC,vec3(1.),.55),pow(f,2.2));gl_FragColor=vec4(c*uP*(.93+.07*sin(uTime*63.+q.x*9.)),1.);}' }); m.userData.emit = true; return m;
}

// Réglage de gore, commun à toutes les matières : true ou false, ou de 0 à 3 comme dans les options.
export function matterGore(v) { G.uGore.value = v === true ? 1 : !v ? 0 : Math.min(1, v / 3); }
export { bakery };
