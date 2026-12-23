// Mesure l'écart entre la tête dessinée et la sphère de tête que vise la simulation, en rayons de cette sphère.
import { Horde, fx, foe, SHAPES, T } from './creatures-outils.mjs';
import { SPECIES } from '../src/sim/infected.js';
import { headSpheres } from '../src/sim/posture.js';
import { headCentres } from '../src/render/creatures/fit.js';

const HUMAN = id => !SHAPES[id].parts, UNDER = new Set(['burrow', 'sand', 'disguise', 'still']);
// Tout ce qu'une espèce peut jouer : ses états, ses signaux, et ce que n'importe quel corps peut subir.
export function playable(id) {
  const S = SPECIES[id] ?? {}, out = [{ label: 'walk' }, { label: 'attaque', attack: true }, { label: 'sonné', stun: 2 }], seen = new Set(['walk']);
  if (HUMAN(id)) out.push({ label: 'rampe', crawl: true }, { label: 'sleep', state: 'sleep' }, { label: 'rise', state: 'rise', lie: 0.5 }, { label: 'cling', state: 'cling', y: 0 }); if (HUMAN(id)) for (const s of ['sleep', 'rise', 'cling']) seen.add(s);
  for (const state of Object.keys(S.states ?? {})) if (!seen.has(state) && !UNDER.has(state)) { seen.add(state); out.push({ label: state, state }); }
  for (const [kind, a] of Object.entries(S.acts ?? {})) if (a.in !== 'burrow') for (const part of [0.35, 1]) out.push({ label: `${kind} ${part < 1 ? 'début' : 'fin'}`, state: a.in ?? a.state ?? 'windup', kind, part });
  return out;
}
const horde = new Horde(new T.Scene(), fx, 1);
export function gaps(id, c) {
  const fly = SHAPES[id].kind === 'bird', f = foe(id, { heading: 0, x: 0, z: 0, seed: 0.5, state: 'walk', y: fly ? 2 : 0, ...(SHAPES[id].low && { crawl: true }) }), e = horde.spawn(f); if (globalThis.RAW) e.heads3 = []; let t = 1; const speed = ['walk', 'charge', 'gallop', 'climb'].includes(c.state ?? 'walk') && !c.attack && !c.stun ? (c.state === 'charge' || c.state === 'gallop' ? 6 : 1.2) : 0, tick = () => { f.z += speed / 30; f.t += 1 / 30; horde.update(1 / 30, t += 1 / 30); };
  for (let i = 0; i < 12; i++) tick(); const { label, kind, part, ...more } = c; Object.assign(f, more, { t: 0 }); if (kind) f.act = { kind, seconds: 0.8, left: 0.8 };
  for (let i = 0; i < 16; i++) { if (f.act) f.act.left = Math.max(0.8 * (1 - part), f.act.left - 1 / 30); tick(); }
  let max = 0, mean = 0, dy = 0, dz = 0, n = 0; const p = new T.Vector3();
  for (let i = 0; i < 20; i++) {
    tick(); e.holder.updateMatrixWorld(true);
    const seen = headCentres(e, horde).map(o => ({ id: o.id, p: o.b.localToWorld(p.copy(o.c)).clone() })), aims = headSpheres(f).map(a => ({ id: a.id, x: f.x + a.x * Math.cos(f.heading) + a.z * Math.sin(f.heading), y: (f.y ?? 0) + a.y, z: f.z - a.x * Math.sin(f.heading) + a.z * Math.cos(f.heading), r: a.r }));
    for (const a of aims) { const s = seen.find(o => o.id === a.id) ?? seen[0]; if (!s) continue; const d = Math.hypot(s.p.x - a.x, s.p.y - a.y, s.p.z - a.z) / a.r; max = Math.max(max, d); mean += d; dy += s.p.y - a.y; dz += s.p.z - a.z; n++; }
  }
  horde.clear(); return { max, mean: mean / n, dy: dy / n, dz: dz / n, h: f.h, quad: f.kind !== 'humanoid' };
}
export { horde };

// Nappe de rats : pour chaque rat dessiné, distance de son milieu à la sphère la plus proche, en rayons (milieu du corps, queue non comptée) ; et sphères actives sans aucun rat (la simulation ferme celles que la nappe a quittées).
export function swarm(more = {}) {
  const f = foe('Z033', { heading: 0.4, count: 20, ...more }), e = (f.hp = f.max * f.count / 20, SPECIES.Z033.tick(null, f), horde.spawn(f)), m = new T.Matrix4(), p = new T.Vector3(), c = Math.cos(f.heading), s = Math.sin(f.heading), mid = new T.Vector3(0, 0.07, 0.03), out = { max: 0, inside: 0, n: 0, empty: 0 };
  for (let i = 0; i < 40; i++) {
    f.x += s * 0.05; f.z += c * 0.05; horde.update(1 / 30, i / 30); e.holder.updateMatrixWorld(true); const full = new Set();
    for (let k = 0; k < e.rats.count; k++) { e.rats.getMatrixAt(k, m); p.copy(mid).applyMatrix4(m).applyMatrix4(e.rats.matrixWorld); let best = 9; f.parts.forEach((o, j) => { if (o.off) return; const d = Math.hypot(p.x - f.x - o.x * c - o.z * s, p.y - o.y, p.z - f.z + o.x * s - o.z * c) / o.r; if (d < 1) full.add(j); best = Math.min(best, d); }); out.max = Math.max(out.max, best); if (best < 1) out.inside++; out.n++; }
    out.empty += f.parts.filter(o => !o.off).length - full.size;
  }
  horde.clear(); out.inside /= out.n; out.empty /= 40; return out;
}
