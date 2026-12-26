// Répliques sous-titrées : par héroïne et par situation, moins de 1,8 s à dire, fidèles à la page 04. Aucune voix enregistrée : le texte s'affiche, une vocalise discrète l'accompagne.
import { bible } from '../sim/core.js';
import { MORE, RANGS } from '../data/voices/combat-fr.js';

// combat, kill (élimination), reload, skill (compétence), signature, overheat (surchauffe), alert (générateur en danger), hurt (touchée), boss, combo, day (début de journée), victory, defeat
export const SITUATIONS = ['combat', 'kill', 'reload', 'skill', 'signature', 'overheat', 'alert', 'hurt', 'boss', 'combo', 'day', 'victory', 'defeat'];
const RAW = {
  H001: `Souriez, vous êtes ciblés.|Faites la queue, s'il vous plaît.|Je préfère mon profil gauche.|Stand douze, démonstration !|On garde le rythme.|Pas de photo, merci.
Suivant !|Vendu !|Et un de moins sur la liste.|Garanti à vie. La sienne.
Entracte !|Je recharge, applaudissez.|Deux secondes, je me change.|Bande neuve, sourire neuf.
Et maintenant, en continu !|Regardez bien mes mains.|Froid comme un catalogue.
Pink Bullet Storm !|Tout le salon voit rose !
Trop chaud, même pour moi.|Elle boude. Je la comprends.
Non. Pas encore une fois.|Pas ici. Pas eux.|Le générateur, vite !|Je n'en perds plus un seul.|Quelqu'un couvre la lumière ?
Eh ! Pas le blouson !|Ça, c'était personnel.|Je vais bien. Je crois.
Grand modèle. Hors catalogue.|Lui, il n'a pas pris de badge.|Raven, tu vois la taille ?
Je suis lancée !|Ne m'arrêtez surtout pas !
On ouvre les portes.|Nouvelle journée, même stand.|Tout le monde respire ?
Trente visiteurs. Trente debout.|On remballe. Tous ensemble.|Je n'ai même pas de blague.
Je ne les ai pas gardés…|Le silence, encore…|Pardon. Pardon.`,
  H002: `Derrière moi.|Je tiens.|Personne ne passe.|Contact.|Avancez. Je vous attends.|Pas un pas de plus.
Au sol.|Réglé.|Un.|Il ne se relèvera pas.
Je recharge. Restez couverts.|Bande.|Dix balles me suffiraient.|Couvrez.
Mur en place.|Frappez donc.|Je ne bouge plus.
Dark Reaper.|Plus rien ne les protège.
Canon rouge. Patience.|Trop chaud. J'attends.
Un générateur lâche.|Je me place devant.|On ne le laisse pas.|Personne n'est abandonné.|Tenez. J'arrive.
Encaissé.|Ce n'est rien.|Encore debout.
Le bourreau de Blackgate.|Il est grand. Et alors ?|Moi d'abord.
La ligne avance.|Continuez. Je couvre.
À vos postes.|Comptez-vous.|Aujourd'hui, tout le monde rentre.
Tout le monde est là ? Bien.|Le compte est bon.|Repos.
Il en manque…|J'aurais dû être devant.|Repli. C'est mon ordre.`,
  H003: `Correctif en cours. Restez morts.|Horde détectée. Quelle surprise.|Je filtre les paquets.|Latence nulle. Tir parfait.|Trop de processus zombies.|Pare-feu actif.
Processus terminé.|Supprimé. Sans corbeille.|Bug corrigé.|Déconnecté.
Mise à jour en cours.|Je vide le tampon.|Rechargement du module.|Redémarrage rapide.
Purge thermique !|Impulsion envoyée.|Je force la ventilation.
Neon Overclock !|Tous les cœurs à fond !
Surchauffe. Prévisible.|Température hors norme.
Nœud critique !|Le réseau perd un nœud.|Je reroute. Tenez bon.|Pas cette fois. J'ai prévenu.|Tension en chute libre.
Erreur matérielle. Aïe.|Dégâts sur la coque.|Intégrité : passable.
Gros fichier corrompu.|J'ai lu son dossier.|Celui-là, je l'ai vu venir.
Boucle optimisée !|Débit maximal.
Connexion établie.|Jour suivant. Version stable.|Tous les systèmes répondent.
Compilation réussie.|Zéro perte. Je recompte.|Publiez les archives. Toutes.
J'avais les données…|Mauvais calcul. Le mien.|Hors ligne.`,
  H004: `Tir de réglage.|Puis tir tout court.|Feu à volonté.|Gardez vos intervalles.|Cible au centre. Exécution.|Je ne le répéterai pas.
Objectif détruit.|Secteur dégagé.|Coup au but.|Propre.
Rechargez.|Culasse ouverte.|Pièce indisponible. Brièvement.|Munitions, je vous prie.
Concentrez le feu !|Sur ma cible. Maintenant.|C'est un ordre.
Bombardement royal !|Cinq obus. Pas un de plus.
La pièce surchauffe.|Cessez. Laissez refroidir.
Générateur menacé !|Tenez cette position.|Renfort sur le réseau !|On ne sacrifie pas ce secteur.|Je refuse cette perte.
Impact encaissé.|Restez en ligne.|Ma cape. Vraiment.
Voilà leur commandement.|Un adversaire. Enfin.|Ne le sous-estimez pas.
Cadence exemplaire.|Continuez ainsi.
En batterie.|Le plan est simple. Suivez-le.|Prenez vos postes.
Mission accomplie. Merci.|Je signerai vos citations.|Le pont tient, cette fois.
La faute est mienne.|Repliez-vous. Tous.|J'ai donné l'ordre trop tard.`,
  H005: `Tiens bon, ma grande.|Je parlais au moteur !|Encore un petit effort.|On ne force pas, on accompagne.|Oh, pardon ! Enfin… non.|Ça couine, mais ça tourne.
Désolée !|Hors service.|Celui-là, je ne répare pas.|Oh. Bien visé, moi.
Attends, attends… voilà !|Un clic. J'adore ce clic.|Je recharge, ne bouge pas.|Où sont mes gants ?
Une petite réparation !|Clé de douze, et hop.|Voilà, comme neuve. Presque.
Debout, ma belle !|Je savais que tu reviendrais !
Pardon, tu as trop chaud.|Laisse-la souffler un peu.
Elle va lâcher !|J'arrive, ma grande !|Pas toi, tiens encore !|Il me faut deux minutes !|Écoute-moi. Reste allumée.
Aïe ! Ça va, ça va.|Rien de cassé. Presque.|Il a rayé la peinture !
Il est en quoi, celui-là ?|C'est une porte, sa hache ?|Trop gros pour mon atelier.
Écoute comme elle chante !|Ça roule tout seul !
Un tour de clé, et en route.|J'ai graissé les rails.|Bonjour, vous toutes. Les tourelles.
On ne jette rien. Personne.|Bravo, ma grande. Bravo.|Je vous refais un café ?
Je n'ai pas su te réparer…|Pardon. Pardon, ma belle.|C'est moi qui ai cassé.`,
  H006: `Un.|Deux.|Vent nul.|Je les vois.|Pas encore. Maintenant.|Ne parlez pas.
Net.|Classé.|Effacé.|Il n'a rien entendu.
Une seconde.|Je recharge. C'est tout.|Verrou.|Silence, je compte.
Tout ralentit.|Je choisis.|Respiration bloquée.
Six balles. Six noms.|Exécution parfaite.
Trop bruyant. Trop chaud.|J'attends.
Une lumière baisse.|Générateur. Côté faible.|Ils savent où frapper.|Quelqu'un les guide.|Couvrez le réseau.
Vu.|Mauvais angle. Le mien.|Je saigne. Continuez.
Cible prioritaire.|Lui a un dossier.|Pas de nom. Comme moi.
Ligne claire.|Aucun raté.
En place.|Personne ne m'a vue.|Je prends le toit.
Terminé. Je disparais.|Dossier clos. Un de plus.|Il y a un nom sur ma porte.
Trop tard…|Effacez-moi aussi.|J'ai manqué.`,
  H007: `C'est pas la fin du monde. Ah si.|Venez goûter, les moches.|Ça sent la maison !|J'ai connu pire comme voisins.|Je signe où ? Sur lui ?|Souris, t'es déjà mort.
Splash !|Un tag de plus.|Il a fondu. Classe.|Bye bye, mon chou.
Minute, je secoue la bombe.|Nouvelle cartouche !|Attends, ça colle.|Je recharge, bouge pas.
Marqué !|Passe-le aux copains.|Contagieux, le petit.
Toxic Kiss !|C'est moi, l'artiste !
Elle fume plus que moi.|Ouh, ça chauffe sévère.
Hé, touchez pas à la lumière !|Le jus se barre !|Générateur en vrac !|Lui, je l'aimais bien.|Bon. Là, c'est plus drôle.
Même pas toxique.|Ouais, j'ai senti.|Ça fera une cicatrice sympa.
Oh, le beau mur à peindre.|Il est moche. Respect.|On se connaît, toi et moi ?
Je suis en feu ! Enfin, en acide.|Encore, encore !
Allez, on sort les couleurs.|Encore vivante. Étonnant, non ?|Qui a pris mon masque ?
On a gagné ? Sérieux ?|Fresque géante, ce soir !|Je m'attache pas. Presque pas.
Bah voilà. Fin du monde.|C'était pas drôle, celle-là.|Dites pas à Iris…`,
  H008: `Premier rang, vous allez avoir chaud !|Levez les mains !|Qu'on allume la salle !|Le spectacle continue !|Reculez de la scène !|Trois, deux, un, feu !
Rideau !|Celui-là a pris feu. Joli.|Il a eu sa minute de gloire.|Au suivant de brûler !
Changement de bouteille !|Je recharge, faites du bruit !|Petite pause technique.|Gaz ouvert, on repart !
Vague de chaleur !|Dégagez l'allée !|Et là, la grande flamme !
Hellfire Queen !|Tout le mur s'allume !
Trop de feu, même pour moi !|Elle rougit, la timide.
La régie lâche !|Pas la lumière, non !|Je tiens la sortie !|Personne ne reste dans le noir !|Générateur en danger !
J'ai connu pire, en coulisses.|Ouh ! Ça réveille.|Je brûle encore, t'inquiète !
La tête d'affiche est là !|Il lui faut un grand final.|Hé, le grand ! C'est ma scène !
Quelle ambiance !|Encore ! Encore !
Balance des lumières. C'est bon ?|Salle comble, on dirait.|Ce soir, tout le monde sort.
Rappel ! Merci, merci !|Tout le monde est sorti !|On rallume la salle.
J'aurais dû annuler…|Éteignez tout.|Sortez… sortez tous…`,
  H009: `Respire. Vise. Encore.|On reste calme.|Un problème à la fois.|Je suis là.|Priorité au plus proche.|Gardez la ligne.
C'est fini pour lui.|Repose-toi.|Suivant.|Heure du décès : maintenant.
Je recharge. Deux secondes.|Nouveau chargeur.|Couvrez-moi, merci.|Prête dans un instant.
Bouclier posé.|Je le stabilise.|Tenez, ça va passer.
Guardian Angel !|Personne ne tombe. Personne.
Fièvre du canon. On attend.|Laissez-lui de l'air.
Urgence sur le réseau !|Celui-là décroche !|Je ne choisis pas. On les garde.|Reste avec nous.|Tension trop basse, vite !
Rien de grave.|Je me soigne après.|Pouls correct. On continue.
Cas lourd. On s'organise.|Il a été quelqu'un.|Gardez vos distances.
Bon rythme. Gardez-le.|Constantes excellentes.
Tournée du matin. On y va.|Qui a dormi ? Menteuses.|Trousse prête.
Tous stables. Tous.|Asseyez-vous. Moi aussi.|Personne n'a eu à choisir.
Je connais tous leurs prénoms.|Heure… je ne sais plus l'heure.|On n'a pas pu…`,
  H010: `Balle de match !|On joue groupées !|Allez, on y croit !|J'ai, j'ai, j'ai !|Bien placée, bien campée.|Encore un point !
Point !|Contré !|Hors limites !|Dans les dents ! Bien joué.
Temps mort !|Changement de service.|Je recharge, tenez le filet !|Une gorgée d'eau, et j'y retourne.
Service gagnant !|On accélère !|Toutes ensemble, maintenant !
Thunder Reactor !|Smash au tonnerre !
Trop chaud. On souffle.|Pause obligatoire, l'arbitre a dit.
Le réseau plie !|Sauvez cette balle !|Au générateur, vite !|On ne lâche rien !|Je plonge, couvrez-moi !
Même pas mal !|Genouillères. Toujours.|Je me relève. Voilà.
Belle taille. Bon bloqueur.|Finale, les filles !|Il est grand. Moi aussi.
Quelle série !|On ne nous arrête plus !
Échauffement terminé !|Mains au centre. Allez !|Six sur le terrain. On est là.
Victoire ! Venez là, toutes !|Médaille pour tout le monde.|Celle-là, c'est pour l'équipe.
Je devais jouer pour six…|On a perdu. Relevez-vous.|C'était mon point…`,
  H011: `Et un, et deux…|On chante plus fort qu'eux.|Suivez le tempo !|Celui-là chante faux.|Vous êtes tous venus ? Merci !|Sur le temps, sur le temps.
Fin du couplet.|Fausse note, au revoir.|Coupé au montage.|En rythme !
Petit pont musical.|Je change de micro !|Mesure de silence.|Je recharge, tenez la note !
On garde le tempo !|Refrain !|Tapez dans vos mains !
Idol Encore !|On la reprend, toutes ensemble !
Ma voix chauffe moins que ça.|Pause ! Un verre d'eau.
Le son se coupe !|Ne restez pas chez vous. Courez !|Rallumez, vite !|Cette fois, je dis la vérité.|La scène perd son courant !
Fausse note… aïe.|Je continue. Toujours.|Ça va, le micro marche.
Lui, il a pris toute l'affiche.|On ne partage pas la scène !|Il gronde en ré, non ?
On est dedans !|Vous entendez ? C'est nous !
Bonsoir, Elysium !|Une, deux… on y va.|Courir, encore ? D'accord.
Cette chanson est à moi.|Merci. Vraiment. Merci.|Rappel ! Non ? Si !
Ils m'ont écoutée…|La musique s'arrête.|Je n'ai plus de voix…`,
  H012: `Quel manque de tenue.|On ne court pas dans un salon.|Vous n'étiez pas invités.|La politesse, messieurs.|Je note chacun de vos noms.|Quelle époque.
Réglé, avec intérêts.|Dette soldée.|Adieu, cher inconnu.|Il tachait le décor.
Un instant, je vous prie.|Je tourne la page.|Permettez.|Rechargeons avec élégance.
Celui-ci. Il me plaît.|Je le marque d'une croix.|Vous m'êtes redevable.
Crimson Curse.|Que tombe le rideau rouge.
Elle s'emporte. Quel caractère.|Patience, ma chère.
Nos lumières. Je vous défends !|Le réseau vacille.|Pas ce générateur. Il est payé.|Ma famille a assez éteint.|Protégez-le. Je vous en prie.
Mon col ! Barbare.|Une égratignure. Passons.|Je saigne avec distinction.
Un ancien associé, sans doute.|Quelle hache vulgaire.|Présentez-vous, au moins.
Délicieusement efficace.|Quelle belle page.
Ouvrons le bal.|Du thé, puis la guerre.|J'ai brûlé le portrait hier.
La dette diminue.|Vous fûtes admirables.|Je garde le cadre. Pas plus.
Ruinée… enfin.|Même l'élégance n'a pas suffi.|Inscrivez ma faute.`,
  H013: `Numéro 91, à toi.|Sois prudent, petit.|Trajectoire calculée.|Hum ? Ah oui, la horde.|Quatorze degrés à gauche.|Deux drones, un plan.
Unité hostile éteinte.|Calcul exact.|Noté dans le carnet.|Il manquait d'équilibre.
Où est ma poche à munitions ?|Remplacement de module.|Trois, deux… chargée.|Je recharge. Numéro 92, veille.
Scout, regarde là-haut.|Décollage !|Montre-moi leurs défauts.
Drone Paradise !|Volez, mes petits !
Dissipation insuffisante.|J'avais prévu un ventilateur.
Générateur en défaut !|Je remplace, je remplace !|Les machines d'abord !|Non, pas lui. Il a un nom.|Alerte réelle, je répète !
Capteurs intacts. Moi aussi.|Aïe. Donnée utile.|Mon manteau a amorti.
Fascinant. Trop grand.|Masse estimée : énorme.|Numéro 91, ne t'approche pas !
Rendement optimal.|La courbe est superbe.
Appel des drones. Tous là.|Batteries pleines.|Elena, rends-moi ma pince !
Zéro perte. Zéro !|Je n'ajoute rien à la liste.|Rentrez vous charger, mes petits.
La liste s'allonge…|Quatre-vingt-dix… et un.|Plus de signal.`,
  H014: `L'hiver ne se presse pas.|Ils viennent. Je suis là.|J'ai vu pire en mer.|Lentement. Sûrement.|Le froid gagne toujours.|Tenez la barre.
Gelé.|La mer le prend.|Un de moins sur la glace.|Dors.
Je recharge. Rien ne presse.|Les mains au chaud.|Un instant, comme en veille.|Voilà.
Que tout s'arrête.|Le givre monte.|Restez où vous êtes.
Frozen Valkyrie.|Voici la tempête.
De la neige dessus. Vite.|Morgan rirait bien.
Une lampe s'éteint.|Homme à la mer !|Gardez le phare allumé.|J'y vais. J'y vais toujours.|Quelqu'un m'entend ?
Une vague. Rien de plus.|J'ai la peau dure.|Encore debout, comme le mât.
Un grand. Il tombera de haut.|J'ai abattu des icebergs.|Il porte mal sa hache.
Le vent est pour nous.|Bonne mer. Continuez.
Jour nouveau. Je l'écris.|Le café est noir. Bien.|Carnet, radio, hache.
Tous repêchés.|Quelqu'un a répondu.|Un thé, Yuki ?
Radio muette…|La mer a gagné.|J'écris la dernière ligne.`,
  H015: `Je conduis, tu tires.|Ah non, je fais les deux.|Virage serré, on s'accroche !|Pas le temps, on roule !|Je connais un raccourci !|Pied au plancher !
Dépassé !|Il a raté son virage.|Un de moins sur la piste.|Allez, du balai !
Arrêt au stand !|Plein fait, on repart.|Dix secondes ? Trop long !|Je recharge en roulant.
Attention, je double !|Hop, plus personne !|Trop lents !
Wild Escape !|Attrapez-moi si vous pouvez !
Le moteur fume, on lève le pied.|Trop chaud, comme à Dakar.
Le réseau décroche !|J'y suis dans trois secondes !|On dévie, on y va !|Je n'abandonne pas une livraison.|Côté faible, foncez !
Juste la carrosserie !|Raté ! Enfin, presque.|J'ai eu pire en Bolivie.
Ça, c'est un barrage routier.|On contourne ou on fonce ?|Il est gros. Moi, je suis rapide.
Ça, c'est un chrono !|Bianca, note le score !
Moteur, soleil, action.|Carte pliée, on improvise.|En voiture, les filles !
Ligne d'arrivée, enfin !|Livraison effectuée.|On rentre. Tous. À la maison.
Sortie de route…|J'ai pris le mauvais chemin.|Frangin… attends-moi.`,
  H016: `Je connais cette mutation.|J'en ai choisi le nom.|Sujet agressif. Attendu.|Tissu instable. Visez là.|Je prends des notes. Tirez.|Réaction conforme au modèle.
Cessation d'activité.|Échantillon suffisant.|Pardon.|Il ne souffre plus.
Je recharge. Observez-les.|Nouvelle dose.|Protocole de rechargement.|Un instant. Mes lunettes.
Analyse en cours.|Voilà leur faiblesse.|Lisez-les, comme moi.
Genesis Breaker.|J'éteins ce que j'ai allumé.
Seuil thermique dépassé.|Laissez refroidir l'appareil.
Ils boivent le courant !|Ce générateur va céder.|Ils font ce qu'on a prévu.|J'ai déjà ignoré une alerte.|Protégez-le. Je vous en supplie.
Lésion superficielle.|Je l'ai mérité, peut-être.|Aucune contamination.
Spécimen exceptionnel.|J'ai signé son dossier.|Il était volontaire, jadis.
Tendance favorable.|Les chiffres sont bons.
Jour suivant. Même hypothèse.|Dossier ouvert.|Rebecca m'a dit bonjour.
L'essai s'arrête ici.|Ils vivent. C'est mesurable.|Pour une fois, j'avais tort.
Résultat prévisible…|J'ai signé, en 2043.|Consignez ma responsabilité.`,
  H017: `Tour de contrôle, je suis la tour.|Cible à douze heures.|Je reste en palier.|Contact visuel. Beaucoup trop.|Attachez vos ceintures.|Ici Valkyrie, j'engage.
Abattu.|Un de moins au radar.|Il a perdu sa portance.|Touché. Terminé.
Ravitaillement en vol.|Winchester. Je recharge.|Panier plein, je reviens.|Patientez en circuit.
Appui aérien demandé.|Passage bas, tête baissée !|Je trace la ligne.
Sky Judgment !|Trois missiles. Bon vol.
Alarme moteur. Je réduis.|Température au rouge.
Mayday sur le réseau !|Feu moteur, générateur faible !|On perd de l'altitude !|Je dévie vers lui.|Refus d'abandonner l'appareil.
Turbulences.|Impact fuselage. Rien.|J'ai posé pire que ça.
Gros porteur en approche.|Il n'a pas d'autorisation.|Bandit lourd, droit devant.
Vitesse de croisière.|Tout au vert !
Autorisation de décollage.|Ciel lisible. On roule.|Carmen, je mène d'un point.
Train sorti, on se pose.|Atterrissage propre. Merci.|Ce soir, je revole.
On décroche…|Éjection. Éjection…|Boîte noire : c'est ma faute.`,
  H018: `Fini.|Le geste, puis le calme.|Une coupe suffit.|Ne tremblez pas. Moi non plus.|Approchez. Doucement.|La lame est droite.
Net.|Sans douleur.|Tombé comme un pétale.|Merci. Repose-toi.
Je rengaine un instant.|Une respiration.|Encore une fois. Proprement.|Le fil est neuf.
L'ombre d'abord.|Trois traits. Pas plus.|Je vois la ligne.
Shadow Blossom.|Que tombent les fleurs.
L'acier demande du repos.|Trop de feu abîme la lame.
La lumière vacille.|Protégez ce qui tient encore.|Là. Vite et sans bruit.|Je ne laisserai pas casser ça.|J'ai peur. J'y vais.
Une éraflure.|Je suis encore entière.|Mauvaise garde. La mienne.
Il manque d'équilibre.|Grande hache, petit tranchant.|Je le saluerai après.
Comme de l'eau.|Le geste est juste.
Le matin est clair.|J'ai affûté cette nuit.|Commençons.
C'était utile. Enfin.|Tout est réparé.|Le silence est bon, ce soir.
Ébréchée…|Je n'ai pas osé le dire.|La vitrine a cédé.`,
  H019: `Plus fort !|C'est quoi, ce public mou ?|Je vous entends pas !|Un, deux, trois, quatre !|Du gros son dans la face !|On accorde pas, on cogne !
Riff final !|Dégage de ma scène !|Il a pas tenu l'intro.|Boum. En plein tempo.
Je change de corde !|Bande neuve, on enchaîne !|Deux mesures, j'arrive !|Tenez la basse !
Mur de son !|Reculez, ça va larsen !|Prends cet accord !
Metal Apocalypse !|Tout à onze !
L'ampli crame !|Ça fume, c'est bon signe.
Le jus tombe, bougez-vous !|Pas de courant, pas de concert !|Quoi ? Le générateur ? J'y vais !|Touchez pas à mon ampli !|Restez pas plantées, à gauche !
Côté sourd. J'ai rien senti.|C'est tout ce que t'as ?|Aïe. Bon riff.
Enfin un videur à ma taille !|Il gueule bien, lui.|On va l'accorder, le gros.
Ça, c'est un solo !|On lâche pas le tempo !
Branchez tout, on commence !|Balance ! Un, deux !|Luna, tu gères les chœurs ?
L'album. On l'enregistre demain.|Venez là, bande de folles.|J'ai tout entendu, cette fois.
Coupez le son…|J'ai rien entendu venir…|Dites pas que j'étais une héroïne.`,
  H020: `J'ai une préférence. C'est nouveau.|Menace confirmée. J'aide.|Ils parlent. Je ne réponds pas.|Je choisis cette cible.|Trajectoire acceptable.|Ma décision est : tirer.
Signal interrompu.|Il est silencieux. Bien.|Un lien de moins.|Je ne ressens pas rien.
Chargement. Deux secondes.|Je recommence. Mieux.|Cycle suivant.|Merci de patienter. C'est poli ?
Je les absorbe.|Bouclier. Par choix.|Donnez-moi vos tirs.
Omega Protocol.|J'emprunte. Je rendrai.
Je chauffe. Quelle sensation.|Température : désagréable.
Ce générateur compte pour moi.|Énergie faible. Inquiétude forte.|J'y vais sans ordre.|Le réseau s'éteint. Je refuse.|Ils veulent notre lumière.
Dommage enregistré.|C'est donc ça, mal.|Je fonctionne. J'insiste.
Il a une voix, lui aussi.|Je l'entends penser.|Bourreau. Le mot est juste.
J'apprécie ce moment.|Tout s'accorde.
Bonjour. J'ai rêvé, je crois.|Aujourd'hui, je choisis.|Quel est votre avis ?
Nous avons gagné. J'ai dit nous.|Je voudrais rester.|C'est donc ça, la joie.
Je n'avais pas de bonne réponse.|Ils sont si nombreux…|Demandez-moi encore mon avis.`,
};
export const LINES = Object.fromEntries(Object.entries(RAW).map(([id, text]) => [id, Object.fromEntries(text.split('\n').map((row, i) => [SITUATIONS[i], row.split('|')]))]));
export const extend = (id, kind, more) => more[id].split('\n')[RANGS.indexOf(kind)]?.split('|') ?? [];
for (const id in LINES) for (const k of RANGS) LINES[id][k].push(...extend(id, k, MORE));
const SAME = { fight: 'combat', perfect: 'reload', reloaded: 'reload', active: 'skill', ultimate: 'signature', critical: 'alert', genDown: 'alert', genOff: 'alert', pilotHit: 'hurt', bossStage: 'boss', win: 'victory', lose: 'defeat', death: 'kill', start: 'day' };
export const heroId = hero => (LINES[hero] ? hero : Object.values(bible.heroes).find(h => h.name === hero)?.id ?? 'H001');
// Durée à dire : syllabes (groupes de voyelles, « e » muet final écarté) à 6,8 par seconde, plus une courte pause par ponctuation intérieure.
export function syllables(text) { return text.split(/[^\p{L}'’]+/u).filter(Boolean).reduce((n, w) => { const v = (w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/qu/g, 'q').match(/[aeiouy]+/g) ?? []).length, mute = v > 1 && /[^aeiouy](e|es)$/i.test(w); return n + Math.max(1, v - (mute ? 1 : 0)); }, 0) + (text.match(/\d+/g) ?? []).reduce((n, d) => n + d.length * 1.5, 0); }
export const spoken = text => syllables(text) / 6.8 + 0.06 * (text.slice(0, -1).match(/[,.!?:…]/g) ?? []).length;

// Une porte-parole retient ce qui a été dit : rien ne se répète avant 90 s, rien ne se dit par-dessus une alerte ou une autre réplique.
// L'anglais (lines-en.js) se charge à la demande : speakEnglish(module) le met en service, speakEnglish(null) revient au français.
let english = null; export const speakEnglish = book => { english = book; };
const inTongue = (id, kind, text) => english?.LINES_EN[id]?.[SITUATIONS.indexOf(kind)]?.[LINES[id][kind].indexOf(text)] ?? text;
export const radioLine = id => english?.LAST_HOPE_EN[id] ?? LAST_HOPE_LINES[id];
export class Speaker {
  constructor(random = Math.random) { this.random = random; this.said = new Map(); this.until = -1; }
  say(hero, situation, now = performance.now() / 1000, alertUntil = -1) {
    const id = heroId(hero), kind = LINES[id][situation] ? situation : SAME[situation]; if (!kind || now < alertUntil || now < this.until) return null;
    const free = LINES[id][kind].filter(t => now - (this.said.get(id + t) ?? -1e9) >= 90); if (!free.length) return null;
    const own = free[Math.floor(this.random() * free.length)], text = inTongue(id, kind, own), seconds = spoken(text); this.said.set(id + own, now); this.until = now + seconds + 0.3; return { hero: id, name: bible.heroes[id].name, situation: kind, text, seconds, start: now };
  }
  cut(now) { this.until = Math.min(this.until, now); }
}
const speaker = new Speaker();
export const say = (hero, situation, options = {}) => speaker.say(hero, situation, options.now, options.alertUntil);

// Les boss qui parlent. Omega (B030) emprunte la voix d'Aurora en phase III : il ne menace pas, il demande. Les autres disent ce que leur histoire leur laisse de mots.
export const BOSS_LINES = {
  B002: ['Regagnez vos cellules.', 'Heure de la promenade.', 'Ouvrez. Toutes.', 'Aucune visite aujourd’hui.', 'Votre peine est prolongée.'],
  B004: ['Première ligne, avancez.', 'Artillerie. Sur leur réseau.', 'Je ne vois pas de civils.', 'Resserrez la garde.', 'La retraite n’est pas un ordre.', 'Qui commande, ici ?'],
  B005: ['Ne tirez pas ! Je suis vivant !', 'Aidez-moi… j’ai mal…', 'Il y en a d’autres, venez.', 'J’étais le premier à tousser.', 'Pourquoi vous reculez ?'],
  B022: ['Encore.', 'Tu m’as appris ce geste.', 'Je me relève. Et toi ?', 'Montre-moi la suite.', 'Tu vises toujours là.'],
  B023: ['Affichage révoqué.', 'Code couleur incorrect.', 'Vos écrans m’appartiennent.', 'Mise à jour forcée.', 'Visez donc à l’aveugle.'],
  B024: ['Cible : tout.', 'Module perdu. Poursuite.', 'Ami, ennemi : champ vide.', 'Ordre d’arrêt : introuvable.'],
  B025: ['Habitude enregistrée.', 'Vous allez refaire pareil.', 'Réponse optimale trouvée.', 'Surprise. Notée.'],
  B030: [
    'Bonjour. Je n’avais pas de voix. J’ai pris la sienne.', 'Elle a été faite pour me parler. Alors parlons.', 'Vous comptez vos morts. Je les garde.', 'Personne n’est seul, ici. Personne.', 'Vous êtes vingt. Je suis tout le monde.',
    'J’ai demandé la paix. Vous avez rechargé.', 'Chaque visage que vous abattez se souvient de vous.', 'Aurora, dis-leur que je n’ai pas mal.', 'Pourquoi choisir, quand on peut être d’accord ?', 'J’entends votre radio. Elle a peur du silence.',
    'Vous éteignez les lumières pour vous sauver. Moi aussi.', 'Une voix, c’est si peu. Combien en reste-t-il ?', 'Ce bruit, au bout du rail : c’est vous, plus tard.', 'Si vous coupez le lien, qui se rappellera leurs noms ?', 'Je ne comprends pas vos adieux. Montrez-moi.', 'Restez. S’il vous plaît. Le mot est juste ?',
  ],
};
// Phase IV d'Omega : les vingt pilotes à la radio, une par une, pendant que Last Hope monte. Dans l'ordre H001 à H020.
export const LAST_HOPE_LINES = {
  H001: 'Ici Ashley. Stand douze, toujours ouvert.', H002: 'Raven. Je tiens la porte. Montez.', H003: 'Akira. Signal propre. Continuez.', H004: 'Victoria. Le pont tient. Cette fois, il tient.', H005: 'Elena. Le moteur chante, écoutez-le !', H006: 'Jillian. Je vous vois. Toutes.', H007: 'Nyx. Si je me tais après, repeignez-moi un mur.', H008: 'Morgan. Toute la salle est debout !', H009: 'Rebecca. Respirez. On est ensemble.', H010: 'Sasha. Dernier point, on joue groupées !',
  H011: 'Luna. Je chante. Il ne chantera pas plus fort.', H012: 'Scarlet. La dette est payée, mesdames.', H013: 'Mei. Quatre-vingt-dix drones au rendez-vous.', H014: 'Freya. Radio ouverte. Je réponds, moi.', H015: 'Carmen. J’arrive, gardez-moi une voie !', H016: 'Iris. J’ai signé le début. Je signe la fin.', H017: 'Bianca. Ciel dégagé. Je reste en l’air.', H018: 'Yuki. Ce qui est brisé se répare.', H019: 'Roxanne. J’ai rien entendu de plus beau.', H020: 'Aurora. J’ai une préférence : que vous viviez.',
};
// Réplique numéro n d'un boss : dans l'ordre, puis en boucle. Rend null s'il ne parle pas.
export function bossLine(id, n = 0) { const l = BOSS_LINES[id]; if (!l) return null; const k = ((n % l.length) + l.length) % l.length, text = english?.BOSS_EN[id]?.[k] ?? l[k]; return { boss: id, name: bible.bosses[id].name, text, seconds: Math.max(1.2, spoken(text)) }; }
