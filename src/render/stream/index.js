// Streaming, niveaux de détail, mémoire et qualité adaptative. Tout passe par app.stream (créé par main.js) ; rien n'est obligatoire : une équipe qui n'appelle rien profite déjà du reste.
//
// CE QUI EST AUTOMATIQUE
//   Décors   Les maillages fixes posés à la racine d'une carte sont réunis par matière, coupés en cellules de 12 m et simplifiés au loin. L'original reste là, masqué : cachez-le, déplacez-le, le décor suit.
//            Exceptions prévues : mesh.userData.keep = true (laisse-le tel quel), matières transparentes, ShaderMaterial, objets animés.
//   Horde    Niveaux de détail (mêmes sommets, moins de triangles), imposteurs au loin, poses moins fréquentes pour les petites silhouettes, élagage par le champ, par la taille et par les immeubles.
//   Équipages  Plateforme, armes, générateurs et engins du décor : un appel par matière (rigs.js). mesh.userData.solo = true garde un maillage à part.
//   Reflets  Le miroir ne voit que les grands volumes, les lumières et des doublures d'infectés (layers.js). mesh.userData.mirror = true ou false tranche pour un objet.
//   Ombres   Décor et équipages portent ombre par des doublures sans matière ; au-delà de la première cascade, un infecté est une carte.
//   Mémoire  Au changement de partie, ce que la suivante ne demande pas est rendu.
//   Qualité  Mesure du processeur et de la carte graphique, définition dynamique, paliers par système. Une valeur choisie à la main par le joueur n'est jamais touchée. Rien de brutal pendant un boss.
//
// DÉCORS PAR BLOCS (rail mobile, cartes circulaires, longues avenues)
//   Convention : un groupe de blocs porte userData.chunk = true. ChunkStream le pose, le précharge, le cache et le libère ; voir chunks.js, avec linePlan, gridPlan et ringPlan.
//   Construction étalée : build peut être un générateur (yield entre deux gros morceaux) ; buildKit(kit) étale la fusion d'un Kit. Une carte non découpée marche aussi : elle est réunie comme ci-dessus.
//   Volumes qui cachent : Kit relève seul les boîtes pleines de plus de 4 m ; sinon groupe.userData.occluder = [largeur, hauteur, profondeur].
//
// CACHES       const models = shelf('infectés', { bytes: 96e6 }) : s'utilise comme une Map, bornée en octets. take/give comptent les utilisateurs. Voir cache.js.
// PORTÉES      const s = new Scope() ; s.tree(groupe) ; s.close() : rend tout ce qu'un décor a créé, sauf ce qu'une autre portée tient encore.
// TEXTURES     app.stream.textures.detail('metal') et .progressive((ctx, l, h) => …) : du flou au fin selon la taille à l'écran. Voir textures.js.
// WORKERS      pool.run(nom, données) : tâches de ../workers/jobs.js, avec repli sur le fil principal. work.add(générateur, { key, rank }) : travail étalé, quelques ms par image.
// IMPOSTEURS   mill(app.stream.foes.impostors, emplacements, places, t) : foule de fond faite des vraies espèces. Voir impostor.js.
// NIVEAUX      levelsOf(géométrie) : trois niveaux simplifiés, squelette compris. pickLevel, pickSize, screenSize : choix par taille à l'écran avec hystérésis. Fades : fondu par trame.
//
// POUR main.js  new Stream(app) ; await prepare(game, ids, progression) avant une partie ; enter(world) après createMap ; leave() avant world.dispose() ; adapt(dt, app) ; before(dt) et after() autour du rendu.
import * as T from 'three';
import { Work, budgetFor, until, WAIT } from './schedule.js';
import { pool } from '../workers/pool.js';
import { Scenery } from './batch.js';
import { ChunkStream } from './chunks.js';
import { Occlusion, occludersOf } from './occlusion.js';
import { Foes } from './foes.js';
import { Textures } from './textures.js';
import { Rigs } from './rigs.js';
import { Heroine } from './heroine.js';
import { LENS, sort, unsort } from './layers.js';
import { compile, prime, Uploader } from './warm.js';
import { fadeOf } from './fade.js';
import { forge, forget, trim, deliver, wanted } from './foundry.js';
import { shelves, shareBudget, shelf } from './cache.js';
import { decide, start, guessTier, machine, bench, GpuClock, ORDER, floorOf } from './quality.js';
import { measure } from './geometry.js';
import { percentile } from './limits.js';
import { screenSize, levelsOf } from './lod.js';
import { FLYING } from '../fx/shots.js';
import { shell } from '../fx/shells.js';

export { ChunkStream, linePlan, gridPlan, ringPlan, ringOf, evictable } from './chunks.js';
export { shelf, shelves, Shelf, Scope } from './cache.js';
export { levelsOf, pickLevel, pickSize, screenSize, rateFor } from './lod.js';
export { Fades, fadeOf } from './fade.js';
export { mill, Impostors } from './impostor.js';
export { DETAIL_GLSL, Textures } from './textures.js';
export { Rigs } from './rigs.js';
export { LENS, REFLET, OMBRE, SONDE } from './layers.js';
export { pool, until, WAIT };

// File commune : quelques millisecondes par image pour tout ce qui peut attendre.
export const work = new Work(); ChunkStream.current = work;
// Fusion d'un Kit, une matière par pas : à utiliser dans un build de ChunkStream (return yield* buildKit(kit)).
export function* buildKit(kit, group = new T.Group(), opts) { const all = kit.sets; for (const [m, list] of all) { kit.sets = new Map([[m, list]]); kit.build(group, opts); yield; } kit.sets = all; return group; }

const STORE = 'dead-siege-machine', frustum = new T.Frustum(), clip = new T.Matrix4(), size = new T.Vector2(), P = new T.Vector3();
export class Stream {
  constructor(app) {
    // La chaîne d'image impose ce filtre d'ombre à son premier rendu : le choisir dès maintenant évite de compiler deux fois toutes les matières.
    this.app = app; const { renderer } = app; renderer.shadowMap.type = T.PCFShadowMap; this.work = work; this.pool = pool; this.foes = new Foes(this); this.occlusion = new Occlusion(); this.heroine = new Heroine(); this.textures = new Textures(renderer, work, { atlas: app.quality ? 2048 : 1024 }); this.uploader = new Uploader(renderer); this.gpu = new GpuClock(renderer.getContext()); ChunkStream.upload = g => this.uploader.add(g);
    this.history = []; this.quality = start(app.tier ?? app.quality ?? 1); this.base = null; this.pending = true; this.compiled = 0; this.programs = 0; this.last = null; this.panel = null; this.lodOn = true; this.tick = 0; this.missing = 0; renderer.info.autoReset = false; this.view = { height: 720, occlusion: this.occlusion, frustum };
    this.key = e => { if (e.code === 'F8') { e.preventDefault(); this.togglePanel(); } }; globalThis.addEventListener?.('keydown', this.key);
  }
  // Niveau de départ d'une machine inconnue : petit test au premier lancement, gardé ensuite. L'appel est fait avant la création du reste.
  static firstTier(renderer, touch = false) {
    try { const old = JSON.parse(localStorage.getItem(STORE) ?? 'null'); if (old?.v === 1) return old.tier; } catch { /* stockage indisponible */ } const m = machine(renderer), soft = /swiftshader|llvmpipe|software/i.test(m.renderer), ms = soft ? null : bench(renderer.getContext()); renderer.resetState(); const tier = guessTier({ ...m, touch, bench: ms });
    try { localStorage.setItem(STORE, JSON.stringify({ v: 1, tier, bench: ms, renderer: m.renderer })); } catch { /* idem */ } return tier;
  }

  // --- Cartes -------------------------------------------------------------------------------------------------------------------------
  // Prend en charge un décor qui vient d'être construit. Ne bloque pas : la carte s'affiche telle quelle, puis allégée dès que les Workers ont fini.
  enter(world, report) {
    this.leave(); const root = world?.root ?? world?.group; this.world = world; if (!root) return Promise.resolve(); this.occlusion.set(occludersOf(root)); const s = this.scenery = new Scenery(root, pool, { camera: this.app.camera }); this.props = new Rigs(this.app.scene, this.app.camera, () => [root], { probe: true });
    return this.settled = s.build(report).then(() => { if (!s.gone) { this.props?.scan(); this.arrange(); this.updateLate(); } if (!s.gone) s.refined = s.refine().catch(e => console.warn('niveaux du décor', e)); return s; }, e => console.warn('décor', e));
  }
  // Relit la composition de la scène : pièces nouvelles à réunir, objets à classer entre image, reflet et sonde. Rare : le décor bouge plus souvent qu'il ne change.
  arrange() {
    const { app } = this, { scene } = app; if (!this.gear && app.carrier) this.gear = new Rigs(scene, app.camera, () => [app.carrier, ...[...(app.gens?.items.values() ?? [])].map(i => i.group)]); this.gear?.scan(); if (this.scenery?.state === 'prêt') this.props?.scan();
    const whole = new Set(), skip = new Set([app.pilot?.root, this.gear?.group, this.props?.group]); for (const l of [app.horde?.live?.values() ?? [], app.horde?.corpses ?? []]) for (const e of l) if (e.mesh?.isSkinnedMesh && !e.own?.make) skip.add(e.mesh); else whole.add(e.holder); sort(scene, { skip, whole, world: [this.world?.root ?? this.world?.group, app.sky?.dome] });
  }
  updateLate() { this.pending = true; }
  // À appeler avant world.dispose().
  leave() { this.scenery?.dispose(); this.scenery = null; this.props?.dispose(); this.props = null; unsort(); this.occlusion.set([]); this.world = null; this.uploader.queue = []; this.foes.clear(); }

  // --- Avant une partie ------------------------------------------------------------------------------------------------------------------
  // Fabrique ce que la partie va demander, rend le reste, compile et envoie tout. report(k, texte) reçoit une progression réelle de 0 à 1. ids : espèces et boss déjà connus de l'appelant.
  async prepare(game, ids = null, report = () => {}) {
    const { app } = this, { horde, scene, camera, renderer } = app, list = await wanted(game, ids), keep = new Set(list), t0 = performance.now(); await this.settled; this.dressed(8000).catch(() => {}); // demandé avant les corps : la file est encore vide
    this.foes.plug(horde); this.release(keep); await trim(keep); forget(keep);
    await forge(list, k => report(k * 0.45, 'Les corps prennent forme')); await deliver(); let step = 0; // les variantes en retard arrivent par la file de la horde, sans ses niveaux lointains : les nôtres les remplacent
    // Un exemplaire de chaque : le jeu les garde en réserve, prêts à servir.
    const ghosts = []; for (const id of list) { for (let v = 0; v < 4; v++) { const e = this.sample(id, v, ghosts); if (!e) break; ghosts.push(e); } report(0.45 + 0.15 * ++step / list.length, 'Les corps prennent forme'); await until0(); }
    const extra = ghosts.map(e => e.holder), fades = [], keys = new Set(); for (const e of ghosts) if (e.mesh?.isSkinnedMesh && !e.own?.make && !Array.isArray(e.mesh.material) && !keys.has(e.mesh.material.customProgramCacheKey())) { keys.add(e.mesh.material.customProgramCacheKey()); const m = new T.SkinnedMesh(e.mesh.geometry, fadeOf(e.mesh.material)); m.skeleton = e.mesh.skeleton; m.bindMatrix = e.mesh.bindMatrix; fades.push(m); }
    // Tout ce qu'un premier combat fera surgir : générateurs du jour avec leur barre, projectiles, coques d'énergie, doublures de la foule, et chaque peau d'infecté sur un morceau détaché, sans squelette.
    app.gens?.update(game.gens, 0, app.time ?? 0, true); if (this.imposters && !this.foes.impostors) this.foes.setImpostors(renderer, scene, Math.min(3, this.quality.tier)); this.arrange();
    const first = this.surprises(ghosts); extra.push(...first);
    try { await compile(renderer, scene, camera, [...extra, ...fades], k => report(0.6 + 0.3 * k, 'La lumière se règle')); report(0.92, 'Dernières vérifications'); app.sun?.shadow?.kept?.fill(null); prime(renderer, scene, camera, [...extra, ...this.effects()]); } catch (e) { console.warn('mise en route', e); }
    for (const e of ghosts) horde.release(e); fades.forEach(m => m.material.dispose()); for (const o of first) o.traverse(q => { if (q.userData.brief) q.geometry.dispose(); }); const shots = this.photos(list); for (const e of ghosts) if (e.mesh?.isSkinnedMesh) void import('./lod.js').then(m => m.levelsOf(e.mesh.geometry, { rank: 2 })); 
    // Portraits des lointains, puis une vraie image complète : ciel, reflets et finitions sont compilés ici, pas sous les yeux du joueur.
    // Au-delà de cinq secondes, les portraits finissent en jeu, dans le budget de la file.
    if (shots.length) { let on = true; Promise.allSettled(shots).then(() => { on = false; }); const stop = performance.now() + 5000; while (on && performance.now() < stop) { this.work.run(24); await until0(); } }
    await this.fine(ghosts); report(0.97); try { app.draw?.(1 / 60); } catch (e) { console.warn('première image', e); }
    this.programs = renderer.info.programs.length; this.compiled = 0; this.prepared = Math.round(performance.now() - t0); report(1); return list;
  }
  // Niveaux de l'héroïne et de ce qui l'entoure (plateforme, armes, générateurs, engins) : elle est dessinée cinq fois par image avec ses ombres et son reflet, personne ne pèse autant sans eux.
  // Appelé aussi quand une partie démarre sans chargement : tenue changée, même carte.
  async dressed(most = 3000) {
    const { app, heroine } = this; if (!app.pilot?.body) return; heroine.update(app.pilot, app.camera, this.view.height); this.arrange(); const shapes = new Set([this.gear, this.props].flatMap(r => r?.parts.map(p => p.o.geometry) ?? [])); let late;
    await Promise.race([Promise.allSettled([heroine.L?.ready, ...[...shapes].map(g => levelsOf(g).ready)]), new Promise(r => { late = setTimeout(r, most); })]); clearTimeout(late); heroine.update(app.pilot, app.camera, this.view.height); this.arrange();
  }
  // Avant de lever le rideau : niveaux de détail du décor, des corps et de l'héroïne arrivés, puis posés d'un coup. Sans eux, la première image d’un Grand Siège était plus lourde (D276). Huit secondes au plus ; le reste se pose en jeu, un lot par image.
  async fine(ghosts, most = 8000) {
    const { scenery: s, work } = this, bodies = import('./lod.js').then(m => Promise.all(ghosts.filter(e => e.mesh?.isSkinnedMesh).map(e => m.levelsOf(e.st?.base ?? e.mesh.geometry).ready))); let on = true; Promise.allSettled([s?.refined, bodies, this.dressed(most)]).then(() => { on = false; }); const stop = performance.now() + most; while (on && performance.now() < stop) { work.run(12); await until0(); }
    if (s && !s.gone) for (let i = 0; i < 400 && (s.ready?.length || s.fine); i++) s.sync();
  }
  // Variante v d'une espèce, ou null si elle n'existe pas. Chaque atelier compte ses variantes à sa façon : on s'arrête dès qu'une clé revient.
  sample(id, v, had) { if (v && id[0] === 'B') return null; try { const e = this.app.horde.make(id, v); if (v && (e.own?.make || had.some(q => q.key === e.key))) { this.app.horde.release(e); return null; } return e; } catch { return null; } }
  surprises(ghosts) {
    const out = [], keys = new Set(), brief = o => { o.traverse(q => { if (q.isMesh) q.userData.brief = true; }); out.push(o); }; for (const f of Object.values(FLYING)) { try { brief(f.make()); } catch (e) { console.warn('projectile', e); } } brief(new T.Mesh(new T.SphereGeometry(1, 8, 6), shell('shield')));
    for (const e of ghosts) for (const m of [e.mesh?.material].flat()) if (m && !keys.has(m.customProgramCacheKey())) { keys.add(m.customProgramCacheKey()); const o = new T.Mesh(e.mesh.geometry, m); o.castShadow = o.receiveShadow = true; out.push(o); } return out;
  }
  // Effets cachés jusqu'à leur premier usage : tirs, impacts, onde de choc, rayon.
  effects() { const out = []; for (const o of this.app.scene.children) if (!o.visible && o !== this.world?.root) out.push(o); return out; }
  photos(ids) { const { app, foes } = this, out = []; if (!this.imposters) return out; if (!foes.impostors) foes.setImpostors(app.renderer, app.scene, Math.min(3, this.quality.tier)); for (const id of ids) for (let v = 0; v < 4; v++) { try { const known = app.horde.pool[Object.keys(app.horde.pool).find(k => k.startsWith(id) && k.replace(id, '').replace('.', '') === String(v))]; if (!known) break; const p = foes.photograph(id, v); if (p) out.push(p); } catch (e) { console.warn('imposteur', id, e); break; } } return out; }
  imposters = true;
  // Rend les corps que la partie suivante n'utilise pas : exemplaires en réserve, tampons graphiques, étagères.
  release(keep) {
    const { horde } = this.app; let n = 0; for (const [key, list] of Object.entries(horde?.pool ?? {})) { if (keep.has(key.split('.')[0].slice(0, 4)) || !list.length || list[0].own?.make) continue; for (const e of list) { e.mesh?.skeleton?.dispose(); for (const m of [e.mesh?.material].flat()) m?.dispose(); if (e.mesh) { (e.st?.base ?? e.mesh.geometry).dispose(); } n++; } delete horde.pool[key]; }
    for (const s of ['infectés', 'boss', 'armes', 'tenues']) { const x = shelf(s); x.keepOnly([...x.keys()].filter(k => s === 'armes' || s === 'tenues' || keep.has(String(k).slice(0, 4)))); } if (horde?.queue) { horde.queue = horde.queue.filter(q => keep.has(q[0])); horde.job = null; } return n;
  }

  // --- Chaque image ------------------------------------------------------------------------------------------------------------------------
  frameStart() { this.t0 = performance.now(); }
  before(dt) {
    const { app, view } = this, { camera, renderer } = app; this.tick++; renderer.info.reset(); renderer.getDrawingBufferSize(size); view.height = size.y; camera.updateMatrixWorld(); clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(clip); this.occlusion.draw(camera);
    if (this.pending) this.push(); if (app.horde) { this.foes.plug(app.horde); this.foes.high = app.game?.grand && app.world?.crowd?.join ? app.world.crowd : null; this.foes.update(camera, dt, view); } const o = this.occlusion; if (this.scenery) { this.scenery.sync(); for (const b of this.scenery.batches) b.height = size.y; this.scenery.each(p => { p.hidden = o.on && !p.off && p.r < 14 && o.hides(p.x, p.y, p.z, p.r); }); }
    LENS.tick = this.tick; if (this.tick % 24 === 1) this.arrange(); this.gear?.sync(); this.props?.sync(); this.heroine.limit = this.quality.tier > 1 ? 0.3 : 0.45; this.heroine.update(app.pilot, camera, size.y); const sh = app.sun?.shadow; if (sh && 'onTile' in sh === false) sh.onTile = (i, sun) => this.foes.tile(i, sun); this.foes.impostors?.light(app.sun, app.ambient, app.scene.environmentIntensity); for (const p of this.textures.list) if (p.host) { const q = p.host; q.getWorldPosition(P); p.t.userData.want(screenSize(camera, size.y, p.reach, P.distanceTo(camera.position)), true); } this.textures.step(dt);
    this.missing = ChunkStream.missing; this.gpu.begin();
  }
  after(dt = 1 / 60) {
    this.gpu.end(); const { app } = this, { info } = app.renderer, now = performance.now(), cpu = now - (this.t0 ?? now); this.last = { calls: info.render.calls, triangles: info.render.triangles, cpu, gpu: this.gpu.ms, frame: dt * 1000 }; this.history.push(this.last); if (this.history.length > 600) this.history.shift();
    const n = info.programs?.length ?? 0; if (n > this.programs && app.mode === 'fight') this.compiled += n - this.programs; this.programs = n; this.uploader.step(app.mode === 'fight' ? 1.5e6 : 6e6); this.work.run(budgetFor(cpu, app.graphics?.fps ?? 60, app.mode !== 'fight' || app.paused)); this.panel?.update(dt);
  }
  // Qualité : appelé une fois par image par main.js. Change app.ratio et les paliers ; rien d'autre.
  adapt(dt, app = this.app) {
    if (document.hidden || !this.last) return; const opts = app.options ?? {}, g = opts.graphics ?? {}, auto = opts.quality === 'auto' || opts.quality === undefined; if (!auto) return; const boss = app.game?.phase === 'boss', fixed = {}; for (const k of ORDER) if (g[k] !== undefined && g[k] !== 'auto') fixed[k] = true;
    const free = (g.scale ?? 'auto') === 'auto' && !this.lockScale, r = decide(this.quality, { cpu: this.last.cpu, gpu: this.last.gpu, frame: dt * 1000 }, dt, { goal: app.graphics?.fps ?? 60, boss, fixed, canScale: free, min: this.inner ? floorOf(this.inner) : undefined });
    if (r?.scale) this.rescale(); if (r?.system) this.pending = true;
  }
  // Définition interne du palier quand la chaîne d'image sait l'agrandir proprement (anticrénelage temporel), sinon 0.
  get inner() { const c = this.app.post?.cfg; return c?.taa && this.app.post.setScale ? c.scale : 0; }
  // Une seule des deux réductions agit : celle de la chaîne d'image, relative à son palier, ou à défaut celle de l'affichage. Appelé aussi après chaque changement de réglage, qui les remet à neuf.
  rescale() {
    const { app, inner } = this, k = this.quality.scale; if (this.quality.scale === 1 && this.scaled === undefined) return; this.scaled = k; const ratio = inner ? this.top : this.top * k; if (inner) app.post.setScale(inner * k);
    if (Math.abs(app.ratio - ratio) > 1e-3) { app.ratio = ratio; app.resize?.(); }
  }
  get top() { return this.app.top ?? Math.min(devicePixelRatio, [1, 1.25, 1.75][this.app.quality] ?? 1.5); }
  // L'interface a changé un réglage : on repart de sa demande, nos réductions s'appliquent par-dessus à l'image suivante.
  setGraphics(g) {
    this.base = g; const o = this.app.options ?? {}, manual = o.quality !== undefined && o.quality !== 'auto'; if (manual || (g?.tier !== undefined && g.tier !== this.quality.tier)) this.quality = start(g?.tier ?? this.quality.tier); if ((o.graphics?.scale ?? 'auto') !== 'auto') this.quality.scale = 1; this.pending = true;
  }
  // Pousse les paliers réels vers chaque module. Ceux qui n'offrent pas encore setGraphics gardent des réglages simples faits ici.
  push() {
    this.pending = false; const { app, quality: q } = this, asked = app.options?.graphics ?? {}, base = this.base ?? { tier: q.tier }, g = { ...base }; for (const k of ORDER) { const own = base[k] ?? base.tier ?? q.tier; g[k] = asked[k] !== undefined && asked[k] !== 'auto' ? own : Math.max(0, own - q.cut[k]); } this.graphics = app.graphics = g; const n = (k, l) => l[Math.min(l.length - 1, g[k])];
    for (const m of [app.sky, app.post, app.world, app.fx, app.horde]) { try { m?.setGraphics?.(g); } catch (e) { console.warn('réglages', e); } }
    this.rescale();
    this.foes.tier = Math.min(3, g.crowd); this.foes.sharp = n('crowd', [1.3, 1.05, 0.9, 0.7]); this.foes.bias = n('crowd', [1.5, 1.2, 1, 0.7]); if (app.horde) { app.horde.fullCorpses ??= app.horde.maxCorpses; app.horde.maxCorpses = Math.round(app.horde.fullCorpses * less(q.cut.effects)); }
    if (app.fx && !app.fx.setGraphics) { app.fx.fullScale ??= app.fx.scale; app.fx.scale = app.fx.fullScale * less(q.cut.effects); } if (app.sky && !app.sky.setGraphics) { app.sky.fullEvery ??= app.sky.every; app.sky.every = app.sky.fullEvery * (1 + q.cut.clouds); } this.mirrorEvery = 1 + Math.min(2, q.cut.reflections);
    const sun = app.sun?.shadow, want = n('shadows', [1024, 2048, 4096, 4096]); if (sun && !app.post?.setGraphics && q.cut.shadows + (this.shadowCut ?? 0) && sun.mapSize.x !== want) { sun.mapSize.setScalar(want); sun.map?.dispose(); sun.map = null; } this.shadowCut = q.cut.shadows; for (const b of this.scenery?.batches ?? []) b.bias = n('crowd', [1.7, 1.3, 1, 0.75]);
  }
  // Reflet du sol : redessiné moins souvent quand le palier baisse. main.js : if (stream.mirror()) world.reflect(...).
  mirror() { return this.tick % (this.mirrorEvery ?? 1) === 0; }

  // --- Mesures ----------------------------------------------------------------------------------------------------------------------------
  targets() { const { app } = this, out = [], add = o => { if (o?.isRenderTarget) out.push(o); }, dig = (o, d = 0) => { if (!o || d > 2 || typeof o !== 'object') return; for (const k of Object.keys(o)) { const v = o[k]; if (v?.isRenderTarget) add(v); else if (Array.isArray(v)) v.forEach(x => (x?.isRenderTarget ? add(x) : x?.fullscreen || x?.isPass || x?.fsQuad ? dig(x, d + 1) : 0)); else if (k === 'composer' || v?.fsQuad || v?.isPass) dig(v, d + 1); } }; dig(app.post); dig(app.sky); dig(app.world?.ground); if (app.sun?.shadow.map) add(app.sun.shadow.map); const i = this.foes.impostors; if (i) out.push(i.color, i.relief); return [...new Set(out)]; }
  report() {
    const { app, history: h } = this, { info } = app.renderer, last = this.last ?? {}, frames = h.slice(-120); if (!this.memory || this.tick - this.weighed > 60) { this.memory = measure(app.scene, this.targets()); this.weighed = this.tick; } let drawn = 0, all = 0; for (const b of this.scenery?.batches ?? []) { all += b.parts.length; drawn += b._multiDrawCount; }
    return { calls: last.calls ?? 0, triangles: last.triangles ?? 0, cpu: percentile(frames.map(f => f.cpu), 0.5), cpuHigh: percentile(frames.map(f => f.cpu), 0.95), gpu: last.gpu ?? null, frame: percentile(frames.map(f => f.frame), 0.5), hitches: frames.filter(f => f.frame > 33).length, geometries: info.memory.geometries, textures: info.memory.textures, programs: info.programs?.length ?? 0, compiled: this.compiled,
      memory: this.memory, bytes: this.memory.total, batches: this.scenery?.batches.length ?? 0, parts: [drawn, all], scenery: this.scenery?.state ?? 'aucun', shelves: shelves(), missing: this.missing };
  }
  async togglePanel() { if (this.panel) { this.panel.remove(); this.panel = null; return; } const { Panel } = await import('./panel.js'); this.panel ??= new Panel(this); }
  dispose() { this.leave(); this.gear?.dispose(); this.heroine.free(); globalThis.removeEventListener?.('keydown', this.key); this.panel?.remove(); this.foes.setImpostors(null); this.textures.dispose(); this.uploader.dispose(); this.work.clear(); pool.close(); }
}
const less = cut => 0.7 ** cut, until0 = () => new Promise(r => setTimeout(r, 0));
export { shareBudget };
