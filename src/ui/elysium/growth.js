// Le dépôt grandit avec la campagne (page 11 de la bible) : des bâches et une cafetière au début, une petite ville à la fin.
// Quatre âges : chapitres 1 à 5, 6 à 10, 11 à 15, 16 à 20. Chaque salle commune ajoute ou retire quelques objets à son décor de base.
import { M } from './mold.js';
import { P } from './props.js';
const { paint, wood, metal, cloth, velvet, leaf, soft, glow, gloss, plank, brass, glass, screen } = M, BUNT = ['#ff8fc0', '#ffd84a', '#7fd1b2', '#e85a5a', '#8fb0ff', '#f4ead8'];
// Fanions sur un fil, d'un mur à l'autre.
const bunting = (m, x0, x1, y, z, n, sag = 0.3) => { const at = u => [x0 + (x1 - x0) * u, y - sag * Math.sin(u * Math.PI), z]; m.tube([0, 0.25, 0.5, 0.75, 1].map(at), 0.006, '#d8d0c0', cloth); for (let i = 0; i < n; i++) { const [x, yy] = at((i + 0.5) / n); m.box(0.15, 0.19, 0.008, x, yy - 0.1, z, BUNT[i % 6], cloth, { rz: 0.05 * (i % 3 - 1), bevel: 0 }); } };
// Matelas roulé ou posé au sol avec sa couverture.
const pallet = (m, x, z, c, ry = 0) => m.at(x, 0, z, ry, () => { m.box(1.7, 0.12, 0.7, 0, 0.06, 0, '#c8bca4', cloth, { bevel: 0.04 }); m.box(1.15, 0.05, 0.74, 0.2, 0.14, 0, c, cloth, { bevel: 0.02 }); m.box(0.34, 0.1, 0.5, -0.62, 0.16, 0, '#e4dccb', cloth, { bevel: 0.04 }); });
// Bâche tendue entre deux perches.
const tarp = (m, x, z, w, c) => { for (const s of [-1, 1]) m.rod(0.025, 2.0, x + s * w / 2, 1.0, z, '#6b5a44', wood); m.fold(w, 1.45, x, 1.25, z, c, cloth); m.rod(0.02, w + 0.1, x, 1.98, z, '#6b5a44', wood, { rz: Math.PI / 2 }); };
const bucket = (m, x, z) => m.lathe([[0.001, 0], [0.13, 0], [0.17, 0.26], [0.16, 0.26], [0.12, 0.02]], x, 0, z, '#8d9298', metal);
const bouquet = (m, x, y, z) => { m.lathe([[0.001, 0], [0.05, 0], [0.06, 0.1], [0.04, 0.16]], x, y, z, '#7fb0ae', gloss); for (let i = 0; i < 6; i++) m.ball(0.045, x + Math.cos(i * 1.05) * 0.07, y + 0.22 + 0.04 * (i % 2), z + Math.sin(i * 1.05) * 0.07, BUNT[i], leaf, { seg: 6 }); };
const photos = (m, x, y, z, n, w) => { for (let i = 0; i < n; i++) { m.box(0.17, 0.21, 0.01, x + (i % 5 - 2) * w, y - Math.floor(i / 5) * 0.27, z, '#f6f0e2', paint, { rz: 0.09 * ((i * 7 % 5) - 2) / 2, bevel: 0 }); m.box(0.13, 0.13, 0.008, x + (i % 5 - 2) * w, y + 0.02 - Math.floor(i / 5) * 0.27, z + 0.008, ['#7a9ab0', '#b0805a', '#8aa86a', '#c08a9a', '#6a7a9a'][i * 3 % 5], paint, { rz: 0.09 * ((i * 7 % 5) - 2) / 2, bevel: 0 }); } };

export const AGES = [6, 11, 16], ageOf = chapter => AGES.filter(c => chapter >= c).length;
export const GROW = {
  Q01(m, w, a) {
    m.at(0, 0.36, 0, 0, () => {
      if (a === 0) { pallet(m, -w * 0.12, 1.45, '#6f7f96'); pallet(m, w * 0.12, 1.5, '#8a5a4a', 0.06); tarp(m, w * 0.28, 1.25, 1.7, '#5f7486'); }
      if (a === 1) { pallet(m, w * 0.12, 1.5, '#8a5a4a', 0.06); P.plant(m, w * 0.24, 1.3, 0.8); }
      if (a >= 2) { P.plant(m, w * 0.22, 1.3, 1.0); P.plant(m, w * 0.47, 1.3, 0.8, '#5fa84f', '#7fb0ae'); }
      if (a >= 3) { P.round(m, 0.4, -w * 0.06, 1.45, '#6b4630', 0.72, '#e8c8d0'); bouquet(m, -w * 0.06, 0.74, 1.45); P.stool(m, -w * 0.12, 1.5, 0.46, '#7fd1b2'); }
    });
    if (a === 0) { bucket(m, -w * 0.05, 0.6); m.box(1.5, 0.95, 0.02, w * 0.02, 2.0, -2.93, '#4f6476', cloth, { rz: 0.05 }); }
    if (a >= 1) bunting(m, -w * 0.48, w * 0.05, 3.2, 0.9, 13); if (a >= 2) { bunting(m, -w * 0.02, w * 0.48, 3.15, 1.2, 13); photos(m, w * 0.26, 2.75, -2.9, 10, 0.24); }
  },
  Q13(m, w, a) {
    if (a === 0) { pallet(m, w * 0.12, 0.4, '#4f7a86', 0.1); pallet(m, w * 0.3, -1.6, '#c98a4a'); bucket(m, w * 0.02, -0.7); }
    if (a >= 1) { P.carpet(m, w * 0.3, 0.6, 2.2, 1.5, '#4f6a5a'); photos(m, w * 0.14, 2.2, -2.94, 5, 0.22); }
    if (a >= 2) { m.box(1.2, 0.9, 0.42, w * 0.3, 0.45, -2.7, '#6b4630', wood); for (let i = 0; i < 3; i++) m.box(1.1, 0.02, 0.02, w * 0.3, 0.24 + i * 0.26, -2.48, '#d8b45a', brass); bouquet(m, w * 0.27, 0.9, -2.7); photos(m, w * 0.31, 2.2, -2.94, 5, 0.22); }
    if (a >= 3) { P.curtain(m, w * 0.12, 1.5, -1.9, 1.9, 2.6, '#7fa8a0', cloth, Math.PI / 2); P.plant(m, w * 0.45, 1.6, 0.9); }
  },
  Q15(m, w, a) {
    if (a === 0) { P.crate(m, w * 0.42, 0.9, 0.6); P.crate(m, w * 0.42, 1.6, 0.5, '#7a6a4a'); m.box(1.7, 1.0, 0.02, -w * 0.3, 2.3, -2.94, '#6b7a86', cloth, { rz: -0.04 }); }
    if (a >= 1) { m.box(1.3, 0.85, 0.05, -w * 0.3, 2.2, -2.93, '#2a3a34', paint); m.box(1.4, 0.95, 0.03, -w * 0.3, 2.2, -2.95, '#8a6440', wood); for (let i = 0; i < 5; i++) m.box(0.5 + 0.14 * (i * 3 % 4), 0.035, 0.006, -w * 0.3 - 0.15, 2.48 - i * 0.13, -2.9, '#f0ead8', paint, { bevel: 0 }); bunting(m, -w * 0.48, w * 0.16, 3.2, 0.2, 14); }
    if (a >= 2) { for (const x of [-w * 0.3, w * 0.04]) { m.box(2.32, 0.012, 0.4, x, 0.785, x < 0 ? 0.6 : 0.9, '#c84a56', cloth, { bevel: 0 }); bouquet(m, x + 0.35, 0.79, x < 0 ? 0.6 : 0.9); } P.table(m, 1.2, 0.8, w * 0.38, 1.1, '#8a6440'); P.stool(m, w * 0.32, 1.7, 0.46, '#c98a3a'); P.stool(m, w * 0.43, 1.7, 0.46, '#7a9a4a'); }
    if (a >= 3) { bunting(m, -w * 0.1, w * 0.48, 3.25, 1.1, 13); photos(m, -w * 0.09, 2.3, -2.94, 15, 0.22); for (let i = 0; i < 4; i++) { m.rod(0.19 - i * 0.045, 0.1, w * 0.38, 0.83 + i * 0.1, 1.1, ['#f6e6ea', '#ffd0dc', '#f6e6ea', '#ff9fc0'][i], paint); } m.ball(0.03, w * 0.38, 1.26, 1.1, '#e8304a', gloss); }
  },
  Q17(m, w, a) {
    if (a === 0) { P.crate(m, w * 0.06, 2.0, 0.5); m.box(1.2, 0.08, 0.8, -w * 0.12, 0.62, -0.62, '#6f7f96', cloth, { bevel: 0.03, rz: 0.02 }); }
    if (a >= 1) for (const [x, c] of [[-0.8, '#ffd84a'], [0, '#7fd1b2'], [0.8, '#f4ead8']]) m.box(0.42, 0.4, 0.16, -w * 0.05 + x, 0.72, -0.78, c, velvet, { bevel: 0.07, rx: -0.25, rz: x * 0.12 });
    if (a >= 2) { bunting(m, w * 0.14, w * 0.48, 3.15, -1.4, 8, 0.22); P.plant(m, -w * 0.3, -2.4, 1.2, '#4f9a5a', '#c98a3a'); }
    if (a >= 3) { photos(m, w * 0.16, 2.55, -2.94, 10, 0.2); m.box(0.5, 0.34, 0.05, w * 0.34, 1.5, -2.42, '#c9a24a', brass); m.box(0.4, 0.25, 0.01, w * 0.34, 1.5, -2.39, '#ffb0c8', screen, { bevel: 0 }); bouquet(m, w * 0.4, 1.33, -2.6); }
  },
  Q18(m, w, a) { if (a === 0) { P.crate(m, w * 0.2, 1.7, 0.6); P.crate(m, w * 0.27, 1.9, 0.45, '#7a6a4a'); } if (a >= 2) bouquet(m, -w * 0.2, 0.78, 0.6); if (a >= 3) { P.armchair(m, w * 0.2, 1.4, -0.5, '#3f6b62'); P.plant(m, w * 0.46, 1.9, 1.0); } },
  Q33(m, w, a) {
    if (a === 0) { tarp(m, -w * 0.2, -0.6, 2.2, '#8a9a7a'); bucket(m, w * 0.02, 0.2); }
    if (a >= 1) for (let i = 0; i < 6; i++) { m.rod(0.012, 1.1, -w * 0.25 + i * 0.3, 0.55, -0.9, '#8a6a40', wood); m.ball(0.13, -w * 0.25 + i * 0.3, 0.9, -0.9, '#6aa84a', leaf, { seg: 7 }); m.ball(0.045, -w * 0.25 + i * 0.3 + 0.08, 0.84, -0.8, '#e8402a', gloss); }
    if (a >= 2) { P.bench(m, -w * 0.12, 0.35, 1.7, 0, '#7fb0ae'); for (const s of [-1, 1]) { m.rod(0.04, 2.3, w * 0.02 + s * 0.65, 1.15, -0.2, '#e8ece4', wood); for (let i = 0; i < 8; i++) m.ball(0.12, w * 0.02 + s * 0.65 + 0.06 * (i % 2), 0.3 + i * 0.27, -0.18, i % 3 ? '#5a9a48' : '#ff8fa8', leaf, { seg: 6 }); } for (let i = 0; i < 9; i++) m.ball(0.13, w * 0.02 - 0.65 + i * 0.163, 2.3 + 0.2 * Math.sin(i / 8 * Math.PI), -0.2, i % 2 ? '#ff8fa8' : '#5a9a48', leaf, { seg: 6 }); }
    if (a >= 3) { m.box(0.5, 0.36, 0.4, w * 0.46, 0.85, -0.9, '#ffd84a', wood); m.box(0.6, 0.06, 0.5, w * 0.46, 1.06, -0.9, '#f4ead8', wood); for (const [x, z] of [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]]) m.rod(0.025, 0.68, w * 0.46 + x, 0.34, -0.9 + z, '#8a6440', wood); bunting(m, -w * 0.48, w * 0.48, 3.3, 0.4, 24, 0.4); }
  },
  Q14(m, w, a) { if (a === 0) { P.crate(m, w * 0.3, -2.3, 0.6); m.box(1.6, 0.9, 0.02, -w * 0.02, 2.9, -2.9, '#6b7a86', cloth, { rz: 0.04 }); } if (a >= 2) for (let i = 0; i < 6; i++) bouquet(m, (i + 0.5) / 6 * (w - 0.6) - (w - 0.6) / 2 + 0.42, 0.04, -2.5); if (a >= 3) bunting(m, -w * 0.48, w * 0.48, 3.2, 0.2, 26, 0.35); },
  Q11(m, w, a) { if (a === 0) { pallet(m, w * 0.1, 0.4, '#7fa8a8'); P.crate(m, w * 0.14, -2.5, 0.6); } if (a >= 1) photos(m, -w * 0.14, 2.8, -2.93, 5, 0.24); if (a >= 2) for (let i = 0; i < 3; i++) bouquet(m, w * 0.32 - 0.62 + i * 0.6, 0.84, 0.56); if (a >= 3) bunting(m, -w * 0.48, w * 0.2, 3.25, -0.9, 14); },
  // La salle des trophées se remplit : une vitrine de plus par âge.
  Q34(m, w, a) { for (let i = 0; i < a; i++) { const x = (i - 1) * w * 0.29, z = 1.75; m.box(0.62, 0.7, 0.5, x, 0.35, z, '#43301f', wood); m.box(0.56, 0.5, 0.44, x, 0.96, z, '#d8ecf4', glass); if (i === 0) m.rod(0.16, 0.05, x, 0.86, z, '#e8c040', brass, { rx: 1.2 }); else if (i === 1) { m.rod(0.05, 0.34, x, 0.9, z, '#b8bcc0', metal, { rz: 0.5 }); m.ball(0.09, x + 0.12, 0.8, z, '#58c8e8', soft); } else { m.lathe([[0.1, 0], [0.03, 0.06], [0.03, 0.14], [0.13, 0.32], [0.11, 0.32]], x, 0.72, z, '#ffd050', brass); } m.lamp(x, 1.35, z + 0.1, '#ffe0a0', 0.5, 0.1); } if (a >= 2) bunting(m, -w * 0.46, w * 0.46, 3.3, -1.2, 18, 0.25); },
  Q05(m, w, a) { if (a === 0) { P.crate(m, w * 0.42, 1.2, 0.65); m.rod(0.04, 1.6, -w * 0.4, 0.8, 1.4, '#6b5a44', wood); m.box(0.9, 0.6, 0.02, -w * 0.4, 1.5, 1.4, '#e4dccb', paint, { rz: 0.03 }); } if (a >= 1) P.plant(m, w * 0.44, 1.4, 0.9); if (a >= 2) for (let i = 0; i < 7; i++) m.box(0.02, 0.1, 0.02, Math.cos(i * 1.7) * 0.7, 0.99, 0.1 + Math.sin(i * 1.7) * 0.7, i % 2 ? '#7fd1b2' : '#ffd84a', glow); if (a >= 3) { photos(m, -w * 0.13, 3.15, -2.9, 5, 0.22); bouquet(m, 0.9, 0.93, 0.5); } }
};
export const grows = id => id in GROW;
