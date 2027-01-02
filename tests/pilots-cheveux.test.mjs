// Cheveux posés sur l'étoffe : la pose réelle de la pilote, calculée sans carte graphique, puis la profondeur de chaque sommet de cheveu sous le buste.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { Pilot, HAIR } from '../src/render/pilot.js';
import { NAMES } from '../src/render/pilots/body.js';
import { buildHair } from '../src/render/pilots/hair.js';
import { hair } from '../src/render/pilots/bench.js';
import { HEROES } from '../src/render/pilots/heroes.js';
import { laid, UP, BACK } from '../src/render/pilots/drape.js';

const BUST = NAMES.map(n => /^(chest|spine|hips|neck|bust|clav|arm)/.test(n)), N = 110;
function posed(hero, costume, hair, turret) {
  const scene = new T.Scene(), p = new Pilot(scene); p.seed = 3; p.motion = 0; p.dress(hero, costume, { hair, level: 2 }); if (!turret) p.pose('Neutre'); for (let t = 0; t < 0.1; t += 1 / 30) p.update(1 / 30, t, { idle: !turret, wind: 0 }); scene.updateMatrixWorld(true); p.skeleton.update();
  const S = p.fit.S, to = new T.Matrix4().makeScale(1 / S, 1 / S, 1 / S).setPosition(0, -UP, -BACK).multiply(p.rig.b.chest.matrixWorld.clone().invert()); return { p, to };
}
// Étoffe posée : ce qui dépasse le plus derrière et devant, sur une grille fine du buste.
function cloth({ p, to }, turret) {
  const g = p.body.geometry, n = g.attributes.position.count, X = new Float32Array(n * 3), v = new T.Vector3(), mat = g.attributes.aMat.array, bone = g.attributes.skinIndex, I = g.index.array, lo = new Float32Array(N * N).fill(9), hi = new Float32Array(N * N).fill(-9);
  for (let i = 0; i < n; i++) { p.body.getVertexPosition(i, v); v.applyMatrix4(p.body.matrixWorld).applyMatrix4(to).toArray(X, i * 3); }
  for (let i = 0; i < I.length; i += 3) {
    const t = [I[i], I[i + 1], I[i + 2]], f = (mat[t[0] * 4 + 3] + 0.01) % 1; if (!BUST[bone.getX(t[0])] || (turret && ((f > 0.09 && f < 0.2) || f >= 0.5))) continue;
    const [a, b, c] = t.map(k => [(X[k * 3] + 0.3) / 0.6 * N, (X[k * 3 + 1] + 0.45) / 0.9 * N, X[k * 3 + 2]]), d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-6 || Math.max(Math.abs(a[2]), Math.abs(b[2]), Math.abs(c[2])) > 0.25) continue;
    for (let y = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]))); y <= Math.min(N - 1, Math.max(a[1], b[1], c[1])); y++) for (let x = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]))); x <= Math.min(N - 1, Math.max(a[0], b[0], c[0])); x++) { const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d; if (u < 0 || w < 0 || u + w > 1) continue; const z = a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * w, k = y * N + x; if (z < lo[k]) lo[k] = z; if (z > hi[k]) hi[k] = z; }
  }
  return ([x, y, z]) => { const i = Math.round((x + 0.3) / 0.6 * N), j = Math.round((y + 0.45) / 0.9 * N), k = j * N + i; return i < 0 || j < 0 || i >= N || j >= N || lo[k] > 8 ? 0 : Math.min(z - lo[k], hi[k] - z); };
}
function share({ p, to }, deep, turret) {
  const g = p.mHair.geometry.attributes, P = g.position.array, A = g.aHair.array, F = g.aSide.array, H = p.st.hang.value, M = to.clone().multiply(p.head.matrixWorld), v = new T.Vector3(), O = new T.Vector3(); let n = 0, before = 0, after = 0;
  for (let i = 0; i < P.length / 3; i++) {
    v.fromArray(P, i * 3); const c = Math.round(A[i * 4]), at = A[i * 4 + 1]; if (at < -0.5) continue; if (c > 0) { const t = Math.min(1, Math.max(0, at)) * 3.999, k = t | 0, h = (c - 1) * 4 - 1; v.add(new T.Vector3().copy(k > 0 ? H[h + k] : O).lerp(H[h + k + 1], t - k)); }
    v.applyMatrix4(M); if (v.y > 0.3) continue; const q = v.toArray(); n++; if (deep(q) > 0.004) before++; if (deep(laid(p.st.drape.value.image.data, q, F[i] > 0, A[i * 4 + 3], turret ? 1 : 0)) > 0.004) after++;
  } return [n, before, after];
}
const CUTS = ['HA012', 'HA021', 'HA026', 'HA029', 'HA030', 'HA058', 'HA072', 'HA077'];
for (const [hero, costume, turret] of [['Akira', 'C002', false], ['Akira', 'C002', true], ['Sasha', 'C002', false], ['Sasha', 'C002', true], ['Carmen', 'C020', false], ['Carmen', 'C020', true], ['Akira', 'C053', false]]) test(`les cheveux se posent sur l'étoffe : ${hero} ${costume}, ${turret ? 'au poste' : 'au repos'}`, () => {
  let deep = null, n = 0, before = 0, after = 0; for (const cut of CUTS) { const k = posed(hero, costume, cut, turret); deep ??= cloth(k, turret); const s = share(k, deep, turret); n += s[0]; before += s[1]; after += s[2]; k.p.dispose(); }
  assert.ok(before / n > 0.04, 'sans drapé, le dos avale des mèches : sinon la mesure ne voit rien'); assert.ok(after < before * 0.25, `${before} sommets sous l'étoffe sans drapé, ${after} avec`); assert.ok(after / n < 0.02, `${(after / n * 100).toFixed(1)} % des sommets restent dessous`);
});
test('chaque mèche passe devant ou derrière l’épaule, jamais les deux, et garde une chaîne connue', () => {
  for (const id of Object.keys(HAIR)) { const h = buildHair(id); for (let i = 0; i < h.side.length; i++) { assert.ok(Math.abs(h.side[i]) === 1, id); assert.ok(h.hair[i * 4] <= h.chains.length, `${id} : chaîne absente`); if (!i || h.hair[i * 4 + 1] < -0.5 || h.hair[i * 4 + 2] < 0 || h.hair[i * 4 + 3] !== h.hair[i * 4 - 1] || h.hair[i * 4 + 2] < h.hair[i * 4 - 2]) continue; /* même mèche : même graine, place croissante */ assert.ok(h.side[i] === h.side[i - 1], `${id} : mèche partagée`); } }
});
test('sous un chapeau, aucune coiffure ne dépasse du crâne plaqué', () => {
  for (const id of Object.keys(HAIR)) { const h = buildHair(id, { hat: 1.672 }); for (let i = 0; i < h.pos.length; i += 3) { const x = h.pos[i], y = h.pos[i + 1], z = h.pos[i + 2]; if (y > 1.68) assert.ok(Math.hypot(x / 0.0795, (y - 1.584) / 0.1165, (z + 0.004) / 0.1) < 1.35, `${id} : ${[x, y, z].map(v => v.toFixed(3))}`); } }
});
test('au poste de tir, la chevelure allégée garde sa masse, son dégradé et un trait qui ne la perce pas', () => {
  for (const n of Object.keys(HEROES)) {
    const { attributes: A, index, mid, trait, low } = hair({ cut: HEROES[n].cut }).geo, P = A.position.array, K = A.aTone.array, B = 24;
    // Vue de dos, à la maille d'un point d'écran du jeu (8 mm) : part couverte et teinte moyenne par rang.
    const seen = I => { const on = new Set(), tone = new Float64Array(64), count = new Float64Array(64); for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]]; if (Math.min(...t.map(k => A.aHair.array[k * 4 + 1])) < -0.5) continue; for (let u = 0; u <= B; u += 4) for (let v = 0; v <= B - u; v += 4) { const a = u / B, b = v / B, c = 1 - a - b, f = (o, s, k) => o[t[0] * s + k] * c + o[t[1] * s + k] * a + o[t[2] * s + k] * b; const y = f(P, 3, 1), id = Math.round(f(P, 3, 0) / 0.008) * 1000 + Math.round(y / 0.008), r = Math.max(0, Math.min(63, Math.round((y - 0.7) / 0.018))); if (!on.has(id)) { on.add(id); tone[r] += f(K, 4, 0); count[r]++; } } } return { on, tone: tone.map((t, k) => (count[k] > 6 ? t / count[k] : NaN)) }; };
    const full = seen(index), far = seen(mid); let lost = 0; for (const k of full.on) if (!far.on.has(k)) lost++; assert.ok(lost / full.on.size < 0.055, `${n} : ${(lost / full.on.size * 100).toFixed(0)} % de la masse perdue`);
    let gap = 0, rows = 0; full.tone.forEach((t, k) => { if (t === t && far.tone[k] === far.tone[k]) { gap += Math.abs(t - far.tone[k]); rows++; } }); assert.ok(gap / rows < 0.015, `${n} : dégradé décalé de ${(gap / rows).toFixed(3)}`);
    assert.ok(mid.length <= index.length && low.length <= trait.length && (mid.length + trait.length) / 3 < 46000, `${n} : ${(mid.length + trait.length) / 3} triangles à l'image`);
  }
});
