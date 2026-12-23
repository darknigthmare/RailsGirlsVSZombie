// Mise en route derrière l'écran de chargement : programmes compilés en parallèle et par petits lots, tampons et textures envoyés d'avance, une image invisible pour réveiller les pilotes.
import * as T from 'three';

const tick = () => new Promise(r => setTimeout(r, 0));
// Compile tout ce qui est dans la scène, puis chaque objet de extra (infectés, boss, tirs) sans l'afficher. report reçoit l'avancement réel de 0 à 1, compté en programmes prêts.
export async function compile(renderer, scene, camera, extra = [], report = () => {}) {
  const list = []; scene.traverse(o => { if (o.material && !o.userData.batch && o.layers.mask) list.push(o); }); const uniq = new Map(); for (const o of [...list, ...extra.flatMap(e => { const l = []; e.traverse(o => { if (o.material) l.push(o); }); return l; })]) for (const m of [o.material].flat()) { const k = `${m.uuid}|${!!o.isSkinnedMesh}${!!o.isInstancedMesh}${!!o.isBatchedMesh}${!!o.instanceColor}`; if (!uniq.has(k)) uniq.set(k, o); }
  scene.traverse(o => { if (o.userData.batch) uniq.set(o.uuid, o); }); const jobs = [...uniq.values()]; let done = 0; const before = renderer.info.programs?.length ?? 0;
  // Trois lots en vol au plus : l'écran de chargement reste animé, et le pilote compile pendant qu'on prépare la suite.
  const lane = async () => { for (let o; (o = jobs.pop());) { try { await renderer.compileAsync(solo(o), camera, scene); } catch (e) { console.warn('compilation', o.name, e); } report(Math.min(1, ++done / uniq.size)); if (done % 4 === 0) await tick(); } };
  await Promise.all([lane(), lane(), lane()]); report(1); return (renderer.info.programs?.length ?? 0) - before;
}
// compile() parcourt les enfants : on ne lui montre que l'objet voulu.
const solo = o => ({ isObject3D: true, visible: true, traverse: f => f(o), traverseVisible: f => f(o) });

// Une image de tout ce qui peut apparaître, dans une cible minuscule : envoie tampons et textures, crée les variantes d'ombre. Rien ne s'affiche.
export function prime(renderer, scene, camera, extra = [], draw = null) {
  const old = renderer.getRenderTarget(), tiny = new T.WebGLRenderTarget(16, 16, { type: T.HalfFloatType }), back = [], show = o => { if (!o.visible) { back.push(() => { o.visible = false; }); o.visible = true; } if (o.frustumCulled) { back.push(() => { o.frustumCulled = true; }); o.frustumCulled = false; } };
  // Seulement les objets passagers (effets, réserves) : montrer aussi les états cachés du décor coûterait cher pour rien.
  for (const e of extra) { if (!e.parent) { scene.add(e); back.push(() => e.removeFromParent()); } for (let o = e; o && o !== scene; o = o.parent) show(o); e.traverse(show); }
  renderer.shadowMap.needsUpdate = true; // les variantes d'ombre aussi
  try { renderer.setRenderTarget(tiny); if (draw) draw(tiny); else renderer.render(scene, camera); } finally { renderer.setRenderTarget(old); for (const f of back.reverse()) f(); tiny.dispose(); }
}

// Envoi étalé des tampons en cours de partie : un bloc construit loin des yeux est dessiné dans un pixel avec une matière nue, quelques maillages par image.
export class Uploader {
  constructor(renderer) { this.renderer = renderer; this.queue = []; this.scene = new T.Scene(); this.scene.matrixWorldAutoUpdate = false; this.camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.target = new T.WebGLRenderTarget(1, 1, { depthBuffer: false }); this.material = new T.MeshBasicMaterial({ colorWrite: false, depthTest: false, depthWrite: false }); }
  add(root) { root.traverse(o => { if (o.geometry && o.isMesh) this.queue.push(o.geometry); for (const m of [o.material].flat()) for (const k in m ?? {}) if (m[k]?.isTexture && !m[k].isRenderTargetTexture) this.queue.push(m[k]); }); }
  // bytes : quota par image. Deux mégaoctets passent sans se voir sur une machine moyenne.
  step(bytes = 2e6) {
    if (!this.queue.length) return 0; let sent = 0, any = false; this.scene.children.length = 0;
    while (this.queue.length && sent < bytes) { const q = this.queue.shift(); if (q.isTexture) { this.renderer.initTexture(q); sent += 5e5; continue; } const m = new T.Mesh(q, this.material); m.frustumCulled = false; this.scene.children.push(m); any = true; for (const a of Object.values(q.attributes)) sent += (a.data?.array ?? a.array).byteLength; sent += q.index?.array.byteLength ?? 0; }
    if (any) { const r = this.renderer, old = r.getRenderTarget(), auto = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.target); r.render(this.scene, this.camera); r.setRenderTarget(old); r.shadowMap.autoUpdate = auto; } this.scene.children.length = 0; return sent;
  }
  dispose() { this.queue = []; this.target.dispose(); this.material.dispose(); }
}
