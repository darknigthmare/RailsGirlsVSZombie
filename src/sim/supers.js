// Les 10 super-armes et leurs trois variantes. config.superVariant : 'puissance', 'contrôle' ou 'soutien' (sans choix : effet de base).
// SUPERS[id] : { seconds, element, color, radius, variants, start, step, end }. En assaut final (s.super.final) toutes jouent 4 s, puis le boss entre.
// Pour le rendu : s.super { id, t, final, variant, k 0..1 (intensité), x, z (centre fixe) }, s.beam { x, z } (point guidé, suit input.ground).
// Événements : 'superImpact' { id, x, z, r } (obus de Ragnarok, barres d'Iron Rain, vagues de Last Hope), 'arc' (Thunder God), 'freeze', 'silence' { seconds, on }, 'superPulse' { id, x, z, r }, 'superEnd'.
// Un boss n'est jamais arrêté : il ralentit seulement.
import { bible, clamp } from './core.js';
import { ELEMENT_COLORS } from './elements.js';
import { blast, breakPlate, burn, chain, closest, distract, freeze, interrupt, isMutant, lay, middle, near, suppress } from './weapons/tools.js';

const FINAL = 4;
const is = (s, v) => s.super.variant === v;
const force = s => (1 + s.sum('superPower')) * (is(s, 'puissance') ? 1.4 : 1);
const everyone = s => s.foes.filter(f => f.hp > 0 && !f.untouchable);
const hit = (s, f, damage, element, more = {}) => s.damage(f, 'torso', 1, middle(f), { x: 0, y: -1, z: 0 }, 12, { damage: damage * force(s), source: 'super', element, area: true, ...more });
const boom = (s, x, z, r, damage, element, kind, knock = 1) => { s.emit('superImpact', { id: s.super.id, x, z, r }); if (s.fighting) return blast(s, { x, z, r, damage: damage * force(s), element,
  source: 'super', kind, knock }); };
// Bat à intervalle régulier : beat(s, 'clé', 0,5, dt) est vrai deux fois par seconde.
const beat = (s, key, every, dt) => { const w = s.super; w[key] = (w[key] ?? 0) - dt; if (w[key] > 0) return false; w[key] += every; return true; };
const mend = (s, share) => { for (const g of s.gens) s.healGen(g, g.max * share); };
const spot = (s, r) => { const a = s.combatRandom() * 6.283, l = Math.sqrt(s.combatRandom()) * r; return { x: s.beam.x + Math.cos(a) * l, z: s.beam.z + Math.sin(a) * l }; };

const S = {
  SW01: { radius: 3, element: null, color: 0xffffff,
    variants: { puissance: 'Rayon plus dur, +40 % de dégâts', contrôle: 'Le rayon attire et ralentit à 7 m', soutien: 'Les générateurs gagnent 3 % par seconde' },
    step(s, dt) { const b = s.beam; if (is(s, 'contrôle')) for (const f of near(s, b.x, b.z, 7)) { s.slow(f, 0.6, 0.5); const l = Math.hypot(b.x - f.x, b.z - f.z) || 1;
      s.push(f, (b.x - f.x) / l * Math.min(l, 3 * dt), (b.z - f.z) / l * Math.min(l, 3 * dt)); } if (beat(s, 'burn', 0.1, dt)) for (const f of near(s, b.x, b.z, 3)) hit(s, f, 110, null);
      if (is(s, 'soutien')) mend(s, 0.03 * dt); } },
  SW02: { radius: 7, element: 'Feu', color: 0xff8a3a,
    variants: { puissance: 'Obus plus lourds, +40 % de dégâts', contrôle: 'Chaque obus étourdit et laisse un cratère ralentissant', soutien: 'Le barrage détruit aussi les projectiles ennemis' },
    step(s, dt) { if (!beat(s, 'shell', 0.28, dt)) return; const p = spot(s, 7), r = boom(s, p.x, p.z, 3.4, 260, 'Feu', 'artillerie', 3);
      if (is(s, 'contrôle') && r) { for (const f of r.foes) s.stun(f, 0.8); lay(s, { kind: 'quake', x: p.x, z: p.z, r: 3, life: 3, slow: 0.45 }, 8);
      } if (is(s, 'soutien')) for (const o of s.shotsInFlight) if (!o.dead) { o.dead = true; s.emit('intercept', { x: o.x, y: o.y, z: o.z, kind: o.kind }); } } },
  SW03: { radius: 40, element: 'Glace', color: ELEMENT_COLORS.Glace,
    variants: { puissance: 'Les statues subissent +40 % et se fendent', contrôle: 'Le gel dure 3 s de plus', soutien: 'Le froid vide la chaleur de votre arme' },
    step(s, dt) { if (is(s, 'soutien')) s.gun.heat = Math.max(0, s.gun.heat - 40 * dt); if (!beat(s, 'cold', 0.5, dt)) return; for (const f of everyone(s)) { if (f.boss) s.slow(f, 0.6, 1);
      else { s.stun(f, 0.7); if (!(f.frozen > 0)) s.emit('freeze', { foe: f, seconds: 0.7 }); f.frozen = 0.8; } f.traced = 0.7; if (is(s, 'puissance')) hit(s, f, 22, 'Glace'); } },
    end(s) { if (is(s, 'contrôle')) for (const f of everyone(s)) freeze(s, f, 3); } },
  SW04: { radius: 40, element: 'Électricité', color: ELEMENT_COLORS.Électricité,
    variants: { puissance: 'Arcs plus forts, +40 %', contrôle: 'Chaque arc étourdit et fait taire', soutien: 'Chaque mort rend de la vie au générateur le plus faible' },
    step(s, dt) { if (!beat(s, 'bolt', 0.22, dt)) return; const list = everyone(s); if (!list.length) return; const f = list[Math.floor(s.combatRandom() * list.length)], struck = [];
      chain(s, { x: f.x, y: 24, z: f.z }, f, { damage: 130 * force(s), jumps: 5, range: 9, fall: 0.9, source: 'super', kind: 'foudre', struck, each: q => { if (is(s, 'contrôle')) { interrupt(s, q, 2);
      s.stun(q, 0.5); } if (is(s, 'soutien') && q.hp <= 0) { const g = s.gens.filter(g => g.hp > 0).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (g) s.healGen(g, 6); } } }); } },
  SW05: { radius: 6, element: 'Feu', color: 0xffd070,
    variants: { puissance: 'Mur plus chaud, +40 %', contrôle: 'Le mur de lumière aveugle et repousse', soutien: 'La zone brûle 6 s de plus' },
    step(s, dt) { const b = s.beam; if (!beat(s, 'sun', 0.25, dt)) return; for (const f of near(s, b.x, b.z, 6)) { hit(s, f, 32, 'Feu'); if (f.hp > 0) burn(s, f, 40 * force(s), 3);
      if (is(s, 'contrôle') && !f.boss) { s.push(f, 0, -0.5); if (!(f.blind > 0)) { f.blind = 2; distract(s, f, 1.5); } } } },
    end(s) { lay(s, { kind: 'solar', x: s.beam.x, z: s.beam.z, r: 6, life: is(s, 'soutien') ? 10 : 4, dps: 90 * force(s), element: 'Feu' }, 2); } },
  SW06: { radius: 15, element: 'Gravité', color: 0x201830,
    variants: { puissance: 'Broie plus fort et explose en fin de course', contrôle: 'Attire de deux fois plus loin', soutien: 'Avale les projectiles et rend des crédits par corps broyé' },
    start(s) { s.super.x = s.beam.x; s.super.z = s.beam.z; },
    step(s, dt) { const w = s.super, r = is(s, 'contrôle') ? 30 : 15; w.x += clamp(s.beam.x - w.x, -dt * 1.5, dt * 1.5); w.z += clamp(s.beam.z - w.z, -dt * 1.5, dt * 1.5);
      for (const f of near(s, w.x, w.z, r)) { if (f.boss) { s.slow(f, 0.6, 0.5); continue; } const l = Math.hypot(w.x - f.x, w.z - f.z) || 1, k = Math.min(l, (f.heavy ? 1.5 : 7) * dt);
      f.x += (w.x - f.x) / l * k; f.z += (w.z - f.z) / l * k; }
      if (is(s, 'soutien')) for (const o of s.shotsInFlight) if (!o.dead && Math.hypot(o.x - w.x, o.z - w.z) < 15) o.dead = true; if (beat(s, 'grind', 0.2, dt)) for (const f of near(s, w.x, w.z,
        3.2)) { hit(s, f, 45, 'Gravité'); if (f.hp <= 0 && is(s, 'soutien')) s.earn(2); } },
    end(s) { if (is(s, 'puissance')) boom(s, s.super.x, s.super.z, 9, 600, 'Plasma', 'effondrement', 4); } },
  SW07: { radius: 40, element: 'Genesis', color: 0xd8ffe8,
    variants: { puissance: 'Brûle aussi les infectés ordinaires', contrôle: 'Les mutants perdent leur cible', soutien: 'Les générateurs sont purgés et réparés de 15 %' },
    start(s) { if (is(s, 'soutien')) { mend(s, 0.15); for (const g of s.gens) g.off = 0; } },
    step(s, dt) { if (!beat(s, 'pure', 0.4, dt)) return; for (const f of everyone(s)) { suppress(s, f, 8); f.noRegen = 8; f.noCorpse = true; const mutant = isMutant(f);
      if (mutant || is(s, 'puissance')) hit(s, f, mutant ? 60 : 25, null); if (mutant && is(s, 'contrôle') && !(f.erring > 0)) distract(s, f, 1.5);
      } s.emit('superPulse', { id: 'SW07', x: 0, z: -15, r: 40 }); } },
  SW08: { radius: 1.8, element: null, color: 0xc8d0d8,
    variants: { puissance: 'Barres plus lourdes, +40 %', contrôle: 'Chaque barre cloue ses voisins au sol', soutien: 'Les barres plantées servent de rempart 6 s' },
    step(s, dt) { if (!beat(s, 'rod', 0.3, dt)) return; const f = everyone(s).filter(f => !(f.rodded > s.time)).sort((a, b) => (b.plate > 0) - (a.plate > 0) || b.hp - a.hp)[0] ?? closest(everyone(s),
      s.beam.x, s.beam.z), at = f ?? spot(s, 6); if (f) { f.rodded = s.time + 0.9; breakPlate(s, f); hit(s, f, 420, null); }
      boom(s, at.x, at.z, 1.8, 160, null, 'tungstène', 1.5); if (is(s, 'contrôle')) for (const o of near(s, at.x, at.z, 3)) s.stun(o, 1.2); if (is(s, 'soutien') && s.fighting) lay(s, {
        kind: 'rods', x: at.x, z: at.z, r: 1, life: 6, slow: 0.5 }, 10); } },
  SW09: { radius: 40, element: 'Sonique', color: 0xe8eef8,
    variants: { puissance: 'Le silence serre : dégâts continus', contrôle: 'La horde erre, sourde', soutien: 'Votre pilote récupère sa compétence et 30 points' },
    start(s) { s.emit('silence', { on: true, seconds: s.super.final ? FINAL : 12 }); if (is(s, 'soutien')) { s.active.cooldown = 0; s.healPilot(30); } },
    step(s, dt) { for (const o of s.shotsInFlight) if (!o.from?.boss) o.dead = true; if (s.phase === 'combat') s.telegraphs = s.telegraphs.filter(t => t.boss || t.foe?.boss);
      if (!beat(s, 'hush', 0.5, dt)) return; for (const f of everyone(s)) { s.slow(f, 0.5, 0.8); if (!f.boss) f.silenced = 1; if (is(s, 'puissance')) hit(s, f, 26, 'Sonique');
      if (is(s, 'contrôle') && !(f.erring > 0) && s.combatRandom() < 0.4) distract(s, f, 2); } },
    end(s) { s.emit('silence', { on: false }); } },
  SW10: { radius: 30, element: 'Genesis', color: 0xfff4d8,
    variants: { puissance: 'Les vagues frappent +40 %', contrôle: 'Chaque vague fige la horde 1 s', soutien: 'Le réseau remonte de 6 % par vague' },
    start(s) { s.buff('SW10', s.super.final ? FINAL : 10, { id: 'SW10', stats: { noHeat: 1, fireRate: 0.4, genDamage: -0.5 } }); },
    step(s, dt) { if (!beat(s, 'wave', 1, dt)) return; const r = 6 + Math.min(30, s.super.t * 5); s.emit('superPulse', { id: 'SW10', x: s.pilot.x, z: s.pilot.z, r });
      for (const f of near(s, s.pilot.x, s.pilot.z, r)) { hit(s, f, 190, null); s.push(f, 0, -1.5); if (is(s, 'contrôle')) s.stun(f, 1); } mend(s, is(s, 'soutien') ? 0.06 : 0.02); s.healPilot(3); } }
};

// En assaut final, la variante laisse sa marque sur l'entrée du boss. Sans variante, rien ne change.
const OMEN = {
  puissance: (s, b) => { b.hp -= b.max * 0.05; }, contrôle: (s, b) => { s.slow(b, 0.15, 12); for (const f of s.foes) if (!f.boss) s.stun(f, 2); },
  soutien: s => { for (const g of s.gens) s.healGen(g, g.max * 0.15); s.healPilot(100); }
};
export const VARIANTS = ['puissance', 'contrôle', 'soutien'];
export const SUPERS = Object.fromEntries(Object.values(bible.supers).map(w => { const own = S[w.id]; return [w.id, { ...w, ...own,
  start(s) { const v = s.config.superVariant; s.super.variant = VARIANTS.includes(v) ? v : null; s.super.x = s.beam.x; s.super.z = s.beam.z; own.start?.(s); },
  step(s, dt, input) { const u = s.super, long = u.final ? FINAL : w.seconds; u.k = clamp(Math.min(u.t * 2, (long - u.t) * 2), 0, 1); own.step(s, dt, input);
    if (u.final && u.t >= FINAL) u.t = Math.max(u.t, w.seconds); },
  end(s) { own.end?.(s); const { final, variant } = s.super; if (final && variant) s.buff('super-final', 1, { id: 'super-final', on: { bossStart: (s, c) => OMEN[variant](s, c.foe) } }); }
}]; }));
