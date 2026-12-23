// Lumières brèves. Un seul point d'entrée : light(x, y, z, couleur, puissance, rayon, durée). La lumière globale lit `list` ; à défaut, quelques lampes réelles suffisent.
import * as T from 'three';
import { lit, LIGHTS } from './particles.js';

const CELL = 2.5, CAP = 900; // un seul foyer par case de 2,5 m, puissance totale plafonnée : la nuit ne vire jamais au blanc
export class Lights {
  constructor(scene, quality) { this.list = []; this.own = true; this.lamps = Array.from({ length: [2, 3, 5][quality] }, () => { const l = new T.PointLight(0xffffff, 0, 30, 1.6); scene.add(l); return l; }); this.brightest = { position: new T.Vector3(), color: new T.Color(), intensity: 0 }; }
  add(x, y, z, color = [1, 0.7, 0.4], power = 120, radius = 18, seconds = 0.08) {
    const c = color.isColor ? [color.r, color.g, color.b] : typeof color === 'number' ? new T.Color(color).toArray() : color, m = Math.max(c[0], c[1], c[2], 0.001); const near = this.list.find(l => Math.abs(l.x - x) < CELL && Math.abs(l.z - z) < CELL && Math.abs(l.y - y) < CELL);
    if (near) { near.power = Math.max(near.power * (1 - near.t / near.seconds), power); near.t = 0; near.seconds = Math.max(near.seconds * 0.7, seconds); near.radius = Math.max(near.radius, radius); near.r = c[0] / m; near.g = c[1] / m; near.b = c[2] / m; near.x = x; near.y = y; near.z = z; return near; }
    const l = { x, y, z, r: c[0] / m, g: c[1] / m, b: c[2] / m, power, radius, seconds, t: 0, now: power }; this.list.push(l); return l;
  }
  update(dt) {
    let sum = 0; const { list } = this; let n = 0; for (const l of list) { l.t += dt; if (l.t >= l.seconds) continue; const q = 1 - l.t / l.seconds; l.now = l.power * q * q; sum += l.now; list[n++] = l; } list.length = n; if (sum > CAP) for (const l of list) l.now *= CAP / sum; list.sort((a, b) => b.now - a.now);
    for (let i = 0; i < LIGHTS; i++) { const l = list[i]; if (l) { lit.uLp.value[i].set(l.x, l.y, l.z, l.radius); const k = Math.min(3.2, l.now / 90); lit.uLc.value[i].set(l.r * k, l.g * k, l.b * k); } else lit.uLc.value[i].set(0, 0, 0); }
    for (const [i, m] of this.lamps.entries()) { const l = this.own ? list[i] : null; m.intensity = l ? l.now : 0; if (l) { m.position.set(l.x, l.y, l.z); m.color.setRGB(l.r, l.g, l.b); m.distance = l.radius; } }
    const top = list[0], b = this.brightest; b.intensity = top?.now ?? 0; if (top) { b.position.set(top.x, top.y, top.z); b.color.setRGB(top.r, top.g, top.b); }
  }
  clear() { this.list.length = 0; }
  dispose() { for (const l of this.lamps) { l.removeFromParent(); l.dispose(); } }
}
