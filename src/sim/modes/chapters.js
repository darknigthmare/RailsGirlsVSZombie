// Les vingt chapitres : une mécanique propre et un objectif de terrain chacun. Titre, carte, boss et récit viennent de la bible.
// supply : charge en plus là où le lieu coupe souvent le réseau.
// pace : dégâts en plus contre le boss, là où ses points de vie (page 07) rendaient l'assaut trop long. cover : dégâts en moins sur la plateforme pendant l'assaut.
// danger : la mécanique du lieu, utilisée seulement si la carte n'a pas la sienne (s.map.step). task : l'objectif, toujours présent.
import { FROZEN_RAIL, freeze } from '../weather.js';
import { add, addAlly, clamp, flying, facing, mark, mutate, notice, pick, prop, dropProp, removeAlly, rescue, civils, rnd, spot, sortQueue, swap } from './tools.js';
import { count, destroy, escort, fetch, guard, reach } from './tasks.js';

const alive = s => s.gens.filter(g => g.hp > 0), days = (n, from, v = 1, every = 1) => Array.from({ length: n }, (_, i) => (i + 1 >= from && (i + 1 - from) % every === 0 ? v : 0)), sum = a => a.reduce((n, v) => n + v, 0);
const outage = (s, seconds) => { const g = alive(s).filter(o => !o.off); if (!g.length) return; const o = pick(g, rnd(s)); s.disableGen(o, seconds); notice(s, 'Panne', o.name, { x: o.x, z: o.z }); };
// Un panneau de décor qui revient après usage.
const panels = (s, key, list, run, again = 25) => { const st = s.stage[key] ??= list.map(() => ({ wait: 0 })); list.forEach((p, i) => { const o = st[i]; if (o.prop && s.props.includes(o.prop)) return; if (o.used && (o.wait -= 1 / 60) > 0) return; o.used = false; o.prop = prop(s, { ...p, on: () => { o.used = true; o.wait = again; run(i, o.prop); } }); }); };
const flood = (s, x, z, r, dps, life, kind) => s.zone({ kind, x, z, r, life, dps, hostile: true, element: kind === 'feu' ? 'Feu' : null });
// Regroupe la horde du jour en assauts venus d'un seul côté à la fois.
const manoeuvre = s => { const n = 4; for (const q of s.queue) { const k = Math.min(n - 1, Math.floor(q.at / s.left * n)), side = k % 2 ? 1 : -1; if (Math.sign(q.x || 1) !== side) q.x = -q.x; q.at = Math.min(s.left * 0.95, (k + 0.15 + 0.5 * (q.at / s.left * n - k)) * s.left / n); } sortQueue(s); };

export const CHAPTERS = {
  1: { days: 7, threat: 0.75, minimal: true, task: n => escort(48, days(n, 2, 1, 2), { name: 'Dernier bus', kind: 'bus', people: 24, hp: 190, speed: 1.8, text: 'Couvrir l’évacuation du centre-ville' }) },
  2: { days: 8, threat: 0.75, task: n => escort(40, days(n, 2), { name: 'Ambulance', kind: 'ambulance', people: 8, hp: 130, speed: 2.4, text: 'Couvrir les ambulances' }),
    danger: { start(s) { s.stage.cut = s.left * 0.3; }, step(s) { if (s.dayTime > s.stage.cut) { s.stage.cut += s.left * 0.6 + 12; outage(s, 10); } } } },
  3: { days: 8, threat: 0.75, effects: [{ id: 'CH03', stats: { shopPrice: -0.1, cardChoices: 1 } }],
    task: () => guard(2, [{ u: -0.55, v: 0.14 }, { u: 0, v: 0.2 }, { u: 0.55, v: 0.14 }].map(p => ({ ...p, kind: 'abri', name: 'Habitants', people: 40, hp: 240, r: 1.4 })), 'Protéger ceux qui refusent de partir'),
    // Les galeries hautes : une part de la horde saute de l'étage, près du réseau.
    danger: { start(s) { for (const q of s.queue) if (s.day > 2 && rnd(s) < 0.2) { q.z = s.map.bounds.near - 15; q.y = 0; } } } },
  4: { days: 8, threat: 0.75, start: manoeuvre, task: () => reach(4, 9, 'Récupérer les relais radio de la police', 'Relais radio'),
    each: { start(s) { for (const b of s.stage.walls ?? []) if (b.hp > 0) removeAlly(s, b, true); s.stage.walls = [-0.6, 0, 0.6].map(u => addAlly(s, { kind: 'barricade', name: 'Barricade', ...spot(s, u, 0.24), hp: 170, r: 1.3, h: 1.1 })); }, step(s) { for (const b of s.stage.walls) if (b.hp <= 0) removeAlly(s, b); } } },
  // Une cellule où l'on frappe en rythme cache des survivants ; où l'on gratte, des infectés.
  5: { days: 8, pace: 0.15, supply: 1.25, threat: 0.56, task: n => count(20, 'Ouvrir les cellules où l’on frappe en rythme', { setup(s) { civils(s).total += 5 * (n - 1); }, start(s) {
    for (const p of this.doors ?? []) dropProp(s, p); this.doors = []; if (s.day < 2) return; const good = Math.floor(rnd(s) * 3);
    this.doors = [0, 1, 2].map(i => prop(s, { id: 'cellule', kind: 'cellule', rhythm: i === good, label: i === good ? 'Cellule : on frappe en rythme' : 'Cellule : on gratte', ...spot(s, -0.75 + i * 0.75, 0.42), r: 0.7, hp: 130, on: (_, p) => { if (p.rhythm) { rescue(s, 5); this.done += 5; notice(s, 'Survivants libérés'); } else { notice(s, 'Mauvaise cellule'); for (let k = 0; k < 3; k++) s.spawn('Z020', p.x + k - 1, p.z - 0.5, { free: true }); } } }));
  }, evening(s) { if (this.doors.some(o => o.rhythm && s.props.includes(o))) rescue(s, 0, 5); }, step(s) { const p = this.doors.find(o => o.rhythm && s.props.includes(o)); if (p) mark(s, 'tirer', p); } }) },
  6: { days: 8, threat: 0.8, start(s) { if (s.day > 1) swap(s, 0.22, ['Z034', 'Z035'], { pack: 3, ...flying('Z034') }); }, task: n => escort(66, days(n, 1), { name: 'Passagers', kind: 'marcheurs', people: 15, hp: 120, speed: 1.4, text: 'Faire embarquer les passagers' }) },
  7: { days: 8, threat: 0.8, task: () => guard(3, [-0.8, -0.4, 0, 0.4, 0.8].map(u => ({ u, v: 0.03, kind: 'wagon', name: 'Wagon', people: 60, hp: 170, r: 1.5 })), 'Protéger les wagons du convoi'),
    // Le train tangue : la plateforme glisse. Annoncé une seconde avant.
    danger: { start(s) { s.stage.sway = 9; }, step(s, dt) { if ((s.stage.sway -= dt) <= 0) { s.stage.sway = 14 + rnd(s) * 8; const side = rnd(s) < 0.5 ? -1 : 1; s.telegraph({ kind: 'jolt', x: 0, z: 0, r: 0, side, seconds: 1.2, run: () => { s.pilot.v += side * 5; } }); } } } },
  8: { days: 8, threat: 0.6, sight: s => (s.map.step ? 16 : 10), task: () => reach(4, 9, 'Suivre l’Aorte de balise en balise', 'Balise de l’Aorte'),
    danger: { step(s) { panels(s, 'flares', [-0.5, 0.5].map(u => ({ id: 'fusee', kind: 'fusee', label: 'Caisse de fusées', ...spot(s, u, 0.25), r: 0.6, hp: 40 })), (i, p) => { (s.lights ??= []).push({ x: p.x * 0.6, z: p.z - 4, r: 11, left: 13 }); notice(s, 'Fusée éclairante'); }, 18); } } },
  9: { days: 8, supply: 1.25, threat: 0.64, task: () => guard(2, [-0.6, 0, 0.6].map(u => ({ u, v: 0.12, kind: 'pompe', name: 'Pompe', hp: 210, r: 1 })), 'Garder les pompes en marche'),
    // L'eau monte : elle noie les générateurs avancés, une vanne la fait redescendre.
    danger: { effects: [{ id: 'crue', stats: { foeSpeed: s => -0.15 * (s.stage?.water ?? 0) } }], start(s) { s.stage.water = 0; }, step(s, dt) {
      const o = s.stage; o.water = clamp(o.water + dt * (s.dayTime > s.left * 0.2 ? 0.028 : 0), 0, 1); if (o.water > 0.65) { const low = Math.min(...s.gens.map(g => g.z)); for (const g of alive(s)) if (g.z < low + 1) { s.hurtGen(g, 0.8 * dt); g.off = Math.max(g.off, 0.2); } if (!o.wet) { o.wet = true; notice(s, 'Crue', 'Tirez sur une vanne'); } } else o.wet = false;
      panels(s, 'valves', [-0.8, 0.8].map(u => ({ id: 'vanne', kind: 'vanne', label: 'Vanne', ...spot(s, u, 0.2), r: 0.7, hp: 120 })), () => { o.water = Math.max(0, o.water - 0.7); notice(s, 'L’eau redescend'); }, 15); if (o.water > 0.5) { const p = o.valves?.find(v => v.prop && !v.used); if (p) mark(s, 'tirer', p.prop); }
    } } },
  10: { days: 9, threat: 0.8, task: () => guard(2, [-0.75, -0.25, 0.25, 0.75].map(u => ({ u, v: 0.1, kind: 'archive', name: 'Archives', hp: 180, r: 0.9 })), 'Sauver les archives'),
    danger: { start(s) { s.stage.fires = []; s.stage.spread = s.left * 0.2; }, step(s, dt) {
      const o = s.stage; if ((o.spread -= dt) <= 0) { o.spread = 9; o.fires = o.fires.filter(z => s.zones.includes(z)); if (o.fires.length < 6) { const from = o.fires.at(-1) ?? spot(s, rnd(s) - 0.5, 0.35), a = alive(s)[0] ?? from, x = from.x + (rnd(s) - 0.5) * 6, z = Math.min(s.map.bounds.near + 1, from.z + (a.z - from.z) * 0.35); s.telegraph({ kind: 'leak', x, z, r: 2, seconds: 1.5, run: () => o.fires.push(flood(s, x, z, 2.2, 2.2, 45, 'feu')) }); } }
      panels(s, 'gas', [{ id: 'gaz', kind: 'vanne', label: 'Vanne de gaz', ...spot(s, 0.65, 0.3), r: 0.7, hp: 150 }], () => { for (const z of o.fires) z.life = z.t + 1; o.spread = 24; notice(s, 'Gaz coupé'); }, 22); if (o.fires.length > 2) { const p = o.gas?.[0]; if (p?.prop && !p.used) mark(s, 'tirer', p.prop); }
    } } },
  // Trop de courant et le cœur se décharge sur le réseau. Une nuit sans décharge compte.
  11: { days: 9, threat: 0.8, task: n => count(n - 3, 'Passer les nuits sans décharge du réacteur', { start(s) { this.clean = true; }, step(s) {
    if ((s.site?.surge ?? 0) > 0.5 || s.stage.burst) this.clean = false; s.stage.burst = false;
    // Le panneau le plus proche se signale dès que le cœur chauffe : un seul tir suffit à calmer.
    if (s.site?.heat > 80 && !(s.site.rods > 0)) { const p = s.props.filter(o => o.kind === 'rods').sort((a, b) => Math.hypot(a.x - s.pilot.x, a.z - s.pilot.z) - Math.hypot(b.x - s.pilot.x, b.z - s.pilot.z) || a.index - b.index)[0]; if (p) mark(s, 'tirer', p); }
  }, evening() { if (this.clean) this.done++; } }),
    danger: { step(s, dt) {
      const o = s.stage, out = alive(s).reduce((n, g) => n + (g.off ? 0 : s.genCharge(g)), 0); o.core = clamp((o.core ?? 0) + dt * (0.5 + Math.max(0, out - 6) * 0.35 + s.gun.heat / 100 * 0.9), 0, 100); s.reactor = o.core;
      panels(s, 'rods', [-0.6, 0, 0.6].map(u => ({ id: 'barres', kind: 'barres', label: 'Barres de contrôle', ...spot(s, u, 0.3), r: 0.7, hp: 90 })), () => { o.core = Math.max(0, o.core - 45); notice(s, 'Barres insérées'); }, 20); if (o.core > 60) { const p = o.rods.find(v => v.prop && !v.used); if (p) mark(s, 'tirer', p.prop); }
      if (o.core >= 100) { o.core = 40; o.burst = true; notice(s, 'Décharge', 'Le réseau encaisse'); for (const g of alive(s)) s.hurtGen(g, g.max * 0.18); }
    } } },
  12: { days: 9, threat: 0.78, task: () => reach(5, 9, 'Ouvrir les cinq laboratoires', 'Laboratoire'),
    danger: { step(s, dt) {
      const o = s.stage; o.shut ??= [0, 0]; panels(s, 'locks', [-0.8, 0.8].map(u => ({ id: 'sas', kind: 'sas', label: 'Commande du sas', ...spot(s, u, 0.5), r: 0.7, hp: 90 })), i => { o.shut[i] = 9; notice(s, 'Sas fermé'); }, 24);
      const wall = s.map.bounds.near + (s.map.bounds.far - s.map.bounds.near) * 0.55; for (const i of [0, 1]) if ((o.shut[i] -= dt) > 0) for (const f of s.foes) if (!f.boss && !f.y && (f.x < 0) === !i && f.z < wall && f.z > wall - 2) f.z = wall - 2;
    } } },
  // Tourelles d'Iron Brotherhood : se tenir en face cinq secondes les retourne.
  13: { days: 9, threat: 0.75, task: () => count(4, 'Pirater les défenses de la base', { setup(s) { this.known = new Set(); }, step(s) { for (const [i, b] of (s.site?.batteries ?? s.stage.guns ?? []).entries()) { const key = s.day + ':' + i; if (b.state === 'hacked' && !this.known.has(key)) { this.known.add(key); this.done++; } } const p = s.props.find(o => o.kind === 'terminal'); if (p && s.site?.batteries) mark(s, 'tirer', p); } }),
    danger: { start(s) { s.stage.guns = [-0.6, 0.6].map(u => ({ ...spot(s, u, 0.5), h: 2, state: 'hostile', wait: 5, hack: 0, label: 'Tourelle ennemie' })); }, step(s, dt) {
      for (const g of s.stage.guns) {
        if (g.state === 'hostile') { mark(s, 'aller', g, `Pirater · ${Math.floor(g.hack / 5 * 100)} %`); if (facing(s, g, 3)) g.hack += dt; if (g.hack >= 5) { g.state = 'hacked'; g.wait = 1; notice(s, 'Tourelle piratée', '', { x: g.x, z: g.z }); } }
        if ((g.wait -= dt) > 0) continue; if (g.state === 'hostile') { const t = alive(s); g.wait = 5; if (t.length) s.shoot(g, pick(t, rnd(s)), { kind: 'shell', damage: 5, speed: 14, y: 2 }); } else { const f = s.foes.filter(o => !o.boss).sort((a, b) => Math.hypot(a.x - g.x, a.z - g.z) - Math.hypot(b.x - g.x, b.z - g.z))[0]; g.wait = 0.6; if (f) { s.emit('arc', { kind: 'turret', a: { x: g.x, y: 2, z: g.z }, b: { x: f.x, y: 1, z: f.z } }); s.hurt(f, 45, { source: 'allié' }); } }
      }
    } } },
  14: { days: 9, threat: 0.8, weather: ['MET04', 'MET05', 'MET06'], task: () => destroy(3, { hp: 5200, label: 'Amarre du cargo', kind: 'amarre', text: 'Rompre les amarres pour fermer le port' }),
    danger: { step(s) { panels(s, 'cranes', [-0.4, 0.4].map(u => ({ id: 'grue', kind: 'grue', label: 'Conteneur suspendu', ...spot(s, u, 0.32), y: 6, r: 1.2, hp: 120 })), (i, p) => s.telegraph({ kind: 'crate', x: p.x, z: p.z, r: 4, seconds: 0.7, friendly: true, run: () => s.explode({ x: p.x, z: p.z, r: 4, damage: 420, source: 'map', kind: 'crate', knock: 2 }) }), 26); } } },
  15: { days: 9, pace: 0.4, threat: 0.75, task: n => count(Math.round(n * 2 * 0.6), 'Mettre les habitants à l’abri', { setup(s) { this.own = !s.map.step; if (this.own) civils(s).total = n * 8; this.was = { saved: 0, lost: 0 }; },
      start(s) { this.due = this.own ? [0.15, 0.5].map(k => k * s.left) : []; }, step(s) { while (this.due.length && this.due[0] <= s.dayTime) { this.due.shift(); addVillagers(s); } this.sync(s); for (const a of s.allies) if (a.path) mark(s, 'garder', a, a.name); }, evening(s) { this.sync(s); },
      // La carte du village a ses propres habitants : on reprend son compte.
      sync(s) { if (this.own) { this.done = Math.floor(civils(s).saved / 4); return; } const c = civils(s), o = s.site; if (!o) return; c.saved += o.saved - this.was.saved; c.lost += o.lost - this.was.lost; c.total = c.saved + c.lost; this.was = { saved: o.saved, lost: o.lost }; this.done = c.saved; } }),
    danger: { effects: [{ id: 'innocents', on: { shot: holdFire } }], step(s, dt) { stepVillagers(s, dt); panels(s, 'bell', [{ id: 'cloche', kind: 'cloche', label: 'Cloche d’alerte', ...spot(s, 0.6, 0.35), y: 4, r: 0.8, hp: 50 }], () => { for (const a of s.allies) if (a.path) a.halt = Math.max(a.halt ?? 0, 6); for (const f of s.foes) s.slow(f, 0.4, 5); notice(s, 'Tout le monde à couvert'); }, 22); } } },
  16: { days: 9, threat: 0.52, weather: ['MET06', 'MET01'], start(s) { swap(s, 0.22, s.day < 4 ? ['Z031', 'Z033'] : ['Z031', 'Z032', 'Z033', 'Z036'], { pack: 3 }); },
    task: () => destroy(3, { hp: 3600, label: 'Foyer', kind: 'foyer', v: 0.45, text: 'Trouver et brûler les foyers', sights: true, each(s, o, dt) { if ((o.wait = (o.wait ?? 8) - dt) <= 0) { o.wait = 22; s.spawn('Z031', o.x, o.z - 1, { free: true }); } } }) },
  17: { days: 9, pace: 0.9, supply: 1.2, threat: 0.5, task: () => guard(3, [-0.8, -0.35, 0.35, 0.8].map(u => ({ u, v: 0.1, kind: 'lanterne', name: 'Lanterne', hp: 320, r: 0.6 })), 'Garder les lanternes allumées'),
    // Mausolées : ouverts, ils rendent leurs morts. On les referme d'un tir.
    danger: { start(s) { s.stage.crypt = 8; s.stage.open = []; }, step(s, dt) { const o = s.stage; o.open = o.open.filter(p => s.props.includes(p)); if ((o.crypt -= dt) <= 0) { o.crypt = 16; if (o.open.length < 2) o.open.push(prop(s, { id: 'mausolee', kind: 'mausolee', label: 'Mausolée ouvert', ...spot(s, (rnd(s) - 0.5) * 1.8, 0.6), r: 1.1, hp: 520, wait: 1.5 })); } for (const p of o.open) { mark(s, 'tirer', p); if ((p.wait -= dt) <= 0) { p.wait = 5.5; s.spawn('Z068', p.x, p.z + 1, { free: true }); } } }, end(s) { for (const p of s.stage.open) dropProp(s, p); } } },
  18: { days: 9, pace: 0.55, cover: 0.12, threat: 0.72, weather: ['MET07', 'MET08'], task: () => destroy(3, { hp: 5600, label: 'Cuve cryogénique', kind: 'cuve', v: 0.6, text: 'Prendre la cryogénie' }),
    danger: { effects: [{ id: 'gel', stats: { railSpeed: s => (s.weather === 'MET08' ? 0 : FROZEN_RAIL.stats.railSpeed(s)) } }], start(s) { s.frost = 0; }, step(s, dt) { if (s.weather !== 'MET08') freeze(s, dt, 0.8); if ((s.stage.warm = (s.stage.warm ?? 0) - dt) > 0) s.frost = 0; panels(s, 'heat', [-0.45, 0.45].map(u => ({ id: 'brasero', kind: 'brasero', label: 'Brasero : chauffe le rail', ...spot(s, u, 0.08), r: 0.6, hp: 50 })), () => { s.stage.warm = 14; notice(s, 'Rail chauffé'); }, 24); } } },
  19: { days: 10, threat: 0.8, task: () => fetch(5, 'Carnets du premier laboratoire'),
    danger: { effects: [{ id: 'leurre', stats: { lure: (s, c) => (c?.gen?.kind === 'leurre' ? -0.7 : 0) } }], start(s) { s.stage.sand = 7; }, step(s, dt) {
      const o = s.stage; if ((o.sand -= dt) <= 0) { o.sand = 15; const g = pick(alive(s), rnd(s)), at = g && rnd(s) < 0.5 ? { x: g.x + (rnd(s) - 0.5) * 5, z: g.z - 2 } : spot(s, (rnd(s) - 0.5) * 1.6, 0.3); s.telegraph({ kind: 'sand', ...at, r: 3, seconds: 2, run: () => { s.zone({ kind: 'sable', ...at, r: 3, life: 8, slow: 0.55, pull: 1.2 }); flood(s, at.x, at.z, 2.6, 2, 8, 'sable'); } }); }
      if (o.lure) { if ((o.lure.left -= dt) <= 0 || o.lure.hp <= 0) { removeAlly(s, o.lure, o.lure.hp > 0); o.lure = null; for (const f of s.foes) f.target = null; } } else panels(s, 'lures', [{ id: 'vibreur', kind: 'leurre', label: 'Leurre vibrant', ...spot(s, 0, 0.35), r: 0.7, hp: 60 }], (i, p) => { o.lure = addAlly(s, { kind: 'leurre', name: 'Leurre', x: p.x, z: p.z, hp: 260, left: 9 }); for (const f of s.foes) f.target = null; }, 22);
    }, end(s) { if (s.stage.lure) { removeAlly(s, s.stage.lure, true); s.stage.lure = null; } } } },
  20: { waves: 30, threat: 0.8 }
};

// --- Village : habitants en marche. La pilote retient son tir s'ils sont dans la ligne. ---
function addVillagers(s) { const side = rnd(s) < 0.5 ? -1 : 1, b = s.map.bounds, z = b.near + (b.far - b.near) * (0.3 + rnd(s) * 0.2); addAlly(s, { kind: 'habitants', name: 'Habitants', people: 4, hp: 80, speed: 2, r: 0.6, path: [{ x: side * b.x, z }, { x: -side * b.x * 0.8, z: z + 6 }], leg: 1, x: side * b.x, z }); }
function stepVillagers(s, dt) { for (const o of [...s.allies]) { if (o.kind !== 'habitants') continue; if (o.hp <= 0) { rescue(s, 0, 4); removeAlly(s, o); continue; } if (o.halt > 0) { o.halt -= dt; continue; } const to = o.path[1], x = to.x - o.x, z = to.z - o.z, l = Math.hypot(x, z), m = o.speed * dt; o.heading = Math.atan2(x, z); if (l > m) { o.x += x / l * m; o.z += z / l * m; } else { const n = Math.ceil(4 * o.hp / o.max); rescue(s, n, 4 - n); removeAlly(s, o, true); } } }
function holdFire(s, c) {
  if (!c.aim) return; const { o, d } = c.aim; for (const a of s.allies) { if (a.kind !== 'habitants' || a.halt > 0) continue; const x = a.x - o.x, y = 0.9 - o.y, z = a.z - o.z, t = x * d.x + y * d.y + z * d.z; if (t <= 0 || Math.hypot(x - d.x * t, y - d.y * t, z - d.z * t) > 0.75) continue; const h = s.trace(o, d); if (h && h.t < t) continue; c.power = 0; if ((s.heldFire ?? -9) < s.time - 1) { s.heldFire = s.time; notice(s, 'Habitants dans la ligne de tir'); } return; }
}

// --- Chapitre 20 : trente vagues, quatre secteurs de deux générateurs ; chaque secteur rappelle une épreuve passée. ---
export const SECTORS = [['Nord-Ouest', 'pannes'], ['Nord-Est', 'brouillard'], ['Sud-Ouest', 'crue'], ['Sud-Est', 'incendie']];
export const finale = {
  setup(s) { const order = [...s.gens].sort((a, b) => Math.atan2(a.x, -a.z) - Math.atan2(b.x, -b.z)); s.sectors = SECTORS.map(([name, trial], i) => ({ name, trial, gens: order.slice(i * 2, i * 2 + 2), lost: false })); },
  start(s) {
    const i = s.sector = Math.floor((s.day - 1) / 2) % 4, z = s.sectors[i], c = { x: z.gens.reduce((n, g) => n + g.x, 0) / 2, z: z.gens.reduce((n, g) => n + g.z, 0) / 2 }; if ((s.day - 1) % 2 === 0) notice(s, `Secteur ${z.name}`, { pannes: 'Coupures de courant', brouillard: 'La brume tombe', crue: 'L’eau monte', incendie: 'Le feu gagne' }[z.trial], c);
    s.stage.next = 5; s.sight = z.trial === 'brouillard' && s.day > 2 ? 20 : undefined; if (s.day > 6) mutate(s, 0.03 * (s.day - 6) / 4); if (s.day % 10 === 0) add(s, 'Z078', 1, s.left * 0.2, { mini: true });
    for (const q of s.queue) if (Math.abs(c.x) > 2 && rnd(s) < 0.45 && Math.sign(q.x) !== Math.sign(c.x)) q.x = -q.x;
  },
  step(s, dt) {
    for (const z of s.sectors) if (!z.lost && z.gens.every(g => g.hp <= 0 || !s.gens.includes(g))) { z.lost = true; notice(s, `Secteur ${z.name} perdu`); }
    const z = s.sectors[s.sector ?? 0], g = z.gens.filter(o => o.hp > 0); if ((s.stage.next -= dt) > 0 || !g.length) return; s.stage.next = 12; const o = pick(g, rnd(s));
    if (z.trial === 'pannes') { s.disableGen(o, 6); notice(s, 'Panne', z.name, { x: o.x, z: o.z }); }
    if (z.trial === 'crue') s.telegraph({ kind: 'wave', x: o.x, z: o.z - 1, r: 3, seconds: 1.5, run: () => { s.zone({ kind: 'eau', x: o.x, z: o.z - 1, r: 3.5, life: 6, slow: 0.35 }); s.hurtGen(o, 4); } });
    if (z.trial === 'incendie') s.telegraph({ kind: 'leak', x: o.x, z: o.z - 2.5, r: 2, seconds: 1.5, run: () => flood(s, o.x, o.z - 2.5, 2.6, 1.6, 7, 'feu') });
  }
};
export { sum };
