// De vrais duels, dessinés : boss, annexes et objets suivent la simulation sans valeur invalide, et la chair fragile est là où l'on tire.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP } from '../src/sim/siege.js';
import { BOSSES } from '../src/sim/bosses/index.js';
import { BOSS_SPECIES, annexMesh, disposeBosses } from '../src/render/bosses.js';
import { world, sane } from './bossbodies-kit.mjs';
import { duel } from './robot.mjs';
const V = (await import('three')).Vector3, q = new V();
// Distance entre une sphère faible et la chair fragile la plus proche, en rayons de sphère.
function gap(e, p) { const k = e.holder.scale.x; let best = 1e9; for (const w of e.body.weak) { if (w[0] === '*head' || e.gone.has(w[0])) continue; e.model(w[0], w[1], w[2], w[3], q).multiplyScalar(k); best = Math.min(best, Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z)); } return best / p.r; }
const seen = new Set(), kinds = new Set();
for (const id of Object.keys(BOSSES)) test('duel dessiné ' + id, () => {
  const w = world(), live = new Map(), props = new Map(), far = []; let n = 0;
  for (const bossPhase of [1, 2, 3]) duel(id, { bossPhase, seconds: 20, seed: bossPhase, watch(s) {
    if (s.drawn) return; s.drawn = true; w.s = s; const step = s.step.bind(s); s.step = (...a) => {
      step(...a); if (n++ % 6) return; const dt = STEP * 6;
      for (const f of s.foes) { const S = BOSS_SPECIES[f.id]; if (!S || (f.id === 'B001' && !f.boss)) continue; seen.add(f.id); let e = live.get(f); if (!e) live.set(f, e = S.make(w, f)); S.pose(e, dt, s.time, w);
        if (f.boss && f.open && f.t > 1 && !f.hidden) for (const p of f.parts ?? []) if (p.zone === 'weak' && !p.off && S.def.fit !== false && (S.def.fitOn?.includes(p.id) ?? true)) far.push([gap(e, p), f.state + ' ' + p.id]); }
      for (const p of s.props) if (p.boss) { let m = props.get(p); if (!m) { m = annexMesh(p.kind); assert.ok(m, p.kind); kinds.add(p.kind); props.set(p, m); } m.update(p, dt, s.time); }
      if (n % 60 === 1) for (const [f, e] of live) if (s.foes.includes(f)) sane(e, `${id} ${f.id} ${f.state}`);
    };
  } });
  for (const [f, e] of live) { for (let i = 0; i < 6; i++) BOSS_SPECIES[f.id].die(e, 0.4, w); sane(e, f.id + ' mort'); e.free(); } for (const m of props.values()) m.dispose();
  const wrong = far.filter(v => v[0] > 1.6); assert.ok(wrong.length <= far.length * 0.2, `${id} : ${wrong.length}/${far.length} hors sphère, ${[...new Set(wrong.map(v => v[1] + ' ' + v[0].toFixed(1)))].slice(0, 6)}`); BOSS_SPECIES[id].dispose();
});
test('annexes et objets rencontrés', () => { console.log('# annexes', [...seen].filter(k => k[0] === 'X').join(' '), '| objets', [...kinds].join(' ')); assert.ok([...seen].filter(k => k[0] === 'X').length >= 10); disposeBosses(); });
