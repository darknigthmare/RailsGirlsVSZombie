import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import { bible } from '../src/sim/core.js';
import { BOSSES } from '../src/sim/bosses/index.js';
import { drawCards } from '../src/sim/cards.js';
import { Robot } from '../tools/balance/robot.mjs';
import { Profile } from '../src/meta/profile.js';
import { practice, canPractice } from '../src/meta/practice.js';

const fight = (boss, phase, seconds, crisis = '0') => { const s = new Siege({ seed: 3, crisis, ...practice(boss, phase) }), r = new Robot(s, 'bon'); s.startDay(); const from = s.boss.max; let stage = null; for (let t = 0; t < seconds && s.phase === 'boss'; t += STEP) { s.step(STEP, r.input()); s.drain(); if (stage === null && t > 0.5) stage = s.boss.stage; } return { s, stage, from }; };
test('entraînement : chaque boss s’ouvre à chaque phase, avec ses vrais PV', () => {
  for (const id of Object.keys(bible.bosses)) for (let phase = 1; phase <= BOSSES[id].limits.length; phase++) { const { s, stage, from } = fight(id, phase, 1, 'I'); assert.equal(stage, phase - 1, `${id} phase ${phase}`); assert.equal(from, BOSSES[id].hp ?? 30000, id); assert.ok(Number.isFinite(s.boss.x + s.boss.z)); }
});
test('entraînement : la dernière phase se gagne et rend la main', () => { for (const id of ['B001', 'B005', 'B009', 'B016', 'B022', 'B030']) { const { s } = fight(id, BOSSES[id].limits.length, 180); assert.equal(s.phase, 'victory', `${id} : ${s.reason}`); } });
test('entraînement : ouvert dès la première défaite, sans aucune récompense ni record', () => {
  const p = new Profile(); assert.equal(canPractice(p, 'B002'), false);
  p.finish({ ...new Siege({ seed: 1 }), phase: 'defeat', reason: 'enrage', boss: { id: 'B002', hp: 10 } , fx: {} , rules: {} }); assert.equal(canPractice(p, 'B002'), true); assert.equal(canPractice(p, 'B003'), false); assert.equal(canPractice(new Profile(JSON.parse(JSON.stringify(p.data))), 'B002'), true);
  const { s } = fight('B001', 3, 180), before = JSON.stringify([p.data.resources, p.data.records, p.data.codex, p.data.stats, p.data.heroes]); assert.equal(s.phase, 'victory'); p.finish(s); assert.equal(JSON.stringify([p.data.resources, p.data.records, p.data.codex, p.data.stats, p.data.heroes]), before);
});
test('famille favorite : elle sort plus souvent au niveau 5 de boutique, jamais avant', () => {
  const share = config => { let n = 0, all = 0; for (let seed = 1; seed <= 400; seed++) { const s = new Siege({ seed, favorite: 'Mobilité', ...config }); for (const c of drawCards(s, 3)) { all++; n += c.family === 'Mobilité'; } } return all ? n / all : 0; };
  const off = share({ shopLevel: 4 }), on = share({ shopLevel: 5 }); assert.ok(on > off * 1.15, `${off} ${on}`);
});
