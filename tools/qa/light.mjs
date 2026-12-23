// Comparaisons de lumière. Usage : node tools/qa/light.mjs <dossier> [scènes] [largeur]   scènes : nuit,jour,pluie,... séparées par des virgules, ou une requête complète « nom=kind=map&... ».
// Chaque scène est rendue par l'atelier avec plusieurs images de suite, pour que les accumulations temporelles se posent.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
import { slot } from './studio.mjs';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), [out = 'lumiere', only, width = '960'] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const M = 'kind=map&ids=M001&t=0.4&frames=24';
export const SCENES = {
  crepuscule: `${M}&day=1&weather=MET01&q=2`, nuit: `${M}&day=6&weather=MET03&q=2`, pluie: `${M}&day=6&weather=MET04&q=2`, brouillard: `${M}&day=5&weather=MET06&q=2`, aube: `${M}&day=10&weather=MET01&q=2`,
  sans: `${M}&day=6&weather=MET03&q=2&off=gi,ssgi,ssr,contact,volumes`, noir: `${M}&day=6&weather=MET03&q=2&dark=1`, basse: `${M}&day=6&weather=MET03&q=0`, moyenne: `${M}&day=6&weather=MET03&q=1`, cinema: `${M}&day=6&weather=MET03&q=3`, titre: `${M}&day=1&weather=MET01&q=2&mode=title`
};
const list = (only ? only.split(/,(?=\w+(?:=kind|,|$))/) : Object.keys(SCENES)).map(s => (s.includes('=') ? [s.slice(0, s.indexOf('=')), s.slice(s.indexOf('=') + 1)] : [s, SCENES[s]]));
await slot(); const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
for (const [name, query] of list) {
  const page = await browser.newPage({ viewport: { width: Number(width), height: Math.round(width * 0.5625) } }), errors = [], t = Date.now(); page.on('pageerror', e => errors.push(String(e.stack ?? e))); page.on('console', m => { if (m.type() === 'error' || /THREE|shader|GL_/i.test(m.text()) && !/parallel_shader|ReadPixels/.test(m.text())) errors.push(m.text().slice(0, 2600)); });
  await page.goto(`${server.resolvedUrls.local[0]}studio.html?${query}`); await page.waitForFunction(() => window.done, null, { timeout: 280000 }).catch(e => errors.push(String(e))); await page.screenshot({ path: `${out}/${name}.png`, timeout: 90000 }).catch(e => errors.push(String(e)));
  console.log(name, Date.now() - t, 'ms', (await page.evaluate(() => window.info).catch(() => null))?.join(' · '), errors.length ? '\n' + [...new Set(errors)].slice(0, 3).join('\n---\n') : 'aucune erreur'); bad += errors.length; await page.close();
}
await browser.close(); await server.close(); process.exit(bad ? 1 : 0);
