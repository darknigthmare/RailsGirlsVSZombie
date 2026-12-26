// Interpolation au rendu : la simulation avance par pas fixes de 1/60 s, l'écran affiche quand il peut. Entre deux pas, on dessine les corps à leur place intermédiaire.
// Usage : before(jeu) juste avant chaque pas ; enter(jeu, part) avant de dessiner, part = temps restant / durée d'un pas ; leave() après, même en cas d'erreur.
// La partie n'est jamais modifiée durablement : leave() rend à chaque corps sa valeur exacte, au bit près. Rejeu et sauvegarde n'en savent rien.
const LEAP = 2.2, TURN = Math.PI, KEYS = ['x', 'y', 'z'], ANGLES = ['yaw', 'heading'];
export class Smooth {
  constructor() { this.past = new Map(); this.held = []; this.game = null; }
  bodies(g) { return [g.pilot, g.boss, ...(g.foes ?? []), ...(g.projectiles ?? []), ...(g.shotsInFlight ?? []), ...(g.allies ?? []), ...(g.drones ?? [])]; }
  before(g) {
    if (this.game !== g) { this.game = g; this.past.clear(); } const old = this.past, next = new Map();
    for (const b of this.bodies(g)) if (b && Number.isFinite(b.x)) { const r = old.get(b) ?? {}; for (const k of KEYS) r[k] = b[k]; for (const k of ANGLES) r[k] = b[k]; next.set(b, r); } this.past = next;
  }
  enter(g, part) {
    this.leave(); if (this.game !== g || !(part >= 0 && part < 1)) return 0; const back = 1 - part; let n = 0;
    for (const b of new Set(this.bodies(g))) {
      const p = b && this.past.get(b); if (!p) continue; let far = 0; for (const k of KEYS) if (Number.isFinite(p[k]) && Number.isFinite(b[k])) far = Math.max(far, Math.abs(b[k] - p[k])); if (far > LEAP) continue; // saut, retour en réserve, changement de voie : pas de glissade
      const keep = { b }; let moved = false; for (const k of KEYS) if (Number.isFinite(p[k]) && Number.isFinite(b[k]) && p[k] !== b[k]) { keep[k] = b[k]; b[k] += (p[k] - b[k]) * back; moved = true; }
      for (const k of ANGLES) if (Number.isFinite(p[k]) && Number.isFinite(b[k]) && p[k] !== b[k]) { let d = p[k] - b[k]; while (d > TURN) d -= TURN * 2; while (d < -TURN) d += TURN * 2; keep[k] = b[k]; b[k] += d * back; moved = true; }
      if (moved) { this.held.push(keep); n++; }
    } return n;
  }
  leave() { for (const { b, ...was } of this.held) Object.assign(b, was); this.held.length = 0; }
}
