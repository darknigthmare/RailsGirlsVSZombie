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
- Un matériau dominant par héroïne : cuir pour Morgan, verre pour Akira, laine pour Freya.
- 24 expressions, 15 visèmes. La bouche suit le texte de la réplique.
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
- La chaleur s'entend (voir [page 03](03-combat.md#chaleur)).

### Musique

Identité : **synthwave industrielle + cordes + voix féminine sans paroles**. Le thème principal compte cinq notes. Il manque toujours la dernière, jusqu'à la fin de la campagne.

Cinq couches qui s'empilent selon la pression : pouls, basse, batterie, guitare, voix. Les transitions se font à la mesure.

| Usage | Nombre |
|---|---:|
| Campagne, une par carte | 20 |
| Boss | 15 |
| Elysium | 10 |
| Rythme et karaoké | 30 |
| Menus | 5 |

**Slice** : un thème de carte à cinq couches, un thème de boss, une ambiance de menu, une de victoire.

### Son du silence

Quand le réseau s'éteint, tout se coupe pendant une seconde. Seul reste le néon rose qui grésille au bout de l'avenue.

## Provenance

Tout asset est original ou sous licence compatible, avec source, auteur, licence et empreinte dans un manifeste. Une génération par IA se déclare comme telle. Rien n'est extrait d'un autre jeu. Un placeholder porte `placeholder` dans son identifiant, et une version publique n'en contient aucun.
