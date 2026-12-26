// Dead Siege — quatre secteurs, quatre météos, et le souvenir de chaque carte. Au nord la ville, à l'est les profondeurs, au sud les machines, à l'ouest le sauvage.
import { ring } from './common.js';
import { grip } from '../weather.js';
import { after, near, own, places, polar, prop, restore, say, stepLater, walks } from './toolsC.js';

export const RING = 10, UPPER = { r: 6.8, y: 4.4 }, SPUR = { r: 17.8, half: 5.4 }, DEVICE = 24.5, LEVELS = [0, 90, 180, -90];
export const SECTORS = [
  { name: 'La ville', maps: ['M001', 'M002', 'M003', 'M004', 'M005'], weather: ['MET04', 'MET03', 'MET05', 'MET02'], what: 'blackout', text: 'Panne au nord' },
  { name: 'Les profondeurs', maps: ['M006', 'M007', 'M008', 'M009', 'M010'], weather: ['MET10', 'MET06', 'MET04', 'MET10'], what: 'flood', text: 'L’est est inondé' },
  { name: 'Les machines', maps: ['M011', 'M012', 'M013', 'M014', 'M015'], weather: ['MET06', 'MET01', 'MET09', 'MET06'], what: 'turrets', text: 'Les batteries du sud se réveillent' },
  { name: 'Le sauvage', maps: ['M016', 'M017', 'M018', 'M019'], weather: ['MET07', 'MET08', 'MET07', 'MET09'], what: 'freeze', text: 'L’ouest gèle' }
];
export const sectorOf = (x, z) => ((Math.round(Math.atan2(x, -z) / (Math.PI / 2)) % 4) + 4) % 4;
const rad = a => a * Math.PI / 180, slot = (a, r) => { const p = polar(a, r); return [p.x, p.z]; };
const spur = a => { const t = rad(a), c = Math.cos(t), n = Math.sin(t); return { min: -SPUR.half, max: SPUR.half, at: u => ({ x: n * SPUR.r + c * u, y: 0, z: -c * SPUR.r + n * u, yaw: -t }) }; };
const links = []; const both = (a, ua, b, ub) => links.push({ track: a, u: ua, dir: 1, to: b, toU: ub }, { track: b, u: ub, dir: -1, to: a, toU: ua });
LEVELS.forEach((a, i) => { both(0, rad(a) * RING, 2 + i, 0); }); links.push({ track: 0, u: -Math.PI * RING, dir: 1, to: 4, toU: 0 });
for (const a of [45, 135, -135, -45]) both(0, rad(a) * RING, 1, rad(a) * UPPER.r);
// Un appareil par secteur, sur son axe : bus, vanne, torchère, cloche.
const DEVICES = [
  ['bus', 'Bus piégé', 160, (s, p) => s.explode({ x: p.x, y: 1, z: p.z, r: 5.5, damage: 800, source: 'map', element: 'Feu', knock: 2 })],
  ['valve', 'Vanne du collecteur', 130, s => { for (const f of s.foes) if (sectorOf(f.x, f.z) === 1 && walks(f)) { const l = Math.hypot(f.x, f.z) || 1; s.push(f, f.x / l * 7, f.z / l * 7); s.slow(f, 0.5, 5); } s.site.flush = 1; }],
  ['torch', 'Purge de la torchère', 130, (s, p) => s.zone({ kind: 'fire', x: p.x * 0.96, z: p.z * 0.96, r: 6, life: 10, dps: 70, element: 'Feu', source: 'map' })],
  ['bell', 'Cloche du village', 110, s => { for (const f of s.foes) if (sectorOf(f.x, f.z) === 3) { s.stun(f, 3); s.element(f, 'Glace', { source: 'map', area: true }); } s.site.frost = 0; s.site.thaw = 16; }]
];
const device = i => { const p = polar(LEVELS[i], DEVICE), [kind, label, hp, run] = DEVICES[i]; return prop('sector' + i, kind, p.x, kind === 'bell' ? 3.1 : 1.6, p.z, kind === 'bus' ? 1.7 : 0.9, hp, label, (s, o) => { s.site.used[i] = 1; run(s, o); say(s, 'device', label, { x: p.x, z: p.z, sector: i }); after(s, 34, () => { s.site.used[i] = 0; restore(s, device(i)); }); }, { sector: i }); };
const here = (s, i) => sectorOf(s.pilot.x, s.pilot.z) === i, met = (s, x, z) => s.site.weather[sectorOf(x, z)];
export default {
  tracks: [ring(RING), ring(UPPER.r, -Math.PI, Math.PI, { y: UPPER.y }), ...LEVELS.map(spur)], links,
  slots: places([slot(-31, 15.4), slot(31, 15.4), slot(59, 15.4), slot(121, 15.4), slot(149, 15.4), slot(-149, 15.4), slot(-121, 15.4), slot(-59, 15.4), slot(45, 19.5), slot(-45, 19.5), slot(135, 19.5)]),
  bounds: { x: 38, near: 38, far: -38 }, obstacles: [22, 68, 112, 158, -158, -112, -68, -22].map(a => ({ ...polar(a, 27), r: 1.6 })),
  // Les deux premiers jours, un seul front ; ensuite, les quatre. Chaque infecté garde son secteur d'origine.
  mouth(random, day) { const i = day < 2 ? 0 : day < 3 ? [0, 1, 3][Math.floor(random() * 3)] : Math.floor(random() * 4), p = polar(LEVELS[i] + (random() - 0.5) * 70, 38); return { ...p, sector: i }; },
  effects: [{ id: 'M020', stats: {
    elementDamage: (s, c) => { if (!c?.element || !c.foe) return 0; const w = met(s, c.foe.x, c.foe.z), rain = w === 'MET04' || w === 'MET05'; return c.element === 'Électricité' && (rain || (s.site.flood > 0 && sectorOf(c.foe.x, c.foe.z) === 1)) ? 0.25 : c.element === 'Feu' ? (rain ? -0.25 : w === 'MET10' ? 0.15 : 0) : c.element === 'Glace' && (w === 'MET07' || w === 'MET08') ? 0.15 : 0; },
    railSpeed: s => (here(s, 3) ? -0.6 * s.site.frost * grip(s) : 0), heat: s => (met(s, s.pilot.x, s.pilot.z) === 'MET09' ? 0.1 : 0),
    cooling: s => ({ MET07: 0.1, MET08: 0.1, MET10: -0.1 })[met(s, s.pilot.x, s.pilot.z)] ?? 0,
    foeSpeed: (s, c) => (c?.foe && s.site.flood > 0.3 && sectorOf(c.foe.x, c.foe.z) === 1 && walks(c.foe) ? -0.25 : 0)
  } }],
  props(s) { own(s); s.site = { later: [], weather: SECTORS.map(o => o.weather[0]), wake: 9, order: [], sector: -1, awake: 0, blackout: 0, flood: 0, floodGoal: 0, frost: 0, frostGoal: 0, thaw: 0, guns: 0, flush: 0, used: [0, 0, 0, 0], violet: 0, white: 0 }; return LEVELS.map((_, i) => device(i)); },
  start(s) { const o = s.site; o.weather = SECTORS.map((e, i) => e.weather[(s.day - 1 + i) % e.weather.length]); o.wake = 9; say(s, 'sectors', '', { weather: o.weather }); },
  end(s) { Object.assign(s.site, { floodGoal: 0, frostGoal: 0, blackout: 0, guns: 0 }); },
  step(s, dt) {
    const o = s.site; stepLater(s); o.awake = Math.max(0, o.awake - dt); o.blackout = Math.max(0, o.blackout - dt); o.thaw = Math.max(0, o.thaw - dt); o.flush = Math.max(0, o.flush - dt * 0.4);
    if ((o.wake -= dt) <= 0) { o.wake = 16; if (!o.order.length) o.order = [0, 1, 2, 3]; const i = o.sector = o.order.splice(Math.floor(s.combatRandom() * o.order.length), 1)[0], p = polar(LEVELS[i], 20); say(s, SECTORS[i].what, SECTORS[i].text, { ...p, sector: i }); s.telegraph({ kind: SECTORS[i].what, x: p.x, z: p.z, r: 7, seconds: 2.6, sector: i, run: () => { o.awake = 10; [() => { o.blackout = 6; for (const g of s.gens) if (g.hp > 0 && sectorOf(g.x, g.z) === 0) s.disableGen(g, 5); }, () => { o.floodGoal = 0.45; after(s, 9, () => { o.floodGoal = 0; }); }, () => { o.guns = 6; }, () => { if (o.thaw <= 0) { o.frostGoal = 1; after(s, 10, () => { o.frostGoal = 0; }); } }][i](); } }); }
    o.flood = near(o.flood, o.floodGoal, dt * 0.2); o.frost = near(o.frost, o.thaw > 0 ? 0 : o.frostGoal, dt * 0.5);
    // Batteries du sud (Iron Fortress) : trois salves annoncées, dangereuses pour tout le monde.
    if (o.guns > 0) { const was = Math.ceil(o.guns / 2); o.guns = Math.max(0, o.guns - dt); if (Math.ceil(o.guns / 2) !== was) { const f = s.foes.filter(e => sectorOf(e.x, e.z) === 2 && !e.boss)[0], p = f ? { x: f.x, z: f.z } : polar(180 + (s.combatRandom() - 0.5) * 60, 23); s.telegraph({ kind: 'shell', ...p, r: 3, seconds: 1.2, run: () => { s.explode({ x: p.x, z: p.z, r: 3, damage: 260, source: 'map' }); for (const g of s.gens) if (g.hp > 0 && Math.hypot(g.x - p.x, g.z - p.z) < 3) s.hurtGen(g, 12, { id: 'batterie', map: true }); } }); } }
    // Le ciel : violet à mesure qu'Omega approche, blanc quand tout s'achève.
    o.violet = near(o.violet, s.phase === 'boss' ? 1 : Math.min(0.75, (s.day - 1) / 12), dt * 0.12); o.white = near(o.white, s.phase === 'boss' && s.boss && s.boss.hp < s.boss.max * 0.2 ? 0.6 : 0, dt * 0.2);
  }
};
