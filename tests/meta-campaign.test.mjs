// Campagne, missions, textes et fins.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, bible, rng, STEP } from '../src/sim/siege.js';
import { Profile } from '../src/meta/profile.js';
import * as camp from '../src/meta/campaign.js';
import { STORY, storyOf } from '../src/meta/story.js';
import { CHAPTERS } from '../src/sim/modes/chapters.js';
import { addReputation, donate, partners } from '../src/meta/factions.js';

const HEROES = Object.values(bible.heroes).map(h => h.name), words = t => t.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
const win = (config, more = {}) => { const g = new Siege({ seed: 5, ...config }); g.day = g.lastDay; g.time = 900; g.phase = 'victory'; g.stats.kills = 900; g.slain = [config.boss ?? 'B001']; g.boss = { id: g.slain[0], name: 'x' }; g.bossTime = 90; Object.assign(g, more); return g; };
function career(edit = () => {}, more = {}) { const p = new Profile(), outs = []; for (let n = 1; n <= 20; n++) { edit(p, n); const cfg = camp.chapterConfig(p, n); assert.ok(cfg, `chapitre ${n}`); outs.push(camp.settle(p, win(cfg, more))); } return { p, outs }; }

test('120 archives, six par carte, six types, 40 à 90 mots, textes distincts', () => {
  const A = camp.ARCHIVES; assert.equal(A.length, 120); assert.equal(new Set(A.map(a => a.id)).size, 120); assert.equal(new Set(A.map(a => a.text)).size, 120); assert.equal(new Set(A.map(a => a.title)).size, 120);
  for (const m of Object.keys(bible.maps)) { const l = A.filter(a => a.map === m); assert.equal(l.length, 6, m); assert.ok(new Set(l.map(a => a.type)).size >= 5, m); }
  for (const a of A) { const n = words(a.text); assert.ok(n >= 40 && n <= 90, `${a.id} : ${n} mots`); assert.ok(a.author && a.title); assert.ok(!/[^’\s]'[^\s]/.test(a.text), a.id); }
});

test('vingt chapitres écrits : briefing, appel radio, 4 à 8 répliques de fin, voix connues', () => {
  const others = new Set(['Marcus', 'Martha', 'Father Ash', 'Steel', 'Omega']), met = new Set(['Ashley']);
  for (const ch of bible.chapters) {
    const s = STORY[ch.number], own = new Set([...met, ...ch.recruits]); assert.ok(s.briefing.length >= 2 && s.radio.length >= 1); const p = new Profile(), o = storyOf(ch.number, p); assert.ok(o.outro.length >= 4 && o.outro.length <= 8, `${ch.number} : ${o.outro.length}`);
    // Aurora parle une fois sur les ondes avant d'être recrutée : c'est le mystère du chapitre 13.
    for (const l of [...s.briefing, ...s.radio, ...s.outro]) { assert.ok(others.has(l.who) || own.has(l.who) || (ch.number === 13 && l.who === 'Aurora'), `${ch.number} ${l.who}`); assert.ok(l.text.length < 260, l.text); } for (const r of ch.recruits) met.add(r);
  }
  for (const h of HEROES) for (const back of [false, true]) for (const n of [19, 20]) { const p = new Profile(); p.data.campaign.away = { name: h }; if (back) p.data.heroes[h].events[Object.keys(p.data.heroes[h].events)[0] ?? 'EVT001'] = true; const s = storyOf(n, p), all = [...s.briefing, ...s.radio, ...s.outro]; assert.ok(!all.some(l => l.text.includes('{absente}'))); assert.ok(s.outro.length >= 4 && s.outro.length <= 8, `${h} ${n} ${s.outro.length}`); if (n === 19 || !back) assert.ok(!all.some(l => l.who === h), `${h} parle au ${n}`); }
});

test('chaque appel radio tombe pendant son chapitre, et la façade du chapitre 1 cède avant la fin', () => {
  for (const ch of bible.chapters) for (const r of STORY[ch.number].radio) { const day = r.day ?? r[0]; assert.ok(day >= 1 && day <= (CHAPTERS[ch.number].days ?? CHAPTERS[ch.number].waves), `chapitre ${ch.number}, jour ${day}`); }
  const told = (config, day) => { const s = new Siege({ seed: 5, ...config }); while (s.day < day) { if (s.phase !== 'combat') s.startDay(); if (s.day < day) { while (s.phase === 'combat') { s.queue = []; s.foes = []; s.step(STEP, {}); } s.events.length = 0; } } return s; };
  const one = camp.chapterConfig(new Profile(), 1), title = s => s.events.find(e => e.type === 'map' && e.kind === 'facade')?.title;
  assert.equal(title(told(one, 3)), 'La façade ouest se fissure'); const six = told(one, 6); assert.equal(title(six), 'La façade ouest a cédé'); assert.equal(six.decor.breach, true);
  const radio = STORY[1].radio.find(r => (r.who ?? r[1]) === 'Ashley'); assert.equal(radio.day ?? radio[0], 6);
  assert.equal(told({ ...one, breach: false }, 6).decor.breach, false, 'une partie d’avant garde sa façade');
  assert.equal(told({}, 6).decor.breach, false); assert.equal(told({}, 9).decor.breach, true);
});

test('campagne entière : ordre, recrues, civils, départ au chapitre 19, archives sans doublon', () => {
  const q = new Profile(); assert.equal(camp.chapterConfig(q, 2), null); assert.equal(camp.chapters(q)[0].state, 'open'); assert.equal(camp.chapters(q)[1].state, 'locked');
  const { p, outs } = career(); assert.deepEqual(HEROES.filter(h => !p.has('heroes', h)), []); assert.ok(outs[17].chapter.away); assert.equal(camp.absent(p, 19), camp.away(p).name); const a = p.data.campaign.archives; assert.equal(new Set(a).size, a.length); assert.ok(a.length >= 40);
  const v = p.data.campaign.civilians; assert.ok(v.saved > 0 && v.saved <= v.total); assert.equal(v.total, camp.CIVILIANS.reduce((x, y) => x + y)); const gone = camp.away(p).name; assert.notEqual(camp.chapterConfig(p, 19, '0', { hero: gone }).hero, gone); p.data.heroes[gone].events = { EVT001: true }; assert.equal(camp.absent(p, 20), null);
  for (const c of camp.CHOICES) for (const o of c.options) { const r = camp.choose(p, c.id, o.id); assert.ok(r); } const before = JSON.stringify(p.data.resources); camp.choose(p, 'steel', 'sign'); camp.choose(p, 'steel', 'take'); assert.equal(JSON.stringify(p.data.resources), before, 'un choix ne paie qu’une fois');
  const lost = win(camp.chapterConfig(p, 3)); lost.phase = 'defeat'; assert.equal(camp.completeChapter(p, lost).won, false); while (p.data.campaign.archives.length < 120) { const n = p.data.campaign.archives.length; for (let k = 1; k <= 20; k++) camp.settle(p, win(camp.chapterConfig(p, k))); assert.ok(p.data.campaign.archives.length > n); }
});

test('les cinq fins sont atteignables, dans l’ordre de priorité, puis toutes rejouables', () => {
  assert.deepEqual(camp.ENDINGS.map(e => e.id), ['omega', 'elysium', 'genesis', 'humanity', 'lasthope']); for (const e of camp.ENDINGS) assert.ok(e.scenes.length >= 6 && e.name && e.condition && e.image, e.id);
  const ruin = { civilians: { saved: 0, total: 10 } }, good = { civilians: { saved: 10, total: 10 } }, end = r => r.outs.at(-1).chapter.ending;
  const last = career(undefined, ruin); assert.equal(end(last).id, 'lasthope'); assert.ok(end(last).scenes.some(s => /Dix-neuf silhouettes/.test(s.text))); assert.ok(!end(last).scenes.some(s => /Vingt silhouettes/.test(s.text)));
  assert.equal(end(career(undefined, good)).id, 'humanity');
  assert.equal(end(career((p, n) => { if (n === 20) { for (let k = 1; k < 20; k++) for (let i = 0; i < 2; i++) camp.settle(p, win(camp.chapterConfig(p, k), good)); p.data.heroes.Iris.events.EVT160 = true; } }, good)).id, 'genesis');
  // Trois partenaires avec les seuls gains de missions et de dons, sans toucher aux points à la main.
  const ely = career((p, n) => { if (n !== 20) return; for (const m of camp.MISSIONS) if (camp.missionsOf(p).find(o => o.id === m.id).state === 'open') camp.settle(p, win(camp.missionConfig(m.id, p))); p.grant({ R01: 4e5, R02: 8000 }); for (const f of ['F04', 'F07', 'F10']) for (let i = 0; i < 25 && p.data.factions[f] < 80; i++) donate(p, f); assert.ok(partners(p) >= 3); }); assert.equal(end(ely).id, 'elysium');
  const om = career((p, n) => { if (n !== 20) return; for (const b of ['B017', 'B018', 'B025']) p.data.codex.bosses[b] = 1; camp.choose(p, 'omega', 'accept'); for (const f of Object.keys(p.data.factions)) addReputation(p, f, 200); }); assert.equal(end(om).id, 'omega');
  for (const e of camp.ENDINGS) assert.ok(camp.seeEnding(last.p, e.id)); assert.equal(last.p.data.campaign.endings.length, 5); assert.equal(camp.seeEnding(new Profile(), 'lasthope'), null);
});

test('60 missions : trois par carte, répartition de la page 09, une par événement personnel', () => {
  const by = {}, maps = {}; for (const m of camp.MISSIONS) { by[m.type] = (by[m.type] ?? 0) + 1; maps[m.map] = (maps[m.map] ?? 0) + 1; assert.ok(m.text.length > 60 && m.goal && camp.missionConfig(m.id)); }
  assert.equal(camp.MISSIONS.length, 60); assert.ok(Object.values(maps).every(n => n === 3) && Object.keys(maps).length === 20); assert.deepEqual(by, { Sauvetage: 12, Récupération: 10, Reconnaissance: 8, Défense: 10, Recherche: 10, Personnelles: 10 }); for (const h of HEROES) assert.ok(camp.MISSIONS.some(m => m.hero === h), h);
});

// Joueur automatique simple, équipement de base : il vise le corps du plus proche et suit la consigne de la mission.
function play(mission, seed) {
  const s = new Siege({ ...camp.missionConfig(mission.id), seed }), r = mission.rule; let guard = 0; s.startDay();
  while (s.phase !== 'victory' && s.phase !== 'defeat' && guard++ < 60 * 1500) {
    if (s.phase === 'shop') { s.startDay(); continue; } const eye = { x: s.pilot.x, y: 2, z: s.pilot.z }, at = t => { const d = { x: t.x - eye.x, y: t.y - eye.y, z: t.z - eye.z }, l = Math.hypot(d.x, d.y, d.z); return { o: eye, d: { x: d.x / l, y: d.y / l, z: d.z / l } }; };
    const foes = s.foes.filter(f => !f.docile && f.hp > 0), near = foes.sort((a, b) => Math.hypot(a.x - eye.x, a.z - eye.z) - Math.hypot(b.x - eye.x, b.z - eye.z))[0], spot = r.kind === 'scan' && s.mission.spots[s.mission.progress];
    const observe = spot && (!near || Math.hypot(near.x - eye.x, near.z - eye.z) > 14), aim = observe ? at(spot) : near && at({ x: near.x, y: (near.y ?? 0) + near.h * 0.6, z: near.z });
    // Prélever de près : attendre qu'ils approchent. Épargner : ne pas tirer si un docile est dans l'axe.
    const far = r.kind === 'near' && near && Math.hypot(near.x - s.pilot.x, near.z - s.pilot.z) > r.radius - 0.5, blocked = aim && s.foes.some(f => { if (!f.docile) return false; const x = f.x - eye.x, z = f.z - eye.z, t = x * aim.d.x + z * aim.d.z; return t > 0 && Math.hypot(x - aim.d.x * t, z - aim.d.z * t) < 1.2; });
    s.step(STEP, { aim, fire: !observe && !far && !blocked && !!near && s.gun.heat < 92, skill: r.kind !== 'docile' && !far, ultimate: r.kind !== 'docile' && !far });
  }
  return s;
}
test('les 10 missions de faction se jouent jusqu’au bout et se gagnent', { timeout: 58000 }, () => {
  const bad = []; for (const m of camp.FACTION_MISSIONS) { let ok = false, why = ''; for (let seed = 1; seed <= 3 && !ok; seed++) { const s = play(m, seed); ok = s.phase === 'victory'; why = `${s.phase} ${s.reason} ${s.mission.progress}/${s.mission.need} jour ${s.day}`; } if (!ok) bad.push(`${m.id} ${m.name} ${why}`); }
  assert.deepEqual(bad, []);
});
test('les 64 missions se jouent jusqu’au bout et se gagnent au moins une fois avec un joueur automatique', { timeout: 58000 }, () => {
  const bad = []; for (const m of [...camp.MISSIONS, ...camp.FESTIVAL_MISSIONS]) { let ok = false, why = ''; for (let seed = 1; seed <= 3 && !ok; seed++) { const s = play(m, seed); assert.ok(s.phase === 'victory' || s.phase === 'defeat', `${m.id} ${s.phase}`); assert.ok(Number.isFinite(s.stats.damage) && Number.isFinite(s.mission.progress), m.id); ok = s.phase === 'victory'; why = `${s.reason} ${s.mission.progress}/${s.mission.need} jour ${s.day}`; } if (!ok) bad.push(`${m.id} ${m.name} (${m.rule.kind}) ${why}`); }
  assert.deepEqual(bad, []);
});
