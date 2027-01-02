// B023 à B026 : le code couleur, le désarmement, l'habitude, l'inévitable.
import { gap, local, front, reach, place, go, home, put, part, show, struck, wear, segment, zoneRail, sideRail, pilotSide, pilotK, strike, alive, anyGen, strikeGen, menace, annexe, annexes,
  dismiss, prop, propsOf, clearProps, every, deflect, chance, pick, wound, set, shift, make, defaultAim } from './kit.js';
import { notice } from '../modes/tools.js';

const expose = id => ({ open: true, in: (s, b) => { show(b, true, id); part(b, id).hot = true; }, out: (s, b) => { show(b, false, id); part(b, id).hot = false; } });
const LANES = [[-1.05, -0.36], [-0.34, 0.34], [0.36, 1.05]];

// --- B023 Cyber Tyrant : jouer sans interface ----------------------------------------------------------
function emitters(s, b) { clearProps(s, b, 'emitter'); const order = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(s.hordeRandom() * (i + 1)); [order[i],
  order[j]] = [order[j], order[i]]; }
  order.forEach((code, i) => prop(s, b, 'emitter', place(s, b, (i - 1) * 0.55, 12), { code, y: 1.5, r: 0.75, hp: 620 * b.kp, label: ['Émetteur cyan ●', 'Émetteur ambre ▲',
    'Émetteur rouge ■'][code], on: s => { if (b.state === 'coded') set(s, b, code === b.code ? 'decoded' : 'punish'); } })); }
const zap = (s, b) => (chance(s, 0.5) ? menace(s, b, { kind: 'laser', harm: 32, seconds: 1.5 }) : strike(s, b, { kind: 'laser', ...segment(s, s.pilot.u, 2.8), hurt: 22, seconds: 1.3 }));
const hack = (s, b, on) => { if (!!b.hudHack === on) return; b.hudHack = on; s.emit('hudHack', { on, foe: b }); };
export const B023 = make({
  depth: 19, limits: [0.68, 0.36, 0], cycle: [['coded'], ['swarm'], ['hack']],
  setup: (s, b) => { b.code = 0; },
  states: {
    coded: { time: 9, in(s, b) { b.code = (b.code + 1 + Math.floor(s.hordeRandom() * 2)) % 3; show(b, true, 'shield'); emitters(s, b); s.emit('code', { code: b.code, foe: b }); }, step(s, b,
      dt) { home(s, b, Math.sin(b.t * 0.5) * 0.4, 18, 3, dt); if (every(b, dt, 3.2, 1)) zap(s, b); }, to: 'punish' },
    punish: { time: 1.8, in(s, b) { strike(s, b, { kind: 'pulse', ...sideRail(s, b.side = pilotSide(s)), hurt: 26, seconds: 2.4 }); menace(s, b, { kind: 'pulse', harm: 40, seconds: 1.7 }); } },
    decoded: { time: 5.4, ...expose('reactor'), in(s, b) { clearProps(s, b); show(b, false, 'shield'); expose('reactor').in(s, b); wound(s, b, 0.02); } },
    swarm: { in(s, b) { show(b, true, 'shield'); b.code = 0; [0, 1, 2, 0].forEach((code, i) => annexe(s, b, 'drone', place(s, b, (i - 1.5) * 0.4, 14), { hp: 740 * b.k, code, rank: i,
      timer: 1 + i, act(s, f, dt) {
      const a = s.bossTime * 0.7 + i * 1.57, q = place(s, b, Math.sin(a) * 0.75, 11 + Math.cos(a) * 3); go(s, f, q, 6, dt); f.y = 3.2 + Math.sin(a * 2) * 0.6;
        f.heading = Math.atan2(s.pilot.x - f.x, s.pilot.z - f.z); f.lit = f === annexes(s, b, 'drone').sort((x, y) => x.rank - y.rank)[0]; if (f.lit) b.code = code;
        if ((f.timer -= dt) <= 0) { f.timer = 5; const cancel = () => f.hp <= 0; if (chance(s, 0.5)) menace(s, b, { kind: 'laser', harm: 20, seconds: 1.5, cancel }); else strike(s, b,
        { kind: 'laser', ...segment(s, s.pilot.u, 2), hurt: 16, seconds: 1.3, cancel }); }
    }, onHit(s, f, c) { if (!f.lit) c.value *= 0.3; } })); }, step(s, b, dt) { home(s, b, 0, 20, 5, dt); return !annexes(s, b, 'drone').length; }, to: 'decoded' },
    // L'interface tombe : seules les annonces dans le monde et le son restent vrais.
    hack: { in(s, b) { const a = part(b, 'antenna'); a.off = false; a.hp = a.max; a.hot = true; show(b, true, 'shield'); hack(s, b, true); }, step(s, b, dt) {
      home(s, b, Math.sin(b.t * 0.6) * 0.5, 17, 3, dt); if (every(b, dt, 2.4, 0.8)) zap(s, b); } },
    rebooting: { time: 5.6, ...expose('reactor'), in(s, b) { show(b, false, 'shield'); hack(s, b, false); expose('reactor').in(s, b); wound(s, b, 0.03); s.emit('reboot', { foe: b }); } }
  },
  onPhase: { 1: (s, b) => clearProps(s, b), 2: (s, b) => dismiss(s, b) },
  hit(s, b, c) { const a = part(b, 'antenna'); if (struck(c, [a])) { const v = c.value; deflect(s, b, c); if (wear(s, b, a, v)) set(s, b, 'rebooting'); return;
    } if (c.part?.id === 'shield' || (c.area && !part(b, 'shield').off)) deflect(s, b, c); },
  aim(s, b) { const e = b.state === 'coded' && propsOf(s, b, 'emitter').find(p => p.code === b.code); if (e) return { prop: e }; const f = annexes(s, b, 'drone').find(o => o.lit);
    return f ? { foe: f, part: f.parts[0] } : defaultAim(s, b); },
  end: (s, b) => hack(s, b, false), memory: zap
});

// --- B024 War Machine : désarmer -------------------------------------------------------------------------------
const MODULES = { modGun: 'gun', modRocket: 'rocket', modMortar: 'mortar' }, mounted = b => Object.keys(MODULES).filter(id => !part(b, id).off);
const NAMES = { modGun: 'Canon arraché', modRocket: 'Lance-roquettes arraché', modMortar: 'Mortier arraché' };
// Un module au sol reste utilisable : un tir le fait feu sur la machine, puis il refroidit huit secondes.
function fallen(s, b, id, k) { const q = place(s, b, k, 12); prop(s, b, 'module', q, { module: id, k, y: 0.8, r: 0.8, hp: 480 * b.kp, label: NAMES[id], on(s, p) {
  s.emit('arc', { kind: 'module', a: { x: p.x, y: 0.9, z: p.z }, b: { x: b.x, y: 2.4, z: b.z } }); wound(s, b, 0.03); (b.rearm ??= []).push({ id, k, left: 8 }); if (!b.open) set(s, b,
    'disarmed'); } }); }
const guns = {
  gun: (s, b) => { for (const [i, o] of [0, 0.42].entries()) strike(s, b, { kind: 'gun', ...segment(s, s.pilot.u + o * 14 * (pilotK(s) > 0 ? -1 : 1), 2.5), hurt: 20, seconds: 1.3 + i * 0.6,
    cancel: () => b.stage < 2 && part(b, 'modGun').off }); },
  rocket: (s, b) => menace(s, b, { kind: 'rocket', lob: 'rocket', arc: 2, harm: 50, seconds: 1.8, cancel: () => b.stage < 2 && part(b, 'modRocket').off }),
  mortar: (s, b) => { const cancel = () => b.stage < 2 && part(b, 'modMortar').off; strike(s, b, { kind: 'mortar', lob: 'shell', arc: 9, ...zoneRail(s, ...pick(s, LANES)), hurt: 24,
    seconds: 2, cancel }); menace(s, b, { kind: 'mortar', lob: 'shell', arc: 9, harm: 30, seconds: 2.2, cancel }); }
};
const armed = name => ({ time: 2.1, in: (s, b) => { b.weaponUp = Object.keys(MODULES).find(k => MODULES[k] === name); for (const id of mounted(b)) part(b, id).hot = id === b.weaponUp;
  guns[name](s, b); } });
export const B024 = make({
  tough: 1.16,
  depth: 18, limits: [0.68, 0.36, 0], cycle: [['scan'], ['salvage', 'scan'], ['berserk', 'cooling']],
  setup: (s, b) => { for (const id of mounted(b)) part(b, id).hot = true; },
  states: {
    scan: { time: 1, step: (s, b, dt) => { home(s, b, Math.sin(s.bossTime * 0.4) * 0.4, 17, 2.5, dt); }, to(s, b) { const list = mounted(b); if (list.length) return MODULES[pick(s, list)];
      menace(s, b, { kind: 'ram', harm: 34, seconds: 1.6 }); return null; } },
    gun: armed('gun'), rocket: armed('rocket'), mortar: armed('mortar'), disarmed: { time: 4, ...expose('core') },
    salvage: { time: 5, in: (s, b) => { b.prize = propsOf(s, b, 'module')[0] ?? null; if (chance(s, 0.6)) strike(s, b, { kind: 'debris', ...segment(s, s.pilot.u, 3), hurt: 20,
      seconds: 1.5 }); }, step(s, b, dt) { const p = b.prize; if (!p) return b.t > 1.5; return p.hp > 0 && go(s, b, p, 1.7, dt, 1.6); },
      to(s, b) { const p = b.prize; if (p?.hp > 0) { const m = part(b, p.module); m.off = false; m.hp = m.max * 0.5; m.hot = true; s.props = s.props.filter(o => o !== p); s.emit('propOut',
        { prop: p }); s.emit('refit', { foe: b, part: m.id }); } return null; } },
    // Autonome : il tire partout, y compris là où il n'y a personne. Chaque module arraché retire des tirs.
    berserk: { time: 5.4, step(s, b, dt) { home(s, b, Math.sin(s.bossTime) * 0.5, 15, 5, dt); if (every(b, dt, 1.6, 0.2)) { const n = 1 + mounted(b).length;
      for (let i = 0; i < n; i++) { if (chance(s, 0.4)) menace(s, b, { kind: 'rocket', lob: 'rocket', harm: 16, seconds: 1.6 }); else { const k = s.hordeRandom() * 1.8 - 0.9;
      strike(s, b, { kind: 'gun', ...zoneRail(s, k - 0.1, k + 0.1), hurt: 16, seconds: 1.4 }); } } } } },
    cooling: { time: 4.4, ...expose('core') }
  },
  onPhase: { 1(s, b) { clearProps(s, b); b.rearm = []; Object.keys(MODULES).forEach((id, i) => { const m = part(b, id); m.off = true; m.hot = false; fallen(s, b, id, (i - 1) * 0.6); }); },
    2(s, b) { clearProps(s, b); b.rearm = []; for (const id of Object.keys(MODULES)) { const m = part(b, id); m.off = false; m.hp = m.max * 0.7; m.hot = true; } s.emit('refit', { foe: b,
    part: 'all' }); } },
  each(s, b, dt) { if (b.stage === 1) for (const r of [...(b.rearm ?? [])]) if ((r.left -= dt) <= 0) { b.rearm = b.rearm.filter(o => o !== r); if (part(b, r.id).off) fallen(s, b, r.id, r.k); } },
  hit(s, b, c) {
    const p = struck(c, Object.keys(MODULES).map(id => part(b, id))); if (!p) { if (!b.open) c.value *= 0.7; return; } const v = c.value; if (c.part) deflect(s, b, c); if (!wear(s, b, p, v)) return;
    wound(s, b, 0.03); s.emit('disarm', { foe: b, part: p.id }); if (b.stage < 2) fallen(s, b, p.id, pick(s, [-0.6, 0, 0.6])); if (!b.stage && !mounted(b).length) wound(s, b, 1);
      else if (!b.open) set(s, b, 'disarmed');
  },
  aim(s, b) { const m = b.stage === 1 && !b.open && (b.prize?.hp > 0 && s.props.includes(b.prize) ? b.prize : propsOf(s, b, 'module')[0]); if (m) return { prop: m };
    if (b.open) return defaultAim(s, b); const p = mounted(b).map(id => part(b, id)).sort((a, c) => a.hp - c.hp)[0]; return p ? { foe: b, part: p } : { foe: b, part: part(b, 'hull') }; },
  memory: (s, b) => { strike(s, b, { kind: 'gun', ...segment(s, s.pilot.u, 2.6), hurt: 22, seconds: 1.3 }); menace(s, b, { kind: 'rocket', lob: 'rocket', harm: 34, seconds: 1.8 }); }
});

// --- B025 Prototype X : changer d'habitude --------------------------------------------------------------------------
const ZONES = ['head', 'torso', 'leg'], GUARD = { head: ['guardHead'], torso: ['guardBody'], leg: ['guardLegL', 'guardLegR'] },
  zoneOf = c => (c.area ? 'torso' : c.part?.id.startsWith('guard') ? ZONES.find(z => GUARD[z].includes(c.part.id)) : c.zone === 'head' ? 'head' : c.zone === 'leg' ? 'leg' : 'torso');
const habit = b => [...ZONES].sort((x, y) => b.study[y] - b.study[x]), place3 = b => [-1, 0, 1].sort((x, y) => b.lanes[y + 1] - b.lanes[x + 1]);
function guard(s, b, zones) { b.strain = 0; b.adapt = { zone: zones[0], zones, third: place3(b)[0] }; for (const z of ZONES) show(b, zones.includes(z), ...GUARD[z]); b.fresh = 0;
  for (const z of ZONES) b.study[z] *= 0.35; b.lanes = b.lanes.map(v => v * 0.4); s.emit('adapt', { foe: b, zone: zones[0], zones, third: b.adapt.third }); }
const PLACES = { head: 'head', torso: 'chest', leg: 'kneeL' };
export const B025 = make({
  depth: 16, limits: [0.7, 0.38, 0], cycle: [['observe', 'probe', 'still'], ['adapt', 'counter', 'observe'], ['specialize', 'counter', 'observe', 'counter']],
  setup: (s, b) => { b.study = { head: 0, torso: 0, leg: 0 }; b.lanes = [0, 0, 0]; b.fresh = 0; b.adapt = null; },
  states: {
    observe: { time: (s, b) => (b.stage ? 2.6 : 3.6), step: (s, b, dt) => { home(s, b, pilotK(s) * 0.7, 15, 3, dt); } }, probe: { time: 1.6,
      in: (s, b) => { if (chance(s, 0.5)) menace(s, b, { kind: 'spike', harm: 34, seconds: 1.5 }); else strike(s, b, { kind: 'spike', ...segment(s, s.pilot.u, 3), hurt: 22, seconds: 1.4 }); } },
    still: { time: 3, ...expose('lens') }, confused: { time: 4.6, ...expose('lens'), in(s, b) { for (const z of ZONES) show(b, false, ...GUARD[z]); b.adapt = null; wound(s, b, 0.03);
      expose('lens').in(s, b); s.emit('habitBroken', { foe: b }); } },
    adapt: { time: 1.4, in: (s, b) => guard(s, b, [habit(b)[0]]) }, specialize: { time: 1.5, in: (s, b) => guard(s, b, habit(b).slice(0, 2)) },
    // Il frappe le tiers du rail où vous passez le plus de temps ; en phase III, un deuxième.
    counter: { time: 1.9, in(s, b) { const list = place3(b).slice(0, b.stage === 2 ? 2 : 1); for (const t of list) strike(s, b,
      { kind: 'spike', ...zoneRail(s, ...LANES[t + 1]), hurt: 19, seconds: 1.8 }); menace(s, b, { kind: 'spike', harm: 34, seconds: 1.7 }); } }
  },
  onPhase: { 1: (s, b) => show(b, false, 'lens'), 2: (s, b) => show(b, false, 'lens') },
  each(s, b, dt) { b.lanes[(pilotK(s) < -0.33 ? 0 : pilotK(s) > 0.33 ? 2 : 1)] += dt; },
  hit(s, b, c) {
    const z = zoneOf(c), v = c.value / (c.zone === 'head' ? 2 : c.zone === 'leg' ? 0.8 : 1); if (!b.open) b.study[z] += v; if (b.adapt?.zones.includes(z) && !b.open) {
      // La plaque ne laisse rien passer, mais s'acharner dessus finit par le déséquilibrer, bien plus tard qu'en changeant de cible.
      deflect(s, b, c); if ((b.strain = (b.strain ?? 0) + v) > b.max * (c.area ? 0.07 : 0.13)) { b.strain = 0; set(s, b, 'confused'); } return; }
    if (b.adapt && !b.open && (b.fresh += v) > b.max * (b.stage === 2 ? 0.045 : 0.05)) set(s, b, 'confused');
  },
  aim(s, b) { if (b.open || !b.stage) return b.stage || b.open ? defaultAim(s, b) : { foe: b, part: part(b, 'chest') }; const z = ['torso', 'head',
    'leg'].find(o => !b.adapt?.zones.includes(o)); return { foe: b, part: part(b, PLACES[z]) }; },
  memory: (s, b) => strike(s, b, { kind: 'spike', ...zoneRail(s, ...LANES[pilotK(s) < -0.33 ? 0 : pilotK(s) > 0.33 ? 2 : 1]), hurt: 24, seconds: 1.8 })
});

// --- B026 Behemoth : ralentir l'inévitable -----------------------------------------------------------------------------
const FAR = 72, NEAR = 13, PACE = (FAR - NEAR) / 90;
const bow = (b, k) => { for (const id of ['head', 'mouth']) { const p = part(b, id), o = b.base.find(q => q.id === id); p.y = o.y - 5.2 * k; p.z = o.z + 2.6 * k; } };
const advance = (s, b, dt, k = 1) => { b.distance = Math.max(NEAR, b.distance - PACE * k * dt * (b.slow > 0 ? 0.85 : 1)); };
// Un pas = un secteur : le tiers du rail et tous les générateurs qui s'y trouvent. L'annonce compte ceux qui tombent vraiment ; un secteur déjà vide ne s'annonce pas (D206).
function stomp(s, b, sector) { b.sector = sector; const lane = LANES[sector + 1], mid = (lane[0] + lane[1]) / 2, q = place(s, b, mid, 9), cancel = () => b.state === 'stagger', t0 = s.map.tracks[0];
  const hit = g => Math.abs(gap(t0, local(s, g.x, g.z).u, front(s, b)) / reach(s) - mid) < 0.36, marks = s.config.gaps === false ? [] : alive(s).filter(hit).map(g => ({ x: g.x, z: g.z }));
  strike(s, b, { kind: 'step', ...zoneRail(s, ...lane), hurt: 30, seconds: 2.6, cancel, marks, label: marks.length ? 'Secteur visé' : '', run() { const old = s.config.gaps === false, before = alive(s).length;
    for (const g of alive(s)) if (hit(g)) s.hurtGen(g, old ? 46 : g.max * 5, b); if (old) return s.emit('sectorDown', { sector, x: q.x, z: q.z });
    const lost = before - alive(s).length; if (lost) { s.emit('sectorDown', { sector, lost, x: q.x, z: q.z }); notice(s, 'Secteur détruit', `${lost} générateur${lost > 1 ? 's' : ''} en moins`, { x: q.x, z: q.z }); } } }); }
export const B026 = make({
  tough: 1.12,
  depth: FAR, limits: [0.68, 0.36, 0], cycle: [['approach'], ['step'], ['tower', 'fists', 'roarLow']],
  setup: (s, b) => { b.distance = FAR; b.sector = 0; put(s, b, 0, FAR); for (const id of ['kneeL', 'kneeR']) part(b, id).hot = true; },
  states: {
    enter: { time: 1.2 },
    approach: { step(s, b, dt) { advance(s, b, dt); if (every(b, dt, 4.4, 1.2)) (chance(s, 0.55) ? menace(s, b, { kind: 'rock', lob: 'rock', arc: 12, harm: 38, seconds: 2.4 }) : strike(s, b,
      { kind: 'rock', lob: 'rock', arc: 12, ...segment(s, s.pilot.u, 3.2), hurt: 24, seconds: 2 })); } },
    step: { time: 4.2, in: (s, b) => stomp(s, b, chance(s, 0.4) || !alive(s).length ? Math.round(pilotK(s)) : pick(s, [-1, 0, 1])), step: (s, b, dt) => { if (b.t > 2) advance(s, b, dt, 1.9); } },
    // Un genou qui cède le retarde de cinq secondes et de trois mètres.
    stagger: { time: 4.4, open: true, in: (s, b) => { bow(b, 0.7); part(b, 'mouth').off = false; part(b, 'mouth').hot = true; for (const id of ['kneeL', 'kneeR']) part(b, id).hot = false;
      wound(s, b, 0.03); s.emit('kneeDown', { foe: b }); }, step: (s, b, dt) => { b.distance = Math.min(FAR, b.distance + 0.7 * dt); }, out: (s, b) => { bow(b, 0); show(b, false, 'mouth');
      for (const id of ['kneeL', 'kneeR']) { const p = part(b, id); p.off = false; p.hp = p.max; p.hot = true; } } },
    tower: { time: 1.2 }, fists: { time: 2, in(s, b) { const safe = Math.floor(s.hordeRandom() * 3);
      LANES.forEach((l, i) => { if (i !== safe) strike(s, b, { kind: 'fist', ...zoneRail(s, ...l), hurt: 28, seconds: 1.9 }); }); const g = anyGen(s); if (g) strikeGen(s, b, g,
      { kind: 'fist', r: 3.4, harm: 60, seconds: 1.9 }); } },
    roarLow: { time: 3.8, open: true, in: (s, b) => { show(b, true, 'mouth'); part(b, 'mouth').hot = true; for (const id of ['kneeL', 'kneeR']) part(b, id).hot = false; }, step: (s,
      b) => bow(b, Math.min(1, b.t * 2.5, (3.8 - b.t) * 2.5)), out: (s, b) => { bow(b, 0); show(b, false, 'mouth'); for (const id of ['kneeL', 'kneeR']) part(b, id).hot = true; } }
  },
  onPhase: { 1: (s, b) => { b.distance = Math.min(b.distance, 40); }, 2: (s, b) => { b.distance = Math.min(b.distance, 24); } },
  each(s, b, dt) {
    if (b.stage === 2) b.distance = Math.max(NEAR, b.distance - 6 * dt); const l = place(s, b, 0, b.distance); go(s, b, l, 14, dt, 0.01);
    // L'inévitable : il change de phase en arrivant, même en pleine santé.
    if ((!b.stage && b.distance <= 38) || (b.stage === 1 && b.distance <= NEAR + 1)) { s.emit('arrived', { foe: b, stage: b.stage + 1 }); shift(s, b); }
  },
  hit(s, b, c) { const p = struck(c, ['kneeL', 'kneeR'].map(id => part(b, id))); if (p && !b.open && b.state !== 'roar' && b.state !== 'enter' && wear(s, b, p, c.value)) { p.off = false;
    set(s, b, 'stagger'); } else if (!b.open) c.value *= 0.45; },
  aim: (s, b) => defaultAim(s, b), memory: (s, b) => stomp(s, b, Math.round(pilotK(s)))
});
