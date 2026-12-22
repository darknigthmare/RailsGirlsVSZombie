# 14 — Technique

## Choix

| Sujet | Choix | Pourquoi |
|---|---|---|
| Langage | TypeScript, migration depuis le JavaScript actuel | Des catalogues de 80 à 300 entrées ne se tiennent pas sans types |
| Rendu | Three.js, WebGL2 d'abord, WebGPU plus tard | Déjà en place |
| Construction | Vite | Déjà en place |
| Physique | Rapier, pour les débris et ragdolls seulement | Le combat reste une simulation maison déterministe |
| Tests | `node --test` tant que ça suffit, Playwright pour le navigateur | Zéro dépendance inutile |
| Sauvegarde | IndexedDB, options en localStorage | Volume et versions |
| Modèles | GLB, textures KTX2 | Standard web |
| PC | Tauri, après validation web | Léger |

## Architecture cible

```
src/
  sim/        règles pures, sans Three.js ni DOM : combat, horde, générateurs, boutique, boss
  data/       catalogues JSON + schémas + chargeur validé
  render/     scène, héroïnes, infectés, effets — lit l'état, ne le modifie jamais
  ui/         HUD, boutique, menus
  audio/      bus, couches, événements
  input/      clavier, manette, tactile → intentions
  save/       versions, migrations
  app.ts      machine à états et boucle
```

**La règle qui compte** : `sim/` ne connaît ni l'écran ni l'horloge. On peut y jouer une partie entière en ligne de commande. C'est ce qui rend l'équilibrage, les tests et la coop possibles.

Un monorepo à paquets multiples (archive V0.14) viendra quand il y aura un second programme, pas avant.

## Simulation

- Pas fixe de 60 Hz, quatre pas de rattrapage au plus par image, interpolation au rendu.
- IA à 20 Hz de près, 5 Hz au loin.
- Aléa à graine, un flux par système (horde, boutique, butin, cosmétique). Même graine + mêmes entrées = même partie.
- Événements typés : `Fire`, `Hit`, `Damage`, `ArmorBreak`, `LimbDetach`, `Death`, `Reward`, `GeneratorDown`, `DayEnd`. Une récompense par mort, jamais plus.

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
- Trois blocs : profil, partie en cours, options.
- Écriture à chaque intermission. Reprise au début de la boutique, avec l'état des graines : recharger ne change pas les offres.
- Un achat est une transaction : solde vérifié, débit et objet écrits ensemble, identifiant unique.
- Export et import en JSON.

## Performance

| Cible | Images/s | Infectés actifs | Appels de rendu | Mémoire |
|---|---:|---:|---:|---:|
| Mobile récent | 30 | 60 | 150 | 400 Mo |
| PC standard | 60 | 120 | 400 | 1 Go |
| PC puissant | 60+ | 300 | 800 | 2 Go |

La Crise I n'a jamais dépassé 30 infectés simultanés en moyenne dans la simulation. Ces budgets laissent donc de la marge pour les crises hautes et l'Endless ; viser 1 000 infectés n'est pas une priorité.

Leviers dans l'ordre : géométries et matériaux partagés, instanciation, pools, niveaux de détail, ombres limitées, animation sur GPU. On réduit les effets, jamais la simulation.

Mesure de référence : jour 9 en Crise III, 95ᵉ centile du temps d'image, sur un appareil réel par cible.

## Coop (plus tard)

2 à 4 joueurs, serveur autoritaire, prédiction du déplacement, instantanés à 15–20 Hz, reconnexion complète. Hébergé hors du site statique. Rien dans la slice ne doit l'empêcher ; rien ne doit l'anticiper.

## Chaîne d'assets

Blender → GLB → validation (échelle, rig, UV, matériaux) → compression → niveaux de détail → manifeste → aperçu en jeu. 1 unité = 1 m. Pilote : 1,60 à 1,85 m, 25 000 triangles au plus en jeu. Infecté : 6 000 de près, 800 de loin.

## Sécurité et publication

Aucun secret dans le client ni le dépôt. Aucune donnée personnelle collectée. Micro local et facultatif. Aucun déploiement en production sans accord explicite.
