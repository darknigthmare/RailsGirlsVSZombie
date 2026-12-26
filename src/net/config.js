// Configuration d'une partie à distance : reconstruite champ par champ à partir d'identifiants connus. Une valeur inconnue est remplacée par la valeur de départ, jamais recopiée.
import { bible, data } from '../sim/core.js';
import { HEROES } from '../sim/heroes.js';
import { ARMORS } from '../sim/armors.js';
import { ORDERS, SUPPORTS, energyBudget } from '../sim/secondaries.js';
import { EVOLUTIONS } from '../sim/weapons.js';
import { validStep } from './frames.js';
import { suits } from '../meta/specials.js';
import { cleanInks } from '../meta/atelier.js';
import { VERSION, bytesOfPart } from '../ui/journal.js';

const has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), plain = v => !!v && typeof v === 'object' && !Array.isArray(v), pick = (o, k, base) => (has(o, k) ? k : base);
export const SHOP = 5, MODE = 'MODE011'; // boutique de niveau 5 pour les deux, sans bonus de progression : la partie est la même quel que soit le profil
// Ce que l'autre joueuse porte, pour l'image seulement : aucune règle ne le lit. Le niveau de tenue n'y est pas : c'est toujours celui de la personne qui regarde.
export function cleanWear(hero, w) {
  return plain(w) && suits(hero, w.costume) ? { costume: w.costume, hair: pick(bible.hair, w.hair, null), colors: cleanInks(w.colors) } : null;
}
export function cleanGear(g) {
  const o = plain(g) ? g : {}, weapon = pick(bible.weapons, o.weapon, 'W001'), out = { hero: pick(HEROES, o.hero, 'Raven'), weapon, evolution: has(EVOLUTIONS, o.evolution) && EVOLUTIONS[o.evolution].weapon === weapon ? o.evolution : null, platform: pick(bible.platforms, o.platform, 'T001'), armor: pick(ARMORS, o.armor, null), support: pick(SUPPORTS, o.support, null), secondaries: [] };
  out.secondaries = (Array.isArray(o.secondaries) ? o.secondaries.slice(0, 3) : []).filter(s => plain(s) && has(bible.weapons, s.weapon)).map(s => ({ weapon: s.weapon, order: pick(ORDERS, s.order, 'Focus') })); while (out.secondaries.length && !energyBudget(out).ok) out.secondaries.pop();
  out.copy = out.hero === 'Aurora' ? pick(HEROES, o.copy, null) : null; const wear = cleanWear(out.hero, o.wear); if (wear) out.wear = wear; return out;
}
export function cleanConfig(c) {
  const o = plain(c) ? c : {}; const seed = Number.isInteger(o.seed) && o.seed > 0 && o.seed <= 0xffffffff ? o.seed : 1;
  return { seed, mode: MODE, crisis: has(data.crisis, String(o.crisis)) ? String(o.crisis) : 'I', map: pick(bible.maps, o.map, 'M001'), superweapon: pick(bible.supers, o.superweapon, 'SW01'), partner: null, shopLevel: SHOP, ...cleanGear(o), second: cleanGear(o.second) };
}
export const MAX_JOURNAL = 6_000_000, MAX_STEPS = 60 * 60 * 180;
// Journal reçu pour resynchroniser : même forme que la reprise d'une partie, mais relu entièrement avant usage. Rend { text, config } ou null.
export function cleanJournal(text) {
  if (typeof text !== 'string' || text.length > MAX_JOURNAL) return null; let d; try { d = JSON.parse(text); } catch { return null; }
  if (!plain(d) || d.v !== VERSION || !Array.isArray(d.parts) || d.parts.length > 20000 || typeof d.print !== 'string' || d.print.length > 2000) return null; const config = cleanConfig(d.config); if (JSON.stringify(config) !== JSON.stringify(d.config)) return null; let steps = 0;
  for (const p of d.parts) { if (Array.isArray(p)) { if (!validStep(p)) return null; continue; } if (typeof p !== 'string' || p.length > 30000 || !/^~?[A-Za-z0-9+/]*={0,2}$/.test(p)) return null; let b; try { b = bytesOfPart(p); } catch { return null; } if (b.length % 16) return null; for (let i = 0; i < b.length; i += 16) { const n = b[i + 3]; if (!n) return null; if ((steps += n) > MAX_STEPS) return null; } }
  return { text: JSON.stringify({ v: d.v, config, parts: d.parts, print: d.print }), config, steps };
}
