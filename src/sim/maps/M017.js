// Graveyard Rising — la horde vient de partout. Les mausolées s'ouvrent l'un après l'autre : briser le sceau les referme.
import { ring } from './common.js';
import { after, climb, places, polar, prop, restore, say, stepLater } from './toolsC.js';

export const RING = 10, TOMBS = [45, 135, -135, -45].map(a => ({ a, ...polar(a, 27) }));
const slot = (a, r) => { const p = polar(a, r); return [p.x, p.z]; };
const seal = i => { const p = polar(TOMBS[i].a, 23.3); return prop('seal' + i, 'seal', p.x, 2.9, p.z, 0.85, 230, 'Sceau du mausolée', s => close(s, i)); };
function close(s, i) { const o = s.site, p = polar(TOMBS[i].a, 22.6); o.open[i] = 0; o.shut[i] = 1; say(s, 'close', 'Mausolée refermé', p); for (const f of [...s.inRadius(p.x, p.z, 2.4)]) if (!f.boss) s.damage(f, 'torso', 1, { x: f.x, y: 1, z: f.z }, { x: 0, y: 0, z: 1 }, 12, { damage: 420, source: 'map', area: true }); }
export default {
  tracks: [ring(RING)],
  slots: places([slot(0, 15.6), slot(72, 15.6), slot(-72, 15.6), slot(144, 15.6), slot(-144, 15.6), slot(36, 16.4), slot(-36, 16.4), slot(180, 16.4)]),
  bounds: { x: 36, near: 36, far: -36 }, obstacles: [...TOMBS.map(({ x, z }) => ({ x, z, r: 3.7 })), ...[[8, 20], [-20, 22], [100, 21], [-102, 21.5], [165, 22], [-162, 21]].map(([a, r]) => ({ ...polar(a, r), r: 0.9 }))],
  // L'arc d'arrivée s'élargit : 100° au jour 1, 220° au jour 2, tout le cercle ensuite. Certains sortent de terre.
  mouth(random, day) { const span = day < 2 ? 50 : day < 3 ? 110 : 180, a = (random() * 2 - 1) * span, dig = day > 1 && random() < 0.3, base = Math.round(a / 90) * 90, p = dig ? polar(base + (a - base) * 0.5, 25 + random() * 2) : polar(a, 36); return dig ? { ...p, y: -1.7 } : p; },
  effects: [{ id: 'M017', stats: {} }],
  props(s) { s.site = { later: [], open: [0, 0, 0, 0], shut: [0, 0, 0, 0], next: 9, left: [0, 0, 0, 0], beat: 0 }; return []; },
  start(s) { s.site.next = s.day < 2 ? 14 : 8; },
  end(s) { s.site.open = [0, 0, 0, 0]; s.props = s.props.filter(p => p.kind !== 'seal'); },
  step(s, dt) {
    const o = s.site; stepLater(s); climb(s, dt, 0.9); o.shut = o.shut.map(v => Math.max(0, v - dt));
    if (s.phase === 'combat' && (o.next -= dt) <= 0) {
      const closed = o.open.map((v, i) => (v ? -1 : i)).filter(i => i >= 0); o.next = Math.max(s.config.rhythm === false ? 9 : 12, 19 - s.day);
      if (closed.length) { const i = closed[Math.floor(s.combatRandom() * closed.length)], p = polar(TOMBS[i].a, 22); o.open[i] = 0.01; o.left[i] = s.config.rhythm === false ? 4 + Math.min(5, s.day) : Math.round((4 + Math.min(5, s.day)) * Math.min(1, s.rules.crisis)); say(s, 'open', 'Un mausolée s’ouvre', p); s.telegraph({ kind: 'tomb', x: p.x, z: p.z, r: 2.6, seconds: 2, run: () => { if (o.open[i]) { o.open[i] = 1; restore(s, seal(i)); } } }); }
    }
    if ((o.beat += dt) >= 1.7) { o.beat = 0; o.open.forEach((v, i) => { if (v < 1) return; if (o.left[i]-- > 0 && s.foes.length < 60) { const p = polar(TOMBS[i].a + (s.combatRandom() - 0.5) * 4, 23); s.spawn('Z001', p.x, p.z, { free: true }); } else if (o.left[i] < 0) { o.open[i] = 0; s.props = s.props.filter(q => q.id !== 'seal' + i); } }); }
  }
};
