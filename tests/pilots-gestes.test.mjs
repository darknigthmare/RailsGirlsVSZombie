import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { Pilot, COSTUMES, EXPRESSIONS, MIMICS, POSES, LOOKS } from '../src/render/pilot.js';
import { palette } from '../src/render/pilots/outfit.js';
import { complexion } from '../src/meta/form.js';
import { FAMILIES, GUARDS, MECHANICS, STYLE, actFor, clips, mechanicOf } from '../src/render/pilots/acts.js';
import { SLIDERS, TINTS, formOf, lookKey, shapeKey } from '../src/render/pilots/creator.js';
import { A } from '../src/render/pilots/poses.js';
import { PROP_NAMES } from '../src/render/pilots/props.js';
import { VISEMES, visemesOf } from '../src/render/pilots/speech.js';
import { bible } from '../src/sim/core.js';
import { TABLE, SECRETS } from '../src/sim/weapons/table.js';

const HERO = Object.keys(LOOKS), angle = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(a.dot(b)))), snap = p => p.rig.list.map(b => b.quaternion.clone());
const bench = hero => { const p = new Pilot(new T.Scene()); p.seed = 3; p.dress(hero, 'C001', { level: 0 }); p.rest = 1e9; return p; };

test('vingt-huit gestes par héroïne, tous fondés sur des poses, mains, mimiques et accessoires connus', () => {
  assert.deepEqual(Object.keys(STYLE).sort(), HERO.slice().sort()); assert.equal(new Set(Object.values(STYLE).map(s => JSON.stringify(s))).size, 20);
  for (const h of HERO) { const list = clips(h); assert.equal(list.length, 28, h); for (const [f, d] of list) { const a = actFor(f, h, d); assert.ok(a.keys[0].t === 0 && a.keys.at(-1).t === 1 && a.seconds > 0.3, `${h} ${f}`); let t = -1; for (const k of a.keys) { assert.ok(k.t > t, `${h} ${f} : étapes en ordre`); t = k.t; for (const s of ['R', 'L']) if (k[s]) assert.ok(A[k[s]], `${h} ${f} ${k[s]}`); if (k.x) assert.ok(EXPRESSIONS[k.x], k.x); if (k.prop) assert.ok(PROP_NAMES.includes(k.prop), k.prop); if (k.pose) assert.ok(POSES[k.pose]); } } }
});

test('chaque héroïne a sa défense, sa compétence, sa signature, son duo, ses attentes et sa parole', () => {
  for (const f of ['defense', 'competence', 'signature', 'duo', 'parole']) { const seen = new Map(); for (const h of HERO) { const k = JSON.stringify(actFor(f, h).keys.map(({ R, L, b, prop }) => [R, L, b, prop])); assert.ok(!seen.has(k), `${f} : ${h} = ${seen.get(k)}`); seen.set(k, h); } }
  for (const h of HERO) assert.equal(new Set([0, 1, 2].map(i => JSON.stringify(actFor('attente', h, i).keys))).size, 3, h);
  assert.ok(new Set(Object.values(GUARDS).map(g => g.join())).size >= 14);
});

test('rien de glamour dans l’attaque, la défense, la blessure ou la défaite', () => {
  for (const h of HERO) for (const [f, d] of clips(h)) if (!['attente', 'parole'].includes(f)) for (const k of actFor(f, h, d).keys) { assert.notEqual(k.x, 'Séduction', `${h} ${f}`); assert.ok(!['baiser', 'hancheDos'].includes(k.R) && !['baiser', 'hancheDos'].includes(k.L), `${h} ${f}`); }
});

test('toutes les armes ont une mécanique de recharge, et les dix servent', () => { const used = new Set(Object.entries({ ...TABLE, ...SECRETS }).map(([id, w]) => mechanicOf(id, w.kind))); assert.deepEqual([...used].sort(), MECHANICS.slice().sort()); });

test('au combat, tous les gestes restent finis, bougent sans saccade et reviennent aux poignées', () => {
  for (const h of ['Ashley', 'Freya', 'Akira', 'Aurora', 'Roxanne', 'Mei']) {
    const p = bench(h); let t = 0; const run = (n, o = {}) => { for (let i = 0; i < n; i++) p.update(1 / 60, t += 1 / 60, o); }; run(90); const q = snap(p);
    for (const [f, d] of clips(h)) {
      if (['victoire', 'defaite', 'joie', 'parole'].includes(f)) continue; assert.ok(p.act(f, d), `${h} ${f} part`); let far = 0, jerk = 0, last = snap(p); const n = Math.ceil(p.playing.seconds * 60);
      for (let i = 0; i < n; i++) { run(1); const now = snap(p); now.forEach((x, k) => { assert.ok(Number.isFinite(x.x + x.y + x.z + x.w), `${h} ${f}`); far = Math.max(far, angle(x, q[k])); jerk = Math.max(jerk, angle(x, last[k])); }); last = now; }
      assert.ok(far > 0.09, `${h} ${f} ${d} : geste invisible (${far.toFixed(2)})`); assert.ok(jerk < 0.75, `${h} ${f} ${d} : à-coup de ${jerk.toFixed(2)} rad`); run(40); assert.equal(p.playing, null); assert.equal(p.propName, null, `${h} ${f} rend l’accessoire`); snap(p).forEach((x, k) => assert.ok(angle(x, q[k]) < 0.16, `${h} ${f} ${d} : ${p.rig.list[k].name} ne revient pas (${angle(x, q[k]).toFixed(2)})`));
    }
    p.dispose();
  }
});

test('la main droite garde la poignée pendant une recharge ordinaire', () => {
  for (const h of HERO) { const p = bench(h), v = new T.Vector3(); let t = 0; const at = () => { p.model.updateWorldMatrix(true, true); return v.setFromMatrixPosition(p.rig.b.handR.matrixWorld).clone(); }; for (let i = 0; i < 90; i++) p.update(1 / 60, t += 1 / 60, {}); const a = at(); let max = 0; p.act('recharge', 'bande'); for (let i = 0; i < 90; i++) { p.update(1 / 60, t += 1 / 60, {}); max = Math.max(max, at().distanceTo(a)); } assert.ok(max < 0.06, `${h} : ${max.toFixed(3)} m`); p.dispose(); }
});

test('les événements de la partie déclenchent les bons gestes, et la suivante repart de zéro', () => {
  const p = bench('Raven'), g = { phase: 'combat', weapon: Object.keys(bible.weapons).find(k => bible.weapons[k].family === 'Canons'), base: { interval: 1, kind: 'shell' }, gun: { heat: 0 }, pilot: { x: 0, hp: 100, max: 100 }, invaders: [], events: [] }, tell = (...events) => { g.events = events; p.sense(g); return p.playing?.family; };
  let t = 0; const run = n => { for (let i = 0; i < n; i++) p.update(1 / 60, t += 1 / 60, {}); }; run(60);
  tell({ type: 'fire', kind: 'shell' }); run(3); assert.ok(p.jolt[0] > 0.03); const head = p.jolt[4]; run(4); assert.ok(p.jolt[4] > head, 'la tête suit après les mains'); run(90); assert.ok(Math.abs(p.jolt[0]) < 0.01);
  assert.equal(tell({ type: 'reload', seconds: 2.2 }), 'recharge'); assert.equal(p.playing.seconds, 2.2); assert.equal(p.playing.detail, 'obus'); assert.equal(tell({ type: 'dash', dir: 1 }), 'recharge', 'une recharge n’est pas coupée par une esquive'); assert.equal(tell({ type: 'tool' }), 'defense'); assert.equal(tell({ type: 'pilotHit', value: 5 }), 'defense'); run(80);
  assert.equal(tell({ type: 'pilotHit', value: 5 }), 'blessure'); run(80); assert.equal(tell({ type: 'signature' }), 'signature'); run(200); g.phase = 'victory'; assert.equal(tell({ type: 'victory' }), 'victoire'); assert.equal(p.asked, 'Victoire'); run(300); g.phase = 'combat'; tell(); assert.equal(p.posed, null); assert.equal(p.ended, null);
  g.phase = 'defeat'; assert.equal(tell({ type: 'defeat' }), 'defaite'); assert.equal(p.level, 0); run(200); assert.equal(p.posed, 'Défaite'); assert.equal(p.playing, null); p.dispose();
});

test('mouvement réduit : ni attente, ni recul, mais la recharge reste lisible', () => { const p = bench('Nyx'); p.motion = 0; p.rest = 0; for (let i = 0; i < 60; i++) p.update(1 / 60, i / 60, {}); assert.equal(p.playing, null); p.push({ kind: 'shell' }); assert.equal(p.jolt[1], 0); assert.ok(p.act('recharge', 'bande')); p.dispose(); });

test('quinze visèmes ; la bouche suit le texte et se referme', () => {
  assert.equal(Object.keys(VISEMES).length, 15); assert.equal(new Set(Object.values(VISEMES).map(String)).size, 15); assert.deepEqual(visemesOf('Mais où ?').map(v => v[0]), ['PP', 'EE', 'SS', 'UU', 'repos']); const said = new Set(['au bout du chemin, je fais face : regarde ici, soixante-dix ombres !', 'the show'].flatMap(s => visemesOf(s).map(v => v[0]))); assert.equal(said.size, 15);
  const p = bench('Luna'); for (let i = 0; i < 30; i++) p.update(1 / 60, i / 60, { idle: true }); p.talk(1, 'Papa a là'); let open = 0; for (let i = 0; i < 60; i++) { p.update(1 / 60, i / 60, { idle: true }); open = Math.max(open, p.face.uE.value[5].x); } assert.ok(open > 0.4); for (let i = 0; i < 40; i++) p.update(1 / 60, i / 60, { idle: true }); assert.ok(p.face.uE.value[5].x < 0.05); p.dispose();
});

test('soixante mimiques de studio, toutes différentes et valables', () => { const keys = Object.keys(MIMICS); assert.equal(keys.length, 60); assert.equal(new Set(keys.map(k => JSON.stringify(MIMICS[k]))).size, 60); const p = bench('Iris'); for (const k of keys) { p.expression(k); p.snap = true; p.update(1 / 60, 1, { idle: true }); assert.equal(p.exprKey, k); for (const v of p.face.uE.value) assert.ok(Number.isFinite(v.x + v.y + v.z + v.w), k); } p.dispose(); });

test('créateur : curseurs bornés, traits adultes même aux extrêmes, héroïne d’origine intacte', () => {
  assert.equal(new Set(SLIDERS.map(s => s.id)).size, SLIDERS.length); assert.ok(SLIDERS.length + Object.keys(TINTS).length >= 66); assert.equal(lookKey({ sliders: { nez: 0 } }), ''); const all = v => ({ sliders: Object.fromEntries(SLIDERS.map(s => [s.id, v])) });
  const childish = { sliders: { taille: -9, tete: 9, jambes: -9, longueur: -9, ouverture: 9, ouvertureBas: 9, yeuxLarge: 9, machoire: -9, menton: -9, maturite: -9 } };
  for (const h of HERO) for (const look of [undefined, all(-1), all(1), childish]) { const o = formOf(h, look), face = 162 * (o.f.len ?? 1), eye = o.eye.up * 1.5 + o.eye.lo * 1.36; assert.ok(eye < face / 4, `${h} : œil de ${eye.toFixed(0)} mm`); assert.ok(o.height >= 158 && (o.body.head ?? 1) <= 1 && (o.f.len ?? 1) >= 0.965 && (o.f.jaw ?? 1) >= 0.86, h); }
  const p = bench('Mei'), n = p.fit.S; p.dress('Mei', 'C001', { level: 0, look: { sliders: { taille: 1, nez: 1 }, colors: { racines: 0x204060 } } }); assert.ok(p.fit.S > n); assert.equal(p.uh.uHair.value.getHex(), 0x204060); assert.equal(p.hero, 'Mei'); p.update(1 / 60, 1, {}); p.dress('Mei', 'C001', { level: 0 }); assert.equal(p.fit.S, n); assert.notEqual(p.uh.uHair.value.getHex(), 0x204060); p.dispose();
});

test('créateur : une couleur ou un regard ne recoud rien, un nez ne refait que la tête, et le teint vaut pour tout le corps', () => {
  assert.equal(shapeKey({ sliders: { ecart: 1, arche: 1, fard: 1, maturite: 1 }, colors: { peau: 1 } }, 'f') + shapeKey({ sliders: { ecart: 1, nez: 1 } }, 'body'), ''); const p = bench('Mei'), wear = look => p.dress('Mei', 'C001', { level: 0, look }); wear(); const body = p.body.geometry, head = p.mHead.geometry;
  wear({ sliders: { ecart: 1, arche: 1 }, colors: { peau: 0x8a5a3c, ongles: 0x204060 } }); assert.equal(p.body.geometry, body); assert.equal(p.mHead.geometry, head); assert.equal(p.face.uSkin.value.getHex(), 0x8a5a3c); assert.ok(p.col.some(c => c.getHex() === 0x8a5a3c)); assert.ok(p.col.some(c => c.getHex() === 0x204060));
  wear({ sliders: { nez: 1 } }); assert.equal(p.body.geometry, body); assert.notEqual(p.mHead.geometry, head); assert.equal(p.mHeadLine.geometry, p.mHead.geometry); wear({ sliders: { taille: 1 } }); assert.notEqual(p.body.geometry, body); wear(); assert.equal(p.mHead.geometry, head); p.dispose();
  // L'étoffe s'écarte aussi d'un teint choisi exprès pour s'y confondre.
  for (const id of ['C001', 'C131', 'C161']) for (const c of COSTUMES[id].colors) { const skin = complexion(c), out = palette(id, 'Mei', null, formOf('Mei', { colors: { peau: skin } })); for (const i of [0, 1, 2, 4]) assert.notEqual(out[i], skin, id); }
});

test('une réplique de la pilote fait bouger sa bouche, celle d’une autre non', async () => {
  const { consume } = await import('../src/game/events.js'), heard = [], app = line => ({ game: { drain: () => [{ type: 'essai' }], events: [], pilot: { x: 0, y: 0, z: 0 } }, fx: {}, sound: { event: () => line }, ui: { subtitle() {} }, pilot: { hero: 'Mei', sense() {}, talk: (s, t) => heard.push([s, t]) } });
  consume(app({ name: 'Mei', text: 'Au revoir', seconds: 1 })); consume(app({ name: 'Iris', text: 'Non', seconds: 1 })); assert.deepEqual(heard, [[1, 'Au revoir']]);
});
