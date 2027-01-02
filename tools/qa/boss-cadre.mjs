// Lisibilité des boss du Grand Siège, par le calcul : node tools/qa/boss-cadre.mjs [--maps M010,M020] [--boss B001,…] [--seconds 90] [--cam CAM001] [--json f]
// La vraie simulation et la vraie caméra, réticule au repos. Une grille de rayons donne la part d'image prise par le boss, et dit si une tête ou un point faible se voit par-dessus le rempart.
// Les corps sont ceux des tirs (sphères et cylindres), un peu plus maigres que le dessin : bras des humanoïdes, cornes et armes manquent. Vérifier à l'image avec grand-scenes.mjs.
import { writeFileSync } from 'node:fs';
import * as T from 'three';
globalThis.innerWidth ??= 1280; globalThis.innerHeight ??= 720;
const sim = await import('../../src/sim/siege.js'), { Siege, STEP } = sim, { updateCamera } = await import('../../src/game/camera.js'), { BOSSES } = await import('../../src/sim/bosses/index.js');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; }, ids = opt('boss', Object.keys(BOSSES).join()).split(','), maps = opt('maps', 'M010').split(','), seconds = +opt('seconds', 90), cam = opt('cam', 'CAM001'), every = +opt('every', 0.5), W = 64, H = 36, out = [], PILOT = new T.Vector3();

// Image du boss vu par la caméra : part couverte, et tête ou point faible en vue.
function look(s, b, camera) {
  const foes = s.foes, props = s.props, crowd = s.grand.crowd, M = s.map; s.foes = foes.filter(f => f === b); s.props = []; s.grand.crowd = [];
  const o = camera.position, d = new T.Vector3(), r = { cover: 0, low: 0, aim: 0, head: 0, pilot: 0 };
  const hidden = t => { for (let u = 2; u < t; u += 0.5) if (o.y + d.y * u < M.floor(o.x + d.x * u, o.z + d.z * u) - 0.05) return true; return false; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    d.set((i + 0.5) / W * 2 - 1, 1 - (j + 0.5) / H * 2, 0.5).unproject(camera).sub(o).normalize(); const h = s.trace(o, d); if (h?.foe !== b || hidden(h.t)) continue;
    r.cover++; if (j >= H / 2) r.low++; if (h.zone === 'head') r.head++; if (h.zone === 'head' || h.zone === 'weak' || h.part?.hot) r.aim++; if (h.t < o.distanceTo(PILOT) + 1) r.pilot++;
  }
  s.foes = foes; s.props = props; s.grand.crowd = crowd; r.cover /= W * H; r.low /= W * H / 2; return r;
}
for (const map of maps) for (const id of ids) {
  const s = new Siege({ map, scale: 'grand', seed: 11, boss: id }); s.phase = 'shop'; const b0 = s.startBoss(id), b = s.boss ?? b0, camera = new T.PerspectiveCamera(55, 16 / 9, 0.1, 500), carrier = new T.Group();
  const app = { camera, carrier, game: s, options: { camera: cam, motion: 0 }, pointer: { x: innerWidth / 2, y: innerHeight * 0.45 }, mode: 'fight', time: 0, view: { pos: new T.Vector3(), look: new T.Vector3() }, shake: 0 };
  let near = null, big = null, seen = 0, n = 0, next = 0, blind = 0, worst = 0, pilot = 0;
  for (let t = 0; t < seconds && s.boss; t += STEP) {
    for (const g of s.gens) g.hp = g.max; const p = s.pilot; p.hp = 100; s.step(STEP, { move: Math.max(-1, Math.min(1, (b.x - p.x) / 3)) }); s.drain(); app.time = t;
    if (t < next || !s.boss) continue; next += every; carrier.position.set(p.x, p.y, p.z); carrier.rotation.y = p.yaw; carrier.updateMatrixWorld(true); PILOT.set(p.x, p.y + 1.5, p.z); updateCamera(app, every, every); camera.updateMatrixWorld();
    if (b.hidden || b.untouchable || b.state === 'enter') continue; const r = { ...look(s, b, camera), t, state: b.state, y: b.y ?? 0, k: b.hold?.k ?? 0, d: s.map.depth(b.x, b.z) }; n++; if (r.pilot) pilot++; if (r.aim) { seen++; blind = 0; } else { blind += every; worst = Math.max(worst, blind); }
    if (!near || r.d < near.d) near = r; if (!big || r.cover > big.cover) big = r;
  }
  const pc = v => (v * 100).toFixed(0).padStart(3), row = r => (r ? `${pc(r.cover)} % (bas ${pc(r.low)} %) d ${r.d.toFixed(1)} y ${r.y.toFixed(1)} prise ${r.k.toFixed(1)} ${r.state} ${r.aim ? 'vue' : 'CACHÉE'}` : 'jamais');
  out.push({ map, id, h: b.h, giant: b.giant, near, big, seen: n ? seen / n : 0, worst, pilot: n ? pilot / n : 0 }); console.log(`${map} ${id} ${String(b.name).slice(0, 14).padEnd(14)} ${b.h.toFixed(1).padStart(4)} m ×${b.giant.toFixed(1)} | cible vue ${pc(n ? seen / n : 0)} %, perdue ${worst.toFixed(1)} s, pilote couverte ${pc(n ? pilot / n : 0)} % | près ${row(near)} | grand ${row(big)}`);
}
if (opt('json')) writeFileSync(opt('json'), JSON.stringify(out));
process.exit(0);
