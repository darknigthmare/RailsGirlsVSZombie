// Ce que la partie ajoute au décor : l'indice de la carte, la trace des jours, l'arène du boss et l'objet du mode. Posé par createMap (../index.js) sur les vingt cartes, hors des voies de tir :
// les places sont calculées par tools/qa/places.mjs (./places.js). Six dessins au plus : deux pour l'indice et le mode, deux pour les jours, deux pour l'arène.
import * as T from 'three';
import { MAPS } from '../../../sim/maps/index.js';
import { ARENAS, STAKES, coreOf } from './arena.js';
import { CLUES } from './clues.js';
import { DAYS, THINGS, WHEN } from './days.js';
import { Ink, mats } from './ink.js';
import { MODE_DECOR } from './modes.js';
import { PLACES } from './places.js';

const NOMINAL = { mode: 1.7, arena: 1.6, clue: 1, days: 0.75, stakes: 0.4 };
// Tourné vers le point du rail le plus proche.
const facing = (map, x, z) => { let best = [0, 0], d = 1e9; for (const t of map.tracks) for (let u = t.min; u <= t.max; u += 0.5) { const p = t.at(u), l = Math.hypot(p.x - x, (p.z ?? 0) - z); if (l < d) { d = l; best = [p.x, p.z ?? 0]; } } if (!map.tracks[0].loop) best = [best[0] * 0.5, 0]; return [Math.atan2(best[0] - x, best[1] - z), d]; };

// Boss annoncé : la veille et le jour même, là où le mode en promet un. false : rien à préparer ; null : quelqu'un vient, sans dire qui.
const FINAL = new Set(['MODE001', 'MODE002', 'MODE004', 'MODE007', 'MODE009', 'MODE010', 'MODE011', 'MODE023']);
const announced = g => { const mode = g.config?.mode ?? 'MODE001', d = g.day; if (mode === 'MODE003' || mode === 'MODE024') return d % 10 === 9 || d % 10 === 0 ? g.parade?.[(Math.ceil(d / 10) - 1) % g.parade.length] ?? null : false; return FINAL.has(mode) && g.rules?.boss && !g.config.mission && d >= (g.lastDay ?? 10) - 1 ? g.rules.boss : false; };

export class Stage {
  constructor(id, root) { this.id = id; this.map = MAPS[id]; this.places = PLACES[id]; this.arena = ARENAS[id]; this.root = new T.Group(); this.root.name = 'étape'; root.add(this.root); this.M = mats(); this.mode = null; this.day = -1; }
  spot(ink, kind, i = 0) { const p = this.places[kind][i]; if (!p) return false; const [yaw, far] = facing(this.map, p[0], p[1]), low = far < 10 && Math.abs(p[0]) < Math.abs(p[1]) * 1.2 && (kind === 'mode' || kind === 'arena') ? 0.5 : 1; ink.at(p[0], p[2], p[1], yaw, Math.min(low, p[3] / NOMINAL[kind])); return true; // Sur les cartes étroites, la pièce est devant les générateurs : à demi-taille, le regard passe au-dessus.
  }
  add(ink, name) { const g = ink.done(name); this.root.add(g); g.traverse(o => { o.matrixAutoUpdate = false; }); return ink; }
  drop(ink) { if (!ink) return; this.root.remove(ink.group); ink.group.traverse(o => o.geometry?.dispose()); }
  // L'indice est là dans tous les modes ; l'objet du mode suit la partie. Le siège classique n'a pas d'objet : c'est la carte elle-même.
  still(game) {
    this.drop(this.fixed); const ink = this.fixed = new Ink(this.M); this.clue = ink.part(); this.spot(this.clue, 'clue'); CLUES[this.id].make(this.clue);
    const mode = game?.config?.mode ?? 'MODE001'; this.mode = mode; this.show = MODE_DECOR[mode] ?? null; if (this.show) { this.piece = ink.part(); if (this.spot(this.piece, 'mode')) this.show.make(this.piece, game); else this.show = null; } this.add(ink, 'indice et mode');
  }
  wear() { const ink = this.days = new Ink(this.M); this.marks = []; this.ends = WHEN.map((d, i) => { const k = ink.part(); if (this.spot(k, 'days', i)) THINGS[DAYS[this.id][i]](k); this.marks.push(k); return { ...ink.n }; }); this.add(ink, 'jours'); for (const m of ink.group.children) m.castShadow = false; }
  ring(boss) { this.drop(this.fight); this.foe = boss; const ink = this.fight = new Ink(this.M); this.stakes = this.places.stakes.map((_, i) => { const k = ink.part(); this.spot(k, 'stakes', i); STAKES[this.arena.stake](k); return k; }); this.core = ink.part(); this.act = boss ? coreOf(boss, this.id) : null; if (this.act && this.spot(this.core, 'arena')) this.act.make(this.core); else this.core = null; this.add(ink, 'arène'); }
  update(t, calm, game) {
    if (!game?.phase) return; if (!this.fixed || this.mode !== (game.config?.mode ?? 'MODE001')) this.still(game); if (!this.days) this.wear();
    const slow = calm ? 0.25 : 1, time = t * slow; CLUES[this.id].read?.(this.clue, time); this.show?.read(this.piece, game, time);
    if (this.day !== game.day) { this.day = game.day; const n = WHEN.filter(d => d <= this.day).length, end = n ? this.ends[n - 1] : { paint: 0, light: 0 }; for (const m of this.days.group.children) { const c = m.material === this.M.light ? end.light : end.paint; m.geometry.setDrawRange(0, c); m.visible = c > 0; } this.marks.forEach((k, i) => k.lamps.forEach((_, j) => k.set(j, 2.4 - (i % 3) * 0.4))); }
    const boss = game.phase === 'boss' && game.boss, foe = boss ? boss.id : announced(game), near = !!boss || foe !== false; if (near && (!this.fight || this.foe !== foe)) this.ring(foe); if (this.fight) this.fight.group.visible = near; if (!near) return;
    const rage = boss?.enrage ?? 0, lit = boss ? Math.ceil(this.stakes.length * Math.min(1, ((boss.stage ?? 0) + 1) / 3)) : 0;
    this.stakes.forEach((k, i) => k.lamps.forEach((l, j) => k.set(j, i < lit ? 3.4 + (calm ? 0 : Math.sin(t * 9 + i * 2.2) * 0.7) + rage * 3 * (0.5 + 0.5 * Math.sin(time * 8)) : 0.1, i < lit && rage > 0.05 ? 0xff2a18 : l.hex))); if (this.core) this.act.read(this.core, time, boss, !!boss);
  }
  dispose() { for (const k of [this.fixed, this.days, this.fight]) this.drop(k); this.root.removeFromParent(); this.M.paint.dispose(); this.M.light.dispose(); this.fixed = this.days = this.fight = null; }
}
// Greffe l'étape sur un décor déjà construit, sans changer son interface.
export function attach(decor, id) {
  if (!PLACES[id] || !decor.root) return decor; const stage = decor.stageSet = new Stage(id, decor.root), update = decor.update, dispose = decor.dispose;
  decor.update = function (t, calm, dt, game) { update.call(this, t, calm, dt, game); stage.update(t, calm, game); }; decor.dispose = function () { stage.dispose(); dispose.call(this); }; return decor;
}
