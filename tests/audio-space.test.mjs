// Le son dans l'espace : distance, hauteur, rebord, casque ou haut-parleurs ; et l'écho calculé sur la forme du lieu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sound } from '../src/audio/audio.js';
import { SPACES, acoustics, shapeOf, roomOf, spaceAt } from '../src/audio/rooms.js';
import { occlusion, ledge } from '../src/audio/space.js';
import { impulse } from '../src/audio/ambience.js';
import { HEADS } from '../src/audio/mixer.js';
import { Siege, bible } from '../src/sim/siege.js';
import { grandMap } from '../src/sim/grand/place.js';
import { regionAt } from '../src/sim/maps/M007.js';
import { fake, steady } from './fixtures/audio-context.mjs';

const boot = (quality = 1, volume = {}) => { const c = fake(), s = steady(new Sound()); Object.assign(s.volume, volume); s.start({ context: c, worker: false, quality }); return { c, s }; };
const world = (more = {}) => ({ phase: 'combat', day: 4, lastDay: 10, left: 90, time: 0, hero: 'Ashley', weapon: 'W001', weather: 'MET02', combo: 0, gun: { heat: 0 }, pilot: { x: 0, y: 0, z: 0, yaw: 0 }, gens: [], foes: [], map: { obstacles: [] }, ...more });
const made = (s, act) => { const old = new Set(s.mixer.voices); act(); return [...s.mixer.voices].filter(v => !old.has(v)); };
const turn = (s, c, g, map = 'M001', n = 1) => { for (let i = 0; i < n; i++) { s.update({ playing: true, mode: 'fight', map, game: g }); c.advance(0.05); } };
const filter = (v, type) => v.nodes.find(n => n.type === type), at = (s, c, o, x = 0) => { c.advance(1); return made(s, () => s.play('foe:Z021:act', x, o))[0]; };

test('distance : plus faible, plus sourd, et plus de salle', () => {
  const { s, c } = boot(); turn(s, c, world()); const halls = [], list = [5, 15, 30, 60].map(d => { const v = at(s, c, { z: -d }); halls.push(s.mixer.far.findIndex(n => v.nodes.some(o => o.out.has(n)))); return v; }), cut = v => filter(v, 'lowpass')?.frequency.value ?? 20000;
  list.forEach((v, i) => { if (!i) return; assert.ok(v.g.gain.value < list[i - 1].g.gain.value); assert.ok(cut(v) < cut(list[i - 1])); }); assert.deepEqual(halls, [-1, 0, 1, 2]); assert.ok(s.mixer.far.every((n, i, l) => !i || n.gain.value > l[i - 1].gain.value)); s.dispose();
});
test('hauteur : au-dessus plus clair, en contrebas plus sourd ; une alerte ne s’assombrit jamais', () => {
  const { s, c } = boot(), g = world(); turn(s, c, g); const flat = at(s, c, { z: -12 }), high = at(s, c, { z: -12, y: 10 }); assert.ok(!filter(flat, 'peaking')); assert.ok(filter(high, 'peaking').gain.value > 3);
  g.pilot.y = 17; const low = at(s, c, { z: -30, y: 0 }); assert.ok(filter(low, 'highshelf').gain.value < -3); c.advance(1); const cry = made(s, () => s.play('foe:Z021:signal', 0, { z: -30, y: 0 }))[0]; assert.ok(cry.alert && !filter(cry, 'highshelf') && !filter(cry, 'lowpass'));
  // Les événements portent la hauteur du volant jusqu'au son.
  g.pilot.y = 0; c.advance(1); const wing = made(s, () => s.event({ type: 'foeAct', foe: { id: 'Z021', x: 0, y: 9, z: -10 } }))[0]; assert.ok(filter(wing, 'peaking')); s.dispose();
});
test('obstacle : sa hauteur compte ; du haut d’un mur, le pied est caché par le bord', () => {
  const crate = [{ x: 0, z: -10, r: 2 }], pillar = [{ x: 0, z: -10, r: 2, tall: [2, 9] }]; assert.ok(occlusion(crate, 0, 0, 0, -20) > 0.9); assert.equal(occlusion(crate, 0, 0, 0, -20, 1.6, 12), 0, 'un volant passe au-dessus'); assert.ok(occlusion(pillar, 0, 0, 0, -20, 1.6, 12) > 0.9, 'pas d’un pilier');
  for (const id of ['M001', 'M005', 'M016', 'M020']) { const m = grandMap(id), p = { x: 0, y: m.H, z: m.line(0) }, foot = m.at(0, m.foot), away = m.at(0, 90); assert.ok(ledge(m, p, foot.x, 0, foot.z) > 0.3, id + ' : au pied'); assert.equal(ledge(m, p, away.x, 0, away.z), 0, id + ' : la plaine'); const top = m.at(0, 1); assert.equal(ledge(m, p, top.x, m.H, top.z), 0, id + ' : sur le chemin'); }
  assert.ok(ledge({}, { x: 0, y: 4.6, z: 0 }, 0, 0, -4) > 0.3); assert.equal(ledge({}, { x: 0, y: 4.6, z: 0 }, 0, 0, -25), 0); assert.equal(ledge({}, { x: 0, y: 0, z: 0 }, 0, 0, -4), 0);
});
test('casque : tête modélisée et bornée ; haut-parleurs, mono et nuit restent tels quels', () => {
  const head = v => v.nodes.find(n => n.panningModel === 'HRTF'), { s, c } = boot(1, { listen: 'headphones' }), g = world(); turn(s, c, g); const v = at(s, c, { z: 0, y: 8 }, 10); assert.ok(head(v)); assert.ok(head(v).positionX.value > 0.6 && head(v).positionY.value > 0.4); assert.equal(head(v).rolloffFactor, 0); assert.ok(head(at(s, c, { z: 12 })).positionZ.value > 0.9, 'derrière');
  const many = made(s, () => { for (let i = 0; i < 40; i++) s.play('ricochet', i - 20, { z: -9, gap: 0, name: 'r' + i }); }); assert.equal(s.mixer.heads, HEADS[1]); assert.ok(many.filter(head).length < HEADS[1] + 1); c.advance(5); assert.equal(s.mixer.heads, 0, 'rendues à la fin');
  assert.ok(!made(s, () => s.shot('W001', 3)).some(head), 'l’arme en main reste devant'); s.volume.mono = true; s.apply(); assert.ok(!head(at(s, c, { z: -9 }, 4))); assert.equal(s.mixer.flat.channelCount, 1); s.volume.mono = false; s.volume.night = true; s.apply(); assert.ok(head(at(s, c, { z: -9 }, 4))); assert.ok(s.mixer.comp.threshold.target < -30); s.dispose();
  const plain = boot(); turn(plain.s, plain.c, world()); assert.equal(plain.s.volume.listen, 'speakers'); assert.ok(!head(at(plain.s, plain.c, { z: -9 }, 4))); plain.s.dispose();
});
test('écho : calculé, borné, et logique d’une forme à l’autre', () => {
  assert.equal(Object.keys(SPACES).length, 21); for (const [map, list] of Object.entries(SPACES)) for (const id of Object.keys(list)) { const [time, pre, bright, echoes, wet] = roomOf(`${map}/${id}`); assert.ok(time >= 0.35 && time <= 5 && pre > 0.01 && pre < time && bright >= 1800 && bright <= 8000 && wet >= 0.1 && wet <= 0.55 && echoes.every(e => e < time), map + id); }
  const box = { kind: 'hall', w: 30, d: 40, h: 9, wall: 'beton', floor: 'beton', roof: 'beton', open: [0, 0, 0, 0], ear: [0.5, 0.25, 1.6], full: 0.15 }, base = acoustics(box), of = more => acoustics({ ...box, ...more }); assert.ok(of({ roof: 'ciel' }).time < base.time / 2, 'sans toit'); assert.ok(of({ w: 60, d: 80, h: 18, wall: 'platre', roof: 'platre' }).time > of({ wall: 'platre', roof: 'platre' }).time, 'plus grand'); assert.ok(of({ wall: 'neige', floor: 'neige' }).time < base.time / 2, 'la neige boit'); assert.ok(of({ w: 6, h: 5 }).pre < base.pre, 'un mur proche répond plus tôt'); assert.ok(of({ open: [1, 1, 1, 1] }).wet < base.wet);
  const time = n => roomOf(n)[0]; assert.ok(time('M009') > time('M002') && time('M002') > time('M001') && time('M001') > time('M018')); assert.ok(time('M007/tunnel') > 3 * time('M007/forest')); assert.ok(shapeOf('M020/est').kind === 'tunnel');
  // La forme contient ce que les règles connaissent du lieu.
  for (const id of Object.keys(bible.maps)) { const f = shapeOf(id), t = new Siege({ seed: 1, weapon: 'W001', map: id }).map.tracks[0]; assert.ok(f.w + 0.1 >= Math.abs(t.at(t.min).x - t.at(t.max).x), id); }
});
test('le rail change d’espace : l’écho glisse, sans pomper, et l’ancienne salle se tait', () => {
  const { s, c } = boot(), g = world({ site: { region: regionAt(10).kind } }), go = n => turn(s, c, g, 'M007', n); go(60); assert.equal(s.hall, 'M007'); const [a, b] = s.mixer.rooms, active = () => s.mixer.rooms.filter(r => r.on).length; assert.equal(active(), 1);
  g.site.region = 'forest'; go(1); assert.equal(s.hall, 'M007/forest'); assert.equal(active(), 2, 'fondu'); g.site.region = 'tunnel'; go(10); assert.equal(s.hall, 'M007/forest', 'pas deux changements dans la même seconde'); go(20); assert.equal(s.hall, 'M007'); go(40); assert.equal(active(), 1); assert.ok(a.g.gain.target * b.g.gain.target === 0); s.dispose();
  // Partout où le rail mène, un espace connu ; et tous les espaces sont atteints par un rail (sauf ceux que le décor ouvre).
  for (const map of Object.keys(bible.maps)) { const q = new Siege({ seed: 1, weapon: 'W001', map }), seen = new Set(); q.map.tracks.forEach((t, track) => { for (let u = t.min; u <= t.max; u += 0.5) { const p = t.at(u); seen.add(spaceAt(map, { ...world(), map: q.map, site: q.site, decor: q.decor, pilot: { ...p, y: p.y ?? 0, track } })); } }); if (map === 'M007') for (let d = 0; d < 1500; d += 20) seen.add(spaceAt(map, { ...world(), site: { region: regionAt(d).kind } })); if (map === 'M003') seen.add(spaceAt(map, { ...world(), decor: { glass: [0, 0, 1] } })); assert.deepEqual([...seen].sort(), Object.keys(SPACES[map]).sort(), map); }
  const ring = d => { const x = Math.max(...d.slice(0, 22050).map(Math.abs)); return x; }; assert.ok(ring(impulse('M007')[0]) > 0 && impulse('M007/town')[0].length < impulse('M007')[0].length);
});
