// Le nom d'un record à l'écran, dans la langue du jeu : lu sur son identifiant (src/meta/profile.js), car le libellé gardé au profil reste en français.
import { bible } from '../sim/core.js';
import { meta } from './meta.js';
import { crisisName } from './screens/common.js';
import { t } from './text.js';
const ALONE = ['combo', 'eliminations', 'precision'];
const cut = id => id.split(':').filter(x => x !== 'aide' && x !== 'grand');
export function recordKind(id) { const p = cut(id), end = p.at(-1); return ALONE.includes(p[0]) ? p[0] : p[0] === 'boss' ? 'boss' : ['jours', 'temps', 'points', 'reseau'].includes(end) ? end : 'score'; }
export function recordName(id) {
  const p = cut(id), kind = recordKind(id), more = `${id.split(':').includes('grand') ? `, ${t('scale.grand')}` : ''}${/:aide$/.test(id) ? ` (${t('records.assisted')})` : ''}`; if (ALONE.includes(kind)) return t('records.' + kind) + more;
  if (kind === 'boss') return t('records.of.boss', { name: bible.bosses[p[1]]?.name ?? p[1] }) + more;
  const crisis = p[0] === 'MISSION' ? null : p[p[0] === 'CHAPITRE' ? 2 : 1], series = p.find(x => /^s\d+$/.test(x)), of = p[0] === 'MISSION' ? meta('missions').missionById?.(p[1])?.name ?? p[1] : p[0] === 'CHAPITRE' ? t('records.chapter', { n: p[1] }) : bible.modes[p[0]]?.name ?? p[0];
  return t('records.of.' + kind, { name: `${of}${crisis ? `, ${crisisName(crisis)}` : ''}${series ? `, ${t('records.series', { n: series.slice(1) })}` : ''}` }) + more;
}
