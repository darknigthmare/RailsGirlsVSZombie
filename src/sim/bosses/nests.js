// B015 à B022 : nids, chant, parasites, cœur, tour, ver, locomotive, et celui qui revient.
import { gap, world, local, pilotU, span, place, whereK, go, home, move, part, show, scale, struck, wear, segment, zoneRail, sideRail, pilotSide, pilotK, hitPilot, strike, alive, anyGen,
  closest, strikeGen, menace, hazard, annexe, annexes, mob, minions, dismiss, prop, propsOf, at, every, drift, deflect, chance, pick, rush, rushing, wound, mend, set, make,
  defaultAim } from './kit.js';
import { clamp } from '../core.js';

// --- B015 Brood Beast : œufs ou mère -------------------------------------------------------------
function hatch(s, b, q, n) {
  for (let i = 0; i < n; i++) annexe(s, b, 'rejeton', { x: q.x + (i - 1) * 0.7, z: q.z + 0.4 }, { hp: 130 * b.k, timer: 0, act(s, f, dt) {
    // Un petit file vers le générateur le plus proche, hésite une seconde, puis ronge.
    const g = closest(s, f), goal = g ?? world(s, pilotU(s), 1.4), l = Math.hypot(goal.x - f.x, goal.z - f.z); if (l > 1.4) { f.run = true; go(s, f, goal, 3.4, dt, 1.2); f.attack = false;
      f.timer = 0; } else { f.attack = true; if ((f.timer += dt) > 1.5) { f.timer -= 0.5; if (g) s.hurtGen(g, 2, f); else hitPilot(s, f, 1.5); } }
  } });
}
function lay(s, b, spots, seconds) { spots.forEach((k, i) => annexe(s, b, 'oeuf', place(s, b, k, 13.5 + (i % 2) * 2.5), { hp: 900 * b.k, ripe: 0,
  act(s, f, dt) { if ((f.ripe += dt / (seconds + i * 2.5)) >= 1) { s.foes = s.foes.filter(o => o !== f); s.emit('hatch', { foe: f }); s.emit('death',
  { foe: f, silent: true, dir: { x: 0, y: 0, z: -1 } }); hatch(s, b, f, 3); } }, onDeath(s) { wound(s, b, 0.02); if (!b.open && b.stage < 2) { b.sorrow = true; } } })); }
const eggs = (s, b) => annexes(s, b, 'oeuf'), young = (s, b) => annexes(s, b, 'rejeton'), sweep = (s, b) => { if (chance(s, 0.45)) menace(s, b, { kind: 'claw', harm: 34, seconds: 1.5 });
  else strike(s, b, { kind: 'claw', ...segment(s, s.pilot.u, 3.2), hurt: 24, seconds: 1.4 }); };
const guard = (s, b, dt) => { home(s, b, 0, 18, 5, dt); if (every(b, dt, 3.4, 0.6)) sweep(s, b); if (b.sorrow) { b.sorrow = false; set(s, b, 'grief'); } };
const showBelly = { open: true, in: (s, b) => { part(b, 'belly').hot = true; }, out: (s, b) => { part(b, 'belly').hot = false; } };
export const B015 = make({
  depth: 18, limits: [0.68, 0.36, 0], cycle: [['lay', 'brood'], ['lay', 'brood'], ['migrate']],
  states: {
    lay: { time: 2.2, ...showBelly, step(s, b) { if (b.t > 1 && !b.laid) { b.laid = true; if (b.stage === 0) lay(s, b, [-0.6, -0.2, 0.2, 0.6], 13); else lay(s, b, [-0.7, 0, 0.7], 4.5); } },
      out: (s, b) => { b.laid = false; part(b, 'belly').hot = false; } },
    brood: { soak: 0.6, step(s, b, dt) { guard(s, b, dt); return !eggs(s, b).length && !young(s, b).length; } },
    grief: { time: 3, ...showBelly, to: (s, b) => (eggs(s, b).length || young(s, b).length ? 'brood' : null) },
    migrate: { in(s, b) { b.goal = closest(s, b); b.shake = 0; if (!eggs(s, b).length) lay(s, b, [-0.85, 0.85], 11); }, step(s, b, dt) {
      const l = b.goal?.hp > 0 ? local(s, b.goal.x, b.goal.z) : { u: pilotU(s), d: 2.2 }; if (every(b, dt, 3.2, 0.8)) strike(s, b, { kind: 'claw', ...segment(s, s.pilot.u, 3), hurt: 22,
      seconds: 1.4 }); return go(s, b, world(s, l.u, l.d + 1.8), 2.6, dt); }, to: 'nest' },
    nest: { time: 4.6, in(s, b) { const g = b.goal?.hp > 0 ? b.goal : null, cancel = () => b.state !== 'nest'; if (g) strikeGen(s, b, g,
      { kind: 'nest', r: 2.6, harm: 120, seconds: 4.5, cancel }); else strike(s, b, { kind: 'nest', ...segment(s, s.pilot.u, 4), hurt: 34, seconds: 2.4, cancel }); }, to: 'grief' },
    thrown: { time: 5, ...showBelly, step: (s, b, dt) => { home(s, b, 0, 18, 9, dt); } }
  },
  onPhase: { 1: (s, b) => dismiss(s, b, 'oeuf'), 2: (s, b) => dismiss(s, b, 'oeuf') },
  // Dix pour cent de ses PV pendant qu'elle s'enroule : elle lâche prise.
  hit(s, b, c) { if ((b.state === 'nest' || b.state === 'migrate') && (b.shake += c.value) > b.max * 0.14) { wound(s, b, 0.02); set(s, b, 'thrown'); } },
  aim(s, b) { const bite = !b.open && young(s, b).find(o => o.attack && !alive(s).length); if (bite) return { foe: bite, part: bite.parts[0] };
    const f = b.stage < 2 && !b.open && (young(s, b).sort((a, c) => a.hp - c.hp)[0] ?? eggs(s, b).sort((a, c) => c.ripe - a.ripe)[0]); return f ? { foe: f, part: f.parts[0] } : {
    foe: b, part: part(b, 'belly') }; },
  memory: (s, b) => { hatch(s, b, place(s, b, chance(s, 0.5) ? 0.6 : -0.6, 16), 2); strike(s, b, { kind: 'claw', ...segment(s, s.pilot.u, 3), hurt: 22, seconds: 1.4 }); }
});

// --- B016 Mother : interrompre le chant -----------------------------------------------------------------
const RIBS = ['ribL', 'ribR', 'ribLowL', 'ribLowR'], graves = [-0.85, -0.5, -0.15, 0.2, 0.55, 0.9];
const rise = (s, b) => { const k = pick(s, graves), q = place(s, b, k, 11 + Math.floor(s.hordeRandom() * 3) * 3); s.emit('graveOpen', { x: q.x, z: q.z });
  if (minions(s, b).length < 14) mob(s, b, chance(s, 0.25) ? 'Z002' : 'Z001', q, { risen: true }); };
const reachOut = (s, b) => { b.missed = true; if (chance(s, 0.45) && alive(s).length) menace(s, b, { kind: 'hand', harm: 42, seconds: 1.65 }); else strike(s, b,
  { kind: 'hand', ...segment(s, s.pilot.u, 3.6), hurt: 26, seconds: 1.65 }); };
function chant(s, b, seconds, dt) { b.song = Math.min(1, b.song + dt / seconds); if (every(b, dt, 1.4, 0.7)) rise(s, b); if (b.song >= 1) { b.song = 0; s.emit('songEnd', { foe: b });
  for (let i = 0; i < 3; i++) rise(s, b); for (const g of alive(s)) strikeGen(s, b, g, { kind: 'song', harm: 14, seconds: 1.3 }); return true; } return false; }
const tune = (s, b) => { const t = part(b, 'throat'); t.hp = t.max; t.off = false; t.hot = true; b.song = 0; s.emit('bossSound', { kind: 'song', x: b.x, z: b.z, near: 1, foe: b }); };
export const B016 = make({
  depth: 19, limits: [0.67, 0.35, 0], cycle: [['nesting', 'reach', 'lament'], ['sing', 'reach', 'lament'], ['shut']],
  setup(s, b) { b.song = 0; for (const [i, k] of graves.entries()) prop(s, b, 'grave', place(s, b, k, 11 + (i % 3) * 3), { y: 0.3, r: 0, hp: 1e9 }); },
  states: {
    nesting: { time: 1.3 }, reach: { time: 1.8, in: reachOut }, lament: { time: 2.8, open: true, in: (s, b) => { const t = part(b, 'throat'); t.hot = true; }, out: (s, b) => {
      part(b, 'throat').hot = false; } },
    sing: { in: tune, step: (s, b, dt) => chant(s, b, 7, dt), out: (s, b) => { part(b, 'throat').hot = false; } },
    silenced: { time: 5, open: true, in: (s, b) => { b.song = 0; const t = part(b, 'throat'); t.off = false; t.hp = t.max; t.hot = true; wound(s, b, 0.03); show(b, false, ...RIBS);
      s.emit('silence', { foe: b }); }, out: (s, b) => { part(b, 'throat').hot = false; } },
    shut: { in(s, b) { tune(s, b); for (const id of RIBS) { const p = part(b, id); p.off = false; p.hp = p.max; p.hot = !id.includes('Low'); } part(b, 'throat').hot = false; }, step(s, b,
      dt) { if (every(b, dt, 3.8, 1.4)) reachOut(s, b); chant(s, b, 10, dt); } }
  },
  onPhase: { 1: (s, b) => { b.song = 0; }, 2: (s, b) => { b.song = 0; } },
  hit(s, b, c) {
    const ribs = RIBS.map(id => part(b, id)), r = struck(c, ribs); if (r) { const v = c.value; deflect(s, b, c); if (wear(s, b, r, v) && ribs[0].off && ribs[1].off) part(b,
      'throat').hot = true; return; }
    const t = part(b, 'throat'), bare = b.state === 'sing' || (b.state === 'shut' && t.hot); if (b.state === 'shut') c.value *= 0.7;
      if (bare && struck(c, [t]) && wear(s, b, t, c.value)) set(s, b, 'silenced');
  },
  aim(s, b) { const low = minions(s, b).find(f => f.z > -7); return low && !b.open && b.state !== 'sing' ? { foe: low } : b.parts.some(p => p.hot && !p.off) ? defaultAim(s, b) : { foe: b,
    part: part(b, 'head') }; },
  memory: (s, b) => { for (let i = 0; i < 3; i++) rise(s, b); strike(s, b, { kind: 'hand', ...segment(s, s.pilot.u, 3.6), hurt: 24, seconds: 1.6 }); }
});

// --- B017 Parasite Queen : libérer sans détruire --------------------------------------------------------------
const links = (s, b) => { b.links = annexes(s, b).filter(f => !f.freed).map(f => f.uid); };
const held = (s, b, key) => annexes(s, b, key).filter(f => !f.freed);
function release(s, b, f, key, share, then) { f.freed = true; f.docile = true; f.untouchable = true; f.attack = false; s.emit('freed', { foe: f }); wound(s, b, share); links(s, b);
  if (!held(s, b, key).length) { then ? then() : set(s, b, 'severed'); } }
const freeTurret = (s, b, f) => release(s, b, f, 'tourelle', 0.03, () => { s.emit('turretBack', { foe: f, target: b }); set(s, b, 'betrayed'); });
const lash = (s, b) => strike(s, b, { kind: 'lash', ...segment(s, s.pilot.u, 3), hurt: 22, seconds: 1.4 });
const glandOpen = { open: true, in: (s, b) => { show(b, true, 'gland'); part(b, 'gland').hot = true; }, out: (s, b) => { show(b, false, 'gland'); dismiss(s, b); links(s, b); } };
export const B017 = make({
  depth: 19, limits: [0.67, 0.35, 0], cycle: [['puppeteer'], ['weave'], ['possess']],
  states: {
    puppeteer: { soak: 0.5, in(s, b) { [-0.75, -0.25, 0.25, 0.75].forEach(k => annexe(s, b, 'hote', place(s, b, k, 17), { hp: 900 * b.k, timer: 0, act(s, f, dt) {
      if (f.freed) return; const g = closest(s, f), goal = g ?? world(s, pilotU(s), 1.5); f.run = true; if (go(s, f, goal, 1.5, dt, 1.5)) { f.attack = true;
        if ((f.timer += dt) > 1.6) { f.timer -= 0.5; if (g) s.hurtGen(g, 4, f); else hitPilot(s, f, 3); } } else { f.attack = false; f.timer = 0; }
    }, onHit(s, f, c) { if (c.area) { const p = f.parts.find(o => o.id === 'parasite'), v = c.value; c.value *= 0.4; if (wear(s, f, p, v * 0.7)) release(s, b, f, 'hote', 0.018); return; } // le souffle décolle le parasite avant de tuer l'hôte
      if (c.part?.id === 'parasite') { const v = c.value; c.value = 0; c.silent = true; s.emit('hit', { ...c, foe: f, value: v }); if (wear(s, f, c.part, v)) release(s, b,
      f, 'hote', 0.018); } }, onDeath(s, f) { mend(s, b, 0.012); s.emit('hostLost', { foe: f }); f.freed = true; if (!held(s, b, 'hote').filter(o => o !== f).length) set(s, b, 'severed');
      } })); links(s, b); },
      step(s, b, dt) { home(s, b, 0, 21, 5, dt); if (every(b, dt, 3.8, 1)) lash(s, b); } },
    severed: { time: 3.6, ...glandOpen },
    weave: { soak: 0.5, in(s, b) {
      const goals = alive(s).slice(0, 5), chosen = []; while (chosen.length < 4) { const g = goals.length ? goals.splice(Math.floor(s.hordeRandom() * goals.length), 1)[0] : place(s, b,
        (chosen.length - 1.5) * 0.45, 7); chosen.push(g); }
      for (const g of chosen) { const gen = g.gen ? g : null; if (gen) strikeGen(s, b, gen, { kind: 'web', harm: 6, seconds: 2.4 });
        annexe(s, b, 'cocon', { x: g.x, z: g.z }, { hp: 1e6, gripped: gen, timer: 0, act(s, f, dt) { if (f.freed) return; f.timer += dt;
          if (f.timer > 2.6 && Math.floor(f.timer) !== Math.floor(f.timer - dt)) { if (f.gripped?.hp > 0) s.hurtGen(f.gripped, 3, b); } },
          onHit(s, f, c) {
            // Tirer dans la soie finit par la défaire, trois fois moins vite que dans le nœud, et abîme le générateur.
            const v = c.value, neat = c.part?.id === 'knot' || c.area; c.value = 0; c.silent = true; s.emit('hit', { ...c, foe: f, value: v });
            if (wear(s, f, f.parts[0], neat ? v : v * 0.3)) release(s, b, f, 'cocon', 0.018); if (!neat && f.gripped?.hp > 0) s.hurtGen(f.gripped, v * 0.01, b);
          } }); }
      links(s, b);
    }, step(s, b, dt) { home(s, b, Math.sin(b.t * 0.6) * 0.5, 20, 3, dt); if (every(b, dt, 3.2, 1)) lash(s, b); } },
    possess: { soak: 0.5, in(s, b) { const k = chance(s, 0.5) ? 0.62 : -0.62; annexe(s, b, 'tourelle', place(s, b, k, 8), { hp: 3800 * b.k, timer: 0.5, act(s, f, dt) {
      if (f.freed) return; f.heading = Math.atan2(s.pilot.x - f.x, s.pilot.z - f.z); if ((f.timer -= dt) > 0) return; f.timer = 2.4; const cancel = () => f.freed;
        if (chance(s, 0.35)) menace(s, b, { kind: 'laser', harm: 34, seconds: 1.4, cancel }); else strike(s, b, { kind: 'laser', ...segment(s, s.pilot.u, 2.4), hurt: 22, seconds: 1.2, cancel });
    }, onHit(s, f, c) { const v = c.value; if (c.part?.id !== 'parasite') { c.value *= 0.2;
      if (wear(s, f, f.parts[0], v * (c.area ? 0.5 : 0.2))) freeTurret(s, b, f); return; } c.value = 0; c.silent = true; s.emit('hit', { ...c, foe: f, value: v });
      if (wear(s, f, c.part, v)) freeTurret(s, b, f); }, onDeath(s, f) { f.freed = true;
      mend(s, b, 0.04); s.emit('hostLost', { foe: f }); set(s, b, 'lash'); } }); links(s, b); },
      step(s, b, dt) { home(s, b, 0, 21, 5, dt); if (every(b, dt, 4, 2)) lash(s, b); } },
    // Trois salves de la tourelle libérée, puis elle s'éteint.
    betrayed: { time: 4.4, ...glandOpen, step(s, b, dt) { if (at(b, dt, 0.5) || at(b, dt, 1.2) || at(b, dt, 1.9)) { wound(s, b, 0.012); const f = annexes(s, b, 'tourelle')[0];
      if (f) s.emit('arc', { kind: 'turret', a: { x: f.x, y: 1.5, z: f.z }, b: { x: b.x, y: 2.2, z: b.z } }); } } },
    lash: { time: 1.7, in: lash }
  },
  onPhase: { 1: (s, b) => { dismiss(s, b); links(s, b); }, 2: (s, b) => { dismiss(s, b); links(s, b); } },
  aim(s, b) { const f = annexes(s, b).filter(o => !o.freed).sort((a, c) => a.parts[0].hp - c.parts[0].hp)[0]; return f ? { foe: f, part: f.parts[0] } : defaultAim(s, b); },
  memory: (s, b) => { lash(s, b); menace(s, b, { kind: 'web', harm: 26, seconds: 1.8 }); }
});

// --- B018 Hive Heart : tirer au tempo ----------------------------------------------------------------------------
const gape = on => (s, b) => { show(b, on, 'core'); show(b, !on, 'valveL', 'valveR'); part(b, 'core').hot = on; };
const nodes = (s, b, spots, hp) => spots.forEach((k, i) => annexe(s, b, 'noeud', place(s, b, k, 11 + (i % 2) * 3), { hp: hp * b.k, sector: i, timer: 1 + i * 1.1,
  act(s, f, dt) { if ((f.timer -= dt) > 0) return; f.timer = 4.6; const cancel = () => f.hp <= 0; if (chance(s, 0.55)) menace(s, b, { kind: 'root', harm: 26, seconds: 1.6, cancel });
  else strike(s, b, { kind: 'root', ...segment(s, s.pilot.u, 2.5), hurt: 18, seconds: 1.4, cancel }); }, onDeath: s => wound(s, b, 0.025) }));
export const B018 = make({
  depth: 21, limits: [0.68, 0.36, 0], cycle: [['warded'], ['systole', 'gape'], ['systole', 'gape']],
  setup: (s, b) => { b.beat = 0; b.period = 2.6; b.bar = 0; },
  states: {
    warded: { soak: 0.4, in: (s, b) => nodes(s, b, [-0.8, -0.3, 0.3, 0.8], 1500), step: (s, b, dt) => { b.beat = (b.t % b.period) / b.period; if (every(b, dt, b.period)) s.emit('beat',
      { strong: false, foe: b }); return !annexes(s, b, 'noeud').length; }, to: 'laid' },
    laid: { time: 5.4, open: true, in: gape(true), out: gape(false) },
    // Contraction : une seconde au moins, on retient son tir. Un coup sur quatre envoie l'onde.
    systole: { time: (s, b) => b.period * 0.5, in(s, b) { b.period = b.stage === 2 ? 2 : 2.5; b.bar++; s.emit('beat', { strong: b.bar % 3 === 0, foe: b, seconds: b.period });
      if (b.bar % 3 === 0) strike(s, b, { kind: 'wave', ...(b.bar % 2 ? sideRail(s, b.side = pilotSide(s)) : segment(s, s.pilot.u, 3.4)), hurt: 24, seconds: b.bar % 2 ? 2.4 : 1.4 });
      else if (b.bar % 3 === 1) menace(s, b, { kind: 'pulse', harm: 26, seconds: 1.8 }); }, step: (s, b) => { b.beat = b.t / b.period; } },
    gape: { time: (s, b) => b.period * 0.5, open: true, in: gape(true), out: gape(false), step: (s, b) => { b.beat = 0.5 + b.t / b.period; } }
  },
  onPhase: { 1: (s, b) => { dismiss(s, b); gape(false)(s, b); b.bar = 0; b.off = 0; }, 2: (s, b) => { gape(false)(s, b); b.off = 0; nodes(s, b, [-0.7, 0.7], 1300); } },
  // À contretemps, le muscle serré se nourrit des coups : rien ne passe, et trop de fautes déclenchent un spasme.
  hit(s, b, c) { if (b.state !== 'systole' || b.t < 0.2) return; if (c.weapon?.flight && c.source === 'main') { c.value *= 0.5; return; } // un obus en cloche est parti au bon temps
    const v = c.value; deflect(s, b, c); if ((b.off = (b.off ?? 0) + v) > b.max * 0.07) { b.off = 0; mend(s, b, 0.015);
    s.emit('spasm', { foe: b }); menace(s, b, { kind: 'pulse', harm: 40, seconds: 1.4 }); strike(s, b, { kind: 'pulse', ...segment(s, s.pilot.u, 3.2), hurt: 22, seconds: 1.4 }); } },
  aim(s, b) { const f = annexes(s, b, 'noeud')[0]; if (b.open) return defaultAim(s, b); return f ? { foe: f, part: f.parts[0] } : b.state === 'systole' ? null : defaultAim(s, b); },
  memory: (s, b) => { s.emit('beat', { strong: true, foe: b, seconds: 2.4 }); strike(s, b, { kind: 'wave', ...sideRail(s, pilotSide(s)), hurt: 24, seconds: 2.4 }); }
});

// --- B019 Flesh Tower : choisir où elle tombe ------------------------------------------------------------------------
const stand = (b, tall) => { b.grow = tall; scale(b, 1, tall); };
// Couche les sphères vers fallAt : q = 0 debout, 1 au sol.
function topple(b, q) {
  const a = Math.atan2(b.fallAt.x - b.x, b.fallAt.z - b.z) - b.heading, c = Math.cos(q * 1.5), n = Math.sin(q * 1.5); b.tilt = q;
  b.parts.forEach((p, i) => { const o = b.base[i], y = o.y * b.grow; p.x = o.x + Math.sin(a) * y * n; p.z = o.z + Math.cos(a) * y * n; p.y = Math.max(o.r * 0.6, y * c); });
}
const tower = (s, b, o = {}) => { if (chance(s, 0.5)) menace(s, b, { kind: 'slam', harm: 38, seconds: 1.6, ...o }); else strike(s, b,
  { kind: 'slam', ...segment(s, s.pilot.u, 3.2), hurt: 24, seconds: 1.5, ...o }); };
const LIMBS = ['limb1', 'limb2', 'limb3'];
// Où tomber pour épargner le réseau : la place la plus loin des générateurs vivants.
export const emptySpot = (s, b) => [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map(k => { const q = place(s, b, k * 0.85, 7),
  near = alive(s).filter(g => Math.hypot(g.x - q.x, g.z - q.z) < 5).length; return [k, near + Math.abs(k - b.lean) * 0.2]; }).sort((a, c) => a[1] - c[1])[0][0];
export const B019 = make({
  depth: 17, limits: [0.68, 0.38, 0], cycle: [['growing'], ['tiers'], ['lean', 'falling', 'felled', 'rebuild']],
  setup: (s, b) => { b.lean = 0; b.fallAt = { x: b.x, z: b.z }; stand(b, 0.55); },
  states: {
    growing: { in(s, b) { for (const id of ['rootL', 'rootR']) { const p = part(b, id); p.off = false; p.hp = p.max; p.hot = true; } }, step(s, b, dt) { home(s, b, 0, 17, 3, dt);
      stand(b, Math.min(1.1, b.grow + 0.035 * dt)); if (every(b, dt, 3.2, 0.7)) tower(s, b, { harm: 26 + 24 * b.grow }); return part(b, 'rootL').off && part(b, 'rootR').off; }, to: 'starved' },
 starved: { time: 4.4, open: true, in: (s, b) => wound(s, b, 0.03), step: (s, b, dt) => stand(b, Math.max(0.55, b.grow - 0.12 * dt)) },
    tiers: { in(s, b) { for (const id of LIMBS) { const p = part(b, id); p.off = false; p.hp = p.max; p.hot = true; } }, step(s, b, dt) {
      // Chaque étage a son couloir et sa mesure.
      LIMBS.forEach((id, i) => { if (!part(b, id).off && every(b, dt, 4.2, 0.6 + i * 1.4)) { const cancel = () => part(b, id).off; if (i === 1) menace(s, b,
        { kind: 'limb', harm: 34, seconds: 1.6, cancel }); else strike(s, b, { kind: 'limb', ...(i ? sideRail(s, pilotSide(s)) : segment(s, s.pilot.u, 3)), hurt: 22, seconds: i ? 2.4 : 1.4,
        cancel }); } }); return LIMBS.every(id => part(b, id).off);
    }, to: 'limp' },
    limp: { time: 5, open: true, in: (s, b) => wound(s, b, 0.03) },
    lean: { time: 6.5, in(s, b) { show(b, true, 'flankL', 'flankR'); const g = anyGen(s); b.pullTo = g ? clamp(whereK(s, b, g), -1, 1) : pilotK(s); }, step(s, b, dt) {
      b.lean = clamp(move(b.lean, b.pullTo, 0.13 * dt), -1, 1); const k = emptySpot(s, b); part(b, 'flankL').hot = k < b.lean - 0.08; part(b, 'flankR').hot = k > b.lean + 0.08;
      b.fallAt = place(s, b, b.lean * 0.85, 7); if (every(b, dt, 3, 1)) strike(s, b, { kind: 'slam', ...segment(s, s.pilot.u, 2.6), hurt: 20, seconds: 1.4 }); }, out: (s, b) => {
      for (const p of [part(b, 'flankL'), part(b, 'flankR')]) p.hot = false; } },
    falling: { time: 2.2, face: false, in(s, b) { const q = b.fallAt; strike(s, b, { kind: 'fall', x: q.x, z: q.z, r: 5, gen: 85, seconds: 2.1 }); strike(s, b,
      { kind: 'fall', ...zoneRail(s, b.lean * 0.85 - 0.25, b.lean * 0.85 + 0.25), hurt: 36, seconds: 2.1 }); s.emit('warn', { kind: 'fall', x: q.x, z: q.z, foe: b }); }, step: (s,
      b) => topple(b, Math.min(1, (b.t / 2.1) ** 4)) },
    felled: { time: 5.4, face: false, open: true, in: (s, b) => { topple(b, 1); wound(s, b, 0.03); } }, rebuild: { time: 1.7, face: false,
      step: (s, b) => topple(b, Math.max(0, 1 - b.t / 1.5)), out: (s, b) => { topple(b, 0); b.lean *= 0.3; } }
  },
  onPhase: { 1(s, b) { stand(b, 1); show(b, false, 'rootL', 'rootR'); }, 2(s, b) { stand(b, 1.1); show(b, false, ...LIMBS, 'rootL', 'rootR'); } },
  hit(s, b, c) {
    const id = c.part?.id; if (b.state === 'lean' && id?.startsWith('flank')) { b.lean = clamp(b.lean + (id === 'flankL' ? -1 : 1) * c.value / (b.max * 0.12), -1, 1); return; }
    const p = struck(c, b.state === 'growing' ? [part(b, 'rootL'), part(b, 'rootR')] : LIMBS.map(o => part(b, o))); if (p) wear(s, b, p, c.value);
      else if (b.state === 'growing' || b.state === 'tiers') c.value *= 0.6;
  },
  aim(s, b) { return defaultAim(s, b); }, memory: (s, b) => { const l = zoneRail(s, pilotK(s) - 0.28, pilotK(s) + 0.28); strike(s, b, { kind: 'fall', ...l, hurt: 30, seconds: 2 }); }
});

// --- B020 Worm : s'arrêter ----------------------------------------------------------------------------------------------
const sink = (s, b) => { b.hidden = true; b.untouchable = true; }, surface = (s, b) => { b.hidden = false; b.untouchable = false; };
function thump(s, b) { if (propsOf(s, b, 'thumper').length) return; prop(s, b, 'thumper', place(s, b, chance(s, 0.5) ? 0.75 : -0.75, 14), { y: 0.8, r: 0.6, hp: 260 * b.kp,
  label: 'Leurre vibrant', on(s, p) { b.lure = { x: p.x, z: p.z }; s.emit('thump', { x: p.x, z: p.z }); } }); }
export const B020 = make({
  depth: 16, limits: [0.68, 0.36, 0], cycle: [['hunt'], ['swallow', 'gulp', 'hunt'], ['churn', 'hunt']],
  setup: (s, b) => { b.vibration = 0; },
  states: {
    // Il entend la plateforme rouler. Une seconde de silence à la fin de la traque suffit à le perdre ; un leurre tiré aussi.
    hunt: { time: 3.6, in(s, b) { sink(s, b); thump(s, b); if (chance(s, 0.6)) menace(s, b, { kind: 'sand', harm: 40, seconds: 2.4 }); }, step(s, b, dt) {
      const q = b.lure ?? world(s, pilotU(s), b.vibration > 0.2 ? 3 : 9); go(s, b, q, b.lure ? 14 : 4 + 5 * b.vibration, dt, 0.5); }, to: (s,
      b) => (b.lure || s.pilot.still > 0.9 ? 'lost' : 'quake') },
    quake: { time: 1.3, in(s, b) { b.spot = world(s, pilotU(s), 1.8); b.missed = true; strike(s, b, { kind: 'burrow', ...segment(s, s.pilot.u + s.pilot.v * 0.5, 3.1), hurt: 32,
      seconds: 1.25, run: (_, t, got) => { b.missed = !got; } }); }, step: (s, b, dt) => { go(s, b, b.spot, 12, dt); }, to: 'erupt' },
    erupt: { time: 1.6, in: surface, step: (s, b) => { b.y = -5 * Math.max(0, 1 - b.t * 3); } },
    lost: { time: 4.8, open: true, in(s, b) { surface(s, b); const l = b.lure ? local(s, b.lure.x, b.lure.z) : { u: pilotU(s), d: 9 }; Object.assign(b, world(s, l.u, Math.max(8, l.d)));
      b.lure = null; part(b, 'maw').hot = true; b.y = -4; }, step: (s, b, dt) => { b.y = Math.min(0, b.y + 12 * dt); }, out: (s, b) => { part(b, 'maw').hot = false; } },
    swallow: { time: 2.2, in(s, b) { sink(s, b); b.spot = world(s, pilotU(s), 5); hazard(s, b, { kind: 'sinkhole', ...segment(s, s.pilot.u, 3.6), hurt: 30, dps: 14, life: 9, seconds: 2.1 });
      }, step: (s, b, dt) => { go(s, b, b.spot, 12, dt); }, to: 'gulp' },
    gulp: { time: 3, open: true, in: (s, b) => { surface(s, b); b.y = -3; part(b, 'maw').hot = true; }, step: (s, b, dt) => { b.y = Math.min(0, b.y + 12 * dt); }, out: (s, b) => {
      part(b, 'maw').hot = false; } },
    churn: { time: 2, in(s, b) {
      // Deux sables mouvants qui dérivent lentement : un petit pas suffit, un long trajet s'entend.
      sink(s, b); const { mid, half } = span(s); for (const e of [-1, 1]) hazard(s, b, { kind: 'quicksand', ...zoneRail(s, e * 0.62 - 0.2, e * 0.62 + 0.2), hurt: 16, dps: 12, life: 7.5,
        seconds: 1.8, drift(s, z, dt) { z.way ??= -e; const c = (z.rail.u0 + z.rail.u1) / 2, k = gap(s.map.tracks[z.rail.track], c, mid) / half; if (k * e > 0.75) z.way = -e;
        if (k * e < 0.42) z.way = e; const d = z.way * 1.1 * dt; z.rail.u0 += d; z.rail.u1 += d; const q = s.map.tracks[z.rail.track].at(c + d); z.x = q.x; z.z = q.z ?? 0; } });
      menace(s, b, { kind: 'sand', harm: 44, seconds: 2 });
    } }
  },
  onPhase: { 1: surface, 2: surface },
  each(s, b, dt) { b.vibration += (Math.min(1, Math.abs(s.pilot.v) / 6) - b.vibration) * Math.min(1, dt * 3); if (b.hidden) b.y = -6; if (every(b, dt, 0.5) && b.hidden) s.emit('bossSound',
    { kind: 'rumble', x: b.x, z: b.z, near: b.vibration, foe: b }); },
  aim: (s, b) => defaultAim(s, b), end: (s, b) => surface(s, b),
  memory: (s, b) => strike(s, b, { kind: 'burrow', ...segment(s, s.pilot.u, 3.2), hurt: 28, seconds: 1.4 })
});

// --- B021 Iron Corpse : surchauffer ---------------------------------------------------------------------------------------
const VALVES = ['valveL', 'valveR'], STOKER = ['stokerHead', 'stokerTorso', 'stokerArmL', 'stokerArmR'], hotValves = (b, on) => { for (const id of [...VALVES, 'hatch']) part(b, id).hot = on; };
const boil = (s, b) => { if (b.heat < 97 || b.open || b.state === 'roar') return false; b.heat = 0; wound(s, b, 0.03); b.tripped = true; set(s, b, b.stage === 2 ? 'burst' : 'venting'); return true; };
const vent = { open: true, in: (s, b) => { hotValves(b, true); s.emit('steam', { foe: b }); }, out: (s, b) => { b.heat = 0; } };
export const B021 = make({
  tough: 1.15,
  depth: 17, limits: [0.68, 0.38, 0], cycle: [['rolling', 'whistle'], ['uncouple', 'rolling', 'whistle'], ['stoke', 'whistle']],
  setup: (s, b) => { b.heat = 0; hotValves(b, true); },
  states: {
    rolling: { time: 3.4, step(s, b, dt) { home(s, b, Math.sin(s.bossTime * 0.7) * 0.7, 14, 9, dt); if (at(b, dt, 0.6)) strike(s, b,
      { kind: 'cinder', lob: 'cinder', ...segment(s, s.pilot.u, 2.8), hurt: 20, seconds: 1.4 }); } },
    whistle: { time: 1.5, to: 'ram', in: (s, b) => { s.emit('bossSound', { kind: 'whistle', x: b.x, z: b.z, near: 1, foe: b }); rush(s, b,
      { goal: chance(s, 0.65) ? anyGen(s) : null, windup: 1.5, speed: 11, harm: 60, hurt: 32, half: 3.8 }); } },
    ram: { run: true, step: rushing, to: 'back' }, back: { time: 2, step: (s, b, dt) => home(s, b, 0, 15, 8, dt) },
    venting: { time: 5, ...vent }, burst: { time: 5.4, ...vent, in(s, b) { part(b, 'stokerHead').hot = false; vent.in(s, b); } },
    uncouple: { time: 1.6, in(s, b) { [-0.7, 0.7].forEach(k => { const g = anyGen(s), goal = g ?? world(s, pilotU(s), 1), f = annexe(s, b, 'wagon', place(s, b, k, 30),
      { hp: 1300 * b.k, act(s, f, dt) { f.run = true; const l = Math.hypot(goal.x - f.x, goal.z - f.z); go(s, f, goal, l / Math.max(0.05, 6.5 - (f.roll = (f.roll ?? 0) + dt)), dt, 0.6);
      if (f.roll > 6.6) { s.foes = s.foes.filter(o => o !== f); s.emit('wreck', { foe: f }); s.emit('death', { foe: f, silent: true, dir: { x: 0, y: 0, z: 1 } }); } }, onDeath: s => {
      b.heat = Math.min(100, b.heat + 25); } });
      const cancel = () => f.hp <= 0; if (g) strikeGen(s, b, g, { kind: 'wagon', r: 3, harm: 80, seconds: 6.4, cancel }); else strike(s, b,
        { kind: 'wagon', ...segment(s, s.pilot.u, 3.4), hurt: 34, seconds: 6.4, cancel }); }); } },
    emerge: { time: 1.8 },
    stoke: { time: 6, step(s, b, dt) { home(s, b, Math.sin(s.bossTime * 0.5) * 0.4, 14, 5, dt); if (at(b, dt, 0.5) || at(b, dt, 3.2)) hazard(s, b,
      { kind: 'embers', lob: 'cinder', ...segment(s, s.pilot.u, 2.6), hurt: 18, dps: 12, life: 3.4, seconds: 1.4 }); if (at(b, dt, 1.8)) menace(s, b,
      { kind: 'cinder', lob: 'cinder', harm: 36, seconds: 1.6 }); } }
  },
  shift: { 2: 'emerge' }, onPhase: { 1: (s, b) => { b.heat = Math.min(b.heat, 40); }, 2(s, b) { dismiss(s, b); b.heat = 0; b.emerged = true; show(b, true, ...STOKER); hotValves(b, false);
    part(b, 'stokerHead').hot = true; } },
  each(s, b, dt) { if (b.open) return; b.heat = clamp(b.heat + (b.burn ? 7 : -2.5) * dt, 0, 100); if (b.stage === 2) { hotValves(b, false); part(b, 'stokerHead').hot = true; } boil(s, b); },
  hit(s, b, c) { if (b.open) return; const id = c.part?.id ?? '', right = b.stage === 2 ? id.startsWith('stoker') : VALVES.includes(id) || id === 'hatch',
    gain = right ? 1 : c.area || c.weapon?.radius ? 3 : id.startsWith('boiler') ? 0.35 : 0; b.heat = Math.min(100,
    b.heat + 100 * gain * c.value * (c.element === 'Feu' ? 1.6 : c.element === 'Glace' ? 0.6 : 1) / (b.max * 0.42)); if (!right) c.value *= 0.8; },
  aim(s, b) { const w = annexes(s, b, 'wagon').sort((a, c) => a.hp - c.hp)[0]; return w && !b.open ? { foe: w, part: part(w, 'coupler') } : defaultAim(s, b); },
  memory: (s, b) => { s.emit('bossSound', { kind: 'whistle', x: b.x, z: b.z, near: 1, foe: b }); strike(s, b, { kind: 'charge', ...segment(s, s.pilot.u, 3.8), hurt: 30, seconds: 1.8 }); }
});

// --- B022 Lazarus : se battre contre soi --------------------------------------------------------------------------------------
const coreOpen = { open: true, in: (s, b) => { show(b, true, 'core'); part(b, 'core').hot = true; }, out: (s, b) => show(b, false, 'core') };
export const B022 = make({
  depth: 18, limits: [0.78, 0.42, 0], cycle: [['rush', 'claw', 'drained'], ['mirror', 'aim', 'burst', 'mirror', 'aim', 'burst', 'reloading'], ['mirror', 'aim', 'burst', 'signature',
    'unleash', 'drained']],
  setup: (s, b) => { b.lives = 3; },
  states: {
    rush: { time: 1.8, run: true, in: (s, b) => { b.goal = closest(s, b); }, step: (s, b, dt) => { const g = b.goal; go(s, b, g ? { x: g.x, z: g.z - 2 } : world(s, pilotU(s), 4), 7, dt, 0.5); } },
    claw: { time: 1.6, in: (s, b) => { const g = b.goal?.hp > 0 && b.goal; if (g) strikeGen(s, b, g, { kind: 'claw', harm: 42, seconds: 1.5 }); else strike(s, b,
      { kind: 'claw', ...segment(s, s.pilot.u, 3), hurt: 26, seconds: 1.5 }); } },
    corpse: { time: 2.6, face: false, in: (s, b) => { b.untouchable = true; b.lives--; s.emit('fakeDeath', { foe: b, lives: b.lives }); }, out: (s, b) => { b.untouchable = false; },
      to: 'revive' }, revive: { time: 1.6, soak: 0.5, in: (s, b) => s.emit('revive', { foe: b, weapon: b.weapon, hero: b.hero }) },
    // Votre reflet : il va où vous n'êtes pas, tire comme vous, et recharge comme vous.
    mirror: { time: 1.5, step: (s, b, dt) => { home(s, b, -pilotK(s) * 0.85, 12, 6, dt); } }, aim: { time: 1.15,
      in: (s, b) => strike(s, b, { kind: 'laser', ...segment(s, s.pilot.u, 2.7), hurt: 24, seconds: 1.15 }) },
    burst: { time: 1.3, in(s, b) { s.emit('mirrorFire', { foe: b, weapon: b.weapon }); if (chance(s, 0.6)) menace(s, b, { kind: 'laser', harm: 34, seconds: 1.25 }); }, step: (s, b, dt) => {
      home(s, b, -pilotK(s) * 0.85, 12, 4, dt); } },
    reloading: { time: s => clamp(s.reloadTime + 1.6, 2.8, 4.6), ...coreOpen },
    signature: { time: 1.6, in: (s, b) => { s.emit('mirrorSignature', { foe: b, hero: b.hero }); b.side = pilotSide(s); } },
    unleash: { time: 3.4, step(s, b, dt) {
      // Votre signature, retournée : balayage de trois couloirs, du côté de la pilote vers l'autre.
      const lanes = [[-1.05, -0.36], [-0.34, 0.34], [0.36, 1.05]]; for (let i = 0; i < 3; i++) if (at(b, dt, i * 0.9)) strike(s, b, { kind: 'signature',
        ...zoneRail(s, ...lanes[b.side > 0 ? 2 - i : i]), hurt: 24, seconds: 1.5 }); if (at(b, dt, 0.3)) menace(s, b, { kind: 'signature', harm: 45, seconds: 1.8 });
    } },
    drained: { time: (s, b) => (b.stage ? 4.4 : 2.4), ...coreOpen }
  },
  shift: { 1: 'corpse', 2: 'corpse' }, onPhase: { 1: (s, b) => { b.weapon = s.weapon; show(b, false, 'core'); b.lives = 3; }, 2: (s, b) => { b.weapon = s.weapon; b.hero = s.hero;
    show(b, false, 'core'); b.lives = 2; } },
  aim: (s, b) => defaultAim(s, b), memory: (s, b) => strike(s, b, { kind: 'laser', ...segment(s, s.pilot.u, 2.8), hurt: 24, seconds: 1.2 })
});
