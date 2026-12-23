// Entrées en scène, pendant l'état « enter » : le corps tombe du ciel, sort de terre, s'assemble… La simulation avance déjà vers sa place : seul le dessin bouge.
// Chaque entrée reçoit l'acteur e, l'avancement k (0 à 1), dt, t et le boss f ; elle finit toujours sur la pose normale. g : geste imposé.
import { clamp, ease, mix } from './actor.js';

const once = (e, key, on, run) => { if (on && !e.cue[key]) { e.cue[key] = true; run(); } };
const side = (e, x, z) => { const S = Math.sin(e.foe.heading), K = Math.cos(e.foe.heading); return [e.foe.x + x * K + z * S, e.foe.z - x * S + z * K]; };
const quake = (e, f, r, c = [0.9, 0.75, 0.6]) => { e.fx?.ring?.(f.x, f.z, r, c, 0.8, 0.8); e.fx?.dust?.(f.x, f.z, 26, r * 0.22); if (e.sag) e.sag[1] = -0.5; };
// Chute : de h mètres jusqu'à l'instant hit, puis onde de choc.
const fall = (e, k, h, hit, r) => { const q = clamp(k / hit); e.lift = h * (1 - q * q); once(e, 'hit', k >= hit, () => quake(e, e.foe, r)); };
// Sortie de terre ou d'eau.
const rise = (e, k, dt, deep, end, wet) => { const q = ease(clamp(k / end)), f = e.foe; e.lift = -deep * (1 - q); if (q < 1 && e.every(dt, 22)) { const [x, z] = side(e, (Math.random() - 0.5) * f.r * 2.4, (Math.random() - 0.5) * f.r * 2); wet ? e.fx?.splash?.({ x, y: 0.2, z }) : e.fx?.dust?.(x, z, 4, 1.1); } };
const roarAt = v => k => (k > v ? 'roar' : null);

export const ENTRANCES = {
  B001: { g: k => (k < 0.7 ? 'drag' : 'roar'), run(e, k, dt) { if (k < 0.7 && e.b.weapon && e.every(dt, 26)) { const w = e.world('weapon'); e.fx?.sparks?.(w.x, 0.06, w.z, 4, 4); } } },
  B002: { g: k => (k < 0.62 ? 'charge' : k < 0.8 ? 'slam' : 'roar'), run(e, k) { once(e, 'hit', k > 0.66, () => { const [x, z] = side(e, 0, 1.4); quake(e, { x, z }, 6); e.fx?.sparks?.(x, 0.2, z, 24, 7); }); } },
  B003: { g: k => (k < 0.42 ? 'raise' : k < 0.66 ? 'slam' : 'roar'), run(e, k) { fall(e, k, 13, 0.42, 6); } },
  B004: { g: k => (k > 0.55 ? 'cast' : null), run(e, k, dt, t, f) { for (let i = 0; i < 4; i++) once(e, i, k > 0.35 + i * 0.14, () => { const [x, z] = side(e, [-7, 6, -4, 8][i], -6 - i); e.fx?.explosion?.(x, 0.5, z, 0.7); }); } },
  // Il titube comme un blessé, puis tout son corps se convulse.
  B005: { g: k => (k > 0.8 ? 'roar' : 'stagger'), run(e, k, dt, t) { if (k > 0.6) { e.tilt = Math.sin(t * 47) * 0.05 * Math.sin((k - 0.6) * 7.8); once(e, 'tear', k > 0.8, () => { const w = e.world('chest'); e.fx?.splash?.(w); }); } } },
  B006: { g: k => (k < 0.7 ? 'charge' : 'roar'), run(e, k, dt, t, f) { once(e, 'wall', k > 0.08, () => { for (let i = 0; i < 6; i++) { const [x, z] = side(e, (i - 2.5) * 1.2, 1); e.fx?.dust?.(x, z, 12, 2.4); } e.fx?.explosion?.(f.x, 2, f.z, 0.9); }); once(e, 'stop', k > 0.72, () => quake(e, f, 9)); } },
  B007: { g: roarAt(0.6), run(e, k, dt) { rise(e, k, dt, 4.6, 0.6); once(e, 'cry', k > 0.6, () => quake(e, e.foe, 8, [0.7, 1, 0.5])); } },
  // Quatre masses arrivent l'une après l'autre et le corps gonfle à chaque fois.
  B008: { g: roarAt(0.78), run(e, k, dt, t, f) { let s = 0.42; for (let i = 0; i < 4; i++) { const a = 0.14 + i * 0.16, q = clamp((k - a) / 0.12); s += 0.145 * ease(q) + (q > 0 && q < 1 ? 0.12 * Math.sin(q * 3.1416) : 0); once(e, i, k > a, () => { const [x, z] = side(e, [-1.6, 1.6, -1, 1][i], [0, 0, 1, 1][i]); e.fx?.splash?.({ x, y: 0.8, z }); e.fx?.dust?.(x, z, 8, 0.9); }); } e.grow = [s, s]; } },
  // Pris dans la glace, il avance d'un bloc ; elle éclate.
  B009: { g: k => (k > 0.6 ? 'roar' : 'idle'), run(e, k, dt, t, f) { e.uni.uState.value.x = k < 0.6 ? 1 : Math.max(0, 1 - (k - 0.6) * 6); once(e, 'ice', k > 0.6, () => { for (let i = 1; i < 6; i++) e.fx?.ice?.({ x: f.x, y: i * f.h / 6, z: f.z }, 14); e.fx?.ring?.(f.x, f.z, 5, [0.6, 1.4, 2], 0.6); }); } },
  B010: { g: roarAt(0.66), run(e, k, dt) { rise(e, k, dt, 6, 0.62); once(e, 'up', k > 0.62, () => quake(e, e.foe, 12)); } },
  B011: { g: k => (k > 0.3 && k < 0.62 ? 'slam' : k > 0.76 ? 'roar' : null), run(e, k) { const q = clamp((k - 0.3) / 0.32); e.lift = Math.sin(q * 3.1416) * 2.6; once(e, 'land', k > 0.62, () => quake(e, e.foe, 5, [1.4, 0.7, 0.3])); } },
  // Une masse dans la brume, deux yeux, puis la bête se dresse.
  B012: { g: k => (k > 0.62 ? 'rear' : null), run(e, k, dt, t, f) { e.cloak = 1 - ease(clamp((k - 0.15) / 0.5)); e.uni.uFx.value.w = e.cloak * 0.85; if (k < 0.8 && e.every(dt, 26)) { const [x, z] = side(e, (Math.random() - 0.5) * 5, 1 + Math.random() * 2); e.fx?.smoke?.(x, 0.5 + Math.random(), z, 0.35, 1.8, 0.16); } } },
  B013: { g: k => (k < 0.74 ? 'fly' : 'roar'), run(e, k, dt, t, f) { const q = ease(clamp(k / 0.74)); e.lift = 17 * (1 - q); e.turn = (1 - q) * 5.5; if (k < 0.74 && e.every(dt, 20)) e.fx?.smoke?.(f.x, f.y + e.lift + 1, f.z, 0.4, 0.7, 0.01); once(e, 'land', k > 0.74, () => quake(e, f, 6, [0.8, 0.8, 1])); } },
  B014: { g: k => (k < 0.62 ? null : 'roar'), run(e, k, dt) { rise(e, k < 0.5 ? k * 0.3 : (k - 0.4) * 2.2, dt, 1.9, 0.5, true); once(e, 'jaw', k > 0.6, () => { for (let i = 0; i < 8; i++) { const [x, z] = side(e, Math.sin(i) * 1.6, 1 + Math.cos(i) * 1.6); e.fx?.splash?.({ x, y: 0.4, z }); } }); } },
  // Elle descend tête la première le long de son fil.
  B015: { g: roarAt(0.74), run(e, k) { const q = ease(clamp(k / 0.6)); e.lift = 12 * (1 - q); e.tip = (1 - ease(clamp((k - 0.25) / 0.35))) * 1.3; once(e, 'land', k > 0.6, () => quake(e, e.foe, 6)); } },
  B016: { g: k => (k > 0.7 ? 'raise' : null), run(e, k, dt) { rise(e, k, dt, 5.4, 0.7); } },
  B017: { g: k => (k > 0.66 ? 'raise' : null), run(e, k, dt, t) { const q = ease(clamp(k / 0.7)); e.lift = 9 * (1 - q); e.turn = Math.sin(k * 6) * 0.5 * (1 - q); once(e, 'land', k > 0.7, () => quake(e, e.foe, 4)); } },
  B018: { run(e, k, dt, t, f) { const n = 5, i = Math.floor(k * n), q = k * n - i, s = Math.min(1, 0.12 + (i + ease(clamp(q * 3))) / n * 0.9) + 0.08 * Math.sin(Math.min(1, q * 2) * 3.1416) * (1 - k); e.grow = [s, s]; once(e, i, k < 0.99, () => { e.fx?.ring?.(f.x, f.z, 3 + i * 1.6, [1.6, 1, 3], 0.7, 0.6); e.fx?.splash?.({ x: f.x, y: 1, z: f.z }); }); } },
  B019: { run(e, k, dt, t, f) { const q = ease(clamp(k / 0.85)); e.grow = [mix(0.5, 1, q), mix(0.05, 1, q)]; if (k < 0.85 && e.every(dt, 20)) { const [x, z] = side(e, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 3); e.fx?.dust?.(x, z, 5, 1.4); } } },
  // Un sillon court vers la voie, puis la terre s'ouvre.
  B020: { g: roarAt(0.7), run(e, k, dt, t, f) { e.lift = -7 * (1 - ease(clamp((k - 0.5) / 0.2))); if (k < 0.55 && e.every(dt, 40)) { const [x, z] = side(e, (Math.random() - 0.5) * 1.6, 2 - Math.random() * 3); e.fx?.dust?.(x, z, 5, 1.6); } once(e, 'burst', k > 0.52, () => { quake(e, f, 10); for (let i = 0; i < 6; i++) e.fx?.dust?.(f.x, f.z, 12, 2.6); }); } },
  B021: { run(e, k, dt, t, f) { if (k < 0.9 && e.every(dt, 40)) for (const q of [-1, 1]) { const [x, z] = side(e, q * 0.9, 1.2 - Math.random() * 3); e.fx?.sparks?.(x, 0.1, z, 5, 6); } e.tip = Math.sin(clamp((k - 0.72) / 0.28) * 3.1416) * 0.05; once(e, 'steam', k > 0.7, () => { for (const q of [-1, 1]) for (let i = 0; i < 5; i++) { const [x, z] = side(e, q * (1.4 + i * 0.4), 2); e.fx?.smoke?.(x, 0.7 + i * 0.1, z, 0.6, 1.8, 0.5); } }); } },
  // Mort au milieu de la rue. Puis non.
  B022: { g: k => (k < 0.42 ? 'down' : k < 0.75 ? 'emerge' : 'roar'), run(e, k, dt, t, f) { e.uni.uState.value.y = k < 0.42 ? 0 : 1; once(e, 'wake', k > 0.42, () => { e.fx?.ring?.(f.x, f.z, 5, [1.6, 1, 3], 0.9, 1); }); } },
  B023: { g: k => (k > 0.7 ? 'cast' : 'idle'), run(e, k, dt, t, f) { const q = clamp((k - 0.05) / 0.6); e.uni.uFx.value.w = (1 - q) * (Math.sin(t * 60) > 0 ? 1 : 0.55); e.lift = 1.2 * (1 - ease(q)); for (let i = 0; i < 4; i++) once(e, i, k > i * 0.17, () => e.fx?.ring?.(f.x, f.z, 1.6 + i * 1.3, [0.4, 1.8, 2.4], 0.5, 2.2)); if (k < 0.6 && e.every(dt, 24)) e.fx?.sparks?.(f.x, 0.5 + Math.random() * 3.4, f.z, 4, 5, null, [0.6, 2.2, 3]); } },
  B024: { g: roarAt(0.7), run(e, k, dt, t, f) { fall(e, k, 20, 0.45, 12); once(e, 'dirt', k > 0.45, () => e.fx?.explosion?.(f.x, 0.4, f.z, 1.3)); } },
  B025: { g: k => (k > 0.72 ? 'cast' : null), run(e, k) { e.uni.uFx.value.w = 1 - ease(clamp((k - 0.3) / 0.45)); } },
  B026: { g: roarAt(0.72), run(e, k, dt, t, f) { e.lift = -9 * (1 - ease(clamp(k / 0.6))); for (let i = 0; i < 4; i++) once(e, i, k > 0.1 + i * 0.17, () => { const [x, z] = side(e, i % 2 ? 2 : -2, 3); e.fx?.ring?.(x, z, 12, [0.8, 0.65, 0.5], 1, 0.8); e.fx?.dust?.(x, z, 26, 3.6); }); } },
  B027: { g: roarAt(0.55), run(e, k, dt) { rise(e, k, dt, 9, 0.55, true); once(e, 'wave', k > 0.3, () => { const f = e.foe; e.fx?.ring?.(f.x, f.z, 14, [0.7, 1.2, 1.4], 1.2, 1.4); for (let i = 0; i < 12; i++) { const [x, z] = side(e, Math.sin(i * 0.52) * 3, Math.cos(i * 0.52) * 3); e.fx?.splash?.({ x, y: 0.8, z }); } }); } },
  B028: { g: roarAt(0.74), run(e, k, dt, t, f) { for (let i = 0; i < 5; i++) once(e, i, k > i * 0.16, () => e.fx?.ring?.(f.x, f.z, 9 - i * 1.5, [0.4, 1.5, 2.6], 0.9, 0.4)); e.lift = 0.5 * Math.sin(clamp(k / 0.7) * 3.1416); once(e, 'down', k > 0.7, () => quake(e, f, 10, [0.5, 1.3, 2])); } },
  // Les corps se rejoignent : la masse se tisse de bas en haut.
  B029: { g: roarAt(0.75), run(e, k, dt, t, f) { const q = ease(clamp(k / 0.7)); e.uni.uState.value.z = (1 - q) * 0.85; e.grow = [mix(1.5, 1, q), mix(0.35, 1, q)]; if (k < 0.7 && e.every(dt, 26)) { const [x, z] = side(e, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 5); e.fx?.dust?.(x, z, 3, 1); } }, end(e) { e.uni.uState.value.z = 0; } },
  B030: { g: roarAt(0.8), run(e, k, dt, t, f) { const q = ease(clamp(k / 0.72)); e.lift = 13 * (1 - q); e.turn = (1 - q) * 2.4; e.uni.uState.value.z = (1 - q) * 0.6; for (let i = 0; i < 6; i++) once(e, i, k > i * 0.12, () => e.fx?.ring?.(f.x, f.z, 4 + i * 1.7, [1.7, 1, 3.2], 1, 1.4)); }, end(e) { e.uni.uState.value.z = 0; } },
  Z076P: { g: k => (k < 0.4 ? 'raise' : k < 0.6 ? 'slam' : 'roar'), run(e, k, dt, t, f) { fall(e, k, 11, 0.4, 4); if (k < 0.4 && e.every(dt, 40)) e.fx?.fire?.(f.x, 1 + (e.lift ?? 0), f.z, 0.8); } }
};
