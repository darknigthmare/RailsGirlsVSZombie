// Scènes du Grand Siège dans le vrai jeu, une image chacune. Usage : node tools/qa/grand-scenes.mjs <dossier> <carte> <scène,scène…> [qualité]
// Scènes : boss:B002 (contre le mur) · super:SW02 · drones · panne (générateurs éteints et détruits) · pile (pile pleine) · lampe (nuit noire, lampe de la tourelle) · foule (jour 8). W=960 : largeur.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
import { slot } from './studio.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), [out = 'shots', map = 'M001', list = 'foule', q = '0'] = process.argv.slice(2), W = +(process.env.W ?? 1280), errors = []; mkdirSync(out, { recursive: true });
await slot(); const server = await serve(), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage({ viewport: { width: W, height: Math.round(W * 9 / 16) } }); page.setDefaultTimeout(1500000);
page.on('pageerror', e => errors.push(String(e.stack ?? e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 800)); });
await page.addInitScript(() => localStorage.setItem('dead-siege-options', JSON.stringify({ seen: true, lang: 'fr' }))); await page.goto(`${server.url}?manual&q=${q}&seed=11`); await page.waitForFunction(() => window.siege?.failed || window.siege?.mode === 'title' && window.siege.ui.now); console.log('chargé');
for (const scene of list.split(',')) {
  const r = await page.evaluate(async ([map, scene]) => {
    const a = window.siege, [kind, id] = scene.split(':'); a.home(); await a.start({ map, mode: kind === 'lampe' ? 'MODE006' : 'MODE001', scale: 'grand', seed: 11, ...(kind === 'super' && { superweapon: id }), ...(kind === 'boss' && { boss: id }) }); const s = a.game, still = a.input ? a.input.bind(a) : () => ({});
    let ground = { x: 6, z: -s.map.foot - 34 }; a.input = () => ({ ...still(), move: kind === 'boss' && s.boss ? Math.max(-1, Math.min(1, (s.boss.x - s.pilot.x) / 3)) : 0, fire: false, ground }); const look = { pile: 0.93, boss: 0.3, panne: 0.7 }[kind] ?? 0.42; a.pointer.x = innerWidth / 2; a.pointer.y = innerHeight * look; s.phase = 'shop'; s.day = kind === 'foule' ? 7 : 4; a.next();
    const go = async (seconds, stop) => { for (let t = 0; t < seconds; t += 0.05) { if (kind !== 'panne') for (const g of s.gens) g.hp = Math.max(g.hp, 70); s.pilot.hp = 100; a.advance(0.05); a.fx.update(0.05, a.time, 0); if (stop?.()) break; } };
    if (kind === 'boss') { await go(1); s.foes = []; s.queue = []; s.startBoss(id); await go(60, () => s.boss?.hold?.k > 0.96); await go(1.2);  }
    else if (kind === 'super') { await go(12); s.superCharge = 100; s.super = null; s.fireSuper(); s.beam.x = 6; s.beam.z = -s.map.foot - 30; await go(2.6); }
    else if (kind === 'drones') { const { addDrone } = await import('/src/sim/drones.js').catch(() => ({})); if (addDrone) for (const k of ['repair', 'gun', 'medical', 'guard', 'falcon']) addDrone(s, k); s.gens[2].hp = 40; await go(9); }
    else if (kind === 'panne') { await go(12); const n = s.gens; s.disableGen(n[1], 30); if (n[2]) { n[2].hp = 12; } s.hurtGen(n[3] ?? n[0], 9999); await go(1.6); }
    else if (kind === 'pile') { const g = s.map.slots[3], t = s.gens.find(o => o.slot === 3) ?? s.gens[0], x = s.map.slots[t.slot].x; for (let i = 0; i < s.grand.piles[t.slot].need + 14; i++) s.spawn('Z001', x + (i % 6) - 2.5, s.map.line(x) - s.map.foot - 1 - i * 0.15, { target: t, born: true }); await go(8); }
    else await go(kind === 'lampe' ? 10 : 18);
    await new Promise(d => setTimeout(d, 1200)); for (let i = 0; i < 3; i++) a.draw(0.3); const im = a.renderer.domElement.toDataURL('image/jpeg', 0.9);
    return { im, text: `phase ${s.phase} réels ${s.foes.length} au loin ${s.grand.crowd.length}` + (s.boss ? ` boss ${s.boss.name} ${s.boss.h.toFixed(1)} m, mur ${s.map.H} m, prise ${s.boss.hold?.k.toFixed(2)}, état ${s.boss.state}` : '') };
  }, [map, scene]).catch(e => ({ text: 'échec : ' + String(e).slice(0, 600) })); if (r.im) writeFileSync(`${out}/${map}-${scene.replace(':', '-')}.jpg`, Buffer.from(r.im.split(',')[1], 'base64')); console.log(scene, r.text);
}
console.log(errors.length ? [...new Set(errors)].slice(0, 5).join('\n---\n') : 'aucune erreur'); await browser.close(); await server.close?.(); process.exit(errors.length ? 1 : 0);
