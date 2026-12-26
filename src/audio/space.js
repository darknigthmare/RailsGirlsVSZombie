// L'espace entre la pilote et la source : murs, rebords, hauteur, brouillage des ondes, tempo que les règles imposent.
import { bible } from '../sim/core.js';
import { heroId } from './lines.js';

export const EYE = 1.6, TALL = 3.2;
// Part du son retenue par les obstacles de la carte (cercles { x, z, r }, hauts de tall[1] ou de 3,2 m), de 0 à 1. ay, by : hauteur de l'oreille et de la source ; ce qui passe au-dessus d'un obstacle s'entend. Un obstacle qui contient la source ou la pilote ne compte pas : on tire souvent sur ce qui s'y appuie.
export function occlusion(obstacles, ax, az, bx, bz, ay = EYE, by = EYE) {
  if (!obstacles?.length) return 0; const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz; if (l2 < 4) return 0; let wall = 0;
  for (const o of obstacles) { const r = o.r ?? 0, k = ((o.x - ax) * dx + (o.z - az) * dz) / l2; if (k <= 0 || k >= 1) continue; if (Math.hypot(o.x - ax, o.z - az) < r + 0.5 || Math.hypot(o.x - bx, o.z - bz) < r + 0.5) continue; const over = ay + (by - ay) * k - (o.y ?? 0) - (o.tall?.[1] ?? TALL); if (over > 0.6) continue; const d = Math.hypot(ax + dx * k - o.x, az + dz * k - o.z); if (d < r) wall += (0.45 + 0.55 * (1 - d / r)) * (over > 0 ? 1 - over / 0.6 : 1); }
  return Math.min(1, wall);
}
// Rebord sous la pilote, de 0 à 1 : du haut d'un rempart ou d'un rail surélevé, ce qui est collé au pied est caché par le bord. Le Grand Siège connaît la forme exacte de son mur (map.floor) ; ailleurs, le bord est à 1,7 m du rail.
export function ledge(map, p, x, y, z) {
  const h = p.y ?? 0, dx = x - (p.x ?? 0), dz = z - (p.z ?? 0), d = Math.hypot(dx, dz); if (h < 2 || y > h - 1 || d < 0.5) return 0; const from = h + EYE, slope = (y + 1 - from) / d, line = m => from + slope * m;
  if (!map?.grand) return d > 1.7 ? Math.max(0, Math.min(1, (h - line(1.7)) / 1.2)) * 0.7 : 0.7;
  let deep = 0; for (let m = 1; m < Math.min(d - 0.5, 16); m += 1.5) deep = Math.max(deep, map.floor((p.x ?? 0) + dx * m / d, (p.z ?? 0) + dz * m / d) - line(m)); return Math.max(0, Math.min(1, deep / 1.5)) * 0.85;
}
// Tempo réclamé par les règles : { bpm, phase } (phase : où l'on est dans le temps en cours, de 0 à 1), ou null. Le cœur du nid passe d'abord, puis Luna, Apocalypse Concert et la carte U187, puis l'évolution Sync.
const onClock = (g, bpm) => { const b = 60 / bpm; return { bpm, phase: (g.time % b) / b }; };
export function tempoOf(g) {
  if (!g || !Number.isFinite(g.time)) return null; const b = g.boss; if (b?.id === 'B018' && b.period > 0 && b.beat >= 0) return { bpm: 240 / b.period, phase: (b.beat * 4) % 1 };
  const pair = bible.duos.DU09.pair, duo = g.duoLeft > 0 && pair.includes(g.hero) && pair.includes(g.partner); if ((g.hero && heroId(g.hero) === 'H011') || duo || g.cards?.U187) return onClock(g, g.config?.bpm ?? 112); return g.weapon === 'W048' && g.evolution === 'W048-E03' ? onClock(g, g.bpm ?? 120) : null;
}
