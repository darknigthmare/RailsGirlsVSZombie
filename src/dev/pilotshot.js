// Planches de pilotes : une seule page garde le moteur et les programmes, chaque vue ne coûte que son dessin. Voir tools/qa/pilots.mjs.
// view({ act, u, ids: 'Ashley:C001:HA003,…', pose, expr, level, yaw, gap, part: 'body|bust|face|hands|legs', fov, dist, cy, ly, cx, t, wind, wear, wet, aim (au poste de tir), lod (cheveux et tête allégés, comme au poste), say: 'AA|OO|…' (forme de bouche tenue), code: 'DS1.…|…' (apparence partagée), skin: 0xff00ff (peau de la tête seule, pour voir la jonction du cou) })
import * as T from 'three';
import { G } from '../render/env.js';
import { Sky, skyFor } from '../render/sky.js';
import { Post } from '../render/post.js';
import { matterInit } from '../render/matter/index.js';
import { Pilot } from '../render/pilot.js';
import { Heroine } from '../render/stream/heroine.js';
import { VISEMES } from '../render/pilots/speech.js';
import { fromCode } from '../meta/form.js';

export default async function main(q) {
  const renderer = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; document.body.append(renderer.domElement); matterInit(renderer, 0);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(20, innerWidth / innerHeight, 0.1, 500), sky = new Sky(renderer, 0); sky.set(skyFor(2)); sky.uniforms.uCover.value = 0.5; sky.uniforms.uDense.value = 1; scene.add(sky.dome); sky.render(true); scene.environment = sky.environment(); scene.environmentIntensity = 1.3;
  const sun = new T.DirectionalLight(0xffe2c4, 1.9), fill = new T.DirectionalLight(0xa9b8ff, 1.5); sun.position.set(-6, 11, 9); fill.position.set(5, 7, 12); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); sun.shadow.mapSize.set(2048, 2048); scene.add(sun, fill, new T.HemisphereLight(0x9fb0e8, 0x4a3a44, 0.8)); G.uFog.value = 0.002; G.uRain.value = 0;
  const floor = new T.Mesh(new T.PlaneGeometry(80, 80), new T.MeshStandardMaterial({ color: 0x3a3b40, roughness: 0.95 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor); const post = new Post(renderer, scene, camera, 0); let held = [];
  const PART = { body: { dist: 6, fov: 20.5, cy: 1.05, ly: 0.93, gap: 0.78 }, bust: { dist: 3, fov: 20, cy: 1.45, ly: 1.4, gap: 0.42 }, face: { dist: 2.2, fov: 11, face: 1, gap: 0.3 }, legs: { dist: 3, fov: 22, cy: 0.6, ly: 0.45, gap: 0.45 }, hands: { dist: 2, fov: 10, hand: 1, gap: 0.3 } };
  const DAY = [-6, 11, 9, 1.9, 0xffe2c4, 1.5, 0.8], hemi = scene.children.find(o => o.isHemisphereLight), light = ([x, y, z, power, tint, soft, amb]) => { sun.position.set(x, y, z); sun.color.set(tint); sun.intensity = power; fill.intensity = soft; hemi.intensity = amb; G.uSunDir.value.set(x, y, z).normalize(); };
  window.view = v => {
    for (const h of held) { h.p.dispose(); h.g.removeFromParent(); } const P = { ...PART[v.part ?? 'body'], ...v }, ids = v.ids.split(','), n = ids.length, at = (x, i) => (typeof x === 'string' && x.includes('|') ? x.split('|')[i] : x), time = v.t ?? 1.2, t0 = performance.now(); G.uWet.value = v.wet ?? 0.1; light(v.sun ?? DAY); // sun : [x, y, z, force, couleur, appoint, ambiance]
   
    held = ids.map((id, i) => { const [hero, costume, hair] = id.split(':'), g = new T.Group(); g.position.x = (i - (n - 1) / 2) * P.gap; g.rotation.y = Math.PI + Number(at(v.yaw ?? 0, i)); scene.add(g); const p = new Pilot(g); p.seed = 3 + i * 0; const look = v.code ? fromCode(at(v.code, i)).form : undefined; p.dress(hero, costume || 'Tactical', { hair: hair || undefined, level: v.level ?? 2, look: look ?? undefined }); if (v.say) { p.speech.step = () => VISEMES[at(v.say, i)]; p.speech.level = 1; } if (v.skin) p.face.uSkin.value.set(v.skin); if (v.pose) p.pose(at(v.pose, i)); if (v.expr) p.expression(at(v.expr, i)); if (v.win) p.victory(); if (v.wear) p.wear(v.wear); return { p, g }; });
    const built = performance.now() - t0; for (let t = 0; t < time; t += 1 / 30) { G.uTime.value = t; for (const { p } of held) p.update(1 / 30, t, { idle: v.aim ? false : true, wind: v.wind ?? 0, firing: v.fire }); } // act : « famille:détail » par modèle ; u : instant du geste, de 0 à 1.
    if (v.act) held.forEach(({ p }, i) => { const [f, d] = at(v.act, i).split(':'), u = Number(at(v.u ?? 0.5, i)); p.playing = null; p.rest = 1e9; if (f === 'victoire') p.victory(); if (f === 'defaite') p.defeat(); p.act(f, isNaN(d) ? d : Number(d)); const n = Math.round(p.playing.seconds * u * 60); for (let k = 0; k < n; k++) p.update(1 / 60, time + k / 60, { idle: !v.aim }); }); if (v.lod) for (const { p } of held) Heroine.prototype.tops(p, true, true); scene.updateMatrixWorld(true); const w = new T.Vector3();
    // Visage et mains : chaque modèle est amené à la hauteur de l'objectif.
    for (const { p } of held) { p.mHair.visible = p.mHairLine.visible = !v.bald; if (v.bald) p.face.uBang.value.x = 9; } if (P.face || P.hand) for (const { p, g } of held) { const b = p.rig.b[P.face ? 'head' : v.side ?? 'handL']; b.getWorldPosition(w); g.position.y += 1.5 - w.y - (P.face ? 0.095 * p.fit.head : -0.05); if (P.hand) { g.position.x += g.position.x - w.x; g.position.z -= w.z; } } camera.fov = P.fov; camera.updateProjectionMatrix(); camera.position.set(v.cx ?? 0, P.cy ?? 1.5, P.dist); camera.lookAt(v.lx ?? v.cx ?? 0, P.ly ?? 1.5, 0);
    for (let i = 0; i < 2; i++) post.render(1 / 30, time, G.uSunDir.value, 0); return { built: Math.round(built), png: renderer.domElement.toDataURL('image/png') };
  };
  // Changement de tenue comme en jeu : délai jusqu'à la nouvelle tenue, et plus long arrêt du fil principal. Puis la même tenue préparée d'avance.
  window.change = async ({ hero = 'Ashley', list, level = 2, title }) => {
    const { prepare, warmUp } = await import('../render/pilot.js'); if (title) await warmUp(); const p = new Pilot(scene), rows = []; p.dress(hero, list[0], { level }); let last = performance.now(), hole = 0; const id = setInterval(() => { const n = performance.now(); hole = Math.max(hole, n - last); last = n; }, 1), rest = ms => new Promise(f => setTimeout(f, ms));
    for (const c of list.slice(1)) { await rest(60); hole = 0; const t = performance.now(); await p.change(hero, c, { level }); const ms = performance.now() - t; await rest(5); rows.push({ c, ms: Math.round(ms), hole: Math.round(hole) }); }
    await prepare(hero, 'C002', { level }); const t = performance.now(); p.dress(hero, 'C002', { level }); rows.push({ c: 'préparée', ms: +(performance.now() - t).toFixed(1), hole: 0 }); clearInterval(id); p.dispose(); return rows;
  };
  window.done = true;
}
