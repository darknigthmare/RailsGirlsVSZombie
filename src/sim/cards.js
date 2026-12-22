// Cartes déjà jouables, sous-ensemble des 200 de docs/bible/09-roguelite.md (mêmes identifiants, mêmes effets).
export const RARITY = { commune: [45, 25], 'peu commune': [28, 25], rare: [17, 25], épique: [8, 18], légendaire: [2, 7] };
export const CARDS = [
  ['U001', 'Heavy Impact', 'commune', '+8 % de dégâts', 5],
  ['U002', 'Critical Eye', 'commune', '+5 % de critique', 5],
  ['U003', 'Deadly Precision', 'commune', '+10 % de dégâts à la tête', 5],
  ['U006', 'Overpenetration', 'rare', 'Les balles traversent une cible de plus, à 60 %', 2],
  ['U009', 'Giant Slayer', 'peu commune', '+12 % contre plus de 500 PV', 3],
  ['U011', 'Execution', 'rare', 'Achève les non-élites sous 8 % des PV', 2],
  ['U012', 'First Blood', 'commune', '+20 % sur une cible intacte', 3],
  ['U019', 'Close Defense', 'commune', '+15 % à moins de 8 m', 3],
  ['U020', 'Longshot', 'commune', '+15 % à plus de 20 m', 3],
  ['U025', 'Apocalypse Power', 'légendaire', '+40 % de dégâts, chaleur +20 %', 1],
  ['U026', 'Rapid Fire', 'commune', '+6 % de cadence', 5],
  ['U027', 'Fast Reload', 'commune', '−10 % de temps de recharge', 5],
  ['U028', 'Extended Magazine', 'commune', '+15 % de chargeur', 5],
  ['U030', 'Cold Barrel', 'commune', '−6 % de chaleur par tir', 5],
  ['U031', 'Heat Sink', 'peu commune', '+12 % de refroidissement', 4]
].map(([id, name, rarity, text, ranks]) => ({ id, name, rarity, text, ranks }));
