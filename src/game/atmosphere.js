// Un seul chef d'orchestre pour l'heure, le ciel, la lumière, la pluie et la brume. Personne d'autre ne lit la météo.
//   setSky(app, jour, météo, tout de suite ?)   lance la transition (20 à 60 s) vers un état ; la mémoire du sol (eau, neige, cendre, sable) suit à son rythme.
//   stepAtmosphere(app, dt, step)               une fois par image : tout le reste du jeu lit le résultat dans G (src/render/env.js et src/render/sky/index.js) et dans app.air.
//   strikeBolt(app, x, z)                       éclair qui touche le sol à cet endroit, avec sa lumière et son tonnerre (foudre annoncée de MET05).
// Chaque carte donne son ciel dans map.sky ; le format est décrit dans src/render/maps/index.js, l'heure dans src/game/daycycle.js.
// Réglages lus dans app.options : clock ('siege', 'full', 'fixed') et hour ; calm (flashs réduits) ; clear (effets météo réduits) ; lens (gouttes sur l'écran).
import * as T from 'three';
import { G } from '../render/env.js';
import { skyFor } from '../render/sky.js';
import { Precipitation } from '../render/weather.js';
import { lit } from '../render/soil.js';
import { gi } from '../render/gi/index.js';
import { Bolts } from '../render/sky/bolts.js';
import { clamp, lum, mix, mix3, smooth, nightOf, lampsOf, horizonLight } from '../render/sky/model.js';
import { goalHour, stepHour, heavens } from './daycycle.js';

// Une fiche par état de la page 19. cover : part de ciel couverte ; type : 0 stratus, 0,5 cumulus, 1 cumulonimbus ; dense ; top : sommet en mètres ; low : plafond bas ; veil : voile haut ;
// shade : ombres de nuages au sol ; sun : force du soleil ; grey : couleurs éteintes ; tint, mix : teinte de l'air et sa part ; bank : nappes ; wall : hauteur du front ; seconds : durée de l'arrivée.
const CALM = { cover: 0.4, type: 0.5, dense: 0.9, top: 3000, low: 0, veil: 0.4, shade: 0.7, wet: 0.08, rain: 0, hail: 0, snow: 0, ash: 0, ember: 0, sand: 0, fog: 0.006, haze: 1, sun: 1, grey: 0, tint: [0.5, 0.5, 0.5], mix: 0, bank: 0, storm: 0, bolts: 0, lens: 0, frost: 0, dust: 0, rays: 0.8, curtain: 0, wall: 0, wallTint: [0.4, 0.4, 0.42], blow: 0, seconds: 20 };
export const WEATHER_LOOK = {
  MET01: { ...CALM, cover: 0.44, dense: 0.95, veil: 0.55, dust: 0.5, rays: 0.95 },
  MET02: { ...CALM, cover: 0.8, type: 0.2, dense: 0.9, low: 0.5, veil: 0.8, shade: 0.4, wet: 0.24, fog: 0.0085, haze: 1.6, sun: 0.5, grey: 0.35, rays: 0.35 },
  MET03: { ...CALM, cover: 0.62, type: 0.34, dense: 0.95, low: 0.3, shade: 0.45, wet: 0.62, rain: 0.32, fog: 0.0095, haze: 1.7, sun: 0.8, grey: 0.12, rays: 0.65, storm: 0.1, curtain: 0.3 },
  MET04: { ...CALM, cover: 0.88, type: 0.4, dense: 1.25, top: 4200, low: 0.75, shade: 0.25, wet: 0.97, rain: 1, fog: 0.0145, haze: 2.4, sun: 0.3, grey: 0.35, rays: 0.3, storm: 0.45, lens: 0.75, curtain: 0.9, wall: 0.3, wallTint: [0.11, 0.12, 0.15], seconds: 30 },
  MET05: { ...CALM, cover: 0.86, type: 0.92, dense: 1.5, top: 7400, low: 0.7, shade: 0.2, wet: 1, rain: 1, hail: 0.45, fog: 0.017, haze: 2.4, sun: 0.12, grey: 0.35, rays: 0.25, storm: 1, bolts: 1, lens: 0.9, curtain: 1, wall: 0.5, wallTint: [0.06, 0.065, 0.085], seconds: 40 },
  MET06: { ...CALM, cover: 0.66, type: 0.12, dense: 0.7, low: 0.4, shade: 0, wet: 0.5, fog: 0.05, haze: 4, sun: 0.6, grey: 0.5, mix: 0.3, tint: [0.5, 0.52, 0.56], bank: 0.95, rays: 0.6, seconds: 30 },
  MET07: { ...CALM, cover: 0.84, type: 0.2, dense: 0.85, low: 0.55, shade: 0.2, wet: 0.3, snow: 0.55, fog: 0.014, haze: 2, sun: 0.62, grey: 0.6, mix: 0.16, tint: [0.46, 0.5, 0.58], storm: 0.05, rays: 0.4, frost: 0.12, curtain: 0.4, seconds: 30 },
  MET08: { ...CALM, cover: 1, type: 0.3, dense: 1.1, low: 1, shade: 0, wet: 0.2, snow: 1, fog: 0.046, haze: 4, sun: 0.4, grey: 0.85, mix: 0.4, tint: [0.5, 0.55, 0.63], bank: 0.45, storm: 1.7, rays: 0.2, frost: 0.85, curtain: 1, wall: 0.8, wallTint: [0.42, 0.46, 0.54], blow: 1, seconds: 40 },
  MET09: { ...CALM, cover: 0.4, type: 0.35, dense: 0.8, veil: 0.7, shade: 0, wet: 0, sand: 1, fog: 0.046, haze: 5, sun: 0.55, grey: 0.7, mix: 0.75, tint: [0.62, 0.39, 0.17], bank: 0.5, storm: 1.9, rays: 0.35, wall: 1, wallTint: [0.5, 0.31, 0.14], seconds: 60 },
  MET10: { ...CALM, cover: 0.6, type: 0.42, dense: 1.15, low: 0.5, veil: 0.6, shade: 0.3, ash: 0.75, ember: 1, fog: 0.017, haze: 3.5, sun: 0.75, grey: 0.45, mix: 0.9, tint: [0.85, 0.29, 0.07], bank: 0.35, storm: 0.25, rays: 0.7, seconds: 40 }
};
const DEFAULTS = { fog: 1, fogTop: 16, light: 1, ambient: 1, fill: 1, env: 1, wind: 1, city: 1, stars: 1, genesis: 1, aurora: 0, ground: 0, shadow: 26, look: {}, shelter: [], frontFrom: [0, -1] };
// Bords de toit qui gouttent : [x0, z0, x1, z1, hauteur]. Une carte peut donner les siens dans map.sky.eaves ; les abris en ont toujours.
const EAVES = { M001: [[-16.7, 11, -16.7, -27, 3.35], [16.7, 11, 16.7, -27, 3.35]] };
const ease = k => k * k * (3 - 2 * k), late = k => ease(clamp((k - 0.62) / 0.38)), grey = c => c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15, act = id => Math.ceil(Number(id.slice(1)) / 4) || 1;
// Ce que le front apporte n'arrive qu'avec lui ; le reste du ciel change avant.
const LATE = new Set(['rain', 'hail', 'snow', 'ash', 'sand', 'fog', 'bank', 'frost', 'lens', 'mix', 'blow', 'ember', 'bolts']), OMEN = 40, FAR = 30000, NEAR = 6500, GONE = -14000;
function blend(from, to, k) { const o = {}; for (const n of Object.keys(CALM)) { const q = LATE.has(n) && to.wall ? late(k) : ease(k); o[n] = Array.isArray(CALM[n]) ? mix3(from[n], to[n], q) : from[n] + (to[n] - from[n]) * q; } return o; }

function begin(S, weather) { S.quick = 0; S.pace = 1; S.from = S.now ?? WEATHER_LOOK[weather] ?? CALM; S.weather = weather; S.k = 0; S.start = S.omen > 0.02 ? mix(FAR, NEAR, S.omen) : FAR; S.sign0 = S.omen ?? 0; S.omen = 0; }
export function setSky(app, day, weather, now) {
  const S = app.climate ??= { k: 1, dayF: day, seen: '', omen: 0, shade: 1, wait: 0 }; if (!WEATHER_LOOK[weather]) weather = 'MET03';
  // Une nouvelle partie part d'un ciel déjà installé.
  now ||= !S.weather || (day === 1 && app.game?.phase === 'construction');
  S.day = day; if (S.weather !== weather) begin(S, weather); if (now) { S.k = 1; S.from = WEATHER_LOOK[weather]; S.dayF = day; S.omen = 0; S.hour = NaN; S.bow = 0; }
  S.cap = 1; compose(app, 0, now);
}

// Changement de région en roulant (M007) : le ciel suivant est déjà là, il arrive en deux secondes et le sol suit vite. strike (0 à 1) : la neige qui frappe à la sortie du tunnel, puis se calme en six secondes.
export function crossSky(app, day, weather, strike = 0) { setSky(app, day, weather); const S = app.climate; S.quick = 2; S.pace = WEATHER_LOOK[weather].snow ? 7 : 20; S.burst = strike * (app.options?.clear ? 0.4 : 1); }
const BLAST = { snow: 1.5, blow: 1.3, storm: 1.6, fog: 0.03, bank: 0.35, frost: 0.8, curtain: 0.8 };
// Siège gagné (page 02, « La dernière image ») : ce qui tombait s'arrête, le vent retombe, et la cendre neige partout, même sous un toit. Mouvement réduit : quelques flocons, aucune braise.
export function ashen(W, k, calm = false) { if (k <= 0) return W; const dry = 1 - Math.min(1, k * 2.5); for (const n of ['rain', 'snow', 'sand', 'hail', 'bolts', 'blow', 'curtain']) W[n] *= dry; W.storm *= 1 - 0.8 * k; W.ash = calm ? 0.25 * k : Math.max(W.ash * (1 - k), 0.85 * k); W.ember = calm ? 0 : Math.max(W.ember * (1 - k), 0.22 * k); return W; }
function blast(W, b) { for (const k in BLAST) W[k] = Math.max(W[k], W[k] + (BLAST[k] - W[k]) * b); return W; }

// Usure du décor, de 0 (jour 1) à 1 : les jours passent, les générateurs tombent. Les cartes s'en servent pour leurs trois états.
export function wearOf(game) { if (!game?.day) return 0; if (game.decor?.wear !== undefined) return game.decor.wear; const gens = game.gens ?? [], down = gens.filter(g => g.hp <= 0).length; return clamp((game.day - 1) / 8 * 0.8 + (gens.length ? down / gens.length : 0) * 0.45); }

// La lumière principale passe du soleil à la lune : les ombres s'effacent, la direction glisse, les ombres reviennent. Jamais de saut.
function turn(S, light, dt, now) {
  const to = new T.Vector3(...light.dir); if (now || !S.dir) { S.dir = to; S.aim = to.clone(); S.shade = 1; S.turning = false; return; } if (S.aim.angleTo(to) > 0.09) S.turning = true; S.aim.copy(to);
  if (!S.turning) { S.shade = Math.min(1, S.shade + dt / 2); S.dir.copy(to); return; } S.shade = Math.max(0, S.shade - dt / 1.6); if (S.shade > 0.02) return; S.dir.lerp(to, 1 - Math.exp(-dt * 1.3)).normalize(); if (S.dir.angleTo(to) < 0.04) S.turning = false;
}

// Applique la météo du moment, l'heure et le ciel de la carte à toutes les lumières.
function compose(app, dt, now) {
  const S = app.climate, M = { ...DEFAULTS, ...app.world?.sky }, g = app.game, sky = app.sky, u = sky.uniforms, map = app.mapId ?? 'M001', W = S.now = ashen(blast(blend(S.from, WEATHER_LOOK[S.weather], S.k), S.burst ?? 0), S.last ?? 0, (app.options.motion ?? 1) < 0.5), indoor = !!M.indoor, soft = app.options.clear ? 0.5 : 1; sky.camera = app.camera ?? sky.camera; sky.driven = true;
  // L'heure. Le jour fractionnaire choisit la palette de signature de la carte.
  const goal = goalHour(g, map, app.options); if (goal.drift && Number.isFinite(S.hour)) goal.hour = Math.max(goal.hour, S.hour); S.hour = now ? goal.hour : stepHour(S.hour, goal, dt); const run = g?.phase === 'combat' && g.left !== undefined ? 0.9 * clamp(g.dayTime / Math.max(1, g.dayTime + g.left)) : g?.phase === 'shop' ? 0.92 : 0, dg = S.day + run; S.dayF = now ? dg : S.dayF + (dg - S.dayF) * Math.min(1, dt * 0.25);
  const H = heavens(map, S.hour), e = H.sun.elevation, L0 = horizonLight(e, H.moon.lit), lumi = 0.25 + 1.6 * L0;
  // Teinte de l'air : éteinte par la couverture, colorée par le sable, la cendre ou la neige.
  const air = c => mix3(mix3(c, [grey(c) * 0.97, grey(c), grey(c) * 1.05], W.grey * 0.75), W.tint.map(v => v * (0.05 + grey(c) * 1.9)), W.mix);
  const P = sky.pose({ ...H, haze: W.haze, palette: M.hours ? skyFor(S.dayF, M.hours) : null, air, stars: M.stars, showMoon: M.moon !== false, sunlight: W.sun }), night = P.night;
  turn(S, P.light, dt, now); if (M.sun) { S.dir.set(...M.sun).normalize(); S.shade = 1; }
  // Champ de nuages : le temps présent d'un côté du front, celui qui vient de l'autre.
  const next = g?.phase === 'combat' && g.left < OMEN && g.nextWeather && g.nextWeather !== S.weather && g.day < g.lastDay ? WEATHER_LOOK[g.nextWeather] : null; if (S.k >= 1) S.omen = next ? Math.min(1, clamp(1 - g.left / OMEN)) : Math.max(0, S.omen - dt * 0.2);
  const C = M.clouds ?? {}, fill = (v, w) => v.value.set(clamp(w.cover + (C.cover ?? 0) + (C.low ?? 0) * 0.35), clamp(w.type - w.low * 0.12 - (C.low ?? 0) * 0.2), w.dense, w.rain), to = WEATHER_LOOK[S.weather], moving = S.k < 1 ? to : S.omen > 0.002 ? next ?? S.next : null; if (next) S.next = next;
  fill(u.uSkyA, S.k < 1 ? S.from : to); fill(u.uSkyB, moving ?? to); const f = M.frontFrom, fl = Math.hypot(...f), dist = S.k < 1 ? mix(S.start, GONE, ease(S.k)) : mix(FAR, NEAR, S.omen); u.uFrontSky.value.set(f[0] / fl, f[1] / fl, dist, moving ? 1 : 0); u.uTop.value = Math.max(S.k < 1 ? S.from.top : to.top, moving?.top ?? 0);
  G.uCover.value = clamp(W.cover + (C.cover ?? 0)); u.uCover.value = G.uCover.value; u.uDense.value = W.dense; u.uLow.value = W.low; u.uVeil.value = clamp(W.veil + (C.veil ?? 0)); u.uAurora.value = M.aurora * (1 - smooth(-10, -3, e)) * (1 - W.low * 0.7); u.uFar.value = 26000 / (0.75 + 0.25 * W.haze);
  // Le réseau tient la ville allumée ; éteint, il rend les étoiles.
  const gens = g?.gens ?? [], alive = gens.length ? gens.filter(o => o.hp > 0).length / gens.length : 1; S.alive = now ? alive : (S.alive ?? 1) + (alive - (S.alive ?? 1)) * Math.min(1, dt * 0.6); const dim = Math.max(lampsOf(e), (1 - W.sun) * 0.55 * G.uCover.value); G.uLamps.value = clamp(dim) * (0.15 + 0.85 * S.alive);
  u.uCity.value = 0.34 * M.city * S.alive * (0.06 + 0.94 * night); u.uMilky.value = clamp((1 - S.alive) + (1 - Math.min(1, M.city)) * 0.8); if (M.cityColor) u.uCityColor.value.fromArray(M.cityColor); else u.uCityColor.value.set(0.3, 0.16, 0.12);
  const a = act(map); u.uGenesis.value = (0.02 + S.day * 0.006 + a * 0.03) * M.genesis * (0.25 + 0.75 * night); u.uGenesisSize.value = 0.35 + a * 0.2;
  u.uRoom.value = M.room ? M.room.close ?? 1 : 0; if (M.room) { u.uRoomUp.value.fromArray(M.room.up); u.uRoomSide.value.fromArray(M.room.side); } const lit = lum(P.horizon); sky.floor.material.color.setRGB(...(M.floor ?? [0.0035, 0.0035, 0.005]).map(v => v * (1 + lit * 3) + G.uSnow.value * (0.05 + 0.28 * lit)));
  // Front au sol : visible au loin pendant l'annonce, puis dans la rue, puis partout.
  const wk = S.k < 1 ? S.k : 0, wall = S.k < 1 ? to.wall * (1 - ease(clamp((S.k - 0.8) / 0.2))) * Math.min(1, S.k * 8 + S.sign0) : 0, far = 250 * (1 - Math.min(1, wk / 0.85)) - 25, tall = moving?.wall ?? to.wall, omen = S.k < 1 ? 0 : (moving?.wall ?? 0) * smooth(0, 0.3, S.omen), away = S.k < 1 ? far + 45 : mix(1500, 270, S.omen);
  G.uFront.value.set(f[0], f[1], far, wall * (indoor && !M.room ? 0 : 0.05)); G.uFrontTint.value.setRGB(...(moving ?? W).wallTint.map((v, i) => v * (0.07 + 0.95 * lit) + P.light.color[i] * P.light.force * 0.012)); u.uWall.value = clamp(Math.max(wall * 1.6, omen * 1.3)); u.uWallTop.value = Math.sin(Math.atan2(26 + 40 * tall, Math.max(8, away))); u.uWallColor.value.set(G.uFrontTint.value.r, G.uFrontTint.value.g, G.uFrontTint.value.b); u.uWallDir.value.set(f[0] / fl, f[1] / fl); u.uCurtain.value = Math.max(W.curtain, (moving?.curtain ?? 0) * S.omen * 0.55);
  // Lumières. La force ne descend jamais sous 0,55 avant la météo : la horde reste lisible à toute heure.
  const key = P.light, sunC = mix3(key.color, W.tint.map(v => v / Math.max(...W.tint)), W.mix * 0.6), power = key.force * (0.13 + 0.87 * W.sun); G.uSunDir.value.copy(S.dir); u.uSun.value.copy(S.dir); u.uSunColor.value.set(...sunC).multiplyScalar(power); G.uSunTrue.value.fromArray(H.sun.dir); G.uMoonDir.value.fromArray(H.moon.dir); G.uHour.value = H.hour; G.uNight.value = night;
  S.sun = 2.1 * power * M.light; app.sun.color.setRGB(...sunC); if (M.sunColor) { app.sun.color.setRGB(...M.sunColor); S.sun = 2.1 * W.sun * M.light; } G.uSunCol.value.copy(app.sun.color).multiplyScalar(S.sun); S.light = { dir: S.dir, color: sunC, force: power, moonlit: key.moonlit }; if (app.sun.shadow) app.sun.shadow.intensity = S.shade * (0.45 + 0.55 * W.sun) * (key.moonlit ? 0.85 : 1);
  app.fill.color.setRGB(P.zenith[0] * 3 + 0.3, P.zenith[1] * 3 + 0.32, P.zenith[2] * 2.4 + 0.42); if (M.fillColor) app.fill.color.setRGB(...M.fillColor); S.fill = 1.15 * M.fill * (0.8 + 0.3 * night); 
  // Une rue bordée de tours est à l'ombre même à midi : le jour doit venir du ciel, pas seulement du soleil. Quand la lumière globale s'en charge, on ne compte pas le ciel deux fois.
  const alone = gi.cfg?.probes ? 0 : 1, day = smooth(-3, 20, e) * (M.room ? 0 : indoor ? 0.35 : 1) * (0.6 + 0.4 * W.sun), up = mix3(P.zenith, P.horizon, 0.45), most = Math.max(...up); if (app.ambient) { app.ambient.color.setRGB(...mix3([0.35, 0.43, 0.8], up.map(v => 0.25 + 0.6 * v / most), M.room ? 0 : day)); app.ambient.intensity = 0.55 * (1 + (0.3 + 2.3 * alone) * day) * M.ambient * (1 + G.uSnow.value * 0.7) * (1.1 - 0.15 * night) * (1.25 - 0.25 * W.sun); }
  const h = P.horizon, z = P.zenith; app.baseTint ??= new T.Color(); app.baseTint.setRGB(...h.map((v, i) => v * 0.3 + z[i] * 0.42 + W.tint[i] * W.mix * lumi * 0.22)); if (M.fogColor) app.baseTint.lerp(new T.Color(...M.fogColor), M.fogMix ?? 1);
  G.uFogTint.value.copy(app.baseTint); G.uFogSun.value.setRGB(...sunC.map(v => v * power * 0.3 * (M.fogSun ?? 1) * (0.55 + 0.45 * smooth(50, 8, S.dir.y * 57)))); G.uFogTop.value = M.fogTop; G.uFog.value = W.fog * M.fog * (app.options.clear ? 0.5 : 1) * (gi.cfg?.volume ? 0.6 : 1); /* l'air en volume de la lumière globale ajoute déjà le sien */ G.uBank.value = W.bank * soft; G.uCloud.value = indoor ? 0 : W.shade * (1 - W.low * 0.5);
  G.uAirMix.value = (indoor || M.room ? 0 : 0.85) * (M.fogColor ? 1 - 0.6 * (M.fogMix ?? 1) : 1) * (1 - W.mix * 0.4);
  // Air du lointain : plus chargé par temps voilé, allégé avec l'option « effets météo réduits ».
  G.uAirFar.value = indoor || M.room ? 0 : 0.0021 * (0.75 + 0.25 * Math.min(W.haze, 3)) * (M.air ?? 1) * (app.options.clear ? 0.5 : 1);
  const hz = Math.max(0, G.uFog.value - 0.011) * 9 * (M.room ? 0 : 1), hc = G.uFogTint.value, hs = G.uFogSun.value; u.uHaze.value.set(hc.r * 1.08 + hs.r * 0.06, hc.g * 1.08 + hs.g * 0.06, hc.b * 1.08 + hs.b * 0.06, hz);
  // Ce qui tombe, et où.
  G.uRain.value = W.rain * (app.options.clear ? 0.35 : 1); G.uSnowFall.value = W.snow * soft; G.uAshFall.value = W.ash * soft; G.uSandFall.value = W.sand * soft; G.uEmber.value = W.ember * soft; if (now) for (const k of ['uWet', 'uSnow', 'uAsh', 'uSand']) G[k].value = memory(W)[k];
  const roofs = M.shelter?.length ? M.shelter : indoor ? [[-500, -500, 500, 500, 500]] : []; for (let i = 0; i < 3; i++) { const r = roofs[i]; if (r) G.uRoof.value[i].set(r[0], r[1], r[2], r[3]); else G.uRoof.value[i].set(1e4, 1e4, 1e4, 1e4); G.uRoofY.value.setComponent(i, r?.[4] ?? 0); }
  if (now || S.roofOf !== M.shelter || S.roofWorld !== app.world) S.eaves = (S.roofOf = M.shelter, S.roofWorld = app.world, indoor) && !M.eaves ? [] : [...(M.eaves ?? EAVES[map] ?? []), ...(M.shelter ?? []).filter(r => r[4] < 40 && r[2] - r[0] < 200).flatMap(([x0, z0, x1, z1, y]) => [[x0, z0, x1, z0, y], [x0, z1, x1, z1, y], [x0, z0, x0, z1, y], [x1, z0, x1, z1, y]])].slice(0, 8);
  app.air = { cover: W.cover, dense: W.dense, wet: W.wet, rain: indoor ? W.rain * 0.45 : W.rain, fog: W.fog, storm: W.storm * M.wind, bolts: W.bolts, dull: W.sun, snow: W.snow, sand: W.sand, ash: W.ash, hail: W.hail, weather: S.weather, hour: H.hour, night, indoor }; app.rays = W.rays * (M.rays ?? 1) * (0.35 + 0.65 * smooth(38, 6, Math.asin(clamp(S.dir.y, -1, 1)) * 57.3));
  // Exposition : l'œil s'ouvre un peu la nuit, se ferme un peu à midi. Plage étroite, jamais d'éblouissement. Avec la lumière globale, l'image finale mesure déjà la scène et l'ouvre jusqu'à 1,3 : on lui laisse cette marge.
  const L = M.look; G.uExposure.value = (L.exposure ?? 1.12) * mix(1, 1.12, night) * (alone ? 1 : mix(0.86, 0.7, night)); const gr = app.post?.grade?.uniforms; if (gr?.uShadowTint) { gr.uShadowTint.value.set(...(L.shadow ?? [0.93, 0.98, 1.1])); gr.uLightTint.value.set(...(L.light ?? [1.05, 1, 0.95])); gr.uSat.value = (L.sat ?? 1.12) * (1 - W.blow * 0.12); gr.uExposure.value = G.uExposure.value; }
  beamsOf(app, M, W, P, S, e);
  S.map = M; S.look = P; S.sunUp = e; app.scene.environmentIntensity = 1.15 * M.env * (1 + 0.6 * day * alone);
  if (now) { sky.render(true, true); app.scene.environment = sky.environment(); sky.sense(true); share(app, 1); G.uCloudMap.value = sky.clouds.shadow(S.dir, G.uCloudXf.value, G.uCloud.value, true); }
}
const memory = W => ({ uWet: W.wet, uSnow: W.snow > 0 ? Math.min(1, W.snow * 1.3) : 0, uAsh: W.ash > 0 ? 0.75 : 0, uSand: W.sand > 0 ? 0.8 : 0 });
// Harmoniques et anneau d'air : la relecture arrive par à-coups, on la rejoint en douceur.
function share(app, k) { const { sh, ring } = app.sky; if (!sh) return; for (let i = 0; i < 9; i++) G.uSH.value[i].lerp(V.set(...sh[i]), k); for (let i = 0; i < 5; i++) G.uAirRing.value[i].lerp(V.set(...ring[i]).multiplyScalar(0.62), k); }
const V = new T.Vector3();
// Faisceaux du lieu. sky.shafts = [{ from: [x, y, z], to: [x, y, z], r0, r, power, color, when }], huit au plus.
//   when : 'low' (astre bas : aube et crépuscule), 'astre' (soleil ou lune, à toute heure) ; absent : lampe du décor, toujours. side ±1 : seulement si l'astre est de ce côté. color absente : celle de l'astre. soft : part du faisceau où il naît en douceur.
export function beamsOf(app, M, W, P, S, e) {
  const list = M.shafts ?? [], key = P.light, top = Math.max(...key.color, 1e-3), low = smooth(-7, 1, e) * smooth(38, 14, e), air = (0.35 + 0.8 * W.rays) * (app.options?.clear ? 0.6 : 1) * (1 - 0.6 * W.rain); let n = 0;
  for (const s of list) {
    let k = (s.power ?? 1) * air; if (s.when) k *= 0.35 + 0.65 * W.sun; if (s.when === 'low') k *= low; if (s.side) k *= smooth(-0.12, 0.12, S.dir.x * s.side); if (k < 0.004 || n >= 8) continue;
    G.uRayA.value[n].set(...s.from, s.r0 ?? 0.6); G.uRayB.value[n].set(...s.to, s.r ?? 2); const c = s.color ? C.set(s.color) : C.setRGB(...key.color.map(v => v / top)); G.uRayC.value[n].set(c.r * k, c.g * k, c.b * k, s.soft ?? 0.04); n++;
  }
  G.uRays.value = n;
}
const C = new T.Color();

// Lampadaires et enseignes blanches : éteints le jour, allumés au crépuscule. Une carte qui règle elle-même ses lampes garde la main.
const near = o => { const e = o.matrixWorld.elements; return lit(e[12], e[13], e[14]); };
function lamps(app) {
  const w = app.world, k = 0.1 + 0.9 * G.uLamps.value; if (!w || w.lampLevel === k) return; w.lampLevel = k; if (app.climate.map.indoor) return; for (const n of ['warm', 'cold']) { const m = w.M?.[n]; if (m?.color) { m.userData.full ??= m.color.clone(); m.color.copy(m.userData.full).multiplyScalar(k); } } for (const l of Array.isArray(w.points) ? w.points : []) if (l.userData?.full) l.intensity = l.userData.full * k * near(l); for (const c of Array.isArray(w.cones) ? w.cones : []) if (c.userData?.on) c.userData.on.value = k * near(c);
}

// Un éclair : distance vraie de 0,25 à 3 km, lumière immédiate, son retardé de 340 m par seconde.
function flashAt(app, x, z, km, { cloud = false, ground = 0 } = {}) {
  const S = app.climate, { options, sky } = app, b = S.bolts ??= new Bolts(app.scene), dir = Math.atan2(x - (app.carrier?.position.x ?? 0), -(z - (app.carrier?.position.z ?? 0))); b.strike(x, z, { cloud, ground }); if (app.fx?.hidden && !app.fx.hidden.includes(b.mesh)) app.fx.hidden.push(b.mesh);
  app.flash = Math.max(app.flash, (options.calm ? 0.25 : 1) * mix(1, 0.55, clamp(km / 3))); S.again = options.calm ? 0 : 0.36; const r = 2200 + km * 1500; sky.uniforms.uBolt.value.set(Math.sin(dir) * r, 1500 + Math.random() * 900, -Math.cos(dir) * r); (S.thunder ??= []).push({ t: km / 0.34, x: Math.sin(dir) * 20, far: km });
}
export function strikeBolt(app, x, z) { if (app.climate) flashAt(app, x, z, 0.03, { ground: 0 }); }

export function stepAtmosphere(app, dt, step) {
  const { options, sky } = app, S = app.climate, t = app.time, g = app.game, u = sky.uniforms; if (!S) return;
  // À la boutique, on voit déjà venir le ciel du lendemain, sans qu'il arrive.
  if (g?.phase === 'shop' && g.nextWeather && g.day < g.lastDay && WEATHER_LOOK[g.nextWeather] && S.weather !== g.nextWeather) { begin(S, g.nextWeather); S.cap = 0.34; }
  if (S.k < S.cap) S.k = Math.min(S.cap, S.k + step / (S.quick || WEATHER_LOOK[S.weather].seconds)); if (S.burst) S.burst = S.burst < 0.02 ? 0 : S.burst * Math.exp(-step / 2.2); 
  S.last = g?.phase === 'victory' ? Math.min(1, (S.last ?? 0) + step / 1.8) : 0;
  // La composition (air, palettes, front) coûte environ une milliseconde de calcul : vingt fois par seconde suffisent, tout y est lent.
  const rainBefore = S.now?.rain ?? 0; if ((S.since = (S.since ?? 1) + step) >= 0.05) { compose(app, S.since, false); S.since = 0; }
  const M = S.map, W = S.now, indoor = !!M.indoor, soft = options.clear ? 0.5 : 1;
  // Mémoire : l'eau monte en quinze secondes et met des jours à partir, plus vite au soleil et au vent ; la neige et la cendre s'entassent, puis fondent ou se lavent.
  const dry = 1 + 1.6 * clamp(S.light.force / 3) * W.sun + W.storm * 0.4, goal = memory(W), pace = { uWet: [15, 170 / dry], uSnow: [45, 110], uAsh: [50, 260], uSand: [40, 300] }, wash = 1 + W.rain * 6;
  for (const k of Object.keys(pace)) { const v = G[k], up = goal[k] > v.value; v.value += (goal[k] - v.value) * Math.min(1, step * (S.pace ?? 1) / pace[k][up ? 0 : 1] * (up || k === 'uWet' ? 1 : wash)); if (v.value < 0.002) v.value = 0; }
  if (goal.uSnow < G.uSnow.value) G.uWet.value = Math.min(1, G.uWet.value + step * G.uSnow.value * 0.02);
  G.uDamage.value += (wearOf(g) - G.uDamage.value) * Math.min(1, (step || 0) * 0.8); if (g?.phase === 'construction') G.uDamage.value = wearOf(g);
  // Un seul vent, celui des fumées (app.fx.wind) : pluie, neige, nuages, brume et tissus le suivent.
  const wind = (app.fx?.wind ?? 0.6) * M.wind, gust = clamp((Math.sin(t * 0.9) + Math.sin(t * 2.3 + 1) * 0.5) * 0.5 + 0.3); G.uWind.value.set(wind, wind * 0.3 + W.blow * 0.5, gust); G.uCloudOff.value.x += step * wind * 0.007; G.uCloudOff.value.y += step * wind * 0.004; if (G.uCloudOff.value.x > 400) G.uCloudOff.value.set(0, 0);
  // Les nuages avancent plus vite que nature (45 m/s par temps calme), comme l'heure : on les voit glisser. La nuit qui défile à la boutique les presse encore.
  const rush = 1 + (g?.phase === 'shop' ? 2.5 : 0), D = u.uDrift.value; D.x -= step * (26 + wind * 30) * rush; D.y -= step * (12 + wind * 9) * rush; u.uShear.value.set(0.16 + wind * 0.10, 0.06 + wind * 0.03); G.uTime.value = t % 3600; u.uTime.value = t % 3600;
  // Éclairs : jamais plus de deux coups par seconde. Un sur trois reste dans le nuage.
  if (W.bolts > 0.5 && (app.bolt -= step) < 0) { app.bolt = 4.5 + Math.random() * 9; const km = 0.25 + Math.random() ** 1.6 * 2.6, a = (Math.random() - 0.5) * 1.25, r = 120 + Math.min(1, km / 2.2) * 230, c = app.carrier?.position ?? { x: 0, z: 0 }; if (app.scene) flashAt(app, c.x + Math.sin(a) * r, c.z - Math.cos(a) * r, km, { cloud: Math.random() < 0.34 }); }
  if (S.again > 0 && (S.again -= step) <= 0) app.flash = Math.max(app.flash, 0.5); if (S.thunder?.length) { for (const o of S.thunder) if ((o.t -= step) <= 0) app.sound?.play('thunder', o.x, o.far); S.thunder = S.thunder.filter(o => o.t > 0); }
  app.flash *= Math.exp(-step * (app.flash > 0.4 ? 9 : 3.5)); const fl = app.flash * (options.calm ? 0.6 : 1); G.uFlashLight.value = fl; S.belly = Math.max(0, (S.belly ?? 0) - step * 2.2); if (app.cloudGlow) { const o = app.cloudGlow; app.cloudGlow = null; S.belly = (options.calm ? 0.3 : 1.25) * o.k; const d = Math.hypot(o.x, o.z) || 1; u.uBolt.value.set(o.x / d * 3400, 980, o.z / d * 3400); } u.uFlash.value = Math.max(fl, S.belly); S.bolts?.update(step, fl, options.calm);
  // Arc-en-ciel : une averse sur trois, si le soleil perce, à moins de 42° de haut. Il se tient à l'opposé du soleil : dans le dos de la caméra sur une rue droite, en face sur les voies circulaires.
  if (rainBefore > 0.3 && W.rain <= 0.3 && !S.bow) S.bow = Math.random() < 0.34 ? 80 : -1; if (W.rain > 0.6) S.bow = 0; if (S.bow > 0) S.bow = Math.max(-1, S.bow - step); const arc = options.rainbow ?? (S.bow > 0 ? smooth(0, 12, S.bow) * smooth(80, 70, S.bow) : 0); u.uRainbow.value = arc * smooth(1, 6, S.sunUp) * smooth(44, 36, S.sunUp) * 1.1;
  // Étoile filante : rare, une demi-seconde.
  if (G.uNight.value > 0.7 && (S.wish = (S.wish ?? 14) - step) < 0) { S.wish = 25 + Math.random() * 45; const a = (Math.random() - 0.5) * 1.3, e = 0.22 + Math.random() * 0.4, b = a + (Math.random() - 0.5) * 0.5, p = (a, e) => [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)]; u.uMeteor.value.set(...p(a, e), 0.6 + Math.random() * 0.6); u.uMeteorB.value.set(...p(b, e - 0.12 - Math.random() * 0.1), 0); } if (u.uMeteor.value.w > 0) { u.uMeteorB.value.w += step * 2.1; if (u.uMeteorB.value.w > 1.45) u.uMeteor.value.w = 0; }
  // Reflets et ambiance : une petite étape par image, sans à-coup. Relecture du ciel deux fois par seconde.
  if (!(u.uRoom.value > 0.999 && S.wasRoom)) { const env = sky.breathe(); if (env) app.scene.environment = env; } S.wasRoom = u.uRoom.value > 0.999; if ((S.wait -= dt) <= 0) { S.wait = 0.5; sky.sense(); } share(app, Math.min(1, dt * 1.6)); G.uCloudMap.value = sky.clouds.shadow(S.dir, G.uCloudXf.value, G.uCloud.value); lamps(app);
  // Le soleil et la lumière d'appoint suivent la plateforme : ombres nettes partout, même sur un long quai. Hauteur minimale 14° : ombres longues, jamais infinies.
  const c = app.carrier?.position ?? { x: 0, y: 0, z: 0 }, yaw = app.carrier?.rotation.y ?? 0, r = M.shadow, px = c.x - Math.sin(yaw) * 10, pz = c.z - Math.cos(yaw) * 10, texel = r * 2 / app.sun.shadow.mapSize.x * 8, sx = Math.round(px / texel) * texel, sz = Math.round(pz / texel) * texel, d = S.dir, y = Math.max(d.y, 0.245);
  const cam = app.sun.shadow.camera; if (cam.right !== r) { cam.left = -r; cam.right = r; cam.top = r; cam.bottom = -r; cam.updateProjectionMatrix(); }
  app.sun.shadow.normalBias = 0.05 + 0.07 * smooth(0.6, 0.25, y); app.sun.target.position.set(sx, c.y, sz); app.sun.position.set(sx + d.x * 70, c.y + y * 70, sz + d.z * 70); app.sun.intensity = S.sun + fl * 5 * (M.flash ?? 1); app.fill.position.set(c.x - 6 * Math.cos(yaw) + 12 * Math.sin(yaw), c.y + 9, c.z + 6 * Math.sin(yaw) + 12 * Math.cos(yaw)); app.fill.target.position.set(c.x, c.y, c.z); app.fill.target.updateMatrixWorld(); app.sun.target.updateMatrixWorld(); app.fill.intensity = S.fill + fl * 1.6;
  // La plus vive des deux lampes de tir éclaire la brume.
  const lamp = [app.fx?.boom, app.fx?.light].filter(Boolean).sort((a, b) => b.intensity - a.intensity)[0]; if (lamp && lamp.intensity > 2) { G.uGlowPos.value.set(lamp.position.x, lamp.position.y, lamp.position.z, 1); G.uGlowCol.value.copy(lamp.color).multiplyScalar(Math.min(lamp.intensity, 260) * 0.012); } else G.uGlowCol.value.setRGB(0, 0, 0);
  // Précipitations.
  if (app.camera && app.scene) {
    const p = app.precip ??= new Precipitation(app.scene, Math.min(2, app.quality ?? 0)); if (app.fx?.rain?.parent) app.fx.rain.removeFromParent(); if (app.fx?.hidden && !app.fx.hidden.includes(p.rain)) app.fx.hidden.push(...p.meshes);
    p.light.value.setRGB(G.uFogTint.value.r * 1.3 + G.uFogSun.value.r * 0.35 + 0.05, G.uFogTint.value.g * 1.3 + G.uFogSun.value.g * 0.35 + 0.055, G.uFogTint.value.b * 1.3 + G.uFogSun.value.b * 0.35 + 0.07).multiplyScalar(1 + fl * 1.5); p.dust.value = W.dust * (options.clear ? 0 : 1) + (M.dust ?? 0); p.blow.value = W.blow; p.bare.value = S.last ?? 0; p.ground.value = M.ground;
    // La rue fume quand le soleil revient sur le sol mouillé ; les nappes de brume rampent par temps de brouillard.
    p.hail.value = indoor ? 0 : W.hail * soft * smooth(0.35, 0.9, gust); p.mist.value = Math.max(W.bank, indoor ? 0 : 0.4 * smooth(0.3, 0.8, G.uWet.value) * (1 - W.rain) * clamp(S.light.force / 2.2) * W.sun) * soft; p.drip.value = indoor && !M.eaves ? 0 : Math.max(W.rain, smooth(0.35, 0.85, G.uWet.value) * 0.45); p.edges(S.eaves); p.update(step, app.camera.getWorldDirection(S.gaze ??= new T.Vector3()));
  }
  // Gouttes et buée sur l'objectif : elles restent quelques secondes après la pluie.
  const gr = app.post?.grade?.uniforms; if (gr) { const on = options.lens === false || options.clear || indoor ? 0 : 1, to = W.lens * on, q = Math.min(1, dt * (to > gr.uLens.value ? 0.6 : 0.12)); gr.uLens.value += (to - gr.uLens.value) * q; if (gr.uFrost) gr.uFrost.value += (W.frost * on - gr.uFrost.value) * Math.min(1, dt * 0.6); }
}
