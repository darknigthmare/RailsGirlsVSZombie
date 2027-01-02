// Forgotten Village — des habitants traversent la ligne de tir. La cloche les met à l'abri ; les lampions s'éteignent au passage de la horde.
import { ring } from './common.js';
import { say } from './toolsB.js';

// Portes des maisons et abris. Chaque traversée relie un côté de la rue à l'autre.
export const HOMES = [[-11, -27], [10.6, -25], [-10.8, -18.5], [10.8, -16.5]], SHELTERS = [[-11.6, -5.2], [11.6, -5.2]];
export const BELL = { x: 7.4, y: 5.1, z: -20.6 };
// Depuis D293, la cloche appelle aussi la horde : ce qui a dépassé la tour y retourne pendant quatre secondes. Sonner trop tôt ne sert qu'aux habitants.
export const CALL = { seconds: 4, r: 16, pull: 1.6 };
export const LANTERNS = [-13, -18, -23, -28, -33].flatMap(z => [{ x: -6.2, z }, { x: 6.2, z }]).concat([[-9, -9.5], [9, -9.5], [-3, -36], [3, -36]].map(([x, z]) => ({ x, z })));
const bell = s => ({ id: 'bell', kind: 'bell', ...BELL, r: 0.85, hp: 35, label: 'Cloche d’alerte', drawn: true, on: () => {
  const o = s.site; o.ring = 1; o.hide = 8; o.cool = 22; if (s.config.rhythm !== false) o.call = CALL.seconds; say(s, 'bell', 'Tout le monde à l’abri', { x: BELL.x, z: BELL.z }); for (const f of s.foes) s.slow(f, 0.4, 4);
} });
function civilian(s) {
  const o = s.site, i = Math.floor(s.combatRandom() * HOMES.length), [x, z] = HOMES[i], [tx, tz] = SHELTERS[x < 0 ? 1 : 0];
  const p = s.addProp({ id: 'civil' + o.count++, kind: 'civil', x, y: 0.95, z, r: 0.45, hp: 36, tx, tz, look: Math.floor(s.combatRandom() * 6), speed: 2.5 + s.combatRandom() * 0.7,
    heading: 0, age: 0, label: 'Habitant : ne pas tirer', friendly: true, drawn: true });
  p.on = () => { o.hurt.push({ x: p.x, z: p.z, look: p.look, heading: p.heading, t: 0 }); o.lost++; if (p.byFoe) say(s, 'civilLost', 'Un habitant est blessé', { x: p.x, z: p.z });
    else { s.credits = Math.max(0, s.credits - 60); s.energy = Math.max(0, s.energy - 15); say(s, 'civilShot', 'Vous avez touché un habitant : −60 crédits', { x: p.x, z: p.z }); } };
}

export default {
  tracks: [ring(24, -0.5, 0.5, { z: 24 })],
  spare: [{ x: 0, z: -17 }],
  slots: [[-6.4, -8], [-2.2, -9], [2.2, -9], [6.4, -8], [0, -13.4], [-4.6, -13], [4.6, -13]].map(([x, z]) => ({ x, z })),
  bounds: { x: 12, near: -7, far: -40 }, obstacles: [{ x: -7.6, z: -14.5, r: 0.8 }, { x: BELL.x, z: BELL.z, r: 1.3 }, { x: -3.2, z: -26, r: 1 }],
  // La rue, puis les deux venelles entre les maisons.
  mouth(random, day) { const m = day < 3 ? 0 : Math.floor(random() * 3) - 1; return m ? { x: m * 13, z: -31.5 - random() * 2 } : { x: (random() - 0.5) * 9, z: -38 }; },
  effects: [{ id: 'M015', stats: { foeSpeed: s => 0.15 * (1 - (s.site?.light ?? 1)) } }],
  props(s) { s.site = { lanterns: LANTERNS.map(l => ({ ...l, on: true })), light: 1, ring: 0, hide: 0, call: 0, cool: 0, count: 0, saved: 0, lost: 0, hurt: [], due: [] }; return [bell(s)]; },
  start(s) { const o = s.site, n = 2 + Math.ceil(s.day / 2); for (const l of o.lanterns) l.on = true; o.hurt = []; o.hide = 0; o.due = Array.from({
    length: n }, (_, i) => s.left * (0.12 + 0.76 * i / n)); if (!s.props.some(p => p.id === 'bell')) s.addProp(bell(s)); },
  end(s) { s.props = s.props.filter(p => p.kind !== 'civil'); },
  step(s, dt) {
    const o = s.site; o.ring = Math.max(0, o.ring - dt * 0.4); o.hide = Math.max(0, o.hide - dt);
    if (o.call > 0) { o.call -= dt; for (const f of s.inRadius(BELL.x, BELL.z, CALL.r)) if (!f.boss && !f.heavy && !(f.y > 1) && f.z > BELL.z + 1.5) { const dx = BELL.x - f.x, dz = BELL.z - f.z, l = Math.hypot(dx, dz) || 1, v = (f.speed + CALL.pull) * dt; f.x += dx / l * v; f.z += dz / l * v; } } if (o.cool > 0 && (o.cool -= dt) <= 0) s.addProp(bell(s));
    if (s.phase === 'combat') while (o.due.length && o.due[0] <= s.dayTime) { o.due.shift(); civilian(s); }
    for (const h of o.hurt) h.t += dt; if (o.hurt.length > 6) o.hurt.shift();
    for (const p of [...s.props]) {
      if (p.kind !== 'civil') continue; p.age += dt;
      // À couvert : accroupi derrière un mur bas, hors de la ligne de tir.
      p.hidden = o.hide > 0; p.y = p.hidden ? -4 : 0.95; if (p.hidden) continue;
      const dx = p.tx - p.x, dz = p.tz - p.z, l = Math.hypot(dx, dz); p.heading = Math.atan2(dx, dz); p.x += dx / l * p.speed * dt; p.z += dz / l * p.speed * dt;
      if (l < 0.7) { s.props = s.props.filter(q => q !== p); o.saved++; s.earn(60); say(s, 'civilSaved', 'Habitant à l’abri : +60 crédits', { x: p.x, z: p.z }); continue; }
      const f = s.foes.find(e => !e.y && Math.hypot(e.x - p.x, e.z - p.z) < e.r + 0.9); if (f && p.age > 1) { p.byFoe = true; s.hitProp(p, 18 * dt); p.byFoe = p.hp <= 0; }
    }
    for (const l of o.lanterns) if (l.on && s.foes.some(f => !f.y && Math.hypot(f.x - l.x, f.z - l.z) < 2)) { l.on = false; say(s, 'lantern', '', { x: l.x, z: l.z }); }
    o.light = o.lanterns.filter(l => l.on).length / o.lanterns.length;
  }
};
