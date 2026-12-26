// Ce que l'interface de combat dit de l'équipement : esquive, arme rangée, modules abîmés, réserve de charge. Lecture seule ; null ou liste vide quand il n'y a rien d'utile à montrer.
import { MODULES } from '../sim/platforms.js';
import { vaultSize } from '../sim/generators.js';

// Plateformes qui esquivent d'elles-mêmes, et leur attente en secondes.
const GLIDE = { T012: 4, T016: 5 };
export const VAULT_SHOT = 10;
// { n, max, fill } : esquives prêtes, au plus, et avancée de la prochaine (1 = prête). Le vol de Phoenix compte comme une charge.
export function dashOf(s) {
  const wait = GLIDE[s.platform], cards = s.dash?.max ?? 0, wings = s.rank?.('U125') ? 1 : 0, flights = s.flights ?? 0; if (!wait && !cards && !wings && !flights) return null;
  const left = Math.max(0, s.hull?.dashWait ?? 0), own = wait && !left ? 1 : 0, n = own + (s.dash?.charges ?? 0) + flights, full = 12 - 4 * ((s.rank?.('U106') || 1) - 1);
  const next = [wait && left ? 1 - left / wait : 0, cards && s.dash.charges < cards ? 1 - s.dash.cooldown / full : 0]; return { n, max: Math.max(n, (wait ? 1 : 0) + cards + wings), fill: n ? 1 : Math.max(0, Math.min(1, Math.max(...next))) };
}
// L'arme au râtelier : { weapon, name, ammo, max }. Le Twin Reaper en a toujours une.
export const canSwap = s => s.platform === 'T005' || !!s.stowed;
export const stowOf = s => (s.stowed?.gun ? { weapon: s.stowed.weapon, name: s.stowed.base.name, ammo: Math.floor(s.stowed.gun.ammo), max: s.stowed.base.magazine } : null);
// Modules abîmés, le pire d'abord : { module, state } (2 dégradé, 1 critique, 0 hors service).
export const modulesOf = s => MODULES.map(module => ({ module, state: s.hull?.states?.[module] ?? 3 })).filter(m => m.state < 3).sort((a, b) => a.state - b.state);
// Réserve du Reserve Vault : { kept, size, ready }. ready : le second tir est disponible maintenant.
export function vaultOf(s) { const kept = s.reserve ?? 0, size = vaultSize(s); return kept > 0 || size > 0 ? { kept, size, ready: kept >= VAULT_SHOT && s.phase === 'boss' && !s.super } : null; }
// Boutons tactiles qui n'existent que si l'équipement les justifie.
export const touchKeys = s => { const d = dashOf(s); return { swap: canSwap(s), dash: !!d, charges: d && d.max > 1 ? d.n : null, spent: !!d && d.n < 1 }; };
