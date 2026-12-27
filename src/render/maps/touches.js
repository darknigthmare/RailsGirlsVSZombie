// Dernières touches, carte par carte : ce que les gens ont écrit, pendu, recouvert ou laissé, et un repère de plus au loin.
// touch(id, décor, kit, extra) se lance après le gros œuvre et avant l'assemblage des lots. Rien ici n'est posé sur un emplacement de générateur, une voie ou une bouche de horde.
import * as T from 'three';
import { glow } from '../env.js';
import { pbr } from './aged.js';
import { Kit, seeded } from '../kit.js';
import { emblem } from './emblemes.js';
import { Paint, cooler, flock, litter, pallet, placed, rag, scaffold, shroud, smokes, tent, windy } from './story.js';

const RAD = Math.PI / 180, ROUGE = '#b3301d', CRAIE = '#d6cfba', JAUNE = '#d29a35', SOL = { rx: -Math.PI / 2, long: 2.4 }; // au sol, les lettres sont étirées comme un marquage de chaussée : elles restent lisibles en vue rasante
const rags = d => { const k = new Kit(); return { put: (m, w, h, x, y, z, ry = 0, o) => rag(k, m, w, h, x, y, z, ry, o), done() { const g = new T.Group(); k.build(g); g.name = 'toiles'; d.root ? d.root.add(g) : d.scene.add(g); return g; } }; };
const row = (k, m, n, x, z, dx, dz, ry, y = 0.03) => { for (let i = 0; i < n; i++) shroud(placed(k, x + dx * i, y, z + dz * i, ry + (i % 3 - 1) * 0.07), m); };
const lantern = (k, M, light, x, y, z) => { k.box(M.dark, 0.2, 0.05, 0.2, x, y - 0.13, z, 0, 0, 0, 0); k.box(light, 0.13, 0.2, 0.13, x, y, z, 0, 0, 0, 0); k.box(M.dark, 0.2, 0.05, 0.2, x, y + 0.13, z, 0, 0, 0, 0); };

const TOUCHES = {
  // La rue : on a vécu aux étages, on a tracé le chemin de l'évacuation, on a pris soin des morts.
  M001(d, k, M, P) {
    const r = rags(d), linen = windy(0xa8a294, 0.18), red = windy(0x7c1d1a, 0.2);
    P.put('ÉVACUATION', 7, 1.5, 0, 0.035, -18.4, 0, { ...SOL, color: JAUNE, px: 60 }).put('← TOITS', 4.2, 1.2, -9.6, 0.035, -6.2, 0, { ...SOL, color: CRAIE });
    P.put(['VIVANTS', 'AU 4e'], 3.4, 2.6, -17.6, 9.4, -12.9, Math.PI / 2, { back: '#a59d8a', color: ROUGE, sag: 0.16, px: 60 }).put(['ON EST 11', 'PAS DE MORDUS'], 4, 2.3, 17.6, 9.3, -4.8, -Math.PI / 2, { back: '#9c9482', color: '#1c1a18', sag: 0.14, px: 60 }).put('NE KLAXONNEZ PAS', 5, 0.9, 17.7, 5, -24.5, -Math.PI / 2, { color: CRAIE, drip: true }).put('LA RUE EST À EUX', 5, 0.9, -17.7, 5, -25.6, Math.PI / 2, { color: ROUGE, drip: true });
    for (let i = 0; i < 9; i++) r.put(i % 4 === 1 ? red : linen, 0.7 + (i % 3) * 0.3, 1 + (i % 2) * 0.5, -8.6 + i * 2.1, 11.05 - Math.cos((i - 4) * 0.32) * 0.35, -7.5, 0.05, { ragged: 0.12, seed: i }); r.put(red, 1.5, 4.6, -17.5, 12.5, -20, Math.PI / 2, { seed: 11 }); r.put(linen, 1.3, 3.6, 17.5, 13.4, -12.6, -Math.PI / 2, { seed: 12 }); r.done();
    row(k, M.cloth, 5, 16.1, -21.6, 0, -1.05, 0.1); smokes(d, [[-58, 22, -128, 96, 46, 0.42, 0x17120f, 0.8], [34, 30, -170, 110, 54, 0.4, 0x17120f, 0.7]]); litter(d, { box: [0, -20, 30, 44], count: 90 });
  },
  // Le centre commercial : réclames géantes entre les pilastres hauts, comptes de survivants sur les rideaux de fer.
  M003(d, k, M, P) {
    const at = (a, r) => [Math.sin(a * RAD) * r, -Math.cos(a * RAD) * r], ads = [['GRANDE', 'BRADERIE'], ['TOUT DOIT', 'PARTIR'], ['ÉTÉ', 'ÉTERNEL'], ['OUVERT', '24 H / 24'], ['ROSA', 'NOUVEAU PARFUM']], hue = [['#5e1730', '#e9c08a'], ['#d8c7a4', '#7a1f38'], ['#17384a', '#e9c08a'], ['#6b4a18', '#efe3c4'], ['#321a2b', '#e58aa9']];
    [30, 42, 102, 114, 174, 186, 246, 258, 318, 330].forEach((a, i) => { const [x, z] = at(a, 30.5); P.put(ads[i % 5], 4.6, 4.2, x, 11, z, -a * RAD, { back: hue[i % 5][0], color: hue[i % 5][1], font: `italic 900 100px Georgia`, sag: i % 3 === 2 ? 0.5 : 0.08, rz: i === 3 || i === 8 ? 0.16 : 0, px: 44 }); });
    [[20, 'ON DORT CHEZ LUXOR', CRAIE], [-22, 'EAU : 2e ÉTAGE', '#7db4c4'], [92, 'ILS SUIVENT LA MUSIQUE', ROUGE], [164, 'JOUR 6 : ENCORE 14', CRAIE], [-94, 'PARDON POUR LES VITRINES', CRAIE]].forEach(([a, t, c]) => { const [x, z] = at(a, 22.85); P.put(t, 4.4, 0.5, x, 4.62, z, -a * RAD, { color: c, px: 90 }); });
    // Ballons échappés, collés sous la verrière.
    const R = seeded(33); for (let i = 0; i < 34; i++) { const [x, z] = at(R() * 360, 8 + R() * 11), y = 16.2 + R() * 1.4, m = [M.red, M.yellow, M.blue, M.cream][i % 4]; k.add(new T.SphereGeometry(0.34, 10, 8), m, x, y, z, 0, 0, 0, 1, 1.18, 1); if (i % 3 === 0) k.rod(M.dark, 0.006, 1.8, x, y - 1.3, z, 0.06, 0, 0.05, 0.006, 3); }
  },
  // Le commissariat : drapeaux en berne, consignes de tri au sol, file des disparus, un feu dans le porche.
  M004(d, k, M, P) {
    const r = rags(d), navy = windy(0x18253f, 0.24), linen = windy(0xa09a8c, 0.16); for (const e of [-1, 1]) { r.put(navy, 2, 6.4, e * 7.2, 10.6, -51.4, 0, { ragged: 0.22, seed: 4 + e }); k.rod(M.steel, 0.05, 2.5, e * 7.2, 13.85, -51.4, 0, 0, Math.PI / 2, 0.05, 6); for (const [z, y] of [[-18.4, 7.4], [-21.8, 12.6], [-31.4, 8.2]]) cooler(placed(k, e * 12.6, y, z, -e * Math.PI / 2), M, 0, 0, 0); }
    for (const i of [0, 1, 5, 6]) r.put(linen, 0.8 + (i % 3) * 0.25, 1.1 + (i % 2) * 0.5, -7.5 + i * 2.5, 9 + Math.abs(i - 3) * 0.12, -28, 0, { ragged: 0.15, seed: i + 20 }); r.done();
    P.put(['DÉPOSEZ', 'VOS ARMES'], 5, 2, 0.6, 0.035, -9.6, 0, { ...SOL, color: CRAIE, px: 60 }).put('BLESSÉS →', 4, 1, 12.2, 0.035, -7.2, 0, { ...SOL, color: ROUGE }).put(['NOUS TENONS', 'ENCORE LE POSTE'], 7, 2.4, 0, 12.6, -50.75, 0, { back: '#cfc7b2', color: '#1b2130', sag: 0.22, px: 56 });
    P.put(['DISPARUS', 'LAISSEZ UN NOM'], 3.6, 1.7, -12.3, 6.9, -26.6, Math.PI / 2, { back: '#8f8877', color: '#1c1a18' }).put('LA CLOCHE = COUREZ', 5, 0.9, 12.45, 6.8, -26, -Math.PI / 2, { color: ROUGE, drip: true }).put('13 ON EST 13', 3.4, 0.8, -12.45, 6.6, -37, Math.PI / 2, { color: CRAIE, drip: true });
    row(k, M.cloth, 4, -10.9, -38.6, 0, -1.05, 0); litter(d, { box: [0, -14, 50, 44], count: 90 }); d.glowAt(0xff8a3a, 12, 12, 0, 2, -50.4); smokes(d, [[-46, 26, -120, 90, 44, 0.42, 0x15120f, 0.75]]);
  },
  // Le train : linge entre les mâts, comptes tenus sur la paroi, repères peints sur le plateau.
  M007(d, k, M, P) {
    const r = rags(d), linen = windy(0xa29a88, 0.2), red = windy(0x7a221c, 0.22); for (let i = 0; i < 13; i++) r.put(i % 3 ? linen : red, 0.34, 0.5, -6 + i, 5.42 - Math.cos((i - 6) * 0.26) * 0.3, -11.6, 0, { ragged: 0.4, seed: i }); k.tube(M.rubber, Array.from({ length: 9 }, (_, i) => [-6.8 + i * 1.7, 5.7 - Math.cos((i - 4) * 0.39) * 0.3, -11.6]), 0.018, 24);
    for (const [x, z, h] of [[-8.42, -15.8, 1.6], [8.42, -19.8, 1.9], [-8.42, -24, 1.4]]) r.put(linen, 1.7, h, x, 1 - h / 2, z, Math.PI / 2, { ragged: 0.5, seed: 9 }); r.done();
    P.put('PLUS LOIN = TOMBER', 6.6, 0.8, 0, 0.03, -27.6, 0, { ...SOL, color: JAUNE, px: 60 }).put(['A BORD : 61', 'PUIS 58', 'PUIS 54'], 2.1, 1.7, 1.95, 2, 9.1, Math.PI, { color: CRAIE, px: 100 }).put('LA MER, JOUR 10', 3.2, 0.5, -4.8, 3.6, 9.1, Math.PI, { color: JAUNE });
    P.put(['MUNITIONS', 'ET PAIN'], 1.4, 0.7, -3.4, 0.62, -20.1, 0.12, { color: CRAIE, px: 120 });
    const p = placed(k, 6.9, 0.02, -16.4, 0.2); pallet(p, M, 1); for (const [x, z, y] of [[-7.2, -18.8, 0.3], [-6.8, -19.5, 0.2]]) k.rod(M.cloth, 0.2, 0.9, x, 0.22, z, 0, y, Math.PI / 2, 0.2, 12);
  },
  // Le collecteur : ceux qui se cachaient ici ont laissé leurs cordes à linge, leurs lampes et leurs avertissements.
  M009(d, k, M, P) {
    const r = rags(d), old = windy(0x6e6a55, 0.12), amber = glow(0xffa24a, 3.4), H = []; for (const e of [-1, 1]) { [-10, -15.5, -22.5, -30, -38].forEach((z, i) => r.put(old, 1.2 + (i % 2) * 0.7, 1.5 + (i % 3) * 0.6, e * 15.2, 5.2 - (1.5 + (i % 3) * 0.6) / 2, z, -e * Math.PI / 2, { ragged: 0.6, seed: i + 3 })); for (const z of [-9, -20, -35]) k.tube(M.rust, [[e * 9.6, 12.2, z], [e * 9.7, 9.4, z + 0.1], [e * 9.6, 7.6, z]], 0.035, 8); }
    P.put(['ON MONTE ENSEMBLE', 'OU PERSONNE NE MONTE'], 5.6, 1.7, -11.8, 7.5, -25.4, 0, { back: '#a29a80', color: '#26301f', sag: 0.35, px: 56 }); for (const e of [-1, 1]) r.put(old, 1.4, 2.6, e * 6.4, 7.7, -25.4, 0, { ragged: 0.5, seed: 31 + e }); k.tube(M.rubber, [[-15, 8.9, -25.4], [-11.8, 8.3, -25.4], [-8.4, 8.9, -25.4]], 0.025, 16); r.done();
    P.put('ILS REMONTENT', 6, 1.3, -10.2, 5.4, -43.85, 0, { color: ROUGE, drip: true, px: 60 }).put('SILENCE', 4.4, 1.3, 10.4, 5.3, -43.85, 0, { color: CRAIE, drip: true, px: 60 }).put(['CRUE : MONTEZ', 'NE NAGEZ PAS'], 4, 1.5, -17.3, 2.9, -14.6, Math.PI / 2, { color: JAUNE, drip: true }).put('DORTOIR 40 M →', 4, 0.8, 17.3, 2.9, -15.6, -Math.PI / 2, { color: CRAIE }).put('MAMAN ON EST PASSÉS PAR LÀ', 5, 0.8, 17.3, 2.7, -31, -Math.PI / 2, { color: CRAIE });
    for (const [x, y, z] of [[-15.9, 1.5, -13.2], [16, 1.7, -10.2], [-16.3, 1.62, -22.2], [16.6, 1.62, -23.2], ...[-1, 1].flatMap(e => [-13, -20, -27, -35].map((z, i) => [e * 14.9, 4.45 - (i % 2) * 0.3, z]))]) { if (y > 3) k.rod(M.dark, 0.012, 5.2 - y, x, (5.3 + y) / 2, z, 0, 0, 0, 0.012, 4); lantern(k, M, amber, x, y, z); H.push([x, y, z, 1.8, 0xffa24a, 1]); } d.halos(H);
  },
  // La raffinerie : fumées droites à l'horizon, bâches brûlées, consignes de la dernière équipe.
  M010(d, k, M, P) {
    const r = rags(d), burnt = windy(0x2c241d, 0.2), tarp = windy(0x7b5a24, 0.2); [[-15.4, 5.2, -13, 2.4, 3, 1.57], [15.8, 6, -19, 2.6, 3.4, -1.57], [-15.4, 5.6, -24, 1.8, 2.6, 1.57]].forEach(([x, y, z, w, h, ry], i) => r.put(i % 2 ? tarp : burnt, w, h, x, y, z, ry, { ragged: 0.6, seed: i + 2 })); r.done();
    P.put('RASSEMBLEMENT', 6, 1.2, -3.6, 0.035, -19.2, 0, { ...SOL, color: JAUNE, px: 60 }).put(['T-04', 'VIDE. PROMIS.'], 1.9, 1.3, -7.5, 1.7, -22.84, 0, { color: CRAIE, px: 90 }).put(['T-07', 'PLEIN'], 1.7, 1.2, 7, 1.7, -26.84, 0, { color: ROUGE, px: 90, drip: true }).put('ON REVIENDRA L’ÉTEINDRE', 5, 0.9, -12.2, 0.035, -17.5, 0.25, { ...SOL, color: CRAIE });
    smokes(d, [[-52, 14, -112, 112, 62, 0.46, 0x120d0a, 0.92], [58, 12, -104, 96, 50, 0.44, 0x120d0a, 0.88], [8, 26, -150, 120, 60, 0.45, 0x120d0a, 0.7]]); row(k, M.cloth, 3, -16.4, -20.5, 0, -1.05, 0); litter(d, { box: [0, -20, 30, 40], count: 70, color: 0x5d4a35 });
  },
  // Lazarus : rideaux de décontamination arrachés, sujets recouverts, l'équipe de nuit qui écrit sur les murs.
  M012(d, k, M, P) {
    const r = rags(d), film = windy(0x9fb0b4, 0.1, { roughness: 0.35 }); for (const x of [-10, 0, 10]) for (let i = 0; i < 6; i++) if ((i + x) % 4) r.put(film, 0.7, 1 + (i * 7 % 5) * 0.16, x - 2.1 + i * 0.84, 4.9 - (i * 7 % 5) * 0.08, -23.1, 0, { ragged: 0.35, seed: i + x + 20 }); r.done();
    P.put('ELLE RESPIRE', 5, 0.95, -17, 4.5, -23.42, 0, { color: ROUGE, drip: true, px: 64 }).put('IL EST TROP TARD', 5, 0.95, 17, 4.5, -23.42, 0, { color: ROUGE, drip: true, px: 64 }).put('TRI', 2.6, 1.3, -12.4, 0.03, -17.2, 0, { ...SOL, color: '#a33427' }).put('VIVANTS ?', 3.4, 1.1, 12.6, 0.03, -17.4, 0, { ...SOL, color: '#2d6a62' });
    row(k, M.cloth ?? M.white, 5, -18.4, -11.4, 0, -1.1, 0); row(k, M.cloth ?? M.white, 3, 18.4, -15.4, 0, -1.1, 0.1); litter(d, { box: [0, -15, 34, 24], count: 60, color: 0xb8bdbd, windward: 0.25 });
  },
  // La forêt : largage de vivres pris dans l'arbre mort, bivouac, avis cloués aux troncs, balises rouges de la battue, mât radio au loin.
  M016(d, k, M, P, { height, amber, red }) {
    const r = rags(d), silk = pbr({ color: 0x9a3a22, roughness: 0.9, side: T.DoubleSide }, { scale: 2, bump: 0.02, vary: 0.4, grime: 0.5 }), tape = windy(0xa32c1c, 0.3), H = [], X = -12.6, Z = -24.5, Y = height(X, Z);
    const g = new T.SphereGeometry(3.4, 24, 8, 0, 6.3, 0, 1.45), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), v = 1 - p.getY(i) / 3.4; p.setY(i, p.getY(i) * 0.62 - v * v * (1.1 + 0.9 * Math.sin(a * 3 + 1)) + 0.22 * v * Math.sin(a * 12)); } g.computeVertexNormals(); k.add(g, silk, X + 0.5, Y + 6.9, Z + 0.3, 0.16, 0, -0.22);
    for (let i = 0; i < 6; i++) { const a = i * 1.047; k.tube(M.cloth, [[X + 0.5 + Math.cos(a) * 2.9, Y + 6.3, Z + 0.3 + Math.sin(a) * 2.9], [X + 0.9 + Math.cos(a) * 0.9, Y + 3.8, Z + 1 + Math.sin(a) * 0.9], [X + 1, Y + 2.9, Z + 1.2]], 0.018, 8); } k.box(M.planks, 1.3, 0.95, 1.1, X + 1, Y + 2.3, Z + 1.2, 0.1, 0.5, 0.14, 0.04); for (const e of [-0.4, 0.4]) k.box(M.dark, 0.08, 1, 1.16, X + 1 + e * 0.88, Y + 2.3 + e * 0.12, Z + 1.2 - e * 0.48, 0.1, 0.5, 0.14, 0);
    for (const [x, z, w] of [[-4.6, -20.4, 0.42], [4.8, -26.5, 0.5], [13.4, -16.8, 0.5]]) { const y = height(x, z); P.put(['DISPARUE', x < 0 ? 'ÉLISE, 34 ANS' : x < 6 ? 'NADIA, 41 ANS' : 'JUNE, 29 ANS', 'SI VOUS LA VOYEZ'], 0.62, 0.8, x, y + 1.95, z + w + 0.1, 0, { back: '#b9b19b', color: '#2a201a', px: 200 }); }
    for (const [x, z] of [[-4.6, -20.4], [4.8, -26.5], [13.4, -16.8], [-12.6, -24.5]]) r.put(tape, 0.3, 1.2, x + 0.45, height(x, z) + 2.9, z + 0.5, 0.4, { ragged: 0.3, seed: x + 40 }); r.done();
    { const x = -15.4, z = -10.4, y = height(x, z); tent(placed(k, x, y - 0.06, z, 0.95), { ...M, steel: M.dark, rubber: M.dark }, 3.4, 3.8, 2.2, M.cloth); k.box(amber, 0.9, 0.5, 0.05, x - 0.3, y + 0.7, z - 0.3, 0, 0.95, 0, 0); } // tente encore éclairée
    for (const [x, z, h] of [[-12.7, -9.4, 1.5], [14.8, -10.6, 1.7], [-6.8, -13.8, 1.4], [7.2, -14.6, 1.5]]) { const y = height(x, z); k.rod(M.wood, 0.045, h, x, y + h / 2, z, 0.04, 0, 0.05, 0.035, 6); lantern(k, M, amber, x + 0.08, y + h + 0.1, z); H.push([x + 0.08, y + h + 0.1, z, 2.2, 0xffa04a, 1.1]); }
    { const x = 31, z = -72, y = -2; for (const a of [0, 2.09, 4.19]) { const c = Math.cos(a), s = Math.sin(a); k.tube(M.dark, [[x + c * 2, y, z + s * 2], [x + c * 0.9, y + 20, z + s * 0.9], [x + c * 0.25, y + 40, z + s * 0.25]], 0.12, 4); k.tube(M.dark, [[x, y + 34, z], [x + c * 18, y, z + s * 18]], 0.03, 2); } for (let i = 1; i < 14; i++) { const w = 2 - i * 0.13; for (const a of [0, 2.09, 4.19]) k.tube(M.dark, [[x + Math.cos(a) * w, y + i * 2.8, z + Math.sin(a) * w], [x + Math.cos(a + 2.09) * w * 0.94, y + i * 2.8 + 1.4, z + Math.sin(a + 2.09) * w * 0.94]], 0.05, 2); } for (const h of [20, 40]) { k.box(red, 0.4, 0.4, 0.4, x, y + h, z, 0, 0, 0, 0); H.push([x, y + h, z, 7, 0xff2a18, 1.4]); } }
    d.halos(H);
  },
  // Le cimetière : l'abbaye a été un refuge. Échafaudage, draps d'appel, deux fenêtres veillées, corneilles autour de la flèche.
  M017(d, k, M, P, { amber, at }) {
    const r = rags(d), sheet = windy(0xa39c8c, 0.2), black = windy(0x1b1819, 0.24), S = { steel: M.iron, rust: M.iron, wood: M.dead, dark: M.iron }, F = -50.4, H = [];
    scaffold(placed(k, 9.9, 0, F + 0.2, 0), S, 3, 5); r.put(black, 2.2, 9, -10, 12.6, F - 0.1, 0, { ragged: 0.45, seed: 5 }); r.put(sheet, 1.6, 5, 5.3, 9.2, -53, 0, { ragged: 0.5, seed: 6 }); r.put(sheet, 1.6, 4.2, -5.3, 9.6, -53, 0, { ragged: 0.5, seed: 7 });
    for (const [x, hs] of [[-10, [5.4, 11.4, 17.4, 24.4]], [10, [5.4, 11.4]]]) for (const y of hs) { k.box(M.abbey, 5.7, 0.34, 5.7, x, y, -54, 0, 0, 0, 0.05); k.box(M.abbey, 5.45, 0.2, 5.45, x, y - 0.26, -54, 0, 0, 0, 0.03); } for (const [x, y] of [[-12.9, 23.3], [-7.1, 23.3], [7.1, 14.7]]) k.add(new T.ConeGeometry(0.8, 3, 4).rotateY(Math.PI / 4), M.abbey, x, y, -51.6);
    for (const [x, y] of [[-10, 19.7], [10, 7.7]]) { k.box(amber, 1.3, 2.6, 0.06, x, y, -51.3, 0, 0, 0, 0); k.box(M.iron, 0.08, 2.7, 0.08, x, y, -51.2, 0, 0, 0, 0); k.box(M.iron, 1.4, 0.08, 0.08, x, y + 0.4, -51.2, 0, 0, 0, 0); H.push([x, y, -50.8, 5, 0xffa04a, 1]); }
    P.put(['NE SONNEZ', 'PLUS LA CLOCHE'], 4, 1.9, -5.2, 5.2, -53.2, 0, { color: ROUGE, drip: true, px: 60 }).put(['REFUGE', 'COMPLET'], 3.6, 1.9, 5.2, 5.2, -53.2, 0, { color: CRAIE, drip: true, px: 60 });
    // Fosses de la dernière semaine : terre fraîche, pelle plantée, drap, croix de planches, une lanterne pour toute la rangée.
    for (const a of [24, 157, -157, -67]) { const [cx, cz] = at(a, 25.6), ry = -a * RAD, q = placed(k, cx, 0, cz, ry); for (let i = 0; i < 3; i++) { const x = (i - 1) * 1.7; q.add(new T.SphereGeometry(1, 12, 6, 0, 6.3, 0, 1.57), M.dead, x, -0.04, 0, 0, 0, 0, 0.6, 0.3, 1.1); q.box(M.dead, 0.09, 1.1, 0.06, x, 0.5, -1.15, -0.06, 0, 0.05 * (i - 1), 0); q.box(M.dead, 0.6, 0.09, 0.06, x, 0.75, -1.13, -0.06, 0, 0.05 * (i - 1), 0); } q.rod(M.dead, 0.025, 1.2, 1.75, 0.85, 0.5, 0.12, 0, 0.1, 0.025, 6); q.box(M.iron, 0.24, 0.34, 0.03, 1.7, 0.2, 0.43, 0.12, 0, 0.1, 0); shroud(placed(q, -3.1, 0.02, 0, Math.PI / 2), M.bone); lantern(q, { dark: M.iron }, amber, 0.85, 0.16, -0.9); const [hx, hz] = at(a, 26.5); H.push([hx, 0.35, hz, 2, 0xffa04a, 0.9]); }
    r.done(); d.halos(H); flock(d, { count: 16, center: [-9, 31, -53], radius: 9, size: 0.5, speed: 0.55, flap: 12, height: 6 });
  },
};
export function touch(id, d, k, extra) { const P = new Paint(); TOUCHES[id](d, k, d.M, P, extra); if (P.row[2]) P.done(d); if (/M007|M012|M016/.test(id)) emblem(id, d, k, extra); }
