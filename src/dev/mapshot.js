// Atelier des cartes : le vrai ciel, la vraie caméra et la vraie simulation, sans charger l'interface. Appelé par studio.js pour kind=map.
// ids=M001 weather=MET04 day=1 u=0 track=0 t=2 | from=MET03&k=0.6 : à mi-transition | wear=0..1 : usure | foes=14 (0 : personne) | sim=8 : secondes simulées avant l'image
// cam=CAM001 mode=fight|title|shop|end | cx cy cz lx ly lz fov : cadrage libre dans le repère de la plateforme | state='{"dark":1}' : copié dans game.decor | flash=1 : éclair
import * as T from 'three';
import { Siege, STEP } from '../sim/siege.js';
import { MAPS } from '../sim/maps/index.js';
import { G } from '../render/env.js';
import { Sky } from '../render/sky.js';
import { Post } from '../render/post.js';
import { Fx } from '../render/fx.js';
import { createMap } from '../render/maps/index.js';
import { setSky, stepAtmosphere, WEATHER_LOOK } from '../game/atmosphere.js';
import { updateCamera } from '../game/camera.js';

export default async function shoot(q) {
  const num = (k, d) => (q.has(k) ? Number(q.get(k)) : d), id = (q.get('ids') ?? 'M001').split(',')[0], Q = num('q', 0), day = num('day', 1), weather = q.get('weather') ?? MAPS[id].weather?.[0] ?? 'MET03', time = num('t', 1.5), many = num('foes', 14);
  const renderer = new T.WebGLRenderer({ antialias: false }); renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; document.body.append(renderer.domElement);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 500), sky = new Sky(renderer, Q), sun = new T.DirectionalLight(0xffffff, 2), fill = new T.DirectionalLight(0x8fa6ff, 0.5), ambient = new T.HemisphereLight(0x9fb0e8, 0x4a3a44, 0.55), carrier = new T.Group();
  sun.castShadow = true; sun.shadow.mapSize.setScalar([1024, 2048, 4096][Q]); sun.shadow.camera.near = 1; sun.shadow.camera.far = 130; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; scene.add(sky.dome, sun, sun.target, fill, fill.target, ambient, carrier);
  const mode = q.get('mode') ?? 'fight', options = { motion: 1, calm: false, clear: false, camera: q.get('cam') ?? 'CAM001' }, game = new Siege({ map: id, seed: num('seed', 11) }), fx = new Fx(scene, Q), t0 = performance.now(), world = await createMap(id, { scene, renderer, quality: Q }), built = Math.round(performance.now() - t0);
  const app = { scene, renderer, camera, sky, sun, fill, ambient, carrier, fx, world, game, options, mapId: id, quality: Q, mode, title: mode === 'title' || mode === 'end', time: 5, shake: 0, flash: 0, bolt: 1e9, pointer: { x: innerWidth / 2 + num('px', 0) * innerWidth / 2, y: innerHeight * 0.45 }, view: { pos: new T.Vector3(), look: new T.Vector3() }, sound: { play() {} }, precise: num('zoom', 0) > 0 };
  app.post = new Post(renderer, scene, camera, Q); let horde, gens, turret, pilot;
  if (q.get('bare') !== '1') {
    const [{ Horde }, { Generators, Turret }, { Pilot }] = await Promise.all([import('../render/infected.js'), import('../render/machines.js'), import('../render/pilot.js')]);
    horde = new Horde(scene, fx, Q); gens = new Generators(scene, fx); turret = new Turret(carrier); turret.weapon('W001'); pilot = new Pilot(carrier); pilot.dress('Ashley', 'Tactical');
  }
  // Partie réelle, avancée jusqu'au moment voulu ; la voie et la position demandées restent imposées.
  if (day > 1) { game.phase = 'shop'; game.day = day - 1; game.nextWeather = weather; }
  if (mode === 'fight') game.startDay(); else { game.day = day; game.phase = mode === 'end' ? 'victory' : 'shop'; } game.weather = weather; const p = game.pilot; p.track = num('track', 0); const hold = () => { p.u = num('u', 0); p.v = 0; p.hp = 100; game.place(); }; hold();
  for (let t = 0; t < num('sim', 0); t += STEP) { game.step(STEP, {}); hold(); } for (let i = 0; i < many && mode === 'fight'; i++) { const m = game.map.mouth(game.hordeRandom, Math.max(day, 3)), a = 0.15 + 0.6 * i / many, goal = game.gens[i % game.gens.length]; if (goal) game.spawn(['Z001', 'Z001', 'Z002', 'Z021', 'Z022'][i % 11 === 10 ? 3 : i % 7 === 6 ? 4 : i % 3 ? 0 : 2], m.x + (goal.x - m.x) * a, m.z + (goal.z - m.z) * a, { y: a < 0.35 ? m.y ?? 0 : 0 }); }
  for (let i = 0; i < 20 && many; i++) game.step(STEP, {}); hold(); if (q.has('state')) Object.assign(game.decor ??= {}, JSON.parse(q.get('state'))); if (q.has('wear')) (game.decor ??= {}).wear = num('wear', 0);
  for (const e of game.drain()) if (e.type === 'spawn') horde?.spawn(e.foe); else if (e.type === 'death') horde?.die(e.foe, e.dir ?? { x: 0, z: -1 }, 'torso');
  setSky(app, day, q.get('from') ?? weather, true); if (q.has('from')) { setSky(app, day, weather); app.climate.k = num('k', 0.5); app.climate.cap = app.climate.k; } if (q.has('wear')) G.uDamage.value = num('wear', 0);
  for (const k of ['uWet', 'uSnow', 'uAsh', 'uSand', 'uFog']) if (q.has(k)) G[k].value = num(k, 0);
  const place = () => { carrier.position.set(p.x, p.y, p.z); carrier.rotation.y = p.yaw; carrier.updateMatrixWorld(true); }, dt = 1 / 20; place();
  const draw = (step, last) => {
    app.time += step; stepAtmosphere(app, step, step); if (q.has('flash') && last) { app.flash = num('flash', 1); G.uFlashLight.value = app.flash; sky.uniforms.uFlash.value = app.flash; sun.intensity += app.flash * 5; }
    turret?.update(step, 0, { x: 0, y: 1.2, z: -20 }, false, 0, false, game); if (pilot) { pilot.root.position.set(0, 0.725, 0.76); if (app.title) { pilot.root.position.set(1.15, 0, 1.95); pilot.root.rotation.y = Math.PI - 0.28; } pilot.update(step, app.time, { velocity: 0, aimX: 0, aimY: 0, idle: app.title }); } gens?.update(game.gens, step, app.time, true); horde?.update(step, app.time); fx.update(step, app.time, app.air.storm + (app.air.rain > 0.9 ? 0.4 : 0)); world.update(app.time, false, step, game); updateCamera(app, step, step);
    if (q.has('cx') || q.has('cz') || q.has('lz')) { camera.fov = num('fov', 55); camera.updateProjectionMatrix(); camera.position.copy(carrier.localToWorld(new T.Vector3(num('cx', 0.66), num('cy', 2.7), num('cz', 3.55)))); camera.lookAt(carrier.localToWorld(new T.Vector3(num('lx', 0.4), num('ly', 1.5), num('lz', -14)))); camera.updateMatrixWorld(); }
  };
  if (WEATHER_LOOK[weather].lens && !q.has('from')) app.post.grade.uniforms.uLens.value = world.sky?.indoor ? 0 : WEATHER_LOOK[weather].lens; app.post.grade.uniforms.uFrost.value = world.sky?.indoor ? 0 : WEATHER_LOOK[weather].frost;
  for (let t = 0; t < time; t += dt) draw(dt);
  // Deux images : la première compile, la seconde sert à la capture et aux compteurs.
  const info = renderer.info; info.autoReset = false; let mirror = 0;
  for (let i = 0; i < 2; i++) { draw(0.016, true); info.reset(); sky.render(true); world.reflect(camera, fx.hidden); mirror = info.render.calls; app.post.render(dt, app.time, G.uSunDir.value, app.rays); }
  window.app = app; window.info = [`appels ${info.render.calls} (reflet ${mirror})`, `triangles ${Math.round(info.render.triangles / 1000)}k`, `construction ${built} ms`, `programmes ${info.programs.length}`]; window.done = true;
}
