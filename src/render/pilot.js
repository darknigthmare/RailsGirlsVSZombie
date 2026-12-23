// Les pilotes : corps, visage, coiffure et tenue construits en code.
// dress(héroïne, costume, { hair, level, colors }) ; expression(nom | null) ; pose(nom | null) ; look(point | null) ; talk(secondes) ; wear(0..4) ; victory() ; defeat() ; update(dt, t, {...}) ; dispose().
// change(…) : comme dress, mais coud dans un Worker sans figer l'image et rend une promesse ; prepare(héroïne, costume, { hair, level }) coud d'avance ; ready(…) dit si c'est prêt.
import * as T from 'three';
import { G } from './env.js';
import { fitOf, outfit as sewOutfit, hair as sewHair, head as sewHead } from './pilots/bench.js';
import { pool } from './workers/pool.js';
import { HEROES, EXPRESSIONS, MANNERS } from './pilots/heroes.js';
import { Rig, Strands, quat } from './pilots/rig.js';
import { clothMaterial, clothLine, faceMaterial, hairMaterial, plainLine } from './pilots/shader.js';
import { HAIR } from './pilots/hair.js';
import { POSES } from './pilots/poses.js';
import { arch } from './pilots/pieces.js';
import { COSTUMES, OUTFITS, LEVELS, palette, resolve } from './pilots/outfit.js';
import { buildProp, stool } from './pilots/props.js';

export { COSTUMES, OUTFITS, LEVELS, HAIR, EXPRESSIONS, POSES, HEROES as LOOKS };
const vec = (...a) => new T.Vector4(...a), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), D = Math.PI / 180;
const BOUNCE = [0.15, 0.5, 1, 1.7], FLOW = [0.7, 1, 1, 1.25];

// Réserve bornée de géométries partagées : on garde les dernières, on libère celles que personne ne porte.
class Store {
  constructor(max) { this.max = max; this.map = new Map(); }
  take(key, make) { let e = this.map.get(key); if (e) this.map.delete(key); else e = { value: make(), users: 0 }; this.map.set(key, e); e.users++; this.trim(); return e.value; }
  // Range une pièce préparée d'avance, sans porteur.
  keep(key, make) { if (!this.map.has(key)) { this.map.set(key, { value: make(), users: 0 }); this.trim(); } }
  drop(key) { const e = this.map.get(key); if (e) { e.users--; this.trim(); } }
  trim() { if (this.map.size <= this.max) return; for (const [k, e] of this.map) { if (e.users > 0) continue; (e.value.geo ?? e.value).dispose(); this.map.delete(k); if (this.map.size <= this.max) return; } }
}
const outfits = new Store(8), hairs = new Store(10), heads = new Store(20), props = new Store(6);
export const cacheSize = () => outfits.map.size + hairs.map.size + heads.map.size + props.map.size;

const toGeo = ({ attributes, index }) => { const g = new T.BufferGeometry(); for (const [n, a] of Object.entries(attributes)) g.setAttribute(n, new T.BufferAttribute(a.array, a.size)); g.setIndex(new T.BufferAttribute(index, 1)); return g; }, put = r => ({ ...r, geo: toGeo(r.geo) });
const keysOf = (hero, costume, { hair, level } = {}) => { if (!HEROES[hero]) hero = 'Ashley'; const w = resolve(hero, costume, level), cut = HAIR[hair] ? hair : HEROES[hero].cut; return { hero, id: w.id, level: w.level, cut, outfit: `${hero}|${w.id}|${w.level}` }; };

// Préparation en tâche de fond : coud dans un Worker ce qui manque, puis le range. ready() dit si dress() sera immédiat.
const going = new Map(); let warm = null;
// Met l'établi du Worker en route (corps de base, patrons) ; un seul départ, promesse de fin. Appelé dès l'écran titre par ui/look.js, sinon à la première tenue. Sans Worker, rien à préparer.
export const warmUp = () => (warm ??= pool.dead ? Promise.resolve(false) : pool.run('pilot', { warm: 1 }, { rank: 1 }).then(() => true, () => false));
export function ready(hero, costume, o) { const k = keysOf(hero, costume, o), e = outfits.map.get(k.outfit); return !!e && hairs.map.has(`${k.cut}|${e.value.hat ?? ''}`) && heads.map.has(k.hero); }
export function prepare(hero, costume, o = {}, rank = 1) {
  if (ready(hero, costume, o)) return Promise.resolve(true); const k = keysOf(hero, costume, o), id = `${k.outfit}|${k.cut}`; let p = going.get(id); if (p) return p;
  const e = outfits.map.get(k.outfit), need = { outfit: !e, hair: !e || !hairs.map.has(`${k.cut}|${e.value.hat ?? ''}`), head: !heads.map.has(k.hero) };
  p = pool.run('pilot', { hero: k.hero, id: k.id, level: k.level, cut: k.cut, need, hat: e?.value.hat }, { rank }).then(r => { const hat = r.outfit ? r.outfit.hat : e.value.hat; if (r.head) heads.keep(k.hero, () => put(r.head)); if (r.hair) hairs.keep(`${k.cut}|${hat ?? ''}`, () => put(r.hair)); if (r.outfit) outfits.keep(k.outfit, () => put(r.outfit)); return true; }, () => false).finally(() => going.delete(id));
  going.set(id, p); return p;
}
const pack = x => [x.o[0], x.s, x.a, x.p, x.o[1], x.s, x.a, x.p, ...x.g, x.r, x.l, ...x.b, ...x.b, ...x.m, ...x.x];

export class Pilot {
  constructor(scene) {
    this.scene = scene; this.root = new T.Group(); this.model = new T.Group(); this.model.rotation.y = Math.PI; this.root.add(this.model); scene.add(this.root); this.motion = 1; this.physics = 1; this.size = new T.Vector2(); this.level = 2; this.worn = null; this.damage = 0;
    this.st = { cloth: vec(0, 0, 0, 1), wear: { value: 0 }, px: { value: 0.0009 }, glow: { value: 1 }, skinShade: { value: new T.Color() }, hang: { value: Array.from({ length: 64 }, () => new T.Vector3()) }, blow: { value: 1 } };
    this.col = Array.from({ length: 12 }, () => new T.Color());
    const c = () => ({ value: new T.Color() }), v = () => ({ value: vec() }); this.face = { uE: { value: Array.from({ length: 7 }, () => vec()) }, uEye: { value: Array.from({ length: 4 }, () => vec()) }, uTrait: { value: Array.from({ length: 4 }, () => vec()) }, uIris: c(), uIris2: c(), uLash: c(), uBrow: c(), uLip: c(), uShade: c(), uMake: v(), uSkin: c(), uTint: c(), uBang: v(), uMark: v() }; this.uh = { uHair: c(), uHair2: c(), uHair3: c(), uScalp: c(), uHairK: v() };
    this.mat = { cloth: clothMaterial(this.col, this.st), line: clothLine(this.col, this.st), face: faceMaterial(this.face, this.st), faceLine: plainLine(this.face, this.st), hair: hairMaterial(this.uh, this.st), hairLine: plainLine(this.uh, this.st, true) };
    this.keys = {}; this.expr = pack(EXPRESSIONS.Neutre); this.to = this.expr.slice(); this.blinkAt = 1.4; this.blinkT = 9; this.seed = Math.random() * 50; this.talkFor = 0; this.voice = 0; this.lean = 0; this.kick = 0; this.gaze = [0, 0]; this.turn = [0, 0];
    this.bust = [0, 1].map(() => ({ p: new T.Vector3(), v: new T.Vector3() })); this.sway = { p: new T.Vector3(), v: new T.Vector3() }; this.was = null; this.speed = new T.Vector3(); this.tmp = [new T.Vector3(), new T.Vector3(), new T.Vector3(), new T.Quaternion(), new T.Quaternion()];
  }

  dress(hero, costume, { hair, level, colors } = {}) {
    const want = keysOf(hero, costume, { hair, level }), h = HEROES[hero = want.hero], fresh = hero !== this.hero, cut = want.cut; this.hero = hero; this.costume = want.id; this.level = want.level; this.options = { hair, colors }; this.wish = null;
    const fit = fresh ? this.fit = fitOf(hero) : this.fit, old = { ...this.keys }, kO = want.outfit;
    const out = outfits.take(kO, () => put(sewOutfit(want))), kH = `${cut}|${out.hat ?? ''}`, H = hairs.take(kH, () => put(sewHair({ cut, hat: out.hat }))), headGeo = heads.take(hero, () => put(sewHead({ hero }))).geo;
    this.skirt = out.skirt; this.keys = { outfit: kO, hair: kH, head: hero };
    if (fresh) {
      this.clearBody(); const rig = this.rig = new Rig(fit); this.skeleton = new T.Skeleton(rig.list, rig.list.map(b => new T.Matrix4().makeTranslation(-rig.rest[b.name].x, -rig.rest[b.name].y, -rig.rest[b.name].z)));
      const skin = (geo, m, shadow) => { const o = new T.SkinnedMesh(geo, m); o.bind(this.skeleton, new T.Matrix4()); o.frustumCulled = false; o.castShadow = shadow; this.model.add(o); return o; }; this.body = skin(out.geo, this.mat.cloth, true); this.outline = skin(out.geo, this.mat.line, false); this.outline.onBeforeRender = (r, s, c) => { const t = r.getRenderTarget(), h = t ? t.height : r.getDrawingBufferSize(this.size).y; this.st.px.value = 2 / (c.projectionMatrix.elements[5] * Math.max(200, h)); }; this.model.add(rig.root); this.skin = skin;
      this.head = new T.Group(); this.head.scale.setScalar(fit.head); this.head.position.set(0, -1.478 * fit.head, 0.004 * fit.head); rig.b.head.add(this.head); const add = (geo, m, shadow) => { const o = new T.Mesh(geo, m); o.castShadow = shadow; o.frustumCulled = false; this.head.add(o); return o; };
      this.mHead = add(headGeo, this.mat.face, true); this.mHeadLine = add(headGeo, this.mat.faceLine, false); this.mHair = add(H.geo, this.mat.hair, true); this.mHairLine = add(H.geo, this.mat.hairLine, false); this.shown = null;
    } else { this.body.geometry = this.outline.geometry = out.geo; this.mHair.geometry = this.mHairLine.geometry = H.geo; }
    warmUp();
    if (old.outfit) { outfits.drop(old.outfit); hairs.drop(old.hair); heads.drop(old.head); }
    if (this.hairKey !== kH || fresh) { this.hairKey = kH; for (const o of this.st.hang.value) o.set(0, 0, 0); this.strands = new Strands(H.chains, this.st.hang); }
    this.paint(h, palette(want.id, hero, colors), H);
    const J = fit.joints.footL, f = arch(out.heel.h), a = J[1] * Math.cos(f) + (0.085 * fit.S - J[2]) * Math.sin(f) + out.heel.th; this.heel = { lift: Math.max(0, a - J[1]), ankle: Math.max(a, J[1]), pitch: f / D }; this.shown = null; if (fresh) { this.was = null; this.snap = true; } return this;
  }
  // Changement sans à-coup : l'image reste fluide, l'ancienne tenue tient jusqu'à ce que la nouvelle soit cousue. Le dernier appel gagne. Rend une promesse.
  async change(hero, costume, o = {}) {
    if (!this.rig || ready(hero, costume, o)) return this.dress(hero, costume, o); const wish = this.wish = {}; await prepare(hero, costume, o, 0); if (this.wish !== wish || this.gone) return this; this.dress(hero, costume, o); return this.asked === 'Victoire' ? this.pose('Victoire') : this;
  }
  paint(h, col, H) {
    const { face: f, uh, st } = this, e = h.eye; col.forEach((c, i) => this.col[i].set(c)); st.skinShade.value.setRGB(...h.shade); const E = f.uEye.value; E[0].set(e.cx + 0.4, e.cy - 2.4, e.tilt, e.w * 1.31); E[1].set(e.up * 1.50, e.lo * 1.36, e.pk, e.lash * 1.15); E[2].set(e.rx * 1.66, e.ry * 1.66, 0.2, h.mouth[1] * 1.12); E[3].set(34.5, 19.5, h.brow[0] + e.up * 0.56 + 1.4, h.brow[1]);
    const F = h.f, X = h.t ?? {}; f.uTrait.value[0].set(X.fold ?? 2.6, X.hood ?? 0, X.low ?? 0, X.age ?? 0); f.uTrait.value[1].set(30.5 + (F.noseY ?? 0) * 1000 + (F.tipUp ?? 0) * 2, F.noseW ?? 1, X.bridge ?? 0.5, F.tipUp ?? 0); f.uTrait.value[2].set(1.9 + (F.mouthY ?? 0.0035) * 1000, X.bow ?? 0.6, X.corner ?? 0, X.lower ?? 1); f.uTrait.value[3].set(X.arch ?? 0, X.tail ?? 0, Math.min(1, (X.fill ?? 0.7) + 0.2), F.hollow ?? 0);
    f.uIris.value.set(h.iris[0]); f.uIris2.value.set(h.iris[1]); f.uLash.value.set(h.lash); f.uBrow.value.set(h.brow[3]); f.uLip.value.set(h.lip); f.uShade.value.set(h.lip).multiplyScalar(0.55); f.uMake.value.set(h.make[0] * 0.55, h.make[1] * 0.75, h.mouth[0], h.brow[2] * 1.18); f.uSkin.value.set(h.skin); f.uTint.value.set(h.skin); f.uBang.value.set(H.line, 0, 0.0035, 210); const m = h.mark ?? [0]; f.uMark.value.set(m[0], m[1] ?? 0, m[2] ?? 0, m[3] ?? 0);
    uh.uHair.value.set(h.hair[0]); uh.uHair2.value.set(h.hair[1]); uh.uHair3.value.set(h.hair[2]); uh.uScalp.value.set(h.skin); uh.uHairK.value.set(h.fade[0], h.fade[1], H.holo || (H.energy ? 2 : 0), (H.energy ?? 0) * 0.5);
  }

  // Mimiques. null rend la main au comportement naturel.
  expression(name) { this.wanted = EXPRESSIONS[name] ? name : null; return this; }
  pose(name) { this.asked = name; if (name === 'Victoire') name = MANNERS[this.hero]?.[0]; this.posed = POSES[name] ? name : null; return this; }
  victory() { this.pose('Victoire'); return this.expression(MANNERS[this.hero]?.[1]); }
  // Défaite : version couverte de la tenue, posture fermée, aucun mouvement appuyé.
  defeat() { if (this.level) this.dress(this.hero, this.costume, { ...this.options, level: 0 }); return this.pose('Défaite').expression('Épuisement'); }
  look(point) { this.target = point ? new T.Vector3(point.x, point.y, point.z) : null; return this; }
  talk(seconds = 2) { this.talkFor = Math.max(0, seconds); return this; }
  // Usure : 0 neuve, 1 poussière, 2 rayures, 3 plaques fendues, 4 très abîmée. Sans valeur : suit pilot.damage (0..1). Le corps reste intact et couvert.
  wear(n) { this.worn = n === undefined || n === null ? null : clamp(Number(n) || 0, 0, 4); this.st.wear.value = this.worn ?? clamp(this.damage ?? 0, 0, 1) * 4; return this; }

  prop(name, seat) {
    if (this.propName !== name) { if (this.held) { this.model.remove(...this.held); this.held = null; props.drop(this.propKey); } this.propName = name; if (name) { this.propKey = `${this.hero}|${name}`; const g = props.take(this.propKey, () => buildProp(name, this.fit)); this.held = [this.skin(g, this.mat.cloth, true), this.skin(g, this.mat.line, false)]; } }
    if (this.seatH !== seat) { if (this.seat) { this.model.remove(this.seat); this.seat.userData.free(); this.seat = null; } this.seatH = seat; if (seat) { this.seat = stool(seat); this.model.add(this.seat); } }
  }

  // Mains basses : elles contournent une jupe évasée au lieu de la traverser.
  around(a) {
    const s = this.skirt, [x, y, z] = a?.at ?? [], base = a?.in === 'h' ? 0.88 : a?.in ? NaN : 1.08; if (!s || !(base + y < s.y)) return a;
    const k = Math.min(1, (s.y - base - y) / s.len), e = s.flare * k ** s.power + s.puff * Math.sin(k * Math.PI) - 0.012, l = Math.hypot(x, z); if (e <= 0 || l < 0.05 || l > 0.36) return a;
    return { ...a, at: [x + x / l * e, y, z + z / l * e] };
  }
  update(dt, t, { velocity = 0, accel = 0, aimX = 0, aimY = 0, firing = false, wind = 0, idle = false } = {}) {
    const { rig, st } = this; if (!rig) return; const d = Math.min(dt, 0.05), m = this.motion ?? 1, man = MANNERS[this.hero], name = this.posed ?? (idle ? man[2] : 'Tourelle'), pose = POSES[name] ?? POSES.Repos, still = name === 'Défaite', b = rig.b, [v1, v2, v3, q1, q2] = this.tmp, tt = t + this.seed;
    this.lean += (clamp(-velocity * 0.022 - accel * 0.006, -0.17, 0.17) * m - this.lean) * Math.min(1, d * 9); this.kick += ((firing ? 1 : 0) - this.kick) * Math.min(1, d * 14);
    if (name === 'Tourelle') {
      const c = Math.cos(aimY), s = Math.sin(aimY), shake = this.kick * Math.sin(t * 61) * 0.004 * m, y = 0.895 - 0.19 * c - 0.5 * s + shake, z = 0.86 + 0.19 * s - 0.5 * c - this.kick * 0.012, l = this.lean / D, w = this.fit.S; const hand = o => ({ ...o, world: null, at: [0.215 / w, y / w, z / w] });
      rig.aim({ ...pose, at: [-this.lean * 0.3, -0.05 - this.kick * 0.015], hips: [12, 0, -l * 0.7], spine: [9 - aimY * 9, 0, l * 0.4], chest: [6 + this.kick * 2, 0, l * 0.3], head: [-20 + aimY * 24, 0, l * 0.5], R: hand(pose.R), L: hand(pose.L) }, this.heel); if (this.shown !== name) { this.prop(null, 0); this.shown = name; }
    } else if (this.shown !== name) { this.shown = name; rig.aim({ ...pose, R: this.around(pose.R), L: this.around(pose.L) }, this.heel); this.prop(pose.prop ?? null, pose.sit > 0.4 ? pose.sit * this.fit.S - 0.095 : 0); }
    // Au combat, la version couverte de la défaite se coud d'avance : aucun arrêt d'image ce jour-là.
    if (name === 'Tourelle' && this.level && !pool.dead && this.spare !== this.keys.outfit) { this.spare = this.keys.outfit; prepare(this.hero, this.costume, { ...this.options, level: 0 }, 2); }
    rig.step(this.snap ? 1 : 1 - Math.exp(-d * (name === 'Tourelle' ? 22 : 8)));
    // Vie : souffle, léger balancement, tête qui suit la cible.
    const calm = name === 'Tourelle' ? 0.5 : 1, br = Math.sin(tt * 1.75) * calm * (still ? 1.7 : 1); b.chest.quaternion.multiply(q1.setFromAxisAngle(v1.set(1, 0, 0), -br * 0.011)); b.clavL.quaternion.multiply(q1.setFromAxisAngle(v1.set(0, 0, 1), br * 0.012)); b.clavR.quaternion.multiply(q1.setFromAxisAngle(v1.set(0, 0, 1), -br * 0.012)); b.spine.quaternion.multiply(q1.setFromAxisAngle(v1.set(0, 0, 1), Math.sin(tt * 0.53) * 0.008 * calm));
    this.root.updateWorldMatrix(true, false); this.model.updateWorldMatrix(false, true); let gx = 0, gy = 0;
    if (this.target && !still) { v1.copy(this.target).sub(v2.setFromMatrixPosition(this.mHead.matrixWorld).addScaledVector(v3.set(0, 1, 0), 1.57 * this.fit.head)).applyQuaternion(b.head.getWorldQuaternion(q1).invert()); if (v1.z > 0.05) { gx = Math.atan2(v1.x, v1.z); gy = Math.atan2(v1.y, Math.hypot(v1.x, v1.z)); } }
    else if (!still) { const k = Math.floor(tt * 0.45); gx = (Math.sin(k * 12.9) * 0.16) * calm; gy = Math.sin(k * 7.3) * 0.07 * calm - (name === 'Tourelle' ? aimY * 0.5 : 0); }
    const kt = Math.min(1, d * 5); this.turn[0] += (clamp(gx, -0.6, 0.6) * (this.target ? 0.55 : 0.35) - this.turn[0]) * kt; this.turn[1] += (clamp(gy, -0.35, 0.35) * 0.5 - this.turn[1]) * kt; b.head.quaternion.multiply(q1.setFromEuler(new T.Euler(-this.turn[1], this.turn[0], 0, 'YXZ'))); const kg = this.snap ? 1 : Math.min(1, d * 22); this.gaze[0] += (clamp((gx - this.turn[0]) * 2.2, -1, 1) - this.gaze[0]) * kg; this.gaze[1] += (clamp((gy - this.turn[1]) * 2.2, -1, 1) - this.gaze[1]) * kg;
    this.mimic(d, tt, name, idle, firing); this.flow(d, t, velocity, wind, still ? 0 : m * (this.physics ?? 1), still);
    if (this.worn === null) st.wear.value = clamp(this.damage ?? 0, 0, 1) * 4; if (this.snap) this.snap = false;
  }

  mimic(d, t, name, idle, firing) {
    const auto = name === 'Défaite' ? 'Épuisement' : name.startsWith('Victoire') ? MANNERS[this.hero][1] : idle || this.posed ? MANNERS[this.hero][3] : firing ? 'Détermination' : 'Concentration', key = this.wanted ?? auto; if (key !== this.exprKey) { this.exprKey = key; this.to = pack(EXPRESSIONS[key]); }
    const k = this.snap ? 1 : 1 - Math.exp(-d * 13), x = this.expr; for (let i = 0; i < x.length; i++) x[i] += (this.to[i] - x[i]) * k; const E = this.face.uE.value; for (let i = 0; i < 7; i++) E[i].set(x[i * 4], x[i * 4 + 1], x[i * 4 + 2], x[i * 4 + 3]);
    this.blinkT += d; if (this.blinkT > this.blinkAt) { this.blinkT = 0; this.blinkAt = Math.random() < 0.18 ? 0.24 : 2.2 + Math.random() * 3.6; } const p = this.blinkT / 0.17, lid = p < 1 ? 1 - Math.sin(p * Math.PI) ** 0.6 : 1; if (!this.snap) { E[0].x *= lid; E[1].x *= lid; } E[2].x = clamp(E[2].x + this.gaze[0], -1, 1); E[2].y = clamp(E[2].y + this.gaze[1], -1, 1);
    // Parole : syllabes irrégulières, bouche plus ou moins large.
    this.talkFor = Math.max(0, this.talkFor - d); const say = this.talkFor > 0 ? Math.max(0, Math.sin(t * 17) * 0.5 + Math.sin(t * 11.3 + 1) * 0.35 + 0.22) * Math.min(1, this.talkFor * 6) : 0; this.voice += (say - this.voice) * Math.min(1, d * 26); if (this.voice > 0.01) { E[5].x = Math.max(E[5].x * 0.4, this.voice * 0.62); E[5].y += Math.sin(t * 7.1) * 0.25 * this.voice; E[6].y = Math.max(E[6].y, this.voice * 0.9); }
  }

  // Mouvements secondaires : buste, jupes, capes et cheveux réagissent à l'accélération réelle du corps.
  flow(d, t, velocity, wind, m, still) {
    const { rig, st } = this, b = rig.b, [v1, v2, v3, q1] = this.tmp, now = v1.setFromMatrixPosition(b.chest.matrixWorld), h = Math.max(d, 1e-3); b.chest.getWorldQuaternion(q1).invert();
    if (!this.was || d === 0 || this.was.distanceTo(now) > 0.6) { this.was = now.clone(); this.speed.set(0, 0, 0); } v2.subVectors(now, this.was).divideScalar(h); v3.subVectors(v2, this.speed).divideScalar(h); if (v3.length() > 30) v3.setLength(30); this.speed.copy(v2); this.was.copy(now); const push = v3.applyQuaternion(q1).multiplyScalar(-1); if (this.kick > 0.02) push.y += Math.sin(t * 47) * 9 * this.kick;
    const amp = BOUNCE[this.level] * m; for (const [i, n] of [[0, 'bustR'], [1, 'bustL']]) { const s = this.bust[i], J = rig.rest[n], C = rig.rest.chest; for (let k = 0; k < 2; k++) { s.v.addScaledVector(push, 0.16 * d / 2 * amp).addScaledVector(s.p, -(i ? 165 : 158) * d / 2).multiplyScalar(Math.exp(-7.5 * d / 2)); s.p.addScaledVector(s.v, d / 2); } const lim = 0.008 * (0.4 + amp); s.p.clampLength(0, lim); b[n].position.set(J.x - C.x + s.p.x * 0.5, J.y - C.y + s.p.y, J.z - C.z + s.p.z * 0.3); b[n].quaternion.setFromEuler(new T.Euler(-s.p.y * 7, s.p.x * 5, 0)); }
    const c = this.sway, f = FLOW[this.level] * m, tx = (velocity * 0.05 - wind * 0.10) * f, tz = (this.kick * 0.07 + Math.abs(velocity) * 0.006) * -f; c.v.x += ((tx - c.p.x) * 60 + push.x * 0.55 * f) * d; c.v.y += (-c.p.y * 70 + push.y * 0.3 * f) * d; c.v.z += ((tz - c.p.z) * 60 + push.z * 0.55 * f) * d; c.v.multiplyScalar(Math.exp(-6 * d)); c.p.addScaledVector(c.v, d); c.p.x = clamp(c.p.x, -0.45, 0.45); c.p.y = clamp(c.p.y, -0.1, 0.25); c.p.z = clamp(c.p.z, -0.35, 0.3); st.cloth.set(c.p.x, c.p.y, c.p.z, (0.5 + Math.abs(wind)) * m);
    st.blow.value = m * (still ? 0.25 : 0.45 + Math.min(0.9, Math.abs(wind))); this.strands.step(d, this.head, b.chest, this.fit.head, { wind: -wind, time: t, amount: still ? 0.3 : m, stick: G.uWet.value > 0.5 ? G.uWet.value : 0 });
  }

  clearBody() { if (!this.rig) return; this.prop(null, 0); this.model.clear(); this.skeleton.dispose(); this.propName = null; }
  dispose() { this.gone = true; this.clearBody(); if (this.keys.outfit) { outfits.drop(this.keys.outfit); hairs.drop(this.keys.hair); heads.drop(this.keys.head); this.keys = {}; } for (const m of Object.values(this.mat)) m.dispose(); this.root.removeFromParent(); this.rig = null; }
}
export { quat };
