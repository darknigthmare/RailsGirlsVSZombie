// Atelier de l'arsenal, absent de la version construite : planches d'armes, plateformes, générateurs et drones.
// window.sheet([{ id: 'W001', evolution, paint, yaw, zoom, fire, heat, reload } | { id: 'T001', livery, damage } | { id: 'GEN01', hp, tier } | { id: 'drone:attack' }], { cols }) dessine tout en une fois.
import * as T from 'three';
import { G } from '../render/env.js';
import { Sky, skyFor } from '../render/sky.js';
import { Fx } from '../render/fx.js';
import { Turret, Gun, Generators, Drones, WEAPON_MODELS, PLATFORM_MODELS, GEN_MODELS, DRONE_MODELS } from '../render/machines.js';
import { Pilot } from '../render/pilot.js';
import { matterInit, matterUpdate } from '../render/matter/index.js';

const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; renderer.autoClear = false; document.body.append(renderer.domElement);
matterInit(renderer, 1); const scene = new T.Scene(), sky = new Sky(renderer, 0); sky.set(skyFor(2)); sky.render(true); scene.environment = sky.environment(); scene.environmentIntensity = 0.9; scene.background = new T.Color(0x3a3f47);
const key = new T.DirectionalLight(0xfff0dc, 2.6), rim = new T.DirectionalLight(0xa9c4ff, 1.8); key.castShadow = true; Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3 }); key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.02; key.shadow.bias = -0.0005; scene.add(key, key.target, rim, rim.target, new T.HemisphereLight(0xc8d4e8, 0x4a4038, 0.9)); G.uFog.value = 0.0005; G.uWet.value = 0; G.uRain.value = 0;
const floor = new T.Mesh(new T.PlaneGeometry(4000, 60), new T.MeshStandardMaterial({ color: 0x4a4c50, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const fx = new Fx(scene, 0), camera = new T.PerspectiveCamera(26, 1, 0.05, 200), labels = document.getElementById('l'), box = new T.Box3(), size = new T.Vector3(), mid = new T.Vector3();

window.sheet = (cells, { cols = 4 } = {}) => {
  const rows = Math.ceil(cells.length / cols), W = innerWidth / cols, H = innerHeight / rows, stage = new T.Group(), ends = []; scene.add(stage); labels.innerHTML = ''; let tris = 0;
  const views = cells.map((c, i) => {
    const h = new T.Group(); h.position.x = i * 14; h.rotation.y = c.yaw ?? (c.id[0] === 'W' ? 2.1 : 2.5); stage.add(h);
    const loop = (f, n = c.t ?? 1) => { for (let t = 0; t < n; t += 1 / 30) f(1 / 30, t); };
    if (/^[WS]\d/.test(c.id) && !c.on) { h.position.y = 1.2; const g = new Gun(c.id, { evolution: c.evolution, paint: c.paint }); h.add(g.g); if (c.fire) g.shoot(); loop((dt, t) => { if (c.fire && t > 0.1) g.shoot(); g.update(dt, t, { firing: !!c.fire, heat: c.heat ?? 0, reload: c.reload ?? 0, form: c.form ?? 0, ammo: c.ammo ?? 1 }); }); ends.push(() => g.dispose()); }
    else if (c.id[0] === 'T' || c.on) { const t = new Turret(h); t.platform(c.on ?? c.id, { livery: c.livery }); t.weapon(c.on ? c.id : c.weapon ?? 'W001', { evolution: c.evolution }); t.secondaries(c.secondaries ?? []); t.support(c.support ?? null); t.lamp.intensity = 0; if (c.post) t.seat(c.post); if (c.hero) { const p = new Pilot(h); p.dress(c.hero, c.outfit); t.tall = p.fit.S; const w = c.turn ?? 0; loop(dt => { t.update(dt, 0, { x: -Math.sin(w) * 20, y: 1.6, z: -Math.cos(w) * 20 }, false, 0, false); const y = t.gun.rotation.y; p.root.position.set(Math.sin(y) * 0.86, 0.725, -0.1 + Math.cos(y) * 0.86); p.root.rotation.y = y; p.update(dt, 0, { aimX: y, aimY: 0 }); }); } if (c.damage) t.damage(c.damage); if (!c.hero) loop(dt => t.update(dt, 0, { x: 0, y: 1.6, z: -20 }, false, c.heat ?? 0, false, c.game)); ends.push(() => t.dispose()); }
    else if (c.id[0] === 'G') { const g = new Generators(h, fx), gen = { id: c.id, slot: 0, x: 0, z: 0, hp: c.hp ?? 100, max: 100, off: 0, ...c.set }; loop((dt, t) => g.update([gen], dt, t, true)); ends.push(() => g.dispose?.()); }
    else { const d = new Drones(h, fx), kind = c.id.split(':')[1], o = { uid: 1, kind, id: kind, x: 0, y: 1.2, z: 0, hp: 1, ...c.set }; loop((dt, t) => d.update([o], dt, t)); ends.push(() => d.dispose?.()); }
    h.updateMatrixWorld(true); return h;
  });
  G.uTime.value = 1; matterUpdate(1); renderer.setScissorTest(false); renderer.clear(); renderer.setScissorTest(true);
  cells.forEach((c, i) => {
    const h = views[i]; box.makeEmpty(); h.traverseVisible(o => { if (o.isMesh && o.castShadow) { box.expandByObject(o, true); tris += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; } }); box.getSize(size); box.getCenter(mid);
    camera.aspect = W / H; camera.updateProjectionMatrix(); const k = Math.tan(camera.fov * Math.PI / 360), far = Math.max(size.y * 0.5 / k, size.x * 0.5 / k / camera.aspect) * 1.12 / (c.zoom ?? 1) + size.z * 0.5, y = mid.y + (c.dy ?? 0) * size.y, x = mid.x + (c.dx ?? 0) * size.x;
    camera.position.set(x, y + far * (c.up ?? 0.28), mid.z + far); camera.lookAt(x, y, mid.z); key.target.position.copy(mid); key.position.set(mid.x - 4, mid.y + 7, mid.z + 6); rim.target.position.copy(mid); rim.position.set(mid.x + 4, mid.y + 5, mid.z - 6);
    const X = (i % cols) * W, Y = Math.floor(i / cols) * H; renderer.setViewport(X, innerHeight - Y - H, W, H); renderer.setScissor(X, innerHeight - Y - H, W, H); renderer.render(scene, camera); const l = document.createElement('div'); l.style.left = X + 4 + 'px'; l.style.top = Y + 3 + 'px'; l.textContent = c.label ?? c.id + (c.evolution ? ' ' + c.evolution : ''); labels.append(l);
  });
  for (const f of ends) f(); stage.removeFromParent(); return { triangles: Math.round(tris), per: Math.round(tris / cells.length) };
};
window.models = { weapons: Object.keys(WEAPON_MODELS), platforms: Object.keys(PLATFORM_MODELS), gens: Object.keys(GEN_MODELS), drones: Object.keys(DRONE_MODELS) }; window.ready = true;
