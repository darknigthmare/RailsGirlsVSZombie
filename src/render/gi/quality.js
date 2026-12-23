// Quatre niveaux de rendu et les réglages qui les retouchent. Données pures : testables sans carte graphique.
//   cascades, locals : ombres de la lumière principale et des lampes proches ; map : côté d'une tuile d'ombre ; pcf, block : prises pour l'ombre et pour la recherche d'obstacle.
//   probes : grille de sondes [x, y, z] ; rays : rayons par sonde ; slices : tranches remises à jour par image. voxel : maille de la scène simplifiée, en mètres.
//   ssgi : [plans, pas] ; ssr : pas ; contact : pas ; volume : grille de brume [x, y, z] ; march : pas de l'intégration de la brume.
//   scale : rendu interne quand la mise à l'échelle temporelle est active. env : côté d'une face de la sonde de reflets.
export const LEVELS = [
  { name: 'Basse', msaa: 2, taa: false, scale: 1, cascades: 1, locals: 0, map: 1024, pcf: 5, block: 0, probes: null, rays: 0, slices: 0, voxel: 0, ssgi: null, ssr: 0, contact: 0, volume: null, march: 0, godrays: 12, bloom: 4, motionBlur: 0, exposure: false, env: 0 },
  { name: 'Moyenne', msaa: 0, taa: true, scale: 0.77, cascades: 3, locals: 1, map: 1024, pcf: 8, block: 5, probes: [20, 6, 20], rays: 32, slices: 2, voxel: 0.75, ssgi: [1, 5], ssr: 0, contact: 6, volume: [96, 54, 32], march: 20, godrays: 14, bloom: 5, motionBlur: 0, exposure: true, env: 256 },
  { name: 'Haute', msaa: 0, taa: true, scale: 0.85, cascades: 3, locals: 3, map: 2048, pcf: 12, block: 8, probes: [24, 7, 24], rays: 48, slices: 3, voxel: 0.6, ssgi: [2, 6], ssr: 28, contact: 9, volume: [128, 72, 48], march: 28, godrays: 18, bloom: 6, motionBlur: 6, exposure: true, env: 256 },
  { name: 'Cinéma', msaa: 0, taa: true, scale: 1, cascades: 4, locals: 3, map: 2048, pcf: 18, block: 12, probes: [28, 8, 28], rays: 64, slices: 4, voxel: 0.6, ssgi: [3, 8], ssr: 44, contact: 14, volume: [160, 90, 64], march: 40, godrays: 28, bloom: 6, motionBlur: 10, exposure: true, env: 256 }
];

// options.graphics : chaque clé absente suit le niveau ; false éteint l'élément ; un nombre règle la force (grain, vignette, sharpen, bloomPower) ou l'échelle (scale).
export const DEFAULTS = { gi: true, ssgi: true, ssr: true, contact: true, volumes: true, shadows: true, localShadows: true, taa: true, motionBlur: true, dof: true, bloom: true, rays: true, exposure: true, reflections: true, grain: 1, vignette: 1, sharpen: 1, bloomPower: 1 };

export function resolve(level, graphics = {}) {
  const l = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, level | 0))], g = { ...DEFAULTS, ...graphics }, num = v => (v === true ? 1 : v === false ? 0 : Math.max(0, Math.min(2, Number(v) || 0)));
  const probes = g.gi && l.probes ? l.probes : null, taa = g.taa && l.taa, scale = taa ? Math.max(0.6, Math.min(1, Number(graphics.scale) || l.scale)) : 1;
  return {
    ...l, level: LEVELS.indexOf(l), mrt: !l.msaa, taa, scale, probes, rays: probes ? l.rays : 0, slices: probes ? Math.min(l.slices, l.probes[2]) : 0, voxel: probes ? l.voxel : 0,
    cascades: g.shadows ? l.cascades : 0, locals: g.shadows && g.localShadows ? l.locals : 0, ssgi: g.ssgi ? l.ssgi : null, ssr: g.ssr ? l.ssr : 0, contact: g.contact && g.shadows ? l.contact : 0,
    volume: g.volumes ? l.volume : null, godrays: g.rays ? l.godrays : 0, bloom: g.bloom ? l.bloom : 0, motionBlur: g.motionBlur ? l.motionBlur : 0, exposure: g.exposure && l.exposure, env: g.reflections ? l.env : 0,
    dof: !!g.dof, grain: num(g.grain), vignette: num(g.vignette), sharpen: num(g.sharpen), bloomPower: num(g.bloomPower)
  };
}

// Compte des passes et des prises de texture par image, pour annoncer un coût sans prétendre l'avoir mesuré. w, h : image affichée.
export function cost(c, w = 1920, h = 1080) {
  const full = w * h, px = full * c.scale * c.scale, list = [], add = (name, passes, pixels, taps) => list.push({ name, passes, pixels: Math.round(pixels), taps, fetches: Math.round(pixels * taps) });
  if (c.probes) { const n = c.probes[0] * c.probes[1] * c.slices; add('sondes : rayons', 1, n * c.rays, 46); add('sondes : harmoniques', c.slices * 3, n * 3, c.rays); }
  if (c.mrt) add('image réduite et profondeurs', 3, px * 0.33, 6);
  if (c.ssgi) { add('rebond et occlusion écran', 1, px / 4, c.ssgi[0] * c.ssgi[1] * 2 + 2); add('rebond : temps et lissage', 2, px * 1.25, 11); }
  if (c.ssr) { add('reflets écran', 1, px / 4, c.ssr + 6); add('reflets : temps et lissage', 2, px * 1.25, 10); }
  if (c.contact) add('ombres de contact', 1, px, c.contact + 1);
  if (c.volume) { const v = c.volume[0] * c.volume[1] * c.volume[2]; add('brume : lumière', 1, v, 9); add('brume : intégration', 1, px / 16, c.march * 2); }
  if (c.godrays) add('rayons du ciel', 1, px / 4, c.godrays);
  if (c.mrt) add('assemblage', 1, px, 8);
  if (c.taa) add('anticrénelage et mise à l’échelle', 1, full, 21);
  if (c.exposure) add('exposition', 1, 1, 96);
  if (c.motionBlur) add('flou de mouvement', 1, full, c.motionBlur + 1);
  if (c.bloom) add('halo', c.bloom * 2 - 1, full * 0.6, 10);
  add('image finale', 1, full, 9);
  return { list, passes: list.reduce((a, p) => a + p.passes, 0), fetches: list.reduce((a, p) => a + p.fetches, 0) };
}
