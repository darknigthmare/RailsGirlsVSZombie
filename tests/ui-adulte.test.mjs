import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { levelFor, levelsFor, mature, lookOf, wear, MATURE } from '../src/ui/look.js';
import { defaults, restore, adultOn, adultOff, LEVELS, OPEN_LEVELS } from '../src/ui/settings.js';

const off = level => ({ ...defaults(), level }), on = level => ({ ...defaults(), level, adult: true, adultAsked: true }), ids = Object.keys(bible.costumes);

test('contenu adulte : les 300 tenues, à chaque niveau, réglage coupé puis actif', () => {
  assert.equal(ids.length, 300); let n = 0;
  for (const id of ids) {
    const is = MATURE.includes(bible.costumes[id].collection); assert.equal(mature(id), is, id); n += is;
    for (const l of LEVELS) { const v = levelFor(off(l), id); assert.ok(OPEN_LEVELS.includes(v), `${id} ${l} → ${v}`); if (is) assert.equal(v, 'Tactical', id); else assert.equal(v, l === 'Tactical' ? 'Tactical' : 'Glamour', id); assert.equal(levelFor(on(l), id), l, id); }
  }
  assert.equal(n, 80); for (const c of MATURE) assert.ok(Object.values(bible.collections).some(x => x.name === c), c);
});

test('contenu adulte : coupé par défaut, une valeur douteuse ne l’ouvre jamais', () => {
  assert.equal(defaults().adult, false); for (const adult of [1, 'true', {}, null, undefined]) { assert.equal(levelFor({ ...off('Ecchi'), adult }, 'C131'), 'Tactical'); assert.deepEqual(levelsFor({ adult }), OPEN_LEVELS); }
  assert.equal(levelFor(null, 'C001'), 'Tactical'); assert.equal(levelFor({ level: 'nu', adult: true }, 'C131'), 'Tactical'); assert.deepEqual(levelsFor(on('Glamour')), LEVELS);
});

test('contenu adulte : une ancienne sauvegarde réglée sur Ecchi retombe à Glamour, et ne s’ouvre qu’après confirmation', () => {
  for (const extra of [{}, { adult: true }, { adult: 1, adultAsked: 1 }, { adult: 'true', adultAsked: true }]) { const o = restore({ seen: true, level: 'Ecchi', ...extra }, defaults()); assert.equal(o.adult, false); assert.equal(o.level, 'Glamour'); assert.equal(o.heldLevel, 'Ecchi'); }
  const o = restore({ level: 'Ecchi accentué' }, defaults()), yes = { ...o, ...adultOn(o) }; assert.equal(yes.level, 'Ecchi accentué'); assert.equal(levelFor(yes, 'C131'), 'Ecchi accentué');
  const kept = restore(JSON.parse(JSON.stringify(yes)), defaults()); assert.equal(kept.adult, true); assert.equal(kept.level, 'Ecchi accentué');
  const cut = { ...kept, ...adultOff(kept) }; assert.equal(cut.level, 'Glamour'); assert.equal(levelFor(cut, 'C131'), 'Tactical'); assert.equal({ ...cut, ...adultOn(cut) }.level, 'Ecchi accentué');
});

test('contenu adulte : l’habillage et la fiche passent par levelFor, même si l’appelant demande plus', () => {
  const seen = [], pilot = { dress: (h, c, o) => seen.push(o.level) }, app = { options: off('Glamour'), profile: { data: { heroes: { Ashley: { costume: 'C161', level: 30 } } } } };
  assert.equal(lookOf(app, 'Ashley').level, 'Tactical'); wear(pilot, 'Ashley', { costume: 'C161', level: 'Ecchi' }, app.options); wear(pilot, 'Ashley', { costume: 'C001', level: 'Ecchi' }, app.options); wear(pilot, 'Ashley', { costume: 'C161', level: 'Tactical' }, on('Ecchi')); assert.deepEqual(seen, ['Tactical', 'Glamour', 'Ecchi']);
});
