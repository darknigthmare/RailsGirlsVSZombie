# Architecture du jeu web

Le jeu est écrit entièrement en code : modèles, matières, animations, sons et musique sont générés. Aucun fichier externe, aucune API payante.

```
docs/bible/*.md ──tools/data/build.mjs──► src/data/bible.json   (noms, textes, chiffres : ne jamais les recopier à la main)
docs/bible/data/classic-siege.json                               (chiffres de référence du Classic Siege)
src/sim/      règles pures, déterministes, 60 Hz, sans DOM ni three.js ; testables avec Node
src/render/   three.js ; lit l'état, ne le change jamais
src/game/     relie les deux : events.js (événements → effets), spectacle.js (images continues), atmosphere.js (ciel, météo), camera.js
src/ui/       HTML/CSS ; appelle les méthodes publiques de Siege, App et Profile
src/meta/     progression permanente (Profile, campagne, économie)
src/audio/    synthèse Web Audio
```

## Simulation

`new Siege(config)` puis `step(1/60, input)` puis `drain()` pour lire les événements. Tout le hasard passe par les générateurs de la partie : `hordeRandom`, `shopRandom`, `weatherRandom`, `combatRandom`, `lootRandom`. Jamais `Math.random` ni `Date` dans `src/sim`. Un module de contenu importe `core.js`, jamais `siege.js`.

**Effets.** Cartes, pilotes, évolutions, plateformes, armures, météo, modes et cartes de jeu sont tous des effets : `{ id, stats: { clé: nombre | (s, ctx, rang) => nombre }, on: { crochet: (s, ctx, rang) => {} } }`. Les statistiques s'additionnent. Un effet temporaire se pose avec `s.buff(id, secondes, effet)`.

| Statistiques (fractions, sauf mention) |
|---|
| `damage` `crit` `critDamage` `headMult` `elementDamage` `plateDamage` `limbs` `execute` `blast` `pierce` (nombre) `ricochet` `fullPierce` `ignorePlates` `spread` |
| `fireRate` `reload` `magazine` `heat` `noHeat` (0/1) `cooling` `perfectWindow` `comboTime` (s) `energy` `duoGain` `skillCooldown` `skillDuration` `signatureDuration` |
| `railSpeed` `railAccel` `railBrake` `evade` `pilotDamage` `boardTime` (s) `noGrip` (0/1) `genHp` `genDamage` `charge` `outage` `lure` `launchEarly` (points) |
| `credits` `shopPrice` `repairPrice` `rerollPrice` `cardChoices` (nombre) `foeSpeed` `foeDamage` `caps` (0,1 = +10 points) |

| Crochets | Contexte modifiable |
|---|---|
| `setup` `dayStart` `dayEnd` `step` {dt, input} `switch` `cooled` `overheat` `cardTaken` `build` `skill` `signature` | |
| `shot` | `power` `extra` `ammo` `heat` `last` |
| `hit` (avant dégâts) | `value` `foe` `zone` `part` `critical` `element` `source` `distance` `area` |
| `kill` `spawn` `limb` `bossStart` `bossKill` `defend` `allyDown` | |
| `reload` {seconds} `reloaded` {perfect} `income` {credits, gained} | |
| `genHit` {gen, value, from} `genDown` {gen, saved} `pilotHit` {value} `pilotDown` {saved} | mettre `saved = true` empêche la perte |

On peut ajouter une statistique ou un crochet : une ligne dans `siege.js`, une ligne ici.

**Outils du moteur** : `spawn` `slow` `stun` `push` `element` `hurt` (dégâts nets) `damage` (dégâts calculés) `hitscan` `launch` (projectile) `explode` `zone` (sol) `shoot` (tir ennemi) `telegraph` (danger annoncé) `board` (agrippe) `hurtGen` `healGen` `disableGen` `hurtPilot` `healPilot` `addProp` `dropChest` `earn` `walk` `inRadius` `startBoss` `win` `lose`.

**Corps.** `SHAPES[id]` donne `h`, `r`, `head` pour un humanoïde, ou `parts` : sphères locales `{ id, zone, x, y, z, r }` (z vers l'avant) partagées avec le rendu. `weak` ajoute des points faibles (×2,5). Champs utiles d'un infecté : `y` (altitude), `hidden`, `untouchable`, `plate`, `immune`, `resist`, `heavy`, `stun`, `burn`, `marks`, `attack`, `state`, `mutation`, `tags` (famille ; `Élites` pour les élites).

**Voies.** Une carte a des `tracks` avec `at(u) → { x, y, z, yaw }`. yaw 0 regarde vers −z, positif tourne à gauche. `pilot.x/y/z/yaw` suivent. `input.climb` ±1 emprunte un lien.

## Règles non négociables

Toutes les pages de `docs/bible`, et surtout : héroïnes adultes et ça se voit ; suggestif, jamais explicite ; aucun dégât ne déshabille ; aucun cadrage glamour pendant une attaque, une blessure ou une mort ; aucune tenue ne devient transparente ; aucun enfant infecté ; violet réservé à Genesis (Nyx exceptée) ; tenue et gore réglés séparément ; danger signalé par le son *et* l'image au moins 0,6 s avant (1 s pour un boss) ; jamais d'argent réel.

## Vérifier

```
npm test                                                   règles et données
node tools/qa/studio.mjs sortie.png "kind=foe&ids=Z001"    un modèle seul (foe, pilot, weapon, platform, gen, map)
node tools/qa/shots.mjs dossier 1 titre,jour1,boss         le jeu réel, scène par scène
node tools/qa/play.mjs dossier clavier                     un vrai parcours au clavier
node tools/qa/perf.mjs --out rapport.json                  60 infectés, un boss, la pluie, puis dix changements de carte ; sort 1 au-delà des seuils
```

## Décors et corps communs

`Ground` (`src/render/ground.js`) : sol mouillable avec vrais reflets ; `surface` est le morceau de GLSL propre à la carte. `railKit` (`src/render/maps/rail.js`) : voie qui suit `track.at(u)`. `ring()` (`src/sim/maps/common.js`) : voie circulaire tournée vers l'extérieur. Chaque carte a deux fichiers du même nom, `src/sim/maps/M0xx.js` (règles) et `src/render/maps/M0xx.js` (image), qui lisent les mêmes positions.

`app.carrier` est le repère de la plateforme : tourelle, pilote et caméra y vivent. `app.start(config)` lance une partie, `app.loadMap(id)` change le décor.

## Streaming, niveaux de détail et qualité

`app.stream` (`src/render/stream/index.js`, mode d'emploi en tête du fichier) s'occupe du décor, de la horde, de la mémoire et de la qualité. Une équipe qui n'appelle rien en profite déjà.

- Décor : les maillages fixes sont réunis par matière, coupés en cellules de 12 m et simplifiés au loin. L'original reste maître : le cacher, le déplacer ou changer sa matière suffit. `mesh.userData.keep = true` le laisse à part.
- Longues lignes et cercles : `new ChunkStream(root, { plan, describe, build, kind, capacity })`, avec `linePlan`, `gridPlan` ou `ringPlan`. Chaque bloc est un groupe `userData.chunk = true` ; un bloc visible mais pas prêt est tenu par un volume simplifié. `build` peut être un générateur.
- Horde : trois niveaux par corps, imposteurs au loin, poses espacées pour les petites silhouettes. Jamais pour un boss, ni pour un infecté proche qui attaque.
- Caches : `const models = shelf('infectés', { bytes })` remplace une Map et reste borné. Au changement de partie, ce qui ne sert plus est rendu.
- Qualité : la définition baisse d'abord, puis foule lointaine, nuages, eau, volumes, effets, rebonds, reflets, ombres. Pendant un boss, seule la définition bouge, par petits pas. Un réglage choisi à la main n'est jamais touché.
- F8 affiche les mesures. Les seuils sont dans `src/render/stream/limits.js`. Aucune mesure n'a encore été faite sur une vraie carte graphique.
