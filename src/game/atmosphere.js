// Un seul chef d'orchestre pour le ciel, la lumière, la pluie et la brume. Personne d'autre ne lit la météo.
//   setSky(app, jour, météo, tout de suite ?)   lance la transition (20 à 40 s) vers un état ; la mémoire du sol (eau, neige, cendre, sable) suit à son rythme.
//   stepAtmosphere(app, dt, step)               une fois par image : tout le reste du jeu lit le résultat dans G (src/render/env.js) et dans app.air.
// Chaque carte donne son ciel dans map.sky ; le format est décrit dans src/render/maps/index.js.
import * as T from 'three';
import { G } from '../render/env.js';
import { skyFor } from '../render/sky.js';
import { Precipitation } from '../render/weather.js';

// Une fiche par état de la page 19. cover, dense : nuages moyens ; low : plafond bas ; veil : voile haut ; shade : ombres de nuages au sol ; sun : force du soleil ;
// grey : couleurs éteintes ; tint, mix : teinte de l'air et sa part ; bank : nappes ; wall : hauteur du front qui approche ; seconds : durée de l'arrivée.
const CALM = { cover: 0.4, dense: 0.8, low: 0, veil: 0.4, shade: 0.5, wet: 0.08, rain: 0, snow: 0, ash: 0, ember: 0, sand: 0, fog: 0.006, sun: 1, grey: 0, tint: [0.5, 0.5, 0.5], mix: 0, bank: 0, storm: 0, bolts: 0, lens: 0, frost: 0, dust: 0, rays: 0.8, curtain: 0, wall: 0, wallTint: [0.4, 0.4, 0.42], blow: 0, seconds: 20 };
export const WEATHER_LOOK = {
  MET01: { ...CALM, cover: 0.38, dense: 0.72, veil: 0.6, dust: 0.5, rays: 0.95 },
  MET02: { ...CALM, cover: 0.68, dense: 1.05, low: 0.7, veil: 0.8, shade: 0.12, wet: 0.24, fog: 0.0085, sun: 0.5, grey: 0.55, rays: 0.35 },
  MET03: { ...CALM, cover: 0.55, dense: 1, low: 0.3, shade: 0.2, wet: 0.62, rain: 0.32, fog: 0.0095, sun: 0.8, grey: 0.15, rays: 0.65, storm: 0.1, curtain: 0.3 },
  MET04: { ...CALM, cover: 0.74, dense: 1.3, low: 0.75, shade: 0, wet: 0.97, rain: 1, fog: 0.0145, sun: 0.45, grey: 0.4, rays: 0.3, storm: 0.45, lens: 0.75, curtain: 0.9, wall: 0.3, wallTint: [0.11, 0.12, 0.15], seconds: 30 },
  MET05: { ...CALM, cover: 0.8, dense: 1.5, low: 0.9, shade: 0, wet: 1, rain: 1, fog: 0.017, sun: 0.34, grey: 0.4, rays: 0.25, storm: 1, bolts: 1, lens: 0.9, curtain: 1, wall: 0.5, wallTint: [0.06, 0.065, 0.085], seconds: 40 },
  MET06: { ...CALM, cover: 0.62, dense: 0.8, low: 0.4, shade: 0, wet: 0.5, fog: 0.05, sun: 0.6, grey: 0.5, mix: 0.12, tint: [0.36, 0.38, 0.42], bank: 0.95, rays: 0.6, seconds: 30 },
  MET07: { ...CALM, cover: 0.66, dense: 0.95, low: 0.55, shade: 0, wet: 0.3, snow: 0.55, fog: 0.014, sun: 0.62, grey: 0.6, mix: 0.16, tint: [0.46, 0.5, 0.58], storm: 0.05, rays: 0.4, frost: 0.12, curtain: 0.4, seconds: 30 },
  MET08: { ...CALM, cover: 0.85, dense: 1.2, low: 1, shade: 0, wet: 0.2, snow: 1, fog: 0.046, sun: 0.4, grey: 0.85, mix: 0.4, tint: [0.5, 0.55, 0.63], bank: 0.45, storm: 1.7, rays: 0.2, frost: 0.85, curtain: 1, wall: 0.8, wallTint: [0.42, 0.46, 0.54], blow: 1, seconds: 40 },
  MET09: { ...CALM, cover: 0.45, dense: 0.8, veil: 0.7, shade: 0, wet: 0, sand: 1, fog: 0.046, sun: 0.55, grey: 0.7, mix: 0.75, tint: [0.62, 0.39, 0.17], bank: 0.5, storm: 1.9, rays: 0.35, wall: 1, wallTint: [0.5, 0.31, 0.14], seconds: 60 },
  MET10: { ...CALM, cover: 0.6, dense: 1.15, low: 0.6, veil: 0.6, shade: 0.2, ash: 0.75, ember: 1, fog: 0.017, sun: 0.75, grey: 0.45, mix: 0.9, tint: [0.85, 0.29, 0.07], bank: 0.35, storm: 0.25, rays: 0.7, seconds: 40 }
};
const DEFAULTS = { fog: 1, fogTop: 16, light: 1, ambient: 1, fill: 1, env: 1, wind: 1, city: 1, stars: 1, genesis: 1, aurora: 0, ground: 0, shadow: 26, look: {}, shelter: [], frontFrom: [0, -1] };
const ease = k => k * k * (3 - 2 * k), late = k => ease(Math.min(1, Math.max(0, (k - 0.62) / 0.38))), clamp1 = v => Math.min(1, Math.max(0, v)), mixv = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), grey = c => c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15;
// Ce que le front apporte n'arrive qu'avec lui ; le reste du ciel change avant.
const LATE = new Set(['rain', 'snow', 'ash', 'sand', 'fog', 'bank', 'frost', 'lens', 'mix', 'blow', 'ember']);
function blend(from, to, k) { const o = {}; for (const n of Object.keys(CALM)) { const q = LATE.has(n) && to.wall ? late(k) : ease(k); o[n] = Array.isArray(CALM[n]) ? mixv(from[n], to[n], q) : from[n] + (to[n] - from[n]) * q; } return o; }

function begin(S, weather) { S.from = S.now ?? WEATHER_LOOK[weather] ?? CALM; S.weather = weather; S.k = 0; }
export function setSky(app, day, weather, now) {
  const S = app.climate ??= { k: 1, dayF: day, env: 0, seen: '' }; if (!WEATHER_LOOK[weather]) weather = 'MET03';
  // Une nouvelle partie part d'un ciel déjà installé.
  now ||= !S.weather || (day === 1 && app.game?.phase === 'construction');
  S.day = day; if (S.weather !== weather) begin(S, weather); if (now) { S.k = 1; S.from = WEATHER_LOOK[weather]; S.dayF = day; }
  S.cap = 1; compose(app, 0, now);
}

// Usure du décor, de 0 (jour 1) à 1 : les jours passent, les générateurs tombent. Les cartes s'en servent pour leurs trois états.
export function wearOf(game) { if (!game?.day) return 0; if (game.decor?.wear !== undefined) return game.decor.wear; const gens = game.gens ?? [], down = gens.filter(g => g.hp <= 0).length; return clamp1((game.day - 1) / 8 * 0.8 + (gens.length ? down / gens.length : 0) * 0.45); }

// Applique la météo du moment, l'heure et le ciel de la carte à toutes les lumières.
function compose(app, dt, now) {
  const S = app.climate, M = { ...DEFAULTS, ...app.world?.sky }, g = app.game, sky = app.sky, u = sky.uniforms, W = S.now = blend(S.from, WEATHER_LOOK[S.weather], S.k), indoor = !!M.indoor, soft = app.options.clear ? 0.5 : 1;
  const run = g?.phase === 'combat' && g.left !== undefined ? 0.9 * clamp1(g.dayTime / Math.max(1, g.dayTime + g.left)) : g?.phase === 'shop' ? 0.92 : 0, goal = S.day + run; S.dayF = now ? goal : S.dayF + (goal - S.dayF) * Math.min(1, dt * 0.25);
  const s = skyFor(S.dayF, M.hours); if (M.sun) s.sun = M.sun;
  // Couleurs : éteintes, puis teintées par l'air du moment.
  const lum = 0.25 + 1.6 * grey(s.horizon), air = c => mixv(mixv(c, [grey(c) * 0.97, grey(c), grey(c) * 1.05], W.grey), W.tint.map(v => v * lum * 0.85), W.mix);
  s.horizon = air(s.horizon); s.zenith = mixv(air(s.zenith), s.zenith, 0.35 * (1 - W.mix)).map((v, i) => v + W.tint[i] * W.mix * W.mix * lum * 0.22); s.sunColor = mixv(s.sunColor, W.tint.map(v => v * grey(s.sunColor) * 2), W.mix * 0.6).map(v => v * (0.3 + 0.7 * W.sun)); sky.set(s);
  u.uCover.value = W.cover + (M.clouds?.cover ?? 0); u.uDense.value = W.dense; u.uLow.value = clamp1(W.low + (M.clouds?.low ?? 0)); u.uVeil.value = clamp1(W.veil + (M.clouds?.veil ?? 0)); u.uAurora.value = M.aurora * (1 - W.low * 0.8); u.uNight.value *= M.stars; if (M.moon === false) u.uMoonOn.value = 0; u.uPhase.value = -2.2 + S.dayF * 0.42;
  // Le réseau tient la ville allumée ; éteint, il rend les étoiles.
  const gens = g?.gens ?? [], alive = gens.length ? gens.filter(o => o.hp > 0).length / gens.length : 1; S.alive = now ? alive : (S.alive ?? 1) + (alive - (S.alive ?? 1)) * Math.min(1, dt * 0.6);
  u.uCity.value = 0.35 * M.city * S.alive * (0.25 + 0.75 * s.night); u.uMilky.value = (1 - S.alive) + (1 - Math.min(1, M.city)) * 0.8; if (M.cityColor) u.uCityColor.value.fromArray(M.cityColor);
  const act = Math.ceil(Number((app.mapId ?? 'M001').slice(1)) / 4) || 1; u.uGenesis.value = (0.05 + S.day * 0.012 + act * 0.05) * M.genesis; u.uGenesisSize.value = 0.35 + act * 0.2;
  u.uRoom.value = M.room ? M.room.close ?? 1 : 0; if (M.room) { u.uRoomUp.value.fromArray(M.room.up); u.uRoomSide.value.fromArray(M.room.side); } sky.floor.material.color.setRGB(...(M.floor ?? [0.0035, 0.0035, 0.005]).map(v => v + G.uSnow.value * 0.12));
  // Front : mur visible au loin, puis dans la rue, puis partout.
  const to = WEATHER_LOOK[S.weather], wall = S.k < 1 ? to.wall * (1 - ease(clamp1((S.k - 0.8) / 0.2))) * Math.min(1, S.k * 8) : 0, far = 250 * (1 - Math.min(1, S.k / 0.85)) - 25, f = M.frontFrom;
  G.uFront.value.set(f[0], f[1], far, wall * (indoor && !M.room ? 0 : 0.05)); G.uFrontTint.value.setRGB(...(S.k < 1 ? to.wallTint : W.wallTint).map((v, i) => v * (0.12 + 0.62 * lum) + s.sunColor[i] * 0.012)); u.uWall.value = Math.min(1, wall * 1.6); u.uWallTop.value = Math.sin(Math.atan2(26 + 40 * to.wall, Math.max(8, far + 45))); u.uWallColor.value.set(G.uFrontTint.value.r, G.uFrontTint.value.g, G.uFrontTint.value.b); u.uWallDir.value.set(f[0], f[1]); u.uCurtain.value = W.curtain;
  // Lumières.
  const dir = u.uSun.value; G.uSunDir.value.copy(dir); S.sun = 2.1 * W.sun * M.light; app.sun.color.setRGB(...s.sunColor.map(v => v / Math.max(0.3, 0.3 + 0.7 * W.sun))); if (M.sunColor) app.sun.color.setRGB(...M.sunColor);
  app.fill.color.setRGB(s.zenith[0] * 4 + 0.25, s.zenith[1] * 4 + 0.27, s.zenith[2] * 3 + 0.4); if (M.fillColor) app.fill.color.setRGB(...M.fillColor); S.fill = 1.15 * M.fill; if (app.ambient) app.ambient.intensity = 0.55 * M.ambient * (1 + G.uSnow.value * 0.7);
  app.baseTint ??= new T.Color(); app.baseTint.setRGB(...s.horizon.map((v, i) => v * 0.3 + s.zenith[i] * 0.42 + W.tint[i] * W.mix * lum * 0.35)); if (M.fogColor) app.baseTint.lerp(new T.Color(...M.fogColor), M.fogMix ?? 1);
  G.uFogTint.value.copy(app.baseTint); G.uFogSun.value.setRGB(...s.sunColor.map(v => v * 0.3 * (0.4 + 0.6 * W.sun) * (M.fogSun ?? 1))); G.uFogTop.value = M.fogTop; G.uFog.value = W.fog * M.fog * (app.options.clear ? 0.5 : 1); G.uBank.value = W.bank * soft; G.uCloud.value = indoor ? 0 : W.shade * (1 - W.low);
  const hz = Math.max(0, G.uFog.value - 0.011) * 5.5 * (M.room ? 0 : 1); u.uHaze.value.set(G.uFogTint.value.r * 1.08 + G.uFogSun.value.r * 0.06, G.uFogTint.value.g * 1.08 + G.uFogSun.value.g * 0.06, G.uFogTint.value.b * 1.08 + G.uFogSun.value.b * 0.06, hz);
  // Ce qui tombe, et où.
  G.uRain.value = W.rain * (app.options.clear ? 0.35 : 1); G.uSnowFall.value = W.snow * soft; G.uAshFall.value = W.ash * soft; G.uSandFall.value = W.sand * soft; G.uEmber.value = W.ember * soft; if (now) for (const k of ['uWet', 'uSnow', 'uAsh', 'uSand']) G[k].value = memory(W)[k];
  const roofs = M.shelter?.length ? M.shelter : indoor ? [[-500, -500, 500, 500, 500]] : []; for (let i = 0; i < 3; i++) { const r = roofs[i]; if (r) G.uRoof.value[i].set(r[0], r[1], r[2], r[3]); else G.uRoof.value[i].set(1e4, 1e4, 1e4, 1e4); G.uRoofY.value.setComponent(i, r?.[4] ?? 0); }
  app.air = { cover: W.cover, dense: W.dense, wet: W.wet, rain: indoor ? W.rain * 0.45 : W.rain, fog: W.fog, storm: W.storm * M.wind, bolts: W.bolts, dull: W.sun, snow: W.snow, sand: W.sand, ash: W.ash, weather: S.weather, indoor }; app.rays = W.rays * (M.rays ?? 1);
  const gr = app.post?.grade?.uniforms; if (gr?.uShadowTint) { const L = M.look; gr.uShadowTint.value.set(...(L.shadow ?? [0.93, 0.98, 1.1])); gr.uLightTint.value.set(...(L.light ?? [1.05, 1, 0.95])); gr.uSat.value = (L.sat ?? 1.12) * (1 - W.blow * 0.12); gr.uExposure.value = L.exposure ?? 1.12; }
  S.map = M; S.look = s;
  // L'environnement coûte une demi-image : on ne le refait que si le ciel a vraiment changé.
  const key = [...s.horizon, ...s.zenith, W.cover * 0.3, W.low * 0.3, S.alive * 0.1, G.uSnow.value * 0.15, u.uRoom.value], moved = !S.key || S.key.some((v, i) => Math.abs(v - key[i]) > 0.012 + Math.abs(v) * 0.07);
  if (now || (moved && S.env <= 0)) { S.key = key; S.env = 2.5; sky.render(true); app.scene.environment = sky.environment(); } app.scene.environmentIntensity = 1.15 * M.env;
}
const memory = W => ({ uWet: W.wet, uSnow: W.snow > 0 ? Math.min(1, W.snow * 1.3) : 0, uAsh: W.ash > 0 ? 0.75 : 0, uSand: W.sand > 0 ? 0.8 : 0 });

export function stepAtmosphere(app, dt, step) {
  const { options, sky } = app, S = app.climate, t = app.time, g = app.game, u = sky.uniforms; if (!S) return;
  // À la boutique, on voit déjà venir le ciel du lendemain, sans qu'il arrive.
  if (g?.phase === 'shop' && g.nextWeather && g.day < g.lastDay && WEATHER_LOOK[g.nextWeather] && S.weather !== g.nextWeather) { begin(S, g.nextWeather); S.cap = 0.34; }
  if (S.k < S.cap) S.k = Math.min(S.cap, S.k + step / WEATHER_LOOK[S.weather].seconds); S.env -= dt; compose(app, step, false);
  const M = S.map, W = S.now, indoor = !!M.indoor;
  // Mémoire : l'eau monte en quinze secondes et met des jours à partir ; la neige et la cendre s'entassent, puis fondent ou se lavent.
  const goal = memory(W), pace = { uWet: [15, 170], uSnow: [45, 110], uAsh: [50, 260], uSand: [40, 300] }, wash = 1 + W.rain * 6;
  for (const k of Object.keys(pace)) { const v = G[k], up = goal[k] > v.value; v.value += (goal[k] - v.value) * Math.min(1, step / pace[k][up ? 0 : 1] * (up || k === 'uWet' ? 1 : wash)); if (v.value < 0.002) v.value = 0; }
  if (goal.uSnow < G.uSnow.value) G.uWet.value = Math.min(1, G.uWet.value + step * G.uSnow.value * 0.02);
  G.uDamage.value += (wearOf(g) - G.uDamage.value) * Math.min(1, (step || 0) * 0.8); if (g?.phase === 'construction') G.uDamage.value = wearOf(g);
  // Un seul vent, celui des fumées (app.fx.wind) : pluie, neige, nuages et brume le suivent.
  const wind = (app.fx?.wind ?? 0.6) * M.wind, gust = clamp1((Math.sin(t * 0.9) + Math.sin(t * 2.3 + 1) * 0.5) * 0.5 + 0.3); G.uWind.value.set(wind, wind * 0.3 + W.blow * 0.5, gust); G.uCloudOff.value.x += step * wind * 0.007; G.uCloudOff.value.y += step * wind * 0.004; if (G.uCloudOff.value.x > 400) G.uCloudOff.value.set(0, 0);
  u.uDrift.value.x += step * (0.003 + wind * 0.004); u.uDrift.value.y += step * (0.009 + wind * 0.006); G.uTime.value = t % 3600; u.uTime.value = t % 3600;
  // Éclairs : jamais plus de deux coups par seconde, doublure faible après 0,35 s.
  if (W.bolts > 0.5 && (app.bolt -= step) < 0) { app.bolt = 5 + Math.random() * 9; app.flash = options.calm ? 0.25 : 1; S.again = options.calm ? 0 : 0.55; const a = (Math.random() - 0.5) * 1.1; u.uFlashDir.value.set(Math.sin(a), 0, -Math.cos(a)).multiplyScalar(0.95); S.thunder = { t: 0.7 + Math.random() * 1.4, x: a * 20 }; }
  if (S.again > 0 && (S.again -= step) <= 0) app.flash = Math.max(app.flash, 0.55); if (S.thunder && (S.thunder.t -= step) <= 0) { app.sound?.play('thunder', S.thunder.x); S.thunder = null; }
  app.flash *= Math.exp(-step * (app.flash > 0.4 ? 9 : 3.5)); const fl = app.flash * (options.calm ? 0.6 : 1); G.uFlashLight.value = fl; u.uFlash.value = fl;
  // Le soleil et la lumière d'appoint suivent la plateforme : ombres nettes partout, même sur un long quai.
  const c = app.carrier?.position ?? { x: 0, y: 0, z: 0 }, yaw = app.carrier?.rotation.y ?? 0, r = M.shadow, px = c.x - Math.sin(yaw) * 10, pz = c.z - Math.cos(yaw) * 10, texel = r * 2 / app.sun.shadow.mapSize.x * 8, sx = Math.round(px / texel) * texel, sz = Math.round(pz / texel) * texel, d = G.uSunDir.value, y = Math.max(d.y, 0.245);
  const cam = app.sun.shadow.camera; if (cam.right !== r) { cam.left = -r; cam.right = r; cam.top = r; cam.bottom = -r; cam.updateProjectionMatrix(); }
  app.sun.target.position.set(sx, c.y, sz); app.sun.position.set(sx + d.x * 70, c.y + y * 70, sz + d.z * 70); app.sun.intensity = S.sun + fl * 5 * (M.flash ?? 1); app.fill.position.set(c.x - 6 * Math.cos(yaw) + 12 * Math.sin(yaw), c.y + 9, c.z + 6 * Math.sin(yaw) + 12 * Math.cos(yaw)); app.fill.target.position.set(c.x, c.y, c.z); app.fill.target.updateMatrixWorld(); app.sun.target.updateMatrixWorld(); app.fill.intensity = S.fill + fl * 1.6;
  // La plus vive des deux lampes de tir éclaire la brume.
  const lamp = [app.fx?.boom, app.fx?.light].filter(Boolean).sort((a, b) => b.intensity - a.intensity)[0]; if (lamp && lamp.intensity > 2) { G.uGlowPos.value.set(lamp.position.x, lamp.position.y, lamp.position.z, 1); G.uGlowCol.value.copy(lamp.color).multiplyScalar(Math.min(lamp.intensity, 260) * 0.012); } else G.uGlowCol.value.setRGB(0, 0, 0);
  // Précipitations.
  if (app.camera && app.scene) {
    const p = app.precip ??= new Precipitation(app.scene, app.quality ?? 0); if (app.fx?.rain?.parent) app.fx.rain.removeFromParent(); if (app.fx?.hidden && !app.fx.hidden.includes(p.rain)) app.fx.hidden.push(...p.meshes);
    p.light.value.setRGB(G.uFogTint.value.r * 1.3 + G.uFogSun.value.r * 0.35 + 0.05, G.uFogTint.value.g * 1.3 + G.uFogSun.value.g * 0.35 + 0.055, G.uFogTint.value.b * 1.3 + G.uFogSun.value.b * 0.35 + 0.07).multiplyScalar(1 + fl * 1.5); p.dust.value = W.dust * (options.clear ? 0 : 1) + (M.dust ?? 0); p.blow.value = W.blow; p.ground.value = M.ground; p.update(step, app.camera.getWorldDirection(S.dir ??= new T.Vector3()));
  }
  const gr = app.post?.grade?.uniforms; if (gr) { const lens = options.lens === false || options.clear || indoor ? 0 : 1, q = Math.min(1, dt * 0.6); gr.uLens.value += (W.lens * lens - gr.uLens.value) * q; if (gr.uFrost) gr.uFrost.value += (W.frost * lens - gr.uFrost.value) * q; }
}
