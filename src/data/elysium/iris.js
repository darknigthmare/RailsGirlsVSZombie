// Iris — éteindre ce qu'elle a allumé, sans disparaître avec.
export default {
  love: ['G19', 'G07', 'G02'], like: ['G16', 'G04', 'G22', 'G01'],
  thanks: { love: "Vous avez choisi ceci en pensant à moi. C'est une donnée que je ne sais pas interpréter. Je vais devoir la garder.", like: "C'est juste, et c'est utile. Merci.", meh: "Je vous remercie. Je ne mérite pas particulièrement que l'on se trompe pour moi." },
  haunts: ['Q09', 'Q12', 'Q33', 'Q18', 'Q26', 'Q11'],
  home: { style: 'scientifique', text: "Un bureau, une lampe, une fougère sous cloche. Tout est étiqueté, sauf une boîte. Le lit a les plis d'un lit où l'on ne dort pas.", wall: '#5e7a70', floor: '#4a4f4c', accent: '#8fe0b8' },
  decor: [["Citronnier nain", 600, "Variété Iris-39. Elle a longtemps refusé qu'il porte son nom."], ["Herbier de Genesis", 900, "Des feuilles seulement. Aucune n'a jamais fait de mal à personne."], ["Fauteuil de lecture", 800, "Pour lire autre chose que des courbes."], ["Tableau des erreurs", 300, "Les siennes, datées. On peut y ajouter les vôtres, elle fournit la craie."], ["Aquarium de lucioles", 1100, "Elles sont vivantes, libres de sortir, et elles reviennent."]],
  events: `
# EVT151 Q09
* Trois vitres, trois sas, trois avertissements. Derrière le dernier, une femme aux cheveux blancs coupés net écrit sans lever la tête. Il y a un ficus et une chaise. La chaise est de votre côté.
- Ne franchissez pas la ligne verte. Ce n'est pas dangereux. C'est par politesse envers ceux qui l'ont tracée.
V: Docteure Iris ?
- Iris suffit. Le titre a beaucoup servi.
* Sur la vitre, au feutre, une liste : « Ce que je sais. Ce que j'ai signé. Ce que j'ai signalé. » Les trois colonnes sont de la même longueur.
- Vous allez me demander si je suis coupable. Tout le monde le demande au bout de quatre minutes. J'essaie de l'écrire d'avance, on gagne du temps.
? Il s'est écoulé deux minutes. Elle a posé son stylo, prête.
> liste | Lire la liste en entier. Les trois colonnes. | Vous avez lu les trois colonnes d'Iris, le premier soir. D'habitude, on s'arrête à la deuxième.
* Vous lisez. Elle regarde vos yeux descendre. À la troisième colonne, elle a un léger mouvement de recul.
- Vous avez lu jusqu'au bout. Les gens s'arrêtent à la deuxième. C'est la plus commode.
> ficus | Et le ficus, il est à vous ? | Vous avez demandé à Iris si le ficus était à elle. Elle avait préparé une réponse à tout, sauf à cela.
- Le… Il était là. Il mourait. Je l'ai changé de place. Il fait des feuilles. C'est tout ce que je sais de lui.
V: C'est déjà beaucoup.
=
V: Et pourquoi m'avoir laissé la chaise ?
- Je n'en ai qu'une. Je tiens très bien debout.
- J'ai une question, à mon tour. On m'a donné une clé. De ce laboratoire. Il s'ouvre donc de l'intérieur.
V: C'est un laboratoire. Pas une cellule.
- Je vois. C'est très imprudent.
* Elle pose la clé sur le coin du bureau, à distance. Elle ne la touchera pas de la soirée. Mais elle a changé le ficus de côté, pour qu'il voie qui entre.

# EVT152 Q12
* Une pile de cahiers, écriture serrée, encre verte. Elle vous en a donné un à relire, « pour les fautes ». À la page douze, au milieu d'une courbe, il y a un dessin : un merle.
V: Il y a un oiseau dans votre protocole.
- Il s'était posé sur la fenêtre. Deuxième année. L'essai durait onze heures. Retirez-le si cela gêne.
V: Il ne gêne pas.
* Plus loin, une grenouille. Un nuage. La main du Dr Weiss tenant une tasse. Au fil des ans, les dessins se font rares. Dans le cahier de 2043, il n'y en a plus aucun.
- Je n'avais pas remarqué.
Dr Weiss: Moi, si. J'ai cru que vous étiez devenue sérieuse. J'aurais dû m'inquiéter.
? Le dernier cahier est sur la table. Il date de ce mois-ci. Elle le couvre de la main, une seconde trop tard.
> dessin | Qu'est-ce qu'il y a dans celui-là ? | Dans le dernier cahier d'Iris, il y a un ficus. Très bien observé, un peu raté.
- Des relevés.
V: Et ?
- … Un ficus. Il est disproportionné. J'ai perdu la main.
> crayon | Poser un crayon à côté du cahier. | Vous avez posé un crayon à côté du cahier d'Iris. Il a été taillé trois fois depuis.
* Vous posez un crayon, un vrai, à mine grasse. Elle le regarde comme on regarde une clé.
- Je croyais que l'encre verte suffisait.
Dr Weiss: Elle suffisait pour les courbes.
=
- On croit qu'on devient mauvais d'un coup. Avec un bruit. C'est faux. On arrête de dessiner les grenouilles.
Dr Weiss: J'ai gardé le dessin de la tasse. Il est dans mon portefeuille.
- Vous ne me l'aviez jamais dit.
Dr Weiss: Vous ne leviez jamais la tête.
* En vous rendant le cahier, elle a corrigé une faute que vous aviez laissée. Elle a aussi ajouté des pattes au merle, au crayon gras. Il manquait les pattes.

# EVT153 Q28
* L'arcade, onze heures du soir. Iris est debout devant la borne « Genesis Puzzle », très droite, dans sa blouse. Mia n'ose pas lui dire qu'il faut un jeton.
Mia: Elle est là depuis une demi-heure. Elle lit la notice. Il n'y a pas de notice. Elle lit l'écran d'accueil.
- Les règles sont inexactes. Les cellules violettes fusionnent par trois. C'est par deux.
Mia: C'est un jeu, docteure.
- Oui. C'est ce qui est frappant. Quelqu'un en a fait un jeu. Il y a une petite musique.
? L'écran clignote : DEUX JOUEURS ? Elle ne bouge pas. Elle vous regarde regarder.
> jouer | Mettre deux jetons. | Vous avez joué à Genesis Puzzle avec Iris. Vous avez perdu parce qu'elle refusait de faire fusionner quoi que ce soit.
Mia: Il faut les faire se TOUCHER, docteure ! C'est le but !
- Je préférerais qu'elles restent séparées.
V: On perd, là.
- Je sais. C'est très reposant.
> regles | On change les règles ? | Avec Iris, vous avez inventé une règle : pour gagner, on sépare les cellules. Mia l'a ajoutée à la borne.
- On peut ?
Mia: Je peux ouvrir le capot. Vous voulez quoi ?
- Qu'on gagne quand elles se lâchent.
* Mia ouvre le capot. Dix minutes plus tard, l'écran affiche : MODE IRIS.
=
Mia: Vous avez le record, docteure. Il faut trois lettres.
- Trois lettres ? Il y en a quatre, à Iris.
Mia: Tout le monde a ce problème.
- « I. R. S. » On dirait un impôt. … C'est assez exact.
* Elle fait un bruit bref, sec, inattendu. Mia vous regarde. Vous regardez Mia. Vous venez d'entendre rire Iris, et ni l'une ni l'autre ne l'écrira nulle part, de peur de l'abîmer.

# EVT154 Q12
* Débat scientifique, salle de recherche. Au tableau : « Peut-on soigner avec Genesis ? » D'un côté, le Dr Sato, pour. De l'autre, Iris, contre son propre travail, avec une férocité tranquille.
Dr Sato: Il répare les tissus. En six heures. C'est dans vos publications !
- Mes publications omettaient la septième.
Dr Sato: On peut couper le lien. Garder la réparation. Vous l'aviez écrit, en 2042 !
- J'avais trente-trois ans et un budget. J'écrivais beaucoup de choses.
* Au premier rang, Nyx mâche un crayon, les pieds sur la table. Elle lève la main.
Nyx: Question. Si ça marche, son truc, moi, j'fais quoi ? J'guéris ou j'm'éteins ?
? Le silence est mauvais. Iris a la craie en l'air. Les deux réponses sont possibles, et elle le sait.
> verite | Dites-lui ce que vous savez. Et ce que vous ne savez pas. | Iris a répondu à Nyx devant tout le monde : « Je ne sais pas. » Nyx a dit que c'était la première fois qu'un docteur lui répondait.
- Je ne sais pas.
* Elle repose la craie.
- Je peux vous dire comment je vais chercher. Je peux vous dire quand je me tromperai. Je ne peux pas vous dire oui.
Nyx: … Ok. Ça, ça me va.
> tableau | Donner la craie à Nyx. | Nyx a écrit au tableau : « Et si on me demandait ? » Iris n'a pas effacé.
* Nyx se lève, prend la craie, et écrit, en grand, en violet, sous les équations : « ET SI ON ME DEMANDAIT ? »
- C'est la ligne qui manquait.
Dr Sato: À la démonstration ?
- À tout.
=
Dr Sato: Alors, on arrête ?
- Non. On recommence. En lui demandant.
Nyx: J'vous préviens, j'pose des questions idiotes.
- J'ai travaillé vingt ans avec des gens qui n'en posaient aucune.
* Elle garde le tableau. Les jours suivants, on efface tout autour de la phrase violette, avec soin, comme on désherbe.

# EVT155 Q36
* Le réacteur, l'escalier du fond. La machine d'Aeternum bat, lente, tiède. Elle a posé la main dessus comme sur un animal malade qu'on a soi-même élevé.
- Il fonctionne à l'intérieur d'un organisme dont j'ai choisi le nom. Genesis. J'étais très contente de moi. J'avais pensé à « Aurore », mais c'était pris.
- L'essai de 2043. Onze volontaires. On m'a apporté le formulaire. J'ai demandé s'ils avaient compris. On m'a répondu : ils ont signé. J'ai signé.
V: Vous avez donné l'alerte, après.
- En 2046. Oui. Quatorze pages. Très claires. On m'a mutée au sous-sol. Et je m'y suis tenue tranquille, parce que j'avais fait mon devoir. C'est une phrase terrible. On y dort très bien.
? Elle a un petit flacon dans la poche de sa blouse. Il cliquette contre la rambarde.
> flacon | Qu'est-ce qu'il y a dans ce flacon ? | Vous avez demandé à Iris ce que contenait le flacon. Une souche. Elle comptait descendre avec, seule, le dernier jour.
- L'inverse. Le contraire de Genesis. Une dose. Il faudrait l'apporter au cœur, à la main. Quelqu'un qui n'aurait pas prévu de remonter.
V: Donnez-le-moi.
- Il n'y en a qu'une.
V: Je sais. C'est pour ça.
> noms | Les onze, comment s'appelaient-ils ? | Vous avez demandé à Iris les noms des onze volontaires. Elle les savait. Elle savait aussi ce qu'ils aimaient manger.
- Alain Bres. Dolorès Kim. Le petit étudiant, Farid, qui voulait payer une moto…
* Elle les dit tous. Elle sait ce qu'ils mangeaient. À la fin, elle a la main fermée sur le flacon si fort qu'il faut la lui ouvrir, doigt après doigt.
=
- Je voudrais éteindre tout cela, et ne plus être là pour qu'on m'en remercie.
V: Et si on avait besoin de vous le lendemain ?
- Pour quoi faire ?
V: Pour expliquer. Pour dessiner les pattes.
* Elle ne répond pas. Elle remonte l'escalier devant vous. Une marche, une pause, une marche. C'est le chemin le plus long. Elle le prend.

# EVT156 M012
* Project Lazarus, salle des archives froides. Les dossiers de l'essai y sont, originaux, avec les signatures. Celle du directeur. La sienne. Mei a déjà ouvert trois serrures.
Mei: Le gaz de conservation se vide. Il y aura de la neige dedans. Des flocons de papier. C'est joli et c'est très grave.
- Le dossier rouge prouve ma culpabilité. Le dossier noir prouve celle de Voss. Ils sont dans deux armoires différentes. Voss a toujours eu le sens du rangement.
? La cloison descend. Deux armoires, deux directions, une seule personne assez mince pour passer. Elle va déjà vers la rouge.
> rouge | Le noir, Iris. Votre faute, on la connaît déjà. | Vous avez envoyé Iris vers le dossier de Voss. Mei a rapporté l'autre. Numéro 91 en a porté la moitié.
- Si l'on ne garde que le noir, on dira que je me cache.
V: Vous l'avez écrite sur une vitre. En trois colonnes.
Mei: Numéro 91 prend le rouge. Il dit que c'est à lui de porter les trucs lourds.
> deux | Les deux. Je bloque la cloison. | Vous avez bloqué la cloison avec une chaise. Iris est ressortie avec les deux dossiers et votre chaise.
- Vous n'avez aucune idée de la pression que cette cloison…
V: Aucune ! Dépêchez-vous !
* Elle court. Iris, qui ne court jamais, court, un dossier sous chaque bras. La chaise plie. Elle la rattrape au passage.
=
Mei: Il neige ! Tout le monde dehors, il neige !
* Dans le wagon, elle a les deux dossiers sur les genoux. Le rouge. Le noir. Elle ouvre le rouge. Au dos de sa signature, une écriture d'étudiant : « Merci docteur, ça va changer ma vie. Farid. »
- Je n'avais jamais retourné la page.
Mei: Vous voulez Numéro 91 ? Il est chaud. C'est la batterie.
- … Oui. Je veux bien. Merci, Mei.
V: On va publier les deux ?
- Les deux. Ensemble. Agrafés. Je fournis l'agrafe.

# EVT157 Q14
* Tout est étiqueté : « stylos », « lettres reçues », « lettres non ouvertes ». Un bureau, une lampe, une fougère sous cloche. Le lit est impeccable. On y a visiblement posé, chaque soir, des dossiers.
- Il y a du thé. J'ai étiqueté le sucre, bien que je n'en prenne pas. On m'a dit que les gens en prennent.
V: Et cette boîte-là ? Elle n'a rien.
- Non.
* Elle verse le thé au millilitre. La boîte est en fer, avec un reste de motif. Une boîte de gâteaux, sans doute. Il y a très longtemps.
- J'ai étiqueté toutes mes fautes, vous savez. J'ai un bon système. Et je n'ai pas réussi à trouver un mot pour celle-ci.
? Elle a dit « celle-ci » sans regarder la boîte. Vous, vous l'avez regardée.
> ouvrir | Je peux ? | Dans la boîte sans étiquette d'Iris, il y a des dessins : des citrons, des grenouilles, un projet de jardin de 2039.
* Elle hoche la tête. À l'intérieur, pas une seule courbe. Des citrons au crayon. Des grenouilles. Le plan d'un jardin, daté de 2039, avec des bancs.
- C'est ce que je voulais faire, avant. Je n'ai pas su quoi écrire dessus.
> etiquette | Prendre une étiquette vierge, et la lui tendre. | L'étiquette de la boîte dit : « Avant. » Puis, plus tard, d'une autre encre : « Et après. »
- Que faut-il que j'écrive ?
V: Ce que vous voulez.
* Elle réfléchit une minute entière, stylo levé. Puis, d'une écriture qui n'est plus tout à fait serrée : « Avant. »
=
- Je ne dors pas dans ce lit. Je vous le dis parce que vous l'avez vu. Je dors sur la chaise. On se relève plus vite.
V: Et pour quoi faudrait-il se relever ?
- C'est une bonne question. Je crois que j'attends qu'on vienne me chercher.
V: Je suis là.
- Vous êtes là pour boire du thé.
* Vous buvez du thé. Vous parlez de fougères. En partant, vous prenez les dossiers du lit et vous les posez par terre. Le lendemain, les draps ont un pli. Un seul, en travers.

# EVT158 Q35
* Gala des sciences. Des robes, des éprouvettes à cocktail, un exposé du Dr Chen sur les moisissures heureuses. Le conseil a créé un prix. On vient d'annoncer le nom. Ce n'est pas le sien. C'est exactement ce qu'elle avait demandé.
Dr Chen: Prix Farid de la question utile. Lauréate : Nyx !
Nyx: J'AI UN PRIX ? J'ai un prix de SCIENCE ? Pour avoir demandé si j'allais CLAMSER ?
- C'était une excellente question.
* Au bar, un homme s'est approché d'Iris. Il a les sourcils de quelqu'un, sur une photo. Il tient son verre à deux mains.
Homme: Vous êtes la docteure Iris. Mon fils était dans votre essai. Farid. Il vous aimait bien.
? Elle est devenue transparente. Son regard va à la porte, et revient à lui.
> rester | Rester à côté d'elle. Rien de plus. | Vous avez tenu votre place près d'Iris pendant qu'elle parlait au père de Farid. Elle n'a pas regardé la porte une seconde fois.
* Vous ne la touchez pas. Vous êtes là, c'est tout, à une épaule de distance.
- Il voulait une moto. Je me souviens de la couleur. Il m'avait montré. Elle était verte. Monsieur, j'ai signé.
> chaises | Apporter deux chaises. | Vous avez apporté deux chaises. Iris et le père de Farid ont parlé jusqu'à la fin du gala. Vous avez gardé les verres.
* Deux chaises, face à face, un peu à l'écart. Elle s'assoit la première. C'est la partie difficile.
- J'ai le mot qu'il avait écrit. Au dos. Il est à vous. Je l'ai sur moi. Je l'ai toujours sur moi.
=
Homme: Je ne sais pas ce que je suis venu vous dire. Je crois que je voulais voir si vous aviez une tête à dormir.
- Non.
Homme: … Non. Moi non plus. Il l'aurait appelée « Citron », la moto. C'était idiot.
- C'est un très bon nom.
* Il lui serre la main. Pas longtemps. Il s'en va. Elle regarde sa paume. Le lendemain, dans le jardin, il y a un petit panneau au pied du citronnier : « Citron ». Il est peint en vert.

# EVT159 Q33
* Sous le citronnier. C'est le soir où elle devait descendre avec le flacon. Personne ne le savait, sauf vous. Elle a mis une robe, comme on se fait propre, et elle n'est pas descendue.
- Il est trois heures. J'avais prévu deux heures. J'ai laissé passer l'heure. Je ne sais pas ce qu'on fait, ensuite. Je n'avais pas de plan au-delà.
V: On a faim, en général.
- C'est… oui. C'est exact. J'ai faim.
@ami
- J'ai cru que la seule façon honnête de finir était de finir avec. Et puis Nyx m'a demandé si je serais là mardi. J'ai dit oui. Sans réfléchir. J'ai menti pour la dernière fois, ou j'ai dit la vérité pour la première.
? Elle a le flacon dans la main. Le liquide est vert, d'un très joli vert.
> donner | On le confie à toute l'équipe. Pas à une seule personne. | Le flacon d'Iris est au laboratoire, dans une armoire à cinq clés. Elle n'en a qu'une.
- Cinq clés. Une pour Nyx.
V: Et une pour Rebecca.
- Rebecca n'acceptera jamais de… Vous croyez ?
> pain | D'abord, on mange. Le flacon attendra. | À trois heures du matin, vous avez partagé du pain avec Iris sous un citronnier. Le flacon était à côté du sel.
* Vous avez du pain dans la poche. Elle a un couteau à prélèvement. C'est le meilleur repas de l'année.
- Il manque quelque chose.
V: Du sel.
- Non. Je veux dire que je m'aperçois qu'il me manquait quelque chose.
=
- Je ne vous demande pas de me pardonner. Vous n'avez rien à me pardonner, c'est ce qui est agréable, chez vous. Je vous demande de me dire quand je redeviens une colonne.
V: Un chiffre, plutôt qu'une personne ?
- Oui. Faites-moi un signe. Dessinez une grenouille.
* Vous dessinez une grenouille dans la terre, avec le doigt. Elle est affreuse. Iris la regarde longtemps. « Il lui manque les pattes », dit-elle. Et elle se penche.
@romance
- J'ai autre chose à vous déclarer. C'est un résultat que je refusais de publier. Je le tenais pour une erreur de mesure. Je l'ai reproduit onze fois.
V: Quel résultat ?
- Quand vous entrez, je lève la tête.
* Elle dit cela en regardant le citronnier. Sa voix s'est fissurée au milieu, proprement, comme du verre.
- Je n'ai aucun droit à cela. Je le dis parce que j'ai décidé de ne plus rien garder dans une boîte sans étiquette.
? Le jour n'est pas encore là. On a tout le temps, et elle vient seulement de s'en apercevoir.
> etiquette | Et vous écririez quoi, sur l'étiquette ? | Sur l'étiquette de cette boîte-là, Iris a écrit votre nom. À l'encre verte.
- Votre nom. Je crois que j'écrirais simplement votre nom.
V: Alors je sais où me ranger.
> tete | Moi aussi. Depuis le ficus. | Vous avez dit à Iris que cela datait du ficus. Elle a demandé la date exacte.
- Le ficus ? Mais je n'avais rien dit d'intéressant. J'avais dit qu'il mourait.
V: Vous l'aviez changé de place.
- … Oui. Pour la lumière.
> non~ | Je lis votre résultat avec respect. Le mien est différent. | Vous avez dit non à Iris. Elle a classé la boîte, avec son étiquette, et l'a laissée ouverte.
- Je vous remercie de l'avoir dit clairement. Je redoutais davantage une réponse… bienveillante.
V: Vous n'avez pas à vous excuser d'avoir mesuré ça.
- Non. C'est ce qui m'étonne. Je cherche la faute, et je ne la trouve pas. J'ai ressenti quelque chose, je l'ai déclaré, personne n'est mort.
* Elle ajuste ses lunettes. Il n'y avait rien à ajuster.
V: Vous continuerez à lever la tête, quand j'entre ?
- Je le crains. C'est un réflexe acquis. Il deviendra amical, avec le temps. La littérature est assez encourageante.
- Le citron est mûr. Voulez-vous le partager ? C'est très acide. C'est de circonstance.
=
- Posons les conditions du protocole. Consentement éclairé, renouvelable, retirable à tout moment, par l'un ou par l'autre. J'y tiens. Vous comprenez pourquoi j'y tiens.
V: J'ai compris. Et je signe après avoir lu.
- Lu, vraiment ?
V: Les trois colonnes.
[adulte] * Elle retire ses lunettes. Sans elles, elle a l'air d'avoir oublié une langue et d'en retrouver une autre. C'est vous qu'elle embrasse, et c'est elle qui s'étonne. Le soleil du dôme s'allume. Il est six heures. Elle est toujours là.
[sobre] * Elle retire ses lunettes. Sans elles, elle a l'air d'avoir oublié une langue et d'en retrouver une autre. Elle pose sa main sur la vôtre, et c'est elle qui s'étonne. Le soleil du dôme s'allume. Il est six heures. Elle est toujours là.

# EVT160 Q09
* On a enlevé les vitres. Les trois. Le laboratoire est ouvert, il y a des bancs, des enfants de réfugiés le nez sur les fougères. Sur la porte : « Recherche ouverte. Entrez. Posez des questions. »
- Tout est publié. Les deux dossiers, l'alerte, les plans, le remède. Il n'y a plus un seul document secret dans cette pièce. Il y a un courant d'air.
Nyx: J'ai une question idiote !
- Asseyez-vous au premier rang.
* Sur la table, le premier patient. Un pompier, la main brûlée depuis l'hiver. Genesis, sans le lien. Iris prépare la dose. Rebecca est là, les bras croisés, brassard blanc.
@ami
? Iris a la seringue. Elle s'arrête. Elle vous regarde, puis elle regarde le pompier.
> demander | Hocher la tête vers le pompier. C'est à lui. | Iris a demandé trois fois au pompier s'il avait compris. Il a dit oui trois fois, puis il a posé une question.
- Avez-vous compris ce que nous allons faire ? Dites-le-moi avec vos mots. Pas les miens.
* Il le dit. Elle écoute jusqu'au bout. Elle lui demande encore deux fois. Farid aurait eu le temps de changer d'avis.
> rebecca | Laisser la place à Rebecca. | Rebecca a tenu la main du patient pendant qu'Iris injectait. Puis elle a tenu celle d'Iris.
Rebecca: Je tiens sa main. Vous, vous piquez. Et vous respirez, Iris. Vous ne respirez pas.
- Je respire.
Rebecca: Vous respirez MAL.
=
* La main du pompier se referme. Rose, neuve. Il plie un doigt, puis deux. Pour la première fois de toute son existence, Genesis vient de soigner quelqu'un, et de s'arrêter là.
Nyx: Il a pas clignoté ! Il est même pas violet !
- Non. Il est guéri. C'est le mot. Je l'avais presque oublié.
Rebecca: Dites-le encore.
- … Il s'arrête. Il s'arrête tout seul. Il fait ce que je lui avais demandé.
Rebecca: C'est du bon travail. C'est moi qui vous le dis. Vous dînez avec nous, mardi ?
- Mardi. Oui. Je serai là mardi.
* Dans son cahier, ce soir-là, sous la courbe, il y a un merle, une grenouille, une main. Et, très en bas de la page, minuscule, une petite femme à lunettes, qui regarde le lecteur. Elle a des pattes. Elle est plutôt réussie.
@romance
? Avant d'injecter, elle cherche votre visage dans la salle. Il y a trente personnes. Elle lève la tête.
> signe | Dessiner une grenouille dans l'air. | Au moment décisif, vous avez dessiné une grenouille dans l'air. Iris a ri, et sa main n'a pas tremblé.
* Vous tracez une grenouille avec le doigt. Elle la voit. Elle la voit très bien.
- Merci. Bien. … Monsieur, dites-moi avec vos mots ce que nous allons faire.
> regard | Soutenir son regard. C'est tout. | Vous étiez au troisième rang quand Genesis a soigné quelqu'un. Iris a trouvé votre visage tout de suite.
* Vous ne faites rien. Vous êtes là. C'est mesurable, elle l'a reproduit onze fois.
- Très bien. Allons-y. Tous ensemble.
=
* La main du pompier se referme, neuve. Un grand bruit : c'est toute la salle qui recommence à respirer. Rebecca pleure franchement. Nyx applaudit avec les pieds.
Nyx: Hé, doc ! J'ai changé d'avis ! J'veux bien guérir ! Mais mardi, là, j'ai un truc !
- Quand vous voudrez. Vraiment, Nyx. Quand VOUS voudrez.
* Tard, chez elle, plus rien n'est étiqueté. Les stylos sont avec le sucre. Elle a ouvert la cloche de la fougère.
- J'ai signé quelque chose, aujourd'hui. La fiche de recherche ouverte. C'est la première fois depuis 2043 que ma main ne m'a pas fait horreur.
V: Et ce lit ? Tu y dors ?
- Je ne sais pas encore. Je n'ai pas assez de données. Il me faudrait un second observateur.
[adulte] * Elle ôte ses lunettes, les pose sur la boîte marquée « Et après », et laisse la lampe allumée un moment. Elle a dit qu'elle voulait bien être vue. Puis elle tend la main vers l'interrupteur, et ce n'est pas pour disparaître.
[sobre] * Elle ôte ses lunettes, les pose sur la boîte marquée « Et après », et s'endort dans le fauteuil de lecture au milieu d'une phrase. Vous laissez la lampe allumée. Elle a dit qu'elle voulait bien être vue. Au matin, il y a une grenouille dessinée sur votre badge.
`,
  talks: `
Le ficus a fait une feuille. Je n'y suis pour rien. | Félicitations. => Je lui transmettrai. | Vous y êtes pour quelque chose. => … J'ai tourné le pot de dix degrés. Mardi. C'est peu.
On m'a demandé de goûter un gâteau. J'ai demandé la composition. | Et alors ? => On m'a répondu : « du gâteau ». L'échantillon était concluant. J'ai pris une seconde mesure. | C'était Bruno ? => Il attendait mes conclusions. J'ai écrit : « Très bon. » Il l'a encadré.
Savez-vous qu'un champ de fougères est, techniquement, un seul individu ? | C'est effrayant. => Oui. C'est joli aussi. J'ai mis longtemps à garder les deux idées ensemble. | C'est joli. => Oui. Et effrayant. Vous voyez, on y arrive.
Nyx m'a appelée « doc » en me tapant dans le dos. | Vous avez mal ? => Légèrement. Je n'ai pas l'intention de le signaler. | Elle vous aime bien. => L'hypothèse est séduisante. Je m'efforce de ne pas influencer le résultat.
J'ai donné un nom à quelque chose, ce matin. Je m'étais juré de ne plus le faire. | À quoi ? => À une luciole. Elle s'appelle Lucie. Je n'ai pas cherché très loin. | C'est une bonne chose. => Elle n'est pas dangereuse. J'ai vérifié deux fois.
Rebecca m'a laissé une assiette. Avec un couvercle. Sans mot. | C'est un mot. => C'est ce que je me suis dit. J'ai rapporté l'assiette lavée. C'est ma réponse. | C'était bon ? => C'était assaisonné. On n'assaisonne pas pour quelqu'un qu'on déteste. J'ai cherché des contre-exemples.
Une petite fille m'a demandé si j'étais gentille ou méchante. | Qu'avez-vous dit ? => Que j'étais désolée, et que je travaillais. Elle a trouvé ça raisonnable. | Elle a de bonnes questions. => Je l'ai inscrite au premier rang.
Il est minuit. Je vais dormir. Dans un lit. Je vous l'annonce comme un fait. | Bonne nuit, Iris. => Bonne nuit. … C'est curieux. Cela fonctionne mieux quand on vous le dit. | Dans le lit ? => Allongée. Oui. L'horizontale a des vertus que l'on sous-estime.
`
};
