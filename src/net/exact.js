// Fonctions mathématiques écrites avec les seules opérations que toutes les machines arrondissent de la même façon (+ − × ÷ √).
// Deux moteurs de navigateur peuvent donner un dernier bit différent pour sin ou pow : assez pour séparer deux parties. On compare d'abord les machines (mathPrint) ; si elles diffèrent, les pas de simulation passent par ces versions.
const PI2_1 = 1.57079632673412561417, PI2_2 = 6.07710050650619224932e-11, LN2_1 = 0.693147180369123816490, LN2_2 = 1.90821492927058770002e-10;
const S = [-1.66666666666666324348e-01, 8.33333333332248946124e-03, -1.98412698298579493134e-04, 2.75573137070700676789e-06, -2.50507602534068634195e-08, 1.58969099521155010221e-10], C = [4.16666666666666019037e-02, -1.38888888888741095749e-03, 2.48015872894767294178e-05, -2.75573143513906633035e-07, 2.08757232129817482790e-09, -1.13596475577881948265e-11];
const kSin = x => { const z = x * x; return x + x * z * (S[0] + z * (S[1] + z * (S[2] + z * (S[3] + z * (S[4] + z * S[5]))))); }, kCos = x => { const z = x * x; return 1 - 0.5 * z + z * z * (C[0] + z * (C[1] + z * (C[2] + z * (C[3] + z * (C[4] + z * C[5]))))); };
const turn = (x, add) => { if (!Number.isFinite(x)) return NaN; const n = Math.round(x / 1.5707963267948966), r = x - n * PI2_1 - n * PI2_2, q = ((n + add) % 4 + 4) % 4; return q === 0 ? kSin(r) : q === 1 ? kCos(r) : q === 2 ? -kSin(r) : -kCos(r); };
const sin = x => turn(x, 0), cos = x => turn(x, 1), tan = x => sin(x) / cos(x);
function atan(x) {
  if (Number.isNaN(x)) return NaN; const neg = x < 0; let a = neg ? -x : x, base = 0; if (a === Infinity) return neg ? -Math.PI / 2 : Math.PI / 2; if (a > 2.414213562373095) { base = Math.PI / 2; a = -1 / a; } else if (a > 0.4142135623730951) { base = Math.PI / 4; a = (a - 1) / (a + 1); }
  // Deux demi-angles ramènent l'argument sous 0,11 : la série converge alors en neuf termes.
  a = a / (1 + Math.sqrt(1 + a * a)); a = a / (1 + Math.sqrt(1 + a * a)); const z = a * a; let v = 0; for (let k = 19; k >= 1; k -= 2) v = 1 / k - z * v; v = base + 4 * a * v; return neg ? -v : v;
}
const atan2 = (y, x) => { if (x > 0) return atan(y / x); if (x < 0) return y >= 0 && !Object.is(y, -0) ? atan(y / x) + Math.PI : atan(y / x) - Math.PI; return y > 0 ? Math.PI / 2 : y < 0 ? -Math.PI / 2 : Object.is(x, -0) ? (Object.is(y, -0) ? -Math.PI : Math.PI) : y; };
const acos = x => (x >= 1 ? (x > 1 ? NaN : 0) : x <= -1 ? (x < -1 ? NaN : Math.PI) : 2 * atan2(Math.sqrt(1 - x), Math.sqrt(1 + x))), asin = x => (Math.abs(x) > 1 ? NaN : Math.PI / 2 - acos(x));
const shift = (x, n) => { while (n > 1000) { x *= 2 ** 1000; n -= 1000; } while (n < -1000) { x *= 2 ** -1000; n += 1000; } let p = 1, b = n < 0 ? 0.5 : 2; for (let k = Math.abs(n); k; k >>= 1) { if (k & 1) p *= b; b *= b; } return x * p; };
const exp = x => { if (x > 709.78) return Infinity; if (x < -745) return 0; if (Number.isNaN(x)) return NaN; const n = Math.round(x / Math.LN2), r = x - n * LN2_1 - n * LN2_2; let v = 1; for (let k = 14; k >= 1; k--) v = 1 + r * v / k; return shift(v, n); };
const log = x => { if (x < 0 || Number.isNaN(x)) return NaN; if (x === 0) return -Infinity; if (x === Infinity) return x; let n = 0; while (x > 1.4142135623730951) { x /= 2; n++; } while (x < 0.7071067811865476) { x *= 2; n--; } const f = (x - 1) / (x + 1), z = f * f; let v = 0; for (let k = 23; k >= 1; k -= 2) v = 1 / k + z * v; return n * LN2_1 + (2 * f * v + n * LN2_2); };
const whole = (x, n) => { let p = 1, b = n < 0 ? 1 / x : x; for (let k = Math.abs(n); k; k = Math.floor(k / 2)) { if (k % 2) p *= b; b *= b; } return p; };
const pow = (x, y) => (y === 0 ? 1 : y === 0.5 ? Math.sqrt(x) : Number.isInteger(y) && Math.abs(y) < 1024 ? whole(x, y) : x === 0 ? (y > 0 ? 0 : Infinity) : x < 0 ? NaN : exp(y * log(x)));
const hypot = (...v) => { let n = 0; for (const a of v) n += a * a; return Math.sqrt(n); };
export const EXACT = { sin, cos, tan, atan, atan2, acos, asin, exp, log, pow, hypot };
const NATIVE = Object.fromEntries(Object.keys(EXACT).map(k => [k, Math[k]]));
// Remplace les fonctions le temps d'un appel synchrone, puis les remet, même en cas d'erreur.
export const withExactMath = fn => { Object.assign(Math, EXACT); try { return fn(); } finally { Object.assign(Math, NATIVE); } };
// Empreinte des fonctions du navigateur sur des valeurs représentatives.
export function mathPrint(M = Math) {
  const f = new Float64Array(1), u = new Uint32Array(f.buffer); let a = 0x811c9dc5; const add = v => { f[0] = v; a = Math.imul(a ^ u[0], 16777619); a = Math.imul(a ^ u[1], 16777619); };
  for (let i = 1; i < 400; i++) { const x = i * 0.0373, y = i * 1.7 - 300; for (const v of [M.sin(x), M.cos(x), M.tan(x), M.atan2(y, x), M.atan(y), M.acos(i / 401), M.asin(i / 401), M.exp(-x), M.log(x), M.pow(x, 0.7), M.hypot(x, y), M.hypot(x, y, i)]) add(v); }
  return (a >>> 0).toString(16);
}
// L'opérateur ** ne se remplace pas. On compare donc à part les puissances que le jeu calcule : si elles diffèrent, les deux navigateurs ne peuvent pas jouer ensemble.
export function powerPrint() { const out = []; for (const a of [0.7, 0.8, 0.9, 1, 1.25, 1.5, 2, 1.15, 1.1, 0.55, 0.65]) for (const b of [0.5, 1, 2, 3, 4, 5, 6, 7, 1.3, 0.8]) out.push(a ** b); const u = new Uint32Array(new Float64Array(out).buffer); let n = 0x811c9dc5; for (const v of u) n = Math.imul(n ^ v, 16777619); return (n >>> 0).toString(16); }
