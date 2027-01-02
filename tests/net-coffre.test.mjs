// Sauvegardes : un seul fichier pour tout, anciennes versions, fichiers abîmés, copies de secours, records par version des règles.
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
const box = new Map(); globalThis.localStorage = { getItem: k => box.get(k) ?? null, setItem: (k, v) => { box.set(k, String(v)); }, removeItem: k => { box.delete(k); } };
const { Profile, VERSION, blank } = await import('../src/meta/profile.js'), V = await import('../src/meta/vault.js'), { Journal, VERSION: JOURNAL, replay } = await import('../src/ui/journal.js'), { COMMANDS, MENU } = await import('../src/ui/commands.js'), { Siege } = await import('../src/sim/siege.js'), { rulesVersion } = await import('../src/meta/rules.js');
const K = V.KEYS.profile, orders = [...MENU, ...Object.keys(COMMANDS)]; beforeEach(() => box.clear());

test('le fichier porte les trois blocs, et la partie en cours reprend au même point', async () => {
  const p = new Profile(); p.grant({ R01: 1234 }); const c = { seed: 7, mode: 'MODE001', map: 'M001', crisis: '0' }, g = new Siege(structuredClone(c)), j = new Journal(c); j.act('startDay'); g.startDay(); for (let i = 0; i < 300; i++) g.step(1 / 60, j.step({ move: 1, fire: true, aim: { o: { x: 0, y: 2, z: 8 }, d: { x: 0, y: -0.05, z: -1 } } }));
  const text = V.bundle({ profile: p, options: { lang: 'en' }, run: j.text(g), at: '2030-01-01T00:00:00Z' }), o = V.open(text, { version: VERSION }); assert.equal(o.options.lang, 'en'); assert.ok(V.runOk(o.run, JOURNAL, orders));
  const q = new Profile(); q.import(text); assert.equal(q.data.resources.R01, p.data.resources.R01); V.putRun(o.run); const back = await replay(box.get(V.KEYS.run), x => new Siege(structuredClone(x)), 1 / 60, () => {}, (a, v) => v, COMMANDS); assert.equal(back.game.time, g.time);
});
test('un fichier d’avant, avec le profil seul, et une version 1 passent encore', () => {
  const old = blank(); old.version = 1; old.resources.R01 = 777; for (const f of Object.keys(old.factions)) old.factions[f] = 0; const p = new Profile(); p.import(JSON.stringify(old)); assert.equal(p.data.version, VERSION); assert.equal(p.data.resources.R01, 777); assert.ok(Object.values(p.data.factions).some(v => v !== 0));
});
test('un fichier refusé ne touche à rien et dit pourquoi', () => {
  const p = new Profile(); p.grant({ R01: 5 }); const before = p.export(); const why = text => { try { p.import(text); return 'pris'; } catch (e) { return e.why; } };
  assert.equal(why('{"heroes":'), 'broken'); assert.equal(why('[]'), 'broken'); assert.equal(why('{"a":1}'), 'other'); assert.equal(why('{"format":"dead-siege"}'), 'broken'); assert.equal(why(JSON.stringify({ ...blank(), version: VERSION + 1 })), 'newer'); assert.equal(why(JSON.stringify({ format: V.FORMAT, schema: 99, profile: blank() })), 'newer'); assert.equal(why(' '.repeat(V.LARGEST + 1)), 'big'); assert.equal(p.export(), before);
});
test('une partie bricolée ne passe pas : ordre inconnu, octets faux, autre version', () => {
  const ok = { v: JOURNAL, config: {}, print: 'x', parts: ['AAAA', ['startDay']] }; assert.ok(V.runOk(ok, JOURNAL, orders)); for (const bad of [{ ...ok, v: 1 }, { ...ok, parts: [['constructor', 'x']] }, { ...ok, parts: [['emit']] }, { ...ok, parts: ['<b>'] }, { ...ok, parts: 'AAAA' }, { ...ok, config: null }, null]) assert.ok(!V.runOk(bad, JOURNAL, orders));
});
test('sauvegarde abîmée : mise de côté, et la dernière copie saine prend le relais', () => {
  const p = new Profile(); p.grant({ R01: 4321 }); const gold = p.data.resources.R01; Profile.load(); box.set(K, p.export().slice(0, 500)); const q = Profile.load(); assert.equal(q.data.resources.R01, gold); assert.equal(q.notice, 'save.notice.damaged.back'); assert.equal(box.get(K + '-illisible').length, 500); q.save(); assert.equal(Profile.load().data.resources.R01, gold);
  box.clear(); box.set(K, '{{'); const r = Profile.load(); assert.equal(r.notice, 'save.notice.damaged'); assert.equal(V.copies(VERSION)[0].kind, 'illisible'); assert.equal(V.copies(VERSION)[0].ok, false);
});
test('sauvegarde d’un jeu plus récent : gardée telle quelle, jamais rabaissée en silence', () => {
  const next = JSON.stringify({ ...blank(), version: VERSION + 1, future: 1 }); box.set(K, next); const p = Profile.load(); assert.equal(p.notice, 'save.notice.newer'); p.save(); assert.equal(box.get(K + '-recente'), next); assert.equal(V.copies(VERSION)[0].why, 'newer'); assert.equal(V.copies(VERSION + 1).find(c => c.kind === 'recente').ok, true);
});
test('importer ou effacer garde l’ancienne progression, qu’on peut remettre', () => {
  const p = new Profile(); p.grant({ R01: 999 }); const gold = p.data.resources.R01; p.reset(); assert.notEqual(p.data.resources.R01, gold); p.import(V.copy('avant')); assert.equal(p.data.resources.R01, gold); V.drop('avant'); assert.equal(V.copy('avant'), null);
});
test('stockage refusé : la partie continue et l’écran peut le dire', () => {
  const real = globalThis.localStorage; globalThis.localStorage = { getItem() { throw new Error(); }, setItem() { throw new Error(); }, removeItem() { throw new Error(); } }; try { const p = Profile.load(); p.grant({ R01: 1 }); assert.equal(V.works(), false); assert.deepEqual(V.copies(VERSION), []); } finally { globalThis.localStorage = real; }
});
test('records : version des règles, et classement à part avec assistance', () => {
  const p = new Profile(), g = (score, assisted) => ({ phase: 'defeat', day: 3, crisis: '0', hero: 'Ashley', weapon: 'W001', assisted, config: { mode: 'MODE009' }, stats: { bestCombo: 0, kills: 0, shots: 0, hits: 0 } }), rec = p.data.records;
  p.newRecords(g(), 50, 'C'); assert.equal(rec['MODE009:0'].rules, rulesVersion()); p.newRecords(g(), 40, 'C'); assert.equal(rec['MODE009:0'].value, 50); p.newRecords(g(0, true), 90, 'S'); assert.equal(rec['MODE009:0'].value, 50); assert.equal(rec['MODE009:0:aide'].value, 90);
  rec['MODE009:0'].rules = 'ancienne'; p.newRecords(g(), 30, 'D'); assert.equal(rec['MODE009:0'].value, 30); assert.equal(rec['MODE009:0'].former.value, 50); assert.equal(p.newRecords(g(), 20, 'D').length, 0);
});
