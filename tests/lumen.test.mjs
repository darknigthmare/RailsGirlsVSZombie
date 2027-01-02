// Lumière globale : tout ce qui se vérifie sans carte graphique. Les images se jugent avec tools/qa/light.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { LEVELS, resolve, cost } from '../src/render/gi/quality.js';
import { patch, before, state, U } from '../src/render/gi/inject.js';
import { assign, LightGrid, SIDE, FLOORS, PER, CELL } from '../src/render/lights/grid.js';
import { sliceSphere, Shadows } from '../src/render/lights/shadows.js';
import { Voxels, surface } from '../src/render/gi/voxels.js';
import { toneCurve, gradePass, raysPass, HEATS } from '../src/render/gi/image.js';
import { attachScreen, drawScreen } from '../src/render/fx/screen.js';

const inside = (data, x, y, z) => { const b = new Uint8Array(data.buffer), at = (x + SIDE * (z + SIDE * y)) * PER; return [...b.subarray(at, at + PER)].filter(Boolean); };
const lin = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, srgb = v => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

test('quatre niveaux, chaque élément se coupe', () => {
  assert.equal(LEVELS.length, 4); const low = resolve(0); assert.equal(low.mrt, false); assert.equal(low.probes, null); assert.equal(low.ssgi, null); assert.equal(low.volume, null); assert.equal(low.cascades, 1);
  const off = resolve(2, { gi: false, ssgi: false, ssr: false, contact: false, volumes: false, localShadows: false, taa: false, motionBlur: false, bloom: false, rays: false, exposure: false, reflections: false, grain: false });
  for (const k of ['probes', 'ssgi', 'volume']) assert.equal(off[k], null, k); for (const k of ['ssr', 'contact', 'locals', 'motionBlur', 'bloom', 'godrays', 'env', 'grain']) assert.equal(off[k], 0, k); assert.equal(off.taa, false); assert.equal(off.exposure, false);
  assert.equal(resolve(2, { scale: 0.3 }).scale, 0.6); assert.equal(resolve(2, { shadows: false }).contact, 0);
});
test('le coût grandit avec le niveau et la Basse reste une image de sept passes de halo', () => {
  const c = LEVELS.map((_, i) => cost(resolve(i))); for (let i = 1; i < 4; i++) assert.ok(c[i].fetches > c[i - 1].fetches); assert.ok(c[0].passes <= 9, String(c[0].passes)); assert.ok(c[2].passes < 45, String(c[2].passes));
});
test('grille de lampes : la lampe est dans sa case, pas dans les lointaines, et seize au plus', () => {
  const data = new Uint32Array(SIDE * SIDE * FLOORS * 4), o = -SIDE * CELL / 2; assign([{ x: 1, y: 1, z: 1, range: 4 }], data, o, o); const c = SIDE / 2; assert.deepEqual(inside(data, c, 0, c), [1]); assert.deepEqual(inside(data, c + 5, 0, c), []); assert.deepEqual(inside(data, c, 3, c), []);
  const many = Array.from({ length: 100 }, () => ({ x: 0, y: 1, z: 0, range: 3 })), lost = assign(many, data, o, o), ids = inside(data, c, 0, c); assert.equal(ids.length, 16); assert.deepEqual(ids, Array.from({ length: 16 }, (_, i) => i + 1)); assert.ok(lost > 0);
});
test('les lampes de three.js et userData.light entrent dans la même grille, soixante-quatre à la fois', () => {
  const scene = new T.Scene(), g = new LightGrid(); for (let i = 0; i < 40; i++) { const l = new T.PointLight(0xff88cc, 20, 8); l.position.set(i - 20, 2, 0); scene.add(l); assert.equal(l.layers.test(new T.Camera().layers), false, 'three.js ne doit plus la compter'); }
  for (let i = 0; i < 40; i++) { const o = new T.Object3D(); o.position.set(i - 20, 3, 8); o.userData.light = { color: 0x88ccff, power: 12, on: () => i !== 3, offset: [0, 1, 0] }; scene.add(o); } const off = new T.PointLight(0xffffff, 9); const hid = new T.Group(); hid.visible = false; hid.add(off); scene.add(hid);
  scene.updateMatrixWorld(true); const list = g.update(scene, new T.Vector3(), 0); assert.equal(list.length, 79); assert.ok(list.some(e => Math.abs(e.y - 4) < 1e-6)); g.flush(); const at = (g.cells + 4) * 4; assert.equal(g.floats[at], Math.fround(list[0].x)); assert.equal(g.floats[at + 3], Math.fround(list[0].range)); g.dispose();
});
test('sphère de cascade : contient les huit coins de la tranche', () => {
  for (const [n, f] of [[0.1, 9], [7, 26], [20, 85]]) { const tx = 0.93, ty = 0.52, s = sliceSphere(n, f, tx, ty); for (const z of [n, f]) assert.ok(Math.hypot(z * tx, z * ty, z - s.center) <= s.radius + 1e-6); }
});
test('cascades : une caméra qui tourne ou glisse ne décale jamais la grille d’ombre d’une fraction de point', () => {
  const sun = new T.DirectionalLight(), cam = new T.PerspectiveCamera(55, 1.78, 0.1, 500); sun.position.set(20, 40, 10); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); const sh = new Shadows(sun, resolve(2)), p = new T.Vector3(3, 0, -5), seen = []; sh.shadow.eye = cam;
  for (let i = 0; i < 12; i++) { cam.position.set(i * 0.013, 2, i * 0.021); cam.rotation.y = i * 0.05; cam.updateMatrixWorld(); sun.shadow.updateMatrices(sun, 0); const q = p.clone().applyMatrix4(U.uGiCsm.value[0]).multiplyScalar(2048); seen.push([q.x % 1, q.y % 1]); }
  for (const s of seen) for (const k of [0, 1]) { const d = Math.abs(((s[k] - seen[0][k]) % 1 + 1.5) % 1 - 0.5); assert.ok(d < 0.02, `dérive ${d}`); } sh.dispose();
});
test('une lampe proche prend une tuile d’ombre, un éclair de tir jamais', () => {
  const sun = new T.DirectionalLight(), sh = new Shadows(sun, resolve(2)), list = [{ source: 'a', x: 2, y: 3, z: 0, r: 20, g: 20, b: 20, range: 9, cos: -2, radius: 0.1 }, { source: 'tir', x: 1, y: 2, z: 0, r: 200, g: 200, b: 200, range: 20, cos: -2, shadow: false }]; sh.pick(list, new T.Vector3(), 0.1); assert.equal(list[0].slot, 0); assert.equal(list[1].slot, undefined); assert.equal(sun.shadow.getViewportCount(), 4); sun.shadow.updateMatrices(sun, 3); sh.dispose();
});
test('scène simplifiée : un mur se voit, l’air est libre, une sonde murée se déplace', () => {
  const v = new Voxels([32, 16, 32], 0.5), root = new T.Group(), wall = new T.Mesh(new T.BoxGeometry(6, 6, 1), new T.MeshStandardMaterial({ color: 0xff0000 })), neon = new T.Mesh(new T.BoxGeometry(2, 1, 0.1), new T.MeshBasicMaterial({ color: new T.Color(3, 0.4, 2) })), glass = new T.Mesh(new T.BoxGeometry(9, 9, 9), new T.MeshStandardMaterial({ transparent: true })); wall.position.set(8, 3, 8); neon.position.set(3, 3, 3); root.add(wall, neon, glass); const it = v.build(root, new T.Vector3()); while (!it.next().done);
  assert.ok(v.at(8, 3, 7.6) < 0.3); assert.ok(Math.abs(v.at(8, 3, 12) - 3.5) < 0.9, String(v.at(8, 3, 12))); const c = v.color, at = (6 + 32 * (6 + 16 * 6)) * 4; assert.equal(c[at + 3], 128); assert.ok(c[at] > c[at + 1] * 3); const p = v.free(8, 3, 8, [3, 2.4, 3]); assert.ok(p && v.at(...p) >= 0.55); v.dispose();
});
test('couleur de rebond : façade blanche assombrie, verre ignoré, néon lumineux', () => { assert.equal(surface(new T.MeshStandardMaterial({ transparent: true })), null); assert.ok(surface(new T.MeshStandardMaterial()).c[0] < 0.2); assert.equal(surface(new T.MeshBasicMaterial({ color: new T.Color(4, 1, 2) })).glow, true); });
test('courbe : les couleurs de la palette gardent leur teinte et leur ordre', () => {
  const hue = ([r, g, b]) => Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b);
  for (const h of [0x403449, 0xe8afd0, 0x54a88a, 0xffcc66, 0x8c202b, 0x8b5cf6]) { const a = lin(h), b = toneCurve(a.map(v => v * 1.9)); let d = Math.abs(hue(a) - hue(b)); if (d > Math.PI) d = 2 * Math.PI - d; assert.ok(d < 0.3, `${h.toString(16)} tourne de ${d}`); for (const v of b) assert.ok(v >= 0 && v <= 1); }
  let last = -1; for (let i = -12; i < 6; i++) { const v = srgb(toneCurve([2 ** i, 2 ** i, 2 ** i])[0]); assert.ok(v >= last); last = v; } assert.ok(toneCurve([0.001, 0.001, 0.001])[0] < 0.004, 'les noirs restent noirs'); const pink = toneCurve([9, 1.2, 5]); assert.ok(pink[0] > pink[1] * 1.15, 'un néon qui brûle reste rose');
});
test('greffe : une matière éclairée reçoit les lampes, une matière dérivée une seule fois, une passe brute jamais', () => {
  state.mrt = true; const base = new T.MeshStandardMaterial(), own = new T.MeshToonMaterial(); let ran = 0; base.onBeforeCompile = () => { ran++; }; const inner = base.onBeforeCompile; own.onBeforeCompile = (s, r) => inner(s, r); const lib = T.ShaderLib.toon, s = { uniforms: {}, vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader }; own.onBeforeCompile(s, null);
  assert.equal(ran, 1); assert.equal(s.fragmentShader.split('giCell(vec3 w)').length, 2); assert.ok(s.fragmentShader.includes('giSun( vGiW')); assert.ok(!s.fragmentShader.includes('getShadow( directionalShadowMap')); assert.ok(s.uniforms.tGiLights); const raw = { uniforms: {}, vertexShader: 'a', fragmentShader: 'void main(){}' }; patch(raw, new T.RawShaderMaterial()); assert.equal(raw.fragmentShader, 'void main(){}');
  assert.notEqual(new T.MeshStandardMaterial({ transparent: true }).customProgramCacheKey(), base.customProgramCacheKey());
});
test('squelette : la texture d’os garde la pose précédente', () => {
  const b = new T.Bone(), s = new T.Skeleton([b]); s.computeBoneTexture(); const half = s.boneMatrices.length / 2; b.position.x = 1; b.updateMatrixWorld(true); state.frame = 10; s.update(); state.frame = 11; b.position.x = 3; b.updateMatrixWorld(true); s.update(); assert.equal(s.boneMatrices[12], 3); assert.equal(s.boneMatrices[half + 12], 1); s.update(); assert.equal(s.boneMatrices[half + 12], 1, 'deux mises à jour dans la même image ne perdent pas la pose');
});
test('menu : un palier par système, et la définition adaptative part du niveau', () => {
  const g = { tier: 2, gi: 2, reflections: 2, shadows: 2, volumes: 2, aa: 'taa' }, base = resolve(2, g); assert.deepEqual(base, { ...resolve(2), edge: false }); const low = resolve(2, { ...g, gi: 1, reflections: 1, shadows: 0, volumes: 0, aa: 'fxaa' });
  assert.deepEqual(low.probes, LEVELS[1].probes); assert.deepEqual(low.ssgi, LEVELS[1].ssgi); assert.equal(low.ssr, 0); assert.equal(low.env, 1); assert.equal(low.cascades, 1); assert.equal(low.locals, 0); assert.equal(low.volume, null); assert.equal(low.taa, false); assert.equal(low.edge, true); assert.equal(resolve(2, { ...g, aa: 'off' }).edge, false);
  const tiny = resolve(0, { tier: 0, gi: 0, reflections: 0, shadows: 0, volumes: 0, aa: 'fxaa', scale: 67 }); assert.equal(tiny.mrt, false); assert.equal(tiny.probes, null); assert.equal(tiny.volume, null); assert.equal(tiny.scale, 1); const mixed = resolve(0, { tier: 0, gi: 2, reflections: 3, shadows: 2, volumes: 3, aa: 'taa' }); assert.ok(mixed.probes); assert.equal(mixed.ssgi, null); assert.equal(mixed.ssr, 0); assert.equal(mixed.volume, null);
});
test('image finale : aucun décalage de couleur hors blessure, la netteté ne porte que sur la clarté', () => {
  const f = gradePass().material?.fragmentShader ?? gradePass().fragmentShader; const shifts = f.split('\n').filter(l => /at\(uv-o\)\)\.r/.test(l)); assert.equal(shifts.length, 1); assert.match(shifts[0], /if\(uHurt>\.02\)/); assert.match(f, /m2=clamp\(M\+/);
});
test('chaleur et humeur : réglages propres de l’image finale, sans retouche du texte du shader', () => {
  const g = gradePass(), src = (g.material ?? g).fragmentShader, u = (g.material ?? g).uniforms, c = new T.PerspectiveCamera(60, 16 / 9, 0.1, 300); c.position.set(0, 2, 5); c.updateMatrixWorld(); assert.ok(attachScreen(g)); assert.ok(!attachScreen(new T.ShaderMaterial())); assert.ok(!attachScreen(null)); assert.equal(u.uFxHeat.value.length, HEATS);
  const heat = { x: 0, y: 2, z: -5, r: 1, k: 1, t: 0.5, seconds: 1 }; drawScreen(g, c, [heat], { sat: 0.4, tint: [0.8, 0.9, 1.1] }, 1, 1); const h = u.uFxHeat.value[0]; assert.ok(Math.abs(h.x - 0.5) < 1e-6 && Math.abs(h.y - 0.5) < 1e-6 && h.z > 0 && h.w > 0); assert.ok(Math.abs(u.uFxTint.value.w - 0.4) < 1e-6);
  drawScreen(g, c, [heat], null, 0, 1); assert.equal(u.uFxHeat.value[0].w, 0); assert.equal(u.uFxTint.value.w, 1); assert.equal((g.material ?? g).fragmentShader, src); drawScreen(new T.ShaderMaterial(), c, [heat], null, 1, 1);
});
test('rayons du ciel : la trame de départ disparaît à la relecture', () => {
  const p = raysPass(12), f = (p.material ?? p).fragmentShader; assert.match(f, /float\(4\*p\+\(\(c\+p\)&3\)\)/); const v = (x, y) => { const p = ((x >> 1) & 1) + 2 * ((y >> 1) & 1), c = (x & 1) + 2 * (y & 1); return (4 * p + ((c + p) & 3) + 0.5) / 16; }, seen = new Set(); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) seen.add(v(x, y)); assert.equal(seen.size, 16);
  // Quatre prises bilinéaires à un point d'écart, où qu'elles tombent.
  const tap = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j; return (v(i, j) * (1 - a) + v(i + 1, j) * a) * (1 - b) + (v(i, j + 1) * (1 - a) + v(i + 1, j + 1) * a) * b; }; for (const [x, y] of [[4, 4], [5.25, 6.75], [7.5, 4.5], [6.1, 9.9]]) assert.ok(Math.abs((tap(x + 1, y + 1) + tap(x - 1, y - 1) + tap(x + 1, y - 1) + tap(x - 1, y + 1)) / 4 - 0.5) < 1e-9);
});
test('pose sautée : le corps qui avance garde sa vraie vitesse, celui qui attend n’en a plus', () => {
  const b = new T.Bone(), sk = new T.Skeleton([b]), m = new T.SkinnedMesh(new T.BoxGeometry(), new T.MeshStandardMaterial()); m.add(b); m.bind(sk); sk.computeBoneTexture(); const half = sk.boneMatrices.length / 2, sent = {}, old = [state.gl, state.main, state.frame]; state.gl = { vertexAttrib4f: (i, ...v) => { sent[i] = v; } }; state.main = true;
  const show = (f, x) => { state.frame = f; m.position.x = x; m.updateMatrix(); m.matrixWorld.copy(m.matrix); before.call(m); };
  state.frame = 100; m.updateMatrixWorld(true); sk.update(); before.call(m); b.position.x = 2; state.frame = 101; m.updateMatrixWorld(true); sk.update(); before.call(m); assert.equal(sk.boneMatrices[12], 2); assert.equal(sk.boneMatrices[half + 12], 0); assert.deepEqual(sent[13].map(v => v + 0), [1, 0, 0, 0]);
  sk.settle(); assert.equal(sk.boneMatrices[half + 12], 0, 'l’image de la pose garde sa vitesse'); show(102, 0.5); sk.settle(); assert.equal(sk.boneMatrices[half + 12], 2, 'puis elle retombe'); assert.equal(sent[13][3], 0); show(103, 0.75); assert.equal(sent[13][3], 0.5, 'écart de l’image d’avant'); [state.gl, state.main, state.frame] = old;
});
test('faisceaux du lieu : huit au plus, l’aube et le crépuscule seulement quand c’est écrit, jamais quand ils sont coupés', async () => {
  const { beamsOf } = await import('../src/game/atmosphere.js'), { G } = await import('../src/render/env.js');
  const b = (more = {}) => ({ from: [0, 10, -40], to: [0, 0, -10], power: 0.1, ...more }), sky = { light: { color: [2, 1, 0.5] } }, S = { dir: { x: -0.5, y: 0.2 } }, W = { rays: 0.8, rain: 0, sun: 1 }, run = (shafts, e, w = W) => { beamsOf({ options: {} }, { shafts }, w, sky, S, e); return G.uRays.value; };
  assert.equal(run(Array.from({ length: 12 }, () => b()), 10), 8); assert.equal(run(undefined, 10), 0);
  assert.equal(run([b({ when: 'low' })], 8), 1); assert.equal(run([b({ when: 'low' })], 50), 0); assert.equal(run([b({ when: 'low' })], -20), 0);
  assert.equal(run([b({ side: 1 }), b({ side: -1 })], 10), 1); run([b()], 10); const clear = G.uRayC.value[0].x; run([b()], 10, { ...W, rain: 1 }); assert.ok(G.uRayC.value[0].x < clear * 0.5, 'la pluie éteint les rayons');
  run([], 10);
});
test('perspective aérienne et couleurs de base : le lointain prend la couleur du ciel, aucune matière mate impossible', async () => {
  const { G, FOG, pbr } = await import('../src/render/env.js'); assert.match(FOG, /airColor\(d\)\*\(1\.-dot\(T/); assert.ok(G.uAlbedo.value.x === 1 && G.uAlbedo.value.y === 1);
  const s = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>\n#include <normal_fragment_maps>\n#include <roughnessmap_fragment>' }, m = pbr({ color: 0xffffff }, { micro: false }); m.onBeforeCompile(s, null);
  assert.match(s.fragmentShader, /\(1\.-metalnessFactor\)\*uAlbedo\.x/, 'les métaux gardent leur teinte');
});
