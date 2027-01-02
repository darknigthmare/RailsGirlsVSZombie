// Cheveux posés sur l'étoffe. Une petite carte dit jusqu'où la tenue avance, devant et derrière, autour du buste ; la matière des cheveux repousse juste au-delà tout ce qui passerait dessous.
// Repère : articulation du buste, en mètres d'un corps de 1,70 m ; x de côté, y vers le haut. Une mèche garde donc sa place de côté et ne fait que passer devant ou derrière.
import { NAMES } from './body.js';

export const W = 32, H = 58, REACH = 0.3, UP = 0, BACK = -0.016; const X = 0.24, LOW = -0.6, TOP = 0.32, DEPTH = 0.014, SLOPE = 0.0085;
const PARTS = /^(chest|spine|hips|neck|bust|clav)/, step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Place d'un sommet replié : même calcul que FOLD dans shader.js, pour uFold.x = 1.
export function folded(f, x, y, z) {
  if (f > 0.09 && f < 0.2) { const d = Math.max(0, 0.99 - y), q = 1 - (0.08 * step(0, 0.1, d) + 0.24 * d); return [x * q, y + d * 0.2, z * q]; }
  if (f >= 0.75) { const d = Math.max(0, 1.3 - y); return [x * (1 - 0.26 * step(0, 0.35, d)), y + d * 0.58, z]; }
  return f >= 0.5 ? [x * 0.48, 1.4 + (y - 1.4) * 0.48 - 0.17, -0.16 + (z + 0.16) * 0.48] : [x, y, z];
}
// Quatre nappes : dos puis devant, sans puis avec les capes et pièces dorsales qui se replient au poste de tir.
export function drapeMap(pos, mat, si, sw, J, S, idx = []) {
  const max = [0, 1, 2, 3].map(() => new Float32Array(W * H)), use = NAMES.map(n => (PARTS.test(n) ? 1 : /^arm[LR]$/.test(n) ? 2 : 0)), n = pos.length / 3, out = new Uint8Array(W * H * 4);
  const kindOf = i => { let b = 0; for (let k = 1; k < 4; k++) if (sw[i * 4 + k] > sw[i * 4 + b]) b = k; return use[si[i * 4 + b]]; };
  const put = (x, y, z, m, kind) => { x -= J[0] / S; y -= J[1] / S; z -= J[2] / S + BACK; const d = Math.abs(z); if (Math.abs(x) >= X || y <= LOW || y >= TOP || d > 0.285 || (kind === 2 && y < 0.05)) return; const c = (((y - LOW) / (TOP - LOW)) * H | 0) * W + ((x + X) / (2 * X) * W | 0), k = m + (z > 0 ? 1 : 0); if (max[k][c] < d) max[k][c] = d; };
  const both = (i, x, y, z, kind) => { put(x, y, z, 2, kind); const q = folded((mat[i * 4 + 3] + 0.01) % 1, x, y, z); put(q[0], q[1], q[2], 0, kind); };
  for (let i = 0; i < n; i++) {
    const kind = kindOf(i); if (!kind) continue;
    both(i, pos[i * 3] / S, pos[i * 3 + 1] / S, pos[i * 3 + 2] / S, kind);
  }
  // Une plaque rigide n'a de sommets qu'aux coins : ses grands triangles sont remplis point par point.
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3, L = Math.max(Math.abs(pos[a] - pos[b]), Math.abs(pos[b] - pos[c]), Math.abs(pos[c] - pos[a]), Math.abs(pos[a + 1] - pos[b + 1]), Math.abs(pos[b + 1] - pos[c + 1]), Math.abs(pos[c + 1] - pos[a + 1])) / S; if (L < 0.02) continue;
    const kind = kindOf(idx[t]); if (!kind) continue; const m = Math.min(24, Math.ceil(L / 0.011)); for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const u = i / m, v = j / m, w = 1 - u - v; both(idx[t], (pos[a] * w + pos[b] * u + pos[c] * v) / S, (pos[a + 1] * w + pos[b + 1] * u + pos[c + 1] * v) / S, (pos[a + 2] * w + pos[b + 2] * u + pos[c + 2] * v) / S, kind); }
  }
  max.forEach((m, k) => {
    const at = (b, x, y) => b[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))], a = m.slice(), wide = new Float32Array(W * H), near = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    // Un trou d'une case entre des cases pleines est un hasard du maillage ; puis un peu moins d’une case de marge et un lissage.
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = at(a, x, y), v = near.map(([i, j]) => at(a, x + i, y + j)), full = v.filter(Boolean); wide[y * W + x] = c ? c + 0.85 * (Math.max(c, ...v) - c) : full.length > 2 ? full.reduce((p, q) => p + q) / full.length : 0; }
    // La chevelure s'écarte avant de toucher l'épaule : pente douce vers le haut, jamais une marche.
    for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) wide[y * W + x] = Math.max(wide[y * W + x], wide[(y - 1) * W + x] - SLOPE);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = at(wide, x, y) * 4 + (at(wide, x - 1, y) + at(wide, x + 1, y) + at(wide, x, y - 1) + at(wide, x, y + 1)) * 2 + at(wide, x - 1, y - 1) + at(wide, x + 1, y - 1) + at(wide, x - 1, y + 1) + at(wide, x + 1, y + 1); out[(y * W + x) * 4 + k] = Math.min(255, Math.round(s / 16 / REACH * 255)); }
  }); return out;
}
// Même calcul que DRAPE, pour les mesures et les tests. p : repère du buste ; front : la mèche passe devant ; fold : part repliée au poste ; rend le point posé.
export function laid(map, p, front, seed = 0.5, fold = 0) {
  if (Math.abs(p[0]) > X || p[1] < LOW || p[1] > TOP || Math.abs(p[2]) > REACH) return p;
  const x = (p[0] + X) / (2 * X) * W - 0.5, y = (p[1] - LOW) / (TOP - LOW) * H - 0.5, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, k = front ? 1 : 0, c = (a, b) => { const o = (Math.min(H - 1, Math.max(0, b)) * W + Math.min(W - 1, Math.max(0, a))) * 4 + k; return (map[o] * fold + map[o + 2] * (1 - fold)) / 255 * REACH; };
  const e = (c(i, j) * (1 - f) + c(i + 1, j) * f) * (1 - g) + (c(i, j + 1) * (1 - f) + c(i + 1, j + 1) * f) * g, s = ((k ? p[2] : -p[2]) - e - 0.003 - 0.009 * seed) / DEPTH; if (s > 5) return p;
  const d = DEPTH * Math.log(1 + Math.exp(-s)) * step(0.005, 0.045, e) * step(LOW, LOW + 0.07, p[1]) * step(TOP, TOP - 0.13, p[1]) * step(X, X - 0.03, Math.abs(p[0])); return [p[0], p[1], p[2] + (k ? d : -d)];
}
// uBuste : du repère des cheveux à celui du buste. uFold.x : pièces repliées au poste. aSide : 1 devant, −1 derrière, une seule valeur par mèche (hair.js). seed : rang de la mèche, pour que deux mèches ne se confondent pas.
const F = x => x.toFixed(3);
export const DRAPE = /* glsl */`attribute float aSide;uniform sampler2D uDrape;uniform mat4 uBuste;uniform vec4 uFold;
vec3 drape(vec3 p,float seed,inout vec3 n){
  vec3 q=(uBuste*vec4(p,1.)).xyz;float f=aSide,a=q.z*f,b=abs(q.x);if(b>${F(X)}||q.y<${F(LOW)}||q.y>${F(TOP)}||abs(a)>${F(REACH)})return p;
  vec4 m=textureLod(uDrape,vec2(q.x/${F(2 * X)}+.5,(q.y-(${F(LOW)}))/${F(TOP - LOW)}),0.);vec2 m2=mix(m.zw,m.xy,uFold.x);float e=(f>0.?m2.y:m2.x)*${F(REACH)},s=(a-e-.003-.009*seed)/${F(DEPTH)};if(s>5.)return p;
  float k=${F(DEPTH)}*log(1.+exp(-s))*smoothstep(.005,.045,e)*smoothstep(${F(LOW)},${F(LOW + 0.07)},q.y)*(1.-smoothstep(${F(TOP - 0.13)},${F(TOP)},q.y))*(1.-smoothstep(${F(X - 0.03)},${F(X)},b));
  mat3 r=mat3(uBuste);float z=dot(r[0],r[0]);vec3 d=vec3(0.,0.,f)*r/z;n=normalize(n+d*sqrt(z)*min(1.,k*28.)*.35);return p+d*(k+.0022*min(1.,k*40.)*dot(normal,d)*sqrt(z)); /* le dessus d'une mèche plaquée reste au-dessus de son dessous */
}`;
