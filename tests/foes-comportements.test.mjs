// Ce que chaque infecté marquant promet dans le bestiaire, vérifié un par un.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import { MAX_FOES } from '../src/sim/infected.js';
import { FOE_IDS } from '../src/sim/shapes.js';

const arena = (config = {}) => { const s = new Siege({ seed: 7, ...config }); s.startDay(); s.queue = []; s.left = 1e9; for (const g of s.gens) g.hp = g.max = 1e6;
  s.pilot.hp = s.pilot.max = 1e6; return s; };
const run = (s, seconds, each, input = {}) => { const seen = []; for (let t = 0; t < seconds; t += STEP) { s.step(STEP, typeof input === 'function' ? input() : { ...input });
  seen.push(...s.drain()); each?.(t); } return seen; };
const ahead = { x: 0, y: 0, z: -1 }, back = { x: 0, y: 0, z: 1 };
const hit = (s, f, zone = 'torso', damage = 30, more = {}) => s.damage(f, zone, 1, { x: f.x, y: 1, z: f.z }, more.d ?? ahead, 12, { damage, ...more });
const named = (events, type, kind) => events.filter(e => e.type === type && (!kind || e.kind === kind));
const weak = (f, id) => (f.parts ?? f.weak).find(p => p.id === id);
const pin = (f, x, z) => { f.x = x; f.z = z; };

test('chaque corps se touche là où il se voit', () => {
  for (const id of FOE_IDS) {
    const s = arena(), f = s.spawn(id, 0, -12); pin(f, 0, -12); f.y = 0; f.heading = 0; f.crawl = false; f.state = 'walk'; s.props = []; // sans la galerie de Z065, qui s'ouvre devant lui et arrête les balles ; debout : Z010 naît couché, sa tête est alors au sol
      for (const [o, zone] of f.parts ? f.parts.filter(p => !p.off).map(p => [p, p.zone]) : [[{ x: 0, y: f.h * 0.65, z: 0 }, 'torso'], [{ x: 0, y: f.h - f.head, z: 0 }, 'head']]) {
      const h = s.trace({ x: o.x, y: o.y, z: 0 }, ahead); assert.ok(h?.foe === f, `${id} ${o.id ?? zone}`); }
  }
});
test('Z003 passe sous les autres et sous le tir', () => { const s = arena(), f = s.spawn('Z003', 0, -15); run(s, 1); assert.ok(f.crawl);
  assert.equal(s.trace({ x: f.x, y: 1.2, z: 0 }, ahead), null); });
test('Z005 esquive le premier tir, pas le second', () => {
  const s = arena(), f = s.spawn('Z005', 0, -14), aim = () => ({ fire: true, aim: { o: { x: f.x, y: 1.1, z: 0 }, d: ahead } }); f.stun = 0; s.step(STEP, aim()); assert.equal(f.hp, f.max);
    assert.equal(f.state, 'spin'); run(s, 0.5); assert.ok(!f.untouchable); run(s, 0.3, null, aim); assert.ok(f.hp < f.max);
});
test('Z006 laisse une flaque', () => { const s = arena(), f = s.spawn('Z006', 0, -12); hit(s, f, 'torso', 999); assert.equal(s.zones[0].kind, 'slime'); run(s, 0.2); s.pilot.z = 0;
  assert.ok(s.slime); });
test('Z008 appelle six Walkers en tout, sans crédit ; un coup à la gorge l’interrompt', () => {
  const s = arena(), f = s.spawn('Z008', 0, -22); run(s, 40); const born = s.foes.filter(o => o.caller === f.uid); assert.equal(born.length, 6); const c = s.credits;
    for (const o of born) hit(s, o, 'torso', 9999); assert.equal(s.credits, c);
  const t = arena(), g = t.spawn('Z008', 0, -22); while (g.act?.kind !== 'scream') t.step(STEP, {}); t.drain(); hit(t, g, 'weak', 1); assert.equal(g.act, null); run(t, 2.5);
    assert.equal(t.foes.length, 1);
  const u = arena(), h = u.spawn('Z008', 0, -22); while (h.act?.kind !== 'scream') u.step(STEP, {}); u.stun(h, 0.5); run(u, 2.5); assert.equal(u.foes.length, 1, 'un étourdissement coupe le cri');
});
test('Z009 mange : +50 PV par corps, pas les corps brûlés', () => {
  const s = arena(), f = s.spawn('Z009', 0, -20), prey = s.spawn('Z001', 1, -18); hit(s, prey, 'torso', 999); assert.equal(s.corpses.length, 1); run(s, 6); assert.equal(f.max, 190);
    assert.equal(s.corpses.length, 0);
  const o = s.spawn('Z001', f.x, f.z + 2); o.marks.Feu = 4; hit(s, o, 'torso', 999); run(s, 6); assert.equal(f.max, 190);
});
test('Z010 se lève après avoir bougé les doigts une seconde', () => { const s = arena(), f = s.spawn('Z010', 0, -36); assert.equal(f.state, 'sleep'); const e = run(s, 12),
  a = named(e, 'foeSignal', 'wake')[0]; assert.equal(a.seconds, 1); assert.ok(!f.crawl); });
test('Z012 : le bouclier arrête de face, pas aux pieds, ni de dos, ni les explosions', () => {
  const s = arena(), f = s.spawn('Z012', 0, -12); f.heading = 0; hit(s, f, 'torso', 50); assert.equal(f.hp, f.max); hit(s, f, 'leg', 50); assert.ok(f.hp < f.max); let hp = f.hp;
    hit(s, f, 'torso', 20, { d: back }); assert.ok(f.hp < hp); hp = f.hp; hit(s, f, 'torso', 20, { area: true }); assert.ok(f.hp < hp); for (let i = 0; i < 9; i++) hit(s, f, 'torso', 50);
    assert.equal(f.shield, 0);
});
test('Z015, Z018 : insensibles à leur élément ; la bouteille du Hazmat explose', () => {
  const s = arena(), a = s.spawn('Z015', 0, -12); hit(s, a, 'torso', 50, { element: 'Feu' }); assert.equal(a.hp, a.max);
  const b = s.spawn('Z018', 5, -12), c = s.spawn('Z001', 6.5, -12); hit(s, b, 'torso', 50, { element: 'Corrosion' }); assert.equal(b.hp, b.max);
    hit(s, b, 'weak', 60, { part: weak(b, 'bottle') }); assert.ok(b.hp <= 0 && c.hp < c.max);
});
test('Z016 : le premier tir de tête ne prend que le casque', () => { const s = arena(), f = s.spawn('Z016', 0, -12); hit(s, f, 'head', 100); assert.equal(f.hp, f.max); hit(s, f, 'head', 40);
  assert.ok(f.hp < f.max); });
test('Z017 mute un voisin, trois fois au plus', () => { const s = arena(), list = Array.from({ length: 5 }, (_, i) => s.spawn('Z001', i - 2, -30)), f = s.spawn('Z017', 0, -31);
  for (const o of [...list, f]) o.speed = 0.01; run(s, 45); assert.equal(list.filter(o => o.mutation).length, 3); });
test('Z019 relève trois corps, jamais deux fois le même, sans second crédit', () => {
  const s = arena(), f = s.spawn('Z019', 0, -20); let raised = 0; for (let i = 0; i < 6; i++) { const o = s.spawn('Z001', 2, -20); hit(s, o, 'torso', 999); const e = run(s, 7);
    raised += named(e, 'raise').length; const r = s.foes.find(a => a.raised), c = s.credits; if (r) { hit(s, r, 'torso', 999); assert.equal(s.credits, c); run(s, 1); } } assert.equal(raised, 3);
    assert.equal(f.kits, 0);
});
test('Z020 : enchaînés à 2,4 m ; couper la chaîne les étourdit', () => {
  const s = arena(), a = s.spawn('Z020', -2, -30), b = s.spawn('Z020', 2, -30); run(s, 4); assert.equal(a.link, b); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 3.2);
    hit(s, a, 'weak', 60, { part: weak(a, 'chain') }); assert.ok(!a.link && !b.link && a.stun > 0 && b.stun > 0);
});
test('Z022 : le goitre vaut 2,5 et le crachat s’annonce 0,8 s avant', () => {
  const s = arena(), f = s.spawn('Z022', 0, -12); f.heading = 0; const h = s.trace({ x: 0, y: 1.5, z: 0 }, ahead); assert.equal(h.zone, 'weak'); hit(s, f, 'weak', 10);
    assert.ok(Math.abs(f.max - f.hp - 25) < 1e-6);
  let told = null, shot = null; for (let t = 0; t < 12; t += STEP) { s.step(STEP, {}); for (const e of s.drain()) { if (e.type === 'foeSignal') told ??= t; if (e.type === 'spit') shot ??= t;
    } } assert.ok(Math.abs(shot - told - 0.8) < 0.05);
});
test('Z023 explose après 0,6 s, au milieu des siens', () => { const s = arena(), f = s.spawn('Z023', 0, -20), o = s.spawn('Z001', 1.5, -20); hit(s, f, 'torso', 999); assert.ok(o.hp === o.max);
  run(s, 0.7); assert.ok(o.hp <= 0); });
test('Z024 : carapace de dos, feu + corrosion la brisent', () => {
  const s = arena(), f = s.spawn('Z024', 0, -20); run(s, 1.5); assert.ok(Math.cos(f.heading) < -0.8, 'avance à reculons'); hit(s, f, 'torso', 50); assert.ok(f.max - f.hp < 10);
    hit(s, f, 'torso', 60, { element: 'Feu' }); hit(s, f, 'torso', 80, { element: 'Corrosion' }); assert.equal(f.shell, 0); assert.ok(!f.backward);
});
test('Z025 bondit à bord après 0,7 s accroupi, et la riposte le tue', () => { const s = arena(), f = s.spawn('Z025', 0, -16), e = run(s, 12, null, () => ({ defend: s.invaders.length > 0 }));
  assert.ok(named(e, 'foeSignal', 'leap')[0].seconds >= 0.7); assert.ok(named(e, 'board').length && named(e, 'defend')[0].ok); assert.ok(f.hp <= 0); });
test('Z026 immobilise le rail à six mètres ; couper l’appendice libère', () => {
  const s = arena(), f = s.spawn('Z026', 0, -10); while (f.state !== 'bind') s.step(STEP, {}); const u = s.pilot.u; run(s, 1, null, { move: 1 }); assert.ok(Math.abs(s.pilot.u - u) < 0.2);
    hit(s, f, 'weak', 60, { part: weak(f, 'tendril') }); run(s, 1, null, { move: 1 }); assert.ok(s.pilot.u - u > 3); run(s, 15); assert.notEqual(f.state, 'bind');
});
test('Z027 : deux Crawlers, sauf sous un coup massif', () => { const s = arena(); let f = s.spawn('Z027', 0, -20); for (let i = 0; i < 11; i++) hit(s, f, 'torso', 30);
  assert.equal(s.foes.filter(o => o.id === 'Z003').length, 2); s.foes = []; f = s.spawn('Z027', 0, -20); hit(s, f, 'torso', 400); assert.equal(s.foes.length, 0); });
test('Z028 : +25 PV/s après deux secondes de calme, pas sous Genesis', () => { const s = arena(), f = s.spawn('Z028', 0, -36); f.speed = 0; hit(s, f, 'torso', 200); run(s, 1.9);
  assert.equal(f.hp, 200); run(s, 4.1); assert.ok(f.hp > 285 && f.hp < 310, String(f.hp)); f.marks.Genesis = 4; const hp = f.hp; run(s, 1); assert.equal(f.hp, hp); });
test('Z029 creuse jusqu’à un générateur ; le monticule se tire', () => { const s = arena(), f = s.spawn('Z029', 0, -20); run(s, 1); assert.ok(f.y < -1 && f.state === 'burrow');
  assert.ok(s.trace({ x: f.x, y: 0.3, z: 0 }, ahead)); const e = run(s, 12); assert.ok(named(e, 'foeAct', 'erupt').length); assert.equal(f.y, 0); });
test('Z033 : la balle prend quelques rats, le feu prend la nappe', () => { const s = arena(), f = s.spawn('Z033', 0, -15); hit(s, f, 'torso', 500); assert.ok(f.hp > 25); run(s, 0.1);
  assert.ok(f.count < 20); hit(s, f, 'torso', 20, { element: 'Feu' }); assert.ok(f.hp <= 0); });
test('Z034 strie la visière', () => { const s = arena(); s.spawn('Z034', 0, -20); assert.ok(named(run(s, 15), 'visor').length); });
test('Z035 suit le bruit du tir', () => { const s = arena(), f = s.spawn('Z035', 0, -25); run(s, 1, null, { fire: true, aim: { o: { x: 0, y: 2, z: 3 }, d: { x: 1, y: 0.2, z: 0 } } });
  assert.equal(f.prey, s.pilot); run(s, 3); assert.notEqual(f.prey, s.pilot); });
test('Z036 charge là où l’on était : bouger suffit', () => {
  const s = arena(), f = s.spawn('Z036', 13, -15); s.pilot.u = 13; f.heading = 0; s.gens.forEach(g => { g.x = -30; }); while (f.state !== 'charge') s.step(STEP, { move: f.act ? -1 : 0 });
    run(s, 2.5, null, { move: -1 }); assert.equal(s.pilot.hp, s.pilot.max);
  const t = arena(), g = t.spawn('Z036', 13, -15); t.pilot.u = 13; t.gens.forEach(o => { o.x = -30; }); run(t, 6); assert.ok(t.pilot.hp < t.pilot.max && g);
});
test('Z037 découvre son ventre en se dressant ; le toucher le fait retomber', () => { const s = arena(), f = s.spawn('Z037', 0, -14); assert.ok(weak(f, 'belly').off);
  while (f.act?.kind !== 'maul') s.step(STEP, {}); s.step(STEP, {}); assert.ok(!weak(f, 'belly').off); hit(s, f, 'weak', 60, { part: weak(f, 'belly') }); assert.ok(f.stun > 0 && !f.act); });
test('Z038 : deux pattes brisées, plus de galop', () => { const s = arena(), f = s.spawn('Z038', 0, -30); for (const id of ['legFL', 'legFR']) hit(s, f, 'leg', 120, { part: weak(f, id) });
  run(s, 3); assert.equal(f.state, 'fallen'); const e = run(s, 10); assert.equal(named(e, 'foeAct', 'gallop').length, 0); });
test('Z040 longe le mur et colle le rail', () => { const s = arena(), f = s.spawn('Z040', 10, -36); let high = 0; const e = run(s, 12, () => { high = Math.max(high, f.y); });
  assert.ok(high > 2); assert.ok(named(e, 'web').length); });
test('Z041 chauffe : +10 par seconde à 5 m', () => { const s = arena(), f = s.spawn('Z041', 6, -4); f.x = s.pilot.x; s.modules.cooling = 0;
  s.fx.set('froid', [{ id: 'froid', stats: { cooling: -1 } }]); run(s, 2); const a = s.gun.heat; run(s, 1); assert.ok(s.gun.heat - a > 7.5, String(s.gun.heat - a)); });
test('Z042 éclate, sauf tué par le feu', () => { const s = arena(); let f = s.spawn('Z042', 0, -20); const o = s.spawn('Z001', 1.5, -20); hit(s, f, 'head', 999); assert.ok(o.hp < o.max);
  const hp = o.hp; f = s.spawn('Z042', 0, -20); hit(s, f, 'head', 999, { element: 'Feu' }); assert.equal(o.hp, hp); });
test('Z044 coupe un générateur quatre secondes', () => { const s = arena(); s.spawn('Z044', 0, -12); assert.equal(named(run(s, 4), 'genOff')[0].seconds, 4); });
test('Z047 relève les morts proches, quatre fois au plus', () => { const s = arena(), f = s.spawn('Z047', 0, -36); f.speed = 0; let n = 0; for (let i = 0; i < 8; i++) {
  const o = s.spawn('Z001', 2, -34); hit(s, o, 'torso', 999); n += named(run(s, 2), 'raise').length; for (const r of s.foes.filter(a => a.raised)) hit(s, r, 'torso', 999); } assert.equal(n, 4);
  });
test('Z048 : le parasite cherche un hôte, ou meurt', () => {
  const s = arena(), f = s.spawn('Z048', 0, -20), o = s.spawn('Z001', 4, -20); o.speed = 0; hit(s, f, 'torso', 999); assert.ok(s.foes.some(a => a.larva)); run(s, 4);
    assert.ok(o.host && o.max === 160 && !s.foes.some(a => a.larva)); s.foes = []; const g = s.spawn('Z048', 0, -20); hit(s, g, 'torso', 999); run(s, 8); assert.equal(s.foes.length, 0);
});
test('Z049 renvoie le plasma, craint le sonique', () => { const s = arena(), f = s.spawn('Z049', 0, -20); hit(s, f, 'torso', 50, { element: 'Plasma' }); assert.equal(f.hp, f.max);
  assert.ok(s.pilot.hp < s.pilot.max); hit(s, f, 'torso', 50, { element: 'Sonique' }); assert.ok(f.max - f.hp > 100); });
test('Z050 : au contact il blesse le réseau, de loin seulement les siens', () => { const s = arena(), f = s.spawn('Z050', 0, -14); run(s, 5);
  assert.ok(!s.foes.includes(f) && s.gens.some(g => g.max - g.hp >= 30)); assert.equal(s.stats.kills, 0); });
test('Z052 : l’armature continue, la pile l’éteint', () => { const s = arena(); let f = s.spawn('Z052', 0, -20); hit(s, f, 'torso', 700); assert.ok(f.husk && f.hp > 0);
  hit(s, f, 'weak', 120, { part: weak(f, 'battery') }); assert.ok(f.hp <= 0); f = s.spawn('Z052', 0, -20); hit(s, f, 'weak', 120, { part: weak(f, 'battery') }); assert.ok(f.hp <= 0); });
test('Z053 frappe deux cibles tant qu’il a trois bras', () => { const s = arena(), f = s.spawn('Z053', 0, -12); run(s, 5); assert.ok(f.second); const { dps } = f;
  for (const id of ['armL', 'armR']) hit(s, f, 'arm', 120, { part: weak(f, id) }); run(s, 0.1); assert.ok(!f.second && f.dps < dps * 0.6); });
test('Z054 : il faut les deux têtes', () => { const s = arena(); let f = s.spawn('Z054', 0, -20); hit(s, f, 'torso', 500); assert.ok(f.hp > 0 && f.heads === 1); hit(s, f, 'torso', 500);
  assert.ok(f.hp <= 0); f = s.spawn('Z054', 0, -20); for (const id of ['headL', 'headR']) hit(s, f, 'head', 80, { part: weak(f, id) }); assert.ok(f.hp <= 0); });
test('Z056 absorbe un voisin : +100 PV et son crédit, une seule fois', () => { const s = arena(), f = s.spawn('Z056', 0, -30), o = s.spawn('Z001', 1.5, -30); run(s, 5);
  assert.ok(!s.foes.includes(o)); assert.equal(f.max, 800); assert.equal(f.cost, 11); });
test('Z057 : trois copies, une seule saigne et paie', () => { const s = arena(), f = s.spawn('Z057', 0, -20), fake = s.foes.filter(o => o.decoy), c = s.credits; assert.equal(fake.length, 2);
  hit(s, fake[0], 'torso', 999); assert.equal(s.stats.kills, 0); assert.equal(s.credits, c); hit(s, f, 'torso', 999); assert.equal(s.foes.length, 0); assert.equal(s.credits, c + 15); });
test('Z058 partage les coups ; cordon coupé, plus de partage', () => { const s = arena(), f = s.spawn('Z058', 0, -20), o = s.spawn('Z021', 3, -20); run(s, 0.1); assert.equal(f.link, o);
  hit(s, f, 'torso', 40); assert.equal(f.max - f.hp, 20); assert.equal(o.max - o.hp, 20); hit(s, o, 'torso', 40); assert.equal(f.max - f.hp, 40);
  hit(s, f, 'weak', 40, { part: weak(f, 'cord') }); const { hp } = o; hit(s, f, 'torso', 20); assert.equal(o.hp, hp); });
test('Z059 porte deux traits différents', () => { const s = arena(), seen = new Set(); for (let i = 0; i < 40; i++) { const f = s.spawn('Z059', 0, -20); assert.equal(new Set(f.traits).size, 2);
  f.traits.forEach(t => seen.add(t)); } assert.equal(seen.size, 6); });
test('Z060 s’adapte à ce qui le blesse le plus', () => { const s = arena(), f = s.spawn('Z060', 0, -36); f.speed = 0; hit(s, f, 'torso', 50, { element: 'Feu' }); run(s, 5);
  assert.equal(f.adapted, 'Feu'); const { hp } = f; hit(s, f, 'torso', 50, { element: 'Feu' }); assert.ok(hp - f.hp < 16); const h2 = f.hp; hit(s, f, 'torso', 50, { element: 'Glace' });
  assert.ok(h2 - f.hp >= 50); });
test('Z062 : un tir qui frôle le change en sable', () => { const s = arena(), f = s.spawn('Z062', 0, -15); s.step(STEP, { fire: true, aim: { o: { x: 0.8, y: 1, z: 0 }, d: ahead } });
  assert.ok(f.state === 'sand' && f.untouchable); run(s, 1.5); assert.ok(!f.untouchable && !f.hidden); });
test('Z066 n’avance que dans le noir', () => { const s = arena(), f = s.spawn('Z066', 0, -34); run(s, 0.1); let light = 0, dark = 0; for (let i = 0; i < 300; i++) { const z = f.z;
  s.step(STEP, {}); if (s.time % 2.5 > 1.55) dark += f.z - z; else if (s.time % 2.5 > 0.05 && s.time % 2.5 < 1.5) light += f.z - z; } assert.ok(light < 0.01 && dark > 5, `${light} ${dark}`); });
test('Z067 mute à mi-vie', () => { const s = arena(), f = s.spawn('Z067', 0, -30); hit(s, f, 'torso', 180); run(s, 2); assert.ok(f.mutated && f.mutation); });
test('Z069 : le centre du rail est sûr, les bouts ne le sont pas', () => { const s = arena(), f = s.spawn('Z069', 5, -20); assert.equal(named(run(s, 20), 'bind').length, 0); s.pilot.u = 13;
  assert.ok(named(run(s, 4), 'bind').length && f); });
test('Z070 boit 0,2 point de charge par seconde', () => { const s = arena(), f = s.spawn('Z070', 0, -12); s.charge = 50; while (f.state !== 'drink') s.step(STEP, {}); const c = s.charge;
  run(s, 10); assert.ok(Math.abs(c - s.charge - 2) < 0.05); });
test('Z071 : Walkers 20 % plus vite à 10 m', () => { const s = arena(), w = s.spawn('Z001', 0, -30); run(s, 0.1); assert.equal(s.sum('foeSpeed', { foe: w }), 0); s.spawn('Z071', 3, -30);
  run(s, 0.1); assert.ok(Math.abs(s.sum('foeSpeed', { foe: w }) - 0.2) < 1e-9); });
test('Z073 désigne une cible à toute la horde ; toucher son bras annule', () => {
  const s = arena(), f = s.spawn('Z073', 0, -30), w = [-9, 0, 9].map(x => s.spawn('Z001', x, -34)); while (!s.order) s.step(STEP, {}); run(s, 0.1); const { gen } = s.order;
    assert.ok(w.every(o => o.target === gen)); assert.ok(!weak(f, 'raised').off); hit(s, f, 'weak', 5, { part: weak(f, 'raised') }); assert.equal(s.order, null);
});
test('Z074 couvre cinq alliés ; la gravité ouvre la garde', () => { const s = arena(), f = s.spawn('Z074', 0, -30), w = Array.from({ length: 8 }, (_, i) => s.spawn('Z021', i - 4, -31));
  run(s, 0.2); assert.equal(w.filter(o => o.wardUntil > s.time).length, 5); const o = w.find(a => a.wardUntil > s.time); hit(s, o, 'torso', 40); assert.equal(o.max - o.hp, 10);
  hit(s, f, 'torso', 10, { element: 'Gravité' }); run(s, 0.6); assert.ok(w.every(a => !(a.wardUntil > s.time))); });
test('Z076 est invisible jusqu’au coup, et son cœur s’entend', () => { const s = arena(), f = s.spawn('Z076', 0, -36), e = run(s, 1.5); assert.ok(f.hidden && named(e, 'heartbeat').length);
  hit(s, f, 'torso', 5); run(s, 0.3); assert.ok(!f.hidden && f.fade < 0.3); });
test('Z077 : les plaques tiennent partout, la corrosion les ronge, la charge montre le dos', () => { const s = arena(), f = s.spawn('Z077', 0, -28); hit(s, f, 'leg', 100);
  assert.ok(f.max - f.hp < 30); const p = f.plate; hit(s, f, 'torso', 50, { element: 'Corrosion' }); assert.ok(p - f.plate > 150); let turned = false;
  run(s, 12, () => { if (f.state === 'stuck' && f.t > 1.2) turned ||= Math.cos(f.heading) < 0; }); assert.ok(turned); });
test('Z078 arrache un générateur ; assez de dégâts l’en empêchent', () => {
  const s = arena(); for (const g of s.gens) g.hp = g.max = 5000; const f = s.spawn('Z078', 0, -12); while (f.act?.kind !== 'uproot') s.step(STEP, {}); s.step(STEP, {}); hit(s, f, 'torso', 400);
    s.step(STEP, {}); assert.equal(f.state, 'stuck'); assert.ok(s.gens.every(g => g.hp > 0)); run(s, 20); assert.equal(s.gens.filter(g => g.hp <= 0).length, 1);
});
test('Z079 : seize rejetons au plus, aucun sans poche', () => { const s = arena(), f = s.spawn('Z079', 0, -36); f.speed = 0; run(s, 60); assert.equal(f.summoned, 16); const t = arena(),
  g = t.spawn('Z079', 0, -36); for (const i of [0, 1, 2]) hit(t, g, 'weak', 100, { part: weak(g, 'pouch' + i) }); run(t, 15); assert.equal(t.foes.length, 1); });
test('Z080 coordonne trois familles, jusqu’à ce que sa couronne casse', () => { const s = arena(), f = s.spawn('Z080', 0, -34);
  for (const [i, id] of ['Z001', 'Z011', 'Z041', 'Z001'].entries()) s.spawn(id, i * 2 - 3, -36); const e = run(s, 5); assert.equal(named(e, 'coordinate')[0].families.length, 3);
  hit(s, f, 'weak', 300, { part: weak(f, 'crown') }); assert.equal(named(run(s, 20), 'coordinate').length, 0); });
test('huit mutations : coût +25 %, une seule par infecté', () => {
  const effect = { MUT01: f => f.speed > 1.8, MUT02: f => f.max === 150, MUT03: f => f.immune.includes('Glace'), MUT04: f => f.immune.includes('Feu'), MUT05: () => true, MUT06: () => true,
    MUT07: () => true, MUT08: () => true };
  for (const id in effect) { const s = arena(), f = s.spawn('Z001', 0, -20, { mutation: id }); assert.equal(f.cost, 2); assert.ok(effect[id](f), id); run(s, 14); const c = s.credits;
    if (id === 'MUT08') { f.hp = 50; const g = run(s, 1); assert.ok(f.hp > 54 && g); } if (id === 'MUT06') assert.ok(f.spark !== undefined); hit(s, f, 'torso', 9999);
    if (id === 'MUT07') { assert.ok(f.risen && Math.abs(f.hp - 30) < 1e-6); run(s, 1); hit(s, f, 'torso', 9999); } assert.ok(f.hp <= 0, id); assert.equal(s.credits, c + 10);
    if (id === 'MUT05') assert.equal(s.zones[0].kind, 'toxic'); }
});
test('garde-fous : renforts, relèves et copies ne dépassent jamais 90 infectés', () => {
  const s = arena(); for (let i = 0; i < 80; i++) s.spawn(['Z008', 'Z079', 'Z047', 'Z057', 'Z019', 'Z080'][i % 6], (i % 12) - 6, -20 - (i % 15)); const n = s.foes.length; let top = 0;
    run(s, 25, t => { if (t % 1 < STEP) for (const f of s.foes.slice(0, 4)) hit(s, f, 'torso', 400); top = Math.max(top, s.foes.length); });
    assert.ok(top <= Math.max(n, MAX_FOES), `${n} puis ${top}`);
});

const plain = () => { const s = new Siege({ seed: 5 }); s.rules.fullRoster = true; s.startDay(); s.queue = []; return s; };
const turn = (s, seconds) => { for (let t = 0; t < seconds; t += STEP) s.step(STEP, {}); return s.drain(); };
test('arsenal : le silence coupe les attaques spéciales sans figer un vol', () => {
  const run = hush => { const s = plain(), f = s.spawn('Z022', 0, -20), b = s.spawn('Z034', 3, -30); if (hush) f.silenced = b.silenced = 9; const seen = turn(s, 5);
    return { b, n: seen.filter(e => e.type === 'foeSignal').length }; };
  assert.ok(run(false).n > 0); const { b, n } = run(true); assert.equal(n, 0); assert.ok(b.y > 1, 'le corbeau vole toujours');
});
test('arsenal : reveal dévoile le Stalker et le Mimic, quiet laisse dormir et ne guide pas', () => {
  const s = plain(); s.fx.set('essai', [{ id: 'essai', stats: { reveal: 1, quiet: 1 } }]); const k = s.spawn('Z076', 0, -38); turn(s, 1); assert.ok(!k.hidden && k.fade < 0.1);
  const q = plain(); const h = q.spawn('Z076', 0, -38); turn(q, 1); assert.ok(h.hidden);
  const sleepers = quiet => { const s = plain(); if (quiet) s.fx.set('essai', [{ id: 'essai', stats: { quiet: 1 } }]); const f = s.spawn('Z010', 0, -30); f.wake = 2; turn(s, 3); return f.state;
    };
  assert.notEqual(sleepers(false), 'sleep'); assert.equal(sleepers(true), 'sleep');
});
test('arsenal : un mort sans corps ne nourrit et ne relève personne', () => {
  const s = plain(), a = s.spawn('Z001', 0, -30), b = s.spawn('Z001', 1, -30); turn(s, 0.1); a.noCorpse = true; s.hurt(a, 9999); s.hurt(b, 9999);
    assert.deepEqual(s.corpses.map(c => c.uid), [b.uid]);
});
