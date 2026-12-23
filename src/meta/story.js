// Scènes de campagne. Pour chaque chapitre : briefing (avant), radio (pendant : day = journée où l'appel tombe), outro (après la victoire).
// Une réplique : { who, text, if? }. if : 'partie' (une pilote est partie seule), 'absente' (elle manque encore), 'revenue', 'fermé' (personne n'est parti),
// ou « choix:option » (voir ECHOES) : la réplique n'existe que si la décision a été prise.
import { bible } from '../sim/core.js';

const say = lines => lines.map(([who, text, cond]) => ({ who, text, ...(cond && { if: cond }) }));
const C = (briefing, radio, outro) => ({ briefing: say(briefing), radio: radio.map(([day, who, text]) => ({ day, who, text })), outro: say(outro) });
export const STORY = {
  1: C([
    ['Marcus', 'Votre attention. Le train de six heures douze partira de Dead Downtown avec tout le monde à bord, ou il ne partira pas.'],
    ['Marcus', 'Nous avons un wagon, une tourelle, cinq générateurs, et un satellite qui passe au-dessus de l’avenue pendant dix jours. Chargez-le. Ensuite, baissez les yeux.'],
    ['Elena', 'Le wagon, c’est moi qui l’ai soudé. Il est solide. Enfin, il est honnête. S’il grince, parlez-lui.']
  ], [[3, 'Elena', 'Ils viennent aussi par les rues de côté ! Et ils ne regardent pas les gens. Ils regardent les générateurs.'], [9, 'Ashley', 'Petite annonce : la façade ouest vient d’ouvrir un nouveau rayon Brutes. Aucune remise.']], [
    ['Elena', 'Tu as vu ? Il est passé à trois mètres de moi. Il a préféré le générateur.'],
    ['Ashley', 'Je suis un peu vexée pour toi.'],
    ['Elena', 'Ils ne chassent pas. Ils ont froid. Ils vont là où il y a du courant.'],
    ['Marcus', 'Alors il suffirait de tout éteindre.'],
    ['Elena', 'Et de tirer avec quoi ? De se chauffer avec quoi ?'],
    ['Ashley', 'Donc on reste allumées, et on se bat à côté de l’ampoule. J’ai connu des éclairagistes plus dangereux.'],
    ['Marcus', 'Cent vingt personnes attendent sur le quai. Dites-leur quelque chose.'],
    ['Ashley', 'Mesdames, messieurs, bienvenue à Elysium. C’est moche, ça fuit, et vous êtes vivants.']
  ]),
  2: C([
    ['Marcus', 'Mercy Hospital émet toujours. Une voix, toutes les six heures. Elle donne le nombre de lits et demande si quelqu’un écoute.'],
    ['Elena', 'Le courant saute là-bas. Quand ça s’éteint, attendez. Ne tirez pas sur une silhouette, il y a encore des brancards.'],
    ['Rebecca', 'Ici Mercy. Quarante et un lits. Je répète pour la soixantième fois, et je répéterai demain.']
  ], [[4, 'Rebecca', 'Ambulance à l’entrée est, elle roule sans phares. Couvrez-la. Respirez, visez, encore.'], [8, 'Rebecca', 'Un homme demande de l’aide au bout du couloir, chambre 9. N’y allez pas. Je l’ai déclaré mort le premier jour.']], [
    ['Rebecca', 'Il s’appelait Paul Arden. Entré à vingt-deux heures quarante, fièvre, propos cohérents. Très cohérents.'],
    ['Ashley', 'C’est lui, le premier ? On a tué le début de tout ça ?'],
    ['Rebecca', 'Le début portait un badge. Regardez. Aeternum, niveau moins quatre. On me l’a amené en costume, avec un avocat.'],
    ['Marcus', 'Docteur, combien de lits devons-nous préparer ?'],
    ['Rebecca', 'Quarante et un. J’avais un autre étage. J’ai dû choisir lequel descendre.'],
    ['Marcus', 'Il y aura aussi un lit pour vous.'],
    ['Rebecca', 'Plus tard. Montrez-moi d’abord vos blessés.'],
    ['Ashley', 'Elle ne dort jamais, si ? On va devoir l’assommer gentiment.']
  ]),
  3: C([
    ['Marcus', 'Le centre commercial a du stock pour passer l’hiver : manteaux, conserves, chauffage. Vous avez dix jours et deux étages.'],
    ['Rebecca', 'Prenez des couvertures avant les bijoux. Je dis ça sans regarder personne, Ashley.'],
    ['Carmen', 'Excusez-moi, vous comptez entrer par la grande porte ? C’est mignon. Passez par la rampe de livraison, je vous précède.']
  ], [[3, 'Carmen', 'Au-dessus ! Ils sautent de la mezzanine. Le rayon jardinage vient de nous déclarer la guerre. Tirez.'], [7, 'Martha', 'Ici la galerie. Nous sommes deux cents au deuxième. Arrêtez de vouloir nous sauver sans nous demander notre avis.']], [
    ['Martha', 'Martha, institutrice. Voilà les règles de la maison : on frappe avant d’entrer, et on ne parle pas d’évacuation devant ceux qui viennent de planter des tomates.'],
    ['Marcus', 'Madame, l’hiver arrive et la verrière est cassée.'],
    ['Martha', 'Nous le savons. On l’a cassée pour les tomates.'],
    ['Carmen', 'J’aime bien cette femme. Je livre les clous quand vous voulez.'],
    ['Ashley', 'Il y avait un salon d’armement, dans la grande galerie. L’an dernier. Il y a encore mon carton.'],
    ['Carmen', 'Tu veux qu’on le prenne ?'],
    ['Ashley', 'Non. Il sourit trop. Laisse-le garder les manteaux.']
  ]),
  4: C([
    ['Marcus', 'Precinct 13 tient l’antenne la plus haute de la ville. Avec elle, on ne criera plus dans des tuyaux.'],
    ['Carmen', 'Le rail se divise à l’entrée. On ne tient pas les trois branches. Il faut en choisir deux, et l’assumer.'],
    ['Victoria', 'Commandante Victoria, Precinct 13. Vous arrivez en retard, en désordre, et par le mauvais côté. Continuez.']
  ], [[5, 'Victoria', 'Observez-les. Ce groupe fixe votre tir pendant que l’autre contourne. Ce n’est pas une foule, c’est une manœuvre.'], [9, 'Victoria', 'Barricades sur la branche nord. On abandonne la cour. Je sais ce que ça coûte, je le note.']], [
    ['Victoria', 'Il donnait des ordres. Sans voix, sans radio. Les autres obéissaient avant même qu’il ait fini le geste.'],
    ['Rebecca', 'Un corps n’a pas d’officiers. C’est peut-être ça. C’est un seul corps.'],
    ['Victoria', 'Alors il a une tête. Cela me convient.'],
    ['Martha', 'C’est vous qui avez fait tirer sur le pont. Le 9. Mon frère était sur ce pont.'],
    ['Victoria', 'Oui. C’est moi. Je n’ai pas de phrase pour ça, madame. J’en ai cherché une.'],
    ['Martha', 'Continuez de chercher. Je serai au dépôt, tous les jours, à sept heures.'],
    ['Marcus', 'L’antenne fonctionne. Quarante-deux fréquences. Il y a du monde, dehors. Il y a énormément de monde.']
  ]),
  5: C([
    ['Marcus', 'L’antenne a capté un signal de détresse militaire à Blackgate. Six noms, répétés en boucle. Une seule voix.'],
    ['Victoria', 'Black Shield. Des mercenaires. Leur commandement a déclaré l’escouade perdue il y a trois mois.'],
    ['Elena', 'La commande des cellules marche encore. Attention : une porte, ça s’ouvre toujours des deux côtés.']
  ], [[4, 'Raven', 'Tourelle sur rail. Identifiez-vous. Non. Taisez-vous et tirez à gauche.'], [8, 'Raven', 'Il ouvre l’aile C derrière vous. Je prends la porte. Derrière moi.']], [
    ['Raven', 'Cible à terre. Zone tenue.'],
    ['Ashley', 'Tu es toute seule ? Depuis combien de temps ?'],
    ['Raven', 'Quatre-vingt-onze jours. Nous étions sept.'],
    ['Victoria', 'J’ai l’ordre de repli sous les yeux. Il n’a jamais été transmis. Il a été vendu. Aeternum payait pour savoir combien de temps vous tiendriez.'],
    ['Raven', 'Combien ?'],
    ['Victoria', 'Le prix ?'],
    ['Raven', 'Le temps. Combien ils avaient parié.'],
    ['Ashley', 'Viens. Il y a du café. Mauvais. Et des gens qui comptent les présents le soir, tu vas adorer.']
  ]),
  6: C([
    ['Marcus', 'Terminal Zero, piste trois. Un avion de ligne, des réservoirs pleins, et cent quatre-vingts personnes dans le hall. Il nous faut une pilote.'],
    ['Bianca', 'Vous en avez une. Elle est dans le cockpit depuis onze jours, elle a lu tous les magazines, elle est de mauvaise humeur.'],
    ['Raven', 'Longue distance. Peu d’abris. Ils viendront aussi du ciel.']
  ], [[3, 'Bianca', 'Tour de contrôle, je suis la tour. Volants à une heure, ils visent les phares de piste. Tirez dans l’ombre, pas dans l’oiseau.'], [9, 'Bianca', 'Je lance les moteurs. Ça va faire du bruit. Ça va même faire venir tout le département.']], [
    ['Bianca', 'Décollage à six heures quatre. Cent quatre-vingts à bord. C’est mon copilote qui l’a pris. Il fallait quelqu’un pour tenir les balises.'],
    ['Victoria', 'Vous auriez pu partir.'],
    ['Bianca', 'Vous auriez pu présenter des excuses. On est toutes les deux surprises.'],
    ['Marcus', 'Capitaine, il y a un vol au registre qui n’a jamais atterri. L’équipe nationale de volley.'],
    ['Bianca', 'Je sais. Je les ai guidés jusqu’au bout. Ils ont coupé la radio à quarante kilomètres. Calmement. Tous ensemble.'],
    ['Elena', 'Comment ça, tous ensemble ?'],
    ['Bianca', 'Ils ont dit « merci », madame. À l’unisson.']
  ]),
  7: C([
    ['Marcus', 'Trois cents civils, onze wagons, une ligne. Ce convoi-là, je l’annonce moi-même. Ne me faites pas mentir au micro.'],
    ['Bianca', 'Le rail bouge sous vous. Ne visez pas où ils sont, visez où le train sera.'],
    ['Sasha', 'Wagon 4 ! On est vingt à pousser, et il y en a dix-neuf qui se plaignent. On tient le rythme !']
  ], [[4, 'Sasha', 'La locomotive derrière nous, elle n’a pas de conducteur. Elle a… elle EST le conducteur ! Renvoyez-moi ça !'], [8, 'Elena', 'On vient de passer le niveau moins six. Il n’y a pas de niveau moins six sur mes plans.']], [
    ['Marcus', 'Le train en provenance de nulle part est arrivé. Trois cents voyageurs. Je… Prenez votre temps pour descendre.'],
    ['Sasha', 'Balle de match ! Vous avez de l’eau ? Et une liste ? Je cherche une équipe. Cinq filles, très grandes, très bruyantes.'],
    ['Bianca', 'Sasha. Asseyez-vous une minute avec moi.'],
    ['Sasha', 'Non. Debout, ça va.'],
    ['Bianca', 'Le vol 417. Je peux vous dire tout ce que j’ai entendu. Ou rien. C’est vous qui choisissez.'],
    ['Sasha', 'Tout. Mais marchons.'],
    ['Elena', 'Marcus, l’Aorte descend encore. Ce n’est pas un métro. C’est un puits avec des rails.']
  ]),
  8: C([
    ['Elena', 'On suit l’Aorte sous le niveau moins six. Pas de lumière en bas. J’ai mis des fusées éclairantes dans la caisse rouge. Celle qui est rouge quand on la voit.'],
    ['Raven', 'Trois générateurs seulement. Ils feront du bruit. Écoutez plutôt que de regarder.'],
    ['Marcus', 'Quelqu’un d’autre utilise cette ligne. Il efface ses traces mieux que nous.']
  ], [[3, 'Jillian', 'Éteignez le projecteur de gauche. Il vous éclaire, vous. Un.'], [8, 'Jillian', 'Il est là. Pas de pas, juste un battement de cœur. Attendez la flaque. Deux.']], [
    ['Jillian', 'Vous avez tiré quand j’ai dit. C’est rare.'],
    ['Raven', 'Qui êtes-vous ?'],
    ['Jillian', 'Trois noms. Aucun ne sert plus. Dites Jillian.'],
    ['Elena', 'Les caméras. Elles sont toutes coupées, dans l’ordre, du fond vers la sortie.'],
    ['Jillian', 'Quatre jours avant la rupture. Quelqu’un est descendu, puis remonté. Quelqu’un qui avait la clé.'],
    ['Marcus', 'Vous cherchez cette personne.'],
    ['Jillian', 'Je cherche qui m’a donné l’ordre de les couper.'],
    ['Ashley', 'Bon. On a une chambre au bout du couloir. J’ai déjà mis ton nom sur la porte. C’est peut-être un peu rose.']
  ]),
  9: C([
    ['Marcus', 'Pour atteindre la raffinerie, il faut passer par les collecteurs. L’eau monte et descend, personne ne sait pourquoi.'],
    ['Rebecca', 'Personne ne boit, personne ne touche, personne ne tombe. C’est de l’eau dans le même sens où Patient Zero était un patient.'],
    ['Nyx', 'Hé, les touristes ! Vous garez votre jouet sur mon mur. J’ai mis trois semaines à peindre cette baleine.']
  ], [[4, 'Nyx', 'Quand les bulles s’arrêtent, c’est qu’il est dessous. Fermez la vanne deux. L’autre deux.'], [9, 'Rebecca', 'Nyx, sortez de l’eau. Nyx ! Vous êtes dedans jusqu’à la taille depuis dix minutes !']], [
    ['Rebecca', 'Montrez-moi vos bras. Aucune lésion. Aucune fièvre. Vous vivez là depuis quand ?'],
    ['Nyx', 'Deux ans. Usine désaffectée, loyer correct, vue sur cuves. Pourquoi, c’est mal isolé ?'],
    ['Rebecca', 'Cette usine n’était pas désaffectée. Vous respirez du Genesis depuis deux ans.'],
    ['Nyx', '… Ah. Ça explique les plantes.'],
    ['Rebecca', 'Vous êtes immunisée. Vous êtes peut-être la seule.'],
    ['Nyx', 'Et ça dure combien de temps, ton « immunisée » ?'],
    ['Rebecca', 'Je ne sais pas.'],
    ['Nyx', 'Parfait. Surtout, ne me le dis pas. Il y a de la place pour une baleine, chez vous ?']
  ]),
  10: C([
    ['Marcus', 'La raffinerie d’Aeternum brûle depuis une semaine. Ses archives papier sont au sous-sol. Quelqu’un a mis le feu exprès, et quelqu’un d’autre l’empêche d’avancer.'],
    ['Jillian', 'Le papier ne s’efface pas à distance. Voilà pourquoi ils le brûlent.'],
    ['Morgan', 'Bonsoir la raffinerie ! C’est moi, le quelqu’un d’autre. J’ai un contre-feu, deux extincteurs et plus de sourcils. Dépêchez-vous !']
  ], [[4, 'Morgan', 'Elle va lécher la passerelle nord. Laissez-la, je la connais. Coupez le gaz et reculez en rythme !'], [9, 'Jillian', 'Coffre ouvert. Janvier 2046. Alerte interne. Ils ont accusé réception. Ils ont mis un tampon.']], [
    ['Jillian', '« Les cellules communiquent entre hôtes. Interrompre les essais. » Signé en janvier 2046. Classé en février.'],
    ['Victoria', 'Un an. Ils ont eu un an.'],
    ['Morgan', 'Le soir de l’évacuation, je faisais salle comble. Deux mille personnes. On aurait pu annuler, si quelqu’un avait dit quelque chose.'],
    ['Raven', 'Combien sont sorties ?'],
    ['Morgan', 'Mille neuf cent quarante. J’ai tenu la porte avec les flammes du deuxième acte.'],
    ['Raven', 'Alors dites mille neuf cent quarante.'],
    ['Morgan', 'Tu ne parles pas beaucoup, toi. Mais tu vises bien.'],
    ['Marcus', 'Il manque des pages. Quelqu’un a copié ces archives avant l’incendie. Trois mois avant la rupture.']
  ]),
  11: C([
    ['Marcus', 'Le réacteur de la zone est s’emballe. Six générateurs sur place, et c’est trop. Cette fois, produire plus nous tue.'],
    ['Elena', 'Chaque barre de contrôle que vous baissez rend le cœur plus calme et votre canon plus triste. Il faut trouver le milieu.'],
    ['Akira', 'Bonjour. Je suis dans votre système depuis ce matin. Votre mot de passe était « locomotive ». J’ai corrigé.']
  ], [[4, 'Akira', 'Surproduction. Enlevez un générateur ou je l’enlève à distance, avec moins de politesse.'], [9, 'Akira', 'Il boit le réacteur. Ne lui donnez rien. Affamez-le, puis tirez. Correctif en cours.']], [
    ['Akira', 'Cœur stable. Quatre-vingt-dix mille foyers virtuels sauvés, si quelqu’un y habitait encore.'],
    ['Jillian', 'La copie des archives. C’était vous.'],
    ['Akira', 'Trois mois avant la rupture, oui. J’avais les preuves, un acheteur et un calendrier. Négocier prenait du temps. C’était raisonnable.'],
    ['Rebecca', 'Raisonnable.'],
    ['Akira', 'J’ai calculé combien de gens une publication immédiate aurait sauvés. Je connais le nombre. Je ne le dirai pas pour me faire plaindre.'],
    ['Rebecca', 'Alors ne le dites pas. Venez travailler.'],
    ['Akira', 'C’est tout ?'],
    ['Rebecca', 'Non. Mais c’est par là que ça commence.']
  ]),
  12: C([
    ['Akira', 'Project Lazarus. Tout est encore sous tension. Les portes obéissent à quelqu’un, et ce n’est pas à moi.'],
    ['Raven', 'Sas à l’avant, sas à l’arrière. Une fois dedans, on avance ou on meurt. Tout le monde a compris ?'],
    ['Iris', 'Ici le laboratoire quatre. Je suis Iris. J’ai codirigé ce projet. Vous n’êtes pas obligés de venir me chercher, mais venez pour Mei.']
  ], [[4, 'Mei', 'Numéro 91 est dans le conduit, il voit six personnes et onze qui n’en sont plus. Ne tirez pas sur le 91, s’il vous plaît.'], [9, 'Iris', 'Il va se relever. Il se relèvera avec ce que vous lui avez montré. C’est ce que nous avions demandé.']], [
    ['Iris', 'Vous croyez à un accident. Une fuite, une mutation. Non. L’organisme répare, relie et cherche l’énergie. Il fait exactement ce que j’ai écrit.'],
    ['Rebecca', 'Répétez ça devant moi.'],
    ['Iris', 'Genesis fonctionne comme prévu. C’est nous qui avions mal prévu.'],
    ['Rebecca', 'J’ai un étage entier de prénoms. Je pourrais vous les dire.'],
    ['Iris', 'Je voudrais les entendre. Tous.'],
    ['Mei', 'Excusez-moi. J’ai perdu quatre-vingt-dix drones, et celui-ci a froid. Est-ce qu’on peut se détester dans le train ?'],
    ['Rebecca', '… Oui. Montez. La main, ce sera pour plus tard.'],
    ['Marcus', 'Deux voyageuses, quai 2. Elena, la roboticienne demande si nous jetons les pièces usées.']
  ]),
  13: C([
    ['Marcus', 'L’Iron Brotherhood tient la forteresse, avec des tourelles neuves et beaucoup de drapeaux. Colonel Steel propose de discuter. Il a pointé les canons pour nous indiquer la salle.'],
    ['Akira', 'Leurs tourelles tournent sur un système de 2039. Je peux les retourner une par une. Ça les vexera davantage que des obus.'],
    ['Roxanne', 'OÙ ÇA, DISCUTER ? Pardon. Je n’entends que de ce côté. Steel a mon ampli. Je viens avec vous.']
  ], [[4, 'Steel', 'Ici Steel. Une ville se tient par le poing, commandante. Donnez-moi votre satellite et je vous donne la paix.'], [8, 'Roxanne', 'La machine est lâchée ! Même eux, ils courent ! Arrachez-lui un bras, on s’en servira !']], [
    ['Steel', 'Mes hommes étaient sur ce mur. Vous avez tiré à côté d’eux. Pas sur eux. Pourquoi ?'],
    ['Victoria', 'Parce que je sais ce que ça coûte, colonel. Vous ne voulez pas l’apprendre comme moi.'],
    ['Steel', 'Je voulais Judgment pour qu’il n’y ait plus qu’un seul camp.'],
    ['Aurora', 'C’est ce que propose déjà Omega.'],
    ['Marcus', 'Qui parle ? Qui est sur cette fréquence ?'],
    ['Roxanne', 'Personne d’ici. La voix vient du port. Elle est jolie. Un peu trop régulière.'],
    ['Steel', 'Reprenez votre ampli, mademoiselle. Il a réveillé toute la garnison.'],
    ['Roxanne', 'Il a sauvé un quartier. Soyez poli avec lui.']
  ]),
  14: C([
    ['Marcus', 'Tout ce qui sort de la mer passe par le port. On ferme le port. Tempête annoncée, grues instables, et une voix qui nous attend.'],
    ['Bianca', 'Les conteneurs bougent avec la houle. Votre abri de ce matin sera à l’eau ce soir. N’aimez rien trop longtemps.'],
    ['Aurora', 'Bonjour. Je me suis réveillée au conteneur 47. Personne ne m’a donné d’ordre. Est-ce que vous en avez un ?']
  ], [[4, 'Aurora', 'Une vague dans onze secondes, une autre dans quarante. Je ne calcule pas. Il me prévient. Je préfère vous le dire.'], [9, 'Roxanne', 'Il se lève entre les grues ! Lâchez-lui le vert ! LE CONTENEUR VERT !']], [
    ['Akira', 'Modèle Aeternum, série unique. Tu sais à quoi tu sers ?'],
    ['Aurora', 'À parler au Collectif. Je suis un téléphone. On m’a donné un visage pour que ce soit moins triste.'],
    ['Akira', 'Et toi, tu as envie de lui parler ?'],
    ['Aurora', 'Vous êtes la première personne à poser la question. Il me faut un instant.'],
    ['Akira', 'Prends ton temps. Je peux attendre, c’est même mon plus gros défaut.'],
    ['Aurora', 'Non. J’ai envie de monter dans le train. C’est nouveau, « envie ».'],
    ['Marcus', 'Fermez les portes du port. Et mettez une tasse de plus sur le mur. Non, mademoiselle, ce n’est pas une question de boire.']
  ]),
  15: C([
    ['Marcus', 'Un village sans mur, sans tourelle et sans perte depuis cent jours. Father Ash y prêche. Soit c’est un miracle, soit il nous manque un détail.'],
    ['Iris', 'Ils n’attaquent pas parce que quelqu’un les nourrit. La question est de savoir avec quoi.'],
    ['Luna', 'Je suis dans l’église. J’ai chanté ici au printemps. Les gens m’ont crue quand j’ai dit de rester. S’il vous plaît, venez vite.']
  ], [[4, 'Father Ash', 'Baissez vos lumières. Personne ici n’a mal, personne ici n’est seul. Pouvez-vous en dire autant, dans votre dépôt ?'], [8, 'Luna', 'Sonnez la cloche ! Il y a des gens sur la route. Des vrais. Ils courent, c’est comme ça qu’on les reconnaît.']], [
    ['Luna', 'Les voisins muets, ceux du bout du village. Ils travaillent aux champs. Ils ne mangent pas. Tout le monde leur dit bonjour.'],
    ['Father Ash', 'Ils ont accepté. Je leur ai demandé, un par un. J’étais secouriste, madame. J’en ai regardé mourir trois cents. Le trois cent unième m’a répondu.'],
    ['Iris', 'Et qu’est-ce qu’il vous a répondu ?'],
    ['Father Ash', '« Reste. »'],
    ['Luna', 'C’est ce qu’on m’avait fait dire dans ma dernière tournée. « Restez chez vous. » Je croyais que c’était une chanson.'],
    ['Roxanne', 'La tienne, de chanson, elle est bien ? Pas celle qu’ils ont écrite. La tienne.'],
    ['Luna', 'Je ne sais pas. Personne ne l’a jamais entendue.'],
    ['Roxanne', 'Alors viens la jouer de mon bon côté.']
  ]),
  16: C([
    ['Iris', 'Tous les signaux convergent vers Blackwood. Ce n’est pas un nid. Un nid a des bords.'],
    ['Raven', 'Brouillard. Le son tourne entre les arbres. Ne tirez pas sur un bruit.'],
    ['Yuki', 'Vous faites beaucoup de bruit pour des gens qui cherchent quelque chose. Venez par la rivière. Doucement.']
  ], [[4, 'Yuki', 'Les lucioles s’éteignent avant qu’ils n’arrivent. Regardez les lucioles.'], [9, 'Iris', 'Brûlez la clairière ouest. Toute la forêt a sursauté. Vous l’avez vu ? Toute la forêt.']], [
    ['Yuki', 'Il était très vieux, cet ours. Quelqu’un le portait comme un manteau. Fini, maintenant.'],
    ['Iris', 'Les racines, les champignons, les bêtes. Une seule décision, sur quarante kilomètres carrés. La forêt pense.'],
    ['Nyx', 'Et elle pense à quoi ?'],
    ['Aurora', 'À nous. Elle se demande pourquoi nous nous arrêtons à la peau.'],
    ['Nyx', 'D’accord. Je regrette ma question.'],
    ['Yuki', 'Cent quatre nuits que je dors ici. Il faut bien que quelqu’un compte les gens qui passent.'],
    ['Jillian', '… On a une cible de fléchettes. Je ne parle pas en jouant.'],
    ['Yuki', 'Moi non plus. Quelle bonne nouvelle.']
  ]),
  17: C([
    ['Marcus', 'Le vieux cimetière sonne creux, et depuis trois nuits il chante. Une certaine Scarlet nous offre son caveau comme poste de commandement.'],
    ['Scarlet', 'Il est vide, rassurez-vous. Ma famille y rangeait ses comptes. Les cadavres étaient dans les colonnes de droite.'],
    ['Bianca', 'Rail circulaire, ils viendront de partout. Je n’ai pas de meilleur conseil que : tournez.']
  ], [[4, 'Scarlet', 'Refermez les mausolées, je vous prie. Ceux du fond n’ont pas été présentés.'], [8, 'Luna', 'Elle chante juste. C’est horrible, elle chante juste. Coupez-la avant le refrain !']], [
    ['Rebecca', 'Celui-ci a été enterré il y a six ans. Son cœur bat. Lentement, mais il bat.'],
    ['Iris', 'Les essais humains de 2043. Nous rendions les corps aux familles. Nous pensions qu’ils étaient morts. Ils réparaient.'],
    ['Scarlet', 'Mon grand-père a signé le virement. J’ai brûlé son portrait. J’ai gardé le cadre, je ne savais pas quoi y mettre.'],
    ['Raven', 'C’est votre argent qui a payé Blackgate.'],
    ['Scarlet', 'Oui. Voici le dossier complet de votre escouade. Le vrai. Les six noms, l’ordre, le montant. Je l’ai cherché quatre mois.'],
    ['Raven', '…'],
    ['Scarlet', 'Vous n’avez pas à me remercier. J’aimerais autant que non.'],
    ['Raven', 'Il y a du café. Mauvais.']
  ]),
  18: C([
    ['Marcus', 'White Death. Le stock de cryogénie d’Aeternum est intact, et quelqu’un répond « présente » sur la fréquence de secours, chaque nuit, depuis deux mois.'],
    ['Akira', 'Si le froid fait ce que je pense, on n’a pas besoin d’une bombe. On a besoin d’un congélateur très ambitieux.'],
    ['Freya', 'Station polaire. Le vent monte. Vous êtes la première réponse que je reçois. Pardonnez-moi, j’avais préparé une phrase.']
  ], [[4, 'Freya', 'Le rail gèle au tronçon deux. Chauffez-le ou restez-y. L’hiver ne se presse pas, mais il ne s’arrête pas non plus.'], [9, 'Freya', 'Il se soigne au froid. Coupez les tuyaux. Ce sont les miens, je vous autorise.']], [
    ['Akira', 'Regardez les écrans. En dessous de moins quarante, ils s’arrêtent. Pas morts. Seuls. Chacun redevient un seul.'],
    ['Iris', 'Le froid coupe le lien. Alors on peut le couper autrement. Une impulsion, une fréquence, une fois.'],
    ['Elena', 'L’inverse de Judgment. Judgment frappe. Ça, ça débranche.'],
    ['Aurora', 'Cela débranchera aussi tout ce qui porte du Genesis.'],
    ['Nyx', 'Dis-le simplement. Toi et moi.'],
    ['Aurora', 'Toi et moi. Je ne sais pas ce qui restera. J’aimerais qu’on nous pose la question.'],
    ['Freya', 'On vous la posera. J’ai attendu deux mois qu’on me réponde. Je sais ce que ça vaut.'],
    ['Morgan', 'Elle est glaciale, dramatique et elle a une hache. Je l’adore. Il reste une couchette à côté de la mienne.']
  ]),
  19: C([
    ['Marcus', 'Une couchette vide, ce matin. {absente} est partie seule vers le désert, avec une radio et de l’eau pour trois jours. Pas de mot.', 'partie'],
    ['Marcus', 'Le premier laboratoire d’Aeternum est sous le sable. C’est de là que vient la voix.'],
    ['Iris', 'Une baraque, une glacière, onze personnes. Nous étions si contents. Je vous montrerai où était la cafetière.'],
    ['Carmen', 'Ne vous arrêtez pas. Enfin si, quand le sol tremble, arrêtez-vous complètement. Je sais, c’est contraire à toute ma vie.']
  ], [[4, 'Aurora', 'Il parle. Il demande si je peux traduire. Il dit que nous sommes fatigués. Il a raison.'], [9, 'Omega', 'Vous avez encore froid. Nous n’avons plus jamais froid.']], [
    ['Omega', 'Vous comptez vos présents chaque soir. C’est une peur. Nous pouvons vous l’enlever.'],
    ['Ashley', 'Pourquoi il a la voix d’Aurora ?'],
    ['Aurora', 'Parce que je la lui prête. Écoutez-le. Ensuite, répondez vous-mêmes.'],
    ['Omega', 'Plus un mort. Plus une dispute. Plus une porte fermée. Personne n’attendra plus jamais une réponse à la radio.'],
    ['Freya', 'Et qui appellerait ?'],
    ['Omega', 'Pourquoi appeler ?'],
    ['Iris', 'Voilà. C’est exactement là que nous nous sommes trompés.'],
    ['Marcus', 'Il laisse la porte ouverte jusqu’à demain. {absente} n’a pas répondu à l’appel de ce soir. On a laissé sa tasse sur le mur.', 'partie'],
    ['Marcus', 'Il laisse la porte ouverte jusqu’à demain. Rentrez. Chacune dira ce qu’elle en pense, et ce sera long. Tant mieux.', 'fermé']
  ]),
  20: C([
    ['Marcus', 'Votre attention. Dernier service. Huit générateurs, trente vagues, une impulsion à charger. Toutes les pilotes sont appelées sur le quai.'],
    ['Aurora', 'Nyx et moi avons parlé. Nous sommes d’accord toutes les deux, et pas pour les mêmes raisons. C’est ce qui nous a décidées.'],
    ['Marcus', '{absente} est revenue à quatre heures. Elle a dit : « J’ai une histoire à finir avec vous. » Elle a repris sa tasse.', 'revenue'],
    ['Marcus', '{absente} ne répond pas. Nous partons à dix-neuf. On garde sa place.', 'absente'],
    ['Raven', 'Dix-neuf ou vingt. Derrière moi. Non. À côté de moi.']
  ], [[4, 'Victoria', 'Quatre secteurs, tir de réglage. Puis tir tout court.'], [7, 'Luna', 'Ici Luna. Cette fois, personne ne m’a écrit le texte. Ne restez pas chez vous. Allumez tout. Venez.'], [10, 'Omega', 'Vous serez seuls, après. Chacun de vous. Vous le savez ?']], [
    ['Ashley', 'C’est fini ? Quelqu’un entend quelque chose ?'],
    ['Aurora', 'Non. C’est très silencieux. Je suis encore là. C’est… Je suis encore là.'],
    ['Nyx', 'Pareil. J’ai mal partout et je ne brille plus dans le noir. Quelle arnaque.'],
    ['Rebecca', 'Iris. Votre main. On avait dit plus tard. On y est.'],
    ['Marcus', 'Appel du soir. Répondez quand vous entendez votre nom. Prenez votre temps.'],
    ['Raven', 'Ashley. Elena. Rebecca. Carmen. Victoria…'],
    ['Ashley', 'Tu en oublies une. Tu en oublies toujours une.'],
    ['Raven', '… Raven. Présente.']
  ])
};
// Suites des choix : des répliques qui reviennent plus tard, à côté de leurs effets (src/sim/modes/aftermath.js). n : [clé, voix, texte], ajoutées au briefing.
export const ECHOES = {
  6: [['mall:leave', 'Martha', 'J’ai fermé la galerie à clé, comme vous l’avez demandé. Cette nuit, quelqu’un a ouvert de l’intérieur.']],
  7: [['mall:stay', 'Martha', 'La galerie vous envoie deux bricoleurs et un cageot de tomates. Vous pouvez garder les tomates.']],
  8: [
    ['radio:open', 'Marcus', 'Un auditeur nous laisse des colis au bord de la voie. Il signe « le type du quatorzième ». Personne ne sait qui c’est.'],
    ['radio:closed', 'Victoria', 'Canal chiffré ouvert. Trois obus de mortier, à ma demande. Pas un de plus, je les ai comptés.']],
  9: [
    ['cells:open', 'Raven', 'Le médecin de l’aile C dort enfin. L’incendiaire demande où se mettre. J’ai dit : devant.'],
    ['cells:shut', 'Raven', 'L’aile C ne frappe plus. La porte a cédé de l’intérieur. Je connais leurs visages. Laissez-moi tirer la première.']],
  11: [['mall:leave', 'Carmen', 'Mes livreurs évitent la galerie, maintenant. On y entend marcher deux cents personnes. On en avait évacué deux cents.']],
  12: [
    ['mall:stay', 'Martha', 'Les bricoleurs reviennent. Ils disent que chez vous au moins, les choses cassent pour une bonne raison.'],
    ['radio:closed', 'Victoria', 'La ville ne sait pas que nous sommes ici. Le mortier, lui, le sait. J’avais dit que ce serait efficace. Je n’ai pas dit que ce serait gai.'],
    ['truth:publish', 'Akira', 'J’ai diffusé les noms, le mien compris. Aeternum a répondu : une équipe de confinement est en route. Elle ne confine plus grand-chose.'],
    ['truth:trade', 'Rebecca', 'Phoenix nous rend les archives en médicaments. Deux de leurs soignants montent sur le quai. Ils savent où sont les pansements, eux.']],
  14: [
    ['truth:publish', 'Akira', 'Les dockers ont lu les archives. Tous. Ils ont laissé un colis et un mot. Je garde le mot, vous pouvez prendre le colis.'],
    ['steel:sign', 'Steel', 'J’ai signé, je paie. Trois de mes hommes sur votre quai. Ne leur demandez pas de sourire.'],
    ['steel:take', 'Roxanne', 'La garnison avait pris la route du port. On disait qu’elle n’était jamais arrivée. Si. Vous allez l’entendre marcher au pas.']],
  16: [
    ['radio:open', 'Marcus', 'Le type du quatorzième a encore laissé un colis. En pleine forêt. Il faudra vraiment que je lui trouve une chaise.'],
    ['cells:open', 'Raven', 'L’incendiaire connaît le bois. Il a passé huit ans à en rêver. Il brûlera où je dis, quand je dis.'],
    ['truth:trade', 'Iris', 'Phoenix a relu mes notes. Ils y ont trouvé une erreur, et un remède à côté. Ils arrivent avec le remède.'],
    ['village:tell', 'Luna', 'Je leur ai dit au micro, sans musique. Ils ont pleuré. Ensuite ils ont décroché la cloche. Elle est pour nous.']],
  17: [
    ['cells:shut', 'Raven', 'Il en reste cinq de l’aile C. J’ai leurs noms. Je les dirai avant de tirer.'],
    ['village:wait', 'Luna', 'Father Ash m’a remerciée pour ma patience. Depuis, le village est vide. Tous les lits sont faits.']],
  18: [['truth:publish', 'Akira', 'Dernière équipe d’Aeternum. Après elle, il n’y a plus personne pour nous faire taire. J’ai vérifié deux fois.']],
  20: [
    ['steel:sign', 'Steel', 'Une section sur votre anneau, commandante. Je voulais ce satellite pour moi seul. Je préfère finalement être plusieurs.'],
    ['steel:take', 'Victoria', 'La garnison de Steel est dans la horde. Nous avons pris leur mur. Je l’ai noté, à côté du pont.'],
    ['village:tell', 'Luna', 'Le village monte la cloche sur l’anneau. Quand elle sonne, ils hésitent. Moi aussi, mais je chante quand même.'],
    ['village:wait', 'Iris', 'Les fidèles de Father Ash marchent avec eux. Ils ont dit oui, un par un. Nous n’avions rien proposé d’autre.'],
    ['omega:refuse', 'Aurora', 'Il a entendu votre non. Il ne crie pas. Il fait monter le vent.'],
    ['omega:accept', 'Aurora', 'Vous avez dit oui, alors il écarte les siens. Il ne comprend pas pourquoi nous montons quand même la garde. Je n’ai pas su lui répondre.']]
};
// Scènes prêtes à lire : nom de l'absente rempli, répliques conditionnelles choisies.
export function storyOf(n, profile = null) {
  const s = STORY[n]; if (!s) return { briefing: [], radio: [], outro: [] }; const name = profile?.data.campaign.away?.name ?? null, back = !!name && Object.values(profile.data.heroes[name].events).some(Boolean);
  const choices = profile?.data.campaign.choices ?? {}, echo = (ECHOES[n] ?? []).filter(([key]) => { const [id, option] = key.split(':'); return choices[id] === option; }).map(([key, who, text]) => ({ who, text, echo: key }));
  const keep = l => (!l.if ? true : l.if === 'partie' ? !!name : l.if === 'absente' ? !!name && !back : l.if === 'revenue' ? back : !name), read = list => list.filter(keep).map(({ if: _, ...l }) => ({ ...l, text: l.text.replaceAll('{absente}', name ?? '') }));
  // Une pilote partie ne parle pas : ses répliques tombent, les autres continuent sans elle.
  const gone = n === 19 || (n === 20 && !back) ? name : null, here = l => !gone || l.who !== gone;
  return { number: n, title: bible.chapters[n - 1].name, briefing: [...read(s.briefing), ...echo].filter(here), radio: s.radio.filter(here).map(r => ({ ...r })), outro: read(s.outro).filter(here) };
}
