// Calcule src/render/pilots/couverture.js : quels points du corps chaque coupe couvre, à chaque niveau. À relancer quand une pièce ou une recette change. « --check » compare sans écrire.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const FILE = new URL('../../src/render/pilots/couverture.js', import.meta.url); if (!existsSync(FILE)) writeFileSync(FILE, 'export const COVERAGE = ``, CLOTH = ``, HEART = ``;\n');
const { build } = await import('./couverture-outils.mjs'), text = await build();
if (process.argv.includes('--check')) { const same = readFileSync(FILE, 'utf8') === text; console.log(same ? 'Table de couverture à jour.' : 'Table de couverture à recalculer.'); process.exitCode = same ? 0 : 1; }
else { writeFileSync(FILE, text); console.log('couverture.js :', text.length, 'octets,', text.split('\n').length, 'lignes'); }
