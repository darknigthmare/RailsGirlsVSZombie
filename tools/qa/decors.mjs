// Photographie les décors des écrans hors combat dans la vraie chaîne d'image. Usage : node tools/qa/decors.mjs <dossier> [décors séparés par des virgules] [qualité 0 à 3] [640x360] [vue, ex. {"kind":"none"}]
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
import { slot } from './studio.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [out, only = '', q = '1', size = '640x360', more = '{}'] = process.argv.slice(2), [width, height] = size.split('x').map(Number); mkdirSync(out, { recursive: true });
await slot(); const server = await serve(), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage({ viewport: { width, height } }), errors = []; page.setDefaultTimeout(900000);
page.on('pageerror', e => errors.push(String(e.stack).slice(0, 500))); page.on('console', m => { if (m.type() === 'error' || /THREE|shader/i.test(m.text()) && !/parallel_shader/.test(m.text())) errors.push(m.text().slice(0, 900)); });
await page.goto(`${server.url}?manual&q=${q}&ratio=1`); await page.waitForFunction(() => window.siege?.mode === 'title');
await page.evaluate(() => { document.querySelector('#load').classList.add('off'); for (const id of ['menu', 'hud', 'toasts']) { const n = document.querySelector('#' + id); if (n) n.style.display = 'none'; } });
const ids = only ? only.split(',') : await page.evaluate(async () => (await import('/src/ui/sets.js')).SETS.map(s => s.id)); let bad = 0;
for (const id of ids) {
  errors.length = 0; const info = await page.evaluate(async ([id, more]) => {
    const a = window.siege, t = performance.now(); a.stage.show({ kind: 'pilot', set: id, margin: {}, viewKey: 'qa' + id, view: { yaw: 0.22, pitch: 0.04, dist: 4.6, y: 1.15, x: 0, fov: 40 }, list: [{ hero: 'Ashley', look: { costume: 'C001', hair: null, colors: null, level: 0 } }], ...more }); const built = performance.now() - t;
    a.draw(0.02); await new Promise(r => setTimeout(r, 700)); for (let i = 0; i < 10; i++) a.draw(0.1); const I = a.renderer.info.render, c0 = I.calls; a.draw(0.1); const calls = I.calls - c0, s = a.stage.set; let tri = 0, n = 0; s.group.traverse(o => { if (o.isMesh) { n++; tri += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } }); return `montage ${Math.round(built)} ms, décor ${n} appels ${Math.round(tri)} triangles, image ${calls} appels`;
  }, [id, JSON.parse(more)]);
  await page.screenshot({ path: `${out}/${id}.png`, timeout: 300000 }); bad += errors.length; console.log(id, info, [...new Set(errors)].slice(0, 2).join('\n---\n'));
}
await browser.close(); await server.close(); process.exit(bad ? 1 : 0);
