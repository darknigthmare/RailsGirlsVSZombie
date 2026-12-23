// Campagne et progression permanente réunies : la configuration de src/meta entre dans MODE002, son résultat en ressort.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { play } from '../tools/balance/robot.mjs';
import { chapterInfo, chapterMinutes, prepareConfig } from '../src/sim/modes/index.js';
import { consequences } from '../src/sim/modes/campaign.js';
import { Profile } from '../src/meta/profile.js';
import * as camp from '../src/meta/campaign.js';

const opened = n => { const p = new Profile(); for (let i = 1; i < n; i++) p.data.campaign.done[i] = { score: 60, rank: 'B', crisis: '0', times: 1 }; return p; };
test('vingt chapitres : carte, boss, points de vie et durée de la bible', () => {
  let last = 0; for (let n = 1; n <= 20; n++) {
    const s = new Siege({ mode: 'MODE002', chapter: n }), info = chapterInfo(n), m = chapterMinutes(n); assert.equal(s.map.id, bible.chapters[n - 1].map); assert.equal(camp.bossId(bible.chapters[n - 1].boss), info.bossId, `chapitre ${n}`); assert.equal(s.rules.boss, info.bossId); if (n !== 8) { assert.ok(s.rules.bossHp > last); last = s.rules.bossHp; }
    assert.ok(m >= 12 && m <= 25, `chapitre ${n} : ${m.toFixed(1)} min`); if (n < 20) assert.ok(s.task.text && s.task.goal > 0); else assert.ok(s.gens.length === 8 && s.lastDay === 30 && s.sectors.length === 4);
  }
});
test('la configuration de la progression est respectée : boss, points de vie, absente, choix', () => {
  const p = opened(20); for (const h of Object.keys(p.data.heroes)) p.unlock('heroes', h); p.data.records['lent:B004'] = { value: 170 }; p.data.records['lent:B002'] = { value: 90 }; p.data.campaign.choices = { steel: 'sign' };
  camp.depart(p); const c = camp.chapterConfig(p, 20), s = new Siege({ seed: 2, ...c }); assert.equal(s.rules.bossHp, 100000); assert.equal(s.superweapon, 'SW10'); assert.deepEqual(c.slowBosses.slice(0, 2), ['B004', 'B002']); assert.ok(c.absent); assert.notEqual(s.hero, c.absent); assert.equal(consequences(s.config.choices, 20).length, 1); assert.equal(consequences(s.config.choices, 13).length, 0);
  s.day = 9; s.phase = 'shop'; s.day = 8; s.startDay(); assert.ok(s.queue.some(q => q.name === `Écho de ${bible.bosses.B004.name}` && q.echo === 'B004')); assert.notEqual(prepareConfig({ mode: 'MODE002', chapter: 19, hero: 'Ashley', absent: 'Ashley' }).hero, 'Ashley');
});
test('un chapitre joué remplit civils et choix, puis se règle dans le profil', () => {
  const p = opened(5); let s; for (let seed = 1; seed < 6 && s?.phase !== 'victory'; seed++) s = play({ seed, ...camp.chapterConfig(p, 5) }); assert.equal(s.phase, 'victory'); assert.equal(s.civilians.total, camp.CIVILIANS[4]); assert.ok(s.civilians.saved > 0 && s.civilians.saved <= s.civilians.total); assert.ok(['open', 'shut'].includes(s.choices.cells));
  assert.deepEqual(s.result.civilians, { saved: s.civilians.saved, total: s.civilians.total }); const out = camp.settle(p, s); assert.equal(out.chapter.won, true); assert.ok(p.data.campaign.done[5]); assert.equal(p.data.campaign.choices.cells, s.choices.cells); assert.ok(out.chapter.civilians.saved >= s.civilians.saved);
});
test('une mission de MODE002 expose s.mission, émet « objective » et n’est pas prise pour un chapitre', () => {
  const s = new Siege({ seed: 1, mode: 'MODE002', mission: { id: 'MIS001', type: 'Récupération', map: 'M002', goal: { count: 2, days: 2 } } }); assert.equal(s.config.chapter, undefined); assert.equal(s.mission.need, 2); s.startDay(); s.drain(); s.task.done = 1; s.step(STEP, {}); const e = s.drain().find(o => o.type === 'objective'); assert.equal(e?.progress, 1); assert.equal(s.mission.progress, 1); assert.equal(e.mission, 'MIS001');
});
test('les missions du profil restent maîtresses quand elles arrivent dans MODE002', () => {
  const m = camp.MISSIONS[0], s = new Siege({ seed: 1, ...camp.missionConfig(m.id), mode: 'MODE002' }); assert.equal(s.plan, undefined); assert.equal(s.mission.kind, m.rule.kind); s.startDay(); for (let i = 0; i < 300; i++) s.step(STEP, {}); assert.ok(s.mode.objective(s).text);
});
