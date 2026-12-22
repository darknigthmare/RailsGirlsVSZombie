import * as T from 'three';
import { Siege, STEP, HEROES, data } from './sim/siege.js';
import { G } from './render/env.js';
import { Sky, skyFor } from './render/sky.js';
import { World } from './render/world.js';
import { Turret, Generators } from './render/machines.js';
import { Horde } from './render/infected.js';
import { Pilot, OUTFITS } from './render/pilot.js';
import { Fx } from './render/fx.js';
import { Post } from './render/post.js';
import { Sound } from './audio/audio.js';
import { UI } from './ui/ui.js';

const query = new URLSearchParams(location.search), store = 'dead-siege-options';
const options = { hero: 'Ashley', weapon: 'W001', outfit: 'Tactical', crisis: '0', quality: 'auto', motion: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0.35 : 1, gore: true, calm: false, clear: false, master: 0.8, music: 0.5, sfx: 0.9 };
try { Object.assign(options, JSON.parse(localStorage.getItem(store) ?? '{}')); } catch { /* stockage indisponible */ }
if (!HEROES[options.hero]) options.hero = 'Ashley'; if (!OUTFITS[options.outfit]) options.outfit = 'Tactical'; if (!data.weapons[options.weapon]) options.weapon = 'W001';
const touch = matchMedia('(pointer:coarse)').matches, frames = () => new Promise(r => setTimeout(r, 0));
const progress = (n, text) => { document.querySelector('#load i').style.width = n + '%'; document.querySelector('#load span').textContent = text; return frames(); };

class App {
  constructor() { this.options = options; this.heroes = HEROES; this.sound = new Sound(); this.ui = new UI(this); this.game = null; this.keys = new Set(); this.pointer = { x: innerWidth / 2, y: innerHeight * 0.45 }; this.firing = false; this.paused = false; this.time = 0; this.acc = 0; this.shake = 0; this.flash = 0; this.white = 0; this.hurt = 0; this.stop = 0; this.hole = 0; this.pressed = {}; this.view = { pos: new T.Vector3(), look: new T.Vector3() }; this.bolt = 6; }

  async init() {
    const q = this.quality = query.has('q') ? Number(query.get('q')) : options.quality === 'auto' ? (touch ? 0 : 1) : options.quality;
    const renderer = this.renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace;
    this.ratio = Number(query.get('ratio')) || Math.min(devicePixelRatio, [1, 1.25, 1.75][q]); renderer.setPixelRatio(this.ratio); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; document.body.prepend(renderer.domElement);
    const scene = this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 500);
    await progress(12, 'Les nuages se lèvent…'); this.sky = new Sky(renderer, q); scene.add(this.sky.dome);
    this.sun = new T.DirectionalLight(0xffffff, 2); this.sun.castShadow = true; const c = this.sun.shadow.camera; c.left = -26; c.right = 26; c.top = 26; c.bottom = -20; c.near = 1; c.far = 130; this.sun.shadow.mapSize.setScalar([1024, 2048, 4096][q]); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05; scene.add(this.sun, this.sun.target);
    this.fill = new T.DirectionalLight(0x8fa6ff, 0.5); this.fill.position.set(-6, 9, 12); scene.add(this.fill); this.ambient = new T.HemisphereLight(0x9fb0e8, 0x4a3a44, 0.55); scene.add(this.ambient);
    this.key = new T.SpotLight(0xffe3d2, 0, 9, 0.5, 0.8, 1.6); this.key.position.set(-1.2, 2.5, 4.6); scene.add(this.key, this.key.target);
    await progress(28, 'La ville se construit…'); this.world = new World(scene, renderer, q);
    await progress(48, 'Le réseau se met sous tension…'); this.fx = new Fx(scene, q); this.turret = new Turret(scene); this.turret.weapon(options.weapon); this.gens = new Generators(scene, this.fx);
    await progress(60, 'La pilote enfile sa tenue…'); this.pilot = new Pilot(scene); this.pilot.dress(options.hero, options.outfit);
    await progress(74, 'La horde approche…'); this.horde = new Horde(scene, this.fx, q); this.horde.warmup();
    this.post = new Post(renderer, scene, this.camera, q); for (const k of ['motion', 'gore', 'calm', 'clear', 'master', 'music', 'sfx']) this.option(k, options[k], true);
    this.setSky(1, 'MET03', true); this.game = this.newGame(); this.bind(); await progress(90, 'Dernières vérifications…');
    // Compile les infectés avant le premier combat pour éviter les saccades.
    const ghosts = ['Z001', 'Z002', 'Z021', 'Z022', 'B001'].map(id => { const e = this.horde.make(id, 0); e.holder.position.set(0, -20, -12); scene.add(e.holder); return e; }); await renderer.compileAsync(scene, this.camera); ghosts.forEach(e => this.horde.release(e));
    this.home(); const l = document.querySelector('#load'); l.style.opacity = 0; l.style.pointerEvents = 'none'; setTimeout(() => l.remove(), 900); this.last = performance.now(); if (!query.has('manual')) requestAnimationFrame(n => this.loop(n));
  }
  newGame() { return new Siege({ seed: Number(query.get('seed')) || (Date.now() & 0xffffff), hero: options.hero, weapon: options.weapon, crisis: options.crisis }); }
  choose(k, v) { options[k] = v; this.save(); if (k === 'hero' || k === 'outfit') this.pilot.dress(options.hero, options.outfit); if (k === 'weapon') this.turret.weapon(v); }
  option(k, v, quiet) { options[k] = v; if (k === 'motion') this.pilot.motion = v; if (k === 'gore') { this.fx.gore = this.horde.gore = v; this.fx.decals.visible = v; } if (k in this.sound.volume) { this.sound.volume[k] = v; this.sound.apply(); } if (!quiet) this.save(); }
  save() { try { localStorage.setItem(store, JSON.stringify(options)); } catch { /* stockage indisponible */ } }

  setMode(m) { this.mode = m; document.body.classList.toggle('fight', m === 'fight'); document.querySelector('#hud').hidden = m !== 'fight'; document.querySelector('#touch').classList.toggle('on', touch); this.renderer.domElement.style.cursor = m === 'fight' ? 'none' : ''; }
  home() { this.paused = false; this.horde.clear(); this.fx.clear(); this.hole = 0; this.game = this.newGame(); this.setSky(1, 'MET03'); this.setMode('title'); this.ui.title(); }
  begin() { this.sound.start(); this.horde.clear(); this.fx.clear(); this.hole = 0; this.game = this.newGame(); this.setSky(1, this.game.weather); this.setMode('shop'); this.ui.shop(); }
  next() { this.sound.start(); this.game.startDay(); this.ui.hide(); this.setMode('fight'); this.consume(); }
  judge() { if (this.game.launchJudgment()) { this.ui.hide(); this.setMode('fight'); this.consume(); } }
  pause(on = !this.paused) { if (this.mode !== 'fight') return; this.paused = on; this.firing = false; this.keys.clear(); if (on) { this.ui.pause(); this.renderer.domElement.style.cursor = ''; } else { this.ui.hide(); this.renderer.domElement.style.cursor = 'none'; } }

  setSky(day, weather, now) {
    const s = skyFor(day), W = { MET01: [0.4, 0.75, 0.12, 0, 0.006], MET02: [0.62, 1, 0.3, 0, 0.008], MET03: [0.55, 1, 0.62, 0.32, 0.0095], MET04: [0.74, 1.3, 0.95, 1, 0.015], MET05: [0.78, 1.5, 0.9, 0.85, 0.018], MET06: [0.62, 0.8, 0.5, 0, 0.062] }[weather]; const dull = weather === 'MET01' ? 1 : weather === 'MET04' || weather === 'MET06' ? 0.5 : 0.8;
    this.air = { cover: W[0], dense: W[1], wet: W[2], rain: W[3], fog: W[4], storm: weather === 'MET05' ? 1 : 0, dull }; this.sky.set(s); this.sky.uniforms.uCover.value = W[0]; this.sky.uniforms.uDense.value = W[1]; this.sky.uniforms.uGenesis.value = 0.05 + day * 0.012;
    const dir = this.sky.uniforms.uSun.value; G.uSunDir.value.copy(dir); this.sun.position.copy(dir).multiplyScalar(70).add(new T.Vector3(0, 0, -10)); this.sun.target.position.set(0, 0, -10); if (this.sun.position.y < 17) this.sun.position.y = 17; this.sun.color.setRGB(...s.sunColor); this.sun.intensity = 2.1 * dull;
    this.fill.color.setRGB(s.zenith[0] * 4 + 0.25, s.zenith[1] * 4 + 0.27, s.zenith[2] * 3 + 0.4); this.fill.intensity = 0.75; G.uFogTint.value.setRGB(...s.horizon.map((v, i) => v * 0.3 + s.zenith[i] * 0.42)); G.uFogSun.value.setRGB(...s.sunColor.map(v => v * 0.3 * dull)); this.baseTint = G.uFogTint.value.clone();
    this.sky.render(true); this.scene.environment = this.sky.environment(); this.scene.environmentIntensity = 1.15; if (now) { G.uWet.value = this.air.wet; G.uRain.value = this.air.rain; G.uFog.value = this.air.fog; } this.rays = weather === 'MET06' ? 0.35 : 0.8 * dull;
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

  consume() {
    const { game: g, fx, horde, sound, ui } = this; let shots = 0;
    for (const e of g.drain()) switch (e.type) {
      case 'spawn': horde.spawn(e.foe); break;
      case 'warn': ui.arrow(this.project(e.x, 2, -38), e.kind === 'Z021' ? '⬢ Brute' : '▲ Spitter'); sound.play(e.kind === 'Z021' ? 'brute' : 'spitter', e.x); break;
      case 'fire': this.shot = true; this.aimPoint = e.end; fx.muzzle(this.turret.muzzle, e.end, e.weapon, g.signature > 0); if (shots++ < 2) sound.shot(e.weapon, g.pilot.x * 0.4, g.gun.heat); this.bump(e.weapon === 'W017' ? 0.16 : 0.07); if (e.end.miss && e.end.ground) fx.ground(e.end, this.ray.d, e.weapon === 'W017'); break;
      case 'hit': if (e.zone === 'plate' || (e.foe.boss && !e.foe.open)) { fx.sparks(e.p.x, e.p.y, e.p.z, 7, 6, e.d); sound.play('plate', e.foe.x); ui.mark('plate'); } else { fx.blood(e.p, e.d, e.zone === 'head' ? 14 : 7); if (g.weapon === 'W017') fx.ice(e.p, 8); sound.play(e.zone === 'head' ? 'head' : 'flesh', e.foe.x); ui.mark(e.zone); } horde.flinch(e.foe, e.d); break;
      case 'limb': horde.sever(e.foe, e.limb, e.d); fx.blood(e.p, e.d, 22, 1.3); break;
      case 'death': { const f = e.foe, big = f.max > 500; horde.die(f, e.dir, e.zone, e.burn); if (e.silent) break; fx.blood({ x: f.x, y: f.h * 0.6, z: f.z }, e.dir, big ? 40 : 18, big ? 1.8 : 1.15); if (fx.gore) fx.stain(f.x, f.z, big ? 3.6 : 1.6 + Math.random()); ui.mark('kill'); sound.play('death', f.x); if (e.credits) ui.fly(this.project(f.x, f.h, f.z), '+' + e.credits); this.stop = Math.max(this.stop, (big ? 0.06 : 0.018) * options.motion); if (big) { this.bump(0.6); fx.dust(f.x, f.z, 16, 1.4); sound.play('slam', f.x); } break; }
      case 'overheat': case 'reload': case 'reloaded': sound.play(e.type); if (e.type === 'overheat') for (let i = 0; i < 5; i++) { const m = this.turret.muzzle; fx.smoke(m.x, m.y, m.z + i * 0.25, 0.4, 0.5, 0.5); } break;
      case 'spit': case 'splash': sound.play(e.type, e.x ?? e.foe.x); if (e.type === 'splash') fx.splash(e); break;
      case 'critical': sound.play('critical', e.gen.x); ui.say('Générateur critique', e.gen.x < -2 ? 'à gauche' : e.gen.x > 2 ? 'à droite' : 'au centre', 1.2); break;
      case 'genDown': fx.explosion(e.gen.x, 1, e.gen.z, 1.2); sound.play('boom', e.gen.x); this.bump(1.1); break;
      case 'day': this.setSky(e.day, e.weather); ui.say('Jour ' + e.day, { 1: 'Visez. Rechargez avec R.', 2: 'Les Runners courent plus vite que la peur.', 3: 'Ils arrivent aussi par les rues latérales.', 4: 'Une Brute approche. Tenez le tir, surveillez la chaleur.', 6: 'Les Spitters frappent de loin.', 10: 'Dernière nuit.' }[e.day] ?? '', 3); break;
      case 'pulse': for (const o of g.gens) if (o.hp > 0) fx.ring(o.x, o.z, 34, [0.4, 1.9, 1.3], 1.1, 2.4); sound.play('pulse'); this.bump(0.5); break;
      case 'shop': this.later = { t: 1.7, run: () => { this.setMode('shop'); ui.shop(); } }; break;
      case 'skill': case 'signature': ui.say(e.name, '', 1.3); sound.play('skill'); fx.ring(g.pilot.x, 0, 7, e.type === 'signature' ? [3, 0.7, 1.7] : [1.6, 1.2, 0.5], 0.5); break;
      case 'judgment': ui.say('Judgment', 'Guidez le rayon', 2); sound.play('judgment'); this.white = options.calm ? 0.12 : 0.85; break;
      case 'boss': horde.spawn(e.foe); ui.say('Executioner', 'Il vient éteindre les générateurs, un par un.', 3); sound.play('roar'); this.bump(1); fx.explosion(0, 0.4, -34, 1.6); break;
      case 'bossStage': ui.say(['', 'Les barreaux', 'La rage'][e.stage], '', 1.8); sound.play('roar'); this.bump(1); break;
      case 'bossState': if (['drag', 'raise'].includes(e.state)) sound.play(e.state, g.boss.x); if (e.state === 'kneel') { sound.play('boom'); fx.explosion(g.boss.x, 1.6, g.boss.z + 0.5, 0.8); } break;
      case 'slam': fx.dust(e.x, e.z, 22, 1.4); fx.sparks(e.x, 0.3, e.z, 26, 9); fx.ring(e.x, e.z, 8, [2.2, 0.8, 0.4], 0.5); fx.stain(e.x, e.z, 3.2, [0.01, 0.009, 0.009], 0.8); sound.play('slam', e.x); this.bump(1); break;
      case 'waveEnd': fx.dust(e.side * 7, -0.4, 26, 1.5); this.bump(0.6); break;
      case 'pilotHit': this.hurt = 1; sound.play('slam'); this.bump(1.2); break;
      case 'victory': case 'defeat': sound.play(e.type === 'victory' ? 'win' : 'lose'); try { localStorage.setItem('dead-siege-last-result', JSON.stringify({ phase: g.phase, reason: g.reason, day: g.day, charge: g.charge, ...g.stats })); } catch { /* stockage indisponible */ } this.later = { t: e.type === 'victory' ? 3.4 : 1.8, run: () => { this.setMode('end'); ui.result(); } }; break;
    }
  }

  loop(now) { requestAnimationFrame(n => this.loop(n)); const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now; this.advance(dt); this.adapt(dt); this.draw(dt); }
  // Résolution dynamique : la fluidité passe avant le nombre de pixels.
  adapt(dt) { if (options.quality !== 'auto' || document.hidden) return; this.avg = (this.avg ?? 1 / 60) * 0.97 + dt * 0.03; if ((this.wait = (this.wait ?? 3) - dt) > 0) return; const top = Math.min(devicePixelRatio, 1.25); let r = this.ratio; if (this.avg > 1 / 48) r = Math.max(0.6, r - 0.12); else if (this.avg < 1 / 58) r = Math.min(top, r + 0.06); if (r !== this.ratio) { this.ratio = r; this.resize(); } this.wait = 1.2; }

  advance(dt) {
    if (this.paused) return; const g = this.game; this.dt = dt;
    if (this.later && (this.later.t -= dt) <= 0) { const run = this.later.run; this.later = null; run(); }
    if (this.mode === 'fight') { const input = this.input(); this.firingNow = input.fire && g.gun.ammo > 0 && !g.gun.locked && g.gun.reload <= 0 && ['combat', 'boss'].includes(g.phase); this.stop -= dt; if (this.stop <= 0) { this.acc = Math.min(this.acc + dt, STEP * 4); while (this.acc >= STEP) { this.acc -= STEP; g.step(STEP, input); input.reload = input.skill = input.ultimate = false; } } this.consume(); } else this.firingNow = false;
    this.time += dt;
  }

  draw(dt) {
    const g = this.game, t = this.time, { fx, air } = this, q = Math.min(1, dt * 0.35), step = this.paused ? 0 : dt; G.uTime.value = t % 3600; const soft = options.clear ? 0.35 : 1; G.uWet.value += (air.wet - G.uWet.value) * q; G.uRain.value += (air.rain * soft - G.uRain.value) * q; G.uFog.value += (air.fog * (options.clear ? 0.5 : 1) - G.uFog.value) * q;
    // Éclairs.
    if (air.storm && (this.bolt -= step) < 0) { this.bolt = 5 + Math.random() * 9; this.flash = options.calm ? 0.25 : 1; this.sky.uniforms.uFlashDir.value.set((Math.random() - 0.5) * 1.1, 0, -0.9); setTimeout(() => this.sound.play('thunder', (Math.random() - 0.5) * 20), 700 + Math.random() * 1400); }
    this.flash *= Math.exp(-step * (this.flash > 0.4 ? 9 : 3.5)); const fl = this.flash * (options.calm ? 1 : 0.75 + 0.25 * Math.sin(t * 60)); G.uFlashLight.value = fl; this.sky.uniforms.uFlash.value = fl; this.sky.uniforms.uTime.value = t; this.fill.intensity = 1.15 + fl * 4;
    // Judgment : colonne de lumière, trou dans les nuages, sol vitrifié.
    if (g.phase === 'judgment') { const j = g.judgment, a = Math.min(1, j * 1.5) * Math.min(1, (4 - j) * 3), b = g.beam; fx.beam.visible = true; fx.beamU.uA.value = a; fx.beam.scale.set(2.1 + Math.sin(t * 30) * 0.12, 1, 2.1 + Math.sin(t * 30) * 0.12); fx.beam.position.x = b.x; fx.beam.position.z = b.z; fx.boom.position.set(b.x, 3, b.z); fx.boom.color.setRGB(1, 0.6, 0.85); fx.boom.intensity = 420 * a; this.shake = Math.max(this.shake, 0.55 * a); this.sky.uniforms.uHoleDir.value.set(b.x / 60, 0, -0.95).normalize(); this.hole += (0.62 - this.hole) * Math.min(1, step * 1.6); if (step) { fx.sparks(b.x, 0.3, b.z, 7, 12, null, [3, 1.4, 2.2]); if (Math.random() < 0.5) fx.dust(b.x, b.z, 3, 1.6); if (Math.random() < 0.12) fx.stain(b.x + (Math.random() - 0.5) * 2, b.z, 3.4, [0.008, 0.007, 0.008], 0.9); } G.uScorch.value.set(b.x, b.z, 5 * a, 1); this.scorch = [b.x, b.z]; } else { fx.beam.visible = false; if (g.phase === 'boss') G.uScorch.value.set(this.scorch?.[0] ?? 0, this.scorch?.[1] ?? -20, 5, Math.max(0, 1 - g.bossTime / 60)); else fx.boom.color.setRGB(1, 0.5, 0.25); } this.sky.uniforms.uHole.value = this.hole;
    // Onde du couperet et zone annoncée.
    const b = g.phase === 'boss' ? g.boss : null, warn = b && (b.state === 'raise' || g.waves.length); fx.warn.visible = !!warn; if (warn) { const side = g.waves[0]?.side ?? b.side; fx.warn.position.set(side * 7.6, 0.32, 0); fx.warnU.uA.value = 0.55 + 0.45 * Math.sin(t * 13); if (step) for (const w of g.waves) for (let i = 0; i < 3; i++) { const x = w.side * (1 + Math.random() * 13); fx.sparks(x, 0.1, w.z, 2, 5); if (Math.random() < 0.6) fx.dust(x, w.z, 1, 0.9); } } if (b?.state === 'drag' && step) fx.sparks(b.x - 1, 0.1, b.z - 0.6, 4, 5);
    if (step) for (const s of g.shotsInFlight) fx.spit(s);

    const p = g.pilot, title = this.mode === 'title' || (this.mode === 'end' && g.phase === 'victory'), aim = this.mode === 'fight' && this.ray ? { x: this.ray.o.x + this.ray.d.x * 26, y: this.ray.o.y + this.ray.d.y * 26, z: this.ray.o.z + this.ray.d.z * 26 } : { x: p.x, y: 1.2, z: -20 };
    this.turret.update(step, p.x, this.shot && this.aimPoint ? this.aimPoint : aim, this.firingNow, g.gun.heat / 100, this.shot); this.shot = false; const ry = this.turret.gun.rotation.y;
    this.pilot.update(step, t, { velocity: p.v, aimX: ry, aimY: this.turret.gun.rotation.x, firing: this.firingNow, wind: fx.wind * 0.35, idle: title }); const r = this.pilot.root; this.key.intensity += ((title ? 7 : 0) - this.key.intensity) * Math.min(1, dt * 6); this.key.target.position.set(p.x + 1.15, 1.25, 1.95); if (title) { r.position.set(p.x + 1.15, 0.0, 1.95); r.rotation.y = Math.PI - 0.28; } else { r.position.set(p.x + Math.sin(ry) * 0.86, 0.725, -0.1 + Math.cos(ry) * 0.86); r.rotation.y = ry; }
    this.gens.update(g.gens, step, t, g.phase !== 'boss'); this.horde.update(step, t); fx.update(step, t, air.storm + (air.rain > 0.9 ? 0.4 : 0)); this.world.update(t, options.calm);

    // Caméra : arrière classique en combat, portrait à l'écran titre.
    const v = this.view, portrait = innerWidth < innerHeight; let pos, look, fov = 55; if (title) { const a = Math.sin(t * 0.12) * 0.16; pos = [p.x + 0.35 + Math.sin(a) * 2.4, 1.42, 1.95 + 2.45]; look = portrait ? [p.x + 1.1, 1.3, 1.9] : [p.x + 0.5, 1.22, 1.9]; fov = 42; } else if (this.mode === 'fight') { const f = (this.pointer.x / innerWidth - 0.5) * 2, h = this.pointer.y / innerHeight - 0.5; pos = [p.x * 0.96 + 0.66, 2.7, 3.55]; look = [p.x * 0.93 + 0.4 + f * 1.8, 1.55 - h * 0.9, -14]; } else { const a = t * 0.05; pos = [Math.sin(a) * 9, 4.6, 6]; look = [Math.sin(a) * 4, 1.5, -14]; }
    const k = this.cut === (title ? 't' : this.mode) ? 1 - Math.exp(-dt * 9) : 1; this.cut = title ? 't' : this.mode; v.pos.lerp(new T.Vector3(...pos), k); v.look.lerp(new T.Vector3(...look), k); const c = this.camera; c.position.copy(v.pos); c.lookAt(v.look); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } const s = this.shake * this.shake * options.motion; this.shake = Math.max(0, this.shake - step * 2.6); c.position.x += Math.sin(t * 71) * 0.05 * s; c.position.y += Math.sin(t * 83 + 1) * 0.05 * s; c.rotation.z += Math.sin(t * 57) * 0.011 * s + (this.mode === 'fight' ? -p.v * 0.0016 * options.motion : 0); c.updateMatrixWorld();
    const gr = this.post.grade.uniforms; this.hurt *= Math.exp(-step * 2.4); this.white *= Math.exp(-step * 2.2); gr.uHurt.value = Math.max(this.hurt, this.mode === 'fight' && p.hp < 35 ? 0.35 + 0.1 * Math.sin(t * 5) : 0); gr.uWhite.value = this.white; gr.uLens.value += ((options.clear ? 0 : Math.max(0, air.rain - 0.3) * 1.1) - gr.uLens.value) * q; gr.uHeat.value = this.mode === 'fight' ? Math.max(0, g.gun.heat / 100 - 0.45) * options.motion : 0;
    this.sky.render(); this.world.reflect(c, fx.hidden); this.post.render(dt, t, G.uSunDir.value, this.rays);
    if (this.mode === 'fight') this.ui.frame(g); const near = g.foes?.length ?? 0; this.sound.update({ rain: air.rain * soft, wind: fx.wind, foes: this.paused ? 0 : near, level: this.mode !== 'fight' ? 0 : g.phase === 'boss' ? 3 : near > 14 || g.combo >= 25 ? 3 : near > 5 || g.combo >= 10 ? 2 : 1, playing: !this.paused });
  }
}

const app = new App();
if (query.has('manual') || query.has('debug')) window.siege = app; // pilotage pas à pas par les tests
app.init().catch(e => { console.error(e); document.querySelector('#load').innerHTML = '<strong>Le jeu n’a pas pu démarrer</strong><span>Ce navigateur doit gérer WebGL 2. Essayez une version récente de Chrome, Edge ou Firefox.</span>'; });
