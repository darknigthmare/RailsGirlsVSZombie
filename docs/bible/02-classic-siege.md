# 02 — Classic Siege, la boucle

Mode prioritaire (`MODE001`). Tous les chiffres de cette page viennent de [`data/classic-siege.json`](data/classic-siege.json).

## La partie en un schéma

```
CHOIX            JOURNÉE (×10 max)                      FIN
héroïne   →  construire → combattre → bilan → boutique  →  Judgment → boss → victoire
arme              ↑                              │              ↑
crise             └──────── charge < 100 % ──────┘── 100 % ─────┘
```

**Défaite** dans trois cas seulement, toujours annoncés à l'écran (dernier générateur debout, charge manquante au matin du dernier jour, enrage du boss 30 s avant) :
- *Réseau éteint* : plus aucun générateur debout.
- *Fenêtre manquée* : charge inférieure à 100 % à la fin du jour 10.
- *Débordement* : le boss n'est pas abattu avant son enrage (180 s).

## Les dix journées

La menace réelle est `arrondi inférieur(menace × densité 2 × crise)`. La colonne « Infectés » donne la moyenne simulée en Crise I.

| Jour | Durée | Menace | Infectés | Nouveauté | Ce que le joueur apprend |
|---:|---:|---:|---:|---|---|
| 1 | 30 s | 20 | 20 | Walker | Viser, recharger |
| 2 | 40 s | 30 | 24 | Runner | Choisir sa cible |
| 3 | 45 s | 40 | 31 | Flancs | Se déplacer |
| 4 | 50 s | 60 | 40 | Brute | Tenir le tir, gérer la chaleur |
| 5 | 60 s | 90 | 57 | Événement mineur | Accepter de perdre un peu |
| 6 | 60 s | 120 | 64 | Spitter | Prioriser la distance |
| 7 | 75 s | 160 | 84 | Brute escortée | Percer une formation |
| 8 | 90 s | 200 | 103 | Événement majeur | S'adapter |
| 9 | 90 s | 260 | 132 | Tout ensemble | Trier |
| 10 | 120 s | 320 | 159 | Dernière chance | Tenir |

Sur M001, au jour 3, tous entrent par les deux rues, par paires, au même instant ; au jour 7, chaque Brute arrive entourée des six Walkers les plus proches ([D287](17-decisions.md)). C'est la même horde, autrement rangée.

### Rythme interne

| Segment | Durée | Budget | Rôle |
|---|---:|---:|---|
| Préparation | 10 % | 10 % | Regarder, se placer |
| Montée | 30 % | 30 % | Installer la formation |
| Pic | 40 % | 45 % | Décisions sous pression |
| Relâche | 20 % | 15 % | Respirer, finir les restes |

Un infecté n'apparaît jamais dans le champ proche ni sur une installation. L'entrée d'une unité spéciale est annoncée au moins 1,2 s avant.

### Fin de journée

À zéro seconde, les apparitions cessent et le réseau émet une **impulsion** qui abat les survivants. Ils ne rapportent rien. Tuer jusqu'au bout reste donc payant.

## Générateurs et charge

Charge gagnée chaque soir = somme des `charge × intégrité / intégrité max` des générateurs. Un générateur détruit ne produit rien.

**La tension est voulue.** Cinq Standard Defender intacts donnent 7,5 % par jour, soit 75 % en dix jours. Il faut investir pour gagner. Huit emplacements au moins sur chaque carte, donc trois libres au départ ([D285](17-decisions.md)).

| ID | Nom | Intégrité | Charge/jour | Prix | Cases | Effet | Slice |
|---|---|---:|---:|---:|---|---|:-:|
| GEN01 | Standard Defender | 100 | 1,5 | 400 | 2×2 | Aucun | ✔ |
| GEN02 | Iron Bastion | 220 | 1 | 650 | 3×2 | Attire les Brutes à moins de 6 cases | ✔ |
| GEN03 | Compact Cell | 60 | 1 | 250 | 1×1 | Tient dans les recoins | |
| GEN04 | Turbo Reactor | 75 | 3 | 750 | 2×2 | Fragile, visible de loin | ✔ |
| GEN05 | Guardian Shield | 130 | 0,5 | 900 | 2×2 | −20 % de dégâts à 6 cases, non cumulable | ✔ |
| GEN06 | Repair Nexus | 100 | 0,5 | 850 | 2×2 | Rend 10 % au bilan, à 4 cases, sans résurrection | ✔ |
| GEN07 | Frost Core | 110 | 1 | 800 | 2×2 | −20 % de vitesse à 4 cases | |
| GEN08 | Tesla Nexus | 120 | 1 | 850 | 2×2 | Interrompt un infecté toutes les 8 s | |
| GEN09 | Solar Phoenix | 80 | 0,5 à 3 | 600 | 3×2 | Dépend de la [météo](19-rendu-next-gen.md#météo) du lendemain, affichée | |
| GEN10 | Reserve Vault | 150 | 0 | 700 | 2×2 | Garde 10 points d'excédent pour un second tir | |
| GEN11 | Genesis Core | 140 | 2,5 | 1200 | 3×3 | Double les échantillons, attire les mutants | |
| GEN12 | Omega Reactor | 200 | 5 | 2000 | 3×3 | Campagne terminée uniquement | |

La réserve du GEN10 se lit pendant le siège : points gardés sur dix, puis « Second tir prêt » face au boss ([D191](17-decisions.md)).

Les effets de GEN02 et GEN11 sur les cibles sont des ajouts de cette édition : ils donnent à chaque générateur une raison d'être *placé*, et pas seulement acheté.

**Placement** : grille, rotation, aucun chevauchement. Le jeu refuse un placement qui bloque les rails ou ferme tous les chemins ennemis.

**Améliorations** : une branche par générateur, trois rangs, à 25, 50 et 75 % du prix d'achat. Production +10 % par rang, Résistance +15 % par rang, ou Utilité (portée +1 case par rang, recharge −15 % pour Tesla).

**Réparation** : 2 crédits par point, entre les journées. Un générateur détruit se rachète au prix plein.

## Économie de la partie

| Source | Crédits |
|---|---:|
| Départ | 400 |
| Point de menace éliminé | 5 (Walker 5, Runner 10, Spitter 25, Brute 40) |
| Journée tenue | 150 |
| Générateur intact au bilan | 20 |

Revenu simulé d'un joueur régulier, hors bonus d'intégrité : environ 250 au jour 1, 650 au jour 6, 1 150 au jour 9.

## Boutique

Deux temps chaque soir :

1. **Une carte gratuite parmi trois** ([page 09](09-roguelite.md)).
2. **Les étals** : trois offres au niveau 1. Réparation et générateurs sont toujours disponibles, hors tirage.

| Offre | Prix | Offre | Prix |
|---|---:|---|---:|
| Module puissance (+12 %, 6 rangs) | 250, puis +150 par rang | Drone | 300–1500 |
| Module refroidissement (+15 %, 4 rangs) | 200, puis +100 par rang | Défense personnelle | 200–1000 |
| Arme principale | 500–2500 | Protection | 150–800 |
| Arme secondaire | 350–1800 | Technologie | 500–2500 |
| Carte supplémentaire | 100–1200 | Ravitaillement | 50–400 |

- **Renouveler** : 50 crédits, +25 à chaque fois, plafond 250, remis à zéro chaque jour. Refusé si tout est verrouillé.
- **Verrouiller** : une offre garde son objet et son prix jusqu'au lendemain. Disponible au niveau 2 (dès le niveau 1 dans la slice).
- **Raretés** commune / peu commune / rare / épique / légendaire : 45/28/17/8/2 % au jour 1, jusqu'à 25/25/25/18/7 % au jour 10, par interpolation linéaire.
- **Niveaux permanents 1 à 10** : 3, 3, 4, 4, 4, 5, 5, 5, 6, 6 emplacements. Niveau 4 : renouvellement −20 %. Niveau 5 : famille favorite. Niveau 7 : épique garantie après trois boutiques sans. Niveau 8 : comparateur. Niveau 10 : légendaire garantie après cinq boutiques sans.
- **Jamais d'achat inutile** : l'étal affiche l'effet avant/après, y compris le nombre de coups pour tuer un Walker.

## Crises

| Crise | Menace | Pour qui | Récompenses | Taux de victoire simulé |
|---|---:|---|---:|---|
| 0 Initiation | ×0,6 | Première partie | ×0,8 | Débutant 70–91 %, régulier 100 % |
| I Alerte | ×1 | Joueur régulier | ×1 | Régulier 67–90 %, expert 100 % |
| II Brèche | ×1,25 | Bon joueur | ×1,25 | Régulier 1–2 %, expert 94–100 % |
| III Effondrement | ×1,5 | Expert | ×1,6 | Expert 93–95 % (M60, Minigun), 6 % (Cryo seule) |
| IV Extinction | ×2 | Équipement permanent requis | ×2,2 | 0 % avec l'arsenal de départ |

Ces taux portent sur 150 parties simulées par arme, avec un tireur théorique et sans arme secondaire ni défense personnelle. Ils disent que la courbe a une forme saine, pas que le jeu est équilibré. Deux points à surveiller en test réel : la marche entre I et II est raide pour un joueur régulier, et la Cryo seule s'effondre en III faute de dégâts de zone.

**Mesure dans le vrai jeu** ([D242 à D244, D250, D251](17-decisions.md)) : robot tireur, seul, Ashley, M001, 40 ou 80 graines par case, `tools/balance/robot.mjs`. Ces taux sont la référence du réglage. Cibles : débutant 13 à 42 % en Crise 0 avec la M60, régulier 73 à 89 % en Crise I.

| Crise | Débutant (M60) | Débutant (Minigun) | Débutant (Cryo) | Régulier (M60) | Régulier (Minigun) | Régulier (Cryo) | Bon (M60) |
|---|---:|---:|---:|---:|---:|---:|---:|
| 0 | 30 % | 55 % | 50 % | 100 % | | | 100 % |
| I | 0 % | | | 70 % | 79 % | 85 % | |
| II | | | | 23 % | | | 100 % |
| III | | | | | | | 100 % |

Repris sur 40 graines après le nouveau rangement des jours 3 et 7 ([D287](17-decisions.md)), sans écart qui dépasse l'erreur : débutant 28, 60 et 55 % ; régulier 68, 72 et 78 % en Crise I, 20 % en II ; bon 100 % en III. Les cases de la Crise 0 à 100 % n'ont pas été reprises. Dans le même lot de graines, les anciennes règles donnent 25 % au débutant.

Une case vaut à environ 10 à 15 points près. La main compte beaucoup : en Crise I, avec la M60, une erreur de visée de 1°, 1,2° (régulier) ou 1,4° donne 100, 70 ou 28 %. Le robot n'a ni arme secondaire ni défense achetée. Le tireur théorique du premier tableau gagne plus souvent que le robot débutant en Crise 0. Seuls de vrais essais trancheront.

La crise change le *nombre* d'infectés, jamais leurs points de vie en cachette.

## Assaut final

1. **Le choix.** À 100 %, au bilan, le joueur peut lancer Judgment. Il peut aussi jouer les jours restants pour s'équiper, au risque de reperdre son réseau : la charge acquise ne baisse pas, mais *réseau éteint* reste une défaite.
2. **Le tir.** Quatre secondes de rayon orbital, guidé par le joueur. Il vide la carte, coupe tous les générateurs et ouvre le sol.
3. **Le boss.** Executioner entre. Trois phases, 105 à 125 s pour un joueur régulier en Crise I simulée. Détails en [page 07](07-boss.md).
4. **La dernière image.** Silence, neige de cendres, puis la musique d'Elysium. L'héroïne choisie prend la pose. Une touche passe au bilan ([D270](17-decisions.md)).

## Après la partie

Bilan : rang, précision, générateurs sauvés, meilleur combo, cause de la défaite en une phrase.

**Score sur 100** = 40 × intégrité moyenne du réseau + 25 × précision (plafonnée à 80 %) + 20 × jours d'avance (plafonnés à 3) + 15 × vitesse sur le boss. Rangs : D < 40, C < 55, B < 70, A < 85, S < 95, SS < 100, SSS = 100.

**Même vaincu, on gagne** : 40 % des récompenses au prorata des jours tenus, maîtrise de l'arme conservée. Aucune perte d'objet permanent.

## Événements de journée

Un majeur au plus par journée, jamais avant le jour 5. Toujours annoncés à la boutique la veille, avec leur poids et la réponse possible, puis rappelés en grand à l'aube du jour même.

**Dans Classic Siege**, un événement mineur tombe au jour 5 et un majeur au jour 8, sans rien cocher ; les autres jours n'en ont pas ([D193](17-decisions.md)). Le ciel n'y compte toujours pas, sauf la pluie et le brouillard quand ils sont l'événement du jour ([D42](17-decisions.md)). Le jour de brouillard, les deux projecteurs sont déjà allumés et le restent la moitié du jour.

**« Siège complet »** ajoute, sur la même partie : un ciel dont la pluie, le vent et la brume comptent chaque jour ; un événement possible tous les jours à partir du 5, deux fois sur trois ; le bestiaire entier au lieu des quatre espèces du tableau. La super-arme se choisit dans les deux cas.

**Ailleurs** : le Daily Challenge a déjà les événements de Siège complet, rien n'y change. Le Grand Siège n'a ces événements qu'avec « Siège complet » : sa courbe a été réglée sans eux. Une partie enregistrée avant ce changement se termine sans événement, telle qu'elle a commencé ([D194](17-decisions.md)). Les huit mutations sont en [page 06](06-bestiaire.md).

| ID | Événement | Poids | Effet | Réponse possible |
|---|---|---|---|---|
| EVH01 | Brouillard | Mineur | Visibilité à 20 m, silhouettes en contre-jour | Projecteur, armes de zone |
| EVH02 | Panne locale | Mineur | Un générateur s'arrête 15 s | Le défendre quand même |
| EVH03 | Meute | Mineur | 30 % du budget en Runners | Minigun |
| EVH04 | Renfort élite | Majeur | Un élite, prime ×2 | Garder ses munitions |
| EVH05 | Pluie | Mineur | Électricité +25 %, feu −25 % | Changer d'élément |
| EVH06 | Blackout | Majeur | Nuit, yeux luisants | Viser les yeux |
| EVH07 | Ravitaillement | Mineur | Caisse à garder 20 s | +200 crédits, 10 % de chance d'un coffre |
| EVH08 | Mutation | Majeur | Un quart des infectés mute | Abattre les mutants en premier |
| EVH09 | Rail bloqué | Majeur | Moitié du rail coupée 25 s | Tirer sur l'épave |
| EVH10 | Accalmie | Mineur | −30 % de menace, −30 % de revenu | Construire |
