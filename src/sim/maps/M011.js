// Reactor Meltdown — la voie fait le tour du cœur. Produire plus que le réacteur n'encaisse finit par le faire décharger.
import { clamp } from '../core.js';
import { ring } from './common.js';
import { polar, say } from './toolsB.js';

export const POOL = { inner: 18.2, outer: 30, half: 2.5 }, WALKS = [0, 60, -60, 120, -120, 180], NOMINAL = 6;
// Degrés par seconde et par unité produite en trop. Cinq GEN01 (7,5 pour 6 admis) atteignent l'alerte en 38 s et la décharge en 51 s :
// la règle se joue donc chaque jour où l'on surproduit, même si un générateur tombe ensuite.
export const RISE = 1.3;
export const PANELS = [30, 150, -90].map(a => ({ a, ...polar(a, 16.6) }));
const near = (angle, list) => list.reduce((a, b) => { const d = v => Math.abs(((v - angle + 540) % 360) - 180); return d(b) < d(a) ? b : a; });
const panel = (s, i) => ({ id: 'rods' + i, kind: 'rods', index: i, x: PANELS[i].x, y: 1.5, z: PANELS[i].z, r: 0.75, hp: 60, label: 'Barres de contrôle', drawn: true, on: () => {
  const o = s.site; o.heat = Math.max(0, o.heat - 60); o.cool = 12; o.rods = 1; say(s, 'rods', 'Barres insérées', { x: PANELS[i].x, z: PANELS[i].z });
} });
export const output = s => s.gens.reduce((n, g) => n + (g.hp > 0 && !g.off ? s.genCharge(g) : 0), 0);

export default {
  tracks: [ring(7)],
  slots: [...WALKS.map(a => polar(a, 14)), ...[30, -30, 90].map(a => polar(a, 12.2))],
  bounds: { x: 34, near: 34, far: -34 },
  // Les passerelles s'ouvrent peu à peu : trois devant, puis les flancs, puis partout.
  mouth(random, day) { const n = day < 2 ? 1 : day < 3 ? 3 : day < 5 ? 5 : 6, a = WALKS[Math.floor(random() * n)], p = polar(a + (random() - 0.5) * 7, 37 + random() * 2.5); return p; },
  props(s) { s.site = { heat: 0, output: 0, nominal: NOMINAL, cool: 0, rods: 0, surge: 0 }; return PANELS.map((_, i) => panel(s, i)); },
  start(s) { s.site.heat = Math.min(s.site.heat, 30); s.site.cool = 0; },
  end(s) { s.site.heat = 0; },
  step(s, dt) {
    const o = s.site; o.output = output(s); o.rods = Math.max(0, o.rods - dt / 6); o.surge = Math.max(0, o.surge - dt * 0.8);
    if (o.cool > 0 && (o.cool -= dt) <= 0) PANELS.forEach((_, i) => { if (!s.props.some(p => p.id === 'rods' + i)) s.addProp(panel(s, i)); });
    const extra = o.output - NOMINAL; o.heat = clamp(o.heat + (extra > 0 ? Math.min(5, extra * RISE) : -2) * (o.rods > 0 ? 0 : 1) * dt, 0, 100);
    if (o.heat >= 75 && !o.warned) { o.warned = true; say(s, 'heat', 'Réacteur en surcharge : abaissez les barres'); } if (o.heat < 60) o.warned = false;
    if (o.heat >= 100 && !o.firing) {
      const g = s.gens.filter(v => v.hp > 0 && !v.off).sort((a, b) => s.genCharge(b) - s.genCharge(a) || a.slot - b.slot)[0]; if (!g) return;
      o.firing = true; say(s, 'surge', 'Décharge imminente', { x: g.x, z: g.z });
      s.telegraph({ kind: 'surge', x: g.x, z: g.z, r: 4.5, seconds: 2.5, run: () => {
        o.firing = false; if (o.heat < 60) return; o.heat = 45; o.surge = 1; o.at = { x: g.x, z: g.z }; s.emit('explosion', { x: g.x, y: 1.4, z: g.z, r: 4.5, element: 'Électricité', kind: 'surge' });
        if (g.hp > 0) { s.hurtGen(g, g.max * 0.22, o); s.disableGen(g, 8); } for (const f of s.inRadius(g.x, g.z, 4.5)) s.damage(f, 'torso', 1, { x: f.x, y: 1, z: f.z }, {
          x: 0, y: 1, z: 0 }, 12, { damage: 60, source: 'map', element: 'Électricité', area: true });
      } });
    }
    // Au-dessus de la piscine, on ne marche que sur les passerelles.
    for (const f of s.foes) {
      if (f.boss || f.y > 0.5) continue; const r = Math.hypot(f.x, f.z); if (r < POOL.inner || r > POOL.outer) continue;
      const a = near(Math.atan2(f.x, -f.z) * 180 / Math.PI, WALKS) * Math.PI / 180, dx = Math.sin(a), dz = -Math.cos(a), along = f.x * dx + f.z * dz,
        across = clamp(f.x * -dz + f.z * dx, -POOL.half + f.r, POOL.half - f.r); f.x = dx * along - dz * across; f.z = dz * along + dx * across;
    }
  }
};
