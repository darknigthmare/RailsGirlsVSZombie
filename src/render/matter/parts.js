// Raccourcis pour écrire les pièces de carve() : lisibles, et sans THREE.
export const cap = (bone, color, a, b, ra, rb = ra, k = 0.05, more) => ({ bone, color, a, b, ra, rb, k, ...more });
export const ball = (bone, color, a, r, k = 0.05, more) => ({ bone, color, a, b: a, ra: r, rb: r, k, ...more });
export const slab = (bone, color, a, half, rot, round = 0.01, k = 0.02, more) => ({ bone, color, a, b: a, ra: round, rb: round, box: half, rot, k, ...more });
// Creuse. color teinte l'intérieur (bouche, orbite, plaie).
export const dig = (bone, a, b, ra, rb = ra, k = 0.02, color, more) => ({ bone, color, a, b, ra, rb, k, cut: true, ...more });
// Pli rentrant (ride, aisselle, couture) et bourrelet (veine, tendon, ourlet). depth en mètres.
export const crease = (bone, a, b, width, depth, more) => ({ bone, a, b, ra: width, rb: width, fold: depth, ...more });
export const bulge = (bone, a, b, width, height, more) => ({ bone, a, b, ra: width, rb: width, fold: -height, ...more });
// Plis de tissu en travers de dir, et ondulation régulière (côtes, tuyau annelé) avec drape: false.
export const folds = (bone, a, b, radius, height, count = 6, dir, more) => { const d = dir ?? b.map((v, i) => v - a[i]), l = Math.hypot(...b.map((v, i) => v - a[i])) || radius * 2; return { bone, a, b, ra: radius, rb: radius, ripple: -height, freq: count * 6.2832 / l, dir: d, drape: true, ...more }; };
export const grain = (bone, a, b, radius, height, freq = 40, more) => ({ bone, a, b, ra: radius, rb: radius, rough: height, freq, ...more });
export const paintOn = (bone, color, a, b, ra, rb = ra, more) => ({ bone, color, a, b, ra, rb, paint: true, ...more });
export const both = f => [-1, 1].flatMap(s => f(s, s < 0 ? 'L' : 'R'));
// Muscle : ventre renflé entre deux tendons fins. belly : place du ventre (0 à 1) ; r : rayon au ventre ; tendon : rayon aux attaches.
export const muscle = (bone, color, a, b, r, { belly = 0.45, tendon = r * 0.35, k = r * 0.7, ...more } = {}) => { const m = a.map((v, i) => v + (b[i] - v) * belly); return [cap(bone, color, a, m, tendon, r, k, more), cap(bone, color, m, b, r, tendon, k, more)]; };
