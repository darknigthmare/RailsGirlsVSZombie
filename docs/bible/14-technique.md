# 14 — Technique

## Le moteur : Unreal Engine 5.9

Le jeu vise un rendu AAA avec Lumen, nuages volumétriques, météo et eau réaliste ([page 19](19-rendu-next-gen.md)). **Lumen est une technologie d'Unreal : le jeu final se fait donc sur Unreal, pas sur Three.js.** Refaire l'équivalent dans un navigateur coûterait un moteur entier, pour un résultat inférieur.

Le prototype web n'est pas jeté. Il devient le **laboratoire de règles** : rapide à modifier, jouable par un lien, il sert à vérifier boucle, économie et équilibrage. Il ne prétend jamais montrer la qualité visuelle finale.

| Sujet | Choix | Pourquoi |
|---|---|---|
| Moteur | Unreal Engine 5.9, version figée par jalon | Lumen, Nanite, nuages, Niagara, Chaos réunis |
| Code | C++ pour les règles, Blueprint pour l'assemblage et la mise en scène | Règles testables, contenu rapide à régler |
| Compétences | Gameplay Ability System à évaluer au lot L4 | 20 kits et 200 cartes à empiler |
| Horde | Mass et animation sur GPU au loin, squelettes complets de près | Nombre et qualité ensemble |
| Interface | UMG et Common UI | Manette, souris et tactile dans un même système |
| Son | MetaSounds et Quartz | Musique en couches, à la mesure |
| Versions | Git LFS au départ, Perforce si l'équipe grandit | Fichiers binaires lourds |
| Laboratoire | Vite, Three.js, simulateur Node | Déjà en place |

**À savoir** : Unreal demande une machine de développement avec un vrai GPU. L'environnement de code actuel du dépôt n'en a pas : il peut écrire et vérifier du code et des données, pas juger une image. La licence et les redevances d'Epic sont à lire avant toute vente ; elles n'ont pas été vérifiées ici.

## Plateformes

| Plateforme | Place |
|---|---|
| PC, PS5, Xbox Series X et S | Cibles de la 1.0 |
| Switch 2 | Cible de la 1.0, niveau Compact, à confirmer par un test |
| Navigateur | Laboratoire seulement. Le web d'Unreal 5.9 est expérimental et sans Nanite |
| Mobile | Hors 1.0 : le rendu mobile d'Unreal ne gère ni Lumen ni les nuages volumétriques |
| PS4, Xbox One | Non : Lumen n'y fonctionne pas |

## Architecture cible

```
game/                     projet Unreal
  Source/SiegeSim/        règles pures : combat, horde, générateurs, boutique, boss, météo
  Source/DeadSiege/       acteurs, caméra, entrées, liaison avec SiegeSim
  Source/SiegeTests/      tests automatisés
  Content/                cartes, personnages, matériaux, Niagara, sons
docs/bible/data/          chiffres partagés, lus par le jeu ET le laboratoire
src/                      laboratoire web (prototype actuel)
tools/bible/              simulateur d'équilibrage
```

**La règle qui compte** : `SiegeSim` ne connaît ni acteur, ni rendu, ni horloge. On peut y jouer une partie entière en ligne de commande. C'est ce qui rend l'équilibrage, les tests et la coop possibles. La beauté lit l'état du jeu et ne le modifie jamais.

**Une seule source de chiffres** : `classic-siege.json` est importé par Unreal. Personne ne ressaisit un nombre dans un Blueprint.

## Simulation

- Pas fixe de 60 Hz, quatre pas de rattrapage au plus par image, interpolation au rendu.
- IA à 20 Hz de près, 5 Hz au loin.
- Aléa à graine, un flux par système (horde, boutique, butin, météo, cosmétique). Même graine + mêmes entrées = même partie sur une même version.
- Chaos anime débris, tissus et corps. Il ne décide jamais d'un dégât.
- Événements typés : `Fire`, `Hit`, `Damage`, `ArmorBreak`, `LimbDetach`, `Death`, `Reward`, `GeneratorDown`, `WeatherChange`, `DayEnd`. Une récompense par mort, jamais plus.

## États

```
BOOT → MAIN_MENU → CHARACTER_SELECT → LOADOUT → CONSTRUCTION → COMBAT
COMBAT → DAY_RESULTS → SHOP → CONSTRUCTION
DAY_RESULTS → FINAL_ASSAULT → VICTORY | DEFEAT
COMBAT → DEFEAT
PAUSE depuis COMBAT et FINAL_ASSAULT
MAIN_MENU ↔ ELYSIUM, WARDROBE, PHOTO_MODE
```

Toute transition absente de cette liste est une erreur levée en test.

## Données

Fiche commune : `id, name, category, dependencies, assets, contentRating, status, license, version`. Un fichier manquant vaut `null`, jamais un faux chemin.

Validation à chaque build : identifiants uniques, références résolues, aucun cycle, licences renseignées, statut prouvé.

## Sauvegarde

- `schemaVersion` + migrations testées ; la sauvegarde précédente est gardée.
- Trois blocs : profil, partie en cours, options. Sauvegarde en nuage par la plateforme.
- Écriture à chaque intermission. Reprise au début de la boutique, avec l'état des graines : recharger ne change pas les offres.
- Un achat est une transaction : solde vérifié, débit et objet écrits ensemble, identifiant unique.

## Performance

| Niveau | Images/s | Infectés actifs | Foule lointaine |
|---|---:|---:|---:|
| Compact | 60 visés, 30 au minimum | 120 | 300 |
| Performance | 60 | 200 | 1 000 |
| Qualité | 30 | 300 | 2 000 |
| Cinéma | 60 et plus | 300 | 2 000 |

Cibles non mesurées. Le détail du budget GPU est en [page 19](19-rendu-next-gen.md#budgets). Le nombre d'infectés *présents* dépend de la crise, jamais du niveau graphique : une même partie se joue pareil partout.

- **Saccades** : shaders compilés au premier lancement avec une barre honnête, puis préparés pendant la boutique. Aucune compilation en combat.
- **Chargements** : moins de 5 s vers une partie sur SSD, relance immédiate après une défaite.
- **Mesure de référence** : jour 9 en Crise III, sous l'orage, 95ᵉ centile du temps d'image, sur une machine réelle par niveau. Un dépassement bloque la livraison.

## Coop

2 à 4 joueurs, serveur autoritaire, prédiction du déplacement, reconnexion complète. Fait partie de la 1.0, après la slice. Rien dans la slice ne doit l'empêcher ; rien ne doit l'anticiper.

## Chaîne d'assets

Sculpture haute définition → maillage de jeu ou Nanite → matériaux PBR ou stylisés → rig → tissu et cheveux → niveaux de détail → import automatisé → contrôle → aperçu en jeu, sous quatre météos.

| Asset | Cible de départ |
|---|---|
| Pilote | 80 000 à 120 000 triangles hors cheveux, textures 4K, version gros plan |
| Arme de tourelle | 60 000 à 100 000 triangles, pièces mobiles séparées |
| Infecté proche | 25 000 à 40 000 triangles, quatre niveaux de détail |
| Boss | 150 000 à 300 000 triangles, zones destructibles |
| Décor | Nanite, densité de matière homogène à la distance du rail |

Les personnages gardent la taille de leur fiche : 1 unité Unreal = 1 cm. Une génération par IA ou un scan est un point de départ : il repasse par la même chaîne et le même contrôle.

## Sécurité et publication

Aucun secret dans le client ni le dépôt. Aucune donnée personnelle collectée. Micro local et facultatif. Aucun déploiement en production sans accord explicite.
