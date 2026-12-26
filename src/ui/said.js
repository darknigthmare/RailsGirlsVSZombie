// Répliques hors combat : le texte s'affiche, un murmure (ou la voix du navigateur, si elle est choisie) l'accompagne.
import { remark, wearing, arming } from '../data/voices/index.js';
import { t } from './text.js';

export { remark, wearing };
export function murmur(app, hero, text) {
  const s = app?.sound; if (!text || !s?.ready) return; const n = Math.max(2, Math.min(12, Math.round(text.length / 9)));
  try { if (!s.read?.(hero, text)) s.voice?.(hero, 'talk' + n); } catch { /* voix absente : le texte suffit */ }
}
// Équiper une arme alternative : sa pilote la présente, quelle que soit celle qui la porte.
export function lend(ui, weaponId) { const a = arming(weaponId); if (!a) return false; ui.toast(t('arm.says', { name: a.hero, text: a.text })); murmur(ui.app, a.hero, a.text); return true; }
// La phrase d'une pilote reste la même tant qu'on regarde sa fiche ; la choisir de nouveau lui en fait dire une autre.
export function saying(p, hero, kind = 'hello', fresh = false) { const s = p.said ??= {}, k = kind + hero; if (fresh || !s[k]) s[k] = remark(hero, kind); return s[k]; }
