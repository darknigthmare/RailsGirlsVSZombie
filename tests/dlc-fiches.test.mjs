// Les fiches docs/bible/dlc/dNN.md : titres, colonnes, nombre de lignes égal au budget de 16-modes-dlc.md, identifiants et noms uniques, noyau complet.
// Une fiche absente n'est pas une faute : les extensions arrivent une par une.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
const root = new URL('../', import.meta.url), read = p => readFileSync(new URL(p, root), 'utf8');
const bible = JSON.parse(read('src/data/bible.json')), folder = new URL('docs/bible/dlc/', root);
const budgets = Object.fromEntries([...read('docs/bible/16-modes-dlc.md').matchAll(/^\| DLC0(\d\d) \|[^|]+\| ([\d/]+) \|/gm)].map(([, n, b]) => [`D${n}`, b.split('/').map(Number)]));
const TITLES = ['Promesse', 'Mécanique', 'Récit', 'Héroïnes', 'Cartes', 'Armes', 'Infectés', 'Boss', 'Tenues', 'Noyau'];
// Dans l'ordre du budget : [titre, lettre, colonnes].
const TABLES = [
  ['Héroïnes', 'H', 'ID|Nom|Âge|Taille|Métier|Verbe|Passif|Active|Signature|Défense'],
  ['Cartes', 'M', 'ID|Nom|Forme du rail|Générateurs|Lumière|Objet à activer|Ce qu\'elle change'],
  ['Armes', 'W', 'ID|Nom|Famille|Puissance/Cadence/Contrôle|Nature de tir|Évolution'],
  ['Infectés', 'Z', 'ID|Nom|PV|Vitesse|Coût|Comportement|Parade|Silhouette'],
  ['Boss', 'B', 'ID|Nom|Carte|Phases|Point faible|Ce qu\'il demande'],
  ['Tenues', 'C', 'ID|Nom|Héroïne|Pièces|Niveau']
];
const CORE = { H: 1, M: 1, W: 3, Z: 5, B: 1, C: 3 }, LEVELS = ['Tactical', 'Glamour', 'Ecchi', 'Ecchi accentué'];
const cells = line => line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()), number = text => Number(text.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.'));
const plain = text => text.toLowerCase().replace(/[’']/g, "'").trim();
const files = existsSync(folder) ? readdirSync(folder).filter(f => /^d\d\d\.md$/.test(f)).sort() : [];
function load(file) {
  const text = readFileSync(new URL(file, folder), 'utf8').replace(/’/g, "'"), id = file.slice(0, 3).toUpperCase(), titles = [...text.matchAll(/^## (.+)$/gm)].map(m => m[1].trim());
  const part = title => text.split(/^## /m).find(p => p.startsWith(title + '\n')) ?? '';
  // Seul compte le tableau qui commence par la colonne ID : une fiche peut en avoir d'autres.
  const table = title => { const lines = part(title).split('\n'), at = lines.findIndex(l => /^\| *ID *\|/.test(l)), rows = []; if (at < 0) return null; for (let i = at + 2; lines[i]?.startsWith('|'); i++) rows.push(cells(lines[i])); return { head: cells(lines[at]).join('|'), rows }; };
  return { id, text, titles, part, tables: Object.fromEntries(TABLES.map(([t, k]) => [k, table(t)])) };
}
const sheets = files.map(load);

for (const s of sheets) {
  test(`${s.id} : les dix titres dans l'ordre, les colonnes et le budget`, () => {
    assert.ok(budgets[s.id], 'extension inconnue'); assert.deepEqual(s.titles, TITLES);
    TABLES.forEach(([title, k, head], i) => {
      const t = s.tables[k], want = budgets[s.id][i]; if (!want && !t) return; assert.ok(t, title); assert.equal(t.head, head, title);
      assert.deepEqual(t.rows.map(r => r[0]), Array.from({ length: want }, (_, n) => `${s.id}-${k}${String(n + 1).padStart(2, '0')}`), title);
      for (const r of t.rows) { assert.equal(r.length, head.split('|').length, r[0]); assert.ok(r.every(c => c.length), `case vide : ${r[0]}`); }
    });
  });
  test(`${s.id} : des valeurs que le jeu sait lire`, () => {
    const { H, M, W, Z, B, C } = Object.fromEntries(TABLES.map(([, k]) => [k, s.tables[k]?.rows ?? []])), heroes = H.map(h => h[1]), maps = M.map(m => m[0]), families = new Set(Object.values(bible.weapons).map(w => w.family));
    for (const h of H) { assert.ok(number(h[2]) >= 25, `${h[1]} : 25 ans au moins`); assert.ok(number(h[3]) >= 150 && number(h[3]) <= 200, `${h[1]} : taille en centimètres`); }
    for (const w of W) { assert.ok(families.has(w[2]), `${w[0]} : famille ${w[2]}`); assert.match(w[3], /^\d{1,3}\/\d{1,3}\/\d{1,3}$/, w[0]); assert.ok(w[3].split('/').every(n => +n <= 100), w[0]); }
    for (const z of Z) { assert.ok(number(z[2]) > 0 && number(z[4]) > 0 && number(z[3]) >= 0, `${z[0]} : PV, vitesse, coût`); assert.ok(number(z[4]) <= 25, `${z[0]} : coût hors échelle`); }
    for (const b of B) assert.ok(maps.some(m => b[2].includes(m)), `${b[0]} : carte ${b[2]}`);
    for (const c of C) { assert.ok(s.id === 'D07' || heroes.includes(c[2]), `${c[0]} : héroïne ${c[2]}`); assert.ok(LEVELS.includes(c[4]), `${c[0]} : niveau ${c[4]}`); }
    for (const k of ['Z', 'W']) { const at = k === 'Z' ? 5 : 4, seen = (s.tables[k]?.rows ?? []).map(r => plain(r[at])); assert.equal(new Set(seen).size, seen.length, `${k} : deux lignes au même texte`); }
  });
  test(`${s.id} : aucun identifiant cité n'est inventé, et le noyau est complet`, () => {
    const known = new Set(Object.values(s.tables).flatMap(t => t?.rows.map(r => r[0]) ?? []));
    for (const [id] of s.text.matchAll(new RegExp(`${s.id}-[A-Z]\\d\\d`, 'g'))) assert.ok(known.has(id), `${id} n'existe pas`);
    if (!known.size) return;
    // Le noyau peut citer ses identifiants un par un ou par plage : « D01-Z01 à D01-Z05 ».
    const core = new Set(); const text = s.part('Noyau');
    for (const [, k, a, b] of text.matchAll(new RegExp(`${s.id}-([A-Z])(\\d\\d)(?:\`? à \`?(?:${s.id}-)?[A-Z]?(\\d\\d))?`, 'g'))) for (let n = +a; n <= +(b ?? a); n++) core.add(`${s.id}-${k}${String(n).padStart(2, '0')}`);
    for (const [k, n] of Object.entries(CORE)) assert.equal([...core].filter(id => id[4] === k).length, n, `noyau, lettre ${k}`);
    const row = id => s.tables[id[4]].rows.find(r => r[0] === id), pick = k => [...core].filter(id => id[4] === k).map(row), [hero] = pick('H'), [map] = pick('M'), [boss] = pick('B');
    assert.ok(boss[2].includes(map[0]), 'le boss du noyau vit sur la carte du noyau'); for (const c of pick('C')) assert.equal(c[2], hero[1], 'les tenues du noyau vont à son héroïne');
  });
  test(`${s.id} : chaque tableau garde le même nombre de colonnes`, () => { let width = 0; s.text.split('\n').forEach((line, i) => { if (!line.startsWith('|')) { width = 0; return; } const n = line.split('|').length; if (width) assert.equal(n, width, `ligne ${i + 1}`); width = n; }); });
}
test('deux extensions n\'emploient pas le même nom, et aucune ne reprend un nom du jeu de base', () => {
  const taken = new Map(); for (const [k, names] of Object.entries({ H: [bible.heroes], M: [bible.maps], W: [bible.weapons], Z: [bible.infected], B: [bible.bosses], C: [bible.costumes, bible.legends] })) for (const list of names) for (const x of Object.values(list)) taken.set(k + plain(x.name), x.id);
  const twice = []; for (const s of sheets) for (const [k, t] of Object.entries(s.tables)) for (const r of t?.rows ?? []) { const key = k + plain(r[1]); if (taken.has(key)) twice.push(`${r[0]} ${r[1]} = ${taken.get(key)}`); taken.set(key, r[0]); }
  assert.deepEqual(twice, []);
});
