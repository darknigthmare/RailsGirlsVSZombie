import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { campaign, data, playRun } from '../tools/bible/simulate.mjs';

const dir = new URL('../docs/bible/', import.meta.url);
const read = name => readFileSync(new URL(name, dir), 'utf8');
const ids = (prefix, count, width = 3) => Array.from({ length: count }, (_, i) => prefix + String(i + 1).padStart(width, '0'));
// Identifiants en première colonne d'un tableau.
const rows = (text, prefix) => [...text.matchAll(new RegExp(`^\\| (${prefix}\\d+) \\|`, 'gm'))].map(m => m[1]);

const catalogs = [
  ['04-heroines.md', 'H', 20], ['05-arsenal.md', 'T', 20],
  ['06-bestiaire.md', 'Z', 80], ['09-roguelite.md', 'U', 200], ['08-monde-campagne.md', 'M', 20],
  ['16-modes-dlc.md', 'MODE', 24], ['16-modes-dlc.md', 'DLC', 16], ['03-combat.md', 'SYN', 28],
  ['02-classic-siege.md', 'GEN', 12, 2], ['03-combat.md', 'SW', 10, 2], ['03-combat.md', 'DU', 10, 2],
  ['11-elysium.md', 'MG', 12, 2], ['06-bestiaire.md', 'HF', 20, 2]
];
for (const [file, prefix, count, width] of catalogs)
  test(`${file} : ${count} entrées ${prefix}, dans l'ordre et sans doublon`, () => assert.deepEqual(rows(read(file), prefix), ids(prefix, count, width)));

// Les 60 armes classiques, puis les 20 armes alternatives W101 à W120.
test('05-arsenal.md : 60 entrées W et 20 alternatives, dans l\'ordre et sans doublon', () =>
  assert.deepEqual(rows(read('05-arsenal.md'), 'W'), [...ids('W', 60), ...ids('W', 20, 2).map(id => 'W1' + id.slice(1))]));

test('30 boss : Executioner détaillé et 29 fiches', () =>
  assert.deepEqual(['B001', ...rows(read('07-boss.md'), 'B')], ids('B', 30)));

test('chaque tableau a un nombre de colonnes constant', () => {
  for (const file of readdirSync(dir).filter(f => f.endsWith('.md'))) {
    let width = 0;
    read(file).split('\n').forEach((line, i) => {
      if (!line.startsWith('|')) { width = 0; return; }
      const cells = line.split('|').length;
      if (width) assert.equal(cells, width, `${file}:${i + 1}`);
      width = cells;
    });
  }
});

test('les liens internes pointent vers des fichiers existants', () => {
  for (const file of readdirSync(dir).filter(f => f.endsWith('.md')))
    for (const [, target] of read(file).matchAll(/\]\((?!https?:)([^)#]+)/g))
      assert.ok(existsSync(new URL(target, dir)), `${file} → ${target}`);
});

test('les signatures vestimentaires existent dans le registre des 300 costumes', () => {
  const annex = read('18-annexe-catalogues.md');
  const costumes = new Set([...annex.matchAll(/`C\d{3}` ([^·\n]+)/g)].map(m => m[1].trim()));
  const table = read('10-costumes-glamour.md').split('\n').filter(l => /^\| H\d{3} /.test(l));
  assert.equal(table.length, 20);
  const missing = table.flatMap(l => l.split('|').slice(2, -1).map(s => s.trim())).filter(n => !costumes.has(n));
  assert.deepEqual(missing, []);
});

test('les budgets de DLC tombent sur le total annoncé', () => {
  const sum = [0, 0, 0, 0, 0, 0];
  for (const [, b] of read('16-modes-dlc.md').matchAll(/^\| DLC\d+ \|[^|]+\| ([\d/]+) \|/gm)) b.split('/').forEach((n, i) => (sum[i] += Number(n)));
  assert.equal(sum.join('/'), '44/79/233/295/87/720');
});

test('les PV et coûts du bestiaire correspondent aux données du Classic Siege', () => {
  const text = read('06-bestiaire.md');
  for (const [id, z] of Object.entries(data.infected)) {
    const cells = text.match(new RegExp(`^\\| ${id} \\|.*$`, 'm'))[0].split('|').map(s => s.trim());
    assert.deepEqual([cells[2], cells[3], cells[4], cells[5]], [z.name, String(z.hp), String(z.speed).replace('.', ','), String(z.cost)]);
  }
});

test('dix journées, 660 secondes', () => {
  assert.equal(data.days.length, 10);
  assert.equal(data.threat.length, 10);
  assert.equal(data.days.reduce((a, b) => a + b), 660);
});

test('la simulation est déterministe', () =>
  assert.deepEqual(playRun({ profile: 'regulier', seed: 7 }), playRun({ profile: 'regulier', seed: 7 })));

test('équilibrage : construire est nécessaire, chaque crise a son public', () => {
  const rate = (profile, crisis) => campaign({ profile, crisis }, 80).winRate;
  assert.equal(rate('expertSansConstruire', 'I'), 0);
  assert.ok(rate('debutant', '0') > 0.15, 'débutant en Crise 0');
  const regular = rate('regulier', 'I');
  assert.ok(regular > 0.55 && regular < 0.9, `régulier en Crise I : ${regular}`);
  assert.ok(rate('expert', 'III') > 0.75, 'expert en Crise III');
  assert.equal(rate('expert', 'IV'), 0);
});

test('météo : dix états, vingt cartes, aucun état inconnu', () => {
  const text = read('19-rendu-next-gen.md');
  assert.deepEqual(rows(text, 'MET'), ids('MET', 10, 2));
  assert.deepEqual(rows(text, 'M'), ids('M', 20));
  for (const [, n] of text.matchAll(/MET(\d+)/g)) assert.ok(Number(n) >= 1 && Number(n) <= 10, `MET${n}`);
});

test('budget GPU : la somme correspond au total et tient dans une image à 60/s', () => {
  const section = read('19-rendu-next-gen.md').split('## Budgets')[1].split('Une image à 60/s')[0];
  const values = [...section.matchAll(/^\| [^|*]+ \| (\d+,\d+) \|$/gm)].map(m => Number(m[1].replace(',', '.')));
  const total = Number(section.match(/\*\*Total\*\* \| \*\*(\d+,\d+)/)[1].replace(',', '.'));
  assert.equal(values.length, 10);
  assert.ok(Math.abs(values.reduce((a, b) => a + b) - total) < 1e-9);
  assert.ok(total < 1000 / 60);
});
