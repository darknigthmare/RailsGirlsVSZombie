// Les 80 infectés, un par un : naissance, vingt secondes de vie, attaque, mort par balle et par explosion.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { SHAPES, FOE_IDS } from '../src/sim/shapes.js';
import { SPECIES } from '../src/sim/infected.js';

const arena = (seed = 3) => { const s = new Siege({ seed }); s.startDay(); s.queue = []; s.left = 1e9; for (const g of s.gens) g.hp = g.max = 1e6; s.pilot.hp = s.pilot.max = 1e6; return s; };
const sane = (s, id) => { for (const f of s.foes) for (const k of ['x', 'z', 'y', 'hp', 'max', 'speed', 'dps', 'heading', 'h', 'r', 'cost']) assert.ok(Number.isFinite(f[k]),
  `${id} : ${f.id}.${k} = ${f[k]}`); assert.ok([s.gun.heat, s.credits, s.charge, s.pilot.hp, ...s.gens.map(g => g.hp)].every(Number.isFinite), id); };
// Leurs attaques demandent un voisin, un corps, une blessure ou une position précise : voir foes-comportements.
const NEEDS_OTHERS = ['Z011', 'Z017', 'Z019', 'Z020', 'Z056', 'Z060', 'Z067', 'Z069', 'Z071', 'Z073', 'Z080'];
const down = { x: 0, y: 0, z: -1 };

test('80 fiches, 80 gabarits complets et différents', () => {
  assert.equal(FOE_IDS.length, 80); assert.deepEqual(Object.keys(SPECIES).sort(), [...FOE_IDS].sort()); const seen = new Set();
  for (const id of FOE_IDS) {
    const c = SHAPES[id]; assert.ok(c.h > 0 && c.r > 0 && c.head > 0 && c.kind, id); const key = JSON.stringify([c.h, c.r, c.head, c.parts?.length, c.weak]);
      assert.ok(!seen.has(key), id + ' est un double'); seen.add(key);
    for (const p of c.parts ?? c.weak ?? []) assert.ok(p.id && ['head', 'torso', 'leg', 'arm', 'weak', 'plate'].includes(p.zone) && [p.x, p.y, p.z, p.r].every(Number.isFinite) && p.r > 0,
      id + ' ' + p.id);
  }
});
for (const family of [...new Set(Object.values(bible.infected).map(z => z.family))]) test(`${family} : vivre, menacer, mourir`, () => {
  for (const { id } of Object.values(bible.infected).filter(z => z.family === family)) {
    const s = arena(), f = s.spawn(id, 1, -30), other = s.spawn('Z001', 3, -28); let signals = 0, harm = 0; const states = new Set(), charge = s.charge = 50,
      soft = () => s.gens.reduce((n, g) => n + g.max - g.hp, 0) + s.pilot.max - s.pilot.hp + (charge - s.charge) * 100;
    assert.ok(f.state && f.hp === f.max, id);
    let clean = true, heat = 0;
    for (let t = 0; t < 45; t += STEP) {
      s.step(STEP, { fire: t % 3 < 0.2, aim: { o: { x: 0, y: 2.4, z: 3.8 }, d: { x: 1, y: 0.3, z: 0 } } }); states.add(f.state); heat = Math.max(heat, f.warm ?? 0);
      if (t < 20) sane(s, id); for (const e of s.drain()) { if (e.type === 'foeSignal') { signals++;
        assert.ok(e.seconds >= (e.foe.tags.includes('Élites') ? 1 : 0.6), `${id} ${e.kind} : signal de ${e.seconds} s`); } if (e.type === 'board' && e.foe !== other) clean = false; }
      if (other.hp > 0 && t > 10) { s.foes = s.foes.filter(o => o !== other); other.hp = 0; }
    }
    harm = soft(); assert.ok(harm > 0 || heat > 0.6 || !clean || s.stats.kills || !s.foes.includes(f), `${id} ne menace rien (${[...states]})`); assert.ok(s.foes.length <= 90, id);
    if (SPECIES[id].acts && !NEEDS_OTHERS.includes(id)) assert.ok(signals > 0, id + ' n’annonce rien');
    // Mort par balle : la tête ou le corps, avec le vrai calcul de dégâts.
    for (const way of ['balle', 'explosion']) {
      const w = arena(5), z = w.spawn(id, 0, -14); for (let i = 0; i < 90; i++) w.step(STEP, {}); w.drain(); let n = 0;
      while (w.foes.includes(z) && n++ < 900) { if (way === 'balle') w.damage(z, 'torso', 1, { x: z.x, y: 1, z: z.z }, down, 12, { damage: 60 });
        else w.explode({ x: z.x, y: Math.max(0.5, z.y + z.h / 2), z: z.z, r: 3, damage: 120 }); w.step(STEP, {}); sane(w, id); }
      assert.ok(!w.foes.includes(z), `${id} ne meurt pas par ${way} (${z.hp}/${z.max}, ${z.state})`); const c = w.credits; for (let i = 0; i < 180; i++) w.step(STEP, {}); sane(w, id);
        assert.ok(w.credits - c <= 25 * 5 + 5 * 6, id + ' paie deux fois');
    }
  }
});
