// Plusieurs vues d'une même carte en un seul chargement. Usage : node tools/qa/maps.mjs <dossier> <carte> <nom> "<paramètres>" [<nom2> "..."] (paramètres : src/dev/mapshot.js). Plusieurs cartes : M001,M002 ; chaque vue s’appelle alors <carte>-<nom>. W=640 : largeur de l’image, 960 par défaut. SCALE=grand : version Grand Siège.
import { createRequire } from 'node:module';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';
import { slot } from './studio.mjs';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), [out, list, ...jobs] = process.argv.slice(2), ids = list.split(','), map = ids[0]; mkdirSync(out, { recursive: true });
await slot(); const server = await createServer({ server: { port: 5600 + process.pid % 300, hmr: false, watch: null }, cacheDir: join(tmpdir(), 'vite-cartes-' + process.pid), logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage({ viewport: { width: +(process.env.W ?? 960), height: Math.round((process.env.W ?? 960) * 9 / 16) } }), errors = [];
page.on('pageerror', e => errors.push(String(e.stack ?? e))); page.on('console', m => { if (m.type() === 'error' || (/THREE|shader/i.test(m.text()) && !/parallel_shader/.test(m.text()))) errors.push(m.text().slice(0, 1400)); });
const t0 = Date.now(); await page.goto(`${server.resolvedUrls.local[0]}studio.html?kind=map&hold=1&ids=${map}${process.env.BARE ? '&bare=1' : ''}&q=${process.env.Q ?? 0}${process.env.SCALE ? '&scale=' + process.env.SCALE : ''}`); await page.waitForFunction(() => window.done, null, { timeout: 200000 }).catch(e => errors.push(String(e))); console.log(map, 'chargée en', Date.now() - t0, 'ms');
for (const id of ids) { if (id !== map) await page.evaluate(m => window.load(m), id).catch(e => errors.push(String(e)));
for (let i = 0; i < jobs.length; i += 2) {
  const t = Date.now(), info = await page.evaluate(q => window.pose(q), jobs[i + 1]).catch(e => { errors.push(String(e)); return []; }), png = await page.evaluate(() => window.png).catch(() => null); if (png) writeFileSync(`${out}/${ids[1] ? id + '-' : ''}${jobs[i]}.jpg`, Buffer.from(png.split(',')[1], 'base64'));
  console.log(id, jobs[i], Date.now() - t, 'ms', info.join(' · ')); if (errors.length) { console.log([...new Set(errors)].slice(0, 3).join('\n---\n')); errors.length = 0; }
} }
await browser.close(); await server.close(); rmSync(join(tmpdir(), 'vite-cartes-' + process.pid), { recursive: true, force: true }); process.exit(0);
