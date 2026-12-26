// Promesses de la bible (pages 04, 08 et 11) qui n'avaient pas d'écran : chemins des héroïnes, monde, missions de faction, rescapés au travail, médailles, trains, festivals.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bible } from '../src/sim/core.js';
import { Siege } from '../src/sim/siege.js';
import { Profile } from '../src/meta/profile.js';
import * as camp from '../src/meta/campaign.js';
import { SHOPS, FESTIVALS, FURNITURE, craftCost, offer, prestigePaints, claimPaint, MEDAL_PRICE } from '../src/meta/economy.js';
import { refuge, helpRule, HELP_STEPS } from '../src/meta/refuge.js';
import { CAST, NAMES, ROOMS, RESIDENTS } from '../src/data/elysium/index.js';
import { PATHS } from '../src/data/elysium/chemins.js';
import { TRAINS } from '../src/data/elysium/trains.js';
import { DATES, ANSWERS } from '../src/data/elysium/monde.js';
import { PLAN } from '../src/ui/elysium/plans.js';
import { FETES, dresses } from '../src/ui/elysium/fetes.js';
import { mould } from '../src/ui/elysium/baker.js';
import * as life from '../src/ui/elysium/life.js';

const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }; };
const fresh = () => { globalThis.localStorage ??= store(); const p = new Profile(); p.save = () => {}; for (const h of Object.values(p.data.heroes)) h.unlocked = true; return p; };

test('chaque héroïne a trois étapes, qui avancent avec ses événements', () => {
  assert.deepEqual(Object.keys(PATHS).sort(), [...NAMES].sort()); const p = fresh();
  for (const n of NAMES) { assert.equal(PATHS[n].length, 3); assert.equal(life.path(p, n).length, 1); const d = p.data.heroes[n].events; CAST[n].events.slice(0, 4).forEach(e => { d[e.id] = {}; }); assert.equal(life.stage(p, n), 0); d[CAST[n].events[4].id] = {}; assert.equal(life.stage(p, n), 1); CAST[n].events.forEach(e => { d[e.id] = {}; }); assert.equal(life.path(p, n).length, 3); }
});
test('Marcus lit trois trains par matin, et toute la grille en huit matins', () => {
  const p = fresh(), seen = new Set(); for (let i = 0; i < 8; i++) { p.data.evening.count = i; const t = life.trains(p); assert.equal(t.trains.length, 3); t.trains.forEach(o => seen.add(o.id)); } assert.equal(seen.size, TRAINS.length); assert.equal(life.trains(p).last, null);
  p.data.history = [{ won: true, map: 'M007' }]; assert.equal(life.trains(p).last, bible.maps.M007.name); p.data.history = [{ won: false, map: 'M007' }]; assert.equal(life.trains(p).last, null);
});
test('une faction alliée confie sa mission, qui la rapproche du palier partenaire', () => {
  assert.deepEqual(camp.FACTION_MISSIONS.map(m => m.faction), Object.keys(bible.factions)); assert.equal(camp.MISSIONS.length, 60); const p = fresh();
  for (const m of camp.FACTION_MISSIONS) { p.data.factions[m.faction] = 49; assert.equal(camp.factionMission(p, m.faction).why, 'palier'); p.data.factions[m.faction] = 50; assert.equal(camp.factionMission(p, m.faction).why, 'chapitre'); p.data.campaign.done[m.chapter] = 1; assert.equal(camp.factionMission(p, m.faction).state, 'open'); assert.equal(camp.missionById(m.id), m); assert.equal(camp.missionConfig(m.id, p).map, m.map); }
  const before = p.data.resources.R08, game = new Siege({ seed: 1, ...camp.missionConfig('DIP04', p) }); game.phase = 'victory'; const out = camp.completeMission(p, game); assert.equal(out.first, true); assert.equal(p.data.factions.F04, 60); assert.equal(p.data.resources.R08, before + 1); assert.equal(camp.factionMission(p, 'F04').state, 'done');
});
test('les rescapés améliorent les services, par paliers, sans toucher au combat', () => {
  const p = fresh(), id = Object.keys(p.data.weapons)[0], c0 = craftCost(p, id).R01, s0 = offer(p, 'supplies', 'SUP01').cost.R01, f0 = offer(p, 'furniture', FURNITURE[0].id).cost.R07, h = p.data.heroes.Ashley, x0 = 90 + 6 * h.level;
  assert.equal(refuge(p).level, 0); assert.equal(helpRule(p, 'craft'), 0); p.data.campaign.civilians.saved = HELP_STEPS[3]; assert.equal(refuge(p).level, 4); assert.equal(refuge(p).next, null);
  assert.ok(craftCost(p, id).R01 < c0); assert.ok(offer(p, 'supplies', 'SUP01').cost.R01 < s0); assert.ok(offer(p, 'furniture', FURNITURE[0].id).cost.R07 < f0); assert.equal(life.train(p, 'Ashley').xp, Math.round(x0 * 1.4));
  assert.equal(offer(p, 'supplies', 'SUP01').cost.R01, Math.round(s0 * 0.8)); assert.ok(refuge(p).trades.every(t => t.people > 0 && t.percent > 0));
});
test('trois médailles donnent une peinture de Prestige, une seule fois', () => {
  const p = fresh(), all = prestigePaints(p); assert.equal(all.length, 40); assert.equal(claimPaint(p, all[0].id), false); p.data.resources.R08 = 7; assert.equal(claimPaint(p, all[0].id), true); assert.equal(p.data.resources.R08, 7 - MEDAL_PRICE.R08); assert.equal(claimPaint(p, all[0].id), false); assert.equal(claimPaint(p, 'P001'), false); assert.equal(prestigePaints(p).filter(o => o.owned).length, 1);
});
test('Dimitri tient boutique dans la salle que sa fiche annonce', () => { const s = SHOPS.find(o => o.id === 'dimitri'); assert.equal(s.room, 'Q08'); assert.ok(ROOMS.find(r => r.id === 'Q08').text.includes('Dimitri')); assert.equal(RESIDENTS.find(r => r.name === 'Dimitri').where[0], 'Q08'); });
test('l’annexe nomme exactement ce que le jeu contient', () => {
  const events = Object.fromEntries(NAMES.flatMap(n => CAST[n].events.map(e => [e.id, e.name]))), list = [...readFileSync(new URL('../docs/bible/18-annexe-catalogues.md', import.meta.url), 'utf8').matchAll(/`([A-Z]+\d+)` ([^·\n]+)/g)].map(m => [m[1], m[2].trim()]);
  assert.equal(list.length, 580); assert.deepEqual(list.filter(([id, name]) => (bible.costumes[id]?.name ?? bible.hair[id]?.name ?? events[id]) !== name), []);
});
test('le monde se raconte sans devancer la campagne', () => { assert.equal(DATES.length, 16); assert.equal(ANSWERS.length, 3); assert.equal(DATES.find(d => d.id === 'D05').after, 10); assert.equal(DATES.find(d => d.id === 'D06').after, 12); });
test('chaque festival pose ses objets dans onze salles, sans rien déplacer ni alourdir', () => {
  for (const f of FESTIVALS) for (const id of ['Q01', 'Q15', 'Q17', 'Q14', 'Q20', 'Q24', 'Q28', 'Q30', 'Q31', 'Q33', 'Q35']) {
    assert.ok(dresses(f.id, id), `${f.id} ${id}`); const job = { kind: 'room', id, open: true, age: 3, seed: Number(id.slice(1)), rays: 1 }, a = mould(job), b = mould({ ...job, fete: f.id }); assert.ok(b.P.every(Number.isFinite), `${f.id} ${id}`); assert.deepEqual(b.lamps.length, 3); if (!['Q01', 'Q15', 'Q17'].includes(id)) assert.ok(b.I.length / 3 < 45000, `${f.id} ${id} ${b.I.length / 3}`); const n = d => (d.P ?? d.position ?? Object.values(d).find(ArrayBuffer.isView)).length;
    assert.deepEqual(b.spots, a.spots); assert.ok(n(b) > n(a) * 1.02, `${f.id} ${id} ne change rien`); assert.ok(n(b) < n(a) * 2.6, `${f.id} ${id} trop lourd : ${n(a)} puis ${n(b)}`);
  }
  assert.equal(dresses(null, 'Q01'), false); assert.ok(Object.values(FETES).every(o => Object.keys(o).every(id => PLAN[id])));
});
