// Accessoires de pose : armes de studio, micro, outil, ballon, tabouret. Cousus sur la main droite comme une pièce de tenue.
import * as T from 'three';
import { armPoint, ARMDIR, WRIST } from './body.js';
import { box, rod, sph, torus, tube, merge, move, blade } from './forms.js';
import { Tailor } from './tailor.js';
import { MAT } from './shader.js';

// Repère de la main droite : y vers le pouce, z vers les doigts, origine au creux de la paume.
const Y = new T.Vector3(0, 0, 1), Z = new T.Vector3(-ARMDIR[0], ARMDIR[1], 0).normalize(), X = new T.Vector3().crossVectors(Y, Z), HAND = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z)), PALM = armPoint(WRIST + 0.082, -0.026, 0, -1);
const metal = { slot: 3, mat: MAT.metal }, noir = { slot: 7, mat: MAT.composite }, poignee = { slot: 7, mat: MAT.cuir };
const hold = (t, geo, opt, tilt = 0) => t.add(geo, { at: PALM, rot: HAND.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), tilt)), bind: 'handR', ...opt });
const rifle = (t, k) => { hold(t, merge([box(0.026, 0.09, 0.03, 0.008)]), poignee, k); hold(t, merge([move(box(0.04, 0.062, 0.3, 0.008), [0, 0.065, 0.06]), move(box(0.03, 0.12, 0.045, 0.006), [0, 0.0, 0.13], [0.2, 0, 0]), move(box(0.034, 0.075, 0.2, 0.012), [0, 0.045, -0.2])]), noir, k); hold(t, merge([move(rod(0.0095, 0.34), [0, 0.075, 0.37], [Math.PI / 2, 0, 0]), move(rod(0.015, 0.06), [0, 0.075, 0.55], [Math.PI / 2, 0, 0]), move(rod(0.017, 0.12), [0, 0.125, 0.05], [Math.PI / 2, 0, 0])]), metal, k); hold(t, move(box(0.042, 0.045, 0.17, 0.01), [0, 0.07, 0.29]), { slot: 0, mat: MAT.composite }, k); };
const sabre = (t, k) => { hold(t, merge([move(rod(0.0125, 0.2), [0, -0.035, 0])]), { slot: 7, mat: MAT.maille }, k); hold(t, merge([move(torus(0.026, 0.005, 6, 18), [0, 0.07, 0], [Math.PI / 2, 0, 0]), move(rod(0.014, 0.016), [0, -0.14, 0])]), metal, k); hold(t, blade([[0, 0.07, 0], [0, 0.35, 0.012], [0, 0.62, 0.0], [0, 0.8, -0.028]], 0.0135, { th: 0.0032, out: [1, 0, 0], root: 1, full: 0.85, tip: 0.05, seg: 12 }), metal, k); };
const cle = (t, k) => { hold(t, merge([box(0.02, 0.36, 0.011, 0.004), move(torus(0.028, 0.011, 6, 14, 4.5), [0, 0.2, 0], [0, Math.PI / 2, 0.8]), move(torus(0.019, 0.008, 6, 14), [0, -0.19, 0], [0, Math.PI / 2, 0])]), metal, k); };
const PROPS = {
  fusil: t => rifle(t, 0), fusilEp: t => rifle(t, -1.0), fusilHaut: t => rifle(t, -0.2), sabre: t => sabre(t, 0.5), sabreEp: t => sabre(t, -0.75), cle: t => cle(t, 0.2), cleEp: t => cle(t, -0.6),
  pistolet: t => { hold(t, move(box(0.024, 0.1, 0.036, 0.007), [0, -0.005, 0], [-0.15, 0, 0]), poignee); hold(t, merge([move(box(0.026, 0.036, 0.19, 0.006), [0, 0.06, 0.055])]), metal); hold(t, merge([move(torus(0.018, 0.003, 5, 12), [0, 0.028, 0.045], [0, Math.PI / 2, 0]), move(box(0.006, 0.008, 0.01, 0.001), [0, 0.082, 0.14])]), noir); },
  micro: t => { hold(t, move(rod(0.0125, 0.17, 0.016), [0, 0.0, 0]), noir, -0.15); hold(t, move(sph(0.026, 16, 12), [0, 0.105, 0.0]), metal, -0.15); hold(t, move(torus(0.02, 0.004, 6, 18), [0, 0.082, 0], [Math.PI / 2, 0, 0]), { slot: 5, mat: MAT.lumiere }, -0.15); },
  ballon: t => { const p = [-0.335, 0.94, 0.05]; t.add(sph(0.105, 26, 18), { at: p, slot: 8, mat: MAT.cuir, bind: 'hips' }); for (const r of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, Math.PI / 2, 0]]) t.add(torus(0.1055, 0.0022, 5, 36), { at: p, rot: r, slot: 1, mat: MAT.cuir, bind: 'hips' }); },
  ballonHaut: t => { hold(t, move(sph(0.105, 26, 18), [0, 0, 0.215]), { slot: 8, mat: MAT.cuir }); for (const r of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, Math.PI / 2, 0]]) hold(t, move(torus(0.1055, 0.0022, 5, 36), [0, 0, 0.215], r), { slot: 1, mat: MAT.cuir }); }
};
PROPS.microG = t => { const m = q => { const c = armPoint(WRIST + 0.082, -0.026, 0, 1); return [c[0], c[1], c[2] + q]; }; t.add(rod(0.014, 0.17), { at: m(0), rot: [Math.PI / 2, 0, 0], ...noir, bind: 'handL' }); t.add(sph(0.026, 16, 12), { at: m(0.1), ...metal, bind: 'handL' }); };
export const PROP_NAMES = Object.keys(PROPS);
export function buildProp(name, fit) { const t = new Tailor(); PROPS[name](t); return t.build(fit, { skin: false }); }
// Assise neutre du studio, à la bonne hauteur.
export function stool(h) { const m = new T.MeshStandardMaterial({ color: 0x2b2d35, roughness: 0.6, metalness: 0.2 }), top = new T.Mesh(new T.CylinderGeometry(0.19, 0.185, 0.05, 32), m), leg = new T.Mesh(new T.CylinderGeometry(0.028, 0.028, h - 0.05, 12), m), foot = new T.Mesh(new T.CylinderGeometry(0.17, 0.185, 0.02, 32), m), g = new T.Group(); top.position.y = h - 0.025; leg.position.y = h / 2; foot.position.y = 0.01; for (const o of [top, leg, foot]) { o.castShadow = o.receiveShadow = true; g.add(o); } g.userData.free = () => { m.dispose(); for (const o of [top, leg, foot]) o.geometry.dispose(); }; return g; }
