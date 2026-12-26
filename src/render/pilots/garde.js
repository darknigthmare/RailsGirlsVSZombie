// Garde du corps : aucune main, aucun avant-bras n'entre dans le buste, le bassin ou les cuisses. Le corps est lu dans son champ de distance d'origine, os par os, avec l'épaisseur de la tenue.
// Rig.step l'appelle une fois par image, après le mélange des gestes : poses, attentes, gestes et passages de l'un à l'autre en profitent tous.
import * as T from 'three';
import { trunkAt, thighAt, smooth, JOINTS, FINGERS, HALF, armPoint, armCoord, UPPER, WRIST, fingerPath } from './body.js';

const V = () => new T.Vector3(), Q = () => new T.Quaternion(), CORE = ['hips', 'spine', 'chest'];
export const TOUCH = 0.0015, RISE = [0.8, 1.42], FOOT = [0.1, 0.92], NB = 16, NA = 12; // cases de l'épaisseur : hauteur × tour, buste puis cuisse
const cell = (y, span, x, z) => { const i = Math.max(0, Math.min(NB - 1, ((y - span[0]) / (span[1] - span[0]) * NB) | 0)), j = Math.max(0, Math.min(NA - 1, ((Math.atan2(x, z) / Math.PI * 0.5 + 0.5) * NA) | 0)); return i * NA + j; };

// Épaisseur de la tenue sur le corps, mesurée sur ses sommets : [buste, cuisses, avant-bras]. Les pans qui flottent (plus de 6 cm) n'y comptent pas.
export function padding(rest, index, weight, names) {
  const kind = names.map(n => (CORE.includes(n) || /^(bust|clav)/.test(n) ? 0 : /^(legH?|shinH?)[LR]$/.test(n) ? 1 : /^(foreH?|hand)[LR]$/.test(n) ? 2 : -1)), bag = Array.from({ length: NB * NA * 2 }, () => []), sleeve = [], n = rest.length / 3;
  for (let v = 0; v < n; v++) {
    let k = -1, best = 0; for (let c = 0; c < 4; c++) if (weight[v * 4 + c] > best) { best = weight[v * 4 + c]; k = kind[index[v * 4 + c]]; } if (k < 0) continue; const x = rest[v * 3], y = rest[v * 3 + 1], z = rest[v * 3 + 2];
    if (k === 2) { const [u, a, b] = armCoord(x, y, z); if (u > UPPER && u < WRIST) sleeve.push(Math.hypot(a, b) - 0.031); continue; }
    const d = k ? thighAt(Math.abs(x), y, z) : trunkAt(x, y, z); if (d > 0.06 || d < -0.004) continue; const s = x < 0 ? -1 : 1; bag[k ? NB * NA + cell(y, FOOT, x * s - 0.082, z) : cell(y, RISE, x, z)].push(d);
  }
  const top = (l, q) => (l.length < 3 ? 0 : Math.max(0, l.sort((a, b) => a - b)[Math.min(l.length - 1, (l.length * q) | 0)])), out = Float32Array.from([...bag.map(l => top(l, 0.85)), Math.min(0.022, top(sleeve, 0.7))]);
  return out;
}

// Zones où une main ne se pose ni ne s'attarde : poitrine et entrejambe. Rend l'écart à garder, en mètres, avec des bords doux.
const bell = (x, a, b, e) => smooth(a - e, a, x) * smooth(b + e, b, x);
export const KEEP = [0.034, 0.054];
export const reserve = w => { if (w.leg || !(w.z > 0)) return 0; const x = Math.abs(w.x); return Math.max(KEEP[0] * bell(x, 0.012, 0.128, 0.012) * bell(w.y, 1.185, 1.315, 0.02) * smooth(0.015, 0.03, w.z), KEEP[1] * smooth(0.095, 0.077, x) * bell(w.y, 0.78, 0.935, 0.02) * smooth(0, 0.004, w.z)); };
const PATHS = FINGERS.map(fingerPath), DIGITS = FINGERS.map(f => f.n);
export class Guard {
  constructor(rig) {
    const { fit } = rig; this.rig = rig; this.pad = null; this.W = {}; this.P = {}; for (const n of rig.list.map(b => b.name)) { this.W[n] = Q(); this.P[n] = V(); }
    this.inv = {}; for (const n of ['hips', 'spine', 'chest', 'bustR', 'bustL', 'legR', 'legL', 'shinR', 'shinL']) { const m = fit.matrix[n]; this.inv[n] = [1 / m[0], 1 / m[4], 1 / m[8], Math.min(m[0], m[8])]; }
    // Points d'essai : l'avant-bras, la paume, les articulations des doigts. w : place entre le coude et le poignet, h : place dans la main.
    this.probe = {}; for (const [n, s] of [['R', -1], ['L', 1]]) {
      const L = [], put = (bone, ref, r, w, h, tag) => { const b = bone + n, m = fit.matrix[b], j = JOINTS[b], q = [ref[0] - j[1], ref[1] - j[2], ref[2] - j[3]]; L.push({ b, o: new T.Vector3(m[0] * q[0] + m[1] * q[1] + m[2] * q[2], m[3] * q[0] + m[4] * q[1] + m[5] * q[2], m[6] * q[0] + m[7] * q[1] + m[8] * q[2]), r: r * m[8], w, h, tag }); };
      for (const [u, r] of [[0.33, 0.033], [0.38, 0.03], [0.43, 0.025], [0.48, 0.021], [0.515, 0.02]]) put('fore', armPoint(u, 0, 0, s), r, (u - UPPER) / (WRIST - UPPER), 0, 'avant-bras');
      const H = (a, w, t) => armPoint(WRIST + a, t, w, s); for (const [a, w] of [[0.035, 0.012], [0.035, -0.014], [0.07, 0.022], [0.07, 0], [0.07, -0.02]]) put('hand', H(a, w, -0.001), 0.0125, 1, a / 0.19, 'main');
      FINGERS.forEach((f, i) => { const p = PATHS[i]; put(f.n + 'A', H(...p[1]), f.r, 1, 0.65, 'main'); put(f.n + 'B', H(...p[2]), f.r * 0.9, 1, 0.83, 'main'); put(f.n + 'C', H(...p[3]), f.r * 0.75, 1, 1, 'main'); }); put('pouceA', H(0.062, 0.045, -0.012), 0.01, 1, 0.35, 'main'); put('pouceB', H(0.095, 0.056, -0.015), 0.0075, 1, 0.55, 'main');
      this.probe[n] = L.map(p => ({ ...p, at: V() }));
    }
    this.t = [V(), V(), V(), V(), V(), V(), V()]; this.q = [Q(), Q(), Q()];
  }
  // Repères de tous les os, à partir des rotations locales.
  frame(rot, off) { const { W, P, rig } = this, R = rig.rest; for (const b of rig.list) { const n = b.name, p = JOINTS[n][0]; if (!p) { W[n].copy(rot[n]); P[n].copy(R[n]).add(off); } else { W[n].multiplyQuaternions(W[p], rot[n]); P[n].subVectors(R[n], R[p]).applyQuaternion(W[p]).add(P[p]); } } }
  // Distance d'un point du monde à la surface habillée ; en dessous de 0, il est dedans. where reçoit la place touchée, dans le corps de référence.
  field(p, where) {
    const { W, P, inv, pad, t } = this, q = t[0], ref = n => { const i = inv[n], j = JOINTS[n]; q.subVectors(p, P[n]).applyQuaternion(this.q[0].copy(W[n]).conjugate()); q.set(q.x * i[0] + j[1], q.y * i[1] + j[2], q.z * i[2] + j[3]); return i[3]; };
    let sum = 0, all = 0; const near = this.near ??= [0, 0, 0]; near[0] = 9;
    for (const n of CORE) {
      const k = ref(n), a = smooth(0.985, 1.085, q.y), b = smooth(1.1, 1.22, q.y), w = n === 'hips' ? 1 - a : n === 'spine' ? a * (1 - b) : b; if (w < 0.01 || q.y > 1.46 || q.y < 0.72) continue;
      const d = (trunkAt(q.x, q.y, q.z) - (pad ? pad[cell(q.y, RISE, q.x, q.z)] : 0)) * k; sum += d * w; all += w; if (where && w > 0.4) { where.y = q.y; where.x = q.x; where.z = q.z; }
    }
    let d = all > 0.05 ? sum / all : 1;
    if (all > 0.05) for (const n of ['bustR', 'bustL']) { const k = ref(n), s = n === 'bustL' ? 1 : -1, e = ((q.x * s - 0.067) / 0.066) ** 2 + ((q.y - 1.24) / 0.072) ** 2 + ((q.z - 0.06) / 0.09) ** 2; if (e < 1 && q.z > 0.03) d = Math.min(d, (trunkAt(q.x, q.y, q.z) - (pad ? pad[cell(q.y, RISE, q.x, q.z)] : 0)) * k); }
    if (where) where.leg = 0;
    for (const s of ['R', 'L']) for (const n of ['leg' + s, 'shin' + s]) { const k = ref(n), x = s === 'L' ? q.x : -q.x; if (n === 'leg' + s ? q.y < 0.47 || q.y > 0.95 : q.y > 0.49 || q.y < 0.1) continue; const e = (thighAt(x, q.y, q.z) - (pad ? pad[NB * NA + cell(q.y, FOOT, x - 0.082, q.z)] : 0)) * k; if (e < d) { d = e; if (where) where.leg = 1; } }
    return d;
  }
  place(n) { const { W, P, probe } = this; for (const p of probe[n]) p.at.copy(p.o).applyQuaternion(W[p.b]).add(P[p.b]); }
  // Profondeur la plus grande par bras, en mètres. rows : détail pour les essais.
  measure(rot = this.rig.cur, off = this.rig.off, rows) { this.frame(rot, off); let worst = 0; const pad = this.pad?.at(-1) ?? 0; for (const n of ['R', 'L']) { this.place(n); for (const p of this.probe[n]) { const w = {}, d = p.r + (p.w < 1 ? pad : 0) - this.field(p.at, w); if (d > worst) worst = d; rows?.push({ side: n, tag: p.tag, d, at: w, b: p.b }); } } return worst; }
  // Manque de place sous un point d'essai : épaisseur du bras, plus la réserve des deux zones pour une main.
  lack(p, at = p.at, sleeve = 0) { const w = this.w ??= {}; w.z = -1; w.leg = 0; const d = this.field(at, w); return p.r + (p.w < 1 ? sleeve : reserve(w)) - d; }
  // Repousse chaque bras hors du corps : le poignet et le coude reculent, la main se couche le long de la surface. Rend la correction la plus grande.
  apply(rot, off) {
    this.frame(rot, off); let moved = 0; const { rig, W, P } = this, [, sh, el, wr, push, u, f] = this.t, sleeve = this.pad?.at(-1) ?? 0;
    for (const n of ['R', 'L']) {
      const A = 'arm' + n, F = 'fore' + n, H = 'hand' + n; if (P[H].distanceTo(P.chest) > 0.62 && P[H].distanceTo(P.hips) > 0.55) continue; let bent = 0;
      for (let turn = 0; turn < 24; turn++) {
        this.place(n); let deep = null, d = TOUCH; for (const p of this.probe[n]) { const e = this.lack(p, p.at, sleeve); if (e > d) { d = e; deep = p; } } if (!deep || turn > 11 && d < 0.003) break; moved = Math.max(moved, d);
        // Pente du champ : la sortie la plus courte.
        const o = deep.at, c = this.lack(deep, o), h = 0.004; push.set(0, 0, 0); for (const k of ['x', 'y', 'z']) { const v = o[k]; o[k] = v + h; push[k] = c - this.lack(deep, o); o[k] = v; } if (push.lengthSq() < 1e-12 || turn % 10 > 6) push.set(n === 'L' ? 1 : -1, 0, 0.3).applyQuaternion(W.hips); /* pris au milieu du corps : sortie franche par le côté */ push.normalize().multiplyScalar(Math.min(0.05, d - TOUCH * 0.4));
        sh.copy(P[A]); el.copy(P[F]); wr.copy(P[H]); const w = deep.w, k = deep.h; let turnHand = 0; if (k > 0.3 && bent < 0.7) turnHand = 0.55 * k;
        if (turnHand) { u.subVectors(o, wr); f.copy(u).addScaledVector(push, turnHand); const an = u.angleTo(f); if (an > 1e-4) { bent += an; this.q[1].setFromUnitVectors(u.normalize(), f.normalize()); W[H].premultiply(this.q[1]); } }
        wr.addScaledVector(push, (1 - turnHand) * (w < 1 ? Math.max(0.25, w) / Math.max(0.25, w * w + (1 - w) ** 2) : 1)); if (w < 1) el.addScaledVector(push, (1 - w) / Math.max(0.25, w * w + (1 - w) ** 2)); else el.addScaledVector(push, 0.25);
        const ik = rig.limb(sh, wr, u.subVectors(el, sh), rig.len.up, rig.len.fo); this.q[1].setFromUnitVectors(u.subVectors(P[F], sh).normalize(), ik.u); W[A].premultiply(this.q[1]); this.q[2].setFromUnitVectors(f.subVectors(P[H], P[F]).normalize(), ik.f); W[F].premultiply(this.q[2]);
        rot[A].copy(W['clav' + n]).conjugate().multiply(W[A]); rot[F].copy(W[A]).conjugate().multiply(W[F]); rot[H].copy(W[F]).conjugate().multiply(W[H]); for (const [half, full] of HALF) if (half === 'armH' || half === 'foreH') rot[half + n].identity().slerp(rot[full + n], 0.5);
        P[F].copy(sh).addScaledVector(ik.u, rig.len.up); P[H].copy(P[F]).addScaledVector(ik.f, rig.len.fo); for (const g of [...DIGITS, 'pouce']) for (const c2 of g === 'pouce' ? 'AB' : 'ABC') { const m = g + c2 + n, par = JOINTS[m][0]; W[m].multiplyQuaternions(W[par], rot[m]); P[m].subVectors(rig.rest[m], rig.rest[par]).applyQuaternion(W[par]).add(P[par]); }
      }
    }
    return moved;
  }
}
