// Livrées : peinture et ornements. Les ornements cherchent la carrosserie (probe) : ils tiennent sur n'importe quelle plateforme et ne cachent jamais la visée.
import * as T from 'three';
import { around, circle } from './blueprint.js';
import { heart, star } from './guns.js';
import { probe } from './probe.js';
export { probe };
const R = Math.PI / 2, P = (base, accent, metal = 0x7c8087, pattern = 'uni') => ({ base, accent, metal, pattern });
const both = f => { f(-1); f(1); };

// Haut du blindage à l'abscisse x : [profondeur, hauteur]. La tôle penche : on cherche sa crête de haut en bas.
const crest = (at, x) => { for (let y = 1.45; y > 0.7; y -= 0.03) { const z = at.front(x, y, 9); if (z < -0.5) return [z + 0.03, y + 0.02]; } return [-0.8, 0.74]; };
const lace = [[-0.115, 0.05], [0.115, 0.05], [0.1, -0.05], [0.05, -0.1], [-0.05, -0.1], [-0.1, -0.05]], bow = k => [[-0.16 * k, 0.09 * k], [0, 0.025 * k], [0.16 * k, 0.09 * k], [0.16 * k, -0.09 * k], [0, -0.025 * k], [-0.16 * k, -0.09 * k]];
// Chiffres à sept segments, en barres.
const SEG = ['1110111', '0010010', '1011101', '1011011', '0111010', '1101011', '1101111', '1010010', '1111111', '1111011'];
function digit(k, m, n, x, y, z, s) { [...SEG[n]].forEach((on, i) => { if (on === '1') { const flat = [0, 3, 6].includes(i); k.box(m, flat ? 0.5 * s : 0.12 * s, flat ? 0.12 * s : 0.42 * s, 0.006, x + (flat ? 0 : [1, 4].includes(i) ? -0.3 * s : 0.3 * s), y + [0.5, 0.25, 0.25, 0, -0.25, -0.25, -0.5][i] * s, z, 0, 0, 0, 0); } }); }
// Insigne posé à plat sur le nez, de chaque côté.
const badge = (b, at, m, points, y = 0.96, out = 0.014, x = 0.82) => both(s => { const dz = at.front(s * x, y + 0.06) - at.front(s * x, y - 0.06), dx = at.front(s * x + 0.05, y) - at.front(s * x - 0.05, y), z = at.front(s * x, y), lim = v => Math.max(-0.6, Math.min(0.6, v)); at.stick(k => k.plate(m, points, 0.014, z - out, { x: s * x, y, rx: lim(Math.atan2(dz, 0.12)), ry: lim(-Math.atan2(dx, 0.1)), bevel: 0 })); });

export const LIVERIES = {
  militaire: { paint: P(0x5b6147, 0x2f3428, 0x777c80, 'camouflage'), add(b, at) {
    badge(b, at, 'white', star(0.12), 1.02); both(s => { for (let i = 0; i < 3; i++) for (let j = 0; j < (i === 1 ? 2 : 1); j++) { const z = 0.05 + i * 0.29, x = at.side(s, 0.62, z) - s * 0.12, y = at.top(x, z, 0.95) + 0.06 + j * 0.11; b.ball('canvas', 0.15, x, y, z, 0.72, 0.46, 1.05, 14); b.box('dark', 0.012, 0.075, 0.012, x, y + 0.01, z + 0.145, 0, 0, 0, 0); } });
    const x = 0.98, z = 1.0, y = at.top(x, z, 1.35); b.rod('dark', 0.03, 0.09, x, y + 0.04, z); b.rod('steel', 0.008, 1.1, x + 0.04, y + 0.6, z, 0, 0, -0.07); const n = at.back(-0.5, 0.64); for (const [i, d] of [1, 7].entries()) digit(b, 'white', d, -0.42 - i * 0.12, 0.63, n + 0.006, 0.13);
  } },
  kawaii: { paint: P(0xf59ac0, 0xffffff, 0xd9dce2, 'coeurs'), add(b, at) {
    badge(b, at, 'g:ff5fa2:1.2', heart(0.12), 0.98); both(s => { const x = s * 0.86, [zf, y] = crest(at, x); at.stick(k => { k.plate('paint', [[-0.13, -0.04], [0.13, -0.04], [0.05, 0.2], [0, 0.23], [-0.05, 0.2]], 0.07, zf, { x, y, rz: s * -0.12, bevel: 0.02 }); k.plate('c:fff0f4:0.6', [[-0.07, 0], [0.07, 0], [0.02, 0.14], [-0.02, 0.14]], 0.076, zf - 0.004, { x, y: y + 0.01, rz: s * -0.12, bevel: 0 }); }); });
    // Mascotte assise à l'arrière.
    const x = -0.45, z = 1.02, y = at.top(x, z, 0.95); b.ball('white', 0.12, x, y + 0.1, z, 1, 0.95, 0.9); b.ball('white', 0.115, x, y + 0.28, z, 1.1, 0.95, 1); both(s => { b.ball('white', 0.045, x + s * 0.085, y + 0.375, z); b.ball('c:ff9fc0:0.6', 0.027, x + s * 0.085, y + 0.378, z + 0.026); b.ball('white', 0.048, x + s * 0.1, y + 0.03, z + 0.09, 1, 0.8, 1.2); b.ball('white', 0.04, x + s * 0.125, y + 0.15, z + 0.04, 0.8, 1.3, 0.8); b.ball('black', 0.013, x + s * 0.045, y + 0.3, z + 0.108); b.ball('c:ff9fc0:0.6', 0.02, x + s * 0.082, y + 0.265, z + 0.098, 1, 0.6, 0.5); }); b.ball('black', 0.012, x, y + 0.275, z + 0.116); b.plate('c:ff4f86:0.5', bow(0.55), 0.03, z + 0.105, { x, y: y + 0.185 });
    for (let i = 0; i < 9; i++) { const u = -1.1 + i * 0.275; b.ball(['g:ff8fc0:1.4', 'g:9fe8ff:1.4', 'g:ffe07a:1.4'][i % 3], 0.032, u, 0.73, at.back(u, 0.66) + 0.01, 1, 1, 1, 8); }
  } },
  gothique: { paint: P(0x1a171d, 0x7d1022, 0x8b7f6a, 'filigrane'), add(b, at) {
    // Grille de fer forgé sur les flancs et l'arrière.
    const bar = (x, z, h) => { const y = at.top(x, z, 0.95); b.rod('dark', 0.014, h, x, y + h / 2, z, 0, 0, 0, 0.014, 6); b.cone('steel', 0.03, 0.1, x, y + h + 0.05, z, 0, 0, 0, 4); b.ring('dark', 0.03, 0.007, z, { x, y: y + h * 0.72, seg: 12 }); };
    both(s => { for (let i = 0; i < 6; i++) { const z = -0.35 + i * 0.24; bar(at.side(s, 0.62, z) - s * 0.05, z, 0.26 + (i % 2) * 0.09); } for (let i = 0; i < 3; i++) bar(s * (0.62 + i * 0.2), at.back(s * (0.62 + i * 0.2), 0.62) - 0.05, 0.3 + (i % 2) * 0.09); const z = at.front(s * 0.45, 0.66), x = s * 0.45; b.rod('dark', 0.014, 0.12, x, 0.7, z - 0.07, R); b.box('dark', 0.11, 0.02, 0.11, x, 0.68, z - 0.14); b.box('g:ff9a3c:2.4', 0.06, 0.1, 0.06, x, 0.61, z - 0.14, 0, 0, 0, 0.01); both(q => both(w => b.box('dark', 0.012, 0.13, 0.012, x + q * 0.045, 0.61, z - 0.14 + w * 0.045, 0, 0, 0, 0))); b.cone('dark', 0.075, 0.08, x, 0.73, z - 0.14, 0, 0, 0, 4); });
    badge(b, at, 'steel', [[-0.03, -0.2], [0.03, -0.2], [0.03, 0.05], [0.12, 0.05], [0.12, 0.11], [0.03, 0.11], [0.03, 0.2], [-0.03, 0.2], [-0.03, 0.11], [-0.12, 0.11], [-0.12, 0.05], [-0.03, 0.05]], 1.0);
  } },
  cyber: { paint: P(0x15171f, 0x28d7e8, 0x737b87, 'circuit'), add(b, at) {
    both(s => { for (const [y, c] of [[0.73, 'g:28d7e8:2.4'], [0.53, 'g:ff3f8f:2.2']]) { const x = Math.max(...[-0.5, 0.1, 0.7].map(z => Math.abs(at.side(s, Math.min(y, 0.68), z)))) + 0.02; b.bar(c, 0.013, 1.7, 0.15, { x: s * x, y }); for (const z of [-0.6, 0.15, 0.9]) b.box('dark', 0.035, 0.045, 0.05, s * x, y, z, 0, 0, 0, 0.006); } });
    // Afficheurs noirs, un de chaque côté de l'arrière ; les barres défilent.
    both(s => { const x = s * 0.8, z = at.back(x, 0.62) + 0.02; b.box('black', 0.5, 0.2, 0.05, x, 0.63, z, 0, 0, 0, 0.012); if (s < 0) for (let i = 0; i < 3; i++) digit(b, 'g:28d7e8:2.2', [0, 4, 7][i], x - 0.14 + i * 0.14, 0.63, z + 0.028, 0.11); else for (let i = 0; i < 8; i++) b.part('bars', { at: [x - 0.19 + i * 0.054, 0.56, z + 0.028], index: i }).box(i % 3 ? 'g:28d7e8:2.2' : 'g:ff3f8f:2.2', 0.03, 0.13, 0.005, 0, 0.065, 0, 0, 0, 0, 0); });
    badge(b, at, 'g:28d7e8:1.6', [[-0.16, 0.02], [-0.05, 0.02], [0, 0.1], [0.05, 0.02], [0.16, 0.02], [0.16, -0.01], [0.035, -0.01], [0, 0.045], [-0.035, -0.01], [-0.16, -0.01]], 1.02);
  } },
  retro: { paint: P(0x6fb5b0, 0xf3e6cc, 0xd8dbe0, 'rayures'), add(b, at) {
    // Tuyaux de cuivre, cloche de locomotive et lanternes d'un autre âge.
    both(s => { const x = at.side(s, 0.62, 0.2) + s * 0.03; for (const [i, y] of [0.69, 0.57].entries()) { b.bar('copper', 0.024, 1.75, 0.15, { x, y }); for (const z of [-0.65, 0.15, 0.95]) b.ring('brass', 0.028, 0.009, z, { x, y, seg: 14 }); if (!i) b.tube('copper', [[x, y, 1.0], [x, y, 1.1], [x - s * 0.1, y + 0.05, 1.12], [x - s * 0.12, y + 0.2, 1.1]], 0.022, 14); } const u = s * 0.86, z = at.front(u, 0.92); at.stick(k => k.turn('brass', [[0.12, z - 0.12], [0.135, z - 0.1], [0.11, z - 0.03], [0.05, z + 0.01]], { x: u, y: 0.92 }).bar('g:ffe2a8:2', 0.1, 0.012, z - 0.1, { x: u, y: 0.92 })); });
    const x = 0.98, z = 0.98, y = at.top(x, z, 1.35); both(s => b.rod('brass', 0.012, 0.3, x + s * 0.1, y + 0.15, z)); b.rod('brass', 0.012, 0.24, x, y + 0.3, z, 0, 0, R); b.turn('brass', [[0.001, 0], [0.04, 0.005], [0.055, 0.06], [0.085, 0.13], [0.09, 0.14]], { x: 0, y: 0 }); const g = b.sets.get('brass').at(-1); g.rotateX(R); g.translate(x, y + 0.29, z); b.ball('dark', 0.02, x, y + 0.14, z);
  } },
  bunny: { paint: P(0x1a1a1f, 0xf4f1ee, 0xd0a04a), add(b, at) {
    // Oreilles sur le blindage, phares en losange, nœud géant et pompon à l'arrière.
    both(s => { const x = s * 0.86, [zf, y] = crest(at, x), ear = k => [[-0.05 * k, 0], [-0.075 * k, 0.14], [-0.055 * k, 0.33 * k], [0, 0.4 * k], [0.055 * k, 0.33 * k], [0.075 * k, 0.14], [0.05 * k, 0]]; at.stick(k => { k.plate('c:f4f1ee:0.6', ear(1), 0.05, zf, { x, y: y - 0.03, rz: s * -0.2, bevel: 0.02 }); k.plate('c:f2a5bd:0.6', ear(0.62), 0.056, zf - 0.004, { x: x + s * 0.01, y: y + 0.01, rz: s * -0.2, bevel: 0 }); }); });
    badge(b, at, 'brass', [[0, 0.15], [0.12, 0], [0, -0.15], [-0.12, 0]], 0.95); badge(b, at, 'g:fff1d0:2', [[0, 0.115], [0.09, 0], [0, -0.115], [-0.09, 0]], 0.95, 0.024);
    const z = at.back(0, 0.64) + 0.03; both(s => { b.plate('accent', [[0, 0.03], [s * 0.2, 0.15], [s * 0.33, 0.13], [s * 0.35, 0], [s * 0.33, -0.13], [s * 0.2, -0.15], [0, -0.03]].slice(0, 7), 0.09, z, { y: 0.68, bevel: 0.03 }); b.slab('accent', [[0, 0], [0.05, -0.28], [0, -0.3], [-0.04, 0]], 0.1, s * 0.09, { y: 0.66, z, rz: s * -0.25 }); }); b.ball('accent', 0.065, 0, 0.68, z + 0.02, 1, 1.1, 0.9);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt(i / 26); b.ball('white', 0.05, 0.75 + Math.cos(a) * q * 0.09, 0.66 + Math.sin(a) * q * 0.09, z + 0.04 - q * 0.05, 1, 1, 1, 6); }
  } },
  maid: { paint: P(0x1c1c22, 0xf7f5f2, 0xc8ccd2, 'dentelle'), add(b, at) {
    // Volants de tôle blanche, bavette d'acier, plateau de service chargé d'obus.
    for (let i = 0; i < 11; i++) { const x = -1.15 + i * 0.23; for (const [n, z, r] of [[0, at.back(x, 0.62) + 0.012, 0], [1, Math.min(-0.86, at.front(x, 0.62)) - 0.012, 0]]) { b.plate('white', lace, 0.016, z, { x, y: 0.63, ry: r }); b.ball(n ? 'dark' : 'steel', 0.011, x, 0.61, z + (n ? -0.01 : 0.01), 1, 1, 1, 6); } }
    both(s => { for (let i = 0; i < 8; i++) { const z = -0.68 + i * 0.23; b.plate('white', lace, 0.016, 0, { x: at.side(s, 0.62, z) + s * 0.012, y: 0.63, z, ry: R }); } });
    const z = at.front(0, 0.86) - 0.02; b.plate('white', [[-0.34, 0.12], [0.34, 0.12], [0.28, -0.16], [0.16, -0.26], [-0.16, -0.26], [-0.28, -0.16]], 0.03, z, { y: 0.86, rx: -0.15 }); b.plate('accent', bow(1), 0.04, z - 0.03, { y: 0.93 }); b.ball('accent', 0.035, 0, 0.93, z - 0.05);
    const x = -0.5, u = 1.0, y = at.top(x, u, 0.95); b.rod('chrome', 0.03, 0.2, x, y + 0.1, u); b.rod('chrome', 0.21, 0.016, x, y + 0.21, u, 0, 0, 0, 0.24, 28); around(28, 0.225, (p, q) => b.ball('chrome', 0.012, x + p, y + 0.225, u + q, 1, 1, 1, 6)); around(3, 0.11, (p, q) => { b.rod('brass', 0.034, 0.15, x + p, y + 0.295, u + q); b.cone('copper', 0.034, 0.08, x + p, y + 0.41, u + q); }); b.ball('white', 0.045, x, y + 0.25, u, 1.2, 0.7, 1.2);
  } },
  ete: { paint: P(0x3fb7d6, 0xffd35a, 0xe2e6ea, 'degrade'), add(b, at) {
    // Parasol rayé penché vers l'extérieur, planches de bois flotté, serviette, bouée.
    const x = -1.05, z = 1.02, y = at.top(x, z, 0.95), lean = 0.32, h = 1.0; b.rod('white', 0.018, h, x - Math.sin(lean) * h / 2, y + Math.cos(lean) * h / 2, z, 0, 0, lean); const px = x - Math.sin(lean) * h, py = y + Math.cos(lean) * h; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832, c = (i + 1) / 10 * 6.2832, p = (g, q, k) => { const e = q * Math.cos(g), f = -k; return [px + e * Math.cos(lean) - f * Math.sin(lean), py + e * Math.sin(lean) + f * Math.cos(lean), z + q * Math.sin(g)]; }; fan(b, i % 2 ? 'c:ff6f4a:0.6' : 'white', p(0, 0, 0), p(a, 0.26, 0.05), p(c, 0.26, 0.05)); quadOf(b, i % 2 ? 'c:ff6f4a:0.6' : 'white', p(a, 0.26, 0.05), p(a, 0.46, 0.2), p(c, 0.46, 0.2), p(c, 0.26, 0.05)); } b.ball('white', 0.03, px - 0.01, py + 0.02, z);
    both(s => { for (let i = 0; i < 2; i++) { const u = at.side(s, 0.62, 0.2) + s * 0.03, v = 0.7 - i * 0.14; b.box('wood', 0.045, 0.11, 1.75 - i * 0.2, u, v, 0.15 + i * 0.05, 0, 0, s * 0.05, 0.02); for (const w of [-0.55, 0.85]) b.ring('canvas', 0.062, 0.012, w, { x: u, y: v, seg: 12 }); } });
    const u = 0.45, w = at.back(u, 0.62) + 0.02, v = at.top(u, 1.0, 0.95); for (let i = 0; i < 5; i++) { b.box(i % 2 ? 'c:ffffff:0.8' : 'c:ff8a4c:0.8', 0.44, 0.09, 0.022, u, 0.7 - i * 0.09, w + 0.012 * Math.sin(i), 0, 0, 0, 0.008); } b.box('c:ff8a4c:0.8', 0.44, 0.022, 0.36, u, v + 0.012, 0.98, 0, 0, 0, 0.008); for (let i = 0; i < 9; i++) b.rod('white', 0.006, 0.06, u - 0.2 + i * 0.05, 0.27, w, 0, 0, 0, 0.006, 5);
    const q = at.back(1.0, 0.62) + 0.06; b.ring('white', 0.15, 0.05, q, { x: 1.0, y: 0.66 }); for (let i = 0; i < 4; i++) b.ring('c:ff5a4a:0.5', 0.15, 0.052, q, { x: 1.0, y: 0.66, arc: 0.55, rz: i * R });
  } },
  prestige: { paint: P(0xf1ece0, 0xd1a03c, 0xe0b65a, 'filigrane'), add(b, at) {
    // Ailes d'or sur les flancs, plaque au nom de la pilote, couronne sur le nez.
    both(s => { for (let i = 0; i < 5; i++) { const z = -0.55 + i * 0.05, x = at.side(s, 0.62, 0) + s * (0.02 + i * 0.006); b.plate('c:dba53a:0.3:0.55', [[0, 0], [0.5 + i * 0.13, 0.05 + i * 0.075], [0.62 + i * 0.15, 0.13 + i * 0.09], [0.4 + i * 0.1, 0.12 + i * 0.07], [0.05, 0.07]].map(([a, c]) => [-a, c]), 0.014, 0, { x, y: 0.55, z, ry: s * R * (s > 0 ? 1 : -1), bevel: 0.003 }); } b.box('c:dba53a:0.3:0.55', 0.05, 0.045, 1.9, at.side(s, 0.62, 0.15) + s * 0.01, 0.74, 0.15, 0, 0, 0, 0.012); });
    const z = at.back(0, 0.62) + 0.02; b.box('c:dba53a:0.3:0.55', 0.62, 0.17, 0.03, 0, 0.63, z, 0, 0, 0, 0.01); b.box('black', 0.56, 0.115, 0.034, 0, 0.63, z, 0, 0, 0, 0.004); for (let i = 0; i < 3; i++) b.plate('c:dba53a:0.3:0.55', star(0.036), 0.012, z + 0.02, { x: -0.2 + i * 0.2, y: 0.65, bevel: 0 }); b.box('c:dba53a:0.3:0.55', 0.42, 0.01, 0.006, 0, 0.595, z + 0.02, 0, 0, 0, 0);
    const f = at.front(0, 0.86) - 0.05, crown = [[-0.17, -0.07], [0.17, -0.07], [0.2, 0.1], [0.1, 0.02], [0, 0.15], [-0.1, 0.02], [-0.2, 0.1]]; b.plate('c:dba53a:0.3:0.55', crown, 0.04, f, { y: 0.84 }); for (const [x, y] of [[-0.2, 0.1], [0, 0.15], [0.2, 0.1]]) b.ball('g:fff0c0:1.2', 0.022, x, 0.84 + y, f); for (const x of [-0.09, 0, 0.09]) b.ball('c:b3132b:0.15:0.3', 0.018, x, 0.8, f - 0.02); badge(b, at, 'c:dba53a:0.3:0.55', star(0.13, 8, 0.6), 1.0);
  } },
  recuperation: { paint: P(0x8a4f2f, 0x54706b, 0x7c6e60, 'usure'), add(b, at) {
    // Portière à gauche, panneaux routiers à l'arrière et à droite, pneu, tuyau d'échappement rafistolé.
    const door = [[-0.5, -0.24], [0.42, -0.24], [0.5, -0.1], [0.5, 0.06], [0.24, 0.32], [-0.34, 0.34], [-0.5, 0.08]], x = at.side(-1, 0.62, 0.2) - 0.03; b.plate('c:3f5f7a:0.55:0.5', door, 0.05, 0, { x, y: 0.78, z: 0.25, ry: -R, holes: [[[-0.4, 0.09], [0.4, 0.07], [0.2, 0.27], [-0.3, 0.28]]] }); b.box('chrome', 0.02, 0.025, 0.12, x - 0.035, 0.78, -0.02, 0, 0, 0, 0.008); b.box('chrome', 0.012, 0.02, 0.86, x - 0.03, 0.66, 0.24, 0, 0, 0, 0);
    const X = at.side(1, 0.62, 0.3) + 0.025; b.plate('c:c9a227:0.6:0.3', [[0, 0.24], [0.24, 0], [0, -0.24], [-0.24, 0]], 0.014, 0, { x: X, y: 0.7, z: 0.35, ry: R, bevel: 0 }); b.plate('black', [[-0.03, -0.12], [0.03, -0.12], [0.03, 0.02], [0.09, 0.02], [0, 0.13], [-0.09, 0.02], [-0.03, 0.02]], 0.02, 0, { x: X, y: 0.7, z: 0.35, ry: R, bevel: 0 }); b.box('c:8f9490:0.7:0.5', 0.02, 0.24, 0.4, X, 0.62, -0.25, 0.1, 0, 0, 0);
    const z = at.back(-0.6, 0.62) + 0.02; b.plate('c:b3342a:0.55:0.3', circle(0.19, 8), 0.016, z, { x: -0.65, y: 0.66, rz: 0.5, bevel: 0 }); b.box('white', 0.24, 0.045, 0.02, -0.65, 0.66, z, 0, 0, 0.12, 0); b.ring('rubber', 0.17, 0.07, at.back(0.7, 0.62) + 0.07, { x: 0.7, y: 0.66 }); b.bar('steel', 0.09, 0.05, at.back(0.7, 0.62) + 0.06, { x: 0.7, y: 0.66 }); b.tube('steel', [[X, 0.52, -0.6], [X + 0.04, 0.45, -0.1], [X, 0.5, 0.4], [X + 0.03, 0.44, 0.9], [X + 0.02, 0.6, 1.12]], 0.024, 20);
  } },
  'warden black': { paint: P(0x121315, 0x3a3d41, 0x6b6e72, 'rayures'), add(b, at) {
    // Barreaux de cellule sur les flancs, fers de hache au nez, chaîne et cadenas à l'arrière.
    both(s => { const n = 8, X = Math.max(...[-0.4, 0.2, 0.8].map(z => Math.abs(at.side(s, 0.62, z)))) + 0.01; for (let i = 0; i < n; i++) b.rod('steel', 0.017, 0.46, s * X, 0.9, -0.32 + i * 0.17, 0, 0, 0, 0.017, 8); for (const y of [0.7, 1.12]) b.box('dark', 0.05, 0.045, 1.32, s * X, y, 0.275, 0, 0, 0, 0.008);
      const x = s * 0.82, z = at.front(x, 0.95) - 0.045; at.stick(k => k.plate('c:9aa1a8:0.32:0.5', [[-0.04, 0.17], [0.04, 0.17], [0.06, 0.06], [0.2, 0.15], [0.26, 0], [0.2, -0.15], [0.06, -0.06], [0.04, -0.2], [-0.04, -0.2], [-0.05, 0]].map(([a, c]) => [a * s, c]), 0.03, z, { x: x - s * 0.06, y: 0.97, rx: -0.2 }).plate('c:b4522a:0.6:0.5', [[0.2, 0.15], [0.26, 0], [0.2, -0.15], [0.18, 0]].map(([a, c]) => [a * s, c]), 0.034, z, { x: x - s * 0.06, y: 0.97, rx: -0.2, bevel: 0 })); });
    for (let i = 0; i < 17; i++) { const x = -0.96 + i * 0.12, y = 0.72 - 0.16 * (1 - ((i - 8) / 8) ** 2); b.ring('steel', 0.042, 0.013, at.back(x, 0.62) + 0.03, { x, y, ry: i % 2 ? R : 0, rx: i % 2 ? 0 : 0, seg: 12 }); } const z = at.back(0, 0.62) + 0.05; b.box('brass', 0.15, 0.13, 0.06, 0, 0.44, z, 0, 0, 0, 0.015); b.ring('steel', 0.05, 0.013, z, { y: 0.51, arc: Math.PI, seg: 14 }); b.rod('black', 0.016, 0.065, 0, 0.45, z, R);
  } }
};
function quadOf(b, m, p, q, r, s) { fan(b, m, p, q, r); fan(b, m, p, r, s); }
function fan(b, m, p, q, r) { for (const l of [[p, q, r], [p, r, q]]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(l.flat(), 3)); g.computeVertexNormals(); b.add(g, m); } }
