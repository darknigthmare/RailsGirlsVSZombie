// Décors M007 à M015 sans carte graphique : chacun se construit, suit une vraie partie, garde un budget raisonnable et rend tout à la fin.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { Siege } from '../src/sim/siege.js';

// Dessin en deux dimensions factice : seules les mesures de texte comptent.
const pen = new Proxy({ measureText: s => ({ width: String(s).length * 80 }), createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({
  addColorStop() {} }) }, { get: (o, k) => (k in o ? o[k] : () => {}), set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) };
const IDS = ['M007', 'M008', 'M010', 'M011', 'M012', 'M013', 'M015'], renderer = new Proxy({ shadowMap: {}, capabilities: { getMaxAnisotropy: () => 8 } }, {
  get: (o, k) => (k in o ? o[k] : k === 'getRenderTarget' ? () => null : () => {}), set: () => true });

for (const id of IDS) test(`${id} : décor complet`, async () => {
  const { default: Decor } = await import(`../src/render/maps/${id}.js`), scene = new T.Scene(), decor = new Decor({ scene, renderer, quality: 1 });
  assert.ok(decor.sky && decor.view, 'ciel et cadrage'); decor.update(0, false, 1 / 60, null); decor.update(1, true, 1 / 60, undefined);
  let lights = 0, marked = 0, chunks = 0, tris = 0, bad = '';
  scene.traverse(o => {
    if (o.isPointLight || o.isSpotLight) lights++; if (o.userData.chunk) chunks++;
    const l = o.userData.light; if (l) { marked++; assert.ok(l.color?.isColor && Number.isFinite(l.power) && l.radius > 0, `lumière mal décrite : ${o.name}`); }
    if (!o.isMesh || !o.geometry?.attributes.position) return; const g = o.geometry; tris += (g.index?.count ?? g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1);
    for (const v of g.attributes.position.array) if (!Number.isFinite(v)) { bad = o.name || o.material?.type; break; }
  });
  assert.equal(bad, '', 'position non finie'); assert.ok(lights <= 16, `${lights} lumières`); assert.ok(marked > 5, `${marked} sources signalées`);
    assert.ok(chunks >= 3, `${chunks} zones`); assert.ok(tris < 1.6e6, `${Math.round(tris)} triangles`);
  // Une journée complète : le décor suit la partie sans se tromper, puis à un jour où tout est tombé.
  for (const day of [1, 9]) {
    const game = new Siege({ map: id, seed: 5 }); game.phase = 'construction'; game.day = day; game.startDay();
    for (let i = 0; i < 2400; i++) { game.step(1 / 60, {}); game.drain(); if (i % 4 === 0) decor.update(i / 60, false, 1 / 15, game);
      if (i === 300) for (const p of [...game.props]) if (p.drawn) game.hitProp(p, 999); }
    scene.updateMatrixWorld(true); scene.traverse(o => { if (o.matrixWorld.elements.some(v => !Number.isFinite(v))) bad = o.name || o.type; }); assert.equal(bad, '', 'matrice non finie');
  }
  let freed = 0; const list = []; scene.traverse(o => { if (o.geometry) list.push(o.geometry); }); for (const g of new Set(list)) g.addEventListener('dispose', () => freed++);
  decor.dispose(); assert.equal(scene.children.length, 0, 'la scène est vide'); assert.ok(freed >= new Set(list).size, `${freed} géométries rendues sur ${new Set(list).size}`);
  console.log(id, Math.round(tris / 1000) + 'k triangles', lights, 'lumières', marked, 'sources', chunks, 'zones');
});
