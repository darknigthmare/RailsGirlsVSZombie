// Une main ou un avant-bras ne traverse jamais le corps, et aucune main ne s'attarde devant l'entrejambe ni sur la poitrine.
// Toutes les poses de studio, les attentes, les victoires et tous les gestes, pour chaque corps, en tenue de base et en tenue Legends.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { Pilot } from '../src/render/pilot.js';
import { HEROES, MANNERS } from '../src/render/pilots/heroes.js';
import { POSES } from '../src/render/pilots/poses.js';
import { clips } from '../src/render/pilots/acts.js';
import { NAMES } from '../src/render/pilots/body.js';

const DEEP = 0.004, names = Object.keys(HEROES), costume = h => 'C' + (301 + names.indexOf(h)), mm = v => (v * 1000).toFixed(1) + ' mm';
// Place interdite à une main, lue dans le corps de référence : devant l'entrejambe à moins de 5 cm, sur la poitrine à moins de 3 cm.
const kept = q => { if (q.tag !== 'main' || q.at.leg || !(q.at.z > 0)) return ''; const x = Math.abs(q.at.x), y = q.at.y, gap = -q.d; return x < 0.075 && y > 0.78 && y < 0.93 && gap < 0.05 ? 'entrejambe' : x > 0.015 && x < 0.125 && y > 1.19 && y < 1.31 && q.at.z > 0.03 && gap < 0.03 ? 'poitrine' : ''; };
// Contrôle indépendant du champ de distance : les sommets habillés de la main contre ceux du buste et des cuisses, os appliqués.
function meshDepth(p) {
  p.group?.updateMatrixWorld(true); p.model.updateMatrixWorld(true); p.skeleton.update();
  const g = p.body.geometry, P = g.attributes.position, N = g.attributes.normal, I = g.attributes.skinIndex, W = g.attributes.skinWeight, M = g.attributes.aMat, R = g.attributes.aRest, v = new T.Vector3(), core = [], hand = [], m = new T.Matrix4();
  for (let i = 0; i < P.count; i++) { let b = 0; for (let c = 1; c < 4; c++) if (W.getComponent(i, c) > W.getComponent(i, b)) b = c; if (W.getComponent(i, b) < 0.8) continue; const n = NAMES[I.getComponent(i, b)], loose = M.getW(i) - Math.floor(M.getW(i)) > 0.2; if (loose) continue; const h = /^(hand|index|majeur|annul|petit|pouce)/.test(n), t = /^(hips|spine|chest|leg[RL])$/.test(n); if (!h && !t) continue; if (h && i % 5) continue; if (t) { const x = R.getX(i), z = R.getZ(i) + 0.01, rx = /^leg/.test(n) ? x - Math.sign(x) * 0.082 : x, l = Math.hypot(rx, z) || 1; if ((N.getX(i) * rx + N.getZ(i) * z) / l < 0.4) continue; } /* doublure et ourlets tournés vers la peau : hors du compte */ p.body.getVertexPosition(i, v.set(0, 0, 0)); m.fromArray(p.skeleton.boneMatrices, I.getComponent(i, b) * 16).premultiply(p.body.bindMatrixInverse); (h ? hand : core).push([v.x, v.y, v.z, ...new T.Vector3(N.getX(i), N.getY(i), N.getZ(i)).transformDirection(m).toArray()]); }
  let worst = 0; for (const a of hand) { let best = 9, k = null; for (const b of core) { const d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; if (d < best) { best = d; k = b; } } if (k && best < 0.03 ** 2) worst = Math.max(worst, -((a[0] - k[0]) * k[3] + (a[1] - k[1]) * k[4] + (a[2] - k[2]) * k[5])); }
  return { worst, hands: hand.length, core: core.length };
}

export function guard(from, to) {
  for (const h of names.slice(from, to)) test(`${h} : mains et avant-bras hors du corps, poses et gestes`, () => {
    const p = new Pilot(new T.Group()), faults = [];
    for (const id of ['C001', costume(h)]) {
      p.dress(h, id, { level: 0 }); const g = p.rig.guard; assert.ok(g.pad?.some(v => v > 0), 'épaisseur de la tenue absente');
      const look = rows => { const d = g.measure(p.rig.out, p.rig.off, rows); assert.ok(Number.isFinite(d)); return d; };
      for (const n in POSES) { if (n === 'Tourelle') continue; p.playing = null; p.rest = 1e9; p.pose(n); p.snap = true; p.update(1 / 60, 1, { idle: true }); const rows = [], d = look(rows); if (d > DEEP) faults.push(`${id} ${n} : ${mm(d)}`); for (const w of new Set(rows.map(kept))) if (w) faults.push(`${id} ${n} : main ${w}`); }
      p.pose(null);
      for (const idle of [true, false]) for (const [f, dir] of clips(h)) {
        if (!idle && f === 'joie') continue; p.playing = null; p.rest = 1e9; p.ended = null; p.snap = true; p.update(1 / 60, 1, { idle }); p.act(f, dir); if (!p.playing) continue;
        const n = Math.ceil(p.playing.seconds * 24), near = {}; let deep = 0; for (let i = 0; i < n; i++) { p.rest = 1e9; p.update(1 / 24, 1 + i / 24, { idle }); const rows = []; deep = Math.max(deep, look(rows)); for (const w of new Set(rows.map(kept))) if (w) near[w] = (near[w] ?? 0) + 1; }
        const what = `${id} ${f} ${dir}${idle ? '' : ' au poste'}`; if (deep > DEEP) faults.push(`${what} : ${mm(deep)}`); for (const w in near) if (near[w] > 3) faults.push(`${what} : main ${w}, ${near[w]} images`); // un passage bref reste permis, jamais une pose
      }
      p.playing = null; p.rest = 1e9; p.pose(MANNERS[h][2]); p.snap = true; p.update(1 / 60, 1, { idle: true }); const mesh = meshDepth(p); assert.ok(mesh.hands > 60 && mesh.core > 400, `${id} : ${JSON.stringify(mesh)}`); if (mesh.worst > 0.006) faults.push(`${id} attente, sommets : ${mm(mesh.worst)}`); p.pose(null);
    }
    assert.deepEqual(faults, []);
  });
}
