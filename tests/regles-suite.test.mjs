// Suite des règles : ce qui restait imparfait. Journal plein, défis à armes égales, réparation interdite, records en deux langues, reprise.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { prepareConfig } from '../src/sim/modes/index.js';
import { duoOf } from '../src/sim/duos.js';
import { onSale, placement } from '../src/sim/generators.js';
import { stallCount } from '../src/sim/shop.js';
import { Profile } from '../src/meta/profile.js';
import { siegeConfig } from '../src/meta/economy.js';
import * as economy from '../src/meta/economy.js';
import * as missions from '../src/meta/missions.js';
import { live, prepare, provide } from '../src/ui/meta.js';
import { defaults } from '../src/ui/settings.js';
import { SCREENS } from '../src/ui/screens/index.js';
import { Journal, replay } from '../src/ui/journal.js';
import { recordName } from '../src/ui/records.js';
import { setLang, t } from '../src/ui/text.js';

provide('economy', economy); provide('missions', missions);
const flat = v => (v?.raw ?? String(v)).replace(/<[^>]+>/g, ' ').replace(/&#39;/g, '’').replace(/[ \n]+/g, ' ');
const uiOf = (game, more = {}) => ({ stack: [1], app: { game, profile: new Profile(), options: defaults(), controls: { device: 'touch', key: () => '' }, ...more } });

test('journal plein : la dernière sauvegarde reste, et le texte le dit', () => {
  const source = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8').match(/^ {2}store\(\) \{(.*)\}$/m)[1], saved = new Map([['run', 'avant']]);
  const store = new Function('write', 'RUN', 'bible', source).bind({ game: { phase: 'combat', hero: 'Ashley' }, journal: { full: true, text: () => 'après' }, config: { map: 'M001', mode: 'MODE003' }, get tooLong() { return this.flag; }, set tooLong(v) { this.flag = v; saved.set('long', v); } });
  store((k, v) => { if (v === null) saved.delete(k); else saved.set(k, v); return true; }, 'run', bible); assert.equal(saved.get('run'), 'avant'); assert.equal(saved.get('long'), true);
  const s = new Siege({}); s.startDay(); assert.match(flat(SCREENS.pause.view(uiOf(s, { tooLong: true }))), /reprendra à sa dernière sauvegarde/);
});
test('MODE009 et MODE010 : boutique, arsenal et partenaire ne dépendent pas de la joueuse', () => {
  const rich = new Profile(), poor = new Profile(), mates = new Set(), date = i => new Date(Date.UTC(2030, 0, 1 + i)).toISOString().slice(0, 10); Object.assign(rich.data, { shopLevel: 10, favorite: 'Tir' }); for (const c of Object.values(rich.data.heroes)) c.level = 50; rich.data.research.RS01 = { done: true };
  const wants = { arsenal: ['W101'], partner: 'Freya', support: 'repair', superVariant: 'puissance', copy: 'Yuki', profile: 'Assaut', weapon: 'W060', secondWeapon: 'W030', platform: 'T005', mounts: 3 }, look = (p, c) => { const s = new Siege(live(p, prepare(p, prepareConfig(c)))); s.startDay(); s.left = 0; s.foes = []; s.queue = []; s.step(STEP, {}); return { partner: s.partner, duo: duoOf(s)?.id ?? null, support: s.support, copy: s.config.copy, stalls: s.stalls.map(o => [o.kind, o.item, o.price]), n: stallCount(s), reroll: s.rerollPrice, offers: s.offers.map(o => o.id), damage: s.sum('damage'), hp: s.pilot.max, credits: s.credits }; };
  for (const mode of ['MODE009', 'MODE010']) for (let i = 0; i < 21; i++) { const c = { mode, date: date(i * 7) }, a = look(poor, c); assert.deepEqual(look(rich, { ...c, ...wants, seed: 9 }), a, c.date); assert.ok(a.partner && a.duo, c.date); assert.equal(a.n, 4); mates.add(a.partner); }
  assert.ok(mates.size > 5); assert.ok(siegeConfig(rich, { mode: 'MODE001' }).shopLevel === 10); assert.match(flat(SCREENS.modes.view(uiOf(null), { id: 'MODE009' })), /Partenaire/);
});
test('Hardcore : Repair Nexus n’est ni montré ni vendu, les autres le restent', () => {
  for (const mode of ['MODE001', 'MODE007']) {
    const s = new Siege({ mode }), slot = s.freeSlots()[0] ?? 0, sold = mode === 'MODE001'; s.credits = 9999; if (!s.freeSlots().length) s.gens.pop(); const at = s.freeSlots()[0]; assert.equal(onSale(s, 'GEN06'), sold, mode); assert.equal(onSale(s, 'GEN05'), true); assert.equal(onSale(s, 'GEN12'), false);
    assert.equal(/Repair Nexus/.test(flat(SCREENS.shop.view(uiOf(s), {}))), sold, mode); assert.equal(s.build('GEN06', at), sold); assert.equal(s.credits === 9999, !sold); if (!sold) assert.match(placement(s, 'GEN06', at).reason, /Réparation interdite/); assert.ok(slot >= 0);
  }
});
test('records : le bilan les nomme dans la langue du jeu', () => {
  const p = new Profile(), out = c => { const s = new Siege(c); s.startDay(); s.time = s.bossTime = 200; if (s.rush) s.rush.time = 200; s.startBoss?.('B001'); s.bossTime = 100; s.stats.shots = 90; s.stats.hits = 60; s.stats.kills = 9; s.stats.bestCombo = 8; s.win(); return [s, p.finish(s)]; };
  const all = [out({}), out({ mode: 'MODE005', series: 5 }), out({ mode: 'MODE009', date: '2030-05-14' }), out({ mission: { id: 'MIS001' } }), out({ chapter: 3 }), out({ scale: 'grand', map: 'M001' })], ids = new Set(all.flatMap(([, g]) => g.records.map(r => r.id)));
  for (const k of ['precision', 'boss:B001', 'MODE005:0:s5:reseau', 'CHAPITRE:3:0:temps']) assert.ok(ids.has(k), k);
  for (const [, g] of all) for (const r of g.records) if (!/MODE009|precision|MISSION/.test(r.id)) assert.equal(recordName(r.id).toLowerCase(), r.label.toLowerCase().replace('crise ', ''), r.id);
  try { setLang('en'); for (const [s, g] of all) { const page = flat(SCREENS.result.view(uiOf(s), { gain: g })); for (const r of g.records) assert.ok(page.includes(recordName(r.id)), r.id); } for (const id of ids) assert.doesNotMatch(recordName(id), /Temps|Jours|Générateurs|crise|Série|Chapitre|Siège|Éliminations|Meilleur|undefined|records\./, id); assert.match(recordName('MODE001:I:temps:aide'), /assist/i); } finally { setLang('fr'); }
});
test('reprise : l’avancée suit le temps de jeu, monte sans reculer et nomme la journée', async () => {
  const c = { seed: 4 }, g = new Siege(structuredClone(c)), j = new Journal(c), act = (n, ...a) => { g[n](...a); j.act(n, ...a); }; act('startDay'); for (let i = 0; i < 9000; i++) g.step(STEP, j.step({ fire: i % 80 < 40, aim: { o: { x: 0, y: 3, z: 8 }, d: { x: Math.sin(i / 50) * 0.3, y: -0.08, z: -0.95 } } }));
  const seen = [], real = performance.now, text = j.text(g); let now = 0; performance.now = () => (now += 101); try { await replay(text, k => new Siege(structuredClone(k)), STEP, (v, at) => { seen.push([v, at.day, at.days]); }); } finally { performance.now = real; }
  assert.ok(seen.length > 50); seen.forEach(([v, day, days], i) => { assert.ok(v >= 0 && v <= 1); if (i) assert.ok(v >= seen[i - 1][0] && v - seen[i - 1][0] < 0.1); assert.ok(day <= days); }); assert.ok(seen.at(-1)[0] > 0.9); assert.ok(t('load.replay').length > 5);
});
