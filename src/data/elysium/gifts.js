// Les 24 cadeaux. Prix en coupons (R07). Un cadeau adoré ou apprécié rapporte 5 points d'affinité, un autre 2 : personne n'est jamais vexé.
const g = (id, name, price, icon, text) => ({ id, name, cost: { R07: price }, icon, text });
export const GIFTS = [
  g('G01', 'Café en grain', 40, 'sac', 'Un sac de toile, encore tiède. Marcus a signé le bon de sortie avec émotion.'),
  g('G02', 'Thé fumé', 40, 'boite', 'Il sent la cabane, la patience et un peu le bateau.'),
  g('G03', 'Vinyle 45 tours', 60, 'disque', 'Face A rayée. Face B parfaite. C’est souvent le cas.'),
  g('G04', 'Roman policier', 45, 'livre', 'Il manque la dernière page. Le vendeur l’a dit, par honnêteté.'),
  g('G05', 'Bougie d’atelier', 30, 'bougie', 'Coulée dans une boîte de conserve. Odeur : cèdre et limaille.'),
  g('G06', 'Peluche de fête foraine', 50, 'peluche', 'Un œil de travers. Elle a gagné sa liberté au troisième tir.'),
  g('G07', 'Fleurs séchées', 35, 'fleur', 'Elles ont l’élégance de ne pas demander d’eau.'),
  g('G08', 'Clé à molette gravée', 70, 'cle', 'Il y a écrit « serre, mais pas trop » sur le manche.'),
  g('G09', 'Carte routière ancienne', 55, 'carte', 'La moitié des routes n’existe plus. L’autre moitié attend.'),
  g('G10', 'Chocolat noir', 45, 'tablette', 'Huit carrés. On en offre sept, par superstition.'),
  g('G11', 'Parfum miniature', 80, 'flacon', 'Trois gouttes d’avant. De quoi marquer trois soirs.'),
  g('G12', 'Fil à broder', 35, 'bobine', 'Douze couleurs, aucune identique à celle qu’il fallait. On fait avec, et c’est mieux.'),
  g('G13', 'Pierre à aiguiser', 60, 'pierre', 'Douce comme un galet. Elle travaille sans bruit.'),
  g('G14', 'Puce rétro', 65, 'puce', 'Huit bits. Elle a contenu un jeu, un mot de passe et une déclaration.'),
  g('G15', 'Écharpe tricotée', 50, 'echarpe', 'Une maille sautée tous les dix rangs : la signature de Martha.'),
  g('G16', 'Carnet vierge', 40, 'carnet', 'Deux cents pages. Personne n’a encore rien raté dedans.'),
  g('G17', 'Médiator en laiton', 45, 'mediator', 'Taillé dans une douille. Il sonne clair.'),
  g('G18', 'Maquette d’avion', 75, 'avion', 'Une aile à recoller. Le tube de colle est fourni.'),
  g('G19', 'Loupe de laboratoire', 65, 'loupe', 'Elle grossit huit fois. Les détails, et les scrupules.'),
  g('G20', 'Ballon signé', 60, 'ballon', 'Vingt signatures, dont une patte de chat.'),
  g('G21', 'Épices rares', 70, 'pot', 'Un pot sans étiquette. Le vendeur a seulement fermé les yeux et souri.'),
  g('G22', 'Boîte à musique', 85, 'musique', 'Elle joue onze notes sur douze. On chante la dernière.'),
  g('G23', 'Rouge à lèvres neuf', 60, 'rouge', 'Le bouchon fait un bruit de coffre-fort.'),
  g('G24', 'Savon au miel', 30, 'savon', 'Fait par les réfugiés du quai 4. Il sent les bonnes nouvelles.')
];
export const giftById = Object.fromEntries(GIFTS.map(x => [x.id, x]));
