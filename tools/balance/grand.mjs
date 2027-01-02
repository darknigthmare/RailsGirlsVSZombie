// Parties entières du Grand Siège : node tools/balance/grand.mjs <cartes> <main> <crise> <première graine> <dernière graine> [arme]. À lancer par petits morceaux, en parallèle.
// Une ligne par partie, puis le total. TUNE='{"calm":1.5}' essaie d'autres réglages de src/sim/grand/rules.js sans toucher au fichier ; FICHE='{"M007":{"peak":0.8}}' fait de même pour les fiches de carte. OLD=1 joue la règle d'avant D269.
import { play } from './robot.mjs';
import { TUNING } from '../../src/sim/grand/rules.js';
import { SHEETS } from '../../src/sim/grand/sheets.js';
Object.assign(TUNING, JSON.parse(process.env.TUNE || '{}')); for (const [id, more] of Object.entries(JSON.parse(process.env.FICHE || '{}'))) Object.assign(SHEETS[id], more);
const [maps = 'M001', skill = 'debutant', crisis = '0', from = '1', to = from, weapon = 'W001'] = process.argv.slice(2); let won = 0, n = 0;
for (const map of maps.split(',')) for (let seed = +from; seed <= +to; seed++) { const t = performance.now(), sum = { credits: 0, day: 0 }, s = play({ map, seed, scale: 'grand', weapon, crisis, ...(process.env.OLD && { rampart: false }) }, { skill, check(s) { if (s.phase === 'combat' && s.day !== sum.day) { sum.day = s.day; sum.credits += s.report?.income ?? 0; } } }); n++; if (s.phase === 'victory') won++; console.log(map, skill, crisis, seed, s.phase, s.reason ?? '', `jour ${s.day}`, `crédits/j ${Math.round(sum.credits / Math.max(1, sum.day))}`, `charge ${Math.round(s.charge)}`, `générateurs ${s.gens.filter(g => g.hp > 0).length}`, `pilote ${Math.round(s.pilot.hp)}`, `boss ${Math.round((s.boss?.hp ?? 0) / (s.boss?.max ?? 1) * 100)} %`, `${Math.round((performance.now() - t) / 1000)} s`); }
console.log('total', maps, skill, crisis, `${won}/${n}`);
