// Images continues qui suivent l'état de la partie : super-arme, dangers annoncés, tirs en vol, projectiles et zones au sol.
import { G } from '../render/env.js';

export function drawSpectacle(app, step) {
    const { game: g, fx } = app, t = app.time;
    // Judgment : colonne de lumière, trou dans les nuages, sol vitrifié.
    if (g.phase === 'judgment') { const j = g.judgment, a = Math.min(1, j * 1.5) * Math.min(1, (4 - j) * 3), b = g.beam; fx.beam.visible = true; fx.beamU.uA.value = a; fx.beam.scale.set(2.1 + Math.sin(t * 30) * 0.12, 1, 2.1 + Math.sin(t * 30) * 0.12); fx.beam.position.x = b.x; fx.beam.position.z = b.z; fx.boom.position.set(b.x, 3, b.z); fx.boom.color.setRGB(1, 0.6, 0.85); fx.boom.intensity = 420 * a; app.shake = Math.max(app.shake, 0.55 * a); app.sky.uniforms.uHoleDir.value.set(b.x / 60, 0, -0.95).normalize(); app.hole += (0.62 - app.hole) * Math.min(1, step * 1.6); if (step) { fx.sparks(b.x, 0.3, b.z, 7, 12, null, [3, 1.4, 2.2]); if (Math.random() < 0.5) fx.dust(b.x, b.z, 3, 1.6); if (Math.random() < 0.12) fx.stain(b.x + (Math.random() - 0.5) * 2, b.z, 3.4, [0.008, 0.007, 0.008], 0.9); } G.uScorch.value.set(b.x, b.z, 5 * a, 1); app.scorch = [b.x, b.z]; } else { fx.beam.visible = false; if (g.phase === 'boss') G.uScorch.value.set(app.scorch?.[0] ?? 0, app.scorch?.[1] ?? -20, 5, Math.max(0, 1 - g.bossTime / 60)); else fx.boom.color.setRGB(1, 0.5, 0.25); } app.sky.uniforms.uHole.value = app.hole;
    // Onde du couperet et zone annoncée.
    const b = g.phase === 'boss' ? g.boss : null, warn = b && (b.state === 'raise' || g.waves?.length); fx.warn.visible = !!warn; if (warn) { const side = g.waves[0]?.side ?? b.side; fx.warn.position.set(side * 7.6, 0.32, 0); fx.warnU.uA.value = 0.55 + 0.45 * Math.sin(t * 13); if (step) for (const w of g.waves) for (let i = 0; i < 3; i++) { const x = w.side * (1 + Math.random() * 13); fx.sparks(x, 0.1, w.z, 2, 5); if (Math.random() < 0.6) fx.dust(x, w.z, 1, 0.9); } } if (b?.state === 'drag' && step) fx.sparks(b.x - 1, 0.1, b.z - 0.6, 4, 5);
    if (step) for (const s of g.shotsInFlight) fx.spit(s);
}
