// Last Train — le convoi roule : tunnels et régions défilent, le wagon de queue se décroche.
import { clamp } from '../core.js';
import { straight } from './common.js';
import { say } from './toolsB.js';
import { WEATHER_EFFECTS } from '../weather.js';

export const SPEED = 20, DECK = { half: 8.3, front: 7, cut: -29.6, back: -43 };
// La ligne, en boucle : [paysage, longueur en mètres].
export const LINE = [['tunnel', 180], ['forest', 330], ['tunnel', 150], ['viaduct', 300], ['tunnel', 210], ['town', 330]];
const LOOP = LINE.reduce((n, [, l]) => n + l, 0);
export function regionAt(distance) {
  let d = ((distance % LOOP) + LOOP) % LOOP, i = 0; const base = distance - d;
  let start = 0; while (d >= start + LINE[i][1]) start += LINE[i++][1];
  return { kind: LINE[i][0], index: i, start: base + start, end: base + start + LINE[i][1], next: LINE[(i + 1) % LINE.length][0] };
}
// Le temps change avec la région, à la sortie du tunnel : neige en forêt, ciel dégagé sur le viaduc, pluie en ville. Sous le tunnel, on voit encore par la bouche le ciel qu'on quitte.
export const SKIES = { forest: 'MET07', viaduct: 'MET01', town: 'MET04' };
const IMPOSED = ['EVH01', 'EVH05']; // brouillard et orage annoncés la veille
// Le convoi roule la nuit : la journée commence 34 m avant la sortie du tunnel qui mène au ciel annoncé la veille.
function onward(o, sky) { let r = regionAt(o.distance); while (SKIES[r.kind] !== sky || r.start - 34 < o.distance) r = regionAt(r.end); o.distance = r.start - 34; }
// Une météo imposée (événement du jour, mode) couvre toute la ligne. Sans règles de météo, le temps du jour reste neutre : site.sky ne sert qu'à l'image.
function cross(s, kind) {
  const id = SKIES[kind]; if (!id || s.rules.forcedWeather) return; if (!s.site.sky) return;
  s.site.sky = id; if (s.rules.weather) { s.weather = id; s.fx.set('weather', [WEATHER_EFFECTS[id]]); } s.emit('region', { region: kind, weather: id, out: true });
}
const lever = s => ({ id: 'coupling', kind: 'coupling', x: 0, y: 1.05, z: DECK.cut + 0.5, r: 0.75, hp: 90, label: 'Attelage du wagon de queue', drawn: true, on: () => {
  Object.assign(s.site, { tail: 'free', tailV: 1.5 }); say(s, 'uncouple', 'Wagon de queue décroché', { x: 0, z: DECK.cut });
} });
const couple = s => { Object.assign(s.site, { tail: 'attached', tailZ: 0, tailV: 0 }); if (!s.props.some(p => p.id === 'coupling')) s.addProp(lever(s)); };

export default {
  tracks: [straight(7.4)],
  spare: [{ x: 0, z: -17.6 }],
  slots: [[-5.6, -8.6], [-1.9, -9.2], [1.9, -9.2], [5.6, -8.6], [0, -14], [-4.6, -14], [4.6, -14]].map(([x, z]) => ({ x, z })),
  bounds: { x: 8, near: -6, far: -43 }, obstacles: [{ x: -3.4, z: -21, r: 1.1 }, { x: 4.2, z: -23.5, r: 1.1 }, { x: 0.6, z: -36, r: 1 }],
  // De la queue du train ; dès le jour 3, ils grimpent aussi par les flancs.
  mouth(random, day) { const side = day >= 3 && random() < 0.35 ? (random() < 0.5 ? -1 : 1) : 0; return side ? { x: side * 7.6, z: -24 - random() * 4 } : {
    x: (random() - 0.5) * 13, z: -38 - random() * 3, y: 0 }; },
  effects: [{ id: 'M007', stats: { foeSpeed: s => ({ tunnel: 0.12, viaduct: -0.12 })[s.site?.region] ?? 0 }, on: {
    // Sans wagon de queue, la horde doit escalader le bord du suivant.
    spawn: (s, { foe: f }) => { if (s.site?.tail === 'free' && !f.boss && f.z < DECK.cut) { f.z = DECK.cut + 1.2 + s.combatRandom() * 1.5; f.stun = Math.max(f.stun, 0.7); } },
    bossStart: s => couple(s)
  } }],
  props(s) { s.site = { distance: 146, region: 'tunnel', next: 180, warned: false, tail: 'attached', tailZ: 0, tailV: 0, jolt: 0, moving: false }; return [lever(s)]; },
  skies: Object.values(SKIES),
  start(s) {
    const o = s.site, set = s.rules.forcedWeather || IMPOSED.includes(s.dayEvent) || (s.rules.weather && !Object.values(SKIES).includes(s.weather));
    couple(s); o.moving = true; o.sky = null; if (set) return;
    if (s.rules.weather) onward(o, o.sky = s.weather); else { const r = regionAt(o.distance); o.sky = SKIES[r.kind] ?? SKIES[r.next]; s.emit('region', { region: r.kind, weather: o.sky }); }
  }, end(s) { s.site.moving = false; },
  step(s, dt) {
    const o = s.site, r = regionAt(o.distance); o.distance += SPEED * dt; o.region = r.kind; o.next = r.end; o.jolt = Math.max(0, o.jolt - dt * 1.4);
    // Le sifflet prévient l'oreille 2,5 s avant ; l'œil ne voit rien venir, puisqu'on regarde en arrière.
    if (!o.warned && r.end - o.distance < SPEED * 2.5) { o.warned = true; say(s, 'whistle', r.next === 'tunnel' ? 'Tunnel devant' : 'Sortie de tunnel', { next: r.next }); s.telegraph({
      kind: 'jolt', x: 0, z: -18, r: 0, seconds: 2.4, next: r.next }); }
    if (o.distance >= r.end) {
      o.warned = false; o.jolt = 1; cross(s, r.next); const side = s.combatRandom() < 0.5 ? -1 : 1; o.side = side; s.pilot.v += side * 3; say(s, 'jolt', '', { next: r.next });
      for (const f of [...s.foes]) { if (f.y > 3 && r.next === 'tunnel') s.damage(f, 'torso', 1, { x: f.x, y: f.y + 1, z: f.z }, { x: 0, y: 0, z: -1 }, 12, {
        damage: 140, source: 'map', area: true }); else if (!f.y) { s.stun(f, 0.6); s.push(f, side * 1.1, 0); } }
    }
    if (o.tail === 'free') {
      o.tailV = Math.min(SPEED, o.tailV + 7 * dt); o.tailZ -= o.tailV * dt;
      for (const f of [...s.foes]) if (!f.boss && f.z < DECK.cut + 0.2 && !f.y) { f.z -= o.tailV * dt; f.stun = Math.max(f.stun, 0.2); if (f.z < DECK.back - 22) s.kill(f, 'torso', {
        x: f.x, y: 1, z: f.z }, { x: 0, y: 0, z: -1 }, 'map'); }
    }
    for (const f of s.foes) if (!f.y) f.x = clamp(f.x, -DECK.half + f.r, DECK.half - f.r);
  }
};
