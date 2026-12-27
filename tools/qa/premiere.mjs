// Toutes premières images d'une partie, juste après le rideau : node tools/qa/premiere.mjs [--q 1] [--maps M001,M007] [--scale grand] [--images 90] [--nu : sans la préparation, comme les outils en ?manual]
// Passe par la vraie préparation (App.warm), sans laisser au jeu le temps d'affiner quoi que ce soit. Dessins comptés, pas exécutés.
import { createRequire } from 'node:module';
import { serve } from './serve.mjs';
import { slot } from './studio.mjs';
import { dry } from './dry.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
await slot(); const server = await serve(), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errors = new Set();
try {
  for (const map of opt('maps', 'M001').split(',')) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); page.setDefaultTimeout(500000); await page.addInitScript(dry); page.on('pageerror', e => errors.add(String(e.stack ?? e).slice(0, 600))); page.on('console', m => { if (m.type() === 'error') errors.add(m.text().slice(0, 600)); });
    await page.goto(`${server.url}?manual&q=${opt('q', 1)}&seed=11&ratio=0.75`); await page.waitForFunction(() => window.siege?.mode === 'title');
    const r = await page.evaluate(async ([map, scale, n, bare]) => {
      const a = window.siege, S = a.stream, t0 = performance.now(), out = []; await a.start({ map, seed: 11, ...(scale && { scale }) }); if (!bare) await a.warm(a.config, a.game); const C = S.scenery, late = C ? (C.shades.length ? 'niveaux posés' : 'niveaux absents') + `, ${C.ready?.length ?? 0} lots en attente` : ''; const wait = (performance.now() - t0) / 1000, state = S.scenery?.state;
      a.setMode('shop'); const one = () => { S.frameStart(); a.advance(1 / 60); a.draw(1 / 60); return [S.last.calls, S.last.triangles]; }; out.push(['boutique', ...one()]); a.next?.(); a.consume(); a.setMode('fight'); a.ui.hide();
      const live = []; for (let i = 0; i < n; i++) { live.push(one()); await new Promise(f => setTimeout(f, 0)); } out.push(['combat 1', ...live[0]], ['combat 2', ...live[1]], ['pic', Math.max(...live.map(l => l[0])), Math.max(...live.map(l => l[1]))], ['fin', ...live.at(-1)]); return { late, wait, state, prepared: S.prepared, out };
    }, [map, opt('scale', null), +opt('images', 90), args.includes('--nu')]);
    console.log(map, `attente ${r.wait.toFixed(1)} s, préparation ${((r.prepared ?? 0) / 1000).toFixed(1)} s, décor ${r.state}, ${r.late}`); for (const [k, c, t] of r.out) console.log('  ', k.padEnd(10), `${c} appels`, `${(t / 1e6).toFixed(2)} M triangles`); await page.close();
  }
  console.log(errors.size ? [...errors].join('\n') : 'aucune erreur');
} finally { await browser.close(); await server.close?.(); }
process.exit(errors.size ? 1 : 0);
