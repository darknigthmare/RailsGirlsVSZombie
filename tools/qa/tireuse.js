// Une joueuse automatique pour les parcours réels : vise ce que le boss demande, esquive ce qui est annoncé, achète en boutique. Aucune triche. Partagée par la page et par node.
import { BOSSES } from '../../src/sim/bosses/index.js';
import { aimPoint, inDanger } from '../../src/sim/bosses/kit.js';

const eye = s => { const { x, y, z, yaw } = s.pilot; return { x: x + Math.sin(yaw) * 3.8, y: y + 2.4, z: z + Math.cos(yaw) * 3.8 }; };
// Face à un boss, une visée nulle veut dire « ne pas tirer » : Patient Zero déguisé se soigne quand on le touche.
function dodge(s, wish) {
  const p = s.pilot, t = s.track, bad = u => [0, -0.4, 0.4].some(d => inDanger(s, u + d)), inside = u => t.loop || (u >= t.min && u <= t.max), from = wish ?? p.u, side = Math.sign(p.v) || 1;
  if (!bad(from)) return wish === undefined || Math.abs(from - p.u) <= 0.4 ? 0 : Math.sign(from - p.u);
  for (let k = 0.4; k < 30; k += 0.4) for (const e of [side, -side]) if (inside(p.u + e * k) && !bad(p.u + e * k)) return e; return 0;
}
// Les commandes d'un pas de simulation.
export function play(s) {
  const b = s.boss, def = b && BOSSES[b.id], want = def ? def.aim(s, b) : null, near = want || def ? null : s.foes.filter(f => f.hp > 0).sort((x, y) => y.z - x.z)[0], goal = want ?? (near && { foe: near }); let aim = null;
  if (goal) { const o = eye(s), f = goal.foe, p = goal.head && f && !goal.part ? { x: f.x, y: (f.y ?? 0) + f.h - f.head, z: f.z } : f?.crawl && !goal.part ? { x: f.x, y: 0.4, z: f.z } : aimPoint(s, goal), v = { x: p.x - o.x, y: p.y - o.y, z: p.z - o.z }, l = Math.hypot(v.x, v.y, v.z) || 1; aim = { o, d: { x: v.x / l, y: v.y / l, z: v.z / l } }; }
  return { move: dodge(s, def?.stand?.(s, b)), fire: !!aim && s.gun.heat < 90, aim, skill: true, ultimate: true, super: !!b, defend: s.invaders?.length > 0, ground: aim && b ? { x: b.x, z: b.z } : undefined };
}
