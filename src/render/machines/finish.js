// Finition des armes : panneaux rapportés, vis, ouïes, trappes, plaques gravées, câbles serrés. Posée sur les grands flancs du modèle, différente d'une arme à l'autre.
const R = Math.PI / 2, seedOf = id => { let h = 7; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) % 9973; return () => (h = (h * 1103 + 377) % 9973) / 9973; };
const area = p => Math.abs(p.reduce((n, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return n + x * b - a * y; }, 0)) / 2;
// Contour resserré de d vers l'intérieur (silhouettes presque convexes).
const inset = (p, d) => { const cx = p.reduce((n, q) => n + q[0], 0) / p.length, cy = p.reduce((n, q) => n + q[1], 0) / p.length; return p.map(([x, y]) => { const a = cx - x, b = cy - y, k = Math.min(0.75, d * 1.35 / Math.hypot(a, b)); return [x + a * k, y + b * k]; }); };
// Hauteur libre du contour à la position z.
const span = (p, z) => { const c = []; p.forEach(([a, b], i) => { const [e, f] = p[(i + 1) % p.length]; if ((a <= z) !== (e <= z)) c.push(b + (f - b) * (z - a) / (e - a)); }); return c.length < 2 ? null : [Math.min(...c), Math.max(...c)]; };

// Modules de flanc : (k, x, s côté, z, y, h hauteur libre, r hasard, rôle de la coque).
const MODULE = {
  ouies(k, x, s, z, y, h) { const w = Math.min(0.075, h * 0.7); k.box('black', 0.006, w + 0.02, 0.115, x, y, z, 0, 0, 0, 0.004); for (let i = -2; i < 3; i++) k.box('steel', 0.012, w, 0.007, x + s * 0.003, y, z + i * 0.021, 0, s * 0.5, 0, 0.002); },
  plaque(k, x, s, z, y, h, r) { const w = Math.min(0.045, h * 0.4); k.box('brass', 0.005, w, 0.1, x + s * 0.002, y, z, 0, 0, 0, 0.002); for (let i = 0; i < 3; i++) k.box('black', 0.002, w * 0.13, 0.03 + r() * 0.035, x + s * 0.005, y + (1 - i) * w * 0.27, z - 0.008, 0, 0, 0, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.ball('steel', 0.0035, x + s * 0.005, y + a * w * 0.38, z + b * 0.044, 1, 1, 1, 5); },
  trappe(k, x, s, z, y, h) { const q = Math.min(0.045, h * 0.4); k.rod('steel', q, 0.012, x + s * 0.003, y, z, 0, 0, R); k.rod('dark', q * 0.72, 0.016, x + s * 0.004, y, z, 0, 0, R); k.box('steel', 0.008, q * 1.1, q * 0.24, x + s * 0.013, y, z, 0.5, 0, 0, 0.002); for (let i = 0; i < 6; i++) k.ball('dark', 0.0045, x + s * 0.01, y + Math.sin(i * 1.047) * q * 0.86, z + Math.cos(i * 1.047) * q * 0.86, 1, 1, 1, 5); },
  poignee(k, x, s, z, y) { k.tube('steel', [[x, y, z - 0.055], [x + s * 0.03, y, z - 0.05], [x + s * 0.03, y, z + 0.05], [x, y, z + 0.055]], 0.007, 10); for (const a of [-1, 1]) k.rod('dark', 0.013, 0.008, x + s * 0.002, y, z + a * 0.055, 0, 0, R); },
  cadran(k, x, s, z, y, h) { const q = Math.min(0.036, h * 0.36); k.rod('brass', q, 0.02, x + s * 0.004, y, z, 0, 0, R); k.rod('white', q * 0.8, 0.003, x + s * 0.0145, y, z, 0, 0, R); k.box('g:ff5a3a:0.9', 0.002, q * 0.72, 0.004, x + s * 0.017, y + q * 0.2, z + q * 0.18, 0.7, 0, 0, 0); for (let i = 0; i < 7; i++) { const a = -0.6 + i * 0.72; k.box('black', 0.002, q * 0.16, 0.003, x + s * 0.0165, y + Math.cos(a) * q * 0.64, z + Math.sin(a) * q * 0.64, a, 0, 0, 0); } k.tube('copper', [[x + s * 0.004, y - q, z], [x + s * 0.012, y - q - 0.02, z + 0.02], [x, y - q - 0.024, z + 0.05]], 0.004, 8); },
  prise(k, x, s, z, y) { k.box('dark', 0.014, 0.036, 0.05, x + s * 0.004, y, z, 0, 0, 0, 0.004); for (const a of [-1, 1]) { k.rod('steel', 0.01, 0.024, x + s * 0.012, y, z + a * 0.012, 0, 0, R); k.tube('rubber', [[x + s * 0.024, y, z + a * 0.012], [x + s * 0.034, y - 0.02, z + a * 0.02], [x + s * 0.02, y - 0.05, z + a * 0.035], [x - s * 0.006, y - 0.06, z + a * 0.05]], 0.006, 10); } }
}, KINDS = Object.keys(MODULE);

export function finish(b, id) {
  const r = seedOf(id), bodies = (b.slabs ?? []).filter(o => Math.abs(o.x) < 0.02 && o.w >= 0.09 && !o.turned && area(o.points) > 0.03).sort((p, q) => area(q.points) - area(p.points)).slice(0, 2); let first = Math.floor(r() * KINDS.length);
  for (const [n, o] of bodies.entries()) {
    const zs = o.points.map(p => p[0]), z0 = Math.min(...zs), z1 = Math.max(...zs), l = z1 - z0, inner = inset(o.points, 0.03), role = o.m === 'paint' && r() < 0.3 ? 'accent' : o.m, slots = Math.max(1, Math.min(4, Math.floor((l - 0.12) / 0.17)));
    for (const s of [-1, 1]) {
      const X = o.x + s * o.w / 2; if (!n) b.slab(role, inner, 0.009, X + s * 0.002, { bevel: 0.003 }); const edge = inset(o.points, 0.017), face = X + s * (n ? 0 : 0.0065); for (let i = 0; i < edge.length; i++) { const [p, q] = [edge[i], edge[(i + 1) % edge.length]], m = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.12)); for (let j = 0; j < m; j++) b.ball('steel', 0.0048, X + s * 0.001, p[1] + (q[1] - p[1]) * j / m, p[0] + (q[0] - p[0]) * j / m, 1, 1, 1, 5); }
      for (let i = 0; i < slots; i++) { const z = z0 + 0.08 + (l - 0.16) * (i + 0.5) / slots, h = span(inner, z); if (!h || h[1] - h[0] < 0.05) continue; const free = h[1] - h[0]; MODULE[KINDS[(first + i + (s > 0 ? 2 : 0) + n * 3) % KINDS.length]](b, face, s, z, h[0] + free * (0.5 + (r() - 0.5) * 0.16), free, r); }
    }
    // Câble serré sous le flanc gauche, d'un collier à l'autre.
    if (!n && l > 0.35) { const y = (span(o.points, z0 + l * 0.5) ?? [0])[0] + 0.012, X = o.x - o.w / 2 - 0.011; b.tube('rubber', [[X + 0.02, y + 0.02, z0 + 0.05], [X, y, z0 + 0.09], [X - 0.003, y - 0.004, z0 + l * 0.5], [X, y, z1 - 0.09], [X + 0.02, y + 0.025, z1 - 0.05]], 0.008, 22); for (let i = 0; i < 3; i++) b.box('steel', 0.022, 0.024, 0.012, X + 0.002, y, z0 + l * (0.25 + i * 0.25), 0, 0, 0, 0.002); }
    first += 2;
  }
  return b;
}
