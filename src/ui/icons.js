// Symboles dessinés en code. Chaque danger et chaque famille a une forme propre, jamais une simple couleur.
import { h, raw } from './dom.js';
// Tracés dans un carré de 24 × 24.
export const PATHS = {
  brute: 'M12 2 21 7v10l-9 5-9-5V7z', spitter: 'M12 2 22 21H2z', flyer: 'M12 9 22 4l-4 9 3 3-9 4-9-4 3-3-4-9z', runner: 'M4 4l9 8-9 8M12 4l9 8-9 8', elite: 'M12 1 23 12 12 23 1 12z',
  climber: 'M5 22V2M19 22V2M5 7h14M5 12h14M5 17h14', leaper: 'M3 20Q12-6 21 20M21 20l-6-3M21 20l1-7', screamer: 'M5 9v6h4l6 5V4L9 9zM18 8q3 4 0 8', horde: 'M4 20V9l4-4 4 4v11M12 20V9l4-4 4 4v11',
  boss: 'M2 20 4 6l5 5 3-8 3 8 5-5 2 14z', blast: 'M12 1l2.6 6.6L21 4l-2.7 6.3L23 13l-6.4 1.6L18 22l-6-4.6L6 22l1.4-7.4L1 13l4.7-2.7L3 4l6.4 3.6z', zone: 'M12 4a8 8 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0',
  shot: 'M12 2Q20 12 17 17a6 6 0 0 1-10 0Q4 12 12 2z', gen: 'M13 1 4 14h7l-1 9 10-14h-7z', grip: 'M6 11V5h3v5V3h3v7V4h3v7l3-3v8q-1 6-7 6-5 0-5-6z', chest: 'M3 9q0-5 5-5h8q5 0 5 5v11H3zM3 12h18M12 10v4',
  gear: 'M12 2l2 3 4-1 1 4 3 2-2 3 1 4-4 1-2 3-3-2-3 2-2-3-4-1 1-4-2-3 3-2 1-4 4 1zM12 9a3 3 0 1 0 .01 0', chip: 'M6 6h12v12H6zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4',
  weather: 'M6 15a4 4 0 0 1 0-8 6 6 0 0 1 11 1 4 4 0 0 1 1 7zM8 18l-1 4M13 18l-1 4M18 18l-1 4', event: 'M12 2v13M12 19v3', lock: 'M6 11V8a6 6 0 0 1 12 0v3M4 11h16v11H4z', star: 'M12 2l3 7 7 .6-5.4 4.7L18.4 22 12 18l-6.4 4 1.8-7.7L2 9.6 9 9z',
  heart: 'M12 21C-4 10 6 0 12 7c6-7 16 3 0 14z', noise: 'M3 9v6M7 5v14M11 2v20M15 7v10M19 4v16', voice: 'M3 4h18v12H10l-5 5v-5H3z', check: 'M3 13l6 6L21 5', cross: 'M4 4l16 16M20 4 4 20', coin: 'M12 2a10 10 0 1 0 .01 0M9 8h6M9 12h6M9 16h6',
  Feu: 'M12 2q9 9 5 16-5 6-10 0-3-6 3-9 0 4 2 4 2-4 0-11z', Glace: 'M12 1v22M2 6.5l20 11M22 6.5l-20 11', Électricité: 'M13 1 4 14h7l-1 9 10-14h-7z', Corrosion: 'M12 2Q20 12 17 17a6 6 0 0 1-10 0Q4 12 12 2z',
  Plasma: 'M12 6a6 6 0 1 0 .01 0M12 1v3M12 20v3M1 12h3M20 12h3', Gravité: 'M12 3a9 9 0 1 1-8 5M12 8a4 4 0 1 1-4 4', Sonique: 'M4 8q4 4 0 8M9 5q7 7 0 14M14 2q11 10 0 20', Genesis: 'M7 2q0 6 5 10t5 10M17 2q0 6-5 10T7 22M8 6h8M8 18h8'
};
export const icon = (name, cls = '') => h`<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${raw(PATHS[name] ?? PATHS.event)}"/></svg>`;
export const RESOURCE_ICON = { R01: 'coin', R02: 'gear', R03: 'Électricité', R04: 'Genesis', R05: 'chip', R06: 'star', R07: 'heart', R08: 'elite' };
// Quelle forme pour quel infecté ? Les silhouettes de la page 06 décident.
const BY_ID = { Z002: 'runner', Z007: 'climber', Z008: 'screamer', Z021: 'brute', Z022: 'spitter' };
export function foeIcon(f) {
  if (!f) return 'event'; if (f.boss) return 'boss'; if (f.tags?.includes('Élites')) return 'elite'; if (BY_ID[f.id]) return BY_ID[f.id];
  const text = `${f.name ?? ''}`; if ((f.y ?? 0) > 2 || f.fly || /wing|bat|crow|fly|drone|vulture/i.test(text)) return 'flyer';
  if (/spit|acid|toxic|throw|gunner|sniper|soldier/i.test(text)) return 'spitter'; if (/climb|spider|tendril/i.test(text)) return 'climber'; if (/leap|jump|hunter|stalk/i.test(text)) return 'leaper';
  if (/bomb|explo|boom|bloat/i.test(text)) return 'blast'; if (/scream|howl|siren|bell/i.test(text)) return 'screamer'; if (/run|dog|hound|rat/i.test(text)) return 'runner'; return (f.max ?? 0) > 400 ? 'brute' : 'horde';
}
