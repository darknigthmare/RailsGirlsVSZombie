// Les scènes d'Elysium en anglais : même charpente que le français (répliques, choix, balises, identifiants), rien d'oublié, rien resté en français.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parse, talks, plain } from '../src/data/elysium/format.js';
import { CAST, NAMES, EPILOGUES, DUOS, walk } from '../src/data/elysium/index.js';
import { faceOf } from '../src/ui/elysium/play.js';
import { setLang, english } from '../src/ui/text.js';

const all = () => [...NAMES.flatMap(n => [...CAST[n].events, ...CAST[n].talks]), ...Object.values(EPILOGUES), ...DUOS], before = JSON.stringify(all());
await english();
const { SPOKEN, DUO_TEXT } = await import('../src/ui/text/en/elysium-scenes.js'), { PAIRS } = await import('../src/ui/text/en/tables.js');
const PENDING = ['Rebecca', 'Sasha', 'Luna', 'Scarlet', 'Mei', 'Freya', 'Carmen', 'Iris', 'Bianca', 'Yuki', 'Roxanne', 'Aurora', 'DUOS'];
const LETTERS = /[àâäçèêëîïôöùûÀÇÈÊÎÔœŒ’«»`]|[\p{L}\d] [:;!?%]/u, WORDS = /\b(?:le|la|les|des|une|et|est|dans|pour|avec|sur|du|qui|que|vous|nous|au|aux|ou|je|tu|elle|pas|mais|c'est)\b/i, french = s => LETTERS.test(s) || WORDS.test(s);
// La charpente d'une scène, sans ses mots : qui parle, dans quelle branche, sous quelle condition, quels choix et ce qu'ils entraînent.
const frame = l => l.map(s => ({ who: s.who ?? null, line: s.text !== undefined, when: s.when ?? null, adult: s.adult ?? null, route: s.route ?? null, steps: s.route ? frame(s.steps) : null, options: s.options?.map(o => ({ key: o.key, hurt: !!o.hurt, stop: !!o.stop, adult: o.adult ?? null, steps: frame(o.steps) })) ?? null }));
const words = (l, out = []) => { for (const s of l) { if (s.text !== undefined) out.push(s.text); if (s.options) { out.push(s.ask); for (const o of s.options) { out.push(o.label, o.memory); words(o.steps, out); } } if (s.route) words(s.steps, out); } return out; };
const checks = (id, fr, en) => { assert.ok(en, `${id} : scène absente`); assert.equal(en.place, fr.place, id); assert.deepEqual(frame(en.steps), frame(fr.steps), id); const a = words(fr.steps), b = words(en.steps); assert.equal(b.length, a.length, id); b.forEach((t, i) => { assert.ok(t, `${id} : texte vide face à « ${a[i]} »`); assert.ok(!french(t), `${id} : ${t}`); if (t === a[i]) assert.ok(t.split(' ').length < 4, `${id} : non traduit, ${t}`); }); };

test('Chaque héroïne a ses scènes, sa suite et ses discussions en anglais', () => {
  assert.deepEqual([...Object.keys(SPOKEN), ...PENDING].filter(n => n !== 'DUOS'), NAMES);
  for (const [name, r] of Object.entries(SPOKEN)) {
    const events = parse(r.events, name, plain); assert.deepEqual(events.map(e => e.id), CAST[name].events.map(e => e.id), name); CAST[name].events.forEach((e, i) => checks(e.id, e, events[i]));
    const last = Object.values(EPILOGUES).find(e => e.hero === name), epilogue = parse(r.epilogue, name, plain); assert.deepEqual(epilogue.map(e => e.id), [last.id]); checks(last.id, last, epilogue[0]);
    const list = talks(r.talks, name, plain); assert.equal(list.length, CAST[name].talks.length, name);
    CAST[name].talks.forEach((t, i) => { assert.equal(list[i].replies.length, t.replies.length, t.id); for (const s of [list[i].open, ...list[i].replies.flatMap(q => [q.label, q.text])]) assert.ok(s && !french(s), `${t.id} : ${s}`); });
  }
});

test('Les conversations à deux ont leur version anglaise', { skip: PENDING.includes('DUOS') && 'traduction en cours' }, () => {
  const list = parse(DUO_TEXT, '', plain); assert.deepEqual(list.map(d => d.id), DUOS.map(d => d.id)); DUOS.forEach((d, i) => checks(d.id, d, list[i]));
});

test('Passer en anglais change les scènes sans toucher à leur déroulé', () => {
  const run = () => Object.keys(SPOKEN).flatMap(n => CAST[n].events.flatMap(e => ['ami', 'romance'].flatMap(route => [false, true].map(adult => walk(e, { route, adult }).map(s => s.who ?? '')))));
  const fr = run(); setLang('en');
  try { assert.deepEqual(run(), fr); for (const n of Object.keys(SPOKEN)) for (const e of CAST[n].events) for (const t of words(e.steps)) assert.ok(!french(t), `${e.id} : ${t}`); } finally { setLang('fr'); }
  assert.equal(JSON.stringify(all()), before);
  assert.ok(PAIRS.filter(p => p.table === 'scènes').length > Object.keys(SPOKEN).length * 200);
});

test('Le visage suit la réplique dans les deux langues', () => {
  for (const [fr, en, face] of [['Je suis désolée.', "I'm sorry.", 'Tristesse'], ['J’ai peur.', "I'm scared.", 'Doute'], ['Merci.', 'Thank you.', 'Tendresse'], ['Évidemment.', 'Of course.', 'Malice'], ['… Peut-être.', '… Maybe.', 'Doute'], ['On y va !', "Let's go!", 'Joie']]) assert.deepEqual([faceOf('Ashley', fr), faceOf('Ashley', en)], [face, face], en);
  assert.notEqual(faceOf('Ashley', 'I deadlifted a motor.'), 'Tristesse');
});
