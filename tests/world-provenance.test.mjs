import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
// docs/provenance.md déclare tout ce que contient le dépôt. Un oubli se corrige là-bas, pas ici.
const root = new URL('../', import.meta.url), read = p => readFileSync(new URL(p, root)), text = p => read(p).toString(), page = text('docs/provenance.md');
const part = title => { const at = page.indexOf(`\n## ${title}\n`); assert.ok(at >= 0, title); const end = page.indexOf('\n## ', at + 4); return page.slice(at, end < 0 ? undefined : end).split('\n').filter(l => l.startsWith('| `') || /^\| (Interface|Titres) /.test(l)).map(l => l.split('|').slice(1, -1).map(c => c.trim())); };
const names = cell => [...cell.matchAll(/`([^`]+)`/g)].map(m => m[1]);
// « * » reste dans un dossier, « **/ » descend, « {a,b} » choisit.
const glob = g => new RegExp('^' + g.split(/(\*\*\/|\*|\{[^}]*\})/).map(s => (s === '**/' ? '(?:.+/)?' : s === '*' ? '[^/]*' : s[0] === '{' ? `(?:${s.slice(1, -1).split(',').join('|')})` : s.replace(/[.+?^$()|[\]\\]/g, '\\$&'))).join('') + '$');
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root }).toString().split('\0').filter(Boolean);
const declared = [...part('Fichiers du dépôt'), ...part('Images'), ...part('Consignes de travail pour les IA')].flatMap(r => names(r[0])), missing = list => { const rules = declared.map(glob); return list.filter(f => !rules.some(r => r.test(f))); };

test('chaque fichier du dépôt est déclaré, et chaque ligne sert encore', () => {
  assert.ok(files.length > 500); assert.deepEqual(missing(files), []);
  for (const g of declared) assert.ok(files.some(f => glob(g).test(f)), `plus aucun fichier : ${g}`);
  assert.deepEqual(missing(['src/ui/logo.png', 'src/audio/pluie.ogg', 'docs/bible/images/neuve.jpg', 'public/police.woff2']).length, 4, 'un fichier rapporté doit être signalé');
});
test('les images portent leur empreinte', () => { for (const [f, , , sum] of part('Images')) assert.equal(createHash('sha256').update(read(names(f)[0])).digest('hex'), names(sum)[0], f); });
test('les bibliothèques déclarées sont celles du verrou, avec leur licence', () => {
  const table = part('Bibliothèques').flatMap(([n, licence, given]) => names(n).map(g => ({ rule: glob(g), g, licence, given }))), used = new Set();
  for (const [path, p] of Object.entries(JSON.parse(text('package-lock.json')).packages)) { if (!path) continue; const name = path.split('node_modules/').at(-1), row = table.find(r => r.rule.test(name)); assert.ok(row, `bibliothèque non déclarée : ${name}`); assert.equal(p.license, row.licence, name); assert.equal(row.given, p.dev ? 'non' : 'oui', name); used.add(row.g); }
  assert.deepEqual(table.filter(r => !used.has(r.g)).map(r => r.g), []);
});
test('le code ne fait entrer ni paquet, ni police, ni fichier de l’extérieur', () => {
  const css = files.filter(f => f.endsWith('.css')).map(text).join('\n'), stacks = [...css.matchAll(/--(?:ui|head):([^;]+);/g)].map(m => m[1]), fonts = part('Polices').flatMap(r => names(r[1]));
  assert.ok(stacks.length >= 2); for (const s of stacks) for (const f of s.split(',').map(v => v.trim().replace(/"/g, ''))) assert.ok(fonts.includes(f) || ['system-ui', 'sans-serif', 'serif'].includes(f), `police non déclarée : ${f}`);
  assert.doesNotMatch(css, /@font-face|url\(/);
  for (const f of files.filter(f => /^src\/.*\.(js|css)$|^[^/]+\.html$/.test(f))) {
    const s = text(f); for (const [, m] of s.matchAll(/\b(?:from|import)\s*\(?\s*['"]([^'"./][^'"]*)['"]/g)) if (/^(@?[a-z][\w/.-]*)$/.test(m)) assert.match(m, /^three(\/|$)/, `${f} : ${m}`);
    assert.doesNotMatch(s, /[A-Za-z0-9+/]{1200,}={0,2}/, `${f} : contenu encodé`); assert.doesNotMatch(s, /<(?:script|link|img|audio)[^>]+(?:src|href)=["']https?:/, f);
  }
});
test('la construction joint la licence de three', async () => {
  const { default: config } = await import('../vite.config.js'), out = []; config.plugins.find(p => p.name === 'licences').generateBundle.call({ emitFile: f => out.push(f) });
  assert.equal(out[0].fileName, 'licences.txt'); assert.match(out[0].source, /three/); assert.match(out[0].source, /Permission is hereby granted/);
});
