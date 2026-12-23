// Formes de touche, états et annexes des boss. Partagé par les règles (src/sim/bosses) et par le dessin des corps.
//
// BOSS_SHAPES[id] = { kind, h, r, head, parts, states, annexes, props, notes }
//   kind    silhouette : 'humanoide' 'colosse' 'bete' 'meute' 'volant' 'hydre' 'reptile' 'insecte' 'nid' 'coeur' 'tour' 'ver' 'locomotive' 'machine' 'leviathan' 'horde' 'omega'
//   parts   sphères locales { id, zone, x, y, z, r, hp?, order?, off? }. z vers l'avant, y vers le haut, x > 0 = gauche anatomique du corps (suffixe L). Repère posé au sol, tourné par b.heading.
//           La partie copiée sur le boss vivant (b.parts) change : off = true → détachée, brisée ou rentrée (à ne pas dessiner, ou à dessiner au sol) ; hp / max → usure ; hot = true → c'est elle qu'il faut viser.
//           id identiques entre deux parties : non. zone 'plate' = blindage, 'weak' = point faible (×2,5).
//   states  { nom: [pose, description] }. b.state vaut l'un de ces noms, b.t = secondes depuis l'entrée, b.lasts = durée prévue (0 = inconnue). L'événement 'bossState' { state, side, seconds, open, foe } part à chaque changement.
//           pose = geste générique de secours : idle walk run windup strike throw stuck kneel down channel hidden rise fly dive roar
//   annexes infectés supplémentaires (tags ['annexe']) : clés de ANNEXES. Ce sont des foes d'identifiant 'X_...', avec foe.annexe = la clé.
//   props   objets de décor posés par le boss (s.props) : { kind } parmi PROP_KINDS.
// Champs vivants utiles au dessin : b.x b.y b.z b.heading b.state b.t b.lasts b.stage (0, 1, 2 ; 3 pour Omega) b.open b.hidden (invisible ou enfoui) b.untouchable, et ceux de `notes`.
// B001 garde son gabarit d'humanoïde (src/sim/shapes.js) : il n'a pas de parts ; il est décrit ici pour ses états.
const p = (id, zone, x, y, z, r, more) => ({ id, zone, x, y, z, r, ...more });
const pair = (id, zone, x, y, z, r, more) => [p(id + 'L', zone, x, y, z, r, more), p(id + 'R', zone, -x, y, z, r, more)];
// Corps debout : tête, buste, bassin, bras (épaule, main), jambes (genou, pied). w = demi-largeur du buste.
const upright = (h, w, head) => [
  p('head', 'head', 0, h - head, w * 0.5, head), p('chest', 'torso', 0, h * 0.7, 0, w * 0.92), p('belly', 'torso', 0, h * 0.52, 0, w * 0.9),
  ...pair('arm', 'arm', w * 1.25, h * 0.68, 0, w * 0.45), ...pair('hand', 'arm', w * 1.5, h * 0.44, 0.15, w * 0.4), ...pair('knee', 'leg', w * 0.55, h * 0.28, 0, w * 0.45), ...pair('foot',
    'leg', w * 0.6, h * 0.08, 0.12, w * 0.42)
];
// Corps à quatre pattes : l = longueur, la tête devant.
const beast = (h, w, l, head) => [
  p('head', 'head', 0, h * 0.82, l * 0.5 + head, head), p('chest', 'torso', 0, h * 0.62, l * 0.26, w), p('belly', 'torso', 0, h * 0.58, 0, w * 0.92), p('rump', 'torso', 0, h * 0.6, -l * 0.3,
    w * 0.95),
  ...pair('foreleg', 'leg', w * 0.75, h * 0.24, l * 0.3, w * 0.42), ...pair('hindleg', 'leg', w * 0.75, h * 0.24, -l * 0.32, w * 0.45)
];
const drop = (list, ...ids) => list.filter(o => !ids.includes(o.id));
const COMMON = { enter: ['walk', 'Arrive du fond de la rue'], roar: ['roar', 'Changement de phase, 1,8 s, ne frappe pas'] };
const S = {};
const shape = (id, kind, h, r, head, parts, states, more = {}) => { S[id] = { kind, h, r, head, ...(parts ? { parts } : {}), states: { ...COMMON, ...states }, annexes: [], props: [],
  notes: '', ...more }; };

shape('B001', 'humanoide', 3.6, 0.8, 0.3, null, {
  pick: ['idle', 'Choisit'], drag: ['windup', 'Traîne sa hache, étincelles'], charge: ['run', 'Charge un générateur'], stuck: ['stuck', 'Hache coincée, ouverture'], raise: ['windup',
    'Lève la hache vers le côté visé'], back: ['walk', 'Recule'], kneel: ['kneel', 'Bouclier brisé, à genoux, ouverture'] }, { notes: 'b.shield : points du bouclier en phase II.' });

shape('B002', 'humanoide', 3.3, 0.8, 0.27, [...drop(upright(3.3, 0.62, 0.27), 'footL', 'footR'), ...pair('foot', 'weak', 0.36, 0.22, 0.42, 0.27), p('shieldT', 'plate', 0, 2.75, 0.95, 0.62),
  p('shieldM', 'plate', 0, 1.85, 1, 0.78), p('shieldB', 'plate', 0, 1.02, 1, 0.5), p('keys', 'weak', -0.95, 3.35, 0.2, 0.24, { off: true, hp: 900 })], {
  advance: ['walk', 'Avance, porte de cellule devant lui, seuls les pieds dépassent'], bash: ['windup', 'Lève le bouclier au-dessus d’un générateur'], stumble: ['kneel',
    'Pieds touchés : il trébuche, bouclier écarté, ouverture'], planted: ['stuck', 'Bouclier planté dans le sol, ouverture'],
  unlock: ['channel', 'Trousseau levé à bout de bras, les cellules vont s’ouvrir'], combo: ['strike', 'Trois coups de matraque rapides'], winded: ['kneel', 'À bout de souffle, ouverture'],
    back: ['walk', 'Recule'] }, { notes: 'shieldT/M/B off pendant les ouvertures et toute la phase III (bouclier jeté au sol). keys actif seulement pendant unlock.' });

shape('B003', 'humanoide', 3.4, 1, 0.3, [...upright(3.4, 0.85, 0.3), p('hook', 'weak', -1.35, 1.5, 0.8, 0.3, { off: true })], {
  chase: ['run', 'Longe le rail à la hauteur de la plateforme'], raise: ['windup', 'Lève le hachoir sur la place de la pilote'], stuck: ['stuck', 'Hachoir planté dans le vide, ouverture'],
    climb: ['rise', 'Monte l’escalator (b.y monte à 4,5)'], hurl: ['throw', 'Lance des quartiers de viande depuis l’étage'],
  leap: ['windup', 'S’accroupit au bord, ombre sur un générateur'], landed: ['kneel', 'Retombé, sonné, ouverture'], hook: ['throw', 'Fait tourner ses crochets'], reel: ['channel',
    'Tire la plateforme vers lui'], tangled: ['stuck', 'Crochet pris dans la charpente, ouverture'] }, {
    notes: 'b.pull = -1, 0, 1 pendant reel ; hook visible pendant hook, reel et tangled (chaîne du corps vers b.hookAt {x, z}).' });

shape('B004', 'humanoide', 2.7, 0.8, 0.22, [...upright(2.7, 0.46, 0.22), p('podium', 'plate', 0, 0.45, 0.75, 0.6), p('medals', 'weak', 0.18, 2, 0.42, 0.34, { off: true })], {
  order: ['channel', 'Bras tendu, donne ses ordres, ne combat pas'], command: ['idle', 'Derrière ses officiers, presque intouchable'], exposed: ['kneel',
    'Plus d’officier : il panique, ouverture'], designate: ['channel', 'Désigne une cible à l’artillerie, fusée éclairante'], reloading: ['stuck', 'Batterie en recharge, ouverture'] }, {
    annexes: ['officier'], notes: 'medals visible pendant les ouvertures.' });

shape('B005', 'humanoide', 2.5, 0.6, 0.2, [...upright(2.5, 0.42, 0.2), p('heart', 'weak', 0.12, 1.75, 0.34, 0.34, { off: true })], {
  disguised: ['walk', 'Blouse d’hôpital, bras levés comme les survivants : ne pas tirer'], fooled: ['roar', 'On a tiré trop tôt : il s’enfuit en riant'], reveal: ['windup',
    'Le visage se fend, il se dévoile'], lunge: ['strike', 'Bondit sur un générateur'], exposed: ['stuck', 'Déplié et vulnérable, ouverture'],
  vents: ['channel', 'À genoux devant une bouche d’aération, ses appendices sont ailleurs'], recoil: ['down', 'Tous les appendices coupés, ouverture'], closed: ['channel',
    'Cage thoracique refermée, ses copies le soignent'], heartOpen: ['stuck', 'Le cœur à nu, ouverture'] }, { annexes: ['survivant', 'appendice', 'copie'],
    notes: 'b.disguise = true : corps de survivant adulte, seul indice : son ombre a trop de bras. heart off quand la cage est fermée.' });

shape('B006', 'colosse', 4.4, 1.3, 0.34, [...upright(4.4, 0.95, 0.34), ...pair('plateKnee', 'plate', 0.52, 1.25, 0.32, 0.5, { hp: 1500, order: 1 }), ...pair('plateArm', 'plate', 1.25, 3.05,
  0.2, 0.6, { hp: 1500, order: 2 }), p('plateChest', 'plate', 0, 2.95, 0.5, 0.95, { hp: 2200, order: 3 }), p('scar', 'weak', 0, 2.75, 0.75, 0.42, { off: true })], {
  brace: ['windup', 'Gratte le sol, épaule en avant'], charge: ['run', 'Charge un générateur'], tripped: ['down', 'Plaque arrachée ou charge finie : au sol, ouverture'], lift: ['windup',
    'Ramasse une de ses plaques, flanc découvert, ouverture'], hurl: ['throw', 'La lance'], quake: ['windup', 'Deux poings levés, le sol va s’ouvrir'], spent: ['kneel',
    'Poings enfoncés, ouverture'], back: ['walk', 'Recule'] }, { notes: 'Plaques dans l’ordre genoux, épaules, torse : hot = true sur celles qui cèdent. scar visible en phases II et III.' });

const neck = (n, x) => [p('neck' + n, 'torso', x * 0.55, 2.7, 0.5, 0.48), p('throat' + n, 'torso', x * 0.9, 3.6, 0.9, 0.42), p('head' + n, 'head', x, 4.3, 1.5, 0.55, { hp: 5200 }),
  p('stump' + n, 'weak', x * 0.7, 3.1, 0.75, 0.42, { off: true })];
shape('B007', 'hydre', 4.9, 2, 0.55, [p('body', 'torso', 0, 1.3, -0.4, 1.35), p('tail', 'torso', 0, 0.8, -2.2, 0.8), ...neck(1, -2.1), ...neck(2, 0), ...neck(3, 2.1)], {
  sway: ['idle', 'Les têtes se balancent'], rear: ['windup', 'Une tête (b.active) se cabre et vise'], bitten: ['stuck', 'La tête mord le vide ou le sol, ouverture'], writhe: ['down',
    'Moignon cautérisé : tout le corps se tord, ouverture'], rearAll: ['windup', 'Toutes les têtes se cabrent'], spent: ['stuck', 'Têtes au sol, ouverture'] }, { props: ['drum'],
    notes: 'b.active = 1, 2 ou 3. head/throat off quand la tête est coupée, stump visible ; stump.burned = true quand il est cautérisé.' });

shape('B008', 'colosse', 3.8, 1.1, 0.34, [...upright(3.8, 0.8, 0.34), p('crown', 'plate', 0, 3.95, 0.05, 0.3), ...pair('massTop', 'weak', 0.75, 3.1, 0.35, 0.5, { off: true }),
  ...pair('massLow', 'weak', 0.65, 1.75, 0.4, 0.5, { off: true })], {
  stalk: ['walk', 'Marche, couronne d’os'], raise: ['windup', 'Lève les deux bras'], slumped: ['kneel', 'Coup donné, ouverture'], splitUp: ['idle',
    'Séparé en quatre : lui et trois morceaux'], balanced: ['kneel', 'Les quatre corps également blessés : ouverture'], swell: ['channel', 'Fusion instable : quatre masses enflent'],
    stable: ['kneel', 'Masses résorbées, ouverture'] }, { annexes: ['morceau'],
    notes: 'Phase II : b et ses trois morceaux ont foe.taken (dégâts reçus) et foe.lag = true sur le corps à viser, foe.fury = true sur celui qu’on a trop frappé. Phase III : part.load 0 à 1 = gonflement de la masse.' });

shape('B009', 'humanoide', 3.6, 0.9, 0.29, [...upright(3.6, 0.7, 0.29), p('core', 'weak', 0, 2.55, 0.5, 0.36, { off: true }), ...pair('extra', 'arm', 1.25, 2.1, -0.2, 0.36, { off: true }),
  ...pair('spine', 'plate', 0.35, 2.9, -0.55, 0.4, { off: true })], {
  prowl: ['walk', 'Avance, givre sur la peau'], slam: ['windup', 'Frappe annoncée'], heal: ['channel', 'Branché aux tuyaux de cryo, il se soigne'], overheat: ['kneel',
    'Tuyaux coupés : il fume, noyau à nu, ouverture'], mutate: ['roar', 'Soin terminé : une partie de plus lui pousse'] }, { props: ['cryoPipe'],
    notes: 'b.mutations = 0 à 4 : extraL/R puis spineL/R apparaissent. core visible quand il surchauffe.' });

shape('B010', 'colosse', 7, 2.2, 0.6, [p('head', 'head', 0, 6.3, 0.5, 0.6), p('chest', 'torso', 0, 4.7, 0, 1.6), p('belly', 'torso', 0, 2.8, 0.2, 1.75), p('maw', 'weak', 0, 3.2, 1.7, 0.7),
  ...pair('arm', 'arm', 2.2, 4.4, 0.4, 0.8), ...pair('fist', 'arm', 2.7, 2.2, 1.2, 0.85), ...pair('foot', 'leg', 0.95, 0.7, 0.2, 0.8)], {
  loom: ['idle', 'Domine les passerelles'], raise: ['windup', 'Lève un poing au-dessus du rail'], armStuck: ['stuck', 'Poing pris dans la passerelle, gueule offerte, ouverture'],
    devour: ['channel', 'Porte un morceau de décor à sa gueule ventrale'], choke: ['down', 'Le morceau éclate dans sa gueule, ouverture'], fill: ['walk',
    'Avance et remplit l’arène de chair'], gag: ['stuck', 'Repoussé, gueule ouverte, ouverture'] }, { props: ['ruin'],
    notes: 'b.grow = 1 à 1,6 : échelle visuelle du corps (les sphères suivent). b.flood = 0 à 1 : chair sur le rail depuis les deux bouts.' });

const dog = [...beast(2, 0.55, 2.4, 0.34)];
shape('B011', 'meute', 2.2, 0.9, 0.34, [...dog, ...pair('sideHead', 'head', 0.8, 1.75, 1.35, 0.34, { off: true }), p('collar', 'weak', 0, 1.25, 1.15, 0.3, { off: true })], {
  prowl: ['run', 'La meute tourne'], crouch: ['windup', 'Un ou plusieurs chiens se ramassent avant de bondir'], down: ['down',
    'Ce chien est à terre, il se relèvera'], packDown: ['down', 'Les trois à terre ensemble, ouverture'], merged: ['run', 'Un seul corps à trois têtes'], bite: ['windup',
    'Les trois têtes visent'], dazed: ['kneel', 'Trois têtes assommées ensemble, ouverture'] }, { annexes: ['chien'],
    notes: 'b.vigor / b.vigorMax : souffle du chien ; b.fallen = à terre. Phase III : b.merged = true, échelle visuelle 1,7 (sphères comprises), sideHeadL/R visibles ; head et sideHead ont .stun > 0 quand elles sont assommées.' });

shape('B012', 'bete', 3, 1.5, 0.45, [...beast(3, 1.05, 3.4, 0.45), p('barkBack', 'plate', 0, 3.35, 0.6, 0.8, { hp: 1000, off: true }), p('barkHead', 'plate', 0, 2.65, 2.55, 0.5,
  { hp: 800, off: true }), ...pair('barkSide', 'plate', 0.9, 1.95, 1.3, 0.75, { hp: 900, off: true }), p('sap', 'weak', 0, 1.85, 2.3, 0.55, { off: true })], {
  circle: ['walk', 'Tourne dans la brume, on l’entend seulement (b.hidden)'], snort: ['windup', 'Souffle : il va charger'], charge: ['run', 'Charge'], stuck: ['stuck',
    'Encastré, ouverture'], bark: ['channel', 'L’écorce pousse sur lui'], grind: ['walk', 'Avance sous l’écorce'], peeled: ['kneel', 'Écorce arrachée, sève à nu, ouverture'],
    roarRage: ['windup', 'Debout sur ses pattes arrière'], panting: ['kneel', 'Hors d’haleine, ouverture'], back: ['walk', 'S’éloigne'] }, {
    notes: 'b.fog = 0 à 1 : densité de la brume. Événement bossSound { kind: "growl", x, z } avant chaque charge.' });

shape('B013', 'volant', 3.2, 1.2, 0.3, [p('head', 'head', 0, 2.75, 0.6, 0.3), p('chest', 'torso', 0, 1.9, 0, 0.7), p('tail', 'torso', 0, 1.1, -0.5, 0.45), ...pair('wing', 'arm', 1.4, 2.2,
  -0.1, 0.62, { hp: 2600 }), ...pair('wingTip', 'arm', 2.7, 2.4, -0.3, 0.55), ...pair('claw', 'leg', 0.35, 0.4, 0.3, 0.28)], {
  glide: ['fly', 'Plane d’un bord à l’autre'], feathers: ['windup', 'Ailes ramenées, plumes prêtes'], hover: ['fly', 'Ailes ouvertes, immobile, ouverture'], perch: ['idle',
    'Derrière l’écran de l’essaim'], bared: ['fly', 'Essaim dispersé, ouverture'], shadow: ['fly', 'Hors de vue : seule son ombre court au sol'], dive: ['dive', 'Pique sur l’ombre'],
    grounded: ['down', 'Planté au sol, ailes en feu, ouverture'] }, { annexes: ['essaim'], notes: 'b.y = altitude (0 à 12). b.shadow = { x, z } pendant shadow. Phase III : b.burning = true.' });

shape('B014', 'reptile', 1.9, 1.6, 0.4, [p('snout', 'torso', 0, 0.95, 3.1, 0.6), p('head', 'head', 0, 1.25, 2.1, 0.7), ...pair('eye', 'weak', 0.38, 1.85, 2.2, 0.22), p('chest', 'torso', 0,
  0.95, 0.8, 1), p('belly', 'torso', 0, 0.9, -0.7, 1), p('tail', 'torso', 0, 0.8, -2.4, 0.75), p('tailTip', 'torso', 0, 0.7, -3.9, 0.5), ...pair('leg', 'leg', 1.05, 0.45, 0.6, 0.45)], {
  submerged: ['hidden', 'Sous l’eau, seuls les yeux et le sillage'], surge: ['windup', 'Le sillage se tend vers sa proie'], beached: ['stuck', 'Échoué, gueule dans le béton, ouverture'],
    flood: ['channel', 'Bat de la queue, l’eau monte'], stranded: ['down', 'Bassin vidé : à sec sur le dos, ouverture'], gnaw: ['windup', 'Gueule ouverte sur un tronçon de rail'],
    gorged: ['stuck', 'Morceau de rail dans la gueule, ouverture'] }, { props: ['valve'], notes: 'b.water = 0 à 1 : niveau de l’eau. b.y négatif sous l’eau. s.brokenRails = tronçons détruits.' });

shape('B015', 'insecte', 3, 1.7, 0.4, [p('head', 'head', 0, 2.2, 1.9, 0.42), p('chest', 'torso', 0, 1.9, 0.8, 0.8), p('abdomen', 'torso', 0, 1.9, -1.2, 1.3), p('belly', 'weak', 0, 1.05, 0.5,
  0.5), ...pair('claw', 'arm', 1.2, 1.5, 1.8, 0.42), ...pair('leg', 'leg', 1.5, 0.8, 0.2, 0.42), ...pair('hindleg', 'leg', 1.6, 0.8, -1.3, 0.42)], {
  brood: ['idle', 'Couchée sur ses œufs'], grief: ['roar', 'Un œuf détruit : elle se redresse, ventre offert, ouverture'], lay: ['channel',
    'Pond, ventre offert, ouverture'], migrate: ['walk', 'Marche vers un générateur'], nest: ['channel', 'S’enroule autour du générateur'], thrown: ['down',
    'Décrochée, sur le dos, ouverture'] }, { annexes: ['oeuf', 'rejeton'] });

shape('B016', 'nid', 4.6, 2.2, 0.38, [p('head', 'head', 0, 4.1, 0.5, 0.38), p('throat', 'weak', 0, 3.45, 0.6, 0.32, { hp: 2000 }), p('chest', 'torso', 0, 2.7, 0.1, 0.75), p('nest', 'torso',
  0, 1, 0, 1.6), ...pair('hand', 'arm', 2, 2.3, 1.1, 0.5), ...pair('rib', 'plate', 0.85, 3.2, 1, 0.75, { hp: 1100, off: true }), ...pair('ribLow', 'plate', 0.95, 1.9, 1.35, 0.85,
  { hp: 1100, off: true })], {
  nesting: ['idle', 'Enracinée dans la crypte'], reach: ['windup', 'Une main immense plane sur le rail'], lament: ['stuck', 'Main retombée, visage levé, ouverture'], sing: ['channel',
    'Elle chante, gorge gonflée : les morts se lèvent'], silenced: ['kneel', 'Chant brisé, ouverture'], shut: ['hidden', 'Côtes refermées sur le nid'] }, { props: ['grave'],
    notes: 'b.song = 0 à 1 : avancée du chant. rib* visibles en phase III, off une fois brisées ou pendant l’ouverture. Femme-monstre adulte, voilée de racines, rien de suggestif.' });

shape('B017', 'insecte', 3.6, 1.2, 0.32, [p('head', 'head', 0, 3.2, 0.5, 0.32), p('chest', 'torso', 0, 2.4, 0.1, 0.55), p('abdomen', 'torso', 0, 1.6, -1.2, 0.95), p('gland', 'weak', 0, 1.9,
  0.6, 0.34, { off: true }), ...pair('arm', 'arm', 0.95, 2.5, 0.5, 0.3), ...pair('leg', 'leg', 1.2, 0.9, 0.2, 0.32), ...pair('hindleg', 'leg', 1.3, 0.9, -1.2, 0.32)], {
  puppeteer: ['channel', 'Tire les fils de ses hôtes'], severed: ['kneel', 'Un lien libéré : elle encaisse, ouverture'], weave: ['channel', 'Tisse des cocons sur les générateurs'],
    possess: ['channel', 'Prend une tourelle'], betrayed: ['down', 'La tourelle libérée lui tire dessus, ouverture'], lash: ['windup', 'Fouet annoncé'] }, {
    annexes: ['hote', 'cocon', 'tourelle'], notes: 'gland visible pendant les ouvertures. b.links = liste des uid tenus (fils à dessiner).' });

shape('B018', 'coeur', 5, 2.1, 0.5, [p('heart', 'torso', 0, 2.6, 0, 1.6), p('core', 'weak', 0, 2.7, 1.3, 0.65, { off: true }), ...pair('lobe', 'torso', 1.5, 3.5, 0, 0.85), ...pair('valve',
  'plate', 0.55, 2.7, 1.5, 0.62), p('roots', 'leg', 0, 0.6, 0, 1.1)], {
  warded: ['idle', 'Quatre nœuds le protègent'], laid: ['stuck', 'Les quatre nœuds détruits, ouverture'], systole: ['windup',
    'Contracté : l’onde va partir'], gape: ['stuck', 'Valves écartées entre deux battements, ouverture'] }, { annexes: ['noeud'],
    notes: 'b.beat = 0 à 1 dans la mesure, b.period = secondes. Événement beat { strong } à chaque battement. valve off et core visible quand le cœur est ouvert.' });

shape('B019', 'tour', 9, 1.7, 0.6, [p('base', 'torso', 0, 1, 0, 1.4), ...pair('root', 'weak', 1.7, 0.5, 0.9, 0.5, { hp: 1100 }), p('floor1', 'torso', 0, 2.8, 0, 1.25), p('floor2', 'torso',
  0, 4.6, 0, 1.1), p('floor3', 'torso', 0, 6.3, 0, 0.95), p('top', 'head', 0, 7.7, 0.3, 0.6), ...[1, 2,
  3].map(i => p('limb' + i, 'arm', i === 2 ? -1.8 : 1.8, 1.2 + i * 1.75, 0.6, 0.5, { off: true, hp: 1300 })), ...pair('flank', 'weak', 1.15, 4.4, 0.7, 0.6, { off: true })], {
  growing: ['rise', 'Grandit, étage après étage'], starved: ['kneel', 'Racines coupées, ouverture'], tiers: ['idle',
    'Un appendice par étage'], limp: ['stuck', 'Appendices tranchés, ouverture'], lean: ['idle', 'Penche : tirer sur un flanc la pousse de l’autre côté'], falling: ['strike', 'Elle tombe'],
    felled: ['down', 'Couchée, ouverture'], rebuild: ['rise', 'Se redresse'] }, {
    notes: 'b.grow = 0,55 à 1,1 : hauteur (les sphères suivent en y). b.lean = -1 à 1 : inclinaison vers x ; b.fallAt = { x, z }.' });

shape('B020', 'ver', 6, 1.3, 0.8, [p('maw', 'weak', 0, 5.1, 0.7, 0.7), p('head', 'head', 0, 4.9, 0, 0.95), p('seg1', 'torso', 0, 3.6, -0.3, 1), p('seg2', 'torso', 0, 2.3, -0.4, 1.05),
  p('seg3', 'torso', 0, 1, -0.3, 1.1)], {
  hunt: ['hidden', 'Sous le sable, traîne de poussière, suit les vibrations'], quake: ['windup', 'Le sable gonfle là où il va surgir'], erupt: ['rise', 'Surgit'], lost: ['stuck',
    'A perdu la trace : dressé, aveugle, gueule ouverte, ouverture'], swallow: ['windup', 'Cercle de sable qui s’affaisse sous un tronçon'], gulp: ['stuck',
    'Rail en travers de la gorge, ouverture'], churn: ['hidden', 'Remue le désert : zones mouvantes'] }, { props: ['thumper'], notes: 'b.vibration = 0 à 1 : ce qu’il entend. b.hidden sous terre.' });

shape('B021', 'locomotive', 4.2, 1.8, 0.4, [p('cow', 'plate', 0, 0.8, 3.6, 0.85), p('boiler1', 'torso', 0, 2, 2.4, 1.15), p('boiler2', 'torso', 0, 2, 0.6, 1.15), p('cabin', 'torso', 0, 2.3,
  -1.6, 1.3), p('chimney', 'plate', 0, 3.6, 2.6, 0.42), ...pair('valve', 'weak', 1.35, 3.1, 2.7, 0.42), p('hatch', 'weak', 0, 2.1, 3.55, 0.45), p('stokerHead', 'head', 0, 5.1, 1.2, 0.36,
  { off: true }), p('stokerTorso', 'torso', 0, 4, 0.9, 0.65, { off: true }), ...pair('stokerArm', 'arm', 1, 4.1, 1.2, 0.34, { off: true })], {
  rolling: ['run', 'Roule en va-et-vient sur sa voie'], whistle: ['windup', 'Siffle : elle va éperonner'], ram: ['run', 'Éperonne'], venting: ['stuck',
    'Surchauffe : soupapes ouvertes, vapeur, ouverture'], uncouple: ['channel', 'Décroche des wagons'], emerge: ['rise', 'Le chauffeur sort de la chaudière'], stoke: ['channel',
    'Il pellette, brasier dans les mains'], burst: ['down', 'La chaudière cède, ouverture'], back: ['walk', 'Recule'] }, { annexes: ['wagon'],
    notes: 'b.heat = 0 à 100. b.emerged = true : stoker* visibles. La locomotive regarde la pilote (z local) ; ses roues la portent de côté.' });

shape('B022', 'humanoide', 2.6, 0.6, 0.2, [...upright(2.6, 0.44, 0.2), p('core', 'weak', 0, 1.85, 0.36, 0.24, { off: true })], {
  rush: ['run', 'Titube vers un générateur'], claw: ['windup', 'Frappe annoncée'], corpse: ['down', 'Mort. Pas pour longtemps'], revive: ['rise', 'Se relève, plus proche de vous'],
    mirror: ['walk', 'Imite chacun de vos déplacements'], aim: ['windup', 'Vous vise avec votre arme'], burst: ['strike', 'Rafale'], reloading: ['stuck',
    'Il recharge, comme vous, ouverture'], signature: ['channel', 'Prépare votre signature'], unleash: ['strike', 'La lance'], drained: ['kneel', 'Vidé, ouverture'] }, {
    notes: 'b.weapon = arme copiée (W0xx), b.hero = pilote copiée (nom), b.lives = 3, 2, 1. Silhouette masculine de cadavre, jamais le corps de la pilote.' });

shape('B023', 'machine', 3.7, 0.9, 0.28, [...upright(3.7, 0.66, 0.28), p('shield', 'plate', 0, 2, 0.4, 1.75), p('antenna', 'weak', 0.3, 4.1, -0.2, 0.32, { hp: 1500, off: true }),
  p('reactor', 'weak', 0, 2.55, 0.52, 0.34, { off: true })], {
  coded: ['channel', 'Derrière un bouclier d’une couleur et d’un symbole'], punish: ['windup', 'Mauvaise couleur ou temps écoulé : décharge'], decoded: ['kneel',
    'Bouclier tombé, réacteur à nu, ouverture'], swarm: ['channel', 'Ses drones portent le bouclier'], hack: ['channel', 'Antenne déployée, il pirate l’affichage'], rebooting: ['down',
      'Antenne détruite, redémarrage, ouverture'] }, { annexes: ['drone'], props: ['emitter'],
    notes: 'b.code = 0 cyan ●, 1 ambre ▲, 2 rouge ■ (jamais violet) ; props emitter : prop.code. Événement hudHack { on }.' });

shape('B024', 'machine', 4.6, 1.9, 0.4, [p('hull', 'torso', 0, 2, 0, 1.4), p('turret', 'torso', 0, 3.4, 0, 0.9), p('eye', 'head', 0, 3.6, 0.95, 0.32), p('modGun', 'plate', 1.9, 2.8, 0.7,
  0.62, { hp: 2300 }), p('modRocket', 'plate', -1.9, 2.8, 0.4, 0.68, { hp: 2300 }), p('modMortar', 'plate', 0, 4.5, -0.4, 0.62, { hp: 2300 }), p('core', 'weak', 0, 2.1, 1.35, 0.42,
  { off: true }), ...pair('track', 'leg', 1.3, 0.6, 0, 0.8)], {
  scan: ['idle', 'Balaie l’arène'], gun: ['windup', 'Le canon rotatif se lance'], rocket: ['windup', 'Verrouille un générateur'], mortar: ['windup', 'Le mortier se dresse'],
    disarmed: ['stuck', 'Module arraché : court-circuit, ouverture'], salvage: ['channel', 'Rampe vers un module tombé pour le reprendre'], berserk: ['strike', 'Autonome : tire sur tout'],
    cooling: ['kneel', 'Refroidissement, noyau à nu, ouverture'] }, { props: ['module'],
    notes: 'mod* off quand il est arraché ; prop module { module: "modGun"… } au sol. b.weaponUp = module qui va tirer.' });

shape('B025', 'machine', 3, 0.7, 0.24, [...upright(3, 0.5, 0.24), p('lens', 'weak', 0, 2.1, 0.45, 0.25, { off: true }), p('guardHead', 'plate', 0, 2.8, 0.3, 0.34, { off: true }),
  p('guardBody', 'plate', 0, 1.8, 0.35, 0.66, { off: true }), ...pair('guardLeg', 'plate', 0.3, 0.7, 0.3, 0.36, { off: true })], {
  observe: ['idle', 'Immobile, penche la tête, apprend'], probe: ['windup', 'Frappe d’essai'], adapt: ['channel', 'Se blinde là où vous tirez le plus'], counter: ['windup',
    'Frappe là où vous vous tenez le plus'], confused: ['kneel', 'Habitude rompue : ouverture'], specialize: ['roar', 'Se fige dans une forme'], still: ['stuck',
    'Entre deux analyses, ouverture'] }, { notes: 'b.adapt = { zone: "head" | "torso" | "leg", third: -1 | 0 | 1 } : parade en cours ; b.study = parts d’usage par zone.' });

shape('B026', 'colosse', 14, 3.4, 1.1, [p('head', 'head', 0, 12.6, 1.4, 1.2), p('chest', 'torso', 0, 9.6, 0.4, 2.6), p('belly', 'torso', 0, 7, 0.2, 2.3), ...pair('arm', 'arm', 3.6, 8.8, 0.8,
  1.1), ...pair('fist', 'arm', 4, 5.4, 1.6, 1.2), ...pair('knee', 'weak', 1.5, 4, 0.9, 0.95, { hp: 6600 }), ...pair('foot', 'leg', 1.6, 1, 0.4, 1.3), p('mouth', 'weak', 0, 12, 2.5, 0.6,
  { off: true })], {
  approach: ['walk', 'Avance, minuscule d’abord, puis non'], step: ['windup', 'Lève un pied au-dessus d’un secteur'], stagger: ['kneel', 'Genou touché : il pose une main au sol, ouverture'],
    tower: ['idle', 'Au contact'], fists: ['windup', 'Poings levés sur le rail'], roarLow: ['stuck', 'Se penche et hurle, bouche à portée, ouverture'] }, {
    notes: 'b.distance = mètres jusqu’au rail (72 → 13). b.sector = -1, 0, 1 : secteur visé.' });

shape('B027', 'leviathan', 7, 2, 0.8, [p('head', 'head', 0, 5.4, 1.6, 1), p('jaw', 'weak', 0, 4.5, 2.1, 0.55, { off: true }), p('neck1', 'torso', 0, 4.2, 0.6, 1.05), p('neck2', 'torso', 0,
  2.6, 0, 1.15), p('neck3', 'torso', 0, 1, -0.3, 1.2), ...pair('fin', 'arm', 2, 2.4, 0, 0.8), p('coil', 'torso', 0, 1.2, -3.4, 1.2)], {
  swim: ['hidden', 'Nage au large, dos et crête visibles'], swellUp: ['windup', 'Se dresse et gonfle : vague'], loom: ['idle', 'Tête immobile sous une grue'], crushed: ['down',
    'Conteneur reçu, ouverture'], coilUp: ['windup', 'Sa queue s’enroule autour d’un quai'], emerged: ['roar', 'Tout entier entre les grues'], jaws: ['windup',
    'Gueule ouverte sur un tronçon'], gasp: ['stuck', 'Reprend son souffle, gueule ouverte, ouverture'] }, { props: ['container'],
    notes: 'props container : prop.falling = 0 à 1 pendant la chute. b.y négatif au large.' });

shape('B028', 'colosse', 6.2, 1.9, 0.45, [...upright(6.2, 1.3, 0.45), p('core', 'weak', 0, 4.2, 1.2, 0.6, { off: true }), ...pair('cell', 'plate', 1, 5.1, -0.4, 0.6)], {
  drink: ['channel', 'Boit le réacteur, l’énergie monte'], discharge: ['windup', 'Trop plein : décharge'], starve: ['windup', 'Trop vide : il se jette sur un générateur'], sated: ['kneel',
    'Énergie bien dosée : il s’engourdit, ouverture'], warp: ['channel', 'Tord la gravité, la plateforme dérive'], overload: ['channel', 'Surcharge, l’énergie s’emballe'], }, {
      props: ['controlRod'], notes: 'b.energy = 0 à 100, zone juste [40, 70] = b.band. b.gravity = -1 à 1 : dérive latérale.' });

shape('B029', 'horde', 6, 2.6, 0.7, [p('head', 'head', 0, 5.4, 0.6, 0.7), p('chest', 'torso', 0, 3.9, 0.1, 1.5), p('belly', 'torso', 0, 2.2, 0.1, 1.5), p('knot', 'weak', 0, 3.4, 1.6, 0.6,
  { off: true }),
  ...pair('arm', 'arm', 2.2, 3.7, 0.5, 0.75), ...pair('fist', 'arm', 2.7, 2, 1.1, 0.7), ...pair('foot', 'leg', 0.95, 0.6, 0.1, 0.8)], {
  horde: ['hidden', 'Pas de corps : la horde entière est le boss'], swarm2: ['hidden', 'Même chose, horde mutée'], thinned: ['hidden', 'Écran vidé : la foule vacille, ouverture'],
    mutating: ['hidden', 'La horde change de nature'],
    gather: ['rise', 'Les corps s’entassent et se dressent'], colossus: ['walk', 'Un géant fait de corps'], raise: ['windup', 'Lève un bras de corps mêlés'], shed: ['stuck',
    'Il se défait, le nœud à nu, ouverture'] }, { notes: 'b.hidden et b.untouchable en phases I et II. Les infectés de la horde ont foe.horde = true (vrais Z0xx). b.wave = numéro de vague, b.mass = 0 à 1.' });

shape('B030', 'omega', 8, 2.6, 0.9, [p('core', 'weak', 0, 4.6, 1.9, 0.85, { off: true }), p('shell', 'plate', 0, 4.6, 0.3, 1.9), p('mask', 'head', 0, 6.6, 0.8, 0.8), p('trunk', 'torso', 0, 2.2,
  0, 1.6), ...pair('petal', 'plate', 1.7, 4.8, 0.9, 1.1), ...pair('limb', 'arm', 3, 3.4, 0.8, 0.8), ...pair('root', 'leg', 1.8, 0.7, 0.6, 0.9)], {
  linked: ['channel', 'Relié à ses nœuds dans les quatre secteurs'], unlinked: ['kneel', 'Quatre nœuds coupés, ouverture'], reach: ['windup', 'Ses appendices saisissent le réseau'],
    remember: ['channel', 'Prend le visage d’un boss vaincu et rejoue son attaque'], forget: ['kneel', 'Le souvenir se brise, ouverture'], speak: ['channel',
    'Le noyau parle avec la voix d’Aurora'], judge: ['windup', 'Entre deux phrases, il frappe'], silent: ['stuck', 'Il se tait, noyau à nu, ouverture'], lastHope: ['roar',
    'Phase IV : il se débat pendant que Last Hope monte'] }, { annexes: ['noeud', 'appendice'],
    notes: 'b.memory = id du boss imité (ou null) : lui emprunter sa silhouette. b.lastHope = 0 à 100. Événements bossVoice { line }, radio { hero, index }.' });

shape('Z076P', 'humanoide', 2.8, 0.6, 0.2, [...upright(2.8, 0.42, 0.2), p('heart', 'weak', 0.1, 2, 0.36, 0.24, { off: true })], {
  stalk: ['walk', 'Invisible : battement de cœur, ronds dans les flaques'], lurk: ['idle', 'Invisible, immobile, souffle'], strike: ['windup', 'Se trahit : yeux et contour, il va bondir'],
    pounce: ['strike', 'Bond'], lit: ['kneel', 'Éclairé, aveuglé, ouverture'], winded: ['stuck', 'Bond manqué, visible, ouverture'], vanish: ['hidden', 'S’efface'] }, {
    props: ['flare', 'puddle'], notes: 'b.cloak = 0 (visible) à 1 (invisible). Événement bossSound { kind: "heartbeat", x, z, near } et ripple { x, z }.' });

export const BOSS_SHAPES = S;

// Annexes : corps supplémentaires. id = 'X_' + clé. h, r, head ou parts comme ci-dessus ; fly = altitude.
export const ANNEXES = {
  officier: { name: 'Officier', of: 'B004', h: 2, r: 0.32, head: 0.17, text: 'Képi, sabre levé, épaulettes ; foe.plate > 0 en phase II : cuirasse. foe.spotter = true : jumelles et fusée' },
  survivant: { name: 'Survivant', of: 'B005', h: 1.75, r: 0.27, head: 0.15, text: 'Un vrai civil adulte, bras levés. Il ne faut pas lui tirer dessus ; touché, il se couche et rampe à l’abri' },
  appendice: { name: 'Appendice', of: 'B005', h: 2.4, r: 0.45, head: 0.3, parts: [p('tip', 'weak', 0, 2.1, 0.3, 0.32), p('mid', 'torso', 0, 1.3, 0.1, 0.4), p('root', 'torso', 0, 0.5, 0,
    0.45)], text: 'Bras de chair sorti d’une grille ou du sol, enroulé vers un générateur (aussi pour Omega)' },
  copie: { name: 'Copie', of: 'B005', h: 2.1, r: 0.36, head: 0.24, text: 'Double inachevé du Patient Zero, mains tendues, filament de soin vers lui' },
  morceau: { name: 'Morceau de roi', of: 'B008', h: 2.9, r: 0.75, head: 0.28, text: 'Quart du Split King, éclat de couronne différent sur chacun (foe.quarter = 1 à 3)' },
  chien: { name: 'Chien de Cerberus', of: 'B011', h: 2, r: 0.85, head: 0.34, parts: dog, text: 'Même gabarit que B011 en phase I. foe.fallen = à terre' },
  essaim: { name: 'Essaim-écran', of: 'B013', h: 4, r: 2.6, head: 0.5, fly: 1.5, parts: [-2.6, -1.3, 0, 1.3, 2.6].map((x, i) => p('cloud' + i, 'torso', x, 2 + (i % 2) * 0.9, 0, 1.15)),
    text: 'Nuage de corbeaux entre lui et vous ; s’éclaircit avec foe.hp / foe.max' },
  oeuf: { name: 'Œuf', of: 'B015', h: 1.3, r: 0.5, head: 0.3, parts: [p('egg', 'torso', 0, 0.65, 0, 0.62)], text: 'foe.ripe = 0 à 1 : translucide puis fendu' },
  rejeton: { name: 'Rejeton', of: 'B015', h: 0.9, r: 0.35, head: 0.22, parts: [p('head', 'head', 0, 0.6, 0.45, 0.24), p('body', 'torso', 0, 0.5, 0, 0.4)], text: 'Petit de la bête, insecte, rapide' },
  hote: { name: 'Hôte', of: 'B017', h: 1.85, r: 0.3, head: 0.16, parts: [p('parasite', 'weak', 0, 1.95, -0.05, 0.27, { hp: 700 }), p('chest', 'torso', 0, 1.2, 0, 0.32), p('hips', 'torso', 0,
    0.85, 0, 0.28), ...pair('leg', 'leg', 0.14, 0.4, 0, 0.17)], text: 'Personne contrôlée, parasite accroché à la nuque. foe.freed = libérée : s’assoit, vivante' },
  cocon: { name: 'Cocon', of: 'B017', h: 2.2, r: 0.9, head: 0.3, parts: [p('knot', 'weak', 0, 2.15, 0.35, 0.34, { hp: 800 }), p('silk', 'plate', 0, 1.05, 0.1, 0.95)],
    text: 'Soie autour d’un générateur (foe.gen). Le nœud du haut le défait ; tirer dans la soie abîme le générateur' },
  tourelle: { name: 'Tourelle possédée', of: 'B017', h: 2.2, r: 0.7, head: 0.3, parts: [p('parasite', 'weak', 0, 2.2, 0.1, 0.32, { hp: 2300 }), p('gun', 'plate', 0, 1.4, 0.4, 0.6), p('base',
    'plate', 0, 0.6, 0, 0.6)], text: 'Tourelle du camp, parasite dessus. foe.freed = true : elle se retourne contre la reine' },
  noeud: { name: 'Nœud', of: 'B018', h: 2.4, r: 0.7, head: 0.4, parts: [p('bulb', 'weak', 0, 1.8, 0.1, 0.55), p('stem', 'torso', 0, 0.8, 0, 0.55)],
    text: 'Bulbe violet battant sur racines, relié au boss (aussi pour Omega, foe.sector = 0 à 3)' },
  wagon: { name: 'Wagon détaché', of: 'B021', h: 3, r: 1.4, head: 0.4, parts: [p('front', 'torso', 0, 1.5, 1.2, 1.1), p('rear', 'torso', 0, 1.5, -1.2, 1.1), p('coupler', 'weak', 0, 0.8, 2.3,
    0.45)], text: 'Wagon lancé vers un générateur' },
  drone: { name: 'Drone', of: 'B023', h: 0.8, r: 0.5, head: 0.3, fly: 3.2, parts: [p('body', 'torso', 0, 0.4, 0, 0.5)], text: 'Drone volant à symbole, foe.code comme b.code' }
};
// Objets posés dans s.props par les boss. Champs communs : { kind, x, y, z, r, hp, max, boss: true }.
export const PROP_KINDS = {
  drum: 'B007 — fût d’essence sous une tête ; éclate en flammes et cautérise le moignon', cryoPipe: 'B009 — conduite de cryo reliée au boss',
    ruin: 'B010 — pan de décor qu’il porte à sa gueule', valve: 'B014 — vanne rouge qui vide le bassin', grave: 'B016 — tombe d’où monte un mort (décor, intouchable)',
  thumper: 'B020 — leurre vibrant : tiré, il bat et attire le ver', emitter: 'B023 — émetteur de couleur et symbole (prop.code)',
    module: 'B024 — module arraché ; tiré, il fait feu sur la machine (prop.module)', container: 'B027 — conteneur pendu à une grue, on tire le câble',
    controlRod: 'B028 — barre de contrôle, chaque tir au but l’enfonce', flare: 'Z076P — fusée éclairante', puddle: 'Z076P — flaque (décor, intouchable)'
};
// Dangers annoncés (s.telegraphs, événement 'telegraph'). Toujours une seconde au moins entre l'annonce et le coup.
//   rail = { track, u0, u1 } : tronçon de voie visé (x, y, z = son milieu, r = sa demi-longueur) ; side = -1 ou 1 s'il couvre une moitié ; goal = générateur visé ; sinon cercle x, z, r.
//   t / seconds = avancement ; hurt = dégâts à la pilote ; lob = un projectile en cloche l'accompagne dans s.shotsInFlight. Annulé : 'strikeOff' { x, z } au lieu de 'slam' { x, z, kind, r }.
// Une zone qui dure (s.zones, hostile) porte aussi rail et kind : 'crack' 'flesh' 'gnaw' 'sinkhole' 'quicksand' 'embers' 'enrage'.
export const TELEGRAPH_KINDS = {
  slam: 'coup au sol', mark: 'cible simple', claw: 'griffes', fist: 'poing géant', hand: 'main qui s’abat', baton: 'matraque', bash: 'bouclier abattu', cleaver: 'hachoir',
    hook: 'crochet lancé', bite: 'morsure', jaws: 'gueule', pounce: 'bond', charge: 'charge en ligne', ram: 'éperon', tail: 'queue', coil: 'anneaux qui serrent',
  lash: 'fouet de chair', limb: 'appendice', grip: 'étreinte sur un générateur', root: 'racines', spike: 'pointes', web: 'soie', nest: 'nid qui se referme', swarm: 'essaim',
    stampede: 'ruée', wave: 'onde ou vague sur une moitié du rail', pulse: 'impulsion', roar: 'cri', song: 'fin du chant', judge: 'sentence d’Omega', signature: 'signature retournée',
  laser: 'visée puis tir droit', gun: 'rafale lourde', rocket: 'roquette', mortar: 'obus de mortier', artillery: 'artillerie, longue annonce', acid: 'crachat', spit: 'jet d’eau',
    water: 'eau qui monte', feathers: 'pluie de plumes', meat: 'quartier de viande', debris: 'débris', plate: 'plaque lancée', rock: 'rocher', cinder: 'braises', burst: 'masse qui éclate',
  shadow: 'ombre qui grossit avant la chute', fall: 'chute de la tour', step: 'pas du Behemoth', burrow: 'sable qui gonfle', sand: 'sable qui file', drain: 'aspiration',
    wagon: 'wagon lancé', crush: 'écrasement général', crack: 'faille', flesh: 'chair', gnaw: 'rail rongé', sinkhole: 'entonnoir', quicksand: 'sable mouvant', embers: 'brasier'
};
// Autres événements des boss : bossState, bossStage, bossEnrage { seconds }, bossHeal { value }, partBreak { part, p }, bossSound { kind: growl whistle song heartbeat rumble, x, z, near 0 à 1, decoy? }, propOut { prop },
// et ceux nommés dans les notes ou parlant d'eux-mêmes : cellsOpen civilianHit rescued sear regrow fury massBurst mutate devoured dogDown dogUp headStun fogLift found drain hatch graveOpen silence songEnd freed hostLost turretBack beat spasm
// steam wreck fakeDeath revive mirrorFire mirrorSignature code hudHack reboot disarm refit adapt habitBroken kneeDown sectorDown arrived containerFall rod gravity hordeWave screenClear memory bossVoice radio lastHope flare ripple thump pushBack.
