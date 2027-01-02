// Outils communs des 80 infectés. Une espèce est une fiche :
//   stats       chiffres absents de la bible (portée, dégâts par seconde)      preferGen(g, f, s)   facteur de distance pour choisir sa cible
//   spawn(s, f) death(s, f, c) hit(s, f, c)                                    tick(s, f, dt)       à chaque pas, toujours
//   acts        { genre: { seconds, wait, first?, in?, state?, move?, when(s, f), during?(s, f, dt), go(s, f) } } : attaques annoncées par 'foeSignal', lancées par 'foeAct'
//               in : l'acte ne part que de cet état. move : il continue d'avancer pendant le signal.
//   states      { état(s, f, dt) } : remplace la marche tant que f.state vaut cet état
//   walk(s, f, dt)   déplacement propre ; faux rend la main à la marche et aux coups communs
//   broke(s, f, part) une partie dotée de hp a cassé                           aimed(s, f, near)    une balle va passer à `near` mètres
import { clamp, dist } from '../core.js';
import { MUTATIONS, mutate } from '../mutations.js';

export const MAX_FOES = 90, MAX_CORPSES = 40;
export { clamp, dist, mutate };
export const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const elite = f => f.tags.includes('Élites');
export const set = (f, state) => { f.state = state; f.t = 0; };
export const live = f => f.hp > 0;
const FLOATS = new Set(['fly', 'dive', 'leap', 'burrow', 'climb', 'cling', 'perch', 'descend', 'swim', 'rise']);
// Hauteur du sol : une carte à étages peut fournir map.floor(x, z). Grand Siège : qui grimpe (pile, échelle) garde sa hauteur.
export const floor = (s, f) => (f.pile || f.rung ? f.y : null) ?? s.map.floor?.(f.x, f.z) ?? f.land ?? 0;
// Sous terre ou sous l'eau : l'altitude suit le relief.
// Capacité ou radar qui dévoile (statistiques reveal, radar), ou cible marquée par un tir : les invisibles et les cachés se voient. s.revealing est tenu par effects.js.
export const shown = (s, f) => !!s.revealing || f.revealed > 0;
// Arme silencieuse (statistique quiet) : le tir n'attire et ne réveille personne.
export const loud = s => s.gun.firing > 0.15 && !(s.sum('quiet') > 0);
export const sink = (s, f, depth) => { f.y = floor(s, f) - depth; };

// --- Signal, puis acte. 0,6 s au moins, 1 s pour une élite -----------------------------
export function signal(s, f, kind, seconds, more = {}) {
  seconds = Math.max(elite(f) ? 1 : 0.6, seconds); f.act = { kind, left: seconds, seconds, back: f.state, ...more }; set(f, more.state ?? 'windup');
    s.emit('foeSignal', { foe: f, kind, seconds });
}
export const acted = (s, f, kind, more) => s.emit('foeAct', { foe: f, kind, x: f.x, z: f.z, ...more });
// Coupe l'attaque en préparation ; renvoie vrai s'il y en avait une. Les étourdissements passent par ici d'eux-mêmes.
export function interrupt(s, f) { if (!f.act) return false; const { kind, back } = f.act; f.act = null; set(f, back); (f.cool ??= {})[kind] = Math.max(f.cool[kind] ?? 0, 3);
  s.emit('foeCut', { foe: f, kind }); return true; }

// --- Déplacements ------------------------------------------------------------------------
export function face(f, goal, dt, rate = 6) { const a = Math.atan2(goal.x - f.x, goal.z - f.z) - f.heading; f.heading += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * rate); }
export function crowd(s, f, dt) {
  for (const o of s.foes) if (o !== f && !o.boss && !o.y === !f.y) { const x = f.x - o.x, z = f.z - o.z, reach = f.r + o.r, l2 = x * x + z * z; if (l2 < reach * reach && l2 > 1e-6) {
    const l = Math.sqrt(l2), k = (reach - l) / l * Math.min(1, dt * 6); f.x += x * k; f.z += z * k; } }
}
// Avance vers un but et bouscule. Vrai une fois à portée.
export function go(s, f, goal, dt, factor = 1) { const there = s.walk(f, goal, dt, factor); f.attack = false; if (!there) crowd(s, f, dt); return there; }
export const pace = (s, f) => f.speed * (f.slow > 0 ? 1 - f.slowBy : 1) * Math.max(0.2, 1 + s.sum('foeSpeed', { foe: f }));
// Marche droit devant, sans rien éviter.
export function rush(s, f, speed, dt) { const v = speed * (f.slow > 0 ? 1 - f.slowBy : 1); f.x += Math.sin(f.heading) * v * dt; f.z += Math.cos(f.heading) * v * dt; }
// S'éloigne d'un point de l mètres ; s'approche de sa cible d'une fraction k du chemin, sans jamais entrer à moins de 9 m du réseau ou de la pilote.
export function away(f, o, l) { const d = gap(f, o) || 1; f.x += (f.x - o.x) / d * l; f.z += (f.z - o.z) / d * l; }
export function advance(s, f, k) { const g = nearest([...s.gens.filter(live), s.pilot], f), l = gap(g, f), m = Math.min(l * k, Math.max(0, l - 9)); if (m > 0) away(f, g, -m); }
export function drop(s, f, dt, rate = 5) { const y = floor(s, f); if ((f.y ?? 0) > y) f.y = Math.max(y, f.y - rate * dt); else f.y = Math.min(y, (f.y ?? 0) + rate * dt); return f.y === y; }

// --- Cibles et coups ---------------------------------------------------------------------
export const goalOf = (s, f) => (f.target && f.target.hp > 0 ? f.target : s.pilot);
export const nearest = (list, f) => { let best = null, l = Infinity; for (const o of list) { const d = gap(o, f); if (d < l) { l = d; best = o; } } return best; };
export const nearGen = (s, f) => nearest(s.gens.filter(live), f);
export const force = (s, f, value) => value * Math.max(0.2, 1 + s.sum('foeDamage', { foe: f }));
// Les coups sont réglés sur les générateurs ; la pilote n'en prend jamais plus de 15 d'un seul.
export const strike = (s, f, target, value) => { if (target && target.hp > 0) s.hurtTarget(target, force(s, f, target === s.pilot ? Math.min(15, value) : value), f); };
export const inReach = (s, f, more = 0) => gap(goalOf(s, f), f) <= f.range + 0.5 + more;
// Frappe tout le camp autour d'un point, la pilote comprise.
export function camp(s, f, x, z, r, value, pilot = 0) { for (const g of s.targets()) if (Math.hypot(g.x - x, g.z - z) <= r + 0.6) strike(s, f, g, value);
  if (pilot && Math.hypot(s.pilot.x - x, s.pilot.z - z) <= r + 0.8) strike(s, f, s.pilot, pilot); }
export const allies = (s, f, r) => s.foes.filter(o => o !== f && !o.boss && o.hp > 0 && gap(o, f) <= r);
export function heal(s, f, value) { if (f.hp <= 0 || f.marks.Genesis || f.noRegen > 0) return 0; const v = Math.min(f.max - f.hp, value); f.hp += v; return v; }
export function board(s, f) { f.y = s.pilot.y ?? 0; f.attack = false; set(f, 'walk'); return s.board(f); }

// --- Renforts, relèves, départs ----------------------------------------------------------
export const room = s => s.foes.length < MAX_FOES;
// Renfort : plafonné par source et par la taille de la horde, jamais payé deux fois.
export function summon(s, f, id, x, z, cap, more = {}) { if ((f.summoned ?? 0) >= cap || !room(s)) return null; f.summoned = (f.summoned ?? 0) + 1;
  return s.spawn(id, x, z, { free: true, caller: f.uid, ...more }); }
export function raise(s, corpse, more = {}) {
  if (!s.corpses?.includes(corpse) || !room(s)) return null; s.corpses = s.corpses.filter(c => c !== corpse);
  const f = s.spawn(corpse.id, corpse.x, corpse.z, { hp: corpse.max * (more.ratio ?? 0.5), free: true, raised: true, ...more.set }); set(f, 'rise'); f.y = floor(s, f); f.lie = 0.8;
    s.emit('raise', { foe: f, x: f.x, z: f.z }); return f;
}
export const corpseNear = (s, f, r) => nearest((s.corpses ?? []).filter(c => !c.taken && !c.burnt && gap(c, f) <= r), f);
// Quitte le terrain sans être abattu : ni crédit, ni combo, ni corps.
export function leave(s, f, more = {}) { if (!s.foes.includes(f)) return; f.hp = Math.min(0, f.hp); f.gone = true; s.foes = s.foes.filter(o => o !== f);
  s.invaders = s.invaders.filter(i => i.foe !== f); s.emit('death', { foe: f, zone: 'torso', p: { x: f.x, y: (f.y ?? 0) + f.h * 0.5, z: f.z }, dir: { x: 0, y: 0, z: -1 }, credits: 0,
  source: 'self', ...more }); }

// --- Corps ---------------------------------------------------------------------------------
export const spots = f => f.parts ?? f.weak ?? [];
export const open = (f, id, on = true) => { for (const p of spots(f)) if (p.id === id && !p.gone) p.off = !on; };
export const whole = (f, id) => spots(f).some(p => p.id === id && !p.gone);
export function resize(f, k) { f.scale = (f.scale ?? 1) * k; f.h *= k; f.r *= k; f.head *= k;
  for (const key of ['parts', 'weak']) if (f[key]) f[key] = f[key].map(p => ({ ...p, x: p.x * k, y: p.y * k, z: p.z * k, r: p.r * k })); }
// Direction du coup par rapport au corps : 1 = de face, −1 = dans le dos.
export const front = (f, d) => { const l = Math.hypot(d.x, d.z); return l < 1e-3 ? 0 : -(d.x * Math.sin(f.heading) + d.z * Math.cos(f.heading)) / l; };
export function block(s, f, c, zone = 'plate') { s.emit('hit', { ...c, foe: f, zone, value: 0, blocked: true }); c.value = 0; c.silent = true; }
// Bouclier frontal : arrête tout ce qui vient de face, sauf les pieds et les explosions.
export function shielded(s, f, c) {
  if (!(f.shield > 0) || c.zone === 'leg' || c.area || c.element === 'Gravité' || front(f, c.d) < 0.35) return false;
  f.shield -= c.value * (1 + s.sum('plateDamage', c)); if (f.shield <= 0) { f.shield = 0; s.stun(f, 0.6); s.emit('plateBreak', { foe: f, part: 'shield', p: c.p }); } block(s, f, c); return true;
}

// --- Du modèle au moteur --------------------------------------------------------------------
const copy = f => { for (const key of ['parts', 'weak']) if (f[key]) f[key] = f[key].map(p => ({ ...p, left: p.hp ? p.hp * f.max : 0 })); };
function wound(s, f, spec, c) {
  const p = c.part; if (!p?.hp || p.gone || !(c.value > 0)) return; p.left -= c.value * (p.zone === 'leg' || p.zone === 'arm' ? 1 + s.sum('limbs') : 1); if (p.left > 0) return;
  for (const o of spots(f)) if (o.id === p.id) { o.off = o.gone = true; } s.stats.limbs++; s.emit('limb', { foe: f, limb: p.id, p: c.p, d: c.d }); s.fx.run('limb', { foe: f, limb: p.id });
    for (const m of specs(f, spec)) m.broke?.(s, f, p, c);
}
// L'Hybrid porte deux fiches de plus dans f.mix.
const specs = (f, spec) => (f.mix ? [spec, ...f.mix] : [spec]);
export function behaviour(spec) {
  const alone = [spec], all = f => (f.mix ? specs(f, spec) : alone);
  return {
    // Le silence est géré ici : l'attaque s'arrête, mais un saut, un vol ou un terrier en cours va à son terme.
    hushed: true, ...(spec.preferGen && { preferGen: spec.preferGen }),
    spawn(s, f) { f.state ??= 'walk'; f.t = 0; f.cool = {}; f.act = null; copy(f); spec.spawn?.(s, f); },
    step(s, f, dt) {
      if (f.act && s.time - f.seen > dt * 2.5) interrupt(s, f); f.seen = s.time; f.t += dt; const list = all(f);
      for (const m of list) m.tick?.(s, f, dt); if (f.hp <= 0 || !s.foes.includes(f)) return true;
      // Réduit au silence, retourné ou égaré par un élément : plus d'attaque spéciale. Un état déjà engagé (saut, vol, terrier) va à son terme.
      const dazed = f.silenced > 0 || f.charmed > 0 || f.erring > 0; if (dazed && f.act) interrupt(s, f);
      if (f.lie > 0) { f.lie -= dt; f.attack = false; if (f.lie <= 0) set(f, 'walk'); return true; }
      if (f.act) {
        const a = f.act, def = list.find(m => m.acts?.[a.kind])?.acts[a.kind]; f.attack = false; a.left -= dt; def.during?.(s, f, dt); if (f.act !== a) return true;
        if (a.left > 0) { if (!def.move) { face(f, goalOf(s, f), dt); return true; } } else { f.act = null; f.cool[a.kind] = def.wait ?? 5; set(f, 'walk'); acted(s, f, a.kind); def.go(s, f);
          return true; }
      } else {
        let run = null; for (const m of list) run ??= m.states?.[f.state];
        if (!dazed) for (const m of list) for (const k in m.acts) { const a = m.acts[k]; f.cool[k] = (f.cool[k] ?? a.first ?? a.wait ?? 0) - dt;
          if (f.cool[k] > 0 || (run ? a.in !== f.state : a.in) || !a.when(s, f)) continue; signal(s, f, k, a.seconds, { state: a.in ?? a.state, move: a.move }); return !a.move; }
        if (run && !(f.charmed > 0 && !f.y)) { f.attack = false; run(s, f, dt); return true; }
      }
      if (!spec.floats && !f.ledge && !FLOATS.has(f.state) && f.y !== floor(s, f)) drop(s, f, dt);
      if (!(f.charmed > 0 || f.erring > 0)) for (const m of list) if (m.walk) { f.attack = false; if (m.walk(s, f, dt)) return true; }
      return false;
    },
    hit(s, f, c) { for (const m of all(f)) { m.hit?.(s, f, c); if (c.silent) return; } f.last = c.value; wound(s, f, spec, c); },
    // Un fongique qui va se relever garde ses effets de mort pour la vraie fin.
    death(s, f, c) { if (MUTATIONS[f.mutation]?.saves?.(s, f, c)) return; for (const m of all(f)) { m.death?.(s, f, c); if (c.cancel) return; } if (f.act) f.act = null; }
  };
}
