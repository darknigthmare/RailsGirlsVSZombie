// Fonderie : fabrique d'avance, dans les Workers, les corps que la partie va demander, puis les remet aux ateliers existants sans qu'ils aient à changer.
// Un atelier absent (équipe pas encore fusionnée) ou un échec : rien de cassé, le corps se construira comme avant, à la demande.
import { pool } from '../workers/pool.js';
import { toGeometry } from './geometry.js';

let files = {}; try { files = import.meta.glob(['../creatures/roster.js', '../bosses.js']); } catch { /* tests */ }
const load = async name => { try { return await files[`../${name}.js`]?.() ?? null; } catch (e) { console.warn('atelier', name, e); return null; } }, ready = new Map(), hooked = new WeakSet();
export const pending = ready;
const count = S => S.n ?? S.variants?.length ?? 1;

// Le modèle demandé par le jeu reprend sa géométrie toute faite, une seule fois ; ensuite l'atelier garde son propre cache.
function hook(id, S) { if (hooked.has(S)) return; hooked.add(S); const make = S.make; S.make = v => { const m = make.call(S, v), own = m.geometry, k = `${id}.${v}`; if (typeof own === 'function') m.geometry = function (far, ...more) { const r = !far && ready.get(k); if (!r) return own.call(this, far, ...more); ready.delete(k); return toGeometry(r); }; return m; }; }
// Espèces qu'une partie peut envoyer, boss compris. ids : liste déjà connue de l'appelant.
export async function wanted(game, ids) { const m = await load('creatures/roster'), out = new Set(ids ?? []); if (!ids?.length) { try { for (const id of m?.idsFor?.(game) ?? ['Z001', 'Z002', 'Z021', 'Z022']) out.add(id); } catch { /* table absente */ } for (const b of [game?.rules?.boss, game?.map?.boss].flat()) if (b) out.add(b); } return [...out].filter(id => /^[ZB]\d/.test(id)); }
export async function forge(ids, report = () => {}) {
  const [creatures, bosses] = await Promise.all([load('creatures/roster'), load('bosses')]), jobs = []; let done = 0, made = 0;
  for (const id of ids) {
    const S = creatures?.ROSTER?.[id], B = bosses?.BOSS_SPECIES?.[id];
    if (S?.make) { hook(id, S); for (let v = 0; v < count(S); v++) jobs.push(async () => { const k = `${id}.${v}`; if (ready.has(k)) return; const r = await pool.run('foe', { id, variant: v }, { rank: 0 }); if (r) { ready.set(k, r); made++; } }); }
    else if (B?.def?.build && !B.def.body) jobs.push(async () => {
      const r = await pool.run('boss', { id }, { rank: 0 }); if (!r || B.def.body) return; made++; const own = B.def.build;
      // L'atelier rejoue la fiche pour ses os et ses repères, et trouve la chair déjà faite.
      B.def.build = function (b) { B.def.build = own; own.call(this, b); b.build = function () { this.geometry = toGeometry(r); this.geometry.computeBoundingSphere(); this.tris = (r.index?.length ?? 0) / 3; this.layers = this.pieces = null; return this; }; };
    });
  }
  await Promise.all(jobs.map(async j => { try { await j(); } catch (e) { console.warn('fonderie', e); } report(++done / jobs.length); })); report(1); return made;
}
export function forget(keep) { for (const k of ready.keys()) if (!keep.has(k.split('.')[0])) ready.delete(k); }
