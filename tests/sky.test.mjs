// Ciel : course des astres, exposition, horloge du siège, harmoniques sphériques, front météo. Sans carte graphique.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sunAt, moonAt, moonAge, transmittance, radiance, skyState, sunForce, glowForce, moonForce, projectSH, projectRing, irradiance, half, lum, lightColor } from '../src/render/sky/model.js';
import { PLAN, PLACES, windowOf, timeline, goalHour, stepHour, heavens, hourText } from '../src/game/daycycle.js';
import { bible } from '../src/sim/core.js';
import { WEATHER_LOOK, wearOf } from '../src/game/atmosphere.js';
import { Precipitation } from '../src/render/weather.js';
import * as T from 'three';

const finite = v => (Array.isArray(v) ? v.every(finite) : Number.isFinite(v)), MAPS = Object.keys(PLACES);
test('chaque carte de la bible a une horloge', () => { for (const id of Object.keys(bible.maps)) assert.ok(PLACES[id], id); assert.equal(PLAN.length, 10); });
test('le soleil se lève à gauche, culmine en face, se couche à droite, et reste devant la caméra', () => {
  const a = sunAt(6), b = sunAt(12), c = sunAt(18); assert.ok(a.dir[0] < 0 && c.dir[0] > 0 && Math.abs(b.dir[0]) < 1e-6); assert.ok(b.elevation > 50 && sunAt(0).elevation < -25);
  for (let h = 0; h < 24; h += 0.25) { const s = sunAt(h); assert.ok(Math.abs(Math.hypot(...s.dir) - 1) < 1e-9); if (s.elevation > -8) assert.ok(s.dir[2] < 0, `${h} h : lumière derrière la caméra`); }
});
test('la pleine lune est haute à minuit et la nouvelle lune suit le soleil', () => { assert.ok(moonAt(0, 0.5).elevation > 25); assert.ok(moonAt(0, 0.5).lit > 0.99 && moonAt(12, 0).lit < 0.01); assert.ok(Math.abs(moonAt(12, 0).azimuth) < 1); for (let d = 1; d <= 10; d++) { const a = moonAge(d); assert.ok(a > 0.3 && a < 0.7); } });
test('l’air rougit le soleil bas et laisse passer le soleil haut', () => { const low = transmittance(0.2, Math.sin(0.02)), high = transmittance(0.2, 0.9); assert.ok(low[0] / low[2] > 20 && high[0] / high[2] < 1.6); assert.deepEqual(transmittance(0.2, -0.5), [0, 0, 0]); const t = lightColor(2); assert.ok(t[0] === 1 && t[1] < 0.5); assert.ok(radiance([0, 1, 0], [0, 0.8, -0.6])[2] > radiance([0, 1, 0], [0, 0.8, -0.6])[0]); });
test('à toute heure, sur toute carte : couleurs finies, ciel ni noir ni brûlé, lumière suffisante', () => {
  for (const map of MAPS) for (let h = 0; h < 24; h += 1) {
    const s = heavens(map, 24 + h), k = skyState({ sun: s.sun, moon: s.moon, haze: 1 + (h % 5) }); assert.ok(finite([k.zenith, k.horizon, k.tintH, k.tintZ, k.gain]), `${map} ${h}`); const H = lum(k.horizon), Z = lum(k.zenith);
    assert.ok(H > 0.055 && H < 0.72, `${map} ${h} h : horizon ${H}`); assert.ok(Z / H > 0.12 && Z / H < 0.46, `${map} ${h} h : zénith/horizon ${Z / H}`); assert.ok(Math.max(sunForce(s.sun.elevation) + glowForce(s.sun.elevation), moonForce(s.moon.elevation, s.moon.lit), 0.55) >= 0.55);
  }
});
test('la clarté du ciel change sans saut quand l’heure avance', () => { let last = null; for (let h = 16; h < 32; h += 0.05) { const s = heavens('M001', h), k = lum(skyState(s).horizon); if (last) assert.ok(Math.abs(k - last) / last < 0.15, `${hourText(h)} : ${last} → ${k}`); last = k; } });
test('une palette de carte tire les teintes sans prendre le pouvoir', () => { const s = heavens('M001', 12), a = skyState(s), b = skyState({ ...s, palette: { horizon: [0.66, 0.2, 0.05], zenith: [0.04, 0.02, 0.02] } }); assert.ok(b.horizon[0] / b.horizon[2] > 3 * a.horizon[0] / a.horizon[2]); });
test('dix journées différentes, heures croissantes, crépuscule au jour 1 et aube au jour 10', () => {
  for (const map of MAPS) for (const mode of ['siege', 'full']) { const t = timeline(map, 30, mode); let last = -1; for (const [a, b, c] of t) { assert.ok(a >= last && b >= a && c > b, `${map} ${mode}`); last = c; } }
  const seen = new Set(PLAN.map(p => p.join())); assert.equal(seen.size, 10); const el = (d, i) => sunAt(PLAN[d - 1][i] % 24).elevation; assert.ok(el(1, 1) > 1 && el(1, 2) < -8); assert.ok(el(10, 1) < -20 && el(10, 2) > 10); assert.ok(PLAN.filter(p => sunAt(p[2] % 24).elevation < -10).length >= 4, 'de vraies nuits');
  for (const map of ['M016', 'M017']) for (let d = 1; d <= 10; d++) for (const h of windowOf(map, d)) assert.ok(sunAt(h % 24).elevation < 6, `${map} jour ${d} : trop clair`); for (let d = 1; d <= 10; d++) for (const h of windowOf('M019', d)) assert.ok(heavens('M019', h).sun.elevation > 2, 'M019 garde son soleil');
});
test('l’heure avance pendant le combat, la nuit passe à la boutique, l’entraînement la fige', () => {
  const g = { phase: 'combat', day: 2, dayTime: 0, left: 40, lastDay: 10 }, a = goalHour(g, 'M001').hour; g.dayTime = 40; g.left = 0; const b = goalHour(g, 'M001').hour; assert.ok(b - a > 3); g.phase = 'shop'; const n = goalHour(g, 'M001'); assert.ok(n.hour > b && n.night);
  let h = b, t = 0; while (n.hour - h > 0.05 && t < 60) { const k = stepHour(h, n, 1 / 60); assert.ok(k >= h && k - h < 0.05); h = k; t += 1 / 60; } assert.ok(t < 30, `nuit trop longue : ${t} s`);
  g.config = { hour: 3.5 }; assert.deepEqual(goalHour(g, 'M001'), { hour: 3.5, fixed: true }); delete g.config; assert.equal(goalHour(g, 'M001', { clock: 'fixed', hour: 12 }).hour, 12); assert.ok(goalHour({ phase: 'construction', day: 1 }, 'M001', { clock: 'full' }).hour < 6); assert.equal(hourText(25.5), '01 h 30');
});
test('harmoniques et anneau d’air retrouvent un ciel connu', () => {
  const w = 48, h = 16, flat = new Float32Array(w * h * 4).fill(1), sh = projectSH(flat, w, h, [1, 1, 1]); for (const n of [[0, 1, 0], [0.6, 0, -0.8], [0, -1, 0]]) assert.ok(Math.abs(irradiance(sh, n)[0] - 1) < 0.03, String(irradiance(sh, n)));
  const up = projectSH(flat, w, h, [0, 0, 0]); assert.ok(irradiance(up, [0, 1, 0])[1] > 0.95 && irradiance(up, [0, -1, 0])[1] < 0.08); const px = new Float32Array(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px[(j * w + i) * 4] = 1 + Math.cos(((i + 0.5) / w - 0.5) * 2 * Math.PI); const r = projectRing(px, w, h); assert.ok(Math.abs(r[0][0] - 1) < 0.01 && Math.abs(r[1][0] - 1) < 0.01 && Math.abs(r[2][0]) < 0.01);
  assert.equal(half(0x3c00), 1); assert.equal(half(0xc000), -2); assert.ok(Math.abs(half(0x3555) - 1 / 3) < 1e-3);
});
test('les dix états de météo sont complets et vraiment différents', () => {
  const ids = Object.keys(WEATHER_LOOK), keys = Object.keys(WEATHER_LOOK.MET01); assert.deepEqual(ids, Array.from({ length: 10 }, (_, i) => `MET${String(i + 1).padStart(2, '0')}`)); assert.equal(new Set(ids.map(i => JSON.stringify(WEATHER_LOOK[i]))).size, 10);
  for (const id of ids) { const w = WEATHER_LOOK[id]; assert.deepEqual(Object.keys(w), keys, id); for (const k of keys) assert.ok(finite(w[k]), `${id} ${k}`); assert.ok(w.seconds >= 20 && w.seconds <= 60 && w.sun >= 0.1 && w.cover <= 1, id); }
  assert.ok(WEATHER_LOOK.MET05.rain === 1 && WEATHER_LOOK.MET05.bolts && WEATHER_LOOK.MET08.snow === 1 && WEATHER_LOOK.MET09.sand === 1 && WEATHER_LOOK.MET10.ember === 1); assert.ok(wearOf({ day: 10, gens: [{ hp: 0 }] }) <= 1 && wearOf(null) === 0);
});
test('pluie : chaque filet montre sa face à la caméra, donc se dessine', () => {
  const w = new Precipitation(new T.Scene(), 0), m = w.rain.material, [, sign] = m.vertexShader.match(/p\+=r\*position\.x[^;]*([+-])dir\*position\.y/); assert.match(m.vertexShader, /r=normalize\(cross\(dir,cameraPosition-p\)\)/); assert.equal(m.side, T.FrontSide);
  const dir = new T.Vector3(0.1, -1, 0.05).normalize(), eye = new T.Vector3(1, 2, 8), r = dir.clone().cross(eye), up = dir.clone().multiplyScalar(sign === '+' ? 1 : -1); assert.ok(r.cross(up).dot(eye) > 0); w.dispose();
});
