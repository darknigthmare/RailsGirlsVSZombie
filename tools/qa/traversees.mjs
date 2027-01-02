// Mesure des pièces qui se traversent. Chaque pièce est cousue avec les vrais patrons, posée sur le vrai squelette, debout puis assise au poste, et comparée à ses voisines.
// Usage : node tools/qa/traversees.mjs origine          les 300 tenues, quatre niveaux
//         node tools/qa/traversees.mjs jupes 1       les étoffes posées sur chaque jupe, une pose sur sept (jupes 3 : toutes)
//         node tools/qa/traversees.mjs paires [n]       chaque paire que l'atelier autorise entre deux tenues, sur n compositions (3) à chaque niveau où elle existe
// Une ligne JSON par mesure. Dernier argument facultatif : part, « 0/2 » et « 1/2 » pour deux machines.
import { Tailor } from '../../src/render/pilots/tailor.js';
import { PIECES, arch } from '../../src/render/pilots/pieces.js';
import { piecesOf, flagsOf } from '../../src/render/pilots/outfit.js';
import { fitOf } from '../../src/render/pilots/bench.js';
import { HEROES } from '../../src/render/pilots/heroes.js';
import { Rig } from '../../src/render/pilots/rig.js';
import { POSES } from '../../src/render/pilots/poses.js';
import { STYLE, stance } from '../../src/render/pilots/acts.js';
import { GRIP } from '../../src/render/machines/bits.js';
import { Pilot, lapOf } from '../../src/render/pilot.js';
import * as T from 'three';

export const heroes = Object.keys(HEROES); const HEM = Math.fround(0.0004), smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Le devant déjà cousu sert à poser cravates et boutons : le même objet que l'atelier, pris dans une couture vide.
let Front; const front = () => { if (!Front) { const t = new Tailor(); t.build({ apply() {} }, { skin: false }); Front = t.front.constructor; } return new Front(); };
// Pièces cousues, chacune avec ses morceaux : { kind, chunks: [{ pos, nor, si, sw, mat, idx, n, edge }] }.
export function sew(id, level, hero) {
  const t = new Tailor(), c = { level, hero, id }, list = piecesOf(id, level, hero), tag = new Map(); Object.assign(t.flags, flagsOf(list, level));
  const own = list.map(a => { const s = t.shells.length, f = t.free.length; PIECES[a.name](t, a, c); for (const o of [...t.shells.slice(s), ...t.free.slice(f)]) tag.set(o, a); return { kind: a.name, line: a, chunks: [], free: t.free.length > f }; }), at = new Map(own.map(p => [p.line, p]));
  const fit = fitOf(hero), sorted = t.shells.slice().sort((a, b) => a.layer - b.layer); t.front = front(); for (const s of sorted) { const k = t.carve(s, sorted); k.layer = s.layer; if (s.cover && s.p.part !== 1) t.front.wait.push({ pos: k.pos.slice(0, k.n * 3), idx: k.idx }); at.get(tag.get(s)).chunks.push(k); } for (const f of t.free) at.get(tag.get(f)).chunks.push(t.loose(f));
  for (const p of own) for (const k of p.chunks) fit.apply(k.pos, k.nor, k.wi ?? k.si, k.ww ?? k.sw, k.n); return { own, fit, heel: t.heel ?? { h: 0, th: 0 }, skirt: t.flags.skirt };
}
// Même calcul que la machine d'affichage : repli des capes et des ailes au poste, puis le squelette.
export function posed(o, hero, seated, pose = 'Repos') {
  const { fit } = o, S = fit.S, rig = new Rig(fit), J = fit.joints.footL, f = arch(o.heel.h), up = J[1] * Math.cos(f) + (0.085 * S - J[2]) * Math.sin(f) + o.heel.th, heel = { lift: Math.max(0, up - J[1]), ankle: Math.max(up, J[1]), pitch: f * 180 / Math.PI };
  if (seated) { const g = h => ({ ...h, at: [(GRIP[0] + 0.034) / S, (0.88 + GRIP[1]) / S, (0.782 - GRIP[2]) / S] }), P = POSES.Tourelle, me = Object.assign(Object.create(Pilot.prototype), { rig, heel, keys: {}, skirt: o.skirt }), base = stance({ ...P, R: g(P.R), L: g(P.L) }, STYLE[hero]); me.brace(base); rig.aim(me.lower(base), heel); } else { const P = POSES[pose], me = Object.assign(Object.create(Pilot.prototype), { skirt: o.skirt }); rig.aim({ ...P, R: me.around(P.R), L: me.around(P.L) }, heel); } // comme en jeu : les mains contournent la jupe
  rig.step(1); rig.root.updateMatrixWorld(true); const up1 = ['legR', 'legL'].map(n => lapOf(new T.Vector3(0, -1, 0).applyQuaternion(rig.b[n].quaternion).applyQuaternion(rig.b.hips.quaternion))), M = rig.list.map(b => { const r = rig.rest[b.name], e = b.matrixWorld.clone().elements; return [e, r]; });
  return o.own.map(p => ({ kind: p.kind, chunks: p.chunks.map(k => {
    const pos = new Float32Array(k.n * 3), nor = new Float32Array(k.n * 3); for (let v = 0; v < k.n; v++) {
      let x = k.pos[v * 3], y = k.pos[v * 3 + 1], z = k.pos[v * 3 + 2]; const nx = k.nor[v * 3], ny = k.nor[v * 3 + 1], nz = k.nor[v * 3 + 2];
      const lap = k.edge[v * 4 + 3]; if (lap < 0) { const u = smooth(-0.075, 0.075, x / S), f = 1 + lap * (up1[0] * (1 - u) + up1[1] * u); x *= f; z = (z + 0.008 * S) * f - 0.008 * S; const X = x / S, Y = y / S; z -= 0.13 * S * Math.exp(-X * X / 0.0036) * smooth(0, 0.05, z / S) * smooth(0.93, 0.75, Y) * smooth(0.3, 0.5, Y) * Math.min(...up1); }
      if (seated) { const w = k.mat[v * 4 + 3] + 0.01, fr = w - Math.floor(w), fc = Math.floor(fr * 4), s = S; if (fr > 0.09 && fr < 0.2) { const d = Math.max(0, 0.99 * s - y) / s, q = 1 - (0.08 * smooth(0, 0.1, d) + 0.24 * d); x *= q; z *= q; y += d * s * 0.2; } else if (fc > 2.5) { const d = Math.max(0, 1.3 * s - y); y += d * 0.58; x *= 1 - 0.26 * smooth(0, 0.35, d); } else if (fc > 1.5) { x *= 0.48; y = (y - 1.4 * s) * 0.48 + 1.4 * s - 0.17 * s; z = (z + 0.16 * s) * 0.48 - 0.16 * s; } }
      for (let c = 0; c < 4; c++) { const w = k.sw[v * 4 + c]; if (!w) continue; const [e, r] = M[k.si[v * 4 + c]], a = x - r.x, b = y - r.y, d = z - r.z; for (let i = 0; i < 3; i++) { pos[v * 3 + i] += w * (e[i] * a + e[i + 4] * b + e[i + 8] * d + e[i + 12]); nor[v * 3 + i] += w * (e[i] * nx + e[i + 4] * ny + e[i + 8] * nz); } }
    } return { pos, nor, rest: k.rest, idx: k.idx, edge: k.edge, layer: k.layer, n: k.n };
  }) }));
}
// Sommets dessinés d'une pièce, hors murs d'ourlet : position, normale, aire.
function points(p) {
  const P = [], N = [], A = [], R = [], E = [], L = []; for (const k of p.chunks) { const area = new Float32Array(k.n); for (let i = 0; i < k.idx.length; i += 3) { const [a, b, c] = [k.idx[i] * 3, k.idx[i + 1] * 3, k.idx[i + 2] * 3], X = k.pos, u = [X[b] - X[a], X[b + 1] - X[a + 1], X[b + 2] - X[a + 2]], w = [X[c] - X[a], X[c + 1] - X[a + 1], X[c + 2] - X[a + 2]], s = Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 6; area[a / 3] += s; area[b / 3] += s; area[c / 3] += s; }
    for (let v = 0; v < k.n; v++) { if (!area[v] || k.edge[v * 4] === HEM && k.edge[v * 4 + 1] === k.edge[v * 4 + 1] && k.edge[v * 4] > 0) continue; const l = Math.hypot(k.nor[v * 3], k.nor[v * 3 + 1], k.nor[v * 3 + 2]) || 1; P.push(k.pos[v * 3], k.pos[v * 3 + 1], k.pos[v * 3 + 2]); N.push(k.nor[v * 3] / l, k.nor[v * 3 + 1] / l, k.nor[v * 3 + 2] / l); A.push(area[v]); R.push(k.rest[v * 3 + 1]); E.push(k.layer === undefined ? 9 : k.edge[v * 4]); L.push(k.layer ?? -1); } }
  return { P, N, A, R, E, L, n: A.length };
}
const CELL = 0.018, key = (x, y, z) => ((Math.floor(x / CELL) + 256) * 512 + Math.floor(y / CELL) + 256) * 512 + Math.floor(z / CELL) + 256;
const gridOf = q => { if (q.grid) return q.grid; const g = new Map(); for (let v = 0; v < q.n; v++) { const k = key(q.P[v * 3], q.P[v * 3 + 1], q.P[v * 3 + 2]); let l = g.get(k); if (!l) g.set(k, l = []); l.push(v); } return q.grid = g; };
// Aire (cm²) de a dessinée de part et d'autre de b, à moins de 18 mm. En pleine étoffe, deux pièces bien posées gardent partout le même ordre ; près d'un ourlet, l'une passe normalement sous l'autre.
// Troisième valeur : étoffe du dessous qui ressort au-dessus de l'ourlet de celle du dessus, en dents de scie.
function sides(a, b) {
  const g = gridOf(b); let over = 0, under = 0, out = 0; for (let v = 0; v < a.n; v += 3) { const x = a.P[v * 3], y = a.P[v * 3 + 1], z = a.P[v * 3 + 2]; let best = CELL * CELL, w = -1; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const l = g.get(key(x + i * CELL, y + j * CELL, z + k * CELL)); if (l) for (const u of l) { const d = (b.P[u * 3] - x) ** 2 + (b.P[u * 3 + 1] - y) ** 2 + (b.P[u * 3 + 2] - z) ** 2; if (d < best) { best = d; w = u; } } }
    if (w < 0) continue; const d = (x - b.P[w * 3]) * b.N[w * 3] + (y - b.P[w * 3 + 1]) * b.N[w * 3 + 1] + (z - b.P[w * 3 + 2]) * b.N[w * 3 + 2], lat = Math.sqrt(Math.max(0, best - d * d)); if (lat > 0.006 || a.N[v * 3] * b.N[w * 3] + a.N[v * 3 + 1] * b.N[w * 3 + 1] + a.N[v * 3 + 2] * b.N[w * 3 + 2] < 0.3) continue; if (d > 0.002 && a.L[v] >= 0 && b.L[w] > a.L[v] + 0.0002 && b.E[w] > 0.002) out += a.A[v]; if (Math.min(a.E[v], b.E[w]) < 0.012) continue; if (d > 0.002) over += a.A[v]; else if (d < -0.002) under += a.A[v]; }
  return [over * 3e4, under * 3e4, out * 3e4];
}
// Pour chaque couple de pièces voisines : [genre, genre, cm² traversés en pleine étoffe, cm² qui ressortent à l'ourlet, debout ou assise, cm² en regard].
export function measure(id, level, hero, only) {
  const o = sew(id, level, hero), out = []; for (const seated of [false, true]) { const l = posed(o, hero, seated).map((p, i) => ({ kind: p.kind, q: points(p), stuck: !o.own[i].free })); for (let i = 0; i < l.length; i++) for (let j = 0; j < i; j++) { const [a, b] = l[i].kind < l[j].kind ? [l[i], l[j]] : [l[j], l[i]]; if (a.kind === b.kind || only && !only(a.kind, b.kind) || seated && a.stuck && b.stuck) continue; /* deux étoffes taillées dans le corps le suivent ensemble : leur ordre ne change pas avec la pose */ const [o1, u1, x1] = sides(a.q, b.q), [o2, u2, x2] = sides(b.q, a.q), A = o1 + u2, B = u1 + o2; if (A + B + x1 + x2 > 0.5) out.push([a.kind, b.kind, +Math.min(A, B).toFixed(1), +(x1 + x2).toFixed(1), seated ? 'assise' : 'debout', +(A + B).toFixed(1)]); } } return out;
}

// Jupes : ce qui se porte par-dessus reste par-dessus, dans toutes les poses. Un point est passé dessous quand la première étoffe rencontrée vers le dehors, à moins de 4 cm, est l'endroit de la jupe. Rend, par pièce, les cm² passés dessous et la pire pose.
export const OVER = ['tablier', 'traine', 'pans', 'manteau', 'peignoir', 'cape', 'basques'], FOLDS = Object.keys(POSES).filter(n => n !== 'Tourelle');
const WIDE = 0.04, wide = v => Math.floor(v / WIDE) + 256, cube = (i, j, k) => (i * 512 + j) * 512 + k;
function mesh(chunks) { // triangles rangés par cubes de 4 cm
  const box = new Map(), T3 = []; for (const { pos: P, idx: X, nor: N } of chunks) for (let i = 0; i < X.length; i += 3) {
    const [a, b, c] = [X[i] * 3, X[i + 1] * 3, X[i + 2] * 3], A = [P[a], P[a + 1], P[a + 2]], u = [P[b] - A[0], P[b + 1] - A[1], P[b + 2] - A[2]], w = [P[c] - A[0], P[c + 1] - A[1], P[c + 2] - A[2]], n = [N[a] + N[b] + N[c], N[a + 1] + N[b + 1] + N[c + 1], N[a + 2] + N[b + 2] + N[c + 2]], t = T3.push({ A, u, w, n }) - 1, lo = [0, 1, 2].map(k => wide(A[k] + Math.min(0, u[k], w[k]))), hi = [0, 1, 2].map(k => wide(A[k] + Math.max(0, u[k], w[k])));
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const k = cube(x, y, z), l = box.get(k); if (l) l.push(t); else box.set(k, [t]); }
  } return { box, T3 };
}
function first(m, o, d, far) { // première face touchée : + endroit, - envers, 0 rien
  let best = far, side = 0; const e = [0, 1, 2].map(k => o[k] + d[k] * far), lo = [0, 1, 2].map(k => wide(Math.min(o[k], e[k]))), hi = [0, 1, 2].map(k => wide(Math.max(o[k], e[k])));
  for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) for (const t of m.box.get(cube(x, y, z)) ?? []) {
    const { A, u, w, n } = m.T3[t], px = d[1] * w[2] - d[2] * w[1], py = d[2] * w[0] - d[0] * w[2], pz = d[0] * w[1] - d[1] * w[0], D = u[0] * px + u[1] * py + u[2] * pz; if (Math.abs(D) < 1e-12) continue; const s = [o[0] - A[0], o[1] - A[1], o[2] - A[2]], a = (s[0] * px + s[1] * py + s[2] * pz) / D; if (a < 0 || a > 1) continue;
    const q = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]], b = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / D; if (b < 0 || a + b > 1) continue; const h = (w[0] * q[0] + w[1] * q[1] + w[2] * q[2]) / D; if (h > 0.0008 && h < best) { best = h; side = Math.sign(n[0] * d[0] + n[1] * d[1] + n[2] * d[2]); }
  } return side;
}
// Endroit de l'étoffe vers le dehors, avant la pose.
const outward = l => { for (const p of l) for (const k of p.chunks) for (let i = 0; i < k.n * 3; i += 3) if (k.nor[i] * k.pos[i] + k.nor[i + 2] * (k.pos[i + 2] + 0.008) < 0) for (let j = 0; j < 3; j++) k.nor[i + j] *= -1; return l; };
export const skirts = (id, level, hero, poses) => layers(id, level, hero, poses, ['jupe'], OVER, 1.0);
export function layers(id, level, hero, poses = FOLDS, base = ['jupe'], tops = OVER, top = 9) {
  const o = sew(id, level, hero), J = o.own.filter(p => base.includes(p.kind)), L = o.own.filter(p => tops.includes(p.kind)), worst = new Map(); if (!J.length || !L.length) return [];
  const part = { fit: o.fit, heel: o.heel, skirt: o.skirt, own: outward([...J, ...L]) }; for (const n of poses) {
    const l = posed(part, hero, false, n), under = mesh(l.filter(p => base.includes(p.kind)).flatMap(p => p.chunks)); for (const a of l) { if (base.includes(a.kind)) continue; const q = points(a); let cm = 0; for (let v = 0; v < q.n; v++) if (q.R[v] < top) { const i = v * 3; if (first(under, [q.P[i], q.P[i + 1], q.P[i + 2]], [q.N[i], q.N[i + 1], q.N[i + 2]], WIDE) > 0) cm += q.A[v] * 1e4; } const w = worst.get(a.kind); if (!w || cm > w.cm) worst.set(a.kind, { kind: a.kind, cm: +cm.toFixed(1), seen: Math.round(q.A.reduce((x, y) => x + y, 0) * 1e4), pose: n }); }
  } return [...worst.values()];
}

if (process.argv[1]?.endsWith('traversees.mjs')) {
  const { SOURCES, SLOTS, kinds, goes, open, swap, gather, idOf, piecesAt, near } = await import('../../src/render/pilots/compose.js'), [mode, n = '3', part = '0/1'] = process.argv.slice(2), [me, of] = part.split('/').map(Number), ids = Object.keys(SOURCES), say = o => console.log(JSON.stringify(o));
  if (mode === 'jupes') ids.forEach((id, i) => { if (i % of !== me || !SOURCES[id].pieces.some(a => a.kind === 'jupe')) return; for (const level of [0, 2]) { const hero = heroes[(i * 7 + level) % 20]; say({ id, level, hero, r: skirts(id, level, hero, n === '1' ? FOLDS.filter((_, k) => k % 7 === i % 7) : FOLDS) }); } });
  if (mode === 'origine') ids.forEach((id, i) => { if (i % of !== me) return; for (const level of [0, 1 + (i / of | 0) % 3]) { const hero = heroes[(i * 7 + level) % 20]; say({ id, level, hero, r: measure(id, level, hero, near) }); } });
  if (mode === 'paires') {
    let seed = 11; const rnd = k => (seed = seed * 16807 % 2147483647) % k, pick = l => l[rnd(l.length)], name = (a, b) => (a < b ? `${a}+${b}` : `${b}+${a}`), L = ['0', '1', '2', '3'], by = new Map(kinds.map(k => [k, L.map(l => ids.filter(id => SOURCES[id].pieces.some(a => a.kind === k && a.on.includes(l))))])), done = new Map(), plan = [], known = new Set();
    // Paires de provenances différentes dans une composition, niveau par niveau.
    const mixed = c => { const all = gather(c), out = new Set(); for (const a of all) for (const b of all) if (a.kind < b.kind && a.from !== b.from && near(a.kind, b.kind)) for (const l of L) if (a.on.includes(l) && b.on.includes(l)) out.add(`${name(a.kind, b.kind)}|${l}`); return out; };
    const wanted = []; for (const a of kinds) for (const b of kinds) if (a < b && near(a, b) && goes(a, b)) for (const l of L) if (by.get(a)[l].length && by.get(b)[l].length) wanted.push([a, b, l]);
    const never = []; for (const [a, b, l] of wanted) { const k = `${name(a, b)}|${l}`; for (let t = 0; t < 400 && (done.get(k) ?? 0) < Number(n); t++) {
      const flip = rnd(2), x = pick(by.get(flip ? b : a)[l]), y = pick(by.get(flip ? a : b)[l]), kind = flip ? a : b; if (x === y) continue; const slot = SLOTS.find(s => piecesAt(y, s).some(p => p.kind === kind && p.on.includes(l))); let r = swap(open(x), slot, y); if (r.no || !mixed(r.c).has(k)) continue; let c = r.c;
      for (let e = 0; e < 5; e++) { const s = pick(SLOTS), o = pick(ids); if (!piecesAt(o, s).length) continue; r = swap(c, s, o); if (!r.no && mixed(r.c).has(k)) c = r.c; }
      const id = idOf(c); if (known.has(id)) continue; known.add(id); plan.push(c); for (const q of mixed(c)) done.set(q, (done.get(q) ?? 0) + 1);
    } if ((done.get(k) ?? 0) < Number(n)) never.push(`${k} ${done.get(k) ?? 0}`); }
    console.error(`${wanted.length} paires × niveaux, ${plan.length} compositions ; moins de ${n} possibles : ${never.join(', ') || 'aucune'}`);
    plan.forEach((c, i) => { if (i % of !== me) return; const id = idOf(c), hero = heroes[i * 7 % 20], pairs = mixed(c); for (const l of L) { const on = new Set([...pairs].filter(q => q.endsWith(l)).map(q => q.slice(0, -2))); if (on.size) say({ id, level: Number(l), hero, on: [...on], r: measure(id, Number(l), hero, (a, b) => on.has(name(a, b))) }); } });
  }
}
