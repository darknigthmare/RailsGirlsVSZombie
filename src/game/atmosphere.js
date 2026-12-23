// Un seul chef d'orchestre pour le ciel, la lumière, la pluie et la brume. Personne d'autre ne lit la météo.
import * as T from 'three';
import { G } from '../render/env.js';
import { skyFor } from '../render/sky.js';

export function setSky(app, day, weather, now) {
    const s = skyFor(day), W = { MET01: [0.4, 0.75, 0.12, 0, 0.006], MET02: [0.62, 1, 0.3, 0, 0.008], MET03: [0.55, 1, 0.62, 0.32, 0.0095], MET04: [0.74, 1.3, 0.95, 1, 0.015], MET05: [0.78, 1.5, 0.9, 0.85, 0.018], MET06: [0.62, 0.8, 0.5, 0, 0.062] }[weather] ?? [0.55, 1, 0.4, 0, 0.011]; const dull = weather === 'MET01' ? 1 : weather === 'MET04' || weather === 'MET06' ? 0.5 : 0.8;
    app.air = { cover: W[0], dense: W[1], wet: W[2], rain: W[3], fog: W[4], storm: weather === 'MET05' ? 1 : 0, dull }; app.sky.set(s); app.sky.uniforms.uCover.value = W[0]; app.sky.uniforms.uDense.value = W[1]; app.sky.uniforms.uGenesis.value = 0.05 + day * 0.012;
    const dir = app.sky.uniforms.uSun.value; G.uSunDir.value.copy(dir); app.sun.position.copy(dir).multiplyScalar(70).add(new T.Vector3(0, 0, -10)); app.sun.target.position.set(0, 0, -10); if (app.sun.position.y < 17) app.sun.position.y = 17; app.sun.color.setRGB(...s.sunColor); app.sun.intensity = 2.1 * dull;
    app.fill.color.setRGB(s.zenith[0] * 4 + 0.25, s.zenith[1] * 4 + 0.27, s.zenith[2] * 3 + 0.4); app.fill.intensity = 0.75; G.uFogTint.value.setRGB(...s.horizon.map((v, i) => v * 0.3 + s.zenith[i] * 0.42)); G.uFogSun.value.setRGB(...s.sunColor.map(v => v * 0.3 * dull)); app.baseTint = G.uFogTint.value.clone();
    app.sky.render(true); app.scene.environment = app.sky.environment(); app.scene.environmentIntensity = 1.15; if (now) { G.uWet.value = app.air.wet; G.uRain.value = app.air.rain; G.uFog.value = app.air.fog; } app.rays = weather === 'MET06' ? 0.35 : 0.8 * dull;
  }

export function stepAtmosphere(app, dt, step) {
  const { air, options, sky } = app, t = app.time, q = Math.min(1, dt * 0.35), soft = options.clear ? 0.35 : 1;
  G.uTime.value = t % 3600; G.uWet.value += (air.wet - G.uWet.value) * q; G.uRain.value += (air.rain * soft - G.uRain.value) * q; G.uFog.value += (air.fog * (options.clear ? 0.5 : 1) - G.uFog.value) * q;
  if (air.storm && (app.bolt -= step) < 0) { app.bolt = 5 + Math.random() * 9; app.flash = options.calm ? 0.25 : 1; sky.uniforms.uFlashDir.value.set((Math.random() - 0.5) * 1.1, 0, -0.9); setTimeout(() => app.sound.play('thunder', (Math.random() - 0.5) * 20), 700 + Math.random() * 1400); }
  app.flash *= Math.exp(-step * (app.flash > 0.4 ? 9 : 3.5)); const fl = app.flash * (options.calm ? 1 : 0.75 + 0.25 * Math.sin(t * 60)); G.uFlashLight.value = fl; sky.uniforms.uFlash.value = fl; sky.uniforms.uTime.value = t; app.fill.intensity = 1.15 + fl * 4;
  const u = app.post.grade.uniforms; u.uLens.value += ((options.clear ? 0 : Math.max(0, air.rain - 0.3) * 1.1) - u.uLens.value) * q;
}
