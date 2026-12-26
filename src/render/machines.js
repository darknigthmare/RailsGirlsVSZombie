// Tourelle sur rail : plateforme, arme principale, secondaires. Les modèles vivent dans machines/ ; ici, l'assemblage et le mouvement.
import * as T from 'three';
import { assemble, move } from './machines/blueprint.js';
import { edgeField } from './machines/edges.js';
import { hotMetal, damagePaint, disposeMaterials } from './machines/mats.js';
import { weaponPlan, weaponPaint, disposePlans, WEAPON_MODELS } from './machines/weapons.js';
import { platformPlan, disposePlatforms, PLATFORM_MODELS, LIVERIES } from './machines/platforms.js';
import { skinById } from '../meta/skins.js';
import { supportPlan, moveSupport, disposeSupports, SUPPORT_MODELS } from './machines/supports.js';
import { postPlan, disposePosts, POSTS, POST_OF } from './machines/posts.js';
export { SUPPORT_MODELS, POSTS, POST_OF };
export { Generators, GEN_MODELS } from './machines/generators.js';
export { Drones, DRONE_MODELS } from './machines/drones.js';
export { PATTERNS } from './machines/mats.js';
export { WEAPON_MODELS, PLATFORM_MODELS, LIVERIES };

const GUN = new T.Vector3(0, 1.62, -0.1), MOUNTS = [[-1.2, 1.42, -0.3], [1.2, 1.42, -0.3], [0, 1.02, -1.1]], SMALL = 0.52;
const turnTo = (o, k, v, q) => { const d = v - o[k]; o[k] += Math.atan2(Math.sin(d), Math.cos(d)) * q; };

// Un exemplaire d'arme avec sa chaleur, son recul et ses mouvements.
export class Gun {
  constructor(id, { paint, evolution } = {}) {
    const plan = weaponPlan(id, evolution, paint), tip = Math.min(...plan.muzzles.map(m => m[2])), long = Math.abs(tip) > 1.5; this.id = id; this.plan = plan; this.heat = { value: 0 }; const coat = weaponPaint(id, paint); this.own = { hot: hotMetal(this.heat, long ? -0.55 : -0.35, tip, coat.barrel, coat.accent) };
    this.model = assemble(plan, coat, this.own); this.g = this.model.group; this.shots = 0; this.age = 9; this.side = 0; this.kick = plan.muzzles.length > 1 ? plan.muzzles.map(() => 0) : [0]; this.s = { t: 0, dt: 0, spin: 0, heat: 0, shotAge: 9, shots: 0, firing: 0, fire: 0, reload: 0, ammo: 1, kick: this.kick, form: 0 };
  }
  shoot(power = 1) { this.side = this.shots++ % this.plan.muzzles.length; this.age = 0; this.kick[this.side] = Math.min(1, this.kick[this.side] + 0.75 * power); }
  update(dt, t, { firing = false, heat = 0, reload = 0, ammo = 1, form = 0 } = {}) {
    const s = this.s; this.age += dt; for (let i = 0; i < this.kick.length; i++) this.kick[i] *= Math.exp(-dt * 15); s.spin += ((firing ? 32 : 0) - s.spin) * Math.min(1, dt * (firing ? 7 : 2.4)); s.t = t; s.dt = dt; s.heat += (heat - s.heat) * Math.min(1, dt * 8); s.shotAge = this.age; s.shots = this.shots; s.firing = firing ? 1 : 0; s.fire += ((this.age < 0.12 ? 1 : 0) - s.fire) * Math.min(1, dt * 14); s.reload = reload; s.ammo = ammo; s.form = form;
    this.heat.value = heat; move(this.model, s); this.g.position.z = Math.max(...this.kick) * 0.055;
  }
  port(list, out) { const p = list ?? [0.15, 0.05, 0]; this.g.updateWorldMatrix(true, false); return out.set(p[0], p[1], p[2]).applyMatrix4(this.g.matrixWorld); }
  dispose() { this.g.removeFromParent(); this.own.hot.dispose(); }
}

export class Turret {
  constructor(scene) {
    this.root = new T.Group(); scene.add(this.root); this.gun = new T.Group(); this.gun.position.copy(GUN); this.gun.rotation.order = 'YXZ'; this.root.add(this.gun); this.hull = new T.Group(); this.root.add(this.hull); this.guns = []; this.side = []; this.wear = { armor: 1, engine: 1, power: 1, mount: 1 }; this.damageU = { value: 0 }; this.spin = 0; this.rolled = 0; this.lastX = null; this.fx = null; this.puff = 0; this.t = 0;
    this.lamp = new T.SpotLight(0xffe2bd, 210, 46, 0.42, 0.75, 1.45); this.lamp.position.set(0, 1.9, -0.9); this.root.add(this.lamp, this.lamp.target); this.lamp.target.position.set(0, 0.6, -18); this.platform('T001');
  }
  // options : { paint: 'P001' | { base, accent, metal, pattern }, evolution: 'W001-E02' }.
  weapon(id, options = {}) {
    if (!WEAPON_MODELS[id]) id = 'W001'; const key = JSON.stringify([id, options.paint, options.evolution, this.twin]); if (key === this.key) return; this.key = key; this.current = id; this.options = options; for (const g of this.guns) g.dispose();
    this.guns = this.twin ? [-1, 1].map(s => { const g = new Gun(id, options), h = new T.Group(); h.position.x = s * this.twin; h.scale.setScalar(0.84); h.add(g.g); this.gun.add(h); g.holder = h; return g; }) : [new Gun(id, options)]; if (!this.twin) this.gun.add(this.guns[0].g); this.turnIndex = 0;
  }
  // options : { livery: 'LIV02' | 'kawaii' | { base, accent, metal, pattern, livery } }.
  platform(id, options) {
    const livery = this.livery = options ? (typeof options === 'string' ? options : options.livery) ?? null : this.livery ?? null;
    const key = JSON.stringify([id, livery]); if (key === this.wagonKey) return; this.wagonKey = key; if (this.wagon) { this.hull.remove(this.wagon.group); this.wagonPaint.dispose(); } const { plan, def, paint } = platformPlan(id, livery); this.wagonId = id; this.wagonPaint = damagePaint(paint, this.damageU); this.wagon = assemble(plan, paint, { paint: this.wagonPaint }); this.hull.add(this.wagon.group); this.mounts = def.mounts ?? MOUNTS; this.def = def;
    for (const p of this.wagon.moving) p.rest = p.node.rotation.clone(); const twin = def.twin ?? 0; if (twin !== (this.twin ?? 0)) { this.twin = twin; if (this.current) { this.key = null; this.weapon(this.current, this.options); } } if (this.side.length) this.secondaries(this.side.map(s => s.spec)); if (this.supportId) this.support(this.supportId); this.seat(POST_OF[this.wagonId] ?? 'PO01');
  }
  // Poste de pilotage : il tourne avec la tourelle, sous les pieds de la pilote. tall : taille de la pilote (1 = morphologie de référence).
  seat(id) { this.postId = id; this.cab?.group.removeFromParent(); this.cab = null; const plan = postPlan(id); if (!plan) return; this.cab = assemble(plan, platformPlan(this.wagonId, this.livery).paint, { paint: this.wagonPaint }); this.root.add(this.cab.group); this.place(); }
  place() { const y = this.gun.rotation.y, g = this.cab.group; g.position.set(Math.sin(y) * 0.86, 0.722, -0.1 + Math.cos(y) * 0.86); g.rotation.y = y; g.scale.y = this.tall ?? 1; }
  // Module de support : 'repair', 'cooling', 'shield' ou null.
  support(id = null) {
    this.supportId = id; this.aid?.group.removeFromParent(); this.aid = null; const plan = supportPlan(id); if (!plan) return;
    this.aid = assemble(plan, platformPlan(this.wagonId, this.livery).paint, { paint: this.wagonPaint }); this.aid.group.position.set(...this.wagon.plan.rear); this.aid.group.scale.setScalar(1.15); this.hull.add(this.aid.group); this.busy = 0;
  }
  secondaries(list = []) {
    for (const s of this.side) { s.gun.dispose(); s.holder.removeFromParent(); s.post?.removeFromParent(); s.post?.geometry.dispose(); }
    this.side = list.filter(o => o?.weapon ?? typeof o === 'string').slice(0, 3).map((o, i) => { const spec = typeof o === 'string' ? { weapon: o } : o, gun = new Gun(WEAPON_MODELS[spec.weapon] ? spec.weapon : 'W001', spec), holder = new T.Group(), at = this.mounts[i] ?? MOUNTS[i]; holder.rotation.order = 'YXZ'; holder.position.set(at[0], at[1] + 0.14, at[2]); holder.scale.setScalar(SMALL); holder.add(gun.g); this.root.add(holder);
      const h = Math.max(0.12, at[1] - 0.72), post = new T.Mesh(edgeField(new T.CylinderGeometry(0.05, 0.085, h, 14).toNonIndexed()), this.wagonPaint); post.position.set(at[0], 0.72 + h / 2, at[2]); post.castShadow = true; this.root.add(post); return { spec, gun, holder, post, aim: new T.Vector3(at[0] * 2, 1.4, -14), wait: 0, sweep: i * 2 }; });
  }
  // État des modules, de 0 (hors service) à 1 (intact). Accepte les noms français de la bible ou des paliers 0 à 3.
  damage(d = {}) { const read = (...k) => { for (const n of k) if (d[n] !== undefined) { const v = d[n]?.hp !== undefined ? d[n].hp / d[n].max : Number(d[n]); return v > 1 ? v / (v <= 3 ? 3 : 100) : v; } return 1; }; Object.assign(this.wear, { armor: read('armor', 'blindage'), engine: read('engine', 'moteur'), power: read('power', 'alimentation'), mount: read('mount', 'support') }); }
  // Bouche qui vient de tirer, en coordonnées du monde.
  get muzzle() { const g = this.guns[this.turnIndex ?? 0]; return g.port(g.plan.muzzles[g.side], new T.Vector3()); }
  get eject() { const g = this.guns[this.turnIndex ?? 0]; return { at: g.port(g.plan.eject, new T.Vector3()), right: new T.Vector3(1, 0, 0).applyQuaternion(this.gun.getWorldQuaternion(new T.Quaternion())), none: g.plan.eject === null }; }
  secondaryMuzzle(i) { const s = this.side[i]; return s ? s.gun.port(s.gun.plan.muzzles[s.gun.side], new T.Vector3()) : null; }
  secondaryFire(i, end) { const s = this.side[i]; if (!s) return null; if (end) { s.aim.copy(this.root.worldToLocal(new T.Vector3(end.x, end.y, end.z))); s.wait = 1.2; this.point(s, 1); s.holder.updateMatrixWorld(true); } s.gun.shoot(); return this.secondaryMuzzle(i); }
  point(s, q) { const a = s.aim, p = s.holder.position; turnTo(s.holder.rotation, 'y', Math.atan2(-(a.x - p.x), -(a.z - p.z)), q); s.holder.rotation.x += (Math.max(-0.5, Math.min(0.9, Math.atan2(a.y - p.y, Math.hypot(a.x - p.x, a.z - p.z)))) - s.holder.rotation.x) * q; }

  update(dt, x, aim, firing, heat, shot, game) {
    if (this.fx && this.dressed !== this.key) { this.dressed = this.key; (this.fx.skins ??= {})[this.current] = skinById[this.options?.paint]; }
    this.t += dt; this.root.position.x = x; const g = game?.gun, reload = g?.reload > 0 ? 1 - g.reload / (g.reloadFull || 1) : 0, info = this.info ??= {}; Object.assign(info, { firing, heat, reload: reload && Math.max(0.001, reload), ammo: g ? g.ammo / (game.magazine || 1) : 1, form: ((game?.day ?? 1) - 1) % 3 }); if (this.options?.evolution && this.current === 'W060') info.form = Number(String(this.options.evolution).slice(-1)) - 1;
    if (shot) { this.turnIndex = ((this.turnIndex ?? 0) + 1) % this.guns.length; this.guns[this.turnIndex].shoot(); } for (const w of this.guns) w.update(dt, this.t, info); if (game?.hull) this.damage(game.hull.states ?? game.hull);
    // Support abîmé : l'arme tremble et penche.
    const loose = (1 - this.wear.mount) * 0.03; if (aim) { const yaw = Math.atan2(-(aim.x - x), -(aim.z - GUN.z)), pitch = Math.atan2(aim.y - GUN.y, Math.hypot(aim.x - x, aim.z - GUN.z)), q = Math.min(1, dt * 24); this.gun.rotation.z = loose * 2; turnTo(this.gun.rotation, 'y', yaw + Math.sin(this.t * 31) * loose, q); this.gun.rotation.x += (pitch + Math.sin(this.t * 27) * loose - this.gun.rotation.x) * q; this.lamp.target.position.set((aim.x - x) * 0.8, 0.6, Math.min(-8, aim.z)); }
    this.roll(dt, game); this.help(dt, game); if (this.cab) { this.place(); this.ws.t = this.t; move(this.cab, this.ws); } for (const [i, s] of this.side.entries()) { const live = game?.secondaries?.[i]; s.wait -= dt; if (live?.target?.hp > 0) { s.aim.set(live.target.x, (live.target.y ?? 0) + (live.target.h ?? 1.6) * 0.6, live.target.z); this.root.worldToLocal(s.aim); } else if (s.wait < 0) s.aim.set(s.holder.position.x * 2 + Math.sin(this.t * 0.5 + s.sweep) * 6, 1.3, -14); this.point(s, Math.min(1, dt * 9)); s.gun.update(dt, this.t, { firing: s.gun.age < 0.3, heat: 0, ammo: 1, form: info.form }); }
  }
  // Le module travaille : le bras quand un générateur est abîmé, l'échangeur quand l'arme chauffe, le bouclier quand il recharge ou tient.
  help(dt, game) {
    if (game && (game.support ?? null) !== (this.supportId ?? null)) this.support(game.support ?? null); if (!this.aid) return; const id = this.supportId, on = !game ? 0.5 : id === 'repair' ? (game.gens?.some(g => g.hp > 0 && g.hp < g.max) ? 1 : 0) : id === 'cooling' ? Math.min(1, (game.gun?.heat ?? 0) / 60) : game.pilot?.shield > 0 ? 1 : 0;
    this.busy += (on - this.busy) * Math.min(1, dt * 3); moveSupport(this.aid, dt, this.t, this.wear.power, this.busy);
    if (id === 'repair' && this.fx && this.busy > 0.5 && this.wear.power > 0.3 && Math.random() < dt * 7) { const q = this.aid.arm.localToWorld((this.v3 ??= new T.Vector3()).set(0, 0.24, -0.345)); this.fx.sparks(q.x, q.y, q.z, 2, 1.6, null, [0.8, 2.4, 1.3]); }
  }
  // Roues, capacité et modules du wagon.
  roll(dt, game) {
    const p = game?.pilot, v = p?.v ?? 0, still = p ? p.still > 0.5 : true, w = this.wear, hurt = 1 - w.armor; this.rolled += v * dt; this.damageU.value += (hurt * 0.9 - this.damageU.value) * Math.min(1, dt * 4); const s = this.ws ??= { t: 0, dt: 0, spin: 0, heat: 0, shotAge: 9, shots: 0, firing: 0, fire: 0, reload: 0, ammo: 1, kick: [0], form: 0 }; s.t = this.t; s.dt = dt * (0.35 + 0.65 * w.power); s.firing = Math.min(1, Math.abs(v) / 6); move(this.wagon, s);
    const live = game?.ability ?? game?.platformState?.active ?? (still ? 1 : 0); this.ready = (this.ready ?? 0) + ((typeof live === 'number' ? live : live ? 1 : 0) - (this.ready ?? 0)) * Math.min(1, dt * 4); let n = 0; for (const q of this.wagon.moving) if (q.type === 'plate') n++;
    for (const q of this.wagon.moving) {
      if (q.type === 'wheel') q.node.rotation.z = -this.rolled / q.r;
      else if (q.type === 'deploy') q.node.rotation[q.axis] = q.rest[q.axis] + q.amount * (q.still ? (still && p ? this.ready : p ? 0 : 0.6) : this.ready * (0.8 + 0.2 * Math.sin(this.t * 3)));
      else if (q.type === 'plate') { const lost = Math.max(0, Math.min(1, hurt * (n + 0.2) - q.index)); q.node.rotation.set(q.rest.x + lost * 0.5, q.rest.y + lost * 0.18, q.rest.z + lost * 0.35 * (q.index % 2 ? 1 : -1)); q.node.position.set(q.base.x, q.base.y - lost * 0.3, q.base.z - lost * 0.12); q.node.visible = lost < 0.98; }
      else if (q.type === 'engine') { const a = 0.004 + (1 - w.engine) * 0.012 + Math.abs(v) * 0.0008; q.node.position.y = q.base.y + (w.engine > 0.02 ? Math.sin(this.t * 60) * a : -0.05); q.node.rotation.z = (1 - w.engine) * 0.08; }
    }
    // Moteur et alimentation abîmés : fumée noire à gauche, étincelles à droite.
    if (this.fx && dt && (this.puff -= dt) < 0) { this.puff = 0.12; const at = (a, b, c) => this.root.localToWorld((this.v2 ??= new T.Vector3()).set(a, b, c)); if (w.engine < 0.7) { const q = at(-1, 1.2, 0.6); this.fx.smoke(q.x, q.y, q.z, 0.5 * (1 - w.engine), 0.45, 0.05, 1); } if (w.power < 0.7 && Math.random() > w.power) { const q = at(1, 1.2, 0.6); this.fx.sparks(q.x, q.y, q.z, 3, 2.4, null, [0.8, 1.7, 3]); } if (w.armor < 0.35 && Math.random() < 0.3) { const q = at((Math.random() - 0.5) * 2, 0.9, -0.8); this.fx.sparks(q.x, q.y, q.z, 2, 2); } if (this.wagonId === 'T007' && Math.abs(v) > 0.5) { const q = at(-Math.sign(v) * 1.1, 0.35, (Math.random() < 0.5 ? -1 : 1) * 0.72); this.fx.fire(q.x, q.y, q.z, 0.55, 1); } if (this.wagonId === 'T009') { const q = at((Math.random() - 0.5) * 4, 0.2, -1 - Math.random() * 2); this.fx.mist?.(q.x, q.y, q.z, [0.45, 0.62, 0.72], 0.16, 1); } }
  }
  dispose() { for (const g of this.guns) g.dispose(); this.secondaries([]); this.wagonPaint.dispose(); this.root.removeFromParent(); }
}
export function disposeMachines() { disposePlans(); disposePlatforms(); disposeSupports(); disposePosts(); disposeMaterials(); }
