// Menace de chaque carte en siège classique, à une ou à deux (D292) : part du budget du jour, [Crise 0, Crise I, Crise II, Crise III]. Absente : 1. La Crise IV ne change nulle part.
// Mesurée avec le robot régulier qui sait lire la carte (tools/balance/habitue.mjs). Moins d'infectés, jamais moins de vie ; chaque mort rapporte davantage d'autant, pour que la boutique d'une journée reste la même.
// Plafond : en Crise I, un joueur qui ignore l'objet de la carte doit garder une chance (M010, M012, M019).
// M001 reste à 1 : c'est la référence des taux de la page 02.
export const PACE = {
  M002: [1, 0.74, 0.87, 0.87],
  M003: [1, 0.87, 0.94, 0.94],
  M004: [0.8, 0.58, 0.79, 0.79],
  M005: [0.78, 0.59, 0.81, 0.81],
  M006: [1, 0.8, 0.9, 0.9],
  M007: [0.95, 0.82, 0.91, 0.91],
  M008: [0.7, 0.57, 0.81, 0.81],
  M009: [0.85, 0.63, 0.81, 0.81],
  M010: [1, 1.15, 1.08, 1.08],
  M011: [1, 1.4, 1.18, 1.18],
  M012: [1, 1.25, 1.13, 1.13],
  M014: [1, 1.03, 1.02, 1.02],
  M015: [1, 0.79, 0.9, 0.9],
  M016: [0.88, 0.75, 0.88, 0.88],
  M017: [0.8, 0.67, 0.84, 0.84],
  M019: [1, 1.35, 1.18, 1.18],
  M020: [1, 0.9, 0.95, 0.95]
};
const STEPS = ['0', 'I', 'II', 'III'];
export const paceOf = (c, map) => (c.rhythm === false || c.scale || !['MODE001', 'MODE011'].includes(c.mode) ? 1 : PACE[map]?.[STEPS.indexOf(c.crisis)] ?? 1);
