// Mutations MUT01..MUT08 : une seule par infecté, coût +25 % arrondi au-dessus. { apply(s, f), step?, hit?, death?, saves? }.
import { bible } from './core.js';
const grow = (f, k) => { f.hp *= k; f.max *= k; f.armHp *= k; f.legHp *= k; for (const p of f.parts ?? f.weak ?? []) if (p.left) p.left *= k; };
const touch = (s, f, range) => Math.hypot(s.pilot.x - f.x, s.pilot.z - f.z) < range;
const immune = (f, element) => { f.immune = [...(f.immune ?? []), element]; };
const RULES = {
  MUT01: { apply(s, f) { f.speed *= 1.4; } },
  MUT02: { apply(s, f) { grow(f, 1.5); f.r *= 1.08; f.bulk = 1.12; } },
  // Le froid de son corps grippe le rail à 6 m et engourdit ce qu'il touche.
  MUT03: { apply(s, f) { immune(f, 'Glace'); }, step(s, f) { f.slow = 0; if (touch(s, f, 6)) s.buff('MUT03', 0.4, { id: 'MUT03', stats: { railSpeed: -0.35 } });
    if (f.attack && f.target?.gen) s.buff('MUT03-tir', 0.4, { id: 'MUT03-tir', stats: { fireRate: -0.12 } }); } },
  // Brûle ce qu'il touche et chauffe le canon de près.
  MUT04: { apply(s, f) { immune(f, 'Feu'); }, step(s, f, dt) { f.burn = null; if (touch(s, f, 5)) s.gun.heat = Math.min(99, s.gun.heat + 5 * dt);
    if (f.attack && f.target) s.hurtTarget(f.target, f.dps * 0.4 * dt, f); } },
  MUT05: { apply(s, f) { immune(f, 'Corrosion'); }, death(s, f, c) { if (!c.cancel) s.zone({ kind: 'toxic', x: f.x, z: f.z, r: 2.6, life: 5, dps: 3, hostile: true, from: f }); } },
  MUT06: { apply(s, f) { immune(f, 'Électricité'); }, step(s, f, dt) { if (!f.attack && !f.aboard) return; if ((f.spark = (f.spark ?? 0) - dt) <= 0) { f.spark = 3;
    s.jam = Math.max(s.jam ?? 0, 0.3); s.emit('spark', { foe: f, seconds: 0.3 }); } } },
  MUT07: { apply() {}, saves(s, f, c) { if (f.risen || f.gone || f.noCorpse || c.burn || c.element === 'Feu' || c.element === 'Plasma') return false; f.risen = true; f.hp = f.max * 0.3; f.lie = 0.9;
    f.state = 'rise'; f.t = 0; f.act = null; c.cancel = true; s.emit('raise', { foe: f, x: f.x, z: f.z }); return true; } },
  MUT08: { apply() {}, step(s, f, dt) { if (!f.marks.Genesis && !(f.noRegen > 0)) f.hp = Math.min(f.max, f.hp + f.max * 0.05 * dt); } }
};
export const MUTATIONS = Object.fromEntries(Object.values(bible.mutations).map(m => [m.id, { ...m, ...RULES[m.id], apply(s, f) { f.cost = Math.ceil(f.cost * 1.25); RULES[m.id].apply(s, f);
  } }]));
// Mutations qui ont un sens pour une espèce : jamais la glace sur ce qui brûle, ni l'inverse.
const REFUSE = { Z041: ['MUT03', 'MUT04'], Z042: ['MUT03', 'MUT04'], Z015: ['MUT04'], Z018: ['MUT05'], Z043: ['MUT05'], Z044: ['MUT06'], Z047: ['MUT07'], Z028: ['MUT08'], Z052: ['MUT07'],
  Z054: ['MUT07'] };
export const pickMutation = (id, random) => { const list = Object.keys(RULES).filter(m => !REFUSE[id]?.includes(m)); return list[Math.floor(random() * list.length)]; };
// Mute un infecté déjà sur le terrain. Refuse les élites, les boss et ceux qui ont déjà muté.
export function mutate(s, f, id = pickMutation(f.id, s.hordeRandom)) {
  if (f.boss || f.mutation || f.hp <= 0 || f.decoy || f.tags.includes('Élites')) return false; f.mutation = id; MUTATIONS[id].apply(s, f); s.emit('mutate', { foe: f, mutation: id }); return true;
}
