// Fonderie : fabrique d'avance, dans les Workers, les corps que la partie va demander, puis les remet aux ateliers existants sans qu'ils aient à changer.
// Un atelier absent (équipe pas encore fusionnée) ou un échec : rien de cassé, le corps se construira comme avant, à la demande.
import * as T from 'three';
import { pool } from '../workers/pool.js';
import { toGeometry } from './geometry.js';
import { taste } from '../creatures/taste.js';

let files = {}; try { files = import.meta.glob(['../creatures/roster.js', '../bosses.js', '../infected.js']); } catch { /* tests */ }
const load = async name => { try { return await files[`../${name}.js`]?.() ?? null; } catch (e) { console.warn('atelier', name, e); return null; } }, ready = new Map(), busy = new Set(), hooked = new WeakSet();
export const pending = { has: k => ready.has(k) && ready.get(k).clean === taste.clean };
// Un corps fait pour l'autre réglage de gore ne sert plus.
const take = k => (pending.has(k) ? ready.get(k) : null);
const count = S => S.n ?? S.variants?.length ?? 1;

// Le modèle demandé par le jeu reprend sa géométrie toute faite, une seule fois ; ensuite l'atelier garde son propre cache.
function hook(id, S) { if (hooked.has(S)) return; hooked.add(S); const make = S.make; S.make = v => { const m = make.call(S, v), own = m.geometry, k = `${id}.${v}`; if (typeof own === 'function') m.geometry = function (far, ...more) { const r = !far && take(k); if (!r) return own.call(this, far, ...more); ready.delete(k); return toGeometry(r); };
    // Construction étalée de la horde : même chair, déjà prête.
    const slow = m.slices; if (typeof slow === 'function') m.slices = function* (level = 0) { const r = !Number(level) && take(k); if (!r) return yield* slow.call(this, level); ready.delete(k); return toGeometry(r); }; return m; }; }
// Espèces qu'une partie peut envoyer, boss compris. ids : liste déjà connue de l'appelant.
export async function wanted(game, ids) { const m = await load('creatures/roster'), out = new Set(ids ?? []); if (!ids?.length) { try { for (const id of m?.idsFor?.(game) ?? ['Z001', 'Z002', 'Z021', 'Z022']) out.add(id); } catch { /* table absente */ } for (const b of [game?.rules?.boss, game?.map?.boss].flat()) if (b) out.add(b); } return [...out].filter(id => /^[ZB]\d/.test(id)); }
// patience : au-delà, la partie commence avec les formes provisoires et les Workers finissent derrière.
export async function forge(ids, report = () => {}, patience = 9000) {
  const [creatures, bosses, horde] = await Promise.all([load('creatures/roster'), load('bosses'), load('infected')]), jobs = []; let done = 0, made = 0;
  for (const id of ids) {
    const S = creatures?.ROSTER?.[id], B = bosses?.BOSS_SPECIES?.[id];
    if (S?.make) { hook(id, S); for (let v = 0; v < count(S); v++) jobs.push(async () => { const k = `${id}.${v}`; if (pending.has(k) || busy.has(k) || horde?.built?.(k)) return; busy.add(k); try { const clean = taste.clean, r = await pool.run('foe', { id, variant: v, clean }, { rank: v ? 1 : 0 }); if (r) r.clean = clean; if (r && (!keep || keep.has(id))) { ready.set(k, r); made++; } } finally { busy.delete(k); } }); }
    else if (B?.def?.build && !B.def.body) jobs.push(async () => {
      const r = await pool.run('boss', { id }, { rank: 0 }); if (!r || B.def.body) return; made++; const own = B.def.build;
      // L'atelier rejoue la fiche pour ses os et ses repères, et trouve la chair déjà faite.
      B.def.build = function (b) { B.def.build = own; own.call(this, b); b.build = function () { this.geometry = toGeometry(r); this.geometry.boundingSphere = new T.Sphere(new T.Vector3(), 1e4); // bornes sans limite, comme l'atelier : la pose sort du corps au repos
        this.tris = (r.index?.length ?? 0) / 3; this.layers = this.pieces = null; return this; }; };
    });
  }
  const all = Promise.all(jobs.map(async j => { try { await j(); } catch (e) { console.warn('fonderie', e); } report(++done / jobs.length); })); let late; await Promise.race([all, new Promise(r => { late = setTimeout(r, patience); })]); clearTimeout(late); report(1); return made;
}
// Rend la chair des espèces et des boss que la partie suivante n'appelle pas. À n'appeler qu'une fois la scène vidée de ses corps.
export async function trim(keep) {
  const [h, b] = await Promise.all([load('infected'), load('bosses')]); h?.trim?.(keep); for (const [id, S] of Object.entries(b?.BOSS_SPECIES ?? {})) if (!keep.has(id) && S.def?.body) S.dispose();
}
let keep = null; // espèces de la partie en cours : un corps fini trop tard pour elle est jeté
export const forging = k => busy.has(k);
// Range dans la horde les corps déjà prêts, en version complète.
export async function deliver() { const h = await load('infected'); for (const k of [...ready.keys()]) { const [id, v] = k.split('.'); try { h?.species?.(id, Number(v)); } catch (e) { console.warn('corps', id, e); } ready.delete(k); await new Promise(r => setTimeout(r, 0)); } }
export function forget(list) { keep = list; for (const k of ready.keys()) if (!keep.has(k.split('.')[0])) ready.delete(k); }
