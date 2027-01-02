// Lampes locales : jusqu'à 127 à la fois, rangées dans une grille de cases du monde (48 × 48 × 4). Chaque case garde ses seize lampes les plus fortes.
// Sources ramassées à chaque image :
//   - toute PointLight ou SpotLight de la scène (rien à faire) ;
//   - tout objet qui porte userData.light = { color, power, radius (ou range), offset: [x, y, z], on, flicker, spot: { dir: [x, y, z], angle, soft }, size, shadow, decay }.
//     radius : portée en mètres ; size : taille de la source, pour la pénombre ; color : hexadécimal, T.Color ou [r, g, b] ; power : même unité que PointLight.intensity ; on et flicker : valeur ou fonction(t) ; shadow: false interdit l'ombre.
import * as T from 'three';
import { U, state, adopt } from '../gi/inject.js';
import { lit, dark } from '../soil.js';

export const SIDE = 48, FLOORS = 4, CELL = 2.5, MAX = 127, PER = 16;
// Une enseigne plate éclaire devant elle, pas dans le mur qui la porte.
const AHEAD = [0, 0, 0.35], ZERO = [0, 0, 0], V = new T.Vector3(), Q = new T.Quaternion(), C = new T.Color();

// Lampe du décor éclatée, ou dans le coin d'un générateur mort. Seul le décor (dark.root) est concerné : ni la plateforme, ni les tirs, ni les générateurs.
const dead = (o, v) => { if (!dark.list.length || lit(v.x, v.y, v.z) >= 0.5) return false; for (let p = o; p; p = p.parent) if (p === dark.root) return true; return false; };
// Pur : range les lampes dans les cases. lights : [{ x, y, z, range, power }]. data : Uint32Array de SIDE² × FLOORS × 4. Renvoie le nombre de lampes refusées faute de place dans une case.
export function assign(lights, data, ox, oz, levels = [3, 7, 14]) {
  const bytes = new Uint8Array(data.buffer, data.byteOffset, SIDE * SIDE * FLOORS * 16), low = [-1e3, ...levels], high = [...levels, 1e3]; bytes.fill(0); let lost = 0;
  // Les plus fortes d'abord : quand une case est pleine, ce qui manque est ce qui se voyait le moins.
  for (let i = 0; i < lights.length; i++) {
    const l = lights[i], x0 = Math.max(0, Math.floor((l.x - l.range - ox) / CELL)), x1 = Math.min(SIDE - 1, Math.floor((l.x + l.range - ox) / CELL)), z0 = Math.max(0, Math.floor((l.z - l.range - oz) / CELL)), z1 = Math.min(SIDE - 1, Math.floor((l.z + l.range - oz) / CELL));
    for (let f = 0; f < FLOORS; f++) {
      const dy = Math.max(0, low[f] - l.y, l.y - high[f]); if (dy > l.range) continue; const r2 = l.range * l.range - dy * dy;
      for (let z = z0; z <= z1; z++) { const cz = oz + z * CELL, dz = Math.max(0, cz - l.z, l.z - cz - CELL); for (let x = x0; x <= x1; x++) {
        const cx = ox + x * CELL, dx = Math.max(0, cx - l.x, l.x - cx - CELL); if (dx * dx + dz * dz > r2) continue;
        const at = (x + SIDE * (z + SIDE * f)) * PER; let k = 0; while (k < PER && bytes[at + k]) k++; if (k === PER) lost++; else bytes[at + k] = i + 1;
      } }
    }
  }
  return lost;
}

export class LightGrid {
  constructor() {
    this.cells = SIDE * SIDE * FLOORS; this.data = new Uint32Array(64 * Math.ceil((this.cells + (MAX + 1) * 4) / 64) * 4); this.floats = new Float32Array(this.data.buffer);
    const t = this.texture = new T.DataTexture(this.data, 64, this.data.length / 256, T.RGBAIntegerFormat, T.UnsignedIntType); t.internalFormat = 'RGBA32UI'; t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.unpackAlignment = 4; t.needsUpdate = true;
    this.list = []; this.objects = []; this.wait = 0; this.extra = []; U.tGiLights.value = t; U.uGiGrid.value.set(0, 0, CELL, SIDE);
  }
  // Objets porteurs de userData.light : recherche espacée, la scène ne change pas à chaque image.
  scan(scene) { this.objects.length = 0; scene.traverse(o => { if (o.userData.light && !o.isLight) this.objects.push(o); adopt(o); }); }
  shown(o, scene) { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === scene) return true; } return false; }

  // focus : point regardé. extra : lampes ajoutées à la main pour cette image, { x, y, z, color: [r, g, b], range, ... }.
  update(scene, focus, t) {
    if (--this.wait < 0) { this.scan(scene); this.wait = 24; } const list = this.list; list.length = 0;
    for (const ref of state.lamps) {
      const l = ref.deref(); if (!l) { state.lamps.delete(ref); continue; } if (l.intensity < 0.01 || !this.shown(l, scene)) continue; l.getWorldPosition(V); if (dead(l, V)) continue;
      const e = { source: l, x: V.x, y: V.y, z: V.z, r: l.color.r * l.intensity, g: l.color.g * l.intensity, b: l.color.b * l.intensity, range: l.distance || Math.min(40, Math.sqrt(l.intensity) * 3 + 2), decay: l.decay, radius: l.userData.radius ?? 0.12, cos: -2, inner: 0, dx: 0, dy: -1, dz: 0, shadow: l.userData.shadow };
      if (l.isSpotLight) { l.target.getWorldPosition(C.v ??= new T.Vector3()); C.v.sub(V).normalize(); e.dx = C.v.x; e.dy = C.v.y; e.dz = C.v.z; e.cos = Math.cos(l.angle); e.inner = Math.cos(l.angle * (1 - l.penumbra)); e.angle = l.angle; }
      list.push(e);
    }
    for (const o of this.objects) {
      const d = o.userData.light; if (!d || !this.shown(o, scene)) continue; const call = v => (typeof v === 'function' ? v(t, o) : v), on = Number(call(d.on ?? 1)) * Number(d.flicker === undefined || d.flicker === false ? 1 : d.flicker === true ? 0.82 + 0.18 * Math.sin(t * 13 + o.id) * Math.sin(t * 7.3 + o.id * 2) : call(d.flicker)), p = (d.power ?? 20) * on; if (!(p > 0.01)) continue;
      if (Array.isArray(d.color)) C.setRGB(...d.color); else C.set(d.color ?? 0xffffff); V.set(...(d.offset ?? (o.isMesh && o.geometry.type === 'PlaneGeometry' ? AHEAD : ZERO))); o.localToWorld(V); if (dead(o, V)) continue;
      const e = { source: o, x: V.x, y: V.y, z: V.z, r: C.r * p, g: C.g * p, b: C.b * p, range: d.range ?? d.radius ?? Math.min(40, Math.sqrt(p) * 2.4 + 2), decay: d.decay ?? 1.7, radius: d.size ?? 0.15, cos: -2, inner: 0, dx: 0, dy: -1, dz: 0, shadow: d.shadow };
      if (d.spot) { V.set(...(d.spot.dir ?? [0, -1, 0])).applyQuaternion(o.getWorldQuaternion(Q)).normalize(); const a = d.spot.angle ?? 0.6; e.dx = V.x; e.dy = V.y; e.dz = V.z; e.cos = Math.cos(a); e.inner = Math.cos(a * (1 - (d.spot.soft ?? 0.5))); e.angle = a; }
      list.push(e);
    }
    for (const e of this.extra) list.push({ decay: 2, radius: 0.15, cos: -2, inner: 0, dx: 0, dy: -1, dz: 0, range: 12, shadow: false, ...e }); this.extra.length = 0;
    // Les éclairs de tir (userData.transient) n'arrivent aux sondes que par leur moyenne : une tranche de sondes ne doit pas garder un flash.
    for (const e of list) if (e.source?.userData?.transient) { const now = e.r + e.g + e.b, u = e.source.userData; u.mean = (u.mean ?? 0) + (now - (u.mean ?? 0)) * 0.04; e.slow = Math.min(50, u.mean / Math.max(now, 1e-3)); e.shadow = false; }
    // Priorité : force vue depuis le point regardé.
    for (const e of list) { const d = Math.max(1, Math.hypot(e.x - focus.x, e.y - focus.y, e.z - focus.z) - e.range * 0.5); e.power = (e.r * 0.3 + e.g * 0.55 + e.b * 0.15) / (d * d); e.slot = -1; }
    list.sort((a, b) => b.power - a.power); this.refused = Math.max(0, list.length - MAX); if (list.length > MAX) list.length = MAX;
    const ox = (Math.round(focus.x / CELL) - SIDE / 2) * CELL, oz = (Math.round(focus.z / CELL) - SIDE / 2) * CELL, by = this.base ?? 0, levels = [by + 3, by + 7, by + 14]; U.uGiGrid.value.set(ox, oz, CELL, SIDE); U.uGiLevels.value.set(...levels, 0);
    this.lost = assign(list, this.data, ox, oz, levels); return list;
  }
  // Après le choix des ombres : écrit les fiches des lampes et envoie la texture.
  flush() {
    const f = this.floats; this.list.forEach((e, i) => { const at = (this.cells + (i + 1) * 4) * 4; f.set([e.x, e.y, e.z, e.range, e.r, e.g, e.b, e.decay, e.dx, e.dy, e.dz, e.cos, e.inner, e.slot, e.radius, e.slow ?? 1], at); }); this.texture.needsUpdate = true;
  }
  dispose() { this.texture.dispose(); }
}
