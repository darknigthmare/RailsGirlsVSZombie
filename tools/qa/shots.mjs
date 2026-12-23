// Pilote le jeu pas à pas dans Chromium et enregistre des captures. Usage : node tools/qa/shots.mjs <dossier> [qualité] [scènes]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
import { slot } from './studio.mjs';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const [out = 'shots', q = '1', only] = process.argv.slice(2); mkdirSync(out, { recursive: true });
await slot(); const server = await createServer({ server: { port: Number(process.env.PORT ?? 0), hmr: false, watch: null }, logLevel: 'error' }); await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = [];
page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error' || (/THREE|shader/i.test(m.text()) && !/parallel_shader/.test(m.text()))) errors.push(m.text().slice(0, 1500)); });
const started = Date.now(); await page.goto(`${server.resolvedUrls.local[0]}?manual&q=${q}&seed=11`); await page.waitForFunction(() => window.siege?.cut !== undefined || window.siege?.mode === 'title', null, { timeout: 90000 }).catch(() => {}); console.log('chargement', Date.now() - started, 'ms');
// Avance la partie sans dessiner, puis dessine quelques images.
const run = (seconds, setup) => page.evaluate(([s, f]) => { const a = window.siege, h = 1 / 30; if (f) new Function('a', f)(a); for (let t = 0; t < s; t += h) { a.advance(h); a.fx.update(0, a.time, 0); if (t > s - 1.5) { a.horde.update(h, a.time); a.fx.update(h, a.time, 0); } } for (let i = 0; i < 2; i++) { a.white = 0; if (a.key) a.key.intensity = a.mode === 'title' ? 7 : 0; const r = a.renderer.info; r.autoReset = false; r.reset(); a.advance(h); a.draw(h); } }, [seconds, setup]);
const AIM = `if(!a.old)a.old=a.input.bind(a);const old=a.old;a.input=()=>{const i=old(),g=a.game,f=g.foes.reduce((m,o)=>!m||o.z>m.z?o:m,null);if(f){const p=a.project(f.x,f.h*.68,f.z);a.pointer.x=p.x;a.pointer.y=p.y;a.ui.cross(p.x,p.y);Object.assign(i,old());i.fire=true;}return i;};`;
const scenes = {
  titre: () => run(1), raven: () => run(1, `a.choose('hero','Raven');a.choose('outfit','Gothic')`), maid: () => run(1, `a.choose('hero','Ashley');a.choose('outfit','Maid')`),
  boutique: () => run(0.4, `a.choose('outfit','Tactical');a.begin()`), jour1: () => run(13, `a.begin();a.next();${AIM}`),
  jour7: () => run(34, `a.begin();${AIM}const g=a.game;g.phase='shop';g.day=6;g.nextWeather='MET04';g.credits=900;g.modules.power=2;g.report={kills:0,income:0,gained:0};a.horde.clear();a.next();`),
  horde: () => run(17, `a.begin();a.input=a.old??a.input;const g=a.game;g.phase='shop';g.day=6;g.nextWeather='MET04';a.horde.clear();a.next();`),
  brute: () => run(1, `a.begin();a.setSky(3,'MET01',true);const g=a.game;a.setMode('fight');a.ui.hide();[['Z021',-2.2,-9],['Z022',2.4,-8],['Z001',0.4,-7],['Z002',5,-9],['B001',-6.5,-12]].forEach(([id,x,z],i)=>{const e={uid:900+i,id,x,z,h:1.8,heading:0,side:1,seed:i*.3,hp:1,max:1,boss:id==='B001',state:'walk',t:0,stage:0};a.horde.spawn(e)});`),
  brume: () => run(30, `a.begin();${AIM}const g=a.game;g.phase='shop';g.day=5;g.nextWeather='MET06';a.horde.clear();a.next();a.advance(.01);a.setSky(6,'MET06',true);`),
  judgment: () => run(2.2, `a.begin();${AIM}const g=a.game;g.phase='shop';g.charge=100;g.foes=[];a.horde.clear();a.judge();`), boss: () => run(20, `a.begin();${AIM}const g=a.game;g.phase='shop';g.charge=100;a.judge();`), cartes: () => run(0.2, `a.begin();const g=a.game;g.phase='shop';g.day=4;g.foes=[];g.report={kills:31,income:480,gained:7.5};g.drawCards();a.setMode('shop');a.ui.shop()`)
};
for (const [n, f] of Object.entries(scenes)) { const t = Date.now(); if (only && !only.split(',').includes(n)) continue; await f(); await page.screenshot({ path: `${out}/${n}.png`, timeout: 90000 }); const i = await page.evaluate(() => { const r = window.siege.renderer.info; return [r.render.calls, r.render.triangles, r.programs.length, window.siege.game.phase, window.siege.game.foes.length].join(' '); }); console.log(n, Date.now() - t, 'ms', i); }
console.log(errors.length ? [...new Set(errors)].slice(0, 6).join('\n---\n') : 'aucune erreur'); await browser.close(); await server.close(); process.exit(errors.length ? 1 : 0);
