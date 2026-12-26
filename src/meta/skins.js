// Quarante skins d'arme, dix familles de quatre. Un skin change la matière de toute l'arme, y ajoute des pièces, et assortit traceurs, étincelles et douilles.
// Apparence seule : aucun bonus. Un skin occupe la même place qu'une peinture : on écrit son identifiant dans le champ « paint » de l'arme.
// Fichier unique, lu par le rendu, l'écran et les règles. Les conditions de gain appartiennent aux règles et se rangent par identifiant.
// matter : matière animée (render/machines/skinmats.js). colors : [coque, seconde, accent, lueur]. metals : [canon et métaux sombres, métaux clairs].
// shape : variante des pièces ajoutées, de 0 à 3 (render/machines/skins.js). tracer : couleur du tir, au-dessus de 1 pour briller. casing : douille. spark : particule d'impact.
export const SKIN_FAMILIES = {
  dragon: { name: 'Dragon', text: 'Écailles qui respirent, gueule à la bouche, crête et ailes.' },
  vitrail: { name: 'Vitrail', text: 'Verres sertis de plomb, éclairés de l’intérieur, et rosace.' },
  glace: { name: 'Glace', text: 'Glace claire fendue de lumière, cristaux et stalactites.' },
  corail: { name: 'Corail', text: 'Polypes luisants, branches, coquillages et anémones.' },
  orfevre: { name: 'Orfèvre', text: 'Émail et filigrane, couronne, pierres et volutes.' },
  manga: { name: 'Manga', text: 'Aplats, trames et traits d’encre, éclats de papier.' },
  rouille: { name: 'Rouille vivante', text: 'Une rouille qui avance, des champignons et des racines.' },
  neon: { name: 'Néon', text: 'Laque noire et tubes allumés, enseignes et câbles.' },
  os: { name: 'Os', text: 'Os gravé, vertèbres, côtes et cornes.' },
  astrolabe: { name: 'Astrolabe', text: 'Laiton gradué, cercles célestes et planètes en marche.' }
};
let n = 0;
const S = (matter, shape, name, colors, metals, tracer, casing, spark, text) => ({ id: 'SK' + String(++n).padStart(2, '0'), name, family: matter, matter, shape, colors, metals, tracer, casing, spark, text });
export const SKINS = [
  S('dragon', 0, 'Dragon de braise', ['#7a1712', '#2a0907', '#d8902c', '#ff6a1e'], ['#4a3a36', '#c98a3a'], [3.6, 1.2, 0.25], 0xd8541c, 'glow', 'Rouge et or, le feu passe sous les écailles.'),
  S('dragon', 1, 'Dragon de jade', ['#1d6b4a', '#0b2a20', '#e2c26a', '#8dffb0'], ['#33443c', '#d6b45c'], [0.9, 3.2, 1.4], 0x3fae78, 'spark', 'Jade poli, moustaches d’or, longue crinière.'),
  S('dragon', 2, 'Dragon d’ivoire', ['#ddd2ba', '#8a7a5c', '#a6231f', '#ffd68a'], ['#5a4c40', '#e2cf9c'], [3.4, 2.7, 1.5], 0xe8dcc0, 'spark', 'Écailles d’ivoire, langue et griffes rouges.'),
  S('dragon', 3, 'Dragon de tempête', ['#22344f', '#0c1422', '#a9c3d8', '#7fd0ff'], ['#38424f', '#b8c8d6'], [1, 2.2, 3.6], 0x9fc4e8, 'spark', 'Bleu d’orage, l’éclair court d’une écaille à l’autre.'),
  S('vitrail', 0, 'Rosace de rubis', ['#c4122c', '#1c3f9a', '#f0b429', '#ff5a5a'], ['#2c2d31', '#8a8d92'], [3.5, 0.7, 0.7], 0xd0243c, 'star', 'La grande rosace d’Elysium, rouge et bleue.'),
  S('vitrail', 1, 'Nef de saphir', ['#1746b0', '#0f8fa8', '#e8edf4', '#7cc4ff'], ['#2a2f38', '#a4b0bd'], [0.8, 1.8, 3.6], 0x3a78e0, 'star', 'Bleus de nuit, un rai de lune par le verre.'),
  S('vitrail', 2, 'Moisson dorée', ['#e39a1c', '#8f3d12', '#f6e2a0', '#ffc65a'], ['#33291f', '#b98a48'], [3.5, 2.3, 0.7], 0xe8a83a, 'star', 'Blés et soleil couchant, plomb noir.'),
  S('vitrail', 3, 'Jardin d’hiver', ['#1f8a4c', '#d9598c', '#f3efe0', '#9dffb8'], ['#28332c', '#9fb0a2'], [1.1, 3.2, 1.5], 0x5fc080, 'star', 'Feuilles vertes, camélias roses, verre givré.'),
  S('glace', 0, 'Banquise', ['#a9def2', '#3f87ad', '#f2fbff', '#9fe8ff'], ['#5d7480', '#d3e4ec'], [0.9, 2.4, 3.5], 0xa8e4ff, 'spark', 'Glace claire, fendue en profondeur.'),
  S('glace', 1, 'Aurore boréale', ['#6fc9c4', '#144a58', '#c9fff0', '#5dffc4'], ['#2f5058', '#b4dcd8'], [0.7, 3.2, 2.2], 0x7af0d0, 'spark', 'Un voile vert se déplace sous la glace.'),
  S('glace', 2, 'Glacier noir', ['#1c2a36', '#0a1118', '#8fc6e0', '#6fd2ff'], ['#26323c', '#93aebd'], [0.8, 2, 3.4], 0x4a7c98, 'spark', 'Glace vieille de mille ans, presque noire.'),
  S('glace', 3, 'Givre rose', ['#f0bccb', '#b8637c', '#ffffff', '#ffb0c8'], ['#7c5c66', '#f0dce2'], [3.4, 1.7, 2.2], 0xffc4d4, 'heart', 'Sorbet de neige et stalactites roses.'),
  S('corail', 0, 'Récif vif', ['#f0603f', '#1a8f98', '#ffd0a0', '#ffb070'], ['#4c5a5c', '#e8c9a8'], [3.5, 1.5, 0.9], 0xf08060, 'bubble', 'Corail orange sur fond turquoise.'),
  S('corail', 1, 'Lagon', ['#28b0b4', '#0c5a72', '#ffe2b0', '#7dfff0'], ['#3a5a60', '#d8d0ae'], [0.8, 3, 2.9], 0x4cd0cc, 'bubble', 'Eau peu profonde et sable clair.'),
  S('corail', 2, 'Abysse', ['#0d1a30', '#081020', '#2f6fa8', '#38e0ff'], ['#1c2838', '#6d8ca8'], [0.6, 2.4, 3.6], 0x2a78b0, 'bubble', 'Rien n’éclaire ici, sauf ce qui vit dessus.'),
  S('corail', 3, 'Nacre rose', ['#f2d3cc', '#d98a94', '#fff4ea', '#ffc0b0'], ['#8a7470', '#f4e6dc'], [3.4, 2.1, 2], 0xf4d8d0, 'bubble', 'Coquille nacrée, perles et branches pâles.'),
  S('orfevre', 0, 'Reine de cœur', ['#8c0f24', '#4a0610', '#e6b34a', '#ffd070'], ['#6b4a26', '#f0c868'], [3.5, 2.4, 0.9], 0xf0c050, 'star', 'Émail rouge, filigrane d’or, rubis.'),
  S('orfevre', 1, 'Argent et turquoise', ['#1a8e92', '#0c4a50', '#dfe5e8', '#8cf4ec'], ['#5c666c', '#eef2f4'], [1.6, 3, 3], 0xe4eaee, 'star', 'Argent ciselé sur émail turquoise.'),
  S('orfevre', 2, 'Cuivre émaillé', ['#1f4d8f', '#0e2348', '#d07a44', '#ffa86a'], ['#5a3424', '#e09a68'], [3.4, 1.8, 0.8], 0xd88850, 'star', 'Bleu roi serti dans le cuivre rose.'),
  S('orfevre', 3, 'Or noir', ['#121114', '#2c2a2a', '#d9a441', '#ffcf6a'], ['#26231f', '#e2b45a'], [3.6, 2.6, 1], 0xd8a840, 'star', 'Émail noir, or plein, onyx.'),
  S('manga', 0, 'Encre et papier', ['#f4f2ec', '#101012', '#e02a2a', '#ff4a3a'], ['#17171a', '#e8e6e0'], [3.6, 3.4, 3.2], 0xf4f2ec, 'star', 'Noir, blanc, une seule touche de rouge.'),
  S('manga', 1, 'Pop citron', ['#ffd91f', '#18130a', '#ff4b6e', '#ffe95a'], ['#1b1712', '#fff6d0'], [3.6, 2.9, 0.4], 0xffd91f, 'star', 'Jaune vif, gros points, contour noir.'),
  S('manga', 2, 'Planche bleue', ['#58c4ff', '#0a1c3a', '#ffffff', '#a0e8ff'], ['#0d1a30', '#e4f4ff'], [1.2, 2.6, 3.6], 0x58c4ff, 'star', 'Ciel d’été, traits de vitesse blancs.'),
  S('manga', 3, 'Chapitre rose', ['#ff8fb8', '#3a0f22', '#fff0f5', '#ffb8d4'], ['#2c0f1c', '#ffe4ee'], [3.6, 1.6, 2.4], 0xff9ec0, 'heart', 'Rose à pois, étincelles à chaque page.'),
  S('rouille', 0, 'Rouille mère', ['#6e3015', '#2a120a', '#d9742a', '#ff9a3c'], ['#3c2820', '#8a5a3c'], [3.4, 1.4, 0.4], 0x9a4a20, 'glow', 'Elle gagne un peu de terrain chaque jour.'),
  S('rouille', 1, 'Vert-de-gris', ['#3f9a86', '#5a3420', '#c9843e', '#9fffd8'], ['#5a4030', '#b9804a'], [1.2, 3, 2.2], 0x6cb8a4, 'glow', 'Cuivre mangé de turquoise.'),
  S('rouille', 2, 'Lichen', ['#7c8a3a', '#33301c', '#e0d06a', '#dcff70'], ['#3a382a', '#8c8660'], [2.2, 3.2, 0.7], 0xa0a850, 'cell', 'Mousse, lichen et chapeaux pâles.'),
  S('rouille', 3, 'Braise dormante', ['#2c2422', '#0e0b0a', '#a83a18', '#ff5a20'], ['#28211f', '#6c5850'], [3.6, 0.9, 0.2], 0x5a3428, 'glow', 'La croûte est froide, le dessous non.'),
  S('neon', 0, 'Enseigne cyan', ['#0c1016', '#16222c', '#1fd8ff', '#2ae4ff'], ['#1a1f26', '#8aa0ac'], [0.5, 2.8, 3.6], 0x2ae4ff, 'spark', 'Tubes cyan sur laque noire.'),
  S('neon', 1, 'Rose de quai', ['#150c12', '#2c1420', '#ff4a94', '#ff5a9e'], ['#241a20', '#b0909c'], [3.6, 0.9, 2], 0xff5a9e, 'heart', 'L’enseigne du dernier bar ouvert.'),
  S('neon', 2, 'Ambre nocturne', ['#14100a', '#2a200e', '#ffa624', '#ffb03a'], ['#221c14', '#b8a07c'], [3.6, 2.1, 0.5], 0xffb03a, 'spark', 'Lampes à vapeur et panneau d’arrivée.'),
  S('neon', 3, 'Vert d’arcade', ['#0a120c', '#13281a', '#4cff6a', '#5cff78'], ['#18221b', '#8cb096'], [0.8, 3.6, 1], 0x5cff78, 'star', 'Bornes, pixels et meilleur score.'),
  S('os', 0, 'Reliquaire', ['#d8c9a4', '#7a6444', '#b8893c', '#ffd070'], ['#5a4a38', '#cfae6c'], [3.4, 2.5, 1.2], 0xd8c9a4, 'glow', 'Os clair, bagues d’or et cire fondue.'),
  S('os', 1, 'Os noirci', ['#2b2724', '#0f0d0c', '#8c1c1c', '#ff3a2a'], ['#24201e', '#7c7068'], [3.5, 0.6, 0.4], 0x4a4038, 'glow', 'Passé au feu, gravé de rouge.'),
  S('os', 2, 'Bélier', ['#c4b18c', '#5c4630', '#6b3f24', '#ffb060'], ['#3e3026', '#a8906c'], [3.3, 1.9, 0.8], 0xb8a680, 'glow', 'Grandes cornes enroulées, cuir et corde.'),
  S('os', 3, 'Os de lune', ['#cfdadf', '#5f7884', '#a8e4ee', '#9ff0ff'], ['#46565e', '#dce8ec'], [1.2, 2.8, 3.4], 0xd4e2e8, 'spark', 'Os bleuté, runes froides.'),
  S('astrolabe', 0, 'Astrolabe de laiton', ['#a87a34', '#4a3214', '#f0d48a', '#ffe0a0'], ['#4c3a22', '#dcb468'], [3.5, 2.6, 1.2], 0xd8b060, 'star', 'Laiton gradué, l’aiguille cherche le nord.'),
  S('astrolabe', 1, 'Planisphère de nuit', ['#0f1d40', '#060c1e', '#d8b866', '#fff0c0'], ['#1e2740', '#d4b670'], [2.8, 2.8, 3.4], 0xc8ac60, 'star', 'La carte du ciel au-dessus du siège.'),
  S('astrolabe', 2, 'Horloge lunaire', ['#8e979e', '#2c343c', '#eef2f4', '#cfeaff'], ['#3e474f', '#e0e6ea'], [2, 2.7, 3.5], 0xdfe6ea, 'star', 'Argent gris, phases de la lune.'),
  S('astrolabe', 3, 'Soleil de cuivre', ['#a8492a', '#4a1a10', '#ffc46a', '#ffb050'], ['#54301f', '#e8965c'], [3.6, 1.9, 0.6], 0xe08c50, 'star', 'Le soleil au centre, tout le reste tourne.')
];
export const skinById = Object.fromEntries(SKINS.map(s => [s.id, s]));
// Armes compatibles : toutes celles du catalogue, les alternatives comprises. Exclues : les quatre secrètes, déjà costumées, et W060, qui change de forme chaque jour.
export const skinFits = weapon => /^W\d/.test(weapon) && weapon !== 'W060';
