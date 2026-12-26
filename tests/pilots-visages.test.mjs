// Visages, chevelures et postures : chacune se reconnaît.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HEROES, MANNERS } from '../src/render/pilots/heroes.js';
import { headPoint } from '../src/render/pilots/head.js';
import { hair } from '../src/render/pilots/bench.js';
import { buildHair } from '../src/render/pilots/hair.js';
import { POSES } from '../src/render/pilots/poses.js';

const names = Object.keys(HEROES), pairs = f => { for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) f(names[i], names[j]); };

test('vingt visages : le relief seul les sépare, sans cheveux ni couleur', () => {
  const grid = Object.fromEntries(names.map(n => { const p = []; for (let i = 0; i < 40; i++) for (let j = 0; j < 24; j++) { const q = headPoint(0.16 + i / 40 * 0.5, (j / 23 - 0.5) * 2, HEROES[n].f, []); p.push(...q); } return [n, p]; }));
  pairs((a, b) => { let m = 0; grid[a].forEach((v, k) => { m = Math.max(m, Math.abs(v - grid[b][k])); }); assert.ok(m > 0.0012, `${a} et ${b} : ${(m * 1000).toFixed(2)} mm d'écart au plus`); });
});

test('vingt postures d’attente : debout, et deux à deux différentes par les mains ou les pieds', () => {
  const at = Object.fromEntries(names.map(n => { const p = POSES[MANNERS[n][2]]; assert.ok(p && !(p.sit > 0) && p.h > 0.85, n); return [n, p]; })), key = p => JSON.stringify([p.R, p.L, p.RF, p.LF]);
  assert.equal(new Set(names.map(n => key(at[n]))).size, 20); assert.ok(new Set(names.map(n => JSON.stringify([at[n].R, at[n].L]))).size >= 18, 'gestes trop semblables');
});

test('cheveux : brins fins près des mèches, racine et pointe repérées, coût borné', () => {
  for (const n of names) { const h = buildHair(HEROES[n].cut), t = []; for (let i = 2; i < h.hair.length; i += 4) t.push(h.hair[i]); assert.ok(t.every(v => v === -1 || (v >= 0 && v <= 1)), n); assert.ok(h.idx.length / 3 < 70000, `${n} : ${h.idx.length / 3}`); assert.ok(h.pos.every(Number.isFinite), n); }
  for (const n of ['Ashley', 'Raven', 'Sasha']) { const h = buildHair(HEROES[n].cut); let tips = 0; for (let i = 2; i < h.hair.length; i += 4) tips += h.hair[i] === 1; assert.ok(tips > 200, `${n} : ${tips} sommets de pointe`); }
});

test('peau : une seule lumière sous la surface, celle de skinlight.js, bornée par la lumière reçue', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../src/render/pilots/shader.js', import.meta.url), 'utf8');
  assert.equal(src.split('giSkin(').length - 1, 1); assert.ok(/gUnder\*mix\([^)]*\)\/max\(dot\(gFull/.test(src)); assert.ok(!/gBand/.test(src), 'ancienne diffusion encore présente');
  assert.ok(/gThin=step\(\.001,vF\.z\)/.test(src), 'oreilles'); assert.ok(/gThin=\$\{FINGER\}/.test(src), 'doigts');
});

test('cheveux au poste de tir : version allégée, sans les brins détachés', () => {
  for (const n of names) { const { index, mid, low } = hair({ cut: HEROES[n].cut }).geo, at = (mid ?? index).length / 3; assert.ok(at < 36000, `${n} : ${at}`); assert.ok(low.length / 3 < 32000, `${n} : trait ${low.length / 3}`); if (index.length / 3 > 24000) assert.ok(mid, n); }
});
