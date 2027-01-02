// Atelier des cartes : le vrai ciel, la vraie caméra et la vraie simulation, sans charger l'interface. Appelé par studio.js pour kind=map.
// ids=M001 weather=MET04 day=1 u=0 track=0 t=2 | from=MET03&k=0.6 : à mi-transition | wear=0..1 : usure | foes=14 (0 : personne) | sim=8 : secondes simulées avant l'image
// hour=18.5 : heure imposée (config.hour)
// cam=CAM001 mode=fight|title|shop|end | cx cy cz lx ly lz fov : cadrage libre dans le repère de la plateforme | state='{"dark":1}' : copié dans game.decor | flash=1 : éclair
// scale=grand : la version Grand Siège de la carte ; py=0..1 : hauteur du réticule.
// play=MODE015 : mode joué | boss=B001&stage=2&rage=1 : arène de boss | game='{"superCharge":60}' : copié dans la partie
// q=0..3 : niveau ; off=ssgi,ssr,volumes : éléments éteints ; frames=24 : images de suite, pour poser les accumulations temporelles.
// window.pose('weather=MET04&u=3') recompose la vue sans reconstruire la carte (tools/qa/maps.mjs s'en sert).
import { gi } from '../render/gi/index.js';
import * as T from 'three';
import { Siege, STEP } from '../sim/siege.js';
import { MAPS } from '../sim/maps/index.js';
import { G } from '../render/env.js';
import { Sky } from '../render/sky.js';
import { Post } from '../render/post.js';
import { Fx } from '../render/fx.js';
import { createMap } from '../render/maps/index.js';
import { setSky, stepAtmosphere, wearOf, WEATHER_LOOK } from '../game/atmosphere.js';
import { updateCamera } from '../game/camera.js';

export default async function shoot(q0) {
  let id = (q0.get('ids') ?? 'M001').split(',')[0]; const level = Number(q0.get('q') ?? 0), Q = Math.min(2, level), scale = q0.get('scale') ?? undefined, graphics = Object.fromEntries((q0.get('off') ?? '').split(',').filter(Boolean).map(k => [k, false]));
  const renderer = new T.WebGLRenderer({ antialias: false }); renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; document.body.append(renderer.domElement);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 500), sky = new Sky(renderer, Q), sun = new T.DirectionalLight(0xffffff, 2), fill = new T.DirectionalLight(0x8fa6ff, 0.5), ambient = new T.HemisphereLight(0x9fb0e8, 0x4a3a44, 0.55), carrier = new T.Group();
  sun.castShadow = true; sun.shadow.mapSize.setScalar([1024, 2048, 4096][Q]); sun.shadow.camera.near = 1; sun.shadow.camera.far = 130; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; scene.add(sky.dome, sun, sun.target, fill, fill.target, ambient, carrier);
  const fx = new Fx(scene, Q); let t0 = performance.now(), world = await createMap(id, { scene, renderer, quality: Q, scale }), built = Math.round(performance.now() - t0); const options = { motion: 1, calm: false, clear: false };
  const app = { scene, renderer, camera, sky, sun, fill, ambient, carrier, fx, world, options, mapId: id, quality: Q, shake: 0, flash: 0, bolt: 1e9, view: { pos: new T.Vector3(), look: new T.Vector3() }, sound: { play() {} } };
  app.post = new Post(renderer, scene, camera, level, graphics); let horde, gens, turret, pilot; const dt = 1 / 20;
  if (q0.get('bare') !== '1') {
    const [{ Horde }, { Generators, Turret }, { Pilot }] = await Promise.all([import('../render/infected.js'), import('../render/machines.js'), import('../render/pilot.js')]);
    horde = new Horde(scene, fx, Q); gens = new Generators(scene, fx); turret = new Turret(carrier); turret.weapon('W001'); pilot = new Pilot(carrier); pilot.dress('Ashley', 'Tactical'); window.pilot = pilot;
  }
  // Change de carte sans relancer la page : les programmes communs restent compilés.
  window.load = async next => { id = next; t0 = performance.now(); const old = world; world = app.world = await createMap(id, { scene, renderer, quality: Q, scale }); old.dispose(); built = Math.round(performance.now() - t0); app.mapId = id; app.warm = false; };
  // Chaque appel recompose la scène pour d'autres paramètres, sans reconstruire la carte.
  window.pose = search => {
    const q = new URLSearchParams(search), num = (k, d) => (q.has(k) ? Number(q.get(k)) : d), day = num('day', 1), weather = q.get('weather') ?? MAPS[id].weather?.[0] ?? 'MET03', time = num('t', 1), many = num('foes', 14), mode = q.get('mode') ?? 'fight', game = app.game = new Siege({ ...(q.has('play') ? { mode: q.get('play') } : {}), map: id, seed: num('seed', 11), scale });
    if (q.has('hour')) (game.config ??= {}).hour = num('hour', 12);
    horde?.clear(); fx.clear(); app.climate = null; Object.assign(app, { mode, title: mode === 'title' || mode === 'end', time: 5, flash: 0, zoom: num('zoom', 0), precise: num('zoom', 0) > 0, cut: null, pointer: { x: innerWidth / 2 + num('px', 0) * innerWidth / 2, y: innerHeight * num('py', 0.45) } }); options.camera = q.get('cam') ?? 'CAM001';
    // Partie réelle, avancée jusqu'au moment voulu ; la voie et la position demandées restent imposées.
    if (day > 1) { game.phase = 'shop'; game.day = day - 1; game.nextWeather = weather; }
    if (mode === 'fight') game.startDay(); else { game.day = day; game.phase = mode === 'end' ? 'victory' : 'shop'; } game.weather = weather; const p = game.pilot; p.track = num('track', 0); const hold = () => { p.u = num('u', 0); p.v = 0; p.hp = 100; game.place(); }; hold();
    for (let t = 0; t < num('sim', 0); t += STEP) { game.step(STEP, {}); hold(); }
    for (let i = 0; i < many && mode === 'fight'; i++) { const m = game.map.mouth(game.hordeRandom, Math.max(day, 3)), a = 0.15 + 0.6 * i / many, goal = game.gens[i % game.gens.length]; if (goal) game.spawn(['Z001', 'Z001', 'Z002', 'Z021', 'Z022'][i % 11 === 10 ? 3 : i % 7 === 6 ? 4 : i % 3 ? 0 : 2], m.x + (goal.x - m.x) * a, m.z + (goal.z - m.z) * a, { y: a < 0.35 ? m.y ?? 0 : 0 }); }
    for (let i = 0; i < 20 && many; i++) game.step(STEP, {}); hold(); if (q.has('state')) Object.assign(game.decor ??= {}, JSON.parse(q.get('state'))); if (q.has('wear')) (game.decor ??= {}).wear = num('wear', 0);
    if (q.has('boss')) { game.clearField(); const b = game.startBoss(q.get('boss')); b.stage = num('stage', 0); b.enrage = num('rage', 0); } if (q.has('game')) Object.assign(game, JSON.parse(q.get('game')));
    for (const e of game.drain()) if (e.type === 'spawn') horde?.spawn(e.foe); else if (e.type === 'death') horde?.die(e.foe, e.dir ?? { x: 0, z: -1 }, 'torso');
    const tier = `${q.get('q') ?? q0.get('q') ?? 0}|${q.get('off') ?? q0.get('off') ?? ''}`; if (tier !== app.tier) { app.post.setQuality(Number(tier.split('|')[0]), Object.fromEntries(tier.split('|')[1].split(',').filter(Boolean).map(k => [k, false]))); app.tier = tier; } app.post.cut();
    setSky(app, day, q.get('from') ?? weather, true); if (q.has('from')) { setSky(app, day, weather); app.climate.k = num('k', 0.5); app.climate.cap = app.climate.k; } G.uDamage.value = q.has('wear') ? num('wear', 0) : wearOf(game);
    for (const k of ['uWet', 'uSnow', 'uAsh', 'uSand', 'uFog']) if (q.has(k)) G[k].value = num(k, 0);
    carrier.position.set(p.x, p.y, p.z); carrier.rotation.y = p.yaw; carrier.updateMatrixWorld(true);
    const draw = (step, last) => {
      app.time += step; stepAtmosphere(app, step, step); if (q.has('flash') && last) { app.flash = num('flash', 1); G.uFlashLight.value = app.flash; sky.uniforms.uFlash.value = app.flash; sun.intensity += app.flash * 5; }
      turret?.update(step, 0, { x: 0, y: 1.2, z: -20 }, false, 0, false, game); if (pilot) { pilot.root.position.set(app.title ? 1.15 : 0, app.title ? 0 : 0.725, app.title ? 1.95 : 0.76); pilot.root.rotation.y = app.title ? Math.PI - 0.28 : 0; pilot.update(step, app.time, { velocity: 0, aimX: 0, aimY: 0, idle: app.title }); }
      gens?.update(game.gens, step, app.time, true); horde?.update(step, app.time); fx.update(step, app.time, app.air.storm + (app.air.rain > 0.9 ? 0.4 : 0)); world.update(app.time, false, step, game); updateCamera(app, step, step);
      if (['cx', 'cy', 'cz', 'lx', 'ly', 'lz'].some(k => q.has(k))) { camera.fov = num('fov', 55); camera.updateProjectionMatrix(); camera.position.copy(carrier.localToWorld(new T.Vector3(num('cx', 0.66), num('cy', 2.7), num('cz', 3.55)))); camera.lookAt(carrier.localToWorld(new T.Vector3(num('lx', 0.4), num('ly', 1.5), num('lz', -14)))); camera.updateMatrixWorld(); }
    };
    const gr = app.post.grade.uniforms, inside = world.sky?.indoor; gr.uLens.value = inside ? 0 : WEATHER_LOOK[weather].lens; if (gr.uFrost) gr.uFrost.value = inside ? 0 : WEATHER_LOOK[weather].frost;
    for (let t = 0; t < time; t += dt) draw(dt);
    // Deux images : la première compile, la seconde sert à la capture et aux compteurs.
    const info = renderer.info; info.autoReset = false; let mirror = 0;
    for (let i = 0; i < num('frames', app.warm ? 1 : 2); i++) { draw(0.016, true); info.reset(); sky.render(i < 2); gi.update(app, 0.016); world.reflect(camera, fx.hidden); mirror = info.render.calls; app.post.render(dt, app.time, G.uSunDir.value, app.rays); } app.warm = true;
    window.png = renderer.domElement.toDataURL('image/jpeg', 0.92); let actors = ''; if (q.get('base') === '1') { const c = info.render.calls; world.root.visible = false; info.reset(); sky.render(true); gi.update(app, 0.016); world.reflect(camera, fx.hidden); app.post.render(dt, app.time, G.uSunDir.value, app.rays); actors = ` (sans la carte ${info.render.calls})`; world.root.visible = true; window.calls = c; }
    const calls = actors ? window.calls : info.render.calls;
    // Part de la carte seule : pièces présentes et triangles, sans ombres ni reflets.
    let parts = 0, tris = 0; world.root.traverseVisible(o => { if (o.isMesh) { parts++; const g = o.geometry; tris += (g.index?.count ?? g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? g.instanceCount : 1); } });
    return window.info = [`appels ${calls}${actors} (reflet ${mirror})`, `triangles ${Math.round(info.render.triangles / 1000)}k`, `carte seule ${parts} pièces ${Math.round(tris / 1000)}k`, `construction ${built} ms`, `programmes ${info.programs.length}`];
  };
  window.app = app; app.gi = gi; if (q0.get('hold') !== '1') window.pose(q0.toString()); window.done = true;
}
