// Projections : une matière, une gerbe ; plafond par qualité ; violence et mouvement réduit respectés ; aucun effet sur la partie.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { Fx } from '../src/render/fx.js';
import { G } from '../src/render/env.js';
import { DROP, CAP, Spray, landing } from '../src/render/fx/spray.js';
import { JET, SURFACE, jet, coat, propMatter } from '../src/render/fx/impacts.js';
import { AMBIENT, foot, stepSpray, burstOf } from '../src/game/spray.js';

const make = (q = 1) => { G.uTime.value = 10; for (const k of ['uWet', 'uSnow', 'uAsh', 'uSand']) G[k].value = 0; return new Fx(new T.Scene(), q); };
const kinds = fx => { const out = {}, [A, , , D] = fx.spray.arr; for (let i = 0; i < fx.spray.max; i++) if (A.getW(i) > 0) { const k = Object.keys(DROP)[D.getX(i)]; out[k] = (out[k] ?? 0) + 1; } return out; };
const P = { x: 0, y: 0.02, z: -5 }, D = { x: 0, y: 0, z: -1 };

test('chaque matière lance sa propre projection', () => {
  const seen = new Set(); for (const m of ['water', 'snow', 'sand', 'ash', 'concrete', 'brick', 'earth', 'wood', 'glass', 'metal', 'bone', 'ice', 'magma', 'asphalt', 'machine', 'armor']) { const fx = make(); SURFACE[m](fx, P, D, 1); const k = kinds(fx); assert.ok(fx.spray.count > 5, m); if (JET[m]) seen.add(m + JSON.stringify(JET[m])); if (m === 'wood' || m === 'glass' || m === 'brick') assert.ok(k.chip > 0, m); if (m === 'metal') assert.ok(k.ember > 0); fx.dispose(); }
  assert.ok(seen.size >= 13); assert.equal(propMatter({ kind: 'cheminée de brique'.normalize('NFD').replace(/[\u0300-\u036f]/g, '') }), 'brick');
});
test('ce qui couvre le sol part avec le reste, sauf sous un toit', () => {
  const fx = make(); G.uSnow.value = 0.6; coat(fx, P, D); assert.ok(kinds(fx).flake > 0); fx.clear(); G.uRoof.value[0].set(-5, -9, 5, 0); G.uRoofY.value.x = 4; coat(fx, P, D); assert.equal(fx.spray.count, 0); G.uRoof.value[0].set(1e4, 1e4, 1e4, 1e4); G.uSnow.value = 0; fx.dispose();
});
test('violence réduite : ni goutte, ni nappe, ni trace de sang', () => {
  const fx = make(), foe = { x: 0, y: 0, z: -5, h: 1.7 }; fx.gore = 0; for (let i = 0; i < 40; i++) { fx.blood({ x: 0, y: 1.2, z: -5 }, D, 14, 1); fx.gush({ x: 0, y: 1.2, z: -5 }, D, 14, 1, [0.2, 0, 0], 0); burstOf({ fx }, { type: 'mutate', foe }); } for (let i = 0; i < 60; i++) fx.update(1 / 30, i / 30, 0);
  const k = kinds(fx); assert.equal(k.blood ?? 0, 0); assert.equal(k.sheet ?? 0, 0); assert.equal(fx.decals.n, 0); fx.dispose();
});
test('la gerbe suit la direction du tir et laisse une traînée couchée dans le même sens', () => {
  const fx = make(2); fx.gore = 3; const d = { x: 0.8, z: -0.6 }; for (let i = 0; i < 12; i++) fx.gush({ x: 0, y: 1.2, z: -5 }, d, 14, 1, [0.2, 0, 0], 0); const [A, B, , K] = fx.spray.arr; let along = 0, n = 0; for (let i = 0; i < fx.spray.max; i++) if (A.getW(i) > 0 && K.getX(i) === DROP.blood) { along += B.getX(i) * d.x + B.getZ(i) * d.z; n++; } assert.ok(n > 40 && along / n > 1.2, `${n} ${along / n}`);
  for (let i = 0; i < 20; i++) fx.update(1 / 30, i / 30, 0); assert.ok(fx.decals.n > 0); assert.ok(Math.abs(fx.decals.arr[2].getY(0) - Math.atan2(-0.6, 0.8)) < 1e-5); fx.dispose();
});
test('une goutte se pose au sol à l’instant prévu', () => {
  const t = landing(1, 2, 9.8, 0, 0, 3); assert.ok(Math.abs(1 + 2 * t - 4.9 * t * t) < 1e-3); assert.equal(landing(5, 0, 1, 0, 0, 0.5), Infinity);
});
test('plafond par qualité : le décor renonce, un impact passe toujours', () => {
  assert.ok(CAP[0] < CAP[1] && CAP[1] < CAP[2]); G.uTime.value = 10; const s = new Spray(new T.Scene(), 32); for (let i = 0; i < 32; i++) assert.ok(s.emit('mist', 0, 1, 0, 0, 0, 0, { pr: 4, life: 5 })); assert.equal(s.emit('mist', 0, 1, 0, 0, 0, 0, { pr: 4, life: 5 }), false); assert.equal(s.emit('drop', 0, 1, 0, 0, 0, 0, { pr: 1, life: 5 }), true); assert.equal(s.count, 32); s.dispose();
});
test('mouvement réduit : moins de projections, et un seul dessin par nappe', () => {
  const sum = quiet => { const fx = make(); fx.sight(0, 0, 1.7, null, quiet); let n = 0; for (let i = 0; i < 60; i++) n += jet(fx, 'snow', P, D); assert.equal(fx.scene.children.filter(o => o.name === 'projections').length, 1); fx.dispose(); return n; };
  assert.ok(sum(true) < sum(false) * 0.6);
});
test('ambiances et pas : des valeurs finies, sans toucher à la partie', () => {
  const fx = make(), camera = { position: new T.Vector3(0, 3, 4) }; G.uSnow.value = 0.9; G.uWind.value.set(2, 0.6, 0.5);
  for (const mapId of [...Object.keys(AMBIENT), 'M018']) { const g = { zones: [{ kind: 'feu', x: 0, y: 0, z: -7, r: 3 }], foes: [] }, was = JSON.stringify(g), app = { mapId, camera, fx, mode: 'fight', time: 1, options: { motion: 1 }, world: { heat: { value: 0.8 } } }; fx.clear(); for (let i = 0; i < 40; i++) stepSpray(app, g, fx, 1 / 30); foot(app, fx, { r: 0.4 }, 0, -6, 0, 1, 1); assert.ok(fx.spray.count > 20, mapId); assert.equal(JSON.stringify(g), was); for (const a of fx.spray.arr) assert.ok(a.array.every(Number.isFinite)); }
  G.uSnow.value = 0; G.uWind.value.set(0.5, 0.15, 0); fx.dispose();
});
