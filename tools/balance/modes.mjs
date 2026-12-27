// Mesure la difficulté de chaque mode, chapitre et mission avec le robot tireur.
// Usage : node tools/balance/modes.mjs [modes|chapitres|missions|MODE013|7] [parties=6] [crise=I] [bon|regulier|debutant|passif]
import { play } from './robot.mjs';
import { MODES, MISSION_TYPES } from '../../src/sim/modes/index.js';
const [what = 'modes', runs = 6, crisis = 'I', skill = 'bon'] = process.argv.slice(2), chapter = n => ({ mode: 'MODE002', chapter: n });
const cases = what === 'modes' ? Object.keys(MODES).filter(id => id !== 'MODE002').map(id => [id + ' ' + MODES[id].name, { mode: id, ...(id === 'MODE008' ? { sandbox: { days: 3 } } : {}) }]) : what === 'chapitres' ? Array.from({ length: 20 }, (_, i) => ['Chapitre ' + (i + 1), chapter(i + 1)]) : what === 'missions' ? Object.keys(MISSION_TYPES).map((type, i) => [type, { mode: 'MODE002', mission: { id: 'essai', type, map: 'M0' + String(3 + i * 3).padStart(2, '0'), goal: {} } }]) : MODES[what] ? [[what, { mode: what }]] : [['Chapitre ' + what, chapter(+what)]];
for (const [name, config] of cases) {
  let wins = 0, day = 0, score = 0, minutes = 0, boss = 0, side = 0, reasons = {}; for (let seed = 1; seed <= runs; seed++) { const s = play({ seed, crisis, ...config }, { skill, seconds: config.mode === 'MODE003' ? 9000 : 4500 }), won = s.phase === 'victory'; wins += won; day += s.day; score += s.result?.score ?? 0; minutes += s.time / 60; boss += s.bossSeconds ?? 0; side += s.result?.secondary ? 1 : 0; const k = s.stuck ? 'bloqué' : won ? 'gagné' : s.reason; reasons[k] = (reasons[k] ?? 0) + 1; }
  console.log(name.padEnd(30), `${wins}/${runs}`.padEnd(7), `jour ${(day / runs).toFixed(1)}`.padEnd(11), `score ${(score / runs).toFixed(0)}`.padEnd(10), `${(minutes / runs).toFixed(1)} min`.padEnd(10), `boss ${(boss / runs).toFixed(0)} s`.padEnd(11), config.chapter ? `objectif ${side}/${runs}`.padEnd(14) : '', JSON.stringify(reasons));
}
