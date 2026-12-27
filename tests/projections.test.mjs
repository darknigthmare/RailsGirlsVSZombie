// Projections : une matière, une gerbe ; plafond par qualité ; violence et mouvement réduit respectés ; aucun effet sur la partie.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { Fx } from '../src/render/fx.js';
import { G } from '../src/render/env.js';
import { DROP, CAP, Spray, landing } from '../src/render/fx/spray.js';
import { JET, SURFACE, jet, coat, propMatter } from '../src/render/fx/impacts.js';
import { HOLES, HOLE } from '../src/render/fx/holes.js';
import { facade, FACADES } from '../src/render/fx/facades.js';
import { pane, landed } from '../src/sim/maps/murs.js';
import { Siege } from '../src/sim/siege.js';
import { EVENTS } from '../src/game/events.js';
import { SUPER } from '../src/render/fx/supers.js';
import { MATTERS } from '../src/audio/matter.js';
import { MAPS } from '../src/sim/maps/index.js';
import { AMBIENT, foot, stepSpray, burstOf } from '../src/game/spray.js';

const make = (q = 1) => { G.uTime.value = 10; for (const k of ['uWet', 'uSnow', 'uAsh', 'uSand']) G[k].value = 0; return new Fx(new T.Scene(), q); };
const kinds = fx => { const out = {}, [A, , , D] = fx.spray.arr; for (let i = 0; i < fx.spray.max; i++) if (A.getW(i) > 0) { const k = Object.keys(DROP)[D.getX(i)]; out[k] = (out[k] ?? 0) + 1; } return out; };
const P = { x: 0, y: 0.02, z: -5 }, D = { x: 0, y: 0, z: -1 };

test('chaque matière lance sa propre projection', () => {
  const seen = new Set(); for (const m of ['water', 'snow', 'sand', 'ash', 'concrete', 'brick', 'earth', 'wood', 'glass', 'metal', 'bone', 'ice', 'magma', 'asphalt', 'machine', 'armor']) { const fx = make(); SURFACE[m](fx, P, D, 1); const k = kinds(fx); assert.ok(fx.spray.count > 5, m); if (JET[m]) seen.add(m + JSON.stringify(JET[m])); const own = { wood: 'splinter', glass: 'shard', brick: 'chip', metal: 'spark', ash: 'flake', concrete: 'mist', earth: 'chip' }[m]; if (own) assert.ok(k[own] > 0, `${m} ${own}`); fx.dispose(); }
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

test('une balle perdue touche la façade : brique, verre, puis rien au-dessus du toit', () => {
  const o = { x: 0, y: 1.8, z: -0.6 }, seen = new Set(); for (let y = 0; y < 12; y += 0.37) for (let z = -26; z < -4; z += 0.9) { const l = Math.hypot(18, y, z), f = facade('M001', o, { x: 18 / l, y: y / l, z: z / l }); assert.ok(f && Math.abs(f.x - 17.96) < 0.01 && f.n.x === -1, `${y} ${z}`); seen.add(f.matter); } assert.ok(seen.has('glass') && (seen.has('brick') || seen.has('concrete')));
  assert.equal(facade('M001', o, { x: 0, y: 1, z: 0 }), null); assert.equal(facade('M999', o, { x: 1, y: 0, z: 0 }), null); const b = FACADES.M001[0]; assert.ok(['brick', 'concrete'].includes(pane(b, { x: b.x, y: 2, z: b.z }, { x: 1, z: 0 })));
});
test('façades : normale vers la tireuse, matière connue, tunnel seulement dans le tunnel', () => {
  for (const id of Object.keys(MAPS)) for (let q = -180; q < 180; q += 7) for (const e of [0, 0.1, 0.3]) { const w = q * Math.PI / 180, d = { x: Math.sin(w) * Math.cos(e), y: Math.sin(e), z: -Math.cos(w) * Math.cos(e) }, f = facade(id, { x: 0.3, y: 1.8, z: -0.6 }, d); if (!f) continue; assert.ok(JET[f.matter] || f.matter === 'tile', `${id} ${f.matter}`); assert.ok(f.n.x * d.x + f.n.z * d.z <= 1e-9 && f.t > 0.5 && f.t <= 70, id); }
  const o = { x: 0, y: 1.8, z: 0 }, d = { x: 1, y: 0, z: 0 }; assert.equal(facade('M007', o, d, 70, { game: { site: { region: 'viaduct' } } }), null); assert.equal(facade('M007', o, d, 70, { game: { site: { region: 'tunnel' } } }).matter, 'brick');
});
test('le tir perdu projette la matière du mur vers la rue, sans toucher à la partie', () => {
  const fx = make(); fx.map = 'M001'; const end = { x: 70, y: 2, z: -20, miss: true, ground: false }, was = JSON.stringify(end); fx.shoot({ x: 0, y: 1.8, z: -1 }, end, 'W001', {}); assert.equal(JSON.stringify(end), was); const [A, B] = fx.spray.arr; let n = 0, out = 0; for (let i = 0; i < fx.spray.max; i++) if (A.getW(i) > 0) { n++; assert.ok(Math.abs(A.getX(i) - 17.96) < 0.1); if (B.getX(i) < 0) out++; } assert.ok(n > 8 && out / n > 0.7, `${out}/${n}`);
  fx.clear(); fx.height = () => 0; fx.shoot({ x: 0, y: 1.8, z: -1 }, end, 'W001', {}); assert.equal(fx.spray.count, 0); fx.dispose();
});
test('tir soutenu : la poussière ne s’empile pas devant le viseur', () => { const fx = make(), first = jet(fx, 'concrete', P, D); for (let i = 0; i < 12; i++) jet(fx, 'concrete', P, D); let last = 0; for (let i = 0; i < 5; i++) last += jet(fx, 'concrete', P, D) / 5; assert.ok(last < first * 0.6, `${first} ${last}`); fx.dispose(); });

const ready = map => { const s = new Siege({ seed: 5, map }); s.startDay(); s.queue = []; s.foes = []; s.events.length = 0; return s; };
const aim = (a, b) => { const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, l = Math.hypot(x, y, z); return { o: a, d: { x: x / l, y: y / l, z: z / l } }; };
test('chaque mur plein dit sa matière et sa normale à la balle qu’il arrête, et cette matière a une image et un son', () => {
  let n = 0; for (const id of Object.keys(MAPS)) { const s = ready(id); s.props = []; for (const w of [...(s.map.walls ?? []), ...s.map.obstacles.filter(o => o.tall || o.box)]) {
    assert.ok(w.mat, `${id} sans matière`); if (w.when) continue; const h = (w.tall?.[1] ?? w.box?.h ?? w.h), o = { x: w.x + 0.4, y: (w.y ?? 0) + h * 0.6, z: w.z + 30 }, r = s.hitscan(aim(o, { x: w.x, y: (w.y ?? 0) + h * 0.5, z: w.z })); if (!r.end.solid) continue; n++; assert.equal(r.hit, false); assert.ok(JET[r.end.matter] || r.end.matter === 'tile', `${id} ${r.end.matter}`); assert.ok(MATTERS[r.end.matter], `son ${r.end.matter}`); assert.ok(Math.abs(Math.hypot(r.end.n.x, r.end.n.z) - 1) < 1e-9 && r.end.n.z > -1e-9, `${id} normale`); } }
  assert.ok(n > 120, String(n)); assert.equal(landed({ x: 0, y: 1, z: 0 }, { foe: { kind: 'bus' } }).prop, 'bus');
});
test('un mur touché projette sa matière vers la tireuse', () => {
  const s = ready('M014'); s.props = []; const w = s.map.obstacles[0], r = s.hitscan(aim({ x: w.x, y: 1.5, z: w.z + 12 }, { x: w.x, y: 1.2, z: w.z })); assert.equal(r.end.matter, 'metal'); const fx = make(); fx.map = 'M014'; fx.shoot({ x: w.x, y: 1.5, z: w.z + 11 }, r.end, 'W001', {}); assert.ok(kinds(fx).spark > 5); fx.dispose();
});
const handle = (a, list) => { a.eventCount = {}; for (const e of list) EVENTS[e.type](a, e); };
const stage = (s, fx) => { const heard = [], none = () => null, soft = new Proxy({}, { get: (t, k) => t[k] ?? none, set: (t, k, v) => (t[k] = v, true) }); return { heard, app: { fx, game: s, turret: { muzzle: { x: 0, y: 1.9, z: -1 }, eject: null }, options: { motion: 1, gore: 2 }, ui: soft, horde: soft, cast: soft, project: () => ({ x: 0, y: 0 }), sound: new Proxy({ strike: (m, x) => heard.push(m), event: none }, { get: (t, k) => t[k] ?? none }), bump: none, time: 1, shake: 0, stop: 0, flash: 0, eventCount: {} } }; };
test('bus et baril : la balle et le projectile lancé en arrachent la matière', () => {
  for (const [kind, own] of [['bus', 'spark'], ['barrel', 'spark'], ['crate', 'splinter']]) {
    const s = ready('M008'); s.props = []; s.map = { ...s.map, obstacles: [], walls: [] }; const p = s.addProp({ id: 't', kind, x: 0, y: 1, z: -10, r: 1, hp: 1e6 }); s.events.length = 0; const r = s.hitscan(aim({ x: 0, y: 1.6, z: 0 }, p)); assert.equal(r.hit, true); assert.equal(r.end.prop, kind);
    const fx = make(), { app } = stage(s, fx); fx.map = 'M008'; app.game = s; handle(app, [{ type: 'fire', ...r, weapon: 'W001', kind: 'bullet' }]); assert.ok(kinds(fx)[own] > 3, `balle ${kind}`); fx.dispose();
    s.launch({ x: 0, y: 1, z: -5, vx: 0, vy: 0, vz: -30, damage: 5 }); for (let i = 0; i < 30; i++) s.stepProjectiles(1 / 60); const hit = s.events.find(e => e.type === 'impact'); assert.equal(hit.projectile.on.prop, kind); const f2 = make(), b = stage(s, f2); handle(b.app, [hit]); assert.ok(kinds(f2)[own] > 3, `projectile ${kind}`); f2.dispose();
  }
});
test('un projectile qui touche une cible ou s’éteint en vol n’arrache ni sang ni béton de plus', () => { const s = ready('M008'), fx = make(), { app } = stage(s, fx); handle(app, [{ type: 'impact', projectile: { x: 0, y: 1, z: -6, vx: 0, vy: 0, vz: -20, weapon: 'W001' } }]); assert.equal(fx.spray.count, 0); assert.equal(fx.decals.n, 0); fx.dispose(); });
test('Judgment : la cendre retombe pendant le rayon et après lui', () => {
  const fx = make(), s = { app: { shake: 0 }, u: {}, b: { x: 0, z: -14 }, p: { x: 0, z: 0 }, gens: [], foes: [], k: 1, t: 1, dt: 1 / 30 }; for (let i = 0; i < 60; i++) SUPER.SW01.step(fx, s); const during = kinds(fx).flake; assert.ok(during > 20, String(during)); fx.clear(); SUPER.SW01.end(fx, s); for (let i = 0; i < 100; i++) { G.uTime.value += 1 / 30; fx.update(1 / 30, G.uTime.value, 0); } assert.ok(kinds(fx).flake > 60, String(kinds(fx).flake)); fx.dispose();
});

test('traces de balles : une forme par matière, posée selon la normale, en un seul appel plafonné', () => {
  assert.deepEqual(HOLES, [64, 160, 320]); assert.equal(new Set(['concrete', 'brick', 'glass', 'metal', 'wood'].map(m => HOLE[m])).size, 5);
  for (const q of [0, 1, 2]) {
    const fx = make(q), h = fx.holes, [A, N, K] = h.arr; assert.equal(h.mesh.visible, false); fx.map = 'M001';
    for (let i = 0; i < 400; i++) fx.shoot({ x: 0, y: 1.8, z: -1 }, { x: 70, y: 9, z: -20 - i % 7, miss: true, ground: false }, 'W001', {});
    assert.equal(h.n, 400); assert.equal(h.g.instanceCount, HOLES[q]); assert.equal(fx.scene.children.filter(o => o.name === 'traces de balles').length, 1); assert.ok(fx.hidden.includes(h.mesh)); assert.ok(N.getX(0) === -1 && N.getY(0) === 0 && Math.abs(A.getX(0) - 17.96) < 0.1); assert.ok([1, 0, 2, 4].includes(K.getX(0)));
    for (let i = 0; i < 90; i++) h.update(1 / 30); assert.ok(h.head.value > 399.9, 'les plus anciennes finissent de s’effacer'); fx.clear(); assert.equal(h.g.instanceCount, 0); assert.equal(h.mesh.visible, false); fx.dispose();
  }
});
test('traces de balles : rien sur un corps ni au sol ; un objet détruit emporte les siennes', () => {
  const fx = make(), h = fx.holes, foe = { name: 'Rôdeur', tags: [] }; fx.hit({ x: 0, y: 1, z: -8 }, D, foe, 'W001'); fx.hit({ x: 0, y: 1, z: -8 }, D, foe, 'W001', { plate: true }); fx.shoot({ x: 0, y: 1.8, z: -1 }, { x: 0, y: 1, z: -8 }, 'W001', {}); fx.shoot({ x: 0, y: 1.8, z: -1 }, { x: 0, y: 0, z: -8, miss: true, ground: true }, 'W001', {}); assert.equal(h.n, 0);
  fx.shoot({ x: 0, y: 1.8, z: -1 }, { x: 2, y: 1, z: -8, prop: 'bus' }, 'W001', {}); assert.equal(h.n, 1); assert.equal(h.arr[2].getX(0), HOLE.metal); assert.ok(h.arr[1].getZ(0) > 0.9, 'face au tir'); h.free({ x: 9, z: -8 }, 1); assert.ok(h.arr[0].getY(0) > 0); EVENTS.propOut({ fx }, { prop: { x: 2, z: -8.5, r: 1 } }); assert.ok(h.arr[0].getY(0) < -50); fx.dispose();
});
