// Douze techniques de rendu : réglages, coût et formules vérifiables sans carte graphique.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { pbr, G } from '../src/render/env.js';
import { matter } from '../src/render/matter/surface.js';
import { LEVELS, resolve } from '../src/render/gi/quality.js';
import { gradePass, downPass, taaPass, toneCurve, acesCurve } from '../src/render/gi/image.js';
import { state } from '../src/render/gi/inject.js';
import { Contact, blob, BLOBS } from '../src/render/contact.js';
import { SKIN_LIGHT, skinLight } from '../src/render/skinlight.js';
import { graphicsOf, defaults, restore, GRAPHICS } from '../src/ui/settings.js';
import { SHADOWS } from '../src/render/gi/glsl.js';
import { dueTiles, fitTiles, Shadows } from '../src/render/lights/shadows.js';
import { Water } from '../src/render/water.js';

const compile = m => { const lib = m.isMeshBasicMaterial ? T.ShaderLib.basic : T.ShaderLib.standard, s = { uniforms: {}, vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader }; m.onBeforeCompile(s, null); return s; };
const hue = ([r, g, b]) => Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b), lin = h => [16, 8, 0].map(s => { const c = (h >> s & 255) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const turn = (a, b) => { let d = Math.abs(hue(a) - hue(b)); return d > Math.PI ? 2 * Math.PI - d : d; }, sat = v => 1 - Math.min(...v) / Math.max(...v);

test('relief, occlusion, liseré et ombre de contact existent dès la Basse', () => {
  for (const [i] of LEVELS.entries()) { const c = resolve(i); assert.ok(c.look.every(v => v > 0), LEVELS[i].name); assert.ok(c.caustics > 0 && c.blobs > 0); assert.equal(c.tone, 'agx'); }
  const off = resolve(0, { relief: false, ao: false, rim: false, skin: false, caustics: false, blobs: false, glow: false }); assert.deepEqual(off.look, [0, 0, 0, 0]); assert.equal(off.caustics, 0); assert.equal(off.blobs, 0); assert.equal(off.glow[0], 0);
});
test('une matière simple reçoit son relief cuit ; les murs les caustiques, les objets le liseré', () => {
  state.mrt = false; const wall = compile(pbr({ color: 0x888888 })).fragmentShader, prop = compile(pbr({ color: 0x888888 }, { space: 'object' })).fragmentShader;
  for (const f of [wall, prop]) assert.match(f, /tiltN\(normal,-vViewPosition,gD\*uLook\.x\)/); assert.match(wall, /float caustic\(/); assert.match(wall, /gLitBy\+=/); assert.doesNotMatch(wall, /if\(uLook\.z>/); assert.match(prop, /if\(uLook\.z>/); assert.doesNotMatch(prop, /float caustic\(/);
});
test('lueur propre : elle passe dans l’alpha, jamais pour une matière transparente', () => {
  state.mrt = false; assert.match(compile(pbr({ color: 0x888888 })).fragmentShader, /gl_FragColor\.a=1\.\+smoothstep/); assert.match(compile(new T.MeshBasicMaterial()).fragmentShader, /gl_FragColor\.a=1\.\+smoothstep/); assert.doesNotMatch(compile(pbr({ transparent: true, opacity: 0.5 })).fragmentShader, /gl_FragColor\.a=1\.\+smoothstep/);
  assert.match(downPass().fragmentShader, /clamp\(t\.a-1\.,0\.,1\.\)\*uGlow\.x/); assert.match(taaPass().fragmentShader, /glow/);
});
test('AgX garde mieux l’ambre, la menthe et le violet qui brûlent ; ACES reste une courbe saine', () => {
  for (const h of [0xffcc66, 0x54a88a, 0x8b5cf6]) { const a = lin(h).map(v => v * 5), x = toneCurve(a), y = acesCurve(a.map(v => v * 0.8)); assert.ok(sat(x) >= sat(y) - 0.02, h.toString(16)); assert.ok(turn(a, x) <= turn(a, y) + 0.09, h.toString(16)); }
  let last = -1; for (let i = -12; i < 7; i++) { const v = acesCurve([2 ** i, 2 ** i, 2 ** i]); assert.ok(v[1] >= last && v[1] <= 1); last = v[1]; } assert.match(gradePass().fragmentShader, /uTone>\.5\?film/);
});
test('le choix de la courbe passe du menu à l’image et survit à l’enregistrement', () => {
  const o = defaults(); assert.equal(graphicsOf(o, 1).tone, 'agx'); o.graphics.tone = 'aces'; assert.equal(resolve(1, graphicsOf(o, 1)).tone, 'aces'); assert.equal(restore(JSON.parse(JSON.stringify(o)), defaults()).graphics.tone, 'aces'); assert.equal(restore({ graphics: { tone: 'x' } }, defaults()).graphics.tone, 'auto'); assert.ok(GRAPHICS.tone.includes('aces'));
});
test('ombre de contact : serrée au sol, absente en l’air, jamais plus de soixante-quatre', () => {
  assert.ok(blob({ r: 0.4, y: 0 }).k > blob({ r: 0.4, y: 1 }).k); assert.equal(blob({ r: 0.4, y: 5 }), null); const c = new Contact(new T.Scene()), foes = Array.from({ length: 90 }, (_, i) => ({ x: i, z: -10, y: 0, r: 0.4, hp: 1 }));
  assert.equal(c.update(foes, () => 0, 0.5), BLOBS); assert.equal(c.update(foes, () => 0, 0), 0); assert.equal(c.mesh.visible, false); assert.equal(c.update([{ x: 0, z: -5, hp: 0 }], () => 0, 1), 0); c.dispose();
});
test('sous la peau : la lumière déborde dans l’ombre, traverse le fin, et s’éteint d’un réglage', () => {
  assert.ok(skinLight(-0.2) > 0); assert.equal(skinLight(-0.6), 0); assert.ok(skinLight(1) < 0.1); assert.ok(skinLight(-1, 0.9, 1) > skinLight(-1, 0.9, 0)); assert.equal(skinLight(0, 1, 1, 0), 0); assert.match(SKIN_LIGHT, /vec3 giSkin/);
});
test('ombre du soleil en Basse : neuf points pesés, sans tirage au hasard', () => { assert.match(SHADOWS, /if\(uGiShadows\.w==0\)return giTent/); for (const f of [0, 0.3, 0.99]) { const a = 0.5 * (1 - f) ** 2, b = 0.5 * f * f; assert.ok(1 - a - b > 0 && 1 - a - b <= 0.76); } });
test('caustiques : la fonction est définie une fois et une seule, mur ordinaire comme mur de bassin', () => {
  state.mrt = false; const wet = Water.prototype.wet.call({ wallUniforms: {}, tall: 0.1 }, { crack: 1 }), count = f => f.split('float caustic(').length - 1; assert.equal(count(compile(pbr({}, wet)).fragmentShader), 1); assert.equal(count(compile(pbr({})).fragmentShader), 1);
});
test('les sols des cartes insèrent leurs déclarations devant « float gDetail, » : ce repère reste unique', () => { state.mrt = false; for (const o of [{}, { crack: 1, meso: false }]) assert.equal(compile(pbr({}, o)).fragmentShader.split('float gDetail,').length - 1, 1); });
test('calendrier des ombres : la pointe reste sous le budget, rien n’attend indéfiniment', () => {
  const cost = [230e3, 240e3, 200e3, 180e3].map(triangles => ({ calls: 10, triangles })), done = [0, 0, 0, 0]; let late = [], worst = [0, 0, 0, 0], peak = 0;
  for (let f = 0; f < 400; f++) { const mirror = f % 2 ? 0 : 140e3, all = [...new Set([...dueTiles(3, 1, f), ...late])], due = fitTiles(all, { cost, age: done.map(d => f - d), room: { calls: 200, triangles: 1.2e6 - 420e3 - mirror } }); late = all.filter(i => !due.includes(i)); for (const i of due) done[i] = f; done.forEach((d, i) => { worst[i] = Math.max(worst[i], f - d); }); peak = Math.max(peak, 420e3 + mirror + due.reduce((s, i) => s + cost[i].triangles, 0)); }
  assert.ok(peak <= 1.2e6, String(peak)); assert.equal(worst[0], 0); assert.ok(Math.max(...worst) <= 13, worst.join());
  assert.deepEqual(fitTiles([0, 1, 2], { cost, room: { calls: 0, triangles: 0 }, must: [false, false, true] }), [0, 2], 'une tuile périmée passe toujours'); assert.deepEqual(fitTiles([0, 1, 2], { cost, age: [0, 20, 30], room: { calls: 0, triangles: 0 } }), [0, 2], 'la plus en retard finit par passer, une par image');
});
test('un pas d’astre ne refait pas toutes les cascades à la fois ; un saut, si', () => {
  const sun = new T.DirectionalLight(), sh = new Shadows(sun, { cascades: 3, locals: 0, map: 64, pcf: 4, block: 0 }), s = sh.shadow, turn = deg => s.toSun.set(Math.sin(deg * Math.PI / 180), Math.cos(deg * Math.PI / 180), 0), shoot = () => { const n = s.getViewportCount(); for (let i = 0; i < n; i++) s.updateMatrices(sun, i); return [...s.due]; };
  assert.deepEqual(shoot(), [0, 1, 2]); let most = 0; const seen = new Set(); for (let i = 1; i < 40; i++) { turn(i * 0.3); const due = shoot(); most = Math.max(most, due.length); due.forEach(d => seen.add(d)); } assert.equal(most, 2); assert.equal(seen.size, 3); turn(40); assert.deepEqual(shoot(), [0, 1, 2]); sh.dispose();
});
