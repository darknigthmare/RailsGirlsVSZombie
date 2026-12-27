// Ce qu'on quitte se libère : décor de carte, figurine d'Elysium ; et le voile d'Elysium rend toujours la main.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { Decor } from '../src/render/maps/base.js';
import { Figure, ARCHETYPES, clearFigures } from '../src/ui/elysium/figures.js';
import { lightSet } from '../src/ui/elysium/matter.js';
import { Hub } from '../src/ui/elysium/hub.js';
import { SERVICES } from '../src/ui/elysium/services.js';

test('un décor rend aussi les tampons de ses pièces répétées et l’ombre de ses lampes', () => {
  const scene = new T.Scene(), d = new Decor({ scene, renderer: null, quality: 1 }, { ground: null }); let gone = 0;
  const mesh = d.add(new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 3)); for (const o of [mesh, mesh.geometry, mesh.material]) o.addEventListener('dispose', () => gone++);
  const lamp = d.add(new T.PointLight()); let dark = 0; lamp.dispose = () => dark++; d.dispose(); assert.equal(gone, 3); assert.equal(dark, 1); assert.equal(scene.children.length, 0);
});
test('une figurine de près libère sa forme même si un portrait a vidé le cache sous elle', () => {
  const f = new Figure('civil3', ARCHETYPES[3], lightSet(), true); let gone = 0; clearFigures(); f.mesh.geometry.addEventListener('dispose', () => gone++); f.dispose(); assert.equal(gone, 1);
});
const hub = () => { const h = Object.assign(Object.create(Hub.prototype), { log: [], stack: [{ view: 'x', args: [] }], cards: {} }); h.veil = async on => { h.log.push(on ? 'noir' : 'jour'); }; h.play = () => {}; h.map = () => h.log.push('plan'); h.depot = { pick: () => ({ room: 'Q15' }), cam: { h: 1 } }; return h; };
test('derrière le voile d’Elysium, ni retour ni clic ; le dernier choix demandé est monté', async () => {
  const h = hub(); let open; const wait = new Promise(r => { open = r; }), end = h.curtain(async () => { await wait; h.log.push('un'); }); await null; await null; h.back(); h.tap(0, 0); assert.equal(h.stack.length, 1); assert.ok(!h.log.includes('plan'));
  h.curtain(() => h.log.push('deux')); h.curtain(() => h.log.push('trois')); open(); await end; assert.deepEqual(h.log, ['noir', 'un', 'trois', 'jour']); assert.equal(h.busy, false); h.back(); assert.equal(h.log.at(-1), 'plan');
});
test('une mise en scène en erreur ne bloque pas Elysium', async t => {
  t.mock.method(console, 'error', () => {}); const h = hub(); await h.curtain(() => { throw new Error('essai'); }); assert.equal(h.busy, false); assert.equal(h.log.at(-1), 'jour');
  const all = [SERVICES.mirror, SERVICES.wardrobe]; for (const v of all) { let n = 0; v.enter({ p: { data: { heroes: {}, recruits: [] } }, curtain: () => n++ }, 'hair', 'x'); assert.equal(n, 1); }
});
