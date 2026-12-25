// Décors M009, M014 et M016 à M020 sans carte graphique : construction, vraie partie suivie à deux jours différents, budget de triangles, lumières signalées, zones, libération complète.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { Siege } from '../src/sim/siege.js';

const IDS = ['M009', 'M014', 'M016', 'M017', 'M018', 'M019', 'M020'], nothing = () => {};
const pen = new Proxy({ measureText: s => ({ width: String(s).length * 80 }), createRadialGradient: () => ({ addColorStop: nothing }), createLinearGradient: () => ({ addColorStop: nothing }) }, { get: (o, k) => o[k] ?? nothing, set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) };
const renderer = new Proxy({ shadowMap: {}, capabilities: { getMaxAnisotropy: () => 8 }, getRenderTarget: () => null, getClearAlpha: () => 0, getClearColor: c => c }, { get: (o, k) => o[k] ?? nothing, set: () => true });
const broken = scene => { let bad = ''; scene.updateMatrixWorld(true); scene.traverse(o => { if (o.matrixWorld.elements.some(v => !Number.isFinite(v))) bad = o.name || o.type; }); return bad; };

for (const id of IDS) test(`${id} : décor complet`, async () => {
  const { default: Decor } = await import(`../src/render/maps/${id}.js`), scene = new T.Scene(), decor = new Decor({ scene, renderer, quality: 1 }); assert.ok(decor.sky?.indoor || decor.sky?.hours?.length >= 2, 'palette du ciel');
  let lights = 0, marked = 0, chunks = 0, tris = 0, bad = ''; const all = new Set();
  scene.traverse(o => {
    if (o.isPointLight || o.isSpotLight) lights++; if (o.userData.chunk) chunks++; const l = o.userData.light; if (l) { marked++; assert.ok(l.color !== undefined && Number.isFinite(l.power) && l.radius > 0, 'source mal décrite'); }
    const g = o.geometry; if (!g?.attributes.position) return; all.add(g); tris += (g.index?.count ?? g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); if (g.attributes.position.array.some(v => !Number.isFinite(v))) bad = o.material?.type ?? '?';
  });
  assert.equal(bad, '', 'position non finie'); assert.ok(lights <= 24, `${lights} lumières`); assert.ok(marked > 3 && chunks >= 2, `${marked} sources, ${chunks} zones`); assert.ok(tris < 1.2e6, `${Math.round(tris)} triangles`);
  decor.update(0, false, 1 / 60, null); decor.update(1, true, 1 / 60, undefined);
  for (const day of [1, 9]) {
    const game = new Siege({ map: id, seed: 5 }); game.phase = 'construction'; game.day = day; game.startDay();
    for (let i = 0; i < 1800; i++) { game.step(1 / 60, {}); for (const e of game.drain?.() ?? []) decor.event?.(e, game); if (i % 4 === 0) decor.update(i / 60, false, 1 / 15, game); if (i === 300) for (const p of [...game.props]) if (p.drawn) game.hitProp?.(p, 999); }
    assert.equal(broken(scene), '', 'matrice non finie'); for (const w of decor.waters ?? []) assert.ok(Number.isFinite(w.height(3, -20)), 'hauteur de l’eau');
  }
  let freed = 0; for (const g of all) g.addEventListener('dispose', () => freed++); decor.dispose(); assert.equal(scene.children.length, 0, 'scène vidée'); assert.ok(freed >= all.size, `${freed} géométries rendues sur ${all.size}`);
  console.log(id, `${Math.round(tris / 1000)}k triangles, ${lights} lumières, ${marked} sources, ${chunks} zones`);
});
