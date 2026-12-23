import test from 'node:test';
import assert from 'node:assert/strict';
import { WAKE, coverFor, heightAt, keepAt, openAt, rollAt, shoreDistance, rainDrops, spectrum, swellAt, trains, wakeAge, wakeArms, wakeStep, waterLook } from '../src/render/water-rules.js';

const SEA = trains([[0.34, 19, 0.75, 0.3, 1], [0.2, 11, 0.8, -0.35, 1.1], [0.12, 6.3, 0.85, 0.9, 1.2]]), top = SEA.reduce((s, w) => s + w.a, 0);
test('houle : bornée, de moyenne nulle, animée, nulle sans force', () => {
  let sum = 0, n = 0, hi = 0; for (let x = -60; x < 60; x += 1.7) for (let z = -60; z < 60; z += 1.9) { const h = heightAt(SEA, x, z, 12.3); assert.ok(Number.isFinite(h) && Math.abs(h) <= top + 1e-6); sum += h; n++; hi = Math.max(hi, h); }
  assert.ok(Math.abs(sum / n) < 0.08); assert.ok(hi > top * 0.5); assert.notEqual(heightAt(SEA, 3, 4, 1), heightAt(SEA, 3, 4, 2)); assert.equal(heightAt(SEA, 3, 4, 1, 0), 0);
});
test('houle : la hauteur retrouvée est celle du sommet déplacé par le shader', () => {
  for (const [x, z, t] of [[0, 0, 0], [5, -8, 3], [-22, 14, 40.5]]) { const s = swellAt(SEA, x, z, t); assert.ok(Math.abs(heightAt(SEA, x + s.x, z + s.z, t) - s.y) < 0.03); }
});
test('houle : la pente est bien la dérivée de la hauteur', () => {
  const e = 1e-3; for (const [x, z] of [[2, 3], [-7, 11]]) { const s = swellAt(SEA, x, z, 5), y1 = swellAt(SEA, x + e, z, 5).y, y0 = s.y; assert.ok(Math.abs((y1 - swellAt(SEA, x, z, 5).y) / e - swellAt(SEA, x, z, 5).sx) < 5e-3, `${y0}`); assert.ok(s.fold <= 2); }
});
test('spectre : raccordable, normé, reproductible, orienté par le vent', () => {
  const a = spectrum({ size: 13, count: 24, spread: 0.4, seed: 3 }), b = spectrum({ size: 13, count: 24, spread: 0.4, seed: 3 }); assert.deepEqual(a, b); assert.ok(a.length > 18);
  for (const w of a) { assert.ok(Number.isInteger(w.kx) && Number.isInteger(w.kz) && (w.kx || w.kz)); assert.ok(w.w > 0); }
  assert.ok(Math.abs(a.reduce((s, w) => s + w.slope ** 2, 0) - 2) < 1e-9); assert.ok(a.reduce((s, w) => s + w.kz, 0) > 0 && Math.abs(a.reduce((s, w) => s + w.kx, 0)) < a.reduce((s, w) => s + Math.abs(w.kz), 0));
});
test('sillage : espacé, en V de 19,5°, borné, absent à l’arrêt ou après un saut', () => {
  const wakes = [], b = { x: 0, z: 0, r: 0.4 }; for (let i = 0; i <= 200; i++) { b.z = -i * 0.03; wakeStep(wakes, b, i / 60); }
  assert.ok(wakes.length > 10 && wakes.length <= WAKE.cap); const now = 200 / 60; let last = 0;
  for (const w of [...wakes].reverse()) { const [l, r] = wakeArms(w, now), gap = Math.hypot(l.x - r.x, l.z - r.z); assert.ok(gap > last); last = gap; assert.ok(Math.abs((l.x + r.x) / 2 - w.x) < 1e-9); assert.ok(wakeAge(w, now) >= 0); }
  const a = wakes[0], z = wakes.at(-1), half = o => { const [l, r] = wakeArms(o, now); return Math.hypot(l.x - r.x, l.z - r.z) / 2; }; assert.ok(Math.abs(Math.atan((half(a) - half(z)) / Math.abs(a.z - z.z)) * 180 / Math.PI - 19.47) < 1);
  const n = wakes.length; for (let i = 0; i < 60; i++) assert.equal(wakeStep(wakes, b, now + i / 60), false); b.x = 40; assert.equal(wakeStep(wakes, b, now + 2), false); assert.equal(wakes.length, n);
  for (let i = 0; i < 400; i++) { b.x += 0.5; wakeStep(wakes, b, now + 3 + i / 10); } assert.equal(wakes.length, WAKE.cap);
});
test('pluie : déterministe, dans la région, proportionnelle, nulle par temps sec', () => {
  const box = [-12, -20, 12, 4], a = rainDrops(8.4, ...box, 1), b = rainDrops(8.4, ...box, 1); assert.deepEqual(a, b); assert.equal(rainDrops(8.4, ...box, 0).length, 0);
  for (const d of a) assert.ok(d.k >= 0 && d.k < 1 && d.x >= -13.4 && d.x < 13.4 && d.z >= -21.4 && d.z < 5.4);
  assert.ok(rainDrops(8.4, ...box, 0.3).length < a.length * 0.6); assert.ok(Math.abs(rainDrops(50, ...box, 1).length - a.length) < a.length * 0.3); assert.notDeepEqual(rainDrops(9.3, ...box, 1), a);
});
test('aspect : le scintillement disparaît sous un ciel bouché et faiblit la nuit', () => {
  assert.equal(waterLook(1).glint, 0); assert.ok(waterLook(coverFor('MET01')).glint > 0.8); assert.equal(waterLook(coverFor('MET05')).glint, 0); assert.ok(waterLook(0, -0.3).glint < waterLook(0, 0.5).glint * 0.5); assert.ok(waterLook(1).reflect > waterLook(0).reflect);
  for (let i = 1; i <= 10; i++) { const c = coverFor(`MET${String(i).padStart(2, '0')}`); assert.ok(c >= 0 && c <= 1); }
});
test('rivage : distance signée, symétrique, qui suit la montée du niveau', () => {
  const n = 40, bed = new Float32Array(n * n).map((_, i) => (i % n - 19.5) * 0.1), d = shoreDistance(bed, n, n, 0.5, 0.5); // plage droite, l'eau à droite
  for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) assert.ok(Math.abs(d[z * n + x] - (x - 19.5) * 0.5) < 1e-4, `${x} ${d[z * n + x]}`);
  const up = shoreDistance(bed, n, n, 0.5, 0.5, 0.5); assert.ok(Math.abs(up[5 * n + 19] - d[5 * n + 19] - 2.5) < 1e-4); assert.ok(shoreDistance(new Float32Array(16).fill(3), 4, 4).every(v => v > 100));
  const round = new Float32Array(81 * 81).map((_, i) => 25 - Math.hypot(i % 81 - 40, Math.floor(i / 81) - 40)), r = shoreDistance(round, 81, 81); for (const a of [0, 0.4, 0.8, 1.3]) { const x = Math.round(40 + 15 * Math.cos(a)), z = Math.round(40 + 15 * Math.sin(a)); assert.ok(Math.abs(r[z * 81 + x] - round[z * 81 + x]) < 1.4); }
});
test('houle : éteinte sur la plage, entière au large et contre un quai profond ; ondes courtes effacées au loin', () => {
  assert.ok(openAt(0.05, 0.3, 0.78) < 0.15); assert.equal(openAt(6, 0.5, 0.78), 1); assert.equal(openAt(0.5, 40, 0.78), 1); assert.ok(openAt(1, 2, 0.78) > openAt(0.5, 2, 0.78));
  const k = l => Math.PI * 2 / l; assert.equal(keepAt(k(19), 0.5), 1); assert.equal(keepAt(k(1.3), 1), 0); assert.ok(keepAt(k(6), 1.5) > 0 && keepAt(k(6), 1.5) < 1);
  let near = 0, far = 0; for (let i = 0; i < 200; i++) { near += Math.abs(swellAt(SEA, i * 0.7, 3, 2).sx); far += Math.abs(swellAt(SEA, i * 0.7, 3, 2, 1, {}, 5).sx); } assert.ok(far < near * 0.7);
});
test('rouleaux : ils avancent vers la rive, bornés, absents au large, à sec et en eau profonde', () => {
  assert.equal(rollAt(-1, 0.2, 3, 6.5, 0.78), 0); assert.ok(rollAt(60, 0.5, 3, 6.5, 0.78) < 1e-3); assert.equal(rollAt(2, 5, 3, 6.5, 0.78), 0);
  const top = t => { let b = 0, at = 0; for (let s = 0.5; s < 6; s += 0.02) { const v = (rollAt(s, 0.5, t, 6.5, 0.78)) * Math.exp(s / 5.85); assert.ok(v >= 0 && v <= 1.0001); if (v > b) { b = v; at = s; } } return at; }; const a = top(1.2), b = top(1.5); assert.ok(b < a || a < 1.2, `${a} ${b}`);
});
