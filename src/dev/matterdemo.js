// Contenu des planches de mattershot.js. Chaque vue remplit la scène et place la caméra.
import * as T from 'three';
import * as M from '../render/matter/index.js';

const add = (s, g, m, x = 0, y = 0, z = 0, ry = 0, rx = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0, 'YXZ'); o.castShadow = o.receiveShadow = true; s.scene.add(o); return o; };
const look = (s, d, y, ly = y) => { const a = s.num('yaw', 0), r = s.num('dist', d); s.camera.position.set(Math.sin(a) * r + s.num('cx', 0), s.num('cy', y), Math.cos(a) * r); s.camera.lookAt(s.num('cx', 0), s.num('ly', ly), 0); s.camera.updateMatrixWorld(); };
const floor = (s, m = M.matter('asphalt')) => { const o = add(s, new T.PlaneGeometry(40, 40), m, 0, 0, 0, 0, -Math.PI / 2); o.castShadow = false; return o; };
const label = () => {};

const VIEWS = {
  bake(s) { for (const n of s.names ?? Object.keys(M.PATTERNS)) M.layerOf(n); },
  balls(s) {
    const per = 12, list = s.names ?? M.MATTER_NAMES.slice(s.num('page', 0) * per, (s.num('page', 0) + 1) * per), n = list.length, cols = Math.min(6, n), rows = Math.ceil(n / cols), ball = new T.SphereGeometry(0.42, 64, 40), cube = M.bevelBox(0.46, 0.46, 0.46, 0.03); floor(s);
    list.forEach((name, i) => { const x = (i % cols - (cols - 1) / 2) * 1.25, r = Math.floor(i / cols), y = 0.45 + (rows - 1 - r) * 1.3, over = s.num('blood', -1) >= 0 ? { blood: [s.num('blood', 0), s.num('dry', 0)] } : undefined, m = name === 'eye' ? M.eye({ radius: 0.42, sick: s.num('sick', 0) }) : name === 'neon' ? M.tubeNeon() : M.matter(name, name === 'heated' ? { heatNow: 1, heatAxis: [-0.4, 0.4] } : over); const b = add(s, ball, m, x - 0.12, y, 0); b.scale.setScalar(0.92); add(s, cube, m, x + 0.34, y - 0.22, 0.32, 0.6); if (r < rows - 1) add(s, M.bevelBox(1.2, 0.04, 1, 0.01), M.matter('gunmetal'), x, y - 0.47, 0.1); });
    look(s, cols * 1.25 / 2 / Math.tan(s.camera.fov * Math.PI / 360) / s.camera.aspect * 1.08 + 0.5, rows * 0.66 + 0.35, rows * 0.62 - 0.02);
  },
  wall(s) {
    const list = s.names ?? ['brick', 'concrete', 'tile', 'wood'], w = 8 / list.length; list.forEach((n, i) => { const m = M.matter(n, { space: 'world' }), x = (i + 0.5) * w - 4; add(s, new T.PlaneGeometry(w, 3.4), m, x, 1.7, -1.4); add(s, new T.PlaneGeometry(w, 5), m, x, 0, 1.1, 0, -Math.PI / 2); add(s, M.bevelBox(w * 0.4, 0.5, 0.5, 0.03), m, x, 0.25, 0.2, 0.5); }); look(s, 5.6, 1.6, 0.9);
  }
};
export async function mattersDemo(s) { const f = VIEWS[s.view] ?? VIEWS.balls; await f(s); }
