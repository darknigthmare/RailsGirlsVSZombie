# 12 — Direction artistique et audio

## L'image en une phrase

**Des héroïnes peintes dans un monde photographié sous la pluie.** Aplats et contours nets pour elles, matières réalistes pour le reste, une seule lumière pour tous. La mise en œuvre next-gen est en [page 19](19-rendu-next-gen.md). Le regard sait toujours où aller.

## Palette

| Rôle | Couleur | Usage |
|---|---|---|
| Encre | `#171820` | Fond, interface |
| Prune | `#403449` | Panneaux |
| Rose Siège | `#E8AFD0` | Marque, charge, joueur |
| Menthe réseau | `#54A88A` | Générateur en bonne santé |
| Ambre | `#FFCC66` | Tir, attention |
| Sang | `#8C202B` | Gore, danger |
| Violet Genesis | `#8B5CF6` | Mutation, Omega |

Les six premières viennent du prototype. **Le violet est réservé à Genesis** : ni décor, ni bonus, ni interface n'en porte. Nyx fait exception, volontairement : c'est un indice.

## Personnages

- Cel-shading à trois tons, contour variable plus épais à l'extérieur, reflets de cheveux dessinés.
- Proportions adultes : 7 à 7,5 têtes. Mâchoires, mains et cous définis. Yeux stylisés sans dépasser un quart du visage en hauteur.
- Mâchoire fine, nez discret, menton court. Le relief sert à reconnaître, jamais à durcir ([D234](17-decisions.md)).
- Joues pleines et mâchoire en courbe continue, sans creux sous la pommette, sous toutes les lumières ([D267](17-decisions.md)).
- Ovale fin, le plus large aux pommettes, menton court et net, occiput rond. Nez posé par sa pointe et une ombre courte, jamais par une arête. Œil bombé sous une paupière qui a son pli, des cils d'un seul geste vers la tempe. Lèvre du haut dans l'ombre, lèvre du bas en lumière, bord fondu. Les yeux prennent 15 à 18 % de la hauteur du visage. Les joues et le nez ont une ombre rosée, douce, jamais brune. La peau du visage est le point clair de l'image ([D280](17-decisions.md)).
- Cheveux qui naissent en mèches et en duvet, avec une ombre douce sur le front ; jamais un bord en créneaux ([D266](17-decisions.md)).
- Mèches aux bords lisses : aucun pointillé, de près comme au créateur.
- Chevelure dessinée par touffes : deux à quatre mèches de largeurs inégales, courbes, qui se rejoignent à la pointe. Un seul dôme de la frange à la nuque, un ourlet qui descend au milieu du dos, une frange en virgules qui habille le front. Aucune planche, aucune coque d'écailles. De dos, la vue du combat, la masse se lit avant le brin. Les longueurs reposent sur l'étoffe, sans entrer dans le dos ni dans une cape, et aucune coiffure ne casse sur l'épaule ([D281](17-decisions.md)).
- Silhouette sportive et souple : cou long, épaules tombantes, poignets et chevilles fins, mollet haut. Bras galbé : épaule ronde, coude osseux, avant-bras effilé jusqu'au poignet. Au repos comme au poste, le poids porte sur une jambe : sa hanche monte, l'autre genou plie, les épaules penchent à l'inverse. L'étoffe plisse où le corps plie, et montre ses coutures et l'épaisseur de ses ourlets. Le dos, vu pendant tout le combat, passe avant la face ([D282](17-decisions.md)).
- Un matériau dominant par héroïne : cuir pour Morgan, verre pour Akira, laine pour Freya.
- 24 expressions, 15 visèmes. La bouche suit le texte de la réplique.
- Peau : la lumière diffuse sous la surface, l'ombre rougit au bord et les oreilles à contre-jour. Visage : pommettes, nez, lèvres et menton ont un vrai relief, l'ombre du nez et de la frange suit la lumière. Cheveux : deux reflets étirés le long de la fibre, brins détachés, racines sombres et pointes fines ([D176](17-decisions.md)). Étoffes : trame, coutures et piqûres en relief. Cuir au grain patiné sur l'arête ; métal, laque et vernis reflètent un horizon dessiné. Le tout tient dans les mêmes programmes, dès la qualité Basse ([D148](17-decisions.md)).
- 28 gestes par héroïne, produits par le code ([D125](17-decisions.md)).

## Infectés

Semi-réalistes, sales, asymétriques. L'horreur vient du **mouvement** : une hanche qui ne suit pas, une tête qui regarde ailleurs. Pas de sadisme, pas de plan insistant.

## Décors

Chaque carte a une couleur, une source de lumière et un repère visible de partout. Le champ de tir reste moins saturé que les personnages et les effets. Les surfaces où l'on tire sont lisibles : ce qui explose est marqué de jaune et noir.

## Signatures visuelles

Ashley étoiles roses · Raven ombres rouges · Akira pixels · Victoria or · Elena étincelles · Jillian argent · Nyx violet acide · Morgan feu · Rebecca croix de lumière · Sasha éclairs · Luna notes · Scarlet brume écarlate · Mei petits robots · Freya givre · Carmen sable · Iris motifs cellulaires · Bianca traînées · Yuki pétales · Roxanne ondes · Aurora plasma blanc-bleu.

## Mouvement

| Objet | Règle |
|---|---|
| Cheveux et tissus | Ressort amorti, borné, indépendant de la fréquence d'image |
| Pilote | Elle regarde la cible 100 ms avant le canon |
| Arme | Le recul part du canon, traverse la plateforme, finit dans les cheveux |
| Interface | 120 ms pour apparaître, jamais pendant une alerte |
| Morts | Trois variantes au minimum par espèce de la slice |

« Mouvements réduits » coupe balancements, secousses et zooms.

## Effets

Priorité d'affichage : signal d'attaque > impact > tir > ambiance > décor. Quand le budget de particules est plein, on supprime par la fin de la liste. Aucun flash plein écran de plus de 3 Hz ; « flashs réduits » remplace le blanc de Judgment par un fondu.

## Son

**L'oreille prévient, l'œil confirme.** Tout signal dangereux a un son unique, spatialisé, qui perce le mixage.

- Sept bus : maître, musique, armes, ennemis, voix, ambiance, interface.
- Une alerte baisse la musique de 6 dB et les armes de 3 dB pendant 0,4 s.
- 64 voix simultanées, 32 au niveau Compact. Les alertes ne sont jamais coupées.
- Chaque arme a quatre couches : attaque, corps, mécanique, queue de réverbération propre à la carte.
- Les vingt alternatives ont leur voix à elles : tir, recharge, fin de tir et suites, loin de l'arme d'origine ([D165 à D167](17-decisions.md)).
- La chaleur s'entend (voir [page 03](03-combat.md#chaleur)) : le tir monte de ton, puis le canon grésille à partir de 50.
- L'impact dit la matière touchée : quinze matières, les mêmes que celles que l'œil voit. Les douilles tombent sur le sol de la carte.
- L'écho se calcule sur la forme du lieu et change quand le rail change d'espace ([D197](17-decisions.md)).
- La distance, la hauteur et les murs s'entendent ; une option choisit **casque** ou **haut-parleurs** ([D196](17-decisions.md)).
- Un mur retient le son, jamais une alerte. Ce qui est derrière la pilote est plus sourd. À Blackwood Forest, la direction des cris ment ; celle des alertes, non.
- **Grand Siège** : l'écho revient de loin, la foule de la plaine gronde au fond, et seuls ceux qui atteignent le mur passent au premier plan ([D169](17-decisions.md)).
- Un objet spécial gagné se dit en trois notes : acier, verre ou cloche ; la vitrine s'ouvre sur deux ([D168](17-decisions.md)).
- Les graves reculent et les écarts se resserrent en **mode nuit** ; **mono** envoie la même chose aux deux oreilles. Les deux sont coupés par défaut.

### Voix

Aucune voix enregistrée. Chaque héroïne a un timbre synthétique : effort, choc, murmure de la longueur du sous-titre. Elle parle peu, une réplique toutes les quinze secondes environ au plus fort, jamais pendant une alerte ([D116](17-decisions.md)). Une option, coupée par défaut, fait lire le texte par une voix déjà installée sur l'appareil.

### Musique

Identité : **synthwave industrielle + cordes + voix féminine sans paroles**. Le thème principal compte cinq notes. Il manque toujours la dernière, jusqu'à la fin de la campagne.

Cinq couches qui s'empilent selon la pression : pouls, basse, batterie, guitare, voix. Les transitions se font à la mesure.

Le **combo** ajoute quatre parties par-dessus, à 10, 25, 50 et 100, chacune dans son registre pour s'entendre même quand les cinq couches jouent. Elles entrent au temps suivant ([D195](17-decisions.md)).

- Une phrase sur quatre porte le motif de la pilote, dans la tonalité du lieu.
- Chaque phase de boss monte d'un demi-ton et presse le tempo de 3 %. L'enrage ouvre toutes les couches.
- Quand une règle se joue au tempo (Luna, *Apocalypse Concert*, *Sync*, Hive Heart), la musique prend ce tempo et s'y cale ([D117](17-decisions.md)).

| Usage | Nombre |
|---|---:|
| Campagne, une par carte | 20 |
| Boss | 15 |
| Elysium | 10 |
| Rythme et karaoké | 30 |
| Menus | 5 |
| Fins de campagne, une chacune ([D118](17-decisions.md)) | 5 |
| Festivals d'Elysium : guitare claire, orgue désaccordé, chœur et clochettes, valse lente | 4 |

**Slice** : un thème de carte à cinq couches, un thème de boss, une ambiance de menu, une de victoire.

### Son du silence

Quand le réseau s'éteint, tout se coupe pendant une seconde. Seul reste le grésillement du néon rose, déjà éteint, au bout de l'avenue.

## Provenance

Tout asset est original ou sous licence compatible, avec source, auteur, licence et empreinte dans un [manifeste](../provenance.md), que les tests comparent au dépôt. Une génération par IA se déclare comme telle. Rien n'est extrait d'un autre jeu. Un placeholder porte `placeholder` dans son identifiant, et une version publique n'en contient aucun.
