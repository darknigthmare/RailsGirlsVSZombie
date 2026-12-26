// L'espace entre la pilote et la source : murs, brouillage des ondes, tempo que les règles imposent.
import { bible } from '../sim/core.js';
import { heroId } from './lines.js';

// Part du son retenue par les obstacles de la carte (cercles { x, z, r }), de 0 à 1. Un obstacle qui contient la source ou la pilote ne compte pas : on tire souvent sur ce qui s'y appuie. En Grand Siège, la pilote domine tout : l'appelant ne passe pas d'obstacles.
export function occlusion(obstacles, ax, az, bx, bz) {
  if (!obstacles?.length) return 0; const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz; if (l2 < 4) return 0; let wall = 0;
  for (const o of obstacles) { const r = o.r ?? 0, k = ((o.x - ax) * dx + (o.z - az) * dz) / l2; if (k <= 0 || k >= 1) continue; if (Math.hypot(o.x - ax, o.z - az) < r + 0.5 || Math.hypot(o.x - bx, o.z - bz) < r + 0.5) continue; const d = Math.hypot(ax + dx * k - o.x, az + dz * k - o.z); if (d < r) wall += 0.45 + 0.55 * (1 - d / r); }
  return Math.min(1, wall);
}
// Tempo réclamé par les règles : { bpm, phase } (phase : où l'on est dans le temps en cours, de 0 à 1), ou null. Le cœur du nid passe d'abord, puis Luna, Apocalypse Concert et la carte U187, puis l'évolution Sync.
const onClock = (g, bpm) => { const b = 60 / bpm; return { bpm, phase: (g.time % b) / b }; };
export function tempoOf(g) {
  if (!g || !Number.isFinite(g.time)) return null; const b = g.boss; if (b?.id === 'B018' && b.period > 0 && b.beat >= 0) return { bpm: 240 / b.period, phase: (b.beat * 4) % 1 };
  const pair = bible.duos.DU09.pair, duo = g.duoLeft > 0 && pair.includes(g.hero) && pair.includes(g.partner); if ((g.hero && heroId(g.hero) === 'H011') || duo || g.cards?.U187) return onClock(g, g.config?.bpm ?? 112); return g.weapon === 'W048' && g.evolution === 'W048-E03' ? onClock(g, g.bpm ?? 120) : null;
}
