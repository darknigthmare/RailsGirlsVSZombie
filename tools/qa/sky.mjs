// Planches du ciel. Usage : node tools/qa/sky.mjs <dossier> [nom "paramètres" ...]   (paramètres : src/dev/skylab.js, ou src/dev/mapshot.js si kind=map)
// Sans liste : la grille heures × météo, une série dans le temps, l'annonce d'un front, le niveau le plus léger et le repli sans cible flottante.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { slot } from './studio.mjs';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), [out, ...list] = process.argv.slice(2), jobs = []; mkdirSync(out, { recursive: true });
const HOURS = 'hours=5.6,8,13,18.4,20,23.5';
const ALL = { grille1: `${HOURS}&weather=MET01,MET02,MET03,MET04,MET05`, grille2: `${HOURS}&weather=MET06,MET07,MET08,MET09,MET10`, temps: 'bare=1&pitch=11&hours=17.5&film=4&cw=640&dt=0.4&sub=6&weather=MET03', front: 'hours=15&from=MET01&weather=MET05&film=4&dt=6&sub=12&cw=480', leger: 'q=0&hours=12,18.4,23&weather=MET01,MET05', repli: 'ldr=1&hours=12,18.4,23&weather=MET01,MET05' };
for (let i = 0; i < list.length; i += 2) jobs.push([list[i], list[i + 1]]); if (!jobs.length) jobs.push(...Object.entries(ALL));
await slot(); const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
for (const [name, params] of jobs) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = [], t = Date.now(); page.setDefaultTimeout(600000); page.on('pageerror', e => errors.push(String(e.stack ?? e))); page.on('console', m => { if (m.type() === 'error' || (/THREE|shader|WebGL/i.test(m.text()) && !/parallel_shader|ReadPixels|software/.test(m.text()))) errors.push(m.text().slice(0, 1400)); });
  await page.goto(`${server.resolvedUrls.local[0]}studio.html?${/kind=/.test(params) ? '' : 'kind=sky&'}${params}`).catch(e => errors.push(String(e))); await page.waitForFunction(() => window.done, null, { timeout: 600000 }).catch(e => errors.push(String(e)));
  const png = await page.evaluate(() => window.png).catch(() => null), info = await page.evaluate(() => window.info).catch(() => null); if (png) writeFileSync(`${out}/${name}.jpg`, Buffer.from(png.split(',')[1], 'base64'));
  console.log(name, Date.now() - t, 'ms', info?.join(' · ') ?? '', errors.length ? '\n' + [...new Set(errors)].slice(0, 4).join('\n---\n') : 'aucune erreur'); if (errors.length || !png) bad++; await page.close();
}
await browser.close(); await server.close(); process.exit(bad ? 1 : 0);
