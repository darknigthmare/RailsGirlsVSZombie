// Mesure de performance. Usage : node tools/qa/perf.mjs [--q 2] [--map M001] [--maps M001,M007] [--foes 60] [--frames 60] [--changes 10] [--out rapport.json] [--shots dossier] [--strict] [--off]
// Rejoue une scène chargée (60 infectés, un boss, forte pluie), puis change dix fois de carte. Sort 1 si un seuil de src/render/stream/limits.js est dépassé.
// --strict : les temps comptent aussi. --off : sans streaming ni niveaux de détail, pour comparer.
// Les dessins sont comptés mais pas exécutés (dry.mjs), sauf avec --shots ou --draw. Sans vraie carte graphique (SwiftShader), les temps ne disent rien d'un ordinateur de joueur : seuls les comptes (appels, triangles, mémoire, programmes, fuites) sont fiables.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { slot } from './studio.mjs';
import { dry } from './dry.mjs';
import { judge, LIMITS, TIMES, percentile } from '../../src/render/stream/limits.js';

const require = createRequire(import.meta.url), { chromium } = require('playwright'), args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; }, has = k => args.includes('--' + k);
const q = opt('q', '2'), map = opt('map', 'M001'), foes = +opt('foes', 60), count = +opt('frames', 60), changes = +opt('changes', 10), maps = opt('maps', 'M002,M001').split(','), shots = opt('shots', null);
await slot(); const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc', '--enable-precise-memory-info'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = []; page.setDefaultTimeout(400000); if (!shots && !has('draw')) await page.addInitScript(dry);
page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 900))); page.on('console', m => { if (m.type() === 'error' || (/THREE|shader/i.test(m.text()) && !/parallel_shader|deprecated/i.test(m.text()))) errors.push(m.text().slice(0, 900)); });
const say = (n, v) => console.log(n.padEnd(46), v), t0 = Date.now(); let code = 1;
try {
  await page.goto(`${server.resolvedUrls.local[0]}?manual&q=${q}&seed=11&ratio=${opt('ratio', '0.5')}&map=${map}`); await page.waitForFunction(() => window.siege?.mode === 'title'); say('chargement (s)', ((Date.now() - t0) / 1000).toFixed(1));
  const shot = async n => { if (shots) { mkdirSync(shots, { recursive: true }); await page.screenshot({ path: `${shots}/${n}.png`, timeout: 90000 }); } };
  // --- Scène chargée ------------------------------------------------------------------------------------------------
  const prep = await page.evaluate(async ([n, off, map]) => {
    const a = window.siege, S = a.stream; await a.start({ map, seed: 11 }); if (!S.prepared) await a.warm(a.config, a.game); const prepared = S.prepared; if (off) { S.foes.levels = false; S.foes.tier = 0; S.leave(); }
    const g = a.game; g.phase = 'shop'; g.day = 6; g.nextWeather = 'MET04'; a.next(); a.setSky(7, 'MET04', true); g.queue = []; for (const x of g.gens) x.hp = x.max = 1e9; g.pilot.hp = g.pilot.max = 1e9; const ids = ['Z001', 'Z002', 'Z021', 'Z022', 'Z001', 'Z001'];
    g.startBoss(); for (let i = 0; i < n; i++) { const f = g.spawn(ids[i % 6], (i % 10 - 4.5) * 2.2, -8 - Math.floor(i / 10) * 7 - (i % 3)); f.hp = f.max = 1e9; } a.consume?.(); a.setMode('fight'); a.ui.hide(); await S.settled; return { prepared, state: S.scenery?.state };
  }, [foes, has('off'), map]);
  // Une image à la fois : la page respire entre deux, comme en jeu, et les Workers rendent leur travail.
  const play = (n, warm) => page.evaluate(async ([n, warm]) => { const a = window.siege, S = a.stream, out = [], wait = () => new Promise(r => setTimeout(r, 0)); if (warm) S.compiled = 0; for (let i = 0; i < n; i++) { S.frameStart(); const t = performance.now(); a.advance(1 / 60); a.draw(1 / 60); a.renderer.getContext().finish(); S.last.wall = performance.now() - t; out.push({ cpu: S.last.cpu, wall: S.last.wall, calls: S.last.calls, triangles: S.last.triangles }); await wait(); } return { frames: out, report: S.report(), foes: { ...S.foes.stats }, live: a.horde.live.size, levels: S.scenery?.ready?.length, work: S.work.size, busy: S.pool.busy, local: S.pool.local, done: S.pool.done }; }, [n, warm]);
  say('préparation (s)', (prep.prepared / 1000).toFixed(1)); await play(+opt('warm', 12), true); say('mise en train (s)', ((Date.now() - t0) / 1000).toFixed(1)); if (!has('off')) await page.waitForFunction(() => window.siege.stream.pool.busy === 0); const cold = await play(+opt('warm', 12), false), run = await play(count, false); say('mesuré (s)', ((Date.now() - t0) / 1000).toFixed(1)); await shot('charge');
  const F = run.frames, R = run.report, report = { q: +q, map, foes: run.live, prepareMs: prep.prepared, calls: Math.max(...F.map(f => f.calls)), triangles: Math.max(...F.map(f => f.triangles)), textures: R.textures, geometries: R.geometries, programs: R.programs, compiled: R.compiled, bytes: R.bytes, memory: R.memory, missing: R.missing, cpu: percentile(F.map(f => f.cpu), 0.5), cpuHigh: percentile(F.map(f => f.cpu), 0.95), wall: percentile(F.map(f => f.wall), 0.5), hitches: F.filter(f => f.cpu > 33).length, gpu: R.gpu, horde: run.foes, scenery: { state: R.scenery, batches: R.batches, parts: R.parts }, workers: { done: run.done, local: run.local }, warmCalls: Math.max(...cold.frames.map(f => f.calls)) };
  // --- Fuites -------------------------------------------------------------------------------------------------------
  const weigh = () => page.evaluate(async () => { const a = window.siege, i = a.renderer.info; await a.stream.settled; a.draw(1 / 60); for (let k = 0; k < 3; k++) { globalThis.gc?.(); await new Promise(r => setTimeout(r, 30)); } return { geometries: i.memory.geometries, textures: i.memory.textures, heap: performance.memory?.usedJSHeapSize ?? 0 }; });
  const change = id => page.evaluate(async id => { const a = window.siege; a.home(); await a.start({ map: id, seed: 11 }); await a.warm(a.config, a.game); await a.stream.settled; a.draw(1 / 60); while (a.stream.pool.busy) await new Promise(r => setTimeout(r, 20)); for (let i = 0; i < 3; i++) { a.draw(1 / 60); await new Promise(r => setTimeout(r, 0)); } }, id);
  if (changes) {
    const round = [...maps]; if (round.at(-1) !== map) round.push(map); for (const m of round) await change(m); // un premier tour remplit les caches, ce n'est pas une fuite
    const a = await weigh(); for (let i = 0; i < changes; i++) await change(round[i % round.length]); if (changes % round.length) await change(map); const b = await weigh(); Object.assign(report, { leakGeometries: b.geometries - a.geometries, leakTextures: b.textures - a.textures, leakHeap: b.heap - a.heap, changes });
  }
  for (const [k, [max, label]] of Object.entries({ ...LIMITS, ...TIMES })) if (report[k] !== undefined) say(label, `${k === 'bytes' || k === 'leakHeap' ? (report[k] / 1e6).toFixed(1) + ' Mo' : Math.round(report[k] * 100) / 100}  (seuil ${k === 'bytes' || k === 'leakHeap' ? max / 1e6 + ' Mo' : max}${TIMES[k] ? ', indicatif' : ''})`);
  say('infectés complets / simplifiés / imposteurs / cachés', `${run.foes.full} / ${run.foes.simple} / ${run.foes.far} / ${run.foes.hidden}`); say('décor : lots, morceaux dessinés / total', `${R.batches}, ${R.parts.join(' / ')}`); say('carte graphique', R.gpu === null ? 'non mesurée (pas de chronomètre)' : R.gpu.toFixed(1) + ' ms, rendu logiciel');
  const bad = judge(report, has('strict')); report.bad = bad; report.errors = [...new Set(errors)]; if (opt('out', null)) writeFileSync(opt('out'), JSON.stringify(report, null, 1)); for (const x of bad) console.log(`DÉPASSÉ ${x.label} : ${x.value} > ${x.max}`);
  if (report.errors.length) console.log(report.errors.slice(0, 6).join('\n---\n')); code = bad.length || errors.length ? 1 : 0;
} catch (e) { console.error(String(e.stack ?? e).slice(0, 1500)); console.log([...new Set(errors)].slice(0, 6).join('\n---\n')); }
console.log(code ? 'ÉCHEC' : 'dans les seuils'); await browser.close(); await server.close(); process.exit(code);
