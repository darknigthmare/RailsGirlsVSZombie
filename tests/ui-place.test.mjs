// Combat : rien n'entre dans le cercle du viseur, aide et sous-titres s'empilent, une seule alerte quand deux se touchent. Les mêmes règles sont revues sur la vraie page par tools/qa/hud.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fit, halo, lowBox, merge, touching } from '../src/ui/room.js';
import { place, spread } from '../src/ui/spread.js';

const alert = (x, y, more = {}) => ({ x, y, w: 110, h: 28, danger: true, key: 'grip', side: 1, ...more });
test('cercle libre : au moins 15 % de la hauteur, munitions comprises', () => { for (const k of [390, 540, 720, 1080]) { const c = halo(400, k * 0.45, k); assert.ok(c.w / 2 >= k * 0.15 && c.w / 2 >= 74); assert.equal(c.x + c.w / 2, 400); } });
test('aucune alerte n’entre dans le cercle, un danger se range du côté de sa menace', () => {
  for (const [w, k] of [[960, 540], [844, 390], [1920, 1080]]) for (let n = 0; n < 400; n++) {
    const cx = w * (0.3 + 0.4 * ((n * 37 % 100) / 100)), cy = k * (0.35 + 0.2 * ((n * 53 % 100) / 100)), clear = halo(cx, cy, k), hint = { x: w / 2 - 130, y: k - 90, w: 260, h: 40 }, list = [0, 1, 2, 3].map(i => alert(cx - 150 + (n * (i + 3) * 29) % 260, cy - 60 + (n * (i + 5) * 17) % 160, { danger: i < 2, side: i % 2 ? 1 : -1, w: 90 + i * 10 }));
    const got = place(list, [hint], { top: 60, bottom: k - 20, clear, width: w }), seen = list.map((l, i) => got[i] && { ...l, ...got[i] }).filter(Boolean); assert.ok(got[0] && got[1], 'un danger reste visible'); for (const a of seen) { assert.ok(!touching(a, clear), `${w}×${k} n°${n}`); for (const b of seen) if (a !== b) assert.ok(!touching(a, b)); }
  }
  const c = halo(480, 243, 540), [left, right] = place([alert(440, 250, { side: -1 }), alert(440, 250)], [], { top: 80, bottom: 460, clear: c, width: 960 }); assert.ok(left.x + 110 <= c.x && right.x >= c.x + c.w); assert.deepEqual(spread([alert(10, 200)], [], { top: 80, bottom: 460 }), [200]);
});
test('deux alertes de même sens qui se touchent n’en font qu’une, avec leur nombre', () => {
  assert.deepEqual(merge([alert(400, 260), alert(470, 270), alert(700, 260), alert(410, 262, { key: 'zone' })]), [{ i: 0, n: 2 }, { i: 2, n: 1 }, { i: 3, n: 1 }]); assert.deepEqual(merge([alert(0, 0), alert(100, 0), alert(200, 0)]), [{ i: 0, n: 3 }]); assert.deepEqual(merge([alert(0, 0, { pack: true }), alert(900, 400, { pack: true })]), [{ i: 0, n: 2 }]);
});
test('pile du bas : sous le viseur, hors des panneaux, à toutes les tailles', () => {
  const cases = { ordinateur: [960, 540, [{ x: 18, y: 481, w: 242, h: 43 }, { x: 702, y: 440, w: 240, h: 84 }]], telephone: [844, 390, [{ x: 18, y: 190, w: 204, h: 36 }, { x: 14, y: 254, w: 132, h: 122 }, { x: 606, y: 152, w: 224, h: 224 }]], agrandi: [960, 540, [{ x: 18, y: 440, w: 480, h: 84 }, { x: 462, y: 300, w: 480, h: 224 }]], message: [960, 540, [{ x: 330, y: 420, w: 300, h: 44 }]] };
  for (const [name, [w, k, list]] of Object.entries(cases)) { const eye = halo(w / 2, k * 0.45, k), b = lowBox(w, k, eye.y + eye.h + 6, list); assert.ok(b, name); const r = { x: b.x, y: b.top, w: b.w, h: b.bottom - b.top }; assert.ok(!touching(r, eye), name); for (const o of list) assert.ok(!touching(r, o), name); assert.ok(r.x >= 0 && r.x + r.w <= w && r.h >= 44 && r.w >= 120, name); }
});
test('au-dessus du viseur : la boîte de l’annonce ne descend jamais sous sa limite', () => { const b = lowBox(960, 156, 50, [{ x: 702, y: 440, w: 240, h: 84 }, { x: 18, y: 12, w: 206, h: 40 }], { want: 704, margin: 0, need: 30 }); assert.equal(b.bottom, 156); assert.ok(b.x >= 224); });
test('trop peu de place : l’annonce, puis le dernier sous-titre, puis l’aide ; le total tient toujours', () => {
  assert.deepEqual(fit(200, { say: 0, hint: 40, subs: [25, 25, 25] }), { subs: [true, true, true], say: false, hint: true }); assert.deepEqual(fit(75, { hint: 40, subs: [25, 25, 25] }), { subs: [false, false, true], say: false, hint: true }); assert.deepEqual(fit(60, { say: 40, hint: 40, subs: [25] }), { subs: [false], say: true, hint: false }); assert.deepEqual(fit(30, { hint: 40, subs: [25] }), { subs: [true], say: false, hint: false });
  for (let n = 0; n < 500; n++) { const room = 30 + n % 170, o = { say: n % 3 ? 0 : 20 + n % 41, hint: n % 5 ? 20 + n % 60 : 0, subs: Array.from({ length: n % 4 }, (_, i) => 18 + (n * (i + 1)) % 40) }, g = fit(room, o), list = [g.say && o.say, g.hint && o.hint, ...o.subs.map((v, i) => g.subs[i] && v)].filter(Boolean); assert.ok(list.reduce((a, b) => a + b, 0) + Math.max(0, list.length - 1) * 5 <= room); }
});
