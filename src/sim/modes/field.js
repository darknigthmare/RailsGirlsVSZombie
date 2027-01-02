// Les modes qui posent leur propre objectif sur le terrain.
import { bible, data } from '../core.js';
import { BOSSES } from '../bosses/index.js';
import { INFECTED } from '../infected.js';
import { HOLD, add, civils, convoy, cost, curve, faceOf, facing, holdDays, mark, notice, pick, prop, rnd, shuffle, spot, stepConvoys } from './tools.js';
import { WORLD, bossShop } from './sieges.js';

const left = s => Math.max(0, Math.ceil(s.left ?? 0));

// --- MODE005 Boss Rush : boutique tous les trois boss. config.training = { boss } avec config.bossPhase : entraînement contre un seul boss, dès une phase (src/meta/practice.js). ---
export const RUSH = Object.keys(bible.bosses).filter(id => id !== 'B030').concat('B030'); // Omega ferme la marche
const rushHp = i => 11800 + 700 * i;
function nextBoss(s) {
  const t = s.config.training, r = s.rush, b = s.startBoss(BOSSES[t?.boss] ? t.boss : RUSH[r.index], t ? {} : { hp: rushHp(r.index) }); r.wait = 0; r.index++;
}
export const MODE005 = {
  options: [{ key: 'series', label: 'Nombre de boss', type: 'choice', values: [5, 10, 20, 30], value: 5 }],
  rules: c => { const n = c.training ? 1 : [5, 10, 20, 30].includes(+c.series) ? +c.series : 5, legs = Math.ceil(n / 3); return { ...WORLD, events: false, series: n, days: Array(legs).fill(30), threat: Array(legs).fill(0), startCredits: 900, enrage: 180 }; },
  effects: [HOLD], setup(s) { s.rush = { index: 0, total: s.rules.series, wait: 0, time: 0 }; }, dayStart: nextBoss,
  step(s, dt) { const r = s.rush; r.time += dt; if (r.wait > 0) { s.bossTime = 0; if ((r.wait -= dt) <= 0) nextBoss(s); } },
  bossDead(s) {
    const r = s.rush; if (r.index >= r.total) return false; if (r.index % 3 === 0) return bossShop(s, 650);
    s.clearField(); s.boss = null; s.bossTime = 0; r.wait = 4; s.credits += 150; s.healPilot(40); notice(s, `${r.index} sur ${r.total}`, `${bible.bosses[RUSH[r.index]].name} approche`); return true;
  },
  objective: s => ({ text: s.boss ? `Abattre ${s.boss.name}` : 'Le suivant approche', value: s.bossesDown ?? 0, goal: s.rules.series }),
  scoring: s => ({ early: null, boss: (180 - (s.rush.time / Math.max(1, s.bossesDown ?? 0))) / 120 }),
  outcome: s => ({ points: s.bossesDown ?? 0, record: { series: s.rules.series, seconds: Math.round(s.rush.time), gens: s.gens.filter(g => g.hp > 0).length, bosses: s.bossesDown ?? 0 } })
};

// --- MODE013 Evacuation : deux à trois convois par jour. Quota : 60 % des civils. ---
const FLEET = [['Bus municipal', 24, 170, 1.8], ['Ambulance', 8, 110, 2.6], ['Colonne à pied', 16, 90, 1.2], ['Camion bâché', 20, 190, 1.6]];
export const MODE013 = {
  options: [], effects: [HOLD], rules: () => ({ ...WORLD, ...curve(8, 0.7), quota: 0.6 }),
  setup(s) { civils(s); s.trips = [2, 2, 2, 3, 3, 3, 3, 3]; s.fleet = s.trips.map(n => Array.from({ length: n }, () => pick(FLEET, rnd(s)))); s.expected = s.fleet.flat().reduce((n, f) => n + f[1], 0); },
  dayStart(s) { s.leaving = s.fleet[s.day - 1].map((f, i, all) => ({ at: s.left * (0.12 + 0.6 * i / all.length), f })); },
  step(s, dt) {
    if (s.phase !== 'combat') return; while (s.leaving[0]?.at <= s.dayTime) { const [name, people, hp, speed] = s.leaving.shift().f; convoy(s, { name, people, hp, speed, kind: people === 16 ? 'marcheurs' : people === 8 ? 'ambulance' : 'bus' }); }
    stepConvoys(s, dt); for (const a of s.allies) mark(s, 'garder', a, `${a.name} · ${Math.ceil(a.people * a.hp / a.max)}`);
    if (s.expected - s.civilians.lost < Math.ceil(s.expected * s.rules.quota)) s.lose('convoi');
  },
  // Un convoi encore en route le soir finit son trajet à l'abri de l'impulsion.
  dayEnd(s) { arrive(s); }, dayOver(s) { if (s.day < s.lastDay) return false; if (s.civilians.saved >= Math.ceil(s.expected * s.rules.quota)) s.win(); else s.lose('convoi'); return true; },
  objective: s => ({ text: 'Évacuer les civils', value: s.civilians?.saved ?? 0, goal: Math.ceil(s.expected * s.rules.quota) }), scoring: s => ({ early: s.civilians.saved / s.expected, boss: null })
};
export function arrive(s) { for (const a of [...s.allies]) if (a.path) { a.leg = a.path.length - 1; a.x = a.path[a.leg].x; a.z = a.path[a.leg].z; a.halt = 0; } stepConvoys(s, 1 / 60); }

// --- MODE015 Blackout : la ville est éteinte. Se placer en face d'un secteur calme le rallume en 18 s. ---
const RESTART = 18;
const besieged = (s, g) => s.foes.some(f => f.target === g && Math.hypot(f.x - g.x, f.z - g.z) < 3.4);
export const MODE015 = {
  options: [], effects: [HOLD, { id: 'MODE015', stats: { lure: (s, c) => (c?.gen?.gen && !c.gen.lit && c.gen !== s.sector ? 2.5 : 0), charge: (s, c) => (c?.gen?.lit ? 0 : -10) } }],
  rules: () => ({ ...WORLD, weather: false, events: false, ...curve(8, 0.62), superCharge: 0, sight: 9 }), setup(s) { s.dark = true; for (const g of s.gens) g.off = 1; },
  step(s, dt) {
    if (s.phase !== 'combat') return; s.sector = null;
    for (const g of s.gens) {
      if (g.hp <= 0) { g.lit = false; g.power = 0; continue; }
      if (g.lit) { g.off = 0; if (g.hp < g.max * 0.3) { g.lit = false; g.power = 0; s.emit('genOff', { gen: g, seconds: 1 }); notice(s, 'Secteur perdu', 'Il faut le rallumer', { x: g.x, z: g.z }); } continue; }
      g.off = 1; g.power ??= 0; if (s.sector || !facing(s, g, 2.5)) continue; s.sector = g; if (besieged(s, g)) { g.held = true; continue; } g.held = false; g.power += dt / RESTART;
      if (g.power >= 1) { g.lit = true; g.off = 0; s.emit('genOn', { gen: g }); notice(s, 'Secteur rallumé', `${s.gens.filter(o => o.lit).length} sur ${s.gens.length}`, { x: g.x, z: g.z }); for (const f of s.foes) f.target = null; }
    }
    const dark = s.gens.filter(g => g.hp > 0 && !g.lit); if (dark.length) { const g = s.sector ?? dark.reduce((a, b) => (Math.abs(faceOf(s, b).u - s.pilot.u) < Math.abs(faceOf(s, a).u - s.pilot.u) ? b : a)); mark(s, 'aller', g, `${Math.round((g.power ?? 0) * 100)} %`); }
    if (s.gens.every(g => g.hp > 0 && g.lit)) s.win();
  },
  dayOver(s) { if (s.day < s.lastDay) return false; s.lose('temps'); return true; },
  objective: s => ({ text: 'Rallumer tous les secteurs', value: s.gens.filter(g => g.lit && g.hp > 0).length, goal: s.gens.length }), scoring: s => ({ early: s.phase === 'victory' ? (s.lastDay - s.day) / 4 : 0, boss: null })
};

// --- MODE016 Rail Assault : le convoi avance si la voie est libre. Un barrage tous les 200 m. ---
export const MODE016 = {
  options: [], effects: [HOLD], prepare(c, raw) { if (!raw.map) c.map = 'M007'; }, rules: () => ({ ...WORLD, events: false, ...curve(8, 0.95), distance: 1200, gens: Array(4).fill('GEN01') }),
  setup(s) { s.travel = { distance: 0, goal: s.rules.distance, speed: 0, next: 200, blocked: null }; },
  step(s, dt) {
    if (s.phase !== 'combat') return; const t = s.travel, near = s.foes.filter(f => !f.y && Math.hypot(f.x - s.pilot.x, f.z - s.pilot.z) < 15).length;
    if (!t.blocked && t.distance >= t.next && t.next < t.goal) { const at = spot(s, rnd(s) - 0.5, 0.1); t.next += 200; t.blocked = prop(s, { id: 'barrage', kind: 'barrage', label: 'Barrage', ...at, y: 1.2, r: 1.6, hp: 2200, on: () => { t.blocked = null; notice(s, 'Voie libre'); } }); notice(s, 'Barrage', 'Détruisez-le pour avancer', at); }
    const want = t.blocked ? 0 : 4.2 * Math.max(0.15, 1 - near * 0.14); t.speed += (want - t.speed) * Math.min(1, dt * 1.5); t.distance = Math.min(t.goal, t.distance + t.speed * dt); if (t.blocked) mark(s, 'tirer', t.blocked);
    if (t.distance >= t.goal) s.win();
  },
  dayOver(s) { if (s.day < s.lastDay) return false; s.lose('temps'); return true; },
  objective: s => ({ text: s.travel.blocked ? 'Détruire le barrage' : 'Atteindre l’extraction', value: Math.floor(s.travel.distance), goal: s.travel.goal, unit: 'm' }), scoring: s => ({ early: s.phase === 'victory' ? (s.lastDay - s.day + 1) / 4 : s.travel.distance / s.travel.goal / 3, boss: null })
};

// --- MODE018 Personal Defense : aucun réseau, la horde vient droit sur la plateforme. ---
const CLOSE = ['Z001', 'Z001', 'Z002', 'Z002', 'Z001', 'Z007', 'Z005', 'Z021'];
export const MODE018 = {
  options: [{ key: 'seconds', label: 'Durée (s)', type: 'choice', values: [120, 180, 300], value: 180 }],
  rules: c => ({ gens: [], build: false, freeCard: false, days: [[120, 180, 300].includes(+c.seconds) ? +c.seconds : 180], threat: [0] }),
  effects: [HOLD, { id: 'MODE018', stats: { boardTime: s => -0.45 * Math.min(1, s.dayTime / 150) } }],
  dayStart(s) { s.breach = 1.5; for (const k of [-1, 1]) { const f = s.spawn('Z001', s.pilot.x + k, s.pilot.z - 1); f.side = k; f.boarded = s.board(f); } notice(s, 'Ils sont à bord', 'Repoussez-les'); },
  step(s, dt) {
    if (s.phase !== 'combat' || (s.breach -= dt) > 0) return; const k = s.dayTime / s.rules.days[0]; s.breach = (1.9 - 1 * k) / Math.sqrt(s.rules.crisis); if (s.foes.length > 26) return;
    // Toujours devant la plateforme, à 11 m au moins : rien n'apparaît dans son dos.
    const a = (s.pilot.yaw ?? 0) + (rnd(s) - 0.5) * 1.7, d = 11 + rnd(s) * 7, id = CLOSE[Math.floor(rnd(s) * Math.min(CLOSE.length, 3 + k * 7))]; s.spawn(id, s.pilot.x - Math.sin(a) * d, s.pilot.z - Math.cos(a) * d);
  },
  dayOver: holdDays, objective: s => ({ text: 'Survivre à l’abordage', value: Math.floor(s.dayTime), goal: s.rules.days[0], unit: 's' }), scoring: s => ({ network: s.pilot.hp / s.pilot.max, early: null, boss: null })
};

// --- MODE021 Elite Hunt : trois cibles nommées, noyées dans la horde. Une cible qui s'enfuit garde ses blessures. ---
const NAMES = ['Le Contremaître', 'La Veuve', 'Le Numéro Neuf', 'Le Sacristain', 'La Cantatrice', 'Le Portier'];
export const MODE021 = {
  options: [], effects: [HOLD], rules: () => ({ ...WORLD, events: false, days: [60, 70, 75, 80, 90, 90], threat: [22, 34, 46, 58, 72, 84], bounty: 150 }),
  setup(s) { const ids = shuffle(['Z071', 'Z072', 'Z073', 'Z074', 'Z075', 'Z076', 'Z077'], () => rnd(s)).slice(0, 3), names = shuffle(NAMES, () => rnd(s)); s.hunt = ids.map((id, i) => ({ id, name: names[i], hp: Math.round(INFECTED[id].hp * 1.6), max: Math.round(INFECTED[id].hp * 1.6), dead: false, foe: null })); },
  dayStart(s) { const now = s.hunt.filter(t => !t.dead).slice(0, s.day >= 5 ? 2 : 1); s.enter = now.map((t, i) => ({ t, at: s.left * (0.25 + i * 0.2) })); },
  step(s) {
    if (s.phase !== 'combat') return;
    while (s.enter[0]?.at <= s.dayTime) { const { t } = s.enter.shift(), m = s.map.mouth(s.hordeRandom, s.day), pace = INFECTED.Z001.speed; for (let i = 0; i < 7; i++) s.spawn('Z001', m.x + (i % 4 - 1.5) * 1.2, (m.z ?? -38) - Math.floor(i / 4) * 1.4, { y: m.y ?? 0 }); t.foe = s.spawn(t.id, m.x, (m.z ?? -38) - 1.6, { hp: t.hp, speed: pace, target: null, quarry: true, name: t.name, y: m.y ?? 0 }); t.foe.max = t.max; notice(s, t.name, 'Il est dans cette foule', { x: m.x, z: m.z }); }
    for (const t of s.hunt) if (t.foe) { if (s.foes.includes(t.foe)) { t.hp = t.foe.hp; if (s.seen(t.foe)) mark(s, 'viser', t.foe, t.name); } else if (t.foe.hp <= 0) { t.dead = true; t.foe = null; s.credits += s.rules.bounty; notice(s, t.name, 'Cible abattue'); } }
    if (s.hunt.every(t => t.dead)) s.win();
  },
  dayEnd(s) { for (const t of s.hunt) t.foe = null; }, dayOver(s) { if (s.day < s.lastDay) return false; s.lose('cibles'); return true; },
  objective: s => ({ text: 'Abattre les trois cibles', value: s.hunt.filter(t => t.dead).length, goal: 3 }), scoring: s => ({ early: s.phase === 'victory' ? (s.lastDay - s.day) / 3 : 0, boss: null })
};

// --- MODE022 Infection Outbreak : un plan de 5 × 5 quartiers, Elysium au centre. s.outbreak = { size, core, cells: [{ level, safe }], target }. ---
const SIZE = 5, CORE = 12, around = i => [i % SIZE > 0 && i - 1, i % SIZE < SIZE - 1 && i + 1, i >= SIZE && i - SIZE, i < SIZE * (SIZE - 1) && i + SIZE].filter(n => n !== false);
const distance = i => Math.abs(i % SIZE - 2) + Math.abs(Math.floor(i / SIZE) - 2), sick = s => s.outbreak.cells.filter(c => c.level > 0).length;
const plan = s => { const c = s.outbreak.cells[s.outbreak.target], d = s.phase === 'construction' ? 0 : s.day; if (d < s.lastDay) s.rules.threat[d] = Math.round([20, 40, 62, 88][c.level] * (0.85 + d * 0.035)); };
// Choix du quartier à traiter, à la préparation ou à la boutique.
export function chooseCell(s, i) { const o = s.outbreak; if (!o || !['construction', 'shop'].includes(s.phase) || !(o.cells[i]?.level > 0)) return false; o.target = i; plan(s); s.emit('cell', { cell: i }); return true; }
const urgent = s => { const o = s.outbreak; let best = -1, top = -1; o.cells.forEach((c, i) => { const v = c.level ? c.level * 2 + (4 - distance(i)) * 1.6 : -1; if (v > top) { top = v; best = i; } }); return best; };
export const MODE022 = {
  options: [], effects: [HOLD], rules: () => ({ ...WORLD, days: Array.from({ length: 12 }, (_, i) => 45 + i * 3), threat: Array(12).fill(20) }), choose: chooseCell,
  setup(s) { const o = s.outbreak = { size: SIZE, core: CORE, cells: Array.from({ length: SIZE * SIZE }, () => ({ level: 0, safe: 0 })), target: 0 }; for (const i of shuffle([0, 1, 3, 4, 5, 9, 15, 19, 20, 21, 23, 24], () => rnd(s)).slice(0, 7)) o.cells[i].level = 2; o.target = urgent(s); plan(s); },
  dayOver(s) {
    const o = s.outbreak, cells = o.cells, clean = s.dailyCharge / Math.max(0.01, s.gens.reduce((n, g) => n + s.genCharge(g), 0)), done = o.target;
    Object.assign(cells[done], { level: 0, safe: 3 }); if (clean >= 0.6) for (const i of around(done)) { cells[i].level = Math.max(0, cells[i].level - 1); cells[i].safe = Math.max(cells[i].safe, 1); }
    // Propagation : un quartier monte d'un cran, un foyer saturé déborde sur un voisin.
    const before = cells.map(c => c.level); o.spread = [];
    before.forEach((level, i) => { if (!level) return; if (level < 3) { if (rnd(s) < 0.6) cells[i].level++; return; } const next = around(i).filter(n => !cells[n].level && !cells[n].safe); if (next.length && rnd(s) < 0.65) { const n = pick(next, rnd(s)); cells[n].level = 1; o.spread.push([i, n]); } });
    for (const c of cells) c.safe = Math.max(0, c.safe - 1); s.emit('outbreak', { cells: cells.map(c => c.level), spread: o.spread });
    if (cells[CORE].level) { s.lose('contamination'); return true; } if (!sick(s)) { s.win(); return true; }
    if (s.day >= s.lastDay) { if (sick(s) <= 3) s.win(); else s.lose('contamination'); return true; } o.target = urgent(s); s.phase = 'shop'; plan(s); return false;
  },
  objective: s => ({ text: 'Stabiliser la contamination', value: 25 - sick(s), goal: 25, unit: 'quartiers sains' }), scoring: s => ({ early: (s.lastDay - s.day) / 5, boss: null })
};
export { data, left, cost, add };
