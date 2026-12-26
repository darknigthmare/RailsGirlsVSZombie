// Les 60 évolutions des armes alternatives. Même forme que evolutions.js ; les réglages (tune) sont lus par alternatefire.js.
import { BPM } from '../cards/tools.js';
import { addSample } from './evolutions.js';
import { ammo } from './alternatefire.js';
import { distract, isElite, mine, near, stagger } from './tools.js';

const E = {}, e = (id, a, b, c) => { E[`${id}-E01`] = a; E[`${id}-E02`] = b; E[`${id}-E03`] = c; }, on = more => ({ tune: () => more });
e('W101', on({ every: 5 }), on({ spot: true }), { on: { kill: (s, c) => { if (c.source === 'ricochet') ammo(s, 6); } } });
e('W102', { tune: w => ({ back: w.back * 1.6 }) }, on({ pin: 2 }), on({ refund: true }));
e('W103', on({ stings: 4 }), on({ silence: 2.5 }), on({ dock: 4 }));
e('W104', on({ crown: 0.6 }), on({ decree: 0.45 }), on({ budget: true }));
e('W105', on({ stack: 3 }), on({ bolted: true }), on({ scrap: 60 }));
e('W106', on({ surprise: 0.8 }), { on: { kill: (s, c) => { if (!mine(c)) return; for (const f of near(s, c.foe.x, c.foe.z, 6, c.foe)) distract(s, f, 3); } } },
  { on: { kill: (s, c) => { if (mine(c) && c.foe.ambushed === s.time) ammo(s, 1); } } });
e('W107', { tune: w => ({ poolDps: w.poolDps * 2, etch: w.etch * 2 }) }, on({ mire: 0.45 }), { stats: { scrap: 0.5 } });
e('W108', { tune: w => ({ fuelEach: w.fuelEach * 2 }) }, on({ vacuum: true }), on({ chill: 3 }));
e('W109', on({ jolt: 0.6 }), on({ tourniquet: true }), { on: { kill: (s, c) => { if (!mine(c)) return; const g = s.gens.filter(g => g.hp > 0 && g.hp < g.max).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (!g) return; s.healGen(g, 2);
  s.emit('alt', { kind: 'graft', weapon: 'W109', foe: c.foe, to: { x: g.x, y: 1, z: g.z } }); } } });
e('W110', on({ knockout: 3 }), { tune: () => ({ push: 0.18, touch: [(s, c) => stagger(s, c.foe, 0.5, 1.5)] }) }, on({ rest: 14 }));
e('W111', on({ onBeat: 0.6 }), on({ crowd: true }), { on: { shot: (s, c) => { const b = 60 / (s.config.bpm ?? BPM), off = s.time % b; if (Math.min(off, b - off) < 0.11) c.heat = 0; } } });
e('W112', { tune: w => ({ bloom: w.bloom * 1.5 }) }, on({ briar: true }), on({ nectar: true }));
e('W113', on({ count: 6 }), { tune: () => ({ touch: [(s, c) => stagger(s, c.foe, 1.1, 1.5)] }) }, on({ recallLine: true }));
e('W114', { tune: w => ({ back: w.back * 1.6 }) }, on({ rime: true }), on({ caught: 12 }));
e('W115', { tune: w => ({ bites: w.bites + 1 }) }, { tune: w => ({ shove: w.shove * 2.5, blinds: true }) }, on({ mirage: true }));
e('W116', on({ doseMax: 0.55 }), on({ slowBy: 0.45, slowFor: 2 }), { on: { kill: (s, c) => { if (mine(c) && isElite(c.foe)) addSample(s, c.foe, 1); } } });
e('W117', on({ second: 0.35 }), { tune: () => ({ low: true, touch: [(s, c) => stagger(s, c.foe, 0.9, 1.5)] }) }, on({ drop: true }));
e('W118', on({ pellets: 7 }), on({ mirror: true }), on({ silk: true }));
e('W119', { on: { hit: (s, c) => { if (mine(c) && c.foe.plate > 0) c.value *= 2.5; } }, stats: { plateDamage: 1 } }, on({ returns: 0.35 }), on({ gate: true }));
e('W120', on({ crystals: 5 }), on({ refract: true }), { stats: { cooling: s => 0.15 * (s.gun.mem?.crystals?.length ?? 0) }, on: { shot: (s, c) => { c.heat *= 1 - 0.08 * (s.gun.mem?.crystals?.length ?? 0); } } });
export const ALT_EVOLUTIONS = E;
