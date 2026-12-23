// Emplacements libres d'une carte pour les décors de boss, de mode, d'indice et de jours : node tools/qa/places.mjs > src/render/maps/stage/places.js
// Libre : rien de bâti, aucun générateur, aucune voie, aucun trajet d'infecté ; visible depuis la plateforme. Le résultat est relu par tests/maps-stage.test.mjs.
import * as T from 'three';
import { MAPS } from '../../src/sim/maps/index.js';
import { height } from '../../src/sim/maps/M016.js';
import { rng } from '../../src/sim/core.js';
const nothing = () => {}, pen = new Proxy({ measureText: s => ({ width: String(s).length * 80 }), createRadialGradient: () => ({ addColorStop: nothing }), createLinearGradient: () => ({ addColorStop: nothing }) }, { get: (o, k) => o[k] ?? nothing, set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) };
const renderer = new Proxy({ shadowMap: {}, capabilities: { getMaxAnisotropy: () => 8 }, getRenderTarget: () => null, getClearAlpha: () => 0, getClearColor: c => c }, { get: (o, k) => o[k] ?? nothing, set: () => true });
const N = 160, S = 0.5, idx = v => Math.floor(v / S) + N / 2, out = {};
export const NEED = { mode: [1.7, 1], arena: [1.6, 1], clue: [1, 1], days: [0.75, 6], stakes: [0.4, 10] };
for (const id of process.argv[2]?.split(',') ?? Object.keys(MAPS)) {
  const { default: D } = await import(`../../src/render/maps/${id}.js`), scene = new T.Scene(), d = new D({ scene, renderer, quality: 1 }), map = MAPS[id]; d.update(0, false, 1 / 60, null); scene.updateMatrixWorld(true);
  const floor = (x, z) => (id === 'M016' ? height(x, z) : 0), low = new Uint8Array(N * N), high = new Uint8Array(N * N), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), m = new T.Matrix4(), q = new T.Vector3();
  scene.traverse(o => {
    if (!o.isMesh || o === d.ground?.mesh || o.geometry.isInstancedBufferGeometry || o.material.isShaderMaterial || !o.geometry.attributes.position || o.material.visible === false) return; const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix?.count ?? p.count, copies = o.isInstancedMesh ? o.count : 1;
    for (let k = 0; k < copies; k++) { m.copy(o.matrixWorld); if (o.isInstancedMesh) { const e = new T.Matrix4(); o.getMatrixAt(k, e); m.multiply(e); }
      for (let i = 0; i < n; i += 3) { [a, b, c].forEach((v, j) => v.fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(m)); if (Math.min(a.y, b.y, c.y) > 9 || Math.max(a.y, b.y, c.y) < -1) continue; const steps = Math.min(90, Math.ceil(Math.max(a.distanceTo(b), a.distanceTo(c), b.distanceTo(c)) / 0.35));
        for (let u = 0; u <= steps; u++) for (let v = 0; v <= steps - u; v++) { q.copy(a).multiplyScalar(1 - (u + v) / steps).addScaledVector(b, u / steps).addScaledVector(c, v / steps); const x = idx(q.x), z = idx(q.z); if (x < 0 || z < 0 || x >= N || z >= N) continue; const y = q.y - floor(q.x, q.z); if (y > 0.3 && y < 4.4) low[z * N + x] = 1; if (y > 1.2 && y < 2.6) high[z * N + x] = 1; if (y < 0.1 && y > -0.4) low[z * N + x] |= 2; } } }
  });
  const roll = rng(7), lanes = []; for (let i = 0; i < 260; i++) { const g = { day: 1 + i % 10 }, p = map.mouth(roll, g.day), near = [...map.slots].sort((s, t) => Math.hypot(s.x - p.x, s.z - p.z) - Math.hypot(t.x - p.x, t.z - p.z)).slice(0, 3); for (const s of near) lanes.push([p.x, p.z ?? -38, s.x, s.z]); }
  const track = []; for (const t of map.tracks) for (let u = t.min; u <= t.max; u += 0.6) { const p = t.at(u); track.push([p.x, p.z ?? 0]); }
  const seg = (x, z, [x0, z0, x1, z1]) => { const dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - x0 - dx * t, z - z0 - dz * t); };
  const taken = [], loop = map.tracks[0].loop, eye = (x, z) => { if (loop) { const l = Math.hypot(x, z), t = map.tracks[0], e = track.slice(0, Math.ceil((t.max - t.min) / 0.6)).reduce((p, o) => (Math.hypot(o[0] - x, o[1] - z) < Math.hypot(p[0] - x, p[1] - z) ? o : p)); return { x: e[0], z: e[1], l }; } const p = map.tracks[0].at(0); return { x: p.x, z: p.z ?? 0 }; };
  const sees = (x, z, r) => { const e = eye(x, z), l = Math.hypot(x - e.x, z - e.z); for (let t = 2; t < l - r - 0.6; t += 0.4) { const i = idx(e.z + (z - e.z) * t / l) * N + idx(e.x + (x - e.x) * t / l); if (high[i]) return false; } return true; };
  const clear = (x, z, r) => { for (let i = -r; i <= r; i += S) for (let j = -r; j <= r; j += S) if (Math.hypot(i, j) <= r && low[idx(z + j) * N + idx(x + i)] & 1) return false; return true; };
  const b0 = map.bounds, cells = []; for (let x = -36; x <= 36; x += 0.5) for (let z = -44; z <= (loop ? 36 : -2.5); z += 0.5) cells.push([x, z]);
  const water = (x, z) => (id === 'M009' ? Math.abs(x) > 12.4 && z > -24 : id === 'M014' ? Math.abs(x) > 13 : id === 'M007' ? Math.abs(x) > 7 || z < -28 : id === 'M011' ? Math.hypot(x, z) > 17 && Math.hypot(x, z) < 31 : id === 'M016' ? Math.abs(z + 23.5 - 2.2 * Math.sin(x * 0.17 + 0.5) - x * 0.09) < 3 : id === 'M018' ? ((x / 17) ** 2 + ((z + 25) / 11.5) ** 2 < 1.1) : false);
  const find = (r, want, space, slack) => { let best = null, top = -1e9; for (const [x, z] of cells) { const e = eye(x, z), dist = Math.hypot(x - e.x, z - e.z); if (dist < 5.5 + r || dist > 31 || water(x, z)) continue; const lane = Math.min(...lanes.map(l => seg(x, z, l))) - r; if (lane < (slack ? -9 : 0.9)) continue;
      if (map.slots.some(s => Math.hypot(s.x - x, s.z - z) < r + 2) || map.obstacles.some(o => Math.hypot(o.x - x, o.z - z) < r + o.r + 0.3) || track.some(p => Math.hypot(p[0] - x, p[1] - z) < r + 2.2) || taken.some(t => Math.hypot(t[0] - x, t[1] - z) < r + t[2] + space)) continue; if (!clear(x, z, r) || !sees(x, z, r)) continue;
      const o0 = loop ? { x: 0, z: 0 } : e, side = Math.abs(Math.atan2(x - o0.x, -(z - o0.z))), front = side < 0.42 ? -24 * (0.42 - side) : side > 0.9 ? -(side - 0.9) * 14 : 0, v = -Math.abs(dist - want) * 0.7 + front + (slack ? Math.min(0, lane) * 6 : 0); if (v > top) { top = v; best = [x, z]; } } return best; };
  const put = (name, r, want, count, space) => { const l = []; for (let i = 0; i < count; i++) { let p = null, k = r; for (const slack of [false, true]) { for (k = r; k >= r * 0.55 && !p; k -= 0.25) p = find(k, want + (i % 4) * 2.5, space, slack && name !== 'mode' && name !== 'arena'); if (p) break; } if (!p) break; k += 0.25; taken.push([...p, k]); l.push([...p, Math.round(floor(...p) * 100) / 100, Math.round(k * 100) / 100]); } return l; };
  const o = out[id] = {}; o.mode = put('mode', 1.7, 15, 1, 0.4); o.arena = put('arena', 1.6, 17, 1, 0.4); o.clue = put('clue', 1, 12, 1, 0.4); o.days = put('days', 0.75, 11, 6, 0.5); o.stakes = put('stakes', 0.4, 12, 10, loop ? 5 : 2.5); d.dispose();
  process.stderr.write(`${id} mode ${JSON.stringify(o.mode)} arène ${JSON.stringify(o.arena)} indice ${JSON.stringify(o.clue)} jours ${o.days.length} feux ${o.stakes.length}\n`);
}
console.log('// Écrit par tools/qa/places.mjs, à relancer si un décor change. [x, z, sol, rayon libre] pour chaque emplacement.\nexport const PLACES = {\n' + Object.entries(out).map(([k, v]) => `  ${k}: ${JSON.stringify(v).replace(/"/g, '')}`).join(',\n') + '\n};');
process.exit(0);
