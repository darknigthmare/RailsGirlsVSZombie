# 14 — Technique

## Le moteur : le web d'abord, Unreal en vue

Le jeu se fait **dans le navigateur, avec Three.js et WebGL 2**. Il s'ouvre par un lien, se corrige en quelques secondes et n'impose aucun achat. Une version Unreal Engine viendra peut-être ensuite : tout est rangé pour qu'elle reprenne les règles et les chiffres sans les réécrire.

| Sujet | Web (en cours) | Unreal (plus tard) |
|---|---|---|
| Rendu | Three.js, WebGL 2, matériaux et effets maison | Lumen, Nanite, Niagara, Chaos |
| Règles | `src/sim`, JavaScript pur, sans rendu ni horloge | Portage en C++, contrôlé partie par partie contre la version web |
| Chiffres | `docs/bible/data/classic-siege.json` | Le même fichier |
| Interface | HTML et CSS | UMG |
| Son | Web Audio, synthèse | MetaSounds |

**Lumen n'existe pas dans un navigateur.** La version web s'en approche par d'autres moyens : ciel capturé en lumière ambiante, lampes dynamiques, vrais reflets dans les flaques. WebGPU est la prochaine étape possible, surtout pour la lumière indirecte.

**À savoir** : l'environnement de code actuel n'a pas de carte graphique. Il vérifie les images, pas la fluidité. La licence d'Epic reste à lire avant toute vente ; elle n'a pas été vérifiée ici.

## Plateformes

| Plateforme | Place |
|---|---|
| Navigateur sur PC (Chrome, Edge, Firefox) | Cible principale |
| Mobile récent, en paysage | Qualité légère, fluidité à mesurer |
| Manette | Prise en charge par le navigateur, à essayer sur du matériel réel |
| PC natif, PS5, Xbox Series, Switch 2 | Version Unreal, plus tard |

## Architecture

```
src/sim/        règles pures : combat, horde, générateurs, boutique, boss, météo
src/render/     ciel, ville, pilotes, infectés, machines, effets, image finale
src/audio/      sons et musique synthétisés
src/ui/         HUD et écrans
src/main.js     boucle, entrées, liaison entre les règles et l'image
docs/bible/data chiffres partagés
tests/          bible, équilibrage, parties complètes simulées
tools/qa/       partie jouée dans un vrai navigateur, captures
```

**La règle qui compte** : `src/sim` ne connaît ni rendu, ni interface, ni horloge. On peut y jouer une partie entière en ligne de commande. C'est ce qui rend l'équilibrage, les tests et la coop possibles. La beauté lit l'état du jeu et ne le modifie jamais.

**Une seule source de chiffres** : `classic-siege.json` est lu par le jeu et le sera par Unreal. Personne ne recopie un nombre.

## Simulation

- Pas fixe de 60 Hz, quatre pas de rattrapage au plus par image, interpolation au rendu.
- Tous les ennemis sont calculés à 60 Hz, près ou loin ([D209](17-decisions.md)). Unreal pourra espacer les calculs au loin.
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

Toute transition absente de cette liste est une erreur levée en test (`tests/net-donnees.test.mjs`).

## Données

Fiche commune : `id, name, category, dependencies, assets, contentRating, status, license, version`. Un fichier manquant vaut `null`, jamais un faux chemin.

Validation à chaque passage des tests : identifiants uniques, références résolues, aucun cycle (`tests/net-donnees.test.mjs`). Provenance et licences : le [manifeste](../provenance.md), que les tests comparent au dépôt. Statuts : tenus à la main.

## Sauvegarde

- Version + migrations testées ; la sauvegarde précédente est gardée, comme toute sauvegarde abîmée ou venue d'un jeu plus récent (D124).
- Trois blocs : profil, partie en cours, options, réunis dans un seul fichier à l'export. Un fichier est lu et contrôlé en entier avant de toucher à la progression. Sauvegarde en nuage par la plateforme : hors version web.
- Écriture à chaque intermission. Reprise au début de la boutique, avec l'état des graines : recharger ne change pas les offres.
- Un achat est une transaction : solde vérifié, débit et objet écrits ensemble, identifiant unique.

## Performance

Pour le web : 60 images/s visées, 30 au minimum, quatre qualités (Basse, Moyenne, Haute, Cinéma). En mode automatique, la définition baisse avant la fluidité. **Aucune mesure n'a encore été faite sur une vraie carte graphique.** Le tableau suivant décrit la version Unreal.

| Niveau | Images/s | Infectés actifs | Foule lointaine |
|---|---:|---:|---:|
| Compact | 60 visés, 30 au minimum | 120 | 300 |
| Performance | 60 | 200 | 1 000 |
| Qualité | 30 | 300 | 2 000 |
| Cinéma | 60 et plus | 300 | 2 000 |

Cibles non mesurées. Le détail du budget GPU est en [page 19](19-rendu-next-gen.md#budgets-de-la-version-unreal). Le nombre d'infectés *présents* dépend de la crise, jamais du niveau graphique : une même partie se joue pareil partout.

- **Saccades** : shaders compilés au premier lancement avec une barre honnête, puis préparés pendant la boutique. Aucune compilation en combat.
- **Chargements** : moins de 5 s vers une partie sur SSD, relance immédiate après une défaite.
- **Mesure de référence** : jour 9 en Crise III, sous l'orage, 95ᵉ centile du temps d'image, sur une machine réelle par niveau. Un dépassement bloque la livraison.

## Coop

Deux joueuses, sur la même machine ou à distance ; au-delà, la machine pilote (D43, D120). Il n'y a pas de serveur.

- **Pas verrouillé.** Chaque page envoie ses commandes, jamais l'état. Un pas n'est joué que lorsque les deux jeux de commandes sont là. Un délai de 1 à 20 pas, réglé seul d'après la liaison, absorbe la latence.
- **Contrôle.** Somme de contrôle de l'état toutes les 120 images. En cas d'écart, l'hôtesse renvoie son journal et l'invitée rejoue la partie.
- **Coupure.** Sans nouvelle, la partie attend et le dit. Un nouveau code ramène l'invitée au même point ; l'hôtesse peut aussi continuer avec une IA.
- **Messages reçus.** Taille, type et bornes vérifiés, sinon la liaison est coupée. Ni texte libre ni code ne circulent : dix phrases toutes faites, envoyées par numéro.
- **Calcul.** Les deux pages comparent la version des règles et les fonctions mathématiques du navigateur ; si elles diffèrent, elles passent à des fonctions calculées par le jeu, identiques partout.

Preuves : `tests/net-*.test.mjs` (latence de 90 ms, 15 % de pertes, doublons, divergence, coupure) et `tools/qa/duo.mjs` (deux pages, vraie liaison).

## Chaîne d'assets

Sur le web, tout est aujourd'hui modelé par le code. La chaîne et les cibles ci-dessous valent pour des modèles sculptés, et pour Unreal.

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
