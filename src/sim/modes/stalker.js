// Stalker Prime, boss du chapitre 8 : variante de Z076 (page 07). Invisible, l'arène est noire ; on le repère au battement de cœur et à la lumière.
import { INFECTED } from '../infected.js';
import { clamp } from '../core.js';

export const STALKER = 'Z076P';
export const stalkerPrime = {
  id: STALKER, name: 'Stalker Prime', look: 'Z076', hp: 12000, arena: 'M008', phases: ['Le battement', 'La meute d’ombres', 'À nu'], ask: 'Écouter, puis éclairer', shape: { h: 2.2, r: 0.42, head: 0.17 },
  setup(s, b) { Object.assign(b, { x: 0, z: -26, state: 'stalk', hidden: true, beat: 1, turn: 1 }); },
  step(s, b, dt) {
    const set = state => { b.state = state; b.t = 0; b.open = state === 'stuck'; s.emit('bossState', { state, side: b.side }); }, pace = b.slow > 0 ? 0.8 : 1;
    if (b.stage < 2 && b.hp / b.max <= [0.6, 0.25][b.stage]) { b.stage++; s.healPilot(34); s.emit('bossStage', { stage: b.stage }); if (b.stage === 1) for (const x of [-7, 0, 7]) s.spawn('Z003', x, -26, { hp: INFECTED.Z003.hp, free: true }); set('stalk'); }
    // Une lumière proche le trahit ; à la dernière phase, il saigne trop pour disparaître longtemps.
    const lit = (s.lights ?? []).some(l => Math.hypot(l.x - b.x, l.z - b.z) < l.r) || (s.site?.flares ?? []).some(l => Math.hypot(l.x - b.x, l.z - b.z) < 11);
    b.hidden = b.state === 'stalk' && !lit && !(b.stage === 2 && b.t % 2.4 < 1);
    if ((b.beat -= dt) <= 0) { const d = Math.hypot(b.x - s.pilot.x, b.z - s.pilot.z); b.beat = clamp(d / 22, 0.35, 1.3); s.emit('heartbeat', { x: b.x, z: b.z, near: 1 - clamp(d / 34, 0, 1) }); if (!b.y) s.emit('puddle', { x: b.x, z: b.z }); }
    if (b.state === 'stalk') {
      const a = b.t * 0.55 * pace * b.turn + b.side, x = Math.sin(a) * 12, z = -17 + Math.cos(a) * 6; b.x += (x - b.x) * Math.min(1, dt * 2.2); b.z += (z - b.z) * Math.min(1, dt * 2.2); b.heading = Math.atan2(s.pilot.x - b.x, s.pilot.z - b.z);
      if (b.t > (b.stage === 2 ? 3.2 : 4.6)) { const gens = s.gens.filter(g => g.hp > 0); b.goal = gens.length && s.hordeRandom() < 0.55 ? gens[Math.floor(s.hordeRandom() * gens.length)] : { x: s.pilot.x, z: s.pilot.z, rail: true }; b.turn = -b.turn; b.side = s.pilot.x >= 0 ? 1 : -1; s.telegraph({ kind: 'claw', x: b.goal.x, z: b.goal.z, r: 2.4, seconds: 1.3, run: () => { if (b.hp <= 0) return; s.emit('slam', { x: b.goal.x, z: b.goal.z }); if (!b.goal.rail) s.hurtGen(b.goal, 45, b); else if (Math.hypot(s.pilot.x - b.goal.x, s.pilot.z - b.goal.z) < 2.4) s.hurtPilot(28, b); } }); set('raise'); }
    } else if (b.state === 'raise') { const dz = b.goal.z - (b.goal.rail ? 5 : 2) - b.z, dx = b.goal.x - b.x, k = Math.min(1, dt * 3.4); b.x += dx * k; b.z += dz * k; if (b.t > 1.3) set('stuck'); }
    else if (b.state === 'stuck' && b.t > (b.stage === 2 ? 3.4 : 4)) set('stalk');
  }
};
