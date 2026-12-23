import { gi } from './render/gi/index.js'; // en premier : branche la lumière globale sur toutes les matières
import * as T from 'three';
import { Siege, STEP, HEROES, data } from './sim/siege.js';
import { G } from './render/env.js';
import { matterInit, matterUpdate, matterGore, wipe } from './render/matter/index.js';
import { Sky } from './render/sky.js';
import { createMap } from './render/maps/index.js';
import { Turret, Generators } from './render/machines.js';
import { Horde } from './render/infected.js';
import { Pilot, OUTFITS } from './render/pilot.js';
import { Fx } from './render/fx.js';
import { Post } from './render/post.js';
import { Sound } from './audio/audio.js';
import { UI } from './ui/ui.js';
import { Profile } from './meta/profile.js';
import { consume } from './game/events.js';
import { setSky, stepAtmosphere } from './game/atmosphere.js';
import { drawSpectacle } from './game/spectacle.js';
import { updateCamera } from './game/camera.js';
import { Stream } from './render/stream/index.js';

const query = new URLSearchParams(location.search), store = 'dead-siege-options';
const options = { hero: 'Ashley', weapon: 'W001', outfit: 'Tactical', crisis: '0', quality: 'auto', motion: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0.35 : 1, gore: true, calm: false, clear: false, master: 0.8, music: 0.5, sfx: 0.9 };
try { Object.assign(options, JSON.parse(localStorage.getItem(store) ?? '{}')); } catch { /* stockage indisponible */ }
if (!HEROES[options.hero]) options.hero = 'Ashley'; if (!OUTFITS[options.outfit]) options.outfit = 'Tactical'; if (!data.weapons[options.weapon]) options.weapon = 'W001';
const touch = matchMedia('(pointer:coarse)').matches, frames = () => new Promise(r => setTimeout(r, 0));
const progress = (n, text) => { document.querySelector('#load i').style.width = n + '%'; document.querySelector('#load span').textContent = text; return frames(); };

class App {
  constructor() { this.options = options; this.heroes = HEROES; this.profile = Profile.load(); this.sound = new Sound(); this.ui = new UI(this); this.game = null; this.keys = new Set(); this.pointer = { x: innerWidth / 2, y: innerHeight * 0.45 }; this.firing = false; this.paused = false; this.time = 0; this.acc = 0; this.shake = 0; this.flash = 0; this.white = 0; this.hurt = 0; this.stop = 0; this.hole = 0; this.pressed = {}; this.view = { pos: new T.Vector3(), look: new T.Vector3() }; this.bolt = 6; }

  async init() {
    const level = this.level = query.has('q') ? Number(query.get('q')) : options.quality === 'auto' ? (touch ? 0 : 1) : options.quality, q = this.quality = Math.min(2, level); // Cinéma ne change que la chaîne d'image et la lumière
    const renderer = this.renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace;
    this.ratio = Number(query.get('ratio')) || Math.min(devicePixelRatio, [1, 1.25, 1.75][q]); renderer.setPixelRatio(this.ratio); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; document.body.prepend(renderer.domElement); matterInit(renderer, q);
    const scene = this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 500);
    await progress(12, 'Les nuages se lèvent…'); this.sky = new Sky(renderer, q); scene.add(this.sky.dome);
    this.sun = new T.DirectionalLight(0xffffff, 2); this.sun.castShadow = true; const c = this.sun.shadow.camera; c.left = -26; c.right = 26; c.top = 26; c.bottom = -20; c.near = 1; c.far = 130; this.sun.shadow.mapSize.setScalar([1024, 2048, 4096][q]); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05; scene.add(this.sun, this.sun.target);
    this.fill = new T.DirectionalLight(0x8fa6ff, 0.5); this.fill.position.set(-6, 9, 12); scene.add(this.fill); this.ambient = new T.HemisphereLight(0x9fb0e8, 0x4a3a44, 0.55); scene.add(this.ambient);
    this.key = new T.SpotLight(0xffe3d2, 0, 9, 0.5, 0.8, 1.6); this.key.position.set(-1.2, 2.5, 4.6); this.key.target.position.set(1.15, 1.25, 1.95);
    this.stream = new Stream(this);
    await progress(28, 'La ville se construit…'); this.mapId = query.get('map') ?? 'M001'; this.world = await createMap(this.mapId, { scene, renderer, quality: q }); this.stream.enter(this.world);
    await progress(48, 'Le réseau se met sous tension…'); this.fx = new Fx(scene, q); this.carrier = new T.Group(); scene.add(this.carrier); this.carrier.add(this.key, this.key.target); this.turret = new Turret(this.carrier); this.turret.weapon(options.weapon); this.gens = new Generators(scene, this.fx);
    await progress(60, 'La pilote enfile sa tenue…'); this.pilot = new Pilot(this.carrier); this.pilot.dress(options.hero, options.outfit);
    await progress(74, 'La horde approche…'); this.horde = new Horde(scene, this.fx, q); this.horde.warmup();
    this.post = new Post(renderer, scene, this.camera, level, options.graphics); for (const k of ['motion', 'gore', 'calm', 'clear', 'master', 'music', 'sfx']) this.option(k, options[k], true);
    this.setSky(1, 'MET03', true); this.game = this.newGame(); this.bind(); 
    await this.stream.prepare(this.game, null, (k, text) => progress(80 + 20 * k, text ?? 'Dernières vérifications…'));
    this.home(); const l = document.querySelector('#load'); l.style.opacity = 0; l.style.pointerEvents = 'none'; setTimeout(() => l.remove(), 900); this.last = performance.now(); if (!query.has('manual')) requestAnimationFrame(n => this.loop(n));
  }
  newGame(config = {}) { return new Siege({ seed: Number(query.get('seed')) || (Date.now() & 0xffffff), hero: options.hero, weapon: options.weapon, crisis: options.crisis, map: this.mapId, ...config }); }
  choose(k, v) { options[k] = v; this.save(); if (k === 'hero' || k === 'outfit') this.pilot.dress(options.hero, options.outfit); if (k === 'weapon') this.turret.weapon(v); }
  option(k, v, quiet) { options[k] = v; if (k === 'motion') this.pilot.motion = v; if (k === 'gore') { this.fx.gore = this.horde.gore = v; this.fx.decals.visible = v; matterGore(v); } if (k in this.sound.volume) { this.sound.volume[k] = v; this.sound.apply(); } if (!quiet) this.save(); }
  save() { try { localStorage.setItem(store, JSON.stringify(options)); } catch { /* stockage indisponible */ } }

  setMode(m) { this.mode = m; document.body.classList.toggle('fight', m === 'fight'); document.querySelector('#hud').hidden = m !== 'fight'; document.querySelector('#touch').classList.toggle('on', touch); this.renderer.domElement.style.cursor = m === 'fight' ? 'none' : ''; }
  home() { this.paused = false; this.horde.clear(); this.fx.clear(); this.hole = 0; this.game = this.newGame(); this.setSky(1, 'MET03'); this.setMode('title'); this.ui.title(); }
  begin() { return this.start(); }
  next() { this.sound.start(); this.game.startDay(); this.ui.hide(); this.setMode('fight'); this.consume(); }
  judge() { if (this.game.launchJudgment()) { this.ui.hide(); this.setMode('fight'); this.consume(); } }
  pause(on = !this.paused) { if (this.mode !== 'fight') return; this.paused = on; this.firing = false; this.keys.clear(); if (on) { this.ui.pause(); this.renderer.domElement.style.cursor = ''; } else { this.ui.hide(); this.renderer.domElement.style.cursor = 'none'; } }

  consume() { consume(this); }
  setSky(day, weather, now) { setSky(this, day, weather, now); }
  // Change de décor. Le précédent est libéré avant de construire le suivant.
  async loadMap(id) { if (id === this.mapId) return; this.stream.leave(); this.world.dispose(); wipe(); this.mapId = id; this.world = await createMap(id, { scene: this.scene, renderer: this.renderer, quality: this.quality }); this.stream.enter(this.world); this.setSky(1, this.game?.weather ?? 'MET03', true); }
  // Lance une partie à partir d'une configuration de simulation (voir Siege.config).
  async start(config = {}) { this.config = { hero: options.hero, weapon: options.weapon, crisis: options.crisis, map: 'M001', mode: 'MODE001', ...config }; this.sound.start(); this.horde.clear(); this.fx.clear(); this.hole = 0; if (this.config.map !== this.mapId) await this.loadMap(this.config.map); this.turret.weapon(this.config.weapon); this.game = this.newGame(this.config); this.setSky(1, this.game.weather); this.setMode('shop'); this.ui.shop(); this.consume(); await this.prepare(); }

  // Prépare corps, programmes et textures de la partie, derrière un voile dont la barre dit l'avancement réel.
  async prepare() {
    const v = document.createElement('div'); v.id = 'load'; v.innerHTML = '<strong>Dead Siege</strong><div class="bar"><i style="width:0"></i></div><span>La partie se prépare…</span>'; const old = document.querySelector('#load'); old?.remove(); document.body.append(v); this.busy = true;
    try { await this.stream.prepare(this.game, null, (k, text) => { v.querySelector('i').style.width = Math.round(k * 100) + '%'; if (text) v.querySelector('span').textContent = text + '…'; }); } finally { this.busy = false; v.style.opacity = 0; v.style.pointerEvents = 'none'; setTimeout(() => v.remove(), 500); }
  }

  bind() {
    const c = this.renderer.domElement, move = e => { this.pointer.x = e.clientX; this.pointer.y = e.clientY; this.ui.cross(e.clientX, e.clientY); };
    c.addEventListener('pointermove', move); c.addEventListener('pointerdown', e => { if (e.button) return; this.sound.start(); move(e); if (this.mode === 'fight' && !this.paused) { this.firing = true; c.setPointerCapture(e.pointerId); } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(n, () => { this.firing = false; }); c.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'Escape') { this.pause(); return; } this.keys.add(e.code); this.pressed[e.code] = true; if (e.code === 'Space' && this.mode === 'fight') { e.preventDefault(); this.firing = true; } }); addEventListener('keyup', e => { this.keys.delete(e.code); if (e.code === 'Space') this.firing = false; });
    addEventListener('blur', () => { this.firing = false; this.keys.clear(); if (this.mode === 'fight' && !this.paused && !query.has('manual')) this.pause(true); });
    for (const b of document.querySelectorAll('[data-key]')) { const k = b.dataset.key; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); this.keys.add(k); this.pressed[k] = true; }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => this.keys.delete(k)); } document.querySelector('#pause').onclick = () => this.pause();
    addEventListener('resize', () => this.resize());
  }
  resize() { this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix(); this.renderer.setPixelRatio(this.ratio); this.renderer.setSize(innerWidth, innerHeight); const s = this.renderer.getDrawingBufferSize(new T.Vector2()); this.post.resize(s.x, s.y); }

  input() {
    const k = this.keys, p = this.pressed, pad = navigator.getGamepads?.()[0]; this.pressed = {}; let move = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('KeyQ') || k.has('ArrowLeft') ? 1 : 0), fire = this.firing, reload = !!p.KeyR, skill = !!p.KeyE, ultimate = !!p.KeyX;
    if (pad) { const dz = v => (Math.abs(v) < 0.18 ? 0 : v); move = move || dz(pad.axes[0]); this.pointer.x = Math.max(0, Math.min(innerWidth, this.pointer.x + dz(pad.axes[2]) * innerWidth * 0.014)); this.pointer.y = Math.max(0, Math.min(innerHeight, this.pointer.y + dz(pad.axes[3]) * innerHeight * 0.018)); if (dz(pad.axes[2]) || dz(pad.axes[3])) this.ui.cross(this.pointer.x, this.pointer.y); fire ||= pad.buttons[7]?.pressed; reload ||= pad.buttons[2]?.pressed; skill ||= pad.buttons[5]?.pressed; ultimate ||= pad.buttons[10]?.pressed && pad.buttons[11]?.pressed; }
    // La visée part de la caméra sans secousse : le tremblement ne dévie jamais le tir.
    const n = new T.Vector3(this.pointer.x / innerWidth * 2 - 1, 1 - this.pointer.y / innerHeight * 2, 0.5); this.camera.position.copy(this.view.pos); this.camera.lookAt(this.view.look); this.camera.updateMatrixWorld(); n.unproject(this.camera).sub(this.camera.position).normalize(); const o = this.camera.position.clone();
    this.ray = { o, d: n }; const t = n.y < -0.001 ? -o.y / n.y : 60; return { move, fire, reload, skill, ultimate, aim: { o, d: n }, ground: { x: o.x + n.x * Math.min(t, 60), z: o.z + n.z * Math.min(t, 60) } };
  }
  project(x, y, z) { const v = new T.Vector3(x, y, z).project(this.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, behind: v.z > 1 }; }
  bump(v) { this.shake = Math.min(1.4, this.shake + v); }

  loop(now) { requestAnimationFrame(n => this.loop(n)); const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now; this.stream.frameStart(); this.advance(dt); this.stream.adapt(dt, this); this.draw(dt); }

  advance(dt) {
    if (this.paused) return; const g = this.game; this.dt = dt;
    if (this.later && (this.later.t -= dt) <= 0) { const run = this.later.run; this.later = null; run(); }
    if (this.mode === 'fight') { const input = this.input(); this.precise = !!input.precise; this.firingNow = input.fire && g.gun.ammo > 0 && !g.gun.locked && g.gun.reload <= 0 && ['combat', 'boss'].includes(g.phase); this.stop -= dt; if (this.stop <= 0) { this.acc = Math.min(this.acc + dt, STEP * 4); while (this.acc >= STEP) { this.acc -= STEP; g.step(STEP, input); input.reload = input.skill = input.ultimate = false; } } this.consume(); } else this.firingNow = false;
    this.time += dt;
  }

  draw(dt) {
    const g = this.game, t = this.time, { fx } = this, step = this.paused ? 0 : dt, p = g.pilot; stepAtmosphere(this, dt, step); drawSpectacle(this, step);
    // Tout ce qui roule vit dans carrier : la voie peut tourner, monter ou changer d'étage.
    const c = this.carrier; c.position.set(p.x, p.y, p.z); c.rotation.y = p.yaw; c.updateMatrixWorld(true); this.title = this.mode === 'title' || (this.mode === 'end' && g.phase === 'victory');
    const world = this.shot && this.aimPoint ? this.aimPoint : this.mode === 'fight' && this.ray ? { x: this.ray.o.x + this.ray.d.x * 26, y: this.ray.o.y + this.ray.d.y * 26, z: this.ray.o.z + this.ray.d.z * 26 } : null, aim = world ? c.worldToLocal(new T.Vector3(world.x, world.y, world.z)) : { x: 0, y: 1.2, z: -20 };
    this.turret.update(step, 0, aim, this.firingNow, g.gun.heat / 100, this.shot, g); this.shot = false; const ry = this.turret.gun.rotation.y, r = this.pilot.root;
    this.pilot.update(step, t, { velocity: p.v, aimX: ry, aimY: this.turret.gun.rotation.x, firing: this.firingNow, wind: fx.wind * 0.35, idle: this.title });
    this.key.intensity += ((this.title ? 7 : 0) - this.key.intensity) * Math.min(1, dt * 6); if (this.title) { r.position.set(1.15, 0, 1.95); r.rotation.y = Math.PI - 0.28; } else { r.position.set(Math.sin(ry) * 0.86, 0.725, -0.1 + Math.cos(ry) * 0.86); r.rotation.y = ry; }
    this.gens.update(g.gens, step, t, g.phase !== 'boss'); this.horde.update(step, t); fx.update(step, t, this.air.storm + (this.air.rain > 0.9 ? 0.4 : 0)); this.world.update(t, options.calm, step, g); updateCamera(this, dt, step);
    const gr = this.post.grade.uniforms; this.hurt *= Math.exp(-step * 2.4); this.white *= Math.exp(-step * 2.2); gr.uHurt.value = Math.max(this.hurt, this.mode === 'fight' && p.hp < p.max * 0.35 ? 0.35 + 0.1 * Math.sin(t * 5) : 0); gr.uWhite.value = this.white; gr.uHeat.value = this.mode === 'fight' ? Math.max(0, g.gun.heat / 100 - 0.45) * options.motion : 0;
    matterUpdate(t); this.stream.before(step); this.sky.render(); gi.update(this, dt); if (this.stream.mirror()) this.world.reflect(this.camera, fx.hidden); this.post.render(dt, t, G.uSunDir.value, this.rays); this.stream.after(dt);
    if (this.mode === 'fight') this.ui.frame(g); const near = g.foes?.length ?? 0; this.sound.update({ rain: this.air.rain * (options.clear ? 0.35 : 1), wind: fx.wind, foes: this.paused ? 0 : near, level: this.mode !== 'fight' ? 0 : g.phase === 'boss' ? 3 : near > 14 || g.combo >= 25 ? 3 : near > 5 || g.combo >= 10 ? 2 : 1, playing: !this.paused, mode: this.mode, map: this.mapId, boss: g.boss?.id, heat: g.gun.heat, game: g });
  }
}

const app = new App();
if (query.has('manual') || query.has('debug')) window.siege = app; // pilotage pas à pas par les tests
app.init().catch(e => { console.error(e); document.querySelector('#load').innerHTML = '<strong>Le jeu n’a pas pu démarrer</strong><span>Ce navigateur doit gérer WebGL 2. Essayez une version récente de Chrome, Edge ou Firefox.</span>'; });
