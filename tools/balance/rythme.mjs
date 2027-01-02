// Rythme des cartes, jour par jour, dans la vraie simulation : node tools/balance/rythme.mjs <cartes|toutes> [main] [crise] [graines 1-3] [simple|habitue] [jours|bilan|causes|paires|json]
// Une minute environ pour cinq cartes, trois graines. OLD=1 joue les règles de la version 11 du journal. NEUTRE=1 retire à la carte tout ce qui la distingue (témoin).
//   1er      seconde de la première apparition                 rép.    secondes entre l'apparition et le premier coup possible si personne ne tire (le plus pressé, puis la médiane)
//   proches  infectés à moins de 10 m d'un générateur : pic / moyenne      fronts  groupes séparés de plus de 25° vus de la tourelle : moyenne, et part du temps à deux ou plus
//   pression plus long temps avec un infecté proche (trous d'une seconde ignorés)      vide    plus long temps sans un seul infecté debout
//   1 dir.   part des tranches de 10 s où tous les infectés qui comptent tiennent dans 30°      gén.    générateurs frappés / perdus      mort s. générateurs passés de 70 % à rien en 4 s
//   réseau part d'intégrité gardée le soir, moyenne des jours        charge  à la fin de la partie
//   même     ressemblance avec la veille : espèces × provenance, 1 = jours identiques
import { pathToFileURL } from 'node:url';
import { Siege, STEP } from '../../src/sim/siege.js';
import { MAPS } from '../../src/sim/maps/index.js';
import { PACE } from '../../src/sim/maps/pace.js';
import { Robot } from './robot.mjs';
import { MapRobot } from './habitue.mjs';

// PACE=0.8 essaie une autre menace que celle de src/sim/maps/pace.js, sur toutes les cartes demandées.
if (process.env.PACE) for (const id in MAPS) PACE[id] = Array(4).fill(+process.env.PACE);
export const IDS = Object.keys(MAPS), OLD = { rhythm: false };
const RAD = 180 / Math.PI, avg = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0), med = l => (l.length ? [...l].sort((a, b) => a - b)[l.length >> 1] : 0), turn = a => ((a + 540) % 360) - 180;
// Plus petit arc qui contient une part des directions, en degrés.
export function arc(list, share = 1) { if (list.length < 2) return 0; const a = list.map(v => ((v % 360) + 360) % 360).sort((x, y) => x - y), n = a.length, k = Math.max(1, Math.ceil(n * share)) - 1; let best = 360; for (let i = 0; i < n; i++) { const j = i + k, v = (j < n ? a[j] : a[j - n] + 360) - a[i]; if (v < best) best = v; } return best; }
export function groups(list, gap = 25) { if (!list.length) return 0; const a = list.map(v => ((v % 360) + 360) % 360).sort((x, y) => x - y); let cuts = 0; for (let i = 0; i < a.length; i++) if (((a[(i + 1) % a.length] - a[i] + 360) % 360 || (a.length === 1 ? 360 : 0)) > gap) cuts++; return Math.max(1, cuts); }
const same = (a, b) => { const na = Object.values(a).reduce((x, y) => x + y, 0) || 1, nb = Object.values(b).reduce((x, y) => x + y, 0) || 1; return [...new Set([...Object.keys(a), ...Object.keys(b)])].reduce((n, k) => n + Math.min((a[k] ?? 0) / na, (b[k] ?? 0) / nb), 0); };
// Allure d'une journée, lue sur les arrivées : silences et sommets par tranche de 3 s, part de l'entrée principale par tranche de 10 s, et combien de fois elle change.
const lane = q => Math.round(Math.atan2(q.x, -q.z) * RAD / 12);
export function gait(q, length) {
  const bins = Array(Math.ceil(length / 3)).fill(0), turns = []; for (const e of q) bins[Math.min(bins.length - 1, Math.floor(e.at / 3))]++;
  for (let t = 0; t < length; t += 10) { const n = {}, l = q.filter(e => e.at >= t && e.at < t + 10); for (const e of l) n[lane(e)] = (n[lane(e)] ?? 0) + 1; const best = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; if (best) turns.push([best[0], best[1] / l.length]); }
  return { mute: bins.filter(n => !n).length / bins.length, crest: Math.max(...bins) / Math.max(1, q.length), main: avg(turns.map(o => o[1])), swap: turns.slice(1).filter((o, i) => o[0] !== turns[i][0]).length / Math.max(1, turns.length - 1) };
}
const fresh = day => ({ day, length: 0, first: null, reach: [], near: [], groups: [], one: [], hot: 0, rest: 0, struck: new Set(), lost: 0, sudden: 0, kills: 0, mapKills: 0, mix: {}, from: {}, use: {}, tools: 0, switches: 0, moved: 0, charge: 0 });

export function listen(config, { skill = 'regulier', robot = Robot, seconds = 4500 } = {}) {
  const s = new Siege(config); if (process.env.NEUTRE) s.map = { ...s.map, step: undefined, start: undefined, end: undefined, effects: [] }, s.fx.set('map', []), s.props = [];
  const r = new robot(s, skill), days = []; let d = null, hot = 0, cold = 0, rest = 0, slot = [], past = new Map(), wasX = 0;
  // Qui frappe le réseau et la pilote : sans cette liste, on corrige un chiffre au lieu d'une cause.
  const harm = {}, pain = {}, gen0 = s.hurtGen, pil0 = s.hurtPilot, who = f => f?.id ?? f?.kind ?? (f?.gas !== undefined ? 'incendie' : 'carte');
  s.hurtGen = function (g, v, from) { const h = g.hp; gen0.call(this, g, v, from); if (h > g.hp && this.phase === 'combat') harm[who(from)] = (harm[who(from)] ?? 0) + h - g.hp; }; s.hurtPilot = function (v, from) { const h = this.pilot.hp; pil0.call(this, v, from); if (h > this.pilot.hp && this.phase === 'combat') pain[who(from)] = (pain[who(from)] ?? 0) + h - this.pilot.hp; };
  const close = () => { if (!d) return; d.hot = Math.max(d.hot, hot); d.rest = Math.max(d.rest, rest); if (slot.length) d.one.push(arc(slot, 0.9) <= 30 ? 1 : 0); d.charge = s.charge; d.hp = avg(s.gens.map(g => g.hp / g.max)); days.push(d); d = null; };
  for (let t = 0, n = 0; t < seconds; t += STEP, n++) {
    if (s.phase === 'victory' || s.phase === 'defeat') break;
    if (s.phase === 'construction' || s.phase === 'shop') { close(); r.spend(); if (s.phase !== 'judgment') { s.startDay(); d = fresh(s.day); d.gait = gait(s.queue, s.left); hot = cold = rest = 0; slot = []; past.clear(); wasX = s.pilot.travelled; for (const q of s.queue) { const k = Math.round((Math.atan2(q.x - 0, -q.z) * RAD) / 30) * 30; d.mix[q.id] = (d.mix[q.id] ?? 0) + 1; d.from[k] = (d.from[k] ?? 0) + 1; } } }
    const was = s.phase; s.step(STEP, r.input());
    for (const e of s.drain()) {
      if (!d || was !== 'combat') continue;
      if (e.type === 'spawn' && !e.foe.boss) { const f = e.foe, l = Math.min(...s.targets().map(g => Math.hypot(g.x - f.x, g.z - f.z)), 99); d.first ??= s.dayTime; if (!f.free) d.reach.push(Math.max(0, l - Math.max(f.range, 0) - 0.5) / f.speed); }
      if (e.type === 'death' && e.source) { d.kills++; if (['map', 'decor'].includes(e.source)) d.mapKills++; }
      if (e.type === 'prop' && !['chest', 'civil'].includes(e.prop.kind)) d.tools++;
      if (e.type === 'switch') d.switches++; if (e.type === 'genDown') d.lost++;
      if (e.type === 'map') { const k = e.what ?? e.kind; d.use[k] = (d.use[k] ?? 0) + 1; }
    }
    if (!d || s.phase !== 'combat' || n % 15) continue;
    d.length = s.dayTime; d.moved = s.pilot.travelled - wasX; const p = s.pilot, gens = s.targets(), from = f => Math.min(99, ...gens.map(g => Math.hypot(g.x - f.x, g.z - f.z))), up = s.foes.filter(f => !f.docile && !f.hidden), close2 = up.filter(f => from(f) < 10), look = f => Math.atan2(f.x - p.x, -(f.z - p.z)) * RAD;
    d.near.push(close2.length); const seen = up.filter(f => from(f) < 22).map(look); if (seen.length) d.groups.push(groups(seen));
    slot.push(...[...up].sort((a, b) => from(a) - from(b)).slice(0, 6).map(look)); if (n % 600 === 0 && n) { if (slot.length) d.one.push(arc(slot, 0.9) <= 30 ? 1 : 0); slot = []; }
    if (close2.length) { hot += 0.25 + cold; cold = 0; d.hot = Math.max(d.hot, hot); } else if (hot && cold < 1) cold += 0.25; else hot = cold = 0;
    if (up.length) rest = 0; else { rest += 0.25; d.rest = Math.max(d.rest, rest); }
    for (const g of s.gens) { const h = past.get(g.uid) ?? []; h.push(g.hp / g.max); if (h.length > 17) h.shift(); past.set(g.uid, h); if (h.length > 1 && h.at(-1) < h.at(-2)) d.struck.add(g.uid); if (!g.hp && h.at(-2) > 0 && Math.max(...h) >= 0.7) d.sudden++; }
  }
  close(); days.forEach((o, i) => { o.same = i ? same(o.mix, days[i - 1].mix) * same(o.from, days[i - 1].from) : null; });
  return { s, days, harm, pain, won: s.phase === 'victory', minutes: s.time / 60 };
}
// Réunit les parties d'une carte : moyennes par jour, puis pour la partie.
export function gather(runs) {
  const last = Math.max(...runs.map(r => r.days.length)), rows = [];
  for (let i = 0; i < last; i++) { const l = runs.map(r => r.days[i]).filter(Boolean), m = f => avg(l.map(f)); const all = l.flatMap(d => d.reach).sort((a, b) => a - b);
    rows.push({ day: i + 1, n: l.length, first: m(d => d.first ?? d.length), quick: m(d => (d.reach.length ? Math.min(...d.reach) : 0)), reach: med(all), peak: m(d => Math.max(0, ...d.near)), near: m(d => avg(d.near)), fronts: m(d => avg(d.groups)), two: m(d => avg(d.groups.map(g => (g > 1 ? 1 : 0)))), one: m(d => avg(d.one)), hot: m(d => d.hot), rest: m(d => d.rest), struck: m(d => d.struck.size), lost: m(d => d.lost), sudden: m(d => d.sudden), kills: m(d => d.kills), mapKills: m(d => d.mapKills), tools: m(d => d.tools), switches: m(d => d.switches), moved: m(d => d.moved), hp: m(d => d.hp), same: avg(l.map(d => d.same).filter(v => v !== null)), charge: m(d => d.charge), length: m(d => d.length) }); }
  const keys = Object.keys(rows[0]).filter(k => k !== 'day' && k !== 'n'), sum = Object.fromEntries(keys.map(k => [k, avg(rows.map(r => r[k]))])); const use = {}; for (const r of runs) for (const d of r.days) for (const k in d.use) use[k] = (use[k] ?? 0) + d.use[k] / runs.length;
  const total = k => { const o = {}; for (const r of runs) for (const id in r[k]) o[id] = (o[id] ?? 0) + r[k][id]; const n = Object.values(o).reduce((a, b) => a + b, 0) || 1; return Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, v]) => `${id} ${Math.round(v / n * 100)}%`).join(', '); };
  const pile = k => { const o = {}; for (const r of runs) for (const d of r.days) for (const id in d[k]) o[id] = (o[id] ?? 0) + d[k][id]; return o; };
  const gaits = runs.flatMap(r => r.days.filter(d => d.day >= 3).map(d => d.gait)), pace = Object.fromEntries(['mute', 'crest', 'main', 'swap'].map(k => [k, avg(gaits.map(o => o[k]))]));
  return { gait: pace, mix: pile('mix'), from: pile('from'), harm: total('harm'), pain: total('pain'), rows, sum: { ...sum, rest: Math.max(...rows.map(r => r.rest)), hot: Math.max(...rows.map(r => r.hot)), peak: Math.max(...rows.map(r => r.peak)), lost: rows.reduce((n, r) => n + r.lost, 0), charge: avg(runs.map(r => r.days.at(-1).charge)), sudden: rows.reduce((n, r) => n + r.sudden, 0), tools: rows.reduce((n, r) => n + r.tools, 0), share: rows.reduce((n, r) => n + r.mapKills, 0) / Math.max(1, rows.reduce((n, r) => n + r.kills, 0)) }, use, won: runs.filter(r => r.won).length, n: runs.length, minutes: avg(runs.map(r => r.minutes)), days: avg(runs.map(r => r.days.length)), ends: runs.map(r => (r.won ? 'V' : (r.s.reason ?? '?')[0] + r.s.day)).join(' ') };
}
const f = (v, n = 0, w = 6) => (v ?? 0).toFixed(n).padStart(w), pc = (v, w = 5) => (Math.round(v * 100) + '%').padStart(w);
const line = (name, r) => `${name.padEnd(6)}${f(r.first, 1)}${f(r.quick, 1)}${f(r.reach, 1)}${f(r.peak, 0, 5)}${f(r.near, 1, 5)}${f(r.fronts, 1)}${pc(r.two)}${pc(r.one, 7)}${f(r.hot, 0, 7)}${f(r.rest, 1)}${f(r.struck, 1)}${f(r.lost, 1, 5)}${f(r.sudden, 1, 5)}${f(r.tools, 1)}${pc(r.share ?? r.mapKills / Math.max(1, r.kills), 7)}${f(r.switches, 0, 5)}${f(r.same, 2)}${pc(r.hp, 7)}${f(r.charge, 0, 5)}`;
const HEAD = `${'jour'.padEnd(6)}   1er  rép.  méd.  pic moy. fronts 2+  1 dir.  press.  vide  gén. perd. mort outils  carte aig.  même  réseau charge`;
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [maps = 'M001', skill = 'regulier', crisis = '0', seeds = '1-3', who = 'simple', out = 'bilan'] = process.argv.slice(2), [from, to = from] = seeds.split('-').map(Number), list = maps === 'toutes' ? IDS : maps.split(','), all = {};
  if (out !== 'json') console.log(`${skill}, Crise ${crisis}, graines ${seeds}, robot ${who}\n${HEAD}`);
  for (const map of list) { const runs = []; for (let seed = from; seed <= to; seed++) runs.push(listen({ map, seed, crisis, ...(process.env.OLD && OLD) }, { skill, robot: who === 'habitue' ? MapRobot : Robot })); const g = all[map] = gather(runs); delete g.s; if (out === 'json') continue;
    if (out === 'jours') for (const r of g.rows) console.log(line(`J${r.day}`, r)); if (out === 'causes') console.log('réseau :', g.harm, '| pilote :', g.pain); console.log(line(map, g.sum), ` ${g.won}/${g.n}`, `${g.minutes.toFixed(1)} min`, g.ends, out === 'jours' ? JSON.stringify(g.use, (k, v) => (typeof v === 'number' ? +v.toFixed(1) : v)) : ''); }
  // Les couples de cartes qui se ressemblent le plus : même faune, mêmes provenances, mêmes pressions (1 = jumelles).
  if (out === 'paires') { const keys = ['near', 'fronts', 'one', 'reach', 'hot', 'struck'], ids = Object.keys(all), span = Object.fromEntries(keys.map(k => { const l = ids.map(i => all[i].sum[k]); return [k, Math.max(...l) - Math.min(...l) || 1]; })), pairs = [];
    const steps = ['mute', 'crest', 'main', 'swap'], wide = Object.fromEntries(steps.map(k => { const l = ids.map(i => all[i].gait[k]); return [k, Math.max(...l) - Math.min(...l) || 1]; }));
    ids.forEach((a, i) => ids.slice(i + 1).forEach(b => { const A = all[a], B = all[b], play = 1 - avg(keys.map(k => Math.abs(A.sum[k] - B.sum[k]) / span[k])), m = same(A.mix, B.mix), w = same(A.from, B.from); const pas = 1 - avg(steps.map(k => Math.abs(A.gait[k] - B.gait[k]) / wide[k])); pairs.push([(play + m + w) / 3, a, b, m, w, play, pas]); }));
    for (const [v, a, b, m, w, play, pas] of pairs.sort((x, y) => y[0] - x[0]).slice(0, 12)) console.log(a, b, v.toFixed(2), `faune ${m.toFixed(2)}`, `provenance ${w.toFixed(2)}`, `pression ${play.toFixed(2)}`, `allure ${pas.toFixed(2)}`, `avec l'allure ${((v * 3 + pas) / 4).toFixed(2)}`); }
  if (out === 'json') console.log(JSON.stringify(all));
}
