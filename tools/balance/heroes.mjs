// Compare les vingt héroïnes avec le même tireur automatique, les mêmes graines et la même façon d'acheter.
// Ce tireur est moyen : visée tremblante, temps de réaction, réflexes simples pour les compétences. Il mesure les écarts entre kits, pas le plaisir ni la difficulté réelle.
// Usage : node tools/balance/heroes.mjs [parties=200] [crise=II] [arme=W001] [prénoms séparés par des virgules]
import { fork } from 'node:child_process';
import { Siege, HEROES } from '../../src/sim/siege.js';
import { local, weakest, onBeat } from '../../src/sim/cards/tools.js';
import { rng } from '../../src/sim/core.js';

const STEP = 1 / 30; // Deux fois moins de pas qu'en jeu : les écarts restent comparables, la mesure va deux fois plus vite.
const WHEN = { // Quand presser la compétence ; par défaut dès que trois infectés sont là.
  Elena: s => weakest(s)?.hp < weakest(s)?.max * 0.85, Rebecca: s => weakest(s)?.hp < weakest(s)?.max * 0.9 && s.foes.length > 1, Akira: s => s.gun.heat > 60 && s.foes.length > 2, Ashley: s => s.gun.heat > 55 && s.foes.length > 1,
  Sasha: s => s.gun.ammo < s.magazine * 0.25 && s.foes.length > 1, Yuki: s => s.foes.length > 2 || s.foes.some(f => f.max > 400), Raven: s => s.invaders.length > 0 || !!s.boss, Aurora: s => (s.gun.heat > 40 && s.foes.length > 2) || s.shotsInFlight.length > 0
};
const ULTIMATE = { Elena: s => s.gens.some(g => g.hp <= 0) || weakest(s)?.hp < weakest(s)?.max * 0.5, Rebecca: s => weakest(s)?.hp < weakest(s)?.max * 0.45, Yuki: s => s.foes.filter(f => f.hp < f.max * 0.35).length > 3 || s.foes.length > 8 || !!s.boss };
export function play(config, { sigma = 2.2, react = 0.5, head = 0.14, seconds = 2200, inspect } = {}) {
  const s = new Siege(config), random = rng(config.seed ^ 0x77aa11), noise = () => (random() + random() + random() - 1.5) / 1.5; let goal = null, wait = 0, high = false, ox = 0, oy = 0, drift = 0;
  for (let t = 0; t < seconds; t += STEP) {
    if (s.phase === 'victory' || s.phase === 'defeat') break;
    if (s.phase === 'construction') s.startDay();
    if (s.phase === 'shop') {
      s.takeCard(s.offers[0].id); s.repair(); if (s.charge >= 100) { s.launchJudgment(); continue; }
      while (s.forecast() < 104 && s.build('GEN04')); if (s.forecast() >= 100) while (s.buyModule('power') || s.buyModule('cooling')); s.startDay();
    }
    // Vise le plus proche du réseau, et ne change de cible qu'à regret.
    if (!goal || goal.hp <= 0 || !s.foes.includes(goal) || random() < 0.004) { const next = s.foes.reduce((a, o) => (!a || o.z + (o.boss ? 6 : 0) > a.z + (a.boss ? 6 : 0) ? o : a), null); if (next !== goal) { goal = next; wait = react * (0.7 + random() * 0.6); high = random() < head; } }
    wait -= STEP; if ((drift -= STEP) <= 0) { drift = 0.12; ox = noise() * sigma * 0.0175; oy = noise() * sigma * 0.0175; }
    let aim = null; if (goal) { const o = { x: s.pilot.x, y: 2.4, z: 3.8 }, y = goal.crawl ? 0.4 : high ? goal.h - goal.head : goal.h * 0.62, v = { x: goal.x - o.x, y: y - o.y, z: goal.z - o.z }, l = Math.hypot(v.x, v.y, v.z); aim = { o, d: { x: v.x / l + ox, y: v.y / l + oy, z: v.z / l } }; const n = Math.hypot(aim.d.x, aim.d.y, aim.d.z); aim.d.x /= n; aim.d.y /= n; aim.d.z /= n; }
    const wave = s.waves?.[0]?.side ?? (s.boss?.state === 'raise' ? s.boss.side : 0), hot = goal && goal.z > -16 ? goal.x - s.pilot.x : 0;
    const move = wave ? -wave : s.hero === 'Carmen' ? (Math.floor(s.time / 3) % 2 ? 1 : -1) : Math.abs(hot) > 4 ? Math.sign(hot) : 0, many = s.foes.length, busy = many > 7 || !!s.boss;
    const tempo = s.hero !== 'Luna' || s.gun.firing > 0 || onBeat(s);
    s.step(STEP, { move, fire: !!goal && wait <= 0 && s.gun.heat < 93 && tempo, aim, ground: goal ? { x: goal.x, z: goal.z } : null, skill: (WHEN[s.hero] ?? (g => many > 2 || g.boss))(s), ultimate: (ULTIMATE[s.hero] ?? (() => busy))(s), defend: s.invaders.some(i => i.t > 0.5), reload: false });
    s.drain(); inspect?.(s);
  }
  return s;
}
export function score(hero, count, crisis, weapon, first = 1, options) {
  const r = { hero, wins: 0, days: 0, charge: 0, lost: {}, count }; for (let seed = first; seed < first + count; seed++) { const s = play({ seed, hero, crisis, weapon }, options); if (s.phase === 'victory') r.wins++; else r.lost[s.reason ?? 'temps'] = (r.lost[s.reason ?? 'temps'] ?? 0) + 1; r.days += s.day; r.charge += s.charge; } return r;
}
const [, file, count = '200', crisis = 'II', weapon = 'W001', names] = process.argv;
if (process.argv[2] === 'part') { process.on('message', m => { process.send(score(m.hero, m.count, m.crisis, m.weapon)); }); }
else if (file?.endsWith('heroes.mjs')) {
  const jobs = names ? names.split(',') : Object.keys(HEROES), total = jobs.length, done = [];
  for (let i = 0; i < Math.min(3, total); i++) { const p = fork(file, ['part']), next = () => { const hero = jobs.shift(); if (hero) p.send({ hero, count: Number(count), crisis, weapon }); else p.disconnect(); }; p.on('message', r => { done.push(r); if (done.length === total) show(done); next(); }); next(); }
}
function show(list) {
  const mean = list.reduce((n, r) => n + r.wins / r.count, 0) / list.length; console.log(`Crise ${crisis}, ${weapon}, ${count} parties par héroïne. Moyenne ${(mean * 100).toFixed(1)} % de victoires.`);
  for (const r of list.sort((a, b) => b.wins - a.wins)) { const p = r.wins / r.count; console.log(`${r.hero.padEnd(10)} ${(p * 100).toFixed(1).padStart(5)} %  écart ${((p - mean) * 100).toFixed(1).padStart(5)}  jours ${(r.days / r.count).toFixed(1)}  charge ${(r.charge / r.count).toFixed(0)}  ${JSON.stringify(r.lost)}`); }
}
