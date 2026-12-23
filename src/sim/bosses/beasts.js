// B007 à B014 : têtes multiples, corps multiples, géant, meute, bêtes.
import { world, local, pilotU, span, place, go, home, move, part, show, scale, struck, wear, segment, zoneRail, sideRail, pilotSide, pilotK, strike, alive, anyGen, closest, strikeGen,
  menace, hazard, annexe, annexes, dismiss, prop, propsOf, clearProps, seep, reshape, at, every, deflect, chance, pick, rush, rushing, wound, pass, mend, set, make, defaultAim } from './kit.js';

// --- B007 Hydra : le feu --------------------------------------------------------------------------
const HEADS = [1, 2, 3], up = b => HEADS.filter(i => !part(b, 'head' + i).off);
const lower = (b, list, k) => { for (const i of HEADS) for (const id of ['head', 'throat']) { const p = part(b, id + i), o = b.base.find(q => q.id === p.id), d = list.includes(i) ? k : 0;
  p.y = o.y - (id === 'head' ? 2.7 : 1.5) * d; p.z = o.z + (id === 'head' ? 1.7 : 0.9) * d; } };
const sprout = (b, i, k = 1) => { const h = part(b, 'head' + i), n = part(b, 'stump' + i); show(b, true, 'head' + i, 'throat' + i); n.off = true; n.burned = false; h.hp = h.max * k; };
function sever(s, b, i) { const n = part(b, 'stump' + i); show(b, false, 'head' + i, 'throat' + i); n.off = false; n.burned = false; n.grow = 6; n.hot = true; wound(s, b, 0.02);
  if (b.stage !== 1) { n.hot = false; if (!up(b).length) set(s, b, 'writhe'); } }
function sear(s, b, n) { if (!n || n.off || n.burned || b.stage !== 1) return false; n.burned = true; n.hot = false; s.emit('sear', { foe: b, part: n.id, p: s.local(b, n.x, n.y, n.z) });
  wound(s, b, 0.05); if (!b.open) set(s, b, 'writhe'); if (HEADS.every(i => part(b, 'stump' + i).burned)) wound(s, b, 1); return true; }
const stumps = b => HEADS.map(i => part(b, 'stump' + i)).filter(n => !n.off && !n.burned);
function drums(s, b) {
  for (const k of [-0.3, 0, 0.3]) if (!propsOf(s, b, 'drum').some(p => p.k === k)) prop(s, b, 'drum', place(s, b, k, 14.5), { k, y: 0.6, r: 0.75, hp: 120, label: 'Fût d’essence', on(s, p) {
    s.explode({ x: p.x, y: 1.5, z: p.z, r: 5.5, damage: 160, element: 'Feu', source: 'decor', kind: 'fire' }); const n = stumps(b).sort((a, c) => a.grow - c.grow)[0]; if (n) sear(s, b, n);
      b.refill = 5;
  } });
}
const bite = (s, b) => { const h = b.active; if (h % 2 === 0 || chance(s, 0.45)) menace(s, b, { kind: 'acid', lob: 'acid', harm: 35, seconds: 1.6 }); else strike(s, b,
  { kind: 'bite', ...segment(s, s.pilot.u, 3.1), hurt: 24, seconds: 1.4 }); };
export const B007 = make({
  depth: 18, limits: [0.66, 0.34, 0], cycle: [['sway', 'rear', 'bitten'], ['sway', 'rear', 'bitten'], ['sway', 'rearAll', 'spent']],
  states: {
    sway: { time: 1.6, step: (s, b, dt) => { home(s, b, Math.sin(s.bossTime * 0.4) * 0.25, 18, 1.2, dt); } },
    rear: { time: 1.5, in(s, b) { b.active = pick(s, up(b).length ? up(b) : HEADS); if (up(b).length) bite(s, b); } },
    bitten: { time: 2.6, open: true, step: (s, b) => lower(b, [b.active], Math.min(1, b.t * 4, (2.6 - b.t) * 3)), out: (s, b) => lower(b, [], 0) },
    writhe: { time: 3.4, open: true, out: (s, b) => { if (b.stage !== 1 && !up(b).length) for (const i of HEADS) sprout(b, i, b.stage ? 0.5 : 1); } },
    rearAll: { time: 1.8, in(s, b) {
      // Une tête par couloir : couper une tête ouvre un couloir.
      const lanes = [[-1.05, -0.36], [-0.34, 0.34], [0.36, 1.05]], safe = Math.floor(s.hordeRandom() * 3);
        up(b).forEach((_, i) => { if (i === safe) menace(s, b, { kind: 'acid', lob: 'acid', harm: 40, seconds: 1.7 }); else strike(s, b,
        { kind: 'bite', ...zoneRail(s, ...lanes[i]), hurt: 26, seconds: 1.8 }); });
    } },
    spent: { time: 3.4, open: true, step: (s, b) => lower(b, up(b), Math.min(1, b.t * 4, (3.4 - b.t) * 3)), out: (s, b) => lower(b, [], 0) }
  },
  onPhase: { 1(s, b) { lower(b, [], 0); for (const i of HEADS) sprout(b, i); drums(s, b); }, 2(s, b) { lower(b, [], 0); clearProps(s, b); for (const i of HEADS) sprout(b, i, 0.9); } },
  each(s, b, dt) {
    if (b.stage !== 1) return; for (const i of HEADS) { const n = part(b, 'stump' + i); if (n.off || n.burned) continue; if (b.burn) { sear(s, b, n); break; } if ((n.grow -= dt) <= 0) {
      sprout(b, i, 0.7); mend(s, b, 0.02); s.emit('regrow', { foe: b, part: 'head' + i }); } }
    if ((b.refill = (b.refill ?? 0) - dt) <= 0) { b.refill = 5; drums(s, b); }
  },
  hit(s, b, c) {
    if (c.element === 'Feu' && b.stage === 1 && (c.part?.id.startsWith('stump') || c.area) && c.source !== 'decor' && stumps(b).length && sear(s, b,
      c.part?.id.startsWith('stump') ? c.part : stumps(b)[0])) return;
    const p = struck(c, up(b).map(i => part(b, 'head' + i))); if (p) { const v = c.value * (b.open ? 1 : 0.7); c.value *= 0.6; if (wear(s, b, p, v)) sever(s, b, +p.id.slice(4));
      } else if (b.stage === 1 && !b.open) c.value *= 0.5;
  },
  aim(s, b) { const drum = b.stage === 1 && stumps(b).length && propsOf(s, b, 'drum')[0]; if (drum) return { prop: drum };
    const h = up(b).map(i => part(b, 'head' + i)).sort((a, c) => a.hp - c.hp)[0]; return h ? { foe: b, part: h } : defaultAim(s, b); },
  memory: (s, b) => { strike(s, b, { kind: 'bite', ...zoneRail(s, -1.05, -0.36), hurt: 24, seconds: 1.8 }); strike(s, b, { kind: 'bite', ...zoneRail(s, 0.36, 1.05), hurt: 24, seconds: 1.8 }); }
});

// --- B008 Split King : équilibrer les dégâts ------------------------------------------------------------
const QUOTA = 0.08, bodies = (s, b) => [b, ...annexes(s, b, 'morceau')], MASSES = ['massTopL', 'massTopR', 'massLowL', 'massLowR'];
// Chaque corps encaisse sa part, pas davantage : au-delà il entre en fureur.
function share(s, b, f, c) {
  const need = QUOTA * b.max; f.taken = (f.taken ?? 0) + c.value; for (const o of bodies(s, b)) o.lag = (o.taken ?? 0) < need;
  if (f.taken < need) return; if (f.taken > need * 1.6 && !f.fury && !c.area) { f.fury = 5; f.taken = need * 0.5; f.lag = true; s.emit('fury', { foe: f }); menace(s, b,
    { kind: 'slam', harm: 45, seconds: 1.4 }); }
  if (f !== b || f.taken >= need) c.value = 0; if (bodies(s, b).every(o => (o.taken ?? 0) >= need)) { wound(s, b, 0.04); if (b.stage === 1 && b.state === 'splitUp') set(s, b, 'balanced'); }
}
export const B008 = make({
  tough: 1.2,
  depth: 20, limits: [0.68, 0.34, 0], cycle: [['stalk', 'raise', 'slumped'], ['splitUp', 'balanced'], ['swell', 'stable']],
  states: {
    stalk: { time: 1.3, step: (s, b, dt) => { home(s, b, pilotK(s) * 0.6, 14, 5, dt); } },
    raise: { time: 1.6, in: (s, b) => { if (chance(s, 0.5)) menace(s, b, { kind: 'slam', harm: 50, seconds: 1.5 }); else strike(s, b,
      { kind: 'wave', ...sideRail(s, b.side = pilotSide(s)), hurt: 28, seconds: 2.4 }); }, to: 'slumped' },
    slumped: { time: 2.8, open: true },
    splitUp: { in(s, b) { for (const o of bodies(s, b)) { o.taken = 0; o.lag = true; } }, step(s, b, dt) {
      for (const o of bodies(s, b)) if (o.fury) o.fury = Math.max(0, o.fury - dt); home(s, b, -0.78 + Math.sin(s.bossTime * 0.5) * 0.12, 15, 4, dt);
      if (every(b, dt, 3.2, 0.8)) (chance(s, 0.55) ? menace(s, b, { kind: 'slam', harm: 35, seconds: 1.5 }) : strike(s, b, { kind: 'slam', ...segment(s, s.pilot.u, 3), hurt: 24, seconds: 1.3 }));
    } },
    balanced: { time: 3.8, open: true },
    swell: { in(s, b) { show(b, true, ...MASSES); MASSES.forEach((id, i) => { part(b, id).load = [0.65, 0.5, 0.45, 0.7][i]; }); }, step(s, b, dt) {
      home(s, b, 0, 15, 4, dt); MASSES.forEach((id, i) => { const p = part(b, id); p.load += [0.055, 0.075, 0.085, 0.065][i] * dt; if (p.load >= 1) { p.load = 0.35;
        s.emit('massBurst', { foe: b, part: id }); menace(s, b, { kind: 'burst', harm: 45, seconds: 1.5 }); strike(s, b,
        { kind: 'burst', ...segment(s, s.pilot.u, 3.6), hurt: 26, seconds: 1.4 }); } });
      const worst = Math.max(...MASSES.map(id => part(b, id).load)); for (const id of MASSES) part(b, id).hot = part(b, id).load === worst; if (every(b, dt, 3.6, 1)) menace(s, b,
        { kind: 'slam', harm: 30, seconds: 1.5 }); return worst < 0.3;
    }, to: 'stable' },
    stable: { time: 3.6, open: true, in: (s, b) => { show(b, false, 'massTopL', 'massTopR', 'massLowL'); wound(s, b, 0.02); }, out: (s, b) => show(b, false, ...MASSES) }
  },
  onPhase: {
    1(s, b) { scale(b, 0.78); [-0.26, 0.26, 0.78].forEach((k, i) => { const f = annexe(s, b, 'morceau', place(s, b, k * 0.3, 18), { hp: 1e7, quarter: i + 1,
      act: (s, f, dt) => { go(s, f, place(s, b, k + Math.sin(s.bossTime * 0.5 + i * 2) * 0.12, 15 + (i % 2) * 3), 4, dt); f.heading = Math.atan2(s.pilot.x - f.x, s.pilot.z - f.z);
      if (b.state === 'balanced' || b.state === 'roar') f.lag = false; },
      onHit(s, f, c) { c.value *= b.open ? 1 : 0.4; const before = c.value; if (b.state === 'splitUp') { c.value /= 0.4; share(s, b, f, c); c.value *= 0.4; } if (c.value > 0) pass(s, b,
        c.value); c.value = before; } }); f.max = f.hp; }); },
    2(s, b) { dismiss(s, b); scale(b, 1); }
  },
  hit(s, b, c) {
    if (b.state === 'splitUp') share(s, b, b, c);
    const p = b.state === 'swell' && (MASSES.includes(c.part?.id) ? c.part : c.area ? b.parts.find(o => o.hot) : null); if (p) p.load = Math.max(0, p.load - c.value / (b.max * 0.1));
  },
  aim(s, b) { if (b.state !== 'splitUp') return defaultAim(s, b); const f = bodies(s, b).filter(o => o.lag).sort((a, c) => c.taken - a.taken)[0] ?? b; return { foe: f,
    part: f.parts && part(f, 'head'), head: true }; },
  memory: (s, b) => strike(s, b, { kind: 'wave', ...sideRail(s, pilotSide(s)), hurt: 26, seconds: 2.4 })
});

// --- B009 Regenerator Prime : couper les tuyaux ------------------------------------------------------------
function plug(s, b, spots) { clearProps(s, b, 'cryoPipe'); for (const k of spots) prop(s, b, 'cryoPipe', place(s, b, k, 16.5), { y: 1.3, r: 0.8, hp: 280 * b.kp, label: 'Tuyau de cryo' }); }
const blow = (s, b, k = 1) => { const more = 1 + 0.15 * (b.mutations ?? 0); if (chance(s, 0.5)) menace(s, b, { kind: 'slam', harm: 32 * more * k, seconds: 1.5 }); else strike(s, b,
  { kind: 'slam', ...segment(s, s.pilot.u, 3 + 0.25 * (b.mutations ?? 0)), hurt: 22 * more, seconds: 1.4 }); };
export const B009 = make({
  depth: 21, limits: [0.66, 0.33, 0], cycle: [['prowl', 'slam', 'heal'], ['prowl', 'slam', 'heal'], ['heal']],
  setup: (s, b) => { b.mutations = 0; b.resist = { Glace: 0.2 }; },
  states: {
    prowl: { time: 1.6, step: (s, b, dt) => { home(s, b, pilotK(s) * 0.5, 15, 4.5, dt); } }, slam: { time: 1.6, in: (s, b) => blow(s, b) },
    heal: { time: 9, in(s, b) { plug(s, b, [[-0.45, 0.45], [-0.7, 0, 0.7], [-0.8, -0.3, 0.3, 0.8]][b.stage]); }, step(s, b, dt) { home(s, b, 0, 21, 6, dt);
      const n = propsOf(s, b, 'cryoPipe').length; mend(s, b, 0.002 * n * dt); if (every(b, dt, 2.8, 0.4)) blow(s, b, 0.8); return !n; },
      to: (s, b) => (propsOf(s, b, 'cryoPipe').length ? 'mutate' : 'overheat'), out: (s, b) => clearProps(s, b) },
    overheat: { time: 5.6, open: true, in: (s, b) => { show(b, true, 'core'); part(b, 'core').hot = true; }, out: (s, b) => show(b, false, 'core') },
    mutate: { time: 1.6, in(s, b) { b.mutations = Math.min(4, b.mutations + 1); show(b, true, ...['extraL', 'extraR', 'spineL', 'spineR'].slice(0, b.mutations)); s.emit('mutate',
      { foe: b, level: b.mutations }); } }
  },
  onPhase: { 1: (s, b) => clearProps(s, b), 2: (s, b) => clearProps(s, b) },
  hit(s, b, c) { if (c.part?.id.startsWith('spine')) c.value *= 0.5; },
  aim(s, b) { const p = propsOf(s, b, 'cryoPipe').sort((a, c) => a.hp - c.hp)[0]; return p ? { prop: p } : defaultAim(s, b); },
  memory: (s, b) => { strike(s, b, { kind: 'slam', ...segment(s, s.pilot.u, 3.4), hurt: 24, seconds: 1.4 }); mend(s, b, 0.005); }
});

// --- B010 Flesh Titan : le faire reculer, reculer soi-même au bon endroit -------------------------------------
export const B010 = make({
  depth: 18, limits: [0.68, 0.38, 0], cycle: [['loom', 'raise'], ['devour', 'raise'], ['fill', 'gag']],
  setup: (s, b) => { b.grow = 1; b.flood = 0; },
  states: {
    // La graisse absorbe la moitié des coups hors ouverture : c'est la gueule offerte qui compte.
    loom: { time: 1.3, soak: 0.5, step: (s, b, dt) => { home(s, b, pilotK(s) * 0.4, 16, 3, dt); } },
    raise: { time: 1.7, soak: 0.5, in(s, b) { b.missed = true; strike(s, b, { kind: 'fist', ...segment(s, s.pilot.u, 4), hurt: 32, seconds: 1.65, run: (_, t, got) => { b.missed = !got; } });
      const g = chance(s, 0.6) && closest(s, s.pilot); if (g) strikeGen(s, b, g, { kind: 'fist', r: 3, harm: 45, seconds: 1.65 }); }, to: (s, b) => (b.missed ? 'armStuck' : null) },
    armStuck: { time: 2.6, open: true }, choke: { time: 3.6, open: true, in: (s, b) => wound(s, b, 0.03) }, gag: { time: 3.8, open: true },
    devour: { time: 5, in(s, b) { const side = chance(s, 0.5) ? 1 : -1, from = place(s, b, side * 0.7, 12); b.meal = prop(s, b, 'ruin', from,
      { y: 0.9, r: 1.1, hp: 1050 * b.kp, label: 'Pan de décor', from }); }, step(s, b, dt) {
      home(s, b, 0, 17, 3, dt); const q = Math.min(1, b.t / 4.8), m = part(b, 'maw'), w = s.local(b, m.x, m.y, m.z + 1.2), p = b.meal; Object.assign(p,
        { x: p.from.x + (w.x - p.from.x) * q, y: 0.9 + (w.y - 0.9) * q, z: p.from.z + (w.z - p.from.z) * q }); if (every(b, dt, 2.4, 0.5)) strike(s, b,
        { kind: 'debris', lob: 'debris', ...segment(s, s.pilot.u, 2.6), hurt: 18, seconds: 1.4 }); return p.hp <= 0;
    }, to(s, b) { if (b.meal.hp <= 0) return 'choke'; clearProps(s, b); mend(s, b, 0.05); b.grow = Math.min(1.5, b.grow + 0.12); scale(b, b.grow); s.emit('devoured', { foe: b }); return null; } },
    fill: { soak: 0.5, in: (s, b) => { b.flood = 0.42; }, step(s, b, dt) {
      b.flood = Math.min(1, b.flood + 0.085 * dt); home(s, b, 0, 18 - 8 * b.flood, 6, dt); if (every(b, dt, 3, 0.6)) (chance(s, 0.5) ? menace(s, b, { kind: 'fist', harm: 30,
        seconds: 1.5 }) : strike(s, b, { kind: 'fist', ...segment(s, s.pilot.u, 2.1), hurt: 24, seconds: 1.4 }));
      if (b.flood >= 1 && !b.crush) { b.crush = 3; strike(s, b, { kind: 'crush', ...zoneRail(s, -1.1, 1.1), hurt: 34, seconds: 2.6, cancel: () => b.flood < 0.9 }); } b.crush = Math.max(0,
        (b.crush ?? 0) - dt); return b.flood <= 0.02;
    }, to: 'gag' }
  },
  onPhase: { 1: (s, b) => clearProps(s, b), 2(s, b) { clearProps(s, b); for (const e of [-1, 1]) hazard(s, b, { kind: 'flesh', ...zoneRail(s, e < 0 ? -1.1 : 0.7, e < 0 ? -0.7 : 1.1),
    dps: 12, life: 0.01, seconds: 1.7, then: () => { (b.sides ??= []).push(seep(s, b, 'flesh', 2, 2.1, 12)); } }); } },
  each(s, b) { if (b.stage === 2 && b.sides?.length === 2) { const k = 1.05 - 0.72 * b.flood; reshape(s, b.sides[0], -1.2, -k); reshape(s, b.sides[1], k, 1.2); } },
  hit(s, b, c) { if (b.state === 'fill' && (c.part?.id === 'maw' || c.area)) { b.flood = Math.max(0, b.flood - c.value / (b.max * 0.27)); s.emit('pushBack', { foe: b }); } },
  aim(s, b) { return b.state === 'devour' && b.meal.hp > 0 ? { prop: b.meal } : { foe: b, part: b.open || b.stage === 2 ? part(b, 'maw') : part(b, 'head') }; }, stand: (s,
    b) => (b.stage === 2 ? span(s).mid : undefined),
  memory: (s, b) => strike(s, b, { kind: 'fist', ...segment(s, s.pilot.u, 4), hurt: 28, seconds: 1.6 })
});

// --- B011 Cerberus : les blesser ensemble ----------------------------------------------------------------------
const pack = (s, b) => [b, ...annexes(s, b, 'chien')], THREE = ['head', 'sideHeadL', 'sideHeadR'];
function tire(s, b, f, value) {
  if (f.fallen > 0) return; f.vigor -= value; if (f.vigor > 0) return; f.vigor = 0; f.fallen = b.stage ? 6 : 8; s.emit('dogDown', { foe: f }); if (f === b) set(s, b, 'down');
  if (pack(s, b).every(o => o.fallen > 0)) { wound(s, b, 0.05); for (const o of pack(s, b)) o.fallen = 5; set(s, b, 'packDown'); }
}
const recover = (s, f, dt) => { if (f.fallen > 0 && (f.fallen -= dt) <= 0) { f.fallen = 0; f.vigor = f.vigorMax * 0.6; s.emit('dogUp', { foe: f }); } };
function pounce(s, b) {
  const dogs = pack(s, b).filter(o => !(o.fallen > 0)); if (!dogs.length) return; const n = b.stage ? dogs.length : 1; let pilot = b.stage ? 1 : chance(s, 0.45) ? 1 : 0;
  for (const f of (b.stage ? dogs : [pick(s, dogs)]).slice(0, n)) { const g = pilot-- > 0 ? null : anyGen(s); f.leap = { t: 0, ...(g ?? world(s, pilotU(s), 1.2)) };
    const cancel = () => f.fallen > 0; if (g) strikeGen(s, b, g, { kind: 'pounce', harm: 32, seconds: 1.5, cancel }); else strike(s, b,
    { kind: 'pounce', ...segment(s, s.pilot.u, 2.9), hurt: 22, seconds: 1.4, cancel }); }
}
// Déplacement d'un chien : tourne, bondit quand il a une proie, reste au sol s'il est tombé.
function run(s, b, f, i, dt) {
  recover(s, f, dt); if (f.fallen > 0) return; if (f.leap) { f.leap.t += dt; if (f.leap.t > 1 && f.leap.t < 1.7) go(s, f, f.leap, 16, dt, 1.6); if (f.leap.t > 2.2) f.leap = null; return; }
  const a = s.bossTime * 0.55 + i * 2.1, q = place(s, b, Math.sin(a) * 0.75, 15 + Math.cos(a * 1.3) * 3), dx = q.x - f.x, dz = q.z - f.z; go(s, f, q, 6, dt); f.heading = Math.hypot(dx,
    dz) > 0.4 && Math.cos(s.bossTime + i) < 0.3 ? Math.atan2(dx, dz) : Math.atan2(s.pilot.x - f.x, s.pilot.z - f.z);
}
export const B011 = make({
  depth: 16, limits: [0.68, 0.36, 0], cycle: [['prowl', 'crouch'], ['prowl', 'crouch'], ['merged', 'bite']],
  setup(s, b) { b.vigor = b.vigorMax = b.max * 0.075; [1, 2].forEach(i => annexe(s, b, 'chien', place(s, b, i === 1 ? -0.7 : 0.7, 24), { hp: 1e7, vigor: b.vigor, vigorMax: b.vigor,
    act: (s, f, dt) => { if (b.stage < 2) run(s, b, f, i, dt); }, onHit(s, f, c) { const v = c.value * (b.open || f.fallen > 0 ? 1 : 0.4); tire(s, b, f, c.value); pass(s, b,
    v * (f.fallen > 0 && !b.open ? 0.15 : 1)); } })); },
  states: {
    prowl: { face: false, time: (s, b) => (b.stage ? 1.6 : 1.2), step: (s, b, dt) => { run(s, b, b, 0, dt); } }, crouch: { face: false, time: 2.4, in: pounce,
      step: (s, b, dt) => { run(s, b, b, 0, dt); } },
    down: { face: false, step: (s, b, dt) => { recover(s, b, dt); if (every(b, dt, 3, 0.5)) pounce(s, b); return !(b.fallen > 0); } }, packDown: { time: 5, open: true,
      out: (s, b) => { for (const o of pack(s, b)) { o.fallen = 0; o.vigor = o.vigorMax; } } },
    merged: { time: 1.5, step: (s, b, dt) => { home(s, b, pilotK(s) * 0.6, 14, 6, dt); } },
    bite: { time: 1.8, in(s, b) { const awake = THREE.filter(id => !(part(b, id).stun > 0)).length, lanes = [[-1.05, -0.36], [-0.34, 0.34], [0.36, 1.05]],
      safe = Math.floor(s.hordeRandom() * 3); let n = 0; lanes.forEach((l, i) => { if (i !== safe && n++ < awake - 1) strike(s, b, { kind: 'bite', ...zoneRail(s, ...l), hurt: 24,
      seconds: 1.7 }); }); if (awake) menace(s, b, { kind: 'bite', harm: 40, seconds: 1.7 }); } },
    dazed: { time: 5, open: true, in: (s, b) => { wound(s, b, 0.03); part(b, 'collar').off = false; part(b, 'collar').hot = true; }, out(s, b) { show(b, false, 'collar');
      for (const id of THREE) { const p = part(b, id); p.stun = 0; p.vigor = b.max * 0.05; } } }
  },
  onPhase: { 1(s, b) { for (const o of pack(s, b)) { o.fallen = 0; o.vigor = o.vigorMax; } }, 2(s, b) { dismiss(s, b); b.merged = true; b.fallen = 0; scale(b, 1.7);
    show(b, true, 'sideHeadL', 'sideHeadR'); for (const id of THREE) { part(b, id).vigor = b.max * 0.05; part(b, id).stun = 0; } } },
  each(s, b, dt) { if (b.stage === 2 && b.state !== 'dazed') for (const id of THREE) { const p = part(b, id); p.hot = !(p.stun > 0); if (p.stun > 0 && (p.stun -= dt) <= 0) { p.stun = 0;
    p.vigor = b.max * 0.035; } } },
  hit(s, b, c) { if (c.area) c.value *= 0.85; // une explosion touche les trois têtes à la fois
   
    if (b.stage < 2) { if (b.fallen > 0 && !b.open) c.value *= 0.15; else if (!b.open) tire(s, b, b, c.value); return; }
    const heads = THREE.map(id => part(b, id)), p = heads.includes(c.part) ? c.part : c.area ? heads.find(o => !(o.stun > 0)) : null; if (!p || b.open) return; if (p.stun > 0) {
      c.value *= 0.3; return; }
    if ((p.vigor -= c.value) <= 0) { p.stun = 7; s.emit('headStun', { foe: b, part: p.id }); if (heads.every(o => o.stun > 0)) set(s, b, 'dazed'); }
  },
  // Les user également, puis les coucher coup sur coup.
  aim(s, b) { if (b.stage === 2 || b.open) return b.open ? defaultAim(s, b) : { foe: b, part: THREE.map(id => part(b, id)).filter(p => !(p.stun > 0)).sort((a, c) => c.vigor - a.vigor)[0] };
    const f = pack(s, b).filter(o => !(o.fallen > 0)).sort((a, c) => c.vigor - a.vigor), low = f.filter(o => o.vigor > o.vigorMax * 0.25), t = low[0] ?? f[0]; return { foe: t,
      part: part(t, 'chest') }; },
  memory: (s, b) => { menace(s, b, { kind: 'pounce', harm: 28, seconds: 1.6 }); strike(s, b, { kind: 'pounce', ...segment(s, s.pilot.u, 3), hurt: 22, seconds: 1.4 }); }
});

// --- B012 Plague Bear : écouter -----------------------------------------------------------------------------------
const BARK = ['barkHead', 'barkBack', 'barkSideL', 'barkSideR'];
const growl = (s, b, near) => s.emit('bossSound', { kind: 'growl', x: b.x, z: b.z, near, foe: b });
const sap = on => (s, b) => { show(b, on, 'sap'); part(b, 'sap').hot = on; };
export const B012 = make({
  depth: 22, limits: [0.67, 0.34, 0], cycle: [['circle', 'snort'], ['bark', 'grind'], ['roarRage', 'charge', 'snort']],
  setup: (s, b) => { b.fog = 1; b.hidden = true; },
  states: {
    // Un grognement par seconde, du bon côté : viser au son. Le toucher dans la brume le fait trébucher.
    circle: { time: 4.4, in: (s, b) => { b.hidden = true; b.heard = 0; b.lane = b.lane > 0 ? -1 : 1; }, step(s, b, dt) { home(s, b, b.lane * (0.85 - 0.35 * b.t / 4.4), 19, 5, dt);
      if (every(b, dt, 1, 0.1)) growl(s, b, b.t / 4.4); } },
    snort: { time: 1.4, to: 'charge', in: (s, b) => { growl(s, b, 1); const g = chance(s, 0.6) ? anyGen(s) : null; rush(s, b,
      { goal: g, windup: 1.4, speed: 13, harm: 55, hurt: 32, half: 3.4 }); b.second = true; } },
    charge: { run: true, step: rushing, to: 'stuck', in: (s, b) => { b.hidden = false; if (b.stage === 2 && !b.second) rush(s, b, { goal: null, windup: 1.1, speed: 14, hurt: 28, half: 3 });
      }, out: (s, b) => { b.second = false; } },
    stuck: { time: 3, open: true, to: (s, b) => (b.stage === 2 ? 'panting' : 'back'), in: (s, b) => { b.tripped = true; b.hidden = false; sap(true)(s, b); }, out: sap(false) },
    back: { time: 1.6, run: true, step: (s, b, dt) => home(s, b, b.lane ?? 1, 22, 11, dt), out: (s, b) => { b.hidden = b.stage === 0; } },
    bark: { time: 1.8, in(s, b) { for (const id of BARK) { const p = part(b, id); p.off = false; p.hot = true; p.hp = p.max; } }, step: (s, b, dt) => home(s, b, 0, 18, 6, dt) },
    grind: { step(s, b, dt) { home(s, b, pilotK(s) * 0.5, 11, 1.3, dt); if (every(b, dt, 2.8, 0.4)) (chance(s, 0.5) ? menace(s, b, { kind: 'root', harm: 34, seconds: 1.6 }) : strike(s, b, {
      kind: 'root', ...segment(s, s.pilot.u, 3), hurt: 22, seconds: 1.4 })); return BARK.every(id => part(b, id).off); }, to: 'peeled' },
    peeled: { time: 5, open: true, in: (s, b) => { wound(s, b, 0.03); sap(true)(s, b); }, out: sap(false) },
    roarRage: { time: 1.6, in(s, b) { strike(s, b, { kind: 'roar', ...sideRail(s, b.side = pilotSide(s)), hurt: 24, seconds: 2.3 }); }, step: (s, b, dt) => home(s, b, 0, 17, 8, dt) },
      panting: { time: 2.2, open: true, in: sap(true), out: sap(false) }
  },
  shift: { 2: 'roar' }, onPhase: { 1(s, b) { b.fog = 0.6; b.hidden = false; sap(false)(s, b); }, 2(s, b) { b.fog = 0; show(b, false, ...BARK, 'sap'); s.emit('fogLift'); } },
  hit(s, b, c) {
    if (b.state === 'circle' && (b.heard += c.value) > b.max * 0.09) { s.emit('found', { foe: b }); return set(s, b, 'stuck'); } if (b.state === 'snort' || b.state === 'charge') {
      b.heard = (b.heard ?? 0) + c.value; }
    const p = struck(c, BARK.map(id => part(b, id))); if (p) { const v = c.value; deflect(s, b, c); if (wear(s, b, p, v)) wound(s, b, 0.02); } else if (b.state === 'grind') c.value *= 0.5;
  },
  memory: (s, b) => { s.emit('bossSound', { kind: 'growl', x: b.x, z: b.z, near: 1, foe: b }); strike(s, b, { kind: 'charge', ...segment(s, s.pilot.u, 3.4), hurt: 28, seconds: 1.6 }); }
});

// --- B013 Raven King : anticiper l'ombre --------------------------------------------------------------------------
export const B013 = make({
  depth: 17, limits: [0.67, 0.35, 0], cycle: [['glide', 'feathers', 'hover'], ['perch', 'bared'], ['shadow', 'dive']],
  setup: (s, b) => { b.y = 7; },
  states: {
    glide: { time: 2.8, step: (s, b, dt) => { b.y = move(b.y, 7, 4 * dt); b.y = Math.min(7, b.y); home(s, b, Math.sin(s.bossTime * 0.9) * 0.9, 17, 11, dt); } },
    feathers: { time: 2.4, in(s, b) { const k = pilotK(s); for (const [i, o] of [0, 0.5, -0.5].entries()) strike(s, b, { kind: 'feathers', lob: 'feather', arc: 0.5,
      ...zoneRail(s, k + o - 0.13, k + o + 0.13), hurt: 16, seconds: 1.3 + i * 0.35 }); menace(s, b, { kind: 'feathers', lob: 'feather', arc: 0.5, harm: 30, seconds: 1.8 }); } },
    hover: { time: 3.2, open: true, step: (s, b, dt) => { b.y = Math.max(3.4, b.y - 5 * dt); } },
    perch: { in(s, b) { b.y = 5; annexe(s, b, 'essaim', place(s, b, 0, 11), { hp: 3300 * b.k, timer: 1.5, act(s, f, dt) {
      // L'essaim s'interpose entre la pilote et son roi, et plonge toutes les trois secondes.
      go(s, f, { x: (b.x + s.pilot.x) / 2, z: (b.z + s.pilot.z) / 2 }, 5.2, dt); f.heading = Math.atan2(s.pilot.x - f.x, s.pilot.z - f.z); const n = f.hp / f.max;
        f.parts.forEach((p, i) => { p.off = i >= Math.ceil(n * 5) && i > 0; });
      if ((f.timer -= dt) <= 0) { f.timer = 3; if (chance(s, 0.6)) menace(s, b, { kind: 'swarm', harm: 26, seconds: 1.5, cancel: () => f.hp <= 0 }); else strike(s, b,
        { kind: 'swarm', ...segment(s, s.pilot.u, 3), hurt: 20, seconds: 1.3, cancel: () => f.hp <= 0 }); }
    } }); }, step: (s, b, dt) => { home(s, b, Math.sin(s.bossTime * 0.6) * 0.6, 20, 5, dt); b.y = 4.5 + Math.sin(s.bossTime * 2) * 0.3; return !annexes(s, b, 'essaim').length; }, to: 'bared' },
    bared: { time: 5, open: true, step: (s, b, dt) => { b.y = Math.max(3, b.y - 3 * dt); } },
    shadow: { time: 2.2, in(s, b) { b.hidden = true; b.y = 16; const g = (b.dives = (b.dives ?? 0) + 1) % 2 === 0 && anyGen(s); b.prey = g || null; b.shadow = world(s, pilotU(s),
      g ? 4 : 1.2); }, step(s, b, dt) { const q = b.prey ?? world(s, pilotU(s), 0.4); go(s, b.shadow, q, b.prey ? 6 : 5.4, dt); b.x = b.shadow.x; b.z = b.shadow.z; b.y = 16; },
      out(s, b) { const g = b.prey?.hp > 0 && b.prey; b.missed = true; if (g) strikeGen(s, b, g, { kind: 'shadow', r: 3, harm: 60, seconds: 1.1 }); else strike(s, b,
        { kind: 'shadow', ...segment(s, local(s, b.shadow.x, b.shadow.z).u, 3), hurt: 32, seconds: 1.1, run: (_, t, got) => { b.missed = !got; } }); } },
    dive: { time: 1.15, step(s, b, dt) { b.hidden = b.t < 0.5; const q = Math.min(1, b.t / 1.1), p = b.prey ?? b.shadow, w = world(s, local(s, p.x, p.z).u,
      local(s, p.x, p.z).d + 3 + 14 * (1 - q)); Object.assign(b, { x: w.x, z: w.z, y: 14 * (1 - q) ** 2 }); }, to: (s, b) => (b.missed ? 'grounded' : null), out: (s, b) => { b.hidden = false; } },
    grounded: { time: 3.8, open: true, in: (s, b) => { b.y = 0; } }
  },
  onPhase: { 1: (s, b) => { b.shadow = null; }, 2(s, b) { dismiss(s, b); b.burning = true; } },
  hit(s, b, c) { const p = struck(c, ['wingL', 'wingR'].map(id => part(b, id))); if (p && wear(s, b, p, c.value)) { wound(s, b, 0.04); p.off = false; p.hp = p.max;
    if (b.state === 'glide' || b.state === 'feathers') set(s, b, 'hover'); } },
  aim(s, b) { if (b.hidden) return null; const f = annexes(s, b, 'essaim')[0]; return f ? { foe: f, part: f.parts.find(p => !p.off && p.id === 'cloud0') } : { foe: b, part: part(b, 'head') }; },
  memory: (s, b) => strike(s, b, { kind: 'shadow', ...segment(s, s.pilot.u, 3.2), hurt: 28, seconds: 1.3 })
});

// --- B014 Crocodile Alpha : vider le bassin ---------------------------------------------------------------------------
function valves(s, b) { for (const k of [-0.62, 0.62]) if (!propsOf(s, b, 'valve').some(p => p.k === k)) prop(s, b, 'valve', place(s, b, k, 13), { k, y: 1.6, r: 0.7, hp: 800 * b.kp,
  label: 'Vanne', on: s => { if (!propsOf(s, b, 'valve').length) { b.drained = true; s.emit('drain'); } } }); }
const under = (b, dt, deep) => { b.y = deep < b.y ? Math.max(deep, b.y - 4 * dt) : Math.min(deep, b.y + 8 * dt); };
export const B014 = make({
  depth: 20, limits: [0.68, 0.36, 0], cycle: [['submerged', 'surge'], ['flood'], ['submerged', 'gnaw']],
  setup: (s, b) => { b.water = 0.35; b.y = -1.3; s.brokenRails = []; },
  states: {
    // Sous l'eau, seuls les yeux dépassent.
    submerged: { soak: 0.5, time: (s, b) => (b.stage ? 2 : 3), in: (s, b) => { b.hidden = true; }, step(s, b, dt) { under(b, dt, -1.35);
      home(s, b, Math.sin(s.bossTime * 0.7) * 0.7, 14, 7, dt); if (b.stage === 2 && b.drained) return true; }, out: (s, b) => { b.hidden = false; }, to: (s, b) => (b.drained ? 'stranded' : null) },
    surge: { run: true, in: (s, b) => rush(s, b, { goal: chance(s, 0.55) ? anyGen(s) : null, windup: 1.2, speed: 12, harm: 55, hurt: 30, half: 3.2 }), step(s, b, dt) {
      if (b.t > 1) { under(b, dt, 0); return rushing(s, b, dt); } }, to: 'beached' },
    beached: { time: 3, open: true, in: (s, b) => { b.y = 0; } },
    flood: { in: (s, b) => { b.drained = false; valves(s, b); b.hidden = true; }, step(s, b, dt) {
      under(b, dt, -1.2); home(s, b, Math.sin(s.bossTime * 0.8) * 0.8, 17, 6, dt); b.water = Math.min(1, b.water + 0.05 * dt);
      // L'eau noie les générateurs à partir des trois quarts, après un avertissement.
      if (b.water > 0.75) { if (!b.warned) { b.warned = true; s.emit('warn', { kind: 'water', x: b.x, z: b.z, foe: b }); for (const g of alive(s)) strikeGen(s, b, g,
        { kind: 'water', harm: 5, seconds: 1.5, cancel: () => b.drained }); } else if (every(b, dt, 1)) for (const g of alive(s)) s.hurtGen(g, 3, b); }
      if (every(b, dt, 3, 0.8)) (chance(s, 0.4) ? menace(s, b, { kind: 'tail', harm: 28, seconds: 1.5 }) : strike(s, b, { kind: 'tail', ...segment(s, s.pilot.u, 3), hurt: 20,
        seconds: 1.4 })); return b.drained;
    }, out: (s, b) => { b.hidden = false; b.warned = false; }, to: 'stranded' },
    stranded: { time: 5.6, open: true, in: (s, b) => { wound(s, b, 0.03); b.y = 0; }, step: (s, b, dt) => { b.water = Math.max(0, b.water - 0.4 * dt); }, out: (s, b) => { b.drained = false;
      if (b.stage === 2) { b.water = 0.5; valves(s, b); } } },
    gnaw: { time: 1.9, in(s, b) { const at = segment(s, s.pilot.u, 2.7); b.y = 0; hazard(s, b, { kind: 'gnaw', ...at, hurt: 28, dps: 14, life: 9, seconds: 1.7,
      then: (s, t) => { s.brokenRails = [...s.brokenRails.slice(-3), { ...t.rail, x: t.x, z: t.z, until: s.time + 9 }]; } }); b.spot = world(s, pilotU(s), 2.8); if (chance(s, 0.5)) menace(s,
      b, { kind: 'tail', harm: 34, seconds: 1.8 }); }, step: (s, b, dt) => { go(s, b, b.spot, 9, dt, 0.4); }, to: 'gorged' },
    gorged: { time: 2.8, open: true }
  },
  onPhase: { 1: (s, b) => { b.water = 0.35; b.drained = false; }, 2: (s, b) => { b.water = 0.6; b.drained = false; valves(s, b); } },
  hit(s, b, c) { if (b.hidden && c.part && !c.part.id.startsWith('eye')) c.value *= 0.5; },
  aim(s, b) { const v = !b.open && b.stage && propsOf(s, b, 'valve').sort((a, c) => a.hp - c.hp)[0]; return v ? { prop: v } : { foe: b, part: part(b, 'eyeL') }; },
  end: s => { s.brokenRails = []; },
  memory: (s, b) => hazard(s, b, { kind: 'gnaw', ...segment(s, s.pilot.u, 2.7), hurt: 26, dps: 12, life: 6, seconds: 1.6 })
});
