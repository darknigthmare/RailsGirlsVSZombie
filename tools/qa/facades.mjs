// Les façades simples des effets (render/fx/facades.js) tombent-elles sur le décor dessiné ? Sans navigateur : node tools/qa/facades.mjs [M001,M004] [--ecart 1.2]
// Des rayons partent de l'œil de la tireuse vers la largeur de l'écran. juste : les deux tombent au même endroit ; muet : le décor est touché mais aucune façade ne répond ; faux : la poussière flotterait devant ou derrière.
import { MAPS } from '../../src/sim/maps/index.js';
import { facade } from '../../src/render/fx/facades.js';
import { scan } from './murs.mjs';

const a = process.argv.slice(2), i = a.indexOf('--ecart'), slack = i < 0 ? 1.2 : +a[i + 1];
for (const id of (a.find(q => /^M\d/.test(q)) ?? Object.keys(MAPS).join()).split(',')) {
  const { s, cast, decor } = await scan(id), t = s.map.tracks[0], n = t.loop ? 12 : 5; let good = 0, mute = 0, wrong = 0, air = 0, rule = 0; const bad = {}, dumb = {};
  for (let k = 0; k < n; k++) {
    const p = t.at(t.min + (t.max - t.min) * (t.loop ? k / n : (k + 0.5) / n)), yaw = p.yaw ?? 0, o = { x: p.x + Math.sin(yaw) * 0.6, y: (p.y ?? 0) + 1.8, z: (p.z ?? 0) + Math.cos(yaw) * 0.6 };
    for (let q = -40; q <= 40; q += 2.5) for (const e of [1, 4, 8, 14]) { const w = -yaw + q * Math.PI / 180, c = Math.cos(e * Math.PI / 180), d = { x: Math.sin(w) * c, y: Math.sin(e * Math.PI / 180), z: -Math.cos(w) * c }, seen = cast(o, d, 70), who = cast.who, f = facade(id, o, d, 70, { game: s, bays: decor.bays }), wall = s.wallAt(o, d); if (wall !== null && wall < 70 && !(f?.t < wall)) { rule++; continue; } if (!f) { if (seen > 1) { mute++; dumb[who] = (dumb[who] ?? 0) + 1; } else air++; continue; } if (seen && Math.abs(f.t - seen) < slack) good++; else if (seen && seen < f.t) good += 0, bad.devant = (bad.devant ?? 0) + 1; else { wrong++; const key = `${f.matter} ${f.x.toFixed(0)},${f.y.toFixed(0)},${f.z.toFixed(0)} vu ${seen ? seen.toFixed(0) + ' ' + who : 'rien'} calculé ${f.t.toFixed(0)}`; bad.list ??= []; bad.list.push(key); } }
  }
  console.log(`${id} juste ${good}  caché par un objet plus proche ${bad.devant ?? 0}  mur des règles ${rule}  muet ${mute}  faux ${wrong}  ciel ${air}`); for (const k of (bad.list ?? []).filter((_, i, l) => i % Math.ceil(l.length / 4) === 0)) console.log('   ' + k); console.log('   muets : ' + Object.entries(dumb).sort((x, y) => y[1] - x[1]).slice(0, 6).map(e => e.join(' ×')).join(', '));
}
process.exit(0);
