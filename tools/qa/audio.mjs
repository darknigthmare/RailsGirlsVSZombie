// Banc d'essai du son dans Chromium. Usage : node tools/qa/audio.mjs [dossier de sortie] [mix|combat] (les deux sans second argument). SEULEMENT='regex' ne mixe que ces clés.
// 1. mixe hors ligne armes, signaux et pistes à travers le vrai moteur et mesure la sortie ; 2. joue 60 s de combat en temps réel et compte les nœuds vivants. Personne n'écoute : ce sont des mesures.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { slot } from './studio.mjs';

const { chromium } = createRequire(import.meta.url)('playwright'), out = process.argv[2] ?? 'captures/audio', part = process.argv[3]; mkdirSync(out, { recursive: true });
await slot(); const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'error' }); await server.listen(); const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); else if (/^mesuré/.test(m.text())) process.stderr.write(m.text() + '\n'); });
await page.route('**/banc-audio', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Banc audio</title>' })); await page.goto(base + 'banc-audio');

if (part !== 'combat') {
const report = await page.evaluate(async only => {
  const [{ Sound }, { bible }, { TRACKS, FINALES, FETES }, { loops }, { measure, closest }, { MATTERS }] = await Promise.all(['/src/audio/audio.js', '/src/sim/core.js', '/src/audio/tracks.js', '/src/audio/weapons.js', '/tools/qa/measure.mjs', '/src/audio/matter.js'].map(u => import(/* @vite-ignore */ u))), rows = [];
  // Rend « seconds » secondes du moteur complet ; act(sound, t) est appelé tous les 50 ms.
  async function mix(key, seconds, act, volume = {}) {
    if (only && !new RegExp(only).test(key)) return { key, m: { key, skip: true } };
    const c = new OfflineAudioContext(2, Math.ceil(seconds * 44100), 44100), s = new Sound(); Object.assign(s.volume, { music: 0, ambience: 0 }, volume); s.start({ context: c, worker: false, quality: 1 }); s.bank.queue = []; for (let t = 0, i = 0; t < seconds - 0.05; t += 0.05, i++) c.suspend(t).then(() => { act(s, i); c.resume(); });
    const b = await c.startRendering(), m = measure([b.getChannelData(0), b.getChannelData(1)], 44100, 12); console.log('mesuré ' + key); rows.push({ key, ...m, print: undefined, total: undefined }); s.bank.dispose(); return { key, m };
  }
  const groups = {}, put = (g, r) => (groups[g] ??= []).push(...(r.m.skip ? [] : [r]));
  for (const id of Object.keys(bible.weapons)) put('armes', await mix(id, 1.6, (s, i) => { if (i === 1 || (loops(id) && i < 14)) s.shot(id, 0, 0); }));
  for (const id of Object.keys(bible.infected)) put('signaux', await mix(id, 1.6, (s, i) => { if (i === 1) s.play(`foe:${id}:signal`, 2); }));
  for (const id of Object.keys(bible.bosses)) put('boss', await mix(id, 2.4, (s, i) => { if (i === 1) s.play(`boss:${id}:signal`, 0); }));
  for (const id of Object.keys(TRACKS)) put('pistes', await mix(id, 24, s => { if (!s.set) { s.set = true; for (const k of s.player.load(id)) s.bank.now(k); s.player.set(id); s.player.pressure = 5; } s.player.tick(); }, { music: 0.5 }));
  for (const id of [...Object.keys(FINALES), ...Object.keys(FETES)]) put('fins', await mix(id, 24, s => { if (!s.set) { s.set = true; for (const k of s.player.load(id)) s.bank.now(k); s.player.set(id); } s.player.tick(); }, { music: 0.5 }));
  for (const k of Object.keys(MATTERS)) put('matières', await mix('imp:' + k, 1.2, (s, i) => { if (i === 1) s.strike(k, 1, { z: -10 }); }));
  // Le pire moment : horde, rotative, explosions, alertes, orage et musique à fond.
  const brawl = (s, i) => { s.shot('W013', 1, i % 100); if (i % 4 === 0) s.play('explosion', (i % 9) - 4); if (i % 9 === 0) s.play('foe:Z021:signal', -4); if (i % 2) s.play('death', i % 7 - 3); s.update({ foes: 30, level: 3, rain: 1, wind: 1, mode: 'fight', map: 'M001', game: { phase: 'combat', day: 5, weapon: 'W013', weather: 'MET05', pilot: { x: 0, z: 0, yaw: 0 }, gens: [{ id: 'GEN01', slot: 0, hp: 20, max: 100, x: 2, z: -8 }], foes: [] } }); }, loud = { music: 1, ambience: 1, master: 1, sfx: 1, weapons: 1 }; put('mêlée', await mix('mêlée', 12, brawl, loud)); put('mêlée', await mix('mêlée, nuit', 12, brawl, { ...loud, night: true })); put('mêlée', await mix('mêlée, mono', 12, brawl, { ...loud, mono: true }));
  // Grand Siège : mêmes gestes au sol et depuis le rempart. Le tir garde sa force, la foule de la plaine recule, l'écho s'allonge.
  for (const up of [false, true]) { const g = { phase: 'combat', day: 3, lastDay: 10, left: 90, weapon: 'W101', pilot: { x: 0, y: up ? 16 : 0, z: 0, yaw: 0 }, gens: [], foes: Array.from({ length: 24 }, (_, i) => ({ id: 'Z001', hp: 0, hidden: true, x: i - 12, y: 0, z: up ? -60 : -14 })), ...(up && { grand: { sheet: { kind: 'rempart' }, crowd: Array(200) } }) }, ready = s => { if (!s.set) { s.set = true; for (const k of ['bed:horde', 'bed:hordeFar', 'w:W101:shot:0', 'w:W101:shot:1']) s.bank.now(k); s.bank.queue = []; } }, turn = s => { ready(s); s.update({ foes: 24, playing: true, mode: 'fight', map: 'M005', game: g }); };
    put('siège', await mix(`siège ${up ? 'haut' : 'sol'}, horde`, 5, turn)); put('siège', await mix(`siège ${up ? 'haut' : 'sol'}, tir`, 3, (s, i) => { ready(s); s.update({ foes: 0, playing: true, mode: 'fight', map: 'M005', game: { ...g, foes: [], grand: g.grand && { ...g.grand, crowd: [] } } }); if (i === 12) s.shot('W101', 0, 0); }, { foes: 0 })); }
  // Le mode nuit doit rapprocher un bruit faible d'un bruit fort.
  for (const night of [false, true]) for (const [k, act] of [['faible', (s, i) => { if (i === 1) s.play('foe:Z001:approach', 6, { z: -24, gain: 0.8 }); }], ['fort', (s, i) => { if (i === 1) s.play('explosion', 0); }]]) put('nuit', await mix(`écart ${k}${night ? ' nuit' : ''}`, 2, act, { night }));
  return { rows, near: Object.fromEntries(Object.entries(groups).filter(([, l]) => l.length > 1).map(([g, l]) => [g, closest(l, 5)])) };
}, process.env.SEULEMENT ?? '');
const span = l => `${Math.min(...l).toFixed(3)} à ${Math.max(...l).toFixed(3)}`; const kinds = { armes: r => /^W/.test(r.key), signaux: r => /^Z/.test(r.key), boss: r => /^B0\d\d$/.test(r.key), pistes: r => /^[MENR]\d|^B[01]\d$/.test(r.key) && r.seconds > 8, fins: r => /^[FP]0\d$/.test(r.key), matières: r => /^imp:/.test(r.key), mêlée: r => r.key === 'mêlée', siège: r => /^siège/.test(r.key), 'mêlée de nuit': r => r.key === 'mêlée, nuit', 'mêlée en mono': r => r.key === 'mêlée, mono' };
for (const [name, is] of Object.entries(kinds)) { const l = report.rows.filter(is); if (!l.length) continue; console.log(`${name} (${l.length}) : crête ${span(l.map(r => r.peak))}, niveau ${span(l.map(r => r.rms))}, durée ${span(l.map(r => r.seconds))} s, centre ${span(l.map(r => r.centre))} Hz, saturés ${l.filter(r => r.clip > 0).length}, invalides ${l.filter(r => r.bad).length}, muets ${l.filter(r => r.peak < 0.01).length}`); if (report.near[name]) console.log('   plus proches : ' + report.near[name].map(([d, a, b]) => `${a}~${b} ${d.toFixed(1)} dB`).join(', ')); }
const level = k => report.rows.find(r => r.key === k)?.rms; if (level('écart fort')) console.log(`écart fort/faible : ${(20 * Math.log10(level('écart fort') / level('écart faible'))).toFixed(1)} dB, de nuit ${(20 * Math.log10(level('écart fort nuit') / level('écart faible nuit'))).toFixed(1)} dB`);
writeFileSync(`${out}/mesures.json`, JSON.stringify(report, null, 1));
}
if (part !== 'mix') {

// Combat de 60 s en temps réel, avec le worker : les poignées audio du navigateur ne doivent pas s'accumuler.
const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable'); const handlers = async () => { await cdp.send('HeapProfiler.collectGarbage'); return Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.filter(m => /AudioHandlers|JSHeapUsedSize/.test(m.name)).map(m => [m.name, m.value])); };
await page.evaluate(async casque => {
  const { Sound } = await import(/* @vite-ignore */ '/src/audio/audio.js'), { bible } = await import(/* @vite-ignore */ '/src/sim/core.js'), s = window.sound = new Sound(), ids = Object.keys(bible.infected); s.volume.listen = casque ? 'headphones' : 'speakers'; s.start(); await s.c.resume(); let i = 0; s.slow = 0; s.cost = 0; s.frames = 0;
  const game = { phase: 'combat', day: 5, weapon: 'W009', weather: 'MET05', combo: 100, pilot: { x: 0, y: 0, z: 0, yaw: 0 }, gens: [0, 1, 2, 3].map(k => ({ id: 'GEN0' + (k + 1), slot: k, hp: 100, max: 100, x: k * 4 - 6, z: -8 })), foes: ids.slice(0, 30).map((id, k) => ({ id, hp: 50, x: k - 15, z: -8 - k })) }, weapons = ['W009', 'W001', 'W041', 'W029', 'W049'];
  s.loopTimer = setInterval(() => { const t = performance.now(); game.weapon = weapons[Math.floor(i / 150) % 5]; if (i % 3 === 0) s.shot(game.weapon, 1, i % 100); if (i % 6 === 0) s.play('flesh', 2); if (i % 15 === 0) s.play('death', -3); if (i % 31 === 0) s.play(`foe:${ids[i % 30]}:signal`, 5); if (i % 47 === 0) s.play('explosion', 0); i++; s.update({ foes: 30, level: 3, rain: 1, wind: 0.6, mode: 'fight', map: 'M001', game }); const d = performance.now() - t; s.cost += d; s.frames++; if (d > s.slow) s.slow = d; if (d > 8) s.late = (s.late ?? 0) + 1; }, 20);
}, !!process.env.CASQUE);
const series = [], length = Number(process.argv[4] ?? 60); for (let t = 0; t <= length; t += 10) { series.push({ t, ...(await handlers()), ...(await page.evaluate(() => { const { voices, peak, started, dropped, stolen, spared, bytes, music } = window.sound.stats(); return { voices, peak, started, dropped, stolen, spared, mo: Math.round(bytes / 1e6), music }; })) }); if (t < length) await page.waitForTimeout(10000); }
for (const r of series) console.log(JSON.stringify(r)); console.log('image audio :', JSON.stringify(await page.evaluate(() => { const s = window.sound; clearInterval(s.loopTimer); return { moyenne: +(s.cost / s.frames).toFixed(2), pire: +s.slow.toFixed(1), plusDe8ms: s.late ?? 0, images: s.frames, cuisson: +s.stats().slowest.toFixed(1) }; })));
await page.waitForTimeout(6000); console.log('repos', JSON.stringify(await handlers()), await page.evaluate(() => window.sound.voices)); await page.evaluate(() => { window.sound.dispose(); window.sound = null; }); await page.waitForTimeout(1500); console.log('après dispose', JSON.stringify(await handlers()));
}
console.log(errors.length ? 'ERREURS\n' + [...new Set(errors)].slice(0, 5).join('\n') : 'aucune erreur'); await browser.close(); await server.close(); process.exit(errors.length ? 1 : 0);
