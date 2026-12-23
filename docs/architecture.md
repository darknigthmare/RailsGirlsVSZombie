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

`config.perks` est une liste d'effets permanents (groupe `perks`), préparée par `siegeConfig(profile, config)` de `src/meta/economy.js`. `s.slain` liste les boss abattus.
| `reaction` {id, foe, elements} `plateBreak` {foe} `swap` {weapon} `module` {module, state} | |

Statistiques de l'arsenal : `secondaryPower` `secondaryRate` `secondaryEnergy` `reactionCooldown` (s) `reactionPower` `shock` `arcJumps` `shotSpeed` `moduleHp` `moduleRepair` `superPower` `samples` `scrap` ; drapeaux lus ailleurs : `quiet` (Sleepers), `reveal` (brume, cachés), `scan` (fiche complète), `landing`.

On peut ajouter une statistique ou un crochet : une ligne dans `siege.js`, une ligne ici.

**Outils du moteur** : `spawn` `slow` `stun` `push` `element` `hurt` (dégâts nets) `damage` (dégâts calculés) `hitscan` `launch` (projectile) `explode` `zone` (sol) `shoot` (tir ennemi) `telegraph` (danger annoncé) `board` (agrippe) `hurtGen` `healGen` `disableGen` `hurtPilot` `healPilot` `addProp` `dropChest` `earn` `walk` `inRadius` `startBoss` `win` `lose`.

**Corps.** `SHAPES[id]` donne `h`, `r`, `head` pour un humanoïde, ou `parts` : sphères locales `{ id, zone, x, y, z, r }` (z vers l'avant) partagées avec le rendu. `weak` ajoute des points faibles (×2,5). Champs utiles d'un infecté : `y` (altitude), `hidden`, `untouchable`, `plate`, `immune`, `resist`, `heavy`, `stun`, `burn`, `marks`, `attack`, `state`, `mutation`, `tags` (famille ; `Élites` pour les élites).

**Voies.** Une carte a des `tracks` avec `at(u) → { x, y, z, yaw }`. yaw 0 regarde vers −z, positif tourne à gauche. `pilot.x/y/z/yaw` suivent. `input.climb` ±1 emprunte un lien.

## Interface

Un écran est un objet exporté par un fichier de `src/ui/screens/` : `{ id, title, cls, view(ui, p), on, enter?, leave?, stage?, back?, key? }`. Il est trouvé tout seul. `ui.go('garage', params)` l'ouvre, `ui.back()` revient. `stage` renvoie ce que le plateau 3D doit montrer (`kind` : pilot, turret, gen, creature ou none).

- Textes : `src/ui/text/*.js`, une clé donne `[français, anglais]`. Aucun texte d'interface ailleurs.
- Partie : `prepare(profile, config)` donne une configuration faite de valeurs simples ; `live(profile, config)` y remet les effets permanents. Toute action de menu qui change la partie passe par `app.act(nom, ...valeurs)`, sinon la reprise la refuse. Une action qui n'est pas une méthode de `Siege` s'ajoute à `COMMANDS` dans `main.js`.
- Reprise : `journal.js` garde la configuration et les entrées, puis rejoue tout. Si l'état final diffère, la reprise est refusée et le jeu le dit.
- Image : `options.graphics` garde les choix, `app.graphics` les valeurs résolues (`tier`, `gi`, `reflections`, `clouds`, `shadows`, `water`, `volumes`, `aa`, `scale`, `fps`). Un module de rendu peut offrir `setGraphics(app.graphics)`.
- Captures : `node tools/qa/screens.mjs <dossier> tout 1280x720`. Parcours : `node tools/qa/play.mjs <dossier> clavier`.

## Règles non négociables

Toutes les pages de `docs/bible`, et surtout : héroïnes adultes et ça se voit ; suggestif, jamais explicite ; aucun dégât ne déshabille ; aucun cadrage glamour pendant une attaque, une blessure ou une mort ; aucune tenue ne devient transparente ; aucun enfant infecté ; violet réservé à Genesis (Nyx exceptée) ; tenue et gore réglés séparément ; danger signalé par le son *et* l'image au moins 0,6 s avant (1 s pour un boss) ; jamais d'argent réel.

## Vérifier

```
npm test                                                   règles et données
node tools/qa/studio.mjs sortie.png "kind=foe&ids=Z001"    un modèle seul (foe, pilot, weapon, platform, gen, map)
node tools/qa/shots.mjs dossier 1 titre,jour1,boss         le jeu réel, scène par scène
node tools/qa/play.mjs dossier clavier                     un vrai parcours au clavier
```

## Décors et corps communs

`Ground` (`src/render/ground.js`) : sol mouillable avec vrais reflets ; `surface` est le morceau de GLSL propre à la carte. `railKit` (`src/render/maps/rail.js`) : voie qui suit `track.at(u)`. `ring()` (`src/sim/maps/common.js`) : voie circulaire tournée vers l'extérieur. Chaque carte a deux fichiers du même nom, `src/sim/maps/M0xx.js` (règles) et `src/render/maps/M0xx.js` (image), qui lisent les mêmes positions.

`app.carrier` est le repère de la plateforme : tourelle, pilote et caméra y vivent. `app.start(config)` lance une partie, `app.loadMap(id)` change le décor.
