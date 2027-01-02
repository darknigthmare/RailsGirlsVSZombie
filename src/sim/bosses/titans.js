// B027 à B030, et Stalker Prime.
import { bible } from '../core.js';
import { world, pilotU, place, whereK, go, home, put, part, show, segment, zoneRail, sideRail, pilotSide, pilotK, strike, alive, anyGen, strikeGen, menace, annexe, annexes, mob, minions,
  dismiss, prop, propsOf, at, every, drift, chance, pick, wound, set, make, defaultAim } from './kit.js';

const LANES = [[-1.05, -0.36], [-0.34, 0.34], [0.36, 1.05]];
const bare = (id, more = {}) => ({ open: true, ...more, in(s, b) { show(b, true, id); part(b, id).hot = true; more.in?.(s, b); }, out(s, b) { show(b, false, id); part(b, id).hot = false;
  more.out?.(s, b); } });

// --- B027 Leviathan : laisser tomber les conteneurs -----------------------------------------------------
const CRANES = [-0.6, 0, 0.6], kOf = (s, b) => whereK(s, b, b);
function hang(s, b, k) { prop(s, b, 'container', place(s, b, k, 17), { k, y: 9.6, r: 1.25, hp: 480 * b.kp, label: 'Conteneur', falling: 0, on(s, p) {
  s.emit('containerFall', { x: p.x, z: p.z, k }); (b.falls ??= []).push({ k, x: p.x, z: p.z, left: 0.8 }); (b.rehang ??= []).push({ k, left: 7.5 }); } }); }
export const B027 = make({
  depth: 24, limits: [0.68, 0.36, 0], cycle: [['swim', 'loom', 'swellUp'], ['swim', 'coilUp', 'loom'], ['emerged', 'loom', 'jaws', 'gasp']],
  setup: (s, b) => { b.y = -3.5; b.falls = []; b.rehang = []; CRANES.forEach(k => hang(s, b, k)); },
  states: {
    swim: { time: 2.4, soak: 0.6, in: (s, b) => { b.crane = pick(s, CRANES.filter(k => k !== b.crane)); }, step: (s, b, dt) => { b.y = Math.max(-4, b.y - 5 * dt); home(s, b, b.crane, 20, 9, dt); } },
    loom: { time: 3.8, step(s, b, dt) { b.y = Math.min(b.stage === 2 ? 0 : -1, b.y + 7 * dt); home(s, b, b.crane ?? 0, 17, 8, dt);
      if (at(b, dt, 0.8)) (chance(s, 0.5) ? menace(s, b, { kind: 'spit', lob: 'water', harm: 28, seconds: 1.6 }) : strike(s, b, { kind: 'spit', lob: 'water', ...segment(s, s.pilot.u, 3),
      hurt: 20, seconds: 1.4 })); } },
    swellUp: { time: 1.8, in: (s, b) => strike(s, b, { kind: 'wave', ...sideRail(s, b.side = pilotSide(s)), hurt: 28, seconds: 2.6 }) },
    coilUp: { time: 2.4, in(s, b) { for (const g of new Set([anyGen(s), anyGen(s)])) if (g) strikeGen(s, b, g, { kind: 'coil', r: 3, harm: 46, seconds: 2.3 }); else strike(s, b,
      { kind: 'coil', ...segment(s, s.pilot.u, 3.6), hurt: 26, seconds: 1.8 }); }, step: (s, b, dt) => { b.y = Math.min(-2, b.y + 4 * dt); } },
    crushed: { time: 4.8, ...bare('jaw'), step: (s, b, dt) => { b.y = Math.max(-1.5, b.y - 2 * dt); } },
    emerged: { time: 1.6, in: (s, b) => { b.crane = pick(s, CRANES.filter(k => k !== b.crane)); }, step: (s, b, dt) => { b.y = Math.min(0, b.y + 6 * dt); home(s, b, b.crane, 16, 7, dt); } },
    jaws: { time: 1.9, in(s, b) { const mine = Math.round(pilotK(s)) + 1, other = pick(s, [0, 1, 2].filter(i => i !== mine)); for (const i of [mine, other]) strike(s, b,
      { kind: 'bite', ...zoneRail(s, ...LANES[i]), hurt: 28, seconds: 1.85 }); menace(s, b, { kind: 'bite', harm: 45, seconds: 1.8 }); } },
    gasp: { time: 2.8, ...bare('jaw') }
  },
  onPhase: { 1: (s, b) => show(b, false, 'jaw'), 2: (s, b) => show(b, false, 'jaw') },
  each(s, b, dt) {
    for (const f of b.falls) if ((f.left -= dt) <= 0) { const hit = Math.abs(kOf(s, b) - f.k) < 0.2 && b.y > -3; s.emit('slam', { x: f.x, z: f.z, kind: 'container', r: 3 }); if (hit) {
      wound(s, b, 0.05); if (b.hp > 0) set(s, b, 'crushed'); } }
    b.falls = b.falls.filter(f => f.left > 0); for (const r of b.rehang) if ((r.left -= dt) <= 0) hang(s, b, r.k); b.rehang = b.rehang.filter(r => r.left > 0);
  },
  hit(s, b, c) { if (!b.open && b.state !== 'loom') c.value *= 0.7; },
  aim(s, b) { const p = !b.open && b.state === 'loom' && b.t < 2.6 && Math.abs(kOf(s, b) - b.crane) < 0.1 && propsOf(s, b, 'container').find(o => o.k === b.crane); return p ? {
    prop: p } : b.open ? defaultAim(s, b) : { foe: b, part: part(b, 'head') }; },
  memory: (s, b) => strike(s, b, { kind: 'wave', ...sideRail(s, pilotSide(s)), hurt: 26, seconds: 2.6 })
});

// --- B028 Colossus : doser l'énergie -------------------------------------------------------------------------------
const BAND = [40, 70];
function rod(s, b, k) { prop(s, b, 'controlRod', place(s, b, k, 12), { k, y: 1.7, r: 0.75, hp: 210 * b.kp, label: 'Barre de contrôle', on: s => { b.energy = Math.max(0, b.energy - 20);
  s.emit('rod', { k, energy: b.energy }); (b.rods ??= []).push({ k, left: 1.6 }); } }); }
function dose(s, b, dt, rate) {
  b.energy = Math.max(0, Math.min(100, b.energy + rate * dt)); const good = b.energy >= BAND[0] && b.energy <= BAND[1]; b.steady = Math.max(0, b.steady + (good ? dt : -dt * 0.8));
  if (b.energy >= 97) return 'discharge'; if (b.energy <= 8 && b.t > 3) return 'starve'; return b.steady >= 5 ? 'sated' : null;
}
const slam = (s, b) => (chance(s, 0.5) ? menace(s, b, { kind: 'slam', harm: 32, seconds: 1.6 }) : strike(s, b, { kind: 'slam', ...segment(s, s.pilot.u, 3.2), hurt: 22, seconds: 1.5 }));
const feeding = (rate, beat, extra) => ({ in(s, b) { b.fate = null; }, step(s, b, dt) { home(s, b, 0, 18, 4, dt); if (every(b, dt, beat, 1)) slam(s, b); extra?.(s, b, dt);
  return !!(b.fate = dose(s, b, dt, typeof rate === 'function' ? rate(b) : rate)); }, to: (s, b) => b.fate, out: (s, b) => { b.gravity = 0; } });
export const B028 = make({
  depth: 19, limits: [0.68, 0.36, 0], cycle: [['drink'], ['warp'], ['overload']],
  setup: (s, b) => { b.energy = 30; b.steady = 0; b.band = BAND; b.gravity = 0; b.rods = []; for (const k of [-0.55, 0, 0.55]) rod(s, b, k); },
  states: {
    drink: feeding(5, 3.6), overload: feeding(11, 3),
    // La gravité penche : quatre secondes d'un côté, puis de l'autre, avec un temps d'annonce.
    warp: feeding(b => 5 + 7 * Math.sin(b.t * 0.9), 3.6, (s, b, dt) => { const phase = b.t % 4.5; if (phase < 1.2) { if (b.gravity) b.gravity = 0;
      if (every(b, dt, 4.5, 0.01)) { b.lean = -(b.lean ?? 1); s.emit('gravity', { side: b.lean, seconds: 1.2 }); } } else { b.lean ??= 1; b.gravity = b.lean; drift(s, b.gravity * 2.1, dt); } }),
    discharge: { time: 1.9, in(s, b) { for (const g of alive(s)) strikeGen(s, b, g, { kind: 'pulse', harm: 18, seconds: 1.8 }); strike(s, b,
      { kind: 'pulse', ...sideRail(s, b.side = pilotSide(s)), hurt: 30, seconds: 2.4 }); s.emit('warn', { kind: 'overload', x: b.x, z: b.z, foe: b }); }, out: (s, b) => { b.energy = 30; } },
    starve: { time: 1.9, in: (s, b) => menace(s, b, { kind: 'drain', harm: 70, seconds: 1.8 }), out: (s, b) => { b.energy = 45; } },
    sated: { time: 5.4, ...bare('core', { in: (s, b) => wound(s, b, 0.03), out: (s, b) => { b.steady = 0; } }) }
  },
  onPhase: { 1: (s, b) => { b.energy = 45; b.steady = 0; }, 2: (s, b) => { b.energy = 50; b.steady = 0; b.gravity = 0; } },
  each(s, b, dt) { for (const r of b.rods) if ((r.left -= dt) <= 0) rod(s, b, r.k); b.rods = b.rods.filter(r => r.left > 0); },
  hit(s, b, c) { if (!b.open) b.energy = Math.min(100, b.energy + 100 * c.value * (c.element === 'Électricité' || c.element === 'Plasma' ? 1.5 : 1) / (b.max * 0.45)); },
  aim(s, b) { const rod = !b.open && b.energy > 60 && propsOf(s, b, 'controlRod').sort((a, c) => Math.abs(a.x - s.pilot.x) - Math.abs(c.x - s.pilot.x))[0]; return rod ? { prop: rod } : defaultAim(s, b); },
    stand: s => (s.boss.gravity ? s.track.min / 2 + s.track.max / 2 : undefined),
  memory: (s, b) => { for (const g of alive(s).slice(0, 2)) strikeGen(s, b, g, { kind: 'pulse', harm: 18, seconds: 1.8 }); strike(s, b,
    { kind: 'pulse', ...segment(s, s.pilot.u, 3.4), hurt: 24, seconds: 1.6 }); }
});

// --- B029 Apocalypse : vider l'écran -----------------------------------------------------------------------------------
// Jamais un mutant insensible à l'élément de l'arme en main : la vague ne se viderait plus.
const IMMUNE = { MUT03: 'Glace', MUT04: 'Feu', MUT05: 'Corrosion', MUT06: 'Électricité' }, KINDS = Object.keys(bible.mutations), kinds = s => KINDS.filter(k => !IMMUNE[k] || IMMUNE[k] !== s.base.element), crowd = (s, b) => s.foes.filter(f => f.horde && f.minion === b.uid);
function wave(s, b, size) {
  b.wave++; b.members = []; const list = kinds(s); for (let i = 0; i < size; i++) {
    const at = place(s, b, ((i + 0.5) / size) * 1.9 - 0.95, 23 + s.hordeRandom() * 9), heavy = b.stage && i % 6 === 0, id = heavy ? pick(s, ['Z021', 'Z022']) : (i + b.wave) % 3 ? 'Z001' : 'Z002';
    b.members.push(mob(s, b, id, at, { horde: true, ...(b.stage && i % 3 === 1 ? { mutation: list[(b.wave * 3 + i) % list.length] } : {}) }));
  } b.size = size; s.emit('hordeWave', { wave: b.wave, size });
}
// Chaque mort enlève sa part au boss, quel que soit ce qui l'a tuée.
function bleed(s, b, share) { const dead = b.members.filter(f => f.hp <= 0 || !s.foes.includes(f)); if (!dead.length) return; b.members = b.members.filter(f => !dead.includes(f)); wound(s,
  b, share * dead.length); b.mass = b.members.length / b.size; }
const horde = (size, share) => ({ face: false, in: (s, b) => { b.untouchable = b.hidden = true; wave(s, b, size); }, step(s, b, dt) {
  if (every(b, dt, 3.6, 2.5)) (chance(s, 0.6) ? menace(s, b, { kind: 'stampede', harm: 24, seconds: 1.7 }) : strike(s, b, { kind: 'stampede', ...segment(s, s.pilot.u, 3), hurt: 20,
  seconds: 1.5 })); bleed(s, b, share); if (b.t > 15) { b.late = true; return true; } return !b.members.length; }, to: (s, b) => (b.members.length ? null : 'thinned') });
export const B029 = make({
  depth: 24, limits: [0.68, 0.36, 0], cycle: [['horde'], ['mutating', 'swarm2'], ['colossus', 'raise', 'shed']],
  setup: (s, b) => { b.wave = 0; b.mass = 1; b.members = []; b.untouchable = b.hidden = true; },
  states: {
    horde: horde(14, 0.0085), swarm2: horde(13, 0.0085),
    thinned: { time: 1.8, open: true, face: false, in: (s, b) => { wound(s, b, 0.045); s.emit('screenClear', { foe: b, wave: b.wave }); } }, mutating: { time: 1.4, face: false },
    gather: { time: 3, in(s, b) { b.hidden = false; b.untouchable = true; put(s, b, 0, 20); }, step: (s, b) => { b.mass = Math.min(1, b.t / 2.6); b.y = -6 * (1 - b.mass); }, out: (s, b) => {
      b.untouchable = false; b.y = 0; } },
    colossus: { time: 1.6, step: (s, b, dt) => { home(s, b, pilotK(s) * 0.5, 15, 4.5, dt); } },
    raise: { time: 1.8, in(s, b) { if (chance(s, 0.5)) menace(s, b, { kind: 'fist', harm: 52, r: 3, seconds: 1.75 }); else strike(s, b,
      { kind: 'fist', ...segment(s, s.pilot.u, 4), hurt: 30, seconds: 1.7 }); } },
    shed: { time: 3.6, open: true, in(s, b) { show(b, true, 'knot'); part(b, 'knot').hot = true; if (minions(s, b).length < 10) for (const k of [-0.5, -0.2, 0.2, 0.5]) mob(s, b, 'Z001',
      place(s, b, k, 16), { horde: true }); }, out: (s, b) => { part(b, 'knot').hot = false; show(b, false, 'knot'); } }
  },
  shift: { 2: 'gather' }, onPhase: { 1: (s, b) => { b.untouchable = b.hidden = true; }, 2: (s, b) => { b.members = []; b.mass = 0; } },
  each(s, b) { if (b.stage < 2) { b.untouchable = b.hidden = true; } },
  aim(s, b) { const f = crowd(s, b).sort((a, c) => c.z - a.z)[0]; if (b.stage === 2 && (b.open || !f || f.z < -7)) return defaultAim(s, b); return f ? { foe: f } : null; },
  memory: (s, b) => { menace(s, b, { kind: 'stampede', harm: 24, seconds: 1.7 }); strike(s, b, { kind: 'stampede', ...segment(s, s.pilot.u, 3), hurt: 20, seconds: 1.5 }); }
});

// --- B030 Omega : tout ce qu'on a appris ---------------------------------------------------------------------------------
let MEMORIES = {}; export const linkMemories = rules => { MEMORIES = Object.fromEntries(Object.entries(rules).filter(([id, r]) => id !== 'B030' && r.memory).map(([id, r]) => [id, r.memory])); };
// config.bossMemory : les boss que ce joueur a mis le plus de temps à battre.
const remembered = s => { const list = (s.config.bossMemory ?? []).filter(id => MEMORIES[id]); return list.length ? list : ['B001', 'B018', 'B020']; };
function limb(s, b, g, i, hp) {
  const q = g ?? place(s, b, (i - 1) * 0.6, 7); return annexe(s, b, 'appendice', { x: q.x + (i % 2 ? 1.2 : -1.2), z: q.z - 1.2 }, { hp: hp * b.k, grip: g, timer: 0, act(s, f, dt) {
    f.timer += dt; if (f.grip && f.grip.hp <= 0) { f.grip = anyGen(s); f.warned = false; f.timer = 0; if (f.grip) { f.x = f.grip.x + 1.2; f.z = f.grip.z - 1.2; } }
    if (!f.grip) { if (every({ t: f.timer }, dt, 4)) strike(s, b, { kind: 'lash', ...segment(s, s.pilot.u, 2.4), hurt: 16, seconds: 1.4, cancel: () => f.hp <= 0 }); return; }
    if (!f.warned) { f.warned = true; strikeGen(s, b, f.grip, { kind: 'grip', harm: 5, seconds: 2, cancel: () => f.hp <= 0 }); } f.attack = f.timer > 2;
      if (f.attack && every({ t: f.timer }, dt, 0.5)) s.hurtGen(f.grip, b.stage === 3 ? 2.4 : 1.6, b);
  }, onDeath: s => { if (b.stage === 1) wound(s, b, 0.022); } });
}
const recall = (s, b) => { const list = remembered(s); b.recalled = ((b.recalled ?? -1) + 1) % list.length; b.memory = list[b.recalled]; s.emit('memory',
  { foe: b, id: b.memory, name: bible.bosses[b.memory]?.name ?? 'Stalker Prime' }); MEMORIES[b.memory](s, b); };
export const B030 = make({
  depth: 23, unit: 100000, limits: [0.75, 0.5, 0.25, 0], cycle: [['linked'], ['reach', 'remember'], ['speak', 'judge', 'silent'], ['lastHope']],
  setup: (s, b) => { b.lastHope = 0; b.memory = null; b.lines = 0; },
  states: {
    linked: { soak: 0.5, in(s, b) { [-0.85, -0.3, 0.3, 0.85].forEach((k, i) => annexe(s, b, 'noeud', place(s, b, k, 12 + (i % 2) * 4), { hp: 1500 * b.k, sector: i, timer: 1 + i, act(s, f, dt) {
      // Quatre secteurs, quatre menaces : racine, onde, crachat, ombre.
      if ((f.timer -= dt) > 0) return; f.timer = 5; const cancel = () => f.hp <= 0, seg = { ...segment(s, s.pilot.u, 2.8), hurt: 18, seconds: 1.5, cancel };
      if (f.sector === 0) menace(s, b, { kind: 'root', harm: 30, seconds: 1.7, cancel }); else if (f.sector === 1) strike(s, b, { kind: 'wave', ...sideRail(s, pilotSide(s)), hurt: 22,
        seconds: 2.5, cancel }); else if (f.sector === 2) menace(s, b, { kind: 'acid', lob: 'acid', harm: 30, seconds: 1.7, cancel }); else strike(s, b, { kind: 'shadow', ...seg });
    }, onDeath: s => wound(s, b, 0.04) })); }, step: (s, b) => !annexes(s, b, 'noeud').length, to: 'unlinked' },
    unlinked: { time: 5.6, ...bare('core') }, forget: { time: 5.4, ...bare('core', { in: (s, b) => { b.memory = null; } }) },
    reach: { time: 1.6, in(s, b) { const list = alive(s), goals = []; for (let i = 0; i < 3; i++) goals.push(list.length ? list.splice(Math.floor(s.hordeRandom() * list.length),
      1)[0] : null); goals.forEach((g, i) => limb(s, b, g, i, 1100)); } },
    remember: { soak: 0.6, step(s, b, dt) { if (every(b, dt, 4, 0.2)) recall(s, b); return !annexes(s, b, 'appendice').length; }, to: 'forget' },
    speak: { time: 3.4, in: (s, b) => s.emit('bossVoice', { line: b.lines++, voice: 'Aurora', foe: b }), step: (s, b, dt) => {
      if (at(b, dt, 1.2)) menace(s, b, { kind: 'pulse', harm: 28, seconds: 1.8 }); } },
    judge: { time: 1.9, in(s, b) { const mine = Math.round(pilotK(s)) + 1, safe = pick(s, [0, 1, 2].filter(i => i !== mine));
      LANES.forEach((l, i) => { if (i !== safe) strike(s, b, { kind: 'judge', ...zoneRail(s, ...l), hurt: 26, seconds: 1.9 }); }); } },
    silent: { time: 4.4, ...bare('core', { in: (s, b) => wound(s, b, 0.012) }) },
    lastHope: { face: false, step(s, b, dt) {
      // Les armes ne le blessent plus. Seuls les générateurs font monter Last Hope ; l'enrage est suspendu.
      b.untouchable = true; s.bossTime -= dt; const live = alive(s), before = Math.floor(b.lastHope / 5); if (!live.length) return s.lose('reseau'); b.lastHope = Math.min(100,
        b.lastHope + dt * 2.7 * live.length / 8);
      if (Math.floor(b.lastHope / 5) > before && b.voices < 20) { const h = Object.values(bible.heroes)[b.voices]; s.emit('radio', { hero: h.name, index: b.voices, lastHope: b.lastHope });
        b.voices++; }
      if (every(b, dt, 2.5, 0.8) && annexes(s, b, 'appendice').length < 6) { const free = live.filter(g => !annexes(s, b).some(f => f.grip === g)); limb(s, b,
        free.length ? pick(s, free) : pick(s, live), Math.floor(s.hordeRandom() * 3), 1000); }
      if (every(b, dt, 4.2, 2)) strike(s, b, { kind: 'judge', ...segment(s, s.pilot.u, 3.2), hurt: 20, seconds: 1.6 }); if (every(b, dt, 9, 5)) recall(s, b);
      b.hp = Math.max(1, b.max * 0.25 * (1 - b.lastHope / 100)); if (b.lastHope >= 100) { s.emit('lastHope', { foe: b }); b.untouchable = false; s.hurt(b, b.hp + 1, { source: 'lastHope' }); }
    } }
  },
  onPhase: {
    1: (s, b) => dismiss(s, b), 2: (s, b) => { dismiss(s, b); b.memory = null; },
    3(s, b) {
      dismiss(s, b); b.memory = null; b.lastHope = 0; b.voices = 0; b.untouchable = true;
      // Elysium rebranche tout ce qui peut l'être : jusqu'à huit générateurs à tenir.
      const n = Math.min(8, s.map.slots.length); s.gens = s.gens.filter(g => g.hp > 0); for (const g of s.gens) g.hp = Math.max(g.hp, g.max * 0.7); for (const slot of s.freeSlots()) {
        if (s.gens.length >= n) break; const gen = s.makeGen('GEN01', slot); s.gens.push(gen); s.emit('build', { slot, gen }); }
    }
  },
  hit(s, b, c) { if (c.part?.zone === 'plate' && !b.open) c.value *= 0.5; },
  aim(s, b) { if (b.open) return defaultAim(s, b); const f = annexes(s, b).sort((a, c) => (a.grip?.hp ?? 999) - (c.grip?.hp ?? 999) || a.hp - c.hp)[0]; return f ? { foe: f,
    part: f.parts[0] } : b.untouchable ? null : { foe: b, part: part(b, 'mask') }; }
});

// --- Z076P Stalker Prime : l'écouter, l'éclairer ------------------------------------------------------------------------------
const PUDDLES = [-0.8, -0.45, -0.1, 0.25, 0.6, 0.9], visible = b => { b.hidden = false; b.cloak = 0; };
function flare(s, b, k) { prop(s, b, 'flare', place(s, b, k, 13), { k, y: 5.2, r: 0.6, hp: 150 * b.kp, label: 'Fusée éclairante', on(s, p) { s.emit('flare', { x: p.x, z: p.z });
  b.flares.push({ k: -k, left: 14 }); if (b.hidden && b.state !== 'strike') set(s, b, 'lit'); } }); }
const lost = more => ({ open: true, ...more, in: (s, b) => { b.bled = 0; b.fade = false; visible(b); const h = part(b, 'heart'); h.off = b.stage < 2; h.hot = !h.off; }, out: (s, b) => {
  part(b, 'heart').hot = false; part(b, 'heart').off = true; } });
export const Z076P = make({
  depth: 15, unit: 12000, limits: [0.68, 0.36, 0], cycle: [['stalk', 'strike'], ['lurk', 'stalk', 'strike'], ['stalk', 'strike', 'strike']],
  setup(s, b) { b.cloak = 1; b.hidden = true; b.flares = []; PUDDLES.forEach((k, i) => prop(s, b, 'puddle', place(s, b, k, 8 + (i % 3) * 3.5), { y: 0.05, r: 0, hp: 1e9 })); flare(s, b, 0.5); },
  states: {
    enter: { time: 2.4, in: (s, b) => { b.hidden = true; }, step: (s, b, dt) => { home(s, b, 0, 15, 7, dt); } },
    // Invisible : son cœur bat de plus en plus vite à mesure qu'il approche ; les flaques frémissent sous ses pas.
    stalk: { time: 4, soak: 0.3, in: (s, b) => { b.hidden = true; b.cloak = 1; b.found = 0; b.way = chance(s, 0.5) ? 1 : -1; b.heart = 0; }, step(s, b, dt) {
      home(s, b, b.way * (0.85 - b.t * 0.3), 14 - b.t * 1.6, 6, dt); if ((b.heart -= dt) <= 0) { b.heart = 1.1 - b.t * 0.17; s.emit('bossSound',
      { kind: 'heartbeat', x: b.x, z: b.z, near: b.t / 4, foe: b }); s.emit('ripple', { x: b.x, z: b.z }); } } },
    lurk: { time: 2.6, soak: 0.3, in: (s, b) => { b.hidden = true; b.cloak = 1; const q = place(s, b, pick(s, PUDDLES), 11); b.decoy = q; menace(s, b,
      { kind: 'claw', harm: 36, seconds: 1.9 }); }, step(s, b, dt) { home(s, b, -(b.way ?? 1) * 0.6, 13, 6, dt); if (every(b, dt, 0.8, 0.1)) {
      s.emit('bossSound', { kind: 'heartbeat', x: b.decoy.x, z: b.decoy.z, near: 0.4, decoy: true, foe: b }); s.emit('ripple', { x: b.x, z: b.z }); } } },
    strike: { time: 1.3, soak: 0.35, in(s, b) { b.hidden = false; b.cloak = 0.5; b.missed = true; const g = chance(s, 0.4) && anyGen(s); b.spot = g ? { x: g.x, z: g.z } : world(s, pilotU(s),
      1.5); if (g) strikeGen(s, b, g, { kind: 'claw', harm: 48, seconds: 1.5 }); else strike(s, b, { kind: 'claw', ...segment(s, s.pilot.u, 3.2), hurt: 30, seconds: 1.5,
      run: (_, t, got) => { b.missed = !got; } }); }, to: 'pounce' },
    pounce: { time: 0.5, step: (s, b, dt) => { go(s, b, b.spot, 26, dt, 1.4); }, to: (s, b) => (b.missed ? 'winded' : 'vanish') }, winded: { time: 1.8,
      ...lost({ step: (s, b, dt) => { if (b.t > 1.6) home(s, b, 0, 13, 9, dt); } }) }, lit: { time: 3, ...lost({}) },
    vanish: { time: 1, in: (s, b) => { b.hidden = true; b.cloak = 1; }, step: (s, b, dt) => { home(s, b, 0, 15, 12, dt); } }
  },
  each(s, b, dt) { if (b.fade && b.open) { b.fade = false; return set(s, b, 'vanish'); } for (const f of b.flares) if ((f.left -= dt) <= 0) flare(s, b, f.k);
    b.flares = b.flares.filter(f => f.left > 0); },
  // Une ouverture ne dure pas au-delà de 8,5 % de ses PV : touché, il s'efface.
  hit(s, b, c) { if (b.open && (b.bled += c.value) > b.max * 0.085) { c.value = Math.max(1, c.value); b.fade = true; } if (b.state === 'stalk' && (b.found += c.value) > b.max * 0.3) {
    s.emit('found', { foe: b }); set(s, b, 'lit'); } },
  aim(s, b) { const f = (b.state === 'stalk' || b.state === 'lurk') && propsOf(s, b, 'flare').sort((a, c) => Math.abs(a.x - s.pilot.x) - Math.abs(c.x - s.pilot.x))[0]; return f ? {
    prop: f } : defaultAim(s, b); },
  memory: (s, b) => { s.emit('bossSound', { kind: 'heartbeat', x: b.x, z: b.z, near: 1, foe: b }); strike(s, b, { kind: 'claw', ...segment(s, s.pilot.u, 3.2), hurt: 26, seconds: 1.4 }); }
});
