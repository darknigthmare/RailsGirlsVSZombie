// Planches d'atelier des machines et des effets. studio.html?kind=fx&set=guns&ids=W001,W002&heat=0.9
import * as T from 'three';
import { Gun, Drones, DRONE_MODELS } from '../render/machines.js';

const SETS = {
  guns({ scene, q, ids, time }) {
    const cols = Number(q.get('cols') ?? 3), rows = Math.ceil(ids.length / cols), all = ids.map((v, i) => { const [id, pattern, evo] = v.split(':'), g = new Gun(id, { paint: pattern ? { pattern, ...(q.get('base') && { base: '#' + q.get('base') }), ...(q.get('accent') && { accent: '#' + q.get('accent') }) } : undefined, evolution: evo }), h = new T.Group(); h.position.set((i % cols - (cols - 1) / 2) * 2.35, 1.1 + (rows - 1 - Math.floor(i / cols)) * 1.25, 0); h.rotation.set(0.32, Number(q.get('yaw') ?? 1.05), 0, 'XYZ'); h.add(g.g); g.g.position.z = 0.6; scene.add(h); g.off = h; const b = new T.Group(); h.add(b); b.position.z = 0.75; b.add(g.g); return g; });
    const fire = q.get('state') === 'fire'; let c = 0; return { width: cols * 2.35, high: rows * 1.25 + 0.6, place: cam => { const d = Math.max((rows * 1.25 + 0.5) / 2 / 0.315, cols * 2.35 / 2 / 0.315 / cam.aspect); cam.position.set(0, 1.1 + (rows - 1) * 0.625 + 0.1, d); cam.lookAt(0, 1.1 + (rows - 1) * 0.625, 0); }, tick: (dt, t) => { c -= dt; for (const g of all) { if (fire && c < 0) g.shoot(); g.update(dt, t, { firing: fire, heat: Number(q.get('heat') ?? 0), form: Number(q.get('form') ?? 0), reload: Number(q.get('reload') ?? 0) }); } if (c < 0) c = 0.3; } };
  },
  drones({ scene, fx }) { const kinds = Object.keys(DRONE_MODELS), d = new Drones(scene, fx), list = kinds.map((kind, i) => ({ uid: i, kind, x: (i % 5 - 2) * 0.95, y: 1.7 - Math.floor(i / 5) * 0.8, z: 0, target: { x: 3, z: 4 } })); return { width: 5, high: 2.3, tick: (dt, t) => d.update(list, dt, t) }; }
};
export async function lab(ctx) { const set = ctx.q.get('set') ?? 'guns'; return (SETS[set] ?? (await import('./fxsets.js')).SETS[set])(ctx); }
