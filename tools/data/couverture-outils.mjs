// Mesure sur les vrais patrons : une coque couvre un point quand son masque y est négatif ; une pièce montée le couvre quand un rayon parti de la peau vers l'extérieur la rencontre.
import { baseBody } from '../../src/render/pilots/body.js';
import { Tailor } from '../../src/render/pilots/tailor.js';
import { PIECES, parse } from '../../src/render/pilots/pieces.js';
import { MAT } from '../../src/render/pilots/shader.js';
import { FABRICS, SOURCES } from '../../src/render/pilots/compose.js';

const trunk = baseBody()[0], N = trunk.pos.length / 3, at = v => [trunk.pos[v * 3], trunk.pos[v * 3 + 1], trunk.pos[v * 3 + 2]];
const near = (x, y, front) => { let best = 1e9, hit = 0; for (let v = 0; v < N; v++) { const p = at(v); if ((p[2] > -0.008) !== front) continue; const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < best - 1e-9) { best = d; hit = v; } } return hit; };
const zone = (rows, xs) => rows.flatMap(([y, front]) => xs.map(x => near(x, y, front)));
// Buste, ventre, dos, bassin, cuisses, jambes : douze points chacun, des deux côtés.
export const POINTS = [zone([[1.34, true], [1.27, true], [1.2, true]], [-0.09, -0.03, 0.03, 0.09]), zone([[1.13, true], [1.07, true], [1.0, true]], [-0.085, -0.03, 0.03, 0.085]), zone([[1.32, false], [1.2, false], [1.06, false]], [-0.09, -0.03, 0.03, 0.09]), zone([[0.93, true], [0.85, true], [0.92, false], [0.84, false]], [-0.09, 0.02, 0.1]), zone([[0.74, true], [0.62, true], [0.74, false], [0.62, false]], [-0.11, 0.06, 0.12]), zone([[0.42, true], [0.24, true], [0.42, false], [0.24, false]], [-0.1, 0.075, 0.1])];
// Pointe du buste et entrejambe, point par point : douze points par zone ne voient pas une encolure qui passe trop près. Seules les étoffes taillées dans le corps comptent ici.
let apex = [0, 0, -1]; for (let v = 0; v < N; v++) { const p = at(v); if (p[0] > 0.03 && p[0] < 0.11 && p[1] > 1.18 && p[1] < 1.29 && p[2] > apex[2]) apex = p; }
export const HEART = Array.from({ length: N }, (_, v) => v).filter(v => { const [x, y, z] = at(v), ax = Math.abs(x); return z > 0 && Math.hypot(ax - apex[0], y - apex[1]) < 0.045 || ax < (z > -0.04 ? 0.022 : 0.009) && y > 0.797 && y < 0.872; });
const heart = t => { const on = HEART.map(v => t.shells.some(s => s.i === 0 && s.m.length === N && s.m[v] < 0)); if (!on.includes(true)) return ''; let s = ''; for (let i = 0; i < on.length; i += 6) s += B64[on.slice(i, i + 6).reduce((n, b, k) => n | (b ? 1 << k : 0), 0)]; return s; };
const LOOSE = new Set(['jupe', 'traine', 'tablier', 'pans', 'cape', 'capelet', 'plastron', 'manteau', 'peignoir', 'kimono', 'combi']), B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const ray = (o, d, t) => { const P = t.pos, I = t.idx; for (let i = 0; i < I.length; i += 3) {
  const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, e1 = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], e2 = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]], h = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]], det = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2]; if (Math.abs(det) < 1e-12) continue;
  const s = [o[0] - P[a], o[1] - P[a + 1], o[2] - P[a + 2]], u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / det; if (u < 0 || u > 1) continue; const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det; if (v < 0 || u + v > 1) continue; const k = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det; if (k > 0 && k < 0.45) return true; } return false; };
export function covered(t, kind) {
  const m = v => t.shells.some(s => s.i === 0 && s.m.length === N && s.m[v] < 0) || LOOSE.has(kind) && t.free.some(f => { const l = Math.hypot(trunk.nor[v * 3], trunk.nor[v * 3 + 2]) || 1; return ray(at(v), [trunk.nor[v * 3] / l, 0, trunk.nor[v * 3 + 2] / l], f); });
  return POINTS.map(z => z.reduce((n, v, i) => n | (m(v) ? 1 << i : 0), 0));
}
export async function build() {
  const hearts = ['']; const cuts = new Map(); for (const s of Object.values(SOURCES)) for (const a of s.pieces) if (!cuts.has(a.cut)) cuts.set(a.cut, a.text); const lines = [], failed = [];
  for (const cut of [...cuts.keys()].sort()) {
    const near = [], out = [1, 2, 3].map(level => { const t = new Tailor(), [a] = parse(cuts.get(cut)); try { PIECES[a.name](t, a, { level, hero: 'Ashley', id: 'C001' }); } catch (e) { failed.push(`${cut} : ${e.message}`); return 'AAAAAAAAAAAA'; } const h = heart(t); if (!hearts.includes(h)) hearts.push(h); near.push(hearts.indexOf(h)); return covered(t, a.name).map(n => B64[n >> 6] + B64[n & 63]).join(''); });
    while (out.length > 1 && out.at(-1) === out.at(-2)) out.pop(); while (near.length > 1 && near.at(-1) === near.at(-2)) near.pop(); if (out.some(m => /[^A]/.test(m)) || near.some(i => i)) lines.push([cut, ...out].join('|') + (near.some(i => i) ? '#' + near.join() : ''));
  }
  // Matière cousue quand la recette n'en dit rien : lue sur la plus grande étoffe de la pièce.
  const names = Object.fromEntries(Object.entries(MAT).map(([k, v]) => [v, k])), stuff = {}; for (const cut of [...cuts.keys()].sort()) {
    const [a] = parse(cut), t = new Tailor(); PIECES[a.name](t, a, { level: 1, hero: 'Ashley', id: 'C001' }); const sum = {}; for (const s of t.shells) { let n = 0; for (const m of s.m) n += m < 0; sum[s.mat] = (sum[s.mat] ?? 0) + n * 3; } if (!t.shells.length) for (const f of t.free) sum[f.mat] = (sum[f.mat] ?? 0) + f.pos.length;
    const best = Object.entries(sum).filter(([m]) => FABRICS.includes(names[m])).sort((x, y) => y[1] - x[1])[0]; if (best) (stuff[a.name] ??= {})[cut] = names[best[0]];
  }
  const cloth = Object.entries(stuff).map(([kind, l]) => { const n = {}; for (const f of Object.values(l)) n[f] = (n[f] ?? 0) + 1; const main = Object.entries(n).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1))[0][0]; return [`${kind}|${main}`, ...Object.entries(l).filter(([cut, f]) => f !== main && cut !== kind).map(([cut, f]) => `${cut}|${f}`)].join('\n'); });
  if (failed.length) throw new Error(`Pièces impossibles à mesurer seules :\n${failed.join('\n')}`);
  return `// Écrit par tools/data/couverture.mjs : coupe | points couverts au niveau Glamour | Ecchi | Ecchi accentué. Un niveau absent est pareil au précédent. Après « # » : rang, dans HEART, des points serrés du buste et de l'entrejambe. Ne pas modifier à la main.\nexport const COVERAGE = \`\n${lines.join('\n')}\n\`;\nexport const HEART = \`\n${hearts.slice(1).join('\n')}\n\`;\n// Matière d'une coupe dont la recette ne dit rien : le genre d'abord, puis ses exceptions.\nexport const CLOTH = \`\n${cloth.join('\n')}\n\`;\n`;
}
