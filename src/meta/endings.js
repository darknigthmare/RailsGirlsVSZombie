// Les cinq fins, par ordre de priorité. Le nom, la condition et l'image viennent de la bible ; les scènes sont écrites ici.
// if : 'absente' ou 'toutes', selon que la pilote partie au chapitre 19 est revenue ou non. who null : narration.
import { bible } from '../sim/core.js';

const lines = list => list.flatMap(l => (typeof l === 'string' ? Object.entries(EPILOGUE).filter(([k]) => k.startsWith(l + ':')).map(([k, [who, text]]) => ({ who, text, if: k })) : [{ who: l[0], text: l[1], ...(l[2] && { if: l[2] }) }]));
// Ce que chaque décision de campagne est devenue. Une fin cite les choix qui la regardent ; une décision jamais prise ne se raconte pas.
export const EPILOGUE = {
  'mall:stay': ['Martha', 'La galerie a tenu tout l’hiver. Il reste des tomates. J’en ai mis de côté pour ceux qui voulaient nous évacuer.'],
  'mall:leave': [null, 'La galerie est restée vide. Deux cents personnes ont rapporté les plants de tomates en pots, un par un, sans demander la permission à personne.'],
  'radio:open': [null, 'Un inconnu se présente au guichet avec un vieux poste sous le bras. « Je suis le type du quatorzième. » Marcus se lève. Il avait gardé une chaise.'],
  'radio:closed': ['Victoria', 'J’ai rendu la fréquence. Ce matin, elle diffuse une recette, une dispute et la météo. Je la préfère comme ça.'],
  'cells:open': ['Raven', 'Trente-six de l’aile C. Le médecin a pris la nuit. L’incendiaire tient le four à pain. Tous présents.'],
  'cells:shut': ['Raven', 'Il y a trente-six noms de plus sur mon mur. Personne ne me les avait demandés. Je les ai mis quand même.'],
  'truth:publish': ['Akira', 'Mon nom est toujours affiché, avec les autres. Des gens viennent m’insulter. Certains reviennent le lendemain pour poser des questions.'],
  'truth:trade': [null, 'Phoenix Research a ouvert ses tiroirs. Les remèdes sont sortis les premiers. Les noms ont suivi, un mois plus tard, avec des excuses.'],
  'steel:sign': ['Steel', 'Mes hommes ont démonté les canons pour en faire des rails. Je n’ai donné aucun ordre. C’est très désagréable.'],
  'steel:take': [null, 'Sur le mur de la forteresse, quelqu’un a peint les noms de la garnison. Victoria est allée les lire. Elle y est restée jusqu’au soir.'],
  'village:tell': ['Luna', 'Le village a repris sa cloche. Elle sonne à midi, pour rien, juste pour dire qu’il est midi.'],
  'village:wait': [null, 'Au village, les lits sont faits et les assiettes propres. Luna y chante une fois par mois, les fenêtres ouvertes. Au cas où.'],
  'omega:refuse': ['Aurora', 'Il m’a demandé si nous étions certains. J’ai répondu que non. C’est la dernière chose qu’il a apprise.'],
  'omega:accept': ['Aurora', 'Nous avions dit oui, et nous avons tiré quand même. J’aimerais qu’on s’en souvienne aussi. Même si personne n’est fier.']
};
const E = (id, scenes) => { const b = bible.endings[E.n = (E.n ?? -1) + 1]; return { id, priority: b.priority, name: b.name.replace(' (secrète)', ''), secret: b.name.includes('secrète'), condition: b.condition, image: b.image, scenes: lines(scenes) }; };
export const ENDINGS = [
  E('omega', [
    [null, 'La porte s’ouvre sans bruit. Personne ne court. Personne ne crie. Les infectés s’écartent pour laisser passer Aurora, puis se remettent en place, comme une phrase bien construite.'],
    ['Omega', 'Merci. Vous étiez si fatigués.'],
    ['Ashley', 'Raven ? Tu te souviens de ce qu’on disait, le soir ? Il y avait une liste.'],
    ['Raven', 'Nous sommes tous là.'],
    ['Ashley', 'Non. Tu comptais. Tu disais un nom, et puis quelqu’un répondait. C’était… C’était bien, quand quelqu’un répondait.'],
    ['Raven', 'Nous sommes tous là.'],
    [null, 'La ville se tait, parfaitement calme. Les feux passent au vert au même instant. Vingt tasses restent accrochées au mur du dépôt, propres, dans l’ordre.'],
    [null, 'Dans la station polaire, une radio grésille. « Ici le campement du nord. Est-ce que quelqu’un m’entend ? » Elle attend. Elle répète. Personne ne répond, parce que personne n’a plus besoin d’appeler.']
  ]),
  E('elysium', [
    ['Marcus', 'Votre attention. Le train en provenance du port entre voie 1. Le train en provenance de la forteresse entre voie 2. Le train en provenance du désert… Il est en retard. C’est Carmen qui conduit, il sera donc en avance.'],
    [null, 'Ils arrivent de partout. Des mercenaires avec des sacs de farine, des chercheurs sans badge, des marchands qui offrent la première tournée et comptent la deuxième.'],
    ['Martha', 'Il va falloir des règles. Et des chaises.'],
    ['Victoria', 'J’ai rédigé une proposition de chaîne de commandement. Elle tient sur une page. La page est ronde.'],
    ['Elena', 'Le premier wagon est au bout du quai. On ne le répare plus. On l’arrose, il y a des tomates dedans.'],
    ['Raven', 'Ils sont trop nombreux. Je ne pourrai pas tous les compter.'],
    'radio', 'steel', 'mall',
    ['Ashley', 'Alors on se partage la liste. Je prends A à M.'],
    [null, 'Le soir, chaque quai fait son appel. Cela dure deux heures. Personne ne propose de raccourcir.'],
    [null, 'Sur le mur, une tasse n’a pas bougé. Quelqu’un la lave chaque matin.', 'absente']
  ]),
  E('genesis', [
    [null, 'Trois mois plus tard, laboratoire du niveau moins deux. Un homme de cinquante ans, brûlé au chantier du port, regarde sa main. La peau se referme. Elle s’arrête où il faut s’arrêter.'],
    ['Iris', 'Pouls normal. Aucun signal vers l’extérieur. L’organisme répare, puis il se tait. Il ne cherche personne d’autre.'],
    ['Rebecca', 'Répétez-le.'],
    ['Iris', 'Il se tait.'],
    ['Rebecca', 'Alors notez-le. Avec la date, le nom du patient, et le vôtre. Cette fois, tout le monde pourra lire.'],
    [null, 'Cent vingt documents couvrent le mur du fond. Des alertes, des aveux, une liste de courses. Chacun peut entrer et les lire. Un panneau dit seulement : « Voici comment on s’est trompés. »'],
    ['Akira', 'Je publie les résultats dans une heure. Sans négocier. Ça fait un drôle d’effet.'],
    'truth', 'cells', 'village',
    ['Iris', 'J’avais prévu de disparaître quand ce serait fini.'],
    ['Nyx', 'Mauvaise nouvelle : t’as cours demain. Vingt étudiants. J’ai repeint l’amphi.']
  ]),
  E('humanity', [
    [null, 'Cinq heures du matin, rue des Tanneurs. Martha tient un tournevis, une ampoule et une liste de deux cent douze locataires.'],
    ['Martha', 'Reculez. Si ça saute, je veux que ce soit de ma faute.'],
    [null, 'Une fenêtre s’allume. Puis celle d’en face. Puis la boulangerie, qui n’a pas de pain, mais qui a une boulangère.'],
    ['Elena', 'Aucun infecté ne vient. Toute cette lumière, et personne ne vient l’éteindre.'],
    ['Rebecca', 'Huit sur dix. On me demandait toujours combien j’en avais perdu. Personne ne m’avait jamais demandé combien étaient rentrés chez eux.'],
    ['Victoria', 'Madame, le pont est rouvert. J’ai fait graver les noms. Celui de votre frère y est.'],
    ['Martha', 'Vous avez trouvé une phrase ?'],
    ['Victoria', 'Non. J’ai trouvé la liste complète.'],
    'mall', 'cells', 'radio', 'truth',
    ['Martha', 'Entrez, commandante. Il y a du café. Il paraît que c’est une tradition, chez vous, qu’il soit mauvais.']
  ]),
  E('lasthope', [
    [null, 'L’impulsion passe sans bruit, comme une main sur une nappe. Dans toute la ville, des milliers de corps s’arrêtent, seuls pour la première fois, et se couchent.'],
    [null, 'Puis l’aube. Une vraie, sale et rose, avec de la fumée dedans.'],
    ['Ashley', 'Souriez. On n’est plus ciblés.'],
    [null, 'Vingt silhouettes s’assoient au bord du quai, les jambes dans le vide. Personne n’a l’énergie de se disputer. Cela reviendra vers midi.', 'toutes'],
    [null, 'Dix-neuf silhouettes s’assoient au bord du quai, les jambes dans le vide. On a laissé une chaise, un peu à l’écart, face au soleil. C’est celle de {absente}.', 'absente'],
    ['Aurora', 'Quelle est la bonne réponse, maintenant ?'],
    ['Akira', 'Il n’y en a pas. C’est même tout l’intérêt.'],
    ['Aurora', 'J’ai une préférence. Je voudrais rester assise encore un peu.'],
    'omega', 'steel', 'village',
    ['Marcus', 'Votre attention. Le train de six heures douze est annoncé. Il n’a pas de destination. On verra bien.'],
    ['Raven', 'Tout le monde est là ? … Bien.', 'toutes'],
    ['Raven', 'Il en manque une. J’attends ici. Allez manger.', 'absente']
  ])
];
