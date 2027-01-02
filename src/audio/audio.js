// Tout le son est synthétisé : aucun fichier, aucune licence. Les recettes (weapons, foes, bosses, effects, ambience, instruments, voice) sont cuites par bank.js, mélangées par mixer.js ; music.js joue la partition.
import { bible } from '../sim/core.js';
import { Bank } from './bank.js';
import { Mixer } from './mixer.js';
import { Player } from './music.js';
import { tierOf } from './compose.js';
import { TRACKS, BOSS_THEME, trackFor } from './tracks.js';
import { loops, spins, ends, winds, handOf, isWeapon, familyOf, OMEGA } from './weapons.js';
import { AFTER } from './alternates.js';
import { PULSE } from './foes.js';
import { intent } from './bosses.js';
import { announcement } from '../game/announce.js';
import { SAME, SUPER_HUSH, fxSpec, elementOf } from './effects.js';
import { PLACES } from './ambience.js';
import { SPACES, roomOf, spaceAt, firstOf } from './rooms.js';
import { Speaker, heroId, syllables, bossLine, radioLine, spoken, speakEnglish } from './lines.js';
import { GROUND, bodyOf, propMatter, floorOf, calibreOf } from './matter.js';
import { occlusion, ledge, tempoOf, EYE } from './space.js';
import { Chatter } from './chatter.js';
import { speak, hushSpeech } from './speech.js';
import { lang } from '../ui/text.js';
export { RHYTHM_TRACKS } from './compose.js';
export { TRACKS } from './tracks.js';
export { say, BOSS_LINES, LAST_HOPE_LINES } from './lines.js';

const JINGLE = new Set(['win', 'winFull', 'lose']), UI = new Set('ui hover back open close tab toggle pause resume buy no card reroll loot credit levelUp achievement type camera hit:perfect hit:good hit:miss ball dart claw coin cook splashWater whistle crowd superReady combo energy build repair chest special:weapons special:skins special:legends showcase'.split(' ')), VARIED = { flesh: 0.09, plate: 0.12, head: 0.03, death: 0.12, limb: 0.08, ricochet: 0.15, ground: 0.15, propHit: 0.1 };
const GAP = { flesh: 0.035, plate: 0.05, death: 0.05, ground: 0.05, genHit: 0.12, spawn: 0.4, credit: 0.05, hover: 0.04, brake: 0.3 }, HALL = new Set(['M008', 'M009', 'M012']), INDOOR = { M002: 0.25, M003: 0.3, M007: 0.6, M008: 0, M009: 0.1, M011: 0.3, M012: 0, ELY: 0 }, WEATHER = { MET06: ['fog', 0.9], MET07: ['snow', 1], MET08: ['blizzard', 1], MET09: ['sand', 1], MET10: ['ash', 1] }, FRONT = { MET03: ['rain', 0.35], MET04: ['rain', 0.8], MET05: ['storm', 0.8], MET06: ['fog', 0.7], MET07: ['wind', 0.5], MET08: ['blizzard', 0.8], MET09: ['sand', 0.8], MET10: ['ash', 0.8] }, OMEN = 40, BEND = 10, NEARBY = 24, SPARSE = 40, CALM = 2.5, CRIED = new Set(['signature', 'victory', 'hurt', 'defeat']), HANDLING = new Set(['reload', 'reloaded', 'perfect', 'overheat', 'cooled']);
const near = (a, b, s) => Math.max(a, Math.min(b, s));

export class Sound {
  constructor() {
    this.ready = false; this.volume = { master: 0.8, music: 0.5, sfx: 0.9, weapons: 0.9, foes: 1, voice: 0.8, ambience: 0.8, ui: 0.8, mono: false, night: false, speech: false, listen: 'speakers' }; this.chat = new Chatter(); this.matters = new Map(); this.sceneId = null; this.ending = false; this.forced = null; this.loops = new Map(); this.last = new Map(); this.speaker = new Speaker(); this.alertUntil = 0; this.pulses = new Map(); this.due = []; this.shots = 0; this.drawn = new Map(); this.crewed = new Set(); this.met = new WeakSet();
    this.rhythm = { play: (id, delay) => { this.start(); return this.player ? this.player.play(id, delay) : Promise.resolve(null); }, stop: () => this.player?.stop(), time: () => this.player?.time() ?? -1, playing: () => !!this.player?.rhythm };
  }
  // context et worker ne servent qu'aux bancs d'essai (rendu hors ligne).
  start({ context, worker = true, quality } = {}) {
    if (this.ready) { if (this.c.state === 'suspended') this.c.resume?.(); return; }
    const C = globalThis.AudioContext ?? globalThis.webkitAudioContext; if (!context && !C) return; let c = context; if (!c) try { c = new C({ sampleRate: 44100, latencyHint: 'interactive' }); } catch { c = new C(); }
    this.c = c; const low = quality ?? (globalThis.matchMedia?.('(pointer:coarse)').matches ? 0 : 1); this.bank = new Bank(c, { worker, budget: low ? 110e6 : 60e6 }); this.mixer = new Mixer(c, this.bank, low); this.player = new Player(this.mixer, this.bank); this.ready = true; this.apply(); this.place('M001');
    for (const k of ['fx:ui', 'fx:buy', 'fx:no', 'fx:flesh', 'fx:head', 'fx:plate', 'fx:death', 'fx:critical', 'fx:genDown', 'fx:genOff', 'fx:pilotHit', 'fx:board', 'fx:telegraph', 'fx:warn', 'fx:slam', 'fx:explosion', 'fx:boom', 'fx:blackout', 'bed:neon', 'w:W001:shot:0']) this.bank.want(k);
    if (!context) { this.timer = setInterval(() => this.tick(), 60); if (typeof document !== 'undefined') document.addEventListener('visibilitychange', this.seen = () => (document.hidden ? c.suspend() : c.resume())); }
  }
  dispose() { clearInterval(this.timer); if (this.seen) document.removeEventListener('visibilitychange', this.seen); this.bank?.dispose(); this.c?.close?.(); this.ready = false; }
  apply() { if (!this.ready) return; this.mixer.volume(this.volume); this.mixer.comfort(this.volume); if (!this.volume.speech) hushSpeech(); }
  setQuality(q) { this.mixer?.setQuality(q ? 1 : 0); }
  get voices() { return this.mixer?.voices.size ?? 0; }
  tick() { if (!this.ready || this.c.state === 'suspended') return; this.bank.idle(); this.player.ending = this.ending; this.player.tick(); }

  // ——— Lecture d'une prise
  // Hauteur de la source : la sienne, sinon celle du sol sous elle (en Grand Siège, le chemin de ronde n'est pas la plaine).
  high(x, o) { const g = this.game; return o.y ?? (g?.grand && o.z !== undefined && g.map?.floor ? g.map.floor(x, o.z) : 0); }
  spot(x, o) { // Position monde → panoramique, distance, arrière et hauteur vus de la pilote.
    const p = this.game?.pilot; if (o.z === undefined || !p) return { pan: near(-0.9, 0.9, x / 14), dist: o.dist ?? 0 }; const dx = x - (p.x ?? 0), dz = o.z - (p.z ?? 0), yaw = p.yaw ?? 0, side = dx * Math.cos(yaw) - dz * Math.sin(yaw), up = this.high(x, o) - (p.y ?? 0), dist = Math.hypot(dx, dz, up), behind = dx * Math.sin(yaw) + dz * Math.cos(yaw), far = Math.max(4, dist), back = dist > 3 ? near(0, 1, behind / dist) : 0; return { pan: near(-0.92, 0.92, side / far * 1.1), dist, back, lift: near(-1, 1, up / far), dir: [side / far, up / far, dist > 1 ? behind / far : -1] };
  }
  sound(key, x = 0, o = {}) {
    if (!this.c) return null; // son pas encore ouvert par un geste du joueur
    const t = this.c.currentTime, name = o.name ?? key, gap = o.gap ?? 0.028; if (t - (this.last.get(name) ?? -9) < gap) return null; this.last.set(name, t); const at = { key, ...this.spot(x, o), ...o }, g = this.game; if (!at.alert && this.fighting) { if (o.z !== undefined && g?.pilot && at.bus !== 'ui' && at.bus !== 'voice') at.wall ??= Math.min(1, occlusion(g.map?.obstacles, g.pilot.x ?? 0, g.pilot.z ?? 0, x, o.z, (g.pilot.y ?? 0) + EYE, this.high(x, o) + 1) + ledge(g.map, g.pilot, x, this.high(x, o), o.z) + at.back * 0.3); if (this.placed === 'M016' && (at.bus === 'foes' || at.bus === 'ambience')) this.blur(at); } if (at.bus === 'foes' && t < (this.bent ?? 0) && !at.loop) at.bend = true;
    if (at.alert) this.alarm(at.seconds ?? 0.9); const ready = this.bank.get(key); if (ready) return this.emit(ready, at);
    // Pas encore cuit : une alerte ou un tir ne peut pas attendre. On joue tout de suite un son de secours déjà prêt, et la vraie prise arrive pour la fois suivante.
    if ((at.alert || at.now) && this.bank.worker) { const spare = this.bank.get(at.alert ? 'fx:telegraph' : 'w:W001:shot:0'); if (spare) { this.bank.want(key, { first: true }); this.spared = (this.spared ?? 0) + 1; return this.mixer.start(spare, at); } }
    if (!this.bank.worker) return this.emit(this.bank.now(key), at); this.bank.want(key, { first: true, then: b => { if (this.c.currentTime - t < (o.late ?? (at.alert ? 0.4 : 0.12)) && (!this.dead || at.bus === 'ui')) this.emit(b, at); } }); return null;
  }
  // Départ réel. Sous Black Hole, les cris plongent vers le trou.
  emit(buffer, at) { const v = this.mixer.start(buffer, at); if (v && at.bend) v.src.playbackRate.setTargetAtTime((at.rate ?? 1) * 0.45, this.c.currentTime + 0.08, 0.45); return v; }
  // Forêt M016 : la direction et la distance mentent, sauf pour les alertes.
  blur(at) { at.pan = near(-0.92, 0.92, (at.pan ?? 0) + (Math.random() - 0.5) * 1.1); at.dist = Math.max(9, at.dist * (0.8 + Math.random() * 0.7)); at.dir = [at.pan, 0, -Math.sqrt(1 - at.pan * at.pan)]; }
  // Une alerte baisse le reste et coupe la parole.
  alarm(seconds = 0.9) { const t = this.c.currentTime; this.alertUntil = Math.max(this.alertUntil, t + seconds); if (t - (this.dipped ?? -9) > 0.15) { this.dipped = t; this.mixer.dip(); } if (this.speaking) { this.mixer.stop(this.speaking, 0.06); this.speaking = null; this.speaker.cut(t); } if (this.volume.speech) hushSpeech(); }
  loop(name, key, gain, o = {}) {
    let l = this.loops.get(name); const t = this.c.currentTime; if (l && l.key !== key) { this.mixer.stop(l.v, 0.5); this.loops.delete(name); l = null; } if (!l) { if (gain < 0.004) return; const b = this.bank.get(key); if (!b) { this.bank.want(key); return; } const v = this.mixer.start(b, { bus: 'ambience', loop: true, prio: 8, keep: true, gain: 0.0001, key, ...o }); if (!v) return; l = { v, key, gain: 0 }; this.loops.set(name, l); }
    if (Math.abs(l.gain - gain) > 0.004) { l.v.g.gain.setTargetAtTime(gain, t, o.fade ?? 0.5); l.gain = gain; } if (o.rate && Math.abs(o.rate - (l.rate ?? 0)) > 0.002) { l.v.src.playbackRate.setTargetAtTime(o.rate, t, 0.08); l.rate = o.rate; } if (l.v.turn && o.pan !== undefined && Math.abs(o.pan - (l.pan ?? o.pan)) > 0.02) l.v.turn.pan.setTargetAtTime(o.pan, t, 0.15); l.pan = o.pan; l.seen = t; if (gain < 0.004) { if ((l.idle ??= t) < t - 3) { this.mixer.stop(l.v, 0.2); this.loops.delete(name); } } else l.idle = undefined;
  }

  // ——— Armes
  // o (facultatif) : l'événement « fire » lui-même. charging fait monter la charge au lieu de tirer ; secondary joue plus bas, sans toucher à l'arme en main.
  shot(weapon, x = 0, heat = 0, o = {}) {
    if (!this.ready || this.dead) return; const t = this.c.currentTime, known = isWeapon(weapon) ? weapon : 'W001', id = known === 'W060' ? OMEGA[((this.game?.day ?? 1) - 1) % OMEGA.length] : known, up = 2 ** (Math.floor(near(0, 100, heat || 0) / 20) / 12);
    if (o.charging !== undefined && o.released === undefined) { if (this.trail && !o.secondary) this.trail.at = t + 1.2; const who = o.who ?? (o.secondary ? 'second' : 'main'), was = this.drawn.get(who); this.drawn.set(who, o.charging); if (o.inhale && was && o.charging > was) return; this.sound(`w:${id}:charge`, x, { bus: 'weapons', prio: 6, gap: o.inhale ? 0.2 : 1.2, ...(o.secondary && { gain: 0.5, name: `draw:${id}:${who}` }) }); return; }
    this.drawn.delete(o.who ?? (o.secondary ? 'second' : 'main'));
    if (o.secondary) { this.sound(`w:${id}:${loops(id) ? 'start' : 'shot:0'}`, x, { bus: 'weapons', prio: 4, gain: 0.5, late: 0.1, gap: loops(id) ? 0.4 : 0.05, name: 'secondary:' + id }); return; }
    this.weapon = known; this.shots++; if (known === 'W060' && id !== known) this.sound('w:W060:mark', x, { bus: 'weapons', prio: 5, gap: 0.6, gain: 0.7 });
    if (loops(id)) {
      // Faisceau ou flamme : allumage, boucle tenue tant que les tirs arrivent, extinction.
      const b = this.beam; if (b && b.id === id && t < b.until + 0.05) { b.until = t + 0.24; b.v.g.gain.cancelScheduledValues(t); b.v.g.gain.setTargetAtTime(b.level, t, 0.02); b.v.g.gain.setTargetAtTime(0, b.until, 0.03); b.v.src.stop(b.until + 0.3); b.v.src.playbackRate.setTargetAtTime(up, t, 0.05); clearTimeout(b.timer); b.timer = setTimeout(() => this.sound(`w:${id}:end`, x, { bus: 'weapons', prio: 6, name: 'beamEnd', gain: 0.7 }), 260); return; }
      this.sound(`w:${id}:start`, x, { bus: 'weapons', prio: 6, now: true, rate: up, gap: 0.2 }); if (this.bank.worker && !this.bank.has(`w:${id}:loop`)) { this.bank.want(`w:${id}:loop`, { first: true }); return; } const v = this.mixer.start(this.bank.now(`w:${id}:loop`), { bus: 'weapons', prio: 8, loop: true, gain: 0.0001, rate: up, pan: near(-0.6, 0.6, x / 18) }); if (!v) return; v.g.gain.setTargetAtTime(0.8, t, 0.03); v.g.gain.setTargetAtTime(0, t + 0.24, 0.03); v.src.stop(t + 0.55); this.beam = { id, v, level: 0.8, until: t + 0.24 }; return;
    }
    const variant = this.shots % 3; this.sound(`w:${id}:shot:${this.bank.has(`w:${id}:shot:${variant}`) ? variant : 0}`, x, { bus: 'weapons', prio: 6, now: true, rate: up * (0.985 + Math.random() * 0.03), gain: 0.92 + Math.random() * 0.12, name: 'shot', gap: 0.022, pan: near(-0.6, 0.6, x / 18) }); this.casing(id, x);
    if (ends(id)) this.trail = { id, x, at: t + near(0.28, 2, (this.game?.interval ?? 0.3) * 1.7) };
    if (id === 'W013' && this.shots % 15 === 0) this.sound('el:electric:hit', x, { bus: 'weapons', prio: 6 });
    if (spins(id)) { const s = this.spin; if (s && s.id === id && t < s.until + 0.1) { s.until = t + 0.3; s.v.g.gain.cancelScheduledValues(t); s.v.g.gain.setTargetAtTime(0.6, t, 0.1); s.v.g.gain.setTargetAtTime(0, s.until, 0.05); s.v.src.stop(s.until + 0.4); clearTimeout(s.timer); s.timer = setTimeout(() => this.sound(`w:${id}:stop`, 0, { bus: 'weapons', prio: 5, gain: 0.7 }), 320); } else if (this.bank.has(`w:${id}:spin`)) { const v = this.mixer.start(this.bank.get(`w:${id}:spin`), { bus: 'weapons', prio: 7, loop: true, gain: 0.0001 }); if (v) { v.g.gain.setTargetAtTime(0.6, t, 0.12); v.src.stop(t + 0.7); this.spin = { id, v, until: t + 0.3 }; } } }
  }
  // Douille : elle tombe derrière la pilote une demi-seconde plus tard, sur le sol de la carte. Première sacrifiée quand il y a du monde.
  casing(id, x) { const c = calibreOf(id, familyOf(id)), up = this.game?.grand?.sheet?.kind, floor = !up || up === 'crete' ? floorOf(this.placed) : up === 'navire' ? 'metal' : 'dur'; if (!c || !this.mixer.quality || this.voices > SPARSE || !this.fighting) return; this.sound(`case:${c}:${floor}:${this.shots % 2}`, x, { bus: 'weapons', prio: 0, gap: 0.13, late: 0.05, name: 'case', at: this.c.currentTime + (c === 'lourd' ? 0.7 : 0.36) + Math.random() * 0.12, rate: 0.94 + Math.random() * 0.12, gain: 0.8, pan: 0.25 + Math.random() * 0.3 }); }
  strike(matter, x, o = {}) { this.sound(`imp:${matter}:${this.shots % 2}`, x, { bus: 'weapons', prio: 1, gap: 0.07, late: 0.12, name: 'imp', rate: 0.92 + Math.random() * 0.16, ...o }); return null; }
  // Balle arrêtée par le décor : un mur dit sa matière (end.matter, src/sim/maps/murs.js), le sol est celui de la carte. Un objet sonne avec propHit.
  land(e) { const w = [e.end, ...(e.ends ?? [])].find(p => p?.solid); if (w) return this.strike(w.matter, w.x, { z: w.z }); if (e.end?.ground && !e.hit) this.strike(GROUND[this.placed] ?? 'concrete', e.end.x, { z: e.end.z }); return null; }
  body(f) { if (!f) return 'flesh'; let m = this.matters.get(f.matter ?? f.id); if (!m) this.matters.set(f.matter ?? f.id, m = bodyOf(f)); return m; }
  arm(id) { if (!id || this.armed === id || !isWeapon(id)) return; this.armed = id; this.trail = null; const f = handOf(id); if (id === 'W060') for (const k of OMEGA) this.bank.want(`w:${k}:${loops(k) ? 'loop' : 'shot:0'}`); if (winds(id)) this.bank.want(`w:${id}:charge`); if (ends(id)) this.bank.want(`w:${id}:end`); for (const k of loops(id) ? ['start', 'loop', 'end'] : ['shot:0', 'shot:1', 'shot:2']) this.bank.want(`w:${id}:${k}`, { first: true }); if (spins(id)) { this.bank.want(`w:${id}:spin`); this.bank.want(`w:${id}:stop`); } for (const a of HANDLING) this.bank.want(`h:${a}:${f}`); }
  // L'arme d'une ailière : son coup, et sa montée si elle en a une, cuits avant qu'elle ne tire.
  crew(id) { if (this.crewed.has(id) || !isWeapon(id)) return; this.crewed.add(id); this.bank.want(`w:${id}:${loops(id) ? 'start' : 'shot:0'}`, { first: true }); if (winds(id)) this.bank.want(`w:${id}:charge`, { first: true }); }
  // La gâchette relâchée, l'arme alternative finit son geste. Une autre arme en main, ou le réseau éteint : rien.
  release(t) { const e = this.trail; if (!e || t < e.at) return; this.trail = null; if (!this.dead && this.fighting && e.id === this.armed) this.sound(`w:${e.id}:end`, e.x, { bus: 'weapons', prio: 4, gap: 0.3, late: 0.3, name: 'release' }); }

  // ——— Événements nommés. options : { z, y, dist, hero, perfect, element, gain, rate, foe }
  play(name, x = 0, options = {}) {
    if (!this.ready) return null; if (typeof name !== 'string' || !name) return null; if (typeof x !== 'number' || Number.isNaN(x)) x = 0; if (name.startsWith('bossSound:')) name = name.slice(10); let n = SAME[name] ?? name; const o = { ...options }, boss = this.bossId; if (/^boss:B001/.test(n) && n !== name && boss) n = n.replace('B001', boss); if (this.dead && !UI.has(n)) return null;
    // Tonnerre : l'orage donne sa distance en kilomètres. Au-delà d'un kilomètre, il ne reste que le roulement.
    if (n === 'thunder' && typeof options === 'number') { n = options > 1 ? 'thunderFar' : n; Object.assign(o, { gain: 1 / (1 + options * 0.7), dist: 4 + options * 14 }); }
    const [kind, id, act = '', extra] = n.split(':'), family = handOf(this.game?.weapon ?? this.armed ?? this.weapon) ?? 'Mitrailleuses';
    if (kind === 'music') { this.music(id || null); return null; }
    if (kind === 'foe') { const z = bible.infected[id] ? id : 'Z001', a = ['signal', 'act', 'death', 'pulse'].includes(act) ? act : act === 'hurt' ? 'death' : /warn|tell|wind|charge|prep|cast/.test(act) ? 'signal' : /attack|strike|hit|fire|jump|burst|explo|spit|summon/.test(act) ? 'act' : 'approach', alert = a === 'signal'; return this.sound(`foe:${z}:${a}${a === 'approach' || a === 'death' ? ':' + Math.floor(Math.random() * 2) : ''}`, x, { bus: 'foes', prio: a === 'act' ? 5 : a === 'death' ? 3 : 2, alert, seconds: 0.8, gap: alert ? 0.25 : 0.06, late: 0.3, name: `foe:${z}:${a}`, ...o }); }
    if (kind === 'boss') { const b = bible.bosses[id] ? id : /^Z\d+/.test(id) ? null : 'B001'; if (!b) { const i = intent(act || 'roar'); return this.play(`foe:${id.slice(0, 4)}:${i === 'death' ? 'death' : i === 'idle' ? 'pulse' : 'signal'}`, x, o); } const calm = ['idle', 'open', 'death'].includes(intent(act || 'roar')); return this.sound(`boss:${b}:${act || 'roar'}`, x, { bus: 'foes', alert: !calm, prio: 7, late: 0.4, seconds: 1.1, gap: 0.2, ...o }); }
    if (kind === 'super' || /^SW\d+/.test(kind)) { const s = bible.supers[id ?? kind] ? id ?? kind : 'SW01'; this.hush(...(SUPER_HUSH[s] ?? [])); if (s === 'SW09') this.breath = this.c.currentTime + 12; if (s === 'SW06') this.bent = this.c.currentTime + BEND; return this.sound(`super:${s}`, 0, { bus: 'ui', prio: 9, gap: 0.5, ...o, out: this.mixer.master, late: 1 }); }
    if (['reaction', 'syn', 'synergy'].includes(kind) || /^SYN\d+/.test(kind)) return this.sound(`syn:${id ?? kind}`, x, { bus: 'weapons', prio: 5, gap: 0.07, late: 0.2, ...o });
    if (['element', 'el', 'explosion', 'zone', 'blast'].includes(kind) && elementOf(id ?? o.element)) return this.sound(`el:${elementOf(id ?? o.element)}:${kind === 'explosion' || kind === 'blast' ? 'blast' : 'hit'}`, x, { bus: 'weapons', prio: kind === 'explosion' ? 6 : 3, gap: 0.07, late: 0.2, ...o });
    if (kind === 'w' && isWeapon(id)) return this.sound(n, x, { bus: 'weapons', prio: 5, gap: 0.1, late: 0.2, ...o });
    if (kind === 'duo') return this.sound(`duo:${bible.duos[id] ? id : bible.duos[o.id] ? o.id : 'DU01'}`, 0, { bus: 'ui', prio: 7, late: 0.5, ...o });
    if (kind === 'skill' || kind === 'signature' || kind === 'ultimate') return this.sound(`hero:${heroId(id ?? o.hero ?? this.game?.hero ?? 'H001')}:${kind === 'skill' ? 'skill' : 'signature'}`, 0, { bus: 'ui', prio: 7, late: 0.4, ...o });
    if (HANDLING.has(kind)) return this.sound(`h:${kind === 'reloaded' && o.perfect ? 'perfect' : kind}:${family}`, x, { bus: 'weapons', prio: 7, late: 0.2, ...o });
    if (kind === 'gen') return this.play({ down: 'genDown', off: 'genOff', on: 'genOn', critical: 'critical', hit: 'genHit', build: 'build', heal: 'heal' }[act || id] ?? 'genHit', x, o);
    if (kind === 'weather') return this.play(id === 'MET05' ? 'thunder' : 'waveEnd', x, o);
    if (n === 'blackout') { this.blackout(); return null; }
    const f = n === 'win' && this.ending ? 'winFull' : n, s = fxSpec(f); if (!s) { (this.unknown ??= new Set()).add(name); return this.sound(`?:${name}`, x, { bus: 'ui', prio: 1, gap: 0.12, ...o }); }
    const vary = VARIED[f]; return this.sound(`fx:${f}`, x, { bus: UI.has(f) ? 'ui' : JINGLE.has(f) ? 'music' : f === 'thunder' || f === 'thunderFar' ? 'ambience' : 'foes', prio: UI.has(f) || JINGLE.has(f) ? 7 : f in GAP ? 2 : 5, alert: !!s.alert, gap: GAP[f] ?? 0.03, late: JINGLE.has(f) ? 1.5 : 0.25, ...(vary ? { rate: 1 - vary + Math.random() * vary * 2 } : {}), ...o });
  }

  // Objets spéciaux gagnés : [{ kind: 'weapons' | 'skins' | 'legends' }…]. Un seul motif, celui du plus rare, après la musique du résultat s'il y en a une.
  earned(list) { if (!this.ready || !list?.length) return null; const kind = ['legends', 'weapons', 'skins'].find(k => list.some(o => o.kind === k)); if (!kind) return null; const t = this.c.currentTime, busy = Math.max(...['win', 'winFull', 'lose'].map(k => (this.last.get('fx:' + k) ?? -9) + 2.6)); return this.play('special:' + kind, 0, { at: Math.max(t + 0.15, busy), late: 2, gap: 1 }); }

  // ——— Voix
  voice(hero, kind = 'effort', options = {}) { if (!this.ready || this.dead) return null; const id = heroId(hero); if (!this.fighting) this.guest = id; const n = /^talk/.test(kind) ? 0 : Math.floor(Math.random() * 2); return this.sound(`voc:${id}:${kind}:${n}`, 0, { bus: 'voice', prio: 5, gap: 0.12, late: 0.25, ...options }); }
  // Dit une réplique : rend { hero, name, text, seconds, situation } à sous-titrer, ou null si l'instant ne s'y prête pas.
  say(hero, situation) {
    if (!this.ready) return this.speaker.say(hero, situation); if (this.dead) return null; const line = this.speaker.say(hero, situation, this.c.currentTime, this.alertUntil); if (!line) return null; if (this.read(line.hero, line.text)) return line;
    // Un cri de l'héroïne pour les moments forts, sinon un murmure de la longueur du texte.
    const key = CRIED.has(line.situation) ? `voc:${line.hero}:${line.situation}:0` : `voc:${line.hero}:talk${near(2, 12, Math.round(syllables(line.text)))}`, go = b => { if (this.c.currentTime < this.alertUntil || this.dead) return; this.speaking = this.mixer.start(b, { bus: 'voice', prio: 6, key }); }, b = this.bank.get(key); if (b) go(b); else if (this.bank.worker) this.bank.want(key, { first: true, then: go }); else go(this.bank.now(key)); return line;
  }
  // Lecture par la voix du navigateur, si la joueuse l'a demandée et si l'appareil a une voix locale dans sa langue.
  read(hero, text) { const v = this.volume; return !!v.speech && this.c.currentTime >= this.alertUntil && speak(hero, text, lang(), v.master * v.voice); }
  tongue() { const l = lang(); if (l === this.spokenLang) return; this.spokenLang = l; if (l !== 'en') speakEnglish(null); else import('./lines-en.js').then(b => { if (lang() === 'en') speakEnglish(b); }).catch(() => {}); }
  // Suite des bavardages : rend la réplique à sous-titrer quand son moment est venu.
  banter() { const g = this.game, t = this.c.currentTime, s = this.chat.next(t, this.alertUntil); if (!s || !g?.hero || !this.fighting) return null; const line = this.say(g.hero, s); if (line) this.chat.spoke(t, line.seconds); return line; }

  // Réplique d'un boss (événement bossVoice). Omega parle avec le timbre d'Aurora, doublé une octave plus bas ; les autres avec leur gorge.
  bossSay(id, n = 0) {
    const line = bossLine(id, n); if (!line || !this.ready || this.dead) return line; const t = this.c.currentTime; if (t < this.alertUntil) return line; const omega = id === 'B030', k = near(2, 12, Math.round(syllables(line.text)));
    if (omega) { const key = `voc:H020:talk${k}`; for (const [rate, gain, pan] of [[1, 0.9, 0], [0.5, 0.6, -0.3], [0.94, 0.35, 0.3]]) this.sound(key, 0, { bus: 'voice', prio: 7, late: 0.6, rate, gain, pan, name: 'omega' + rate }); } else this.sound(`boss:${id}:idle`, 0, { bus: 'voice', prio: 7, late: 0.6, gain: 1.4, name: 'bossSay' }); return line;
  }
  // Last Hope : une pilote à la radio (événement radio).
  radioSay(hero) { const id = heroId(hero), text = radioLine(id), line = { hero: id, name: bible.heroes[id].name, text, seconds: spoken(text) }; if (this.ready && !this.dead) { this.sound('fx:type', 0, { bus: 'voice', prio: 6, late: 0.3, name: 'radio' }); if (this.c.currentTime >= this.alertUntil && !this.read(id, text)) this.sound(`voc:${id}:talk${near(2, 12, Math.round(syllables(text)))}`, 0, { bus: 'voice', prio: 7, late: 0.6 }); } return line; }

  // ——— Événements de la simulation, passés tels quels : sound.event(e). Rend une réplique à sous-titrer, ou null. À employer à la place des play() de events.js, pas en plus.
  event(e) {
    const own = this.heard(e); if (!this.ready || !this.fighting) return own; const t = this.c.currentTime, cry = this.chat.hear(e, t); if (cry && this.game?.hero && t >= this.alertUntil) this.voice(this.game.hero, cry, { gain: 0.8 }); return own ?? this.banter();
  }
  heard(e) {
    const f = e.foe, x = e.x ?? f?.x ?? e.gen?.x ?? e.p?.x ?? 0, z = e.z ?? f?.z ?? e.gen?.z, y = e.y ?? f?.y ?? e.p?.y, at = z === undefined ? {} : { z, ...(y > 0 && { y }) }, id = f?.id, play = (n, o) => { this.play(n, x, { ...at, ...o }); return null; };
    switch (e.type) {
      case 'fire': this.shot(e.weapon, (this.game?.pilot?.x ?? 0) * 0.4, this.game?.gun?.heat, e); return this.land(e);
      case 'propHit': return e.prop ? this.strike(propMatter(e.prop), e.prop.x, { z: e.prop.z, prio: 2 }) : play('propHit');
      // Dernière image d'un siège gagné : le râle du boss s'éteint, puis plus rien jusqu'au thème d'Elysium. Sa réplique attend le bilan.
      case 'victory': this.hush(0, 3, 0.9); return null;
      case 'silence': if (e.foe) this.hush(0.2, 2.5); return null;
      case 'secondaryFire': this.shot(e.weapon, x, 0, { secondary: true, charging: e.charging, inhale: e.inhale }); return this.land(e);
      case 'impact': { const p = e.projectile, on = p?.on; return on && !on.prop ? this.land({ end: { ...on, x: p.x, z: p.z } }) : null; }
      case 'wingFire': this.shot(e.weapon, e.end?.x ?? x, 0, { secondary: true, charging: e.released === undefined ? e.charging : undefined, inhale: e.inhale, who: 'aile' + (e.wing?.index ?? 0) }); return this.land(e);
      case 'chargeStart': return play(`w:${winds(e.weapon) ? e.weapon : 'W053'}:charge`, { prio: 6 });
      // Suite d'une arme alternative. Un genre inconnu ne sonne pas ; la répétition fait monter les rivets et la série.
      case 'alt': { const a = AFTER[e.kind]; if (!a) return null; this.sound('alt:' + e.kind, x, { bus: 'weapons', prio: 3, gap: a[1], late: 0.2, ...at, rate: 1 + 0.06 * near(0, 6, (e.n ?? 1) - 1) }); return null; }
      case 'hit': { const m = this.body(f); if (m !== 'flesh' && e.zone !== 'plate' && e.zone !== 'head') return this.strike(m, x, { ...at, prio: 2 }); } return play(e.zone === 'plate' || (f?.boss && !f.open) ? 'plate' : e.zone === 'head' ? 'head' : 'flesh');
      case 'death': if (e.silent) return null; play('death', { gain: 0.7 }); return play(f?.boss ? `boss:${id}:death` : `foe:${id}:death`);
      case 'warn': return play(`foe:${e.kind}:signal`);
      case 'foeSignal': return play(`foe:${id}:signal`, { seconds: e.seconds });
      case 'foeAct': return play(`foe:${id}:act`);
      case 'boss': return play(`boss:${id ?? this.bossId}:roar`);
      case 'bossState': return play(`boss:${id ?? this.bossId}:${e.state}`);
      case 'bossStage': case 'bossEnrage': if (e.type === 'bossEnrage') this.fury = this.game; return play(`boss:${id ?? this.bossId}:stage`);
      case 'bossHeal': return play(`boss:${id ?? this.bossId}:heal`, { gap: 1.5, alert: false });
      case 'bossSound': { const o = { gain: near(0.15, 1, e.near ?? 1), alert: false, gap: 0.25 }; return play(e.kind === 'heartbeat' ? 'foe:Z076:pulse' : `boss:${id ?? this.bossId}:${e.kind}`, e.kind === 'whistle' || (e.kind === 'growl' && e.near === 1) ? { gap: 0.25 } : o); }
      case 'bossVoice': return this.bossSay(id ?? this.bossId ?? 'B030', e.line);
      case 'radio': return e.hero ? this.radioSay(e.hero) : play('radio');
      case 'heartbeat': case 'geiger': return play(e.type, { gain: near(0.15, 1, e.near ?? 1), gap: 0.25 });
      case 'reaction': return play(`reaction:${e.id}`);
      case 'explosion': return play(e.element ? `explosion:${e.element}` : 'explosion');
      case 'arc': return play(e.element ? `element:${e.element}` : 'ricochet');
      case 'zone': return e.zone?.element ? play(`element:${e.zone.element}`) : null;
      case 'super': return play(`super:${e.id}`);
      case 'judgment': return play('judgment');
      case 'skill': case 'signature': return play(`${e.type}:${heroId(e.hero ?? this.game?.hero?.id ?? this.game?.hero ?? 'H001')}`);
      case 'duo': return play(`duo:${e.id}`);
      case 'reloaded': return play('reloaded', { perfect: e.perfect });
      case 'propIn': return e.prop?.kind === 'chest' ? play('chest') : null;
      // Annonce d'une carte : discrète, à sa place, sans passer devant les vraies alertes.
      case 'map': { const n = announcement(e, this.game); if (n?.sound) this.play(n.sound, n.x ?? 0, { ...(n.z !== undefined && { z: n.z }), gain: n.gain, alert: false, prio: 4, gap: 1 }); return null; }
      case 'spawn': case 'shop': case 'bossVoiceEnd': case 'zoneEnd': case 'telegraphEnd': return null;
      default: return fxSpec(e.type) || SAME[e.type] || HANDLING.has(e.type) ? play(e.type) : null;
    }
  }

  // ——— Musique, silence
  // L'écran ou la salle ouverte hors combat (menu, Q01 à Q35, « end:elysium »…) : il choisit le morceau tant qu'aucune partie ne joue. Un écran sans musique à lui garde celle d'avant.
  scene(id = null) { if (id && !trackFor(id)) return; this.sceneId = id; this.scened = this.c?.currentTime ?? 0; }
  // Force un morceau (identifiant de TRACKS, carte, boss, salle…) ; sans argument, le jeu reprend la main.
  music(id = null) { this.forced = id && trackFor(id); if (this.ready && this.forced) this.player.set(this.forced); return this.forced; }
  beat() { return this.player?.beat() ?? null; }
  hush(level, seconds, delay = 0) { if (level === undefined) return; const t = this.c.currentTime; this.hushed = { level, from: t + delay, until: t + delay + seconds }; }
  // Le réseau s'éteint : une seconde de rien, puis le néon seul. lasting : jusqu'au prochain écran.
  blackout(lasting = true) {
    if (!this.ready || this.dead) return; const m = this.mixer, t = this.c.currentTime; m.start(this.bank.now('fx:blackout'), { bus: 'ui', prio: 9, out: m.master }); this.silent = t + 1.06;
    m.world.gain.cancelScheduledValues(t); m.world.gain.setTargetAtTime(0, t, 0.012); if (!lasting) { this.hushed = { level: 0, from: t, until: t + 1.06 }; return; }
    this.dead = true; this.player.close(this.player.deck, 0.05); this.player.set(null); m.cut.gain.cancelScheduledValues(t); m.cut.gain.setTargetAtTime(0, t + 0.05, 0.004); m.cut.gain.setTargetAtTime(1, t + 1.06, 0.004); for (const v of m.voices) if (!v.keep && v.key !== 'fx:blackout' && v.key !== undefined) m.stop(v, 0.08);
    const b = this.bank.now('bed:neon'); this.neon = m.start(b, { bus: 'ambience', out: m.master, loop: true, keep: true, prio: 9, gain: 0.5 * this.volume.ambience, at: t + 1.06, pan: 0.15 });
  }
  revive() { if (!this.dead) return; this.dead = false; this.mixer.stop(this.neon, 0.6); this.neon = null; this.wasLit = false; }

  // ——— Lieu
  // up : forme de la hauteur en Grand Siège (« rempart », « viaduc »…) ; space : l'espace de la carte où se trouve la pilote (rooms.js). Ils changent l'écho, pas la nappe du lieu.
  // D'un espace à l'autre, l'écho glisse en une seconde ; jamais deux changements dans la même, pour qu'un aller-retour sur la limite ne pompe pas.
  place(id, up = null, space = null) {
    const p = PLACES[id] ? id : id === undefined ? this.placed : 'M001', hall = up ? `${p}@${up}` : space && space !== firstOf(p) ? `${p}/${space}` : p, t = this.c.currentTime; if (!p || hall === this.hall) return; const moved = p !== this.placed; if (!moved && t < (this.roomed ?? -9) + 1.3) return;
    this.hall = hall; this.placed = p; this.roomed = t; const ir = n => `ir:${n}:${this.c.sampleRate}:${this.mixer.quality ? 0 : 1}`, set = b => { if (this.hall === hall) { this.roomed = this.c.currentTime; this.mixer.place(b, roomOf(hall)[4], moved ? 0.3 : 0.2); } }; if (this.bank.worker) this.bank.want(ir(hall), { first: true, then: set }); else set(this.bank.now(ir(hall))); if (!moved) return;
    this.bank.want('bed:' + p); PLACES[p].on.forEach((_, i) => this.bank.want(`ev:${p}:${i}`)); this.due = PLACES[p].on.map(e => t + e[1] * Math.random() + 1); if (!up) for (const n of Object.keys(SPACES[p] ?? {})) if (n !== firstOf(p)) this.bank.want(ir(`${p}/${n}`));
  }

  // ——— À chaque image
  update({ rain = 0, wind = 0, foes = 0, level = 0, playing = true, mode = 'fight', map, boss, heat = 0, game, room, weather, quality } = {}) {
    if (!this.ready) return; const c = this.c, t = c.currentTime, m = this.mixer, dt = Math.min(0.2, t - (this.before ?? t)); this.before = t; this.game = game; this.bossId = boss && (bible.bosses[boss] || boss === 'Z076P') ? boss : null; if (quality !== undefined) this.setQuality(quality);
    if (mode !== 'fight') room ??= this.sceneId ?? undefined; const elysium = /elysium|hub|qg|room|minigame/i.test(mode) || /^Q\d\d$/.test(room ?? ''), fight = mode === 'fight' && !!game, place = elysium ? 'ELY' : map ?? 'M001', up = fight ? game.grand?.sheet?.kind ?? null : null; this.place(place, up, fight && !up ? spaceAt(place, game) : null); m.settle(); if (game) { this.arm(game.weapon); for (const w of game.wings ?? []) this.crew(w.weapon); } this.tongue(); if (fight && !this.fighting) { this.chat.reset(); if (game.phase !== 'combat') this.chat.idle = null; } this.fighting = fight; if (mode !== this.mode) { this.mode = mode; this.since = t; } this.clock(game, fight && playing, t); this.release(t);
    // Réseau : s'il s'éteint, le silence.
    const gens = game?.gens ?? [], lit = gens.some(g => g.hp > 0); if (this.dead && (!/fight|end/.test(mode) || (lit && game !== this.lost))) this.revive(); if (fight && this.wasLit && gens.length && !lit) { this.lost = game; this.blackout(game.phase === 'defeat' || !['boss', 'judgment'].includes(game.phase)); } this.wasLit = fight && lit;
    const h = this.hushed && t >= this.hushed.from && t < this.hushed.until ? this.hushed.level : 1; if (this.hushed && t > this.hushed.until) this.hushed = null; const level_ = this.dead ? 0 : playing ? h : 0.4 * h; if (level_ !== this.loud) { m.world.gain.setTargetAtTime(level_, t, level_ === 0 ? 0.01 : 0.12); this.loud = level_; }
    const muffled = !playing; if (muffled !== this.muffled) { this.muffled = muffled; m.tone.frequency.setTargetAtTime(muffled ? 520 : 19000, t, 0.12); }
    this.loop('breath', 'bed:breath', t < (this.breath ?? 0) ? 0.9 : 0, { bus: 'voice', out: m.master, fade: 0.3 });

    // Lieu et météo. La neige et le brouillard étouffent l'air ; la pluie prend le timbre de ce qu'elle frappe.
    const sky = weather ?? game?.site?.sky ?? game?.weather, air = up ? Math.max(HALL.has(place) ? 0 : 0.85, INDOOR[place] ?? 1) : INDOOR[place] ?? 1, [special, amount] = WEATHER[sky] ?? []; this.loop('bed', 'bed:' + place, 1, { fade: 1.5 }); const surface = PLACES[place].rain, wet = elysium ? 0 : near(0, 1.2, rain); this.loop('rain', `bed:${sky === 'MET05' ? 'storm' : 'rain'}:${surface}`, surface === 'none' ? wet * 0.3 : wet, { fade: 0.8 });
    this.loop('wind', 'bed:wind', elysium ? 0 : near(0, 1.3, 0.12 + wind * 0.55 + (up ? 0.14 : 0)) * (0.25 + air * 0.75) * (special === 'blizzard' || special === 'sand' ? 0.3 : 1), { fade: 0.9, rate: 0.92 + near(0, 1, wind) * 0.22 }); this.loop('weather', `bed:${special ?? this.special ?? 'snow'}`, special && !elysium ? amount * (0.3 + air * 0.7) : 0, { fade: 2 }); if (special) this.special = special;
    const hushAir = special === 'snow' ? 3200 : special === 'fog' ? 4200 : special === 'blizzard' ? 5200 : 18000; if (hushAir !== this.hushAir) { this.hushAir = hushAir; m.air.frequency.setTargetAtTime(hushAir, t, 1.5); m.damp.frequency.setTargetAtTime(Math.min(9000, hushAir), t, 1.5); }
    if (playing && !this.dead) PLACES[place].on.forEach(([, a, b], i) => { if (t < this.due[i]) return; this.due[i] = t + a + Math.random() * (b - a); this.sound(`ev:${place}:${i}`, (Math.random() - 0.5) * 22, { bus: 'ambience', prio: 0, gain: 0.6 + Math.random() * 0.5, rate: 0.94 + Math.random() * 0.12, late: 2, dist: 6 + Math.random() * 14 }); });

    // Le front de demain s'entend avant de se voir : quarante secondes, étouffé par la distance.
    const omen = fight && game.phase === 'combat' && game.left < OMEN && game.nextWeather !== sky && game.day < game.lastDay && air > 0 ? FRONT[game.nextWeather] : null, k = omen ? near(0, 1, 1 - game.left / OMEN) : 0; if (omen) this.omen = `bed:${omen[0]}${/rain|storm/.test(omen[0]) ? ':' + (surface === 'none' ? 'street' : surface) : ''}`;
    if (this.omen) this.loop('front', this.omen, omen ? omen[1] * k * air : 0, { out: m.front, fade: 1.5 }); if (omen?.[0] === 'storm' && playing && k > 0.2 && t > (this.growl ?? 0)) { this.growl = t + 9 + Math.random() * 8; this.sound('fx:thunderFar', 0, { bus: 'ambience', prio: 1, late: 1, dist: 30, gain: 0.4 + 0.5 * k, pan: Math.random() - 0.5 }); }
    // L'arme qui chauffe grésille avant de se bloquer.
    const hot = fight && playing && !this.dead && !loops(game.weapon ?? 'W001') ? near(0, 1, ((game.gun?.heat ?? heat) - 50) / 50) : 0; this.loop('sizzle', 'bed:sizzle', hot * hot * 0.9, { bus: 'weapons', fade: 0.12, rate: 0.9 + hot * 0.35 });

    // Horde : un fond qui grossit, des cris pris parmi ceux qui sont vraiment là, et le rappel périodique de ceux qu'on doit entendre venir.
    // Vue d'un rempart, la foule de la plaine gronde au loin ; seuls ceux qui arrivent au pied ou en haut du mur montent au premier plan.
    const live = fight && !this.dead, crowd = live ? foes : 0, close = up && crowd ? (game.foes ?? []).filter(f => this.spot(f.x, { z: f.z ?? -20, y: f.y }).dist < NEARBY).length : crowd, deep = live && playing ? 0.35 + near(0, 0.55, ((game.grand?.crowd?.length ?? 0) + crowd - close) / 260) : 0;
    this.loop('horde', 'bed:horde', near(0, 0.9, close * 0.035 + (crowd - close) * 0.006), { bus: 'foes' }); this.loop('hordeFar', 'bed:hordeFar', up ? 0 : deep, { bus: 'foes', fade: 1.5 }); if (up || this.loops.has('hordeDeep')) this.loop('hordeDeep', 'bed:hordeFar', up ? deep * 0.55 : 0, { bus: 'foes', fade: 1.5, dist: 60 });
    if (live && playing && game.foes?.length) {
      const list = game.foes; if (Math.random() < dt * Math.min(2.6, 0.35 + list.length * 0.12)) { const f = list[Math.floor(Math.random() * list.length)]; if (!f.boss && !f.hidden) this.play(`foe:${f.id}:approach`, f.x, { z: f.z, y: f.y ?? 0, gain: 0.8 }); }
      const seen = new Map(); for (const f of list) if (PULSE[f.id] && f.hp > 0) { const d = this.spot(f.x, { z: f.z ?? -20 }).dist, best = seen.get(f.id); if (!best || d < best.d) seen.set(f.id, { f, d }); }
      for (const [id, { f, d }] of seen) { const [, far, close] = PULSE[id], next = this.pulses.get(id) ?? 0; if (t < next) continue; this.pulses.set(id, t + close + (far - close) * near(0, 1, d / 30)); this.sound(`foe:${id}:pulse`, f.x, { bus: 'foes', prio: 5, z: f.z ?? -20, y: f.y ?? 0, out: id === 'Z076' ? m.alert : undefined, late: 0.3, gain: near(0.35, 1, 1.25 - d / 40) }); }
    }
    // Générateurs : ils ronronnent, halètent sous la moitié, hachent sous le quart. En basse qualité, seuls les trois plus faibles.
    const hum = live ? [...gens].filter(g => g.hp > 0 && !(g.off > 0)).sort((a, b) => a.hp / (a.max ?? 100) - b.hp / (b.max ?? 100)).slice(0, m.quality ? 8 : 3) : [], names = new Set(); for (const g of hum) { const k = g.hp / (g.max ?? g.maxHp ?? 100), state = k < 0.25 ? 'critical' : k < 0.5 ? 'half' : 'ok', name = 'gen' + (g.slot ?? g.id ?? gens.indexOf(g)), s = this.spot(g.x ?? 0, { z: g.z ?? -9 }); names.add(name); this.loop(name, `gen:${bible.generators[g.id] ? g.id : 'GEN01'}:${state}`, (state === 'critical' ? 0.9 : 0.5) / (1 + s.dist / 14), { pan: s.pan, fade: 0.25 }); }
    for (const name of [...this.loops.keys()]) if (name.startsWith('gen') && !names.has(name)) { this.mixer.stop(this.loops.get(name).v, 0.4); this.loops.delete(name); }

    // Musique : le lieu choisit le morceau, la pression ouvre les couches.
    if (!this.dead) {
      const duel = fight && game.phase === 'boss', stage = near(0, 3, game?.boss?.stage ?? 0), combo = game?.combo ?? 0; if (fight && playing) this.chat.watch(combo, game.phase === 'combat' || duel, t); if (fight) this.guest = null; const weak = gens.some(g => g.hp > 0 && g.hp < (g.max ?? 100) * 0.25); this.player.pressure = !fight ? 2 : near(1, 5, 1 + level + (game.phase === 'boss' ? 1 : 0) + (weak ? 1 : 0) + (duel ? stage : 0) + (duel && (this.fury === game || (game.boss?.hp ?? 1) < (game.boss?.max ?? 1) * 0.15) ? 5 : 0) - (game.phase === 'judgment' ? 3 : 0)); this.player.stage = duel ? stage : 0; this.player.tier = fight ? tierOf(combo) : 0; this.player.star(fight || elysium ? this.guest ?? (game?.hero ? heroId(game.hero) : null) : null);
      const auto = fight ? game.phase === 'victory' ? null : game.phase === 'boss' && boss ? BOSS_THEME[boss] ?? (boss === 'Z076P' ? 'B13' : 'B08') : TRACKS[map] ? map : 'M001' : elysium ? trackFor(room) ?? 'E01' : mode === 'end' ? (room && this.scened > this.since ? trackFor(room) : game?.phase === 'victory' && t - this.since > CALM ? 'E01' : null) : (mode === 'title' || !trackFor(mode) ? trackFor(room) : null) ?? trackFor(mode) ?? 'N01'; if (!this.player.rhythm) this.player.set(this.forced ?? auto);
      if (fight && game.phase === 'combat' && game.day >= (game.lastDay ?? 10) - 1 && !this.primed) { this.primed = true; const b = Object.values(bible.bosses).find(o => o.arena === map)?.id; if (b) { for (const s of ['roar', 'signal', 'open', 'stage', 'death']) this.bank.want(`boss:${b}:${s}`); this.player.load(BOSS_THEME[b]); } } if (!fight || game.day < 2) this.primed = false;
    }
    if (live) for (const f of game.foes ?? []) if (!this.met.has(f)) { if (f.boss) { for (const s of ['roar', 'signal', 'open', 'stage', 'death']) this.bank.want(`boss:${f.id}:${s}`); } else for (const a of ['signal', 'approach:0', 'death:0', 'act', 'approach:1', 'death:1', ...(PULSE[f.id] ? ['pulse'] : [])]) this.bank.want(`foe:${f.id}:${a}`); this.met.add(f); }
    this.tick();
  }
  // Le tempo que les règles imposent, à la vitesse réelle de la partie (options de vitesse, ralentis).
  clock(g, on, t) { const now = on && tempoOf(g); if (!now) { this.player.sync = null; this.pulse = null; return; } const p = this.pulse; if (!p || g.time < p.g) this.pulse = { t, g: g.time, r: p?.r ?? 1 }; else if (t - p.t > 0.8) { const r = near(0.3, 1.5, (g.time - p.g) / (t - p.t)); p.r += (r - p.r) * 0.5; if (Math.abs(p.r - 1) < 0.02) p.r = 1; p.t = t; p.g = g.time; } this.player.sync = { bpm: now.bpm * this.pulse.r, phase: now.phase, at: t }; }
  // Pour les outils : combien de voix, combien de sons cuits.
  stats() { const m = this.mixer; return { voices: m.voices.size, peak: m.peak, started: m.started, dropped: m.dropped, stolen: m.stolen, loops: this.loops.size, cooked: this.bank.cooked, spared: this.spared ?? 0, bytes: this.bank.bytes, slowest: this.bank.worst, music: this.player.deck?.tr.id ?? null, unknown: [...(this.unknown ?? [])] }; }
}
