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
| `docs/bible/dlc/*.md`, `tests/dlc-fiches.test.mjs` | Fiches détaillées des extensions, et leur contrôle. Univers, noms et textes originaux | Écrit pour le projet | Projet |
| `docs/bible/dlc/d16.md`, `docs/bible/dlc/d13.md`, `docs/bible/dlc/d14.md`, `docs/bible/dlc/d15.md`, `docs/bible/dlc/d09.md`, `docs/bible/dlc/d08.md`, `docs/bible/dlc/d11.md`, `docs/bible/dlc/d10.md` | Fiches détaillées des extensions : univers, personnages et créatures originaux | Écrit pour le projet | Projet |
| `tests/**/*.mjs`, `tools/**/*.mjs`, `tools/**/*.js` | Tests, équilibrage, captures | Code du projet | Projet |
| `package.json`, `package-lock.json`, `vite.config.js`, `.gitignore`, `.github/workflows/*.yml` | Réglages de construction | Code du projet | Projet |

## Images

Seuls fichiers binaires du dépôt. Aucun n'est chargé par le jeu.

| Fichier | Ce que c'est | Origine | SHA-256 |
|---|---|---|---|
| `docs/bible/images/techniques.jpg` | Planche des techniques de rendu, avec et sans | Captures du jeu | `a75e95324a760c69be6bff5e67eb531852eb474a52d2258314ab9ab3ff964a60` |
| `docs/bible/images/projections.jpg` | Planche des projections de particules | Captures du jeu | `bd5bc615c9790b2c92a21abf0732e41b2784b9c26698b22bedc98ab2c5824dcd` |
| `docs/bible/images/traces.jpg` | Planche des traces de balles, sans et avec, puis de près | Captures du jeu | `dd468586b43c13e2eaf1312799924d7bc5e7673beeb25496fe6eef24e371e788` |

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
| `.agents/skills/{speckit-analyze,speckit-checklist,speckit-clarify,speckit-constitution,speckit-converge,speckit-implement,speckit-plan,speckit-router,speckit-specify,speckit-tasks}/SKILL.md` | github/spec-kit | MIT |
| `.agents/skills/spritecast/SKILL.md` | Sunghwan0112/spritecast | MIT |
| `.agents/skills/ponytail/SKILL.md` | Fiche importée, auteur non nommé | MIT |
| `.agents/skills/sand3d/SKILL.md` | Sandflow-ai/sand3d | À vérifier |
| `.agents/skills/obscura/**/*` | Fiche importée avec sa licence | Apache-2.0 |
| `.agents/skills/{caveman,claude-mem,speckit-workflow}/SKILL.md` | Fiches importées | À vérifier |
| `.agents/skills/fidelity-followers/SKILL.md` | darknigthmare/Skills-FidelityFollowers | À vérifier |
| `.agents/skills/level-design-master/SKILL.md` | Point d’entrée vers darknigthmare/Skills-LevelDesignMaster | À vérifier |
| `.agents/skills/nextgen-contextual-tech/**/*` | darknigthmare/Skills-NextGenContextualTech, révision b723ed93 | À vérifier |
| `.agents/skills/gamefactory-3a/SKILL.md` | Adaptateur vers OpenDCAI/GameFactory-3A, révision b185ac5b | Apache-2.0 |
| `.agents/skills/img2threejs/SKILL.md` | Adaptateur vers img2threejs/img2threejs | À vérifier |
| `.agents/skills/{codeart2d,generate2dmap,generate2dmedia,generate2dsprite,video2dsprite}/SKILL.md` | Adaptateurs vers 0x0funky/agent-sprite-forge, révision b04eff28 | MIT |
| `.agents/skills/{anime-character-3d,glamour-studio,gore-vfx,modular-wardrobe,rail-shooter,reference-fidelity-audit,roguelite-balancing,secondary-motion,superweapon-system,zombie-horde-director}/SKILL.md` | Écrit pour le projet | Projet |
| `.claude/skills/{audio-design,create-game-assets,game-ai,game-feel,game-ui-ux,gamedev-router,input-systems,level-design,performance-optimization,physics-tuning,router,save-systems,tower-defense}/SKILL.md` | Adaptateurs vers gamedev-skills/awesome-gamedev-agent-skills | Apache-2.0 |
| `.claude/skills/3dviz-pro-max/SKILL.md` | Adaptateur vers viettranx/3dviz-pro-max | MIT |
| `.claude/skills/codegraph/SKILL.md` | colbymchenry/codegraph | MIT |
| `.claude/skills/{speckit-analyze,speckit-checklist,speckit-clarify,speckit-constitution,speckit-converge,speckit-implement,speckit-plan,speckit-router,speckit-specify,speckit-tasks}/SKILL.md` | github/spec-kit | MIT |
| `.claude/skills/spritecast/SKILL.md` | Sunghwan0112/spritecast | MIT |
| `.claude/skills/ponytail/SKILL.md` | Fiche importée, auteur non nommé | MIT |
| `.claude/skills/sand3d/SKILL.md` | Sandflow-ai/sand3d | À vérifier |
| `.claude/skills/obscura/**/*` | Fiche importée avec sa licence | Apache-2.0 |
| `.claude/skills/{caveman,claude-mem,speckit-workflow}/SKILL.md` | Fiches importées | À vérifier |
| `.claude/skills/fidelity-followers/SKILL.md` | darknigthmare/Skills-FidelityFollowers | À vérifier |
| `.claude/skills/level-design-master/SKILL.md` | Point d’entrée vers darknigthmare/Skills-LevelDesignMaster | À vérifier |
| `.claude/skills/nextgen-contextual-tech/**/*` | darknigthmare/Skills-NextGenContextualTech, révision b723ed93 | À vérifier |
| `.claude/skills/gamefactory-3a/SKILL.md` | Adaptateur vers OpenDCAI/GameFactory-3A, révision b185ac5b | Apache-2.0 |
| `.claude/skills/img2threejs/SKILL.md` | Adaptateur vers img2threejs/img2threejs | À vérifier |
| `.claude/skills/{codeart2d,generate2dmap,generate2dmedia,generate2dsprite,video2dsprite}/SKILL.md` | Adaptateurs vers 0x0funky/agent-sprite-forge, révision b04eff28 | MIT |
| `.claude/skills/{anime-character-3d,glamour-studio,gore-vfx,modular-wardrobe,rail-shooter,reference-fidelity-audit,roguelite-balancing,secondary-motion,superweapon-system,zombie-horde-director}/SKILL.md` | Écrit pour le projet | Projet |
| `.claude/skills/{art-bible,asset-audit,asset-spec,balance-check,bug-report,bug-triage,changelog,code-review,consistency-check,content-audit,create-control-manifest,day-one-patch,design-review,estimate,help,hotfix,launch-checklist,localize,map-systems,milestone-review,onboard,patch-notes,perf-profile,playtest-report,project-stage-detect,propagate-design-change,qa-plan,quick-design,regression-suite,release-checklist,retrospective,reverse-document,scope-check,security-audit,settings,skill-improve,skill-test,soak-test,sprint-plan,sprint-status,start,team-audio,team-combat,team-level,team-live-ops,team-narrative,team-polish,team-qa,team-release,team-ui,tech-debt,test-evidence-review,test-flakiness,test-helpers,ux-review,vertical-slice}/SKILL.md` `.claude/skills/{adopt,architecture-decision,architecture-review,brainstorm,create-architecture,create-epics,create-stories,design-system,dev-story,gate-check,prototype,review-all-gdds,setup-engine,smoke-check,story-done,story-readiness,test-setup,ux-design}/**/*` | Socle « Shadow Codec Ops », importé par la PR 3 | À vérifier |
| `.ai-tools/agent-sprite-forge/*` `.gitmodules` | Lien facultatif vers 0x0funky/agent-sprite-forge, non téléchargé | MIT |
| `.ai-tools/gamefactory-3a/*` | Lecteur et empreintes pour OpenDCAI/GameFactory-3A | Apache-2.0 |
