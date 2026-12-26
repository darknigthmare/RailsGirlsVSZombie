// Quatre niveaux de rendu et les réglages qui les retouchent. Données pures : testables sans carte graphique.
//   cascades, locals : ombres de la lumière principale et des lampes proches ; map : côté d'une tuile d'ombre ; pcf, block : prises pour l'ombre et pour la recherche d'obstacle.
//   probes : grille de sondes [x, y, z] ; rays : rayons par sonde ; slices : tranches remises à jour par image. voxel : maille de la scène simplifiée, en mètres.
//   ssgi : [plans, pas] ; ssr : pas ; contact : pas ; volume : grille de brume [x, y, z] ; march : pas de l'intégration de la brume.
//   look : force du relief, de l'occlusion cuite, du liseré Fresnel et de la diffusion sous la surface ; caustics : reflet de l'eau sur les murs ; blobs : ombre de contact sous les infectés (un seul appel).
//   scale : rendu interne quand la mise à l'échelle temporelle est active. env : sonde de reflets de la rue.
export const LEVELS = [
  { name: 'Basse', msaa: 2, taa: false, scale: 1, cascades: 1, locals: 0, map: 1024, pcf: 5, block: 0, probes: null, rays: 0, slices: 0, voxel: 0, ssgi: null, ssr: 0, contact: 0, volume: null, march: 0, godrays: 12, bloom: 4, motionBlur: 0, exposure: false, env: 0, look: [2.2, 3.2, 2.3, 2.6], caustics: 1.8, blobs: 0.75 },
  { name: 'Moyenne', msaa: 0, taa: true, scale: 0.77, cascades: 3, locals: 1, map: 1024, pcf: 8, block: 5, probes: [20, 6, 20], rays: 32, slices: 2, voxel: 0.75, ssgi: [1, 5], ssr: 0, contact: 6, volume: [96, 54, 32], march: 20, godrays: 14, bloom: 5, motionBlur: 0, exposure: true, env: 1, look: [2.2, 3.2, 2.4, 2.6], caustics: 2.2, blobs: 0.6 },
  { name: 'Haute', msaa: 0, taa: true, scale: 0.85, cascades: 3, locals: 3, map: 2048, pcf: 12, block: 8, probes: [24, 7, 24], rays: 48, slices: 3, voxel: 0.6, ssgi: [2, 6], ssr: 28, contact: 9, volume: [128, 72, 48], march: 28, godrays: 18, bloom: 6, motionBlur: 6, exposure: true, env: 1, look: [2.1, 2.7, 2.3, 2.6], caustics: 2.2, blobs: 0.45 },
  { name: 'Cinéma', msaa: 0, taa: true, scale: 1, cascades: 4, locals: 3, map: 2048, pcf: 18, block: 12, probes: [28, 8, 28], rays: 64, slices: 4, voxel: 0.6, ssgi: [3, 8], ssr: 44, contact: 14, volume: [160, 90, 64], march: 40, godrays: 28, bloom: 6, motionBlur: 10, exposure: true, env: 1, look: [2.1, 2.7, 2.3, 2.6], caustics: 2.2, blobs: 0.45 }
];

// options.graphics : chaque clé absente suit le niveau ; false éteint l'élément ; un nombre règle la force (grain, vignette, sharpen, bloomPower) ou l'échelle (scale).
export const DEFAULTS = { gi: true, ssgi: true, ssr: true, contact: true, volumes: true, shadows: true, localShadows: true, taa: true, motionBlur: true, dof: true, bloom: true, rays: true, exposure: true, reflections: true, grain: 1, vignette: 1, sharpen: 1, bloomPower: 1, relief: 1, ao: 1, rim: 1, skin: 1, caustics: 1, blobs: 1, glow: 1, wash: 0.25, tone: 'agx' };

// Les réglages du menu sont des paliers de 0 à 3 (0 éteint l'élément, sauf les ombres qui restent simples) : chacun prend la ligne de son palier, quel que soit le niveau global.
export function resolve(level, graphics) {
  const at = v => LEVELS[Math.max(0, Math.min(LEVELS.length - 1, v | 0))], menu = !!graphics && 'tier' in graphics, l = at(level), n = LEVELS.indexOf(l), num = v => (v === true ? 1 : v === false ? 0 : Math.max(0, Math.min(2, Number(v) || 0)));
  const tier = k => (menu ? graphics[k] ?? n : n), g = menu ? { ...DEFAULTS, tone: graphics.tone, gi: tier('gi') > 0, ssgi: tier('gi') > 0, reflections: tier('reflections') > 0, ssr: tier('reflections') > 1, volumes: tier('volumes') > 0, localShadows: tier('shadows') > 0, contact: tier('shadows') > 0, taa: graphics.aa === undefined || graphics.aa === 'taa' } : { ...DEFAULTS, ...graphics };
  // Sans tampons (Basse), rien de ce qui se calcule à l'écran n'est possible : ces éléments restent éteints même si leur palier est haut. Sondes, ombres et reflets de rue, eux, le suivent.
  const mrt = !l.msaa, light = at(tier('gi')), shade = at(tier('shadows')), shine = at(tier('reflections')), fog = at(tier('volumes')), probes = g.gi && light.probes ? light.probes : null, taa = !!g.taa && l.taa, scale = taa ? Math.max(0.6, Math.min(1, Number(!menu && graphics?.scale) || l.scale)) : 1;
  return {
    ...l, level: n, mrt, taa, scale, edge: !taa && graphics?.aa !== 'off', probes, rays: probes ? light.rays : 0, slices: probes ? light.slices : 0, voxel: probes ? light.voxel : 0,
    cascades: g.shadows ? shade.cascades : 0, map: shade.map, pcf: shade.pcf, block: shade.block, locals: g.shadows && g.localShadows ? shade.locals : 0, contact: mrt && g.contact && g.shadows ? shade.contact : 0,
    ssgi: mrt && g.ssgi ? light.ssgi : null, ssr: mrt && g.ssr ? shine.ssr : 0, env: g.reflections ? shine.env : 0, volume: mrt && g.volumes ? fog.volume : null, march: fog.march,
    godrays: g.rays && (!menu || tier('volumes') > 0 || !n) ? l.godrays : 0, bloom: g.bloom ? l.bloom : 0, motionBlur: g.motionBlur ? l.motionBlur : 0, exposure: g.exposure && l.exposure, dof: !!g.dof, grain: num(g.grain), vignette: num(g.vignette), sharpen: num(g.sharpen), bloomPower: num(g.bloomPower),
    look: l.look.map((v, i) => v * num([g.relief, g.ao, g.rim, g.skin][i])), caustics: l.caustics * num(g.caustics), blobs: l.blobs * num(g.blobs), glow: [1.7 * num(g.glow), num(g.wash)], tone: g.tone === 'aces' ? 'aces' : 'agx'
  };
}

// Compte des passes et des prises de texture par image, pour annoncer un coût sans prétendre l'avoir mesuré. w, h : image affichée.
export function cost(c, w = 1920, h = 1080) {
  const full = w * h, px = full * c.scale * c.scale, list = [], add = (name, passes, pixels, taps) => list.push({ name, passes, pixels: Math.round(pixels), taps, fetches: Math.round(pixels * taps) });
  if (c.probes) { const n = c.probes[0] * c.probes[1] * c.slices; add('sondes : rayons', 1, n * c.rays, 46); add('sondes : harmoniques', c.slices * 3, n * 3, c.rays); }
  if (c.mrt) add('image réduite et profondeurs', 3, px * 0.33, 6);
  if (c.ssgi) { add('rebond et occlusion écran', 1, px / 4, c.ssgi[0] * c.ssgi[1] * 2 + 2); add('rebond : temps et lissage', 2, px * 1.25, 11); }
  if (c.ssr) { add('reflets écran', 1, px / 4, c.ssr + 6); add('reflets : temps et lissage', 2, px * 1.25, 10); }
  add('ombres de la lumière principale', 0, px, c.block ? c.block + c.pcf : c.cascades ? 9 : 0);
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
