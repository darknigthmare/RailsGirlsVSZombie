// Fuites de mémoire, mesurées dans le vrai jeu. Usage : JEU=<dossier compilé> node tools/qa/memoire.mjs [tours=2] [passages séparés par des virgules] [qualité=1]
// Chaque tour enchaîne tous les passages ; à chaque retour à l'accueil on relève ce qui reste. Une ressource gardée d'un tour à l'autre, au même passage, est une fuite : elle est nommée à la fin.
// Compiler avec « npx vite build --minify false --outDir <dossier> » garde des noms lisibles.
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
import { slot } from './studio.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [tours = '2', only = '', q = '1'] = process.argv.slice(2);
const play = (config, seconds = 6) => `await a.start(${JSON.stringify(config)});await rest(50);a.next();for(let i=0;i<60*${seconds};i++){a.game.step(1/60,{fire:i%90<50,move:0,aim:{o:{x:0,y:a.game.grand?14:3,z:8},d:{x:Math.sin(i/60)*.3,y:-.1,z:-1}}});if(i%20===0){a.consume();a.advance(1/60);a.draw(1/60)}}a.consume();a.pause(true);look(1);a.pause(false)`;
const screen = (...list) => list.map(([id, p = {}]) => `a.ui.go('menu',{},{reset:true});a.ui.go('${id}',${JSON.stringify(p)});await settle()`).join(';');
const STEPS = {
  M001: play({ map: 'M001', seed: 7 }), M005: play({ map: 'M005', seed: 7 }), M018: play({ map: 'M018', seed: 7 }), rush: play({ mode: 'MODE005', seed: 7 }, 3), 'grand-siege': play({ map: 'M001', scale: 'grand', seed: 7 }),
  elysium: "const h=await a.elysium();for(let i=0;i<400&&Object.values(h.depot.rooms).some(v=>v.isOpen&&!v.ready);i++){a.draw(.03);await rest(100)}look(3);h.show('room','Q15');look(4);h.show('wardrobe');look(4);await rest(500);look(2);h.close()",
  dressing: screen(['wardrobe', { hero: 'Raven' }], ['wardrobe', { hero: 'Mei' }], ['wardrobe', { hero: 'Raven', tab: 'atelier' }], ['creator', { hero: 'Aurora', tab: 'face' }]),
  vitrine: screen(['showcase', { tab: 'weapons', id: { weapons: 'W108' } }], ['showcase', { tab: 'skins', id: { skins: 'SK05' } }], ['showcase', { tab: 'legends', id: { legends: 'C304' } }], ['garage', { tab: 'platform' }], ['codex', { tab: 'infected' }], ['photo', { hero: 'Raven' }])
};
const list = only ? only.split(',') : ['M001', 'M005', 'M018', 'grand-siege', 'elysium', 'dressing', 'vitrine', 'rush'];
await slot(); const server = await serve(), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--js-flags=--expose-gc'] });
const page = await browser.newPage({ viewport: { width: 640, height: 360 } }), errors = [], cdp = await page.context().newCDPSession(page); page.setDefaultTimeout(1800000); await cdp.send('Performance.enable');
page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 500))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 500)); });
// Compte les vrais objets WebGL, y compris ceux que three.js ne compte pas (tampons d'instances, cibles de rendu).
await page.addInitScript(() => {
  const P = WebGL2RenderingContext.prototype, live = window.glLive = {}; for (const k of ['Buffer', 'Texture', 'Framebuffer', 'Renderbuffer', 'VertexArray', 'Program']) { live[k] = 0; const make = P['create' + k], drop = P['delete' + k]; P['create' + k] = function (...x) { live[k]++; return make.apply(this, x); }; P['delete' + k] = function (o) { if (o) live[k]--; return drop.call(this, o); }; }
});
await page.goto(`${server.url}?manual&q=${q}&ratio=0.4`); await page.waitForFunction(() => { if (window.siege?.failed) throw new Error('échec'); return window.siege?.mode === 'title'; }, null, { timeout: 1500000 });
// three.js s'abonne à « dispose » sur tout ce qu'il envoie à la carte graphique : la liste des abonnés est celle des ressources gardées, par nom.
await page.evaluate(() => {
  const a = window.siege; let proto = Object.getPrototypeOf(a.scene); while (!Object.hasOwn(proto, 'addEventListener')) proto = Object.getPrototypeOf(proto);
  const ids = new WeakMap(), held = window.held = new Map(), add = proto.addEventListener, cut = proto.removeEventListener; let n = 0;
  const name = o => { const u = o.uniforms ? Object.keys(o.uniforms).filter(k => !/^(uFog|uTime|uSun|uNight|uWet)/.test(k)).slice(0, 5).join(' ') : ''; return [o.constructor.name, o.type !== o.constructor.name && typeof o.type === 'string' ? o.type : '', o.name, o.isBufferGeometry ? `${o.attributes.position?.count ?? 0} sommets ${Object.keys(o.attributes).join(' ')}` : '', o.isTexture ? `${o.image?.width ?? '?'}x${o.image?.height ?? '?'}` : '', o.isRenderTarget ? `${o.width}x${o.height}` : '', o.isInstancedMesh ? `${o.count} copies` : '', o.customProgramCacheKey && o.type !== 'ShaderMaterial' ? String(o.customProgramCacheKey()).slice(0, 140).replace(/\s+/g, ' ') : '', u].filter(Boolean).join(' · '); };
  proto.addEventListener = function (type, f) { if (type === 'dispose') { let i = ids.get(this); if (!i) ids.set(this, i = ++n); if (!held.has(i)) held.set(i, { name: name(this), at: window.passage ?? 'départ', ref: new WeakRef(this) }); } return add.call(this, type, f); };
  proto.removeEventListener = function (type, f) { const r = cut.call(this, type, f); if (type === 'dispose' && !this._listeners?.dispose?.length) held.delete(ids.get(this)); return r; };
  // Les jumeaux et les niveaux de détail gardent leur propre abonné sur une ressource déjà rendue : c'est l'événement qui fait foi.
  const send = proto.dispatchEvent; proto.dispatchEvent = function (e) { const r = send.call(this, e); if (e.type === 'dispose') held.delete(ids.get(this)); return r; };
  const d = a.profile.data; for (const k of Object.keys(d.resources)) d.resources[k] = 48250; for (const k in d.heroes) d.heroes[k].unlocked = true; for (let i = 1; i <= 12; i++) d.campaign.done[i] = { score: 80, rank: 'A', crisis: 'I', times: 1 }; d.campaign.chapter = 13; a.profile.unlock('skins', 'SK05'); a.sound.start?.({ quality: a.quality });
});
const run = code => page.evaluate(async code => {
  const a = window.siege, rest = ms => new Promise(r => setTimeout(r, ms)), look = n => { for (let i = 0; i < n; i++) { a.advance(1 / 30); a.draw(1 / 30); } }, settle = async () => { for (let i = 0; i < 300 && (i < 3 || a.stage.waiting || a.ui.now.busy); i++) { look(1); await rest(60); } look(2); }; a.paused = false;
  await new Function('a', 'rest', 'look', 'settle', `return (async()=>{${code}})()`)(a, rest, look, settle);
}, code);
const measure = async () => {
  await run("a.home();look(3);await rest(2500);look(3)"); for (let i = 0; i < 3; i++) { await cdp.send('HeapProfiler.collectGarbage'); await page.waitForTimeout(250); }
  const { metrics } = await cdp.send('Performance.getMetrics'), m = Object.fromEntries(metrics.map(o => [o.name, o.value])), r = await page.evaluate(() => { const { renderer: r } = window.siege; return { géométries: r.info.memory.geometries, textures: r.info.memory.textures, programmes: r.info.programs.length, tampons: window.glLive.Buffer, 'cibles GL': window.glLive.Framebuffer, 'textures GL': window.glLive.Texture, abonnés: window.held.size, orphelins: [...window.held.values()].filter(o => !o.ref.deref()).length }; });
  return { ...r, 'nœuds audio': m.AudioHandlers, écouteurs: m.JSEventListeners, 'nœuds page': m.Nodes, 'mémoire Mo': +(m.JSHeapUsedSize / 1048576).toFixed(1) };
};
const tally = l => { const m = new Map(); for (const o of l) m.set(o.name, [...(m.get(o.name) ?? []), o.at]); return m; }, top = l => [...l].sort((x, y) => y[1] - x[1]).slice(0, 25).map(([n, k, at]) => `    +${k}  ${n}${at ? '  ← ' + at : ''}`).join('\n');
const log = new Map(); let row = await measure(), dead = new Set(); console.log('accueil', JSON.stringify(row));
for (let t = 0; t < +tours; t++) for (const id of list) {
  const at = Date.now(); await page.evaluate(v => { window.passage = v; }, `${id}#${t + 1}`); let bad = ''; await run(STEPS[id]).catch(e => { bad = String(e).slice(0, 400); errors.push(bad); }); row = await measure();
  const held = await page.evaluate(() => [...window.held].map(([i, o]) => ({ i, name: o.name, at: o.at, lost: !o.ref.deref() }))), was = log.get(id); log.set(id, { row, held });
  console.log(`tour ${t + 1} ${id} ${Math.round((Date.now() - at) / 1000)} s`, Object.entries(row).map(([k, v]) => `${k} ${v}${was && v !== was.row[k] ? ` (${v > was.row[k] ? '+' : ''}${+(v - was.row[k]).toFixed(1)})` : ''}`).join(', '), bad);
  // Perdues : ramassées par le navigateur sans avoir été libérées sur la carte graphique. Une fuite sûre dès le premier tour.
  const lost = held.filter(o => o.lost && !dead.has(o.i)); if (lost.length) console.log('  perdues sans libération :\n' + top([...tally(lost)].map(([n, l]) => [n, l.length, [...new Set(l)].join(', ')]))); dead = new Set([...dead, ...lost.map(o => o.i)]);
  if (was) { const a = tally(was.held), up = [...tally(held)].map(([n, l]) => [n, l.length - (a.get(n)?.length ?? 0), [...new Set(l)].slice(-3).join(', ')]).filter(o => o[1] > 0); if (up.length) console.log(`  en hausse depuis le tour d'avant : ${up.reduce((s, o) => s + o[1], 0)}\n` + top(up)); }
}
console.log(errors.length ? '\nErreurs :\n' + [...new Set(errors)].slice(0, 6).join('\n---\n') : '\nAucune erreur'); await browser.close(); await server.close(); process.exit(errors.length ? 1 : 0);
