// Transforme les tableaux de la bible en données du jeu : src/data/bible.json. La bible reste la seule source.
// Usage : node tools/data/build.mjs [--check]
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const dir = new URL('../../docs/bible/', import.meta.url), out = new URL('../../src/data/bible.json', import.meta.url);
const text = Object.fromEntries(readdirSync(dir).filter(f => /^\d\d-.*\.md$/.test(f)).map(f => [f.slice(0, 2), readFileSync(new URL(f, dir), 'utf8')]));
const plain = s => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|\*|`/g, '').trim();
const num = s => { const m = /-?[\d ]+(?:,\d+)?/.exec(s); return m ? Number(m[0].replace(/ /g, '').replace(',', '.')) : 0; };
// Tous les tableaux d'une page, avec leur titre de section.
function tables(page) {
  const list = []; let title = '', intro = '', now = null;
  for (const line of text[page].split('\n')) {
    if (/^#+ /.test(line)) { title = plain(line.replace(/^#+ /, '')); }
    if (!line.startsWith('|')) { now = null; continue; }
    const cells = line.split('|').slice(1, -1).map(plain);
    if (!now) list.push(now = { title, head: cells, rows: [] }); else if (!/^[-: ]*$/.test(cells.join(''))) now.rows.push(cells);
  }
  return list;
}
const rows = (page, prefix) => tables(page).flatMap(t => t.rows.filter(r => new RegExp(`^${prefix}\\d+$`).test(r[0])).map(r => Object.assign([...r], { section: t.title })));
const map = (list, f) => Object.fromEntries(list.map(r => [r[0], { id: r[0], ...f(r) }]));
const split = s => { const i = s.indexOf(' : '); return i < 0 ? { name: s, text: '' } : { name: s.slice(0, i), text: s.slice(i + 3) }; };
const head = s => s.split(' — ')[0];
const weathers = s => { const list = []; const m = s.match(/MET(\d+)((?:, \d+)*)/); if (m) for (const n of [m[1], ...m[2].split(', ').filter(Boolean)]) list.push('MET' + n); const e = s.match(/; (\d+) et (\d+) par événement/); if (e) list.push('MET' + e[1], 'MET' + e[2]); return list; };

const heroes = map(rows('04', 'H').filter(r => r.length > 7), r => ({ name: r[1], age: num(r[2]), height: num(r[3]), job: r[4], verb: r[5], platform: r[6].split(' ')[0], stats: r[7].split('/').map(Number) }));
for (const part of text['04'].split(/^## (?=H\d{3})/m).slice(1)) {
  const h = heroes[part.slice(0, 4)], line = k => { const m = part.match(new RegExp(`\\*\\*${k}[^*]*\\*\\*([^\\n]*)`)); return m ? plain(m[0]) : ''; };
  const skill = k => { const m = part.match(new RegExp(`- \\*\\*${k} — ([^*]+)\\*\\*(?: \\((\\d+) s\\))? : ([^\\n]+)`)); return m && { name: m[1].trim(), cooldown: m[2] ? Number(m[2]) : undefined, text: plain(m[3]) }; };
  const after = (k, s = part) => { const m = s.match(new RegExp(`\\*\\*${k}\\*\\* : ([^\\n]+)`)); return m ? plain(m[1]) : ''; };
  const p = part.split('\n\n').map(x => x.trim());
  Object.assign(h, { silhouette: plain((part.match(/\*\*Silhouette\*\* : (.*?) \*\*Couleurs/) ?? [])[1] ?? ''), colors: after('Couleurs'), story: plain(p.find((x, i) => i > 1 && !/^[-*#]/.test(x)) ?? ''),
    wants: plain((part.match(/\*\*Veut\*\* : (.*?) \*\*Se trompe/) ?? [])[1] ?? ''), wrong: after('Se trompe'), passive: skill('Passif'), active: skill('Active'), signature: skill('Signature'), defense: after('Défense'), voice: after('Voix'), lines: [...(after('Voix') + ' ' + after('Lien')).matchAll(/« ([^»]+) »/g)].map(m => m[1].trim()), bond: after('Lien') });
}
const look = tables('10').find(t => t.head[1] === 'Standard'); for (const r of look.rows) heroes[r[0]].outfits = r.slice(1);

const weapons = map(rows('05', 'W'), r => { const [power, rate, control] = r[2].split('/').map(Number); return { name: r[1], family: head(r.section), power, rate, control, text: r[3], evolutions: r.slice(4, 7).map((e, i) => ({ id: `${r[0]}-E0${i + 1}`, ...split(e) })) }; });
// Armes alternatives : leur famille, leur arme parente et leur histoire viennent du second tableau de la section.
for (const r of tables('05').find(t => t.head[2] === 'Descend de').rows) { const [mission] = r[4].split(' '); Object.assign(weapons[r[1]], { family: r[3], base: r[2], alt: true, hero: r[0], mission, affinity: Number(r[5].slice(1)) }); }
// Conseil de jeu d'une arme qui se joue autrement.
for (const [tip, ids] of tables('05').find(t => t.head[0] === 'Conseil').rows) for (const id of ids.split(', ')) weapons[id].tip = tip;
const platforms = map(rows('05', 'T'), r => ({ name: r[1], stats: r[2].split('/').map(Number), speed: num(r[3]), text: r[4], drawback: r[5] }));
const infected = map(rows('06', 'Z'), r => ({ name: r[1], family: r.section.split(' — ')[1], hp: num(r[2]), speed: num(r[3]), cost: num(r[4]), text: r[5], counter: r[6] }));
const costumes = {}, events = {}, hair = {};
{ let group = '', kind = ''; for (const l of text['18'].split('\n')) { if (l.startsWith('## ')) kind = l; else if (l.startsWith('### ')) group = l.slice(4).trim(); else for (const [, id, name] of l.matchAll(/`([A-Z]+\d+)` ([^·\n]+)/g)) { if (id.startsWith('EVT')) events[id] = { id, name: name.trim(), hero: group }; else if (id.startsWith('HA')) hair[id] = { id, name: name.trim() }; else if (/^C\d/.test(id)) costumes[id] = { id, name: name.trim(), collection: group }; } } }
const maps = map(rows('08', 'M'), r => ({ name: r[1], layout: r[2], gens: num(r[3]), light: r[4], effect: r[5], interaction: r[6] }));
for (const r of rows('19', 'M')) Object.assign(maps[r[0]], { weather: r[1] === 'Tous, un par secteur' ? Array.from({ length: 10 }, (_, i) => 'MET' + String(i + 1).padStart(2, '0')) : weathers(r[1]), weatherText: r[1], shot: r[2] });
const chapters = tables('08').filter(t => t.head[0] === 'Ch.').flatMap(t => t.rows.map(r => ({ number: num(r[0]), act: t.title, name: r[1].split(', ')[0], map: r[1].split(', ').pop(), boss: r[2], recruits: r[3] === '—' ? [] : r[3].split(', '), situation: r[4], mechanic: r[5], learned: r[6] })));
const cards = map(rows('09', 'U'), r => ({ name: r[1], family: head(r.section), rarity: r[2].toLowerCase(), text: r[3], ranks: num(r[4]) }));
const fusions = tables('09').find(t => t.head[0] === 'Fusion').rows.map((r, i) => ({ id: 'F' + String(i + 1).padStart(2, '0'), name: r[0], needs: r[1].split(' + '), text: r[2] }));
const generators = map(rows('02', 'GEN'), r => ({ name: r[1], hp: num(r[2]), charge: num(r[3]), price: num(r[4]), cells: r[5], text: r[6] })); generators.GEN09.charge = 1.5;
const e11 = tables('11');
const data = {
  heroes, weapons, platforms, skins: map(rows('05', 'SK'), r => ({ name: r[1], family: r[2], feat: r[3] })), legends: map(rows('10', 'C').filter(r => /^C3\d\d$/.test(r[0]) && r[3]), r => ({ name: r[1], hero: r[2], boss: r[3].split(' ')[0] })), infected, cards, fusions, generators, costumes, events, hair, maps, chapters,
  mutations: map(rows('06', 'MUT'), r => ({ name: r[1], text: r[2], sign: r[3] })), formations: map(rows('06', 'HF'), r => ({ name: r[1], text: r[2], ask: r[3] })),
  bosses: { B001: { id: 'B001', name: 'Executioner', arena: 'M001', phases: ['La sentence', 'Les barreaux', 'La rage'], ask: 'Bouger, choisir, garder son sang-froid' }, ...map(rows('07', 'B'), r => ({ name: r[1], arena: r[2], phases: r.slice(3, 6), ask: r[6] })) },
  synergies: map(rows('03', 'SYN'), r => ({ pair: r[1].split(' + '), name: r[2], text: r[3] })), supers: map(rows('03', 'SW'), r => ({ name: r[1], seconds: num(r[2]), text: r[3], sign: r[4] })), duos: map(rows('03', 'DU'), r => ({ pair: r[1].split(' + '), name: r[2], text: r[3] })),
  dayEvents: map(rows('02', 'EVH'), r => ({ name: r[1], weight: r[2], text: r[3], answer: r[4] })), weather: map(rows('19', 'MET'), r => ({ name: r[1], look: r[2], text: r[3], solar: num(r[4]) })),
  modes: map(rows('16', 'MODE'), r => ({ name: r[1], text: r[2], goal: r[3] })), dlc: map(rows('16', 'DLC'), r => ({ name: r[1], text: r[3], heroes: r[4] })),
  factions: map(rows('08', 'F'), r => ({ name: r[1], stance: r[2], wants: r[3], leader: r[4] })), missionTypes: tables('08').find(t => t.head[0] === 'Type').rows.map(r => ({ type: r[0], count: num(r[1]), example: r[2] })), endings: tables('08').find(t => t.head[0] === 'Priorité').rows.map(r => ({ priority: num(r[0]), name: r[1], condition: r[2], image: r[3] })),
  armors: Object.fromEntries(tables('10').find(t => t.head[0] === 'Profil').rows.map(r => [r[0].split(' ')[0], { id: r[0].split(' ')[0], name: r[0].split(' ').slice(1).join(' '), resist: num(r[1]) / 100, mobility: num(r[2].replace('−', '-').replace('+', '')) / 100, energy: num(r[3]) }])),
  collections: tables('10').find(t => t.head[0] === 'Collection').rows.map(r => ({ name: r[0], count: num(r[2]), look: r[3], source: r[4] })),
  minigames: map(rows('11', 'MG'), r => ({ name: r[1], text: r[2], content: r[3] })), resources: map(rows('11', 'R'), r => ({ name: r[1], text: r[2] })), affinity: e11.find(t => t.rows[0]?.[0] === 'A0').rows.map(r => ({ level: r[0], points: num(r[1]), name: r[2], opens: r[3] }))
};
const json = JSON.stringify(data, null, 1);
if (process.argv.includes('--check')) { if (readFileSync(out, 'utf8') !== json) { console.error('src/data/bible.json ne correspond plus à la bible : node tools/data/build.mjs'); process.exit(1); } }
else { writeFileSync(out, json); console.log(Object.entries(data).map(([k, v]) => k + ' ' + Object.keys(v).length).join(', '), (json.length / 1024).toFixed(0) + ' Ko'); }
