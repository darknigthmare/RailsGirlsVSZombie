// Effet permanent de l'arsenal : lit les fiches d'armes à l'impact, tient les charges, les compteurs et les tâches différées.
import { clamp } from '../core.js';
import { contact, releaseLance } from './fire.js';
import { tend } from './alternatefire.js';
import { addSample } from './evolutions.js';
import { aimPoint, isElite, isMutant, mine } from './tools.js';
import { reactionBonus } from '../elements.js';

const yaw = d => Math.atan2(d.x, -d.z);
export const ARSENAL = { id: 'ARSENAL',
  stats: { damage: (s, c) => (c?.foe ? (c.source === 'reaction' ? 0 : reactionBonus(s, c.foe)) + (c.foe.traced > 0 ? 0.12 : 0) : 0) },
  on: {
    hit(s, c) {
      const f = c.foe; s.gun?.blastSet?.add(f); contact(s, c);
      if (c.source !== 'reaction' && f.brittle > 0 && c.value > 0) f.brittle = 0;
      if (f.fragile > 0 && f.hp <= f.max * 0.5) { if (c.zone === 'arm') f.armHp = 0; if (c.zone === 'leg') f.legHp = 0; }
      // Cibles liées : la moitié du coup passe à l'autre.
      if (f.tether && mine(c)) { const o = f.tether; if (!(f.tied > 0) || o.hp <= 0) f.tether = null; else s.hurt(o, c.value * 0.4, { source: 'lien' }); }
    },
    kill(s, c) { if (isElite(c.foe)) addSample(s, c.foe, 1 + s.sum('samples')); else if (isMutant(c.foe) && s.sum('samples') > 0) addSample(s, c.foe, 0.25);
      if (c.foe.armored || c.foe.tags?.includes('Hybrides')) s.stats.scrap = (s.stats.scrap ?? 0) + 1 + s.sum('scrap'); },
    genHit(s, c) { if (c.gen.guard > 0) c.value *= 0.1; },
    dayStart(s) { s.delayed = []; s.gun.mem = {}; s.gun.lance = null; },
    bossStart(s) { s.delayed = []; s.gun.lance = null; },
    reloaded(s) { if (s.gun.mem && !(s.base.rampCap > 1)) s.gun.mem.run = 0; },
    shot(s) { const m = s.gun.mem ??= {}; m.rested = s.time - (m.last ?? -9) > s.interval * 1.7; m.last = s.time; m.run = (m.run ?? 0) + 1; },
    step(s, { dt, input }) {
      const g = s.gun; s.precise = !!input.precise;
      if (input.aim) { const y = yaw(input.aim.d); g.sweep = (g.sweep ?? 0) * Math.exp(-dt * 6) + Math.abs(Math.atan2(Math.sin(y - (g.yaw ?? y)), Math.cos(y - (g.yaw ?? y)))) / dt * Math.min(1,
        dt * 6); g.yaw = y; s.aimRay = input.aim; s.aimPoint = aimPoint(s, input.aim); }
      g.spin = clamp((g.spin ?? 0) + (g.firing > 0 ? dt * 3 : -dt), 0, 1); if (!g.firing && g.mem && s.time - (g.mem.last ?? 0) > 0.6) g.mem.run = 0;
      g.landing = s.sum('landing') > 0 && s.aimPoint ? { x: s.aimPoint.x, z: s.aimPoint.z, r: (s.base.radius ?? 1) * (1 + s.sum('blast')) } : null;
      if (g.lance) { g.lance.t += dt; const most = s.base.over ? s.base.hold : s.base.full; if (!input.fire || g.lance.t >= most) releaseLance(s, input.aim ?? s.aimRay); }
      g.pulled = !!input.fire; tend(s); for (const o of s.gens) if (o.guard > 0) o.guard -= dt;
      if (s.delayed?.length) { const ripe = []; s.delayed = s.delayed.filter(o => (o.t -= dt) > 0 || (ripe.push(o), false)); for (const o of ripe) if (s.fighting) o.run(); }
    }
  } };
