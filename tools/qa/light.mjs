// Comparaisons de lumière sur une carte. Usage : node tools/qa/light.mjs <dossier> [scènes] [largeur] [requête commune]
//   scènes : noms de SCENES séparés par des virgules, ou « nom:requête ». Le niveau et les éléments éteints imposent une page neuve ; le reste se rejoue dans la même page.
//   exemple : node tools/qa/light.mjs /tmp/lumiere nuit,noir 960
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { resolve } from 'node:path';
import { slot } from './studio.mjs';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), [out = 'lumiere', only, width = '960', more = ''] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const N = 'day=6&weather=MET03', dark = `state=${encodeURIComponent('{"dark":1}')}`, OFF = 'off=gi,ssgi,ssr,contact,volumes,reflections';
export const SCENES = {
  jour: ['q=2', 'day=1&weather=MET01'], nuit: ['q=2', N], pluie: ['q=2', 'day=6&weather=MET04'], brouillard: ['q=2', 'day=5&weather=MET06'], aube: ['q=2', 'day=10&weather=MET01'], titre: ['q=2', 'day=1&weather=MET01&mode=title'], eteint: ['q=2', `${N}&${dark}`],
  sans: [`q=2&${OFF}`, N], basse: ['q=0', `${N}&frames=2`], moyenne: ['q=1', N], cinema: ['q=3', N], jourbasse: ['q=0', 'day=1&weather=MET01&frames=2']
};
const list = (only ? only.split(',') : Object.keys(SCENES)).map(s => { const i = s.indexOf(':'); if (i < 0) return [s, ...SCENES[s]]; const [name, query] = [s.slice(0, i), s.slice(i + 1)], head = query.split('&').filter(k => /^(q|off|ids|kind)=/.test(k)).join('&') || 'q=2'; return [name, head, query]; });
const groups = new Map(); for (const [name, head, query] of list) groups.set(head, [...(groups.get(head) ?? []), [name, query]]);
const box = q => (/kind=/.test(q) ? '' : 'kind=map&ids=M001&'), start = Date.now(); await slot(); console.log('place obtenue après', Date.now() - start, 'ms'); const server = await createServer({ cacheDir: `${resolve(out)}/.vite`, server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
for (const [head, scenes] of groups) {
  const page = await browser.newPage({ viewport: { width: Number(width), height: Math.round(width * 0.5625) } }), errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e))); page.setDefaultTimeout(560000);
  page.on('console', m => { const s = m.text(); if (process.env.LIVE && s.startsWith('étape')) console.log(s); if (m.type() === 'error' || (/THREE|shader|GL_|WebGL/i.test(s) && !/parallel_shader|ReadPixels/.test(s))) { errors.push(s.slice(0, 2600)); if (process.env.LIVE && errors.indexOf(errors.at(-1)) === errors.length - 1) console.log('!', s.slice(0, 2600)); } });
  let t = Date.now(); await page.goto(`${server.resolvedUrls.local[0]}studio.html?${box(head)}hold=1&${head}&${more}`); await page.waitForFunction(() => window.done).catch(e => errors.push(String(e))); console.log(head, 'chargé en', Date.now() - t, 'ms'); t = Date.now();
  // LIVE=1 : durée de chaque étape, carte graphique attendue (utile seulement pour trouver ce qui bloque).
  if (process.env.LIVE) await page.evaluate(() => { const a = window.app, gl = a?.renderer.getContext(), px = new Uint8Array(4); if (!a?.gi) return; for (const [o, k] of [[a.sky, 'render'], [a.gi, 'update'], [a.world, 'reflect'], [a.gi, 'build'], [a.post, 'render'], [a.horde ?? {}, 'update']]) { const run = o[k]; if (!run) continue; o[k] = function (...v) { const t = performance.now(), r = run.apply(this, v); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); console.log('étape', o.constructor.name, k, Math.round(performance.now() - t), 'ms'); return r; }; } });
  for (const [name, query] of scenes) {
    const info = await page.evaluate(async q => { const i = await window.pose(q); return [i, window.png, window.app.post.passes]; }, `${query}&${more}&t=0.4&frames=16`).catch(e => { errors.push(String(e)); return null; });
    if (info?.[1]) writeFileSync(`${out}/${name}.jpg`, Buffer.from(info[1].split(',')[1], 'base64')); console.log(name, Date.now() - t, 'ms', info?.[0]?.join(' · '), `· passes d'image ${info?.[2]}`, errors.length ? '\n' + [...new Set(errors)].slice(0, 3).join('\n---\n') : '· aucune erreur'); bad += errors.length; errors.length = 0; t = Date.now();
  }
  await page.close();
}
await browser.close(); await server.close(); process.exit(bad ? 1 : 0);
