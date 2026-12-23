// Palettes de signature des cartes et choix de la palette selon le jour. Le ciel lui-même est dans src/render/sky/ (voir l'en-tête de sky/index.js).
// Une palette ne remplace pas la physique : elle tire ses couleurs vers l'ambiance de la carte.
export { Sky } from './sky/index.js';

export const SKIES = {
  // Heure : du crépuscule (jour 1) à l'aube (jour 10). moon : l'astre qui éclaire est la lune.
  dusk: { sun: [0.32, 0.13, -1], sunColor: [2.6, 1.02, 0.66], zenith: [0.075, 0.075, 0.2], horizon: [0.62, 0.23, 0.33], night: 0.25 },
  blue: { sun: [-0.4, 0.3, -1], sunColor: [0.72, 0.82, 1.35], zenith: [0.02, 0.032, 0.09], horizon: [0.12, 0.13, 0.27], night: 0.8 },
  deep: { sun: [-0.22, 0.42, -1], sunColor: [0.62, 0.78, 1.3], zenith: [0.01, 0.018, 0.055], horizon: [0.065, 0.085, 0.18], night: 1 },
  dawn: { sun: [0.1, 0.11, -1], sunColor: [2.5, 1.25, 0.95], zenith: [0.1, 0.13, 0.28], horizon: [0.62, 0.34, 0.38], night: 0.1 },
  // Palettes des autres cartes.
  noon: { sun: [0.35, 0.75, -1], sunColor: [3, 2.7, 2.3], zenith: [0.1, 0.2, 0.5], horizon: [0.62, 0.68, 0.78], night: 0 },
  grey: { sun: [-0.25, 0.2, -1], sunColor: [1.35, 1.3, 1.3], zenith: [0.13, 0.16, 0.22], horizon: [0.42, 0.44, 0.5], night: 0.05 },
  storm: { sun: [-0.3, 0.4, -1], sunColor: [0.5, 0.62, 0.95], zenith: [0.016, 0.022, 0.045], horizon: [0.07, 0.085, 0.13], night: 0.7 },
  moon: { sun: [0.05, 0.34, -1], sunColor: [0.85, 0.98, 1.5], zenith: [0.012, 0.02, 0.06], horizon: [0.08, 0.1, 0.2], night: 1 },
  polar: { sun: [-0.35, 0.16, -1], sunColor: [0.7, 0.95, 1.25], zenith: [0.012, 0.03, 0.07], horizon: [0.1, 0.17, 0.26], night: 1 },
  desert: { sun: [0.25, 0.55, -1], sunColor: [3.3, 2.6, 1.7], zenith: [0.16, 0.24, 0.42], horizon: [0.85, 0.62, 0.38], night: 0 },
  ember: { sun: [0.3, 0.16, -1], sunColor: [2.6, 0.95, 0.3], zenith: [0.07, 0.045, 0.045], horizon: [0.62, 0.22, 0.07], night: 0.3 }
};
export const HOURS = [[1, 'dusk'], [3.5, 'blue'], [6, 'deep'], [8.5, 'blue'], [10, 'dawn']];
// day peut être fractionnaire : l'astre avance pendant la journée. hours : [[jour, nom de palette ou palette], ...].
export function skyFor(day, hours = HOURS) {
  const stops = hours.length > 1 ? hours : [hours[0], [hours[0][0] + 1, hours[0][1]]], pal = p => (typeof p === 'string' ? SKIES[p] : p);
  let i = 0; while (i < stops.length - 2 && day > stops[i + 1][0]) i++;
  const [d0, na] = stops[i], [d1, nb] = stops[i + 1], a = pal(na), b = pal(nb), t = Math.min(1, Math.max(0, (day - d0) / (d1 - d0)));
  const mix = k => [0, 1, 2].map(j => a[k][j] + (b[k][j] - a[k][j]) * t);
  return { sun: mix('sun'), sunColor: mix('sunColor'), zenith: mix('zenith'), horizon: mix('horizon'), night: a.night + (b.night - a.night) * t };
}
