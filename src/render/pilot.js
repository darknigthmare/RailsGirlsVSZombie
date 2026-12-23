// Les pilotes : corps, visage, coiffure et tenue construits en code. Contrat : dress(), expression(), pose(), look(), talk(), wear(), update().
import * as T from 'three';
import { G } from './env.js';
import { morph } from './pilots/body.js';
import { headGeometry } from './pilots/head.js';
import { HEROES, MORPHS, EXPRESSIONS, MANNERS } from './pilots/heroes.js';
import { Rig, Strands } from './pilots/rig.js';
import { Tailor } from './pilots/tailor.js';
import { clothMaterial, clothLine, faceMaterial, hairMaterial, plainLine } from './pilots/shader.js';
import { HAIR, buildHair } from './pilots/hair.js';
import { POSES } from './pilots/poses.js';

export { EXPRESSIONS, POSES, HAIR };
export const OUTFITS = { Tactical: 1, Glamour: 1 };
const linear = h => new T.Color(h), vec = (...a) => new T.Vector4(...a);
export class Pilot {
  constructor(scene) { this.root = new T.Group(); this.scene = scene; scene.add(this.root); this.motion = 1; }
  dress(hero, costume, { hair, level, colors } = {}) {
    const h = HEROES[hero], fit = morph({ ...MORPHS[h.morph], height: 170 });
    const st = this.st = { cloth: vec(0, 0, 0, 1), wear: { value: 0 }, glow: { value: 1 }, skinShade: { value: new T.Color(...h.shade) }, hang: { value: Array.from({ length: 64 }, () => new T.Vector3()) }, blow: { value: 1 } };
    const col = [0x888888, 0xcccccc, 0x333333, 0xbbbbbb, 0xaa3355, 0x66ddff, h.skin, 0x1a181d, 0xf4f0ee, h.hair[0], h.nail, 0x8899aa].map(linear);
    const t = new Tailor(); t.shell(q => Math.max(q.y - 1.31, 1.17 - q.y, q.arm), { off: 0.003, slot: 0, trim: 1, tw: 0.006, relax: 8 }).shell(q => Math.max(q.y - 0.955, (q.z > 0 ? 0.80 + 0.75 * q.ax : 0.80 + 0.3 * q.ax) - q.y, q.ax - 0.19), { off: 0.003, trim: 1, tw: 0.006 }); const geo = t.build(fit), rig = this.rig = new Rig(fit), g = new T.Group();
    const mesh = new T.SkinnedMesh(geo, clothMaterial(col, st)); mesh.add(rig.root); const sk = new T.Skeleton(rig.list, rig.list.map(b => new T.Matrix4().makeTranslation(-rig.rest[b.name].x, -rig.rest[b.name].y, -rig.rest[b.name].z))); mesh.bind(sk, new T.Matrix4()); mesh.castShadow = true; mesh.receiveShadow = false; mesh.frustumCulled = false;
    const line = new T.SkinnedMesh(geo, clothLine(col, st)); line.bind(sk, new T.Matrix4()); line.frustumCulled = false; g.add(mesh, line);
    const e = h.eye, u = this.face = { uE: { value: Array.from({ length: 7 }, () => vec()) }, uEye: { value: [vec(e.cx, e.cy, e.tilt, e.w), vec(e.up, e.lo, e.pk, e.lash), vec(e.rx, e.ry, 0.6, h.mouth[1]), vec(33, 17.5, h.brow[0], h.brow[1])] }, uIris: { value: linear(h.iris[0]) }, uIris2: { value: linear(h.iris[1]) }, uLash: { value: linear(h.lash) }, uBrow: { value: linear(h.brow[3]) }, uLip: { value: linear(h.lip) }, uShade: { value: linear(h.lip).multiplyScalar(0.55) }, uMake: { value: vec(h.make[0] * 0.55, h.make[1] * 0.5, h.mouth[0], h.brow[2]) }, uSkin: { value: linear(h.skin) }, uTint: { value: linear(h.skin) }, uBang: { value: vec(1.70, 0, 0, 1) }, uMark: { value: vec(...(h.mark ?? [0]), 0, 0, 0).setComponent(3, h.mark?.[3] ?? 0) } };
    const hg = headGeometry(h.f), geoH = new T.BufferGeometry(); geoH.setAttribute('position', new T.BufferAttribute(hg.pos, 3)); geoH.setAttribute('normal', new T.BufferAttribute(hg.nor, 3)); geoH.setIndex(new T.BufferAttribute(hg.idx, 1));
    const head = new T.Group(); head.scale.setScalar(fit.head); head.position.set(0, -1.478 * fit.head, 0.004 * fit.head); rig.b.head.add(head); const hm = new T.Mesh(geoH, faceMaterial(u, st)); hm.castShadow = true; head.add(hm, new T.Mesh(geoH, plainLine(u, st)));
    const H = buildHair(hair ?? h.cut), gh = new T.BufferGeometry(); for (const [n, k, w] of [['position', 'pos', 3], ['normal', 'nor', 3], ['aTan', 'tan', 3], ['aHair', 'hair', 4], ['aTone', 'tone', 4]]) gh.setAttribute(n, new T.BufferAttribute(H[k], w)); gh.setIndex(H.idx);
    const uh = { uHair: { value: linear(h.hair[0]) }, uHair2: { value: linear(h.hair[1]) }, uHair3: { value: linear(h.hair[2]) }, uScalp: { value: linear(h.skin) }, uHairK: { value: vec(h.fade[0], h.fade[1], H.holo || (H.energy ? 2 : 0), H.energy * 0.5) } }; const hh = new T.Mesh(gh, hairMaterial(uh, st)); hh.castShadow = true; hh.frustumCulled = false; const hl = new T.Mesh(gh, plainLine(uh, st, true)); hl.frustumCulled = false; head.add(hh, hl); this.strands = new Strands(H.chains, st.hang); this.headScale = fit.head;
    this.headBase = head; g.rotation.y = Math.PI; this.root.add(g); this.set(EXPRESSIONS.Neutre); this.heel = { lift: 0, ankle: 0.085, pitch: 0 };
    rig.aim(POSES.Repos, this.heel); rig.step(1);
  }
  set(x) { const E = this.face.uE.value; for (const i of [0, 1]) { E[i].set(x.o[i], x.s, x.a, x.p); E[3 + i].set(...x.b); } E[2].set(...x.g, x.r, x.l); E[5].set(...x.m); E[6].set(...x.x); }
  update(dt, t, { wind = 0 } = {}) { if (!this.rig) return; this.rig.step(1); this.root.updateWorldMatrix(true, true); this.strands.step(Math.min(dt, 0.05), this.headBase, this.rig.b.chest, this.headScale, { wind, time: t, amount: this.motion }); }
}
