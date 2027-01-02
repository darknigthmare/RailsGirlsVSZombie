// Les modes de réglage et d'épreuve : Sandbox, Horde Laboratory, Turret Mastery.
import { bible, clamp } from '../core.js';
import { INFECTED } from '../infected.js';
import { weaponStats } from '../weapons.js';
import { HOLD, add, holdDays, mark, mutate, notice, pick, rnd, spot, faceOf } from './tools.js';

const num = (v, d, a, b) => (Number.isFinite(+v) && v !== '' && v !== null && v !== undefined ? clamp(+v, a, b) : d), foesOf = v => (Array.isArray(v) ? v : v ? [v] : []).filter(id => INFECTED[id]);
const SHIELD = { id: 'invincible', on: { pilotHit: (s, c) => { if (s.config.sandbox?.invincible || s.mode.id === 'MODE019' && s.lab.invincible) c.value = 0; }, genHit: (s, c) => { if (s.config.sandbox?.invincible || s.mode.id === 'MODE019' && s.lab.invincible) c.value = 0; } } };

// --- MODE008 Sandbox. Chaque réglage : { key, label, type, min, max, step, value } ; config.sandbox porte les valeurs choisies. ---
const S = (key, label, type, value, more) => ({ key, label, type, value, ...more });
export const SANDBOX_OPTIONS = [
  S('days', 'Nombre de jours (0 : sans fin)', 'range', 0, { min: 0, max: 30, step: 1 }), S('seconds', 'Durée d’une journée (s)', 'range', 60, { min: 10, max: 300, step: 10 }), S('threat', 'Menace par jour', 'range', 40, { min: 0, max: 600, step: 10 }), S('growth', 'Menace ajoutée chaque jour', 'range', 5, { min: 0, max: 100, step: 5 }),
  S('foes', 'Infectés (vide : mélange du jour)', 'foes', []), S('mutations', 'Part de mutants (%)', 'range', 0, { min: 0, max: 100, step: 5 }), S('strains', 'Mutations', 'mutations', []), S('foeSpeed', 'Vitesse des infectés (%)', 'range', 100, { min: 20, max: 300, step: 10 }), S('foeHp', 'Résistance des infectés (%)', 'range', 100, { min: 10, max: 1000, step: 10 }), S('foeDamage', 'Dégâts des infectés (%)', 'range', 100, { min: 0, max: 500, step: 10 }),
  S('weather', 'Météo', 'weather', null), S('event', 'Événement', 'dayEvent', null), S('sight', 'Visibilité (m)', 'range', 99, { min: 5, max: 99, step: 1 }),
  S('credits', 'Crédits de départ', 'range', 5000, { min: 0, max: 99999, step: 500 }), S('gens', 'Réseau de départ', 'generators', ['GEN01', 'GEN01', 'GEN01', 'GEN01', 'GEN01']), S('repair', 'Réparation', 'bool', true), S('build', 'Construction', 'bool', true), S('freeCard', 'Carte gratuite', 'bool', true),
  S('damage', 'Dégâts de l’arme (%)', 'range', 100, { min: 10, max: 1000, step: 10 }), S('fireRate', 'Cadence (%)', 'range', 100, { min: 20, max: 250, step: 10 }), S('noHeat', 'Sans chaleur', 'bool', false), S('noReload', 'Sans recharge', 'bool', false), S('invincible', 'Invincible', 'bool', false), S('noCooldown', 'Compétence sans attente', 'bool', false),
  S('superEvery', 'Super-arme toutes les… (s, 0 : jamais)', 'range', 40, { min: 0, max: 300, step: 5 }), S('boss', 'Boss', 'boss', null), S('bossDay', 'Jour du boss (0 : jamais)', 'range', 0, { min: 0, max: 30, step: 1 }), S('bossHp', 'Points de vie du boss', 'range', 30000, { min: 1000, max: 300000, step: 1000 }), S('charge', 'Charge de départ (%)', 'range', 0, { min: 0, max: 100, step: 5 })
];
export const sandboxValues = raw => Object.fromEntries(SANDBOX_OPTIONS.map(o => { const v = raw?.[o.key]; return [o.key, v === undefined || v === null ? o.value : o.type === 'range' ? num(v, o.value, o.min, o.max) : o.type === 'bool' ? !!v : v]; }));
const box = s => s.config.sandbox;
export const MODE008 = {
  free: true, options: [{ key: 'sandbox', label: 'Réglages', type: 'group', values: SANDBOX_OPTIONS }],
  prepare(c) { c.sandbox = sandboxValues(c.sandbox); },
  rules(c) {
    const b = c.sandbox, n = b.days || 200, gens = foes => foes.filter(id => bible.generators[id]).slice(0, 5);
    return { days: Array(n).fill(b.seconds), threat: Array.from({ length: n }, (_, i) => Math.round((b.threat + b.growth * i) / 2)), weather: !!b.weather, forcedWeather: b.weather ? () => b.weather : undefined, events: !!b.event, forcedEvent: b.event ? () => b.event : undefined, sight: b.sight, startCredits: b.credits, gens: gens(b.gens), repair: b.repair, build: b.build, freeCard: b.freeCard, bossHp: b.bossHp, boss: bible.bosses[b.boss] ? b.boss : 'B001', superCharge: 1e-6, fullRoster: true };
  },
  effects: [SHIELD, { id: 'MODE008', stats: { launchEarly: s => (box(s).charge >= 100 ? 0 : -1e9), damage: (s, c) => (c?.source === 'main' ? box(s).damage / 100 - 1 : 0), fireRate: s => box(s).fireRate / 100 - 1, noHeat: s => +box(s).noHeat, foeSpeed: s => box(s).foeSpeed / 100 - 1, foeDamage: s => box(s).foeDamage / 100 - 1, skillCooldown: s => (box(s).noCooldown ? -1 : 0), reload: s => (box(s).noReload ? -1 : 0) }, on: { reload: (s, c) => { if (box(s).noReload) c.seconds = 0; }, spawn: (s, { foe: f }) => { const k = box(s).foeHp / 100; f.hp *= k; f.max *= k; } } }],
  setup(s) { s.charge = box(s).charge; s.superIn = box(s).superEvery; if (box(s).event) { s.dayEvent = box(s).event; s.applyDay(); } },
  dayStart(s) { const b = box(s), ids = foesOf(b.foes); if (ids.length) { let left = s.rules.threat[s.day - 1] * s.rules.density * s.rules.crisis; s.queue = []; for (let i = 0; left > 0 && i < 1500; i++) { const id = ids[i % ids.length]; add(s, id, 1, s.hordeRandom() * s.left * 0.85); left -= INFECTED[id].cost; } } if (b.mutations) mutate(s, b.mutations / 100, b.strains?.length ? b.strains : undefined); },
  step(s, dt) { if (!box(s).superEvery || s.super || s.superCharge >= 100) return; s.superIn -= dt; s.superCharge = clamp(100 * (1 - s.superIn / box(s).superEvery), 0, 100); if (s.superIn <= 0) { s.superIn = box(s).superEvery; s.superCharge = 100; } },
  dayOver(s) { const b = box(s); if (b.bossDay && s.day === b.bossDay) { s.clearField(); s.startBoss(s.rules.boss, { hp: b.bossHp }); return true; } if (b.days && s.day >= b.days) { s.win(); return true; } return false; },
  bossDead(s) { s.clearField(); s.boss = null; if (box(s).days && s.day >= box(s).days) return false; s.openShop(); return true; },
  objective: s => ({ text: 'Bac à sable : aucun objectif', value: s.stats.kills, goal: 0, unit: 'éliminations' }), outcome: () => ({ text: 'Séance terminée.', medal: null, noReward: true })
};

// --- MODE019 Horde Laboratory. config.lab = { foes, count, interval, seconds, distance, invincible, network, mutation }. ---
export const LAB_OPTIONS = [S('foes', 'Infectés', 'foes', ['Z001']), S('count', 'Présents à la fois', 'range', 12, { min: 1, max: 120, step: 1 }), S('interval', 'Renfort toutes les… (s)', 'range', 0.6, { min: 0.1, max: 10, step: 0.1 }), S('seconds', 'Durée (s)', 'range', 60, { min: 10, max: 600, step: 10 }), S('distance', 'Distance d’apparition (m)', 'range', 30, { min: 8, max: 38, step: 1 }), S('invincible', 'Réseau et pilote invincibles', 'bool', true), S('network', 'Réseau présent', 'bool', true), S('mutation', 'Mutation', 'mutations', null), S('boss', 'Mannequin de boss', 'boss', null)];
export const MODE019 = {
  free: true, options: [{ key: 'lab', label: 'Banc d’essai', type: 'group', values: LAB_OPTIONS }],
  prepare(c) { const raw = c.lab ?? {}; c.lab = Object.fromEntries(LAB_OPTIONS.map(o => [o.key, raw[o.key] === undefined || raw[o.key] === null ? o.value : o.type === 'range' ? num(raw[o.key], o.value, o.min, o.max) : raw[o.key]])); c.lab.foes = foesOf(c.lab.foes); if (!c.lab.foes.length) c.lab.foes = ['Z001']; },
  rules: c => ({ days: [c.lab.seconds], threat: [0], gens: c.lab.network ? ['GEN01', 'GEN01', 'GEN01', 'GEN01', 'GEN01'] : [], build: false, freeCard: false }),
  effects: [HOLD, SHIELD, { id: 'MODE019', stats: { noGrip: s => +s.lab.invincible } }],
  setup(s) { s.lab = { ...s.config.lab, wait: 0, turn: 0, byZone: {}, byElement: {}, bySource: {}, ttk: [], timeline: [], overheats: 0, hot: 0, reloading: 0, ammo: 0, dealt: 0, second: 0 }; },
  dayStart(s) { const l = s.lab; if (l.boss && bible.bosses[l.boss]) { const at = spot(s, 0, 0.3); s.spawn('Z021', at.x, at.z, { hp: 1e7, dps: 0, speed: 0, heavy: true, name: 'Mannequin ' + bible.bosses[l.boss].name, dummy: true }); } },
  shot(s) { s.lab.ammo++; }, overheat(s) { s.lab.overheats++; },
  hit(s, c) { c.foe.firstHit ??= s.time; const l = s.lab, v = Math.min(c.value, Math.max(0, c.foe.hp)); l.dealt += v; l.byZone[c.zone] = (l.byZone[c.zone] ?? 0) + v; l.bySource[c.source] = (l.bySource[c.source] ?? 0) + v; if (c.element) l.byElement[c.element] = (l.byElement[c.element] ?? 0) + v; },
  kill(s, c) { if (c.foe.firstHit !== undefined) s.lab.ttk.push(s.time - c.foe.firstHit); },
  step(s, dt) {
    const l = s.lab; if (s.gun.locked) l.hot += dt; if (s.gun.reload > 0) l.reloading += dt; l.second += dt; if (l.second >= 1) { l.second -= 1; l.timeline.push(Math.round(s.stats.damage)); }
    if ((l.wait -= dt) > 0 || l.boss || s.foes.length >= l.count) return; l.wait = l.interval; const b = s.map.bounds, m = s.map.mouth(s.hordeRandom, 10), k = l.distance / 38, id = l.foes[l.turn++ % l.foes.length]; s.spawn(id, m.x, Math.max(b.far, (m.z ?? -38) * k), l.mutation ? { mutation: l.mutation } : {});
  },
  dayOver: holdDays, objective: s => ({ text: 'Mesure en cours', value: Math.floor(s.dayTime), goal: s.rules.days[0], unit: 's' }), outcome: s => ({ text: 'Mesures terminées.', medal: null, noReward: true, measures: measures(s) })
};
const round = (v, n = 2) => Math.round((v || 0) * 10 ** n) / 10 ** n, median = a => (a.length ? [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)] : 0), rounded = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, round(v, 0)]));
export function measures(s) {
  const l = s.lab, t = Math.max(1 / 60, s.dayTime), st = s.stats;
  return { version: 1, weapon: s.weapon, evolution: s.evolution ?? null, hero: s.hero, platform: s.platform, crisis: s.crisis, map: s.map.id, seed: s.seed, foes: l.foes, mutation: l.mutation, seconds: round(t), shots: st.shots, hits: st.hits, accuracy: round(st.hits / Math.max(1, st.shots), 3), heads: st.heads, kills: st.kills, killsPerMinute: round(st.kills / t * 60, 1), damage: round(st.damage, 0), dps: round(st.damage / t, 1), usefulDps: round(l.dealt / t, 1), damagePerShot: round(st.damage / Math.max(1, st.shots), 1), timeToKill: { mean: round(l.ttk.reduce((a, b) => a + b, 0) / Math.max(1, l.ttk.length)), median: round(median(l.ttk)), max: round(l.ttk.length ? Math.max(...l.ttk) : 0) }, overheats: l.overheats, overheatedSeconds: round(l.hot), reloadingSeconds: round(l.reloading), byZone: rounded(l.byZone), byElement: rounded(l.byElement), bySource: rounded(l.bySource), killsBy: { ...st.killsBy }, timeline: [...l.timeline] };
}
export const exportLab = s => JSON.stringify(measures(s), null, 2);

// --- MODE020 Turret Mastery : 60 épreuves d'arme, 20 de plateforme. config.trial = 'W012' ou 'T004'. ---
const sustained = id => { const w = weaponStats(id), t = w.magazine * w.interval, hot = w.heat / w.interval > 18 ? 18 / (w.heat / w.interval) : 1; return w.damage / w.interval * t / (t + w.reload) * (0.35 + 0.65 * hot); };
const GOALS = {
  kills: { text: n => `Éliminer ${n} infectés`, foes: ['Z001', 'Z001', 'Z002'], hp: 95 }, heads: { text: n => `${n} tirs mortels à la tête`, foes: ['Z001', 'Z011', 'Z004'], hp: 60 }, close: { text: n => `Éliminer ${n} infectés à moins de 12 m`, foes: ['Z002', 'Z002', 'Z001'], hp: 100 }, far: { text: n => `Éliminer ${n} infectés à plus de 22 m`, foes: ['Z001', 'Z004', 'Z011'], hp: 115 },
  armor: { text: n => `Abattre ${n} cibles lourdes`, foes: ['Z021', 'Z024'], hp: 560 }, burst: { text: n => `${n} éliminations par groupes de trois en deux secondes`, foes: ['Z001', 'Z001', 'Z001', 'Z003'], hp: 120 }, cool: { text: n => `Éliminer ${n} infectés sans une surchauffe`, foes: ['Z001', 'Z002'], hp: 105 }, combo: { text: n => `Atteindre un combo de ${n}`, foes: ['Z001', 'Z003', 'Z002'], hp: 150 }
};
const BY_FAMILY = { Mitrailleuses: ['kills', 'heads', 'combo'], Rotatives: ['cool', 'kills', 'combo'], Canons: ['armor', 'far', 'kills'], Précision: ['heads', 'far', 'armor'], 'Fusils à pompe': ['close', 'burst', 'close'], Lanceurs: ['burst', 'armor', 'kills'], Thermiques: ['close', 'kills', 'cool'], Énergie: ['far', 'cool', 'heads'], Expérimentales: ['combo', 'burst', 'armor'] };
// Part du débit théorique de l'arme demandée pour bronze, argent et or, réglée sur ce que fait le robot tireur (tools/balance).
const SHARES = { kills: [0.2, 0.36, 0.54], cool: [0.22, 0.38, 0.58], close: [0.25, 0.43, 0.65], burst: [0.25, 0.43, 0.65], armor: [0.28, 0.48, 0.72], far: [0.14, 0.24, 0.36], heads: [0.08, 0.16, 0.26], combo: [0.18, 0.32, 0.52] };
const PLATFORM = { gates: n => `Franchir ${n} balises`, dodge: n => `Éviter ${n} frappes`, drive: n => `Éliminer ${n} infectés en roulant` };
export const TRIALS = Object.fromEntries([
  ...Object.values(bible.weapons).filter(w => !w.alt).map((w, i) => { const goal = BY_FAMILY[w.family][i % 3], g = GOALS[goal], n = Math.max(3, sustained(w.id) * 60 / g.hp), at = k => Math.max(1, Math.round(n * k)), medals = SHARES[goal].map(at); for (let k = 1; k < 3; k++) medals[k] = Math.max(medals[k], medals[k - 1] + 1); return { id: w.id, kind: 'weapon', weapon: w.id, name: w.name, goal, foes: g.foes, seconds: 60, medals, text: g.text(medals[0]) }; }),
  ...Object.values(bible.platforms).map((p, i) => { const goal = p.speed < 3.5 ? 'drive' : ['gates', 'dodge', 'drive'][i % 3], medals = goal === 'gates' ? [0.55, 0.8, 1.05].map(k => Math.round(60 * p.speed / (11 + p.speed * 0.6) * k)) : goal === 'dodge' ? [10, 16, 20] : [24, 45, 68]; return { id: p.id, kind: 'platform', platform: p.id, name: p.name, goal, foes: ['Z001', 'Z002'], seconds: 60, medals, text: PLATFORM[goal](medals[0]) }; })
].map(t => [t.id, t]));
const trialOf = c => TRIALS[c.trial] ?? TRIALS[c.weapon] ?? TRIALS.W001, medalFor = (t, v) => (v >= t.medals[2] ? 'or' : v >= t.medals[1] ? 'argent' : v >= t.medals[0] ? 'bronze' : null);
export const MODE020 = {
  options: [{ key: 'trial', label: 'Épreuve', type: 'trial', values: Object.keys(TRIALS), value: 'W001' }],
  prepare(c) { const t = trialOf(c); c.trial = t.id; if (t.weapon) c.weapon = t.weapon; if (t.platform) c.platform = t.platform; }, rules: c => ({ days: [trialOf(c).seconds], threat: [0], gens: [], build: false, freeCard: false }),
  effects: [HOLD, { id: 'MODE020', stats: { noGrip: 1 }, on: { pilotHit: (s, c) => { c.value = 0; } } }], setup(s) { s.trial = { ...trialOf(s.config), value: 0, wait: 0, turn: 0, recent: [], strikes: 0, gate: null }; },
  kill(s, c) {
    const t = s.trial, d = Math.hypot(c.foe.x - s.pilot.x, c.foe.z - s.pilot.z), up = (n = 1) => { t.value += n; };
    if (t.goal === 'kills' || t.goal === 'cool') up(); if (t.goal === 'heads' && c.zone === 'head') up(); if (t.goal === 'close' && d < 12) up(); if (t.goal === 'far' && d > 22) up(); if (t.goal === 'armor' && c.foe.max >= 400) up(); if (t.goal === 'drive' && Math.abs(s.pilot.v) > 0.8) up();
    if (t.goal === 'burst') { t.recent = t.recent.filter(k => k > s.time - 2).concat(s.time); if (t.recent.length === 3) up(3); else if (t.recent.length > 3) up(); } if (t.goal === 'combo') t.value = Math.max(t.value, s.combo);
  },
  overheat(s) { const t = s.trial; if (t.goal === 'cool') { t.value = Math.floor(t.value * 0.6); notice(s, 'Surchauffe', 'Une part du compte est perdue'); } },
  step(s, dt) {
    const t = s.trial, b = s.map.bounds, tr = s.track, p = s.pilot;
    if (t.goal === 'gates') { if (!t.gate) { const far = p.u > (tr.min + tr.max) / 2 ? -1 : 1, u = clamp(p.u + far * (7 + rnd(s) * 8), tr.min + 0.5, tr.max - 0.5), a = tr.at(u); t.gate = { u, x: a.x, y: a.y ?? 0, z: a.z ?? 0, label: 'Balise' }; s.emit('gate', { gate: t.gate }); } if (Math.abs(p.u - t.gate.u) < 0.8) { t.value++; t.gate = null; s.emit('gateDone', { value: t.value }); } else mark(s, 'aller', t.gate, 'Balise'); }
    if (t.goal === 'dodge' && (t.wait -= dt) <= 0) { t.wait = 2.6; t.strikes++; s.telegraph({ kind: 'shell', x: p.x, y: p.y, z: p.z, r: 2.6, seconds: 1.5, run: (_, k) => { const ok = Math.hypot(s.pilot.x - k.x, s.pilot.z - k.z) >= 2.6; s.emit('explosion', { x: k.x, y: 0.5, z: k.z, r: 2.6, element: null, kind: 'shell' }); if (ok) t.value++; } }); return; }
    if (t.goal === 'gates' || t.goal === 'dodge') return; if ((t.wait -= dt) > 0 || s.foes.length >= (t.goal === 'armor' ? 6 : 16)) return;
    t.wait = t.goal === 'burst' ? 1.6 : 0.32; const n = t.goal === 'burst' ? 6 : 1, m = s.map.mouth(s.hordeRandom, 10), near = t.goal === 'close' ? 0.5 : t.goal === 'armor' ? 0.75 : 1; for (let i = 0; i < n; i++) { const id = t.foes[t.turn++ % t.foes.length]; s.spawn(id, clamp(m.x + (i % 3 - 1) * 1.1, -b.x - 6, b.x + 6), (m.z ?? -38) * near - Math.floor(i / 3) * 1.1, { y: m.y ?? 0, free: true }); }
  },
  dayOver(s) { if (medalFor(s.trial, s.trial.value)) s.win(); else s.lose('epreuve'); return true; },
  objective: s => ({ text: (GOALS[s.trial.goal]?.text ?? PLATFORM[s.trial.goal])(s.trial.medals.find(m => m > s.trial.value) ?? s.trial.medals[2]), value: s.trial.value, goal: s.trial.medals.find(m => m > s.trial.value) ?? s.trial.medals[2] }),
  outcome: s => ({ medal: medalFor(s.trial, s.trial.value), points: s.trial.value, trial: s.trial.id })
};
export { faceOf, pick };
