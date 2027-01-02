// Entraînement contre un boss, phase par phase (page 07) : ouvert dès la première défaite, sans récompense ni record. Et la famille de cartes favorite (page 02).
import { bible } from '../sim/core.js';
import { BOSSES } from '../sim/bosses/index.js';

export const FAVORITE_LEVEL = 5; // niveau de boutique qui ouvre la famille favorite
export const FAMILIES = [...new Set(Object.values(bible.cards).map(c => c.family))];
export const canPractice = (profile, id) => !!BOSSES[id] && !!((profile.data.codex.lost?.[id] ?? 0) || (profile.data.codex.bosses[id] ?? 0));
// Une entrée par phase jouable ; le nom vient de la bible quand elle en donne un.
export const phasesOf = id => BOSSES[id].limits.map((_, i) => bible.bosses[id]?.phases[i] ?? '');
// Configuration simple : le vrai boss, dans son arène, dès la phase demandée.
export const practice = (id, phase = 1) => ({ mode: 'MODE005', map: bible.maps[bible.bosses[id]?.arena] ? bible.bosses[id].arena : 'M001', series: 5, practice: true, bossPhase: phase, training: { boss: id, phase } });
// null remet toutes les familles à égalité.
export function setFavorite(profile, family) { if (profile.data.shopLevel < FAVORITE_LEVEL || (family && !FAMILIES.includes(family))) return false; profile.data.favorite = family || ''; profile.save(); return true; }
