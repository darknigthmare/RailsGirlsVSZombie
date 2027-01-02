// Finition des armes : panneaux rapportés, vis, ouïes, trappes, plaques gravées, câbles serrés. Posée sur les grands flancs du modèle, différente d'une arme à l'autre.
import { around, Pieces } from './blueprint.js';
import { probe } from './probe.js';
import { castRows, hose, hub, hull, scales, skin } from './cast.js';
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
  // Prise ronde et son câble de couleur, en boucle : jamais deux crochets noirs, qui dessineraient un signe.
  prise(k, x, s, z, y) { k.rod('steel', 0.026, 0.01, x + s * 0.003, y, z, 0, 0, R); k.rod('dark', 0.018, 0.026, x + s * 0.01, y, z, 0, 0, R); k.rod('copper', 0.013, 0.036, x + s * 0.014, y, z, 0, 0, R); k.tube('c:a8442e:0.6', [[x + s * 0.03, y, z], [x + s * 0.044, y - 0.004, z + 0.02], [x + s * 0.03, y - 0.006, z + 0.06], [x - s * 0.004, y - 0.004, z + 0.085]], 0.0075, 14); k.rod('steel', 0.012, 0.012, x, y - 0.004, z + 0.085, 0, 0, R); for (let i = 0; i < 4; i++) k.ball('dark', 0.004, x + s * 0.008, y + Math.sin(i * 1.571 + 0.785) * 0.021, z + Math.cos(i * 1.571 + 0.785) * 0.021, 1, 1, 1, 5); }
}, KINDS = Object.keys(MODULE);

export function finish(b, id, noir = false) {
  const r = seedOf(id), bodies = (b.slabs ?? []).filter(o => Math.abs(o.x) < 0.02 && o.w >= 0.09 && !o.turned && area(o.points) > 0.03).sort((p, q) => area(q.points) - area(p.points)).slice(0, 2); let first = Math.floor(r() * KINDS.length);
  for (const [n, o] of bodies.entries()) {
    const zs = o.points.map(p => p[0]), z0 = Math.min(...zs), z1 = Math.max(...zs), l = z1 - z0, inner = inset(o.points, 0.03), role = o.m !== 'paint' ? o.m : (q => (noir ? (q < 0.4 ? 'accent' : 'metal') : q < 0.3 ? 'accent' : o.m))(r()), slots = Math.max(1, Math.min(4, Math.floor((l - 0.12) / 0.17)));
    // Joue rapportée : la même coulée, plus basse et un peu plus large, épouse le corps.
    const cheek = !n && castRows(inner, o.w + 0.014, { taper: 0.1, round: 0.03 }); if (cheek) b.add(hull(cheek, { square: 5 }), role, o.x, 0, 0);
    const body = castRows(o.points, o.w), put = (z, y, s, lift = 0) => { const d = Math.max(body ? skin(body, z, y) : o.w / 2, cheek ? skin(cheek, z, y) : 0); return d < o.w * 0.3 ? null : o.x + s * (d + lift); };
    for (const s of [-1, 1]) {
      const X = o.x + s * o.w * 0.51; if (!n && !cheek) b.slab(role, inner, 0.05, X - s * 0.018, { bevel: 0.003 }); const edge = inset(o.points, 0.024); for (let i = 0; i < edge.length; i++) { const [p, q] = [edge[i], edge[(i + 1) % edge.length]], m = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.12)); for (let j = 0; j < m; j++) { const y = p[1] + (q[1] - p[1]) * j / m, z = p[0] + (q[0] - p[0]) * j / m, x = put(z, y, s); if (x !== null) b.ball('steel', 0.0052, x, y, z, 0.6, 1, 1, 5); } }
      for (let i = 0; i < slots; i++) { const z = z0 + 0.08 + (l - 0.16) * (i + 0.5) / slots, h = span(inner, z); if (!h || h[1] - h[0] < 0.05) continue; const free = h[1] - h[0], y = h[0] + free * (0.5 + (r() - 0.5) * 0.16), face = put(z, y, s); if (face !== null) MODULE[KINDS[(first + i + (s > 0 ? 2 : 0) + n * 3) % KINDS.length]](b, face, s, z, y, free, r); }
    }
    if (!n && l > 0.35) {
      // Gaine annelée sous le flanc gauche ; à droite, un moyeu denté ; sur le dos, une fois sur trois, des écailles de blindage.
      const y = (span(o.points, z0 + l * 0.5) ?? [0])[0] + 0.014, X = o.x - o.w / 2 - 0.012; hose(b, 'rubber', [[X + 0.03, y + 0.03, z0 + 0.06], [X, y, z0 + 0.1], [X - 0.004, y - 0.006, z0 + l * 0.5], [X, y, z1 - 0.1], [X + 0.03, y + 0.03, z1 - 0.06]], 0.0105, Math.round(l * 46));
      for (let i = 0; i < 2; i++) b.box('steel', 0.03, 0.032, 0.014, X + 0.002, y, z0 + l * (0.33 + i * 0.33), 0, 0, 0, 0.002);
      const at = z0 + l * 0.16, h = span(o.points, at); if (h && h[1] - h[0] > 0.12) hub(b, at, h[0] + (h[1] - h[0]) * 0.36, Math.min(0.055, (h[1] - h[0]) * 0.26), o.w / 2 + 0.012, 'steel', 'dark', r() < 0.5 ? 14 : 0);
      if (r() < 0.36) scales(b, [role, 'steel'], z0 + l * 0.12, z1 - l * 0.12, Math.round(l * 9), o.w * 0.36, z => (span(o.points, z) ?? [0, 0])[1]);
    }
    first += 2;
  }
  return b;
}

// Habillage du canon : garde-main ajouré, colliers boulonnés, bande striée ou ailettes, à la couleur de l'arme, là où le tube est nu.
const JACKET = {
  gaine(k, x, y, a, b, r) { const l = b - a; k.turn('paint', [[r, a], [r + 0.013, a + 0.008], [r + 0.013, b - 0.008], [r, b]], { x, y }); for (let i = 0, n = Math.max(2, Math.round(l / 0.075)); i < n; i++) around(6, r + 0.0125, (p, q) => k.ball('black', 0.011, x + p, y + q, a + (i + 0.5) * l / n, 1, 1, 2.1, 6), i % 2 * 0.52); for (const z of [a, b]) k.ring('steel', r + 0.012, 0.0065, z, { x, y, seg: 20 }); },
  colliers(k, x, y, a, b, r) { for (const z of [a + 0.02, (a + b) / 2, b - 0.02]) { k.bar('accent', r + 0.02, 0.034, z, { x, y, seg: 8 }); k.bar('steel', r + 0.013, 0.05, z, { x, y, seg: 20 }); for (const e of [-1, 1]) { k.box('dark', 0.022, 0.03, 0.03, x + e * (r + 0.024), y, z, 0, 0, 0, 0.004); k.rod('brass', 0.0065, 0.036, x + e * (r + 0.026), y, z, 0, 0, 0, 0.0065, 6); } } k.box('steel', 0.012, 0.012, b - a, x, y - r - 0.012, (a + b) / 2, 0, 0, 0, 0.002); },
  bande(k, x, y, a, b, r) { const l = b - a; k.box('dark', 0.026, 0.02, l, x, y + r + 0.008, (a + b) / 2, 0, 0, 0, 0.003); for (let i = 0, n = Math.round(l / 0.024); i < n; i++) k.box('steel', 0.022, 0.006, 0.011, x, y + r + 0.021, a + (i + 0.5) * l / n, 0, 0, 0, 0); for (const z of [a + 0.03, b - 0.03]) { k.ring('accent', r + 0.006, 0.013, z, { x, y, seg: 20 }); k.ring('brass', r + 0.004, 0.005, z + 0.022, { x, y, seg: 20 }); } },
  nervures(k, x, y, a, b, r) { around(6, 1, (p, q, g) => k.box(g > 1.4 && g < 1.8 ? 'accent' : 'steel', 0.03, 0.008, b - a - 0.03, x + p * (r + 0.008), y + q * (r + 0.008), (a + b) / 2, 0, 0, g, 0.002), R); for (const z of [a, b]) k.turn('paint', [[r, z - 0.022], [r + 0.027, z - 0.016], [r + 0.027, z + 0.016], [r, z + 0.022]], { x, y }); }
}, STYLES = Object.keys(JACKET);
export function barrelwork(b, id) {
  if (b.muzzles.length > 2) return b; const r = seedOf(id + 'c'), at = probe(b), style = STYLES[Math.floor(r() * STYLES.length)];
  for (const [x, y, tip] of b.muzzles) {
    // Plus longue portion de tube lisse, mesurée tous les quatre centimètres.
    let best = null, run = null; for (let z = tip + 0.1; z < -0.36; z += 0.04) { const q = at.radius(x, y, z, 0), ok = q > 0.016 && q < 0.085; if (ok && run && Math.abs(q - run.r) < 0.007) { run.b = z; run.r = Math.max(run.r, q); } else run = ok ? { a: z, b: z, r: q } : null; if (run && (!best || run.b - run.a > best.b - best.a)) best = run; }
    if (!best || best.b - best.a < 0.15) continue; const l = Math.min(0.62, (best.b - best.a) * 0.72), m = best.a + (best.b - best.a) * 0.56; at.side(1, y, m); if (/spin|step/.test(at.owner?.type ?? '')) continue; at.stick(k => JACKET[style](k, x, y, m - l / 2, m + l / 2, best.r));
  }
  return b;
}
// Même soin pour les grandes machines : rangées de rivets, tôles rapportées et appareils sur les quatre faces des caissons. big = échelle des appareils.
export function dress(b, id, big = 1.7) {
  const r = seedOf(id), T4 = [[1, 0], [-1, 0], [0, 1], [0, -1]]; let turn = Math.floor(r() * KINDS.length), left = 14;
  const list = (b.slabs ?? []).filter(o => !o.turned && o.points.length === 4 && ['paint', 'accent', 'dark'].includes(o.m)).sort((p, q) => area(q.points) * q.w - area(p.points) * p.w).slice(0, 5);
  for (const o of list) {
    const zs = o.points.map(p => p[0]), ys = o.points.map(p => p[1]), z = (Math.min(...zs) + Math.max(...zs)) / 2, d = Math.max(...zs) - Math.min(...zs), y0 = Math.min(...ys), h = Math.max(...ys) - y0; if (h < 0.15) continue;
    for (const [ax, az] of T4) {
      const wide = ax ? d : o.w, deep = (ax ? o.w : d) / 2, n = Math.min(4, Math.floor(wide / 0.55)), k = new Pieces(); if (wide < 0.34) continue;
      // La face est dessinée tournée vers +x, au centre, puis posée sur le caisson.
      const m = Math.round(wide / 0.16); for (let i = 0; i < m; i++) for (const e of h > 0.3 ? [-1, 1] : [1]) k.rod('steel', 0.013, 0.012, 0.004, e * (h / 2 - 0.035), (i + 0.5) / m * (wide - 0.08) - wide / 2 + 0.04, 0, 0, R, 0.01, 6);
      for (let i = 0; i < n && left > 0; i++, left--) { const at = ((i + 0.5) / n - 0.5) * (wide - 0.12), free = Math.min(0.16, h / big * 0.8), t = new Pieces(); MODULE[KINDS[turn++ % KINDS.length]](t, 0.003, 1, 0, 0, free, r, o.m); for (const [role, gs] of t.sets) for (const g of gs) k.add(g, role, 0, h > 0.3 ? 0 : -0.012, at, 0, 0, 0, big); }
      for (const [role, gs] of k.sets) for (const g of gs) b.add(g, role, o.x + ax * deep, y0 + h / 2, z + az * deep, 0, ax > 0 ? 0 : ax < 0 ? Math.PI : -az * R);
    }
  }
  return b;
}
