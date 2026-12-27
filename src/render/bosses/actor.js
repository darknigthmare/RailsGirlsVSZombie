// L'acteur : squelette, cinématique inverse, courbes (cous, queues, tentacules), pièces arrachées, lumières de signal.
import * as T from 'three';
import { Body } from './body.js';
import { skin, halo, specter } from './skin.js';
import { SHAPES } from '../../sim/shapes.js';
import { ENTRANCES } from './entrances.js';

export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const V = () => new T.Vector3(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), v6 = V(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), q4 = new T.Quaternion(), m1 = new T.Matrix4(), m2 = new T.Matrix4(), UP = new T.Vector3(0, 1, 0);

// Familles de gestes : un état inconnu de la simulation tombe toujours sur une pose qui convient.
const GESTURES = [
  ['dead', /dead|death|mort/], ['down', /down|fallen|felled|collapse/], ['kneel', /kneel|genou|broken|exhaust|spent|weak/], ['stuck', /stuck|coinc|embed|jam/], ['stagger', /stun|stagger|open|expos|daz|dizz|vulner|overheat|vent|recover|rest|tired|cool/],
  ['emerge', /emerg|surface|erupt|rise|burst|surg|reviv|resur|wake/], ['dive', /dive|submerge|burrow|under|sink|dig|swim|hide|vanish/], ['swoop', /swoop|plunge|plong|stoop/], ['fly', /fly|flight|hover|soar|vol|glide|orbit|circle/],
  ['roar', /roar|rug|howl|scream|sing|chant|shriek|call|summon|cry|phase|taunt|hymn|speak|voice/], ['charge', /charge|rush|run|dash|sprint|ram|lunge|leap|jump|pounce|chase/],
  ['throw', /throw|hurl|toss|hook|launch|lob|lance|fling|cast_?net/], ['shoot', /shoot|fire|spit|spray|barrage|beam|laser|volley|shell|salvo|gun|artillery|breath|missile|bomb/],
  ['raise', /raise|wind|aim|ready|prep|tele|arm|lift|target|mark|pull/], ['slam', /slam|strike|hit|smash|stomp|swing|sweep|slash|bite|pound|crush|swipe|combo|claw|whip|quake|step|impact|snap/],
  ['drink', /drink|drain|eat|devour|heal|feed|swallow|absorb|regen|graft|repair|steal|brood|lay|spawn|nest|cocoon|grow|build|merge|fus/], ['cast', /cast|command|order|direct|hack|control|gravity|pulse|beat|power|surge|overload|shield|guard|copy|mimic|observe|watch|adapt|learn|link|possess/],
  ['drag', /drag/], ['walk', /walk|enter|approach|advance|march|back|retreat|move|pursue|patrol|reposition|migrate|roam|crawl/]
];
// Pose de secours annoncée par la simulation (shape.states[état][0]) → famille de gestes.
const POSES = { windup: 'raise', strike: 'slam', channel: 'cast', hidden: 'dive', rise: 'emerge', dive: 'swoop', run: 'charge' };
export const part = (f, id) => f.parts?.find(q => q.id === id), has = (f, id) => { const q = part(f, id); return !!q && !q.off; };
const known = new Map();
export function gesture(state, f) { const s = f?.states?.[state]?.[0]; if (s) return POSES[s] ?? s; state ??= 'idle'; if (!known.has(state)) known.set(state, GESTURES.find(([, r]) => r.test(String(state).toLowerCase()))?.[0] ?? 'idle'); return known.get(state); }

function basis(axis, pole, out) { v5.copy(axis).normalize(); v6.copy(pole).addScaledVector(v5, -pole.dot(v5)); if (v6.lengthSq() < 1e-6) v6.set(v5.y, -v5.x, 0.01).addScaledVector(v5, -(v5.y * v5.x - v5.x * v5.y + 0.01 * v5.z)); v6.normalize(); const x = v3.crossVectors(v5, v6); m2.makeBasis(x, v5, v6); return out.setFromRotationMatrix(m2); }

// Centre de la chair fragile (matière 8) portée par chaque os, au repos et relatif à cet os.
function weakSpots(body) {
  const g = body.geometry.attributes, P = g.position, S = {}, out = []; for (let i = 0; i < P.count; i++) { const o = body.names[g.skinIndex.getX(i)], n = g.aMat.getW(i) === 8 ? o : o === 'head' ? '*head' : 0; if (!n) continue; const q = S[n] ??= [0, 0, 0, 0]; q[0] += P.getX(i); q[1] += P.getY(i); q[2] += P.getZ(i); q[3]++; }
  for (const [n, q] of Object.entries(S)) if (q[3] > 12) { const o = n.replace('*', ''), d = body.def[o]; out.push([n, q[0] / q[3] - d[1], q[1] / q[3] - d[2], q[2] / q[3] - d[3]]); } return out;
}
function forge(def) { if (!def.body) { const b = new Body(); b.h = def.h; def.build(b); def.body = b.build(); def.body.weak = weakSpots(def.body); } return def.body; }
// Fantôme : la silhouette d'un autre boss, en lumière. Corps allégé et partagé, sans ombre ni effets ; sa pose est celle du vrai.
const ROSTER = new Map(), QUIET = new Proxy({}, { get: () => () => {} });
export function phantom(id, scene, color) {
  const src = ROSTER.get(id); if (!src) return null; const def = src.ghost ??= { ...src, body: null }; if (!def.body) { const b = new Body(); b.coarse = 2.4; b.h = def.h; def.build(b); def.body = b.build(); }
  const f = { id, uid: 0, x: 0, y: 0, z: 0, heading: 0, h: def.h, hp: 1, max: 1, state: 'roar', states: SHAPES[id]?.states, t: 0, stage: 1, seed: 0.5, side: 1, slow: 0 }, e = new Actor(def, { scene, fx: QUIET }, f), glow = specter(color); e.foe = f; e.material.dispose(); e.mesh.material = glow; e.mesh.castShadow = false; e.mesh.renderOrder = 5;
  // Seule la silhouette compte : ses halos et accessoires restent hors champ.
  e.holder.traverse(o => { if (o !== e.mesh && !o.isBone && o !== e.holder) { o.layers.disableAll(); delete o.userData.light; } });
  return { e, f, glow, h: def.h, step(dt, t) { f.t += dt; e.time = t; e.begin(dt, t); def.pose(e, dt, t, f); }, dispose() { glow.dispose(); e.mesh.skeleton.dispose(); for (const h of e.halos) h.material.dispose(); } };
}

export class Actor {
  constructor(def, horde, foe) {
    this.def = def; this.horde = horde; this.fx = horde.fx; const body = forge(def); this.body = body; this.u = def.h / 1.8;
    this.holder = new T.Group(); const { material, u } = skin(def); this.uni = u; this.material = material; this.b = {}; const list = [];
    for (const n of body.names) { const [parent, x, y, z] = body.def[n], q = parent ? body.def[parent] : [0, 0, 0, 0], b = this.b[n] = new T.Bone(); b.name = n; b.position.set(x - q[1], y - q[2], z - q[3]); b.userData.rest = b.position.clone(); (parent ? this.b[parent] : this.holder).add(b); list.push(b); }
    // La liaison se fait au repos, avant toute mise à l'échelle.
    this.holder.updateMatrixWorld(true); this.mesh = new T.SkinnedMesh(body.geometry, material); this.holder.add(this.mesh); this.mesh.bind(new T.Skeleton(list), new T.Matrix4()); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    this.root = this.b[body.names[0]]; this.halos = []; this.pieces = []; this.reset(); def.init?.(this);
  }
  // Repart d'un corps intact (les acteurs sont gardés d'une partie à l'autre).
  reset() {
    this.sag = [0, 0, 0, 0]; this.cue = null; this.oldHips = undefined; this.fix = { x: 0, y: 0, z: 0, up: 0, n: 0 };
    for (const p of this.pieces) this.attach(p.name); this.pieces = []; for (const b of Object.values(this.b)) { b.position.copy(b.userData.rest); b.quaternion.identity(); b.scale.setScalar(1); }
    this.C = {}; this.G = {}; this.t = 0; this.life = 0; this.dead = false; this.flinch = 0; this.flinchSide = 0; this.walk = 0; this.speed = 0; this.vx = this.vz = this.vh = 0; this.openK = 0; this.rage = 0; this.char = 0; this.cloak = 0; this.shown = {}; this.gone = new Set(); this.worn = new Set(); this.beat = 0; this.stateK = 0; this.last = null; this.seen = null; this.uni.uState.value.set(0, 1, 0, Math.random()); this.holder.rotation.set(0, 0, 0); this.def.reset?.(this);
  }
  halo(bone, color, size, x = 0, y = 0, z = 0) { const h = halo(color, size); h.position.set(x, y, z); (this.b[bone] ?? this.holder).add(h); h.userData.light = { color, power: 0, radius: size * 4 }; this.halos.push(h); return h; }
  rest(n, out = v4) { const d = this.body.def[n]; return out.set(d[1], d[2], d[3]); }

  // Avant la pose : horloges, vitesse, lumières. f : l'infecté de la simulation.
  begin(dt, t) {
    const f = this.foe, s = this.uni.uState.value, x = this.uni.uFx.value, S = Math.sin(f.heading), K = Math.cos(f.heading); this.life += dt; if (f.state !== this.last) { this.from = this.last; this.last = f.state; this.stateK = 0; } this.stateK += dt; if (!this.seen) { this.seen = [f.x, f.z, f.heading]; }
    const dx = f.x - this.seen[0], dz = f.z - this.seen[1], dh = Math.atan2(Math.sin(f.heading - this.seen[2]), Math.cos(f.heading - this.seen[2])); this.seen = [f.x, f.z, f.heading]; const i = dt > 0 ? 1 / dt : 0, k = 1 - Math.exp(-dt * 6);
    this.moved = (dx * S + dz * K) / this.holder.scale.x; this.speed = mix(this.speed, Math.hypot(dx, dz) * i, k); this.vz = mix(this.vz, (dx * S + dz * K) * i, k); this.vx = mix(this.vx, (dx * K - dz * S) * i, k); this.vh = mix(this.vh, dh * i, k);
    this.flinch = Math.max(0, this.flinch - dt * 5); this.openK = mix(this.openK, f.open && !this.dead ? 1 : 0, 1 - Math.exp(-dt * 11)); this.g = this.dead ? 'dead' : this.def.map?.[f.state] ?? gesture(f.state, f); this.q = clamp((f.t ?? this.stateK) / Math.max(0.3, Math.min(0.85, (f.lasts || 9) * 0.6)));
    s.x = mix(s.x, f.slow > 0 ? 1 : 0, 1 - Math.exp(-dt * 7)); s.y = this.dead ? Math.max(0, s.y - dt * 1.2) : 1 + this.openK * 1.2; x.x = this.openK; x.y = this.rage; x.z = this.char; x.w = this.cloak; this.uni.uBeat.value = this.beat;
    this.holder.position.set(f.x, f.y ?? 0, f.z); this.holder.rotation.set(0, f.heading, 0); if (this.grown) { this.grown = false; this.holder.scale.setScalar((f.h ?? this.def.h) / this.def.h); } this.holder.visible = !f.hidden;
    for (const h of this.halos) h.u.uA.value = this.openK * (0.75 + 0.25 * Math.sin(t * 11));
    for (const p of this.pieces) this.fly(p, dt);
  }

  // Cibles de pose amorties : v est un tableau de nombres. rate : plus haut, plus sec.
  damp(dt, rate = 9) { const T0 = this.G, C = this.C; for (const k in T0) { const a = T0[k], c = C[k]; if (!c || c.length !== a.length) { C[k] = a.slice(); continue; } const w = 1 - Math.exp(-dt * (rate[k] ?? rate.all ?? rate)); for (let i = 0; i < a.length; i++) c[i] += (a[i] - c[i]) * w; } return C; }
  smooth(key, value, dt, rate = 6) { const v = this.shown[key]; return this.shown[key] = v === undefined ? value : mix(v, value, 1 - Math.exp(-dt * rate)); }

  // Position et orientation d'un os dans le repère du modèle.
  fk(bone, P, Q) { P.set(0, 0, 0); Q.identity(); for (let b = bone; b && b !== this.holder; b = b.parent) { P.multiply(b.scale).applyQuaternion(b.quaternion).add(b.position); Q.premultiply(b.quaternion); } return P; }
  // Deux os vers une cible du modèle. pole : sens du genou ou du coude ; rest : le même sens au repos.
  ik(up, lo, end, x, y, z, px, py, pz, rx = 0, ry = 0, rz = 1) {
    const U = this.b[up], L = this.b[lo], d = this.body.def, u = d[up], l = d[lo], n = d[end], P = V1, Q = Q1; this.fk(U.parent, P, Q); const S = v1.copy(U.position).applyQuaternion(Q).add(P);
    const ax = l[1] - u[1], ay = l[2] - u[2], az = l[3] - u[3], bx = n[1] - l[1], by = n[2] - l[2], bz = n[3] - l[3], L1 = Math.hypot(ax, ay, az), L2 = Math.hypot(bx, by, bz), dir = v2.set(x, y, z).sub(S), D = clamp(dir.length(), Math.abs(L1 - L2) + 1e-3, (L1 + L2) * 0.998); dir.normalize();
    const pole = V2.set(px, py, pz).addScaledVector(dir, -(px * dir.x + py * dir.y + pz * dir.z)).normalize(), c = clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1), s = Math.sqrt(1 - c * c), E = V3.copy(dir).multiplyScalar(L1 * c).addScaledVector(pole, L1 * s), W = V4.copy(dir).multiplyScalar(D).sub(E);
    basis(V5.set(ax, ay, az), V6.set(rx, ry, rz), q1); basis(E, pole, q2).multiply(q1.invert()); U.quaternion.copy(q3.copy(Q).invert()).multiply(q2);
    basis(V5.set(bx, by, bz), V6.set(rx, ry, rz), q1); basis(W, pole, q4).multiply(q1.invert()); L.quaternion.copy(q3.copy(q2).invert()).multiply(q4); return this;
  }
  // Oriente un os dans le repère du modèle : son axe y suit d, son axe z suit f.
  face(name, dx, dy, dz, fx = 0, fy = 0, fz = 1) { const B = this.b[name]; this.fk(B.parent, V1, Q1); basis(V5.set(dx, dy, dz), V6.set(fx, fy, fz), q2); B.quaternion.copy(Q1.invert()).multiply(q2); return this; }

  // Courbe une chaîne d'os : at(u, v) écrit la position de u (0 à 1) dans le repère de l'os parent. size(u) : épaisseur.
  curve(name, at, size, twist = 0) {
    const c = this.body.chains[name]; if (!c) return this; const n = c.n; let prev = PT.set(c.dir[0], c.dir[1], c.dir[2]); Q2.identity();
    for (let i = 0; i < n; i++) { const b = this.b[c.bones[i]], u = i / (n - 1); at(u, b.position); at(Math.min(1, u + 0.02), v1); at(Math.max(0, u - 0.02), v2); v1.sub(v2); if (v1.lengthSq() < 1e-10) v1.copy(prev); v1.normalize(); q1.setFromUnitVectors(prev, v1); Q2.premultiply(q1); prev.copy(v1); b.quaternion.copy(Q2); if (twist) b.quaternion.premultiply(q1.setFromAxisAngle(v1, twist * u)); b.scale.setScalar(size ? Math.max(0.001, size(u)) : 1); }
    return this;
  }
  // Courbe de Bézier entre deux points avec leurs directions, plus une ondulation.
  arc(name, a, da, b, db, { size, wave = 0, freq = 2, phase = 0, side = 1, up = 0, twist = 0 } = {}) {
    return this.curve(name, (u, o) => { const w = 1 - u, A = w * w * w, B1 = 3 * w * w * u, C = 3 * w * u * u, D = u * u * u, s = wave * Math.sin(u * freq * 6.283 - phase) * Math.min(1, u * 2.5); return o.set(A * a[0] + B1 * (a[0] + da[0]) + C * (b[0] - db[0]) + D * b[0] + s * side, A * a[1] + B1 * (a[1] + da[1]) + C * (b[1] - db[1]) + D * b[1] + s * up, A * a[2] + B1 * (a[2] + da[2]) + C * (b[2] - db[2]) + D * b[2]); }, size, twist);
  }
  // Pendant l'ouverture, le corps se replace pour que sa chair fragile soit là où la simulation la touche : fix décale le bassin, straight redresse le buste.
  settle(dt) {
    const f = this.foe, F = this.fix, sc = this.holder.scale.x, u = this.u, W = this.body.weak, on = f.open && !this.dead && this.def.fit !== false && f.parts; F.n = 0;
    if (on && W.length) { let ex = 0, ey = 0, ez = 0, r = 0; const weak = f.parts.some(p => p.zone === 'weak' && !p.off);
      for (const p of f.parts) {
        if (p.off || (weak && this.def.fitOn && !this.def.fitOn.includes(p.id)) || (weak ? p.zone !== 'weak' : p.id !== 'head')) continue; const want = weak ? (W.some(w => w[0] === p.id) ? p.id : '') : '*head'; let best = 1e9, bx = 0, by = 0, bz = 0;
        for (const w of W) { if (want ? w[0] !== want : w[0] === '*head') continue; const o = want === '*head' ? 'head' : w[0]; if (this.gone.has(o)) continue; const q = this.model(o, w[1], w[2], w[3], F1), x = p.x / sc - q.x, y = p.y / sc - q.y, z = p.z / sc - q.z, d = x * x + y * y + z * z; if (d < best) { best = d; bx = x; by = y; bz = z; } }
        if (best < 1e8) { ex += bx; ey += by; ez += bz; r += p.r / sc; F.n++; }
      }
      if (F.n) { ex /= F.n; ey /= F.n; ez /= F.n; r /= F.n; const k = 1 - Math.exp(-dt * 9), m = u * 0.34, l = Math.hypot(ex, ey, ez), c = l > r * 0.3 ? k : 0; F.x = clamp(F.x + ex * c, -m, m); F.y = clamp(F.y + ey * c, -m * 1.3, m * 1.5); F.z = clamp(F.z + ez * c, -m, m); F.up = clamp(F.up + (l > r * 0.45 && ey > 0 ? dt * 3 : -dt * 0.15), 0, 0.9); } }
    if (!F.n) { const k = Math.exp(-dt * 6); F.x *= k; F.y *= k; F.z *= k; F.up *= k; }
  }
  // Grand Siège : au pied du mur, le colosse se penche et pose les mains sur le parapet. f.hold { y, z, k } vient de la simulation (k : 0 loin, 1 contre le mur). La main qui frappe se libère ; sans bras, le corps se cabre.
  clutch(dt) {
    const h = this.foe.hold; if (!h || this.dead) return; const k = this.smooth('hold', h.k, dt, 3), H = this.holder, busy = this.smooth('busy', /^(slam|throw|shoot|raise|cast|charge)$/.test(this.g) ? 1 : 0, dt, 5); if (k < 0.01) return;
    const arms = this.grips ??= ['L', 'R'].map(n => [['arm' + n, 'fore' + n, 'hand' + n], ['uA' + n, 'fA' + n, 'hA' + n], ['sArm' + n, 'sFore' + n, 'sHand' + n]].find(a => a.every(b => this.b[b]))).filter(Boolean); H.rotation.x += (this.foe.rear ? -this.foe.rear : k * (arms.length ? 0.08 : -0.26)); if (!arms.length) return; H.updateMatrix(); m1.copy(H.matrix).invert();
    arms.forEach((a, i) => { const w = k * (i ? 1 - busy : 1); if (w < 0.01) return; const side = (this.body.def[a[2]][1] < 0 ? -1 : 1) * this.u * 0.62 * H.scale.x * Math.cos(this.foe.heading), p = PT.set(this.foe.x + side, h.y, h.z).applyMatrix4(m1), was = a.map(n => this.b[n].quaternion.clone()); this.ik(...a, p.x, p.y, p.z, side < 0 ? -0.7 : 0.7, 0.5, -0.4); a.forEach((n, j) => this.b[n].quaternion.slerpQuaternions(was[j], this.b[n].quaternion.clone(), w));
      // L'arme tenue dans cette main pend le long du mur, lame de profil : à plat, elle cachait le visage.
      const arm = this.b.weapon; if (arm?.parent === this.b[a[2]] && !this.gone.has('weapon')) { const old = arm.quaternion.clone(); this.face('weapon', Math.sign(this.body.def[a[2]][1]) * 0.5, -0.85, 0); arm.quaternion.slerpQuaternions(old, arm.quaternion.clone(), w); } });
  }
  // Pend selon la vraie verticale et traîne derrière le mouvement : chaînes, pans de tissu, viscères. x, y, z : attache dans le repère de l'os parent ; out : écart vers l'avant de cet os.
  hang(name, x, y, z, length, { sway = 0.05, stiff = 1, out = 0, phase = 0, floor = 0.03, size } = {}) {
    const c = this.body.chains[name]; if (!c) return this; const par = this.b[c.bones[0]].parent; this.fk(par, H1, HQ); const A = H2.set(x, y, z).applyQuaternion(HQ).add(H1), O = H3.set(0, 0, 1).applyQuaternion(HQ); O.y = 0; O.normalize(); const inv = HQ2.copy(HQ).invert(), t = this.time, lx = clamp(-this.vx * 0.09 - this.vh * 0.12, -0.7, 0.7) / stiff + O.x * out, lz = clamp(-this.vz * 0.09, -0.7, 0.7) / stiff + O.z * out, m = Math.min(1, Math.hypot(lx, lz));
    return this.curve(name, (u, o) => { const l = u * length, k = Math.pow(u, 1.5); o.set(A.x + (lx * k + Math.sin(t * 2.1 + phase + u * 2) * sway * u) * length, A.y - l * (1 - 0.35 * u * m), A.z + (lz * k + Math.sin(t * 1.7 + phase * 1.7 + u * 2.4) * sway * 0.7 * u) * length); if (o.y < floor) { const d = floor - o.y; o.z += O.z * d * 0.6 - this.vz * 0.05 * d; o.x += O.x * d * 0.6; o.y = floor; } return o.sub(H1).applyQuaternion(inv); }, size);
  }
  // Pans de manteau posés par skirt() (geo de human.js) : n pans autour des hanches.
  drape(name, n, r, length, o = {}) { for (let i = 0; i < n; i++) { this.b[name + 'Y' + i].rotation.y = (i + 0.5) / n * 6.2832; this.hang(name + i, 0, 0, r * (o.oval ? 1 - o.oval * Math.abs(Math.cos((i + 0.5) / n * 6.2832)) : 1), length, { sway: 0.03, stiff: 1.4, out: 0.16, phase: i * 1.3, ...o }); } return this; }

  // Une pièce portée par son propre os se détache, vole, rebondit et reste au sol.
  shed(name, v = [0, 3, 2], { floor = 0.12, keep = 30, spin = 5 } = {}) {
    const B = this.b[name]; if (!B || this.gone.has(name)) return false; this.gone.add(name); this.holder.updateMatrixWorld(true); const p = B.userData.parent = B.parent; B.userData.back = p.name; this.horde.scene.attach(B);
    const h = this.foe?.heading ?? 0, s = Math.sin(h), c = Math.cos(h), k = Math.sqrt(this.holder.scale.x) || 1; this.pieces.push({ name, B, floor: floor * k, life: keep, v: new T.Vector3((v[0] * c + v[2] * s) * k, v[1] * k, (-v[0] * s + v[2] * c) * k), spin: new T.Vector3((Math.random() - 0.5) * spin, (Math.random() - 0.5) * spin, (Math.random() - 0.5) * spin), still: false }); return true;
  }
  fly(p, dt) { if (p.still) { p.life -= dt; if (p.life < 0) p.B.position.y -= dt * 0.3; return; } p.v.y -= 12 * dt; p.B.position.addScaledVector(p.v, dt); q1.setFromEuler(E1.set(p.spin.x * dt, p.spin.y * dt, p.spin.z * dt)); p.B.quaternion.premultiply(q1); if (p.B.position.y < p.floor) { p.B.position.y = p.floor; if (Math.abs(p.v.y) > 2.5) this.fx?.dust?.(p.B.position.x, p.B.position.z, 4, 0.7); p.v.y = Math.abs(p.v.y) * 0.25; p.v.x *= 0.55; p.v.z *= 0.55; p.spin.multiplyScalar(0.4); if (p.v.length() < 0.6) p.still = true; } }
  attach(name) { const B = this.b[name]; if (!B || !this.gone.has(name)) return; this.gone.delete(name); this.b[B.userData.back] ? this.b[B.userData.back].add(B) : this.holder.add(B); B.position.copy(B.userData.rest); B.quaternion.identity(); B.scale.setScalar(1); this.pieces = this.pieces.filter(p => p.name !== name); }
  // Suit un état du jeu : la pièce part quand on = false, revient quand on = true.
  // Une pièce jamais portée disparaît sans tomber, même si la première image arrive en retard.
  wear(name, on, v) { if (on) { this.worn.add(name); if (this.gone.has(name)) this.attach(name); } else if (!this.gone.has(name)) { if (this.worn.has(name) && this.life > 0.1) this.shed(name, v); else { this.b[name].scale.setScalar(0.001); this.gone.add(name); this.b[name].userData.back = this.b[name].parent.name; } } return this; }
  size(name, s) { this.b[name].scale.setScalar(Math.max(0.001, s)); return this; }
  // Point du monde → repère du modèle.
  local(x, y, z, out = V()) { const h = this.holder; return out.set(x, y, z).sub(h.position).applyAxisAngle(UP, -h.rotation.y).divideScalar(h.scale.x); }
  // Position d'un point d'un os dans le repère du modèle.
  model(bone, x = 0, y = 0, z = 0, out = V()) { this.fk(this.b[bone], H1, HQ); return out.set(x, y, z).applyQuaternion(HQ).add(H1); }
  world(bone, out = V()) { this.holder.updateMatrixWorld(true); return this.b[bone].getWorldPosition(out); }
  // Les halos éclairent aussi le décor (lumière globale) : leur puissance suit leur éclat.
  lights() { for (const h of this.halos) h.userData.light.power = h.visible ? h.u.uA.value * 4 : 0; }
  // Réglé sur le temps, pas sur les images : n fois par seconde.
  every(dt, n) { return Math.random() < dt * n; }
}
const V1 = V(), V2 = V(), V3 = V(), V4 = V(), V5 = V(), V6 = V(), F1 = V(), PT = V(), Q1 = new T.Quaternion(), Q2 = new T.Quaternion(), E1 = new T.Euler(), H1 = V(), H2 = V(), H3 = V(), HQ = new T.Quaternion(), HQ2 = new T.Quaternion();

// Fabrique d'une espèce de boss : { h, build(b), init?, reset?, pose(e, dt, t), die?(e, dt, t) } → make / pose / die attendus par Horde.
export function species(id, def) {
  const pool = []; def.id = id; def.seed ??= 0.5; def.entrance ??= ENTRANCES[id]; ROSTER.set(id, def);
  return {
    def, h: def.h,
    warm() { forge(def); },
    make(horde, foe) { let e = pool.pop(); if (e) { e.horde = horde; e.fx = horde.fx; e.reset(); } else e = new Actor(def, horde, foe); e.key = e.id = id; e.free = () => { for (const p of [...e.pieces]) e.attach(p.name); pool.push(e); }; if (foe) this.bind(e, foe); return e; },
    bind(e, foe) { e.foe = foe; e.lx = foe.x; e.lz = foe.z; e.holder.scale.setScalar((foe.h ?? SHAPES[id].h) / def.h); },
    pose(e, dt, t) { const f = e.foe; if (!f) return; e.time = t; e.begin(dt, t); this.stage(e, dt, t, f); e.settle(dt); e.clutch(dt); e.lights(); },
    // Entrée en scène : l'entrée choisit le geste, puis déplace le corps déjà posé.
    stage(e, dt, t, f) {
      const E = def.entrance, last = f.lasts || 2.6, on = E && f.state === 'enter' && f.t < last, k = on ? clamp(f.t / last) : 1; if (on) { const g = E.g?.(k); if (g) { e.g = def.map?.[g] ?? g; e.q = clamp(k * 3); } }
      def.pose(e, dt, t, f); if (!on) { if (e.cue) { E.end?.(e); e.cue = null; e.uni.uFx.value.w = e.cloak = 0; } return; }
      e.cue ??= {}; e.lift = e.turn = e.tilt = e.tip = 0; e.grow = null; E.run(e, k, dt, t, f); const H = e.holder; H.position.y += e.lift; H.rotation.set(e.tip, f.heading + e.turn, e.tilt, 'YXZ'); if (e.grow) { const s = (f.h ?? def.h) / def.h; H.scale.set(s * e.grow[0], s * e.grow[1], s * e.grow[0]); e.grown = true; }
    },
    die(e, dt) { const f = e.foe; if (!f) return; if (!e.dead) { e.dead = true; e.t0 = e.t ?? 0; f.state = 'dead'; f.open = false; f.t = 0; e.dt = 0; } e.dt += dt; e.time = (e.time ?? 0) + dt; f.t = e.dt; e.begin(dt, e.time); def.pose(e, dt, e.time, f); def.die?.(e, dt, e.dt, f); e.lights(); },
    dispose() { for (const e of pool) { e.material.dispose(); for (const h of e.halos) h.material.dispose(); e.mesh.skeleton.dispose(); } pool.length = 0; def.body?.geometry.dispose(); def.body = null; def.ghost?.body?.geometry.dispose(); def.ghost = null; }
  };
}
