// Événements de journée EVH01..EVH10 : annoncés la veille, un seul par jour, jamais avant le jour 5.
// { start(s), step(s, dt), end(s), effects }. L'état du jour vit dans s.happening.
import { bible } from './core.js';
import { INFECTED } from './infected.js';
import { WEATHER_EFFECTS } from './weather.js';
import { add, addAlly, dropProp, keepOff, mutate, notice, prop, removeAlly, spot, swap, thin } from './modes/tools.js';

const later = (s, share, run) => s.happening.plan.push({ at: s.left * share, run });
const EVENTS = {
  // Brouillard : le projecteur se rallume d'un tir et découpe la brume 20 s.
  EVH01: { sky: 'MET06', start(s) {
    for (const u of [-0.55, 0.55]) lamp(s, u);
    // Classic Siege : les deux projecteurs sont déjà allumés, et le restent la moitié du jour (D193).
    if (s.rules.calendar) s.lights = s.happening.lamps.map(p => ({ x: p.x, z: p.z - 11, r: 9, left: s.left * 0.5 }));
  } },
  // Panne : la horde sent le trou. S'il garde 70 % de l'intégrité qu'il avait, le générateur repart sans perte.
  EVH02: { start(s) { later(s, 0.25, () => {
    const alive = s.gens.filter(g => g.hp > 0); if (!alive.length) return; const g = alive[Math.floor(s.weatherRandom() * alive.length)];
    s.disableGen(g, 15); s.happening.outage = { gen: g, hp: g.hp, left: g.off, failed: false }; notice(s, 'Panne locale', 'Défendez-le, il peut repartir', { x: g.x, z: g.z }); for (const f of s.foes) f.target = null;
  }); }, step(s, dt) {
    const o = s.happening.outage; if (!o || o.done) return; o.left -= dt; if (o.left > 0) return; o.done = true; o.failed = o.gen.hp < o.hp * 0.7;
    for (const f of s.foes) f.target = null; notice(s, o.failed ? 'Générateur affaibli' : 'Courant rétabli', o.failed ? 'Pas de charge ce soir' : '');
  }, effects: [{ id: 'EVH02', stats: { lure: (s, c) => { const o = s.happening?.outage; return o && !o.done && c?.gen === o.gen ? -0.5 : 0; }, charge: (s, c) => (s.happening?.outage?.failed && c?.gen === s.happening.outage.gen ? -10 : 0) } }] },
  EVH03: { start(s) { swap(s, 0.3, ['Z002'], { pack: 5 }); } },
  // Élite : une seule, au milieu du pic. Prime doublée.
  EVH04: { start(s) {
    const elites = Object.values(INFECTED).filter(z => z.tags.includes('Élites') && z.cost <= Math.max(12, 6 + s.day)).map(z => z.id);
    add(s, elites[Math.floor(s.hordeRandom() * elites.length)], 1, s.left * 0.45, { bounty: true });
  }, step(s) { const h = s.happening, f = !h.told && s.foes.find(o => o.bounty); if (f) { h.told = true; notice(s, f.name, 'Prime doublée', { x: f.x, z: f.z }); } }, effects: [{ id: 'EVH04', stats: { credits: (s, c) => (c?.foe?.bounty ? 1 : 0) } }] },
  EVH05: { sky: 'MET04' },
  // Blackout : on ne voit que les yeux. Les viser paie davantage.
  EVH06: { start(s) { s.sight = 12; s.eyes = true; }, end(s) { s.sight = undefined; s.eyes = false; }, effects: [{ id: 'EVH06', stats: { headMult: 0.25 } }] },
  EVH07: { start(s) { later(s, 0.15, () => {
    const at = spot(s, s.weatherRandom() - 0.5, 0.18); s.happening.crate = addAlly(s, { kind: 'caisse', name: 'Ravitaillement', ...at, hp: 130, r: 0.7, h: 1 }); s.happening.hold = 20; notice(s, 'Ravitaillement', 'À garder 20 s', at);
  }); }, step(s, dt) {
    const h = s.happening, c = h.crate; if (!c) return;
    if (c.hp <= 0) { h.crate = null; removeAlly(s, c); notice(s, 'Caisse perdue'); } else if ((h.hold -= dt) <= 0) { h.crate = null; s.credits += 200; s.earned = (s.earned ?? 0) + 200; removeAlly(s, c, true); notice(s, '+200 crédits', 'Ravitaillement sauvé'); if (s.config.crate !== false && s.lootRandom() < 0.1) s.dropChest(c.x, c.z, 'ravitaillement'); }
  }, end(s) { if (s.happening.crate) removeAlly(s, s.happening.crate); } },
  EVH08: { start(s) { mutate(s, 0.25); } },
  // Rail bloqué : la moitié opposée à la pilote, 25 s ou jusqu'à la destruction de l'épave.
  EVH09: { start(s) { later(s, 0.3, () => {
    const t = s.track, mid = (t.min + t.max) / 2, right = s.pilot.u < mid, u = mid + (right ? 1 : -1) * (t.max - t.min) * 0.16, a = t.at(u), fx = -Math.sin(a.yaw ?? 0), fz = -Math.cos(a.yaw ?? 0);
    const block = { track: s.pilot.track, from: right ? mid + 0.5 : t.min - 1, to: right ? t.max + 1 : mid - 0.5, left: 25 }; notice(s, 'Rail bloqué', 'Tirez sur l’épave', { x: a.x, z: a.z ?? 0 });
    block.wreck = prop(s, { id: 'epave', kind: 'epave', label: 'Épave', x: a.x + fx * 2.4, y: (a.y ?? 0) + 1, z: (a.z ?? 0) + fz * 2.4, r: 1.2, hp: 1600, on: () => { block.left = 0; notice(s, 'Rail dégagé'); } }); s.happening.block = block; s.railBlock = block;
  }); }, step(s, dt) { const b = s.happening.block; if (!b) return; if ((b.left -= dt) <= 0) { dropProp(s, b.wreck); s.happening.block = s.railBlock = null; return; } keepOff(s, b); },
  end(s) { const b = s.happening.block; if (b) dropProp(s, b.wreck); s.happening.block = s.railBlock = null; } },
  EVH10: { start(s) { thin(s, 0.3); }, effects: [{ id: 'EVH10', on: { income: (s, c) => { c.credits *= 0.7; } } }] }
};
function lamp(s, u) {
  const at = spot(s, u, 0.12); s.happening.lamps ??= [];
  s.happening.lamps.push(prop(s, { id: 'projecteur', kind: 'projecteur', label: 'Projecteur', ...at, y: 2, r: 0.6, hp: 40, on: () => { (s.lights ??= []).push({ x: at.x, z: at.z - 11, r: 9, left: 20 }); notice(s, 'Projecteur allumé'); s.happening?.plan.push({ at: s.dayTime + 20, run: () => lamp(s, u) }); } }));
}

export const DAY_EVENTS = Object.fromEntries(Object.values(bible.dayEvents).map(e => {
  const own = EVENTS[e.id], rain = own.sky && WEATHER_EFFECTS[own.sky];
  return [e.id, { ...e, major: e.weight === 'Majeur', sky: own.sky,
    start(s) { s.happening = { id: e.id, plan: [] }; own.start?.(s); },
    step(s, dt) { const h = s.happening; if (!h) return; for (const p of h.plan.filter(p => s.dayTime >= p.at && s.phase === 'combat')) { h.plan.splice(h.plan.indexOf(p), 1); p.run(); } own.step?.(s, dt); },
    end(s) { own.end?.(s); for (const p of s.happening?.lamps ?? []) dropProp(s, p); s.lights = []; },
    // Météo imposée : si les règles de météo sont actives, elles portent déjà l'effet. Jamais de cumul.
    effects: own.effects ?? (rain?.stats ? [{ id: e.id, stats: Object.fromEntries(Object.entries(rain.stats).map(([k, f]) => [k, (s, c, r) => (s.rules.weather ? 0 : f(s, c, r))])) }] : []) }];
}));

// Tirage de la veille. Jour 5 : mineur. Jour 8 : majeur. Les autres jours, deux fois sur trois.
export function rollDayEvent(s, day) {
  s.happening = null; const forced = s.rules.forcedEvent?.(day, s); if (forced !== undefined) return impose(s, forced);
  if (day < 5 || day > s.lastDay || s.rules.calendar && !s.rules.calendar.includes(day)) return null; const roll = s.weatherRandom(), kind = s.weatherRandom(), which = s.weatherRandom(), sky = bible.maps[s.map.id]?.weather ?? [];
  if (day !== 5 && day !== 8 && roll > 0.66) return null; const major = day === 8 || (day !== 5 && kind < 0.4);
  const list = Object.values(DAY_EVENTS).filter(e => e.major === major && e.id !== s.dayEvent && (!e.sky || sky.includes(e.sky)));
  return impose(s, list[Math.floor(which * list.length)].id);
}
function impose(s, id) { if (DAY_EVENTS[id]?.sky) s.nextWeather = DAY_EVENTS[id].sky; return id; }
