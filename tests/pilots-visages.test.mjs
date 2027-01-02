// Visages, chevelures et postures : chacune se reconnaît.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HEROES, MANNERS } from '../src/render/pilots/heroes.js';
import { headPoint, FACE } from '../src/render/pilots/head.js';
import { formOf } from '../src/render/pilots/creator.js';
import { hair } from '../src/render/pilots/bench.js';
import { buildHair } from '../src/render/pilots/hair.js';
import { POSES } from '../src/render/pilots/poses.js';

const names = Object.keys(HEROES), pairs = f => { for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) f(names[i], names[j]); };

test('vingt visages : le relief seul les sépare, sans cheveux ni couleur', () => {
  const grid = Object.fromEntries(names.map(n => { const p = []; for (let i = 0; i < 40; i++) for (let j = 0; j < 24; j++) { const q = headPoint(0.16 + i / 40 * 0.5, (j / 23 - 0.5) * 2, HEROES[n].f, []); p.push(...q); } return [n, p]; }));
  pairs((a, b) => { let m = 0; grid[a].forEach((v, k) => { m = Math.max(m, Math.abs(v - grid[b][k])); }); assert.ok(m > 0.0012, `${a} et ${b} : ${(m * 1000).toFixed(2)} mm d'écart au plus`); });
});

test('visage adulte : yeux sous le quart de la hauteur, menton avancé sans pointe, nez devant les lèvres, nuque ronde', () => {
  const far = (v, m, k) => m + (v - m) * k, at = (v, f, a = 0) => headPoint(v, a, f, []); // mêmes étirements que Pilot.paint
  const look = { ouverture: 1, ouvertureBas: 1, longueur: -1, menton: -1 };
  for (const n of names) for (const h of [formOf(n), formOf(n, { sliders: look })]) {
    const mid = []; for (let v = 0.12; v < 0.75; v += 0.004) mid.push(at(v, h.f)); const z = (a, b) => Math.max(...mid.filter(p => p[1] > a && p[1] < b).map(p => p[2])), chinY = Math.min(...mid.filter(p => p[2] > 0.055).map(p => p[1]));
    const eye = (far(h.eye.up, 9.2, 1.12) * 1.4 + far(h.eye.lo, 5.5, 1.2) * 1.3) / 1000; assert.ok(eye / (1.65 - chinY) < 0.25, `${n} : yeux ${(eye / (1.65 - chinY)).toFixed(3)}`);
    const nose = z(1.525, 1.55), lips = z(1.498, 1.518), chin = z(1.47, 1.49), nasion = mid.filter(p => p[1] > 1.57 && p[1] < 1.59).reduce((m, p) => Math.min(m, p[2]), 1); assert.ok(nose > lips + 0.004 && lips > chin && chin > lips - 0.014 && nasion < nose - 0.002, `${n} : profil ${[nose, lips, chin, nasion].map(x => (x * 1000).toFixed(1))}`);
    const back = []; for (let v = 0.17; v < 0.6; v += 0.01) back.push(at(v, h.f, Math.PI)); for (let i = 1; i < back.length; i++) assert.ok(back[i][1] > back[i - 1][1] && (back[i - 1][2] - back[i][2]) / (back[i][1] - back[i - 1][1]) < 1.6, `${n} : ressaut à la nuque`);
  }
});

test('œil ouvert : le pli, le fard et les cernes ne sont pas effacés par le dessin du globe', () => {
  assert.ok(/vec3 lidC=c;[\s\S]*c=mix\(lidC,c,aa\(inside\)\)/.test(FACE) && !/mix\(skinC,c,aa\(inside\)\)/.test(FACE));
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
