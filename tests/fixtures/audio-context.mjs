// Faux contexte audio à horloge manuelle, partagé par les essais du moteur sonore.
export function fake() {
  const live = new Set(); let id = 0; const c = { currentTime: 0, sampleRate: 44100, state: 'running', live, playing: new Set() };
  const param = v => { const p = { value: v, target: v, log: [] }; p.setTargetAtTime = (x, t) => { p.target = x; p.log.push([t, x]); }; p.cancelScheduledValues = () => {}; p.setValueAtTime = (x, t) => p.setTargetAtTime(x, t); return p; };
  const node = (extra = {}) => { const n = { id: id++, out: new Set(), connect(to) { n.out.add(to); live.add(n); return to; }, disconnect(to) { if (to) { n.out.delete(to); return; } n.out.clear(); live.delete(n); }, ...extra }; return n; };
  c.destination = node(); c.createGain = () => node({ gain: param(1) }); c.createStereoPanner = () => node({ pan: param(0) }); c.createConvolver = () => node({}); c.createBiquadFilter = () => node({ frequency: param(350), Q: param(1), gain: param(0) }); c.createPanner = () => node({ positionX: param(0), positionY: param(0), positionZ: param(0) }); c.createDynamicsCompressor = () => node({ threshold: param(0), knee: param(0), ratio: param(1), attack: param(0), release: param(0) });
  c.createBuffer = (channels, length, rate) => ({ length, duration: length / rate, numberOfChannels: channels, copyToChannel() {} });
  c.createBufferSource = () => { const s = node({ playbackRate: param(1), start(t) { s.end = s.loop ? Infinity : Math.max(t, c.currentTime) + s.buffer.duration / s.playbackRate.value; c.playing.add(s); }, stop(t = c.currentTime) { s.end = Math.min(s.loop ? Infinity : s.end, t); if (s.loop) s.end = t; } }); return s; };
  c.advance = dt => { c.currentTime += dt; for (const s of [...c.playing]) if (s.end <= c.currentTime) { c.playing.delete(s); s.onended?.(); } }; c.close = () => {}; return c;
}
