// U101–U125 — Mobilité.
import { K, gap, moving, seen, strike, targetable } from './tools.js';
const canDash = s => s.rank('U106') || s.hero === 'Carmen' || s.rank('U125');
const links = s => s.map.links ?? [];
const climbs = s => links(s).some(l => { const a = s.map.tracks[l.track]?.at(l.u), b = s.map.tracks[l.to]?.at(l.toU); return a && b && Math.abs((a.y ?? 0) - (b.y ?? 0)) > 1; });
const flat = s => links(s).some(l => { const a = s.map.tracks[l.track]?.at(l.u), b = s.map.tracks[l.to]?.at(l.toU); return a && b && Math.abs((a.y ?? 0) - (b.y ?? 0)) <= 1; });
export default {
  U101: { stats: { railSpeed: 0.08 } },
  U102: { stats: { railAccel: 0.25 } },
  U103: { stats: { railBrake: 0.25 } },
  U104: { gun: 1, needs: s => s.base.spread > 0, stats: { moveSpread: -0.2 } },
  U105: { needs: flat },
  U106: { say: r => `Esquive de 4 m (Maj), recharge ${16 - 4 * r} s` },
  U107: { needs: s => s.rank('U106') > 0 },
  U108: { needs: canDash },
  U109: { needs: s => seen(s, 'hostile') || seen(s, 'jam'), on: { pilotHit: (s, c) => { if (c.from?.hostile) c.value = 0; }, step: s => { if (s.railJam > 0.6) s.railJam = 0; } } },
  U110: { gun: 1, needs: s => s.base.spread > 0, stats: { recoil: -0.15 } },
  U111: { gun: 1, stats: { damage: (s, c, r) => (moving(s) ? 0.06 * r : 0) } },
  U112: { gun: 1, on: { step: s => { const k = K(s), way = moving(s) ? Math.sign(s.pilot.v) : 0; if (way && k.way && way !== k.way) k.drift = 3; if (way) k.way = way; }, hit: (s, c) => { const k = K(s); if (k.drift > 0 && c.source === 'main') { k.drift--; if (!c.critical) { c.critical = true; c.value *= 2 + s.sum('critDamage', c); } } } } },
  U113: { gun: 1, stats: { damage: s => Math.min(0.2, 0.02 * (K(s).run ?? 0)) }, on: { step: (s, { dt }) => { const k = K(s); k.run = moving(s) ? (k.run ?? 0) + Math.abs(s.pilot.v) * dt : s.pilot.still > 0.15 ? 0 : k.run ?? 0; } } },
  U114: { stats: { noGrip: (s, c, r) => (s.combatRandom() < 0.2 * r ? 1 : 0) } },
  U115: { needs: s => seen(s, 'jam') || s.rules.events && !s.rules.calendar, on: { step: (s, { dt }) => { if (s.railJam > 0) s.railJam = Math.max(0, s.railJam - dt); for (const p of s.props) if (/wreck|epave|barrier|rail/.test(p.kind ?? '') && p.hp > 0 && gap(p, s.pilot) < 6) s.hitProp(p, 12 * dt); } } },
  U116: { needs: climbs },
  U117: { on: { step: (s, { input }) => { const m = input.move ?? 0, v = s.pilot.v; if (m && v && Math.sign(m) !== Math.sign(v) && !(s.railJam > 0)) s.pilot.v = s.railSpeed * m; } } },
  U118: { gun: 1, stats: { cooling: (s, c, r) => (moving(s) ? 0.15 * r : 0) } },
  U119: { needs: s => seen(s, 'shots'), stats: { evade: (s, c, r) => (moving(s) ? 0.15 * r : 0) } },
  U120: { on: { step: (s, c, r) => { for (const q of s.queue) { if (q.at > s.dayTime + r) break; if (!q.told) { q.told = true; s.emit('incoming', { id: q.id, x: q.x, z: q.z, seconds: q.at - s.dayTime }); } } } } },
  U121: { on: { step: (s, c, r) => { if (moving(s)) for (const f of targetable(s)) if ((f.aboard || gap(f, s.pilot) < 1.4 + f.r) && !(f.bumped > s.time)) { f.bumped = s.time + 1; strike(s, f, 60 * r); } } } },
  U122: { gun: 1, needs: s => !s.rank('U050'), stats: { reload: (s, c, r) => (moving(s) ? -0.15 * r : 0) } },
  U123: { gun: 1, needs: s => s.base.spread > 0, stats: { moveSpread: -1 } },
  U124: { stats: { railSpeed: s => (K(s).overdrive > s.time ? 0.3 : 0) }, on: { kill: s => { const k = K(s); k.overdrive = Math.min(s.time + 8, Math.max(k.overdrive ?? 0, s.time + 3) + 1); } } },
  U125: { on: { kill: s => { if (!s.fusions?.includes('F09')) return; const k = K(s); if ((k.wings = (k.wings ?? 0) + 1) >= 25) { k.wings = 0; s.flights = Math.min(2, (s.flights ?? 0) + 1); } } }, say: () => 'Une fois par jour, 6 s de survol sans chaleur (Maj, esquives épuisées)' }
};
