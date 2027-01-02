// Tourelles des équipières (MODE011) : même modèle que la vôtre, avec sa pilote, son arme et sa visée. Chaque page dessine l'autre ou les autres, jamais la sienne.
import * as T from 'three';
import { Turret } from '../render/machines.js';
import { Pilot } from '../render/pilot.js';
import { lookOf, standard, wear } from '../ui/look.js';
import { soil } from './soil.js';
import { Local } from '../net/local.js';

const GUN_BACK = 0.86;
// À distance : ce que l'autre page annonce (src/net/look.js), sinon l'héroïne d'origine. Sur cette machine : ce que le profil range. Le niveau de tenue est toujours celui de la personne qui regarde (wear, levelFor).
const plainly = hero => ({ costume: standard(hero), hair: null, colors: null });
const dressed = (app, hero) => { if (!app.remote) return lookOf(app, hero); const o = app.remote.session.theirs; return o?.hero === hero ? o : plainly(hero); };
const paintOf = (app, weapon) => (app.remote ? app.remote.session.theirs?.paints[weapon] : app.profile.data.weapons[weapon]?.paint) ?? undefined;
class Wing {
  constructor(app, w) { this.app = app; this.group = new T.Group(); app.scene.add(this.group); this.turret = new Turret(this.group); this.turret.lamp.visible = false; this.turret.fx = app.fx; this.pilot = new Pilot(this.group); this.ammo = w.gun.ammo; this.aim = new T.Vector3(0, 1.2, -20); this.goal = new T.Vector3(); this.arm(w); }
  arm(w) {
    const list = (w.secondaries ?? []).map(o => o.weapon).join(), paint = paintOf(this.app, w.weapon), key = [w.weapon, w.platform, list, paint, w.evolution].join(), theirs = this.app.remote?.session.theirs ?? null; if (this.hero !== w.hero || this.theirs !== theirs) { this.hero = w.hero; this.theirs = theirs; wear(this.pilot, w.hero, dressed(this.app, w.hero), this.app.options); }
    if (key === this.key) return; this.key = key; this.turret.platform(w.platform ?? 'T001'); this.turret.weapon(w.weapon, { paint, evolution: w.evolution ?? undefined }); this.turret.dressed = this.turret.key; /* la peinture d'une équipière ne colore pas vos propres tirs */ this.turret.secondaries((w.secondaries ?? []).map(o => ({ weapon: o.weapon, order: o.order })));
  }
  update(w, dt, time, live) {
    this.arm(w); this.turret.tall = this.pilot.fit?.S ?? 1; const g = this.group, a = w.aim, down = w.down > 0; g.position.set(w.x, w.y, w.z); g.rotation.y = w.yaw; g.updateMatrixWorld(true); if (a && live && !down) { this.goal.set(a.o.x + a.d.x * 26, a.o.y + a.d.y * 26, a.o.z + a.d.z * 26); g.worldToLocal(this.goal); } else this.goal.set(0, down ? 0.4 : 1.2, -20); this.aim.lerp(this.goal, Math.min(1, dt * 14));
    const shot = w.gun.ammo < this.ammo; this.ammo = w.gun.ammo; const firing = live && !!w.firing && !down && w.gun.reload <= 0; this.turret.update(dt, 0, this.aim, firing, w.gun.heat / 100, shot, { gun: w.gun, magazine: w.base.magazine, pilot: w.own?.pilot ?? w.pilot ?? w, secondaries: w.secondaries ?? [], hull: w.own?.hull });
    const ry = this.turret.gun.rotation.y, r = this.pilot.root; r.position.set(Math.sin(ry) * GUN_BACK, 0.725, -0.1 + Math.cos(ry) * GUN_BACK); r.rotation.y = ry; soil(this.pilot, w.own, dt); this.pilot.update(dt, time, { velocity: w.v, aimX: ry, aimY: this.turret.gun.rotation.x, firing, wind: this.app.fx.wind * 0.35 }); this.turret.gun.updateMatrixWorld(true); w.muzzle = this.turret.muzzle;
    if (down && dt && Math.random() < dt * 9) this.app.fx.smoke(w.x + (Math.random() - 0.5), 1.2, w.z, 0.5, 1.2, 0.08);
  }
  dispose() { this.pilot.dispose(); this.turret.dispose(); this.group.removeFromParent(); }
}
export function wings(app, g, fx, step, time) {
  const list = app.mode === 'fight' || app.mode === 'shop' ? g.wings ?? [] : [], all = app.wingSet ??= new Map(); for (const [k, o] of all) if (!list[k]) { o.dispose(); all.delete(k); }
  list.forEach((w, i) => { if (!all.has(i)) all.set(i, new Wing(app, w)); all.get(i).update(w, step, time, g.fighting); });
  // Deuxième joueuse à la manette sur cette machine : branchée dès qu'une telle partie est à l'écran, reprise comprise.
  const near = !!g.config?.second && !g.view && !app.remote; if (near && !app.local) app.local = new Local(app); else if (!near && app.local) { app.local.close(); app.local = null; } app.local?.frame();
}
