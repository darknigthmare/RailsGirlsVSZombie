// Corps des 80 infectés : chaque fiche et chaque variante se construit, à la bonne taille, sans valeur invalide.
import test from 'node:test';
import { ids, Horde, species, fx, finite, foe, sound, ROSTER, SHAPES, T, assert } from './creatures-outils.mjs';

test('les 80 fiches existent, avec une fiche de taille', () => { for (const id of ids) { assert.ok(ROSTER[id], id); assert.ok(SHAPES[id]?.h > 0, id); } });
test('chaque variante donne un corps complet, à la bonne taille et sans violet', () => {
  for (const id of ids) for (let v = 0; v < ROSTER[id].n; v++) {
    const m = ROSTER[id].make(v), g = m.geometry(2), a = g.attributes; assert.ok(g.index.count > 900, `${id}.${v} trop simple`); for (const k in a) assert.ok(finite([...a[k].array]), `${id}.${v} ${k}`); assert.ok(Math.max(...a.skinIndex.array) < Object.keys(m.J).length, id);
    // Violet réservé à Genesis : aucun sommet franchement violet.
    const c = a.color, hsl = {}, tint = new T.Color(); let violet = 0; for (let i = 0; i < c.count; i++) { tint.setRGB(c.getX(i), c.getY(i), c.getZ(i)).getHSL(hsl); if (hsl.h > 0.7 && hsl.h < 0.83 && hsl.s > 0.3 && hsl.l > 0.12) violet++; } assert.ok(violet < 12, `${id}.${v} : ${violet} sommets violets`);
    g.computeBoundingBox(); const h = g.boundingBox.max.y / m.h; assert.ok(h > 0.35 && h < 1.75, `${id}.${v} hauteur ${h.toFixed(2)}`);
  }
});
test('les silhouettes diffèrent : aucune espèce ne partage ses points avec une autre', () => { const seen = new Map(); for (const id of ids) { const g = ROSTER[id].make(0).geometry(2), key = g.attributes.position.count + ':' + g.boundingBox.max.toArray().map(v => v.toFixed(3)); assert.ok(!seen.has(key), `${id} = ${seen.get(key)}`); seen.set(key, id); } });
test('quelques corps au niveau le plus fin', () => { for (const id of ['Z001', 'Z027', 'Z034', 'Z045', 'Z063', 'Z080']) { const m = ROSTER[id].make(0), g = m.fine(); assert.ok(g.index.count / 3 < 90000, id); assert.ok(finite([...g.attributes.position.array]), id); assert.ok(g.attributes.aWear, id); } });

test('formes simplifiées pour les phobies, et trois niveaux de détail', () => {
  const h = new Horde(new T.Scene(), fx, 1); Object.assign(h.phobia, { insects: true, rats: true }); const kinds = new Set(); for (const id of ids) if (ROSTER[id].phobia) { kinds.add(ROSTER[id].phobia); assert.ok(ROSTER[id].plain, id); const f = foe(id); h.spawn(f); h.update(0.016, 0.1); assert.ok(h.live.get(f.uid).plain, id); } assert.deepEqual([...kinds].sort(), ['insects', 'rats']); h.dispose();
  for (const id of ['Z001', 'Z031']) for (const l of [0, 1, 2]) assert.ok(species(id, 0, l).geometry.index.count > 0);
});
