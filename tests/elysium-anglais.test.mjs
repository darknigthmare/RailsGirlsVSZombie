// L'anglais d'Elysium : chaque phrase écrite dans src/ui/elysium a sa traduction, et rien n'y reste en français.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { phrases } from '../tools/data/phrases.mjs';
import { L, see, setLang, english, sung } from '../src/ui/text.js';
import { GAMES } from '../src/ui/elysium/games/index.js';

await english();
const { BOOK, LYRICS } = await import('../src/ui/text/en/elysium.js'), { word } = await import('../src/ui/text/en/words.js');
const french = s => /[àâäçèéêëîïôöùûÀÇÈÉÊÎÔœŒ’«»]|[\p{L}\d] [:;!?]/u.test(s) || /\b(?:le|la|les|des|une|et|est|dans|pour|avec|sur|du|qui|que|vous|ce|elle|au|aux|par|soir|jouer|partir)\b/i.test(s);
const root = new URL('../src/ui/elysium/', import.meta.url), files = [...readdirSync(root), ...readdirSync(new URL('games/', root)).map(f => `games/${f}`)].filter(f => f.endsWith('.js') && !['style.js', 'scene.js', 'matter.js'].includes(f));
// Chaînes françaises qui ne s'affichent pas : clés internes, mots cherchés dans une réplique pour choisir l'expression, messages de console, valeurs traduites plus loin.
const INSIDE = {
  'play.js': ['ha !', 'Gêne', 'Dédain', 'désolé', 'je n’ai pas pu', 'évidemment', 'bien sûr', 'je ne sais pas', 'peur'], 'services.js': ['Essayage impossible'], 'panels.js': ['amitié'], 'life.js': ['amitié'],
  'games/mg10.js': ['pylône', 'néon', 'élan', 'pièce', '{}ᵉ sur 4', '1ᵉ', '1ʳᵉ'], 'games/kit.js': ['carré'], 'games/mg09.js': ['fenêtre'], 'games/mg12.js': []
};
const known = s => BOOK[s] !== undefined || word(s) !== undefined, lyric = s => /-\d( |$)/.test(s), tagsOf = s => s.split(' ').every(known), dish = s => /^[CFTVD]:/.test(s);

test('Chaque phrase française des panneaux et des mini-jeux a sa traduction', () => {
  const missing = []; for (const f of files) for (const p of phrases(readFileSync(new URL(f, root), 'utf8'))) if (french(p.text) && !known(p.text) && !lyric(p.text) && !tagsOf(p.text) && !dish(p.text) && !(INSIDE[f] ?? []).includes(p.text)) missing.push(`${f} : ${p.text.slice(0, 90)}`);
  assert.deepEqual([...new Set(missing)].slice(0, 25), []);
});

test('Une phrase à trous passe toujours par L`…`', () => {
  const bare = []; for (const f of files) for (const p of phrases(readFileSync(new URL(f, root), 'utf8'))) if (p.template && !p.tag && french(p.text) && !(INSIDE[f] ?? []).includes(p.text)) bare.push(`${f} : ${p.text.slice(0, 90)}`);
  assert.deepEqual([...new Set(bare)], []);
});

test('La traduction ne laisse ni français ni valeur perdue', () => {
  const holes = s => (s.match(/\{\d*\}/g) ?? []).length;
  assert.deepEqual(Object.entries(BOOK).filter(([, en]) => !en || french(en.replace(/\bpour\b/gi, ''))).map(([fr, en]) => `${fr} = ${en}`), []);
  assert.deepEqual(Object.entries(BOOK).filter(([fr, en]) => holes(en) > holes(fr) || (holes(en) < holes(fr) && !/\{\d\}/.test(en))).map(([fr]) => fr), []);
});

test('Les réglages d’une épreuve se lisent en anglais, puis de nouveau en français', () => {
  const read = () => Object.values(GAMES).flatMap(G => [see(G.rules), ...(G.pads ?? []).map(p => see(p[1])), ...G.variants.flatMap(v => [see(v.name), see(v.text)])]), before = read(); setLang('en');
  try { assert.deepEqual(read().filter(s => french(s.replace(/\bpour\b/gi, ''))), []); assert.equal(L`Chez ${'Raven'}`, "Raven's place"); assert.equal(L`${'Vous'} et ${'Yuki'}`, 'You and Yuki'); } finally { setLang('fr'); }
  assert.deepEqual(read(), before); assert.equal(L`Chez ${'Raven'}`, 'Chez Raven');
});

test('Les paroles anglaises se chantent sur la même mélodie', () => {
  const code = readFileSync(new URL('games/mg05.js', root), 'utf8'), songs = [...code.matchAll(/\['R\d+', '[^']+', '([^']+)', \[(.*?)\]\]/gs)]; assert.equal(songs.length, 6);
  for (const [, title, body] of songs) { const lines = phrases(body).map(p => p.text); assert.deepEqual(LYRICS[title]?.map(l => l.split(' ').length), lines.map(l => l.split(' ').length), title); assert.deepEqual(LYRICS[title].filter(l => /[éèàê]/.test(l)), []); }
  assert.equal(sung('Plus fort'), undefined); setLang('en'); try { assert.equal(sung('Plus fort').length, 6); } finally { setLang('fr'); }
});
