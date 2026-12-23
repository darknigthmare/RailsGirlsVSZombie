// Décor par blocs : construction étalée, préchargement dans le sens du mouvement, éviction des moins récemment vus, volume simplifié tant qu'un bloc visible n'est pas prêt.
//
//   this.blocks = new ChunkStream(root, {
//     plan: linePlan({ length: 40, axis: 'z', ahead: 3, behind: 1 }),       // ou gridPlan, ringPlan
//     describe: key => ({ x, y, z, r, boxes: [[x, y, z, l, h, p], ...] }),  // place, rayon et volumes grossiers, dans le repère de root
//     build: function* (key) { const g = new T.Group(); ...; yield; ...; return g; },  // ou une fonction simple, ou une promesse
//     kind: key => 'tunnel',      // facultatif : les blocs de même nature partagent une seule construction, posée à plusieurs endroits
//     rings: [60, 120],           // facultatif : niveaux de détail par anneaux, en mètres ; build(key, niveau) reçoit 0 (près), 1 ou 2
//     capacity: 10                // blocs gardés en mémoire en plus des blocs visibles
//   });
//   update() : this.blocks.update({ x, y, z }, { x: vx, y: 0, z: vz })      // foyer et vitesse, dans le repère de root
//   dispose() : this.blocks.dispose()
import * as T from 'three';
import { G, FOG } from '../env.js';
import { Work, until } from './schedule.js';
import { geometryBytes } from './geometry.js';
import { Scope } from './cache.js';

// --- Plans : quels blocs voir, lesquels préparer. Purs et testés. ----------------------------------------------------------
// Ligne : blocs de length mètres le long d'un axe. ahead et behind comptent dans le sens du mouvement ; à l'arrêt, on voit autant des deux côtés.
export function linePlan({ length = 40, axis = 'z', ahead = 3, behind = 1, spare = 2, from = -Infinity, to = Infinity, sight = null }) {
  return (focus, motion = {}) => {
    const v = motion[axis] ?? 0, dir = v < -0.01 ? -1 : 1, at = Math.floor(focus[axis] / length), visible = [], prefetch = [], ok = i => i >= from && i <= to, [near, far] = sight ?? [behind, ahead];
    for (let i = -near; i <= far; i++) { const k = at + i * (sight ? 1 : dir); if (ok(k)) visible.push(k); }
    const lead = dir > 0 ? Math.max(...visible, at) : Math.min(...visible, at), tail = dir > 0 ? Math.min(...visible, at) : Math.max(...visible, at); for (let i = 1; i <= spare; i++) if (ok(lead + dir * i)) prefetch.push(lead + dir * i); if (!v && ok(tail - dir)) prefetch.push(tail - dir); return { visible, prefetch };
  };
}
// Grille carrée autour du foyer : une couronne d'avance, d'abord devant.
export function gridPlan({ size = 32, range = 64, spare = 1, inside = () => true }) {
  return (focus, motion = {}) => {
    const i0 = Math.floor((focus.x - range) / size), i1 = Math.floor((focus.x + range) / size), j0 = Math.floor((focus.z - range) / size), j1 = Math.floor((focus.z + range) / size), mx = Math.sign(motion.x ?? 0), mz = Math.sign(motion.z ?? 0), visible = [], next = [];
    for (let j = j0 - spare; j <= j1 + spare; j++) for (let i = i0 - spare; i <= i1 + spare; i++) { if (!inside(i, j)) continue; const key = `${i},${j}`; if (i >= i0 && i <= i1 && j >= j0 && j <= j1) visible.push(key); else next.push([key, (i > i1 ? mx : i < i0 ? -mx : 0) + (j > j1 ? mz : j < j0 ? -mz : 0)]); }
    return { visible, prefetch: next.sort((a, b) => b[1] - a[1]).map(n => n[0]) };
  };
}
// Cercle : count secteurs autour du centre. La voie regarde vers l'extérieur : on voit span secteurs de chaque côté du foyer.
export function ringPlan({ count = 12, span = 3, spare = 1, x = 0, z = 0 }) {
  return (focus, motion = {}) => {
    const dx = focus.x - x, dz = focus.z - z, at = Math.floor(((Math.atan2(dx, -dz) / (2 * Math.PI)) % 1 + 1) % 1 * count), turn = Math.sign(dx * (motion.z ?? 0) - dz * (motion.x ?? 0)) || 1, mod = i => ((i % count) + count) % count, visible = [], prefetch = [];
    for (let i = 0; i <= span; i++) for (const s of i ? [turn, -turn] : [1]) { const k = mod(at + i * s); if (!visible.includes(k)) visible.push(k); } for (let i = 1; i <= spare; i++) for (const s of [turn, -turn]) { const k = mod(at + (span + i) * s); if (!visible.includes(k) && !prefetch.includes(k)) prefetch.push(k); } return { visible, prefetch };
  };
}
// Anneau d'un bloc selon sa distance. Il faut franchir la limite de 12 % pour changer : un va-et-vient sur la frontière ne reconstruit rien.
export function ringOf(distance, rings, before) { let i = before ?? 0; const pad = before === undefined ? 0 : 0.12; while (i < rings.length && distance >= rings[i] * (1 + pad)) i++; while (i > 0 && distance < rings[i - 1] * (1 - pad)) i--; return i; }
// Moins récemment vus au-delà de la capacité. Jamais un bloc visible, ni un bloc en cours de préchargement. weigh : poids de chaque bloc (1, ou des octets).
export function evictable(entries, capacity, keep, weigh = () => 1) { let total = entries.reduce((n, e) => n + weigh(e), 0); const out = []; if (total <= capacity) return out; for (const e of entries.filter(e => !keep.has(e.key)).sort((a, b) => a.seen - b.seen)) { if (total <= capacity) break; total -= weigh(e); out.push(e.key); } return out; }

// Volumes d'attente : des boîtes sombres prises dans la brume, un seul appel de dessin pour tous les blocs manquants. Elles se dissolvent par trame quand le bloc arrive.
class Stand {
  constructor(root, max = 96) {
    const g = new T.InstancedBufferGeometry().copy(new T.BoxGeometry(1, 1, 1)); this.at = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.dim = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); g.setAttribute('aAt', this.at); g.setAttribute('aDim', this.dim); g.instanceCount = 0; this.max = max;
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...G }, vertexShader: 'attribute vec4 aAt,aDim;varying vec3 w,n;varying float k;void main(){k=aAt.w;n=normal;vec4 p=modelMatrix*vec4(aAt.xyz+position*aDim.xyz,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `varying vec3 w,n;varying float k;${FOG}void main(){if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>k)discard;vec3 c=uFogTint*(.3+.25*max(n.y,0.))+uFogSun*.05;gl_FragColor=vec4(airFog(c,w,cameraPosition),1.);}` }));
    this.mesh.frustumCulled = false; this.mesh.name = 'volumes en attente'; this.mesh.visible = false; root.add(this.mesh);
  }
  fill(list) { let n = 0; for (const [boxes, k] of list) for (const [x, y, z, l, h, p] of boxes) { if (n >= this.max) { ChunkStream.missing++; return this.show(n); } this.at.setXYZW(n, x, y, z, k); this.dim.setXYZW(n++, l, h, p, 0); } this.show(n); }
  show(n) { this.mesh.geometry.instanceCount = n; this.mesh.visible = n > 0; if (n) this.at.needsUpdate = this.dim.needsUpdate = true; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

const FADE = 0.35, EMPTY = {};
export class ChunkStream {
  static missing = 0; // blocs visibles restés sans volume d'attente (il en faudrait plus de 96) : doit rester à zéro
  static upload = null; // envoi étalé des tampons d'un bloc neuf vers la carte graphique (index.js)
  static current = null; // le flux principal y dépose sa file commune (index.js) ; sans lui, chaque décor avance la sienne
  constructor(root, { plan, describe, build, kind = null, rings = null, capacity = 8, bytes = 0, work = null, onReady = null }) { Object.assign(this, { root, plan, describe, build, kind, rings, capacity, bytes, onReady }); this.live = new Map(); this.models = new Map(); this.stand = new Stand(root); this.tick = 0; this.last = 0; this.own = work ?? (ChunkStream.current ? null : new Work()); this.work = work ?? ChunkStream.current ?? this.own; this.waits = 0; this.name = `bloc-${ChunkStream.count = (ChunkStream.count ?? 0) + 1}`; }
  // Construction d'une nature de bloc, faite une seule fois et comptée.
  model(k, key, rank, level, near) {
    let m = this.models.get(k); if (m) { if (!m.group) this.work.raise(`${this.name}:${k}`, rank, near); return m; } m = { users: 0, group: null, bytes: 0, scope: new Scope() }; this.models.set(k, m); const { build } = this;
    m.promise = this.work.add(function* () { let r = build(key, level); if (r && typeof r.next === 'function') r = yield* r; if (r && typeof r.then === 'function') r = yield* until(r); return r; }, { key: `${this.name}:${k}`, rank, near }).then(g => {
      if (!g) return; m.scope.tree(g, false); if (this.gone || this.models.get(k) !== m) { m.scope.close(); return; } m.group = g; ChunkStream.upload?.(g); g.traverse(o => { if (o.geometry) m.bytes += geometryBytes(o.geometry); }); g.updateMatrixWorld(true);
    }, e => { console.error('bloc', key, e); m.failed = true; }); return m;
  }
  place(key, rank, focus) {
    let e = this.live.get(key); const d = e?.d ?? this.describe(key), near = Math.max(0, Math.hypot((d.x ?? 0) - (focus.x ?? 0), (d.z ?? 0) - (focus.z ?? 0)) - (d.r ?? 0)), level = this.rings ? ringOf(near, this.rings, e?.level) : 0, k = `${this.kind?.(key) ?? key}${this.rings ? '~' + level : ''}`;
    if (!e) { const m = this.model(k, key, rank, level, near); m.users++; e = { key, k, m, d, node: null, seen: 0, fade: 1, level }; this.live.set(key, e); return e; } if (!e.m.group) this.model(e.k, key, rank, e.level, near);
    // Autre anneau : la nouvelle version se prépare pendant que l'ancienne reste à l'écran.
    if (level !== e.level) { if (e.next) this.leave(e.next); e.level = level; e.next = null; if (k !== e.k) { const m = this.model(k, key, Math.max(1, rank), level, near); m.users++; e.next = { k, m }; } }
    if (e.next?.m.group) { e.node?.removeFromParent(); const old = { k: e.k, m: e.m }; Object.assign(e, e.next, { next: null, node: null }); this.mount(e); this.leave(old); } return e;
  }
  // Les matières appartiennent à la carte, sauf celles marquées userData.own ; une géométrie partagée part avec son dernier bloc (Scope).
  leave({ k, m }) { if (--m.users > 0) return; if (this.models.get(k) === m) this.models.delete(k); this.work.cancel(`${this.name}:${k}`); if (m.group) m.scope.close(); }
  mount(e) {
    // Même nature : on copie l'arbre, pas les tampons. Un bloc unique se pose directement.
    const shared = !!this.kind, g = shared ? e.m.group.clone() : e.m.group; e.node = g; g.userData.chunk = g.userData.streamed = true; g.name ||= `${this.name} ${e.key}`; if (shared) g.position.set(e.d.x ?? 0, e.d.y ?? 0, e.d.z ?? 0); if (shared && e.d.yaw) g.rotation.y = e.d.yaw; this.root.add(g); g.updateMatrixWorld(true); this.onReady?.(g, e.key);
  }
  update(focus, motion = EMPTY, dt = 1 / 60) {
    this.tick++; const { visible, prefetch } = this.plan(focus, motion), keep = new Set([...visible, ...prefetch]), holes = []; this.waits = 0;
    for (const key of visible) this.place(key, 0, focus).seen = this.tick; for (const key of prefetch) this.place(key, 1, focus).seen = this.tick - 0.5; if (this.own) this.own.run(3);
    const show = new Set(visible); for (const e of this.live.values()) {
      if (!e.node && e.m.group) this.mount(e); const on = show.has(e.key); if (e.node) e.node.visible = on;
      // Le volume d'attente s'efface en un tiers de seconde une fois le vrai bloc posé derrière lui.
      if (on) { if (!e.node) { this.waits++; e.fade = 1; e.late = true; } else e.fade = e.late ? Math.max(0, e.fade - dt / FADE) : 0; if (e.fade > 0) holes.push([e.d.boxes ?? [[e.d.x, (e.d.y ?? 0) + e.d.r * 0.3, e.d.z, e.d.r * 1.2, e.d.r * 0.6, e.d.r * 1.2]], e.fade]); if (e.fade <= 0) e.late = false; }
    }
    this.stand.fill(holes); const list = [...this.live.values()]; for (const key of this.bytes ? evictable(list, this.bytes, keep, e => e.m.bytes) : evictable(list, this.capacity + visible.length, keep)) this.drop(key);
  }
  // Attend que tout ce qui est visible d'ici soit prêt : à appeler pendant l'écran de chargement.
  async ready(focus, motion) { this.update(focus, motion); await Promise.all([...this.live.values()].map(e => (e.seen === this.tick ? this.settle(e.m) : null))); this.update(focus, motion, 1); }
  async settle(m) { let on = true; m.promise.finally(() => { on = false; }); while (on) { this.work.run(20); await new Promise(r => setTimeout(r, 0)); } }
  drop(key) { const e = this.live.get(key); if (!e) return; this.live.delete(key); e.node?.removeFromParent(); if (e.next) this.leave(e.next); this.leave(e); }
  get stats() { let bytes = 0; for (const m of this.models.values()) bytes += m.bytes; return { live: this.live.size, models: this.models.size, waits: this.waits, bytes }; }
  dispose() { this.gone = true; for (const k of [...this.live.keys()]) this.drop(k); this.stand.dispose(); }
}
