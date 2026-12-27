// Ce qui se voit comme un mur arrête-t-il un tir, et l'inverse ? Sans navigateur : node tools/qa/murs.mjs [M001,M020] [--seuil 6]
// Depuis plusieurs places du rail, un rayon part de l'œil vers la tête d'un infecté debout sur chaque case du terrain. On compare le décor dessiné et les règles (Siege.trace).
import * as T from 'three';
import { Siege } from '../../src/sim/siege.js';
import { Kit } from '../../src/render/kit.js';
import { play } from '../balance/robot.mjs';
import { MAPS } from '../../src/sim/maps/index.js';

const nothing = () => {}, pen = new Proxy({ measureText: s => ({ width: String(s).length * 80 }), createRadialGradient: () => ({ addColorStop: nothing }), createLinearGradient: () => ({ addColorStop: nothing }) }, { get: (o, k) => o[k] ?? nothing, set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) };
const renderer = new Proxy({ shadowMap: {}, capabilities: { getMaxAnisotropy: () => 8 }, getRenderTarget: () => null, getClearAlpha: () => 0, getClearColor: c => c }, { get: (o, k) => o[k] ?? nothing, set: () => true });
// Chaque triangle garde la ligne de décor dont il vient.
const add = Kit.prototype.add, build = Kit.prototype.build, line = () => { const l = new Error().stack.split('\n').filter(q => /render\/(maps|world)/.test(q)).map(q => q.match(/(\w+\.js:\d+:\d+)/)?.[1]); return (l.find(q => /^M0/.test(q)) ?? '') + (/^M0/.test(l[0] ?? '') ? '' : ` (${l[0]})`); };
Kit.prototype.add = function (g, m, ...r) { const o = add.call(this, g, m, ...r), last = this.sets?.get(m)?.at(-1); if (last) last.src ??= line(); return o; };
Kit.prototype.build = function (group = new T.Group(), ...r) { const n = group.children.length, out = build.call(this, group, ...r); let i = n; for (const list of this.sets.values()) { let at = 0; const mesh = group.children[i++]; if (mesh) mesh.geometry.src = list.map(g => [at += g.attributes.position.count / 3, g.src]); } return out; };
const v = new T.Vector3(), solid = m => m && m.visible !== false && !m.transparent && !m.alphaTest && !m.isShaderMaterial && m.isMeshStandardMaterial;

// Triangles rangés par cases d'un mètre au sol ; un rayon ne lit que les cases qu'il traverse.
export function scan(id) {
  const s = new Siege({ map: id, seed: 5 }); s.startDay?.(); s.foes = []; s.queue = []; return import(`../../src/render/maps/${id}.js`).then(({ default: Decor }) => {
    const scene = new T.Scene(), decor = new Decor({ scene, renderer, quality: 1 }); decor.update(0, false, 1 / 60, s); scene.updateMatrixWorld(true);
    const cells = new Map(), P = [], from = [], put = i => { const x = [P[i], P[i + 3], P[i + 6]], z = [P[i + 2], P[i + 5], P[i + 8]], a = Math.floor(Math.min(...x)), b = Math.floor(Math.max(...x)), c = Math.floor(Math.min(...z)), d = Math.floor(Math.max(...z)); if (b - a > 90 || d - c > 90) return; for (let q = a; q <= b; q++) for (let w = c; w <= d; w++) { const k = q * 4096 + w; let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(i); } };
    const m4 = new T.Matrix4(), feed = (g, mw) => { const p = g.attributes.position, ix = g.index, N = ix?.count ?? p.count; let k = 0; for (let i = 0; i + 2 < N; i += 3) { const at = P.length; for (let j = 0; j < 3; j++) { v.fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(mw); P.push(v.x, v.y, v.z); } const y = Math.max(P[at + 1], P[at + 4], P[at + 7]), low = Math.min(P[at + 1], P[at + 4], P[at + 7]); if (y < 0.5 || low > 7) P.length = at; else { while (g.src && k < g.src.length - 1 && i / 3 >= g.src[k][0]) k++; from[at] = g.src?.[k][1] ?? '?'; put(at); } } };
    scene.traverseVisible(o => { if (!o.isMesh || o === decor.ground?.mesh || !solid(Array.isArray(o.material) ? o.material[0] : o.material) || !o.geometry.attributes.position || o.geometry.isInstancedBufferGeometry) return; if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); feed(o.geometry, m4.clone().premultiply(o.matrixWorld)); } else feed(o.geometry, o.matrixWorld); });
    // Premier triangle touché avant t : [distance].
    const cast = (o, d, max) => { let best = max, who = null; const seen = new Set(), step = 0.4; for (let t = 0; t < best + step; t += step) { const X = Math.floor(o.x + d.x * t), Z = Math.floor(o.z + d.z * t), k = X * 4096 + Z; if (seen.has(k)) continue; seen.add(k); for (const i of cells.get(k) ?? []) { const ax = P[i], ay = P[i + 1], az = P[i + 2], e1x = P[i + 3] - ax, e1y = P[i + 4] - ay, e1z = P[i + 5] - az, e2x = P[i + 6] - ax, e2y = P[i + 7] - ay, e2z = P[i + 8] - az, px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-9) continue; const tx = o.x - ax, ty = o.y - ay, tz = o.z - az, u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, w = (d.x * qx + d.y * qy + d.z * qz) / det; if (w < 0 || u + w > 1) continue; const h = (e2x * qx + e2y * qy + e2z * qz) / det; if (h > 3.2 && h < best) { best = h; who = from[i]; } } } cast.who = who; return best < max ? best : null; };
    return { s, cast, decor, scene, dispose: () => decor.dispose() };
  });
}
// Où passent les infectés : quatre graines jouées par le robot, une position toutes les demi-secondes, rangée par cases de 0,8 m. inside : part du temps passée dans un mur des règles.
export function paths(id, { days = 5, seeds = 4 } = {}) {
  const at = new Map(); let n = 0, inside = 0;
  for (let seed = 1; seed <= seeds; seed++) play({ seed, map: id, crisis: 'I' }, { days, check: s => { if (s.phase !== 'combat') return; for (const f of s.foes) { if (f.boss || (f.y ?? 0) < -0.3 || f.y > 0.5) continue; n++; if (s.inWall?.(f)) inside++; const k = Math.round(f.x / 0.8) + ',' + Math.round(f.z / 0.8); at.set(k, (at.get(k) ?? 0) + 1); } } });
  return { cells: [...at.keys()].map(k => k.split(',').map(v => v * 0.8)), inside: inside / Math.max(1, n) };
}
// Compare décor et règles. Renvoie les endroits en désaccord : { kind: 'traverse' | 'invisible', x, z, n }, regroupés à 2 m près ; n = nombre de rayons.
export async function audit(id, { height = 1.6 } = {}) {
  const { s, cast, dispose } = await scan(id), map = s.map, eyes = [], out = [], blocked = { both: 0, all: 0 };
  map.tracks.slice(0, 1).forEach(t => { const n = t.loop ? 12 : 5; for (let i = 0; i < n; i++) { const p = t.at(t.min + (t.max - t.min) * (t.loop ? i / n : (i + 0.5) / n)); eyes.push({ x: p.x + Math.sin(p.yaw ?? 0) * 3.8, y: (p.y ?? 0) + 2.4, z: (p.z ?? 0) + Math.cos(p.yaw ?? 0) * 3.8, p }); } });
  const { cells, inside } = paths(id); for (const o of eyes) for (const [x, z] of cells) {
    const dx = x - o.x, dy = height - o.y, dz = z - o.z, l = Math.hypot(dx, dy, dz); if (l < 7 || (dx * (o.p.x - o.x) + dz * ((o.p.z ?? 0) - o.z)) / l / 3.8 < 0.55) continue; if ((map.obstacles ?? []).some(w => Math.hypot(w.x - x, w.z - z) < w.r + 0.4)) continue;
    const d = { x: dx / l, y: dy / l, z: dz / l }, seen = cast(o, d, l), rule = s.trace(o, d), stop = rule && rule.t < l ? rule.t : null; if (!seen && stop && !rule.foe.wall) continue; // une cible d'appareil est plus large que son dessin, exprès
     blocked.all++; if (seen && stop) { blocked.both++; continue; } if (!seen && !stop) continue; const t = seen ?? stop, kind = seen ? 'traverse' : 'invisible', X = o.x + d.x * t, Y = o.y + d.y * t, Z = o.z + d.z * t; let c = out.find(q => q.kind === kind && Math.hypot(q.x - X, q.z - Z) < 2); if (!c) out.push(c = { kind, src: {}, x: X, z: Z, n: 0, X: [9e9, -9e9], Y: [9e9, -9e9], Z: [9e9, -9e9] }); c.n++; if (seen) c.src[cast.who] = (c.src[cast.who] ?? 0) + 1; for (const [k, q] of [['X', X], ['Y', Y], ['Z', Z]]) { c[k][0] = Math.min(c[k][0], q); c[k][1] = Math.max(c[k][1], q); }
  }
  dispose(); return { id, inside, rays: blocked.all, both: blocked.both, list: out.sort((p, q) => q.n - p.n) };
}
if (process.argv[1]?.endsWith('murs.mjs')) {
  const a = process.argv.slice(2), i = a.indexOf('--seuil'), min = i < 0 ? 6 : +a[i + 1], f = l => l.map(q => q.toFixed(1)).join('…');
  for (const id of (a.find(q => /^M\d/.test(q)) ?? Object.keys(MAPS).join()).split(',')) { const r = await audit(id), l = r.list.filter(q => q.n >= min); console.log(`\n=== ${id} : ${r.rays} rayons, ${r.both} arrêtés des deux côtés, ${r.list.reduce((n, q) => n + q.n, 0)} en désaccord, ${(r.inside * 100).toFixed(1)} % du temps dans un mur`); for (const q of l.slice(0, 26)) console.log(`  ${q.kind === 'traverse' ? 'dessiné, traversé ' : 'arrêté, invisible '} ×${String(q.n).padEnd(4)} x ${f(q.X)}  y ${f(q.Y)}  z ${f(q.Z)}   ${Object.entries(q.src).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]).join(', ')}`); }
  process.exit(0);
}
