// Suites des choix de campagne : visibles plus tard, déterministes, jamais décisives, racontées jusque dans les fins.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import { AFTERMATH, echoesOf, futureOf } from '../src/sim/modes/aftermath.js';
import { CHOICES, ENDINGS, chapters, seeEnding } from '../src/meta/campaign.js';
import { ECHOES, storyOf } from '../src/meta/story.js';
import { Profile } from '../src/meta/profile.js';

const OPTIONS = CHOICES.flatMap(c => c.options.map(o => ({ key: `${c.id}:${o.id}`, id: c.id, option: o.id, chapter: c.chapter })));
const run = (chapter, choices, day, seconds = 60) => {
  const s = new Siege({ seed: 4, mode: 'MODE002', chapter, choices }); s.day = day; s.startDay(); s.hurtPilot = () => {}; const e = []; let allies = 0;
  for (let t = 0; t < seconds && s.phase === 'combat'; t += STEP) { s.step(STEP, {}); e.push(...s.drain()); allies = Math.max(allies, s.allies.length); } return { s, e, allies };
};

test('chaque option a au moins une suite visible, deux répliques plus tard et une phrase dans une fin', () => {
  assert.deepEqual(Object.keys(AFTERMATH).sort(), OPTIONS.map(o => o.key).sort());
  for (const o of OPTIONS) {
    const f = futureOf(o.id, o.option), seen = f.filter(e => ['allié', 'ennemi', 'météo'].includes(e.kind)); assert.ok(seen.length, o.key); for (const e of f) for (const n of e.chapters) assert.ok(n > o.chapter && n <= 20, `${o.key} ${n}`);
    const told = Object.entries(ECHOES).filter(([, l]) => l.some(([k]) => k === o.key)).map(([n]) => +n); assert.ok(told.length >= (o.id === 'omega' ? 1 : 2), `${o.key} : répliques`); assert.ok(told.every(n => n > o.chapter && echoesOf({ [o.id]: o.option }, n).length), o.key);
    assert.ok(ENDINGS.some(e => e.scenes.some(s => s.if === o.key)), `${o.key} : fin`);
  }
});
test('les suites arrivent en jeu : alliés, troupes et colis, seulement avec ce choix', () => {
  for (const o of OPTIONS) for (const e of AFTERMATH[o.key].list) if (e.run) for (const n of e.at) {
    const day = e.days[0], { s, e: events, allies } = run(n, { [o.id]: o.option }, day, Math.max(8, e.when * 140)), hit = events.filter(x => x.type === 'echo'); assert.ok(hit.length >= 1 && hit[0].choice === o.id, `${o.key} ch. ${n}`);
    assert.ok(events.some(x => x.type === 'notice' && x.text), o.key); assert.ok([...s.foes, ...s.gens, ...s.allies].every(x => Number.isFinite(x.x + x.z + x.hp)), o.key); if (e.kind === 'allié' && e.at.includes(12) && o.key === 'mall:stay') assert.ok(allies > 0);
  }
  assert.ok(!run(12, {}, 3).e.some(x => x.type === 'echo')); assert.deepEqual(echoesOf({}, 20), []); assert.deepEqual(echoesOf({ mall: 'autre' }, 9), []);
});
test('les alliés aident vraiment, puis repartent le soir', () => {
  const fix = c => { const s = new Siege({ seed: 4, mode: 'MODE002', chapter: 12, choices: c }); s.day = 3; s.gens[0].hp = 40; s.startDay(); s.queue = []; for (let t = 0; t < 30; t += STEP) s.step(STEP, {}); return s.gens[0].hp; };
  assert.ok(fix({ mall: 'stay' }) > fix({}) + 10);
  const s = new Siege({ seed: 4, mode: 'MODE002', chapter: 14, choices: { steel: 'sign' } }); s.day = 3; s.startDay(); s.queue = []; s.drain(); const o = s.allies.find(a => a.kind === 'soldats') ?? (s.step(STEP, {}), null); for (let t = 0; t < 4; t += STEP) s.step(STEP, {}); const g = o ?? s.allies.find(a => a.kind === 'soldats'); assert.ok(g);
  const f = s.spawn('Z021', g.x, g.z - 8); for (let t = 0; t < 3; t += STEP) s.step(STEP, {}); assert.ok(f.hp < f.max); s.endDay(); assert.ok(!s.allies.some(a => a.kind === 'soldats'));
});
test('la porte d’Omega se lit dans le ciel', () => {
  const sky = choices => { const s = new Siege({ seed: 3, mode: 'MODE002', chapter: 20, choices }); return [1, 10, 13, 20].map(d => s.pickWeather(d)); }; assert.deepEqual(sky({ omega: 'accept' }), ['MET03', 'MET03', 'MET03', 'MET03']); const no = sky({ omega: 'refuse' }); assert.equal(no[1], 'MET05'); assert.equal(no[3], 'MET05');
});
test('même campagne, mêmes suites : la partie se rejoue à l’identique', () => {
  const choices = Object.fromEntries(CHOICES.map((c, i) => [c.id, c.options[i % 2].id])), sum = () => { const { s, e } = run(17, choices, 3, 70); return [s.time, s.foes.map(f => [f.id, f.x, f.z, f.hp]), s.gens.map(g => g.hp), e.length]; }; assert.deepEqual(sum(), sum());
});
test('le dialogue et la fin suivent le profil, et changent avec lui', () => {
  const p = new Profile(), c = p.data.campaign; assert.ok(!storyOf(9, p).briefing.some(l => l.echo)); c.choices = { cells: 'open' }; const a = storyOf(9, p).briefing.at(-1); c.choices = { cells: 'shut' }; const b = storyOf(9, p).briefing.at(-1); assert.ok(a.echo && b.echo && a.text !== b.text);
  c.done[20] = { score: 50 }; c.endings = ['lasthope']; c.choices = { steel: 'sign', village: 'wait', omega: 'refuse' }; const say = seeEnding(p, 'lasthope').scenes.map(s => s.if).filter(k => k?.includes(':')); assert.deepEqual(say, ['omega:refuse', 'steel:sign', 'village:wait']);
  assert.equal(chapters(p)[19].echoes.length, echoesOf(c.choices, 20).length);
  for (const l of Object.values(ECHOES).flat()) assert.ok(l[2].length < 260 && !/[^’\s]'[^\s]/.test(l[2]), l[2]);
});
