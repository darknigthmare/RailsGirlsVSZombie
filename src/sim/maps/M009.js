// Sewer Nightmare — le collecteur se remplit et se vide. Deux vannes purgent la salle ; l'eau ralentit la horde, conduit le courant et ronge les générateurs.
import { after, bowl, climb, near, places, prop, restore, say, stepLater, walks } from './toolsC.js';

export const LOW = -0.55, HIGH = 0.5, QUAY = 0.9, VALVES = [[-10.9, -15.5], [10.9, -15.5]], TUNNELS = [[0, -40], [-14, -27], [14, -27]];
export const PILLARS = [-1, 1].flatMap(k => [-20, -29, -38].map(z => ({ x: k * 8.6, z, r: 0.95, tall: [0.9, 11], mat: 'concrete' })));
const flooded = s => s.site.level > 0.12;
const valve = i => prop('valve' + i, 'valve', VALVES[i][0], 1.55, VALVES[i][1], 0.75, 130, 'Vanne de purge', s => {
  const o = s.site; o.purge = 13; o.valves[i] = 1; o.wave = 1; say(s, 'valve', 'Vanne ouverte : le bassin se vide', { x: VALVES[i][0], z: VALVES[i][1] });
  after(s, 25, () => { o.valves[i] = 0; restore(s, valve(i)); });
});
export default {
  tracks: [bowl(20, 0.72, QUAY)],
  spare: [{ x: -6.4, z: -5.6 }, { x: 6.4, z: -5.6 }], order: [0, 1, 2, 3, 6, 7, 8, 4, 5],
  slots: places([[-8.4, -11.6], [-2.9, -13.4], [2.9, -13.4], [8.4, -11.6], [-6, -17.6], [6, -17.6], [0, -8.6]]),
  bounds: { x: 13, near: -7, far: -40 }, obstacles: PILLARS,
  // Le grand tunnel, puis les deux collecteurs latéraux ; par hautes eaux, ils remontent des canaux.
  mouth(random, day) { const m = day < 3 ? 0 : Math.floor(random() * 3), [x, z] = TUNNELS[m]; return m ? { x: x * 0.93, z: z + (random() - 0.5) * 4, y: -0.9 } : { x: x + (random() - 0.5) * 9, z: z + (random() - 0.5) * 2 }; },
  effects: [{ id: 'M009', stats: {
    foeSpeed: (s, c) => (c?.foe && walks(c.foe) && !c.foe.boss && flooded(s) ? -0.28 * Math.min(1, s.site.level / 0.4) : 0),
    elementDamage: (s, c) => (c?.element === 'Électricité' && flooded(s) ? 0.3 : c?.element === 'Feu' && flooded(s) ? -0.15 : 0)
  } }],
  props(s) { s.site = { level: LOW, phase: 'dry', t: 9, purge: 0, valves: [0, 0], wave: 0, later: [] }; return [valve(0), valve(1)]; },
  start(s) { Object.assign(s.site, { phase: 'dry', t: s.weather === 'MET04' ? 7 : 11 }); for (const i of [0, 1]) if (!s.site.valves[i]) restore(s, valve(i)); },
  end(s) { s.site.phase = 'dry'; s.site.level = LOW; },
  step(s, dt) {
    const o = s.site; stepLater(s); climb(s, dt); o.t -= dt; o.wave = Math.max(0, o.wave - dt * 0.5); if (o.purge > 0) { o.purge -= dt; if (o.phase !== 'dry') { o.phase = 'dry'; o.t = 12; } if (o.wave > 0) for (const f of s.foes) if (walks(f) && flooded(s)) s.push(f, 0, -dt * 5); }
    if (o.phase === 'dry' && o.t <= 0 && o.purge <= 0) { o.phase = 'warn'; o.t = 3.5; say(s, 'flood', 'L’eau monte', { x: 0, z: -38 }); s.telegraph({ kind: 'flood', x: 0, z: -20, r: 12, seconds: 3.5 }); }
    else if (o.phase === 'warn' && o.t <= 0) { o.phase = 'high'; o.t = 13; }
    else if (o.phase === 'high' && o.t <= 0) { o.phase = 'dry'; o.t = s.weather === 'MET04' ? 11 : 16; say(s, 'ebb', 'L’eau redescend'); }
    o.level = near(o.level, o.phase === 'high' ? HIGH : LOW, dt * (o.purge > 0 ? 0.5 : 0.24));
    if (o.level > 0.3) { o.bite = (o.bite ?? 0) + dt; if (o.bite >= 0.5) { for (const g of s.gens) if (g.hp > 0) s.hurtGen(g, s.config.rhythm === false ? 0.55 : 0.35 * Math.min(1, s.rules.crisis), { id: 'eau', map: true }); o.bite = 0; } }
  }
};
