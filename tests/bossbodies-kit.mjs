// Outils des essais de corps de boss : scène muette, foe factice, contrôle des os.
import * as T from 'three';
import { SHAPES } from '../src/sim/shapes.js';
export const fx = new Proxy({}, { get: () => () => {} });
export const world = () => ({ scene: new T.Scene(), fx, quality: 2 });
export const dummy = (id, more) => ({ ...SHAPES[id], id, uid: 1, x: 0, y: 0, z: 0, heading: 0.4, hp: 1, max: 1, state: 'walk', t: 0, lasts: 0, stage: 0, open: false, slow: 0, seed: 0.5, side: 1, boss: true, parts: SHAPES[id].parts?.map(p => ({ ...p })), ...more });
// Aucun os n'a de position, de rotation ou d'échelle invalide.
export function sane(e, tell) { e.holder.updateMatrixWorld(true); for (const b of Object.values(e.b)) for (const v of b.matrixWorld.elements) if (!Number.isFinite(v)) throw new Error(`${tell} : os ${b.name}`); for (const h of e.halos) if (!Number.isFinite(h.u.uA.value)) throw new Error(`${tell} : halo`); }
// Joue tous les états, toutes les phases et toutes les pièces, puis l'entrée et la mort.
export function perform(species, id, step = 0.1) {
  const w = world(), f = dummy(id), e = species.make(w, f), states = ['enter', ...Object.keys(SHAPES[id].states ?? { walk: 1 }), 'attack', 'état_inconnu']; let t = 0; w.scene.add(e.holder);
  const run = (n, tell) => { for (let i = 0; i < n; i++) { t += step; f.t += step; f.x += 0.05; species.pose(e, step, t, w); } sane(e, tell); };
  f.lasts = 2.6; f.state = 'enter'; f.t = 0; run(30, id + ' entrée'); f.lasts = 0;
  for (const stage of [0, 1, 2, 3]) for (const st of states) { f.stage = stage; f.state = st; f.t = 0; f.open = stage % 2 === 1; for (const p of f.parts ?? []) { p.off = (stage + p.id.length) % 2 === 0; p.hot = !p.off && stage > 0; } run(4, `${id} ${st} ${stage}`); }
  for (let i = 0; i < 70; i++) species.die(e, step, w); sane(e, id + ' mort'); e.free(); const again = species.make(w, dummy(id)); if (again !== e) throw new Error(id + ' : acteur non réutilisé'); species.pose(e, step, t, w); sane(e, id + ' reprise'); e.free(); return e;
}
