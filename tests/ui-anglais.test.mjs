// L'anglais du catalogue : rien ne manque, rien ne reste en français, les nombres sont les mêmes, et le français revient à l'identique.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { CARDS, METRICS, textAt } from '../src/sim/cards.js';
import { MISSIONS } from '../src/meta/missions.js';
import { ARCHIVES } from '../src/meta/archives.js';
import { sourcesOf } from '../src/meta/catalog.js';
import { TEXT, setLang, english, say } from '../src/ui/text.js';

await english();
const { PAIRS } = await import('../src/ui/text/en/tables.js');
const LETTERS = /[àâäçèêëîïôöùûÀÇÈÊÎÔœŒ’«»]|[\p{L}\d»] [:;!?%](?:\s|$)/u, WORDS = /\b(?:le|la|les|des|une|et|est|dans|pour|avec|sur|du|qui|que|vous|nous|dégâts|générateurs?|infectés|chaque|plus de|au|aux|par jour|ou)\b/i;
export const french = s => LETTERS.test(s) || WORDS.test(s);
const where = p => `${p.table} ${p.id} ${p.path}`, list = a => a.slice(0, 12).join('\n');
const numbers = s => (s.replace(/(\d)[ ,](?=\d{3}\b)/g, '$1').match(/\d+(?:[.,]\d+)?/g) ?? []).map(n => n.replace(',', '.'));

test('Chaque texte du catalogue a sa version anglaise', () => {
  assert.ok(PAIRS.length > 6000, `${PAIRS.length} textes reliés`);
  assert.deepEqual(PAIRS.filter(p => !p.box || p.fr === undefined || p.en === undefined || p.en === '').map(where).slice(0, 20), []);
  // Le compte par table suit la bible : une entrée ajoutée sans traduction casse ce test.
  const count = (table, path) => new Set(PAIRS.filter(p => p.table === table && p.path === path).map(p => p.id)).size;
  for (const [table, path, n] of [['cards', 'text', 200], ['weapons', 'text', 60], ['infected', 'text', 80], ['bosses', 'ask', 30], ['maps', 'light', 20], ['modes', 'text', Object.keys(bible.modes).length], ['heroes', 'story', 20], ['missions', 'text', MISSIONS.length], ['archives', 'text', 120], ['sources costumes', 'sources.0', 300]]) assert.equal(count(table, path), n, `${table}.${path}`);
  assert.equal(PAIRS.filter(p => p.table === 'weapons' && p.path === 'evolutions[].text').length, Object.values(bible.weapons).reduce((n, w) => n + w.evolutions.length, 0));
});

test('Aucun texte anglais n’est resté en français', () => {
  const strings = PAIRS.filter(p => typeof p.en === 'string' && !['écriture'].includes(p.table));
  assert.equal(list(strings.filter(p => french(p.en)).map(p => `${where(p)} : ${p.en.slice(0, 90)}`)), '');
  // Une longue phrase identique dans les deux langues n'a pas été traduite. Les noms propres et les mots communs aux deux langues restent possibles.
  assert.equal(list(strings.filter(p => p.en === p.fr && p.fr.split(' ').length > 5).map(p => `${where(p)} : ${p.fr}`)), '');
  assert.equal(list(Object.entries(TEXT).filter(([k, v]) => !v[1] || (k !== 'val.lang.fr' && french(v[1].replace(/\{\w+\}/g, 'x').replace(/’/g, "'")))).map(([k, v]) => `${k} : ${v[1]}`)), '');
});

test('Les nombres d’un effet sont les mêmes dans les deux langues', () => {
  const rules = ['cards', 'fusions', 'weapons', 'platforms', 'infected', 'generators', 'mutations', 'dayEvents', 'supplies', 'active', 'signature', 'craft', 'factionEffects', 'research', 'trophies', 'heroes', 'duos', 'fournitures', 'technologies', 'blindages', 'épreuves', 'objectifs', 'consignes', 'variantes', 'suites'];
  assert.equal(list(PAIRS.filter(p => rules.includes(p.table) && typeof p.fr === 'string').filter(p => { const a = numbers(p.fr), b = numbers(p.en); if (p.table !== 'cards') { a.sort(); b.sort(); } return a.join() !== b.join(); }).map(p => `${where(p)} : ${p.fr} / ${p.en}`)), '');
});

test('Les cartes se lisent au rang voulu dans les deux langues', () => {
  const fr = Object.fromEntries(CARDS.map(c => [c.id, Array.from({ length: c.ranks }, (_, i) => textAt(c, i + 1))])); setLang('en');
  try {
    for (const c of CARDS) for (let r = 1; r <= c.ranks; r++) { const text = textAt(c, r); assert.ok(!french(text), `${c.id} rang ${r} : ${text}`); assert.deepEqual(numbers(text).sort(), numbers(fr[c.id][r - 1]).sort(), `${c.id} rang ${r} : ${fr[c.id][r - 1]} / ${text}`); assert.doesNotMatch(text, /\b[2-9]\d*(?: (?:more|free|nearby|arc))* (?:target|draw|stall|jump|reroll)\b/, `${c.id} : ${text}`); }
    for (const [label] of METRICS) assert.ok(!french(label), label);
  } finally { setLang('fr'); }
});

test('Passer en anglais change l’écran, revenir au français rend tout à l’identique', () => {
  const before = JSON.stringify([bible, ARCHIVES, MISSIONS, CARDS]); setLang('en');
  try { assert.equal(bible.cards.U001.text, '+8% damage'); assert.equal(sourcesOf('costumes', 'C001')[0].text, 'In the wardrobe from the start'); assert.equal(say('Mitrailleuses'), 'Machine guns'); assert.equal(say('M60 Classic'), 'M60 Classic'); assert.notEqual(JSON.stringify([bible, ARCHIVES, MISSIONS, CARDS]), before); }
  finally { setLang('fr'); }
  assert.equal(JSON.stringify([bible, ARCHIVES, MISSIONS, CARDS]), before); assert.equal(say('Mitrailleuses'), 'Mitrailleuses');
});

test('Les clés du jeu ne sont jamais échangées', () => {
  const keys = ['family', 'rarity', 'collection', 'stance', 'type', 'branch', 'pattern', 'weight', 'pair', 'tags', 'id'];
  assert.deepEqual(PAIRS.filter(p => keys.includes(p.key) && p.table !== 'archives').map(where), []);
  setLang('en'); try { for (const [group, key] of [['weapons', 'family'], ['infected', 'family'], ['cards', 'family'], ['cards', 'rarity'], ['factions', 'stance'], ['dayEvents', 'weight']]) for (const o of Object.values(bible[group])) assert.ok(!french(say(o[key])) && /^[A-Z a-z]+$/.test(say(o[key])), `${group}.${key} : ${o[key]} → ${say(o[key])}`); } finally { setLang('fr'); }
});

test('Les suites des choix se lisent en anglais, puis reviennent au français', async () => {
  const { echoesOf } = await import('../src/sim/modes/aftermath.js'), { ENDINGS } = await import('../src/meta/campaign.js'), choices = { mall: 'stay', truth: 'publish' }, read = () => JSON.stringify([echoesOf(choices, 12), ENDINGS]), before = read(); setLang('en');
  try { for (const e of echoesOf(choices, 12)) assert.ok(!french(e.text) && !french(e.name), e.text); for (const e of ENDINGS) for (const l of e.scenes) assert.ok(!french(l.text), `${e.id} : ${l.text}`); assert.equal(say('+90 crédits'), '+90 credits'); assert.equal(say('Ne tirez pas encore'), 'Hold your fire'); } finally { setLang('fr'); }
  assert.equal(read(), before);
});
