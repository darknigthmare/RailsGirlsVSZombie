// Annonces des cartes : chacune a son anglais, son ton, et passe à l'écran, au son ou dans la boutique. Une annonce ajoutée sans cela casse ces tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { STREETS } from '../src/sim/maps/M004.js';
import { BLOCKS } from '../src/sim/maps/M005.js';
import { fxSpec, SAME } from '../src/audio/effects.js';
import { PLAN, announcement, keyOf } from '../src/game/announce.js';
import { english } from '../src/ui/text.js';
import { seatView } from '../src/sim/modes/seats.js';
import { Hud } from '../src/ui/hud.js';

await english();
const { word } = await import('../src/ui/text/en/tables.js');
const dir = new URL('../src/sim/maps/', import.meta.url), sources = Object.fromEntries(readdirSync(dir).filter(f => f.endsWith('.js') && !/^(common|tools)/.test(f)).map(f => [f.slice(0, -3), readFileSync(new URL(f, dir), 'utf8').replace(/^\s*\/\/.*$/gm, '')]));
// Le contenu d'un appel say( … ), parenthèses équilibrées.
const calls = src => [...src.matchAll(/\bsay\(/g)].map(m => { let i = m.index + 4, n = 1; while (n && i < src.length) { const c = src[i++]; n += c === '(' ? 1 : c === ')' ? -1 : 0; } return src.slice(m.index + 4, i - 1); });
const ALL = Object.entries(sources).flatMap(([file, src]) => calls(src).map(args => ({ file, args })));
const expand = s => { const by = s.includes('STREETS') || s.includes('m.') ? STREETS : BLOCKS; return s.includes('${') ? by.map(o => s.replace(/\$\{[^}]*?\.(name|side)\}/g, (_, k) => o[k])) : [s]; };
const strings = args => [...args.matchAll(/'([^']*)'|`([^`]*)`/g)].map(m => m[1] ?? m[2]).filter(s => /^[A-ZÀ-Ý]/.test(s) && / |^[A-ZÀ-Ý]/.test(s)).flatMap(expand);

test('Chaque texte écrit dans un appel say() d’une carte a son anglais', () => {
  assert.ok(ALL.length > 50, `${ALL.length} appels`); const texts = [...new Set(ALL.flatMap(c => strings(c.args)))]; assert.ok(texts.length > 60, `${texts.length} textes`);
  assert.deepEqual(texts.filter(t => !word(t.replace(/^Lame par $/, 'Lame par l’est'))), []);
  for (const side of ['l’ouest', 'l’est']) assert.ok(word('Lame par ' + side));
});

test('Chaque genre d’annonce a sa ligne dans PLAN, et chaque ligne un son qui existe', () => {
  const kinds = ALL.map(c => [c.file, c.args.match(/^\w+,\s*'(\w+)'/)?.[1]]).filter(([f, k]) => k || f !== 'M020'); assert.deepEqual(kinds.filter(([, k]) => !(k in PLAN)), []);
  for (const k of ['blackout', 'flood', 'turrets', 'freeze']) assert.ok(k in PLAN && sources.M020.includes(`what: '${k}'`));
  for (const [k, [tone, , sound]] of Object.entries(PLAN)) { assert.ok(['danger', 'info', 'muet'].includes(tone), k); if (sound) assert.ok(/^(foe|boss):/.test(sound) || fxSpec(SAME[sound] ?? sound) || SAME[sound], `${k} : ${sound}`); }
  for (const s of ['warn', 'type']) assert.ok(fxSpec(s));
});

// Joue une journée, en tirant sur tout ce qui se commande, et garde les annonces avec ce qui les accompagne.
const seen = new Set();
function play(map, day, more = {}, viewer = 0) {
  const s = new Siege({ map, seed: 11, ...more }), out = []; s.viewer = viewer; s.hurtPilot = () => {}; s.hurtGen = () => {}; s.day = day; s.startDay?.(); let next = 6;
  const take = () => { const list = s.drain(); list.forEach((e, i) => { if (e.type === 'map') out.push({ e, phase: s.phase, told: [i - 1, i + 1].some(j => list[j]?.type === 'telegraph') }); }); };
  take(); for (let t = 0; t < 46 && s.phase === 'combat'; t += STEP) { s.step(STEP, {}); if (t > next) { next += 5; for (const p of [...s.props]) if (p.kind !== 'civil' && p.hp) s.hitProp(p, 1e4); } take(); }
  s.left = 0.01; s.foes = []; s.queue = []; for (let i = 0; i < 5; i++) { s.step(STEP, {}); take(); } return { s, out };
}
for (const map of Object.keys(bible.maps)) test(`${map} : ce qui est annoncé est montré`, () => {
  for (const day of [1, 3]) for (const { e, phase, told } of play(map, day).out) {
    const k = keyOf(e); assert.equal(e.map, map); assert.ok(k in PLAN, `${map} ${k}`); seen.add(k); if (!['combat', 'boss'].includes(phase)) continue;
    const n = announcement(e, { phase }), silent = PLAN[k][0] === 'muet' || k === 'panne' && !n.title; assert.equal(!n.title, silent, `${map} ${k} : « ${n.title} »`); for (const text of [n.title, n.text].filter(Boolean)) assert.ok(word(text), `anglais : ${text}`);
    // « déjà signalé » dit vrai : la carte envoie bien un telegraph à la suite, et une annonce de danger sans telegraph pose son propre repère.
    if (n.marked) assert.ok(told, `${map} ${k} sans telegraph`); if (n.placed && n.danger && !n.marked) assert.ok(!told, `${map} ${k} : deux repères`); if (n.title && !n.marked) assert.ok(n.sound, `${map} ${k} sans son`);
  }
});
test('La partie jouée fait entendre la plupart des genres d’annonce', () => assert.ok(seen.size > Object.keys(PLAN).length * 0.7, `${seen.size} : manquent ${Object.keys(PLAN).filter(k => !seen.has(k))}`));
test('Grand Siège : le rempart remplace la mécanique de la carte ; ses propres avis ont leur anglais et leur place à l’écran', () => {
  const index = readFileSync(new URL('../src/sim/grand/index.js', import.meta.url), 'utf8'), texts = [...index.matchAll(/this\.say\(([^;]*?)\);/g)].flatMap(m => strings(m[1])); assert.ok(texts.length >= 8, String(texts)); assert.deepEqual(texts.filter(t => !word(t)), []);
  for (const map of ['M001', 'M009', 'M019']) { const s = new Siege({ map, seed: 11, scale: 'grand' }), all = []; s.hurtPilot = s.hurtGen = () => {}; s.day = 3; s.startDay(); for (let t = 0; t < 40; t += STEP) { s.step(STEP, {}); all.push(...s.drain()); }
    // Le jour où une carte garde sa mécanique sur le rempart, ses annonces passent par le même chemin que les autres.
    assert.ok(all.some(e => e.type === 'notice')); for (const e of all) { if (e.type === 'notice') assert.ok(word(e.text), e.text); if (e.type === 'map') assert.ok(keyOf(e) in PLAN); } }
});
test('Une annonce n’est dite qu’une fois : effets de events.js sans texte ni son, son par audio.js', () => {
  const src = readFileSync(new URL('../src/game/events.js', import.meta.url), 'utf8'), body = src.match(/, map\(a, e\) \{(.*?)\/\*/)[1]; assert.doesNotMatch(body, /\bsay\(|\bplay\(/);
});
test('Coopération : les deux sièges reçoivent les mêmes annonces', () => {
  for (const map of ['M001', 'M009', 'M019']) { const of = viewer => play(map, 3, { mode: 'MODE011', second: { hero: 'Jillian', weapon: 'W033', platform: 'T001' } }, viewer).out.map(o => `${keyOf(o.e)} ${o.e.title || o.e.text}`), host = of(0); assert.ok(map === 'M001' || host.length > 2, map); assert.deepEqual(of(1), host); }
  const g = new Siege({ map: 'M002', seed: 1, mode: 'MODE011', second: { hero: 'Jillian', weapon: 'W033', platform: 'T001' } }); g.viewer = 1; g.startDay(); const v = seatView(g); assert.equal(v.phase, 'combat'); g.emit('map', { map: 'M002', kind: 'panne', title: 'Panne de courant' }); const got = v.drain().filter(e => e.type === 'map').at(-1); assert.ok(announcement(got, v)?.danger); });

const screen = (hud = 'full') => { const h = Object.create(Hud.prototype), log = []; Object.assign(h, { app: { options: { hud }, game: { phase: 'combat' } }, saidMap: new Map(), mapSounds: new Set(), waiting: null, clock: 0, sayLeft: 0, sayAge: 0, log, alert: a => log.push(['repère', a.level]), say(t, sub, s, d = false) { h.sayLeft = s; h.sayAge = 0; log.push([t, sub, d]); } }); return h; };
const E = (map, what, title, more) => ({ type: 'map', map, what, title, text: '', ...more }), run = (h, s) => { for (let i = 0; i < s * 60; i++) h.waited(1 / 60); };

test('À l’écran : un danger passe devant, une information attend, rien ne s’empile ni ne se répète', () => {
  const h = screen(); h.announce(E('M019', 'thump', 'Le leurre vibre', { x: 1, z: -20 })); h.announce(E('M019', 'heap', 'La voie s’ensable', { x: 4, z: 0 })); h.announce(E('M019', 'sink', '')); run(h, 0.1);
  assert.deepEqual(h.log, [['repère', 'warn'], ['repère', 'danger'], ['La voie s’ensable', '', true]]); h.log.length = 0;
  for (let i = 0; i < 20; i++) h.announce(E('M019', 'heap', 'La voie s’ensable', { x: 4, z: 0 })); run(h, 4); assert.deepEqual(h.log, []);
  // Un message est en cours : le danger le coupe après une seconde, l'information attend la fin.
  h.say('Jour 2', '', 3); h.log.length = 0; h.announce(E('M015', 'civilSaved', 'Habitant à l’abri : +60 crédits')); run(h, 2.8); assert.equal(h.log.length, 0); run(h, 0.4); assert.equal(h.log.length, 1);
  h.say('Jour 3', '', 3); h.log.length = 0; h.announce(E('M009', 'flood', 'L’eau monte', { x: 0, z: -38 })); run(h, 0.8); assert.equal(h.log.length, 0); run(h, 0.4); assert.deepEqual(h.log, [['L’eau monte', '', true]]);
});
test('Affichage minimal : seuls les dangers ; affichage réduit : pas de détail pour une information', () => {
  const a = screen('minimal'); a.announce(E('M015', 'bell', 'Tout le monde à l’abri')); a.announce(E('M011', 'heat', 'Réacteur en surcharge : abaissez les barres')); run(a, 3); assert.equal(a.log.length, 1);
  const b = screen('reduced'); b.announce({ map: 'M005', kind: 'cellules', title: 'Quartier est verrouillé', text: 'Vingt-deux secondes.' }); run(b, 0.1); assert.deepEqual(b.log, [['Quartier est verrouillé', '', false]]);
});
test('Le soir, la façade de M001 se dit dans la boutique, pas deux fois', () => {
  const { s, out } = play('M001', 8), last = out.filter(o => /va céder/.test(o.e.title)); assert.equal(last.length, 1); assert.ok(word(s.decor.notice)); assert.equal(announcement(last[0].e, { phase: last[0].phase }), null);
  assert.match(readFileSync(new URL('../src/ui/screens/evening.js', import.meta.url), 'utf8'), /class="tomorrow">.*decor\?\.notice/);
  for (const [f, src] of Object.entries(sources)) for (const m of src.matchAll(/decor\.notice = '([^']+)'/g)) assert.ok(word(m[1]), f);
});
test('Un avis ordinaire n’efface pas un danger affiché depuis moins d’une seconde', () => {
  const node = { classList: { toggle() {}, add() {}, remove() {} }, innerHTML: '' }, h = Object.assign(Object.create(Hud.prototype), { app: { options: { hud: 'reduced' }, game: { phase: 'combat' } }, el: { 'h-say': node }, saidMap: new Map(), mapSounds: new Set(), waiting: null, clock: 0, sayLeft: 0, sayAge: 0, alert() {} }), on = s => assert.ok(node.innerHTML.includes(s), `${s} : ${node.innerHTML}`);
  try {
    h.announce(E('M009', 'flood', 'L’eau monte', { x: 0, z: -38 })); run(h, 0.1); on('L’eau monte');
    h.say('Rail bloqué', 'Tirez sur l’épave', 1.6); on('L’eau monte'); run(h, 1.5); on('L’eau monte'); run(h, 1); on('Rail bloqué'); on('Tirez sur l’épave');
    // Un danger qui attend garde sa place ; après une seconde, un avis ordinaire passe comme avant.
    h.say('Zone', '', 2, true); h.announce(E('M019', 'heap', 'La voie s’ensable')); h.say('Objectif', '', 1.6); assert.equal(h.waiting.title, 'La voie s’ensable'); run(h, 1.1); on('La voie s’ensable'); run(h, 1.1); h.say('Objectif', '', 1.6); on('Objectif');
  } finally { clearTimeout(h.sayT); }
});
