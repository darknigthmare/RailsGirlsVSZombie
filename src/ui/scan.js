// Relevé d'une cible analysée (Bio Scanner d'Iris, Deep Scan du W058) : PV, résistances, faiblesse. Une seule fiche à la fois, sur la cible la plus proche du réticule.
import { bible } from '../sim/core.js';
import { clamp } from './dom.js';
import { t, say, num } from './text.js';

export const scanned = (s, f) => f.hp > 0 && (f.scanned === true || f.scanUntil > s.time);
// Trois lignes : le nom porte déjà la silhouette, on ne le répète pas.
export function reading(s, f) {
  const holds = [...new Set(f.immune ?? [])].map(e => t('scan.immune', { e: say(e) })).concat(Object.entries(f.resist ?? {}).filter(([e, v]) => v > 0 && !f.immune?.includes(e)).map(([e, v]) => t('scan.part', { e: say(e), n: Math.round(Math.min(1, v) * 100) }))); if (f.plate > 0) holds.push(t('scan.plate', { n: num(Math.ceil(f.plate)) })); if (f.shield > 0) holds.push(t('scan.shield', { n: num(Math.ceil(f.shield)) }));
  return { hp: t('scan.hp', { n: num(Math.max(1, Math.ceil(f.hp))), max: num(Math.ceil(f.max)) }), part: clamp(f.hp / f.max, 0, 1), resist: t('scan.resist', { x: holds.join(', ') || t('scan.none') }), weak: t('scan.weak', { x: bible.infected[f.id]?.counter ?? bible.bosses[f.id]?.ask ?? t('scan.none') }) };
}
// project(x, y, z) rend { x, y, behind }. reach : distance au réticule, en pixels, au-delà de laquelle rien ne s'affiche.
export function scanTarget(s, project, x, y, reach) {
  let best = null; for (const f of s.foes) { if (!scanned(s, f)) continue; const p = project(f.x, (f.y ?? 0) + f.h * 0.6, f.z); if (p.behind) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < reach && (!best || d < best.d)) best = { f, d, p }; } return best;
}
// Fiche posée à côté de la cible, jamais sur le réticule ni hors de l'écran.
export function drawScan(ctx, s, project, { x, y, width, height, text = 100, font, ink, line }) {
  const hit = scanTarget(s, project, x, y, Math.max(140, Math.min(width, height) * 0.24)); if (!hit) return null; const k = text / 100, r = reading(s, hit.f), rows = [r.hp, r.weak, r.resist], step = 17 * k, pad = 8 * k; ctx.save(); ctx.font = `600 ${13 * k}px ${font}`; ctx.textAlign = 'left';
  const w = Math.max(...rows.map(o => ctx.measureText(o).width)) + pad * 2, h = step * 3 + pad * 2 + 2, gap = 92, right = Math.max(hit.p.x + 34, x + gap), left = right + w < width - 8 ? right : Math.max(8, Math.min(hit.p.x - 34, x - gap) - w), top = clamp(hit.p.y - h / 2, 70, Math.max(70, height - h - 120));
  ctx.fillStyle = '#0d1014d9'; ctx.fillRect(left, top, w, h); ctx.fillStyle = line; ctx.fillRect(left, top, 2, h); ctx.fillRect(left + pad, top + pad + step - 1, (w - pad * 2) * r.part, 2);
  ctx.fillStyle = ink; rows.forEach((o, i) => ctx.fillText(o, left + pad, top + pad + step * (i + 0.72) + (i ? 3 : 0))); ctx.restore(); return { left, top, w, h, rows, foe: hit.f };
}
