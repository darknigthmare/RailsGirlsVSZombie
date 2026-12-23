// MODE002 Story Campaign : config.chapter (1 à 20) ou config.mission. Les résultats se lisent dans s.result.
import { bible } from '../core.js';
import { BOSSES } from '../bosses/index.js';
import { CHAPTERS, finale } from './chapters.js';
import { missionDays, missionPlan } from './missions.js';
import { STALKER, stalkerPrime } from './stalker.js';
import { HOLD, add, bossByName, civils, clamp, curve, nextWave, notice, pick, stepConvoys } from './tools.js';
import { WORLD } from './sieges.js';
import { medalOf, scoreRun } from './score.js';

BOSSES[STALKER] ??= stalkerPrime;
const number = c => clamp(Math.round(+c.chapter || +(c.mission?.chapter ?? c.mission?.map?.slice?.(1)) || 1), 1, 20);
export const chapterInfo = n => { const c = bible.chapters[n - 1]; return { ...c, bossId: c.boss === 'Stalker Prime' ? STALKER : bossByName(c.boss), ...CHAPTERS[n] }; };
export const bossHpFor = n => (n === 20 ? 100000 : n === 8 ? 12000 : 30000 + 3000 * (n - 1));
const enrageFor = hp => Math.max(180, Math.round(hp / 30000 * 180)); // la page 07 donne 180 s au premier boss ; l'arène suit ensuite ses points de vie
const WAVES = Array.from({ length: 30 }, (_, i) => Math.round(9 + 27 * i / 29));

function chapterRules(c, n) {
  const ch = chapterInfo(n), gens = bible.maps[ch.map].gens, plan = ch.waves ? { days: WAVES.map(() => 26), threat: WAVES.map(t => Math.round(t * ch.threat)) } : curve(ch.days, ch.threat), hp = c.bossHp ?? bossHpFor(n);
  return { ...WORLD, ...(ch.minimal ? { weather: false, events: false, fullRoster: false } : {}), ...plan, chapter: n, boss: BOSSES[c.boss] ? c.boss : ch.bossId, bossHp: hp, enrage: enrageFor(hp), gens: Array(gens).fill('GEN01'), startCredits: 400 + 20 * n, sight: undefined,
    forcedWeather: ch.weather && ((day, s) => pick(ch.weather, s.weatherRandom())), ...(ch.waves ? { events: false } : {}) };
}
function missionRules(c, n) {
  const m = c.mission, plan = missionPlan(m); return { ...WORLD, events: false, superCharge: 0.1, chapter: n, mission: m, ...missionDays(plan, n), gens: Array(plan.gens ?? 4).fill('GEN01'), startCredits: 500, boss: plan.goal.boss ?? 'B001', bossHp: c.bossHp ?? 18000 + 600 * n, enrage: 180 };
}
// Une mission peut arriver avec ses propres règles permanentes (config.perks) : dans ce cas on ne joue pas la nôtre par-dessus.
const outside = s => s.config.perks?.some(p => p?.id && p.id === s.config.mission?.id);
const each = (s, name, ...args) => { const ch = s.chapterRules; if (!ch) return; ch[name]?.(s, ...args); ch.each?.[name]?.(s, ...args); if (!s.map.step) ch.danger?.[name]?.(s, ...args); };

export const MODE002 = {
  options: [{ key: 'chapter', label: 'Chapitre', type: 'range', min: 1, max: 20, value: 1 }],
  prepare(c, raw) {
    // Une mission n'est pas un chapitre : la progression permanente distingue les deux par la présence de config.chapter.
    const n = number(c); if (c.mission) delete c.chapter; else c.chapter = n; if (!raw.map) c.map = c.mission?.map ?? bible.chapters[n - 1].map; if (c.mission?.hero && bibleHero(c.mission.hero)) c.hero = c.mission.hero;
    if (c.absent) { if (c.hero === c.absent) c.hero = Object.values(bible.heroes).find(h => h.name !== c.absent).name; if (c.partner === c.absent) c.partner = null; }
  },
  rules: c => (c.mission ? missionRules(c, number(c)) : chapterRules(c, number(c))),
  setup(s) {
    s.stage = {}; s.choices = {}; civils(s); const n = s.rules.chapter, m = s.config.mission;
    if (m) { if (outside(s)) return; s.plan = missionPlan(m); s.task = s.plan.task; s.mission = { id: m.id, name: m.name ?? s.plan.type, type: s.plan.type, goal: m.goal, kind: s.task.kind, progress: 0, need: s.task.goal, line: s.task.text }; s.fx.set('chapter', [HOLD]); if (s.plan.gens === 1) { const g = s.gens[0], at = s.map.slots[2]; Object.assign(g, { slot: 2, x: at.x, y: at.y ?? 0, z: at.z, hp: 420, max: 420, big: 1.8 }); } }
    else {
      const ch = s.chapterRules = chapterInfo(n), k = Math.max(1, 5 / s.gens.length), base = { id: 'chapitre', stats: { charge: ch.waves ? 0 : 10 / ch.days * k - 1 } };
      // Peu de générateurs sur la carte : chacun est plus solide, pour que le réseau vaille toujours cinq Standard.
      s.fx.set('chapter', [base, ...(ch.waves ? [HOLD] : []), ...(ch.effects ?? []), ...(s.map.step ? [] : ch.danger?.effects ?? []), ...consequences(s.config.choices, n)]);
      if (k > 1) { s.fx.set('chapter-hp', [{ id: 'chapitre-pv', stats: { genHp: k - 1 } }]); for (const g of s.gens) g.hp = g.max = g.max * k; }
      s.rules.sight = ch.sight?.(s); s.dark = n === 8; if (ch.waves) finale.setup(s); s.task = ch.task?.(s.lastDay);
    }
    s.task?.setup?.(s);
  },
  dayStart(s) { if (s.lastHope !== undefined) return; each(s, 'start'); if (s.rules.chapter === 20 && s.chapterRules) finale.start(s); s.task?.start?.(s); if (!s.task?.started && s.task) { s.task.started = true; if (s.task.text) notice(s, s.task.text); } },
  step(s, dt, input) {
    if (s.phase !== 'combat') { if (s.phase === 'boss') stepConvoys(s, dt); return; }
    if (s.lastHope !== undefined) return stepLastHope(s, dt);
    each(s, 'step', dt); if (s.sectors) finale.step(s, dt); if (s.phase !== 'combat' || !s.task) return; s.task.step?.(s, dt, input); if (s.phase !== 'combat') return; follow(s);
    if (!s.taskDone && s.task.done >= s.task.goal && !['guard'].includes(s.task.kind)) { s.taskDone = true; tell(s); if (s.plan && !s.plan.last) finishMission(s); }
  },
  kill(s, c) { s.task?.kill?.(s, c); }, dayEnd(s) { each(s, 'end'); s.task?.evening?.(s); follow(s); },
  bossStart(s) { s.task?.close?.(s); s.task && (s.task.closed = true); for (const a of [...s.allies]) if (!a.path) { s.allies.splice(s.allies.indexOf(a), 1); s.emit('allyOut', { ally: a, safe: true }); } },
  dayOver(s) {
    if (outside(s)) return false;
    if (s.plan) { if (s.day < s.lastDay) return false; const ok = s.task.done >= s.task.goal; if (ok) finishMission(s); else s.lose({ escort: 'convoi', guard: 'objet', duel: 'cibles', sequence: 'temps' }[s.task.kind] ?? 'temps'); return true; }
    if (!s.sectors) return false; if (s.day >= s.lastDay) { s.clearField(); s.startBoss(); return true; } if (s.day % 3) { nextWave(s); return true; } return false;
  },
  bossDead(s, b) { if (!s.sectors || b.lastHope >= 100) return false; startLastHope(s); return true; },
  objective(s) {
    if (outside(s)) return s.mission && { text: s.mission.line ?? s.mission.goal, value: s.mission.progress, goal: s.mission.need };
    const t = s.task, side = t && { text: t.text, value: Math.floor(t.done), goal: t.goal, progress: t.progress };
    if (s.phase === 'boss') return { text: `Abattre ${s.boss?.name ?? 'le boss'}`, value: Math.round((1 - (s.boss?.hp ?? 0) / (s.boss?.max ?? 1)) * 100), goal: 100, unit: '%' };
    if (s.plan) return side; if (s.lastHope !== undefined) return { text: 'Protéger le réseau pendant que Last Hope charge', value: Math.floor(s.lastHope), goal: 100, unit: '%' };
    if (s.sectors) return { text: `Vague ${s.day} : secteur ${s.sectors[s.sector ?? 0].name}`, value: s.day, goal: 30 };
    return { text: 'Charger Judgment', value: Math.floor(s.charge), goal: s.rules.chargeTarget, unit: '%', secondary: side };
  },
  scoring: s => (s.plan ? { early: s.phase === 'victory' ? (s.lastDay - s.day + 1) / 2 : 0, boss: s.plan.goal.boss ? undefined : null } : s.sectors ? { early: null } : {}),
  outcome(s) {
    const t = s.task, won = s.phase === 'victory'; if (t && !t.closed) t.close?.(s); follow(s); if (!s.plan) headcount(s, won); const c = civils(s); if (s.rules.chapter === 5 && !s.plan && t && !s.config.choices?.cells) s.choices.cells = t.done >= t.goal / 2 ? 'open' : 'shut'; const side = t ? t.done >= t.goal : true, score = scoreRun(s), value = clamp(Math.round((score.value * 0.85 + (t ? Math.min(1, t.done / t.goal) : 1) * 15) * 10) / 10, 0, 100);
    return { chapter: s.rules.chapter, mission: s.config.mission?.id ?? null, objective: won, secondary: side, task: t ? { text: t.text, value: Math.floor(t.done), goal: t.goal } : null, civilians: { saved: c.saved, total: Math.max(c.total, c.saved + c.lost) }, score: value, medal: medalOf(won, side ? value : Math.min(value, 84)) };
  }
};
// Bilan humain d'un chapitre, ramené à la population annoncée (config.civilians). Sans civils sur le terrain, c'est la tenue du réseau qui décide.
function headcount(s, won) {
  const c = civils(s), seen = won ? c.saved + c.lost : Math.max(c.total, c.saved + c.lost), nights = s.evenings.length ? s.evenings.reduce((a, b) => a + b, 0) / s.evenings.length : 0, share = seen ? c.saved / seen : won ? clamp(0.35 + 0.75 * nights, 0, 1) : 0, total = s.config.civilians ?? c.total;
  if (total) s.civilians = { saved: Math.round(total * share), lost: total - Math.round(total * share), total };
}
// Objectif lisible par l'interface et par la progression : s.mission suit la tâche, 'objective' part à chaque pas franchi.
const tell = s => s.emit('objective', { mission: s.mission?.id ?? null, text: s.task.text, line: `${s.task.text} : ${Math.min(Math.floor(s.task.done), s.task.goal)} / ${s.task.goal}`, progress: Math.floor(s.task.done), need: s.task.goal });
function follow(s) { const t = s.task, m = s.mission; if (!t || !m || !s.plan) return; const n = Math.floor(t.done); m.part = t.progress ?? 0; m.line = t.text; if (n !== m.progress) { m.progress = n; if (n < t.goal) tell(s); } }
// Ce que les choix passés changent dans les chapitres suivants. Petits effets, jamais une condition de victoire.
const CONSEQUENCES = {
  'mall:stay': [4, { shopPrice: -0.05 }], 'mall:leave': [4, { credits: 0.05 }], 'radio:open': [5, { cardChoices: 1 }], 'radio:closed': [5, { damage: 0.04 }], 'cells:open': [6, { repairPrice: -0.1 }], 'cells:shut': [6, { genHp: 0.05 }],
  'truth:publish': [11, { credits: 0.08 }], 'truth:trade': [11, { elementDamage: 0.08 }], 'steel:sign': [14, { genHp: 0.1 }], 'steel:take': [14, { damage: 0.06 }], 'village:tell': [16, { credits: 0.08 }], 'village:wait': [16, { foeSpeed: -0.04 }], 'omega:refuse': [20, { damage: 0.06 }], 'omega:accept': [20, { foeSpeed: -0.06 }]
};
export const consequences = (choices, n) => Object.entries(choices ?? {}).flatMap(([id, o]) => { const k = CONSEQUENCES[`${id}:${o}`]; return k && n >= k[0] ? [{ id: `choix-${id}`, stats: k[1] }] : []; });
const bibleHero = name => Object.values(bible.heroes).some(h => h.name === name);
function finishMission(s) { const id = s.plan.goal.boss; if (id && BOSSES[id] && !s.bossesDown) { s.clearField(); s.queue = []; s.startBoss(id); } else s.win(); }

// Last Hope : plus de boss, huit générateurs à garder debout pendant que l'impulsion monte. Plus il en reste, plus elle monte vite.
function startLastHope(s) {
  s.clearField(); s.boss = null; s.phase = 'combat'; s.lastHope = 0; s.superweapon = 'SW10'; s.left = 90; s.dayTime = 0; s.queue = []; s.sight = undefined;
  if (s.gens.filter(g => g.hp > 0).length < 4) for (const g of s.gens) g.hp = Math.max(g.hp, g.max * 0.5); for (const g of s.gens) g.off = 0; Object.assign(s.gun, { ammo: s.magazine, heat: 0, locked: false });
  for (let t = 2; t < 86; t += 6) { add(s, 'Z001', 4, t); add(s, 'Z002', 2, t + 2); if (t > 20 && Math.round(t) % 4 === 0) add(s, 'Z021', 1, t + 3); } s.emit('lastHope', { charge: 0 }); notice(s, 'Last Hope', 'Protégez le réseau');
}
function stepLastHope(s, dt) { const n = s.gens.filter(g => g.hp > 0).length / Math.max(1, s.gens.length); s.lastHope = Math.min(100, s.lastHope + dt * (100 / 75) * (0.4 + 0.6 * n)); s.left = Math.max(s.left, 1); if (s.lastHope >= 100) { s.emit('lastHope', { charge: 100 }); s.win(); } }

// Durée prévue d'un chapitre en minutes, boutiques comprises (35 s chacune) : la page 08 vise 12 à 25.
export function chapterMinutes(n) { const r = chapterRules({}, n), shops = n === 20 ? 9 : r.days.length - 1; return (r.days.reduce((a, b) => a + b, 0) + shops * 35 + 25 + r.bossHp / 30000 * (n === 20 ? 75 : 95) + (n === 20 ? 80 : 0)) / 60; }
