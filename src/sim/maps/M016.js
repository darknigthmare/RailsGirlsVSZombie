// Blackwood Forest — la brume avale les sons et les silhouettes. Un bûcher la repousse. Les lucioles violettes se posent là où la horde va sortir.
import { after, near, places, prop, restore, say, stepLater, walks } from './toolsC.js';

export const R = 24, HALF = 0.6, PYRES = [[-8.5, -18.5], [8, -20.5], [0.5, -27.5]], MOUTHS = [[0, -38], [-19, -30], [20, -31]];
export const ridge = u => 1.7 + 1.05 * Math.sin(u * 0.23 + 0.6) + 0.35 * Math.sin(u * 0.61);
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// Ruisseau : ligne médiane en z.
export const stream = x => -23.5 + 2.2 * Math.sin(x * 0.17 + 0.5) + x * 0.09;
// Relief partagé avec le décor : clairière plate, crête sous la voie, versants autour, lit du ruisseau.
export function height(x, z) {
  const d = Math.hypot(x, z - R), a = Math.atan2(x, R - z), u = Math.max(-HALF * R - 3, Math.min(HALF * R + 3, a * R)), on = 1 - smooth(1.6, 6.2, Math.abs(d - R)), back = smooth(R, R - 7, d), side = smooth(13, 27, Math.abs(x)), far = smooth(-29, -47, z);
  const s = Math.abs(z - stream(x)), vale = 0.12 + 0.88 * smooth(2.2, 9, s); let h = (ridge(u) - 0.04) * Math.max(on, back) + back * 0.9; h += vale * (side * (3.6 + 1.6 * Math.sin(z * 0.21) + 1.1 * Math.sin(x * 0.4 + z * 0.13)) + far * (2.6 + 1.3 * Math.sin(x * 0.17))) * (1 - Math.max(on, back));
  return h - (1 - smooth(0.7, 2.9, s)) * 0.85 * (1 - Math.max(on, back));
}
const pyre = i => prop('pyre' + i, 'pyre', PYRES[i][0], 0.95, PYRES[i][1], 1, 90, 'Bûcher résineux', s => {
  const o = s.site, [x, z] = PYRES[i]; o.pyres[i] = 15; o.clear = 17; say(s, 'burn', 'La clairière brûle : la brume recule', { x, z }); s.zone({ kind: 'fire', x, z, r: 4.6, life: 14, dps: 46, element: 'Feu', source: 'map' });
  after(s, 30, () => restore(s, pyre(i)));
});
const veiled = (s, f) => s.site.fog > 0.4 && Math.hypot(f.x - s.pilot.x, f.z - s.pilot.z) > 17 && !s.site.pyres.some((t, i) => t > 0 && Math.hypot(f.x - PYRES[i][0], f.z - PYRES[i][1]) < 9);
export default {
  tracks: [{ min: -HALF * R, max: HALF * R, at: u => { const a = u / R; return { x: Math.sin(a) * R, y: ridge(u), z: R - Math.cos(a) * R, yaw: -a }; } }],
  spare: [{ x: 0, z: -8 }],
  slots: places([[-9.5, -9.6], [-3.4, -11.6], [3.4, -11.6], [9.5, -9.6], [-11.5, -14.8], [11.5, -14.8], [0, -16.4]]),
  bounds: { x: 17, near: -7, far: -40 }, obstacles: [{ x: -4.6, z: -20.4, r: 0.8 }, { x: 4.8, z: -26.5, r: 0.9 }, { x: -12.6, z: -24.5, r: 1.2 }, { x: 13.4, z: -16.8, r: 0.9 }],
  mouth(random, day) { const m = day < 3 ? 0 : Math.floor(random() * 3), [x, z] = MOUTHS[m], p = { x: x + (random() - 0.5) * (m ? 5 : 20), z: z + (random() - 0.5) * 3 }; return { ...p, y: height(p.x, p.z) }; },
  effects: [{ id: 'M016', stats: { damage: (s, c) => (c?.foe && c.source === 'main' && veiled(s, c.foe) ? -0.3 : 0), foeSpeed: (s, c) => (c?.foe && veiled(s, c.foe) ? 0.1 : 0) } }],
  props(s) { s.site = { later: [], fog: 0.2, fogT: 11, thick: false, clear: 0, pyres: [0, 0, 0], omen: { x: 0, z: -34 }, form: 0 }; return [0, 1, 2].map(pyre); },
  start(s) { s.site.fogT = 9; s.site.thick = false; for (const i of [0, 1, 2]) if (s.site.pyres[i] <= 0 && !s.site.later.length) restore(s, pyre(i)); },
  step(s, dt) {
    const o = s.site; stepLater(s); o.pyres = o.pyres.map(t => Math.max(0, t - dt)); o.clear = Math.max(0, o.clear - dt);
    if ((o.fogT -= dt) <= 0) { o.thick = !o.thick; o.fogT = o.thick ? 12 : 15; if (o.thick && !o.clear) say(s, 'fog', 'La forêt se tait', { x: 0, z: -24 }); }
    o.fog = near(o.fog, o.clear > 0 ? 0 : o.thick ? 1 : 0.25, dt * 0.35);
    // Le mixage lit cette valeur : à 1, les pas et les cris de la horde sont étouffés et renvoyés du mauvais côté.
    s.muffle = o.fog > 0.4 ? o.fog : 0; if (s.muffle && (o.echo = (o.echo ?? 3) - dt) <= 0) { o.echo = 3.4; const f = s.foes[Math.floor(s.combatRandom() * s.foes.length)]; if (f) say(s, 'echo', '', { x: -f.x, z: f.z, false: true }); }
    const next = s.queue[0]; if (next) { o.omen.x = near(o.omen.x, next.x, dt * 9); o.omen.z = near(o.omen.z, next.z + 3, dt * 9); } o.form = near(o.form, s.phase === 'boss' || s.foes.some(f => f.tags.includes('Élites')) ? 1 : 0, dt * 0.4);
    // Suivre la pente : on ajoute le dénivelé parcouru, sans toucher à l'altitude propre d'un volant.
    for (const f of s.foes) { if (f.boss) continue; const h = height(f.x, f.z), base = Math.max(0, h); f.land ??= Math.max(0, height(f.x, f.z)); f.y = Math.max(0, (f.y ?? 0) + base - f.land); f.land = base; if (f.y < 0.02) f.y = 0; }
  },
  end(s) { s.muffle = 0; }
};
