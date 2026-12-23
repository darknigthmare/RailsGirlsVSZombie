// Cycle jour-nuit : quelle heure est-il, sur quelle carte, à quel moment du siège. Fonctions pures, testables avec Node.
//
// Une partie va du crépuscule du jour 1 à l'aube du jour 10 (page 19). Chaque journée a sa propre plage d'heures : [préparation, début, fin].
// Pendant le combat l'heure avance du début à la fin ; à la boutique elle continue jusqu'à la préparation suivante : la nuit défile pendant qu'on achète.
//
// Réglages : app.options.clock = 'siege' (par défaut) | 'full' (chaque journée va de l'aube au soir) | 'fixed' (heure figée à app.options.hour).
// config.hour (partie d'entraînement, studio photo) fige l'heure et passe avant tout. Toute heure est un nombre de 0 à 24, décimales comprises.
import { clamp, sunAt, moonAt, moonAge } from '../render/sky/model.js';

export const PLAN = [
  [17.2, 17.8, 20.2], // 1  crépuscule, les lampadaires s'allument
  [5.0, 5.7, 10.2],   // 2  aube froide, matin
  [18.5, 19.2, 23.2], // 3  heure bleue, la nuit tombe
  [10.0, 10.6, 16.4], // 4  plein jour
  [20.8, 21.6, 27.0], // 5  nuit noire, lune haute
  [4.6, 5.2, 11.0],   // 6  petit matin
  [13.0, 14.0, 20.6], // 7  après-midi, puis soir rouge
  [5.0, 6.0, 21.2],   // 8  la longue journée, de l'aube à la nuit
  [19.6, 20.6, 28.6], // 9  la grande nuit
  [25.2, 26.2, 31.4]  // 10 fin de nuit, aube
];
// Cartes à lumière de signature (page 08). span : heures permises, au-delà de 24 pour passer minuit ; lat, decl : hauteur du soleil ; moon : décalage de la phase.
export const PLACES = {
  M001: {}, M002: {}, M003: {}, M004: { span: [18.2, 30.4] }, M005: { span: [18.6, 30] }, M006: { span: [4.5, 9.8], moon: 0.1 }, M007: {}, M008: { span: [19, 29] }, M009: {}, M010: { span: [17.6, 29.4] },
  M011: { span: [18.6, 29.8] }, M012: {}, M013: { span: [16.6, 30.6] }, M014: { span: [16.4, 30.4] }, M015: { span: [17.4, 30.2], moon: -0.06 }, M016: { span: [18.7, 29.4], moon: -0.1 }, M017: { span: [19.3, 28.8], moon: 0.02 },
  M018: { span: [13.5, 33.5], lat: 69, decl: -13 }, M019: { span: [6.4, 18.1], lat: 27, decl: 14 }, M020: {}
};
const RANK = [0.05, 0.62, 0.3, 0.85, 0.45, 0.72, 0.15, 0.55, 0.38, 1];
export const placeOf = map => ({ lat: 46, decl: 12, moon: 0, ...PLACES[map] });

// Plage d'une journée sur une carte. mode : 'siege' ou 'full'. Au-delà du jour 10 le cycle reprend.
export function windowOf(map, day, mode = 'siege') {
  const i = ((Math.round(day) - 1) % 10 + 10) % 10, span = PLACES[map]?.span; if (mode === 'full') return [5.1, 5.8 + (i % 3) * 0.3, 20.2 + (i % 4) * 0.7];
  if (!span) return [...PLAN[i]]; const len = Math.min(PLAN[i][2] - PLAN[i][1], (span[1] - span[0]) * 0.5), start = span[0] + (span[1] - span[0] - len) * RANK[i]; return [Math.max(span[0], start - 0.6), start, start + len];
}
// Mêmes plages en heures absolues depuis le début de la partie : toujours croissantes, d'une journée à l'autre.
export function timeline(map, days, mode) { const out = []; let last = -1; for (let d = 1; d <= days; d++) { const w = windowOf(map, d, mode), add = Math.max(0, Math.ceil((last - w[0]) / 24)) * 24; out.push(w.map(h => h + add)); last = w[2] + add; } return out; }

// Heure visée par la partie, en heures absolues. fixed : heure figée ou null.
export function goalHour(game, map, options = {}) {
  const fixed = game?.config?.hour ?? (options.clock === 'fixed' ? options.hour ?? 18.4 : null); if (Number.isFinite(fixed)) return { hour: fixed, fixed: true };
  const day = Math.max(1, game?.day ?? 1), mode = options.clock === 'full' ? 'full' : 'siege', line = timeline(map, day + 1, mode), [brief, start, end] = line[day - 1], k = game?.left !== undefined ? clamp(game.dayTime / Math.max(1, game.dayTime + game.left)) : 0;
  switch (game?.phase) {
    case 'combat': return { hour: start + (end - start) * k };
    case 'shop': return { hour: game.day >= (game.lastDay ?? 10) ? end + 0.2 : line[day][0], night: true };
    case 'judgment': case 'boss': return { hour: end + 0.2 + (game.bossTime ?? 0) / 90, drift: true };
    case 'victory': case 'defeat': return { hour: end + 0.6, drift: true };
    default: return { hour: brief };
  }
}
// Avance l'heure affichée vers l'heure visée. Pas de saut : au combat elle colle à la partie, à la boutique la nuit passe en une vingtaine de secondes.
export function stepHour(now, goal, dt) {
  if (goal.fixed || !Number.isFinite(now) || goal.hour < now - 12) return goal.hour; const gap = goal.hour - now; if (goal.night) return now + Math.min(gap, Math.max(0, dt * (0.12 + Math.min(1, gap / 3) * 0.75)));
  return now + Math.max(-dt * 0.6, Math.min(gap * Math.min(1, dt * 0.9), dt * 1.6));
}
// Tout ce que le ciel demande à l'horloge. hour : heure absolue ; la phase de la lune avance avec elle, sans à-coup.
export function heavens(map, hour) { const p = placeOf(map), h = ((hour % 24) + 24) % 24; return { hour: h, lat: p.lat, sun: sunAt(h, p), moon: moonAt(h, moonAge(1 + (hour - 16.9) / 24, p.moon), p) }; }
export const hourText = h => { const m = Math.round((((h % 24) + 24) % 24) * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')} h ${String(m % 60).padStart(2, '0')}`; };
