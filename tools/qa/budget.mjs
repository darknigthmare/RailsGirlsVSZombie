// Budget de dessin, carte par carte, en combat : node tools/qa/budget.mjs [--q 1] [--maps M001,M007,M009,M014,M018] [--foes 12] [--boss] [--frames 24] [--detail 12] [--bodies] [--each : image par image, tuiles d’ombre refaites] [--out f.json] [--shots dossier] [--strict] [--scale grand]
// Chaque appel et chaque triangle est attribué à une passe (image, reflet, ombres…) et à une famille (décor, infectés, plateforme…). Les dessins sont comptés mais pas exécutés, sauf pour les vues demandées par --shots.
// En --scale grand, la mesure se fait après 28 s de vraie bataille, foule et cadavres compris.
// Une ligne « charge » s'ajoute sur la première carte : 40 infectés et un boss. Sort 1 si BUDGET (src/render/stream/limits.js) est dépassé avec --strict. JEU=<dossier> mesure une version déjà compilée.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { serve } from './serve.mjs';
import { slot } from './studio.mjs';
import { dry } from './dry.mjs';
import { BUDGET } from '../../src/render/stream/limits.js';

const { chromium } = createRequire(import.meta.url)('playwright'), args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; }, has = k => args.includes('--' + k);
const q = +opt('q', 1), maps = opt('maps', 'M001,M007,M009,M014,M018').split(','), foes = +opt('foes', 12), frames = +opt('frames', 24), detail = +opt('detail', 0), shots = opt('shots', null), out = opt('out', null), views = opt('views', maps.slice(0, 2).join()).split(',');
await slot(); const server = await serve(), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = new Set(); page.setDefaultTimeout(900000); await page.addInitScript(dry);
// Même hasard à chaque passage : deux mesures se comparent.
await page.addInitScript(`{ let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; window.reseed = () => { s = 7; }; }`);
page.on('pageerror', e => errors.add(String(e.stack ?? e).slice(0, 700))); page.on('console', m => { if (m.type() === 'error') errors.add(m.text().slice(0, 700)); });
const setup = () => {
  const a = window.siege, S = a.stream, r = a.renderer, wait = ms => new Promise(f => setTimeout(f, ms)), tally = window.tally = { on: false, rows: new Map() }, draw = r.renderBufferDirect;
  const family = o => { if (o.rigs) return o.rigs === S.gear ? 'équipages' : 'décor'; if (o.name === 'ombre du décor') return 'décor'; const H = new Set([...a.horde.live.values()].map(e => e.holder)), C = new Set(a.horde.corpses.map(e => e.holder)), root = a.world.root ?? a.world.group; for (let p = o; p; p = p.parent) { if (p === a.pilot.root) return 'héroïne'; if (p === a.carrier) return 'plateforme'; if (H.has(p)) return 'infectés'; if (C.has(p)) return 'cadavres'; if (p === root) return 'décor'; if ([...a.gens.items.values()].some(i => i.group === p)) return 'générateurs'; } return o.name === 'imposteurs' ? 'imposteurs' : 'effets'; };
  const mirrors = () => { const w = a.world; return new Set([w.ground?.mirror, ...(w.waters ?? []).map(x => x.mirror), w.water?.mirror].filter(Boolean)); };
  r.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
    const i = r.info.render, c = i.calls, t = i.triangles; draw.call(this, camera, scene, geometry, material, object, group); if (!tally.on) return; const target = r.getRenderTarget(), sh = a.sun.shadow;
    const pass = target && target === sh.map ? `ombres ${sh.cams ? sh.cams.indexOf(camera) : 0}` : tally.mirrors.has(target) ? 'reflet' : target === a.post.target ? 'image' : target?.isWebGLCubeRenderTarget ? 'sonde' : 'finitions', fam = pass === 'finitions' ? '' : family(object);
    const kind = object.isBatchedMesh ? 'lot' : object.isInstancedMesh ? 'série' : object.isSkinnedMesh ? 'corps' : object.isPoints ? 'points' : 'seul', k = [pass, fam, kind, material.name || object.name || object.material?.userData?.key || object.material?.type || ''].join('|'), e = tally.rows.get(k) ?? [0, 0]; e[0] += i.calls - c; e[1] += i.triangles - t; tally.rows.set(k, e);
  };
  window.scene = async (map, count, boss) => {
    window.dry = true; a.home(); await a.start({ map, seed: 11, ...(window.scale && { scale: window.scale }) }); const g = a.game; g.phase = 'shop'; g.day = 4; g.nextWeather = 'MET04'; a.next(); a.setSky(5, 'MET04', true); g.queue = []; for (const x of g.gens) x.hp = x.max = 1e9; g.pilot.hp = g.pilot.max = 1e9; if (boss) g.startBoss();
    const ids = ['Z001', 'Z002', 'Z021', 'Z022'], cols = 8; for (let i = 0; i < count; i++) { const f = g.spawn(ids[i % 4], (i % cols - (cols - 1) / 2) * 2.4, -7 - Math.floor(i / cols) * 6 - (i % 3)); if (f) f.hp = f.max = 1e9; } if (g.grand) { // vraie bataille : la foule du jour marche depuis 28 secondes, des dizaines d'infectés sont au pied du mur
      for (const f of g.foes.splice(0)) f.gone = true; if (!boss) { a.setMode('fight'); for (let t = 0; t < 28; t += 0.05) { a.advance(0.05); if (Math.round(t * 20) % 40 === 0) { for (const f of g.foes.filter(f => !f.boss).slice(-3)) g.hurt(f, 1e6, { zone: 'torso' }); await wait(0); } } } }
    a.consume(); a.setMode('fight'); a.ui.hide(); await S.settled;
    window.wantPhotos = [...ids, ...new Set([...g.foes].map(f => f.id))];
    // Tout ce qui s'affine en arrière-plan doit être arrivé : corps complets, niveaux de détail, sondes.
    window.reseed(); const one = () => { S.frameStart(); a.advance(1 / 60); a.draw(1 / 60); }; for (let i = 0, calm = 0; i < 900 && calm < 12; i++) { if (i < 20 || i % 8 === 0) one(); else { a.horde.step(); S.work.run(30); S.scenery?.sync(); } await wait(S.pool.busy ? 15 : 0); calm = i > 24 && !S.pool.busy && !S.scenery?.ready?.length && !a.horde.job && !a.horde.queue.length ? calm + 1 : 0; }
    // Portraits des infectés, comme prepare() les fait avant une vraie partie.
    for (const id of new Set(window.wantPhotos)) if (id[0] === 'Z') { const had = []; for (let v = 0; v < 4; v++) { const e = S.sample?.(id, v, had); if (!e) break; had.push(e); } for (const e of had) a.horde.release(e); }
    const shots = S.photos?.([...new Set(window.wantPhotos)].filter(id => id[0] === 'Z')) ?? []; let on = shots.length > 0; Promise.allSettled(shots).then(() => { on = false; }); while (on) { S.work.run(30); await wait(0); } for (let i = 0; i < 40; i++) { one(); await wait(0); }
  };
  window.count = async n => { const a = window.siege, S = a.stream, all = []; tally.rows.clear(); tally.mirrors = mirrors(); tally.on = true; for (let i = 0; i < n; i++) { S.frameStart(); a.advance(1 / 60); a.draw(1 / 60); all.push([S.last.calls, S.last.triangles, a.sun.shadow.due?.slice() ?? [], a.sun.shadow.rest?.triangles ?? 0, a.sun.shadow.end?.triangles ?? 0, (a.sun.shadow.cost ?? []).map(c => c?.triangles ?? 0), a.sun.shadow.late?.slice() ?? []]); await wait(0); } tally.on = false; const rows = [...tally.rows].map(([k, v]) => [k, v[0] / n, v[1] / n]), mean = i => all.reduce((s, x) => s + x[i], 0) / n; return { calls: mean(0), triangles: mean(1), callsMax: Math.max(...all.map(x => x[0])), trianglesMax: Math.max(...all.map(x => x[1])), foes: { ...S.foes.stats }, rows, all }; };
};
// Vue comparable : tout est vraiment dessiné. Ciel, sondes et ombres se posent d'abord dans une petite fenêtre, puis quelques images à la bonne taille. La scène repart du même état.
const picture = async (name, map, n, boss) => {
  mkdirSync(shots, { recursive: true }); await page.evaluate(([m, n, b]) => window.scene(m, n, b), [map, n, boss]); const size = page.viewportSize(), play = k => page.evaluate(async k => { const a = window.siege; window.dry = false; for (let i = 0; i < k; i++) { a.stream.frameStart(); a.draw(1 / 60); await new Promise(f => setTimeout(f, 0)); } a.renderer.getContext().finish(); }, k);
  await page.setViewportSize({ width: 256, height: 144 }); await page.evaluate(() => { window.dry = false; window.siege.setSky(5, 'MET04', true); }); for (let i = 0; i < +opt('settle', 70); i += 5) await play(5); await page.setViewportSize(size); await play(5);
  const png = await page.evaluate(() => { const a = window.siege; a.stream.frameStart(); a.draw(1 / 60); const s = a.renderer.domElement.toDataURL('image/jpeg', 0.93); window.dry = true; return s; }); writeFileSync(`${shots}/${name}.jpg`, Buffer.from(png.split(',')[1], 'base64')); console.log('   vue      ', `${shots}/${name}.jpg`);
};
const num = v => (v >= 1e4 ? (v / 1e6).toFixed(2) + ' M' : v.toFixed(0)), report = {}, limit = BUDGET[Math.min(BUDGET.length - 1, q)]; let bad = 0;
const group = (rows, f) => { const m = new Map(); for (const [k, c, t] of rows) { const g = f(k.split('|')), e = m.get(g) ?? [0, 0]; e[0] += c; e[1] += t; m.set(g, e); } return [...m].sort((a, b) => b[1][0] - a[1][0]); }, line = l => l.map(([k, [c, t]]) => `${k} ${num(c)}/${num(t)}`).join('   ');
try {
  await page.goto(`${server.url}?manual&q=${q}&seed=11&ratio=${opt('ratio', '0.75')}`); await page.waitForFunction(() => window.siege?.mode === 'title'); await page.evaluate(setup); await page.evaluate(k => { window.scale = k; }, opt('scale', null));
  for (const [name, map, n, boss] of [...maps.map(m => [m, m, foes, false]), ...(has('boss') ? [[`${maps[0]} charge`, maps[0], 40, true]] : [])]) {
    await page.evaluate(([m, n, b]) => window.scene(m, n, b), [map, n, boss]); const r = report[name] = await page.evaluate(n => window.count(n), frames), over = r.calls > limit.calls || r.triangles > limit.triangles; bad += over;
    console.log(`${name.padEnd(12)} appels ${num(r.calls)} (max ${r.callsMax})   triangles ${num(r.triangles)} (max ${num(r.trianglesMax)})   ${over ? 'AU-DELÀ' : 'dans le budget'} ${limit.calls} / ${num(limit.triangles)}`);
    console.log('   passes   ', line(group(r.rows, k => k[0]))); console.log('   familles ', line(group(r.rows, k => k[1] || 'finitions'))); if (detail) for (const by of [1, 2]) console.log(by === 1 ? '   appels   ' : '   triangles', [...r.rows].sort((a, b) => b[by] - a[by]).slice(0, detail).map(([k, c, t]) => `${k} ${num(c)}/${num(t)}`).join('\n             '));
    if (has('each')) console.log('   images   ', r.all.map(([c, t, due, rest, end, cost, late]) => `${c}/${num(t)} tuiles ${due.join('') || '-'} avant ${num(end)} prévu ensuite ${num(rest)} réel ${num(t - end)} prix ${cost.map(num).join(' ')} remises ${late.join('') || '-'}`).join('\n             '));
    if (has('bodies')) console.log('   corps    ', (await page.evaluate(() => { const a = window.siege, n = new Map(); for (const e of [...a.horde.live.values(), ...a.horde.corpses]) { const m = e.mesh, k = [e.key, e.foe?.boss ? 'boss' : a.horde.corpses.includes(e) ? 'mort' : 'vif', 'niveau ' + (e.st?.level ?? '?'), e.s?.draft ? 'provisoire' : '', a.stream.foes.impostors?.slots.has(e.key) ? 'photo' : 'sans photo', e.st?.far > 0.5 ? 'carte' : 'maillage', m?.geometry?.index ? m.geometry.index.count / 3 + ' tri' : '?'].join(' '), q = n.get(k) ?? [0, 1e9, 0]; q[0]++; q[1] = Math.min(q[1], e.st?.px ?? 0); q[2] = Math.max(q[2], e.st?.px ?? 0); n.set(k, q); } return [...n].sort((x, y) => y[1][0] - x[1][0]).map(([k, q]) => `${q[0]} × ${k}, ${q[1].toFixed(0)}–${q[2].toFixed(0)} px`); })).join('\n             '));
    if (shots && views.includes(name)) await picture(name, map, n, boss);
    if (out) writeFileSync(out, JSON.stringify(report));
  }
} catch (e) { console.error(String(e.stack ?? e).slice(0, 1200)); bad++; }
if (errors.size) console.log([...errors].slice(0, 5).join('\n---\n')); await browser.close(); await server.close(); process.exit(errors.size || (bad && has('strict')) ? 1 : 0);
