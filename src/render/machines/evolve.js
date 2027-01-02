// Les 240 évolutions à l'écran. Chaque évolution est une liste de pièces choisies pour ce qu'elle fait : bouche qui perce, trépied qui stabilise, radiateur qui refroidit…
// Les pièces mesurent l'arme (probe) et se posent où il reste de la place : une évolution se reconnaît sans lire son nom.
import * as T from 'three';
import { around, circle } from './blueprint.js';
import { heart, star } from './guns.js';
import { probe } from './probe.js';
const R = Math.PI / 2;

// Couleurs de lueur. Pas de violet : il appartient à Genesis.
const C = { feu: 'ff7a2a', rouge: 'ff2f3a', glace: '8fe6ff', acide: 'a8ff3c', foudre: '7cc4ff', rose: 'ff6fae', or: 'ffd36b', blanc: 'fff3d8', vert: '7dffb0', orange: 'ffae3c' };

// --- Pièces de bouche. m = [x, y, z] de la bouche, r = rayon du canon à cet endroit.
const MUZZLE = {
  piques(b, [x, y, z], r) { b.turn('steel', [[r, z + 0.03], [r + 0.025, z + 0.05], [r + 0.025, z + 0.16], [r, z + 0.18]], { x, y }); around(7, r + 0.018, (p, q) => b.cone('steel', 0.017, 0.15, x + p, y + q, z - 0.01, -R, 0, 0, 5)); },
  marteau(b, [x, y, z], r) { const w = r * 2 + 0.1; b.box('dark', w, w, 0.2, x, y, z + 0.13, 0, 0, 0, 0.02); for (const e of [-1, 1]) { b.box('steel', w * 1.08, w * 1.08, 0.035, x, y, z + 0.13 + e * 0.085, 0, 0, 0, 0.012); for (const q of [-1, 1]) b.rod('brass', 0.013, w * 1.14, x + q * w * 0.36, y, z + 0.13 + e * 0.085, 0, 0, 0, 0.013, 6); } },
  long(b, [x, y, z], r, g) { b.turn('accent', [[r, z + 0.02], [r + 0.022, z + 0.03], [r + 0.022, z + 0.44], [r + 0.005, z + 0.48]], { x, y }); for (let i = 0; i < 4; i++) around(4, r + 0.021, (p, q) => b.ball(g, 0.014, x + p, y + q, z + 0.08 + i * 0.09, 1, 1, 1.9, 8), Math.PI / 4); },
  pavillon(b, [x, y, z], r, g) { b.turn('brass', [[r, z + 0.24], [r + 0.012, z + 0.16], [r + 0.05, z + 0.03], [r + 0.12, z - 0.05], [r + 0.125, z - 0.04], [r + 0.06, z + 0.04]], { x, y }); b.ring(g, r + 0.115, 0.007, z - 0.045, { x, y }); },
  silence(b, [x, y, z], r) { b.turn('dark', [[r * 0.7, z - 0.1], [r + 0.032, z - 0.09], [r + 0.036, z + 0.3], [r, z + 0.34]], { x, y }); for (let i = 0; i < 6; i++) b.ring('black', r + 0.035, 0.006, z - 0.04 + i * 0.06, { x, y }); },
  griffe(b, [x, y, z], r, g) { b.ring('steel', r + 0.02, 0.016, z + 0.1, { x, y }); around(3, 1, (p, q, a) => { const k = (d, h) => [x + p * (r + d), y + q * (r + d), z + h]; b.tube('steel', [k(0.02, 0.1), k(0.1, 0.02), k(0.1, -0.09), k(0.03, -0.17)], 0.014, 14); b.ball(g, 0.014, ...k(0.03, -0.17), 1, 1, 1, 8); }, R); },
  scie(b, [x, y, z], r) { const p = b.part('orbit', { at: [x, y, z + 0.08], rate: 3, boost: 9 }); p.plate('steel', Array.from({ length: 32 }, (_, i) => { const a = i / 32 * 6.2832, q = r + (i % 2 ? 0.05 : 0.095); return [Math.cos(a) * q, Math.sin(a) * q]; }), 0.012, 0, { bevel: 0, holes: [circle(r + 0.006, 20)] }); p.ring('dark', r + 0.02, 0.014, 0.016, { y: 0 }); },
  couronne(b, [x, y, z], r, g) { b.turn('gold', [[r, z + 0.03], [r + 0.03, z + 0.03], [r + 0.03, z + 0.14], [r, z + 0.14]], { x, y }); around(8, r + 0.026, (p, q, a, i) => { b.cone('gold', 0.022, i % 2 ? 0.08 : 0.13, x + p, y + q, z - (i % 2 ? 0.005 : 0.03), -R, 0, 0, 4); if (!(i % 2)) b.ball(g, 0.012, x + p, y + q, z - 0.1, 1, 1, 1, 6); }); },
  lentille(b, [x, y, z], r, g) { b.turn('black', [[r, z + 0.16], [r + 0.04, z + 0.12], [r + 0.045, z - 0.06], [r + 0.03, z - 0.07], [r + 0.026, z - 0.04]], { x, y }); b.ring(g, r + 0.036, 0.007, z - 0.066, { x, y }); b.ball('glass', r + 0.03, x, y, z - 0.035, 1, 1, 0.32, 18); },
  bobine(b, [x, y, z], r, g) { for (let i = 0; i < 5; i++) b.ring('copper', r + 0.022, 0.017, z + 0.08 + i * 0.052, { x, y }); for (const e of [0.045, 0.325]) b.turn('dark', [[r, z + e], [r + 0.05, z + e], [r + 0.05, z + e + 0.02], [r, z + e + 0.02]], { x, y }); around(3, r + 0.05, (p, q) => b.bar(g, 0.006, 0.27, z + 0.19, { x: x + p, y: y + q, seg: 6 })); },
  prisme(b, [x, y, z], r, g) { const h = y + r + 0.075; b.plate('glass', circle(0.075, 3), 0.17, z + 0.12, { x, y: h, rz: R, bevel: 0 }); b.plate(g, circle(0.036, 3), 0.15, z + 0.12, { x, y: h, rz: R, bevel: 0 }); for (const e of [0.03, 0.21]) b.plate('steel', circle(0.086, 3), 0.014, z + e, { x, y: h, rz: R, bevel: 0 }); b.bar(g, 0.011, 0.02, z + 0.02, { x: x + 0.02, y: h }); },
  trident(b, [x, y, z], r, g) { b.ring('dark', r + 0.05, 0.016, z + 0.14, { x, y }); around(3, r + 0.05, (p, q) => { b.bar('dark', 0.03, 0.26, z + 0.08, { x: x + p, y: y + q, r2: 0.034, seg: 12 }); b.bar(g, 0.019, 0.01, z - 0.052, { x: x + p, y: y + q, seg: 10 }); }, R); },
  etau(b, [x, y, z], r, g) { for (const s of [-1, 1]) { b.slab('steel', [[z - 0.22, 0.0], [z - 0.02, 0.04], [z + 0.3, 0.05], [z + 0.3, -0.05], [z - 0.02, -0.04]].map(([a, c]) => [a, c + y]), 0.03, x + s * (r + 0.05)); b.box(g, 0.006, 0.018, 0.3, x + s * (r + 0.03), y, z + 0.04, 0, 0, 0, 0); } },
  pince(b, [x, y, z], r, g) { b.turn('dark', [[r, z + 0.2], [r + 0.04, z + 0.16], [r + 0.02, z + 0.04], [r, z + 0.02]], { x, y }); for (const s of [-1, 1]) { b.tube('copper', [[x, y + s * (r + 0.03), z + 0.12], [x, y + s * (r + 0.09), z], [x, y + s * (r + 0.05), z - 0.12]], 0.012, 12); b.ball('chrome', 0.026, x, y + s * (r + 0.05), z - 0.13); b.ball(g, 0.012, x, y + s * (r + 0.012), z - 0.13); } },
  ogive(b, [x, y, z], r, g) { for (let i = 0; i < 4; i++) b.turn(i % 2 ? 'steel' : 'dark', [[r, z + 0.02 + i * 0.075], [r + 0.045 - i * 0.004, z + 0.05 + i * 0.075], [r, z + 0.085 + i * 0.075]], { x, y }); b.ring(g, r + 0.02, 0.006, z + 0.015, { x, y }); }
};
// --- Pièces de canon. z = milieu libre du canon, l = longueur, r = rayon dégagé, y = axe.
const BARREL = {
  chemise(b, x, y, z, l, r) { b.turn('accent', [[r, z - l / 2], [r + 0.012, z - l / 2 + 0.01], [r + 0.012, z + l / 2 - 0.01], [r, z + l / 2]], { x, y }); for (let i = 0; i < 5; i++) around(6, r + 0.012, (p, q) => b.ball('black', 0.017, x + p, y + q, z + (i - 2) * l * 0.18, 1, 1, 1.5, 8), i % 2 * 0.52); },
  ailettes(b, x, y, z, l, r, g) { for (let i = 0; i < 8; i++) b.turn('copper', [[r, 0], [r + 0.045, 0.002], [r + 0.045, 0.012], [r, 0.014]].map(([a, c]) => [a, z - l / 2 + i * l / 8 + c]), { x, y, seg: 20 }); b.bar(g, 0.007, l, z, { x, y: y + r + 0.05, seg: 6 }); },
  lame(b, x, y, z, l, r) { b.slab('steel', [[z - l * 0.95, -r - 0.06], [z - l * 0.4, -r - 0.125], [z + l * 0.45, -r - 0.105], [z + l * 0.45, -r - 0.035], [z - l * 0.5, -r - 0.03]].map(([a, c]) => [a, c + y]), 0.018, x); for (const e of [-0.2, 0.3]) b.box('dark', 0.05, 0.05, 0.05, x, y - r - 0.03, z + l * e, 0, 0, 0, 0.008); },
  bipied(b, x, y, z, l, r) { b.ring('dark', r + 0.012, 0.018, z, { x, y }); b.box('dark', 0.13, 0.05, 0.06, x, y - r - 0.03, z, 0, 0, 0, 0.01); for (const s of [-1, 1]) { b.rod('steel', 0.016, 0.44, x + s * 0.14, y - r - 0.22, z - 0.05, 0.2, 0, s * 0.5, 0.013, 8); b.rod('steel', 0.022, 0.18, x + s * 0.09, y - r - 0.12, z - 0.02, 0.2, 0, s * 0.5, 0.022, 8); b.box('rubber', 0.07, 0.022, 0.11, x + s * 0.245, y - r - 0.415, z - 0.09, 0, 0, 0, 0.008); } },
  masses(b, x, y, z, l, r) { b.bar('steel', 0.013, l, z, { x: x - r - 0.07, y }); b.bar('steel', 0.013, l, z, { x: x + r + 0.07, y }); for (const s of [-1, 1]) { b.bar('brass', 0.042, 0.12, z - l * 0.36, { x: x + s * (r + 0.07), y }); for (const e of [-0.36, 0.42]) b.box('dark', r + 0.09, 0.026, 0.03, x + s * (r + 0.06) / 2, y, z + l * e, 0, 0, 0, 0.004); } },
  ailerons(b, x, y, z, l, r, g) { around(4, 1, (p, q, a) => { b.slab('accent', [[z - l * 0.4, r], [z + l * 0.1, r + 0.15], [z + l * 0.45, r + 0.16], [z + l * 0.4, r]], 0.016, 0, { rz: a - R }); }, Math.PI / 4); const s = b.sets.get('accent').slice(-4); for (const k of s) k.translate(x, y, 0); b.ring(g, r + 0.012, 0.007, z + l * 0.42, { x, y }); },
  conduite(b, x, y, z, l, r, g) { b.tube('copper', [[x + r + 0.03, y - 0.02, z + l * 0.5], [x + r + 0.05, y - 0.05, z + l * 0.2], [x + r + 0.05, y - 0.05, z - l * 0.45], [x + r * 0.7, y - r * 0.7, z - l * 0.62]], 0.012, 16); b.bar('brass', 0.024, 0.06, z, { x: x + r + 0.05, y: y - 0.05 }); b.cone(g, 0.016, 0.07, x + r * 0.7, y - r * 0.7, z - l * 0.68, -R, 0, 0, 8); },
  viseur(b, x, y, z, l, r, g) { b.box('black', 0.055, 0.05, 0.22, x - r - 0.045, y, z, 0, 0, 0, 0.01); b.bar(g, 0.016, 0.01, z - 0.114, { x: x - r - 0.045, y }); b.ring('steel', r + 0.01, 0.01, z - 0.05, { x, y }); b.ring('steel', r + 0.01, 0.01, z + 0.05, { x, y }); b.tube('rubber', [[x - r - 0.045, y, z + 0.11], [x - r - 0.05, y + 0.02, z + 0.2], [x - r, y + 0.03, z + 0.3]], 0.008, 10); },
  anneaux(b, x, y, z, l, r, g) { for (let i = 0; i < 3; i++) { const p = b.part('orbit', { at: [x, y, z + (i - 1) * l * 0.32], rate: i % 2 ? -2 : 2, boost: 5 }); p.ring('steel', r + 0.045, 0.01, 0, { y: 0 }); around(3, r + 0.045, (a, c, w) => p.box(g, 0.05, 0.024, 0.03, a, c, 0, 0, 0, w + R, 0.004)); } }
};
// --- Pièces de dos : posées sur [z, y], le dessus le plus bas encore libre.
const TOP = {
  lunette(b, z, y, g) { b.box('dark', 0.04, 0.05, 0.05, 0, y + 0.02, z - 0.06, 0, 0, 0, 0.006); b.box('dark', 0.04, 0.05, 0.05, 0, y + 0.02, z + 0.07, 0, 0, 0, 0.006); b.turn('black', [[0.001, z - 0.18], [0.05, z - 0.18], [0.052, z - 0.09], [0.032, z - 0.05], [0.032, z + 0.1], [0.042, z + 0.14], [0.001, z + 0.14]], { y: y + 0.075 }); b.bar(g, 0.041, 0.006, z - 0.183, { y: y + 0.075 }); b.bar(g, 0.03, 0.006, z + 0.143, { y: y + 0.075 }); b.rod('steel', 0.017, 0.05, 0, y + 0.125, z); },
  viseur(b, z, y, g) { b.box('black', 0.1, 0.03, 0.12, 0, y + 0.01, z, 0, 0, 0, 0.008); b.plate('black', [[-0.055, 0], [0.055, 0], [0.055, 0.09], [0.036, 0.11], [-0.036, 0.11], [-0.055, 0.09]], 0.018, z - 0.03, { y: y + 0.02, holes: [[[-0.042, 0.01], [0.042, 0.01], [0.042, 0.082], [0.03, 0.096], [-0.03, 0.096], [-0.042, 0.082]]] }); b.ring(g, 0.02, 0.0028, z - 0.03, { y: y + 0.076, seg: 16 }); b.ball(g, 0.004, 0, y + 0.076, z - 0.03, 1, 1, 1, 6); },
  radar(b, z, y, g) { b.rod('dark', 0.035, 0.05, 0, y + 0.02, z); const p = b.part('orbit', { at: [0, y + 0.05, z], axis: 'y', rate: 1.6, boost: 1 }); p.rod('steel', 0.012, 0.09, 0, 0.045, 0); p.add(dish(), 'white', 0, 0.12, 0, -0.35); p.rod('steel', 0.005, 0.09, 0, 0.14, -0.05, R - 0.35); p.ball(g, 0.013, 0, 0.158, -0.095, 1, 1, 1, 8); },
  mat(b, z, y, g) { b.rod('dark', 0.02, 0.05, 0, y + 0.02, z); b.rod('steel', 0.007, 0.36, 0, y + 0.2, z); for (let i = 0; i < 3; i++) b.rod('steel', 0.005, 0.13 - i * 0.03, 0, y + 0.18 + i * 0.07, z, 0, 0, R); b.ball(g, 0.016, 0, y + 0.39, z, 1, 1, 1, 8); },
  phare(b, z, y, g) { b.rod('dark', 0.045, 0.04, 0, y + 0.015, z); b.rod('glass', 0.038, 0.08, 0, y + 0.07, z); const p = b.part('orbit', { at: [0, y + 0.07, z], axis: 'y', rate: 5, boost: 1 }); p.box(g, 0.05, 0.05, 0.02, 0, 0, 0, 0, 0, 0, 0.004); b.rod('steel', 0.042, 0.016, 0, y + 0.118, z); },
  crete(b, z, y, g) { for (let i = 0; i < 5; i++) b.slab('steel', [[-0.035, -0.01], [0.035, -0.01], [0.06, 0.05 + 0.11 * Math.sin((i + 1) / 6 * Math.PI)]], 0.02, 0, { y, z: z - 0.14 + i * 0.07 }); b.box(g, 0.05, 0.008, 0.32, 0, y + 0.002, z, 0, 0, 0, 0); },
  compteur(b, z, y, g) { b.box('dark', 0.19, 0.09, 0.05, 0, y + 0.04, z, -0.25, 0, 0, 0.01); for (let i = 0; i < 3; i++) { b.box('black', 0.045, 0.06, 0.006, -0.057 + i * 0.057, y + 0.043, z + 0.027, -0.25, 0, 0, 0); b.box(g, 0.022, 0.007, 0.004, -0.057 + i * 0.057, y + 0.043, z + 0.032, -0.25, 0, 0, 0); b.box(g, 0.006, 0.036, 0.004, -0.045 + i * 0.057, y + 0.043, z + 0.032, -0.25, 0, 0, 0); } },
  cheminees(b, z, y, g) { for (const s of [-1, 1]) { b.rod('chrome', 0.024, 0.17, s * 0.045, y + 0.07, z, 0.35, 0, s * -0.12); b.rod(g, 0.017, 0.006, s * 0.056, y + 0.155, z + 0.032, 0.35, 0, s * -0.12); b.ring('steel', 0.026, 0.006, z + 0.01, { x: s * 0.048, y: y + 0.09, rx: R + 0.35, seg: 12 }); } b.box('dark', 0.16, 0.035, 0.08, 0, y + 0.004, z, 0, 0, 0, 0.008); },
  dome(b, z, y, g) { b.rod('dark', 0.075, 0.03, 0, y + 0.01, z, 0, 0, 0, 0.068, 20); b.ball('glass', 0.066, 0, y + 0.03, z, 1, 1, 1); b.part('breath', { at: [0, y + 0.045, z], amount: 0.22, rate: 0.7 }).ball(g, 0.026, 0, 0, 0); for (const a of [0, R]) b.ring('steel', 0.068, 0.005, z, { y: y + 0.028, ry: a, arc: Math.PI, seg: 16 }); },
  livret(b, z, y, g) { b.box('dark', 0.03, 0.05, 0.03, 0, y + 0.02, z); b.box('white', 0.17, 0.12, 0.012, 0, y + 0.1, z, -0.4, 0, 0, 0.004); for (let i = 0; i < 4; i++) b.box('black', 0.13 - (i % 2) * 0.03, 0.007, 0.002, -(i % 2) * 0.015, y + 0.128 - i * 0.02, z + 0.02 - i * 0.008, -0.4, 0, 0, 0); b.box(g, 0.02, 0.02, 0.004, 0.06, y + 0.07, z + 0.024, -0.4, 0, 0, 0); },
  etoile(b, z, y, g) { b.rod('dark', 0.02, 0.05, 0, y + 0.02, z); b.plate('gold', star(0.075), 0.022, z, { y: y + 0.11 }); b.ball(g, 0.018, 0, y + 0.11, z + 0.014, 1, 1, 0.5, 10); b.ball(g, 0.018, 0, y + 0.11, z - 0.014, 1, 1, 0.5, 10); },
  coeur(b, z, y, g) { b.rod('dark', 0.018, 0.05, 0, y + 0.02, z); b.part('breath', { at: [0, y + 0.11, z], amount: 0.12, rate: 1.1 }).plate(g, heart(0.06), 0.03, 0, { bevel: 0.01 }); b.plate('steel', heart(0.076), 0.014, z, { y: y + 0.11, holes: [heart(0.064)] }); },
  losange(b, z, y, g) { const p = b.part('orbit', { at: [0, y + 0.12, z], axis: 'y', rate: 1.4, boost: 3 }); p.add(gemShape(0.055), g, 0, 0, 0, 0, 0, 0, 0.8, 1.3, 0.8); b.ring('steel', 0.08, 0.007, z, { y: y + 0.11, ry: R, arc: Math.PI, rz: Math.PI, seg: 18 }); b.rod('dark', 0.02, 0.03, 0, y + 0.015, z); }
};
// --- Pièces de flanc : posées en [x, y, z], s = côté.
const SIDE = {
  reservoir(b, s, x, y, z, g) { const u = x + s * 0.06; b.bar('accent', 0.056, 0.26, z, { x: u, y, seg: 20 }); for (const e of [-1, 1]) { b.ball('accent', 0.056, u, y, z + e * 0.13, 1, 1, 0.6); b.ring('steel', 0.058, 0.007, z + e * 0.08, { x: u, y }); } b.bar(g, 0.0585, 0.05, z, { x: u, y, seg: 20 }); b.tube('copper', [[u, y, z - 0.17], [u, y + 0.03, z - 0.23], [x - s * 0.02, y + 0.03, z - 0.26]], 0.009, 10); },
  cartouches(b, s, x, y, z) { b.box('leather', 0.022, 0.07, 0.3, x + s * 0.01, y, z, 0, 0, 0, 0.006); for (let i = 0; i < 6; i++) { b.rod('brass', 0.017, 0.1, x + s * 0.034, y + 0.012, z - 0.115 + i * 0.046, 0, 0, 0, 0.017, 10); b.cone('copper', 0.016, 0.035, x + s * 0.034, y + 0.079, z - 0.115 + i * 0.046, 0, 0, 0, 10); } },
  pile(b, s, x, y, z, g) { b.box('dark', 0.075, 0.13, 0.2, x + s * 0.036, y, z, 0, 0, 0, 0.012); for (let i = 0; i < 4; i++) b.part('bars', { at: [x + s * 0.076, y - 0.045, z - 0.066 + i * 0.044], index: i }).box(g, 0.005, 0.09, 0.024, 0, 0.045, 0, 0, 0, 0, 0); for (const e of [-1, 1]) b.rod('copper', 0.012, 0.03, x + s * 0.036, y + 0.075, z + e * 0.06); },
  gyro(b, s, x, y, z, g) { const u = x + s * 0.09; b.rod('dark', 0.018, 0.1, x + s * 0.03, y, z, 0, 0, R); const p = b.part('orbit', { at: [u, y, z], axis: 'x', rate: 4, boost: 3 }); p.ring('steel', 0.076, 0.012, 0, { y: 0, ry: R }); p.bar('steel', 0.006, 0.15, 0, { y: 0 }); p.ball('brass', 0.036, 0, 0, 0); const q = b.part('orbit', { at: [u, y, z], axis: 'y', rate: -2.6, boost: 3 }); q.ring('dark', 0.093, 0.008, 0, { y: 0 }); q.ball(g, 0.015, 0.093, 0, 0, 1, 1, 1, 8); q.ball(g, 0.015, -0.093, 0, 0, 1, 1, 1, 8); },
  fioles(b, s, x, y, z, g) { b.box('steel', 0.03, 0.03, 0.26, x + s * 0.02, y - 0.05, z, 0, 0, 0, 0.005); for (let i = 0; i < 4; i++) { const w = z - 0.09 + i * 0.06; b.rod('glass', 0.023, 0.13, x + s * 0.03, y + 0.02, w, 0, 0, 0, 0.023, 12); b.rod(g, 0.017, 0.05 + (i * 7 % 4) * 0.018, x + s * 0.03, y - 0.015, w, 0, 0, 0, 0.017, 10); b.rod('brass', 0.024, 0.016, x + s * 0.03, y + 0.09, w, 0, 0, 0, 0.024, 10); } },
  tirelire(b, s, x, y, z, g) { b.box('brass', 0.07, 0.11, 0.15, x + s * 0.034, y, z, 0, 0, 0, 0.012); b.box('black', 0.05, 0.004, 0.09, x + s * 0.034, y + 0.056, z, 0, 0, 0, 0); for (let i = 0; i < 5; i++) b.rod('gold', 0.026, 0.009, x + s * 0.034 + (i % 2) * 0.006, y + 0.065 + i * 0.011, z + (i % 3 - 1) * 0.008, 0, 0, 0, 0.026, 14); b.plate(g, star(0.026), 0.006, 0, { x: x + s * 0.072, y, z, ry: R, bevel: 0 }); },
  bande(b, s, x, y, z) { b.box('paint', 0.17, 0.2, 0.24, x + s * 0.12, y - 0.13, z, 0, 0, 0, 0.015); b.box('dark', 0.18, 0.025, 0.25, x + s * 0.12, y - 0.03, z, 0, 0, 0, 0.004); for (let i = 0; i < 10; i++) { const a = i / 9 * Math.PI; b.bar('brass', 0.009, 0.11, z, { x: x + s * (0.065 + Math.cos(a) * 0.065), y: y + Math.sin(a) * 0.07 - 0.01, r2: 0.012, seg: 8 }); } },
  tambour(b, s, x, y, z, g) { const u = x + s * 0.13; b.bar('paint', 0.115, 0.17, z, { x: u, y: y - 0.02, seg: 26 }); for (const e of [-1, 1]) b.ring('dark', 0.112, 0.012, z + e * 0.075, { x: u, y: y - 0.02 }); b.bar(g, 0.022, 0.18, z, { x: u, y: y - 0.02 }); around(6, 0.072, (p, q) => b.bar('brass', 0.022, 0.176, z, { x: u + p, y: y - 0.02 + q, seg: 12 })); b.box('steel', 0.08, 0.04, 0.09, x + s * 0.01, y - 0.01, z, 0, 0, 0, 0.006); },
  plaque(b, s, x, y, z, g) { b.slab('accent', [[-0.24, -0.02], [-0.15, -0.12], [0.17, -0.12], [0.22, 0], [0.12, 0.11], [-0.18, 0.1]], 0.036, x + s * 0.035, { y, z }); b.slab('steel', [[-0.15, -0.02], [-0.1, -0.07], [0.11, -0.07], [0.13, 0], [0.08, 0.06], [-0.12, 0.05]], 0.03, x + s * 0.05, { y, z }); b.bolts('brass', [[-0.19, 0], [0.17, 0], [-0.13, -0.09], [0.14, -0.09], [0.09, 0.085], [-0.15, 0.075]].map(([c, d]) => [x + s * 0.055, y + d, z + c]), 0.011); b.box(g, 0.004, 0.01, 0.16, x + s * 0.067, y - 0.005, z, 0, 0, 0, 0); },
  outils(b, s, x, y, z) { b.box('c:b5332a:0.45:0.3', 0.08, 0.1, 0.24, x + s * 0.04, y - 0.01, z, 0, 0, 0, 0.012); b.box('steel', 0.084, 0.014, 0.244, x + s * 0.04, y + 0.02, z, 0, 0, 0, 0); b.tube('steel', [[x + s * 0.04, y + 0.04, z - 0.06], [x + s * 0.04, y + 0.085, z - 0.05], [x + s * 0.04, y + 0.085, z + 0.05], [x + s * 0.04, y + 0.04, z + 0.06]], 0.008, 10); b.bar('chrome', 0.011, 0.26, z, { x: x + s * 0.09, y: y - 0.02, seg: 8 }); b.ring('chrome', 0.02, 0.009, z - 0.14, { x: x + s * 0.09, y: y - 0.02, ry: R, seg: 12 }); },
  aimant(b, s, x, y, z, g) { const u = x + s * 0.075; b.ring('c:c22a2a:0.4:0.3', 0.065, 0.024, 0, { x: u, y: y + 0.02, z: 0, ry: R, arc: Math.PI, rz: Math.PI }); b.sets.get('c:c22a2a:0.4:0.3').at(-1).translate(0, 0, z); for (const e of [-1, 1]) b.rod('chrome', 0.024, 0.045, u, y + 0.04, z + e * 0.065); b.rod('dark', 0.02, 0.07, x + s * 0.03, y - 0.03, z, 0, 0, R); b.ball(g, 0.018, u, y + 0.055, z, 1, 1, 1, 8); },
  ventilo(b, s, x, y, z, g) { const u = x + s * 0.03; b.rod('dark', 0.1, 0.05, u, y, z, 0, 0, R, 0.1, 26); b.rod('black', 0.086, 0.052, u, y, z, 0, 0, R, 0.086, 24); const p = b.part('orbit', { at: [u + s * 0.03, y, z], axis: 'x', rate: 9, boost: 2 }); around(5, 0.045, (a, c, w) => p.box('steel', 0.006, 0.08, 0.034, 0, a, c, w + 0.35, 0, 0, 0.002)); p.ball(g, 0.018, 0, 0, 0, 1, 1, 1, 10); for (const q of [0.05, 0.088]) b.ring('steel', q, 0.004, 0, { x: u + s * 0.036, y: 0, ry: R, seg: 22 }); for (const w of b.sets.get('steel').slice(-2)) w.translate(0, y, z); },
  hautparleur(b, s, x, y, z, g) { const u = x + s * 0.04; b.box('black', 0.08, 0.16, 0.22, u, y, z, 0, 0, 0, 0.014); for (const [d, q] of [[-0.05, 0.05], [0.06, 0.034]]) { b.rod('dark', q, 0.012, u + s * 0.044, y, z + d, 0, 0, R, q, 20); b.ball('steel', q * 0.5, u + s * 0.046, y, z + d, 0.5, 1, 1, 12); b.rod(g, q * 1.12, 0.004, u + s * 0.041, y, z + d, 0, 0, R, q * 1.12, 20); } },
  bobine(b, s, x, y, z, g) { const u = x + s * 0.06; for (let i = 0; i < 7; i++) b.ring('copper', 0.046, 0.011, z - 0.09 + i * 0.03, { x: u, y }); b.bar('dark', 0.036, 0.26, z, { x: u, y }); for (const e of [-1, 1]) b.ball(g, 0.026, u, y, z + e * 0.145, 1, 1, 0.7, 10); b.box('dark', 0.05, 0.03, 0.05, x + s * 0.015, y, z); },
  radiateur(b, s, x, y, z, g) { b.box('dark', 0.03, 0.17, 0.28, x + s * 0.014, y, z, 0, 0, 0, 0.006); for (let i = 0; i < 9; i++) b.box('copper', 0.06, 0.15, 0.009, x + s * 0.046, y, z - 0.12 + i * 0.03, 0, 0, 0, 0); b.bar(g, 0.01, 0.28, z, { x: x + s * 0.05, y: y + 0.09 }); b.bar('steel', 0.012, 0.28, z, { x: x + s * 0.05, y: y - 0.09 }); },
  crochets(b, s, x, y, z) { for (let i = 0; i < 3; i++) b.tube('steel', [[x, y + 0.02, z - 0.1 + i * 0.1], [x + s * 0.07, y + 0.01, z - 0.1 + i * 0.1], [x + s * 0.1, y - 0.07, z - 0.11 + i * 0.1], [x + s * 0.05, y - 0.11, z - 0.12 + i * 0.1]], 0.012, 12); b.box('dark', 0.02, 0.06, 0.3, x + s * 0.008, y + 0.02, z, 0, 0, 0, 0.004); },
  grenades(b, s, x, y, z, g) { b.box('leather', 0.016, 0.05, 0.3, x + s * 0.008, y + 0.05, z, 0, 0, 0, 0.004); for (let i = 0; i < 3; i++) { const w = z - 0.1 + i * 0.1; b.ball('c:46523a:0.6:0.2', 0.043, x + s * 0.05, y - 0.02, w, 1, 1.25, 1, 12); b.rod('steel', 0.016, 0.03, x + s * 0.05, y + 0.042, w); b.ring('brass', 0.015, 0.0035, w, { x: x + s * 0.075, y: y + 0.05, ry: R, seg: 10 }); b.ball(g, 0.009, x + s * 0.092, y - 0.02, w, 1, 1, 1, 6); } },
  bouclier(b, s, x, y, z, g) { const f = [[-0.05, -0.16], [0.1, -0.12], [0.2, -0.02], [0.2, 0.14], [0.06, 0.22], [-0.05, 0.22]].map(([a, c]) => [a * s, c]); b.plate('accent', f, 0.03, z - 0.05, { x: x + s * 0.06, y, rx: -0.12, ry: s * -0.2 }); b.plate(g, [[0.03, -0.02], [0.15, 0], [0.15, 0.03], [0.03, 0.02]].map(([a, c]) => [a * s, c]), 0.034, z - 0.05, { x: x + s * 0.06, y: y + 0.08, rx: -0.12, ry: s * -0.2, bevel: 0 }); b.rod('steel', 0.014, 0.12, x + s * 0.03, y, z, 0, 0, R); },
  prises(b, s, x, y, z, g) { for (let i = 0; i < 3; i++) { const w = z - 0.09 + i * 0.09; b.rod('dark', 0.028, 0.035, x + s * 0.015, y, w, 0, 0, R, 0.028, 14); b.rod(g, 0.017, 0.006, x + s * 0.034, y, w, 0, 0, R, 0.017, 10); b.tube('rubber', [[x + s * 0.03, y, w], [x + s * 0.09, y - 0.03, w + 0.03], [x + s * 0.07, y - 0.12, w + 0.06], [x - s * 0.02, y - 0.14, w + 0.08]], 0.012, 12); } }
};
const dish = () => new T.SphereGeometry(0.11, 20, 8, 0, 6.2832, 0, 0.95).rotateX(R).translate(0, 0, -0.085), gemShape = r => new T.OctahedronGeometry(r, 0);

// Fiche : pièces séparées par des espaces, puis la lueur. b: bouche, c: canon, d: dos, f: flanc ; F: les deux flancs.
const L = {
  W001: ['f:bande f:cartouches d:compteur or', 'c:bipied f:gyro blanc', 'f:outils c:viseur f:cartouches vert'],
  W002: ['b:marteau f:crochets blanc', 'b:pavillon F:plaque orange', 'F:bouclier d:crete or'],
  W003: ['b:scie d:coeur rose', 'c:viseur d:phare rouge', 'f:hautparleur d:compteur rose'],
  W004: ['b:ogive f:cartouches rouge', 'c:bipied c:masses or', 'f:aimant f:tirelire or'],
  W005: ['b:long d:losange glace', 'b:silence f:plaque glace', 'c:ailettes f:ventilo glace'],
  W006: ['F:fioles b:griffe acide', 'b:prisme d:radar acide', 'f:ventilo f:pile acide'],
  W007: ['b:piques d:coeur rouge', 'c:anneaux d:phare rouge', 'f:tirelire d:compteur rouge'],
  W008: ['b:couronne d:etoile or', 'F:gyro d:viseur blanc', 'F:radiateur d:cheminees orange'],
  W009: ['b:scie F:cartouches or', 'F:gyro d:viseur blanc', 'f:ventilo d:cheminees glace'],
  W010: ['b:griffe d:crete rouge', 'c:ailerons d:radar rouge', 'f:tambour f:outils orange'],
  W011: ['b:pavillon f:grenades rose', 'b:couronne d:coeur rose', 'f:reservoir d:losange or'],
  W012: ['b:piques d:compteur feu', 'b:pavillon f:ventilo blanc', 'd:cheminees F:radiateur feu'],
  W013: ['b:pince F:bobine foudre', 'b:bobine d:phare foudre', 'F:pile d:mat foudre'],
  W014: ['b:couronne F:bande rouge', 'F:bouclier d:radar blanc', 'F:radiateur d:dome glace'],
  W015: ['b:marteau f:grenades orange', 'b:pavillon f:hautparleur blanc', 'f:aimant f:cartouches or'],
  W016: ['c:lame f:crochets rouge', 'c:masses d:crete orange', 'd:lunette f:cartouches vert'],
  W017: ['F:reservoir b:bobine glace', 'b:trident d:losange glace', 'F:bouclier d:dome glace'],
  W018: ['b:couronne d:losange orange', 'F:fioles b:pavillon rouge', 'f:pile f:bobine vert'],
  W019: ['b:etau d:compteur rouge', 'c:anneaux F:gyro blanc', 'F:bouclier d:radar foudre'],
  W020: ['b:marteau d:etoile rouge', 'b:bobine d:dome blanc', 'c:bipied F:plaque or'],
  W021: ['b:long d:coeur rouge', 'b:griffe f:bobine blanc', 'f:tirelire d:mat or'],
  W022: ['f:cartouches d:etoile blanc', 'd:radar c:viseur glace', 'b:silence f:outils vert'],
  W023: ['b:ogive c:chemise rouge', 'c:lame f:crochets orange', 'd:livret c:viseur vert'],
  W024: ['b:piques d:compteur rouge', 'f:grenades b:pavillon blanc', 'b:silence F:plaque glace'],
  W025: ['b:couronne f:fioles blanc', 'f:reservoir b:trident blanc', 'F:fioles d:livret vert'],
  W026: ['b:ogive d:losange or', 'c:anneaux d:dome glace', 'f:tambour d:etoile vert'],
  W027: ['b:trident f:bande orange', 'b:marteau f:plaque or', 'F:cartouches f:outils vert'],
  W028: ['c:lame f:grenades orange', 'b:marteau f:hautparleur foudre', 'f:aimant d:livret or'],
  W029: ['b:piques f:grenades rouge', 'b:pavillon d:cheminees feu', 'F:cartouches d:etoile or'],
  W030: ['b:marteau d:losange glace', 'c:conduite f:fioles glace', 'F:radiateur f:ventilo glace'],
  W031: ['b:griffe d:dome rose', 'b:bobine F:prises vert', 'f:tambour d:compteur vert'],
  W032: ['b:couronne d:cheminees feu', 'c:conduite F:bouclier feu', 'd:crete f:reservoir vert'],
  W033: ['b:trident f:bande orange', 'F:fioles b:griffe acide', 'f:aimant d:compteur vert'],
  W034: ['b:couronne d:etoile rose', 'd:radar c:viseur rose', 'F:tirelire d:losange or'],
  W035: ['F:grenades d:crete rouge', 'f:crochets d:phare orange', 'd:radar f:pile vert'],
  W036: ['F:reservoir d:cheminees feu', 'F:aimant d:dome foudre', 'd:livret d:lunette vert'],
  W037: ['F:bobine d:mat foudre', 'd:phare f:hautparleur blanc', 'F:pile d:dome vert'],
  W038: ['F:grenades d:losange glace', 'F:reservoir d:radar glace', 'F:radiateur d:dome glace'],
  W039: ['F:tambour d:viseur rose', 'F:bobine d:mat vert', 'd:radar f:tirelire or'],
  W040: ['F:grenades d:compteur rouge', 'F:fioles d:phare acide', 'f:tirelire d:livret or'],
  W041: ['F:reservoir c:conduite feu', 'b:pavillon F:plaque orange', 'c:conduite f:ventilo glace'],
  W042: ['b:trident d:crete feu', 'b:marteau f:hautparleur orange', 'f:aimant f:tirelire or'],
  W043: ['c:ailettes d:compteur blanc', 'c:anneaux d:losange orange', 'F:radiateur d:coeur glace'],
  W044: ['b:couronne F:grenades feu', 'c:ailerons f:ventilo orange', 'd:dome d:cheminees feu'],
  W045: ['b:lentille d:etoile or', 'b:prisme d:phare blanc', 'F:pile d:mat or'],
  W046: ['b:trident F:reservoir feu', 'c:chemise d:crete orange', 'b:etau f:plaque blanc'],
  W047: ['b:lentille d:viseur rouge', 'b:prisme f:prises rose', 'F:radiateur f:ventilo glace'],
  W048: ['F:hautparleur d:compteur rose', 'd:phare b:lentille acide', 'd:mat f:pile foudre'],
  W049: ['b:pince F:bobine or', 'b:griffe c:anneaux foudre', 'F:pile f:prises vert'],
  W050: ['c:lame d:crete rose', 'c:anneaux d:losange orange', 'f:fioles f:radiateur glace'],
  W051: ['b:bobine F:reservoir glace', 'b:prisme F:prises glace', 'F:ventilo d:dome glace'],
  W052: ['b:piques F:pile orange', 'd:mat f:hautparleur rouge', 'F:prises d:dome vert'],
  W053: ['F:bobine d:compteur orange', 'c:anneaux b:lentille rose', 'f:pile d:viseur vert'],
  W054: ['b:lentille F:pile or', 'd:radar F:gyro blanc', 'F:radiateur d:dome glace'],
  W055: ['b:piques F:hautparleur rouge', 'b:silence f:plaque blanc', 'd:radar f:hautparleur vert'],
  W056: ['F:fioles d:crete rouge', 'd:coeur f:prises rose', 'F:fioles d:livret acide'],
  W057: ['b:couronne d:compteur orange', 'F:aimant c:anneaux foudre', 'b:etau F:bouclier vert'],
  W058: ['F:fioles b:trident rouge', 'd:mat F:hautparleur blanc', 'd:livret d:lunette vert'],
  W059: ['b:ogive F:bobine rouge', 'b:bobine F:reservoir glace', 'd:lunette f:gyro or'],
  W060: ['b:piques F:grenades rouge', 'F:gyro d:radar foudre', 'F:reservoir d:coeur blanc'],
  // Alternatives W101 à W120.
  W101: ['b:couronne d:etoile or', 'd:phare c:anneaux rose', 'F:bande c:chemise blanc'],
  W102: ['b:trident c:lame blanc', 'F:crochets c:masses glace', 'F:cartouches d:crete or'],
  W103: ['b:piques F:grenades rouge', 'd:radar F:prises foudre', 'd:mat F:radiateur glace'],
  W104: ['d:etoile F:cartouches or', 'F:gyro d:livret blanc', 'c:ailettes F:tirelire vert'],
  W105: ['c:ailettes d:compteur feu', 'F:crochets c:masses blanc', 'b:marteau F:outils orange'],
  W106: ['b:long d:compteur rouge', 'b:silence F:gyro blanc', 'c:bipied F:cartouches or'],
  W107: ['F:reservoir d:cheminees acide', 'c:ailettes F:bande orange', 'F:outils c:conduite vert'],
  W108: ['F:reservoir d:cheminees feu', 'F:ventilo c:conduite blanc', 'F:radiateur d:phare glace'],
  W109: ['F:pile d:compteur foudre', 'c:anneaux F:crochets rose', 'd:coeur F:fioles vert'],
  W110: ['b:marteau d:compteur or', 'b:piques F:plaque blanc', 'd:coeur F:pile foudre'],
  W111: ['b:pavillon d:livret or', 'F:hautparleur c:anneaux rose', 'd:etoile F:ventilo glace'],
  W112: ['d:coeur c:chemise rose', 'F:crochets b:piques vert', 'F:fioles c:conduite or'],
  W113: ['F:grenades d:compteur orange', 'c:masses F:plaque rouge', 'F:cartouches d:phare foudre'],
  W114: ['c:ailerons b:piques blanc', 'F:reservoir d:losange glace', 'F:aimant c:lame or'],
  W115: ['b:piques d:crete glace', 'F:ventilo c:ailettes orange', 'F:bouclier d:phare or'],
  W116: ['d:lunette c:anneaux blanc', 'F:reservoir b:long vert', 'F:tirelire d:livret or'],
  W117: ['d:radar F:cartouches rouge', 'd:mat F:grenades orange', 'F:tirelire d:phare or'],
  W118: ['b:scie c:lame blanc', 'c:viseur F:gyro glace', 'F:aimant d:losange or'],
  W119: ['c:masses F:hautparleur rouge', 'F:gyro d:compteur orange', 'F:bouclier d:mat foudre'],
  W120: ['b:prisme d:losange blanc', 'b:lentille c:anneaux glace', 'F:radiateur d:dome or']
};
export const EVOLUTION_LOOKS = Object.fromEntries(Object.entries(L).flatMap(([w, list]) => list.map((t, i) => { const p = t.split(' '); return [`${w}-E0${i + 1}`, { glow: C[p.at(-1)], parts: p.slice(0, -1).map(q => q.split(':')) }]; })));

// Pose les pièces d'une évolution sur une arme déjà construite.
export function evolve(b, key) {
  const look = EVOLUTION_LOOKS[key]; if (!look) return b; const g = 'g:' + look.glow + ':2.4', set = { b: MUZZLE, c: BARREL, d: TOP, f: SIDE, F: SIDE };
  return mount(b, look.parts.map(([kind, name]) => [kind, (...a) => set[kind][name](b, ...a, g)]));
}
// Cherche la place de chaque pièce [sorte, pose] : b bouche (m, r), c canon (x, y, z, l, r), d dos (z, y), f un flanc et F les deux (s, x, y, z).
export function mount(b, parts) {
  const at = probe(b), body = (b.slabs ?? []).filter(o => Math.abs(o.x) < 0.02 && !o.turned && o.points.every(p => p[0] > -1.1)).sort((p, q) => size(q) - size(p))[0], zs = body?.points.map(p => p[0]) ?? [-0.4, 0.3], z0 = Math.max(-0.62, Math.min(...zs)), z1 = Math.min(0.42, Math.max(...zs)), ys = body?.points.map(p => p[1]) ?? [-0.1, 0.14], mid = Math.max(-0.06, Math.min(0.12, (Math.min(...ys) + Math.max(...ys)) / 2));
  const spots = n => Array.from({ length: n }, (_, i) => z0 + 0.12 + (z1 - z0 - 0.24) * i / (n - 1)), used = { t: [], l: [], r: [] };
  // Place libre : loin des pièces déjà posées d'abord, puis là où la carrosserie dépasse le moins.
  const free = (k, half, cost) => { let best = null; for (const z of spots(9)) { const near = used[k].reduce((n, q) => n + Math.max(0, half + q[1] - Math.abs(z - q[0])), 0), c = near * 6 + cost(z); if (!best || c < best[0]) best = [c, z]; } used[k].push([best[1], half]); return best[1]; };
  const barrel = m => { const back = z0 - 0.05, tip = m[2] + 0.3, l = Math.max(0.24, Math.min(0.5, (back - tip) * 0.6)), z = back - tip > 0.3 ? (back + tip) / 2 : tip + 0.1; return [z, l, Math.max(...[-0.45, 0, 0.45].map(e => at.radius(m[0], m[1], z + e * l)))]; };
  let side = -1; for (const [kind, put] of parts) {
    if (kind === 'b') for (const m of b.muzzles.length > 2 ? [[0, b.muzzles.reduce((n, q) => n + q[1], 0) / b.muzzles.length, b.muzzles[0][2]]] : b.muzzles) put([m[0], m[1], m[2] + 0.02], Math.min(0.3, at.radius(m[0], m[1], m[2] + 0.12)));
    else if (kind === 'c') { const m = b.muzzles[0], [z, l, r] = barrel(m); put(b.muzzles.length === 2 ? 0 : m[0], m[1], z, l, Math.min(0.3, b.muzzles.length === 2 ? r + Math.abs(m[0]) : r)); }
    else if (kind === 'd') { const z = free('t', 0.13, z => at.top(0, z, 9, 0.15) - Math.min(0.3, mid)); put(z, at.top(0, z, 9, 0.15) - 0.006); }
    else for (const s of kind === 'F' ? [-1, 1] : [side = -side]) { const z = free(s < 0 ? 'l' : 'r', 0.16, z => Math.abs(at.side(s, mid, z, 0.12))); put(s, at.side(s, mid, z, 0.12) - s * 0.012, mid, z); }
  }
  return b;
}
const size = o => { const z = o.points.map(p => p[0]), y = o.points.map(p => p[1]); return (Math.max(...z) - Math.min(...z)) * (Math.max(...y) - Math.min(...y)) * o.w; };
