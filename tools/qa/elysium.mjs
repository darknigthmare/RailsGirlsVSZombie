// Vérification d'Elysium en images et en gestes, dans un vrai navigateur.
// Usage : node tools/qa/elysium.mjs <dossier de sortie> [scénario,scénario…] [largeur×hauteur]. Sans scénario : tous.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';
import { slot } from './studio.mjs';
import { SHOTS } from './elysium-shots.mjs';

const require = createRequire(import.meta.url), { chromium } = require('playwright'), [out = 'shots', pick = '', size = '1280x720', ratio = '1'] = process.argv.slice(2), [width, height] = size.split('x').map(Number);
const SHELL = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><link rel="stylesheet" href="/src/ui/style.css"></head><body><div id="hud"></div><div id="menu"></div><div id="touch"></div><script type="module" src="/tools/qa/elysium-page.js"></script></body></html>`;
await slot(2); const server = await createServer({ cacheDir: join(tmpdir(), 'elysium-vite'), optimizeDeps: { entries: ['tools/qa/elysium-page.js'] }, server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen(); const url = server.resolvedUrls.local[0]; mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage({ viewport: { width, height } }); let errors = [], bad = 0;
page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 700))); page.on('console', m => { if (m.type() === 'error' || /THREE|shader|indisponible/i.test(m.text())) errors.push(m.text().slice(0, 900)); });
await page.route('**/__elysium*', r => r.fulfill({ contentType: 'text/html', body: SHELL })); await page.goto(`${url}__elysium?ratio=${ratio}`); await page.waitForFunction(() => window.ready, null, { timeout: 240000 }).catch(e => errors.push(String(e)));
for (const [name, run] of Object.entries(SHOTS)) {
  if (pick && !pick.split(',').includes(name)) continue; const t = Date.now(), shot = async (tag = '') => page.screenshot({ path: `${out}/${name}${tag}.png`, timeout: 90000 }); let info = '';
  try { info = (await run(page, shot)) ?? ''; } catch (e) { errors.push(String(e).slice(0, 600)); await shot('-echec').catch(() => {}); }
  console.log(name, Date.now() - t, 'ms', info, errors.length ? '\n' + [...new Set(errors)].slice(0, 5).join('\n---\n') : 'sans erreur'); bad += errors.length; errors = [];
}
await browser.close(); await server.close(); process.exit(bad ? 1 : 0);
