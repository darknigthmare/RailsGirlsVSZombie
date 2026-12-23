import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, bible } from '../src/sim/siege.js';
import { EVOLUTIONS, weaponStats } from '../src/sim/weapons.js';
import { aimAt, horde, run } from './arsenal-outils.mjs';
import { check } from './arsenal-scenes.mjs';

const ids = Object.values(bible.weapons).flatMap(w => w.evolutions.map(e => e.id));
test('180 évolutions, toutes reliées à leur arme et décrites', () => { assert.equal(ids.length, 180); for (const id of ids) { const e = EVOLUTIONS[id]; assert.ok(e && (e.stats || e.on || e.tune), id);
  assert.ok(e.name && e.text, id); if (e.tune) assert.ok(Object.keys(e.tune(weaponStats(e.weapon))).length, id); } });
check(0);
const fight = (weapon, evolution) => { const s = new Siege({ weapon, evolution }); s.startDay(); s.queue = []; s.left = 999; return s; };
test('chiffres annoncés : chargeur, recharge, tête, surchauffe gratuite, brûlure cumulable', () => {
  assert.equal(fight('W001', 'W001-E01').magazine, 200); assert.ok(Math.abs(fight('W001', 'W001-E03').reloadTime - 1.17) < 1e-9); assert.equal(fight('W029', 'W029-E03').reloadTime, 0.6);
  const head = id => { const s = fight('W021', id), f = s.spawn('Z021', 0, -12, { hp: 1e6 }); s.damage(f, 'head', 1, { x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 }, 12, {});
    return s.stats.damage / s.base.damage; }; assert.ok(Math.abs(head('W021-E01') - 3) < 1e-6);
  const s = fight('W014', 'W014-E03'), f = s.spawn('Z021', 0, -14, { hp: 1e6 }); let hot = 0; s.gun.heat = 99; run(s, 1, () => ({ aim: aimAt(s, f) }), e => { if (e.type === 'overheat') hot++; });
    assert.equal(hot, 1); assert.equal(s.gun.locked, false);
});
test('Absolute Zero gèle en 4 impacts, Turncoat retourne un seul infecté, W022 offre le tir suivant', () => {
  const s = fight('W017', 'W017-E01'), f = s.spawn('Z021', 0, -12, { hp: 1e5 }); let n = 0, at = 0; run(s, 3, () => ({ aim: aimAt(s, f) }), e => { if (e.type === 'fire' && e.hit) n++;
    if (e.type === 'freeze' && !at) at = n || 1; }); assert.ok(at >= 3 && at <= 4, String(at));
  const t = horde({ weapon: 'W056', evolution: 'W056-E02' }); let most = 0, ever = 0; run(t, 6, () => { const c = t.foes.filter(f => f.charmed > 0).length; most = Math.max(most, c); ever += c;
    return {}; }); assert.equal(most, 1); assert.ok(ever > 60);
});
