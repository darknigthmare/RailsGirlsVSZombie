// Score sur 100 de la page 02, rangs et médailles. Un mode sans boss, sans réseau ou sans avance répartit ces points sur le reste.
import { data } from '../core.js';
export const RANKS = [['D', 40], ['C', 55], ['B', 70], ['A', 85], ['S', 95], ['SS', 100]];
export const rankOf = value => RANKS.find(([, limit]) => value < limit)?.[0] ?? 'SSS';
const clamp1 = v => Math.min(1, Math.max(0, v || 0));

// Moyenne des soirs. Une partie finie avant son premier bilan prend l'état présent.
const network = s => (s.evenings?.length ? s.evenings.reduce((a, b) => a + b, 0) / s.evenings.length : s.gens.reduce((n, g) => n + Math.max(0, g.hp) / g.max, 0) / Math.max(1, s.gens.length)) * (s.reason === 'reseau' ? 0.5 : 1);

// → { value, rank, parts: { network, accuracy, early, boss } } ; chaque part va de 0 à son poids, ou null si elle ne s'applique pas.
export function scoreRun(s) {
  const won = s.phase === 'victory', r = s.rules, { shots, hits } = s.stats, own = s.mode.scoring?.(s) ?? {};
  // Boss : note entière jusqu'à 60 s, puis dégressive jusqu'à l'enrage.
  const share = {
    network: own.network !== undefined ? own.network : r.gens.length ? network(s) : null,
    accuracy: own.accuracy !== undefined ? own.accuracy : shots ? Math.min(1, hits / shots) / 0.8 : 0,
    early: own.early !== undefined ? own.early : won ? Math.min(3, s.lastDay - s.day) / 3 : 0,
    boss: own.boss !== undefined ? own.boss : won ? (r.enrage - (s.bossTime ?? r.enrage)) / Math.max(1, r.enrage - 60) : 0
  }, weights = { network: 40, accuracy: 25, early: 20, boss: 15 }, parts = {}; let sum = 0, total = 0;
  for (const [k, w] of Object.entries(weights)) { if (share[k] === null) { parts[k] = null; continue; } parts[k] = w * clamp1(share[k]); sum += parts[k]; total += w; }
  const value = total ? Math.min(100, Math.round(sum / total * 1000) / 10) : 0; return { value, rank: rankOf(value), parts };
}
export const medalOf = (won, value) => (!won ? null : value >= 85 ? 'or' : value >= 65 ? 'argent' : 'bronze');

// Une phrase par défaite, prête à afficher.
export const REASONS = {
  reseau: 'Le réseau s’est éteint : tous les générateurs ont été détruits.', charge: 'La fenêtre est passée : la charge n’a pas atteint 100 %.', pilote: 'La plateforme a cédé.', enrage: 'L’arène s’est refermée avant la mort du boss.',
  temps: 'Le temps est écoulé avant la fin de l’objectif.', convoi: 'Trop de civils ont été perdus.', objet: 'L’objet à protéger a été détruit.', reveil: 'Le nœud s’est réveillé trop de fois.', innocents: 'Trop d’infectés paisibles ont été abattus.', cibles: 'Les cibles se sont échappées.', contamination: 'La contamination a atteint Elysium.', epreuve: 'L’épreuve n’a pas atteint le bronze.'
};
export function finishRun(s) {
  const won = s.phase === 'victory', score = scoreRun(s), own = s.mode.outcome?.(s) ?? {}, c = s.civilians ?? { saved: 0, total: 0 };
  s.result = { mode: s.mode.id, objective: won, text: won ? 'Objectif atteint.' : s.verdict ?? REASONS[s.reason] ?? '', civilians: { saved: c.saved, total: c.total }, score: score.value, rank: score.rank, parts: score.parts, medal: medalOf(won, score.value), points: s.points ?? null, day: s.day, seconds: Math.round(s.time), ...own };
  return s.result;
}
export { data };
