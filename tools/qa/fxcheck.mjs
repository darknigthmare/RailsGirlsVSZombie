// Vérifie sans navigateur que chaque super-arme, variante, objet et allié joue sans erreur ni valeur invalide. Usage : node tools/qa/fxcheck.mjs
import * as T from 'three';
import { Fx } from '../../src/render/fx.js';
import { SUPER, VARIANT, SUPER_COLOR } from '../../src/render/fx/supers.js';
import { propMesh, PROP_KINDS, Cast, personMesh } from '../../src/render/fx/props.js';
import { REACTION } from '../../src/render/fx/reactions.js';
import { HERO, DUO, scene as sceneOf } from '../../src/render/fx/heroes.js';
import { WEAPON } from '../../src/render/fx/styles.js';
import { FLYING } from '../../src/render/fx/shots.js';
import { bible } from '../../src/sim/core.js';

const fx = new Fx(new T.Scene(), 1), app = { time: 1, bump() {}, shake: 0, flash: 0, options: {}, sky: { uniforms: {} }, game: { pilot: { x: 0, y: 0, z: 0, v: 3 }, gens: [{ uid: 1, x: 3, z: 2, hp: 5, max: 10 }, { uid: 2, x: -3, z: 2, hp: 9, max: 10 }], foes: [{ x: 1, z: -9, hp: 1, h: 1.7 }, { x: 3, z: -9, hp: 1, h: 1.7 }] } };
let t = 0; const run = n => { for (let i = 0; i < n; i++) { t += 1 / 30; fx.update(1 / 30, t, 0); } for (const l of [fx.soft, fx.hot]) for (const p of l.list) for (const k of ['x', 'y', 'z', 'r', 'gr', 'b', 's0', 's1', 'life']) if (!Number.isFinite(p[k])) throw Error(`valeur invalide ${k} (genre ${p.k})`); };
const need = (o, keys, what) => { const missing = keys.filter(k => !o[k]); if (missing.length) throw Error(`${what} : manque ${missing}`); console.log(`${what} : ${keys.length}`); };
need(WEAPON, Object.keys(bible.weapons), 'armes'); need(REACTION, Object.keys(bible.synergies), 'réactions'); need(HERO, Object.values(bible.heroes).map(h => h.name), 'pilotes'); need(DUO, Object.keys(bible.duos), 'duos'); need(SUPER, Object.keys(bible.supers), 'super-armes');
for (const f of Object.values(REACTION)) { f(fx, { x: 0, y: 1, z: -8 }, { pilot: { x: 0, z: 0 } }); run(10); }
for (const h of [...Object.values(HERO), ...Object.values(DUO)]) { const s = sceneOf(app, 1 / 30); for (const k of ['skill', 'start', 'tool']) h[k]?.(fx, s); for (let i = 0; i < 12; i++) { h.tick(fx, s); run(1); } }
for (const w of [...Object.keys(WEAPON), 'W060']) for (const launched of [false, true]) { fx.shoot({ x: 0, y: 1.6, z: -1 }, { x: 1, y: 0, z: -15, ground: true }, w, { launched }); run(4); }
for (const id in SUPER) for (const v in VARIANT) { const s = { app, ...sceneOf(app, 1 / 30), u: { x: 0, z: -9 }, b: { x: 0, z: -9 }, k: 1 }, S = SUPER[id]; S.start?.(fx, s); for (let i = 0; i < 30; i++) { S.step?.(fx, s); VARIANT[v](fx, s, SUPER_COLOR[id]); if (i % 9 === 0) { S.impact?.(fx, s, { x: 1, z: -8, r: 3 }); S.pulse?.(fx, s, { x: 0, z: 0, r: 12 }); S.arc?.(fx, s, { a: { x: 0, y: 24, z: -8 }, b: { x: 1, y: 1, z: -8 } }); } run(1); } S.end?.(fx, s); }
for (const e of [...Object.keys(bible.elements ?? {}), null]) { fx.explosion(0, 0.5, -9, 1, { r: 3, element: e }); run(12); }
for (const k of PROP_KINDS) propMesh({ kind: k }); personMesh(1, true); for (const k of Object.keys(FLYING)) FLYING[k].make();
const cast = new Cast(fx.scene, fx), g = { props: [{ id: 'chest', kind: 'chest', x: 0, y: 0.6, z: -4, hp: 1 }, { id: 'q', kind: 'inconnu', x: 1, y: 1, z: -4, hp: 1 }], allies: [{ uid: 4, kind: 'civils', people: 4, x: 2, y: 0, z: -5, hp: 50, max: 100 }] };
for (let i = 0; i < 9; i++) { g.allies[0].x += 0.05; cast.update(g, 1 / 30, t); run(1); } g.props[0].hp = 0; g.props = []; g.allies = []; for (let i = 0; i < 80; i++) { cast.update(g, 1 / 30, t); run(1); }
if (cast.leaving.length || cast.people.size || cast.props.size) throw Error('objets restants'); fx.clear(); fx.dispose(); // Machines : aucune valeur folle, et un compte de triangles raisonnable pour chaque plateforme, chaque arme et chaque générateur.
{
  const { PLATFORM_MODELS, LIVERIES, platformPlan } = await import('../../src/render/machines/platforms.js'), { GEN_MODELS, Generators, RANK } = await import('../../src/render/machines/generators.js'), { WEAPON_MODELS, weaponPlan } = await import('../../src/render/machines/weapons.js'), { Scene } = await import('three');
  const size = q => { const p = q.plan ?? q; let n = 0; for (const m of [...p.fixed, ...p.moving.flatMap(q => q.meshes)]) { const a = m.geometry.attributes.position.array; for (const v of a) if (!Number.isFinite(v)) throw Error('NaN'); n += a.length / 9; } return n; }, top = {};
  const weigh = (kind, id, plan) => { const n = Math.round(size(plan)); if (n > (top[kind]?.[1] ?? 0)) top[kind] = [id, n]; if (n < 300 || n > 60000) throw Error(kind + ' ' + id + ' : ' + n + ' triangles'); };
  for (const id of Object.keys(WEAPON_MODELS)) weigh('arme', id, weaponPlan(id)); for (const id of Object.keys(PLATFORM_MODELS)) weigh('plateforme', id, platformPlan(id)); for (const l of Object.keys(LIVERIES)) weigh('livrée', l, platformPlan('T001', l));
  const g = new Generators(new Scene(), new Proxy({}, { get: () => () => {} })), ids = Object.keys(GEN_MODELS); for (const id of ids) for (const branch of Object.keys(RANK)) for (const rank of [0, 1, 2, 3]) weigh('générateur', id, g.plan(id, branch, rank));
  g.update(ids.map((id, slot) => ({ id, slot, x: slot * 3, z: -4, hp: slot * 8, max: 100, off: slot % 3 ? 0 : 2, guard: slot % 2 })), 0.02, 1, true); g.dispose(); console.log('machines les plus lourdes :', JSON.stringify(top));
}
console.log('aucune erreur');
