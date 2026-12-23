// Contrôle d'une tranche du catalogue : chaque costume est cousu aux quatre niveaux. Appelé par les fichiers pilots-tenues-*.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { COSTUMES, tailorFor } from '../src/render/pilots/outfit.js';
import { HEROES } from '../src/render/pilots/heroes.js';
import { baseBody, morph } from '../src/render/pilots/body.js';

const heroes = Object.keys(HEROES), fit = morph({}), trunk = baseBody()[0];
// Zones toujours couvertes d'une étoffe opaque : pointe du buste et entrejambe.
const zones = []; let apex = [0, 0, -1];
for (let v = 0; v < trunk.pos.length; v += 3) { const [x, y, z] = trunk.pos.slice(v, v + 3); if (x > 0.03 && x < 0.11 && y > 1.18 && y < 1.29 && z > apex[2]) apex = [x, y, z]; }
const torso = [];
for (let v = 0; v < trunk.pos.length / 3; v++) { const [x, y, z] = trunk.pos.slice(v * 3, v * 3 + 3), ax = Math.abs(x); if (z > 0 && Math.hypot(ax - apex[0], y - apex[1]) < 0.026 || ax < (z > -0.04 ? 0.022 : 0.009) && y > 0.797 && y < 0.872) zones.push(v); if (ax < 0.12 && y > 0.86 && y < 1.33) torso.push(v); }

export function slice(from, step) {
  test(`tenues ${from + 1}/${step} : quatre niveaux cousus, sous-couche opaque`, () => {
    assert.ok(zones.length > 60 && torso.length > 1000);
    Object.keys(COSTUMES).forEach((id, i) => {
      if (i % step !== from) return; const hero = heroes[(i * 7) % heroes.length];
      for (let level = 0; level < 4; level++) {
        const t = tailorFor(id, level, hero), cover = new Uint8Array(trunk.pos.length / 3), sheer = t.shells.filter(s => s.mat === 0 && s.layer > 0); assert.equal(sheer.length, 0, `${id} niveau ${level} : étoffe couleur chair`);
        for (const s of t.shells) if (s.i === 0 && s.m.length === cover.length) for (let v = 0; v < cover.length; v++) if (s.m[v] < 0) cover[v] = 1;
        for (const v of zones) assert.ok(cover[v], `${id} niveau ${level} : zone découverte en ${[...trunk.pos.slice(v * 3, v * 3 + 3)].map(n => n.toFixed(3))}`);
        if (level === 0) { const bare = torso.filter(v => !cover[v]).length; assert.ok(bare < torso.length * 0.02, `${id} : la version Tactical laisse ${bare} points du buste découverts`); }
        if (level !== i % 4) continue;
        const g = t.build(fit), a = g.attributes, n = a.position.count; assert.ok(n > 20000 && n < 160000, `${id} : ${n} sommets`);
        for (const k of ['position', 'normal', 'skinWeight', 'aMat', 'aEdge']) for (const x of a[k].array) if (!Number.isFinite(x)) assert.fail(`${id} niveau ${level} : ${k} non fini`);
        for (let j = 0; j < g.index.count; j++) if (g.index.array[j] >= n) assert.fail(`${id} : index hors limites`); g.dispose();
      }
    });
  });
}
