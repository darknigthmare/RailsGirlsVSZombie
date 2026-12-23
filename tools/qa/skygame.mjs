// Le ciel dans le vrai jeu : lance un siège, joue des morceaux des jours 1, 3, 6 et 10 et vérifie heure, lumière et météo. Usage : node tools/qa/skygame.mjs <dossier> [qualité]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { slot } from './studio.mjs';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), [out = 'shots', q = '0'] = process.argv.slice(2); mkdirSync(out, { recursive: true });
await slot(); const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errors = [], t0 = Date.now(); page.setDefaultTimeout(900000);
page.on('pageerror', e => errors.push(String(e.stack ?? e))); page.on('console', m => { if (m.type() === 'error' || (/THREE|shader|WebGL/i.test(m.text()) && !/parallel_shader|ReadPixels/.test(m.text()))) errors.push(m.text().slice(0, 1200)); });
await page.goto(`${server.resolvedUrls.local[0]}?manual&q=${q}&seed=11`); await page.waitForFunction(() => window.siege?.mode === 'title' || window.siege?.cut !== undefined); console.log('chargement', Date.now() - t0, 'ms');
for (const [name, day, weather, seconds] of [['jour1', 1, 'MET03', 6], ['jour3', 3, 'MET05', 25], ['jour6', 6, 'MET04', 20], ['jour10', 10, 'MET01', 40]]) {
  const r = await page.evaluate(async ([day, weather, seconds]) => {
    const a = window.siege, { stepAtmosphere } = await import('/src/game/atmosphere.js'); if (a.mode !== 'fight' && a.mode !== 'shop') await a.begin(); const s = a.game; s.phase = 'shop'; s.day = day - 1; s.nextWeather = weather; s.gens.forEach(o => { o.hp = o.max ?? o.hp; }); a.next(); const seen = []; let last = null, jump = 0;
    for (let t = 0; t < seconds; t += 0.1) { s.gens.forEach(o => { o.hp = o.max ?? o.hp; }); s.pilot.hp = 100; a.advance(0.05); a.advance(0.05); stepAtmosphere(a, 0.1, 0.1); const p = a.sun.position.clone().sub(a.sun.target.position).normalize(); if (last) jump = Math.max(jump, p.angleTo(last) * 57.3); last = p; if (Math.round(t * 10) % 100 === 0) seen.push(a.climate.hour.toFixed(2)); }
    const c = a.climate, v = [...a.sun.position, a.sun.intensity, a.ambient.intensity, c.hour, a.scene.environmentIntensity, ...a.sky.sh.flat()];
    a.renderer.info.autoReset = false; for (let i = 0; i < 3; i++) a.draw(1 / 30); return { png: a.renderer.domElement.toDataURL('image/jpeg', 0.9), text: `phase ${s.phase} jour ${s.day} ${c.weather} arrivée ${c.k.toFixed(2)} heures ${seen.join(' ')} soleil ${a.sun.intensity.toFixed(2)} saut max ${jump.toFixed(2)}° ${v.every(Number.isFinite) ? 'valeurs finies' : 'VALEUR INVALIDE'}` };
  }, [day, weather, seconds]).catch(e => { errors.push(String(e)); return null; });
  if (r) { console.log(name, r.text); writeFileSync(`${out}/jeu-${name}.jpg`, Buffer.from(r.png.split(',')[1], 'base64')); }
}
console.log(errors.length ? [...new Set(errors)].slice(0, 5).join('\n---\n') : 'aucune erreur'); await browser.close(); await server.close(); process.exit(errors.length ? 1 : 0);
