// Viser la tête affichée, c'est toucher la tête : écart borné pour les 80 espèces dans tous leurs états jouables.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ids, foe, SHAPES } from './creatures-outils.mjs';
import { playable, gaps, swarm } from './creatures-tetes-outils.mjs';
import { headSpheres } from '../src/sim/posture.js';
import { Siege } from '../src/sim/siege.js';
import { norm } from '../src/sim/core.js';

test('la tête dessinée reste dans la sphère de tête, à moins de 0,9 rayon de son centre au pire instant et 0,75 en moyenne', () => {
  const bad = []; let n = 0; for (const id of ids) for (const c of playable(id)) { const g = gaps(id, c); if (id === 'Z033') continue; n++; assert.ok(Number.isFinite(g.mean), `${id} ${c.label} sans tête`); if (g.max > 0.9 || g.mean > 0.75) bad.push(`${id} ${c.label} : ${g.max.toFixed(2)} au pire, ${g.mean.toFixed(2)} en moyenne`); }
  assert.ok(n > 600, `${n} cas`); assert.deepEqual(bad, []);
});
test('Z033 : neuf rats sur dix courent dans une sphère de la nappe, et aucune sphère active n’est vide', () => { for (const o of [{}, { attack: true }, { count: 9 }, { count: 5 }, { count: 2 }, { count: 1 }]) { const s = swarm(o); assert.ok(s.inside > 0.9, JSON.stringify([o, s])); assert.equal(s.empty, 0, `sphère vide : ${JSON.stringify([o, s])}`); } });
test('un tir vers la tête en posture touche la tête, avec le tir réel du moteur', () => {
  const g = new Siege({ seed: 3 }); for (const id of ids) for (const c of playable(id)) {
    if (id === 'Z033') continue; const { label, kind, part, ...more } = c, f = foe(id, { heading: 0, z: -10, seed: 0.5, ...(SHAPES[id].low && { crawl: true }), ...more, t: 0.3 }); if (kind) f.act = { kind, seconds: 1, left: 1 - part };
    g.foes = [f]; g.props = []; for (const a of headSpheres(f)) { const o = { x: a.x, y: a.y + 2.5, z: 6 }, d = norm({ x: 0, y: (f.y ?? 0) + a.y - o.y, z: -10 + a.z - 6 }), h = g.trace(o, d); // Le museau cuirassé du Z039 passe devant sa tête : c'est sa règle, il faut attendre la gueule ouverte.
      assert.ok(h && (h.zone === 'head' || h.zone === 'weak' || h.part?.id === 'snout'), `${id} ${label} : ${h?.zone}`); }
  }
});
test('debout en marche, les gabarits de référence ne bougent pas', () => { for (const id of ids) if (!SHAPES[id].parts) { const f = foe(id), [a] = headSpheres(f); assert.deepEqual([a.y, a.z, a.r], [f.h - f.head, 0.08, f.head * 1.25], id); } });
test('Z029 : sous terre et pendant qu’il en sort, la tête dessinée reste dans sa sphère', () => {
  for (const c of [{ label: 'sillon' }, ...[0.2, 0.5, 1].map(part => ({ label: `sortie ${part}`, kind: 'erupt', part }))]) { const g = gaps('Z029', { state: 'burrow', y: -1.2, ...c }); assert.ok(g.max < 0.75, `${c.label} : ${g.max.toFixed(2)}`); }
});
