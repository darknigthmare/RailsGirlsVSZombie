// Chef d'orchestre : charge ce qu'il faut, relie règles, image, son et interface, et tient la boucle.
import { prepareConfig } from './sim/modes/index.js';
import { gi } from './render/gi/index.js'; // en premier : branche la lumière globale sur toutes les matières
import * as T from 'three';
import { Smooth } from './game/smooth.js';
import { Siege, STEP, HEROES, data } from './sim/siege.js';
import { bible } from './sim/core.js';
import { ORDERS } from './sim/secondaries.js';
import { COMMANDS } from './ui/commands.js';
import { schedule } from './sim/director.js';
import { G } from './render/env.js';
import { matterInit, matterUpdate, matterGore, wipe } from './render/matter/index.js';
import { Sky } from './render/sky.js';
import { createMap } from './render/maps/index.js';
import { Turret, Generators } from './render/machines.js';
import { Horde } from './render/infected.js';
import { Pilot, prepare as sew } from './render/pilot.js';
import { Fx } from './render/fx.js';
import { Post } from './render/post.js';
import { Sound } from './audio/audio.js';
import { UI } from './ui/ui.js';
import { Stage } from './ui/stage.js';
import { Controls } from './ui/controls.js';
import { Comfort } from './ui/comfort.js';
import { Journal, replay } from './ui/journal.js';
import { defaults, restore, assisted, graphicsOf } from './ui/settings.js';
import { assistAim, onTarget, nearest, foePoint } from './ui/aim.js';
import { lookOf, wear } from './ui/look.js';
import { t, setLang } from './ui/text.js';
import { ARMS } from './ui/screens/common.js';
import { live, prepare, meta } from './ui/meta.js';
import { Profile } from './meta/profile.js';
import { consume } from './game/events.js';
import { setSky, stepAtmosphere } from './game/atmosphere.js';
import { drawSpectacle } from './game/spectacle.js';
import { updateCamera } from './game/camera.js';

const STREAM = import.meta.glob('./render/stream/index.js'), HUB = import.meta.glob('./ui/elysium/index.js'); // chargé seulement quand on y entre
// Premier lancement : le niveau vient d'un petit test de la machine, gardé ensuite. Sans lui, Haute sur ordinateur et Basse au tactile.
async function startTier(renderer) { try { return (await Object.values(STREAM)[0]()).Stream.firstTier(renderer, touch); } catch { return touch ? 0 : 2; } }
const query = new URLSearchParams(location.search), STORE = 'dead-siege-options', RUN = 'dead-siege-run', touch = matchMedia('(pointer:coarse)').matches;
const read = k => { try { return localStorage.getItem(k); } catch { return null; } }, write = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch { return false; } };
const parse = s => { try { return JSON.parse(s ?? 'null'); } catch { return null; } };
const options = restore(parse(read(STORE)), defaults(matchMedia('(prefers-reduced-motion:reduce)').matches, touch)); setLang(options.lang);
for (const k of ['weapon', 'map', 'mode', 'platform', 'superweapon']) if (!(k === 'weapon' ? ARMS : bible[{ weapon: 'weapons', map: 'maps', mode: 'modes', platform: 'platforms', superweapon: 'supers' }[k]])[options[k]]) options[k] = defaults()[k];
if (!HEROES[options.hero]) options.hero = 'Ashley'; if (!(options.crisis in data.crisis)) options.crisis = '0';
const breathe = () => new Promise(r => setTimeout(r, 0)), curtain = document.querySelector('#load');
const progress = (n, text) => { curtain.hidden = false; curtain.classList.remove('off'); curtain.querySelector('i').style.width = n + '%'; if (text) curtain.querySelector('span').textContent = text; return breathe(); }, reveal = () => { curtain.classList.add('off'); };
// Les objets de la partie passent dans le journal sous forme d'identifiants.
const pack = v => (v?.gen && v.uid !== undefined ? { $gen: v.uid } : v), unpack = (g, v) => (v?.$gen !== undefined ? g.gens.find(o => o.uid === v.$gen) : v);

// Ordres qui ne sont pas des méthodes de la partie, mais que le journal doit aussi rejouer.

class App {
  constructor() {
    this.options = options; this.heroes = HEROES; this.profile = Profile.load(); this.sound = new Sound(); this.controls = new Controls(options); this.pointer = this.controls.pointer; this.ui = new UI(this); this.game = null; this.paused = false; this.ray = { o: { x: 0, y: 3, z: 8 }, d: { x: 0, y: -0.1, z: -1 } }; this.mode = 'load';
    Object.assign(this, { time: 0, acc: 0, shake: 0, flash: 0, white: 0, hurt: 0, stop: 0, hole: 0, bolt: 6, pending: {}, zoom: 1 }); this.view = { pos: new T.Vector3(), look: new T.Vector3() };
    // Tout son entendu nourrit aussi le radar et les sous-titres.
    const play = this.sound.play.bind(this.sound); this.sound.play = (name, x = 0, ...more) => { if (this.mode === 'fight') this.ui.hud.heard(name, x); return play(name, x, ...more); };
  }
  get touch() { return touch; }
  get saved() { return this.savedRun ??= parse(read(RUN)); }

  async init() {
    const renderer = this.renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace;
    this.tier = query.has('q') ? Math.min(3, Number(query.get('q'))) : options.quality === 'auto' ? await startTier(renderer) : options.quality; this.graphics = graphicsOf(options, this.tier); this.built = this.tier; const q = this.quality = Math.min(2, this.tier);
    this.top = this.maxRatio(); this.ratio = Number(query.get('ratio')) || this.top; renderer.setPixelRatio(this.ratio); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; document.body.prepend(renderer.domElement); matterInit(renderer, q);
    renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); this.store(); this.fail(); });
    const scene = this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 500);
    await progress(12, t('load.sky')); this.sky = new Sky(renderer, q); scene.add(this.sky.dome);
    this.sun = new T.DirectionalLight(0xffffff, 2); this.sun.castShadow = true; const c = this.sun.shadow.camera; c.left = -26; c.right = 26; c.top = 26; c.bottom = -20; c.near = 1; c.far = 130; this.sun.shadow.mapSize.setScalar([1024, 2048, 4096][q]); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05; scene.add(this.sun, this.sun.target);
    this.fill = new T.DirectionalLight(0x8fa6ff, 0.5); this.fill.position.set(-6, 9, 12); scene.add(this.fill); this.ambient = new T.HemisphereLight(0x9fb0e8, 0x4a3a44, 0.55); scene.add(this.ambient);
    this.key = new T.SpotLight(0xffe3d2, 0, 9, 0.5, 0.8, 1.6); this.key.position.set(-1.2, 2.5, 4.6); this.key.target.position.set(1.15, 1.25, 1.95);
    await progress(28, t('load.map')); this.mapId = bible.maps[query.get('map')] ? query.get('map') : 'M001'; this.mapScale = query.get('scale') === 'grand' ? 'grand' : null; this.world = await createMap(this.mapId, { scene, renderer, quality: q, scale: this.mapScale });
    // Le streaming est facultatif : sans lui, warm() prépare les espèces et adapt() règle la finesse.
    const stream = Object.values(STREAM)[0]; if (stream) try { this.stream = new (await stream()).Stream(this); this.stream.enter(this.world); } catch (e) { console.warn('streaming', e); this.stream = null; }
    await progress(48, t('load.grid')); this.fx = new Fx(scene, q); this.carrier = new T.Group(); scene.add(this.carrier); this.carrier.add(this.key, this.key.target); this.turret = new Turret(this.carrier); this.gens = new Generators(scene, this.fx);
    await progress(60, t('load.pilot')); this.pilot = new Pilot(this.carrier); this.dress(); this.horde = new Horde(scene, this.fx, q);
    this.post = new Post(renderer, scene, this.camera, this.tier, this.graphics); this.comfort = new Comfort(this); this.stage = new Stage(this); for (const k of Object.keys(options)) this.option(k, options[k], true);
    this.game = this.newGame({ map: this.mapId, ...(this.mapScale && { scale: this.mapScale }) }); this.arm(this.game); this.setSky(1, 'MET03', true); this.bind(); await progress(88, t('load.last')); await renderer.compileAsync(scene, this.camera);
    this.home(); reveal(); this.last = performance.now(); if (!query.has('manual')) requestAnimationFrame(n => this.loop(n));
  }
  fail(e) { this.failed = true; if (e) console.error(e?.stack ?? e); curtain.hidden = false; curtain.className = ''; curtain.innerHTML = `<strong>${t('fail.title')}</strong><span>${t(e ? 'fail.start' : 'fail.lost')}</span>`; }

  // --- Réglages ------------------------------------------------------------------
  choose(k, v) { options[k] = v; this.save(); if (!this.pilot) return; if (k === 'hero' || k === 'level' || k === 'outfit') this.dress(); if (k === 'weapon' || k === 'platform') this.arm(options); }
  option(k, v, quiet) {
    if (k.startsWith('graphics.')) { options.graphics[k.slice(9)] = v; k = 'graphics'; } else options[k] = v; if (k === 'graphics' || k === 'quality') this.setGraphics(); const { fx, horde, pilot, sound } = this; if (k === 'motion' && pilot) pilot.motion = v; if (k === 'gore' && fx) { fx.gore = horde.gore = v > 0; fx.goreLevel = horde.goreLevel = v; if (fx.decals) fx.decals.visible = v > 0; matterGore(v > 0); }
    if (k in sound.volume) { sound.volume[k] = v; sound.apply(); } if (k === 'level' || k === 'physics' || k === 'wear') { if (pilot && !quiet) this.dress(); } this.comfort?.option(k, v); if (k === 'bindings') this.controls.rebind(); if (!quiet) { this.save(); this.ui.settings(); }
  }
  // Image : chaque module de rendu lit app.graphics et peut offrir setGraphics(graphics) pour changer à chaud. Le niveau global ne change qu'au rechargement.
  setGraphics() {
    if (!this.renderer) return; const tier = options.quality === 'auto' || query.has('q') ? this.tier : options.quality, g = this.graphics = graphicsOf(options, tier); this.needsReload = Math.min(2, tier) !== Math.min(2, this.built);
    for (const m of [this.stream, this.sky, this.post, this.world, this.fx, this.horde]) m?.setGraphics?.(g); this.post?.choose(g); this.sound.setQuality(Math.min(1, tier)); this.top = this.maxRatio(); if (!query.has('ratio')) { this.ratio = Math.min(this.ratio, this.top); if (!g.adaptive) this.ratio = this.top; if (this.comfort) this.resize(); }
  }
  maxRatio() { return Math.max(0.4, Math.min(devicePixelRatio, 2) * this.graphics.scale / 100); }
  imageNow() { const s = this.renderer.getDrawingBufferSize(new T.Vector2()); return { w: s.x, h: s.y, fps: Math.round(1 / (this.avg ?? 1 / 60)) }; }
  resetOptions(keys) { const base = defaults(false, touch); for (const k of keys) { const [a, b] = k.split('.'); this.option(k, structuredClone(b ? base[a][b] : base[a])); } }
  save() { write(STORE, JSON.stringify(options)); }
  dress(hero = this.config?.hero ?? options.hero) { wear(this.pilot, hero, lookOf(this, hero), options); }
  arm(o) { const w = o.weapon ?? options.weapon, own = this.profile.data.weapons[w]; this.turret.platform?.(o.platform ?? options.platform); this.turret.weapon(w, { evolution: o.evolution, paint: own?.paint }); this.turret.secondaries?.(o.secondaries ?? []); const p = o.platform ?? options.platform; for (const [k, list] of [['swap', ['T005']], ['dash', ['T012', 'T016']]]) document.querySelector(`[data-do=${k}]`).hidden = !list.includes(p); }

  // --- Déroulement ----------------------------------------------------------------------
  setMode(m) { this.mode = m; document.body.classList.toggle('fight', m === 'fight'); document.querySelector('#hud').hidden = m !== 'fight'; const tap = m === 'fight' && (touch || this.controls.device === 'touch'); document.querySelector('#touch').classList.toggle('on', tap); document.body.classList.toggle('touching', tap); this.renderer.domElement.style.cursor = m === 'fight' ? 'none' : ''; }
  scene3d(want) { if (want) this.stage.show(want); else this.stage?.hide(); }
  home() { this.paused = false; this.later = null; this.controls.clear(); this.horde.clear(); this.fx.clear(); this.hole = 0; this.super = null; this.config = null; this.journal = null; this.ui.hud.reset(); this.dress(); this.game = this.newGame({ map: this.mapId, ...(this.mapScale && { scale: this.mapScale }) }); this.arm(options); this.setSky(1, 'MET03'); this.setMode('title'); if (options.seen || query.has('manual') || query.has('debug')) this.ui.title(); else this.ui.go('first', {}, { reset: true }); }
  newGame(config = {}) { return this.create(this.full(config)); }
  create(plain) { return new Siege(live(this.profile, plain)); }
  // Configuration complète d'une partie, faite de valeurs simples : elle suffit à la rejouer.
  full(config = {}) { const o = options, c = { seed: Number(query.get('seed')) || (Date.now() & 0xffffff), hero: o.hero, partner: o.partner, weapon: o.weapon, evolution: o.evolution, secondaries: o.secondaries, support: o.support ?? null, platform: o.platform, armor: o.armor, superweapon: o.superweapon, superVariant: o.superVariant, copy: o.hero === 'Aurora' ? o.copy : null, profile: o.profile, secondWeapon: o.platform === 'T005' && o.secondWeapon !== o.weapon ? o.secondWeapon : null, crisis: o.crisis, mode: 'MODE001', ...config }; return prepare(this.profile, prepareConfig(c)); } // prepareConfig : le mode choisit sa carte et ses contraintes quand la configuration n'en dit rien
  begin() { return this.start(); }
  // Lance une partie à partir d'une configuration de simulation (voir Siege.config).
  async start(config = {}) { const c = this.full(config); write(RUN, null); this.savedRun = undefined; this.journal = new Journal(c); return this.launch(c, this.create(c)); }
  async launch(config, game) {
    this.sound.start({ quality: this.quality }); this.config = config; this.later = null; this.paused = false; this.horde.clear(); this.fx.clear(); this.hole = 0; this.ui.hud.reset(); this.scene3d(null); const m = bible.maps[config.map], heavy = !query.has('manual') && (config.map !== this.mapId || (config.scale ?? null) !== this.mapScale || !this.ready?.has(config.map + config.mode + (config.scale ?? '')));
    if (heavy) { this.ui.close(); await progress(15, t('load.to', { name: m.name })); } if (config.map !== this.mapId || (config.scale ?? null) !== this.mapScale) await this.loadMap(config.map, config.scale ?? null); if (heavy) { const l = lookOf(this, game.hero); await sew(game.hero, l.costume, { hair: l.hair ?? undefined, level: l.level }); } this.arm(game); this.dress(game.hero); this.game = game; this.watch(game);
    if (heavy) { await progress(60, t('load.horde')); await this.warm(config, game); (this.ready ??= new Set()).add(config.map + config.mode + (config.scale ?? '')); } this.setSky(game.day, game.weather, true); this.journalAt = 0; reveal(); this.setMode('shop'); if (game.phase === 'construction' || game.phase === 'shop') this.ui.shop(); this.consume();
  }
  // Prépare seulement les espèces que cette partie peut faire venir, plus son boss : pas de saccade au premier combat.
  async warm(config, game) {
    const ids = new Set([game.rules.boss]); try { const probe = this.create(config); for (let d = 1; d <= Math.min(12, probe.lastDay); d++) { probe.day = d; for (const w of schedule(probe)) ids.add(w.id); } } catch (e) { console.warn('horde', e); Object.keys(data.infected).forEach(id => ids.add(id)); } this.species = [...ids].filter(Boolean);
    // Progression réelle, mesurée par le streaming : corps, puis lumière, puis dernières vérifications.
    if (this.stream?.prepare) { try { await this.stream.prepare(game, this.species, k => progress(60 + 40 * k, t(k < 0.6 ? 'load.horde' : k < 0.9 ? 'load.light' : 'load.last'))); return; } catch (e) { console.warn('streaming', e); } }
    try { this.horde.warmup(game, this.species); } catch (e) { console.warn('horde', e); } const ghosts = []; for (const id of this.species) { try { const e = this.horde.make(id, 0); e.holder.position.set(0, -30, -12); this.scene.add(e.holder); ghosts.push(e); } catch { /* espèce encore sans modèle */ } if (ghosts.length % 4 === 0) await progress(60 + 30 * ghosts.length / this.species.length); }
    await this.renderer.compileAsync(this.scene, this.camera).catch(() => {}); for (const e of ghosts) this.horde.release(e);
  }
  // Observateur sans effet sur les règles : qui a coûté quoi au réseau, pour le bilan du soir.
  watch(game) { game.ledger = { gens: {}, foes: {} }; game.fx.set('zz-ledger', [{ id: 'ledger', on: { genHit: (s, c) => { const l = game.ledger, v = Math.min(c.gen.hp, Math.max(0, c.value)), who = c.from?.name ?? 'other'; l.gens[c.gen.uid] = (l.gens[c.gen.uid] ?? 0) + v; l.foes[who] = (l.foes[who] ?? 0) + v; }, dayStart: () => { game.ledger = { gens: {}, foes: {} }; } } }]); }
  // Toute action de menu passe par ici : jouée sur la partie, et notée pour la reprise.
  act(name, ...args) { const g = this.game, ok = COMMANDS[name] ? COMMANDS[name](g, ...args) : g[name](...args); if (ok !== false && ok !== null) this.journal?.act(name, ...args.map(pack)); return ok; }
  next() { this.sound.start({ quality: this.quality }); this.act('startDay'); this.ui.close(); this.setMode('fight'); this.controls.clear(); this.store(); this.consume(); }
  judge() { if (this.act('launchJudgment')) { this.ui.close(); this.setMode('fight'); this.controls.clear(); this.consume(); } }
  pause(on = !this.paused) { if (this.mode !== 'fight') return; this.paused = on; this.controls.clear(); this.pending = {}; if (on) { this.ui.pause(); this.renderer.domElement.style.cursor = ''; this.store(); } else { this.ui.close(); this.renderer.domElement.style.cursor = 'none'; } }
  abandon() { write(RUN, null); this.savedRun = undefined; this.home(); }
  // Fin de partie : gains, records, puis plus rien à reprendre.
  finish() { if (this.game.settled) return this.gains; this.game.settled = true; write(RUN, null); this.savedRun = undefined; try { this.game.assisted = assisted(options); this.gains = (meta('campaign').settle ?? ((p, g) => p.finish(g)))(this.profile, this.game) ?? {}; } catch (e) { console.error(e); this.gains = {}; } return this.gains; }

  // --- Reprise ----------------------------------------------------------------------------
  store() { const g = this.game, j = this.journal; if (!j || !g || ['victory', 'defeat'].includes(g.phase)) return; if (j.full) { write(RUN, null); this.savedRun = undefined; this.tooLong = true; return; } const text = j.text(g, { hero: g.hero, map: this.config.map, mode: this.config.mode, name: bible.maps[this.config.map].name }); this.tooLong = !write(RUN, text); this.savedRun = undefined; }
  async resume() {
    const text = read(RUN); if (!text) return false; this.sound.start({ quality: this.quality }); this.ui.close(); await progress(5, t('load.replay'));
    try {
      const { game, journal, extra } = await replay(text, c => { const g = this.create(c); this.watch(g); return g; }, STEP, v => progress(5 + v * 50), unpack, COMMANDS);
      this.journal = journal; await this.launch(extra.config, game); const fighting = !['construction', 'shop'].includes(game.phase);
      if (fighting) { this.setMode('fight'); for (const f of game.foes) this.horde.spawn(f); this.ui.close(); this.pause(true); } return true;
    } catch (e) { console.warn('reprise', e); write(RUN, null); this.savedRun = undefined; reveal(); this.home(); this.ui.toast(t('resume.refused'), 'bad'); return false; }
  }

  consume() { this.sound.ending = this.game.phase === 'victory' && this.config?.chapter === 20; for (const e of this.game.events) this.ui.event(e); consume(this); }
  setSky(day, weather, now) { setSky(this, day, weather, now); }
  // Change de décor sans recharger la page. Le précédent est libéré avant de construire le suivant.
  async loadMap(id, scale = null) { if (id === this.mapId && scale === this.mapScale) return; this.stream?.leave(); this.world.dispose(); wipe(); this.mapId = id; this.mapScale = scale; this.world = await createMap(id, { scene: this.scene, renderer: this.renderer, quality: this.quality, scale }); this.stream?.enter(this.world); this.setSky(1, this.game?.weather ?? 'MET03', true); }
  async elysium() { try { const m = await HUB['./ui/elysium/index.js'](); this.ui.close(); this.setMode('hub'); return await m.openElysium(this, () => { this.setMode('title'); this.dress(); this.ui.go('menu', {}, { reset: true }); }); } catch (e) { console.error(e); this.setMode('title'); this.ui.go('menu', {}, { reset: true }); this.ui.toast(t('elysium.missing'), 'bad'); } }

  // --- Commandes ----------------------------------------------------------------------------
  bind() {
    this.controls.bind(this.renderer.domElement, { active: () => this.mode === 'fight' && !this.paused, onPause: code => { if (this.mode !== 'fight' || (this.paused && (code === 'Escape' || this.ui.stack.length > 1 || this.ui.modal))) return false; this.pause(); return true; }, onMove: (x, y) => this.ui.cross(x, y) }); this.ui.cross(this.pointer.x, this.pointer.y); this.renderer.domElement.addEventListener('pointerdown', () => this.sound.start());
    addEventListener('blur', () => { this.controls.clear(); if (this.mode === 'fight' && !this.paused && !query.has('manual') && !query.has('debug')) this.pause(true); }); addEventListener('resize', () => this.resize());
    addEventListener('pagehide', () => this.store()); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (this.mode === 'fight' && !this.paused && !query.has('manual')) this.pause(true); else this.store(); } });
  }
  resize() { this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix(); this.renderer.setPixelRatio(this.ratio); this.renderer.setSize(innerWidth, innerHeight); const s = this.renderer.getDrawingBufferSize(new T.Vector2()); this.post.resize(s.x, s.y); this.comfort.resize(s.x, s.y); this.ui.rail(); }
  // La visée part de la caméra sans secousse : le tremblement ne dévie jamais le tir.
  aim() { const c = this.camera, n = (this.aimV ??= new T.Vector3()); n.set(this.pointer.x / innerWidth * 2 - 1, 1 - this.pointer.y / innerHeight * 2, 0.5); c.position.copy(this.view.pos); c.lookAt(this.view.look); c.updateMatrixWorld(); n.unproject(c).sub(c.position).normalize(); return { o: { x: c.position.x, y: c.position.y, z: c.position.z }, d: { x: n.x, y: n.y, z: n.z } }; }
  input() {
    const g = this.game, i = this.controls.read({ aboard: g.invaders.length > 0 }), a = this.aim(), foes = g.foes; if (i.lock) { const f = nearest(foes, g.pilot); if (f) { const p = foePoint(f), q = this.project(p.x, p.y, p.z); if (!q.behind) { this.pointer.x += (q.x - this.pointer.x) * 0.25; this.pointer.y += (q.y - this.pointer.y) * 0.25; this.ui.cross(this.pointer.x, this.pointer.y); } } }
    const help = i.lock ? 1 : this.controls.device === 'mouse' && !options.aimAssist ? 0 : options.aimAssist / 100; a.d = assistAim(a.o, a.d, foes, help); if (i.auto && g.gun.heat < 92 && (onTarget(a.o, a.d, foes) || g.props.some(p => p.kind === 'chest' && onTarget(a.o, a.d, [{ ...p, h: 0, hp: 1 }])))) i.fire = true; i.aim = a; this.ray = a;
    // Un appui n'est jamais perdu, même si l'image ne contient aucun pas de simulation.
    for (const k of ['reload', 'skill', 'ultimate', 'defend', 'super', 'duo', 'swap', 'dash']) this.pending[k] ||= i[k]; if (i.climb) this.pending.climb = i.climb; if (i.order) this.order(); this.precise = i.precise; return i;
  }
  project(x, y, z) { const v = (this.projV ??= new T.Vector3()).set(x, y, z).project(this.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, behind: v.z > 1 }; }
  // Fait passer toutes les secondaires à la consigne suivante, et l'annonce.
  order() { const g = this.game, list = g.secondaries ?? []; if (!list.length) return; const all = Object.keys(ORDERS), next = all[(all.indexOf(list[0].order) + 1) % all.length]; list.forEach((s, i) => this.act('setOrder', i, next)); this.ui.say(t('load.order'), t('order.' + next), 1.2); }
  bump(v) { this.shake = Math.min(1.4, this.shake + v); }

  // --- Boucle ------------------------------------------------------------------------------------
  loop(now) {
    requestAnimationFrame(n => this.loop(n)); if (now - this.last < 1000 / this.graphics.fps - 3) return; const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now; this.stream?.frameStart?.(); const pad = this.controls.pad(dt, (x, y) => this.ui.cross(x, y)); if (pad.length) this.padMenu(pad); this.advance(dt); this.adapt(dt); this.draw(dt);
  }
  padMenu(list) { if (this.mode === 'fight' && !this.paused) { if (this.controls.hit('pause')) this.pause(true); return; } this.ui.padPress(list); if (this.paused && list.includes('Pad9')) this.pause(false); }
  // Résolution dynamique : la fluidité visée passe avant le nombre de pixels. Un gestionnaire de qualité (stream.adapt) prend le relais s'il existe.
  adapt(dt) {
    this.avg = (this.avg ?? 1 / 60) * 0.97 + dt * 0.03; if (document.hidden || query.has('ratio')) return; if (this.stream?.adapt) { this.stream.adapt(dt, this); return; } if (!this.graphics.adaptive || (this.wait = (this.wait ?? 3) - dt) > 0) return; const goal = this.graphics.fps, r = this.ratio, fps = 1 / this.avg;
    this.wait = 1.2; const next = fps < goal * 0.8 ? Math.max(this.top * 0.5, r - 0.12) : fps > goal * 0.96 ? Math.min(this.top, r + 0.06) : r; if (next !== r) { this.ratio = next; this.resize(); }
  }

  advance(real) {
    if (this.paused) return; const g = this.game, dt = this.mode === 'fight' ? real * options.speed / 100 : real; this.dt = dt; if (this.later && (this.later.t -= dt) <= 0) { const run = this.later.run; this.later = null; run(); }
    if (this.mode === 'fight') {
      const input = this.input(); this.firingNow = !!input.fire && g.gun.ammo > 0 && !g.gun.locked && g.gun.reload <= 0 && ['combat', 'boss'].includes(g.phase); if (options.hitstop < 100) this.stop = Math.min(this.stop, 0.06 * options.hitstop / 100); this.stop -= dt;
      if (this.stop <= 0) { this.acc = Math.min(this.acc + dt, STEP * 4); while (this.acc >= STEP) { this.acc -= STEP; Object.assign(input, this.pending); this.pending = {}; (this.smooth ??= new Smooth()).before(g); g.step(STEP, this.journal ? this.journal.step(input) : input); for (const k of ['reload', 'skill', 'ultimate', 'defend', 'super', 'duo', 'swap', 'dash', 'climb']) input[k] = false; } } this.consume();
    } else this.firingNow = false; this.time += dt;
  }

  // Dessin entre deux pas de simulation : voir src/game/smooth.js.
  draw(dt) { const s = this.smooth; if (this.mode === 'fight') s?.enter(this.game, this.acc / STEP); try { this.paint(dt); } finally { s?.leave(); } }
  paint(dt) {
    const g = this.game, time = this.time, { fx } = this; if (this.stage?.on) { this.time += this.paused ? dt : 0; this.stage.draw(dt, this.time); this.hum(g); return; } const step = this.paused ? 0 : dt, p = g.pilot; stepAtmosphere(this, dt, step); drawSpectacle(this, step);
    // Tout ce qui roule vit dans carrier : la voie peut tourner, monter ou changer d'étage.
    const c = this.carrier; c.position.set(p.x, p.y, p.z); c.rotation.y = p.yaw; c.updateMatrixWorld(true); this.title = this.mode === 'title' || (this.mode === 'end' && g.phase === 'victory');
    const world = this.shot && this.aimPoint ? this.aimPoint : this.mode === 'fight' && this.ray ? { x: this.ray.o.x + this.ray.d.x * 26, y: this.ray.o.y + this.ray.d.y * 26, z: this.ray.o.z + this.ray.d.z * 26 } : null, aim = world ? c.worldToLocal(new T.Vector3(world.x, world.y, world.z)) : { x: 0, y: 1.2, z: -20 };
    this.turret.update(step, 0, aim, this.firingNow, g.gun.heat / 100, this.shot, g); this.shot = false; const ry = this.turret.gun.rotation.y, r = this.pilot.root;
    this.pilot.update(step, time, { velocity: p.v, aimX: ry, aimY: this.turret.gun.rotation.x, firing: this.firingNow, wind: fx.wind * 0.35, idle: this.title });
    this.key.intensity += ((this.title ? 7 : 0) - this.key.intensity) * Math.min(1, dt * 6); if (this.title) { r.position.set(1.15, 0, 1.95); r.rotation.y = Math.PI - 0.28; } else { r.position.set(Math.sin(ry) * 0.86, 0.725, -0.1 + Math.cos(ry) * 0.86); r.rotation.y = ry; }
    this.gens.update(g.gens, step, time, g.phase !== 'boss'); this.horde.update(step, time); fx.update(step, time, this.air.storm + (this.air.rain > 0.9 ? 0.4 : 0)); this.world.update(time, options.calm, step, g); const shake = this.shake; this.shake *= options.shake / 100; updateCamera(this, dt, step); this.shake = Math.max(0, shake - step * 2.6); this.lens(dt);
    const gr = this.post.grade.uniforms; this.hurt *= Math.exp(-step * 2.4); this.white *= Math.exp(-step * 2.2); gr.uHurt.value = Math.max(this.hurt, this.mode === 'fight' && p.hp < p.max * 0.35 ? 0.35 + 0.1 * Math.sin(time * 5) : 0); gr.uWhite.value = options.calm ? Math.min(0.25, this.white) : this.white; gr.uHeat.value = this.mode === 'fight' && options.blur ? Math.max(0, g.gun.heat / 100 - 0.45) * options.motion : 0; if (!options.blur) gr.uLens.value = 0;
    matterUpdate(time); this.stream?.before?.(step); this.sky.render(); gi.update(this, dt); this.comfort.frame(this); if (this.stream?.mirror?.() ?? true) this.world.reflect(this.camera, fx.hidden); this.post.render(dt, time, G.uSunDir.value, this.rays); this.comfort.draw(this); this.stream?.after?.(dt); if (this.mode === 'fight') this.ui.frame(g, step); this.hum(g);
  }
  // Champ de vision choisi, puis zoom 1,4× du tir précis. S'applique après la caméra de jeu pour rester valable quel que soit son point de vue.
  lens(dt) { const c = this.camera, on = this.mode === 'fight'; this.zoom += ((on && this.precise ? 1.4 : 1) - this.zoom) * (options.motion ? Math.min(1, dt * 12) : 1); const base = on ? c.fov + (this.readsFov ? 0 : options.fov - 55) : c.fov, fov = this.zoom > 1.001 ? 2 * Math.atan(Math.tan(base * Math.PI / 360) / this.zoom) * 180 / Math.PI : base; if (Math.abs(fov - c.fov) > 0.01) { c.fov = fov; c.updateProjectionMatrix(); } }
  hum(g) { const near = g.foes?.length ?? 0; this.sound.update({ rain: this.air.rain * (options.clear ? 0.35 : 1), wind: this.fx.wind, foes: this.paused ? 0 : near, level: this.mode !== 'fight' ? 0 : g.phase === 'boss' ? 3 : near > 14 || g.combo >= 25 ? 3 : near > 5 || g.combo >= 10 ? 2 : 1, playing: !this.paused, mode: this.mode, map: this.mapId, boss: g.boss?.id, heat: g.gun.heat, game: g }); }
}

const app = new App(); if (['manual', 'debug', 'inspect'].some(k => query.has(k))) window.siege = app; // pilotage pas à pas par les tests
app.init().catch(e => app.fail(e));
