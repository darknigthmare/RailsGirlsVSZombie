// Attribue chaque appel et chaque triangle à une passe (image, reflet, ombres…) et à une famille (décor, infectés, héroïne…). Partagé par budget.mjs et premiere.mjs.
// Usage : await page.evaluate(share) une fois le jeu chargé ; puis, dans la page : tally.rows.clear(), tally.mirrors = mirrors(), tally.on = true, des images, et [...tally.rows] donne « passe|famille|sorte|nom » → [appels, triangles].
export const share = () => {
  const a = window.siege, S = a.stream, r = a.renderer, tally = window.tally = { on: false, rows: new Map() }, draw = r.renderBufferDirect;
  const family = o => { if (o.rigs) return o.rigs === S.gear ? 'équipages' : 'décor'; if (o.name === 'ombre du décor') return 'décor'; const H = new Set([...a.horde.live.values()].map(e => e.holder)), C = new Set(a.horde.corpses.map(e => e.holder)), root = a.world.root ?? a.world.group; for (let p = o; p; p = p.parent) { if (p === a.pilot.root) return 'héroïne'; if (p === a.carrier) return 'plateforme'; if (H.has(p)) return 'infectés'; if (C.has(p)) return 'cadavres'; if (p === root) return 'décor'; if ([...a.gens.items.values()].some(i => i.group === p)) return 'générateurs'; } return o.name === 'imposteurs' ? 'imposteurs' : 'effets'; };
  window.mirrors = () => { const w = a.world; return new Set([w.ground?.mirror, ...(w.waters ?? []).map(x => x.mirror), w.water?.mirror].filter(Boolean)); };
  r.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
    const i = r.info.render, c = i.calls, t = i.triangles; draw.call(this, camera, scene, geometry, material, object, group); if (!tally.on) return; const target = r.getRenderTarget(), sh = a.sun.shadow;
    const pass = target && target === sh.map ? `ombres ${sh.cams ? sh.cams.indexOf(camera) : 0}` : tally.mirrors.has(target) ? 'reflet' : target === a.post.target ? 'image' : target?.isWebGLCubeRenderTarget ? 'sonde' : 'finitions', fam = pass === 'finitions' ? '' : family(object);
    const kind = object.isBatchedMesh ? 'lot' : object.isInstancedMesh ? 'série' : object.isSkinnedMesh ? 'corps' : object.isPoints ? 'points' : 'seul', k = [pass, fam, kind, material.name || object.name || object.material?.userData?.key || object.material?.type || ''].join('|'), e = tally.rows.get(k) ?? [0, 0]; e[0] += i.calls - c; e[1] += i.triangles - t; tally.rows.set(k, e);
  };
};
export const num = v => (v >= 1e4 ? (v / 1e6).toFixed(2) + ' M' : v.toFixed(0));
export const group = (rows, f) => { const m = new Map(); for (const [k, c, t] of rows) { const g = f(k.split('|')), e = m.get(g) ?? [0, 0]; e[0] += c; e[1] += t; m.set(g, e); } return [...m].sort((a, b) => b[1][0] - a[1][0]); };
export const line = l => l.map(([k, [c, t]]) => `${k} ${num(c)}/${num(t)}`).join('   ');
