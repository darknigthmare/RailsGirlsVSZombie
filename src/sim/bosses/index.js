// Boss : { shape?, hp?, setup(s, b), step(s, b, dt), hit?(s, b, ctx), death?(s, b), aim?(s, b), memory?(s, b) }. ctx.value est modifiable ; b.open = fenêtre de pleins dégâts (géré par le moteur).
import { bible, data } from '../core.js';
import { B001 } from './executioner.js';
import * as brutes from './brutes.js';
import * as beasts from './beasts.js';
import * as nests from './nests.js';
import * as machines from './machines.js';
import * as titans from './titans.js';
import { sideRail, pilotSide, strike, seep, reshape, defaultAim, motion } from './kit.js';
import { linkMemories } from './titans.js';
import { endDuties, stepDuties } from './coop.js';

const RULES = { ...brutes, ...beasts, ...nests, ...machines, ...titans, B001: { ...B001, limits: [0.6, 0.25, 0], memory: (s, b) => strike(s, b,
  { kind: 'wave', ...sideRail(s, pilotSide(s)), hurt: 28, seconds: 2.4 }) } };
linkMemories(RULES);
// PV : 30 000 au chapitre 1, +3 000 par chapitre, +40 % par joueur de plus. Omega : 100 000 sur quatre phases. Stalker Prime : 12 000.
export function bossHp(id, { chapter = 1, players = 1 } = {}) { const base = id === 'B030' ? 100000 : id === 'Z076P' ? 12000 : data.boss.hp + 3000 * (Math.max(1, chapter) - 1);
  return Math.round(base * (1 + 0.4 * (Math.max(1, players) - 1))); }

// Enrage : annoncé trente secondes avant la fin, puis l'arène se referme par les deux bouts du rail.
const WARN = 30;
function enrage(s, b) {
  const left = s.rules.enrage - s.bossTime; if (left > WARN) return;
  if (!b.enrage) { b.enrage = 1e-6; s.emit('bossEnrage', { seconds: left, foe: b }); return; }
  b.enrage = Math.min(1, 1 - left / WARN);
  if (b.enrage > 0.35) { const k = 1.02 - 0.8 * (b.enrage - 0.35); b.walls ??= [-1, 1].map(() => seep(s, { uid: 'enrage' }, 'enrage', 2, 2.1, 10)); reshape(s, b.walls[0], -1.2, -k);
    reshape(s, b.walls[1], k, 1.2); }
}
function wrap(id, info, def) {
  return {
    ...info, ...def, id, name: info.name, hp: bossHp(id), aim: def.aim ?? defaultAim,
    setup(s, b) {
      b.age = 0; def.setup.call(this, s, b); const phase = Math.min(s.config.bossPhase ?? 1, def.limits.length);
      // Entraînement : la phase demandée commence dès la première image, par la même porte qu'en combat.
      if (phase > 1) { b.stage = phase - 2; b.hp = b.max * def.limits[phase - 2]; }
    },
    death(s, b) { s.zones = s.zones.filter(z => z.owner !== 'enrage'); endDuties(s, b); def.death?.call(this, s, b); },
    step(s, b, dt) { enrage(s, b); stepDuties(s, b, dt); if (!(b.hp > 0 && s.fighting)) return; const { x, y = 0, z } = b; def.step.call(this, s, b, dt); b.drift = motion(b, x, y, z, dt); }
  };
}
const NAMES = { ...bible.bosses, Z076P: { id: 'Z076P', name: 'Stalker Prime', arena: 'M008', of: 'Z076', phases: ['Traque dans le noir', 'Leurres et flaques',
  'Blessé, il attaque deux fois'], ask: 'L’écouter, l’éclairer' } };
export const BOSSES = Object.fromEntries(Object.entries(NAMES).map(([id, info]) => [id, wrap(id, info, RULES[id] ?? RULES.B001)]));
