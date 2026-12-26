// Usure de la tenue au combat (page 10) : poussière, éraflures, plaque fendue. Une peinture, rien d'autre : aucune pièce ne part, la peau n'est jamais touchée et le niveau de tenue n'entre pas en compte.
import { clamp } from '../sim/core.js';
// Cinq états, de 0 (neuve) à 1 (très abîmée). Les coups reçus depuis le début du siège comptent pour deux tiers, l'armure entamée pour un tiers. Un nouveau siège repart à neuf, gratuitement.
export const STATES = [0, 0.25, 0.5, 0.75, 1];
export function soilOf({ pilot, armor, armorHp } = {}) {
  if (!pilot) return 0; const taken = clamp((pilot.taken ?? 0) / (2.5 * (pilot.max || 100)), 0, 1), worn = armor ? clamp(1 - (armorHp ?? 100) / 100, 0, 1) : taken; return STATES[Math.round((taken * 2 + worn) / 3 * 4)];
}
// L'état affiché glisse vers l'état réel, et revient à neuf d'un coup au départ d'un nouveau siège. L'interrupteur « Usure des tenues » reste dans pilot.wear().
export function soil(figure, state, dt) { if (!figure) return; const to = soilOf(state), now = figure.damage ?? 0; figure.damage = to === 0 ? 0 : now + clamp(to - now, -dt * 0.4, dt * 0.4); }
