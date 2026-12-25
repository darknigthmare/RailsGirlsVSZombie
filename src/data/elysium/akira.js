// Akira — réparer par le code ; dire « j'ai eu tort » sans le présenter comme un calcul.
export default {
  love: ['G14', 'G04', 'G16'], like: ['G01', 'G03', 'G19', 'G22'],
  thanks: { love: "Attends, tu l'as trouvé où ? Non, ne réponds pas, je veux garder l'illusion. C'est parfait. Statistiquement parfait.", like: "Bien vu. Compatible à quatre-vingt-dix pour cent. Je m'occupe des dix autres.", meh: "Format non reconnu. Mais l'intention est passée. Je l'archive." },
  haunts: ['Q05', 'Q10', 'Q28', 'Q30', 'Q12', 'Q36'],
  home: { style: 'cyberpunk', text: "Onze écrans, dont neuf allumés. Le lit est sous une nappe de câbles, comme une rivière sous un pont. Rien n'est noir : tout est en veille.", wall: '#2b3040', floor: '#1d212c', accent: '#58e6ff' },
  decor: [["Douzième écran", 800, "Il n'affiche que la météo. C'est son préféré."], ["Aquarium de pixels", 650, "Trois poissons simulés. L'un d'eux triche."], ["Enseigne « OUVERT »", 550, "D'un magasin d'électronique. Elle l'éteint quand elle veut qu'on frappe."], ["Matelas digne de ce nom", 400, "Exigé par Rebecca, sur ordonnance."], ["Mur de post-it", 200, "Chaque papier est un bug corrigé. Il en reste un, tout en haut."]],
  events: `
# EVT021 Q05
* Tous les écrans du commandement s'éteignent. Puis ils se rallument sur un curseur qui clignote et une phrase : « votre mot de passe était marcus1. »
Marcus: C'était un bon mot de passe.
- C'était une invitation. Bonjour. J'ai laissé un correctif, trois excuses automatiques et un jeu de serpent.
* Une femme au carré argenté est assise sur VOTRE chaise. Sa visière fait défiler des lignes bleues.
V: On allait t'accueillir par la porte.
- J'ai vu la porte. Elle bloque à douze degrés. J'ai compté onze failles entre elle et cette chaise, dont une cafetière.
? Elle pivote d'un quart de tour. Elle attend votre réaction comme un résultat de test.
> embaucher | Onze failles. Tu commences par laquelle ? | Vous avez engagé Akira en lui demandant par quelle faille commencer.
- La cafetière. Elle est connectée. Pourquoi est-elle connectée ? Qui a fait ça ? C'est magnifique et c'est un crime.
> chaise | Tu commences par ma chaise. Elle est à moi. | Vous avez récupéré votre chaise. Akira en a volé une meilleure.
- Oh. Une revendication territoriale. J'aime bien. Très bas niveau, très efficace.
=
- J'ai été chez Aeternum. À l'intérieur de leurs serveurs, je veux dire, pas à la cantine. Je sais comment ils pensent. Je peux être utile.
Marcus: Et en échange ?
- Une prise, un lit, et personne ne me demande la date exacte de mon passage chez eux.
* Elle a dit ça vite, sur le même ton que le reste. Vous l'avez tout de même entendu.
V: On te demandera seulement de changer mon mot de passe.
- C'est fait. Le nouveau est très long. Il t'insulte un peu.

# EVT022 Q14
* Un câble traverse le couloir, passe sous la porte et ressort par la serrure. En haut d'un escabeau, deux bottes dépassent d'un faux plafond.
- Passe-moi le violet. Pas celui-là. Le violet qui a l'air coupable.
V: Tu installes quoi ?
- Mon espace vital. Neuf écrans pour l'instant. Un par question à laquelle je n'ai pas la réponse.
V: Et le lit ?
- Quel lit ? Ah. C'est là que j'ai mis l'onduleur. Il est très bien, il chauffe.
* Sur un écran, une carte de la ville ; sur un autre, un vieux jeu ; sur un troisième, des dates qui défilent. Elle tend le bras et retourne le troisième contre le mur.
? Dans un carton, une lampe en forme de nuage. Elle a l'air d'avoir voyagé longtemps.
> nuage | Et ça, ça va où ? | La lampe-nuage d'Akira est allumée. C'est elle qui l'a voulu, dit-elle maintenant.
- Nulle part. C'est décoratif. Je l'ai depuis mes douze ans, elle n'a aucune fonction, je devrais la… Accroche-la là. Non, plus bas. Là.
> cables | Tu veux de l'aide pour les câbles ? | Vous avez rangé les câbles d'Akira par couleur. Elle a pleuré de rire, puis de joie.
- Tu es en train de les trier par COULEUR ? C'est absurde. Ça n'a aucun sens électrique. … Continue.
=
- Voilà. Système en ligne. Température stable, latence nulle, un être humain sur mon tapis.
V: C'est bien, chez toi.
- C'est branché, chez moi. « Bien », je testerai.
* En partant, vous remarquez que l'écran retourné se reflète dans la fenêtre du couloir. On y lit deux dates. Trois mois les séparent.

# EVT023 Q30
* Le nightclub est vide. Akira a branché sa console sur les dalles lumineuses. Elles clignotent trop vite pour des jambes humaines.
- J'ai piraté la piste. Elle est plus honnête maintenant : quand tu rates, elle le dit.
Roxanne: Elle le dit en rouge. À cinq mille watts.
- C'est du retour utilisateur.
* La première chanson commence. Akira danse exactement sur le temps, au millième, comme un métronome avec un très bon coiffeur.
Roxanne: C'est juste. C'est tellement juste que c'est pénible.
- Pardon ? J'ai zéro erreur !
Roxanne: Voilà. Zéro erreur, zéro musique. Rate un truc. Exprès.
? Akira se tourne vers vous, la visière pleine de points d'interrogation.
> rater | Monter sur la piste et rater avec elle. | Vous avez raté une chanson entière avec Akira. Score : quatre.
- Tu es hors tempo. Tu es… comment tu fais, c'est presque de l'art. Attends. Mets-moi hors tempo aussi.
* Les dalles hurlent en rouge. Elle rit si fort que sa visière s'embue.
> bug | Considère que c'est un bug. Reproduis-le. | Akira a cherché méthodiquement à se tromper. Elle y est arrivée au neuvième essai.
- Un bug volontaire. Un écart aléatoire borné. Je peux… Ah, non, là j'ai raté pour de vrai.
Roxanne: C'est ça ! Celle-là ! Garde-la !
=
- Score final : ridicule. J'ai sauvegardé.
V: Pourquoi sauvegarder ?
- Pour une fois que j'ai fait une erreur et qu'elle n'a coûté de vie à personne.
* La musique couvre presque la phrase. Roxanne, qui n'entend que d'une oreille, vous regarde : elle, elle a compris.

# EVT024 Q12
* Deux tableaux noirs. Sur le premier, le programme d'Akira. Sur le second, l'emploi du temps que Mei a écrit à la main, avec un dessin de drone endormi.
Mei: Le tien fait dormir les drones quatre minutes par jour.
- C'est optimal.
Mei: Ils sont tristes.
- Ce sont des hélices, Mei.
Mei: Des hélices tristes. Numéro 93 vole de travers depuis ton optimisation.
V: Et si on testait les deux ?
- Un duel. J'adore. Humain contre machine. Je précise que je suis du côté de la machine.
* Une heure plus tard, son programme est en tête. Puis Numéro 93 se pose au milieu du parcours et refuse de repartir.
? Le programme affiche une solution : redémarrer le drone, effacer ses réglages. Mei a les deux mains sur la bouche.
> effacer | Attends. Regarde pourquoi il s'est arrêté. | Numéro 93 s'était arrêté parce qu'il y avait un chat. Akira garde la vidéo.
- Son capteur ventral. Il voit quelque chose. C'est… un chat. Il y a un chat sur la piste. Il s'est posé pour ne pas l'effrayer.
Mei: Tu vois.
- Je n'ai jamais écrit ça. Je n'ai écrit ça nulle part.
> laisser | C'est ton duel. À toi de décider. | Akira a choisi de perdre le duel plutôt que d'effacer Numéro 93.
- Si je le relance, je gagne. … Il a trois mois de souvenirs là-dedans. Des couloirs. Des gens. Je déclare forfait.
Mei: Il y a un chat sous lui. Regarde. Il s'était posé pour le chat.
=
- Donc ma machine a perdu contre une machine qui a pris une décision idiote et exacte.
Mei: On peut faire un programme à deux. Le tien pour les jours, le mien pour les chats.
- C'est très mal spécifié. Je commence ce soir.

# EVT025 Q36
* Elle vous a donné rendez-vous en bas, près du réacteur, là où aucune caméra ne marche. Elle a enlevé sa visière. Sans elle, elle a l'air de quelqu'un qui n'a pas dormi depuis J0.
- Je vais te lire un journal d'erreurs. Tu ne dis rien avant la fin. S'il te plaît.
- Trois mois avant la rupture, je suis entrée chez Aeternum. J'ai pris les archives. Tout. Les essais, l'alerte d'Iris, la souche G-OMEGA.
- J'ai estimé qu'en les publiant tout de suite, l'impact serait limité. Qu'en les gardant pour négocier, l'espérance de gain était supérieure.
V: Tu as attendu.
- J'ai optimisé.
* Le mot résonne contre les tuyaux. Elle grimace, comme si elle venait de l'entendre pour la première fois.
? Son poignet clignote : un compteur, un nombre à six chiffres. Elle le cache avec sa manche.
> nombre | C'est quoi, le nombre ? | Vous savez ce que compte le poignet d'Akira : ceux que l'alerte aurait sauvés.
- Une estimation. Les gens qui auraient eu le temps de partir. Je la recalcule tous les soirs. J'espère toujours qu'elle va baisser.
V: Elle baisse ?
- De quelques-uns. Ceux qu'on ramène. C'est nul, comme méthode. C'est la seule que j'ai.
> mot | Dis-le sans le mot « estimé ». | Vous avez demandé à Akira de le dire sans calcul. Elle l'a dit.
- J'ai… Je voulais de l'argent. J'avais peur, aussi, mais je voulais surtout gagner. Et des gens sont morts.
V: Voilà.
- C'est beaucoup plus court, sans les statistiques. C'est beaucoup plus lourd.
=
- Tu vas le dire aux autres ?
V: Non. Toi, tu vas le faire. Quand tu pourras.
- C'est cruel. C'est juste. Je déteste quand c'est les deux.
* Elle remet sa visière. Avant qu'elle ne s'allume, vous voyez qu'elle s'essuie les yeux avec un chiffon antistatique.

# EVT026 M011
* Sous la salle de contrôle du réacteur, un serveur d'Aeternum tourne encore, tout seul dans le bleu. Akira a déjà sorti six câbles.
- Pare-feu maison. Sept couches. J'ai écrit la troisième. C'était mon ticket d'entrée, à l'époque.
V: Et derrière ?
- L'original. La preuve que je les avais. L'heure exacte, ma signature. Et la leur : ils savaient que je savais.
Mei: Numéro 91 voit de la vapeur au niveau deux. De la vapeur bleue. Ce n'est pas une bonne couleur pour de la vapeur.
- Quatre-vingts secondes. Je suis brillante, je n'en ai besoin que de… quatre-vingt-dix.
* Sur l'écran, deux options. « Copier. » Et, plus bas, « Supprimer la trace d'accès ». Son curseur hésite entre les deux.
? Personne ne saurait jamais. Elle ne vous regarde pas.
> copier | Copie tout. Ton nom compris. | Akira a copié la preuve entière, avec son propre nom dedans.
- Mon nom compris. Oui. Évidemment. C'est ce que j'allais faire.
- … Ce n'est pas ce que j'allais faire. Merci.
> silence | Ne rien dire. Lui laisser le curseur. | Vous n'avez rien dit devant l'écran. Akira a gardé son nom dans la preuve.
- Tu ne dis rien. C'est de la manipulation, ça.
- … Copier. Tout. Voilà. Moi aussi, je suis dedans.
=
Mei: La vapeur est au niveau un. Numéro 91 me demande si on l'aime.
- On l'adore ! On court !
* Dans le wagon, elle serre le disque contre elle comme un animal mouillé.
- Avant, j'avais une monnaie d'échange. Maintenant, j'ai un aveu. C'est exactement le même fichier.

# EVT027 Q14
* L'enseigne « OUVERT » est éteinte. C'est le signe qu'on peut frapper, a-t-elle expliqué à tout l'étage, sans convaincre personne.
- Entre ! Pas le tapis bleu, il est sous tension ! Je plaisante. C'est l'autre.
* Neuf écrans allumés. Le dixième n'est plus tourné vers le mur. Il affiche deux dates, trois mois d'écart, sans rien pour les cacher.
V: Tu l'as remis à l'endroit.
- C'est un appartement transparent. Concept nouveau. Personne n'ose s'y asseoir.
[22=nuage] - La lampe-nuage est restée. Je dors mieux avec, j'ai les courbes. Rebecca les a encadrées.
[22=cables] - Les câbles sont toujours triés par couleur. Je n'arrive plus à travailler autrement. Tu m'as cassée.
- J'ai reçu Iris hier. Elle a lu les dates. Elle a dit : « J'ai alerté la première. Vous l'avez su trois mois avant tout le monde. » Elle a refermé la porte très doucement.
? Un silence de ventilateurs. Elle fait tourner sa chaise, un tour, deux tours.
> iris | Et toi, tu lui as dit quoi ? | Akira a dit pardon à Iris, avec le mot entier, à travers une porte fermée.
- Pardon. J'ai dit pardon. À la porte.
V: Elle était encore derrière ?
- Je crois. Le parquet a grincé. C'est mince, comme accusé de réception.
> jeu | Lance le vieux jeu. On fait équipe. | Vous avez fini le niveau huit avec Akira, à quatre heures du matin.
- Voilà. J'ai fini par dire pardon à Iris, on peut jouer. Mais le niveau huit est impossible. J'ai démontré qu'il est impossible.
V: Alors on a toute la nuit.
- C'est… oui. D'accord. Tu prends le saut, je prends les remords.
=
- Tu sais ce qui est bizarre ? Avant, je me cachais derrière neuf écrans. Maintenant je suis assise devant. C'est la même chaise.
V: La vue est meilleure ?
- Il y a quelqu'un dedans. Dans la vue, je veux dire. Toi. C'est toi, la vue. Oh non, coupe, coupe, retour arrière.

# EVT028 Q30
* Cyber Night. Le nightclub est noyé de cyan, et tout le monde porte quelque chose qui clignote, Victoria comprise, très dignement.
Victoria: On m'a assuré que c'était réglementaire.
- C'est réglementaire depuis ce matin. J'ai modifié le règlement.
* Aurora est au bord de la piste. Elle observe les danseurs avec une attention d'horlogère.
Aurora: Akira. Pourquoi bougent-ils tous différemment, si la musique est la même ?
- Parce qu'ils sont tous très mauvais. Et que c'est l'idée. Il m'a fallu Roxanne et une piste piratée pour comprendre.
Aurora: On me demande souvent si je danse « pour de vrai ».
- Les gens demandent ça parce qu'ils ont peur de la réponse. Moi je m'en moque, du vrai. Tu en as envie ?
Aurora: Oui.
- Alors c'est réglé.
? Akira tend une main à Aurora. L'autre est libre, et vous regarde.
> trio | Prendre la main libre. | Vous avez dansé à trois avec Akira et Aurora, très mal, très longtemps.
- Trois participants, zéro synchronisation. C'est le meilleur réseau que j'aie jamais monté.
> regarder | Les laisser danser et garder les visières. | Vous avez gardé les visières. Akira a dansé sans rien devant les yeux.
- Sans visière ? Je n'y vois rien ! Je ne vois que… des gens. Il y en a partout !
=
Aurora: Tu m'as traitée en égale le premier jour. Je n'ai jamais su quel calcul t'y avait menée.
- Aucun. Je te jure. Pour une fois.
* Vers trois heures, l'éclairage tombe en panne, le vrai, pas l'effet. Personne ne s'arrête. Akira pourrait le réparer en dix secondes. Elle laisse faire le noir.

# EVT029 Q10
* Un message apparaît sur votre pupitre : « canal privé ouvert. viens en solo. apporte rien. enfin si, du chocolat. »
* Elle est assise par terre, entre deux bras mécaniques endormis. Elle a posé sa visière, éteinte, bien en évidence.
- J'ai coupé le réseau. Tout. Ici, il n'y a que de l'air. C'est très lent, comme support, j'espère que tu as du temps.
V: J'ai du chocolat et du temps.
- J'ai écrit un discours. Quatorze versions. Aucune ne compile.
@ami
- Je voulais te dire que tu es ma sauvegarde. Non. Ça sonne comme un disque dur. Version quinze.
- Quand je mens, tu attends que j'aie fini. Et après tu es encore là. Aucun système que je connaisse ne fait ça.
? Elle casse le chocolat en deux parts rigoureusement inégales et vous donne la grande.
> bug | Tu as le droit de planter. Je ne vais nulle part. | Vous avez dit à Akira qu'elle avait le droit de planter.
- Sans rapport d'incident ?
V: Sans rapport.
- Alors je plante un petit peu maintenant. Trente secondes. Ne regarde pas l'heure.
> canal | On garde ce canal. Toujours ouvert. | Le canal privé entre Akira et vous ne ferme jamais. Il sert surtout aux recettes.
- Chiffré ?
V: En clair.
- En CLAIR ? Tu te rends compte de ce que tu me demandes ? … D'accord. En clair.
=
- Meilleure amitié jamais compilée. Je le mettrai en commentaire dans le code. Personne ne lit les commentaires.
V: Moi si.
- Je sais. C'est pour ça que j'en écris.
* Un bras mécanique se réveille, cherche quelque chose à faire, et finit par ramasser le papier du chocolat.
@romance
- Version quinze, donc, en direct : je pense à toi avec une fréquence qui ne s'explique par aucune charge de travail.
- J'ai cherché l'erreur. J'ai tout relu. Il n'y a pas d'erreur. Je t'aime, c'est tout, c'est idiot, ça tient sur une ligne.
? Elle a parlé sans un seul chiffre. Ses mains cherchent un clavier et ne trouvent que le sol.
> ligne | Même ligne. Même résultat. | Vous avez répondu à Akira : même ligne, même résultat.
- Reproductible ? Tu es en train de me dire que c'est REPRODUCTIBLE ? C'est la plus belle chose qu'on m'ait jamais dite.
> version | J'aurais bien lu les quatorze autres. | Vous avez demandé à Akira ses quatorze brouillons. Le neuvième était un haïku.
- Jamais. La neuf rimait. Attends, c'est un oui ? Tu réponds à côté exprès ? C'est un oui à côté ?
V: C'est un oui.
> non~ | Le tien est magnifique. Le mien ne dit pas la même chose. | Vous avez dit non à Akira, en une ligne. Elle a trouvé la syntaxe impeccable.
- Réponse reçue. Pas de code d'erreur. Juste… une autre valeur. D'accord. D'accord, d'accord, d'accord.
V: Tu calcules, là ?
- Oui. Je cherche combien de temps on doit rester sans se parler. Résultat : zéro minute. C'est bizarre. Je vérifie. Toujours zéro.
V: Tu as dit la version quinze à voix haute. Sans chiffre.
- Et rien n'a brûlé. La quinze restera la meilleure, même sans suite. Tu voulais une recette, je crois ? J'en ai une de brownie. Elle a été piratée par Bruno.
* Le réseau revient. Tous les voyants passent au vert, sauf un, orange, tout petit. Elle dit de le laisser, qu'il se recharge.
=
- Conditions d'utilisation. Un : tu me dis quand je calcule au lieu de parler. Deux : je garde un écran allumé la nuit. Trois : tu peux te désabonner.
V: J'accepte la une et la deux.
- Tu dois accepter les tr… Oh.
[adulte] * Elle vous embrasse avec un léger retard, comme si la nouvelle avait dû traverser le pays. Puis elle rouvre le réseau. Tous les voyants de l'étage passent au vert. Elle jure que ce n'est pas elle.
[sobre] * Elle pose sa main sur la vôtre avec un léger retard, comme si la nouvelle avait dû traverser le pays. Puis elle rouvre le réseau. Tous les voyants de l'étage passent au vert. Elle jure que ce n'est pas elle.

# EVT030 Q05
* Le commandement est plein. Akira a demandé cinq minutes. Au mur, un seul mot : PUBLIER, et un gros bouton qu'elle a dessiné elle-même.
- Bonsoir. Certains le savent déjà. Pas tous. J'avais les archives d'Aeternum trois mois avant la rupture. Je les ai gardées pour les vendre.
* On entend la cafetière. Personne ne bouge.
- Je n'ai pas « estimé ». Je n'ai pas « optimisé ». J'ai eu tort, et des gens sont morts. Ce soir, tout part sur toutes les fréquences. Avec mon nom.
Iris: Il y a aussi le mien, dans ces pages.
- Je sais. Je voulais te demander.
Iris: Publiez.
@ami
? Le bouton brille. Elle ne l'atteint pas, comme si la table avait grandi.
> ensemble | Poser votre main à côté de la sienne. | Vous avez appuyé sur le bouton avec Akira. Il était très mal dessiné.
- Trois, deux… Oh, c'est parti. J'avais prévu une animation. On l'a ratée.
> seule | C'est ton bouton. Je suis juste derrière. | Akira a appuyé seule. Vous étiez juste derrière.
- Juste derrière. D'accord. … Envoyé.
=
Martha: Il faudra du temps, ma chère.
- Je sais. J'ai arrêté de calculer combien.
* Plus tard, son poignet clignote encore. Le nombre à six chiffres a disparu. Il y en a un autre, petit, qui monte : ceux qui ont reçu le message.
- Regarde. Quarante et un. Quarante-deux. Ils sont en train de lire. Il y a des gens, Régul. Il y a des gens partout.
V: Tu recalculeras tous les soirs ?
- Non. Celui-là, je le regarde juste monter.
@romance
? Le bouton brille. Elle cherche vos yeux avant de chercher l'écran.
> regard | Un signe de tête. Vas-y. | Vous avez fait oui de la tête. Akira a publié, les yeux dans les vôtres.
- Je ne regarde même pas l'écran. Note-le. C'est historique.
> epaule | Venir vous placer contre son épaule. | Vous étiez contre l'épaule d'Akira quand tout est parti.
- Tu trembles ou c'est moi ?
V: C'est toi.
- Bien. Que quelqu'un le sache. Envoyé.
=
Martha: Il faudra du temps, ma chère.
- J'en ai. C'est nouveau. D'habitude, j'ai de la bande passante.
* Chez elle, tous les écrans sont noirs. Pas en veille : noirs. Seule la lampe-nuage éclaire le plafond.
V: Tu avais dit : un écran allumé la nuit.
- J'ai testé sans. Ça va. Il y a une autre source de lumière dans la pièce. C'est toi. Pardon. C'est sirupeux. Je laisse.
[adulte] - Liberté numérique, définition : plus rien à cacher et personne à fuir. Viens là.
[adulte] * L'enseigne du couloir, éteinte depuis des mois, s'allume : FERMÉ. Elle avait donc aussi cette lettre-là.
[sobre] - Liberté numérique, définition : plus rien à cacher et personne à fuir. Reste encore onze minutes. Douze. Je n'arrondis plus.
[sobre] * Vous regardez le plafond, côte à côte, sous la lampe-nuage, et elle vous apprend le nom de constellations qu'elle a inventées. Quand vous partez, l'enseigne du couloir s'allume : OUVERT. Elle la laisse ainsi toute la nuit.
`,
  talks: `
J'ai renommé tous les fichiers de Marcus. Il croit à un fantôme. | Remets-les en ordre. => Ils SONT en ordre. C'est ça qui l'inquiète. | Le fantôme a un nom ? => Marcus1.
Tu savais que la porte nord s'ouvre avec une carte de fidélité de parfumerie ? | Corrige ça. => C'est fait. J'ai quand même gardé la carte. Il restait deux tampons. | Laquelle ? => Celle de Rose. Je lui ai laissé un mot.
Je ne dors pas, je compile. | Et ça compile quoi ? => Des regrets, essentiellement. Avertissements : quatre cents. Erreurs : une. | Va dormir. => Commande refusée. Réessaie avec « s'il te plaît ».
Les infectés visent l'énergie. Tu sais ce que ça fait de nous ? Un buffet éclairé. | On éteint tout ? => Et on perd les écrans ? Plutôt mourir. Enfin, façon de parler. | On tire mieux que ça. => Ça, c'est vrai. J'ai les chiffres.
Aurora m'a battue aux échecs. Puis elle s'est excusée. Puis elle m'a rebattue. | Tu l'as laissée gagner ? => Je voudrais pouvoir répondre oui. | Demande une revanche. => J'en suis à onze. Elle appelle ça « notre rituel ».
Il y a un bug que je n'ai jamais corrigé. La lumière du couloir trois s'allume une seconde avant qu'on arrive. | Laisse-le. => Oui. On dirait qu'elle est contente de nous voir. | C'est inquiétant. => C'est accueillant. L'inquiétant, c'est une question de délai.
On me demande parfois si je regrette. En général, on me demande ça très gentiment, avec un couteau à beurre dans la main. | Et tu réponds quoi ? => Oui. Tout court. Je m'entraîne à faire court. | Je confisque les couteaux. => Laisse. Une tartine, ça désamorce.
Pour la première fois, je n'ai aucun mot de passe sur ma porte. | Et tu dors ? => Mal. Mais fière. | Personne n'entrera. => Si. Mei. Avec un drone et des biscuits. C'est arrivé deux fois.
`
};
