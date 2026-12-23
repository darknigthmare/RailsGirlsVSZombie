// Qualité adaptative : mesure, décide, applique. Les décisions sont des fonctions pures, testées sans navigateur.
//
// Ordre voulu par la bible (page 19) : foule lointaine, nuages, eau, densité d'effets, ombres. Jamais les infectés, les signaux d'attaque ni la simulation.
// La définition baisse en premier (page 14), sauf si c'est le processeur qui manque : moins de pixels n'y changerait rien.
export const SYSTEMS = {
  crowd: { cpu: 0.3, gpu: 0.3 }, clouds: { cpu: 0, gpu: 1 }, water: { cpu: 0.3, gpu: 0.8 }, volumes: { cpu: 0, gpu: 0.9 }, effects: { cpu: 0.8, gpu: 0.6 }, gi: { cpu: 0.4, gpu: 1 }, reflections: { cpu: 0.6, gpu: 0.8 }, shadows: { cpu: 0.8, gpu: 0.7 }
};
export const ORDER = Object.keys(SYSTEMS), MIN_SCALE = 0.55, STEP = 0.07;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Définition interne : part du réglage du palier (base) et descend jusqu'au plancher de la chaîne d'image, 0,6.
export const POST_MIN = 0.6;
export const floorOf = base => Math.round(Math.max(MIN_SCALE, POST_MIN / base) * 100) / 100;
// Niveau donné à la chaîne d'image : ses coûts suivent un niveau entier, il baisse donc quand la lumière, la brume, les reflets et les ombres ont tous perdu un cran.
// Jamais jusqu'à 0 : ce niveau-là change le format des images et recompile toutes les matières.
export const postTier = (tier, cut) => (tier < 2 ? tier : Math.max(1, tier - Math.min(cut.gi, cut.volumes, cut.reflections, cut.shadows)));
export const start = tier => ({ tier, scale: 1, cut: Object.fromEntries(ORDER.map(k => [k, 0])), cpu: 0, gpu: 0, frame: 0, over: 0, under: 0, hold: 2.5, patience: 6, sinceUp: 1e9, log: [] });
// m : { cpu, gpu (null si inconnu), frame } en millisecondes, dt en secondes, goal en images/s. boss : combat de boss en cours. fixed : systèmes réglés à la main.
// Rend ce qui change : { scale?, system?, delta? } ou null.
export function decide(s, m, dt, { goal = 60, boss = false, fixed = {}, canScale = true, min = MIN_SCALE } = {}) {
  const mix = (a, b) => (a ? a + (b - a) * (1 - Math.exp(-dt / 0.5)) : b), budget = 1000 / goal; s.cpu = mix(s.cpu, m.cpu); s.gpu = m.gpu === null ? 0 : mix(s.gpu, m.gpu); s.frame = mix(s.frame, Math.min(100, m.frame)); s.sinceUp += dt; s.hold -= dt;
  // Sans chronomètre de carte graphique, seule la cadence parle : sous l'objectif avec un processeur tranquille, c'est la carte qui peine. La marge haute reste alors inconnue, on ne remonte qu'à l'essai.
  const cpu = s.cpu / budget, seen = s.frame / budget, gpu = m.gpu === null ? (seen > 1.12 && cpu < 0.8 ? seen : Math.min(seen, 0.7)) : s.gpu / budget, load = Math.max(cpu, gpu, seen > 1.25 ? seen : 0), slow = load > (boss ? 1.25 : 1.08), easy = load < 0.74;
  s.load = load; s.who = cpu > gpu ? 'cpu' : 'gpu'; s.over = slow ? s.over + dt : Math.max(0, s.over - dt * 2); s.under = easy ? s.under + dt : 0; if (s.hold > 0) return null;
  const act = (r, hold) => { s.hold = hold; s.over = s.under = 0; s.log.push(r); if (s.log.length > 20) s.log.shift(); return r; }, scale = v => { s.scale = Math.round(clamp(v, min, 1) * 100) / 100; return { scale: s.scale }; };
  if (s.over > (boss ? 1.5 : 0.8)) {
    // Remontée suivie d'une rechute : on attend deux fois plus longtemps avant de réessayer.
    if (s.sinceUp < 12) { s.patience = Math.min(120, s.patience * 2); s.sinceUp = 1e9; }
    // Pendant un boss, seule la définition bouge, par très petits pas : aucune ombre ni aucun nuage ne change sous les yeux du joueur.
    if (canScale && s.scale > min && (boss || s.who === 'gpu')) return act(scale(s.scale - (boss ? 0.03 : clamp(s.scale * (1 - 1 / Math.sqrt(load)), STEP, 0.2))), boss ? 1.2 : 0.9);
    if (boss) return null; const k = ORDER.filter(k => !fixed[k] && s.tier - s.cut[k] > 0 && SYSTEMS[k][s.who] > 0.2).sort((a, b) => s.cut[a] - s.cut[b] || ORDER.indexOf(a) - ORDER.indexOf(b))[0]; if (k) { s.cut[k]++; return act({ system: k, delta: -1 }, 1.6); }
    if (canScale && s.scale > min) return act(scale(s.scale - STEP), 1); return null;
  }
  if (s.under > s.patience && !boss) {
    s.sinceUp = 0; const k = ORDER.filter(k => s.cut[k] > 0).sort((a, b) => s.cut[b] - s.cut[a] || ORDER.indexOf(b) - ORDER.indexOf(a))[0];
    if (canScale && s.scale < 1 && (s.scale < Math.max(0.8, min) || !k)) return act(scale(s.scale + 0.05), 1.5); if (k) { s.cut[k]--; return act({ system: k, delta: 1 }, 3); }
  }
  return null;
}

// Niveau de départ d'une machine jamais vue, de 0 (basse) à 3 (ultra). bench : millisecondes du petit test de bench(), ou null.
export function guessTier({ touch = false, cores = 4, memory = 8, renderer = '', bench = null, pixels = 2e6 }) {
  if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) return 0; let t = touch ? 1 : 2;
  if (bench !== null) t = bench < 1.2 ? 3 : bench < 4 ? 2 : bench < 12 ? 1 : 0; else if (/apple m[2-9]|rtx [3-9]0|rx [6-9]\d{3}/i.test(renderer)) t = 3; else if (/mali-4|adreno \(tm\) [2-5]|powervr|hd graphics [2-5]/i.test(renderer)) t = 0;
  if (cores <= 4) t = Math.min(t, 2); if (cores <= 2 || memory <= 2) t = Math.min(t, 0); if (touch) t = Math.min(t, 1); if (pixels > 6e6) t = Math.max(0, t - 1); return t;
}
export function machine(renderer) { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'), n = globalThis.navigator ?? {}; return { cores: n.hardwareConcurrency ?? 4, memory: n.deviceMemory ?? 8, renderer: x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : '', pixels: innerWidth * innerHeight * devicePixelRatio ** 2 }; }
// Petit test : une passe de bruit lourde sur 512 × 512, attendue par une lecture d'un pixel. Dure quelques millisecondes ; ce n'est qu'un ordre de grandeur, la mesure en jeu corrige ensuite.
export function bench(gl) {
  try {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 v=vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.;gl_Position=vec4(v,0.,1.);}');
    const b = sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;out vec4 c;float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}void main(){float s=0.;vec3 q=vec3(gl_FragCoord.xy*.02,1.);for(int i=0;i<48;i++){s+=h(floor(q))+h(floor(q)+1.);q=q*1.07+.3;}c=vec4(fract(s));}');
    gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; const t = gl.createTexture(), f = gl.createFramebuffer(), v = gl.createVertexArray(), px = new Uint8Array(4); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 512, 512); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, 512, 512); gl.useProgram(p); gl.bindVertexArray(v); const pass = n => { const s = performance.now(); for (let i = 0; i < n; i++) gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - s; }; pass(1); const ms = pass(4) / 4;
    for (const [n, o] of [['Program', p], ['Shader', a], ['Shader', b], ['Texture', t], ['Framebuffer', f], ['VertexArray', v]]) gl['delete' + n](o); return ms;
  } catch { return null; }
}

// Chronomètre de la carte graphique (EXT_disjoint_timer_query_webgl2). Le résultat arrive quelques images plus tard ; ms vaut null s'il n'existe pas.
export class GpuClock {
  constructor(gl) { this.gl = gl; this.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); this.free = []; this.wait = []; this.ms = null; this.open = null; }
  begin() { const { gl, ext } = this; if (!ext || this.open || this.wait.length > 5 || gl.getQuery(ext.TIME_ELAPSED_EXT, gl.CURRENT_QUERY)) return; this.open = this.free.pop() ?? gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, this.open); }
  end() {
    const { gl, ext } = this; if (!ext) return; if (this.open) { gl.endQuery(ext.TIME_ELAPSED_EXT); this.wait.push(this.open); this.open = null; } const bad = gl.getParameter(ext.GPU_DISJOINT_EXT);
    while (this.wait.length && gl.getQueryParameter(this.wait[0], gl.QUERY_RESULT_AVAILABLE)) { const q = this.wait.shift(); if (!bad) this.ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; this.free.push(q); }
  }
}
