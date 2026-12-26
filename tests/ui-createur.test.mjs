// Créateur : contrôle strict des apparences, code court, écran, sauvegarde, et aucune règle changée.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bible } from '../src/sim/core.js';
import { SLIDERS, TINTS, formOf, randomLook } from '../src/render/pilots/creator.js';
import { ORDER, SHADES, LOOKS, RECRUIT_AGE, complexion, cleanForm, cleanLooks, cleanName, cleanAge, drawn, toCode, fromCode, heroNames } from '../src/meta/form.js';
import { blank, repair, Profile } from '../src/meta/profile.js';
import { SCREENS } from '../src/ui/screens/index.js';
import { TABS, DETAILS, within } from '../src/ui/screens/creator.js';
import { CREATOR, EN_SLIDERS, EN_TINTS, EN_GROUPS } from '../src/ui/text/creator.js';
import { lookOf, wear, sewing } from '../src/ui/look.js';
import { defaults } from '../src/ui/settings.js';
import { setLang } from '../src/ui/text.js';

globalThis.innerWidth ??= 1280; globalThis.innerHeight ??= 720;
const seeded = n => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 2 ** 32; };
const full = v => cleanForm({ sliders: Object.fromEntries(SLIDERS.map(s => [s.id, v])), colors: Object.fromEntries(Object.keys(TINTS).map((k, i) => [k, 0x102030 * (i % 5) + i])), recruit: null });
// Remet une somme de contrôle juste : prouve que le reste du contrôle ne repose pas sur elle.
const forge = b => { let c = 0xffff; for (const x of b) { c ^= x << 8; for (let i = 0; i < 8; i++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff; } return 'DS1.' + Buffer.from([...b, c >> 8, c & 255]).toString('base64url'); }, open = s => [...Buffer.from(s.slice(4), 'base64url')].slice(0, -2);

test('créateur : tout curseur et toute couleur du moteur ont une place dans le code, un onglet et un nom anglais', () => {
  assert.deepEqual([...ORDER].sort(), SLIDERS.map(s => s.id).sort()); assert.deepEqual([...SHADES].sort(), Object.keys(TINTS).sort()); assert.ok(ORDER.length <= 64 && SHADES.length <= 16);
  const groups = Object.values(TABS).flat(); assert.deepEqual([...groups].sort(), [...new Set(SLIDERS.map(s => s.group))].sort());
  for (const s of SLIDERS) assert.ok(EN_SLIDERS[s.id], s.id); for (const k of Object.keys(TINTS)) assert.ok(EN_TINTS[k], k); for (const g of groups) assert.ok(EN_GROUPS[g], g);
  const n = DETAILS.map(d => [...ORDER, ...SHADES].filter(id => within(id, d)).length); assert.ok(n[0] >= 12 && n[0] < n[1] && n[1] < n[2]); assert.equal(n[2], 66);
});

test('code court : aller et retour exacts, taille bornée, et rien d’autre n’est accepté', () => {
  const r = seeded(7); for (let i = 0; i < 200; i++) { const hero = heroNames[i % 20], form = cleanForm({ ...randomLook(r), colors: i % 3 ? { iris: i * 7919 & 0xffffff } : {}, recruit: i % 4 ? null : { name: 'Lou', age: 40 } }), code = toCode(hero, form), back = fromCode(code); assert.equal(back.hero, hero); assert.deepEqual(back.form.sliders, form.sliders); assert.deepEqual(back.form.colors, form.colors); assert.equal(!!back.form.recruit, !!form.recruit); assert.ok(!code.includes('Lou')); }
  const long = toCode('Ashley', full(1)); assert.ok(long.length < 140, String(long.length)); assert.ok(fromCode('  ' + long + '\n').form); assert.ok(toCode('Ashley', { sliders: { nez: 0.4 } }).length < 28);
  for (const bad of ['', null, 42, {}, 'bonjour', 'DS1.', 'ds1.AAAA', '<b>', 'x'.repeat(5000)]) assert.ok(fromCode(bad).why, String(bad)); assert.equal(fromCode('DS2.AAAA').why, 'newer'); assert.equal(fromCode('bonjour').why, 'other');
  for (let i = 4; i < long.length; i++) { const c = long[i] === 'A' ? 'B' : 'A'; assert.equal(fromCode(long.slice(0, i) + c + long.slice(i + 1)).why, 'broken', String(i)); } for (let i = 5; i < long.length; i++) assert.ok(fromCode(long.slice(0, i)).why);
  assert.equal(fromCode(long + 'A').why, 'broken'); assert.equal(fromCode(long + '=').why, 'broken');
});

test('code court : un code forgé avec une somme juste reste refusé, et ne passe jamais les bornes adultes', () => {
  const b = open(toCode('Ashley', { sliders: { taille: -1 } })), at = 10; assert.equal(forge(b), toCode('Ashley', { sliders: { taille: -1 } }));
  for (const v of [100, 201, 255]) { const c = [...b]; c[at] = v; assert.equal(fromCode(forge(c)).why, 'broken', String(v)); }
  for (const [i, v] of [[0, 2], [0, 255], [1, 20], [1, 255]]) { const c = [...b]; c[i] = v; assert.equal(fromCode(forge(c)).why, 'broken'); } assert.equal(fromCode(forge([...b, 9])).why, 'broken'); const c = [...b]; c[9] = 0x80; assert.equal(fromCode(forge(c)).why, 'broken');
  // Le pire code possible, tous curseurs au plus bas ou au plus haut, pour chaque héroïne.
  for (const hero of heroNames) for (const v of [-1, 1]) { const f = formOf(hero, drawn(fromCode(toCode(hero, full(v))).form)), base = formOf(hero); assert.ok(f.height >= Math.min(158, base.height)); for (const s of SLIDERS) { const [k, to] = s.key.split(':'), get = o => (s.key === 'height' ? o : o[to ?? s.target])[k]; if (get(base) === undefined) continue; assert.ok(get(f) >= Math.min(s.lo, get(base)) - 1e-9 && get(f) <= Math.max(s.hi, get(base)) + 1e-9, `${hero} ${s.id}`); } }
});

test('contrôle : valeurs folles, clés inconnues et âges trop bas sont écartés', () => {
  assert.equal(cleanForm(null), null); assert.equal(cleanForm([]), null); assert.equal(cleanForm({ sliders: { inconnu: 1, taille: '1', nez: NaN }, colors: { peau: -1, iris: 1.5, levres: '#fff' } }), null);
  assert.deepEqual(cleanForm({ sliders: { taille: -40, buste: 9 }, colors: { peau: 0xffffff + 1, iris: 0 } }), { off: false, sliders: { taille: -1, buste: 1 }, colors: { iris: 0 }, recruit: null }); assert.equal(cleanForm(JSON.parse('{"sliders":{"__proto__":1,"constructor":1}}')), null);
  assert.equal(RECRUIT_AGE, 25); for (const [a, b] of [[12, 25], ['17', 25], [NaN, 25], [-5, 25], [33, 33], [900, 60]]) assert.equal(cleanAge(a), b); assert.equal(cleanForm({ recruit: { name: '<b>Lou</b>', age: 9 } }).recruit.age, 25);
  assert.equal(cleanName('<img src=x>  Éloïse-Anne d’Aubépine'), 'img srcx Éloïse-'); assert.equal(cleanName(4), ''); assert.equal(cleanLooks(Array(50).fill({ hero: 'Ashley', form: full(1) })).length, LOOKS); assert.deepEqual(cleanLooks([{ hero: 'Personne', form: full(1) }, null, 'x', { hero: 'Raven' }]), []); assert.deepEqual(cleanLooks({}), []);
});

test('teint : une carnation humaine, à la souris comme par code, et celles des vingt héroïnes passent telles quelles', () => {
  for (const h of heroNames) assert.equal(complexion(formOf(h).skin), formOf(h).skin, h); for (const c of [0, 0x00ff00, 0x8000ff, 0x2040ff]) { const n = complexion(c), [r, g, b] = [n >> 16, n >> 8 & 255, n & 255]; assert.ok(r >= 72 && r >= g && g >= b); assert.equal(complexion(n), n); assert.equal(cleanForm({ colors: { peau: c } }).colors.peau, n); }
  const b = open(toCode('Ashley', { colors: { peau: 0xc08060 } })); b.splice(-3, 3, 0, 255, 0); assert.equal(fromCode(forge(b)).why, 'broken');
});

test('profil : l’apparence survit à la sauvegarde, et un profil trafiqué est nettoyé', () => {
  const p = new Profile(); p.data.heroes.Ashley.form = cleanForm({ sliders: { nez: 0.5 }, colors: { iris: 0x336699 } }); p.data.wardrobe = { looks: [{ hero: 'Raven', name: 'Essai', form: cleanForm(full(0.2)) }] }; p.save(); const q = new Profile(); q.import?.(p.export?.() ?? JSON.stringify(p.data)); assert.deepEqual(q.data.heroes.Ashley.form.sliders, { nez: 0.5 }); assert.equal(q.data.wardrobe.looks[0].name, 'Essai');
  const d = blank(); assert.equal(d.heroes.Ashley.form, null); d.heroes.Ashley.form = { sliders: { taille: -99, x: 1 }, recruit: { name: '<i>', age: 3 } }; d.heroes.Raven.form = 'casse'; d.wardrobe = { looks: 'casse' }; repair(d); assert.deepEqual(d.heroes.Ashley.form, { off: false, sliders: { taille: -1 }, colors: {}, recruit: { name: 'i', age: 25 } }); assert.equal(d.heroes.Raven.form, null); assert.deepEqual(d.wardrobe.looks, []);
});

// Une interface réduite, avec un vrai profil.
function fake(options = {}) {
  const app = { options: { ...defaults(), ...options }, profile: new Profile(), saved: null, dressed: 0, scenes: [], dress() { this.dressed++; }, scene3d(w) { this.scenes.push(w); } }; app.profile.data = blank();
  const ui = { app, stack: [1, 2], toasts: [], gone: null, draw() { this.html = this.now.view(this, this.p).raw; assert.doesNotMatch(this.html, /undefined|NaN|\[object/); }, toast(x) { this.toasts.push(x); }, go(id, p) { this.gone = [id, p]; }, menu: { querySelector: () => null } };
  ui.open = (id, p) => { ui.now = SCREENS[id]; ui.p = p ?? {}; ui.now.enter(ui, ui.p); ui.draw(); return ui.p; }; ui.act = (k, a, el) => ui.now.on[k](ui, a, el, ui.p); ui.set = (k, v) => ui.now.on.input(ui, k, String(v), { closest: () => null, parentNode: { querySelector: () => null }, setAttribute() {} }, ui.p); return ui;
}
test('écran : tous les onglets, trois niveaux de détail, curseurs, remises à zéro, annulation, hasard', () => {
  for (const lang of ['fr', 'en']) {
    setLang(lang); const ui = fake(), p = ui.open('creator'); assert.equal(p.detail, 'simple'); for (const detail of DETAILS) for (const tab of Object.keys(TABS)) { ui.act('detail', detail); ui.act('tab', tab); }
    ui.act('detail', 'expert'); let seen = 0; for (const tab of ['body', 'face', 'eyes', 'colors']) { ui.act('tab', tab); seen += (ui.html.match(/data-in="[sc]:/g) ?? []).length; } assert.equal(seen, 66);
  }
  setLang('fr'); const ui = fake(), p = ui.open('creator', { hero: 'Ashley', tab: 'body' }); for (const v of [10, 30, 60]) ui.set('s:taille', v); assert.deepEqual(p.form.sliders, { taille: 0.6 }); ui.set('s:hanches', 999); assert.equal(p.form.sliders.hanches, 1); ui.set('c:iris', '#010203'); assert.equal(p.form.colors.iris, 0x010203); ui.set('c:iris', 'rouge'); assert.equal(p.form.colors.iris, 0x010203);
  ui.act('zero', 's:taille'); assert.equal(p.form.sliders.taille, undefined); ui.act('undo'); assert.equal(p.form.sliders.taille, 0.6); ui.act('undo'); ui.act('undo'); ui.act('undo'); assert.deepEqual(p.form.sliders, {}); assert.equal(p.past.length, 0);
  ui.act('random'); assert.ok(Object.keys(p.form.sliders).length > 30); ui.act('mode', 'origin'); assert.equal(drawn(p.form), null); ui.act('mode', 'retouched'); assert.ok(drawn(p.form)); ui.act('reset'); assert.equal(drawn(p.form), null); clearTimeout(SCREENS.creator.wait);
});

test('écran : adopter, garder, recharger, partager ; une pilote absente de l’équipe reste à l’essai', () => {
  const ui = fake(), a = ui.app, p = ui.open('creator', { hero: 'Ashley' }); ui.act('mode', 'recruit'); ui.set('name', 'Lou <3'); ui.set('age', 11); assert.deepEqual(p.form.recruit, { name: 'Lou 3', age: 25 }); assert.match(ui.html, /Lou 3/); ui.act('take'); assert.equal(a.dressed, 1); assert.equal(a.profile.data.heroes.Ashley.form.recruit.name, 'Lou 3');
  assert.deepEqual(drawn(lookOf(a, 'Ashley').form).sliders, p.form.sliders); ui.act('tab', 'mine'); ui.set('label', 'Première'); ui.act('keep'); assert.equal(a.profile.data.wardrobe.looks.length, 1); const code = toCode('Ashley', p.form), kept = structuredClone(p.form.sliders); ui.act('reset'); ui.act('load', '0'); assert.deepEqual(p.form.sliders, kept);
  p.code = 'DS1.faux'; ui.act('use'); assert.equal(p.why, 'broken'); assert.match(ui.html, /role="alert"/); assert.deepEqual(p.form.sliders, kept); ui.act('reset'); p.code = code; ui.act('use'); assert.equal(p.why, null); assert.deepEqual(p.form.sliders, kept);
  for (let i = 0; i < 30; i++) ui.act('keep'); assert.equal(a.profile.data.wardrobe.looks.length, LOOKS); ui.act('drop', '0'); assert.equal(a.profile.data.wardrobe.looks.length, LOOKS - 1);
  ui.set('hero', 'Aurora'); ui.act('random'); assert.doesNotMatch(ui.html, /data-act="take"/); ui.act('take'); assert.equal(a.profile.data.heroes.Aurora.form, null); clearTimeout(SCREENS.creator.wait);
});

test('l’apparence suit la pilote partout : modèle, dressing, photo, Elysium', () => {
  const ui = fake(), a = ui.app; a.profile.data.heroes.Ashley.form = cleanForm({ sliders: { nez: 0.5 } }); const look = lookOf(a, 'Ashley'); assert.deepEqual(sewing(look, 'Tactical').look, { sliders: { nez: 0.5 }, colors: {} });
  let got; const pilot = { rig: 1, wear() {}, change: (h, c, o) => { got = o; }, dress: (h, c, o) => { got = o; } }; wear(pilot, 'Ashley', look, a.options); assert.equal(got.look.sliders.nez, 0.5); wear(pilot, 'Ashley', { ...look, form: { ...look.form, off: true } }, a.options); assert.equal(got.look, undefined);
  for (const id of ['wardrobe', 'photo']) { a.renderer = { domElement: { style: {} } }; globalThis.document ??= { querySelector: () => null }; const q = { hero: 'Ashley' }; SCREENS[id].enter(ui, q); assert.equal(SCREENS[id].stage(ui, q).list[0].look.form.sliders.nez, 0.5, id); }
  const q = ui.open('wardrobe', { hero: 'Ashley' }); assert.match(ui.html, /data-act="form"/); ui.act('form'); assert.equal(ui.gone[0], 'creator'); assert.equal(ui.gone[1].hero, q.hero);
  for (const f of ['scene', 'services']) assert.match(readFileSync(new URL(`../src/ui/elysium/${f}.js`, import.meta.url), 'utf8'), /look: drawn\((h|d)\.form\)/);
});

test('aucune règle ne lit l’apparence', async () => {
  const { readdirSync } = await import('node:fs'), root = new URL('../src/sim/', import.meta.url); for (const f of readdirSync(root, { recursive: true })) if (f.endsWith('.js')) assert.doesNotMatch(readFileSync(new URL(f, root), 'utf8'), /meta\/form|pilots\/creator|lookOf|formOf/, f);
  for (const [k, v] of Object.entries(CREATOR)) assert.ok(v.length === 2 && v[0] && v[1], k); assert.equal(Object.keys(bible.heroes).length, 20);
});

test('Elysium : la pilote qui parle suit sa réplique, les autres se taisent, et un récit fait taire tout le monde', async () => {
  const { Depot } = await import('../src/ui/elysium/scene.js'), said = [], one = name => ({ name, spot: { x: 0 }, pilot: { talk: (s, x) => said.push([name, s, x]), expression() {} } }), depot = { scenery: { v: { plan: { x: 0 } }, cast: [one('Ashley'), one('Raven')] }, aim: {} }, say = (...a) => Depot.prototype.say.call(depot, ...a);
  say('Raven', 'Joie', false, 'Tu es revenue plus tôt que prévu.'); assert.equal(said[0][1], 0); assert.equal(said[1][2], 'Tu es revenue plus tôt que prévu.'); assert.ok(said[1][1] > 1.5 && said[1][1] < 3); said.length = 0; say('', null, false, 'La lampe grésille.'); assert.deepEqual(said.map(x => x[1]), [0, 0]); say('Ashley', null, false, 'mot '.repeat(400)); assert.equal(said.at(-2)[1], 12);
});
