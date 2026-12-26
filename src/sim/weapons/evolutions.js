// Les 180 évolutions. tune : modifie la fiche de l'arme ; stats et on : effet ordinaire du moteur. Une seule active par partie.
// Les effets ne valent que pour l'arme principale (mine). 'touch', 'after', 'shot', 'frozen' s'ajoutent à ceux de l'arme.
import { bible } from '../core.js';
import { BPM } from '../cards/tools.js';
import { critical, spread } from './table.js';
import { acid, blast, burn, charm, closest, distract, interceptAt, interrupt, isArmored, isBurning, isElite, isFrozen, isImplant, isMutant, later, lay, lift, mem, middle, mine, muzzle, near,
  stagger, suppress, towards, wall } from './tools.js';
import { FIRE } from './fire.js';

const when = (test, k) => ({ damage: (s, c) => (mine(c) && test(c.foe, s, c) ? k : 0) });
const ammo = (s, n) => { s.gun.ammo = Math.min(s.magazine, s.gun.ammo + n); };
const cool = (s, n) => { s.gun.heat = Math.max(0, s.gun.heat - n); };
const rest = (s, key, seconds) => { const m = mem(s); if (s.time < (m[key] ?? 0)) return false; m[key] = s.time + seconds; return true; };
const still = s => s.pilot.still > 0.3;
const pushAll = (s, x, z, r, k) => { for (const f of near(s, x, z, r)) { const l = Math.hypot(f.x - x, f.z - z) || 1; s.push(f, (f.x - x) / l * k, (f.z - z) / l * k); } };
const unlock = s => { s.gun.locked = false; s.emit('cooled'); };
const guardGen = (s, g, seconds) => { g.guard = Math.max(g.guard ?? 0, seconds); s.emit('guard', { gen: g, seconds }); };
export const isDay = s => ['MET01', 'MET02', 'MET07'].includes(s.weather) && !/nuit|noir|néon|crépuscule|lune|lampion|tunnel|sombre/i.test(bible.maps[s.map.id]?.light ?? '');
const E = {};
const e = (id, a, b, c) => { E[`${id}-E01`] = a; E[`${id}-E02`] = b; E[`${id}-E03`] = c; };

e('W001', { stats: { magazine: 1 } }, { stats: { spread: -0.5 } }, { stats: { reload: -0.35 } });
e('W002', { stats: when((f, s, c) => c.zone === 'leg', 0.5) }, { tune: w => ({ push: w.push * 2 }) }, { stats: { pilotDamage: -0.1 } });
e('W003', { stats: { damage: (s, c) => (mine(c) ? Math.min(0.25, s.combo * 0.01) : 0) } }, { tune: () => ({ touch: [(s, c) => { c.foe.traced = 4; }] }) }, { stats: { comboTime: 1 } });
// Perce 50 % : la plaque n'arrête plus que la moitié de ce qu'elle arrêtait.
e('W004', { stats: { platePierce: (s, c) => (mine(c) ? 0.5 : 0) } }, { stats: { spread: s => (still(s) ? -0.7 : 0), heat: s => (still(s) ? -0.1 : 0) } }, { stats: { credits: (s, c) => (c?.foe && isArmored(c.foe) ? 0.2 : 0) } });
e('W005', { tune: () => ({ pierce: 1 }) }, { stats: { quiet: 1, ...when((f, s, c) => f.hp >= f.max && !f.attack, 0.1) } }, { stats: { heat: -0.25 } });
e('W006', { tune: () => ({ element: 'Corrosion', acid: 25 }) },
  { tune: () => ({ shot: [(s, c) => { if (!c.r.hit) return; const f = closest(near(s, c.r.end.x, c.r.end.z, 6, c.foe), c.r.end.x, c.r.end.z); if (f) { const b = middle(f);
    s.damage(f, 'torso', 1, b, c.aim.d, 12, { damage: c.w.damage * 0.6, source: 'main', weapon: { ...c.w, shot: null } }); c.out.ends = [c.r.end, b]; } }] }) }, { stats: { heat: -0.35, cooling: 0.15 } });
e('W007', { stats: { damage: (s, c) => (mine(c) && critical(s) ? 0.2 : 0) } }, { tune: () => ({ touch: [(s, c) => { if (c.zone === 'torso' || c.zone === 'plate') s.slow(c.foe, 0.35, 1);
  }] }) }, { on: { kill: (s, c) => { if (c.zone === 'head') s.earn(1, c); } } });
e('W008', { stats: when(isElite, 0.3) }, { stats: { spread: s => (s.gun.firing > 2 ? -1 : 0) } }, { stats: { heat: 0.5 }, on: { shot: (s, c) => { c.ammo = 0; } } });

e('W009', { stats: { damage: (s, c) => (mine(c) ? Math.min(0.4, Math.floor((s.gun.mem?.run ?? 0) / 10) * 0.02) : 0) } }, { stats: { spread: -0.4 } }, { stats: { cooling: s => (s.gun.firing ? 0 : 0.7) } });
e('W010', { stats: { limbs: 2 } }, { stats: { pierce: s => (s.gun.sweep > 0.2 ? 2 : 0) } }, { stats: { reload: -0.3 } });
e('W011', { on: { shot: (s, c) => { if (c.last) c.burst = 12; } } }, { tune: () => ({ push: 0.06 }) }, { stats: { railSpeed: 0.1 } });
e('W012', { stats: when((f, s) => s.gun.heat > 80, 0.4) }, { tune: () => ({ touch: [(s, c) => { for (const f of near(s, c.foe.x, c.foe.z, 2)) s.slow(f, 0.35, 0.8); }] }) },
  { on: { overheat: s => { const p = s.pilot; blast(s, { x: p.x, z: p.z - 6, r: 11, damage: 180, kind: 'vapeur', knock: 6, falloff: 0.3 }); } } });
e('W013', { tune: () => ({ arcJumps: 3 }) }, { tune: () => ({ arcEach: (s, f) => { interrupt(s, f, 2); stagger(s, f, 0.6, 0.6); } }) }, { tune: () => ({ arcDone: s => { s.active.cooldown = Math.max(0,
  s.active.cooldown - 0.6); s.energy = Math.min(100, s.energy + 0.4); } }) });
e('W014', { tune: () => ({ rampCap: 99 }) }, { tune: () => ({ intercept: 0.9 }) }, { on: { overheat: s => { const g = s.gun; if (g.freeOverheat === s.day) return; g.freeOverheat = s.day; g.heat = 40;
  unlock(s); } } });

e('W015', { stats: when(isArmored, 0.5) }, { tune: () => ({ after: [(s, c) => { for (const f of near(s, c.x, c.z, 2)) stagger(s, f, 0.6, 1);
  }] }) }, { tune: () => ({ after: [(s, c) => { if (c.kills.length >= 3) ammo(s, 1); }] }) });
e('W016', { stats: when((f, s, c) => f.boss && c.zone === 'leg', 0.5) }, { tune: () => ({ after: [(s, c) => lay(s, { kind: 'quake', x: c.x, z: c.z, r: 3.5, life: 3, slow: 0.5 })] }) }, {
  tune: () => ({ after: [(s, c) => { if (c.foes.length && rest(s, 'preload', 2)) s.gun.cooldown = 0; }] }) });
e('W017', { tune: () => ({ freezeAt: 4, freezeFor: 1.4 }) },
  { tune: () => ({ touch: [(s, c, w) => { if (c.area) return; blast(s, { x: c.foe.x, y: c.p.y, z: c.foe.z, r: 3, damage: w.damage * 0.35, element: 'Glace', kind: 'éclats', knock: 0, direct: c.foe }); }] }) },
  { tune: () => ({ touch: [(s, c) => { if (rest(s, 'wall', 6)) lay(s, { kind: 'iceWall', x: c.foe.x, z: c.foe.z + 1.8, r: 1.7, life: 5, slow: 0.3, step: wall }, 2); }] }) });
e('W018', { tune: () => ({ after: [(s, c) => { for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.4; s.launch({ x: c.x, y: c.y + 0.4, z: c.z, vx: Math.cos(a) * 6, vy: 4, vz: Math.sin(a) * 6,
  g: 14, r: 0.2, radius: 1.6, damage: c.p.damage * 0.25, element: 'Plasma', kind: 'plasmaShard', life: 2, fragment: true }); } }] }) },
  { tune: () => ({ after: [(s, c) => lay(s, { kind: 'darkPlasma', x: c.x, z: c.z, r: 2.6, life: 4, dps: 55, element: 'Plasma' }, 4)] }) }, { tune: () => ({ after: [(s, c) => {
    if (c.kills.length) cool(s, 20); }] }) });
e('W019', { tune: () => ({ after: [(s, c) => { const n = near(s, c.x, c.z, c.w.wellR); for (const f of n) if (n.length > 1) s.damage(f, 'torso', 1, middle(f), { x: 0, y: -1, z: 0 }, 12, {
  damage: c.p.damage * Math.min(0.8, 0.12 * n.length), element: 'Gravité', area: true }); }] }) }, { tune: () => ({ wellLife: 3 }) },
  { tune: () => ({ steps: [(s, p) => interceptAt(s, p.x, p.y, p.z, 2.6, true)], after: [(s, c) => interceptAt(s, c.x, 1, c.z, 5, true)] }) });
e('W020', { stats: when(f => f.boss && f.hp < f.max * 0.5, 1) }, { tune: () => ({ after: [(s, c) => { for (const f of near(s, c.x, c.z, 4.5)) suppress(s, f, 5);
  lay(s, { kind: 'nullZone', x: c.x, z: c.z, r: 4.5, life: 5, slow: 0.2, step: (s, o) => { for (const f of near(s, o.x, o.z, o.r)) if (f.mutation) suppress(s, f, 2); } }, 2);
  }] }) }, { stats: { fireRate: s => (still(s) ? 0.5 : 0) } });

e('W021', { stats: { headMult: 0.35 } }, { tune: () => ({ slowBy: 0.5, slowFor: 2 }) }, { stats: { credits: (s, c) => (c?.foe && isElite(c.foe) ? 0.3 : 0) } });
e('W022', { on: { hit: (s, c) => { if (mine(c) && c.zone === 'head') mem(s).free = true; }, shot: (s, c) => { const m = mem(s); if (m.free) { m.free = false; c.ammo = c.heat = 0; m.quick = true;
  } } }, stats: { fireRate: s => (s.gun.mem?.free ? 1.2 : 0) } }, { stats: { reveal: 1, ...when((f, s, c) => c.distance > 20, 0.08) } }, { stats: { reload: -0.3 } });
e('W023', { tune: () => ({ pierce: 30 }), stats: { fullPierce: 1 } }, { tune: () => ({ touch: [(s, c) => { stagger(s, c.foe, 1, 1);
  }] }) }, { stats: { reveal: 1, ...when((f, s, c) => c.zone === 'weak' || c.zone === 'head', 0.15) } });
e('W024', { stats: when(f => f.hp >= f.max, 0.6) },
  { tune: () => ({ touch: [(s, c) => { if (!rest(s, 'smoke', 1.5)) return; lay(s, { kind: 'smoke', x: c.foe.x, z: c.foe.z, r: 3, life: 3 }, 3);
    for (const f of near(s, c.foe.x, c.foe.z, 3)) distract(s, f, 2.5); }] }) },
  // Une agrippe sur deux échoue, sans tirer au hasard pour rester rejouable.
  { stats: { noGrip: s => s.nextId % 2, evade: 0.1 } });
e('W025', { stats: when(isMutant, 0.4) }, { tune: () => ({ noRegen: 5 }) }, { stats: { samples: 1 } });
e('W026', { stats: { fullPierce: 1 }, on: { shot: s => { mem(s).line = 0; }, hit: (s, c) => { if (c.source !== 'main' || c.area) return; const m = mem(s);
  c.value *= 1 + 0.25 * Math.min(4, m.line ?? 0); m.line = (m.line ?? 0) + 1; } } }, { stats: { foeSpeed: s => (s.precise ? -0.4 : 0) } }, { on: { kill: (s, c) => { if (mine(c)) s.gun.ammo = s.magazine; } } });

e('W027', { stats: { damage: (s, c) => (mine(c) ? Math.min(0.5, 0.1 * (s.gun.blastSet?.size ?? 0)) : 0) } }, { tune: () => ({ push: 0.09 }) },
  { on: { step: (s, c) => { const g = s.gun; if (g.reload <= 0 || !c.input.fire || !c.input.aim || s.jam > 0) return; const m = mem(s); if ((m.pocket = (m.pocket ?? 0) - c.dt) > 0) return;
    m.pocket = s.interval * 2; const r = FIRE.pellets(s, c.input.aim, s.base, { power: 0.5 }); s.emit('fire', { ...r, weapon: s.weapon, kind: s.base.kind }); } } });
e('W028', { on: { plateBreak: (s, c) => blast(s, { x: c.foe.x, z: c.foe.z, r: 3, damage: 160, kind: 'bouclier', knock: 2 }) } }, { tune: () => ({ stun: 0.45 }) }, { stats: { scrap: 0.5 } });
e('W029', { on: { shot: (s, c) => { if (s.gun.ammo >= 2) { c.ammo = 2; c.power *= 2; c.heat *= 2; } } } },
  { on: { shot: (s, c) => { const d = c.aim.d, y = s.pilot.yaw, side = d.x * Math.cos(y) - d.z * Math.sin(y); s.pilot.v -= Math.sign(Math.abs(side) > 0.05 ? side : (s.pilot.u > 0 ? 1 : -1)) * 7;
    s.emit('recoilJump', { side }); }, }, tune: () => ({ push: 0.12 }) }, { tune: () => ({ reload: 0.6 }) });
e('W030', { stats: when(isFrozen, 0.6) },
  { tune: () => ({ touch: [(s, c) => { if (rest(s, 'ice', 0.8)) lay(s, { kind: 'ice', x: c.foe.x, z: c.foe.z, r: 2.4, life: 3.5, slow: 0.4, step: (s, o) => { for (const f of near(s, o.x, o.z,
    o.r)) if (!(f.slipped > 0) && !f.y) { f.slipped = 2.5; stagger(s, f, 0.5, 1.5); } } }, 4); }] }) }, { tune: () => ({ frozen: [s => cool(s, 15)] }) });
e('W031', { tune: () => ({ hops: 3 }) }, { tune: () => ({ touch: [(s, c) => { if (c.area) return; s.slow(c.foe, 0.5, 1.2); const f = closest(near(s, c.foe.x, c.foe.z, 4, c.foe), c.foe.x, c.foe.z);
  if (f && !(f.meshed > 0)) { f.meshed = 1; s.slow(f, 0.5, 1.2); s.emit('arc', { kind: 'filet', element: 'Plasma', a: middle(c.foe), b: middle(f) }); s.hurt(f, 25, { source: 'filet' }); } }] }) },
  { tune: () => ({ lost: [s => { const m = mem(s); m.back = (m.back ?? 0) + 1 / s.base.pellets; if (m.back >= 0.99) { m.back = 0; ammo(s, 1); cool(s, s.base.heat); } }] }) });
e('W032', { tune: () => ({ burnStack: true }) }, { tune: () => ({ shot: [(s, c) => { if (!rest(s, 'ash', 5)) return; const e = c.r.end, d = towards(muzzle(s), { ...e, y: muzzle(s).y });
  for (const k of [-1, 0, 1]) lay(s, { kind: 'fireWall', x: e.x - d.z * k * 2.2, z: e.z + d.x * k * 2.2, r: 1.2, life: 4, dps: 40, element: 'Feu', step: wall }, 6); }] }) },
  { on: { overheat: s => { s.healPilot(s.pilot.max * 0.05); for (const g of s.gens) s.healGen(g, g.max * 0.05); s.emit('heal', { kind: 'pénitence' }); } } });

e('W033', { tune: () => ({ line: 3 }) }, { tune: w => ({ sticky: true, damage: w.damage * 1.15 }) }, { tune: () => ({ after: [(s, c) => { if (!c.foes.length) { ammo(s, 1); cool(s, s.base.heat); } }] }) });
e('W034', { stats: { blast: 0.4 } }, { tune: w => ({ homing: 14, speed: w.speed * 1.25 }) }, { tune: () => ({ after: [(s, c) => { if (c.kills.length >= 3) { s.earn(30);
  s.emit('mint', { x: c.x, z: c.z, credits: 30 }); } }] }) });
e('W035', { tune: w => ({ fragments: w.fragments + 4 }) }, { tune: () => ({ mines: true }) }, { tune: () => ({ sorting: true }) });
e('W036', { tune: () => ({ after: [(s, c) => lay(s, { kind: 'crater', x: c.x, z: c.z, r: 2.8, life: 4, dps: 45, element: 'Feu' }, 4)] }) }, { tune: () => ({ departure: [(s, c) => lay(s, {
  kind: 'gravityWell', x: c.x, z: c.z, r: 6, life: c.T, pull: 4 }, 3)] }) }, { tune: () => ({ flight: 1 }), stats: { landing: 1, spread: -0.6 } });
e('W037', { stats: when(isImplant, 1) }, { tune: () => ({ stun: 1.5 }) }, { tune: () => ({ after: [(s, c) => { if (!s.gens.length || !rest(s, 'ground', 6)) return;
  const g = closest(s.gens.filter(g => g.hp > 0), c.x, c.z); if (g) guardGen(s, g, 3); }] }) });
e('W038', { tune: () => ({ salvo: 4 }) }, { tune: w => ({ zoneR: w.zoneR * 1.5, radius: w.radius * 1.2 }) }, { tune: w => ({ zoneFor: w.zoneFor + 4 }) });
e('W039', { tune: () => ({ heads: 2 }) }, { tune: () => ({ after: [(s, c) => { const a = c.foes.find(f => f.hp > 0), b = a && closest(near(s, a.x, a.z, 9, a), a.x, a.z); if (b) { a.tether = b;
  b.tether = a; a.tied = b.tied = 4; s.emit('tether', { a, b, seconds: 4 }); } }] }) },
  { tune: () => ({ prefer: s => s.foes.filter(f => isElite(f) && !f.untouchable).sort((a, b) => b.max - a.max)[0] }), stats: when(isElite, 0.15) });
e('W040', { tune: () => ({ after: [(s, c) => { later(s, 1, () => blast(s, { x: c.x, z: c.z, r: 5, damage: c.p.damage * 0.45, kind: 'rappel', knock: 2 })); }] }) },
  { tune: () => ({ after: [(s, c) => lay(s, { kind: 'deadZone', x: c.x, z: c.z, r: 5, life: 6, slow: 0.35, dps: 25, step: (s, o) => { for (const f of near(s, o.x, o.z, o.r)) {
    f.noRegen = Math.max(f.noRegen ?? 0, 1); f.noCorpse = true; suppress(s, f, 0.5); } } }, 2)] }) }, { tune: () => ({ after: [(s, c) => { if (!c.kills.length) { ammo(s, 1); cool(s, s.base.heat); } }] }) });

e('W041', { tune: () => ({ touch: [(s, c) => { if (rest(s, 'napalm', 0.6)) lay(s, { kind: 'napalm', x: c.foe.x, z: c.foe.z, r: 1.7, life: 3.5, dps: 35, element: 'Feu' }, 6);
  }] }) }, { tune: () => ({ shot: [(s, c) => { if (!rest(s, 'break', 1.2)) return; const o = muzzle(s), d = c.r.dir; lay(s, { kind: 'fireBreak', x: o.x + d.x * 9, z: o.z + d.z * 9, r: 1.5, life: 2.5,
  step: wall }, 3); }] }) }, { stats: { heat: -0.3 } });
e('W042', { tune: () => ({ jets: true }) }, { on: { shot: (s, c) => { if (s.gun.firing > 0.12 || !rest(s, 'bark', 1.5)) return; const o = muzzle(s), d = c.aim.d;
  for (const f of near(s, o.x + d.x * 8, o.z + d.z * 8, 7)) { s.push(f, d.x * 2.5, d.z * 2.5); stagger(s, f, 0.4, 1); } s.emit('wave', { from: o, dir: d, reach: 15, angle: 0.4, element: 'Feu' });
  } } }, { stats: { credits: (s, c) => (c?.foe && isBurning(c.foe) ? 0.15 : 0) } });
e('W043', { tune: () => ({ ramp: { from: -0.25, rate: 0.08, max: 0.8 } }) }, { on: { step: (s, c) => { if (!s.gun.firing || !rest(s, 'court', 0.25)) return; const p = s.pilot;
  for (const f of near(s, p.x, p.z, 9)) { s.hurt(f, 30, { source: 'tick', element: 'Feu' }); burn(s, f, 25, 2); s.push(f, 0, -0.15); } } } },
  { on: { shot: (s, c) => { if ((mem(s).targets ?? 0) <= 1 && s.gun.heat + c.heat > 90) c.heat = 0; } } });
e('W044', { on: { overheat: s => { const a = s.aimPoint ?? { x: s.pilot.x, z: s.pilot.z - 10 }; for (const [x, z, r] of [[s.pilot.x, s.pilot.z - 3, 7], [a.x, a.z, 5]]) blast(s, {
  x, z, r, damage: 260, element: 'Feu', kind: 'phénix', knock: 2 }); } } }, { tune: () => ({ touch: [(s, c) => { if (!(c.foe.lifted > 0)) { c.foe.lifted = 3; lift(s, c.foe, 1.3, 0.9); } }] }) },
  { on: { overheat: s => { const g = s.gun; if (g.ember > 0) return; g.ember = 1; g.locked = false; }, step: (s, c) => { const g = s.gun; if (!(g.ember > 0)) return; g.ember -= c.dt; g.heat = 99;
    if (g.ember <= 0) { g.ember = 0; g.heat = 100; g.locked = true; s.emit('overheat'); } }, shot: (s, c) => { if (s.gun.ember > 0) c.heat = 0; } } });
e('W045', { stats: { damage: (s, c) => (mine(c) && isDay(s) ? 0.3 : 0) } }, { tune: () => ({ touch: [(s, c) => { const f = c.foe; if (!(f.dazzled > 0)) { f.dazzled = 4; f.blind = 1.5;
  distract(s, f, 1.5); } }] }) }, { on: { step: (s, c) => { if (s.rules.superCharge && s.gun.firing > 0) s.superCharge = Math.min(100, s.superCharge + c.dt); } } });
e('W046', { on: { kill: (s, c) => { if (c.foe.burn) spread(s, c.foe, 6, true); } } }, { tune: () => ({ touch: [(s, c) => s.slow(c.foe, 0.45, 4)] }) }, { on: { limb: (s, c) => {
  if (c.limb === 'leg' && !c.foe.boss) { c.foe.noCorpse = true; s.hurt(c.foe, c.foe.hp + 1, { source: 'main', zone: 'leg' }); } }, hit: (s, c) => { if (!mine(c) || c.foe.boss) return;
  c.foe.noCorpse = true; if (c.foe.crawl) c.value *= 3; } } });

e('W047', { stats: when((f, s) => s.gun.firing > 2, 0.5) }, { tune: () => ({ prism: 0.5 }) }, { stats: { cooling: s => (s.gun.firing ? 0 : 1) } });
e('W048', { tune: () => ({ bigBeat: 3 }) }, { stats: { reveal: 1 }, tune: () => ({ touch: [(s, c) => { c.foe.hidden = false; c.foe.revealed = 6; c.foe.traced = Math.max(c.foe.traced ?? 0, 0.6); }] }) },
  { stats: { damage: (s, c) => { if (!mine(c)) return 0; const beat = 60 / (s.config.bpm ?? BPM), off = s.time % beat; return Math.min(off, beat - off) < 0.09 ? 0.45 : 0; } } });
e('W049', { tune: w => ({ jumps: w.jumps + 2 }) }, { tune: () => ({ shot: [(s, c) => { const m = c.m; if (!(m.caged?.hp > 0) || !s.foes.includes(m.caged) || s.gun.firing < 0.05) m.caged = c.foe;
  const f = m.caged; if (f.boss) s.slow(f, 0.15, 0.5); else { s.stun(f, 0.35); f.caged = 0.4; } }] }) }, { on: { shot: s => { s.active.cooldown = Math.max(0, s.active.cooldown - s.interval * 0.6); } } });
e('W050', { tune: () => ({ through: 99, size: 1.6 }), stats: { limbs: 1.5 } },
  { on: { step: (s, c) => { const g = s.gun, p = s.pilot; g.halo = ((g.halo ?? 0) + c.dt * 5) % 6.283; const x = p.x + Math.cos(g.halo) * 6, z = p.z + Math.sin(g.halo) * 6;
    interceptAt(s, x, 1.3, z, 1.6); for (const f of near(s, x, z, 1)) if (!(f.haloed > 0)) { f.haloed = 0.6; s.damage(f, 'torso', 1, middle(f), { x: 0, y: 0, z: -1 }, 4, { damage: 90, source: 'halo',
    element: 'Plasma' }); } } } }, { on: { kill: (s, c) => { if (mine(c)) cool(s, 3); } } });
e('W051', { stats: when(isFrozen, 0.4) }, { tune: () => ({ touch: [(s, c) => { if (!c.foe.marks.Glace || c.area) return; for (const f of near(s, c.foe.x, c.foe.z, 7, c.foe)) if (f.marks.Glace) {
  s.hurt(f, c.value * 0.4, { source: 'tick', element: 'Glace' }); if (!(f.bridged > 0)) { f.bridged = 0.4; s.emit('arc', { kind: 'givre', element: 'Glace', a: middle(c.foe), b: middle(f) });
  } } }] }) }, { on: { shot: (s, c) => { c.heat = Math.max(0, Math.min(c.heat, 98 - s.gun.heat)); } } });
e('W052', { on: { plateBreak: (s, c) => { const f = c.foe; s.hurt(f, (f.plateMax ?? 150) * (f.boss ? 0.3 : 0.7), { source: 'effondrement' }); } } }, { tune: () => ({ touch: [(s, c) => {
  c.foe.silenced = Math.max(c.foe.silenced ?? 0, 3); }] }) },
  { on: { step: (s, c) => { const a = s.aimPoint, g = a && closest(s.gens.filter(g => g.hp > 0), a.x, a.z); if (g && Math.hypot(g.x - a.x, g.z - a.z) < 2.2) s.healGen(g, 2 * c.dt); } } });
// Overcharge : 1 s pour ×2,5, et la charge compte dès qu’elle dépasse la pleine puissance. À 2 s, tenir la gâchette faisait un tiers de moins que l'arme nue.
e('W053', { tune: () => ({ over: 2.5, hold: 1 }) }, { tune: () => ({ shot: [(s, c) => { const o = muzzle(s), d = towards(o, { ...c.r.end, y: o.y }), l = Math.min(36, Math.hypot(c.r.end.x - o.x,
  c.r.end.z - o.z)); for (let t = 7; t < l + 2; t += 4) lay(s, { kind: 'afterimage', x: o.x + d.x * t, z: o.z + d.z * t, r: 1.2, life: 1.4, dps: 70 }, 16); }] }) }, { tune: () => ({ snap: 0.5 }) });
e('W054', { tune: w => ({ width: w.width * 3 }) }, { tune: () => ({ sweep: 0.16 }) }, { stats: { heat: s => (s.gun.heat < 50 ? -0.5 : 0) } });

e('W055', { on: { hit: (s, c) => { if (mine(c) && c.foe.plate > 0) c.value *= 2; } } }, { tune: () => ({ silence: 4 }) }, { tune: () => ({ echo: true }) });
e('W056', { on: { kill: (s, c) => { if (mine(c) && isMutant(c.foe)) later(s, 0.05, () => blast(s, { x: c.foe.x, z: c.foe.z, r: 3.5, damage: 140, element: 'Genesis', kind: 'chimère' })); } } },
  { tune: () => ({ after: [(s, c) => { if (s.foes.some(f => f.charmed > 0) || !rest(s, 'charm', 8)) return; const f = c.foes.find(f => f.hp > 0 && !f.boss && !isElite(f)); if (f) charm(s, f, 6);
    }] }) }, { on: { kill: (s, c) => { if (isElite(c.foe)) addSample(s, c.foe, 1); } } });
e('W057', { tune: () => ({ finale: 1.6 }) }, { tune: w => ({ wellR: w.wellR * 1.6, field: w.field * 1.6 }) }, { tune: () => ({ returns: true, steps: [(s, p) => interceptAt(s, p.x, p.y, p.z, 3, true)] }) });
e('W058', { tune: () => ({ touch: [(s, c) => { if (isMutant(c.foe)) { c.foe.apoptosis = 4; } }] }) }, { tune: () => ({ touch: [(s, c) => { for (const f of near(s, c.foe.x, c.foe.z,
  6)) if (!(f.desync > 0) && (f.tags.includes('Faune') || f === c.foe)) { f.desync = 5; distract(s, f, 2); } }] }) }, { stats: { scan: 1, reveal: 1, ...when(f => f.scanned, 0.12) }, tune: () => ({
  touch: [(s, c) => { if (!c.foe.scanned) { c.foe.scanned = true; s.emit('scan', { foe: c.foe }); } }] }) });
e('W059', { tune: () => ({ through: true }), stats: { damage: (s, c) => (mine(c) && c.distance > 25 ? 0.1 : 0) } }, { tune: () => ({ shot: [(s, c) => { const o = muzzle(s), d = towards(o, {
  ...c.r.end, y: o.y }), l = Math.min(36, Math.hypot(c.r.end.x - o.x, c.r.end.z - o.z)); for (let t = 7; t < l + 2; t += 4.5) lay(s, { kind: 'frost', x: o.x + d.x * t, z: o.z + d.z * t, r: 1.5,
  life: 3, slow: 0.5, element: 'Glace', dps: 8 }, 18); }] }) },
  { on: { hit: (s, c) => { if (mine(c) && c.zone === 'head') { s.gun.ammo = s.magazine; s.gun.cooldown = Math.min(s.gun.cooldown, s.interval * 0.4); } } } });
e('W060', { stats: { damage: (s, c) => (mine(c) ? 0.25 : 0), crit: 0.08 } },
  { tune: () => ({ touch: [(s, c) => { s.slow(c.foe, 0.4, 1.2); s.push(c.foe, 0, -0.06); }] }), stats: { spread: -0.5 } },
  { on: { kill: (s, c) => { if (!mine(c)) return; const g = s.gens.filter(g => g.hp > 0).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (g) s.healGen(g, 3); s.healPilot(1); cool(s, 1); } } });

// Échantillons Genesis : comptés dans s.stats.samples, lus au bilan par la progression.
export function addSample(s, f, n) { s.stats.samples = (s.stats.samples ?? 0) + n; s.emit('sample', { foe: f, n }); }
export const EVOLUTIONS = Object.fromEntries(Object.values(bible.weapons).flatMap(w => w.evolutions.map(x => [x.id, { ...x, weapon: w.id, ...E[x.id] }])));
