// Horde : fait vivre, bouger et tomber les corps des infectés. Les corps eux-mêmes sont dans src/render/creatures/.
import * as T from 'three';
import { pending } from './stream/foundry.js';
import { toGeometry } from './stream/geometry.js';
import { pool } from './workers/pool.js';
import { taste } from './creatures/taste.js';
import { rig } from './sculpt.js';
import { SHAPES } from '../sim/shapes.js';
import { BOSS_SPECIES } from './bosses.js';
import { ROSTER, idsFor } from './creatures/roster.js';
import { cutOut } from './creatures/build.js';
import { skinMaterial, uniforms, shared } from './creatures/skin.js';
import { human, blend, fall, DEATHS } from './creatures/anim.js';
import { BEASTS } from './creatures/beasts-anim.js';
import { weight, strike } from './creatures/weight.js';
import { aim } from './creatures/aim.js';
import { plant } from './creatures/feet.js';
import { calibrate, fitPose, fitSize, turned } from './creatures/fit.js';
import { signs, Links, moundGeometry, ripple, puff } from './creatures/signs.js';
import { B001, species as simple, flesh, cellAxe, poseExecutioner } from './creatures/common.js';

// Corps communs et outils, pour les boss (src/render/bosses.js).
export { body, flesh, boils, lump, P } from './creatures/common.js';
export { sculpt, carve, rig } from './sculpt.js';
export { Model, M } from './creatures/build.js';
export { skinMaterial, uniforms } from './creatures/skin.js';

export const spec = id => ROSTER[id] ?? BOSS_SPECIES[id] ?? (id[0] === 'B' ? B001 : ROSTER.Z001);
// lod : 0 de près, 1 à distance moyenne, 2 au loin. Renvoie le modèle, avec geometry et lod (le niveau rendu).
export const species = (id, variant = 0, lod = 0) => { if (!ROSTER[id]) return simple(id, variant, spec(id)); const s = model(id, variant); return lod ? { ...s, geometry: level(s, lod), level: lod } : s; };
export const level = (s, lod) => (lod ? s.lods[lod] ??= s.plain ? s.geometry : s.m.geometry(lod) : s.geometry);

const models = new Map(), count = id => { const s = spec(id); return s.n ?? s.variants?.length ?? 1; }, rnd = a => (Math.random() - 0.5) * 2 * a, clock = () => (globalThis.performance ?? Date).now();
export const timing = { built: 0, ms: 0, worst: 0 };
// Modèle d'une espèce, construit à la première demande puis partagé. Clé suivie de « ~ » : forme simplifiée pour les phobies.
// quick : d'abord la forme lointaine, bien plus rapide ; le détail suit image après image (Horde.step).
function model(id, variant, plain = false, quick = false) {
  const key = id + '.' + variant + (plain ? '~' : '') + (taste.clean ? '-' : ''); if (pending.has(id + '.' + variant)) quick = false; // déjà fabriqué par les Workers : rien à étaler
  const old = models.get(key); if (old) { if (old.draft && !quick) finish(old, old.m.geometry()); return old; }
  const t = clock(), S = ROSTER[id], m = plain ? S.plain(variant) : S.make(variant), names = Object.keys(m.J), J = m.J, chest = J.chest ? 'chest' : names[Math.min(1, names.length - 1)];
  const s = { m, J, names, h: m.h, geometry: m.geometry(quick && !plain ? 2 : 0), lods: [], plain, draft: quick && !plain, limbs: {}, mount: m.mount ?? [chest, 0, J[chest][2] + (J.chest && m.f ? 0.02 : 0.1), J[chest][3], 1], low: m.low };
  s.kids = Object.fromEntries(names.map(n => [n, names.filter(c => { for (let p = c; p; p = J[p][0]) if (p === n) return true; return false; })]));
  if (s.draft) s.lods[2] = s.geometry; models.set(key, s); const ms = clock() - t; timing.built++; timing.ms += ms; timing.worst = Math.max(timing.worst, ms); return s;
}

export const built = k => { const s = models.get(k + (taste.clean ? '-' : '')); return !!s && !s.draft; };
// Libère les modèles que la partie suivante n'utilise pas (keep : identifiants à garder). Aucun corps vivant ne doit les porter.
export function trim(keep) { for (const [k, s] of models) { if (keep.has(k.split('.')[0])) continue; for (const g of [s.geometry, ...s.lods, ...Object.values(s.limbs)]) g?.dispose(); models.delete(k); } }

function finish(s, g) { s.geometry = g; s.draft = false; }
// Sang au menton et aux mains, boue des jambes : selon l'espèce et l'individu.
function stains(S, r) { const man = S.kind === undefined || S.kind === 'human' || S.kind === 'heavy', eat = S.eater ?? 0; if (!man) return [0, S.kind === 'quad' ? 0.22 : 0, 1.4, 0]; return [eat * (0.35 + 0.65 * r(3.7)), S.clean ? 0.12 : 0.3 + 0.35 * r(9.1), 1.45, eat * Math.max(0, r(5.9) * 1.6 - 0.5)]; }
const SWAP = { L: 'R', R: 'L' }; // la simulation nomme L le côté x > 0, le modèle le côté x < 0
export class Horde {
  constructor(scene, fx, quality) {
    this.scene = scene; this.fx = fx; this.quality = quality; this.live = new Map(); this.pool = {}; this.corpses = []; this.pieces = []; this.queue = []; this.away = new Set(); this.back = []; this.eye = new T.Vector3(0, 2.5, 4);
    this.maxCorpses = [40, 80, 150][quality]; this.gore = true; this.calm = false; this.phobia = { insects: false, rats: false }; this.distance = [9, 14, 20][quality];
    this.pieceMaterial = skinMaterial(); this.pieceMaterial.userData.u.uState.value.y = 0.6; this.links = new Links(scene);
  }

  // Prépare les espèces que la partie peut envoyer ; sans partie, les quatre premières. Le reste se construit à la demande.
  warmup(game, list) {
    this.season(); const ids = list?.length ? list.filter(id => ROSTER[id]) : idsFor(game); let t = clock();
    for (const id of ids) for (let v = 0; v < count(id); v++) if (clock() - t < 1500) species(id, v); else this.queue.push([id, v]);
    for (const id of ids) for (let v = 0; v < count(id); v++) this.queue.push([id, v, 1], [id, v, 2]);
  }
  // Dans le jeu complet (distance infinie), la simplification des niveaux est faite ailleurs : seuls les corps pleins sont préparés.
  // Construction étalée : une pièce de chair au plus par image.
  // Le corps en cours avance d'une pièce de chair ; fini, il remplace la version provisoire sur tous ceux qui la portent.
  // Avec des Workers, le corps complet se sculpte derrière ; ici il ne reste que la remise de la géométrie.
  step() {
    this.job ??= this.back.shift(); // rendu par un Worker en échec : sculpté ici, par tranches
    if (!this.job && this.queue.length && !pool.dead && (this.away.size > 1 || this.send())) return; // deux corps en route : on attend, sans sculpter ici
    if (!this.job) { const [id, v, l = 0] = this.queue.shift() ?? []; if (!id || (l && this.distance === Infinity)) return; if (!ROSTER[id]) { species(id, v); return; } const s = model(id, v, false, true); if (l ? s.lods[l] : !s.draft) return; this.job = { s, l, g: s.m.slices(l) }; return; }
    const { s, l, g } = this.job, t = clock(), r = g.next(); timing.slice = Math.max(timing.slice ?? 0, clock() - t); if (!r.done) return; this.job = null; this.settle(s, l, r.value);
  }

  send() {
    const [id, v, l = 0] = this.queue[0]; if (!ROSTER[id] || (l && this.distance === Infinity)) return false; const s = model(id, v, false, true), k = `${id}.${v}.${l}`; this.queue.shift(); if ((l ? s.lods[l] : !s.draft) || this.away.has(k)) return true;
    this.away.add(k); pool.run('foe', { id, variant: v, level: l, clean: s.m.clean }, { rank: l ? 2 : 0 }).then(r => { if (!r) throw new Error('atelier absent'); return toGeometry(r); }).then(g => { if (this.gone) g.dispose(); else this.settle(s, l, g); }, () => { if (!this.gone) this.back.push({ s, l, g: s.m.slices(l) }); }).finally(() => this.away.delete(k)); return true;
  }
  settle(s, l, g) {
    if (l) { if (s.lods[l]) g.dispose(); else s.lods[l] = g; return; } if (!s.draft) { g.dispose(); return; }
    finish(s, g); for (const e of [...this.live.values(), ...this.corpses]) if (e.s === s && !e.lodOn) e.mesh.geometry = s.geometry;
  }
  // Gore coupé ou rendu en pleine partie : mêmes os, autre chair. Les corps présents passent d'abord par la forme légère, puis par la complète.
  recast() {
    taste.clean = !this.gore; this.job = null; this.queue = []; this.back = []; for (const p of this.gore ? [] : this.pieces.splice(0)) this.scene.remove(p.m); for (const e of [...this.live.values(), ...this.corpses]) this.redress(e);
  }
  redress(e) {
    if (!e.s?.m || e.plain || e.own?.make || e.s.m.clean === taste.clean) return; const v = Number(e.key.split('.')[1]), old = e.s, s = e.s = model(e.id, v, false, true); s.fit ??= old.fit; e.lodOn = 0; e.mesh.geometry = s.geometry; if (s.draft && !this.queue.some(q => q[0] === e.id && q[1] === v && !q[2])) this.queue.push([e.id, v, 0]);
  }

  // --- Création --------------------------------------------------------------------------------------
  // Un boss peut fournir tout son corps : make(horde, foe) renvoie au moins { holder }, avec en option free() ou reset().
  make(id, variant = 0, foe = null) {
    const own = BOSS_SPECIES[id], plain = !!ROSTER[id]?.plain && this.phobia[ROSTER[id].phobia], key = id + '.' + variant + (plain ? '~' : ''), free = this.pool[key]?.pop(); this.season(); if (free) { this.redress(free); free.reset?.(); return free; }
    if (own?.make) { const e = own.make(this, foe ?? { id, seed: 0.5, uid: -1, state: 'walk', t: 0 }); e.key ??= key; e.id ??= id; e.own = own; e.flinch ??= 0; return e; }
    if (!ROSTER[id]) return this.simple(id, variant, key, own);
    const S = ROSTER[id], s = model(id, variant, plain, true), r = rig(s.J), u = uniforms(), holder = new T.Group(), mesh = new T.SkinnedMesh(s.geometry, skinMaterial(u));
    if (s.draft && !this.queue.some(q => q[0] === id && q[1] === variant && !q[2])) this.queue.unshift([id, variant, 0]);
    mesh.add(r.root); mesh.bind(new T.Skeleton(r.list)); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; holder.add(mesh);
    mesh.onBeforeRender = (renderer, scene, camera) => { this.eye.setFromMatrixPosition(camera.matrixWorld); };
    const e = { key, id, S, s, own, plain, mesh, holder, b: r.bones, list: r.list, rootName: s.names[0], u, state: u.uState.value, rest: r.list[0].position.clone(), base: r.list.map(b => b.position.clone()), old: [], last: [], extras: {}, low: s.low, wavers: [], sacs: [] };
    for (const n of s.names) { const w = /^w(\d+)_(\d+)$/.exec(n); if (w) e.wavers.push({ b: r.bones[n], i: +w[1], j: +w[2], x: 0, z: 0 }); else if (/^sac/.test(n)) e.sacs.push({ b: r.bones[n], i: e.sacs.length }); }
    S.rig?.(e, this);
    e.reset = () => {
      r.list.forEach((b, i) => { b.rotation.set(0, 0, 0); b.scale.setScalar(1); b.position.copy(e.base[i]); }); holder.rotation.set(0, 0, 0); holder.visible = true; mesh.visible = true; mesh.geometry = e.s.geometry; mesh.castShadow = true; const q = Math.random();
      u.uState.value.set(0, 1, 0, q); u.uSign.value.set(0, 0, 0, 0); u.uMore.value.set(0, S.torn ?? 0.25 + q * 0.6, S.clean ? 0.15 : 0.8 + q * 0.4, 0); u.uStain.value.set(...stains(S, m => (q * m) % 1)); u.uEdge.value.setRGB(3, 0.5, 0.08); const l = 0.78 + ((q * 7.7) % 1) * 0.4, c = ((q * 5.3) % 1 - 0.5) * 0.16; u.uCloth.value.setRGB(l + c, l, l - c);
      e.flinch = 0; e.struck = null; e.springs = {}; e.fix = null; e.feet = null; e.warded = 0; e.wardAt = undefined; e.twist = e.buckle = 0; e.pvx = e.pvz = e.py = e.pvy = e.ph = undefined; e.flare = 1; e.mix = 1; e.mode = undefined; e.oldY = undefined; e.broken = {}; e.lodOn = 0; e.graft?.removeFromParent(); e.graft = null; e.grafted = undefined; for (const x of Object.values(e.extras)) x.visible = false; e.far = 0;
    };
    e.reset(); if (s.fit === undefined) { calibrate(e, (o, dt, t) => (BEASTS[S.kind] ?? human)(o, dt, t, this)); e.reset(); } return e;
  }
  simple(id, variant, key, own) {
    const s = species(id, variant), r = rig(s.J), state = new T.Vector4(0, 1, 0, Math.random()), mesh = new T.SkinnedMesh(s.geometry, flesh(s.eye, s.u, s.eyeColor, state)), holder = new T.Group();
    mesh.add(r.root); mesh.bind(new T.Skeleton(r.list)); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; holder.add(mesh); const rest = r.bones.hips.position.clone();
    const e = { key, id, s, own, mesh, holder, b: r.bones, list: r.list, rootName: 'hips', state, rest, old: [], last: [], wavers: [], sacs: [], simple: true, low: 0.13 * s.u, S: { gait: { heavy: 1, amp: 0.5, reach: 0.1 }, kind: 'heavy' } };
    if (id === 'B001') cellAxe(e); e.reset = () => { for (const b of r.list) { b.rotation.set(0, 0, 0); b.scale.setScalar(1); } r.bones.hips.position.copy(rest); holder.rotation.set(0, 0, 0); state.set(0, 1, 0, Math.random()); e.flinch = 0; }; e.reset(); return e;
  }

  spawn(foe) {
    const n = count(foe.id), e = this.make(foe.id, Math.floor((foe.seed ?? 0) * n) % n, foe); e.foe = foe; e.walk = (foe.seed ?? 0) * 20; e.lx = foe.x; e.lz = foe.z; e.vx = e.vz = 0; e.speed = 0; e.settled = false;
    if (e.s) { e.size = SHAPES[foe.id].h / e.s.h * (e.S?.exact ? 1 : 0.98 + (foe.seed ?? 0) * 0.05); this.resize(e); if (!e.simple) this.pose(e, 0, 0); }
    this.scene.add(e.holder); this.live.set(foe.uid, e); return e;
  }
  resize(e) { const f = e.foe, k = e.size * (f.scale ?? 1) * (e.simple ? 1 : fitSize(e)), big = f.mutation === 'MUT02', w = big ? 1.31 : Math.min(1.4, f.bulk ?? 1); e.holder.scale.set(k * w, k * (big ? 1.08 : 1), k * w); }

  // --- Image par image ---------------------------------------------------------------------------------
  // Un boss reçoit la horde en dernier : horde.poseHuman(e, dt, t) applique la marche commune.
  pose(e, dt, t) {
    if (e.own?.pose) { e.own.pose(e, dt, t, this); return; }
    if (e.simple) { this.poseHuman(e, dt, t); if (e.id === 'B001') poseExecutioner(e, t); return; }
    const f = e.foe, S = e.S; this.motion(e, dt, t); if (f.scale !== undefined || f.mutation || f.crawl || f.bulk) this.resize(e);
    const frozen = f.stun > 0 && !f.boss, still = f.state === 'still'; e.flare = still ? 0.4 : 1; if (!still && !(frozen && f.slow > 0)) { (BEASTS[S.kind] ?? human)(e, frozen ? dt * 0.1 : dt, frozen ? e.tick ?? t : t, this); fitPose(e); if (!frozen) e.tick = t; if (f.state !== 'blink') blend(e, dt); if (!e.plain) weight(e, dt); aim(e, dt, true); }
    this.parts(e); S.pose?.(e, dt, t, this);
    if (S.noShadow) this.shade(e, f.state === 'disguise');
    const y = f.y ?? 0; e.holder.position.set(f.x + (frozen ? Math.sin(t * 70) * 0.012 : 0), y, f.z); e.holder.rotation.y = f.heading + (turned(e) ? Math.PI : 0); if (f.state === 'burrow' || f.state === 'swim') this.trail(e, t, y); else for (const n in e.extras) if (n === 'mound' || n === 'ripple') e.extras[n].visible = n === 'mound' && f.state === 'rise' && f.t < 2;
    if (f.state === 'rise' && S.earth) this.trail(e, t, y);
    if (!e.plain && !still && !frozen) { plant(e, dt); aim(e, dt, false); }
    e.mesh.visible = S.cloak || !f.hidden; signs(e, dt, t, this);
    e.far = this.eye.distanceTo(e.holder.position); this.detail(e);
  }
  // Ombre fausse du Mimic : la caisse n'en a pas, le sol montre la silhouette debout de ce qu'elle cache.
  shade(e, on) {
    let m = e.extras.shade; if (!m) { if (!on) return; m = e.extras.shade = new T.Mesh(model('Z001', 0, false, true).geometry, (this.unseen ??= new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }))); m.castShadow = true; m.rotation.y = 0.35; e.holder.add(m); }
    m.visible = on; if (on) { const g = model('Z001', 0, false, true).geometry; if (m.geometry !== g) m.geometry = g; }
  }
  // Choix du niveau selon la distance, avec une marge pour ne pas osciller. Un niveau absent est mis en file, jamais construit sur place.
  detail(e) {
    if (e.simple || !e.s?.m) return; const d = e.far / Math.max(1, e.size), D = this.distance, at = e.lodOn || 0, n = d > D * 2.3 * (at > 1 ? 0.92 : 1.05) ? 2 : d > D * (at > 0 ? 0.92 : 1.05) ? 1 : 0; if (n === at) return;
    if (n && !e.s.lods[n]) { if (e.plain) e.s.lods[n] = e.s.geometry; else { const v = Number(e.key.split('.')[1]); if (!this.queue.some(q => q[0] === e.id && q[1] === v && q[2] === n)) this.queue.push([e.id, v, n]); return; } }
    e.lodOn = n; e.mesh.geometry = n ? e.s.lods[n] : e.s.geometry;
  }
  motion(e, dt, t) {
    const f = e.foe, dx = f.x - e.lx, dz = f.z - e.lz, move = Math.hypot(dx, dz); e.lx = f.x; e.lz = f.z; if (dt > 0) { const k = Math.min(1, dt * 8); e.vx += (dx / dt - e.vx) * k; e.vz += (dz / dt - e.vz) * k; e.speed += (move / dt - e.speed) * k; }
    const g = e.S.gait, stride = (g.stride ?? (g.run ? 1.75 : 1.02)) * (e.size ?? 1); e.walk += Math.min(move, 1.5) / stride * Math.PI; e.flinch = Math.max(0, e.flinch - dt * 5);
  }
  poseHuman(e, dt, t) { if (e.lx === undefined) { e.lx = e.foe.x; e.lz = e.foe.z; e.vx = e.vz = e.speed = 0; e.walk ??= 0; e.flinch ??= 0; } e.size ??= 1; this.motion(e, dt, t); human(e, dt, t); const f = e.foe; e.holder.position.set(f.x, f.y ?? 0, f.z); e.holder.visible = !f.hidden; e.holder.rotation.y = f.heading; e.state.x += ((f.slow > 0 ? 1 : 0) - e.state.x) * Math.min(1, dt * 7); if (e.simple) e.state.y = e.flare ?? 1; }
  // Sillon de terre d'un fouisseur, remous d'un nageur : au niveau du sol, quelle que soit la profondeur du corps.
  trail(e, t, y) {
    const swim = e.foe.state === 'swim', n = swim ? 'ripple' : 'mound'; let m = e.extras[n]; if (!m) { m = e.extras[n] = swim ? ripple() : new T.Mesh(moundGeometry(), this.pieceMaterial); if (!swim) m.castShadow = m.receiveShadow = true; e.holder.add(m); }
    m.visible = true; m.position.set(0, (0.03 - y) / e.holder.scale.y, 0); if (swim) m.userData.mat.uniforms.uT.value = t; else { m.scale.setScalar((e.foe.r ?? 0.4) / 0.42 / e.size * (1 + Math.sin(t * 13) * 0.05)); m.position.y += Math.sin(t * 17) * 0.02; if (e.speed > 0.3 && Math.random() < 0.3) puff(this, false, 'smoke', e.foe.x + rnd(0.4), 0.15, e.foe.z + rnd(0.4), { vx: rnd(1), vy: 1 + Math.random(), vz: rnd(1), g: 4, life: 0.7, s0: 0.1, s1: 0.45, a: 0.5, r: 0.16, gr: 0.11, b: 0.07 }); }
  }
  // Os réduits à rien : membres perdus, plaques brisées, points faibles crevés.
  parts(e) {
    const f = e.foe, b = e.b, S = e.S, gone = (n, off) => { if (!off || e.broken[n] || !b[n]) return; e.broken[n] = 1; b[n].scale.setScalar(0.001); };
    if (f.lostArm) gone(f.side < 0 ? 'armL' : 'armR', true); if (f.crawl && !S.gait.always) { f.lostLeg ??= f.side; gone(f.lostLeg < 0 ? 'shinL' : 'shinR', true); }
    for (const [key, bone] of Object.entries(S.plates ?? {})) { const v = f[key]; if (v > 0) (e.had ??= {})[key + f.uid] = true; else if (e.had?.[key + f.uid] && !e.broken[bone]) { this.piece(e, bone, { x: rnd(1), z: 1 }); gone(bone, true); } }
    for (const l of [f.parts, f.weak]) if (l) for (const p of l) if (p.off) { const name = this.boneOf(e, p.id, p.x); for (const n of [name].flat()) if (n) gone(n, true); }
  }
  // Os d'une partie nommée par la simulation.
  boneOf(e, id, x = 0) { const S = e.S; if (S.partBones && id in S.partBones) return S.partBones[id]; const m = id.replace(/[LR](?=\d*$)/, c => SWAP[c]); return /^(arm|leg|wing|head)/.test(m) && e.b[m] ? m : null; }

  flinch(foe, d, zone, p) { const e = this.live.get(foe.uid); if (!e) return; if (p) e.struck = { x: p.x - foe.x, y: p.y - (foe.y ?? 0), z: p.z - foe.z, dx: d?.x ?? 0, dz: d?.z ?? -1 }; if (e.own?.flinch) { e.own.flinch(e, d); return; } e.flinch = Math.min(1, (e.flinch ?? 0) + (foe.max > 500 ? 0.1 : 0.4)); e.flinchSide = Math.sign(d?.x || foe.seed - 0.5); if (!e.simple) strike(e, d, zone, p, foe.max > 500 ? 0.5 : 1); }

  sever(foe, limb, dir) {
    const e = this.live.get(foe.uid); if (!e || !e.s) return;
    if (limb === 'arm' || limb === 'leg') { if (limb === 'leg') foe.lostLeg = foe.side; this.piece(e, (limb === 'leg' ? 'shin' : 'arm') + (foe.side < 0 ? 'L' : 'R'), dir); return; }
    for (const n of [this.boneOf(e, limb)].flat()) if (n && !e.broken?.[n]) this.piece(e, n, dir);
  }
  // Détache un os et sa descendance : morceau du même maillage, jamais une nouvelle forme.
  piece(e, name, dir, force = 1) {
    const s = e.s, bone = e.b?.[name]; if (!s?.J?.[name] || !bone || bone.scale.x < 0.5) return; const at = bone.getWorldPosition(new T.Vector3());
    if (!this.gore && !/plate|helm|shield|shell|tank/.test(name)) { this.sparkle(at); return; }
    s.kids ??= Object.fromEntries(s.names.map(n => [n, s.names.filter(c => { for (let p = c; p; p = s.J[p][0]) if (p === n) return true; return false; })])); const g = (s.limbs[name] ??= cutOut(s.lods?.[1] ?? s.geometry, s.names, s.kids[name])); if (!g.index?.count) return;
    const m = new T.Mesh(g, this.pieceMaterial), pivot = new T.Group(); m.position.set(...s.J[name].slice(1)).negate(); m.castShadow = true; pivot.add(m); pivot.position.copy(at); pivot.scale.copy(e.holder.scale); pivot.quaternion.copy(e.holder.quaternion); this.scene.add(pivot);
    this.pieces.push({ m: pivot, v: new T.Vector3(((dir?.x ?? 0) * 2.5 + rnd(2)) * force, (2.5 + Math.random() * 2.5) * force, ((dir?.z ?? -1) * 2.5 + rnd(1.5)) * force), spin: new T.Vector3(rnd(6), rnd(4), rnd(6)), life: 9, drip: 0, dry: /plate|helm|shield|shell|tank/.test(name) });
    if (this.pieces.length > [60, 110, 180][this.quality]) this.scene.remove(this.pieces.shift().m);
  }
  // Gore réduit : une gerbe claire remplace le membre.
  sparkle(p, n = 12) { for (let i = 0; i < n; i++) puff(this, true, 'spark', p.x, p.y, p.z, { vx: rnd(1.6), vy: 0.6 + Math.random() * 1.8, vz: rnd(1.6), g: 1.2, drag: 1, life: 0.7 + Math.random() * 0.4, s0: 0.055, s1: 0.015, r: 1.5, gr: 1, b: 1.25 }); }

  // --- Morts -----------------------------------------------------------------------------------------------
  die(foe, dir, zone, burn) {
    const e = this.live.get(foe.uid); if (!e) return; this.live.delete(foe.uid); e.dir = dir ?? { x: 0, z: -1 }; e.t = 0; e.over = false; e.burn = burn; this.corpses.push(e); while (this.corpses.length > this.maxCorpses) this.release(this.corpses.shift());
    if (e.own?.die) return;
    if (!this.gore && !e.simple) { e.burn = true; e.u.uEdge.value.setRGB(1.5, 1, 1.3); this.sparkle(e.holder.position.clone().setY(1), 16); }
    const S = e.S, kinds = S.deaths ?? DEATHS[S.kind] ?? DEATHS.human, crawled = foe.crawl || S.gait.always === 'crawl' || foe.state === 'sleep'; e.kindOfDeath = crawled ? 'front' : kinds[Math.floor(Math.random() * kinds.length)]; e.turn = rnd(1); e.state.y = 0; if (e.u) { e.u.uMore.value.x = 0; e.mesh.castShadow = true; e.mesh.visible = true; } for (const n in e.extras) e.extras[n].visible = false;
    const cold = foe.slow > 0 && Math.random() < 0.6 && !foe.boss, way = e.plain ? null : S.death ?? (cold ? 'shatter' : null), names = e.s.names, torn = ['armL', 'armR', 'shinL', 'shinR', 'legFL', 'legFR', 'legBL', 'legBR', 'wingL', 'wingR'].filter(n => e.b[n] && e.b[n].scale.x > 0.5);
    if (this.gore && !burn) {
      if (way === 'burst' || way === 'shatter') { for (const n of [...torn, ...(e.b.head ? ['head'] : [])]) this.piece(e, n, { x: rnd(1), z: rnd(1) }, way === 'burst' ? 1.7 : 1); e.over = way === 'burst'; for (const n of [...torn, 'head']) e.b[n]?.scale.setScalar(0.001); }
      else if (zone === 'head' && e.b.head && !foe.boss && !S.keepHead) { e.b.head.scale.setScalar(0.001); if (Math.random() < 0.35) puff(this, false, 'blood', e.holder.position.x, foe.h * 0.9, e.holder.position.z, { vy: 3, g: 9, life: 0.8, s0: 0.3, s1: 0.2, r: 0.13, gr: 0.004, b: 0.006 }); }
      else if (Math.random() > 0.55 && torn.length) {
        // Points d'attache d'un humanoïde : épaules, coudes, poignets, genoux, chevilles. Une jambe ou un bras déjà parti ne se recoupe pas.
        const whole = n => e.b[n]?.scale.x > 0.5 && !['arm', 'fore', 'leg', 'shin'].some(k => e.b[k + n.at(-1)]?.scale.x < 0.5), fine = ['foreL', 'foreR', 'handL', 'handR', 'footL', 'footR'].filter(whole), cuts = [...torn.filter(n => !/^(arm|shin)[LR]$/.test(n) || whole(n)), ...fine]; if (cuts.length) { const n = cuts[Math.floor(Math.random() * cuts.length)]; this.piece(e, n, dir); e.b[n].scale.setScalar(0.001); }
      }
    }
    if (way === 'shatter') { this.shards(e, S.shard ?? 0x9fdcf5, 16); e.over = true; } if (way === 'burst') this.shards(e, 0x6a1c1c, 12, true); if (way === 'sand') { e.burn = true; e.u.uEdge.value.setRGB(0.5, 0.36, 0.18); } if (way === 'ash') e.burn = true;
    e.start = {}; for (const n of names) e.start[n] = e.b[n].rotation.clone(); e.y0 = e.list[0].position.y; e.ground = foe.y ?? 0; e.flop = Object.fromEntries(names.map(n => [n, [rnd(0.55), rnd(0.3), rnd(0.55)]])); for (const n of ['shield', 'helm']) if (S.plates && Object.values(S.plates).includes(n) && e.b[n]?.scale.x > 0.5 && Math.random() < 0.7) { this.piece(e, n, { x: rnd(1), z: 1 }, 0.7); e.b[n].scale.setScalar(0.001); }
  }
  // Éclats : glace, cristal ou lambeaux, formes communes.
  shards(e, color, n, soft) {
    const f = e.foe, h = (f.h ?? 1.8) * e.holder.scale.y / (e.size || 1); this.shardGeo ??= {}; const g = (this.shardGeo[color] ??= paint(soft ? new T.IcosahedronGeometry(0.1, 1) : new T.OctahedronGeometry(0.13), color, soft));
    for (let i = 0; i < n; i++) { const m = new T.Mesh(g, this.pieceMaterial), k = (0.5 + Math.random()) * h / 1.8; m.scale.set(k * (0.6 + Math.random() * 0.6), k * (soft ? 0.7 : 1.4), k * 0.8); m.position.set(f.x + rnd(0.3), 0.2 + Math.random() * h * 0.9, f.z + rnd(0.3)); m.castShadow = true;
      const hit = !soft && e.struck, v = new T.Vector3(rnd(3.5), 1.5 + Math.random() * 3.5, rnd(3.5)); if (hit) breakAt(m, v, hit, f, h); this.scene.add(m); this.pieces.push({ m, v, spin: new T.Vector3(rnd(8), rnd(8), rnd(8)), life: 3 + Math.random() * 3, drip: 0, dry: !soft }); }
    if (!soft) { const p = e.struck; this.fx.ice?.(p ? { x: f.x + p.x, y: p.y, z: f.z + p.z } : { x: f.x, y: h * 0.5, z: f.z }, 14); }
  }
  release(e) { this.scene.remove(e.holder); if (e.free) { e.free(); return; } (this.pool[e.key] ??= []).push(e); }

  season() { if (taste.clean === !!this.gore) this.recast(); }
  update(dt, t) {
    this.season();
    shared.uHorde.value.x = this.gore ? 1 : 0; shared.uHorde.value.y = this.calm ? 0 : 1; this.step(); this.links.begin();
    for (const e of this.live.values()) this.pose(e, dt, t);
    for (const e of this.live.values()) this.tie(e, t);
    for (const e of this.corpses) {
      e.t += dt; if (e.own?.die) { if (e.own.die(e, dt, this) === true) e.over = true; continue; }
      if (!e.settled) { (BEASTS[e.S.kind]?.fall ?? fall)(e, dt); if (e.ground) { e.holder.position.y = Math.max(0, e.ground - 6 * e.t * e.t); if (e.ground < 0) e.holder.position.y = Math.min(0, e.ground + e.t * 2); } if (e.t > 2.6) e.settled = true; }
      if (e.S.husks && e.t > 0.4) e.S.husks(e, dt, this);
      const life = [14, 20, 28][this.quality]; if (e.burn) e.state.z = Math.min(1, e.t / 1.6); else if (e.t > life && e.id !== 'B001') e.holder.position.y -= dt * 0.12;
      if (e.settled && !e.simple && e.mesh) { e.far = this.eye.distanceTo(e.holder.position) * 1.3; this.detail(e); }
    }
    this.corpses = this.corpses.filter(e => { const gone = e.over || (!e.own?.die && ((e.burn && e.t > 1.7) || e.holder.position.y < -0.5)); if (gone) this.release(e); return !gone; });
    for (const p of this.pieces) {
      p.life -= dt; if (p.life < 0.7) p.m.position.y -= dt * 0.25; else {
        p.v.y -= 11 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += p.spin.x * dt; p.m.rotation.y += p.spin.y * dt; p.m.rotation.z += p.spin.z * dt; if (!p.dry && this.gore && p.v.lengthSq() > 4 && (p.drip -= dt) < 0) { p.drip = 0.04; this.fx.drip?.(p.m.position); }
        if (p.m.position.y < 0.09) { p.m.position.y = 0.09; p.v.y = Math.abs(p.v.y) * 0.28; p.v.x *= 0.6; p.v.z *= 0.6; p.spin.multiplyScalar(0.45); }
      }
    }
    this.pieces = this.pieces.filter(p => p.life > 0 || (this.scene.remove(p.m), false));
  }
  // Chaîne des Prisoners, cordon des Symbiotes : un seul dessin par paire.
  tie(e, t) {
    const f = e.foe, o = f.link && this.live.get(f.link.uid ?? f.link); if (!o || !e.S?.tie || e.foe.uid > o.foe.uid && o.foe.link) return; const chain = e.S.tie === 'chain', y = (n, q) => (n.foe.y ?? 0) + (n.foe.h ?? 1.8) * q;
    this.links.hang(chain ? this.links.chain : this.links.cord, new T.Vector3(f.x, y(e, chain ? 0.4 : 0.6), f.z), new T.Vector3(o.foe.x, y(o, chain ? 0.4 : 0.6), o.foe.z), t, chain ? 0.45 : 0.25);
  }
  clear() { for (const e of [...this.live.values(), ...this.corpses]) this.release(e); this.live.clear(); this.corpses = []; for (const p of this.pieces) this.scene.remove(p.m); this.pieces = []; this.links.begin(); }
  dispose() { this.gone = true; this.job = null; this.queue = []; this.clear(); for (const l of Object.values(this.pool)) for (const e of l) { e.mesh?.material?.dispose(); e.mesh?.skeleton?.dispose(); } this.pool = {}; this.links.dispose(); this.pieceMaterial.dispose(); for (const g of Object.values(this.shardGeo ?? {})) g.dispose(); for (const s of models.values()) { s.geometry.dispose(); for (const g of s.lods ?? []) g?.dispose(); for (const g of Object.values(s.limbs)) g.dispose(); } models.clear(); }
}
// Statue gelée : là où la balle entre, de petits éclats partent vite dans le sens du tir ; plus loin, de gros blocs s'affaissent sur place.
export function breakAt(m, v, hit, f, h) {
  const dx = m.position.x - f.x - hit.x, dy = m.position.y - hit.y, dz = m.position.z - f.z - hit.z, l = Math.hypot(dx, dy, dz) || 1, near = Math.exp(-l * 2.6 / Math.max(1, h)), out = 1.5 + 5.5 * near;
  v.set(dx / l * out + hit.dx * 7 * near + rnd(0.5), dy / l * out * 0.8 + 0.4 + 2.4 * near, dz / l * out + hit.dz * 7 * near + rnd(0.5)); m.scale.multiplyScalar(1.45 - 0.85 * near);
}
function paint(g, color, soft) { const n = g.attributes.position.count, c = new T.Color(color), col = new Float32Array(n * 3), mat = new Float32Array(n * 4); for (let i = 0; i < n; i++) { c.toArray(col, i * 3); mat.set(soft ? [0, 0, 0, 1] : [0.12, 0, 0.5, 1], i * 4); } g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('aMat', new T.BufferAttribute(mat, 4)); return g; }
