// Murs pleins (D245) : ce qui est dessiné comme un mur assez haut pour cacher un infecté debout, tête comprise (1,6 m), arrête aussi les tirs.
// Une voiture, un muret, un grillage ou un hérisson d'acier laissent voir la tête : les balles passent. Le contrôle : node tools/qa/murs.mjs
//   on    : forme des obstacles déjà contournés par les infectés, dans l'ordre de la carte. tall = [rayon, hauteur], box = [largeur, profondeur, hauteur, angle].
//   mat   : matière du mur, dite au rendu et au son avec le point d'impact (landed) ; texte, ou fonction (mur, point, normale) → texte.
//   walls : boîtes qui n'arrêtent que les tirs { x, z, w, d, h, yaw, y?, when? }. Les fichiers de cartes gardent seuls ce qui détourne les infectés.
import { polar, say } from './toolsB.js';
import { BUS } from './M001.js';
import { STAIRS, FLOOR2 } from './M003.js';
import { TRUCKS } from './M006.js';
import { VALVES } from './M009.js';
import { DOORS, WALL } from './M012.js';
import { HOMES } from './M015.js';
import { TOMBS } from './M017.js';
import { DEVICE } from './M020.js';

const RAD = Math.PI / 180, box = (x, z, w, d, h, yaw = 0, more = {}) => ({ x, z, w, d, h, yaw, ...more });
// Boîte donnée dans le repère d'un objet posé en (X, Z) et tourné de yaw ; u à droite, v vers l'arrière.
const off = (X, Z, yaw, u, v, w, d, h, turn = 0, more) => box(X + u * Math.cos(yaw) + v * Math.sin(yaw), Z - u * Math.sin(yaw) + v * Math.cos(yaw), w, d, h, yaw + turn, more);
// La matière d'une liste de murs.
const of = (mat, list) => list.map(w => ({ ...w, mat }));
const both = make => [-1, 1].flatMap(make), rock = (r, h, mat) => ({ tall: [r, h], mat }), solid = (w, d, h, yaw, mat) => ({ box: { w, d, h, yaw }, mat });
// Mêmes tirages que le dessin des façades (render/maps/stuff.js) : brique ou panneau, fenêtre vitrée, fenêtre condamnée.
const fract = v => v - Math.floor(v), h11 = v => { let p = fract(v * 0.1031); p *= p + 33.33; return fract(p * (p + p)); }, h21 = (x, y) => { let a = fract(x * 0.1031), b = fract(y * 0.1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return fract((a + b) * c); };
export function pane(b, p, n) {
  const side = Math.abs(n.x) > 0.5, seed = (1 + Math.abs(Math.round(b.x * 7.3 + b.z * 3.1)) % 97) * 3, skin = h11(seed + 4) < 0.55 ? 'brick' : 'concrete'; if (p.y < 4.4) return skin;
  const cols = Math.floor(((side ? b.d : b.w) - 0.7) / 2.7), u = (side ? (p.z - b.z) * Math.sign(n.x) : -(p.x - b.x) * Math.sign(n.z)) + cols * 1.35, v = p.y - 4.4; if (u < 0 || u > cols * 2.7) return skin;
  const fx = Math.abs(fract(u / 2.7) - 0.5) * 2.7 - 0.82, fy = Math.abs(fract(v / 3.4) - 0.5) * 3.4 - 1.12; if (Math.max(fx, fy) > -0.06) return skin; return h21(Math.floor(u / 2.7) + seed * 7, Math.floor(v / 3.4) + seed * 7) > 0.86 ? 'wood' : 'glass';
}
// Fourgons de police, puis immeubles : mêmes mesures que render/maps/M004.js.
const vans = [[-9, -17, 0.5], [10.5, -26, -0.7], [-29, 14, 2.7], [30, 0, 0.35]];
const streets = () => both(e => {
  const out = []; let z = -11.5; for (const [d, w] of [[13, 15], [11, 16], [12, 13]]) { out.push(box(e * (12.6 + w / 2), z - d / 2, w, d, 15)); z -= d + 0.3; }
  let x = 25.5; for (const [w, d] of [[15, 13], [16, 14], [18, 14]]) { out.push(box(e * (x + w / 2 + 3), -5.6 - d / 2, w, d, 15)); x += w + 0.4; }
  x = 22; for (const w of [14, 16, 18]) { out.push(box(e * (x + w / 2), 26, w, 13, 14)); x += w + 0.4; } return out;
});

// Côtes de la baleine, à hauteur de tête : même courbe que le dessin (render/maps/M019.js).
const ribs = () => Array.from({ length: 7 }, (_, i) => i).flatMap(i => both(s => { if (s > 0 && i === 4) return []; const k = Math.abs(i - 2.4), w = 9.8 - k * 0.75, h = 9.5 - k * 0.9, q = Math.acos((0.36 * h - 1.1) / (0.62 * h)); return [box(1.5 * Math.sin(i * 0.4) + s * Math.sin(q) * w, -28.5 - i * 2.5 + (q - 0.28) / 2.05 * 0.72, 0.8, 1.1, 2.6)]; }));

// Ce que le mur cache est rendu en temps (D246) : le lieu blesse qui s'abrite derrière, d'une part de sa vie par seconde. Ni les boss ni ce qui vole.
const hurts = (id, C, near) => [{ id, on: { step(s, { dt }) {
  if ((s.site[id] = (s.site[id] ?? 0) + dt) < 0.5) return; s.site[id] = 0;
  for (const f of [...s.foes]) if (!f.boss && !f.y && f.hp > 0 && !f.untouchable && f.hp > f.max * (C.spare ?? 0) && near(s, f)) s.damage(f, 'torso', 1, { x: f.x, y: 0.5, z: f.z }, { x: 0, y: 1, z: 0 }, 0, { damage: Math.min(f.max * C.share * 0.5, f.hp - f.max * (C.spare ?? 0)), source: 'decor', area: true });
} } }];
// M020 : les barbelés au pied des murs en T. M012 : la purge d'un sas fermé, côté couloir ; elle affaiblit la horde sans l'achever (spare).
export const WIRE = { r: 4.2, share: 0.3 }, PURGE = { r: 3.4, share: 0.4, spare: 0.2 };
const wire = hurts('barbeles', WIRE, (s, f) => s.map.obstacles.some(o => (f.x - o.x) ** 2 + (f.z - o.z) ** 2 < WIRE.r ** 2));
const purge = hurts('purge', PURGE, (s, f) => f.z < WALL && DOORS.some((d, i) => s.site.doors[i].closed > 0 && Math.hypot(f.x - d.x, f.z - WALL) < PURGE.r));

// M010 : la citerne percée. Le carburant brûle derrière elle, côté horde ; annoncé chaque matin, dessiné par render/maps/M010.js.
export const LEAK = { x: 12.6, z: -30.6, r: 4.4, share: 0.25 };
const spill = hurts('citerne', LEAK, (s, f) => s.day > 1 && Math.hypot(f.x - LEAK.x, f.z - LEAK.z) < LEAK.r && !f.immune?.includes('Feu'));
const leak = [...spill, { id: 'annonce', on: { step(s) { if (s.day < 2 || s.site.told === s.day) return; s.site.told = s.day; say(s, 'leak', 'Citerne percée : le feu tient derrière elle', { x: LEAK.x, z: LEAK.z }); } } }];

export const SHAPES = {
  // Le bus éventré se tire à travers : seuls la caisse basse, cinq montants par flanc et le toit arrêtent une balle. Mêmes mesures que busKit (render/maps/M001.js).
  M001: { walls: of('metal', [off(BUS.x, BUS.z, BUS.yaw, 0.65, 0, 8.3, 2.36, BUS.sill), off(BUS.x, BUS.z, BUS.yaw, 0.65, 0, 8.3, 2.36, 0.4, 0, { y: 2.72 }), ...both(e => BUS.posts.map(u => off(BUS.x, BUS.z, BUS.yaw, u, e * 1.1, 0.16, 0.12, 2.8)))]) },
  M002: { walls: of('concrete', both(e => [box(e * 11.5, -32.1, 13, 0.6, 9)])) },
  M003: { walls: of('concrete', [...STAIRS.flatMap(({ a }) => [0.35, 0.6, 0.85].map((k, i) => { const p = polar(a, 23 - 7.6 + 7.6 * k + 0.2); return box(p.x, p.z, 1.8, 1.9, FLOOR2 * k + 0.5, -a * RAD); })), ...[27, 99, 171, 243, 315].map(a => { const p = polar(a, 18.4); return box(p.x, p.z, 0.9, 0.3, 2.3, 0.3 - a * RAD); })]) },
  M004: { walls: [...of('metal', vans.map(([x, z, yaw]) => off(x, z, yaw, 0.6, 0, 4.3, 2.2, 2.3))), ...of(pane, streets())] },
  M005: { on: { 0: solid(2.2, 2.2, 2.6, 0.3, 'concrete'), 1: solid(2.2, 2.2, 2.6, -0.3, 'concrete') }, walls: of('metal', [box(-24, -35.5, 9.4, 2.7, 2.5, 0.35), off(25, -36, 2.6, 0.6, 0, 4.3, 2.2, 2.3)]) },
  M006: { walls: of('metal', [...TRUCKS.map(t => off(t.x, t.z, t.yaw, -0.12, 0, 6.5, 2.05, 2.75)), ...[[-33, -28, 0.4], [-33.2, -30.4, 0.5], [-30.6, -31, 0.1], [20, -35, -0.3], [22.8, -35.8, 0.1], [-12, -40, 0.6], [16.6, -36.6, 0.2]].map(([x, z, yaw]) => box(x, z, 2.4, 1.5, 1.8, yaw))]) },
  M007: { on: { 0: solid(1.9, 1.3, 2.05, 0.05, 'wood'), 1: solid(1.9, 1.3, 1.65, 0, 'wood') } },
  M009: { walls: of('metal', VALVES.map(([x, z]) => box(x, z - 0.75, 1.05, 1, 2.7))) },
  M010: { effects: leak, walls: of('metal', [off(13.4, -27.2, 2.5, -0.1, 0, 7.6, 2.4, 3.1), off(13.4, -27.2, 2.5, 5.4, 0, 1.9, 2.3, 2.7), box(-12.2, -23.6, 3.5, 1.8, 1.85, 0.5)]) },
  M011: { walls: of('concrete', [...[0, 1, 2, 3, 4, 5].flatMap(n => [-9, 9].map(e => { const p = polar(n * 60 + 30 + e, 36.6); return box(p.x, p.z, 1.8, 1.8, 4.1, (-(n * 60 + 30 + e) * RAD)); }))]) },
  M012: { effects: purge, walls: [...of('tile', [...both(e => [box(e * 5, WALL, 3.2, 1.2, 5.6), box(e * 16.95, WALL, 7.1, 1.2, 5.6)]), ...DOORS.flatMap(d => both(e => [box(d.x + e * 3.05, WALL, 0.7, 1.7, 5.2)]))]), ...of('metal', DOORS.map((d, i) => box(d.x, WALL, 5.6, 0.4, 5, 0, { when: s => s.site?.doors?.[i]?.closed > 0 })))] },
  M013: { on: { 0: rock(1.5, 2.2, 'concrete'), 1: rock(1.5, 2.2, 'concrete') } },
  M014: { on: Object.fromEntries([0.25, 1.5, -0.3].map((yaw, i) => [i, solid(6.06, 2.44, 2.5, yaw, 'metal')])) },
  M015: { walls: [...of('wood', [...HOMES.map(([x, z], i) => box(Math.sign(x) * [14.6, 14.2, 14.4, 14.4][i], z, 5.6, [6.4, 6.4, 6.2, 7][i], 5)), box(-14.4, -39.5, 6, 7, 5.6, -0.25), box(14.4, -39.5, 6, 7, 5.6, 0.25)]), ...of('concrete', [box(-2.6, -25.9, 0.9, 0.9, 1.8)])] },
  M016: { on: { 0: rock(0.5, 6, 'wood'), 1: rock(0.6, 6, 'wood'), 3: rock(0.6, 6, 'wood') } },
  M017: { on: Object.fromEntries(Array.from({ length: 6 }, (_, i) => [i + 4, rock(0.38, 2.2, 'concrete')])), walls: of('concrete', TOMBS.map((t, i) => { const k = [1.12, 0.92, 1, 1][i]; return off(t.x, t.z, -t.a * RAD, 0, -0.28 * k, 5.5 * k, 4.45 * k, 5.4 * k); })) },
  M018: { on: { 0: rock(0.6, 2, 'ice'), 1: rock(1, 2.7, 'ice') }, walls: of('metal', [off(-19, -35, 0.6, 0.4, 0, 11.6, 3, 2.6)]) },
  M019: { on: { 0: rock(1.1, 2, 'concrete'), 1: rock(1.2, 2.2, 'concrete') }, walls: [...of('metal', [box(15.5, -30, 2.9, 4.4, 2.2, -0.7)]), ...of('bone', ribs())] },
  M020: { effects: wire, on: Object.fromEntries([22, 68, 112, 158, -158, -112, -68, -22].map((a, i) => [i, solid(3, 0.8, 2.3, -a * RAD, 'concrete')])), walls: of('concrete', both(e => [box(e * 2.9, -DEVICE, 2.8, 2.5, 3, 0.12, { when: s => s.props.some(p => p.id === 'sector0') })]).concat(box(13, -30.5, 7.2, 2.2, 2.9, 2.5), off(-15, -32.8, 0.35, 2, 0, 3.2, 2.2, 2.8), box(4, 37, 7.2, 2.2, 2.9, 0.2 - Math.PI), box(-8, 34, 4.6, 4.6, 3.4), box(-17.5, 32, 4.6, 4.6, 3.4), off(-36, -2.5, Math.PI / 2, 0, -0.4, 5.4, 4.4, 5))).concat(of('metal', [box(31, -12, 2.7, 9, 3.5, -90 * RAD), box(21.7, -10.5, 2.7, 9, 3.5, 0.32 - 90 * RAD)])) },
};
const made = new Map();
// La carte et ses murs pleins. Une partie enregistrée avant D245 garde la carte d'avant (config.walls = false).
export function walled(map) {
  const s = SHAPES[map.id]; if (!s) return map;
  if (!made.has(map)) made.set(map, { ...map, walls: s.walls ?? [], ...(s.effects && { effects: [...(map.effects ?? []), ...s.effects] }), obstacles: (map.obstacles ?? []).map((o, i) => (s.on?.[i] ? { ...o, ...s.on[i] } : o)) }); return made.get(map);
}
// Normale, au sol, de la face la plus proche du point p : { x, z }.
export function faceOf(w, p) {
  const ox = p.x - w.x, oz = p.z - w.z; if (w.tall) { const l = Math.hypot(ox, oz) || 1; return { x: ox / l, z: oz / l }; }
  const b = w.box ?? w, c = Math.cos(b.yaw ?? 0), s = Math.sin(b.yaw ?? 0), u = ox * c - oz * s, v = ox * s + oz * c, side = Math.abs(u) - b.w / 2 > Math.abs(v) - b.d / 2, k = Math.sign(side ? u : v) || 1; return side ? { x: k * c, z: -k * s } : { x: k * s, z: k * c };
}
// Ce que le rendu et le son doivent savoir d'une balle arrêtée par le décor : un mur donne solid, sa matière et sa normale ; un objet, son genre. h : réponse de trace(). Rien ici n'agit sur la partie.
export function landed(p, h) {
  if (!h.foe.wall) return { ...p, prop: h.foe.kind }; const w = h.part, n = faceOf(w, p); return { ...p, solid: true, matter: (typeof w.mat === 'function' ? w.mat(w, p, n) : w.mat) ?? 'concrete', n };
}
