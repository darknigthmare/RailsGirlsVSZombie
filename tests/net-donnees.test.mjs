// Page 14 : identifiants uniques, renvois résolus, aucun cycle ; et toute transition d'état absente de la liste lève une erreur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { RESEARCH } from '../src/meta/research.js';
import { Siege } from '../src/sim/siege.js';
import { play } from '../tools/balance/robot.mjs';
import { MODES } from '../src/sim/modes/index.js';

test('catalogue : identifiants uniques et clé égale à l’identifiant', () => {
  for (const [kind, o] of Object.entries(bible)) { const list = Object.values(o).filter(x => x?.id); assert.equal(new Set(list.map(x => x.id)).size, list.length, kind); if (!Array.isArray(o)) for (const [k, v] of Object.entries(o)) if (v?.id) assert.equal(k, v.id, kind); }
  const evolutions = Object.values(bible.weapons).flatMap(w => w.evolutions.map(e => e.id)); assert.equal(evolutions.length, 240); assert.equal(new Set(evolutions).size, 240); assert.equal(new Set(RESEARCH.map(r => r.id)).size, RESEARCH.length);
});
test('catalogue : chaque renvoi mène quelque part', () => {
  /* Stalker Prime (D15) : variante de Z076, hors des trente fiches. */ const names = new Set(Object.values(bible.heroes).map(h => h.name)), bosses = new Set(Object.values(bible.bosses).map(b => b.name)), ok = (table, id, where) => assert.ok(bible[table][id], `${where} : ${id}`);
  for (const h of Object.values(bible.heroes)) { ok('platforms', h.platform, h.name); assert.ok(h.age >= 20, h.name); } for (const e of Object.values(bible.events)) assert.ok(names.has(e.hero), e.id); for (const d of Object.values(bible.duos)) for (const n of d.pair) assert.ok(names.has(n), d.id);
  for (const b of Object.values(bible.bosses)) if (/^M\d/.test(b.arena)) ok('maps', b.arena, b.id); for (const c of bible.chapters) { if (/^M\d/.test(c.map)) ok('maps', c.map, c.name); assert.ok(bosses.has(c.boss) || c.boss === 'Stalker Prime', `${c.name} : ${c.boss}`); for (const n of c.recruits ?? []) assert.ok(n === 'Toutes' || names.has(n), `${c.name} : ${n}`); }
  for (const m of Object.values(bible.maps)) for (const w of m.weather) ok('weather', w, m.id); for (const f of bible.fusions) for (const id of f.needs) ok('cards', id, f.id); for (const id of Object.keys(MODES)) ok('modes', id, 'MODES'); assert.equal(Object.keys(MODES).length, 24);
});
test('recherche : chaque préalable existe et aucun ne tourne en rond', () => {
  const by = Object.fromEntries(RESEARCH.map(r => [r.id, r])), done = new Set(), needs = r => [r.needs ?? r.after ?? []].flat().filter(x => typeof x === 'string' && /^RS/.test(x)); const visit = (r, path) => { assert.ok(!path.includes(r.id), [...path, r.id].join(' → ')); if (done.has(r.id)) return; for (const n of needs(r)) { assert.ok(by[n], `${r.id} : ${n}`); visit(by[n], [...path, r.id]); } done.add(r.id); }; for (const r of RESEARCH) visit(r, []); assert.equal(done.size, RESEARCH.length); assert.ok(RESEARCH.some(r => needs(r).length));
});

// Phases de la simulation. shop couvre DAY_RESULTS, SHOP et CONSTRUCTION d'après le premier jour ; boss et judgment, FINAL_ASSAULT.
const NEXT = { construction: ['combat'], combat: ['shop', 'boss', 'judgment', 'victory', 'defeat'], shop: ['combat', 'judgment'], judgment: ['boss', 'victory'], boss: ['victory', 'defeat', 'shop'], victory: [], defeat: [] };
test('états : aucune transition hors de la liste, sur des parties entières', () => {
  const seen = new Set(), own = Object.getOwnPropertyDescriptor(Siege.prototype, 'phase'); assert.equal(own, undefined);
  Object.defineProperty(Siege.prototype, 'phase', { configurable: true, get() { return this.$phase; }, set(v) { const from = this.$phase; if (from !== undefined && from !== v) { assert.ok(NEXT[from]?.includes(v), `${this.config?.mode} : ${from} → ${v}`); seen.add(`${from} → ${v}`); } this.$phase = v; } });
  try { for (const c of [{ mode: 'MODE001', seed: 3, crisis: '0' }, { mode: 'MODE001', seed: 1, crisis: 'IV' }, { mode: 'MODE005', seed: 3, crisis: '0', series: 5 }, { mode: 'MODE013', seed: 3, crisis: 'I' }, { mode: 'MODE011', seed: 2, crisis: '0', second: { hero: 'Raven', weapon: 'W009' } }, { mode: 'MODE019', seed: 1, lab: { foes: ['Z001'], count: 4, seconds: 10 } }]) assert.ok(['victory', 'defeat'].includes(play(c).phase), c.mode); } finally { delete Siege.prototype.phase; }
  for (const k of ['construction → combat', 'combat → shop', 'shop → combat']) assert.ok(seen.has(k), k); console.log([...seen].join(' ; '));
});
