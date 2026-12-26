// U076–U100 — Défense.
import { data } from '../core.js';
import { K, alive, burst, daily, gap, heal, mending, once, seen, shield, shove, targetable, typeOf, weakest } from './tools.js';
import { addDrone } from '../drones.js';
// Atténue un type de dégât, sur la plateforme comme sur les générateurs.
const ward = (type, amount) => ({ pilotDamage: (s, c, r) => (typeOf(c?.from) === type ? -amount * r : 0), genDamage: (s, c, r) => (typeOf(c?.from) === type ? -amount * r : 0) });
const charging = (s, from) => !!(from?.charging || from?.state === 'charge' || (!from && s.boss?.state === 'charge'));
const nearRail = (s, g) => { const t = s.track; for (let i = 0; i <= 20; i++) if (gap(t.at(t.min + (t.max - t.min) * i / 20), g) < 9.5) return true; return false; };
const drone = (id, kind) => ({ cardTaken: (s, c) => { if (c.id === id && !s.drones.some(d => d.card === id)) addDrone(s, kind, { card: id }); } });
export default {
  U076: { on: { cardTaken: (s, c, r) => { if (c.id !== 'U076') return; const p = s.pilot, k = (1 + 0.12 * r) / (1 + 0.12 * (r - 1)); p.max *= k; p.hp *= k; } } },
  U077: { stats: { pilotDamage: -0.06 } },
  U078: { on: { step: (s, c, r) => { if (s.pilot.hp < s.pilot.max * 0.3 && once(s, 'U078')) { shield(s, s.pilot, 40 * r, 10); if (s.fusions?.includes('F05')) for (const g of alive(s)) shield(s, g, 40 * r, 10); } },
    genHit: (s, c, r) => { if (s.fusions?.includes('F05') && c.gen.hp < c.gen.max * 0.3 && c.gen.hp > 0 && once(s, 'U078-' + c.gen.uid)) shield(s, c.gen, 40 * r, 10); } } },
  U079: { on: { pilotHit: (s, c, r) => { const k = K(s); if (c.value > 0 && !(k.reactive > s.time)) { k.reactive = s.time + 6 / r; burst(s, s.pilot, 3.5, 60, { push: 3, kind: 'reactive' }); } } }, say: r => `Un coup reçu repousse à 3 m, ${6 / r} s de recharge` },
  U080: { on: { step: (s, { dt }, r) => { if (s.time - (K(s).hurtAt ?? -9) > 3) s.healPilot(0.5 * r * dt); } } },
  U081: { needs: s => mending(s), on: drone('U081', 'repair') },
  U082: { on: drone('U082', 'medical') },
  U083: { needs: s => s.gens.length > 1, stats: { damage: s => (s.gens.length > 1 && alive(s).length === 1 ? 0.3 : 0) } },
  U084: { on: { genDown: (s, c) => { const k = K(s); if (c.saved || k.secondChance) return; k.secondChance = true; c.saved = true; c.gen.hp = c.gen.max * 0.5; s.emit('revive', { gen: c.gen }); } } },
  U085: { on: { genHit: (s, c, r) => { if (charging(s, c.from)) c.value *= 1 - 0.2 * r; }, pilotHit: (s, c, r) => { if (charging(s, c.from)) c.value *= 1 - 0.2 * r; } } },
  U086: { needs: s => seen(s, 'Feu'), stats: ward('Feu', 0.15) },
  U087: { needs: s => seen(s, 'Glace') || s.frost > 0, stats: { ...ward('Glace', 0.15), chill: -0.15 } },
  U088: { needs: s => seen(s, 'outage') || s.rules.events && !s.rules.calendar, stats: { outage: -0.25 } },
  U089: { needs: s => seen(s, 'Corrosion'), stats: ward('Corrosion', 0.15) },
  U090: { stats: { pilotDamage: (s, c, r) => (s.pilot.still > 1 ? -0.15 * r : 0), genDamage: (s, c, r) => (s.pilot.still > 1 && c?.gen && gap(c.gen, s.pilot) < 10 ? -0.05 * r : 0) }, say: r => `À l’arrêt : −${15 * r} % de dégâts reçus, −${5 * r} % sur les générateurs proches` },
  U091: { stats: { boardTime: 0.4 } },
  U092: { on: { defend: s => burst(s, s.pilot, 6, 0, { stun: 1.2, kind: 'counter' }) } },
  // Le mur se dresse devant le premier générateur qui passe sous la moitié, et repousse la horde.
  U093: { on: { step: (s, { dt }, r) => {
    const k = K(s), g = weakest(s); if (g && g.hp < g.max * 0.5 && s.foes.some(f => gap(f, g) < 6) && once(s, 'U093', r)) { const p = s.pilot, l = gap(g, p) || 1; k.wall = { left: 8, x: g.x + (g.x - p.x) / l * 1.8, z: g.z + (g.z - p.z) / l * 1.8, gen: g }; s.emit('wall', { x: k.wall.x, z: k.wall.z, yaw: Math.atan2(p.x - g.x, p.z - g.z), width: 7, seconds: 8, element: null }); }
    if (!(k.wall?.left > 0)) return; k.wall.left -= dt; for (const f of targetable(s)) if (!f.boss && gap(f, k.wall.gen) < 3.4 + f.r) { const l = gap(f, k.wall.gen) || 1; f.x += (f.x - k.wall.gen.x) / l * 4 * dt; f.z += (f.z - k.wall.gen.z) / l * 4 * dt; }
  } } },
  U094: { needs: s => mending(s) && daily(s) && s.gens.some(g => nearRail(s, g)), on: { dayEnd: (s, c, r) => { for (const g of alive(s)) if (nearRail(s, g)) heal(s, g, g.max * 0.05 * r); } } },
  U095: { stats: { pilotDamage: (s, c) => (typeOf(c?.from) === K(s).lastType ? -0.2 : 0), genDamage: (s, c) => (typeOf(c?.from) === K(s).lastType ? -0.2 : 0) } },
  // Les modules achetés à la boutique rendent 20 % de mieux ; moduleHp sert aux pannes de plateforme.
  U096: { needs: s => s.modules.power + s.modules.cooling > 0, stats: { moduleHp: 0.2, cooling: (s, c, r) => { const m = s.modules.cooling * data.modules.cooling.bonus; return (m * 0.2 * r) / (1 + m); } }, on: { hit: (s, c, r) => { const m = s.modules.power * data.modules.power.bonus; if (c.source === 'main') c.value *= (1 + m * (1 + 0.2 * r)) / (1 + m); } } },
  U097: { stats: { moduleRepair: 66 / 8 }, on: { step: (s, { dt }) => { if (s.jam > 0) s.jam = Math.max(0, s.jam - dt); for (const m of Object.values(s.parts ?? {})) if (m && m.hp <= 0 && (m.fix = (m.fix ?? 0) + dt) >= 8) { m.fix = 0; m.hp = (m.max ?? 1) * 0.5; } } }, say: () => 'Module hors service rétabli en 8 s, tir coupé deux fois moins longtemps' },
  U098: { on: { genDown: (s, c) => { if (!c.saved && once(s, 'U098')) { c.saved = true; c.gen.hp = 1; s.emit('revive', { gen: c.gen }); } } } },
  U099: { stats: { warning: 0.5, boardTime: 0.5 }, say: () => 'Alertes 0,5 s plus tôt : charges, crachats, montées à bord' },
  U100: { stats: { genDamage: -0.35, charge: -0.15 } }
};
