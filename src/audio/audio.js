// Tout le son est synthétisé : aucun fichier, aucune licence. Les recettes (weapons, foes, bosses, effects, ambience, instruments, voice) sont cuites par bank.js, mélangées par mixer.js ; music.js joue la partition.
import { bible } from '../sim/core.js';
import { Bank } from './bank.js';
import { Mixer } from './mixer.js';
import { Player } from './music.js';
import { TRACKS, BOSS_THEME, trackFor } from './tracks.js';
import { loops, spins, isWeapon, familyOf, OMEGA } from './weapons.js';
import { PULSE } from './foes.js';
import { intent } from './bosses.js';
import { SAME, SUPER_HUSH, fxSpec, elementOf } from './effects.js';
import { PLACES } from './ambience.js';
import { Speaker, heroId, syllables, bossLine, LAST_HOPE_LINES, spoken } from './lines.js';
export { RHYTHM_TRACKS } from './compose.js';
export { TRACKS } from './tracks.js';
export { say, BOSS_LINES, LAST_HOPE_LINES } from './lines.js';

const JINGLE = new Set(['win', 'winFull', 'lose']), UI = new Set('ui hover back open close tab toggle pause resume buy no card reroll loot credit levelUp achievement type camera hit:perfect hit:good hit:miss ball dart claw coin cook splashWater whistle crowd superReady combo energy build repair chest'.split(' ')), VARIED = { flesh: 0.09, plate: 0.12, head: 0.03, death: 0.12, limb: 0.08, ricochet: 0.15, ground: 0.15, propHit: 0.1 };
const GAP = { flesh: 0.035, plate: 0.05, death: 0.05, ground: 0.05, genHit: 0.12, spawn: 0.4, credit: 0.05, hover: 0.04, brake: 0.3 }, INDOOR = { M002: 0.25, M003: 0.3, M007: 0.6, M008: 0, M009: 0.1, M011: 0.3, M012: 0, ELY: 0 }, WEATHER = { MET06: ['fog', 0.9], MET07: ['snow', 1], MET08: ['blizzard', 1], MET09: ['sand', 1], MET10: ['ash', 1] }, HANDLING = new Set(['reload', 'reloaded', 'perfect', 'overheat', 'cooled']);
const near = (a, b, s) => Math.max(a, Math.min(b, s));

export class Sound {
  constructor() {
    this.ready = false; this.volume = { master: 0.8, music: 0.5, sfx: 0.9, weapons: 0.9, foes: 1, voice: 0.8, ambience: 0.8, ui: 0.8 }; this.ending = false; this.forced = null; this.loops = new Map(); this.last = new Map(); this.speaker = new Speaker(); this.alertUntil = 0; this.pulses = new Map(); this.due = []; this.shots = 0; this.met = new WeakSet();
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
  apply() { if (this.ready) this.mixer.volume(this.volume); }
  setQuality(q) { this.mixer?.setQuality(q ? 1 : 0); }
  get voices() { return this.mixer?.voices.size ?? 0; }
  tick() { if (!this.ready || this.c.state === 'suspended') return; this.bank.idle(); this.player.ending = this.ending; this.player.tick(); }

  // ——— Lecture d'une prise
  spot(x, o) { // Position monde → panoramique et distance vus de la pilote.
    const p = this.game?.pilot; if (o.z === undefined || !p) return { pan: near(-0.9, 0.9, x / 14), dist: o.dist ?? 0 }; const dx = x - (p.x ?? 0), dz = o.z - (p.z ?? 0), yaw = p.yaw ?? 0, side = dx * Math.cos(yaw) - dz * Math.sin(yaw), dist = Math.hypot(dx, dz, (o.y ?? 0) - (p.y ?? 0)); return { pan: near(-0.92, 0.92, side / Math.max(4, dist) * 1.1), dist };
  }
  sound(key, x = 0, o = {}) {
    const t = this.c.currentTime, name = o.name ?? key, gap = o.gap ?? 0.028; if (t - (this.last.get(name) ?? -9) < gap) return null; this.last.set(name, t); const at = { key, ...this.spot(x, o), ...o };
    if (at.alert) this.alarm(at.seconds ?? 0.9); const ready = this.bank.get(key); if (ready) return this.mixer.start(ready, at);
    // Pas encore cuit : une alerte ou un tir ne peut pas attendre. On joue tout de suite un son de secours déjà prêt, et la vraie prise arrive pour la fois suivante.
    if ((at.alert || at.now) && this.bank.worker) { const spare = this.bank.get(at.alert ? 'fx:telegraph' : 'w:W001:shot:0'); if (spare) { this.bank.want(key, { first: true }); this.spared = (this.spared ?? 0) + 1; return this.mixer.start(spare, at); } }
    if (at.alert || at.now || !this.bank.worker) return this.mixer.start(this.bank.now(key), at); this.bank.want(key, { first: true, then: b => { if (this.c.currentTime - t < (o.late ?? 0.12) && (!this.dead || at.bus === 'ui')) this.mixer.start(b, at); } }); return null;
  }
  // Une alerte baisse le reste et coupe la parole.
  alarm(seconds = 0.9) { const t = this.c.currentTime; this.alertUntil = Math.max(this.alertUntil, t + seconds); if (t - (this.dipped ?? -9) > 0.15) { this.dipped = t; this.mixer.dip(); } if (this.speaking) { this.mixer.stop(this.speaking, 0.06); this.speaking = null; this.speaker.cut(t); } }
  loop(name, key, gain, o = {}) {
    let l = this.loops.get(name); const t = this.c.currentTime; if (l && l.key !== key) { this.mixer.stop(l.v, 0.5); this.loops.delete(name); l = null; } if (!l) { if (gain < 0.004) return; const b = this.bank.get(key); if (!b) { this.bank.want(key); return; } const v = this.mixer.start(b, { bus: 'ambience', loop: true, prio: 8, keep: true, gain: 0.0001, key, ...o }); if (!v) return; l = { v, key, gain: 0 }; this.loops.set(name, l); }
    if (Math.abs(l.gain - gain) > 0.004) { l.v.g.gain.setTargetAtTime(gain, t, o.fade ?? 0.5); l.gain = gain; } if (o.rate && Math.abs(o.rate - (l.rate ?? 0)) > 0.002) { l.v.src.playbackRate.setTargetAtTime(o.rate, t, 0.08); l.rate = o.rate; } l.seen = t; if (gain < 0.004) { if ((l.idle ??= t) < t - 3) { this.mixer.stop(l.v, 0.2); this.loops.delete(name); } } else l.idle = undefined;
  }

  // ——— Armes
  // o (facultatif) : l'événement « fire » lui-même. charging fait monter la charge au lieu de tirer ; secondary joue plus bas, sans toucher à l'arme en main.
  shot(weapon, x = 0, heat = 0, o = {}) {
    if (!this.ready || this.dead) return; const t = this.c.currentTime, known = isWeapon(weapon) ? weapon : 'W001', id = known === 'W060' ? OMEGA[((this.game?.day ?? 1) - 1) % OMEGA.length] : known, up = 2 ** (Math.floor(near(0, 100, heat || 0) / 20) / 12);
    if (o.charging !== undefined && o.released === undefined) { this.sound(`w:${id}:charge`, x, { bus: 'weapons', prio: 6, gap: 1.2 }); return; }
    if (o.secondary) { this.sound(`w:${id}:${loops(id) ? 'start' : 'shot:0'}`, x, { bus: 'weapons', prio: 4, gain: 0.5, late: 0.1, gap: loops(id) ? 0.4 : 0.05, name: 'secondary:' + id }); return; }
    this.weapon = known; this.shots++; if (known === 'W060' && id !== known) this.sound('w:W060:mark', x, { bus: 'weapons', prio: 5, gap: 0.6, gain: 0.7 });
    if (loops(id)) {
      // Faisceau ou flamme : allumage, boucle tenue tant que les tirs arrivent, extinction.
      const b = this.beam; if (b && b.id === id && t < b.until + 0.05) { b.until = t + 0.24; b.v.g.gain.cancelScheduledValues(t); b.v.g.gain.setTargetAtTime(b.level, t, 0.02); b.v.g.gain.setTargetAtTime(0, b.until, 0.03); b.v.src.stop(b.until + 0.3); b.v.src.playbackRate.setTargetAtTime(up, t, 0.05); clearTimeout(b.timer); b.timer = setTimeout(() => this.sound(`w:${id}:end`, x, { bus: 'weapons', prio: 6, name: 'beamEnd', gain: 0.7 }), 260); return; }
      this.sound(`w:${id}:start`, x, { bus: 'weapons', prio: 6, now: true, rate: up, gap: 0.2 }); if (this.bank.worker && !this.bank.has(`w:${id}:loop`)) { this.bank.want(`w:${id}:loop`, { first: true }); return; } const v = this.mixer.start(this.bank.now(`w:${id}:loop`), { bus: 'weapons', prio: 8, loop: true, gain: 0.0001, rate: up, pan: near(-0.6, 0.6, x / 18) }); if (!v) return; v.g.gain.setTargetAtTime(0.8, t, 0.03); v.g.gain.setTargetAtTime(0, t + 0.24, 0.03); v.src.stop(t + 0.55); this.beam = { id, v, level: 0.8, until: t + 0.24 }; return;
    }
    const variant = this.shots % 3; this.sound(`w:${id}:shot:${this.bank.has(`w:${id}:shot:${variant}`) ? variant : 0}`, x, { bus: 'weapons', prio: 6, now: true, rate: up * (0.985 + Math.random() * 0.03), gain: 0.92 + Math.random() * 0.12, name: 'shot', gap: 0.022, pan: near(-0.6, 0.6, x / 18) });
    if (id === 'W013' && this.shots % 15 === 0) this.sound('el:electric:hit', x, { bus: 'weapons', prio: 6 });
    if (spins(id)) { const s = this.spin; if (s && s.id === id && t < s.until + 0.1) { s.until = t + 0.3; s.v.g.gain.cancelScheduledValues(t); s.v.g.gain.setTargetAtTime(0.6, t, 0.1); s.v.g.gain.setTargetAtTime(0, s.until, 0.05); s.v.src.stop(s.until + 0.4); clearTimeout(s.timer); s.timer = setTimeout(() => this.sound(`w:${id}:stop`, 0, { bus: 'weapons', prio: 5, gain: 0.7 }), 320); } else if (this.bank.has(`w:${id}:spin`)) { const v = this.mixer.start(this.bank.get(`w:${id}:spin`), { bus: 'weapons', prio: 7, loop: true, gain: 0.0001 }); if (v) { v.g.gain.setTargetAtTime(0.6, t, 0.12); v.src.stop(t + 0.7); this.spin = { id, v, until: t + 0.3 }; } } }
  }
  arm(id) { if (!id || this.armed === id || !isWeapon(id)) return; this.armed = id; const f = familyOf(id); if (id === 'W060') for (const k of OMEGA) this.bank.want(`w:${k}:${loops(k) ? 'loop' : 'shot:0'}`); if (id === 'W053') this.bank.want('w:W053:charge'); for (const k of loops(id) ? ['start', 'loop', 'end'] : ['shot:0', 'shot:1', 'shot:2']) this.bank.want(`w:${id}:${k}`, { first: true }); if (spins(id)) { this.bank.want(`w:${id}:spin`); this.bank.want(`w:${id}:stop`); } for (const a of HANDLING) this.bank.want(`h:${a}:${f}`); }

  // ——— Événements nommés. options : { z, y, dist, hero, perfect, element, gain, rate, foe }
  play(name, x = 0, options = {}) {
    if (!this.ready) return null; if (typeof name !== 'string' || !name) return null; if (typeof x !== 'number' || Number.isNaN(x)) x = 0; if (name.startsWith('bossSound:')) name = name.slice(10); let n = SAME[name] ?? name; const o = { ...options }, boss = this.bossId; if (/^boss:B001/.test(n) && n !== name && boss) n = n.replace('B001', boss); if (this.dead && !UI.has(n)) return null;
    const [kind, id, act = '', extra] = n.split(':'), family = familyOf(this.game?.weapon ?? this.armed ?? this.weapon) ?? 'Mitrailleuses';
    if (kind === 'music') { this.music(id || null); return null; }
    if (kind === 'foe') { const z = bible.infected[id] ? id : 'Z001', a = ['signal', 'act', 'death', 'pulse'].includes(act) ? act : act === 'hurt' ? 'death' : /warn|tell|wind|charge|prep|cast/.test(act) ? 'signal' : /attack|strike|hit|fire|jump|burst|explo|spit|summon/.test(act) ? 'act' : 'approach', alert = a === 'signal'; return this.sound(`foe:${z}:${a}${a === 'approach' || a === 'death' ? ':' + Math.floor(Math.random() * 2) : ''}`, x, { bus: 'foes', prio: a === 'act' ? 5 : a === 'death' ? 3 : 2, alert, seconds: 0.8, gap: alert ? 0.25 : 0.06, late: 0.3, name: `foe:${z}:${a}`, ...o }); }
    if (kind === 'boss') { const b = bible.bosses[id] ? id : /^Z\d+/.test(id) ? null : 'B001'; if (!b) { const i = intent(act || 'roar'); return this.play(`foe:${id.slice(0, 4)}:${i === 'death' ? 'death' : i === 'idle' ? 'pulse' : 'signal'}`, x, o); } const calm = ['idle', 'open', 'death'].includes(intent(act || 'roar')); return this.sound(`boss:${b}:${act || 'roar'}`, x, { bus: 'foes', alert: !calm, prio: 7, late: 0.4, seconds: 1.1, gap: 0.2, ...o }); }
    if (kind === 'super' || /^SW\d+/.test(kind)) { const s = bible.supers[id ?? kind] ? id ?? kind : 'SW01'; this.hush(...(SUPER_HUSH[s] ?? [])); if (s === 'SW09') this.breath = this.c.currentTime + 12; return this.sound(`super:${s}`, 0, { bus: 'ui', prio: 9, gap: 0.5, ...o, out: this.mixer.master, late: 1 }); }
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

  // ——— Voix
  voice(hero, kind = 'effort', options = {}) { if (!this.ready || this.dead) return null; const id = heroId(hero), n = /^talk/.test(kind) ? 0 : Math.floor(Math.random() * 2); return this.sound(`voc:${id}:${kind}:${n}`, 0, { bus: 'voice', prio: 5, gap: 0.12, late: 0.25, ...options }); }
  // Dit une réplique : rend { hero, name, text, seconds, situation } à sous-titrer, ou null si l'instant ne s'y prête pas.
  say(hero, situation) {
    if (!this.ready) return this.speaker.say(hero, situation); if (this.dead) return null; const line = this.speaker.say(hero, situation, this.c.currentTime, this.alertUntil); if (!line) return null; const key = `voc:${line.hero}:talk${near(2, 12, Math.round(syllables(line.text)))}`, go = b => { if (this.c.currentTime < this.alertUntil || this.dead) return; this.speaking = this.mixer.start(b, { bus: 'voice', prio: 6, key }); }, b = this.bank.get(key); if (b) go(b); else if (this.bank.worker) this.bank.want(key, { first: true, then: go }); else go(this.bank.now(key)); return line;
  }

  // Réplique d'un boss (événement bossVoice). Omega parle avec le timbre d'Aurora, doublé une octave plus bas ; les autres avec leur gorge.
  bossSay(id, n = 0) {
    const line = bossLine(id, n); if (!line || !this.ready || this.dead) return line; const t = this.c.currentTime; if (t < this.alertUntil) return line; const omega = id === 'B030', k = near(2, 12, Math.round(syllables(line.text)));
    if (omega) { const key = `voc:H020:talk${k}`; for (const [rate, gain, pan] of [[1, 0.9, 0], [0.5, 0.6, -0.3], [0.94, 0.35, 0.3]]) this.sound(key, 0, { bus: 'voice', prio: 7, late: 0.6, rate, gain, pan, name: 'omega' + rate }); } else this.sound(`boss:${id}:idle`, 0, { bus: 'voice', prio: 7, late: 0.6, gain: 1.4, name: 'bossSay' }); return line;
  }
  // Last Hope : une pilote à la radio (événement radio).
  radioSay(hero) { const id = heroId(hero), text = LAST_HOPE_LINES[id], line = { hero: id, name: bible.heroes[id].name, text, seconds: spoken(text) }; if (this.ready && !this.dead) { this.sound('fx:type', 0, { bus: 'voice', prio: 6, late: 0.3, name: 'radio' }); if (this.c.currentTime >= this.alertUntil) this.sound(`voc:${id}:talk${near(2, 12, Math.round(syllables(text)))}`, 0, { bus: 'voice', prio: 7, late: 0.6 }); } return line; }

  // ——— Événements de la simulation, passés tels quels : sound.event(e). Rend une réplique à sous-titrer, ou null. À employer à la place des play() de events.js, pas en plus.
  event(e) {
    const f = e.foe, x = e.x ?? f?.x ?? e.gen?.x ?? e.p?.x ?? 0, z = e.z ?? f?.z ?? e.gen?.z, at = z === undefined ? {} : { z }, id = f?.id, play = (n, o) => { this.play(n, x, { ...at, ...o }); return null; };
    switch (e.type) {
      case 'fire': this.shot(e.weapon, (this.game?.pilot?.x ?? 0) * 0.4, this.game?.gun?.heat, e); return null;
      case 'secondaryFire': this.shot(e.weapon, x, 0, { secondary: true }); return null;
      case 'hit': return play(e.zone === 'plate' || (f?.boss && !f.open) ? 'plate' : e.zone === 'head' ? 'head' : 'flesh');
      case 'death': if (e.silent) return null; play('death', { gain: 0.7 }); return play(f?.boss ? `boss:${id}:death` : `foe:${id}:death`);
      case 'warn': return play(`foe:${e.kind}:signal`);
      case 'foeSignal': return play(`foe:${id}:signal`, { seconds: e.seconds });
      case 'foeAct': return play(`foe:${id}:act`);
      case 'boss': return play(`boss:${id ?? this.bossId}:roar`);
      case 'bossState': return play(`boss:${id ?? this.bossId}:${e.state}`);
      case 'bossStage': case 'bossEnrage': return play(`boss:${id ?? this.bossId}:stage`);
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
      case 'spawn': case 'shop': case 'map': case 'bossVoiceEnd': case 'zoneEnd': case 'telegraphEnd': return null;
      default: return fxSpec(e.type) || SAME[e.type] || HANDLING.has(e.type) ? play(e.type) : null;
    }
  }

  // ——— Musique, silence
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
  place(id) { const p = PLACES[id] ? id : id === undefined ? this.placed : 'M001'; if (!p || p === this.placed) return; this.placed = p; const key = `ir:${p}:${this.c.sampleRate}:${this.mixer.quality ? 0 : 1}`, set = b => { if (this.placed === p) this.mixer.place(b, PLACES[p].room[4]); }; if (this.bank.worker) this.bank.want(key, { first: true, then: set }); else set(this.bank.now(key)); this.bank.want('bed:' + p); PLACES[p].on.forEach((_, i) => this.bank.want(`ev:${p}:${i}`)); this.due = PLACES[p].on.map(e => this.c.currentTime + e[1] * Math.random() + 1); }

  // ——— À chaque image
  update({ rain = 0, wind = 0, foes = 0, level = 0, playing = true, mode = 'fight', map, boss, heat = 0, game, room, weather, quality } = {}) {
    if (!this.ready) return; const c = this.c, t = c.currentTime, m = this.mixer, dt = Math.min(0.2, t - (this.before ?? t)); this.before = t; this.game = game; this.bossId = boss && (bible.bosses[boss] || boss === 'Z076P') ? boss : null; if (quality !== undefined) this.setQuality(quality);
    const elysium = /elysium|hub|qg|room|minigame/i.test(mode) || /^Q\d\d$/.test(room ?? ''), fight = mode === 'fight' && !!game, place = elysium ? 'ELY' : map ?? 'M001'; this.place(place); if (game) this.arm(game.weapon);
    // Réseau : s'il s'éteint, le silence.
    const gens = game?.gens ?? [], lit = gens.some(g => g.hp > 0); if (this.dead && (!/fight|end/.test(mode) || (lit && game !== this.lost))) this.revive(); if (fight && this.wasLit && gens.length && !lit) { this.lost = game; this.blackout(game.phase === 'defeat' || !['boss', 'judgment'].includes(game.phase)); } this.wasLit = fight && lit;
    const h = this.hushed && t >= this.hushed.from && t < this.hushed.until ? this.hushed.level : 1; if (this.hushed && t > this.hushed.until) this.hushed = null; const level_ = this.dead ? 0 : playing ? h : 0.4 * h; if (level_ !== this.loud) { m.world.gain.setTargetAtTime(level_, t, level_ === 0 ? 0.01 : 0.12); this.loud = level_; }
    const muffled = !playing; if (muffled !== this.muffled) { this.muffled = muffled; m.tone.frequency.setTargetAtTime(muffled ? 520 : 19000, t, 0.12); }
    this.loop('breath', 'bed:breath', t < (this.breath ?? 0) ? 0.9 : 0, { bus: 'voice', out: m.master, fade: 0.3 });

    // Lieu et météo. La neige et le brouillard étouffent l'air ; la pluie prend le timbre de ce qu'elle frappe.
    const sky = weather ?? game?.weather, air = INDOOR[place] ?? 1, [special, amount] = WEATHER[sky] ?? []; this.loop('bed', 'bed:' + place, 1, { fade: 1.5 }); const surface = PLACES[place].rain, wet = elysium ? 0 : near(0, 1.2, rain); this.loop('rain', `bed:${sky === 'MET05' ? 'storm' : 'rain'}:${surface}`, surface === 'none' ? wet * 0.3 : wet, { fade: 0.8 });
    this.loop('wind', 'bed:wind', elysium ? 0 : near(0, 1.3, 0.12 + wind * 0.55) * (0.25 + air * 0.75) * (special === 'blizzard' || special === 'sand' ? 0.3 : 1), { fade: 0.9, rate: 0.92 + near(0, 1, wind) * 0.22 }); this.loop('weather', `bed:${special ?? this.special ?? 'snow'}`, special && !elysium ? amount * (0.3 + air * 0.7) : 0, { fade: 2 }); if (special) this.special = special;
    const hushAir = special === 'snow' ? 3200 : special === 'fog' ? 4200 : special === 'blizzard' ? 5200 : 18000; if (hushAir !== this.hushAir) { this.hushAir = hushAir; m.air.frequency.setTargetAtTime(hushAir, t, 1.5); m.damp.frequency.setTargetAtTime(Math.min(9000, hushAir), t, 1.5); }
    if (playing && !this.dead) PLACES[place].on.forEach(([, a, b], i) => { if (t < this.due[i]) return; this.due[i] = t + a + Math.random() * (b - a); this.sound(`ev:${place}:${i}`, (Math.random() - 0.5) * 22, { bus: 'ambience', prio: 0, gain: 0.6 + Math.random() * 0.5, rate: 0.94 + Math.random() * 0.12, late: 2, dist: 6 + Math.random() * 14 }); });

    // Horde : un fond qui grossit, des cris pris parmi ceux qui sont vraiment là, et le rappel périodique de ceux qu'on doit entendre venir.
    const live = fight && !this.dead, crowd = live ? foes : 0; this.loop('horde', 'bed:horde', near(0, 0.9, crowd * 0.035), { bus: 'foes' }); this.loop('hordeFar', 'bed:hordeFar', live && playing ? 0.35 : 0, { bus: 'foes', fade: 1.5 });
    if (live && playing && game.foes?.length) {
      const list = game.foes; if (Math.random() < dt * Math.min(2.6, 0.35 + list.length * 0.12)) { const f = list[Math.floor(Math.random() * list.length)]; if (!f.boss && !f.hidden) this.play(`foe:${f.id}:approach`, f.x, { z: f.z, gain: 0.8 }); }
      const seen = new Map(); for (const f of list) if (PULSE[f.id] && f.hp > 0) { const d = this.spot(f.x, { z: f.z ?? -20 }).dist, best = seen.get(f.id); if (!best || d < best.d) seen.set(f.id, { f, d }); }
      for (const [id, { f, d }] of seen) { const [, far, close] = PULSE[id], next = this.pulses.get(id) ?? 0; if (t < next) continue; this.pulses.set(id, t + close + (far - close) * near(0, 1, d / 30)); this.sound(`foe:${id}:pulse`, f.x, { bus: 'foes', prio: 5, z: f.z ?? -20, out: id === 'Z076' ? m.alert : undefined, late: 0.3, gain: near(0.35, 1, 1.25 - d / 40) }); }
    }
    // Générateurs : ils ronronnent, halètent sous la moitié, hachent sous le quart. En basse qualité, seuls les trois plus faibles.
    const hum = live ? [...gens].filter(g => g.hp > 0 && !(g.off > 0)).sort((a, b) => a.hp / (a.max ?? 100) - b.hp / (b.max ?? 100)).slice(0, m.quality ? 8 : 3) : [], names = new Set(); for (const g of hum) { const k = g.hp / (g.max ?? g.maxHp ?? 100), state = k < 0.25 ? 'critical' : k < 0.5 ? 'half' : 'ok', name = 'gen' + (g.slot ?? g.id ?? gens.indexOf(g)), s = this.spot(g.x ?? 0, { z: g.z ?? -9 }); names.add(name); this.loop(name, `gen:${bible.generators[g.id] ? g.id : 'GEN01'}:${state}`, (state === 'critical' ? 0.9 : 0.5) / (1 + s.dist / 14), { pan: s.pan, fade: 0.25 }); }
    for (const name of [...this.loops.keys()]) if (name.startsWith('gen') && !names.has(name)) { this.mixer.stop(this.loops.get(name).v, 0.4); this.loops.delete(name); }

    // Musique : le lieu choisit le morceau, la pression ouvre les couches.
    if (!this.dead) {
      const combo = game?.combo ?? 0, weak = gens.some(g => g.hp > 0 && g.hp < (g.max ?? 100) * 0.25); this.player.pressure = !fight ? 2 : near(1, 5, 1 + level + (combo >= 50 ? 1 : 0) + (combo >= 100 ? 1 : 0) + (game.phase === 'boss' ? 1 : 0) + (weak ? 1 : 0) - (game.phase === 'judgment' ? 3 : 0));
      const auto = fight ? game.phase === 'boss' && boss ? BOSS_THEME[boss] ?? (boss === 'Z076P' ? 'B13' : 'B08') : TRACKS[map] ? map : 'M001' : elysium ? trackFor(room) ?? 'E01' : mode === 'end' ? (game?.phase === 'victory' ? 'N05' : null) : trackFor(mode) ?? 'N01'; if (!this.player.rhythm) this.player.set(this.forced ?? auto);
      if (fight && game.phase === 'combat' && game.day >= (game.lastDay ?? 10) - 1 && !this.primed) { this.primed = true; const b = Object.values(bible.bosses).find(o => o.arena === map)?.id; if (b) { for (const s of ['roar', 'signal', 'open', 'stage', 'death']) this.bank.want(`boss:${b}:${s}`); this.player.load(BOSS_THEME[b]); } } if (!fight || game.day < 2) this.primed = false;
    }
    if (live) for (const f of game.foes ?? []) if (!this.met.has(f)) { if (f.boss) { for (const s of ['roar', 'signal', 'open', 'stage', 'death']) this.bank.want(`boss:${f.id}:${s}`); } else for (const a of ['signal', 'approach:0', 'death:0', 'act', 'approach:1', 'death:1', ...(PULSE[f.id] ? ['pulse'] : [])]) this.bank.want(`foe:${f.id}:${a}`); this.met.add(f); }
    this.tick();
  }
  // Pour les outils : combien de voix, combien de sons cuits.
  stats() { const m = this.mixer; return { voices: m.voices.size, peak: m.peak, started: m.started, dropped: m.dropped, stolen: m.stolen, loops: this.loops.size, cooked: this.bank.cooked, spared: this.spared ?? 0, bytes: this.bank.bytes, slowest: this.bank.worst, music: this.player.deck?.tr.id ?? null, unknown: [...(this.unknown ?? [])] }; }
}
