# DEAD SIEGE — Bible du jeu, édition 1.2

*RailsGirlsVSZombie : Dead Siege*. Rail shooter 3D de défense, zombies, héroïnes anime adultes. Le jeu se fait sur le web, aussi beau qu'un navigateur le permet. Une version Unreal reste prévue pour plus tard.

Cette édition fusionne les 48 notes de l'archive de conception (V0.7 à V0.49), tranche leurs contradictions et écrit ce qui n'y était qu'un nom. L'archive reste intacte sur le [Drive](https://drive.google.com/drive/folders/10kxjVjO-i8VehVm5gL00A2lHbT1IySA5).

## Par où commencer

| Vous voulez… | Lisez |
|---|---|
| Comprendre le jeu en cinq minutes | [01 Vision](01-vision.md) |
| Coder la prochaine version | [02 Classic Siege](02-classic-siege.md), [03 Combat](03-combat.md), [15 Production](15-production.md) |
| Dessiner, modéliser, animer | [04 Héroïnes](04-heroines.md), [10 Costumes](10-costumes-glamour.md), [12 Direction artistique et audio](12-direction-artistique-audio.md) |
| Construire le rendu, la météo, l'eau, les effets | [19 Rendu next-gen](19-rendu-next-gen.md), [14 Technique](14-technique.md) |
| Écrire | [04 Héroïnes](04-heroines.md), [08 Monde et campagne](08-monde-campagne.md), [11 Elysium](11-elysium.md) |
| Savoir pourquoi un choix a été fait | [17 Décisions](17-decisions.md) |

## Sommaire

1. [Vision](01-vision.md)
2. [Classic Siege : la boucle](02-classic-siege.md)
3. [Combat](03-combat.md)
4. [Les 20 héroïnes](04-heroines.md)
5. [Arsenal et plateformes](05-arsenal.md)
6. [Bestiaire](06-bestiaire.md)
7. [Boss](07-boss.md)
8. [Monde, campagne et cartes](08-monde-campagne.md)
9. [Cartes roguelite](09-roguelite.md)
10. [Costumes et glamour](10-costumes-glamour.md)
11. [Elysium : QG, affinité, mini-jeux](11-elysium.md)
12. [Direction artistique et audio](12-direction-artistique-audio.md)
13. [Interface et accessibilité](13-interface-accessibilite.md)
14. [Technique](14-technique.md)
15. [Production : état réel, lots, risques](15-production.md)
16. [Modes et DLC](16-modes-dlc.md)
17. [Décisions et arbitrages](17-decisions.md)
18. [Annexe : catalogues nominatifs](18-annexe-catalogues.md)
19. [Rendu next-gen : lumière, ciel, météo, eau, effets](19-rendu-next-gen.md)

## Règles de lecture

- **Priorité** : le code testé dit ce qui *existe*, cette bible dit ce qui est *voulu*, l'archive dit d'où ça *vient*. En cas de conflit entre l'archive et la bible, la bible gagne.
- **Chiffres** : ceux du Classic Siege vivent dans [`data/classic-siege.json`](data/classic-siege.json) et sont vérifiés par simulation. Tous les autres chiffres sont des points de départ non testés.
- **Statuts** : `planned` (un nom), `specified` (une fiche exploitable), `prototype` (tourne dans le jeu), `integrated`, `tested`, `released`. Les quatre derniers exigent une preuve : chemin, commit ou test.
- **Identifiants** : trois ou quatre chiffres (`H001`, `W001`, `Z001`, `B001`, `T001`, `M001`). Les formes courtes de l'archive (`H01`, `T01`) sont des alias.

## Vérifier la bible

```
npm test                               # catalogues complets, identifiants uniques, équilibrage dans les clous
node tools/bible/simulate.mjs 200 I    # 200 parties simulées par profil, Crise I
```
