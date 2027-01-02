// Les pilotes : corps, visage, coiffure et tenue construits en code.
// dress(héroïne, costume, { hair, level, colors, look }) ; expression(nom | null) ; pose(nom | null) ; look(point | null) ; talk(secondes, texte) ; wear(0..4) ; victory() ; defeat() ; update(dt, t, {...}) ; dispose().
// sense(partie) : lit l'état et les événements de la partie et joue les gestes ; act(famille, détail, secondes) : joue un geste, voir pilots/acts.js.
// change(…) : comme dress, mais coud dans un Worker sans figer l'image et rend une promesse ; prepare(héroïne, costume, { hair, level, look }) coud d'avance ; ready(…) dit si c'est prêt.
import * as T from 'three';
import { GRIP } from './machines/bits.js';
import { G } from './env.js';
import { fitOf, outfit as sewOutfit, hair as sewHair, head as sewHead } from './pilots/bench.js';
import { pool } from './workers/pool.js';
import { HEROES, EXPRESSIONS, MIMICS, MANNERS } from './pilots/heroes.js';
import { Rig, Strands, quat } from './pilots/rig.js';
import { W, H, UP, BACK } from './pilots/drape.js';
import { clothMaterial, clothLine, clothDepth, faceMaterial, hairMaterial, plainLine } from './pilots/shader.js';
import { HAIR } from './pilots/hair.js';
import { POSES } from './pilots/poses.js';
import { arch } from './pilots/pieces.js';
import { COSTUMES, LEGENDS, OUTFITS, LEVELS, palette, resolve } from './pilots/outfit.js';
import { buildProp, stool } from './pilots/props.js';
import { STYLE, GUARDS, actFor, mechanicOf, poseAt, stance } from './pilots/acts.js';
import { formOf, lookKey, shapeKey } from './pilots/creator.js';
import { Speech } from './pilots/speech.js';

export { COSTUMES, LEGENDS, OUTFITS, LEVELS, HAIR, EXPRESSIONS, MIMICS, POSES, HEROES as LOOKS };
const vec = (...a) => new T.Vector4(...a), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), D = Math.PI / 180;
const MB = new T.Matrix4(), BOUNCE = [0.15, 0.5, 1, 1.7], FLOW = [0.7, 1, 1, 1.25];

// Réserve bornée de géométries partagées : on garde les dernières, on libère celles que personne ne porte.
class Store {
  constructor(max) { this.max = max; this.map = new Map(); }
  take(key, make) { let e = this.map.get(key); if (e) this.map.delete(key); else e = { value: make(), users: 0 }; this.map.set(key, e); e.users++; this.trim(); return e.value; }
  // Range une pièce préparée d'avance, sans porteur.
  keep(key, make) { if (!this.map.has(key)) { this.map.set(key, { value: make(), users: 0 }); this.trim(); } }
  drop(key) { const e = this.map.get(key); if (e) { e.users--; this.trim(); } }
  trim() { if (this.map.size <= this.max) return; for (const [k, e] of this.map) { if (e.users > 0) continue; (e.value.geo ?? e.value).dispose(); this.map.delete(k); if (this.map.size <= this.max) return; } }
}
const outfits = new Store(8), hairs = new Store(10), heads = new Store(20), props = new Store(16);
export const cacheSize = () => outfits.map.size + hairs.map.size + heads.map.size + props.map.size;

const toGeo = ({ attributes, index }) => { const g = new T.BufferGeometry(); for (const [n, a] of Object.entries(attributes)) g.setAttribute(n, new T.BufferAttribute(a.array, a.size)); g.setIndex(new T.BufferAttribute(index, 1)); return g; }, put = r => { const geo = toGeo(r.geo); for (const k of ['low', 'mid', 'trait']) { const l = r.geo[k]; if (!l) continue; const g = geo.userData[k] = new T.BufferGeometry(); for (const [n, a] of Object.entries(geo.attributes)) g.setAttribute(n, a); g.setIndex(new T.BufferAttribute(l, 1)); geo.addEventListener('dispose', () => g.dispose()); } return { ...r, geo }; }, low = geo => geo.userData.low ?? geo; // low : même forme en triangles larges, pour le trait et, de loin, les ombres
const keysOf = (hero, costume, { hair, level, look } = {}) => { if (!HEROES[hero]) hero = 'Ashley'; const w = resolve(hero, costume, level), cut = HAIR[hair] ? hair : HEROES[hero].cut; const form = hero + shapeKey(look, 'body'); return { hero, look: lookKey(look) ? look : undefined, form, head: hero + shapeKey(look, 'f'), id: w.id, level: w.level, cut, outfit: `${form}|${w.id}|${w.level}` }; };

// Préparation en tâche de fond : coud dans un Worker ce qui manque, puis le range. ready() dit si dress() sera immédiat.
const going = new Map(); let warm = null;
// Met l'établi du Worker en route (corps de base, patrons) ; un seul départ, promesse de fin. Appelé dès l'écran titre par ui/look.js, sinon à la première tenue. Sans Worker, rien à préparer.
export const warmUp = () => (warm ??= pool.dead ? Promise.resolve(false) : pool.run('pilot', { warm: 1 }, { rank: 1 }).then(() => true, () => false));
export function ready(hero, costume, o) { const k = keysOf(hero, costume, o), e = outfits.map.get(k.outfit); return !!e && hairs.map.has(`${k.cut}|${e.value.hat ?? ''}`) && heads.map.has(k.head); }
export function prepare(hero, costume, o = {}, rank = 1) {
  if (ready(hero, costume, o)) return Promise.resolve(true); const k = keysOf(hero, costume, o), id = `${k.outfit}|${k.cut}|${k.head}`; let p = going.get(id); if (p) return p;
  const e = outfits.map.get(k.outfit), need = { outfit: !e, hair: !e || !hairs.map.has(`${k.cut}|${e.value.hat ?? ''}`), head: !heads.map.has(k.head) };
  p = pool.run('pilot', { hero: k.hero, look: k.look, id: k.id, level: k.level, cut: k.cut, need, hat: e?.value.hat }, { rank }).then(r => { const hat = r.outfit ? r.outfit.hat : e.value.hat; if (r.head) heads.keep(k.head, () => put(r.head)); if (r.hair) hairs.keep(`${k.cut}|${hat ?? ''}`, () => put(r.hair)); if (r.outfit) outfits.keep(k.outfit, () => put(r.outfit)); return true; }, () => false).finally(() => going.delete(id));
  going.set(id, p); return p;
}
const pack = x => [x.o[0], x.s, x.a, x.p, x.o[1], x.s, x.a, x.p, ...x.g, x.r, x.l, ...x.b, ...x.b, ...x.m, ...x.x];

// look : retouche du créateur, voir pilots/creator.js.
// Part de cuisse couchée, vue du sol et non du bassin (penchée en avant, la jupe pend toujours) : l'étoffe se pose alors sur les genoux.
export const lapOf = d => { const k = Math.min(1, Math.max(0, (Math.acos(Math.min(1, Math.max(-1, -d.y / (d.length() || 1)))) - 0.35) / 0.8)); return k * k * (3 - 2 * k); };
export class Pilot {
  constructor(scene) {
    this.scene = scene; this.root = new T.Group(); this.model = new T.Group(); this.model.rotation.y = Math.PI; this.root.add(this.model); scene.add(this.root); this.motion = 1; this.physics = 1; this.size = new T.Vector2(); this.level = 2; this.worn = null; this.damage = 0;
    this.st = { cloth: vec(0, 0, 0, 1), wear: { value: 0 }, px: { value: 0.0009 }, glow: { value: 1 }, fold: { value: new T.Vector4(0, 1, 0, 0) }, flex: { value: new T.Vector4() }, skinShade: { value: new T.Color() }, hang: { value: Array.from({ length: 64 }, () => new T.Vector3()) }, blow: { value: 1 }, drape: { value: new T.DataTexture(new Uint8Array(W * H * 4), W, H) }, buste: { value: new T.Matrix4() } }; Object.assign(this.st.drape.value, { magFilter: T.LinearFilter, minFilter: T.LinearFilter });
    this.col = Array.from({ length: 12 }, () => new T.Color());
    const c = () => ({ value: new T.Color() }), v = () => ({ value: vec() }); this.face = { uE: { value: Array.from({ length: 7 }, () => vec()) }, uEye: { value: Array.from({ length: 4 }, () => vec()) }, uTrait: { value: Array.from({ length: 4 }, () => vec()) }, uIris: c(), uIris2: c(), uLash: c(), uBrow: c(), uLip: c(), uShade: c(), uMake: v(), uSkin: c(), uTint: c(), uBang: v(), uMark: v() }; this.uh = { uHair: c(), uHair2: c(), uHair3: c(), uScalp: c(), uHairK: v() };
    this.mat = { cloth: clothMaterial(this.col, this.st), line: clothLine(this.col, this.st), shade: clothDepth(this.st), face: faceMaterial(this.face, this.st), faceLine: plainLine(this.face, this.st), hair: hairMaterial(this.uh, this.st), hairLine: plainLine(this.uh, this.st, true) };
    this.keys = {}; this.expr = pack(EXPRESSIONS.Neutre); this.to = this.expr.slice(); this.blinkAt = 1.4; this.blinkT = 9; this.seed = Math.random() * 50; this.speech = new Speech(); this.playing = null; this.jolt = [0, 0, 0, 0, 0, 0]; this.lead = [0, 0]; this.strain = 0; this.rest = 3; this.count = 0; this.hot = 0; this.grab = 0; this.ended = null; this.lean = 0; this.kick = 0; this.gaze = [0, 0]; this.turn = [0, 0];
    this.bust = [0, 1].map(() => ({ p: new T.Vector3(), v: new T.Vector3() })); this.sway = { p: new T.Vector3(), v: new T.Vector3() }; this.was = null; this.speed = new T.Vector3(); this.tmp = [new T.Vector3(), new T.Vector3(), new T.Vector3(), new T.Quaternion(), new T.Quaternion()];
  }

  dress(hero, costume, { hair, level, colors, look } = {}) {
    const want = keysOf(hero, costume, { hair, level, look }), h = formOf(hero = want.hero, look), fresh = want.form !== this.form, cut = want.cut; this.form = want.form; this.hero = hero; this.costume = want.id; this.level = want.level; this.options = { hair, colors, look }; this.wish = null;
    const fit = fresh ? this.fit = fitOf(hero, look) : this.fit, old = { ...this.keys }, kO = want.outfit;
    const out = outfits.take(kO, () => put(sewOutfit(want))), kH = `${cut}|${out.hat ?? ''}`, H = hairs.take(kH, () => put(sewHair({ cut, hat: out.hat }))), headGeo = heads.take(want.head, () => put(sewHead({ hero, look }))).geo;
    this.skirt = out.skirt; this.keys = { outfit: kO, hair: kH, head: want.head };
    if (fresh) {
      this.clearBody(); const rig = this.rig = new Rig(fit); this.st.flex.value = rig.flex; this.skeleton = new T.Skeleton(rig.list, rig.list.map(b => new T.Matrix4().makeTranslation(-rig.rest[b.name].x, -rig.rest[b.name].y, -rig.rest[b.name].z)));
      const skin = (geo, m, shadow) => { const o = new T.SkinnedMesh(geo, m); o.bind(this.skeleton, new T.Matrix4()); o.frustumCulled = false; o.castShadow = shadow; this.model.add(o); return o; }; this.body = skin(out.geo, this.mat.cloth, true); this.outline = skin(low(out.geo), this.mat.line, false); this.body.customDepthMaterial = this.mat.shade; for (const m of [this.mat.faceLine, this.mat.hairLine]) m.shadowSide = T.DoubleSide; this.outline.onBeforeRender = (r, s, c) => { const t = r.getRenderTarget(), h = t ? t.height : r.getDrawingBufferSize(this.size).y; this.st.px.value = 2 / (c.projectionMatrix.elements[5] * Math.max(200, h)); }; this.model.add(rig.root); this.skin = skin;
      this.head = new T.Group(); this.head.scale.setScalar(fit.head); this.head.position.set(0, -1.478 * fit.head, 0.004 * fit.head); rig.b.head.add(this.head); const add = (geo, m, shadow) => { const o = new T.Mesh(geo, m); o.castShadow = shadow; o.frustumCulled = false; this.head.add(o); return o; };
      this.mHead = add(headGeo, this.mat.face, true); this.mHeadLine = add(headGeo, this.mat.faceLine, false); this.mHair = add(H.geo, this.mat.hair, true); this.mHairLine = add(H.geo, this.mat.hairLine, false); this.shown = null;
    } else { this.body.geometry = out.geo; this.outline.geometry = low(out.geo); this.mHair.geometry = this.mHairLine.geometry = H.geo; this.mHead.geometry = this.mHeadLine.geometry = headGeo; }
    warmUp();
    if (old.outfit) { outfits.drop(old.outfit); hairs.drop(old.hair); heads.drop(old.head); }
    if (this.hairKey !== kH || fresh) { this.hairKey = kH; for (const o of this.st.hang.value) o.set(0, 0, 0); this.strands = new Strands(H.chains, this.st.hang); }
    this.st.drape.value.image.data.set(out.drape); this.st.drape.value.needsUpdate = true;
    this.paint(h, palette(want.id, hero, colors, h), H);
    this.rig.guard.pad = out.pad; const J = fit.joints.footL, f = arch(out.heel.h), a = J[1] * Math.cos(f) + (0.085 * fit.S - J[2]) * Math.sin(f) + out.heel.th; this.heel = { lift: Math.max(0, a - J[1]), ankle: Math.max(a, J[1]), pitch: f / D }; this.shown = null; if (fresh) { this.was = null; this.snap = true; this.playing = null; } return this;
  }
  // Changement sans à-coup : l'image reste fluide, l'ancienne tenue tient jusqu'à ce que la nouvelle soit cousue. Le dernier appel gagne. Rend une promesse.
  async change(hero, costume, o = {}) {
    if (!this.rig || ready(hero, costume, o)) return this.dress(hero, costume, o); const wish = this.wish = {}; await prepare(hero, costume, o, 0); if (this.wish !== wish || this.gone) return this; this.dress(hero, costume, o); return this.asked === 'Victoire' ? this.pose('Victoire') : this;
  }
  paint(h, col, H) {
    const { face: f, uh, st } = this, e = h.eye; col.forEach((c, i) => this.col[i].set(c)); st.skinShade.value.setRGB(...h.shade); const E = f.uEye.value; E[3].set(34.5, 19.5, 0, h.brow[1]);
    const F = h.f, X = h.t ?? {}, far = (v, m, k) => m + (v - m) * k; // écarts à la moyenne accentués au dessin : mêmes bornes au créateur, visages plus distincts
    const up = 10.95 + (e.up - 9.2) * 0.62, lo = 5.95 + (e.lo - 5.5) * 0.7; // yeux : 15 à 18 % de la hauteur du visage
    E[0].set(far(e.cx, 33, 1.5) + 1.5, far(e.cy, 72, 1.5) - 3, far(e.tilt, 0.06, 1.25), far(e.w, 16.4, 1.7) * 1.27 * 1.11); E[1].set(up * 1.71, lo * 1.60, e.pk * 1.2, e.lash * 1.15); E[3].z = h.brow[0] + up * 0.69 + 2.2; E[2].set(e.rx * 1.80, e.ry * 1.80, 0.2, far(h.mouth[1], 2.6, 1.25) * 1.12); f.uTrait.value[0].set(X.fold ?? 2.6, X.hood ?? 0, X.low ?? 0, X.age ?? 0); f.uTrait.value[1].set(30.5 + (F.noseY ?? 0) * 1000 + (F.tipUp ?? 0) * 2, F.noseW ?? 1, X.bridge ?? 0.5, F.tipUp ?? 0); f.uTrait.value[2].set(1.9 + (F.mouthY ?? 0.0035) * 1000, X.bow ?? 0.6, X.corner ?? 0, X.lower ?? 1); f.uTrait.value[3].set(X.arch ?? 0, X.tail ?? 0, Math.min(1, (X.fill ?? 0.7) + 0.2), F.hollow ?? 0);
    f.uIris.value.set(h.iris[0]); f.uIris2.value.set(h.iris[1]); f.uLash.value.set(h.lash); f.uBrow.value.set(h.brow[3]); f.uLip.value.set(h.lip); f.uShade.value.set(h.lip).multiplyScalar(0.55); f.uMake.value.set(h.make[0] * 0.55, h.make[1] * 0.75, far(h.mouth[0], 1.05, 1.25), far(h.brow[2], 1.15, 1.25) * 1.18); f.uSkin.value.set(h.skin); f.uTint.value.set(h.hair[0]); f.uBang.value.set(H.line, H.root ?? 90, 0.0035, 210); const m = h.mark ?? [0]; f.uMark.value.set(m[0], m[1] ?? 0, m[2] ?? 0, m[3] ?? 0);
    uh.uHair.value.set(h.hair[0]); uh.uHair2.value.set(h.hair[1]); uh.uHair3.value.set(h.hair[2]); uh.uScalp.value.set(h.skin); uh.uHairK.value.set(h.fade[0], h.fade[1], H.holo || (H.energy ? 2 : 0), (H.energy ?? 0) * 0.5);
  }

  // Mimiques. null rend la main au comportement naturel.
  expression(name) { this.wanted = MIMICS[name] ? name : null; return this; }
  pose(name) { this.asked = name; if (name === 'Victoire') name = MANNERS[this.hero]?.[0]; this.posed = POSES[name] ? name : null; return this; }
  victory() { this.pose('Victoire'); return this.expression(MANNERS[this.hero]?.[1]); }
  // Défaite : version couverte de la tenue, posture fermée, aucun mouvement appuyé.
  defeat() { if (this.level) this.dress(this.hero, this.costume, { ...this.options, level: 0 }); return this.pose('Défaite').expression('Épuisement'); }
  look(point) { this.target = point ? new T.Vector3(point.x, point.y, point.z) : null; return this; }
  talk(seconds = 2, text) { this.speech.say(seconds, text); if (seconds > 1.2 && this.shown !== 'Tourelle' && !this.playing) this.act('parole'); return this; }
  // Joue un geste. Un geste en cours n'est coupé que par un geste de rang au moins égal. Rend vrai s'il part.
  act(family, detail, seconds) {
    const next = actFor(family, this.hero, detail, seconds), now = this.playing; if (!next || (now && now.rank > next.rank && now.t < now.seconds)) return false; if ((this.motion ?? 1) < 0.5 && next.rank < 3) return false; this.playing = next; return true;
  }
  // La partie, une fois par image, avant que ses événements soient vidés.
  sense(g) {
    if (!g || !this.rig) return; const over = g.phase === 'victory' || g.phase === 'defeat'; if (this.ended && !over) this.settle();
    const gun = g.gun ?? {}, p = g.pilot ?? {}; this.weapon = g.base; this.strain = p.max ? clamp((0.4 - p.hp / p.max) / 0.3, 0, 1) : 0; this.hot = clamp((gun.heat - 78) / 22, 0, 1) || 0; const foe = g.invaders?.[0]?.foe; this.grab = foe ? Math.sign(foe.side || 1) : 0; if (foe && this.playing?.rank < 4) this.playing = null;
    for (const e of g.events ?? []) {
      if (e.type === 'fire') this.push(e); else if (e.type === 'reload') this.act('recharge', mechanicOf(g.weapon, g.base?.kind), clamp(e.seconds, 0.45, 4)); else if (e.type === 'reloaded') { if (this.playing?.family === 'recharge') this.playing.t = Math.max(this.playing.t, this.playing.seconds * 0.8); }
      else if (e.type === 'tool') this.act('defense'); else if (e.type === 'defend' && !e.ok) this.act('blessure', 'gauche'); else if (e.type === 'pilotHit') this.act('blessure', (e.from?.x ?? p.x) > (p.x ?? 0) ? 'gauche' : 'droite'); else if (e.type === 'overheat') this.act('surchauffe');
      else if (e.type === 'dash') { const dir = Math.sign(e.dir || ((e.to?.x ?? 0) - (e.from?.x ?? 0))) || 1; this.act(e.kind === 'jump' || e.kind === 'saut' ? 'saut' : 'esquive', dir > 0 ? 'droite' : 'gauche', e.seconds ? clamp(e.seconds + 0.25, 0.5, 1.2) : undefined); } else if (e.type === 'land' && !e.foe) this.act('atterrissage');
      else if (e.type === 'skill') this.act('competence'); else if (e.type === 'signature') this.act('signature'); else if (e.type === 'duo') this.act('duo'); else if (e.type === 'victory') this.finish('victoire'); else if (e.type === 'defeat') this.finish('defaite');
    }
  }
  // Recul : une arme lente frappe fort, une arme rapide vibre. L'élan passe des bras au buste, puis à la tête, puis aux cheveux.
  push(e) { const w = this.weapon ?? {}, heavy = clamp(w.interval ?? 0.1, 0.03, 1.4), k = { beam: 0.25, flame: 0.3, laser: 0.25, spray: 0.3 }[e.kind] ?? 1; if ((this.motion ?? 1) >= 0.5) this.jolt[1] += (0.45 + 5.2 * heavy ** 0.75) * k * (STYLE[this.hero]?.ample ?? 1) ** 0.5; }
  // Appui : elle plie les genoux et se penche juste assez pour tenir les poignées coudes fléchis, selon sa taille et ses talons.
  brace(p) { const { rig } = this; this.braced = rig; this.wore = this.keys.outfit; const s = this.skirt && this.skirt.len > 0.2 && !this.skirt.near; this.bend = s ? 0.45 : 1; this.tilt = s ? 1.6 : 1; for (let c = 0; ; c += 0.015) { this.crouch = c; rig.aim(this.lower(p), this.heel); if (c > 0.24 || Math.max(rig.reach.R, rig.reach.L) < 0.9) break; } }
  // En jupe longue, elle plie moins les genoux et se penche davantage : l'étoffe ne remonte pas.
  lower(p) { const c = this.crouch, k = c * this.tilt; return { ...p, low: 0.01 + c, h: p.h - c * this.bend, hips: [p.hips[0] + k * 8, p.hips[1], p.hips[2]], spine: [p.spine[0] + k * 58, p.spine[1], p.spine[2]], chest: [p.chest[0] + k * 38, p.chest[1], p.chest[2]], head: [p.head[0] - k * 80, p.head[1], p.head[2]] }; }
  finish(how) { if (this.ended) return; this.ended = how; if (how === 'victoire') this.victory(); else this.defeat(); this.ended = how; this.playing = null; this.act(how); }
  settle() { this.ended = null; this.playing = null; this.pose(null).expression(null); }
  // Usure : 0 neuve, 1 poussière, 2 rayures, 3 plaques fendues, 4 très abîmée. Sans valeur : suit pilot.damage (0..1). Le corps reste intact et couvert.
  wear(n) { this.worn = n === undefined || n === null ? null : clamp(Number(n) || 0, 0, 4); this.st.wear.value = this.worn ?? clamp(this.damage ?? 0, 0, 1) * 4; return this; }

  prop(name, seat) {
    if (this.propName !== name) { if (this.held) { this.model.remove(...this.held); this.held = null; props.drop(this.propKey); } this.propName = name; if (name) { this.propKey = `${this.form}|${name}`; const g = props.take(this.propKey, () => buildProp(name, this.fit)); this.held = [this.skin(g, this.mat.cloth, true), this.skin(g, this.mat.line, false)]; } }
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
    const style = STYLE[this.hero] ?? STYLE.Ashley, calmly = m < 0.5, turret = name === 'Tourelle'; if (this.playing) { this.playing.t += d; if (this.playing.t >= this.playing.seconds || (this.playing.soft && firing)) { this.playing = null; this.shown = turret ? this.shown : null; } }
    const F = st.fold.value; F.y = this.fit.S; F.x = this.snap ? +turret : F.x + (+turret - F.x) * Math.min(1, d * 4); // au poste de tir, capes et ailes se replient et leurs lumières baissent
    this.lean += (clamp(-velocity * 0.022 - accel * 0.006, -0.17, 0.17) * m - this.lean) * Math.min(1, d * 9); this.kick += ((firing ? 1 : 0) - this.kick) * Math.min(1, d * 14); this.fidget(d, turret, firing, name === man[2], this.asked === 'Victoire');
    // Trois ressorts en chaîne : mains, buste, tête.
    const J = this.jolt, n = Math.max(1, Math.ceil(d / 0.008)), h = d / n; for (let i = 0; i < n; i++) { J[1] += (-J[0] * 420 - J[1] * 26) * h; J[0] = clamp(J[0] + J[1] * h, -0.3, 1); J[3] += ((J[0] - J[2]) * 260 - J[3] * 21) * h; J[2] += J[3] * h; J[5] += ((J[2] - J[4]) * 190 - J[5] * 17) * h; J[4] += J[5] * h; }
    let base = pose, prop = pose.prop ?? null, over = null;
    if (turret) {
      const c = Math.cos(aimY), s = Math.sin(aimY), shake = this.kick * Math.sin(t * 61) * 0.004 * m, gy = GRIP[1], gz = GRIP[2], y = 0.88 + gy * c - gz * s + shake + J[0] * 0.012, z = 0.782 - gy * s - gz * c - this.kick * 0.008 - J[0] * 0.05, l = this.lean / D, w = this.fit.S; const hand = o => ({ ...o, world: null, at: [(GRIP[0] + 0.034) / w, y / w, z / w] });
      // Elle regarde où le canon sera dans un dixième de seconde : la tête précède l'arme.
      const lead = this.lead, vx = d ? (aimX - (lead[2] ?? aimX)) / d : 0, vy = d ? (aimY - (lead[3] ?? aimY)) / d : 0, kl = Math.min(1, d * 16); lead[0] += (clamp(vx * 0.1, -0.35, 0.35) - lead[0]) * kl; lead[1] += (clamp(vy * 0.1, -0.2, 0.2) - lead[1]) * kl; lead[2] = aimX; lead[3] = aimY;
      const st0 = this.strain * 5, hot = this.hot * 5, gs = -(this.grab ?? 0) * (1 + 0.25 * Math.sin(t * 19) * m);
      base = stance({ ...pose, at: [-this.lean * 0.3 - gs * 0.05, -0.05 - this.kick * 0.01 - J[2] * 0.035 - this.hot * 0.02], hips: [6 + st0 * 0.4, 0, -l * 0.7 + gs * 5], spine: [13 - aimY * 9 + st0 - hot, 0, l * 0.4 + gs * 7], chest: [8 + this.kick * 1.5 + st0 - hot - J[2] * 7, -gs * 8, l * 0.3 + gs * 5], head: [-20 - aimY * 18 - st0 * 1.4 + hot + J[4] * 9, 0, l * 0.5 - gs * 9], R: hand(pose.R), L: hand(pose.L) }, style); if (this.braced !== rig || this.wore !== this.keys.outfit) this.brace(base); base = this.lower(base);
      over = this.playing ? poseAt(this.playing, base, style, style.ample * (calmly ? 0.5 : 1)) : null; if (over) rig.mix(over, this.heel); else rig.aim(base, this.heel); prop = over?.prop ?? null; if (prop !== this.propName || this.shown !== name) this.prop(prop, 0); this.shown = name;
    } else if (this.playing) {
      base = { ...pose, R: this.around(pose.R), L: this.around(pose.L) }; over = poseAt(this.playing, base, style, style.ample * (calmly ? 0.5 : 1)); rig.mix(over, this.heel); this.prop(over.prop ?? prop, pose.sit > 0.4 ? pose.sit * this.fit.S - 0.095 : 0); this.shown = name;
    } else if (this.shown !== name) { this.shown = name; rig.aim({ ...pose, R: this.around(pose.R), L: this.around(pose.L) }, this.heel); this.prop(prop, pose.sit > 0.4 ? pose.sit * this.fit.S - 0.095 : 0); }
    this.mood = over?.x ?? null;
    // Au combat, la version couverte de la défaite se coud d'avance : aucun arrêt d'image ce jour-là.
    if (name === 'Tourelle' && this.level && !pool.dead && this.spare !== this.keys.outfit) { this.spare = this.keys.outfit; prepare(this.hero, this.costume, { ...this.options, level: 0 }, 2); }
    rig.step(this.snap ? 1 : 1 - Math.exp(-d * (turret ? 24 : this.playing ? 18 : 8)));
    for (const [n, k] of [['legR', 'z'], ['legL', 'w']]) F[k] = lapOf(v1.set(0, -1, 0).applyQuaternion(b[n].quaternion).applyQuaternion(b.hips.quaternion));
    // Vie : souffle, léger balancement, tête qui suit la cible.
    const calm = name === 'Tourelle' ? 0.5 : 1, rate = 1.75 * style.breath, br = Math.sin(tt * rate) * calm * (still ? 1.7 : 1 + this.strain * turret * 1.6); b.chest.quaternion.multiply(q1.setFromAxisAngle(v1.set(1, 0, 0), -br * 0.011)); b.clavL.quaternion.multiply(q1.setFromAxisAngle(v1.set(0, 0, 1), br * 0.012)); b.clavR.quaternion.multiply(q1.setFromAxisAngle(v1.set(0, 0, 1), -br * 0.012)); b.spine.quaternion.multiply(q1.setFromAxisAngle(v1.set(0, 0, 1), (style.beat ? Math.sin(tt * 3.1 * style.beat) * 0.55 : Math.sin(tt * 0.53)) * 0.008 * calm * style.sway * m));
    this.root.updateWorldMatrix(true, false); this.model.updateWorldMatrix(false, true); let gx = 0, gy = 0;
    if (this.target && !still) { v1.copy(this.target).sub(v2.setFromMatrixPosition(this.mHead.matrixWorld).addScaledVector(v3.set(0, 1, 0), 1.57 * this.fit.head)).applyQuaternion(b.head.getWorldQuaternion(q1).invert()); if (v1.z > 0.05) { gx = Math.atan2(v1.x, v1.z); gy = Math.atan2(v1.y, Math.hypot(v1.x, v1.z)); } }
    else if (!still) { const k = Math.floor(tt * 0.45); gx = (Math.sin(k * 12.9) * 0.16) * calm; gy = Math.sin(k * 7.3) * 0.07 * calm + (turret ? aimY * 0.5 + this.lead[1] * 1.6 : 0); if (turret) { gx = gx * (firing ? 0.2 : 1) + this.lead[0] * 1.6; if (this.grab) gx = this.grab * -0.5; } }
    const kt = Math.min(1, d * 5); this.turn[0] += (clamp(gx, -0.6, 0.6) * (this.target ? 0.55 : 0.35) - this.turn[0]) * kt; this.turn[1] += (clamp(gy, -0.35, 0.35) * 0.5 - this.turn[1]) * kt; b.head.quaternion.multiply(q1.setFromEuler(new T.Euler(-this.turn[1], this.turn[0], 0, 'YXZ'))); const kg = this.snap ? 1 : Math.min(1, d * 22); this.gaze[0] += (clamp((gx - this.turn[0]) * 2.2, -1, 1) - this.gaze[0]) * kg; this.gaze[1] += (clamp((gy - this.turn[1]) * 2.2, -1, 1) - this.gaze[1]) * kg;
    this.mimic(d, tt, name, idle, firing); this.flow(d, t, velocity, wind, still ? 0 : m * (this.physics ?? 1), still, name);
    if (this.worn === null) st.wear.value = clamp(this.damage ?? 0, 0, 1) * 4; if (this.snap) this.snap = false;
  }

  // Attente : un petit geste de temps en temps, jamais pendant un tir ; à la victoire, elle savoure. Aucune pose choisie au studio ne bouge.
  fidget(d, turret, firing, resting, won) {
    if (this.playing || firing || this.grab || (this.motion ?? 1) < 0.5 || !(turret || resting || won) || this.ended === 'defaite') { this.rest = Math.max(this.rest, turret ? 2.5 : 1.6); return; }
    if ((this.rest -= d) > 0) return; const s = STYLE[this.hero]; this.rest = (turret ? 7 : 4.5) / (s?.tempo ?? 1) + Math.random() * 4; if (won) this.act('joie'); else this.act('attente', this.count++ % 3);
  }
  mimic(d, t, name, idle, firing) {
    const auto = name === 'Défaite' ? 'Épuisement' : name.startsWith('Victoire') ? MANNERS[this.hero][1] : idle || this.posed ? MANNERS[this.hero][3] : firing ? 'Détermination' : this.strain > 0.6 ? 'Épuisement' : 'Concentration', key = this.wanted ?? this.mood ?? auto; if (key !== this.exprKey) { this.exprKey = key; this.to = pack(MIMICS[key]); }
    const k = this.snap ? 1 : 1 - Math.exp(-d * 13), x = this.expr; for (let i = 0; i < x.length; i++) x[i] += (this.to[i] - x[i]) * k; const E = this.face.uE.value; for (let i = 0; i < 7; i++) E[i].set(x[i * 4], x[i * 4 + 1], x[i * 4 + 2], x[i * 4 + 3]);
    this.blinkT += d; if (this.blinkT > this.blinkAt) { this.blinkT = 0; this.blinkAt = Math.random() < 0.18 ? 0.24 : 2.2 + Math.random() * 3.6; } const p = this.blinkT / 0.17, lid = p < 1 ? 1 - Math.sin(p * Math.PI) ** 0.6 : 1; if (!this.snap) { E[0].x *= lid; E[1].x *= lid; } 
    // Micro-saccades : l'œil ne tient jamais tout à fait en place ; la pupille respire avec lui.
    if ((this.dartAt = (this.dartAt ?? 0.4) - d) < 0) { this.dartAt = 0.25 + Math.random() * 0.9; this.dart = name === 'Défaite' || this.snap ? null : [(Math.random() - 0.5) * 0.14, (Math.random() - 0.5) * 0.08]; } const z = this.dart ?? [0, 0]; E[2].x = clamp(E[2].x + this.gaze[0] + z[0], -1, 1); E[2].y = clamp(E[2].y + this.gaze[1] + z[1], -1, 1); if (!this.snap) { const w = 1 + 0.05 * Math.sin(t * 0.9); E[0].w *= w; E[1].w *= w; }
    // Parole : la bouche passe d'un visème à l'autre, par-dessus l'expression.
    const say = this.speech.step(d), v = this.speech.level; if (say) { const k = v * (1 - Math.min(0.5, Math.abs(x[23]) * 0.2)); E[5].x = E[5].x * (1 - k * 0.75) + say[0] * k * 0.78; E[5].y = E[5].y * (1 - k * 0.5) + say[1] * k * 0.8; E[5].w = E[5].w * (1 - k) + say[2] * k * 0.8; E[6].y = E[6].y * (1 - k) + say[3] * k; E[6].z = E[6].z * (1 - k) + say[4] * k; }
  }

  // Mouvements secondaires : buste, jupes, capes et cheveux réagissent à l'accélération réelle du corps.
  flow(d, t, velocity, wind, m, still, name) {
    const { rig, st } = this, b = rig.b, [v1, v2, v3, q1] = this.tmp, now = v1.setFromMatrixPosition(b.chest.matrixWorld), h = Math.max(d, 1e-3); b.chest.getWorldQuaternion(q1).invert();
    if (!this.was || d === 0 || this.was.distanceTo(now) > 0.6) { this.was = now.clone(); this.speed.set(0, 0, 0); } v2.subVectors(now, this.was).divideScalar(h); v3.subVectors(v2, this.speed).divideScalar(h); if (v3.length() > 30) v3.setLength(30); this.speed.copy(v2); this.was.copy(now); const push = v3.applyQuaternion(q1).multiplyScalar(-1); if (this.kick > 0.02 && !this.weapon) push.y += Math.sin(t * 47) * 9 * this.kick;
    const amp = BOUNCE[this.level] * m * (this.playing || name === 'Tourelle' ? 0.5 : 1); for (const [i, n] of [[0, 'bustR'], [1, 'bustL']]) { const s = this.bust[i], J = rig.rest[n], C = rig.rest.chest; for (let k = 0; k < 2; k++) { s.v.addScaledVector(push, 0.16 * d / 2 * amp).addScaledVector(s.p, -(i ? 165 : 158) * d / 2).multiplyScalar(Math.exp(-7.5 * d / 2)); s.p.addScaledVector(s.v, d / 2); } const lim = 0.008 * (0.4 + amp); s.p.clampLength(0, lim); b[n].position.set(J.x - C.x + s.p.x * 0.5, J.y - C.y + s.p.y, J.z - C.z + s.p.z * 0.3); b[n].quaternion.setFromEuler(new T.Euler(-s.p.y * 7, s.p.x * 5, 0)); }
    const c = this.sway, f = FLOW[this.level] * m, tx = (velocity * 0.05 - wind * 0.10) * f, tz = (this.kick * 0.07 + Math.abs(velocity) * 0.006) * -f; c.v.x += ((tx - c.p.x) * 60 + push.x * 0.55 * f) * d; c.v.y += (-c.p.y * 70 + push.y * 0.3 * f) * d; c.v.z += ((tz - c.p.z) * 60 + push.z * 0.55 * f) * d; c.v.multiplyScalar(Math.exp(-6 * d)); c.p.addScaledVector(c.v, d); c.p.x = clamp(c.p.x, -0.45, 0.45); c.p.y = clamp(c.p.y, -0.1, 0.25); c.p.z = clamp(c.p.z, -0.35, 0.3); st.cloth.set(c.p.x, c.p.y, c.p.z, (0.5 + Math.abs(wind)) * m);
    st.blow.value = m * (still ? 0.25 : 0.45 + Math.min(0.9, Math.abs(wind))); this.strands.step(d, this.head, b.chest, this.fit.head, { wind: -wind, time: t, amount: still ? 0.3 : m, stick: G.uWet.value > 0.5 ? G.uWet.value : 0 });
    // Du repère des cheveux à celui du buste, pour les poser sur l'étoffe.
    const k = 1 / this.fit.S; st.buste.value.copy(b.chest.matrixWorld).invert().multiply(this.head.matrixWorld).premultiply(MB.makeScale(k, k, k).setPosition(0, -UP, -BACK));
  }

  clearBody() { if (!this.rig) return; this.prop(null, 0); this.model.clear(); this.skeleton.dispose(); this.propName = null; }
  dispose() { this.gone = true; this.clearBody(); if (this.keys.outfit) { outfits.drop(this.keys.outfit); hairs.drop(this.keys.hair); heads.drop(this.keys.head); this.keys = {}; } for (const m of Object.values(this.mat)) m.dispose(); this.st.drape.value.dispose(); this.root.removeFromParent(); this.rig = null; }
}
export { quat };
