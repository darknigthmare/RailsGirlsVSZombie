// Contenu adulte (D65) : ces collections gardent leur version couverte tant que le joueur n'a pas confirmé ses 18 ans.
export const MATURE = ['Bikini Squad', 'Monokini', 'Glamour Lingerie', 'Bunny Squadron', 'Nightwear'];
// Même règle pour ces tenues d'autres collections : au niveau Glamour, leur coupe est celle d'un body, d'un maillot, ou d'un bandeau avec short ou jupe. tests/ui-adulte.test.mjs relit les recettes et tient la liste à jour.
export const MATURE_ONLY = [
  'C021', 'C024', 'C025', 'C029', 'C030', 'C031', 'C033', 'C038', 'C042', 'C044', 'C056', 'C062', 'C063', 'C066', 'C067', 'C075', 'C078', 'C082',
  'C083', 'C086', 'C091', 'C093', 'C095', 'C098', 'C108', 'C117', 'C211', 'C212', 'C229',
  'C257', 'C259', 'C260', 'C262', 'C265', 'C300'
];
