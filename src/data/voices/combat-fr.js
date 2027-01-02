// Suite des répliques de combat (src/audio/lines.js en tient le début). Onze rangs par héroïne, dans l'ordre de RANGS ; moins de 1,8 s à dire chacune.
// Ajoutées à la fin de chaque situation : l'anglais (combat-en.js) suit le même ordre.
export const RANGS = ['combat', 'kill', 'hurt', 'boss', 'combo', 'reload', 'skill', 'signature', 'alert', 'victory', 'defeat'];
export const MORE = {
  H001: `La maison offre la rafale.|Par ici la sortie !|Admirez la finition.|On touche avec les yeux !|Édition limitée, servez-vous.|Je les vois tous. Super.|Rose sur tout le quai !|Un pas de plus, c'est payant.
Emballé.|Rupture de stock.|Au revoir, monsieur.|Sans retour possible.
Ça pique. On continue.|Mes lunettes ! Ouf, non.
Celui-là, je ne le vends pas.
Qui compte ? Moi, j'ai perdu.|Ça, c'est une démo !
Chargeur assorti.|Je fais les présentations.|Un instant, je me recoiffe.|Clic. J'adore ce bruit.|La suite arrive.|Pause beauté.|Ne quittez pas.|Voilà, comme en salon.|Trois gestes, sans regarder.|Elle a faim, la petite.|Rien dans les mains… si.
Deux secondes gratuites !|On monte le son !|La version longue.|Personne ne cligne.|Regarde ça, Raven.|Le clou du spectacle.|J'accélère, sans rature.
Tout doit disparaître !|Lumière rose, s'il vous plaît.|Trente balles, trente noms.
Il clignote ! Il clignote !|Plus de blague. On tient.|Ils sont sur le courant !|Celui de gauche, vite !|Je connais ce silence.|Il me faut du monde là-bas.|Laissez-lui la lumière.|Restez derrière la ligne !|Il va lâcher. Pas moi.|Réparez-le, je couvre !|Pas le noir. Pas encore.|On ne ferme pas ce stand.|Quelqu'un ? N'importe qui ?|J'arrive, tiens la pose !|Trop près. Beaucoup trop.
Merci d'être venus.|Et la lumière tient !|Raven, dis un chiffre.|Personne ne manque. Personne.|Rideau. Le bon, cette fois.|Je peux m'asseoir ?|On a fait ça bien.|Les visiteurs sont saufs.|Je garde une douille.|Quelqu'un a du café ?|Je n'ai pas eu peur. Un peu.|On rouvre demain.
J'avais promis…|Comptez encore. Encore.|C'est trop calme.|Le stand est vide.|Dites-moi leurs noms.|Ce n'était pas drôle.|Je recommence demain.`,
  H002: `Je bloque le passage.|Venez par ici. Par moi.|Restez groupées.|Pas ce soir.|Je les ai tous vus.|Le rail est à nous.|Tir bas. Tir sûr.|Ils avancent. Moi aussi.
Couché.|Compté.|Suivant.|Il est tombé en ordre.
La plaque a tenu.|Regardez devant. Pas moi.
Je connais ce genre-là.
Ils reculent. On avance.|Bonne cadence. Gardez-la.
Fermé. Chargé.|Ça vient.|Je suis à sec. Une seconde.|Percuteur propre.|Rien ne bouge. Je recharge.|Nouvelle boîte.|Lourde. C'est bon signe.|Gardez ma gauche.|Sans hâte.|C'est prêt.|Encore de quoi faire.
Sur moi. Tout sur moi.|Quatre secondes. C'est long.|Le mur ne parle pas.|Tenez-vous derrière.|Je ferme la porte.|Rien ne m'attrape.|Poussez. Pour voir.
Pour les six.|Leurs plaques ne comptent plus.|Tout droit, à travers.
Il faiblit. Je m'en charge.|Cette fois, j'ai l'ordre. Le mien.|On ne recule pas de lui.|À droite. Maintenant.|Je le vois. Tenez.|Encore dix secondes.|Personne ne sort du rang.|La lumière baisse. Serrez.|Il est à moi, celui-là.|Couvrez l'équipe qui répare.|Pas une deuxième fois.|Ils veulent passer. Non.|Reste allumé.|Derrière moi, le générateur.|Je prends sa place.
Je recompte. Par plaisir.|Vingt. J'ai bien dit vingt.|Ouvrez la porte. Ils rentrent.|Ashley, tu peux parler.|Le quai est sûr.|Personne à porter, ce soir.|Vous avez bien tenu.|Je reste jusqu'au dernier.|Rangez vos armes. Doucement.|Il reste du café ?|C'est fini. Je crois.|Je m'inclus dans le compte.
Je tiens encore…|Ne m'attendez pas.|Prenez le wagon. Partez.|Le compte est faux.|Encore une porte de trop.|J'ai obéi trop tard.|Laissez-moi les noms.`,
  H003: `Requête refusée.|Je ferme les ports.|Signature connue. Bloquée.|Boucle de tir : active.|Ils arrivent par lots.|Erreur 404 : cerveau.|Débit entrant trop élevé.|J'ai un script pour ça.
Session expirée.|Compte fermé.|Fin de fichier.|Nettoyé.
Pare-feu percé. Réparable.|Ping. Ça fait mal, un ping.
Il a des droits d'admin ?
Zéro perte de paquets !|Performances absurdes. Je garde.
Mémoire vidée.|Barre de progression… hop.|Je monte le nouveau volume.|Cache chaud.|Patientez : trois, deux…|Pas d'écran bleu. Bien.|Rechargement différentiel.|Je swappe.|Retour en ligne.|C'était dans le tampon.|Service rétabli.
Refroidissement forcé !|J'injecte.|Exécution en priorité.|Un petit raccourci clavier.|Courant propre, partout.|Je purge et je repars.|Deux ventilos et du culot.
Garantie annulée !|On dépasse les specs !|Tout le néon, maintenant.
Nœud à vingt pour cent !|Il ne répond plus au ping.|Alerte. Une vraie. Écoutez-la.|Je l'envoie à tout le monde.|Redondance zéro ! Bougez !|Ils drainent la ligne.|Pas de sauvegarde pour lui.|Ça va couper dans dix secondes.|Je ne garde plus ça pour moi.|Priorité rouge, à gauche !|Le réseau boite.|Débranchez-les de lui !|Courbe en chute. Aidez-moi.|Il me faut une main humaine.|J'aurais dû prévenir avant.
Commit, push, dodo.|Tout est en ligne. Tout.|Aurora, tu valides ?|Les journaux sont propres.|J'ai pleuré ? Non. Condensation.|Statistiquement improbable. Super.|Sauvegarde. Deux fois.|Aucune erreur critique.|Le pire scénario n'a pas tourné.|Café. Noir. Intraveineux.|On a réparé quelque chose.|J'écris la note de version.
Trop de latence. La mienne.|Je l'avais modélisé…|Trois mois trop tard.|Restaurez-les. S'il vous plaît.|Erreur non récupérable.|Écran noir.|On relance. Il faut relancer.`,
  H004: `Barrage, secteur nord.|Alignez, puis tirez.|Leur formation est lamentable.|Tenez la cadence.|Une salve. Une seule.|Ils manœuvrent. Mal.|Angle deux, feu !|Le terrain nous appartient.
Rayé des effectifs.|Pièce neutralisée.|Bon tir.|Objectif suivant.
J'ai vu pire à l'exercice.|Rien qui excuse un recul.
Artillerie lourde. Enfin.
Voilà une batterie.|Discipline de feu parfaite.
Obus engagé.|Écouvillonnez.|Chargement réglementaire.|Trois temps. Pas quatre.|Fermez la culasse.|Pièce prête.|Un silence calculé.|Prochaine salve sous peu.|On compte ses obus.|Rien ne presse. Tout est réglé.|Bande suivante, je vous prie.
Tous sur ce point.|Désignée. Abattez-la.|Écoutez ma voix.|Un ordre clair suffit.|Feu croisé, maintenant.|Je prends la responsabilité.|Exécution immédiate.
Couvrez vos oreilles.|Pont dégagé ? Alors feu.|Cinq coups pour l'honneur.
Il plie. Renforcez-le !|Aucun repli n'est autorisé.|Qui couvre ce secteur ?|Redéployez à gauche.|J'ai déjà signé une perte. Assez.|Tenez jusqu'au dernier obus.|Vérifiez qu'il n'y a personne !|Générateur en péril. À vous.|La ligne se rompt. Colmatez.|Le génie, sur le réseau !|Je ne tirerai pas dessus.|Position critique. J'y vais.|Serrez les rangs autour.|Vite. Et proprement.|Ils ont trouvé la faille.
Rompez. Et dormez.|Je recommande chacune de vous.|Zéro perte au rapport.|Bianca, vous aviez raison.|Le drapeau restera levé.|C'était du beau travail.|Cessez le feu. Respirez.|Thé pour la batterie.|Notez l'heure. Et vos noms.|Le pont est ouvert.|Personne à écrire ce soir.|Vous m'avez fait honneur.
Je signerai le rapport.|Les ordres étaient mauvais.|Mettez-moi en première ligne.|Encore un pont…|Rappelez les vivants.|Aucune excuse. Aucune.|On reprendra ce terrain.`,
  H005: `Doucement sur la gâchette !|Elle aime qu'on la guide.|Pas sur le rail tout propre !|Ça passe, ça passe… oui !|Attention aux doigts !|On n'abîme rien, d'accord ?|Encore trois tours de vis.|Ça vibre comme il faut.
Pièce défectueuse.|Oh là là. En morceaux.|Hop, au tri.|Pardon, monsieur !
Ouille. C'est du tôle, ça va.|Mon bleu de travail !
Il lui manque un boulon, non ?
Ça tourne rond !|Écoute-moi ce moteur !
J'ai de la graisse partout.|Le ressort, le verrou, voilà.|Oups. Dans l'autre sens.|Bois un coup, ma belle.|C'est emboîté !|Juste une goutte d'huile.|Ne t'inquiète pas, j'arrive.|On remet du charbon !|Ça accroche… ça y est.|Mains propres, chargeur propre.|Clac ! Celui-là, il est beau.
On resserre tout ça !|Rustine magique !|Tiens, un pansement pour toi.|Je connais ce bruit. Hop !|Bouge pas, je soude.|Trois coups de clé, au chaud.|Voilà qui va mieux.
Tout le monde se rallume !|Allez, respire, ma grande !|Rien n'est jamais fichu !
Elle fume ! Elle fume noir !|Il boîte, celui de droite !|Laissez-moi passer, j'ai la clé !|Ce bruit-là, je le déteste.|Tiens le coup, je t'en prie !|Le câble est à nu !|Pas de casse ! Pas de casse !|Écartez-les, je répare !|Elle a encore du cœur !|La courroie va sauter !|C'est ma faute, j'aurais dû voir.|Vite, une pince, un fil !|Elle m'appelle, je l'entends !|Il s'éteint, il s'éteint !|Je te lâche pas.
Toutes parfaites. Les tourelles aussi.|On graisse, puis on mange.|Tout le monde roule encore !|Mei, viens voir ça !|Pas une pièce de perdue.|Je vais dormir sous le wagon.|Elle a tenu, ma soudure !|Il y a de la tarte. Je crois.|Merci, ma belle. Repose-toi.|Oh, je pleure sur le moteur.|On a tous nos boulons.|Demain, vidange générale !
Je peux réparer. Laissez-moi…|Elle a froid, maintenant.|Mes mains n'ont pas suffi.|Il restait une vis…|Ne la jetez pas.|Je ramasse tout. Tout.|Je referai mieux. Promis.`,
  H006: `Trois mètres à droite.|Respire. Presse.|Il est seul. Plus maintenant.|Toit. Fenêtre. Ruelle.|Laissez-le approcher.|Un battement sur deux.|Celui du milieu.|Ils se répètent.
Sans bruit.|Fermé.|Au suivant.|Rien à signaler.
Repérée.|Peu profond.
Je cherche le joint.
Régulier.|Ne me dérangez pas.
Culasse.|Prêt.|Changé.|J'écoute, en attendant.|Six de plus.|Sans lever les yeux.|Froid. Bien.|Douille gardée.|Encore une.|Voilà.|Attendez-moi.
Plus un son.|Je n'en vois qu'un.|Lentement. Très.|Là, le défaut.|Deux battements.|Le monde attend.|Focale.
Personne ne bouge.|Je les ai tous choisis.|Dossiers clos. Ensemble.
Il baisse. À gauche.|Trop près du courant.|Je le couvre d'ici.|Quelqu'un doit y aller.|Pas de noir. J'y ai vécu.|Dix secondes.|Visez ceux du bord.|C'était prévu. Par qui ?|Le générateur clignote.|Ils ignorent le reste.|Ne le perdez pas de vue.|Mauvais signe.|Je peux en prendre quatre.|Le cinquième est à vous.|Tenez-le allumé.
Je reste un peu, finalement.|Personne ne manque. J'ai regardé.|Toit dégagé.|On m'a attendue. Curieux.|Je peux dire mon nom.|C'était propre.|Yuki. Fléchettes ?|Je redescends.|La nuit est calme.|Mon dossier dit : présente.|Rangez les jumelles.|Bien joué. Vous toutes.
Le vent a tourné.|J'avais l'angle…|Personne n'a rien vu.|Un de trop.|Je les avais comptés.|Gardez mon nom.|Ombre. Encore.`,
  H007: `J'mets du vert partout.|Pas touche à mon mur !|T'as une tache, là. Et là.|File d'attente, les pourris !|Ça mousse, c'est normal.|On repeint la rue !|J'suis allergique à vous.|Allez, un petit bain !
Dissous.|Effet pastel.|Il dégouline. Joli.|Ciao.
Aïe ! J'l'aimais, ce bras.|C'est rien. Ça brille, c'est tout.
Faudra trois bombes, pour lui.
J'arrête quand je veux !|Contagion générale !
La buse est bouchée. Voilà.|Vert ou vert ? Vert.|Secoue, secoue…|J'en ai plein les bottes.|Bidon neuf !|Une goutte par terre, tant pis.|Pause clope. Sans clope.|C'est reparti, mon kiki.|Fermez les yeux, ça gicle.|Deux secondes, l'artiste bosse.|Ça sent bon le solvant.
Toi, t'es mon préféré.|Une croix sur le nez !|Fais tourner !|J'te marque, t'es à moi.|Petit cadeau qui colle.|Attrape !|Et ça, c'est pour la fuite.
Bisous, bisous !|Tout le quartier en vert !|C'est ma plus belle pièce !
Oh non. Pas le clignotant.|J'déconne plus, venez !|Il va s'éteindre, le bougre !|J'veux pas du noir, moi.|Poussez-vous, j'y vais !|Il tousse, votre générateur !|Faut l'aider, le petit père.|Ils lui sucent le jus !|À droite, bande d'escargots !|Lâche pas, vieux machin !|J'ai dormi contre lui, hier.|Trois sur la lumière !|Qui répare ? Pas moi. Qui ?|Ça sent le roussi, pour de vrai.|Tiens bon, j'arrive, je cours !
Encore là, bande de moches !|J'ai rien pris. Ça brille normal.|On tague l'heure sur le mur.|J'vous aime. J'ai rien dit.|Qui fait les crêpes ?|Iris, range ta seringue.|Même pas crevée ! Si. Un peu.|J'signe en bas à droite.|C'était dégueu. On refait ?|Le mur a survécu !|Tout le monde est moche et vivant.|Bon. J'reste une nuit de plus.
Zut. J'avais des projets.|La peinture coule…|J'm'étais attachée, en plus.|Repeignez par-dessus.|J'ai plus de vert…|C'est moi la fuite, cette fois.|Allumez un truc. N'importe quoi.`,
  H008: `Première partie, tout le monde debout !|Gauche de la salle, ça chauffe ?|Attention, je balaie !|On ne pousse pas devant !|Plus haut, la flamme !|Vous en voulez encore ?|Le final est loin, tenez bon !|Ça sent le spectacle !
Applaudissez-le !|Cuit.|Sortie de scène.|Bouquet final pour lui.
Pas les cheveux ! Ouf.|J'ai la peau ignifugée.
Il lui faut un pyro. Moi.
La salle est en feu ! Façon de parler !|Refrain ! On reprend !
Changement de décor !|Le gaz, la vanne, voilà !|Un petit solo de batterie ?|Je reviens, ne bougez pas !|Allumage… et allumage !|Nouvelle recharge, nouveau numéro.|Tuyau vérifié. Deux fois.|Freya, souffle dessus !|Dix secondes d'entracte !|Bouteille pleine, cœur aussi.|Le rideau remonte !
Poussez-vous, ça gonfle !|Vous la sentez, celle-là ?|Ola de feu !|J'ouvre les vannes !|Tout l'allée centrale !|Et une rangée de moins !|Regardez-moi ce rouge.
Le grand final, c'est maintenant !|Que tout brûle, sauf nous !|Pleins feux !
La scène s'éteint, vite !|Personne ne panique ! Avancez !|Une panne en plein show, non !|J'ai déjà tenu une porte. Je sais faire.|Il faiblit, faites-lui de la place !|Tous sur l'éclairage !|À la sortie de gauche !|Pas un de plus dans le noir.|Le groupe électrogène, il craque !|Retenez-les, je l'arrose de feu !|Les issues ! Gardez les issues !|Il me le faut allumé !|Trois minutes, donnez-moi trois minutes !|On n'annule pas. On protège.|Celui-là, c'est ma poursuite !
Lumières, s'il vous plaît. Merci.|Pas une brûlure. Pas une !|On a joué jusqu'au bout !|Venez saluer, toutes !|J'entends la salle. Elle respire.|Bière pour tout le monde ! Ou soupe !|Un jour, je rejoue. Un vrai soir.|Freya ! Tu peux éteindre !|Merci la technique !|Quel public difficile.|Je garde le ticket.|Tout le monde a retrouvé son manteau ?
J'ai tenu la porte. Pas assez.|Rallumez la salle, je dois voir.|Plus de gaz. Plus rien.|Le concert de trop…|Remboursez-les. Tous.|Que quelqu'un compte la salle.|On remontera la scène. Demain.`,
  H009: `Doucement. Précisément.|Celui-ci d'abord.|Gardez les mains stables.|On trie, on traite.|Je vois tout le monde.|Rien d'héroïque. Du net.|Restez hydratées.|Ça va aller. Tirez.
Apaisé.|C'est terminé, monsieur.|Lit libéré.|Voilà. Doucement.
Compresse. Plus tard.|Je sens mes doigts. Bon signe.
Où a-t-il mal ? On vise là.
Pouls régulier. Continuez.|Vous tenez toutes le rythme.
Champ stérile, une seconde.|Je change la poche.|Ne me parlez pas encore.|Trois gestes, dans l'ordre.|Matériel propre.|Prochaine dose, prête.|Main gauche, main droite. Voilà.|Quelqu'un surveille l'entrée ?|Je suis à vous.|Courte pause. Très courte.|Vérifié deux fois.
Je le couvre. Respirez.|Pression maintenue.|Un pansement solide.|Pas de perte aujourd'hui.|Restez dessous.|Vous êtes protégés.|Tenez-moi la main. Façon de parler.
Je les garde tous !|Aucun étage n'est abandonné !|Tout le monde respire avec moi !
Il décompense ! Vite !|Réanimation, à gauche !|Je perds son pouls.|Qui est disponible ? Vous. Allez.|On ne débranche personne.|Appuyez là. Plus fort.|Tension à vingt, et ça baisse.|Dégagez l'accès !|Il a besoin de nous maintenant.|Pas de panique. De la vitesse.|Deux urgences. On fait les deux.|Restez éveillé, restez éveillé…|Celui de droite ne tiendra pas.|Ne le laissez pas seul.|J'ai besoin de mains !
Pansements, soupe, sommeil.|Je raye zéro nom.|Sasha, d'accord. Je m'assois.|Vous avez toutes bonne mine.|Fin de garde. Vraiment ?|Montrez-moi vos mains.|C'est ça, une bonne nuit.|Personne ne saigne ? Personne.|J'ai le droit d'être contente.|Ils rentrent tous sur leurs pieds.|Ouvrez une fenêtre. Il fait beau.|Prochaine visite : demain. Tard.
Tous les étages. Il fallait tous…|Je n'ai pas dormi. J'aurais dû.|Paul. Inès. Marthe. Karim…|Laissez-moi encore essayer.|J'ai encore choisi.|Couvrez-les. S'il vous plaît.|On respire. On recommence.`,
  H010: `Bougez vos pieds !|Haut les mains, on contre !|Placement ! Placement !|Je monte au filet !|Regardez la balle, pas la foule.|Service, réception, smash !|Allez les filles, on pousse !|Personne ne regarde le score !
Ace !|Au fond du terrain !|Et un point !|Il n'a pas suivi.
Ça réveille les quadriceps !|J'ai joué avec pire.
On l'a à l'endurance.
Quel échange, quel échange !|Encore dix ! Tenez !
Remplacement !|Serviette, gourde, on repart.|Couvrez ma zone !|Nouvelle balle.|Trois respirations. Allez.|Bras souples, main ferme.|Je me replace.|Deux secondes de récup.|C'est rentré !|On remet la pression !|Prête au service !
Boost ! On y va !|Tout dans les jambes !|Je lance, vous suivez !|Plus vite, plus haut !|On relance la machine !|Montée de régime !|Prenez mon énergie !
Pour mes cinq !|Balle au ciel, et boum !|Tout le stade debout !
Elle tombe, elle tombe !|Gauche ! Gauche ! Gauche !|Un joueur à terre ! Aidez-le !|Ne baissez pas les bras !|On ne perd pas ce set !|Je reste. Cette fois, je reste.|Double contact sur le courant !|Il faut une passeuse là-bas !|Il est essoufflé, votre générateur !|Bloquez-les au filet !|Dernière balle, tout le monde !|Défendez ! Défendez !|J'y vais en plongeant !|Ça se rattrape ! Allez !|Zone rouge ! Zone rouge !
Étirements ! Oui, maintenant !|On serre toutes les mains.|Je l'ai pas gagné seule !|Tapez là ! Et là !|Douche, pâtes, dodo.|Elles auraient adoré ce match.|Rebecca, assise ! C'est l'ordre !|Regardez-vous. Des championnes.|Luna, tu as couru ! J'ai vu !|Pas de blessée ! Parfait !|Le trophée, c'est vous.|Demain, repos. Enfin… étirements.
Mes jambes n'ont pas suivi.|C'est moi qui ai raté.|On méritait mieux. Vous surtout.|Relevez-moi. S'il vous plaît.|Il manquait quelqu'un au bloc.|J'étais restée pour ça…|Revanche. Il y aura une revanche.`,
  H011: `Premier couplet, feu !|Pas devant la scène !|Quatre temps, quatre tirs.|Vous n'avez pas de billet !|On module ! Plus haut !|Vos pas sont à contretemps.|Je les entends venir en mi.|Le micro dans une main, hop.
Silence dans la salle.|Decrescendo.|Fin de carrière.|Il a perdu le fil.
Ouille. En rythme, ouille.|La chorégraphie change !
Il lui faut un orchestre.
Tout le monde chante !|Ça groove, ça groove !
Un soupir. En musique.|Page suivante de la partition.|Un, deux, clic.|Je reprends mon souffle.|Point d'orgue…|Accordée !|Balance terminée.|C'est la transition.|Deux mesures à vide.|Reprise au refrain !|Chut… voilà. Fort !
Écoutez la basse !|Plus vite, le métronome !|Ce morceau-là guérit.|Tous sur le même temps !|À vous, le chœur !|La, la… maintenant !|On accélère d'un cran.
La mienne, pas la leur !|Encore plus fort, Roxanne !|Tout Elysium au refrain !
Le son baisse, faites vite !|Je vois la lampe trembler !|Sortez de là, vraiment !|Écoutez-moi : au générateur !|Pas de silence, pas encore.|Il joue faux, il va casser !|Je crie juste, pour une fois.|À droite de la scène !|Le courant s'essouffle !|Ne me laissez pas chanter dans le noir.|Quelqu'un, un câble ! Vite !|Cette annonce-là est vraie !|Ils débranchent tout !|Tenez encore un refrain !|J'ai peur et je chante. Allez !
Je l'écris ce soir.|Vous étiez dans le tempo !|Pas de playback. Du vrai.|J'ai couru ? J'ai couru !|Merci d'être restés debout.|Le micro peut dormir.|Écoutez… plus rien. C'est beau.|Une chanson par personne sauvée.|Roxanne, tu as entendu ?|Je signe les plâtres !|Applaudissez-vous.|J'ai dit la vérité, et ça a marché.
Je leur avais dit de venir…|Plus personne ne chante.|Rendez-moi le son.|C'était en mineur, depuis le début.|Restez chez vous. C'est ce que j'avais dit.|Une dernière note. Tenez-la.|Je réécrirai la fin.`,
  H012: `Reculez, je vous prie.|Vous marchez sur mon tapis.|Chapitre premier : vous mourez.|Quelle écriture brouillonne.|Un peu de tenue, là-bas !|Je n'élève jamais la voix. Je tire.|Votre carton d'invitation ?|Ils manquent d'éducation.
Fin du chapitre.|Mes hommages.|Relié plein cuir.|Quel soulagement.
On ne touche pas à la soie.|Impoli, et maladroit.
Il sort d'un mauvais roman.
Je suis en verve.|Un vrai page-turner.
Le marque-page, et voilà.|Une cartouche par ligne.|Patientez au salon.|Ma main ne tremble pas.|Tome deux.|Je vous fais attendre. Exprès.|Tout vient à point.|Encre fraîche.|L'art de la pause.|Qu'on ne me presse pas.|Fermoir d'argent. Clic.
Votre nom est sur ma liste.|Rouge. Cela vous va bien.|Soulignez celui-là.|J'annote.|Une dédicace, pour vous.|Croix rouge en marge.|Il paiera pour les autres.
La dette arrive à échéance.|Que l'on solde les comptes.|Dernier chapitre, messieurs.
On l'éteint ! Je m'y oppose.|Vite, avant la dernière page.|Je paierai. Mais sauvez-le.|C'est ma responsabilité. La mienne.|Il chancelle, à gauche.|Pas un de plus sur ma conscience.|Qu'on lui porte secours !|Le lustre tremble. Mauvais présage.|Raven, je vous le demande.|Cette lumière vaut mon manoir.|Ils y touchent. Quelle horreur.|Hâtez-vous, sans courir.|Je perds mon calme. Notez-le.|Le courant s'en va. Rappelez-le !|J'irai moi-même. En talons.
Champagne. Ou ce qui y ressemble.|Un chapitre sans deuil. Rare.|J'enlève mes gants. Enfin.|Raven m'a saluée. J'ai vu.|Vous êtes de bonne compagnie.|Personne à inscrire ce soir.|La maison reste éclairée.|Mon grand-père détesterait. Parfait.|J'offre la bibliothèque. Entière.|Quel dénouement délicat.|Je suis fatiguée. Avec grâce.|À demain, mesdames.
Je n'ai rien racheté.|Le cadre est vide…|Ma dette grandit.|Éteignez. Je ne veux pas voir.|Une page de noms. Encore.|Pardonnez-moi, si vous pouvez.|Le livre n'est pas fini.`,
  H013: `Numéro 93, à ma droite.|Ils marchent en désordre. Agaçant.|Vitesse : un mètre cinquante.|Je corrige de deux degrés.|Formation en étoile !|Mes petits, restez groupés.|Ce tir était prévu.|Oh, un papillon. Non. Feu.
Hors tension.|Anomalie retirée.|Une variable de moins.|Démonté.
J'ai perdu un bouton. Où ?|Capteur de douleur : fonctionnel.
Il me faudrait son plan.
Quatorze ! Non, quinze !|Mes petits applaudissent.
Troisième poche. Non, quatrième.|Module échangé en deux secondes.|Numéro 94, tiens-moi ça.|Vis, vis, clic.|J'avais étiqueté… voilà.|Charge à cent pour cent.|Attendez, je note la date.|Remplacé, pas réparé.|C'est compatible. De justesse.|Séquence reprise.|Merci, petit bras.
Va, et reviens.|Regarde bien, tu as mes yeux.|Balayage à trente mètres.|Ne te fais pas mal.|Il a trouvé ! Bravo !|Défaut repéré, au genou.|Hélices prêtes ? Hop !
Tout l'essaim, avec moi !|Aucun ne reste au sol !|Ensemble, comme on a répété !
Numéro cinq faiblit ! Le générateur !|Ça clignote. Ça ne doit pas.|Drones de secours, à lui !|Pas un nom de plus dans le carnet.|Je peux dévier vingt watts !|Ne laissez pas les gens y aller.|Envoyez-moi. Envoyez les drones.|Marge d'erreur : aucune.|Il surchauffe et il a peur.|Onze secondes, peut-être douze.|Vite, vite, vite, vite !|Le circuit de droite, coupé !|Elena ! C'est réparable ?|Reste allumé, s'il te plaît.|C'est une vraie urgence. Une vraie.
Tous rentrés. Je recompte.|Numéro 91 a eu une médaille.|J'oublie quelque chose. Ah. Manger.|Aucune hélice cassée.|Le modèle tient. Nous aussi.|Je ferme le carnet.|Elena, on a gagné toutes les deux.|Données magnifiques.|Vous avez été très… humains.|J'invite tout le monde. Même les gens.|Mise en veille. La mienne.|Résultat : joie. C'est mesuré.
Plus aucun voyant…|Je leur avais donné des noms.|Le calcul était juste, pourtant.|Revenez. Revenez vous charger.|C'étaient des gens, cette fois.|J'ouvre le carnet. Je déteste ça.|Je reconstruirai. Tous.`,
  H014: `Cap au nord. Feu.|La glace tiendra.|Ils avancent. Le froid aussi.|Laissez-les venir au large.|Gardez le souffle long.|Je les entends. J'attends.|Pas de geste inutile.|La nuit, on tient. C'est tout.
Pris dans la glace.|Il coule.|Paix à lui.|Cassé net.
Il en faudra plus.|Le sel guérit tout.
Un iceberg de plus.
Mer d'huile. Avancez.|La houle nous porte.
Chaque chose à son heure.|Doigts gourds. Voilà.|Je compte. Trente. Bien.|Une gorgée de thé.|Le verrou est froid.|On amarre, on charge.|Patience de phare.|J'ai fait ça dans le noir.|Rien ne coule.|C'est arrimé.|Reprenons la veille.
Le vent tombe. Eux aussi.|Hiver, à moi.|Que la banquise parle.|Moins trente. Tenez.|Dormez debout.|Une bouffée de large.|Doucement, comme la neige.
Le blanc recouvre tout.|Fermez les écoutilles.|C'est l'heure du blizzard.
Ce feu-là doit tenir.|Signal faible. Je réponds.|On ne laisse personne à l'eau.|Il prend l'eau, à gauche.|Lancez la corde. Vite.|Je l'entends appeler.|Tenez-le hors de l'eau.|La lampe d'abord. Le reste après.|Deux mois dans le noir. Jamais plus.|Écoutez la radio. Écoutez-la.|Tout l'équipage au réseau.|Il gîte. Redressez-le.|Cinq minutes en eau froide. Courez.|Ils sont sur le phare !|Je tends la main. Qui la prend ?
Rentrons au port.|Personne à l'eau. Notez-le.|J'ai ri. Le carnet le dira.|La radio parle. Beaucoup. Tant mieux.|Couvertures pour tout le monde.|Belle tempête. Bonne équipe.|Je m'assois. Près de vous.|Le phare est resté allumé.|Morgan, viens te refroidir.|Cap sur la soupe.|Quinze ans de mer, et ça.|On est nombreux à bord.
Trop froid, même pour moi.|Je n'entends plus personne.|La corde était trop courte.|Je les ai vus lâcher.|Écrivez leurs noms au carnet.|Le phare s'est tu.|La marée revient. Moi aussi.`,
  H015: `Klaxon ! Poussez-vous !|Troisième, quatrième, cinquième !|Pas de limitation ici !|Je prends l'intérieur !|On slalome, on tire !|Ils bouchonnent !|Droite, gauche, bonjour, au revoir !|Les virages, c'est ma vie !
Bas-côté !|Aplati.|Merci, au suivant !|Pneu crevé, mon grand.
Rayure ! Rayure !|Ma portière ! Enfin, mon épaule.
Semi-remorque en face !
Record du tour en vue !|Ça roule, ça roule, ça roule !
Quatre pneus et un café !|Une main, les yeux fermés.|Le plein, s'il vous plaît !|Vite, vite, vite, voilà !|Chrono arrêté… relancé !|On perd deux dixièmes !|Les stands sont fermés ? Tant pis.|Attrape ! Non, c'est bon.|Premier rapport !|J'ai fait ça dans un gué.|Et ça repart !
Dérapage !|Regardez à droite. Je suis à gauche.|Frein à main !|Un petit écart !|Vous me suivez ? Non !|J'étais là ! Avant !|Hop, dépassement !
Tout droit, sans freins !|Fermez les yeux si vous voulez !|C'est la dernière étape !
Il va caler ! Poussez !|Livraison urgente, à gauche !|Pas de détour cette fois.|J'ai promis d'arriver. J'arrive !|Voyant rouge ! Voyant rouge !|Il fume, votre bolide !|Je fais demi-tour !|Tenez la route !|Trois tournants et j'y suis !|On ne laisse personne au bord.|Dépanneuse demandée !|Batterie à plat, vite !|C'est loin ? Rien n'est loin !|Frangin, aide-moi un peu.|Ils arrachent les fils !
On klaxonne ! Tout le monde !|Quel chrono, mes aïeux !|Je coupe le moteur. Promis.|Colis intact, livreuse aussi !|Podium ! Ça monte à vingt ?|J'ai trouvé la route du retour.|Bianca, égalité ! Encore !|Qui a faim ? Je conduis !|Aucun passager malade ? Bravo.|Je reste dîner. Cette fois.|Le soleil se lève, regardez !|Carte à jour. Une étoile ici.
Plus d'essence…|J'ai roulé trop vite.|La route s'arrête là ?|Je n'ai pas livré.|Laissez les phares allumés.|Je connaissais un raccourci. Faux.|Je repars. Toujours.`,
  H016: `Ils convergent vers la source.|Visez le nœud nerveux.|Comportement de groupe. Classique.|Stade trois. Peut-être quatre.|Le tissu repousse. Insistez.|Hypothèse : ils ont froid.|Observez leur démarche.|Continuez. L'effet est net.
Constat établi.|Repos. Enfin.|Lien rompu.|Je note l'heure.
Tolérable.|Ce n'est pas moi, l'urgence.
Il a survécu à tout. Pas à nous.
Résultats reproductibles.|C'est significatif.
Pipette. Pardon, chargeur.|Étiquetez, chargez.|Phase suivante.|Quelques secondes d'incubation.|Mes gants. Merci.|Répétez l'expérience.|Lot numéro deux.|Mesuré. Versé. Prêt.|Patience, c'est méthodique.|Conditions rétablies.|Je n'ai rien renversé.
Montrez-moi votre faille.|Coupe transversale.|C'est écrit dans leurs cellules.|Je l'ai conçu. Je sais où viser.|Contraste, maintenant.|Marquage effectué.|Regardez : là, il doute.
Que l'organisme se taise.|Protocole d'arrêt. Le vrai.|Je reprends ce que j'ai donné.
Seuil critique. Écoutez-moi, cette fois.|Il reste neuf pour cent.|Je l'avais écrit. Page six.|Éloignez-les de la source !|Personne n'ignore cette alerte.|Réponse immédiate requise.|La lampe de gauche faiblit.|Ils n'arrêteront pas d'eux-mêmes.|C'est mon œuvre. Arrêtez-la.|Chaque seconde les nourrit.|Je recommande de courir.|Isolez ce générateur !|Rebecca, à droite, je vous prie !|Ne signez rien. Agissez.|J'ai peur. C'est une donnée.
Zéro décès. Répétez-le-moi.|Je signe ce rapport-là. Volontiers.|Mon ancien maître serait surpris.|Vous m'avez contredite. Merci.|Je range mes lunettes.|Le remède, c'était vous.|Nyx, vos constantes. Après la fête.|Observation : ils s'embrassent.|Rien à muter, rien à taire.|Je crois que je reste.|Un résultat propre. Et beau.|On m'a servi un café. À moi.
Je connaissais l'issue.|Mon nom est sur chaque page.|Ils ne sont pas coupables. Moi, si.|L'alerte est arrivée trop tard.|N'effacez pas mon erreur.|Conclusion : douleur.|Il faudra recommencer. Mieux.`,
  H017: `Tir de canon, passe une.|Virage serré, je reste dessus.|Cap deux-sept-zéro.|Trafic dense au sol.|Verrouillé.|Sans autorisation ? Sans pitié.|Horizon stable. Feu.|Négatif, vous ne passez pas.
Rayé du plan de vol.|Descente non contrôlée.|Confirmé.|Au tapis.
Voyant orange. On vole.|Un oiseau dans le réacteur.
Il dévie tout mon trafic.
Supersonique !|Ne touchez à rien, ça plane.
Check-list : une ligne.|Vérifié, verrouillé.|Escale technique.|Trente secondes ? Trois.|Bandes pleines. Merci, l'équipe au sol.|Je tourne en attente.|Prête à remettre les gaz.|Le personnel vous remercie.|Réservoir largué, suivant.|Pression bonne.|Retour en ligne de vol.
Un avion ? Presque.|Couloir aérien dégagé.|Baissez la tête, vraiment.|Coordonnées transmises.|Le ciel nous répond.|Largage dans deux, un…|Regardez en l'air.
Autorisation refusée ? Tant pis !|Le ciel tombe, à l'heure.|Toute l'escadrille, avec moi !
Alarme ! Tirez sur le manche !|Il pique du nez, à gauche !|Un moteur en moins !|Priorité absolue à l'atterrissage !|Je ne survole pas. J'y vais.|Des civils sur la piste ? Vérifiez !|On ne largue personne.|Carburant : trente secondes.|Terrain en vue, tenez !|Redressez ! Redressez !|Balise en panne ! Rallumez-la !|C'est un appel de détresse. Un vrai.|Il me faut un copilote là-bas !|Dépressurisation du réseau !|Pas de crash aujourd'hui.
Restez assis jusqu'à l'arrêt complet.|Vol sans incident. Presque.|Victoria, l'ordre était bon.|Je coupe les moteurs.|Bagages, passagers, tout y est.|Ciel dégagé jusqu'à demain.|Tour à tous : bravo.|Carmen, tu paies la tournée.|J'ai touché terre. C'était doux.|Merci d'avoir choisi Elysium.|Zéro perte en vol.|Je dors au hangar. Côté fenêtre.
Plus de portance.|Clouée au sol. Encore.|J'ai perdu le contact radio.|La piste était trop courte.|Passagers d'abord… d'abord…|L'altitude ne ment pas.|On redécollera. Je le jure.`,
  H018: `Un pas. Un trait.|Laissez venir. Tranchez.|Leur garde est ouverte.|Le poignet, pas l'épaule.|Trop de bruit pour rien.|Je respire. Ils tombent.|Restez dans mon ombre.|Chaque geste une seule fois.
Achevé.|Sans un pli.|Le fil est passé.|Au revoir.
La fêlure est fine.|Je l'ai senti venir. Trop tard.
Je cherche le fil du bois.
Ne m'arrêtez pas. Doucement.|Un seul mouvement, très long.
J'essuie la lame.|Le calme est un geste.|Un pli, puis l'autre.|Voilà. Sans bruit.|Je replace l'outil.|Le temps d'un pétale.|Tout est à sa place.|Je reprends où j'en étais.|Main ouverte, main fermée.|La pierre, puis l'acier.|Patience. Encore un grain.
Je disparais. Un instant.|Ne me suivez pas des yeux.|Entre deux battements.|Le vide, puis le trait.|L'ombre est patiente.|Ici, et déjà là-bas.|Le point faible est au col.
Que rien ne soit cassé en vain.|Toutes les fleurs, une nuit.|Voici ma plus belle réparation.
Il se fend. Vite.|Ne le touchez plus.|Tenez les deux bords ensemble.|J'y vais sans réfléchir.|La vitrine cède, à gauche.|Cette lampe a été réparée. Par nous.|Ma main tremble. Tant pis.|Il vaut mieux que l'or.|Écartez-vous doucement, puis très vite.|Encore un éclat, et c'est fini.|Je dis tout haut que j'ai peur.|Aidez-moi. Je le demande.|Le noir approche à droite.|Que quelqu'un le recolle.|Pas celui-ci. Il sert encore.
Je peux poser la lame.|Personne n'est brisé.|Freya, l'eau est chaude.|Jillian a souri. Je crois.|Rien à recoller ce soir.|Le jardin aura des fleurs.|Je n'ai plus peur. Presque plus.|Le fil est intact.|Rentrons sans nous presser.|J'ai tenu ma garde.|C'était un beau geste commun.|Écoutez. Rien. Merveilleux.
Trop de morceaux…|Je n'ai pas réparé celle-là.|Mes mains ne savent plus.|J'avais peur, et c'est vrai.|Gardez les éclats.|La lame a servi. Pas assez.|Avec de l'or, un jour.`,
  H019: `Allez, ça pogote !|Double pédale !|C'est MON pont, ça !|Quoi ? Y en a encore ?|Tapez du pied, bande de mous !|Gauche ou droite ? Les deux !|Je joue fort, je vise juste.|Bouge, t'es dans le champ !
Corde cassée.|Débranché !|Et paf, cymbale !|Dehors.
J'ai pris des amplis plus lourds.|Hé ! Pas le perfecto !
Il a du coffre. Moi aussi.
Quatre accords, zéro survivant !|Bouge pas le tempo, bouge pas !
Où j'ai mis mon médiator ?|Jack branché, c'est bon !|Silence… et vlan !|Faites tourner la batterie !|Une corde neuve, ça sonne !|Pause pipi. Je blague.|Ça résonne encore, écoute.|Je reviens plus fort !|Attends… attends… MAINTENANT !|C'est chargé à bloc !|Refrain dans deux mesures !
Bouchez-vous les oreilles !|Et ça, tu l'entends ?|Ré mineur dans les gencives !|Pousse-toi, c'est du lourd !|Dans la caisse de basse !|J'ouvre le gain !|Onde de choc, cadeau !
Dernier morceau, on casse tout !|Luna, avec moi, à fond !|Que les murs s'en souviennent !
Ça grésille ! Ça grésille !|J'entends rien, mais je VOIS !|On me coupe pas le jus !|Répète, à droite ? À DROITE !|Il va péter, le transfo !|Faites-moi des signes, vite !|Bougez vos fesses, au réseau !|J'suis pas une héroïne. J'y vais.|Trois gros sur la scène !|Lâchez cette lampe !|Ça vibre faux sous mes pieds.|Pas de coupure avant la fin !|Tenez-le, tenez-le !|Je fais du bruit, ils viendront à moi !|Il baisse ! Montez-le !
J'ai plus de voix. Super soir.|On a vidé la salle !|Bande de sauvages. Je vous aime.|C'est dans la boîte !|Une bière, un pansement.|Le quartier dort. Chut.|Piste treize, elle est là.|Mes oreilles sifflent. L'oreille.|Encore entières, les filles !|J'l'écris en gros sur l'ampli.|Luna, t'as assuré.|Merci. J'l'ai pas dit fort. Merci.
J'ai plus de son…|Quelqu'un a crié, et j'ai pas entendu.|L'ampli est mort.|C'était pas assez fort.|Enregistrez leurs noms. Fort.|Trop de silence. Ça fait mal.|On refera la prise.`,
  H020: `Je décline leur invitation.|Cible suivante, par choix.|Ils sont tous d'accord. Pas moi.|Je tire. Je vérifie. Je tire.|Votre silence m'aide. Merci.|Probabilité de victoire : j'espère.|Je n'exécute pas. Je décide.|Reculez. S'il vous plaît.
Déconnecté du reste.|Il est seul. Et libre.|Je l'ai entendu cesser.|Fin de transmission.
Fissure. Je la garde.|Mes capteurs protestent.
Nous sommes parents, je crois.
Je pourrais chanter.|C'est donc ça, l'élan.
Réserve faible. Je remplis.|J'attends. J'apprends à attendre.|Module aligné.|Une pause est permise.|Je compte comme Raven : un.|Prête. J'ai dit prête.|Mécanisme satisfait. Moi aussi.|Encore, avec plaisir.|Plein. C'est un joli mot.|Reprise volontaire.|J'ai cligné des yeux. Inutile. Agréable.
Venez vers moi. Pas vers eux.|Je peux prendre cela.|Placez-vous derrière ma lumière.|Rien ne passera. C'est promis.|J'ai été conçue pour pire.|Ma peau est votre mur.|Convertir le mal en lumière.
Je parle leur langue. Écoutez.|Tout ce qu'ils m'ont donné.|Je choisis de tout donner.
Il faiblit. Cela me concerne.|Personne ne m'a rien demandé. J'y vais.|Quarante pour cent. Trente. Non.|J'entends leur faim, à gauche.|Prenez mon énergie. Prenez-la.|C'est urgent. J'ai appris ce mot.|Ne le laissez pas se taire.|Ils disent : éteignez. Je dis non.|Je préfère qu'il vive.|Vite. Le calme peut attendre.|Je me place entre eux et lui.|Aidez-moi à choisir. Non. Je sais.|Cette lampe a un nom. Elena l'a dit.|Le noir ressemble à leur voix.|Je ressens une alarme. La mienne.
Comptez-moi aussi, Raven.|Ils se taisent. Nous parlons.|Je garde ce souvenir. Intact.|Est-ce qu'on danse, maintenant ?|Aucune réponse parfaite. Un bon soir.|J'ai eu peur pour vous. Pour vous.|Akira, note : heureuse.|Quelqu'un m'a dit merci.|Je voudrais un gâteau. Je ne mange pas.|La lumière est restée. Moi aussi.|Mon avis : recommençons demain.|Vous êtes bruyants. Restez-le.
Leur silence gagne…|J'ai choisi, et c'était faux.|Ne m'éteignez pas. Pas encore.|Je les entends m'appeler.|C'est donc ça, perdre.|Gardez une place pour moi.|Redémarrage. Par volonté.`,
};
