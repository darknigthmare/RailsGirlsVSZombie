// Directeur de horde : transforme le budget du jour en apparitions datées. [{ id, at, x, z, y?, mutation?, formation?, lead? }]
// Classic Siege sur M001 : tirage de référence à quatre espèces ; aux jours 3 et 7, la même horde se range (arrange). Ailleurs, ou avec rules.fullRoster : faune de la carte et vingt formations.
// Réglages d'un mode dans s.rules : fullRoster, rosterAdd [ids], rosterOnly [ids], mutationRate (0 à 1), formation ('HF08' ou liste), rosterDay (jour de référence de la faune), eliteMax.
// Réglages d'une carte : mouth(random, day) → { x, z, y?, ... } (tout champ en plus passe à l'infecté), mouthWidth (demi-largeur d'une entrée, en mètres).
import { bible, data, clamp } from './core.js';
import { INFECTED, install, MAX_FOES } from './infected.js';
import { pickMutation } from './mutations.js';

const elite = id => INFECTED[id].tags.includes('Élites');
export const special = id => INFECTED[id].cost >= 4;

// --- Faune des cartes -----------------------------------------------------------------------
// D'abord les espèces qui font l'ambiance (deux fois et demie plus fréquentes), ensuite les autres. « @2 » avance ou retarde leur premier jour.
const FAUNA = {
  M001: ['Z002 Z005 Z007 Z011', 'Z003 Z004 Z006 Z008 Z009 Z010 Z012 Z021 Z022 Z023 Z025 Z027 Z030 Z031 Z034 Z041 Z050 Z071 Z072 Z078'],
  M002: ['Z019@2 Z066@3 Z017', 'Z002 Z003 Z004 Z006 Z008 Z009 Z010 Z018 Z022 Z027 Z028 Z043 Z048 Z053 Z054 Z076 Z079'],
  M003: ['Z005 Z007 Z010 Z030@4', 'Z002 Z004 Z006 Z008 Z009 Z021 Z023 Z025 Z031 Z033 Z040 Z056 Z057 Z064 Z071 Z072'],
  M004: ['Z011@1 Z012 Z014', 'Z002 Z005 Z008 Z013 Z020 Z021 Z023 Z025 Z031 Z044 Z073 Z074'],
  M005: ['Z020@1 Z012 Z011', 'Z003 Z009 Z021 Z024 Z026 Z027 Z031 Z033 Z052 Z053 Z072 Z075 Z077'],
  M006: ['Z034@2 Z002 Z015', 'Z005 Z011 Z013 Z016 Z022 Z025 Z038 Z042 Z050 Z051 Z071 Z078'],
  M007: ['Z002 Z007@2 Z025', 'Z005 Z013 Z016 Z021 Z026 Z032 Z034 Z035 Z038 Z044 Z055 Z063 Z077'],
  M008: ['Z033 Z035 Z065 Z076', 'Z003 Z007 Z010 Z016 Z022 Z029 Z030 Z040 Z044 Z061'],
  M009: ['Z033 Z061@2 Z039', 'Z003 Z006 Z022 Z023 Z026 Z035 Z043 Z046 Z047 Z069 Z079'],
  M010: ['Z016 Z015@2 Z041 Z050', 'Z004 Z018 Z021 Z022 Z023 Z043 Z046 Z052 Z072 Z077'],
  M011: ['Z018@2 Z044 Z045 Z070', 'Z016 Z017 Z021 Z028 Z041 Z049 Z051 Z052 Z060 Z075'],
  M012: ['Z017@2 Z018 Z057 Z067', 'Z014 Z028 Z048 Z049 Z051 Z053 Z054 Z056 Z058 Z059 Z060 Z066 Z080'],
  M013: ['Z013@2 Z014 Z052', 'Z011 Z012 Z020 Z021 Z024 Z031 Z051 Z060 Z073 Z074 Z075 Z077'],
  M014: ['Z016 Z061 Z069 Z039', 'Z002 Z007 Z022 Z023 Z024 Z026 Z034 Z044 Z046 Z056 Z078'],
  M015: ['Z004 Z010 Z031@2 Z036', 'Z008 Z009 Z021 Z028 Z032 Z034 Z038 Z047 Z048 Z058 Z068 Z071'],
  M016: ['Z032@2 Z064 Z047 Z037', 'Z026 Z029 Z031 Z034 Z035 Z036 Z038 Z040 Z048 Z055 Z069 Z076 Z079'],
  M017: ['Z068@1 Z010 Z035 Z047', 'Z003 Z006 Z009 Z023 Z028 Z029 Z034 Z056 Z072 Z076 Z080'],
  M018: ['Z042@2 Z063 Z032', 'Z013 Z021 Z024 Z027 Z031 Z037 Z049 Z055 Z058 Z074 Z077'],
  M019: ['Z062@2 Z040 Z029', 'Z017 Z024 Z034 Z036 Z038 Z045 Z049 Z050 Z055 Z059 Z067 Z078 Z079'],
  M020: ['', Object.keys(bible.infected).join(' ')]
};
const REFERENCE = Object.entries(data.infected).map(([id, z]) => ({ id, fromDay: z.fromDay, weight: z.weight, cost: z.cost }));
const DAYS = [[1, 1], [2, 2], [4, 3], [5, 4], [7, 5], [8, 6], [12, 7], [16, 8], [22, 9], [99, 10]];
const entry = (word, main) => { const [id, day] = word.split('@'), { cost } = bible.infected[id];
  return { id, cost, fromDay: Number(day) || data.infected[id]?.fromDay || DAYS.find(([c]) => cost <= c)[1], weight: (id === 'Z001' ? 45 : 40 / (1 + cost)) * (main ? 2.5 : 1) }; };
// ROSTERS[mapId] = [{ id, cost, fromDay, weight }]. Le Walker est partout.
const listed = ([main, more]) => { const list = [entry('Z001'), ...main.split(' ').filter(Boolean).map(w => entry(w, true)),
  ...more.split(' ').map(w => entry(w))]; return list.filter((z, i) => list.findIndex(o => o.id === z.id) === i); };
export const ROSTERS = Object.fromEntries(Object.entries(FAUNA).map(([map, words]) => [map, listed(words)]));
// Taille normale, depuis D291 : mêmes espèces, autres fréquences. Les rats (un point, cinquante PV, sept d'un coup) faisaient de M009 la carte la plus peuplée ; M008 reste celle des rats, M009 devient celle de ce qui vit dans l'eau.
const RETUNED = Object.fromEntries(Object.entries({ M009: ['Z061@2 Z039 Z046', 'Z003 Z006 Z022 Z023 Z026 Z033@8 Z035 Z043 Z047 Z069 Z079'] }).map(([map, words]) => [map, listed(words)]));

const plain = s => !s.rules.fullRoster && s.map.id === 'M001';
// Espèces que cette partie peut voir, tous jours confondus (utile au préchargement et au bestiaire).
export function roster(s) {
  const r = s.rules; if (r.rosterOnly?.length) return r.rosterOnly.map(id => ({ ...entry(id, false), fromDay: 1 }));
  const list = plain(s) ? REFERENCE : (s.config.rhythm !== false && !s.grand && RETUNED[s.map.id]) || (ROSTERS[s.map.id] ?? ROSTERS.M001);
    return [...list, ...(r.rosterAdd ?? []).filter(id => !list.some(z => z.id === id)).map(id => ({ ...entry(id, true), fromDay: 1 }))];
}

// --- Formations --------------------------------------------------------------------------------
const ELEMENTS = [['Z041', 'Z015', 'Z050'], ['Z042', 'Z063'], ['Z043', 'Z046', 'Z018'], ['Z044', 'Z051'], ['Z045', 'Z070'], ['Z049', 'Z028']];
const PACK = { Z031: 3, Z020: 2, Z068: 4, Z033: 2 };
// Chaque plan reçoit g : { pick(ids), put(id, retard, bouche, écart, recul), mouths(n), left, random, count(min, max) } et pose des infectés tant que son budget le permet.
const line = (g, id, n, m, { at = 0, back = 0, step = 1.3 } = {}) => { for (let i = 0; i < n; i++) if (!g.put(id, at + g.random() * 0.4, m, (i - (n - 1) / 2) * step, back)) break; };
const file = (g, id, n, m, gapTime = 0.5, lane = 0) => { for (let i = 0; i < n; i++) if (!g.put(id, i * gapTime, m, lane, 0)) break; };
const PLANS = {
  HF01: { needs: [['Z001']], weight: 14, build(g) { const [m] = g.mouths(1); for (let row = 0, n = g.count(4, 12); n > 0; row++, n -= 7) line(g, 'Z001', Math.min(7, n), m, { at: row * 1.2 });
    } },
  HF02: { needs: [['Z001']], from: 3, weight: 10, build(g) { const n = g.count(3, 7), other = g.pick(g.rank(1, 3)) ?? 'Z001';
    for (const [i, m] of g.mouths(2).entries()) line(g, i ? other : 'Z001', n, m); } },
  HF03: { needs: [['Z001']], from: 2, weight: 8, build(g) { const [m] = g.mouths(1); file(g, g.pick(g.rank(1, 3)) ?? 'Z001', g.count(4, 10), m); } },
  HF04: { needs: [['Z033', 'Z040']], from: 2, weight: 9, build(g) { const [m] = g.mouths(1), n = g.count(4, 10);
    for (let i = 0; i < n; i++) g.put(g.pick(['Z033', 'Z040']), i * 0.25, m, (g.random() - 0.5) * 6, g.random() * 2); } },
  HF05: { needs: [['Z021']], min: 11, weight: 11, build(g) { const [m] = g.mouths(1); g.put('Z021', 0, m, 0, 0);
    for (let i = 0; i < 6; i++) g.put('Z001', 0.6 + Math.floor(i / 2) * 0.9, m, (i % 2 ? 1 : -1) * (1.6 + (i % 3) * 0.5), 1); } },
  HF06: { needs: [['Z001']], from: 5, min: 9, weight: 7, build(g) { for (const [i, m] of g.mouths(3).entries()) line(g, g.pick(g.rank(1, 4)) ?? 'Z001', g.count(2, 5), m, { at: i * 0.8 }); } },
  HF07: { needs: [['Z012', 'Z074']], min: 9, weight: 7, build(g) { const [m] = g.mouths(1); if (g.has('Z012')) line(g, 'Z012', Math.min(4, 1 + Math.floor(g.left / 12)), m, { step: 1.5 });
    if (g.has('Z074') && g.elites()) g.put('Z074', 1.5, m, 0, 1); line(g, 'Z001', g.count(3, 6), m, { at: 2.6 }); } },
  HF08: { needs: [['Z002', 'Z005']], from: 2, weight: 10, build(g) { const [m] = g.mouths(1), n = g.count(3, 9);
    for (let i = 0; i < n; i++) if (!g.put(g.pick(['Z002', 'Z005']), i * 0.22, m, (g.random() - 0.5) * 8, 0)) break; } },
  HF09: { needs: [['Z003']], from: 2, weight: 6, build(g) { const [m] = g.mouths(1), n = g.count(3, 6); line(g, 'Z003', n, m); line(g, 'Z001', n, m, { at: 5 }); } },
  HF10: { needs: [['Z013', 'Z014', 'Z077']], min: 8, weight: 7, build(g) { const [m] = g.mouths(1); if (g.has('Z077') && g.elites()) g.put('Z077', 0, m, 0, 0);
    const id = g.pick(['Z013', 'Z014']); if (id) line(g, id, Math.min(5, 1 + Math.floor(g.left / 8)), m, { at: 0.8, step: 1.6 }); } },
  HF11: { needs: [['Z034', 'Z035']], from: 2, weight: 6, build(g) { const n = g.count(3, 7), ms = g.mouths(2);
    for (let i = 0; i < n; i++) if (!g.put(g.pick(['Z034', 'Z035']), i * 0.5, ms[i % ms.length], (g.random() - 0.5) * 8, 0)) break; } },
  HF12: { needs: [['Z031']], min: 9, weight: 8, build(g) { const [m, o = m] = g.mouths(2), n = Math.max(1, Math.min(3, Math.floor(g.left / 14))) * 3;
    for (let i = 0; i < n; i++) if (!g.put('Z031', Math.floor(i / 3) * 2 + (i % 3) * 0.25, m, ((i % 3) - 1) * 1.3, 0)) break; if (g.has('Z032')) g.put('Z032', 1.5, o, 0, 0); } },
  HF13: { needs: [ELEMENTS.flat()], min: 8, weight: 6, build(g) { const sets = ELEMENTS.map(l => l.filter(id => g.has(id))).filter(l => l.length),
    ids = sets[Math.floor(g.random() * sets.length)] ?? ELEMENTS[0], ms = g.mouths(2), n = g.count(2, 5);
    for (let i = 0; i < n; i++) if (!g.put(g.pick(ids), i * 1.1, ms[i % ms.length], (g.random() - 0.5) * 5, 0)) break; } },
  HF14: { needs: [['Z029', 'Z068', 'Z065']], min: 7, weight: 6, build(g) { const ms = g.mouths(3), n = g.count(2, 4);
    for (let i = 0; i < n; i++) if (!g.put(g.pick(['Z029', 'Z068', 'Z065']), i * 0.9, ms[i % ms.length], (g.random() - 0.5) * 6, 0)) break; } },
  HF15: { needs: [['Z007', 'Z064']], min: 6, weight: 6, build(g) { const ms = g.mouths(2), n = g.count(2, 4);
    for (let i = 0; i < n; i++) if (!g.put(g.pick(['Z007', 'Z064']), i * 0.8, ms[i % ms.length], (g.random() - 0.5) * 5, 0)) break; } },
  HF16: { needs: [['Z048', 'Z047']], min: 9, weight: 6, build(g) { const [m] = g.mouths(1), n = g.count(1, 3);
    for (let i = 0; i < n; i++) g.put(g.pick(['Z048', 'Z047']), i * 1.2, m, (i - 1) * 2.4, 0); line(g, 'Z001', g.count(3, 7), m, { at: 0.8 }); } },
  HF17: { needs: [['Z051', 'Z052']], min: 10, weight: 6, build(g) { const [m] = g.mouths(1), n = g.count(1, 3);
    for (let i = 0; i < n; i++) if (!g.put(g.pick(['Z051', 'Z052']), i * 1.4, m, (i - 1) * 2.6, 0)) break; line(g, 'Z001', g.count(2, 4), m, { at: 1.5 }); } },
  HF18: { needs: [Object.keys(bible.infected).slice(70)], min: 18, elite: true, weight: 9, build(g) { const [m] = g.mouths(1), id = g.pick(Object.keys(bible.infected).slice(70));
    g.put(id, 0, m, 0, 0); const f = g.pick(g.rank(1, 2)) ?? 'Z001'; for (let i = 0; i < 8; i++) g.put(f, 0.5 + Math.floor(i / 4) * 1.3, m, ((i % 4) - 1.5) * 1.8, 1); } },
  HF19: { needs: [['Z001']], from: 5, min: 10, weight: 8, build(g) { const families = [...new Set(g.pool.filter(z => !elite(z.id)).map(z => INFECTED[z.id].tags[0]))]; const chosen = [];
    while (chosen.length < 3 && families.length) chosen.push(families.splice(Math.floor(g.random() * families.length), 1)[0]);
    const ids = chosen.map(k => g.pick(g.pool.filter(z => INFECTED[z.id].tags[0] === k && !elite(z.id)).map(z => z.id))).filter(Boolean), ms = g.mouths(3), n = g.count(5, 9);
    for (let i = 0; i < n; i++) g.put(ids[i % ids.length], i * 0.5, ms[i % ms.length], (g.random() - 0.5) * 6, 0); } },
  // Tout le budget qui reste, en vingt secondes, par toutes les entrées.
  HF20: { needs: [['Z001']], from: 9, min: 40, weight: 2, all: true, build(g) { const ms = g.mouths(3); for (let i = 0; g.left >= 1 && i < 400; i++) { const id = g.pick(g.pool.map(z => z.id));
    if (!id || !g.put(id, g.random() * 20, ms[i % ms.length], (g.random() - 0.5) * 12, 0)) break; } } }
};
export const FORMATIONS = Object.fromEntries(Object.values(bible.formations).map(f => [f.id, { ...f, ...PLANS[f.id] }]));

// Budget commun à toute la journée : rien n'est posé sans être payé.
function pen(s, pool, day, forced) {
  const random = s.hordeRandom, slots = s.map.slots?.length ? s.map.slots : [{ x: 0, z: -9 }], cx = slots.reduce((n, o) => n + o.x, 0) / slots.length,
    cz = slots.reduce((n, o) => n + o.z, 0) / slots.length;
  const rate = s.rules.mutationRate ?? (!plain(s) && day >= 8 ? 0.12 : 0), max = s.rules.eliteMax ?? (day < 8 ? 1 : day < 10 ? 2 : 3),
    side = s.map.mouthWidth ?? Math.min(9, s.map.bounds.x * 0.6);
  const g = {
    pool, random, left: 0, base: 0, end: 0, out: [], tag: null, units: [[]],
    has: id => pool.some(z => z.id === id), elites: () => g.elite < max, elite: 0,
    // Espèces de base de la carte dont le coût tient entre deux bornes.
    rank: (a, b) => pool.filter(z => z.cost >= a && z.cost <= b).map(z => z.id),
    count: (a, b) => a + Math.floor(random() * (b - a + 1)),
    pick(ids) { let list = pool.filter(z => ids.includes(z.id) && z.cost <= g.left && (!elite(z.id) || g.elites()));
      if (!list.length && forced) list = ids.filter(id => INFECTED[id].cost <= g.left).map(id => ({ id, weight: 1 })); let roll = random() * list.reduce((n, z) => n + z.weight, 0);
      return (list.find(z => (roll -= z.weight) < 0) ?? list[0])?.id ?? null; },
    // n entrées aussi éloignées que possible les unes des autres.
    mouths(n) { const seen = Array.from({ length: n > 1 ? 12 : 1 }, () => s.map.mouth(random, day)), list = [seen[0]];
      while (list.length < n) list.push(seen.reduce((a, b) => { const far = m => Math.min(...list.map(o => Math.hypot(o.x - m.x, o.z - m.z))); return far(b) > far(a) ? b : a; })); return list; },
    put(id, delay, m, wide, back) {
      if (!id) return false; let { cost } = INFECTED[id], mutation; if (rate > 0 && !elite(id) && random() < rate) { mutation = pickMutation(id, random);
        if (Math.ceil(cost * 1.25) <= g.left) cost = Math.ceil(cost * 1.25); else mutation = undefined; } if (cost > g.left) return false;
      const dx = cx - m.x, dz = cz - m.z, l = Math.hypot(dx, dz) || 1, w = clamp(wide, -side, side), e = { ...m, id, at: Math.min(g.end - 0.5, g.base + delay),
        x: m.x - dz / l * w - dx / l * back,
        z: m.z + dx / l * w - dz / l * back }; if (Math.abs(m.x) <= s.map.bounds.x) e.x = clamp(e.x, -s.map.bounds.x + 0.5, s.map.bounds.x - 0.5);
      if (mutation) e.mutation = mutation; if (g.tag) { e.formation = g.tag; if (!g.led) { e.lead = true; g.led = true; } } if (elite(id)) g.elite++; g.left -= cost; g.out.push(e); g.units.at(-1).push(e); return true;
    },
    // Joue une formation avec une part du budget ; renvoie ce qu'elle a coûté.
    play(id, at, allowance) { const before = g.left; g.left = Math.min(before, allowance); const start = g.left; g.base = at; g.tag = id; g.led = false; g.units.push([]); FORMATIONS[id].build(g);
      const spent = start - g.left; g.tag = null; g.left = before - spent; return spent; }
  };
  return g;
}
// Une formation à la demande, pour un mode ou un événement : liste d'apparitions à partir de l'instant `at`.
export function formation(s, id, budget, at = s.dayTime + 1.3) { install(s); const g = pen(s, roster(s), s.day, true); g.left = budget; g.end = Infinity; g.play(id, at, budget);
  return g.out.sort((a, b) => a.at - b.at); }

// Comble les trous d'une journée (D284) : la même horde, au même prix, mieux répartie. Tant que rien n'arrive pendant plus de HOLE secondes, le groupe le plus entassé des environs s'y déplace, tout entier.
// Aucun tirage : seule l'heure change, jamais l'espèce, le nombre ni l'entrée.
export const HOLE = 6;
function spread(units, length) {
  const list = units.filter(u => u.length).map(u => { const at = u.map(e => e.at); return { u, from: Math.min(...at), to: Math.max(...at), cost: u.reduce((n, e) => n + INFECTED[e.id].cost, 0) }; });
  for (let pass = 0; pass < 60; pass++) {
    const times = list.flatMap(o => o.u.map(e => e.at)).concat(0, length * 0.92).sort((a, b) => a - b); let a = 0, wide = HOLE; for (let i = 1; i < times.length; i++) if (times[i] - times[i - 1] > wide) { wide = times[i] - times[i - 1]; a = times[i - 1]; } if (wide === HOLE) return;
    const goal = a + Math.min(wide / 2, HOLE - 1); let best = null, top = 0;
    for (const o of list) {
      if (o.to - o.from > 12) continue; // l'Apocalypse reste au pic
      // Ce que son départ découvre doit rester plus court que le trou qu'il comble.
      const rest = list.flatMap(q => (q === o ? [] : q.u.map(e => e.at))).concat(0, length * 0.92), left = Math.max(...rest.filter(t => t <= o.to)), right = Math.min(...rest.filter(t => t >= o.from && t >= left)); if (right - left > Math.max(HOLE, wide * 0.7) || goal + o.to - o.from > length - 0.5) continue;
      const crowd = list.reduce((n, q) => n + (Math.abs(q.from - o.from) < 5 ? q.cost : 0), 0), v = crowd / (4 + Math.abs(o.from - goal)); if (v > top) { top = v; best = o; }
    }
    if (!best) return; const move = goal - best.from; for (const e of best.u) e.at += move; best.from += move; best.to += move;
  }
}

// Les deux jours de Dead Downtown que la bible annonce (D287), sans tirage : la même horde, au même prix, autrement rangée.
// Jour 3, « Flancs » : tous entrent par les deux rues, par paires, au même instant. Jour 7, « Brute escortée » : les six Walkers les plus proches dans le temps entourent chaque Brute.
const lane = e => Math.round(e.x / 9);
function arrange(list, day, length) {
  list.sort((a, b) => a.at - b.at);
  if (day === 3) { list.forEach((e, i) => { const side = i % 2 ? 1 : -1; e.x += (side - lane(e)) * 9; if (i % 2) e.at = list[i - 1].at; }); }
  if (day === 7) { const free = new Set(list.filter(e => e.id === 'Z001')); for (const b of list.filter(e => e.id === 'Z021')) {
    const near = [...free].filter(e => Math.abs(e.at - b.at) < 9).sort((p, q) => Math.abs(p.at - b.at) - Math.abs(q.at - b.at)).slice(0, 6); if (near.length < 4) continue;
    near.forEach((e, i) => { free.delete(e); e.x = clamp(b.x + (i % 2 ? 1 : -1) * (1.6 + (i % 3) * 0.5), -14.5, 14.5); e.z = b.z; e.at = Math.min(length - 0.5, b.at + 0.6 + Math.floor(i / 2) * 0.9); }); } }
}

export function schedule(s) {
  if (s.grand) return s.grand.schedule();
  install(s); s.corpses = []; s.order = null; const { hordeRandom: random, day, rules } = s, at = Math.min(day, rules.days.length) - 1, length = rules.days[at],
    threat = rules.threat[Math.min(at, rules.threat.length - 1)];
  const total = Math.floor(threat * rules.density * rules.crisis * (s.pace ?? 1)), season = rules.rosterDay ?? day, all = roster(s); let pool = all.filter(z => z.fromDay <= season);
    if (!pool.length) pool = [all.reduce((a, b) => (b.fromDay < a.fromDay ? b : a))];
  const forced = [rules.formation ?? []].flat().filter(id => FORMATIONS[id]), reference = plain(s) && !forced.length, list = []; let start = 0, carry = 0;
  const g = pen(s, pool, day, forced.length > 0), even = s.config.rhythm !== false; g.end = length;
  const possible = (left, i) => Object.values(FORMATIONS).filter(f => !(even && f.all && i !== 2) && (f.from ?? 1) <= season && (f.min ?? 4) <= left && f.needs.every(ids => pool.some(z => ids.includes(z.id) && z.cost <= left)) && (!f.elite || g.elites()));
  data.rhythm.duration.forEach((share, i) => {
    if (g.spentAll) return; const span = share * length; let budget = total * data.rhythm.budget[i] + carry;
    if (reference) while (budget >= 1) {
      const options = pool.filter(z => z.cost <= budget); if (!options.length) break; let roll = random() * options.reduce((n, z) => n + z.weight, 0);
      const z = options.find(o => (roll -= o.weight) < 0) ?? options[0]; budget -= z.cost; list.push({ id: z.id, at: start + random() * span, ...s.map.mouth(random, day) });
    } else {
      g.left = budget;
      for (let turn = 0; g.left >= 1 && turn < 300; turn++) {
        const when = start + random() * span * 0.75, options = forced.length ? forced.map(id => FORMATIONS[id]) : possible(g.left, i); let spent = 0;
        if (options.length && (forced.length || random() < 0.45)) {
          let roll = random() * options.reduce((n, f) => n + f.weight, 0); const f = options.find(o => (roll -= o.weight) < 0) ?? options[0];
          // L'Apocalypse prend aussi ce que les segments suivants avaient en réserve.
          // Depuis D284, elle ne vient qu'au pic et n'en prend que sept dixièmes : avant, elle vidait la journée en vingt secondes et laissait jusqu'à une minute et demie sans personne.
          if (even && f.all) spent = g.play(f.id, Math.min(when, start + span - 20), Math.max(f.min, g.left * 0.7)); else if (f.all) { if (!g.spentAll) g.left += total * data.rhythm.budget.slice(i + 1).reduce((n, v) => n + v, 0); g.spentAll = true;
            } if (!spent) spent = g.play(f.id, f.all ? start : when, f.all ? g.left : Math.max(f.min ?? 4, g.left * 0.6));
        }
        if (!spent) { const id = g.pick(pool.map(z => z.id)); if (!id) break; const [m] = g.mouths(1); g.base = start + random() * span; g.units.push([]);
          for (let n = 0; n < (PACK[id] ?? 1); n++) if (!g.put(id, n * 0.2, m, PACK[id] ? (n - 1) * 1.2 : 0, 0)) break; }
      }
      budget = g.left;
    }
    carry = budget; start += span;
  });
  if (even && !reference && !forced.length) spread(g.units, length);
  if (even && reference && rules.days === data.days) arrange(list, day, length);
  if (reference && rules.mutationRate) for (const e of list) if (random() < rules.mutationRate) e.mutation = pickMutation(e.id, random);
  return list.concat(g.out).sort((a, b) => a.at - b.at);
}

// Portier, à chaque pas : annonce les spéciaux 1,2 s avant leur entrée, tient la horde sous 90 et sous trois types spéciaux à la fois. Ceux qui attendent entrent plus tard.
export function gate(s, dt) {
  const q = s.queue; if (s.phase !== 'combat' || !q?.length || q[0].at > s.dayTime + 1.4) return; const now = s.dayTime; let count = s.foes.length, moved = false, types = null;
  for (const e of q) {
    if (e.at > now + 1.4) break;
    if (e.lead && !e.led) { e.led = true; const f = FORMATIONS[e.formation]; s.emit('formation', { id: f.id, name: f.name, ask: f.ask, x: e.x, z: e.z, seconds: Math.max(0, e.at - now) }); }
    if (!e.told && special(e.id)) { e.told = true; if (e.at < now + 1.2) { e.at = now + 1.2; moved = true;
      } s.emit('incoming', { id: e.id, name: INFECTED[e.id].name, x: e.x, y: e.y ?? 0, z: e.z, seconds: e.at - now }); }
    if (e.at > now + dt) continue;
    if (count >= MAX_FOES) { e.at = now + 0.4; moved = true; continue; }
    if (special(e.id) && s.dayEvent !== 'EVH08') { types ??= new Set(s.foes.filter(f => special(f.id) && !f.free).map(f => f.id)); if (types.size >= 3 && !types.has(e.id)) { e.at = now + 1.5;
      moved = true; continue; } types.add(e.id); }
    count++;
  }
  if (moved) q.sort((a, b) => a.at - b.at);
}
