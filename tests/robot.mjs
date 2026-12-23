// Robot commun aux essais de boss. Cerveaux : 'juste' respecte la mécanique (def.aim), 'naif' vise toujours le corps du boss, 'oisif' ne fait rien.
import { Siege, STEP } from '../src/sim/siege.js';
import { BOSSES } from '../src/sim/bosses/index.js';
import { aimPoint, inDanger } from '../src/sim/bosses/kit.js';

const eye = s => { const { x, y, z, yaw } = s.pilot; return { x: x + Math.sin(yaw) * 3.8, y: y + 2.4, z: z + Math.cos(yaw) * 3.8 }; };
// Place sûre la plus proche, avec une marge pour la taille de la plateforme.
function dodge(s, wish) {
  const p = s.pilot, t = s.track, bad = u => inDanger(s, u) || inDanger(s, u - 0.4) || inDanger(s, u + 0.4), inside = u => t.loop || (u >= t.min && u <= t.max);
  const from = wish ?? p.u; if (!bad(from)) return wish === undefined ? 0 : Math.abs(from - p.u) > 0.4 ? Math.sign(from - p.u) : 0;
  for (let k = 0.4; k < 30; k += 0.4) for (const e of [Math.sign(p.v) || 1, -(Math.sign(p.v) || 1)]) { const u = p.u + e * k; if (inside(u) && !bad(u)) return e; } return 0;
}
export function start(id, { seed = 1, map = 'M001', crisis = '0', weapon = 'W001', power = 3, cooling = 2, ...more } = {}) {
  const s = new Siege({ seed, map, crisis, weapon, boss: id, ...more }); Object.assign(s.modules, { power, cooling }); s.gun.ammo = s.magazine; s.startBoss(id); return s;
}
export function duel(id, { brain = 'juste', watch, seconds = 200, verbose, dodging = true, ...config } = {}) {
  const s = start(id, config), stages = [], states = new Set(), def = BOSSES[id]; let log = '', look = null;
  for (let t = 0; t < seconds && s.fighting; t += STEP) {
    const b = s.boss, target = brain === 'juste' ? def.aim(s, b) : brain === 'naif' ? (b.untouchable ? { foe: s.foes.find(f => !f.untouchable) ?? b } : { foe: b,
      part: b.parts?.find(p => p.id === 'chest' && !p.off) }) : null;
    let aim = null; if (target) {
      const o = eye(s), f = target.foe, p = target.head && f && !target.part ? { x: f.x, y: (f.y ?? 0) + f.h - f.head, z: f.z } : f?.crawl && !target.part ? { x: f.x, y: 0.4,
        z: f.z } : aimPoint(s, target), v = { x: p.x - o.x, y: p.y - o.y, z: p.z - o.z }, l = Math.hypot(v.x, v.y, v.z); const d = { x: v.x / l, y: v.y / l, z: v.z / l };
      // Une vraie main : la visée tourne au plus à 1,4 rad/s et ne tire qu'une fois sur la cible.
      if (look) { const a = Math.acos(Math.min(1, look.x * d.x + look.y * d.y + look.z * d.z)), k = Math.min(1, 1.4 * STEP / (a || 1)), n = { x: look.x + (d.x - look.x) * k,
        y: look.y + (d.y - look.y) * k, z: look.z + (d.z - look.z) * k }, m = Math.hypot(n.x, n.y, n.z); look = { x: n.x / m, y: n.y / m, z: n.z / m }; } else look = d;
      if (look.x * d.x + look.y * d.y + look.z * d.z > 0.9996) aim = { o, d: look };
    }
    const wish = brain === 'juste' ? def.stand?.(s, b) : undefined;
    s.step(STEP, { move: brain === 'oisif' || !dodging ? 0 : dodge(s, wish), fire: !!aim && s.gun.heat < 92, aim, skill: brain !== 'oisif', ground: aim && { x: b.x, z: b.z } });
    for (const e of s.drain()) { if (e.type === 'bossStage') stages.push(s.bossTime); if (e.type === 'bossState') { states.add(e.state);
      if (verbose) log += `${s.bossTime.toFixed(1)} ${e.state}(${(b.hp / b.max * 100).toFixed(0)}) `; } if (verbose && e.type === 'pilotHit') log += `!${e.value.toFixed(0)} `; watch?.(s, e); }
  }
  if (verbose) console.log(log); return { s, stages, states };
}
// Aucun nombre invalide, nulle part dans l'état du combat.
export function sound(s) {
  const seen = new Set(), walk = (o, path, depth) => { if (typeof o === 'number') { if (Number.isNaN(o)) throw new Error('NaN : ' + path); return;
    } if (!o || typeof o !== 'object' || depth > 4 || seen.has(o) || o === s) return; seen.add(o); for (const [k, v] of Object.entries(o)) if (k !== 'def' && k !== 'queue') walk(v,
    `${path}.${k}`, depth + 1); };
  for (const k of ['boss', 'foes', 'props', 'zones', 'telegraphs', 'shotsInFlight', 'gens', 'pilot', 'gun', 'stats']) walk(s[k], k, 0); return true;
}
// Un duel surveillé : tout dégât infligé par le boss doit avoir été annoncé une seconde plus tôt, au bon endroit.
export function fairDuel(id, options = {}) {
  const told = [], faults = [], s0 = {}; let clock = 0;
  const r = duel(id, { ...options, watch(s, e) {
    if (!s0.ready) {
      s0.ready = true; const pilot = s.hurtPilot.bind(s), gen = s.hurtGen.bind(s), mine = f => f && (f.boss || f.uid === 'enrage'),
        ok = test => told.some(t => s.time - t.at >= 0.98 && s.time - t.at < 60 && test(t.e));
      s.hurtPilot = (v, f) => { if (mine(f) && f.uid !== 'enrage' && f.id !== 'B001' && !ok(e => e.rail)) faults.push(`${id} pilote ${s.boss.state} ${s.time.toFixed(1)}`); return pilot(v, f); };
      s.hurtGen = (g, v, f) => { if (mine(f) && f.id !== 'B001' && !ok(e => e.goal === g || e.kind === 'step' || (e.r && Math.hypot(e.x - g.x,
        e.z - g.z) < e.r + 0.5))) faults.push(`${id} générateur ${s.boss.state} ${s.time.toFixed(1)}`); return gen(g, v, f); };
    }
    if (e.type === 'telegraph') { told.push({ at: s.time, e }); if (e.seconds < 1) faults.push(`${id} annonce trop courte : ${e.kind}`); if (e.kind) (r0.kinds.add(e.kind)); }
    if (s.time - clock > 0.5) { clock = s.time; sound(s); }
    options.watch?.(s, e);
  } }); return { ...r, faults, kinds: r0.kinds };
}
const r0 = { kinds: new Set() };
