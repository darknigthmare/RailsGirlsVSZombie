// Planches de pilotes en une seule page. Usage : node tools/qa/pilots.mjs <dossier> vues.json   (vues : [{ "name": "face1", "ids": "Ashley,Raven", "part": "face", … }])
// Une vue { "change": 1, "hero": …, "list": ["C001", …] } chronomètre le changement de tenue. Les options d'une vue sont décrites dans src/dev/pilotshot.js.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { slot } from './studio.mjs';
const size = (([width, height]) => ({ width, height }))((process.env.TAILLE ?? '1280x720').split('x').map(Number)); // TAILLE=2400x760 : planches larges
const { chromium } = createRequire(import.meta.url)('playwright'), [dir, list] = process.argv.slice(2), views = JSON.parse(list.trim()[0] === '[' ? list : readFileSync(list, 'utf8')); mkdirSync(dir, { recursive: true });
await slot(); const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage({ viewport: size }), errors = new Set(); page.setDefaultTimeout(240000);
page.on('pageerror', e => errors.add(String(e))); page.on('console', m => { if (m.type() === 'error' || (/THREE|shader/i.test(m.text()) && !/parallel_shader/.test(m.text()))) errors.add(m.text().slice(0, 1500)); });
await page.goto(`${server.resolvedUrls.local[0]}studio.html?kind=pilots`); await page.waitForFunction(() => window.done);
for (const v of views) { if (v.change) { console.table(await page.evaluate(v => window.change(v), v)); continue; } const t = Date.now(), r = await page.evaluate(v => window.view(v), v).catch(e => { errors.add(String(e)); return null; }); if (r) writeFileSync(`${dir}/${v.name}.png`, Buffer.from(r.png.split(',')[1], 'base64')); console.log(v.name, r?.built, 'ms de construction,', Date.now() - t, 'ms'); }
console.log(errors.size ? [...errors].slice(0, 5).join('\n---\n') : 'aucune erreur'); await browser.close(); await server.close(); process.exit(errors.size ? 1 : 0);
