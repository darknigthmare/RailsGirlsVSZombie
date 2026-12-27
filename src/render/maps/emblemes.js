// Une pièce forte par lieu : ce qu'on retient de la carte sur une petite image. Tout est en hauteur ou hors du terrain, jamais devant un infecté ni sur un emplacement de générateur.
// emblem(id, décor, kit) se lance avant l'assemblage des lots.
import * as T from 'three';
import { glow } from '../env.js';
import { pbr } from './aged.js';
import { Paint, placed } from './story.js';
import { polar } from '../../sim/maps/toolsB.js';

const RAD = Math.PI / 180, V = (a, b, c) => new T.Vector3(a, b, c);
const rope = (k, m, a, b, r = 0.03, seg = 6) => { const p = V(...a), q = V(...b), d = q.clone().sub(p), l = d.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); k.rod(m, r, l, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, e.x, e.y, e.z, r, seg); };
// Un kit incliné : tout ce qu'on y pose suit la matrice.
const tilted = (k, x, y, z, rx, ry, rz, s = 1) => { const m = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), V(s, s, s)), o = Object.create(k); o.add = (g, mat, ...r) => { k.add(g, mat, ...r); k.sets.get(mat).at(-1).applyMatrix4(m); return o; }; return o; };

// Lumière pour l'éclairage global seul : pas de lampe de plus à calculer.
const shine = (d, color, power, radius, x, y, z) => { const o = new T.Object3D(); o.position.set(x, y, z); o.userData.light = { color: new T.Color(color), power, radius }; d.root.add(o); };

const EMBLEMS = {
  // Le dernier train : le portique du wagon de queue, ses ampoules de foire, son phare et sa cloche. Il ferme la rame.
  M007(d, k, M, P) {
    const bulb = glow(0xffc070, 5), dead = M.glass, z = -30.5, y = 5.5;
    for (const e of [-1, 1]) { k.box(M.dark, 0.5, 0.5, 0.7, e * 7.3, 0.25, z, 0, 0, 0, 0.05); k.box(M.steel, 0.26, 5.2, 0.34, e * 7.3, 2.9, z, 0, 0, 0, 0.03); for (let i = 0; i < 6; i++) k.box(M.steel, 0.07, 0.95, 0.07, e * 7.02, 0.9 + i * 0.8, z, 0, 0, (i % 2 ? 1 : -1) * 0.6, 0); rope(k, M.steel, [e * 7.2, 4.9, z], [e * 5.4, 5.9, z], 0.07); }
    k.box(M.steel, 14.9, 0.24, 0.3, 0, y - 0.72, z, 0, 0, 0, 0.03); k.box(M.steel, 14.9, 0.24, 0.3, 0, y + 0.85, z, 0, 0, 0, 0.03); k.box(M.red, 10.2, 1.36, 0.12, 0, y + 0.06, z, 0, 0, 0, 0.03);
    for (let i = 0; i < 34; i++) { const u = -5 + (i % 17) * 0.625, up = i < 17; k.add(new T.SphereGeometry(0.075, 8, 6), (i * 7) % 11 === 3 ? dead : bulb, u, y + (up ? 0.64 : -0.52), z + 0.1); }
    P.put('DERNIER TRAIN', 9.4, 1, 0, y + 0.06, z + 0.075, 0, { color: '#ffdca0', px: 70, font: '900 100px Georgia' });
    k.rod(M.dark, 0.62, 0.5, 6.2, y + 0.1, z + 0.12, Math.PI / 2, 0, 0, 0.5, 20); k.add(new T.TorusGeometry(0.62, 0.06, 8, 24), M.steel, 6.2, y + 0.1, z + 0.38); k.add(new T.CircleGeometry(0.54, 24), glow(0xffe0b0, 6), 6.2, y + 0.1, z + 0.39);
    const brass = pbr({ color: 0xb5853c, roughness: 0.35, metalness: 0.9 }, { scale: 2, bump: 0.01, vary: 0.4, grime: 0.7 }); k.add(new T.LatheGeometry([[0.03, 0.4], [0.2, 0.36], [0.27, 0.1], [0.36, -0.22], [0.5, -0.38], [0.46, -0.4]].map(p => new T.Vector2(...p)), 22), brass, -6.2, y - 0.05, z + 0.1); k.box(M.dark, 0.9, 0.1, 0.12, -6.2, y + 0.42, z + 0.1); k.rod(M.dark, 0.07, 0.2, -6.2, y - 0.48, z + 0.1, 0, 0, 0, 0.09, 8);
  },
  // La gare : le tableau des départs à palettes. Tous supprimés, sauf un.
  M008(d, k, M) {
    const x = -4.3, y = 5.5, z = -15.6, w = 5.8, h = 2.5; k.box(M.dark, w + 0.4, h + 0.4, 0.5, x, y, z - 0.28, 0, 0.12, 0, 0.06); for (const e of [-1, 1]) { k.rod(M.steel, 0.05, 3.4, x + e * 2.2, y + 3, z - 0.3); k.box(M.brass, 0.16, h + 0.5, 0.56, x + e * (w / 2 + 0.24), y, z - 0.28 - e * 0.36, 0, 0.12, 0, 0.03); } k.box(M.brass, w + 0.6, 0.16, 0.6, x, y + h / 2 + 0.24, z - 0.28, 0, 0.12, 0, 0.03);
    const rows = [['06:12', 'NORDHAVEN', 'SUPPRIMÉ'], ['06:40', 'AÉROPORT', 'SUPPRIMÉ'], ['07:05', 'CÔTE EST', 'SUPPRIMÉ'], ['07:05', 'PORT', 'RETARD 96 j'], ['--:--', 'SURFACE', 'VOIE 1']];
    const c = document.createElement('canvas'); c.width = 1024; c.height = 442; const g = c.getContext('2d'); g.fillStyle = '#07090b'; g.fillRect(0, 0, 1024, 442); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 30px Arial'; g.fillStyle = '#ffc861'; g.fillText('DÉPARTS', 110, 30); g.fillText('VOIE  –  ÉTAT', 880, 30);
    rows.forEach((r, j) => { const text = r[0].padEnd(6) + r[1].padEnd(10) + r[2].padEnd(12), Y = 58 + j * 76; for (let i = 0; i < 28; i++) { const X = 16 + i * 35.6; g.fillStyle = j === 4 ? '#17241a' : '#14171a'; g.fillRect(X, Y, 32, 64); const jam = (i * 13 + j * 7) % 41 === 5; g.font = '700 44px Courier New'; g.fillStyle = j === 4 ? '#8dffb0' : i > 15 ? '#ff7a4a' : '#f2e6c4'; if (!jam) g.fillText(text[i] ?? '', X + 16, Y + 34); else { g.fillStyle = '#3a3d40'; g.fillRect(X, Y + 20, 32, 40); } g.fillStyle = '#000'; g.fillRect(X, Y + 31, 32, 3); } });
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; const face = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, color: new T.Color(1.9, 1.9, 1.9), fog: false })); face.position.set(x, y, z); face.rotation.y = 0.12; d.add(face); shine(d, 0xffc070, 12, 8, x, y, z + 0.6);
  },
  // Le réacteur : le pont de manutention, avec un assemblage de combustible resté pendu au-dessus de la piscine.
  M011(d, k, M, P) {
    const old = pbr({ color: 0x80591a, roughness: 0.82, metalness: 0.15 }, { scale: 0.9, bump: 0.02, vary: 0.8, grime: 1, crack: 0.35 }), a = -27, o = polar(a, 31.5), q = placed(k, o.x, 0, o.z, -a * RAD), hot = glow(0x39a8ff, 6), core = glow(0xa8e0ff, 7), y = 7.6;
    for (const e of [-1, 1]) { q.box(old, 0.5, y, 0.6, e * 3.7, y / 2, 0, 0, 0, 0, 0.05); q.box(M.dark, 0.9, 0.5, 1.6, e * 3.7, 0.25, 0, 0, 0, 0, 0.05); rope(q, old, [e * 3.7, 4.6, 0], [e * 3.7, y, 5.4], 0.12, 8); q.box(old, 0.42, 0.62, 9, e * 3.7, y + 0.2, 3.7, 0, 0, 0, 0.04); }
    for (const z of [0, 8]) q.box(old, 7.8, 0.6, 0.42, 0, y + 0.2, z, 0, 0, 0, 0.04); for (let i = 0; i < 6; i++) q.box(M.hazard, 0.05, 0.5, 1.4, (i % 2 ? 1 : -1) * 3.93, y + 0.2, 1 + (i >> 1) * 2.8, 0, 0, 0, 0);
    q.box(M.dark, 7.4, 0.5, 1.7, 0, y + 0.7, 6.6, 0, 0, 0, 0.06); q.box(old, 1.7, 1.2, 1.5, 0.2, y + 1.5, 6.6, 0, 0, 0, 0.08); q.rod(M.silver, 0.34, 3, 0.2, y - 0.9, 6.6, 0, 0, 0, 0.34, 18); q.rod(M.silver, 0.24, 1.4, 0.2, y - 3, 6.6, 0, 0, 0, 0.24, 16); q.box(M.dark, 1.2, 0.32, 1.2, 0.2, y - 3.7, 6.6, 0, 0, 0, 0.04);
    for (let i = 0; i < 25; i++) q.rod(i % 6 === 0 ? core : hot, 0.055, 2.7, 0.2 + (i % 5 - 2) * 0.21, y - 5.15, 6.6 + ((i / 5 | 0) - 2) * 0.21, 0, 0, 0, 0.055, 6); for (const h of [-3.95, -4.8, -5.6, -6.45]) for (const e of [-1, 1]) { q.box(M.silver, 1.2, 0.12, 0.05, 0.2, y + h, 6.6 + e * 0.58, 0, 0, 0, 0); q.box(M.silver, 0.05, 0.12, 1.2, 0.2 + e * 0.58, y + h, 6.6, 0, 0, 0, 0); }
    const f = polar(a, 25.6); P.put('NE PAS DESCENDRE', 6.4, 0.5, polar(a, 23.2).x, y + 0.22, polar(a, 23.2).z, -a * RAD, { color: '#cdb87c', px: 60 }); shine(d, 0x4ab4ff, 60, 18, f.x, 3, f.z);
  },
  // Project Lazarus : la chaîne des sujets. Cinq caissons au plafond ; le quatrième s'est ouvert de l'intérieur.
  M012(d, k, M, P) {
    const z = -15.4, y = 7.5, gel = glow(0x9a48ff, 0.5), shade = pbr({ color: 0x0b0712, roughness: 0.8 }, { age: 0 }); k.box(M.steel, 24, 0.3, 0.42, 0, 9.5, z, 0, 0, 0, 0.03); k.box(M.dark, 24, 0.1, 0.7, 0, 9.72, z); for (let x = -11; x <= 11; x += 5.5) k.box(M.steel, 0.16, 2.9, 0.16, x, 11.1, z, 0, 0, 0, 0);
    [-8.6, -4.3, 0, 4.3, 8.6].forEach((x, i) => {
      const open = i === 3, q = tilted(k, x, y, z, open ? 0.05 : 0, [0.2, -0.1, 0, -0.3, -0.2][i], open ? 0.1 : 0); q.rod(M.dark, 0.09, 0.9, 0, 1.6, 0); q.box(M.steel, 0.7, 0.24, 0.5, 0, 1.95, 0, 0, 0, 0, 0.04);
      for (const e of [-1, 1]) { q.rod(M.white ?? M.steel, 0.78, 0.34, 0, e * 1.22, 0, 0, 0, 0, 0.78, 20); q.rod(M.steel, 0.83, 0.1, 0, e * 1.04, 0, 0, 0, 0, 0.83, 20); } for (const s of [-1, 1]) q.box(M.steel, 0.09, 2.2, 0.12, s * 0.74, 0, 0.1, 0, 0, 0, 0);
      q.add(new T.CylinderGeometry(0.7, 0.7, 2.1, 18, 1, true, Math.PI / 2, Math.PI).scale(-1, 1, 1), open ? shade : gel, 0, 0, 0);
      if (open) { for (let j = 0; j < 7; j++) q.add(new T.TetrahedronGeometry(0.16 + (j % 3) * 0.08), M.glass, Math.cos(j * 0.9) * 0.66, (j % 2 ? 1 : -1) * (0.85 + (j % 3) * 0.05), Math.sin(j * 0.45) * 0.5, j, j * 2, 0, 1, 2.2, 0.2); for (const s of [-0.3, 0.05, 0.34]) q.tube(M.rubber, [[s, 1, 0], [s * 1.4, 0.1, 0.3], [s * 0.8, -0.8, 0.6], [s * 1.5, -2 - s, 0.7]], 0.03, 14); q.box(M.dark, 1.1, 0.07, 0.75, 0.5, -1.35, 0.9, 0.7, 0.3, 0, 0.02); return; }
      const c = tilted(q, 0, 0, 0.05, 0, i * 1.3 - 2, 0); c.add(new T.SphereGeometry(0.17, 12, 9), shade, 0, 0.62, 0.05, 0, 0, 0, 1, 1.2, 1.05); c.add(new T.CapsuleGeometry(0.2, 0.42, 5, 12), shade, 0, 0.16, 0, 0.12); for (const s of [-1, 1]) { c.add(new T.CapsuleGeometry(0.06, 0.55, 4, 8), shade, s * 0.27, 0.1, 0.06, 0.3, 0, s * 0.18); c.add(new T.CapsuleGeometry(0.085, 0.75, 4, 8), shade, s * 0.11, -0.55, 0.05, -0.12, 0, s * 0.05); }
    });
    ['L-01', 'L-02', 'L-03', 'L-04', 'L-05'].forEach((t, i) => P.put(t, 0.8, 0.26, (i - 2) * 4.3, y - 1.22, z + 0.86, 0, { color: '#15121c', px: 60 })); P.put('SUJETS EN TRANSIT', 6, 0.34, 0, 9.5, z + 0.24, 0, { color: '#d6cfe8', px: 60 });
  },
  // Le port mort : une poupe dressée hors de l'eau, hélice en l'air. Le Leviathan a tiré par l'avant.
  M014(d, k, M, P) {
    const hull = pbr({ color: 0x24100c, roughness: 0.92, metalness: 0 }, { scale: 0.8, bump: 0.02, vary: 0.6, grime: 1, crack: 0.3 }), bronze = pbr({ color: 0x4a3216, roughness: 0.6, metalness: 0.6 }, { scale: 1.2, bump: 0.01, vary: 0.5, grime: 0.8 }), q = tilted(k, -19.5, -2.6, -39, 0.7, 0.42, -0.1, 1.5);
    // Coque : sections empilées, la quille vers la caméra ; y monte vers l'hélice.
    const rows = [[0, 4.4, 5.2], [3, 4.4, 5.1], [5.4, 4.1, 4.6], [7.4, 3.2, 3.5], [9, 1.9, 2.2], [10.2, 0.7, 0.9]], N = 18, pos = [], idx = []; rows.forEach(([y, w, t]) => { for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(Math.sign(s) * Math.abs(s) ** 0.62 * w, y, c > 0 ? c ** 1.7 * t : -((-c) ** 0.5) * t * 0.45); } }); for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < N; i++) { const a = r * (N + 1) + i; idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); q.add(g, hull);
    q.box(M.dark, 0.3, 4.4, 2.6, 0, 10.4, 3.1, 0.12, 0, 0, 0.12); q.rod(M.dark, 0.34, 2.6, 0, 9.4, 1.6, 0.25, 0, 0, 0.26, 14); q.rod(bronze, 0.55, 0.9, 0, 11, 2, 0.25, 0, 0, 0.36, 18); // gouvernail, arbre, moyeu
    for (let i = 0; i < 4; i++) { const s = new T.Shape(); s.moveTo(-0.25, 0.3); s.bezierCurveTo(-1.5, 1.2, -1.2, 2.9, 0.1, 3); s.bezierCurveTo(1.2, 2.8, 0.9, 1.1, 0.25, 0.3); const b = new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1, curveSegments: 8 }).rotateY(0.5).rotateX(-Math.PI / 2 + 0.25).rotateY(i * Math.PI / 2 + 0.4); q.add(b, bronze, 0, 11, 2); }
    // Aucune lampe sur elle : elle se découpe sur le ciel du phare.
  },
  // Le village : le grand serpent de papier de la fête, tendu au-dessus de la rue. Il est resté allumé.
  M015(d, k, M) {
    const paper = pbr({ color: 0xc23a18, roughness: 0.85 }, { scale: 3, bump: 0.01, vary: 0.3, grime: 0.3, age: 0, key: 'serpent', color: '{float rb=abs(fract(vW.x*2.1+vW.y*.4)-.5);diffuseColor.rgb*=.55+.8*smoothstep(.04,.16,rb);}', emissive: '{vec3 pv=normalize(cameraPosition-vW);float pf=pow(abs(dot(normalize(vWN),pv)),1.4),pr=smoothstep(.03,.14,abs(fract(vW.x*2.1+vW.y*.4)-.5));totalEmissiveRadiance+=mix(vec3(.5,.05,.01),vec3(3.,.95,.2),pf*pr);}' }), gold = pbr({ color: 0xd9a53a, roughness: 0.5, metalness: 0.4 }, { age: 0, emissive: 'totalEmissiveRadiance+=diffuseColor.rgb*.5;' }), eye = glow(0xfff0c0, 7);
    const at = u => V(-6.9 + u * 13.2, 5.35 + Math.sin(u * 9.6) * 0.62, -16.2 + Math.cos(u * 6.5) * 1.1), n = 15;
    for (let i = 0; i < n; i++) { const u = i / n, p = at(u), q = at(u + 0.04), ry = -Math.atan2(q.z - p.z, q.x - p.x), rz = Math.atan2(q.y - p.y, q.x - p.x), r = 0.2 + 0.36 * Math.sin(Math.min(1, 0.16 + u) * 1.75); k.add(new T.SphereGeometry(r, 12, 8), paper, p.x, p.y, p.z, 0, ry, rz, 1.05, 1, 1); k.add(new T.ConeGeometry(r * 0.36, r * 0.95, 4), gold, p.x, p.y + r * 1.15, p.z, 0, ry, rz - 0.35, 1.1, 1, 0.3); if (i % 3 === 1) k.rod(M.dark, 0.012, 2.6, p.x, p.y + r + 1.3, p.z, 0, 0, 0, 0.012, 4); }
    const h = at(1.0), q = tilted(k, h.x, h.y + 0.1, h.z + 0.2, 0.15, -0.9, 0); q.add(new T.SphereGeometry(0.62, 16, 12), paper, 0, 0, 0, 0, 0, 0, 1.15, 0.95, 0.9); q.box(gold, 0.95, 0.2, 0.8, 0.62, -0.02, 0, 0, 0, -0.1, 0.08); q.box(gold, 0.85, 0.13, 0.7, 0.55, -0.42, 0, 0, 0, -0.38, 0.05); for (const e of [-1, 1]) { q.add(new T.SphereGeometry(0.17, 12, 8), eye, 0.42, 0.34, e * 0.42); q.add(new T.TorusGeometry(0.2, 0.05, 6, 14), gold, 0.45, 0.34, e * 0.45, 0, 0.3 * e, 0); q.tube(gold, [[-0.1, 0.5, e * 0.35], [-0.5, 1, e * 0.5], [-0.75, 1.5, e * 0.45], [-0.6, 1.8, e * 0.6]], 0.055, 10); q.tube(gold, [[0.9, 0, e * 0.35], [1.4, -0.2, e * 0.7], [1.3, -0.8, e * 0.9], [1.6, -1.2, e * 0.8]], 0.025, 12); for (let i = 0; i < 4; i++) q.add(new T.ConeGeometry(0.05, 0.16, 5), eye, 0.4 + i * 0.17, -0.2, e * 0.3, Math.PI); }
    for (let i = 0; i < 9; i++) q.add(new T.ConeGeometry(0.14, 0.8, 4), gold, -0.42, Math.cos(i * 0.62 - 2.5) * 0.62, Math.sin(i * 0.62 - 2.5) * 0.66, Math.sin(i * 0.62 - 2.5) * 1.2, 0, 1.2, 1, 1, 0.35); 
    rope(k, M.dark, [-10.8, 7.3, -16.4], [10.8, 7.6, -16.4], 0.02); for (const x of [-4, 0.6, 5]) shine(d, 0xff7a30, 16, 11, x, 4.8, -15);
  },
  // Blackwood : la tour de guet des incendies. Quelqu'un y a laissé la lumière ; des griffes en ont fait le tour.
  M016(d, k, M, P, { height, amber }) {
    const x = 15, z = -31.5, y = height(x, z) - 0.2, q = tilted(k, x, y, z, 0.015, -0.42, 0.045), H = 9.6, wood = M.timber ?? M.wood;
    for (const a of [-1, 1]) for (const b of [-1, 1]) rope(q, wood, [a * 2.1, 0, b * 2.1], [a * 1.35, H, b * 1.35], 0.17, 8); for (let i = 0; i < 4; i++) { const r = h => 2.1 - 0.75 * h / H, a = i * 2.3 + 0.3, b = a + 2.2; for (const e of [-1, 1]) { rope(q, wood, [-r(a), a, e * r(a)], [r(b), b, e * r(b)], 0.07, 5); rope(q, wood, [e * r(a), a, r(a)], [e * r(b), b, -r(b)], 0.07, 5); q.box(wood, r(b) * 2, 0.13, 0.13, 0, b, e * r(b), 0, 0, 0, 0); q.box(wood, 0.13, 0.13, r(b) * 2, e * r(b), b, 0, 0, 0, 0, 0); } }
    q.box(M.planks, 4.9, 0.2, 4.9, 0, H, 0, 0, 0, 0, 0.03); q.box(M.planks, 3.1, 0.95, 3.1, 0, H + 0.55, 0, 0, 0, 0, 0.03); q.box(amber, 2.9, 1.15, 2.9, 0, H + 1.6, 0, 0, 0, 0, 0); for (const a of [-1, 1]) for (const b of [-1.5, -0.5, 0.5, 1.5]) { q.box(wood, 0.12, 1.2, 0.12, b, H + 1.6, a * 1.5, 0, 0, 0, 0); q.box(wood, 0.12, 1.2, 0.12, a * 1.5, H + 1.6, b, 0, 0, 0, 0); } for (const a of [-1, 1]) { q.box(wood, 3.1, 0.08, 0.08, 0, H + 1.65, a * 1.5, 0, 0, 0, 0); q.box(M.planks, 1.1, 1.2, 0.06, -0.98 * a, H + 1.6, 1.56 * a, 0, 0, 0.05, 0.01); }
    q.add(new T.ConeGeometry(3.2, 1.5, 4).rotateY(Math.PI / 4), M.planks, 0, H + 3, 0); q.rod(M.dark, 0.03, 3.4, 0.2, H + 5.2, 0, 0, 0, 0.04, 0.015, 6); for (const [a, b, l, r] of [[0, 2.4, 4.9, 0], [0, -2.4, 4.9, 0], [2.4, 0, 4.9, 1], [-2.4, 0, 2.6, 1]]) for (const h of [0.55, 1.05]) q.box(wood, r ? 0.08 : l, 0.08, r ? l : 0.08, a, H + h, b, 0, 0, 0, 0); q.box(M.planks, 0.12, 2.2, 0.08, -2.3, H - 0.6, 2.2, 0.3, 0, 0.5, 0);
    for (const e of [-0.24, 0.24]) q.box(wood, 0.07, H + 0.6, 0.07, 1.3 + e, H / 2, 2.15 - 0.37, -0.078, 0, 0, 0); for (let i = 0; i < 17; i++) q.box(wood, 0.55, 0.05, 0.05, 1.3, 0.5 + i * 0.55, 2.13 - i * 0.043, 0, 0, 0, 0);
    d.halos([[x - 0.8, y + H + 1.7, z + 1.7, 7.5, 0xffb060, 1.5]]); d.beams([[x - 1.2, y + H + 1.9, z + 2, 21, 4.6, 0xffc98a, 1.3, 0.95, -0.5]]); shine(d, 0xffb060, 30, 14, x - 1.4, y + H + 0.8, z + 2.6);
  }
};
export function emblem(id, d, k, extra = {}) { const P = new Paint(); EMBLEMS[id](d, k, d.M, P, extra); if (P.row[2]) P.done(d); }
