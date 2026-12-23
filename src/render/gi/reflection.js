// Sonde de reflets locale : la rue photographiée depuis le champ de bataille, une face par image, puis floutée par rugosité. Elle remplace le ciel nu dans les vitrines et le métal.
import * as T from 'three';
import { U, state } from './inject.js';
import { LENS } from '../stream/layers.js';

export class Reflection {
  constructor(renderer) {
    this.renderer = renderer; this.pmrem = new T.PMREMGenerator(renderer); this.face = -1; this.age = 1e9; this.at = new T.Vector3(1e5, 0, 0); this.sky = null; this.mine = null; this.box = new T.Vector4(20, 3, 20, 20);
  }
  // Boîte de correction : on mesure la rue dans la scène simplifiée. Une place ouverte garde une grande boîte, donc aucun effet.
  measure(voxels) { if (!voxels) return; const p = this.at, far = (dx, dz) => { for (let t = 1; t < 34; t += 0.5) if (voxels.at(p.x + dx * t, p.y + 1.5, p.z + dz * t) < voxels.size * 0.5) return t; return 60; }, x = (far(1, 0) + far(-1, 0)) / 2, z = (far(0, 1) + far(0, -1)) / 2; this.box.set(Math.max(4, x), Math.max(0.5, p.y - this.base), Math.max(4, z), 40); }
  // Même taille que l'environnement du ciel : three.js garde alors les mêmes programmes, au lieu de recompiler toutes les matières.
  open() { const size = Math.max(16, Math.round((this.sky.image?.height ?? 512) / 4)); if (this.cube?.width === size) return; this.cube?.dispose(); this.cube = new T.WebGLCubeRenderTarget(size, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.eye = new T.CubeCamera(0.3, 480, this.cube); }
  // skip : objets à ne pas photographier (pilote, effets, horde).
  shoot(scene, i) {
    const r = this.renderer, cams = this.eye.children, auto = r.shadowMap.autoUpdate, need = r.shadowMap.needsUpdate, old = r.getRenderTarget(), face = r.getActiveCubeFace(), hid = this.skip.filter(o => o?.visible); for (const o of hid) o.visible = false;
    if (this.eye.coordinateSystem !== r.coordinateSystem) { this.eye.coordinateSystem = r.coordinateSystem; this.eye.updateCoordinateSystem(); this.eye.updateMatrixWorld(true); }
    r.shadowMap.autoUpdate = r.shadowMap.needsUpdate = false; cams[i].layers.mask = LENS.probe; this.cube.texture.generateMipmaps = i === 5; r.setRenderTarget(this.cube, i); r.clear(); r.render(scene, cams[i]); r.setRenderTarget(old, face); r.shadowMap.autoUpdate = auto; r.shadowMap.needsUpdate = need; for (const o of hid) o.visible = true;
  }
  finish(scene) { const next = this.pmrem.fromCubemap(this.cube.texture); this.env?.dispose(); this.env = next; this.mine = scene.environment = next.texture; this.age = 0; U.uGiEnvPos.value.set(this.at.x, this.at.y, this.at.z, 1); U.uGiEnvBox.value.copy(this.box); }
  // Une face par image. Relancée si le ciel change, si la plateforme avance, ou toutes les quelques secondes (un néon s'éteint, un générateur meurt).
  update(scene, spot, base, dt, { skip, voxels, every = 5, sync = false }) {
    this.age += dt; if (this.away) { this.away = false; if (this.env) U.uGiEnvPos.value.w = 1; } this.base = base; if (scene.environment && scene.environment !== this.mine) { this.sky = scene.environment; if (this.env) scene.environment = this.mine; } if (!this.sky) return; this.skip = skip;
    if (this.face < 0 && (sync || this.age > every || this.at.distanceTo(spot) > 7)) { this.open(); this.at.copy(spot); this.eye.position.copy(spot); this.eye.updateMatrixWorld(true); this.measure(voxels); this.face = 0; }
    if (this.face < 0) return; const on = U.uGiEnvPos.value.w; scene.environment = this.mine ?? this.sky; U.uGiEnvPos.value.w = 0; const flag = state.main; state.main = false;
    do this.shoot(scene, this.face++); while (sync && this.face < 6); U.uGiEnvPos.value.w = on; state.main = flag; if (this.face > 5) { this.face = -1; this.finish(scene); }
  }
  dispose() { this.cube?.dispose(); this.pmrem.dispose(); this.env?.dispose(); U.uGiEnvPos.value.w = 0; }
}
