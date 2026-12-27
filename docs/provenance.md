# Provenance

Tout ce que contient le dépôt, d'où cela vient et sous quelle licence. `tests/world-provenance.test.mjs` lit ces tableaux : un fichier, une bibliothèque ou une police absents d'ici font échouer les tests. Règle d'origine : [page 12](bible/12-direction-artistique-audio.md).

**En clair** : le code est écrit en grande partie par une IA de programmation, sous la direction de l'autrice ou l'auteur du dépôt. Les modèles, textures, sons, voix et textes sortent de ce code. Aucun fichier d'image, de son, de modèle 3D ou de police n'a été téléchargé, et rien n'a été extrait d'un autre jeu.

**Licence du projet** : aucune n'est déclarée, il n'y a pas de fichier `LICENSE`. Le dépôt se lit, mais personne n'a reçu le droit d'en reprendre le contenu. Le choix reste à faire.

## Fichiers du dépôt

| Fichiers | Ce que c'est | Origine | Licence |
|---|---|---|---|
| `src/main.js`, `src/game/**/*.js` | Boucle du jeu, caméra, événements, atmosphère | Code du projet | Projet |
| `src/sim/**/*.js`, `src/net/**/*.js`, `src/meta/**/*.js` | Règles, partie à distance, progression | Code du projet | Projet |
| `src/render/pilots/**/*.js`, `src/render/creatures/**/*.js`, `src/render/bosses/**/*.js` | Héroïnes, infectés et boss : volumes, étoffes, animations. Doublures en attendant des modèles sculptés | Produit par le code | Projet |
| `src/render/machines/**/*.js`, `src/render/maps/**/*.js`, `src/render/fx/**/*.js` | Armes, tourelles, lieux, effets | Produit par le code | Projet |
| `src/render/matter/**/*.js`, `src/render/sky/**/*.js`, `src/render/gi/**/*.js`, `src/render/lights/**/*.js`, `src/render/stream/**/*.js`, `src/render/workers/**/*.js`, `src/render/*.js` | Matières (couleur, relief, occlusion, bruit), ciel, lumière, chargement | Produit par le code | Projet |
| `src/audio/**/*.js` | Musiques, bruitages, ambiances et cris, calculés à l'exécution. Aucun enregistrement, aucune voix humaine | Produit par le code | Projet |
| `src/data/**/*.js`, `src/ui/**/*.js` | Textes français et anglais, écrans, décors d'Elysium, icônes en SVG | Code du projet | Projet |
| `src/dev/**/*.js` | Ateliers de vérification | Code du projet | Projet |
| `src/ui/*.css`, `*.html` | Mise en page | Code du projet | Projet |
| `src/data/bible.json` | Registre du jeu, tiré de la bible par `tools/data/build.mjs` | Produit par le code | Projet |
| `docs/**/*.md`, `docs/bible/data/*.json`, `README.md`, `AGENTS.md` | Bible et documentation | Écrit pour le projet | Projet |
| `tests/**/*.mjs`, `tools/**/*.mjs`, `tools/**/*.js` | Tests, équilibrage, captures | Code du projet | Projet |
| `package.json`, `package-lock.json`, `vite.config.js`, `.gitignore`, `.github/workflows/*.yml` | Réglages de construction | Code du projet | Projet |

## Images

Seuls fichiers binaires du dépôt. Aucun n'est chargé par le jeu.

| Fichier | Ce que c'est | Origine | SHA-256 |
|---|---|---|---|
| `docs/bible/images/projections.jpg` | Planche des projections de particules | Captures du jeu | `bd5bc615c9790b2c92a21abf0732e41b2784b9c26698b22bedc98ab2c5824dcd` |
| `docs/bible/images/traces.jpg` | Planche des traces de balles, sans et avec, puis de près | Captures du jeu | `dd468586b43c13e2eaf1312799924d7bc5e7673beeb25496fe6eef24e371e788` |
| `docs/bible/images/techniques.jpg` | Planche des techniques de rendu, avec et sans | Captures du jeu | `00a4143aac85ec0738c5583e80a4a63fbeabe668860dd54ed36fa6fee72f1fb0` |

## Polices

Aucune police n'est livrée ni téléchargée. Le style nomme des polices déjà installées sur l'appareil ; chacune reste sous la licence de son système.

| Usage | Noms demandés, dans l'ordre |
|---|---|
| Interface | `Bahnschrift`, `DIN Alternate`, `Roboto Condensed`, `Carlito`, `Segoe UI` |
| Titres | `Bodoni 72`, `Didot`, `Bitstream Charter`, `Charter`, `Georgia` |

## Bibliothèques

`three` est la seule livrée avec le jeu. Sa licence demande de joindre son texte : la construction écrit `licences.txt` à côté du jeu. Les autres servent à construire et ne sont pas livrées.

| Paquet | Licence | Livré avec le jeu |
|---|---|---|
| `three` | MIT | oui |
| `vite` | MIT | non |
| `esbuild`, `@esbuild/*` | MIT | non |
| `rollup`, `@rollup/*` | MIT | non |
| `@types/estree` | MIT | non |
| `fdir` | MIT | non |
| `fsevents` | MIT | non |
| `nanoid` | MIT | non |
| `picocolors` | ISC | non |
| `picomatch` | MIT | non |
| `postcss` | MIT | non |
| `source-map-js` | BSD-3-Clause | non |
| `tinyglobby` | MIT | non |

Playwright sert aux captures d'écran. Il s'installe à part et ne figure pas dans `package.json`.

## Consignes de travail pour les IA

Fiches de texte lues par les assistants de code. Rien n'en passe dans le jeu. « À vérifier » : la fiche ne dit pas sa licence, et personne ne l'a contrôlée.

| Fichiers | Origine | Licence |
|---|---|---|
| `.agents/skills/{audio-design,create-game-assets,game-ai,game-feel,game-ui-ux,gamedev-router,input-systems,level-design,performance-optimization,physics-tuning,router,save-systems,tower-defense}/SKILL.md` | Adaptateurs vers gamedev-skills/awesome-gamedev-agent-skills | Apache-2.0 |
| `.agents/skills/3dviz-pro-max/SKILL.md` | Adaptateur vers viettranx/3dviz-pro-max | MIT |
| `.agents/skills/codegraph/SKILL.md` | colbymchenry/codegraph | MIT |
| `.agents/skills/speckit-router/SKILL.md` | github/spec-kit | MIT |
| `.agents/skills/spritecast/SKILL.md` | Sunghwan0112/spritecast | MIT |
| `.agents/skills/ponytail/SKILL.md` | Fiche importée, auteur non nommé | MIT |
| `.agents/skills/sand3d/SKILL.md` | Sandflow-ai/sand3d | À vérifier |
| `.agents/skills/{caveman,claude-mem,obscura,speckit-workflow}/SKILL.md` | Fiches importées | À vérifier |
| `.agents/skills/fidelity-followers/SKILL.md` | darknigthmare/Skills-FidelityFollowers | À vérifier |
| `.agents/skills/{anime-character-3d,glamour-studio,gore-vfx,modular-wardrobe,rail-shooter,reference-fidelity-audit,roguelite-balancing,secondary-motion,superweapon-system,zombie-horde-director}/SKILL.md` | Écrit pour le projet | Projet |
