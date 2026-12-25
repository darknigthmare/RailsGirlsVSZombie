// Calage du corps sur les volumes de touche : la tête posée doit se trouver où la simulation la vise (src/sim/shapes.js).
// On règle une fois par modèle le redressement du dos, l'avancée du bassin, la flexion et une légère mise à l'échelle, sur un cycle de marche complet.
import * as T from 'three';
import { SHAPES } from '../../sim/shapes.js';
const HUMAN = { human: 1, heavy: 1, mimic: 1 }, UP = { walk: 1, windup: 1, bind: 1, drink: 1, sway: 1, charge: 0.6, stuck: 0.5, gape: 1, bite: 1, gallop: 0.5, still: 1, spin: 1, disguise: 0 };
const LIMIT = { a: [-0.6, 0.3], z: [-0.16, 0.26], q: [0, 0.5], k: [0.96, 1.15] }, GAIN = { a: 0.02, z: 0.02, q: 0.05, k: 0.01 };

// Centre géométrique de chaque tête, dans le repère de son os : milieu du crâne sans tenir compte des cheveux, cornes ou casques qui dépassent.
export function headCentres(e, horde) {
  const s = e.s; if (s.heads) return s.heads.map(o => ({ ...o, b: e.b[o.n] })); const g = s.geometry.attributes, out = [];
  for (const n of s.names) {
    if (!/^head[LR\d]?$/.test(n)) continue; const k = s.names.indexOf(n), v = [[], [], []]; for (let i = 0; i < g.position.count; i++) if (g.skinIndex.getX(i) === k && g.skinWeight.getX(i) > 0.6) { v[0].push(g.position.getX(i)); v[1].push(g.position.getY(i)); v[2].push(g.position.getZ(i)); } if (v[0].length < 20) continue;
    const c = v.map((a, j) => { a.sort((x, y) => x - y); return (a[a.length * 0.06 | 0] + a[a.length * 0.94 | 0]) / 2 - s.J[n][1 + j]; }); out.push({ n, id: /[LR]$/.test(n) ? n.replace(/[LR]$/, m => (m === 'L' ? 'R' : 'L')) : n, c: new T.Vector3(...c) });
  }
  s.heads = out; return out.map(o => ({ ...o, b: e.b[o.n] }));
}

export function correct(e, f, w = 1) {
  if (!f || !w) return; const b = e.b, r = (n, v) => { if (b[n]) b[n].rotation.x += v * w; };
  if (f.neck) { r('neck', f.a); r('head', -f.a * 0.6); b.hips.position.z += f.z * w; return; }
  r('spine', f.a * 0.5); r('chest', f.a * 0.5); r('head', -f.a * 0.55); for (const n of ['armL', 'armR', 'lowL', 'lowR']) r(n, -f.a * (e.S.gait[n] === 'hold' ? 1.15 : 0.6)); b.hips.position.z += f.z * w; b.hips.position.y += f.q * 0.34 * w; r('hips', -f.q * 0.35); for (const s of 'LR') { r('leg' + s, f.q * 1.04); r('shin' + s, -f.q * 1.5); }
}
export function fitPose(e) {
  const all = e.s.fit; if (!all) return; const f = e.foe, crawl = f.crawl || e.S.gait.always === 'crawl'; correct(e, crawl ? all.crawl : all.up, crawl ? (f.state === 'sleep' ? 0 : 1) : f.state === 'burrow' ? (f.act ? 0.65 : 1) : UP[f.state ?? 'walk'] ?? 0);
}
// Marcheur à reculons : debout seulement ; à terre ou accroché, il fait face comme les autres.
export const turned = e => !!e.S.gait.backward && e.foe.backward !== false && !e.foe.crawl && !/^(sleep|rise|cling)$/.test(e.foe.state);
export const fitSize = e => (e.s.fit?.[e.foe.crawl ? 'crawl' : 'up']?.k ?? 1);

export function calibrate(e, pose) {
  const s = e.s, shape = SHAPES[e.id], kind = e.S.kind ?? 'human', quad = kind === 'quad'; s.fit = null; if (e.plain || (!HUMAN[kind] && !quad)) return; const H = headCentres(e); if (!H.length) return;
  const base = shape.h / s.h, foe = e.foe, keep = { walk: e.walk, speed: e.speed, flinch: e.flinch, flare: e.flare }, v = new T.Vector3(), aim = shape.parts?.filter(p => p.zone === 'head' && p.id !== 'snout'), out = {};
  for (const mode of quad || e.S.gait.always || shape.low ? [e.S.gait.always === 'crawl' || shape.low ? 'crawl' : 'up'] : ['up', 'crawl']) {
    const crawl = mode === 'crawl', h = crawl ? shape.h * 0.42 : shape.h, goal = aim?.length ? [aim.reduce((a, p) => a + p.y, 0) / aim.length, aim.reduce((a, p) => a + p.z, 0) / aim.length] : [h - shape.head, crawl ? 0.7 : e.S.gait.backward ? -0.08 : 0.08], r = aim?.length ? aim[0].r : shape.head * 1.25, p = { a: 0, z: 0, q: 0, k: 1, neck: quad };
    const lim = { ...LIMIT, q: [0, crawl ? 0 : Math.max(0, e.S.gait.squat ?? 0)], ...(quad && { q: [0, 0], z: [-0.12, 0.12], a: [-0.5, 0.5] }), ...(crawl && { a: [-0.6, 0.2], z: [-0.3, 0.4] }) }, keys = Object.keys(GAIN).filter(k => lim[k][1] > lim[k][0]);
    // Quatre appuis du pas, tête au repos : écart moyen entre la tête et sa cible.
    const at = q => { let y = 0, z = 0; for (let i = 0; i < 4; i++) { e.walk = i * Math.PI / 2 + 0.4; e.speed = 1; e.flinch = 0; e.foe = { seed: 0.5, state: 'walk', t: 1, crawl, id: e.id, side: 1, heading: 0, count: 1 }; pose(e, 0.016, i * 1.7); correct(e, q); for (const o of H) { v.copy(o.c); for (let n = o.b; n && n.isBone; n = n.parent) v.applyEuler(n.rotation).multiply(n.scale).add(n.position); y += v.y; z += v.z; } } const m = base * q.k / 4 / H.length; return [y * m - goal[0], z * m - goal[1]]; };
    const cost = q => { const [y, z] = at(q), d = Math.max(0, Math.hypot(y, z) / r - 0.12); return d * d + 0.05 * (q.a * q.a + (q.z * 2) ** 2 + ((q.k - 1) * 3) ** 2 + (q.q * 0.6) ** 2); };
    let best = cost(p), step = 4; for (let n = 0; n < 14 && step > 0.4; n++) { let moved = false; for (const k of keys) for (const d of [1, -1]) { const q = { ...p, [k]: Math.min(lim[k][1], Math.max(lim[k][0], p[k] + d * step * GAIN[k])) }, c = cost(q); if (c < best - 1e-5) { best = c; Object.assign(p, q); moved = true; break; } } if (!moved) step /= 2; }
    out[mode] = p;
  }
  e.foe = foe; Object.assign(e, keep); s.fit = out;
}
