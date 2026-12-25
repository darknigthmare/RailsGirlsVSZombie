// Captures d'atelier. Usage : node tools/qa/studio.mjs <sortie.png> "kind=foe&ids=Z001,Z002" [<sortie2.png> "..."]
// Un verrou limite le nombre de navigateurs lancés en même temps sur la machine.
import { createRequire } from 'node:module';
import { mkdirSync, rmSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
import { createServer } from 'vite';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), jobs = process.argv.slice(2), wait = ms => new Promise(r => setTimeout(r, ms));
export async function slot(max = 3) { for (;;) { for (let i = 0; i < max; i++) { const d = `/tmp/dead-siege-slot-${i}`; try { mkdirSync(d); process.on('exit', () => rmSync(d, { recursive: true, force: true })); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1)); return; } catch { try { if (Date.now() - statSync(d).mtimeMs > 300000) rmSync(d, { recursive: true, force: true }); } catch { /* repris */ } } } await wait(700); } }
if (import.meta.url === new URL(process.argv[1], 'file://').href) {
  await slot(); const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen(); const url = server.resolvedUrls.local[0];
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
  for (let i = 0; i < jobs.length; i += 2) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = [], t = Date.now(); page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error' || (/THREE|shader/i.test(m.text()) && !/parallel_shader/.test(m.text()))) errors.push(m.text().slice(0, 1200)); });
    await page.goto(`${url}studio.html?${jobs[i + 1]}`); await page.waitForFunction(() => window.done, null, { timeout: 100000 }).catch(e => errors.push(String(e))); mkdirSync(dirname(jobs[i]), { recursive: true }); await page.screenshot({ path: jobs[i], timeout: 60000 }).catch(e => errors.push(String(e)));
    console.log(jobs[i], Date.now() - t, 'ms', (await page.evaluate(() => window.info).catch(() => null))?.join(' '), errors.length ? '\n' + [...new Set(errors)].slice(0, 4).join('\n---\n') : 'aucune erreur'); bad += errors.length; await page.close();
  }
  await browser.close(); await server.close(); process.exit(bad ? 1 : 0);
}
