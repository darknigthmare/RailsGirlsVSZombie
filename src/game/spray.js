// Projections continues et pas : ce que le vent, l'eau, la vapeur, la neige et le feu lancent sans qu'on tire. Que de l'image : ni règle, ni dégât, ni score.
// stepSpray(app, g, fx, step) à chaque image ; foot(app, fx, f, x, z, dx, dz, mouillé) à chaque pas ; burstOf(app, e) reçoit les événements.
import { G } from '../render/env.js';
import { LEAKS } from '../sim/maps/M010.js';
import { POOL } from '../sim/maps/M011.js';
import { jet, coat } from '../render/fx/impacts.js';

const rnd = a => (Math.random() - 0.5) * 2 * a, times = (n, f) => { for (; n > 0; n--) if (Math.random() < n) f(); };
const STEAM = [0.52, 0.56, 0.6], SNOW = [0.8, 0.87, 0.96], FIRE = [3.4, 1.15, 0.2];
// Bouches de vapeur de la raffinerie : purgeurs au pied des racks de tuyaux et joints fatigués.
const VENTS = [[-14.6, 0.3, -9, 0.6], [14, 0.4, -15, -0.6], [-16.2, 3.6, -22, 1.2], [8.6, 0.2, -12.5, 0.1], [-6.4, 0.3, -23, 0.2]];
const vapour = (fx, x, y, z, o = {}) => fx.spray.emit('mist', x, y, z, rnd(0.3) + (o.vx ?? 0), o.vy ?? 1.6, rnd(0.3) + (o.vz ?? 0), { size: (o.size ?? 0.5) * (0.7 + Math.random() * 0.6), a: o.a ?? 0.4, life: o.life ?? 2.2, color: o.color ?? STEAM, g: -0.12, drag: 1.1, w: 0.55, pr: 4 });
const ember = (fx, x, y, z, r) => fx.spray.emit('ember', x + rnd(r), y + Math.random() * 0.8, z + rnd(r), rnd(0.8), 1.8 + Math.random() * 2.2, rnd(0.8), { size: 0.035 + Math.random() * 0.04, color: FIRE, a: 1, life: 1.6 + Math.random() * 1.8, pr: 4 });

// Une carte, un souffle. n : densité (qualité × mouvement réduit × météo réduite) × secondes écoulées.
export const AMBIENT = {
  M010(app, g, fx, n) {
    LEAKS.forEach((l, i) => { const f = g?.site?.fires?.[i], r = f?.r ?? [4.6, 0, 3][i]; if (r > 0.4) times(n * Math.min(30, r * 6), () => ember(fx, l.x, 0.8, l.z, r * 0.7)); else times(n * 14, () => vapour(fx, l.x + rnd(0.5), 0.3, l.z + rnd(0.5), { vy: 2.4 })); });
    const t = app.time ?? 0; VENTS.forEach(([x, y, z, side], i) => { const puff = Math.max(0, Math.sin(t * 0.7 + i * 2.1)); times(n * (6 + 24 * puff), () => vapour(fx, x, y, z, { vx: side * (1 + puff * 2.4), vy: 1.8 + puff * 3, a: 0.34 + 0.2 * puff })); });
  },
  // La houle frappe la jetée (bord à 13,2 m) : une gerbe plus haute que le tablier, que le vent rabat dessus en gouttes, brume et flocons d'écume.
  M014(app, g, fx, n) {
    const storm = { MET05: 1.5, MET06: 0.6 }[g?.weather] ?? 1; times(n * 2 * storm, () => {
      const side = Math.random() < 0.5 ? -1 : 1, x = side * 13.5, z = -10 - Math.random() * 28, tall = (0.7 + Math.random() * 0.5) * Math.min(1.3, 0.75 + storm * 0.35), SEA = [0.82, 0.92, 0.95], send = (kind, k, up, o) => times(k * fx.busy, () => fx.spray.emit(kind, x + rnd(0.3), -0.7, z + rnd(1.5), rnd(0.9) - side * 0.8, up * tall * (0.5 + Math.random() * 0.5), rnd(0.9), { color: SEA, pr: 3, floor: 0.01, ...o, size: o.size * (0.6 + Math.random() * 0.9) }));
      for (let i = 0; i < 4; i++) fx.after(i * 0.07, () => { send('drop', 12, 11, { size: 0.07, life: 1.7, w: 0.4 }); send('sheet', 3, 9.5, { size: 0.9, a: 0.75, life: 1, floor: -99 }); send('mist', 3, 7.5, { size: 1.5, a: 0.62, life: 2.4, w: 0.8, g: 1.2 }); }); fx.after(0.2, () => send('flake', 12, 9, { size: 0.06, a: 0.85, life: 2.8, g: 4, w: 1 }));
    });
  },
  M011(app, g, fx, n) {
    const heat = app.world?.heat?.value ?? 0.3, r0 = POOL.inner + 1, r1 = POOL.outer - 1, eye = app.camera?.position; times(n * (34 + 60 * heat), () => { let a = 0, x = 0, z = 0; for (let i = 0; i < 3; i++) { a = Math.random() * 6.283; const r = r0 + Math.random() * (r1 - r0); x = Math.cos(a) * r; z = Math.sin(a) * r; if (!eye || Math.hypot(x - eye.x, z - eye.z) < 34) break; } vapour(fx, x, -0.8, z, { vy: 1.1 + heat * 1.7, size: 1.35, a: 0.42 + heat * 0.24, color: [0.6, 0.82, 1], life: 2.6 }); if (Math.random() < heat * 0.5) for (let i = 0; i < 3; i++) fx.spray.emit('drop', x + rnd(0.2), -0.75, z + rnd(0.2), rnd(0.7), 1.2 + Math.random() * 2 * heat + 0.6, rnd(0.7), { size: 0.024, color: [0.5, 0.9, 1.15], life: 0.8, floor: -0.9, pr: 4 }); });
  }
};
// Poudrerie : la neige file au ras du sol, puis se lève en panaches sur les bourrasques. Le sable et la cendre suivent la même règle, plus discrets.
function drift(app, fx, n) {
  const snow = G.uSnow.value, sand = G.uSand.value, ash = G.uAsh.value, load = Math.max(snow, sand * 0.8, ash * 0.6), wx = G.uWind.value.x, wz = G.uWind.value.y, wind = Math.hypot(wx, wz), force = Math.min(1.6, Math.max(0, load - 0.2) * (wind - 0.35)); if (force <= 0.02 || !app.camera) return;
  const color = snow >= sand && snow >= ash ? SNOW : sand > ash ? [0.5, 0.37, 0.23] : [0.2, 0.19, 0.19], e = app.camera.position, at = () => [e.x + rnd(17), e.z - 5 - Math.random() * 24];
  times(n * 120 * force, () => { const [x, z] = at(), y = fx.floor(x, z); if (!fx.sheltered(x, y + 0.1, z)) fx.spray.emit(snow >= ash ? (snow >= sand ? 'flake' : 'grain') : 'flake', x, y + 0.04 + Math.random() ** 3 * 0.5, z, wx * 2, 0.12 + Math.random() * 0.4, wz * 2, { size: 0.028 + Math.random() * 0.025, color, a: 0.9, life: 1.1, g: 0.5, drag: 1, w: 1.5, floor: y, pr: 4 }); });
  times(n * 46 * force, () => { const [x, z] = at(), y = fx.floor(x, z); if (!fx.sheltered(x, y + 0.1, z)) fx.spray.emit('mist', x, y + 0.12, z, wx * 2, 0.1 + 0.5 * G.uWind.value.z, wz * 2, { size: 0.55 + Math.random() * 0.5, color, a: 0.46, life: 1.6, g: -0.05, drag: 1, w: 1.5, pr: 4 }); });
}
export function stepSpray(app, g, fx, step) {
  if (!fx.spray) return; const o = app.options ?? {}, quiet = (o.motion ?? 1) < 0.5, fight = app.mode === 'fight', w = typeof innerWidth === 'number' ? innerWidth : 1, h = typeof innerHeight === 'number' ? innerHeight : 1, p = app.pointer;
  fx.sight(p ? p.x / w * 2 - 1 : 0, p ? 1 - p.y / h * 2 : 0, w / h, app.post?.volume, quiet); if (!fight) fx.aimless(); for (const s of [...(app.world?.waters ?? []), app.world?.water]) if (s) s.quiet = quiet; if (!step) return; fx.dusty = (fx.dusty ?? 0) * Math.exp(-step * 2.2); (fx.place ??= {}).game = g; fx.place.bays = app.world?.bays; fx.eye = app.camera?.position;
  const n = step * fx.busy * (o.clear ? 0.35 : 1); AMBIENT[app.mapId]?.(app, g, fx, n); drift(app, fx, n);
  // Zones et foyers de n'importe quelle carte : les braises partent avec le vent.
  for (const z of g?.zones ?? []) if (/feu|fire|burn/i.test(z.kind ?? '') || z.element === 'Feu') times(n * 3.5 * (z.r ?? 2), () => ember(fx, z.x, (z.y ?? 0) + 0.4, z.z, (z.r ?? 2) * 0.7));
}
// Un pas : ce que le pied chasse, vers l'arrière et de côté, selon ce qui couvre le sol. heavy : carrure de l'infecté.
export function foot(app, fx, f, x, z, dx, dz, puddle) {
  const e = app.camera?.position; if (!fx.spray || !e || Math.hypot(x - e.x, z - e.z) > (fx.scale < 1 ? 16 : 28)) return; const now = app.time ?? 0, S = fx.steps ??= { t: 0, n: 0 }; if (now - S.t > 0.1 || now < S.t) { S.t = now; S.n = 0; } if (++S.n > 5) return;
  const y = fx.floor(x, z, f.y ?? 0), p = { x, y: y + 0.03, z }, heavy = Math.min(1.8, 0.35 + (f.r ?? 0.4) * 0.7), d = { x: -dx * 0.5, z: -dz * 0.5 }, name = fx.surface;
  if (puddle > 0.4 || name === 'water') { jet(fx, 'water', p, d, heavy * 0.55, 3); return; } coat(fx, p, d, heavy * 0.9, '', 4); if (G.uWet.value < 0.35 && !fx.sheltered(x, y, z) && ['earth', 'sand', 'snow', 'ash', 'concrete', 'asphalt'].includes(name) && Math.max(G.uSnow.value, G.uAsh.value, G.uSand.value) < 0.25) times(fx.busy * 1.1, () => fx.spray.emit('mist', x, y + 0.05, z, d.x + rnd(0.3), 0.35, d.z + rnd(0.3), { size: 0.13 * (0.7 + heavy), a: 0.34, life: 0.9, color: name === 'sand' ? [0.44, 0.32, 0.2] : name === 'earth' ? [0.22, 0.17, 0.12] : [0.26, 0.24, 0.225], pr: 4 }));
}
// Mutations et morts lourdes : la gerbe suit le réglage de violence ; au niveau réduit, il ne reste qu'une poussière claire.
export function burstOf(app, e) {
  const { fx } = app; if (!fx?.spray) return; if (e.type === 'mutate' && e.foe) { const f = e.foe, p = { x: f.x, y: (f.y ?? 0) + (f.h ?? 1.7) * 0.6, z: f.z }; if (!fx.level) { fx.jet('pale', p, null, 0.6); return; } const y0 = fx.floor(f.x, f.z, f.y ?? 0); for (let i = 0; i < 4; i++) { const a = i * 1.571 + Math.random(); fx.gush(p, { x: Math.cos(a), z: Math.sin(a) }, 9, 0.75, [0.085, 0.012, 0.075], y0); } }
  if (e.type === 'land' && (e.foe ?? e).x !== undefined) { const f = e.foe ?? e, y = fx.floor(f.x, f.z, f.y ?? 0); jet(fx, fx.surface, { x: f.x, y: y + 0.05, z: f.z }, null, 1.6); }
}
