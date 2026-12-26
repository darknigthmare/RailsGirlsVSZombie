// Table de mixage : sept bus, baisse automatique sous une alerte, réverbération du lieu, compression, et un nombre de voix borné.
export const BUSES = ['music', 'weapons', 'foes', 'voice', 'ambience', 'ui'];
const NIGHT_TRIM = 0.85; // le compresseur remonte de lui-même ce qu'il écrase : la mêlée perd environ 6 dB, un bruit lointain presque rien
const SEND = { music: 0.12, weapons: 0.5, foes: 0.55, voice: 0.16, ambience: 0.3, ui: 0.02 };

export class Mixer {
  constructor(context, bank, quality = 1) {
    const c = this.c = context, G = (v = 1) => { const g = c.createGain(); g.gain.value = v; return g; }; this.bank = bank; this.voices = new Set(); this.started = 0; this.dropped = 0; this.stolen = 0; this.peak = 0;
    // Sortie : compresseur de mixage, puis limiteur ; « cut » est l'interrupteur du silence total.
    const comp = this.comp = c.createDynamicsCompressor(), lim = this.lim = c.createDynamicsCompressor(); Object.entries({ threshold: -18, knee: 12, ratio: 3.5, attack: 0.006, release: 0.16 }).forEach(([k, v]) => { comp[k].value = v; }); Object.entries({ threshold: -5, knee: 0, ratio: 20, attack: 0.001, release: 0.07 }).forEach(([k, v]) => { lim[k].value = v; });
    this.cut = G(); this.master = G(); this.world = G(); this.trim = G(0.9); this.flat = G(); this.bass = c.createBiquadFilter(); this.bass.type = 'lowshelf'; this.bass.frequency.value = 140; this.bass.gain && (this.bass.gain.value = 0); this.master.connect(this.bass).connect(comp).connect(lim).connect(this.trim).connect(this.flat).connect(this.cut).connect(c.destination); this.world.connect(this.master);
    this.bus = Object.fromEntries(BUSES.map(b => [b, G()])); this.alert = G(); this.duck = { music: G(), weapons: G() }; this.air = c.createBiquadFilter(); this.air.type = 'lowpass'; this.air.frequency.value = 18000; this.air.Q.value = 0.5; this.tone = c.createBiquadFilter(); this.tone.type = 'lowpass'; this.tone.frequency.value = 19000; this.tone.Q.value = 0.5;
    this.bus.music.connect(this.tone).connect(this.duck.music).connect(this.world); this.bus.weapons.connect(this.duck.weapons).connect(this.world); this.bus.foes.connect(this.world); this.bus.ambience.connect(this.air).connect(this.world); this.front = c.createBiquadFilter(); this.front.type = 'lowpass'; this.front.frequency.value = 700; this.front.connect(this.bus.ambience); this.bus.voice.connect(this.master); this.bus.ui.connect(this.master); this.alert.connect(this.master);
    // Réverbération : deux salles pour passer d'une carte à l'autre en fondu.
    this.send = G(); this.far = G(0.8); this.far.connect(this.send); this.damp = c.createBiquadFilter(); this.damp.type = 'lowpass'; this.damp.frequency.value = 9000; this.send.connect(this.damp); this.rooms = [0, 1].map(() => { const r = c.createConvolver(), g = G(0); r.normalize = false; this.damp.connect(r); r.connect(g).connect(this.world); return { r, g }; }); this.room = 0;
    for (const b of BUSES) { const s = G(SEND[b]); (b === 'music' ? this.duck.music : b === 'weapons' ? this.duck.weapons : this.bus[b]).connect(s).connect(this.send); } const s = G(0.35); this.alert.connect(s).connect(this.send);
    this.setQuality(quality);
  }
  setQuality(q) { this.quality = q; this.max = q ? 64 : 32; this.musicMax = q ? 24 : 12; }
  volume(v) { const t = this.c.currentTime, set = (p, x) => p.setTargetAtTime(Math.max(0, x), t, 0.02), s = v.sfx ?? 1; set(this.master.gain, v.master); set(this.bus.music.gain, v.music * 0.75); set(this.bus.weapons.gain, v.weapons * s * 0.8); set(this.bus.foes.gain, v.foes * s); set(this.alert.gain, Math.max(v.foes, 0.35) * s * 1.15); set(this.bus.voice.gain, v.voice); set(this.bus.ambience.gain, v.ambience * s); set(this.bus.ui.gain, v.ui * s); }
  // Confort. night : l'écart entre le plus fort et le plus faible se resserre, les basses reculent. mono : les deux oreilles reçoivent la même chose, sans perdre la distance.
  comfort({ mono = false, night = false } = {}) {
    const f = this.flat; if (this.mono !== !!mono) { this.mono = !!mono; f.channelCount = mono ? 1 : 2; f.channelCountMode = mono ? 'explicit' : 'max'; } if (this.night === !!night) return; this.night = !!night;
    const t = this.c.currentTime, set = (p, v) => p?.setTargetAtTime(v, t, 0.05); set(this.comp.threshold, night ? -38 : -18); set(this.comp.ratio, night ? 9 : 3.5); set(this.comp.knee, night ? 8 : 12); set(this.bass.gain, night ? -9 : 0); set(this.trim.gain, night ? NIGHT_TRIM : 0.9);
  }
  place(buffer, wet) { const old = this.rooms[this.room], next = this.rooms[this.room = 1 - this.room], t = this.c.currentTime; next.r.buffer = buffer; next.g.gain.setTargetAtTime(wet * 2.4, t, 0.3); old.g.gain.setTargetAtTime(0, t, 0.3); }
  // Alerte : musique −6 dB, armes −3 dB, pendant 0,4 s.
  dip() { const t = this.c.currentTime; for (const [k, v] of [['music', 0.501], ['weapons', 0.708]]) { const g = this.duck[k].gain; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, 0.012); g.setTargetAtTime(1, t + 0.4, 0.12); } }

  // Fait de la place : la voix la moins importante, puis la plus ancienne. Une alerte ou une boucle ne cède jamais.
  room_(prio, music) {
    let n = 0; if (music) { let weak = null; for (const v of this.voices) if (v.bus === 'music') { n++; if (!weak || v.prio < weak.prio || (v.prio === weak.prio && v.born < weak.born)) weak = v; } if (n >= this.musicMax) { if (weak.prio >= prio) return false; this.stop(weak, 0.03); this.voices.delete(weak); this.stolen++; } } if (this.voices.size < this.max) return true;
    let low = null; for (const v of this.voices) if (!v.keep && !v.alert && (!low || v.prio < low.prio || (v.prio === low.prio && v.born < low.born))) low = v; if (!low || low.prio > prio) return prio >= 9; this.stop(low, 0.012); this.voices.delete(low); low.gone = true; this.stolen++; return true;
  }
  // o : { bus, gain, rate, pan, dist, wall, at, loop, prio, alert, out, long } ; wall (0 à 1) : part retenue par un mur, jamais appliquée à une alerte.
  start(buffer, o = {}) {
    if (!buffer) return null; const c = this.c, prio = o.alert ? 9 : o.prio ?? 3, t = Math.max(c.currentTime, o.at ?? 0); if (!this.room_(prio, o.bus === 'music')) { this.dropped++; return null; }
    const src = c.createBufferSource(), g = c.createGain(), nodes = [src, g]; src.buffer = buffer; src.playbackRate.value = o.rate ?? 1; const dist = o.dist ?? 0, near = o.alert ? 1 / (1 + dist / 70) : 1 / (1 + dist / 20); const wall = o.alert ? 0 : o.wall ?? 0; g.gain.value = (o.gain ?? 1) * near * (1 - 0.45 * wall); let last = src;
    if ((dist > 10 || wall > 0) && !o.alert) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.max(600, Math.max(1400, 17000 * Math.exp(-dist / 24)) * (1 - 0.86 * wall)); f.Q.value = 0.4; last.connect(f); last = f; nodes.push(f); } last.connect(g); last = g;
    if (o.pan) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.92, Math.min(0.92, o.pan)); last.connect(p); last = p; nodes.push(p); }
    last.connect(o.out ?? (o.alert ? this.alert : this.bus[o.bus ?? 'foes'])); if (dist > 8) last.connect(this.far);
    const v = { src, g, nodes, bus: o.bus, prio, alert: !!o.alert, keep: !!o.keep, born: this.started++, end: o.loop ? Infinity : t + (o.long ?? buffer.duration / (o.rate ?? 1)), key: o.key }; if (o.loop) src.loop = true;
    this.voices.add(v); this.peak = Math.max(this.peak, this.voices.size); src.onended = () => this.free(v); if (o.loop) src.start(t, Math.random() * buffer.duration); else src.start(t);
    if (o.long && o.long < buffer.duration / (o.rate ?? 1)) { g.gain.setTargetAtTime(0, t + o.long, o.release ?? 0.05); src.stop(t + o.long + (o.release ?? 0.05) * 6); v.end = t + o.long + (o.release ?? 0.05) * 6; } return v;
  }
  free(v) { this.voices.delete(v); if (v.freed) return; v.freed = true; for (const n of v.nodes) n.disconnect(); v.src.onended = null; }
  stop(v, fade = 0.05) { if (!v || v.freed) return; const t = this.c.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, fade / 3); try { v.src.stop(t + fade); } catch { this.free(v); } }
}
