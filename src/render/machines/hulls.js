// Corps et berceaux propres aux armes alternatives : aucun ne partage son boîtier ni son support avec une autre.
// Chaque corps va de z ≈ 0,38 (arrière) à −0,45, l'axe du canon à y = 0,04 ; le support descend à y ≈ −0,22.
import * as T from 'three';
import { around } from './blueprint.js';
const R = Math.PI / 2, { sin, cos, PI } = Math, PAIR = [-1, 1], GOLD = 'c:dba53a:0.32:0.6';
const arc = (r, a0, a1, n = 10, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (n - 1); return [cx + cos(a) * r, cy + sin(a) * r]; });
// Roue à rayons, axe en x.
const wheel = (b, x, y, z, r, rim, hub, n = 8) => { b.ring(rim, r, r * 0.12, z, { x, y, ry: R }); b.rod(hub, r * 0.24, 0.06, x, y, z, 0, 0, R); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; b.box(rim, 0.016, r * 0.8, 0.016, x, y + cos(a) * r * 0.55, z + sin(a) * r * 0.55, a, 0, 0, 0.003); } };

export const HULLS = {
  // Canon de cirque : tonneau rayé cerclé, deux roues de parade, poignées torsadées.
  W101(b) {
    const p = [[0.001, 0.38], [0.07, 0.37], [0.14, 0.3], [0.185, 0.12], [0.18, -0.12], [0.14, -0.36], [0.09, -0.44], [0.03, -0.45]].reverse(); b.turn('paint', p, { seg: 32 });
    around(8, 1, (c, s, a) => { if (s > 0.9) return; b.tube('accent', [[0.1, -0.41], [0.15, -0.32], [0.184, -0.12], [0.189, 0.1], [0.15, 0.28], [0.09, 0.355]].map(([r, z]) => [c * r, 0.04 + s * r, z]), 0.02, 12); });
    for (const z of [-0.25, 0.02, 0.24]) b.ring(GOLD, z ? 0.168 : 0.19, 0.014, z); b.ball(GOLD, 0.05, 0, 0.04, 0.4); b.box('dark', 0.16, 0.1, 0.24, 0, -0.17, 0, 0, 0, 0, 0.02);
    for (const s of PAIR) { wheel(b, s * 0.25, -0.1, 0.0, 0.15, 'accent', 'brass'); b.tube('white', [[s * 0.1, 0, 0.32], [s * 0.2, 0, 0.42], [s * 0.22, -0.12, 0.46], [s * 0.2, -0.22, 0.44]], 0.018, 14); for (let i = 0; i < 4; i++) b.ring('accent', 0.018, 0.007, 0.45, { x: s * 0.217, y: -0.07 - i * 0.04, rx: R, seg: 12 }); }
  },
  // Riveteuse : bâti ouvert, piston apparent entre deux flasques percées, poignée d'atelier unique.
  W105(b) {
    const side = [[-0.62, -0.13], [0.2, -0.15], [0.3, -0.06], [0.3, 0.1], [0.14, 0.2], [-0.5, 0.2], [-0.62, 0.1]], holes = [[[-0.5, -0.05], [-0.28, -0.07], [-0.3, 0.12], [-0.5, 0.12]], [[-0.2, -0.08], [0.02, -0.09], [0.02, 0.12], [-0.22, 0.12]]];
    for (const s of PAIR) { b.slab('paint', side, 0.032, s * 0.145, { bevel: 0.01, holes }); for (const [z, y] of [[-0.56, -0.08], [-0.56, 0.15], [-0.245, -0.1], [-0.25, 0.16], [0.12, -0.1], [0.12, 0.14], [0.25, 0.02]]) b.rod('steel', 0.02, 0.02, s * 0.166, y, z, 0, 0, R, 0.02, 6); }
    b.bar('chrome', 0.075, 0.56, -0.24); b.bar('dark', 0.1, 0.2, 0.12); for (let i = 0; i < 5; i++) b.ring('steel', 0.1, 0.009, 0.05 + i * 0.036); for (let i = 0; i < 9; i++) b.ring('c:c8402a:0.4:0.4', 0.088, 0.011, -0.52 + i * 0.05, { seg: 18 });
    for (const [z, y] of [[-0.56, 0.19], [0.1, 0.18], [-0.56, -0.13], [0.16, -0.14]]) b.rod('steel', 0.022, 0.3, 0, y, z, 0, 0, R); b.box('hazard', 0.3, 0.035, 0.24, 0, 0.215, -0.42, 0, 0, 0, 0.006);
    b.slab('dark', [[-0.16, -0.24], [0.14, -0.24], [0.08, -0.12], [-0.1, -0.12]], 0.2); b.slab('dark', [[0.28, 0.12], [0.44, 0.1], [0.5, 0], [0.5, -0.22], [0.42, -0.28], [0.36, -0.24], [0.28, -0.06]], 0.07, 0, { bevel: 0.02, holes: [[[0.33, 0.05], [0.42, 0.03], [0.44, -0.16], [0.4, -0.2], [0.33, -0.02]]] }); b.slab('rubber', [[0.44, 0.02], [0.515, 0], [0.515, -0.2], [0.445, -0.2]], 0.08);
  },
  // Alambic : cuve ronde cerclée, hublot, trois pattes de fer, levier de pompe.
  W107(b) {
    b.ball('paint', 0.235, 0, 0.03, -0.03, 1, 0.94, 1.25, 30); for (const x of [-0.12, 0.12]) b.ring('steel', 0.2, 0.013, -0.03, { x, y: 0.03, ry: R }); b.ring('accent', 0.238, 0.016, -0.03, { y: 0.03 }); around(12, 0.25, (x, y) => b.ball('brass', 0.011, x, y + 0.03, -0.03, 1, 1, 1, 6));
    b.turn('accent', [[0.07, -0.44], [0.12, -0.36], [0.17, -0.26]]); b.bar('brass', 0.1, 0.04, 0.26, { y: 0.05 }); b.bar('g:a8ff3c:1.1', 0.075, 0.02, 0.275, { y: 0.05 }); around(6, 0.088, (x, y) => b.ball('steel', 0.01, x, y + 0.05, 0.285, 1, 1, 1, 6)); b.rod('steel', 0.055, 0.12, 0, 0.26, 0.04); b.rod('accent', 0.075, 0.025, 0, 0.32, 0.04);
    for (const a of [R, R + 2.2, R - 2.2]) { const x = cos(a), z = sin(a); b.tube('dark', [[x * 0.14, -0.1, z * 0.16], [x * 0.25, -0.13, z * 0.26], [x * 0.22, -0.24, z * 0.22]], 0.022, 10); } b.rod('dark', 0.12, 0.04, 0, -0.22, 0);
    b.tube('steel', [[0.06, 0.18, 0.2], [0.08, 0.26, 0.32], [0.08, 0.2, 0.48]], 0.014, 12); b.rod('c:8a2f22:0.5', 0.022, 0.18, 0.08, 0.19, 0.49, 0, 0, R); b.tube('steel', [[-0.1, 0.02, 0.24], [-0.16, 0, 0.42], [-0.16, -0.14, 0.46]], 0.014, 12); b.rod('rubber', 0.022, 0.14, -0.16, -0.14, 0.46);
  },
  // Civière volante : coque lisse en capsule, poignée de mallette, pied à roulettes.
  W109(b) {
    b.turn('paint', [...arc(0.15, 0, R, 8).map(([z, r]) => [Math.max(0.001, r), 0.22 + z]).reverse(), ...arc(0.15, R, PI * 0.93, 7).map(([z, r]) => [r, -0.44 + z])].sort((p, q) => p[1] - q[1]), { seg: 30 }); for (const z of [-0.4, 0.17]) b.bar('accent', 0.156, 0.07, z, { seg: 30 }); for (const s of PAIR) b.box('steel', 0.01, 0.022, 0.46, s * 0.15, 0.04, -0.12, 0, 0, 0, 0.004);
    for (const s of PAIR) for (const v of [[0.05, 0.15], [0.15, 0.05]]) b.box('accent', 0.02, v[0], v[1], s * 0.147, 0.045, -0.12, 0, 0, 0, 0.004); b.tube('rubber', [[0, 0.17, -0.34], [0, 0.26, -0.3], [0, 0.26, -0.12], [0, 0.18, -0.08]], 0.018, 14);
    b.rod('steel', 0.035, 0.12, 0, -0.14, -0.05); for (let i = 0; i < 4; i++) { const a = i * R + R / 2, x = cos(a) * 0.19, z = sin(a) * 0.19 - 0.05; b.tube('steel', [[0, -0.15, -0.05], [x * 0.7, -0.16, -0.05 + (z + 0.05) * 0.7], [x, -0.19, z]], 0.014, 8); b.rod('rubber', 0.036, 0.022, x, -0.215, z, 0, 0, R); }
    for (const s of PAIR) { b.tube('steel', [[s * 0.1, 0.02, 0.28], [s * 0.17, 0.02, 0.4], [s * 0.17, -0.02, 0.5]], 0.014, 10); b.bar('accent', 0.022, 0.13, 0.5, { x: s * 0.17, y: -0.02 }); }
  },
  // Piano à queue : caisse courbe vue de dessus, couvercle levé, pieds tournés et pédales.
  W111(b) {
    const top = [[-0.24, -0.26], [0.22, -0.26], [0.22, 0.02], [0.2, 0.2], [0.1, 0.36], [-0.04, 0.45], [-0.17, 0.43], [-0.24, 0.32]]; b.plate('paint', top, 0.2, 0, { y: 0.03, rx: -R, bevel: 0.02 }); b.plate(GOLD, top.map(([x, y]) => [x * 0.985, y * 0.985]), 0.022, 0, { y: 0.138, rx: -R, bevel: 0.004 }); b.plate(GOLD, top.map(([x, y]) => [x * 1.02, y * 1.02]), 0.02, 0, { y: -0.055, rx: -R, bevel: 0.004 });
    for (let i = 0; i < 9; i++) b.box('steel', 0.004, 0.004, 0.3 - i * 0.012, -0.15 + i * 0.03, 0.153, -0.24, 0, 0, 0, 0); b.plate('paint', [[0, -0.04], [0.42, -0.04], [0.42, 0.06], [0.37, 0.24], [0.24, 0.36], [0.08, 0.4], [0, 0.34]], 0.018, -0.06, { x: -0.22, y: 0.15, rx: -R, ry: 0, rz: 0, bevel: 0.005 }); b.sets.get('paint').at(-1).translate(0.22, -0.15, 0.06).rotateZ(0.72).translate(-0.24, 0.16, -0.06); b.rod(GOLD, 0.006, 0.26, 0.06, 0.26, -0.2, 0, 0, 0.35);
    for (const [x, z] of [[-0.17, 0.16], [0.17, 0.16], [-0.06, -0.3]]) { b.rod('paint', 0.032, 0.1, x, -0.11, z, 0, 0, 0, 0.022); b.ball(GOLD, 0.03, x, -0.175, z, 1, 0.7, 1, 12); b.rod('dark', 0.02, 0.05, x, -0.21, z); } b.box('dark', 0.2, 0.06, 0.2, 0, -0.17, -0.02, 0, 0, 0, 0.012); for (let i = -1; i < 2; i++) b.box(GOLD, 0.022, 0.012, 0.09, i * 0.04, -0.19, 0.12, 0.2, 0, 0, 0.004); b.tube(GOLD, [[-0.24, 0.0, 0.26], [-0.18, 0, 0.42], [0.18, 0, 0.42], [0.24, 0, 0.26]], 0.018, 22);
  },
  // Locomotive : chaudière cerclée, cabine à toit, cheminée, chasse-pierres, quatre roues et leur bielle.
  W113(b) {
    b.bar('paint', 0.155, 0.46, -0.24, { y: 0.06, seg: 28 }); b.bar('dark', 0.162, 0.04, -0.47, { y: 0.06, seg: 28 }); b.ring('accent', 0.1, 0.014, -0.492, { y: 0.06 }); for (const z of [-0.36, -0.22, -0.08]) b.ring('brass', 0.157, 0.009, z, { y: 0.06 }); b.ball('brass', 0.055, 0, 0.21, -0.36, 1, 1.1, 1);
    for (const s of PAIR) b.slab('paint', [[-0.02, -0.12], [0.34, -0.12], [0.34, 0.36], [-0.02, 0.36]], 0.024, s * 0.165, { bevel: 0.006, holes: [[[0.05, 0.14], [0.27, 0.14], [0.27, 0.3], [0.05, 0.3]]] }); b.box('paint', 0.33, 0.26, 0.024, 0, 0.01, -0.01, 0, 0, 0, 0.006); b.plate('accent', [[-0.22, 0], [0.22, 0], [0.15, 0.06], [-0.15, 0.06]], 0.46, 0.16, { y: 0.36, bevel: 0.01 }); b.box('dark', 0.34, 0.08, 0.74, 0, -0.13, -0.08, 0, 0, 0, 0.012); b.bar('g:ff8a3a:1.2', 0.05, 0.01, 0.005, { y: 0.02 }); b.ring('dark', 0.055, 0.012, 0.008, { y: 0.02, seg: 16 });
    b.box('dark', 0.16, 0.08, 0.2, 0, -0.2, 0, 0, 0, 0, 0.01); for (const s of PAIR) { b.box('steel', 0.014, 0.022, 0.34, s * 0.245, -0.12, 0.02, 0, 0, 0, 0.004); b.tube('brass', [[s * 0.12, 0.17, -0.44], [s * 0.15, 0.17, -0.2], [s * 0.15, 0.17, -0.03]], 0.008, 8); wheel(b, s * 0.21, -0.1, 0.2, 0.1, 'dark', 'accent', 6); b.rod('rubber', 0.02, 0.17, s * 0.14, 0.0, 0.42, R, 0, 0); b.box('steel', 0.03, 0.03, 0.06, s * 0.14, 0, 0.33); }
  },
  // Drakkar : coque à clins relevée aux deux bouts, écus ronds, étrave en spirale.
  W114(b) {
    const keel = z => -0.1 + 0.95 * Math.max(0, Math.abs(z + 0.08) - 0.2) ** 1.7, wide = z => 0.16 * Math.sqrt(Math.max(0, 1 - ((z + 0.08) / 0.6) ** 2)) + 0.012;
    for (let j = 0; j < 5; j++) for (const s of PAIR) { const pts = Array.from({ length: 13 }, (_, i) => { const z = -0.64 + i * 0.093, w = wide(z) * (0.45 + 0.14 * j), y = keel(z) + j * 0.052; return [s * w, y, z]; }); b.tube(j === 4 ? 'accent' : j % 2 ? 'paint' : 'wood', pts, j === 4 ? 0.022 : 0.032, 26); }
    b.slab('wood', Array.from({ length: 13 }, (_, i) => -0.64 + i * 0.093).map(z => [z, keel(z) - 0.03]).concat(Array.from({ length: 13 }, (_, i) => 0.476 - i * 0.093).map(z => [z, keel(z) + 0.14])), 0.1, 0, { bevel: 0.02 });
    b.tube('accent', Array.from({ length: 22 }, (_, i) => { const a = i / 21 * 7, r = 0.09 - i * 0.0036; return [0, 0.31 + sin(a - 1.9) * r, 0.52 + cos(a - 1.9) * r]; }), 0.018, 44); for (const s of PAIR) for (let i = 0; i < 3; i++) { const z = -0.3 + i * 0.19, x = s * (wide(z) + 0.03); b.rod(i % 2 ? 'paint' : 'accent', 0.085, 0.02, x, 0.06, z, 0, 0, R, 0.085, 22); b.ring('steel', 0.085, 0.01, z, { x, y: 0.06, ry: R }); b.ball('steel', 0.028, x + s * 0.01, 0.06, z, 0.7, 1, 1, 10); }
    b.slab('dark', [[-0.16, -0.22], [0.12, -0.22], [0.05, -0.08], [-0.09, -0.08]], 0.16); b.ring('steel', 0.12, 0.018, -0.02, { y: -0.12, ry: R, arc: PI, rz: PI }); for (const s of PAIR) { b.tube('wood', [[s * 0.07, 0.08, 0.3], [s * 0.2, 0.08, 0.42], [s * 0.22, -0.02, 0.52]], 0.018, 12); b.bar('rubber', 0.024, 0.12, 0.53, { x: s * 0.22, y: -0.04 }); }
  },
  // Soufflet de forge : cuir plissé entre deux cercles de laiton, joug de bois, sangle.
  W115(b) {
    const fold = [[0.05, 0.36], [0.13, 0.35]]; for (let i = 0; i < 9; i++) fold.push([i % 2 ? 0.13 : 0.2, 0.3 - i * 0.075]); fold.push([0.1, -0.4], [0.07, -0.46]); b.turn('c:7c4a28:0.75', fold.reverse(), { seg: 26 }); for (let i = 0; i < 5; i++) b.ring('brass', 0.2, 0.0085, 0.3 - i * 0.15, { seg: 26 });
    b.bar('paint', 0.18, 0.045, 0.36, { seg: 26 }); b.plate('accent', Array.from({ length: 16 }, (_, i) => { const a = i / 16 * PI * 2, r = i % 2 ? 0.07 : 0.15; return [cos(a) * r, sin(a) * r]; }), 0.012, 0.388, { y: 0.04, bevel: 0.003 }); b.bar('brass', 0.04, 0.03, 0.39);
    for (const s of PAIR) { b.slab('wood', [[-0.1, -0.24], [0.1, -0.24], [0.05, 0.08], [-0.05, 0.08]], 0.05, s * 0.25, { bevel: 0.014 }); b.rod('brass', 0.045, 0.03, s * 0.285, 0.03, 0, 0, 0, R); b.bar('wood', 0.022, 0.62, 0.22, { x: s * 0.215, y: 0.04 }); b.bar('accent', 0.027, 0.16, 0.5, { x: s * 0.215, y: 0.04 }); } b.box('wood', 0.56, 0.06, 0.22, 0, -0.22, 0, 0, 0, 0, 0.014);
  },
  // Établi de laboratoire : grande potence en C, plateau, boîte à lames, pied lourd.
  W116(b) {
    b.slab('paint', [[-0.4, 0.1], [-0.42, 0.2], [-0.2, 0.25], [0.16, 0.22], [0.32, 0.08], [0.34, -0.12], [0.2, -0.2], [-0.3, -0.2], [-0.3, -0.13], [0.12, -0.12], [0.2, -0.05], [0.18, 0.05], [0.06, 0.12], [-0.2, 0.12]], 0.13, 0, { bevel: 0.03 }); b.slab('accent', [[-0.36, 0.14], [-0.2, 0.2], [0.14, 0.18], [0.27, 0.06], [0.28, -0.08], [0.24, -0.08], [0.23, 0.04], [0.12, 0.14], [-0.2, 0.16]], 0.142, 0, { bevel: 0.004 });
    b.box('steel', 0.22, 0.018, 0.24, 0, -0.03, -0.16, 0, 0, 0, 0.006); b.rod('chrome', 0.03, 0.1, 0, -0.08, -0.16); for (const s of PAIR) { b.rod('dark', 0.052, 0.036, s * 0.09, 0.0, 0.25, 0, 0, R, 0.052, 20); b.rod('steel', 0.03, 0.05, s * 0.1, 0.0, 0.25, 0, 0, R, 0.03, 14); } b.box('dark', 0.24, 0.05, 0.42, 0, -0.215, -0.02, 0, 0, 0, 0.016); for (let i = 0; i < 6; i++) b.box(i % 2 ? 'glass' : 'g:9fe8ff:0.7', 0.012, 0.05, 0.08, -0.05 + i * 0.02, 0.005, -0.14, 0, 0, 0, 0);
    b.bar('steel', 0.065, 0.12, -0.42, { y: 0.06 }); b.slab('rubber', [[0.3, 0.0], [0.38, -0.02], [0.44, -0.26], [0.35, -0.28]], 0.055); b.ring('steel', 0.055, 0.008, 0.29, { y: -0.13, ry: R, seg: 16 });
  },
  // Rack de scène : châssis à tiroirs, coins de malle, pont de tubes en treillis.
  W119(b) {
    for (const s of PAIR) for (const y of [-0.08, 0.2]) { b.box('steel', 0.028, 0.028, 0.72, s * 0.19, y, -0.08, 0, 0, 0, 0.004); for (const z of [-0.43, 0.27]) b.ball('steel', 0.036, s * 0.19, y, z, 1, 1, 1, 10); } for (const [i, y] of [-0.035, 0.06, 0.155].entries()) { b.box(i % 2 ? 'metal' : 'paint', 0.35, 0.085, 0.62, 0, y, -0.1, 0, 0, 0, 0.008); b.box(i % 2 ? 'accent' : 'black', 0.34, 0.07, 0.012, 0, y, 0.215, 0, 0, 0, 0.002); for (let j = 0; j < 6; j++) b.bar(j % 3 ? 'chrome' : 'g:ff5a3a:2', 0.012, 0.02, 0.226, { x: -0.12 + j * 0.048, y, seg: 10 }); for (const s of PAIR) for (let j = 0; j < 9; j++) b.box('black', 0.006, 0.05, 0.012, s * 0.177, y, -0.34 + j * 0.045, 0.4, 0, 0, 0); }
    for (const s of PAIR) for (let i = 0; i < 4; i++) b.tube('chrome', [[s * 0.19, i % 2 ? 0.2 : -0.08, -0.4 + i * 0.16], [s * 0.21, 0.06, -0.32 + i * 0.16], [s * 0.19, i % 2 ? -0.08 : 0.2, -0.24 + i * 0.16]], 0.009, 6); for (const s of PAIR) for (const z of [-0.12, 0.14]) b.tube('steel', [[s * 0.19, -0.08, z], [s * 0.14, -0.24, z * 0.6]], 0.018, 4); b.rod('dark', 0.15, 0.04, 0, -0.235, 0);
    for (const s of PAIR) { b.tube('steel', [[s * 0.15, 0.06, 0.24], [s * 0.15, 0.06, 0.42], [s * 0.15, -0.06, 0.48]], 0.016, 12); b.rod('rubber', 0.024, 0.15, s * 0.15, -0.1, 0.485, 0.2); }
  },
  // Géode : gros cristal taillé dans deux demi-anneaux d'or, socle d'instrument d'optique.
  W120(b) {
    b.add(new T.IcosahedronGeometry(0.2, 0), 'paint', 0, 0.04, -0.06, 0.3, 0.4, 0, 0.92, 0.88, 1.9); b.add(new T.OctahedronGeometry(0.12, 0), 'ice', 0, 0.04, 0.33, 0, 0, 0.4, 1, 1, 1.4); for (const [a, z] of [[0.35, -0.2], [-0.35, 0.1]]) { b.ring('accent', 0.205, 0.015, z, { rx: a }); around(4, 0.205, (x, y) => b.ball('g:f4fbff:1.6', 0.016, x, y * cos(a) + 0.04, z + y * sin(a), 1, 1, 1, 8), 0.4); }
    b.turn('accent', [[0.05, -0.52], [0.11, -0.46], [0.13, -0.38], [0.08, -0.33]]); b.ring('accent', 0.25, 0.018, -0.04, { y: 0.04, arc: PI, rz: PI }); for (const s of PAIR) { b.rod('accent', 0.034, 0.07, s * 0.225, 0.04, -0.04, 0, 0, R); b.ball('ice', 0.03, s * 0.27, 0.04, -0.04, 1, 1, 1, 8); } b.rod('accent', 0.06, 0.04, 0, -0.22, -0.04); b.rod('dark', 0.13, 0.03, 0, -0.245, -0.04, 0, 0, 0, 0.13, 8);
    for (const s of PAIR) b.tube('paint', [[s * 0.1, 0.0, 0.26], [s * 0.2, 0.04, 0.38], [s * 0.21, -0.06, 0.5], [s * 0.14, -0.13, 0.5]], 0.017, 16);
  }
};
