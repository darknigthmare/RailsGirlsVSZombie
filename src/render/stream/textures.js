// Textures procédurales servies du flou au fin, selon la taille à l'écran.
//
// 1. DetailAtlas : une « texture virtuelle » simple. Toutes les matières lisent un seul atlas ; une table dit où se trouve la version en cours de chacune.
//      const d = stream.textures.detail('beton', { seed: 3 });      // recette de recipes.js ; disponible tout de suite en 32 × 32
//      d.want(pixels)                                                // pixels qu'occupe une répétition de la texture à l'écran ; la demande la plus forte de l'image gagne
//      pbr({...}, { uniforms: d.uniforms, pars: DETAIL_GLSL, color: 'vec4 q=detail(vW.xz*.5);...' })
// 2. progressive() : remplace new CanvasTexture(toile) pour une enseigne, un visage, un tissu peint.
//      const map = stream.textures.progressive((ctx, w, h) => dessiner, { width: 1024, height: 512, host: objet, reach: rayon })   // host : mesuré tout seul ; sinon map.userData.want(pixels)
import * as T from 'three';
import { pool } from '../workers/pool.js';
import { until } from './schedule.js';

export const LEVELS = [32, 64, 128, 256, 512], GUTTER = 4;
// Place d'une case dans l'atlas : allocation par blocs de puissance de deux (arbre quaternaire).
export class Quad {
  constructor(size, min = 64) { this.size = size; this.min = min; this.free = new Map([[size, [[0, 0]]]]); this.used = 0; }
  take(s) { s = Math.max(s, this.min); let k = s; while (k <= this.size && !this.free.get(k)?.length) k *= 2; if (k > this.size) return null; let [x, y] = this.free.get(k).pop(); while (k > s) { k /= 2; if (!this.free.has(k)) this.free.set(k, []); this.free.get(k).push([x + k, y], [x, y + k], [x + k, y + k]); } this.used += s * s; return { x, y, s }; }
  give({ x, y, s }) {
    this.used -= s * s; for (;;) { if (!this.free.has(s)) this.free.set(s, []); const l = this.free.get(s); if (s >= this.size) { l.push([x, y]); return; } const X = x - x % (s * 2), Y = y - y % (s * 2), mates = [[X, Y], [X + s, Y], [X, Y + s], [X + s, Y + s]].filter(p => p[0] !== x || p[1] !== y), i = mates.map(p => l.findIndex(q => q[0] === p[0] && q[1] === p[1])); if (i.some(n => n < 0)) { l.push([x, y]); return; } this.free.set(s, l.filter(q => !mates.some(p => p[0] === q[0] && p[1] === q[1]))); x = X; y = Y; s *= 2; }
  }
}
// Niveau utile : une texture n'a pas besoin de plus de points que de pixels. Hystérésis d'un tiers de niveau pour ne pas osciller.
export function levelFor(pixels, current = 0, top = LEVELS.length - 1) { const l = Math.log2(Math.max(1, pixels) / LEVELS[0]); return Math.max(0, Math.min(top, l > current ? Math.ceil(l - 0.35) : l < current - 1.35 ? Math.ceil(l + 0.35) : current)); }

export const DETAIL_GLSL = /* glsl */`
uniform sampler2D tDetail;uniform vec4 uRect,uRectOld;uniform float uDetailMix;
vec4 detailAt(vec2 uv,vec2 dx,vec2 dy,vec4 r){return textureGrad(tDetail,r.xy+fract(uv)*r.zw,dx*r.zw,dy*r.zw);}
vec4 detail(vec2 uv){vec2 dx=dFdx(uv),dy=dFdy(uv);vec4 a=detailAt(uv,dx,dy,uRect);return uDetailMix<1.?mix(detailAt(uv,dx,dy,uRectOld),a,uDetailMix):a;}`;
class DetailAtlas {
  constructor(renderer, work, size) { this.renderer = renderer; this.work = work; this.size = size; this.quad = new Quad(size, 64); this.items = new Map(); this.shared = { value: null }; this.make(); this.uploads = 0; }
  make() { const t = this.texture = new T.DataTexture(new Uint8Array(this.size * this.size * 4), this.size, this.size); t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; t.name = 'détails'; this.shared.value = t; }
  get(recipe, { seed = 1, opts } = {}) {
    const key = `${recipe}:${seed}:${opts ? JSON.stringify(opts) : ''}`; let d = this.items.get(key); if (d) return d;
    d = { key, recipe, seed, opts, level: -1, goal: 0, ask: 0, seen: 0, at: null, uniforms: { tDetail: this.shared, uRect: { value: new T.Vector4(0, 0, 0, 0) }, uRectOld: { value: new T.Vector4() }, uDetailMix: { value: 1 } }, want(px) { if (px > this.ask) this.ask = px; } }; this.items.set(key, d); this.load(d, 0, 0); return d;
  }
  load(d, level, rank) {
    d.busy = true; const me = this, size = LEVELS[level]; return this.work.add(function* () {
      const { data } = yield* until(pool.run('pixels', { recipe: d.recipe, size, seed: d.seed, opts: d.opts }, { rank })); let at = me.quad.take(size + GUTTER * 2 > 64 ? size * 2 : 64); if (!at) { me.squeeze(d); at = me.quad.take(size + GUTTER * 2 > 64 ? size * 2 : 64); } if (!at) { d.busy = false; return; }
      me.paint(data, size, at); const old = d.at, u = d.uniforms, S = me.size; u.uRectOld.value.copy(u.uRect.value); u.uRect.value.set((at.x + GUTTER) / S, (at.y + GUTTER) / S, size / S, size / S); if (d.level >= 0) { u.uDetailMix.value = 0; d.old = old; } d.at = at; d.level = level; d.busy = false;
    }, { key: `détail:${d.key}:${level}`, rank }).catch(e => { d.busy = false; console.warn('détail', d.key, e); });
  }
  // Copie la case avec une bordure répétée : le filtrage ne va jamais chercher chez la voisine.
  paint(data, size, at) {
    const n = size + GUTTER * 2, px = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const s = (((y - GUTTER + size) % size) * size + (x - GUTTER + size) % size) * 4, o = (y * n + x) * 4; for (let c = 0; c < 4; c++) px[o + c] = data[s + c]; }
    const t = new T.DataTexture(px, n, n); t.needsUpdate = true; this.renderer.copyTextureToTexture(t, this.texture, null, new T.Vector2(at.x, at.y)); t.dispose(); this.uploads++;
  }
  // Plus de place : la case la moins récemment demandée retombe au niveau flou.
  squeeze(not) { const v = [...this.items.values()].filter(d => d !== not && d.level > 0 && !d.busy).sort((a, b) => a.seen - b.seen)[0]; if (!v) return; if (v.old) { this.quad.give(v.old); v.old = null; } this.quad.give(v.at); v.at = null; v.level = -1; this.load(v, 0, 0); }
  step(dt, tick) {
    for (const d of this.items.values()) {
      const u = d.uniforms.uDetailMix; if (u.value < 1) { u.value = Math.min(1, u.value + dt / 0.4); if (u.value >= 1 && d.old) { this.quad.give(d.old); d.old = null; } }
      if (d.ask) { d.seen = tick; d.goal = levelFor(d.ask, Math.max(0, d.level), this.top ?? 4); d.ask = 0; } if (!d.busy && u.value >= 1 && d.level >= 0) { if (d.goal > d.level) this.load(d, d.level + 1, 2); else if (d.goal < d.level && tick - d.seen > 600) this.load(d, d.goal, 2); }
    }
  }
  forget(keep = new Set()) { for (const d of [...this.items.values()]) if (!keep.has(d.key) && !d.busy) { if (d.old) this.quad.give(d.old); if (d.at) this.quad.give(d.at); this.items.delete(d.key); } }
  dispose() { this.texture.dispose(); this.items.clear(); }
}
export class Textures {
  static current = null; // le service du jeu, pour les fabriques qui n'ont pas app sous la main
  constructor(renderer, work, { atlas = 2048, budget = 96e6 } = {}) { this.renderer = renderer; this.work = work; this.budget = budget; this.list = new Set(); this.tick = 0; this.atlasSize = atlas; Textures.current = this; }
  detail(recipe, opts) { this.atlas ??= new DetailAtlas(this.renderer, this.work, this.atlasSize); return this.atlas.get(recipe, opts); }
  // Dessin par toile, relancé à chaque niveau : draw(ctx, largeur, hauteur) reçoit un contexte déjà mis à l'échelle de la taille finale.
  progressive(draw, { width = 1024, height = width, start = 0.125, setup, host = null, reach = 1 } = {}) {
    const c = document.createElement('canvas'), t = new T.CanvasTexture(c), p = { t, draw, width, height, k: 0, goal: start, seen: 0, ask: 0, busy: false, host, reach }, me = this; t.anisotropy = 4; setup?.(t); this.list.add(p);
    // Jetée avec sa matière au changement de carte : elle sort aussi de la liste.
    const free = t.dispose.bind(t); t.dispose = () => { me.list.delete(p); free(); };
    const paint = k => { c.width = Math.max(8, Math.round(width * k)); c.height = Math.max(8, Math.round(height * k)); const x = c.getContext('2d'); x.setTransform(c.width / width, 0, 0, c.height / height, 0, 0); draw(x, width, height); if (p.k) free(); t.needsUpdate = true; p.k = k; }; p.paint = paint; paint(start);
    t.userData.want = px => { p.ask = Math.max(p.ask, px / width); }; t.userData.finish = () => paint(1); return t;
  }
  get bytes() { let n = this.atlas ? this.atlasSize ** 2 * 4 : 0; for (const p of this.list) n += p.width * p.height * p.k * p.k * 5.3; return n; }
  step(dt) {
    this.tick++; this.atlas?.step(dt, this.tick); const over = this.bytes > this.budget; for (const p of this.list) {
      if (p.ask) { p.goal = Math.min(1, 2 ** Math.ceil(Math.log2(Math.max(0.0625, p.ask)))); p.seen = this.tick; p.ask = 0; } if (p.busy) continue; const old = this.tick - p.seen > 900 ? 0.125 : p.goal, to = p.goal > p.k && !over ? Math.min(1, p.k * 2) : over && old < p.k ? old : 0; if (!to) continue; p.busy = true;
      this.work.add(() => { p.paint(to); p.busy = false; }, { rank: 2 });
    }
  }
  dispose() { this.atlas?.dispose(); for (const p of [...this.list]) p.t.dispose(); if (Textures.current === this) Textures.current = null; }
}
