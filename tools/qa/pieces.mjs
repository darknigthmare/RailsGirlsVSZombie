// Contrôle de la géométrie des décors, sans navigateur : node tools/qa/pieces.mjs [M001,M002] [--tout]
// Chaque pièce passée à un Kit garde sa ligne d'origine. On cherche : faces retournées, arcs dont les pièces tournent à l'envers, objets qui flottent, objets sous le sol,
// objets sur un emplacement de générateur ou dans le passage de la plateforme, gros volumes du champ de tir absents des obstacles des règles.
import * as T from 'three';
import { Kit } from '../../src/render/kit.js';
import { Siege } from '../../src/sim/siege.js';
import { MAPS } from '../../src/sim/maps/index.js';

const nothing = () => {}, pen = new Proxy({ measureText: s => ({ width: String(s).length * 80 }), createRadialGradient: () => ({ addColorStop: nothing }), createLinearGradient: () => ({ addColorStop: nothing }) }, { get: (o, k) => o[k] ?? nothing, set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) };
const renderer = new Proxy({ shadowMap: {}, capabilities: { getMaxAnisotropy: () => 8 }, getRenderTarget: () => null, getClearAlpha: () => 0, getClearColor: c => c }, { get: (o, k) => o[k] ?? nothing, set: () => true });
const args = process.argv.slice(2), all = args.includes('--tout'), ids = (args.find(a => /^M/.test(a)) ?? Object.keys(MAPS).join()).split(','), MAX = all ? 999 : 14;

const where = () => { const l = new Error().stack.split('\n').slice(3).filter(s => /render\/maps/.test(s)).map(s => s.match(/(\w+\.js):(\d+):(\d+)/)?.slice(1).join(':')); return l.find(s => /^M0/.test(s)) + (/^M0/.test(l[0] ?? '') ? '' : ` (${l[0]})`); };
const pieces = new Map(), add = Kit.prototype.add, build = Kit.prototype.build;
Kit.prototype.add = function (geometry, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, ...r) { const o = add.call(this, geometry, material, x, y, z, rx, ry, rz, ...r); const g = this.sets?.get(material)?.at(-1); if (g) pieces.set(g, { g, m: material, at: where(), pose: [x, y, z, rx, ry, rz], size: Object.values(geometry.parameters ?? {}).filter(v => typeof v === 'number') }); return o; };
Kit.prototype.build = function (group = new T.Group(), ...r) { for (const list of this.sets.values()) for (const g of list) { const p = pieces.get(g); if (p) p.group = group; } return build.call(this, group, ...r); };

const num = v => Math.round(v * 100) / 100, box3 = b => `x ${num(b.min.x)}…${num(b.max.x)} y ${num(b.min.y)}…${num(b.max.y)} z ${num(b.min.z)}…${num(b.max.z)}`;
for (const id of ids) {
  pieces.clear(); const { default: Decor } = await import(`../../src/render/maps/${id}.js`), scene = new T.Scene(), inst = new Map(); let height = null;
  if (Decor.prototype.terrain && !Decor.prototype.terrain.seen) { let P = Decor.prototype; while (P && !Object.hasOwn(P, 'terrain')) P = Object.getPrototypeOf(P); const old = P.terrain; P.terrain = function (h, ...r) { this.heightAt = h; return old.call(this, h, ...r); }; P.terrain.seen = true; }
  const setAt = T.InstancedMesh.prototype.setMatrixAt; T.InstancedMesh.prototype.setMatrixAt = function (i, m) { if (!inst.has(this)) inst.set(this, where()); return setAt.call(this, i, m); };
  const decor = new Decor({ scene, renderer, quality: 1 }); T.InstancedMesh.prototype.setMatrixAt = setAt; height = decor.heightAt; decor.update(0, false, 1 / 60, null); scene.updateMatrixWorld(true);
  const map = MAPS[id], floor = (x, z) => height?.(x, z) ?? decor.ground?.mesh.position.y ?? 0, nodes = [], out = new Map(), note = (k, t) => { if (!out.has(k)) out.set(k, new Map()); const o = out.get(k); o.set(t.at, [...(o.get(t.at) ?? []), t.what]); };
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3(), q = new T.Vector3();
  const flipped = (g, m) => { const p = g.attributes.position, v = g.attributes.normal, ix = g.index; if (!v || m.side === T.DoubleSide) return 0; let bad = 0, sum = 0; const N = ix?.count ?? p.count; for (let i = 0; i < N; i += 3) { const [i0, i1, i2] = [0, 1, 2].map(j => ix ? ix.getX(i + j) : i + j); a.fromBufferAttribute(p, i0); b.fromBufferAttribute(p, i1).sub(a); c.fromBufferAttribute(p, i2).sub(a); n.crossVectors(b, c); const w = n.length(); q.fromBufferAttribute(v, i0); sum += w; if (n.dot(q) < 0) bad += w; } return sum ? bad / sum : 0; };
  for (const p of pieces.values()) { if (!p.group) continue; p.g.computeBoundingBox(); const bb = p.g.boundingBox.clone(), before = !p.group.isScene && p.group.matrixWorld; let o = p.group; while (o && o !== scene) o = o.parent; const root = !!o; if (!root) continue; bb.applyMatrix4(before); nodes.push({ bb, p, at: p.at }); if (flipped(p.g, p.m) > 0.4) note('faces retournées', { at: p.at, what: box3(bb) }); }
  const mat = new T.Matrix4(); for (const [m, at] of inst) { let o = m; while (o && o !== scene) o = o.parent; if (!o || !m.geometry.attributes.position || m.material.isShaderMaterial) continue; m.geometry.computeBoundingBox(); if (flipped(m.geometry, m.material) > 0.4) note('faces retournées', { at, what: 'série' }); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, mat); nodes.push({ bb: m.geometry.boundingBox.clone().applyMatrix4(mat).applyMatrix4(m.matrixWorld), at, series: m }); } }
  // Autres maillages (panneaux, enseignes, statues posées à la main) : ils portent et sont portés.
  scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.geometry.isInstancedBufferGeometry && o !== decor.ground?.mesh && ![...pieces.values()].some(p => p.group === o.parent) && o.geometry.attributes.position && o.frustumCulled !== false) { o.geometry.computeBoundingBox(); nodes.push({ bb: o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld), at: `maillage ${o.geometry.type} ${o.name}`, free: true }); } });

  // Qui touche qui : boîtes gonflées de 5 cm, rangées par cases de 6 m.
  const up = nodes.map((_, i) => i), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, cells = new Map(), E = 0.05; nodes.push(null); const G0 = nodes.length - 1; up.push(G0);
  nodes.forEach((o, i) => { if (!o) return; const { bb } = o, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2; let low = Math.max(floor(cx, cz), floor(bb.min.x, bb.min.z), floor(bb.max.x, bb.max.z)); if (bb.min.y < low + 0.12 || bb.max.z < -75 || Math.abs(cx) > 80) up[find(i)] = find(G0); o.low = low; for (let x = Math.floor(bb.min.x / 6); x <= Math.floor(bb.max.x / 6); x++) for (let z = Math.floor(bb.min.z / 6); z <= Math.floor(bb.max.z / 6); z++) { const k = x + ',' + z; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(i); } });
  for (const list of cells.values()) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const A = nodes[list[i]].bb, B = nodes[list[j]].bb, e = nodes[list[i]].free || nodes[list[j]].free ? 0.6 : E; if (A.min.x - e < B.max.x && A.max.x + e > B.min.x && A.min.y - e < B.max.y && A.max.y + e > B.min.y && A.min.z - e < B.max.z && A.max.z + e > B.min.z) up[find(list[i])] = find(list[j]); }
  nodes.pop(); nodes.forEach((o, i) => { if (find(i) !== find(G0) && !o.free) note('flotte', { at: o.at, what: `${num(o.bb.min.y - o.low)} m : ${box3(o.bb)}` }); if (o.bb.max.y < o.low - 0.02 && !o.series) note('sous le sol', { at: o.at, what: box3(o.bb) }); });

  // Arcs et cercles : la pièce tourne-t-elle dans le sens de sa place ?
  const by = new Map(); for (const p of pieces.values()) if (p.group) { const k = p.at + '|' + p.size.map(num).slice(0, 3); if (!by.has(k)) by.set(k, []); by.get(k).push(p); }
  for (const list of by.values()) { if (list.length < 5) continue;
    for (const [u, v, r, name, sign] of [[0, 1, 5, 'vertical x', 1], [2, 1, 3, 'vertical z', -1], [0, 2, 4, 'horizontal', -1]]) {
      const P = list.map(p => [p.pose[u], p.pose[v], p.pose[r] * sign]), spread = new Set(P.map(p => num(p[2]))).size; if (spread < 4) continue; let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, sz = 0, szx = 0, szy = 0; const N = P.length; for (const [x, y] of P) { const z = x * x + y * y; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; sz += z; szx += z * x; szy += z * y; }
      const M = new T.Matrix3().set(sxx, sxy, sx, sxy, syy, sy, sx, sy, N); if (Math.abs(M.determinant()) < 1e-3) continue; const s = new T.Vector3(szx, szy, sz).applyMatrix3(M.invert()), X = s.x / 2, Y = s.y / 2, rad = Math.sqrt(s.z + X * X + Y * Y); if (!(rad > 0.3 && rad < 90) || P.some(([x, y]) => Math.abs(Math.hypot(x - X, y - Y) - rad) > rad * 0.04 + 0.05)) continue;
      const turn = d => { let cs = 0, sn = 0; for (const [x, y, t] of P) { const w = (t - d * Math.atan2(y - Y, x - X)) * 4; cs += Math.cos(w); sn += Math.sin(w); } return Math.hypot(cs, sn) / N; }, right = turn(1), wrong = turn(-1); if (wrong > 0.95 && right < 0.7) note('arc à l’envers', { at: list[0].at, what: `${name}, ${N} pièces, rayon ${num(rad)}` });
    } }

  // Places de générateur, passage de la plateforme, gros volumes devant.
  const g = new Siege({ map: id, seed: 5 }), track = []; for (const t of map.tracks) for (let u = t.min; u <= t.max; u += 0.5) track.push(t.at(u)); const lim = map.bounds;
  for (const o of nodes) { const { bb } = o, w = bb.max.x - bb.min.x, d = bb.max.z - bb.min.z; if (/rail\.js/.test(o.at) || o.free || w > 30 || d > 30) continue; const slim = Math.min(w, d);
    for (const s of map.slots) { const y = s.y ?? 0; if (bb.max.y > y + 0.35 && bb.min.y < y + 2.2 && bb.min.x < s.x + 0.8 && bb.max.x > s.x - 0.8 && bb.min.z < s.z + 0.8 && bb.max.z > s.z - 0.8 && slim < 6) { note('sur un générateur', { at: o.at, what: `${num(s.x)},${num(s.z)} : ${box3(bb)}` }); break; } }
    for (const p of track) { const y = p.y ?? 0; if (bb.max.y > y + 0.45 && bb.min.y < y + 2.8 && bb.min.x < p.x + 1.05 && bb.max.x > p.x - 1.05 && bb.min.z < p.z + 1.05 && bb.max.z > p.z - 1.05 && slim < 6) { note('dans le passage', { at: o.at, what: box3(bb) }); break; } }
    const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2, ahead = cz < lim.near && cz > lim.far + 6 && Math.abs(cx) < lim.x - 2; if (ahead && bb.max.y > 1.3 && bb.min.y < 1 && Math.max(w, d) > 1.2 && !map.obstacles.some(s => Math.hypot(s.x - cx, s.z - cz) < s.r + 1.6) && !(g.props ?? []).some(s => Math.hypot(s.x - cx, s.z - cz) < 3)) note('volume dans le champ de tir', { at: o.at, what: box3(bb) });
  }
  console.log(`\n=== ${id} : ${nodes.length} pièces`); for (const [k, m] of out) { console.log(` ${k} (${[...m.values()].reduce((s, l) => s + l.length, 0)})`); for (const [at, l] of [...m].slice(0, MAX)) console.log(`   ${at} ×${l.length}  ${l[0]}`); if (m.size > MAX) console.log(`   … ${m.size - MAX} autres lignes`); }
  decor.dispose();
}
process.exit(0);
