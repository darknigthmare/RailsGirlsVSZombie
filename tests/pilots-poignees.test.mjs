// Au poste de tir, les deux mains se ferment sur les poignées, coudes bas, pour les vingt héroïnes.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { Rig } from '../src/render/pilots/rig.js';
import { fitOf } from '../src/render/pilots/bench.js';
import { HEROES } from '../src/render/pilots/heroes.js';
import { POSES } from '../src/render/pilots/poses.js';
import { STYLE, stance } from '../src/render/pilots/acts.js';
import { GRIP, cradle } from '../src/render/machines/bits.js';

test('les mains tiennent les poignées, coudes sous les épaules', () => {
  for (const hero of Object.keys(HEROES)) {
    const fit = fitOf(hero), S = fit.S, rig = new Rig(fit), hand = h => ({ ...h, at: [(GRIP[0] + 0.034) / S, (0.88 + GRIP[1]) / S, (0.782 - GRIP[2]) / S] }), P = POSES.Tourelle; rig.aim(stance({ ...P, R: hand(P.R), L: hand(P.L) }, STYLE[hero]), { lift: 0, ankle: fit.joints.footL[1], pitch: 0 }); rig.step(1); rig.b.root?.updateMatrixWorld?.(true); rig.root.updateMatrixWorld(true);
    for (const [n, s] of [['R', -1], ['L', 1]]) {
      const at = k => rig.b[k].getWorldPosition(new T.Vector3()), fingers = ['index', 'major', 'annul', 'petit'].map(f => rig.b[f + 'A' + n]).filter(Boolean); assert.ok(fingers.length >= 3);
      const palm = fingers.reduce((v, b) => v.add(b.getWorldPosition(new T.Vector3())), new T.Vector3()).divideScalar(fingers.length).lerp(at('hand' + n), 0.3), d = palm.distanceTo(new T.Vector3(s * GRIP[0], 0.895 + GRIP[1], 0.86 - GRIP[2]));
      assert.ok(d < 0.06, `${hero} ${n} : paume à ${(d * 100).toFixed(1)} cm de la poignée`); const e = at('fore' + n), a = at('arm' + n); assert.ok(e.y < a.y - 0.12, `${hero} ${n} : coude trop haut`); assert.ok(Math.abs(e.x) < Math.abs(a.x) + 0.16, `${hero} ${n} : coude trop écarté`);
    }
  }
});

test('toutes les armes portent deux poignées au même endroit', () => {
  for (const style of ['spade', 'stock', 'none', 'loop']) { const near = new Set(), note = p => { for (const s of [-1, 1]) if (Math.hypot(p[0] - s * GRIP[0], p[1] - GRIP[1], p[2] - GRIP[2]) < 0.02) near.add(s); }, k = new Proxy({}, { get: (_, m) => (...a) => { if (m === 'rod') note([a[3], a[4], a[5]]); if (m === 'tube') a[1].forEach(note); return k; } }); cradle(k, style); assert.equal(near.size, 2, style); }
});
