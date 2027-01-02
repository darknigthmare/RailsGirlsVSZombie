// Toutes premières images d'une partie, juste après le rideau : node tools/qa/premiere.mjs [--q 1] [--maps M001,M007] [--scale grand,normal] [--hero Morgan] [--images 90] [--detail 8] [--out f.json] [--strict] [--shots dossier : une vraie image de la boutique et du combat] [--plein : héroïne entière partout, pour comparer ces images] [--nu : sans la préparation, comme les outils en ?manual]
// Passe par la vraie préparation (App.warm), sans laisser au jeu le temps d'affiner quoi que ce soit. Dessins comptés, pas exécutés.
// Chaque moment annonce sa pire image et la compare à BUDGET (src/render/stream/limits.js). --detail l'explique : passes, familles, pièces les plus lourdes. --strict sort 1 au premier dépassement. --scale grand,normal joue les deux tailles, chacune dans sa page.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { serve } from './serve.mjs';
import { slot } from './studio.mjs';
import { dry } from './dry.mjs';
import { share, group, line, num } from './share.mjs';
import { BUDGET } from '../../src/render/stream/limits.js';
const { chromium } = createRequire(import.meta.url)('playwright'), args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; }, detail = +opt('detail', 0), out = opt('out', null), shots = opt('shots', null), report = {}, limit = BUDGET[Math.min(BUDGET.length - 1, +opt('q', 1))]; let bad = 0;
await slot(); const server = await serve(), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errors = new Set();
try {
  for (const scale of opt('scale', 'normal').split(',')) for (const map of opt('maps', 'M001').split(',')) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); page.setDefaultTimeout(500000); await page.addInitScript(dry); page.on('pageerror', e => errors.add(String(e.stack ?? e).slice(0, 600))); page.on('console', m => { if (m.type() === 'error') errors.add(m.text().slice(0, 600)); });
    // Même hasard à chaque passage : deux mesures se comparent.
    await page.addInitScript('{ let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }');
    await page.goto(`${server.url}?manual&q=${opt('q', 1)}&seed=11&ratio=0.75`); await page.waitForFunction(() => window.siege?.mode === 'title'); await page.evaluate(share);
    // Images vraiment dessinées, à la fin de chaque mesure : ciel, sondes et ombres se posent d'abord dans une petite fenêtre. Le temps du jeu n'avance pas.
    if (shots) { mkdirSync(shots, { recursive: true }); await page.exposeFunction('photo', async name => {
      const play = k => page.evaluate(async k => { const a = window.siege; window.dry = false; for (let i = 0; i < k; i++) { a.stream.frameStart(); a.draw(1 / 60); await new Promise(f => setTimeout(f, 0)); } a.renderer.getContext().finish(); }, k);
      await page.setViewportSize({ width: 256, height: 144 }); for (let i = 0; i < 40; i += 5) await play(5); await page.setViewportSize({ width: 1280, height: 720 }); await play(6);
      const im = await page.evaluate(() => { const a = window.siege; a.stream.frameStart(); a.draw(1 / 60); const s = a.renderer.domElement.toDataURL('image/jpeg', 0.95); window.dry = true; return s; }); writeFileSync(`${shots}/${map}-${scale}-${name}.jpg`, Buffer.from(im.split(',')[1], 'base64')); console.log('   vue      ', `${shots}/${map}-${scale}-${name}.jpg`);
    }); }
    if (args.includes('--plein')) await page.evaluate(() => { const h = window.siege.stream.heroine, own = h.double; Object.defineProperty(h, 'limit', { get: () => 0, set() {} }); h.double = pilot => own.call(h, pilot, false); });
    const r = await page.evaluate(async ([map, scale, n, bare, hero]) => {
      const a = window.siege, S = a.stream, { tally } = window, t0 = performance.now(); await a.start({ map, seed: 11, ...(hero && { hero }), ...(scale === 'grand' && { scale }) }); if (!bare) await a.warm(a.config, a.game); const C = S.scenery, late = C ? (C.shades.length ? 'niveaux posés' : 'niveaux absents') + `, ${C.ready?.length ?? 0} lots en attente` : ''; const wait = (performance.now() - t0) / 1000, state = S.scenery?.state;
      tally.mirrors = window.mirrors(); tally.on = true; const one = () => { tally.rows.clear(); S.frameStart(); a.advance(1 / 60); a.draw(1 / 60); return [S.last.calls, S.last.triangles, [...tally.rows].map(([k, v]) => [k, ...v]), a.sun?.shadow?.due?.slice() ?? []]; }, many = async n => { const l = []; for (let i = 0; i < n; i++) { l.push(one()); await new Promise(f => setTimeout(f, 0)); } return l; };
      // pire : l'image la plus lourde, avec son détail ; les appels retenus sont le maximum de la série.
      const worst = l => { const t = l.reduce((x, y) => (y[1] > x[1] ? y : x)); return [Math.max(...l.map(x => x[0])), ...t.slice(1)]; }; a.setMode('shop'); const shop = await many(24); await window.photo?.('boutique'); a.next?.(); a.consume(); a.setMode('fight'); a.ui.hide(); const live = await many(n); await window.photo?.('combat');
      return { late, wait, state, prepared: S.prepared, out: [['boutique', ...shop[0]], ['boutique +', ...worst(shop.slice(1))], ['combat 1', ...live[0]], ['combat 2', ...live[1]], ['pic', ...worst(live)], ['fin', ...live.at(-1)]] };
    }, [map, scale, +opt('images', 90), args.includes('--nu'), opt('hero', null)]);
    console.log(map, scale, `attente ${r.wait.toFixed(1)} s, préparation ${((r.prepared ?? 0) / 1000).toFixed(1)} s, décor ${r.state}, ${r.late}`); report[`${map} ${scale}`] = Object.fromEntries(r.out.map(([k, c, t]) => [k, [c, t]]));
    for (const [k, c, t, rows, due] of r.out) {
      const over = c > limit.calls || t > limit.triangles; bad += over; console.log('  ', k.padEnd(10), `${c} appels`, `${(t / 1e6).toFixed(3)} M triangles`, `tuiles ${due.join('') || '-'}`, over ? `AU-DELÀ de ${limit.calls} / ${num(limit.triangles)}` : '');
      if (detail) { console.log('      passes   ', line(group(rows, k => k[0]))); console.log('      triangles', [...rows].sort((a, b) => b[2] - a[2]).slice(0, detail).map(([k, c, t]) => `${k} ${num(c)}/${num(t)}`).join('\n                ')); }
    }
    if (out) writeFileSync(out, JSON.stringify(report)); await page.close();
  }
  console.log(errors.size ? [...errors].join('\n') : 'aucune erreur');
} finally { await browser.close(); await server.close?.(); }
process.exit(errors.size || (bad && args.includes('--strict')) ? 1 : 0);
