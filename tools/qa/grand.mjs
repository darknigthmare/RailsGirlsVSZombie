// Le Grand Siège dans le vrai jeu : choisi au clavier sur la fiche de carte, joué, puis un boss, puis retour en taille normale. Usage : node tools/qa/grand.mjs <dossier> [M001] [qualité] [fr|en]
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
import { slot } from './studio.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [out = 'shots', map = 'M001', q = '0', lang = 'fr'] = process.argv.slice(2), errors = [], t0 = Date.now(), step = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s', ...a); mkdirSync(out, { recursive: true });
await slot(); const server = await serve(), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage({ viewport: { width: 960, height: 540 } }); page.setDefaultTimeout(400000);
page.on('pageerror', e => errors.push(String(e.stack ?? e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 800)); });
await page.addInitScript(l => localStorage.setItem('dead-siege-options', JSON.stringify({ seen: true, lang: l })), lang);
const shot = name => page.screenshot({ path: `${out}/${name}.png` }), focused = (act, arg) => page.evaluate(([a, b]) => { const d = document.activeElement?.dataset; return d?.act === a && d.arg === b; }, [act, arg]);
await page.goto(`${server.url}?manual&q=${q}&seed=11`); await page.waitForFunction(() => window.siege?.failed || window.siege?.mode === 'title' && window.siege.ui.now); step('chargé');
await page.evaluate(m => { const a = window.siege, u = a.ui; a.choose?.('map', m); u.go('modes', { id: 'MODE001' }); }, map); await page.waitForSelector('[data-arg="scale:grand"]');
for (let i = 0; i < 90 && !(await focused('opt', 'scale:grand')); i++) await page.keyboard.press('Tab'); assert.ok(await focused('opt', 'scale:grand'), 'bouton Grand Siège hors d’atteinte au clavier'); await page.keyboard.press('Enter');
assert.equal(await page.getAttribute('[data-arg="scale:grand"]', 'aria-checked'), 'true'); await page.locator('[data-arg="scale:grand"]').scrollIntoViewIfNeeded(); await shot('fiche'); step('choisi au clavier');
const conf = await page.evaluate(async m => { const a = window.siege; await a.start({ map: m, mode: 'MODE001', scale: 'grand', seed: 11 }); return [a.game.config.scale, a.mapScale, a.world.constructor.name]; }, map); assert.equal(conf[0], 'grand'); assert.equal(conf[1], 'grand', 'main.js ne passe pas la taille au décor'); step('décor', ...conf);
const play = (seconds, setup) => page.evaluate(async ([seconds, setup]) => {
  const a = window.siege, s = a.game; if (setup === 'jour') { s.phase = 'shop'; s.day = 4; a.next(); } if (setup === 'boss') { s.foes = []; s.queue = []; s.crowd = []; s.startBoss?.(); }
  for (let t = 0; t < seconds; t += 0.05) { s.gens.forEach(g => { g.hp = Math.max(g.hp, 60); }); s.pilot.hp = 100; a.advance(0.05); a.fx.update(0.05, a.time, 0); } await new Promise(d => setTimeout(d, 3200)); const info = a.renderer.info, seen = []; info.autoReset = false;
  // Comme en vraie partie, des images s'enchaînent : les niveaux de détail se posent d'abord (première image notée à part), puis moyenne et pic sur douze images.
  for (let i = 0; i < 52; i++) { info.reset(); a.stream?.frameStart?.(); a.advance(1 / 60); a.draw(1 / 60); if (!i || i >= 40) seen.push([info.render.calls, info.render.triangles]); await new Promise(d => setTimeout(d, 0)); } const first = seen.shift(), mean = k => seen.reduce((n, q) => n + q[k], 0) / seen.length, top = k => Math.max(...seen.map(q => q[k])), M = v => (v / 1e6).toFixed(2) + ' M'; const calls = { calls: `${mean(0).toFixed(0)} (pic ${top(0)}, première image ${first[0]})`, triangles: `${M(mean(1))} (pic ${M(top(1))}, première image ${M(first[1])})` }; a.stream?.frameStart?.(); a.draw(1 / 60); const im = a.renderer.domElement.toDataURL('image/jpeg', 0.9); // l'image est effacée dès qu'on rend la main : redessiner juste avant de la lire
  return { im, text: `phase ${s.phase} jour ${s.day} réels ${s.foes.length} au loin ${s.grand.crowd.length} appels ${calls.calls} triangles ${calls.triangles}` };
}, [seconds, setup]);
for (const [name, seconds, setup] of [['combat', 28, 'jour'], ['suite', 22, null], ['boss', 9, 'boss']]) { const r = await play(seconds, setup); writeFileSync(`${out}/${name}.jpg`, Buffer.from(r.im.split(',')[1], 'base64')); await shot(name + '-hud'); step(name, r.text); }
const back = await page.evaluate(async m => { const a = window.siege; a.home(); await a.start({ map: m, mode: 'MODE001', seed: 11 }); a.next?.(); for (let i = 0; i < 40; i++) a.advance(0.05); a.draw(1 / 30); return [a.game.config.scale ?? 'normale', a.mapScale ?? 'normale', !!a.game.grand]; }, map); assert.deepEqual(back, ['normale', 'normale', false]); step('retour en taille normale');
console.log(errors.length ? [...new Set(errors)].slice(0, 5).join('\n---\n') : 'aucune erreur'); await browser.close(); await server.close?.(); process.exit(errors.length ? 1 : 0);
