// Campagne, chapitre 8 de la bible : ce qui est annoncé contre ce qui est donné. Aucune donnée du profil n'est écrite à la main : seulement des actions du joueur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Siege } from '../src/sim/siege.js';
import { Profile } from '../src/meta/profile.js';
import * as camp from '../src/meta/campaign.js';
import * as life from '../src/ui/elysium/life.js';
import { donate, partners } from '../src/meta/factions.js';
import { AFTERMATH } from '../src/sim/modes/aftermath.js';

const win = (config, more = {}) => { const g = new Siege({ seed: 5, ...config }); g.day = g.lastDay; g.time = 900; g.phase = 'victory'; g.stats.kills = 900; g.slain = config.boss ? [config.boss] : []; g.boss = config.boss ? { id: config.boss, name: 'x' } : null; g.bossTime = 90; return Object.assign(g, more); };
const people = part => ({ civilians: { saved: Math.round(100 * part), total: 100 } }), LEFT = { mall: 'stay', radio: 'open', cells: 'shut', truth: 'trade', steel: 'sign', village: 'tell', omega: 'refuse' };
const chapter = (p, n, part, choices = {}) => { const out = camp.settle(p, win(camp.chapterConfig(p, n), people(part))); for (const c of out.chapter.choices) camp.choose(p, c.id, choices[c.id] ?? LEFT[c.id]); return out.chapter; };
const upTo = (n, part = 0.5, choices) => { const p = new Profile(); for (let k = 1; k <= n; k++) chapter(p, k, part, choices); return p; };
const mission = (p, id) => camp.settle(p, win(camp.missionConfig(id, p))).mission, ending = (p, part = 0.5) => chapter(p, 20, part).ending.id;
const text = readFileSync(new URL('../docs/bible/08-monde-campagne.md', import.meta.url), 'utf8');

test('les cinq fins s’obtiennent par les seules actions du joueur', () => {
  assert.equal(ending(upTo(19)), 'lasthope'); assert.equal(ending(upTo(19, 0.7), 0.7), 'lasthope'); assert.equal(ending(upTo(19, 0.8), 0.8), 'humanity');
  // Omega : accepter, puis vaincre les trois boss dans leurs missions. Il en manque un : pas de fin secrète.
  const boss = camp.MISSIONS.filter(m => m.rule.kind === 'boss').map(m => m.id); assert.equal(boss.length, 3);
  for (const n of [2, 3]) { const p = upTo(19, 0.5, { omega: 'accept' }); for (const id of boss.slice(0, n)) assert.ok(mission(p, id).won); assert.equal(ending(p), n === 3 ? 'omega' : 'lasthope'); }
  // Elysium : quelques missions, puis des dons payés avec ce que la campagne a rapporté.
  const e = upTo(19); for (const m of camp.missionsOf(e)) if (m.state === 'open') mission(e, m.id); for (const f of ['F01', 'F04', 'F07', 'F10']) while (partners(e) < 3 && e.data.factions[f] < 80 && donate(e, f)); assert.ok(partners(e) >= 3); assert.equal(ending(e), 'elysium');
  // Genesis : rejouer des chapitres pour les archives, vivre les soirées avec Iris jusqu'à son dixième événement.
  const g = upTo(19); for (let k = 0; g.data.campaign.archives.length < 60 && k < 100; k++) chapter(g, 1 + k % 19, 0.5); const keys = l => (l ?? []).flatMap(s => [...(s.options ?? []).flatMap(o => [o.key, ...keys(o.steps)]), ...keys(s.steps)]);
  for (let k = 0; k < 400 && !g.data.heroes.Iris.events.EVT160; k++) {
    const next = life.nextEvent(g, 'Iris'); if (next && g.data.evening.moments) { const it = life.eventsOf(g, 'Iris').find(x => x.id === next.id); assert.ok(keys(it.steps).some(o => life.finishEvent(g, it.id, o)), it.id); }
    else if (!g.data.heroes.Iris.route && life.canChoose(g, 'Iris')) life.setRoute(g, 'Iris', 'amitié'); else if (life.canTalk(g, 'Iris')) life.finishTalk(g, 'Iris'); else life.nextNight(g);
  }
  assert.ok(g.data.heroes.Iris.events.EVT160); assert.equal(ending(g), 'genesis');
});

test('74 missions : la récompense affichée est versée, puis 40 % ; réputation, archive et rappels une seule fois', () => {
  const p = upTo(20), all = [...camp.MISSIONS, ...camp.FESTIVAL_MISSIONS, ...camp.FACTION_MISSIONS], bad = []; assert.equal(all.length, 74);
  for (const m of all) for (const first of [true, false]) {
    const d = p.data, r = { ...d.resources }, rep = d.factions[m.faction], own = d.campaign.archives.length, g = win(camp.missionConfig(m.id, p)); const o = camp.completeMission(p, g), pay = Object.fromEntries(Object.keys(r).map(k => [k, first ? m.reward[k] ?? 0 : k === 'R08' ? 0 : Math.round((m.reward[k] ?? 0) * 0.4)]));
    const got = Object.fromEntries(Object.keys(r).map(k => [k, d.resources[k] - r[k]])); try { assert.deepEqual(got, pay); assert.equal(d.factions[m.faction] - rep, first && !m.festival ? Math.min(10, 100 - rep) : 0); assert.equal(d.campaign.archives.length - own, o.archives.length); assert.ok(o.archives.length <= (first && !m.festival ? 1 : 0)); assert.equal(o.loot.length, m.festival ? 1 : 0); } catch (e) { bad.push(`${m.id} ${first} ${e.message.split('\n')[0]}`); }
    if (!first) assert.equal(o.first, false);
  }
  assert.deepEqual(bad, []); const q = upTo(2), lost = win(camp.missionConfig('MIS001', q)); lost.phase = 'defeat'; const before = JSON.stringify(q.data.resources); assert.equal(camp.completeMission(q, lost).won, false); assert.equal(JSON.stringify(q.data.resources), before);
});

test('sept choix : effet et chapitres du tableau de la bible, retrouvés dans la partie', () => {
  const rows = text.split('## Les sept choix')[1].split('## Missions')[0].split('\n').filter(l => /^\|/.test(l) && !/^\|\s*(Choix|---)/.test(l)).map(l => l.split('|').slice(1, -1).map(c => c.trim())), options = camp.CHOICES.flatMap(c => c.options.map(o => ({ c, o }))); assert.equal(rows.length, 14);
  const KEYS = [[/^Boutique/, 'shopPrice'], [/^Crédits/, 'credits'], [/^Une carte de plus/, 'cardChoices'], [/^Dégâts élém/, 'elementDamage'], [/^Dégâts/, 'damage'], [/^Réparations/, 'repairPrice'], [/^Générateurs/, 'genHp'], [/^Infectés/, 'foeSpeed']];
  options.forEach(({ c, o }, i) => {
    const [, , effect, , list] = rows[i], key = KEYS.find(([r]) => r.test(effect))[1], n = Number(effect.match(/(\d+)\s*%/)?.[1] ?? 100) / 100 * (/−|moins/.test(effect) ? -1 : 1), id = `${c.id}:${o.id}`, chapters = list.split(',').map(Number);
    assert.deepEqual([...new Set(AFTERMATH[id].list.filter(e => e.at && e.kind !== 'bonus').flatMap(e => e.at))].sort((a, b) => a - b), chapters, id);
    // L'effet dure : du chapitre suivant au dernier, et jamais avant.
    const sum = (at, choices) => { const s = new Siege({ seed: 3, mode: 'MODE002', chapter: at, choices }); return s.sum(key, { gen: s.gens[0], item: {}, from: {} }); };
    for (let at = Math.max(1, c.chapter); at <= 20; at++) assert.ok(Math.abs(sum(at, { [c.id]: o.id }) - sum(at, {}) - (at > c.chapter ? n : 0)) < 1e-9, `${id} chapitre ${at}`);
  });
});

test('changer d’avis rend exactement ce que le premier choix avait changé, même au plafond', () => {
  for (const c of camp.CHOICES) for (const [a, b] of [[0, 1], [1, 0]]) for (const start of [null, 97, -97]) {
    const p = upTo(c.chapter - 1); camp.settle(p, win(camp.chapterConfig(p, c.chapter), people(0.5))); if (start != null) for (const f of Object.keys(p.data.factions)) p.data.factions[f] = start;
    const q = new Profile(structuredClone(p.data)); camp.choose(p, c.id, c.options[a].id); camp.choose(p, c.id, c.options[b].id); camp.choose(q, c.id, c.options[b].id);
    assert.deepEqual(p.data.factions, q.data.factions, `${c.id} ${start}`); assert.equal(camp.civilianShare(p), camp.civilianShare(q));
  }
});
