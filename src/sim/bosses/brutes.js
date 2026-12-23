// B002 à B006 : les humanoïdes. Bouclier, poursuite, commandement, imposture, plaques.
import { world, local, pilotU, place, go, home, put, move, part, show, struck, wear, segment, zoneRail, pilotK, strike, alive, anyGen, closest, strikeGen, menace, hazard, annexe, annexes,
  mob, dismiss, at, every, drift, deflect, chance, pick, rush, rushing, wound, mend, set, make, defaultAim } from './kit.js';

// --- B002 Warden : viser les pieds ------------------------------------------------------------
const SHIELD = ['shieldT', 'shieldM', 'shieldB'];
const lowered = open => ({ open: true, in: (s, b) => show(b, false, ...SHIELD), out: (s, b) => { if (b.stage < 2) show(b, true, ...SHIELD); }, ...open });
export const B002 = make({
  depth: 23, limits: [0.64, 0.3, 0], cycle: [['advance'], ['unlock', 'advance'], ['combo']],
  states: {
    advance: { in(s, b) { b.goal = anyGen(s); b.feet = 0; }, step(s, b, dt) { const g = b.goal?.hp > 0 ? b.goal : null, l = g ? local(s, g.x, g.z) : { u: pilotU(s), d: 2.5 }; return go(s, b,
      world(s, l.u, l.d + 2.6), 1.9, dt); }, to: 'bash' },
    bash: { time: 1.5, to: 'planted', in(s, b) { const g = b.goal?.hp > 0 && b.goal; b.goal = null; if (g) strikeGen(s, b, g, { kind: 'bash', harm: 60, seconds: 1.45 }); else strike(s, b,
      { kind: 'bash', ...segment(s, s.pilot.u, 3.8), hurt: 32, seconds: 1.45 }); } },
    planted: lowered({ time: 2.6, to: 'back' }), stumble: lowered({ time: 4.4, to: 'back' }), back: { time: 2, step: (s, b, dt) => home(s, b, 0, 21, 5.5, dt) },
    unlock: { time: 2.6, in: (s, b) => { show(b, true, 'keys'); const k = part(b, 'keys'); k.hp = k.max; k.hot = true; s.emit('warn', { kind: 'cells', x: b.x, z: b.z, foe: b }); }, out: (s,
      b) => show(b, false, 'keys'),
      to(s, b) { for (const [id, k] of [['Z001', -0.95], ['Z001', -0.6], ['Z002', 0.95], ['Z001', 0.6], ['Z002', 0]]) mob(s, b, id, place(s, b, k, 24)); s.emit('cellsOpen'); } },
    combo: { time: 4.2, to: 'winded', step(s, b, dt) {
      home(s, b, pilotK(s) * 0.8, 8, 7, dt); if (at(b, dt, 0) || at(b, dt, 2.1)) strike(s, b, { kind: 'baton', ...segment(s, s.pilot.u, 3.2), hurt: 24, seconds: 1.1 });
      if (at(b, dt, 1.05)) { const g = closest(s, b); if (g) strikeGen(s, b, g, { kind: 'baton', harm: 45, seconds: 1.2 }); else strike(s, b,
        { kind: 'baton', ...segment(s, s.pilot.u, 3.2), hurt: 24, seconds: 1.1 }); }
    } },
    winded: { time: 3.6, open: true }
  },
  onPhase: { 2: (s, b) => { show(b, false, ...SHIELD, 'keys'); s.emit('partBreak', { foe: b, part: 'shieldM', p: { x: b.x, y: 1.8, z: b.z + 1 } }); } },
  hit(s, b, c) {
    if (c.part?.id.startsWith('shield')) return deflect(s, b, c); if (b.open) return;
    if (c.part?.id === 'keys') { if (wear(s, b, c.part, c.value)) set(s, b, 'stumble'); return; }
    if (c.area && b.stage < 2) c.value *= 0.5; if (c.part?.id.startsWith('foot')) c.value *= 0.75;
    if (b.state === 'advance' && (c.area || c.part?.id.startsWith('foot')) && (b.feet += c.value) > b.max * 0.15) set(s, b, 'stumble');
  },
  aim(s, b) { return b.state === 'unlock' ? { foe: b, part: part(b, 'keys') } : { foe: b, part: b.open || b.stage === 2 ? part(b, 'footL') : part(b, b.t % 1 < 0.5 ? 'footL' : 'footR') }; },
  memory: (s, b) => strike(s, b, { kind: 'bash', ...segment(s, s.pilot.u, 3.8), hurt: 26, seconds: 1.4 })
});

// --- B003 Butcher : bouger sans cesse -----------------------------------------------------------
const chop = (s, b, o) => strike(s, b, { kind: 'cleaver', ...segment(s, s.pilot.u, 3.1), hurt: 30, seconds: 1.15, run: (_, t, got) => { b.missed = !got; }, ...o });
export const B003 = make({
  depth: 16, limits: [0.64, 0.32, 0], cycle: [['chase', 'raise'], ['climb', 'hurl', 'leap'], ['chase', 'hook']],
  states: {
    chase: { time: 2.2, step: (s, b, dt) => { home(s, b, pilotK(s), 6.5, 6.5, dt); } },
    raise: { time: 1.25, in(s, b) { b.missed = true; const g = (b.blows = (b.blows ?? 0) + 1) % 3 === 0 && closest(s, b); if (g) strikeGen(s, b, g,
      { kind: 'cleaver', harm: 55, seconds: 1.2 }); else chop(s, b); }, to: (s, b) => (b.missed ? 'stuck' : null) },
    stuck: { time: 2.7, open: true },
    climb: { time: 1.6, step(s, b, dt) { home(s, b, -Math.sign(pilotK(s)) * 0.4, 14, 7, dt); b.y = move(b.y, 4.5, 3 * dt); b.y = Math.min(4.5, b.y); } },
    hurl: { time: 3.6, step(s, b, dt) { for (const t of [0, 0.9, 1.8]) if (at(b, dt, t)) strike(s, b, { kind: 'meat', lob: 'meat', ...segment(s, s.pilot.u + s.pilot.v * 0.5, 2.7), hurt: 20,
      seconds: 1.4 }); } },
    leap: { time: 1.75, to: 'landed', in(s, b) { const g = anyGen(s); b.spot = g ? { x: g.x, z: g.z } : { x: s.pilot.x, z: s.pilot.z }; if (g) strikeGen(s, b, g,
      { kind: 'shadow', r: 3, harm: 65, seconds: 1.7 }); else chop(s, b, { kind: 'shadow', seconds: 1.7 }); },
      step(s, b, dt) { if (b.t > 1.2) { go(s, b, b.spot, 26, dt, 2); b.y = 4.5 * Math.max(0, 1 - ((b.t - 1.2) / 0.5) ** 2); } } },
    landed: { time: 3.6, open: true, in: (s, b) => { b.y = 0; } },
    hook: { time: 1.35, in(s, b) { show(b, true, 'hook'); b.missed = true; const p = segment(s, s.pilot.u, 3.2); b.hookAt = { x: p.x, z: p.z }; strike(s, b,
      { kind: 'hook', ...p, hurt: 8, seconds: 1.3, run: (_, t, got) => { b.missed = !got; } }); }, to: (s, b) => (b.missed ? 'tangled' : 'reel') },
    reel: { time: 2.7, in(s, b) { const k = -Math.sign(pilotK(s) || 1) * 0.15; b.pull = Math.sign(k - pilotK(s)); b.hookAt = { x: s.pilot.x, z: s.pilot.z }; b.missed = true;
      const m = zoneRail(s, k - 0.24, k + 0.24); chop(s, b, { ...m, hurt: 34, seconds: 2.6 }); },
      step: (s, b, dt) => drift(s, b.pull * 3, dt), out: (s, b) => { b.pull = 0; show(b, false, 'hook'); }, to: (s, b) => (b.missed ? 'stuck' : null) },
    tangled: { time: 3.2, open: true, in: (s, b) => { part(b, 'hook').hot = true; }, out: (s, b) => show(b, false, 'hook') }
  },
  onPhase: { 2: (s, b) => { b.y = 0; } },
  each(s, b, dt) { if (b.y > 0 && !['climb', 'hurl', 'leap'].includes(b.state)) b.y = Math.max(0, b.y - 9 * dt); if (b.state === 'hook' && b.stage === 2 && b.t < dt * 2) {
    const g = closest(s, b); if (g && chance(s, 0.5)) strikeGen(s, b, g, { kind: 'cleaver', harm: 40, seconds: 1.9 }); } },
  memory: (s, b) => strike(s, b, { kind: 'cleaver', ...segment(s, s.pilot.u, 3.2), hurt: 26, seconds: 1.15 })
});

// --- B004 General : tuer les officiers -------------------------------------------------------------
function muster(s, b, list) {
  list.forEach((k, i) => annexe(s, b, 'officier', place(s, b, k, 21), { hp: 700 * b.k, plate: b.stage === 1 ? 500 * b.k : 0, onDeath: () => wound(s, b, 0.015), post: k, timer: 2.5 + i, act(s, f, dt) {
    // Un officier vivant fait venir ses hommes, deux par deux.
    f.attack = go(s, f, place(s, b, f.post, 15), 2.6, dt); f.heading = Math.atan2(s.pilot.x - f.x, s.pilot.z - f.z); if ((f.timer -= dt) <= 0) { f.timer = 6; s.emit('order', { foe: f });
      for (const e of [-1, 1]) mob(s, b, b.stage ? 'Z002' : 'Z001', { x: f.x + e, z: f.z - 1.5 }); }
  } }));
}
const officers = (s, b) => annexes(s, b, 'officier');
// Sans officier, il s'avance pour rallier ses hommes : la cible grossit.
const panic = { open: true, step: (s, b, dt) => { home(s, b, 0, 16, 5, dt); }, in: (s, b) => { show(b, true, 'medals'); part(b, 'medals').hot = true; }, out: (s, b) => show(b, false, 'medals') };
export const B004 = make({
  depth: 25, limits: [0.66, 0.33, 0], cycle: [['order'], ['order'], ['designate']],
  states: {
    order: { time: 1.8, to: 'command', soak: 0.35, in(s, b) { muster(s, b, b.stage ? [-0.7, 0, 0.7] : [-0.75, 0, 0.75]); menace(s, b, { kind: 'mortar', lob: 'shell', harm: 25, seconds: 1.8 }); } },
    command: { soak: 0.35, step: (s, b, dt) => { if (every(b, dt, 5, 1)) menace(s, b, { kind: 'mortar', lob: 'shell', harm: 25, seconds: 2 }); return !officers(s, b).length; }, to: 'exposed' },
    exposed: { time: 6, ...panic }, reloading: { time: 3, ...panic },
    designate: { time: 4, soak: 0.5, in(s, b) {
      const [g, h] = [anyGen(s), anyGen(s)], spotter = annexe(s, b, 'officier', place(s, b, pick(s, [-0.7, -0.35, 0.35, 0.7]), 17), { hp: 700 * b.k, spotter: true }),
        cancel = () => spotter.hp <= 0; b.spotter = spotter;
      for (const t of new Set([g, h])) if (t) strikeGen(s, b, t, { kind: 'artillery', r: 3.4, harm: 60, seconds: 3.8, cancel }); strike(s, b,
        { kind: 'artillery', ...segment(s, s.pilot.u, 3.6), hurt: 28, seconds: 2.2, cancel });
      if (!g) strike(s, b, { kind: 'artillery', ...zoneRail(s, -0.35, 0.35), hurt: 28, seconds: 3.8, cancel });
    }, step: (s, b) => b.spotter.hp <= 0, to(s, b) { const dead = b.spotter.hp <= 0; dismiss(s, b); return dead ? 'exposed' : 'reloading'; } }
  },
  onPhase: { 1: (s, b) => dismiss(s, b), 2: (s, b) => dismiss(s, b) },
  aim(s, b) { const o = officers(s, b).sort((a, c) => a.hp - c.hp)[0]; return o ? { foe: o, head: true } : defaultAim(s, b); },
  memory: (s, b) => { strike(s, b, { kind: 'artillery', ...segment(s, s.pilot.u, 3.6), hurt: 26, seconds: 1.8 }); menace(s, b, { kind: 'artillery', harm: 40, seconds: 2.2 }); }
});

// --- B005 Patient Zero : ne pas tirer trop tôt --------------------------------------------------------
function crowd(s, b) {
  const spots = [-0.8, -0.4, 0, 0.4, 0.8], mine = Math.floor(s.hordeRandom() * 5); put(s, b, spots[mine], 27); b.disguise = true;
  spots.forEach((k, i) => { if (i !== mine) annexe(s, b, 'survivant', place(s, b, k, 27), { hp: 1e6, speed: 1.9, act(s, f, dt) {
    if (f.flee || f.dive) { f.heading += dt; go(s, f, place(s, b, Math.sign(k || 1) * 1.6, 14), f.dive ? 1.2 : 6, dt); if ((f.flee = (f.flee ?? 0) + dt) > 2) {
      s.foes = s.foes.filter(o => o !== f); s.emit('rescued', { foe: f }); } } else go(s, f, place(s, b, k, 12), 1.9, dt);
  }, onHit(s, f, c) { deflect(s, f, c, 'torso'); if (f.dive) return; f.dive = true; f.untouchable = true; f.flee = 0; mend(s, b, 0.03); s.emit('civilianHit', { foe: f }); } }); });
}
const scatter = (s, b) => { for (const f of annexes(s, b, 'survivant')) { f.flee ??= 0.001; f.untouchable = true; } };
export const B005 = make({
  depth: 22, limits: [0.66, 0.34, 0], cycle: [['disguised'], ['vents'], ['closed']],
  states: {
    disguised: { time: 4.4, to: 'reveal', in: crowd, step: (s, b, dt) => { const l = local(s, b.x, b.z); go(s, b, world(s, l.u, 12), 1.9, dt); }, out: (s, b) => { b.disguise = false;
      scatter(s, b); } },
    fooled: { time: 2.4, in(s, b) { mend(s, b, 0.02); b.duped = (b.duped ?? 0) + 1; if (b.duped % 2 === 0) s.emit('notice', { text: 'Ne tirez pas encore', sub: 'Il se cache parmi les survivants. Attendez qu’il se découvre', x: b.x, z: b.z }); menace(s, b, { kind: 'claw', harm: 50, seconds: 1.5 }); }, step: (s, b, dt) => { home(s, b, 0, 24, 9, dt); } },
    reveal: { time: 1.2, to: (s, b) => (b.stage === 2 ? 'heartOpen' : 'lunge') },
    lunge: { to: 'exposed', run: true, in: (s, b) => rush(s, b, { windup: 0.7, speed: 11, harm: 50, kind: 'claw' }), step: (s, b, dt) => (b.t > 0.6 ? rushing(s, b, dt) : false) },
    exposed: { time: 5, open: true, in: (s, b) => show(b, true, 'heart'), out: (s, b) => show(b, false, 'heart') },
    vents: { soak: 0.4, to: 'recoil', in(s, b) {
      const goals = alive(s).slice(0, 4); while (goals.length < 3) goals.push(null);
      goals.forEach((g, i) => { const q = g ?? place(s, b, (i - 1) * 0.6, 7); annexe(s, b, 'appendice', { x: q.x + (i % 2 ? 1.2 : -1.2), z: q.z - 1.2 }, { hp: 700 * b.k, grip: g, timer: 0,
        act(s, f, dt) {
        // Il s'enroule 1,8 s avant de serrer. Sans générateur, il fouette le rail.
        f.timer += dt; if (f.grip?.hp > 0) { if (!f.warned) { f.warned = true; strikeGen(s, b, f.grip, { kind: 'grip', harm: 6, seconds: 1.8, cancel: () => f.hp <= 0 });
          } f.attack = f.timer > 1.8; if (f.attack && Math.floor(f.timer * 2) !== Math.floor((f.timer - dt) * 2)) s.hurtGen(f.grip, 2, b); }
        else if (Math.floor(f.timer / 4) !== Math.floor((f.timer - dt) / 4)) strike(s, b, { kind: 'lash', ...segment(s, s.pilot.u, 2.4), hurt: 18, seconds: 1.4, cancel: () => f.hp <= 0 });
      } }); });
    }, step(s, b, dt) { home(s, b, 0, 21, 5, dt); if (every(b, dt, 4, 1)) strike(s, b, { kind: 'lash', ...segment(s, s.pilot.u, 2.8), hurt: 18, seconds: 1.4 }); return !annexes(s, b,
      'appendice').length; } },
    recoil: { time: 5.6, open: true, in: (s, b) => { show(b, true, 'heart'); }, out: (s, b) => show(b, false, 'heart') },
    closed: { soak: 0.4, to: 'reveal', in(s, b) { [-0.65, 0, 0.65].forEach((k, i) => annexe(s, b, 'copie', place(s, b, k, 13 - (i % 2) * 2), { hp: 560 * b.k,
      act: (s, f, dt) => mend(s, b, 0.003 * dt) })); },
      step(s, b, dt) { home(s, b, 0, 20, 5, dt); if (every(b, dt, 3.4, 0.6)) (chance(s, 0.5) ? menace(s, b, { kind: 'claw', harm: 35, seconds: 1.5 }) : strike(s, b, { kind: 'lash',
        ...segment(s, s.pilot.u, 3), hurt: 22, seconds: 1.3 })); return !annexes(s, b, 'copie').length; } },
    heartOpen: { time: 5.4, open: true, in: (s, b) => show(b, true, 'heart'), out: (s, b) => show(b, false, 'heart') }
  },
  onPhase: { 1: (s, b) => { b.disguise = false; dismiss(s, b); }, 2: (s, b) => { b.disguise = false; dismiss(s, b); } },
  hit(s, b, c) {
    // Trop tôt : sous le déguisement, ou avant que le cœur ne s'ouvre. Un tiers de seconde de tolérance.
    if (b.state === 'disguised' || (b.state === 'reveal' && b.stage === 2 && b.t > 0.35)) { deflect(s, b, c, 'torso'); if (b.state !== 'disguised' || b.t > 0.35) set(s, b, 'fooled'); }
  },
  aim(s, b) { if (b.state === 'disguised' || (b.state === 'reveal' && b.stage === 2)) return null; const o = annexes(s, b, 'appendice')[0] ?? annexes(s, b, 'copie')[0]; return o ? { foe: o,
    part: o.parts?.[0], head: true } : defaultAim(s, b); },
  memory: (s, b) => strike(s, b, { kind: 'lash', ...segment(s, s.pilot.u, 3.2), hurt: 24, seconds: 1.3 })
});

// --- B006 Goliath : démonter dans l'ordre -----------------------------------------------------------------
const heat = b => { const left = b.parts.filter(p => p.order && !p.off); b.order = left.length ? Math.min(...left.map(p => p.order)) : 0;
  for (const p of b.parts) if (p.order) p.hot = p.order === b.order; };
const scar = on => (s, b) => { show(b, on, 'scar'); part(b, 'scar').hot = on; };
export const B006 = make({
  tough: 1.2,
  depth: 23, limits: [0.62, 0.32, 0], cycle: [['brace'], ['lift', 'hurl'], ['quake', 'brace']],
  setup: (s, b) => heat(b),
  states: {
    brace: { time: 1.5, to: 'charge', in: (s, b) => rush(s, b, { windup: 1.5, speed: b.stage === 2 ? 10 : 7.5, harm: 65 }) },
    charge: { run: true, to: 'tripped', step: rushing },
    tripped: { time: 2.8, open: true, to: 'back', in: (s, b) => { b.tripped = true; if (b.stage) scar(true)(s, b); }, out: scar(false) }, back: { time: 1.8,
      step: (s, b, dt) => home(s, b, 0, 21, 7, dt) },
    lift: { time: 2, open: true, in: scar(true), out: scar(false) },
    hurl: { time: 2.8, step(s, b, dt) { home(s, b, Math.sin(b.t) * 0.3, 20, 4, dt); if (at(b, dt, 0)) menace(s, b, { kind: 'plate', lob: 'plate', harm: 45, seconds: 1.6 });
      if (at(b, dt, 0.8)) strike(s, b, { kind: 'plate', lob: 'plate', ...segment(s, s.pilot.u + s.pilot.v * 0.4, 3), hurt: 26, seconds: 1.5 }); } },
    quake: { time: 1.7, to: 'spent', in(s, b) {
      // Deux failles sur trois couloirs : il reste toujours un tronçon sûr.
      const lanes = [[-1.05, -0.36], [-0.34, 0.34], [0.36, 1.05]], safe = Math.floor(s.hordeRandom() * 3);
        lanes.forEach(([a, z], i) => { if (i !== safe) hazard(s, b, { kind: 'crack', ...zoneRail(s, a, z), hurt: 18, dps: 12, life: 5, seconds: 1.7 }); }); const g = anyGen(s);
        if (g) strikeGen(s, b, g, { kind: 'crack', harm: 35, seconds: 1.7 });
    } },
    spent: { time: 3.4, open: true, in: scar(true), out: scar(false) }
  },
  onPhase: { 1: (s, b) => { for (const p of b.parts) if (p.order) { p.off = true; p.hot = false; } b.order = 0; }, 2: (s, b) => { for (const p of b.parts) if (p.order) p.off = true; } },
  hit(s, b, c) {
    if (b.stage) return; const plates = b.parts.filter(p => p.order), p = struck(c, plates.filter(o => o.order === b.order)); if (!p && c.part?.order) return deflect(s, b, c);
    if (!p) { if (!b.open) c.value *= 0.6; return; } const value = c.value; deflect(s, b, c);
    if (wear(s, b, p, value)) { heat(b); s.emit('plateBreak', { foe: b, p: s.local(b, p.x, p.y, p.z) }); wound(s, b, 0.035); if (!b.order) wound(s, b, 1); else if (!b.open) set(s, b, 'tripped'); }
  },
  memory: (s, b) => strike(s, b, { kind: 'plate', lob: 'plate', ...segment(s, s.pilot.u, 3.2), hurt: 26, seconds: 1.4 })
});
