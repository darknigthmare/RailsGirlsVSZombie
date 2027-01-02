// Dead Mall — Attaque par-dessus. Le rail tourne autour du kiosque, au sol et sur son toit ; la horde sort des galeries et saute de la mezzanine.
import { ring, link, say, dropProp } from './common.js';

export const FLOOR2 = 4.6, EDGE = 23, R0 = 9, R1 = 6;
const at = (deg, r, y) => { const a = deg * Math.PI / 180; return { x: Math.sin(a) * r, z: -Math.cos(a) * r, ...(y === undefined ? {} : { y }) }; };
export const GALLERIES = [0, 72, 144, 216, 288], LUSTRES = [0, 144, 216].map(a => ({ a, ...at(a, 20.5, 6.4) })), STAIRS = [36, 180, 324].map(a => ({ a, ...at(a, 21) }));
// Colonnes de part et d'autre des escaliers et entre les galeries.
export const COLUMNS = [22, 50, 108, 166, 194, 252, 310, 338];
const PANELS = STAIRS.map(e => at(e.a + 9, 19.5, 1.1));
// Escaliers mécaniques : lancés à l'envers, ils renvoient tout ce qui passe à leur pied.
function reverse(s, i) {
  const e = STAIRS[i]; s.decor.stairs[i] = 12; say(s, 'escalator', 'Escalator inversé', '', { ...e, sound: 'skill' });
  s.zone({ kind: 'escalator', x: e.x, z: e.z, r: 5, life: 12, slow: 0.5, step: (g, o, dt) => { for (const f of g.inRadius(o.x, o.z, o.r)) if (!f.boss && !f.heavy && !(f.y > 1)) { const l = Math.hypot(f.x, f.z) || 1; f.x += f.x / l * 1.3 * dt; f.z += f.z / l * 1.3 * dt; } } });
}
const panel = i => ({ id: 'panneau' + i, kind: 'commande', decor: true, ...PANELS[i], r: 0.55, hp: 70, label: 'Commande d’escalator', on: s => { reverse(s, i); s.decor.wait[i] = 34; } });
// Devant trois galeries depuis D293. Avant, deux sur trois pendaient entre deux galeries, là où personne ne passe.
const OLD = [0, 120, 240].map(a => at(a, 20.5, 6.4)), hung = s => (s.config.rhythm === false ? OLD : LUSTRES);
const lustre = (s, i, l = hung(s)[i]) => ({ id: 'lustre' + i, kind: 'explosif', decor: true, x: l.x, y: l.y, z: l.z, r: 0.95, hp: 160, label: 'Lustre de la verrière', on: g => {
      g.decor.glass[i] = 0; say(g, 'verriere', 'La verrière cède', '', { x: l.x, z: l.z, sound: 'boom' }); g.telegraph({ kind: 'verriere', x: l.x, z: l.z, r: 5.5, seconds: 0.6, run: o => { o.explode({ x: l.x, y: 0.5, z: l.z, r: 5.5, damage: 520, source: 'decor', kind: 'verre', knock: 1 }); if (o.config.rhythm !== false) o.zone({ kind: 'verre', x: l.x, z: l.z, r: 5, life: 8, slow: 0.45 }); } });
    } });
export default {
  tracks: [ring(R0), ring(R1, -Math.PI, Math.PI, { y: FLOOR2 })],
  links: [-135, -45, 45, 135].flatMap(d => { const a = d * Math.PI / 180; return link(0, a * R0, 1, a * R1); }),
  slots: [...[0, 60, 120, 180, 240, 300].map(a => at(a, 15.5)), ...[30, 150, 270].map(a => at(a, 16.5))],
  bounds: { x: 32, near: 32, far: -32 }, obstacles: COLUMNS.map(a => ({ ...at(a, EDGE), r: 0.7, tall: [0.44, 14], mat: 'concrete' })),
  // La menace fait le tour du kiosque : un secteur, puis deux, puis tous. À partir du jour 3, une part saute de l'étage.
  mouth(random, day) {
    const open = day < 3 ? [0] : day < 5 ? [0, 1, 4] : [0, 1, 2, 3, 4], a = GALLERIES[open[Math.floor(random() * open.length)]], up = day >= 3 && random() < 0.2 + day * 0.03;
    return up ? { ...at(a + (random() - 0.5) * 44, 29, FLOOR2), ledge: true } : at(a + (random() - 0.5) * 9, 33);
  },
  props(s) {
    s.decor = { glass: [1, 1, 1], stairs: [0, 0, 0], wait: [0, 0, 0] };
    return [0, 1, 2].map(i => lustre(s, i)).concat([0, 1, 2].map(panel));
  },
  // Lustres : trois pour toute la partie avant D293, autant dire aucun. Ils sont raccrochés chaque matin, et le verre tombé retient ceux qui le traversent.
  start(s) { if (s.config.rhythm === false) return; s.decor.glass = [1, 1, 1]; for (const p of [0, 1, 2].map(i => lustre(s, i))) if (!s.props.some(o => o.id === p.id)) s.addProp(p); },
  step(s, dt) {
    const d = s.decor; for (let i = 0; i < 3; i++) { d.stairs[i] = Math.max(0, d.stairs[i] - dt); if (d.wait[i] > 0 && (d.wait[i] -= dt) <= 0) s.addProp(panel(i)); }
    // Saut de la mezzanine : chute, réception, une demi-seconde pour se relever.
    for (const f of s.foes) if (f.ledge) { if (Math.hypot(f.x, f.z) > EDGE - 0.6) f.y = FLOOR2; else { f.vy = (f.vy ?? -1) - 14 * dt; f.y += f.vy * dt; if (f.y <= 0) { f.y = 0; f.ledge = false; f.vy = 0; s.stun(f, 0.5); s.emit('land', { foe: f, x: f.x, z: f.z }); } } }
  }
};
