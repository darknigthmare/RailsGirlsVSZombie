import { readFileSync } from 'node:fs';
// La licence de three demande que son texte accompagne chaque copie : la construction l'écrit à côté du jeu (docs/provenance.md).
const licences = { name: 'licences', apply: 'build', generateBundle() { this.emitFile({ type: 'asset', fileName: 'licences.txt', source: `three\n\n${readFileSync(new URL('./node_modules/three/LICENSE', import.meta.url), 'utf8')}` }); } };
// Les Workers du rendu chargent leurs ateliers à la demande : ils doivent être de vrais modules.
export default { worker: { format: 'es' }, plugins: [licences] };
