// Générateurs : chiffres (classic-siege.json d'abord, bible ensuite), effets, améliorations, revente et placement.
// Une case vaut 1,5 m : « 6 cases » = 9 m. gen.branch : 'production' (+10 % par rang), 'resistance' (+15 %) ou 'utility' (portée +1 case, recharge −15 %).
import { bible, data, dist, rng } from './core.js';
import { alive, elite, gap, heal, interrupt, mutant, nearest, targetable } from './cards/tools.js';
export const CELL = 1.5;
export const GENERATORS = Object.fromEntries(Object.values(bible.generators).map(g => [g.id, { ...g, ...data.generators[g.id] }]));
export const near = (s, g, id, range) => s.gens.some(o => o.id === id && o.hp > 0 && dist(o, g) <= reach(s, o, range));
const RANGE = { GEN02: 6 * CELL, GEN05: 6 * CELL, GEN06: 4 * CELL, GEN07: 4 * CELL, GEN08: 6 * CELL, GEN11: 10 * CELL };
export const BRANCHES = { production: 'Production', resistance: 'Résistance', utility: 'Utilité' };
const UPGRADE = [0.25, 0.5, 0.75];
export const hasUtility = id => id in RANGE || id === 'GEN10';
// Portée utile d'un générateur, améliorations comprises.
export const reach = (s, g, base = RANGE[g.id] ?? 0) => base + (g.branch === 'utility' ? g.rank * CELL : 0) + (g.id === 'GEN05' && s.rank('U145') ? 2 * CELL : 0);
// Un lieu qui traverse plusieurs ciels dans la journée (M007) en rend la moyenne.
export const solar = s => (s.rules.weather && s.map.skies && !s.rules.forcedWeather ? s.map.skies.reduce((n, id) => n + (bible.weather[id]?.solar ?? 1.5), 0) / s.map.skies.length : bible.weather[s.phase === 'shop' ? s.nextWeather : s.weather]?.solar ?? 1.5);
export const vaultSize = s => alive(s).filter(g => g.id === 'GEN10').reduce((n, g) => n + 10 + (g.branch === 'utility' ? 2 * g.rank : 0), 0);
const strong = (s, v) => v * (1 + s.sum('install'));
export const GENERATOR_EFFECTS = [
  { id: 'branches', stats: { charge: (s, c) => (c?.gen?.branch === 'production' ? 0.1 * c.gen.rank : 0), genHp: (s, c) => (c?.gen?.branch === 'resistance' ? 0.15 * c.gen.rank : 0) } },
  // Attire les Brutes : une utilité améliorée porte plus loin et plus fort.
  { id: 'GEN02', stats: { lure: (s, c) => (c?.foe?.id === 'Z021' && c.gen.id === 'GEN02' && gap(c.gen, c.foe) <= reach(s, c.gen) + 9 ? -0.15 * (1 + c.gen.rank * (c.gen.branch === 'utility')) : 0) } },
  { id: 'GEN04', stats: { lure: (s, c) => (c?.gen?.id === 'GEN04' && c.foe?.id !== 'Z021' ? -0.1 : 0) } },
  { id: 'GEN05', on: { genHit: (s, c) => { if (near(s, c.gen, 'GEN05', RANGE.GEN05)) c.value *= 1 - strong(s, 0.2); } } },
  { id: 'GEN06', on: { dayEnd: s => { for (const g of s.gens) if (g.hp > 0 && s.gens.some(o => o !== g && o.id === 'GEN06' && o.hp > 0 && dist(o, g) <= reach(s, o))) heal(s, g, g.max * strong(s, 0.1)); } } },
  { id: 'GEN07', stats: { foeSpeed: (s, c) => { if (c?.foe) for (const g of s.gens) if (g.id === 'GEN07' && g.hp > 0 && !g.off && gap(g, c.foe) <= reach(s, g)) return -strong(s, 0.2); return 0; } } },
  { id: 'GEN08', on: { step: (s, { dt }) => {
    for (const g of s.gens) {
      if (g.id !== 'GEN08' || g.hp <= 0 || g.off) continue; g.coil = Math.max(0, (g.coil ?? 2) - dt); if (g.coil > 0) continue;
      const list = targetable(s).filter(f => !f.boss && gap(f, g) <= reach(s, g)), f = nearest(list.filter(o => o.attack || o.cost >= 4), g) ?? nearest(list, g); if (!f) continue;
      g.coil = 8 * (g.branch === 'utility' ? 1 - 0.15 * g.rank : 1) / (1 + s.sum('install')); s.emit('arc', { kind: 'tesla', a: { x: g.x, y: (g.y ?? 0) + 2.6, z: g.z }, b: { x: f.x, y: (f.y ?? 0) + f.h * 0.6, z: f.z } }); f.marks.Électricité = 4; interrupt(s, f, 1.2); s.fx.run('arc', { foe: f });
    }
  } } },
  { id: 'GEN09', stats: { charge: (s, c) => (c?.gen?.id === 'GEN09' ? solar(s) / c.gen.charge - 1 : 0) } },
  // L'excédent de charge dort dans la réserve. Dix points donnent un second tir, pendant le boss (input.super).
  { id: 'GEN10', on: {
    dayEnd: s => { const room = Math.max(0, vaultSize(s) - (s.reserve ?? 0)), v = Math.min(room, s.overflow ?? 0); if (v > 0) { s.reserve = (s.reserve ?? 0) + v; s.overflow -= v; s.emit('surge', { charge: v, reserve: s.reserve }); } },
    step: (s, { input }) => { if (input.super && s.phase === 'boss' && !s.super && (s.reserve ?? 0) >= 10) { s.reserve -= 10; const kept = s.superCharge; s.superCharge = 100; s.fireSuper(); s.superCharge = kept; } }
  } },
  { id: 'GEN11', stats: { samples: s => (s.gens.some(g => g.id === 'GEN11' && g.hp > 0) ? 1 : 0), lure: (s, c) => (c?.gen?.id === 'GEN11' && c.foe && (mutant(c.foe) || elite(c.foe)) && gap(c.gen, c.foe) <= reach(s, c.gen) + 15 ? -0.4 : 0) } }
];

// Recalcule l'intégrité maximale après une carte ou une amélioration ; le gain est rendu aussitôt.
export function refreshGens(s) { for (const g of s.gens) { const max = GENERATORS[g.id].hp * (1 + s.sum('genHp', { gen: g })), more = max - g.max; g.max = max; if (g.hp > 0) g.hp = Math.min(max, g.hp + Math.max(0, more)); } }

// --- Placement -----------------------------------------------------------------------------------
// Emprise au sol en mètres, [largeur, profondeur]. turn : quarts de tour ; un nombre impair couche une emprise 3×2.
export const footprint = (id, turn = 0) => { const [w, d] = GENERATORS[id].cells.split('×').map(n => Number(n) * CELL); return turn % 2 ? [d, w] : [w, d]; };
const overlap = (a, ia, ta, b, ib, tb) => { const [wa, da] = footprint(ia, ta), [wb, db] = footprint(ib, tb); return Math.abs(a.x - b.x) < (wa + wb) / 2 - 0.6 && Math.abs(a.z - b.z) < (da + db) / 2 - 0.6; };
export const locked = (s, id) => id === 'GEN12' && !s.config.campaignDone;
// Ce que la partie vend : un générateur qui ne fait que réparer n'a rien à faire où la réparation est interdite.
export const useless = (s, id) => id === 'GEN06' && s.rules.repair === false;
export const onSale = (s, id) => !!GENERATORS[id] && s.genPrice(id) > 0 && !locked(s, id) && !useless(s, id);
// { ok, reason } : emplacement tenu, chevauchement, rail gêné, ou dernier chemin de la horde fermé.
export function placement(s, id, slot, turn = 0) {
  const at = s.map.slots[slot]; if (!GENERATORS[id] || !at) return { ok: false, reason: 'Emplacement inconnu' };
  if (locked(s, id)) return { ok: false, reason: 'Réservé à la campagne terminée' };
  if (useless(s, id)) return { ok: false, reason: 'Réparation interdite : il ne servirait à rien' };
  const others = s.gens.filter(g => g.hp > 0); if (others.some(g => g.slot === slot)) return { ok: false, reason: 'Emplacement occupé' };
  if (others.some(g => overlap(at, id, turn, g, g.id, g.turn))) return { ok: false, reason: 'Pas assez de place à côté' };
  const [w, d] = footprint(id, turn), half = (turn % 2 ? Math.max(w, d) : Math.min(w, d)) / 2; for (const t of s.map.tracks) for (let i = 0; i <= 40; i++) { const p = t.at(t.min + (t.max - t.min) * i / 40); if (Math.abs((p.y ?? 0) - (at.y ?? 0)) < 2 && gap(p, at) < half + 0.6) return { ok: false, reason: 'Le rail doit rester libre' }; }
  if (closes(s, id, at, others, turn)) return { ok: false, reason: 'La horde n’aurait plus aucun chemin' };
  return { ok: true, reason: '' };
}
// Un chemin existe-t-il encore des bouches au rail ? Grille de 1 m. Si la carte n'en offre déjà aucun sans ce générateur, la règle se tait.
function open(s, solids) {
  const b = s.map.bounds, x0 = -b.x - 6, z0 = b.far - 2, w = Math.round(2 * (b.x + 6)) + 1, h = Math.round(Math.max(0, b.near) - z0) + 12, seen = new Uint8Array(w * h), random = rng(7), queue = [];
  const free = (i, j) => { const x = x0 + i, z = z0 + j; return !solids.some(o => (o.r ? Math.hypot(x - o.x, z - o.z) < o.r + 0.3 : Math.abs(x - o.x) < o.w / 2 && Math.abs(z - o.z) < o.d / 2)); };
  const push = (i, j) => { if (i < 0 || j < 0 || i >= w || j >= h || seen[j * w + i] || !free(i, j)) return; seen[j * w + i] = 1; queue.push([i, j]); };
  for (let n = 0; n < 12; n++) { const m = s.map.mouth(random, 5); push(Math.round(m.x - x0), Math.round(m.z - z0)); }
  const goals = s.map.tracks.flatMap(t => Array.from({ length: 9 }, (_, i) => t.at(t.min + (t.max - t.min) * i / 8)));
  while (queue.length) { const [i, j] = queue.shift(), x = x0 + i, z = z0 + j; if (goals.some(g => Math.hypot(g.x - x, g.z - z) < 2.5)) return true; push(i + 1, j); push(i - 1, j); push(i, j + 1); push(i, j - 1); }
  return false;
}
const solid = (id, at, turn) => { const [w, d] = footprint(id, turn); return { x: at.x, z: at.z, w: w + 0.6, d: d + 0.6 }; };
function closes(s, id, at, others, turn) { const before = [...(s.map.obstacles ?? []), ...others.map(g => solid(g.id, g, g.turn))]; return !open(s, [...before, solid(id, at, turn)]) && open(s, before); }

// --- Améliorations et revente -------------------------------------------------------------------------
const find = (s, gen) => (typeof gen === 'object' ? gen : s.gens.find(g => g.uid === gen));
const discount = s => 1 + Math.max(-0.4 - s.cap, s.sum('shopPrice'));
export function upgradePrice(s, gen, branch) { const g = find(s, gen); if (!g || g.hp <= 0 || !BRANCHES[branch] || g.rank >= UPGRADE.length || (g.branch && g.branch !== branch) || (branch === 'utility' && !hasUtility(g.id)) || (branch === 'production' && !g.charge)) return null; return Math.round(GENERATORS[g.id].price * UPGRADE[g.rank] * discount(s)); }
export function upgradeGen(s, gen, branch) { const g = find(s, gen), price = upgradePrice(s, g, branch); if (!s.canBuild || !s.rules.build || price === null || !s.pay(price)) return false; g.branch = branch; g.rank++; refreshGens(s); s.emit('upgrade', { gen: g }); return true; }
// Ce qu'une branche apporterait, en clair.
export function upgradeText(s, gen, branch) { const g = find(s, gen), n = g.rank + 1; return branch === 'production' ? `Production +${10 * n} %` : branch === 'resistance' ? `Intégrité +${15 * n} %` : g.id === 'GEN08' ? `Portée +${n} case${n > 1 ? 's' : ''}, recharge −${15 * n} %` : g.id === 'GEN10' ? `Réserve +${2 * n} points` : `Portée +${n} case${n > 1 ? 's' : ''}`; }
// Recycler seulement ; 60 % du prix, au prorata de l'intégrité. Le dernier générateur debout ne se vend pas.
export function sellPrice(s, gen) { const g = find(s, gen); return !g || g.hp <= 0 || !s.rank('U157') || alive(s).length < 2 ? null : Math.round(GENERATORS[g.id].price * 0.6 * Math.min(discount(s), 1) * g.hp / g.max); }
export function sellGen(s, gen) { const g = find(s, gen), price = sellPrice(s, g); if (!s.canBuild || price === null) return false; s.credits += price; s.gens = s.gens.filter(o => o !== g); s.emit('sell', { gen: g, price }); return true; }
