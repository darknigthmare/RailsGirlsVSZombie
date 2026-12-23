// Atelier de développement, absent de la version construite : montre quelques modèles sans charger tout le jeu.
// studio.html?kind=foe&ids=Z001,Z021&t=1.2 | kind=pilot&ids=Ashley:C001,Raven:C101 | kind=weapon&ids=W001 | kind=gen&ids=GEN01,GEN09 | kind=map&ids=M001&weather=MET04 (voir mapshot.js) | kind=matter&view=balls (voir mattershot.js)
import { gi } from '../render/gi/index.js';
import * as T from 'three';
import { G } from '../render/env.js';
import { Sky, skyFor } from '../render/sky.js';
import { Post } from '../render/post.js';
import { Fx } from '../render/fx.js';
import { matterInit } from '../render/matter/index.js';
import { SHAPES } from '../sim/shapes.js';

const q = new URLSearchParams(location.search), kind = q.get('kind') ?? 'foe', ids = (q.get('ids') ?? 'Z001').split(','), time = Number(q.get('t') ?? 1), level = Number(q.get('q') ?? 0), Q = Math.min(2, level), day = Number(q.get('day') ?? 2);
const num = (k, d) => (q.has(k) ? Number(q.get(k)) : d);
async function main() {
  if (kind === 'sky') return (await import('./skylab.js')).default(q);
  if (kind === 'light') return (await import('./lightbox.js')).default(q);
  if (kind === 'map') return (await import('./mapshot.js')).default(q);
  if (kind === 'pilots') return (await import('./pilotshot.js')).default(q);
  if (kind === 'matter') return (await import('./mattershot.js')).default(q);
  const renderer = new T.WebGLRenderer({ antialias: false }); renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; document.body.append(renderer.domElement); matterInit(renderer, Q);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(num('fov', 35), innerWidth / innerHeight, 0.1, 500), sky = new Sky(renderer, 0), s = skyFor(day); sky.set(s); sky.uniforms.uCover.value = 0.5; sky.uniforms.uDense.value = 1; scene.add(sky.dome); sky.render(true); scene.environment = sky.environment(); scene.environmentIntensity = 1.3;
  const sun = new T.DirectionalLight(0xffe2c4, 1.9), fill = new T.DirectionalLight(0xa9b8ff, 1.5); sun.position.set(-6, 11, kind === 'map' ? -8 : 9); fill.position.set(5, 7, 12); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 }); scene.add(sun, fill, new T.HemisphereLight(0x9fb0e8, 0x4a3a44, 0.8)); G.uFog.value = num('fog', 0.002); G.uWet.value = num('wet', 0.2); G.uRain.value = num('rain', 0);
  const floor = () => { const m = new T.Mesh(new T.PlaneGeometry(80, 80), new T.MeshStandardMaterial({ color: 0x3a3b40, roughness: 0.95 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m); };
  const fx = new Fx(scene, Q), gap = num('gap', kind === 'pilot' ? 0.95 : 1.6), n = ids.length; let tick = () => {}, reflect = null, width = Math.max(2.2, n * gap), high = 1.9, state = q.get('state');
  if (kind === 'foe') {
    floor(); const { Horde } = await import('../render/infected.js'), horde = new Horde(scene, fx, Q); let x = 0; const gapOf = id => Math.max(gap, (SHAPES[id].r ?? 0.3) * 2 + 0.9), total = ids.reduce((a, id) => a + gapOf(id), 0);
    // t avance la marche ; state=attack|crawl|dead|<état de boss> ; set={"champ":valeur} ; off= et on= : parties cachées ou montrées.
    const foes = ids.map((id, i) => { const g = gapOf(id), f = { ...SHAPES[id], uid: i, id, x: x + g / 2 - total / 2, y: num('y', 0), z: 0, hp: 1, max: 1, side: 1, seed: num('seed', (i * 0.37) % 1), heading: num('yaw', 0), boss: id[0] === 'B' || id === 'Z076P', state: state ?? 'walk', t: 0.8, stage: num('stage', 0), attack: state === 'attack', crawl: state === 'crawl', slow: 0, spit: 0.5, stun: 0, marks: {}, tags: [], age: 0, ...JSON.parse(q.get('set') ?? '{}') }; f.parts = f.parts?.map(o => ({ ...o })); for (const o of f.parts ?? []) { if (q.get('off')?.split(',').includes(o.id)) o.off = true; if (q.get('on')?.split(',').includes(o.id)) o.off = false; } x += g; horde.spawn(f); high = Math.max(high, (f.h ?? 2) * 1.1); return f; }); width = total;
    if (state === 'dead') foes.forEach(f => horde.die(f, { x: 0, z: -1 }, 'torso')); tick = (dt, t) => { if (state !== 'attack' && state !== 'dead') for (const f of foes) f.z += (f.id === 'Z002' ? 3 : 1.4) * dt * 0.001 + (t < time ? 0.02 : 0); for (const f of foes) f.age = t; horde.update(dt, t); };
  } else if (kind === 'pilot') { floor(); const { Pilot } = await import('../render/pilot.js'); const all = ids.map((v, i) => { const [hero, costume, hair] = v.split(':'), h = new T.Group(); h.position.set((i - (n - 1) / 2) * gap, 0, 0); h.rotation.y = Math.PI + num('yaw', 0); scene.add(h); const p = new Pilot(h); p.dress(hero, costume, { hair, level: q.get('level') ?? 'Ecchi' }); p.pose?.(q.get('pose')?.split('|')[i] ?? q.get('pose')); p.expression?.(q.get('expr')?.split('|')[i] ?? q.get('expr')); if (q.has('wear')) p.wear?.(num('wear', 0)); return p; }); tick = (dt, t) => all.forEach(p => p.update(dt, t, { idle: state !== 'aim' })); }
  else if (kind === 'weapon' || kind === 'platform') { floor(); const { Turret } = await import('../render/machines.js'); const all = ids.map((v, i) => { const [w, p] = kind === 'weapon' ? v.split(':') : ['W001', v], h = new T.Group(); h.position.set((i - (n - 1) / 2) * Math.max(3, gap), 0, 0); h.rotation.y = num('yaw', 2.3); scene.add(h); const t = new Turret(h); if (p) t.platform?.(p); t.weapon(w); return t; }); width = Math.max(4, n * Math.max(3, gap)); high = 2.6; tick = dt => all.forEach(t => t.update(dt, 0, { x: 0, y: 1.6, z: -20 }, state === 'fire', num('heat', 0), false)); }
  else if (kind === 'gen') { floor(); const { Generators } = await import('../render/machines.js'), g = new Generators(scene, fx), gens = ids.map((id, i) => ({ id, slot: i, x: (i - (n - 1) / 2) * 2.4, z: 0, hp: num('hp', 100), max: 100, off: 0 })); width = n * 2.4; high = 2.6; tick = (dt, t) => g.update(gens, dt, t, true); }
  // kind=fx&set=guns|drones|props|foeshots|zones|telegraphs|… : planche d'atelier des effets, voir fxlab.js.
  else if (kind === 'fx') { floor(); const l = await (await import('./fxlab.js')).lab({ scene, fx, camera, q, ids, time }); tick = l.tick; width = l.width; high = l.high; if (l.place) state = l; }
  else { const { createMap } = await import('../render/maps/index.js'), { MAPS } = await import('../sim/maps/index.js'), map = await createMap(ids[0], { scene, renderer, quality: Q }), game = { map: MAPS[ids[0]], mapId: ids[0], props: [], foes: [], gens: [], time: 0, phase: 'combat', pilot: { x: 0, y: 0, z: 0, yaw: 0 }, dayTime: num('daytime', 5) }; reflect = c => map.reflect(c, []); tick = (dt, t) => map.update(t, false, dt, game); const p = MAPS[ids[0]].tracks[num('track', 0)].at(num('u', 0)), h = new T.Group(); h.position.set(p.x, p.y, p.z); h.rotation.y = p.yaw; scene.add(h); h.updateMatrixWorld(true); camera.fov = 55; camera.updateProjectionMatrix(); camera.position.copy(h.localToWorld(new T.Vector3(num('cx', 0.66), num('cy', 2.7), num('cz', 3.55)))); camera.lookAt(h.localToWorld(new T.Vector3(num('lx', 0.4), num('ly', 1.5), num('lz', -14)))); }
  if (kind !== 'map') { const half = Math.tan(camera.fov * Math.PI / 360), d = num('dist', Math.max(high / 2 / half * 1.15, width / 2 / half / camera.aspect * 1.05)); camera.position.set(num('cx', 0), num('cy', high * 0.55), d); camera.lookAt(0, num('ly', high * 0.48), 0); }
  state?.place?.(camera);
  const post = new Post(renderer, scene, camera, level), dt = 1 / 30; for (let t = 0; t < time; t += dt) { G.uTime.value = t; tick(dt, t); fx.update(dt, t, 0); }
  // Deux images : la première compile, la seconde sert à la capture.
  for (let i = 0; i < num('frames', level ? 12 : 2); i++) { gi.update({ renderer, scene, camera, sky, sun, fx }, dt); reflect?.(camera); post.render(dt, time, G.uSunDir.value, kind === 'map' ? 0.4 : 0); } window.info = [renderer.info.render.calls, renderer.info.render.triangles]; window.done = true;
}
main().catch(e => { console.error(e.stack ?? String(e)); window.done = true; });
