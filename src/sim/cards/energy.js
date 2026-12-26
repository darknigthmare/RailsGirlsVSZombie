// U126–U150 — Énergie.
import { K, alive, charging, daily, elite, gap, mending, once, seen, superable } from './tools.js';
import { GENERATORS, placement, refreshGens } from '../generators.js';
const top = (s, points) => { s.charge = Math.min(s.rules.chargeTarget, s.charge + points); };
const taken = (id, run) => ({ cardTaken: (s, c, r) => { if (c.id === id) run(s, r); } });
const twin = (s, g) => s.gens.some(o => o !== g && o.id === g.id && o.hp > 0 && gap(o, g) <= 6);
export const freeCell = s => s.freeSlots().find(i => placement(s, 'GEN03', i).ok);
// Dual Reactor : le générateur choisi (s.dual = uid), sinon le plus productif encore debout.
export const dual = s => alive(s).find(g => g.uid === s.dual) ?? alive(s).reduce((a, g) => (!a || g.charge > a.charge ? g : a), null);
export function chooseDual(s, gen) {
  if (!s.canBuild || !s.rank('U148') || !gen || gen.hp <= 0 || !s.gens.includes(gen) || dual(s) === gen && s.dual === gen.uid) return false;
  s.dual = gen.uid; s.emit('upgrade', { gen }); return true;
}
export default {
  U126: { stats: { genHp: 0.1 }, on: taken('U126', refreshGens) },
  U127: { needs: s => charging(s), stats: { charge: 0.04 } },
  U128: { needs: s => charging(s), on: { genDown: (s, c) => { if (!c.saved) c.gen.lostOn = s.day; }, income: (s, c, r) => { for (const g of s.gens) if (g.hp <= 0 && g.lostOn === s.day) c.gained += s.genCharge(g) * 0.3 * r; } } },
  U129: { needs: s => s.rules.build && s.freeSlots().length > 0, on: taken('U129', s => { const slot = freeCell(s); if (slot === undefined) { s.credits += GENERATORS.GEN03.price; return; } s.gens = s.gens.filter(g => g.slot !== slot); const gen = s.makeGen('GEN03', slot); s.gens.push(gen); s.emit('build', { slot, gen }); }) },
  U130: { needs: s => alive(s).length > 1, on: { genHit: (s, c, r) => { const near = alive(s).filter(g => g !== c.gen && gap(g, c.gen) <= 7); if (!near.length || !(c.value > 0)) return; const share = c.value * 0.15 * r; c.value -= share; for (const g of near) g.hp = Math.max(1, g.hp - share / near.length); } } },
  // Un coup dure une seconde : les griffes frappent en continu.
  U131: { on: { genHit: (s, c) => { const g = c.gen; if (!(c.value > 0)) return; if (once(s, 'U131-' + g.uid)) { g.guardUntil = s.time + 1; s.emit('shield', { target: g, points: 0 }); } if (g.guardUntil > s.time) c.value = 0; } } },
  U132: { needs: s => mending(s) && daily(s), on: { dayEnd: (s, c, r) => { for (const g of alive(s)) s.healGen(g, g.max * 0.05 * r); } } },
  U133: { needs: s => charging(s) && s.map.weather?.includes('MET01'), stats: { charge: (s, c, r) => ((s.phase === 'shop' ? s.nextWeather : s.weather) === 'MET01' ? 0.08 * r : 0) } },
  U134: { needs: s => charging(s), on: { dayStart: s => { K(s).road = s.pilot.travelled; }, income: (s, c, r) => { c.gained += Math.min(r, Math.floor((s.pilot.travelled - (K(s).road ?? 0)) / 50) * 0.2 * r); } } },
  U135: { needs: s => charging(s), on: { overheat: s => { const d = K(s).day; d.hot = (d.hot ?? 0) + 1; }, income: (s, c, r) => { c.gained += Math.min(r, (K(s).day.hot ?? 0) * 0.1 * r); } } },
  U136: { needs: s => charging(s), stats: { charge: 0.15 } },
  U137: { needs: s => charging(s), on: { income: (s, c) => { for (const g of alive(s)) if (g.hp < g.max * 0.25) c.gained += s.genCharge(g) * (1 - g.hp / g.max); } } },
  U138: { needs: s => charging(s) && seen(s, 'elite'), on: { kill: (s, c, r) => { if (elite(c.foe) && s.phase === 'combat') { top(s, 0.1 * r); s.emit('surge', { charge: 0.1 * r }); } } } },
  U139: { needs: s => charging(s) && s.gens.some(g => g.hp > 0 && twin(s, g)), stats: { charge: (s, c, r) => (c?.gen && twin(s, c.gen) ? 0.08 * r : 0) } },
  U140: { needs: s => charging(s) && s.gens.length > 1, stats: { charge: (s, c) => (c?.gen?.hp > 0 && s.gens.length > 1 && alive(s).length === 1 ? 2 : 0) } },
  U141: { needs: s => charging(s), on: { income: (s, c, r) => { if (!s.lostToday) c.gained += r; } } },
  U142: { needs: s => s.secondaries?.length > 0, stats: { secondaryEnergy: -0.1 } },
  U143: { needs: s => daily(s) && (charging(s) || s.forecast() >= s.rules.chargeTarget), on: { dayEnd: s => { const v = Math.round((s.overflow ?? 0) * 50); if (v > 0) { s.credits += v; s.emit('jackpot', { credits: v, kind: 'overflow' }); } } } },
  U144: { needs: s => s.gens.some(g => g.id === 'GEN04' && g.hp > 0), stats: { genHp: (s, c, r) => (c?.gen?.id === 'GEN04' ? 0.25 * r : 0) }, on: taken('U144', refreshGens) },
  U145: { needs: s => s.gens.some(g => g.id === 'GEN05' && g.hp > 0) },
  U146: { needs: s => seen(s, 'outage') || s.rules.events && !s.rules.calendar, stats: { outage: -0.5 } },
  U147: { needs: s => superable(s), stats: { superPower: 0.25 } },
  U148: { needs: s => charging(s), stats: { charge: (s, c) => (c?.gen && dual(s) === c.gen ? 0.5 : 0) } },
  U149: { needs: s => charging(s), on: { income: (s, c) => { c.gained = Math.max(6, c.gained); } } },
  U150: { needs: s => charging(s), stats: { launchEarly: 10 } }
};
