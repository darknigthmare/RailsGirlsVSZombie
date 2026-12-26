import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import { GENERATORS, footprint, placement } from '../src/sim/generators.js';
import { aimPoint } from '../src/sim/weapons/tools.js';

test('un pilier arrête les balles, sans compter comme une touche ; à côté, elles passent', () => {
  const s = new Siege({ seed: 1, map: 'M008' }); s.startDay(); s.queue = []; s.foes = []; const w = s.map.obstacles.find(o => o.tall), f = s.spawn('Z001', w.x, w.z - 4), shoot = x => ({ o: { x, y: 1, z: w.z + 8 }, d: { x: 0, y: 0, z: -1 } });
  const hp = f.hp, r = s.hitscan(shoot(w.x)); assert.equal(f.hp, hp); assert.equal(r.hit, false); assert.ok(r.end.z > w.z); assert.equal(aimPoint(s, shoot(w.x)).barred, true);
  f.x = w.x + 2; s.hitscan(shoot(f.x)); assert.ok(f.hp < hp); assert.equal(aimPoint(s, shoot(f.x)).barred, undefined);
});
test('les piliers se franchissent par le haut, et un projectile s’y arrête', () => {
  const s = new Siege({ seed: 1, map: 'M010' }), w = s.map.obstacles.find(o => o.tall); assert.equal(s.trace({ x: w.x, y: w.tall[1] + 1, z: w.z + 6 }, { x: 0, y: 0, z: -1 }), null);
  s.startDay(); s.queue = []; s.foes = []; const p = s.launch({ x: w.x, y: 1, z: w.z + 5, vx: 0, vy: 0, vz: -20, damage: 1 }); for (let t = 0; t < 1; t += STEP) s.step(STEP, {}); assert.ok(p.dead && p.z > w.z);
});
test('une emprise 3×2 tournée d’un quart change la place qu’elle demande', () => {
  assert.deepEqual(footprint('GEN02', 1), [...footprint('GEN02')].reverse()); assert.deepEqual(footprint('GEN02', 2), footprint('GEN02'));
  const s = new Siege({ seed: 1 }), [w, d] = footprint('GEN02'), gap = (w + footprint('GEN01')[0]) / 2 - 0.8; assert.ok(w > d); s.gens = s.gens.slice(0, 1); const g = s.gens[0]; s.map = { ...s.map, obstacles: [], slots: [{ x: g.x, z: g.z }, { x: g.x + gap, z: g.z }] };
  assert.match(placement(s, 'GEN02', 1).reason, /place/); assert.ok(placement(s, 'GEN02', 1, 1).ok); s.credits = 9999; s.phase = 'shop'; assert.equal(s.build('GEN02', 1), false); assert.ok(s.build('GEN02', 1, 1)); assert.equal(s.gens.at(-1).yaw, Math.PI / 2); assert.ok(GENERATORS.GEN09.cells === '3×2');
});
test('W048 suit le même tempo que les autres règles', async () => {
  const { readFileSync } = await import('node:fs'); assert.doesNotMatch(readFileSync(new URL('../src/sim/weapons/evolutions.js', import.meta.url), 'utf8'), /s\.bpm|\?\? 120/);
});
