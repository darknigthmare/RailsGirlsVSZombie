// Planche de contact du bestiaire, absente de la version construite : une case par infecté, état ou mort.
// window.sheet([{ id, label, state, act, q, mutation, yaw, zoom, ty, t, die, ... }], { cols }) dessine tout en une fois.
import * as T from 'three';
import { G } from '../render/env.js';
import { Sky, skyFor } from '../render/sky.js';
import { Fx } from '../render/fx.js';
import { Horde, timing } from '../render/infected.js';
import { matterInit, matterUpdate } from '../render/matter/index.js';
import { SHAPES } from '../sim/shapes.js';

const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; renderer.autoClear = false; document.body.append(renderer.domElement);
matterInit(renderer, Number(new URLSearchParams(location.search).get("q") ?? 1)); const scene = new T.Scene(), sky = new Sky(renderer, 0); sky.set(skyFor(2)); sky.render(true); scene.environment = sky.environment(); scene.environmentIntensity = 0.7; scene.background = new T.Color(0x3a3f47);
const key = new T.DirectionalLight(0xfff0dc, 2.6), rim = new T.DirectionalLight(0xa9c4ff, 1.6); key.castShadow = true; Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3 }); key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.03; key.shadow.bias = -0.0006; scene.add(key, key.target, rim, rim.target, new T.HemisphereLight(0xc8d4e8, 0x4a4038, 0.9)); G.uFog.value = 0.0005; G.uWet.value = 0.1; G.uRain.value = 0;
const floor = new T.Mesh(new T.PlaneGeometry(4000, 60), new T.MeshStandardMaterial({ color: 0x4a4c50, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const fx = new Fx(scene, 0), camera = new T.PerspectiveCamera(30, 1, 0.1, 200), labels = document.getElementById('l');

window.sheet = (cells, { cols = 6, far = false, gore = true, phobia = false } = {}) => {
  const horde = new Horde(scene, fx, 1), rows = Math.ceil(cells.length / cols), W = innerWidth / cols, H = innerHeight / rows, before = { ...timing }, seeds = {}; horde.gore = gore; if (phobia) Object.assign(horde.phobia, { insects: true, rats: true }); horde.distance = far ? 0.01 : 99; labels.innerHTML = '';
  const foes = cells.map((c, i) => { const s = SHAPES[c.id], v = c.v ?? 0, act = c.act ? { kind: c.act, seconds: 1, left: 1 - (c.q ?? 0.7) } : undefined, k = seeds[c.id + v] ??= 1; const f = { ...s, uid: i, x: i * 14, y: 0, z: 0, hp: 1, max: 1, side: 1, heading: c.yaw ?? 0.35, state: 'walk', t: 0.8, stage: 0, slow: 0, spit: 0.5, stun: 0, marks: {}, tags: [], age: 0, seed: ((v + 0.35 * k) / (window.variants?.(c.id) ?? 1)) % 1, ...c, ...(act ? { act, state: c.state ?? 'windup' } : {}) }; horde.spawn(f); return f; });
  const dt = 1 / 30, end = Math.max(...cells.map(c => c.t ?? 1)); for (let t = 0; t < end; t += dt) { cells.forEach((c, i) => { const f = foes[i], T0 = end - (c.t ?? 1); if (t >= T0 + (c.at ?? 0) && c.die && !f.dead) { f.dead = true; horde.die(f, { x: 0.3, z: -1 }, c.zone ?? 'torso', c.fire); if (c.kind) horde.corpses.at(-1).kindOfDeath = c.kind; } if (!f.dead && !c.act && !c.attack && c.go !== 0) { f.x += Math.sin(f.heading) * (c.go ?? s(c.id)) * dt; f.z += Math.cos(f.heading) * (c.go ?? s(c.id)) * dt; } }); G.uTime.value = t; matterUpdate(t); horde.update(dt, t); fx.update(dt, t, 0); }
  renderer.setScissorTest(false); renderer.clear(); renderer.setScissorTest(true);
  cells.forEach((c, i) => { const f = foes[i], h = Math.max(f.h ?? 1.8, span(horde.live.get(i)) ) / (c.zoom ?? 1), x = (i % cols) * W, y = Math.floor(i / cols) * H, d = h * 1.32 / 2 / Math.tan(Math.PI / 12), cy = c.ty !== undefined ? c.ty * (f.h ?? 1.8) : h * 0.5 + (f.y ?? 0) * 0.5; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.position.set(f.x, cy + h * (c.up ?? 0.22), f.z + d); camera.lookAt(f.x, cy, f.z); key.target.position.set(f.x, 1, f.z); key.position.set(f.x - 4, 8, f.z + 6); rim.target.position.copy(key.target.position); rim.position.set(f.x + 4, 5, f.z - 6); renderer.setViewport(x, innerHeight - y - H, W, H); renderer.setScissor(x, innerHeight - y - H, W, H); renderer.render(scene, camera); const l = document.createElement('div'); l.style.left = x + 4 + 'px'; l.style.top = y + 3 + 'px'; l.textContent = c.label ?? c.id; labels.append(l); });
  const n = timing.built - before.built, out = { built: n, mean: n ? Math.round((timing.ms - before.ms) / n) : 0, worst: Math.round(timing.worst), triangles: renderer.info.render.triangles }; horde.dispose(); return out;
};
// Une bête est plus longue que haute : la case s'ouvre pour la montrer entière.
const span = e => { const g = e?.s?.geometry; if (!g) return 0; g.computeBoundingBox(); const b = g.boundingBox; return Math.max(b.max.z - b.min.z, (b.max.x - b.min.x) * 0.8) * (e.size ?? 1) * (e.S?.kind && e.S.kind !== 'heavy' ? 1.15 : 0.8); };
const s = id => ({ Z002: 3.4, Z031: 3.4, Z032: 3.2, Z055: 3.6, Z038: 3 }[id] ?? 1.3);
window.variants = id => window.counts?.[id] ?? 1; const { ROSTER } = await import('../render/creatures/roster.js'); window.counts = Object.fromEntries(Object.entries(ROSTER).map(([k, r]) => [k, r.n])); window.ready = true;
