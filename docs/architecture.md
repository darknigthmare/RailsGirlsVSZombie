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
| `burn` (dégâts des brûlures) `foeTime` (−0,6 = ennemis à 40 % de leur vitesse) `warning` (s ajoutées aux dangers annoncés) `rarity` `stalls` (nombre) `supplyPrice` |
| `skillPower` `signaturePower` `secondaryPower` (3 = pleine puissance) `drones` `supportTime` `shield` `install` `arcJumps` (nombre) `recoil` `moveSpread` `chill` |
| lues à la fin de la partie ou par un autre module : `scrap` `samples` `craft` `bossReward` `superPower` `reactionCooldown` (s) `shock` `moduleHp` `secondaryEnergy` `moduleRepair` |

| Crochets | Contexte modifiable |
|---|---|
| `setup` `dayStart` `dayEnd` `step` {dt, input} `switch` `cooled` `overheat` `cardTaken` `build` `skill` `signature` | |
| `shot` | `power` `extra` `ammo` `heat` `last` |
| `hit` (avant dégâts) | `value` `foe` `zone` `part` `critical` `element` `source` `distance` `area` |
| `kill` `spawn` `limb` `bossStart` `bossKill` `allyDown` | |
| `stun` {foe, seconds} `interrupt` {foe} `arc` {foe} `defend` {foe, damage} `swap` {weapon} `dash` | `defend` : `damage` |
| `reload` {seconds} `reloaded` {perfect} `income` {credits, gained} | |
| `genHit` {gen, value, from} `genDown` {gen, saved} `pilotHit` {value} `pilotDown` {saved} | mettre `saved = true` empêche la perte |
| `reaction` {id, foe, elements} `plateBreak` {foe} `swap` {weapon} `module` {module, state} | |

`config.perks` est une liste d'effets permanents (groupe `perks`), préparée par `siegeConfig(profile, config)` de `src/meta/economy.js`. `s.slain` liste les boss abattus.

Statistiques de l'arsenal : `secondaryPower` `secondaryRate` `secondaryEnergy` `reactionCooldown` (s) `shock` `arcJumps` `shotSpeed` `moduleHp` `moduleRepair` `superPower` `samples` `scrap` ; drapeaux lus ailleurs : `quiet` (Sleepers), `reveal` (brume, cachés), `scan` (fiche complète), `landing`.

On peut ajouter une statistique ou un crochet : une ligne dans `siege.js`, une ligne ici.

**Outils du moteur** : `spawn` `slow` `stun` `push` `element` `hurt` (dégâts nets) `damage` (dégâts calculés) `hitscan` `launch` (projectile) `explode` `zone` (sol) `shoot` (tir ennemi) `telegraph` (danger annoncé) `board` (agrippe) `hurtGen` `healGen` `disableGen` `hurtPilot` `healPilot` `addProp` `dropChest` `earn` `walk` `inRadius` `startBoss` `win` `lose`.

**Corps.** `SHAPES[id]` donne `h`, `r`, `head` pour un humanoïde, ou `parts` : sphères locales `{ id, zone, x, y, z, r }` (z vers l'avant) partagées avec le rendu. `weak` ajoute des points faibles (×2,5). Champs utiles d'un infecté : `y` (altitude), `hidden`, `untouchable`, `plate`, `immune`, `resist`, `heavy`, `stun`, `burn`, `marks`, `attack`, `state`, `mutation`, `tags` (famille ; `Élites` pour les élites).

**Voies.** Une carte a des `tracks` avec `at(u) → { x, y, z, yaw }`. yaw 0 regarde vers −z, positif tourne à gauche. `pilot.x/y/z/yaw` suivent. `input.climb` ±1 emprunte un lien. `input.guard` tenu : garde (`s.guarding`), l'arme se tait.

## Modes, météo et événements

Chaque mode vit dans `src/sim/modes/` ; `index.js` les assemble. En plus de `rules`, `setup`, `step`, `dayOver` et `bossDead`, un mode peut avoir `prepare(config, brut)` (impose carte, pilote ou graine avant la création), `finish(s)` (remplit `s.result`) et des fonctions nommées comme un crochet (`dayStart`, `kill`…). `prepareConfig(config)` donne la configuration complète avant de charger le décor.

| Champ lu par l'interface et le rendu | Contenu |
|---|---|
| `s.mode.objective(s)` | `{ text, value, goal, unit?, secondary?, list? }` |
| `s.markers` | repères du moment : `{ kind: 'tirer', 'aller', 'garder', 'viser' ou 'épargner', x, y, z, text, ref }` |
| `s.result` | `{ objective, text, civilians: { saved, total }, score, rank, parts, medal, points }`, plus `chapter`, `secondary`, `task` en campagne |
| `s.visibility`, `s.seen(foe)` | portée de vue en mètres (99 : claire) et visibilité réelle : lampe, lumières, yeux |
| `s.weather` `s.nextWeather` `s.dayEvent` `s.nextEvent` | état du jour et annonce de la veille |
| `s.frost` `s.lights` `s.lamp` `s.eyes` `s.railBlock` | givre du rail (0 à 1), lumières au sol, lampe, yeux seuls visibles, moitié de rail coupée |
| `s.wings` | tourelles des équipières de MODE011 ; `input.input2` pilote la première. `s.second` : la deuxième place humaine (`src/sim/modes/seats.js`), `seatView(s)` : la partie vue de cette place |
| `s.sectors`, `s.boss.lastHope` | chapitre 20 ; `config.slowBosses` devient `bossMemory` |

Événements : `notice` {text, sub, x, z}, `allyIn` `allyOut` {ally, safe}, `rescued`, `objective`, `pickup`, `gate`, `gateDone`, `nodeWake`, `railFrost`, `railThaw`, `wingFire`, `wingReload`, `lastHope`. Annonces nouvelles de `telegraph` : `lightning`, `leak`, `jolt`, `sand`, `crate`, `wave`. En Boss Rush, `s.boss` vaut `null` entre deux boss alors que la phase reste `boss`.

`node tools/balance/modes.mjs modes|chapitres|missions 6 I bon` mesure la difficulté avec le robot tireur.

`node tools/balance/rythme.mjs M001,M014 regulier 0 1-3 [simple|habitue] [jours|bilan|causes|paires|json]` mesure le rythme des vingt cartes, jour par jour : première menace, infectés proches, côtés actifs, pression, vides, générateurs perdus, part de la carte dans les morts. `OLD=1` joue les règles d'avant D283, `NEUTRE=1` ôte les mécaniques de la carte. `paires` donne les cartes qui se ressemblent le plus. `habitue.mjs` est le robot qui se sert des objets de la carte.

## Partie à deux

`src/sim/modes/seats.js` donne à la deuxième joueuse ses propres arme, héroïne, vie et énergie dans une seule simulation. `src/net` ne connaît ni rendu ni écran, sauf `remote.js` et `local.js` qui le relient au jeu :

| Fichier | Rôle |
|---|---|
| `lockstep.js` | pas verrouillé, délai, sommes de contrôle |
| `frames.js` `config.js` | paquets et configuration, contrôlés à la réception |
| `session.js` | accueil, synchronisation par le journal, pause, coupure, reprise |
| `signal.js` `rtc.js` | codes `DS1-…` et liaison WebRTC directe |
| `exact.js` `digest.js` `version.js` | mathématiques identiques partout, somme de contrôle, version des règles |
| `remote.js` `local.js` | séance à distance, manette sur la même machine |

`node tools/qa/duo.mjs <dossier> jeu|local|bloque` joue une partie entre deux pages du même navigateur.

## Boss

Un fichier par famille dans `src/sim/bosses/`, écrit avec `make()` de `kit.js` : `limits` (part de PV où finit chaque phase), `cycle` (états enchaînés, par phase), `states` (`time`, `open`, `in`, `step`, `out`, `to`). `shapes.js` décrit les corps, les états, les annexes (`X_…`), les objets et les dangers annoncés : le rendu et le son s'y fient.

Toute attaque passe par `strike`, `strikeGen`, `menace`, `rush` ou `hazard`, qui annoncent au moins une seconde. `place(s, b, k, d)` et `segment(s, u, demi)` valent sur toutes les voies ; pas de coordonnées en dur. `BOSSES[id].aim(s, b)` dit quoi viser, `inDanger(s, u)` si une place du rail est menacée.

Options de partie : `bossPhase` (1 à 3, 4 pour Omega) commence à une phase, `bossMemory` (liste d'identifiants) donne à Omega les boss à rejouer. `bossHp(id, { chapter, players })` donne les PV ; un mode les impose par `rules.bossHp`.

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
node tools/qa/skygame.mjs dossier 1                         le jeu réel, jours 1, 3, 6 et 10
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
- Héroïne et équipages : `stream.dressed()` attend leurs niveaux avant le rideau. Un maillage sans index (pièces de machine) a aussi les siens, employés dans les ombres et les reflets seulement.
- Horde : trois niveaux par corps, imposteurs au loin, poses espacées pour les petites silhouettes. Jamais pour un boss, ni pour un infecté proche qui attaque.
- Caches : `const models = shelf('infectés', { bytes })` remplace une Map et reste borné. Au changement de partie, ce qui ne sert plus est rendu.
- Qualité : la définition baisse d'abord, puis foule lointaine, nuages, eau, volumes, effets, rebonds, reflets, ombres. Pendant un boss, seule la définition bouge, par petits pas. Un réglage choisi à la main n'est jamais touché.
- F8 affiche les mesures. Les seuils sont dans `src/render/stream/limits.js`. Aucune mesure n'a encore été faite sur une vraie carte graphique.

## Grand Siège

`new Siege({ map, scale: 'grand' })`. Sans `scale`, rien de ce qui suit n'est actif. Règles dans `src/sim/grand/` : `sheets.js` (une fiche par carte), `place.js` (la fiche devient une carte de simulation), `rules.js` (tous les nombres), `horde.js` (foule du jour), `index.js` (pile, porte, échelles, foule lointaine). Ailleurs, seuls de petits `if (s.grand)`.

Contrôles : `node tools/qa/boss-cadre.mjs --maps M010` calcule la part d'écran couverte par chaque boss et le temps où sa cible se voit ; `tools/qa/boss-ecran.mjs` la mesure sur les modèles réels ; `tools/balance/grand.mjs` joue des parties entières au robot. `tools/qa/premiere.mjs --scale grand --strict` compte les toutes premières images après le rideau et sort en erreur au-delà du budget ; `--detail 10` dit quelle passe et quelle pièce pèsent, `--shots <dossier>` enregistre la vraie image. `tools/qa/maps.mjs` ne passe pas par le streaming : il ne montre pas l'effet des niveaux de détail.

Image dans `src/render/maps/grand/` : `forms.js` (structure de chaque lieu : mur, garde-corps, consoles, explosifs, repères), `base.js` (assemblage, portail, pièces mobiles), `vista.js` (brume, oiseaux, explosions lointaines, convoi, effondrement), `crowd.js` (foule lointaine, torches, poussière), `pieces.js` (façades, montagnes, voitures, feux…), `relief.js` (traces, cratères, marquages et terres peints dans la matière du sol ; nappes de lumière `wash`, un appel par carte), `common.js` (terrain, ciel et matières d'une carte sans classe à elle).

### Ajouter une carte en grand

1. Fiche : une ligne dans `SHEETS`. Les champs sont expliqués en tête de fichier. Garder les citernes hors des voies `roads`, et la porte entre deux consoles.
2. Nom du lieu : sa traduction dans `src/ui/text/en/words.js`.
3. Structure : une ligne dans `FORMS` (`forms.js`) choisit `wall`, `guard`, `ledge`, `fuel` et dessine les repères des deux bouts dans `flank(d)`. Ne rien poser entre z = 0 et la caméra (5 m derrière le rail) sous 7 m de haut.
4. Décor : un thème dans `common.js` suffit pour jouer. Pour un décor sur mesure, créer `grand/M0xx.js` qui exporte une classe `extends GrandDecor`, avec `skin()` (matières), `wall()` (le mur), `field()` (le champ de bataille) et `far()` (l'horizon). Il passe devant le thème. Modèles : `M005.js`, `M001.js`, `M018.js`.
5. Position : `d.at(x, q, y)` place un objet à `q` mètres devant le pied du mur. Laisser libres les voies et les alentours des citernes : `strew` et `cars` le font seuls.
6. Regarder : `SCALE=grand node tools/qa/maps.mjs …`, de la tourelle et de loin, de jour et de nuit.
7. Mesurer : `node tools/qa/budget.mjs --q 1 --scale grand --maps M0xx`. Les seuils sont les mêmes qu'en taille normale.
8. Boss, super-armes, drones, panne, pile et lampe en vrai jeu : `node tools/qa/grand-scenes.mjs <dossier> M0xx boss:B004,super:SW01,panne`.
9. `node --test tests/grand.test.mjs`.

## Textes anglais et Elysium

- Le catalogue, la campagne et les archives sont écrits en français dans les données. Leur anglais vit dans `src/ui/text/en/`, enregistré par `tables.js` et chargé au premier passage en anglais. `tests/ui-anglais.test.mjs` échoue si un texte manque ou reste en français. `src/data/bible.json` n'est jamais modifié.
- Panneaux et mini-jeux d'Elysium : `see('…')` et `` L`…${x}` ``, avec une ligne `français = anglais` dans `src/ui/text/en/elysium.js`. `tests/elysium-anglais.test.mjs` cherche les lignes absentes. Les scènes ont leur propre dossier, `src/data/elysium/en/` : même format, même ordre et mêmes clés que le français, reliées par `src/ui/text/en/elysium-scenes.js` et chargées au premier passage en anglais. Une réplique ajoutée en français doit l'être aussi en anglais : `tests/elysium-scenes-anglais.test.mjs` compare les deux charpentes.
- Scénario (`src/data/elysium/format.js`) : `[adulte]` et `[sobre]` en tête de ligne ; après la clé d'une réponse, `!` blesse, `~` refuse et termine la scène, `+` n'existe qu'avec le contenu adulte, `-` que sans. Toute lecture passe par `shown(étapes, adult)` et `offered(étape, adult)`.
- Bavardages : `src/data/elysium/ambiance.js` (seule, à deux, par lieu et par chapitre), choisis par `chatter()` dans `life.js`. Les décors changent aux chapitres 6, 11 et 16 (`src/ui/elysium/growth.js`).
- Mini-jeux : `games/shell.js` porte le compte à rebours, les commandes selon l'appareil, la vibration et la place des touches à l'écran. Un jeu ne déclare que `pads`, `rules` et `Play`.
- Captures : `node tools/qa/elysium.mjs <dossier> ages,bulles,manette,tactile [LxH]`.
