// Panneau de développement : F8. Absent tant qu'on ne l'appelle pas ; il ne coûte alors rien.
const mb = n => (n / 1048576).toFixed(n < 1e7 ? 1 : 0) + ' Mo', ms = n => (n === null || n === undefined ? 'non mesuré' : n.toFixed(1) + ' ms');
export class Panel {
  constructor(stream) {
    this.stream = stream; this.wait = 0; const d = this.el = document.createElement('aside'); d.id = 'mesures'; d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'position:fixed;left:8px;top:8px;z-index:99;font:11px/1.45 ui-monospace,Menlo,Consolas,monospace;color:#dfe7f2;background:rgba(8,10,16,.86);border:1px solid rgba(255,255,255,.16);border-radius:6px;padding:8px 10px;white-space:pre;pointer-events:none;max-width:min(94vw,460px);max-height:94vh;overflow:hidden';
    const c = this.canvas = document.createElement('canvas'); c.width = 240; c.height = 44; c.style.cssText = 'display:block;width:240px;height:44px;margin-bottom:6px;background:rgba(255,255,255,.05)'; this.text = document.createElement('div'); d.append(c, this.text); document.body.append(d);
  }
  update(dt) {
    const s = this.stream, h = s.history, x = this.canvas.getContext('2d'); x.clearRect(0, 0, 240, 44); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, 44 - 16.7, 240, 1); for (let i = 0; i < Math.min(120, h.length); i++) { const f = h[h.length - 1 - i]; x.fillStyle = f.frame > 33 ? '#ff5a5a' : f.frame > 18 ? '#ffc04a' : '#6fd89a'; const v = Math.min(44, f.frame); x.fillRect(238 - i * 2, 44 - v, 2, v); x.fillStyle = '#4aa8ff'; const c = Math.min(44, f.cpu); x.fillRect(238 - i * 2, 44 - c, 2, 1); }
    if ((this.wait -= dt) > 0) return; this.wait = 0.4; const r = s.report(), q = s.quality, f = s.foes.stats;
    this.text.textContent = [
      `${Math.round(1000 / Math.max(1, r.frame))} images/s   processeur ${ms(r.cpu)}   carte graphique ${ms(r.gpu)}`,
      `${r.calls} appels   ${(r.triangles / 1e6).toFixed(2)} M triangles   ${r.programs} programmes (${r.compiled} en combat)`,
      `${r.geometries} géométries   ${r.textures} textures   ≈ ${mb(r.bytes)} (tampons ${mb(r.memory.geometry)}, textures ${mb(r.memory.texture)}, cibles ${mb(r.memory.target)})`,
      `définition ${Math.round(q.scale * 100)} %   niveau ${q.tier}   ${Object.entries(q.cut).filter(([, n]) => n).map(([k, n]) => `${k} −${n}`).join(' ') || 'rien de réduit'}`,
      `infectés : ${f.full} complets, ${f.simple} simplifiés, ${f.far} imposteurs, ${f.hidden} cachés ; poses ${f.posed} faites, ${f.saved} épargnées`,
      `décor : ${r.batches} lots, ${r.parts[0]} morceaux dessinés sur ${r.parts[1]}   état ${r.scenery}`,
      `file : ${s.work.size} tâches, dernier passage ${ms(s.work.spent)}   Workers : ${s.pool.busy} en cours, ${s.pool.done} faites, ${s.pool.local} sur le fil principal`,
      ...r.shelves.map(e => `${e.name} : ${e.count} (${mb(e.bytes)} / ${mb(e.limit)})`)
    ].join('\n');
  }
  remove() { this.el.remove(); }
}
