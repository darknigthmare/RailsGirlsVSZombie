// Elysium dans le jeu complet : on entre depuis le menu, on sort, on revient, on part en mission. Usage : node tools/qa/elysium-jeu.mjs <dossier>
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';
import { slot } from './studio.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [out = 'shots'] = process.argv.slice(2), errors = []; mkdirSync(out, { recursive: true });
await slot(); const server = await createServer({ cacheDir: join(tmpdir(), 'elysium-vite-jeu'), server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); page.setDefaultTimeout(400000); page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 600))); page.on('console', m => { if (m.type() === 'error' || /THREE|shader/i.test(m.text())) errors.push(m.text().slice(0, 700)); });
await page.goto(`${server.resolvedUrls.local[0]}?manual&q=${process.argv[3] ?? 0}&ratio=0.6`); await page.waitForFunction(() => window.siege?.mode === 'title', null, { timeout: 560000 }); const say = (n, v) => { console.log(v ? 'oui' : 'NON', n); if (!v) errors.push(n); }, draw = n => page.evaluate(async n => { for (let i = 0; i < n; i++) { siege.advance(0.05); siege.draw(0.05); await new Promise(r => setTimeout(r, 0)); } }, n), mem = () => page.evaluate(() => ({ ...siege.renderer.info.memory }));
try {
  await page.evaluate(() => { document.querySelector('#load')?.classList.add('off'); siege.ui.go('menu', {}, { reset: true }); }); await draw(2); await page.screenshot({ path: `${out}/jeu-avant.png` }); const a = await mem();
  const enter = async () => { await page.evaluate(async () => { window.hub = await siege.elysium(); hub.instant = true; }); await draw(3); await page.waitForFunction(() => hub.depot.foundry.left === 0, null, { timeout: 300000 }); await draw(10); }; await enter(); say('on entre : mode hub', await page.evaluate(() => siege.mode === 'hub' && !!document.querySelector('#ely'))); await page.screenshot({ path: `${out}/jeu-dedans.png` });
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); await draw(3); say('le clavier obéit', await page.evaluate(() => hub.stack[0]?.view === 'room')); await page.keyboard.press('Escape'); await draw(2); await page.keyboard.press('Escape'); await draw(3); say('Échap ramène au menu', await page.evaluate(() => siege.mode === 'title' && !document.querySelector('#ely') && siege.ui.stack.length > 0)); await page.screenshot({ path: `${out}/jeu-apres.png` }); const b = await mem(); say(`mémoire rendue : ${JSON.stringify(a)} puis ${JSON.stringify(b)}`, b.geometries <= a.geometries + 12 && b.textures <= a.textures + 12);
  await enter(); await page.evaluate(() => hub.launch({ map: 'M001', seed: 7 })); await draw(3); say('on part en siège depuis Elysium', await page.evaluate(() => ['shop', 'fight'].includes(siege.mode) && !document.querySelector('#ely'))); await page.screenshot({ path: `${out}/jeu-siege.png` });
} catch (e) { errors.push(String(e).slice(0, 700)); await page.screenshot({ path: `${out}/jeu-echec.png` }).catch(() => {}); }
console.log(errors.length ? [...new Set(errors)].slice(0, 6).join('\n---\n') : 'sans erreur'); await browser.close(); await server.close(); process.exit(errors.length ? 1 : 0);
