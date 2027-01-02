// Relevé des cibles analysées, profil d'Omega choisi en boutique, portée de Longshot, journal des parties longues.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, field, give, near, run, still } from './build-kit.mjs';
import { drawScan, reading, scanned } from '../src/ui/scan.js';
import { english, setLang } from '../src/ui/text.js';
import { shop } from '../src/ui/screens/evening.js';
import { COMMANDS } from '../src/ui/commands.js';
import { validAct } from '../src/net/frames.js';
import { cleanJournal, cleanConfig } from '../src/net/config.js';
import { Journal, LIMIT, bytesOfPart, encode, replay, VERSION } from '../src/ui/journal.js';
import { expand, squeeze } from '../src/ui/pack.js';
import { weaponStats } from '../src/sim/weapons.js';
import { runOk } from '../src/meta/vault.js';

const flat = v => v.raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), pen = () => { const out = []; return { out, save() {}, restore() {}, measureText: s => ({ width: s.length * 7 }), fillRect() {}, fillText: (s, x, y) => out.push([s, x, y]) }; };
const view = { x: 640, y: 360, width: 1280, height: 720, font: 'sans', ink: '#fff', line: '#0f0' }, project = (x, y, z) => ({ x: 640 + x * 30, y: 360 - y, behind: z > 0 });

test('Iris : PV, résistances et faiblesse de la cible visée, une seule fiche, le temps du Bio Scanner', async () => {
  const s = field({ hero: 'Iris' }), a = still(s, 'Z041', 0, -14), b = still(s, 'Z042', 6, -14); a.resist = { Corrosion: 0.2 }; a.plate = 40; const c = pen(); assert.equal(drawScan(c, s, project, view), null); s.active.cooldown = 0; run(s, STEP, { skill: true }); assert.ok(scanned(s, a) && scanned(s, b));
  const r = drawScan(c, s, project, view); assert.equal(r.foe, a); assert.equal(c.out.length, 3); assert.match(r.rows[0], new RegExp(`${Math.ceil(a.hp)} / ${Math.ceil(a.max)} PV`)); assert.equal(r.rows[1], 'Faible : Glace'); assert.match(r.rows[2], /Feu \(immunité\), Corrosion −20 %, plaque 40/);
  assert.ok(r.left > view.x + 60 || r.left + r.w < view.x - 60, 'le réticule reste libre'); assert.equal(drawScan(pen(), s, project, { ...view, x: 100 }), null); await english(); setLang('en'); assert.equal(reading(s, a).weak, 'Weak to: Ice'); assert.match(reading(s, a).resist, /Fire \(immune\)/); setLang('fr'); run(s, 8.5); assert.ok(!scanned(s, a));
});
test('Iris n’enlève pas une cible à observer, et le Deep Scan reste affiché', () => {
  const s = field({ hero: 'Iris' }), f = still(s, 'Z001', 0, -14); s.active.cooldown = 0; run(s, STEP, { skill: true }); assert.ok(!f.scanned);
  const t = field({ weapon: 'W058', evolution: 'W058-E03' }), g = still(t, 'Z021', 0, -10, { hp: 5000 }); t.damage(g, 'torso', 1, g, { x: 0, y: 0, z: -1 }, 5, { damage: 5, source: 'main', weapon: t.base }); for (const fn of [t.base.touch].flat()) fn?.(t, { foe: g, weapon: t.base }); run(t, 0.1); assert.ok(scanned(t, g)); assert.equal(drawScan(pen(), t, project, view).foe, g);
});
test('Omega : quatre profils et le tour de rôle en boutique, appliqués au départ du jour, pour chaque joueuse', () => {
  const s = new Siege({ seed: 4, platform: 'T020' }), ui = { app: { game: s, options: { learned: {} } } }; s.startDay(); s.endDay(); s.offers = []; const html = shop.view(ui, {}); assert.match(flat(html), /Profil d’Omega.*À tour de rôle.*Demain : Rempart.*Assaut.*Rempart.*Vitesse.*Soutien/); assert.match(html.raw, /data-act="profile" data-arg="Vitesse"/);
  const now = s.hull.profile; assert.ok(COMMANDS.setProfile(s, 'Vitesse')); assert.equal(s.hull.profile, now, 'pas avant demain'); s.startDay(); assert.equal(s.hull.profile, 'Vitesse'); assert.equal(COMMANDS.setProfile(s, 'Assaut'), false, 'pas en combat'); s.endDay(); assert.ok(COMMANDS.setProfile(s, null)); s.startDay(); assert.equal(s.hull.profile, 'Vitesse', 'troisième jour, troisième profil');
  assert.doesNotMatch(shop.view({ app: { game: field({}, []), options: { learned: {} } } }, {}).raw, /data-act="profile"/); assert.ok(validAct(['setProfile', 'Soutien']) && validAct(['setProfile', null])); for (const v of ['x', '__proto__', 3, undefined]) assert.ok(!validAct(['setProfile', v]));
  const t = new Siege({ seed: 5, mode: 'MODE011', crisis: '0', second: { hero: 'Raven', weapon: 'W009', platform: 'T020' } }); assert.ok(COMMANDS.second(t, 'setProfile', 'Rempart')); t.startDay(); assert.equal(t.second.own.hull.profile, 'Rempart');
});
test('Longshot : portée +50 % pour de vrai, second canon compris, zoom ×1,5', () => {
  const far = (weapon, platform) => new Siege({ seed: 4, weapon, platform }).base, a = weaponStats('W027'), b = far('W027', 'T010'); assert.ok(a.falloff); assert.deepEqual(b.falloff.slice(0, 2), a.falloff.slice(0, 2).map(v => v * 1.5)); assert.deepEqual(far('W027', 'T001').falloff, a.falloff);
  const c = weaponStats('W055'); assert.ok(c.range > 0); assert.ok(near(far('W055', 'T010').range, c.range * 1.5)); const s = new Siege({ seed: 4, platform: 'T010' }), t = new Siege({ seed: 4 }); assert.ok(near(1 + t.sum('shotSpeed'), 1)); assert.ok(near(s.sum('shotSpeed'), 0.5));
  const hurt = platform => { const s = field({ weapon: 'W027', platform }), f = still(s, 'Z021', 0, -14, { hp: 5000 }); s.damage(f, 'torso', 1, f, { x: 0, y: 0, z: -1 }, 19.5, { damage: 100, source: 'main', weapon: s.base }); return f.max - f.hp; }; assert.ok(hurt('T010') > hurt('T001') * 1.2);
});
// Commandes d'une main : souris qui tremble et part par à-coups, caméra qui suit la pilote.
const hand = seed => { let a = 0, b = 0, x = 0; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647 - 0.5; return i => { a += r() * 0.004 + (i % 97 < 12 ? 0.01 : 0) * (i % 2 ? 1 : 0.8); b = b * 0.95 + r() * 0.002; x += Math.sin(i / 80) * 0.08; const l = Math.hypot(Math.sin(a), b, Math.cos(a)); return { fire: i % 40 < 30, reload: i % 400 === 0, move: Math.sign(Math.sin(i / 80)), aim: { o: { x, y: 4.1, z: 8.3 }, d: { x: Math.sin(a) / l, y: b / l, z: -Math.cos(a) / l } } }; }; };
test('journal : compressé sans perte, une ou deux joueuses, et six heures de combat dans la même place', () => {
  const j = new Journal({ seed: 1 }), h = hand(7), g = { phase: 'shop', stats: {}, foes: [], gens: [] }, raw = []; for (let i = 0; i < 20000; i++) { const input = h(i); if (i % 5000 > 4000) input.input2 = h(i + 9); raw.push(j.step(input)); if (i % 7000 === 0) j.act('repair'); }
  const text = j.text(g), d = JSON.parse(text), size = d.parts.reduce((n, p) => n + JSON.stringify(p).length + 1, 0); assert.ok(Math.abs(j.size - size) < 200, `${j.size} ${size}`); const hours = LIMIT / (size / 20000) / 216000; assert.ok(hours > 4, `${hours.toFixed(1)} h`);
  let n = 0; for (const p of d.parts) if (typeof p === 'string') { const b = bytesOfPart(p); assert.equal(b.length % 16, 0); for (let i = 0; i < b.length; i += 16) n += b[i + 3]; } assert.equal(n, 20000 + raw.filter(i => i.input2).length);
  const wild = new Uint8Array(16 * 900); let s = 5; for (let i = 0; i < wild.length; i++) wild[i] = (s = s * 48271 % 2147483647) & 255; for (let i = 3; i < wild.length; i += 16) wild[i] ||= 1; assert.deepEqual(expand(squeeze(wild)), wild); assert.deepEqual([...squeeze(wild)], [...squeeze(expand(squeeze(wild)))]);
});
test('journal : une partie d’avant se relit, se compresse, et un texte abîmé est refusé', async () => {
  const c = cleanConfig({ seed: 4, second: {} }), g = new Siege(structuredClone(c)), j = new Journal(c), h = hand(3); g.startDay(); j.act('startDay'); for (let i = 0; i < 400; i++) g.step(STEP, j.step({ ...h(i), input2: h(i + 50) })); const text = j.text(g), d = JSON.parse(text), again = t => replay(t, k => new Siege(structuredClone(k)), STEP, () => {}, (g, v) => v, COMMANDS);
  const old = JSON.stringify({ ...d, parts: d.parts.map(p => (typeof p === 'string' ? btoa(String.fromCharCode(...bytesOfPart(p))) : p)) }); assert.ok(old.length > text.length * 3); for (const t of [text, old]) { assert.ok(cleanJournal(t)); assert.ok(runOk(JSON.parse(t), VERSION, ['startDay'])); const o = await again(t); assert.equal(o.journal.text(o.game), text); }
  const i = d.parts.findIndex(p => typeof p === 'string'), bad = p => { const x = structuredClone(d); x.parts[i] = p; return JSON.stringify(x); }; for (const p of ['~', '~AAAA', '~' + btoa('\xff\xffabc'), d.parts[i].slice(0, 60)]) assert.equal(cleanJournal(bad(p)), null, p.slice(0, 20));
});
