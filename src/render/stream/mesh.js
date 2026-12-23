// Géométrie pure (sans three.js, utilisable dans un Worker) : soudure des sommets, découpe en cellules, simplification par quadriques.
// Un maillage est { attributes: { position: { array, size, normalized }, ... }, index } ; toutes les fonctions rendent de nouveaux tableaux.

const bits = new Float32Array(1), word = new Uint32Array(bits.buffer);
// Table de hachage ouverte sur des tableaux plats : bien plus rapide qu'une Map de chaînes sur des centaines de milliers de sommets.
function table(n) { let size = 16; while (size < n * 2) size *= 2; return new Int32Array(size).fill(-1); }
const mixHash = (h, v) => { h = Math.imul(h ^ v, 0x9e3779b1); return h ^ (h >>> 15); };
const code = v => { bits[0] = v === 0 ? 0 : v; return word[0]; };

// Soude les sommets strictement identiques (tous attributs compris). Rend { attributes, index } indexé, sans aucun changement visible.
export function weld({ attributes, index }) {
  const names = Object.keys(attributes), list = names.map(n => attributes[n]), count = list[0].array.length / list[0].size, slots = table(count), mask = slots.length - 1, to = new Uint32Array(count), kept = [];
  for (let v = 0; v < count; v++) {
    let h = 17; for (const { array, size } of list) for (let c = 0; c < size; c++) h = mixHash(h, code(array[v * size + c]));
    let s = h & mask;
    for (;; s = (s + 1) & mask) {
      const k = slots[s]; if (k < 0) { slots[s] = kept.length; to[v] = kept.length; kept.push(v); break; }
      const o = kept[k]; let same = true; for (const { array, size } of list) for (let c = 0; same && c < size; c++) same = array[v * size + c] === array[o * size + c];
      if (same) { to[v] = k; break; }
    }
  }
  const out = {}; names.forEach((n, i) => { const { array, size, normalized } = list[i], a = new array.constructor(kept.length * size); kept.forEach((v, k) => { for (let c = 0; c < size; c++) a[k * size + c] = array[v * size + c]; }); out[n] = { array: a, size, normalized }; });
  const total = index ? index.length : count, ix = new Uint32Array(total); for (let i = 0; i < total; i++) ix[i] = to[index ? index[i] : i];
  return { attributes: out, index: ix };
}

// Sphère englobante d'une plage d'index, boîte comprise.
export function bounds(position, index, start = 0, count = index.length) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = start; i < start + count; i++) for (let c = 0; c < 3; c++) { const v = position[index[i] * 3 + c]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; }
  const o = lo.map((v, c) => (v + hi[c]) / 2); let r = 0; for (let i = start; i < start + count; i++) { const k = index[i] * 3; r = Math.max(r, Math.hypot(position[k] - o[0], position[k + 1] - o[1], position[k + 2] - o[2])); }
  return { x: o[0], y: o[1], z: o[2], r, lo, hi };
}

// Range les triangles par cellules carrées de cell mètres (x, z), 24 m en hauteur. Rend l'index réordonné et la liste des morceaux { x, y, z, r, start, count }.
export function cut(position, index, cell = 12) {
  const n = index.length / 3, keys = new Map(), of = new Int32Array(n), sizes = [];
  for (let t = 0; t < n; t++) {
    let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { const v = index[t * 3 + k] * 3; x += position[v]; y += position[v + 1]; z += position[v + 2]; }
    const key = `${Math.floor(x / 3 / cell)},${Math.floor(y / 72)},${Math.floor(z / 3 / cell)}`; let id = keys.get(key); if (id === undefined) { keys.set(key, id = sizes.length); sizes.push(0); } of[t] = id; sizes[id]++;
  }
  const start = []; let sum = 0; for (const s of sizes) { start.push(sum); sum += s; } const at = [...start], out = new Uint32Array(index.length);
  for (let t = 0; t < n; t++) { const o = at[of[t]]++ * 3; out[o] = index[t * 3]; out[o + 1] = index[t * 3 + 1]; out[o + 2] = index[t * 3 + 2]; }
  return { index: out, parts: sizes.map((s, i) => { const b = bounds(position, out, start[i] * 3, s * 3); return { x: b.x, y: b.y, z: b.z, r: b.r, start: start[i] * 3, count: s * 3 }; }) };
}

// Tas binaire de couples (coût, sommet, version) sur trois tableaux plats.
class Heap {
  constructor() { this.cost = []; this.id = []; this.stamp = []; }
  push(c, v, s) { const { cost, id, stamp } = this; let i = cost.length; cost.push(c); id.push(v); stamp.push(s); while (i) { const p = (i - 1) >> 1; if (cost[p] <= c) break; cost[i] = cost[p]; id[i] = id[p]; stamp[i] = stamp[p]; i = p; } cost[i] = c; id[i] = v; stamp[i] = s; }
  pop() {
    const { cost, id, stamp } = this; if (!cost.length) return null; const top = [cost[0], id[0], stamp[0]], c = cost.pop(), v = id.pop(), s = stamp.pop(), n = cost.length; if (!n) return top;
    let i = 0; for (;;) { let k = i * 2 + 1; if (k >= n) break; if (k + 1 < n && cost[k + 1] < cost[k]) k++; if (cost[k] >= c) break; cost[i] = cost[k]; id[i] = id[k]; stamp[i] = stamp[k]; i = k; } cost[i] = c; id[i] = v; stamp[i] = s; return top;
  }
}

// Simplifie en fusionnant chaque sommet sur un voisin existant : aucun sommet nouveau, donc couleurs, os et poids restent justes et tous les niveaux partagent les mêmes tampons.
//   steps : [{ ratio, error }], du plus fin au plus grossier ; on s'arrête au premier des deux seuils (part des triangles, écart en mètres).
//   attributes.skinIndex / skinWeight / color / aMat alourdissent le coût : on ne fond pas un coude sur un torse, ni une manche sur une main.
// Rend [{ index, error }] : error est l'écart maximal estimé en mètres (deux fois l'écart moyen, vérifié sur une sphère), à comparer à la taille d'un pixel. Un niveau qui ne gagne rien est omis.
export function simplify({ attributes, index }, steps = [{ ratio: 0.45 }, { ratio: 0.16 }, { ratio: 0.05 }]) {
  const pos = attributes.position.array, count = pos.length / 3, tris = index.length / 3, cls = new Int32Array(count), slots = table(count), mask = slots.length - 1;
  // Sommets confondus en position : une seule classe, plusieurs coins (arêtes vives, coutures).
  for (let v = 0; v < count; v++) { const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; let s = mixHash(mixHash(mixHash(17, code(x)), code(y)), code(z)) & mask; for (;; s = (s + 1) & mask) { const k = slots[s]; if (k < 0) { slots[s] = v; cls[v] = v; break; } if (pos[k * 3] === x && pos[k * 3 + 1] === y && pos[k * 3 + 2] === z) { cls[v] = k; break; } } }
  const tri = Uint32Array.from(index), dead = new Uint8Array(tris), around = new Array(count), Q = new Float64Array(count * 11), edge = new Uint8Array(count), stamp = new Uint32Array(count), gone = new Uint8Array(count);
  let alive = 0; const C = k => cls[tri[k]];
  for (let t = 0; t < tris; t++) { const a = C(t * 3), b = C(t * 3 + 1), c = C(t * 3 + 2); if (a === b || b === c || a === c) { dead[t] = 1; continue; } alive++; for (const v of [a, b, c]) (around[v] ??= []).push(t); }
  const start = alive; if (!start) return [];
  const plane = (v, nx, ny, nz, d, w) => { const o = v * 11; Q[o] += w * nx * nx; Q[o + 1] += w * nx * ny; Q[o + 2] += w * nx * nz; Q[o + 3] += w * nx * d; Q[o + 4] += w * ny * ny; Q[o + 5] += w * ny * nz; Q[o + 6] += w * ny * d; Q[o + 7] += w * nz * nz; Q[o + 8] += w * nz * d; Q[o + 9] += w * d * d; Q[o + 10] += w; };
  const N = [0, 0, 0, 0], normalOf = (a, b, c) => { a *= 3; b *= 3; c *= 3; const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z); if (l > 1e-14) { x /= l; y /= l; z /= l; } N[0] = x; N[1] = y; N[2] = z; N[3] = l / 2; return N; };
  const seen = new Map();
  for (let t = 0; t < tris; t++) {
    if (dead[t]) continue; const v = [C(t * 3), C(t * 3 + 1), C(t * 3 + 2)], [x, y, z, s] = normalOf(...v), d = -(x * pos[v[0] * 3] + y * pos[v[0] * 3 + 1] + z * pos[v[0] * 3 + 2]); for (const i of v) plane(i, x, y, z, d, s + 1e-12);
    for (let k = 0; k < 3; k++) { const a = v[k], b = v[(k + 1) % 3], key = a < b ? a * count + b : b * count + a, e = seen.get(key); if (e === undefined) seen.set(key, t); else if (e >= 0) seen.set(key, -1); }
  }
  // Bords ouverts : un plan perpendiculaire retient le contour (ourlets, tranches de cellule).
  for (const [key, t] of seen) {
    if (t < 0) continue; const a = Math.floor(key / count), b = key % count; edge[a] = edge[b] = 1; const [nx, ny, nz] = normalOf(C(t * 3), C(t * 3 + 1), C(t * 3 + 2)), ex = pos[b * 3] - pos[a * 3], ey = pos[b * 3 + 1] - pos[a * 3 + 1], ez = pos[b * 3 + 2] - pos[a * 3 + 2], l = Math.hypot(ex, ey, ez) || 1;
    const x = (ey * nz - ez * ny) / l, y = (ez * nx - ex * nz) / l, z = (ex * ny - ey * nx) / l, d = -(x * pos[a * 3] + y * pos[a * 3 + 1] + z * pos[a * 3 + 2]); plane(a, x, y, z, d, l * l); plane(b, x, y, z, d, l * l);
  }
  const { skinIndex: SI, skinWeight: SW } = attributes, soft = ['color', 'aMat'].filter(n => attributes[n]).map(n => attributes[n]);
  // Différence de nature entre deux sommets, de 0 (même os, même teinte) à 1.
  const apart = (a, b) => {
    let k = 0; if (SI && SW) { let same = 0; for (let i = 0; i < SW.size; i++) for (let j = 0; j < SW.size; j++) if (SI.array[a * SI.size + i] === SI.array[b * SI.size + j]) same += Math.min(SW.array[a * SW.size + i], SW.array[b * SW.size + j]); k += 1 - Math.min(1, same); }
    for (const { array, size } of soft) { let d = 0; for (let c = 0; c < Math.min(3, size); c++) d += Math.abs(array[a * size + c] - array[b * size + c]); k += Math.min(1, d) * 0.6; } return k;
  };
  // Erreur moyenne au carré, en m², si a vient se poser sur b.
  const cost = (a, b) => {
    const x = pos[b * 3], y = pos[b * 3 + 1], z = pos[b * 3 + 2], A = a * 11, B = b * 11;
    const e = (Q[A] + Q[B]) * x * x + 2 * (Q[A + 1] + Q[B + 1]) * x * y + 2 * (Q[A + 2] + Q[B + 2]) * x * z + 2 * (Q[A + 3] + Q[B + 3]) * x + (Q[A + 4] + Q[B + 4]) * y * y + 2 * (Q[A + 5] + Q[B + 5]) * y * z
      + 2 * (Q[A + 6] + Q[B + 6]) * y + (Q[A + 7] + Q[B + 7]) * z * z + 2 * (Q[A + 8] + Q[B + 8]) * z + Q[A + 9] + Q[B + 9], k = apart(a, b), dx = pos[a * 3] - x, dy = pos[a * 3 + 1] - y, dz = pos[a * 3 + 2] - z;
    return Math.max(0, e) / (Q[A + 10] + Q[B + 10] || 1) + k * k * (dx * dx + dy * dy + dz * dz) * 0.35 + (dx * dx + dy * dy + dz * dz) * 1e-6;
  };
  // Voisins d'un sommet, dans une liste réutilisée (six en moyenne) : ni Set ni tableau neuf dans la boucle chaude.
  const near = (v, s = []) => { s.length = 0; for (const t of around[v]) for (let k = t * 3; k < t * 3 + 3; k++) { const c = cls[tri[k]]; if (c !== v && s.indexOf(c) < 0) s.push(c); } return s; }, n1 = [], n2 = [], n3 = [];
  const shared = (a, b) => { let n = 0; for (const t of around[a]) if (C(t * 3) === b || C(t * 3 + 1) === b || C(t * 3 + 2) === b) n++; return n; };
  // Une fusion est refusée si elle retourne ou écrase un triangle, ou si elle pince la surface.
  const legal = (a, b) => {
    const common = shared(a, b); if (edge[a] && (!edge[b] || common !== 1)) return false; const nb = near(b, n1); let link = 0; for (const c of near(a, n2)) if (nb.indexOf(c) >= 0) link++; if (link > common) return false;
    for (const t of around[a]) { const u = C(t * 3), v = C(t * 3 + 1), w = C(t * 3 + 2); if (u === b || v === b || w === b) continue; normalOf(u, v, w); const x = N[0], y = N[1], z = N[2]; normalOf(u === a ? b : u, v === a ? b : v, w === a ? b : w); if (N[3] < 1e-12 || x * N[0] + y * N[1] + z * N[2] < 0.25) return false; } return true;
  };
  let pick = -1; const best = (v, check) => { let c = Infinity; pick = -1; for (const n of near(v, n3)) { if (edge[v] && !edge[n]) continue; const k = cost(v, n); if (k < c && (!check || legal(v, n))) { c = k; pick = n; } } return c; };
  const heap = new Heap(); for (let v = 0; v < count; v++) if (around[v]) { const c = best(v, false); if (c < Infinity) heap.push(c, v, 0); }
  const { normal } = attributes, out = []; let worst = 0;
  const corner = (w, b, a) => {
    // Coin de b qui prolonge le coin w de a : celui d'un triangle commun, sinon la normale la plus proche.
    for (const t of around[a]) { let has = -1, ok = false; for (let k = 0; k < 3; k++) { const i = tri[t * 3 + k]; if (i === w) ok = true; if (cls[i] === b) has = i; } if (ok && has >= 0) return has; }
    if (!normal) return b; let top = -2, found = b; for (const t of around[b]) for (let k = 0; k < 3; k++) { const i = tri[t * 3 + k]; if (cls[i] !== b) continue; let d = 0; for (let c = 0; c < 3; c++) d += normal.array[i * 3 + c] * normal.array[w * 3 + c]; if (d > top) { top = d; found = i; } } return found;
  };
  const merge = (a, b) => {
    const move = new Map(); for (const t of around[a]) for (let k = 0; k < 3; k++) { const i = tri[t * 3 + k]; if (cls[i] === a && !move.has(i)) move.set(i, corner(i, b, a)); }
    const list = around[a], keep = new Set(around[b]); for (const t of list) { let flat = false; for (let k = 0; k < 3; k++) if (C(t * 3 + k) === b) flat = true; if (flat) { dead[t] = 1; alive--; keep.delete(t); for (let k = 0; k < 3; k++) { const c = C(t * 3 + k); if (c !== a && c !== b) around[c] = around[c].filter(q => q !== t); } } else { for (let k = 0; k < 3; k++) { const i = tri[t * 3 + k]; if (cls[i] === a) tri[t * 3 + k] = move.get(i); } keep.add(t); } }
    around[b] = [...keep]; around[a] = null; gone[a] = 1; for (let i = 0; i < 11; i++) Q[b * 11 + i] += Q[a * 11 + i];
    for (const v of [b, ...near(b)]) { if (!around[v]?.length) continue; stamp[v]++; const c = best(v, false); if (c < Infinity) heap.push(c, v, stamp[v]); }
  };
  let last = start;
  for (const { ratio = 0, error = Infinity } of steps) {
    const goal = start * ratio, limit = error * error;
    while (alive > goal) {
      const top = heap.pop(); if (!top) break; const [c, v, s] = top; if (gone[v] || s !== stamp[v] || !around[v]?.length) continue; if (c > limit) { heap.push(c, v, s); break; }
      const real = best(v, true), b = pick; if (b < 0) continue; if (real > c * 1.0001 + 1e-15) { stamp[v]++; heap.push(real, v, stamp[v]); if (real > limit) continue; const next = heap.cost[0]; if (next < real) continue; heap.pop(); }
      worst = Math.max(worst, real); merge(v, b);
    }
    if (alive > last * 0.9) continue; last = alive;
    const ix = new Uint32Array(alive * 3); let o = 0; for (let t = 0; t < tris; t++) if (!dead[t]) { ix[o++] = tri[t * 3]; ix[o++] = tri[t * 3 + 1]; ix[o++] = tri[t * 3 + 2]; } out.push({ index: ix, error: Math.sqrt(worst) * 2 });
  }
  return out;
}

// Retire les petits objets isolés (boulons, tiges) plus étroits que size mètres : au loin ils tiennent dans moins d'un pixel.
export function prune(position, index, size) {
  const top = new Map(), root = v => { while (top.get(v) !== v) { const p = top.get(top.get(v)); top.set(v, p); v = p; } return v; }, slot = new Map();
  const id = v => { const k = `${position[v * 3]},${position[v * 3 + 1]},${position[v * 3 + 2]}`; let c = slot.get(k); if (c === undefined) { slot.set(k, c = v); top.set(c, c); } return c; }, ids = Array.from(index, id);
  for (let i = 0; i < ids.length; i += 3) { const a = root(ids[i]), b = root(ids[i + 1]); top.set(b, a); const c = root(ids[i + 2]); top.set(c, root(a)); }
  const box = new Map(); for (let i = 0; i < ids.length; i++) { const r = root(ids[i]); let b = box.get(r); if (!b) box.set(r, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); for (let c = 0; c < 3; c++) { const v = position[index[i] * 3 + c]; b[c] = Math.min(b[c], v); b[c + 3] = Math.max(b[c + 3], v); } }
  // Largeur d'une tige : sa deuxième dimension. Une longue barre fine disparaît donc aussi, comme un câble vu de loin.
  const small = new Set(); for (const [r, b] of box) { const s = [b[3] - b[0], b[4] - b[1], b[5] - b[2]].sort((p, q) => q - p); if (s[1] < size) small.add(r); }
  const out = []; for (let i = 0; i < ids.length; i += 3) if (!small.has(root(ids[i]))) out.push(index[i], index[i + 1], index[i + 2]); return Uint32Array.from(out);
}
