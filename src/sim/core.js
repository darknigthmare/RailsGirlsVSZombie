// Base commune de la simulation : constantes, hasard rejouable, géométrie. Les modules de contenu importent d'ici, jamais de siege.js.
import data from '../../docs/bible/data/classic-siege.json' with { type: 'json' };
import bible from '../data/bible.json' with { type: 'json' };

export { data, bible };
export const STEP = 1 / 60;
export const RAIL = { half: 14, speed: 6, up: 0.25, down: 0.2 };
export const SPAWN_Z = -38;
export const SLOTS = [[-10, -9], [-5, -9], [0, -9], [5, -9], [10, -9], [-7.5, -14], [7.5, -14], [0, -5]].map(([x, z]) => ({ x, z }));
export const ELEMENTS = ['Feu', 'Glace', 'Électricité', 'Corrosion', 'Plasma', 'Gravité', 'Sonique', 'Genesis'];
export const heroByName = name => Object.values(bible.heroes).find(h => h.name === name);
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Distance le long du rayon jusqu'à un cylindre vertical, ou null.
export function hitCapsule(o, d, x, y0, y1, z, r) {
  const ox = o.x - x, oz = o.z - z, a = d.x * d.x + d.z * d.z;
  if (a < 1e-9) return null;
  const b = ox * d.x + oz * d.z, c = ox * ox + oz * oz - r * r, disc = b * b - a * c;
  if (disc < 0) return null;
  const t = (-b - Math.sqrt(disc)) / a, y = o.y + d.y * t;
  return t > 0 && y >= y0 && y <= y1 ? t : null;
}
// Boîte posée au sol : w et d de large et de profondeur, tournée de yaw, de y à y + h.
export function hitBox(o, d, { x, y = 0, z, w, d: deep, h, yaw = 0 }) {
  const c = Math.cos(yaw), s = Math.sin(yaw), ox = o.x - x, oz = o.z - z, O = [ox * c - oz * s, o.y - y - h / 2, ox * s + oz * c], D = [d.x * c - d.z * s, d.y, d.x * s + d.z * c], H = [w / 2, h / 2, deep / 2]; let a = -Infinity, b = Infinity;
  for (let i = 0; i < 3; i++) { if (Math.abs(D[i]) < 1e-9) { if (Math.abs(O[i]) > H[i]) return null; continue; } const p = (-H[i] - O[i]) / D[i], q = (H[i] - O[i]) / D[i]; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); }
  return a <= b && a > 0 ? a : null;
}
export function inBox(p, { x, z, w, d, yaw = 0 }, more = 0) { const c = Math.cos(yaw), s = Math.sin(yaw), ox = p.x - x, oz = p.z - z; return Math.abs(ox * c - oz * s) < w / 2 + more && Math.abs(ox * s + oz * c) < d / 2 + more; }
export function hitSphere(o, d, x, y, z, r) {
  const ox = o.x - x, oy = o.y - y, oz = o.z - z, b = ox * d.x + oy * d.y + oz * d.z, disc = b * b - (ox * ox + oy * oy + oz * oz - r * r);
  if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  return t > 0 ? t : null;
}
export const norm = v => { const l = Math.hypot(v.x, v.y ?? 0, v.z) || 1; return { x: v.x / l, y: (v.y ?? 0) / l, z: v.z / l }; };

// Un effet est la brique unique du jeu : cartes, héroïnes, évolutions, plateformes, météo, modes, armures...
//   { id, stats: { damage: 0.08 | (s, ctx, rank) => nombre }, on: { kill: (s, ctx, rank) => {} } }
// Un nombre se multiplie par le rang ; une fonction reçoit le rang et décide.
export class Effects {
  constructor(siege) { this.siege = siege; this.groups = new Map(); this.stats = new Map(); this.hooks = new Map(); }
  set(group, effects) {
    this.groups.set(group, effects.filter(Boolean)); this.stats.clear(); this.hooks.clear();
    for (const list of this.groups.values()) for (const e of list) {
      for (const [k, v] of Object.entries(e.stats ?? {})) { if (!this.stats.has(k)) this.stats.set(k, []); this.stats.get(k).push([v, e.rank ?? 1]); }
      for (const [k, f] of Object.entries(e.on ?? {})) { if (!this.hooks.has(k)) this.hooks.set(k, []); this.hooks.get(k).push([f, e.rank ?? 1]); }
    }
  }
  sum(key, ctx) { let n = 0; for (const [v, rank] of this.stats.get(key) ?? []) n += typeof v === 'number' ? v * rank : v(this.siege, ctx, rank) || 0; return n; }
  run(hook, ctx = {}) { for (const [f, rank] of this.hooks.get(hook) ?? []) f(this.siege, ctx, rank); return ctx; }
}
