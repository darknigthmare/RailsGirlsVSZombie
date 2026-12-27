// Fiches du Grand Siège : une par carte. Les nombres sont en mètres et restent « à confirmer » (D80).
//   place   l'endroit surélevé, en français        kind    famille du lieu (voir la bible, chapitre 8)
//   height  hauteur du chemin de ronde             slots   emplacements de générateur, une console chacun, en contrebas du rail
//   gap     écart entre deux consoles              gate    abscisse de la porte, au pied du mur
//   bend    flèche du rail : > 0 les bouts reculent, < 0 ils avancent vers l'ennemi et le mur se voit de profil
//   vee     pointe au milieu (> 0 : une proue)     wave    ondulation [amplitude, nombre de vagues]
//   depth   profondeur du terrain                  width   demi-largeur du terrain où marche la foule
//   lifts   'echelle' ou 'monte-charge'            roads   abscisses des voies d'approche au loin
//   share   part de l'assaut du jour, 1 par défaut : moins là où piliers, maisons et arbres arrêtent les balles
//   charge  charge en plus de chaque générateur, 0 par défaut : là où l'on court plus qu'on ne tire
//   calm    vie de la foule en Crise 0, 1 par défaut (voir calm() dans rules.js) : plus là où le lieu protège déjà la débutante, moins là où il l'expose (D269)
//   firm    part du durcissement de la foule aux Crises I et II, 1 par défaut (D276)
//   three   corrections de la Crise III (D277) : peak, vie de la foule, 1 par défaut (sous 1, allège aussi les coups au réseau) ; surge, charge en plus (ou en moins) de chaque générateur, 0 par défaut
//   four    les mêmes pour la Crise IV (D277)
//   fuel    citernes à faire sauter [x, profondeur devant le pied] ; leur aspect est propre à la carte (render/maps/grand/forms.js)
export const SHEETS = {
  M001: { place: 'Viaduc de l’avenue', kind: 'viaduc', height: 15, three: { peak: 1.65, surge: -0.13 }, four: { peak: 1.26 }, slots: 8, gap: 9.5, bend: 0, depth: 220, width: 62, gate: 9.5, lifts: 'echelle', roads: [-44, 0, 44], fuel: [[-22, 26], [37, 32]] },
  M002: { place: 'Toit des urgences', kind: 'toit', height: 19, calm: 2.1, three: { peak: 1.28, surge: -0.08 }, four: { surge: 0.06 }, slots: 7, gap: 9.5, bend: -9, depth: 190, width: 56, gate: -4.75, lifts: 'monte-charge', roads: [-34, 30], fuel: [[-16, 24], [24, 34]] },
  M003: { place: 'Verrière du centre commercial', kind: 'toit', height: 16, calm: 0.85, firm: 0.4, four: { surge: 0.1 }, slots: 8, gap: 9.5, bend: 9, depth: 200, width: 64, gate: 9.5, lifts: 'monte-charge', roads: [-42, 0, 42], fuel: [[-30, 30], [22, 38]] },
  M004: { place: 'Toit-terrasse du commissariat', kind: 'toit', height: 17, calm: 0.6, firm: 0.35, three: { surge: -0.04 }, four: { surge: 0.05 }, slots: 7, gap: 9.5, bend: 0, vee: 9, depth: 180, width: 54, gate: -4.75, lifts: 'echelle', roads: [-30, 30], fuel: [[-20, 24], [20, 34]] },
  M005: { place: 'Mur d’enceinte', kind: 'rempart', height: 16, three: { surge: -0.06 }, slots: 8, gap: 9.5, bend: 5, depth: 220, width: 66, gate: -9.5, lifts: 'echelle', roads: [-36, 6, 46], fuel: [[-26, 24], [33, 30]] },
  M006: { place: 'Passerelle du terminal', kind: 'viaduc', height: 20, calm: 1.25, three: { peak: 1.5, surge: -0.13 }, four: { peak: 1.15 }, slots: 8, gap: 9.5, bend: -6, depth: 250, width: 76, gate: 9.5, lifts: 'monte-charge', roads: [-50, 0, 50], fuel: [[-32, 30], [26, 40]] },
  M007: { place: 'Pont ferroviaire', kind: 'viaduc', height: 24, three: { peak: 1.1, surge: -0.05 }, four: { peak: 0.85, surge: 0.04 }, slots: 7, gap: 9.5, bend: 0, wave: [2.5, 1], depth: 200, width: 54, gate: 4.75, lifts: 'echelle', roads: [-26, 26], fuel: [[-18, 28], [22, 36]] },
  M008: { place: 'Mezzanine de la grande gare', kind: 'toit', height: 13, calm: 0.4, firm: 0.06, three: { peak: 0.5, surge: 0.18 }, four: { peak: 0.4, surge: 0.36 }, slots: 7, gap: 9.5, bend: -7, depth: 150, width: 46, gate: 4.75, share: 0.7, lifts: 'monte-charge', roads: [-28, 28], fuel: [[-15, 22], [15, 30]] },
  M009: { place: 'Digue du grand collecteur', kind: 'barrage', height: 13, share: 0.75, charge: 0.15, four: { peak: 0.8, surge: 0.08 }, slots: 7, gap: 9.5, bend: -8, depth: 160, width: 50, gate: 4.75, lifts: 'echelle', roads: [-24, 24], fuel: [[-18, 24], [18, 34]] },
  M010: { place: 'Passerelle des colonnes', kind: 'viaduc', height: 21, calm: 1.1, three: { peak: 1.3, surge: -0.09 }, four: { surge: 0.04 }, slots: 8, gap: 9.5, bend: 0, wave: [3, 2], depth: 200, width: 60, gate: -9.5, lifts: 'monte-charge', roads: [-40, 0, 40], fuel: [[-28, 26], [28, 26], [14, 48]] },
  M011: { place: 'Couronne du réacteur', kind: 'barrage', height: 22, three: { peak: 1.3, surge: -0.04 }, slots: 8, gap: 9.5, bend: 14, depth: 200, width: 64, gate: 9.5, lifts: 'monte-charge', roads: [-44, 0, 44], fuel: [[-24, 28], [24, 28]] },
  M012: { place: 'Galerie du laboratoire', kind: 'toit', height: 14, three: { peak: 1.39, surge: -0.08 }, four: { peak: 1.06 }, slots: 7, gap: 9.5, bend: -5, depth: 160, width: 50, gate: 4.75, lifts: 'monte-charge', roads: [-30, 30], fuel: [[-20, 24], [20, 24]] },
  M013: { place: 'Rempart de la forteresse', kind: 'rempart', height: 17, calm: 0.87, firm: 0.65, four: { peak: 0.88 }, slots: 8, gap: 9.5, bend: 0, vee: 7, depth: 240, width: 72, gate: 9.5, lifts: 'echelle', roads: [-48, -10, 40], fuel: [[-30, 28], [22, 38]] },
  M014: { place: 'Pont du porte-conteneurs', kind: 'navire', height: 20, calm: 0.85, firm: 0.3, three: { surge: -0.06 }, four: { peak: 0.65, surge: 0.06 }, slots: 8, gap: 9.5, bend: 13, depth: 210, width: 66, gate: -9.5, lifts: 'echelle', roads: [-42, 4, 44], fuel: [[-28, 26], [28, 30]] },
  M015: { place: 'Murs du vieux village', kind: 'rempart', height: 13, calm: 0.65, firm: 0.27, share: 0.8, four: { peak: 0.65, surge: 0.11 }, slots: 7, gap: 9.5, bend: 6, depth: 180, width: 54, gate: 4.75, lifts: 'echelle', roads: [-32, 28], fuel: [[-18, 26], [22, 32]] },
  M016: { place: 'Crête aux lucioles', kind: 'crete', height: 17, calm: 0.9, firm: 0.4, share: 0.75, four: { peak: 0.67, surge: 0.15 }, slots: 7, gap: 9.5, bend: 0, wave: [4, 1.5], depth: 190, width: 58, gate: 4.75, lifts: 'echelle', roads: [-34, 0, 34], fuel: [[-20, 26], [20, 30]] },
  M017: { place: 'Terrasse des mausolées', kind: 'rempart', height: 14, three: { peak: 1.9, surge: -0.07 }, four: { peak: 1.45 }, slots: 7, gap: 9.5, bend: -7, depth: 180, width: 58, gate: -4.75, lifts: 'echelle', roads: [-36, 0, 36], fuel: [[-22, 24], [22, 34]] },
  M018: { place: 'Barrage gelé', kind: 'barrage', height: 25, calm: 1.7, three: { peak: 2.62, surge: -0.13 }, four: { peak: 2 }, slots: 8, gap: 9.5, bend: -8, depth: 240, width: 66, gate: 9.5, lifts: 'monte-charge', roads: [-40, 0, 40], fuel: [[-24, 30], [28, 34]] },
  M019: { place: 'Falaise du puits', kind: 'crete', height: 23, calm: 0.45, firm: 0.25, four: { peak: 0.55, surge: 0.06 }, slots: 7, gap: 9.5, bend: -4, wave: [3, 2], depth: 250, width: 76, gate: -4.75, lifts: 'monte-charge', roads: [-50, 0, 50], fuel: [[-22, 28], [22, 36]] },
  M020: { place: 'Dernier rempart', kind: 'toit', height: 32, calm: 2, three: { peak: 3.85, surge: -0.13 }, four: { peak: 2.95 }, slots: 9, gap: 9.5, bend: -10, depth: 250, width: 78, gate: 4.75, lifts: 'monte-charge', roads: [-54, -18, 18, 54], fuel: [[-34, 28], [16, 30]] }
};
