// Capture chaque écran. Usage : node tools/qa/screens.mjs <dossier> [écrans séparés par des virgules] [1280x720,1920x1080,844x390] [paramètres d'adresse]
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { slot } from './studio.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [out = 'shots', only = '', sizes = '1280x720', extra = ''] = process.argv.slice(2);
// Chaque étape prépare l'état voulu puis ouvre l'écran. rich : un profil avancé, pour voir les écrans pleins.
const go = (id, p = {}) => `a.ui.go('menu',{},{reset:true});a.ui.go('${id}',${JSON.stringify(p)})`;
const start = `await a.start({map:'M001',seed:7,...(location.search.includes('full')?{full:true}:{})})`, fight = `${start};a.next();for(let i=0;i<60*22;i++){a.game.step(1/60,{fire:i%90<40,move:0,aim:{o:{x:0,y:3,z:8},d:{x:Math.sin(i/70)*.3,y:-.08,z:-1}}});a.consume()}a.pointer.x=innerWidth*.55;a.pointer.y=innerHeight*.45;a.ui.cross(a.pointer.x,a.pointer.y);for(let i=0;i<4;i++)a.advance(1/60)`;
const end = won => `${start};a.next();const g=a.game;for(let i=0;i<900;i++)g.step(1/60,{fire:true,aim:{o:{x:0,y:3,z:8},d:{x:0,y:-.1,z:-1}}});g.day=${won ? 10 : 6};${won ? 'g.win()' : "g.gens.forEach(o=>o.hp=0);g.lose('reseau')"};a.consume();a.ui.result()`;
const evening = `${start};a.next();const g=a.game;for(let i=0;i<60*30;i++)g.step(1/60,{fire:i%90<50,aim:{o:{x:0,y:3,z:8},d:{x:Math.sin(i/60)*.3,y:-.1,z:-1}}});g.credits=900;g.left=.02;g.foes.length=0;g.queue.length=0;g.waves.length=0;for(let i=0;i<30&&g.phase==='combat';i++)g.step(1/60,{});g.events.length=0`;
const STEPS = {
  first: "a.ui.go('first',{},{reset:true})", title: 'a.ui.title()', menu: "a.ui.go('menu',{},{reset:true})", save: go('save'), 'options-content': go('options', { tab: 'content' }), 'options-view': go('options', { tab: 'view' }), 'options-controls': go('options', { tab: 'controls' }), 'options-image': go('options', { tab: 'image' }),
  campaign: go('campaign'), briefing: go('briefing', { chapter: 1 }), modes: go('modes', { id: 'MODE005' }), 'loadout-hero': go('loadout', { config: { mode: 'MODE001', map: 'M001' } }), 'loadout-weapon': go('loadout', { tab: 'weapon', config: { mode: 'MODE001' } }), 'loadout-secondaries': go('loadout', { tab: 'secondaries', config: { mode: 'MODE001' } }), 'loadout-crisis': go('loadout', { tab: 'crisis', config: {} }),
  garage: go('garage'), 'garage-paint': go('garage', { tab: 'paint', id: { paint: 'P050' } }), market: go('market'), wardrobe: go('wardrobe'), 'wardrobe-colors': go('wardrobe', { tab: 'colors' }), photo: go('photo'), 'photo-light': go('photo', { tab: 'light' }), 'photo-group': go('photo', { set: 'garden' }) + ";a.ui.now.on.add(a.ui,null,null,a.ui.p);a.ui.now.on.add(a.ui,null,null,a.ui.p)",
  codex: go('codex', { id: { infected: 'Z021' } }), 'codex-factions': go('codex', { tab: 'factions' }), 'codex-archives': go('codex', { tab: 'archives', id: { archives: 'ARC001' } }), records: go('records'), 'records-trophies': go('records', { tab: 'trophies' }), dialogue: "a.ui.go('menu',{},{reset:true});a.ui.go('dialogue',{lines:[{who:'Ashley',text:'Je suis un peu vexée pour toi. Tu as vu ? Il est passé à trois mètres de moi.'},{who:'Elena',text:'Oui.'}]})",
  shop0: `${start}`, fight, pause: `${fight};a.pause(true)`, report: `${evening};a.setMode('shop');a.ui.shop()`, card: `${evening};a.setMode('shop');a.ui.go('card',{},{reset:true})`, shop: `${evening};g.takeCard(g.offers[0]?.id);g.gens[0].hp*=.5;g.gens[1].hp*=.15;a.setMode('shop');a.ui.go('shop',{},{reset:true})`, won: end(true), lost: end(false)
};
const RICH = () => { const a = window.siege, d = a.profile.data; for (const k of Object.keys(d.resources)) d.resources[k] = 48250; for (const n in d.heroes) d.heroes[n].unlocked = true; for (let i = 1; i <= 8; i++) d.campaign.done[i] = { score: 80, rank: 'A', crisis: 'I', times: 1 }; d.campaign.chapter = 9; for (let i = 1; i <= 34; i++) d.codex.infected['Z' + String(i).padStart(3, '0')] = i * 37; d.codex.bosses.B001 = 2; d.campaign.archives = ['ARC001', 'ARC002', 'ARC009']; };
await slot(); const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen(); const url = server.resolvedUrls.local[0]; mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0; const list = only && only !== 'tout' ? only.split(',') : Object.keys(STEPS);
for (const size of sizes.split(',')) {
  const [width, height] = size.split('x').map(Number), touch = height < 500, page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch }), errors = []; page.setDefaultTimeout(180000);
  page.on('pageerror', e => errors.push(e.stack?.slice(0, 500) ?? String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 700)); });
  await page.goto(`${url}?manual&q=0&ratio=${width > 1500 ? 0.45 : 0.6}&${extra}`); await page.waitForFunction(() => window.siege?.ready0 || window.siege?.mode === 'title', null, { timeout: 170000 }); await page.evaluate(RICH);
  for (const id of list) {
    if (!STEPS[id]) { console.log('écran inconnu', id); continue; } const t = Date.now(); errors.length = 0;
    const over = await page.evaluate(async code => { const a = window.siege; a.paused = false; document.querySelector('#toasts').replaceChildren(); await new Function('a', `return (async()=>{${code}})()`)(a); document.querySelector('#load').classList.add('off'); for (let i = 0; i < 3; i++) { a.advance(0.03); a.draw(0.4); } await new Promise(r => setTimeout(r, 350));
      // Débordements : un élément plus large que l'écran, ou un texte coupé par sa boîte.
      const out = []; for (const n of document.querySelectorAll('#menu *, #hud *')) { const r = n.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 2 || r.left < -2) && !n.closest('svg,.tabs') && !out.length) out.push(`${n.tagName}.${n.className}`); if (n.matches('button,.go,.ghost,dd,b') && n.scrollWidth > n.clientWidth + 2 && n.clientWidth && getComputedStyle(n).display !== 'inline' && getComputedStyle(n).textOverflow !== 'ellipsis') out.push(`coupé ${n.className} « ${n.textContent.trim().slice(0, 30)} »`); } return [...new Set(out)].slice(0, 5); }, STEPS[id]).catch(e => { errors.push(String(e).slice(0, 700)); return []; });
    await page.screenshot({ path: `${out}/${id}-${size}.png`, timeout: 90000 }).catch(e => errors.push(String(e).slice(0, 200))); bad += errors.length; console.log(id, size, Date.now() - t, 'ms', over.length ? 'DÉBORDE ' + over.join(' | ') : '', [...new Set(errors)].slice(0, 3).join('\n---\n'));
  }
  await page.close();
}
await browser.close(); await server.close(); process.exit(bad ? 1 : 0);
