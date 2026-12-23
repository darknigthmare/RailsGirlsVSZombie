// Atelier du ciel : une planche heures × météo, ou un film, avec le vrai ciel et la vraie lumière sur une rue de volumes simples. Appelé par studio.js pour kind=sky.
// hours=6,12,19 weather=MET01,MET04 map=M001 day=1 | cw=320 ch=180 : taille d'une case | pitch=8 yaw=0 fov=55 : regard | bare=1 : ciel seul | film=8&dt=0.5 : suite d'images dans le temps
// q=0..3 : qualité | ldr=1 : repli sans cible flottante | sky={...} : réglages map.sky en JSON | run=0.2 : heures par seconde du film | turn=0.1 : la caméra tourne
// from=MET01&k=0.4 : à mi-transition | omen=0.8 : front annoncé | hole=0.62 : Judgment | bow=1 : arc-en-ciel forcé | flash=1 : éclair | alive=0 : réseau éteint
import * as T from 'three';
import { G, pbr } from '../render/env.js';
import { Sky } from '../render/sky.js';
import { Post } from '../render/post.js';
import { setSky, stepAtmosphere, strikeBolt } from '../game/atmosphere.js';
import { hourText } from '../game/daycycle.js';

export default async function lab(q) {
  const num = (k, d) => (q.has(k) ? Number(q.get(k)) : d), hours = (q.get('hours') ?? '5.4,7,12,18.6,20,23').split(',').map(Number), kinds = (q.get('weather') ?? 'MET01').split(','), film = num('film', 0), cw = num('cw', Math.floor(1280 / (film || hours.length))), ch = num('ch', Math.floor(cw * 0.5625)), Q = num('q', 2), map = q.get('map') ?? 'M001';
  const r = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); r.toneMapping = T.NoToneMapping; r.outputColorSpace = T.LinearSRGBColorSpace; r.setSize(cw, ch); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const sheet = document.createElement('canvas'), cols = film || hours.length, x = sheet.getContext('2d'); sheet.width = cols * cw; sheet.height = (film ? hours.length : 1) * kinds.length * ch; document.body.style.overflow = 'auto'; document.body.append(sheet);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(num('fov', 55), cw / ch, 0.1, 500), t0 = performance.now(), sky = new Sky(r, Q, q.get('ldr') === '1'), sun = new T.DirectionalLight(0xffffff, 2), fill = new T.DirectionalLight(0x8fa6ff, 0.5), ambient = new T.HemisphereLight(0x9fb0e8, 0x4a3a44, 0.55), carrier = new T.Group(); sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); sun.shadow.camera.near = 1; sun.shadow.camera.far = 130; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; scene.add(sky.dome, sun, sun.target, fill, fill.target, ambient, carrier);
  if (q.get('bare') !== '1') {
    const wall = pbr({ color: 0x77736f, roughness: 0.9 }), road = pbr({ color: 0x45464b, roughness: 0.85 }), box = (w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), wall); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); };
    const floor = new T.Mesh(new T.PlaneGeometry(500, 500), road); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const h = 6 + ((i * 37 + (s > 0 ? 13 : 0)) % 11) * 1.3; box(12, h, 12, s * 24, h / 2, 8 - i * 17); } box(60, 16, 8, 0, 8, -190); for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.SphereGeometry(0.9, 32, 20), i % 2 ? pbr({ color: 0xb5a898, roughness: 0.6 }) : pbr({ color: 0xd0d3d8, roughness: 0.18, metalness: 1 })); m.position.set(-6 + i * 2.4, 0.9, -9 - (i % 3) * 4); m.castShadow = m.receiveShadow = true; scene.add(m); }
  }
  camera.position.set(0.6, 2.7, 3.5); const pitch = num('pitch', 6) * Math.PI / 180, yaw = num('yaw', 0) * Math.PI / 180; camera.lookAt(camera.position.x + Math.sin(yaw), camera.position.y + Math.tan(pitch), camera.position.z - Math.cos(yaw)); camera.updateMatrixWorld();
  const world = { sky: q.has('sky') ? JSON.parse(q.get('sky')) : undefined }, gens = q.has('alive') ? [{ hp: num('alive', 1) }] : [], app = { scene, renderer: r, camera, sky, sun, fill, ambient, carrier, world, options: { calm: false, clear: false, rainbow: q.has('bow') ? num('bow', 1) : undefined }, mapId: map, quality: Math.min(2, Q), time: 5, flash: 0, bolt: 1e9, fx: { wind: 0.6, hidden: [] }, sound: { play() {} } }; app.post = new Post(r, scene, camera, 0); const built = Math.round(performance.now() - t0);
  const draw = (cx, cy, label) => { sky.uniforms.uHole.value = num('hole', 0); if (q.has('hole')) sky.holeWas = num('hole', 0); app.post.render(0.03, app.time, G.uSunDir.value, app.rays); x.drawImage(r.domElement, cx * cw, cy * ch); x.font = '11px sans-serif'; x.fillStyle = '#000a'; x.fillRect(cx * cw, cy * ch, x.measureText(label).width + 8, 15); x.fillStyle = '#fff'; x.fillText(label, cx * cw + 4, cy * ch + 11); };
  let row = 0; for (const w of kinds) {
    for (let i = 0; i < hours.length; i++) {
      app.game = { config: { hour: hours[i] }, phase: 'combat', day: num('day', 1), lastDay: 10, dayTime: 5, left: q.has('omen') ? 40 * (1 - num('omen', 0)) : 100, nextWeather: q.get('next') ?? undefined, gens }; app.climate = null; setSky(app, app.game.day, q.get('from') ?? w, true); if (q.has('from')) { setSky(app, app.game.day, w); app.climate.k = num('k', film ? 0 : 0.5); app.climate.cap = film ? 1 : app.climate.k; }
      G.uFlashLight.value = 0; app.post.grade.uniforms.uLens.value = 0; app.post.grade.uniforms.uFrost.value = 0;
      for (let n = 0; n < 3; n++) { app.time += 0.03; stepAtmosphere(app, 0.03, 0.03); } if (q.has('flash')) { strikeBolt(app, num('bx', 30), num('bz', -170)); stepAtmosphere(app, 0.03, 0.03); }
      sky.uniforms.uHole.value = num('hole', 0); sky.holeWas = num('hole', 0); sky.render(true);
      if (film) for (let n = 0; n < film; n++) { if (n) { const s = num('dt', 0.5), m = num('sub', 8); for (let j = 0; j < m; j++) { app.time += s / m; if (q.has('run')) app.game.config.hour += num('run', 0) * s / m; if (q.has('turn')) { camera.rotation.y += num('turn', 0) * s / m; camera.updateMatrixWorld(); } stepAtmosphere(app, s / m, s / m); sky.render(); } } draw(n, row, `${w} ${hourText(app.climate.hour)}${q.has('from') ? ' ' + Math.round(app.climate.k * 100) + ' %' : ''}`); } else draw(i, row, `${w} ${hourText(app.climate.hour)}`); if (film) row++;
    } if (!film) row++;
  }
  window.png = sheet.toDataURL('image/jpeg', 0.93); window.app = app; window.info = [`construction ${built} ms`, JSON.stringify(sky.stats()), `programmes ${r.info.programs.length}`, 'anneau ' + G.uAirRing.value.map(v => v.toArray().map(n => n.toFixed(3)).join(' ')).join(' | '), 'air ' + G.uFogTint.value.toArray().map(n => n.toFixed(3)).join(' '), 'horizon ' + sky.uniforms.uHorizon.value.toArray().map(n => n.toFixed(3)).join(' '), 'brume ' + sky.uniforms.uHaze.value.toArray().map(n => n.toFixed(3)).join(' ')]; window.done = true;
}
