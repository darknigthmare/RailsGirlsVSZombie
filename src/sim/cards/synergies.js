// U176–U200 — Synergies.
import { K, alive, every, freeze, gap, heal, isSkill, mending, nearest, onBeat, seen, targetable } from './tools.js';
import { sources } from './elements.js';
import { hasDrones } from '../drones.js';
const burning = s => s.foes.reduce((n, f) => n + (f.burn ? 1 : 0), 0);
export default {
  U176: { stats: { skillCooldown: -0.08 } },
  U177: { stats: { signaturePower: 0.15, signatureDuration: 0.15 } },
  U178: { on: { skill: s => { if (s.combatRandom() < 0.2) s.active.cooldown = Math.min(s.active.cooldown, s.active.left + 0.1); } } },
  U179: { stats: { comboTime: 0.5 } },
  U180: { needs: s => !!s.partner && !s.config.duoLocked, stats: { duoGain: 0.2 } },
  U181: { needs: s => mending(s), on: { signature: s => { for (const g of alive(s)) heal(s, g, g.max * 0.1); } } },
  U182: { stats: { crit: (s, c) => (isSkill(c) ? 0.25 : 0) }, say: () => 'Compétences : +25 % de chances de critique' },
  U183: { needs: s => !!s.base.element, on: { skill: (s, { input }) => { const p = input?.ground ?? nearest(targetable(s), s.pilot); if (p) for (const f of s.inRadius(p.x, p.z, 5)) s.element(f, s.base.element, { source: 'card' }); }, hit: (s, c) => { if (c.source === 'skill' && !c.element) s.element(c.foe, s.base.element, { source: 'card' }); } } },
  U184: { needs: hasDrones, stats: { drones: 0.2 } },
  U185: { needs: s => ['Rebecca', 'Freya', 'Mei', 'Iris', 'Aurora', 'Carmen'].includes(s.hero) || ['U078', 'U125', 'U022'].some(id => s.rank(id)) || !!s.partner, stats: { supportTime: 0.1 } },
  U186: { on: { kill: s => { if (s.combo && s.combo % 100 === 0) s.active.cooldown = 0; } } },
  U187: { stats: { skillPower: s => (onBeat(s) ? 0.25 : 0), skillDuration: s => (onBeat(s) ? 0.25 : 0) } },
  U188: { needs: s => s.rank('U106') || s.rank('U125') || s.hero === 'Carmen', on: { dash: s => s.buff('U188', 3, { id: 'U188', stats: { damage: 0.15 } }) } },
  U189: { stats: { damage: s => (s.pilot.hp < s.pilot.max * 0.4 ? 0.2 : 0) } },
  U190: { needs: s => s.base.family === 'Énergie' || hasDrones(s), stats: { heat: s => (s.base.family === 'Énergie' || hasDrones(s) ? -0.15 : 0) } },
  U191: { needs: s => sources(s).has('Glace'), on: { kill: (s, c) => { const f = c.foe; if (!((f.frozenUntil ?? 0) > s.time || f.frozen > 0 || (f.slow > 0 && f.slowBy >= 0.4 && f.marks?.Glace))) return; targetable(s).filter(o => o !== f && gap(o, f) < 4).sort((a, b) => gap(a, f) - gap(b, f)).slice(0, 2).forEach(o => freeze(s, o, 1)); } } },
  U192: { needs: s => sources(s).has('Feu'), stats: { damage: s => (burning(s) >= 3 ? 0.15 : 0) } },
  U193: { needs: s => sources(s).has('Électricité'), on: { arc: s => { s.energy = Math.min(100, s.energy + 1); } } },
  U194: { needs: s => mending(s) && sources(s).has('Corrosion'), on: { step: (s, { dt }) => { if (!every(s, 'U194', 0.5, dt)) return; const f = targetable(s).find(o => o.marks?.Corrosion > 0), g = f && nearest(alive(s).filter(o => o.hp < o.max), f); if (g) heal(s, g, 1); } } },
  U195: { needs: s => seen(s, 'cast') && (sources(s).has('Sonique') || s.rank('U021') || s.gens.some(g => g.id === 'GEN08')), on: { interrupt: s => { s.active.cooldown = Math.max(0, s.active.cooldown - 2); } } },
  U196: { needs: s => s.gens.some(g => g.hp > 0 && ['GEN05', 'GEN06', 'GEN07', 'GEN08'].includes(g.id)), stats: { install: 0.2 } },
  U197: { needs: s => s.rank('U078') > 0 || s.hero === 'Rebecca' || s.armor === 'ARM08' || ['Rebecca', 'Sasha'].includes(s.partner), stats: { shield: 0.25 } },
  U198: { needs: s => !!s.partner && !s.config.duoLocked, on: { signature: s => { s.duo = Math.min(100, s.duo + 50); } } },
  U199: { stats: { caps: 0.1 } },
  U200: { on: { dayStart: s => { const k = s.kit.signature; s.signature = k.seconds * (1 + s.sum('signatureDuration')); K(s).free = true; k.start?.(s, {}); K(s).free = false; s.emit('signature', { name: k.name, hero: s.hero }); } } }
};
